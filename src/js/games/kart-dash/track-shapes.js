/* Kart Dash: the tracks and the background behind them */
/* the track */
function build(r) {
  const segs = [],
    last = () => (segs.length ? segs[segs.length - 1].p2.w.y : 0);
  const add = (cu, y) => {
    const count = segs.length;
    segs.push({
      i: count,
      p1: { w: { y: last(), z: count * SEG }, s: {} },
      p2: { w: { y, z: (count + 1) * SEG }, s: {} },
      curve: cu,
      sp: [],
    });
  };
  const eIn = (a, b, p) => a + (b - a) * p * p,
    eIO = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
  const road = (en, ho, le, cu, hi) => {
    const y0 = last(),
      y1 = y0 + hi * SEG,
      T = en + ho + le;
    for (let i = 0; i < en; i++) add(eIn(0, cu, i / en), eIO(y0, y1, i / T));
    for (let i = 0; i < ho; i++) add(cu, eIO(y0, y1, (en + i) / T));
    for (let i = 0; i < le; i++) add(eIn(cu, 0, i / le), eIO(y0, y1, (en + ho + i) / T));
  };
  if (!(window.KartTracks && KartTracks.layout(road, last, SEG))) {
    road(0, 40, 0, 0, 0);
    road(25, 50, 25, 3, -10);
    road(20, 30, 20, 0, 8);
    road(25, 40, 25, 5, -14);
    road(15, 15, 15, 4, 0);
    road(15, 15, 15, -4, 0);
    road(30, 80, 30, 0, -20);
    road(25, 60, 25, 6, 16);
    road(20, 40, 20, -2, -10);
    for (let i = 0; i < 4; i++) road(10, 10, 10, 0, i % 2 ? -7 : 7);
    road(25, 70, 25, 4, 8);
    road(20, 30, 20, 2.5, 0);
    road(30, 40, 30, 0, -last() / SEG);
  }
  const count = segs.length,
    put = (n, k, x, w, solid) => segs[n % count].sp.push({ k, x, w, solid: !!solid });
  for (let n = 0; n < count; n++) {
    const segment = segs[n],
      curve = segment.curve;
    if (n % 3 === 0)
      for (const side of [-1, 1])
        if (r() < 0.7)
          put(
            n,
            ['tree1', 'tree2', 'tree3', 'palm'][Math.floor(r() * 4)],
            side * (1.85 + r() * 2.3),
            0.48 + r() * 0.3,
            1,
          );
    if (n % 2 === 1 && r() < 0.3)
      put(n, 'tree' + (1 + Math.floor(r() * 3)), (r() < 0.5 ? -1 : 1) * (4.2 + r() * 3), 0.65, 0);
    if (n % 2 === 0 && Math.abs(curve) >= 1.5) put(n, n % 4 ? 'fenceA' : 'fenceB', -Math.sign(curve) * 1.62, 0.5, 1);
    if (n % 5 === 0) for (const side of [-1, 1]) if (r() < 0.5) put(n, 'flw', side * (1.5 + r() * 0.4), 0.3, 0);
    if (Math.abs(curve) >= 2.5 && n % 6 === 0) put(n, 'cone', -Math.sign(curve) * 1.16, 0.07, 1);
    if (Math.abs(curve) >= 3.5 && n % 9 === 3) put(n, curve > 0 ? 'chevR' : 'chevL', -Math.sign(curve) * 1.32, 0.42, 1);
    if (n % 60 === 30) put(n, 'pipe', (n % 120 < 60 ? -1 : 1) * (1.45 + r() * 0.4), 0.22, 1);
    if (n % 140 === 70) put(n, 'stand', (n % 280 < 140 ? -1 : 1) * 2.3, 1.6, 1);
  }
  for (const [n, x, k] of [
    [30, -1.75, 'bb1'],
    [300, 1.8, 'bb2'],
    [620, -1.8, 'bb1'],
    [900, 1.8, 'bb2'],
  ])
    segs[n % count].sp.push({ k, x, w: 1.05, solid: true });
  for (let n = 0; n < count; n++)
    for (const p of segs[n].sp)
      if (/^(stand|bb|pipe|fence)/.test(p.k))
        for (let m = n - 3; m <= n + 3; m++) {
          const segment = segs[(m + count) % count];
          segment.sp = segment.sp.filter(
            t =>
              !/^(tree|palm)/.test(t.k) ||
              Math.sign(t.x) !== Math.sign(p.x) ||
              Math.abs(t.x - p.x) > (t.w + p.w) / 2 + 0.15,
          );
        }
  for (let n = 80; n < count - 20; n += 110) segs[n].boxes = [-0.66, -0.22, 0.22, 0.66].map(x => ({ x, gone: 0 }));
  for (let n = 60; n < count - 30; n += 70) {
    const x = [-0.55, 0, 0.55][Math.floor(r() * 3)],
      dx = (r() - 0.5) * 0.08;
    for (let k = 0; k < 6; k++) segs[n + k * 2].coins = [{ x: x + dx * k, id: n * 10 + k }];
  }
  for (let n = 170; n < count; n += 230) if (n < 380 || n > 530) segs[n].arch = 1;
  for (let n = KX.T0; n <= KX.T1; n++) {
    segs[n].tun = 1;
    segs[n].sp = [];
  }
  for (let n = KX.B0; n <= KX.B1; n++) {
    const segment = segs[n];
    segment.beach = 1;
    segment.sp = segment.sp
      .filter(p => p.x > 0 || (p.x > -1.3 && p.k.startsWith('fence')))
      .map(p => (p.k.startsWith('tree') ? { ...p, k: 'palm' } : p));
    if (n % 7 === 0 && r() < 0.8) segment.sp.push({ k: 'umb' + (n % 3), x: 1.7 + r() * 1.6, w: 0.55, solid: false });
  }
  for (let n = KX.T0 - 3; n < KX.T0; n++) segs[n].sp = segs[n].sp.filter(p => Math.abs(p.x) > 2.6);
  for (const [n, x] of [
    [95, 0],
    [255, 0.45],
    [420, -0.45],
    [560, 0],
    [700, 0.4],
    [880, -0.4],
    [1060, 0],
  ])
    for (let k = 0; k < 4; k++) if (segs[n + k]) segs[n + k].pad = x;
  for (const n of [200, 760, 1000, 1090])
    for (let k = 0; k < 3; k++) if (segs[n + k] && segs[n + k].pad === undefined) segs[n + k].ramp = 1;
  try {
    KartTracks.post(segs, r);
  } catch (error) {
    console.warn('k16', error);
  }
  segs[LINE].line = 1;
  return segs;
}
/* background */
const ART = {};
function pano(HY) {
  const c0 = paintTrackPanorama(HY);
  attempt(() => {
    if (window.KartPictures) KartPictures.pano(c0, HY);
  });
  return c0;
}
function paintTrackPanorama(horizonY) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = Math.round(horizonY + 50);
  const ctx = canvas.getContext('2d');
  let gradient = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
  gradient.addColorStop(0, '#2E8BFF');
  gradient.addColorStop(0.6, '#7FC8FF');
  gradient.addColorStop(1, '#D8F1FF');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1600, horizonY + 50);
  let s = 5;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  {
    const gradient = ctx.createRadialGradient(1250, horizonY * 0.28, 10, 1250, horizonY * 0.28, horizonY * 0.55);
    gradient.addColorStop(0, 'rgba(255,250,215,.95)');
    gradient.addColorStop(0.18, 'rgba(255,244,190,.55)');
    gradient.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1600, horizonY + 50);
  }
  ctx.fillStyle = '#BFD3F2';
  ctx.beginPath();
  ctx.moveTo(-50, horizonY + 10);
  for (let x = -50; x <= 1650; x += 8)
    ctx.lineTo(x, horizonY - 70 - 38 * Math.sin(x / 97) - 22 * Math.sin(x / 41 + 1.3));
  ctx.lineTo(1650, horizonY + 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.95)';
  for (let i = 0; i < 9; i++) {
    const x = random() * 1600,
      y = 30 + random() * horizonY * 0.4,
      k = 0.7 + random() * 0.8;
    ctx.beginPath();
    ctx.arc(x, y, 26 * k, 0, 7);
    ctx.arc(x + 30 * k, y - 12 * k, 34 * k, 0, 7);
    ctx.arc(x + 64 * k, y, 24 * k, 0, 7);
    ctx.rect(x, y, 64 * k, 24 * k);
    ctx.fill();
  }
  {
    const peaks = [];
    for (let x = -100; x <= 1700; x += 150 + random() * 90) peaks.push([x, horizonY - 110 - random() * 120]);
    ctx.fillStyle = '#9DB9E6';
    ctx.beginPath();
    ctx.moveTo(-100, horizonY + 10);
    for (let i = 0; i < peaks.length; i++) {
      const [x, y] = peaks[i],
        nx = peaks[i + 1] ? peaks[i + 1][0] : 1800;
      ctx.lineTo(x, y);
      ctx.lineTo((x + nx) / 2, horizonY - 40 - random() * 30);
    }
    ctx.lineTo(1800, horizonY + 10);
    ctx.fill();
    ctx.fillStyle = '#86A3D6';
    for (let i = 0; i < peaks.length; i++) {
      const [x, y] = peaks[i];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (horizonY + 10 - y) * 0.55, horizonY + 10);
      ctx.lineTo(x + (horizonY + 10 - y) * 0.12, horizonY + 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    for (const [x, y] of peaks) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 28, y + 34);
      ctx.lineTo(x - 12, y + 28);
      ctx.lineTo(x, y + 38);
      ctx.lineTo(x + 14, y + 27);
      ctx.lineTo(x + 30, y + 34);
      ctx.closePath();
      ctx.fill();
    }
  }
  {
    const cx = 1100,
      cy = horizonY - 34;
    ctx.fillStyle = '#E9E4F4';
    ctx.fillRect(cx - 60, cy - 40, 120, 40);
    for (const [x, h] of [
      [-60, 70],
      [-20, 92],
      [20, 92],
      [60, 70],
    ]) {
      ctx.fillStyle = '#E9E4F4';
      ctx.fillRect(cx + x - 12, cy - h, 24, h);
      ctx.fillStyle = '#E23B4A';
      ctx.beginPath();
      ctx.moveTo(cx + x - 16, cy - h);
      ctx.lineTo(cx + x, cy - h - 30);
      ctx.lineTo(cx + x + 16, cy - h);
      ctx.fill();
    }
    ctx.fillStyle = '#FFD24A';
    ctx.beginPath();
    ctx.arc(cx, cy - 60, 9, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#6B5B95';
    ctx.fillRect(cx - 10, cy - 24, 20, 24);
  }
  for (const [x, y, col] of [
    [300, horizonY * 0.35, '#FF4F7B'],
    [760, horizonY * 0.25, '#FFD24A'],
    [1400, horizonY * 0.4, '#3DD68C'],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(x, y, 22, 26, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.fillRect(x - 4, y - 26, 8, 52);
    ctx.strokeStyle = '#6B4A2A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 20);
    ctx.lineTo(x - 6, y + 38);
    ctx.moveTo(x + 12, y + 20);
    ctx.lineTo(x + 6, y + 38);
    ctx.stroke();
    ctx.fillStyle = '#8B5A2B';
    ctx.fillRect(x - 7, y + 36, 14, 10);
  }
  for (const [col, top, a, b, o, ph] of [
    ['#86D16F', '#A6E08A', 60, 140, horizonY - 40, 0],
    ['#55B550', '#79CC66', 40, 90, horizonY - 6, 2.1],
  ]) {
    const hy = x =>
      o -
      a * 0.6 * (0.5 + 0.5 * Math.sin(x / b + ph)) -
      a * 0.25 * (0.5 + 0.5 * Math.sin(x / (b * 0.43) + ph * 2)) -
      Math.sin(x / 53) * 4;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 50);
    for (let x = 0; x <= 1600; x += 8) ctx.lineTo(x, hy(x));
    ctx.lineTo(1600, horizonY + 50);
    ctx.fill();
    ctx.strokeStyle = top;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let x = 0; x <= 1600; x += 8) x ? ctx.lineTo(x, hy(x) + 2.5) : ctx.moveTo(x, hy(x) + 2.5);
    ctx.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const x = random() * 1600,
      y = horizonY - 4 + random() * 10,
      k = 0.5 + random() * 0.6;
    ctx.fillStyle = '#5E3519';
    ctx.fillRect(x - 1.5 * k, y - 2 * k, 3 * k, 6 * k);
    ctx.fillStyle = '#2F8A3A';
    ctx.beginPath();
    ctx.arc(x, y - 12 * k, 12 * k, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#4CAF4A';
    ctx.beginPath();
    ctx.arc(x - 3.5 * k, y - 15.5 * k, 6.5 * k, 0, 7);
    ctx.fill();
  }
  return canvas;
}
const FOG = [205, 232, 250],
  FC = {};
const fc = (hex, fog) => {
  if (window.KartTracks) hex = KartTracks.col(hex);
  const q = Math.round(fog * 24),
    k = hex + q;
  let v = FC[k];
  if (!v) {
    const n = parseInt(hex.slice(1), 16),
      m = q / 24;
    v = FC[k] =
      `rgb(${Math.round(lerp(n >> 16, FOG[0], m))},${Math.round(lerp((n >> 8) & 255, FOG[1], m))},${Math.round(lerp(n & 255, FOG[2], m))})`;
  }
  return v;
};
function poly(ctx, x1, y1, w1, x2, y2, w2, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x1 - w1, y1);
  ctx.lineTo(x2 - w2, y2);
  ctx.lineTo(x2 + w2, y2);
  ctx.lineTo(x1 + w1, y1);
  ctx.closePath();
  ctx.fill();
}
function drawClip(ctx, img, X, Y, w, h, clip) {
  if (w < 1) return;
  img = KX.mip(img, w * (KX.Z || 1));
  if (clip && Y + h > clip) {
    const vis = clip - Y;
    if (vis <= 0) return;
    ctx.drawImage(img, 0, 0, img.width, (img.height * vis) / h, X, Y, w, vis);
  } else ctx.drawImage(img, X, Y, w, h);
}
const RIVALS = [
  ['#3A86FF', '#3A2418'],
  ['#2EC4B6', '#E9C47E'],
  ['#FFD60A', '#1F1A17'],
  ['#8338EC', '#C2452D'],
  ['#FB8500', '#3A2418'],
  ['#06D6A0', '#F3DD9A'],
  ['#E63946', '#1F1A17'],
];
const placePictures = {};
function placeBadge(place) {
  const plateKey = place + (window.kartWordsHidden && kartWordsHidden() ? 'q' : '');
  if (placePictures[plateKey]) return placePictures[plateKey];
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  ctx.font = `900 128px ${FONT}`;
  const width = ctx.measureText(String(place)).width;
  ctx.font = `900 54px ${FONT}`;
  const suf = ['st', 'nd', 'rd'][place - 1] || 'th',
    w2 = ctx.measureText(suf).width;
  const w = Math.ceil(width + w2 + 50),
    h = 150;
  canvas.width = w * 2;
  canvas.height = h * 2;
  ctx.scale(2, 2);
  ctx.translate(14, 128);
  ctx.transform(1, 0, -0.16, 1, 0, 0);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const gradient = ctx.createLinearGradient(0, -110, 0, 0);
  if (place === 1) {
    gradient.addColorStop(0, '#FFF3A0');
    gradient.addColorStop(0.5, '#FFD24A');
    gradient.addColorStop(1, '#F59B1D');
  } else if (place <= 3) {
    gradient.addColorStop(0, '#E8F4FF');
    gradient.addColorStop(1, '#5FB0FF');
  } else if (window.kartWordsHidden && kartWordsHidden()) {
    const P5 = {
      4: ['#E6FFF8', '#5FD6BC'],
      5: ['#E8F4FF', '#5FA8F0'],
      6: ['#F2ECFF', '#9C80F0'],
      7: ['#FFEAF4', '#F07AB4'],
      8: ['#FFE8E8', '#EE6262'],
    }[place] || ['#FFFFFF', '#B8C2D6'];
    gradient.addColorStop(0, P5[0]);
    gradient.addColorStop(1, P5[1]);
  } else {
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(1, '#B8C2D6');
  }
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#1C1B3A';
  ctx.lineJoin = 'round';
  ctx.font = `900 128px ${FONT}`;
  ctx.strokeText(String(place), 0, 0);
  ctx.fillStyle = gradient;
  ctx.fillText(String(place), 0, 0);
  ctx.font = `900 54px ${FONT}`;
  ctx.strokeText(suf, width + 2, 0);
  ctx.fillText(suf, width + 2, 0);
  return (placePictures[plateKey] = { cv: canvas, w, h });
}

const KV = p => {
  if (window.buzzOn !== false && navigator.vibrate) navigator.vibrate(p);
};
