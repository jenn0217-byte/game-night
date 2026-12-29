/* art: chunky shaded kids in parkas, drawn once per colour and pose and reused (facing left; mirrored when they face right) */
const SNOWBALL_SKIN = ['#FCE6D6', '#F2C4A6', '#D99A78'],
  SNOWBALL_BOOT = '#3E3383';
function snowballBall3(ctx, x, y, r, col, lt, dk) {
  const gradient = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
  gradient.addColorStop(0, lt);
  gradient.addColorStop(0.5, col);
  gradient.addColorStop(1, dk);
  ctx.fillStyle = gradient;
  return gradient;
}
function snowballKidBody(ctx, col, pose, back) {
  const light = snowballShade(col, 0.5),
    dark = snowballShade(col, -0.42),
    middle = snowballShade(col, -0.15);
  const ellipse = (x, y, rx, ry, f, rot) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7);
    ctx.fillStyle = f;
    ctx.fill();
  };
  const ball = (x, y, r, a, b, d) => {
    snowballBall3(ctx, x, y, r, a, b, d);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };
  if (pose === 'dn') {
    /* flat on their back, hood knocked off, mittens flung */
    const gradient = ctx.createLinearGradient(0, -9, 0, 0);
    gradient.addColorStop(0, light);
    gradient.addColorStop(0.6, col);
    gradient.addColorStop(1, dark);
    ellipse(1, -3.6, 9.2, 4.6, gradient);
    ellipse(10.6, -5.6, 2.6, 2, SNOWBALL_BOOT);
    ellipse(11.4, -2.2, 2.6, 2, snowballShade(SNOWBALL_BOOT, -0.3));
    const hg = ctx.createRadialGradient(-11, -6, 0.5, -10, -4, 5.4);
    hg.addColorStop(0, SNOWBALL_SKIN[0]);
    hg.addColorStop(1, SNOWBALL_SKIN[2]);
    ellipse(-10, -4.2, 5, 4.4, hg);
    ctx.strokeStyle = '#5A3A2A';
    ctx.lineWidth = 0.55;
    ctx.lineCap = 'round';
    [
      [-12.4, -5.6],
      [-9.6, -6.2],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(x - 0.9, y);
      ctx.lineTo(x + 0.9, y);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(-11, -2.7, 1, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ball(-17.5, -1.4, 3.4, light, col, dark);
    ball(-19.8, -4.4, 1.5, '#fff', light, col);
    ball(-3, -11.2, 1.7, light, middle, dark);
    ball(5.6, -10.4, 1.7, light, middle, dark);
    return;
  }
  const walk = pose === 'w1' ? 1 : pose === 'w2' ? -1 : 0,
    bob = walk ? -0.6 : 0,
    lean = pose === 'hit' ? 0.22 : 0;
  ctx.save();
  ctx.rotate(lean);
  const snowball = (x, y, r) => ball(x, y, r, '#FFFFFF', '#EEF2F7', '#AEB9C8');
  if (back) {
    /* seen from behind: round hood, white pompom, one white mitten out to the side */
    ellipse(3.2 + walk * 1.4, -1.7 - (walk > 0 ? 1 : 0), 3.5, 2.2, snowballShade(SNOWBALL_BOOT, -0.25));
    ellipse(-2.6 - walk * 1.4, -1.6 - (walk < 0 ? 1 : 0), 3.6, 2.3, SNOWBALL_BOOT);
    const gradient = ctx.createRadialGradient(-3.4, -17 + bob, 1, 0, -12 + bob, 12.5);
    gradient.addColorStop(0, snowballShade(col, 0.25));
    gradient.addColorStop(0.48, middle);
    gradient.addColorStop(1, dark);
    ellipse(0, -11.8 + bob, 8.7, 9.1, gradient);
    ctx.globalAlpha = 0.25;
    ellipse(0, -4.2 + bob, 7.2, 2, dark);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = middle;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    if (pose !== 'ch' && pose !== 'th') {
      ctx.beginPath();
      ctx.moveTo(5, -15.5 + bob);
      ctx.lineTo(7.6 - walk * 0.6, -10.4 + bob);
      ctx.stroke();
      snowball(8 - walk * 0.6, -9.2 + bob, 2.3);
    }
    ellipse(-8, -22.6 + bob, 1.1, 1.6, SNOWBALL_SKIN[1]);
    ctx.globalAlpha = 0.35;
    ellipse(0, -16.6 + bob, 6.2, 1.6, dark);
    ctx.globalAlpha = 1;
    const hg = ctx.createRadialGradient(-3.2, -28.5 + bob, 0.8, 0, -24 + bob, 10.5);
    hg.addColorStop(0, light);
    hg.addColorStop(0.5, col);
    hg.addColorStop(1, dark);
    ellipse(0, -24 + bob, 8.6, 8.4, hg);
    ctx.strokeStyle = 'rgba(255,255,255,.22)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(0, -24 + bob, 6.4, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
    ball(3.8, -31 + bob, 2.6, '#FFFFFF', '#F2F5FA', '#BFC9D6');
    if (pose === 'ch') {
      ctx.strokeStyle = middle;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(3.6, -18 + bob);
      ctx.lineTo(7, -28.4 + bob);
      ctx.stroke();
      snowball(7.4, -30.2 + bob, 2.3);
      snowballBall3(ctx, 8.2, -33.4 + bob, 2.7, '#fff', '#fff', '#B8C9DA');
      ctx.beginPath();
      ctx.arc(8.2, -33.4 + bob, 2.7, 0, 7);
      ctx.fill();
    }
    if (pose === 'th') {
      ctx.strokeStyle = middle;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-3, -18 + bob);
      ctx.lineTo(-10, -22.4 + bob);
      ctx.stroke();
      snowball(-10.8, -23 + bob, 2.3);
    }
    if (pose === 'hit') {
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      [
        [1, -15, 3],
        [3.2, -13, 1.8],
        [-1.2, -12.6, 1.6],
        [2.4, -26, 1.6],
      ].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      });
    }
    ctx.restore();
    return;
  }
  // boots
  ellipse(3.2 + walk * 1.4, -1.7 - (walk > 0 ? 1 : 0), 3.5, 2.2, snowballShade(SNOWBALL_BOOT, -0.25));
  ellipse(-2.6 - walk * 1.4, -1.6 - (walk < 0 ? 1 : 0), 3.6, 2.3, SNOWBALL_BOOT);
  ellipse(-3.4 - walk * 1.4, -2.4 - (walk < 0 ? 1 : 0), 1.6, 0.7, 'rgba(255,255,255,.22)');
  // back arm
  if (pose === 'ch') {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, -17 + bob);
    ctx.lineTo(7.2, -27.5 + bob);
    ctx.stroke();
    snowball(7.6, -29.4 + bob, 2.3);
    snowballBall3(ctx, 8.6, -32.6 + bob, 2.7, '#fff', '#fff', '#B8C9DA');
    ctx.beginPath();
    ctx.arc(8.6, -32.6 + bob, 2.7, 0, 7);
    ctx.fill();
  } else ellipse(6.4, -13.5 + bob, 2.6, 4.6, dark, -0.3);
  // parka
  const gradient = ctx.createRadialGradient(-3.4, -17 + bob, 1, 0, -12 + bob, 12.5);
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.48, col);
  gradient.addColorStop(1, dark);
  ellipse(0, -11.8 + bob, 8.7, 9.1, gradient);
  ctx.globalAlpha = 0.25;
  ellipse(0, -4.2 + bob, 7.2, 2, dark);
  ctx.globalAlpha = 1;
  // head + brimmed cap
  const fg = ctx.createRadialGradient(-4.4, -24.6 + bob, 0.6, -1, -22.6 + bob, 8.4);
  fg.addColorStop(0, SNOWBALL_SKIN[0]);
  fg.addColorStop(0.7, SNOWBALL_SKIN[1]);
  fg.addColorStop(1, SNOWBALL_SKIN[2]);
  ellipse(-0.6, -22.8 + bob, 7.4, 7.2, fg);
  if (pose === 'hit') {
    ctx.strokeStyle = '#2A1B14';
    ctx.lineWidth = 0.5;
    ctx.lineCap = 'round';
    [
      [-6.4, -22.6],
      [-3.2, -22.8],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(x - 0.7, y - 0.7 + bob);
      ctx.lineTo(x + 0.7, y + 0.7 + bob);
      ctx.moveTo(x + 0.7, y - 0.7 + bob);
      ctx.lineTo(x - 0.7, y + 0.7 + bob);
      ctx.stroke();
    });
    ellipse(-4.8, -21.2 + bob, 0.9, 1.1, '#7A2E2E');
  } else {
    ellipse(-6.4, -22.6 + bob, 0.62, 0.95, '#24160F');
    ellipse(-3.2, -22.8 + bob, 0.62, 0.95, '#24160F');
    ellipse(-6.2, -23 + bob, 0.2, 0.25, '#fff');
    ellipse(-3, -23.2 + bob, 0.2, 0.25, '#fff');
    ellipse(-7.2, -20.4 + bob, 1.1, 0.6, 'rgba(232,110,110,.35)');
    ellipse(-5, -19.6 + bob, 1, 0.45, 'rgba(150,70,60,.55)');
  }
  const hg = ctx.createRadialGradient(-2.6, -31 + bob, 0.8, 0.6, -26.5 + bob, 9.5);
  hg.addColorStop(0, light);
  hg.addColorStop(0.5, col);
  hg.addColorStop(1, dark);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(0.8, -25.6 + bob, 8.3, 6.6, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(-5.6, -25.4 + bob, 4.6, 1.35, -0.08, 0, 7);
  ctx.fill();
  ctx.fillStyle = middle;
  ctx.beginPath();
  ctx.ellipse(-5.8, -25.8 + bob, 4.2, 0.8, -0.08, 0, 7);
  ctx.fill();
  // pompom
  ball(2.6, -32.4 + bob, 2.3, '#fff', light, col);
  // front arm
  ctx.strokeStyle = middle;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (pose === 'th') {
    ctx.moveTo(-3, -17 + bob);
    ctx.lineTo(-10.8, -19 + bob);
    ctx.stroke();
    snowball(-11.6, -19.2 + bob, 2.3);
  } else if (pose === 'hit') {
    ctx.moveTo(-3, -16);
    ctx.lineTo(-8.6, -22);
    ctx.stroke();
    snowball(-9.2, -23, 2.2);
  } else {
    ctx.moveTo(-3.4, -16.4 + bob);
    ctx.lineTo(-6.6 + walk * 0.8, -9.8 + bob);
    ctx.stroke();
    snowball(-7 + walk * 0.8, -8.6 + bob, 2.3);
  }
  if (pose === 'hit') {
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    [
      [1, -15, 3],
      [3.2, -13, 1.8],
      [-1.2, -12.6, 1.6],
      [2.4, -17.2, 1.4],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    });
  }
  ctx.restore();
}
function snowballKidDrawn(col, pose, back) {
  const state = SnowballState,
    key = col + pose + (back ? 'b' : 'f');
  let sp = state.cache[key];
  if (sp) return sp;
  const ppl = state.res / 34,
    canvas = document.createElement('canvas');
  canvas.width = Math.ceil(46 * ppl);
  canvas.height = Math.ceil(42 * ppl);
  const ctx = canvas.getContext('2d');
  ctx.scale(ppl, ppl);
  ctx.translate(23, 38);
  snowballKidArt(ctx, col, pose, back);
  state.cache[key] = canvas;
  return canvas;
}
function snowballFortBase(fort, cx, cy) {
  const state = SnowballState,
    kk = 'fort' + cx;
  let sp = state.cache[kk];
  if (sp) return sp;
  const ppl = (state.res / 34) * 3,
    w = 44,
    h = 26,
    canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * ppl);
  canvas.height = Math.ceil(h * ppl);
  const ctx = canvas.getContext('2d');
  ctx.scale(ppl, ppl);
  // drawn in field units around the fort centre (110,58) shifted to (17,11)
  ctx.translate(22 - cx, 14 - cy);
  /* a smooth horseshoe snowbank: dense overlapping mounds along the arc, thickest at the back, then one soft highlight ridge */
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
  ctx.fillStyle = 'rgba(104,138,190,.42)';
  for (const [x, y, r] of list) {
    ctx.beginPath();
    ctx.ellipse(x + 1.9, y + 0.9, r * 1.15, r * 0.5, 0, 0, 7);
    ctx.fill();
  }
  const B = list.slice().sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of B) {
    const gradient = ctx.createLinearGradient(x, y - r * 1.7, x, y + r * 0.5);
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.45, '#F4F8FD');
    gradient.addColorStop(0.75, '#D0DFF1');
    gradient.addColorStop(1, '#98B3D8');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y - r * 0.55, r * 1.05, r * 0.95, 0, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.95)';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  list.forEach(([x, y, r], i) => {
    const yy = y - r * 1.15;
    i ? ctx.lineTo(x - 0.3, yy) : ctx.moveTo(x - 0.3, yy);
  });
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150,180,215,.35)';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  list.forEach(([x, y, r], i) => {
    const yy = y + r * 0.32;
    i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
  });
  ctx.stroke();
  state.cache[kk] = canvas;
  return canvas;
}
function snowballKidPose(K, THREE) {
  if (K.down) return 'dn';
  if (THREE - K.hitT < SNOWBALL_FIELD.STUN * 1000) return 'hit';
  if (K.chg) return 'ch';
  if (THREE - K.throwT < 260) return 'th';
  if (K.moving) return Math.floor(K.walk * 6.5) % 2 ? 'w1' : 'w2';
  return 'st';
}
/* the snowfield: soft blue shading toward the edges, wind-blown drifts, snow grain and sparkle (drawn once per size) */
const SNOWBALL_DECO = [
  ['tree', 136, 11, 1],
  ['tree', 150, 15, 1.15],
  ['tree', 124, 8, 0.8],
  ['bush', 144, 22, 1],
  ['tree', 6, 84, 1.1],
  ['tree', 17, 89, 0.9],
  ['man', 27, 80, 1],
  ['bush', 9, 74, 0.9],
];
function snowballRandom(n) {
  let x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
function snowballBackgroundBase() {
  const state = SnowballState,
    key = 'bg' + state.cv.width + 'x' + state.cv.height + (state.rot ? 'r' : '');
  if (state.cache[key]) return state.cache[key];
  const canvas = document.createElement('canvas');
  canvas.width = state.cv.width;
  canvas.height = state.cv.height;
  const ctx = canvas.getContext('2d'),
    landWidth = state.Lw,
    landHeight = state.Lh;
  snowballLand(ctx, 1, 0, 0);
  const base = ctx.createLinearGradient(0, 0, 0, landHeight);
  base.addColorStop(0, '#EEF4FB');
  base.addColorStop(0.35, '#FBFDFF');
  base.addColorStop(1, '#F3F8FD');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, landWidth, landHeight);
  snowballLand(ctx, state.sc, state.ox, state.oy);
  /* drifts: long soft mounds lit from the upper left */
  [
    [30, 20, 26, 5, -0.25],
    [78, 12, 30, 4, -0.1],
    [120, 30, 22, 4, 0.15],
    [44, 58, 24, 4.5, -0.3],
    [86, 74, 30, 5, 0.1],
    [136, 84, 26, 4, -0.15],
    [64, 40, 18, 3, 0.35],
    [150, 52, 14, 3, 0.2],
    [18, 44, 14, 3, -0.4],
  ].forEach(([x, y, rx, ry, a]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    let gradient = ctx.createRadialGradient(0, ry * 0.5, 1, 0, ry * 0.5, rx);
    gradient.addColorStop(0, 'rgba(150,180,220,.13)');
    gradient.addColorStop(1, 'rgba(150,180,220,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, ry * 0.55, rx, ry * 1.1, 0, 0, 7);
    ctx.fill();
    gradient = ctx.createRadialGradient(-rx * 0.15, -ry * 0.2, 1, 0, 0, rx * 0.9);
    gradient.addColorStop(0, 'rgba(255,255,255,.95)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.9, ry * 0.8, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  });
  /* grain: thousands of tiny blue-grey flecks and dimples */
  for (let i = 0; i < 1600; i++) {
    const x = snowballRandom(i) * SNOWBALL_FIELD.W,
      y = snowballRandom(i + 9e3) * SNOWBALL_FIELD.H,
      r = 0.12 + snowballRandom(i + 5e3) * 0.32;
    ctx.fillStyle = `rgba(${(120 + snowballRandom(i + 7) * 40) | 0},${(150 + snowballRandom(i + 8) * 40) | 0},205,${0.05 + snowballRandom(i + 3e3) * 0.11})`;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.6, r * 0.8, 0, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 260; i++) {
    const x = snowballRandom(i + 2e4) * SNOWBALL_FIELD.W,
      y = snowballRandom(i + 3e4) * SNOWBALL_FIELD.H;
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.beginPath();
    ctx.arc(x, y, 0.18 + snowballRandom(i + 4e4) * 0.2, 0, 7);
    ctx.fill();
  }
  snowballLand(ctx, 1, 0, 0);
  const gradient = ctx.createRadialGradient(
    landWidth * 0.52,
    landHeight * 0.52,
    Math.min(landWidth, landHeight) * 0.28,
    landWidth * 0.5,
    landHeight * 0.5,
    Math.hypot(landWidth, landHeight) * 0.56,
  );
  gradient.addColorStop(0, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.6, 'rgba(214,228,245,.45)');
  gradient.addColorStop(1, 'rgba(128,165,212,.9)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, landWidth, landHeight);
  state.cache[key] = canvas;
  return canvas;
}
/* scenery in the quiet corners: snowy pines, a bush, a snowman */
function snowballTreeOrBush(ctx, [k, x, y, s]) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(95,118,150,.22)';
  ctx.beginPath();
  ctx.ellipse(k === 'tree' ? 4.5 : 2.6, 0, k === 'tree' ? 7 : 4, k === 'tree' ? 1.8 : 1.2, -0.2, 0, 7);
  ctx.fill();
  if (k === 'tree') {
    ctx.fillStyle = '#6B4A2F';
    ctx.fillRect(-0.7, -2.6, 1.4, 2.8);
    [
      [0, -2.4, 6.2, 5.4],
      [0, -6.4, 5, 5],
      [0, -10.2, 3.8, 4.6],
    ].forEach(([cx, by, w, h], i) => {
      const gradient = ctx.createLinearGradient(-w, 0, w, 0);
      gradient.addColorStop(0, '#2F7D52');
      gradient.addColorStop(0.55, '#1E5C3A');
      gradient.addColorStop(1, '#143F28');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(cx - w, by);
      ctx.quadraticCurveTo(cx, by + 1, cx + w, by);
      ctx.lineTo(cx, by - h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.55, by - h * 0.42);
      ctx.quadraticCurveTo(cx - w * 0.2, by - h * 0.3, cx, by - h * 0.45);
      ctx.quadraticCurveTo(cx + w * 0.25, by - h * 0.3, cx + w * 0.5, by - h * 0.46);
      ctx.lineTo(cx, by - h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath();
      ctx.ellipse(cx - w * 0.6, by - 0.2, w * 0.32, 0.55, 0, 0, 7);
      ctx.ellipse(cx + w * 0.45, by - 0.1, w * 0.3, 0.5, 0, 0, 7);
      ctx.fill();
    });
  } else if (k === 'bush') {
    [
      [-1.6, -1.6, 2],
      [1.4, -1.8, 2.2],
      [0, -3, 2.1],
    ].forEach(([bx, by, r]) => {
      const gradient = ctx.createRadialGradient(bx - 0.6, by - 0.6, 0.2, bx, by, r);
      gradient.addColorStop(0, '#3C9161');
      gradient.addColorStop(1, '#1D5A37');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, 7);
      ctx.fill();
    });
    ctx.fillStyle = '#FFFFFF';
    [
      [-1.6, -3.2, 1.3],
      [1.4, -3.6, 1.4],
      [0, -4.6, 1.3],
    ].forEach(([bx, by, r]) => {
      ctx.beginPath();
      ctx.ellipse(bx, by, r, r * 0.55, 0, 0, 7);
      ctx.fill();
    });
  } else {
    const ball = (by, r) => {
      const gradient = ctx.createRadialGradient(-r * 0.35, by - r * 0.4, 0.2, 0, by, r * 1.05);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(0.7, '#EEF4FB');
      gradient.addColorStop(1, '#B8CDE6');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, by, r, 0, 7);
      ctx.fill();
    };
    ball(-2.6, 2.8);
    ball(-6.6, 2.1);
    ctx.strokeStyle = '#6B4A2F';
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(-1.8, -6.8);
    ctx.lineTo(-4, -8.4);
    ctx.moveTo(1.8, -6.8);
    ctx.lineTo(4, -8.6);
    ctx.stroke();
    ball(-9.9, 1.6);
    ctx.fillStyle = '#D7263D';
    ctx.fillRect(-1.6, -8.6, 3.2, 0.7);
    ctx.fillRect(0.6, -8.4, 0.7, 2);
    ctx.fillStyle = '#22262E';
    [
      [-0.55, -10.3],
      [0.55, -10.3],
      [0, -6.8],
      [0, -5.6],
    ].forEach(([a, b]) => {
      ctx.beginPath();
      ctx.arc(a, b, 0.22, 0, 7);
      ctx.fill();
    });
    ctx.fillStyle = '#FF8A1F';
    ctx.beginPath();
    ctx.moveTo(0, -9.9);
    ctx.lineTo(-1.7, -9.6);
    ctx.lineTo(0, -9.4);
    ctx.fill();
    ctx.fillStyle = '#22262E';
    ctx.fillRect(-1.3, -11.9, 2.6, 0.45);
    ctx.fillRect(-0.9, -13.6, 1.8, 1.8);
  }
  ctx.restore();
}
/* light snowfall in front of everything */
function snowballSnowfall(ctx, THREE) {
  const state = SnowballState;
  if (!state.flakes)
    state.flakes = Array.from({ length: 70 }, (_, i) => [
      snowballRandom(i + 5e4),
      snowballRandom(i + 6e4),
      0.4 + snowballRandom(i + 7e4) * 0.8,
      0.15 + snowballRandom(i + 8e4) * 0.28,
      snowballRandom(i + 9e4) * 6.28,
    ]);
  snowballLand(ctx, 1, 0, 0);
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  const t = THREE / 1000;
  for (const flake of state.flakes) {
    const y = ((flake[1] + t * flake[2] * 0.05) % 1) * state.Lh,
      x = ((flake[0] + Math.sin(t * 0.6 + flake[4]) * 0.01 + t * 0.006) % 1) * state.Lw;
    ctx.globalAlpha = 0.55 + flake[3];
    ctx.beginPath();
    ctx.arc(x, y, flake[3] * state.sc * 0.9, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  snowballLand(ctx, state.sc, state.ox, state.oy);
}
/* tips show the first few times only: throw first, then walking */
function snowballCoach(done) {
  let v = +Saved.get('gn-snow-tips') || 0;
  if (done) {
    const n = done === 'throw' ? Math.max(v, 1) : v >= 1 ? 2 : v;
    if (n !== v) {
      Saved.set('gn-snow-tips', String(n));
    }
    return;
  }
  return v === 0 ? 'throw' : v === 1 ? 'walk' : '';
}
/* a wrapped present that bobs on the snow, with what is inside shown above it */
function snowballGift(ctx, gift, THREE) {
  const bob = Math.sin(THREE / 260 + gift.x) * 0.35,
    x = gift.x,
    y = gift.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.5, 1.5);
  ctx.translate(-x, -y);
  ctx.fillStyle = 'rgba(95,118,150,.25)';
  ctx.beginPath();
  ctx.ellipse(x + 1.4, y + 0.1, 2.6, 0.8, 0, 0, 7);
  ctx.fill();
  const col = { big: '#2F7FE0', triple: '#FF7A1F', cocoa: '#D7263D' }[gift.k],
    gradient = ctx.createLinearGradient(x - 1.8, 0, x + 1.8, 0);
  gradient.addColorStop(0, snowballShade(col, 0.25));
  gradient.addColorStop(1, snowballShade(col, -0.25));
  ctx.fillStyle = gradient;
  ctx.fillRect(x - 1.8, y - 3.2 + bob, 3.6, 3.2);
  ctx.fillStyle = snowballShade(col, 0.35);
  ctx.fillRect(x - 2, y - 3.9 + bob, 4, 0.9);
  ctx.fillStyle = '#FFD23F';
  ctx.fillRect(x - 0.35, y - 3.9 + bob, 0.7, 3.9);
  ctx.fillRect(x - 2, y - 3.6 + bob, 4, 0.45);
  ctx.beginPath();
  ctx.ellipse(x - 0.8, y - 4.3 + bob, 0.8, 0.45, -0.5, 0, 7);
  ctx.ellipse(x + 0.8, y - 4.3 + bob, 0.8, 0.45, 0.5, 0, 7);
  ctx.fill();
  const iy = y - 7.2 + bob;
  ctx.fillStyle = 'rgba(255,255,255,.95)';
  ctx.strokeStyle = 'rgba(47,117,152,.9)';
  ctx.lineWidth = 0.2;
  if (gift.k === 'big') {
    ctx.beginPath();
    ctx.arc(x, iy, 1.5, 0, 7);
    ctx.fill();
    ctx.stroke();
  } else if (gift.k === 'triple')
    [-1.5, 0, 1.5].forEach(o => {
      ctx.beginPath();
      ctx.arc(x + o, iy, 0.7, 0, 7);
      ctx.fill();
      ctx.stroke();
    });
  else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 1, iy - 0.9, 2, 2);
    ctx.strokeRect(x - 1, iy - 0.9, 2, 2);
    ctx.fillStyle = '#7A4A2A';
    ctx.fillRect(x - 0.8, iy - 0.8, 1.6, 0.5);
    ctx.beginPath();
    ctx.arc(x + 1.35, iy + 0.1, 0.5, -1.4, 1.4);
    ctx.stroke();
  }
  ctx.restore();
}
