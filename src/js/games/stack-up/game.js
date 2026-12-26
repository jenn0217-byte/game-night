/* Stack Up */
arcDefine('stack', {
  title: 'Stack Up',
  blurb: 'Drop the sliding block. Line it up or lose the overhang.',
  c1: '#FF8A3D',
  c2: '#C2410C',
  icon: arcIco(
    '#FF8A3D',
    '<rect x="9" y="26" width="20" height="5" rx="1" fill="#fff"/><rect x="11" y="20" width="17" height="5" rx="1" fill="#FFE1C7"/><rect x="12" y="14" width="15" height="5" rx="1" fill="#fff"/><rect x="17" y="8" width="15" height="5" rx="1" fill="#FFD60A"/>',
  ),
});

function __sbxCity(c, H, up) {
  /* Stack Up sunset city: sky, sun, stars, clouds, two rows of lit buildings that sink as the tower grows */
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#8E7BE0');
  g.addColorStop(0.3, '#C9A0E8');
  g.addColorStop(0.58, '#FFB7CF');
  g.addColorStop(0.8, '#FFD7B5');
  c.fillStyle = g;
  c.fillRect(0, 0, 100, H);
  c.fillStyle = 'rgba(255,255,255,.8)';
  for (const [x, y, r] of [
    [10, 0.18, 0.5],
    [82, 0.22, 0.45],
    [23, 0.3, 0.35],
    [72, 0.14, 0.4],
    [50, 0.08, 0.35],
    [92, 0.36, 0.3],
  ]) {
    c.beginPath();
    c.arc(x, H * y, r, 0, 7);
    c.fill();
  }
  const sy = H * 0.6 + up * 0.15,
    sg = c.createRadialGradient(50, sy, 0, 50, sy, 26);
  sg.addColorStop(0, '#FFF4D6');
  sg.addColorStop(0.55, '#FFD08A');
  sg.addColorStop(1, 'rgba(255,208,138,0)');
  c.fillStyle = sg;
  c.beginPath();
  c.arc(50, sy, 26, 0, 7);
  c.fill();
  const CP = window.__wkPic && __wkPic('wk_cloud'),
    ct = (window.__wkRm ??= matchMedia('(prefers-reduced-motion:reduce)').matches) ? 0 : performance.now() / 1000;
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
      const yy = H * y + up * 0.25;
      if (yy < -20 || yy > H * 0.75) continue;
      c.globalAlpha = a;
      c.drawImage(CP, x + Math.sin(ct * 0.16 + x) * 5, yy, w, w * 0.468);
      c.globalAlpha = 1;
    }
  else
    for (const [x, y, w] of [
      [6, 0.44, 28],
      [66, 0.4, 22],
    ]) {
      c.fillStyle = 'rgba(255,255,255,.7)';
      const yy = H * y + up * 0.25;
      c.beginPath();
      c.roundRect(x, yy, w, 6.5, 3.25);
      c.fill();
    }
  const row = (L, col, k, base) => {
    for (const [x, w, h] of L) {
      const y0 = base + up * k - h;
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(x, y0, w, h + 80, [1.5, 1.5, 0, 0]);
      c.fill();
      c.fillStyle = 'rgba(255,227,160,.55)';
      for (let yy = y0 + 3.5; yy < base + up * k - 4; yy += 4)
        for (let xx = x + 2.2; xx < x + w - 2.6; xx += 3.6) {
          const q = Math.sin((xx - x) * 12.9 + (yy - y0) * 7.3 + x) * 43.7;
          c.fillStyle = q - Math.floor(q) < 0.3 ? 'rgba(40,24,90,.35)' : 'rgba(255,227,160,.75)';
          c.fillRect(xx, yy, 1.6, 1.8);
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
    H * 0.86,
  );
  row(
    [
      [8, 15, 28],
      [74, 14, 25],
    ],
    '#7A62B8',
    0.5,
    H * 0.88,
  );
  c.fillStyle = '#3A2D6E';
  c.fillRect(0, H * 0.88 + up * 0.5, 100, H);
}
/* Stack Up */
(() => {
  const K = ARC.stack;
  if (!K) return;
  K.how =
    'Tap to drop the sliding slab. Whatever hangs over is sliced off and falls. Land it perfectly to keep its size. How tall can you go?';
  K.rules = [
    'Tallest tower wins',
    'Tap to drop the slab. Slabs come from alternating sides.',
    'The part hanging over is sliced off, so the slabs shrink.',
    'A perfect drop keeps the full size and scores a bonus.',
  ];
  K.init = function (S) {
    S.b = [{ x: 0, z: 0, w: 30, d: 30 }];
    S.ax = 1;
    S.mv = { x: -34, z: 0, w: 30, d: 30, dir: 1, sp: 34 };
    S.cam = 0;
    S.hue = 330 + S.rnd() * 14; /* pink to peach */
    S.chop = [];
    S.perf = [];
    S.score = 0;
  };
})();
