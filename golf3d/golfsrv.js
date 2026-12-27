/* TV mini golf rules (server/games/tvgolf.js) running in the page */
(function () {
  var module = { exports: {} },
    process = { env: {} },
    __dirname = '',
    require = function () {
      throw new Error('no fs');
    };
  // The phone is the putter: turn your aim with the arrows, then hold the big button
  // swing the phone like a putter (or swipe up). Real mini golf rules: each player plays the hole out, fewest strokes wins
  // 6 strokes at most on a hole, water costs a stroke and you play again from where you were.
  // The server rolls the ball (fixed-step physics on our own 9-hole course) and sends the path, so every screen agrees.
  ('use strict');
  const num = (v, lo, hi, d) => {
    v = +v;
    return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
  };
  const BR = 0.021,
    CUP = 0.054,
    MAXS = 6,
    G = 9.8,
    ROLL = 0.62; // ball and cup radius (m), stroke cap, gravity, carpet slowdown (m/s2)
  const R = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 }),
    box = r => [
      [r.x0, r.y0],
      [r.x1, r.y0],
      [r.x1, r.y1],
      [r.x0, r.y1],
    ];
  /* the course: felt rectangles (drawn), wall loops (closed) and lines, bumpers [x,y,r], hills [x,y,height,width], sand and
   water rectangles, a windmill (tunnel gap at x between g0..g1 on the line y), the tee and the cup. y runs from tee to cup. */
  const HOLES = [
    {
      name: 'Straight Start',
      par: 2,
      felt: [R(-0.6, 0.6, 0, 5)],
      loops: [box(R(-0.6, 0.6, 0, 5))],
      tee: [0, 0.5],
      cup: [0, 4.3],
    },
    {
      name: 'Dogleg Right',
      par: 2,
      felt: [R(-0.6, 0.6, 0, 4), R(0.6, 3.4, 2.8, 4)],
      loops: [
        [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 2.8],
          [3.4, 2.8],
          [3.4, 4],
          [-0.6, 4],
        ],
      ],
      tee: [0, 0.5],
      cup: [2.85, 3.4],
      bump: [[-0.2, 3.6, 0.12]],
    },
    {
      name: 'Bumper Garden',
      par: 3,
      felt: [R(-0.9, 0.9, 0, 6)],
      loops: [box(R(-0.9, 0.9, 0, 6))],
      tee: [0, 0.5],
      cup: [0, 5.4],
      bump: [
        [0, 2, 0.15],
        [-0.45, 3, 0.12],
        [0.45, 3, 0.12],
        [0, 4, 0.15],
        [-0.6, 4.6, 0.1],
        [0.6, 4.6, 0.1],
      ],
    },
    {
      name: 'Hill Top',
      par: 2,
      felt: [R(-0.7, 0.7, 0, 5.5)],
      loops: [box(R(-0.7, 0.7, 0, 5.5))],
      tee: [0, 0.5],
      cup: [0, 4.9],
      hills: [[0, 2.8, 0.13, 0.5]],
    },
    {
      name: 'Windmill',
      par: 3,
      felt: [R(-0.7, 0.7, 0, 7)],
      loops: [box(R(-0.7, 0.7, 0, 7))],
      lines: [
        [
          [-0.7, 3.2],
          [-0.15, 3.2],
          [-0.15, 3.9],
          [-0.7, 3.9],
        ],
        [
          [0.7, 3.2],
          [0.15, 3.2],
          [0.15, 3.9],
          [0.7, 3.9],
        ],
      ],
      mill: { y: 3.2, g0: -0.15, g1: 0.15, w: 1.6 },
      tee: [0, 0.5],
      cup: [0.2, 6.2],
    },
    {
      name: 'Duck Pond',
      par: 3,
      felt: [R(-1, 1, 0, 6.5)],
      loops: [box(R(-1, 1, 0, 6.5))],
      water: [R(-0.55, 1, 2.6, 3.7)],
      tee: [0.3, 0.5],
      cup: [0.4, 5.8],
      bump: [[-0.2, 4.6, 0.12]],
    },
    {
      name: 'Sand Corner',
      par: 3,
      felt: [R(-0.6, 0.6, 0, 3.2), R(0.6, 3.6, 2.2, 3.2), R(2.4, 3.6, 3.2, 6.2)],
      loops: [
        [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 2.2],
          [3.6, 2.2],
          [3.6, 6.2],
          [2.4, 6.2],
          [2.4, 3.2],
          [-0.6, 3.2],
        ],
      ],
      sand: [R(2.6, 3.6, 2.2, 3.0)],
      tee: [0, 0.5],
      cup: [3.0, 5.6],
      hills: [[3.0, 4.3, -0.05, 0.35]],
    },
    {
      name: 'Volcano',
      par: 3,
      felt: [R(-0.9, 0.9, 0, 6)],
      loops: [box(R(-0.9, 0.9, 0, 6))],
      tee: [0, 0.5],
      cup: [0, 4.5],
      hills: [
        [0, 4.5, 0.11, 0.42],
        [0, 4.5, -0.035, 0.09],
      ],
      bump: [
        [-0.5, 2.4, 0.12],
        [0.5, 2.4, 0.12],
      ],
    },
    {
      name: 'Grand Finale',
      par: 4,
      felt: [R(-0.9, 0.9, 0, 8)],
      loops: [box(R(-0.9, 0.9, 0, 8))],
      lines: [
        [
          [-0.12, 2.5],
          [0.12, 2.5],
          [0.12, 5],
          [-0.12, 5],
          [-0.12, 2.5],
        ],
      ],
      hills: [[-0.5, 3.7, 0.08, 0.3]],
      sand: [R(0.2, 0.9, 3.2, 4.2)],
      water: [R(-0.9, -0.35, 5.6, 6.2)],
      bump: [
        [-0.25, 7.1, 0.1],
        [0.25, 7.1, 0.1],
        [0, 6.75, 0.1],
      ],
      tee: [0, 0.5],
      cup: [0, 7.4],
    },
  ];
  // Christmas Village (same pieces: sand = snow drift, water = icy pond, mill = gingerbread house, bumpers = snowmen/presents)
  const XMAS = [
    {
      name: 'Candy Cane Lane',
      par: 2,
      felt: [R(-0.7, 0.7, 0, 5.5)],
      loops: [box(R(-0.7, 0.7, 0, 5.5))],
      bump: [
        [-0.38, 2.2, 0.09],
        [0.38, 3.4, 0.09],
      ],
      tee: [0, 0.5],
      cup: [0, 4.9],
    },
    {
      name: 'Snowman Slalom',
      par: 3,
      felt: [R(-0.9, 0.9, 0, 6.5)],
      loops: [box(R(-0.9, 0.9, 0, 6.5))],
      bump: [
        [-0.4, 2, 0.14],
        [0.4, 3.2, 0.14],
        [-0.4, 4.4, 0.14],
      ],
      tee: [0, 0.5],
      cup: [0.3, 5.8],
    },
    {
      name: 'Gingerbread House',
      par: 3,
      felt: [R(-0.75, 0.75, 0, 7.2)],
      loops: [box(R(-0.75, 0.75, 0, 7.2))],
      lines: [
        [
          [-0.75, 3.6],
          [-0.15, 3.6],
          [-0.15, 4.3],
          [-0.75, 4.3],
        ],
        [
          [0.75, 3.6],
          [0.15, 3.6],
          [0.15, 4.3],
          [0.75, 4.3],
        ],
      ],
      mill: { y: 3.6, g0: -0.15, g1: 0.15, w: 1.3 },
      tee: [0, 0.5],
      cup: [-0.25, 6.4],
    },
    {
      name: 'Frozen Pond',
      par: 3,
      felt: [R(-0.6, 0.6, 0, 4), R(-3.4, -0.6, 2.8, 4)],
      loops: [
        [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 4],
          [-3.4, 4],
          [-3.4, 2.8],
          [-0.6, 2.8],
        ],
      ],
      water: [R(-2.3, -1.3, 2.8, 3.25)],
      tee: [0, 0.5],
      cup: [-2.85, 3.45],
    },
    {
      name: 'Sled Hill',
      par: 2,
      felt: [R(-0.7, 0.7, 0, 6)],
      loops: [box(R(-0.7, 0.7, 0, 6))],
      hills: [
        [-0.3, 2.5, 0.1, 0.4],
        [0.3, 3.7, 0.1, 0.4],
      ],
      tee: [0, 0.5],
      cup: [0, 5.3],
    },
    {
      name: 'Snow Drift Corner',
      par: 3,
      felt: [R(-0.6, 0.6, 0, 3.4), R(0.6, 3.2, 2.2, 3.4)],
      loops: [
        [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 2.2],
          [3.2, 2.2],
          [3.2, 3.4],
          [-0.6, 3.4],
        ],
      ],
      sand: [R(1.3, 2.1, 2.2, 2.75), R(-0.6, -0.05, 2.7, 3.4)],
      tee: [0, 0.5],
      cup: [2.65, 2.85],
    },
    {
      name: "Santa's Chimney",
      par: 3,
      felt: [R(-0.9, 0.9, 0, 6)],
      loops: [box(R(-0.9, 0.9, 0, 6))],
      hills: [
        [0, 4.6, 0.09, 0.4],
        [0, 4.6, -0.03, 0.09],
      ],
      bump: [
        [-0.45, 3, 0.11],
        [0.45, 3, 0.11],
        [0, 2.1, 0.1],
      ],
      tee: [0, 0.5],
      cup: [0, 4.6],
    },
    {
      name: 'Reindeer Run',
      par: 3,
      felt: [R(-1, 1, 0, 6.5)],
      loops: [box(R(-1, 1, 0, 6.5))],
      lines: [
        [
          [-0.1, 1.8],
          [0.1, 1.8],
          [0.1, 4.2],
          [-0.1, 4.2],
          [-0.1, 1.8],
        ],
      ],
      water: [R(0.45, 1, 2.4, 3.4)],
      bump: [[-0.55, 3, 0.1]],
      tee: [0, 0.5],
      cup: [0.2, 5.7],
    },
    {
      name: 'North Pole Finale',
      par: 4,
      felt: [R(-0.9, 0.9, 0, 8.5)],
      loops: [box(R(-0.9, 0.9, 0, 8.5))],
      sand: [R(-0.9, -0.3, 3, 4)],
      hills: [[0.4, 3.5, 0.08, 0.3]],
      water: [R(0.35, 0.9, 5.4, 6)],
      bump: [
        [-0.25, 7.5, 0.1],
        [0.25, 7.5, 0.1],
        [0, 7.15, 0.1],
      ],
      tee: [0, 0.5],
      cup: [0, 7.8],
    },
  ];
  // four new courses, each with its
  // own 9 hole shapes. New obstacle pieces (the ball's roll, bounce, friction and the swing are unchanged)
  //   gates  [{a,b,per,open,off}]   a wall segment a-b that is shut for part of each beat (closed when frac(t/per+off) >= open)
  //   movers [{p0,p1,r,per,off}]    a round bumper sliding p0 <-> p1 (eased), or {c,R,r,per,off} circling c
  //   tele   [{a,b,dir,r}]          drop into a (within r) and pop out of b heading dir, keeping most of the speed
  //   boost  [{r,dir,acc}]          a pad that pushes the ball along dir (m/s2)
  //   slick  [R]                    low friction ground (the ball glides about 3x further)
  // Pirate Cove round 2: islands in a lagoon joined by planks, the tide, a rocking deck, a cannon that fires the
  // ball, barrels rolling off a tower, gold doubloons on every hole. surf = what the green is made of (sand beach or ship deck).
  //   tide  { r: [R], per, low, off }  those areas are water while frac(t/per+off) >= low (high tide); a ball that starts there may leave
  //   tilt  { per, amp, off }          the deck rocks: a sideways push of amp*sin(2pi(t/per+off)) m/s2 (less than the carpet's slowdown)
  //   coins [[x, y]]                   doubloons; the first ball over one takes it (it stays gone for the rest of the hole)
  //   movers saw: 1                    the mover runs p0 -> p1 at an even speed, then starts again at p0 (a barrel rolling down a ramp)
  //   tele fly: s                      the cannon: the ball flies s seconds through the air from a to b
  // Pirate Cove round 3.
  // Like Dino Valley, the plain rectangles get real shapes (doglegs and L's): Gangplank turns right after the plank, Low Tide is a Z
  // past the tide flats, Barrel Roll hooks left at the barrel tower, Skull Cave turns right out of the cave. Same pieces as round 2.
  const PIRATE = [
    {
      name: 'Gangplank',
      par: 3,
      surf: 'sand',
      felt: [R(-0.7, 0.7, 0, 5.4), R(0.7, 2.6, 4.2, 5.4)],
      loops: [
        [
          [-0.7, 0],
          [0.7, 0],
          [0.7, 4.2],
          [2.6, 4.2],
          [2.6, 5.4],
          [-0.7, 5.4],
        ],
      ],
      water: [R(-0.7, -0.2, 1.5, 4.0), R(0.2, 0.7, 1.5, 4.0)],
      lines: [
        [
          [-0.2, 1.5],
          [-0.2, 2.3],
        ],
        [
          [0.2, 3.2],
          [0.2, 4.0],
        ],
      ],
      coins: [
        [0, 2.1],
        [0, 3.5],
        [1.2, 4.8],
      ],
      via: [[0, 4.8]],
      tee: [0, 0.5],
      cup: [2.0, 4.8],
    },
    {
      name: 'Low Tide',
      par: 3,
      surf: 'sand',
      felt: [R(-1.2, 1.2, 0, 4.7), R(1.2, 3.2, 3.4, 4.7), R(2.0, 3.2, 4.7, 6.4)],
      loops: [
        [
          [-1.2, 0],
          [1.2, 0],
          [1.2, 3.4],
          [3.2, 3.4],
          [3.2, 6.4],
          [2.0, 6.4],
          [2.0, 4.7],
          [-1.2, 4.7],
        ],
      ],
      tide: { r: [R(-0.5, 1.2, 1.3, 3.4)], per: 10, low: 0.5, off: 0 },
      movers: [
        { p0: [2.15, 5.3], p1: [3.05, 5.3], r: 0.07, per: 3.2, off: 0 },
        { p0: [-0.85, 2.2], p1: [-0.85, 3.8], r: 0.07, per: 3.6, off: 0.5 },
      ],
      coins: [
        [0.35, 2.6],
        [-0.85, 1.4],
        [1.9, 4.05],
      ],
      via: [
        [0, 4.05],
        [2.6, 4.05],
      ],
      tee: [0.5, 0.5],
      cup: [2.6, 5.9],
    },
    {
      name: 'Rocking Deck',
      par: 3,
      surf: 'deck',
      felt: [R(-1, 1, 0, 6.5)],
      loops: [box(R(-1, 1, 0, 6.5))],
      tilt: { per: 4.5, amp: 0.38, off: 0 },
      bump: [[0, 3.2, 0.13]],
      movers: [
        { p0: [-0.8, 2.1], p1: [0.8, 2.1], r: 0.06, per: 4.5, off: 0 },
        { p0: [-0.8, 4.3], p1: [0.8, 4.3], r: 0.06, per: 4.5, off: 0 },
      ],
      coins: [
        [-0.6, 2.8],
        [0.6, 3.7],
        [0, 5.0],
      ],
      tee: [0, 0.5],
      cup: [0.3, 5.8],
    },
    {
      name: 'Cannon Shot',
      par: 3,
      surf: 'deck',
      felt: [R(-0.6, 0.6, 0, 3), R(0.6, 1.4, 1.6, 3), R(1.4, 2.8, 1.6, 6.6)],
      loops: [
        [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 1.6],
          [2.8, 1.6],
          [2.8, 6.6],
          [1.4, 6.6],
          [1.4, 3],
          [-0.6, 3],
        ],
      ],
      bump: [
        [1.8, 4.2, 0.09],
        [2.4, 4.9, 0.09],
      ],
      coins: [
        [0, 1.6],
        [2.1, 3.2],
        [1.7, 5.4],
      ],
      tee: [0, 0.5],
      cup: [2.1, 5.9],
    },
    {
      name: 'Barrel Roll',
      par: 3,
      surf: 'sand',
      felt: [R(-1, 1, 0, 6.5), R(-2.6, -1, 5.3, 6.5)],
      loops: [
        [
          [-1, 0],
          [1, 0],
          [1, 6.5],
          [-2.6, 6.5],
          [-2.6, 5.3],
          [-1, 5.3],
        ],
      ],
      movers: [0, 1 / 3, 2 / 3].map(o => ({ p0: [-0.85, 5.3], p1: [0.85, 1.5], r: 0.1, per: 3.0, off: o, saw: 1 })),
      bump: [[0.6, 4.4, 0.1]],
      coins: [
        [-0.5, 2.5],
        [0.4, 3.5],
        [-1.8, 5.9],
      ],
      via: [[0, 5.9]],
      tee: [0, 0.5],
      cup: [-2.0, 5.9],
    },
    {
      name: 'Shark Lagoon',
      par: 4,
      surf: 'sand',
      felt: [R(-1.0, 1.4, 0, 6.0)],
      loops: [box(R(-1.0, 1.4, 0, 6.0))],
      water: [
        R(-1.0, -0.7, 0, 1.6),
        R(0.7, 1.4, 0, 1.6),
        R(-1.0, -0.15, 1.6, 2.4),
        R(0.15, 1.4, 1.6, 2.4),
        R(1.0, 1.4, 2.4, 3.8),
        R(-1.0, 0.55, 3.8, 4.6),
        R(0.85, 1.4, 3.8, 4.6),
        R(-1.0, -0.2, 4.6, 6.0),
      ],
      coins: [
        [0, 2.0],
        [-0.6, 3.1],
        [0.7, 4.2],
      ],
      tee: [0, 0.5],
      cup: [0.6, 5.4],
    },
    {
      name: 'Treasure Island',
      par: 3,
      surf: 'sand',
      felt: [R(-1.5, 1.5, 0, 5.4)],
      loops: [box(R(-1.5, 1.5, 0, 5.4)), box(R(-0.55, 0.55, 2.0, 3.4))],
      water: [R(-0.85, 0.85, 1.7, 2.0), R(-0.85, 0.85, 3.4, 3.7), R(-0.85, -0.55, 2.0, 3.4), R(0.55, 0.85, 2.0, 3.4)],
      bump: [[1.1, 2.7, 0.1]],
      coins: [
        [-0.35, 4.6],
        [0.35, 4.6],
        [0, 4.95],
        [0, 4.25],
      ],
      tee: [-1.1, 0.5],
      cup: [0, 4.6],
    },
    {
      name: 'Skull Cave',
      par: 3,
      surf: 'sand',
      felt: [R(-0.7, 0.7, 0, 5.2), R(-0.7, 2.6, 5.2, 6.4)],
      loops: [
        [
          [-0.7, 0],
          [0.7, 0],
          [0.7, 5.2],
          [2.6, 5.2],
          [2.6, 6.4],
          [-0.7, 6.4],
        ],
      ],
      lines: [
        [
          [-0.7, 2.4],
          [-0.18, 2.4],
        ],
        [
          [0.18, 2.4],
          [0.7, 2.4],
        ],
        [
          [-0.7, 4.6],
          [-0.45, 4.6],
        ],
        [
          [-0.25, 4.6],
          [0.25, 4.6],
        ],
        [
          [0.45, 4.6],
          [0.7, 4.6],
        ],
      ],
      gates: [{ a: [-0.18, 2.4], b: [0.18, 2.4], per: 2.6, open: 0.55, off: 0, kind: 'jaw' }],
      coins: [
        [0, 1.6],
        [0, 3.5],
        [1.2, 5.8],
      ],
      via: [[0, 5.8]],
      tee: [0, 0.5],
      cup: [2.0, 5.8],
    },
    {
      name: 'X Marks the Spot',
      par: 4,
      surf: 'sand',
      felt: [R(-1.4, 1.4, 0, 8)],
      loops: [box(R(-1.4, 1.4, 0, 8))],
      lines: [
        [
          [-0.8, 4.0],
          [1.4, 4.0],
        ],
      ],
      tide: { r: [R(-1.4, -0.8, 3.6, 4.4)], per: 10, low: 0.5, off: 0.25 },
      bump: [[-0.4, 5.8, 0.1]],
      hills: [[0, 7.1, 0.05, 0.5]],
      coins: [
        [-1.1, 4.0],
        [0.5, 6.4],
        [-0.6, 6.8],
        [-0.9, 2.4],
      ],
      tee: [0, 0.5],
      cup: [0, 7.1],
    },
  ];
  // Neon Nights round 2, "After Hours at the Galaxy Arcade". Mini golf that plays like pinball.
  // New pieces (only Neon holes use them; every other course rolls bit-for-bit as before)
  //   kick  [[x, y, r]]                 kickers: a bumper that punches the ball away at 1.5 m/s or more
  //   flips [{p, L, a0, a1, per, off}]  flippers: a bat pivoting at p (length L) that rests at angle a0 and snaps to a1 on its beat
  //                                     (angles like aim: 0 = up the hole, +pi/2 = to the right)
  //   spin  {c, R, w}                   a turntable floor that carries the ball round (w rad/s) and flings it outward
  //   via   [[x, y]]                  aim points for bots / the timeout putt round corners (first clear one counted from the cup)
  //   targ  [[x, y]]                    glowing targets: roll over every one before you sink the ball = 1 stroke off that hole (jackpot)
  const NEON = [
    {
      name: 'Light Tunnel',
      par: 3,
      felt: [R(-0.65, 0.65, 0, 4.7), R(0.65, 2.3, 3.4, 7.2)],
      loops: [
        [
          [-0.65, 0],
          [0.65, 0],
          [0.65, 3.4],
          [2.3, 3.4],
          [2.3, 7.2],
          [0.65, 7.2],
          [0.65, 4.7],
          [-0.65, 4.7],
        ],
      ],
      targ: [
        [0, 1.8],
        [0, 3.6],
        [1.6, 5.3],
      ],
      via: [
        [0, 4.05],
        [1.6, 4.05],
      ],
      tee: [0, 0.5],
      cup: [1.6, 6.6],
    },
    {
      name: 'Pinball Alley',
      par: 3,
      felt: [R(-1.1, 1.1, 0, 6.5)],
      loops: [box(R(-1.1, 1.1, 0, 6.5))],
      kick: [
        [-0.55, 2.2, 0.11],
        [0.55, 2.2, 0.11],
        [0, 3.0, 0.12],
        [-0.6, 3.9, 0.11],
        [0.6, 3.9, 0.11],
      ],
      targ: [
        [-0.85, 3.0],
        [0.85, 3.0],
        [-0.75, 5.6],
        [0.75, 5.6],
      ],
      via: [
        [-0.28, 4.6],
        [0.28, 4.6],
      ],
      tee: [0, 0.5],
      cup: [0, 5.85],
    },
    {
      name: 'Laser Grid',
      par: 3,
      felt: [R(-0.7, 0.7, 0, 5.8), R(-2.8, -0.7, 4.6, 5.8)],
      loops: [
        [
          [-0.7, 0],
          [0.7, 0],
          [0.7, 5.8],
          [-2.8, 5.8],
          [-2.8, 4.6],
          [-0.7, 4.6],
        ],
      ],
      gates: [
        { a: [-0.7, 1.6], b: [0.7, 1.6], per: 2.4, open: 0.62, off: 0, kind: 'laser' },
        { a: [-0.7, 2.8], b: [0.7, 2.8], per: 2.4, open: 0.62, off: 0.6, kind: 'laser' },
        { a: [-0.7, 4.0], b: [0.7, 4.0], per: 2.4, open: 0.62, off: 0.2, kind: 'laser' },
      ],
      targ: [
        [-0.4, 1.0],
        [0.4, 2.2],
        [-0.4, 3.4],
        [-1.0, 5.2],
      ],
      via: [[0, 5.2]],
      tee: [0, 0.5],
      cup: [-2.3, 5.2],
    },
    {
      name: 'Flipper Fun',
      par: 3,
      felt: [R(-1, 1, 0, 6)],
      loops: [box(R(-1, 1, 0, 6))],
      lines: [
        [
          [-1, 4.5],
          [-0.6, 4.5],
        ],
        [
          [0.6, 4.5],
          [1, 4.5],
        ],
      ],
      flips: [
        { p: [-0.6, 4.5], L: 0.46, a0: 1.42, a1: 2.45, per: 3.0, off: 0 },
        { p: [0.6, 4.5], L: 0.46, a0: -1.42, a1: -2.45, per: 3.0, off: 0.5 },
      ],
      targ: [
        [-0.7, 2.2],
        [0.7, 3.2],
        [0.45, 5.4],
      ],
      tee: [0, 0.5],
      cup: [0, 5.3],
    },
    {
      name: 'Turntable',
      par: 3,
      felt: [R(-0.5, 0.5, 0, 2.2), R(-1.3, 1.3, 2.2, 4.6), R(1.3, 2.5, 3.5, 4.6)],
      loops: [
        [
          [-0.5, 0],
          [0.5, 0],
          [0.5, 2.2],
          [1.3, 2.2],
          [1.3, 3.5],
          [2.5, 3.5],
          [2.5, 4.6],
          [-1.3, 4.6],
          [-1.3, 2.2],
          [-0.5, 2.2],
        ],
      ],
      spin: { c: [0, 3.4], R: 0.85, w: 1.6 },
      bump: [[0, 3.4, 0.13]],
      targ: [
        [0.55, 3.7],
        [-0.55, 3.1],
        [-0.25, 4.0],
        [0, 1.4],
      ],
      via: [
        [0.4, 2.6],
        [1.0, 4.05],
      ],
      tee: [0, 0.5],
      cup: [2.0, 4.05],
    },
    {
      name: 'Warp Zone',
      par: 3,
      felt: [R(-0.7, 0.7, 0, 3.4), R(1.5, 3.7, 0.8, 6.6)],
      loops: [box(R(-0.7, 0.7, 0, 3.4)), box(R(1.5, 3.7, 0.8, 6.6))],
      tele: [
        { a: [-0.38, 3.0], b: [1.9, 1.3], dir: 0.5, r: 0.14 },
        { a: [0, 3.12], b: [2.6, 4.4], dir: 0, r: 0.12 },
        { a: [0.38, 3.0], b: [3.3, 1.3], dir: -0.5, r: 0.14 },
      ],
      targ: [
        [-0.45, 1.9],
        [0.45, 2.3],
        [2.0, 3.0],
        [3.2, 3.0],
      ],
      via: [[0, 3.12]],
      tee: [0, 0.5],
      cup: [2.6, 5.9],
    },
    {
      name: 'Bank Shot',
      par: 3,
      felt: [R(-1.6, -0.4, 0, 5), R(-1.6, 1.6, 5, 6.2), R(0.4, 1.6, 1.5, 5)],
      loops: [
        [
          [-1.6, 0],
          [-0.4, 0],
          [-0.4, 5],
          [0.4, 5],
          [0.4, 1.5],
          [1.6, 1.5],
          [1.6, 6.2],
          [-1.6, 6.2],
        ],
      ],
      targ: [
        [-1.0, 3.0],
        [0, 5.6],
        [1.0, 4.0],
      ],
      via: [
        [-1.0, 5.6],
        [1.0, 5.6],
      ],
      tee: [-1.0, 0.5],
      cup: [1.0, 2.2],
    },
    {
      name: 'Glow Maze',
      par: 4,
      felt: [R(-1.4, 1.4, 0, 6.6)],
      loops: [box(R(-1.4, 1.4, 0, 6.6))],
      lines: [
        [
          [-1.4, 1.8],
          [0.75, 1.8],
        ],
        [
          [-0.75, 3.3],
          [1.4, 3.3],
        ],
        [
          [-1.4, 4.8],
          [0.75, 4.8],
        ],
      ],
      targ: [
        [1.05, 1.8],
        [-1.05, 3.3],
        [1.05, 4.8],
      ],
      via: [
        [1.05, 1.8],
        [-1.05, 3.3],
        [1.05, 4.8],
      ],
      tee: [-0.6, 0.5],
      cup: [-0.5, 5.9],
    },
    {
      name: 'Jackpot',
      par: 3,
      felt: [R(-0.8, 0.8, 0, 7.5)],
      loops: [box(R(-0.8, 0.8, 0, 7.5))],
      hills: [
        [0, 7.6, 0.16, 2.4],
        [0, 6.6, -0.03, 0.09],
      ],
      bump: [
        [-0.45, 3.0, 0.09],
        [0.45, 3.8, 0.09],
      ],
      targ: [
        [-0.5, 2.2],
        [0.5, 3.0],
        [0, 4.6],
        [-0.4, 5.6],
      ],
      tee: [0, 0.5],
      cup: [0, 6.6],
    },
  ];
  // Dino Valley round 2, "Expedition Dino Valley". Every hole is its own jungle canyon with a real shape
  // New pieces (only Dino holes use them; every other course rolls bit-for-bit as before)
  //   tar   [R]       sticky tar: like sand but stickier (the ball almost stops)
  //   ledge [y, h]    the TV draws everything below y raised by h (an upper rock ledge); the server rolls it flat
  //   cliff 1         the tele is a cliff edge: the ball drops off it and lands on the lower green (drawn a level lower)
  // lava = water (+1 stroke), boulders = movers, the tail = a gate of kind 'tail', footprints = shallow dips (negative hills).
  const DINO = [
    {
      name: 'Footprint Trail',
      par: 3,
      felt: [R(-0.6, 0.6, 0, 3.2), R(-0.6, 2.2, 3.2, 4.4), R(1.0, 2.2, 4.4, 7.4)],
      loops: [
        [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 3.2],
          [2.2, 3.2],
          [2.2, 7.4],
          [1.0, 7.4],
          [1.0, 4.4],
          [-0.6, 4.4],
        ],
      ],
      hills: [
        [-0.18, 1.3, -0.035, 0.2],
        [0.2, 2.2, -0.035, 0.2],
        [0.4, 3.8, -0.035, 0.2],
        [1.35, 3.75, -0.035, 0.2],
        [1.85, 5.2, -0.035, 0.2],
      ],
      via: [
        [0, 3.8],
        [1.6, 3.8],
      ],
      tee: [0, 0.5],
      cup: [1.6, 6.7],
    },
    {
      name: 'Ribcage Tunnel',
      par: 3,
      felt: [R(-0.7, 0.7, 0, 5.2), R(-2.7, -0.7, 4.0, 5.2)],
      loops: [
        [
          [-0.7, 0],
          [0.7, 0],
          [0.7, 5.2],
          [-2.7, 5.2],
          [-2.7, 4.0],
          [-0.7, 4.0],
        ],
      ],
      bump: [1.4, 2.0, 2.6, 3.2]
        .flatMap(y => [
          [-0.6, y, 0.07],
          [0.6, y, 0.07],
        ])
        .concat([
          [-1.3, 4.1, 0.06],
          [-1.9, 4.1, 0.06],
          [-1.3, 5.1, 0.06],
          [-1.9, 5.1, 0.06],
        ]),
      via: [[0, 4.6]],
      tee: [0, 0.5],
      cup: [-2.2, 4.6],
    },
    {
      name: 'Tar Pit',
      par: 3,
      felt: [R(-0.7, 0.7, 0, 4.4), R(0.7, 3.4, 3.0, 4.4), R(2.2, 3.4, 4.4, 6.2)],
      loops: [
        [
          [-0.7, 0],
          [0.7, 0],
          [0.7, 3.0],
          [3.4, 3.0],
          [3.4, 6.2],
          [2.2, 6.2],
          [2.2, 4.4],
          [-0.7, 4.4],
        ],
      ],
      tar: [R(-0.7, 0.05, 1.6, 2.5), R(1.3, 2.2, 3.0, 3.75), R(2.2, 3.0, 4.6, 5.0)],
      sand: [R(-0.7, 0.05, 1.6, 2.5), R(1.3, 2.2, 3.0, 3.75), R(2.2, 3.0, 4.6, 5.0)],
      via: [
        [0, 3.7],
        [2.8, 3.7],
      ],
      tee: [0, 0.5],
      cup: [2.8, 5.6],
    },
    {
      name: 'Lava Bridge',
      par: 3,
      felt: [R(-1.2, 1.2, 0, 2.6), R(-0.28, 0.28, 2.6, 3.8), R(-1.2, 1.2, 3.8, 6.4)],
      loops: [
        [
          [-1.2, 0],
          [1.2, 0],
          [1.2, 2.6],
          [0.28, 2.6],
          [0.28, 3.8],
          [1.2, 3.8],
          [1.2, 6.4],
          [-1.2, 6.4],
          [-1.2, 3.8],
          [-0.28, 3.8],
          [-0.28, 2.6],
          [-1.2, 2.6],
        ],
      ],
      bump: [
        [-0.7, 4.9, 0.1],
        [0.55, 5.3, 0.1],
      ],
      tee: [0, 0.5],
      cup: [-0.2, 5.7],
    },
    {
      name: 'Boulder Run',
      par: 3,
      felt: [R(-1.1, 1.1, 0, 6.6), R(1.1, 2.6, 5.4, 6.6)],
      loops: [
        [
          [-1.1, 0],
          [1.1, 0],
          [1.1, 5.4],
          [2.6, 5.4],
          [2.6, 6.6],
          [-1.1, 6.6],
        ],
      ],
      movers: [
        { p0: [-0.9, 2.0], p1: [0.9, 3.0], r: 0.15, per: 3.4, off: 0 },
        { p0: [0.9, 3.6], p1: [-0.9, 4.6], r: 0.15, per: 3.0, off: 0.4 },
      ],
      via: [[0.4, 6.0]],
      tee: [0, 0.5],
      cup: [2.0, 6.0],
    },
    {
      name: 'Swinging Tail',
      par: 3,
      felt: [R(-0.75, 0.75, 0, 7)],
      loops: [box(R(-0.75, 0.75, 0, 7))],
      lines: [
        [
          [-0.75, 5.0],
          [0.25, 5.0],
        ],
      ],
      gates: [{ a: [-0.75, 3.4], b: [0.75, 3.4], per: 2.6, open: 0.45, off: 0, kind: 'tail' }],
      via: [[0.5, 5.4]],
      tee: [0, 0.5],
      cup: [-0.2, 6.3],
    },
    {
      name: 'Nest Hill',
      par: 3,
      felt: [R(-1.3, 1.3, 0, 5.8)],
      loops: [
        [
          [-1.3, 0],
          [1.3, 0],
          [1.3, 4.9],
          [0.4, 5.8],
          [-0.4, 5.8],
          [-1.3, 4.9],
        ],
      ],
      hills: [
        [0, 4.2, 0.07, 0.55],
        [0, 4.2, -0.025, 0.09],
      ],
      bump: [30, 75, 105, 150, 210, 250, 290, 330].map(a => [
        +(0.52 * Math.cos((a * Math.PI) / 180)).toFixed(3),
        +(4.2 + 0.52 * Math.sin((a * Math.PI) / 180)).toFixed(3),
        0.08,
      ]),
      tee: [0, 0.5],
      cup: [0, 4.2],
    },
    {
      name: 'Cliff Drop',
      par: 3,
      felt: [R(-0.6, 0.6, 0, 3.0), R(-1.2, 1.2, 3.8, 7.6)],
      loops: [box(R(-0.6, 0.6, 0, 3.0)), box(R(-1.2, 1.2, 3.8, 7.6))],
      cliff: 1,
      ledge: [3.4, 0.55],
      tele: [{ a: [0, 2.75], b: [0, 4.3], dir: 0, r: 0.2, fly: 0.8 }],
      bump: [
        [-0.5, 5.6, 0.1],
        [0.45, 6.2, 0.1],
      ],
      tee: [0, 0.5],
      cup: [-0.3, 7.0],
    },
    {
      name: 'Volcano Summit',
      par: 4,
      felt: [R(-1.6, 1.6, 0, 6.2)],
      loops: [box(R(-1.6, 1.6, 0, 6.2))],
      lines: [
        [
          [-1.6, 1.7],
          [0.85, 1.7],
        ],
        [
          [-0.85, 3.3],
          [1.6, 3.3],
        ],
      ],
      water: [R(-1.6, -1.15, 4.5, 6.2), R(1.15, 1.6, 4.5, 6.2)],
      hills: [
        [0, 5.0, 0.13, 0.5],
        [0, 5.0, -0.04, 0.1],
      ],
      via: [
        [1.25, 1.7],
        [-1.25, 3.3],
      ],
      tee: [-0.6, 0.5],
      cup: [0, 5.0],
    },
  ];
  const COURSES = {
    park: { name: 'Sunny Park', holes: HOLES, six: [0, 1, 3, 4, 5, 8], three: [1, 4, 8] },
    xmas: { name: 'Christmas Village', holes: XMAS, six: [0, 1, 2, 3, 6, 8], three: [2, 3, 8] },
    pirate: { name: 'Pirate Cove', holes: PIRATE, six: [0, 1, 3, 4, 5, 8], three: [1, 4, 8] },
    neon: { name: 'Neon Nights', holes: NEON, six: [0, 1, 2, 4, 6, 8], three: [2, 4, 8] },
    dino: { name: 'Dino Valley', holes: DINO, six: [0, 1, 2, 4, 5, 8], three: [2, 5, 8] },
  };
  const CS = st => COURSES[st.course] || COURSES.park,
    HS = st => CS(st).holes;
  const height = (h, x, y) =>
    (h.hills || []).reduce((a, k) => a + k[2] * Math.exp(-((x - k[0]) ** 2 + (y - k[1]) ** 2) / (2 * k[3] * k[3])), 0);
  const inR = (r, x, y) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
  function segs(h) {
    const out = [];
    for (const L of h.loops || []) for (let i = 0; i < L.length; i++) out.push([L[i], L[(i + 1) % L.length]]);
    for (const L of h.lines || []) for (let i = 0; i + 1 < L.length; i++) out.push([L[i], L[i + 1]]);
    return out;
  }
  const frac = v => v - Math.floor(v),
    gateShut = (g, t) => frac(t / g.per + (g.off || 0)) >= g.open;
  const moverAt = (m, t) => {
    if (m.saw) {
      const u = frac(t / m.per + (m.off || 0));
      return [
        m.p0[0] + (m.p1[0] - m.p0[0]) * u,
        m.p0[1] + (m.p1[1] - m.p0[1]) * u,
        (m.p1[0] - m.p0[0]) / m.per,
        (m.p1[1] - m.p0[1]) / m.per,
      ];
    }
    const a = Math.PI * 2 * (t / m.per + (m.off || 0)),
      w = (Math.PI * 2) / m.per;
    if (m.c)
      return [m.c[0] + m.R * Math.cos(a), m.c[1] + m.R * Math.sin(a), -m.R * w * Math.sin(a), m.R * w * Math.cos(a)];
    const k = 0.5 - 0.5 * Math.cos(a),
      dk = 0.5 * w * Math.sin(a);
    return [
      m.p0[0] + (m.p1[0] - m.p0[0]) * k,
      m.p0[1] + (m.p1[1] - m.p0[1]) * k,
      (m.p1[0] - m.p0[0]) * dk,
      (m.p1[1] - m.p0[1]) * dk,
    ];
  };
  const flipAt = (f, t) => {
    const u = frac(t / f.per + (f.off || 0)),
      d = f.a1 - f.a0;
    return u < 0.1
      ? [f.a0 + (d * u) / 0.1, d / (0.1 * f.per)]
      : u < 0.3
        ? [f.a1, 0]
        : u < 0.6
          ? [f.a1 - (d * (u - 0.3)) / 0.3, -d / (0.3 * f.per)]
          : [f.a0, 0];
  };
  const tideHigh = (td, t) => frac(t / td.per + (td.off || 0)) >= td.low;
  const MILL_BLADES = 4,
    millBlocked = (m, t) => {
      const a = (m.w * t) % ((Math.PI * 2) / MILL_BLADES);
      const d = Math.min(a, (Math.PI * 2) / MILL_BLADES - a);
      return d < 0.28;
    }; // a blade is down across the tunnel
  /*
   * roll one putt: start x,y, direction (radians, 0 = straight up the hole), speed (m/s), windmill
   * phase. Returns the path (30 fps),
   *    bounce events, where it stopped, and whether it sank or went in the water.
   */
  function roll(h, x, y, dir, v0, ph, took, lit) {
    const tk = new Set(took || []),
      lt = new Set(lit || []);
    let tideFree = !!(h.tide && h.tide.r.some(r => inR(r, x, y)));
    const S = segs(h),
      dt = 1 / 240;
    let vx = Math.sin(dir) * v0,
      vy = Math.cos(dir) * v0,
      t = 0;
    const path = [[r3(x), r3(y)]],
      ev = [];
    let sunk = false,
      water = false,
      lastBounce = -1,
      tcool = -1;
    for (let step = 0; step < 240 * 14; step++) {
      t += dt;
      const sand = (h.sand || []).some(r => inR(r, x, y));
      // slopes: gravity down the hill
      const e = 0.004,
        gx = (height(h, x + e, y) - height(h, x - e, y)) / (2 * e),
        gy = (height(h, x, y + e) - height(h, x, y - e)) / (2 * e);
      vx -= G * gx * 0.72 * dt;
      vy -= G * gy * 0.72 * dt;
      if (h.spin) {
        const q = h.spin,
          rx = x - q.c[0],
          ry = y - q.c[1];
        if (rx * rx + ry * ry < q.R * q.R) {
          const k = Math.min(1, 1.6 * dt),
            o = q.w * q.w * 0.45 * dt;
          vx += (-q.w * ry - vx) * k + rx * o;
          vy += (q.w * rx - vy) * k + ry * o;
        }
      }
      if (h.tilt) vx += h.tilt.amp * Math.sin(Math.PI * 2 * ((ph + t) / h.tilt.per + (h.tilt.off || 0))) * dt;
      // rolling friction (sand is much slower)
      const slick = h.slick && h.slick.some(r => inR(r, x, y));
      for (const b of h.boost || [])
        if (inR(b.r, x, y)) {
          vx += Math.sin(b.dir) * b.acc * dt;
          vy += Math.cos(b.dir) * b.acc * dt;
        }
      const dec = (sand ? ROLL * 6 : slick ? ROLL * 0.33 : ROLL) * dt;
      const sp2 = Math.hypot(vx, vy);
      if (sp2 <= dec) {
        vx = vy = 0;
      } else {
        vx -= (vx / sp2) * dec;
        vy -= (vy / sp2) * dec;
      }
      let nx = x + vx * dt,
        ny = y + vy * dt;
      // the cup: slow enough over the hole = in; too fast = lips out
      const cd = Math.hypot(nx - h.cup[0], ny - h.cup[1]);
      if (cd < CUP - BR * 0.3) {
        const s = Math.hypot(vx, vy);
        if (s < 1.35) {
          sunk = true;
          x = h.cup[0];
          y = h.cup[1];
          ev.push({ i: Math.ceil(t * 30), t: 'sink' });
          break;
        }
        if (!ev.some(e => e.t === 'lip' && e.i > Math.ceil(t * 30) - 10)) ev.push({ i: Math.ceil(t * 30), t: 'lip' });
        const k = (Math.random() - 0.5) * 0.6;
        const c = Math.cos(k),
          s2 = Math.sin(k);
        [vx, vy] = [(vx * c - vy * s2) * 0.85, (vx * s2 + vy * c) * 0.85];
        if (!ev.length || ev[ev.length - 1].t !== 'lip') ev.push({ i: Math.ceil(t * 30), t: 'lip' });
      }
      // walls
      const S2 = h.gates ? S.concat(h.gates.filter(g => gateShut(g, ph + t)).map(g => [g.a, g.b])) : S;
      for (const [a, b] of S2) {
        const ex = b[0] - a[0],
          ey = b[1] - a[1],
          L2 = ex * ex + ey * ey,
          u = Math.max(0, Math.min(1, ((nx - a[0]) * ex + (ny - a[1]) * ey) / L2)),
          px = a[0] + ex * u,
          py = a[1] + ey * u,
          dx = nx - px,
          dy = ny - py,
          d = Math.hypot(dx, dy);
        if (d < BR) {
          const nnx = dx / (d || 1),
            nny = dy / (d || 1),
            vn = vx * nnx + vy * nny;
          if (vn < 0) {
            vx -= 1.72 * vn * nnx;
            vy -= 1.72 * vn * nny;
            if (t - lastBounce > 0.05 && Math.abs(vn) > 0.15) {
              ev.push({ i: Math.ceil(t * 30), t: 'wall', p: r3(Math.abs(vn)) });
              lastBounce = t;
            }
          }
          nx = px + nnx * BR;
          ny = py + nny * BR;
        }
      }
      for (const [bx, by, r] of h.bump || []) {
        const dx = nx - bx,
          dy = ny - by,
          d = Math.hypot(dx, dy);
        if (d < r + BR) {
          const nnx = dx / d,
            nny = dy / d,
            vn = vx * nnx + vy * nny;
          if (vn < 0) {
            vx -= 1.85 * vn * nnx;
            vy -= 1.85 * vn * nny;
            ev.push({ i: Math.ceil(t * 30), t: 'bump', p: r3(Math.abs(vn)) });
          }
          nx = bx + nnx * (r + BR);
          ny = by + nny * (r + BR);
        }
      }
      for (const m of h.movers || []) {
        const [mx, my, mvx, mvy] = moverAt(m, ph + t),
          dx = nx - mx,
          dy = ny - my,
          d = Math.hypot(dx, dy);
        if (d < m.r + BR) {
          const nnx = dx / (d || 1),
            nny = dy / (d || 1);
          let rvx = vx - mvx,
            rvy = vy - mvy;
          const vn = rvx * nnx + rvy * nny;
          if (vn < 0) {
            rvx -= 1.85 * vn * nnx;
            rvy -= 1.85 * vn * nny;
            vx = rvx + mvx;
            vy = rvy + mvy;
            ev.push({ i: Math.ceil(t * 30), t: 'bump', p: r3(Math.abs(vn)) });
          }
          nx = mx + nnx * (m.r + BR);
          ny = my + nny * (m.r + BR);
        }
      }
      for (const [bx, by, r] of h.kick || []) {
        const dx = nx - bx,
          dy = ny - by,
          d = Math.hypot(dx, dy);
        if (d < r + BR) {
          const nnx = dx / (d || 1),
            nny = dy / (d || 1),
            vn = vx * nnx + vy * nny;
          if (vn < 0) {
            const out = Math.max(-0.85 * vn, 1.5);
            vx += (out - vn) * nnx;
            vy += (out - vn) * nny;
            ev.push({ i: Math.ceil(t * 30), t: 'kick', p: r3(out) });
          }
          nx = bx + nnx * (r + BR);
          ny = by + nny * (r + BR);
        }
      }
      for (const fl of h.flips || []) {
        const [a, w] = flipAt(fl, ph + t),
          ex = Math.sin(a) * fl.L,
          ey = Math.cos(a) * fl.L,
          u = Math.max(0, Math.min(1, ((nx - fl.p[0]) * ex + (ny - fl.p[1]) * ey) / (fl.L * fl.L))),
          cx = fl.p[0] + ex * u,
          cy = fl.p[1] + ey * u,
          dx = nx - cx,
          dy = ny - cy,
          d = Math.hypot(dx, dy),
          RR = BR + 0.03;
        if (d < RR) {
          const nnx = dx / (d || 1),
            nny = dy / (d || 1),
            s5 = u * fl.L,
            pvx = s5 * w * Math.cos(a),
            pvy = -s5 * w * Math.sin(a);
          let rvx = vx - pvx,
            rvy = vy - pvy;
          const vn = rvx * nnx + rvy * nny;
          if (vn < 0) {
            rvx -= 1.8 * vn * nnx;
            rvy -= 1.8 * vn * nny;
            vx = rvx + pvx;
            vy = rvy + pvy;
            if (t - lastBounce > 0.05) {
              ev.push({ i: Math.ceil(t * 30), t: 'flip', p: r3(Math.abs(vn)) });
              lastBounce = t;
            }
          }
          nx = cx + nnx * RR;
          ny = cy + nny * RR;
        }
      }
      if (h.tele && t > tcool)
        for (const p of h.tele)
          if (Math.hypot(nx - p.a[0], ny - p.a[1]) < p.r) {
            const s3 = Math.max(0.8, Math.hypot(vx, vy) * 0.9);
            path.push([r3(p.a[0]), r3(p.a[1])]);
            ev.push(
              Object.assign(
                { i: path.length, t: 'tele', a: p.a, b: p.b },
                p.fly ? { fly: Math.round(p.fly * 30) } : {},
              ),
            );
            nx = p.b[0];
            ny = p.b[1];
            vx = Math.sin(p.dir) * s3;
            vy = Math.cos(p.dir) * s3;
            if (p.fly) {
              const N = Math.round(p.fly * 30);
              for (let j = 1; j < N; j++)
                path.push([r3(p.a[0] + ((p.b[0] - p.a[0]) * j) / N), r3(p.a[1] + ((p.b[1] - p.a[1]) * j) / N)]);
              t += p.fly;
            }
            path.push([r3(nx), r3(ny)]);
            tcool = t + 0.5;
            break;
          }
      if (
        h.mill &&
        (y - h.mill.y) * (ny - h.mill.y) <= 0 &&
        nx > h.mill.g0 &&
        nx < h.mill.g1 &&
        millBlocked(h.mill, ph + t)
      ) {
        vy = -vy * 0.6;
        vx *= 0.8;
        ny = y;
        ev.push({ i: Math.ceil(t * 30), t: 'mill' });
      }
      x = nx;
      y = ny;
      if (h.targ)
        h.targ.forEach((c, n) => {
          if (!lt.has(n) && Math.hypot(x - c[0], y - c[1]) < 0.09) {
            lt.add(n);
            ev.push({ i: Math.ceil(t * 30), t: 'targ', n });
          }
        });
      if (h.coins)
        h.coins.forEach((c, n) => {
          if (!tk.has(n) && Math.hypot(x - c[0], y - c[1]) < 0.09) {
            tk.add(n);
            ev.push({ i: Math.ceil(t * 30), t: 'coin', n });
          }
        });
      if (h.tide) {
        const inT = h.tide.r.some(r => inR(r, x, y));
        if (!inT) tideFree = false;
        else if (!tideFree && tideHigh(h.tide, ph + t)) {
          water = true;
          ev.push({ i: Math.ceil(t * 30), t: 'water', tide: 1 });
          break;
        }
      }
      if ((h.water || []).some(r => inR(r, x, y))) {
        water = true;
        ev.push({ i: Math.ceil(t * 30), t: 'water' });
        break;
      }
      if (step % 8 === 7) path.push([r3(x), r3(y)]);
      const onPad =
        (h.boost && h.boost.some(b => inR(b.r, x, y))) ||
        (h.spin && Math.hypot(x - h.spin.c[0], y - h.spin.c[1]) < h.spin.R);
      if (
        !onPad &&
        vx === 0 &&
        vy === 0 &&
        (Math.hypot(gx, gy) < 0.02 || (h.targ && G * Math.hypot(gx, gy) * 0.72 < ROLL))
      )
        break;
      if (!onPad && Math.hypot(vx, vy) < 0.01 && Math.hypot(gx, gy) < 0.02) break;
    }
    path.push([r3(x), r3(y)]);
    return { path, ev, x: r3(x), y: r3(y), sunk, water, t: r3(t) };
  }
  function r3(v) {
    return Math.round(v * 1000) / 1000;
  }
  const ballAt = (st, s) => st.pos[s] || HS(st)[st.order[st.hi]].tee;
  function startHole(st, ctx) {
    st.phase = 'hole';
    st.cur = 0;
    st.pos = {};
    st.took = [];
    st.lit = {};
    st.aim = {};
    st.last = null;
    st.dl = Date.now() + 3200;
    ctx.cancel(st.tm);
    st.tm = ctx.after(3200, () => aim(st, ctx));
  }
  const xseg = (p, q, a, b) => {
    const d = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
    return d(p, q, a) * d(p, q, b) < 0 && d(a, b, p) * d(a, b, q) < 0;
  };
  /*
   * a route for the computer: distance to the cup over a fine grid, around walls, bumpers and water;
   * the next putt goes to the furthest point of it in plain sight
   */
  const BOTW = 0.06; /* how far the aim can be off, so it plays about par and not a hole in one every time */
  const botSeg = (x, y, a, b) => {
    const ex = b[0] - a[0],
      ey = b[1] - a[1],
      u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
    return Math.hypot(x - a[0] - ex * u, y - a[1] - ey * u);
  };
  const BG = new WeakMap();
  const botGrid = h => {
    if (BG.has(h)) return BG.get(h);
    const S = segs(h),
      D = 0.06,
      xs = S.flatMap(q => [q[0][0], q[1][0]]),
      ys = S.flatMap(q => [q[0][1], q[1][1]]),
      x0 = Math.min(...xs),
      y0 = Math.min(...ys),
      W = Math.ceil((Math.max(...xs) - x0) / D) + 1,
      H = Math.ceil((Math.max(...ys) - y0) / D) + 1;
    const R = (h.kick || []).concat(h.bump || []),
      wet = h.water || [],
      tide = h.tide ? h.tide.r : [],
      near = (x, y, m) =>
        S.some(q => botSeg(x, y, q[0], q[1]) < BR + m) ||
        R.some(c => Math.hypot(x - c[0], y - c[1]) < c[2] + BR + m) ||
        wet.some(
          r => inR(r, x, y) || inR(r, x + 0.05, y) || inR(r, x - 0.05, y) || inR(r, x, y + 0.05) || inR(r, x, y - 0.05),
        );
    const N = W * H,
      cost = new Float32Array(N),
      dist = new Float32Array(N).fill(1e9),
      at = i => [x0 + (i % W) * D, y0 + Math.floor(i / W) * D],
      idx = (x, y) =>
        Math.max(0, Math.min(H - 1, Math.round((y - y0) / D))) * W +
        Math.max(0, Math.min(W - 1, Math.round((x - x0) / D)));
    for (let i = 0; i < N; i++) {
      const [x, y] = at(i);
      cost[i] = near(x, y, 0.01)
        ? 0
        : tide.some(r => inR(r, x, y))
          ? 4
          : near(x, y, 0.1)
            ? 2.5
            : (h.sand || []).some(r => inR(r, x, y))
              ? 3
              : 1;
    }
    const c = idx(h.cup[0], h.cup[1]);
    cost[c] = 1;
    dist[c] = 0;
    let q = [c];
    while (q.length) {
      const n = [];
      for (const i of q) {
        const ix = i % W,
          iy = (i - ix) / W;
        for (let dy = -1; dy < 2; dy++)
          for (let dx = -1; dx < 2; dx++) {
            const jx = ix + dx,
              jy = iy + dy;
            if ((!dx && !dy) || jx < 0 || jy < 0 || jx >= W || jy >= H) continue;
            const j = jy * W + jx;
            if (!cost[j]) continue;
            const d = dist[i] + (dx && dy ? 1.414 : 1) * D * cost[j];
            if (d < dist[j] - 1e-4) {
              dist[j] = d;
              n.push(j);
            }
          }
      }
      q = n;
    }
    const soft = (x, y) => tide.some(r => inR(r, x, y)) || (h.sand || []).some(r => inR(r, x, y));
    const open = (a, b, m, thru) =>
      !S.some(w => xseg(a, b, w[0], w[1])) &&
      (() => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          k = Math.ceil(L / 0.05);
        for (let i = 1; i < k; i++) {
          const x = a[0] + ((b[0] - a[0]) * i) / k,
            y = a[1] + ((b[1] - a[1]) * i) / k;
          if (
            ((i * L) / k > 0.12 && L - (i * L) / k > 0.08 && near(x, y, m)) ||
            (!thru && soft(x, y) && !soft(a[0], a[1]))
          )
            return false;
        }
        return true;
      })();
    const o = { W, H, D, at, idx, dist, open };
    BG.set(h, o);
    return o;
  };
  const botRoute = (h, b) => {
    const g = botGrid(h);
    if (g.open(b, h.cup, 0.01)) return h.cup;
    let i = g.idx(b[0], b[1]);
    if (g.dist[i] > 1e8) {
      let bd = 1e9,
        bi = -1;
      for (let j = 0; j < g.dist.length; j++)
        if (g.dist[j] < 1e8) {
          const p = g.at(j),
            d = Math.hypot(p[0] - b[0], p[1] - b[1]);
          if (d < bd) {
            bd = d;
            bi = j;
          }
        }
      if (bi < 0 || bd > 0.4) return null;
      i = bi;
    }
    let best = null,
      first = null,
      over = null;
    for (let n = 0; n < 900 && g.dist[i] > 0; n++) {
      let m = i;
      const ix = i % g.W,
        iy = (i - ix) / g.W;
      for (let dy = -1; dy < 2; dy++)
        for (let dx = -1; dx < 2; dx++) {
          const jx = ix + dx,
            jy = iy + dy;
          if (jx < 0 || jy < 0 || jx >= g.W || jy >= g.H) continue;
          const j = jy * g.W + jx;
          if (g.dist[j] < g.dist[m]) m = j;
        }
      if (m === i) break;
      i = m;
      const p = g.at(i);
      if (!first && Math.hypot(p[0] - b[0], p[1] - b[1]) > 0.25) first = p;
      if (g.open(b, p, 0.01)) best = p;
      else if (g.open(b, p, 0.01, 1)) over = p;
    }
    if (over && (!best || Math.hypot(best[0] - b[0], best[1] - b[1]) < 0.3))
      best = over; /* no dry way on: straight across the sand or the tide gap */
    return best && Math.hypot(best[0] - b[0], best[1] - b[1]) > 0.12 ? best : first || best;
  };
  const botV = (h, b, g) => {
    const L = Math.hypot(g[0] - b[0], g[1] - b[1]),
      h0 = height(h, b[0], b[1]);
    let up = 0,
      sd = 0;
    for (let i = 1; i <= 20; i++) {
      const x = b[0] + ((g[0] - b[0]) * i) / 20,
        y = b[1] + ((g[1] - b[1]) * i) / 20;
      up = Math.max(up, height(h, x, y) - h0);
      if ((h.sand || []).some(r => inR(r, x, y))) sd += L / 20;
    }
    return Math.sqrt(2 * (ROLL * (L + sd * 5) + 0.72 * G * up));
  };
  const botVia = h =>
    h.via && (h.tele || h.spin || h.flips || h.boost || h.mill || h.targ); /* these holes keep their marked way */
  const botTarget = (h, b) => {
    if (!botVia(h)) return botRoute(h, b) || h.cup;
    const S = segs(h),
      pts = h.via.concat([h.cup]);
    const B2 = (h.kick || []).concat(h.bump || []),
      near = (p, q, c) => {
        const ex = q[0] - p[0],
          ey = q[1] - p[1],
          L2 = ex * ex + ey * ey || 1,
          u = Math.max(0, Math.min(1, ((c[0] - p[0]) * ex + (c[1] - p[1]) * ey) / L2));
        return Math.hypot(p[0] + ex * u - c[0], p[1] + ey * u - c[1]) < c[2] + 0.05;
      };
    for (let i = pts.length - 1; i >= 0; i--)
      if (!S.some(([a, c]) => xseg(b, pts[i], a, c)) && !B2.some(c => near(b, pts[i], c))) return pts[i];
    return pts[0];
  };
  function aim(st, ctx) {
    st.phase = 'aim';
    const s = st.P[st.cur],
      ms = ctx.isOn(s) ? 60000 : 3200;
    st.dl = Date.now() + ms;
    {
      const h = HS(st)[st.order[st.hi]],
        b = ballAt(st, s);
      if (st.aim[s] == null || !ctx.isOn(s)) {
        const g = botTarget(h, b);
        st.aim[s] =
          Math.atan2(g[0] - b[0], g[1] - b[1]) +
          (ctx.isOn(s) || botVia(h) ? 0 : (Math.random() + Math.random() - 1) * BOTW);
      }
    }
    ctx.cancel(st.tm);
    st.tm = ctx.after(
      ms,
      () => {
        if (st.phase !== 'aim') return;
        const h = HS(st)[st.order[st.hi]],
          b = ballAt(st, s),
          g = botTarget(h, b),
          d = Math.hypot(g[0] - b[0], g[1] - b[1]) * (g === h.cup ? 1 : 1.15);
        putt(
          st,
          ctx,
          {
            v:
              (botVia(h) ? Math.sqrt(2 * ROLL * d) : botV(h, b, g) * (g === h.cup ? 1.04 : 1)) *
              (0.9 + (ctx.rng || Math.random)() * 0.3),
          },
          true,
        );
      },
      s,
    );
  }
  const powerToV = p => 0.25 + num(p, 0, 1, 0.4) * 3.6;
  function putt(st, ctx, t, auto) {
    const s = st.P[st.cur],
      h = HS(st)[st.order[st.hi]],
      b = ballAt(st, s),
      dir = st.aim[s] || 0,
      v0 = t.v != null ? num(t.v, 0.1, 4, 1) : powerToV(t.speed);
    const ph = (Date.now() - st.t0) / 1000,
      r = roll(h, b[0], b[1], dir + (auto ? 0 : num(t.line, -1, 1, 0) * 0.05), v0, ph, st.took, (st.lit || {})[s]);
    st.k++;
    for (const e of r.ev)
      if (e.t === 'targ') {
        st.lit = st.lit || {};
        (st.lit[s] = st.lit[s] || []).push(e.n);
      }
    for (const e of r.ev)
      if (e.t === 'coin') {
        (st.took = st.took || []).push(e.n);
        st.gold = st.gold || {};
        st.gold[s] = (st.gold[s] || 0) + 1;
      }
    const card = st.card[s];
    card[st.hi] = (card[st.hi] || 0) + 1 + (r.water ? 1 : 0);
    const shot = {
      k: st.k,
      s,
      from: b,
      dir,
      v0: r3(v0),
      path: r.path,
      ev: r.ev,
      sunk: r.sunk,
      water: r.water,
      ph: r3(ph),
      auto: !!auto,
      speed: t.speed != null ? num(t.speed, 0, 1, 0) : null,
      how: auto ? 'auto' : t.how === 'swipe' ? 'swipe' : 'swing',
      n: card[st.hi],
    };
    if (!r.water) st.pos[s] = [r.x, r.y];
    st.last = shot;
    st.phase = 'roll';
    st.dl = 0;
    ctx.cancel(st.tm);
    if (r.sunk && card[st.hi] === 1) st.aces[s] = (st.aces[s] || 0) + 1;
    if (r.sunk && h.targ && ((st.lit || {})[s] || []).length >= h.targ.length) {
      shot.jack = 1;
      if (card[st.hi] > 1) {
        card[st.hi]--;
        shot.n = card[st.hi];
        shot.bonus = 1;
      }
      st.jacks = st.jacks || {};
      st.jacks[s] = (st.jacks[s] || 0) + 1;
    }
    try {
      require('fs').appendFileSync(
        require('path').join(__dirname, '..', '..', 'data', 'throws.log'),
        JSON.stringify({
          at: new Date().toISOString(),
          g: 'golf',
          seat: s,
          hole: h.name,
          speed: shot.speed,
          how: shot.how,
          v0: shot.v0,
          sunk: r.sunk,
        }) + '\n',
      );
    } catch (error) {
      report(error);
    }
    const ms = Math.round(r.t * 1000) + (r.sunk ? 2600 : r.water ? 1800 : 700);
    st.tm = ctx.after(ms, () => {
      const done = r.sunk || card[st.hi] >= MAXS;
      if (!done) return aim(st, ctx);
      if (!r.sunk) st.picked[s] = (st.picked[s] || 0) + 1;
      st.cur++;
      if (st.cur < st.P.length) return aim(st, ctx);
      st.phase = 'card';
      st.dl = Date.now() + 4200;
      st.tm = ctx.after(4200, () => {
        st.hi++;
        if (st.hi >= st.n) return end(st, ctx);
        startHole(st, ctx);
      });
    });
  }
  function end(st, ctx) {
    st.phase = 'end';
    st.dl = 0;
    const P = st.P,
      tot = s => st.card[s].reduce((a, b) => a + (b || 0), 0),
      low = Math.min(...P.map(tot)),
      best = P.filter(s => tot(s) === low),
      w = best.length === 1 ? best[0] : 'tie';
    const par = st.order.slice(0, st.n).reduce((a, i) => a + HS(st)[i].par, 0),
      rel = v => (v === par ? 'even par' : v < par ? `${par - v} under par` : `${v - par} over par`);
    const sum =
      P.length === 1
        ? `${ctx.names[P[0]]} went round in ${low} (${rel(low)})`
        : w === 'tie'
          ? `Tied on ${low} strokes`
          : `${ctx.names[w]} wins with ${low} (${rel(low)})`;
    const hl = [];
    const aces = P.filter(s => st.aces[s]).sort((a, b) => st.aces[b] - st.aces[a])[0];
    if (aces) hl.push({ s: aces, t: 'Holes in one', v: String(st.aces[aces]) });
    const gd = st.gold || {},
      gl = P.filter(s => gd[s]).sort((a, b) => gd[b] - gd[a])[0];
    if (gl) hl.push({ s: gl, t: 'Most treasure', v: String(gd[gl]) });
    const jk = st.jacks || {},
      jl = P.filter(s => jk[s]).sort((a, b) => jk[b] - jk[a])[0];
    if (jl) hl.push({ s: jl, t: 'Jackpots', v: String(jk[jl]) });
    const under = P.map(s => [s, st.card[s].filter((v, i) => v && v < HS(st)[st.order[i]].par).length])
      .filter(x => x[1])
      .sort((a, b) => b[1] - a[1])[0];
    if (under) hl.push({ s: under[0], t: 'Birdies or better', v: String(under[1]) });
    ctx.finish(w, sum, hl);
  }
  module.exports = {
    key: 'tvgolf',
    title: 'Mini Golf',
    icon: '⛳',
    cat: 'Sports',
    min: 1,
    max: 8,
    hideHost: true,
    blurb: 'Mini golf on the TV. Turn with the arrows, then swing your phone like a putter. Fewest strokes wins.',
    create(ctx, o) {
      const P = (ctx.players || ['p1', 'p2']).slice(0, 8),
        sv = (ctx.saved.seen || {}).tvgolf || {},
        n = [3, 6, 9].includes(+o.n) ? +o.n : [3, 6, 9].includes(+sv.n) ? +sv.n : 6;
      const course = COURSES[o.course] ? o.course : COURSES[sv.course] ? sv.course : 'park';
      return {
        P,
        phase: 'setup',
        n,
        course,
        order: HOLES.map((_, i) => i),
        hi: 0,
        cur: 0,
        card: Object.fromEntries(P.map(s => [s, []])),
        pos: {},
        aim: {},
        aces: {},
        picked: {},
        k: 0,
        last: null,
        dl: 0,
        t0: Date.now(),
        opts: o,
      };
    },
    input(st, s, m, ctx) {
      if (!s) {
        if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
        return;
      }
      if (!st.P.includes(s)) return;
      if (st.phase === 'setup') {
        if (s !== st.P[0]) return;
        if (m.a === 'holes' && [3, 6, 9].includes(+m.v)) {
          st.n = +m.v;
          ctx.saved.seen.tvgolf = Object.assign(ctx.saved.seen.tvgolf || {}, { n: st.n });
          ctx.persist();
        }
        if (m.a === 'course' && COURSES[m.v]) {
          st.course = m.v;
          ctx.saved.seen.tvgolf = Object.assign(ctx.saved.seen.tvgolf || {}, { course: st.course });
          ctx.persist();
        }
        if (m.a === 'go') {
          const C = CS(st);
          st.order = process.env.GF_ORDER
            ? process.env.GF_ORDER.split(',').map(Number)
            : st.n === 9
              ? C.holes.map((_, i) => i)
              : st.n === 6
                ? C.six.slice()
                : C.three.slice();
          startHole(st, ctx);
        }
        return;
      }
      if (m.a === 'dbg') {
        try {
          const f = require('path').join(__dirname, '..', '..', 'data', 'swings.log'),
            fs = require('fs');
          if (!fs.existsSync(f) || fs.statSync(f).size < 2e6)
            fs.appendFileSync(
              f,
              JSON.stringify({
                at: new Date().toISOString(),
                g: 'golf',
                seat: s,
                r: m.r,
                ua: String(m.ua || '').slice(0, 80),
                s: Array.isArray(m.s) ? m.s.slice(0, 120) : [],
              }) + '\n',
            );
        } catch (error) {
          report(error);
        }
        return;
      }
      if (s !== st.P[st.cur]) return;
      if (st.phase === 'hole' && m.a === 'skip') return aim(st, ctx);
      if (st.phase !== 'aim') return;
      if (m.a === 'dir') {
        st.aim[s] = num(m.v, -Math.PI * 2, Math.PI * 2, 0);
        ctx.toTV({ t: 'gfin', a: 'dir', v: st.aim[s] });
        return;
      }
      if (m.a === 'hold') {
        ctx.toTV(
          Object.assign({ t: 'gfin', a: 'hold', on: !!m.on }, m.arm != null ? { arm: num(m.arm, -240, 240, 0) } : {}),
        );
        return;
      }
      if (m.a === 'putt') putt(st, ctx, m);
    },
    pub(st) {
      const h = HS(st)[st.order[st.hi] != null ? st.order[st.hi] : 0],
        s = st.P[st.cur];
      return {
        gid: st.gid,
        took: st.took || [],
        gold: st.gold || {},
        lit: st.lit || {},
        over: st.over,
        phase: st.phase,
        P: st.P,
        n: st.n,
        course: st.course || 'park',
        courses: Object.keys(COURSES).map(k => ({ k, name: COURSES[k].name })),
        hi: st.hi,
        hole: Object.assign({ no: st.hi + 1, ix: st.order[st.hi], course: st.course || 'park' }, h),
        pars: st.order.slice(0, st.n).map(i => HS(st)[i].par),
        cur: st.cur,
        card: st.card,
        scores: Object.fromEntries(st.P.map(p => [p, (st.card[p] || []).reduce((x, y) => x + (y || 0), 0)])),
        lowWins: 1 /* swall: podium lowest strokes first */,
        ball: s ? ballAt(st, s) : null,
        aim: s ? st.aim[s] : 0,
        k: st.k,
        last: st.last,
        dl: st.dl,
        srv: Date.now(),
        t0: st.t0,
      };
    },
    _t: {
      HOLES,
      XMAS,
      PIRATE,
      NEON,
      DINO,
      COURSES,
      gateShut,
      moverAt,
      tideHigh,
      flipAt,
      roll,
      height,
      powerToV,
      BR,
      CUP,
      ROLL,
      millBlocked,
    },
  };

  window.GOLF_SRV = module.exports;
})();
