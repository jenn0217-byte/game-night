/* Bowling: draws the lane and the pins */
/*
 * view: camera behind the ball. lane coords (x 10..50, y 200 near -> 0 pin deck end). Screen scale
 * s=1/(1+(200-y)/D); the horizon sits above the screen so the lane fills ~70% of the height with the
 * pins big at the top
 */
const bowlingLane = { D: 96, A: 100 / 46, H: 175, hz: -0.228, BY: 188 };
const laneScale = y => 1 / (1 + (200 - y) / bowlingLane.D);
const horizonOffset = () => bowlingLane.hz * bowlingLane.H;
const lanePoint = (x, y, h) => {
  const s = laneScale(y),
    yh = horizonOffset();
  return [50 + (x - 30) * bowlingLane.A * s, yh + (bowlingLane.H - yh) * s - (h || 0) * bowlingLane.A * s, s];
};
const laneUnproject = (sx, sy) => {
  const yh = horizonOffset(),
    s = Math.max(0.05, (sy - yh) / (bowlingLane.H - yh));
  return [30 + (sx - 50) / (bowlingLane.A * s), 200 - bowlingLane.D * (1 / s - 1)];
};
const laneEase = u => 1 - (1 - u) * (1 - u) * (1 - u);
function makeLayer(wp, hp, units) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, wp);
  canvas.height = Math.max(1, hp);
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.scale(wp / units, wp / units);
  return [canvas, ctx];
}
/* flat lane texture, y from -70 (pit) to 200, 1 unit = TX px */
function bowlTex(pixels, dim) {
  const W = 60,
    Y0 = -70,
    wideHeight = 270,
    canvas = document.createElement('canvas');
  canvas.width = W * pixels;
  canvas.height = wideHeight * pixels;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(pixels, pixels);
  ctx.translate(0, -Y0);
  let sd = dim ? 29 : 11;
  const randomInt = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  let gradient = ctx.createLinearGradient(0, 0, 3, 0);
  gradient.addColorStop(0, '#2B1A10');
  gradient.addColorStop(1, '#5A3820');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 3, 200);
  gradient = ctx.createLinearGradient(57, 0, 60, 0);
  gradient.addColorStop(0, '#5A3820');
  gradient.addColorStop(1, '#2B1A10');
  ctx.fillStyle = gradient;
  ctx.fillRect(57, 0, 3, 200);
  for (const [x0, flip] of [
    [3, 0],
    [50, 1],
  ]) {
    gradient = ctx.createLinearGradient(x0, 0, x0 + 7, 0);
    const st = flip
      ? [
          [0, '#D9DCE2'],
          [0.2, '#9A9EA8'],
          [0.55, '#4E525C'],
          [0.85, '#8A8E98'],
          [1, '#30333A'],
        ]
      : [
          [0, '#30333A'],
          [0.15, '#8A8E98'],
          [0.45, '#4E525C'],
          [0.8, '#9A9EA8'],
          [1, '#D9DCE2'],
        ];
    st.forEach(([o, col]) => gradient.addColorStop(o, col));
    ctx.fillStyle = gradient;
    ctx.fillRect(x0, 0, 7, 200);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(x0 + (flip ? 4.8 : 1.9), 0, 0.3, 200);
  }
  for (let i = 0; i < 39; i++) {
    const x = BOARD(i),
      w = 40 / 39,
      tone = randomInt();
    ctx.fillStyle = `hsl(${31 + tone * 7},${58 + tone * 12}%,${66 + tone * 10}%)`;
    ctx.fillRect(x, 0, w + 0.02, 200);
    for (let k = 0; k < 10; k++) {
      const gx = x + randomInt() * w,
        y0 = randomInt() * 200,
        len = 14 + randomInt() * 60;
      ctx.strokeStyle =
        randomInt() < 0.6
          ? `rgba(140,80,30,${0.12 + randomInt() * 0.14})`
          : `rgba(255,245,220,${0.1 + randomInt() * 0.14})`;
      ctx.lineWidth = 0.06 + randomInt() * 0.12;
      ctx.beginPath();
      ctx.moveTo(gx, y0);
      for (let y = y0; y < y0 + len; y += 4) ctx.lineTo(gx + Math.sin(y * 0.15 + k) * 0.1, y);
      ctx.stroke();
    }
    let y = randomInt() * 30;
    while (y < 200) {
      y += 25 + randomInt() * 55;
      ctx.fillStyle = 'rgba(90,50,20,.25)';
      ctx.fillRect(x, y, w, 0.08);
    }
    ctx.fillStyle = 'rgba(90,50,20,.3)';
    ctx.fillRect(x, 0, 0.06, 200);
  }
  ctx.fillStyle = 'rgba(255,250,235,.25)';
  ctx.fillRect(10, 0, 40, 50);
  ctx.fillStyle = 'rgba(70,35,10,.45)';
  ctx.fillRect(10, 50, 40, 0.3);
  for (const [x, y] of PINS) {
    ctx.fillStyle = 'rgba(120,60,20,.35)';
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, 7);
    ctx.fill();
  }
  [5, 10, 15, 20, 25, 30, 35].forEach((b, i) => {
    const x = BOARD(b) + 20 / 39,
      y = 132 + Math.abs(i - 3) * 3.6;
    ctx.fillStyle = '#3E1C0A';
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x - 1.05, y + 1.6);
    ctx.lineTo(x, y + 0.6);
    ctx.lineTo(x + 1.05, y + 1.6);
    ctx.closePath();
    ctx.fill();
  });
  [3, 5, 8, 11, 14, 24, 27, 30, 33, 35].forEach(b => {
    circ(ctx, BOARD(b) + 20 / 39, 162, 0.42, '#3E1C0A');
  });
  [3, 5, 8, 11, 14, 24, 27, 30, 33, 35].forEach(b => {
    circ(ctx, BOARD(b) + 20 / 39, 100, 0.38, '#3E1C0A');
  });
  ctx.fillStyle = '#B3261E';
  ctx.fillRect(10, 177.6, 40, 0.7);
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.fillRect(10, 177.6, 40, 0.16);
  ctx.fillStyle = 'rgba(255,255,255,.06)';
  ctx.fillRect(10, 178.3, 40, 22);
  [5, 10, 15, 20, 25, 30, 35].forEach(b => circ(ctx, BOARD(b) + 20 / 39, 193, 0.42, '#3E1C0A'));
  gradient = ctx.createLinearGradient(10, 0, 50, 0);
  gradient.addColorStop(0, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.3, 'rgba(255,255,255,.18)');
  gradient.addColorStop(0.42, 'rgba(255,255,255,.04)');
  gradient.addColorStop(0.6, 'rgba(255,255,255,.14)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(10, 0, 40, 178);
  gradient = ctx.createLinearGradient(0, -70, 0, 0);
  gradient.addColorStop(0, '#050506');
  gradient.addColorStop(0.8, '#15100C');
  gradient.addColorStop(1, '#2A1C12');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, -70, 60, 70.2);
  ctx.fillStyle = '#3A2A1E';
  ctx.fillRect(0, -1.2, 60, 1.2);
  if (dim) {
    ctx.fillStyle = 'rgba(8,6,12,.55)';
    ctx.fillRect(0, -70, 60, 270);
  }
  return canvas;
}
/* the whole static scene, painted once per size */
function bowlScene(wp, hp) {
  const [cv, ctx] = makeLayer(wp, hp, 100);
  if (!ctx) return cv;
  const k = wp / 100,
    height = bowlingLane.H,
    pixels = Math.min(12, Math.max(4, Math.round(k * 1.4)));
  ctx.fillStyle = '#17121A';
  ctx.fillRect(0, 0, 100, height);
  const draw = (tex, off) => {
    const N = 240;
    for (let i = 0; i < N; i++) {
      const y0 = -70 + (270 * i) / N,
        y1 = -70 + (270 * (i + 1)) / N,
        a = lanePoint(off, y0),
        b = lanePoint(off, y1),
        sm = laneScale((y0 + y1) / 2),
        w = 60 * bowlingLane.A * sm;
      const x = 50 + (off - 60) * bowlingLane.A * sm;
      if (x > 100 || x + w < 0 || b[1] < 0) continue;
      ctx.drawImage(tex, 0, (y0 + 70) * pixels, 60 * pixels, (y1 - y0) * pixels, x, a[1], w, b[1] - a[1] + 0.06);
    }
  };
  const dim = bowlTex(pixels, 1),
    main = bowlTex(pixels, 0);
  for (const off of [-30, 90]) draw(dim, off);
  draw(main, 30);
  let gradient = ctx.createLinearGradient(0, 0, 100, 0);
  gradient.addColorStop(0, 'rgba(10,6,14,.55)');
  gradient.addColorStop(0.2, 'rgba(10,6,14,0)');
  gradient.addColorStop(0.8, 'rgba(10,6,14,0)');
  gradient.addColorStop(1, 'rgba(10,6,14,.55)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 100, height);
  /* overhead light reflections on the polished lane */
  ctx.save();
  const L0 = lanePoint(10, 0),
    L1 = lanePoint(50, 0),
    R0 = lanePoint(10, 200),
    R1 = lanePoint(50, 200);
  ctx.beginPath();
  ctx.moveTo(L0[0], L0[1]);
  ctx.lineTo(L1[0], L1[1]);
  ctx.lineTo(R1[0], R1[1]);
  ctx.lineTo(R0[0], R0[1]);
  ctx.closePath();
  ctx.clip();
  for (const y of [40, 80, 125, 170]) {
    const p = lanePoint(30, y),
      r = 12 * bowlingLane.A * p[2];
    const gradient = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 1.8);
    gradient.addColorStop(0, 'rgba(255,250,235,.2)');
    gradient.addColorStop(1, 'rgba(255,250,235,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(p[0] - r * 2, p[1] - r * 2, r * 4, r * 4);
  }
  gradient = ctx.createLinearGradient(0, lanePoint(30, 0)[1], 0, lanePoint(30, 90)[1]);
  gradient.addColorStop(0, 'rgba(30,18,10,.35)');
  gradient.addColorStop(1, 'rgba(30,18,10,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 100, height);
  ctx.restore();
  /* masking unit / pinsetter above the pins */
  const top = 12.4,
    bottom = Math.max(lanePoint(30, -70)[1] - 1, top + 9);
  gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, '#2C2338');
  gradient.addColorStop(1, '#120E18');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, top, 100, bottom - top);
  for (const off of [-30, 30, 90]) {
    const a = lanePoint(off - 30 + 3, -70),
      b = lanePoint(off + 30 - 3, -70);
    const x0 = a[0],
      x1 = b[0];
    if (x1 < 0 || x0 > 100) continue;
    const gradient = ctx.createLinearGradient(0, top, 0, bottom);
    gradient.addColorStop(0, off === 30 ? '#3B2E52' : '#2A2238');
    gradient.addColorStop(1, off === 30 ? '#1E1830' : '#17121F');
    ctx.fillStyle = gradient;
    roundedRect(ctx, x0 + 0.3, top + 1, x1 - x0 - 0.6, bottom - top - 1.5, 1.4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.1)';
    ctx.lineWidth = 0.3;
    ctx.stroke();
    if (off === 30) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 3.4px Nunito,"Arial Black",sans-serif';
      const cx = (x0 + x1) / 2,
        cy = (top + bottom) / 2;
      for (let i = 0; i < 5; i++) {
        const lx = x0 + 3 + ((x1 - x0 - 6) * i) / 4;
        circ(ctx, lx, top + 2.4, 0.5, i % 2 ? '#FFD60A' : '#FF2D87');
      }
      ctx.fillStyle = '#FFD60A';
      ctx.fillText('LANE 7', cx, cy + 1);
      ctx.restore();
    }
  }
  gradient = ctx.createLinearGradient(0, bottom, 0, bottom + 3);
  gradient.addColorStop(0, 'rgba(0,0,0,.6)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, bottom, 100, 3);
  /* kickbacks: dark side walls of the pin deck */
  for (const sg of [-1, 1]) {
    const a = lanePoint(30 + sg * 30, -70),
      b = lanePoint(30 + sg * 30, 50),
      hh = 11;
    const p1 = lanePoint(30 + sg * 30, -70, hh),
      p2 = lanePoint(30 + sg * 30, 50, hh);
    ctx.fillStyle = '#24192C';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,10,.45)';
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.stroke();
  }
  return cv;
}
/* pin sprite (upright, base at the bottom centre) and its lane reflection, both baked once */
let pinSprites = null;
function bowlPinSprites() {
  if (pinSprites) return pinSprites;
  const unit = 14,
    W = 6 * unit,
    Hh = 15.6 * unit,
    mk = refl => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = Hh;
      const ctx = canvas.getContext('2d');
      if (!ctx) return canvas;
      ctx.translate(W / 2, refl ? 0 : Hh);
      if (refl) {
        ctx.scale(unit, -unit * 0.7);
        ctx.translate(0, 0);
        ctx.globalAlpha = 0.24;
      } else ctx.scale(unit, unit);
      const body = () => {
        ctx.beginPath();
        ctx.moveTo(-1.05, 0);
        ctx.bezierCurveTo(-1.9, -1.4, -2.5, -3.4, -2.35, -5.2);
        ctx.bezierCurveTo(-2.2, -7.2, -1.05, -8.6, -0.82, -10);
        ctx.bezierCurveTo(-0.75, -11, -1.35, -12, -1.3, -13.2);
        ctx.bezierCurveTo(-1.25, -14.5, -0.6, -15, 0, -15);
        ctx.bezierCurveTo(0.6, -15, 1.25, -14.5, 1.3, -13.2);
        ctx.bezierCurveTo(1.35, -12, 0.75, -11, 0.82, -10);
        ctx.bezierCurveTo(1.05, -8.6, 2.2, -7.2, 2.35, -5.2);
        ctx.bezierCurveTo(2.5, -3.4, 1.9, -1.4, 1.05, 0);
        ctx.closePath();
      };
      body();
      const gradient = ctx.createLinearGradient(-2.4, 0, 2.4, 0);
      gradient.addColorStop(0, '#B9BCC4');
      gradient.addColorStop(0.25, '#FFFFFF');
      gradient.addColorStop(0.45, '#FFFFFF');
      gradient.addColorStop(0.8, '#E0E2E8');
      gradient.addColorStop(1, '#A8ABB4');
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.lineWidth = 0.12;
      ctx.strokeStyle = 'rgba(60,60,70,.35)';
      ctx.stroke();
      ctx.save();
      body();
      ctx.clip();
      ctx.fillStyle = '#D3142A';
      ctx.fillRect(-3, -10.75, 6, 0.55);
      ctx.fillRect(-3, -9.75, 6, 0.55);
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.fillRect(-1.6, -14.4, 0.5, 13);
      ctx.restore();
      return canvas;
    };
  pinSprites = { up: mk(false), refl: mk(true), U: unit };
  return pinSprites;
}
/*
 * upright pin, base at (x,y) screen, sc = screen units per lane unit; tilt rotates about the base, k
 * = how far it has fallen (foreshortens)
 */
function drawBowlPin(ctx, x, y, sc, tilt, a, k) {
  const state = bowlPinSprites(),
    w = 6 * sc,
    h = 15.6 * sc;
  ctx.save();
  if (a != null && a < 1) ctx.globalAlpha *= a;
  ctx.translate(x, y);
  if (tilt) ctx.rotate(tilt);
  if (k) ctx.scale(1, 1 - 0.45 * k);
  ctx.drawImage(state.up, -w / 2, -h, w, h);
  ctx.restore();
}
function bowlPinReflection(ctx, x, y, sc, tilt, a, k) {
  const state = bowlPinSprites(),
    w = 6 * sc,
    h = 15.6 * sc * 0.7;
  ctx.save();
  if (a != null && a < 1) ctx.globalAlpha *= a;
  ctx.translate(x, y);
  if (tilt) ctx.rotate(-tilt);
  if (k) ctx.scale(1, 1 - 0.45 * k);
  ctx.drawImage(state.refl, -w / 2, 0, w, h);
  ctx.restore();
}
