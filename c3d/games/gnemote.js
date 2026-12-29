// gnemote.js: shop victory moves (emotes) for the 3D characters, built as animation clips on top of the idle pose.
// Each move = keyframes of bone turns in degrees about the BODY axes (x = lateral, y = up, z = forward)
// plus hips lift (h, in body units) / hips slide (zb = forward). install(G, P) once after the first person exists,
// install(G, P, name) for one shop move.
import { addMove, mirror as mirrorMove } from './gnmoves.js';
const D = Math.PI / 180;
// keyframe: [time 0..1, { bone: [x, y, z] }, { h, zb, xb }]
// shrug: shoulders up to the ears, elbows at the sides, forearms out, palms up, head tilt
function SH(k) {
  return {
    shoulderL: [0, 0, 32 * k],
    shoulderR: [0, 0, -32 * k],
    upper_armL: [-8, 0, 10],
    upper_armR: [-8, 0, -10],
    forearmL: [-78, 38 * k, 0],
    forearmR: [-78, -38 * k, 0],
    handL: [0, 90, 10],
    handR: [0, -90, -10],
    spine: [-4, 0, 0],
    neck: [0, 0, 6 * k],
    head: [-6, 0, 14 * k],
  };
}
const HF = [-0.235, -0.237, -0.23, -0.218, -0.11, -0.026];
// seated poses for riding the shop karts (not shop moves)
const GA = 80;
const GRIP = (() => {
  const o = {};
  for (const s of ['L', 'R']) {
    for (const f of ['index', 'middle', 'ring', 'little']) {
      o[f + '1' + s] = [GA, 0, 0];
      o[f + '2' + s] = [GA, 0, 0];
    }
    o['thumb1' + s] = [GA * 0.4, 0, 0];
    o['thumb2' + s] = [GA * 0.5, 0, 0];
  }
  return o;
})();
const DK = {
  thighL: [-80, 0, 6],
  thighR: [-80, 0, -6],
  shinL: [38, 0, 0],
  shinR: [38, 0, 0],
  footL: [-20, 0, 0],
  footR: [-20, 0, 0],
  upper_armL: [-48, 0, 12],
  upper_armR: [-48, 0, -12],
  forearmL: [-40, -10, 0],
  forearmR: [-40, 10, 0],
  spine: [-4, 0, 0],
};
const DM = {
  thighL: [-62, 0, 18],
  thighR: [-62, 0, -18],
  shinL: [78, 0, 0],
  shinR: [78, 0, 0],
  footL: [-10, 0, 0],
  footR: [-10, 0, 0],
  upper_armL: [-78, 0, 14],
  upper_armR: [-78, 0, -14],
  forearmL: [-14, -8, 0],
  forearmR: [-14, 8, 0],
  spine: [16, 0, 0],
  chest: [6, 0, 0],
  neck: [-10, 0, 0],
  head: [-10, 0, 0],
};
const DS = {
  thighL: [-52, 0, 9],
  thighR: [-52, 0, -9],
  shinL: [46, 0, 0],
  shinR: [46, 0, 0],
  footL: [0, 0, 0],
  footR: [0, 0, 0],
  upper_armL: [-80, 0, 12],
  upper_armR: [-80, 0, -12],
  forearmL: [-10, -8, 0],
  forearmR: [-10, 8, 0],
  spine: [10, 0, 0],
};
/*
 * Dances written as poses instead of angles. A pose says where things are, in the body frame (x = the
 * character's left, y = up, z = forward, body height 1): uL/fL/uR/fR = the way the upper arm and forearm
 * point, hp = how far the hips move, aL/aR = foot [sideways, forward, lift, heel up (deg), toes out (deg)],
 * hips/spine/chest/neck/head/handL/handR = turns in degrees. `dance` runs a smooth curve through the poses
 * and works out the joints for every frame, so a planted foot stays planted.
 */
const V3 = {
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  add: (a, b) => a.map((v, i) => v + b[i]),
  sub: (a, b) => a.map((v, i) => v - b[i]),
  unit: a => {
    const l = Math.hypot(...a) || 1;
    return a.map(v => v / l);
  },
};
const mulM = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const mulV = (A, v) => A.map(r => V3.dot(r, v));
const flip = A => [0, 1, 2].map(i => A.map(r => r[i]));
/* turns [x, y, z] in degrees, x first and z last: the order the keyframes use */
const eulerM = ([x, y, z]) => {
  const [a, b, c] = [x * D, y * D, z * D],
    Rx = [
      [1, 0, 0],
      [0, Math.cos(a), -Math.sin(a)],
      [0, Math.sin(a), Math.cos(a)],
    ],
    Ry = [
      [Math.cos(b), 0, Math.sin(b)],
      [0, 1, 0],
      [-Math.sin(b), 0, Math.cos(b)],
    ],
    Rz = [
      [Math.cos(c), -Math.sin(c), 0],
      [Math.sin(c), Math.cos(c), 0],
      [0, 0, 1],
    ];
  return mulM(Rz, mulM(Ry, Rx));
};
const anglesOf = m => [
  Math.atan2(m[2][1], m[2][2]) / D,
  Math.asin(Math.max(-1, Math.min(1, -m[2][0]))) / D,
  Math.atan2(m[1][0], m[0][0]) / D,
];
/* the shortest turn from direction a to direction b */
const turnTo = (a, b) => {
  a = V3.unit(a);
  b = V3.unit(b);
  const [x, y, z] = V3.cross(a, b),
    c = V3.dot(a, b),
    k = 1 / Math.max(1e-4, 1 + c);
  return [
    [c + x * x * k, x * y * k - z, x * z * k + y],
    [x * y * k + z, c + y * y * k, y * z * k - x],
    [x * z * k - y, y * z * k + x, c + z * z * k],
  ];
};
/* the skeleton standing still: hips, hip joint, bones and ankles */
const STAND = {
  hips: [0, -0.34, 0],
  joint: [0.042, 0.006, 0.021],
  thigh: [0.002, -0.122, -0.01],
  shin: [0.019, -0.145, -0.015],
  ankle: [0.063, -0.601, -0.004],
  upper: [0.04, -0.079, -0.004],
  fore: [0.041, -0.106, -0.004],
};
const REST_POSE = {
  uL: [0.4, -0.79, -0.04],
  uR: [-0.4, -0.79, -0.04],
  fL: [0.41, -1.06, -0.04],
  fR: [-0.41, -1.06, -0.04],
  aL: [0, 0, 0, 0, 0],
  aR: [0, 0, 0, 0, 0],
  hp: [0, 0, 0],
  hips: [0, 0, 0],
};
const REACH = 0.997;
/* one leg: thigh, shin and foot turns that put the ankle where the pose wants it */
function legTurns(sg, hipsM, hp, [ax, az, lift, heel, out]) {
  const side = v => [v[0] * sg, v[1], v[2]],
    th = side(STAND.thigh),
    sh = side(STAND.shin),
    r = heel * D;
  const ankle = V3.add(side(STAND.ankle), [ax, lift + 0.1 * Math.sin(r), az + 0.06 * (1 - Math.cos(r))]);
  const joint = V3.add(V3.add(STAND.hips, hp), mulV(hipsM, side(STAND.joint)));
  const want = mulV(flip(hipsM), V3.sub(ankle, joint)),
    longest = Math.hypot(...V3.add(th, sh)) * REACH,
    far = Math.min(Math.hypot(...want), longest);
  let lo = 0,
    hi = 150;
  const reach = s => V3.add(th, mulV(eulerM([s, 0, 0]), sh));
  for (let i = 0; i < 24; i++) {
    const s = (lo + hi) / 2;
    if (Math.hypot(...reach(s)) > far) lo = s;
    else hi = s;
  }
  const knee = (lo + hi) / 2,
    w = reach(knee),
    u = V3.unit(want).map(v => v * Math.hypot(...w));
  const t = Math.asin(Math.max(-1, Math.min(1, u[2] / Math.hypot(w[1], w[2])))) - Math.atan2(w[2], -w[1]),
    pitch = [-t / D, 0, 0],
    p = mulV(eulerM(pitch), w),
    roll = (Math.atan2(u[0], -u[1]) - Math.atan2(p[0], -p[1])) / D;
  const thigh = [pitch[0], 0, roll],
    chain = mulM(hipsM, mulM(eulerM(thigh), eulerM([knee, 0, 0]))),
    foot = mulM(flip(chain), eulerM([heel, out * sg, 0]));
  return [thigh, [knee, 0, 0], anglesOf(foot)];
}
function solve(p) {
  const o = {},
    at = {};
  for (const n of ['spine', 'chest', 'neck', 'head', 'handL', 'handR', 'shoulderL', 'shoulderR']) if (p[n]) o[n] = p[n];
  o.hips = p.hips;
  const hipsM = eulerM(p.hips);
  for (const [s, sg] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const [t, k, f] = legTurns(sg, hipsM, p.hp, p['a' + s]);
    o['thigh' + s] = t;
    o['shin' + s] = k;
    o['foot' + s] = f;
    const side = v => [v[0] * sg, v[1], v[2]],
      up = turnTo(side(STAND.upper), p['u' + s]),
      fo = turnTo(side(STAND.fore), mulV(flip(up), p['f' + s]));
    o['upper_arm' + s] = anglesOf(up);
    o['forearm' + s] = anglesOf(fo);
  }
  at.xb = p.hp[0];
  at.h = p.hp[1];
  at.zb = p.hp[2];
  return [o, at];
}
/* the same pose seen in a mirror */
function mirror(p) {
  const o = {};
  for (const k in p) {
    const v = p[k],
      n = /[LR]$/.test(k) ? k.slice(0, -1) + (k.endsWith('L') ? 'R' : 'L') : k;
    o[n] =
      /^[uf][LR]$/.test(k) || k === 'hp'
        ? [-v[0], v[1], v[2]]
        : /^a[LR]$/.test(k)
          ? [-v[0], ...v.slice(1)]
          : [v[0], -v[1], -v[2]];
  }
  return o;
}
/* fists = 'L', 'R', 'LR', and point = the hand whose first finger stays straight */
function hold(fists, point) {
  const o = {};
  for (const s of fists) {
    const sg = s === 'L' ? 1 : -1;
    for (const f of ['index', 'middle', 'ring', 'little']) {
      const curl = point === s && f === 'index' ? 22 : -72;
      o[f + '1' + s] = [0, 0, curl * sg];
      o[f + '2' + s] = [0, 0, curl * sg];
    }
  }
  return o;
}
function dance(sec, poses, fingers = {}) {
  const names = [...new Set(poses.flatMap(q => Object.keys(q[1])).concat(Object.keys(REST_POSE)))];
  const val = (i, n) => {
    const q = poses[Math.max(0, Math.min(poses.length - 1, i))][1][n];
    return q || REST_POSE[n] || [0, 0, 0];
  };
  const frames = Math.round(sec * 30),
    k = [];
  for (let f = 0; f <= frames; f++) {
    const t = f / frames;
    let i = 0;
    while (i < poses.length - 2 && poses[i + 1][0] < t) i++;
    const A = poses[i][0],
      B = poses[i + 1][0],
      v = Math.max(0, Math.min(1, (t - A) / (B - A))),
      before = poses[Math.max(0, i - 1)][0],
      after = poses[Math.min(poses.length - 1, i + 2)][0],
      p = {};
    for (const n of names) {
      const [a0, a, b, b3] = [val(i - 1, n), val(i, n), val(i + 1, n), val(i + 2, n)];
      p[n] = a.map((x, j) => {
        /* a curve through the poses that never swings past them: flat where a pose is a turning point */
        const d = (b[j] - x) / (B - A),
          d0 = A > before ? (x - a0[j]) / (A - before) : 0,
          d1 = after > B ? (b3[j] - b[j]) / (after - B) : 0,
          m = (g, h) => (g * h <= 0 ? 0 : (2 * g * h) / (g + h)),
          m0 = m(d0, d) * (B - A),
          m1 = m(d, d1) * (B - A),
          v2 = v * v,
          v3 = v2 * v;
        return (2 * v3 - 3 * v2 + 1) * x + (v3 - 2 * v2 + v) * m0 + (3 * v2 - 2 * v3) * b[j] + (v3 - v2) * m1;
      });
      /* an arm that turns right round goes through the front, never through the body */
      if (/^[uf][LR]$/.test(n)) p[n][2] += 1.6 * v * (1 - v) * (1 - V3.dot(V3.unit(a), V3.unit(b)));
    }
    const [bones, at] = solve(p),
      grip = Math.min(1, t * 8, (1 - t) * 8);
    for (const n in fingers) bones[n] = fingers[n].map(x => x * grip);
    k.push([t, bones, at]);
  }
  return { sec, hcr: 1, k };
}
const HAND_ON_HIP = { uL: [0.72, -0.62, -0.28], fL: [-0.62, -0.62, 0.4] };
/* repeat a list of [length, pose] and hand back [time, pose], with the plain stance first and last */
function beats(list, lead = 0.35, out = 0.4) {
  const total = lead + out + list.slice(1).reduce((s, q) => s + q[0], 0);
  let t = lead;
  const k = [[0, {}]];
  list.forEach((q, i) => {
    if (i) t += q[0];
    k.push([t / total, q[1]]);
  });
  k.push([1, {}]);
  return [total, k];
}
function DISCO() {
  const stance = { aL: [0.035, 0, 0, 0, 12], aR: [-0.035, 0, 0, 0, 12] };
  const high = {
      ...stance,
      ...HAND_ON_HIP,
      uR: [-0.62, 0.62, 0.42],
      fR: [-0.55, 0.8, 0.22],
      hp: [0.035, -0.012, 0],
      hips: [0, 6, 5],
      spine: [-2, -6, -9],
      chest: [0, -8, -4],
      head: [-10, -22, 6],
      aR: [-0.05, 0, 0, 22, 12],
    },
    low = {
      ...stance,
      ...HAND_ON_HIP,
      uR: [0.25, -0.7, 0.65],
      fR: [0.55, -0.65, 0.5],
      hp: [-0.03, -0.035, 0],
      hips: [0, -8, -5],
      spine: [6, 10, 6],
      chest: [4, 10, 3],
      head: [10, 14, 0],
      aL: [0.05, 0, 0, 22, 12],
    };
  const [sec, k] = beats([
    [0, high],
    [0.36, low],
    [0.36, high],
    [0.36, low],
    [0.4, mirror(high)],
    [0.36, mirror(low)],
    [0.36, mirror(high)],
    [0.36, mirror(low)],
    [0.42, high],
    [0.5, { ...high, hp: [0.038, -0.016, 0] }],
  ]);
  return dance(sec, k, hold('LR', 'R'));
}
function ROBOT() {
  const box = { uL: [0.62, -0.78, 0.1], uR: [-0.62, -0.78, 0.1] },
    fwd = 0.98;
  const a = { ...box, fL: [0, 0.05, fwd], fR: [0, 0.05, fwd], hp: [0, -0.01, 0] };
  const P = [
    a,
    { ...a, fL: [0.05, 1, 0.12], fR: [-0.05, -1, 0.12], head: [0, 30, 0], chest: [0, 10, 0], hp: [0, -0.02, 0] },
    { ...a, fL: [0.05, -1, 0.12], fR: [-0.05, 1, 0.12], head: [0, -30, 0], chest: [0, -10, 0], hp: [0, -0.004, 0] },
    { ...a, spine: [22, 0, 0], head: [10, 0, 0], fL: [0, -1, 0.2], fR: [0, -1, 0.2], hp: [0, -0.012, -0.02] },
    {
      ...a,
      spine: [0, 24, 0],
      head: [0, 16, 0],
      fL: [0, 0.05, fwd],
      fR: [0, 1, 0.12],
      uL: [0.9, 0, 0.2],
      aR: [0, 0, 0, 20, 0],
    },
    {
      ...a,
      spine: [0, -24, 0],
      head: [0, -16, 0],
      fL: [0, 1, 0.12],
      fR: [0, 0.05, fwd],
      uR: [-0.9, 0, 0.2],
      aL: [0, 0, 0, 20, 0],
    },
    { ...a, uL: [0.95, 0.05, 0.15], uR: [-0.95, 0.05, 0.15], fL: [0, -1, 0.15], fR: [0, 1, 0.15], head: [0, 0, 12] },
    { ...a, uL: [0.95, 0.05, 0.15], uR: [-0.95, 0.05, 0.15], fL: [0, 1, 0.15], fR: [0, -1, 0.15], head: [0, 0, -12] },
    a,
  ];
  /* a robot moves quickly, then stands still */
  const list = [];
  P.forEach((p, i) => {
    list.push([i ? 0.18 : 0, p]);
    list.push([0.24, p]);
  });
  const [sec, k] = beats(list, 0.25, 0.3);
  return dance(sec, k);
}
function FLOSS() {
  /* both arms swing to one side while the hips go to the other; each time the other arm passes in front */
  const swing = (front, wide = 1) => ({
    uL: [0.78 * wide, -0.62, front ? 0.42 : -0.34],
    fL: [0.74 * wide, -0.66, front ? 0.4 : -0.3],
    uR: [0.5 * wide, -0.7, front ? -0.45 : 0.58],
    fR: [0.7 * wide, -0.62, front ? -0.3 : 0.4],
    hp: [-0.055, -0.02, 0],
    hips: [0, 0, -7],
    spine: [0, 0, 9],
    chest: [0, 0, 3],
    head: [0, 0, -5],
    aL: [0.02, 0, 0, 0, 8],
    aR: [-0.02, 0, 0, 0, 8],
  });
  const list = [];
  for (let i = 0; i < 12; i++) {
    const p = swing(i % 4 < 2);
    list.push([i ? 0.24 : 0, i % 2 ? mirror(p) : p]);
  }
  const [sec, k] = beats(list, 0.3, 0.35);
  return dance(sec, k, hold('LR'));
}
function AIR_GUITAR() {
  const base = {
    uL: [0.72, -0.5, 0.42],
    fL: [0.42, 0.52, 0.72],
    aL: [0.07, 0.03, 0, 0, 22],
    aR: [-0.07, -0.03, 0, 0, 22],
    hp: [0, -0.03, 0.01],
    hips: [0, -12, 0],
    spine: [-10, 0, -4],
  };
  const down = { ...base, uR: [-0.62, -0.72, 0.18], fR: [0.5, -0.62, 0.6], head: [16, 0, 6], hp: [0, -0.045, 0.01] },
    up = { ...base, uR: [-0.72, -0.62, 0.22], fR: [0.38, 0.02, 0.92], head: [-10, 0, -6], hp: [0, -0.02, 0.01] };
  const slideIn = { fL: [0.1, 0.45, 0.88] };
  const windUp = {
    ...base,
    uR: [-0.42, 0.75, 0.55],
    fR: [-0.2, 0.9, 0.35],
    head: [-16, 0, -8],
    spine: [-16, 0, -6],
    hp: [0, -0.01, 0.02],
  };
  const [sec, k] = beats([
    [0, up],
    [0.2, down],
    [0.2, up],
    [0.2, { ...down, ...slideIn }],
    [0.2, { ...up, ...slideIn }],
    [0.2, down],
    [0.2, up],
    [0.2, down],
    [0.34, windUp],
    [0.16, windUp],
    [0.2, { ...down, hp: [0, -0.07, 0.02], spine: [8, 0, -4], head: [22, 0, 8] }],
    [0.5, { ...down, hp: [0, -0.066, 0.02], spine: [6, 0, -4], head: [16, 0, 8] }],
  ]);
  return dance(sec, k, hold('LR'));
}
function FLEX() {
  const both = {
      uL: [0.95, -0.12, 0.24],
      uR: [-0.95, -0.12, 0.24],
      fL: [0.5, 0.86, 0.14],
      fR: [-0.5, 0.86, 0.14],
      aL: [0.05, 0, 0, 0, 18],
      aR: [-0.05, 0, 0, 0, 18],
      hp: [0, -0.02, 0],
      spine: [-6, 0, 0],
      head: [-4, 0, 0],
    },
    pump = {
      ...both,
      fL: [0.2, 0.96, 0.18],
      fR: [-0.2, 0.96, 0.18],
      uL: [0.96, 0.04, 0.24],
      uR: [-0.96, 0.04, 0.24],
      hp: [0, -0.004, 0],
      spine: [-9, 0, 0],
    };
  const side = {
    ...both,
    uR: [-0.6, -0.72, 0.1],
    fR: [0.5, -0.3, 0.82],
    fL: [0.12, 0.96, 0.2],
    uL: [0.95, 0.06, 0.28],
    hp: [-0.035, -0.03, 0],
    hips: [0, 14, 0],
    spine: [-2, 10, 6],
    head: [-2, 34, 8],
    aL: [0.08, 0.02, 0, 0, 30],
  };
  const [sec, k] = beats([
    [0, both],
    [0.26, pump],
    [0.24, both],
    [0.24, pump],
    [0.45, side],
    [0.3, { ...side, fL: [0.42, 0.88, 0.2] }],
    [0.24, side],
    [0.42, mirror(side)],
    [0.3, mirror({ ...side, fL: [0.42, 0.88, 0.2] })],
    [0.24, mirror(side)],
    [0.4, pump],
    [0.35, pump],
  ]);
  return dance(sec, k, hold('LR'));
}
function SPRINKLER() {
  /* one hand behind the head, the other arm waters the lawn: small ticks one way, one long sweep back */
  const at = (yaw, dip) => ({
    uL: [0.72, 0.62, 0.05],
    fL: [-0.72, 0.42, -0.5],
    uR: [-0.52, 0.05, 0.85],
    fR: [-0.36, 0.05, 0.93],
    aL: [0.045, 0, 0, 0, 14],
    aR: [-0.045, 0, 0, 0, 14],
    hips: [0, yaw * 0.25, 0],
    spine: [4, yaw * 0.4, 0],
    chest: [0, yaw * 0.35, 0],
    head: [0, yaw * 0.1, 0],
    hp: [0, dip, 0],
  });
  const list = [];
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i <= 5; i++) {
      const p = at(-50 + i * 22, i % 2 ? -0.012 : -0.032);
      list.push([list.length ? (i ? 0.1 : 0.42) : 0, p]);
      list.push([0.08, p]);
    }
  }
  const [sec, k] = beats(list, 0.4, 0.6);
  return dance(sec, k);
}
function STAR_JUMPS() {
  const crouch = {
      hp: [0, -0.05, 0],
      spine: [8, 0, 0],
      uL: [0.42, -0.85, 0.1],
      uR: [-0.42, -0.85, 0.1],
      head: [-4, 0, 0],
    },
    star = {
      hp: [0, 0.13, 0],
      uL: [0.62, 0.62, 0.42],
      fL: [0.55, 0.78, 0.25],
      uR: [-0.62, 0.62, 0.42],
      fR: [-0.55, 0.78, 0.25],
      aL: [0.13, 0, 0.13, 26, 18],
      aR: [-0.13, 0, 0.13, 26, 18],
      head: [-12, 0, 0],
    },
    wide = {
      ...star,
      hp: [0, -0.045, 0],
      aL: [0.13, 0, 0, 0, 18],
      aR: [-0.13, 0, 0, 0, 18],
      head: [-6, 0, 0],
    },
    hop = {
      hp: [0, 0.05, 0],
      uL: [0.8, -0.25, 0.35],
      fL: [0.8, -0.3, 0.3],
      uR: [-0.8, -0.25, 0.35],
      fR: [-0.8, -0.3, 0.3],
      aL: [0.05, 0, 0.06, 22, 8],
      aR: [-0.05, 0, 0.06, 22, 8],
    };
  const list = [[0, crouch]];
  for (let i = 0; i < 3; i++) list.push([0.2, star], [0.18, wide], [0.17, hop], [0.17, crouch]);
  const [sec, k] = beats(list, 0.25, 0.3);
  return dance(sec, k);
}
function RUNNING_MAN() {
  /* one knee comes up, then both feet slide apart; the body stays on the spot */
  const up = {
      aL: [0, 0.05, 0.13, 10, 0],
      aR: [0, 0.0, 0, 0, 0],
      hp: [0, -0.012, 0],
      spine: [4, 0, 0],
      uR: [-0.3, -0.6, 0.72],
      fR: [0.1, 0.5, 0.86],
      uL: [0.35, -0.72, -0.6],
      fL: [0.12, -0.6, 0.78],
      head: [2, 0, 0],
    },
    apart = {
      aL: [0, 0.085, 0, 0, 0],
      aR: [0, -0.085, 0, 30, 0],
      hp: [0, -0.045, 0],
      spine: [10, 0, 0],
      uL: [0.34, -0.72, 0.6],
      fL: [0.12, -0.1, 0.98],
      uR: [-0.34, -0.72, 0.6],
      fR: [-0.12, -0.1, 0.98],
      head: [-4, 0, 0],
    };
  const list = [];
  for (let i = 0; i < 8; i++) {
    const f = i % 2 ? mirror : p => p;
    list.push([i ? 0.17 : 0, f(up)], [0.17, f(apart)]);
  }
  const [sec, k] = beats(list, 0.25, 0.35);
  return dance(sec, k, hold('LR'));
}
const M = {
  drive_kart: {
    sec: 1,
    k: [
      [0, { ...DK, ...GRIP }, {}],
      [1, { ...DK, ...GRIP }, {}],
    ],
  },
  drive_moto: {
    sec: 1,
    k: [
      [0, { ...DM, ...GRIP }, {}],
      [1, { ...DM, ...GRIP }, {}],
    ],
  },
  drive_scooter: {
    sec: 1,
    k: [
      [0, { ...DS, ...GRIP }, {}],
      [1, { ...DS, ...GRIP }, {}],
    ],
  },

  /*
   * Rhythm Rock: playing the guitar. slots (t = slot x.2): 1 strum up, 2 strum down, 3 sway left, 4
   * sway right, 5 lean back (streak), 6 jump kick, 7 wrong note, 8 win
   */
  rock_set: {
    sec: 1.6,
    hcr: 0,
    k: (() => {
      const AL = { upper_armL: [-44, 0, 36], forearmL: [-44, 0, 46] },
        AR = { upper_armR: [-22, 0, -30], forearmR: [-60, 58, 0] },
        AR2 = { upper_armR: [-22, 0, -26], forearmR: [-44, 56, 0] };
      const ST = {
        thighL: [-14, 0, 14],
        thighR: [-14, 0, -14],
        shinL: [24, 0, 0],
        shinR: [24, 0, 0],
        footL: [-10, 0, -8],
        footR: [-10, 0, 8],
      };
      const P = [
        [{ ...AL, ...AR, ...ST }, { h: -0.008 }],
        [{ ...AL, ...AR, ...ST, head: [6, 0, 6], spine: [2, 0, 0] }, { h: -0.008 }],
        [
          {
            ...AL,
            ...AR2,
            ...ST,
            head: [14, 0, -4],
            spine: [8, 0, 0],
            thighL: [-24, 0, 14],
            thighR: [-24, 0, -14],
            shinL: [42, 0, 0],
            shinR: [42, 0, 0],
            footL: [-18, 0, -8],
            footR: [-18, 0, 8],
          },
          { h: -0.026 },
        ],
        [
          {
            ...AL,
            ...AR,
            ...ST,
            spine: [2, 0, -9],
            head: [4, 0, 12],
            thighR: [-34, 0, -12],
            shinR: [54, 0, 0],
            footR: [4, 0, 6],
          },
          { h: -0.01, xb: 0.02 },
        ],
        [
          {
            ...AL,
            ...AR2,
            ...ST,
            spine: [2, 0, 9],
            head: [4, 0, -12],
            thighL: [-34, 0, 12],
            shinL: [54, 0, 0],
            footL: [4, 0, -6],
          },
          { h: -0.01, xb: -0.02 },
        ],
        [
          {
            ...AL,
            ...AR,
            thighL: [-30, 0, 20],
            thighR: [-30, 0, -20],
            shinL: [54, 0, 0],
            shinR: [54, 0, 0],
            footL: [-24, 0, -10],
            footR: [-24, 0, 10],
            spine: [-16, 0, 0],
            head: [-14, 0, 8],
          },
          { h: -0.045 },
        ],
        [
          {
            ...AL,
            ...AR2,
            thighL: [-64, 0, 22],
            shinL: [30, 0, 0],
            footL: [20, 0, 0],
            thighR: [10, 0, -12],
            shinR: [66, 0, 0],
            footR: [20, 0, 0],
            spine: [-8, 0, 0],
            head: [-4, 0, 6],
          },
          { h: 0.1 },
        ],
        [
          {
            ...AL,
            ...AR2,
            ...ST,
            spine: [12, 0, 6],
            head: [16, 0, 16],
            thighL: [-6, 0, 2],
            thighR: [-6, 0, -2],
            shinL: [10, 0, 0],
            shinR: [10, 0, 0],
          },
          { h: -0.004 },
        ],
        [
          { ...AL, upper_armR: [-36, 0, -112], forearmR: [0, 0, -8], ...ST, spine: [-6, 0, 0], head: [-10, 0, 0] },
          { h: -0.006 },
        ],
      ];
      return P.map((p, i) => [i / 8, p[0], p[1]]);
    })(),
  },
  /* Arrow Dance poses: even slots = groove rest, odd slots = the pose (see in index.html) */
  dance_set: {
    sec: 3.2,
    hcr: 0,
    k: (() => {
      const F = o => {
        const r = {};
        for (const b in o) {
          const v = o[b],
            m = b.endsWith('L') ? b.slice(0, -1) + 'R' : b.endsWith('R') ? b.slice(0, -1) + 'L' : b;
          r[m] = [v[0], -v[1], -v[2]];
        }
        return r;
      };
      const REST = {
        upper_armL: [-10, 0, 26],
        upper_armR: [-10, 0, -26],
        forearmL: [-64, 0, 0],
        forearmR: [-64, 0, 0],
        thighL: [-16, 0, 8],
        thighR: [-16, 0, -8],
        shinL: [30, 0, 0],
        shinR: [30, 0, 0],
        footL: [-14, 0, 0],
        footR: [-14, 0, 0],
      };
      const GR = {
        spine: [3, 0, -10],
        chest: [0, -10, -5],
        head: [0, 0, 10],
        upper_armL: [-40, 0, 66],
        forearmL: [-30, 0, 84],
        upper_armR: [-24, 0, -58],
        forearmR: [-46, 0, 70],
        thighL: [-8, 0, 14],
        shinL: [14, 0, 0],
        footL: [-6, 0, 0],
        thighR: [-40, 0, -14],
        shinR: [66, 0, 0],
        footR: [4, 0, 0],
      };
      const SIDE = {
        spine: [0, 0, 12],
        chest: [0, 0, 7],
        head: [0, -14, -12],
        upper_armR: [-26, 0, -94],
        forearmR: [0, 0, -4],
        upper_armL: [-36, 0, 104],
        forearmL: [0, 0, 16],
        thighR: [-24, 0, -24],
        shinR: [38, 0, 0],
        footR: [-12, 0, 16],
        thighL: [0, 0, 30],
        shinL: [4, 0, 0],
        footL: [0, 0, -22],
      };
      const UP = {
        spine: [-6, 0, 0],
        head: [-10, 0, 0],
        upper_armL: [-36, 0, 106],
        upper_armR: [-36, 0, -106],
        forearmL: [0, 0, 12],
        forearmR: [0, 0, -12],
        thighL: [-70, 0, 14],
        shinL: [92, 0, 0],
        footL: [20, 0, 0],
        thighR: [2, 0, -4],
        shinR: [2, 0, 0],
        footR: [10, 0, 0],
      };
      const DN = {
        spine: [14, 0, 0],
        head: [-12, 0, 0],
        upper_armL: [-36, 0, 78],
        upper_armR: [-36, 0, -78],
        forearmL: [0, 0, 74],
        forearmR: [0, 0, -74],
        thighL: [-70, 0, 42],
        thighR: [-70, 0, -42],
        shinL: [98, 0, -8],
        shinR: [98, 0, 8],
        footL: [-28, 0, -32],
        footR: [-28, 0, 32],
      };
      const MS = {
        spine: [-10, 0, 14],
        head: [14, 0, 16],
        upper_armL: [-40, 0, 98],
        upper_armR: [-34, 0, -70],
        forearmL: [0, 0, 30],
        forearmR: [0, 0, -30],
        thighL: [-46, 0, 10],
        shinL: [74, 0, 0],
        footL: [0, 0, 0],
        thighR: [4, 0, -18],
        shinR: [8, 0, 0],
        footR: [0, 0, 12],
      };
      const WN = {
        spine: [-6, 0, 8],
        head: [-8, 0, -10],
        upper_armR: [-36, 0, -110],
        forearmR: [0, 0, -4],
        upper_armL: [-30, 0, 44],
        forearmL: [-30, 0, -60],
        thighL: [-4, 0, 18],
        thighR: [-4, 0, -16],
        shinL: [6, 0, 0],
        shinR: [6, 0, 0],
      };
      const P = [
          [SIDE, { h: -0.012, xb: -0.03 }],
          [DN, { h: -0.075 }],
          [UP, { h: 0.03 }],
          [F(SIDE), { h: -0.012, xb: 0.03 }],
          [GR, { h: -0.012, xb: 0.02 }],
          [F(GR), { h: -0.012, xb: -0.02 }],
          [MS, { h: -0.004 }],
          [WN, { h: 0 }],
        ],
        k = [];
      P.forEach((p, i) => {
        k.push([(i * 2) / 16, REST, { h: -0.008 }]);
        k.push([(i * 2 + 1) / 16, p[0], p[1]]);
      });
      k.push([1, REST, { h: -0.008 }]);
      return k;
    })(),
  },
  happy_jump: {
    sec: 1.5,
    k: [
      [0, {}, {}],
      [
        0.22,
        {
          thighL: [-40, 0, 0],
          thighR: [-40, 0, 0],
          shinL: [75, 0, 0],
          shinR: [75, 0, 0],
          footL: [-30, 0, 0],
          footR: [-30, 0, 0],
          spine: [18, 0, 0],
          upper_armL: [35, 0, 20],
          upper_armR: [35, 0, -20],
        },
        { h: -0.07 },
      ],
      [
        0.42,
        {
          thighL: [-25, 0, 6],
          thighR: [-25, 0, -6],
          shinL: [55, 0, 0],
          shinR: [55, 0, 0],
          upper_armL: [-150, 16, -10],
          upper_armR: [-150, -16, 10],
          forearmL: [0, 0, 15],
          forearmR: [0, 0, -15],
          head: [-12, 0, 0],
          spine: [-6, 0, 0],
        },
        { h: 0.22 },
      ],
      [
        0.58,
        {
          thighL: [-20, 0, 6],
          thighR: [-20, 0, -6],
          shinL: [45, 0, 0],
          shinR: [45, 0, 0],
          upper_armL: [-156, 16, -10],
          upper_armR: [-156, -16, 10],
          head: [-12, 0, 0],
        },
        { h: 0.24 },
      ],
      [
        0.76,
        {
          thighL: [-35, 0, 0],
          thighR: [-35, 0, 0],
          shinL: [65, 0, 0],
          shinR: [65, 0, 0],
          footL: [-25, 0, 0],
          footR: [-25, 0, 0],
          spine: [12, 0, 0],
          upper_armL: [0, 0, 90],
          upper_armR: [0, 0, -90],
        },
        { h: -0.055 },
      ],
      [1, {}, {}],
    ],
  },
  funny_flop: {
    sec: 2.8,
    k: [
      [0, {}, {}],
      [
        0.1,
        { hips: [0, 0, 12], spine: [0, 0, -14], upper_armL: [0, 0, 60], upper_armR: [-70, -10, -45], head: [0, 0, 14] },
        { h: 0.011 },
      ],
      [
        0.2,
        { hips: [0, 0, -12], spine: [0, 0, 14], upper_armL: [-70, 10, 45], upper_armR: [0, 0, -60], head: [0, 0, -14] },
        { h: 0.011 },
      ],
      [
        0.27,
        {
          hips: [-10, 0, 0],
          upper_armL: [-150, 16, -10],
          upper_armR: [-150, -16, 10],
          thighL: [-30, 0, 0],
          head: [-15, 0, 0],
        },
        { h: 0.02 },
      ],
      [
        0.4,
        {
          hips: [-80, 0, 0],
          upper_armL: [-22, 0, 72],
          upper_armR: [-22, 0, -72],
          thighL: [-60, 0, 8],
          thighR: [-50, 0, -8],
          shinL: [20, 0, 0],
          shinR: [30, 0, 0],
          head: [34, 0, 0],
        },
        { h: HF[0], zb: -0.04 },
      ],
      [
        0.47,
        {
          hips: [-80, 0, 0],
          upper_armL: [-22, 0, 72],
          upper_armR: [-22, 0, -72],
          thighL: [-75, 0, 8],
          thighR: [-65, 0, -8],
          shinL: [10, 0, 0],
          shinR: [15, 0, 0],
          head: [34, 0, 0],
        },
        { h: HF[1], zb: -0.04 },
      ],
      [
        0.55,
        {
          hips: [-80, 0, 0],
          upper_armL: [-22, 0, 72],
          upper_armR: [-22, 0, -72],
          thighL: [-20, 0, 8],
          thighR: [-14, 0, -8],
          head: [32, 0, 0],
        },
        { h: HF[2], zb: -0.04 },
      ],
      [
        0.72,
        {
          hips: [-80, 0, 0],
          upper_armL: [-22, 0, 70],
          upper_armR: [-22, 0, -70],
          thighL: [-8, 0, 8],
          thighR: [-8, 0, -8],
          head: [30, 0, 0],
        },
        { h: HF[3], zb: -0.04 },
      ],
      [
        0.76,
        {
          hips: [-80, 0, 0],
          upper_armL: [-22, 0, 70],
          upper_armR: [-22, 0, -70],
          thighL: [-8, 0, 8],
          thighR: [-8, 0, -8],
          head: [30, 0, 0],
        },
        { h: HF[3], zb: -0.04 },
      ],
      [
        0.87,
        {
          hips: [-20, 0, 0],
          thighL: [-80, 0, 0],
          thighR: [-80, 0, 0],
          shinL: [120, 0, 0],
          shinR: [120, 0, 0],
          spine: [35, 0, 0],
          upper_armL: [-30, 0, 30],
          upper_armR: [-30, 0, -30],
        },
        { h: HF[4], zb: 0 },
      ],
      [
        0.94,
        {
          thighL: [-35, 0, 0],
          thighR: [-35, 0, 0],
          shinL: [55, 0, 0],
          shinR: [55, 0, 0],
          footL: [-20, 0, 0],
          footR: [-20, 0, 0],
          spine: [14, 0, 0],
          upper_armL: [-10, 0, 20],
          upper_armR: [-10, 0, -20],
        },
        { h: HF[5] },
      ],
      [1, {}, {}],
    ],
  },
  shrug: {
    sec: 1.9,
    k: [
      [0, {}, {}],
      [0.22, SH(1), { h: 0.004 }],
      [0.34, SH(1.08), { h: 0.006 }],
      [0.62, SH(1), { h: 0.004 }],
      [0.72, SH(1.05), { h: 0.005 }],
      [1, {}, {}],
    ],
  },
  /* made only when somebody plays them: install(G, P, name) */
  disco: DISCO,
  robot: ROBOT,
  floss: FLOSS,
  air_guitar: AIR_GUITAR,
  flex: FLEX,
  sprinkler: SPRINKLER,
  star_jumps: STAR_JUMPS,
  running_man: RUNNING_MAN,
};
// moves with real footwork: key poses in seconds, the knees follow the feet (see gnmoves.js)
const sky = side => ({
  ['shoulder' + side]: [0, 0, side === 'L' ? 14 : -14],
  ['upper_arm' + side]: [-150, 0, side === 'L' ? -46 : 46],
  ['forearm' + side]: [-4, 0, 0],
});
const low = side => ({
  ['upper_arm' + side]: [-16, 0, side === 'L' ? 44 : -44],
  ['forearm' + side]: [-14, 0, 0],
});
// points to the sky and down again, four times, rolls the hips, then jumps with both arms up
const VICTORY = (() => {
  const left = {
      hip: [0.036, -0.016, 0],
      hips: [0, 8, -6],
      spine: [2, 6, 9],
      head: [-6, 8, -4],
      ftL: [0.03, 0, 0, 0, 10],
      ftR: [-0.02, 0, 0.004, 24, 4],
      ...sky('L'),
      ...low('R'),
    },
    across = {
      hip: [0.01, -0.034, 0],
      spine: [7, -4, 0],
      head: [4, -6, 2],
      ftL: [0.03, 0, 0, 0, 10],
      ftR: [-0.02, 0, 0, 10, 4],
      upper_armL: [-58, -22, 0],
      forearmL: [-48, 0, 0],
      upper_armR: [6, 0, -24],
      forearmR: [-34, 0, 0],
    },
    roll = side => ({
      hip: [0.034 * side, -0.026, 0],
      hips: [0, 14 * side, 7 * side],
      spine: [3, -10 * side, -9 * side],
      head: [-3, -5 * side, 5 * side],
      ftL: [0.026, 0, 0, side > 0 ? 0 : 16, 8],
      ftR: [-0.026, 0, 0, side > 0 ? 16 : 0, 8],
      upper_armL: [-52 - 10 * side, 0, 28],
      upper_armR: [-52 + 10 * side, 0, -28],
      forearmL: [-88, 0, 0],
      forearmR: [-88, 0, 0],
    }),
    up = { ...sky('L'), ...sky('R') };
  return {
    sec: 3.5,
    hops: [[2.56, 2.88, 0.09]],
    k: [
      [0, {}],
      [0.16, across],
      [0.38, left],
      [0.56, across],
      [0.78, left],
      [0.98, mirrorMove(across)],
      [1.2, mirrorMove(left)],
      [1.38, mirrorMove(across)],
      [1.6, mirrorMove(left)],
      [1.84, roll(1)],
      [2.06, roll(-1)],
      [2.26, roll(1)],
      [
        2.44,
        {
          hip: [0, -0.046, 0],
          spine: [13, 0, 0],
          head: [-8, 0, 0],
          upper_armL: [30, 0, 18],
          upper_armR: [30, 0, -18],
          forearmL: [-40, 0, 0],
          forearmR: [-40, 0, 0],
        },
      ],
      [
        2.56,
        {
          hip: [0, 0.01, 0],
          ftL: [0, 0, 0, 26],
          ftR: [0, 0, 0, 26],
          ...up,
          upper_armL: [-104, 0, -26],
          upper_armR: [-104, 0, 26],
        },
      ],
      [
        2.72,
        { ...up, spine: [-6, 0, 0], head: [-10, 0, 0], ftL: [0.03, 0.01, -0.03, 30], ftR: [-0.03, 0.01, -0.03, 30] },
      ],
      [2.88, { hip: [0, 0.006, 0], ftL: [0.03, 0, 0, 24], ftR: [-0.03, 0, 0, 24], ...up }],
      [3.0, { hip: [0, -0.034, 0], spine: [5, 0, 0], ftL: [0.03, 0, 0], ftR: [-0.03, 0, 0], ...up }],
      [3.2, { hip: [0, -0.004, 0], head: [-8, 0, 4], ftL: [0.03, 0, 0], ftR: [-0.03, 0, 0], ...up }],
      [3.5, {}],
    ],
  };
})();
// winds up, turns once on the ball of one foot with the arms held in, and opens them at the end
const SPIN = (() => {
  const turning = {
    hip: [0, 0.012, 0],
    ftL: [-0.06, 0, 0, 30],
    ftR: [0.04, 0.075, 0.02, 34],
    upper_armL: [-58, 0, 6],
    upper_armR: [-58, 0, -6],
    forearmL: [-96, 34, 0],
    forearmR: [-96, -34, 0],
    head: [-4, 0, 0],
  };
  const open = { ...sky('L'), ...sky('R') };
  return {
    sec: 2,
    k: [
      [0, {}],
      [
        0.3,
        {
          hip: [0, -0.036, 0],
          hips: [0, -16, 0],
          spine: [6, -22, 0],
          head: [0, 26, 0],
          ftR: [-0.02, 0, 0, 0, 14],
          upper_armL: [-62, -34, 0],
          forearmL: [-60, 0, 0],
          upper_armR: [18, 0, -62],
          forearmR: [-20, 0, 0],
        },
      ],
      [0.46, { ...turning, yaw: [34], upper_armL: [-40, 0, 46], upper_armR: [-40, 0, -40], head: [-2, 14, 0] }],
      [0.68, { ...turning, yaw: [170] }],
      [0.9, { ...turning, yaw: [302] }],
      [
        1.08,
        {
          yaw: [366],
          hip: [0, -0.03, 0],
          spine: [4, 6, 0],
          ftL: [0, 0, 0, 8],
          ftR: [-0.024, 0, 0, 0, 10],
          ...low('L'),
          ...low('R'),
        },
      ],
      [
        1.26,
        { yaw: [360], hip: [0, 0.004, 0], spine: [-5, 0, 0], head: [-9, 0, 5], ftR: [-0.024, 0, 0, 0, 10], ...open },
      ],
      [1.54, { yaw: [360], hip: [0, 0, 0], spine: [-4, 0, 0], head: [-8, 0, 6], ftR: [-0.024, 0, 0, 0, 10], ...open }],
      [2, { yaw: [360] }],
    ],
  };
})();
// one foot slides back, a hand crosses the heart, the other sweeps out, and the bow keeps sinking a little while it lasts
const BOW = (() => {
  const back = { ftR: [-0.012, 0, -0.07, 20, 16] },
    heart = { upper_armR: [-56, 14, -4], forearmR: [-86, 44, 0] },
    down = (n, sweep) => ({
      ...back,
      ...heart,
      hip: [0.008, -0.018 - 0.006 * n, -0.03],
      hips: [8 + n, 0, 0],
      spine: [21 + 4 * n, 0, 0],
      chest: [9 + 2 * n, 0, 0],
      neck: [5, 0, 0],
      head: [4 + 2 * n, 0, 0],
      upper_armL: [24, 0, sweep],
      forearmL: [-12, 0, 0],
    });
  return {
    sec: 2.6,
    k: [
      [0, {}],
      [
        0.34,
        {
          ...back,
          hip: [0.012, -0.004, -0.012],
          spine: [-6, 0, 0],
          head: [-8, 0, 0],
          upper_armR: [-40, 0, -52],
          forearmR: [-40, 0, 0],
          upper_armL: [-30, 0, 60],
        },
      ],
      [0.88, down(0, 58)],
      [1.45, down(1, 66)],
      [
        2.0,
        { ...back, ...heart, hip: [0.01, -0.004, -0.014], spine: [-3, 0, 0], head: [-6, 0, 5], upper_armL: [0, 0, 26] },
      ],
      [2.6, {}],
    ],
  };
})();
// one foot stands on its toes while the other slides back flat, then the heels swap; ends on tiptoe with a hand up
const MOONWALK = (() => {
  const step = 0.06,
    first = 0.24,
    beat = 0.48,
    steps = 6,
    k = [[0, {}]];
  for (let j = 0; j < steps; j++) {
    const z = -step * j,
      left = j % 2 === 0,
      pose = moved => ({
        hip: [0, -0.014, z - step * moved],
        spine: [6, left ? 3 : -3, 0],
        head: [2 + 5 * moved, 0, 0],
        [left ? 'ftL' : 'ftR']: [0, 0, z - step / 2, 38],
        [left ? 'ftR' : 'ftL']: [0, 0, z + step / 2 - 2 * step * moved, 0],
        upper_armL: [left ? 14 : -16, 0, 10],
        upper_armR: [left ? -16 : 14, 0, -10],
        forearmL: [-42, 0, 0],
        forearmR: [-42, 0, 0],
      });
    k.push([first + beat * j, pose(0)], [first + beat * (j + 0.42), pose(0.5)], [first + beat * (j + 0.84), pose(1)]);
  }
  const end = first + beat * steps,
    z = -step * steps,
    toes = (heel, up) => ({
      hip: [0, up, z],
      ftL: [0, 0, z, heel],
      ftR: [0, 0, z, heel],
      upper_armR: [-128, -30, 0],
      forearmR: [-34, 0, 0],
      upper_armL: [12, 0, 26],
      forearmL: [-20, 0, 0],
      spine: [-5, 0, 0],
      head: [6, 0, -7],
    });
  k.push(
    [end + 0.14, { ...toes(20, -0.02), upper_armR: [-60, -14, 0], forearmR: [-60, 0, 0] }],
    [end + 0.42, toes(46, 0.012)],
    [end + 0.8, toes(50, 0.014)],
    [
      end + 1.02,
      {
        hip: [0, -0.04, z],
        ftL: [0, 0, z],
        ftR: [0, 0, z],
        spine: [12, 0, 0],
        upper_armL: [30, 0, 12],
        upper_armR: [30, 0, -12],
      },
    ],
    [
      end + 1.14,
      {
        hip: [0, 0.01, z],
        ftL: [0, 0, z, 26],
        ftR: [0, 0, z, 26],
        upper_armL: [-30, 0, 24],
        upper_armR: [-30, 0, -24],
      },
    ],
    [
      end + 1.46,
      {
        hip: [0, 0.004, 0],
        ftL: [0, 0, 0, 14],
        ftR: [0, 0, 0, 14],
        upper_armL: [-24, 0, 34],
        upper_armR: [-24, 0, -34],
      },
    ],
    [end + 1.58, { hip: [0, -0.034, 0], spine: [7, 0, 0], upper_armL: [-6, 0, 26], upper_armR: [-6, 0, -26] }],
    [end + 1.95, {}],
  );
  return { sec: +(end + 1.95).toFixed(2), hops: [[end + 1.14, end + 1.46, 0.07]], k };
})();
const STEPS = { victory_dance: VICTORY, spin: SPIN, bow: BOW, moonwalk: MOONWALK };
export const EMOTES = [
  ...new Set([
    ...['victory_dance', 'happy_jump', 'spin', 'bow', 'moonwalk', 'funny_flop', 'shrug'],
    ...Object.keys(M).filter(k => !k.startsWith('drive_') && k !== 'dance_set' && k !== 'rock_set'),
  ]),
];
const ALLC = Object.keys(M).filter(k => typeof M[k] !== 'function');
const ease = t => t * t * (3 - 2 * t);
const REST0 = {};
export const CSW = { out: 1, up: 0, fwd: 1 };
export function install(G, P, only) {
  const T = G.T,
    idle = G.clip('idle'),
    wanted = only ? [only].filter(n => M[n]) : ALLC;
  if (!idle) return;
  for (const n in STEPS) if ((!only || only === n) && !G.clip(n)) addMove(G, P, n, STEPS[n]);
  if (wanted.every(n => G.clip(n))) return;
  const base = {},
    hipsT0 = new T.Vector3();
  for (const tr of idle.tracks) {
    const [n, prop] = tr.name.split('.');
    if (prop === 'quaternion') base[n] = new T.Quaternion().fromArray(tr.values, 0);
    if (n === 'hips' && prop === 'position') hipsT0.fromArray(tr.values, 0);
  }
  // body-frame world orientation of every bone in the idle pose
  const W = {},
    invB = P.body.getWorldQuaternion(new T.Quaternion()).invert();
  const save = {};
  for (const n in P.bones) {
    save[n] = P.bones[n].quaternion.clone();
    if (base[n]) P.bones[n].quaternion.copy(base[n]);
  }
  P.body.updateMatrixWorld(true);
  for (const n in P.bones) W[n] = invB.clone().multiply(P.bones[n].getWorldQuaternion(new T.Quaternion()));
  {
    const m4 = new T.Matrix4().copy(P.body.matrixWorld).invert();
    for (const [s_, sg] of [
      ['L', 1],
      ['R', -1],
    ]) {
      const a = P.bones['upper_arm' + s_].getWorldPosition(new T.Vector3()).applyMatrix4(m4),
        b = P.bones['forearm' + s_].getWorldPosition(new T.Vector3()).applyMatrix4(m4);
      REST0[s_] = b.sub(a).normalize().x * sg;
    }
  }
  for (const n in save) P.bones[n].quaternion.copy(save[n]);
  P.body.updateMatrixWorld(true);
  const hipsBone = P.bones.hips,
    sc =
      hipsBone && hipsBone.parent
        ? hipsBone.parent.getWorldScale(new T.Vector3()).y / P.root.getWorldScale(new T.Vector3()).y
        : 1;
  // helpers follow their bone by a share
  const HM = {
    forearm_helper1L: ['forearmL', 0.3333],
    forearm_helper2L: ['forearmL', 0.6667],
    upper_arm_helper1L: ['upper_armL', 0.3333],
    upper_arm_helper2L: ['upper_armL', 0.6667],
    forearm_helper1R: ['forearmR', 0.3333],
    forearm_helper2R: ['forearmR', 0.6667],
    upper_arm_helper1R: ['upper_armR', 0.3333],
    upper_arm_helper2R: ['upper_armR', 0.6667],
    thigh_helper1L: ['thighL', 0.3333],
    thigh_helper2L: ['thighL', 0.6667],
    thigh_helper1R: ['thighR', 0.3333],
    thigh_helper2R: ['thighR', 0.6667],
  };
  const qx = new T.Quaternion(),
    qy = new T.Quaternion(),
    qz = new T.Quaternion(),
    X = new T.Vector3(1, 0, 0),
    Y = new T.Vector3(0, 1, 0),
    Z = new T.Vector3(0, 0, 1);
  const turn = (n, a) => {
    qx.setFromAxisAngle(X, a[0] * D);
    qy.setFromAxisAngle(Y, a[1] * D);
    qz.setFromAxisAngle(Z, a[2] * D);
    const q = qz.clone().multiply(qy).multiply(qx),
      w = W[n];
    return (base[n] || P.bones[n].quaternion).clone().multiply(w.clone().invert().multiply(q).multiply(w));
  };
  for (const name of wanted) {
    if (G.clip(name)) continue;
    const m = typeof M[name] === 'function' ? M[name]() : M[name],
      fps = 30,
      N = Math.round(m.sec * fps),
      times = [],
      qv = {},
      hv = [];
    const bones = new Set();
    for (const k of m.k) for (const b in k[1]) bones.add(b);
    for (const h in HM) if (bones.has(HM[h][0])) bones.add(h);
    for (const b of bones) qv[b] = [];
    for (let f = 0; f <= N; f++) {
      const t = f / N;
      times.push(t * m.sec);
      let i = 0;
      while (i < m.k.length - 2 && m.k[i + 1][0] < t) i++;
      const A = m.k[i],
        B = m.k[i + 1],
        u = ease(Math.min(1, Math.max(0, (t - A[0]) / Math.max(1e-6, B[0] - A[0]))));
      const val = (k, b) => k[1][b] || [0, 0, 0];
      const K0 = m.k[Math.max(0, i - 1)],
        K3 = m.k[Math.min(m.k.length - 1, i + 2)],
        v = Math.min(1, Math.max(0, (t - A[0]) / Math.max(1e-6, B[0] - A[0])));
      const cr = (p0, p1, p2, p3) =>
        p1 === p2
          ? p1
          : 0.5 *
            (2 * p1 +
              (-p0 + p2) * v +
              (2 * p0 - 5 * p1 + 4 * p2 - p3) * v * v +
              (-p0 + 3 * p1 - 3 * p2 + p3) * v * v * v);
      const cur = {};
      for (const b of bones) {
        if (HM[b]) continue;
        const a = val(A, b),
          c = val(B, b),
          a0 = val(K0, b),
          c3 = val(K3, b);
        cur[b] = [0, 1, 2].map(j => cr(a0[j], a[j], c[j], c3[j]));
      }
      for (const b of bones) {
        if (!P.bones[b]) continue;
        let q;
        if (HM[b]) {
          const [of, s] = HM[b],
            ang = cur[of] || [0, 0, 0];
          const d = base[of].clone().invert().multiply(turn(of, ang));
          q = (base[b] || P.bones[b].quaternion).clone().multiply(new T.Quaternion().slerp(d, s));
        } else q = turn(b, cur[b]);
        qv[b].push(q.x, q.y, q.z, q.w);
      }
      const ha = A[2] || {},
        hb = B[2] || {},
        h0_ = K0[2] || {},
        h3_ = K3[2] || {},
        lerp = k =>
          (m.hcr && B !== m.k[m.k.length - 1]
            ? cr(h0_[k] || 0, ha[k] || 0, hb[k] || 0, h3_[k] || 0)
            : (ha[k] || 0) + ((hb[k] || 0) - (ha[k] || 0)) * u) / sc;
      hv.push(hipsT0.x + lerp('xb'), hipsT0.y + lerp('h'), hipsT0.z + lerp('zb'));
    }
    const tracks = [];
    for (const b of bones) if (P.bones[b]) tracks.push(new T.QuaternionKeyframeTrack(b + '.quaternion', times, qv[b]));
    // correctives (the shoulder / hip shapes the baked clips switch on): measured from the posed skeleton every frame
    const CSK = [
        'CS_armout.L',
        'CS_armfwd.L',
        'CS_armup.L',
        'CS_armout.R',
        'CS_armfwd.R',
        'CS_armup.R',
        'CS_hip.L',
        'CS_knee.L',
        'CS_hip.R',
        'CS_knee.R',
      ],
      cw = {};
    for (const k of CSK) cw[k] = [];
    const keep = {};
    for (const n in P.bones) keep[n] = P.bones[n].quaternion.clone();
    const hp0 = P.bones.hips.position.clone(),
      iv = new T.Matrix4();
    const wp = n => P.bones[n].getWorldPosition(new T.Vector3()).applyMatrix4(iv),
      cl = x => Math.max(0, Math.min(1, x));
    for (let f = 0; f <= N; f++) {
      for (const n in P.bones) if (base[n]) P.bones[n].quaternion.copy(base[n]);
      for (const b of bones) if (P.bones[b]) P.bones[b].quaternion.fromArray(qv[b], f * 4);
      P.bones.hips.position.fromArray(hv, f * 3);
      P.body.updateMatrixWorld(true);
      iv.copy(P.body.matrixWorld).invert();
      for (const [s, sg] of [
        ['L', 1],
        ['R', -1],
      ]) {
        const sh = wp('upper_arm' + s),
          el = wp('forearm' + s),
          v = el.clone().sub(sh).normalize();
        const out = v.x * sg,
          up = v.y,
          fw = v.z,
          o0 = REST0[s] || 0.3;
        cw['CS_armout.' + s].push(cl((out - o0) / (0.985 - o0)) * CSW.out);
        cw['CS_armup.' + s].push(cl(up / 0.9) * CSW.up);
        cw['CS_armfwd.' + s].push(cl((fw - 0.15) / 0.8) * cl(1 - Math.max(0, up)) * CSW.fwd);
        const th = wp('thigh' + s),
          sn = wp('shin' + s),
          ft = wp('foot' + s),
          a1 = sn.clone().sub(th).normalize(),
          a2 = ft.clone().sub(sn).normalize();
        cw['CS_knee.' + s].push(cl(Math.acos(Math.max(-1, Math.min(1, a1.dot(a2)))) / (85 * D)));
        cw['CS_hip.' + s].push(cl(Math.acos(Math.max(-1, Math.min(1, -a1.y))) / (85 * D)) * (a1.z > 0 ? 1 : 0.3));
      }
    }
    for (const n in keep) P.bones[n].quaternion.copy(keep[n]);
    P.bones.hips.position.copy(hp0);
    P.body.updateMatrixWorld(true);
    P.body.traverse(o => {
      if (!o.isMesh || !o.name || !o.morphTargetDictionary || o.userData.src) return;
      for (const k of CSK) {
        const i = o.morphTargetDictionary[k];
        if (i != null)
          tracks.push(new T.NumberKeyframeTrack(o.name + '.morphTargetInfluences[' + i + ']', times, cw[k]));
      }
    });
    tracks.push(new T.VectorKeyframeTrack('hips.position', times, hv));
    G.addClip(name, new T.AnimationClip(name, m.sec, tracks), { loop: false });
  }
}
