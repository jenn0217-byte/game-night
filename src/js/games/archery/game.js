/* ARCHERY */
/*
 * time-based motion only, game-owned pointer capture, pre-rendered background / target / bow / HUD
 * layers. Data shape unchanged: g.sets[{n,first,w:[{v,a}x3],p1:[{x,y,s}],p2:[...]}], g.pts{p1,p2},
 * g.turn, g.lastShot{id,by,k,i,x,y,s,w}, g.msg.
 */
const AR = {
  FLY: 0.8,
  W: 100,
  H: 178,
  dx: 0,
  dy: 0,
  HY: 80,
  K: 98,
  Z: 2.6,
  DIST: [30, 50, 70],
  ZT: [5.2, 8.6, 12],
  HOLD: 1.5,
  POP: 0.3,
  THUD: 0.15,
  MINHOLD: 0.3,
  SWAY: 1.6,
};
const AR_SEEN = {
  get(id) {
    return Saved.get('gn-arch-seen-' + id);
  },
  set(id, sid) {
    Saved.set('gn-arch-seen-' + id, sid);
  },
};
const archeryZoom = distanceIndex => [2.6, 3.3, 4][distanceIndex] || 2.6;
const arDi = n => Math.min(2, Math.max(0, (n || 1) - 1));
const archeryRadius = di => 47 / AR.ZT[di];
const arBase = di => AR.HY + AR.K / AR.ZT[di];
const archeryCenterY = distanceIndex => arBase(distanceIndex) - 2 * archeryRadius(distanceIndex);
const arScore = (x, y) => {
  const distance = Math.hypot(x, y);
  return distance < 1 ? 10 - Math.floor(distance * 10) : 0;
};
const arSum = a => (a || []).reduce((t, o) => t + (o.s || 0), 0);
const arDrift = (w, distanceIndex) => w.v * 0.045 * (1 + distanceIndex * 0.5);
function arRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function arWinds(n) {
  const mx = n <= 1 ? 1.6 : n === 2 ? 2.4 : 3.2;
  return [0, 1, 2].map(() => ({ v: +(Math.random() * mx).toFixed(1), a: +(Math.random() * Math.PI * 2).toFixed(2) }));
}
function arNewSet(n, first) {
  return { n, first, w: arWinds(n), p1: [], p2: [] };
}
/* free height below the host: measured each time (never cached), min of the layout and visual viewport */
function archeryFreeHeight(host) {
  const wrap = host.closest('.wrap'),
    v = host.parentNode;
  let after = 0;
  const gap = parseFloat(getComputedStyle(v).rowGap) || 0;
  for (let sibling = host.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
    if (getComputedStyle(sibling).position === 'fixed') continue;
    after += sibling.offsetHeight + gap;
  }
  const pb =
    (wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0) +
    (parseFloat(getComputedStyle(host).marginBottom) || 0);
  const vh = Math.min(
    window.innerHeight,
    window.visualViewport ? Math.round(window.visualViewport.height) : window.innerHeight,
  );
  return Math.floor(vh - host.getBoundingClientRect().top - after - pb - 1);
}
const arCurSet = game => (game.sets || [])[(game.sets || []).length - 1] || null;
/*
 * iOS: a store update or relayout must not rebuild the view (and detach the canvas) while a finger is
 * on the field. Deferred renders run when the gesture ends.
 */
{
  around(render, (next, ...args) => {
    const current = canvasGame.cur;
    if (current && current.st && current.st.gest && cur() && cur().type === 'archery') {
      ui.needRender = true;
      return;
    }
    return next(...args);
  });
}
/* module-level caches survive closeCanvas (practice hand-off re-creates the canvas) */
const AR_CACHE = { bg: new Map(), tg: new Map(), bow: new Map(), tw: new Map() };
function arCacheGet(m, key, make, max) {
  let v = m.get(key);
  if (v) return v;
  v = make();
  m.set(key, v);
  if (m.size > (max || 4)) {
    const k0 = m.keys().next().value;
    m.delete(k0);
  }
  return v;
}
function archeryBackground(w, h, di) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const left = -AR.dx,
    Y0 = -AR.dy,
    fullWidth = 100 + 2 * AR.dx,
    wideHeight = 178 + 2 * AR.dy;
  ctx.scale(w / fullWidth, h / wideHeight);
  ctx.translate(AR.dx, AR.dy);
  const { HY: horizonY, K: depth } = AR,
    randomInt = arRng(7 + di),
    projectX = (X, z) => 50 + (X * depth) / z,
    projectY = z => horizonY + depth / z;
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#3F8FD8');
  sky.addColorStop(0.6, '#7DB8EA');
  sky.addColorStop(1, '#B9DCF5');
  ctx.fillStyle = sky;
  ctx.fillRect(left, Y0, fullWidth, horizonY + 1 - Y0);
  const cloud = (x, y, s) => {
    for (let i = 0; i < 9; i++) {
      const cx = x + (randomInt() - 0.5) * s * 2.4,
        cy = y + (randomInt() - 0.5) * s * 0.5,
        r = s * (0.45 + randomInt() * 0.5);
      const gradient = ctx.createRadialGradient(cx, cy - r * 0.2, 0, cx, cy, r);
      gradient.addColorStop(0, 'rgba(255,255,255,.95)');
      gradient.addColorStop(0.6, 'rgba(255,255,255,.55)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  cloud(16, 20, 7);
  cloud(62, 30, 5);
  cloud(84, 50, 6);
  cloud(30, 58, 4);
  cloud(52, 9, 4);
  cloud(50, 44, 5.5);
  cloud(70, 62, 4);
  if (AR.dy > 2) {
    cloud(20, -AR.dy * 0.5, 6);
    cloud(80, -AR.dy * 0.3, 5);
  }
  const tree = (x, gy, size, dark) => {
    const trunkWidth = size * 0.07,
      trunkHeight = size * 0.62;
    const gradient = ctx.createLinearGradient(x - trunkWidth, 0, x + trunkWidth, 0);
    gradient.addColorStop(0, '#4A3420');
    gradient.addColorStop(0.5, '#7A5A38');
    gradient.addColorStop(1, '#3A2816');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x - trunkWidth * 1.5, gy);
    ctx.lineTo(x - trunkWidth * 0.8, gy - trunkHeight);
    ctx.lineTo(x + trunkWidth * 0.8, gy - trunkHeight);
    ctx.lineTo(x + trunkWidth * 1.5, gy);
    ctx.fill();
    if (size > 5) {
      for (let k = 0; k < 7; k++) {
        const fx = (randomInt() - 0.5) * 1.8;
        ctx.strokeStyle = randomInt() < 0.5 ? 'rgba(30,18,8,.35)' : 'rgba(160,120,80,.22)';
        ctx.lineWidth = trunkWidth * (0.06 + randomInt() * 0.08);
        ctx.beginPath();
        ctx.moveTo(x + fx * trunkWidth * 1.3, gy);
        ctx.quadraticCurveTo(
          x + fx * trunkWidth * 1.05 + (randomInt() - 0.5) * trunkWidth * 0.3,
          gy - trunkHeight * 0.5,
          x + fx * trunkWidth * 0.75,
          gy - trunkHeight,
        );
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#5A4028';
    ctx.lineWidth = trunkWidth * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, gy - trunkHeight * 0.75);
    ctx.lineTo(x - size * 0.16, gy - trunkHeight - size * 0.1);
    ctx.moveTo(x, gy - trunkHeight * 0.85);
    ctx.lineTo(x + size * 0.14, gy - trunkHeight - size * 0.12);
    ctx.stroke();
    ctx.fillStyle = 'rgba(20,50,15,.3)';
    ctx.beginPath();
    ctx.ellipse(x, gy, size * 0.12, size * 0.02, 0, 0, Math.PI * 2);
    ctx.fill();
    const cy = gy - trunkHeight - size * 0.2,
      crownRadius = size * 0.36,
      pal = dark ? ['#2D5E1C', '#3B7424', '#4C8A2D', '#5E9E36'] : ['#3E7A22', '#55962E', '#72B23C', '#9CCB55'];
    for (let i = 0; i < 56; i++) {
      const a = randomInt() * Math.PI * 2,
        d = Math.sqrt(randomInt()) * crownRadius * 0.9,
        bx = x + Math.cos(a) * d * 1.1,
        by = cy + Math.sin(a) * d * 0.9,
        br = crownRadius * (0.2 + randomInt() * 0.16),
        lv = Math.max(0, Math.min(3, Math.floor(((cy - by) / crownRadius) * 2 + 1.6 + randomInt() * 0.8)));
      ctx.fillStyle = pal[lv];
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    if (size > 4) {
      const n = Math.min(260, (size * size * 0.3) | 0);
      for (let i = 0; i < n; i++) {
        const a = randomInt() * Math.PI * 2,
          d = Math.sqrt(randomInt()) * crownRadius * 1.02,
          bx = x + Math.cos(a) * d * 1.1,
          by = cy + Math.sin(a) * d * 0.9,
          lit = (cy - by) / crownRadius - ((bx - x) / crownRadius) * 0.4 + (randomInt() - 0.5) * 0.9,
          ls = Math.min(1.4, size * (0.008 + randomInt() * 0.008));
        ctx.fillStyle =
          lit > 0.35
            ? randomInt() < 0.5
              ? 'rgba(190,230,110,.55)'
              : 'rgba(150,205,80,.5)'
            : lit < -0.35
              ? 'rgba(18,48,12,.42)'
              : 'rgba(60,110,30,.35)';
        ctx.beginPath();
        ctx.ellipse(bx, by, ls * 1.7, ls * 0.8, randomInt() * 3.14, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 6; i++) {
        const a = randomInt() * Math.PI * 2,
          d = crownRadius * (0.35 + randomInt() * 0.5),
          bx = x + Math.cos(a) * d,
          by = cy + Math.sin(a) * d * 0.8 + crownRadius * 0.15;
        ctx.fillStyle = 'rgba(15,40,10,.28)';
        ctx.beginPath();
        ctx.ellipse(bx, by, crownRadius * 0.09, crownRadius * 0.06, randomInt() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  const mtn = (base, amp, col, snow, seed) => {
    const r2 = arRng(seed);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(left, horizonY);
    let pk = [];
    for (let x = Math.floor(left); x <= 100 - left + 2; x += 2) {
      const h =
        amp * (0.45 + 0.55 * Math.abs(Math.sin(x * 0.07 + seed) * Math.cos(x * 0.031 + seed * 2))) + r2() * amp * 0.12;
      pk.push([x, base - h]);
      ctx.lineTo(x, base - h);
    }
    ctx.lineTo(100 - left + 2, horizonY);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      pk.forEach(([x, y], i) => {
        if (i && base - y > amp * 0.8) {
          ctx.beginPath();
          ctx.moveTo(x - 1.6, y + 1.4);
          ctx.lineTo(x, y);
          ctx.lineTo(x + 1.6, y + 1.4);
          ctx.fill();
        }
      });
    }
    const hz2 = ctx.createLinearGradient(0, base - amp, 0, horizonY);
    hz2.addColorStop(0, 'rgba(185,220,245,0)');
    hz2.addColorStop(1, 'rgba(185,220,245,.55)');
    ctx.fillStyle = hz2;
    ctx.fillRect(left, base - amp, fullWidth, horizonY - base + amp);
  };
  mtn(horizonY, 24, '#9BB3CE', true, 3);
  mtn(horizonY, 15, '#7896B4', true, 9);
  mtn(horizonY, 7, '#5E7F86', false, 5);
  for (let x = left - 4; x < 104 - left; x += 1.6) {
    const h = 3 + randomInt() * 2.5;
    ctx.fillStyle = ['#3C6E2A', '#467A30', '#365F25'][Math.floor(randomInt() * 3)];
    ctx.beginPath();
    ctx.arc(x, horizonY - h * 0.5, h * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3A6A26';
  ctx.fillRect(left, horizonY - 1.6, fullWidth, 1.7);
  let z = (depth / (178 + AR.dy - horizonY)) * 0.999,
    j = 0;
  while (z < 70) {
    const z2 = z + 0.55,
      y1 = projectY(z2),
      y2 = projectY(z);
    ctx.fillStyle = j % 2 ? '#3C8C2C' : '#2F7724';
    ctx.fillRect(left, y1, fullWidth, y2 - y1 + 0.05);
    z = z2;
    j++;
    if (y2 - y1 < 0.12) break;
  }
  ctx.fillStyle = '#357F27';
  ctx.fillRect(left, horizonY, fullWidth, projectY(z) - horizonY + 0.05);
  for (let i = 0; i < 1400; i++) {
    const y = horizonY + Math.pow(randomInt(), 1.6) * (178 + AR.dy - horizonY),
      x = left + randomInt() * fullWidth,
      sz = 0.12 + ((y - horizonY) / (AR.H - horizonY)) * 0.35;
    ctx.fillStyle = randomInt() < 0.5 ? 'rgba(10,40,8,.18)' : 'rgba(170,220,110,.14)';
    ctx.fillRect(x, y, sz, sz * 1.6);
  }
  const gradient = ctx.createLinearGradient(0, horizonY, 0, horizonY + 10);
  gradient.addColorStop(0, 'rgba(200,225,235,.45)');
  gradient.addColorStop(1, 'rgba(200,225,235,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(left, horizonY, fullWidth, 10);
  const zt = AR.ZT[di],
    line = (X, wd) => {
      ctx.fillStyle = 'rgba(245,247,240,.92)';
      ctx.beginPath();
      ctx.moveTo(projectX(X - wd, 0.6), projectY(0.6));
      ctx.lineTo(projectX(X + wd, 0.6), projectY(0.6));
      ctx.lineTo(projectX(X + wd, zt), projectY(zt));
      ctx.lineTo(projectX(X - wd, zt), projectY(zt));
      ctx.fill();
    };
  line(-0.6, 0.012);
  line(0.6, 0.012);
  line(0, 0.008);
  [1.08, 1.4].forEach(zz => {
    const y = projectY(zz),
      hh = (0.035 * depth) / zz;
    ctx.fillStyle = 'rgba(245,247,240,.85)';
    ctx.fillRect(left, y - hh / 2, fullWidth, hh);
  });
  ctx.fillStyle = 'rgba(10,30,5,.35)';
  ctx.beginPath();
  ctx.ellipse(50, arBase(di), archeryRadius(di) * 1.6, archeryRadius(di) * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  const trees = [];
  for (const side of [-1, 1]) {
    let zz = 2.6 + randomInt() * 0.4;
    while (zz < 45) {
      trees.push({ X: side * (1.05 + randomInt() * 0.25), z: zz, dark: randomInt() < 0.3 });
      trees.push({ X: side * (1.6 + randomInt() * 0.6), z: zz * (1.08 + randomInt() * 0.15), dark: true });
      if (AR.dx > 2)
        trees.push({
          X: side * (2.3 + randomInt() * 0.9),
          z: zz * (1.02 + randomInt() * 0.2),
          dark: randomInt() < 0.5,
        });
      zz *= 1.2 + randomInt() * 0.12;
    }
  }
  trees.sort((a, b) => b.z - a.z).forEach(t => tree(projectX(t.X, t.z), projectY(t.z), (2.5 * depth) / t.z, t.dark));
  return canvas;
}
/* target face + stand, drawn once per (distance, pixel scale) into a sprite; per frame it is one drawImage */
function arTargetSprite(distanceIndex, ps) {
  const radius = archeryRadius(distanceIndex),
    cy = archeryCenterY(distanceIndex),
    below = 1.25 * radius,
    base = arBase(distanceIndex),
    x0 = 50 - 1.45 * radius,
    y0 = cy - 1.45 * radius,
    w = 2.9 * radius,
    h = base + 0.25 * radius - y0;
  return arCacheGet(
    AR_CACHE.tg,
    distanceIndex + ':' + ps.toFixed(1),
    () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(w * ps);
      canvas.height = Math.ceil(h * ps);
      const ctx = canvas.getContext('2d');
      ctx.scale(ps, ps);
      ctx.translate(-x0, -y0);
      ctx.fillStyle = '#6B4524';
      [-0.8, 0.8].forEach(k => {
        ctx.fillRect(
          50 + k * radius - radius * 0.07,
          cy + below - radius * 0.1,
          radius * 0.14,
          base - (cy + below) + radius * 0.1,
        );
      });
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      [-0.8, 0.8].forEach(k =>
        ctx.fillRect(50 + k * radius + radius * 0.02, cy + below, radius * 0.05, base - (cy + below)),
      );
      ctx.strokeStyle = '#4E3219';
      ctx.lineWidth = radius * 0.07;
      ctx.beginPath();
      ctx.moveTo(50, cy);
      ctx.lineTo(50, base - radius * 0.05);
      ctx.moveTo(50 - radius * 0.8, base - radius * 0.35);
      ctx.lineTo(50 + radius * 0.8, base - radius * 0.35);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.fillRect(50 - below + radius * 0.06, cy - below + radius * 0.08, 2 * below, 2 * below);
      ctx.fillStyle = '#D9D9D4';
      ctx.fillRect(50 - below + radius * 0.03, cy - below + radius * 0.03, 2 * below, 2 * below);
      const gradient = ctx.createLinearGradient(50 - below, cy - below, 50 + below, cy + below);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(1, '#ECECE6');
      ctx.fillStyle = gradient;
      ctx.fillRect(50 - below, cy - below, 2 * below, 2 * below);
      ctx.fillStyle = 'rgba(0,0,0,.035)';
      for (let i = 0; i < 40; i++) {
        const yy = cy - below + (((i * 37) % 100) / 100) * 2 * below;
        ctx.fillRect(50 - below, yy, 2 * below, radius * 0.006);
      }
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].forEach(([sx, sy]) =>
        circ(ctx, 50 + sx * (below - radius * 0.07), cy + sy * (below - radius * 0.07), radius * 0.022, '#9A9A94'),
      );
      ctx.font = `800 ${(radius * 0.07).toFixed(2)}px Nunito,sans-serif`;
      ctx.fillStyle = '#8A8A84';
      ctx.textAlign = 'left';
      ctx.fillText('122 cm', 50 - below + radius * 0.12, cy + below - radius * 0.05);
      const cols = [
        '#F5F5F2',
        '#F5F5F2',
        '#1A1A1C',
        '#1A1A1C',
        '#1E9BE0',
        '#1E9BE0',
        '#E5322B',
        '#E5322B',
        '#F7D21E',
        '#F7D21E',
      ];
      for (let i = 0; i < 10; i++) {
        const r = radius * (1 - i * 0.1);
        circ(ctx, 50, cy, r, cols[i]);
        ctx.lineWidth = Math.max(0.04, radius * 0.012);
        ctx.strokeStyle = i === 3 || i === 2 ? '#9A9A9A' : '#1A1A1C';
        ctx.beginPath();
        ctx.arc(50, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(0,0,0,.45)';
      ctx.lineWidth = radius * 0.008;
      ctx.beginPath();
      ctx.moveTo(50 - radius * 0.03, cy);
      ctx.lineTo(50 + radius * 0.03, cy);
      ctx.moveTo(50, cy - radius * 0.03);
      ctx.lineTo(50, cy + radius * 0.03);
      ctx.stroke();
      ctx.font = `900 ${(radius * 0.055).toFixed(2)}px Nunito,sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 9; i++) {
        const r = radius * (0.95 - i * 0.1);
        ctx.fillStyle = i === 2 || i === 3 ? '#fff' : '#333';
        ctx.fillText(String(i + 1), 50 + r, cy);
        ctx.fillText(String(i + 1), 50 - r, cy);
      }
      return { cv: canvas, x0, y0, w, h };
    },
    6,
  );
}
function arStuck(ctx, x, y, radius, p) {
  const s = radius * 0.11;
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath();
  ctx.ellipse(x + s * 0.5, y + s * 0.6, s * 0.55, s * 0.35, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2A1A10';
  ctx.lineWidth = s * 0.35;
  ctx.beginPath();
  ctx.arc(x, y, s * 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
    ctx.strokeStyle = k === 0 ? '#F4F1EA' : '#D8231C';
    ctx.lineWidth = s * 0.42;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * s * 0.35, y + Math.sin(a) * s * 0.35);
    ctx.lineTo(x + Math.cos(a) * s * 1.25, y + Math.sin(a) * s * 1.25);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  circ(ctx, x, y, s * 0.34, '#B88A52');
  circ(ctx, x, y, s * 0.2, PLAYER_COLORS[p] || '#FF2D87');
}
/* arrow seen from behind (tail-on) + bow from behind */
function arTail(ctx, x, y, r, ang, al) {
  ctx.save();
  ctx.globalAlpha = al == null ? 1 : al;
  ctx.translate(x, y);
  ctx.strokeStyle = '#8A5A30';
  ctx.lineWidth = Math.max(0.2, r * 0.22);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(ang) * r * 1.5, Math.sin(ang) * r * 1.5);
  ctx.stroke();
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3;
    ctx.fillStyle = k ? '#F4F1EA' : '#D8231C';
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + 0.18) * r * 0.18, Math.sin(a + 0.18) * r * 0.18);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a - 0.18) * r * 0.18, Math.sin(a - 0.18) * r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)';
    ctx.lineWidth = Math.max(0.08, r * 0.05);
    ctx.stroke();
  }
  ctx.fillStyle = '#2B2B2E';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.15, r * 0.2), 0, 7);
  ctx.fill();
  ctx.restore();
}
function arBowBack(ctx, pull, Q, al) {
  /* bow held upright just left of the centre line, string pulled back toward you */
  ctx.save();
  ctx.globalAlpha = al;
  const gx = 44,
    top = 118,
    bot = 206,
    mid = 164,
    dx = pull * 1.2;
  ctx.strokeStyle = 'rgba(0,0,0,.25)';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx + 1.4, top + 1);
  ctx.quadraticCurveTo(gx - 7 - dx + 1, mid, gx + 1.4, bot);
  ctx.stroke();
  const gradient = ctx.createLinearGradient(gx - 8, 0, gx + 2, 0);
  gradient.addColorStop(0, '#7A4520');
  gradient.addColorStop(0.5, '#C98A4B');
  gradient.addColorStop(1, '#8A5A30');
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gx, top);
  ctx.quadraticCurveTo(gx - 7 - dx, mid, gx, bot);
  ctx.stroke();
  ctx.fillStyle = '#3A2414';
  ctx.fillRect(gx - 6.2 - dx * 0.9, mid - 7, 4.6, 14);
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.moveTo(gx, top);
  ctx.lineTo(50 + pull * 0.4, mid + 4 + pull * 4);
  ctx.lineTo(gx, bot);
  ctx.stroke();
  /* nocked arrow: shaft from your hand toward the sight, tail-on fletching nearest you */
  const tx = 50,
    ty = mid + 4 + pull * 4,
    ax = Q ? Q.x : 50,
    ay = Q ? Q.y : 110,
    ang = Math.atan2(ay - ty, ax - tx);
  ctx.strokeStyle = '#8A5A30';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx + Math.cos(ang) * (22 - pull * 4), ty + Math.sin(ang) * (22 - pull * 4));
  ctx.stroke();
  ctx.fillStyle = '#55555C';
  const hx = tx + Math.cos(ang) * (22 - pull * 4),
    hy = ty + Math.sin(ang) * (22 - pull * 4);
  ctx.beginPath();
  ctx.arc(hx, hy, 0.7, 0, 7);
  ctx.fill();
  arTail(ctx, tx, ty, 3.4 + pull * 1.2, ang, 1);
  ctx.restore();
}
let archeryAudioContext = null;
function arAudio() {
  try {
    const audio = window.AudioContext || window.webkitAudioContext;
    if (!audio || archeryAudioContext) return;
    archeryAudioContext = new audio();
  } catch (error) {
    report(error);
  }
}
function arAudioResume() {
  attempt(() => {
    if (archeryAudioContext && archeryAudioContext.state !== 'running') archeryAudioContext.resume();
  });
}
function arThud() {
  try {
    if (!archeryAudioContext) return;
    if (archeryAudioContext.state !== 'running') archeryAudioContext.resume();
    const t = archeryAudioContext.currentTime,
      oscillator = archeryAudioContext.createOscillator(),
      gain = archeryAudioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(140, t);
    oscillator.frequency.exponentialRampToValueAtTime(55, t + 0.12);
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    oscillator.connect(gain).connect(archeryAudioContext.destination);
    oscillator.start(t);
    oscillator.stop(t + 0.17);
  } catch (error) {
    report(error);
  }
}
function arBowDraw(ctx, nock) {
  ctx.save();
  ctx.strokeStyle = 'rgba(10,30,5,.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(87, 158);
  ctx.lineTo(96, 178);
  ctx.stroke();
  const gradient = ctx.createLinearGradient(80, 0, 100, 0);
  gradient.addColorStop(0, '#5A3A1E');
  gradient.addColorStop(0.5, '#8A5A30');
  gradient.addColorStop(1, '#4A2E16');
  if (nock) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(101, 152);
    ctx.lineTo(85.5, 125.5);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(100, 150.6);
    ctx.lineTo(85.6, 125.6);
    ctx.stroke();
    ctx.fillStyle = '#D8231C';
    ctx.beginPath();
    ctx.moveTo(96.6, 145.4);
    ctx.lineTo(101, 150);
    ctx.lineTo(99, 152);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(97, 146);
    ctx.lineTo(95, 151);
    ctx.lineTo(98.5, 151.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2B2B2E';
    ctx.beginPath();
    ctx.moveTo(82, 119.5);
    ctx.lineTo(88.6, 124.4);
    ctx.lineTo(83.6, 128.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4A4A50';
    ctx.beginPath();
    ctx.moveTo(82, 119.5);
    ctx.lineTo(86, 123);
    ctx.lineTo(83.6, 128.4);
    ctx.fill();
  }
  const lg = ctx.createLinearGradient(95, 0, 101, 0);
  lg.addColorStop(0, '#A0622E');
  lg.addColorStop(0.5, '#C98A4B');
  lg.addColorStop(1, '#7A4520');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(101, 84);
  ctx.quadraticCurveTo(95.4, 120, 96.4, 178);
  ctx.lineTo(101, 178);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3A2414';
  ctx.fillRect(96.4, 138, 4.6, 16);
  ctx.strokeStyle = 'rgba(0,0,0,.25)';
  ctx.lineWidth = 0.3;
  for (let y = 139; y < 154; y += 1.4) {
    ctx.beginPath();
    ctx.moveTo(96.4, y);
    ctx.lineTo(101, y + 0.6);
    ctx.stroke();
  }
  ctx.restore();
}
/* bow sprite: world rect x 78..102, y 80..180 rendered once per pixel scale (two variants: nocked / empty) */
function arBowSprite(ps, nock) {
  return arCacheGet(
    AR_CACHE.bow,
    ps.toFixed(1) + (nock ? 'n' : 'e'),
    () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(24 * ps);
      canvas.height = Math.ceil(100 * ps);
      const ctx = canvas.getContext('2d');
      ctx.scale(ps, ps);
      ctx.translate(-78, -80);
      arBowDraw(ctx, nock);
      return canvas;
    },
    4,
  );
}
function arWindPill(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,30,30,.74)';
  roundedRect(ctx, x - 13, y - 3.6, 26, 7.2, 3.6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 3px Nunito,sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`WIND ${w.v.toFixed(1)}`, x - 11, y + 0.2);
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.arc(x + 8.6, y, 2.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.translate(x + 8.6, y);
  ctx.rotate(w.a);
  ctx.fillStyle = '#FFD60A';
  ctx.beginPath();
  ctx.moveTo(2.2, 0);
  ctx.lineTo(-1.3, 1.4);
  ctx.lineTo(-0.6, 0);
  ctx.lineTo(-1.3, -1.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function arAvatar(ctx, x, y, p, label) {
  circ(ctx, x, y + 0.5, 6.6, 'rgba(0,0,0,.25)');
  circ(ctx, x, y, 6.4, '#fff');
  circ(ctx, x, y, 5.7, PLAYER_COLORS[p]);
  const gradient = ctx.createRadialGradient(x - 2, y - 2.5, 0, x, y, 6);
  gradient.addColorStop(0, 'rgba(255,255,255,.35)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, 5.7, 0, Math.PI * 2);
  ctx.fill();
  if (!CH.drawHead(ctx, p, x, y, 5.7)) {
    ctx.fillStyle = '#fff';
    ctx.font = '900 6px Nunito,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(nameOf(p).charAt(0).toUpperCase(), x, y + 2.1);
  }
  ctx.textAlign = 'center';
  ctx.font = '800 2.8px Nunito,sans-serif';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(0,0,0,.45)';
  ctx.lineWidth = 0.5;
  ctx.strokeText(label, x, y + 10.2);
  ctx.fillText(label, x, y + 10.2);
  ctx.textAlign = 'left';
}
function arChips(ctx, x, y, arr) {
  for (let i = 0; i < 3; i++) {
    const a = arr[i],
      cx = x + (i - 1) * 4.6;
    ctx.fillStyle = a ? 'rgba(255,255,255,.95)' : 'rgba(0,0,0,.28)';
    roundedRect(ctx, cx - 2, y, 4, 4, 1);
    ctx.fill();
    if (a) {
      ctx.fillStyle = a.s >= 9 ? '#C9A000' : a.s >= 7 ? '#E5322B' : a.s >= 5 ? '#1E7FC0' : '#222';
      ctx.font = '900 2.7px Nunito,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(a.s ? String(a.s) : 'M', cx, y + 3);
      ctx.textAlign = 'left';
    }
  }
}
/* static HUD (gear, set pill, avatars, chips, distance tag) rendered once per state into a canvas-sized layer */
function archeryHudLayer(view, game, set, cs) {
  const state = view.st,
    offsetX = AR.dx,
    offsetY = AR.dy,
    points = game.pts || { p1: 0, p2: 0 },
    opp = other(me),
    dist = AR.DIST[arDi(state.rp || state.myK != null ? set.n : cs.n)];
  const chips = p => (set[p] || []).map(a => a.s).join(',');
  const key =
    [
      view.canvas.width,
      view.canvas.height,
      offsetX.toFixed(2),
      offsetY.toFixed(2),
      cs.n,
      points.p1,
      points.p2,
      chips('p1'),
      chips('p2'),
      dist,
      me,
      nameOf('p1'),
      nameOf('p2'),
    ].join('|') + avatarKey();
  if (state.hud && state.hudKey === key) return state.hud;
  let hud = state.hud;
  if (!hud || hud.width !== view.canvas.width || hud.height !== view.canvas.height) {
    hud = document.createElement('canvas');
    hud.width = view.canvas.width;
    hud.height = view.canvas.height;
  }
  const ctx = hud.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, hud.width, hud.height);
  const ps = view.dpr * view.s;
  ctx.setTransform(ps, 0, 0, ps, 0, 0);
  ctx.translate(offsetX, 0);
  ctx.save();
  ctx.translate(-offsetX, 0);
  ctx.fillStyle = 'rgba(40,40,44,.55)';
  circ(ctx, 6.5, 8.5, 4.2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(6.5, 8.5, 1.6, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(6.5 + Math.cos(a) * 1.6, 8.5 + Math.sin(a) * 1.6);
    ctx.lineTo(6.5 + Math.cos(a) * 2.6, 8.5 + Math.sin(a) * 2.6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(38,44,52,.92)';
  roundedRect(ctx, 35, 1.6, 30, 13, 2.2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.12)';
  ctx.lineWidth = 0.3;
  roundedRect(ctx, 35, 1.6, 30, 13, 2.2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '900 2.8px Nunito,sans-serif';
  ctx.fillText(`SET ${cs.n || 1}`, 50, 5.6);
  ctx.font = '900 6.4px Nunito,sans-serif';
  ctx.fillText(`${points[me] || 0} - ${points[opp] || 0}`, 50, 12.6);
  ctx.textAlign = 'left';
  arAvatar(ctx, 25, 8.5, me, 'You');
  arAvatar(ctx, 75, 8.5, opp, nameOf(opp).slice(0, 10));
  arChips(ctx, 25, 21.5, set[me] || []);
  arChips(ctx, 75, 21.5, set[opp] || []);
  ctx.save();
  ctx.translate(8.5 - offsetX * 0.6, 148 + 2 * offsetY);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#8E1010';
  roundedRect(ctx, 0.4, 0.6, 16, 8, 1);
  ctx.fill();
  ctx.fillStyle = '#E01E1E';
  roundedRect(ctx, 0, 0, 16, 8, 1);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 5.4px Nunito,sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(dist * 0.3048)} m`, 8, 6); // metres like the TV
  ctx.restore();
  state.hud = hud;
  state.hudKey = key;
  return hud;
}
function arVignette(view) {
  const state = view.st,
    w = Math.ceil(view.canvas.width / 4),
    h = Math.ceil(view.canvas.height / 4);
  if (state.vig && state.vig.width === w && state.vig.height === h) return state.vig;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(
    w / 2,
    h * 0.45,
    Math.min(w, h) * 0.3,
    w / 2,
    h * 0.45,
    Math.max(w, h) * 0.62,
  );
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,.4)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  state.vig = canvas;
  return canvas;
}
const archeryTextWidth = (ctx, font, txt) => {
  const k = font + '|' + txt;
  let v = AR_CACHE.tw.get(k);
  if (v == null) {
    ctx.font = font;
    v = ctx.measureText(txt).width;
    AR_CACHE.tw.set(k, v);
    if (AR_CACHE.tw.size > 80) AR_CACHE.tw.delete(AR_CACHE.tw.keys().next().value);
  }
  return v;
};
const arEaseOut = e => 1 - Math.pow(1 - e, 3);
/*
 * background for a distance at this canvas size, cached; prewarm builds the next one off-frame so a
 * set change never stalls a moving frame
 */
function archeryBackgroundFor(view, distanceIndex) {
  const ps = view.dpr * view.s,
    offsetX = AR.dx,
    offsetY = AR.dy,
    wideWidth = 100 + 2 * offsetX,
    wideHeight = 178 + 2 * offsetY,
    bw = Math.min(2000, Math.round(wideWidth * ps * 1.5)),
    bh = Math.round((bw * wideHeight) / wideWidth);
  return arCacheGet(
    AR_CACHE.bg,
    [bw, bh, distanceIndex, offsetX.toFixed(2), offsetY.toFixed(2)].join(':'),
    () => archeryBackground(bw, bh, distanceIndex),
    3,
  );
}
function arPrewarm(view, di) {
  setTimeout(() => {
    if (view.alive) archeryBackgroundFor(view, di);
  }, 0);
}
const arPopPx = distanceIndex => archeryRadius(distanceIndex) * 0.42 * archeryZoom(distanceIndex) * 1.15;
function arWarm(view) {
  const ctx = view.ctx;
  if (!ctx) return;
  ctx.save();
  ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, 0, 0);
  ctx.globalAlpha = 0;
  for (let di = 0; di < 3; di++) {
    ctx.font = `900 ${arPopPx(di).toFixed(2)}px Nunito,sans-serif`;
    ctx.lineWidth = 1;
    ctx.strokeText('+0123456789LEFTRIGHTHOW', -500, -500);
    ctx.fillText('+0123456789LEFTRIGHTHOW', -500, -500);
  }
  ctx.font = '900 2.6px Nunito,sans-serif';
  ctx.strokeText('WIND', -500, -500);
  ctx.setLineDash([0.9, 0.7]);
  ctx.beginPath();
  ctx.arc(-500, -500, 2, 0, 6.28);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  arVignette(view);
}
const arHintSeen = () => {
    return Saved.get('gn-hint-archery') === '1';
  },
  arHintDone = () => {
    Saved.set('gn-hint-archery', '1');
  };
const arMissWord = (x, y) => (Math.abs(x) > Math.abs(y) ? (x < 0 ? 'LEFT' : 'RIGHT') : y < 0 ? 'HIGH' : 'LOW');
G.archery = {
  title: 'Archery',
  blurb: '3 rounds of 3 arrows. Read the wind and hit the gold.',
  modal() {
    return `<h2>New Archery</h2><p class="sub">Hold to draw, slide to aim, let go to shoot. 3 rounds of 3 arrows.</p>${startRow('archery')}`;
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub(game) {
    const points = game.pts || { p1: 0, p2: 0 },
      currentSet = arCurSet(game),
      m =
        game.status === 'active' && game.turn === me && game.msg && game.lastShot && game.lastShot.by !== me
          ? ' · ' + game.msg
          : '';
    return `Set ${currentSet ? currentSet.n : 1} · ${points[me] || 0} to ${points[other(me)] || 0}${m}`;
  },
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      s = arCurSet(game) || { n: 1, p1: [], p2: [] },
      points = game.pts || { p1: 0, p2: 0 };
    const count = (s[game.turn] || []).length;
    const top =
      game.status === 'done'
        ? winBanner(game, ` ${Math.max(points.p1, points.p2)} to ${Math.min(points.p1, points.p2)}`)
        : '';
    const sr =
      game.status === 'done'
        ? ''
        : can
          ? `Set ${s.n}, arrow ${Math.min(3, count + 1)} of 3. Hold to draw, drag to aim, let go to shoot`
          : `${nameHtml(game.turn)} is shooting set ${s.n}`;
    return `${head('Archery')}${top}<p class="sr-only" role="status">${sr}${game.msg ? '. ' + esc(game.msg) : ''}</p><div class="cvwrap arwrap bleed" id="cv-host"></div>${can && !arHintSeen() ? '<div class="arhint" aria-hidden="true">Hold to draw · drag to aim · let go</div>' : ''}${game.status === 'done' ? doneRow(game) : ''}`;
  },
  /* test / debug probes */
  _x: {
    get v() {
      return {
        arVignette,
        arHudLayer: archeryHudLayer,
        arTargetSprite,
        arBowSprite,
        arBg: archeryBackground,
        arAudio,
        AR_CACHE,
        arR: archeryRadius,
        AR,
      };
    },
  },
  dbg() {
    const current = canvasGame.cur,
      game = cur();
    if (!current || !game || game.type !== 'archery') return null;
    const state = current.st,
      currentSet = arCurSet(game),
      di = arDi(currentSet && currentSet.n);
    return {
      s: current.s,
      dx: AR.dx,
      dy: AR.dy,
      R: archeryRadius(di),
      cy: archeryCenterY(di),
      zz: archeryZoom(di) * 0.72,
      aim: state.aim ? { x: state.aim.x, y: state.aim.y, t: state.t - state.aim.t0 } : null,
      sway: state.aim ? this.cv.sway(current, di) : null,
      fly: state.fly ? state.fly.t : null,
      land: state.land ? state.land.t : null,
      hold: state.hold,
      rp: state.rp ? { t: state.rp.t, fired: !!state.rp.fired, landed: !!state.rp.landed } : null,
      cam: { z: +state.cam.z.toFixed(3), x: +state.cam.x.toFixed(2), y: +state.cam.y.toFixed(2) },
      raise: +state.raise.toFixed(3),
      gest: !!state.gest,
      pop: state.pop ? { t: state.pop.t, s: state.pop.s } : null,
      wind: ((currentSet && currentSet.w) || [])[Math.min(2, ((currentSet && currentSet[me]) || []).length)] || null,
      turn: game.turn,
      ls: game.lastShot && game.lastShot.id,
      tFly: state.tFly,
      tLand: state.tLand,
      sent: !!state.sent,
    };
  },
  shoot(view, aim) {
    const game = cur(),
      state = view.st;
    if (!game || game.type !== 'archery' || game.turn !== me || game.status !== 'active') return;
    const sets = clone(game.sets || []),
      k = sets.length - 1,
      set = sets[k],
      count = (set[me] || []).length;
    if (count >= 3) return;
    const distanceIndex = arDi(set.n),
      radius = archeryRadius(distanceIndex),
      cy = archeryCenterY(distanceIndex),
      w = (set.w || [])[count] || { v: 0, a: 0 },
      drift = arDrift(w, distanceIndex);
    const x = +((aim.x - 50) / radius + Math.cos(w.a) * drift).toFixed(3),
      y = +((aim.y - cy) / radius + Math.sin(w.a) * drift).toFixed(3),
      points = arScore(x, y);
    const shot = { id: shotId(), by: me, k, i: count, x, y, s: points, w };
    state.myK = k;
    state.tFly = performance.now();
    state.fly = {
      shot,
      t: 0,
      mine: true,
      onLand: () => {
        set[me] = [...(set[me] || []), { x, y, s: points }];
        const opp = other(me),
          pts = { ...(game.pts || { p1: 0, p2: 0 }) };
        const patch = {
          sets,
          lastShot: shot,
          msg: `${nameOf(me)} shot ${points === 10 ? 'a perfect 10' : points ? 'a ' + points : 'a miss'}`,
        };
        if (set[me].length < 3) {
          patch.turn = me;
        } else if ((set[opp] || []).length < 3) {
          patch.turn = opp;
          state.sentPending = true;
        } else {
          const a = arSum(set[me]),
            b = arSum(set[opp]);
          if (a > b) pts[me] += 2;
          else if (b > a) pts[opp] += 2;
          else {
            pts[me]++;
            pts[opp]++;
          }
          patch.pts = pts;
          const res = `Set ${set.n}: ${nameOf(me)} ${a}, ${nameOf(opp)} ${b}. ${a === b ? 'Split 1 each' : (a > b ? nameOf(me) : nameOf(opp)) + ' takes 2'}`;
          patch.msg = res;
          toast(res);
          const hi = Math.max(pts.p1, pts.p2);
          if (hi >= 6 && pts.p1 !== pts.p2) {
            patch.status = 'done';
            patch.winner = pts.p1 > pts.p2 ? 'p1' : 'p2';
          } else {
            sets.push(arNewSet(set.n + 1, me));
            patch.turn = me;
            arPrewarm(view, arDi(set.n + 1));
          }
          if (patch.turn !== me || patch.status === 'done') state.sentPending = true;
        }
        arHintDone();
        navigator.vibrate(points >= 9 ? [10, 30, 10] : 12);
        upd(game, patch);
      },
    };
  },
  after(game) {
    const host = document.getElementById('cv-host');
    if (!host || !canvasGame.cur) return;
    host.style.maxWidth = '';
    host.style.width = '';
    host.style.marginInline = '';
    const width = host.clientWidth,
      canvas = this.cv;
    const fit = h => {
      const k = Math.min(width / 100, h / 178);
      AR.dx = +((width / k - 100) / 2).toFixed(3);
      AR.dy = +((h / k - 178) / 2).toFixed(3);
      canvas.W = 100 + 2 * AR.dx;
      canvas.H = 178 + 2 * AR.dy;
      host.style.aspectRatio = `${canvas.W} / ${canvas.H}`;
      mountCanvas(game, canvas);
    };
    const h = archeryFreeHeight(host);
    if (width < 100 || h < 150) return;
    fit(h);
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) fit(h - over);
  },
  cv: {
    W: AR.W,
    H: AR.H,
    init(view, game) {
      view.stMe = me;
      G.archery._cv = view;
      view.st = {
        t: 0,
        cam: { z: 1, x: 50, y: 80 },
        aim: null,
        fly: null,
        land: null,
        rp: null,
        hold: 0,
        pop: null,
        myK: null,
        raise: 0,
        sent: null,
        sentPending: false,
        gest: false,
        ptr: null,
        last: null,
        rect: null,
        hud: null,
        hudKey: null,
        vig: null,
        seen: (() => {
          const sn = AR_SEEN.get(game.id),
            lastShot = game.lastShot;
          return lastShot && (lastShot.by === me || sn === lastShot.id || (sn == null && game.status !== 'active'))
            ? lastShot.id
            : sn;
        })(),
        ghost: null,
      };
      if (!view.arPtr) {
        view.arPtr = true;
        this.bind(view);
        setTimeout(() => {
          arAudio();
          arWarm(view);
        }, 30);
      }
    },
    /* Pointer handling owned by the game: capture on the canvas, rect cached at pointerdown (no layout reads in pointermove),
       pointercancel / lostpointercapture finish the gesture with the last known point so a held shot is never dropped. */
    bind(view) {
      const canvas = view.canvas;
      canvas.style.touchAction = 'none';
      const toW = event => {
        const rect = view.st.rect;
        return { x: (event.clientX - rect.l) / rect.s - AR.dx, y: (event.clientY - rect.t) / rect.s - AR.dy };
      };
      canvas.addEventListener(
        'pointerdown',
        event => {
          const state = view.st;
          if (!state || state.ptr != null) return;
          event.preventDefault();
          const rect = canvas.getBoundingClientRect();
          state.rect = { l: rect.left, t: rect.top, s: view.s };
          state.ptr = event.pointerId;
          state.lastP = toW(event);
          state.gest = true;
          attempt(() => canvas.setPointerCapture(event.pointerId));
          arAudioResume();
          G.archery.cv.pdown(view, state.lastP, cur());
        },
        { passive: false },
      );
      canvas.addEventListener(
        'pointermove',
        event => {
          const state = view.st;
          if (!state || state.ptr !== event.pointerId) return;
          event.preventDefault();
          state.lastP = toW(event);
          if (state.aim) G.archery.cv.pmove(view, state.lastP);
        },
        { passive: false },
      );
      const end = event => {
        const state = view.st;
        if (!state || state.ptr !== event.pointerId) return;
        const p = event.type === 'pointerup' ? toW(event) : state.lastP;
        state.ptr = null;
        G.archery.cv.pup(view, p, cur());
        state.gest = false;
        if (ui.needRender) {
          ui.needRender = false;
          render();
        }
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.addEventListener('lostpointercapture', end);
    },
    sync(view, game) {
      if (view.stMe !== me && !view.st.fly && !view.st.rp && !(view.st.hold > 0) && !view.st.gest) {
        this.init(view, game);
      }
      const state = view.st,
        lastShot = game.lastShot;
      if (!lastShot || lastShot.id === state.seen) return;
      state.seen = lastShot.id;
      AR_SEEN.set(game.id, lastShot.id);
      if (lastShot.by !== me && !state.fly) {
        state.rp = { shot: lastShot, t: 0 };
        state.aim = null;
        const k = lastShot.k,
          sets = game.sets || [];
        if (sets[k]) arPrewarm(view, arDi(sets[k].n));
        const cs = arCurSet(game);
        if (cs) arPrewarm(view, arDi(cs.n));
      }
    },
    disp(view, game) {
      const state = view.st,
        sets = game.sets || [];
      if (state.rp) return { set: sets[state.rp.shot.k], hide: state.rp.landed ? null : state.rp.shot };
      if (state.myK != null && sets[state.myK]) return { set: sets[state.myK], hide: null };
      if (game.status === 'active' && game.turn === me) return { set: arCurSet(game), hide: null };
      for (let k = sets.length - 1; k >= 0; k--) {
        const s = sets[k];
        if ((s.p1 || []).length || (s.p2 || []).length) return { set: s, hide: null };
      }
      return { set: sets[0] || { n: 1, p1: [], p2: [] }, hide: null };
    },
    /* slow sight drift: one cycle per 1.6 s on x, 2.3 s on y, amplitude grows with distance */
    sway(view, di) {
      const t = view.st.t,
        A = (0.06 + 0.03 * di) * archeryRadius(di),
        w = (Math.PI * 2) / AR.SWAY;
      return { x: Math.sin(t * w) * A, y: Math.sin(t * w * 0.7 + 1.1) * A * 0.7 };
    },
    step(view, dt) {
      const state = view.st,
        g = cur();
      state.t += dt;
      if (!g || g.type !== 'archery') return;
      const d = this.disp(view, g),
        distanceIndex = arDi(d.set && d.set.n),
        cy = archeryCenterY(distanceIndex),
        radius = archeryRadius(distanceIndex);
      let tz = 1,
        tx = 50,
        ty = 80,
        zoomSpeed = 5;
      const closeup = last => {
        tz = archeryZoom(distanceIndex) * 1.15;
        tx = 50 + last.shot.x * radius * 0.5;
        ty = cy + last.shot.y * radius * 0.5;
      };
      if (state.aim) {
        tz = archeryZoom(distanceIndex) * 0.72;
        tx = 50;
        ty = cy;
        zoomSpeed = 7;
      } else if (state.fly) {
        const fly = state.fly,
          e = Math.min(1, fly.t / AR.FLY),
          ee = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
        if (!fly.c0) fly.c0 = { z: state.cam.z, x: state.cam.x, y: state.cam.y };
        closeup(fly);
        state.cam.z = fly.c0.z + (tz - fly.c0.z) * ee;
        state.cam.x = fly.c0.x + (tx - fly.c0.x) * ee;
        state.cam.y = fly.c0.y + (ty - fly.c0.y) * ee;
        tz = state.cam.z;
        tx = state.cam.x;
        ty = state.cam.y;
        zoomSpeed = 60;
      } else if (state.land || state.hold > 0) {
        if (state.last && state.last.shot) closeup(state.last);
        zoomSpeed = 6;
      } else if (state.rp) {
        tz = archeryZoom(distanceIndex) * 0.72;
        tx = 50;
        ty = cy;
        zoomSpeed = 7;
      }
      const k = 1 - Math.exp(-dt * zoomSpeed);
      state.cam.z += (tz - state.cam.z) * k;
      state.cam.x += (tx - state.cam.x) * k;
      state.cam.y += (ty - state.cam.y) * k;
      const rt = state.aim ? 1 : 0;
      state.raise += (rt - state.raise) * (1 - Math.exp(-dt * 10));
      if (state.pop) state.pop.t += dt;
      if (state.land) {
        state.land.t += dt;
        if (state.land.t > AR.THUD) state.land = null;
      }
      if (state.tip) {
        state.tip.t += dt;
        if (state.tip.t > 1.6) state.tip = null;
      }
      if (state.sum) {
        state.sum.t += dt;
        if (state.sum.t > 3.2) state.sum = null;
      }
      if (state.rp) {
        const r = state.rp;
        r.t += dt;
        if (r.t > 0.7 && !r.fired) {
          r.fired = true;
          state.fly = {
            shot: r.shot,
            t: 0,
            mine: false,
            onLand: () => {
              r.landed = true;
            },
          };
        }
        if (r.t > 0.7 + AR.FLY + AR.HOLD + 0.3) {
          const shot = r.shot,
            arr = (((g.sets || [])[shot.k] || {})[shot.by] || []).map(o => o.s || 0);
          if (arr.length)
            state.sum = {
              t: 0,
              txt: `${nameOf(shot.by)}: ${arr.join(' + ')}${arr.length > 1 ? ' = ' + arr.reduce((x, y) => x + y, 0) : ''}`,
            };
          state.rp = null;
          state.pop = null;
          state.last = null;
        }
      }
      if (state.fly) {
        const fly = state.fly;
        fly.t += dt;
        if (fly.t >= AR.FLY) {
          state.fly = null;
          state.last = fly;
          state.tLand = performance.now();
          state.land = { t: 0, shot: fly.shot };
          if (fly.shot.s) arThud();
          attempt(() => {
            if (fly.shot.s >= 10) {
              hitFeel('win');
              if (fly.mine) throwConfetti(30);
            } else if (fly.shot.s >= 9) hitFeel('light');
          });
          state.pop = { s: fly.shot.s, t: 0, x: fly.shot.x, y: fly.shot.y, k: fly.shot.k };
          state.ghost = fly.mine ? fly.shot : null;
          if (fly.mine) state.hold = AR.HOLD;
          if (fly.onLand) fly.onLand();
        }
      }
      if (state.hold > 0) {
        state.hold -= dt;
        if (state.hold <= 0) {
          state.hold = 0;
          state.myK = null;
          state.last = null;
          state.pop = null;
          state.ghost = null;
          if (state.sentPending) {
            state.sentPending = false;
            state.sent = { t: 0 };
          }
        }
      }
      if (state.sent) {
        state.sent.t += dt;
        if (state.sent.t > 0.8) state.sent = null;
      }
    },
    pdown(view, p, game) {
      const state = view.st;
      if (p.x < 12 - AR.dx && p.y < 16 - AR.dy) {
        toast('Hold to draw, drag to aim, let go to shoot. Aim into the wind.');
        return;
      }
      if (
        !game ||
        game.turn !== me ||
        game.status !== 'active' ||
        state.fly ||
        state.hold > 0 ||
        state.rp ||
        state.land
      )
        return;
      const currentSet = arCurSet(game);
      if (!currentSet || (currentSet[me] || []).length >= 3) return;
      const di = arDi(currentSet.n),
        radius = archeryRadius(di),
        cy = archeryCenterY(di);
      state.aim = {
        x: 50 + (Math.random() - 0.5) * radius * 0.8,
        y: cy + (Math.random() - 0.5) * radius * 0.8,
        px: p.x,
        py: p.y,
        t0: state.t,
      };
    },
    pmove(view, p) {
      const state = view.st;
      if (!state.aim) return;
      const game = cur(),
        s = game && arCurSet(game),
        di = arDi(s && s.n),
        radius = archeryRadius(di),
        cy = archeryCenterY(di);
      const zz = archeryZoom(di) * 0.72;
      state.aim.x = Math.max(
        50 - 2 * radius,
        Math.min(50 + 2 * radius, state.aim.x + ((p.x - state.aim.px) / zz) * 0.8),
      );
      state.aim.y = Math.max(
        cy - 2 * radius,
        Math.min(cy + 2 * radius, state.aim.y + ((p.y - state.aim.py) / zz) * 0.8),
      );
      state.aim.px = p.x;
      state.aim.py = p.y;
    },
    pup(view, p, game) {
      const state = view.st,
        aim = state.aim;
      if (!aim) return;
      state.aim = null;
      if (state.t - aim.t0 < AR.MINHOLD) {
        state.tip = { t: 0, txt: 'Hold to draw, then let go' };
        return;
      }
      const currentGame = cur(),
        s = currentGame && arCurSet(currentGame),
        di = arDi(s && s.n),
        sw = this.sway(view, di),
        pt = { x: aim.x + sw.x, y: aim.y + sw.y };
      G.archery.shoot(view, pt);
    },
    draw(view, ctx) {
      const state = view.st,
        game = cur();
      if (!game || game.type !== 'archery') return;
      const W = 100,
        H = 178,
        offsetX = AR.dx,
        offsetY = AR.dy,
        ps = view.dpr * view.s;
      const d = this.disp(view, game),
        set = d.set || { n: 1, p1: [], p2: [] },
        distanceIndex = arDi(set.n),
        radius = archeryRadius(distanceIndex),
        cy = archeryCenterY(distanceIndex);
      const wideWidth = W + 2 * offsetX,
        wideHeight = H + 2 * offsetY,
        bg = archeryBackgroundFor(view, distanceIndex);
      ctx.save();
      ctx.translate(offsetX, offsetY);
      const cam = state.cam,
        z = cam.z;
      ctx.save();
      ctx.translate(50, 80);
      ctx.scale(z, z);
      ctx.translate(-cam.x, -cam.y);
      ctx.drawImage(bg, -offsetX, -offsetY, wideWidth, wideHeight);
      /* target: one deterministic thud nudge (150 ms) when an arrow lands, nothing random */
      const nudge = state.land ? Math.sin((Math.PI * state.land.t) / AR.THUD) * radius * 0.045 : 0;
      if (nudge) ctx.translate(0, nudge);
      const targetSprite = arTargetSprite(distanceIndex, Math.min(ps * archeryZoom(distanceIndex) * 1.2, 12));
      ctx.drawImage(targetSprite.cv, targetSprite.x0, targetSprite.y0, targetSprite.w, targetSprite.h);
      {
        const wob = state.tLand ? (performance.now() - state.tLand) / 1000 : 9,
          lastShot = game.lastShot;
        ['p1', 'p2'].forEach(p =>
          (set[p] || []).forEach((a, i) => {
            if (d.hide && d.hide.by === p && d.hide.i === i) return;
            if (Math.abs(a.x) > 1.25 || Math.abs(a.y) > 1.25) return;
            const x = 50 + a.x * radius,
              y = cy + a.y * radius;
            // the newest arrow quivers for half a second after it lands
            if (wob < 0.55 && lastShot && lastShot.by === p && i === (set[p] || []).length - 1) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(Math.sin(wob * 42) * 0.4 * (1 - wob / 0.55));
              ctx.translate(-x, -y);
              arStuck(ctx, x, y, radius, p);
              ctx.restore();
            } else arStuck(ctx, x, y, radius, p);
          }),
        );
      }
      if (
        state.ghost &&
        game.lastShot &&
        game.lastShot.id !== state.ghost.id &&
        set === (game.sets || [])[state.ghost.k] &&
        Math.abs(state.ghost.x) <= 1.25 &&
        Math.abs(state.ghost.y) <= 1.25
      )
        arStuck(ctx, 50 + state.ghost.x * radius, cy + state.ghost.y * radius, radius, me);
      if (nudge) ctx.translate(0, -nudge);
      ctx.restore();
      const toArcheryScreen = (x, y) => ({ x: 50 + (x - cam.x) * z, y: 80 + (y - cam.y) * z });
      /*
       * score pop (screen space, fixed glyph size per distance so the raster is pre-warmed): one 300
       * ms ease-out pop, held, then a 250 ms fade
       */
      if (state.pop) {
        const pop = state.pop,
          tot = AR.HOLD,
          al = Math.max(0, Math.min(1, (tot - pop.t) / 0.25));
        if (al > 0) {
          const e = Math.min(1, pop.t / AR.POP),
            sc = 0.5 + 0.5 * arEaseOut(e),
            Q = toArcheryScreen(50 + pop.x * radius, cy + pop.y * radius),
            px = arPopPx(distanceIndex),
            y = Q.y - px * 0.75 - arEaseOut(e) * px * 0.4;
          ctx.save();
          ctx.translate(Q.x, y);
          ctx.scale(sc, sc);
          ctx.globalAlpha = al;
          ctx.font = `900 ${px.toFixed(2)}px Nunito,sans-serif`;
          ctx.textAlign = 'center';
          ctx.lineJoin = 'round';
          ctx.lineWidth = px * 0.2;
          ctx.strokeStyle = 'rgba(40,25,0,.85)';
          const txt = pop.s ? '+' + pop.s : arMissWord(pop.x, pop.y);
          ctx.strokeText(txt, 0, 0);
          ctx.fillStyle = pop.s ? '#FFE135' : '#fff';
          ctx.fillText(txt, 0, 0);
          ctx.restore();
        }
      }
      /* flying arrow: leaves the bow on the centre line and flies away from you into the hit point */
      if (state.fly) {
        const fly = state.fly,
          e = Math.min(1, fly.t / AR.FLY),
          ee = 1 - Math.pow(1 - e, 1.6),
          fdi = arDi(((game.sets || [])[fly.shot.k] || {}).n),
          E = toArcheryScreen(
            50 + fly.shot.x * archeryRadius(fdi),
            archeryCenterY(fdi) + fly.shot.y * archeryRadius(fdi),
          ),
          S = { x: 50, y: 168 };
        /* straight away from the camera: perspective shrink toward the hit point, small gravity arc */
        const Q2 = 3.2,
          sc = d0 => 1 / (1 + d0 * Q2),
          s1 = sc(1),
          k = (sc(ee) - s1) / (1 - s1),
          kp = (sc(Math.max(0, ee - 0.06)) - s1) / (1 - s1),
          arc = Math.sin(e * Math.PI) * 5 * k,
          x = E.x + (S.x - E.x) * k,
          y = E.y + (S.y - E.y) * k - arc,
          px = E.x + (S.x - E.x) * kp,
          py = E.y + (S.y - E.y) * kp - Math.sin(Math.max(0, e - 0.06) * Math.PI) * 5 * kp,
          r = Math.max(0.45, 5.2 * sc(ee));
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.lineWidth = Math.max(0.2, r * 0.35);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.restore();
        arTail(ctx, x, y, r, Math.atan2(E.y - y, E.x - x), 1);
      }
      /* bow from behind (fades out when the camera zooms in on the target) */
      if (!state.fly && !state.rp && !state.land) {
        const myTurn = !game || game.status !== 'active' || game.turn === me;
        if (myTurn) {
          const pull = Math.min(1, Math.max(0, (state.hold || 0) / 0.6)),
            sw = state.aim ? this.sway(view, distanceIndex) : null,
            Q = state.aim ? toArcheryScreen(state.aim.x + sw.x, state.aim.y + sw.y) : null;
          arBowBack(ctx, pull, Q, 1);
        }
      }
      /* sight: fades in over 250 ms, follows the finger plus the slow drift; wind ghost ring shows where the arrow will land */
      if (state.aim) {
        const sw = this.sway(view, distanceIndex),
          aimPoint = toArcheryScreen(state.aim.x + sw.x, state.aim.y + sw.y),
          al = Math.min(1, (state.t - state.aim.t0) / 0.25);
        ctx.globalAlpha = al;
        ctx.strokeStyle = 'rgba(0,0,0,.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(aimPoint.x, aimPoint.y, 4.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.95)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.arc(aimPoint.x, aimPoint.y, 4.2, 0, Math.PI * 2);
        ctx.moveTo(aimPoint.x, aimPoint.y - 7);
        ctx.lineTo(aimPoint.x, aimPoint.y - 2.4);
        ctx.moveTo(aimPoint.x, aimPoint.y + 2.4);
        ctx.lineTo(aimPoint.x, aimPoint.y + 7);
        ctx.moveTo(aimPoint.x - 7, aimPoint.y);
        ctx.lineTo(aimPoint.x - 2.4, aimPoint.y);
        ctx.moveTo(aimPoint.x + 2.4, aimPoint.y);
        ctx.lineTo(aimPoint.x + 7, aimPoint.y);
        ctx.stroke();
        circ(ctx, aimPoint.x, aimPoint.y, 0.55, '#FF3B30');
        {
          const s2 = arCurSet(game),
            i2 = Math.min(2, ((s2 && s2[me]) || []).length),
            w = ((s2 && s2.w) || [])[i2] || { v: 0, a: 0 },
            dr = arDrift(w, distanceIndex) * radius * z;
          if (dr > 0.2) {
            const Gx = aimPoint.x + Math.cos(w.a) * dr,
              Gy = aimPoint.y + Math.sin(w.a) * dr;
            ctx.setLineDash([0.9, 0.7]);
            ctx.strokeStyle = 'rgba(255,214,10,.95)';
            ctx.lineWidth = 0.45;
            ctx.beginPath();
            ctx.arc(Gx, Gy, 2.4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.strokeStyle = 'rgba(255,214,10,.6)';
            ctx.lineWidth = 0.3;
            ctx.beginPath();
            ctx.moveTo(aimPoint.x, aimPoint.y);
            ctx.lineTo(Gx, Gy);
            ctx.stroke();
            circ(ctx, Gx, Gy, 0.45, '#FFD60A');
            ctx.font = '900 2.6px Nunito,sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 0.5;
            ctx.strokeStyle = 'rgba(0,0,0,.6)';
            ctx.strokeText('WIND', Gx, Gy + 5);
            ctx.fillStyle = '#FFD60A';
            ctx.fillText('WIND', Gx, Gy + 5);
            ctx.textAlign = 'left';
          }
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      /* vignette while drawn (pre-rendered, alpha follows the zoom) */
      if (z > 1.05) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = Math.min(1, (z - 1) / 1.6);
        ctx.drawImage(arVignette(view), 0, 0, view.canvas.width, view.canvas.height);
        ctx.restore();
      }
      /* bow: pinned to the real right edge, lifts and tilts with the hold (time-based) */
      if (false) {
        const raise = state.raise,
          ez = raise * raise * (3 - 2 * raise),
          nock = !state.fly && !(state.hold > 0) && !(state.rp && state.rp.fired),
          sp = arBowSprite(ps, nock);
        ctx.save();
        ctx.translate(2 * offsetX, 2 * offsetY);
        ctx.translate(-12 * ez, -16 * ez + (1 - ez) * 6);
        ctx.translate(92, 140);
        ctx.rotate(-0.12 * ez);
        ctx.translate(-92, -140);
        ctx.drawImage(sp, 78, 80, 24, 100);
        ctx.restore();
      }
      /* HUD layer (static parts) */
      const cs = arCurSet(game) || set;
      {
        const hl = archeryHudLayer(view, game, set, cs);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(hl, 0, 0);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(offsetX, 0);
      const tp = game.status === 'active' ? game.turn : me,
        wi = state.rp
          ? state.rp.shot.w
          : (state.pop || state.hold > 0) && state.last && state.last.shot.w
            ? state.last.shot.w
            : (cs.w || [])[Math.min(2, (cs[tp] || []).length)] || { v: 0, a: 0 };
      if (wi && game.status === 'active') {
        const bt = offsetY + cy - 1.25 * radius - 4.6,
          wy = z > 1.2 ? 30 : bt;
        arWindPill(ctx, 50, wy, wi);
      }
      {
        const cap = (txt, y, gold) => {
          const font = '900 3.6px Nunito,sans-serif',
            tw = archeryTextWidth(ctx, font, txt) + 8;
          ctx.save();
          ctx.font = font;
          ctx.fillStyle = 'rgba(0,0,0,.22)';
          roundedRect(ctx, 50 - tw / 2 + 0.2, y - 3.4 + 0.5, tw, 6.8, 3.4);
          ctx.fill();
          if (gold) {
            const gradient = ctx.createLinearGradient(0, y - 3.4, 0, y + 3.4);
            gradient.addColorStop(0, '#FFE680');
            gradient.addColorStop(0.5, '#F5B800');
            gradient.addColorStop(1, '#C98700');
            ctx.fillStyle = gradient;
          } else ctx.fillStyle = 'rgba(20,22,26,.78)';
          roundedRect(ctx, 50 - tw / 2, y - 3.4, tw, 6.8, 3.4);
          ctx.fill();
          ctx.fillStyle = gold ? '#5A3A00' : '#fff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, 50, y + 0.2);
          ctx.restore();
        };
        const bannerY = 2 * offsetY + 164;
        if (state.sent) cap('Sent', bannerY, false);
        else if (game.status === 'done')
          cap(
            game.winner === me ? 'You won!' : game.winner === 'tie' ? 'It’s a tie!' : `${nameOf(game.winner)} won!`,
            bannerY - 30,
            game.winner === me,
          );
        else if (game.turn !== me && !state.rp && !state.fly && state.hold <= 0 && !state.land)
          cap('Waiting for opponent...', bannerY);

        if (state.sum) cap(state.sum.txt, bannerY - 11, false);
        if (state.tip) cap(state.tip.txt, bannerY - 22, true);
      }
      if (state.rp && !state.rp.landed) {
        ctx.font = '900 3.4px Nunito,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = 'rgba(0,0,0,.55)';
        ctx.lineWidth = 0.6;
        const tx = `${nameOf(state.rp.shot.by)}’s arrow`;
        ctx.strokeText(tx, 50, offsetY + 40);
        ctx.fillText(tx, 50, offsetY + 40);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    },
  },
  async act(a, t, game) {
    if (a === 'archery-start' || a === 'archery-again') return this.start();
  },
};
