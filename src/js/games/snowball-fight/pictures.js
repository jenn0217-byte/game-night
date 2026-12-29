function snowballKidArt(ctx, col, pose, back) {
  snowballKidBody(ctx, col, pose, back);
  if (pose === 'dn') return;
  const light = snowballShade(col, 0.5),
    middle = snowballShade(col, -0.15),
    dark = snowballShade(col, -0.6),
    st = snowballShade(col, -0.25),
    walk = pose === 'w1' ? 1 : pose === 'w2' ? -1 : 0,
    bob = walk ? -0.6 : 0,
    lean = pose === 'hit' ? 0.22 : 0,
    SC = '#FFF1C9',
    pi = Math.PI;
  const ellipse = (x, y, rx, ry, f, rot) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7);
    ctx.fillStyle = f;
    ctx.fill();
  };
  const mit = (x, y, r) => {
    const gradient = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.5, '#EEF2F7');
    gradient.addColorStop(1, '#AEB9C8');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };
  ctx.save();
  ctx.rotate(lean);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // soles
  ellipse(3.2 + walk * 1.4, -0.5 - (walk > 0 ? 1 : 0), 2.9, 0.7, '#1B1540');
  ellipse(-2.6 - walk * 1.4, -0.35 - (walk < 0 ? 1 : 0), 3, 0.75, '#1B1540');
  // outline on the coat
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.ellipse(0, -11.8 + bob, 8.7, 9.1, 0, -0.1 * pi, 1.1 * pi);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // hem band
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = light;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, -6.6 + bob, 7.7, 3.2, 0, 0.14 * pi, 0.86 * pi);
  ctx.stroke();
  ctx.globalAlpha = 1;
  const tail = pts => {
    ctx.fillStyle = SC;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + bob) : ctx.moveTo(x, y + bob)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,40,.35)';
    ctx.lineWidth = 0.22;
    ctx.stroke();
    const [a, b, d, e] = pts;
    ctx.strokeStyle = st;
    ctx.lineWidth = 0.7;
    [0.45, 0.75].forEach(u => {
      ctx.beginPath();
      ctx.moveTo(a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u + bob);
      ctx.lineTo(b[0] + (d[0] - b[0]) * u, b[1] + (d[1] - b[1]) * u + bob);
      ctx.stroke();
    });
    ctx.strokeStyle = SC;
    ctx.lineWidth = 0.3;
    for (let i = 0; i < 4; i++) {
      const u = i / 3,
        x = e[0] + (d[0] - e[0]) * u,
        y = e[1] + (d[1] - e[1]) * u + bob;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.1, y + 1);
      ctx.stroke();
    }
  };
  const wrap = (x, y, rx, ry) => {
    ellipse(x, y + 0.9 + bob, rx * 0.96, ry * 0.8, 'rgba(20,30,60,.22)');
    ellipse(x, y + bob, rx, ry, SC);
    ctx.strokeStyle = st;
    ctx.lineWidth = 0.45;
    [-0.45, 0.4].forEach(u => {
      const xx = x + u * rx,
        h = ry * Math.sqrt(1 - u * u) * 0.82;
      ctx.beginPath();
      ctx.moveTo(xx, y - h + bob);
      ctx.lineTo(xx, y + h + bob);
      ctx.stroke();
    });
  };
  if (back) {
    // hood outline + knit band
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.ellipse(0, -24 + bob, 8.6, 8.4, 0, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = light;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, -22.6 + bob, 8, 3, 0, 0.1 * pi, 0.9 * pi);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // seam down the back
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(0.3, -14.4 + bob);
    ctx.lineTo(0.3, -4.4 + bob);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // the other arm
    if (pose !== 'th') {
      ctx.strokeStyle = middle;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-5, -15.2 + bob);
      ctx.lineTo(-7.6 + walk * 0.6, -10.4 + bob);
      ctx.stroke();
      mit(-8 + walk * 0.6, -9.2 + bob, 2.3);
    }
    tail([
      [-4.8, -16.4],
      [-2, -16],
      [-2.3, -8.8],
      [-5.3, -9],
    ]);
    wrap(0, -16.2, 6.7, 2.1);
  } else {
    // cap outline + knit band
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.ellipse(0.8, -25.6 + bob, 8.3, 6.6, 0, pi, 2 * pi);
    ctx.stroke();
    ctx.globalAlpha = 0.75;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = light;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-0.6, -27 + bob);
    ctx.lineTo(8.9, -26.6 + bob);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.globalAlpha = 1;
    // hair at the back of the cap
    ellipse(5.7, -21.8 + bob, 1.5, 2.8, '#7A4A2A', -0.2);
    // pocket
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.38;
    ctx.beginPath();
    ctx.moveTo(0.8, -9.4 + bob);
    ctx.quadraticCurveTo(2.6, -8.3 + bob, 4.4, -9.6 + bob);
    ctx.stroke();
    ctx.globalAlpha = 1;
    tail([
      [3.4, -16.6],
      [6.2, -16],
      [7.5, -9],
      [4.8, -8.7],
    ]);
    wrap(-0.4, -16.3, 6.3, 2);
  }
  ctx.restore();
}
function snowballFortDrawn(fort, cx, cy) {
  const canvas = snowballFortBase(fort, cx, cy);
  if (canvas._d) return canvas;
  canvas._d = 1;
  const state = SnowballState,
    ppl = (state.res / 34) * 3,
    ctx = canvas.getContext('2d');
  ctx.setTransform(ppl, 0, 0, ppl, 0, 0);
  ctx.translate(22 - cx, 14 - cy);
  const list = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40,
      f = t * (fort.length - 1),
      k = Math.min(fort.length - 2, Math.floor(f)),
      u = f - k,
      x = fort[k][0] + (fort[k + 1][0] - fort[k][0]) * u,
      y = fort[k][1] + (fort[k + 1][1] - fort[k][1]) * u;
    list.push([x, y, 3.3 + 1.1 * Math.pow(Math.sin(Math.PI * t), 0.35)]);
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(118,150,198,.38)';
  ctx.lineWidth = 0.22;
  ctx.beginPath();
  list.forEach(([x, y, r], i) => {
    const yy = y - r * 0.42;
    i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
  });
  ctx.stroke();
  for (let i = 2; i < 40; i += 4) {
    const [x, y, r] = list[i];
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.22);
    ctx.lineTo(x, y - r * 0.42);
    ctx.stroke();
  }
  return canvas;
}
function snowballBackground() {
  const canvas = snowballBackgroundBase();
  if (canvas._d) return canvas;
  canvas._d = 1;
  const state = SnowballState,
    ctx = canvas.getContext('2d');
  snowballLand(ctx, state.sc, state.ox, state.oy);
  ctx.lineCap = 'round';
  const mid = (x, y) => Math.abs(x / SNOWBALL_FIELD.W + y / SNOWBALL_FIELD.H - 1);
  // little mounds
  for (let i = 0; i < 26; i++) {
    const x = 6 + snowballRandom(i + 11e4) * 148,
      y = 8 + snowballRandom(i + 12e4) * 78,
      w = 1.4 + snowballRandom(i + 13e4) * 1.6;
    if (mid(x, y) < 0.1 || snowballInFort(x, y, 9)) continue;
    ctx.fillStyle = 'rgba(132,165,210,.24)';
    ctx.beginPath();
    ctx.ellipse(x + 0.5, y + 0.38, w * 1.1, w * 0.3, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(x, y, w, w * 0.36, 0, Math.PI, 0);
    ctx.fill();
  }
  // frozen pond along the middle line
  ctx.save();
  ctx.translate(80, 45);
  ctx.rotate(-0.512);
  const pond = k => {
    ctx.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * 6.2832,
        r = k * (1 + 0.07 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a + 0.4)),
        x = Math.cos(a) * 31 * r,
        y = Math.sin(a) * 5.4 * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  };
  ctx.fillStyle = 'rgba(120,152,200,.3)';
  ctx.save();
  ctx.translate(0.6, 0.7);
  pond(1.07);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#FFFFFF';
  pond(1.07);
  ctx.fill();
  const gradient = ctx.createLinearGradient(0, -5.5, 0, 5.5);
  gradient.addColorStop(0, '#A9CBE8');
  gradient.addColorStop(0.5, '#C9E0F3');
  gradient.addColorStop(1, '#E2EFF9');
  ctx.fillStyle = gradient;
  pond(1);
  ctx.fill();
  ctx.strokeStyle = 'rgba(96,138,190,.55)';
  ctx.lineWidth = 0.3;
  ctx.stroke();
  ctx.save();
  pond(1);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.8)';
  ctx.lineWidth = 0.32;
  [
    [-22, -1.5, 7],
    [-9, 1.6, 10],
    [6, -2, 8],
    [17, 1.2, 6],
    [-2, -0.4, 4],
  ].forEach(([x, y, l]) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + l, y - l * 0.16);
    ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 0.18;
  ctx.beginPath();
  ctx.moveTo(-18, 2.4);
  ctx.bezierCurveTo(-8, -3, 2, 4, 14, -1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 3);
  ctx.bezierCurveTo(4, -1, 12, 3.4, 23, 0.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,130,185,.4)';
  ctx.lineWidth = 0.14;
  [
    [-12, -0.6],
    [9, 0.9],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 1.6, y - 0.9);
    ctx.lineTo(x + 2.4, y + 0.3);
    ctx.moveTo(x + 1.6, y - 0.9);
    ctx.lineTo(x + 3, y - 1.6);
    ctx.stroke();
  });
  ctx.restore();
  [
    [-27, -3.4, 1.5],
    [-14, -5.2, 1.2],
    [20, -4.6, 1.4],
    [28, 2.2, 1.3],
    [-24, 3.6, 1.1],
    [5, 5.3, 1.3],
  ].forEach(([x, y, r]) => {
    ctx.fillStyle = 'rgba(132,165,210,.3)';
    ctx.beginPath();
    ctx.ellipse(x + 0.3, y + 0.3, r, r * 0.5, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.55, 0, 0, 7);
    ctx.fill();
  });
  ctx.restore();
  // dry grass poking through
  for (let i = 0; i < 54; i++) {
    const x = 4 + snowballRandom(i + 21e4) * 152,
      y = 7 + snowballRandom(i + 22e4) * 80;
    if (mid(x, y) < 0.1 || snowballInFort(x, y, 7)) continue;
    ctx.strokeStyle = snowballRandom(i + 23e4) < 0.5 ? 'rgba(140,118,70,.75)' : 'rgba(96,120,78,.7)';
    ctx.lineWidth = 0.17;
    [-0.5, -0.12, 0.3, 0.62].forEach((a, j) => {
      ctx.beginPath();
      ctx.moveTo(x + j * 0.16, y);
      ctx.lineTo(x + j * 0.16 + a * 1.1, y - 1 - snowballRandom(i + j) * 0.6);
      ctx.stroke();
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(x + 0.25, y + 0.05, 0.8, 0.24, 0, 0, 7);
    ctx.fill();
  }
  // tracks: a rabbit by the bottom edge, sled runners leaving the corner
  ctx.fillStyle = 'rgba(120,150,195,.5)';
  for (let i = 0; i < 15; i++) {
    const u = i / 14,
      x = 58 + u * 42,
      y = 85.5 - Math.sin(u * 2.6) * 5 - u * 4;
    ctx.beginPath();
    ctx.ellipse(x, y, 0.34, 0.22, 0, 0, 7);
    ctx.ellipse(x + 0.55, y + 0.4, 0.34, 0.22, 0, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120,150,195,.38)';
  ctx.lineWidth = 0.26;
  [0, 1.5].forEach(o => {
    ctx.beginPath();
    ctx.moveTo(42, 85.4 + o * 0.5);
    ctx.bezierCurveTo(50, 84 + o, 56, 88 + o, 64, 92 + o);
    ctx.stroke();
  });
  return canvas;
}
SNOWBALL_DECO.push(
  ['fence', 34, 6, 1],
  ['fence', 48, 6, 1],
  ['fence', 106, 5.6, 1],
  ['rock', 116, 21, 1],
  ['rock', 120, 24, 0.65],
  ['rock', 33, 73, 1.15],
  ['sled', 38, 85, 1],
  ['lamp', 119, 14, 1],
  ['logs', 14, 67, 1],
  ['flag', 108, 52.6, 1, 'me'],
  ['flag', 52, 37.4, 1, 'them'],
  ['pile', 123, 62, 1],
  ['pile', 37, 29, 1],
  ['tree', -9, 28, 1.1],
  ['tree', -5, 58, 0.9],
  ['bush', -8, 44, 1],
  ['tree', -12, 76, 1.2],
  ['tree', 169, 46, 1.15],
  ['tree', 166, 74, 0.95],
  ['bush', 171, 60, 1],
  ['tree', 172, 27, 1],
);
function snowballDecoDrawn(ctx, decoration) {
  const k = decoration[0];
  if (k === 'tree' || k === 'bush' || k === 'man') return snowballTreeOrBush(ctx, decoration);
  const x = decoration[1],
    y = decoration[2],
    s = decoration[3];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  const shadow = (sx, rx, ry) => {
    ctx.fillStyle = 'rgba(95,118,150,.22)';
    ctx.beginPath();
    ctx.ellipse(sx, 0, rx, ry, -0.2, 0, 7);
    ctx.fill();
  };
  const snow = (sx, sy, rx, ry) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, 0, 0, 7);
    ctx.fill();
  };
  if (k === 'fence') {
    shadow(2, 9, 1.1);
    [-7, 0, 7].forEach(px => {
      const gradient = ctx.createLinearGradient(px - 0.5, 0, px + 0.5, 0);
      gradient.addColorStop(0, '#A9764A');
      gradient.addColorStop(1, '#6E4A2C');
      ctx.fillStyle = gradient;
      ctx.fillRect(px - 0.5, -4.4, 1, 4.6);
      snow(px, -4.4, 0.8, 0.42);
    });
    [-3.2, -1.7].forEach(ry => {
      ctx.strokeStyle = '#8A5A35';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-7.4, ry);
      ctx.lineTo(7.4, ry);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 0.26;
      ctx.beginPath();
      ctx.moveTo(-6.4, ry - 0.36);
      ctx.lineTo(-1, ry - 0.36);
      ctx.moveTo(0.9, ry - 0.36);
      ctx.lineTo(6.2, ry - 0.36);
      ctx.stroke();
    });
  } else if (k === 'rock') {
    shadow(1.6, 3.4, 1);
    const gradient = ctx.createLinearGradient(-2.4, -3, 2.4, 0);
    gradient.addColorStop(0, '#AEB7C4');
    gradient.addColorStop(0.6, '#7D8796');
    gradient.addColorStop(1, '#5A6372');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-2.6, 0);
    ctx.quadraticCurveTo(-2.9, -2.2, -1, -2.9);
    ctx.quadraticCurveTo(1.2, -3.5, 2.4, -1.8);
    ctx.quadraticCurveTo(3, -0.4, 2.4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,68,82,.5)';
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.moveTo(0.4, -1.6);
    ctx.lineTo(1, -0.5);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-2.2, -1.9);
    ctx.quadraticCurveTo(-1, -3.6, 1.2, -3.3);
    ctx.quadraticCurveTo(2.5, -2.8, 2.2, -2);
    ctx.quadraticCurveTo(0.8, -2.5, 0, -1.9);
    ctx.quadraticCurveTo(-1, -2.4, -2.2, -1.9);
    ctx.fill();
  } else if (k === 'sled') {
    shadow(1.5, 5, 1);
    ctx.strokeStyle = '#B5332B';
    ctx.lineWidth = 0.42;
    [
      [0.9, -0.8],
      [0, 0],
    ].forEach(([ox, oy]) => {
      ctx.beginPath();
      ctx.moveTo(-3.8 + ox, -0.3 + oy);
      ctx.lineTo(2.8 + ox, -0.3 + oy);
      ctx.quadraticCurveTo(4.3 + ox, -0.4 + oy, 4.3 + ox, -1.9 + oy);
      ctx.stroke();
    });
    ctx.strokeStyle = '#5E4126';
    ctx.lineWidth = 0.3;
    [
      [-2.6, 0],
      [1.6, 0],
    ].forEach(([px]) => {
      ctx.beginPath();
      ctx.moveTo(px, -0.4);
      ctx.lineTo(px + 0.2, -1.7);
      ctx.moveTo(px + 0.9, -1.2);
      ctx.lineTo(px + 1.1, -2.5);
      ctx.stroke();
    });
    const gradient = ctx.createLinearGradient(0, -2.8, 0, -1.5);
    gradient.addColorStop(0, '#D09A5E');
    gradient.addColorStop(1, '#9A6836');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-3.4, -1.6);
    ctx.lineTo(2.6, -1.6);
    ctx.lineTo(3.6, -2.7);
    ctx.lineTo(-2.4, -2.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,28,.6)';
    ctx.lineWidth = 0.16;
    [-0.33, 0, 0.33].forEach(u => {
      ctx.beginPath();
      ctx.moveTo(-3.1 + u + 0.35, -1.95 - u * 1.1 + 0.0);
      ctx.lineTo(2.9 + u + 0.35, -1.95 - u * 1.1);
      ctx.stroke();
    });
    ctx.strokeStyle = '#E8D9B8';
    ctx.lineWidth = 0.16;
    ctx.beginPath();
    ctx.moveTo(4.3, -1.9);
    ctx.quadraticCurveTo(6.2, -0.6, 7.4, -0.1);
    ctx.stroke();
    snow(-1.2, -2.75, 1.3, 0.3);
  } else if (k === 'lamp') {
    shadow(1.6, 3, 0.8);
    const gradient = ctx.createRadialGradient(0, -11.6, 0.4, 0, -11.6, 8);
    gradient.addColorStop(0, 'rgba(255,214,130,.5)');
    gradient.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, -11.6, 8, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#39414F';
    ctx.fillRect(-0.32, -10.4, 0.64, 10.5);
    ctx.fillRect(-0.75, -0.5, 1.5, 0.6);
    ctx.fillRect(-0.6, -10.7, 1.2, 0.4);
    ctx.fillStyle = '#FFD98A';
    ctx.fillRect(-0.95, -12.9, 1.9, 2.2);
    ctx.fillStyle = '#FFF6DC';
    ctx.fillRect(-0.35, -12.5, 0.7, 1.5);
    ctx.strokeStyle = '#39414F';
    ctx.lineWidth = 0.24;
    ctx.strokeRect(-0.95, -12.9, 1.9, 2.2);
    ctx.fillStyle = '#39414F';
    ctx.beginPath();
    ctx.moveTo(-1.35, -12.9);
    ctx.lineTo(0, -14.1);
    ctx.lineTo(1.35, -12.9);
    ctx.closePath();
    ctx.fill();
    snow(0, -13.75, 0.95, 0.4);
    ctx.fillStyle = '#C0392B';
    ctx.beginPath();
    ctx.arc(0.75, -10.2, 0.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#2F7D52';
    ctx.beginPath();
    ctx.ellipse(-0.1, -10.25, 0.75, 0.35, -0.3, 0, 7);
    ctx.fill();
  } else if (k === 'logs') {
    shadow(1.8, 3.8, 1);
    [
      [-1.5, -1.1],
      [1.5, -1.1],
      [0, -3],
    ].forEach(([lx, ly]) => {
      ctx.fillStyle = '#6B4A2F';
      ctx.beginPath();
      ctx.ellipse(lx + 1.2, ly - 0.5, 1.5, 1.15, 0, 0, 7);
      ctx.fill();
      ctx.fillRect(lx, ly - 1.65, 1.2, 2.3);
      const gradient = ctx.createRadialGradient(lx, ly - 0.5, 0.1, lx, ly - 0.5, 1.3);
      gradient.addColorStop(0, '#E9C897');
      gradient.addColorStop(1, '#B88A52');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(lx, ly - 0.5, 1.25, 1.15, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,80,40,.6)';
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.ellipse(lx, ly - 0.5, 0.65, 0.6, 0, 0, 7);
      ctx.stroke();
    });
    snow(0.7, -4.25, 1.7, 0.5);
  } else if (k === 'pile') {
    shadow(1.2, 2.6, 0.8);
    [
      [-1.3, -0.8],
      [0, -0.8],
      [1.3, -0.8],
      [-0.65, -1.9],
      [0.65, -1.9],
      [0, -3],
    ].forEach(([bx, by]) => {
      const gradient = ctx.createRadialGradient(bx - 0.25, by - 0.3, 0.05, bx, by, 0.82);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(0.7, '#EDF3FA');
      gradient.addColorStop(1, '#B5C9E2');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(bx, by, 0.78, 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110,140,185,.5)';
      ctx.lineWidth = 0.1;
      ctx.stroke();
    });
  } else if (k === 'flag') {
    const col = snowballColor(decoration[4]),
      w = Math.sin(performance.now() / 330 + x) * 0.45;
    ctx.strokeStyle = '#6B4A2F';
    ctx.lineWidth = 0.42;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12.4);
    ctx.stroke();
    const gradient = ctx.createLinearGradient(0, 0, 5.6, 0);
    gradient.addColorStop(0, snowballShade(col, 0.15));
    gradient.addColorStop(1, snowballShade(col, -0.25));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, -12.2);
    ctx.quadraticCurveTo(2.6, -12.6 + w, 5.6, -10.7 + w);
    ctx.quadraticCurveTo(2.8, -10.2 - w * 0.5, 0, -9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,60,.35)';
    ctx.lineWidth = 0.16;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(1.7, -10.9 + w * 0.4, 0.62, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -12.5, 0.5, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
const SNOWBALL_KIDS = {
  'f-stand': ['gi/d1b5d0bd679f7b.webp?v=1', 'gi/33a13945c315c4.webp?v=1', 94, 150],
  'f-walk1': ['gi/034195297f99e1.webp?v=1', 'gi/c0bc2a3dfc54b5.webp?v=1', 96, 150],
  'f-walk2': ['gi/a077492d5146b0.webp?v=1', 'gi/142d9f246b5e9b.webp?v=1', 93, 150],
  'f-wind': ['gi/8f4bc98e762f35.webp?v=1', 'gi/3bedca0782cec0.webp?v=1', 105, 150],
  'f-throw': ['gi/775134a2e49c93.webp?v=1', 'gi/adc1591c7c49ed.webp?v=1', 135, 150],
  'f-hit': ['gi/fb7ef3ee97b2d7.webp?v=1', 'gi/1f3c72acfa2cd4.webp?v=1', 117, 150],
  'f-cheer': ['gi/83697656eef5c9.webp?v=1', 'gi/5d0041fa3c8ebb.webp?v=1', 110, 150],
  down: ['gi/21dc3936f39a19.webp?v=1', 'gi/22669d63a28d41.webp?v=1', 188, 175],
  'b-stand': ['gi/20402286b8bb8d.webp?v=1', 'gi/e4cbe33923b754.webp?v=1', 91, 150],
  'b-walk1': ['gi/955831eb371c14.webp?v=1', 'gi/786f8014843d17.webp?v=1', 92, 150],
  'b-walk2': ['gi/4f510452fdcdb3.webp?v=1', 'gi/8676556da8255e.webp?v=1', 99, 150],
  'b-wind': ['gi/ece1d20fd7ead7.webp?v=1', 'gi/f6e6234ca229bc.webp?v=1', 114, 150],
};
const SNOWBALL_PROPS = {
  'fort-front': ['gi/8bd8a80f36adc2.webp?v=1', 253, 150],
  'fort-back': ['gi/b0422ef24a0a02.webp?v=1', 262, 150],
  pile: ['gi/c3290e65d4d624.webp?v=1', 108, 90],
  tree: ['gi/dfd15526e4ab26.webp?v=1', 162, 220],
  snowman: ['gi/7b74d9c0dd1259.webp?v=1', 136, 170],
  sled: ['gi/6402065ee52673.webp?v=1', 153, 100],
  fence: ['gi/b9f45529bd9d66.webp?v=1', 173, 110],
  lamp: ['gi/abc7c92685132b.webp?v=1', 144, 220],
};
/* Art only. Falls back to the drawn versions until the pictures have loaded. Data in 89_snowball_sprites_data.js. */
const snowballArt = { n: 0, need: 0, k: {}, p: {} };
(() => {
  const ld = (src, cb) => {
    snowballArt.need++;
    const image = new Image();
    image.onload = () => {
      snowballArt.n++;
      cb && cb();
    };
    image.src = src;
    return image;
  };
  for (const n in SNOWBALL_KIDS)
    snowballArt.k[n] = {
      b: ld(SNOWBALL_KIDS[n][0]),
      t: ld(SNOWBALL_KIDS[n][1]),
      w: SNOWBALL_KIDS[n][2],
      h: SNOWBALL_KIDS[n][3],
    };
  for (const n in SNOWBALL_PROPS)
    snowballArt.p[n] = { i: ld(SNOWBALL_PROPS[n][0]), w: SNOWBALL_PROPS[n][1], h: SNOWBALL_PROPS[n][2] };
})();
const snowballArtReady = () => snowballArt.need > 0 && snowballArt.n >= snowballArt.need;
const SNOWBALL_POSE = {
  f: {
    st: 'f-stand',
    w1: 'f-walk1',
    w2: 'f-walk2',
    ch: 'f-wind',
    th: 'f-throw',
    hit: 'f-hit',
    dn: 'down',
    win: 'f-cheer',
  },
  b: { st: 'b-stand', w1: 'b-walk1', w2: 'b-walk2', ch: 'b-wind', th: 'b-walk1', hit: 'b-stand', dn: 'down' },
};
function snowballSprite(col, pose, back) {
  if (!snowballArtReady()) return snowballKidDrawn(col, pose, back);
  const state = SnowballState,
    key = 'n' + col + pose + (back ? 'b' : 'f');
  let sp = state.cache[key];
  if (sp) return sp;
  const sprite = snowballArt.k[SNOWBALL_POSE[back ? 'b' : 'f'][pose] || (back ? 'b-stand' : 'f-stand')],
    ppl = state.res / 34,
    canvas = document.createElement('canvas');
  canvas.width = Math.ceil(46 * ppl);
  canvas.height = Math.ceil(42 * ppl);
  const ctx = canvas.getContext('2d');
  // tint layer: the white parka, hat and scarf multiplied by the team colour
  const tc = document.createElement('canvas');
  tc.width = sprite.w;
  tc.height = sprite.h;
  const t = tc.getContext('2d');
  t.drawImage(sprite.t, 0, 0);
  t.globalCompositeOperation = 'multiply';
  t.fillStyle = col;
  t.fillRect(0, 0, sprite.w, sprite.h);
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(sprite.t, 0, 0);
  const down = pose === 'dn',
    hU = down ? 23 : 37,
    wU = (hU * sprite.w) / sprite.h,
    x = (23 - wU / 2) * ppl,
    y = (39.4 - hU) * ppl;
  ctx.imageSmoothingQuality = 'high';
  if (pose === 'hit' && back) {
    ctx.translate(23 * ppl, 39 * ppl);
    ctx.rotate(0.2);
    ctx.translate(-23 * ppl, -39 * ppl);
  }
  ctx.drawImage(sprite.b, x, y, wU * ppl, hU * ppl);
  ctx.drawImage(tc, x, y, wU * ppl, hU * ppl);
  if (pose === 'hit' && back) {
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    [
      [24, 20, 3.2],
      [27, 23, 2],
      [21, 24, 1.8],
      [26, 11, 1.8],
    ].forEach(([px, py, r]) => {
      ctx.beginPath();
      ctx.arc(px * ppl, py * ppl, r * ppl, 0, 7);
      ctx.fill();
    });
  }
  state.cache[key] = canvas;
  return canvas;
}
function snowballFortSprite(P, cx, cy) {
  if (!snowballArtReady()) return snowballFortDrawn(P, cx, cy);
  const state = SnowballState,
    kk = 'nfort' + cx;
  let sp = state.cache[kk];
  if (sp) return sp;
  const ppl = (state.res / 34) * 3,
    canvas = document.createElement('canvas');
  canvas.width = Math.ceil(44 * ppl);
  canvas.height = Math.ceil(26 * ppl);
  const ctx = canvas.getContext('2d');
  ctx.scale(ppl, ppl);
  // my fort is seen from inside (wall on the far side), theirs from outside
  const mine = cx > 80,
    A = snowballArt.p[mine ? 'fort-back' : 'fort-front'],
    w = 31,
    h = (w * A.h) / A.w,
    yc = mine ? 9.2 : 16.6;
  ctx.fillStyle = 'rgba(104,138,190,.35)';
  ctx.beginPath();
  ctx.ellipse(23.2, yc + h * 0.42, w * 0.5, h * 0.22, 0, 0, 7);
  ctx.fill();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(A.i, 22 - w / 2, yc - h / 2, w, h);
  state.cache[kk] = canvas;
  return canvas;
}
function snowballDeco(ctx, d) {
  const k = d[0],
    M = {
      tree: ['tree', 15.5],
      man: ['snowman', 10.5],
      sled: ['sled', 4.6],
      fence: ['fence', 6.4],
      lamp: ['lamp', 14],
      pile: ['pile', 4.2],
    }[k];
  if (!M || !snowballArtReady()) return snowballDecoDrawn(ctx, d);
  const A = snowballArt.p[M[0]],
    h = M[1] * d[3],
    w = (h * A.w) / A.h,
    x = d[1],
    y = d[2];
  ctx.fillStyle = 'rgba(95,118,150,.22)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.22, y, w * 0.52, Math.max(0.8, h * 0.07), -0.15, 0, 7);
  ctx.fill();
  if (k === 'lamp') {
    const gradient = ctx.createRadialGradient(x, y - h * 0.78, 0.4, x, y - h * 0.78, 8);
    gradient.addColorStop(0, 'rgba(255,214,130,.45)');
    gradient.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.78, 8, 0, 7);
    ctx.fill();
  }
  ctx.drawImage(A.i, x - w / 2, y - h + h * 0.03, w, h);
}
/* the three fence pieces of the detail pass become one piece each; redraw the cached field once the art is in */
setTimeout(function chk() {
  if (snowballArtReady()) {
    if (window.SnowballState && SnowballState.cache)
      for (const k in SnowballState.cache)
        if (/^(bg|fort)/.test(k) === false && k[0] !== 'n' && !/^bg/.test(k)) delete SnowballState.cache[k];
  } else setTimeout(chk, 150);
}, 150);
