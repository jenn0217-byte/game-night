/*
 * BOWLING (iPhone feel. Drag the ball to aim, swipe up to bowl. The physics runs to the end at
 * release; the screen plays it back time-based: 1.6s roll, one calm 0.4s tumble per pin, no shake.
 * Pre-rendered lane, pin and ball sprites, dirty-rect drawing, cached score strip.)
 */
const PINS = (() => {
  const p = [],
    rows = [[30], [24.4, 35.6], [18.8, 30, 41.2], [13.2, 24.4, 35.6, 46.8]];
  rows.forEach((r, k) => r.forEach(x => p.push([x, 42 - k * 9.5])));
  return p;
})();
/* pins slide less and bounce off each other less, so a head-on hit leaves pins; strikes need the pocket */
const BWK = { pd: 1.5, pc: 12, pp: 0.75, bp: 0.8, wall: 0.55 };
function bowlSim(up, x, vx, vy, spin) {
  const K = BWK,
    ball = { x, y: 186, vx, vy, r: 4.2, m: 7 },
    pins = PINS.map((p, i) => ({ i, x: p[0], y: p[1], vx: 0, vy: 0, r: 2.3, m: 1.5, up: !!up[i], moved: false }));
  return {
    ball,
    pins,
    gutter: false,
    t: 0,
    done: false,
    acc: 0,
    step(dt) {
      const h = 1 / 240;
      this.acc += dt;
      while (this.acc >= h && !this.done) {
        this.acc -= h;
        this.sub(h);
      }
    },
    sub(h) {
      const b = this.ball;
      this.t += h;
      if (!this.gutter) {
        if (b.y < 135) b.vx += spin * 55 * h;
        if (b.x - b.r < 10 || b.x + b.r > 50) {
          this.gutter = true;
          b.vx = 0;
          b.x = b.x < 30 ? 6.5 : 53.5;
        }
      }
      b.x += b.vx * h;
      b.y += b.vy * h;
      damp(b, 0, 2, h);
      let moving = b.y > -12;
      for (const q of this.pins) {
        if (!q.up) continue;
        damp(q, K.pd, K.pc, h);
        q.x += q.vx * h;
        q.y += q.vy * h;
        if (q.x < 3 + q.r) {
          q.x = 3 + q.r;
          q.vx = Math.abs(q.vx) * K.wall;
        }
        if (q.x > 57 - q.r) {
          q.x = 57 - q.r;
          q.vx = -Math.abs(q.vx) * K.wall;
        }
        if (!q.moved && (Math.hypot(q.x - PINS[q.i][0], q.y - PINS[q.i][1]) > 1.3 || q.x < 10 || q.x > 50 || q.y < -3))
          q.moved = true;
        if (b.y < -12) damp(q, 3, 30, h);
        if (Math.hypot(q.vx, q.vy) > 1.5) moving = true;
      }
      if (!this.gutter) for (const q of this.pins) if (q.up) ballHit(b, q, K.bp);
      for (let i = 0; i < 10; i++)
        for (let j = i + 1; j < 10; j++) {
          const a = this.pins[i],
            c = this.pins[j];
          if (a.up && c.up) ballHit(a, c, K.pp);
        }
      if (!moving || this.t > 3.6) {
        this.done = true;
      }
    },
  };
}
/*
 * run a shot to the end right away (deterministic: both phones see the same roll). Returns the ball
 * trace, the contact time and each pin's hit.
 */
function bowlRun(up, x, vx, vy, spin) {
  const sim = bowlSim(up, x, vx, vy, spin),
    tr = [],
    hit = {};
  let tc = null,
    n = 0;
  while (!sim.done) {
    sim.sub(1 / 240);
    n++;
    const b = sim.ball;
    if (tc == null && b.y <= 46) tc = sim.t;
    if (n % 3 === 0) tr.push([sim.t, b.x, b.y]);
    for (const q of sim.pins) if (q.up && q.moved && !hit[q.i]) hit[q.i] = { t: sim.t, vx: q.vx, vy: q.vy };
  }
  if (tc == null) tc = sim.t;
  tr.push([sim.t + 0.01, sim.ball.x, sim.ball.y]);
  return {
    tr,
    tc,
    hit,
    pins: sim.pins.map(q => ({ i: q.i, x: q.x, y: q.y, up: q.up, moved: q.moved })),
    gutter: sim.gutter,
    t: sim.t,
  };
}
function bowlPos(rolls, N) {
  let i = 0;
  for (let f = 0; f < N; f++) {
    const last = f === N - 1,
      a = rolls[i];
    if (a == null) return { f, ball: 1, fresh: true };
    if (!last) {
      if (a === 10) {
        i++;
        continue;
      }
      const b = rolls[i + 1];
      if (b == null) return { f, ball: 2, fresh: false };
      i += 2;
      continue;
    }
    const b = rolls[i + 1];
    if (b == null) return { f, ball: 2, fresh: a === 10 };
    if (a !== 10 && a + b < 10) return { done: true };
    const c = rolls[i + 2];
    if (c == null) return { f, ball: 3, fresh: (a === 10 && b === 10) || (a !== 10 && a + b === 10) };
    return { done: true };
  }
  return { done: true };
}
function bowlScore(rolls, N) {
  const fr = [],
    mk = [];
  let i = 0,
    tot = 0;
  for (let f = 0; f < N; f++) {
    const a = rolls[i];
    if (a == null) break;
    const last = f === N - 1,
      ch = v => (v === 0 ? '-' : String(v));
    if (last) {
      const b = rolls[i + 1],
        c = rolls[i + 2];
      const m = [a === 10 ? 'X' : ch(a)];
      if (b != null) m.push(a !== 10 && a + b === 10 ? '/' : b === 10 ? 'X' : ch(b));
      if (c != null) m.push(a === 10 && b !== 10 ? (b + c === 10 ? '/' : ch(c)) : c === 10 ? 'X' : ch(c));
      mk.push(m);
      if (b == null) {
        fr.push(null);
        break;
      }
      const need = a === 10 || a + b === 10;
      if (need && c == null) {
        fr.push(null);
        break;
      }
      tot += a + b + (need ? c : 0);
      fr.push(tot);
      break;
    }
    if (a === 10) {
      mk.push(['X']);
      const b = rolls[i + 1],
        c = rolls[i + 2];
      if (b == null || c == null) fr.push(null);
      else {
        tot += 10 + b + c;
        fr.push(tot);
      }
      i++;
      continue;
    }
    const b = rolls[i + 1];
    if (b == null) {
      mk.push([ch(a)]);
      fr.push(null);
      break;
    }
    mk.push([ch(a), a + b === 10 ? '/' : ch(b)]);
    if (a + b === 10) {
      const c = rolls[i + 2];
      if (c == null) fr.push(null);
      else {
        tot += 10 + c;
        fr.push(tot);
      }
    } else {
      tot += a + b;
      fr.push(tot);
    }
    i += 2;
  }
  return { fr, mk, tot };
}
const bowlSeenGet = id => {
  try {
    return localStorage.getItem('gn-bowl-seen-' + id);
  } catch (_) {
    return null;
  }
};
const bowlSeenSet = (id, sid) => {
  try {
    localStorage.setItem('gn-bowl-seen-' + id, sid);
  } catch (e) {
    report(e);
  }
};
let BWHINT = null;
const bowlHintDone = () => {
  if (BWHINT === false) return;
  BWHINT = false;
  try {
    localStorage.setItem('gn-hint-bowl', '1');
  } catch (e) {
    report(e);
  }
};
const BOARD = x => 10 + (x * 40) / 39;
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
let BWBALL = {};
function bowlBallSprite(col0, refl) {
  const key = col0 + (refl ? 'r' : '');
  if (BWBALL[key]) return BWBALL[key];
  const N = 144,
    cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const R = N / 2,
    x = R,
    y = R,
    r = R - 1;
  if (String(col0).startsWith('3d|')) {
    /* GNI3 real 3D ball */ const q = String(col0).split('|'),
      im = window.GNI3S && GNI3S(q[1], q[2], q[3], GNI3O.bowl);
    if (!im) return bowlBallSprite(q[2] + '|' + q[1].slice(3), refl);
    const s = N * 1.1;
    c.drawImage(im, (N - s) / 2, (N - s) / 2, s, s);
    if (refl) {
      const cv2 = document.createElement('canvas');
      cv2.width = cv2.height = N;
      const c2 = cv2.getContext('2d');
      if (c2) {
        c2.globalAlpha = 0.3;
        c2.translate(0, N);
        c2.scale(1, -1);
        c2.drawImage(cv, 0, 0);
      }
      BWBALL[key] = cv2;
      return cv2;
    }
    BWBALL[key] = cv;
    return cv;
  }
  const [col, dz] = String(col0).split('|');
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.clip();
  c.fillStyle = col;
  c.fillRect(0, 0, N, N);
  if (dz) bowlDesign(c, dz, col, x, y, r, N);
  else {
    c.globalAlpha = 0.35;
    c.strokeStyle = '#fff';
    c.lineWidth = r * 0.18;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(x + r * Math.cos(i * 2.1) * 0.5, y + r * Math.sin(i * 2.1) * 0.5, r * (0.5 + i * 0.15), i, i + 1.6);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  c.fillStyle = 'rgba(8,8,12,.85)';
  [
    [-0.28, -0.25],
    [0.27, -0.28],
    [0, 0.2],
  ].forEach(([dx, dy]) => {
    c.beginPath();
    c.arc(x + dx * r, y + dy * r, r * 0.13, 0, 7);
    c.fill();
  });
  const sh = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r);
  sh.addColorStop(0, 'rgba(255,255,255,.75)');
  sh.addColorStop(0.25, 'rgba(255,255,255,.12)');
  sh.addColorStop(0.75, 'rgba(0,0,0,.18)');
  sh.addColorStop(1, 'rgba(0,0,0,.6)');
  c.fillStyle = sh;
  c.fillRect(0, 0, N, N);
  c.restore();
  if (refl) {
    const cv2 = document.createElement('canvas');
    cv2.width = cv2.height = N;
    const c2 = cv2.getContext('2d');
    if (c2) {
      c2.globalAlpha = 0.3;
      c2.translate(0, N);
      c2.scale(1, -1);
      c2.drawImage(cv, 0, 0);
    }
    BWBALL[key] = cv2;
    return cv2;
  }
  BWBALL[key] = cv;
  return cv;
}
/* shop ball designs, always in the bowler's colour so you can tell whose ball it is */
function bowlDesign(c, dz, col, x, y, r, N) {
  let k = 7;
  const rnd = () => {
    k = (k * 16807) % 2147483647;
    return k / 2147483647;
  };
  if (dz === 'galaxy') {
    const g = c.createRadialGradient(x + r * 0.2, y + r * 0.1, r * 0.1, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(0.55, '#2B1A6B');
    g.addColorStop(1, '#0E0A2A');
    c.fillStyle = g;
    c.fillRect(0, 0, N, N);
    c.globalAlpha = 0.55;
    c.strokeStyle = col;
    c.lineWidth = r * 0.12;
    c.beginPath();
    c.arc(x, y, r * 0.55, 0.4, 3.6);
    c.stroke();
    c.globalAlpha = 1;
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 5 ? '#fff' : '#FFE27A';
      c.beginPath();
      c.arc(rnd() * N, rnd() * N, 0.6 + rnd() * 1.8, 0, 7);
      c.fill();
    }
  } else if (dz === 'disco') {
    const s = N / 9;
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) {
        const v = rnd();
        c.fillStyle = v < 0.25 ? '#fff' : v < 0.6 ? col : v < 0.85 ? '#C9CED8' : '#8A90A6';
        c.fillRect(i * s + 0.8, j * s + 0.8, s - 1.6, s - 1.6);
      }
  } else if (dz === 'candy') {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, N, N);
    c.save();
    c.translate(x, y);
    c.rotate(-0.7);
    c.fillStyle = col;
    for (let i = -6; i < 6; i++) c.fillRect(i * r * 0.36, -N, r * 0.18, 2 * N);
    c.restore();
  } else if (dz === 'beach') {
    const cs = [col, '#fff', '#FFC93C', '#fff', '#3DC8FF', '#fff'];
    for (let i = 0; i < 6; i++) {
      c.fillStyle = cs[i];
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, r + 2, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
      c.fill();
    }
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, r * 0.16, 0, 7);
    c.fill();
  } else if (dz === 'snow') {
    c.strokeStyle = '#fff';
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    [
      [0.35, 0.32, 0.22],
      [0.72, 0.3, 0.16],
      [0.3, 0.72, 0.16],
      [0.7, 0.7, 0.22],
      [0.52, 0.5, 0.1],
    ].forEach(([u, v, s]) => {
      const cx = u * N,
        cy = v * N,
        q = (s * N) / 2;
      for (let a = 0; a < 3; a++) {
        const t = (a * Math.PI) / 3;
        c.beginPath();
        c.moveTo(cx - q * Math.cos(t), cy - q * Math.sin(t));
        c.lineTo(cx + q * Math.cos(t), cy + q * Math.sin(t));
        c.stroke();
      }
    });
  } else if (dz === 'gold') {
    const g = c.createLinearGradient(0, 0, N, N);
    g.addColorStop(0, '#FFF3B0');
    g.addColorStop(0.45, '#FFC93C');
    g.addColorStop(1, '#B07A00');
    c.fillStyle = g;
    c.fillRect(0, 0, N, N);
    c.globalAlpha = 0.8;
    c.strokeStyle = col;
    c.lineWidth = r * 0.16;
    c.beginPath();
    c.arc(x, y, r * 0.8, 2.2, 4.2);
    c.stroke();
    c.globalAlpha = 1;
  }
}
function bowlBallS(c, x, y, r, col, rot) {
  c.save();
  c.translate(x, y);
  c.rotate(rot || 0);
  c.drawImage(bowlBallSprite(col), -r, -r, 2 * r, 2 * r);
  c.rotate(-(rot || 0));
  c.fillStyle = 'rgba(255,255,255,.8)';
  c.beginPath();
  c.ellipse(-r * 0.38, -r * 0.48, r * 0.28, r * 0.15, -0.6, 0, 7);
  c.fill();
  c.restore();
}
const bwVH = () => {
  let h = window.innerHeight || 0;
  try {
    if (window.visualViewport && visualViewport.height)
      h = h ? Math.min(h, visualViewport.height) : visualViewport.height;
  } catch (e) {
    report(e);
  }
  return h || 600;
};
function bowlFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = G.bowl.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.width = '';
  host.style.marginInline = '';
  const w = host.clientWidth || 340,
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const avail = bwVH() - host.getBoundingClientRect().top,
    H = Math.max(110, Math.min(230, Math.floor((avail / w) * 100 * 4) / 4));
  const b = document.querySelector('.bwmenu'),
    s = w / 100;
  if (b) {
    const d = Math.round(11 * s);
    b.style.width = b.style.height = d + 'px';
    b.style.left = Math.round((7.1 - 5.5) * s) + 'px';
    b.style.top = 'auto';
    b.style.bottom = Math.round((9.3 - 5.5) * s + pad) + 'px';
  }
  if (Math.abs(H - spec.H) > 0.3) {
    spec.H = H;
    BW.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) {
      CV.cur.st.bg = null;
      cvMount(g, spec);
    }
  }
}
/* system font */
const bwFont = px => `800 ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`;
function bwBoxText(c, txt, cx, cy, w, maxW, col) {
  let f = 3.7;
  c.font = bwFont(f);
  const m = c.measureText(txt).width;
  if (m > maxW) {
    f *= maxW / m;
    c.font = bwFont(f);
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = col;
  c.fillText(txt, cx, cy + 0.15);
}
function bwOverlay(c, H, ov) {
  if (!ov) return;
  const y = 0.5 * H;
  if (ov.k === 'sent') {
    const t = ov.t;
    c.fillStyle = `rgba(0,0,0,${(0.15 * Math.min(1, t / 0.1)).toFixed(3)})`;
    c.fillRect(0, 0, 100, H);
    if (t < 1.3) {
      const k = Math.min(1, t / 0.15),
        sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
      c.save();
      c.translate(50, y);
      c.scale(sc, sc);
      rrect(c, -13.7, -5.15, 27.4, 10.3, 1.3);
      c.fillStyle = 'rgba(0,0,0,.95)';
      c.fill();
      c.font = bwFont(3.7);
      const m = c.measureText('Sent').width,
        f = (3.7 * 9.6) / (m || 9.6);
      c.font = bwFont(f);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText('Sent', -7.3, 0.15);
      const cp = Math.max(0, Math.min(1, (t - 0.15) / 0.2));
      if (cp > 0) {
        const p0 = [3.9, 0.15],
          p1 = [5.0, 1.25],
          p2 = [7.2, -1.3],
          l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]),
          l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
          d = cp * (l1 + l2);
        c.beginPath();
        c.moveTo(p0[0], p0[1]);
        if (d <= l1) c.lineTo(p0[0] + ((p1[0] - p0[0]) * d) / l1, p0[1] + ((p1[1] - p0[1]) * d) / l1);
        else {
          c.lineTo(p1[0], p1[1]);
          const e = (d - l1) / l2;
          c.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
        }
        c.strokeStyle = '#fff';
        c.lineWidth = 0.75;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.stroke();
      }
      c.restore();
    } else {
      const u = Math.min(1, (t - 1.3) / 0.15),
        e = 1 - Math.pow(1 - u, 3),
        w = 27.4 + (68.6 - 27.4) * e,
        hh = 10.3 + 0.1 * e;
      rrect(c, 50 - w / 2, y - hh / 2, w, hh, 1.3);
      c.fillStyle = `rgba(0,0,0,${0.95 - 0.29 * e})`;
      c.fill();
      if (u >= 1) bwBoxText(c, 'Waiting for opponent..', 50, y, 68.6, 50.8, '#fff');
    }
  } else if (ov.k === 'wait') {
    c.fillStyle = 'rgba(0,0,0,.15)';
    c.fillRect(0, 0, 100, H);
    rrect(c, 50 - 34.3, y - 5.2, 68.6, 10.4, 1.3);
    c.fillStyle = 'rgba(0,0,0,.66)';
    c.fill();
    bwBoxText(c, 'Waiting for opponent..', 50, y, 68.6, 50.8, '#fff');
  } else if (ov.k === 'res') {
    const e = ov.t,
      a = Math.min(1, e / 0.5),
      win = ov.w === 'win';
    if (win) {
      [
        [0, 0, 36, 0],
        [100, 0, 64, 0],
        [0, 0, 0, 36],
        [0, H, 0, H - 36],
      ].forEach(([x0, y0, x1, y1]) => {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, `rgba(255,214,10,${(0.27 * a).toFixed(3)})`);
        g.addColorStop(0.36, `rgba(255,214,10,${(0.11 * a).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,214,10,0)');
        c.fillStyle = g;
        c.fillRect(
          Math.min(x0, x1),
          Math.min(y0, y1),
          Math.max(36, Math.abs(x1 - x0) || 100),
          Math.max(36, Math.abs(y1 - y0) || H),
        );
      });
    }
    if (e > 0.35) {
      const k = Math.min(1, (e - 0.35) / 0.25),
        sc = 0.3 + 0.7 * (1 - Math.pow(1 - k, 3));
      c.save();
      c.translate(50, y);
      c.scale(sc, sc);
      rrect(c, -21.7, -5.2, 43.4, 10.4, 1.3);
      c.fillStyle = win ? '#FFD60A' : '#010101';
      c.fill();
      bwBoxText(
        c,
        win ? 'You won!' : ov.w === 'tie' ? 'Tie!' : 'You lost!',
        0,
        0,
        43.4,
        20.3,
        win ? '#111114' : ov.w === 'tie' ? '#FFFFFF' : '#F23654',
      );
      c.restore();
    }
  }
}

/* bowling-alley screen celebrations: STRIKE / DOUBLE / TURKEY / SPARE / GUTTER BALL (original cartoon art, time-based) */
function bowlCelebrate(c, H, P) {
  const t = P.t,
    D = P.dur,
    k = P.kind,
    a = Math.min(1, t / 0.15) * Math.min(1, Math.max(0, (D - t) / 0.35)),
    cy = 0.42 * H;
  if (a <= 0) return;
  const ease = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
  c.save();
  c.globalAlpha = a;
  /* dark curtain + rotating burst */
  c.fillStyle = `rgba(8,4,20,${0.55})`;
  c.fillRect(0, 0, 100, H);
  const cols =
    k === 'spare'
      ? ['#2BD96B', '#0E8F43']
      : k === 'gutter'
        ? ['#FF5A4E', '#8F1E17']
        : k === 'turkey'
          ? ['#FF8A1A', '#B34700']
          : ['#FFD60A', '#FF7A00'];
  c.save();
  c.translate(50, cy);
  c.rotate(t * 0.6);
  for (let i = 0; i < 16; i++) {
    c.fillStyle = i % 2 ? cols[0] : cols[1];
    c.globalAlpha = a * (k === 'gutter' ? 0.25 : 0.5);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 140, (i * Math.PI) / 8, ((i + 1) * Math.PI) / 8);
    c.closePath();
    c.fill();
  }
  c.restore();
  c.globalAlpha = a;
  /* flying pins (strike-type: all ten burst out; spare: four tumble) */
  const N = k === 'spare' ? 5 : k === 'gutter' ? 0 : 10;
  for (let i = 0; i < N; i++) {
    const u = Math.max(0, t - 0.1 - i * 0.02),
      ang = -Math.PI / 2 + (i - (N - 1) / 2) * 0.32,
      v = 55 + ((i * 37) % 5) * 6,
      x = 50 + Math.cos(ang) * v * u,
      y = cy + Math.sin(ang) * v * u + 55 * u * u,
      rot = u * (i % 2 ? 7 : -7);
    if (u <= 0) continue;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(0.55, 0.55);
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(-1.6, 6);
    c.bezierCurveTo(-3.4, 3, -3.4, -0.5, -1.2, -2.6);
    c.bezierCurveTo(-1.6, -4.6, -1.6, -6.6, 0, -7);
    c.bezierCurveTo(1.6, -6.6, 1.6, -4.6, 1.2, -2.6);
    c.bezierCurveTo(3.4, -0.5, 3.4, 3, 1.6, 6);
    c.closePath();
    c.fill();
    c.strokeStyle = '#222';
    c.lineWidth = 0.35;
    c.stroke();
    c.fillStyle = '#D3142A';
    c.fillRect(-1.3, -3.4, 2.6, 0.6);
    c.fillRect(-1.25, -2.4, 2.5, 0.5);
    c.restore();
  }
  /* confetti sparkles */
  if (k !== 'gutter')
    for (let i = 0; i < 26; i++) {
      const u = Math.max(0, t - 0.2),
        sx = (i * 37.7) % 100,
        sy = ((i * 53.3) % 40) + u * 30 * (1 + (i % 3) * 0.4) - 10,
        tw = Math.sin(t * 12 + i);
      c.fillStyle = ['#FFD60A', '#FF2D87', '#2BD9FF', '#fff', '#7CFF6B'][i % 5];
      c.globalAlpha = a * (0.5 + 0.5 * tw);
      c.save();
      c.translate(sx, sy % H);
      c.rotate(t * 4 + i);
      c.fillRect(-0.9, -0.35, 1.8, 0.7);
      c.restore();
    }
  c.globalAlpha = a;
  /* the mark: X, XX, slash */
  const strokeMark = (x0, y0, x1, y1, u, col) => {
    if (u <= 0) return;
    const x = x0 + (x1 - x0) * u,
      y = y0 + (y1 - y0) * u;
    c.lineCap = 'round';
    c.strokeStyle = '#14081E';
    c.lineWidth = 7.5;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x, y);
    c.stroke();
    c.strokeStyle = col;
    c.lineWidth = 5;
    c.stroke();
  };
  if (k === 'strike' || k === 'double') {
    const n = k === 'double' ? 2 : 1;
    for (let j = 0; j < n; j++) {
      const ox = 50 + (j - (n - 1) / 2) * 24,
        s2 = 13;
      strokeMark(ox - s2, cy - s2, ox + s2, cy + s2, ease((t - 0.08 - j * 0.2) / 0.18), '#FF3B4E');
      strokeMark(ox + s2, cy - s2, ox - s2, cy + s2, ease((t - 0.2 - j * 0.2) / 0.18), '#FF3B4E');
    }
  }
  if (k === 'spare') strokeMark(36, cy + 15, 64, cy - 15, ease((t - 0.08) / 0.25), '#2BD96B');
  /* cartoon turkey (original): round body, fan of tail feathers, little head with a wattle */
  if (k === 'turkey') {
    const u = ease((t - 0.05) / 0.35),
      bob = Math.sin(t * 10) * 1.2;
    c.save();
    c.translate(50, cy + 4 + bob);
    c.scale(u, u);
    ['#E5322B', '#FF8A1A', '#FFD60A', '#2DB34A', '#8B5A2B', '#FF8A1A', '#E5322B'].forEach((col, i) => {
      c.save();
      c.rotate(-1.2 + i * 0.4);
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(0, -15, 4.5, 12, 0, 0, 7);
      c.fill();
      c.restore();
    });
    c.fillStyle = '#8B5A2B';
    c.beginPath();
    c.ellipse(0, 2, 11, 10, 0, 0, 7);
    c.fill();
    c.fillStyle = '#A0693A';
    c.beginPath();
    c.ellipse(0, -7, 6, 6.5, 0, 0, 7);
    c.fill();
    circ(c, -2.2, -8.5, 1.5, '#fff');
    circ(c, 2.2, -8.5, 1.5, '#fff');
    circ(c, -2, -8.4, 0.7, '#111');
    circ(c, 2.4, -8.4, 0.7, '#111');
    c.fillStyle = '#FFB020';
    c.beginPath();
    c.moveTo(-1.5, -6.5);
    c.lineTo(1.5, -6.5);
    c.lineTo(0, -4.5);
    c.closePath();
    c.fill();
    c.fillStyle = '#E5322B';
    c.beginPath();
    c.ellipse(0.8, -3.6, 1, 2, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#FFB020';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-3, 11);
    c.lineTo(-4, 15);
    c.moveTo(3, 11);
    c.lineTo(4, 15);
    c.stroke();
    c.restore();
  }
  /* gutter: the ball rolls off along the bottom, sad */
  if (k === 'gutter') {
    const u = Math.min(1, t / 1.2),
      x = -10 + u * 120;
    circ(c, x, cy + 18, 5, '#3A3F8F');
    circ(c, x - 1.5, cy + 16.5, 0.8, '#111');
    circ(c, x + 1.5, cy + 16.5, 0.8, '#111');
    c.strokeStyle = '#111';
    c.lineWidth = 0.5;
    c.beginPath();
    c.arc(x, cy + 20.5, 1.6, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();
  }
  /* the word: zooms in big, settles, a little wobble */
  {
    const u = Math.max(0, Math.min(1, (t - (k === 'spare' ? 0.25 : 0.35)) / 0.3));
    if (u > 0) {
      const sc = 1 + 0.8 * (1 - ease(u)) + 0.04 * Math.sin(t * 9),
        y = k === 'turkey' ? cy + 32 : k === 'gutter' ? cy - 6 : cy + 27;
      c.save();
      c.translate(50, y);
      c.rotate(-0.06);
      c.scale(sc, sc);
      let fs = 18;
      c.font = `900 ${fs}px "Arial Black",Nunito,sans-serif`;
      let w = c.measureText(P.txt).width;
      if (w > 76) {
        fs *= 76 / w;
        c.font = `900 ${fs}px "Arial Black",Nunito,sans-serif`;
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 3.2;
      c.strokeStyle = '#14081E';
      c.strokeText(P.txt, 0, 1);
      c.lineWidth = 1.6;
      c.strokeStyle = '#fff';
      c.strokeText(P.txt, 0, 0);
      const g = c.createLinearGradient(0, -fs / 2, 0, fs / 2);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.45, P.col);
      g.addColorStop(1, cols[1]);
      c.fillStyle = g;
      c.fillText(P.txt, 0, 0);
      c.restore();
    }
  }
  c.restore();
}
/* trailing strikes for DOUBLE / TURKEY */
function bowlRunX(rolls, N) {
  const s = bowlScore(rolls, N),
    flat = [].concat(...s.mk);
  let k = 0;
  for (let i = flat.length - 1; i >= 0 && flat[i] === 'X'; i--) k++;
  return k;
}
/* swipe -> speed/aim. Speed from the length plus the speed over the LAST ~80ms (a slow wind-up never weakens the roll). */
function bowlSwipeOf(pts, H) {
  if (!pts || pts.length < 2) return null;
  const a = pts[0],
    z = pts[pts.length - 1],
    dy = a.y - z.y;
  if (dy < 0.07 * H) return null;
  const t0 = z.t - 80;
  let j = pts.length - 1;
  while (j > 0 && pts[j].t > t0) j--;
  let p0 = pts[j];
  if (pts[j].t < t0 && j < pts.length - 1) {
    const q = pts[j + 1],
      f = (t0 - p0.t) / Math.max(1, q.t - p0.t);
    p0 = { x: p0.x + (q.x - p0.x) * f, y: p0.y + (q.y - p0.y) * f, t: t0 };
  }
  const dt = Math.max(0.016, (z.t - p0.t) / 1000),
    vf = Math.max(0, (p0.y - z.y) / dt) / H,
    L = dy / H,
    p = 0.5 * (L / 0.36) + 0.5 * (vf / 2.4);
  const sdx = z.x - a.x,
    sdy = z.y - a.y,
    sl = Math.hypot(sdx, sdy);
  let dev = 0;
  for (const q of pts) {
    const cr = (sdx * (q.y - a.y) - sdy * (q.x - a.x)) / sl;
    if (Math.abs(cr) > Math.abs(dev)) dev = cr;
  }
  const curve = dev / sl,
    spin = Math.abs(curve) < 0.05 ? 0 : Math.max(-1, Math.min(1, -curve * 4));
  return { p, L, v: vf, dur: (z.t - a.t) / 1000, spin, end: z };
}
/* ux: five frames by default (ten is in the data model, a saved 10-frame game still works) */
if (ui.opt.bowl && ui.opt.bowl.n === 10 && !ui.opt.bowl.set5) {
  ui.opt.bowl.n = 5;
  ui.opt.bowl.set5 = 1;
}
G.bowl = {
  title: 'Bowling',
  blurb: 'Swipe to bowl. Curve your swipe for spin.',
  modal() {
    return `<h2>New Bowling</h2><p class="sub">Five frames each. Drag the ball to aim, swipe up to bowl.</p>${startRow('bowl')}`;
  },
  async start(n) {
    await create(
      base('bowl', {
        n: n || ui.opt.bowl.n || 5,
        rolls: { p1: [], p2: [] },
        pins: Array(10).fill(1),
        turn: me,
        lastShot: null,
        msg: '',
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub(g) {
    const p = bowlPos(g.rolls[me] || [], g.n),
      m = g.status === 'active' && g.turn === me && g.msg && g.lastShot && g.lastShot.by !== me ? ' · ' + g.msg : '';
    return (p.done ? 'You’re finished' : `Your frame ${p.f + 1} of ${g.n}`) + m;
  },
  view(g) {
    const N = g.n;
    const sheet = `<div class="scard"><table><tr><th></th>${Array.from({ length: N }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr>${P.map(
      p => {
        const s = bowlScore(g.rolls[p] || [], N);
        return `<tr class="${p}"><th>${nm(p)}</th>${Array.from({ length: N }, (_, i) => `<td><span class="mk">${(s.mk[i] || []).join(' ')}</span><br>${s.fr[i] ?? ''}</td>`).join('')}<td><b>${s.tot}</b></td></tr>`;
      },
    ).join('')}</table></div>`;
    G.bowl._sheet = sheet;
    return `<div class="cpstage bwstage"><div class="cvwrap bowlwrap" id="cv-host"></div><button class="cpmenu bwmenu" data-act="bowl-menu" aria-label="Menu"><i></i></button>${g.status === 'done' ? `<div class="cpdone">${doneRow(g)}</div>` : ''}</div>`;
  },
  after(g) {
    bowlFit(g);
  },
  cv: {
    W: 100,
    H: 175,
    init(cv, g) {
      this._cv = cv;
      cv.stMe = me;
      BW.H = this.H;
      const sn = bowlSeenGet(g.id),
        ls = g.lastShot,
        seen = ls && (ls.by === me || sn === ls.id || (sn == null && g.status !== 'active')) ? ls.id : sn;
      cv.st = {
        pins: g.pins.slice(),
        ballX: 30,
        seen,
        play: null,
        gest: null,
        queue: [],
        rest: 0,
        rot: 0,
        gid: g.id,
        pop: null,
        clock: 0,
        aim: 0,
        sent: null,
        resT: null,
        fitT: 0,
        prevR: [],
      };
      this.bind(cv);
    },
    /*
     * own pointer handling: capture on the canvas, no layout reads in the move, pointercancel
     * finishes with the last point, capture re-taken after a re-render
     */
    bind(cv) {
      if (cv.bwBound) return;
      cv.bwBound = true;
      const el = cv.canvas,
        self = this;
      let rect = null;
      const pt = (e, t) => ({
        x: (e.clientX - rect.left) / cv.s,
        y: (e.clientY - rect.top) / cv.s,
        t: t || e.timeStamp || performance.now(),
      });
      el.addEventListener(
        'pointerdown',
        e => {
          if (!e.isPrimary && cv.st.gest) return;
          e.preventDefault();
          rect = el.getBoundingClientRect();
          try {
            el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          self.onDown(cv, pt(e), cur(), e.pointerId);
        },
        { passive: false },
      );
      el.addEventListener(
        'pointermove',
        e => {
          const gs = cv.st.gest;
          if (!gs || e.pointerId !== gs.id) return;
          e.preventDefault();
          try {
            if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          let list = null;
          try {
            if (e.getCoalescedEvents) {
              list = e.getCoalescedEvents();
              if (!list || !list.length) list = null;
            }
          } catch (e) {
            report(e);
          }
          if (list) for (const q of list) self.onMove(cv, pt(q, q.timeStamp || e.timeStamp));
          else self.onMove(cv, pt(e));
        },
        { passive: false },
      );
      const end = e => {
        const gs = cv.st.gest;
        if (!gs || e.pointerId !== gs.id) return;
        if (e.type === 'pointerup' && rect && e.clientX + e.clientY > 0) self.onMove(cv, pt(e));
        self.onUp(cv, cur());
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      if (!G.bowl.docEnd) {
        G.bowl.docEnd = true;
        const dend = e => {
          const c2 = G.bowl.cv._cv;
          if (c2 && c2.alive && c2.st && c2.st.gest) end(e);
        };
        document.addEventListener('pointerup', dend);
        document.addEventListener('pointercancel', dend);
      }
    },
    sync(cv, g) {
      BW.H = this.H;
      if (cv.stMe !== me && !cv.st.play && !(cv.st.rest > 0)) this.init(cv, g);
      const st = cv.st,
        ls = g.lastShot;
      if (st.play || st.queue.length || st.rest > 0) return;
      if (ls && ls.id !== st.seen) {
        const prevSeen = st.seen;
        st.seen = ls.id;
        bowlSeenSet(g.id, ls.id);
        if (ls.by !== me) {
          if (ls.prev && ls.prev.id !== prevSeen) st.queue.push({ ...ls.prev, by: ls.by });
          st.queue.push(ls);
          this.next(cv);
          return;
        }
      }
      st.pins = g.pins.slice();
    },
    /* start playing a shot back: the physics is run to the end now, the screen follows a clock */
    begin(st, s, by) {
      const run = bowlRun(s.pins, s.x, s.vx, s.vy, s.spin),
        TR = 2.05;
      try {
        bwSnd.roll(TR, Math.hypot(s.vx, s.vy));
      } catch (e) {
        report(e);
      }
      const falls = {};
      let lastT = TR;
      for (const i in run.hit) {
        const h = run.hit[i],
          q = run.pins[i],
          t0 = TR + Math.max(0, h.t - run.tc) * 1.1;
        let ex = q.x,
          ey = q.y;
        const dx = ex - PINS[i][0],
          dy = ey - PINS[i][1],
          d = Math.hypot(dx, dy);
        if (d > 14) {
          ex = PINS[i][0] + (dx / d) * 14;
          ey = PINS[i][1] + (dy / d) * 14;
        }
        ex = Math.max(4, Math.min(56, ex));
        const out = ey < -2;
        ey = Math.max(out ? -7 : -2, Math.min(49, ey));
        const dir = Math.abs(h.vx) > 0.6 ? Math.sign(h.vx) : i % 2 ? 1 : -1;
        falls[i] = { t0, ex, ey, dir, out, sp: Math.hypot(h.vx, h.vy) };
        lastT = Math.max(lastT, t0 + (Math.hypot(h.vx, h.vy) > 170 ? 1.1 : 0.82));
      }
      st.play = {
        byP: by,
        run,
        t: 0,
        TR,
        falls,
        bx: s.x,
        by: 186,
        up: s.pins.slice(),
        popAt: Math.max(TR + 0.35, lastT + 0.05),
        ix: 0,
      };
      st.lying = null;
      st.simUp = s.pins.reduce((a, b) => a + b, 0);
      st.ballX = s.x;
      st.rot = 0;
    },
    next(cv) {
      const st = cv.st,
        s = st.queue.shift();
      if (!s) return;
      this.begin(st, s, s.by);
      st.onDone = run => {
        const left = run.pins.filter(q => q.up && !q.moved).length,
          k = st.simUp - left;
        st.pop = this.popFor(k, st.simUp === 10, left === 0, run.gutter, 0);
        if (st.queue.length) {
          st.rest = 1.1;
          st.pins = run.pins.map(q => (q.up && !q.moved ? 1 : 0));
          return;
        }
        st.rest = 0.9;
        st.restDone = () => {
          const gg = cur();
          if (gg && gg.id === st.gid) st.pins = gg.pins.slice();
        };
      };
    },
    popFor(k, fresh, clear, gutter, run) {
      let t,
        col = '#FFD60A',
        kind = null;
      if (clear && fresh) {
        t = run >= 3 ? 'TURKEY!' : run === 2 ? 'DOUBLE!' : 'STRIKE!';
        col = run >= 2 ? '#FF8A1A' : '#FFD60A';
        kind = run >= 3 ? 'turkey' : run === 2 ? 'double' : 'strike';
      } else if (clear) {
        t = 'SPARE!';
        col = '#4CD964';
        kind = 'spare';
      } else if (gutter && k === 0) {
        t = 'GUTTER BALL!';
        col = '#FF5A4E';
        kind = 'gutter';
      } else if (k === 0) t = '0 PINS';
      else t = `${k} PIN${k === 1 ? '' : 'S'}!`;
      try {
        if (kind === 'strike' || kind === 'double' || kind === 'turkey') {
          gnImpact('heavy');
          navigator.vibrate([30, 40, 60]);
        } else if (kind === 'spare') gnImpact('light');
      } catch (e) {
        report(e);
      }
      return {
        txt: t,
        col,
        t: 0,
        big: clear,
        kind,
        dur: kind === 'strike' || kind === 'double' || kind === 'turkey' ? 2.3 : kind ? 1.8 : 1.15,
      };
    },
    /* where the ball is on the lane at playback time t (sim trace, piecewise clock: 1.6s to the pins, then real time) */
    ballAt(pl, t) {
      const run = pl.run,
        simT = t <= pl.TR ? (t * run.tc) / pl.TR : run.tc + (t - pl.TR);
      const tr = run.tr;
      let i = pl.ix;
      while (i < tr.length - 1 && tr[i + 1][0] <= simT) i++;
      pl.ix = i;
      const a = tr[i],
        b = tr[Math.min(tr.length - 1, i + 1)];
      const f = b[0] > a[0] ? Math.min(1, (simT - a[0]) / (b[0] - a[0])) : 0;
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, simT >= run.t];
    },
    step(cv, dt) {
      const st = cv.st;
      st.clock += dt;
      if (st.pop) {
        st.pop.t += dt;
        if (st.pop.t > (st.pop.dur || 1.15)) st.pop = null;
      }
      if (st.sent != null) {
        st.sent += dt;
        if (st.sent > 1.45) st.sent = null;
      }
      st.fitT += dt;
      if (st.fitT > 0.5 && !st.gest) {
        st.fitT = 0;
        const vh = bwVH(),
          host = cv.canvas.parentNode,
          g = cur();
        if (host && g && g.type === 'bowl' && (st.vh !== vh || st.vw !== host.clientWidth)) {
          st.vh = vh;
          st.vw = host.clientWidth;
          bowlFit(g);
        }
      }
      if (st.rest > 0) {
        st.rest -= dt;
        if (st.rest <= 0) {
          st.rest = 0;
          st.lying = null;
          if (st.queue.length) this.next(cv);
          else {
            const f = st.restDone;
            st.restDone = null;
            if (f) f();
            const gg = cur();
            if (gg && gg.id === st.gid) this.sync(cv, gg);
          }
        }
      }
      const pl = st.play;
      if (pl) {
        if (pl.strk == null) {
          try {
            pl.strk = st.simUp === 10 && pl.run.pins.every(q => !q.up || q.moved);
          } catch (_) {
            pl.strk = false;
          }
        }
        /* a strike: the moment the ball meets the pins plays in slow motion */ const slow =
          pl.strk && pl.t > pl.TR - 0.05 && pl.t < pl.TR + 0.35 ? 0.32 : 1;
        const t0 = pl.t;
        pl.t += dt * slow;
        try {
          bwSnd.tick(pl, t0, pl.t);
        } catch (e) {
          report(e);
        }
        const [bx, by, gone] = this.ballAt(pl, pl.t);
        if (pl.lastY != null) st.rot += Math.max(0, pl.lastY - by) * 0.2;
        pl.lastY = by;
        pl.bx = bx;
        pl.by = by;
        pl.gone = gone;
        if (pl.t >= pl.popAt) {
          st.lying = this.pinList(st)
            .filter(q => q.k > 0)
            .map(q => ({ ...q, moving: false }));
          st.play = null;
          if (st.onDone) st.onDone(pl.run);
        }
      }
    },
    live(cv, g) {
      const st = cv.st;
      return g && g.turn === me && g.status === 'active' && !st.play && !st.queue.length && !(st.rest > 0);
    },
    onDown(cv, p, g, id) {
      const st = cv.st;
      st.gest = null;
      if (!this.live(cv, g)) return;
      if (p.y < 0.42 * BW.H) return;
      st.gest = { id, pts: [p], mode: null, bx0: st.ballX };
    },
    onMove(cv, p) {
      const st = cv.st,
        gs = st.gest;
      if (!gs) return;
      gs.pts.push(p);
      if (gs.pts.length > 400) gs.pts.splice(0, gs.pts.length - 200);
      const a = gs.pts[0],
        dx = p.x - a.x,
        dy = a.y - p.y;
      if (!gs.mode) {
        if (Math.hypot(dx, dy) < 3.5) return;
        gs.mode = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'drag' : 'swipe';
      }
      if (gs.mode === 'drag') {
        const s = bwS(BW.BY);
        st.ballX = Math.max(14, Math.min(46, gs.bx0 + dx / (BW.A * s)));
        return;
      }
      const e = bwInv(p.x, Math.min(p.y, bwP(30, 150)[1]));
      st.aim = Math.atan2((e[0] - st.ballX) * 0.5, BW.BY - e[1]);
    },
    onUp(cv, g) {
      const st = cv.st,
        gs = st.gest;
      st.gest = null;
      if (!gs || !g || !this.live(cv, g)) return;
      if (gs.mode !== 'swipe') {
        st.aim = 0;
        return;
      }
      const sw = bowlSwipeOf(gs.pts, BW.H);
      if (!sw) {
        st.aim = 0;
        return;
      }
      const z = sw.end,
        e = bwInv(z.x, Math.min(z.y, bwP(30, 150)[1])),
        bx = st.ballX,
        dxl = (e[0] - bx) * 0.5,
        dyl = e[1] - BW.BY,
        dl = Math.hypot(dxl, dyl) || 1;
      const sp = Math.max(95, Math.min(230, 70 + 95 * sw.p)),
        wob =
          (((0.4 + (0.8 * (sp - 95)) / 135) * Math.PI) / 180) *
          Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) *
          Math.cos(2 * Math.PI * Math.random()),
        /* release wobble: a fast throw is a little less accurate */ ca = Math.cos(wob),
        sa = Math.sin(wob),
        vx = ((dxl * ca - dyl * sa) / dl) * sp,
        vy = ((dxl * sa + dyl * ca) / dl) * sp,
        spin = sw.spin,
        x = bx,
        id = shotId(),
        before = g.pins.slice();
      st.aim = Math.atan2(vx, -vy);
      bowlHintDone();
      st.seen = id;
      bowlSeenSet(g.id, id);
      this.begin(st, { pins: before, x, vx, vy, spin }, me);
      st.lastIn = { p: sw.p, sp, spin, L: sw.L, v: sw.v, dur: sw.dur };
      G.bowl._last = st.lastIn;
      st.onDone = run => {
        const after = run.pins.map(q => (q.up && !q.moved ? 1 : 0)),
          k = before.reduce((a2, b) => a2 + b, 0) - after.reduce((a2, b) => a2 + b, 0);
        const rolls = [...(g.rolls[me] || []), k],
          pos = bowlPos(rolls, g.n),
          prev = bowlPos(g.rolls[me] || [], g.n);
        const fm = bowlScore(rolls, g.n).mk[prev.f] || [],
          fresh = before.every(v => v),
          strike = k === 10 && fresh && fm[fm.length - 1] === 'X',
          clear = after.every(v => !v);
        st.pop = this.popFor(k, strike, clear, run.gutter, strike ? bowlRunX(rolls, g.n) : 0);
        const msg = strike
          ? 'Strike!'
          : clear
            ? 'Spare!'
            : k === 0
              ? run.gutter
                ? 'Gutter ball'
                : 'Miss'
              : `${k} pin${k === 1 ? '' : 's'}`;
        if (strike)
          try {
            navigator.vibrate && navigator.vibrate([20, 40, 20]);
          } catch (e) {
            report(e);
          }
        const ls0 = g.lastShot,
          prevShot =
            prev.ball > 1 && ls0 && ls0.by === me
              ? { id: ls0.id, x: ls0.x, vx: ls0.vx, vy: ls0.vy, spin: ls0.spin, pins: ls0.pins }
              : null;
        const patch = {
          rolls: { [me]: rolls },
          lastShot: {
            id,
            by: me,
            x: +x.toFixed(2),
            vx: +vx.toFixed(3),
            vy: +vy.toFixed(3),
            spin: +spin.toFixed(3),
            pins: before,
            ...(prevShot ? { prev: prevShot } : {}),
          },
          msg: `${nameOf(me)}: ${msg}`,
        };
        let handoff = false;
        if (pos.done || pos.ball === 1) {
          patch.pins = Array(10).fill(1);
          const oDone = bowlPos(g.rolls[other(me)] || [], g.n).done;
          if (pos.done && oDone) {
            const a2 = bowlScore(rolls, g.n).tot,
              b2 = bowlScore(g.rolls[other(me)] || [], g.n).tot;
            patch.status = 'done';
            patch.winner = a2 === b2 ? 'tie' : a2 > b2 ? me : other(me);
          } else {
            patch.turn = oDone ? me : other(me);
            handoff = patch.turn !== me;
          }
        } else patch.pins = pos.fresh ? Array(10).fill(1) : after;
        st.rest = 1;
        st.pins = run.pins.map(q => (q.up && !q.moved ? 1 : 0));
        const np = patch.pins.slice();
        st.restDone = () => {
          st.pins = np;
          if (handoff) st.sent = 0;
        };
        upd(g, patch);
      };
    },
    /* score strip, cached by content */
    strip(cv, g, st) {
      const N = g.n,
        key = [N, g.turn, g.status, JSON.stringify(g.rolls), me, Math.round(100 * cv.s * cv.dpr)].join('|');
      if (st.stripKey === key) return false;
      st.stripKey = key;
      const rowH = 5.8,
        wp = Math.round(100 * cv.s * cv.dpr),
        [cvS, c] = bwLayer(wp, Math.round(12.4 * cv.s * cv.dpr), 100);
      st.strip = cvS;
      if (!c) return true;
      const curP = g.turn,
        pos = bowlPos(g.rolls[curP] || [], N),
        y0 = 0.3,
        nameW = 11,
        totW = 8,
        cw = (100 - nameW - totW - 1) / N;
      c.fillStyle = '#0D0B12';
      c.fillRect(0, 0, 100, rowH * 2 + 0.9);
      c.fillStyle = 'rgba(255,255,255,.12)';
      c.fillRect(0, rowH * 2 + 0.6, 100, 0.3);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      P.forEach((p, ri) => {
        const y = y0 + ri * rowH,
          s = bowlScore(g.rolls[p] || [], N),
          on = g.status === 'active' && g.turn === p;
        circ(c, 5.5, y + rowH / 2, 2.4, PCOL[p]);
        if (on) {
          c.strokeStyle = '#FFD60A';
          c.lineWidth = 0.45;
          c.beginPath();
          c.arc(5.5, y + rowH / 2, 2.85, 0, 7);
          c.stroke();
        }
        if (!CH.drawHead(c, p, 5.5, y + rowH / 2, 2.25)) {
          c.fillStyle = '#fff';
          c.font = `900 ${p === me ? 1.7 : 2.6}px Nunito,"Arial Black",sans-serif`;
          c.fillText(p === me ? 'YOU' : nameOf(p).charAt(0).toUpperCase(), 5.5, y + rowH / 2 + 0.1);
        }
        for (let f = 0; f < N; f++) {
          const x = nameW + f * cw,
            act = on && !pos.done && pos.f === f;
          c.fillStyle = act ? '#3A3216' : '#1C1924';
          c.fillRect(x + 0.2, y + 0.25, cw - 0.4, rowH - 0.5);
          if (act) {
            c.strokeStyle = '#FFD60A';
            c.lineWidth = 0.3;
            c.strokeRect(x + 0.35, y + 0.4, cw - 0.7, rowH - 0.8);
          }
          const mk = s.mk[f] || [],
            bw2 = Math.min(2.6, (cw - 0.6) / 3);
          c.font = `900 ${N > 5 ? 2.1 : 2.4}px Nunito,"Arial Black",sans-serif`;
          mk.forEach((m, j) => {
            const mx = x + cw - 0.4 - (mk.length - j) * bw2 + bw2 / 2;
            c.fillStyle = m === 'X' ? '#FF4D5E' : m === '/' ? '#4CD964' : '#fff';
            c.fillText(m, mx, y + 1.7);
          });
          if (ri === 0) {
            c.fillStyle = 'rgba(255,255,255,.35)';
            c.font = '800 1.5px Nunito,sans-serif';
            c.fillText(String(f + 1), x + 1.1, y + 1.2);
          }
          if (s.fr[f] != null) {
            c.fillStyle = '#fff';
            c.font = `900 ${N > 5 ? 2.3 : 2.6}px Nunito,"Arial Black",sans-serif`;
            c.fillText(String(s.fr[f]), x + cw / 2, y + 4.1);
          }
        }
        const tx = 100 - totW - 0.5;
        c.fillStyle = '#2A2340';
        c.fillRect(tx, y + 0.25, totW, rowH - 0.5);
        c.fillStyle = on ? '#FFD60A' : '#fff';
        c.font = '900 2.7px Nunito,"Arial Black",sans-serif';
        c.fillText(String(s.tot), tx + totW / 2, y + rowH / 2 + 0.15);
      });
      return true;
    },
    /*
     * the pins as drawn this frame: standing, tumbling (one 0.4s ease-in tilt plus a short slide),
     * lying, or gone into the pit
     */
    pinList(st) {
      const list = [],
        pl = st.play;
      if (pl) {
        for (const q of pl.run.pins) {
          if (!q.up) continue;
          const f = pl.falls[q.i];
          if (!f) {
            let wb = 0,
              mvw = false;
            for (const j in pl.falls) {
              const f2 = pl.falls[j],
                T2 = pl.t - f2.t0 - 0.05,
                d = Math.hypot(PINS[q.i][0] - PINS[j][0], PINS[q.i][1] - PINS[j][1]);
              if (d < 11 && T2 > 0 && T2 < 1) {
                wb +=
                  0.13 *
                  (1 - d / 11) *
                  Math.sin(T2 * 19) *
                  Math.exp(-T2 * 4.5) *
                  (Math.sign(PINS[q.i][0] - PINS[j][0]) || 1);
                mvw = true;
              }
            }
            list.push({ x: PINS[q.i][0], y: PINS[q.i][1], tilt: wb, a: 1, k: 0, moving: mvw });
            continue;
          }
          const T = pl.t - f.t0,
            sp = f.sp || 100,
            fly = sp > 170,
            soft = sp <= 60,
            LY = 1.42;
          if (T < 0) {
            list.push({ x: PINS[q.i][0], y: PINS[q.i][1], tilt: 0, a: 1, k: 0, moving: true });
            continue;
          }
          const dur = fly ? 0.75 : soft ? 0.62 : 0.42,
            us = Math.max(0, Math.min(1, T / (fly ? 0.75 : 0.6))),
            e = fly ? us : bwEase(us),
            x = PINS[q.i][0] + (f.ex - PINS[q.i][0]) * e,
            y = PINS[q.i][1] + (f.ey - PINS[q.i][1]) * e;
          let tilt,
            h = 0,
            k;
          const Tb = T - dur,
            bo = Tb > 0 && Tb < 0.32 ? Math.sin((Tb / 0.32) * Math.PI) * (1 - Tb / 0.32) : 0;
          if (fly) {
            const u = Math.min(1, T / dur),
              turns = (sp > 235 ? 2 : 1) * Math.PI * 2;
            tilt = f.dir * (LY + turns) * bwEase(u) + f.dir * 0.18 * bo;
            h = Math.sin(Math.PI * u) * (7 + Math.min(10, (sp - 170) * 0.1)) + Math.abs(bo) * 2.4;
            k = u < 1 ? 0.3 + 0.7 * u * u : 1;
          } else if (soft) {
            const tw = 0.2,
              u = Math.max(0, Math.min(1, (T - tw) / (dur - tw)));
            tilt = T < tw ? f.dir * 0.13 * Math.sin((T / tw) * Math.PI * 1.5) : f.dir * LY * u * u;
            tilt -= f.dir * 0.16 * bo;
            h = Math.abs(bo) * 0.8;
            k = u;
          } else {
            const u = Math.min(1, T / dur);
            tilt = f.dir * LY * u * u - f.dir * 0.2 * bo + f.dir * 0.55 * bwEase(Math.max(0, Math.min(1, Tb / 0.5)));
            h = Math.abs(bo) * 1.6;
            k = u;
          }
          const a = f.out ? Math.max(0, 1 - Math.max(0, us - 0.5) * 2) : 1;
          if (a <= 0) continue;
          list.push({ x, y: Math.max(-7, y), tilt, h, a, k, moving: T < dur + 0.55 || us < 1 });
        }
      } else {
        PINS.forEach((p, i) => {
          if (st.pins[i]) list.push({ x: p[0], y: p[1], tilt: 0, a: 1, k: 0, moving: false });
        });
        if (st.lying) for (const q of st.lying) list.push(q);
      }
      return list;
    },
    pinRect(q) {
      const p = bwP(q.x, q.y),
        sc = BW.A * p[2],
        w = (q.tilt ? 17 : 4) * sc,
        up = (20 + (q.h || 0)) * sc;
      return [p[0] - w, p[1] - up, 2 * w, up + 12 * sc];
    },
    draw(cv, c) {
      const st = cv.st,
        g = cur(),
        H = this.H;
      if (!g || g.type !== 'bowl') return;
      BW.H = H;
      const wp = Math.round(100 * cv.s * cv.dpr),
        A = BW.A,
        k = wp / 100;
      let full = false;
      if (!st.bg || st.bgW !== wp || st.bgH !== H) {
        st.bg = bowlScene(wp, Math.round(H * cv.s * cv.dpr));
        st.bgW = wp;
        st.bgH = H;
        full = true;
      }
      if (st.cw !== cv.canvas.width || st.ch !== cv.canvas.height) {
        st.cw = cv.canvas.width;
        st.ch = cv.canvas.height;
        full = true;
      }
      const live = this.live(cv, g),
        pl = st.play,
        list = this.pinList(st);
      const bx = pl ? pl.bx : st.ballX,
        by = pl ? pl.by : BW.BY,
        showBall = (pl && !pl.gone && by > -8) || live,
        gut = pl && pl.run.gutter && by < 170;
      const _bp = pl ? pl.byP : me,
        _b3 = window.GNGL3 && GNGL3(_bp, 'bowl');
      const ballCol =
        _b3 && GNI3P(_bp, 'bowl', GNI3O.bowl)
          ? ['3d', _b3.id, _b3.c, _b3.f].join('|')
          : (PCOL[_bp] || '#333') + (window.GNGL ? GNGL(_bp, 'bowl') : '');
      const bp = bwP(bx, by, 0),
        br = 4.2 * A * bp[2],
        bcy = bp[1] - br * (gut ? 0.55 : 1);
      /* 1. dirty boxes */
      const RS = [],
        add = (x, y, w, h) => {
          RS.push([x, y, x + w, y + h]);
        };
      const ballBox = [bp[0] - br * 1.3, bcy - br * 1.1, br * 2.6, br * 2.1 + (bp[1] - bcy) + br * 1.6];
      const bkey = showBall ? [bx.toFixed(2), by.toFixed(1), st.rot.toFixed(2)].join() : 'off';
      if (bkey !== st.bkey) {
        st.bkey = bkey;
        add(...ballBox);
      }
      const pinsKey = pl ? 'play' : st.pins.join('') + (st.lying ? 'L' + st.lying.length : '');
      if (pinsKey !== 'play' && pinsKey !== st.pinsKey) {
        const a = bwP(2, 52),
          b = bwP(58, -8, 17);
        add(a[0], b[1], b[0] - a[0], a[1] - b[1] + 2);
      }
      st.pinsKey = pinsKey;
      for (const q of list) if (q.moving) add(...this.pinRect(q));
      let arrowR = null;
      if (live) {
        const ang = st.aim || 0,
          pts = [
            [0, -1.1],
            [46, -1.1],
            [46, -3.2],
            [56, 0],
            [46, 3.2],
            [46, 1.1],
            [0, 1.1],
          ].map(([u, w]) =>
            bwP(bx + Math.sin(ang) * (u + 8) + Math.cos(ang) * w, BW.BY - Math.cos(ang) * (u + 8) + Math.sin(ang) * w),
          );
        let x0 = 1e9,
          y0 = 1e9,
          x1 = -1e9,
          y1 = -1e9;
        for (const p of pts) {
          x0 = Math.min(x0, p[0]);
          y0 = Math.min(y0, p[1]);
          x1 = Math.max(x1, p[0]);
          y1 = Math.max(y1, p[1]);
        }
        arrowR = [x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2];
        st.arrowPts = pts;
        const akey = [bx.toFixed(2), ang.toFixed(3)].join();
        if (akey !== st.akey) {
          st.akey = akey;
          if (st.arrowR) add(...st.arrowR);
          add(...arrowR);
        }
      } else if (st.arrowR) {
        add(...st.arrowR);
        st.akey = '';
      }
      st.arrowR = arrowR;
      if (st.pop || st.hadPop) {
        st.hadPop = !!st.pop;
        add(8, 0.3 * H, 84, 0.3 * H);
      }
      if (this.strip(cv, g, st)) add(0, 0, 100, 12.6);
      const caps = [];
      let ov = null;
      if (g.status === 'done' && !pl && !st.pop && !(st.rest > 0) && !st.queue.length) {
        if (st.resT == null) st.resT = st.clock;
        ov = { k: 'res', t: st.clock - st.resT, w: g.winner === me ? 'win' : g.winner === 'tie' ? 'tie' : 'lose' };
      } else if (st.sent != null) ov = { k: 'sent', t: st.sent };
      else if (g.status === 'active' && g.turn !== me && !pl && !st.queue.length && !(st.rest > 0)) ov = { k: 'wait' };
      const anim = ov && (ov.k === 'sent' || (ov.k === 'res' && ov.t < 0.7));
      const ovKey = ov ? ov.k : '';
      if (anim || ovKey !== st.ovKey) {
        st.ovKey = ovKey;
        full = true;
      }
      if (st.ovKey && RS.length) full = true;
      if ((st.pop && st.pop.kind) || st.hadKind) {
        full = true;
        st.hadKind = !!(st.pop && st.pop.kind);
      }
      const prev = st.prevR || [];
      st.prevR = RS.map(r => r.slice());
      let boxes = full
        ? [[0, 0, 100, H]]
        : RS.concat(prev)
            .map(r => [
              Math.max(0, r[0] - 0.6),
              Math.max(0, r[1] - 0.6),
              Math.min(100, r[2] + 0.6),
              Math.min(H, r[3] + 0.6),
            ])
            .filter(r => r[2] > r[0] && r[3] > r[1]);
      for (let merged = true; merged && boxes.length > 1;) {
        merged = false;
        outer: for (let i = 0; i < boxes.length; i++)
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i],
              b = boxes[j];
            if (a[0] < b[2] + 1 && b[0] < a[2] + 1 && a[1] < b[3] + 1 && b[1] < a[3] + 1) {
              boxes[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
              boxes.splice(j, 1);
              merged = true;
              break outer;
            }
          }
      }
      if (!boxes.length) return;
      /* 2. redraw inside each box */
      const L0 = bwP(10, -2),
        L1 = bwP(50, -2),
        R0 = bwP(10, 200),
        R1 = bwP(50, 200);
      for (const D of boxes) {
        c.save();
        c.beginPath();
        c.rect(D[0], D[1], D[2] - D[0], D[3] - D[1]);
        c.clip();
        c.drawImage(
          st.bg,
          D[0] * k,
          D[1] * k,
          (D[2] - D[0]) * k,
          (D[3] - D[1]) * k,
          D[0],
          D[1],
          D[2] - D[0],
          D[3] - D[1],
        );
        /* reflections on the lane */
        c.save();
        c.beginPath();
        c.moveTo(L0[0], L0[1]);
        c.lineTo(L1[0], L1[1]);
        c.lineTo(R1[0], R1[1]);
        c.lineTo(R0[0], R0[1]);
        c.closePath();
        c.clip();
        for (const q of list) {
          const p = bwP(q.x, q.y);
          if (p[1] + 14 * A * p[2] < D[1] || p[1] > D[3]) continue;
          bowlPinRefl(c, p[0], p[1], A * p[2], q.tilt, q.a, q.k);
        }
        if (showBall && !gut && bp[1] < D[3]) {
          c.save();
          c.translate(bp[0], 2 * bp[1] - bcy);
          c.rotate(-st.rot);
          c.drawImage(bowlBallSprite(ballCol, true), -br, -br, 2 * br, 2 * br);
          c.restore();
        }
        /* aim arrow */
        if (live && st.arrowPts && arrowR && arrowR[1] < D[3] && arrowR[1] + arrowR[3] > D[1]) {
          const pts = st.arrowPts;
          c.beginPath();
          pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.closePath();
          c.fillStyle = 'rgba(235,30,40,.72)';
          c.fill();
          c.strokeStyle = 'rgba(255,255,255,.8)';
          c.lineWidth = 0.4;
          c.stroke();
        }
        c.restore();
        if (showBall) {
          c.fillStyle = 'rgba(0,0,0,.35)';
          c.beginPath();
          c.ellipse(bp[0], bp[1], br * 0.95, br * 0.28, 0, 0, 7);
          c.fill();
        }
        list.sort((a, b) => a.y - b.y);
        let drawn = !showBall;
        for (const q of list) {
          if (!drawn && q.y > by) {
            bowlBallS(c, bp[0], bcy, br, ballCol, st.rot);
            drawn = true;
          }
          const p = bwP(q.x, q.y);
          if (p[1] + 2 < D[1] || p[1] - 18 * A * p[2] > D[3]) continue;
          c.fillStyle = `rgba(0,0,0,${0.3 * q.a})`;
          c.beginPath();
          c.ellipse(p[0] + 0.2, p[1], 2.2 * A * p[2], 0.6 * A * p[2], 0, 0, 7);
          c.fill();
          bowlPinS(c, p[0], p[1] - (q.h || 0) * A * p[2], A * p[2], q.tilt, q.a, q.k);
        }
        if (!drawn) bowlBallS(c, bp[0], bcy, br, ballCol, st.rot);
        if (D[1] < 12.6 && st.strip) c.drawImage(st.strip, 0, 0, 100, 12.4);
        /* capsules */
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const cap = (txt, y, bg, fg, big) => {
          c.font = `900 ${big ? 5.4 : 3.2}px Nunito,"Arial Black",sans-serif`;
          const w = c.measureText(txt).width + (big ? 10 : 7),
            hh = big ? 9.5 : 6;
          c.fillStyle = 'rgba(0,0,0,.25)';
          rrect(c, 50 - w / 2, y - hh / 2 + 0.7, w, hh, hh / 2);
          c.fill();
          rrect(c, 50 - w / 2, y - hh / 2, w, hh, hh / 2);
          c.fillStyle = bg;
          c.fill();
          c.fillStyle = fg;
          c.fillText(txt, 50, y + 0.3);
        };
        for (const x of caps) cap(...x);
        /* comic popup: scales in 0.25s, holds, fades */
        if (st.pop && st.pop.kind) bowlCelebrate(c, H, st.pop);
        else if (st.pop) {
          const t = st.pop.t,
            ein = Math.min(1, t / 0.25),
            sc = 0.5 + 0.5 * bwEase(ein),
            a = Math.min(1, (1.15 - t) / 0.3);
          c.save();
          c.globalAlpha = Math.max(0, a);
          c.translate(50, 0.45 * H);
          c.rotate(-0.08);
          c.scale(sc, sc);
          const big = st.pop.big || /GUTTER/.test(st.pop.txt);
          let fs = big ? 11 : 8;
          c.font = `900 ${fs}px Nunito,"Arial Black",sans-serif`;
          let tw = c.measureText(st.pop.txt).width;
          if (tw > 62) {
            fs *= 62 / tw;
            c.font = `900 ${fs}px Nunito,"Arial Black",sans-serif`;
            tw = 62;
          }
          if (big) {
            c.beginPath();
            const R = tw * 0.6 + 5,
              n = 18;
            for (let i = 0; i < n * 2; i++) {
              const r = i % 2 ? R * 0.78 : R,
                an = (i * Math.PI) / n;
              c.lineTo(Math.cos(an) * r, Math.sin(an) * r * 0.48);
            }
            c.closePath();
            c.fillStyle = 'rgba(255,255,255,.92)';
            c.fill();
            c.lineWidth = 0.6;
            c.strokeStyle = '#111';
            c.stroke();
          }
          c.lineJoin = 'round';
          c.lineWidth = big ? 2.6 : 2;
          c.strokeStyle = '#14081E';
          c.strokeText(st.pop.txt, 0, 0.6);
          c.fillStyle = st.pop.col;
          c.fillText(st.pop.txt, 0, 0);
          c.restore();
        }
        bwOverlay(c, H, ov);
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        c.restore();
      }
    },
  },
  _fn: { bowlRun, bowlSwipeOf },
  async act(a, t, g) {
    if (a === 'bowl-start') return this.start();
    if (a === 'bowl-again' && g) return this.start(g.n);
    if (a === 'bowl-menux') {
      document.querySelectorAll('.cpdim,.bwsheet').forEach(e => e.remove());
      return;
    }
    if (a === 'bowl-menu') {
      const v = $('#view');
      if (!v || v.querySelector('.bwsheet')) return;
      const o = other(me);
      v.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="bowl-menux"></div><div class="gp-sheet bwsheet"><h3>Bowling</h3><p class="sub">Drag the ball sideways to line it up, then swipe up to bowl. Curve your swipe for spin. You bowl a whole frame, then it is ${esc(nameOf(o))}’s turn.</p>
        ${G.bowl._sheet || ''}<button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(o))}</button>` : ''}<button class="btn ghost" data-act="bowl-menux">Close</button></div>`,
      );
      return;
    }
  },
};
