/* Stack Up */
arcDefine('stack', {
  title: 'Stack Up',
  blurb: 'Drop the sliding block. Line it up or lose the overhang.',
  c1: '#FF8A3D',
  c2: '#C2410C',
  icon: arcadeIcon(
    '#FF8A3D',
    '<rect x="9" y="26" width="20" height="5" rx="1" fill="#fff"/><rect x="11" y="20" width="17" height="5" rx="1" fill="#FFE1C7"/><rect x="12" y="14" width="15" height="5" rx="1" fill="#fff"/><rect x="17" y="8" width="15" height="5" rx="1" fill="#FFD60A"/>',
  ),
});

function drawCity(ctx, height, up) {
  /* Stack Up sunset city: sky, sun, stars, clouds, two rows of lit buildings that sink as the tower grows */
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#8E7BE0');
  gradient.addColorStop(0.3, '#C9A0E8');
  gradient.addColorStop(0.58, '#FFB7CF');
  gradient.addColorStop(0.8, '#FFD7B5');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 100, height);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (const [x, y, r] of [
    [10, 0.18, 0.5],
    [82, 0.22, 0.45],
    [23, 0.3, 0.35],
    [72, 0.14, 0.4],
    [50, 0.08, 0.35],
    [92, 0.36, 0.3],
  ]) {
    ctx.beginPath();
    ctx.arc(x, height * y, r, 0, 7);
    ctx.fill();
  }
  const sy = height * 0.6 + up * 0.15,
    sg = ctx.createRadialGradient(50, sy, 0, 50, sy, 26);
  sg.addColorStop(0, '#FFF4D6');
  sg.addColorStop(0.55, '#FFD08A');
  sg.addColorStop(1, 'rgba(255,208,138,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(50, sy, 26, 0, 7);
  ctx.fill();
  const CP = window.arcadePicture && arcadePicture('wk_cloud'),
    ct = LESS_MOTION ? 0 : performance.now() / 1000;
  if (CP)
    for (const [x, y, w, a] of [
      [2, 0.42, 34, 0.95],
      [64, 0.36, 27, 0.9],
      [30, 0.27, 19, 0.7],
      [74, 0.02, 30, 0.9],
      [-6, -0.2, 36, 0.95],
      [48, -0.42, 24, 0.8],
      [10, -0.7, 30, 0.9],
      [70, -1, 34, 0.95],
      [24, -1.3, 26, 0.85],
    ]) {
      const yy = height * y + up * 0.25;
      if (yy < -20 || yy > height * 0.75) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(CP, x + Math.sin(ct * 0.16 + x) * 5, yy, w, w * 0.468);
      ctx.globalAlpha = 1;
    }
  else
    for (const [x, y, w] of [
      [6, 0.44, 28],
      [66, 0.4, 22],
    ]) {
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      const yy = height * y + up * 0.25;
      ctx.beginPath();
      ctx.roundRect(x, yy, w, 6.5, 3.25);
      ctx.fill();
    }
  const row = (L, col, k, base) => {
    for (const [x, w, h] of L) {
      const y0 = base + up * k - h;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x, y0, w, h + 80, [1.5, 1.5, 0, 0]);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,227,160,.55)';
      for (let yy = y0 + 3.5; yy < base + up * k - 4; yy += 4)
        for (let xx = x + 2.2; xx < x + w - 2.6; xx += 3.6) {
          const q = Math.sin((xx - x) * 12.9 + (yy - y0) * 7.3 + x) * 43.7;
          ctx.fillStyle = q - Math.floor(q) < 0.3 ? 'rgba(40,24,90,.35)' : 'rgba(255,227,160,.75)';
          ctx.fillRect(xx, yy, 1.6, 1.8);
        }
    }
  };
  row(
    [
      [0, 18, 44],
      [20, 13, 31],
      [64, 15, 49],
      [82, 18, 36],
    ],
    '#5E4A9E',
    0.35,
    height * 0.86,
  );
  row(
    [
      [8, 15, 28],
      [74, 14, 25],
    ],
    '#7A62B8',
    0.5,
    height * 0.88,
  );
  ctx.fillStyle = '#3A2D6E';
  ctx.fillRect(0, height * 0.88 + up * 0.5, 100, height);
}
/* Stack Up */
(() => {
  const stack = ARC.stack;
  if (!stack) return;
  stack.how =
    'Tap to drop the sliding slab. Whatever hangs over is sliced off and falls. Land it perfectly to keep its size. How tall can you go?';
  stack.initTower = function (state) {
    state.b = [{ x: 0, z: 0, w: 30, d: 30 }];
    state.ax = 1;
    state.mv = { x: -34, z: 0, w: 30, d: 30, dir: 1, sp: 34 };
    state.cam = 0;
    state.hue = 330 + state.rnd() * 14; // pink to peach
    state.chop = [];
    state.perf = [];
    state.score = 0;
  };
})();
