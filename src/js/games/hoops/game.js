/*
 * Design box 100 x 185, top anchored; taller screens show more floor, shorter ones scale the whole
 * scene down. Ball world: X lateral, Y height, D depth (world units = screen units at the ball).
 * s=1/(1+D/ZU); x=50+X*s; y=y0+(c-Y)*s (fitted to GP's throw, residual ~1 unit). Game: 2 rounds of 45
 * s each, +1 a basket, total wins. Normal or Moving hoop. After both play a round, both rounds replay
 * together (dimmed, skip button).
 */
const HB = {
  T: 45,
  NR: 2,
  R: 13.4,
  y0: 34.1,
  c: 142.3,
  ZU: 77.3,
  Dr: 126,
  Yr: 95.6,
  rho: 25.2,
  tau: 1.1,
  Db: 159,
  bHW: 64,
  bTop: 148.4,
  bBot: 66.5,
  G: 1225,
  G2: 1700,
  hg: -96,
  DH: 185,
  restY: 163,
  rimY: 51.9,
  rimRX: 9.6,
  rimRY: 2.2,
  spawn: 0.4,
  fade: 0.15,
  seam: 118.6,
};
const hbS = D => 1 / (1 + D / HB.ZU);
const hbP = (X, Y, D) => {
  const s = hbS(D);
  return [50 + X * s, HB.y0 + (HB.c - Y) * s, s];
};
const hbFloor = D => HB.hg * Math.max(0, Math.min(1.35, D / HB.Dr));
/*
 * still for 6 s, eases in, crosses in 4 s, a bit quicker (3.25 s) for the last 11 s. Phase = integral
 * of a ramped frequency, so no jumps.
 */
const hbPh = t => {
  const a = 6,
    b = 10,
    c = 30,
    d = 34,
    f1 = 1 / 8,
    f2 = 1 / 6.5;
  if (t <= a) return 0;
  if (t <= b) return (f1 * (t - a) * (t - a)) / (2 * (b - a));
  let p = (f1 * (b - a)) / 2;
  if (t <= c) return p + f1 * (t - b);
  p += f1 * (c - b);
  if (t <= d) {
    const u = t - c;
    return p + f1 * u + ((f2 - f1) * u * u) / (2 * (d - c));
  }
  return p + ((f1 + f2) / 2) * (d - c) + f2 * (t - d);
};
const hbHX = (g, t) => (g && g.mode === 'moving' ? 40 * Math.sin(2 * Math.PI * hbPh(Math.max(0, t))) : 0);
const hbR = g => (g && g.r) || { p1: [], p2: [] };
const hbDone = (g, p) => (hbR(g)[p] || []).length;
const hbBoth = g => Math.min(hbDone(g, 'p1'), hbDone(g, 'p2'));
const hbTot = (g, p, n) => (hbR(g)[p] || []).slice(0, n == null ? 99 : n).reduce((a, r) => a + ((r && r.s) || 0), 0);
const hbLive = (g, p) => ((g && g.live) || {})[p] || null;
function hbCan(g, p) {
  if (!g || g.status !== 'active') return false;
  const a = hbDone(g, p),
    b = hbDone(g, other(p));
  if (a >= (g.nr || HB.NR)) return false;
  return p === g.by ? a <= b : a < b;
}
const hbSeenK = (g, p) => 'gn-hoops2-seen-' + g.id + '-' + p;
const hbSeen = (g, p) => {
  try {
    const v = Saved.get(hbSeenK(g, p));
    return v == null ? null : +v;
  } catch (_) {
    return null;
  }
};
const hbSeenSet = (g, p, n) => {
  try {
    Saved.set(hbSeenK(g, p), String(n));
  } catch (e) {
    report(e);
  }
};
/* deterministic shot -> ball. x0 spawn X, a target X at the rim plane, d target depth, T time to the rim plane */
function hbBall(sh, t0, who) {
  const T = sh.T || 1,
    vx = (sh.a - sh.x) / T,
    vd = sh.d / T,
    vy = (HB.Yr - HB.R + (HB.G * T * T) / 2) / T;
  let sd = (Math.abs(Math.round(sh.x * 7 + sh.a * 13 + sh.d * 3 + (sh.t || 0))) % 2147483646) + 1;
  return {
    X: sh.x,
    Y: HB.R,
    D: 0,
    vx,
    vy,
    vd,
    pY: HB.R,
    t: 0,
    t0,
    who,
    made: false,
    dec: false,
    contact: false,
    bounces: 0,
    a: 1,
    rot: (sd % 628) / 100,
    spin: -9,
    rnd: () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    sh,
  };
}
/* one fixed 1/240 s step. hx = hoop X now. returns 'make' on the step the ball drops through */
function hbStep(b, dt, hx) {
  let ev = null;
  const g = b.made ? HB.G2 : b.contact ? 1500 : HB.G;
  b.pY = b.Y;
  b.vy -= g * dt;
  b.X += b.vx * dt;
  b.Y += b.vy * dt;
  b.D += b.vd * dt;
  b.t += dt;
  b.rot += b.spin * dt;
  /* rim: torus around (hx,Yr,Dr) */
  const qx = b.X - hx,
    qd = b.D - HB.Dr,
    ql = Math.hypot(qx, qd) || 1e-6,
    cx = hx + (HB.rho * qx) / ql,
    cd = HB.Dr + (HB.rho * qd) / ql,
    dx = b.X - cx,
    dy = b.Y - HB.Yr,
    dd = b.D - cd,
    dist = Math.hypot(dx, dy, dd),
    m = HB.R + HB.tau;
  if (dist < m && dist > 0) {
    const nx = dx / dist,
      ny = dy / dist,
      nd = dd / dist;
    b.X = cx + nx * m;
    b.Y = HB.Yr + ny * m;
    b.D = cd + nd * m;
    const vn = b.vx * nx + b.vy * ny + b.vd * nd;
    if (vn < 0) {
      const k = 1.85 * vn;
      b.vx -= k * nx;
      b.vy -= k * ny;
      b.vd -= k * nd;
      b.vx *= 0.98;
      b.vd *= 0.98;
      if (!b.made) ev = 'rim';
    }
    b.contact = true;
    b.spin = b.vx > 0 ? 7 : -7;
  }
  /* backboard front face */
  if (
    b.D + HB.R > HB.Db &&
    b.D < HB.Db + 6 &&
    b.vd > 0 &&
    Math.abs(b.X - hx) < HB.bHW &&
    b.Y < HB.bTop + HB.R * 0.5 &&
    b.Y > HB.bBot - HB.R * 0.5
  ) {
    b.D = HB.Db - HB.R;
    b.vd *= -0.75;
    b.vx *= 0.9;
    b.vy *= 0.92;
    b.contact = true;
    ev = ev || 'board';
  }
  /* through the hoop */
  if (!b.made && b.pY >= HB.Yr && b.Y < HB.Yr && b.vy < 0 && Math.hypot(b.X - hx, b.D - HB.Dr) < HB.rho) {
    b.made = true;
    b.dec = true;
    ev = 'make';
  }
  if (b.made && b.Y > HB.Yr - 40 && b.Y < HB.Yr + 2) {
    const k = Math.min(1, dt * 24);
    b.X += (hx - b.X) * k;
    b.D += (HB.Dr - b.D) * k;
    b.vx *= 1 - k;
    b.vd *= 1 - k;
    if (b.vy > -170) b.vy = -170;
    b.vy *= 1 - dt * 12;
  }
  if (b.made && !b.out && b.Y <= HB.Yr - 30) {
    b.out = 1;
    const sg = b.rnd() < 0.5 ? -1 : 1;
    b.vx = sg * (90 + b.rnd() * 60);
    b.vd = -(5 + b.rnd() * 25);
  }
  /* floor (dips with depth to match the backdrop) and the wall */
  const hf = hbFloor(b.D);
  if (b.Y - HB.R < hf) {
    b.Y = hf + HB.R;
    if (b.vy < 0) {
      b.vy = -b.vy * (b.made ? 0.68 : 0.55);
      b.vx *= 0.88;
      b.vd *= 0.8;
      b.bounces++;
      if (b.bounces === 1 && !b.made) {
        b.vd = -(25 + b.rnd() * 55);
        b.vx += (b.rnd() - 0.5) * 70;
      }
      if (b.vy < 70) b.vy = 0;
    }
    b.dec = true;
  }
  if (b.D > HB.Db + 14) {
    b.D = HB.Db + 14;
    b.vd = -Math.abs(b.vd) * 0.4;
  }
  if (b.D < -8 && b.vd < 0) {
    b.vd *= -0.3;
  }
  if (!b.dec && ((b.contact && b.Y < HB.Yr - HB.R * 1.6 && b.vy < 0) || b.t > 2.6 || (b.vy < 0 && b.Y < HB.Yr - 60)))
    b.dec = true;
  if (b.dec && (b.bounces >= (b.made ? 4 : 2) || b.t > (b.made ? 3.4 : 2.6)) && b.a > 0)
    b.a = Math.max(0, b.a - dt / 0.35);
  return ev;
}
/* swipe -> shot fields. pts in design units. bx = resting ball screen x */
function hbAim(sh, bx, hxNow) {
  const sr = hbS(HB.Dr),
    xa = bx + Math.tan(sh.ang) * (HB.restY - HB.rimY),
    Xa = (xa - 50) / sr,
    Xt = hxNow + (Xa - hxNow) * 0.75,
    p = sh.p;
  const e = p - 1,
    ee = Math.sign(e) * Math.max(0, Math.abs(e) - 0.1),
    d = Math.max(HB.Dr - 75, Math.min(HB.Db - HB.R + 2, HB.Dr + ee * 75)),
    T = Math.max(0.9, Math.min(1.1, 1 + (p - 1) * 0.08));
  return {
    x: Math.round((bx - 50) * 10) / 10,
    a: Math.round(Xt * 10) / 10,
    d: Math.round(d * 10) / 10,
    T: Math.round(T * 1000) / 1000,
  };
}
/* art (design units) */

function hbBoardPath(c, i) {
  const L = 29.1 + i,
    R = 70.9 - i,
    T = 32.1 + i,
    B = 58.9 - i,
    k = i * 0.7;
  c.beginPath();
  c.moveTo(L, 39.2);
  c.quadraticCurveTo(L, T, 35.4 + k * 0.2, T);
  c.lineTo(42.6 + k, T);
  c.bezierCurveTo(44.2 + k, T, 44.6 + k, 34.5 - i * 0.2, 46.6 + k, 34.5 - i * 0.2);
  c.lineTo(53.4 - k, 34.5 - i * 0.2);
  c.bezierCurveTo(55.4 - k, 34.5 - i * 0.2, 55.8 - k, T, 57.4 - k, T);
  c.lineTo(64.6 - k * 0.2, T);
  c.quadraticCurveTo(R, T, R, 39.2);
  c.lineTo(R, 53.9);
  c.quadraticCurveTo(R, 54.6, R - 0.8, 55.1);
  c.lineTo(60.4 - k * 0.4, B);
  c.lineTo(39.6 + k * 0.4, B);
  c.lineTo(L + 0.8, 55.1);
  c.quadraticCurveTo(L, 54.6, L, 53.9);
  c.closePath();
}
/* pole + board + its floor reflection, in design units, x 24..76, y 26..HD */
function hbHoopLayer0(wp, hp, HD) {
  const k = wp / 52,
    cv = document.createElement('canvas');
  cv.width = Math.max(1, wp);
  cv.height = Math.max(1, hp);
  const c = cv.getContext('2d');
  if (!c) return cv;
  c.scale(k, k);
  c.translate(-24, -26);
  /* pole reflection on the glossy floor */
  let g = c.createLinearGradient(0, 122.5, 0, 136);
  g.addColorStop(0, 'rgba(255,240,236,.42)');
  g.addColorStop(0.4, 'rgba(255,236,230,.16)');
  g.addColorStop(1, 'rgba(255,236,230,0)');
  c.fillStyle = g;
  c.fillRect(48.6, 122.6, 2.7, 13.4);

  c.fillStyle = 'rgba(0,0,0,.32)';
  c.beginPath();
  c.ellipse(50.1, 122.7, 2.6, 0.55, 0, 0, 7);
  c.fill();
  /* pole */
  g = c.createLinearGradient(48.3, 0, 51.6, 0);
  g.addColorStop(0, '#B4B7B4');
  g.addColorStop(0.35, '#F6F7F3');
  g.addColorStop(0.7, '#E2E4E0');
  g.addColorStop(1, '#9DA19D');
  c.fillStyle = g;
  c.fillRect(48.35, 57, 3.2, 65.7);
  g = c.createLinearGradient(0, 57, 0, 72);
  g.addColorStop(0, 'rgba(0,0,0,.25)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(48.35, 57, 3.2, 15);
  /* board: drop shadow on the wall, edge thickness, face */
  c.save();
  c.translate(0.8, 0.45);
  hbBoardPath(c, 0);
  c.fillStyle = 'rgba(30,0,0,.2)';
  c.fill();
  c.restore();
  c.save();
  c.translate(0.45, 0.08);
  hbBoardPath(c, 0);
  c.fillStyle = '#C4C0C5';
  c.fill();
  c.restore();
  hbBoardPath(c, 0);
  g = c.createLinearGradient(29, 32, 71, 59);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.55, '#F8F5F8');
  g.addColorStop(1, '#ECE8EC');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = '#A8141C';
  c.lineWidth = 0.34;
  hbBoardPath(c, 1.0);
  c.stroke();
  hbBoardPath(c, 1.75);
  c.stroke();
  c.strokeStyle = '#B3121A';
  c.lineWidth = 0.62;
  c.strokeRect(43.6, 40.1, 13, 13.6);
  /* rim bracket under the rim */
  g = c.createLinearGradient(0, 53, 0, 58.8);
  g.addColorStop(0, '#C0303A');
  g.addColorStop(1, '#7E1016');
  c.fillStyle = g;
  c.fillRect(47.9, 53.2, 4.7, 5.6);
  c.fillStyle = 'rgba(255,255,255,.25)';
  c.fillRect(47.9, 53.2, 4.7, 0.45);
  return cv;
}
/* rim + net: back half (drawn behind a ball in the hoop) and front half; net stretched by a swish (ph 0..1) */
function hbNetPts(ph) {
  const rows = 5,
    N = 14,
    out = [];
  for (let r = 0; r <= rows; r++) {
    const f = r / rows,
      rad = 9.25 * (1 - 0.46 * f) + (f > 0.8 ? (f - 0.8) * 3 : 0),
      rr = rad * (1 - ph * 0.12 * f),
      y = HB.rimY + 0.35 + f * 14.6 * (1 + ph * 0.22),
      ry = HB.rimRY * (1 - 0.55 * f);
    const row = [];
    for (let i = 0; i < N; i++) {
      const th = (2 * Math.PI * (i + (r % 2) * 0.5)) / N;
      row.push([50 + Math.cos(th) * rr, y + Math.sin(th) * ry, Math.sin(th)]);
    }
    out.push(row);
  }
  return out;
}
function hbRimLayer(wp, hp, ph, front) {
  const k = wp / 26,
    cv = document.createElement('canvas');
  cv.width = Math.max(1, wp);
  cv.height = Math.max(1, hp);
  const c = cv.getContext('2d');
  if (!c) return cv;
  c.scale(k, k);
  c.translate(-37, -47);
  const P = hbNetPts(ph),
    N = 14;
  const net = () => {
    for (const pass of [0, 1]) {
      c.strokeStyle = pass ? (front ? '#FAFAFA' : '#D9D6D8') : 'rgba(60,30,30,.28)';
      c.lineWidth = pass ? 0.34 : 0.42;
      c.lineCap = 'round';
      c.beginPath();
      for (let r = 0; r < P.length - 1; r++)
        for (let i = 0; i < N; i++) {
          const p = P[r][i],
            o = r % 2 ? 1 : 0;
          for (const q of [P[r + 1][(i + o) % N], P[r + 1][(i + o - 1 + N) % N]]) {
            if (p[2] + q[2] > 0 !== front) continue;
            const ox = pass ? 0 : 0.15,
              oy = pass ? 0 : 0.2;
            c.moveTo(p[0] + ox, p[1] + oy);
            c.lineTo(q[0] + ox, q[1] + oy);
          }
        }
      c.stroke();
    }
  };
  const rim = () => {
    const a0 = front ? 0 : Math.PI,
      a1 = front ? Math.PI : 2 * Math.PI;
    c.lineCap = 'round';
    c.strokeStyle = front ? '#7C130C' : '#5E0E08';
    c.lineWidth = 0.95;
    c.beginPath();
    c.ellipse(50, HB.rimY + 0.25, HB.rimRX, HB.rimRY, 0, a0, a1);
    c.stroke();
    c.strokeStyle = front ? '#B8231A' : '#8E1A12';
    c.lineWidth = 0.66;
    c.beginPath();
    c.ellipse(50, HB.rimY, HB.rimRX, HB.rimRY, 0, a0, a1);
    c.stroke();
    if (front) {
      c.strokeStyle = 'rgba(255,170,150,.75)';
      c.lineWidth = 0.2;
      c.beginPath();
      c.ellipse(50, HB.rimY - 0.22, HB.rimRX * 0.99, HB.rimRY, 0, 0.4, Math.PI - 0.4);
      c.stroke();
      c.fillStyle = '#E8E4E6';
      for (let i = 1; i < 14; i += 1) {
        const th = (Math.PI * i) / 14;
        c.fillRect(50 + Math.cos(th) * HB.rimRX - 0.14, HB.rimY + Math.sin(th) * HB.rimRY + 0.32, 0.28, 0.36);
      }
    }
  };
  if (front) {
    net();
    rim();
  } else {
    rim();
    net();
  }
  return cv;
}
let HBBALL = null,
  HBSHADE = null,
  HBSHAD = null;
function hbBallSprite0() {
  if (HBBALL) return HBBALL;
  const N = 192,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2;
  c.beginPath();
  c.arc(R, R, R, 0, 7);
  c.clip();
  c.fillStyle = '#C94C08';
  c.fillRect(0, 0, N, N);
  let sd = 3;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = r() < 0.55 ? 'rgba(100,28,0,.20)' : 'rgba(255,150,40,.16)';
    c.beginPath();
    c.arc(r() * N, r() * N, 0.5 + r() * 0.8, 0, 7);
    c.fill();
  }
  c.strokeStyle = '#160903';
  c.lineWidth = N * 0.026;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-4, R * 0.78);
  c.bezierCurveTo(R * 0.6, R * 1.18, R * 1.4, R * 1.18, N + 4, R * 0.78);
  c.stroke();
  c.beginPath();
  c.moveTo(R * 1.18, -4);
  c.bezierCurveTo(R * 0.82, R * 0.6, R * 0.82, R * 1.4, R * 1.18, N + 4);
  c.stroke();
  c.beginPath();
  c.arc(-R * 0.42, R * 1.05, R * 1.0, -1.2, 1.2);
  c.stroke();
  c.beginPath();
  c.arc(N + R * 0.55, R * 0.95, R * 1.0, Math.PI - 1.2, Math.PI + 1.2);
  c.stroke();
  HBBALL = cv;
  return cv;
}
function hbShadeSprite0() {
  if (HBSHADE) return HBSHADE;
  const N = 192,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2;
  let g = c.createRadialGradient(R * 0.72, R * 0.62, R * 0.02, R, R, R);
  g.addColorStop(0, 'rgba(255,190,110,.5)');
  g.addColorStop(0.22, 'rgba(255,140,40,.14)');
  g.addColorStop(0.55, 'rgba(80,20,0,.08)');
  g.addColorStop(0.85, 'rgba(50,10,0,.45)');
  g.addColorStop(1, 'rgba(25,5,0,.75)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(R, R, R, 0, 7);
  c.fill();
  HBSHADE = cv;
  return cv;
}
let HBSHAD2 = null;
function hbShadowSprite(hard) {
  if (hard) {
    if (HBSHAD2) return HBSHAD2;
    const N = 96,
      cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const c = cv.getContext('2d');
    if (!c) return cv;
    const g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    g.addColorStop(0, 'rgba(40,0,0,.85)');
    g.addColorStop(0.62, 'rgba(40,0,0,.72)');
    g.addColorStop(0.86, 'rgba(40,0,0,.25)');
    g.addColorStop(1, 'rgba(40,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, N, N);
    HBSHAD2 = cv;
    return cv;
  }
  if (HBSHAD) return HBSHAD;
  const N = 128,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  g.addColorStop(0, 'rgba(0,0,0,.7)');
  g.addColorStop(0.6, 'rgba(0,0,0,.5)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, N, N);
  HBSHAD = cv;
  return cv;
}
function hbDrawBall(c, x, y, r, rot, a) {
  if (a <= 0) return;
  c.save();
  if (a < 1) c.globalAlpha = a;
  c.translate(x, y);
  c.rotate(rot);
  c.drawImage(hbBallSprite(), -r, -r, 2 * r, 2 * r);
  c.rotate(-rot);
  c.drawImage(hbShadeSprite(), -r, -r, 2 * r, 2 * r);
  c.restore();
}
/* scoreboard: housing, labels, panels and avatars painted once; LED digits on top */

/* the round card */
function hbCard(c, n) {
  /* brand card: white sheet, pink tag, ink Start */ c.fillStyle = 'rgba(42,45,58,.5)';
  c.fillRect(-60, -10, 220, 400);
  const F = (w, px) =>
    `${w} ${px}px Fredoka,-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`;
  c.fillStyle = 'rgba(40,10,40,.28)';
  rrect(c, 10, 71, 80, 50, 7);
  c.fill();
  c.fillStyle = '#FFFFFF';
  rrect(c, 10, 69, 80, 50, 7);
  c.fill();
  c.fillStyle = '#B81F63';
  rrect(c, 27, 63.6, 46, 13, 6.5);
  c.fill();
  c.fillStyle = '#E0317D';
  rrect(c, 27, 62.4, 46, 13, 6.5);
  c.fill();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#FFFFFF';
  c.font = F(700, 7.4);
  c.fillText('Round ' + n, 50, 69.3);
  c.fillStyle = '#2A2D3A';
  c.font = F(600, 5);
  c.fillText('45 seconds. Sink them all!', 50, 85.2);
  c.fillStyle = '#5C6074';
  c.font = F(500, 3.7);
  c.fillText('Swipe up from the ball to shoot.', 50, 92);
  c.fillText('Three in a row and you catch fire.', 50, 97);
  const p = 1 + Math.sin(performance.now() / 260) * 0.018;
  c.save();
  c.translate(50, 109);
  c.scale(p, p);
  c.fillStyle = '#14161F';
  rrect(c, -24, -4.6, 48, 11.4, 5.7);
  c.fill();
  c.fillStyle = '#2A2D3A';
  rrect(c, -24, -5.6, 48, 11.4, 5.7);
  c.fill();
  c.fillStyle = '#FFFFFF';
  c.font = F(700, 5.2);
  c.fillText('Start', 0, 0.3);
  c.restore();
}
/* baskets that feel good: a word at the rim, a streak that sets the ball on fire, sparks, last seconds */
function wkMake(st, b) {
  st.wkS = (st.wkS || 0) + 1;
  b._wk = 1;
  const n = st.wkS,
    L = st.wkP || (st.wkP = []);
  L.push({
    t: performance.now(),
    x: b.rimS ? 0 : 1,
    n,
    tx: n >= 3 ? (n === 3 ? 'On fire!' : n + ' in a row!') : b.rimS ? 'Good!' : 'Swish!',
  });
  if (L.length > 1) L.shift();
  if (n >= 3) {
    gnFx('note', { pitch: 1 + Math.min(12, n) * 0.07, vol: 0.8 });
  }
}
function wkMiss(st) {
  for (const b of st.balls)
    if (b.dec && !b._wk && !(b.sh && b.sh.m)) {
      b._wk = 1;
      st.wkS = 0;
    }
}
function wkTrail(c, b, x, y, r) {
  const st = CV.cur && CV.cur.st;
  if (!st) return;
  if (b._fire == null) b._fire = (st.wkS || 0) >= 3 ? 1 : 0;
  if (!b._fire || b.a < 0.5) return;
  const Q = b._q || (b._q = []);
  Q.push([x, y, r]);
  if (Q.length > 10) Q.shift();
  if (b.dec || b._wk) {
    Q.shift();
    Q.shift();
  }
  c.save();
  Q.forEach((q, i) => {
    const k = i / Q.length;
    c.globalAlpha = 0.1 + k * 0.3;
    c.fillStyle = i % 3 === 0 ? '#FFD25E' : i % 3 === 1 ? '#FF9A3D' : '#FF5A3C';
    c.beginPath();
    c.arc(q[0] + Math.sin(i * 2.1 + performance.now() / 60) * q[2] * 0.22, q[1], q[2] * (0.35 + k * 0.72), 0, 7);
    c.fill();
  });
  c.restore();
}
/* a ring of light and paper bits out of the net */
function hoopBurst(c, x, y, e, hot, seed) {
  const col = hot ? ['#FFD25E', '#FF9A3D', '#FF5A3C'] : ['#FFFFFF', '#FF9CC4', '#F2559A'],
    out = 1 - Math.pow(1 - Math.min(1, e * 1.25), 3);
  c.save();
  if (e < 0.5) {
    c.globalAlpha = (1 - e * 2) * 0.8;
    c.strokeStyle = col[1];
    c.lineWidth = 1.6 * (1 - e * 2) + 0.2;
    c.beginPath();
    c.ellipse(x, y, 6 + out * 17, 3 + out * 8, 0, 0, 7);
    c.stroke();
  }
  c.globalAlpha = e > 0.6 ? Math.max(0, (1 - e) / 0.4) : 1;
  const many = hot ? 30 : 20;
  for (let i = 0; i < many; i++) {
    const a = (i / many) * 6.283 + seed,
      d = out * (11 + ((i * 7) % 5) * 3.4),
      s = (1.1 + (i % 3) * 0.35) * (1 - e * 0.45);
    c.save();
    c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75 + e * e * 17);
    c.rotate(a + e * 7);
    c.fillStyle = col[i % 3];
    c.fillRect(-s, -s * 0.55, s * 2, s * 1.1);
    c.restore();
  }
  c.restore();
}
/* the word above the backboard, on its own pink sign so it reads on any wall */
function hoopSign(c, text, x, y, size, hot, font) {
  const a0 = c.globalAlpha;
  c.save();
  c.translate(x, y);
  c.rotate(-0.045);
  c.font = font(size);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(text).width + size * 1.1,
    h = size * 1.5;
  c.globalAlpha = a0 * 0.35;
  c.fillStyle = '#2A0C10';
  rrect(c, -w / 2, -h / 2 + size * 0.17, w, h, h * 0.4);
  c.fill();
  c.globalAlpha = a0;
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, hot ? '#FFA23D' : '#FF6FAE');
  g.addColorStop(1, hot ? '#F0452F' : '#E22F7C');
  c.fillStyle = g;
  rrect(c, -w / 2, -h / 2, w, h, h * 0.4);
  c.fill();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = size * 0.11;
  c.stroke();
  c.fillStyle = '#FFFFFF';
  c.fillText(text, 0, size * 0.05);
  c.restore();
}
function wkHoop(c, st, dx) {
  const t = performance.now(),
    F = px => `700 ${px}px Fredoka,-apple-system,sans-serif`;
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  for (const p of st.wkP || []) {
    const e = (t - p.t) / 850;
    if (e > 1 || e < 0) continue;
    const X = 50 + dx,
      hot = p.n >= 3,
      pop = e < 0.16 ? 0.6 + (e / 0.16) * 0.55 : 1.15 - Math.min(0.15, (e - 0.16) * 0.8);
    c.globalAlpha = e > 0.65 ? (1 - e) / 0.35 : 1;
    hoopBurst(c, X, 56, e, hot, p.n);
    hoopSign(c, p.tx, X, 27 - e * 4, pop * (hot ? 7.4 : 6.6), hot, F);
  }
  c.globalAlpha = 1;
  if (st.ph === 'play') {
    const l = HB.T - (st.tr || 0);
    if (l <= 5 && l > 0) {
      const n = Math.ceil(l),
        f = n - l;
      c.globalAlpha = 0.85 * (1 - f * f);
      c.font = F(26 + f * 8);
      c.lineWidth = 2.4;
      c.strokeStyle = 'rgba(42,45,58,.8)';
      c.strokeText(String(n), 50, 100);
      c.fillStyle = '#FFFFFF';
      c.fillText(String(n), 50, 100);
      if (st._wn !== n) {
        st._wn = n;
        gnFx('tick');
      }
    }
  }
  c.restore();
}
function hbSkip(c) {
  c.fillStyle = 'rgba(30,30,32,.62)';
  c.beginPath();
  c.arc(50, 148, 4.6, 0, 7);
  c.fill();
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.moveTo(48.2, 145.9);
  c.lineTo(51.2, 148);
  c.lineTo(48.2, 150.1);
  c.closePath();
  c.fill();
  c.fillRect(51.6, 145.9, 0.75, 4.2);
}
/* layout scale: k<1 shrinks the 185-tall design to a short screen; ox centres it */
const hbLay = H => {
  const k = Math.min(1, H / HB.DH),
    ox = 50 * (1 - k);
  return { k, ox, HD: H / k, xL: -ox / k, xR: 100 + ox / k };
};
function hbFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = HB_CV;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.transform = '';
  host.style.marginBottom = '';
  const w = host.clientWidth || 340,
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const vh =
      Math.min(window.innerHeight || 0, window.visualViewport && visualViewport.height ? visualViewport.height : 1e9) ||
      600,
    avail = vh - host.getBoundingClientRect().top,
    H = Math.max(110, Math.min(240, Math.floor((avail / w) * 100 * 4) / 4));
  const L = hbLay(H),
    s = w / 100,
    b = document.querySelector('.hbmenu');
  if (b) {
    const d = Math.round(7.2 * L.k * s);
    b.style.width = b.style.height = d + 'px';
    b.style.left = Math.round((L.ox + 7.9 * L.k - 3.6 * L.k) * s) + 'px';
    b.style.top = Math.round((25.5 * L.k - 3.6 * L.k) * s) + 'px';
  }
  const cvw = CV.cur && CV.cur.canvas ? parseFloat(CV.cur.canvas.style.width) || 0 : 0;
  if (Math.abs(H - spec.H) > 0.3 || (CV.cur && Math.abs(cvw - host.clientWidth) > 0.5)) {
    spec.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) {
      CV.cur.st.bg = null;
      cvMount(g, spec);
    }
  }
}
/* Hoops: the TV's gym behind the hoop, white score cards with faces and names, brighter ball. */
const W86 = { im: null, ok: false, x0: -25, w: 150, h: 240, src: 'gi/264d61826bfd6f.webp?v=1' };
function wk86Im() {
  if (!W86.im) {
    const im = (W86.im = new Image());
    im.onload = () => {
      W86.ok = true;
      try {
        const cv = CV.cur;
        if (cv && cv.st && 'bgW' in cv.st) cv.st.bg = null;
      } catch (e) {
        report(e);
      }
    };
    im.src = W86.src;
  }
  return W86.ok ? W86.im : null;
}
const wk86F = (px, w) =>
  `${w || 700} ${px}px Fredoka,-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`;
function hbBg(wp, hp, xL, xR, HD) {
  const k = wp / (xR - xL),
    cv = document.createElement('canvas');
  cv.width = Math.max(1, wp);
  cv.height = Math.max(1, hp);
  const c = cv.getContext('2d');
  if (!c) return cv;
  c.scale(k, k);
  c.translate(-xL, 0);
  const im = wk86Im();
  c.fillStyle = '#8E3324';
  c.fillRect(xL, 0, xR - xL, HB.seam);
  c.fillStyle = '#C23A2C';
  c.fillRect(xL, HB.seam, xR - xL, HD);
  if (im) {
    c.imageSmoothingQuality = 'high';
    c.drawImage(im, W86.x0, 0, W86.w, W86.h);
  }
  return cv;
}
/* the hoop's soft shadow on the wall and floor goes with the hoop, so it is right when the hoop moves too */
function hbHoopLayer(wp, hp, HD) {
  const src = hbHoopLayer0(wp, hp, HD);

  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  const c = cv.getContext('2d');
  if (!c) return src;
  const k = wp / 52;
  c.save();
  c.scale(k, k);
  c.translate(-24, -26);
  for (const [g, a] of [
    [3.2, 0.07],
    [2.2, 0.08],
    [1.2, 0.09],
    [0.3, 0.1],
  ]) {
    c.fillStyle = `rgba(40,4,8,${a})`;
    rrect(c, 30.4 - g, 36.5 - g, 39.2 + 2 * g, 24 + 2 * g, 4 + g);
    c.fill();
    c.fillRect(48.9 - g * 0.6, 60, 3 + g * 1.2, 58.6);
  }
  c.restore();
  c.drawImage(src, 0, 0);
  return cv;
}
function hbBallSprite() {
  if (HBBALL) return hbBallSprite0();
  const N = 192,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2;
  c.beginPath();
  c.arc(R, R, R, 0, 7);
  c.clip();
  c.fillStyle = '#F0782A';
  c.fillRect(0, 0, N, N);
  let sd = 3;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2200; i++) {
    c.fillStyle = r() < 0.5 ? 'rgba(150,50,0,.13)' : 'rgba(255,190,110,.13)';
    c.beginPath();
    c.arc(r() * N, r() * N, 0.6 + r() * 0.8, 0, 7);
    c.fill();
  }
  c.strokeStyle = '#3A1A10';
  c.lineWidth = N * 0.03;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-4, R * 0.78);
  c.bezierCurveTo(R * 0.6, R * 1.18, R * 1.4, R * 1.18, N + 4, R * 0.78);
  c.stroke();
  c.beginPath();
  c.moveTo(R * 1.18, -4);
  c.bezierCurveTo(R * 0.82, R * 0.6, R * 0.82, R * 1.4, R * 1.18, N + 4);
  c.stroke();
  c.beginPath();
  c.arc(-R * 0.42, R * 1.05, R, -1.2, 1.2);
  c.stroke();
  c.beginPath();
  c.arc(N + R * 0.55, R * 0.95, R, Math.PI - 1.2, Math.PI + 1.2);
  c.stroke();
  HBBALL = cv;
  return cv;
}
function hbShadeSprite() {
  if (HBSHADE) return hbShadeSprite0();
  const N = 192,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2;
  let g = c.createRadialGradient(R * 0.68, R * 0.55, R * 0.02, R * 0.95, R * 0.9, R * 1.12);
  g.addColorStop(0, 'rgba(255,240,215,.62)');
  g.addColorStop(0.2, 'rgba(255,205,150,.2)');
  g.addColorStop(0.55, 'rgba(120,30,0,.03)');
  g.addColorStop(0.85, 'rgba(95,20,10,.34)');
  g.addColorStop(1, 'rgba(70,12,16,.6)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(R, R, R, 0, 7);
  c.fill();
  HBSHADE = cv;
  return cv;
}
/* score cards */
function hbHudLayer(wp, hp, unk) {
  const [cv, c] = bwLayer(wp, hp, 100);
  if (!c) return cv;
  const card = (p, L) => {
    const x = L ? 3 : 65,
      fx = L ? 10 : 90;
    c.fillStyle = 'rgba(50,8,20,.28)';
    rrect(c, x, 4.2, 32, 15.4, 5);
    c.fill();
    c.fillStyle = '#FFFFFF';
    rrect(c, x, 3, 32, 15.4, 5);
    c.fill();
    c.fillStyle = '#FFE3EE';
    c.beginPath();
    c.arc(fx, 10.7, 5.7, 0, 7);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(fx, 10.7, 5.5, 0, 7);
    c.clip();
    if (!CH.drawHead(c, p, fx, 10.7, 5.3)) {
      c.fillStyle = PCOL[p];
      c.font = wk86F(6);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(
        String(nameOf(p))
          .replace(/^Bot (?=\S)/, '')
          .charAt(0)
          .toUpperCase(),
        fx,
        11.1,
      );
    }
    c.restore();
    c.strokeStyle = PCOL[p];
    c.lineWidth = 0.75;
    c.beginPath();
    c.arc(fx, 10.7, 5.7, 0, 7);
    c.stroke();
    let f = 3.35;
    const n = p === me ? 'You' : String(nameOf(p)).replace(/^Bot (?=\S)/, '');
    c.font = wk86F(f, 600);
    const m = c.measureText(n).width;
    if (m > 16) {
      f *= 16 / m;
      c.font = wk86F(f, 600);
    }
    c.fillStyle = '#2A2D3A';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(n, L ? 25.4 : 74.6, 6.6);
  };
  card(me, true);
  card(other(me), false);
  c.fillStyle = 'rgba(50,8,20,.28)';
  rrect(c, 38, 4.2, 24, 15.4, 5);
  c.fill();
  c.fillStyle = '#E0317D';
  rrect(c, 38, 3, 24, 15.4, 5);
  c.fill();
  return cv;
}
function wk86Hud(c, g, st, o) {
  const t = performance.now();
  try {
    const cv = CV.cur;
    if (cv && cv.canvas && window.arcadeGlow) window.arcadeGlow(cv.canvas, t);
  } catch (e) {
    report(e);
  }
  const num = (v, x, p, key) => {
    const q = st[key] || (st[key] = { v, t: -1e9 });
    if (q.v !== v) {
      q.t = v > q.v ? t : -1e9;
      q.v = v;
    }
    const e = Math.min(1, (t - q.t) / 300),
      s = 1 + (e < 1 ? Math.sin(e * Math.PI) * 0.35 : 0);
    c.save();
    c.translate(x, 13);
    c.scale(s, s);
    c.font = wk86F(8.4);
    c.fillStyle = PCOL[p];
    c.fillText(String(v), 0, 0);
    c.restore();
  };
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  num(o.my, 25.4, me, '_w86a');
  if (o.wait) {
    c.fillStyle = '#5C6074';
    c.font = wk86F(2.75, 500);
    const [a, b] = o.hid ? ['Score hidden', 'until you finish'] : ['Shoots', 'after you'];
    c.fillText(a, 74.6, 11.2);
    c.fillText(b, 74.6, 14.4);
  } else num(o.op, 74.6, o.opp, '_w86b');
  const hot = o.live && o.tl <= 10 && o.tl > 0,
    s = hot ? 1 + Math.max(0, Math.sin(t / 160)) * 0.06 : 1;
  c.fillStyle = 'rgba(255,255,255,.92)';
  c.font = wk86F(2.9, 600);
  c.fillText(o.live ? 'Round ' + o.rd : g.status === 'done' ? 'Final' : 'Round ' + o.rd, 50, 6.6);
  c.save();
  c.translate(50, 13);
  c.scale(s, s);
  c.fillStyle = '#FFFFFF';
  c.font = wk86F(7.6);
  c.fillText('0:' + String(o.tl).padStart(2, '0'), 0, 0);
  c.restore();
  if (st.ph === 'result' && g.winner && g.winner !== 'tie') {
    const L = g.winner === me;
    c.globalAlpha = Math.min(1, st.resT / 0.5);
    c.strokeStyle = '#FFC93C';
    c.lineWidth = 1.3;
    rrect(c, L ? 3 : 65, 3, 32, 15.4, 5);
    c.stroke();
  }
  c.restore();
}
const HB_CV = {
  W: 100,
  H: 185,
  init(cv, g) {
    this._cv = cv;
    cv.stMe = me;
    const st = (cv.st = {
      gid: g.id,
      me,
      ph: 'idle',
      balls: [],
      rest: { x: 50, a: 1, at: 0 },
      score: 0,
      shots: [],
      clock: 0,
      net: 9,
      rimK: 9,
      lastSave: 0,
      rp: null,
      sentT: null,
      resT: 0,
      rnd: 0,
      acc: 0,
    });
    st.rest.x = this.spawnX(g, 0);
    this.plan(cv, g, true);
    this.bind(cv);
  },
  spawnX(g, i) {
    return 29 + Math.random() * 59;
  },
  /* what this phone should show now */
  plan(cv, g, first) {
    const st = cv.st,
      both = hbBoth(g),
      seen = hbSeen(g, me);
    if (
      st.ph === 'play' ||
      st.ph === 'end' ||
      st.ph === 'replay' ||
      (st.ph === 'sent' && st.sentT != null && st.sentT < 1.3)
    )
      return;
    /* a round of mine still running (phone reopened inside the 45 s) */
    const lv = hbLive(g, me);
    if (g.status === 'active' && lv && lv.r === hbDone(g, me) && (now() - lv.t0) / 1000 < HB.T) {
      st.ph = 'play';
      st.rnd = lv.r;
      st.t0 = lv.t0;
      st.score = lv.s || 0;
      st.shots = (lv.sh || []).slice();
      st.balls = [];
      st.rest = { x: this.spawnX(g), a: 1, at: 0 };
      return;
    }
    if (st.after) return;
    if (both > (seen || 0)) {
      this.startReplay(cv, g, both - 1);
      return;
    }
    if (g.status === 'done') {
      st.ph = 'result';
      return;
    }
    if (hbCan(g, me)) {
      if (st.ph !== 'card') {
        st.ph = 'card';
        st.rnd = hbDone(g, me);
        st.score = 0;
        st.shots = [];
        st.balls = [];
        st.rest = { x: this.spawnX(g), a: 1, at: 0 };
      }
      return;
    }
    st.ph = 'wait';
  },
  startReplay(cv, g, j) {
    const st = cv.st,
      R = hbR(g),
      q = {};
    for (const p of P) q[p] = ((R[p] || [])[j] || {}).sh || [];
    st.rp = {
      j,
      t: -0.35,
      balls: [],
      q,
      i: { p1: 0, p2: 0 },
      mk: { p1: 0, p2: 0 },
      rest: { p1: { x: q.p1[0] ? 50 + q.p1[0].x : 30, a: 1 }, p2: { x: q.p2[0] ? 50 + q.p2[0].x : 70, a: 1 } },
      end: Math.max(HB.T, ...P.map(p => (q[p].length ? q[p][q[p].length - 1].t / 1000 : 0))) + 2.4,
    };
    st.ph = 'replay';
    st.balls = [];
  },
  endReplay(cv, g) {
    const st = cv.st;
    if (st.rp) hbSeenSet(g, me, st.rp.j + 1);
    st.rp = null;
    st.ph = 'idle';
    this.plan(cv, g);
  },
  bind(cv) {
    if (cv.hbBound) return;
    cv.hbBound = true;
    const el = cv.canvas,
      self = this;
    let rect = null;
    const pt = (e, t) => {
      const L = hbLay(self.H);
      return {
        x: ((e.clientX - rect.left) / cv.s - L.ox) / L.k,
        y: (e.clientY - rect.top) / cv.s / L.k,
        t: t || e.timeStamp || performance.now(),
      };
    };
    el.addEventListener(
      'pointerdown',
      e => {
        const st = cv.st;
        if (!e.isPrimary && st.gest) return;
        e.preventDefault();
        rect = el.getBoundingClientRect();
        try {
          el.setPointerCapture(e.pointerId);
        } catch (e) {
          report(e);
        }
        self.down(cv, pt(e), cur(), e.pointerId);
      },
      { passive: false },
    );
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
      self.up(cv, cur());
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  },
  down(cv, p, g, id) {
    const st = cv.st;
    st.gest = null;
    if (!g || g.type !== 'hoops') return;
    if (st.ph === 'card') {
      if (p.x > 22 && p.x < 78 && p.y > 99 && p.y < 121) G.hoops.act('hoops-begin', null, g);
      return;
    }
    if (st.ph === 'replay') {
      if (Math.hypot(p.x - 50, p.y - 148) < 8) this.endReplay(cv, g);
      return;
    }
    if (st.ph !== 'play' || st.tr >= HB.T) return;
    if (p.y > 0.42 * HB.DH) st.gest = { id, pts: [p] };
  },
  up(cv, g) {
    const st = cv.st,
      gs = st.gest;
    st.gest = null;
    if (!gs || st.ph !== 'play' || !g || st.tr >= HB.T || st.rest.a < 0.6) return;
    const sh = hoopShotOf(gs.pts, HB.DH);
    if (!sh) return;
    st.lastIn = sh;
    const tr = (now() - st.t0) / 1000,
      hx = hbHX(g, tr),
      f = hbAim(sh, st.rest.x, hx),
      shot = { t: Math.round(tr * 1000), ...f };
    st.shots.push(shot);
    const b = hbBall(shot, shot.t / 1000, me);
    st.balls.push(b);
    st.rest = { x: this.spawnX(g), a: 0, at: st.clock + HB.spawn };
    navigator.vibrate(8);
  },
  save(g, st, force) {
    if (!g || st.ph !== 'play') return;
    if (!force && st.clock - st.lastSave < 2) return;
    st.lastSave = st.clock;
    upd(g, { live: { [me]: { r: st.rnd, t0: st.t0, s: st.score, sh: st.shots } } });
  },
  sync(cv, g) {
    if (cv.stMe !== me || cv.st.gid !== g.id) {
      this.init(cv, g);
      return;
    }
    this.plan(cv, g);
  },
  step(cv, dt) {
    const st = cv.st,
      g = cur();
    if (!g || g.type !== 'hoops' || !g.hv) return;
    st.clock += dt;
    st.net += dt;
    st.rimK += dt;
    if (st.sentT != null) st.sentT += dt;
    if (st.ph === 'result') st.resT += dt;
    const runBalls = (list, tNow, onMake) => {
      for (const b of list) {
        const target = tNow - b.t0;
        let n = 0;
        while (b.t < target - 1e-9 && n < 60) {
          const ev = hbStep(b, 1 / 240, hbHX(g, b.t0 + b.t));
          if (ev === 'make') {
            st.net = 0;
            onMake && onMake(b);
            if (!b.snd) {
              b.snd = 1;
              setTimeout(() => {
                gnFx('swish');
              }, 70);
              navigator.vibrate(14);
            }
          } else if (ev === 'rim') {
            st.rimK = 0;
            if (!b.rimS || b.t - b.rimS > 0.15) {
              b.rimS = b.t;
              gnFx('clank', { vol: 0.6 });
            }
          }
          n++;
        }
      }
    };
    if (st.ph === 'play' || st.ph === 'end') {
      st.tr = (now() - st.t0) / 1000;
      runBalls(st.balls, Math.min(st.tr, HB.T + 4), b => {
        st.score++;
        b.sh.m = 1;
        wkMake(st, b);
        navigator.vibrate([6, 20, 6]);
      });
      wkMiss(st);
      st.balls = st.balls.filter(b => b.a > 0);
      if (st.rest.a < 1 && st.clock >= st.rest.at) st.rest.a = Math.min(1, (st.clock - st.rest.at) / HB.fade);
      if (st.ph === 'play') {
        this.save(g, st, false);
        if (st.tr >= HB.T) {
          st.ph = 'end';
          st.gest = null;
        }
      }
      if (st.ph === 'end' && (st.balls.every(b => b.dec) || st.tr > HB.T + 3.2)) this.finish(cv, g);
    } else if (st.balls.length && st.t0) {
      runBalls(st.balls, Math.min((now() - st.t0) / 1000, HB.T + 6));
      st.balls = st.balls.filter(b => b.a > 0 && b.t < 4);
    }
    if (st.ph === 'replay' && st.rp) {
      const rp = st.rp;
      rp.t += dt;
      for (const p of P) {
        const q = rp.q[p];
        while (rp.i[p] < q.length && q[rp.i[p]].t / 1000 <= rp.t) {
          const sh = q[rp.i[p]];
          rp.balls.push(hbBall(sh, sh.t / 1000, p));
          rp.i[p]++;
          const nx = q[rp.i[p]];
          rp.rest[p] = { x: nx ? 50 + nx.x : rp.rest[p].x, a: nx ? 0 : 0, at: rp.t + HB.spawn, last: !nx };
        }
        const r = rp.rest[p];
        if (r.a < 1 && !r.last && rp.t >= r.at) r.a = Math.min(1, (rp.t - r.at) / HB.fade);
      }
      runBalls(rp.balls, rp.t, b => {
        rp.mk[b.who]++;
      });
      rp.balls = rp.balls.filter(b => b.a > 0);
      if (rp.t >= rp.end) this.endReplay(cv, g);
    } else if (st.ph === 'sent' && st.sentT > 1.6 && st.after) {
      const a = st.after;
      st.after = null;
      if (a === 'replay') this.startReplay(cv, g, hbBoth(g) - 1);
      else {
        st.ph = 'idle';
        this.plan(cv, g);
      }
    }
    /* settle re-fit for the app sheet */
    st.fitT = (st.fitT || 0) + dt;
    if (st.fitT > 0.5 && !st.gest) {
      st.fitT = 0;
      const vh = window.innerHeight,
        host = cv.canvas.parentNode;
      if (host && (st.vh !== vh || st.vw !== host.clientWidth)) {
        st.vh = vh;
        st.vw = host.clientWidth;
        hbFit(g);
      }
    }
  },
  async finish(cv, g) {
    const st = cv.st;
    if (st.ph !== 'end') return;
    st.ph = 'sent';
    st.sentT = 0;
    st.balls = st.balls.filter(b => b.a > 0);
    const mine = (hbR(g)[me] || []).slice();
    if (mine.length > st.rnd) {
      st.after = 'plan';
      return;
    }
    mine.push({ s: st.score, sh: st.shots.map(s => ({ t: s.t, x: s.x, a: s.a, d: s.d, T: s.T })) });
    const R2 = { ...hbR(g), [me]: mine },
      patch = { r: { [me]: mine }, live: { [me]: null } },
      nr = g.nr || HB.NR,
      bothNow = Math.min(R2.p1.length, R2.p2.length);
    if (R2.p1.length >= nr && R2.p2.length >= nr) {
      const a = hbTot({ r: R2 }, 'p1'),
        b = hbTot({ r: R2 }, 'p2');
      patch.status = 'done';
      patch.winner = a === b ? 'tie' : a > b ? 'p1' : 'p2';
    }
    st.after = bothNow > hbBoth(g) ? 'replay' : 'plan';
    await upd(g, patch);
  },
  busy() {
    const cv = CV.cur;
    if (!cv || !cv.st) return false;
    const st = cv.st;
    return (
      st.ph === 'play' ||
      st.ph === 'end' ||
      st.ph === 'replay' ||
      (st.ph === 'sent' && (st.sentT == null || st.sentT < 1.7 || !!st.after))
    );
  },
  /* drawing */
  draw(cv, c0) {
    const st = cv.st,
      g = cur();
    if (!g || g.type !== 'hoops' || !g.hv) return;
    const H = this.H,
      L = hbLay(H),
      c = c0,
      dw = Math.round(100 * cv.s * cv.dpr),
      opp = other(me);
    if (!st.bg || st.bgW !== dw || st.bgH !== H) {
      st.bgW = dw;
      st.bgH = H;
      st.bg = hbBg(Math.round((L.xR - L.xL) * L.k * cv.s * cv.dpr), Math.round(H * cv.s * cv.dpr), L.xL, L.xR, L.HD);
      st.hoopL = hbHoopLayer(Math.round(52 * L.k * cv.s * cv.dpr), Math.round((L.HD - 26) * L.k * cv.s * cv.dpr), L.HD);
      st.rimL = null;
      st.hudL = null;
    }
    const pxk = L.k * cv.s * cv.dpr;
    if (!st.rimL) {
      st.rimL = [];
      for (let i = 0; i <= 5; i++)
        st.rimL.push([
          hbRimLayer(Math.round(26 * pxk), Math.round(25 * pxk), i / 5, false),
          hbRimLayer(Math.round(26 * pxk), Math.round(25 * pxk), i / 5, true),
        ]);
    }
    const unk = hbDone(g, opp) === 0 && !hbLive(g, opp) && g.status === 'active',
      hudKey = [me, nameOf('p1'), nameOf('p2'), dw, unk, (window.C3D || {}).ver].join('|'); /* faces, not letters */
    if (!st.hudL || st.hudKey !== hudKey) {
      st.hudKey = hudKey;
      st.hudL = hbHudLayer(Math.round(100 * pxk), Math.round(24 * pxk), unk);
    }
    c.save();
    c.translate(L.ox, 0);
    c.scale(L.k, L.k);
    c.drawImage(st.bg, L.xL, 0, L.xR - L.xL, L.HD);
    const rp = st.ph === 'replay' ? st.rp : null,
      tNow = rp ? rp.t : st.ph === 'play' || st.ph === 'end' ? st.tr || 0 : 0,
      hx = hbHX(g, Math.max(0, tNow)),
      dx = hx * hbS(HB.Dr);
    const balls = rp ? rp.balls : st.balls;
    /* shadows on the floor */
    const shadow = (X, Y, D, a) => {
      const [x, , s] = hbP(X, 0, D),
        yf = HB.y0 + (HB.c - hbFloor(D)) * s,
        hh = Math.max(0, Y - HB.R - hbFloor(D)),
        k = Math.max(0, 1 - hh / 200);
      if (a <= 0) return;
      const rest = hh < 1,
        r = HB.R * s * (rest ? 1.3 : 0.4 + 0.6 * k);
      c.globalAlpha = Math.min(1, (rest ? 1.35 : (0.55 + 0.4 * k) * (0.5 + 0.5 * s)) * a);
      c.drawImage(
        rest ? hbShadowSprite() : hbShadowSprite(1),
        x - 1.5 * s * k - r * 1.25,
        yf - r * 0.3,
        r * 2.5,
        r * 0.95,
      );
      c.globalAlpha = 1;
    };
    for (const b of balls) shadow(b.X, b.Y, b.D, b.a);
    c.drawImage(st.hoopL, 24 + dx, 26, 52, L.HD - 26);
    /* scoreboard */
    c.drawImage(st.hudL, 0, 0, 100, 24);
    const myPrev = rp
        ? hbTot(g, me, rp.j)
        : hbTot(g, me, st.ph === 'play' || st.ph === 'end' || st.ph === 'card' ? st.rnd : 99),
      opPrev = rp ? hbTot(g, opp, rp.j) : hbTot(g, opp, hbBoth(g));
    const myS = rp ? myPrev + rp.mk[me] : st.ph === 'play' || st.ph === 'end' ? myPrev + st.score : myPrev,
      opS = rp ? opPrev + rp.mk[opp] : opPrev;
    const tl = rp
      ? Math.max(0, Math.floor(HB.T - Math.max(0, rp.t)))
      : st.ph === 'play'
        ? Math.max(0, Math.floor(HB.T - (st.tr || 0)))
        : 0;
    const opWait = !rp && (st.ph === 'play' || st.ph === 'end' || st.ph === 'card') && opS === 0;
    wk86Hud(c, g, st, {
      my: myS,
      op: opS,
      opp,
      wait: opWait,
      hid: hbDone(g, opp) > hbDone(g, me),
      tl: st.ph === 'card' || st.ph === 'idle' ? HB.T : tl,
      live: !!rp || st.ph === 'play' || st.ph === 'end' || st.ph === 'card',
      rd: Math.min(g.nr || HB.NR, (rp ? rp.j : st.rnd) + 1),
    });
    /* balls, hoop layers in depth order */
    const ph = Math.min(1, st.net / 0.42),
      nk = ph < 1 ? Math.sin(ph * Math.PI) : 0,
      ru = Math.min(1, st.rimK / 0.3),
      shake = ru < 1 ? Math.sin(ru * Math.PI * 2) * (1 - ru) * 0.35 : 0,
      RL = st.rimL[Math.round(nk * 5)];
    const drawB = b => {
      const [x, y, s] = hbP(b.X, b.Y, b.D);
      if (!rp) wkTrail(c, b, x, y, HB.R * s);
      hbDrawBall(c, x, y, HB.R * s, b.rot, b.a);
    };
    const behindBoard = b => b.D > HB.Db,
      inHoop = b => !behindBoard(b) && b.D > HB.Dr - HB.rho - HB.R && b.Y < HB.Yr + HB.R * 1.1 && b.Y > HB.Yr - 60;
    balls.filter(behindBoard).forEach(drawB);
    c.drawImage(RL[0], 37 + dx, 47 + shake, 26, 25);
    balls.filter(inHoop).forEach(drawB);
    c.drawImage(RL[1], 37 + dx, 47 + shake, 26, 25);
    balls
      .filter(b => !behindBoard(b) && !inHoop(b))
      .sort((a, b) => b.D - a.D)
      .forEach(drawB);
    /* the next ball(s) on the floor */
    const restBall = (x, a, rot) => {
      if (a <= 0) return;
      shadow(x - 50, HB.R, 0, a);
      hbDrawBall(c, x, HB.restY - 2 * (1 - a), HB.R, rot || 0, a);
    };
    if (rp) {
      for (const p of P) {
        const r = rp.rest[p];
        if (!r.last) restBall(r.x, r.a, p === 'p1' ? 0.3 : 1.9);
      }
    } else if (st.ph === 'play') restBall(st.rest.x, st.rest.a, 0.3);
    else if (st.ph === 'idle' || st.ph === 'wait' || st.ph === 'sent') restBall(st.rest.x, 1, 0.3);
    if (!rp) wkHoop(c, st, dx);
    if (rp) hbSkip(c);
    if (st.ph === 'card') hbCard(c, st.rnd + 1);
    c.restore();
    if (st.ph === 'sent') bwOverlay(c, H, { k: 'sent', t: st.sentT || 0 });
    else if (st.ph === 'wait') bwOverlay(c, H, { k: 'wait' });
    else if (st.ph === 'result')
      bwOverlay(c, H, { k: 'res', t: st.resT, w: g.winner === 'tie' ? 'tie' : g.winner === me ? 'win' : 'lose' });
  },
  test(a, d, T) {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g) return;
    const st = cv.st;
    if (st.ph !== 'play') return;
    const tr = (now() - st.t0) / 1000,
      shot = { t: Math.round(tr * 1000), x: Math.round((st.rest.x - 50) * 10) / 10, a, d, T: T || 1 };
    st.shots.push(shot);
    st.balls.push(hbBall(shot, shot.t / 1000, me));
    st.rest = { x: this.spawnX(g), a: 0, at: st.clock + HB.spawn };
  },
  dbg() {
    const cv = CV.cur;
    if (!cv) return null;
    const st = cv.st;
    return {
      ph: st.ph,
      rnd: st.rnd,
      score: st.score,
      shots: st.shots.length,
      balls: st.balls.length,
      tr: st.tr,
      rest: st.rest,
      H: this.H,
      s: cv.s,
      rp: st.rp ? { t: st.rp.t, mk: st.rp.mk, j: st.rp.j } : null,
      last: st.lastIn || null,
      lastShot: st.shots[st.shots.length - 1] || null,
    };
  },
};
G.hoops = {
  title: 'Hoops',
  blurb: 'Two rounds of 45 seconds. Sink as many as you can.',
  get cv() {
    const g = cur();
    return g && g.type === 'hoops' && !g.hv ? HOOPS1.cv : HB_CV;
  },
  modal() {
    ui.opt.hoops = ui.opt.hoops || { mode: 'normal' };
    return `<h2>New Hoops</h2><p class="sub">Two rounds each of 45 seconds. Swipe the ball up into the hoop. Every basket is 1 point; the higher total wins.</p><div class="field"><span class="lbl">Game mode</span>${optChips(
      'hoops',
      'mode',
      [
        ['normal', 'Normal'],
        ['moving', 'Moving'],
      ],
      ui.opt.hoops.mode,
    )}</div>${startRow('hoops')}`;
  },
  async start() {
    const o = ui.opt.hoops || { mode: 'normal' };
    await create(
      base('hoops', {
        hv: 2,
        mode: o.mode === 'moving' ? 'moving' : 'normal',
        nr: HB.NR,
        r: { p1: [], p2: [] },
        live: { p1: null, p2: null },
      }),
    );
  },
  myMove: g => (g.hv ? hbCan(g, me) : HOOPS1.myMove(g)),
  busy: g => (g && g.hv ? HB_CV.busy() : false),
  sub(g) {
    if (!g.hv) return HOOPS1.sub(g);
    const o = other(me),
      a = hbTot(g, me),
      b = hbTot(g, o, hbBoth(g)),
      k = hbDone(g, me);
    if (g.status === 'done') return `${a} to ${hbTot(g, o)}`;
    if (hbCan(g, me)) return k ? `Round ${k + 1} is yours · ${a} to ${b}` : 'Your round is waiting';
    return `${nameOf(o)} is shooting · ${a} to ${b}`;
  },
  view(g) {
    if (!g.hv) return HOOPS1.view(g);
    return `<div class="cpstage hbstage"><div class="cvwrap hpwrap hbwrap" id="cv-host"></div><button class="cpmenu hbmenu" data-act="hoops-menu" aria-label="Menu"><i></i></button>${g.status === 'done' ? `<div class="cpdone hbdone">${doneRow(g)}</div>` : ''}</div>`;
  },
  after(g) {
    if (!g.hv) {
      HOOPS1.after(g);
      return;
    }
    hbFit(g);
    requestAnimationFrame(() => {
      const g2 = cur();
      if (g2 && g2.type === 'hoops' && g2.hv) hbFit(g2);
    });
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'hoops' && g2.hv) hbFit(g2);
    }, 450);
    /* a round left open past its time (phone closed) is closed out with what was saved, by either phone */
    if (g.status !== 'active') return;
    const nr = g.nr || HB.NR;
    for (const p of P) {
      const lv = hbLive(g, p);
      if (!lv || lv.r !== hbDone(g, p)) continue;
      if ((now() - lv.t0) / 1000 < HB.T + (p === me ? 4 : 12)) continue;
      if (p === me && CV.cur && CV.cur.st && (CV.cur.st.ph === 'play' || CV.cur.st.ph === 'end')) continue;
      const mine = (hbR(g)[p] || []).concat([{ s: lv.s || 0, sh: lv.sh || [] }]),
        R2 = { ...hbR(g), [p]: mine },
        patch = { r: { [p]: mine }, live: { [p]: null } };
      if (R2.p1.length >= nr && R2.p2.length >= nr) {
        const a = hbTot({ r: R2 }, 'p1'),
          b = hbTot({ r: R2 }, 'p2');
        patch.status = 'done';
        patch.winner = a === b ? 'tie' : a > b ? 'p1' : 'p2';
      }
      clearTimeout(ui.hbAfterT);
      ui.hbAfterT = setTimeout(() => {
        const gg = cur();
        if (gg && gg.id === g.id && hbLive(gg, p) && hbLive(gg, p).r === hbDone(gg, p)) upd(gg, patch);
      }, 60);
      return;
    }
  },
  async act(a, t, g) {
    if (a === 'hoops-start' || a === 'hoops-again') return this.start();
    if (a === 'hoops-go' && g && !g.hv) return HOOPS1.act(a, t, g);
    if (a === 'hoops-begin' && g && g.hv) {
      const cv = CV.cur;
      if (!cv || !cv.st || cv.st.ph !== 'card' || !hbCan(g, me)) return;
      const st = cv.st;
      st.ph = 'play';
      st.t0 = now();
      st.tr = 0;
      st.rnd = hbDone(g, me);
      st.score = 0;
      st.shots = [];
      st.balls = [];
      st.rest = { x: st.rest.x, a: 0, at: st.clock };
      st.lastSave = st.clock;
      if (!G.hoops.saveHook) {
        G.hoops.saveHook = true;
        const fl = () => {
          const c2 = CV.cur,
            gg = cur();
          if (c2 && gg && gg.type === 'hoops' && gg.hv && c2.st && c2.st.ph === 'play') HB_CV.save(gg, c2.st, true);
        };
        addEventListener('pagehide', fl);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) fl();
        });
      }
      await upd(g, { live: { [me]: { r: st.rnd, t0: st.t0, s: 0, sh: [] } } });
      return;
    }
    if (a === 'hoops-menux') {
      document.querySelectorAll('.cpdim,.hbsheet').forEach(e => e.remove());
      return;
    }
    if (a === 'hoops-menu' && g) {
      const v = $('#view');
      if (!v || v.querySelector('.hbsheet')) return;
      const o = other(me),
        R = hbR(g),
        row = p =>
          `<tr class="${p}"><th>${nm(p)}</th>${[0, 1].map(i => `<td>${(R[p] || [])[i] && (i < hbBoth(g) || p === me) ? R[p][i].s : '–'}</td>`).join('')}<td><b>${hbTot(g, p, p === me ? 99 : hbBoth(g))}</b></td></tr>`;
      v.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="hoops-menux"></div><div class="gp-sheet hbsheet"><h3>Hoops${g.mode === 'moving' ? ' · Moving' : ''}</h3><p class="sub">Swipe the ball up at the hoop. You get 45 seconds a round and every basket is 1 point. Two rounds each; the higher total wins.</p>
        <div class="scard"><table><tr><th></th><th>R1</th><th>R2</th><th>Tot</th></tr>${row(me)}${row(o)}</table></div><button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(o))}</button>` : ''}<button class="btn ghost" data-act="hoops-menux">Close</button></div>`,
      );
      return;
    }
  },
};
