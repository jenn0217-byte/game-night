/* STEADY HANDS */
/*
 * cartoon patient on a yellow board in a raised red frame. Each ailment sits in a cavity shaped like
 * the object, with a slot leading out. Grab the piece with the tweezers and slide it out along the
 * slot; the tweezer tip touching the metal rim buzzes. Indexes/names unchanged (saved games keep
 * working).
 */
const SURGERY_SH = {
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
function segmentDistance(px, py, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    L = dx * dx + dy * dy;
  let t = L ? ((px - a[0]) * dx + (py - a[1]) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t);
}
const pieceDistance = (A, x, y) => {
  let m = 1e9;
  for (let i = 0; i < A.p.length - 1; i++) m = Math.min(m, segmentDistance(x, y, A.p[i], A.p[i + 1]));
  return m;
};
const drawCard = (left, special) =>
  special != null && left.includes(special)
    ? { i: special, special: 1 }
    : { i: left[randomInt(left.length)], special: 0 };
const surgeryPaths = {};
const surgeryPath = k =>
  surgeryPaths[k] || (surgeryPaths[k] = typeof Path2D !== 'undefined' ? new Path2D(SURGERY_SH[k]) : null);
let surgeryHitCanvas = null;
const surgeryHit = () => surgeryHitCanvas || (surgeryHitCanvas = document.createElement('canvas').getContext('2d'));
/* tweezer tip allowed: inside the object cavity (a bit inset) or inside the slot. tol = slot half-width in board units */
function surgeryInside(ailment, x, y, tol) {
  const c = ailment.p[0],
    a = (-ailment.r * Math.PI) / 180,
    dx = x - c[0],
    dy = y - c[1],
    lx = (dx * Math.cos(a) - dy * Math.sin(a)) / ailment.s,
    ly = (dx * Math.sin(a) + dy * Math.cos(a)) / ailment.s;
  const shapePath = surgeryPath(ailment.sh),
    h = surgeryHit();
  if (shapePath && h && h.isPointInPath(shapePath, lx / 0.86, ly / 0.86)) return true;
  return pieceDistance(ailment, x, y) <= tol;
}
const surgeryView = { el: null, ctx: null, run: false, W: 0, H: 0, dpr: 1, cache: null, ck: '' };
const SURGERY_KEYS = { top: 98, tray: 54 };
const surgeryStore = (k, v) => {
  if (v === undefined) return Saved.get(k);
  Saved.set(k, v);
  return null;
};
let surgeryAudio = null;
function playSurgerySound(kind) {
  if (SoundState.muted) return;
  try {
    const audio = window.AudioContext || window.webkitAudioContext;
    if (!audio) return;
    surgeryAudio = surgeryAudio || new audio();
    const t = surgeryAudio.currentTime,
      gain = surgeryAudio.createGain();
    gain.connect(surgeryAudio.destination);
    if (kind === 'buzz') {
      [
        [196, 147],
        [147, 110],
      ].forEach(([f, f2]) => {
        const oscillator = surgeryAudio.createOscillator();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(f, t);
        oscillator.frequency.exponentialRampToValueAtTime(f2, t + 0.32);
        oscillator.connect(gain);
        oscillator.start(t);
        oscillator.stop(t + 0.42);
      });
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    } else {
      [880, 1320].forEach((f, i) => {
        const oscillator = surgeryAudio.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = f;
        oscillator.connect(gain);
        oscillator.start(t + i * 0.09);
        oscillator.stop(t + i * 0.09 + 0.25);
      });
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    }
  } catch (error) {
    report(error);
  }
}
function surgeryGeo() {
  const o = surgeryFullView(),
    camera = surgeryView.cam;
  return camera && camera.s > 1.001
    ? { k: o.k * camera.s, ox: o.ox * camera.s + camera.x, oy: o.oy * camera.s + camera.y }
    : o;
}
function surgeryCam(state, game, dt, time) {
  const view = surgeryView,
    width = view.W,
    height = view.H,
    o = surgeryFullView(),
    camera = view.cam || (view.cam = { s: 1, x: 0, y: 0, q: 0, fx: 50, fy: 75 }),
    act = game.card && game.status === 'active' ? game.card.i : null,
    replay = state.rp,
    i = replay ? replay.i : act;
  if (state.drag) return;
  let on =
    i != null &&
    (replay
      ? time - replay.t0 < replay.T
      : game.turn === me &&
        state.piece &&
        !state.done &&
        !state.fly &&
        !(state.buzz > 0) &&
        time - (state.newT || 0) > 650);
  if (on) {
    const P = AIL[i].p,
      xs = P.map(a => a[0]),
      ys = P.map(a => a[1]);
    camera.fx = (Math.min(...xs) + Math.max(...xs)) / 2;
    camera.fy = (Math.min(...ys) + Math.max(...ys)) / 2;
  }
  camera.q += ((on ? 1 : 0) - camera.q) * Math.min(1, dt * (on ? 6 : 9));
  if (Math.abs((on ? 1 : 0) - camera.q) < 0.002) camera.q = on ? 1 : 0;
  camera.s = 1 + (width > 700 ? 0.4 : 0.62) * camera.q;
  const bx = o.ox + camera.fx * o.k,
    by = o.oy + camera.fy * o.k,
    cy = SURGERY_KEYS.top + (height - SURGERY_KEYS.top - SURGERY_KEYS.tray) * 0.52,
    e = camera.q;
  camera.x = Math.max(width - width * camera.s, Math.min(0, bx + (width / 2 - bx) * e - bx * camera.s));
  camera.y = Math.max(height - height * camera.s, Math.min(0, by + (cy - by) * e - by * camera.s));
}
/* the one open slot (dark channel with a light rim), it slides open when the card is drawn */
/* the green dot where a piece comes out: a white ring around it, so it is seen on every color */
function surgeryGoal(ctx, [x, y], time) {
  const pulse = (Math.sin(time / 300) + 1) / 2;
  ctx.fillStyle = `rgba(52,199,89,${0.18 + 0.2 * pulse})`;
  ctx.beginPath();
  ctx.arc(x, y, 3.4 + pulse * 1.2, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, 2.9, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#1FA84A';
  ctx.beginPath();
  ctx.arc(x, y, 2.1, 0, 7);
  ctx.fill();
}
function surgerySlot(ctx, A, tol, q) {
  const pieceCount = A.p,
    go = (w, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pieceCount[0][0], pieceCount[0][1]);
      let L = 0;
      const S = [];
      for (let j = 1; j < pieceCount.length; j++) {
        const distance = Math.hypot(pieceCount[j][0] - pieceCount[j - 1][0], pieceCount[j][1] - pieceCount[j - 1][1]);
        S.push(distance);
        L += distance;
      }
      let r = L * q;
      for (let j = 1; j < pieceCount.length && r > 0; j++) {
        const f = Math.min(1, r / S[j - 1]);
        ctx.lineTo(
          pieceCount[j - 1][0] + (pieceCount[j][0] - pieceCount[j - 1][0]) * f,
          pieceCount[j - 1][1] + (pieceCount[j][1] - pieceCount[j - 1][1]) * f,
        );
        r -= S[j - 1];
      }
      ctx.stroke();
    };
  go(2 * tol + 3.6, '#B9708F');
  go(2 * tol + 2.6, '#FFF4F9');
  ctx.save();
  ctx.translate(pieceCount[0][0], pieceCount[0][1]);
  surgeryShape(ctx, A, 'rim');
  ctx.restore();
  go(2 * tol + 0.2, '#4A2350');
  go(2 * tol - 1.2, '#5E2F66');
  ctx.save();
  ctx.translate(pieceCount[0][0], pieceCount[0][1]);
  surgeryShape(ctx, A, 'hole');
  ctx.restore();
}
function surgeryPlaster(ctx, A, i, x9) {
  if (!x9 && A.s >= 0.56) surgeryPlaster(ctx, A, i + 1, 1);
  ctx.save();
  ctx.translate(A.p[0][0], A.p[0][1]);
  ctx.rotate(i % 2 ? 0.7 : -0.6);
  {
    const z = 1.15 * Math.max(1, A.s / 0.52);
    ctx.scale(z, z);
  }
  ctx.fillStyle = 'rgba(80,30,60,.22)';
  roundedRect(ctx, -7.4, -2.4, 15.4, 6.2, 3);
  ctx.fill();
  ctx.fillStyle = '#FFD3E4';
  roundedRect(ctx, -7.7, -3, 15.4, 6, 3);
  ctx.fill();
  ctx.strokeStyle = '#E58CB2';
  ctx.lineWidth = 0.4;
  ctx.stroke();
  ctx.fillStyle = '#FFF7FB';
  ctx.fillRect(-2.6, -3, 5.2, 6);
  ctx.fillStyle = '#F2559A';
  ctx.save();
  ctx.scale(0.17, 0.17);
  ctx.fill(surgeryPath('heart'));
  ctx.restore();
  ctx.restore();
}
/* the bear looks at the tweezers, blinks, squeezes its eyes when it hurts and smiles when a piece is out */
function surgeryFace(ctx, state, tip, time) {
  const zap = state.buzz > 0 && time - state.buzz < 650,
    joy = state.joy && time - state.joy < 1500,
    F = '#E2A062',
    fur = x => {
      ctx.fillStyle = F;
      ctx.beginPath();
      ctx.ellipse(x, 19.5, 3.35, 4.15, 0, 0, 7);
      ctx.fill();
    };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  [42, 58].forEach((x, n) => {
    const d = n ? -1 : 1;
    if (zap) {
      fur(x);
      ctx.strokeStyle = '#2A1420';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(x - 2.4 * d, 17);
      ctx.lineTo(x + 2 * d, 19.6);
      ctx.lineTo(x - 2.4 * d, 22.2);
      ctx.stroke();
      return;
    }
    if (joy || time % 3700 < 120) {
      fur(x);
      ctx.strokeStyle = '#2A1420';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      if (joy) ctx.arc(x, 21, 2.6, Math.PI * 1.12, Math.PI * 1.88);
      else ctx.arc(x, 18.4, 2.6, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      return;
    }
    let dx = 0,
      dy = 0;
    if (tip) {
      dx = tip[0] - x;
      dy = tip[1] - 19.5;
      const distance = Math.hypot(dx, dy) || 1;
      dx = (dx / distance) * 0.75;
      dy = (dy / distance) * 0.9;
    }
    ctx.fillStyle = '#1B1322';
    ctx.beginPath();
    ctx.ellipse(x, 19.5, 3, 3.85, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - 0.95 + dx, 17.8 + dy, 1.25, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 0.85 + dx * 0.7, 20.8 + dy * 0.7, 0.65, 0, 7);
    ctx.fill();
  });
  if (zap || joy) {
    ctx.fillStyle = '#FBEBD9';
    ctx.beginPath();
    ctx.ellipse(50, 29.2, 4.9, 1.9, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#7A2338';
    ctx.beginPath();
    if (zap) ctx.ellipse(50, 29.6, 2.6, 2.3, 0, 0, 7);
    else {
      ctx.arc(50, 28, 3.4, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath();
    }
    ctx.fill();
    ctx.fillStyle = '#FF8FAE';
    ctx.beginPath();
    ctx.ellipse(50, 30.7, 1.5, 0.8, 0, 0, 7);
    ctx.fill();
  } else if (state.drag) {
    const s = state.near ? 1.25 : 0.85;
    ctx.fillStyle = '#7CCBF5';
    ctx.beginPath();
    ctx.moveTo(66, 9 - 3 * s);
    ctx.quadraticCurveTo(66 + 2.4 * s, 9 + 0.6 * s, 66, 9 + 1.6 * s);
    ctx.quadraticCurveTo(66 - 2.4 * s, 9 + 0.6 * s, 66, 9 - 3 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    ctx.arc(65.5, 9.2, 0.45 * s, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
/* the other player's turn just played: show their hands at work before mine starts */
function surgeryReplay(state, game) {
  const log = game.log || [],
    l = log[0];
  if (!l) {
    return;
  }
  const id = log.length + l.t + (game.left || []).length;
  if (state.logId === undefined || state.logId === id) {
    state.logId = id;
    return;
  }
  state.logId = id;
  if (l.by === me) return;
  const ok = /removed/.test(l.t),
    i = AIL.findIndex(A => l.t.includes(A.n));
  if (i < 0) return;
  state.rp = { i, ok, t0: performance.now(), T: 1500, by: l.by };
}
function surgeryAt(P, q) {
  const state = P.slice(1).map((a, j) => Math.hypot(a[0] - P[j][0], a[1] - P[j][1])),
    L = state.reduce((a, b) => a + b, 0);
  let r = L * q;
  for (let j = 0; j < state.length; j++) {
    if (r <= state[j] || j === state.length - 1) {
      const f = Math.min(1, r / state[j]);
      return [P[j][0] + (P[j + 1][0] - P[j][0]) * f, P[j][1] + (P[j + 1][1] - P[j][1]) * f];
    }
    r -= state[j];
  }
  return P[0];
}
function surgeryFullView() {
  const width = surgeryView.W,
    height = surgeryView.H,
    avail = height - SURGERY_KEYS.top - SURGERY_KEYS.tray - 6,
    k = Math.min((width - 10) / 114, avail / 164);
  return { k, ox: (width - 100 * k) / 2, oy: SURGERY_KEYS.top + 7 * k + (avail - 164 * k) / 2 };
}
/* object piece (illustrated) or cavity, drawn in board units around its own centre */
function surgeryShape(ctx, ailment, mode, sc) {
  const shapePath = surgeryPath(ailment.sh);
  if (!shapePath) return;
  ctx.save();
  ctx.rotate((ailment.r * Math.PI) / 180);
  ctx.scale(ailment.s * (sc || 1), ailment.s * (sc || 1));
  const lineWidth = 1 / ailment.s / (sc || 1);
  if (mode === 'rim') {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#D988AE';
    ctx.lineWidth = 3.1 * lineWidth;
    ctx.stroke(shapePath);
    ctx.strokeStyle = '#FFF4F9';
    ctx.lineWidth = 2.1 * lineWidth;
    ctx.stroke(shapePath);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 0.7 * lineWidth;
    ctx.save();
    ctx.translate(-0.35 / ailment.s, -0.35 / ailment.s);
    ctx.stroke(shapePath);
    ctx.restore();
  } else if (mode === 'hole') {
    const gradient = ctx.createRadialGradient(-3, -4, 1, 0, 0, 12);
    gradient.addColorStop(0, '#6A3A72');
    gradient.addColorStop(1, '#45204C');
    ctx.fillStyle = gradient;
    ctx.fill(shapePath);
    ctx.save();
    ctx.clip(shapePath);
    ctx.strokeStyle = 'rgba(0,0,0,.55)';
    ctx.lineWidth = 2.4 * lineWidth;
    ctx.translate(0.6 / ailment.s, 0.8 / ailment.s);
    ctx.stroke(shapePath);
    ctx.restore();
  } else {
    const col = ailment.col[0];
    ctx.fillStyle = col;
    ctx.fill(shapePath);
    ctx.save();
    ctx.clip(shapePath);
    const gradient = ctx.createLinearGradient(-8, -9, 6, 9);
    gradient.addColorStop(0, 'rgba(255,255,255,.55)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,.22)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-14, -14, 28, 28);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (ailment.sh === 'cone') {
      ctx.fillStyle = ailment.col[1];
      ctx.beginPath();
      ctx.moveTo(-6.5, -2.6);
      ctx.lineTo(6.5, -2.6);
      ctx.lineTo(0, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,70,20,.6)';
      ctx.lineWidth = 0.6;
      for (let i = -6; i < 8; i += 3) {
        ctx.beginPath();
        ctx.moveTo(i, -3);
        ctx.lineTo(i + 5, 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-i, -3);
        ctx.lineTo(-i - 5, 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#FF5A8A';
      [
        [-2, -7],
        [2.5, -5],
        [-3.5, -4.5],
      ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 0.7, 0, 7);
        ctx.fill();
      });
    }
    if (ailment.sh === 'heart') {
      ctx.strokeStyle = '#5A0C10';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, -4.2);
      ctx.lineTo(-1.6, -1);
      ctx.lineTo(1.4, 1.6);
      ctx.lineTo(-0.8, 4.2);
      ctx.lineTo(0.4, 8);
      ctx.stroke();
    }
    if (ailment.sh === 'apple') {
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ctx.beginPath();
      ctx.ellipse(-4, -2, 1.6, 2.8, -0.4, 0, 7);
      ctx.fill();
    }
    if (ailment.sh === 'fly') {
      ctx.fillStyle = '#FFD93D';
      [
        [-6, -5],
        [6, -5],
        [-4.5, 5],
        [4.5, 5],
      ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, 7);
        ctx.fill();
      });
      ctx.fillStyle = '#3A1D4A';
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.2, 6, 0, 0, 7);
      ctx.fill();
    }
    if (ailment.sh === 'rib' || ailment.sh === 'bone') {
      ctx.strokeStyle = 'rgba(150,120,80,.45)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(6, 1);
      ctx.stroke();
    }
    if (ailment.sh === 'bread') {
      ctx.strokeStyle = 'rgba(120,60,10,.6)';
      ctx.lineWidth = 0.9;
      [-4, 0, 4].forEach(x => {
        ctx.beginPath();
        ctx.moveTo(x - 1.5, -6);
        ctx.lineTo(x + 1.5, -2.5);
        ctx.stroke();
      });
    }
    if (ailment.sh === 'pencil') {
      ctx.fillStyle = '#F2D2A6';
      ctx.beginPath();
      ctx.moveTo(6, -2.8);
      ctx.lineTo(10.8, 0);
      ctx.lineTo(6, 2.8);
      ctx.fill();
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.moveTo(9.2, -0.9);
      ctx.lineTo(10.8, 0);
      ctx.lineTo(9.2, 0.9);
      ctx.fill();
      ctx.fillStyle = '#FF7FA8';
      ctx.fillRect(-11.5, -3, 2.6, 6);
      ctx.fillStyle = '#BFC5CC';
      ctx.fillRect(-9, -3, 1.6, 6);
    }
    if (ailment.sh === 'drop') {
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath();
      ctx.ellipse(-2.6, 2, 1.2, 2.6, 0.3, 0, 7);
      ctx.fill();
    }
    if (ailment.sh === 'horse') {
      ctx.fillStyle = '#4A2511';
      ctx.beginPath();
      ctx.moveTo(-4.4, -10);
      ctx.lineTo(-1, -7);
      ctx.lineTo(-6, -1);
      ctx.lineTo(-6.5, 6);
      ctx.lineTo(-7.8, 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(1.8, -4.2, 0.9, 0, 7);
      ctx.fill();
    }
    if (ailment.sh === 'wrench') {
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.fillRect(-9, -1.6, 12, 1);
    }
    ctx.restore();
    ctx.strokeStyle = ailment.ol || 'rgba(255,255,255,.9)';
    ctx.lineWidth = 0.8 * lineWidth;
    ctx.stroke(shapePath);
  }
  ctx.restore();
}
/* the patient is a modelled teddy bear; the old drawing is used until (or if) the picture can't load */
let surgeryBear = null,
  surgeryBearFailed = 0;
const SURGERY_BEAR = () => {
  const u = (window.GameArt || {}).op_bear;
  if (!u || surgeryBearFailed) return null;
  if (!surgeryBear) {
    const rd = () => {
      surgeryView.ck = '';
      attempt(() => (ui.g.sg.dirty = 3));
    };
    surgeryBear = new Image();
    surgeryBear.onload = rd;
    surgeryBear.onerror = () => {
      surgeryBearFailed = 1;
      rd();
    };
    surgeryBear.src = u;
  }
  return surgeryBear;
};
function surgeryPatient(ctx) {
  const B = SURGERY_BEAR();
  if (!B) {
    drawPlainPatient(ctx);
    return;
  }
  if (!B.complete || !B.naturalWidth) return;
  ctx.save();
  ctx.shadowColor = 'rgba(70,30,90,.38)';
  ctx.shadowBlur = 9 * surgeryView.dpr;
  ctx.shadowOffsetY = 4 * surgeryView.dpr;
  ctx.drawImage(B, 0, 0, 100, 150);
  ctx.restore();
}
function drawPlainPatient(ctx) {
  const outline = '#3A1E10',
    skin = '#FFCFA6',
    SKD = '#F0AE82';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const fillStroke = (fill, lw) => {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = lw || 1.1;
    ctx.stroke();
  };
  /* arms */
  [
    [1, 28, 46, 14, 95],
    [-1, 72, 46, 86, 95],
  ].forEach(([d, sx, sy, hx, hy]) => {
    ctx.beginPath();
    ctx.moveTo(sx, sy - 1);
    ctx.quadraticCurveTo(sx - d * 12, sy + 18, hx - d * 2, hy - 8);
    ctx.lineTo(hx + d * 8, hy - 8);
    ctx.quadraticCurveTo(sx - d * 2, sy + 22, sx + d * 7, sy + 6);
    ctx.closePath();
    fillStroke(skin);
    ctx.beginPath();
    ctx.ellipse(hx + d * 2, hy - 3, 5.6, 6.4, 0, 0, 7);
    fillStroke(skin);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(hx - d * 1, hy + 0.5);
    ctx.lineTo(hx - d * 1.6, hy + 3);
    ctx.moveTo(hx + d * 2, hy + 1.2);
    ctx.lineTo(hx + d * 2, hy + 3.4);
    ctx.moveTo(hx + d * 4.6, hy + 0.5);
    ctx.lineTo(hx + d * 5, hy + 2.8);
    ctx.stroke();
  });
  /* legs + feet */
  [
    [1, 31, 46],
    [-1, 54, 69],
  ].forEach(([d, x0, x1]) => {
    ctx.beginPath();
    ctx.moveTo(x0, 98);
    ctx.lineTo(x1, 98);
    ctx.quadraticCurveTo(x1 + d * 0, 120, x1 - d * 1 - (d > 0 ? 2 : -2) * 0, 138);
    ctx.lineTo(x0 + (d > 0 ? 1 : -1), 138);
    ctx.quadraticCurveTo(x0 - 1 * d, 118, x0, 98);
    ctx.closePath();
    fillStroke(skin);
    ctx.beginPath();
    ctx.moveTo(x0 + (d > 0 ? 0.5 : 16), 120);
    ctx.quadraticCurveTo((x0 + x1) / 2, 123, x0 + (d > 0 ? 13 : 2.5), 120);
    ctx.strokeStyle = SKD;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(32, 136);
  ctx.quadraticCurveTo(18, 137, 17, 143);
  ctx.quadraticCurveTo(19, 148, 30, 147.5);
  ctx.lineTo(46, 147);
  ctx.quadraticCurveTo(48, 141, 46, 136);
  ctx.closePath();
  fillStroke(skin);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.6;
  [21, 24.5, 28].forEach(x => {
    ctx.beginPath();
    ctx.moveTo(x, 143.5);
    ctx.lineTo(x, 147.2);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(54, 135);
  ctx.lineTo(68, 135);
  ctx.quadraticCurveTo(84, 136, 84, 142);
  ctx.quadraticCurveTo(83, 148, 70, 148);
  ctx.lineTo(54, 147.5);
  ctx.quadraticCurveTo(52, 141, 54, 135);
  ctx.closePath();
  fillStroke('#FFFFFF');
  ctx.strokeStyle = '#C9D3DB';
  ctx.lineWidth = 0.6;
  [57, 61, 65, 69].forEach(x => {
    ctx.beginPath();
    ctx.moveTo(x, 135.4);
    ctx.lineTo(x + 1.5, 147.4);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(54, 141);
  ctx.lineTo(82, 142);
  ctx.stroke();
  /* torso */
  ctx.beginPath();
  ctx.moveTo(29, 45);
  ctx.quadraticCurveTo(50, 39, 71, 45);
  ctx.quadraticCurveTo(76, 52, 74, 62);
  ctx.quadraticCurveTo(80, 78, 73, 94);
  ctx.lineTo(27, 94);
  ctx.quadraticCurveTo(20, 78, 26, 62);
  ctx.quadraticCurveTo(24, 52, 29, 45);
  ctx.closePath();
  fillStroke(skin);
  ctx.strokeStyle = SKD;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(34, 62);
  ctx.quadraticCurveTo(40, 65, 46, 62);
  ctx.moveTo(54, 62);
  ctx.quadraticCurveTo(60, 65, 66, 62);
  ctx.stroke();
  ctx.fillStyle = '#E89A8A';
  [
    [41, 61.5],
    [59, 61.5],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, 7);
    ctx.fill();
  });
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(50, 77, 1.2, 0, 7);
  ctx.stroke();
  /* heart boxers */
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(25.5, 86);
  ctx.lineTo(74.5, 86);
  ctx.quadraticCurveTo(76, 96, 73, 104);
  ctx.lineTo(54, 105);
  ctx.lineTo(50, 99);
  ctx.lineTo(46, 105);
  ctx.lineTo(27, 104);
  ctx.quadraticCurveTo(24, 96, 25.5, 86);
  ctx.closePath();
  ctx.fillStyle = '#FFB8D2';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#E3242B';
  for (let y = 89; y < 106; y += 5)
    for (let x = 25 + ((y / 5) % 2) * 3; x < 76; x += 6.5) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.17, 0.17);
      ctx.fill(surgeryPath('heart'));
      ctx.restore();
    }
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.fillRect(24, 86, 54, 3.2);
  ctx.restore();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(25.8, 89.2);
  ctx.lineTo(74.2, 89.2);
  ctx.stroke();
  /* neck + head */
  ctx.beginPath();
  ctx.moveTo(45, 36);
  ctx.lineTo(55, 36);
  ctx.lineTo(56, 46);
  ctx.quadraticCurveTo(50, 48, 44, 46);
  ctx.closePath();
  fillStroke(skin);
  [
    [33.5, 26],
    [66.5, 26],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 4, 5.4, 0, 0, 7);
    fillStroke(skin);
    ctx.strokeStyle = SKD;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, 2, -0.5 * Math.PI, 0.5 * Math.PI, x < 50);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.ellipse(50, 25, 16, 15.5, 0, 0, 7);
  fillStroke(skin, 1.2);
  /* messy hair */
  ctx.beginPath();
  ctx.moveTo(34.5, 25);
  ctx.quadraticCurveTo(33, 13, 40, 9);
  ctx.lineTo(38, 5);
  ctx.lineTo(43.5, 7.5);
  ctx.lineTo(44, 2.5);
  ctx.lineTo(49, 6.5);
  ctx.lineTo(52, 1.5);
  ctx.lineTo(55, 6.5);
  ctx.lineTo(60, 3);
  ctx.lineTo(60, 8);
  ctx.lineTo(66, 6.5);
  ctx.lineTo(63, 11);
  ctx.quadraticCurveTo(67, 16, 65.5, 24);
  ctx.quadraticCurveTo(62, 16, 56, 15);
  ctx.lineTo(54, 18);
  ctx.lineTo(51, 14.5);
  ctx.lineTo(47, 18.5);
  ctx.lineTo(45, 14.5);
  ctx.quadraticCurveTo(38, 16, 34.5, 25);
  ctx.closePath();
  ctx.fillStyle = '#6B3A1E';
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = '#8C5530';
  ctx.lineWidth = 0.6;
  [
    [40, 13, 44, 8],
    [49, 10, 52, 4],
    [57, 10, 59, 5],
  ].forEach(([a, b, d, e]) => {
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(d, e);
    ctx.stroke();
  });
  /* face */
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40, 18.5);
  ctx.quadraticCurveTo(43, 16.5, 46, 18);
  ctx.moveTo(54, 18);
  ctx.quadraticCurveTo(57, 16.5, 60, 18.5);
  ctx.stroke();
  [
    [43.5, 22.5],
    [56.5, 22.5],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 3.6, 0, 0, 7);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#2A6FB0';
    ctx.beginPath();
    ctx.arc(x + 0.4, y + 0.6, 1.6, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(x + 0.4, y + 0.6, 0.8, 0, 7);
    ctx.fill();
  });
  ctx.beginPath();
  ctx.moveTo(43, 33.5);
  ctx.quadraticCurveTo(50, 39, 57, 33.5);
  ctx.quadraticCurveTo(50, 35, 43, 33.5);
  ctx.closePath();
  ctx.fillStyle = '#8A1E22';
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.fillRect(46.5, 33.8, 3, 1.3);
  ctx.fillRect(50.5, 33.8, 3, 1.3);
  ctx.fillStyle = 'rgba(255,120,120,.35)';
  [
    [39, 30],
    [61, 30],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 1.8, 0, 0, 7);
    ctx.fill();
  });
}
/* the static board: frame, yellow card, printing, patient, cavities with metal rims and slots. Cached per size. */
function surgeryBoard(width, height, dpr) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const { k, ox, oy } = surgeryFullView();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  /* room: cyan tiles behind */
  ctx.fillStyle = '#CFF1F1';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(255,255,255,.7)';
  ctx.lineWidth = 1.5;
  const t = Math.max(26, width / 9);
  for (let x = (width % t) / 2; x < width; x += t) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += t) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  const gradient = ctx.createLinearGradient(0, height - SURGERY_KEYS.tray - 30, 0, height);
  gradient.addColorStop(0, 'rgba(0,80,100,0)');
  gradient.addColorStop(1, 'rgba(0,80,100,.18)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  /* drop shadow + raised red frame */
  ctx.fillStyle = 'rgba(20,40,60,.30)';
  roundedRect(ctx, -6, -4, 114, 164, 7);
  ctx.fill();
  let gradientNow = ctx.createLinearGradient(0, -7, 0, 157);
  gradientNow.addColorStop(0, '#FF86B6');
  gradientNow.addColorStop(1, '#EE4B8F');
  ctx.fillStyle = gradientNow;
  roundedRect(ctx, -7, -7, 114, 164, 6);
  ctx.fill();
  ctx.fillStyle = '#C9306F';
  roundedRect(ctx, -7, 154, 114, 3, 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,244,.85)';
  ctx.lineWidth = 0.8;
  roundedRect(ctx, -6.4, -6.4, 112.8, 162.8, 5.5);
  ctx.stroke();
  ctx.fillStyle = '#D43D7D';
  roundedRect(ctx, -1.3, -1.3, 102.6, 152.6, 2.5);
  ctx.fill();
  /* yellow card */
  gradientNow = ctx.createLinearGradient(0, 0, 100, 150);
  gradientNow.addColorStop(0, '#F1E9FF');
  gradientNow.addColorStop(1, '#D9CBF7');
  ctx.fillStyle = gradientNow;
  ctx.fillRect(0, 0, 100, 150);
  ctx.fillStyle = 'rgba(80,40,120,.16)';
  ctx.fillRect(0, 0, 100, 1.4);
  ctx.fillRect(0, 0, 1.4, 150);
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 9; x++) {
      const X = 6 + x * 12 + (y % 2) * 6 - 3,
        Y = 6 + y * 12;
      ctx.fillRect(X - 1.5, Y - 0.45, 3, 0.9);
      ctx.fillRect(X - 0.45, Y - 1.5, 0.9, 3);
    }
  /* wire hole top-left */
  ctx.fillStyle = '#4A050A';
  ctx.beginPath();
  ctx.arc(103.5, -3.5, 1.8, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(103.5, -3.5, 1.1, 0, 7);
  ctx.fill();
  /* printed zaps near the head */
  ctx.strokeStyle = '#F2559A';
  ctx.lineWidth = 1;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  [
    [13, 12],
    [17, 20],
    [80, 27],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 1.5);
    ctx.lineTo(x + 2, y + 1);
    ctx.lineTo(x + 5.5, y - 0.5);
    ctx.stroke();
  });
  surgeryPatient(ctx);
  /* printed logo */
  ctx.save();
  ctx.translate(4, 145);
  ctx.rotate(-0.06);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.8;
  ctx.font = golfFont(6, 900);
  ctx.strokeText('Operation', 0, -0.4);
  ctx.fillStyle = '#E63E86';
  ctx.fillText('Operation', 0, -0.4);
  ctx.restore();

  AIL.forEach(A => {
    ctx.save();
    ctx.translate(A.p[0][0], A.p[0][1]);
    surgeryShape(ctx, A, 'rim');
    ctx.restore();
  });
  AIL.forEach(A => {
    ctx.save();
    ctx.translate(A.p[0][0], A.p[0][1]);
    surgeryShape(ctx, A, 'hole');
    ctx.restore();
  });
  return canvas;
}
/* slot half-width in screen px (calibrated in work/surgeon/uxfix.md: ~80% clean for careful drags) */
const SURGERY = { tolPx: 5.4 };
const surgeryTolerance = k => Math.max(1.4, SURGERY.tolPx / k);
function surgeryTweezers(ctx, x, y, ang, grip) {
  // board units; tip at x,y; prongs run toward ang
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const sp = grip ? 0.35 : 1.3;
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath();
  ctx.moveTo(1.5, 2.2);
  ctx.lineTo(26, 4.6);
  ctx.lineTo(26, 7);
  ctx.closePath();
  ctx.fill();
  [[-1], [1]].forEach(([s]) => {
    const gradient = ctx.createLinearGradient(0, s * sp, 0, s * (sp + 2.4));
    gradient.addColorStop(0, '#F4F7FA');
    gradient.addColorStop(1, '#8C96A0');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, s * sp * 0.25);
    ctx.lineTo(24, s * 2.1);
    ctx.lineTo(24, s * 3.4);
    ctx.lineTo(0.4, s * (sp * 0.25 + 0.7));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5E6670';
    ctx.lineWidth = 0.3;
    ctx.stroke();
  });
  const gradient = ctx.createLinearGradient(0, -3, 0, 3);
  gradient.addColorStop(0, '#FF9CC4');
  gradient.addColorStop(0.45, '#F2559A');
  gradient.addColorStop(1, '#C02F6E');
  ctx.fillStyle = gradient;
  roundedRect(ctx, 22, -3.6, 12, 7.2, 3.4);
  ctx.fill();
  ctx.strokeStyle = '#A32560';
  ctx.lineWidth = 0.35;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  roundedRect(ctx, 23.5, -2.8, 9, 1.3, 0.6);
  ctx.fill();
  ctx.restore();
}
function surgeryState(game) {
  let st = ui.g.sg;
  if (!st || st.id !== game.id)
    st = ui.g.sg = {
      id: game.id,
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
function surgerySync(state, game) {
  const key = game.card ? game.card.i + '-' + game.turn + '-' + game.left.length : '';
  if (key !== state.key) {
    state.key = key;
    state.piece = game.card ? [...AIL[game.card.i].p[0]] : null;
    state.done = false;
    state.drag = null;
    state.back = null;
    state.buzz = 0;
    state.newT = performance.now();
    surgeryReplay(state, game);
  } else surgeryReplay(state, game);
  state.dirty = 3;
}
function surgeryFrame(state, game) {
  const view = surgeryView,
    ctx = view.ctx,
    width = view.W,
    height = view.H,
    dpr = view.dpr,
    time = performance.now();
  if (!ctx || !width) return;
  const dt = Math.min(0.05, (time - (state.lt || time)) / 1000);
  state.lt = time;
  surgeryCam(state, game, dt, time);
  const bz = state.buzz > 0 ? time - state.buzz : -1;
  if (bz > 700) {
    state.buzz = 0;
  }
  const { k, ox, oy } = surgeryGeo();
  /* a piece sliding back to its cavity (after a buzz, or a drag that let go early): 300ms ease-out */
  if (state.back) {
    const back = state.back,
      q = Math.min(1, (time - back.t0) / 300),
      eased = 1 - Math.pow(1 - q, 3);
    state.piece = [back.x0 + (back.x1 - back.x0) * eased, back.y0 + (back.y1 - back.y0) * eased];
    if (q >= 1) {
      state.piece = [back.x1, back.y1];
      state.back = null;
      if (back.cb) back.cb();
    }
  }
  const ck = width + 'x' + height + 'x' + dpr + 'x' + SURGERY.tolPx;
  if (view.ck !== ck) {
    view.cache = surgeryBoard(width, height, Math.min(3, dpr * 1.5));
    view.ck = ck;
  }
  const camera = view.cam;
  ctx.setTransform(dpr * camera.s, 0, 0, dpr * camera.s, dpr * camera.x, dpr * camera.y);
  ctx.drawImage(view.cache, 0, 0, width, height);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  const left = game.left || [],
    act = game.card && game.status === 'active' ? game.card.i : null,
    mine = game.status === 'active' && game.turn === me;
  /* nose: lights up red on a buzz */
  const noseBuzz = bz >= 0 && bz < 700;
  const hasBear = !!SURGERY_BEAR(),
    noseY = hasBear ? 24 : 28.5;
  if (noseBuzz) {
    const gradient = ctx.createRadialGradient(50, noseY, 1, 50, noseY, 16);
    gradient.addColorStop(0, 'rgba(255,40,40,.75)');
    gradient.addColorStop(1, 'rgba(255,40,40,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(50, noseY, 16, 0, 7);
    ctx.fill();
  }
  if (!hasBear || noseBuzz) {
    const gradient = ctx.createRadialGradient(48.6, noseY - 1.5, 0.5, 50, noseY, 5);
    gradient.addColorStop(0, noseBuzz ? '#FFE0E0' : '#FF8A8E');
    gradient.addColorStop(0.35, noseBuzz ? '#FF3030' : '#E3242B');
    gradient.addColorStop(1, noseBuzz ? '#C00000' : '#9E1015');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(50, noseY, hasBear ? 3.7 : 4.6, hasBear ? 2.7 : 4.6, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#3A1E10';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath();
    ctx.ellipse(48.4, noseY - 1.2, 1.4, 1, -0.5, 0, 7);
    ctx.fill();
  }
  /* pieces sitting in their cavities */
  const T9 = surgeryTolerance(surgeryFullView().k),
    replay = state.rp,
    replayTime = replay ? time - replay.t0 : 0;
  let rt = null;
  AIL.forEach((A, i) => {
    if (!left.includes(i) && !(replay && replay.i === i) && !(state.fly && state.fly.i === i))
      surgeryPlaster(ctx, A, i);
  });
  if (replay) {
    surgerySlot(ctx, AIL[replay.i], T9, Math.min(1, replayTime / 350));
  } else if (act != null && (mine || state.fly))
    surgerySlot(ctx, AIL[act], T9, state.fly ? 1 : Math.max(0.02, Math.min(1, (time - (state.newT || 0) - 300) / 420)));
  AIL.forEach((A, i) => {
    if (replay && i === replay.i) return;
    if (!left.includes(i)) return;
    if (i === act && state.piece && (state.drag || state.fly || state.done)) return;
    ctx.save();
    ctx.translate(A.p[0][0], A.p[0][1]);
    surgeryShape(ctx, A, 'piece', 0.86);
    ctx.restore();
    if (i === act && game.status === 'active' && !replay) {
      const pr = state.drag || state.back || bz >= 0 ? 1 : (Math.sin(time / 300) + 1) / 2;
      ctx.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * pr})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(A.p[0][0], A.p[0][1], A.s * 12 + 1 + pr * 1.2, 0, 7);
      ctx.stroke();
    }
  });
  /* the place to drag it to stands over all other pieces */
  if (act != null && mine && !replay && !state.fly && !state.done && game.status === 'active' && left.includes(act))
    surgeryGoal(ctx, AIL[act].p[AIL[act].p.length - 1], time);
  /* the active piece in the tweezers */
  let tip = null;
  if (replay) {
    const A = AIL[replay.i],
      q0 = Math.max(0, Math.min(1, (replayTime - 520) / (replay.T - 560))),
      q = q0 * q0 * (3 - 2 * q0) * (replay.ok ? 1 : 0.62),
      surgery = surgeryAt(A.p, q);
    surgery[0] += Math.sin(replayTime / 70) * 0.35;
    surgery[1] += Math.cos(replayTime / 90) * 0.35;
    rt = surgery;
    ctx.save();
    ctx.translate(surgery[0] - 0.4, surgery[1] - 0.8);
    surgeryShape(ctx, A, 'piece', 0.86);
    ctx.restore();
    if (replayTime >= replay.T) {
      state.rp = null;
      state.newT = time;
      if (replay.ok) {
        state.joy = time;
        const e = surgeryGeo();
        state.fly = {
          i: replay.i,
          t0: time,
          x0: surgery[0],
          y0: surgery[1],
          sx: surgery[0] * e.k + e.ox,
          sy: surgery[1] * e.k + e.oy,
          cb() {},
        };
        playSurgerySound('ok');
      } else {
        state.buzz = time;
        playSurgerySound('buzz');
      }
    }
  }
  if (rt) tip = rt;
  else if (act != null && state.piece && !state.fly && (state.drag || state.back || bz >= 0)) {
    const ailment = AIL[act];
    tip = state.piece;
    ctx.save();
    ctx.translate(tip[0] + 0.8, tip[1] + 1.6);
    ctx.globalAlpha = 0.25;
    ctx.scale(1, 1);
    surgeryShape(ctx, { ...ailment, col: ['#000'] }, 'piece', 0.86);
    ctx.restore();
    ctx.save();
    ctx.translate(tip[0] - 0.4, tip[1] - 0.8);
    surgeryShape(ctx, ailment, 'piece', 0.86);
    ctx.restore();
    if (state.drag && state.near) {
      const pulse = 0.55 + 0.45 * Math.sin(time / 90);
      ctx.save();
      ctx.globalAlpha = 0.55 * pulse;
      const gradient = ctx.createRadialGradient(tip[0], tip[1], 1, tip[0], tip[1], 9);
      gradient.addColorStop(0, 'rgba(255,60,40,.0)');
      gradient.addColorStop(0.55, 'rgba(255,60,40,.55)');
      gradient.addColorStop(1, 'rgba(255,60,40,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], 9, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  }
  if (state.fly) {
    const fly = state.fly,
      q = Math.min(1, (time - fly.t0) / 450),
      eased = 1 - Math.pow(1 - q, 3),
      sx = fly.sx + (width / 2 - fly.sx) * eased,
      sy = fly.sy + (height - SURGERY_KEYS.tray / 2 - fly.sy) * eased - Math.sin(q * Math.PI) * 70,
      x = (sx - ox) / k,
      y = (sy - oy) / k;
    ctx.save();
    ctx.translate(x, y);
    surgeryShape(ctx, AIL[fly.i], 'piece', 0.86 * (1 + Math.sin(q * Math.PI) * 0.5) * (1 - 0.25 * eased));
    ctx.restore();
    tip = [x, y];
    if (q >= 1) {
      const cb = fly.cb;
      state.fly = null;
      cb && cb();
    }
  }
  surgeryFace(ctx, state, tip || (mine && act != null ? AIL[act].p[0] : null), time);
  /* wire + tweezers */
  const rest = [104, 118],
    tipPoint = tip || (mine && act != null && !replay ? [AIL[act].p[0][0] + 7, AIL[act].p[0][1] - 7] : rest),
    ang = -0.7 - (tipPoint[0] > 70 ? 0 : 0.15);
  const hx = tipPoint[0] + Math.cos(ang) * 34,
    hy = tipPoint[1] + Math.sin(ang) * 34;
  ctx.strokeStyle = '#E8488A';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(103.5, -3.5);
  ctx.bezierCurveTo(116, -14, Math.max(hx, 40) + 30, hy - 28, hx, hy);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 0.3;
  ctx.stroke();
  surgeryTweezers(ctx, tipPoint[0], tipPoint[1], ang, !!tip);
  /* first-time hint: a finger traces the slot until this phone has removed a piece */
  if (
    mine &&
    act != null &&
    !replay &&
    !state.drag &&
    !state.done &&
    !state.fly &&
    time - (state.newT || 0) > 900 &&
    surgeryStore('gn2-sg-ok') !== '1'
  ) {
    const P = AIL[act].p,
      q = (time / 1600) % 1,
      segs = P.length - 1,
      u = Math.min(0.999, q * 1.15) * segs,
      j = Math.floor(u),
      f = u - j,
      fx = P[j][0] + (P[j + 1][0] - P[j][0]) * f,
      fy = P[j][1] + (P[j + 1][1] - P[j][1]) * f;
    ctx.globalAlpha = q < 0.1 ? q / 0.1 : q > 0.85 ? (1 - q) / 0.15 : 1;
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.strokeStyle = 'rgba(20,30,40,.85)';
    ctx.lineWidth = 2.2 / k;
    ctx.beginPath();
    ctx.arc(fx, fy, 11 / k, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(20,30,40,.85)';
    ctx.beginPath();
    ctx.arc(fx, fy, 4 / k, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  /*
   * loupe: while dragging, a 2.2x view of the tip floats above the finger so the finger never hides
   * the slot.
   *     Drawn from the cached board plus the piece and tweezers again (no read-back of the live
   *     canvas, which stalls on phones).
   */
  if (state.drag && state.piece && act != null) {
    const px = ox + state.piece[0] * k,
      py = oy + state.piece[1] * k,
      lensRadius = 40,
      magnify = 1.5;
    let lx = px,
      ly = py - lensRadius - 44;
    if (ly < lensRadius + 4) {
      ly = py + lensRadius + 44;
    }
    lx = Math.max(lensRadius + 4, Math.min(width - lensRadius - 4, lx));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, lensRadius, 0, 7);
    ctx.clip();
    const cd = view.cache.width / width,
      sw = (2 * lensRadius) / magnify / camera.s,
      qx = (px - camera.x) / camera.s,
      qy = (py - camera.y) / camera.s;
    ctx.drawImage(
      view.cache,
      (qx - sw / 2) * cd,
      (qy - sw / 2) * cd,
      sw * cd,
      sw * cd,
      lx - lensRadius,
      ly - lensRadius,
      2 * lensRadius,
      2 * lensRadius,
    );
    ctx.setTransform(
      dpr * k * magnify,
      0,
      0,
      dpr * k * magnify,
      dpr * (lx - px * magnify + ox * magnify),
      dpr * (ly - py * magnify + oy * magnify),
    );
    const ailment = AIL[act];
    surgerySlot(ctx, ailment, T9, 1);
    surgeryGoal(ctx, ailment.p[ailment.p.length - 1], time);
    ctx.save();
    ctx.translate(state.piece[0] + 0.8, state.piece[1] + 1.6);
    ctx.globalAlpha = 0.25;
    surgeryShape(ctx, { ...ailment, col: ['#000'] }, 'piece', 0.86);
    ctx.restore();
    ctx.save();
    ctx.translate(state.piece[0] - 0.4, state.piece[1] - 0.8);
    surgeryShape(ctx, ailment, 'piece', 0.86);
    ctx.restore();
    surgeryTweezers(ctx, state.piece[0], state.piece[1], ang, true);
    ctx.restore();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(lx, ly, lensRadius, 0, 7);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(0,40,60,.5)';
    ctx.beginPath();
    ctx.arc(lx, ly, lensRadius + 1.5, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx - 6, ly);
    ctx.lineTo(lx + 6, ly);
    ctx.moveTo(lx, ly - 6);
    ctx.lineTo(lx, ly + 6);
    ctx.stroke();
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  }
  if (camera.q > 0.01) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = ctx.createLinearGradient(0, 0, 0, 126);
    gradient.addColorStop(0, `rgba(207,241,241,${0.96 * camera.q})`);
    gradient.addColorStop(0.66, `rgba(207,241,241,${0.86 * camera.q})`);
    gradient.addColorStop(1, 'rgba(207,241,241,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, 126);
  }
  /* tray: removed pieces */
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ty = height - SURGERY_KEYS.tray + 4,
    tx = 10,
    trayWidth = width - 20,
    trayHeight = SURGERY_KEYS.tray - 12;
  ctx.fillStyle = 'rgba(0,40,60,.22)';
  roundedRect(ctx, tx + 2, ty + 4, trayWidth, trayHeight, 12);
  ctx.fill();
  let gradient = ctx.createLinearGradient(0, ty, 0, ty + trayHeight);
  gradient.addColorStop(0, '#FFFFFF');
  gradient.addColorStop(1, '#F3B4D0');
  ctx.fillStyle = gradient;
  roundedRect(ctx, tx, ty, trayWidth, trayHeight, 12);
  ctx.fill();
  gradient = ctx.createLinearGradient(0, ty + 5, 0, ty + trayHeight - 5);
  gradient.addColorStop(0, '#F7CFE0');
  gradient.addColorStop(1, '#FFE3EF');
  ctx.fillStyle = gradient;
  roundedRect(ctx, tx + 6, ty + 5, trayWidth - 12, trayHeight - 10, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.7)';
  ctx.lineWidth = 1;
  roundedRect(ctx, tx + 0.5, ty + 0.5, trayWidth - 1, trayHeight - 1, 12);
  ctx.stroke();
  const gone = AIL.map((_, i) => i).filter(i => !left.includes(i) && !(state.fly && state.fly.i === i));
  if (!gone.length) {
    ctx.fillStyle = '#7A2C52';
    ctx.font = golfFont(13, 600);
    ctx.textAlign = 'center';
    ctx.fillText(
      mine ? 'Drag the glowing piece out to the green dot' : 'Removed pieces go on this tray',
      width / 2,
      ty + trayHeight / 2 + 4,
    );
    ctx.textAlign = 'left';
  } else {
    const count = gone.length,
      step = Math.min(36, (trayWidth - 24) / Math.max(count, 1)),
      pk = Math.min(2.6, (trayHeight - 12) / 22);
    gone.forEach((i, j) => {
      ctx.save();
      ctx.setTransform(dpr * pk, 0, 0, dpr * pk, dpr * (tx + 12 + step * (j + 0.5)), dpr * (ty + trayHeight / 2));
      ctx.rotate(j % 2 ? 0.2 : -0.15);
      surgeryShape(ctx, { ...AIL[i], ol: 'rgba(122,44,82,.8)' }, 'piece', (0.78 / AIL[i].s) * 0.98);
      ctx.restore();
    });
  }
  /* buzz: ONE red flash on the edges (200ms, ease-out) and a still BZZZT for 600ms; nothing shakes */
  if (bz >= 0 && bz < 200) {
    const a = 0.5 * (1 - bz / 200);
    ctx.fillStyle = `rgba(255,30,30,${a.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }
  if (bz >= 0 && bz < 600) {
    ctx.save();
    ctx.font = golfFont(34, 900);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#7A0008';
    ctx.lineWidth = 6;
    ctx.globalAlpha = bz > 450 ? (600 - bz) / 150 : 1;
    ctx.translate(width / 2, height * 0.5);
    ctx.strokeText('BZZZT!', 0, 0);
    ctx.fillStyle = '#FF2A2A';
    ctx.fillText('BZZZT!', 0, 0);
    ctx.restore();
  }
  {
    const element = view.el.parentNode;
    if (element && element.classList.contains('rp') !== !!replay) element.classList.toggle('rp', !!replay);
    if (replay) {
      const t = `${nameOf(replay.by)} is operating`;
      ctx.font = golfFont(15, 800);
      const w9 = ctx.measureText(t).width + 34;
      ctx.fillStyle = 'rgba(42,45,58,.88)';
      roundedRect(ctx, (width - w9) / 2, 24, w9, 34, 17);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText(t, width / 2, 46);
      ctx.textAlign = 'left';
    }
  }
  /* sent: one small chip for 0.8s after my move */
  if (state.sentT && !game.bot && time - state.sentT < 800) {
    ctx.font = '900 12px Nunito,system-ui,sans-serif';
    const w2 = 70,
      x2 = (width - w2) / 2;
    ctx.fillStyle = 'rgba(52,199,89,.92)';
    roundedRect(ctx, x2, SURGERY_KEYS.top - 30, w2, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText('Sent', width / 2, SURGERY_KEYS.top - 12);
    ctx.textAlign = 'left';
  }
  if (game.status === 'done' && !state.fly) {
    ctx.save();
    ctx.font = golfFont(26, 900);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0A5A2E';
    ctx.lineWidth = 5;
    ctx.translate(width / 2, oy + 75 * k);
    ctx.rotate(-0.08);
    ctx.strokeText('ALL CLEAR!', 0, 0);
    ctx.fillStyle = '#34C759';
    ctx.fillText('ALL CLEAR!', 0, 0);
    ctx.restore();
  }
}
function surgeryPoint(event) {
  const rect = surgeryView.rect || (surgeryView.rect = surgeryView.el.getBoundingClientRect()),
    { k, ox, oy } = surgeryGeo();
  return { x: (event.clientX - rect.left - ox) / k, y: (event.clientY - rect.top - oy) / k, k };
}
function surgeryBind(element) {
  element.addEventListener('pointerdown', event => {
    const game = cur(),
      state = ui.g.sg;
    if (!game || game.type !== 'surgeon' || !state || state.id !== game.id) return;
    event.preventDefault();
    if (
      game.turn !== me ||
      game.status !== 'active' ||
      !state.piece ||
      state.done ||
      state.fly ||
      state.rp ||
      state.drag ||
      state.back
    )
      return;
    surgeryView.rect = element.getBoundingClientRect();
    const p = surgeryPoint(event);
    if (Math.hypot(p.x - state.piece[0], p.y - state.piece[1]) * p.k < Math.max(30, AIL[game.card.i].s * 12 * p.k)) {
      state.drag = { id: event.pointerId, ox: state.piece[0] - p.x, oy: state.piece[1] - p.y };
      attempt(() => element.setPointerCapture(event.pointerId));
      drag = { sg: 1 };
      navigator.vibrate(6);
    }
  });
  element.addEventListener('pointermove', event => {
    const game = cur(),
      state = ui.g.sg;
    if (!state || !state.drag || !game || !game.card || event.pointerId !== state.drag.id) return;
    event.preventDefault();
    const p = surgeryPoint(event),
      ailment = AIL[game.card.i],
      tol = surgeryTolerance(surgeryFullView().k),
      x = p.x + state.drag.ox,
      y = p.y + state.drag.oy,
      end = ailment.p[ailment.p.length - 1],
      win = Math.max(2.4, 9 / p.k);
    const n = Math.ceil(Math.hypot(x - state.piece[0], y - state.piece[1]) / 0.4);
    for (let s = 1; s <= n; s++) {
      const ix = state.piece[0] + ((x - state.piece[0]) * s) / n,
        iy = state.piece[1] + ((y - state.piece[1]) * s) / n;
      if (Math.hypot(ix - end[0], iy - end[1]) < win) {
        state.piece = [ix, iy];
        state.drag = null;
        state.done = true;
        playSurgerySound('ok');
        playEffect('pop');
        throwConfetti(40);
        navigator.vibrate(20);
        surgeryStore('gn2-sg-ok', '1');
        {
          const e = surgeryGeo();
          state.fsx = ix * e.k + e.ox;
          state.fsy = iy * e.k + e.oy;
        }
        state.joy = performance.now();
        state.fly = {
          i: game.card.i,
          t0: performance.now(),
          x0: ix,
          y0: iy,
          sx: state.fsx,
          sy: state.fsy,
          cb: () => G.surgeon.result(cur() || game, true),
        };
        return;
      }
      if (!surgeryInside(ailment, ix, iy, tol)) {
        /* touched the metal: one flash, nose lights, then the piece slides home and the turn passes */
        state.piece = [ix, iy];
        state.drag = null;
        state.buzz = performance.now();
        state.done = true;
        playSurgerySound('buzz');
        navigator.vibrate([80, 40, 140]);
        const c0 = ailment.p[0];
        setTimeout(() => {
          if (ui.g.sg === state)
            state.back = {
              t0: performance.now(),
              x0: ix,
              y0: iy,
              x1: c0[0],
              y1: c0[1],
              cb: () => G.surgeon.result(cur() || game, false),
            };
        }, 220);
        return;
      }
    }
    state.piece = [x, y];
    // near the metal: the rim glows so a buzz never feels unfair
    state.near = !surgeryInside(ailment, x, y, tol * 0.45);
  });
  /* let go early (or the system cancels the touch): the piece slides back from the last point, no penalty */
  const onRelease = event => {
    const state = ui.g.sg;
    if (drag && drag.sg) {
      drag = null;
      if (ui.needRender) {
        ui.needRender = false;
        setTimeout(() => {
          render();
        }, 60);
      }
    }
    if (state && state.drag && (event.pointerId == null || event.pointerId === state.drag.id)) {
      state.drag = null;
      const game = cur();
      if (game && game.card) {
        const c0 = AIL[game.card.i].p[0];
        state.back = { t0: performance.now(), x0: state.piece[0], y0: state.piece[1], x1: c0[0], y1: c0[1] };
      }
    }
  };
  element.addEventListener('pointerup', onRelease);
  element.addEventListener('pointercancel', onRelease);
  element.addEventListener('lostpointercapture', onRelease);
}
function surgeryLoop() {
  const view = surgeryView,
    game = cur(),
    state = ui.g.sg;
  if (!view.el || !view.el.isConnected || !game || game.type !== 'surgeon' || !state || state.id !== game.id) {
    view.run = false;
    return;
  }
  view.el.parentNode.classList.toggle('sgplaying', game.status === 'done' && !!(state.rp || state.fly));
  const time = performance.now(),
    mine = game.status === 'active' && game.turn === me,
    busy =
      state.drag ||
      state.rp ||
      (state.joy && time - state.joy < 1700) ||
      (view.cam && view.cam.q > 0) ||
      time % 3700 < 200 ||
      time % 240 < 17 ||
      state.fly ||
      state.back ||
      state.buzz > 0 ||
      state.dirty > 0 ||
      (state.sentT && time - state.sentT < 900) ||
      (mine && state.piece && !state.done);
  if (busy) {
    if (state.dirty > 0) state.dirty--;
    const startTime = performance.now();
    try {
      surgeryFrame(state, game);
    } catch (err) {
      console.error(err);
    }
    const ft = performance.now() - startTime;
    (view.ft || (view.ft = [])).push(ft);
    if (view.ft.length > 900) view.ft.shift();
  } else state.lt = time;
  requestAnimationFrame(surgeryLoop);
}
function surgeryMount(game) {
  const host = document.getElementById('sg-stage');
  if (!host) return;
  const st = surgeryState(game),
    view = surgeryView;
  surgerySync(st, game);
  const wrap = host.closest('.wrap'),
    height = host.getBoundingClientRect().height,
    bot = wrap ? wrap.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
  const h = Math.max(300, Math.floor(height + (innerHeight - bot) - 1));
  host.style.height = h + 'px';
  if (!view.el) {
    view.el = document.createElement('canvas');
    view.el.className = 'sgcv';
    view.el.setAttribute('aria-label', 'Patient board');
    view.ctx = view.el.getContext('2d');
    surgeryBind(view.el);
  }
  if (view.el.parentNode !== host) host.insertBefore(view.el, host.firstChild);
  view.rect = null;
  const width = host.clientWidth,
    dpr = Math.min(2, window.devicePixelRatio || 1);
  if (view.W !== width || view.H !== h || view.dpr !== dpr) {
    view.W = width;
    view.H = h;
    view.dpr = dpr;
    view.el.width = Math.round(width * dpr);
    view.el.height = Math.round(h * dpr);
    view.el.style.width = width + 'px';
    view.el.style.height = h + 'px';
  }
  if (!view.run) {
    view.run = true;
    requestAnimationFrame(surgeryLoop);
  }
}

/* the result card waits until the last piece has been pulled out and has dropped into the tray */
holdResultCard('surgeon', game => {
  const state = ui.g.sg,
    still = state && state.id === game.id && (state.rp || state.fly);
  return !!still && performance.now() - still.t0 < 5000;
});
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
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `${game.left.length} ailments left`,
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      A = game.card ? AIL[game.card.i] : null,
      opp = other(me),
      done = game.status === 'done';
    const av = (p, lab) =>
      `<div class="sgav ${p}${!done && game.turn === p ? ' on' : ''}"><i class="chface">${CH.mini(p)}</i><span>${lab}</span><b>$${game.money[p]}</b></div>`;
    let mid;
    if (done)
      mid =
        game.winner === 'tie'
          ? `<div class="sgcap tie">It’s a tie!</div>`
          : game.winner === me
            ? `<div class="sgcap win">You won!</div>`
            : `<div class="sgcap lose">${nameHtml(game.winner)} won!</div>`;
    else
      mid = `<div class="sgdoc${game.card.special ? ' sp' : ''}"><small>${game.card.special ? 'Specialist · double fee' : 'Doctor card'}</small><b>${A.n}</b><span>$${A.fee * (game.card.special ? 2 : 1)}</span></div>${can ? `<div class="sgcap go">${game.card.special ? 'Your shot for double!' : 'Your turn · drag it out'}</div>` : `<div class="sgcap wait">${esc(nameOf(game.turn))} is operating…</div>`}`;
    /* what happened since my last go, and why a card pays double */
    const latest = (game.log || [])[0];
    let rc = '';
    if (!done && game.card.special && latest && /buzzed/.test(latest.t))
      rc =
        latest.by === me
          ? `You buzzed. ${esc(nameOf(game.turn))} can win double`
          : `${esc(nameOf(latest.by))} buzzed, so it pays double`;
    else if (!done && latest && latest.by !== me)
      rc = esc(latest.t)
        .replace(' removed the ', ' got the ')
        .replace(/\(\+\$(\d+)\)$/, '+$$$1');
    if (rc) mid += `<div class="sgrecap">${rc}</div>`;
    return `${head('Operation')}<div class="sgst" id="sg-stage"><div class="sghud">${av(me, 'You')}<div class="sgmid">${mid}</div>${av(opp, nameHtml(opp))}</div></div>
      ${
        (game.log || []).length
          ? `<div class="panel logp"><ul class="log">${game.log
              .slice(0, 8)
              .map(e => `<li class="${e.by}">${esc(e.t)}</li>`)
              .join('')}</ul></div>`
          : ''
      }${done ? `<div class="actionbar sgbar">${doneRow(game)}</div>` : ''}`;
  },
  after(game) {
    surgeryMount(game);
  },
  async result(game, ok) {
    if (!game || game.type !== 'surgeon' || !game.card) return;
    const A = AIL[game.card.i],
      fee = A.fee * (game.card.special ? 2 : 1),
      opp = other(me);
    if (ok) {
      const left = game.left.filter(i => i !== game.card.i);
      const patch = {
        left,
        money: { [me]: game.money[me] + fee },
        turn: opp,
        log: [{ by: me, t: `${nameOf(me)} removed the ${A.n} (+$${fee})` }, ...(game.log || [])].slice(0, 20),
      };
      if (!left.length) {
        const m = { ...game.money, [me]: game.money[me] + fee };
        patch.status = 'done';
        patch.winner = m.p1 === m.p2 ? 'tie' : m.p1 > m.p2 ? 'p1' : 'p2';
        patch.card = null;
      } else patch.card = drawCard(left, null);
      await upd(game, patch);
    } else {
      await upd(game, {
        turn: opp,
        card: drawCard(game.left, game.card.i),
        log: [{ by: me, t: `${nameOf(me)} buzzed on the ${A.n}` }, ...(game.log || [])].slice(0, 20),
      });
    }
    const state = ui.g.sg;
    if (state && state.id === game.id && !game.bot) state.sentT = performance.now();
  },
  async act(a) {
    if (a === 'surgeon-start' || a === 'surgeon-again') return this.start();
  },
};
