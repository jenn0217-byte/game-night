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
  const link = {};
  window.KartTeams = link;
  let app = null;
  link.env = e => {
    app = e;
  };
  const TEAM_POINTS = [15, 12, 10, 9, 8, 7, 6, 5],
    TEAM_COLORS = ['#FF4D5E', '#3D8BFF'],
    TEAM_NAMES = ['RED', 'BLUE'];
  /* team racing */
  link.wantLive = 0;
  link.init = (state, G) => {
    G.team = null;
    const A = app.ars && app.ars();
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
  link.order = (state, G) => {
    const trackLength = G.LEN,
      arr = G.cpu
        .filter(C => !C.gh)
        .map(C => ({ n: C.name, team: C.team, col: C.col, tot: C.wraps * trackLength + C.z }))
        .sort((p, q) => q.tot - p.tot);
    arr.splice(Math.max(0, Math.min(arr.length, (G.fin ? G.fin.place : G.place) - 1)), 0, {
      n: 'YOU',
      me: 1,
      team: G.me.team,
    });
    return arr;
  };
  link.score = (state, G) => {
    const sc = [0, 0];
    link.order(state, G).forEach((o, i) => {
      if (o.team === 0 || o.team === 1) sc[o.team] += TEAM_POINTS[i] || 0;
    });
    return sc;
  };
  link.mark = (ctx, x, y, k, C) => {
    if (C.team == null) return;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = TEAM_COLORS[C.team];
    ctx.lineWidth = Math.max(1.5, k * 0.012);
    ctx.beginPath();
    ctx.ellipse(x, y - k * 0.005, k * 0.2, k * 0.045, 0, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = TEAM_COLORS[C.team];
    ctx.fill();
    ctx.restore();
  };
  /* room record ghost */
  const packGhost = rec =>
    rec.map(([a, b]) => Math.round(a).toString(36) + ':' + Math.round(b * 100).toString(36)).join(',');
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
      return app.store && app.store.db ? app.store.db.doc('live/kgh_' + trk) : null;
    } catch (_) {
      return null;
    }
  };
  link.tt = (state, race) => {
    const T = race.tt;
    if (!T) return;
    T.room = null;
    const ref = docOf(T.trk);
    if (!ref) return;
    let un = null,
      done = 0;
    attempt(
      () =>
        (un = ref.onSnapshot(
          s => {
            if (done) return;
            done = 1;
            setTimeout(() => {
              un && un();
            }, 0);
            const d = s.exists ? s.data() : null;
            if (!d || !d.p || !(d.t > 0) || race !== state.G) return;
            T.room = { t: +d.t, name: String(d.name || '?').slice(0, 12), by: d.by, p: dec(d.p) };
            if (T.room.p.length < 20) return;
            const C0 = race.cpu[0],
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
            race.cpu.push(C);
          },
          () => {},
        )),
    );
  };
  link.step = (state, race, dt) => {
    const T = race.tt;
    if (!T || race.cd > 0 || race.intro > 0) return;
    const rival = race.cpu.find(c => c.room);
    if (rival && T.room) {
      const p = T.room.p,
        f = race.rt * 10,
        i = Math.min(p.length - 2, Math.floor(f)),
        u = Math.min(1, f - i);
      if (i >= 0) {
        const a = p[i],
          b = p[i + 1] || a,
          tot = a[0] + (b[0] - a[0]) * u,
          trackLength = race.LEN;
        rival.wraps = Math.floor(tot / trackLength);
        rival.z = tot - rival.wraps * trackLength;
        rival.x = a[1] + (b[1] - a[1]) * u;
        rival.v = (b[0] - a[0]) * 10;
        rival.it = 1e9;
        rival.spin = 0;
      }
    }
    if (race.fin && !T.sent) {
      T.sent = 1;
      const time = race.fin.time,
        room = T.room;
      if (!room || time < room.t - 0.005) {
        const ref = docOf(T.trk);
        if (ref && T.rec && T.rec.length > 20) {
          attempt(() =>
            ref.set({
              t: +time.toFixed(2),
              by: app.me,
              name: String(app.myName() || '').slice(0, 12),
              trk: T.trk,
              p: packGhost(T.rec),
              at: Date.now(),
            }),
          );
          T.roomNew = 1;
          attempt(() => app.pop(race, 'ROOM RECORD!', '#FFD24A', 60));
        }
      }
    }
  };
  /* drawing */
  const raceTimeText = t => {
    t = Math.max(0, t);
    const m = Math.floor(t / 60),
      s = t - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2);
  };
  link.draw = (ctx, state, viewWidth, FONT) => {
    const race = state.G;
    if (!race || race.intro > 0) return;
    const canvas = ctx.canvas,
      zoom = canvas.width / viewWidth,
      viewHeight = canvas.height / zoom,
      sideways = viewWidth > viewHeight * 1.2;
    ctx.save();
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    try {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (race.tt && race.tt.room && !race.fin) {
        const room = race.tt.room;
        ctx.fillStyle = 'rgba(120,84,0,.78)';
        ctx.beginPath();
        ctx.roundRect(viewWidth / 2 - 118, 96, 236, 26, 13);
        ctx.fill();
        ctx.fillStyle = '#FFE08A';
        ctx.font = `800 12px ${FONT}`;
        ctx.fillText('★ ROOM RECORD ' + raceTimeText(room.t) + ' · ' + room.name.toUpperCase(), viewWidth / 2, 109);
      }
      if (race.tt && race.fin && race.tt.roomNew) {
        ctx.fillStyle = 'rgba(120,84,0,.85)';
        ctx.beginPath();
        ctx.roundRect(viewWidth / 2 - 140, sideways ? viewHeight - 40 : 96, 280, 30, 15);
        ctx.fill();
        ctx.fillStyle = '#FFE08A';
        ctx.font = `900 14px ${FONT}`;
        ctx.fillText(
          '★ NEW ROOM RECORD · ' + raceTimeText(race.fin.time),
          viewWidth / 2,
          sideways ? viewHeight - 25 : 111,
        );
      }
      if (race.team && !(race.cd > 0)) {
        const teamScores = race.fin && race.fin.tsc ? race.fin.tsc : link.score(state, race),
          team = race.me.team;
        if (race.fin && !race.fin.tsc) race.fin.tsc = teamScores;
        const w = 230,
          x = viewWidth / 2 - w / 2,
          y = sideways && race.fin ? -60 : 92; // the banner below says the score by then
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = 'rgba(28,27,58,.78)';
        ctx.beginPath();
        ctx.roundRect(x, y, w, 30, 15);
        ctx.fill();
        ctx.globalAlpha = 1;
        for (const t of [0, 1]) {
          const cx = viewWidth / 2 + (t ? 1 : -1) * 58;
          ctx.fillStyle = TEAM_COLORS[t];
          ctx.beginPath();
          ctx.arc(viewWidth / 2 + (t ? 1 : -1) * 104, y + 15, 7, 0, 7);
          ctx.fill();
          ctx.fillStyle = t === team ? '#FFE36B' : '#fff';
          ctx.font = `900 ${t === team ? 16 : 14}px ${FONT}`;
          ctx.fillText(TEAM_NAMES[t] + ' ' + teamScores[t], cx, y + 15);
        }
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.fillRect(viewWidth / 2 - 1, y + 7, 2, 16);
        if (race.fin && race.fin.t > 1) {
          const win = teamScores[0] === teamScores[1] ? -1 : teamScores[0] > teamScores[1] ? 0 : 1,
            a = Math.min(1, (race.fin.t - 1) / 0.3);
          ctx.globalAlpha = a;
          const by = sideways ? viewHeight * 0.74 : viewHeight * 0.755,
            tall = sideways ? viewHeight * 0.23 : 78;
          ctx.fillStyle = win < 0 ? '#5A4FB8' : TEAM_COLORS[win];
          ctx.beginPath();
          ctx.roundRect(viewWidth * 0.1, by, viewWidth * 0.8, tall, 20);
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
          ctx.fillStyle = '#fff';
          ctx.font = `900 30px ${FONT}`;
          ctx.fillText(win < 0 ? 'It’s a tie!' : TEAM_NAMES[win] + ' team won!', viewWidth / 2, by + tall * 0.38);
          ctx.font = `800 16px ${FONT}`;
          ctx.fillText(
            win < 0
              ? teamScores[0] + ' to ' + teamScores[1]
              : (win === team ? 'Your team won ' : 'Your team lost ') +
                  Math.max(...teamScores) +
                  ' to ' +
                  Math.min(...teamScores),
            viewWidth / 2,
            by + tall * 0.75,
          );
          ctx.globalAlpha = 1;
        }
      }
    } finally {
      ctx.restore();
    }
  };
})();
