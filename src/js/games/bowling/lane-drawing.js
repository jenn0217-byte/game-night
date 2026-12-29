/* Bowling: draws the lane and the pins */
/*
 * view: camera behind the ball. lane coords (x 10..50, y 200 near -> 0 pin deck end). Screen scale
 * s=1/(1+(200-y)/D); the horizon sits above the screen so the lane fills ~70% of the height with the
 * pins big at the top
 */
const BW = { D: 96, A: 100 / 46, H: 175, hz: -0.228, BY: 188 };
const bwS = y => 1 / (1 + (200 - y) / BW.D);
const bwYh = () => BW.hz * BW.H;
const bwP = (x, y, h) => {
  const s = bwS(y),
    yh = bwYh();
  return [50 + (x - 30) * BW.A * s, yh + (BW.H - yh) * s - (h || 0) * BW.A * s, s];
};
const bwInv = (sx, sy) => {
  const yh = bwYh(),
    s = Math.max(0.05, (sy - yh) / (BW.H - yh));
  return [30 + (sx - 50) / (BW.A * s), 200 - BW.D * (1 / s - 1)];
};
const bwEase = u => 1 - (1 - u) * (1 - u) * (1 - u);
function bwLayer(wp, hp, units) {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, wp);
  cv.height = Math.max(1, hp);
  const c = cv.getContext('2d');
  if (c) c.scale(wp / units, wp / units);
  return [cv, c];
}
/* flat lane texture, y from -70 (pit) to 200, 1 unit = TX px */
function bowlTex(TX, dim) {
  const W = 60,
    Y0 = -70,
    HH = 270,
    cv = document.createElement('canvas');
  cv.width = W * TX;
  cv.height = HH * TX;
  const c = cv.getContext('2d');
  if (!c) return cv;
  c.scale(TX, TX);
  c.translate(0, -Y0);
  let sd = dim ? 29 : 11;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  let g = c.createLinearGradient(0, 0, 3, 0);
  g.addColorStop(0, '#2B1A10');
  g.addColorStop(1, '#5A3820');
  c.fillStyle = g;
  c.fillRect(0, 0, 3, 200);
  g = c.createLinearGradient(57, 0, 60, 0);
  g.addColorStop(0, '#5A3820');
  g.addColorStop(1, '#2B1A10');
  c.fillStyle = g;
  c.fillRect(57, 0, 3, 200);
  for (const [x0, flip] of [
    [3, 0],
    [50, 1],
  ]) {
    g = c.createLinearGradient(x0, 0, x0 + 7, 0);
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
    st.forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g;
    c.fillRect(x0, 0, 7, 200);
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillRect(x0 + (flip ? 4.8 : 1.9), 0, 0.3, 200);
  }
  for (let i = 0; i < 39; i++) {
    const x = BOARD(i),
      w = 40 / 39,
      tone = rnd();
    c.fillStyle = `hsl(${31 + tone * 7},${58 + tone * 12}%,${66 + tone * 10}%)`;
    c.fillRect(x, 0, w + 0.02, 200);
    for (let k = 0; k < 10; k++) {
      const gx = x + rnd() * w,
        y0 = rnd() * 200,
        len = 14 + rnd() * 60;
      c.strokeStyle =
        rnd() < 0.6 ? `rgba(140,80,30,${0.12 + rnd() * 0.14})` : `rgba(255,245,220,${0.1 + rnd() * 0.14})`;
      c.lineWidth = 0.06 + rnd() * 0.12;
      c.beginPath();
      c.moveTo(gx, y0);
      for (let y = y0; y < y0 + len; y += 4) c.lineTo(gx + Math.sin(y * 0.15 + k) * 0.1, y);
      c.stroke();
    }
    let y = rnd() * 30;
    while (y < 200) {
      y += 25 + rnd() * 55;
      c.fillStyle = 'rgba(90,50,20,.25)';
      c.fillRect(x, y, w, 0.08);
    }
    c.fillStyle = 'rgba(90,50,20,.3)';
    c.fillRect(x, 0, 0.06, 200);
  }
  c.fillStyle = 'rgba(255,250,235,.25)';
  c.fillRect(10, 0, 40, 50);
  c.fillStyle = 'rgba(70,35,10,.45)';
  c.fillRect(10, 50, 40, 0.3);
  for (const [x, y] of PINS) {
    c.fillStyle = 'rgba(120,60,20,.35)';
    c.beginPath();
    c.arc(x, y, 1.1, 0, 7);
    c.fill();
  }
  [5, 10, 15, 20, 25, 30, 35].forEach((b, i) => {
    const x = BOARD(b) + 20 / 39,
      y = 132 + Math.abs(i - 3) * 3.6;
    c.fillStyle = '#3E1C0A';
    c.beginPath();
    c.moveTo(x, y - 4);
    c.lineTo(x - 1.05, y + 1.6);
    c.lineTo(x, y + 0.6);
    c.lineTo(x + 1.05, y + 1.6);
    c.closePath();
    c.fill();
  });
  [3, 5, 8, 11, 14, 24, 27, 30, 33, 35].forEach(b => {
    circ(c, BOARD(b) + 20 / 39, 162, 0.42, '#3E1C0A');
  });
  [3, 5, 8, 11, 14, 24, 27, 30, 33, 35].forEach(b => {
    circ(c, BOARD(b) + 20 / 39, 100, 0.38, '#3E1C0A');
  });
  c.fillStyle = '#B3261E';
  c.fillRect(10, 177.6, 40, 0.7);
  c.fillStyle = 'rgba(255,255,255,.4)';
  c.fillRect(10, 177.6, 40, 0.16);
  c.fillStyle = 'rgba(255,255,255,.06)';
  c.fillRect(10, 178.3, 40, 22);
  [5, 10, 15, 20, 25, 30, 35].forEach(b => circ(c, BOARD(b) + 20 / 39, 193, 0.42, '#3E1C0A'));
  g = c.createLinearGradient(10, 0, 50, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.3, 'rgba(255,255,255,.18)');
  g.addColorStop(0.42, 'rgba(255,255,255,.04)');
  g.addColorStop(0.6, 'rgba(255,255,255,.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(10, 0, 40, 178);
  g = c.createLinearGradient(0, -70, 0, 0);
  g.addColorStop(0, '#050506');
  g.addColorStop(0.8, '#15100C');
  g.addColorStop(1, '#2A1C12');
  c.fillStyle = g;
  c.fillRect(0, -70, 60, 70.2);
  c.fillStyle = '#3A2A1E';
  c.fillRect(0, -1.2, 60, 1.2);
  if (dim) {
    c.fillStyle = 'rgba(8,6,12,.55)';
    c.fillRect(0, -70, 60, 270);
  }
  return cv;
}
/* the whole static scene, painted once per size */
function bowlScene(wp, hp) {
  const [cv, c] = bwLayer(wp, hp, 100);
  if (!c) return cv;
  const k = wp / 100,
    H = BW.H,
    TX = Math.min(12, Math.max(4, Math.round(k * 1.4)));
  c.fillStyle = '#17121A';
  c.fillRect(0, 0, 100, H);
  const draw = (tex, off) => {
    const N = 240;
    for (let i = 0; i < N; i++) {
      const y0 = -70 + (270 * i) / N,
        y1 = -70 + (270 * (i + 1)) / N,
        a = bwP(off, y0),
        b = bwP(off, y1),
        sm = bwS((y0 + y1) / 2),
        w = 60 * BW.A * sm;
      const x = 50 + (off - 60) * BW.A * sm;
      if (x > 100 || x + w < 0 || b[1] < 0) continue;
      c.drawImage(tex, 0, (y0 + 70) * TX, 60 * TX, (y1 - y0) * TX, x, a[1], w, b[1] - a[1] + 0.06);
    }
  };
  const dim = bowlTex(TX, 1),
    main = bowlTex(TX, 0);
  for (const off of [-30, 90]) draw(dim, off);
  draw(main, 30);
  let g = c.createLinearGradient(0, 0, 100, 0);
  g.addColorStop(0, 'rgba(10,6,14,.55)');
  g.addColorStop(0.2, 'rgba(10,6,14,0)');
  g.addColorStop(0.8, 'rgba(10,6,14,0)');
  g.addColorStop(1, 'rgba(10,6,14,.55)');
  c.fillStyle = g;
  c.fillRect(0, 0, 100, H);
  /* overhead light reflections on the polished lane */
  c.save();
  const L0 = bwP(10, 0),
    L1 = bwP(50, 0),
    R0 = bwP(10, 200),
    R1 = bwP(50, 200);
  c.beginPath();
  c.moveTo(L0[0], L0[1]);
  c.lineTo(L1[0], L1[1]);
  c.lineTo(R1[0], R1[1]);
  c.lineTo(R0[0], R0[1]);
  c.closePath();
  c.clip();
  for (const y of [40, 80, 125, 170]) {
    const p = bwP(30, y),
      r = 12 * BW.A * p[2];
    const rg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 1.8);
    rg.addColorStop(0, 'rgba(255,250,235,.2)');
    rg.addColorStop(1, 'rgba(255,250,235,0)');
    c.fillStyle = rg;
    c.fillRect(p[0] - r * 2, p[1] - r * 2, r * 4, r * 4);
  }
  g = c.createLinearGradient(0, bwP(30, 0)[1], 0, bwP(30, 90)[1]);
  g.addColorStop(0, 'rgba(30,18,10,.35)');
  g.addColorStop(1, 'rgba(30,18,10,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 100, H);
  c.restore();
  /* masking unit / pinsetter above the pins */
  const mt = 12.4,
    mb = Math.max(bwP(30, -70)[1] - 1, mt + 9);
  g = c.createLinearGradient(0, mt, 0, mb);
  g.addColorStop(0, '#2C2338');
  g.addColorStop(1, '#120E18');
  c.fillStyle = g;
  c.fillRect(0, mt, 100, mb - mt);
  for (const off of [-30, 30, 90]) {
    const a = bwP(off - 30 + 3, -70),
      b = bwP(off + 30 - 3, -70);
    const x0 = a[0],
      x1 = b[0];
    if (x1 < 0 || x0 > 100) continue;
    const pg = c.createLinearGradient(0, mt, 0, mb);
    pg.addColorStop(0, off === 30 ? '#3B2E52' : '#2A2238');
    pg.addColorStop(1, off === 30 ? '#1E1830' : '#17121F');
    c.fillStyle = pg;
    rrect(c, x0 + 0.3, mt + 1, x1 - x0 - 0.6, mb - mt - 1.5, 1.4);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.1)';
    c.lineWidth = 0.3;
    c.stroke();
    if (off === 30) {
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '900 3.4px Nunito,"Arial Black",sans-serif';
      const cx = (x0 + x1) / 2,
        cy = (mt + mb) / 2;
      for (let i = 0; i < 5; i++) {
        const lx = x0 + 3 + ((x1 - x0 - 6) * i) / 4;
        circ(c, lx, mt + 2.4, 0.5, i % 2 ? '#FFD60A' : '#FF2D87');
      }
      c.fillStyle = '#FFD60A';
      c.fillText('LANE 7', cx, cy + 1);
      c.restore();
    }
  }
  g = c.createLinearGradient(0, mb, 0, mb + 3);
  g.addColorStop(0, 'rgba(0,0,0,.6)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, mb, 100, 3);
  /* kickbacks: dark side walls of the pin deck */
  for (const sg of [-1, 1]) {
    const a = bwP(30 + sg * 30, -70),
      b = bwP(30 + sg * 30, 50),
      hh = 11;
    const p1 = bwP(30 + sg * 30, -70, hh),
      p2 = bwP(30 + sg * 30, 50, hh);
    c.fillStyle = '#24192C';
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(p2[0], p2[1]);
    c.lineTo(p1[0], p1[1]);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,214,10,.45)';
    c.lineWidth = 0.3;
    c.beginPath();
    c.moveTo(p1[0], p1[1]);
    c.lineTo(p2[0], p2[1]);
    c.stroke();
  }
  return cv;
}
/* pin sprite (upright, base at the bottom centre) and its lane reflection, both baked once */
let BWPIN = null;
function bowlPinSprites() {
  if (BWPIN) return BWPIN;
  const U = 14,
    W = 6 * U,
    Hh = 15.6 * U,
    mk = refl => {
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = Hh;
      const c = cv.getContext('2d');
      if (!c) return cv;
      c.translate(W / 2, refl ? 0 : Hh);
      if (refl) {
        c.scale(U, -U * 0.7);
        c.translate(0, 0);
        c.globalAlpha = 0.24;
      } else c.scale(U, U);
      const body = () => {
        c.beginPath();
        c.moveTo(-1.05, 0);
        c.bezierCurveTo(-1.9, -1.4, -2.5, -3.4, -2.35, -5.2);
        c.bezierCurveTo(-2.2, -7.2, -1.05, -8.6, -0.82, -10);
        c.bezierCurveTo(-0.75, -11, -1.35, -12, -1.3, -13.2);
        c.bezierCurveTo(-1.25, -14.5, -0.6, -15, 0, -15);
        c.bezierCurveTo(0.6, -15, 1.25, -14.5, 1.3, -13.2);
        c.bezierCurveTo(1.35, -12, 0.75, -11, 0.82, -10);
        c.bezierCurveTo(1.05, -8.6, 2.2, -7.2, 2.35, -5.2);
        c.bezierCurveTo(2.5, -3.4, 1.9, -1.4, 1.05, 0);
        c.closePath();
      };
      body();
      const g = c.createLinearGradient(-2.4, 0, 2.4, 0);
      g.addColorStop(0, '#B9BCC4');
      g.addColorStop(0.25, '#FFFFFF');
      g.addColorStop(0.45, '#FFFFFF');
      g.addColorStop(0.8, '#E0E2E8');
      g.addColorStop(1, '#A8ABB4');
      c.fillStyle = g;
      c.fill();
      c.lineWidth = 0.12;
      c.strokeStyle = 'rgba(60,60,70,.35)';
      c.stroke();
      c.save();
      body();
      c.clip();
      c.fillStyle = '#D3142A';
      c.fillRect(-3, -10.75, 6, 0.55);
      c.fillRect(-3, -9.75, 6, 0.55);
      c.fillStyle = 'rgba(255,255,255,.45)';
      c.fillRect(-1.6, -14.4, 0.5, 13);
      c.restore();
      return cv;
    };
  BWPIN = { up: mk(false), refl: mk(true), U };
  return BWPIN;
}
/*
 * upright pin, base at (x,y) screen, sc = screen units per lane unit; tilt rotates about the base, k
 * = how far it has fallen (foreshortens)
 */
function bowlPinS(c, x, y, sc, tilt, a, k) {
  const S = bowlPinSprites(),
    w = 6 * sc,
    h = 15.6 * sc;
  c.save();
  if (a != null && a < 1) c.globalAlpha *= a;
  c.translate(x, y);
  if (tilt) c.rotate(tilt);
  if (k) c.scale(1, 1 - 0.45 * k);
  c.drawImage(S.up, -w / 2, -h, w, h);
  c.restore();
}
function bowlPinRefl(c, x, y, sc, tilt, a, k) {
  const S = bowlPinSprites(),
    w = 6 * sc,
    h = 15.6 * sc * 0.7;
  c.save();
  if (a != null && a < 1) c.globalAlpha *= a;
  c.translate(x, y);
  if (tilt) c.rotate(-tilt);
  if (k) c.scale(1, 1 - 0.45 * k);
  c.drawImage(S.refl, -w / 2, 0, w, h);
  c.restore();
}
