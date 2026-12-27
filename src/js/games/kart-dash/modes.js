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
  const K = {};
  window.KartModes = K;
  let E = null;
  const LS = 'gn-kart-mode',
    GH = 'gn-kart-gh-';
  const MODES = (K.MODES = [
    { id: 'race', n: 'RACE' },
    { id: 'team', n: 'TEAM RACE' },
    { id: 'tt', n: 'TIME TRIAL' },
    { id: 'cup1', n: 'LAVI CUP', cup: ['sunny', 'beach', 'snow'] },
    { id: 'cup2', n: 'MOON CUP', cup: ['city', 'snow', 'sunny'] },
  ]);
  const PTS = [15, 12, 10, 9, 8, 7, 6, 5];
  K.env = e => {
    E = e;
  };
  K.mode = () => {
    try {
      const v = localStorage.getItem(LS);
      return MODES.find(m => m.id === v) || MODES[0];
    } catch (_) {
      return MODES[0];
    }
  };
  K.free = () => {
    const A = E && E.ars && E.ars();
    return !(A && (A.counts || A.kl));
  };
  /* before the track is built */
  K.pre = S => {
    if (!E) return;
    if (!K.free()) {
      S.gp = null;
      S.tt = 0;
      return;
    }
    const m = K.mode();
    if (m.cup) {
      if (!S.gp || S.gp.cup !== m.id || S.gp.done) S.gp = { cup: m.id, r: 0, pts: {}, done: 0 };
      S.T = Math.max(S.T || 0, (S.t || 0) + 300);
      S.trkId = m.cup[S.gp.r];
      S.tt = 0;
    } else {
      if (S.gp) {
        S.gp = null;
        S.trkId = undefined;
      }
      S.tt = m.id === 'tt' ? 1 : 0;
    }
  };
  /* after the race is set up */
  K.init = (S, G) => {
    if (!S.tt) return;
    const trk = window.KartTracks ? KartTracks.cur.id : 'sunny';
    let best = null;
    try {
      best = JSON.parse(localStorage.getItem(GH + trk) || 'null');
    } catch (e) {
      report(e);
    }
    G.tt = { trk, best, rec: [], last: -1 };
    const C = G.cpu[0];
    G.cpu = [C];
    C.gh = 1;
    C.it = 1e9;
    C.name = 'GHOST';
    C.col = '#BFC8E0';
    C.z = E.PZ + E.SEG * 3;
    C.x = 0.35;
    C.wraps = 0;
    C.v = 0;
    if (!best) C.hide = 1;
    for (const s of G.segs) if (s.boxes) s.boxes = null;
    G.me.item = 'mush3';
    G.me.roul = 0;
  };
  K.step = (S, G, dt) => {
    const T = G.tt;
    if (!T || G.cd > 0) return;
    const d = G.me,
      L2 = G.LEN;
    if (!G.fin) {
      const i = Math.floor(G.rt * 10);
      if (i > T.last) {
        T.last = i;
        T.rec.push([Math.round(d.tot + E.PZ), +d.x.toFixed(2)]);
      }
    }
    const C = G.cpu[0];
    if (C && T.best && T.best.p) {
      const p = T.best.p,
        f = G.rt * 10,
        i = Math.min(p.length - 2, Math.floor(f)),
        u = Math.min(1, f - i);
      if (i >= 0) {
        const a = p[i],
          b = p[i + 1] || a,
          tot = a[0] + (b[0] - a[0]) * u;
        C.wraps = Math.floor(tot / L2);
        C.z = tot - C.wraps * L2;
        C.x = a[1] + (b[1] - a[1]) * u;
        C.v = (b[0] - a[0]) * 10;
        C.it = 1e9;
        C.spin = 0;
      }
    }
    if (G.fin && !T.saved) {
      T.saved = 1;
      const tm = G.fin.time;
      if (!T.best || tm < T.best.t) {
        T.rec.push([Math.round(d.tot + E.PZ), +d.x.toFixed(2)]);
        try {
          localStorage.setItem(GH + T.trk, JSON.stringify({ t: +tm.toFixed(2), p: T.rec }));
        } catch (e) {
          report(e);
        }
        T.newRec = 1;
        try {
          E.pop(G, 'NEW RECORD!', '#FFD24A', 64);
        } catch (e) {
          report(e);
        }
      }
    }
  };
  /* end of a race: next race of the cup, or the cup podium */
  K.next = S => {
    const G = S.G,
      P = S.gp;
    if (!P || !G || !G.fin) return false;
    if (!P.done) {
      const F = G.fin;
      if (!F.order) {
        const L3 = G.LEN,
          arr = G.cpu
            .map(C => ({ n: C.name, nid: C.nid, col: C.col, tot: C.wraps * L3 + C.z }))
            .sort((p, q) => q.tot - p.tot);
        arr.splice(F.place - 1, 0, { n: 'YOU', me: 1, col: '#FFD24A' });
        F.order = arr;
      }
      if (!F.counted) {
        F.counted = 1;
        P.last = {};
        F.order.forEach((o, i) => {
          const k = o.me ? 'YOU' : o.n;
          P.pts[k] = (P.pts[k] || 0) + (PTS[i] || 0);
          P.col = P.col || {};
          P.col[k] = o.col;
          P.last[k] = i;
        });
      }
      if (P.r < 2) {
        P.r++;
        S.trkId = MODES.find(m => m.id === P.cup).cup[P.r];
        try {
          window.__arc.kart.init(S);
        } catch (e) {
          console.warn(e);
        }
        return true;
      }
      P.done = 1;
      P.t0 = G.fin.t;
      try {
        E.KA.sfx('fin', { place: K.rank(P) });
      } catch (e) {
        report(e);
      }
      return true;
    }
    return G.fin.t - P.t0 < 1.5;
  };
  K.order = P =>
    Object.entries(P.pts).sort((x, y) => y[1] - x[1] || ((P.last || {})[x[0]] || 0) - ((P.last || {})[y[0]] || 0));
  K.rank = P => {
    const a = K.order(P);
    return a.findIndex(x => x[0] === 'YOU') + 1;
  };
  /* MODE chip under the TRACK chip, cup banner, Time Trial best, cup podium */
  K.rect = () => {
    const r = window.KartTracks && KartTracks.rect && KartTracks.rect();
    return r ? [r[0], r[1] + r[3] * 1.15, r[2], r[3]] : null;
  };
  K.draw = (c, S, VW, FONT) => {
    const G = S.G;
    if (!G) return;
    const cv = c.canvas,
      Z = cv.width / VW,
      VH = cv.height / Z;
    c.save();
    c.setTransform(Z, 0, 0, Z, 0, 0);
    try {
      const P = S.gp;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (G.cd > 0 && K.free()) {
        const r = K.rect();
        if (r) {
          c.globalAlpha = 0.92;
          c.beginPath();
          c.roundRect(r[0], r[1], r[2], r[3], r[3] / 2);
          c.fillStyle = '#FF8A3D';
          c.fill();
          c.lineWidth = 2.5;
          c.strokeStyle = 'rgba(255,255,255,.85)';
          c.stroke();
          c.globalAlpha = 1;
          c.fillStyle = '#14102E';
          const k = r[3] / 40;
          c.font = `800 ${Math.round(13 * k)}px ${FONT}`;
          c.fillText('MODE', r[0] + r[2] / 2, r[1] + 12 * k);
          c.font = `900 ${Math.round((K.mode().n.length > 8 ? 12 : 15) * k)}px ${FONT}`;
          c.fillText(K.mode().n, r[0] + r[2] / 2, r[1] + 28 * k);
        }
      }
      if (P && G.cd > 0) {
        c.fillStyle = 'rgba(255,138,61,.92)';
        c.beginPath();
        c.roundRect(VW * 0.26, VH * 0.62 + 54, VW * 0.48, 34, 17);
        c.fill();
        c.fillStyle = '#14102E';
        c.font = `900 18px ${FONT}`;
        c.fillText(MODES.find(m => m.id === P.cup).n + ' · RACE ' + (P.r + 1) + '/3', VW / 2, VH * 0.62 + 71);
      }
      if (G.tt && !G.fin) {
        const b = G.tt.best;
        c.fillStyle = 'rgba(28,27,58,.72)';
        c.beginPath();
        c.roundRect(VW / 2 - 108, 64, 216, 28, 14);
        c.fill();
        c.fillStyle = '#fff';
        c.font = `800 13px ${FONT}`;
        c.fillText(b ? 'BEST ' + fmt(b.t) + '  ·  NOW ' + fmt(G.rt) : 'NO GHOST YET · ' + fmt(G.rt), VW / 2, 79);
      }
      if (P && P.done && G.fin) {
        const k = Math.min(1, (G.fin.t - P.t0) / 0.5);
        c.globalAlpha = k;
        c.fillStyle = '#120F36';
        c.fillRect(0, 0, VW, VH);
        const a = K.order(P);
        c.fillStyle = '#FFD24A';
        c.font = `900 40px ${FONT}`;
        c.fillText(MODES.find(m => m.id === P.cup).n, VW / 2, VH * 0.12);
        const me = K.rank(P);
        c.fillStyle = '#fff';
        c.font = `900 30px ${FONT}`;
        c.fillText(me === 1 ? 'YOU WIN THE CUP!' : me <= 3 ? 'CUP PODIUM!' : 'CUP FINISHED', VW / 2, VH * 0.12 + 46);
        /* podium */ const base = VH * 0.5,
          pw = VW * 0.26,
          H = [VH * 0.13, VH * 0.18, VH * 0.1],
          X = [VW / 2 - pw, VW / 2, VW / 2 + pw],
          ord = [1, 0, 2],
          cols = ['#C9D4E0', '#FFD24A', '#E39A48'];
        ord.forEach((ri, j) => {
          const e = a[ri];
          if (!e) return;
          const x = X[j],
            h = H[j];
          c.fillStyle = cols[j];
          c.beginPath();
          c.roundRect(x - pw / 2 + 6, base - h, pw - 12, h, 10);
          c.fill();
          c.fillStyle = '#14102E';
          c.font = `900 34px ${FONT}`;
          c.fillText(String(ri + 1), x, base - h / 2);
          c.fillStyle = e[0] === 'YOU' ? '#FFD24A' : '#fff';
          c.font = `900 20px ${FONT}`;
          c.fillText(e[0], x, base - h - 34);
          c.font = `800 16px ${FONT}`;
          c.fillStyle = '#BFD4FF';
          c.fillText(e[1] + ' pts', x, base - h - 12);
          if (ri === 0) {
            const TR = window.__kIt && __kIt.trophy;
            if (TR && TR.complete && TR.naturalWidth) {
              const th = 70,
                tw = (th * TR.naturalWidth) / TR.naturalHeight;
              c.drawImage(TR, x - tw / 2, base - h - 130, tw, th);
            }
          }
        });
        c.font = `800 18px ${FONT}`;
        a.forEach((e, i) => {
          const y = base + 34 + i * 28;
          c.fillStyle = e[0] === 'YOU' ? '#FFD24A' : '#fff';
          c.textAlign = 'left';
          c.fillText(i + 1 + '.  ' + e[0], VW * 0.24, y);
          c.textAlign = 'right';
          c.fillText(e[1] + ' pts', VW * 0.76, y);
          c.textAlign = 'center';
        });
        c.globalAlpha = 1;
      }
    } finally {
      c.restore();
    }
  };
  const fmt = t => {
    const m = Math.floor(t / 60),
      s = (t % 60).toFixed(2).padStart(5, '0');
    return m + ':' + s;
  };
  K.hit = (S, px, py) => {
    const G = S.G;
    if (!G || !(G.cd > 0) || !K.free()) return false;
    const r = K.rect();
    if (!r || px < r[0] || px > r[0] + r[2] || py < r[1] || py > r[1] + r[3]) return false;
    const i = (MODES.indexOf(K.mode()) + 1) % MODES.length;
    try {
      localStorage.setItem(LS, MODES[i].id);
    } catch (e) {
      report(e);
    }
    S.gp = null;
    S.tt = 0;
    S.trkId = undefined;
    try {
      window.__arc.kart.init(S);
    } catch (e) {
      console.warn(e);
    }
    try {
      E.KA.sfx('tap');
    } catch (e) {
      report(e);
    }
    return true;
  };
})();
