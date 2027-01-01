/*
 * Design box 100 x 185, top anchored; taller screens show more floor, shorter ones scale the whole
 * scene down. Ball world: X lateral, Y height, D depth (world units = screen units at the ball).
 * s=1/(1+D/ZU); x=50+X*s; y=y0+(c-Y)*s (fitted to GP's throw, residual ~1 unit). Game: 2 rounds of 45
 * s each, +1 a basket, total wins. Normal or Moving hoop. After both play a round, both rounds replay
 * together (dimmed, skip button).
 */
const HOOP_VIEW = {
  T: 45,
  NR: 2,
  OVERTIME: 15, // seconds, when both have the same total after the last round (three times at most)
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
const hoopScaleAt = D => 1 / (1 + D / HOOP_VIEW.ZU);
const hoopPoint = (X, Y, D) => {
  const s = hoopScaleAt(D);
  return [50 + X * s, HOOP_VIEW.y0 + (HOOP_VIEW.c - Y) * s, s];
};
const hoopFloor = D => HOOP_VIEW.hg * Math.max(0, Math.min(1.35, D / HOOP_VIEW.Dr));
/*
 * still for 6 s, eases in, crosses in 4 s, a bit quicker (3.25 s) for the last 11 s. Phase = integral
 * of a ramped frequency, so no jumps.
 */
const hoopPhase = t => {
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
const hoopX = (game, t) =>
  game && game.mode === 'moving' ? 40 * Math.sin(2 * Math.PI * hoopPhase(Math.max(0, t))) : 0;
const hoopResults = game => (game && game.r) || { p1: [], p2: [] };
const hoopRoundsDone = (game, p) => (hoopResults(game)[p] || []).length;
const hoopRoundsBoth = game => Math.min(hoopRoundsDone(game, 'p1'), hoopRoundsDone(game, 'p2'));
const hoopTotal = (game, p, n) =>
  (hoopResults(game)[p] || []).slice(0, n == null ? 99 : n).reduce((a, r) => a + ((r && r.s) || 0), 0);
const liveHoopShot = (game, p) => ((game && game.live) || {})[p] || null;
/* seconds in a round, the first round is 0 */
const hbLength = round => (round < HOOP_VIEW.NR ? HOOP_VIEW.T : HOOP_VIEW.OVERTIME);
/* what a finished round changes: another one, an overtime when both are level, or the winner */
function hbAfterRound(game, rounds) {
  const played = game.nr || HOOP_VIEW.NR;
  if (rounds.p1.length < played || rounds.p2.length < played) return {};
  const a = hoopTotal({ r: rounds }, 'p1'),
    b = hoopTotal({ r: rounds }, 'p2');
  if (a === b && played < HOOP_VIEW.NR + 3) return { nr: played + 1 };
  return { status: 'done', winner: a === b ? 'tie' : a > b ? 'p1' : 'p2' };
}
function canShootHoops(game, p) {
  if (!game || game.status !== 'active') return false;
  const a = hoopRoundsDone(game, p),
    b = hoopRoundsDone(game, other(p));
  if (a >= (game.nr || HOOP_VIEW.NR)) return false;
  return p === game.by ? a <= b : a < b;
}
const hoopSeenKey = (game, p) => 'gn-hoops2-seen-' + game.id + '-' + p;
const hoopSeen = (game, p) => {
  try {
    const v = Saved.get(hoopSeenKey(game, p));
    return v == null ? null : +v;
  } catch (_) {
    return null;
  }
};
const hoopSeenSet = (game, p, n) => {
  attempt(() => Saved.set(hoopSeenKey(game, p), String(n)));
};
/* deterministic shot -> ball. x0 spawn X, a target X at the rim plane, d target depth, T time to the rim plane */
function hoopBall(shot, startTime, who) {
  const T = shot.T || 1,
    vx = (shot.a - shot.x) / T,
    vd = shot.d / T,
    vy = (HOOP_VIEW.Yr - HOOP_VIEW.R + (HOOP_VIEW.G * T * T) / 2) / T;
  let sd = (Math.abs(Math.round(shot.x * 7 + shot.a * 13 + shot.d * 3 + (shot.t || 0))) % 2147483646) + 1;
  return {
    X: shot.x,
    Y: HOOP_VIEW.R,
    D: 0,
    vx,
    vy,
    vd,
    pY: HOOP_VIEW.R,
    t: 0,
    t0: startTime,
    who,
    made: false,
    dec: false,
    contact: false,
    bounces: 0,
    a: 1,
    rot: (sd % 628) / 100,
    spin: -9,
    rnd: () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    sh: shot,
  };
}
/* one fixed 1/240 s step. hx = hoop X now. returns 'make' on the step the ball drops through */
function hoopStep(ball, dt, hx) {
  let event = null;
  const g = ball.made ? HOOP_VIEW.G2 : ball.contact ? 1500 : HOOP_VIEW.G;
  ball.pY = ball.Y;
  ball.vy -= g * dt;
  ball.X += ball.vx * dt;
  ball.Y += ball.vy * dt;
  ball.D += ball.vd * dt;
  ball.t += dt;
  ball.rot += ball.spin * dt;
  /* rim: torus around (hx,Yr,Dr) */
  const qx = ball.X - hx,
    qd = ball.D - HOOP_VIEW.Dr,
    distance = Math.hypot(qx, qd) || 1e-6,
    cx = hx + (HOOP_VIEW.rho * qx) / distance,
    cd = HOOP_VIEW.Dr + (HOOP_VIEW.rho * qd) / distance,
    dx = ball.X - cx,
    dy = ball.Y - HOOP_VIEW.Yr,
    dd = ball.D - cd,
    dist = Math.hypot(dx, dy, dd),
    m = HOOP_VIEW.R + HOOP_VIEW.tau;
  if (dist < m && dist > 0) {
    const nx = dx / dist,
      ny = dy / dist,
      nd = dd / dist;
    ball.X = cx + nx * m;
    ball.Y = HOOP_VIEW.Yr + ny * m;
    ball.D = cd + nd * m;
    const vn = ball.vx * nx + ball.vy * ny + ball.vd * nd;
    if (vn < 0) {
      const k = 1.85 * vn;
      ball.vx -= k * nx;
      ball.vy -= k * ny;
      ball.vd -= k * nd;
      ball.vx *= 0.98;
      ball.vd *= 0.98;
      if (!ball.made) event = 'rim';
    }
    ball.contact = true;
    ball.spin = ball.vx > 0 ? 7 : -7;
  }
  /* backboard front face */
  if (
    ball.D + HOOP_VIEW.R > HOOP_VIEW.Db &&
    ball.D < HOOP_VIEW.Db + 6 &&
    ball.vd > 0 &&
    Math.abs(ball.X - hx) < HOOP_VIEW.bHW &&
    ball.Y < HOOP_VIEW.bTop + HOOP_VIEW.R * 0.5 &&
    ball.Y > HOOP_VIEW.bBot - HOOP_VIEW.R * 0.5
  ) {
    ball.D = HOOP_VIEW.Db - HOOP_VIEW.R;
    ball.vd *= -0.75;
    ball.vx *= 0.9;
    ball.vy *= 0.92;
    ball.contact = true;
    event = event || 'board';
  }
  /* through the hoop */
  if (
    !ball.made &&
    ball.pY >= HOOP_VIEW.Yr &&
    ball.Y < HOOP_VIEW.Yr &&
    ball.vy < 0 &&
    Math.hypot(ball.X - hx, ball.D - HOOP_VIEW.Dr) < HOOP_VIEW.rho
  ) {
    ball.made = true;
    ball.dec = true;
    event = 'make';
  }
  if (ball.made && ball.Y > HOOP_VIEW.Yr - 40 && ball.Y < HOOP_VIEW.Yr + 2) {
    const k = Math.min(1, dt * 24);
    ball.X += (hx - ball.X) * k;
    ball.D += (HOOP_VIEW.Dr - ball.D) * k;
    ball.vx *= 1 - k;
    ball.vd *= 1 - k;
    if (ball.vy > -170) ball.vy = -170;
    ball.vy *= 1 - dt * 12;
  }
  if (ball.made && !ball.out && ball.Y <= HOOP_VIEW.Yr - 30) {
    ball.out = 1;
    const sg = ball.rnd() < 0.5 ? -1 : 1;
    ball.vx = sg * (90 + ball.rnd() * 60);
    ball.vd = -(5 + ball.rnd() * 25);
  }
  /* floor (dips with depth to match the backdrop) and the wall */
  const hf = hoopFloor(ball.D);
  if (ball.Y - HOOP_VIEW.R < hf) {
    ball.Y = hf + HOOP_VIEW.R;
    if (ball.vy < 0) {
      ball.vy = -ball.vy * (ball.made ? 0.68 : 0.55);
      ball.vx *= 0.88;
      ball.vd *= 0.8;
      ball.bounces++;
      if (ball.bounces === 1 && !ball.made) {
        ball.vd = -(25 + ball.rnd() * 55);
        ball.vx += (ball.rnd() - 0.5) * 70;
      }
      if (ball.vy < 70) ball.vy = 0;
    }
    ball.dec = true;
  }
  if (ball.D > HOOP_VIEW.Db + 14) {
    ball.D = HOOP_VIEW.Db + 14;
    ball.vd = -Math.abs(ball.vd) * 0.4;
  }
  if (ball.D < -8 && ball.vd < 0) {
    ball.vd *= -0.3;
  }
  if (
    !ball.dec &&
    ((ball.contact && ball.Y < HOOP_VIEW.Yr - HOOP_VIEW.R * 1.6 && ball.vy < 0) ||
      ball.t > 2.6 ||
      (ball.vy < 0 && ball.Y < HOOP_VIEW.Yr - 60))
  )
    ball.dec = true;
  if (ball.dec && (ball.bounces >= (ball.made ? 4 : 2) || ball.t > (ball.made ? 3.4 : 2.6)) && ball.a > 0)
    ball.a = Math.max(0, ball.a - dt / 0.35);
  return event;
}
/* swipe -> shot fields. pts in design units. bx = resting ball screen x */
function hoopAim(hoopShot, bx, hxNow) {
  const sr = hoopScaleAt(HOOP_VIEW.Dr),
    xa = bx + Math.tan(hoopShot.ang) * (HOOP_VIEW.restY - HOOP_VIEW.rimY),
    Xa = (xa - 50) / sr,
    Xt = hxNow + (Xa - hxNow) * 0.75,
    p = hoopShot.p;
  const e = p - 1,
    ee = Math.sign(e) * Math.max(0, Math.abs(e) - 0.1),
    d = Math.max(HOOP_VIEW.Dr - 75, Math.min(HOOP_VIEW.Db - HOOP_VIEW.R + 2, HOOP_VIEW.Dr + ee * 75)),
    T = Math.max(0.9, Math.min(1.1, 1 + (p - 1) * 0.08));
  return {
    x: Math.round((bx - 50) * 10) / 10,
    a: Math.round(Xt * 10) / 10,
    d: Math.round(d * 10) / 10,
    T: Math.round(T * 1000) / 1000,
  };
}
/* art (design units) */

function backboardPath(ctx, i) {
  const L = 29.1 + i,
    R = 70.9 - i,
    T = 32.1 + i,
    B = 58.9 - i,
    k = i * 0.7;
  ctx.beginPath();
  ctx.moveTo(L, 39.2);
  ctx.quadraticCurveTo(L, T, 35.4 + k * 0.2, T);
  ctx.lineTo(42.6 + k, T);
  ctx.bezierCurveTo(44.2 + k, T, 44.6 + k, 34.5 - i * 0.2, 46.6 + k, 34.5 - i * 0.2);
  ctx.lineTo(53.4 - k, 34.5 - i * 0.2);
  ctx.bezierCurveTo(55.4 - k, 34.5 - i * 0.2, 55.8 - k, T, 57.4 - k, T);
  ctx.lineTo(64.6 - k * 0.2, T);
  ctx.quadraticCurveTo(R, T, R, 39.2);
  ctx.lineTo(R, 53.9);
  ctx.quadraticCurveTo(R, 54.6, R - 0.8, 55.1);
  ctx.lineTo(60.4 - k * 0.4, B);
  ctx.lineTo(39.6 + k * 0.4, B);
  ctx.lineTo(L + 0.8, 55.1);
  ctx.quadraticCurveTo(L, 54.6, L, 53.9);
  ctx.closePath();
}
/* pole + board + its floor reflection, in design units, x 24..76, y 26..HD */
function paintRimAndBoard(wp, hp, HD) {
  const k = wp / 52,
    canvas = document.createElement('canvas');
  canvas.width = Math.max(1, wp);
  canvas.height = Math.max(1, hp);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(k, k);
  ctx.translate(-24, -26);
  /* pole reflection on the glossy floor */
  let gradient = ctx.createLinearGradient(0, 122.5, 0, 136);
  gradient.addColorStop(0, 'rgba(255,240,236,.42)');
  gradient.addColorStop(0.4, 'rgba(255,236,230,.16)');
  gradient.addColorStop(1, 'rgba(255,236,230,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(48.6, 122.6, 2.7, 13.4);

  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.beginPath();
  ctx.ellipse(50.1, 122.7, 2.6, 0.55, 0, 0, 7);
  ctx.fill();
  /* pole */
  gradient = ctx.createLinearGradient(48.3, 0, 51.6, 0);
  gradient.addColorStop(0, '#B4B7B4');
  gradient.addColorStop(0.35, '#F6F7F3');
  gradient.addColorStop(0.7, '#E2E4E0');
  gradient.addColorStop(1, '#9DA19D');
  ctx.fillStyle = gradient;
  ctx.fillRect(48.35, 57, 3.2, 65.7);
  gradient = ctx.createLinearGradient(0, 57, 0, 72);
  gradient.addColorStop(0, 'rgba(0,0,0,.25)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(48.35, 57, 3.2, 15);
  /* board: drop shadow on the wall, edge thickness, face */
  ctx.save();
  ctx.translate(0.8, 0.45);
  backboardPath(ctx, 0);
  ctx.fillStyle = 'rgba(30,0,0,.2)';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(0.45, 0.08);
  backboardPath(ctx, 0);
  ctx.fillStyle = '#C4C0C5';
  ctx.fill();
  ctx.restore();
  backboardPath(ctx, 0);
  gradient = ctx.createLinearGradient(29, 32, 71, 59);
  gradient.addColorStop(0, '#FFFFFF');
  gradient.addColorStop(0.55, '#F8F5F8');
  gradient.addColorStop(1, '#ECE8EC');
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = '#A8141C';
  ctx.lineWidth = 0.34;
  backboardPath(ctx, 1.0);
  ctx.stroke();
  backboardPath(ctx, 1.75);
  ctx.stroke();
  ctx.strokeStyle = '#B3121A';
  ctx.lineWidth = 0.62;
  ctx.strokeRect(43.6, 40.1, 13, 13.6);
  /* rim bracket under the rim */
  gradient = ctx.createLinearGradient(0, 53, 0, 58.8);
  gradient.addColorStop(0, '#C0303A');
  gradient.addColorStop(1, '#7E1016');
  ctx.fillStyle = gradient;
  ctx.fillRect(47.9, 53.2, 4.7, 5.6);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.fillRect(47.9, 53.2, 4.7, 0.45);
  return canvas;
}
/* rim + net: back half (drawn behind a ball in the hoop) and front half; net stretched by a swish (ph 0..1) */
function hoopNetPoints(ph) {
  const rows = 5,
    pointCount = 14,
    out = [];
  for (let r = 0; r <= rows; r++) {
    const f = r / rows,
      rad = 9.25 * (1 - 0.46 * f) + (f > 0.8 ? (f - 0.8) * 3 : 0),
      rr = rad * (1 - ph * 0.12 * f),
      y = HOOP_VIEW.rimY + 0.35 + f * 14.6 * (1 + ph * 0.22),
      ry = HOOP_VIEW.rimRY * (1 - 0.55 * f);
    const row = [];
    for (let i = 0; i < pointCount; i++) {
      const th = (2 * Math.PI * (i + (r % 2) * 0.5)) / pointCount;
      row.push([50 + Math.cos(th) * rr, y + Math.sin(th) * ry, Math.sin(th)]);
    }
    out.push(row);
  }
  return out;
}
function hoopRimLayer(wp, hp, ph, front) {
  const k = wp / 26,
    canvas = document.createElement('canvas');
  canvas.width = Math.max(1, wp);
  canvas.height = Math.max(1, hp);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(k, k);
  ctx.translate(-37, -47);
  const P = hoopNetPoints(ph),
    pointCount = 14;
  const net = () => {
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? (front ? '#FAFAFA' : '#D9D6D8') : 'rgba(60,30,30,.28)';
      ctx.lineWidth = pass ? 0.34 : 0.42;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let r = 0; r < P.length - 1; r++)
        for (let i = 0; i < pointCount; i++) {
          const p = P[r][i],
            o = r % 2 ? 1 : 0;
          for (const q of [P[r + 1][(i + o) % pointCount], P[r + 1][(i + o - 1 + pointCount) % pointCount]]) {
            if (p[2] + q[2] > 0 !== front) continue;
            const ox = pass ? 0 : 0.15,
              oy = pass ? 0 : 0.2;
            ctx.moveTo(p[0] + ox, p[1] + oy);
            ctx.lineTo(q[0] + ox, q[1] + oy);
          }
        }
      ctx.stroke();
    }
  };
  const rim = () => {
    const a0 = front ? 0 : Math.PI,
      a1 = front ? Math.PI : 2 * Math.PI;
    ctx.lineCap = 'round';
    ctx.strokeStyle = front ? '#7C130C' : '#5E0E08';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.ellipse(50, HOOP_VIEW.rimY + 0.25, HOOP_VIEW.rimRX, HOOP_VIEW.rimRY, 0, a0, a1);
    ctx.stroke();
    ctx.strokeStyle = front ? '#B8231A' : '#8E1A12';
    ctx.lineWidth = 0.66;
    ctx.beginPath();
    ctx.ellipse(50, HOOP_VIEW.rimY, HOOP_VIEW.rimRX, HOOP_VIEW.rimRY, 0, a0, a1);
    ctx.stroke();
    if (front) {
      ctx.strokeStyle = 'rgba(255,170,150,.75)';
      ctx.lineWidth = 0.2;
      ctx.beginPath();
      ctx.ellipse(50, HOOP_VIEW.rimY - 0.22, HOOP_VIEW.rimRX * 0.99, HOOP_VIEW.rimRY, 0, 0.4, Math.PI - 0.4);
      ctx.stroke();
      ctx.fillStyle = '#E8E4E6';
      for (let i = 1; i < 14; i += 1) {
        const th = (Math.PI * i) / 14;
        ctx.fillRect(
          50 + Math.cos(th) * HOOP_VIEW.rimRX - 0.14,
          HOOP_VIEW.rimY + Math.sin(th) * HOOP_VIEW.rimRY + 0.32,
          0.28,
          0.36,
        );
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
  return canvas;
}
let hoopBallCache = null,
  hoopShadeCache = null,
  hoopShadowCache = null;
function paintBasketball() {
  if (hoopBallCache) return hoopBallCache;
  const size = 192,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, 7);
  ctx.clip();
  ctx.fillStyle = '#C94C08';
  ctx.fillRect(0, 0, size, size);
  let sd = 3;
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = random() < 0.55 ? 'rgba(100,28,0,.20)' : 'rgba(255,150,40,.16)';
    ctx.beginPath();
    ctx.arc(random() * size, random() * size, 0.5 + random() * 0.8, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = '#160903';
  ctx.lineWidth = size * 0.026;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, half * 0.78);
  ctx.bezierCurveTo(half * 0.6, half * 1.18, half * 1.4, half * 1.18, size + 4, half * 0.78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(half * 1.18, -4);
  ctx.bezierCurveTo(half * 0.82, half * 0.6, half * 0.82, half * 1.4, half * 1.18, size + 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-half * 0.42, half * 1.05, half * 1.0, -1.2, 1.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size + half * 0.55, half * 0.95, half * 1.0, Math.PI - 1.2, Math.PI + 1.2);
  ctx.stroke();
  hoopBallCache = canvas;
  return canvas;
}
function paintBasketballShade() {
  if (hoopShadeCache) return hoopShadeCache;
  const size = 192,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2;
  let gradient = ctx.createRadialGradient(half * 0.72, half * 0.62, half * 0.02, half, half, half);
  gradient.addColorStop(0, 'rgba(255,190,110,.5)');
  gradient.addColorStop(0.22, 'rgba(255,140,40,.14)');
  gradient.addColorStop(0.55, 'rgba(80,20,0,.08)');
  gradient.addColorStop(0.85, 'rgba(50,10,0,.45)');
  gradient.addColorStop(1, 'rgba(25,5,0,.75)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, 7);
  ctx.fill();
  hoopShadeCache = canvas;
  return canvas;
}
let hoopHardShadowCache = null;
function hoopShadowSprite(hard) {
  if (hard) {
    if (hoopHardShadowCache) return hoopHardShadowCache;
    const N = 96,
      canvas = document.createElement('canvas');
    canvas.width = canvas.height = N;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    const gradient = ctx.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    gradient.addColorStop(0, 'rgba(40,0,0,.85)');
    gradient.addColorStop(0.62, 'rgba(40,0,0,.72)');
    gradient.addColorStop(0.86, 'rgba(40,0,0,.25)');
    gradient.addColorStop(1, 'rgba(40,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, N, N);
    hoopHardShadowCache = canvas;
    return canvas;
  }
  if (hoopShadowCache) return hoopShadowCache;
  const size = 128,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0,0,0,.7)');
  gradient.addColorStop(0.6, 'rgba(0,0,0,.5)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  hoopShadowCache = canvas;
  return canvas;
}
function drawHoopBall(ctx, x, y, r, rot, a, seat) {
  if (a <= 0) return;
  ctx.save();
  if (a < 1) ctx.globalAlpha = a;
  ctx.translate(x, y);
  ctx.rotate(rot);
  const look = window.gameLook(seat, 'hoop');
  ctx.drawImage(look ? GameItems.hoopBall(look.d, look.col) : basketballSprite(), -r, -r, 2 * r, 2 * r);
  ctx.rotate(-rot);
  ctx.drawImage(basketballShade(), -r, -r, 2 * r, 2 * r);
  ctx.restore();
}
/* scoreboard: housing, labels, panels and avatars painted once; LED digits on top */

/* the round card */
const hbRoundName = round => (round < HOOP_VIEW.NR ? 'Round ' + (round + 1) : 'Overtime');
function hoopCard(ctx, round) {
  // brand card: white sheet, pink tag, pink Start
  ctx.fillStyle = 'rgba(42,45,58,.5)';
  ctx.fillRect(-60, -10, 220, 400);
  const F = (w, px) =>
    `${w} ${px}px Fredoka,-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`;
  ctx.fillStyle = 'rgba(40,10,40,.28)';
  roundedRect(ctx, 10, 71, 80, 50, 7);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  roundedRect(ctx, 10, 69, 80, 50, 7);
  ctx.fill();
  ctx.fillStyle = '#B81F63';
  roundedRect(ctx, 27, 63.6, 46, 13, 6.5);
  ctx.fill();
  ctx.fillStyle = '#E0317D';
  roundedRect(ctx, 27, 62.4, 46, 13, 6.5);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = F(700, 7.4);
  ctx.fillText(hbRoundName(round), 50, 69.3);
  ctx.fillStyle = '#2A2D3A';
  ctx.font = F(600, 5);
  ctx.fillText(
    round < HOOP_VIEW.NR ? '45 seconds. Sink them all!' : `All level! ${HOOP_VIEW.OVERTIME} more seconds.`,
    50,
    85.2,
  );
  ctx.fillStyle = '#5C6074';
  ctx.font = F(500, 3.7);
  ctx.fillText('Swipe up from the ball to shoot.', 50, 92);
  ctx.fillText('Three in a row and you catch fire.', 50, 97);
  const p = 1 + Math.sin(performance.now() / 260) * 0.018;
  ctx.save();
  ctx.translate(50, 109);
  ctx.scale(p, p);
  ctx.fillStyle = '#9C2560';
  roundedRect(ctx, -24, -4.6, 48, 11.4, 5.7);
  ctx.fill();
  ctx.fillStyle = '#C93A80';
  roundedRect(ctx, -24, -5.6, 48, 11.4, 5.7);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = F(700, 5.2);
  ctx.fillText('Start', 0, 0.3);
  ctx.restore();
}
/* baskets that feel good: a word at the rim, a streak that sets the ball on fire, sparks, last seconds */
function madeShot(state, b) {
  state.shotStreak = (state.shotStreak || 0) + 1;
  b.counted = 1;
  const shotStreak = state.shotStreak,
    shotWords = state.shotWords || (state.shotWords = []);
  shotWords.push({
    t: performance.now(),
    x: b.rimS ? 0 : 1,
    n: shotStreak,
    tx: shotStreak >= 3 ? (shotStreak === 3 ? 'On fire!' : shotStreak + ' in a row!') : b.rimS ? 'Good!' : 'Swish!',
  });
  if (shotWords.length > 1) shotWords.shift();
  if (shotStreak >= 3) {
    playEffect('note', { pitch: 1 + Math.min(12, shotStreak) * 0.07, vol: 0.8 });
  }
}
function missedShot(state) {
  for (const ball of state.balls)
    if (ball.dec && !ball.counted && !(ball.sh && ball.sh.m)) {
      ball.counted = 1;
      state.shotStreak = 0;
    }
}
function ballTrail(ctx, b, x, y, r) {
  const state = canvasGame.cur && canvasGame.cur.st;
  if (!state) return;
  if (b._fire == null) b._fire = (state.shotStreak || 0) >= 3 ? 1 : 0;
  if (!b._fire || b.a < 0.5) return;
  const Q = b._q || (b._q = []);
  Q.push([x, y, r]);
  if (Q.length > 10) Q.shift();
  if (b.dec || b.counted) {
    Q.shift();
    Q.shift();
  }
  ctx.save();
  Q.forEach((q, i) => {
    const k = i / Q.length;
    ctx.globalAlpha = 0.1 + k * 0.3;
    ctx.fillStyle = i % 3 === 0 ? '#FFD25E' : i % 3 === 1 ? '#FF9A3D' : '#FF5A3C';
    ctx.beginPath();
    ctx.arc(q[0] + Math.sin(i * 2.1 + performance.now() / 60) * q[2] * 0.22, q[1], q[2] * (0.35 + k * 0.72), 0, 7);
    ctx.fill();
  });
  ctx.restore();
}
/* a ring of light and paper bits out of the net */
function hoopBurst(ctx, x, y, e, hot, seed) {
  const col = hot ? ['#FFD25E', '#FF9A3D', '#FF5A3C'] : ['#FFFFFF', '#FF9CC4', '#F2559A'],
    out = 1 - Math.pow(1 - Math.min(1, e * 1.25), 3);
  ctx.save();
  if (e < 0.5) {
    ctx.globalAlpha = (1 - e * 2) * 0.8;
    ctx.strokeStyle = col[1];
    ctx.lineWidth = 1.6 * (1 - e * 2) + 0.2;
    ctx.beginPath();
    ctx.ellipse(x, y, 6 + out * 17, 3 + out * 8, 0, 0, 7);
    ctx.stroke();
  }
  ctx.globalAlpha = e > 0.6 ? Math.max(0, (1 - e) / 0.4) : 1;
  const many = hot ? 30 : 20;
  for (let i = 0; i < many; i++) {
    const a = (i / many) * 6.283 + seed,
      d = out * (11 + ((i * 7) % 5) * 3.4),
      s = (1.1 + (i % 3) * 0.35) * (1 - e * 0.45);
    ctx.save();
    ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75 + e * e * 17);
    ctx.rotate(a + e * 7);
    ctx.fillStyle = col[i % 3];
    ctx.fillRect(-s, -s * 0.55, s * 2, s * 1.1);
    ctx.restore();
  }
  ctx.restore();
}
/* the word above the backboard, on its own pink sign so it reads on any wall */
function hoopSign(ctx, text, x, y, size, hot, font) {
  const globalAlpha = ctx.globalAlpha;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.045);
  ctx.font = font(size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textWidth = ctx.measureText(text).width + size * 1.1,
    h = size * 1.5;
  ctx.globalAlpha = globalAlpha * 0.35;
  ctx.fillStyle = '#2A0C10';
  roundedRect(ctx, -textWidth / 2, -h / 2 + size * 0.17, textWidth, h, h * 0.4);
  ctx.fill();
  ctx.globalAlpha = globalAlpha;
  const gradient = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  gradient.addColorStop(0, hot ? '#FFA23D' : '#FF6FAE');
  gradient.addColorStop(1, hot ? '#F0452F' : '#E22F7C');
  ctx.fillStyle = gradient;
  roundedRect(ctx, -textWidth / 2, -h / 2, textWidth, h, h * 0.4);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = size * 0.11;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function drawShotWords(ctx, state, dx) {
  const now = performance.now(),
    F = px => `700 ${px}px Fredoka,-apple-system,sans-serif`;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const shotWord of state.shotWords || []) {
    const e = (now - shotWord.t) / 850;
    if (e > 1 || e < 0) continue;
    const X = 50 + dx,
      hot = shotWord.n >= 3,
      pop = e < 0.16 ? 0.6 + (e / 0.16) * 0.55 : 1.15 - Math.min(0.15, (e - 0.16) * 0.8);
    ctx.globalAlpha = e > 0.65 ? (1 - e) / 0.35 : 1;
    hoopBurst(ctx, X, 56, e, hot, shotWord.n);
    hoopSign(ctx, shotWord.tx, X, 27 - e * 4, pop * (hot ? 7.4 : 6.6), hot, F);
  }
  ctx.globalAlpha = 1;
  if (state.ph === 'play') {
    const l = hbLength(state.rnd) - (state.tr || 0);
    if (l <= 5 && l > 0) {
      const n = Math.ceil(l),
        f = n - l;
      ctx.globalAlpha = 0.85 * (1 - f * f);
      ctx.font = F(26 + f * 8);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(42,45,58,.8)';
      ctx.strokeText(String(n), 50, 100);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(String(n), 50, 100);
      if (state._wn !== n) {
        state._wn = n;
        playEffect('tick');
      }
    }
  }
  ctx.restore();
}
/* while both rounds are shown once more: what you see, and a button to go on */
function hoopSkip(ctx) {
  whiteSign(ctx, `You and ${nameOf(other(me))} together`, 50, 137, 3.2);
  ctx.fillStyle = 'rgba(60,20,45,.22)';
  ctx.beginPath();
  ctx.arc(50, 148.5, 5.4, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(50, 148, 5.1, 0, 7);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 0.55;
  ctx.strokeStyle = '#E0468F';
  ctx.stroke();
  ctx.fillStyle = '#C93A80';
  ctx.beginPath();
  ctx.moveTo(48.2, 145.7);
  ctx.lineTo(51.4, 148);
  ctx.lineTo(48.2, 150.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(51.7, 145.7, 0.85, 4.6);
}
/* layout scale: k<1 shrinks the 185-tall design to a short screen; ox centres it */
const hoopLayout = height => {
  const k = Math.min(1, height / HOOP_VIEW.DH),
    ox = 50 * (1 - k);
  return { k, ox, HD: height / k, xL: -ox / k, xR: 100 + ox / k };
};
function fitHoops(game) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = hoopCanvas;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.transform = '';
  host.style.marginBottom = '';
  const width = host.clientWidth || 340,
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const vh =
      Math.min(window.innerHeight || 0, window.visualViewport && visualViewport.height ? visualViewport.height : 1e9) ||
      600,
    avail = vh - host.getBoundingClientRect().top,
    H = Math.max(110, Math.min(240, Math.ceil((avail / width) * 100 * 4) / 4));
  const layout = hoopLayout(H),
    s = width / 100,
    element = document.querySelector('.hbmenu');
  if (element) {
    const d = Math.round(7.2 * layout.k * s);
    element.style.width = element.style.height = d + 'px';
    element.style.left = Math.round((layout.ox + 7.9 * layout.k - 3.6 * layout.k) * s) + 'px';
    element.style.top = Math.round((25.5 * layout.k - 3.6 * layout.k) * s) + 'px';
  }
  const cvw = canvasGame.cur && canvasGame.cur.canvas ? parseFloat(canvasGame.cur.canvas.style.width) || 0 : 0;
  if (Math.abs(H - spec.H) > 0.3 || (canvasGame.cur && Math.abs(cvw - host.clientWidth) > 0.5)) {
    spec.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (canvasGame.cur) {
      canvasGame.cur.st.bg = null;
      mountCanvas(game, spec);
    }
  }
}
/* Hoops: the TV's gym behind the hoop, white score cards with faces and names, brighter ball. */
const hoopWallPicture = { im: null, ok: false, x0: -25, w: 150, h: 240, src: 'gi/264d61826bfd6f.webp?v=1' };
function loadHudPicture() {
  if (!hoopWallPicture.im) {
    const image = (hoopWallPicture.im = new Image());
    image.onload = () => {
      hoopWallPicture.ok = true;
      attempt(() => {
        const current = canvasGame.cur;
        if (current && current.st && 'bgW' in current.st) current.st.bg = null;
      });
    };
    image.src = hoopWallPicture.src;
    void image.complete; // asked for, so it doesn't wait behind the menu's pictures (early/lazy-pictures.js)
  }
  return hoopWallPicture.ok ? hoopWallPicture.im : null;
}
const panelFont = (px, w) =>
  `${w || 700} ${px}px Fredoka,-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`;
function hoopRoomBackground(wp, hp, xL, xR, HD) {
  const k = wp / (xR - xL),
    canvas = document.createElement('canvas');
  canvas.width = Math.max(1, wp);
  canvas.height = Math.max(1, hp);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(k, k);
  ctx.translate(-xL, 0);
  const im = loadHudPicture();
  ctx.fillStyle = '#8E3324';
  ctx.fillRect(xL, 0, xR - xL, HOOP_VIEW.seam);
  ctx.fillStyle = '#C23A2C';
  ctx.fillRect(xL, HOOP_VIEW.seam, xR - xL, HD);
  if (im) {
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, hoopWallPicture.x0, 0, hoopWallPicture.w, hoopWallPicture.h);
  }
  return canvas;
}
/* the hoop's soft shadow on the wall and floor goes with the hoop, so it is right when the hoop moves too */
function rimAndBoardLayer(wp, hp, HD) {
  const src = paintRimAndBoard(wp, hp, HD);

  const canvas = document.createElement('canvas');
  canvas.width = src.width;
  canvas.height = src.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;
  const k = wp / 52;
  ctx.save();
  ctx.scale(k, k);
  ctx.translate(-24, -26);
  for (const [g, a] of [
    [3.2, 0.07],
    [2.2, 0.08],
    [1.2, 0.09],
    [0.3, 0.1],
  ]) {
    ctx.fillStyle = `rgba(40,4,8,${a})`;
    roundedRect(ctx, 30.4 - g, 36.5 - g, 39.2 + 2 * g, 24 + 2 * g, 4 + g);
    ctx.fill();
    ctx.fillRect(48.9 - g * 0.6, 60, 3 + g * 1.2, 58.6);
  }
  ctx.restore();
  ctx.drawImage(src, 0, 0);
  return canvas;
}
function basketballSprite() {
  if (hoopBallCache) return paintBasketball();
  const size = 192,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, 7);
  ctx.clip();
  ctx.fillStyle = '#F0782A';
  ctx.fillRect(0, 0, size, size);
  let sd = 3;
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = random() < 0.5 ? 'rgba(150,50,0,.13)' : 'rgba(255,190,110,.13)';
    ctx.beginPath();
    ctx.arc(random() * size, random() * size, 0.6 + random() * 0.8, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = '#3A1A10';
  ctx.lineWidth = size * 0.03;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, half * 0.78);
  ctx.bezierCurveTo(half * 0.6, half * 1.18, half * 1.4, half * 1.18, size + 4, half * 0.78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(half * 1.18, -4);
  ctx.bezierCurveTo(half * 0.82, half * 0.6, half * 0.82, half * 1.4, half * 1.18, size + 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-half * 0.42, half * 1.05, half, -1.2, 1.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size + half * 0.55, half * 0.95, half, Math.PI - 1.2, Math.PI + 1.2);
  ctx.stroke();
  hoopBallCache = canvas;
  return canvas;
}
function basketballShade() {
  if (hoopShadeCache) return paintBasketballShade();
  const size = 192,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const half = size / 2;
  let gradient = ctx.createRadialGradient(half * 0.68, half * 0.55, half * 0.02, half * 0.95, half * 0.9, half * 1.12);
  gradient.addColorStop(0, 'rgba(255,240,215,.62)');
  gradient.addColorStop(0.2, 'rgba(255,205,150,.2)');
  gradient.addColorStop(0.55, 'rgba(120,30,0,.03)');
  gradient.addColorStop(0.85, 'rgba(95,20,10,.34)');
  gradient.addColorStop(1, 'rgba(70,12,16,.6)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, 7);
  ctx.fill();
  hoopShadeCache = canvas;
  return canvas;
}
/* score cards */
function hoopHudLayer(wp, hp, unk) {
  const [cv, ctx] = makeLayer(wp, hp, 100);
  if (!ctx) return cv;
  const card = (seat, L) => {
    const x = L ? 3 : 65,
      fx = L ? 10 : 90;
    ctx.fillStyle = 'rgba(50,8,20,.28)';
    roundedRect(ctx, x, 4.2, 32, 15.4, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    roundedRect(ctx, x, 3, 32, 15.4, 5);
    ctx.fill();
    ctx.fillStyle = '#FFE3EE';
    ctx.beginPath();
    ctx.arc(fx, 10.7, 5.7, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(fx, 10.7, 5.5, 0, 7);
    ctx.clip();
    if (!CH.drawHead(ctx, seat, fx, 10.7, 5.3)) {
      ctx.fillStyle = PLAYER_COLORS[seat];
      ctx.font = panelFont(6);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        String(nameOf(seat))
          .replace(/^Bot (?=\S)/, '')
          .charAt(0)
          .toUpperCase(),
        fx,
        11.1,
      );
    }
    ctx.restore();
    ctx.strokeStyle = PLAYER_COLORS[seat];
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(fx, 10.7, 5.7, 0, 7);
    ctx.stroke();
    let f = 3.35;
    const n = seat === me ? 'You' : String(nameOf(seat)).replace(/^Bot (?=\S)/, '');
    ctx.font = panelFont(f, 600);
    const width = ctx.measureText(n).width;
    if (width > 16) {
      f *= 16 / width;
      ctx.font = panelFont(f, 600);
    }
    ctx.fillStyle = '#2A2D3A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n, L ? 25.4 : 74.6, 6.6);
  };
  card(me, true);
  card(other(me), false);
  ctx.fillStyle = 'rgba(50,8,20,.28)';
  roundedRect(ctx, 38, 4.2, 24, 15.4, 5);
  ctx.fill();
  ctx.fillStyle = '#E0317D';
  roundedRect(ctx, 38, 3, 24, 15.4, 5);
  ctx.fill();
  return cv;
}
function drawArcheryHud(ctx, game, state, options) {
  const now = performance.now();
  attempt(() => {
    const current = canvasGame.cur;
    if (current && current.canvas && window.arcadeGlow) window.arcadeGlow(current.canvas, now);
  });
  const num = (v, x, p, key) => {
    const q = state[key] || (state[key] = { v, t: -1e9 });
    if (q.v !== v) {
      q.t = v > q.v ? now : -1e9;
      q.v = v;
    }
    const e = Math.min(1, (now - q.t) / 300),
      s = 1 + (e < 1 ? Math.sin(e * Math.PI) * 0.35 : 0);
    ctx.save();
    ctx.translate(x, 13);
    ctx.scale(s, s);
    ctx.font = panelFont(8.4);
    ctx.fillStyle = PLAYER_COLORS[p];
    ctx.fillText(String(v), 0, 0);
    ctx.restore();
  };
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  num(options.my, 25.4, me, '_w86a');
  if (options.wait) {
    ctx.fillStyle = '#5C6074';
    ctx.font = panelFont(2.75, 500);
    const [a, b] = options.hid ? ['Score hidden', 'until you finish'] : ['Shoots', 'after you'];
    ctx.fillText(a, 74.6, 11.2);
    ctx.fillText(b, 74.6, 14.4);
  } else num(options.op, 74.6, options.opp, '_w86b');
  const hot = options.live && options.tl <= 10 && options.tl > 0,
    s = hot ? 1 + Math.max(0, Math.sin(now / 160)) * 0.06 : 1;
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  ctx.font = panelFont(2.9, 600);
  ctx.fillText(options.live || game.status !== 'done' ? hbRoundName(options.round) : 'Final', 50, 6.6);
  ctx.save();
  ctx.translate(50, 13);
  ctx.scale(s, s);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = panelFont(7.6);
  ctx.fillText('0:' + String(options.tl).padStart(2, '0'), 0, 0);
  ctx.restore();
  if (state.ph === 'result' && game.winner && game.winner !== 'tie') {
    const L = game.winner === me;
    ctx.globalAlpha = Math.min(1, state.resT / 0.5);
    ctx.strokeStyle = '#FFC93C';
    ctx.lineWidth = 1.3;
    roundedRect(ctx, L ? 3 : 65, 3, 32, 15.4, 5);
    ctx.stroke();
  }
  ctx.restore();
}
const hoopCanvas = {
  W: 100,
  H: 185,
  init(view, game) {
    this._cv = view;
    view.stMe = me;
    const st = (view.st = {
      gid: game.id,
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
    st.rest.x = this.spawnX(game, 0);
    this.plan(view, game, true);
    this.bind(view);
  },
  spawnX(game, i) {
    return 29 + Math.random() * 59;
  },
  /* what this phone should show now */
  plan(view, game, first) {
    const state = view.st,
      both = hoopRoundsBoth(game),
      seen = hoopSeen(game, me);
    if (
      state.ph === 'play' ||
      state.ph === 'end' ||
      state.ph === 'replay' ||
      (state.ph === 'sent' && state.sentT != null && state.sentT < 1.3)
    )
      return;
    /* a round of mine still running (phone reopened inside the 45 s) */
    const live = liveHoopShot(game, me);
    if (
      game.status === 'active' &&
      live &&
      live.r === hoopRoundsDone(game, me) &&
      (now() - live.t0) / 1000 < hbLength(live.r)
    ) {
      state.ph = 'play';
      state.rnd = live.r;
      state.t0 = live.t0;
      state.score = live.s || 0;
      state.shots = (live.sh || []).slice();
      state.balls = [];
      state.rest = { x: this.spawnX(game), a: 1, at: 0 };
      return;
    }
    if (state.after) return;
    if (both > (seen || 0)) {
      this.startReplay(view, game, both - 1);
      return;
    }
    if (game.status === 'done') {
      state.ph = 'result';
      return;
    }
    if (canShootHoops(game, me)) {
      if (state.ph !== 'card') {
        state.ph = 'card';
        state.rnd = hoopRoundsDone(game, me);
        state.score = 0;
        state.shots = [];
        state.balls = [];
        state.rest = { x: this.spawnX(game), a: 1, at: 0 };
      }
      return;
    }
    state.ph = 'wait';
  },
  startReplay(view, game, j) {
    const state = view.st,
      R = hoopResults(game),
      q = {};
    for (const p of P) q[p] = ((R[p] || [])[j] || {}).sh || [];
    state.rp = {
      j,
      t: -0.35,
      balls: [],
      q,
      i: { p1: 0, p2: 0 },
      mk: { p1: 0, p2: 0 },
      rest: { p1: { x: q.p1[0] ? 50 + q.p1[0].x : 30, a: 1 }, p2: { x: q.p2[0] ? 50 + q.p2[0].x : 70, a: 1 } },
      end: Math.max(hbLength(j), ...P.map(p => (q[p].length ? q[p][q[p].length - 1].t / 1000 : 0))) + 2.4,
    };
    state.ph = 'replay';
    state.balls = [];
  },
  endReplay(view, game) {
    const state = view.st;
    if (state.rp) hoopSeenSet(game, me, state.rp.j + 1);
    state.rp = null;
    state.ph = 'idle';
    this.plan(view, game);
  },
  bind(view) {
    if (view.hbBound) return;
    view.hbBound = true;
    const canvas = view.canvas,
      self = this;
    let rect = null;
    const pt = (event, t) => {
      const L = hoopLayout(self.H);
      return {
        x: ((event.clientX - rect.left) / view.s - L.ox) / L.k,
        y: (event.clientY - rect.top) / view.s / L.k,
        t: t || event.timeStamp || performance.now(),
      };
    };
    canvas.addEventListener(
      'pointerdown',
      event => {
        const state = view.st;
        if (!event.isPrimary && state.gest) return;
        event.preventDefault();
        rect = canvas.getBoundingClientRect();
        attempt(() => canvas.setPointerCapture(event.pointerId));
        self.down(view, pt(event), cur(), event.pointerId);
      },
      { passive: false },
    );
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
      self.up(view, cur());
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  },
  down(view, p, game, id) {
    const state = view.st;
    state.gest = null;
    if (!game || game.type !== 'hoops') return;
    if (state.ph === 'card') {
      if (p.x > 22 && p.x < 78 && p.y > 99 && p.y < 121) G.hoops.act('hoops-begin', null, game);
      return;
    }
    if (state.ph === 'replay') {
      if (Math.hypot(p.x - 50, p.y - 148) < 8) this.endReplay(view, game);
      return;
    }
    if (state.ph !== 'play' || state.tr >= hbLength(state.rnd)) return;
    if (p.y > 0.42 * HOOP_VIEW.DH) state.gest = { id, pts: [p] };
  },
  up(view, game) {
    const state = view.st,
      gs = state.gest;
    state.gest = null;
    if (!gs || state.ph !== 'play' || !game || state.tr >= hbLength(state.rnd) || state.rest.a < 0.6) return;
    const hoopShot = hoopShotOf(gs.pts, HOOP_VIEW.DH);
    if (!hoopShot) return;
    state.lastIn = hoopShot;
    const tr = (now() - state.t0) / 1000,
      hx = hoopX(game, tr),
      f = hoopAim(hoopShot, state.rest.x, hx),
      shot = { t: Math.round(tr * 1000), ...f };
    state.shots.push(shot);
    const b = hoopBall(shot, shot.t / 1000, me);
    state.balls.push(b);
    state.rest = { x: this.spawnX(game), a: 0, at: state.clock + HOOP_VIEW.spawn };
    navigator.vibrate(8);
  },
  save(game, state, force) {
    if (!game || state.ph !== 'play') return;
    if (!force && state.clock - state.lastSave < 2) return;
    state.lastSave = state.clock;
    upd(game, { live: { [me]: { r: state.rnd, t0: state.t0, s: state.score, sh: state.shots } } });
  },
  sync(view, game) {
    if (view.stMe !== me || view.st.gid !== game.id) {
      this.init(view, game);
      return;
    }
    this.plan(view, game);
  },
  step(view, dt) {
    const state = view.st,
      game = cur();
    if (!game || game.type !== 'hoops' || !game.hv) return;
    state.clock += dt;
    state.net += dt;
    state.rimK += dt;
    if (state.sentT != null) state.sentT += dt;
    if (state.ph === 'result') state.resT += dt;
    const runBalls = (list, tNow, onMake) => {
      for (const b of list) {
        const target = tNow - b.t0;
        let n = 0;
        while (b.t < target - 1e-9 && n < 60) {
          const ev = hoopStep(b, 1 / 240, hoopX(game, b.t0 + b.t));
          if (ev === 'make') {
            state.net = 0;
            onMake && onMake(b);
            if (!b.snd) {
              b.snd = 1;
              setTimeout(() => {
                playEffect('swish');
              }, 70);
              navigator.vibrate(14);
            }
          } else if (ev === 'rim') {
            state.rimK = 0;
            if (!b.rimS || b.t - b.rimS > 0.15) {
              b.rimS = b.t;
              playEffect('clank', { vol: 0.6 });
            }
          }
          n++;
        }
      }
    };
    if (state.ph === 'play' || state.ph === 'end') {
      state.tr = (now() - state.t0) / 1000;
      runBalls(state.balls, Math.min(state.tr, hbLength(state.rnd) + 4), b => {
        state.score++;
        b.sh.m = 1;
        madeShot(state, b);
        navigator.vibrate([6, 20, 6]);
      });
      missedShot(state);
      state.balls = state.balls.filter(ball => ball.a > 0);
      if (state.rest.a < 1 && state.clock >= state.rest.at)
        state.rest.a = Math.min(1, (state.clock - state.rest.at) / HOOP_VIEW.fade);
      if (state.ph === 'play') {
        this.save(game, state, false);
        if (state.tr >= hbLength(state.rnd)) {
          state.ph = 'end';
          state.gest = null;
        }
      }
      if (state.ph === 'end' && (state.balls.every(ball => ball.dec) || state.tr > hbLength(state.rnd) + 3.2))
        this.finish(view, game);
    } else if (state.balls.length && state.t0) {
      runBalls(state.balls, Math.min((now() - state.t0) / 1000, hbLength(state.rnd) + 6));
      state.balls = state.balls.filter(ball => ball.a > 0 && ball.t < 4);
    }
    if (state.ph === 'replay' && state.rp) {
      const replay = state.rp;
      replay.t += dt;
      for (const p of P) {
        const q = replay.q[p];
        while (replay.i[p] < q.length && q[replay.i[p]].t / 1000 <= replay.t) {
          const sh = q[replay.i[p]];
          replay.balls.push(hoopBall(sh, sh.t / 1000, p));
          replay.i[p]++;
          const nx = q[replay.i[p]];
          replay.rest[p] = {
            x: nx ? 50 + nx.x : replay.rest[p].x,
            a: nx ? 0 : 0,
            at: replay.t + HOOP_VIEW.spawn,
            last: !nx,
          };
        }
        const r = replay.rest[p];
        if (r.a < 1 && !r.last && replay.t >= r.at) r.a = Math.min(1, (replay.t - r.at) / HOOP_VIEW.fade);
      }
      runBalls(replay.balls, replay.t, b => {
        replay.mk[b.who]++;
      });
      replay.balls = replay.balls.filter(ball => ball.a > 0);
      if (replay.t >= replay.end) this.endReplay(view, game);
    } else if (state.ph === 'sent' && state.sentT > 1.6 && state.after) {
      const after = state.after;
      state.after = null;
      if (after === 'replay') this.startReplay(view, game, hoopRoundsBoth(game) - 1);
      else {
        state.ph = 'idle';
        this.plan(view, game);
      }
    }
    /* settle re-fit for the app sheet */
    state.fitT = (state.fitT || 0) + dt;
    if (state.fitT > 0.5 && !state.gest) {
      state.fitT = 0;
      const height = window.innerHeight,
        host = view.canvas.parentNode;
      if (host && (state.vh !== height || state.vw !== host.clientWidth)) {
        state.vh = height;
        state.vw = host.clientWidth;
        fitHoops(game);
      }
    }
  },
  async finish(view, game) {
    const state = view.st;
    if (state.ph !== 'end') return;
    state.ph = 'sent';
    state.sentT = 0;
    state.balls = state.balls.filter(ball => ball.a > 0);
    const mine = (hoopResults(game)[me] || []).slice();
    if (mine.length > state.rnd) {
      state.after = 'plan';
      return;
    }
    mine.push({
      s: state.score,
      sh: state.shots.map(shot => ({ t: shot.t, x: shot.x, a: shot.a, d: shot.d, T: shot.T })),
    });
    const R2 = { ...hoopResults(game), [me]: mine },
      patch = { r: { [me]: mine }, live: { [me]: null }, ...hbAfterRound(game, R2) },
      bothNow = Math.min(R2.p1.length, R2.p2.length);
    state.after = bothNow > hoopRoundsBoth(game) ? 'replay' : 'plan';
    await upd(game, patch);
  },
  busy() {
    const current = canvasGame.cur;
    if (!current || !current.st) return false;
    const state = current.st;
    return (
      state.ph === 'play' ||
      state.ph === 'end' ||
      state.ph === 'replay' ||
      (state.ph === 'sent' && (state.sentT == null || state.sentT < 1.7 || !!state.after))
    );
  },
  /* drawing */
  draw(view, c0) {
    const state = view.st,
      game = cur();
    if (!game || game.type !== 'hoops' || !game.hv) return;
    const height = this.H,
      layout = hoopLayout(height),
      ctx = c0,
      dw = Math.round(100 * view.s * view.dpr),
      opp = other(me);
    if (!state.bg || state.bgW !== dw || state.bgH !== height) {
      state.bgW = dw;
      state.bgH = height;
      state.bg = hoopRoomBackground(
        Math.round((layout.xR - layout.xL) * layout.k * view.s * view.dpr),
        Math.round(height * view.s * view.dpr),
        layout.xL,
        layout.xR,
        layout.HD,
      );
      state.hoopL = rimAndBoardLayer(
        Math.round(52 * layout.k * view.s * view.dpr),
        Math.round((layout.HD - 26) * layout.k * view.s * view.dpr),
        layout.HD,
      );
      state.rimL = null;
      state.hudL = null;
    }
    const pixelsPerUnit = layout.k * view.s * view.dpr;
    if (!state.rimL) {
      state.rimL = [];
      for (let i = 0; i <= 5; i++)
        state.rimL.push([
          hoopRimLayer(Math.round(26 * pixelsPerUnit), Math.round(25 * pixelsPerUnit), i / 5, false),
          hoopRimLayer(Math.round(26 * pixelsPerUnit), Math.round(25 * pixelsPerUnit), i / 5, true),
        ]);
    }
    const unk = hoopRoundsDone(game, opp) === 0 && !liveHoopShot(game, opp) && game.status === 'active',
      hudKey = [me, nameOf('p1'), nameOf('p2'), dw, unk, (window.C3D || {}).ver].join('|'); // faces, not letters
    if (!state.hudL || state.hudKey !== hudKey) {
      state.hudKey = hudKey;
      state.hudL = hoopHudLayer(Math.round(100 * pixelsPerUnit), Math.round(24 * pixelsPerUnit), unk);
    }
    ctx.save();
    ctx.translate(layout.ox, 0);
    ctx.scale(layout.k, layout.k);
    ctx.drawImage(state.bg, layout.xL, 0, layout.xR - layout.xL, layout.HD);
    const replay = state.ph === 'replay' ? state.rp : null,
      timeNow = replay ? replay.t : state.ph === 'play' || state.ph === 'end' ? state.tr || 0 : 0,
      hx = hoopX(game, Math.max(0, timeNow)),
      dx = hx * hoopScaleAt(HOOP_VIEW.Dr);
    const balls = replay ? replay.balls : state.balls;
    /* shadows on the floor */
    const shadow = (X, Y, D, a) => {
      const [x, , s] = hoopPoint(X, 0, D),
        yf = HOOP_VIEW.y0 + (HOOP_VIEW.c - hoopFloor(D)) * s,
        hh = Math.max(0, Y - HOOP_VIEW.R - hoopFloor(D)),
        k = Math.max(0, 1 - hh / 200);
      if (a <= 0) return;
      const rest = hh < 1,
        r = HOOP_VIEW.R * s * (rest ? 1.3 : 0.4 + 0.6 * k);
      ctx.globalAlpha = Math.min(1, (rest ? 1.35 : (0.55 + 0.4 * k) * (0.5 + 0.5 * s)) * a);
      ctx.drawImage(
        rest ? hoopShadowSprite() : hoopShadowSprite(1),
        x - 1.5 * s * k - r * 1.25,
        yf - r * 0.3,
        r * 2.5,
        r * 0.95,
      );
      ctx.globalAlpha = 1;
    };
    for (const ball of balls) shadow(ball.X, ball.Y, ball.D, ball.a);
    ctx.drawImage(state.hoopL, 24 + dx, 26, 52, layout.HD - 26);
    /* scoreboard */
    ctx.drawImage(state.hudL, 0, 0, 100, 24);
    const myPrevious = replay
        ? hoopTotal(game, me, replay.j)
        : hoopTotal(game, me, state.ph === 'play' || state.ph === 'end' || state.ph === 'card' ? state.rnd : 99),
      opPrevious = replay ? hoopTotal(game, opp, replay.j) : hoopTotal(game, opp, hoopRoundsBoth(game));
    const myScoreNow = replay
        ? myPrevious + replay.mk[me]
        : state.ph === 'play' || state.ph === 'end'
          ? myPrevious + state.score
          : myPrevious,
      opponentScoreNow = replay ? opPrevious + replay.mk[opp] : opPrevious;
    const tl = replay
      ? Math.max(0, Math.floor(hbLength(replay.j) - Math.max(0, replay.t)))
      : state.ph === 'play'
        ? Math.max(0, Math.floor(hbLength(state.rnd) - (state.tr || 0)))
        : 0;
    const opWait =
      !replay && (state.ph === 'play' || state.ph === 'end' || state.ph === 'card') && opponentScoreNow === 0;
    drawArcheryHud(ctx, game, state, {
      my: myScoreNow,
      op: opponentScoreNow,
      opp,
      wait: opWait,
      hid: hoopRoundsDone(game, opp) > hoopRoundsDone(game, me),
      tl: state.ph === 'card' || state.ph === 'idle' ? hbLength(state.rnd) : tl,
      live: !!replay || state.ph === 'play' || state.ph === 'end' || state.ph === 'card',
      round: Math.min((game.nr || HOOP_VIEW.NR) - 1, replay ? replay.j : state.rnd),
    });
    /* balls, hoop layers in depth order */
    const ph = Math.min(1, state.net / 0.42),
      nk = ph < 1 ? Math.sin(ph * Math.PI) : 0,
      rimShake = Math.min(1, state.rimK / 0.3),
      shake = rimShake < 1 ? Math.sin(rimShake * Math.PI * 2) * (1 - rimShake) * 0.35 : 0,
      rimLayer = state.rimL[Math.round(nk * 5)];
    const drawBallShadow = b => {
      const [x, y, s] = hoopPoint(b.X, b.Y, b.D);
      if (!replay) ballTrail(ctx, b, x, y, HOOP_VIEW.R * s);
      drawHoopBall(ctx, x, y, HOOP_VIEW.R * s, b.rot, b.a, b.who);
    };
    const behindBoard = ball => ball.D > HOOP_VIEW.Db,
      inHoop = b =>
        !behindBoard(b) &&
        b.D > HOOP_VIEW.Dr - HOOP_VIEW.rho - HOOP_VIEW.R &&
        b.Y < HOOP_VIEW.Yr + HOOP_VIEW.R * 1.1 &&
        b.Y > HOOP_VIEW.Yr - 60;
    balls.filter(behindBoard).forEach(drawBallShadow);
    ctx.drawImage(rimLayer[0], 37 + dx, 47 + shake, 26, 25);
    balls.filter(inHoop).forEach(drawBallShadow);
    ctx.drawImage(rimLayer[1], 37 + dx, 47 + shake, 26, 25);
    balls
      .filter(ball => !behindBoard(ball) && !inHoop(ball))
      .sort((a, b) => b.D - a.D)
      .forEach(drawBallShadow);
    /* the next ball(s) on the floor */
    const restBall = (x, a, rot, seat = me) => {
      if (a <= 0) return;
      shadow(x - 50, HOOP_VIEW.R, 0, a);
      drawHoopBall(ctx, x, HOOP_VIEW.restY - 2 * (1 - a), HOOP_VIEW.R, rot || 0, a, seat);
    };
    if (replay) {
      for (const p of P) {
        const r = replay.rest[p];
        if (!r.last) restBall(r.x, r.a, p === 'p1' ? 0.3 : 1.9, p);
      }
    } else if (state.ph === 'play') restBall(state.rest.x, state.rest.a, 0.3);
    else if (state.ph === 'idle' || state.ph === 'wait' || state.ph === 'sent') restBall(state.rest.x, 1, 0.3);
    if (!replay) drawShotWords(ctx, state, dx);
    if (replay) hoopSkip(ctx);
    if (state.ph === 'card') hoopCard(ctx, state.rnd);
    ctx.restore();
    if (state.ph === 'sent') bowlingOverlay(ctx, height, { k: 'sent', t: state.sentT || 0 });
    else if (state.ph === 'wait') bowlingOverlay(ctx, height, { k: 'wait' });
    else if (state.ph === 'result')
      bowlingOverlay(ctx, height, {
        k: 'res',
        t: state.resT,
        w: game.winner === 'tie' ? 'tie' : game.winner === me ? 'win' : 'lose',
      });
  },
  test(a, d, THREE) {
    const current = canvasGame.cur,
      game = cur();
    if (!current || !game) return;
    const state = current.st;
    if (state.ph !== 'play') return;
    const tr = (now() - state.t0) / 1000,
      shot = { t: Math.round(tr * 1000), x: Math.round((state.rest.x - 50) * 10) / 10, a, d, T: THREE || 1 };
    state.shots.push(shot);
    state.balls.push(hoopBall(shot, shot.t / 1000, me));
    state.rest = { x: this.spawnX(game), a: 0, at: state.clock + HOOP_VIEW.spawn };
  },
  dbg() {
    const current = canvasGame.cur;
    if (!current) return null;
    const state = current.st;
    return {
      ph: state.ph,
      rnd: state.rnd,
      score: state.score,
      shots: state.shots.length,
      balls: state.balls.length,
      tr: state.tr,
      rest: state.rest,
      H: this.H,
      s: current.s,
      rp: state.rp ? { t: state.rp.t, mk: state.rp.mk, j: state.rp.j } : null,
      last: state.lastIn || null,
      lastShot: state.shots[state.shots.length - 1] || null,
    };
  },
};
G.hoops = {
  title: 'Hoops',
  blurb: 'Two rounds of 45 seconds. Sink as many as you can.',
  get cv() {
    const game = cur();
    return game && game.type === 'hoops' && !game.hv ? HOOPS1.cv : hoopCanvas;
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
    const hoops = ui.opt.hoops || { mode: 'normal' };
    await create(
      base('hoops', {
        hv: 2,
        mode: hoops.mode === 'moving' ? 'moving' : 'normal',
        nr: HOOP_VIEW.NR,
        r: { p1: [], p2: [] },
        live: { p1: null, p2: null },
      }),
    );
  },
  myMove: game => (game.hv ? canShootHoops(game, me) : HOOPS1.myMove(game)),
  busy: game => (game && game.hv ? hoopCanvas.busy() : false),
  sub(game) {
    if (!game.hv) return HOOPS1.sub(game);
    const opponent = other(me),
      a = hoopTotal(game, me),
      b = hoopTotal(game, opponent, hoopRoundsBoth(game)),
      k = hoopRoundsDone(game, me);
    if (game.status === 'done') return `${a} to ${hoopTotal(game, opponent)}`;
    if (canShootHoops(game, me)) return k ? `${hbRoundName(k)} is yours · ${a} to ${b}` : 'Your round is waiting';
    return `${nameOf(opponent)} is shooting · ${a} to ${b}`;
  },
  view(game) {
    if (!game.hv) return HOOPS1.view(game);
    loadHudPicture(); // the gym is on its way before the first picture is painted
    return `<div class="cpstage hbstage"><div class="cvwrap hpwrap hbwrap" id="cv-host"></div><button class="cpmenu hbmenu" data-act="hoops-menu" aria-label="Menu"><i></i></button>${game.status === 'done' ? `<div class="cpdone hbdone">${doneRow(game)}</div>` : ''}</div>`;
  },
  after(game) {
    if (!game.hv) {
      HOOPS1.after(game);
      return;
    }
    fitHoops(game);
    requestAnimationFrame(() => {
      const game = cur();
      if (game && game.type === 'hoops' && game.hv) fitHoops(game);
    });
    setTimeout(() => {
      const game = cur();
      if (game && game.type === 'hoops' && game.hv) fitHoops(game);
    }, 450);
    /* a round left open past its time (phone closed) is closed out with what was saved, by either phone */
    if (game.status !== 'active') return;
    for (const p of P) {
      const lv = liveHoopShot(game, p);
      if (!lv || lv.r !== hoopRoundsDone(game, p)) continue;
      if ((now() - lv.t0) / 1000 < hbLength(lv.r) + (p === me ? 4 : 12)) continue;
      if (
        p === me &&
        canvasGame.cur &&
        canvasGame.cur.st &&
        (canvasGame.cur.st.ph === 'play' || canvasGame.cur.st.ph === 'end')
      )
        continue;
      const mine = (hoopResults(game)[p] || []).concat([{ s: lv.s || 0, sh: lv.sh || [] }]),
        R2 = { ...hoopResults(game), [p]: mine },
        patch = { r: { [p]: mine }, live: { [p]: null }, ...hbAfterRound(game, R2) };
      clearTimeout(ui.hbAfterT);
      ui.hbAfterT = setTimeout(() => {
        const currentGame = cur();
        if (
          currentGame &&
          currentGame.id === game.id &&
          liveHoopShot(currentGame, p) &&
          liveHoopShot(currentGame, p).r === hoopRoundsDone(currentGame, p)
        )
          upd(currentGame, patch);
      }, 60);
      return;
    }
  },
  async act(action, t, game) {
    if (action === 'hoops-start' || action === 'hoops-again') return this.start();
    if (action === 'hoops-go' && game && !game.hv) return HOOPS1.act(action, t, game);
    if (action === 'hoops-begin' && game && game.hv) {
      const current = canvasGame.cur;
      if (!current || !current.st || current.st.ph !== 'card' || !canShootHoops(game, me)) return;
      const state = current.st;
      state.ph = 'play';
      state.t0 = now();
      state.tr = 0;
      state.rnd = hoopRoundsDone(game, me);
      state.score = 0;
      state.shots = [];
      state.balls = [];
      state.rest = { x: state.rest.x, a: 0, at: state.clock };
      state.lastSave = state.clock;
      if (!G.hoops.saveHook) {
        G.hoops.saveHook = true;
        const fl = () => {
          const current = canvasGame.cur,
            game = cur();
          if (current && game && game.type === 'hoops' && game.hv && current.st && current.st.ph === 'play')
            hoopCanvas.save(game, current.st, true);
        };
        addEventListener('pagehide', fl);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) fl();
        });
      }
      await upd(game, { live: { [me]: { r: state.rnd, t0: state.t0, s: 0, sh: [] } } });
      return;
    }
    if (action === 'hoops-menux') {
      document.querySelectorAll('.cpdim,.hbsheet').forEach(element => element.remove());
      return;
    }
    if (action === 'hoops-menu' && game) {
      const element = $('#view');
      if (!element || element.querySelector('.hbsheet')) return;
      const opponent = other(me),
        R = hoopResults(game),
        rounds = Array.from({ length: game.nr || HOOP_VIEW.NR }, (_, i) => i),
        row = p =>
          `<tr class="${p}"><th>${nameHtml(p)}</th>${rounds.map(i => `<td>${(R[p] || [])[i] && (i < hoopRoundsBoth(game) || p === me) ? R[p][i].s : '–'}</td>`).join('')}<td><b>${hoopTotal(game, p, p === me ? 99 : hoopRoundsBoth(game))}</b></td></tr>`;
      element.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="hoops-menux"></div><div class="gp-sheet hbsheet"><h3>Hoops${game.mode === 'moving' ? ' · Moving' : ''}</h3><p class="sub">Swipe the ball up at the hoop. You get 45 seconds a round and every basket is 1 point. Two rounds each; the higher total wins. Level at the end? Overtime of 15 seconds each.</p>
        <div class="scard"><table><tr><th></th>${rounds.map(i => `<th>${i < HOOP_VIEW.NR ? 'R' + (i + 1) : 'OT'}</th>`).join('')}<th>Tot</th></tr>${row(me)}${row(opponent)}</table></div><button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(opponent))}</button>` : ''}<button class="btn ghost" data-act="hoops-menux">Close</button></div>`,
      );
      return;
    }
  },
};
