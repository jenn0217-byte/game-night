/*
 * phone vs phone live race. "Race live together" on the Kart Dash card. The first phone to tap hosts,
 * the other joins (same as Football live). Both phones race the same track (host's seed) with the
 * computer karts filling the other 6 places. - Each phone drives its own kart and sends where it is 5
 * times a second, spread over 3 docs so no doc is written more than ~2 times a second. - The other
 * player shows up as a real rival kart (their name and colour) in place of one computer kart. - The
 * host's phone drives the computer karts; the guest's phone follows them. - Items are shared: bananas
 * and shells the other player throws appear on your track, a red shell from the kart just behind you
 * comes for you (the red warning), lightning and the Super Horn reach you too. Each phone decides its
 * own hits. - If a phone drops out for 4 seconds, the computer takes over that kart (and the guest's
 * computer karts drive themselves again). - Live races never count as a score turn (like Football
 * live).
 */
(function () {
  const K = {};
  window.KartLive = K;
  let E = null;
  K.env = e => {
    E = e;
  };
  const nowMs = () => Date.now();
  const path = (gid, p, i) => 'live/' + gid + '_k_' + p + '_' + i;
  K.btn = g =>
    g.status === 'done'
      ? ''
      : `<div class="wkk2"><button data-act="kart-live">Race live<small>you two and 6 karts</small></button><button data-act="kart-liveteam">Team race live<small>4 against 4</small></button></div>`;
  /* tap: join if the other phone is hosting, else host */
  K.go = (g, X) => {
    const { store, me, other, toast, render } = X;
    if (!store.db) {
      toast('Racing live needs you both online');
      return;
    }
    let done = false,
      un = null;
    const start = (role, seed, trk, team) => {
      X.set({
        gid: g.id,
        key: 'kart',
        on: true,
        counts: false,
        seed: seed || Math.floor(Math.random() * 1e9) + 1,
        kl: {
          role,
          trk: trk || (window.KartTracks ? KartTracks.saved() : null),
          team: role === 'host' ? (window.KartTeams && KartTeams.wantLive ? 1 : 0) : team ? 1 : 0,
        },
      });
      if (window.KartTeams) KartTeams.wantLive = 0;
      render();
    };
    try {
      un = store.db.doc(path(g.id, other(me), 0)).onSnapshot(
        s => {
          if (done) return;
          done = true;
          setTimeout(() => {
            try {
              un && un();
            } catch (e) {
              report(e);
            }
          }, 0);
          const d = s.exists ? s.data() : null;
          if (d && d.kl && d.host && !d.bye && !d.go0 && Math.abs(nowMs() - d.at) < 6000)
            start('guest', d.seed, d.trk, d.team);
          else start('host');
        },
        () => toast('Could not connect'),
      );
    } catch (_) {
      toast('Could not connect');
    }
  };
  /* race start: called from the kart init */
  K.init = (S, G) => {
    K.S = S;
    const A = E.ars();
    if (!A || !A.kl || A.gid == null) return;
    const role = A.kl.role,
      db = E.store.db,
      me = E.me,
      other = E.other;
    if (!db) return;
    const N = (G.kl = {
      role,
      gid: A.gid,
      seed: A.seed,
      seq: 0,
      ev: [],
      evn: 0,
      seen: {},
      lastIn: 0,
      wait: 1,
      goAt: 0,
      sendT: 0,
      docI: 0,
      other: {},
      lost: 0,
      joinedAt: 0,
    });
    const C = G.cpu[6];
    C.rem = 1;
    C.name = String(E.nameOf(other(me)) || 'Friend').slice(0, 10);
    C.col = (E && E.PCOL && E.PCOL[other(me)]) || '#1F6BFF';
    C.hair = '#5A3A22';
    C.it = 1e9;
    N.my = [0, 1, 2].map(i => db.doc(path(N.gid, me, i)));
    N.un = [0, 1, 2].map(i =>
      db.doc(path(N.gid, other(me), i)).onSnapshot(
        s => {
          const d = s.exists ? s.data() : null;
          const A2 = E.ars();
          if (d && d.kl && A2 && A2.S === S) K.inc(S, G, d);
        },
        () => {},
      ),
    );
    K.send(S, G, 1);
  };
  K.inc = (S, G, d) => {
    const N = G.kl;
    if (!N || d.seq <= (N.other.seq || 0)) return;
    if (d.seed && d.seed !== N.seed && N.role === 'guest') return;
    if (d.bye) {
      N.lastIn = 0;
      N.other.seq = d.seq;
      return;
    }
    N.other = d;
    N.lastIn = nowMs();
    if (N.lost) {
      N.lost = 0;
      const C = G.cpu[6];
      C.rem = 1;
      C.it = 1e9;
      try {
        E.pop(G, C.name + ' is back!', '#7CFF8A', 46);
      } catch (e) {
        report(e);
      }
    }
    if (N.wait) {
      if (N.role === 'host' && !N.goAt) {
        N.goAt = nowMs() + 3200;
        K.send(S, G, 1);
      }
      if (N.role === 'guest' && d.goAt) N.goAt = d.goAt;
    }
    /* their item events, once each */
    for (const e of d.ev || [])
      if (!N.seen[e.n]) {
        N.seen[e.n] = 1;
        if (!N.wait) K.apply(S, G, e);
      }
  };
  K.ev = (G, o) => {
    const N = G.kl;
    N.evn++;
    N.ev.push(Object.assign({ n: N.evn }, o));
    if (N.ev.length > 8) N.ev.shift();
  };
  K.send = (S, G, force) => {
    const N = G.kl;
    if (!N || !N.my) return;
    const t = nowMs();
    if (!force && t - N.sendT < 200) return;
    N.sendT = t;
    const d = G.me,
      L2 = G.LEN;
    const o = {
      kl: 1,
      host: N.role === 'host' ? 1 : 0,
      seed: N.seed,
      trk: (E.ars() && E.ars().kl && E.ars().kl.trk) || null,
      team: E.ars() && E.ars().kl && E.ars().kl.team ? 1 : 0,
      at: t,
      seq: ++N.seq,
      goAt: N.goAt || 0,
      ev: N.ev,
      tot: Math.round(d.tot + E.PZ),
      x: +d.x.toFixed(3),
      v: Math.round(d.v),
      lean: +(d.lean || 0).toFixed(2),
      spin: d.spin > 0 ? 1 : 0,
      inv: d.inv > 0 ? 1 : 0,
      star: d.inv > 0 ? 1 : 0,
      fin: G.fin ? { place: G.fin.place, time: +G.fin.time.toFixed(2) } : null,
      go0: N.wait ? 0 : 1,
    };
    if (N.role === 'host')
      o.cpu = G.cpu
        .slice(0, 6)
        .map(C => [Math.round(C.wraps * L2 + C.z), +C.x.toFixed(3), Math.round(C.v), C.spin > 0 ? 1 : 0]);
    const doc = N.my[N.docI++ % 3];
    try {
      doc.set(o);
    } catch (e) {
      report(e);
    }
  };
  /* my items go to the other phone */
  K.used = (S, G, d, it, dir) => {
    const N = G.kl;
    if (!N || N.wait) return;
    K.ev(G, { k: it, dir: dir || 0, tot: Math.round(d.tot + E.PZ), x: +d.x.toFixed(3), v: Math.round(d.v) });
    K.send(S, G, 1);
  };
  /* their items on my phone */
  K.apply = (S, G, e) => {
    const d = G.me,
      L2 = G.LEN,
      me0 = d.tot + E.PZ,
      dz = me0 - e.tot,
      fake = { z: (((e.tot - E.PZ) % L2) + L2) % L2, x: e.x, v: e.v, steer: 0 };
    if (e.k === 'banana') E.KM.throwBanana(G, fake, e.dir === 1 ? 1 : -1);
    else if (e.k === 'shell') E.KM.throwShell(G, fake, 'shell', e.dir === -1 ? -1 : 1);
    else if (e.k === 'red') {
      /* the red shell goes for the first kart ahead of them: if that is me, it's the red warning */
      let first = null,
        best = 1e12;
      for (const C of G.cpu) {
        if (C.rem) continue;
        const q = C.wraps * L2 + C.z - e.tot;
        if (q > 0 && q < best) {
          best = q;
          first = C;
        }
      }
      if (dz > 0 && dz < best && e.dir !== -1) {
        if (!G.inc && !G.fin) G.inc = { t: Math.min(1.9, 0.6 + dz / (E.MAX * 2)) };
      } else E.KM.throwShell(G, fake, 'red', e.dir === -1 ? -1 : 1);
    } else if (e.k === 'bolt') {
      if (!G.fin && d.inv <= 0) {
        if (E.spinOut(G, d, 'LIGHTNING!', 1)) d.v *= 0.6;
      }
    } else if (e.k === 'horn') {
      if (Math.abs(dz) < E.SEG * 9 && !G.fin) E.spinOut(G, d, 'HONK!', 1);
    }
  };
  K.step = (S, G, dt) => {
    const N = G.kl;
    if (!N) return;
    const t = nowMs(),
      L2 = G.LEN,
      d = G.me;
    if (N.wait) {
      /* hold the countdown until both phones are in, then count down together */
      if (N.goAt) {
        const left = (N.goAt - t) / 1000;
        if (left <= 3) {
          N.wait = 0;
          G.cd = Math.max(0.05, left);
          N.joinedAt = t;
          for (const e of N.other.ev || []) N.seen[e.n] = 1;
        } else G.cd = 3;
      } else {
        G.cd = 3;
        if (!N.t0) N.t0 = t;
        if (t - N.t0 > 25000) {
          N.wait = 0;
          N.solo = 1;
          G.cpu[6].rem = 0;
          G.cpu[6].it = 5;
          try {
            E.pop(G, 'Racing the computer', '#fff', 44);
          } catch (e) {
            report(e);
          }
        }
      }
      K.send(S, G, t - N.sendT > 900);
      return;
    }
    if (N.solo) return;
    K.send(S, G, 0);
    /* dropped out? the computer drives their kart */
    if (!N.lost && t - N.lastIn > 4000) {
      N.lost = 1;
      const C = G.cpu[6];
      C.rem = 0;
      C.it = 6;
      if (!G.fin)
        try {
          E.pop(G, C.name + ' dropped out, computer drives', '#FFB84A', 40);
        } catch (e) {
          report(e);
        }
    }
    if (N.lost) return;
    const o = N.other,
      age = Math.min(0.45, (t - N.lastIn) / 1000);
    const C = G.cpu[6];
    if (o && o.tot != null) {
      const want = o.tot + (o.fin ? 0 : o.v * age),
        cur = C.wraps * L2 + C.z,
        nt = Math.abs(want - cur) > E.SEG * 25 ? want : cur + (want - cur) * Math.min(1, dt * 9);
      C.wraps = Math.floor(nt / L2);
      C.z = nt - C.wraps * L2;
      C.x += (o.x - C.x) * Math.min(1, dt * 10);
      C.v = o.v;
      C.lean = o.lean;
      C.it = 1e9;
      C.shr = 0;
      if (o.spin && C.spin <= 0) {
        C.spin = 0.9;
      }
      if (!o.spin && C.spin > 0 && C.spin < 0.5) C.spin = 0;
      C.inv = o.star ? 1 : 0;
      /* their star bumps me */
      const q = C.wraps * L2 + C.z - (d.tot + E.PZ);
      if (o.star && Math.abs(q) < E.SEG * 0.7 && Math.abs(C.x - d.x) < 0.3 && d.inv <= 0 && d.spin <= 0 && !G.fin)
        E.spinOut(G, d, 'POW!', 1);
    }
    /* guest: the host's computer karts */
    if (N.role === 'guest' && o && o.cpu)
      o.cpu.forEach((a, i) => {
        const C = G.cpu[i];
        if (!C) return;
        const want = a[0] + a[2] * age,
          cur = C.wraps * L2 + C.z,
          nt = Math.abs(want - cur) > E.SEG * 25 ? want : cur + (want - cur) * Math.min(1, dt * 6);
        C.wraps = Math.floor(nt / L2);
        C.z = nt - C.wraps * L2;
        C.x += (a[1] - C.x) * Math.min(1, dt * 6);
        C.v = a[2];
        C.it = 1e9;
        if (a[3] && C.spin <= 0) C.spin = 0.9;
      });
  };
  K.draw = (c, S, VW, FONT) => {
    const G = S.G,
      N = G && G.kl;
    if (!N) return;
    const cv = c.canvas,
      Z = cv.width / VW,
      VH = cv.height / Z;
    c.save();
    c.setTransform(Z, 0, 0, Z, 0, 0);
    try {
      K.draw2(c, S, VW, VH, FONT, G, N);
    } finally {
      c.restore();
    }
  };
  K.draw2 = (c, S, VW, VH, FONT, G, N) => {
    const box = (t1, t2) => {
      c.save();
      c.fillStyle = 'rgba(20,16,50,.82)';
      c.beginPath();
      c.roundRect(VW * 0.08, VH * 0.3, VW * 0.84, 120, 24);
      c.fill();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = `900 34px ${FONT}`;
      c.fillText(t1, VW / 2, VH * 0.3 + 52);
      c.font = `800 22px ${FONT}`;
      c.fillStyle = '#BFD4FF';
      c.fillText(t2, VW / 2, VH * 0.3 + 90);
      c.restore();
    };
    if (N.wait && !N.goAt)
      box(
        N.role === 'host' ? 'Waiting for ' + G.cpu[6].name + '…' : 'Joining…',
        N.role === 'host' ? 'Ask them to tap Race live together' : 'Starting in a moment',
      );
    /* name tag over their kart is drawn by the race board; show a small LIVE chip */
    if (!N.wait && !N.solo) {
      c.save();
      c.fillStyle = N.lost ? '#FFB84A' : '#3DD68C';
      const g = (window.__kk && __kk.ui && __kk.ui.gas) || [VW - 130, VH * 0.22, 116, 40],
        y = g[1] + g[3] + 10;
      c.beginPath();
      c.roundRect(g[0], y, g[2], 30, 15);
      c.fill();
      c.fillStyle = '#14102E';
      c.font = `900 16px ${FONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(N.lost ? 'COMPUTER' : '● LIVE', g[0] + g[2] / 2, y + 15);
      c.restore();
    }
  };
  K.stop = G => {
    const N = G && G.kl;
    if (!N) return;
    try {
      N.un.forEach(u => u && u());
    } catch (e) {
      report(e);
    }
    try {
      N.my[0].set({ kl: 1, bye: 1, at: nowMs(), seq: ++N.seq });
    } catch (e) {
      report(e);
    }
    G.kl = null;
  };
})();
