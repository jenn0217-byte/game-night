/* art: chunky shaded kids in parkas, drawn once per colour and pose and reused (facing left; mirrored when they face right) */
const SF_SKIN = ['#FCE6D6', '#F2C4A6', '#D99A78'],
  SF_BOOT = '#3E3383';
function sfBall3(c, x, y, r, col, lt, dk) {
  const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
  g.addColorStop(0, lt);
  g.addColorStop(0.5, col);
  g.addColorStop(1, dk);
  c.fillStyle = g;
  return g;
}
function sfKidArt0(c, col, pose, back) {
  const lt = sfShade(col, 0.5),
    dk = sfShade(col, -0.42),
    md = sfShade(col, -0.15);
  const E = (x, y, rx, ry, f, rot) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot || 0, 0, 7);
    c.fillStyle = f;
    c.fill();
  };
  const sp = (x, y, r, a, b, d) => {
    sfBall3(c, x, y, r, a, b, d);
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  if (pose === 'dn') {
    /* flat on their back, hood knocked off, mittens flung */
    const bg = c.createLinearGradient(0, -9, 0, 0);
    bg.addColorStop(0, lt);
    bg.addColorStop(0.6, col);
    bg.addColorStop(1, dk);
    E(1, -3.6, 9.2, 4.6, bg);
    E(10.6, -5.6, 2.6, 2, SF_BOOT);
    E(11.4, -2.2, 2.6, 2, sfShade(SF_BOOT, -0.3));
    const hg = c.createRadialGradient(-11, -6, 0.5, -10, -4, 5.4);
    hg.addColorStop(0, SF_SKIN[0]);
    hg.addColorStop(1, SF_SKIN[2]);
    E(-10, -4.2, 5, 4.4, hg);
    c.strokeStyle = '#5A3A2A';
    c.lineWidth = 0.55;
    c.lineCap = 'round';
    [
      [-12.4, -5.6],
      [-9.6, -6.2],
    ].forEach(([x, y]) => {
      c.beginPath();
      c.moveTo(x - 0.9, y);
      c.lineTo(x + 0.9, y);
      c.stroke();
    });
    c.beginPath();
    c.arc(-11, -2.7, 1, 0.2, Math.PI - 0.2);
    c.stroke();
    sp(-17.5, -1.4, 3.4, lt, col, dk);
    sp(-19.8, -4.4, 1.5, '#fff', lt, col);
    sp(-3, -11.2, 1.7, lt, md, dk);
    sp(5.6, -10.4, 1.7, lt, md, dk);
    return;
  }
  const walk = pose === 'w1' ? 1 : pose === 'w2' ? -1 : 0,
    bob = walk ? -0.6 : 0,
    lean = pose === 'hit' ? 0.22 : 0;
  c.save();
  c.rotate(lean);
  const MW = (x, y, r) => sp(x, y, r, '#FFFFFF', '#EEF2F7', '#AEB9C8');
  if (back) {
    /* seen from behind: round hood, white pompom, one white mitten out to the side */
    E(3.2 + walk * 1.4, -1.7 - (walk > 0 ? 1 : 0), 3.5, 2.2, sfShade(SF_BOOT, -0.25));
    E(-2.6 - walk * 1.4, -1.6 - (walk < 0 ? 1 : 0), 3.6, 2.3, SF_BOOT);
    const bg = c.createRadialGradient(-3.4, -17 + bob, 1, 0, -12 + bob, 12.5);
    bg.addColorStop(0, sfShade(col, 0.25));
    bg.addColorStop(0.48, md);
    bg.addColorStop(1, dk);
    E(0, -11.8 + bob, 8.7, 9.1, bg);
    c.globalAlpha = 0.25;
    E(0, -4.2 + bob, 7.2, 2, dk);
    c.globalAlpha = 1;
    c.strokeStyle = md;
    c.lineWidth = 4.2;
    c.lineCap = 'round';
    if (pose !== 'ch' && pose !== 'th') {
      c.beginPath();
      c.moveTo(5, -15.5 + bob);
      c.lineTo(7.6 - walk * 0.6, -10.4 + bob);
      c.stroke();
      MW(8 - walk * 0.6, -9.2 + bob, 2.3);
    }
    E(-8, -22.6 + bob, 1.1, 1.6, SF_SKIN[1]);
    c.globalAlpha = 0.35;
    E(0, -16.6 + bob, 6.2, 1.6, dk);
    c.globalAlpha = 1;
    const hg = c.createRadialGradient(-3.2, -28.5 + bob, 0.8, 0, -24 + bob, 10.5);
    hg.addColorStop(0, lt);
    hg.addColorStop(0.5, col);
    hg.addColorStop(1, dk);
    E(0, -24 + bob, 8.6, 8.4, hg);
    c.strokeStyle = 'rgba(255,255,255,.22)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.arc(0, -24 + bob, 6.4, Math.PI * 1.05, Math.PI * 1.55);
    c.stroke();
    sp(3.8, -31 + bob, 2.6, '#FFFFFF', '#F2F5FA', '#BFC9D6');
    if (pose === 'ch') {
      c.strokeStyle = md;
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(3.6, -18 + bob);
      c.lineTo(7, -28.4 + bob);
      c.stroke();
      MW(7.4, -30.2 + bob, 2.3);
      sfBall3(c, 8.2, -33.4 + bob, 2.7, '#fff', '#fff', '#B8C9DA');
      c.beginPath();
      c.arc(8.2, -33.4 + bob, 2.7, 0, 7);
      c.fill();
    }
    if (pose === 'th') {
      c.strokeStyle = md;
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(-3, -18 + bob);
      c.lineTo(-10, -22.4 + bob);
      c.stroke();
      MW(-10.8, -23 + bob, 2.3);
    }
    if (pose === 'hit') {
      c.fillStyle = 'rgba(255,255,255,.95)';
      [
        [1, -15, 3],
        [3.2, -13, 1.8],
        [-1.2, -12.6, 1.6],
        [2.4, -26, 1.6],
      ].forEach(([x, y, r]) => {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      });
    }
    c.restore();
    return;
  }
  /* boots */ E(3.2 + walk * 1.4, -1.7 - (walk > 0 ? 1 : 0), 3.5, 2.2, sfShade(SF_BOOT, -0.25));
  E(-2.6 - walk * 1.4, -1.6 - (walk < 0 ? 1 : 0), 3.6, 2.3, SF_BOOT);
  E(-3.4 - walk * 1.4, -2.4 - (walk < 0 ? 1 : 0), 1.6, 0.7, 'rgba(255,255,255,.22)');
  /* back arm */ if (pose === 'ch') {
    c.strokeStyle = dk;
    c.lineWidth = 4.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(4, -17 + bob);
    c.lineTo(7.2, -27.5 + bob);
    c.stroke();
    MW(7.6, -29.4 + bob, 2.3);
    sfBall3(c, 8.6, -32.6 + bob, 2.7, '#fff', '#fff', '#B8C9DA');
    c.beginPath();
    c.arc(8.6, -32.6 + bob, 2.7, 0, 7);
    c.fill();
  } else E(6.4, -13.5 + bob, 2.6, 4.6, dk, -0.3);
  /* parka */ const bg = c.createRadialGradient(-3.4, -17 + bob, 1, 0, -12 + bob, 12.5);
  bg.addColorStop(0, lt);
  bg.addColorStop(0.48, col);
  bg.addColorStop(1, dk);
  E(0, -11.8 + bob, 8.7, 9.1, bg);
  c.globalAlpha = 0.25;
  E(0, -4.2 + bob, 7.2, 2, dk);
  c.globalAlpha = 1;
  /* head + brimmed cap */ const fg = c.createRadialGradient(-4.4, -24.6 + bob, 0.6, -1, -22.6 + bob, 8.4);
  fg.addColorStop(0, SF_SKIN[0]);
  fg.addColorStop(0.7, SF_SKIN[1]);
  fg.addColorStop(1, SF_SKIN[2]);
  E(-0.6, -22.8 + bob, 7.4, 7.2, fg);
  if (pose === 'hit') {
    c.strokeStyle = '#2A1B14';
    c.lineWidth = 0.5;
    c.lineCap = 'round';
    [
      [-6.4, -22.6],
      [-3.2, -22.8],
    ].forEach(([x, y]) => {
      c.beginPath();
      c.moveTo(x - 0.7, y - 0.7 + bob);
      c.lineTo(x + 0.7, y + 0.7 + bob);
      c.moveTo(x + 0.7, y - 0.7 + bob);
      c.lineTo(x - 0.7, y + 0.7 + bob);
      c.stroke();
    });
    E(-4.8, -21.2 + bob, 0.9, 1.1, '#7A2E2E');
  } else {
    E(-6.4, -22.6 + bob, 0.62, 0.95, '#24160F');
    E(-3.2, -22.8 + bob, 0.62, 0.95, '#24160F');
    E(-6.2, -23 + bob, 0.2, 0.25, '#fff');
    E(-3, -23.2 + bob, 0.2, 0.25, '#fff');
    E(-7.2, -20.4 + bob, 1.1, 0.6, 'rgba(232,110,110,.35)');
    E(-5, -19.6 + bob, 1, 0.45, 'rgba(150,70,60,.55)');
  }
  const hg = c.createRadialGradient(-2.6, -31 + bob, 0.8, 0.6, -26.5 + bob, 9.5);
  hg.addColorStop(0, lt);
  hg.addColorStop(0.5, col);
  hg.addColorStop(1, dk);
  c.fillStyle = hg;
  c.beginPath();
  c.ellipse(0.8, -25.6 + bob, 8.3, 6.6, 0, Math.PI, 0);
  c.closePath();
  c.fill();
  c.fillStyle = dk;
  c.beginPath();
  c.ellipse(-5.6, -25.4 + bob, 4.6, 1.35, -0.08, 0, 7);
  c.fill();
  c.fillStyle = md;
  c.beginPath();
  c.ellipse(-5.8, -25.8 + bob, 4.2, 0.8, -0.08, 0, 7);
  c.fill();
  /* pompom */ sp(2.6, -32.4 + bob, 2.3, '#fff', lt, col);
  /* front arm */ c.strokeStyle = md;
  c.lineWidth = 4.4;
  c.lineCap = 'round';
  c.beginPath();
  if (pose === 'th') {
    c.moveTo(-3, -17 + bob);
    c.lineTo(-10.8, -19 + bob);
    c.stroke();
    MW(-11.6, -19.2 + bob, 2.3);
  } else if (pose === 'hit') {
    c.moveTo(-3, -16);
    c.lineTo(-8.6, -22);
    c.stroke();
    MW(-9.2, -23, 2.2);
  } else {
    c.moveTo(-3.4, -16.4 + bob);
    c.lineTo(-6.6 + walk * 0.8, -9.8 + bob);
    c.stroke();
    MW(-7 + walk * 0.8, -8.6 + bob, 2.3);
  }
  if (pose === 'hit') {
    c.fillStyle = 'rgba(255,255,255,.95)';
    [
      [1, -15, 3],
      [3.2, -13, 1.8],
      [-1.2, -12.6, 1.6],
      [2.4, -17.2, 1.4],
    ].forEach(([x, y, r]) => {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    });
  }
  c.restore();
}
function sfSpriteOld(col, pose, back) {
  const S = SnowballState,
    key = col + pose + (back ? 'b' : 'f');
  let sp = S.cache[key];
  if (sp) return sp;
  const ppl = S.res / 34,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(46 * ppl);
  cv.height = Math.ceil(42 * ppl);
  const c = cv.getContext('2d');
  c.scale(ppl, ppl);
  c.translate(23, 38);
  sfKidArt(c, col, pose, back);
  S.cache[key] = cv;
  return cv;
}
function sfFortSprite0(P, cx, cy) {
  const S = SnowballState,
    kk = 'fort' + cx;
  let sp = S.cache[kk];
  if (sp) return sp;
  const ppl = (S.res / 34) * 3,
    w = 44,
    h = 26,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(w * ppl);
  cv.height = Math.ceil(h * ppl);
  const c = cv.getContext('2d');
  c.scale(ppl, ppl);
  /* drawn in field units around the fort centre (110,58) shifted to (17,11) */ c.translate(22 - cx, 14 - cy);
  /* a smooth horseshoe snowbank: dense overlapping mounds along the arc, thickest at the back, then one soft highlight ridge */
  const A = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40,
      f = t * (P.length - 1),
      k = Math.min(P.length - 2, Math.floor(f)),
      u = f - k,
      x = P[k][0] + (P[k + 1][0] - P[k][0]) * u,
      y = P[k][1] + (P[k + 1][1] - P[k][1]) * u;
    A.push([x, y, 3.3 + 1.1 * Math.pow(Math.sin(Math.PI * t), 0.35)]);
  }
  c.fillStyle = 'rgba(104,138,190,.42)';
  for (const [x, y, r] of A) {
    c.beginPath();
    c.ellipse(x + 1.9, y + 0.9, r * 1.15, r * 0.5, 0, 0, 7);
    c.fill();
  }
  const B = A.slice().sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of B) {
    const g = c.createLinearGradient(x, y - r * 1.7, x, y + r * 0.5);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.45, '#F4F8FD');
    g.addColorStop(0.75, '#D0DFF1');
    g.addColorStop(1, '#98B3D8');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y - r * 0.55, r * 1.05, r * 0.95, 0, 0, 7);
    c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.95)';
  c.lineWidth = 1.1;
  c.lineCap = 'round';
  c.beginPath();
  A.forEach(([x, y, r], i) => {
    const yy = y - r * 1.15;
    i ? c.lineTo(x - 0.3, yy) : c.moveTo(x - 0.3, yy);
  });
  c.stroke();
  c.strokeStyle = 'rgba(150,180,215,.35)';
  c.lineWidth = 0.35;
  c.beginPath();
  A.forEach(([x, y, r], i) => {
    const yy = y + r * 0.32;
    i ? c.lineTo(x, yy) : c.moveTo(x, yy);
  });
  c.stroke();
  S.cache[kk] = cv;
  return cv;
}
function sfKidPose(K, T) {
  if (K.down) return 'dn';
  if (T - K.hitT < SF.STUN * 1000) return 'hit';
  if (K.chg) return 'ch';
  if (T - K.throwT < 260) return 'th';
  if (K.moving) return Math.floor(K.walk * 6.5) % 2 ? 'w1' : 'w2';
  return 'st';
}
/* the snowfield: soft blue shading toward the edges, wind-blown drifts, snow grain and sparkle (drawn once per size) */
const SF_DECO = [
  ['tree', 136, 11, 1],
  ['tree', 150, 15, 1.15],
  ['tree', 124, 8, 0.8],
  ['bush', 144, 22, 1],
  ['tree', 6, 84, 1.1],
  ['tree', 17, 89, 0.9],
  ['man', 27, 80, 1],
  ['bush', 9, 74, 0.9],
];
function sfRand(n) {
  let x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
function sfBg0() {
  const S = SnowballState,
    key = 'bg' + S.cv.width + 'x' + S.cv.height + (S.rot ? 'r' : '');
  if (S.cache[key]) return S.cache[key];
  const cv = document.createElement('canvas');
  cv.width = S.cv.width;
  cv.height = S.cv.height;
  const c = cv.getContext('2d'),
    Lw = S.Lw,
    Lh = S.Lh;
  sfLand(c, 1, 0, 0);
  const base = c.createLinearGradient(0, 0, 0, Lh);
  base.addColorStop(0, '#EEF4FB');
  base.addColorStop(0.35, '#FBFDFF');
  base.addColorStop(1, '#F3F8FD');
  c.fillStyle = base;
  c.fillRect(0, 0, Lw, Lh);
  sfLand(c, S.sc, S.ox, S.oy);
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
    c.save();
    c.translate(x, y);
    c.rotate(a);
    let g = c.createRadialGradient(0, ry * 0.5, 1, 0, ry * 0.5, rx);
    g.addColorStop(0, 'rgba(150,180,220,.13)');
    g.addColorStop(1, 'rgba(150,180,220,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, ry * 0.55, rx, ry * 1.1, 0, 0, 7);
    c.fill();
    g = c.createRadialGradient(-rx * 0.15, -ry * 0.2, 1, 0, 0, rx * 0.9);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, 0, rx * 0.9, ry * 0.8, 0, 0, 7);
    c.fill();
    c.restore();
  });
  /* grain: thousands of tiny blue-grey flecks and dimples */
  for (let i = 0; i < 1600; i++) {
    const x = sfRand(i) * SF.W,
      y = sfRand(i + 9e3) * SF.H,
      r = 0.12 + sfRand(i + 5e3) * 0.32;
    c.fillStyle = `rgba(${(120 + sfRand(i + 7) * 40) | 0},${(150 + sfRand(i + 8) * 40) | 0},205,${0.05 + sfRand(i + 3e3) * 0.11})`;
    c.beginPath();
    c.ellipse(x, y, r * 1.6, r * 0.8, 0, 0, 7);
    c.fill();
  }
  for (let i = 0; i < 260; i++) {
    const x = sfRand(i + 2e4) * SF.W,
      y = sfRand(i + 3e4) * SF.H;
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath();
    c.arc(x, y, 0.18 + sfRand(i + 4e4) * 0.2, 0, 7);
    c.fill();
  }
  sfLand(c, 1, 0, 0);
  const vg = c.createRadialGradient(
    Lw * 0.52,
    Lh * 0.52,
    Math.min(Lw, Lh) * 0.28,
    Lw * 0.5,
    Lh * 0.5,
    Math.hypot(Lw, Lh) * 0.56,
  );
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(0.6, 'rgba(214,228,245,.45)');
  vg.addColorStop(1, 'rgba(128,165,212,.9)');
  c.fillStyle = vg;
  c.fillRect(0, 0, Lw, Lh);
  S.cache[key] = cv;
  return cv;
}
/* scenery in the quiet corners: snowy pines, a bush, a snowman */
function sfDeco0(c, [k, x, y, s]) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = 'rgba(95,118,150,.22)';
  c.beginPath();
  c.ellipse(k === 'tree' ? 4.5 : 2.6, 0, k === 'tree' ? 7 : 4, k === 'tree' ? 1.8 : 1.2, -0.2, 0, 7);
  c.fill();
  if (k === 'tree') {
    c.fillStyle = '#6B4A2F';
    c.fillRect(-0.7, -2.6, 1.4, 2.8);
    [
      [0, -2.4, 6.2, 5.4],
      [0, -6.4, 5, 5],
      [0, -10.2, 3.8, 4.6],
    ].forEach(([cx, by, w, h], i) => {
      const g = c.createLinearGradient(-w, 0, w, 0);
      g.addColorStop(0, '#2F7D52');
      g.addColorStop(0.55, '#1E5C3A');
      g.addColorStop(1, '#143F28');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(cx - w, by);
      c.quadraticCurveTo(cx, by + 1, cx + w, by);
      c.lineTo(cx, by - h);
      c.closePath();
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.moveTo(cx - w * 0.55, by - h * 0.42);
      c.quadraticCurveTo(cx - w * 0.2, by - h * 0.3, cx, by - h * 0.45);
      c.quadraticCurveTo(cx + w * 0.25, by - h * 0.3, cx + w * 0.5, by - h * 0.46);
      c.lineTo(cx, by - h);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      c.ellipse(cx - w * 0.6, by - 0.2, w * 0.32, 0.55, 0, 0, 7);
      c.ellipse(cx + w * 0.45, by - 0.1, w * 0.3, 0.5, 0, 0, 7);
      c.fill();
    });
  } else if (k === 'bush') {
    [
      [-1.6, -1.6, 2],
      [1.4, -1.8, 2.2],
      [0, -3, 2.1],
    ].forEach(([bx, by, r]) => {
      const g = c.createRadialGradient(bx - 0.6, by - 0.6, 0.2, bx, by, r);
      g.addColorStop(0, '#3C9161');
      g.addColorStop(1, '#1D5A37');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx, by, r, 0, 7);
      c.fill();
    });
    c.fillStyle = '#FFFFFF';
    [
      [-1.6, -3.2, 1.3],
      [1.4, -3.6, 1.4],
      [0, -4.6, 1.3],
    ].forEach(([bx, by, r]) => {
      c.beginPath();
      c.ellipse(bx, by, r, r * 0.55, 0, 0, 7);
      c.fill();
    });
  } else {
    const ball = (by, r) => {
      const g = c.createRadialGradient(-r * 0.35, by - r * 0.4, 0.2, 0, by, r * 1.05);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.7, '#EEF4FB');
      g.addColorStop(1, '#B8CDE6');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, by, r, 0, 7);
      c.fill();
    };
    ball(-2.6, 2.8);
    ball(-6.6, 2.1);
    c.strokeStyle = '#6B4A2F';
    c.lineWidth = 0.35;
    c.beginPath();
    c.moveTo(-1.8, -6.8);
    c.lineTo(-4, -8.4);
    c.moveTo(1.8, -6.8);
    c.lineTo(4, -8.6);
    c.stroke();
    ball(-9.9, 1.6);
    c.fillStyle = '#D7263D';
    c.fillRect(-1.6, -8.6, 3.2, 0.7);
    c.fillRect(0.6, -8.4, 0.7, 2);
    c.fillStyle = '#22262E';
    [
      [-0.55, -10.3],
      [0.55, -10.3],
      [0, -6.8],
      [0, -5.6],
    ].forEach(([a, b]) => {
      c.beginPath();
      c.arc(a, b, 0.22, 0, 7);
      c.fill();
    });
    c.fillStyle = '#FF8A1F';
    c.beginPath();
    c.moveTo(0, -9.9);
    c.lineTo(-1.7, -9.6);
    c.lineTo(0, -9.4);
    c.fill();
    c.fillStyle = '#22262E';
    c.fillRect(-1.3, -11.9, 2.6, 0.45);
    c.fillRect(-0.9, -13.6, 1.8, 1.8);
  }
  c.restore();
}
/* light snowfall in front of everything */
function sfSnowfall(c, T) {
  const S = SnowballState;
  if (!S.flakes)
    S.flakes = Array.from({ length: 70 }, (_, i) => [
      sfRand(i + 5e4),
      sfRand(i + 6e4),
      0.4 + sfRand(i + 7e4) * 0.8,
      0.15 + sfRand(i + 8e4) * 0.28,
      sfRand(i + 9e4) * 6.28,
    ]);
  sfLand(c, 1, 0, 0);
  c.fillStyle = 'rgba(255,255,255,.9)';
  const t = T / 1000;
  for (const f of S.flakes) {
    const y = ((f[1] + t * f[2] * 0.05) % 1) * S.Lh,
      x = ((f[0] + Math.sin(t * 0.6 + f[4]) * 0.01 + t * 0.006) % 1) * S.Lw;
    c.globalAlpha = 0.55 + f[3];
    c.beginPath();
    c.arc(x, y, f[3] * S.sc * 0.9, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  sfLand(c, S.sc, S.ox, S.oy);
}
/* tips show the first few times only: throw first, then walking */
function sfCoach(done) {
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
function sfGift(c, g, T) {
  const b = Math.sin(T / 260 + g.x) * 0.35,
    x = g.x,
    y = g.y;
  c.save();
  c.translate(x, y);
  c.scale(1.5, 1.5);
  c.translate(-x, -y);
  c.fillStyle = 'rgba(95,118,150,.25)';
  c.beginPath();
  c.ellipse(x + 1.4, y + 0.1, 2.6, 0.8, 0, 0, 7);
  c.fill();
  const col = { big: '#2F7FE0', triple: '#FF7A1F', cocoa: '#D7263D' }[g.k],
    gr = c.createLinearGradient(x - 1.8, 0, x + 1.8, 0);
  gr.addColorStop(0, sfShade(col, 0.25));
  gr.addColorStop(1, sfShade(col, -0.25));
  c.fillStyle = gr;
  c.fillRect(x - 1.8, y - 3.2 + b, 3.6, 3.2);
  c.fillStyle = sfShade(col, 0.35);
  c.fillRect(x - 2, y - 3.9 + b, 4, 0.9);
  c.fillStyle = '#FFD23F';
  c.fillRect(x - 0.35, y - 3.9 + b, 0.7, 3.9);
  c.fillRect(x - 2, y - 3.6 + b, 4, 0.45);
  c.beginPath();
  c.ellipse(x - 0.8, y - 4.3 + b, 0.8, 0.45, -0.5, 0, 7);
  c.ellipse(x + 0.8, y - 4.3 + b, 0.8, 0.45, 0.5, 0, 7);
  c.fill();
  const iy = y - 7.2 + b;
  c.fillStyle = 'rgba(255,255,255,.95)';
  c.strokeStyle = 'rgba(47,117,152,.9)';
  c.lineWidth = 0.2;
  if (g.k === 'big') {
    c.beginPath();
    c.arc(x, iy, 1.5, 0, 7);
    c.fill();
    c.stroke();
  } else if (g.k === 'triple')
    [-1.5, 0, 1.5].forEach(o => {
      c.beginPath();
      c.arc(x + o, iy, 0.7, 0, 7);
      c.fill();
      c.stroke();
    });
  else {
    c.fillStyle = '#FFFFFF';
    c.fillRect(x - 1, iy - 0.9, 2, 2);
    c.strokeRect(x - 1, iy - 0.9, 2, 2);
    c.fillStyle = '#7A4A2A';
    c.fillRect(x - 0.8, iy - 0.8, 1.6, 0.5);
    c.beginPath();
    c.arc(x + 1.35, iy + 0.1, 0.5, -1.4, 1.4);
    c.stroke();
  }
  c.restore();
}
