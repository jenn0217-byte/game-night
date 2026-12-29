/* Mini Golf: draws the course */
/* par from the shortest tile path between tee and cup */
const mgPar = h => {
  if (h._par) return h._par;
  const Q = mgGeo(h),
    ok = new Set(Q.polys.filter(o => !'xW'.includes(o.ch)).map(o => o.c + ',' + o.r)),
    t = [Math.floor(h.tee[0]), Math.floor(h.tee[1])],
    e = Math.floor(h.cup[0]) + ',' + Math.floor(h.cup[1]);
  let fr = [t],
    seen = new Set([t.join(',')]),
    d = 0,
    L = 99;
  while (fr.length && d < 60) {
    const nx = [];
    for (const [c, r] of fr) {
      if (c + ',' + r === e) {
        L = d;
        break;
      }
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = c + dc + ',' + (r + dr);
        if (ok.has(k) && !seen.has(k)) {
          seen.add(k);
          nx.push([c + dc, r + dr]);
        }
      }
    }
    if (L < 99) break;
    fr = nx;
    d++;
  }
  if (L >= 99) L = Q.rows + Q.cols;
  const busy = (h.ob || []).filter(o => o[0] === 'mill' || o[0] === 'bump').length + (h.mv || []).length;
  return (h._par = Math.max(2, Math.min(5, 2 + Math.floor(L / 4) + (busy >= 3 ? 1 : 0))));
};
/* the plate at the top: HOLE n/N · PAR p · STROKES s */
function mgPlate(c, g, st) {
  if (st.intro || !g.holes) return;
  const N = mgN(g),
    hi = Math.min(st.hole, N - 1),
    h = mgHole(g.holes[hi]),
    par = mgPar(h),
    r = mgRun(g, me),
    mine = r && r.hole === hi ? r.n || 0 : (((g.card && g.card[me]) || [])[hi] ?? 0);
  const txt = `HOLE ${hi + 1}/${N}`,
    L = mgUi('plate|' + txt + '|' + par + '|' + mine, 52, 9.6, x => {
      x.save();
      x.fillStyle = 'rgba(0,0,0,.28)';
      rrect(x, 0.4, 1.1, 51.2, 8.1, 4);
      x.fill();
      const gg = x.createLinearGradient(0, 0, 0, 9);
      gg.addColorStop(0, '#2d2a5c');
      gg.addColorStop(1, '#1b1938');
      x.fillStyle = gg;
      rrect(x, 0.4, 0.4, 51.2, 8.1, 4);
      x.fill();
      x.strokeStyle = '#FFD447';
      x.lineWidth = 0.55;
      x.stroke();
      const F = (w, p) => `${w} ${p}px Fredoka,-apple-system,"SF Pro Display",Arial,sans-serif`;
      x.textBaseline = 'middle';
      x.textAlign = 'left';
      x.fillStyle = '#fff';
      x.font = F(800, 3.2);
      x.fillText(txt, 3, 4.6);
      x.fillStyle = 'rgba(255,255,255,.25)';
      x.fillRect(19.2, 2, 0.25, 5.2);
      x.fillStyle = '#FFD447';
      x.font = F(800, 2.2);
      x.fillText('PAR', 20.9, 4.6);
      x.fillStyle = '#fff';
      x.font = F(800, 3.5);
      x.fillText(String(par), 26, 4.7);
      x.fillStyle = 'rgba(255,255,255,.25)';
      x.fillRect(29.6, 2, 0.25, 5.2);
      x.fillStyle = '#FFD447';
      x.font = F(800, 2.2);
      x.fillText('STROKES', 31.3, 4.6);
      x.fillStyle = '#fff';
      x.font = F(800, 3.5);
      x.textAlign = 'right';
      x.fillText(String(mine), 48.6, 4.7);
      x.restore();
    });
  c.drawImage(L.cv, 24, 18.2, 52, 9.6);
}
const mgThOf = g => (MGTH[g && g.th] ? g.th : 'classic');
/* the floor pattern, world-anchored: one 4 x 4 tile image per theme, scaled by the camera */
const MGPAT = {};
function mgFloorTheme(c, th, H, X, Y, s, hid) {
  const T = MGTH[th];
  if (!T || !T.tile) return false;
  const k = 'bgth|' + th + '|' + H.toFixed(1),
    L = mgUi(k, 100, H, x => {
      const g = x.createRadialGradient(50, H * 0.47, 10, 50, H * 0.47, Math.hypot(50, H * 0.55));
      g.addColorStop(0, T.base[0]);
      g.addColorStop(1, T.base[1]);
      x.fillStyle = g;
      x.fillRect(0, 0, 100, H);
    });
  c.drawImage(L.cv, 0, 0, 100, H);
  let P = MGPAT[th];
  if (!P) {
    const N = 512,
      cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const x = cv.getContext('2d');
    if (x) {
      x.scale(N / 4, N / 4);
      T.tile(x, mgRand(th.length * 7 + 3));
    }
    P = MGPAT[th] = { cv, pat: null };
  }
  try {
    if (!P.pat) P.pat = c.createPattern(P.cv, 'repeat');
    if (P.pat && P.pat.setTransform && typeof DOMMatrix !== 'undefined') {
      const kk = (4 * s) / 512;
      P.pat.setTransform(new DOMMatrix([kk, 0, 0, kk, X(0), Y(0)]));
      c.save();
      c.globalAlpha = th === 'circus' ? 0.9 : 1;
      c.fillStyle = P.pat;
      c.fillRect(0, 0, 100, H);
      c.restore();
    }
  } catch (e) {
    report(e);
  }
  if (th === 'circus') {
    const g = c.createRadialGradient(50, H * 0.47, H * 0.25, 50, H * 0.47, H * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(40,0,5,.45)');
    c.fillStyle = g;
    c.fillRect(0, 0, 100, H);
  }
  return true;
}

/* drawing caches */

/* things that move every frame: streams, waterfalls, movers, black holes, wormholes, splashes */
function mgDrawDyn(c, h, Q, TT, X, Y, s, th, st, T) {
  const has = h.mv || Q.polys.some(o => 'UDLRW'.includes(o.ch));
  if (!has && !st.fx) return;
  Q.polys.forEach(o => {
    const d = MGCUR[o.ch];
    if (!d && o.ch !== 'W') return;
    const x0 = X(o.c),
      y0 = Y(o.r);
    if (x0 > 100 || y0 > MGCV.H || x0 + s < 0 || y0 + s < 0) return;
    c.save();
    c.beginPath();
    c.rect(x0, y0, s, s);
    c.clip();
    if (o.ch === 'W') {
      // waterfall: white streaks pouring down, foam at the lip
      for (let i = 0; i < 7; i++) {
        const u = (TT * 1.6 + i * 0.37) % 1,
          xx = x0 + s * (0.08 + i * 0.13);
        c.strokeStyle = `rgba(255,255,255,${0.35 + 0.4 * (1 - u)})`;
        c.lineWidth = s * 0.05;
        c.beginPath();
        c.moveTo(xx, y0 + s * u * 1.2 - s * 0.3);
        c.lineTo(xx, y0 + s * u * 1.2);
        c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 6; i++) {
        const ph = Math.sin(TT * 5 + i * 1.7);
        c.beginPath();
        c.arc(x0 + s * (0.1 + i * 0.17), y0 + s * (0.06 + 0.03 * ph), s * (0.07 + 0.02 * ph), 0, 7);
        c.fill();
      }
    } else {
      // stream: chevrons drifting with the flow
      const a = Math.atan2(d[1], d[0]);
      c.translate(x0 + s / 2, y0 + s / 2);
      c.rotate(a);
      c.strokeStyle = 'rgba(255,255,255,.38)';
      c.lineWidth = s * 0.035;
      c.lineCap = 'round';
      for (let k = -1; k <= 1; k++) {
        const off = (((((TT * 0.9 + k * 0.34) % 1) + 1) % 1) - 0.5) * s * 1.0;
        for (const yy of [-0.25, 0.25]) {
          c.beginPath();
          c.moveTo(off - s * 0.08, yy * s - s * 0.1);
          c.lineTo(off + s * 0.03, yy * s);
          c.lineTo(off - s * 0.08, yy * s + s * 0.1);
          c.stroke();
        }
      }
    }
    c.restore();
  });
  for (const m of h.mv || []) {
    if (m.k === 'well') {
      const x = X(m.x),
        y = Y(m.y);
      c.save();
      c.translate(x, y);
      c.rotate(TT * 1.6);
      const R = m.R * s;
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(m.core / m.R, 'rgba(0,0,0,.95)');
      g.addColorStop(0.45, 'rgba(90,40,160,.45)');
      g.addColorStop(1, 'rgba(90,40,160,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, R, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(255,170,90,.55)';
      c.lineWidth = s * 0.03;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(0, 0, R * (0.35 + i * 0.18), i * 2, i * 2 + 3.6);
        c.stroke();
      }
      c.restore();
      continue;
    }
    if (m.k === 'tp') {
      [
        [m.a, '#B44CFF'],
        [m.b, '#29D3FF'],
      ].forEach(([p, col], j) => {
        const x = X(p[0]),
          y = Y(p[1]),
          R = m.r * s;
        c.save();
        c.translate(x, y);
        c.rotate((j ? -1 : 1) * TT * 3);
        const g = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.35, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, R, 0, 7);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = s * 0.022;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(0, 0, R * (0.45 + i * 0.17), i * 2.1, i * 2.1 + 2.2);
          c.stroke();
        }
        c.restore();
      });
      continue;
    }
    const p = mgMvPos(m, TT),
      x = X(p.x),
      y = Y(p.y),
      r = m.r * s;
    c.save();
    c.translate(x, y);
    // shadow
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath();
    c.ellipse(0.03 * s, 0.05 * s, r * (m.n || 1) * 0.62 + r * 0.3, r * 0.8, p.ang, 0, 7);
    c.fill();
    if (m.k === 'gator') {
      c.rotate(p.ang);
      const L = (((m.n || 3) - 1) * (m.sp || 0.2) * s) / 2 + r,
        jaw = 0.18 + 0.18 * Math.max(0, Math.sin(TT * 3));
      c.fillStyle = '#3E7A2E';
      c.beginPath();
      c.moveTo(-L - r * 0.9, 0);
      c.quadraticCurveTo(-L, -r * 0.55, -L * 0.4, -r * 0.85);
      c.lineTo(L * 0.55, -r * 0.8);
      c.quadraticCurveTo(L * 0.8, -r * 0.7, L + r * 0.2, -r * 0.45);
      c.lineTo(L + r * 1.15, -r * jaw);
      c.lineTo(L + r * 0.5, 0);
      c.lineTo(L + r * 1.15, r * jaw);
      c.lineTo(L + r * 0.2, r * 0.45);
      c.quadraticCurveTo(L * 0.8, r * 0.7, L * 0.55, r * 0.8);
      c.lineTo(-L * 0.4, r * 0.85);
      c.quadraticCurveTo(-L, r * 0.55, -L - r * 0.9, 0);
      c.fill();
      c.fillStyle = '#2C5A20';
      for (let i = 0; i < 5; i++) {
        const xx = -L * 0.6 + i * L * 0.32;
        c.beginPath();
        c.moveTo(xx - r * 0.15, 0);
        c.lineTo(xx, -r * 0.3);
        c.lineTo(xx + r * 0.15, 0);
        c.lineTo(xx, r * 0.3);
        c.closePath();
        c.fill();
      }
      [
        [L * 0.45, -r * 0.5],
        [L * 0.45, r * 0.5],
      ].forEach(([ex, ey]) => {
        circ(c, ex, ey, r * 0.22, '#E8E06A');
        circ(c, ex + r * 0.05, ey, r * 0.1, '#111');
      });
      c.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(L + r * (0.6 + i * 0.18), -r * jaw * 0.8);
        c.lineTo(L + r * (0.68 + i * 0.18), -r * jaw * 0.35);
        c.lineTo(L + r * (0.76 + i * 0.18), -r * jaw * 0.8);
        c.fill();
      }
      [
        [-L * 0.2, -r * 0.85],
        [L * 0.3, -r * 0.8],
        [-L * 0.2, r * 0.85],
        [L * 0.3, r * 0.8],
      ].forEach(([fx, fy], i) => {
        c.fillStyle = '#3E7A2E';
        c.beginPath();
        c.ellipse(fx + Math.sin(TT * 6 + i) * r * 0.12, fy + Math.sign(fy) * r * 0.18, r * 0.22, r * 0.14, 0, 0, 7);
        c.fill();
      });
    } else if (m.k === 'hippo') {
      c.rotate(p.ang);
      c.fillStyle = '#7D6E8A';
      c.beginPath();
      c.ellipse(0, 0, r * 1.1, r * 0.95, 0, 0, 7);
      c.fill();
      c.fillStyle = '#9A8BA6';
      c.beginPath();
      c.ellipse(r * 0.75, 0, r * 0.55, r * 0.7, 0, 0, 7);
      c.fill();
      [-1, 1].forEach(k => {
        circ(c, r * 1.05, k * r * 0.3, r * 0.1, '#3A2E44');
        circ(c, -r * 0.6, k * r * 0.75, r * 0.2, '#7D6E8A');
        circ(c, r * 0.1, k * r * 0.42, r * 0.13, '#fff');
        circ(c, r * 0.14, k * r * 0.42, r * 0.07, '#111');
      });
    } else if (m.k === 'ghost') {
      const bob = Math.sin(TT * 4) * r * 0.12;
      c.translate(0, bob);
      c.globalAlpha = 0.88;
      c.fillStyle = '#F4F2FF';
      c.beginPath();
      c.moveTo(-r, r * 0.2);
      c.arc(0, -r * 0.1, r, Math.PI, 0);
      c.lineTo(r, r * 0.85);
      for (let i = 0; i < 4; i++) {
        const xx = r - ((i + 0.5) * r) / 2;
        c.quadraticCurveTo(xx + r * 0.12, r * (0.6 + 0.25 * Math.sin(TT * 8 + i)), xx - r * 0.25, r * 0.85);
      }
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
      circ(c, -r * 0.35, -r * 0.2, r * 0.17, '#2A1B3D');
      circ(c, r * 0.35, -r * 0.2, r * 0.17, '#2A1B3D');
      c.fillStyle = '#2A1B3D';
      c.beginPath();
      c.ellipse(0, r * 0.25, r * 0.16, r * 0.22 * (0.6 + 0.4 * Math.abs(Math.sin(TT * 3))), 0, 0, 7);
      c.fill();
    } else if (m.k === 'rock') {
      c.rotate(TT * (m.spin || 1.2));
      c.fillStyle = '#8E8478';
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2,
          rr = r * (0.82 + 0.18 * Math.sin(i * 2.3 + m.r * 9));
        c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
      [
        [0.3, -0.2, 0.2],
        [-0.3, 0.25, 0.16],
        [-0.1, -0.4, 0.12],
      ].forEach(([a, b, q]) => circ(c, a * r, b * r, q * r, 'rgba(60,55,50,.6)'));
    } else if (m.k === 'ufo') {
      c.fillStyle = 'rgba(120,255,160,.18)';
      c.beginPath();
      c.arc(0, 0, r * 1.35, 0, 7);
      c.fill();
      c.fillStyle = '#B8C2D0';
      c.beginPath();
      c.ellipse(0, 0, r, r * 0.62, 0, 0, 7);
      c.fill();
      c.fillStyle = '#7FE3FF';
      c.beginPath();
      c.arc(0, -r * 0.1, r * 0.42, 0, 7);
      c.fill();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + TT * 2;
        circ(c, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.48, r * 0.09, i % 2 ? '#FFD23F' : '#FF4D6D');
      }
    } else if (m.k === 'cball') {
      c.rotate(TT * 4);
      const cols = ['#E8141B', '#FFD23F', '#2F6BD8', '#FFFFFF'];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = cols[i % 4];
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, r, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
        c.fill();
      }
      circ(c, 0, 0, r * 0.18, '#FFD23F');
    } else {
      circ(c, 0, 0, r, '#fff');
    }
    c.restore();
  }
  if (st.fx) {
    const e = (T - st.fx.t0) / 1000;
    if (e > 0.7) st.fx = null;
    else {
      const x = X(st.fx.at[0]),
        y = Y(st.fx.at[1]),
        col = th === 'space' ? '200,170,255' : th === 'halloween' ? '180,255,120' : '255,255,255';
      for (let i = 0; i < 3; i++) {
        const u = Math.max(0, e - i * 0.08) / 0.6;
        if (u <= 0 || u > 1) continue;
        c.strokeStyle = `rgba(${col},${(1 - u) * 0.9})`;
        c.lineWidth = 0.04 * s;
        c.beginPath();
        c.ellipse(x, y, (0.1 + u * 0.5) * s, (0.07 + u * 0.35) * s, 0, 0, 7);
        c.stroke();
      }
    }
  }
}
const MGC = { layers: new Map(), ui: new Map(), uiKey: '' };
function mgCache(m, key, make, max) {
  let v = m.get(key);
  if (v) return v;
  v = make();
  m.set(key, v);
  if (m.size > (max || 6)) m.delete(m.keys().next().value);
  return v;
}
/*
 * the course image: green, slopes, seams, walls and their shadows, fixed obstacles, bumpers, the cup.
 * Built once per hole and pixel density.
 */
function mgLayer(h, ppt, th) {
  th = MGTH[th] ? th : 'classic';
  const T = MGTH[th];
  return mgCache(
    MGC.layers,
    h.id + ':' + ppt + ':' + th,
    () => {
      const Q = mgGeo(h),
        M = 0.6,
        W = Q.cols + 2 * M,
        H = Q.rows + 2 * M,
        cv = document.createElement('canvas');
      cv.width = Math.ceil(W * ppt);
      cv.height = Math.ceil(H * ppt);
      const c = cv.getContext('2d');
      if (!c) return { cv, M };
      c.scale(ppt, ppt);
      c.translate(M, M);
      const course = x => {
        x.beginPath();
        Q.polys.forEach(o => {
          x.moveTo(o.p[0][0], o.p[0][1]);
          for (let i = 1; i < o.p.length; i++) x.lineTo(o.p[i][0], o.p[i][1]);
          x.closePath();
        });
      };
      /* walls = the outline stroked 0.2 wide, minus the course: a 0.1 band on the floor side */
      const wv = document.createElement('canvas');
      wv.width = cv.width;
      wv.height = cv.height;
      const w = wv.getContext('2d');
      w.scale(ppt, ppt);
      w.translate(M, M);
      w.lineJoin = 'miter';
      w.miterLimit = 2.2;
      w.lineWidth = MG.WALL * 2;
      w.strokeStyle = '#fff';
      Q.loops.forEach(L => {
        w.beginPath();
        L.forEach((p, i) => (i ? w.lineTo(p[0], p[1]) : w.moveTo(p[0], p[1])));
        w.closePath();
        w.stroke();
      });
      w.globalCompositeOperation = 'destination-out';
      course(w);
      w.fill();
      w.globalCompositeOperation = 'source-over';
      const tint = (src, col) => {
        const t = document.createElement('canvas');
        t.width = src.width;
        t.height = src.height;
        const x = t.getContext('2d');
        x.drawImage(src, 0, 0);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = col;
        x.fillRect(0, 0, t.width, t.height);
        return t;
      };
      c.fillStyle = T.turf || MG.GREEN;
      course(c);
      c.fill();
      if (T.turfTex) {
        c.save();
        course(c);
        c.clip();
        T.turfTex(c, Q, mgRand(h.id.charCodeAt(0) * 7 + h.id.charCodeAt(1)));
        c.restore();
      }
      /* slopes: darker toward the arrow; slopes falling north are lit (light green) */
      Q.polys.forEach(o => {
        const d = MGDIR[o.ch];
        if (!d) return;
        const x0 = o.c + 0.5 - d[0] * 0.5,
          y0 = o.r + 0.5 - d[1] * 0.5,
          x1 = o.c + 0.5 + d[0] * 0.5,
          y1 = o.r + 0.5 + d[1] * 0.5,
          g = c.createLinearGradient(x0, y0, x1, y1);
        if (T.turf) {
          if (o.ch === 'u' || o.ch === 'l') {
            g.addColorStop(0, mgShade(T.turf, 1.25));
            g.addColorStop(1, mgShade(T.turf, 1.17));
          } else {
            g.addColorStop(0, mgShade(T.turf, 0.76));
            g.addColorStop(0.85, mgShade(T.turf, 0.62));
            g.addColorStop(1, mgShade(T.turf, 0.65));
          }
        } else if (o.ch === 'u' || o.ch === 'l') {
          g.addColorStop(0, 'rgb(1,182,47)');
          g.addColorStop(1, 'rgb(1,170,43)');
        } else {
          g.addColorStop(0, 'rgb(3,112,29)');
          g.addColorStop(0.85, 'rgb(0,92,18)');
          g.addColorStop(1, 'rgb(0,96,20)');
        }
        c.fillStyle = g;
        c.fillRect(o.c, o.r, 1, 1);
        c.save();
        c.translate(o.c + 0.5, o.r + 0.5);
        c.rotate(Math.atan2(d[1], d[0]));
        c.fillStyle = T.turf
          ? 'rgba(0,0,0,.3)'
          : o.ch === 'u' || o.ch === 'l'
            ? 'rgba(0,105,25,.55)'
            : 'rgba(0,55,8,.55)';
        c.beginPath();
        c.moveTo(0.065, 0);
        c.lineTo(-0.045, -0.06);
        c.lineTo(-0.045, 0.06);
        c.closePath();
        c.fill();
        c.restore();
      });
      /* tile seams, faint */
      c.save();
      course(c);
      c.clip();
      c.strokeStyle = T.seam || 'rgba(255,255,255,.07)';
      c.lineWidth = 0.012;
      c.beginPath();
      for (let x = 1; x < Q.cols; x++) {
        c.moveTo(x, 0);
        c.lineTo(x, Q.rows);
      }
      for (let y = 1; y < Q.rows; y++) {
        c.moveTo(0, y);
        c.lineTo(Q.cols, y);
      }
      c.stroke();
      c.restore();
      /* hazards and streams */
      {
        const R = mgRand(h.id.length * 31 + 7);
        Q.polys.forEach(o => {
          if (!'xWUDLR'.includes(o.ch)) return;
          const x = o.c,
            y = o.r;
          if ('UDLRW'.includes(o.ch) || (o.ch === 'x' && (th === 'jungle' || th === 'classic'))) {
            c.fillStyle = '#2285A0';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            c.strokeStyle = 'rgba(255,255,255,.22)';
            c.lineWidth = 0.02;
            for (let i = 0; i < 3; i++) {
              c.beginPath();
              const cx = x + 0.2 + R() * 0.6,
                cy = y + 0.2 + R() * 0.6;
              c.arc(cx, cy, 0.1 + R() * 0.08, Math.PI * 1.1, Math.PI * 1.9);
              c.stroke();
            }
          } else if (th === 'halloween') {
            c.fillStyle = '#2E6B12';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            for (let i = 0; i < 5; i++) {
              const r = 0.04 + R() * 0.07;
              c.fillStyle = 'rgba(170,255,90,.35)';
              c.beginPath();
              c.arc(x + 0.1 + R() * 0.8, y + 0.1 + R() * 0.8, r, 0, 7);
              c.fill();
              c.strokeStyle = 'rgba(220,255,160,.5)';
              c.lineWidth = 0.012;
              c.stroke();
            }
          } else if (th === 'space') {
            c.fillStyle = '#03040B';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            for (let i = 0; i < 6; i++) {
              c.fillStyle = `rgba(255,255,255,${0.4 + R() * 0.5})`;
              c.beginPath();
              c.arc(x + R(), y + R(), 0.008 + R() * 0.014, 0, 7);
              c.fill();
            }
          } else {
            c.fillStyle = '#2A090D';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            c.strokeStyle = 'rgba(255,220,180,.22)';
            c.lineWidth = 0.02;
            for (let i = 1; i < 5; i++) {
              c.beginPath();
              c.moveTo(x + i * 0.2, y);
              c.lineTo(x + i * 0.2, y + 1);
              c.moveTo(x, y + i * 0.2);
              c.lineTo(x + 1, y + i * 0.2);
              c.stroke();
            }
          }
          /* soft edge where turf meets the hazard */
        });
        /* one soft rim around each pool (not around every tile) */
        const isH = (cc, rr) => Q.polys.some(p => p.c === cc && p.r === rr && 'xWUDLR'.includes(p.ch));
        c.strokeStyle = 'rgba(0,0,0,.28)';
        c.lineWidth = 0.05;
        c.lineCap = 'round';
        c.beginPath();
        Q.polys.forEach(o => {
          if (!'xWUDLR'.includes(o.ch)) return;
          const x = o.c,
            y = o.r;
          if (!isH(x, y - 1)) {
            c.moveTo(x, y + 0.025);
            c.lineTo(x + 1, y + 0.025);
          }
          if (!isH(x, y + 1)) {
            c.moveTo(x, y + 0.975);
            c.lineTo(x + 1, y + 0.975);
          }
          if (!isH(x - 1, y)) {
            c.moveTo(x + 0.025, y);
            c.lineTo(x + 0.025, y + 1);
          }
          if (!isH(x + 1, y)) {
            c.moveTo(x + 0.975, y);
            c.lineTo(x + 0.975, y + 1);
          }
        });
        c.stroke();
      }
      /* wall shadows fall down (light from the top), then the white walls */
      c.save();
      c.setTransform(1, 0, 0, 1, 0, Math.round((0.03 + (T.depth || 0) * 0.8) * ppt));
      c.globalAlpha = T.shadow || 0.22;
      c.drawImage(tint(wv, '#000'), 0, 0);
      c.restore();
      if (T.depth) {
        const sd = tint(wv, T.side || '#bbb');
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        for (let k = Math.max(1, Math.round(T.depth * ppt)); k > 0; k--) c.drawImage(sd, 0, k);
        c.restore();
      }
      let wc = wv;
      if (T.wall || T.wallStripes) {
        wc = tint(wv, T.wall || '#fff');
        const x = wc.getContext('2d');
        x.save();
        x.scale(ppt, ppt);
        x.translate(M, M);
        x.globalCompositeOperation = 'source-atop';
        if (T.wallStripes) {
          x.fillStyle = T.wallStripes[0];
          for (let d = -Q.rows - 2; d < Q.cols + Q.rows + 2; d += 0.36) {
            x.beginPath();
            x.moveTo(d, -1);
            x.lineTo(d + 0.18, -1);
            x.lineTo(d + 0.18 - Q.rows - 2, Q.rows + 1);
            x.lineTo(d - Q.rows - 2, Q.rows + 1);
            x.closePath();
            x.fill();
          }
        }
        if (T.wallTex) T.wallTex(x, Q);
        x.restore();
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(wc, 0, 0);
      c.restore();
      /* fixed obstacles: soft shadow, then white */
      const obPath = (x, o) => {
        x.beginPath();
        x.moveTo(o.P[0][0], o.P[0][1]);
        for (let i = 1; i < o.P.length; i++) x.lineTo(o.P[i][0], o.P[i][1]);
        x.closePath();
      };
      for (const pass of T.depth ? [0, 2, 1] : [0, 1]) {
        c.save();
        if (!pass) {
          c.translate(0.015, 0.035 + (T.depth || 0) * 0.8);
          c.fillStyle = c.strokeStyle = 'rgba(0,0,0,.2)';
        } else if (pass === 2) {
          c.translate(0, T.depth);
          c.fillStyle = c.strokeStyle = T.side;
        } else {
          c.fillStyle = c.strokeStyle = T.wall || '#fff';
        }
        if (pass && T.poly) {
          Q.ob.forEach(o => {
            c.save();
            if (o.t === 'poly') T.poly(c, o);
            else T.stick(c, o.P[0], o.P[1]);
            c.restore();
          });
          Q.circs.forEach(o => {
            c.save();
            T.circ(c, o);
            c.restore();
          });
          c.restore();
          continue;
        }
        Q.ob.forEach(o => {
          if (o.t === 'poly') {
            obPath(c, o);
            c.fill();
          } else {
            c.lineCap = 'round';
            c.lineWidth = MG.STK * 2;
            c.beginPath();
            c.moveTo(o.P[0][0], o.P[0][1]);
            c.lineTo(o.P[1][0], o.P[1][1]);
            c.stroke();
          }
        });
        Q.circs.forEach(o => {
          c.beginPath();
          c.arc(o.x, o.y, o.r, 0, 7);
          c.fill();
        });
        c.restore();
      }
      /* yellow bumpers with the scatter mark */
      Q.bumps.forEach(o => {
        circ(c, o.x + 0.015, o.y + 0.035, o.r, 'rgba(0,0,0,.22)');
        if (T.bump) {
          c.save();
          T.bump(c, o);
          c.restore();
          return;
        }
        const g = c.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
        g.addColorStop(0, '#FFD54A');
        g.addColorStop(1, '#E9AE0C');
        circ(c, o.x, o.y, o.r, null);
        c.fillStyle = g;
        c.fill();
        c.save();
        c.translate(o.x, o.y);
        c.fillStyle = c.strokeStyle = '#7A5A10';
        c.lineWidth = 0.022;
        c.lineCap = 'round';
        circ(c, 0, 0, 0.028, '#7A5A10');
        for (let i = 0; i < 6; i++) {
          c.save();
          c.rotate((i * Math.PI) / 3 - Math.PI / 2);
          c.beginPath();
          c.moveTo(0, -0.07);
          c.lineTo(0, -0.15);
          c.stroke();
          c.beginPath();
          c.moveTo(0, -0.19);
          c.lineTo(-0.045, -0.135);
          c.lineTo(0.045, -0.135);
          c.closePath();
          c.fill();
          c.restore();
        }
        c.restore();
      });
      /* the cup */
      {
        const [x, y] = h.cup;
        if (T.cupRim) {
          circ(c, x, y, MG.CUP * 1.45, 'rgba(255,255,255,.9)');
          circ(c, x, y + 0.012, MG.CUP * 1.08, '#2a2a2e');
        }
        circ(c, x, y, MG.CUP, '#0B0B0C');
        const g = c.createRadialGradient(x + 0.02, y + 0.025, 0, x, y, MG.CUP);
        g.addColorStop(0, 'rgba(70,70,74,.55)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, MG.CUP, 0, 7);
        c.fill();
      }
      return { cv, M };
    },
    4,
  );
}
