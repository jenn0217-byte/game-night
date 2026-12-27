// gnemote.js: shop victory moves (emotes) for the 3D characters, built as animation clips on top of the idle pose.
// Each move = keyframes of bone turns in degrees about the BODY axes (x = lateral, y = up, z = forward)
// plus hips lift (h, in body units) / hips slide (zb = forward). install(G, P) once after the first person exists.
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
// moonwalk: one foot stays planted on its toes (heel up, knee bent) while the other slides back flat; heels swap; the body glides back at a steady speed
function MW() {
  const T = 0.122,
    S = 0.145,
    LG = 0.267,
    LB = 0.06,
    ST = 0.06,
    N = 6,
    h0 = -0.012,
    PH = 38,
    t0 = 0.06,
    t1 = 0.84,
    R = 180 / Math.PI;
  const leg = (p, phi) => {
    const r = 0.1 * Math.sin(phi / R) + (phi ? 0.004 : 0),
      dx = p - LB * Math.cos(phi / R) + LB,
      dy = -(LG + h0 - r),
      D = Math.hypot(dx, dy),
      g = Math.atan2(dx, -dy);
    const al = Math.acos(Math.min(1, (T * T + D * D - S * S) / (2 * T * D))),
      be = Math.acos(Math.min(1, (S * S + D * D - T * T) / (2 * S * D)));
    const ta = (g + al) * R,
      sa = (g - be) * R;
    return [
      [-ta, 0, 0],
      [ta - sa, 0, 0],
      [phi + sa, 0, 0],
    ];
  };
  const pose = (pL, fL, pR, fR, j, z, arm) => {
    const L = leg(pL, fL),
      Rr = leg(pR, fR),
      sw = j % 2 ? 1 : -1;
    return [
      {
        thighL: L[0],
        shinL: L[1],
        footL: L[2],
        thighR: Rr[0],
        shinR: Rr[1],
        footR: Rr[2],
        upper_armL: [12 * sw * arm, 0, 10],
        upper_armR: [-12 * sw * arm, 0, -10],
        forearmL: [-40, 0, 0],
        forearmR: [-40, 0, 0],
        spine: [5, 0, 0],
        head: [3 * sw * arm, 0, 0],
      },
      { zb: z, h: h0 },
    ];
  };
  const k = [[0, {}, {}]],
    dt = (t1 - t0) / N;
  for (let j = 0; j < N; j++) {
    const toeL = j % 2 === 0,
      z0 = -ST * j,
      ts = t0 + j * dt;
    // swap done: toe foot behind at -ST/2, flat foot in front at +ST/2
    const at = (u, ph) => {
      const pt = -ST / 2 + ST * u,
        pf = ST / 2 - ST * u,
        z = z0 - ST * u;
      return toeL ? pose(pt, ph, pf, 0, j, z, 1) : pose(pf, 0, pt, ph, j, z, 1);
    };
    let a = at(0, PH);
    k.push([ts, a[0], a[1]]);
    a = at(0.5, PH);
    k.push([ts + dt * 0.5, a[0], a[1]]);
    a = at(0.82, PH);
    k.push([ts + dt * 0.82, a[0], a[1]]);
  }
  const zE = -ST * N;
  k.push([
    t1,
    {
      thighL: [-14, 0, 0],
      shinL: [28, 0, 0],
      footL: [64, 0, 0],
      thighR: [-14, 0, 0],
      shinR: [28, 0, 0],
      footR: [64, 0, 0],
      upper_armR: [-150, -16, 10],
      forearmR: [-20, 0, 0],
      head: [-12, 0, -10],
    },
    { zb: zE, h: 0.07 },
  ]);
  k.push([
    0.9,
    {
      thighL: [-14, 0, 0],
      shinL: [28, 0, 0],
      footL: [64, 0, 0],
      thighR: [-14, 0, 0],
      shinR: [28, 0, 0],
      footR: [64, 0, 0],
      upper_armR: [-156, -16, 10],
      forearmR: [-20, 0, 0],
      head: [-14, 0, -10],
    },
    { zb: zE, h: 0.072 },
  ]);
  k.push([0.95, {}, { zb: zE * 0.45 }]);
  k.push([1, {}, { zb: 0 }]);
  return { sec: 3.8, hcr: 1, k };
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
  victory_dance: {
    sec: 2.6,
    k: [
      [0, {}, {}],
      [
        0.08,
        {
          upper_armL: [-150, 16, -10],
          forearmL: [0, 0, 20],
          upper_armR: [0, 0, -40],
          spine: [0, 0, -6],
          thighL: [-12, 0, 0],
          shinL: [24, 0, 0],
        },
        { h: -0.012 },
      ],
      [
        0.2,
        {
          upper_armL: [0, 0, 60],
          upper_armR: [-150, -16, 10],
          forearmR: [0, 0, -20],
          spine: [0, 0, 6],
          thighR: [-12, 0, 0],
          shinR: [24, 0, 0],
          head: [0, 0, -8],
        },
        { h: -0.012 },
      ],
      [
        0.32,
        {
          upper_armL: [-150, 16, -10],
          forearmL: [0, 0, 20],
          upper_armR: [0, 0, -40],
          spine: [0, 0, -6],
          thighL: [-12, 0, 0],
          shinL: [24, 0, 0],
          head: [0, 0, 8],
        },
        { h: -0.012 },
      ],
      [
        0.44,
        {
          upper_armL: [0, 0, 60],
          upper_armR: [-150, -16, 10],
          forearmR: [0, 0, -20],
          spine: [0, 0, 6],
          thighR: [-12, 0, 0],
          shinR: [24, 0, 0],
        },
        { h: -0.012 },
      ],
      [
        0.58,
        {
          upper_armL: [-110, 22, -5],
          forearmL: [-55, 0, 0],
          upper_armR: [-110, -22, 5],
          forearmR: [-55, 0, 0],
          hips: [0, 25, 0],
          chest: [0, -15, 0],
        },
        { h: 0.0 },
      ],
      [
        0.72,
        {
          upper_armL: [-110, 22, -5],
          forearmL: [-55, 0, 0],
          upper_armR: [-110, -22, 5],
          forearmR: [-55, 0, 0],
          hips: [0, -25, 0],
          chest: [0, 15, 0],
        },
        { h: 0.0 },
      ],
      [0.86, { upper_armL: [-156, 16, -10], upper_armR: [-156, -16, 10], head: [-10, 0, 0] }, { h: 0.03 }],
      [1, {}, {}],
    ],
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
  spin: {
    sec: 1.7,
    k: [
      [0, {}, {}],
      [
        0.15,
        {
          upper_armL: [0, 0, 80],
          upper_armR: [0, 0, -80],
          thighL: [-10, 0, 0],
          shinL: [20, 0, 0],
          thighR: [-10, 0, 0],
          shinR: [20, 0, 0],
        },
        { h: -0.02 },
      ],
      [
        0.35,
        { hips: [0, 120, 0], upper_armL: [0, 0, 90], upper_armR: [0, 0, -90], thighR: [-30, 0, 0], shinR: [60, 0, 0] },
        { h: 0.04 },
      ],
      [
        0.55,
        { hips: [0, 240, 0], upper_armL: [0, 0, 90], upper_armR: [0, 0, -90], thighR: [-30, 0, 0], shinR: [60, 0, 0] },
        { h: 0.04 },
      ],
      [
        0.75,
        { hips: [0, 360, 0], upper_armL: [-150, 16, -10], upper_armR: [-150, -16, 10], head: [-10, 0, 0] },
        { h: 0.0 },
      ],
      [1, { hips: [0, 360, 0] }, {}],
    ],
  },
  bow: {
    sec: 2.2,
    k: [
      [0, {}, {}],
      [0.2, { upper_armR: [-50, 0, -10], forearmR: [-95, 0, 0], upper_armL: [0, 0, 55], forearmL: [0, 0, 10] }, {}],
      [
        0.45,
        {
          spine: [30, 0, 0],
          chest: [20, 0, 0],
          neck: [12, 0, 0],
          head: [8, 0, 0],
          upper_armR: [-60, 0, -10],
          forearmR: [-95, 0, 0],
          upper_armL: [-20, 0, 60],
          forearmL: [0, 0, 10],
          thighL: [-6, 0, 0],
          thighR: [-6, 0, 0],
        },
        { zb: -0.02 },
      ],
      [
        0.68,
        {
          spine: [30, 0, 0],
          chest: [20, 0, 0],
          neck: [12, 0, 0],
          head: [8, 0, 0],
          upper_armR: [-60, 0, -10],
          forearmR: [-95, 0, 0],
          upper_armL: [-20, 0, 60],
          forearmL: [0, 0, 10],
          thighL: [-6, 0, 0],
          thighR: [-6, 0, 0],
        },
        { zb: -0.02 },
      ],
      [0.88, { upper_armR: [-30, 0, -10], forearmR: [-60, 0, 0], upper_armL: [0, 0, 30], head: [6, 0, 0] }, {}],
      [1, {}, {}],
    ],
  },
  moonwalk: MW(),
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
};
export const EMOTES = Object.keys(M).filter(k => !k.startsWith('drive_') && k !== 'dance_set' && k !== 'rock_set');
const ALLC = Object.keys(M);
const ease = t => t * t * (3 - 2 * t);
const REST0 = {};
export const CSW = { out: 1, up: 0, fwd: 1 };
export function install(G, P) {
  const T = G.T,
    idle = G.clip('idle');
  if (!idle || ALLC.every(n => G.clip(n))) return;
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
  for (const name of ALLC) {
    if (G.clip(name)) continue;
    const m = M[name],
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
