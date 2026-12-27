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
    try {
      return localStorage.getItem('gn-arch-seen-' + id);
    } catch (_) {
      return null;
    }
  },
  set(id, sid) {
    try {
      localStorage.setItem('gn-arch-seen-' + id, sid);
    } catch (e) {
      report(e);
    }
  },
};
const arZ = di => [2.6, 3.3, 4][di] || 2.6;
const arDi = n => Math.min(2, Math.max(0, (n || 1) - 1));
const arR = di => 47 / AR.ZT[di];
const arBase = di => AR.HY + AR.K / AR.ZT[di];
const arCY = di => arBase(di) - 2 * arR(di);
const arScore = (x, y) => {
  const d = Math.hypot(x, y);
  return d < 1 ? 10 - Math.floor(d * 10) : 0;
};
const arSum = a => (a || []).reduce((t, o) => t + (o.s || 0), 0);
const arDrift = (w, di) => w.v * 0.045 * (1 + di * 0.5);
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
function arFreeH(host) {
  const wrap = host.closest('.wrap'),
    v = host.parentNode;
  let after = 0;
  const gap = parseFloat(getComputedStyle(v).rowGap) || 0;
  for (let n = host.nextElementSibling; n; n = n.nextElementSibling) {
    if (getComputedStyle(n).position === 'fixed') continue;
    after += n.offsetHeight + gap;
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
const arCurSet = g => (g.sets || [])[(g.sets || []).length - 1] || null;
/*
 * iOS: a store update or relayout must not rebuild the view (and detach the canvas) while a finger is
 * on the field. Deferred renders run when the gesture ends.
 */
{
  around(render, (next, ...args) => {
    const cv = CV.cur;
    if (cv && cv.st && cv.st.gest && cur() && cur().type === 'archery') {
      ui.needRender = true;
      return;
    }
    return next(...args);
  });
}
/* module-level caches survive cvDestroy (practice hand-off re-creates the canvas) */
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
function arBg(w, h, di) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const X0 = -AR.dx,
    Y0 = -AR.dy,
    WW = 100 + 2 * AR.dx,
    HH = 178 + 2 * AR.dy;
  c.scale(w / WW, h / HH);
  c.translate(AR.dx, AR.dy);
  const { HY, K } = AR,
    rnd = arRng(7 + di),
    P = (X, z) => 50 + (X * K) / z,
    Y = z => HY + K / z;
  const sky = c.createLinearGradient(0, 0, 0, HY);
  sky.addColorStop(0, '#3F8FD8');
  sky.addColorStop(0.6, '#7DB8EA');
  sky.addColorStop(1, '#B9DCF5');
  c.fillStyle = sky;
  c.fillRect(X0, Y0, WW, HY + 1 - Y0);
  const cloud = (x, y, s) => {
    for (let i = 0; i < 9; i++) {
      const cx = x + (rnd() - 0.5) * s * 2.4,
        cy = y + (rnd() - 0.5) * s * 0.5,
        r = s * (0.45 + rnd() * 0.5);
      const g = c.createRadialGradient(cx, cy - r * 0.2, 0, cx, cy, r);
      g.addColorStop(0, 'rgba(255,255,255,.95)');
      g.addColorStop(0.6, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();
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
  const tree = (x, gy, s, dark) => {
    const tw = s * 0.07,
      th = s * 0.62;
    const tg = c.createLinearGradient(x - tw, 0, x + tw, 0);
    tg.addColorStop(0, '#4A3420');
    tg.addColorStop(0.5, '#7A5A38');
    tg.addColorStop(1, '#3A2816');
    c.fillStyle = tg;
    c.beginPath();
    c.moveTo(x - tw * 1.5, gy);
    c.lineTo(x - tw * 0.8, gy - th);
    c.lineTo(x + tw * 0.8, gy - th);
    c.lineTo(x + tw * 1.5, gy);
    c.fill();
    if (s > 5) {
      for (let k = 0; k < 7; k++) {
        const fx = (rnd() - 0.5) * 1.8;
        c.strokeStyle = rnd() < 0.5 ? 'rgba(30,18,8,.35)' : 'rgba(160,120,80,.22)';
        c.lineWidth = tw * (0.06 + rnd() * 0.08);
        c.beginPath();
        c.moveTo(x + fx * tw * 1.3, gy);
        c.quadraticCurveTo(x + fx * tw * 1.05 + (rnd() - 0.5) * tw * 0.3, gy - th * 0.5, x + fx * tw * 0.75, gy - th);
        c.stroke();
      }
    }
    c.strokeStyle = '#5A4028';
    c.lineWidth = tw * 0.6;
    c.beginPath();
    c.moveTo(x, gy - th * 0.75);
    c.lineTo(x - s * 0.16, gy - th - s * 0.1);
    c.moveTo(x, gy - th * 0.85);
    c.lineTo(x + s * 0.14, gy - th - s * 0.12);
    c.stroke();
    c.fillStyle = 'rgba(20,50,15,.3)';
    c.beginPath();
    c.ellipse(x, gy, s * 0.12, s * 0.02, 0, 0, Math.PI * 2);
    c.fill();
    const cy = gy - th - s * 0.2,
      cr = s * 0.36,
      pal = dark ? ['#2D5E1C', '#3B7424', '#4C8A2D', '#5E9E36'] : ['#3E7A22', '#55962E', '#72B23C', '#9CCB55'];
    for (let i = 0; i < 56; i++) {
      const a = rnd() * Math.PI * 2,
        d = Math.sqrt(rnd()) * cr * 0.9,
        bx = x + Math.cos(a) * d * 1.1,
        by = cy + Math.sin(a) * d * 0.9,
        br = cr * (0.2 + rnd() * 0.16),
        lv = Math.max(0, Math.min(3, Math.floor(((cy - by) / cr) * 2 + 1.6 + rnd() * 0.8)));
      c.fillStyle = pal[lv];
      c.beginPath();
      c.arc(bx, by, br, 0, Math.PI * 2);
      c.fill();
    }
    if (s > 4) {
      const n = Math.min(260, (s * s * 0.3) | 0);
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2,
          d = Math.sqrt(rnd()) * cr * 1.02,
          bx = x + Math.cos(a) * d * 1.1,
          by = cy + Math.sin(a) * d * 0.9,
          lit = (cy - by) / cr - ((bx - x) / cr) * 0.4 + (rnd() - 0.5) * 0.9,
          ls = Math.min(1.4, s * (0.008 + rnd() * 0.008));
        c.fillStyle =
          lit > 0.35
            ? rnd() < 0.5
              ? 'rgba(190,230,110,.55)'
              : 'rgba(150,205,80,.5)'
            : lit < -0.35
              ? 'rgba(18,48,12,.42)'
              : 'rgba(60,110,30,.35)';
        c.beginPath();
        c.ellipse(bx, by, ls * 1.7, ls * 0.8, rnd() * 3.14, 0, Math.PI * 2);
        c.fill();
      }
      for (let i = 0; i < 6; i++) {
        const a = rnd() * Math.PI * 2,
          d = cr * (0.35 + rnd() * 0.5),
          bx = x + Math.cos(a) * d,
          by = cy + Math.sin(a) * d * 0.8 + cr * 0.15;
        c.fillStyle = 'rgba(15,40,10,.28)';
        c.beginPath();
        c.ellipse(bx, by, cr * 0.09, cr * 0.06, rnd() * 3, 0, Math.PI * 2);
        c.fill();
      }
    }
  };
  const mtn = (base, amp, col, snow, seed) => {
    const r2 = arRng(seed);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(X0, HY);
    let pk = [];
    for (let x = Math.floor(X0); x <= 100 - X0 + 2; x += 2) {
      const h =
        amp * (0.45 + 0.55 * Math.abs(Math.sin(x * 0.07 + seed) * Math.cos(x * 0.031 + seed * 2))) + r2() * amp * 0.12;
      pk.push([x, base - h]);
      c.lineTo(x, base - h);
    }
    c.lineTo(100 - X0 + 2, HY);
    c.closePath();
    c.fill();
    if (snow) {
      c.fillStyle = 'rgba(255,255,255,.55)';
      pk.forEach(([x, y], i) => {
        if (i && base - y > amp * 0.8) {
          c.beginPath();
          c.moveTo(x - 1.6, y + 1.4);
          c.lineTo(x, y);
          c.lineTo(x + 1.6, y + 1.4);
          c.fill();
        }
      });
    }
    const hz2 = c.createLinearGradient(0, base - amp, 0, HY);
    hz2.addColorStop(0, 'rgba(185,220,245,0)');
    hz2.addColorStop(1, 'rgba(185,220,245,.55)');
    c.fillStyle = hz2;
    c.fillRect(X0, base - amp, WW, HY - base + amp);
  };
  mtn(HY, 24, '#9BB3CE', true, 3);
  mtn(HY, 15, '#7896B4', true, 9);
  mtn(HY, 7, '#5E7F86', false, 5);
  for (let x = X0 - 4; x < 104 - X0; x += 1.6) {
    const h = 3 + rnd() * 2.5;
    c.fillStyle = ['#3C6E2A', '#467A30', '#365F25'][Math.floor(rnd() * 3)];
    c.beginPath();
    c.arc(x, HY - h * 0.5, h * 0.7, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#3A6A26';
  c.fillRect(X0, HY - 1.6, WW, 1.7);
  let z = (K / (178 + AR.dy - HY)) * 0.999,
    j = 0;
  while (z < 70) {
    const z2 = z + 0.55,
      y1 = Y(z2),
      y2 = Y(z);
    c.fillStyle = j % 2 ? '#3C8C2C' : '#2F7724';
    c.fillRect(X0, y1, WW, y2 - y1 + 0.05);
    z = z2;
    j++;
    if (y2 - y1 < 0.12) break;
  }
  c.fillStyle = '#357F27';
  c.fillRect(X0, HY, WW, Y(z) - HY + 0.05);
  for (let i = 0; i < 1400; i++) {
    const y = HY + Math.pow(rnd(), 1.6) * (178 + AR.dy - HY),
      x = X0 + rnd() * WW,
      sz = 0.12 + ((y - HY) / (AR.H - HY)) * 0.35;
    c.fillStyle = rnd() < 0.5 ? 'rgba(10,40,8,.18)' : 'rgba(170,220,110,.14)';
    c.fillRect(x, y, sz, sz * 1.6);
  }
  const hz = c.createLinearGradient(0, HY, 0, HY + 10);
  hz.addColorStop(0, 'rgba(200,225,235,.45)');
  hz.addColorStop(1, 'rgba(200,225,235,0)');
  c.fillStyle = hz;
  c.fillRect(X0, HY, WW, 10);
  const zt = AR.ZT[di],
    line = (X, wd) => {
      c.fillStyle = 'rgba(245,247,240,.92)';
      c.beginPath();
      c.moveTo(P(X - wd, 0.6), Y(0.6));
      c.lineTo(P(X + wd, 0.6), Y(0.6));
      c.lineTo(P(X + wd, zt), Y(zt));
      c.lineTo(P(X - wd, zt), Y(zt));
      c.fill();
    };
  line(-0.6, 0.012);
  line(0.6, 0.012);
  line(0, 0.008);
  [1.08, 1.4].forEach(zz => {
    const y = Y(zz),
      hh = (0.035 * K) / zz;
    c.fillStyle = 'rgba(245,247,240,.85)';
    c.fillRect(X0, y - hh / 2, WW, hh);
  });
  c.fillStyle = 'rgba(10,30,5,.35)';
  c.beginPath();
  c.ellipse(50, arBase(di), arR(di) * 1.6, arR(di) * 0.18, 0, 0, Math.PI * 2);
  c.fill();
  const trees = [];
  for (const side of [-1, 1]) {
    let zz = 2.6 + rnd() * 0.4;
    while (zz < 45) {
      trees.push({ X: side * (1.05 + rnd() * 0.25), z: zz, dark: rnd() < 0.3 });
      trees.push({ X: side * (1.6 + rnd() * 0.6), z: zz * (1.08 + rnd() * 0.15), dark: true });
      if (AR.dx > 2) trees.push({ X: side * (2.3 + rnd() * 0.9), z: zz * (1.02 + rnd() * 0.2), dark: rnd() < 0.5 });
      zz *= 1.2 + rnd() * 0.12;
    }
  }
  trees.sort((a, b) => b.z - a.z).forEach(t => tree(P(t.X, t.z), Y(t.z), (2.5 * K) / t.z, t.dark));
  return cv;
}
/* target face + stand, drawn once per (distance, pixel scale) into a sprite; per frame it is one drawImage */
function arTargetSprite(di, ps) {
  const R = arR(di),
    cy = arCY(di),
    b = 1.25 * R,
    base = arBase(di),
    x0 = 50 - 1.45 * R,
    y0 = cy - 1.45 * R,
    w = 2.9 * R,
    h = base + 0.25 * R - y0;
  return arCacheGet(
    AR_CACHE.tg,
    di + ':' + ps.toFixed(1),
    () => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(w * ps);
      cv.height = Math.ceil(h * ps);
      const c = cv.getContext('2d');
      c.scale(ps, ps);
      c.translate(-x0, -y0);
      c.fillStyle = '#6B4524';
      [-0.8, 0.8].forEach(k => {
        c.fillRect(50 + k * R - R * 0.07, cy + b - R * 0.1, R * 0.14, base - (cy + b) + R * 0.1);
      });
      c.fillStyle = 'rgba(0,0,0,.25)';
      [-0.8, 0.8].forEach(k => c.fillRect(50 + k * R + R * 0.02, cy + b, R * 0.05, base - (cy + b)));
      c.strokeStyle = '#4E3219';
      c.lineWidth = R * 0.07;
      c.beginPath();
      c.moveTo(50, cy);
      c.lineTo(50, base - R * 0.05);
      c.moveTo(50 - R * 0.8, base - R * 0.35);
      c.lineTo(50 + R * 0.8, base - R * 0.35);
      c.stroke();
      c.fillStyle = 'rgba(0,0,0,.22)';
      c.fillRect(50 - b + R * 0.06, cy - b + R * 0.08, 2 * b, 2 * b);
      c.fillStyle = '#D9D9D4';
      c.fillRect(50 - b + R * 0.03, cy - b + R * 0.03, 2 * b, 2 * b);
      const pg = c.createLinearGradient(50 - b, cy - b, 50 + b, cy + b);
      pg.addColorStop(0, '#FFFFFF');
      pg.addColorStop(1, '#ECECE6');
      c.fillStyle = pg;
      c.fillRect(50 - b, cy - b, 2 * b, 2 * b);
      c.fillStyle = 'rgba(0,0,0,.035)';
      for (let i = 0; i < 40; i++) {
        const yy = cy - b + (((i * 37) % 100) / 100) * 2 * b;
        c.fillRect(50 - b, yy, 2 * b, R * 0.006);
      }
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].forEach(([sx, sy]) => circ(c, 50 + sx * (b - R * 0.07), cy + sy * (b - R * 0.07), R * 0.022, '#9A9A94'));
      c.font = `800 ${(R * 0.07).toFixed(2)}px Nunito,sans-serif`;
      c.fillStyle = '#8A8A84';
      c.textAlign = 'left';
      c.fillText('122 cm', 50 - b + R * 0.12, cy + b - R * 0.05);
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
        const r = R * (1 - i * 0.1);
        circ(c, 50, cy, r, cols[i]);
        c.lineWidth = Math.max(0.04, R * 0.012);
        c.strokeStyle = i === 3 || i === 2 ? '#9A9A9A' : '#1A1A1C';
        c.beginPath();
        c.arc(50, cy, r, 0, Math.PI * 2);
        c.stroke();
      }
      c.strokeStyle = 'rgba(0,0,0,.45)';
      c.lineWidth = R * 0.008;
      c.beginPath();
      c.moveTo(50 - R * 0.03, cy);
      c.lineTo(50 + R * 0.03, cy);
      c.moveTo(50, cy - R * 0.03);
      c.lineTo(50, cy + R * 0.03);
      c.stroke();
      c.font = `900 ${(R * 0.055).toFixed(2)}px Nunito,sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let i = 0; i < 9; i++) {
        const r = R * (0.95 - i * 0.1);
        c.fillStyle = i === 2 || i === 3 ? '#fff' : '#333';
        c.fillText(String(i + 1), 50 + r, cy);
        c.fillText(String(i + 1), 50 - r, cy);
      }
      return { cv, x0, y0, w, h };
    },
    6,
  );
}
function arStuck(c, x, y, R, p) {
  const s = R * 0.11;
  c.fillStyle = 'rgba(0,0,0,.28)';
  c.beginPath();
  c.ellipse(x + s * 0.5, y + s * 0.6, s * 0.55, s * 0.35, 0.5, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#2A1A10';
  c.lineWidth = s * 0.35;
  c.beginPath();
  c.arc(x, y, s * 0.2, 0, Math.PI * 2);
  c.stroke();
  c.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
    c.strokeStyle = k === 0 ? '#F4F1EA' : '#D8231C';
    c.lineWidth = s * 0.42;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * s * 0.35, y + Math.sin(a) * s * 0.35);
    c.lineTo(x + Math.cos(a) * s * 1.25, y + Math.sin(a) * s * 1.25);
    c.stroke();
  }
  c.lineCap = 'butt';
  circ(c, x, y, s * 0.34, '#B88A52');
  circ(c, x, y, s * 0.2, PCOL[p] || '#FF2D87');
}
/* arrow seen from behind (tail-on) + bow from behind */
function arTail(c, x, y, r, ang, al) {
  c.save();
  c.globalAlpha = al == null ? 1 : al;
  c.translate(x, y);
  c.strokeStyle = '#8A5A30';
  c.lineWidth = Math.max(0.2, r * 0.22);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(Math.cos(ang) * r * 1.5, Math.sin(ang) * r * 1.5);
  c.stroke();
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3;
    c.fillStyle = k ? '#F4F1EA' : '#D8231C';
    c.beginPath();
    c.moveTo(Math.cos(a + 0.18) * r * 0.18, Math.sin(a + 0.18) * r * 0.18);
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a - 0.18) * r * 0.18, Math.sin(a - 0.18) * r * 0.18);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)';
    c.lineWidth = Math.max(0.08, r * 0.05);
    c.stroke();
  }
  c.fillStyle = '#2B2B2E';
  c.beginPath();
  c.arc(0, 0, Math.max(0.15, r * 0.2), 0, 7);
  c.fill();
  c.restore();
}
function arBowBack(c, pull, Q, al) {
  /* bow held upright just left of the centre line, string pulled back toward you */
  c.save();
  c.globalAlpha = al;
  const gx = 44,
    top = 118,
    bot = 206,
    mid = 164,
    dx = pull * 1.2;
  c.strokeStyle = 'rgba(0,0,0,.25)';
  c.lineWidth = 3.6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(gx + 1.4, top + 1);
  c.quadraticCurveTo(gx - 7 - dx + 1, mid, gx + 1.4, bot);
  c.stroke();
  const lg = c.createLinearGradient(gx - 8, 0, gx + 2, 0);
  lg.addColorStop(0, '#7A4520');
  lg.addColorStop(0.5, '#C98A4B');
  lg.addColorStop(1, '#8A5A30');
  c.strokeStyle = lg;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(gx, top);
  c.quadraticCurveTo(gx - 7 - dx, mid, gx, bot);
  c.stroke();
  c.fillStyle = '#3A2414';
  c.fillRect(gx - 6.2 - dx * 0.9, mid - 7, 4.6, 14);
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.lineWidth = 0.35;
  c.beginPath();
  c.moveTo(gx, top);
  c.lineTo(50 + pull * 0.4, mid + 4 + pull * 4);
  c.lineTo(gx, bot);
  c.stroke();
  /* nocked arrow: shaft from your hand toward the sight, tail-on fletching nearest you */
  const tx = 50,
    ty = mid + 4 + pull * 4,
    ax = Q ? Q.x : 50,
    ay = Q ? Q.y : 110,
    ang = Math.atan2(ay - ty, ax - tx);
  c.strokeStyle = '#8A5A30';
  c.lineWidth = 1.1;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(tx, ty);
  c.lineTo(tx + Math.cos(ang) * (22 - pull * 4), ty + Math.sin(ang) * (22 - pull * 4));
  c.stroke();
  c.fillStyle = '#55555C';
  const hx = tx + Math.cos(ang) * (22 - pull * 4),
    hy = ty + Math.sin(ang) * (22 - pull * 4);
  c.beginPath();
  c.arc(hx, hy, 0.7, 0, 7);
  c.fill();
  arTail(c, tx, ty, 3.4 + pull * 1.2, ang, 1);
  c.restore();
}
let arAC = null;
function arAudio() {
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A || arAC) return;
    arAC = new A();
  } catch (e) {
    report(e);
  }
}
function arAudioResume() {
  try {
    if (arAC && arAC.state === 'suspended') arAC.resume();
  } catch (e) {
    report(e);
  }
}
function arThud() {
  try {
    if (!arAC) return;
    if (arAC.state === 'suspended') arAC.resume();
    const t = arAC.currentTime,
      o = arAC.createOscillator(),
      g = arAC.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.12);
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g).connect(arAC.destination);
    o.start(t);
    o.stop(t + 0.17);
  } catch (e) {
    report(e);
  }
}
function arBowDraw(c, nock) {
  c.save();
  c.strokeStyle = 'rgba(10,30,5,.35)';
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(87, 158);
  c.lineTo(96, 178);
  c.stroke();
  const sg = c.createLinearGradient(80, 0, 100, 0);
  sg.addColorStop(0, '#5A3A1E');
  sg.addColorStop(0.5, '#8A5A30');
  sg.addColorStop(1, '#4A2E16');
  if (nock) {
    c.lineCap = 'round';
    c.strokeStyle = sg;
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(101, 152);
    c.lineTo(85.5, 125.5);
    c.stroke();
    c.lineCap = 'butt';
    c.strokeStyle = 'rgba(255,255,255,.25)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(100, 150.6);
    c.lineTo(85.6, 125.6);
    c.stroke();
    c.fillStyle = '#D8231C';
    c.beginPath();
    c.moveTo(96.6, 145.4);
    c.lineTo(101, 150);
    c.lineTo(99, 152);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(97, 146);
    c.lineTo(95, 151);
    c.lineTo(98.5, 151.5);
    c.closePath();
    c.fill();
    c.fillStyle = '#2B2B2E';
    c.beginPath();
    c.moveTo(82, 119.5);
    c.lineTo(88.6, 124.4);
    c.lineTo(83.6, 128.4);
    c.closePath();
    c.fill();
    c.fillStyle = '#4A4A50';
    c.beginPath();
    c.moveTo(82, 119.5);
    c.lineTo(86, 123);
    c.lineTo(83.6, 128.4);
    c.fill();
  }
  const lg = c.createLinearGradient(95, 0, 101, 0);
  lg.addColorStop(0, '#A0622E');
  lg.addColorStop(0.5, '#C98A4B');
  lg.addColorStop(1, '#7A4520');
  c.fillStyle = lg;
  c.beginPath();
  c.moveTo(101, 84);
  c.quadraticCurveTo(95.4, 120, 96.4, 178);
  c.lineTo(101, 178);
  c.closePath();
  c.fill();
  c.fillStyle = '#3A2414';
  c.fillRect(96.4, 138, 4.6, 16);
  c.strokeStyle = 'rgba(0,0,0,.25)';
  c.lineWidth = 0.3;
  for (let y = 139; y < 154; y += 1.4) {
    c.beginPath();
    c.moveTo(96.4, y);
    c.lineTo(101, y + 0.6);
    c.stroke();
  }
  c.restore();
}
/* bow sprite: world rect x 78..102, y 80..180 rendered once per pixel scale (two variants: nocked / empty) */
function arBowSprite(ps, nock) {
  return arCacheGet(
    AR_CACHE.bow,
    ps.toFixed(1) + (nock ? 'n' : 'e'),
    () => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(24 * ps);
      cv.height = Math.ceil(100 * ps);
      const c = cv.getContext('2d');
      c.scale(ps, ps);
      c.translate(-78, -80);
      arBowDraw(c, nock);
      return cv;
    },
    4,
  );
}
function arWindPill(c, x, y, w) {
  c.save();
  c.fillStyle = 'rgba(30,30,30,.74)';
  rrect(c, x - 13, y - 3.6, 26, 7.2, 3.6);
  c.fill();
  c.fillStyle = '#fff';
  c.font = '900 3px Nunito,sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(`WIND ${w.v.toFixed(1)}`, x - 11, y + 0.2);
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.lineWidth = 0.35;
  c.beginPath();
  c.arc(x + 8.6, y, 2.7, 0, Math.PI * 2);
  c.stroke();
  c.translate(x + 8.6, y);
  c.rotate(w.a);
  c.fillStyle = '#FFD60A';
  c.beginPath();
  c.moveTo(2.2, 0);
  c.lineTo(-1.3, 1.4);
  c.lineTo(-0.6, 0);
  c.lineTo(-1.3, -1.4);
  c.closePath();
  c.fill();
  c.restore();
}
function arAvatar(c, x, y, p, label) {
  circ(c, x, y + 0.5, 6.6, 'rgba(0,0,0,.25)');
  circ(c, x, y, 6.4, '#fff');
  circ(c, x, y, 5.7, PCOL[p]);
  const g = c.createRadialGradient(x - 2, y - 2.5, 0, x, y, 6);
  g.addColorStop(0, 'rgba(255,255,255,.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, 5.7, 0, Math.PI * 2);
  c.fill();
  if (!CH.drawHead(c, p, x, y, 5.7)) {
    c.fillStyle = '#fff';
    c.font = '900 6px Nunito,sans-serif';
    c.textAlign = 'center';
    c.fillText(nameOf(p).charAt(0).toUpperCase(), x, y + 2.1);
  }
  c.textAlign = 'center';
  c.font = '800 2.8px Nunito,sans-serif';
  c.fillStyle = '#fff';
  c.strokeStyle = 'rgba(0,0,0,.45)';
  c.lineWidth = 0.5;
  c.strokeText(label, x, y + 10.2);
  c.fillText(label, x, y + 10.2);
  c.textAlign = 'left';
}
function arChips(c, x, y, arr) {
  for (let i = 0; i < 3; i++) {
    const a = arr[i],
      cx = x + (i - 1) * 4.6;
    c.fillStyle = a ? 'rgba(255,255,255,.95)' : 'rgba(0,0,0,.28)';
    rrect(c, cx - 2, y, 4, 4, 1);
    c.fill();
    if (a) {
      c.fillStyle = a.s >= 9 ? '#C9A000' : a.s >= 7 ? '#E5322B' : a.s >= 5 ? '#1E7FC0' : '#222';
      c.font = '900 2.7px Nunito,sans-serif';
      c.textAlign = 'center';
      c.fillText(a.s ? String(a.s) : 'M', cx, y + 3);
      c.textAlign = 'left';
    }
  }
}
/* static HUD (gear, set pill, avatars, chips, distance tag) rendered once per state into a canvas-sized layer */
function arHudLayer(cv, g, set, cs) {
  const st = cv.st,
    DX = AR.dx,
    DY = AR.dy,
    pt = g.pts || { p1: 0, p2: 0 },
    opp = other(me),
    dist = AR.DIST[arDi(st.rp || st.myK != null ? set.n : cs.n)];
  const chips = p => (set[p] || []).map(a => a.s).join(',');
  const key =
    [
      cv.canvas.width,
      cv.canvas.height,
      DX.toFixed(2),
      DY.toFixed(2),
      cs.n,
      pt.p1,
      pt.p2,
      chips('p1'),
      chips('p2'),
      dist,
      me,
      nameOf('p1'),
      nameOf('p2'),
    ].join('|') + wkAv();
  if (st.hud && st.hudKey === key) return st.hud;
  let lc = st.hud;
  if (!lc || lc.width !== cv.canvas.width || lc.height !== cv.canvas.height) {
    lc = document.createElement('canvas');
    lc.width = cv.canvas.width;
    lc.height = cv.canvas.height;
  }
  const c = lc.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, lc.width, lc.height);
  const ps = cv.dpr * cv.s;
  c.setTransform(ps, 0, 0, ps, 0, 0);
  c.translate(DX, 0);
  c.save();
  c.translate(-DX, 0);
  c.fillStyle = 'rgba(40,40,44,.55)';
  circ(c, 6.5, 8.5, 4.2);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.lineWidth = 0.5;
  c.beginPath();
  c.arc(6.5, 8.5, 1.6, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    c.beginPath();
    c.moveTo(6.5 + Math.cos(a) * 1.6, 8.5 + Math.sin(a) * 1.6);
    c.lineTo(6.5 + Math.cos(a) * 2.6, 8.5 + Math.sin(a) * 2.6);
    c.stroke();
  }
  c.restore();
  c.fillStyle = 'rgba(38,44,52,.92)';
  rrect(c, 35, 1.6, 30, 13, 2.2);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.12)';
  c.lineWidth = 0.3;
  rrect(c, 35, 1.6, 30, 13, 2.2);
  c.stroke();
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.font = '900 2.8px Nunito,sans-serif';
  c.fillText(`SET ${cs.n || 1}`, 50, 5.6);
  c.font = '900 6.4px Nunito,sans-serif';
  c.fillText(`${pt[me] || 0} - ${pt[opp] || 0}`, 50, 12.6);
  c.textAlign = 'left';
  arAvatar(c, 25, 8.5, me, 'You');
  arAvatar(c, 75, 8.5, opp, nameOf(opp).slice(0, 10));
  arChips(c, 25, 21.5, set[me] || []);
  arChips(c, 75, 21.5, set[opp] || []);
  c.save();
  c.translate(8.5 - DX * 0.6, 148 + 2 * DY);
  c.rotate(-0.04);
  c.fillStyle = '#8E1010';
  rrect(c, 0.4, 0.6, 16, 8, 1);
  c.fill();
  c.fillStyle = '#E01E1E';
  rrect(c, 0, 0, 16, 8, 1);
  c.fill();
  c.fillStyle = '#fff';
  c.font = '900 5.4px Nunito,sans-serif';
  c.textAlign = 'center';
  c.fillText(`${Math.round(dist * 0.3048)} m`, 8, 6); /* metres like the TV */
  c.restore();
  st.hud = lc;
  st.hudKey = key;
  return lc;
}
function arVignette(cv) {
  const st = cv.st,
    w = Math.ceil(cv.canvas.width / 4),
    h = Math.ceil(cv.canvas.height / 4);
  if (st.vig && st.vig.width === w && st.vig.height === h) return st.vig;
  const lc = document.createElement('canvas');
  lc.width = w;
  lc.height = h;
  const c = lc.getContext('2d');
  const v = c.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.3, w / 2, h * 0.45, Math.max(w, h) * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.4)');
  c.fillStyle = v;
  c.fillRect(0, 0, w, h);
  st.vig = lc;
  return lc;
}
const arTW = (c, font, txt) => {
  const k = font + '|' + txt;
  let v = AR_CACHE.tw.get(k);
  if (v == null) {
    c.font = font;
    v = c.measureText(txt).width;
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
function arBgFor(cv, di) {
  const ps = cv.dpr * cv.s,
    DX = AR.dx,
    DY = AR.dy,
    WW = 100 + 2 * DX,
    HH = 178 + 2 * DY,
    bw = Math.min(2000, Math.round(WW * ps * 1.5)),
    bh = Math.round((bw * HH) / WW);
  return arCacheGet(AR_CACHE.bg, [bw, bh, di, DX.toFixed(2), DY.toFixed(2)].join(':'), () => arBg(bw, bh, di), 3);
}
function arPrewarm(cv, di) {
  setTimeout(() => {
    try {
      if (cv.alive) arBgFor(cv, di);
    } catch (e) {
      report(e);
    }
  }, 0);
}
const arPopPx = di => arR(di) * 0.42 * arZ(di) * 1.15;
function arWarm(cv) {
  try {
    const c = cv.ctx;
    if (!c) return;
    c.save();
    c.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
    c.globalAlpha = 0;
    for (let di = 0; di < 3; di++) {
      c.font = `900 ${arPopPx(di).toFixed(2)}px Nunito,sans-serif`;
      c.lineWidth = 1;
      c.strokeText('+0123456789LEFTRIGHTHOW', -500, -500);
      c.fillText('+0123456789LEFTRIGHTHOW', -500, -500);
    }
    c.font = '900 2.6px Nunito,sans-serif';
    c.strokeText('WIND', -500, -500);
    c.setLineDash([0.9, 0.7]);
    c.beginPath();
    c.arc(-500, -500, 2, 0, 6.28);
    c.stroke();
    c.setLineDash([]);
    c.restore();
    arVignette(cv);
  } catch (e) {
    report(e);
  }
}
const arHintSeen = () => {
    try {
      return localStorage.getItem('gn-hint-archery') === '1';
    } catch (_) {
      return true;
    }
  },
  arHintDone = () => {
    try {
      localStorage.setItem('gn-hint-archery', '1');
    } catch (e) {
      report(e);
    }
  };
const arMissWord = (x, y) => (Math.abs(x) > Math.abs(y) ? (x < 0 ? 'LEFT' : 'RIGHT') : y < 0 ? 'HIGH' : 'LOW');
G.archery = {
  title: 'Archery',
  blurb: 'Sets of 3 arrows. Read the wind, first to 6 set points.',
  modal() {
    return `<h2>New Archery</h2><p class="sub">Hold to aim, let go to shoot. 3 arrows each per set, first to 6 set points.</p>${startRow('archery')}`;
  },
  async start() {
    await create(
      base('archery', { sets: [arNewSet(1, me)], pts: { p1: 0, p2: 0 }, turn: me, lastShot: null, msg: '' }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub(g) {
    const p = g.pts || { p1: 0, p2: 0 },
      s = arCurSet(g),
      m = g.status === 'active' && g.turn === me && g.msg && g.lastShot && g.lastShot.by !== me ? ' · ' + g.msg : '';
    return `Set ${s ? s.n : 1} · ${p[me] || 0} to ${p[other(me)] || 0}${m}`;
  },
  view(g) {
    const can = g.status === 'active' && g.turn === me,
      s = arCurSet(g) || { n: 1, p1: [], p2: [] },
      pt = g.pts || { p1: 0, p2: 0 };
    const i = (s[g.turn] || []).length;
    const top = g.status === 'done' ? winBanner(g, `, ${Math.max(pt.p1, pt.p2)} to ${Math.min(pt.p1, pt.p2)}`) : '';
    const sr =
      g.status === 'done'
        ? ''
        : can
          ? `Set ${s.n}, arrow ${Math.min(3, i + 1)} of 3. Hold to draw, drag to aim, let go to shoot`
          : `${nm(g.turn)} is shooting set ${s.n}`;
    return `${head('Archery')}${top}<p class="sr-only" role="status">${sr}${g.msg ? '. ' + esc(g.msg) : ''}</p><div class="cvwrap arwrap bleed" id="cv-host"></div>${can && !arHintSeen() ? '<div class="arhint" aria-hidden="true">Hold to draw · drag to aim · let go</div>' : ''}${g.status === 'done' ? doneRow(g) : ''}`;
  },
  /* test / debug probes */
  _x: {
    get v() {
      return { arVignette, arHudLayer, arTargetSprite, arBowSprite, arBg, arAudio, AR_CACHE, arR, AR };
    },
  },
  dbg() {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g || g.type !== 'archery') return null;
    const st = cv.st,
      s = arCurSet(g),
      di = arDi(s && s.n);
    return {
      s: cv.s,
      dx: AR.dx,
      dy: AR.dy,
      R: arR(di),
      cy: arCY(di),
      zz: arZ(di) * 0.72,
      aim: st.aim ? { x: st.aim.x, y: st.aim.y, t: st.t - st.aim.t0 } : null,
      sway: st.aim ? this.cv.sway(cv, di) : null,
      fly: st.fly ? st.fly.t : null,
      land: st.land ? st.land.t : null,
      hold: st.hold,
      rp: st.rp ? { t: st.rp.t, fired: !!st.rp.fired, landed: !!st.rp.landed } : null,
      cam: { z: +st.cam.z.toFixed(3), x: +st.cam.x.toFixed(2), y: +st.cam.y.toFixed(2) },
      raise: +st.raise.toFixed(3),
      gest: !!st.gest,
      pop: st.pop ? { t: st.pop.t, s: st.pop.s } : null,
      wind: ((s && s.w) || [])[Math.min(2, ((s && s[me]) || []).length)] || null,
      turn: g.turn,
      ls: g.lastShot && g.lastShot.id,
      tFly: st.tFly,
      tLand: st.tLand,
      sent: !!st.sent,
    };
  },
  shoot(cv, aim) {
    const g = cur(),
      st = cv.st;
    if (!g || g.type !== 'archery' || g.turn !== me || g.status !== 'active') return;
    const sets = clone(g.sets || []),
      k = sets.length - 1,
      set = sets[k],
      i = (set[me] || []).length;
    if (i >= 3) return;
    const di = arDi(set.n),
      R = arR(di),
      cy = arCY(di),
      w = (set.w || [])[i] || { v: 0, a: 0 },
      drift = arDrift(w, di);
    const x = +((aim.x - 50) / R + Math.cos(w.a) * drift).toFixed(3),
      y = +((aim.y - cy) / R + Math.sin(w.a) * drift).toFixed(3),
      sc = arScore(x, y);
    const shot = { id: shotId(), by: me, k, i, x, y, s: sc, w };
    st.myK = k;
    st.tFly = performance.now();
    st.fly = {
      shot,
      t: 0,
      mine: true,
      onLand: () => {
        set[me] = [...(set[me] || []), { x, y, s: sc }];
        const opp = other(me),
          pts = { ...(g.pts || { p1: 0, p2: 0 }) };
        const patch = {
          sets,
          lastShot: shot,
          msg: `${nameOf(me)} shot ${sc === 10 ? 'a perfect 10' : sc ? 'a ' + sc : 'a miss'}`,
        };
        if (set[me].length < 3) {
          patch.turn = me;
        } else if ((set[opp] || []).length < 3) {
          patch.turn = opp;
          st.sentPending = true;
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
            arPrewarm(cv, arDi(set.n + 1));
          }
          if (patch.turn !== me || patch.status === 'done') st.sentPending = true;
        }
        arHintDone();
        try {
          navigator.vibrate && navigator.vibrate(sc >= 9 ? [10, 30, 10] : 12);
        } catch (e) {
          report(e);
        }
        upd(g, patch);
      },
    };
  },
  after(g) {
    const host = document.getElementById('cv-host');
    if (!host || !CV.cur) return;
    host.style.maxWidth = '';
    host.style.width = '';
    host.style.marginInline = '';
    const w = host.clientWidth,
      sp = this.cv;
    const fit = h => {
      const k = Math.min(w / 100, h / 178);
      AR.dx = +((w / k - 100) / 2).toFixed(3);
      AR.dy = +((h / k - 178) / 2).toFixed(3);
      sp.W = 100 + 2 * AR.dx;
      sp.H = 178 + 2 * AR.dy;
      host.style.aspectRatio = `${sp.W} / ${sp.H}`;
      cvMount(g, sp);
    };
    const h = arFreeH(host);
    if (w < 100 || h < 150) return;
    fit(h);
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) fit(h - over);
  },
  cv: {
    W: AR.W,
    H: AR.H,
    init(cv, g) {
      cv.stMe = me;
      G.archery._cv = cv;
      cv.st = {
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
          const sn = AR_SEEN.get(g.id),
            ls = g.lastShot;
          return ls && (ls.by === me || sn === ls.id || (sn == null && g.status !== 'active')) ? ls.id : sn;
        })(),
        ghost: null,
      };
      if (!cv.arPtr) {
        cv.arPtr = true;
        this.bind(cv);
        setTimeout(() => {
          arAudio();
          arWarm(cv);
        }, 30);
      }
    },
    /* Pointer handling owned by the game: capture on the canvas, rect cached at pointerdown (no layout reads in pointermove),
       pointercancel / lostpointercapture finish the gesture with the last known point so a held shot is never dropped. */
    bind(cv) {
      const el = cv.canvas;
      el.style.touchAction = 'none';
      const toW = e => {
        const r = cv.st.rect;
        return { x: (e.clientX - r.l) / r.s - AR.dx, y: (e.clientY - r.t) / r.s - AR.dy };
      };
      el.addEventListener(
        'pointerdown',
        e => {
          const st = cv.st;
          if (!st || st.ptr != null) return;
          e.preventDefault();
          const r = el.getBoundingClientRect();
          st.rect = { l: r.left, t: r.top, s: cv.s };
          st.ptr = e.pointerId;
          st.lastP = toW(e);
          st.gest = true;
          try {
            el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          arAudioResume();
          G.archery.cv.pdown(cv, st.lastP, cur());
        },
        { passive: false },
      );
      el.addEventListener(
        'pointermove',
        e => {
          const st = cv.st;
          if (!st || st.ptr !== e.pointerId) return;
          e.preventDefault();
          st.lastP = toW(e);
          if (st.aim) G.archery.cv.pmove(cv, st.lastP);
        },
        { passive: false },
      );
      const end = e => {
        const st = cv.st;
        if (!st || st.ptr !== e.pointerId) return;
        const p = e.type === 'pointerup' ? toW(e) : st.lastP;
        st.ptr = null;
        G.archery.cv.pup(cv, p, cur());
        st.gest = false;
        if (ui.needRender) {
          ui.needRender = false;
          render();
        }
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('lostpointercapture', end);
    },
    sync(cv, g) {
      if (cv.stMe !== me && !cv.st.fly && !cv.st.rp && !(cv.st.hold > 0) && !cv.st.gest) {
        this.init(cv, g);
      }
      const st = cv.st,
        ls = g.lastShot;
      if (!ls || ls.id === st.seen) return;
      st.seen = ls.id;
      AR_SEEN.set(g.id, ls.id);
      if (ls.by !== me && !st.fly) {
        st.rp = { shot: ls, t: 0 };
        st.aim = null;
        const k = ls.k,
          sets = g.sets || [];
        if (sets[k]) arPrewarm(cv, arDi(sets[k].n));
        const cs = arCurSet(g);
        if (cs) arPrewarm(cv, arDi(cs.n));
      }
    },
    disp(cv, g) {
      const st = cv.st,
        sets = g.sets || [];
      if (st.rp) return { set: sets[st.rp.shot.k], hide: st.rp.landed ? null : st.rp.shot };
      if (st.myK != null && sets[st.myK]) return { set: sets[st.myK], hide: null };
      if (g.status === 'active' && g.turn === me) return { set: arCurSet(g), hide: null };
      for (let k = sets.length - 1; k >= 0; k--) {
        const s = sets[k];
        if ((s.p1 || []).length || (s.p2 || []).length) return { set: s, hide: null };
      }
      return { set: sets[0] || { n: 1, p1: [], p2: [] }, hide: null };
    },
    /* slow sight drift: one cycle per 1.6 s on x, 2.3 s on y, amplitude grows with distance */
    sway(cv, di) {
      const t = cv.st.t,
        A = (0.06 + 0.03 * di) * arR(di),
        w = (Math.PI * 2) / AR.SWAY;
      return { x: Math.sin(t * w) * A, y: Math.sin(t * w * 0.7 + 1.1) * A * 0.7 };
    },
    step(cv, dt) {
      const st = cv.st,
        g = cur();
      st.t += dt;
      if (!g || g.type !== 'archery') return;
      const d = this.disp(cv, g),
        di = arDi(d.set && d.set.n),
        cy = arCY(di),
        R = arR(di);
      let tz = 1,
        tx = 50,
        ty = 80,
        kk = 5;
      const closeup = f => {
        tz = arZ(di) * 1.15;
        tx = 50 + f.shot.x * R * 0.5;
        ty = cy + f.shot.y * R * 0.5;
      };
      if (st.aim) {
        tz = arZ(di) * 0.72;
        tx = 50;
        ty = cy;
        kk = 7;
      } else if (st.fly) {
        const f = st.fly,
          e = Math.min(1, f.t / AR.FLY),
          ee = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
        if (!f.c0) f.c0 = { z: st.cam.z, x: st.cam.x, y: st.cam.y };
        closeup(f);
        st.cam.z = f.c0.z + (tz - f.c0.z) * ee;
        st.cam.x = f.c0.x + (tx - f.c0.x) * ee;
        st.cam.y = f.c0.y + (ty - f.c0.y) * ee;
        tz = st.cam.z;
        tx = st.cam.x;
        ty = st.cam.y;
        kk = 60;
      } else if (st.land || st.hold > 0) {
        if (st.last && st.last.shot) closeup(st.last);
        kk = 6;
      } else if (st.rp) {
        tz = arZ(di) * 0.72;
        tx = 50;
        ty = cy;
        kk = 7;
      }
      const k = 1 - Math.exp(-dt * kk);
      st.cam.z += (tz - st.cam.z) * k;
      st.cam.x += (tx - st.cam.x) * k;
      st.cam.y += (ty - st.cam.y) * k;
      const rt = st.aim ? 1 : 0;
      st.raise += (rt - st.raise) * (1 - Math.exp(-dt * 10));
      if (st.pop) st.pop.t += dt;
      if (st.land) {
        st.land.t += dt;
        if (st.land.t > AR.THUD) st.land = null;
      }
      if (st.tip) {
        st.tip.t += dt;
        if (st.tip.t > 1.6) st.tip = null;
      }
      if (st.sum) {
        st.sum.t += dt;
        if (st.sum.t > 3.2) st.sum = null;
      }
      if (st.rp) {
        const r = st.rp;
        r.t += dt;
        if (r.t > 0.7 && !r.fired) {
          r.fired = true;
          st.fly = {
            shot: r.shot,
            t: 0,
            mine: false,
            onLand: () => {
              r.landed = true;
            },
          };
        }
        if (r.t > 0.7 + AR.FLY + AR.HOLD + 0.3) {
          const sh = r.shot,
            arr = (((g.sets || [])[sh.k] || {})[sh.by] || []).map(o => o.s || 0);
          if (arr.length)
            st.sum = {
              t: 0,
              txt: `${nameOf(sh.by)}: ${arr.join(' + ')}${arr.length > 1 ? ' = ' + arr.reduce((x, y) => x + y, 0) : ''}`,
            };
          st.rp = null;
          st.pop = null;
          st.last = null;
        }
      }
      if (st.fly) {
        const f = st.fly;
        f.t += dt;
        if (f.t >= AR.FLY) {
          st.fly = null;
          st.last = f;
          st.tLand = performance.now();
          st.land = { t: 0, shot: f.shot };
          if (f.shot.s) arThud();
          try {
            if (f.shot.s >= 10) {
              gnImpact('win');
              if (f.mine) gnConfetti(30);
            } else if (f.shot.s >= 9) gnImpact('light');
          } catch (e) {
            report(e);
          }
          st.pop = { s: f.shot.s, t: 0, x: f.shot.x, y: f.shot.y, k: f.shot.k };
          st.ghost = f.mine ? f.shot : null;
          if (f.mine) st.hold = AR.HOLD;
          if (f.onLand) f.onLand();
        }
      }
      if (st.hold > 0) {
        st.hold -= dt;
        if (st.hold <= 0) {
          st.hold = 0;
          st.myK = null;
          st.last = null;
          st.pop = null;
          st.ghost = null;
          if (st.sentPending) {
            st.sentPending = false;
            st.sent = { t: 0 };
          }
        }
      }
      if (st.sent) {
        st.sent.t += dt;
        if (st.sent.t > 0.8) st.sent = null;
      }
    },
    pdown(cv, p, g) {
      const st = cv.st;
      if (p.x < 12 - AR.dx && p.y < 16 - AR.dy) {
        toast('Hold to draw, drag to aim, let go to shoot. Aim into the wind.');
        return;
      }
      if (!g || g.turn !== me || g.status !== 'active' || st.fly || st.hold > 0 || st.rp || st.land) return;
      const s = arCurSet(g);
      if (!s || (s[me] || []).length >= 3) return;
      const di = arDi(s.n),
        R = arR(di),
        cy = arCY(di);
      st.aim = {
        x: 50 + (Math.random() - 0.5) * R * 0.8,
        y: cy + (Math.random() - 0.5) * R * 0.8,
        px: p.x,
        py: p.y,
        t0: st.t,
      };
    },
    pmove(cv, p) {
      const st = cv.st;
      if (!st.aim) return;
      const g2 = cur(),
        s = g2 && arCurSet(g2),
        di = arDi(s && s.n),
        R = arR(di),
        cy = arCY(di);
      const zz = arZ(di) * 0.72;
      st.aim.x = Math.max(50 - 2 * R, Math.min(50 + 2 * R, st.aim.x + ((p.x - st.aim.px) / zz) * 0.8));
      st.aim.y = Math.max(cy - 2 * R, Math.min(cy + 2 * R, st.aim.y + ((p.y - st.aim.py) / zz) * 0.8));
      st.aim.px = p.x;
      st.aim.py = p.y;
    },
    pup(cv, p, g) {
      const st = cv.st,
        a = st.aim;
      if (!a) return;
      st.aim = null;
      if (st.t - a.t0 < AR.MINHOLD) {
        st.tip = { t: 0, txt: 'Hold to draw, then let go' };
        return;
      }
      const g2 = cur(),
        s = g2 && arCurSet(g2),
        di = arDi(s && s.n),
        sw = this.sway(cv, di),
        pt = { x: a.x + sw.x, y: a.y + sw.y };
      G.archery.shoot(cv, pt);
    },
    draw(cv, c) {
      const st = cv.st,
        g = cur();
      if (!g || g.type !== 'archery') return;
      const W = 100,
        H = 178,
        DX = AR.dx,
        DY = AR.dy,
        ps = cv.dpr * cv.s;
      const d = this.disp(cv, g),
        set = d.set || { n: 1, p1: [], p2: [] },
        di = arDi(set.n),
        R = arR(di),
        cy = arCY(di);
      const WW = W + 2 * DX,
        HH = H + 2 * DY,
        bg = arBgFor(cv, di);
      c.save();
      c.translate(DX, DY);
      const cam = st.cam,
        z = cam.z;
      c.save();
      c.translate(50, 80);
      c.scale(z, z);
      c.translate(-cam.x, -cam.y);
      c.drawImage(bg, -DX, -DY, WW, HH);
      /* target: one deterministic thud nudge (150 ms) when an arrow lands, nothing random */
      const nudge = st.land ? Math.sin((Math.PI * st.land.t) / AR.THUD) * R * 0.045 : 0;
      if (nudge) c.translate(0, nudge);
      const tg = arTargetSprite(di, Math.min(ps * arZ(di) * 1.2, 12));
      c.drawImage(tg.cv, tg.x0, tg.y0, tg.w, tg.h);
      {
        const wob = st.tLand ? (performance.now() - st.tLand) / 1000 : 9,
          LS = g.lastShot;
        ['p1', 'p2'].forEach(p =>
          (set[p] || []).forEach((a, i) => {
            if (d.hide && d.hide.by === p && d.hide.i === i) return;
            if (Math.abs(a.x) > 1.25 || Math.abs(a.y) > 1.25) return;
            const x = 50 + a.x * R,
              y = cy + a.y * R;
            /* the newest arrow quivers for half a second after it lands */ if (
              wob < 0.55 &&
              LS &&
              LS.by === p &&
              i === (set[p] || []).length - 1
            ) {
              c.save();
              c.translate(x, y);
              c.rotate(Math.sin(wob * 42) * 0.4 * (1 - wob / 0.55));
              c.translate(-x, -y);
              arStuck(c, x, y, R, p);
              c.restore();
            } else arStuck(c, x, y, R, p);
          }),
        );
      }
      if (
        st.ghost &&
        g.lastShot &&
        g.lastShot.id !== st.ghost.id &&
        set === (g.sets || [])[st.ghost.k] &&
        Math.abs(st.ghost.x) <= 1.25 &&
        Math.abs(st.ghost.y) <= 1.25
      )
        arStuck(c, 50 + st.ghost.x * R, cy + st.ghost.y * R, R, me);
      if (nudge) c.translate(0, -nudge);
      c.restore();
      const toS = (x, y) => ({ x: 50 + (x - cam.x) * z, y: 80 + (y - cam.y) * z });
      /*
       * score pop (screen space, fixed glyph size per distance so the raster is pre-warmed): one 300
       * ms ease-out pop, held, then a 250 ms fade
       */
      if (st.pop) {
        const P = st.pop,
          tot = AR.HOLD,
          al = Math.max(0, Math.min(1, (tot - P.t) / 0.25));
        if (al > 0) {
          const e = Math.min(1, P.t / AR.POP),
            sc = 0.5 + 0.5 * arEaseOut(e),
            Q = toS(50 + P.x * R, cy + P.y * R),
            px = arPopPx(di),
            y = Q.y - px * 0.75 - arEaseOut(e) * px * 0.4;
          c.save();
          c.translate(Q.x, y);
          c.scale(sc, sc);
          c.globalAlpha = al;
          c.font = `900 ${px.toFixed(2)}px Nunito,sans-serif`;
          c.textAlign = 'center';
          c.lineJoin = 'round';
          c.lineWidth = px * 0.2;
          c.strokeStyle = 'rgba(40,25,0,.85)';
          const txt = P.s ? '+' + P.s : arMissWord(P.x, P.y);
          c.strokeText(txt, 0, 0);
          c.fillStyle = P.s ? '#FFE135' : '#fff';
          c.fillText(txt, 0, 0);
          c.restore();
        }
      }
      /* flying arrow: leaves the bow on the centre line and flies away from you into the hit point */
      if (st.fly) {
        const f = st.fly,
          e = Math.min(1, f.t / AR.FLY),
          ee = 1 - Math.pow(1 - e, 1.6),
          fdi = arDi(((g.sets || [])[f.shot.k] || {}).n),
          E = toS(50 + f.shot.x * arR(fdi), arCY(fdi) + f.shot.y * arR(fdi)),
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
        c.save();
        c.strokeStyle = 'rgba(255,255,255,.35)';
        c.lineWidth = Math.max(0.2, r * 0.35);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(x, y);
        c.stroke();
        c.restore();
        arTail(c, x, y, r, Math.atan2(E.y - y, E.x - x), 1);
      }
      /* bow from behind (fades out when the camera zooms in on the target) */
      if (!st.fly && !st.rp && !st.land) {
        const myTurn = !g || g.status !== 'active' || g.turn === me;
        if (myTurn) {
          const pull = Math.min(1, Math.max(0, (st.hold || 0) / 0.6)),
            sw = st.aim ? this.sway(cv, di) : null,
            Q = st.aim ? toS(st.aim.x + sw.x, st.aim.y + sw.y) : null;
          arBowBack(c, pull, Q, 1);
        }
      }
      /* sight: fades in over 250 ms, follows the finger plus the slow drift; wind ghost ring shows where the arrow will land */
      if (st.aim) {
        const sw = this.sway(cv, di),
          Q = toS(st.aim.x + sw.x, st.aim.y + sw.y),
          al = Math.min(1, (st.t - st.aim.t0) / 0.25);
        c.globalAlpha = al;
        c.strokeStyle = 'rgba(0,0,0,.35)';
        c.lineWidth = 1.1;
        c.beginPath();
        c.arc(Q.x, Q.y, 4.2, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.95)';
        c.lineWidth = 0.5;
        c.beginPath();
        c.arc(Q.x, Q.y, 4.2, 0, Math.PI * 2);
        c.moveTo(Q.x, Q.y - 7);
        c.lineTo(Q.x, Q.y - 2.4);
        c.moveTo(Q.x, Q.y + 2.4);
        c.lineTo(Q.x, Q.y + 7);
        c.moveTo(Q.x - 7, Q.y);
        c.lineTo(Q.x - 2.4, Q.y);
        c.moveTo(Q.x + 2.4, Q.y);
        c.lineTo(Q.x + 7, Q.y);
        c.stroke();
        circ(c, Q.x, Q.y, 0.55, '#FF3B30');
        {
          const s2 = arCurSet(g),
            i2 = Math.min(2, ((s2 && s2[me]) || []).length),
            w = ((s2 && s2.w) || [])[i2] || { v: 0, a: 0 },
            dr = arDrift(w, di) * R * z;
          if (dr > 0.2) {
            const Gx = Q.x + Math.cos(w.a) * dr,
              Gy = Q.y + Math.sin(w.a) * dr;
            c.setLineDash([0.9, 0.7]);
            c.strokeStyle = 'rgba(255,214,10,.95)';
            c.lineWidth = 0.45;
            c.beginPath();
            c.arc(Gx, Gy, 2.4, 0, Math.PI * 2);
            c.stroke();
            c.setLineDash([]);
            c.strokeStyle = 'rgba(255,214,10,.6)';
            c.lineWidth = 0.3;
            c.beginPath();
            c.moveTo(Q.x, Q.y);
            c.lineTo(Gx, Gy);
            c.stroke();
            circ(c, Gx, Gy, 0.45, '#FFD60A');
            c.font = '900 2.6px Nunito,sans-serif';
            c.textAlign = 'center';
            c.lineWidth = 0.5;
            c.strokeStyle = 'rgba(0,0,0,.6)';
            c.strokeText('WIND', Gx, Gy + 5);
            c.fillStyle = '#FFD60A';
            c.fillText('WIND', Gx, Gy + 5);
            c.textAlign = 'left';
          }
        }
        c.globalAlpha = 1;
      }
      c.restore();
      /* vignette while drawn (pre-rendered, alpha follows the zoom) */
      if (z > 1.05) {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = Math.min(1, (z - 1) / 1.6);
        c.drawImage(arVignette(cv), 0, 0, cv.canvas.width, cv.canvas.height);
        c.restore();
      }
      /* bow: pinned to the real right edge, lifts and tilts with the hold (time-based) */
      if (false) {
        const rz = st.raise,
          ez = rz * rz * (3 - 2 * rz),
          nock = !st.fly && !(st.hold > 0) && !(st.rp && st.rp.fired),
          sp = arBowSprite(ps, nock);
        c.save();
        c.translate(2 * DX, 2 * DY);
        c.translate(-12 * ez, -16 * ez + (1 - ez) * 6);
        c.translate(92, 140);
        c.rotate(-0.12 * ez);
        c.translate(-92, -140);
        c.drawImage(sp, 78, 80, 24, 100);
        c.restore();
      }
      /* HUD layer (static parts) */
      const cs = arCurSet(g) || set;
      {
        const hl = arHudLayer(cv, g, set, cs);
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(hl, 0, 0);
        c.restore();
      }
      c.save();
      c.translate(DX, 0);
      const tp = g.status === 'active' ? g.turn : me,
        wi = st.rp
          ? st.rp.shot.w
          : (st.pop || st.hold > 0) && st.last && st.last.shot.w
            ? st.last.shot.w
            : (cs.w || [])[Math.min(2, (cs[tp] || []).length)] || { v: 0, a: 0 };
      if (wi && g.status === 'active') {
        const bt = DY + cy - 1.25 * R - 4.6,
          wy = z > 1.2 ? 30 : bt;
        arWindPill(c, 50, wy, wi);
      }
      {
        const cap = (txt, y, gold) => {
          const font = '900 3.6px Nunito,sans-serif',
            tw = arTW(c, font, txt) + 8;
          c.save();
          c.font = font;
          c.fillStyle = 'rgba(0,0,0,.22)';
          rrect(c, 50 - tw / 2 + 0.2, y - 3.4 + 0.5, tw, 6.8, 3.4);
          c.fill();
          if (gold) {
            const gg = c.createLinearGradient(0, y - 3.4, 0, y + 3.4);
            gg.addColorStop(0, '#FFE680');
            gg.addColorStop(0.5, '#F5B800');
            gg.addColorStop(1, '#C98700');
            c.fillStyle = gg;
          } else c.fillStyle = 'rgba(20,22,26,.78)';
          rrect(c, 50 - tw / 2, y - 3.4, tw, 6.8, 3.4);
          c.fill();
          c.fillStyle = gold ? '#5A3A00' : '#fff';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(txt, 50, y + 0.2);
          c.restore();
        };
        const yb = 2 * DY + 164;
        if (st.sent) cap('Sent', yb, false);
        else if (g.status === 'done')
          cap(
            g.winner === me ? 'You won!' : g.winner === 'tie' ? 'Tie game' : `${nameOf(g.winner)} won`,
            yb - 30,
            g.winner === me,
          );
        else if (g.turn !== me && !st.rp && !st.fly && st.hold <= 0 && !st.land) cap('Waiting for opponent...', yb);

        if (st.sum) cap(st.sum.txt, yb - 11, false);
        if (st.tip) cap(st.tip.txt, yb - 22, true);
      }
      if (st.rp && !st.rp.landed) {
        c.font = '900 3.4px Nunito,sans-serif';
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.strokeStyle = 'rgba(0,0,0,.55)';
        c.lineWidth = 0.6;
        const tx = `${nameOf(st.rp.shot.by)}’s arrow`;
        c.strokeText(tx, 50, DY + 40);
        c.fillText(tx, 50, DY + 40);
        c.textAlign = 'left';
      }
      c.restore();
    },
  },
  async act(a, t, g) {
    if (a === 'archery-start' || a === 'archery-again') return this.start();
  },
};
