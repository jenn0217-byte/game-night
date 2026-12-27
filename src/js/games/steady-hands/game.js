/* STEADY HANDS */
/*
 * cartoon patient on a yellow board in a raised red frame. Each ailment sits in a cavity shaped like
 * the object, with a slot leading out. Grab the piece with the tweezers and slide it out along the
 * slot; the tweezer tip touching the metal rim buzzes. Indexes/names unchanged (saved games keep
 * working).
 */
const SGSH = {
  cone: 'M-6 -3C-6 -10.5 6 -10.5 6 -3L0 9.5Z',
  apple:
    'M0 -5C3 -8.5 9.5 -7 9.5 0C9.5 6 4.5 9.5 2 8.8C1 8.4 -1 8.4 -2 8.8C-4.5 9.5 -9.5 6 -9.5 0C-9.5 -7 -3 -8.5 0 -5Z',
  heart: 'M0 8.5C-12.5 0 -10.5 -9.5 -4.6 -8.4C-2 -7.9 -.6 -5.8 0 -4.2C.6 -5.8 2 -7.9 4.6 -8.4C10.5 -9.5 12.5 0 0 8.5Z',
  fly: 'M0 -6C-3 -10.5 -11.5 -11.5 -10.5 -4C-10 0 -4.5 .3 -1.2 -1C-5 1.2 -9.5 5 -6.5 8.3C-3.5 10.6 -1 5.5 0 2.2C1 5.5 3.5 10.6 6.5 8.3C9.5 5 5 1.2 1.2 -1C4.5 .3 10 0 10.5 -4C11.5 -11.5 3 -10.5 0 -6Z',
  rib: 'M-10 0C-6 -8.5 6 -8.5 10 0L7.6 2.6C4 -3.2 -4 -3.2 -7.6 2.6Z',
  bread:
    'M-9.5 1C-9.5 -6.5 -4.5 -7.5 0 -7.5C4.5 -7.5 9.5 -6.5 9.5 1L8.6 5.5C8.4 6.6 7.4 7 6.2 7L-6.2 7C-7.4 7 -8.4 6.6 -8.6 5.5Z',
  bone: 'M-6 -2.2L6 -2.2C7 -6.5 11.5 -5.5 10.5 -2.2C12.6 -1 12.6 2 10.5 2.6C11.5 6 7 6.6 6 2.2L-6 2.2C-7 6.6 -11.5 6 -10.5 2.6C-12.6 2 -12.6 -1 -10.5 -2.2C-11.5 -5.5 -7 -6.5 -6 -2.2Z',
  pencil: 'M-10.5 -2.8L6 -2.8L10.8 0L6 2.8L-10.5 2.8C-11.6 2.8 -11.6 -2.8 -10.5 -2.8Z',
  drop: 'M0 -9.5C3 -4.5 7.5 -.5 7.5 3C7.5 7.2 4 9.5 0 9.5C-4 9.5 -7.5 7.2 -7.5 3C-7.5 -.5 -3 -4.5 0 -9.5Z',
  horse:
    'M-6.5 9.5L-5.5 2.5C-7.8 .3 -8.6 -3 -6.6 -6.4L-4.4 -10L-3.2 -6.6C.2 -8.6 5.4 -7.6 8.6 -2.2C9.8 .2 8.6 2.4 6.4 2.2L3.2 1.4L1.6 4.6L2.6 9.5Z',
  wrench:
    'M-10 -1.9L3.6 -1.9C3.8 -5.6 7.2 -7.6 10.6 -6.4L7.4 -3.2L8.4 .2L11.6 1.2C11.6 4.6 8.2 6.6 5 5C4.3 4.4 3.8 3 3.6 1.9L-10 1.9C-11.6 1.9 -11.6 -1.9 -10 -1.9Z',
};
/* c=[x,y] cavity centre, sh shape, s scale, r rotation (deg), col piece colours, p = slot path (starts at the centre) */
const AIL = [
  {
    n: 'Brain Freeze',
    fee: 100,
    sh: 'cone',
    s: 0.52,
    r: -18,
    col: ['#FFB3CF', '#C98A4B'],
    p: [
      [62, 12],
      [70, 8.5],
      [78, 12],
    ],
  },
  {
    n: 'Adam’s Apple',
    fee: 100,
    sh: 'apple',
    s: 0.4,
    r: 0,
    col: ['#E3242B'],
    p: [
      [50, 41.5],
      [57, 44],
      [64, 41],
    ],
  },
  {
    n: 'Broken Heart',
    fee: 200,
    sh: 'heart',
    s: 0.68,
    r: 0,
    col: ['#E3242B'],
    p: [
      [39, 56],
      [31, 51.5],
      [23.5, 55],
    ],
  },
  {
    n: 'Butterflies',
    fee: 150,
    sh: 'fly',
    s: 0.62,
    r: 8,
    col: ['#B15CE0'],
    p: [
      [62, 61],
      [70.5, 57.5],
      [78, 61.5],
    ],
  },
  {
    n: 'Spare Ribs',
    fee: 200,
    sh: 'rib',
    s: 0.6,
    r: -10,
    col: ['#FFF6E4'],
    p: [
      [37, 74],
      [32, 80],
      [25.5, 82.5],
    ],
  },
  {
    n: 'Bread Basket',
    fee: 150,
    sh: 'bread',
    s: 0.58,
    r: 0,
    col: ['#E5A04A'],
    p: [
      [56, 78.5],
      [63, 83.5],
      [70.5, 80.5],
    ],
  },
  {
    n: 'Funny Bone',
    fee: 150,
    sh: 'bone',
    s: 0.52,
    r: -62,
    col: ['#FFF6E4'],
    p: [
      [18, 70],
      [11.5, 63.5],
      [5.5, 67.5],
    ],
  },
  {
    n: 'Writer’s Cramp',
    fee: 100,
    sh: 'pencil',
    s: 0.48,
    r: 52,
    col: ['#FFC93C'],
    p: [
      [86, 92],
      [92.5, 86],
      [96, 91.5],
    ],
  },
  {
    n: 'Water on the Knee',
    fee: 100,
    sh: 'drop',
    s: 0.52,
    r: 0,
    col: ['#3FA7FF'],
    p: [
      [38.5, 120],
      [31, 115.5],
      [23.5, 119.5],
    ],
  },
  {
    n: 'Charley Horse',
    fee: 200,
    sh: 'horse',
    s: 0.58,
    r: 0,
    col: ['#A0522D'],
    p: [
      [62, 110],
      [70.5, 106],
      [78, 110],
    ],
  },
  {
    n: 'Wrenched Ankle',
    fee: 200,
    sh: 'wrench',
    s: 0.5,
    r: -8,
    col: ['#9AA4AE'],
    p: [
      [67, 141],
      [76, 137.5],
      [84, 141.5],
    ],
  },
];
function segDist(px, py, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    L = dx * dx + dy * dy;
  let t = L ? ((px - a[0]) * dx + (py - a[1]) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t);
}
const ailDist = (A, x, y) => {
  let m = 1e9;
  for (let i = 0; i < A.p.length - 1; i++) m = Math.min(m, segDist(x, y, A.p[i], A.p[i + 1]));
  return m;
};
const drawCard = (left, special) =>
  special != null && left.includes(special) ? { i: special, special: 1 } : { i: left[rnd(left.length)], special: 0 };
const SGP = {};
const sgPath = k => SGP[k] || (SGP[k] = typeof Path2D !== 'undefined' ? new Path2D(SGSH[k]) : null);
let sgHC = null;
const sgHit = () => sgHC || (sgHC = document.createElement('canvas').getContext('2d'));
/* tweezer tip allowed: inside the object cavity (a bit inset) or inside the slot. tol = slot half-width in board units */
function sgInside(A, x, y, tol) {
  const c = A.p[0],
    a = (-A.r * Math.PI) / 180,
    dx = x - c[0],
    dy = y - c[1],
    lx = (dx * Math.cos(a) - dy * Math.sin(a)) / A.s,
    ly = (dx * Math.sin(a) + dy * Math.cos(a)) / A.s;
  const P = sgPath(A.sh),
    h = sgHit();
  if (P && h && h.isPointInPath(P, lx / 0.86, ly / 0.86)) return true;
  return ailDist(A, x, y) <= tol;
}
const SGV = { el: null, ctx: null, run: false, W: 0, H: 0, dpr: 1, cache: null, ck: '' };
const SGK = { top: 98, tray: 54 };
const sgLS = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch (e) {
    report(e);
  }
  return null;
};
let sgAC = null;
function sgSnd(kind) {
  try {
    if (GN_SND.muted) return;
  } catch (e) {
    report(e);
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    sgAC = sgAC || new AC();
    const t = sgAC.currentTime,
      g = sgAC.createGain();
    g.connect(sgAC.destination);
    if (kind === 'buzz') {
      [
        [196, 147],
        [147, 110],
      ].forEach(([f, f2]) => {
        const o = sgAC.createOscillator();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f2, t + 0.32);
        o.connect(g);
        o.start(t);
        o.stop(t + 0.42);
      });
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    } else {
      [880, 1320].forEach((f, i) => {
        const o = sgAC.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        o.connect(g);
        o.start(t + i * 0.09);
        o.stop(t + i * 0.09 + 0.25);
      });
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    }
  } catch (e) {
    report(e);
  }
}
function sgGeo() {
  const o = sgGeo0(),
    v = SGV.cam;
  return v && v.s > 1.001 ? { k: o.k * v.s, ox: o.ox * v.s + v.x, oy: o.oy * v.s + v.y } : o;
}
function sgCam(st, g, dt, tn) {
  const V = SGV,
    W = V.W,
    H = V.H,
    o = sgGeo0(),
    v = V.cam || (V.cam = { s: 1, x: 0, y: 0, q: 0, fx: 50, fy: 75 }),
    act = g.card && g.status === 'active' ? g.card.i : null,
    rp = st.rp,
    i = rp ? rp.i : act;
  if (st.drag) return;
  let on =
    i != null &&
    (rp
      ? tn - rp.t0 < rp.T
      : g.turn === me && st.piece && !st.done && !st.fly && !(st.buzz > 0) && tn - (st.newT || 0) > 650);
  if (on) {
    const P = AIL[i].p,
      xs = P.map(a => a[0]),
      ys = P.map(a => a[1]);
    v.fx = (Math.min(...xs) + Math.max(...xs)) / 2;
    v.fy = (Math.min(...ys) + Math.max(...ys)) / 2;
  }
  v.q += ((on ? 1 : 0) - v.q) * Math.min(1, dt * (on ? 6 : 9));
  if (Math.abs((on ? 1 : 0) - v.q) < 0.002) v.q = on ? 1 : 0;
  v.s = 1 + (W > 700 ? 0.4 : 0.62) * v.q;
  const bx = o.ox + v.fx * o.k,
    by = o.oy + v.fy * o.k,
    cy = SGK.top + (H - SGK.top - SGK.tray) * 0.52,
    e = v.q;
  v.x = Math.max(W - W * v.s, Math.min(0, bx + (W / 2 - bx) * e - bx * v.s));
  v.y = Math.max(H - H * v.s, Math.min(0, by + (cy - by) * e - by * v.s));
}
/* the one open slot (dark channel with a light rim), it slides open when the card is drawn */
function sgSlot(c, A, tol, q) {
  const P = A.p,
    go = (w, col) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(P[0][0], P[0][1]);
      let L = 0;
      const S = [];
      for (let j = 1; j < P.length; j++) {
        const d = Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]);
        S.push(d);
        L += d;
      }
      let r = L * q;
      for (let j = 1; j < P.length && r > 0; j++) {
        const f = Math.min(1, r / S[j - 1]);
        c.lineTo(P[j - 1][0] + (P[j][0] - P[j - 1][0]) * f, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * f);
        r -= S[j - 1];
      }
      c.stroke();
    };
  go(2 * tol + 3.6, '#B9708F');
  go(2 * tol + 2.6, '#FFF4F9');
  c.save();
  c.translate(P[0][0], P[0][1]);
  sgShape(c, A, 'rim');
  c.restore();
  go(2 * tol + 0.2, '#4A2350');
  go(2 * tol - 1.2, '#5E2F66');
  c.save();
  c.translate(P[0][0], P[0][1]);
  sgShape(c, A, 'hole');
  c.restore();
}
function sgPlaster(c, A, i, x9) {
  if (!x9 && A.s >= 0.56) sgPlaster(c, A, i + 1, 1);
  c.save();
  c.translate(A.p[0][0], A.p[0][1]);
  c.rotate(i % 2 ? 0.7 : -0.6);
  {
    const z = 1.15 * Math.max(1, A.s / 0.52);
    c.scale(z, z);
  }
  c.fillStyle = 'rgba(80,30,60,.22)';
  rrect(c, -7.4, -2.4, 15.4, 6.2, 3);
  c.fill();
  c.fillStyle = '#FFD3E4';
  rrect(c, -7.7, -3, 15.4, 6, 3);
  c.fill();
  c.strokeStyle = '#E58CB2';
  c.lineWidth = 0.4;
  c.stroke();
  c.fillStyle = '#FFF7FB';
  c.fillRect(-2.6, -3, 5.2, 6);
  c.fillStyle = '#F2559A';
  c.save();
  c.scale(0.17, 0.17);
  c.fill(sgPath('heart'));
  c.restore();
  c.restore();
}
/* the bear looks at the tweezers, blinks, squeezes its eyes when it hurts and smiles when a piece is out */
function sgFace(c, st, tip, tn) {
  const zap = st.buzz > 0 && tn - st.buzz < 650,
    joy = st.joy && tn - st.joy < 1500,
    F = '#E2A062',
    fur = x => {
      c.fillStyle = F;
      c.beginPath();
      c.ellipse(x, 19.5, 3.35, 4.15, 0, 0, 7);
      c.fill();
    };
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  [42, 58].forEach((x, n) => {
    const d = n ? -1 : 1;
    if (zap) {
      fur(x);
      c.strokeStyle = '#2A1420';
      c.lineWidth = 1.15;
      c.beginPath();
      c.moveTo(x - 2.4 * d, 17);
      c.lineTo(x + 2 * d, 19.6);
      c.lineTo(x - 2.4 * d, 22.2);
      c.stroke();
      return;
    }
    if (joy || tn % 3700 < 120) {
      fur(x);
      c.strokeStyle = '#2A1420';
      c.lineWidth = 1.05;
      c.beginPath();
      if (joy) c.arc(x, 21, 2.6, Math.PI * 1.12, Math.PI * 1.88);
      else c.arc(x, 18.4, 2.6, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
      return;
    }
    let dx = 0,
      dy = 0;
    if (tip) {
      dx = tip[0] - x;
      dy = tip[1] - 19.5;
      const l = Math.hypot(dx, dy) || 1;
      dx = (dx / l) * 0.75;
      dy = (dy / l) * 0.9;
    }
    c.fillStyle = '#1B1322';
    c.beginPath();
    c.ellipse(x, 19.5, 3, 3.85, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x - 0.95 + dx, 17.8 + dy, 1.25, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(x + 0.85 + dx * 0.7, 20.8 + dy * 0.7, 0.65, 0, 7);
    c.fill();
  });
  if (zap || joy) {
    c.fillStyle = '#FBEBD9';
    c.beginPath();
    c.ellipse(50, 29.2, 4.9, 1.9, 0, 0, 7);
    c.fill();
    c.fillStyle = '#7A2338';
    c.beginPath();
    if (zap) c.ellipse(50, 29.6, 2.6, 2.3, 0, 0, 7);
    else {
      c.arc(50, 28, 3.4, 0.05 * Math.PI, 0.95 * Math.PI);
      c.closePath();
    }
    c.fill();
    c.fillStyle = '#FF8FAE';
    c.beginPath();
    c.ellipse(50, 30.7, 1.5, 0.8, 0, 0, 7);
    c.fill();
  } else if (st.drag) {
    const s = st.near ? 1.25 : 0.85;
    c.fillStyle = '#7CCBF5';
    c.beginPath();
    c.moveTo(66, 9 - 3 * s);
    c.quadraticCurveTo(66 + 2.4 * s, 9 + 0.6 * s, 66, 9 + 1.6 * s);
    c.quadraticCurveTo(66 - 2.4 * s, 9 + 0.6 * s, 66, 9 - 3 * s);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath();
    c.arc(65.5, 9.2, 0.45 * s, 0, 7);
    c.fill();
  }
  c.restore();
}
/* the other player's turn just played: show their hands at work before mine starts */
function sgReplay(st, g) {
  const L = g.log || [],
    l = L[0];
  if (!l) {
    st.logN = 0;
    return;
  }
  const id = L.length + l.t + (g.left || []).length;
  if (st.logId === undefined || st.logId === id) {
    st.logId = id;
    return;
  }
  st.logId = id;
  if (l.by === me) return;
  const ok = /removed/.test(l.t),
    i = AIL.findIndex(A => l.t.includes(A.n));
  if (i < 0) return;
  st.rp = { i, ok, t0: performance.now(), T: 1500, by: l.by };
}
function sgAt(P, q) {
  const S = P.slice(1).map((a, j) => Math.hypot(a[0] - P[j][0], a[1] - P[j][1])),
    L = S.reduce((a, b) => a + b, 0);
  let r = L * q;
  for (let j = 0; j < S.length; j++) {
    if (r <= S[j] || j === S.length - 1) {
      const f = Math.min(1, r / S[j]);
      return [P[j][0] + (P[j + 1][0] - P[j][0]) * f, P[j][1] + (P[j + 1][1] - P[j][1]) * f];
    }
    r -= S[j];
  }
  return P[0];
}
function sgGeo0() {
  const W = SGV.W,
    H = SGV.H,
    avail = H - SGK.top - SGK.tray - 6,
    k = Math.min((W - 10) / 114, avail / 164);
  return { k, ox: (W - 100 * k) / 2, oy: SGK.top + 7 * k + (avail - 164 * k) / 2 };
}
/* object piece (illustrated) or cavity, drawn in board units around its own centre */
function sgShape(c, A, mode, sc) {
  const P = sgPath(A.sh);
  if (!P) return;
  c.save();
  c.rotate((A.r * Math.PI) / 180);
  c.scale(A.s * (sc || 1), A.s * (sc || 1));
  const lw = 1 / A.s / (sc || 1);
  if (mode === 'rim') {
    c.lineJoin = 'round';
    c.strokeStyle = '#D988AE';
    c.lineWidth = 3.1 * lw;
    c.stroke(P);
    c.strokeStyle = '#FFF4F9';
    c.lineWidth = 2.1 * lw;
    c.stroke(P);
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 0.7 * lw;
    c.save();
    c.translate(-0.35 / A.s, -0.35 / A.s);
    c.stroke(P);
    c.restore();
  } else if (mode === 'hole') {
    const g = c.createRadialGradient(-3, -4, 1, 0, 0, 12);
    g.addColorStop(0, '#6A3A72');
    g.addColorStop(1, '#45204C');
    c.fillStyle = g;
    c.fill(P);
    c.save();
    c.clip(P);
    c.strokeStyle = 'rgba(0,0,0,.55)';
    c.lineWidth = 2.4 * lw;
    c.translate(0.6 / A.s, 0.8 / A.s);
    c.stroke(P);
    c.restore();
  } else {
    const col = A.col[0];
    c.fillStyle = col;
    c.fill(P);
    c.save();
    c.clip(P);
    const hg = c.createLinearGradient(-8, -9, 6, 9);
    hg.addColorStop(0, 'rgba(255,255,255,.55)');
    hg.addColorStop(0.45, 'rgba(255,255,255,0)');
    hg.addColorStop(1, 'rgba(0,0,0,.22)');
    c.fillStyle = hg;
    c.fillRect(-14, -14, 28, 28);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (A.sh === 'cone') {
      c.fillStyle = A.col[1];
      c.beginPath();
      c.moveTo(-6.5, -2.6);
      c.lineTo(6.5, -2.6);
      c.lineTo(0, 10);
      c.fill();
      c.strokeStyle = 'rgba(120,70,20,.6)';
      c.lineWidth = 0.6;
      for (let i = -6; i < 8; i += 3) {
        c.beginPath();
        c.moveTo(i, -3);
        c.lineTo(i + 5, 6);
        c.stroke();
        c.beginPath();
        c.moveTo(-i, -3);
        c.lineTo(-i - 5, 6);
        c.stroke();
      }
      c.fillStyle = '#FF5A8A';
      [
        [-2, -7],
        [2.5, -5],
        [-3.5, -4.5],
      ].forEach(([x, y]) => {
        c.beginPath();
        c.arc(x, y, 0.7, 0, 7);
        c.fill();
      });
    }
    if (A.sh === 'heart') {
      c.strokeStyle = '#5A0C10';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(0, -4.2);
      c.lineTo(-1.6, -1);
      c.lineTo(1.4, 1.6);
      c.lineTo(-0.8, 4.2);
      c.lineTo(0.4, 8);
      c.stroke();
    }
    if (A.sh === 'apple') {
      c.fillStyle = 'rgba(255,255,255,.6)';
      c.beginPath();
      c.ellipse(-4, -2, 1.6, 2.8, -0.4, 0, 7);
      c.fill();
    }
    if (A.sh === 'fly') {
      c.fillStyle = '#FFD93D';
      [
        [-6, -5],
        [6, -5],
        [-4.5, 5],
        [4.5, 5],
      ].forEach(([x, y]) => {
        c.beginPath();
        c.arc(x, y, 1.5, 0, 7);
        c.fill();
      });
      c.fillStyle = '#3A1D4A';
      c.beginPath();
      c.ellipse(0, 0, 1.2, 6, 0, 0, 7);
      c.fill();
    }
    if (A.sh === 'rib' || A.sh === 'bone') {
      c.strokeStyle = 'rgba(150,120,80,.45)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-6, 1);
      c.lineTo(6, 1);
      c.stroke();
    }
    if (A.sh === 'bread') {
      c.strokeStyle = 'rgba(120,60,10,.6)';
      c.lineWidth = 0.9;
      [-4, 0, 4].forEach(x => {
        c.beginPath();
        c.moveTo(x - 1.5, -6);
        c.lineTo(x + 1.5, -2.5);
        c.stroke();
      });
    }
    if (A.sh === 'pencil') {
      c.fillStyle = '#F2D2A6';
      c.beginPath();
      c.moveTo(6, -2.8);
      c.lineTo(10.8, 0);
      c.lineTo(6, 2.8);
      c.fill();
      c.fillStyle = '#333';
      c.beginPath();
      c.moveTo(9.2, -0.9);
      c.lineTo(10.8, 0);
      c.lineTo(9.2, 0.9);
      c.fill();
      c.fillStyle = '#FF7FA8';
      c.fillRect(-11.5, -3, 2.6, 6);
      c.fillStyle = '#BFC5CC';
      c.fillRect(-9, -3, 1.6, 6);
    }
    if (A.sh === 'drop') {
      c.fillStyle = 'rgba(255,255,255,.7)';
      c.beginPath();
      c.ellipse(-2.6, 2, 1.2, 2.6, 0.3, 0, 7);
      c.fill();
    }
    if (A.sh === 'horse') {
      c.fillStyle = '#4A2511';
      c.beginPath();
      c.moveTo(-4.4, -10);
      c.lineTo(-1, -7);
      c.lineTo(-6, -1);
      c.lineTo(-6.5, 6);
      c.lineTo(-7.8, 1);
      c.closePath();
      c.fill();
      c.fillStyle = '#111';
      c.beginPath();
      c.arc(1.8, -4.2, 0.9, 0, 7);
      c.fill();
    }
    if (A.sh === 'wrench') {
      c.fillStyle = 'rgba(255,255,255,.45)';
      c.fillRect(-9, -1.6, 12, 1);
    }
    c.restore();
    c.strokeStyle = A.ol || 'rgba(255,255,255,.9)';
    c.lineWidth = 0.8 * lw;
    c.stroke(P);
  }
  c.restore();
}
/* the patient is a modelled teddy bear; the old drawing is used until (or if) the picture can't load */
let sgBear = null,
  sgBear0 = 0;
const SGBEAR = () => {
  const u = (window.GNART || {}).op_bear;
  if (!u || sgBear0) return null;
  if (!sgBear) {
    const rd = () => {
      SGV.ck = '';
      try {
        ui.g.sg.dirty = 3;
      } catch (e) {
        report(e);
      }
    };
    sgBear = new Image();
    sgBear.onload = rd;
    sgBear.onerror = () => {
      sgBear0 = 1;
      rd();
    };
    sgBear.src = u;
  }
  return sgBear;
};
function sgPatient(c) {
  const B = SGBEAR();
  if (!B) {
    sgPatient0(c);
    return;
  }
  if (!B.complete || !B.naturalWidth) return;
  c.save();
  c.shadowColor = 'rgba(70,30,90,.38)';
  c.shadowBlur = 9 * SGV.dpr;
  c.shadowOffsetY = 4 * SGV.dpr;
  c.drawImage(B, 0, 0, 100, 150);
  c.restore();
}
function sgPatient0(c) {
  const O = '#3A1E10',
    SK = '#FFCFA6',
    SKD = '#F0AE82';
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const fs = (fill, lw) => {
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = O;
    c.lineWidth = lw || 1.1;
    c.stroke();
  };
  /* arms */
  [
    [1, 28, 46, 14, 95],
    [-1, 72, 46, 86, 95],
  ].forEach(([d, sx, sy, hx, hy]) => {
    c.beginPath();
    c.moveTo(sx, sy - 1);
    c.quadraticCurveTo(sx - d * 12, sy + 18, hx - d * 2, hy - 8);
    c.lineTo(hx + d * 8, hy - 8);
    c.quadraticCurveTo(sx - d * 2, sy + 22, sx + d * 7, sy + 6);
    c.closePath();
    fs(SK);
    c.beginPath();
    c.ellipse(hx + d * 2, hy - 3, 5.6, 6.4, 0, 0, 7);
    fs(SK);
    c.strokeStyle = O;
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(hx - d * 1, hy + 0.5);
    c.lineTo(hx - d * 1.6, hy + 3);
    c.moveTo(hx + d * 2, hy + 1.2);
    c.lineTo(hx + d * 2, hy + 3.4);
    c.moveTo(hx + d * 4.6, hy + 0.5);
    c.lineTo(hx + d * 5, hy + 2.8);
    c.stroke();
  });
  /* legs + feet */
  [
    [1, 31, 46],
    [-1, 54, 69],
  ].forEach(([d, x0, x1]) => {
    c.beginPath();
    c.moveTo(x0, 98);
    c.lineTo(x1, 98);
    c.quadraticCurveTo(x1 + d * 0, 120, x1 - d * 1 - (d > 0 ? 2 : -2) * 0, 138);
    c.lineTo(x0 + (d > 0 ? 1 : -1), 138);
    c.quadraticCurveTo(x0 - 1 * d, 118, x0, 98);
    c.closePath();
    fs(SK);
    c.beginPath();
    c.moveTo(x0 + (d > 0 ? 0.5 : 16), 120);
    c.quadraticCurveTo((x0 + x1) / 2, 123, x0 + (d > 0 ? 13 : 2.5), 120);
    c.strokeStyle = SKD;
    c.lineWidth = 0.8;
    c.stroke();
  });
  c.beginPath();
  c.moveTo(32, 136);
  c.quadraticCurveTo(18, 137, 17, 143);
  c.quadraticCurveTo(19, 148, 30, 147.5);
  c.lineTo(46, 147);
  c.quadraticCurveTo(48, 141, 46, 136);
  c.closePath();
  fs(SK);
  c.strokeStyle = O;
  c.lineWidth = 0.6;
  [21, 24.5, 28].forEach(x => {
    c.beginPath();
    c.moveTo(x, 143.5);
    c.lineTo(x, 147.2);
    c.stroke();
  });
  c.beginPath();
  c.moveTo(54, 135);
  c.lineTo(68, 135);
  c.quadraticCurveTo(84, 136, 84, 142);
  c.quadraticCurveTo(83, 148, 70, 148);
  c.lineTo(54, 147.5);
  c.quadraticCurveTo(52, 141, 54, 135);
  c.closePath();
  fs('#FFFFFF');
  c.strokeStyle = '#C9D3DB';
  c.lineWidth = 0.6;
  [57, 61, 65, 69].forEach(x => {
    c.beginPath();
    c.moveTo(x, 135.4);
    c.lineTo(x + 1.5, 147.4);
    c.stroke();
  });
  c.beginPath();
  c.moveTo(54, 141);
  c.lineTo(82, 142);
  c.stroke();
  /* torso */
  c.beginPath();
  c.moveTo(29, 45);
  c.quadraticCurveTo(50, 39, 71, 45);
  c.quadraticCurveTo(76, 52, 74, 62);
  c.quadraticCurveTo(80, 78, 73, 94);
  c.lineTo(27, 94);
  c.quadraticCurveTo(20, 78, 26, 62);
  c.quadraticCurveTo(24, 52, 29, 45);
  c.closePath();
  fs(SK);
  c.strokeStyle = SKD;
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(34, 62);
  c.quadraticCurveTo(40, 65, 46, 62);
  c.moveTo(54, 62);
  c.quadraticCurveTo(60, 65, 66, 62);
  c.stroke();
  c.fillStyle = '#E89A8A';
  [
    [41, 61.5],
    [59, 61.5],
  ].forEach(([x, y]) => {
    c.beginPath();
    c.arc(x, y, 1.1, 0, 7);
    c.fill();
  });
  c.strokeStyle = O;
  c.lineWidth = 0.7;
  c.beginPath();
  c.arc(50, 77, 1.2, 0, 7);
  c.stroke();
  /* heart boxers */
  c.save();
  c.beginPath();
  c.moveTo(25.5, 86);
  c.lineTo(74.5, 86);
  c.quadraticCurveTo(76, 96, 73, 104);
  c.lineTo(54, 105);
  c.lineTo(50, 99);
  c.lineTo(46, 105);
  c.lineTo(27, 104);
  c.quadraticCurveTo(24, 96, 25.5, 86);
  c.closePath();
  c.fillStyle = '#FFB8D2';
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = '#E3242B';
  for (let y = 89; y < 106; y += 5)
    for (let x = 25 + ((y / 5) % 2) * 3; x < 76; x += 6.5) {
      c.save();
      c.translate(x, y);
      c.scale(0.17, 0.17);
      c.fill(sgPath('heart'));
      c.restore();
    }
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.fillRect(24, 86, 54, 3.2);
  c.restore();
  c.strokeStyle = O;
  c.lineWidth = 1.1;
  c.stroke();
  c.restore();
  c.strokeStyle = O;
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(25.8, 89.2);
  c.lineTo(74.2, 89.2);
  c.stroke();
  /* neck + head */
  c.beginPath();
  c.moveTo(45, 36);
  c.lineTo(55, 36);
  c.lineTo(56, 46);
  c.quadraticCurveTo(50, 48, 44, 46);
  c.closePath();
  fs(SK);
  [
    [33.5, 26],
    [66.5, 26],
  ].forEach(([x, y]) => {
    c.beginPath();
    c.ellipse(x, y, 4, 5.4, 0, 0, 7);
    fs(SK);
    c.strokeStyle = SKD;
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(x, y, 2, -0.5 * Math.PI, 0.5 * Math.PI, x < 50);
    c.stroke();
  });
  c.beginPath();
  c.ellipse(50, 25, 16, 15.5, 0, 0, 7);
  fs(SK, 1.2);
  /* messy hair */
  c.beginPath();
  c.moveTo(34.5, 25);
  c.quadraticCurveTo(33, 13, 40, 9);
  c.lineTo(38, 5);
  c.lineTo(43.5, 7.5);
  c.lineTo(44, 2.5);
  c.lineTo(49, 6.5);
  c.lineTo(52, 1.5);
  c.lineTo(55, 6.5);
  c.lineTo(60, 3);
  c.lineTo(60, 8);
  c.lineTo(66, 6.5);
  c.lineTo(63, 11);
  c.quadraticCurveTo(67, 16, 65.5, 24);
  c.quadraticCurveTo(62, 16, 56, 15);
  c.lineTo(54, 18);
  c.lineTo(51, 14.5);
  c.lineTo(47, 18.5);
  c.lineTo(45, 14.5);
  c.quadraticCurveTo(38, 16, 34.5, 25);
  c.closePath();
  c.fillStyle = '#6B3A1E';
  c.fill();
  c.strokeStyle = O;
  c.lineWidth = 1;
  c.stroke();
  c.strokeStyle = '#8C5530';
  c.lineWidth = 0.6;
  [
    [40, 13, 44, 8],
    [49, 10, 52, 4],
    [57, 10, 59, 5],
  ].forEach(([a, b, d, e]) => {
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(d, e);
    c.stroke();
  });
  /* face */
  c.strokeStyle = O;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(40, 18.5);
  c.quadraticCurveTo(43, 16.5, 46, 18);
  c.moveTo(54, 18);
  c.quadraticCurveTo(57, 16.5, 60, 18.5);
  c.stroke();
  [
    [43.5, 22.5],
    [56.5, 22.5],
  ].forEach(([x, y]) => {
    c.beginPath();
    c.ellipse(x, y, 3, 3.6, 0, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    c.strokeStyle = O;
    c.lineWidth = 0.8;
    c.stroke();
    c.fillStyle = '#2A6FB0';
    c.beginPath();
    c.arc(x + 0.4, y + 0.6, 1.6, 0, 7);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.arc(x + 0.4, y + 0.6, 0.8, 0, 7);
    c.fill();
  });
  c.beginPath();
  c.moveTo(43, 33.5);
  c.quadraticCurveTo(50, 39, 57, 33.5);
  c.quadraticCurveTo(50, 35, 43, 33.5);
  c.closePath();
  c.fillStyle = '#8A1E22';
  c.fill();
  c.strokeStyle = O;
  c.lineWidth = 0.9;
  c.stroke();
  c.fillStyle = '#fff';
  c.fillRect(46.5, 33.8, 3, 1.3);
  c.fillRect(50.5, 33.8, 3, 1.3);
  c.fillStyle = 'rgba(255,120,120,.35)';
  [
    [39, 30],
    [61, 30],
  ].forEach(([x, y]) => {
    c.beginPath();
    c.ellipse(x, y, 3, 1.8, 0, 0, 7);
    c.fill();
  });
}
/* the static board: frame, yellow card, printing, patient, cavities with metal rims and slots. Cached per size. */
function sgBoard(W, H, dpr) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const c = cv.getContext('2d');
  if (!c) return cv;
  const { k, ox, oy } = sgGeo0();
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  /* room: cyan tiles behind */
  c.fillStyle = '#CFF1F1';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,.7)';
  c.lineWidth = 1.5;
  const t = Math.max(26, W / 9);
  for (let x = (W % t) / 2; x < W; x += t) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, H);
    c.stroke();
  }
  for (let y = 0; y < H; y += t) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  const sh = c.createLinearGradient(0, H - SGK.tray - 30, 0, H);
  sh.addColorStop(0, 'rgba(0,80,100,0)');
  sh.addColorStop(1, 'rgba(0,80,100,.18)');
  c.fillStyle = sh;
  c.fillRect(0, 0, W, H);
  c.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  /* drop shadow + raised red frame */
  c.fillStyle = 'rgba(20,40,60,.30)';
  rrect(c, -6, -4, 114, 164, 7);
  c.fill();
  let g = c.createLinearGradient(0, -7, 0, 157);
  g.addColorStop(0, '#FF86B6');
  g.addColorStop(1, '#EE4B8F');
  c.fillStyle = g;
  rrect(c, -7, -7, 114, 164, 6);
  c.fill();
  c.fillStyle = '#C9306F';
  rrect(c, -7, 154, 114, 3, 2);
  c.fill();
  c.strokeStyle = 'rgba(255,235,244,.85)';
  c.lineWidth = 0.8;
  rrect(c, -6.4, -6.4, 112.8, 162.8, 5.5);
  c.stroke();
  c.fillStyle = '#D43D7D';
  rrect(c, -1.3, -1.3, 102.6, 152.6, 2.5);
  c.fill();
  /* yellow card */
  g = c.createLinearGradient(0, 0, 100, 150);
  g.addColorStop(0, '#F1E9FF');
  g.addColorStop(1, '#D9CBF7');
  c.fillStyle = g;
  c.fillRect(0, 0, 100, 150);
  c.fillStyle = 'rgba(80,40,120,.16)';
  c.fillRect(0, 0, 100, 1.4);
  c.fillRect(0, 0, 1.4, 150);
  c.fillStyle = 'rgba(255,255,255,.5)';
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 9; x++) {
      const X = 6 + x * 12 + (y % 2) * 6 - 3,
        Y = 6 + y * 12;
      c.fillRect(X - 1.5, Y - 0.45, 3, 0.9);
      c.fillRect(X - 0.45, Y - 1.5, 0.9, 3);
    }
  /* wire hole top-left */
  c.fillStyle = '#4A050A';
  c.beginPath();
  c.arc(103.5, -3.5, 1.8, 0, 7);
  c.fill();
  c.fillStyle = '#222';
  c.beginPath();
  c.arc(103.5, -3.5, 1.1, 0, 7);
  c.fill();
  /* printed zaps near the head */
  c.strokeStyle = '#F2559A';
  c.lineWidth = 1;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  [
    [13, 12],
    [17, 20],
    [80, 27],
  ].forEach(([x, y]) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 3, y - 1.5);
    c.lineTo(x + 2, y + 1);
    c.lineTo(x + 5.5, y - 0.5);
    c.stroke();
  });
  sgPatient(c);
  /* printed logo */
  c.save();
  c.translate(4, 145);
  c.rotate(-0.06);
  c.lineJoin = 'round';
  c.strokeStyle = '#fff';
  c.lineWidth = 1.8;
  try {
    c.font = mgFont(6, 900);
  } catch (_) {
    c.font = '900 6px Fredoka,sans-serif';
  }
  c.strokeText('Operation', 0, -0.4);
  c.fillStyle = '#E63E86';
  c.fillText('Operation', 0, -0.4);
  c.restore();
  const tol = sgTol(k);
  AIL.forEach(A => {
    c.save();
    c.translate(A.p[0][0], A.p[0][1]);
    sgShape(c, A, 'rim');
    c.restore();
  });
  AIL.forEach(A => {
    c.save();
    c.translate(A.p[0][0], A.p[0][1]);
    sgShape(c, A, 'hole');
    c.restore();
  });
  return cv;
}
/* slot half-width in screen px (calibrated in work/surgeon/uxfix.md: ~80% clean for careful drags) */
const SG = { tolPx: 5.4 };
const sgTol = k => Math.max(1.4, SG.tolPx / k);
function sgTweezers(c, x, y, ang, grip) {
  /* board units; tip at x,y; prongs run toward ang */ c.save();
  c.translate(x, y);
  c.rotate(ang);
  const sp = grip ? 0.35 : 1.3;
  c.fillStyle = 'rgba(0,0,0,.18)';
  c.beginPath();
  c.moveTo(1.5, 2.2);
  c.lineTo(26, 4.6);
  c.lineTo(26, 7);
  c.closePath();
  c.fill();
  [[-1], [1]].forEach(([s]) => {
    const g = c.createLinearGradient(0, s * sp, 0, s * (sp + 2.4));
    g.addColorStop(0, '#F4F7FA');
    g.addColorStop(1, '#8C96A0');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, s * sp * 0.25);
    c.lineTo(24, s * 2.1);
    c.lineTo(24, s * 3.4);
    c.lineTo(0.4, s * (sp * 0.25 + 0.7));
    c.closePath();
    c.fill();
    c.strokeStyle = '#5E6670';
    c.lineWidth = 0.3;
    c.stroke();
  });
  const hg = c.createLinearGradient(0, -3, 0, 3);
  hg.addColorStop(0, '#FF9CC4');
  hg.addColorStop(0.45, '#F2559A');
  hg.addColorStop(1, '#C02F6E');
  c.fillStyle = hg;
  rrect(c, 22, -3.6, 12, 7.2, 3.4);
  c.fill();
  c.strokeStyle = '#A32560';
  c.lineWidth = 0.35;
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.45)';
  rrect(c, 23.5, -2.8, 9, 1.3, 0.6);
  c.fill();
  c.restore();
}
function sgState(g) {
  let st = ui.g.sg;
  if (!st || st.id !== g.id)
    st = ui.g.sg = {
      id: g.id,
      key: null,
      piece: null,
      drag: null,
      buzz: 0,
      fly: null,
      done: false,
      lt: 0,
      back: null,
      sentT: 0,
      dirty: 3,
    };
  return st;
}
function sgSync(st, g) {
  const key = g.card ? g.card.i + '-' + g.turn + '-' + g.left.length : '';
  if (key !== st.key) {
    st.key = key;
    st.piece = g.card ? [...AIL[g.card.i].p[0]] : null;
    st.done = false;
    st.drag = null;
    st.back = null;
    st.buzz = 0;
    st.newT = performance.now();
    sgReplay(st, g);
  } else sgReplay(st, g);
  st.dirty = 3;
}
function sgFrame(st, g) {
  const V = SGV,
    c = V.ctx,
    W = V.W,
    H = V.H,
    dpr = V.dpr,
    tn = performance.now();
  if (!c || !W) return;
  const dt = Math.min(0.05, (tn - (st.lt || tn)) / 1000);
  st.lt = tn;
  sgCam(st, g, dt, tn);
  const bz = st.buzz > 0 ? tn - st.buzz : -1;
  if (bz > 700) {
    st.buzz = 0;
  }
  const { k, ox, oy } = sgGeo();
  /* a piece sliding back to its cavity (after a buzz, or a drag that let go early): 300ms ease-out */
  if (st.back) {
    const b = st.back,
      q = Math.min(1, (tn - b.t0) / 300),
      e = 1 - Math.pow(1 - q, 3);
    st.piece = [b.x0 + (b.x1 - b.x0) * e, b.y0 + (b.y1 - b.y0) * e];
    if (q >= 1) {
      st.piece = [b.x1, b.y1];
      st.back = null;
      if (b.cb) b.cb();
    }
  }
  const ck = W + 'x' + H + 'x' + dpr + 'x' + SG.tolPx;
  if (V.ck !== ck) {
    V.cache = sgBoard(W, H, Math.min(3, dpr * 1.5));
    V.ck = ck;
  }
  const v9 = V.cam;
  c.setTransform(dpr * v9.s, 0, 0, dpr * v9.s, dpr * v9.x, dpr * v9.y);
  c.drawImage(V.cache, 0, 0, W, H);
  c.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  const left = g.left || [],
    act = g.card && g.status === 'active' ? g.card.i : null,
    mine = g.status === 'active' && g.turn === me;
  /* nose: lights up red on a buzz */
  const nb = bz >= 0 && bz < 700;
  const BR = !!SGBEAR(),
    NY = BR ? 24 : 28.5;
  if (nb) {
    const rg = c.createRadialGradient(50, NY, 1, 50, NY, 16);
    rg.addColorStop(0, 'rgba(255,40,40,.75)');
    rg.addColorStop(1, 'rgba(255,40,40,0)');
    c.fillStyle = rg;
    c.beginPath();
    c.arc(50, NY, 16, 0, 7);
    c.fill();
  }
  if (!BR || nb) {
    const ng = c.createRadialGradient(48.6, NY - 1.5, 0.5, 50, NY, 5);
    ng.addColorStop(0, nb ? '#FFE0E0' : '#FF8A8E');
    ng.addColorStop(0.35, nb ? '#FF3030' : '#E3242B');
    ng.addColorStop(1, nb ? '#C00000' : '#9E1015');
    c.fillStyle = ng;
    c.beginPath();
    c.ellipse(50, NY, BR ? 3.7 : 4.6, BR ? 2.7 : 4.6, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#3A1E10';
    c.lineWidth = 0.9;
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath();
    c.ellipse(48.4, NY - 1.2, 1.4, 1, -0.5, 0, 7);
    c.fill();
  }
  /* pieces sitting in their cavities */
  const T9 = sgTol(sgGeo0().k),
    rp = st.rp,
    rq = rp ? tn - rp.t0 : 0;
  let rt = null;
  AIL.forEach((A, i) => {
    if (!left.includes(i) && !(rp && rp.i === i) && !(st.fly && st.fly.i === i)) sgPlaster(c, A, i);
  });
  if (rp) {
    sgSlot(c, AIL[rp.i], T9, Math.min(1, rq / 350));
  } else if (act != null && (mine || st.fly))
    sgSlot(c, AIL[act], T9, st.fly ? 1 : Math.max(0.02, Math.min(1, (tn - (st.newT || 0) - 300) / 420)));
  AIL.forEach((A, i) => {
    if (rp && i === rp.i) return;
    if (!left.includes(i)) return;
    if (i === act && st.piece && (st.drag || st.fly || st.done)) return;
    c.save();
    c.translate(A.p[0][0], A.p[0][1]);
    sgShape(c, A, 'piece', 0.86);
    c.restore();
    if (i === act && g.status === 'active' && !rp) {
      const pr = st.drag || st.back || bz >= 0 ? 1 : (Math.sin(tn / 300) + 1) / 2;
      c.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * pr})`;
      c.lineWidth = 0.9;
      c.beginPath();
      c.arc(A.p[0][0], A.p[0][1], A.s * 12 + 1 + pr * 1.2, 0, 7);
      c.stroke();
      const e = A.p[A.p.length - 1];
      c.fillStyle = `rgba(52,199,89,${0.55 + 0.4 * pr})`;
      c.beginPath();
      c.arc(e[0], e[1], 1.3, 0, 7);
      c.fill();
    }
  });
  /* the active piece in the tweezers */
  let tip = null;
  if (rp) {
    const A = AIL[rp.i],
      q0 = Math.max(0, Math.min(1, (rq - 520) / (rp.T - 560))),
      q = q0 * q0 * (3 - 2 * q0) * (rp.ok ? 1 : 0.62),
      p = sgAt(A.p, q);
    p[0] += Math.sin(rq / 70) * 0.35;
    p[1] += Math.cos(rq / 90) * 0.35;
    rt = p;
    c.save();
    c.translate(p[0] - 0.4, p[1] - 0.8);
    sgShape(c, A, 'piece', 0.86);
    c.restore();
    if (rq >= rp.T) {
      st.rp = null;
      st.newT = tn;
      if (rp.ok) {
        st.joy = tn;
        const e = sgGeo();
        st.fly = { i: rp.i, t0: tn, x0: p[0], y0: p[1], sx: p[0] * e.k + e.ox, sy: p[1] * e.k + e.oy, cb() {} };
        sgSnd('ok');
      } else {
        st.buzz = tn;
        sgSnd('buzz');
      }
    }
  }
  if (rt) tip = rt;
  else if (act != null && st.piece && !st.fly && (st.drag || st.back || bz >= 0)) {
    const A = AIL[act];
    tip = st.piece;
    c.save();
    c.translate(tip[0] + 0.8, tip[1] + 1.6);
    c.globalAlpha = 0.25;
    c.scale(1, 1);
    sgShape(c, { ...A, col: ['#000'] }, 'piece', 0.86);
    c.restore();
    c.save();
    c.translate(tip[0] - 0.4, tip[1] - 0.8);
    sgShape(c, A, 'piece', 0.86);
    c.restore();
    if (st.drag && st.near) {
      const pulse = 0.55 + 0.45 * Math.sin(tn / 90);
      c.save();
      c.globalAlpha = 0.55 * pulse;
      const gr = c.createRadialGradient(tip[0], tip[1], 1, tip[0], tip[1], 9);
      gr.addColorStop(0, 'rgba(255,60,40,.0)');
      gr.addColorStop(0.55, 'rgba(255,60,40,.55)');
      gr.addColorStop(1, 'rgba(255,60,40,0)');
      c.fillStyle = gr;
      c.beginPath();
      c.arc(tip[0], tip[1], 9, 0, 7);
      c.fill();
      c.restore();
    }
  }
  if (st.fly) {
    const f = st.fly,
      q = Math.min(1, (tn - f.t0) / 450),
      e = 1 - Math.pow(1 - q, 3),
      sx = f.sx + (W / 2 - f.sx) * e,
      sy = f.sy + (H - SGK.tray / 2 - f.sy) * e - Math.sin(q * Math.PI) * 70,
      x = (sx - ox) / k,
      y = (sy - oy) / k;
    c.save();
    c.translate(x, y);
    sgShape(c, AIL[f.i], 'piece', 0.86 * (1 + Math.sin(q * Math.PI) * 0.5) * (1 - 0.25 * e));
    c.restore();
    tip = [x, y];
    if (q >= 1) {
      const cb = f.cb;
      st.fly = null;
      cb && cb();
    }
  }
  sgFace(c, st, tip || (mine && act != null ? AIL[act].p[0] : null), tn);
  /* wire + tweezers */
  const rest = [104, 118],
    tp = tip || (mine && act != null && !rp ? [AIL[act].p[0][0] + 7, AIL[act].p[0][1] - 7] : rest),
    ang = -0.7 - (tp[0] > 70 ? 0 : 0.15);
  const hx = tp[0] + Math.cos(ang) * 34,
    hy = tp[1] + Math.sin(ang) * 34;
  c.strokeStyle = '#E8488A';
  c.lineWidth = 1.1;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(103.5, -3.5);
  c.bezierCurveTo(116, -14, Math.max(hx, 40) + 30, hy - 28, hx, hy);
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)';
  c.lineWidth = 0.3;
  c.stroke();
  sgTweezers(c, tp[0], tp[1], ang, !!tip);
  /* first-time hint: a finger traces the slot until this phone has removed a piece */
  if (
    mine &&
    act != null &&
    !rp &&
    !st.drag &&
    !st.done &&
    !st.fly &&
    tn - (st.newT || 0) > 900 &&
    sgLS('gn2-sg-ok') !== '1'
  ) {
    const P = AIL[act].p,
      q = (tn / 1600) % 1,
      segs = P.length - 1,
      u = Math.min(0.999, q * 1.15) * segs,
      j = Math.floor(u),
      f = u - j,
      fx = P[j][0] + (P[j + 1][0] - P[j][0]) * f,
      fy = P[j][1] + (P[j + 1][1] - P[j][1]) * f;
    c.globalAlpha = q < 0.1 ? q / 0.1 : q > 0.85 ? (1 - q) / 0.15 : 1;
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.strokeStyle = 'rgba(20,30,40,.85)';
    c.lineWidth = 2.2 / k;
    c.beginPath();
    c.arc(fx, fy, 11 / k, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(20,30,40,.85)';
    c.beginPath();
    c.arc(fx, fy, 4 / k, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  }
  /*
   * loupe: while dragging, a 2.2x view of the tip floats above the finger so the finger never hides
   * the slot.
   *     Drawn from the cached board plus the piece and tweezers again (no read-back of the live
   *     canvas, which stalls on phones).
   */
  if (st.drag && st.piece && act != null) {
    const px = ox + st.piece[0] * k,
      py = oy + st.piece[1] * k,
      R = 40,
      Z = 1.5;
    let lx = px,
      ly = py - R - 44;
    if (ly < R + 4) {
      ly = py + R + 44;
    }
    lx = Math.max(R + 4, Math.min(W - R - 4, lx));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.save();
    c.beginPath();
    c.arc(lx, ly, R, 0, 7);
    c.clip();
    const cd = V.cache.width / W,
      sw = (2 * R) / Z / v9.s,
      qx = (px - v9.x) / v9.s,
      qy = (py - v9.y) / v9.s;
    c.drawImage(V.cache, (qx - sw / 2) * cd, (qy - sw / 2) * cd, sw * cd, sw * cd, lx - R, ly - R, 2 * R, 2 * R);
    c.setTransform(dpr * k * Z, 0, 0, dpr * k * Z, dpr * (lx - px * Z + ox * Z), dpr * (ly - py * Z + oy * Z));
    const A = AIL[act];
    sgSlot(c, A, T9, 1);
    {
      const e9 = A.p[A.p.length - 1];
      c.fillStyle = '#34C759';
      c.beginPath();
      c.arc(e9[0], e9[1], 1.3, 0, 7);
      c.fill();
    }
    c.save();
    c.translate(st.piece[0] + 0.8, st.piece[1] + 1.6);
    c.globalAlpha = 0.25;
    sgShape(c, { ...A, col: ['#000'] }, 'piece', 0.86);
    c.restore();
    c.save();
    c.translate(st.piece[0] - 0.4, st.piece[1] - 0.8);
    sgShape(c, A, 'piece', 0.86);
    c.restore();
    sgTweezers(c, st.piece[0], st.piece[1], ang, true);
    c.restore();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineWidth = 3;
    c.strokeStyle = '#fff';
    c.beginPath();
    c.arc(lx, ly, R, 0, 7);
    c.stroke();
    c.lineWidth = 1;
    c.strokeStyle = 'rgba(0,40,60,.5)';
    c.beginPath();
    c.arc(lx, ly, R + 1.5, 0, 7);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(lx - 6, ly);
    c.lineTo(lx + 6, ly);
    c.moveTo(lx, ly - 6);
    c.lineTo(lx, ly + 6);
    c.stroke();
    c.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  }
  if (v9.q > 0.01) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lg = c.createLinearGradient(0, 0, 0, 126);
    lg.addColorStop(0, `rgba(207,241,241,${0.96 * v9.q})`);
    lg.addColorStop(0.66, `rgba(207,241,241,${0.86 * v9.q})`);
    lg.addColorStop(1, 'rgba(207,241,241,0)');
    c.fillStyle = lg;
    c.fillRect(0, 0, W, 126);
  }
  /* tray: removed pieces */
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ty = H - SGK.tray + 4,
    tx = 10,
    tw = W - 20,
    th = SGK.tray - 12;
  c.fillStyle = 'rgba(0,40,60,.22)';
  rrect(c, tx + 2, ty + 4, tw, th, 12);
  c.fill();
  let tg = c.createLinearGradient(0, ty, 0, ty + th);
  tg.addColorStop(0, '#FFFFFF');
  tg.addColorStop(1, '#F3B4D0');
  c.fillStyle = tg;
  rrect(c, tx, ty, tw, th, 12);
  c.fill();
  tg = c.createLinearGradient(0, ty + 5, 0, ty + th - 5);
  tg.addColorStop(0, '#F7CFE0');
  tg.addColorStop(1, '#FFE3EF');
  c.fillStyle = tg;
  rrect(c, tx + 6, ty + 5, tw - 12, th - 10, 8);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)';
  c.lineWidth = 1;
  rrect(c, tx + 0.5, ty + 0.5, tw - 1, th - 1, 12);
  c.stroke();
  const gone = AIL.map((_, i) => i).filter(i => !left.includes(i) && !(st.fly && st.fly.i === i));
  if (!gone.length) {
    c.fillStyle = '#7A2C52';
    c.font = mgFont(13, 600);
    c.textAlign = 'center';
    c.fillText(
      mine ? 'Drag the glowing piece out to the green dot' : 'Removed pieces go on this tray',
      W / 2,
      ty + th / 2 + 4,
    );
    c.textAlign = 'left';
  } else {
    const n = gone.length,
      step = Math.min(36, (tw - 24) / Math.max(n, 1)),
      pk = Math.min(2.6, (th - 12) / 22);
    gone.forEach((i, j) => {
      c.save();
      c.setTransform(dpr * pk, 0, 0, dpr * pk, dpr * (tx + 12 + step * (j + 0.5)), dpr * (ty + th / 2));
      c.rotate(j % 2 ? 0.2 : -0.15);
      sgShape(c, { ...AIL[i], ol: 'rgba(122,44,82,.8)' }, 'piece', (0.78 / AIL[i].s) * 0.98);
      c.restore();
    });
  }
  /* buzz: ONE red flash on the edges (200ms, ease-out) and a still BZZZT for 600ms; nothing shakes */
  if (bz >= 0 && bz < 200) {
    const a = 0.5 * (1 - bz / 200);
    c.fillStyle = `rgba(255,30,30,${a.toFixed(3)})`;
    c.fillRect(0, 0, W, H);
  }
  if (bz >= 0 && bz < 600) {
    c.save();
    c.font = mgFont(34, 900);
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.strokeStyle = '#7A0008';
    c.lineWidth = 6;
    c.globalAlpha = bz > 450 ? (600 - bz) / 150 : 1;
    c.translate(W / 2, H * 0.5);
    c.strokeText('BZZZT!', 0, 0);
    c.fillStyle = '#FF2A2A';
    c.fillText('BZZZT!', 0, 0);
    c.restore();
  }
  {
    const h9 = V.el.parentNode;
    if (h9 && h9.classList.contains('rp') !== !!rp) h9.classList.toggle('rp', !!rp);
    if (rp) {
      const t = `${nameOf(rp.by)} is operating`;
      c.font = mgFont(15, 800);
      const w9 = c.measureText(t).width + 34;
      c.fillStyle = 'rgba(42,45,58,.88)';
      rrect(c, (W - w9) / 2, 24, w9, 34, 17);
      c.fill();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.fillText(t, W / 2, 46);
      c.textAlign = 'left';
    }
  }
  /* sent: one small chip for 0.8s after my move */
  if (st.sentT && tn - st.sentT < 800) {
    c.font = '900 12px Nunito,system-ui,sans-serif';
    const w2 = 70,
      x2 = (W - w2) / 2;
    c.fillStyle = 'rgba(52,199,89,.92)';
    rrect(c, x2, SGK.top - 30, w2, 26, 13);
    c.fill();
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.fillText('Sent', W / 2, SGK.top - 12);
    c.textAlign = 'left';
  }
  if (g.status === 'done' && !st.fly) {
    c.save();
    c.font = mgFont(26, 900);
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.strokeStyle = '#0A5A2E';
    c.lineWidth = 5;
    c.translate(W / 2, oy + 75 * k);
    c.rotate(-0.08);
    c.strokeText('ALL CLEAR!', 0, 0);
    c.fillStyle = '#34C759';
    c.fillText('ALL CLEAR!', 0, 0);
    c.restore();
  }
}
function sgPt(e) {
  const r = SGV.rect || (SGV.rect = SGV.el.getBoundingClientRect()),
    { k, ox, oy } = sgGeo();
  return { x: (e.clientX - r.left - ox) / k, y: (e.clientY - r.top - oy) / k, k };
}
function sgBind(cv) {
  cv.addEventListener('pointerdown', e => {
    const g = cur(),
      st = ui.g.sg;
    if (!g || g.type !== 'surgeon' || !st || st.id !== g.id) return;
    e.preventDefault();
    if (g.turn !== me || g.status !== 'active' || !st.piece || st.done || st.fly || st.rp || st.drag || st.back) return;
    SGV.rect = cv.getBoundingClientRect();
    const p = sgPt(e);
    if (Math.hypot(p.x - st.piece[0], p.y - st.piece[1]) * p.k < Math.max(30, AIL[g.card.i].s * 12 * p.k)) {
      st.drag = { id: e.pointerId, ox: st.piece[0] - p.x, oy: st.piece[1] - p.y };
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
      drag = { sg: 1 };
      try {
        navigator.vibrate && navigator.vibrate(6);
      } catch (e) {
        report(e);
      }
    }
  });
  cv.addEventListener('pointermove', e => {
    const g = cur(),
      st = ui.g.sg;
    if (!st || !st.drag || !g || !g.card || e.pointerId !== st.drag.id) return;
    e.preventDefault();
    const p = sgPt(e),
      A = AIL[g.card.i],
      tol = sgTol(sgGeo0().k),
      x = p.x + st.drag.ox,
      y = p.y + st.drag.oy,
      end = A.p[A.p.length - 1],
      win = Math.max(2.4, 9 / p.k);
    const n = Math.ceil(Math.hypot(x - st.piece[0], y - st.piece[1]) / 0.4);
    for (let s = 1; s <= n; s++) {
      const ix = st.piece[0] + ((x - st.piece[0]) * s) / n,
        iy = st.piece[1] + ((y - st.piece[1]) * s) / n;
      if (Math.hypot(ix - end[0], iy - end[1]) < win) {
        st.piece = [ix, iy];
        st.drag = null;
        st.done = true;
        sgSnd('ok');
        try {
          gnFx('pop');
          gnConfetti(40);
        } catch (e) {
          report(e);
        }
        try {
          navigator.vibrate && navigator.vibrate(20);
        } catch (e) {
          report(e);
        }
        sgLS('gn2-sg-ok', '1');
        {
          const e = sgGeo();
          st.fsx = ix * e.k + e.ox;
          st.fsy = iy * e.k + e.oy;
        }
        st.joy = performance.now();
        st.fly = {
          i: g.card.i,
          t0: performance.now(),
          x0: ix,
          y0: iy,
          sx: st.fsx,
          sy: st.fsy,
          cb: () => G.surgeon.result(cur() || g, true),
        };
        return;
      }
      if (!sgInside(A, ix, iy, tol)) {
        /* touched the metal: one flash, nose lights, then the piece slides home and the turn passes */
        st.piece = [ix, iy];
        st.drag = null;
        st.buzz = performance.now();
        st.done = true;
        sgSnd('buzz');
        try {
          navigator.vibrate && navigator.vibrate([80, 40, 140]);
        } catch (e) {
          report(e);
        }
        const c0 = A.p[0];
        setTimeout(() => {
          if (ui.g.sg === st)
            st.back = {
              t0: performance.now(),
              x0: ix,
              y0: iy,
              x1: c0[0],
              y1: c0[1],
              cb: () => G.surgeon.result(cur() || g, false),
            };
        }, 220);
        return;
      }
    }
    st.piece = [x, y];
    /* near the metal: the rim glows so a buzz never feels unfair */ st.near = !sgInside(A, x, y, tol * 0.45);
  });
  /* let go early (or the system cancels the touch): the piece slides back from the last point, no penalty */
  const up = e => {
    const st = ui.g.sg;
    if (drag && drag.sg) {
      drag = null;
      if (ui.needRender) {
        ui.needRender = false;
        setTimeout(() => {
          try {
            render();
          } catch (e) {
            report(e);
          }
        }, 60);
      }
    }
    if (st && st.drag && (e.pointerId == null || e.pointerId === st.drag.id)) {
      st.drag = null;
      const g = cur();
      if (g && g.card) {
        const c0 = AIL[g.card.i].p[0];
        st.back = { t0: performance.now(), x0: st.piece[0], y0: st.piece[1], x1: c0[0], y1: c0[1] };
      }
    }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', up);
}
function sgLoop() {
  const V = SGV,
    g = cur(),
    st = ui.g.sg;
  if (!V.el || !V.el.isConnected || !g || g.type !== 'surgeon' || !st || st.id !== g.id) {
    V.run = false;
    return;
  }
  const tn = performance.now(),
    mine = g.status === 'active' && g.turn === me,
    busy =
      st.drag ||
      st.rp ||
      (st.joy && tn - st.joy < 1700) ||
      (V.cam && V.cam.q > 0) ||
      tn % 3700 < 200 ||
      tn % 240 < 17 ||
      st.fly ||
      st.back ||
      st.buzz > 0 ||
      st.dirty > 0 ||
      (st.sentT && tn - st.sentT < 900) ||
      (mine && st.piece && !st.done);
  if (busy) {
    if (st.dirty > 0) st.dirty--;
    const t0 = performance.now();
    try {
      sgFrame(st, g);
    } catch (err) {
      console.error(err);
    }
    const ft = performance.now() - t0;
    (V.ft || (V.ft = [])).push(ft);
    if (V.ft.length > 900) V.ft.shift();
  } else st.lt = tn;
  requestAnimationFrame(sgLoop);
}
function sgMount(g) {
  const host = document.getElementById('sg-stage');
  if (!host) return;
  const st = sgState(g),
    V = SGV;
  sgSync(st, g);
  const wrap = host.closest('.wrap'),
    h0 = host.getBoundingClientRect().height,
    bot = wrap ? wrap.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
  const h = Math.max(300, Math.floor(h0 + (innerHeight - bot) - 1));
  host.style.height = h + 'px';
  if (!V.el) {
    V.el = document.createElement('canvas');
    V.el.className = 'sgcv';
    V.el.setAttribute('aria-label', 'Patient board');
    V.ctx = V.el.getContext('2d');
    sgBind(V.el);
  }
  if (V.el.parentNode !== host) host.insertBefore(V.el, host.firstChild);
  V.rect = null;
  const W = host.clientWidth,
    dpr = Math.min(2, window.devicePixelRatio || 1);
  if (V.W !== W || V.H !== h || V.dpr !== dpr) {
    V.W = W;
    V.H = h;
    V.dpr = dpr;
    V.el.width = Math.round(W * dpr);
    V.el.height = Math.round(h * dpr);
    V.el.style.width = W + 'px';
    V.el.style.height = h + 'px';
  }
  if (!V.run) {
    V.run = true;
    requestAnimationFrame(sgLoop);
  }
}
window.__sg = { V: SGV, geo: sgGeo, AIL, SG, st: () => ui.g.sg };
G.surgeon = {
  title: 'Operation',
  blurb: 'Pull out the funny ailments without touching the sides.',
  modal() {
    return `<h2>New Operation</h2><p class="sub">Drag each piece out without touching the metal. Most money wins. You go first.</p>${startRow('surgeon')}`;
  },
  async start() {
    const left = AIL.map((_, i) => i);
    await create(base('surgeon', { left, money: { p1: 0, p2: 0 }, turn: me, card: drawCard(left, null), log: [] }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${g.left.length} ailments left`,
  view(g) {
    const can = g.status === 'active' && g.turn === me,
      A = g.card ? AIL[g.card.i] : null,
      opp = other(me),
      done = g.status === 'done';
    const av = (p, lab) =>
      `<div class="sgav ${p}${!done && g.turn === p ? ' on' : ''}"><i class="chface">${CH.mini(p)}</i><span>${lab}</span><b>$${g.money[p]}</b></div>`;
    let mid;
    if (done)
      mid =
        g.winner === 'tie'
          ? `<div class="sgcap tie">It’s a tie</div>`
          : g.winner === me
            ? `<div class="sgcap win">You won!</div>`
            : `<div class="sgcap lose">${nm(g.winner)} won</div>`;
    else
      mid = `<div class="sgdoc${g.card.special ? ' sp' : ''}"><small>${g.card.special ? 'Specialist · double fee' : 'Doctor card'}</small><b>${A.n}</b><span>$${A.fee * (g.card.special ? 2 : 1)}</span></div>${can ? `<div class="sgcap go">${g.card.special ? 'Your shot for double!' : 'Your turn · drag it out'}</div>` : `<div class="sgcap wait">${esc(nameOf(g.turn))} is operating…</div>`}`;
    /* what happened since my last go, and why a card pays double */
    const L0 = (g.log || [])[0];
    let rc = '';
    if (!done && g.card.special && L0 && /buzzed/.test(L0.t))
      rc =
        L0.by === me
          ? `You buzzed. ${esc(nameOf(g.turn))} can win double`
          : `${esc(nameOf(L0.by))} buzzed, so it pays double`;
    else if (!done && L0 && L0.by !== me)
      rc = esc(L0.t)
        .replace(' removed the ', ' got the ')
        .replace(/\(\+\$(\d+)\)$/, '+$$$1');
    if (rc) mid += `<div class="sgrecap">${rc}</div>`;
    return `${head('Operation')}<div class="sgst" id="sg-stage"><div class="sghud">${av(me, 'You')}<div class="sgmid">${mid}</div>${av(opp, nm(opp))}</div></div>
      ${
        (g.log || []).length
          ? `<div class="panel logp"><ul class="log">${g.log
              .slice(0, 8)
              .map(e => `<li class="${e.by}">${esc(e.t)}</li>`)
              .join('')}</ul></div>`
          : ''
      }${done ? `<div class="actionbar sgbar">${doneRow(g)}</div>` : ''}`;
  },
  after(g) {
    sgMount(g);
  },
  async result(g, ok) {
    if (!g || g.type !== 'surgeon' || !g.card) return;
    const A = AIL[g.card.i],
      fee = A.fee * (g.card.special ? 2 : 1),
      opp = other(me);
    if (ok) {
      const left = g.left.filter(i => i !== g.card.i);
      const patch = {
        left,
        money: { [me]: g.money[me] + fee },
        turn: opp,
        log: [{ by: me, t: `${nameOf(me)} removed the ${A.n} (+$${fee})` }, ...(g.log || [])].slice(0, 20),
      };
      if (!left.length) {
        const m = { ...g.money, [me]: g.money[me] + fee };
        patch.status = 'done';
        patch.winner = m.p1 === m.p2 ? 'tie' : m.p1 > m.p2 ? 'p1' : 'p2';
        patch.card = null;
      } else patch.card = drawCard(left, null);
      await upd(g, patch);
    } else {
      await upd(g, {
        turn: opp,
        card: drawCard(g.left, g.card.i),
        log: [{ by: me, t: `${nameOf(me)} buzzed on the ${A.n}` }, ...(g.log || [])].slice(0, 20),
      });
    }
    const st = ui.g.sg;
    if (st && st.id === g.id) st.sentT = performance.now();
  },
  async act(a) {
    if (a === 'surgeon-start' || a === 'surgeon-again') return this.start();
  },
};
