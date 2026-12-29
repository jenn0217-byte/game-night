/* Jenga: draws the room and the blocks */
/*
 * 2.5D renderer: orthographic iso view. World x/y = floor plane (tower footprint 0..3), z = up.
 * Visible sides are +x (right) and +y (left).
 */
const TW3 = { CX: 0.8660254, SY: 0.5, LH: 0.6, HA: 1.47, HB: 0.482, HC: 0.288, L: [-0.36, 0.52, 0.78] };
const TWV = { el: null, ctx: null, run: false, W: 0, H: 0, dpr: 1, room: null, roomKey: '', tex: null };
const twRand = seed => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
const twHash = str => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const twEase = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const twRnd = () => Math.random();
const twVib = p => {
  navigator.vibrate(p);
};
const twRerender = () =>
  setTimeout(() => {
    const g = cur();
    if (g && g.type === 'tower') render();
  }, 0);
function twNext(t, lv, i) {
  const nt = t.slice();
  nt[lv] = twAfter(nt[lv], i);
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
function twBlk(lv, i, seed) {
  const even = lv % 2 === 0,
    z = lv * TW3.LH + TW3.LH / 2,
    r = twRand((seed ^ Math.imul(lv + 1, 2654435761) ^ Math.imul(i + 1, 40503)) >>> 0);
  r();
  const j1 = (r() - 0.5) * 0.04,
    j2 = (r() - 0.5) * 0.12,
    t = r(),
    warm = (r() - 0.5) * 10;
  return {
    p: even ? [1.5 + j2, i + 0.5 + j1, z] : [i + 0.5 + j1, 1.5 + j2, z],
    A: even ? [1, 0, 0] : [0, 1, 0],
    B: even ? [0, 1, 0] : [1, 0, 0],
    C: [0, 0, 1],
    ha: TW3.HA,
    hb: TW3.HB,
    hc: TW3.HC,
    rgb: [238 - 36 * t + warm, 214 - 54 * t + warm * 0.6, 172 - 66 * t],
    gv: (r() * 4) | 0,
    ev: (r() * 2) | 0,
    lv,
    i,
  };
}
function twTex() {
  if (TWV.tex) return TWV.tex;
  const mk = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    if (x) f(x, w, h);
    return c;
  };
  const long = [0, 1, 2, 3].map(k =>
    mk(384, 72, (x, w, h) => {
      const r = twRand(91 + k * 977);
      for (let n = 0; n < 38; n++) {
        const y0 = r() * h,
          a = 0.6 + r() * 2.6,
          f = 0.004 + r() * 0.014,
          ph = r() * 6,
          dr = (r() - 0.5) * 12;
        x.strokeStyle = `rgba(${(96 + r() * 34) | 0},${(52 + r() * 22) | 0},18,${0.05 + r() * 0.17})`;
        x.lineWidth = 0.4 + r() * 1.7;
        x.beginPath();
        for (let px = 0; px <= w; px += 6) {
          const py = y0 + a * Math.sin(px * f + ph) + (dr * px) / w;
          px ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      const cx0 = w * (0.2 + r() * 0.6),
        yy = h * (0.35 + r() * 0.35);
      for (let m = 0; m < 6; m++) {
        x.strokeStyle = `rgba(112,60,20,${0.07 + r() * 0.09})`;
        x.lineWidth = 0.7 + r() * 1.1;
        x.beginPath();
        for (let q = -1; q <= 1.001; q += 0.04) {
          const px = cx0 + q * (30 + m * 24) * 1.7,
            py = yy + (q * q - 0.55) * (8 + m * 5);
          q > -1 ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      for (let n = 0; n < 320; n++) {
        x.fillStyle = `rgba(86,46,14,${r() * 0.1})`;
        x.fillRect(r() * w, r() * h, 1 + r() * 4, 0.7);
      }
      if (k === 3) {
        const kx = w * 0.7,
          ky = h * 0.5;
        for (let m = 6; m > 0; m--) {
          x.strokeStyle = `rgba(90,45,12,${0.12 + m * 0.02})`;
          x.lineWidth = 1;
          x.beginPath();
          x.ellipse(kx, ky, m * 2.6, m * 1.3, 0, 0, 7);
          x.stroke();
        }
        x.fillStyle = 'rgba(80,40,10,.35)';
        x.beginPath();
        x.ellipse(kx, ky, 2.6, 1.3, 0, 0, 7);
        x.fill();
      }
      const hl = x.createLinearGradient(0, 0, 0, h);
      hl.addColorStop(0, 'rgba(255,248,232,.10)');
      hl.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = hl;
      x.fillRect(0, 0, w, h);
    }),
  );
  const end = [0, 1].map(k =>
    mk(96, 58, (x, w, h) => {
      const r = twRand(311 + k * 131);
      x.fillStyle = 'rgba(124,72,26,.16)';
      x.fillRect(0, 0, w, h);
      const ox = k ? w + 18 + r() * 20 : -18 - r() * 20,
        oy = h + 22 + r() * 26;
      for (let rad = 6; rad < 230; rad += 3 + r() * 5) {
        x.strokeStyle = `rgba(104,56,18,${0.07 + r() * 0.15})`;
        x.lineWidth = 0.5 + r() * 1.1;
        x.beginPath();
        x.arc(ox, oy, rad, 0, Math.PI * 2);
        x.stroke();
      }
      x.strokeStyle = 'rgba(255,240,215,.10)';
      x.lineWidth = 0.6;
      for (let n = 0; n < 10; n++) {
        const y = r() * h;
        x.beginPath();
        x.moveTo(0, y);
        x.lineTo(w, y + (r() - 0.5) * 8);
        x.stroke();
      }
      for (let n = 0; n < 120; n++) {
        x.fillStyle = `rgba(80,40,12,${r() * 0.14})`;
        x.fillRect(r() * w, r() * h, 1, 1);
      }
    }),
  );
  return (TWV.tex = { long, end });
}
/* the room: wall, red sofa, plant, framed print, light hardwood. Cached per stage size; row A sits at the tower base. */
function twRoom(W, H, dpr) {
  let c;
  const RH = Math.round(H * 3),
    A = H * 2.2,
    cv = document.createElement('canvas');
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(RH * dpr);
  c = cv.getContext('2d');
  if (!c) return { cv, A, RH };
  c.scale(dpr, dpr);
  const hz = A - H * 0.36,
    r = twRand(7331);
  let gr = c.createLinearGradient(0, 0, 0, hz);
  gr.addColorStop(0, '#D9CBB8');
  gr.addColorStop(0.55, '#E9DFD1');
  gr.addColorStop(1, '#E3D6C4');
  c.fillStyle = gr;
  c.fillRect(0, 0, W, hz + 2);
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
        g2 = c.createLinearGradient(px0, py0, px0 + w * 0.48, py0 + h * 0.48);
      g2.addColorStop(0, 'rgba(255,248,226,.62)');
      g2.addColorStop(1, 'rgba(255,240,206,.30)');
      c.fillStyle = g2;
      c.beginPath();
      c.moveTo(px0, py0);
      c.lineTo(px0 + w * 0.48, py0 + h * 0.05);
      c.lineTo(px0 + w * 0.48 - lean * 0.48, py0 + h * 0.53);
      c.lineTo(px0 - lean * 0.48, py0 + h * 0.48);
      c.closePath();
      c.fill();
    }
  };
  sunOnWall(W * 0.62, hz - H * 0.72, W * 0.34, H * 0.56);
  const fx = W * 0.1,
    fy = hz - H * 0.7,
    fw = W * 0.4,
    fh = H * 0.25;
  for (let k = 0; k < 5; k++) {
    c.fillStyle = 'rgba(70,42,18,.055)';
    rrect(c, fx + 2 - k, fy + 5 - k, fw + 4 + k * 2, fh + 5 + k * 2, 4 + k);
    c.fill();
  }
  gr = c.createLinearGradient(fx, fy, fx, fy + fh);
  gr.addColorStop(0, '#8E6440');
  gr.addColorStop(0.08, '#74502F');
  gr.addColorStop(1, '#583A21');
  c.fillStyle = gr;
  c.fillRect(fx, fy, fw, fh);
  c.fillStyle = '#F7F1E6';
  c.fillRect(fx + 6, fy + 6, fw - 12, fh - 12);
  c.fillStyle = 'rgba(70,42,18,.16)';
  c.fillRect(fx + 6, fy + 6, fw - 12, 3);
  c.fillRect(fx + 6, fy + 6, 3, fh - 12);
  const ax = fx + fw * 0.18,
    ay = fy + fh * 0.18,
    aw = fw * 0.64,
    ah = fh * 0.64;
  c.fillStyle = '#EADFCB';
  c.fillRect(ax, ay, aw, ah);
  c.save();
  c.beginPath();
  c.rect(ax, ay, aw, ah);
  c.clip();
  c.fillStyle = '#9DB08F';
  c.beginPath();
  c.arc(ax + aw * 0.35, ay + ah * 0.62, ah * 0.42, 0, 7);
  c.fill();
  c.fillStyle = '#D07A4E';
  c.beginPath();
  c.arc(ax + aw * 0.72, ay + ah * 0.95, ah * 0.5, Math.PI, 0);
  c.fill();
  c.fillStyle = '#2F3F4A';
  c.fillRect(ax + aw * 0.55, ay + ah * 0.15, aw * 0.06, ah * 0.5);
  c.restore();
  const VP = [W * 0.5, hz - H * 1.3];
  gr = c.createLinearGradient(0, hz, 0, RH);
  gr.addColorStop(0, '#D9BB90');
  gr.addColorStop(0.35, '#E6CCA2');
  gr.addColorStop(1, '#D8B887');
  c.fillStyle = gr;
  c.fillRect(0, hz, W, RH - hz);
  const xAt = (xb, y) => VP[0] + ((xb - VP[0]) * (y - VP[1])) / (A - VP[1]),
    pw = W / 4.6;
  for (let xb = -W * 1.2; xb < W * 2.2; xb += pw) {
    const tone = r();
    c.fillStyle = `rgba(${tone < 0.5 ? 150 : 255},${tone < 0.5 ? 100 : 236},${tone < 0.5 ? 50 : 205},${0.05 + r() * 0.09})`;
    c.beginPath();
    c.moveTo(xAt(xb, hz), hz);
    c.lineTo(xAt(xb + pw, hz), hz);
    c.lineTo(xAt(xb + pw, RH), RH);
    c.lineTo(xAt(xb, RH), RH);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(120,78,36,.30)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(xAt(xb, hz), hz);
    c.lineTo(xAt(xb, RH), RH);
    c.stroke();
    c.strokeStyle = 'rgba(130,86,40,.07)';
    c.lineWidth = 0.7;
    for (let g2 = 1; g2 < 5; g2++) {
      const xg = xb + (pw * g2) / 5 + (r() - 0.5) * 6;
      c.beginPath();
      c.moveTo(xAt(xg, hz), hz);
      c.lineTo(xAt(xg, RH), RH);
      c.stroke();
    }
    for (let y = hz + r() * H * 0.2; y < RH; y += H * (0.22 + r() * 0.3) * ((y - VP[1]) / (A - VP[1]))) {
      c.strokeStyle = 'rgba(110,70,30,.28)';
      c.beginPath();
      c.moveTo(xAt(xb, y), y);
      c.lineTo(xAt(xb + pw, y), y);
      c.stroke();
    }
  }
  // the same window on the floor, drawn along the boards, and a little shade where the floor meets the wall
  c.save();
  c.globalCompositeOperation = 'soft-light';
  for (const [xa, xb] of [
    [W * 0.5, W * 0.78],
    [W * 0.82, W * 1.1],
  ])
    for (const [ya, yb] of [
      [hz + H * 0.1, hz + H * 0.2],
      [hz + H * 0.215, hz + H * 0.37],
    ]) {
      c.fillStyle = 'rgba(255,250,225,.6)';
      c.beginPath();
      c.moveTo(xAt(xa, ya), ya);
      c.lineTo(xAt(xb, ya), ya);
      c.lineTo(xAt(xb, yb) - W * 0.03, yb);
      c.lineTo(xAt(xa, yb) - W * 0.03, yb);
      c.closePath();
      c.fill();
    }
  c.restore();
  gr = c.createLinearGradient(0, hz, 0, hz + H * 0.09);
  gr.addColorStop(0, 'rgba(96,58,24,.30)');
  gr.addColorStop(1, 'rgba(96,58,24,0)');
  c.fillStyle = gr;
  c.fillRect(0, hz, W, H * 0.09);
  gr = c.createLinearGradient(0, hz - H * 0.036, 0, hz);
  gr.addColorStop(0, '#FFFDF8');
  gr.addColorStop(0.16, '#F6F0E6');
  gr.addColorStop(0.2, '#E6DCCB');
  gr.addColorStop(0.3, '#F3ECE0');
  gr.addColorStop(1, '#DED2BF');
  c.fillStyle = gr;
  c.fillRect(0, hz - H * 0.036, W, H * 0.036);
  c.fillStyle = 'rgba(80,50,24,.16)';
  c.fillRect(0, hz - H * 0.039, W, H * 0.004);
  c.fillStyle = 'rgba(80,50,24,.34)';
  c.fillRect(0, hz - 1, W, 2.5);
  gr = c.createRadialGradient(W * 0.5, A, 0, W * 0.5, A, W * 0.85);
  gr.addColorStop(0, 'rgba(255,250,236,.34)');
  gr.addColorStop(1, 'rgba(255,250,236,0)');
  c.fillStyle = gr;
  c.fillRect(0, hz, W, RH - hz);
  const main = c,
    ly0 = hz - H * 0.75,
    ly1 = hz + H * 0.2,
    lk = 0.62 * Math.max(1, dpr / 2),
    lay = document.createElement('canvas');
  lay.width = Math.ceil(W * lk);
  lay.height = Math.ceil((ly1 - ly0) * lk);
  c = lay.getContext('2d') || main;
  c.scale(lk, lk);
  c.translate(0, -ly0);
  const sb = hz + H * 0.055,
    sx0 = -W * 0.08,
    sx1 = W * 0.7,
    arm = W * 0.1,
    sh = H;
  // a soft shadow under something standing on the floor: darkest where it touches
  const floorShade = (x, y, rx, ry, dark) => {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const g2 = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g2.addColorStop(0, `rgba(66,34,14,${dark})`);
    g2.addColorStop(0.6, `rgba(66,34,14,${dark * 0.7})`);
    g2.addColorStop(1, 'rgba(66,34,14,0)');
    c.fillStyle = g2;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  };
  // a puffy piece of the sofa: round shading, a dark seam around it and a lit upper edge
  const puff = (x, y, w, h, rad, [lit, mid, deep, seam]) => {
    c.save();
    rrect(c, x, y, w, h, rad);
    c.fillStyle = mid;
    c.fill();
    c.clip();
    let g2 = c.createLinearGradient(0, y, 0, y + h);
    g2.addColorStop(0, lit);
    g2.addColorStop(0.45, mid);
    g2.addColorStop(1, deep);
    c.fillStyle = g2;
    c.fillRect(x, y, w, h);
    g2 = c.createLinearGradient(x, 0, x + w, 0);
    const side = Math.min(0.2, (rad * 1.4) / w);
    g2.addColorStop(0, 'rgba(60,8,10,.34)');
    g2.addColorStop(side, 'rgba(60,8,10,0)');
    g2.addColorStop(1 - side, 'rgba(60,8,10,0)');
    g2.addColorStop(1, 'rgba(60,8,10,.34)');
    c.fillStyle = g2;
    c.fillRect(x, y, w, h);
    c.save();
    c.translate(x + w * 0.62, y + h * 0.3);
    c.scale(w * 0.42, h * 0.38);
    g2 = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g2.addColorStop(0, 'rgba(255,190,170,.30)');
    g2.addColorStop(1, 'rgba(255,190,170,0)');
    c.fillStyle = g2;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    c.restore();
    c.strokeStyle = seam;
    c.lineWidth = Math.max(1.5, H * 0.004);
    rrect(c, x, y, w, h, rad);
    c.stroke();
    c.strokeStyle = 'rgba(255,205,190,.42)';
    c.lineWidth = Math.max(1, H * 0.003);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + rad * 1.1, y + H * 0.006);
    c.lineTo(x + w - rad * 1.1, y + H * 0.006);
    c.stroke();
  };
  const RED = ['#DB554A', '#BE3831', '#8C2320', '#6B1817'],
    REDDARK = ['#A92F2A', '#93261F', '#6E1A18', '#561212'],
    mx = (sx0 + sx1) / 2;
  floorShade(mx, sb + H * 0.004, (sx1 - sx0) * 0.6, H * 0.05, 0.5);
  [sx0 + arm * 0.6, sx1 - arm * 0.6, mx].forEach(x => {
    gr = c.createLinearGradient(x - 4, 0, x + 4, 0);
    gr.addColorStop(0, '#7A4E30');
    gr.addColorStop(1, '#3A2214');
    c.fillStyle = gr;
    c.beginPath();
    c.moveTo(x - W * 0.012, sb - H * 0.035);
    c.lineTo(x + W * 0.012, sb - H * 0.035);
    c.lineTo(x + W * 0.007, sb + H * 0.004);
    c.lineTo(x - W * 0.007, sb + H * 0.004);
    c.closePath();
    c.fill();
  });
  // back, two back cushions, the front board, two seats, then the arms
  const in0 = sx0 + arm * 0.72,
    in1 = sx1 - arm * 0.72;
  puff(in0, sb - sh * 0.325, in1 - in0, sh * 0.25, sh * 0.035, REDDARK);
  puff(in0 + 2, sb - sh * 0.305, mx - in0 - 3, sh * 0.19, sh * 0.034, RED);
  puff(mx + 1, sb - sh * 0.305, in1 - mx - 3, sh * 0.19, sh * 0.034, RED);
  const pillow = (x, y, w, h, turn, [lit, mid, deep]) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    const shape = grow => {
      const a = w / 2 + grow,
        b = h / 2 + grow;
      c.beginPath();
      c.moveTo(-a, -b);
      c.quadraticCurveTo(0, -b * 0.8, a, -b);
      c.quadraticCurveTo(a * 0.86, 0, a, b);
      c.quadraticCurveTo(0, b * 0.9, -a, b);
      c.quadraticCurveTo(-a * 0.86, 0, -a, -b);
      c.closePath();
    };
    c.save();
    c.translate(W * 0.008, H * 0.01);
    shape(2);
    c.fillStyle = 'rgba(60,8,10,.30)';
    c.fill();
    c.restore();
    shape(0);
    const g2 = c.createRadialGradient(w * 0.12, -h * 0.18, 0, 0, 0, w * 0.72);
    g2.addColorStop(0, lit);
    g2.addColorStop(0.55, mid);
    g2.addColorStop(1, deep);
    c.fillStyle = g2;
    c.fill();
    c.strokeStyle = deep;
    c.lineWidth = Math.max(1.4, H * 0.0035);
    c.lineJoin = 'round';
    c.stroke();
    c.restore();
  };
  pillow(sx0 + arm + W * 0.085, sb - sh * 0.185, W * 0.15, sh * 0.125, -0.18, ['#F6CB74', '#E4A93C', '#B87C20']);
  pillow(sx1 - arm - W * 0.075, sb - sh * 0.18, W * 0.13, sh * 0.115, 0.14, ['#FFFAF0', '#F1E6D2', '#CDBB9C']);
  puff(in0, sb - sh * 0.09, in1 - in0, sh * 0.07, sh * 0.014, REDDARK);
  puff(in0 + 2, sb - sh * 0.155, mx - in0 - 3, sh * 0.085, sh * 0.03, RED);
  puff(mx + 1, sb - sh * 0.155, in1 - mx - 3, sh * 0.085, sh * 0.03, RED);
  [sx0, sx1 - arm].forEach(x => puff(x, sb - sh * 0.215, arm, sh * 0.197, arm * 0.42, RED));
  const px = W * 0.9,
    pb = hz + H * 0.085,
    ph = H * 0.12,
    pt = W * 0.1,
    pbw = W * 0.075;
  // each leaf: its colour, its lit half, its shaded half
  const lc = [
    ['#2F7440', '#4C9A58', '#245C33'],
    ['#3E8549', '#62AE66', '#2F6C3B'],
    ['#4F9F56', '#7CC479', '#3C8546'],
    ['#2B673A', '#468F52', '#205230'],
    ['#5AAA5F', '#8ACD84', '#458F4D'],
  ];
  for (let k = 0; k < 15; k++) {
    const a = -Math.PI * (0.16 + 0.68 * (k / 14)) + (r() - 0.5) * 0.25,
      len = H * (0.16 + r() * 0.17),
      bx = px + (r() - 0.5) * W * 0.04,
      by2 = pb - ph,
      tx = bx + Math.cos(a) * len,
      ty = by2 + Math.sin(a) * len;
    c.strokeStyle = '#3C6B34';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(bx, by2);
    c.quadraticCurveTo(bx + Math.cos(a) * len * 0.4, by2 + Math.sin(a) * len * 0.7, tx, ty);
    c.stroke();
    c.save();
    c.translate(tx, ty);
    c.rotate(a + (Math.PI / 2) * (r() < 0.5 ? 0.15 : -0.15));

    const lw = H * (0.045 + r() * 0.025),
      ll = H * (0.07 + r() * 0.04);
    c.beginPath();
    c.moveTo(0, ll * 0.2);
    c.bezierCurveTo(lw, ll * 0.1, lw * 0.9, -ll * 0.8, 0, -ll);
    c.bezierCurveTo(-lw * 0.9, -ll * 0.8, -lw, ll * 0.1, 0, ll * 0.2);
    const leafLit = c.createLinearGradient(-lw, -ll * 0.6, lw, -ll * 0.2);
    leafLit.addColorStop(0, lc[k % lc.length][1]);
    leafLit.addColorStop(0.49, lc[k % lc.length][0]);
    leafLit.addColorStop(0.51, lc[k % lc.length][2]);
    leafLit.addColorStop(1, lc[k % lc.length][0]);
    c.fillStyle = leafLit;
    c.fill();
    c.strokeStyle = 'rgba(22,58,30,.55)';
    c.lineWidth = Math.max(1, H * 0.0022);
    c.stroke();
    c.strokeStyle = 'rgba(226,246,206,.5)';
    c.lineWidth = Math.max(0.8, H * 0.0016);
    c.beginPath();
    c.moveTo(0, ll * 0.15);
    c.lineTo(0, -ll * 0.9);
    for (const q of [0.2, 0.42, 0.62])
      for (const sd of [-1, 1]) {
        c.moveTo(0, -ll * q);
        c.lineTo(sd * lw * 0.52, -ll * (q + 0.16));
      }
    c.stroke();
    c.restore();
  }
  floorShade(px - W * 0.015, pb + H * 0.002, pt * 1.35, H * 0.032, 0.55);
  gr = c.createLinearGradient(px - pt, 0, px + pt, 0);
  gr.addColorStop(0, '#9A4926');
  gr.addColorStop(0.18, '#C96C40');
  gr.addColorStop(0.55, '#E08A5A');
  gr.addColorStop(0.72, '#EDA073');
  gr.addColorStop(0.82, '#CB6E43');
  gr.addColorStop(1, '#8E4022');
  c.fillStyle = gr;
  c.beginPath();
  c.moveTo(px - pt, pb - ph);
  c.lineTo(px + pt, pb - ph);
  c.lineTo(px + pbw, pb - H * 0.006);
  c.quadraticCurveTo(px, pb + H * 0.008, px - pbw, pb - H * 0.006);
  c.closePath();
  c.fill();
  // the rim throws a little shade on the pot and catches the light on top
  c.fillStyle = 'rgba(92,36,14,.38)';
  c.beginPath();
  c.moveTo(px - pt, pb - ph * 0.86);
  c.lineTo(px + pt, pb - ph * 0.86);
  c.lineTo(px + pt * 0.965, pb - ph * 0.74);
  c.lineTo(px - pt * 0.965, pb - ph * 0.74);
  c.closePath();
  c.fill();
  c.fillStyle = gr;
  rrect(c, px - pt * 1.08, pb - ph * 1.04, pt * 2.16, ph * 0.2, ph * 0.05);
  c.fill();
  c.strokeStyle = 'rgba(255,222,196,.6)';
  c.lineWidth = Math.max(1, H * 0.003);
  c.beginPath();
  c.moveTo(px - pt * 1.02, pb - ph * 1.02);
  c.lineTo(px + pt * 1.02, pb - ph * 1.02);
  c.stroke();
  c = main;
  c.imageSmoothingEnabled = true;
  c.drawImage(lay, 0, ly0, W, ly1 - ly0);
  gr = c.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(40,24,10,.16)');
  gr.addColorStop(0.18, 'rgba(40,24,10,0)');
  gr.addColorStop(0.82, 'rgba(40,24,10,0)');
  gr.addColorStop(1, 'rgba(40,24,10,.16)');
  c.fillStyle = gr;
  c.fillRect(0, 0, W, RH);
  return { cv, A, RH };
}
/*
 * one wooden block (any orientation). Faces are parallelograms in an orthographic view, so the grain
 * maps on with an affine transform.
 */
function twBox(c, dpr, prj, s, b, o) {
  o = o || {};
  const { CX, SY, L } = TW3,
    p = b.p,
    pv = v => [(v[0] - v[1]) * CX * s, ((v[0] + v[1]) * SY - v[2]) * s],
    tex = twTex(),
    polys = o.polys || o.only ? [] : null;
  const F = [
    [b.A, b.ha, b.B, b.hb, b.C, b.hc, 0],
    [b.B, b.hb, b.A, b.ha, b.C, b.hc, 1],
    [b.C, b.hc, b.A, b.ha, b.B, b.hb, 2],
  ];
  c.globalAlpha = o.alpha == null ? 1 : o.alpha;
  for (const [n0, hn, u0, hu, v0, hv, kind] of F)
    for (const sg of [1, -1]) {
      const n = [n0[0] * sg, n0[1] * sg, n0[2] * sg];
      if (n[0] + n[1] + 2 * SY * n[2] <= 0.002) continue;
      if (!polys && ((kind === 1 && o.skipSide) || (kind === 2 && o.skipTop))) continue;
      const U = [u0[0] * 2 * hu, u0[1] * 2 * hu, u0[2] * 2 * hu],
        V = [v0[0] * 2 * hv, v0[1] * 2 * hv, v0[2] * 2 * hv];
      const O = prj([
          p[0] + n[0] * hn - U[0] / 2 - V[0] / 2,
          p[1] + n[1] * hn - U[1] / 2 - V[1] / 2,
          p[2] + n[2] * hn - U[2] / 2 - V[2] / 2,
        ]),
        Us = pv(U),
        Vs = pv(V);
      const path = () => {
        c.beginPath();
        c.moveTo(O[0], O[1]);
        c.lineTo(O[0] + Us[0], O[1] + Us[1]);
        c.lineTo(O[0] + Us[0] + Vs[0], O[1] + Us[1] + Vs[1]);
        c.lineTo(O[0] + Vs[0], O[1] + Vs[1]);
        c.closePath();
      };
      if (polys) {
        const q = [
          O,
          [O[0] + Us[0], O[1] + Us[1]],
          [O[0] + Us[0] + Vs[0], O[1] + Us[1] + Vs[1]],
          [O[0] + Vs[0], O[1] + Vs[1]],
        ];
        q.k = kind;
        polys.push(q);
      }
      if (o.only) continue;
      path();
      if (o.ghost) {
        c.fillStyle = `rgba(255,255,255,${o.ghost})`;
        c.fill();
        c.setLineDash([4, 3]);
        c.strokeStyle = 'rgba(255,255,255,.95)';
        c.lineWidth = 1.4;
        c.stroke();
        c.setLineDash([]);
        continue;
      }
      let br = 0.64 + 0.4 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      if (kind === 0) br *= 0.93;
      if (kind === 2 && sg > 0 && o.dimTop) br *= o.dimTop;
      if (kind === 1 && sg > 0 && o.dimSide) br *= o.dimSide;
      if (o.dim) br *= o.dim;
      c.fillStyle = `rgb(${Math.min(255, b.rgb[0] * br) | 0},${Math.min(255, b.rgb[1] * br) | 0},${Math.min(255, b.rgb[2] * br) | 0})`;
      c.fill();
      const t = kind === 0 ? tex.end[b.ev] : tex.long[b.gv];
      if (t.width && !o.flat) {
        c.save();
        c.setTransform(
          (dpr * Us[0]) / t.width,
          (dpr * Us[1]) / t.width,
          (dpr * Vs[0]) / t.height,
          (dpr * Vs[1]) / t.height,
          dpr * O[0],
          dpr * O[1],
        );
        c.globalAlpha *= kind === 0 ? 0.95 : 0.9;
        c.drawImage(t, 0, 0);
        c.restore();
      }
      if (kind !== 2 && !o.flat) {
        c.fillStyle = 'rgba(48,26,8,.17)';
        c.beginPath();
        c.moveTo(O[0], O[1]);
        c.lineTo(O[0] + Us[0], O[1] + Us[1]);
        c.lineTo(O[0] + Us[0] + Vs[0] * 0.24, O[1] + Us[1] + Vs[1] * 0.24);
        c.lineTo(O[0] + Vs[0] * 0.24, O[1] + Vs[1] * 0.24);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(255,246,226,.55)';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(O[0] + Vs[0], O[1] + Vs[1]);
        c.lineTo(O[0] + Us[0] + Vs[0], O[1] + Us[1] + Vs[1]);
        c.stroke();
      }
      path();
      c.strokeStyle = 'rgba(78,46,16,.34)';
      c.lineWidth = 0.75;
      c.stroke();
      if (o.line) {
        c.strokeStyle = o.line;
        c.lineWidth = 2.2;
        c.stroke();
      }
    }
  c.globalAlpha = 1;
  return polys;
}
