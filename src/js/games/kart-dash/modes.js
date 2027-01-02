/*
 * MODE chip during the countdown (practice and solo races): Race, Time Trial, Lavi Cup, Moon Cup. -
 * Time Trial: just you and your ghost (your best run on that track, saved on the phone). Start with 3
 * mushrooms, no item boxes. Beat your best and the new ghost is saved ("NEW RECORD!"). - Grand Prix
 * cups of 3 tracks: Lavi Cup (Sunny Circuit, Sunset Beach, Snowy Peaks), Moon Cup (Moonlight City,
 * Snowy Peaks, Sunny Circuit). Race points 15 12 10 9 8 7 6 5 add up over the 3 races (a tie goes to
 * whoever finished ahead in the last race), then the cup standings and a trophy ceremony. Score turns
 * against the other player and live races always use a normal race. Battle mode is out.
 */
(function () {
  const link = {};
  window.KartModes = link;
  let app = null;
  const MODE_KEY = 'gn-kart-mode',
    GHOST_KEY = 'gn-kart-gh-';
  const MODES = (link.MODES = [
    { id: 'race', n: 'RACE' },
    { id: 'team', n: 'TEAM RACE' },
    { id: 'tt', n: 'TIME TRIAL' },
    { id: 'cup1', n: 'LAVI CUP', cup: ['sunny', 'beach', 'snow'] },
    { id: 'cup2', n: 'MOON CUP', cup: ['city', 'snow', 'sunny'] },
  ]);
  const PLACE_POINTS = [15, 12, 10, 9, 8, 7, 6, 5];
  link.env = e => {
    app = e;
  };
  link.mode = () => {
    try {
      const v = Saved.get(MODE_KEY);
      return MODES.find(m => m.id === v) || MODES[0];
    } catch (_) {
      return MODES[0];
    }
  };
  link.save = id => Saved.set(MODE_KEY, id);
  link.free = () => {
    const A = app && app.ars && app.ars();
    return !(A && (A.counts || A.kl));
  };
  /* before the track is built */
  link.pre = state => {
    if (!app) return;
    if (!link.free()) {
      state.gp = null;
      state.tt = 0;
      return;
    }
    const m = link.mode();
    if (m.cup) {
      if (!state.gp || state.gp.cup !== m.id || state.gp.done) state.gp = { cup: m.id, r: 0, pts: {}, done: 0 };
      state.T = Math.max(state.T || 0, (state.t || 0) + 300);
      state.trkId = m.cup[state.gp.r];
      state.tt = 0;
    } else {
      if (state.gp) {
        state.gp = null;
        state.trkId = undefined;
      }
      state.tt = m.id === 'tt' ? 1 : 0;
    }
  };
  /* after the race is set up */
  link.init = (state, G) => {
    if (!state.tt) return;
    const trk = window.KartTracks ? KartTracks.cur.id : 'sunny';
    let best = Saved.json(GHOST_KEY + trk, null);
    G.tt = { trk, best, rec: [], last: -1 };
    const rival = G.cpu[0];
    G.cpu = [rival];
    rival.gh = 1;
    rival.it = 1e9;
    rival.name = 'GHOST';
    rival.col = '#BFC8E0';
    rival.z = app.PZ + app.SEG * 3;
    rival.x = 0.35;
    rival.wraps = 0;
    rival.v = 0;
    if (!best) rival.hide = 1;
    for (const s of G.segs) if (s.boxes) s.boxes = null;
    G.me.item = 'mush3';
    G.me.roul = 0;
  };
  link.step = (state, race, dt) => {
    const T = race.tt;
    if (!T || race.cd > 0) return;
    const mine = race.me,
      trackLength = race.LEN;
    if (!race.fin) {
      const i = Math.floor(race.rt * 10);
      if (i > T.last) {
        T.last = i;
        T.rec.push([Math.round(mine.tot + app.PZ), +mine.x.toFixed(2)]);
      }
    }
    const rival = race.cpu[0];
    if (rival && T.best && T.best.p) {
      const p = T.best.p,
        f = race.rt * 10,
        i = Math.min(p.length - 2, Math.floor(f)),
        u = Math.min(1, f - i);
      if (i >= 0) {
        const a = p[i],
          b = p[i + 1] || a,
          tot = a[0] + (b[0] - a[0]) * u;
        rival.wraps = Math.floor(tot / trackLength);
        rival.z = tot - rival.wraps * trackLength;
        rival.x = a[1] + (b[1] - a[1]) * u;
        rival.v = (b[0] - a[0]) * 10;
        rival.it = 1e9;
        rival.spin = 0;
      }
    }
    if (race.fin && !T.saved) {
      T.saved = 1;
      const time = race.fin.time;
      if (!T.best || time < T.best.t) {
        T.rec.push([Math.round(mine.tot + app.PZ), +mine.x.toFixed(2)]);
        attempt(() => Saved.set(GHOST_KEY + T.trk, JSON.stringify({ t: +time.toFixed(2), p: T.rec })));

        attempt(() => app.pop(race, 'NEW RECORD!', '#FFD24A', 64));
      }
    }
  };
  /* end of a race: next race of the cup, or the cup podium */
  link.next = state => {
    const race = state.G,
      prix = state.gp;
    if (!prix || !race || !race.fin) return false;
    if (!prix.done) {
      const fin = race.fin;
      if (!fin.order) {
        const L3 = race.LEN,
          arr = race.cpu
            .map(C => ({ n: C.name, nid: C.nid, col: C.col, tot: C.wraps * L3 + C.z }))
            .sort((p, q) => q.tot - p.tot);
        arr.splice(fin.place - 1, 0, { n: 'YOU', me: 1, col: '#FFD24A' });
        fin.order = arr;
      }
      if (!fin.counted) {
        fin.counted = 1;
        prix.last = {};
        fin.order.forEach((racer, i) => {
          const k = racer.me ? 'YOU' : racer.n;
          prix.pts[k] = (prix.pts[k] || 0) + (PLACE_POINTS[i] || 0);
          prix.col = prix.col || {};
          prix.col[k] = racer.col;
          prix.last[k] = i;
        });
      }
      if (prix.r < 2) {
        prix.r++;
        state.trkId = MODES.find(m => m.id === prix.cup).cup[prix.r];
        try {
          window.ArcadeGames.kart.init(state);
        } catch (error) {
          console.warn(error);
        }
        return true;
      }
      prix.done = 1;
      prix.t0 = race.fin.t;
      attempt(() => app.KA.sfx('fin', { place: link.rank(prix) }));
      return true;
    }
    return race.fin.t - prix.t0 < 1.5;
  };
  link.order = P =>
    Object.entries(P.pts).sort((x, y) => y[1] - x[1] || ((P.last || {})[x[0]] || 0) - ((P.last || {})[y[0]] || 0));
  link.rank = P => {
    const a = link.order(P);
    return a.findIndex(x => x[0] === 'YOU') + 1;
  };
  /* cup banner, Time Trial best, cup podium */
  link.draw = (ctx, state, viewWidth, FONT) => {
    const race = state.G;
    if (!race) return;
    const canvas = ctx.canvas,
      zoom = canvas.width / viewWidth,
      viewHeight = canvas.height / zoom;
    ctx.save();
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    try {
      const prix = state.gp;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (prix && race.cd > 0) {
        ctx.fillStyle = 'rgba(255,138,61,.92)';
        ctx.beginPath();
        ctx.roundRect(viewWidth * 0.26, viewHeight * 0.62 + 54, viewWidth * 0.48, 34, 17);
        ctx.fill();
        ctx.fillStyle = '#14102E';
        ctx.font = `900 18px ${FONT}`;
        ctx.fillText(
          MODES.find(m => m.id === prix.cup).n + ' · RACE ' + (prix.r + 1) + '/3',
          viewWidth / 2,
          viewHeight * 0.62 + 71,
        );
      }
      if (race.tt && !race.fin) {
        const best = race.tt.best;
        ctx.fillStyle = 'rgba(28,27,58,.72)';
        ctx.beginPath();
        ctx.roundRect(viewWidth / 2 - 108, 64, 216, 28, 14);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = `800 13px ${FONT}`;
        ctx.fillText(
          best
            ? 'BEST ' + lapTimeText(best.t) + '  ·  NOW ' + lapTimeText(race.rt)
            : 'NO GHOST YET · ' + lapTimeText(race.rt),
          viewWidth / 2,
          79,
        );
      }
      if (prix && prix.done && race.fin) {
        const k = Math.min(1, (race.fin.t - prix.t0) / 0.5);
        ctx.globalAlpha = k;
        ctx.fillStyle = '#120F36';
        ctx.fillRect(0, 0, viewWidth, viewHeight);
        const a = link.order(prix);
        ctx.fillStyle = '#FFD24A';
        ctx.font = `900 40px ${FONT}`;
        ctx.fillText(MODES.find(m => m.id === prix.cup).n, viewWidth / 2, viewHeight * 0.12);
        const me = link.rank(prix);
        ctx.fillStyle = '#fff';
        ctx.font = `900 30px ${FONT}`;
        ctx.fillText(
          me === 1 ? 'You won the cup!' : me <= 3 ? 'Cup podium!' : 'Cup finished',
          viewWidth / 2,
          viewHeight * 0.12 + 46,
        );
        // podium
        const base = viewHeight * 0.5,
          pw = viewWidth * 0.26,
          H = [viewHeight * 0.13, viewHeight * 0.18, viewHeight * 0.1],
          X = [viewWidth / 2 - pw, viewWidth / 2, viewWidth / 2 + pw],
          ord = [1, 0, 2],
          cols = ['#C9D4E0', '#FFD24A', '#E39A48'];
        ord.forEach((ri, j) => {
          const e = a[ri];
          if (!e) return;
          const x = X[j],
            h = H[j];
          ctx.fillStyle = cols[j];
          ctx.beginPath();
          ctx.roundRect(x - pw / 2 + 6, base - h, pw - 12, h, 10);
          ctx.fill();
          ctx.fillStyle = '#14102E';
          ctx.font = `900 34px ${FONT}`;
          ctx.fillText(String(ri + 1), x, base - h / 2);
          ctx.fillStyle = e[0] === 'YOU' ? '#FFD24A' : '#fff';
          ctx.font = `900 20px ${FONT}`;
          ctx.fillText(e[0], x, base - h - 34);
          ctx.font = `800 16px ${FONT}`;
          ctx.fillStyle = '#BFD4FF';
          ctx.fillText(e[1] + ' pts', x, base - h - 12);
          if (ri === 0) {
            const trophy = window.kartItems && kartItems.trophy;
            if (trophy && trophy.complete && trophy.naturalWidth) {
              const th = 70,
                tw = (th * trophy.naturalWidth) / trophy.naturalHeight;
              ctx.drawImage(trophy, x - tw / 2, base - h - 130, tw, th);
            }
          }
        });
        ctx.font = `800 18px ${FONT}`;
        a.forEach((e, i) => {
          const y = base + 34 + i * 28;
          ctx.fillStyle = e[0] === 'YOU' ? '#FFD24A' : '#fff';
          ctx.textAlign = 'left';
          ctx.fillText(i + 1 + '.  ' + e[0], viewWidth * 0.24, y);
          ctx.textAlign = 'right';
          ctx.fillText(e[1] + ' pts', viewWidth * 0.76, y);
          ctx.textAlign = 'center';
        });
        ctx.globalAlpha = 1;
      }
    } finally {
      ctx.restore();
    }
  };
  const lapTimeText = t => {
    const m = Math.floor(t / 60),
      s = (t % 60).toFixed(2).padStart(5, '0');
    return m + ':' + s;
  };
})();
