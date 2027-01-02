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
  const link = {};
  window.KartLive = link;
  let app = null;
  link.env = e => {
    app = e;
  };
  const nowMs = () => Date.now() + (window.clockOffset || 0);
  const path = (gid, p, i) => 'live/' + gid + '_k_' + p + '_' + i;
  /* a computer player never joins a live race, so that game only has Play */
  link.btn = game =>
    game.status === 'done' || game.bot
      ? ''
      : `<div class="wkk2"><button data-act="kart-live">Race live<small>you two and 6 karts</small></button><button data-act="kart-liveteam">Team race live<small>4 against 4</small></button></div>`;
  /* tap: join if the other phone is hosting, else host */
  link.go = (game, X) => {
    const { store, me, other, toast, render } = X;
    if (!store.db) {
      toast('Racing live needs you both online');
      return;
    }
    const start = (role, seed, trk, team) => {
      X.set({
        gid: game.id,
        key: 'kart',
        on: true,
        counts: false,
        seed: seed || Math.floor(Math.random() * 1e9) + 1,
        kl: {
          role,
          trk: trk || null,
          team: role === 'host' ? (window.KartTeams && KartTeams.wantLive ? 1 : 0) : team ? 1 : 0,
        },
      });
      if (window.KartTeams) KartTeams.wantLive = 0;
      render();
    };
    link.join = packet => start('guest', packet.seed, packet.trk, packet.team);
    /* the other phone waits already: join its race. If not, `nobody` goes on */
    const joinOr = nobody => {
      let done = false,
        un = null;
      try {
        un = store.db.doc(path(game.id, other(me), 0)).onSnapshot(
          s => {
            if (done) return;
            done = true;
            setTimeout(() => {
              un && un();
            }, 0);
            const d = s.exists ? s.data() : null;
            if (d && d.kl && d.host && !d.bye && !d.go0 && Math.abs(nowMs() - d.at) < 6000)
              start('guest', d.seed, d.trk, d.team);
            else nobody();
          },
          () => toast('Could not connect'),
        );
      } catch (_) {
        toast('Could not connect');
      }
    };
    // whoever comes first picks the track; the other may have started while the tracks were up
    joinOr(() => window.KartRaces.pickTrack(track => joinOr(() => start('host', 0, track))));
  };
  /* race start: called from the kart init */
  link.init = (state, G) => {
    link.S = state;
    const arcade = app.ars();
    if (!arcade || !arcade.kl || arcade.gid == null) return;
    const role = arcade.kl.role,
      db = app.store.db,
      me = app.me,
      other = app.other;
    if (!db) return;
    const N = (G.kl = {
      role,
      gid: arcade.gid,
      seed: arcade.seed,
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
    const rival = G.cpu[6];
    rival.rem = 1;
    rival.name = String(app.nameOf(other(me)) || 'Friend').slice(0, 10);
    rival.col = (app && app.PCOL && app.PCOL[other(me)]) || '#1F6BFF';
    rival.hair = '#5A3A22';
    rival.it = 1e9;
    N.my = [0, 1, 2].map(i => window.LiveLink.doc(db.doc(path(N.gid, me, i))));
    N.un = [0, 1, 2].map(i =>
      db.doc(path(N.gid, other(me), i)).onSnapshot(
        s => {
          const d = s.exists ? s.data() : null;
          const A2 = app.ars();
          if (d && d.kl && A2 && A2.S === state) link.inc(state, G, d);
        },
        () => {},
      ),
    );
    link.send(state, G, 1);
  };
  link.inc = (state, G, packet) => {
    const net = G.kl;
    if (!net) return;
    if (net.role === 'host' && packet.host) {
      // both tapped at the same moment and each opened a race: one joins the other's
      const open = net.wait && !packet.go0 && Math.abs(nowMs() - packet.at) < 6000;
      if (window.LiveLink.givesWay(open, packet)) {
        attempt(() => net.un.forEach(stop => stop()));
        G.kl = null;
        link.join(packet);
      }
      return;
    }
    if (packet.seq <= (net.other.seq || 0)) return;
    if (packet.seed && packet.seed !== net.seed && net.role === 'guest') return;
    if (packet.bye) {
      net.lastIn = 0;
      net.other.seq = packet.seq;
      return;
    }
    net.other = packet;
    net.lastIn = nowMs();
    if (net.lost) {
      const rival = G.cpu[6];
      if (!net.home) attempt(() => app.pop(G, rival.name + ' is back!', '#7CFF8A', 46));
      net.lost = net.home = 0;
      rival.rem = 1;
      rival.it = 1e9;
    }
    if (net.wait) {
      if (net.role === 'host' && !net.goAt) {
        net.goAt = nowMs() + 3200;
        link.send(state, G, 1);
      }
      if (net.role === 'guest' && packet.goAt) net.goAt = packet.goAt;
    }
    /* their item events, once each */
    for (const e of packet.ev || [])
      if (!net.seen[e.n]) {
        net.seen[e.n] = 1;
        if (!net.wait) link.apply(state, G, e);
      }
  };
  link.ev = (G, o) => {
    const net = G.kl;
    net.evn++;
    net.ev.push(Object.assign({ n: net.evn }, o));
    if (net.ev.length > 8) net.ev.shift();
  };
  link.send = (state, race, force) => {
    const net = race.kl;
    if (!net || !net.my) return;
    const t = nowMs();
    if (!force && t - net.sendT < 200) return;
    net.sendT = t;
    const mine = race.me,
      trackLength = race.LEN;
    const o = {
      kl: 1,
      host: net.role === 'host' ? 1 : 0,
      seed: net.seed,
      trk: (app.ars() && app.ars().kl && app.ars().kl.trk) || null,
      team: app.ars() && app.ars().kl && app.ars().kl.team ? 1 : 0,
      at: t,
      seq: ++net.seq,
      goAt: net.goAt || 0,
      ev: net.ev,
      tot: Math.round(mine.tot + app.PZ),
      x: +mine.x.toFixed(3),
      v: Math.round(mine.v),
      lean: +(mine.lean || 0).toFixed(2),
      spin: mine.spin > 0 ? 1 : 0,
      inv: mine.inv > 0 ? 1 : 0,
      star: mine.inv > 0 ? 1 : 0,
      fin: race.fin ? { place: race.fin.place, time: +race.fin.time.toFixed(2) } : null,
      go0: net.wait ? 0 : 1,
    };
    if (net.role === 'host')
      o.cpu = race.cpu
        .slice(0, 6)
        .map(C => [Math.round(C.wraps * trackLength + C.z), +C.x.toFixed(3), Math.round(C.v), C.spin > 0 ? 1 : 0]);
    const doc = net.my[net.docI++ % 3];
    attempt(() => doc.set(o));
  };
  /* my items go to the other phone */
  link.used = (state, G, d, it, dir) => {
    const net = G.kl;
    if (!net || net.wait) return;
    link.ev(G, { k: it, dir: dir || 0, tot: Math.round(d.tot + app.PZ), x: +d.x.toFixed(3), v: Math.round(d.v) });
    link.send(state, G, 1);
  };
  /* their items on my phone */
  link.apply = (state, G, e) => {
    const mine = G.me,
      trackLength = G.LEN,
      me0 = mine.tot + app.PZ,
      dz = me0 - e.tot,
      fake = { z: (((e.tot - app.PZ) % trackLength) + trackLength) % trackLength, x: e.x, v: e.v, steer: 0 };
    if (e.k === 'banana') app.KM.throwBanana(G, fake, e.dir === 1 ? 1 : -1);
    else if (e.k === 'shell') app.KM.throwShell(G, fake, 'shell', e.dir === -1 ? -1 : 1);
    else if (e.k === 'red') {
      /* the red shell goes for the first kart ahead of them: if that is me, it's the red warning */
      let best = 1e12;
      for (const rival of G.cpu) {
        if (rival.rem) continue;
        const q = rival.wraps * trackLength + rival.z - e.tot;
        if (q > 0 && q < best) best = q;
      }
      if (dz > 0 && dz < best && e.dir !== -1) {
        if (!G.inc && !G.fin) G.inc = { t: Math.min(1.9, 0.6 + dz / (app.MAX * 2)) };
      } else app.KM.throwShell(G, fake, 'red', e.dir === -1 ? -1 : 1);
    } else if (e.k === 'bolt') {
      if (!G.fin && mine.inv <= 0) {
        if (app.spinOut(G, mine, 'LIGHTNING!', 1)) mine.v *= 0.6;
      }
    } else if (e.k === 'horn') {
      if (Math.abs(dz) < app.SEG * 9 && !G.fin) app.spinOut(G, mine, 'HONK!', 1);
    }
  };
  link.step = (state, race, dt) => {
    const net = race.kl;
    if (!net) return;
    const t = nowMs(),
      trackLength = race.LEN,
      mine = race.me;
    if (net.wait) {
      /* hold the countdown until both phones are in, then count down together */
      if (net.goAt) {
        const left = (net.goAt - t) / 1000;
        if (left <= 3) {
          net.wait = 0;
          race.cd = Math.max(0.05, left);

          for (const e of net.other.ev || []) net.seen[e.n] = 1;
        } else race.cd = 3;
      } else {
        race.cd = 3;
        if (!net.t0) net.t0 = t;
        if (t - net.t0 > 25000) {
          net.wait = 0;
          net.solo = 1;
          race.cpu[6].rem = 0;
          race.cpu[6].it = 5;
          attempt(() => app.pop(race, 'Racing the computer', '#fff', 44));
        }
      }
      link.send(state, race, t - net.sendT > 900);
      return;
    }
    if (net.solo) return;
    // the lights go by the clock both phones share, a slow phone does not count slower
    if (race.cd > 0 && net.goAt) race.cd = Math.min(race.cd, Math.max(0.01, (net.goAt - t) / 1000));
    link.send(state, race, 0);
    /* dropped out? the computer drives their kart */
    if (!net.lost && t - net.lastIn > 4000) {
      net.lost = 1;
      const rival = race.cpu[6];
      if (net.other.fin) {
        // finished and gone: nothing is left to drive, their kart stays past the line
        net.home = { wraps: rival.wraps, z: rival.z, v: 0 };
        return;
      }
      rival.rem = 0;
      rival.it = 6;
      if (!race.fin) attempt(() => app.pop(race, rival.name + ' dropped out, computer drives', '#FFB84A', 40));
    }
    if (net.home) Object.assign(race.cpu[6], net.home);
    if (net.lost) return;
    const other = net.other,
      age = Math.min(0.45, (t - net.lastIn) / 1000);
    const rival = race.cpu[6];
    if (other && other.tot != null) {
      const want = other.tot + (other.fin ? 0 : other.v * age),
        cur = rival.wraps * trackLength + rival.z,
        nt = Math.abs(want - cur) > app.SEG * 25 ? want : cur + (want - cur) * Math.min(1, dt * 9);
      rival.wraps = Math.floor(nt / trackLength);
      rival.z = nt - rival.wraps * trackLength;
      rival.x += (other.x - rival.x) * Math.min(1, dt * 10);
      rival.v = other.v;
      rival.lean = other.lean;
      rival.it = 1e9;
      rival.shr = 0;
      if (other.spin && rival.spin <= 0) {
        rival.spin = 0.9;
      }
      if (!other.spin && rival.spin > 0 && rival.spin < 0.5) rival.spin = 0;
      rival.inv = other.star ? 1 : 0;
      /* their star bumps me */
      const q = rival.wraps * trackLength + rival.z - (mine.tot + app.PZ);
      if (
        other.star &&
        Math.abs(q) < app.SEG * 0.7 &&
        Math.abs(rival.x - mine.x) < 0.3 &&
        mine.inv <= 0 &&
        mine.spin <= 0 &&
        !race.fin
      )
        app.spinOut(race, mine, 'POW!', 1);
    }
    /* guest: the host's computer karts */
    if (net.role === 'guest' && other && other.cpu)
      other.cpu.forEach((a, i) => {
        const C = race.cpu[i];
        if (!C) return;
        const want = a[0] + a[2] * age,
          cur = C.wraps * trackLength + C.z,
          nt = Math.abs(want - cur) > app.SEG * 25 ? want : cur + (want - cur) * Math.min(1, dt * 6);
        C.wraps = Math.floor(nt / trackLength);
        C.z = nt - C.wraps * trackLength;
        C.x += (a[1] - C.x) * Math.min(1, dt * 6);
        C.v = a[2];
        C.it = 1e9;
        if (a[3] && C.spin <= 0) C.spin = 0.9;
      });
  };
  link.draw = (c, state, viewWidth, FONT) => {
    const race = state.G,
      N = race && race.kl;
    if (!N) return;
    const canvas = c.canvas,
      zoom = canvas.width / viewWidth,
      viewHeight = canvas.height / zoom;
    c.save();
    c.setTransform(zoom, 0, 0, zoom, 0, 0);
    try {
      link.draw2(c, state, viewWidth, viewHeight, FONT, race, N);
    } finally {
      c.restore();
    }
  };
  link.draw2 = (ctx, state, viewWidth, viewHeight, FONT, race, net) => {
    const box = (t1, t2) => {
      ctx.save();
      ctx.fillStyle = 'rgba(20,16,50,.82)';
      ctx.beginPath();
      ctx.roundRect(viewWidth * 0.08, viewHeight * 0.3, viewWidth * 0.84, 120, 24);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = `900 34px ${FONT}`;
      ctx.fillText(t1, viewWidth / 2, viewHeight * 0.3 + 52);
      ctx.font = `800 22px ${FONT}`;
      ctx.fillStyle = '#BFD4FF';
      ctx.fillText(t2, viewWidth / 2, viewHeight * 0.3 + 90);
      ctx.restore();
    };
    if (net.wait && !net.goAt)
      box(
        net.role === 'host' ? 'Waiting for ' + race.cpu[6].name + '…' : 'Joining…',
        net.role === 'host'
          ? `Ask them to tap ${app.ars()?.kl?.team ? 'Team race live' : 'Race live'}`
          : 'Starting in a moment',
      );
    /* name tag over their kart is drawn by the race board; show a small LIVE chip */
    if (!net.wait && !net.solo) {
      ctx.save();
      ctx.fillStyle = net.lost && !net.home ? '#FFB84A' : '#3DD68C';
      const g = [viewWidth - 130, viewHeight * 0.22, 116, 40],
        y = g[1] + g[3] + 10;
      ctx.beginPath();
      ctx.roundRect(g[0], y, g[2], 30, 15);
      ctx.fill();
      ctx.fillStyle = '#14102E';
      ctx.font = `900 16px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(net.home ? 'FINISHED' : net.lost ? 'COMPUTER' : '● LIVE', g[0] + g[2] / 2, y + 15);
      ctx.restore();
    }
  };
  link.stop = G => {
    const N = G && G.kl;
    if (!N) return;
    attempt(() => N.un.forEach(u => u && u()));
    attempt(() => N.my[0].set({ kl: 1, bye: 1, at: nowMs(), seq: ++N.seq }));
    G.kl = null;
  };
})();
