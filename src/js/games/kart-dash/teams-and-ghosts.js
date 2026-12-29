/*
 * team racing + room record ghosts. TEAM RACE (MODE chip, solo/practice) and "Team race live" (two
 * phones): 4 against 4. Red team = the host (or you in a solo race) + Pip, Bo, Rue. Blue team = Zee,
 * Kit, Mo + the other phone (Vi in a solo race). Race points by place (15 12 10 9 8 7 6 5) add up per
 * team; the live score shows at the top and a banner names the winning team. Each kart has a ring in
 * its team colour. ROOM RECORD GHOST (Time Trial): the best run on each track is shared through the
 * room (live/kgh_<track>), so you race the record holder's gold ghost as well as your own grey one.
 * Beat it and your run becomes the new room record on every phone.
 */
(function () {
  const K = {};
  window.KartTeams = K;
  let E = null;
  K.env = e => {
    E = e;
  };
  const PTS = [15, 12, 10, 9, 8, 7, 6, 5],
    TC = ['#FF4D5E', '#3D8BFF'],
    TN = ['RED', 'BLUE'];
  /* team racing */
  K.wantLive = 0;
  K.init = (S, G) => {
    G.team = null;
    const A = E.ars && E.ars();
    let on = 0,
      guest = 0;
    if (A && A.kl) {
      on = !!A.kl.team;
      guest = A.kl.role === 'guest';
    } else if (!(A && A.counts) && window.KartModes && KartModes.free() && KartModes.mode().id === 'team') on = 1;
    if (!on) return;
    G.team = { guest };
    G.me.team = guest ? 1 : 0;
    G.cpu.forEach((C, i) => {
      C.team = i === 6 ? (guest ? 0 : 1) : i % 2;
    });
  };
  K.order = (S, G) => {
    const L2 = G.LEN,
      arr = G.cpu
        .filter(C => !C.gh)
        .map(C => ({ n: C.name, team: C.team, col: C.col, tot: C.wraps * L2 + C.z }))
        .sort((p, q) => q.tot - p.tot);
    arr.splice(Math.max(0, Math.min(arr.length, (G.fin ? G.fin.place : G.place) - 1)), 0, {
      n: 'YOU',
      me: 1,
      team: G.me.team,
    });
    return arr;
  };
  K.score = (S, G) => {
    const sc = [0, 0];
    K.order(S, G).forEach((o, i) => {
      if (o.team === 0 || o.team === 1) sc[o.team] += PTS[i] || 0;
    });
    return sc;
  };
  K.mark = (c, x, y, k, C) => {
    if (C.team == null) return;
    c.save();
    c.globalAlpha = 0.85;
    c.strokeStyle = TC[C.team];
    c.lineWidth = Math.max(1.5, k * 0.012);
    c.beginPath();
    c.ellipse(x, y - k * 0.005, k * 0.2, k * 0.045, 0, 0, 7);
    c.stroke();
    c.globalAlpha = 0.25;
    c.fillStyle = TC[C.team];
    c.fill();
    c.restore();
  };
  /* room record ghost */
  const enc = p => p.map(([a, b]) => Math.round(a).toString(36) + ':' + Math.round(b * 100).toString(36)).join(',');
  const dec = s =>
    String(s || '')
      .split(',')
      .filter(Boolean)
      .map(q => {
        const [a, b] = q.split(':');
        return [parseInt(a, 36), parseInt(b, 36) / 100];
      });
  const docOf = trk => {
    try {
      return E.store && E.store.db ? E.store.db.doc('live/kgh_' + trk) : null;
    } catch (_) {
      return null;
    }
  };
  K.tt = (S, G) => {
    const T = G.tt;
    if (!T) return;
    T.room = null;
    const ref = docOf(T.trk);
    if (!ref) return;
    let un = null,
      done = 0;
    try {
      un = ref.onSnapshot(
        s => {
          if (done) return;
          done = 1;
          setTimeout(() => {
            un && un();
          }, 0);
          const d = s.exists ? s.data() : null;
          if (!d || !d.p || !(d.t > 0) || G !== S.G) return;
          T.room = { t: +d.t, name: String(d.name || '?').slice(0, 12), by: d.by, p: dec(d.p) };
          if (T.room.p.length < 20) return;
          const C0 = G.cpu[0],
            C = {
              ...C0,
              nid: 7,
              gh: 1,
              name: T.room.name + ' ★',
              col: '#FFD24A',
              hide: 0,
              wraps: 0,
              z: C0.z,
              x: -0.35,
              v: 0,
              it: 1e9,
              room: 1,
            };
          G.cpu.push(C);
        },
        () => {},
      );
    } catch (e) {
      report(e);
    }
  };
  K.step = (S, G, dt) => {
    const T = G.tt;
    if (!T || G.cd > 0 || G.intro > 0) return;
    const C = G.cpu.find(c => c.room);
    if (C && T.room) {
      const p = T.room.p,
        f = G.rt * 10,
        i = Math.min(p.length - 2, Math.floor(f)),
        u = Math.min(1, f - i);
      if (i >= 0) {
        const a = p[i],
          b = p[i + 1] || a,
          tot = a[0] + (b[0] - a[0]) * u,
          L2 = G.LEN;
        C.wraps = Math.floor(tot / L2);
        C.z = tot - C.wraps * L2;
        C.x = a[1] + (b[1] - a[1]) * u;
        C.v = (b[0] - a[0]) * 10;
        C.it = 1e9;
        C.spin = 0;
      }
    }
    if (G.fin && !T.sent) {
      T.sent = 1;
      const tm = G.fin.time,
        R = T.room;
      if (!R || tm < R.t - 0.005) {
        const ref = docOf(T.trk);
        if (ref && T.rec && T.rec.length > 20) {
          try {
            ref.set({
              t: +tm.toFixed(2),
              by: E.me,
              name: String(E.myName() || '').slice(0, 12),
              trk: T.trk,
              p: enc(T.rec),
              at: Date.now(),
            });
          } catch (e) {
            report(e);
          }
          T.roomNew = 1;
          try {
            E.pop(G, 'ROOM RECORD!', '#FFD24A', 60);
          } catch (e) {
            report(e);
          }
        }
      }
    }
  };
  /* drawing */
  const fmt = t => {
    t = Math.max(0, t);
    const m = Math.floor(t / 60),
      s = t - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2);
  };
  K.draw = (c, S, VW, FONT) => {
    const G = S.G;
    if (!G || G.intro > 0) return;
    const cv = c.canvas,
      Z = cv.width / VW,
      VH = cv.height / Z,
      sideways = VW > VH * 1.2;
    c.save();
    c.setTransform(Z, 0, 0, Z, 0, 0);
    try {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (G.tt && G.tt.room && !G.fin) {
        const R = G.tt.room;
        c.fillStyle = 'rgba(120,84,0,.78)';
        c.beginPath();
        c.roundRect(VW / 2 - 118, 96, 236, 26, 13);
        c.fill();
        c.fillStyle = '#FFE08A';
        c.font = `800 12px ${FONT}`;
        c.fillText('★ ROOM RECORD ' + fmt(R.t) + ' · ' + R.name.toUpperCase(), VW / 2, 109);
      }
      if (G.tt && G.fin && G.tt.roomNew) {
        c.fillStyle = 'rgba(120,84,0,.85)';
        c.beginPath();
        c.roundRect(VW / 2 - 140, sideways ? VH - 40 : 96, 280, 30, 15);
        c.fill();
        c.fillStyle = '#FFE08A';
        c.font = `900 14px ${FONT}`;
        c.fillText('★ NEW ROOM RECORD · ' + fmt(G.fin.time), VW / 2, sideways ? VH - 25 : 111);
      }
      if (G.team && !(G.cd > 0)) {
        const sc = G.fin && G.fin.tsc ? G.fin.tsc : K.score(S, G),
          my = G.me.team;
        if (G.fin && !G.fin.tsc) G.fin.tsc = sc;
        const w = 230,
          x = VW / 2 - w / 2,
          y = sideways && G.fin ? -60 : 92; // the banner below says the score by then
        c.globalAlpha = 0.92;
        c.fillStyle = 'rgba(28,27,58,.78)';
        c.beginPath();
        c.roundRect(x, y, w, 30, 15);
        c.fill();
        c.globalAlpha = 1;
        for (const t of [0, 1]) {
          const cx = VW / 2 + (t ? 1 : -1) * 58;
          c.fillStyle = TC[t];
          c.beginPath();
          c.arc(VW / 2 + (t ? 1 : -1) * 104, y + 15, 7, 0, 7);
          c.fill();
          c.fillStyle = t === my ? '#FFE36B' : '#fff';
          c.font = `900 ${t === my ? 16 : 14}px ${FONT}`;
          c.fillText(TN[t] + ' ' + sc[t], cx, y + 15);
        }
        c.fillStyle = 'rgba(255,255,255,.5)';
        c.fillRect(VW / 2 - 1, y + 7, 2, 16);
        if (G.fin && G.fin.t > 1) {
          const win = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1,
            a = Math.min(1, (G.fin.t - 1) / 0.3);
          c.globalAlpha = a;
          const by = sideways ? VH * 0.74 : VH * 0.755,
            tall = sideways ? VH * 0.23 : 78;
          c.fillStyle = win < 0 ? '#5A4FB8' : TC[win];
          c.beginPath();
          c.roundRect(VW * 0.1, by, VW * 0.8, tall, 20);
          c.fill();
          c.lineWidth = 4;
          c.strokeStyle = '#fff';
          c.stroke();
          c.fillStyle = '#fff';
          c.font = `900 30px ${FONT}`;
          c.fillText(win < 0 ? 'It’s a tie!' : TN[win] + ' team won!', VW / 2, by + tall * 0.38);
          c.font = `800 16px ${FONT}`;
          c.fillText(
            win < 0
              ? sc[0] + ' to ' + sc[1]
              : (win === my ? 'Your team won ' : 'Your team lost ') + Math.max(...sc) + ' to ' + Math.min(...sc),
            VW / 2,
            by + tall * 0.75,
          );
          c.globalAlpha = 1;
        }
      }
    } finally {
      c.restore();
    }
  };
})();
