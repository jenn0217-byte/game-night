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
    return PCOL[me] || '#FF2D87';
  } catch (_) {
    return '#FF2D87';
  }
};
/* small particles and screen shake, shared by the three games */
function burst(S, x, y, n, cols, sp, o) {
  o = o || {};
  const L = S._pt || (S._pt = []);
  for (let i = 0; i < n; i++) {
    const a = o.up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.2 : Math.random() * 6.283,
      v = sp * (0.45 + Math.random() * 0.75);
    L.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: (o.r || 0.9) * (0.6 + Math.random() * 0.7),
      c: cols[i % cols.length],
      t: 0,
      l: (o.l || 0.6) * (0.7 + Math.random() * 0.6),
      g: o.g == null ? 60 : o.g,
      s: o.s || 0,
      a,
    });
  }
  if (L.length > 160) L.splice(0, L.length - 160);
}
function parts(c, S, dt) {
  const L = S._pt;
  if (!L || !L.length) return;
  for (const p of L) {
    p.t += dt;
    const k = p.t / p.l;
    if (k >= 1) continue;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    c.globalAlpha = 1 - k * k;
    c.fillStyle = p.c;
    if (p.s) star(c, p.x, p.y, p.r * 1.7 * (1 - k * 0.4), p.a + p.t * 4);
    else {
      c.beginPath();
      c.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 7);
      c.fill();
    }
  }
  c.globalAlpha = 1;
  S._pt = L.filter(p => p.t < p.l);
}
function star(c, x, y, r, a) {
  c.beginPath();
  for (let j = 0; j < 10; j++) {
    const q = j % 2 ? r * 0.46 : r,
      b = (a || 0) - Math.PI / 2 + (j * Math.PI) / 5;
    c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q);
  }
  c.closePath();
  c.fill();
}
const tick = (S, t) => {
  const d = Math.min(0.05, Math.max(0, (t - (S._dt0 || t)) / 1000));
  S._dt0 = t;
  return d;
};
const shake = (S, m) => {
  S._shk = RM() ? 0 : m;
};
function shaken(c, S, dt) {
  if (!S._shk) return;
  S._shk *= Math.pow(0.002, dt);
  if (S._shk < 0.05) {
    S._shk = 0;
    return;
  }
  c.translate((Math.random() - 0.5) * S._shk, (Math.random() - 0.5) * S._shk);
}
/* still scenery is painted once per size */
function still(S, key, paint) {
  const k = ARS.k * ARS.dpr,
    id = key + '|' + S.H.toFixed(1) + '|' + k.toFixed(2);
  if (S._bgk !== id) {
    const v = S._bg || (S._bg = document.createElement('canvas'));
    v.width = Math.ceil(100 * k);
    v.height = Math.ceil(S.H * k);
    const g = v.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    paint(g);
    S._bgk = id;
  }
  return S._bg;
}
function flower(c, x, y, r, col) {
  c.fillStyle = 'rgba(20,70,40,.22)';
  c.beginPath();
  c.ellipse(x + r * 0.2, y + r * 0.5, r * 1.2, r * 0.8, 0, 0, 7);
  c.fill();
  c.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566;
    c.beginPath();
    c.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.56, 0, 7);
    c.fill();
  }
  c.fillStyle = '#FFD25E';
  c.beginPath();
  c.arc(x, y, r * 0.42, 0, 7);
  c.fill();
}
