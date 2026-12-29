/* Snake, Piano Tiles and Stack Up: sparks, shakes and what the three share */
if (window.snakeSkinReady) return;
window.snakeSkinReady = 1;
const RM = () => {
  return LESS_MOTION;
};
const fx = (k, o) => {
    playEffect(k, o);
  },
  buzz = m => {
    navigator.vibrate(m);
  };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => {
  const A = hex(a),
    B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};
const mine = () => {
  try {
    return PLAYER_COLORS[me] || '#FF2D87';
  } catch (_) {
    return '#FF2D87';
  }
};
/* small particles and screen shake, shared by the three games */
function burst(state, x, y, n, cols, sp, options) {
  options = options || {};
  const L = state._pt || (state._pt = []);
  for (let i = 0; i < n; i++) {
    const a = options.up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.2 : Math.random() * 6.283,
      v = sp * (0.45 + Math.random() * 0.75);
    L.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: (options.r || 0.9) * (0.6 + Math.random() * 0.7),
      c: cols[i % cols.length],
      t: 0,
      l: (options.l || 0.6) * (0.7 + Math.random() * 0.6),
      g: options.g == null ? 60 : options.g,
      s: options.s || 0,
      a,
    });
  }
  if (L.length > 160) L.splice(0, L.length - 160);
}
function parts(ctx, state, dt) {
  const L = state._pt;
  if (!L || !L.length) return;
  for (const p of L) {
    p.t += dt;
    const k = p.t / p.l;
    if (k >= 1) continue;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = p.c;
    if (p.s) star(ctx, p.x, p.y, p.r * 1.7 * (1 - k * 0.4), p.a + p.t * 4);
    else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 7);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  state._pt = L.filter(p => p.t < p.l);
}
function star(ctx, x, y, r, a) {
  ctx.beginPath();
  for (let j = 0; j < 10; j++) {
    const q = j % 2 ? r * 0.46 : r,
      b = (a || 0) - Math.PI / 2 + (j * Math.PI) / 5;
    ctx.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q);
  }
  ctx.closePath();
  ctx.fill();
}
const tick = (state, t) => {
  const d = Math.min(0.05, Math.max(0, (t - (state._dt0 || t)) / 1000));
  state._dt0 = t;
  return d;
};
const shake = (state, m) => {
  state._shk = RM() ? 0 : m;
};
function shaken(ctx, state, dt) {
  if (!state._shk) return;
  state._shk *= Math.pow(0.002, dt);
  if (state._shk < 0.05) {
    state._shk = 0;
    return;
  }
  ctx.translate((Math.random() - 0.5) * state._shk, (Math.random() - 0.5) * state._shk);
}
/* still scenery is painted once per size */
function still(state, key, paint) {
  const k = ARS.k * ARS.dpr,
    id = key + '|' + state.H.toFixed(1) + '|' + k.toFixed(2);
  if (state._bgk !== id) {
    const canvas = state._bg || (state._bg = document.createElement('canvas'));
    canvas.width = Math.ceil(100 * k);
    canvas.height = Math.ceil(state.H * k);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(k, 0, 0, k, 0, 0);
    paint(ctx);
    state._bgk = id;
  }
  return state._bg;
}
function flower(ctx, x, y, r, col) {
  ctx.fillStyle = 'rgba(20,70,40,.22)';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.2, y + r * 0.5, r * 1.2, r * 0.8, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.56, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#FFD25E';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, 7);
  ctx.fill();
}
