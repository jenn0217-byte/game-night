/* Jenga: draws the room and the blocks */
/*
 * 2.5D renderer: orthographic iso view. World x/y = floor plane (tower footprint 0..3), z = up.
 * Visible sides are +x (right) and +y (left).
 */
const TOWER_VIEW = { CX: 0.8660254, SY: 0.5, LH: 0.6, HA: 1.47, HB: 0.482, HC: 0.288, L: [-0.36, 0.52, 0.78] };
const towerView = { el: null, ctx: null, run: false, W: 0, H: 0, dpr: 1, room: null, roomKey: '', tex: null };
const towerRandom = seed => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
const towerHash = str => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const towerEase = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const towerRandomFrom = () => Math.random();
const towerVibrate = p => {
  navigator.vibrate(p);
};
const redrawTowerLater = () =>
  setTimeout(() => {
    const g = cur();
    if (g && g.type === 'tower') render();
  }, 0);
function towerNext(tower, level, i) {
  const nt = tower.slice();
  nt[level] = towerAfter(nt[level], i);
  const tp = nt.length - 1;
  let slot;
  if (nt[tp] === '111') {
    nt.push('100');
    slot = { lv: tp + 1, i: 0 };
  } else {
    slot = { lv: tp, i: nt[tp].indexOf('0') };
    nt[tp] = nt[tp].replace('0', '1');
  }
  return { nt, slot };
}
function towerBlock(level, i, seed) {
  const even = level % 2 === 0,
    z = level * TOWER_VIEW.LH + TOWER_VIEW.LH / 2,
    random = towerRandom((seed ^ Math.imul(level + 1, 2654435761) ^ Math.imul(i + 1, 40503)) >>> 0);
  random();
  const j1 = (random() - 0.5) * 0.04,
    j2 = (random() - 0.5) * 0.12,
    t = random(),
    warm = (random() - 0.5) * 10;
  return {
    p: even ? [1.5 + j2, i + 0.5 + j1, z] : [i + 0.5 + j1, 1.5 + j2, z],
    A: even ? [1, 0, 0] : [0, 1, 0],
    B: even ? [0, 1, 0] : [1, 0, 0],
    C: [0, 0, 1],
    ha: TOWER_VIEW.HA,
    hb: TOWER_VIEW.HB,
    hc: TOWER_VIEW.HC,
    rgb: [238 - 36 * t + warm, 214 - 54 * t + warm * 0.6, 172 - 66 * t],
    gv: (random() * 4) | 0,
    ev: (random() * 2) | 0,
    lv: level,
    i,
  };
}
function towerTexture() {
  if (towerView.tex) return towerView.tex;
  const mk = (w, h, f) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) f(ctx, w, h);
    return canvas;
  };
  const long = [0, 1, 2, 3].map(k =>
    mk(384, 72, (ctx, w, h) => {
      const r = towerRandom(91 + k * 977);
      for (let n = 0; n < 38; n++) {
        const y0 = r() * h,
          a = 0.6 + r() * 2.6,
          f = 0.004 + r() * 0.014,
          ph = r() * 6,
          dr = (r() - 0.5) * 12;
        ctx.strokeStyle = `rgba(${(96 + r() * 34) | 0},${(52 + r() * 22) | 0},18,${0.05 + r() * 0.17})`;
        ctx.lineWidth = 0.4 + r() * 1.7;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 6) {
          const py = y0 + a * Math.sin(px * f + ph) + (dr * px) / w;
          px ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      const cx0 = w * (0.2 + r() * 0.6),
        yy = h * (0.35 + r() * 0.35);
      for (let m = 0; m < 6; m++) {
        ctx.strokeStyle = `rgba(112,60,20,${0.07 + r() * 0.09})`;
        ctx.lineWidth = 0.7 + r() * 1.1;
        ctx.beginPath();
        for (let q = -1; q <= 1.001; q += 0.04) {
          const px = cx0 + q * (30 + m * 24) * 1.7,
            py = yy + (q * q - 0.55) * (8 + m * 5);
          q > -1 ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      for (let n = 0; n < 320; n++) {
        ctx.fillStyle = `rgba(86,46,14,${r() * 0.1})`;
        ctx.fillRect(r() * w, r() * h, 1 + r() * 4, 0.7);
      }
      if (k === 3) {
        const kx = w * 0.7,
          ky = h * 0.5;
        for (let m = 6; m > 0; m--) {
          ctx.strokeStyle = `rgba(90,45,12,${0.12 + m * 0.02})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(kx, ky, m * 2.6, m * 1.3, 0, 0, 7);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(80,40,10,.35)';
        ctx.beginPath();
        ctx.ellipse(kx, ky, 2.6, 1.3, 0, 0, 7);
        ctx.fill();
      }
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, 'rgba(255,248,232,.10)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }),
  );
  const end = [0, 1].map(k =>
    mk(96, 58, (ctx, w, h) => {
      const r = towerRandom(311 + k * 131);
      ctx.fillStyle = 'rgba(124,72,26,.16)';
      ctx.fillRect(0, 0, w, h);
      const ox = k ? w + 18 + r() * 20 : -18 - r() * 20,
        oy = h + 22 + r() * 26;
      for (let rad = 6; rad < 230; rad += 3 + r() * 5) {
        ctx.strokeStyle = `rgba(104,56,18,${0.07 + r() * 0.15})`;
        ctx.lineWidth = 0.5 + r() * 1.1;
        ctx.beginPath();
        ctx.arc(ox, oy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,240,215,.10)';
      ctx.lineWidth = 0.6;
      for (let n = 0; n < 10; n++) {
        const y = r() * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + (r() - 0.5) * 8);
        ctx.stroke();
      }
      for (let n = 0; n < 120; n++) {
        ctx.fillStyle = `rgba(80,40,12,${r() * 0.14})`;
        ctx.fillRect(r() * w, r() * h, 1, 1);
      }
    }),
  );
  return (towerView.tex = { long, end });
}
/* the room: wall, red sofa, plant, framed print, light hardwood. Cached per stage size; row A sits at the tower base. */
function towerRoom(width, height, dpr) {
  let ctx;
  const roomHeight = Math.round(height * 3),
    roomWidth = height * 2.2,
    canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(roomHeight * dpr);
  ctx = canvas.getContext('2d');
  if (!ctx) return { cv: canvas, A: roomWidth, RH: roomHeight };
  ctx.scale(dpr, dpr);
  const hz = roomWidth - height * 0.36,
    r = towerRandom(7331);
  let gradient = ctx.createLinearGradient(0, 0, 0, hz);
  gradient.addColorStop(0, '#D9CBB8');
  gradient.addColorStop(0.55, '#E9DFD1');
  gradient.addColorStop(1, '#E3D6C4');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, hz + 2);
  // the sun comes in through a window behind us: its light on the wall, four panes, leaning with the sun
  const sunOnWall = (x, y, w, h) => {
    const lean = h * 0.22;
    for (const [u, v] of [
      [0, 0],
      [0.52, 0],
      [0, 0.52],
      [0.52, 0.52],
    ]) {
      const px0 = x + u * w - v * lean,
        py0 = y + v * h,
        gradient = ctx.createLinearGradient(px0, py0, px0 + w * 0.48, py0 + h * 0.48);
      gradient.addColorStop(0, 'rgba(255,248,226,.62)');
      gradient.addColorStop(1, 'rgba(255,240,206,.30)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(px0 + w * 0.48, py0 + h * 0.05);
      ctx.lineTo(px0 + w * 0.48 - lean * 0.48, py0 + h * 0.53);
      ctx.lineTo(px0 - lean * 0.48, py0 + h * 0.48);
      ctx.closePath();
      ctx.fill();
    }
  };
  sunOnWall(width * 0.62, hz - height * 0.72, width * 0.34, height * 0.56);
  const fx = width * 0.1,
    fy = hz - height * 0.7,
    frameWidth = width * 0.4,
    frameHeight = height * 0.25;
  for (let k = 0; k < 5; k++) {
    ctx.fillStyle = 'rgba(70,42,18,.055)';
    roundedRect(ctx, fx + 2 - k, fy + 5 - k, frameWidth + 4 + k * 2, frameHeight + 5 + k * 2, 4 + k);
    ctx.fill();
  }
  gradient = ctx.createLinearGradient(fx, fy, fx, fy + frameHeight);
  gradient.addColorStop(0, '#8E6440');
  gradient.addColorStop(0.08, '#74502F');
  gradient.addColorStop(1, '#583A21');
  ctx.fillStyle = gradient;
  ctx.fillRect(fx, fy, frameWidth, frameHeight);
  ctx.fillStyle = '#F7F1E6';
  ctx.fillRect(fx + 6, fy + 6, frameWidth - 12, frameHeight - 12);
  ctx.fillStyle = 'rgba(70,42,18,.16)';
  ctx.fillRect(fx + 6, fy + 6, frameWidth - 12, 3);
  ctx.fillRect(fx + 6, fy + 6, 3, frameHeight - 12);
  const ax = fx + frameWidth * 0.18,
    ay = fy + frameHeight * 0.18,
    artWidth = frameWidth * 0.64,
    artHeight = frameHeight * 0.64;
  ctx.fillStyle = '#EADFCB';
  ctx.fillRect(ax, ay, artWidth, artHeight);
  ctx.save();
  ctx.beginPath();
  ctx.rect(ax, ay, artWidth, artHeight);
  ctx.clip();
  ctx.fillStyle = '#9DB08F';
  ctx.beginPath();
  ctx.arc(ax + artWidth * 0.35, ay + artHeight * 0.62, artHeight * 0.42, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#D07A4E';
  ctx.beginPath();
  ctx.arc(ax + artWidth * 0.72, ay + artHeight * 0.95, artHeight * 0.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2F3F4A';
  ctx.fillRect(ax + artWidth * 0.55, ay + artHeight * 0.15, artWidth * 0.06, artHeight * 0.5);
  ctx.restore();
  const vanish = [width * 0.5, hz - height * 1.3];
  gradient = ctx.createLinearGradient(0, hz, 0, roomHeight);
  gradient.addColorStop(0, '#D9BB90');
  gradient.addColorStop(0.35, '#E6CCA2');
  gradient.addColorStop(1, '#D8B887');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, hz, width, roomHeight - hz);
  const xAt = (xb, roomHeight) => vanish[0] + ((xb - vanish[0]) * (roomHeight - vanish[1])) / (roomWidth - vanish[1]),
    plankWidth = width / 4.6;
  for (let plankX = -width * 1.2; plankX < width * 2.2; plankX += plankWidth) {
    const tone = r();
    ctx.fillStyle = `rgba(${tone < 0.5 ? 150 : 255},${tone < 0.5 ? 100 : 236},${tone < 0.5 ? 50 : 205},${0.05 + r() * 0.09})`;
    ctx.beginPath();
    ctx.moveTo(xAt(plankX, hz), hz);
    ctx.lineTo(xAt(plankX + plankWidth, hz), hz);
    ctx.lineTo(xAt(plankX + plankWidth, roomHeight), roomHeight);
    ctx.lineTo(xAt(plankX, roomHeight), roomHeight);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,78,36,.30)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xAt(plankX, hz), hz);
    ctx.lineTo(xAt(plankX, roomHeight), roomHeight);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130,86,40,.07)';
    ctx.lineWidth = 0.7;
    for (let g2 = 1; g2 < 5; g2++) {
      const xg = plankX + (plankWidth * g2) / 5 + (r() - 0.5) * 6;
      ctx.beginPath();
      ctx.moveTo(xAt(xg, hz), hz);
      ctx.lineTo(xAt(xg, roomHeight), roomHeight);
      ctx.stroke();
    }
    for (
      let y = hz + r() * height * 0.2;
      y < roomHeight;
      y += height * (0.22 + r() * 0.3) * ((y - vanish[1]) / (roomWidth - vanish[1]))
    ) {
      ctx.strokeStyle = 'rgba(110,70,30,.28)';
      ctx.beginPath();
      ctx.moveTo(xAt(plankX, y), y);
      ctx.lineTo(xAt(plankX + plankWidth, y), y);
      ctx.stroke();
    }
  }
  // the same window on the floor, drawn along the boards, and a little shade where the floor meets the wall
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  for (const [xa, xb] of [
    [width * 0.5, width * 0.78],
    [width * 0.82, width * 1.1],
  ])
    for (const [ya, yb] of [
      [hz + height * 0.1, hz + height * 0.2],
      [hz + height * 0.215, hz + height * 0.37],
    ]) {
      ctx.fillStyle = 'rgba(255,250,225,.6)';
      ctx.beginPath();
      ctx.moveTo(xAt(xa, ya), ya);
      ctx.lineTo(xAt(xb, ya), ya);
      ctx.lineTo(xAt(xb, yb) - width * 0.03, yb);
      ctx.lineTo(xAt(xa, yb) - width * 0.03, yb);
      ctx.closePath();
      ctx.fill();
    }
  ctx.restore();
  gradient = ctx.createLinearGradient(0, hz, 0, hz + height * 0.09);
  gradient.addColorStop(0, 'rgba(96,58,24,.30)');
  gradient.addColorStop(1, 'rgba(96,58,24,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, hz, width, height * 0.09);
  gradient = ctx.createLinearGradient(0, hz - height * 0.036, 0, hz);
  gradient.addColorStop(0, '#FFFDF8');
  gradient.addColorStop(0.16, '#F6F0E6');
  gradient.addColorStop(0.2, '#E6DCCB');
  gradient.addColorStop(0.3, '#F3ECE0');
  gradient.addColorStop(1, '#DED2BF');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, hz - height * 0.036, width, height * 0.036);
  ctx.fillStyle = 'rgba(80,50,24,.16)';
  ctx.fillRect(0, hz - height * 0.039, width, height * 0.004);
  ctx.fillStyle = 'rgba(80,50,24,.34)';
  ctx.fillRect(0, hz - 1, width, 2.5);
  gradient = ctx.createRadialGradient(width * 0.5, roomWidth, 0, width * 0.5, roomWidth, width * 0.85);
  gradient.addColorStop(0, 'rgba(255,250,236,.34)');
  gradient.addColorStop(1, 'rgba(255,250,236,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, hz, width, roomHeight - hz);
  const main = ctx,
    ly0 = hz - height * 0.75,
    ly1 = hz + height * 0.2,
    lk = 0.62 * Math.max(1, dpr / 2),
    lay = document.createElement('canvas');
  lay.width = Math.ceil(width * lk);
  lay.height = Math.ceil((ly1 - ly0) * lk);
  ctx = lay.getContext('2d') || main;
  ctx.scale(lk, lk);
  ctx.translate(0, -ly0);
  const sofaBottom = hz + height * 0.055,
    sx0 = -width * 0.08,
    sx1 = width * 0.7,
    arm = width * 0.1,
    sofaHeight = height;
  // a soft shadow under something standing on the floor: darkest where it touches
  const floorShade = (x, y, rx, ry, dark) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(66,34,14,${dark})`);
    gradient.addColorStop(0.6, `rgba(66,34,14,${dark * 0.7})`);
    gradient.addColorStop(1, 'rgba(66,34,14,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  // a puffy piece of the sofa: round shading, a dark seam around it and a lit upper edge
  const puff = (x, y, w, h, rad, [lit, mid, deep, seam]) => {
    ctx.save();
    roundedRect(ctx, x, y, w, h, rad);
    ctx.fillStyle = mid;
    ctx.fill();
    ctx.clip();
    let gradient = ctx.createLinearGradient(0, y, 0, y + h);
    gradient.addColorStop(0, lit);
    gradient.addColorStop(0.45, mid);
    gradient.addColorStop(1, deep);
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);
    gradient = ctx.createLinearGradient(x, 0, x + w, 0);
    const side = Math.min(0.2, (rad * 1.4) / w);
    gradient.addColorStop(0, 'rgba(60,8,10,.34)');
    gradient.addColorStop(side, 'rgba(60,8,10,0)');
    gradient.addColorStop(1 - side, 'rgba(60,8,10,0)');
    gradient.addColorStop(1, 'rgba(60,8,10,.34)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.translate(x + w * 0.62, y + h * 0.3);
    ctx.scale(w * 0.42, h * 0.38);
    gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, 'rgba(255,190,170,.30)');
    gradient.addColorStop(1, 'rgba(255,190,170,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    ctx.restore();
    ctx.strokeStyle = seam;
    ctx.lineWidth = Math.max(1.5, height * 0.004);
    roundedRect(ctx, x, y, w, h, rad);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,190,.42)';
    ctx.lineWidth = Math.max(1, height * 0.003);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + rad * 1.1, y + height * 0.006);
    ctx.lineTo(x + w - rad * 1.1, y + height * 0.006);
    ctx.stroke();
  };
  const RED = ['#DB554A', '#BE3831', '#8C2320', '#6B1817'],
    REDDARK = ['#A92F2A', '#93261F', '#6E1A18', '#561212'],
    mx = (sx0 + sx1) / 2;
  floorShade(mx, sofaBottom + height * 0.004, (sx1 - sx0) * 0.6, height * 0.05, 0.5);
  [sx0 + arm * 0.6, sx1 - arm * 0.6, mx].forEach(x => {
    gradient = ctx.createLinearGradient(x - 4, 0, x + 4, 0);
    gradient.addColorStop(0, '#7A4E30');
    gradient.addColorStop(1, '#3A2214');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x - width * 0.012, sofaBottom - height * 0.035);
    ctx.lineTo(x + width * 0.012, sofaBottom - height * 0.035);
    ctx.lineTo(x + width * 0.007, sofaBottom + height * 0.004);
    ctx.lineTo(x - width * 0.007, sofaBottom + height * 0.004);
    ctx.closePath();
    ctx.fill();
  });
  // back, two back cushions, the front board, two seats, then the arms
  const in0 = sx0 + arm * 0.72,
    in1 = sx1 - arm * 0.72;
  puff(in0, sofaBottom - sofaHeight * 0.325, in1 - in0, sofaHeight * 0.25, sofaHeight * 0.035, REDDARK);
  puff(in0 + 2, sofaBottom - sofaHeight * 0.305, mx - in0 - 3, sofaHeight * 0.19, sofaHeight * 0.034, RED);
  puff(mx + 1, sofaBottom - sofaHeight * 0.305, in1 - mx - 3, sofaHeight * 0.19, sofaHeight * 0.034, RED);
  const pillow = (x, y, w, h, turn, [lit, mid, deep]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    const shape = grow => {
      const a = w / 2 + grow,
        b = h / 2 + grow;
      ctx.beginPath();
      ctx.moveTo(-a, -b);
      ctx.quadraticCurveTo(0, -b * 0.8, a, -b);
      ctx.quadraticCurveTo(a * 0.86, 0, a, b);
      ctx.quadraticCurveTo(0, b * 0.9, -a, b);
      ctx.quadraticCurveTo(-a * 0.86, 0, -a, -b);
      ctx.closePath();
    };
    ctx.save();
    ctx.translate(width * 0.008, height * 0.01);
    shape(2);
    ctx.fillStyle = 'rgba(60,8,10,.30)';
    ctx.fill();
    ctx.restore();
    shape(0);
    const gradient = ctx.createRadialGradient(w * 0.12, -h * 0.18, 0, 0, 0, w * 0.72);
    gradient.addColorStop(0, lit);
    gradient.addColorStop(0.55, mid);
    gradient.addColorStop(1, deep);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = deep;
    ctx.lineWidth = Math.max(1.4, height * 0.0035);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  };
  pillow(sx0 + arm + width * 0.085, sofaBottom - sofaHeight * 0.185, width * 0.15, sofaHeight * 0.125, -0.18, [
    '#F6CB74',
    '#E4A93C',
    '#B87C20',
  ]);
  pillow(sx1 - arm - width * 0.075, sofaBottom - sofaHeight * 0.18, width * 0.13, sofaHeight * 0.115, 0.14, [
    '#FFFAF0',
    '#F1E6D2',
    '#CDBB9C',
  ]);
  puff(in0, sofaBottom - sofaHeight * 0.09, in1 - in0, sofaHeight * 0.07, sofaHeight * 0.014, REDDARK);
  puff(in0 + 2, sofaBottom - sofaHeight * 0.155, mx - in0 - 3, sofaHeight * 0.085, sofaHeight * 0.03, RED);
  puff(mx + 1, sofaBottom - sofaHeight * 0.155, in1 - mx - 3, sofaHeight * 0.085, sofaHeight * 0.03, RED);
  [sx0, sx1 - arm].forEach(x => puff(x, sofaBottom - sofaHeight * 0.215, arm, sofaHeight * 0.197, arm * 0.42, RED));
  const px = width * 0.9,
    potBottom = hz + height * 0.085,
    potHeight = height * 0.12,
    potWidth = width * 0.1,
    pbw = width * 0.075;
  // each leaf: its colour, its lit half, its shaded half
  const lc = [
    ['#2F7440', '#4C9A58', '#245C33'],
    ['#3E8549', '#62AE66', '#2F6C3B'],
    ['#4F9F56', '#7CC479', '#3C8546'],
    ['#2B673A', '#468F52', '#205230'],
    ['#5AAA5F', '#8ACD84', '#458F4D'],
  ];
  for (let k = 0; k < 15; k++) {
    const angle = -Math.PI * (0.16 + 0.68 * (k / 14)) + (r() - 0.5) * 0.25,
      len = height * (0.16 + r() * 0.17),
      bx = px + (r() - 0.5) * width * 0.04,
      by2 = potBottom - potHeight,
      tx = bx + Math.cos(angle) * len,
      ty = by2 + Math.sin(angle) * len;
    ctx.strokeStyle = '#3C6B34';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx, by2);
    ctx.quadraticCurveTo(bx + Math.cos(angle) * len * 0.4, by2 + Math.sin(angle) * len * 0.7, tx, ty);
    ctx.stroke();
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle + (Math.PI / 2) * (r() < 0.5 ? 0.15 : -0.15));

    const lw = height * (0.045 + r() * 0.025),
      leafLength = height * (0.07 + r() * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, leafLength * 0.2);
    ctx.bezierCurveTo(lw, leafLength * 0.1, lw * 0.9, -leafLength * 0.8, 0, -leafLength);
    ctx.bezierCurveTo(-lw * 0.9, -leafLength * 0.8, -lw, leafLength * 0.1, 0, leafLength * 0.2);
    const leafLit = ctx.createLinearGradient(-lw, -leafLength * 0.6, lw, -leafLength * 0.2);
    leafLit.addColorStop(0, lc[k % lc.length][1]);
    leafLit.addColorStop(0.49, lc[k % lc.length][0]);
    leafLit.addColorStop(0.51, lc[k % lc.length][2]);
    leafLit.addColorStop(1, lc[k % lc.length][0]);
    ctx.fillStyle = leafLit;
    ctx.fill();
    ctx.strokeStyle = 'rgba(22,58,30,.55)';
    ctx.lineWidth = Math.max(1, height * 0.0022);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,246,206,.5)';
    ctx.lineWidth = Math.max(0.8, height * 0.0016);
    ctx.beginPath();
    ctx.moveTo(0, leafLength * 0.15);
    ctx.lineTo(0, -leafLength * 0.9);
    for (const q of [0.2, 0.42, 0.62])
      for (const side of [-1, 1]) {
        ctx.moveTo(0, -leafLength * q);
        ctx.lineTo(side * lw * 0.52, -leafLength * (q + 0.16));
      }
    ctx.stroke();
    ctx.restore();
  }
  floorShade(px - width * 0.015, potBottom + height * 0.002, potWidth * 1.35, height * 0.032, 0.55);
  gradient = ctx.createLinearGradient(px - potWidth, 0, px + potWidth, 0);
  gradient.addColorStop(0, '#9A4926');
  gradient.addColorStop(0.18, '#C96C40');
  gradient.addColorStop(0.55, '#E08A5A');
  gradient.addColorStop(0.72, '#EDA073');
  gradient.addColorStop(0.82, '#CB6E43');
  gradient.addColorStop(1, '#8E4022');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(px - potWidth, potBottom - potHeight);
  ctx.lineTo(px + potWidth, potBottom - potHeight);
  ctx.lineTo(px + pbw, potBottom - height * 0.006);
  ctx.quadraticCurveTo(px, potBottom + height * 0.008, px - pbw, potBottom - height * 0.006);
  ctx.closePath();
  ctx.fill();
  // the rim throws a little shade on the pot and catches the light on top
  ctx.fillStyle = 'rgba(92,36,14,.38)';
  ctx.beginPath();
  ctx.moveTo(px - potWidth, potBottom - potHeight * 0.86);
  ctx.lineTo(px + potWidth, potBottom - potHeight * 0.86);
  ctx.lineTo(px + potWidth * 0.965, potBottom - potHeight * 0.74);
  ctx.lineTo(px - potWidth * 0.965, potBottom - potHeight * 0.74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = gradient;
  roundedRect(
    ctx,
    px - potWidth * 1.08,
    potBottom - potHeight * 1.04,
    potWidth * 2.16,
    potHeight * 0.2,
    potHeight * 0.05,
  );
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,222,196,.6)';
  ctx.lineWidth = Math.max(1, height * 0.003);
  ctx.beginPath();
  ctx.moveTo(px - potWidth * 1.02, potBottom - potHeight * 1.02);
  ctx.lineTo(px + potWidth * 1.02, potBottom - potHeight * 1.02);
  ctx.stroke();
  ctx = main;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lay, 0, ly0, width, ly1 - ly0);
  gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, 'rgba(40,24,10,.16)');
  gradient.addColorStop(0.18, 'rgba(40,24,10,0)');
  gradient.addColorStop(0.82, 'rgba(40,24,10,0)');
  gradient.addColorStop(1, 'rgba(40,24,10,.16)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, roomHeight);
  return { cv: canvas, A: roomWidth, RH: roomHeight };
}
/*
 * one wooden block (any orientation). Faces are parallelograms in an orthographic view, so the grain
 * maps on with an affine transform.
 */
function towerBox(ctx, dpr, prj, scale, block, options) {
  options = options || {};
  const { CX, SY, L } = TOWER_VIEW,
    p = block.p,
    pv = v => [(v[0] - v[1]) * CX * scale, ((v[0] + v[1]) * SY - v[2]) * scale],
    tex = towerTexture(),
    polys = options.polys || options.only ? [] : null;
  const F = [
    [block.A, block.ha, block.B, block.hb, block.C, block.hc, 0],
    [block.B, block.hb, block.A, block.ha, block.C, block.hc, 1],
    [block.C, block.hc, block.A, block.ha, block.B, block.hb, 2],
  ];
  ctx.globalAlpha = options.alpha == null ? 1 : options.alpha;
  for (const [n0, hn, u0, hu, v0, hv, kind] of F)
    for (const sign of [1, -1]) {
      const n = [n0[0] * sign, n0[1] * sign, n0[2] * sign];
      if (n[0] + n[1] + 2 * SY * n[2] <= 0.002) continue;
      if (!polys && ((kind === 1 && options.skipSide) || (kind === 2 && options.skipTop))) continue;
      const U = [u0[0] * 2 * hu, u0[1] * 2 * hu, u0[2] * 2 * hu],
        V = [v0[0] * 2 * hv, v0[1] * 2 * hv, v0[2] * 2 * hv];
      const origin = prj([
          p[0] + n[0] * hn - U[0] / 2 - V[0] / 2,
          p[1] + n[1] * hn - U[1] / 2 - V[1] / 2,
          p[2] + n[2] * hn - U[2] / 2 - V[2] / 2,
        ]),
        edgeU = pv(U),
        edgeV = pv(V);
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(origin[0], origin[1]);
        ctx.lineTo(origin[0] + edgeU[0], origin[1] + edgeU[1]);
        ctx.lineTo(origin[0] + edgeU[0] + edgeV[0], origin[1] + edgeU[1] + edgeV[1]);
        ctx.lineTo(origin[0] + edgeV[0], origin[1] + edgeV[1]);
        ctx.closePath();
      };
      if (polys) {
        const q = [
          origin,
          [origin[0] + edgeU[0], origin[1] + edgeU[1]],
          [origin[0] + edgeU[0] + edgeV[0], origin[1] + edgeU[1] + edgeV[1]],
          [origin[0] + edgeV[0], origin[1] + edgeV[1]],
        ];
        q.k = kind;
        polys.push(q);
      }
      if (options.only) continue;
      path();
      if (options.ghost) {
        ctx.fillStyle = `rgba(255,255,255,${options.ghost})`;
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(255,255,255,.95)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.setLineDash([]);
        continue;
      }
      let brightness = 0.64 + 0.4 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      if (kind === 0) brightness *= 0.93;
      if (kind === 2 && sign > 0 && options.dimTop) brightness *= options.dimTop;
      if (kind === 1 && sign > 0 && options.dimSide) brightness *= options.dimSide;
      if (options.dim) brightness *= options.dim;
      ctx.fillStyle = `rgb(${Math.min(255, block.rgb[0] * brightness) | 0},${Math.min(255, block.rgb[1] * brightness) | 0},${Math.min(255, block.rgb[2] * brightness) | 0})`;
      ctx.fill();
      const t = kind === 0 ? tex.end[block.ev] : tex.long[block.gv];
      if (t.width && !options.flat) {
        ctx.save();
        ctx.setTransform(
          (dpr * edgeU[0]) / t.width,
          (dpr * edgeU[1]) / t.width,
          (dpr * edgeV[0]) / t.height,
          (dpr * edgeV[1]) / t.height,
          dpr * origin[0],
          dpr * origin[1],
        );
        ctx.globalAlpha *= kind === 0 ? 0.95 : 0.9;
        ctx.drawImage(t, 0, 0);
        ctx.restore();
      }
      if (kind !== 2 && !options.flat) {
        ctx.fillStyle = 'rgba(48,26,8,.17)';
        ctx.beginPath();
        ctx.moveTo(origin[0], origin[1]);
        ctx.lineTo(origin[0] + edgeU[0], origin[1] + edgeU[1]);
        ctx.lineTo(origin[0] + edgeU[0] + edgeV[0] * 0.24, origin[1] + edgeU[1] + edgeV[1] * 0.24);
        ctx.lineTo(origin[0] + edgeV[0] * 0.24, origin[1] + edgeV[1] * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,246,226,.55)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(origin[0] + edgeV[0], origin[1] + edgeV[1]);
        ctx.lineTo(origin[0] + edgeU[0] + edgeV[0], origin[1] + edgeU[1] + edgeV[1]);
        ctx.stroke();
      }
      path();
      ctx.strokeStyle = 'rgba(78,46,16,.34)';
      ctx.lineWidth = 0.75;
      ctx.stroke();
      if (options.line) {
        ctx.strokeStyle = options.line;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
  ctx.globalAlpha = 1;
  return polys;
}
