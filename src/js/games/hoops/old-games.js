/* Hoops games that were started before rounds of 45 seconds existed. They can still be opened, played and looked back at;
   a new game is always the one in game.js. */
/* Scene: W=100 wide, H set to fill the screen. Floor perspective: screen scale s=1/Z (Z=1 at the ball, ~3.03 at the rim).
   y on the floor = HPy0 + HPc*s; a point h units above the floor is drawn h*s higher; x = 50 + X*s. */
const HP = { T: 45, r: 7.2, Zr: 3.03, Zb: 3.2, Zp: 3.3, Zw: 3.4, rimRx: 5.6, rimRy: 1.45, boardW: 23, win: 80 };
const hoopDur = g => (g && g.dur) || 30;
const hoopStarted = g => ((g && g.started) || {})[me] || null;
const hoopLive = g => ((g && g.live) || {})[me] || 0;
const hoopLeft = g => {
  const s0 = hoopStarted(g);
  return s0 ? hoopDur(g) - (now() - s0) / 1000 : hoopDur(g);
};
function hoopGeo(H) {
  const c = (0.225 * H + HP.r) / (1 - 1 / HP.Zw),
    y0 = 0.635 * H - c / HP.Zw,
    fy = s => y0 + c * s,
    rimY = 0.36 * H,
    hr = (fy(1 / HP.Zr) - rimY) * HP.Zr;
  return {
    H,
    c,
    y0,
    fy,
    rimY,
    hr,
    ballY: 0.855 * H,
    seam: 0.635 * H,
    P: (X, h, Z) => {
      const s = 1 / Z;
      return [50 + X * s, fy(s) - h * s, s];
    },
  };
}
/*
 * swipe -> shot. Aim from the path direction (first quarter of the travel ignored, thumbs start
 * sticky); power from the length plus the
 *    speed over the LAST ~80ms of the gesture, so a slow wind-up or a laggy first event never weakens
 *    the throw. Null for a tap.
 */
function hoopShotOf(pts, H) {
  if (!pts || pts.length < 2) return null;
  const a = pts[0],
    z = pts[pts.length - 1],
    dy = a.y - z.y;
  if (dy < 0.06 * H) return null;
  let i = 0;
  while (i < pts.length - 1 && a.y - pts[i].y < dy * 0.25) i++;
  const b = pts[Math.max(0, i - 1)];
  const ang = Math.atan2(z.x - b.x, Math.max(1, b.y - z.y));
  const t0 = z.t - HP.win;
  let j = pts.length - 1;
  while (j > 0 && pts[j].t > t0) j--;
  let p0 = pts[j];
  if (pts[j].t < t0 && j < pts.length - 1) {
    const q = pts[j + 1],
      f = (t0 - p0.t) / Math.max(1, q.t - p0.t);
    p0 = { x: p0.x + (q.x - p0.x) * f, y: p0.y + (q.y - p0.y) * f, t: t0 };
  }
  const dt = Math.max(0.016, (z.t - p0.t) / 1000),
    vf = Math.max(0, (p0.y - z.y) / dt) / H,
    L = dy / H,
    p = 0.5 * (L / 0.32) + 0.5 * (vf / 2.3);
  return { ang, p, L, v: vf, dur: (z.t - a.t) / 1000 };
}
/* outcome is fixed at release, the animation plays it out. Straight medium flick: ~90% makes; every miss says why. */
const hoopWhy = (X, p, ex, ep) =>
  Math.abs(ex) >= Math.abs(ep) ? (X < 0 ? 'LEFT' : 'RIGHT') : p < 1 ? 'SHORT' : 'LONG';
function hoopOutcome(sh, streak, rnd) {
  const X = Math.tan(sh.ang) * 74,
    aX = Math.abs(X),
    p = sh.p;
  rnd = rnd == null ? Math.random() : rnd;
  if (p < 0.45) return { kind: 'short', X, why: 'SHORT' };
  if (aX > 16) return { kind: 'wide', X, why: X < 0 ? 'LEFT' : 'RIGHT' };
  if (p > 1.85) return { kind: 'board', X, why: 'LONG' };
  const ex = aX / 12,
    ep = (p - 1) / 0.7,
    bad = ex * ex + ep * ep,
    why = hoopWhy(X, p, ex, ep);
  const pk = Math.max(0, Math.min(0.95, 0.97 - 0.35 * bad - Math.min(0.06, 0.01 * Math.max(0, (streak || 0) - 3))));
  if (aX <= 12 && p >= 0.55 && p <= 1.65) {
    if (rnd < pk) return { kind: aX < 4 && p > 0.75 && p < 1.3 && rnd < pk * 0.6 ? 'swish' : 'make', X };
    return { kind: 'rimout', X: X || (rnd < 0.5 ? -1 : 1), why };
  }
  if (aX <= 14 && p >= 0.55 && p <= 1.65 && rnd < pk * 0.6)
    return { kind: 'rimin', X: Math.sign(X || 1) * Math.min(13, Math.max(10, aX)) };
  return { kind: p < 0.55 ? 'short' : p > 1.65 ? 'board' : 'rimout', X, why };
}
let HPHINT = null;
const hoopHintOn = () => {
  if (HPHINT == null) {
    HPHINT = Saved.get('gn-hint-hoops') !== '1';
  }
  return HPHINT;
};
const hoopHintDone = () => {
  if (HPHINT === false) return;
  HPHINT = false;
  Saved.set('gn-hint-hoops', '1');
};
const hoopPts = k => (k >= 6 ? 3 : k >= 3 ? 2 : 1);
const hpEase = u => 1 - (1 - u) * (1 - u) * (1 - u);
/* seven-segment digits */
const HP7 = {
  0: 'abcdef',
  1: 'bc',
  2: 'abged',
  3: 'abgcd',
  4: 'fgbc',
  5: 'afgcd',
  6: 'afgedc',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
  '-': 'g',
  ' ': '',
};
function hp7polys(x, y, w, h) {
  const t = Math.min(w, h) * 0.2,
    g = t * 0.18,
    m = h / 2,
    Hs = (x0, y0, x1) => [
      [x0 + g, y0],
      [x0 + t / 2 + g, y0 - t / 2],
      [x1 - t / 2 - g, y0 - t / 2],
      [x1 - g, y0],
      [x1 - t / 2 - g, y0 + t / 2],
      [x0 + t / 2 + g, y0 + t / 2],
    ],
    V = (x0, y0, y1) => [
      [x0, y0 + g],
      [x0 + t / 2, y0 + t / 2 + g],
      [x0 + t / 2, y1 - t / 2 - g],
      [x0, y1 - g],
      [x0 - t / 2, y1 - t / 2 - g],
      [x0 - t / 2, y0 + t / 2 + g],
    ];
  const L = x + t / 2,
    R = x + w - t / 2,
    T = y + t / 2,
    B = y + h - t / 2,
    M = y + m;
  return { a: Hs(L, T, R), g: Hs(L, M, R), d: Hs(L, B, R), f: V(L, T, M), b: V(R, T, M), e: V(L, M, B), c: V(R, M, B) };
}
const hp7w = (str, w, gap) => [...str].reduce((a, ch) => a + (ch === ':' ? w * 0.5 : w) + gap, 0) - gap;
function hp7(c, str, x, y, w, h, gap, on, off) {
  c.save();
  const glow =
    on === '#FF2A1F' ? 'rgba(255,42,31,.3)' : on === '#FFD60A' ? 'rgba(255,214,10,.3)' : 'rgba(255,90,42,.3)';
  let cx = x;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (i) cx += (str[i - 1] === ':' ? w * 0.5 : w) + gap;
    if (ch === ':') {
      c.fillStyle = on;
      c.beginPath();
      c.arc(cx + w * 0.25, y + h * 0.3, w * 0.12, 0, 7);
      c.arc(cx + w * 0.25, y + h * 0.72, w * 0.12, 0, 7);
      c.fill();
      continue;
    }
    const P = hp7polys(cx, y, w, h),
      lit = HP7[ch] || '';
    for (const k of 'abcdefg') {
      const p = P[k].map(([px, py]) => [px - (py - y - h / 2) * 0.09, py]);
      c.beginPath();
      p.forEach(([px, py], j) => (j ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.closePath();
      if (lit.includes(k)) {
        c.strokeStyle = glow;
        c.lineWidth = w * 0.42;
        c.lineJoin = 'round';
        c.stroke();
        c.fillStyle = on;
        c.fill();
      } else {
        c.fillStyle = off;
        c.fill();
      }
    }
  }
  c.restore();
}
function hpLayer(wp, hp, units) {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, wp);
  cv.height = Math.max(1, hp);
  const c = cv.getContext('2d');
  if (c) c.scale(wp / units, wp / units);
  return [cv, c];
}
function hoopBoardPath(c, rx, top, i) {
  const w = HP.boardW / 2,
    L = rx - w + i,
    R = rx + w - i,
    T = top + i,
    B = top + 14.6 - i,
    k = i * 0.6;
  c.beginPath();
  c.moveTo(L + 2.6, T);
  c.lineTo(rx - 4.6 + k, T);
  c.lineTo(rx - 3.4 + k, T + 1.5);
  c.lineTo(rx + 3.4 - k, T + 1.5);
  c.lineTo(rx + 4.6 - k, T);
  c.lineTo(R - 2.6, T);
  c.quadraticCurveTo(R, T, R, T + 2.6);
  c.lineTo(R, B - 3.6);
  c.lineTo(R - 3.8, B);
  c.lineTo(rx + 4.4 - k, B);
  c.lineTo(rx + 3.2 - k, B - 1.6);
  c.lineTo(rx - 3.2 + k, B - 1.6);
  c.lineTo(rx - 4.4 + k, B);
  c.lineTo(L + 3.8, B);
  c.lineTo(L, B - 3.6);
  c.lineTo(L, T + 2.6);
  c.quadraticCurveTo(L, T, L + 2.6, T);
  c.closePath();
}
/* wall + court + pole + backboard, painted once per size (everything that never moves) */
function hoopBg(wp, hp, H) {
  const [cv, c] = hpLayer(wp, hp, 100);
  if (!c) return cv;
  const G0 = hoopGeo(H),
    WB = G0.seam;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* brick wall */
  c.fillStyle = '#6E2A1C';
  c.fillRect(0, 0, 100, WB);
  const bh = 3.3,
    bw = 8.4,
    mo = 0.5;
  for (let r = 0; r * bh < WB + bh; r++) {
    const y = r * bh,
      off = r % 2 ? -bw / 2 : 0;
    for (let x = off - bw; x < 100 + bw; x += bw) {
      const hue = 6 + rnd() * 9,
        sat = 46 + rnd() * 16,
        lit = 31 + rnd() * 11;
      c.fillStyle = `hsl(${hue},${sat}%,${lit}%)`;
      const bx = x + mo / 2,
        by = y + mo / 2,
        ww = bw - mo,
        hh = bh - mo;
      c.fillRect(bx, by, ww, hh);
      const gr = c.createLinearGradient(0, by, 0, by + hh);
      gr.addColorStop(0, 'rgba(255,215,185,.18)');
      gr.addColorStop(0.3, 'rgba(255,215,185,0)');
      gr.addColorStop(0.75, 'rgba(40,0,0,0)');
      gr.addColorStop(1, 'rgba(40,0,0,.32)');
      c.fillStyle = gr;
      c.fillRect(bx, by, ww, hh);
      for (let k = 0; k < 12; k++) {
        c.fillStyle = rnd() < 0.55 ? `rgba(30,5,0,${0.12 + rnd() * 0.2})` : `rgba(255,200,170,${0.06 + rnd() * 0.12})`;
        c.fillRect(bx + rnd() * ww, by + rnd() * hh, 0.2 + rnd() * 0.5, 0.15 + rnd() * 0.3);
      }
      if (rnd() < 0.15) {
        c.fillStyle = 'rgba(20,0,0,.2)';
        c.beginPath();
        c.ellipse(bx + rnd() * ww, by + rnd() * hh, 0.8 + rnd() * 1.6, 0.4 + rnd() * 0.7, 0, 0, 7);
        c.fill();
      }
    }
    c.fillStyle = 'rgba(205,180,160,.35)';
    c.fillRect(0, y + bh - 0.22, 100, 0.22);
    c.fillStyle = 'rgba(0,0,0,.2)';
    c.fillRect(0, y + bh - 0.05, 100, 0.12);
  }
  let vg = c.createRadialGradient(50, G0.rimY, 8, 50, G0.rimY, 85);
  vg.addColorStop(0, 'rgba(255,220,190,.08)');
  vg.addColorStop(1, 'rgba(20,0,0,.45)');
  c.fillStyle = vg;
  c.fillRect(0, 0, 100, WB);
  vg = c.createLinearGradient(0, WB - 12, 0, WB);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10,0,0,.45)');
  c.fillStyle = vg;
  c.fillRect(0, WB - 12, 100, 12);
  /* floor */
  const sB = (H - G0.y0) / G0.c + 0.05,
    sT = 1 / HP.Zw,
    F = (X, s) => [50 + X * s, G0.fy(s)];
  const quad = (x0, x1, s0, s1) => {
    const a = F(x0, s0),
      b = F(x1, s0),
      d = F(x1, s1),
      e = F(x0, s1);
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(d[0], d[1]);
    c.lineTo(e[0], e[1]);
    c.closePath();
  };
  const SL = 118,
    PW = 7.2;
  const planks = stain => {
    for (let i = -60; i < 60; i++) {
      const x0 = i * PW;
      const tone = rnd();
      quad(x0, x0 + PW, sT, sB);
      c.fillStyle = stain
        ? `hsl(${5 + tone * 6},${56 + tone * 12}%,${44 + tone * 8}%)`
        : `hsl(${24 + tone * 8},${40 + tone * 10}%,${77 + tone * 7}%)`;
      c.fill();
      let s = sT + rnd() * 0.05;
      while (s < sB) {
        const s2 = Math.min(sB, s + 0.1 + rnd() * 0.22);
        quad(x0, x0 + PW, s, s2);
        const a = F(0, s)[1],
          b = F(0, s2)[1],
          g2 = c.createLinearGradient(0, a, 0, b);
        g2.addColorStop(0, stain ? 'rgba(255,170,140,.10)' : 'rgba(255,255,255,.12)');
        g2.addColorStop(1, stain ? 'rgba(80,10,0,.12)' : 'rgba(120,70,40,.08)');
        c.fillStyle = g2;
        c.fill();
        const p0 = F(x0, s2),
          p1 = F(x0 + PW, s2);
        c.strokeStyle = stain ? 'rgba(70,10,0,.35)' : 'rgba(120,70,45,.3)';
        c.lineWidth = 0.14;
        c.beginPath();
        c.moveTo(p0[0], p0[1]);
        c.lineTo(p1[0], p1[1]);
        c.stroke();
        s = s2;
      }
      const p0 = F(x0, sT),
        p1 = F(x0, sB);
      c.strokeStyle = stain ? 'rgba(60,8,0,.42)' : 'rgba(120,75,50,.32)';
      c.lineWidth = 0.14;
      c.beginPath();
      c.moveTo(p0[0], p0[1]);
      c.lineTo(p1[0], p1[1]);
      c.stroke();
    }
  };
  c.save();
  c.beginPath();
  c.rect(0, WB, 100, H - WB + 2);
  c.clip();
  planks(false);
  quad(-SL, SL, sT, sB);
  c.clip();
  planks(true);
  const cg = c.createLinearGradient(0, WB, 0, H);
  cg.addColorStop(0, 'rgba(90,10,0,.35)');
  cg.addColorStop(0.5, 'rgba(150,20,0,.04)');
  cg.addColorStop(1, 'rgba(255,120,90,.05)');
  c.fillStyle = cg;
  c.fillRect(0, WB, 100, H);
  c.restore();
  /* gloss: overhead bloom and reflections of the pole + board */
  c.save();
  c.beginPath();
  c.rect(0, WB, 100, H);
  c.clip();
  let gl = c.createRadialGradient(50, G0.fy(0.62), 1, 50, G0.fy(0.62), 48);
  gl.addColorStop(0, 'rgba(255,235,225,.26)');
  gl.addColorStop(0.6, 'rgba(255,235,225,.05)');
  gl.addColorStop(1, 'rgba(255,235,225,0)');
  c.fillStyle = gl;
  c.fillRect(0, WB, 100, H);
  gl = c.createLinearGradient(0, WB, 0, WB + 0.22 * H);
  gl.addColorStop(0, 'rgba(255,255,255,.24)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gl;
  c.fillRect(48.7, WB, 2.6, 0.22 * H);
  c.globalAlpha = 0.09;
  c.fillStyle = '#fff';
  c.fillRect(39, WB + 1, 22, 0.05 * H);
  c.globalAlpha = 1;
  c.restore();
  /* court lines */
  const ring = (R, Zc, a0, a1, dash, col, lw) => {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.setLineDash(dash || []);
    c.beginPath();
    let first = 1;
    for (let k = 0; k <= 64; k++) {
      const th = a0 + ((a1 - a0) * k) / 64,
        X = R * Math.sin(th),
        Z = Zc - (R * Math.cos(th)) / 110;
      if (Z <= 0.7) continue;
      const p = F(X, 1 / Z);
      if (first) {
        c.moveTo(p[0], p[1]);
        first = 0;
      } else c.lineTo(p[0], p[1]);
    }
    c.stroke();
    c.setLineDash([]);
  };
  c.lineCap = 'round';
  let a = F(-SL, sT),
    b = F(-SL, sB);
  c.strokeStyle = 'rgba(255,255,255,.92)';
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  a = F(SL, sT);
  b = F(SL, sB);
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.stroke();
  a = F(-34, 1 / 3.32);
  b = F(34, 1 / 3.32);
  c.lineWidth = 0.45;
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.stroke();
  ring(17, 3.12, -Math.PI, Math.PI, null, 'rgba(255,255,255,.9)', 0.45);
  ring(150, 3.3, -1.45, 1.45, [2.6, 2.2], '#2A1712', 0.5);
  a = F(-200, 1 / 1.75);
  b = F(200, 1 / 1.75);
  c.strokeStyle = '#2A1712';
  c.lineWidth = 0.45;
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.stroke();
  ring(205, 3.3, -1.5, 1.5, null, '#3A2018', 0.75);
  a = F(0, 1 / 3.2);
  b = F(0, sB);
  const ln = c.createLinearGradient(0, a[1], 0, b[1]);
  ln.addColorStop(0, 'rgba(255,255,255,.8)');
  ln.addColorStop(1, 'rgba(255,255,255,.35)');
  c.strokeStyle = ln;
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.stroke();
  const sm = c.createLinearGradient(0, WB, 0, WB + 4);
  sm.addColorStop(0, 'rgba(0,0,0,.38)');
  sm.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sm;
  c.fillRect(0, WB, 100, 4);
  c.fillStyle = '#2E1A14';
  c.fillRect(0, WB - 0.3, 100, 0.45);
  /* pole + its wall shadow */
  const RY = G0.rimY,
    bb = RY + 3.2;
  c.fillStyle = 'rgba(20,0,0,.25)';
  c.fillRect(51.8, bb, 1.9, WB - bb);
  const pg = c.createLinearGradient(48.9, 0, 51.1, 0);
  pg.addColorStop(0, '#BFC1C8');
  pg.addColorStop(0.38, '#FFFFFF');
  pg.addColorStop(1, '#9EA1A9');
  c.fillStyle = pg;
  c.fillRect(48.9, bb, 2.2, G0.fy(1 / HP.Zp) - bb);
  c.fillStyle = 'rgba(0,0,0,.28)';
  c.beginPath();
  c.ellipse(50.6, G0.fy(1 / HP.Zp) + 0.2, 3.4, 0.7, 0, 0, 7);
  c.fill();
  /* backboard (static; a hit only flashes a tint over it) */
  const rx = 50,
    top = RY - 11.4;
  c.save();
  c.translate(1.6, 1.8);
  hoopBoardPath(c, rx, top, 0);
  c.fillStyle = 'rgba(25,0,0,.3)';
  c.fill();
  c.restore();
  c.save();
  c.translate(0.45, 0.55);
  hoopBoardPath(c, rx, top, 0);
  c.fillStyle = '#8E9098';
  c.fill();
  c.restore();
  hoopBoardPath(c, rx, top, 0);
  const bgr = c.createLinearGradient(rx - 11, top, rx + 11, top + 15);
  bgr.addColorStop(0, '#FFFFFF');
  bgr.addColorStop(0.6, '#F3F4F7');
  bgr.addColorStop(1, '#DDE0E6');
  c.fillStyle = bgr;
  c.fill();
  c.strokeStyle = '#C8262A';
  c.lineWidth = 0.62;
  hoopBoardPath(c, rx, top, 1.05);
  c.stroke();
  c.strokeStyle = 'rgba(120,0,0,.3)';
  c.lineWidth = 0.18;
  hoopBoardPath(c, rx, top, 1.5);
  c.stroke();
  c.strokeStyle = '#C8262A';
  c.lineWidth = 0.65;
  c.strokeRect(rx - 4.3, RY - 6.9, 8.6, 6.4);
  const gl2 = c.createLinearGradient(rx - 11, top, rx - 2, top + 9);
  gl2.addColorStop(0, 'rgba(255,255,255,.75)');
  gl2.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gl2;
  c.beginPath();
  c.moveTo(rx - 10, top + 0.9);
  c.lineTo(rx - 5, top + 0.9);
  c.lineTo(rx - 9.6, top + 8.5);
  c.closePath();
  c.fill();
  c.fillStyle = '#7E8088';
  c.fillRect(rx - 1.7, RY - 1.9, 3.4, 1.6);
  c.fillStyle = '#C9CBD0';
  c.fillRect(rx - 1.7, RY - 1.9, 3.4, 0.5);
  return cv;
}
/* ball sprite (texture + seams) and a separate shading sprite so the highlight stays put while the ball spins */
let HPBALL = null,
  HPSHADE = null,
  HPGLOW = null,
  HPGLOW2 = null;
function hoopBallSprite() {
  if (HPBALL) return HPBALL;
  const N = 160,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2;
  c.beginPath();
  c.arc(R, R, R, 0, 7);
  c.clip();
  c.fillStyle = '#E06A1A';
  c.fillRect(0, 0, N, N);
  let sd = 3;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1600; i++) {
    c.fillStyle = rnd() < 0.6 ? 'rgba(110,40,0,.22)' : 'rgba(255,190,120,.18)';
    c.beginPath();
    c.arc(rnd() * N, rnd() * N, 0.6 + rnd() * 0.8, 0, 7);
    c.fill();
  }
  c.strokeStyle = '#140903';
  c.lineWidth = N * 0.032;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, R * 0.92);
  c.quadraticCurveTo(R, R * 1.22, N, R * 0.92);
  c.stroke();
  c.beginPath();
  c.moveTo(R * 1.08, 0);
  c.quadraticCurveTo(R * 0.86, R, R * 1.08, N);
  c.stroke();
  c.beginPath();
  c.arc(-R * 0.52, R, R * 1.02, -1.15, 1.15);
  c.stroke();
  c.beginPath();
  c.arc(N + R * 0.52, R, R * 1.02, Math.PI - 1.15, Math.PI + 1.15);
  c.stroke();
  HPBALL = cv;
  return cv;
}
function hoopShadeSprite() {
  if (HPSHADE) return HPSHADE;
  const N = 160,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2;
  const sh = c.createRadialGradient(R - R * 0.35, R - R * 0.42, R * 0.04, R, R, R);
  sh.addColorStop(0, 'rgba(255,230,180,.6)');
  sh.addColorStop(0.3, 'rgba(255,160,80,.1)');
  sh.addColorStop(0.78, 'rgba(70,20,0,.22)');
  sh.addColorStop(1, 'rgba(30,8,0,.7)');
  c.fillStyle = sh;
  c.beginPath();
  c.arc(R, R, R, 0, 7);
  c.fill();
  HPSHADE = cv;
  return cv;
}
function hoopGlowSprite(soft) {
  const have = soft ? HPGLOW2 : HPGLOW;
  if (have) return have;
  const N = 128,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2,
    a = soft ? 0.5 : 1;
  const fg = c.createRadialGradient(R, R, R * 0.5, R, R, R);
  fg.addColorStop(0, `rgba(255,170,40,${0.8 * a})`);
  fg.addColorStop(0.5, `rgba(255,120,20,${0.35 * a})`);
  fg.addColorStop(1, 'rgba(255,60,0,0)');
  c.fillStyle = fg;
  c.fillRect(0, 0, N, N);
  if (soft) HPGLOW2 = cv;
  else HPGLOW = cv;
  return cv;
}
function hoopDrawBall(c, x, y, r, rot, heat, a) {
  c.save();
  if (a != null) c.globalAlpha = a;
  if (heat) {
    c.drawImage(heat > 1 ? hoopGlowSprite() : hoopGlowSprite(1), x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  }
  c.translate(x, y);
  c.rotate(rot);
  c.drawImage(hoopBallSprite(), -r, -r, 2 * r, 2 * r);
  c.rotate(-rot);
  c.drawImage(hoopShadeSprite(), -r, -r, 2 * r, 2 * r);
  if (heat > 1) {
    c.fillStyle = 'rgba(255,90,0,.2)';
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.fill();
  }
  c.restore();
}
/* make the scene fill the space between the header and the bottom of the screen; measured, never cached */
const hpVH = () => {
  let h = window.innerHeight || 0;
  try {
    if (window.visualViewport && visualViewport.height)
      h = h ? Math.min(h, visualViewport.height) : visualViewport.height;
  } catch (e) {
    report(e);
  }
  return h || 600;
};
function hoopFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = HOOPS1.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  const w = host.clientWidth || 340,
    other = wrap.offsetHeight - host.offsetHeight,
    avail = hpVH() - other - 1,
    H = Math.max(118, Math.min(190, Math.floor((avail / w) * 100 * 4) / 4));
  if (Math.abs(H - spec.H) > 0.3) {
    spec.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) cvMount(g, spec);
  }
}
const HOOPS1 = {
  title: 'Hoops',
  blurb: 'A timed round each. Sink as many shots as you can.',
  modal() {
    return `<h2>New Hoops</h2><p class="sub">You each get one timed round. Flick the ball up at the hoop as fast as you like. A make is +1; three in a row heats up to +2, six in a row is on fire for +3. A miss resets it. Highest score wins.</p>${startRow('hoops')}`;
  },
  async start() {
    await create(base('hoops', { scores: { p1: null, p2: null }, dur: HP.T }));
  },
  myMove: g => g.status === 'active' && (g.scores || {})[me] == null,
  sub(g) {
    const s = g.scores || {};
    return s[me] == null ? 'Your round is waiting' : `You scored ${s[me]}`;
  },
  view(g) {
    return `${head('Hoops')}<div class="cvwrap hpwrap" id="cv-host"></div>${g.status === 'done' ? doneRow(g) : ''}`;
  },
  mode(g) {
    if (!g) return 'pre';
    const s = g.scores || {};
    if (g.status === 'done') return 'done';
    if (s[me] != null) return 'wait';
    return ui.g.bbPlay || hoopStarted(g) ? 'play' : 'pre';
  },
  cv: {
    W: 100,
    H: 160,
    init(cv, g) {
      this._cv = cv;
      cv.stMe = me;
      const T = hoopDur(g),
        s0 = hoopStarted(g),
        sc = hoopLive(g);
      cv.st = {
        T,
        t: s0 ? Math.max(0, hoopLeft(g)) : T,
        t0: s0 || now(),
        score: sc,
        saved: sc,
        lastSave: 0,
        streak: 0,
        balls: [],
        spawn: 0,
        gest: null,
        pops: [],
        over: false,
        clock: 0,
        gid: g.id,
        net: 9,
        rimK: 9,
        board: 9,
        sent: 0,
        playing: !!s0,
        shots: 0,
        makes: 0,
        fitT: 0,
      };
      this.bind(cv);
    },
    /*
     * own pointer handling: capture on the canvas, no layout reads during the move, pointercancel
     * finishes the flick with the last point
     */
    bind(cv) {
      if (cv.hpBound) return;
      cv.hpBound = true;
      const el = cv.canvas,
        self = this;
      let rect = null;
      const pt = (e, t) => ({
        x: (e.clientX - rect.left) / cv.s,
        y: (e.clientY - rect.top) / cv.s,
        t: t || e.timeStamp || performance.now(),
      });
      el.addEventListener(
        'pointerdown',
        e => {
          if (!e.isPrimary && cv.st.gest) return;
          e.preventDefault();
          rect = el.getBoundingClientRect();
          try {
            el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          const p = pt(e);
          self.onDown(cv, p, cur(), e.pointerId);
        },
        { passive: false },
      );
      /* a render mid-flick re-parents the canvas and drops capture; the touch keeps targeting it, so re-capture and carry on */
      el.addEventListener(
        'pointermove',
        e => {
          const gs = cv.st.gest;
          if (!gs || e.pointerId !== gs.id) return;
          e.preventDefault();
          try {
            if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          let list = null;
          try {
            if (e.getCoalescedEvents) {
              list = e.getCoalescedEvents();
              if (!list || !list.length) list = null;
            }
          } catch (e) {
            report(e);
          }
          if (list) for (const q of list) gs.pts.push(pt(q, q.timeStamp || e.timeStamp));
          else gs.pts.push(pt(e));
          if (gs.pts.length > 400) gs.pts.splice(0, gs.pts.length - 200);
        },
        { passive: false },
      );
      const end = e => {
        const gs = cv.st.gest;
        if (!gs || e.pointerId !== gs.id) return;
        if (e.type === 'pointerup' && rect && e.clientX + e.clientY > 0) gs.pts.push(pt(e));
        self.onUp(cv, cur());
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      if (!HOOPS1.docEnd) {
        HOOPS1.docEnd = true;
        const dend = e => {
          const c2 = HOOPS1.cv._cv;
          if (c2 && c2.alive && c2.st && c2.st.gest) end(e);
        };
        document.addEventListener('pointerup', dend);
        document.addEventListener('pointercancel', dend);
      }
    },
    sync(cv, g) {
      if (cv.stMe !== me || cv.st.gid !== g.id) {
        this.init(cv, g);
        cv.st.gid = g.id;
      }
      const st = cv.st;
      if (!st.playing && HOOPS1.mode(g) === 'play') {
        st.playing = true;
        st.t0 = hoopStarted(g) || now();
        st.T = hoopDur(g);
        st.t = st.T;
      }
    },
    save(st, force) {
      const g = cur();
      if (!g || g.type !== 'hoops' || st.score === st.saved) return;
      if (!force && (st.gest || st.clock - st.lastSave < 3)) return;
      st.saved = st.score;
      st.lastSave = st.clock;
      upd(g, { live: { [me]: st.score } });
    },
    pop(st, txt, col, big) {
      if (st.pops.length > 1) st.pops.shift();
      st.pops.push({ txt, col, big, t: 0 });
    },
    score(st, b) {
      st.streak++;
      st.makes++;
      const pts = hoopPts(st.streak);
      st.score += pts;
      this.pop(st, '+' + pts, pts === 3 ? '#F2559A' : pts === 2 ? '#FF9CC8' : '#FFFFFF', pts > 1);
      if (st.streak === 3) this.pop(st, 'HEATING UP!', '#FF9CC8', 1);
      if (st.streak === 6) this.pop(st, 'ON FIRE!', '#FF6A1A', 1);
      st.net = 0;
      try {
        navigator.vibrate(b.kind === 'swish' ? [8, 24, 8] : 12);
      } catch (e) {
        report(e);
      }
    },
    launch(st, sh) {
      const o = hoopOutcome(sh, st.streak);
      HOOPS1._last = o;
      o.p = sh.p;
      o.aX = Math.abs(o.X);
      st.lastKind = o.kind;
      st.lastWhy = o.why;
      hoopHintDone();
      const T = Math.max(1, Math.min(1.2, 1.2 - (0.2 * (sh.p - 0.8)) / 0.7));
      st.shots++;
      const end = {
        swish: [HP.Zr, 0],
        make: [HP.Zr, 0],
        rimin: [HP.Zr, 1.2],
        rimout: [HP.Zr, 1.2],
        short: [2.86, -13],
        board: [HP.Zb - 0.02, 18 + Math.min(14, (sh.p - 1.6) * 30)],
        wide: [HP.Zr, 4],
      }[o.kind];
      st.balls.push({
        ph: 'fly',
        u: 0,
        T,
        kind: o.kind,
        why: o.why,
        X1: o.X,
        Z1: end[0],
        dh: end[1],
        X: 0,
        Z: 1,
        h: HP.r,
        rot: 0,
        spin: -(6 + sh.p * 3),
        heat: st.streak >= 6 ? 2 : st.streak >= 3 ? 1 : 0,
        a: 1,
        life: 0,
      });
      st.spawn = 0.25;
    },
    step(cv, dt) {
      const st = cv.st,
        g = cur();
      if (!g || g.type !== 'hoops') return;
      const Gm = hoopGeo(this.H);
      st.clock += dt;
      st.pops.forEach(p => (p.t += dt));
      st.pops = st.pops.filter(p => p.t < 0.9);
      st.net += dt;
      st.rimK += dt;
      st.board += dt;
      if (st.spawn > 0) st.spawn = Math.max(0, st.spawn - dt);
      if (st.sent > 0) st.sent = Math.max(0, st.sent - dt);
      /* a viewport that settled without firing an event (the app sheet) still gets a re-fit */
      st.fitT += dt;
      if (st.fitT > 0.5 && !st.gest) {
        st.fitT = 0;
        const vh = hpVH(),
          host = cv.canvas.parentNode;
        if (host && (st.vh !== vh || st.vw !== host.clientWidth)) {
          st.vh = vh;
          st.vw = host.clientWidth;
          hoopFit(g);
        }
      }
      if (st.playing && !st.over) {
        st.t = Math.min(st.t - dt, st.T - (now() - st.t0) / 1000);
        this.save(st, false);
        if (st.t <= 0 && !st.balls.some(b => b.ph !== 'loose')) {
          st.over = true;
          st.saved = st.score;
          st.sent = 1.4;
          HOOPS1.finish(st.score);
        }
      }
      const g0 = 900,
        hr = Gm.hr;
      for (const b of st.balls) {
        b.u += dt;
        b.rot += dt * b.spin;
        if (b.ph === 'fly') {
          const t = Math.min(1, b.u / b.T),
            s = 1 + (1 / b.Z1 - 1) * t;
          b.X = b.X1 * t;
          b.Z = 1 / s;
          /* screen-space arc: even shrink, one parabola that peaks just above the rim, lands exactly on the world end point */
          const y0 = Gm.ballY,
            y1 = Gm.fy(1 / b.Z1) - (hr + b.dh) / b.Z1,
            y = y0 + (y1 - y0) * t - 4 * (0.27 * this.H) * t * (1 - t);
          b.h = (Gm.fy(s) - y) / s;
          if (t >= 1) {
            b.u = 0;
            const k = b.kind;
            if (k === 'swish' || k === 'make') {
              b.ph = 'net';
              b.X0 = b.X;
            } else if (k === 'rimin') {
              b.ph = 'rattle';
              b.X0 = b.X;
              st.rimK = 0;
            } else {
              b.ph = 'loose';
              const sg = Math.sign(b.X || (Math.random() < 0.5 ? -1 : 1));
              st.streak = 0;
              if (b.why) this.pop(st, b.why, '#9FD8FF', 0);
              if (k === 'rimout') {
                st.rimK = 0;
                b.vX = sg * (45 + Math.random() * 25);
                b.vh = 95;
                b.vZ = -0.55;
              } else if (k === 'board') {
                st.board = 0;
                b.vX = (Math.random() - 0.5) * 30 + b.X;
                b.vh = 20;
                b.vZ = -0.9;
              } else if (k === 'short') {
                if (b.h > hr - 18) {
                  st.rimK = 0;
                  b.vh = 80;
                } else b.vh = -20;
                b.vX = (Math.random() - 0.5) * 30;
                b.vZ = -0.6;
              } else {
                b.vX = Math.sign(b.X) * 30;
                b.vh = -30;
                b.vZ = 0.2;
              }
              b.spin = b.vX > 0 ? 5 : -5;
            }
          }
        } else if (b.ph === 'rattle') {
          const k = Math.min(1, b.u / 0.36);
          b.X = b.X0 * (1 - k) * Math.cos(k * Math.PI);
          b.h = hr + 1.2 + 4 * Math.sin(k * Math.PI) * (1 - k * 0.5);
          if (k >= 1) {
            b.ph = 'net';
            b.u = 0;
            b.X0 = b.X;
          }
        } else if (b.ph === 'net') {
          if (!b.scored) {
            b.scored = 1;
            this.score(st, b);
          }
          const k = Math.min(1, b.u / 0.34);
          b.X = b.X0 * (1 - k);
          b.h = hr - k * k * 22;
          b.Z = HP.Zr;
          if (k >= 1) {
            b.ph = 'loose';
            b.vX = (Math.random() - 0.5) * 24;
            b.vh = -60;
            b.vZ = -(0.2 + Math.random() * 0.3);
            b.u = 0;
          }
        } else {
          b.vh -= g0 * dt;
          b.X += b.vX * dt;
          b.h += b.vh * dt;
          b.Z += b.vZ * dt;
          b.life += dt;
          if (b.h < HP.r && b.vh < 0) {
            b.h = HP.r;
            b.vh = -b.vh * 0.42;
            b.vX *= 0.8;
            b.vZ *= 0.8;
            b.bounces = (b.bounces || 0) + 1;
            if (b.vh < 30) b.vh = 0;
          }
          if (b.Z > HP.Zw - 0.03) {
            b.Z = HP.Zw - 0.03;
            b.vZ = -Math.abs(b.vZ) * 0.5;
          }
          if (b.Z < 1.35 || b.life > 0.9 || b.bounces >= 2) b.a = Math.max(0, b.a - dt / 0.35);
        }
      }
      st.balls = st.balls.filter(b => b.a > 0);
    },
    /* one gesture: the first flick starts the clock (no tap-to-start step) */
    onDown(cv, p, g, id) {
      const st = cv.st,
        m = HOOPS1.mode(g);
      st.gest = null;
      if (!(m === 'play' || (m === 'pre' && g && g.status === 'active')) || st.over || st.t <= 0) return;
      if (p.y > this.H * 0.3) st.gest = { id, pts: [p] };
    },
    onUp(cv, g) {
      const st = cv.st,
        gs = st.gest;
      st.gest = null;
      if (!gs || st.over || st.t <= 0 || !g) return;
      const sh = hoopShotOf(gs.pts, this.H);
      if (!sh) return;
      if (HOOPS1.mode(g) === 'pre') {
        if (hoopStarted(g) || (g.scores || {})[me] != null) return;
        st.playing = true;
        st.t0 = now();
        st.T = hoopDur(g);
        st.t = st.T;
        HOOPS1.act('hoops-go', null, g);
      }
      st.lastIn = sh;
      this.launch(st, sh);
    },
    /* scoreboard: frame + avatars cached once; each LED panel is redrawn only when its own text changes */
    hud(cv, g, m, st, add) {
      const sc = g.scores || {},
        os = sc[other(me)],
        myv = m === 'play' || m === 'pre' ? st.score : sc[me],
        my = myv == null ? '--' : String(myv).padStart(2, '0'),
        op = os == null ? '--' : String(os).padStart(2, '0');
      const tl = m === 'play' ? Math.max(0, Math.ceil(st.t)) : m === 'pre' ? hoopDur(g) : 0,
        tm = `00:${String(Math.min(99, tl)).padStart(2, '0')}`,
        lowT = m === 'play' && tl <= 5 && Math.floor(st.clock * 4) % 2,
        on = nameOf(other(me));
      const wp = Math.round(100 * cv.s * cv.dpr),
        fkey = on + '|' + me + '|' + wp;
      if (!st.hudF || st.hudFK !== fkey) {
        st.hudFK = fkey;
        const [cvF, hF] = hpLayer(wp, Math.round(20 * cv.s * cv.dpr), 100);
        st.hudF = cvF;
        if (hF) this.hudFrame(hF, on);
        add(0, 0, 100, 20.5);
      }
      if (st.kMy !== my) {
        st.kMy = my;
        add(25, 4.6, 14.2, 8.2);
      }
      if (st.kOp !== op) {
        st.kOp = op;
        add(60.8, 4.6, 14.2, 8.2);
      }
      const tk = tm + (lowT ? '!' : '');
      if (st.kTm !== tk) {
        st.kTm = tk;
        add(41.2, 2.4, 17.6, 10.6);
      }
      st.hudV = { my, op, tm, lowT };
    },
    hudDraw(c, st) {
      if (!st.hudF || !st.hudV) return;
      c.drawImage(st.hudF, 0, 0, 100, 20);
      const { my, op, tm, lowT } = st.hudV,
        dW = 2.7,
        dG = 0.9,
        wid = t => t.length * (dW + dG) - dG;
      hp7(c, my, 32.1 - wid(my) / 2, 6, dW, 5.6, dG, '#FF2A1F', 'rgba(255,40,30,.12)');
      hp7(c, op, 67.9 - wid(op) / 2, 6, dW, 5.6, dG, '#FF2A1F', 'rgba(255,40,30,.12)');
      hp7(c, tm, 50 - hp7w(tm, 2.8, 0.6) / 2, 4.4, 2.8, 6.6, 0.6, lowT ? '#FF5A2A' : '#FFD60A', 'rgba(255,214,10,.1)');
    },
    hudFrame(h, on) {
      h.textAlign = 'center';
      h.textBaseline = 'middle';
      h.save();
      h.beginPath();
      h.moveTo(20, 0);
      h.lineTo(80, 0);
      h.lineTo(77, 13.2);
      h.quadraticCurveTo(76.5, 15, 74.6, 15);
      h.lineTo(25.4, 15);
      h.quadraticCurveTo(23.5, 15, 23, 13.2);
      h.closePath();
      h.fillStyle = '#0B0B0D';
      h.fill();
      h.restore();
      h.fillStyle = 'rgba(0,0,0,.28)';
      h.fillRect(22.4, 13.6, 55.2, 1.1);
      h.strokeStyle = '#3A3A40';
      h.lineWidth = 0.4;
      h.beginPath();
      h.moveTo(22.6, 13);
      h.lineTo(77.4, 13);
      h.stroke();
      const panel = (x, y, w, hh) => {
        const pg2 = h.createLinearGradient(0, y, 0, y + hh);
        pg2.addColorStop(0, '#F2F2F6');
        pg2.addColorStop(1, '#8E8E96');
        h.fillStyle = pg2;
        rrect(h, x, y, w, hh, 0.7);
        h.fill();
        h.fillStyle = '#120606';
        rrect(h, x + 0.5, y + 0.5, w - 1, hh - 1, 0.35);
        h.fill();
      };
      panel(25, 4.6, 14.2, 8.2);
      panel(41.2, 2.4, 17.6, 10.6);
      panel(60.8, 4.6, 14.2, 8.2);
      h.font = '900 2.5px Nunito,"Arial Black",sans-serif';
      h.fillStyle = '#fff';
      h.fillText('YOU', 32.1, 2.6);
      h.fillText('OPPONENT', 67.9, 2.6);
      const av = (x, p, label) => {
        h.save();
        h.fillStyle = 'rgba(0,0,0,.3)';
        h.beginPath();
        h.arc(x, 8.6, 5.9, 0, 7);
        h.fill();
        h.beginPath();
        h.arc(x, 8, 5.5, 0, 7);
        const ag = h.createRadialGradient(x - 2, 6, 1, x, 8, 5.5);
        ag.addColorStop(0, '#fff');
        ag.addColorStop(1, PCOL[p]);
        h.fillStyle = ag;
        h.fill();
        h.clip();
        if (!CH.drawHead(h, p, x, 8, 5.5)) {
          h.fillStyle = 'rgba(20,20,30,.82)';
          h.beginPath();
          h.arc(x, 6.8, 2.3, 0, 7);
          h.fill();
          h.beginPath();
          h.ellipse(x, 13.6, 4.4, 3.8, 0, 0, 7);
          h.fill();
        }
        h.restore();
        h.lineWidth = 0.6;
        h.strokeStyle = '#fff';
        h.beginPath();
        h.arc(x, 8, 5.5, 0, 7);
        h.stroke();
        h.font = '900 3px Nunito,"Arial Black",sans-serif';
        h.lineWidth = 0.7;
        h.strokeStyle = 'rgba(0,0,0,.6)';
        h.strokeText(label, x, 17.2);
        h.fillStyle = '#fff';
        h.fillText(label, x, 17.2);
      };
      av(9.5, me, 'You');
      av(90.5, other(me), on.length > 8 ? on.slice(0, 7) + '…' : on);
    },
    /*
     * dirty-rect drawing: only the box around what moved (plus what changed last frame) is re-blitted
     * from the static scene and redrawn
     */
    draw(cv, c0) {
      let c = c0;
      const st = cv.st,
        H = this.H,
        g = cur();
      if (!g || g.type !== 'hoops') return;
      const Gm = hoopGeo(H),
        m = HOOPS1.mode(g),
        bw = Math.round(100 * cv.s * cv.dpr);
      let full = false;
      if (!st.bg || st.bgW !== bw || st.bgH !== H) {
        st.bg = hoopBg(bw, Math.round(H * cv.s * cv.dpr), H);
        st.bgW = bw;
        st.bgH = H;
        full = true;
      }
      if (st.cw !== cv.canvas.width || st.ch !== cv.canvas.height) {
        st.cw = cv.canvas.width;
        st.ch = cv.canvas.height;
        full = true;
      }
      const rx = 50,
        RY = Gm.rimY,
        RR = HP.rimRx,
        ry = HP.rimRy,
        ru = Math.min(1, st.rimK / 0.35),
        shake = ru < 1 ? Math.sin(ru * Math.PI) * (1 - ru) * 0.5 : 0,
        bu = Math.min(1, st.board / 0.3),
        nu = Math.min(1, st.net / 0.45),
        nk = nu < 1 ? Math.sin(nu * Math.PI) : 0,
        top = RY - 11.4;
      const heat = st.streak >= 6 ? 2 : st.streak >= 3 ? 1 : 0,
        sc = g.scores || {};
      /* 1. what is dirty this frame */
      const RS = [],
        add = (x, y, w, h) => {
          RS.push([x, y, x + w, y + h]);
        };
      const hoopBox = [rx - RR * 1.75, top - 2, RR * 3.5, RY + 10.5 - (top - 2)],
        hits = (r, b) => r[0] < b[0] + b[2] && r[0] + r[2] > b[0] && r[1] < b[1] + b[3] && r[1] + r[3] > b[1];
      let hoopDirty = ru < 1 || nu < 1 || bu < 1;
      for (const b of st.balls) {
        const s = 1 / b.Z,
          x = 50 + b.X * s,
          y = Gm.fy(s) - b.h * s,
          r = HP.r * s * (b.heat ? 1.45 : 1.05),
          fy = Gm.fy(s),
          r0 = HP.r * s;
        const bx = [x - r, y - r, 2 * r, 2 * r];
        add(...bx);
        add(x - r0 * 1.2, fy - r0 * 0.4, r0 * 2.4, r0 * 0.8);
        if (hits(bx, hoopBox)) hoopDirty = true;
      }
      if (hoopDirty) add(...hoopBox);
      if (st.spawn > 0 || st.heatK !== heat || st.showK !== ((m === 'play' && !st.over) || m === 'pre')) {
        st.heatK = heat;
        st.showK = (m === 'play' && !st.over) || m === 'pre';
        add(50 - HP.r * 2, Gm.ballY - HP.r * 2.1, HP.r * 4, HP.r * 4.3);
      }
      if (st.pops.length || st.hadPops) {
        st.hadPops = st.pops.length > 0;
        add(15, RY - 38, 70, 30);
      }
      this.hud(cv, g, m, st, add);
      const capY = Gm.seam + (Gm.ballY - Gm.seam) * 0.42;
      let caps = [];
      if (m === 'pre') {
        caps.push(['Your turn: flick the ball up', capY, '#DB3A85', '#fff', 1]);
        const so = sc[other(me)];
        caps.push([
          so != null
            ? `${nameOf(other(me))} scored ${so}. Beat it!`
            : `${hoopDur(g)} seconds. The clock starts on your first flick.`,
          capY + 8.5,
          'rgba(17,17,20,.72)',
          '#fff',
        ]);
      } else if (m === 'play') {
        if (!st.shots && hoopHintOn()) caps.push(['Flick up from the ball', capY, 'rgba(17,17,20,.72)', '#fff']);
        if (st.streak >= 6) caps.push(['ON FIRE  +3', Gm.seam - 4, 'rgba(255,90,0,.85)', '#fff']);
        else if (st.streak >= 3) caps.push(['HEATING UP  +2', Gm.seam - 4, 'rgba(255,170,0,.85)', '#111']);
      } else if (m === 'wait') {
        if (st.sent > 0 || (st.over && st.clock < 1)) caps.push(['Sent', capY, 'rgba(17,17,20,.8)', '#fff', 1]);
        else caps.push(['Waiting for opponent...', capY, 'rgba(17,17,20,.72)', '#fff']);
      } else {
        const w = g.winner;
        if (w === 'tie') caps.push(['Tie game', capY, '#FFFFFF', '#111', 1]);
        else if (w === me) caps.push(['You won!', capY, '#DB3A85', '#fff', 1]);
        else caps.push(['You lost', capY, '#FF3B30', '#fff', 1]);
      }
      const capKey = caps.map(k => k[0]).join('|');
      if (capKey !== st.capKey) {
        st.capKey = capKey;
        add(0, Gm.seam - 9, 100, capY + 14 - (Gm.seam - 9));
      }
      const prev = st.prevR || [];
      st.prevR = RS.map(r => r.slice());
      let list = full
        ? [[0, 0, 100, H]]
        : RS.concat(prev)
            .map(r => [
              Math.max(0, r[0] - 0.6),
              Math.max(0, r[1] - 0.6),
              Math.min(100, r[2] + 0.6),
              Math.min(H, r[3] + 0.6),
            ])
            .filter(r => r[2] > r[0] && r[3] > r[1]);
      /* merge touching boxes until stable (separate boxes stay separate: three balls far apart do not blit the whole scene) */
      for (let merged = true; merged && list.length > 1;) {
        merged = false;
        outer: for (let i = 0; i < list.length; i++)
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i],
              b = list[j];
            if (a[0] < b[2] + 1 && b[0] < a[2] + 1 && a[1] < b[3] + 1 && b[1] < a[3] + 1) {
              list[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
              list.splice(j, 1);
              merged = true;
              break outer;
            }
          }
      }
      if (!list.length) return;
      /* 2. redraw inside each box */
      const k = bw / 100;
      for (const D of list) {
        c.save();
        c.beginPath();
        c.rect(D[0], D[1], D[2] - D[0], D[3] - D[1]);
        c.clip();
        c.drawImage(
          st.bg,
          D[0] * k,
          D[1] * k,
          (D[2] - D[0]) * k,
          (D[3] - D[1]) * k,
          D[0],
          D[1],
          D[2] - D[0],
          D[3] - D[1],
        );
        /* ball shadows on the floor */
        for (const b of st.balls) {
          const s = 1 / b.Z,
            x = 50 + b.X * s,
            y = Gm.fy(s),
            r = HP.r * s,
            kk = Math.max(0.1, 1 - (b.h - HP.r) / 140);
          c.fillStyle = `rgba(0,0,0,${0.32 * kk * b.a})`;
          c.beginPath();
          c.ellipse(x, y, r * (1.1 - 0.3 * kk), r * 0.3, 0, 0, 7);
          c.fill();
        }
        if (bu < 1) {
          hoopBoardPath(c, rx, top, 0);
          c.fillStyle = `rgba(255,240,180,${(1 - bu) * 0.45})`;
          c.fill();
        }
        /* net: one swing on a make, otherwise still */
        const N = 14,
          Lv = 5;
        let pts = [];
        const netPts = (nk2, sh2) => {
          pts = [];
          const stretch = 1 + nk2 * 0.35;
          for (let kq = 0; kq <= Lv; kq++) {
            const f = kq / Lv,
              row = [];
            const rad = RR * (1 - 0.4 * f) * (1 - nk2 * 0.1 * f),
              dyk = RY + 0.4 + f * 7.6 * stretch,
              wob = sh2 * f;
            for (let i = 0; i < N; i++) {
              const th = (2 * Math.PI * (i + (kq % 2) * 0.5)) / N;
              row.push([
                rx + sh2 * (1 - f) + wob + Math.cos(th) * rad,
                dyk + Math.sin(th) * ry * (1 - 0.35 * f),
                Math.sin(th),
              ]);
            }
            pts.push(row);
          }
        };
        const net = front => {
          for (const pass of [0, 1]) {
            c.strokeStyle = pass ? 'rgba(255,255,255,.97)' : 'rgba(70,40,40,.35)';
            c.lineWidth = pass ? 0.24 : 0.32;
            c.beginPath();
            for (let kq = 0; kq < Lv; kq++)
              for (let i = 0; i < N; i++) {
                const p = pts[kq][i],
                  o = kq % 2 ? 1 : 0,
                  q1 = pts[kq + 1][(i + o) % N],
                  q2 = pts[kq + 1][(i + o - 1 + N) % N];
                for (const q of [q1, q2]) {
                  if (p[2] + q[2] > 0 !== front) continue;
                  const ox = pass ? 0 : 0.18,
                    oy = pass ? 0 : 0.22;
                  c.moveTo(p[0] + ox, p[1] + oy);
                  c.lineTo(q[0] + ox, q[1] + oy);
                }
              }
            c.stroke();
          }
        };
        const rim = (back, shake) => {
          c.lineCap = 'round';
          c.strokeStyle = '#8E1E0C';
          c.lineWidth = 1.05;
          c.beginPath();
          c.ellipse(rx + shake, RY + 0.2, RR, ry, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
          c.stroke();
          c.strokeStyle = back ? '#CF3E1A' : '#F2582B';
          c.lineWidth = 0.8;
          c.beginPath();
          c.ellipse(rx + shake, RY, RR, ry, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
          c.stroke();
          if (!back) {
            c.strokeStyle = 'rgba(255,205,165,.9)';
            c.lineWidth = 0.22;
            c.beginPath();
            c.ellipse(rx + shake, RY - 0.25, RR * 0.98, ry, 0, 0.35, Math.PI - 0.35);
            c.stroke();
            c.fillStyle = '#fff';
            for (let i = 1; i < 8; i++) {
              const th = (Math.PI * i) / 8;
              c.fillRect(rx + shake + Math.cos(th) * RR - 0.16, RY + Math.sin(th) * ry + 0.35, 0.32, 0.4);
            }
          }
          c.lineCap = 'butt';
        };
        const drawB = b => {
          const s = 1 / b.Z,
            x = 50 + b.X * s,
            y = Gm.fy(s) - b.h * s,
            r = HP.r * s;
          hoopDrawBall(c, x, y, r, b.rot, b.heat, b.a);
        };
        const inHoop = b =>
          b.ph === 'net' ||
          (b.ph === 'rattle' && b.h < Gm.hr + 2.5) ||
          (b.ph === 'loose' && b.Z >= HP.Zr - 0.05 && b.h > Gm.hr - 26 && Math.abs(b.X) < RR * 3);
        const behind = b => b.Z > HP.Zr + 0.02 && !inHoop(b);
        /* rim + net pre-rendered at 6 swing phases; a make picks the phase, the rim swing shifts the sprite */
        const hb = hoopBox,
          hk = Math.round(hb[2] * k) | 0;
        if (!st.hoopL || st.hoopLW !== hk) {
          st.hoopLW = hk;
          st.hoopL = [];
          for (let ph = 0; ph <= 5; ph++) {
            netPts(ph / 5, 0);
            st.hoopL.push(
              [0, 1].map(f => {
                const [cv2, c2] = hpLayer(hk, Math.round(hb[3] * k), hb[2]);
                if (!c2) return cv2;
                c2.translate(-hb[0], -hb[1]);
                const sv = c;
                c = c2;
                if (f) {
                  net(true);
                  rim(false, 0);
                } else {
                  rim(true, 0);
                  net(false);
                }
                c = sv;
                return cv2;
              }),
            );
          }
        }
        const L = st.hoopL[Math.round(nk * 5)],
          sx = hb[0] + shake;
        st.balls.filter(behind).forEach(drawB);
        c.drawImage(L[0], sx, hb[1], hb[2], hb[3]);
        st.balls.filter(inHoop).forEach(drawB);
        c.drawImage(L[1], sx, hb[1], hb[2], hb[3]);
        st.balls
          .filter(b => !behind(b) && !inHoop(b))
          .sort((a, b) => b.Z - a.Z)
          .forEach(drawB);
        /* the next ball at the bottom (pops in over 0.25s, nothing moves on it while you aim) */
        if (st.showK) {
          const pk = st.spawn > 0 ? hpEase(1 - st.spawn / 0.25) : 1,
            r = HP.r * (0.6 + 0.4 * pk);
          c.fillStyle = 'rgba(0,0,0,.3)';
          c.beginPath();
          c.ellipse(50, Gm.fy(1), r * 1.05, r * 0.3, 0, 0, 7);
          c.fill();
          hoopDrawBall(c, 50, Gm.ballY + (HP.r - r), r, 0, heat);
        }
        /* popups at the rim: rise and fade, 0.9s */
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        let stack = 0;
        for (const p of st.pops) {
          const kk = p.t / 0.9,
            y = RY - 14 - hpEase(kk) * 9 - stack * 7.5,
            scl = p.t < 0.15 ? 0.7 + 0.3 * hpEase(p.t / 0.15) : 1;
          c.save();
          c.globalAlpha = Math.min(1, (1 - kk) * 3);
          c.translate(rx, y);
          c.scale(scl, scl);
          c.font = `900 ${p.big ? 6.2 : 5.4}px Nunito,"Arial Black",sans-serif`;
          c.lineJoin = 'round';
          c.lineWidth = 1.3;
          c.strokeStyle = '#2A0A00';
          c.strokeText(p.txt, 0, 0);
          c.fillStyle = p.col;
          c.fillText(p.txt, 0, 0);
          c.restore();
          if (p.txt.length > 3) stack++;
        }
        if (D[1] < 20.5) this.hudDraw(c, st);
        /* center capsules */
        const cap = (txt, y, bg, fg, big) => {
          c.font = `900 ${big ? 5.4 : 3.4}px Nunito,"Arial Black",sans-serif`;
          const w = c.measureText(txt).width + (big ? 10 : 7),
            hh = big ? 9.5 : 6;
          c.fillStyle = 'rgba(0,0,0,.25)';
          rrect(c, 50 - w / 2, y - hh / 2 + 0.7, w, hh, hh / 2);
          c.fill();
          rrect(c, 50 - w / 2, y - hh / 2, w, hh, hh / 2);
          c.fillStyle = bg;
          c.fill();
          if (big) {
            c.lineWidth = 0.5;
            c.strokeStyle = 'rgba(0,0,0,.18)';
            c.stroke();
          }
          c.fillStyle = fg;
          c.fillText(txt, 50, y + 0.3);
        };
        for (const k2 of caps) cap(...k2);
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        c.restore();
      }
    },
  },
  async finish(score) {
    const g = cur();
    ui.g.bbPlay = false;
    if (g && g.type === 'hoops' && (g.scores || {})[me] != null) {
      render();
      return;
    }
    if (!g || g.type !== 'hoops') {
      render();
      return;
    }
    const s = { ...(g.scores || {}), [me]: score };
    const patch = { scores: { [me]: score } };
    if (s[other(me)] != null) {
      patch.status = 'done';
      patch.winner = s.p1 === s.p2 ? 'tie' : s.p1 > s.p2 ? 'p1' : 'p2';
    }
    await upd(g, patch);
    render();
  },
  /* a round left open past its time (phone closed) is closed out with its last saved score, by either phone */
  after(g) {
    hoopFit(g);
    if (g.status !== 'active') return;
    const sc = g.scores || {},
      st = g.started || {},
      lv = g.live || {};
    for (const p of P) {
      if (sc[p] != null || !st[p]) continue;
      if ((now() - st[p]) / 1000 < hoopDur(g) + (p === me ? 0 : 6)) continue;
      if (p === me && CV.cur && CV.cur.id === g.id && !CV.cur.st.over) continue;
      const s2 = { ...sc, [p]: lv[p] || 0 },
        patch = { scores: { [p]: lv[p] || 0 } };
      if (s2[other(p)] != null) {
        patch.status = 'done';
        patch.winner = s2.p1 === s2.p2 ? 'tie' : s2.p1 > s2.p2 ? 'p1' : 'p2';
      }
      clearTimeout(ui.hpAfterT);
      ui.hpAfterT = setTimeout(() => {
        const gg = cur();
        if (gg && gg.id === g.id && (gg.scores || {})[p] == null) upd(gg, patch);
      }, 50);
      return;
    }
  },
  _fn: { hoopDrawBall: (...a) => hoopDrawBall(...a), hoopShotOf, hoopOutcome },
  async act(a, t, g) {
    if (a === 'hoops-start' || a === 'hoops-again') return this.start();
    if (a === 'hoops-go' && g) {
      if (hoopStarted(g) || (g.scores || {})[me] != null) return;
      ui.g.bbPlay = true;
      if (!HOOPS1.saveHook) {
        HOOPS1.saveHook = true;
        const fl = () => {
          const cv = CV.cur,
            gg = cur();
          if (cv && gg && gg.type === 'hoops' && cv.st && cv.st.score != null) HOOPS1.cv.save(cv.st, true);
        };
        addEventListener('pagehide', fl);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) fl();
        });
      }
      await upd(g, { started: { [me]: now() }, live: { [me]: 0 } });
      render();
    }
  },
};
