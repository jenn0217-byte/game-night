/* Hoops games that were started before rounds of 45 seconds existed. They can still be opened, played and looked back at;
   a new game is always the one in game.js. */
/* Scene: W=100 wide, H set to fill the screen. Floor perspective: screen scale s=1/Z (Z=1 at the ball, ~3.03 at the rim).
   y on the floor = HPy0 + HPc*s; a point h units above the floor is drawn h*s higher; x = 50 + X*s. */
const HOOP_COURT = { T: 45, r: 7.2, Zr: 3.03, Zb: 3.2, Zp: 3.3, Zw: 3.4, rimRx: 5.6, rimRy: 1.45, boardW: 23, win: 80 };
const hoopDuration = game => (game && game.dur) || 30;
const hoopStarted = game => ((game && game.started) || {})[me] || null;
const hoopLive = game => ((game && game.live) || {})[me] || 0;
const hoopLeft = game => {
  const s0 = hoopStarted(game);
  return s0 ? hoopDuration(game) - (now() - s0) / 1000 : hoopDuration(game);
};
function hoopGeo(height) {
  const c = (0.225 * height + HOOP_COURT.r) / (1 - 1 / HOOP_COURT.Zw),
    y0 = 0.635 * height - c / HOOP_COURT.Zw,
    fy = s => y0 + c * s,
    rimY = 0.36 * height,
    hr = (fy(1 / HOOP_COURT.Zr) - rimY) * HOOP_COURT.Zr;
  return {
    H: height,
    c,
    y0,
    fy,
    rimY,
    hr,
    ballY: 0.855 * height,
    seam: 0.635 * height,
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
function hoopShotOf(pts, height) {
  if (!pts || pts.length < 2) return null;
  const a = pts[0],
    z = pts[pts.length - 1],
    dy = a.y - z.y;
  if (dy < 0.06 * height) return null;
  let i = 0;
  while (i < pts.length - 1 && a.y - pts[i].y < dy * 0.25) i++;
  const b = pts[Math.max(0, i - 1)];
  const ang = Math.atan2(z.x - b.x, Math.max(1, b.y - z.y));
  const startTime = z.t - HOOP_COURT.win;
  let j = pts.length - 1;
  while (j > 0 && pts[j].t > startTime) j--;
  let p0 = pts[j];
  if (pts[j].t < startTime && j < pts.length - 1) {
    const q = pts[j + 1],
      f = (startTime - p0.t) / Math.max(1, q.t - p0.t);
    p0 = { x: p0.x + (q.x - p0.x) * f, y: p0.y + (q.y - p0.y) * f, t: startTime };
  }
  const dt = Math.max(0.016, (z.t - p0.t) / 1000),
    vf = Math.max(0, (p0.y - z.y) / dt) / height,
    L = dy / height,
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
let hoopHintState = null;
const hoopHintOn = () => {
  if (hoopHintState == null) {
    hoopHintState = Saved.get('gn-hint-hoops') !== '1';
  }
  return hoopHintState;
};
const hoopHintDone = () => {
  if (hoopHintState === false) return;
  hoopHintState = false;
  Saved.set('gn-hint-hoops', '1');
};
const hoopPoints = streak => (streak >= 6 ? 3 : streak >= 3 ? 2 : 1);
const courtEase = u => 1 - (1 - u) * (1 - u) * (1 - u);
/* seven-segment digits */
const SEGMENTS_OF_DIGIT = {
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
function segmentShapes(x, y, w, h) {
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
const segmentTextWidth = (str, w, gap) => [...str].reduce((a, ch) => a + (ch === ':' ? w * 0.5 : w) + gap, 0) - gap;
function drawSegmentText(ctx, str, x, y, w, h, gap, on, off) {
  ctx.save();
  const glow =
    on === '#FF2A1F' ? 'rgba(255,42,31,.3)' : on === '#FFD60A' ? 'rgba(255,214,10,.3)' : 'rgba(255,90,42,.3)';
  let cx = x;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (i) cx += (str[i - 1] === ':' ? w * 0.5 : w) + gap;
    if (ch === ':') {
      ctx.fillStyle = on;
      ctx.beginPath();
      ctx.arc(cx + w * 0.25, y + h * 0.3, w * 0.12, 0, 7);
      ctx.arc(cx + w * 0.25, y + h * 0.72, w * 0.12, 0, 7);
      ctx.fill();
      continue;
    }
    const P = segmentShapes(cx, y, w, h),
      lit = SEGMENTS_OF_DIGIT[ch] || '';
    for (const k of 'abcdefg') {
      const p = P[k].map(([px, py]) => [px - (py - y - h / 2) * 0.09, py]);
      ctx.beginPath();
      p.forEach(([px, py], j) => (j ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      if (lit.includes(k)) {
        ctx.strokeStyle = glow;
        ctx.lineWidth = w * 0.42;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.fillStyle = on;
        ctx.fill();
      } else {
        ctx.fillStyle = off;
        ctx.fill();
      }
    }
  }
  ctx.restore();
}
function courtLayer(wp, hp, units) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, wp);
  canvas.height = Math.max(1, hp);
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.scale(wp / units, wp / units);
  return [canvas, ctx];
}
function hoopBoardPath(ctx, rx, top, i) {
  const w = HOOP_COURT.boardW / 2,
    L = rx - w + i,
    R = rx + w - i,
    T = top + i,
    B = top + 14.6 - i,
    k = i * 0.6;
  ctx.beginPath();
  ctx.moveTo(L + 2.6, T);
  ctx.lineTo(rx - 4.6 + k, T);
  ctx.lineTo(rx - 3.4 + k, T + 1.5);
  ctx.lineTo(rx + 3.4 - k, T + 1.5);
  ctx.lineTo(rx + 4.6 - k, T);
  ctx.lineTo(R - 2.6, T);
  ctx.quadraticCurveTo(R, T, R, T + 2.6);
  ctx.lineTo(R, B - 3.6);
  ctx.lineTo(R - 3.8, B);
  ctx.lineTo(rx + 4.4 - k, B);
  ctx.lineTo(rx + 3.2 - k, B - 1.6);
  ctx.lineTo(rx - 3.2 + k, B - 1.6);
  ctx.lineTo(rx - 4.4 + k, B);
  ctx.lineTo(L + 3.8, B);
  ctx.lineTo(L, B - 3.6);
  ctx.lineTo(L, T + 2.6);
  ctx.quadraticCurveTo(L, T, L + 2.6, T);
  ctx.closePath();
}
/* wall + court + pole + backboard, painted once per size (everything that never moves) */
function hoopBackground(wp, hp, height) {
  const [cv, ctx] = courtLayer(wp, hp, 100);
  if (!ctx) return cv;
  const geometry = hoopGeo(height),
    seam = geometry.seam;
  let seed = 7;
  const randomInt = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* brick wall */
  ctx.fillStyle = '#6E2A1C';
  ctx.fillRect(0, 0, 100, seam);
  const brickHeight = 3.3,
    brickWidth = 8.4,
    mo = 0.5;
  for (let r = 0; r * brickHeight < seam + brickHeight; r++) {
    const y = r * brickHeight,
      off = r % 2 ? -brickWidth / 2 : 0;
    for (let x = off - brickWidth; x < 100 + brickWidth; x += brickWidth) {
      const hue = 6 + randomInt() * 9,
        sat = 46 + randomInt() * 16,
        lit = 31 + randomInt() * 11;
      ctx.fillStyle = `hsl(${hue},${sat}%,${lit}%)`;
      const bx = x + mo / 2,
        by = y + mo / 2,
        ww = brickWidth - mo,
        hh = brickHeight - mo;
      ctx.fillRect(bx, by, ww, hh);
      const gradient = ctx.createLinearGradient(0, by, 0, by + hh);
      gradient.addColorStop(0, 'rgba(255,215,185,.18)');
      gradient.addColorStop(0.3, 'rgba(255,215,185,0)');
      gradient.addColorStop(0.75, 'rgba(40,0,0,0)');
      gradient.addColorStop(1, 'rgba(40,0,0,.32)');
      ctx.fillStyle = gradient;
      ctx.fillRect(bx, by, ww, hh);
      for (let k = 0; k < 12; k++) {
        ctx.fillStyle =
          randomInt() < 0.55
            ? `rgba(30,5,0,${0.12 + randomInt() * 0.2})`
            : `rgba(255,200,170,${0.06 + randomInt() * 0.12})`;
        ctx.fillRect(bx + randomInt() * ww, by + randomInt() * hh, 0.2 + randomInt() * 0.5, 0.15 + randomInt() * 0.3);
      }
      if (randomInt() < 0.15) {
        ctx.fillStyle = 'rgba(20,0,0,.2)';
        ctx.beginPath();
        ctx.ellipse(
          bx + randomInt() * ww,
          by + randomInt() * hh,
          0.8 + randomInt() * 1.6,
          0.4 + randomInt() * 0.7,
          0,
          0,
          7,
        );
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(205,180,160,.35)';
    ctx.fillRect(0, y + brickHeight - 0.22, 100, 0.22);
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.fillRect(0, y + brickHeight - 0.05, 100, 0.12);
  }
  let gradient = ctx.createRadialGradient(50, geometry.rimY, 8, 50, geometry.rimY, 85);
  gradient.addColorStop(0, 'rgba(255,220,190,.08)');
  gradient.addColorStop(1, 'rgba(20,0,0,.45)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 100, seam);
  gradient = ctx.createLinearGradient(0, seam - 12, 0, seam);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(10,0,0,.45)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, seam - 12, 100, 12);
  /* floor */
  const floorEnd = (height - geometry.y0) / geometry.c + 0.05,
    floorStart = 1 / HOOP_COURT.Zw,
    floorPoint = (X, s) => [50 + X * s, geometry.fy(s)];
  const quad = (x0, x1, s0, s1) => {
    const a = floorPoint(x0, s0),
      b = floorPoint(x1, s0),
      d = floorPoint(x1, s1),
      e = floorPoint(x0, s1);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.lineTo(e[0], e[1]);
    ctx.closePath();
  };
  const span = 118,
    PACK_WORDS = 7.2;
  const planks = stain => {
    for (let i = -60; i < 60; i++) {
      const x0 = i * PACK_WORDS;
      const tone = randomInt();
      quad(x0, x0 + PACK_WORDS, floorStart, floorEnd);
      ctx.fillStyle = stain
        ? `hsl(${5 + tone * 6},${56 + tone * 12}%,${44 + tone * 8}%)`
        : `hsl(${24 + tone * 8},${40 + tone * 10}%,${77 + tone * 7}%)`;
      ctx.fill();
      let depth = floorStart + randomInt() * 0.05;
      while (depth < floorEnd) {
        const s2 = Math.min(floorEnd, depth + 0.1 + randomInt() * 0.22);
        quad(x0, x0 + PACK_WORDS, depth, s2);
        const a = floorPoint(0, depth)[1],
          b = floorPoint(0, s2)[1],
          gradient = ctx.createLinearGradient(0, a, 0, b);
        gradient.addColorStop(0, stain ? 'rgba(255,170,140,.10)' : 'rgba(255,255,255,.12)');
        gradient.addColorStop(1, stain ? 'rgba(80,10,0,.12)' : 'rgba(120,70,40,.08)');
        ctx.fillStyle = gradient;
        ctx.fill();
        const p0 = floorPoint(x0, s2),
          p1 = floorPoint(x0 + PACK_WORDS, s2);
        ctx.strokeStyle = stain ? 'rgba(70,10,0,.35)' : 'rgba(120,70,45,.3)';
        ctx.lineWidth = 0.14;
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.stroke();
        depth = s2;
      }
      const p0 = floorPoint(x0, floorStart),
        p1 = floorPoint(x0, floorEnd);
      ctx.strokeStyle = stain ? 'rgba(60,8,0,.42)' : 'rgba(120,75,50,.32)';
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    }
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, seam, 100, height - seam + 2);
  ctx.clip();
  planks(false);
  quad(-span, span, floorStart, floorEnd);
  ctx.clip();
  planks(true);
  const cg = ctx.createLinearGradient(0, seam, 0, height);
  cg.addColorStop(0, 'rgba(90,10,0,.35)');
  cg.addColorStop(0.5, 'rgba(150,20,0,.04)');
  cg.addColorStop(1, 'rgba(255,120,90,.05)');
  ctx.fillStyle = cg;
  ctx.fillRect(0, seam, 100, height);
  ctx.restore();
  /* gloss: overhead bloom and reflections of the pole + board */
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, seam, 100, height);
  ctx.clip();
  let glow = ctx.createRadialGradient(50, geometry.fy(0.62), 1, 50, geometry.fy(0.62), 48);
  glow.addColorStop(0, 'rgba(255,235,225,.26)');
  glow.addColorStop(0.6, 'rgba(255,235,225,.05)');
  glow.addColorStop(1, 'rgba(255,235,225,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, seam, 100, height);
  glow = ctx.createLinearGradient(0, seam, 0, seam + 0.22 * height);
  glow.addColorStop(0, 'rgba(255,255,255,.24)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(48.7, seam, 2.6, 0.22 * height);
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = '#fff';
  ctx.fillRect(39, seam + 1, 22, 0.05 * height);
  ctx.globalAlpha = 1;
  ctx.restore();
  /* court lines */
  const ring = (R, Zc, a0, a1, dash, col, lw) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    let first = 1;
    for (let k = 0; k <= 64; k++) {
      const th = a0 + ((a1 - a0) * k) / 64,
        X = R * Math.sin(th),
        Z = Zc - (R * Math.cos(th)) / 110;
      if (Z <= 0.7) continue;
      const p = floorPoint(X, 1 / Z);
      if (first) {
        ctx.moveTo(p[0], p[1]);
        first = 0;
      } else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };
  ctx.lineCap = 'round';
  let cornerA = floorPoint(-span, floorStart),
    cornerB = floorPoint(-span, floorEnd);
  ctx.strokeStyle = 'rgba(255,255,255,.92)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(cornerA[0], cornerA[1]);
  ctx.lineTo(cornerB[0], cornerB[1]);
  cornerA = floorPoint(span, floorStart);
  cornerB = floorPoint(span, floorEnd);
  ctx.moveTo(cornerA[0], cornerA[1]);
  ctx.lineTo(cornerB[0], cornerB[1]);
  ctx.stroke();
  cornerA = floorPoint(-34, 1 / 3.32);
  cornerB = floorPoint(34, 1 / 3.32);
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(cornerA[0], cornerA[1]);
  ctx.lineTo(cornerB[0], cornerB[1]);
  ctx.stroke();
  ring(17, 3.12, -Math.PI, Math.PI, null, 'rgba(255,255,255,.9)', 0.45);
  ring(150, 3.3, -1.45, 1.45, [2.6, 2.2], '#2A1712', 0.5);
  cornerA = floorPoint(-200, 1 / 1.75);
  cornerB = floorPoint(200, 1 / 1.75);
  ctx.strokeStyle = '#2A1712';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(cornerA[0], cornerA[1]);
  ctx.lineTo(cornerB[0], cornerB[1]);
  ctx.stroke();
  ring(205, 3.3, -1.5, 1.5, null, '#3A2018', 0.75);
  cornerA = floorPoint(0, 1 / 3.2);
  cornerB = floorPoint(0, floorEnd);
  const ln = ctx.createLinearGradient(0, cornerA[1], 0, cornerB[1]);
  ln.addColorStop(0, 'rgba(255,255,255,.8)');
  ln.addColorStop(1, 'rgba(255,255,255,.35)');
  ctx.strokeStyle = ln;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(cornerA[0], cornerA[1]);
  ctx.lineTo(cornerB[0], cornerB[1]);
  ctx.stroke();
  const sm = ctx.createLinearGradient(0, seam, 0, seam + 4);
  sm.addColorStop(0, 'rgba(0,0,0,.38)');
  sm.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sm;
  ctx.fillRect(0, seam, 100, 4);
  ctx.fillStyle = '#2E1A14';
  ctx.fillRect(0, seam - 0.3, 100, 0.45);
  /* pole + its wall shadow */
  const rimY = geometry.rimY,
    bb = rimY + 3.2;
  ctx.fillStyle = 'rgba(20,0,0,.25)';
  ctx.fillRect(51.8, bb, 1.9, seam - bb);
  const pg = ctx.createLinearGradient(48.9, 0, 51.1, 0);
  pg.addColorStop(0, '#BFC1C8');
  pg.addColorStop(0.38, '#FFFFFF');
  pg.addColorStop(1, '#9EA1A9');
  ctx.fillStyle = pg;
  ctx.fillRect(48.9, bb, 2.2, geometry.fy(1 / HOOP_COURT.Zp) - bb);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath();
  ctx.ellipse(50.6, geometry.fy(1 / HOOP_COURT.Zp) + 0.2, 3.4, 0.7, 0, 0, 7);
  ctx.fill();
  /* backboard (static; a hit only flashes a tint over it) */
  const rx = 50,
    top = rimY - 11.4;
  ctx.save();
  ctx.translate(1.6, 1.8);
  hoopBoardPath(ctx, rx, top, 0);
  ctx.fillStyle = 'rgba(25,0,0,.3)';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(0.45, 0.55);
  hoopBoardPath(ctx, rx, top, 0);
  ctx.fillStyle = '#8E9098';
  ctx.fill();
  ctx.restore();
  hoopBoardPath(ctx, rx, top, 0);
  const bgr = ctx.createLinearGradient(rx - 11, top, rx + 11, top + 15);
  bgr.addColorStop(0, '#FFFFFF');
  bgr.addColorStop(0.6, '#F3F4F7');
  bgr.addColorStop(1, '#DDE0E6');
  ctx.fillStyle = bgr;
  ctx.fill();
  ctx.strokeStyle = '#C8262A';
  ctx.lineWidth = 0.62;
  hoopBoardPath(ctx, rx, top, 1.05);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,0,0,.3)';
  ctx.lineWidth = 0.18;
  hoopBoardPath(ctx, rx, top, 1.5);
  ctx.stroke();
  ctx.strokeStyle = '#C8262A';
  ctx.lineWidth = 0.65;
  ctx.strokeRect(rx - 4.3, rimY - 6.9, 8.6, 6.4);
  const gl2 = ctx.createLinearGradient(rx - 11, top, rx - 2, top + 9);
  gl2.addColorStop(0, 'rgba(255,255,255,.75)');
  gl2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl2;
  ctx.beginPath();
  ctx.moveTo(rx - 10, top + 0.9);
  ctx.lineTo(rx - 5, top + 0.9);
  ctx.lineTo(rx - 9.6, top + 8.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7E8088';
  ctx.fillRect(rx - 1.7, rimY - 1.9, 3.4, 1.6);
  ctx.fillStyle = '#C9CBD0';
  ctx.fillRect(rx - 1.7, rimY - 1.9, 3.4, 0.5);
  return cv;
}
/* ball sprite (texture + seams) and a separate shading sprite so the highlight stays put while the ball spins */
let courtBallCache = null,
  courtShadeCache = null,
  courtGlowCache = null,
  courtRedGlowCache = null;
function hoopBallSprite() {
  if (courtBallCache) return courtBallCache;
  const size = 160,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, 7);
  ctx.clip();
  ctx.fillStyle = '#E06A1A';
  ctx.fillRect(0, 0, size, size);
  let sd = 3;
  const randomInt = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = randomInt() < 0.6 ? 'rgba(110,40,0,.22)' : 'rgba(255,190,120,.18)';
    ctx.beginPath();
    ctx.arc(randomInt() * size, randomInt() * size, 0.6 + randomInt() * 0.8, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = '#140903';
  ctx.lineWidth = size * 0.032;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, half * 0.92);
  ctx.quadraticCurveTo(half, half * 1.22, size, half * 0.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(half * 1.08, 0);
  ctx.quadraticCurveTo(half * 0.86, half, half * 1.08, size);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-half * 0.52, half, half * 1.02, -1.15, 1.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size + half * 0.52, half, half * 1.02, Math.PI - 1.15, Math.PI + 1.15);
  ctx.stroke();
  courtBallCache = canvas;
  return canvas;
}
function hoopShadeSprite() {
  if (courtShadeCache) return courtShadeCache;
  const size = 160,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2;
  const gradient = ctx.createRadialGradient(half - half * 0.35, half - half * 0.42, half * 0.04, half, half, half);
  gradient.addColorStop(0, 'rgba(255,230,180,.6)');
  gradient.addColorStop(0.3, 'rgba(255,160,80,.1)');
  gradient.addColorStop(0.78, 'rgba(70,20,0,.22)');
  gradient.addColorStop(1, 'rgba(30,8,0,.7)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, 7);
  ctx.fill();
  courtShadeCache = canvas;
  return canvas;
}
function hoopGlowSprite(soft) {
  const have = soft ? courtRedGlowCache : courtGlowCache;
  if (have) return have;
  const size = 128,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2,
    a = soft ? 0.5 : 1;
  const gradient = ctx.createRadialGradient(half, half, half * 0.5, half, half, half);
  gradient.addColorStop(0, `rgba(255,170,40,${0.8 * a})`);
  gradient.addColorStop(0.5, `rgba(255,120,20,${0.35 * a})`);
  gradient.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  if (soft) courtRedGlowCache = canvas;
  else courtGlowCache = canvas;
  return canvas;
}
function hoopDrawBall(ctx, x, y, r, rot, heat, a) {
  ctx.save();
  if (a != null) ctx.globalAlpha = a;
  if (heat) {
    ctx.drawImage(heat > 1 ? hoopGlowSprite() : hoopGlowSprite(1), x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  }
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.drawImage(hoopBallSprite(), -r, -r, 2 * r, 2 * r);
  ctx.rotate(-rot);
  ctx.drawImage(hoopShadeSprite(), -r, -r, 2 * r, 2 * r);
  if (heat > 1) {
    ctx.fillStyle = 'rgba(255,90,0,.2)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
/* make the scene fill the space between the header and the bottom of the screen; measured, never cached */
const courtViewHeight = () => {
  let height = window.innerHeight || 0;
  attempt(() => {
    if (window.visualViewport && visualViewport.height)
      height = height ? Math.min(height, visualViewport.height) : visualViewport.height;
  });
  return height || 600;
};
function hoopFit(game) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = HOOPS1.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  const width = host.clientWidth || 340,
    other = wrap.offsetHeight - host.offsetHeight,
    avail = courtViewHeight() - other - 1,
    H = Math.max(118, Math.min(190, Math.floor((avail / width) * 100 * 4) / 4));
  if (Math.abs(H - spec.H) > 0.3) {
    spec.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (canvasGame.cur) mountCanvas(game, spec);
  }
}
const HOOPS1 = {
  title: 'Hoops',
  blurb: 'A timed round each. Sink as many shots as you can.',
  modal() {
    return `<h2>New Hoops</h2><p class="sub">You each get one timed round. Flick the ball up at the hoop as fast as you like. A make is +1; three in a row heats up to +2, six in a row is on fire for +3. A miss resets it. Highest score wins.</p>${startRow('hoops')}`;
  },
  async start() {
    await create(base('hoops', { scores: { p1: null, p2: null }, dur: HOOP_COURT.T }));
  },
  myMove: game => game.status === 'active' && (game.scores || {})[me] == null,
  sub(game) {
    const scores = game.scores || {};
    return scores[me] == null ? 'Your round is waiting' : `You scored ${scores[me]}`;
  },
  view(game) {
    return `${head('Hoops')}<div class="cvwrap hpwrap" id="cv-host"></div>${game.status === 'done' ? doneRow(game) : ''}`;
  },
  mode(game) {
    if (!game) return 'pre';
    const scores = game.scores || {};
    if (game.status === 'done') return 'done';
    if (scores[me] != null) return 'wait';
    return ui.g.bbPlay || hoopStarted(game) ? 'play' : 'pre';
  },
  cv: {
    W: 100,
    H: 160,
    init(view, game) {
      this._cv = view;
      view.stMe = me;
      const T = hoopDuration(game),
        s0 = hoopStarted(game),
        sc = hoopLive(game);
      view.st = {
        T,
        t: s0 ? Math.max(0, hoopLeft(game)) : T,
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
        gid: game.id,
        net: 9,
        rimK: 9,
        board: 9,
        sent: 0,
        playing: !!s0,
        shots: 0,
        makes: 0,
        fitT: 0,
      };
      this.bind(view);
    },
    /*
     * own pointer handling: capture on the canvas, no layout reads during the move, pointercancel
     * finishes the flick with the last point
     */
    bind(view) {
      if (view.hpBound) return;
      view.hpBound = true;
      const canvas = view.canvas,
        self = this;
      let rect = null;
      const pt = (event, t) => ({
        x: (event.clientX - rect.left) / view.s,
        y: (event.clientY - rect.top) / view.s,
        t: t || event.timeStamp || performance.now(),
      });
      canvas.addEventListener(
        'pointerdown',
        event => {
          if (!event.isPrimary && view.st.gest) return;
          event.preventDefault();
          rect = canvas.getBoundingClientRect();
          attempt(() => canvas.setPointerCapture(event.pointerId));
          const p = pt(event);
          self.onDown(view, p, cur(), event.pointerId);
        },
        { passive: false },
      );
      /* a render mid-flick re-parents the canvas and drops capture; the touch keeps targeting it, so re-capture and carry on */
      canvas.addEventListener(
        'pointermove',
        event => {
          const gs = view.st.gest;
          if (!gs || event.pointerId !== gs.id) return;
          event.preventDefault();
          attempt(() => {
            if (!canvas.hasPointerCapture(event.pointerId)) canvas.setPointerCapture(event.pointerId);
          });
          let list = null;
          attempt(() => {
            if (event.getCoalescedEvents) {
              list = event.getCoalescedEvents();
              if (!list || !list.length) list = null;
            }
          });
          if (list) for (const q of list) gs.pts.push(pt(q, q.timeStamp || event.timeStamp));
          else gs.pts.push(pt(event));
          if (gs.pts.length > 400) gs.pts.splice(0, gs.pts.length - 200);
        },
        { passive: false },
      );
      const end = event => {
        const gs = view.st.gest;
        if (!gs || event.pointerId !== gs.id) return;
        if (event.type === 'pointerup' && rect && event.clientX + event.clientY > 0) gs.pts.push(pt(event));
        self.onUp(view, cur());
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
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
    sync(view, game) {
      if (view.stMe !== me || view.st.gid !== game.id) {
        this.init(view, game);
        view.st.gid = game.id;
      }
      const state = view.st;
      if (!state.playing && HOOPS1.mode(game) === 'play') {
        state.playing = true;
        state.t0 = hoopStarted(game) || now();
        state.T = hoopDuration(game);
        state.t = state.T;
      }
    },
    save(state, force) {
      const game = cur();
      if (!game || game.type !== 'hoops' || state.score === state.saved) return;
      if (!force && (state.gest || state.clock - state.lastSave < 3)) return;
      state.saved = state.score;
      state.lastSave = state.clock;
      upd(game, { live: { [me]: state.score } });
    },
    pop(st, txt, col, big) {
      if (st.pops.length > 1) st.pops.shift();
      st.pops.push({ txt, col, big, t: 0 });
    },
    score(state, b) {
      state.streak++;
      state.makes++;
      const pts = hoopPoints(state.streak);
      state.score += pts;
      this.pop(state, '+' + pts, pts === 3 ? '#F2559A' : pts === 2 ? '#FF9CC8' : '#FFFFFF', pts > 1);
      if (state.streak === 3) this.pop(state, 'HEATING UP!', '#FF9CC8', 1);
      if (state.streak === 6) this.pop(state, 'ON FIRE!', '#FF6A1A', 1);
      state.net = 0;
      attempt(() => navigator.vibrate(b.kind === 'swish' ? [8, 24, 8] : 12));
    },
    launch(state, sh) {
      const outcome = hoopOutcome(sh, state.streak);

      outcome.p = sh.p;
      outcome.aX = Math.abs(outcome.X);

      hoopHintDone();
      const T = Math.max(1, Math.min(1.2, 1.2 - (0.2 * (sh.p - 0.8)) / 0.7));
      state.shots++;
      const end = {
        swish: [HOOP_COURT.Zr, 0],
        make: [HOOP_COURT.Zr, 0],
        rimin: [HOOP_COURT.Zr, 1.2],
        rimout: [HOOP_COURT.Zr, 1.2],
        short: [2.86, -13],
        board: [HOOP_COURT.Zb - 0.02, 18 + Math.min(14, (sh.p - 1.6) * 30)],
        wide: [HOOP_COURT.Zr, 4],
      }[outcome.kind];
      state.balls.push({
        ph: 'fly',
        u: 0,
        T,
        kind: outcome.kind,
        why: outcome.why,
        X1: outcome.X,
        Z1: end[0],
        dh: end[1],
        X: 0,
        Z: 1,
        h: HOOP_COURT.r,
        rot: 0,
        spin: -(6 + sh.p * 3),
        heat: state.streak >= 6 ? 2 : state.streak >= 3 ? 1 : 0,
        a: 1,
        life: 0,
      });
      state.spawn = 0.25;
    },
    step(view, dt) {
      const state = view.st,
        game = cur();
      if (!game || game.type !== 'hoops') return;
      const courtGeometry = hoopGeo(this.H);
      state.clock += dt;
      state.pops.forEach(pop => (pop.t += dt));
      state.pops = state.pops.filter(pop => pop.t < 0.9);
      state.net += dt;
      state.rimK += dt;
      state.board += dt;
      if (state.spawn > 0) state.spawn = Math.max(0, state.spawn - dt);
      if (state.sent > 0) state.sent = Math.max(0, state.sent - dt);
      /* a viewport that settled without firing an event (the app sheet) still gets a re-fit */
      state.fitT += dt;
      if (state.fitT > 0.5 && !state.gest) {
        state.fitT = 0;
        const vh = courtViewHeight(),
          host = view.canvas.parentNode;
        if (host && (state.vh !== vh || state.vw !== host.clientWidth)) {
          state.vh = vh;
          state.vw = host.clientWidth;
          hoopFit(game);
        }
      }
      if (state.playing && !state.over) {
        state.t = Math.min(state.t - dt, state.T - (now() - state.t0) / 1000);
        this.save(state, false);
        if (state.t <= 0 && !state.balls.some(ball => ball.ph !== 'loose')) {
          state.over = true;
          state.saved = state.score;
          state.sent = 1.4;
          HOOPS1.finish(state.score);
        }
      }
      const g0 = 900,
        hr = courtGeometry.hr;
      for (const ball of state.balls) {
        ball.u += dt;
        ball.rot += dt * ball.spin;
        if (ball.ph === 'fly') {
          const t = Math.min(1, ball.u / ball.T),
            s = 1 + (1 / ball.Z1 - 1) * t;
          ball.X = ball.X1 * t;
          ball.Z = 1 / s;
          /* screen-space arc: even shrink, one parabola that peaks just above the rim, lands exactly on the world end point */
          const ballY = courtGeometry.ballY,
            y1 = courtGeometry.fy(1 / ball.Z1) - (hr + ball.dh) / ball.Z1,
            y = ballY + (y1 - ballY) * t - 4 * (0.27 * this.H) * t * (1 - t);
          ball.h = (courtGeometry.fy(s) - y) / s;
          if (t >= 1) {
            ball.u = 0;
            const kind = ball.kind;
            if (kind === 'swish' || kind === 'make') {
              ball.ph = 'net';
              ball.X0 = ball.X;
            } else if (kind === 'rimin') {
              ball.ph = 'rattle';
              ball.X0 = ball.X;
              state.rimK = 0;
            } else {
              ball.ph = 'loose';
              const sg = Math.sign(ball.X || (Math.random() < 0.5 ? -1 : 1));
              state.streak = 0;
              if (ball.why) this.pop(state, ball.why, '#9FD8FF', 0);
              if (kind === 'rimout') {
                state.rimK = 0;
                ball.vX = sg * (45 + Math.random() * 25);
                ball.vh = 95;
                ball.vZ = -0.55;
              } else if (kind === 'board') {
                state.board = 0;
                ball.vX = (Math.random() - 0.5) * 30 + ball.X;
                ball.vh = 20;
                ball.vZ = -0.9;
              } else if (kind === 'short') {
                if (ball.h > hr - 18) {
                  state.rimK = 0;
                  ball.vh = 80;
                } else ball.vh = -20;
                ball.vX = (Math.random() - 0.5) * 30;
                ball.vZ = -0.6;
              } else {
                ball.vX = Math.sign(ball.X) * 30;
                ball.vh = -30;
                ball.vZ = 0.2;
              }
              ball.spin = ball.vX > 0 ? 5 : -5;
            }
          }
        } else if (ball.ph === 'rattle') {
          const k = Math.min(1, ball.u / 0.36);
          ball.X = ball.X0 * (1 - k) * Math.cos(k * Math.PI);
          ball.h = hr + 1.2 + 4 * Math.sin(k * Math.PI) * (1 - k * 0.5);
          if (k >= 1) {
            ball.ph = 'net';
            ball.u = 0;
            ball.X0 = ball.X;
          }
        } else if (ball.ph === 'net') {
          if (!ball.scored) {
            ball.scored = 1;
            this.score(state, ball);
          }
          const k = Math.min(1, ball.u / 0.34);
          ball.X = ball.X0 * (1 - k);
          ball.h = hr - k * k * 22;
          ball.Z = HOOP_COURT.Zr;
          if (k >= 1) {
            ball.ph = 'loose';
            ball.vX = (Math.random() - 0.5) * 24;
            ball.vh = -60;
            ball.vZ = -(0.2 + Math.random() * 0.3);
            ball.u = 0;
          }
        } else {
          ball.vh -= g0 * dt;
          ball.X += ball.vX * dt;
          ball.h += ball.vh * dt;
          ball.Z += ball.vZ * dt;
          ball.life += dt;
          if (ball.h < HOOP_COURT.r && ball.vh < 0) {
            ball.h = HOOP_COURT.r;
            ball.vh = -ball.vh * 0.42;
            ball.vX *= 0.8;
            ball.vZ *= 0.8;
            ball.bounces = (ball.bounces || 0) + 1;
            if (ball.vh < 30) ball.vh = 0;
          }
          if (ball.Z > HOOP_COURT.Zw - 0.03) {
            ball.Z = HOOP_COURT.Zw - 0.03;
            ball.vZ = -Math.abs(ball.vZ) * 0.5;
          }
          if (ball.Z < 1.35 || ball.life > 0.9 || ball.bounces >= 2) ball.a = Math.max(0, ball.a - dt / 0.35);
        }
      }
      state.balls = state.balls.filter(ball => ball.a > 0);
    },
    /* one gesture: the first flick starts the clock (no tap-to-start step) */
    onDown(view, p, game, id) {
      const state = view.st,
        mode = HOOPS1.mode(game);
      state.gest = null;
      if (!(mode === 'play' || (mode === 'pre' && game && game.status === 'active')) || state.over || state.t <= 0)
        return;
      if (p.y > this.H * 0.3) state.gest = { id, pts: [p] };
    },
    onUp(view, game) {
      const state = view.st,
        gs = state.gest;
      state.gest = null;
      if (!gs || state.over || state.t <= 0 || !game) return;
      const hoopShot = hoopShotOf(gs.pts, this.H);
      if (!hoopShot) return;
      if (HOOPS1.mode(game) === 'pre') {
        if (hoopStarted(game) || (game.scores || {})[me] != null) return;
        state.playing = true;
        state.t0 = now();
        state.T = hoopDuration(game);
        state.t = state.T;
        HOOPS1.act('hoops-go', null, game);
      }
      state.lastIn = hoopShot;
      this.launch(state, hoopShot);
    },
    /* scoreboard: frame + avatars cached once; each LED panel is redrawn only when its own text changes */
    hud(view, game, m, state, add) {
      const scores = game.scores || {},
        score = scores[other(me)],
        myScoreShown = m === 'play' || m === 'pre' ? state.score : scores[me],
        my = myScoreShown == null ? '--' : String(myScoreShown).padStart(2, '0'),
        op = score == null ? '--' : String(score).padStart(2, '0');
      const tl = m === 'play' ? Math.max(0, Math.ceil(state.t)) : m === 'pre' ? hoopDuration(game) : 0,
        tm = `00:${String(Math.min(99, tl)).padStart(2, '0')}`,
        lowT = m === 'play' && tl <= 5 && Math.floor(state.clock * 4) % 2,
        on = nameOf(other(me));
      const wp = Math.round(100 * view.s * view.dpr),
        frameKey = on + '|' + me + '|' + wp;
      if (!state.hudF || state.hudFK !== frameKey) {
        state.hudFK = frameKey;
        const [cvF, hF] = courtLayer(wp, Math.round(20 * view.s * view.dpr), 100);
        state.hudF = cvF;
        if (hF) this.hudFrame(hF, on);
        add(0, 0, 100, 20.5);
      }
      if (state.kMy !== my) {
        state.kMy = my;
        add(25, 4.6, 14.2, 8.2);
      }
      if (state.kOp !== op) {
        state.kOp = op;
        add(60.8, 4.6, 14.2, 8.2);
      }
      const tk = tm + (lowT ? '!' : '');
      if (state.kTm !== tk) {
        state.kTm = tk;
        add(41.2, 2.4, 17.6, 10.6);
      }
      state.hudV = { my, op, tm, lowT };
    },
    hudDraw(c, state) {
      if (!state.hudF || !state.hudV) return;
      c.drawImage(state.hudF, 0, 0, 100, 20);
      const { my, op: opponent, tm: team, lowT } = state.hudV,
        dW = 2.7,
        dG = 0.9,
        wid = opponent => opponent.length * (dW + dG) - dG;
      drawSegmentText(c, my, 32.1 - wid(my) / 2, 6, dW, 5.6, dG, '#FF2A1F', 'rgba(255,40,30,.12)');
      drawSegmentText(c, opponent, 67.9 - wid(opponent) / 2, 6, dW, 5.6, dG, '#FF2A1F', 'rgba(255,40,30,.12)');
      drawSegmentText(
        c,
        team,
        50 - segmentTextWidth(team, 2.8, 0.6) / 2,
        4.4,
        2.8,
        6.6,
        0.6,
        lowT ? '#FF5A2A' : '#FFD60A',
        'rgba(255,214,10,.1)',
      );
    },
    hudFrame(ctx, on) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(80, 0);
      ctx.lineTo(77, 13.2);
      ctx.quadraticCurveTo(76.5, 15, 74.6, 15);
      ctx.lineTo(25.4, 15);
      ctx.quadraticCurveTo(23.5, 15, 23, 13.2);
      ctx.closePath();
      ctx.fillStyle = '#0B0B0D';
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(22.4, 13.6, 55.2, 1.1);
      ctx.strokeStyle = '#3A3A40';
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.moveTo(22.6, 13);
      ctx.lineTo(77.4, 13);
      ctx.stroke();
      const panel = (x, y, w, height) => {
        const pg2 = ctx.createLinearGradient(0, y, 0, y + height);
        pg2.addColorStop(0, '#F2F2F6');
        pg2.addColorStop(1, '#8E8E96');
        ctx.fillStyle = pg2;
        roundedRect(ctx, x, y, w, height, 0.7);
        ctx.fill();
        ctx.fillStyle = '#120606';
        roundedRect(ctx, x + 0.5, y + 0.5, w - 1, height - 1, 0.35);
        ctx.fill();
      };
      panel(25, 4.6, 14.2, 8.2);
      panel(41.2, 2.4, 17.6, 10.6);
      panel(60.8, 4.6, 14.2, 8.2);
      ctx.font = '900 2.5px Nunito,"Arial Black",sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText('YOU', 32.1, 2.6);
      ctx.fillText('OPPONENT', 67.9, 2.6);
      const av = (x, p, label) => {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,.3)';
        ctx.beginPath();
        ctx.arc(x, 8.6, 5.9, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, 8, 5.5, 0, 7);
        const gradient = ctx.createRadialGradient(x - 2, 6, 1, x, 8, 5.5);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, PLAYER_COLORS[p]);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.clip();
        if (!CH.drawHead(ctx, p, x, 8, 5.5)) {
          ctx.fillStyle = 'rgba(20,20,30,.82)';
          ctx.beginPath();
          ctx.arc(x, 6.8, 2.3, 0, 7);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(x, 13.6, 4.4, 3.8, 0, 0, 7);
          ctx.fill();
        }
        ctx.restore();
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, 8, 5.5, 0, 7);
        ctx.stroke();
        ctx.font = '900 3px Nunito,"Arial Black",sans-serif';
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = 'rgba(0,0,0,.6)';
        ctx.strokeText(label, x, 17.2);
        ctx.fillStyle = '#fff';
        ctx.fillText(label, x, 17.2);
      };
      av(9.5, me, 'You');
      av(90.5, other(me), on.length > 8 ? on.slice(0, 7) + '…' : on);
    },
    /*
     * dirty-rect drawing: only the box around what moved (plus what changed last frame) is re-blitted
     * from the static scene and redrawn
     */
    draw(view, c0) {
      let ctx = c0;
      const state = view.st,
        height = this.H,
        game = cur();
      if (!game || game.type !== 'hoops') return;
      const geometry = hoopGeo(height),
        mode = HOOPS1.mode(game),
        bw = Math.round(100 * view.s * view.dpr);
      let full = false;
      if (!state.bg || state.bgW !== bw || state.bgH !== height) {
        state.bg = hoopBackground(bw, Math.round(height * view.s * view.dpr), height);
        state.bgW = bw;
        state.bgH = height;
        full = true;
      }
      if (state.cw !== view.canvas.width || state.ch !== view.canvas.height) {
        state.cw = view.canvas.width;
        state.ch = view.canvas.height;
        full = true;
      }
      const rx = 50,
        rimY = geometry.rimY,
        RR = HOOP_COURT.rimRx,
        ry = HOOP_COURT.rimRy,
        rimShake = Math.min(1, state.rimK / 0.35),
        shake = rimShake < 1 ? Math.sin(rimShake * Math.PI) * (1 - rimShake) * 0.5 : 0,
        bu = Math.min(1, state.board / 0.3),
        nu = Math.min(1, state.net / 0.45),
        nk = nu < 1 ? Math.sin(nu * Math.PI) : 0,
        top = rimY - 11.4;
      const heat = state.streak >= 6 ? 2 : state.streak >= 3 ? 1 : 0,
        scores = game.scores || {};
      /* 1. what is dirty this frame */
      const RS = [],
        add = (x, y, w, h) => {
          RS.push([x, y, x + w, y + h]);
        };
      const hoopBox = [rx - RR * 1.75, top - 2, RR * 3.5, rimY + 10.5 - (top - 2)],
        hits = (r, hoopBox) =>
          r[0] < hoopBox[0] + hoopBox[2] &&
          r[0] + r[2] > hoopBox[0] &&
          r[1] < hoopBox[1] + hoopBox[3] &&
          r[1] + r[3] > hoopBox[1];
      let hoopDirty = rimShake < 1 || nu < 1 || bu < 1;
      for (const ball of state.balls) {
        const s = 1 / ball.Z,
          x = 50 + ball.X * s,
          y = geometry.fy(s) - ball.h * s,
          r = HOOP_COURT.r * s * (ball.heat ? 1.45 : 1.05),
          fy = geometry.fy(s),
          r0 = HOOP_COURT.r * s;
        const bx = [x - r, y - r, 2 * r, 2 * r];
        add(...bx);
        add(x - r0 * 1.2, fy - r0 * 0.4, r0 * 2.4, r0 * 0.8);
        if (hits(bx, hoopBox)) hoopDirty = true;
      }
      if (hoopDirty) add(...hoopBox);
      if (
        state.spawn > 0 ||
        state.heatK !== heat ||
        state.showK !== ((mode === 'play' && !state.over) || mode === 'pre')
      ) {
        state.heatK = heat;
        state.showK = (mode === 'play' && !state.over) || mode === 'pre';
        add(50 - HOOP_COURT.r * 2, geometry.ballY - HOOP_COURT.r * 2.1, HOOP_COURT.r * 4, HOOP_COURT.r * 4.3);
      }
      if (state.pops.length || state.hadPops) {
        state.hadPops = state.pops.length > 0;
        add(15, rimY - 38, 70, 30);
      }
      this.hud(view, game, mode, state, add);
      const captionTop = geometry.seam + (geometry.ballY - geometry.seam) * 0.42;
      let caps = [];
      if (mode === 'pre') {
        caps.push(['Your turn: flick the ball up', captionTop, '#DB3A85', '#fff', 1]);
        const score = scores[other(me)];
        caps.push([
          score != null
            ? `${nameOf(other(me))} scored ${score}. Beat it!`
            : `${hoopDuration(game)} seconds. The clock starts on your first flick.`,
          captionTop + 8.5,
          'rgba(17,17,20,.72)',
          '#fff',
        ]);
      } else if (mode === 'play') {
        if (!state.shots && hoopHintOn())
          caps.push(['Flick up from the ball', captionTop, 'rgba(17,17,20,.72)', '#fff']);
        if (state.streak >= 6) caps.push(['ON FIRE  +3', geometry.seam - 4, 'rgba(255,90,0,.85)', '#fff']);
        else if (state.streak >= 3) caps.push(['HEATING UP  +2', geometry.seam - 4, 'rgba(255,170,0,.85)', '#111']);
      } else if (mode === 'wait') {
        if (state.sent > 0 || (state.over && state.clock < 1))
          caps.push(['Sent', captionTop, 'rgba(17,17,20,.8)', '#fff', 1]);
        else caps.push(['Waiting for opponent...', captionTop, 'rgba(17,17,20,.72)', '#fff']);
      } else {
        const winner = game.winner;
        if (winner === 'tie') caps.push(['It’s a tie!', captionTop, '#FFFFFF', '#111', 1]);
        else if (winner === me) caps.push(['You won!', captionTop, '#DB3A85', '#fff', 1]);
        else caps.push([nameOf(game.winner) + ' won!', captionTop, '#FF3B30', '#fff', 1]);
      }
      const capKey = caps.map(cap => cap[0]).join('|');
      if (capKey !== state.capKey) {
        state.capKey = capKey;
        add(0, geometry.seam - 9, 100, captionTop + 14 - (geometry.seam - 9));
      }
      const prev = state.prevR || [];
      state.prevR = RS.map(r => r.slice());
      let list = full
        ? [[0, 0, 100, height]]
        : RS.concat(prev)
            .map(r => [
              Math.max(0, r[0] - 0.6),
              Math.max(0, r[1] - 0.6),
              Math.min(100, r[2] + 0.6),
              Math.min(height, r[3] + 0.6),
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
      for (const dirtyRect of list) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(dirtyRect[0], dirtyRect[1], dirtyRect[2] - dirtyRect[0], dirtyRect[3] - dirtyRect[1]);
        ctx.clip();
        ctx.drawImage(
          state.bg,
          dirtyRect[0] * k,
          dirtyRect[1] * k,
          (dirtyRect[2] - dirtyRect[0]) * k,
          (dirtyRect[3] - dirtyRect[1]) * k,
          dirtyRect[0],
          dirtyRect[1],
          dirtyRect[2] - dirtyRect[0],
          dirtyRect[3] - dirtyRect[1],
        );
        /* ball shadows on the floor */
        for (const ball of state.balls) {
          const s = 1 / ball.Z,
            x = 50 + ball.X * s,
            y = geometry.fy(s),
            r = HOOP_COURT.r * s,
            kk = Math.max(0.1, 1 - (ball.h - HOOP_COURT.r) / 140);
          ctx.fillStyle = `rgba(0,0,0,${0.32 * kk * ball.a})`;
          ctx.beginPath();
          ctx.ellipse(x, y, r * (1.1 - 0.3 * kk), r * 0.3, 0, 0, 7);
          ctx.fill();
        }
        if (bu < 1) {
          hoopBoardPath(ctx, rx, top, 0);
          ctx.fillStyle = `rgba(255,240,180,${(1 - bu) * 0.45})`;
          ctx.fill();
        }
        /* net: one swing on a make, otherwise still */
        const pointCount = 14,
          Lv = 5;
        let pts = [];
        const netPts = (nk2, sh2) => {
          pts = [];
          const stretch = 1 + nk2 * 0.35;
          for (let kq = 0; kq <= Lv; kq++) {
            const f = kq / Lv,
              row = [];
            const rad = RR * (1 - 0.4 * f) * (1 - nk2 * 0.1 * f),
              dyk = rimY + 0.4 + f * 7.6 * stretch,
              wob = sh2 * f;
            for (let i = 0; i < pointCount; i++) {
              const th = (2 * Math.PI * (i + (kq % 2) * 0.5)) / pointCount;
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
            ctx.strokeStyle = pass ? 'rgba(255,255,255,.97)' : 'rgba(70,40,40,.35)';
            ctx.lineWidth = pass ? 0.24 : 0.32;
            ctx.beginPath();
            for (let kq = 0; kq < Lv; kq++)
              for (let i = 0; i < pointCount; i++) {
                const p = pts[kq][i],
                  o = kq % 2 ? 1 : 0,
                  q1 = pts[kq + 1][(i + o) % pointCount],
                  q2 = pts[kq + 1][(i + o - 1 + pointCount) % pointCount];
                for (const q of [q1, q2]) {
                  if (p[2] + q[2] > 0 !== front) continue;
                  const ox = pass ? 0 : 0.18,
                    oy = pass ? 0 : 0.22;
                  ctx.moveTo(p[0] + ox, p[1] + oy);
                  ctx.lineTo(q[0] + ox, q[1] + oy);
                }
              }
            ctx.stroke();
          }
        };
        const rim = (back, shake) => {
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#8E1E0C';
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.ellipse(rx + shake, rimY + 0.2, RR, ry, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
          ctx.stroke();
          ctx.strokeStyle = back ? '#CF3E1A' : '#F2582B';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(rx + shake, rimY, RR, ry, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
          ctx.stroke();
          if (!back) {
            ctx.strokeStyle = 'rgba(255,205,165,.9)';
            ctx.lineWidth = 0.22;
            ctx.beginPath();
            ctx.ellipse(rx + shake, rimY - 0.25, RR * 0.98, ry, 0, 0.35, Math.PI - 0.35);
            ctx.stroke();
            ctx.fillStyle = '#fff';
            for (let i = 1; i < 8; i++) {
              const th = (Math.PI * i) / 8;
              ctx.fillRect(rx + shake + Math.cos(th) * RR - 0.16, rimY + Math.sin(th) * ry + 0.35, 0.32, 0.4);
            }
          }
          ctx.lineCap = 'butt';
        };
        const drawB = b => {
          const s = 1 / b.Z,
            x = 50 + b.X * s,
            y = geometry.fy(s) - b.h * s,
            r = HOOP_COURT.r * s;
          hoopDrawBall(ctx, x, y, r, b.rot, b.heat, b.a);
        };
        const inHoop = b =>
          b.ph === 'net' ||
          (b.ph === 'rattle' && b.h < geometry.hr + 2.5) ||
          (b.ph === 'loose' && b.Z >= HOOP_COURT.Zr - 0.05 && b.h > geometry.hr - 26 && Math.abs(b.X) < RR * 3);
        const behind = b => b.Z > HOOP_COURT.Zr + 0.02 && !inHoop(b);
        /* rim + net pre-rendered at 6 swing phases; a make picks the phase, the rim swing shifts the sprite */
        const box = hoopBox,
          hk = Math.round(box[2] * k) | 0;
        if (!state.hoopL || state.hoopLW !== hk) {
          state.hoopLW = hk;
          state.hoopL = [];
          for (let phase = 0; phase <= 5; phase++) {
            netPts(phase / 5, 0);
            state.hoopL.push(
              [0, 1].map(f => {
                const [cv2, c2] = courtLayer(hk, Math.round(box[3] * k), box[2]);
                if (!c2) return cv2;
                c2.translate(-box[0], -box[1]);
                const sv = ctx;
                ctx = c2;
                if (f) {
                  net(true);
                  rim(false, 0);
                } else {
                  rim(true, 0);
                  net(false);
                }
                ctx = sv;
                return cv2;
              }),
            );
          }
        }
        const L = state.hoopL[Math.round(nk * 5)],
          sx = box[0] + shake;
        state.balls.filter(behind).forEach(drawB);
        ctx.drawImage(L[0], sx, box[1], box[2], box[3]);
        state.balls.filter(inHoop).forEach(drawB);
        ctx.drawImage(L[1], sx, box[1], box[2], box[3]);
        state.balls
          .filter(ball => !behind(ball) && !inHoop(ball))
          .sort((a, b) => b.Z - a.Z)
          .forEach(drawB);
        /* the next ball at the bottom (pops in over 0.25s, nothing moves on it while you aim) */
        if (state.showK) {
          const pk = state.spawn > 0 ? courtEase(1 - state.spawn / 0.25) : 1,
            r = HOOP_COURT.r * (0.6 + 0.4 * pk);
          ctx.fillStyle = 'rgba(0,0,0,.3)';
          ctx.beginPath();
          ctx.ellipse(50, geometry.fy(1), r * 1.05, r * 0.3, 0, 0, 7);
          ctx.fill();
          hoopDrawBall(ctx, 50, geometry.ballY + (HOOP_COURT.r - r), r, 0, heat);
        }
        /* popups at the rim: rise and fade, 0.9s */
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        let stack = 0;
        for (const pop of state.pops) {
          const kk = pop.t / 0.9,
            y = rimY - 14 - courtEase(kk) * 9 - stack * 7.5,
            scl = pop.t < 0.15 ? 0.7 + 0.3 * courtEase(pop.t / 0.15) : 1;
          ctx.save();
          ctx.globalAlpha = Math.min(1, (1 - kk) * 3);
          ctx.translate(rx, y);
          ctx.scale(scl, scl);
          ctx.font = `900 ${pop.big ? 6.2 : 5.4}px Nunito,"Arial Black",sans-serif`;
          ctx.lineJoin = 'round';
          ctx.lineWidth = 1.3;
          ctx.strokeStyle = '#2A0A00';
          ctx.strokeText(pop.txt, 0, 0);
          ctx.fillStyle = pop.col;
          ctx.fillText(pop.txt, 0, 0);
          ctx.restore();
          if (pop.txt.length > 3) stack++;
        }
        if (dirtyRect[1] < 20.5) this.hudDraw(ctx, state);
        /* center capsules */
        const cap = (txt, y, bg, fg, big) => {
          ctx.font = `900 ${big ? 5.4 : 3.4}px Nunito,"Arial Black",sans-serif`;
          const textWidth = ctx.measureText(txt).width + (big ? 10 : 7),
            hh = big ? 9.5 : 6;
          ctx.fillStyle = 'rgba(0,0,0,.25)';
          roundedRect(ctx, 50 - textWidth / 2, y - hh / 2 + 0.7, textWidth, hh, hh / 2);
          ctx.fill();
          roundedRect(ctx, 50 - textWidth / 2, y - hh / 2, textWidth, hh, hh / 2);
          ctx.fillStyle = bg;
          ctx.fill();
          if (big) {
            ctx.lineWidth = 0.5;
            ctx.strokeStyle = 'rgba(0,0,0,.18)';
            ctx.stroke();
          }
          ctx.fillStyle = fg;
          ctx.fillText(txt, 50, y + 0.3);
        };
        for (const k2 of caps) cap(...k2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.restore();
      }
    },
  },
  async finish(score) {
    const game = cur();
    ui.g.bbPlay = false;
    if (game && game.type === 'hoops' && (game.scores || {})[me] != null) {
      render();
      return;
    }
    if (!game || game.type !== 'hoops') {
      render();
      return;
    }
    const s = { ...(game.scores || {}), [me]: score };
    const patch = { scores: { [me]: score } };
    if (s[other(me)] != null) {
      patch.status = 'done';
      patch.winner = s.p1 === s.p2 ? 'tie' : s.p1 > s.p2 ? 'p1' : 'p2';
    }
    await upd(game, patch);
    render();
  },
  /* a round left open past its time (phone closed) is closed out with its last saved score, by either phone */
  after(game) {
    hoopFit(game);
    if (game.status !== 'active') return;
    const scores = game.scores || {},
      started = game.started || {},
      live = game.live || {};
    for (const p of P) {
      if (scores[p] != null || !started[p]) continue;
      if ((now() - started[p]) / 1000 < hoopDuration(game) + (p === me ? 0 : 6)) continue;
      if (p === me && canvasGame.cur && canvasGame.cur.id === game.id && !canvasGame.cur.st.over) continue;
      const s2 = { ...scores, [p]: live[p] || 0 },
        patch = { scores: { [p]: live[p] || 0 } };
      if (s2[other(p)] != null) {
        patch.status = 'done';
        patch.winner = s2.p1 === s2.p2 ? 'tie' : s2.p1 > s2.p2 ? 'p1' : 'p2';
      }
      clearTimeout(ui.hpAfterT);
      ui.hpAfterT = setTimeout(() => {
        const currentGame = cur();
        if (currentGame && currentGame.id === game.id && (currentGame.scores || {})[p] == null) upd(currentGame, patch);
      }, 50);
      return;
    }
  },
  _fn: { hoopDrawBall: (...a) => hoopDrawBall(...a), hoopShotOf, hoopOutcome },
  async act(action, t, game) {
    if (action === 'hoops-start' || action === 'hoops-again') return this.start();
    if (action === 'hoops-go' && game) {
      if (hoopStarted(game) || (game.scores || {})[me] != null) return;
      ui.g.bbPlay = true;
      if (!HOOPS1.saveHook) {
        HOOPS1.saveHook = true;
        const fl = () => {
          const current = canvasGame.cur,
            game = cur();
          if (current && game && game.type === 'hoops' && current.st && current.st.score != null)
            HOOPS1.cv.save(current.st, true);
        };
        addEventListener('pagehide', fl);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) fl();
        });
      }
      await upd(game, { started: { [me]: now() }, live: { [me]: 0 } });
      render();
    }
  },
};
