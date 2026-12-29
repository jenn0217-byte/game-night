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

/* the two rows of houses: x, width, height; the side that faces the sun is lit */
const CITY_ROWS = [
  {
    front: ['#6F59B4', '#4E3C8C'],
    lit: '#F3A2A8',
    houses: [
      [0, 18, 44],
      [20, 13, 31],
      [64, 15, 49],
      [82, 18, 36],
    ],
  },
  {
    front: ['#8D74CC', '#6550A6'],
    lit: '#FFBDB0',
    houses: [
      [8, 15, 28],
      [74, 14, 25],
    ],
  },
];
const CITY_TOP = 60, // room above the ground line for the tallest house and its mast
  CITY_FOOT = 16; // the walls go on below it, behind the dark ground
/* a part of the picture that never changes: painted once, then only laid down, pixel on pixel */
const stackPictures = {};
function stackPicture(ctx, name, x, y, wide, high, paint) {
  const sharp = ctx.getTransform().a,
    key = [name, sharp, wide, high].join();
  let picture = stackPictures[name];
  if (!picture || picture.key !== key) {
    picture = stackPictures[name] = document.createElement('canvas');
    picture.key = key;
    picture.width = Math.ceil(wide * sharp);
    picture.height = Math.ceil(high * sharp);
    const pen = picture.getContext('2d');
    pen.scale(sharp, sharp);
    paint(pen);
  }
  const snap = value => Math.round(value * sharp) / sharp;
  ctx.drawImage(picture, snap(x), snap(y), picture.width / sharp, picture.height / sharp);
}
function cityRow(ctx, index, ground, height) {
  if (ground - CITY_TOP > height) return;
  stackPicture(ctx, 'row' + index, 0, ground - CITY_TOP, 100, CITY_TOP + CITY_FOOT, pen => {
    for (const house of CITY_ROWS[index].houses) cityHouse(pen, house, CITY_ROWS[index]);
  });
}
function cityHouse(pen, [x, wide, high], { front, lit }) {
  const top = CITY_TOP - high,
    toSun = x + wide / 2 < 50 ? 1 : -1,
    edge = toSun > 0 ? x + wide : x,
    wall = pen.createLinearGradient(0, top, 0, CITY_TOP + 10);
  wall.addColorStop(0, front[0]);
  wall.addColorStop(1, front[1]);
  /* tank and mast on the roof */
  pen.fillStyle = front[1];
  pen.fillRect(x + wide * 0.18, top - 2.4, wide * 0.26, 3);
  pen.fillRect(x + wide * 0.7, top - 5.5, 0.5, 6);
  pen.fillStyle = '#FF7FA8';
  pen.beginPath();
  pen.arc(x + wide * 0.7 + 0.25, top - 5.7, 0.6, 0, 7);
  pen.fill();
  pen.fillStyle = wall;
  pen.beginPath();
  pen.roundRect(x, top, wide, high + CITY_FOOT, [1, 1, 0, 0]);
  pen.fill();
  /* evening sun on the side that faces it */
  const glow = pen.createLinearGradient(edge, 0, edge - toSun * wide * 0.7, 0);
  glow.addColorStop(0, lit);
  glow.addColorStop(1, 'rgba(255,170,170,0)');
  pen.globalAlpha = 0.5;
  pen.fillStyle = glow;
  pen.beginPath();
  pen.roundRect(x, top, wide, high + CITY_FOOT, [1, 1, 0, 0]);
  pen.fill();
  pen.globalAlpha = 1;
  /* ledge along the roof */
  pen.fillStyle = lit;
  pen.beginPath();
  pen.roundRect(x - 0.5, top - 0.5, wide + 1, 1.5, 0.6);
  pen.fill();
  pen.fillStyle = 'rgba(40,24,90,.22)';
  pen.fillRect(x, top + 1, wide, 0.8);
  const columns = Math.floor((wide - 2) / 3.6),
    side = (wide - columns * 3.6 + 1.7) / 2;
  for (let row = 0; top + 4 + row * 4.2 < CITY_TOP + 8; row++)
    for (let column = 0; column < columns; column++) {
      const seed = Math.sin(column * 12.9 + row * 7.3 + x) * 43.7,
        luck = seed - Math.floor(seed),
        left = x + side + column * 3.6,
        y = top + 4 + row * 4.2;
      pen.fillStyle = luck < 0.34 ? '#46357F' : luck < 0.6 ? '#FFD98A' : '#FFEBB8';
      pen.beginPath();
      pen.roundRect(left, y, 1.9, 2.4, 0.35);
      pen.fill();
      pen.fillStyle = luck < 0.34 ? 'rgba(190,170,240,.35)' : 'rgba(255,255,255,.6)';
      pen.fillRect(left + 0.15, y + 0.15, 1.6, 0.4);
    }
}

/* the evening sky with its first stars */
function citySky(pen, height) {
  const gradient = pen.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#8E7BE0');
  gradient.addColorStop(0.3, '#C9A0E8');
  gradient.addColorStop(0.58, '#FFB7CF');
  gradient.addColorStop(0.8, '#FFD7B5');
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, 100, height);
  pen.fillStyle = 'rgba(255,255,255,.8)';
  for (const [x, y, r] of [
    [10, 0.18, 0.5],
    [82, 0.22, 0.45],
    [23, 0.3, 0.35],
    [72, 0.14, 0.4],
    [50, 0.08, 0.35],
    [92, 0.36, 0.3],
  ]) {
    pen.beginPath();
    pen.arc(x, height * y, r, 0, 7);
    pen.fill();
  }
}

window.stackPicture = stackPicture;
function drawCity(ctx, height, up) {
  /* Stack Up sunset city: sky, sun, stars, clouds, two rows of lit buildings that sink as the tower grows */
  stackPicture(ctx, 'sky', 0, 0, 100, height, pen => citySky(pen, height));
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
  cityRow(ctx, 0, height * 0.86 + up * 0.35, height);
  cityRow(ctx, 1, height * 0.88 + up * 0.5, height);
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
