/*
 * Courses are tile maps (1 tile = 1 world unit): '#' green, '.' floor, '1'..'4' half tiles
 * (NW,NE,SW,SE filled), 'u','d','l','r' slope tiles (arrow = downhill). Walls (0.1 tile, white) sit
 * on the floor side of every course edge, so a floor tile inside the course is an island with its
 * walls inside it. Obstacles: ['sq',cx,cy,side,ang] ['tri',x1,y1,x2,y2,x3,y3] ['circ',cx,cy,r]
 * ['stick',x1,y1,x2,y2] ['mill',cx,cy,ang] (turnstile, spins when hit) ['bump',cx,cy] (yellow
 * bumper). A turn is a whole hole: you putt until you sink it, then it is sent. The game creator
 * leads every hole; each player watches the other's hole (dimmed) before playing.
 */
const MGH = [
  {
    id: 'a1',
    floor: [170, 188, 190],
    tee: [1.584, 5.511],
    cup: [0.6, 0.412],
    map: ['#3.#', '###1', '..u.', '.4##', '####', '.##.'],
    ob: [
      ['circ', 3, 3.98, 0.473],
      ['tri', 3.456, 0.281, 3.619, 0.517, 3.397, 0.68],
      ['stick', 0.812, 4.313, 0.384, 4.801],
    ],
  },
  {
    id: 'a2',
    floor: [170, 188, 172],
    tee: [3.65, 6.39],
    cup: [4.609, 0.418],
    map: ['#...#', '#####', '#####', '#.##.', '2##..', '.####', '...#.'],
    ob: [
      ['sq', 0.995, 1.972, 0.921, 1.146],
      ['stick', 2.215, 1.108, 2.532, 1.677],
      ['stick', 2.287, 2.88, 3.711, 3.07],
      ['stick', 2.476, 4.454, 1.527, 5.506],
    ],
  },
  {
    id: 'a3',
    floor: [188, 180, 171],
    tee: [1.58, 6.44],
    cup: [6.603, 0.441],
    map: ['#..#..#', '#######', '##.##..', '.#####3', '.######', '.uu.##.', '.##r##.'],
    ob: [
      ['bump', 6.369, 1.322],
      ['bump', 0.479, 2.359],
      ['bump', 5.655, 3.471],
      ['mill', 3, 3.971, -1.172],
      ['stick', 0.155, 1.276, 0.655, 1.621],
      ['stick', 1.276, 2.379, 1.879, 2.552],
      ['stick', 2.724, 6.207, 2.397, 6.759],
      ['tri', 3.828, 1.379, 4.603, 1.759, 4.207, 2.552],
      ['tri', 4.328, 3.293, 4.603, 3.448, 4.172, 3.552],
      ['tri', 6.638, 4.241, 6.638, 4.603, 6.466, 4.431],
      ['sq', 0.467, 0.395, 0.355, 0.889],
      ['sq', 5.572, 1.35, 0.247, 1.138],
      ['sq', 5.629, 6.441, 0.431, 1.287],
    ],
  },
  {
    id: 'a4',
    floor: [170, 188, 184],
    tee: [4.58, 9.44],
    cup: [0.584, 0.357],
    map: ['#r#...', '..d...', '..#.4#', '.###1.', '...d..', '####..', '.###..', '.#.###', '....#.', '....#.'],
    ob: [
      ['bump', 2.59, 0.341],
      ['bump', 5.535, 7.469],
      ['stick', 5.533, 2.081, 5.641, 2.683],
      ['stick', 3.432, 3.107, 3.787, 3.639],
      ['stick', 2.15, 3.324, 2.663, 3.698],
      ['tri', 2.426, 2.179, 2.604, 2.456, 2.367, 2.613],
      ['tri', 1.558, 3.402, 1.341, 3.738, 1.262, 3.442],
      ['tri', 2.978, 5.414, 2.978, 6.538, 2.426, 6.006],
      ['sq', 3.383, 7.56, 0.237, 0.727],
    ],
  },
  {
    id: 'a5',
    floor: [187, 169, 171],
    tee: [1.61, 8.45],
    cup: [7.419, 0.327],
    map: ['..##...#', '4#######', '#######1', '2######.', '.######3', '.#######', '.##.###1', '.####.#.', '.#1.2###'],
    ob: [
      ['circ', 1.996, 2.964, 0.376],
      ['mill', 1.994, 4.975, -2.14],
      ['mill', 1.994, 6.983, -1.345],
      ['bump', 6.638, 2.355],
      ['tri', 5.279, 3.431, 4.629, 4.508, 4.447, 3.594],
      ['stick', 2.396, 1.036, 2.721, 1.584],
      ['stick', 4.305, 5.868, 5.726, 6.071],
      ['tri', 6.315, 8.284, 6.599, 8.264, 6.355, 8.589],
      ['tri', 2.619, 0.244, 2.761, 0.609, 2.274, 0.386],
      ['sq', 3.538, 0.597, 0.29, 0.983],
      ['tri', 4.406, 1.218, 4.345, 1.442, 4.244, 1.279],
      ['tri', 3.228, 2.335, 3.635, 2.376, 3.188, 2.701],
      ['tri', 4.69, 2.376, 4.731, 2.741, 4.345, 2.782],
      ['tri', 6.254, 5.401, 6.538, 5.421, 6.497, 5.706],
      ['sq', 4.562, 7.369, 0.2, 0.418],
      ['sq', 3.431, 7.464, 0.21, 1.064],
    ],
  },
  {
    id: 'b1',
    floor: [170, 188, 190],
    tee: [0.571, 5.58],
    cup: [3.541, 0.48],
    map: ['.#.#', '####', '##..', '.##.', '##..', '#...'],
    ob: [
      ['sq', 0.991, 1.98, 0.966, 0.655],
      ['tri', 0.107, 4.482, 0.643, 4.554, 0.339, 4.786],
    ],
  },
  {
    id: 'b2',
    floor: [170, 188, 172],
    tee: [0.55, 6.47],
    cup: [4.507, 0.386],
    map: ['.#.##', '#####', '..###', '#.uu.', '#####', '#####', '#..#.'],
    ob: [
      ['stick', 0.402, 1.107, 0.644, 1.71],
      ['sq', 4.463, 1.61, 0.346, 0.951],
      ['stick', 2.314, 1.751, 3.662, 2.193],
      ['stick', 0.664, 3.119, 0.423, 3.682],
      ['mill', 0.978, 5.002, -1.754],
    ],
  },
];
/* measured sizes (tile units) and feel */
const MG = {
  R: 0.052,
  CUP: 0.068,
  WALL: 0.1,
  STK: 0.0375,
  ARM: 0.72,
  ARMW: 0.088,
  HUB: 0.14,
  BUMP: 0.262,
  FK: 1.0,
  FC: 0.12,
  SLOPE: 3.0,
  EW: 0.8,
  EO: 0.8,
  MAXV: 8,
  VK: 2.15,
  SCLOSE: 22.46,
  SSTART: 22.46,
  SMAXO: 15.3,
  DRAGMAX: 46,
  INTRO: 0.9,
  XFADE: 0.15,
  SINKF: 0.45,
  SENTAT: 1.05,
  GAP: 0.55,
  MAXN: 12,
  GREEN: '#029327',
};
/* themed courses: five per theme, their own shapes, hazards and moving things */
const mgSq = (x, y, s, a) => ['sq', x, y, s, a || 0];
MGH.push(
  /* Congo River */
  {
    id: 'j1',
    th: 'jungle',
    name: 'Gator Crossing',
    floor: [42, 142, 156],
    tee: [3, 6.55],
    cup: [1.4, 0.9],
    map: ['.####.', '######', '######', 'xx##xx', 'xx##xx', '######', '######', '.####.'],
    ob: [
      ['circ', 4.4, 1.4, 0.3],
      ['tri', 0.6, 5.3, 1.2, 5.1, 0.9, 5.7],
    ],
    mv: [{ k: 'gator', path: 'line', a: [0.5, 4], b: [5.5, 4], T: 4.6, r: 0.17, n: 3, sp: 0.24 }],
  },
  {
    id: 'j2',
    th: 'jungle',
    name: 'Waterfall',
    floor: [42, 142, 156],
    tee: [4, 6.7],
    cup: [0.8, 0.7],
    map: ['###...', '####..', '#####.', 'RRRRRW', 'RRRRRW', '.#####', '..####', '..####'],
    ob: [
      ['bump', 2.8, 1.6],
      ['tri', 3.2, 0.4, 3.7, 1.2, 3.0, 1.1],
      ['stick', 1.2, 5.4, 2.6, 5.2],
    ],
    mv: [{ k: 'gator', path: 'line', a: [0.6, 3.5], b: [4.2, 3.5], T: 5.2, r: 0.15, n: 3, sp: 0.22 }],
  },
  {
    id: 'j3',
    th: 'jungle',
    name: 'Hippo Pool',
    floor: [42, 142, 156],
    tee: [3, 6.45],
    cup: [3, 0.6],
    map: ['######', '######', '##xx##', '##xx##', '##xx##', '######', '.####.'],
    ob: [
      ['circ', 1.1, 0.8, 0.28],
      ['circ', 4.9, 0.8, 0.28],
    ],
    mv: [
      { k: 'hippo', path: 'line', a: [0.95, 1.6], b: [0.95, 5.4], T: 5.5, r: 0.32 },
      { k: 'gator', path: 'line', a: [5.05, 5.4], b: [5.05, 1.6], T: 4.4, r: 0.16, n: 3, sp: 0.22 },
    ],
  },
  {
    id: 'j4',
    th: 'jungle',
    name: 'Rapids',
    floor: [42, 142, 156],
    tee: [2.5, 7.4],
    cup: [2.5, 0.6],
    map: ['.###.', '#####', '##D##', '##D##', '#xDx#', '##D##', '#####', '.###.'],
    ob: [
      ['stick', 0.3, 2.5, 1.3, 2.1],
      ['stick', 4.7, 2.5, 3.7, 2.1],
      ['bump', 2.5, 6.1],
    ],
    mv: [],
  },
  {
    id: 'j5',
    th: 'jungle',
    name: 'Two Gators',
    floor: [42, 142, 156],
    tee: [3, 7.45],
    cup: [3, 0.55],
    map: ['..##..', '.####.', 'xx##xx', 'xx##xx', 'xx##xx', 'xx##xx', '.####.', '..##..'],
    ob: [
      ['circ', 1.5, 1.4, 0.22],
      ['circ', 4.5, 1.4, 0.22],
    ],
    mv: [
      { k: 'gator', path: 'line', a: [0.4, 3], b: [5.6, 3], T: 3.7, r: 0.16, n: 3, sp: 0.22 },
      { k: 'gator', path: 'line', a: [5.6, 5], b: [0.4, 5], T: 4.5, r: 0.16, n: 3, sp: 0.22, p0: 0.3 },
    ],
  },
  /* Halloween */
  {
    id: 'h1',
    th: 'halloween',
    name: 'Graveyard',
    floor: [46, 29, 69],
    tee: [3, 7.45],
    cup: [3, 1.3],
    map: ['######', '######', '######', '.####.', '.####.', '######', '######', '..##..'],
    ob: [
      mgSq(1.2, 5.4, 0.45),
      mgSq(4.8, 5.4, 0.45),
      mgSq(2, 3.8, 0.4, 0.3),
      mgSq(4, 3.8, 0.4, -0.3),
      ['stick', 0.6, 2.6, 1.4, 2.9],
      ['circ', 5.1, 0.8, 0.3],
    ],
    mv: [{ k: 'ghost', path: 'orbit', c: [3, 1.3], R: 0.95, T: 5.2, r: 0.22 }],
  },
  {
    id: 'h2',
    th: 'halloween',
    name: 'Haunted Hall',
    floor: [46, 29, 69],
    tee: [1.9, 7.5],
    cup: [1, 0.7],
    map: ['###...', '###...', '.####.', '..####', '...###', '..####', '.####.', '.###..'],
    ob: [
      ['tri', 3.6, 2.2, 4.4, 2.2, 4, 2.9],
      ['bump', 4.4, 4.4],
    ],
    mv: [
      { k: 'ghost', path: 'line', a: [2.4, 3.5], b: [5.5, 3.5], T: 3.4, r: 0.2 },
      { k: 'ghost', path: 'line', a: [1.5, 6.4], b: [4.5, 6.4], T: 4.1, r: 0.2, p0: 0.4 },
    ],
  },
  {
    id: 'h3',
    th: 'halloween',
    name: 'Cauldron',
    floor: [46, 29, 69],
    tee: [3, 6.45],
    cup: [3, 0.6],
    map: ['.####.', '######', '##xx##', '##xx##', '######', 'u####u', '.####.'],
    ob: [
      ['bump', 1.4, 1.8],
      ['bump', 4.6, 1.8],
      ['bump', 1.4, 4.3],
      ['bump', 4.6, 4.3],
    ],
    mv: [{ k: 'ghost', path: 'orbit', c: [3, 3], R: 1.75, T: 7, r: 0.2, dir: -1 }],
  },
  {
    id: 'h4',
    th: 'halloween',
    name: 'Bat Cave',
    floor: [46, 29, 69],
    tee: [0.9, 7.45],
    cup: [0.7, 0.55],
    map: ['##....', '###...', '.###..', '..###.', '...###', '..###.', '.###..', '###...'],
    ob: [
      ['mill', 3.5, 3.5, 0.4],
      ['circ', 1.2, 1.3, 0.18],
    ],
    mv: [{ k: 'ghost', path: 'orbit', c: [2.5, 5.5], R: 0.55, T: 3.6, r: 0.18 }],
  },
  {
    id: 'h5',
    th: 'halloween',
    name: 'Witch’s Brew',
    floor: [46, 29, 69],
    tee: [3, 7.45],
    cup: [3, 0.55],
    map: ['..##..', '.####.', '######', '##x###', '###x##', '######', '.####.', '..##..'],
    ob: [
      ['tri', 1, 5.2, 1.6, 5.4, 1.2, 5.9],
      ['tri', 5, 5.2, 4.4, 5.4, 4.8, 5.9],
      ['stick', 4.2, 1.6, 5.0, 2.0],
    ],
    mv: [{ k: 'ghost', path: 'line', a: [0.4, 2.5], b: [5.6, 2.5], T: 3.8, r: 0.2 }],
  },
  /* Space */
  {
    id: 's1',
    th: 'space',
    name: 'Black Hole',
    floor: [10, 12, 30],
    tee: [3.5, 6.45],
    cup: [3.5, 0.55],
    map: ['.#####.', '#######', '#######', '#######', '#######', '#######', '.#####.'],
    ob: [
      ['stick', 0.6, 1.2, 1.4, 0.8],
      ['stick', 6.4, 1.2, 5.6, 0.8],
    ],
    mv: [
      { k: 'well', x: 3.5, y: 3.5, R: 1.6, G: 7, core: 0.18 },
      { k: 'rock', path: 'orbit', c: [3.5, 3.5], R: 2.35, T: 8, r: 0.2 },
    ],
  },
  {
    id: 's2',
    th: 'space',
    name: 'Wormhole',
    floor: [10, 12, 30],
    tee: [1, 7.4],
    cup: [3.8, 0.6],
    map: ['#####', '#####', '#####', 'xxxxx', 'xxxxx', '#####', '#####', '#####'],
    ob: [mgSq(2.5, 6.2, 0.4, 0.6), ['stick', 3, 1.5, 4.4, 1.2]],
    mv: [
      { k: 'tp', a: [3.8, 6.2], b: [1.2, 1.8], r: 0.26 },
      { k: 'ufo', path: 'line', a: [0.6, 2.6], b: [4.4, 2.6], T: 4, r: 0.22 },
    ],
  },
  {
    id: 's3',
    th: 'space',
    name: 'Asteroid Belt',
    floor: [10, 12, 30],
    tee: [3, 7.4],
    cup: [3, 0.6],
    map: ['1####2', '######', '######', '######', '######', '######', '######', '3####4'],
    ob: [['circ', 3, 4, 0.5]],
    mv: [
      { k: 'rock', path: 'orbit', c: [3, 4], R: 1.3, T: 6, r: 0.2 },
      { k: 'rock', path: 'orbit', c: [3, 4], R: 1.3, T: 6, r: 0.18, p0: 0.33 },
      { k: 'rock', path: 'orbit', c: [3, 4], R: 1.3, T: 6, r: 0.2, p0: 0.66 },
      { k: 'rock', path: 'orbit', c: [3, 4], R: 2.3, T: 9, r: 0.18, dir: -1, p0: 0.5 },
    ],
  },
  {
    id: 's4',
    th: 'space',
    name: 'UFO Run',
    floor: [10, 12, 30],
    tee: [2.5, 7.4],
    cup: [2.5, 0.6],
    map: ['.###.', '#####', 'x###x', 'x###x', 'x###x', 'x###x', '#####', '.###.'],
    ob: [
      ['stick', 1.2, 1.4, 1.9, 1.1],
      ['stick', 3.8, 1.4, 3.1, 1.1],
    ],
    mv: [
      { k: 'ufo', path: 'line', a: [1.3, 3], b: [3.7, 3], T: 2.8, r: 0.22 },
      { k: 'ufo', path: 'line', a: [3.7, 5], b: [1.3, 5], T: 3.4, r: 0.22 },
    ],
  },
  {
    id: 's5',
    th: 'space',
    name: 'Moon Base',
    floor: [10, 12, 30],
    tee: [3.5, 6.45],
    cup: [0.6, 0.5],
    map: ['###..', '####.', '#####', 'rrrr#', '#####', '.####', '..###'],
    ob: [mgSq(2.4, 1.6, 0.45, 0.4), mgSq(1.5, 4.4, 0.4, -0.2)],
    mv: [
      { k: 'well', x: 3.6, y: 1.3, R: 0.85, G: 4, core: 0.13 },
      { k: 'tp', a: [4.4, 4.6], b: [0.6, 2.4], r: 0.22 },
    ],
  },
  /* Circus */
  {
    id: 'c1',
    th: 'circus',
    name: 'Big Top',
    floor: [200, 32, 47],
    tee: [3.5, 6.5],
    cup: [3.5, 0.7],
    map: ['1#####2', '#######', '#######', '#######', '#######', '3#####4', '..###..'],
    ob: [
      ['mill', 3.5, 3, 0],
      ['bump', 1.5, 2],
      ['bump', 5.5, 2],
      ['bump', 1.5, 4.2],
      ['bump', 5.5, 4.2],
    ],
    mv: [],
  },
  {
    id: 'c2',
    th: 'circus',
    name: 'Tightrope',
    floor: [200, 32, 47],
    tee: [3, 7.45],
    cup: [2.5, 0.6],
    map: ['.####.', '.####.', 'xx#xxx', 'xx#xxx', 'xx##xx', 'xxx#xx', '.####.', '..##..'],
    ob: [
      ['bump', 1.4, 6.4],
      ['bump', 4.6, 6.4],
    ],
    mv: [{ k: 'cball', path: 'line', a: [1.3, 1.5], b: [4.7, 1.5], T: 3, r: 0.22 }],
  },
  {
    id: 'c3',
    th: 'circus',
    name: 'Pinball Alley',
    floor: [200, 32, 47],
    tee: [2.5, 7.4],
    cup: [2.5, 0.6],
    map: ['.###.', '#####', '#####', '#####', '#####', '#####', '#####', '.###.'],
    ob: [
      ['bump', 1, 2.1],
      ['bump', 2.5, 2.9],
      ['bump', 4, 2.1],
      ['bump', 1.2, 4.1],
      ['bump', 3.8, 4.1],
      ['bump', 2.5, 5.3],
    ],
    mv: [{ k: 'cball', path: 'line', a: [0.6, 1.2], b: [4.4, 1.2], T: 2.6, r: 0.2 }],
  },
  {
    id: 'c4',
    th: 'circus',
    name: 'Juggler',
    floor: [200, 32, 47],
    tee: [3, 7.4],
    cup: [3, 0.6],
    map: ['1####2', '######', '######', '######', '######', '######', '######', '3####4'],
    ob: [['circ', 3, 3.5, 0.35]],
    mv: [
      { k: 'cball', path: 'orbit', c: [3, 3.5], R: 1.2, T: 5, r: 0.22 },
      { k: 'cball', path: 'orbit', c: [3, 3.5], R: 1.2, T: 5, r: 0.22, p0: 0.333 },
      { k: 'cball', path: 'orbit', c: [3, 3.5], R: 1.2, T: 5, r: 0.22, p0: 0.667 },
    ],
  },
  {
    id: 'c5',
    th: 'circus',
    name: 'Clown Cars',
    floor: [200, 32, 47],
    tee: [3, 7.4],
    cup: [3, 0.6],
    map: ['######', '######', '..##..', '######', '######', '..##..', '######', '.####.'],
    ob: [
      ['mill', 1.1, 0.95, 0.3],
      ['bump', 4.9, 4],
    ],
    mv: [
      { k: 'cball', path: 'line', a: [0.5, 3.5], b: [5.5, 3.5], T: 3, r: 0.22 },
      { k: 'cball', path: 'line', a: [5.5, 6.5], b: [0.5, 6.5], T: 3.6, r: 0.22 },
    ],
  },
);
const mgPool = th => {
  const p = MGH.filter(h => (th === 'classic' ? !h.th : h.th === th));
  return p.length >= 5 ? p : MGH.filter(h => !h.th);
};
const MGT = (() => {
  const T = {};
  MGH.forEach((h, i) => (T[h.id] = i));
  return T;
})();
const mgHole = id => MGH[MGT[id]] || MGH[0];
/* geometry: tile polygons, boundary edges (chained into loops), physics segments, obstacle shapes */
function mgGeo(h) {
  if (h._g) return h._g;
  const rows = h.map.length,
    cols = Math.max(...h.map.map(r => r.length));
  const polys = [],
    tiles = [];
  const shp = (ch, c, r) => {
    const A = [c, r],
      B = [c + 1, r],
      C = [c + 1, r + 1],
      D = [c, r + 1];
    return ch === '1'
      ? [A, B, D]
      : ch === '2'
        ? [A, B, C]
        : ch === '3'
          ? [A, C, D]
          : ch === '4'
            ? [B, C, D]
            : '#udlrxWUDLR'.includes(ch)
              ? [A, B, C, D]
              : null;
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const ch = h.map[r][c] || '.';
      const p = shp(ch, c, r);
      tiles.push(ch);
      if (p) polys.push({ ch, c, r, p });
    }
  const k = (a, b) => a[0] + ',' + a[1] + '>' + b[0] + ',' + b[1],
    E = new Map();
  polys.forEach(o =>
    o.p.forEach((a, i) => {
      const b = o.p[(i + 1) % o.p.length];
      E.set(k(a, b), [a, b]);
    }),
  );
  const bnd = [];
  E.forEach((e, key) => {
    if (!E.has(k(e[1], e[0]))) bnd.push(e);
  });
  /* loops: follow edges head to tail; at a pinch point take the sharpest right turn */
  const from = new Map();
  bnd.forEach(e => {
    const s = e[0][0] + ',' + e[0][1];
    if (!from.has(s)) from.set(s, []);
    from.get(s).push(e);
  });
  const used = new Set(),
    loops = [];
  for (const e0 of bnd) {
    if (used.has(e0)) continue;
    const L = [e0[0]];
    let e = e0,
      guard = 0;
    while (e && !used.has(e) && guard++ < 999) {
      used.add(e);
      L.push(e[1]);
      const cand = (from.get(e[1][0] + ',' + e[1][1]) || []).filter(x => !used.has(x));
      if (cand.length > 1) {
        const a0 = Math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]);
        cand.sort((p, q) => {
          const t = x => {
            let d = Math.atan2(x[1][1] - x[0][1], x[1][0] - x[0][0]) - a0;
            while (d <= -Math.PI) d += 2 * Math.PI;
            while (d > Math.PI) d -= 2 * Math.PI;
            return d;
          };
          return t(p) - t(q);
        });
      }
      e = cand[0];
    }
    L.pop();
    /* merge collinear points */ const M = [];
    for (let i = 0; i < L.length; i++) {
      const a = L[(i + L.length - 1) % L.length],
        b = L[i],
        c = L[(i + 1) % L.length];
      if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) !== 0) M.push(b);
    }
    loops.push(M);
  }
  const segs = bnd.map(e => [e[0][0], e[0][1], e[1][0], e[1][1]]);
  const ob = [],
    mills = [],
    bumps = [],
    circs = [];
  for (const o of h.ob || []) {
    const t = o[0];
    if (t === 'sq') {
      const [, x, y, s, a] = o,
        ca = (Math.cos(a) * s) / 2,
        sa = (Math.sin(a) * s) / 2,
        P = [
          [x - ca + sa, y - sa - ca],
          [x + ca + sa, y + sa - ca],
          [x + ca - sa, y + sa + ca],
          [x - ca - sa, y - sa + ca],
        ];
      ob.push({ t: 'poly', P });
    } else if (t === 'tri')
      ob.push({
        t: 'poly',
        P: [
          [o[1], o[2]],
          [o[3], o[4]],
          [o[5], o[6]],
        ],
      });
    else if (t === 'stick')
      ob.push({
        t: 'stick',
        P: [
          [o[1], o[2]],
          [o[3], o[4]],
        ],
      });
    else if (t === 'circ') circs.push({ x: o[1], y: o[2], r: o[3] });
    else if (t === 'mill') mills.push({ x: o[1], y: o[2], a0: o[3] });
    else if (t === 'bump') bumps.push({ x: o[1], y: o[2], r: MG.BUMP });
  }
  const oseg = [];
  ob.forEach(o => {
    if (o.t === 'poly')
      o.P.forEach((a, i) => {
        const b = o.P[(i + 1) % o.P.length];
        oseg.push([a[0], a[1], b[0], b[1]]);
      });
  });
  const sticks = ob.filter(o => o.t === 'stick').map(o => [o.P[0][0], o.P[0][1], o.P[1][0], o.P[1][1]]);
  return (h._g = { rows, cols, tiles, polys, loops, segs, ob, oseg, sticks, circs, mills, bumps });
}
const mgTile = (G, x, y) => {
  const c = Math.floor(x),
    r = Math.floor(y);
  if (c < 0 || r < 0 || c >= G.cols || r >= G.rows) return '.';
  const ch = G.tiles[r * G.cols + c];
  if (ch < '1' || ch > '4') return ch;
  const fx = x - c,
    fy = y - r;
  return (ch === '1' ? fx + fy < 1 : ch === '2' ? fx > fy : ch === '3' ? fy > fx : fx + fy > 1) ? '#' : '.';
};
const MGDIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
/*
 * themed pieces: water currents (U D L R push hard along the flow), hazards (x water/void/pit, W
 * waterfall: the ball splashes and goes back to where it was hit from, one stroke), moving things
 * (gators, ghosts, asteroids, UFOs, clown balls) that run on a clock, a black hole that pulls, and
 * wormholes that move the ball. Moving things are a function of time only: each shot stores the clock
 * it started at (ph), so both phones replay it exactly.
 */
const MGCUR = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function mgMvPos(m, T) {
  const u = (((T / m.T + (m.p0 || 0)) % 1) + 1) % 1;
  if (m.path === 'orbit') {
    const a = u * 2 * Math.PI * (m.dir || 1);
    return { x: m.c[0] + Math.cos(a) * m.R, y: m.c[1] + Math.sin(a) * m.R, ang: a + (Math.PI / 2) * (m.dir || 1) };
  }
  const f = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI),
    x = m.a[0] + (m.b[0] - m.a[0]) * f,
    y = m.a[1] + (m.b[1] - m.a[1]) * f,
    fw = u < 0.5 ? 1 : -1;
  return { x, y, ang: Math.atan2(m.b[1] - m.a[1], m.b[0] - m.a[0]) + (fw < 0 ? Math.PI : 0) };
}
/* the circles that make a moving thing solid (a gator is a chain of three) */
function mgMvBodies(m, T) {
  const p = mgMvPos(m, T),
    n = m.n || 1,
    out = [];
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * (m.sp || 0.2);
    out.push({
      x: p.x + Math.cos(p.ang) * o,
      y: p.y + Math.sin(p.ang) * o,
      r: m.r * (n > 1 && i !== (n - 1) / 2 ? 0.85 : 1),
    });
  }
  return out;
}
/*
 * simulation: fixed 240 steps/s in tile units, accumulated from elapsed time, interpolated for
 * drawing; deterministic (no randomness) so replays match
 */
function mgSim(hole, from, vx, vy, ma, ph) {
  const h = mgHole(hole),
    Q = mgGeo(h),
    cup = h.cup,
    R = MG.R,
    MV = h.mv || [],
    T0 = +ph || 0;
  const b = { x: from[0], y: from[1], vx, vy, r: R, m: 1 },
    mills = Q.mills.map((m, i) => ({ a: ma && ma[i] != null ? +ma[i] : m.a0, w: 0 }));
  const S = {
    b,
    mills,
    px: b.x,
    py: b.y,
    t: 0,
    t0: T0,
    acc: 0,
    done: false,
    inCup: false,
    last: [b.x, b.y],
    hit: 0,
    splash: null,
    tpLock: null,
    step(dt) {
      const H = 1 / 240;
      this.acc += Math.min(0.05, Math.max(0, dt));
      let n = 0;
      while (this.acc >= H && !this.done && n < 14) {
        this.px = b.x;
        this.py = b.y;
        this.sub(H);
        this.acc -= H;
        n++;
      }
      if (this.done) this.acc = 0;
    },
    pos() {
      if (this.done) return [b.x, b.y];
      const k = Math.min(1, this.acc * 240);
      return [this.px + (b.x - this.px) * k, this.py + (b.y - this.py) * k];
    },
    sub(H) {
      this.t += H;
      const sp0 = Math.hypot(b.vx, b.vy);
      if (sp0 > 0) {
        const ns = Math.max(0, sp0 - (sp0 * MG.FK + MG.FC) * H);
        b.vx *= ns / sp0;
        b.vy *= ns / sp0;
      }
      const tl = mgTile(Q, b.x, b.y),
        sd = MGDIR[tl],
        cu = MGCUR[tl];
      if (sd) {
        b.vx += sd[0] * MG.SLOPE * H;
        b.vy += sd[1] * MG.SLOPE * H;
      }
      if (cu) {
        b.vx += cu[0] * 7 * H;
        b.vy += cu[1] * 7 * H;
        /* the stream also drags sideways motion */ const k = 1 - 2.2 * H;
        if (cu[0]) b.vy *= k;
        else b.vx *= k;
      }
      if (tl === 'x' || tl === 'W') {
        this.splash = [b.x, b.y];
        b.x = from[0];
        b.y = from[1];
        b.vx = b.vy = 0;
        this.done = true;
        return;
      }
      const TT = T0 + this.t;
      for (const m of MV) {
        if (m.k === 'well') {
          const dx = m.x - b.x,
            dy = m.y - b.y,
            d = Math.hypot(dx, dy);
          if (d < m.R && d > 1e-4) {
            const f = m.G * (1 - d / m.R) + 0.6;
            b.vx += (dx / d) * f * H;
            b.vy += (dy / d) * f * H;
            if (d < m.core && Math.hypot(b.vx, b.vy) < 5.5) {
              this.splash = [b.x, b.y];
              b.x = from[0];
              b.y = from[1];
              b.vx = b.vy = 0;
              this.done = true;
              return;
            }
          }
          continue;
        }
        if (m.k === 'tp') {
          for (const [P, Qp] of [
            [m.a, m.b],
            [m.b, m.a],
          ]) {
            const d = Math.hypot(b.x - P[0], b.y - P[1]);
            if (this.tpLock === P) {
              if (d > m.r + 0.08) this.tpLock = null;
              continue;
            }
            if (d < m.r * 0.6 && this.tpLock !== Qp && this.tpLock !== P) {
              const sp = Math.hypot(b.vx, b.vy) || 1;
              b.x = Qp[0] + (b.vx / sp) * 0.02;
              b.y = Qp[1] + (b.vy / sp) * 0.02;
              this.tpLock = Qp;
              this.last = [b.x, b.y];
              break;
            }
          }
          continue;
        }
        const A = mgMvBodies(m, TT),
          B = mgMvBodies(m, TT + 0.002);
        A.forEach((c, i) =>
          ballHit({ x: c.x, y: c.y, r: c.r, vx: (B[i].x - c.x) / 0.002, vy: (B[i].y - c.y) / 0.002, m: 1e9 }, b, 0.85),
        );
      }
      b.x += b.vx * H;
      b.y += b.vy * H;
      for (const w of Q.segs) segHit(b, w[0], w[1], w[2], w[3], MG.EW);
      for (const w of Q.oseg) segHit(b, w[0], w[1], w[2], w[3], MG.EO);
      b.r = R + MG.STK;
      for (const w of Q.sticks) segHit(b, w[0], w[1], w[2], w[3], MG.EO);
      b.r = R;
      for (const c of Q.circs) ballHit({ x: c.x, y: c.y, r: c.r, vx: 0, vy: 0, m: 1e9 }, b, MG.EO);
      for (const c of Q.bumps)
        if (ballHit({ x: c.x, y: c.y, r: c.r, vx: 0, vy: 0, m: 1e9 }, b, 1)) {
          const s = Math.hypot(b.vx, b.vy);
          if (s > 0 && s < 3.4) {
            b.vx *= 3.4 / s;
            b.vy *= 3.4 / s;
          }
          this.hit = this.t;
        }
      /* turnstiles: four arms that the ball pushes round; the hub is fixed */
      Q.mills.forEach((m, i) => {
        const M = mills[i];
        M.a += M.w * H;
        const wa = Math.abs(M.w);
        if (wa > 0) {
          const nw = Math.max(0, wa - (wa * 0.9 + 0.35) * H);
          M.w = Math.sign(M.w) * nw;
        }
        ballHit({ x: m.x, y: m.y, r: MG.HUB, vx: 0, vy: 0, m: 1e9 }, b, MG.EO);
        for (let k = 0; k < 4; k++) {
          const a = M.a + (k * Math.PI) / 2,
            ex = m.x + Math.cos(a) * MG.ARM,
            ey = m.y + Math.sin(a) * MG.ARM,
            dx = ex - m.x,
            dy = ey - m.y,
            LL = dx * dx + dy * dy;
          let t = ((b.x - m.x) * dx + (b.y - m.y) * dy) / LL;
          t = Math.max((MG.HUB / MG.ARM) * 0.5, Math.min(1, t));
          const px = m.x + dx * t,
            py = m.y + dy * t;
          let nx = b.x - px,
            ny = b.y - py;
          const d = Math.hypot(nx, ny),
            rr = R + MG.ARMW / 2;
          if (d >= rr || d === 0) continue;
          nx /= d;
          ny /= d;
          b.x = px + nx * rr;
          b.y = py + ny * rr;
          const rx = px - m.x,
            ry = py - m.y,
            cvx = -M.w * ry,
            cvy = M.w * rx,
            vn = (b.vx - cvx) * nx + (b.vy - cvy) * ny;
          if (vn < 0) {
            const rn = rx * ny - ry * nx,
              I = 0.25,
              j = (-1.6 * vn) / (1 + (rn * rn) / I);
            b.vx += j * nx;
            b.vy += j * ny;
            M.w -= (j * rn) / I;
            M.w = Math.max(-14, Math.min(14, M.w));
          }
        }
      });
      /* the cup: slow enough and over the hole, it drops; nearby it pulls in a little */
      const dx = cup[0] - b.x,
        dy = cup[1] - b.y,
        d = Math.hypot(dx, dy),
        sp = Math.hypot(b.vx, b.vy);
      if (d < MG.CUP && sp < 3.2) {
        this.inCup = true;
        this.ent = [b.x, b.y];
        b.vx = b.vy = 0;
        this.done = true;
        return;
      }
      if (d < MG.CUP + R && sp < 3.2) {
        b.vx += dx * 40 * H;
        b.vy += dy * 40 * H;
      }
      if (mgTile(Q, b.x, b.y) !== '.') this.last = [b.x, b.y];
      else {
        b.x = this.last[0];
        b.y = this.last[1];
      }
      const moving = mills.some(M => Math.abs(M.w) > 0.02);
      if ((sp < 0.035 && !sd && !cu && this.t > 0.05 && !moving) || this.t > 15) {
        b.vx = b.vy = 0;
        this.done = true;
      }
    },
  };
  return S;
}
/* game state helpers */
const mgN = g => g.n || 5;
const mgTot = (g, p) => ((g.card && g.card[p]) || []).reduce((a, b) => a + (+b || 0), 0);
const mgSeen = id => {
  try {
    return localStorage.getItem('gn-golf2-seen-' + id + '-' + me);
  } catch (_) {
    return null;
  }
};
const mgPlayKey = pl => (pl ? pl.by + ':' + pl.hole + ':' + (pl.shots || []).length : '');
/*
 * rules: each player plays the holes in order and may be at most one hole ahead. When both have
 * finished a hole, each phone shows "Hole n/N" then both balls replayed together.
 */
const mgDone = (g, p) => ((g.card || {})[p] || []).length;
const mgCan = (g, p) => g.status === 'active' && mgDone(g, p) < mgN(g) && mgDone(g, p) <= mgDone(g, other(p));
const mgRun = (g, p) => {
  const D = mgDone(g, p),
    r = g['r_' + p];
  if (r && r.hole === D) return r;
  const o = g.run;
  return o && o.by === p && o.hole === D ? o : null;
};
const mgLog = (g, p, h) => {
  const l = g.log && g.log[p] && g.log[p][h];
  if (l) return l;
  const pv = g.prev;
  return pv && pv.by === p && pv.hole === h ? pv : null;
};
const mgSum = (g, p, k) => ((g.card || {})[p] || []).slice(0, k).reduce((a, b) => a + (+b || 0), 0);
function mgSeenJ(g) {
  return Math.max(-1, mgSeenJ0(g));
}
function mgSeenJ0(g) {
  const J = Math.min(mgDone(g, me), mgDone(g, other(me)));
  let v = null;
  try {
    v = localStorage.getItem('gn-golf3-seenj-' + g.id + '-' + me);
  } catch (e) {
    report(e);
  }
  if (v != null && !isNaN(+v)) return Math.max(+v, J - 2);
  /* older game or new phone: only the latest finished hole can still be unseen */
  const pv = g.prev;
  if (!g.log && pv && pv.by !== me && mgPlayKey(pv) !== mgSeen(g.id) && pv.hole === J - 1) return J - 2;
  return g.log ? J - 2 : J - 1;
}
const mgSeenJSet = (g, j) => {
  try {
    localStorage.setItem('gn-golf3-seenj-' + g.id + '-' + me, String(j));
  } catch (e) {
    report(e);
  }
};
/* badges: your strokes so far; theirs only for holes you have watched */
const mgDisp = g => {
  const o = other(me),
    r = mgRun(g, me),
    sj = mgSeenJ(g);
  return { [me]: mgTot(g, me) + ((r && r.n) || 0), [o]: mgSum(g, o, sj + 1) };
};
const mgMills = (g, hole) => {
  const h = mgHole((g.holes || [])[hole]),
    Q = mgGeo(h),
    r = mgRun(g, me);
  const m = r && r.hole === hole && r.ma;
  return Q.mills.map((x, i) => (m && m[i] != null ? m[i] : x.a0));
};
/* themes (v17): same holes and physics, different look. g.th = classic | halloween | space | jungle | circus */
const mgShade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255,
    m = v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
};
const mgPolyPath = (x, P) => {
  x.beginPath();
  x.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]);
  x.closePath();
};
const mgBB = P => {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  P.forEach(p => {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  });
  return [x0, y0, x1, y1];
};
const mgCen = P => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
/* small seeded random so every phone draws the same decorations */
const mgRand = seed => {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
};
const MGTH = {
  classic: { name: 'Classic', flag: '#E8141B' },
  halloween: {
    name: 'Halloween',
    turf: '#2F7A2B',
    seam: 'rgba(0,0,0,.10)',
    wall: '#E9E3D0',
    shadow: 0.4,
    flag: '#FF7A1A',
    base: ['#2E1D45', '#130A1F'],
    mill: { arm: '#3A3148', hub: '#5B3C7A', mid: '#FF7A1A' },
    turfTex(c, Q, R) {
      for (let i = 0; i < Q.cols * Q.rows * 5; i++) {
        c.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(140,200,90,.10)';
        c.beginPath();
        c.ellipse(R() * Q.cols, R() * Q.rows, 0.05 + R() * 0.1, 0.03 + R() * 0.05, R() * 3, 0, 7);
        c.fill();
      }
    },
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        /* candy corn: yellow base, orange middle, white tip */ const [x0, y0, x1, y1] = mgBB(P),
          h = y1 - y0;
        c.save();
        mgPolyPath(c, P);
        c.clip();
        c.fillStyle = '#FFD23F';
        c.fillRect(x0, y0, x1 - x0, h);
        c.fillStyle = '#F28C1A';
        c.fillRect(x0, y0, x1 - x0, h * 0.66);
        c.fillStyle = '#FFF8E6';
        c.fillRect(x0, y0, x1 - x0, h * 0.3);
        c.restore();
      } else {
        /* dark wood crate with an X */ c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#5A3A22';
        c.fill();
        c.clip();
        c.strokeStyle = '#7B5233';
        c.lineWidth = 0.05;
        c.beginPath();
        c.moveTo(P[0][0], P[0][1]);
        c.lineTo(P[2][0], P[2][1]);
        c.moveTo(P[1][0], P[1][1]);
        c.lineTo(P[3][0], P[3][1]);
        c.stroke();
        c.strokeStyle = '#2E1C10';
        c.lineWidth = 0.06;
        mgPolyPath(c, P);
        c.stroke();
        c.restore();
      }
    },
    stick(c, a, b) {
      /* a bone */ c.lineCap = 'round';
      c.strokeStyle = '#F1ECDD';
      c.lineWidth = MG.STK * 2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        L = Math.hypot(dx, dy) || 1,
        nx = (-dy / L) * MG.STK * 0.9,
        ny = (dx / L) * MG.STK * 0.9;
      for (const p of [a, b])
        for (const sg of [-1, 1]) circ(c, p[0] + nx * sg, p[1] + ny * sg, MG.STK * 1.15, '#F1ECDD');
    },
    circ(c, o) {
      /* pumpkin, carved */ const g = c.createRadialGradient(
        o.x - o.r * 0.3,
        o.y - o.r * 0.35,
        o.r * 0.1,
        o.x,
        o.y,
        o.r,
      );
      g.addColorStop(0, '#FFA23A');
      g.addColorStop(1, '#D9620F');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = 'rgba(120,45,0,.45)';
      c.lineWidth = o.r * 0.05;
      for (const k of [-0.55, 0, 0.55]) {
        c.beginPath();
        c.ellipse(o.x + k * o.r * 0.55, o.y, o.r * (0.45 - Math.abs(k) * 0.2), o.r * 0.96, 0, 0, 7);
        c.stroke();
      }
      c.fillStyle = '#3A1A05';
      const e = o.r * 0.22;
      [
        [-1, 1],
        [1, 1],
      ].forEach(([s]) => {
        c.beginPath();
        c.moveTo(o.x + s * o.r * 0.35, o.y - o.r * 0.32);
        c.lineTo(o.x + s * o.r * 0.35 - e, o.y - o.r * 0.08);
        c.lineTo(o.x + s * o.r * 0.35 + e, o.y - o.r * 0.08);
        c.closePath();
        c.fill();
      });
      c.beginPath();
      c.moveTo(o.x - o.r * 0.5, o.y + o.r * 0.18);
      for (let i = 0; i <= 6; i++) c.lineTo(o.x - o.r * 0.5 + (i * o.r) / 6, o.y + o.r * (0.18 + (i % 2 ? 0.16 : 0.3)));
      c.quadraticCurveTo(o.x, o.y + o.r * 0.72, o.x - o.r * 0.5, o.y + o.r * 0.18);
      c.fill();
      c.fillStyle = '#3E7A22';
      c.fillRect(o.x - o.r * 0.08, o.y - o.r * 1.02, o.r * 0.16, o.r * 0.22);
    },
    bump(c, o) {
      /* jack-o-lantern, lit */ const gl = c.createRadialGradient(o.x, o.y, o.r * 0.6, o.x, o.y, o.r * 1.6);
      gl.addColorStop(0, 'rgba(255,170,40,.45)');
      gl.addColorStop(1, 'rgba(255,170,40,0)');
      c.fillStyle = gl;
      c.beginPath();
      c.arc(o.x, o.y, o.r * 1.6, 0, 7);
      c.fill();
      const g = c.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
      g.addColorStop(0, '#FFB347');
      g.addColorStop(1, '#E06A10');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.fillStyle = '#FFE36B';
      [[-0.4], [0.4]].forEach(([s]) => {
        c.beginPath();
        c.moveTo(o.x + s * o.r, o.y - o.r * 0.35);
        c.lineTo(o.x + s * o.r - 0.05, o.y - o.r * 0.05);
        c.lineTo(o.x + s * o.r + 0.05, o.y - o.r * 0.05);
        c.closePath();
        c.fill();
      });
      c.beginPath();
      c.ellipse(o.x, o.y + o.r * 0.32, o.r * 0.45, o.r * 0.16, 0, 0, Math.PI);
      c.fill();
    },
    tile(c, R) {
      /* night sky: stars, a bat, a gravestone; tile is 4 x 4 world tiles */ for (let i = 0; i < 26; i++) {
        c.fillStyle = `rgba(255,240,200,${0.3 + R() * 0.5})`;
        c.beginPath();
        c.arc(R() * 4, R() * 4, 0.012 + R() * 0.02, 0, 7);
        c.fill();
      }
      const bx = 0.6 + R() * 2.6,
        by = 0.6 + R() * 2.6;
      c.fillStyle = 'rgba(10,5,18,.85)';
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo(bx - 0.12, by - 0.1, bx - 0.24, by - 0.02);
      c.quadraticCurveTo(bx - 0.16, by + 0.02, bx - 0.13, by + 0.07);
      c.quadraticCurveTo(bx - 0.06, by + 0.02, bx, by + 0.05);
      c.quadraticCurveTo(bx + 0.06, by + 0.02, bx + 0.13, by + 0.07);
      c.quadraticCurveTo(bx + 0.16, by + 0.02, bx + 0.24, by - 0.02);
      c.quadraticCurveTo(bx + 0.12, by - 0.1, bx, by);
      c.fill();
      const gx = 0.5 + R() * 3,
        gy = 0.6 + R() * 3;
      c.fillStyle = 'rgba(90,80,110,.55)';
      c.beginPath();
      c.moveTo(gx - 0.14, gy + 0.2);
      c.lineTo(gx - 0.14, gy - 0.05);
      c.arc(gx, gy - 0.05, 0.14, Math.PI, 0);
      c.lineTo(gx + 0.14, gy + 0.2);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(40,30,55,.6)';
      c.fillRect(gx - 0.02, gy - 0.12, 0.04, 0.16);
      c.fillRect(gx - 0.07, gy - 0.07, 0.14, 0.035);
    },
  },
  space: {
    name: 'Space',
    turf: '#4537A0',
    seam: 'rgba(130,220,255,.28)',
    wall: '#C9D4E6',
    shadow: 0.45,
    flag: '#29D3FF',
    base: ['#151A3A', '#04050E'],
    mill: { arm: '#E2B33C', hub: '#C9D4E6', mid: '#29D3FF' },
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        /* asteroid shard */ c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#8C909C';
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        const R = mgRand(Math.round(cx * 97 + cy * 31));
        for (let i = 0; i < 4; i++) {
          c.fillStyle = 'rgba(60,62,72,.55)';
          c.beginPath();
          c.arc(cx + (R() - 0.5) * 0.3, cy + (R() - 0.5) * 0.3, 0.03 + R() * 0.04, 0, 7);
          c.fill();
        }
        c.restore();
      } else {
        /* steel crate with rivets */ c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#9AA6B8';
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        c.strokeStyle = '#6E7A8E';
        c.lineWidth = 0.04;
        c.beginPath();
        P.forEach((p, i) => {
          const q = [cx + (p[0] - cx) * 0.72, cy + (p[1] - cy) * 0.72];
          i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
        });
        c.closePath();
        c.stroke();
        P.forEach(p => circ(c, cx + (p[0] - cx) * 0.86, cy + (p[1] - cy) * 0.86, 0.025, '#5A6578'));
        c.restore();
      }
    },
    stick(c, a, b) {
      /* red laser */ c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,60,90,.35)';
      c.lineWidth = MG.STK * 4.2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.strokeStyle = '#FF4D6D';
      c.lineWidth = MG.STK * 2;
      c.stroke();
      c.strokeStyle = '#FFD6DE';
      c.lineWidth = MG.STK * 0.7;
      c.stroke();
    },
    circ(c, o) {
      /* ringed planet */ const r = o.r * 0.8,
        g = c.createRadialGradient(o.x - r * 0.35, o.y - r * 0.4, r * 0.1, o.x, o.y, r);
      g.addColorStop(0, '#FFC28A');
      g.addColorStop(0.6, '#E8735A');
      g.addColorStop(1, '#9B3D4E');
      c.save();
      c.translate(o.x, o.y);
      c.rotate(-0.35);
      c.strokeStyle = 'rgba(250,220,170,.85)';
      c.lineWidth = o.r * 0.09;
      c.beginPath();
      c.ellipse(0, 0, o.r * 0.98, o.r * 0.3, 0, Math.PI, 2 * Math.PI);
      c.stroke();
      c.restore();
      circ(c, o.x, o.y, r, null);
      c.fillStyle = g;
      c.fill();
      c.save();
      c.translate(o.x, o.y);
      c.rotate(-0.35);
      c.strokeStyle = 'rgba(250,220,170,.9)';
      c.lineWidth = o.r * 0.09;
      c.beginPath();
      c.ellipse(0, 0, o.r * 0.98, o.r * 0.3, 0, 0, Math.PI);
      c.stroke();
      c.restore();
    },
    bump(c, o) {
      /* glowing orb */ const gl = c.createRadialGradient(o.x, o.y, o.r * 0.4, o.x, o.y, o.r * 1.7);
      gl.addColorStop(0, 'rgba(70,220,255,.5)');
      gl.addColorStop(1, 'rgba(70,220,255,0)');
      c.fillStyle = gl;
      c.beginPath();
      c.arc(o.x, o.y, o.r * 1.7, 0, 7);
      c.fill();
      const g = c.createRadialGradient(o.x - 0.05, o.y - 0.06, 0.01, o.x, o.y, o.r);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, '#9EF0FF');
      g.addColorStop(1, '#1A9CD8');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          rr = i % 2 ? o.r * 0.12 : o.r * 0.55;
        c.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
    },
    tile(c, R) {
      for (let i = 0; i < 46; i++) {
        const r = 0.008 + R() * R() * 0.035;
        c.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.6})`;
        c.beginPath();
        c.arc(R() * 4, R() * 4, r, 0, 7);
        c.fill();
      }
      if (R() < 0.7) {
        const x = 0.5 + R() * 3,
          y = 0.5 + R() * 3,
          r = 0.12 + R() * 0.12,
          g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        g.addColorStop(0, '#8FA7FF');
        g.addColorStop(1, '#2B3A8C');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      for (let i = 0; i < 3; i++) {
        const x = R() * 4,
          y = R() * 4;
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.lineWidth = 0.01;
        c.beginPath();
        c.moveTo(x - 0.05, y);
        c.lineTo(x + 0.05, y);
        c.moveTo(x, y - 0.05);
        c.lineTo(x, y + 0.05);
        c.stroke();
      }
    },
  },
  jungle: {
    name: 'Congo River',
    turf: '#3A8F2A',
    seam: 'rgba(0,0,0,.07)',
    wall: '#9B6B35',
    shadow: 0.35,
    flag: '#FFD23F',
    base: ['#2A8E9C', '#155A68'],
    mill: { arm: '#8B5A2B', hub: '#5C3A1A', mid: '#C9934F' },
    turfTex(c, Q, R) {
      for (let i = 0; i < Q.cols * Q.rows * 7; i++) {
        const x = R() * Q.cols,
          y = R() * Q.rows,
          a = R() * 6;
        c.fillStyle = R() < 0.5 ? 'rgba(20,80,10,.22)' : 'rgba(150,210,80,.16)';
        c.beginPath();
        c.ellipse(x, y, 0.07, 0.025, a, 0, 7);
        c.fill();
      }
    },
    wallTex(c, Q) {
      /* bamboo joints */ c.fillStyle = 'rgba(60,35,10,.55)';
      Q.loops.forEach(L => {
        for (let i = 0; i < L.length; i++) {
          const a = L[i],
            b = L[(i + 1) % L.length],
            d = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let t = 0.35; t < d; t += 0.45) {
            const x = a[0] + ((b[0] - a[0]) * t) / d,
              y = a[1] + ((b[1] - a[1]) * t) / d;
            c.beginPath();
            c.arc(x, y, 0.07, 0, 7);
            c.fill();
          }
        }
      });
    },
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        /* mossy rock */ c.save();
        mgPolyPath(c, P);
        const [x0, y0, x1, y1] = mgBB(P),
          g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, '#A29C8C');
        g.addColorStop(1, '#6C675A');
        c.fillStyle = g;
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        c.fillStyle = 'rgba(70,130,40,.6)';
        c.beginPath();
        c.ellipse(cx - 0.05, cy - 0.08, 0.12, 0.06, 0.4, 0, 7);
        c.fill();
        c.restore();
      } else {
        /* wooden crate */ c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#B07A3E';
        c.fill();
        c.clip();
        const [cx, cy] = mgCen(P);
        c.strokeStyle = 'rgba(90,50,15,.6)';
        c.lineWidth = 0.025;
        for (const f of [-0.33, 0, 0.33]) {
          const a = P[0],
            b = P[1],
            d = P[3];
          c.beginPath();
          c.moveTo(cx + (b[0] - a[0]) * f - (d[0] - a[0]) * 0.5, cy + (b[1] - a[1]) * f - (d[1] - a[1]) * 0.5);
          c.lineTo(cx + (b[0] - a[0]) * f + (d[0] - a[0]) * 0.5, cy + (b[1] - a[1]) * f + (d[1] - a[1]) * 0.5);
          c.stroke();
        }
        c.strokeStyle = '#6A4218';
        c.lineWidth = 0.06;
        mgPolyPath(c, P);
        c.stroke();
        c.restore();
      }
    },
    stick(c, a, b) {
      /* log */ c.lineCap = 'round';
      c.strokeStyle = '#6E4421';
      c.lineWidth = MG.STK * 2.2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.strokeStyle = 'rgba(220,170,110,.6)';
      c.lineWidth = MG.STK * 0.6;
      c.stroke();
    },
    circ(c, o) {
      /* tree stump */ circ(c, o.x, o.y, o.r, '#6B4423');
      circ(c, o.x, o.y, o.r * 0.84, '#D9B27A');
      c.strokeStyle = 'rgba(140,90,40,.6)';
      c.lineWidth = o.r * 0.035;
      for (const k of [0.62, 0.42, 0.22]) {
        c.beginPath();
        c.arc(o.x, o.y, o.r * k, 0, 7);
        c.stroke();
      }
    },
    bump(c, o) {
      /* coconut */ const g = c.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
      g.addColorStop(0, '#9A6B40');
      g.addColorStop(1, '#5A3818');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = 'rgba(40,20,5,.5)';
      c.lineWidth = 0.012;
      for (let i = 0; i < 14; i++) {
        const a = i * 0.45,
          r1 = o.r * 0.5,
          r2 = o.r * 0.95;
        c.beginPath();
        c.moveTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1);
        c.lineTo(o.x + Math.cos(a + 0.2) * r2, o.y + Math.sin(a + 0.2) * r2);
        c.stroke();
      }
      [
        [-0.25, -0.2],
        [0.25, -0.2],
        [0, 0.18],
      ].forEach(([dx, dy]) => circ(c, o.x + dx * o.r, o.y + dy * o.r, o.r * 0.12, '#2A1505'));
    },
    tile(c, R) {
      /* river: ripples, lily pads, reeds */ c.strokeStyle = 'rgba(255,255,255,.18)';
      c.lineWidth = 0.02;
      for (let i = 0; i < 9; i++) {
        const x = R() * 4,
          y = R() * 4,
          w = 0.15 + R() * 0.2;
        c.beginPath();
        c.arc(x, y, w, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const x = 0.3 + R() * 3.4,
          y = 0.3 + R() * 3.4,
          r = 0.1 + R() * 0.08,
          a = R() * 6;
        c.fillStyle = '#3E8E3A';
        c.beginPath();
        c.moveTo(x, y);
        c.arc(x, y, r, a + 0.35, a + 2 * Math.PI - 0.05);
        c.closePath();
        c.fill();
        if (R() < 0.4) circ(c, x + r * 0.2, y - r * 0.2, r * 0.28, '#F6B5D0');
      }
      const rx = R() * 4,
        ry = R() * 4;
      c.strokeStyle = '#4E7A2A';
      c.lineWidth = 0.025;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.moveTo(rx + k * 0.05, ry);
        c.lineTo(rx + k * 0.05 - 0.04 + R() * 0.08, ry - 0.25 - R() * 0.1);
        c.stroke();
      }
    },
  },
  circus: {
    name: 'Circus',
    turf: '#1F9A4B',
    seam: 'rgba(255,255,255,.08)',
    wall: '#FFFFFF',
    shadow: 0.3,
    flag: '#FFD23F',
    base: ['#C8202F', '#7E0F1B'],
    mill: { arm: null, hub: '#FFD23F', mid: '#E8141B' },
    wallStripes: ['#E8141B', '#FFFFFF'],
    poly(c, o) {
      const P = o.P;
      if (P.length === 3) {
        /* striped pennant */ c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#FFD23F';
        c.fill();
        c.clip();
        const [x0, y0, x1, y1] = mgBB(P);
        c.fillStyle = '#2F6BD8';
        for (let x = x0 - 1; x < x1; x += 0.16) c.fillRect(x, y0, 0.08, y1 - y0);
        c.restore();
        c.strokeStyle = '#B8121E';
        c.lineWidth = 0.03;
        mgPolyPath(c, P);
        c.stroke();
      } else {
        /* blue podium with a star */ c.save();
        mgPolyPath(c, P);
        c.fillStyle = '#2F6BD8';
        c.fill();
        c.strokeStyle = '#FFD23F';
        c.lineWidth = 0.05;
        c.stroke();
        const [cx, cy] = mgCen(P),
          r = Math.hypot(P[0][0] - cx, P[0][1] - cy) * 0.45;
        c.fillStyle = '#FFD23F';
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            rr = i % 2 ? r * 0.45 : r;
          c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        c.closePath();
        c.fill();
        c.restore();
      }
    },
    stick(c, a, b) {
      /* candy-striped pole */ c.lineCap = 'round';
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = MG.STK * 2;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.lineCap = 'butt';
      c.setLineDash([0.06, 0.08]);
      c.strokeStyle = '#E8141B';
      c.stroke();
      c.setLineDash([]);
    },
    circ(c, o) {
      /* circus ball */ const cols = ['#E8141B', '#FFD23F', '#2F6BD8', '#FFFFFF'];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = cols[i % 4];
        c.beginPath();
        c.moveTo(o.x, o.y);
        c.arc(o.x, o.y, o.r, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
        c.closePath();
        c.fill();
      }
      const g = c.createRadialGradient(o.x - o.r * 0.35, o.y - o.r * 0.4, o.r * 0.05, o.x, o.y, o.r);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(0.4, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(0,0,0,.25)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(o.x, o.y, o.r, 0, 7);
      c.fill();
      circ(c, o.x, o.y, o.r * 0.16, '#FFD23F');
    },
    bump(c, o) {
      /* clown nose */ const g = c.createRadialGradient(o.x - 0.07, o.y - 0.08, 0.01, o.x, o.y, o.r);
      g.addColorStop(0, '#FF8A8A');
      g.addColorStop(0.3, '#F0202A');
      g.addColorStop(1, '#A80C14');
      circ(c, o.x, o.y, o.r, null);
      c.fillStyle = g;
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath();
      c.ellipse(o.x - o.r * 0.35, o.y - o.r * 0.4, o.r * 0.22, o.r * 0.12, -0.6, 0, 7);
      c.fill();
    },
    tile(c, R) {
      /* big top: red and cream stripes, gold stars */ for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? '#F6E7C8' : '#C8202F';
        c.fillRect(i * 0.5, 0, 0.5, 4);
      }
      for (let i = 0; i < 3; i++) {
        const x = R() * 4,
          y = R() * 4,
          r = 0.07;
        c.fillStyle = 'rgba(255,210,63,.9)';
        c.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + (k * Math.PI) / 5,
            rr = k % 2 ? r * 0.45 : r;
          c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        c.closePath();
        c.fill();
      }
    },
  },
};
/* the Classic course in the house look */
Object.assign(MGTH.classic, {
  turf: '#3fb23c',
  seam: 'rgba(255,255,255,.045)',
  wall: '#fffdf7',
  shadow: 0.32,
  base: ['#74c35a', '#3c8a35'],
  depth: 0.13,
  side: '#b8aecb',
  cupRim: true,
  turfTex(c, Q, R) {
    /* mowing stripes, then grain */ for (let x = -Q.rows; x < Q.cols + Q.rows; x += 0.5) {
      c.fillStyle = Math.round(x * 2) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,60,0,.06)';
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 0.5, 0);
      c.lineTo(x + 0.5 - Q.rows * 0.35, Q.rows);
      c.lineTo(x - Q.rows * 0.35, Q.rows);
      c.closePath();
      c.fill();
    }
    for (let i = 0; i < Q.cols * Q.rows * 26; i++) {
      c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,50,0,.08)';
      c.fillRect(R() * Q.cols, R() * Q.rows, 0.035, 0.012);
    }
  },
  tile(c, R) {
    /* garden around the course: darker grass, tufts, flowers, pebbles */ for (let i = 0; i < 70; i++) {
      c.strokeStyle = R() < 0.5 ? 'rgba(20,80,20,.35)' : 'rgba(190,240,150,.3)';
      c.lineWidth = 0.012;
      const x = R() * 4,
        y = R() * 4;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 0.03, y - 0.07);
      c.moveTo(x, y);
      c.lineTo(x + 0.01, y - 0.08);
      c.moveTo(x, y);
      c.lineTo(x + 0.04, y - 0.06);
      c.stroke();
    }
    const fl = ['#FFD447', '#E875A5', '#ffffff', '#ff8a5c'];
    for (let i = 0; i < 9; i++) {
      const x = 0.2 + R() * 3.6,
        y = 0.2 + R() * 3.6,
        col = fl[Math.floor(R() * fl.length)];
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566;
        c.fillStyle = col;
        c.beginPath();
        c.arc(x + Math.cos(a) * 0.035, y + Math.sin(a) * 0.035, 0.028, 0, 7);
        c.fill();
      }
      c.fillStyle = '#ffb02e';
      c.beginPath();
      c.arc(x, y, 0.02, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = R() * 4,
        y = R() * 4,
        r = 0.04 + R() * 0.05;
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.beginPath();
      c.ellipse(x + 0.01, y + 0.02, r, r * 0.7, 0, 0, 7);
      c.fill();
      c.fillStyle = '#cfc8bd';
      c.beginPath();
      c.ellipse(x, y, r, r * 0.7, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.ellipse(x - r * 0.3, y - r * 0.25, r * 0.35, r * 0.2, 0, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 2; i++) {
      const x = 0.4 + R() * 3.2,
        y = 0.4 + R() * 3.2;
      [
        [0, 0, 0.2],
        [0.16, 0.05, 0.15],
        [-0.15, 0.06, 0.14],
      ].forEach(([dx, dy, r]) => {
        c.fillStyle = 'rgba(0,0,0,.2)';
        c.beginPath();
        c.arc(x + dx + 0.02, y + dy + 0.04, r, 0, 7);
        c.fill();
      });
      [
        [0, 0, 0.2],
        [0.16, 0.05, 0.15],
        [-0.15, 0.06, 0.14],
      ].forEach(([dx, dy, r]) => {
        const g = c.createRadialGradient(x + dx - r * 0.3, y + dy - r * 0.35, r * 0.1, x + dx, y + dy, r);
        g.addColorStop(0, '#5fc24a');
        g.addColorStop(1, '#2a7a2a');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x + dx, y + dy, r, 0, 7);
        c.fill();
      });
    }
  },
});
/* par from the shortest tile path between tee and cup */
const mgPar = h => {
  if (h._par) return h._par;
  const Q = mgGeo(h),
    ok = new Set(Q.polys.filter(o => !'xW'.includes(o.ch)).map(o => o.c + ',' + o.r)),
    t = [Math.floor(h.tee[0]), Math.floor(h.tee[1])],
    e = Math.floor(h.cup[0]) + ',' + Math.floor(h.cup[1]);
  let fr = [t],
    seen = new Set([t.join(',')]),
    d = 0,
    L = 99;
  while (fr.length && d < 60) {
    const nx = [];
    for (const [c, r] of fr) {
      if (c + ',' + r === e) {
        L = d;
        break;
      }
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = c + dc + ',' + (r + dr);
        if (ok.has(k) && !seen.has(k)) {
          seen.add(k);
          nx.push([c + dc, r + dr]);
        }
      }
    }
    if (L < 99) break;
    fr = nx;
    d++;
  }
  if (L >= 99) L = Q.rows + Q.cols;
  const busy = (h.ob || []).filter(o => o[0] === 'mill' || o[0] === 'bump').length + (h.mv || []).length;
  return (h._par = Math.max(2, Math.min(5, 2 + Math.floor(L / 4) + (busy >= 3 ? 1 : 0))));
};
/* the plate at the top: HOLE n/N · PAR p · STROKES s */
function mgPlate(c, g, st) {
  if (st.intro || !g.holes) return;
  const N = mgN(g),
    hi = Math.min(st.hole, N - 1),
    h = mgHole(g.holes[hi]),
    par = mgPar(h),
    r = mgRun(g, me),
    mine = r && r.hole === hi ? r.n || 0 : (((g.card && g.card[me]) || [])[hi] ?? 0);
  const txt = `HOLE ${hi + 1}/${N}`,
    L = mgUi('plate|' + txt + '|' + par + '|' + mine, 52, 9.6, x => {
      x.save();
      x.fillStyle = 'rgba(0,0,0,.28)';
      rrect(x, 0.4, 1.1, 51.2, 8.1, 4);
      x.fill();
      const gg = x.createLinearGradient(0, 0, 0, 9);
      gg.addColorStop(0, '#2d2a5c');
      gg.addColorStop(1, '#1b1938');
      x.fillStyle = gg;
      rrect(x, 0.4, 0.4, 51.2, 8.1, 4);
      x.fill();
      x.strokeStyle = '#FFD447';
      x.lineWidth = 0.55;
      x.stroke();
      const F = (w, p) => `${w} ${p}px Fredoka,-apple-system,"SF Pro Display",Arial,sans-serif`;
      x.textBaseline = 'middle';
      x.textAlign = 'left';
      x.fillStyle = '#fff';
      x.font = F(800, 3.2);
      x.fillText(txt, 3, 4.6);
      x.fillStyle = 'rgba(255,255,255,.25)';
      x.fillRect(19.2, 2, 0.25, 5.2);
      x.fillStyle = '#FFD447';
      x.font = F(800, 2.2);
      x.fillText('PAR', 20.9, 4.6);
      x.fillStyle = '#fff';
      x.font = F(800, 3.5);
      x.fillText(String(par), 26, 4.7);
      x.fillStyle = 'rgba(255,255,255,.25)';
      x.fillRect(29.6, 2, 0.25, 5.2);
      x.fillStyle = '#FFD447';
      x.font = F(800, 2.2);
      x.fillText('STROKES', 31.3, 4.6);
      x.fillStyle = '#fff';
      x.font = F(800, 3.5);
      x.textAlign = 'right';
      x.fillText(String(mine), 48.6, 4.7);
      x.restore();
    });
  c.drawImage(L.cv, 24, 18.2, 52, 9.6);
}
const mgThOf = g => (MGTH[g && g.th] ? g.th : 'classic');
/* the floor pattern, world-anchored: one 4 x 4 tile image per theme, scaled by the camera */
const MGPAT = {};
function mgFloorTheme(c, th, H, X, Y, s, hid) {
  const T = MGTH[th];
  if (!T || !T.tile) return false;
  const k = 'bgth|' + th + '|' + H.toFixed(1),
    L = mgUi(k, 100, H, x => {
      const g = x.createRadialGradient(50, H * 0.47, 10, 50, H * 0.47, Math.hypot(50, H * 0.55));
      g.addColorStop(0, T.base[0]);
      g.addColorStop(1, T.base[1]);
      x.fillStyle = g;
      x.fillRect(0, 0, 100, H);
    });
  c.drawImage(L.cv, 0, 0, 100, H);
  let P = MGPAT[th];
  if (!P) {
    const N = 512,
      cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const x = cv.getContext('2d');
    if (x) {
      x.scale(N / 4, N / 4);
      T.tile(x, mgRand(th.length * 7 + 3));
    }
    P = MGPAT[th] = { cv, pat: null };
  }
  try {
    if (!P.pat) P.pat = c.createPattern(P.cv, 'repeat');
    if (P.pat && P.pat.setTransform && typeof DOMMatrix !== 'undefined') {
      const kk = (4 * s) / 512;
      P.pat.setTransform(new DOMMatrix([kk, 0, 0, kk, X(0), Y(0)]));
      c.save();
      c.globalAlpha = th === 'circus' ? 0.9 : 1;
      c.fillStyle = P.pat;
      c.fillRect(0, 0, 100, H);
      c.restore();
    }
  } catch (e) {
    report(e);
  }
  if (th === 'circus') {
    const g = c.createRadialGradient(50, H * 0.47, H * 0.25, 50, H * 0.47, H * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(40,0,5,.45)');
    c.fillStyle = g;
    c.fillRect(0, 0, 100, H);
  }
  return true;
}

/* drawing caches */

/* things that move every frame: streams, waterfalls, movers, black holes, wormholes, splashes */
function mgDrawDyn(c, h, Q, TT, X, Y, s, th, st, T) {
  const has = h.mv || Q.polys.some(o => 'UDLRW'.includes(o.ch));
  if (!has && !st.fx) return;
  Q.polys.forEach(o => {
    const d = MGCUR[o.ch];
    if (!d && o.ch !== 'W') return;
    const x0 = X(o.c),
      y0 = Y(o.r);
    if (x0 > 100 || y0 > MGCV.H || x0 + s < 0 || y0 + s < 0) return;
    c.save();
    c.beginPath();
    c.rect(x0, y0, s, s);
    c.clip();
    if (o.ch === 'W') {
      /* waterfall: white streaks pouring down, foam at the lip */ for (let i = 0; i < 7; i++) {
        const u = (TT * 1.6 + i * 0.37) % 1,
          xx = x0 + s * (0.08 + i * 0.13);
        c.strokeStyle = `rgba(255,255,255,${0.35 + 0.4 * (1 - u)})`;
        c.lineWidth = s * 0.05;
        c.beginPath();
        c.moveTo(xx, y0 + s * u * 1.2 - s * 0.3);
        c.lineTo(xx, y0 + s * u * 1.2);
        c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 6; i++) {
        const ph = Math.sin(TT * 5 + i * 1.7);
        c.beginPath();
        c.arc(x0 + s * (0.1 + i * 0.17), y0 + s * (0.06 + 0.03 * ph), s * (0.07 + 0.02 * ph), 0, 7);
        c.fill();
      }
    } else {
      /* stream: chevrons drifting with the flow */ const a = Math.atan2(d[1], d[0]);
      c.translate(x0 + s / 2, y0 + s / 2);
      c.rotate(a);
      c.strokeStyle = 'rgba(255,255,255,.38)';
      c.lineWidth = s * 0.035;
      c.lineCap = 'round';
      for (let k = -1; k <= 1; k++) {
        const off = (((((TT * 0.9 + k * 0.34) % 1) + 1) % 1) - 0.5) * s * 1.0;
        for (const yy of [-0.25, 0.25]) {
          c.beginPath();
          c.moveTo(off - s * 0.08, yy * s - s * 0.1);
          c.lineTo(off + s * 0.03, yy * s);
          c.lineTo(off - s * 0.08, yy * s + s * 0.1);
          c.stroke();
        }
      }
    }
    c.restore();
  });
  for (const m of h.mv || []) {
    if (m.k === 'well') {
      const x = X(m.x),
        y = Y(m.y);
      c.save();
      c.translate(x, y);
      c.rotate(TT * 1.6);
      const R = m.R * s;
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(m.core / m.R, 'rgba(0,0,0,.95)');
      g.addColorStop(0.45, 'rgba(90,40,160,.45)');
      g.addColorStop(1, 'rgba(90,40,160,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, R, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(255,170,90,.55)';
      c.lineWidth = s * 0.03;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(0, 0, R * (0.35 + i * 0.18), i * 2, i * 2 + 3.6);
        c.stroke();
      }
      c.restore();
      continue;
    }
    if (m.k === 'tp') {
      [
        [m.a, '#B44CFF'],
        [m.b, '#29D3FF'],
      ].forEach(([p, col], j) => {
        const x = X(p[0]),
          y = Y(p[1]),
          R = m.r * s;
        c.save();
        c.translate(x, y);
        c.rotate((j ? -1 : 1) * TT * 3);
        const g = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.35, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, R, 0, 7);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = s * 0.022;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(0, 0, R * (0.45 + i * 0.17), i * 2.1, i * 2.1 + 2.2);
          c.stroke();
        }
        c.restore();
      });
      continue;
    }
    const p = mgMvPos(m, TT),
      x = X(p.x),
      y = Y(p.y),
      r = m.r * s;
    c.save();
    c.translate(x, y);
    /* shadow */ c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath();
    c.ellipse(0.03 * s, 0.05 * s, r * (m.n || 1) * 0.62 + r * 0.3, r * 0.8, p.ang, 0, 7);
    c.fill();
    if (m.k === 'gator') {
      c.rotate(p.ang);
      const L = (((m.n || 3) - 1) * (m.sp || 0.2) * s) / 2 + r,
        jaw = 0.18 + 0.18 * Math.max(0, Math.sin(TT * 3));
      c.fillStyle = '#3E7A2E';
      c.beginPath();
      c.moveTo(-L - r * 0.9, 0);
      c.quadraticCurveTo(-L, -r * 0.55, -L * 0.4, -r * 0.85);
      c.lineTo(L * 0.55, -r * 0.8);
      c.quadraticCurveTo(L * 0.8, -r * 0.7, L + r * 0.2, -r * 0.45);
      c.lineTo(L + r * 1.15, -r * jaw);
      c.lineTo(L + r * 0.5, 0);
      c.lineTo(L + r * 1.15, r * jaw);
      c.lineTo(L + r * 0.2, r * 0.45);
      c.quadraticCurveTo(L * 0.8, r * 0.7, L * 0.55, r * 0.8);
      c.lineTo(-L * 0.4, r * 0.85);
      c.quadraticCurveTo(-L, r * 0.55, -L - r * 0.9, 0);
      c.fill();
      c.fillStyle = '#2C5A20';
      for (let i = 0; i < 5; i++) {
        const xx = -L * 0.6 + i * L * 0.32;
        c.beginPath();
        c.moveTo(xx - r * 0.15, 0);
        c.lineTo(xx, -r * 0.3);
        c.lineTo(xx + r * 0.15, 0);
        c.lineTo(xx, r * 0.3);
        c.closePath();
        c.fill();
      }
      [
        [L * 0.45, -r * 0.5],
        [L * 0.45, r * 0.5],
      ].forEach(([ex, ey]) => {
        circ(c, ex, ey, r * 0.22, '#E8E06A');
        circ(c, ex + r * 0.05, ey, r * 0.1, '#111');
      });
      c.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(L + r * (0.6 + i * 0.18), -r * jaw * 0.8);
        c.lineTo(L + r * (0.68 + i * 0.18), -r * jaw * 0.35);
        c.lineTo(L + r * (0.76 + i * 0.18), -r * jaw * 0.8);
        c.fill();
      }
      [
        [-L * 0.2, -r * 0.85],
        [L * 0.3, -r * 0.8],
        [-L * 0.2, r * 0.85],
        [L * 0.3, r * 0.8],
      ].forEach(([fx, fy], i) => {
        c.fillStyle = '#3E7A2E';
        c.beginPath();
        c.ellipse(fx + Math.sin(TT * 6 + i) * r * 0.12, fy + Math.sign(fy) * r * 0.18, r * 0.22, r * 0.14, 0, 0, 7);
        c.fill();
      });
    } else if (m.k === 'hippo') {
      c.rotate(p.ang);
      c.fillStyle = '#7D6E8A';
      c.beginPath();
      c.ellipse(0, 0, r * 1.1, r * 0.95, 0, 0, 7);
      c.fill();
      c.fillStyle = '#9A8BA6';
      c.beginPath();
      c.ellipse(r * 0.75, 0, r * 0.55, r * 0.7, 0, 0, 7);
      c.fill();
      [-1, 1].forEach(k => {
        circ(c, r * 1.05, k * r * 0.3, r * 0.1, '#3A2E44');
        circ(c, -r * 0.6, k * r * 0.75, r * 0.2, '#7D6E8A');
        circ(c, r * 0.1, k * r * 0.42, r * 0.13, '#fff');
        circ(c, r * 0.14, k * r * 0.42, r * 0.07, '#111');
      });
    } else if (m.k === 'ghost') {
      const bob = Math.sin(TT * 4) * r * 0.12;
      c.translate(0, bob);
      c.globalAlpha = 0.88;
      c.fillStyle = '#F4F2FF';
      c.beginPath();
      c.moveTo(-r, r * 0.2);
      c.arc(0, -r * 0.1, r, Math.PI, 0);
      c.lineTo(r, r * 0.85);
      for (let i = 0; i < 4; i++) {
        const xx = r - ((i + 0.5) * r) / 2;
        c.quadraticCurveTo(xx + r * 0.12, r * (0.6 + 0.25 * Math.sin(TT * 8 + i)), xx - r * 0.25, r * 0.85);
      }
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
      circ(c, -r * 0.35, -r * 0.2, r * 0.17, '#2A1B3D');
      circ(c, r * 0.35, -r * 0.2, r * 0.17, '#2A1B3D');
      c.fillStyle = '#2A1B3D';
      c.beginPath();
      c.ellipse(0, r * 0.25, r * 0.16, r * 0.22 * (0.6 + 0.4 * Math.abs(Math.sin(TT * 3))), 0, 0, 7);
      c.fill();
    } else if (m.k === 'rock') {
      c.rotate(TT * (m.spin || 1.2));
      c.fillStyle = '#8E8478';
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2,
          rr = r * (0.82 + 0.18 * Math.sin(i * 2.3 + m.r * 9));
        c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
      [
        [0.3, -0.2, 0.2],
        [-0.3, 0.25, 0.16],
        [-0.1, -0.4, 0.12],
      ].forEach(([a, b, q]) => circ(c, a * r, b * r, q * r, 'rgba(60,55,50,.6)'));
    } else if (m.k === 'ufo') {
      c.fillStyle = 'rgba(120,255,160,.18)';
      c.beginPath();
      c.arc(0, 0, r * 1.35, 0, 7);
      c.fill();
      c.fillStyle = '#B8C2D0';
      c.beginPath();
      c.ellipse(0, 0, r, r * 0.62, 0, 0, 7);
      c.fill();
      c.fillStyle = '#7FE3FF';
      c.beginPath();
      c.arc(0, -r * 0.1, r * 0.42, 0, 7);
      c.fill();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + TT * 2;
        circ(c, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.48, r * 0.09, i % 2 ? '#FFD23F' : '#FF4D6D');
      }
    } else if (m.k === 'cball') {
      c.rotate(TT * 4);
      const cols = ['#E8141B', '#FFD23F', '#2F6BD8', '#FFFFFF'];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = cols[i % 4];
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, r, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
        c.fill();
      }
      circ(c, 0, 0, r * 0.18, '#FFD23F');
    } else {
      circ(c, 0, 0, r, '#fff');
    }
    c.restore();
  }
  if (st.fx) {
    const e = (T - st.fx.t0) / 1000;
    if (e > 0.7) st.fx = null;
    else {
      const x = X(st.fx.at[0]),
        y = Y(st.fx.at[1]),
        col = th === 'space' ? '200,170,255' : th === 'halloween' ? '180,255,120' : '255,255,255';
      for (let i = 0; i < 3; i++) {
        const u = Math.max(0, e - i * 0.08) / 0.6;
        if (u <= 0 || u > 1) continue;
        c.strokeStyle = `rgba(${col},${(1 - u) * 0.9})`;
        c.lineWidth = 0.04 * s;
        c.beginPath();
        c.ellipse(x, y, (0.1 + u * 0.5) * s, (0.07 + u * 0.35) * s, 0, 0, 7);
        c.stroke();
      }
    }
  }
}
const MGC = { layers: new Map(), ui: new Map(), uiKey: '' };
function mgCache(m, key, make, max) {
  let v = m.get(key);
  if (v) return v;
  v = make();
  m.set(key, v);
  if (m.size > (max || 6)) m.delete(m.keys().next().value);
  return v;
}
/*
 * the course image: green, slopes, seams, walls and their shadows, fixed obstacles, bumpers, the cup.
 * Built once per hole and pixel density.
 */
function mgLayer(h, ppt, th) {
  th = MGTH[th] ? th : 'classic';
  const T = MGTH[th];
  return mgCache(
    MGC.layers,
    h.id + ':' + ppt + ':' + th,
    () => {
      const Q = mgGeo(h),
        M = 0.6,
        W = Q.cols + 2 * M,
        H = Q.rows + 2 * M,
        cv = document.createElement('canvas');
      cv.width = Math.ceil(W * ppt);
      cv.height = Math.ceil(H * ppt);
      const c = cv.getContext('2d');
      if (!c) return { cv, M };
      c.scale(ppt, ppt);
      c.translate(M, M);
      const course = x => {
        x.beginPath();
        Q.polys.forEach(o => {
          x.moveTo(o.p[0][0], o.p[0][1]);
          for (let i = 1; i < o.p.length; i++) x.lineTo(o.p[i][0], o.p[i][1]);
          x.closePath();
        });
      };
      /* walls = the outline stroked 0.2 wide, minus the course: a 0.1 band on the floor side */
      const wv = document.createElement('canvas');
      wv.width = cv.width;
      wv.height = cv.height;
      const w = wv.getContext('2d');
      w.scale(ppt, ppt);
      w.translate(M, M);
      w.lineJoin = 'miter';
      w.miterLimit = 2.2;
      w.lineWidth = MG.WALL * 2;
      w.strokeStyle = '#fff';
      Q.loops.forEach(L => {
        w.beginPath();
        L.forEach((p, i) => (i ? w.lineTo(p[0], p[1]) : w.moveTo(p[0], p[1])));
        w.closePath();
        w.stroke();
      });
      w.globalCompositeOperation = 'destination-out';
      course(w);
      w.fill();
      w.globalCompositeOperation = 'source-over';
      const tint = (src, col) => {
        const t = document.createElement('canvas');
        t.width = src.width;
        t.height = src.height;
        const x = t.getContext('2d');
        x.drawImage(src, 0, 0);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = col;
        x.fillRect(0, 0, t.width, t.height);
        return t;
      };
      c.fillStyle = T.turf || MG.GREEN;
      course(c);
      c.fill();
      if (T.turfTex) {
        c.save();
        course(c);
        c.clip();
        T.turfTex(c, Q, mgRand(h.id.charCodeAt(0) * 7 + h.id.charCodeAt(1)));
        c.restore();
      }
      /* slopes: darker toward the arrow; slopes falling north are lit (light green) */
      Q.polys.forEach(o => {
        const d = MGDIR[o.ch];
        if (!d) return;
        const x0 = o.c + 0.5 - d[0] * 0.5,
          y0 = o.r + 0.5 - d[1] * 0.5,
          x1 = o.c + 0.5 + d[0] * 0.5,
          y1 = o.r + 0.5 + d[1] * 0.5,
          g = c.createLinearGradient(x0, y0, x1, y1);
        if (T.turf) {
          if (o.ch === 'u' || o.ch === 'l') {
            g.addColorStop(0, mgShade(T.turf, 1.25));
            g.addColorStop(1, mgShade(T.turf, 1.17));
          } else {
            g.addColorStop(0, mgShade(T.turf, 0.76));
            g.addColorStop(0.85, mgShade(T.turf, 0.62));
            g.addColorStop(1, mgShade(T.turf, 0.65));
          }
        } else if (o.ch === 'u' || o.ch === 'l') {
          g.addColorStop(0, 'rgb(1,182,47)');
          g.addColorStop(1, 'rgb(1,170,43)');
        } else {
          g.addColorStop(0, 'rgb(3,112,29)');
          g.addColorStop(0.85, 'rgb(0,92,18)');
          g.addColorStop(1, 'rgb(0,96,20)');
        }
        c.fillStyle = g;
        c.fillRect(o.c, o.r, 1, 1);
        c.save();
        c.translate(o.c + 0.5, o.r + 0.5);
        c.rotate(Math.atan2(d[1], d[0]));
        c.fillStyle = T.turf
          ? 'rgba(0,0,0,.3)'
          : o.ch === 'u' || o.ch === 'l'
            ? 'rgba(0,105,25,.55)'
            : 'rgba(0,55,8,.55)';
        c.beginPath();
        c.moveTo(0.065, 0);
        c.lineTo(-0.045, -0.06);
        c.lineTo(-0.045, 0.06);
        c.closePath();
        c.fill();
        c.restore();
      });
      /* tile seams, faint */
      c.save();
      course(c);
      c.clip();
      c.strokeStyle = T.seam || 'rgba(255,255,255,.07)';
      c.lineWidth = 0.012;
      c.beginPath();
      for (let x = 1; x < Q.cols; x++) {
        c.moveTo(x, 0);
        c.lineTo(x, Q.rows);
      }
      for (let y = 1; y < Q.rows; y++) {
        c.moveTo(0, y);
        c.lineTo(Q.cols, y);
      }
      c.stroke();
      c.restore();
      /* hazards and streams */
      {
        const R = mgRand(h.id.length * 31 + 7);
        Q.polys.forEach(o => {
          if (!'xWUDLR'.includes(o.ch)) return;
          const x = o.c,
            y = o.r;
          if ('UDLRW'.includes(o.ch) || (o.ch === 'x' && (th === 'jungle' || th === 'classic'))) {
            c.fillStyle = '#2285A0';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            c.strokeStyle = 'rgba(255,255,255,.22)';
            c.lineWidth = 0.02;
            for (let i = 0; i < 3; i++) {
              c.beginPath();
              const cx = x + 0.2 + R() * 0.6,
                cy = y + 0.2 + R() * 0.6;
              c.arc(cx, cy, 0.1 + R() * 0.08, Math.PI * 1.1, Math.PI * 1.9);
              c.stroke();
            }
          } else if (th === 'halloween') {
            c.fillStyle = '#2E6B12';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            for (let i = 0; i < 5; i++) {
              const r = 0.04 + R() * 0.07;
              c.fillStyle = 'rgba(170,255,90,.35)';
              c.beginPath();
              c.arc(x + 0.1 + R() * 0.8, y + 0.1 + R() * 0.8, r, 0, 7);
              c.fill();
              c.strokeStyle = 'rgba(220,255,160,.5)';
              c.lineWidth = 0.012;
              c.stroke();
            }
          } else if (th === 'space') {
            c.fillStyle = '#03040B';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            for (let i = 0; i < 6; i++) {
              c.fillStyle = `rgba(255,255,255,${0.4 + R() * 0.5})`;
              c.beginPath();
              c.arc(x + R(), y + R(), 0.008 + R() * 0.014, 0, 7);
              c.fill();
            }
          } else {
            c.fillStyle = '#2A090D';
            c.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            c.strokeStyle = 'rgba(255,220,180,.22)';
            c.lineWidth = 0.02;
            for (let i = 1; i < 5; i++) {
              c.beginPath();
              c.moveTo(x + i * 0.2, y);
              c.lineTo(x + i * 0.2, y + 1);
              c.moveTo(x, y + i * 0.2);
              c.lineTo(x + 1, y + i * 0.2);
              c.stroke();
            }
          }
          /* soft edge where turf meets the hazard */
        });
        /* one soft rim around each pool (not around every tile) */
        const isH = (cc, rr) => Q.polys.some(p => p.c === cc && p.r === rr && 'xWUDLR'.includes(p.ch));
        c.strokeStyle = 'rgba(0,0,0,.28)';
        c.lineWidth = 0.05;
        c.lineCap = 'round';
        c.beginPath();
        Q.polys.forEach(o => {
          if (!'xWUDLR'.includes(o.ch)) return;
          const x = o.c,
            y = o.r;
          if (!isH(x, y - 1)) {
            c.moveTo(x, y + 0.025);
            c.lineTo(x + 1, y + 0.025);
          }
          if (!isH(x, y + 1)) {
            c.moveTo(x, y + 0.975);
            c.lineTo(x + 1, y + 0.975);
          }
          if (!isH(x - 1, y)) {
            c.moveTo(x + 0.025, y);
            c.lineTo(x + 0.025, y + 1);
          }
          if (!isH(x + 1, y)) {
            c.moveTo(x + 0.975, y);
            c.lineTo(x + 0.975, y + 1);
          }
        });
        c.stroke();
      }
      /* wall shadows fall down (light from the top), then the white walls */
      c.save();
      c.setTransform(1, 0, 0, 1, 0, Math.round((0.03 + (T.depth || 0) * 0.8) * ppt));
      c.globalAlpha = T.shadow || 0.22;
      c.drawImage(tint(wv, '#000'), 0, 0);
      c.restore();
      if (T.depth) {
        const sd = tint(wv, T.side || '#bbb');
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        for (let k = Math.max(1, Math.round(T.depth * ppt)); k > 0; k--) c.drawImage(sd, 0, k);
        c.restore();
      }
      let wc = wv;
      if (T.wall || T.wallStripes) {
        wc = tint(wv, T.wall || '#fff');
        const x = wc.getContext('2d');
        x.save();
        x.scale(ppt, ppt);
        x.translate(M, M);
        x.globalCompositeOperation = 'source-atop';
        if (T.wallStripes) {
          x.fillStyle = T.wallStripes[0];
          for (let d = -Q.rows - 2; d < Q.cols + Q.rows + 2; d += 0.36) {
            x.beginPath();
            x.moveTo(d, -1);
            x.lineTo(d + 0.18, -1);
            x.lineTo(d + 0.18 - Q.rows - 2, Q.rows + 1);
            x.lineTo(d - Q.rows - 2, Q.rows + 1);
            x.closePath();
            x.fill();
          }
        }
        if (T.wallTex) T.wallTex(x, Q);
        x.restore();
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(wc, 0, 0);
      c.restore();
      /* fixed obstacles: soft shadow, then white */
      const obPath = (x, o) => {
        x.beginPath();
        x.moveTo(o.P[0][0], o.P[0][1]);
        for (let i = 1; i < o.P.length; i++) x.lineTo(o.P[i][0], o.P[i][1]);
        x.closePath();
      };
      for (const pass of T.depth ? [0, 2, 1] : [0, 1]) {
        c.save();
        if (!pass) {
          c.translate(0.015, 0.035 + (T.depth || 0) * 0.8);
          c.fillStyle = c.strokeStyle = 'rgba(0,0,0,.2)';
        } else if (pass === 2) {
          c.translate(0, T.depth);
          c.fillStyle = c.strokeStyle = T.side;
        } else {
          c.fillStyle = c.strokeStyle = T.wall || '#fff';
        }
        if (pass && T.poly) {
          Q.ob.forEach(o => {
            c.save();
            if (o.t === 'poly') T.poly(c, o);
            else T.stick(c, o.P[0], o.P[1]);
            c.restore();
          });
          Q.circs.forEach(o => {
            c.save();
            T.circ(c, o);
            c.restore();
          });
          c.restore();
          continue;
        }
        Q.ob.forEach(o => {
          if (o.t === 'poly') {
            obPath(c, o);
            c.fill();
          } else {
            c.lineCap = 'round';
            c.lineWidth = MG.STK * 2;
            c.beginPath();
            c.moveTo(o.P[0][0], o.P[0][1]);
            c.lineTo(o.P[1][0], o.P[1][1]);
            c.stroke();
          }
        });
        Q.circs.forEach(o => {
          c.beginPath();
          c.arc(o.x, o.y, o.r, 0, 7);
          c.fill();
        });
        c.restore();
      }
      /* yellow bumpers with the scatter mark */
      Q.bumps.forEach(o => {
        circ(c, o.x + 0.015, o.y + 0.035, o.r, 'rgba(0,0,0,.22)');
        if (T.bump) {
          c.save();
          T.bump(c, o);
          c.restore();
          return;
        }
        const g = c.createRadialGradient(o.x - 0.06, o.y - 0.07, 0.02, o.x, o.y, o.r);
        g.addColorStop(0, '#FFD54A');
        g.addColorStop(1, '#E9AE0C');
        circ(c, o.x, o.y, o.r, null);
        c.fillStyle = g;
        c.fill();
        c.save();
        c.translate(o.x, o.y);
        c.fillStyle = c.strokeStyle = '#7A5A10';
        c.lineWidth = 0.022;
        c.lineCap = 'round';
        circ(c, 0, 0, 0.028, '#7A5A10');
        for (let i = 0; i < 6; i++) {
          c.save();
          c.rotate((i * Math.PI) / 3 - Math.PI / 2);
          c.beginPath();
          c.moveTo(0, -0.07);
          c.lineTo(0, -0.15);
          c.stroke();
          c.beginPath();
          c.moveTo(0, -0.19);
          c.lineTo(-0.045, -0.135);
          c.lineTo(0.045, -0.135);
          c.closePath();
          c.fill();
          c.restore();
        }
        c.restore();
      });
      /* the cup */
      {
        const [x, y] = h.cup;
        if (T.cupRim) {
          circ(c, x, y, MG.CUP * 1.45, 'rgba(255,255,255,.9)');
          circ(c, x, y + 0.012, MG.CUP * 1.08, '#2a2a2e');
        }
        circ(c, x, y, MG.CUP, '#0B0B0C');
        const g = c.createRadialGradient(x + 0.02, y + 0.025, 0, x, y, MG.CUP);
        g.addColorStop(0, 'rgba(70,70,74,.55)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, MG.CUP, 0, 7);
        c.fill();
      }
      return { cv, M };
    },
    4,
  );
}
function mgUi(key, w, h, paint) {
  const k = MGC.uiKey + '|' + key;
  let L = MGC.ui.get(k);
  if (L) return L;
  const s = MGC.s || 8,
    cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(w * s));
  cv.height = Math.max(1, Math.ceil(h * s));
  const c = cv.getContext('2d');
  if (c) {
    c.scale(s, s);
    paint(c);
  }
  L = { cv, w, h };
  MGC.ui.set(k, L);
  if (MGC.ui.size > 40) MGC.ui.delete(MGC.ui.keys().next().value);
  return L;
}
const mgFont = (px, w) =>
  `${Math.min(700, w || 700)} ${px}px ${'Fredoka,'}-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Helvetica Neue",Arial,sans-serif`;
function mgHud(c, g, st, glow) {
  const pl = [me, other(me)];
  if (glow) {
    const x = glow === me ? 7.92 : 92.6,
      y = 10.2,
      gg = c.createRadialGradient(x, y, 5, x, y, 10.5);
    gg.addColorStop(0, 'rgba(255,229,0,.95)');
    gg.addColorStop(0.45, 'rgba(255,212,0,.55)');
    gg.addColorStop(1, 'rgba(255,212,0,0)');
    c.fillStyle = gg;
    c.beginPath();
    c.arc(x, y, 10.5, 0, 7);
    c.fill();
  }
  pl.forEach((p, i) => {
    const x = i ? 92.6 : 7.92,
      y = 10.2,
      r = 5.5,
      L = mgUi(
        'av|' + p + '|' + (i ? '' : 'You') + '|' + (CH.img(p).complete ? 1 : 0) + JSON.stringify(CH.get(p)).length,
        16,
        22,
        cx => {
          const X = 8,
            Y = 7;
          const ag = cx.createRadialGradient(X - 2, Y - 2.2, 1, X, Y, r);
          ag.addColorStop(0, '#fff');
          ag.addColorStop(1, PCOL[p]);
          cx.fillStyle = ag;
          cx.beginPath();
          cx.arc(X, Y, r, 0, 7);
          cx.fill();
          if (!CH.drawHead(cx, p, X, Y, r)) {
            cx.save();
            cx.beginPath();
            cx.arc(X, Y, r, 0, 7);
            cx.clip();
            cx.fillStyle = 'rgba(20,20,31,.82)';
            cx.beginPath();
            cx.arc(X, Y - 1.2, 2.3, 0, 7);
            cx.fill();
            cx.beginPath();
            cx.ellipse(X, Y + 5.4, 4.4, 3.8, 0, 0, 7);
            cx.fill();
            cx.restore();
          }
          if (!i) {
            cx.font = mgFont(3.9);
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.lineJoin = 'round';
            cx.lineWidth = 0.75;
            cx.strokeStyle = 'rgba(30,52,18,.92)';
            cx.strokeText('You', X + 0.05, 15);
            cx.fillStyle = '#C2D9A6';
            cx.fillText('You', X + 0.05, 15);
          }
        },
      );
    c.drawImage(L.cv, x - 8, y - 7, 16, 22);
    const n = st.dispTot ? st.dispTot[p] : mgTot(g, p),
      bx = i ? 78.5 : 21.5,
      B = mgUi('bd|' + i + '|' + n, 11, 11, cx => {
        const X = 5.5,
          Y = 5.5,
          R = 4.5;
        cx.fillStyle = 'rgba(0,0,0,.28)';
        cx.beginPath();
        cx.arc(X + 0.15, Y + 0.45, R, 0, 7);
        cx.fill();
        const gg = cx.createRadialGradient(X - 1.4, Y - 1.6, 0.4, X, Y, R);
        if (i) {
          gg.addColorStop(0, '#6A6A6E');
          gg.addColorStop(1, '#2C2C30');
        } else {
          gg.addColorStop(0, '#FFFFFF');
          gg.addColorStop(0.75, '#F1F1F3');
          gg.addColorStop(1, '#C9CACF');
        }
        cx.fillStyle = gg;
        cx.beginPath();
        cx.arc(X, Y, R, 0, 7);
        cx.fill();
        const ink = i ? '#FFFFFF' : '#111114';
        cx.strokeStyle = ink;
        cx.fillStyle = ink;
        cx.lineCap = 'round';
        cx.lineWidth = 0.62;
        cx.beginPath();
        cx.moveTo(X - 2.5, Y - 2.6);
        cx.lineTo(X - 0.5, Y + 1.6);
        cx.stroke();
        cx.beginPath();
        cx.moveTo(X - 0.9, Y + 1.25);
        cx.quadraticCurveTo(X + 0.2, Y + 2.5, X + 1.0, Y + 1.7);
        cx.lineTo(X + 0.6, Y + 1.15);
        cx.closePath();
        cx.fill();
        circ(cx, X - 1.8, Y + 2.35, 0.62, i ? '#FFFFFF' : '#FFFFFF');
        cx.lineWidth = 0.22;
        cx.strokeStyle = ink;
        cx.beginPath();
        cx.arc(X - 1.8, Y + 2.35, 0.62, 0, 7);
        cx.stroke();
        cx.fillStyle = ink;
        cx.font = mgFont(String(n).length > 1 ? 2.7 : 3.1);
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(String(n), X + 1.55, Y - 1.05);
      });
    c.drawImage(B.cv, bx - 5.5, y - 5.5, 11, 11);
  });
}
function mgBtn(c, x, y, kind) {
  const L = mgUi('btn|' + kind, 11, 11, cx => {
    const X = 5.5,
      Y = 5.5;
    cx.fillStyle = 'rgba(72,76,78,.86)';
    cx.beginPath();
    cx.arc(X, Y, 4.75, 0, 7);
    cx.fill();
    cx.strokeStyle = '#fff';
    cx.fillStyle = '#fff';
    cx.lineCap = 'round';
    cx.lineJoin = 'round';
    if (kind === 'exp') {
      cx.lineWidth = 0.42;
      rrect(cx, X - 1.75, Y - 1.3, 3.5, 2.6, 0.35);
      cx.stroke();
      cx.lineWidth = 0.55;
      const q = 2.75;
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(([sx, sy]) => {
        cx.beginPath();
        cx.moveTo(X + sx * q, Y + sy * (q - 1.1));
        cx.lineTo(X + sx * q, Y + sy * q);
        cx.lineTo(X + sx * (q - 1.1), Y + sy * q);
        cx.stroke();
      });
    } else {
      cx.lineWidth = 0.6;
      [-1.3, 0, 1.3].forEach(d => {
        cx.beginPath();
        cx.moveTo(X - 2.1, Y + d);
        cx.lineTo(X + 2.1, Y + d);
        cx.stroke();
      });
    }
  });
  c.drawImage(L.cv, x - 5.5, y - 5.5, 11, 11);
}
function mgBox(txt) {
  return mgUi('box|' + txt, 68.6, 10.4, c => {
    rrect(c, 0, 0, 68.6, 10.4, 1.3);
    c.fillStyle = 'rgba(0,0,0,.66)';
    c.fill();
    let f = 3.7;
    c.font = mgFont(f);
    const w = c.measureText(txt).width;
    if (w > 0) {
      f *= 50.8 / w;
      c.font = mgFont(f);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFFFFF';
    c.fillText(txt, 34.3, 5.3);
  });
}
function mgSentBox() {
  return mgUi('sent', 27.4, 10.3, c => {
    rrect(c, 0, 0, 27.4, 10.3, 1.3);
    c.fillStyle = 'rgba(0,0,0,.95)';
    c.fill();
    let f = 3.7;
    c.font = mgFont(f);
    const w = c.measureText('Sent').width;
    if (w > 0) {
      f *= 9.6 / w;
      c.font = mgFont(f);
    }
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText('Sent', 6.4, 5.25);
  });
}
function mgResBox(txt, bg, fg) {
  return mgUi('res|' + txt, 43.4, 10.4, c => {
    rrect(c, 0, 0, 43.4, 10.4, 1.3);
    c.fillStyle = bg;
    c.fill();
    let f = 3.6;
    c.font = mgFont(f);
    const m = c.measureText('You lost!').width;
    if (m > 0) {
      f *= 20.3 / m;
      c.font = mgFont(f);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = fg;
    c.fillText(txt, 21.7, 5.4);
  });
}
function mgPrompt() {
  return mgUi('prompt', 44, 6, c => {
    c.font = mgFont(3.45);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = 0.62;
    c.strokeStyle = 'rgba(55,58,60,.78)';
    c.strokeText('Pull back and release.', 22, 3.2);
    c.fillStyle = '#fff';
    c.fillText('Pull back and release.', 22, 3.2);
  });
}
function mgIntroArt(i, n) {
  return mgUi('intro|' + i + '/' + n, 40, 16, c => {
    const X = 6.2,
      Y = 11.6;
    c.fillStyle = '#6CA82E';
    c.beginPath();
    c.ellipse(X, Y, 5.8, 2.05, 0, 0, 7);
    c.fill();
    c.fillStyle = '#4E8C1E';
    c.beginPath();
    c.ellipse(X, Y + 0.35, 5.8, 1.7, 0, 0, Math.PI);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.ellipse(X, Y - 0.15, 1.1, 0.5, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#111';
    c.lineWidth = 0.55;
    c.beginPath();
    c.moveTo(X, Y - 0.2);
    c.lineTo(X, Y - 10.1);
    c.stroke();
    c.fillStyle = '#E8141B';
    c.beginPath();
    c.moveTo(X + 0.2, Y - 10.1);
    c.lineTo(X + 4.6, Y - 8.8);
    c.lineTo(X + 0.2, Y - 7.5);
    c.closePath();
    c.fill();
    let f = 5;
    c.font = mgFont(f);
    const w = c.measureText(`Hole ${i}/${n}`).width;
    if (w > 0) {
      f *= 20.7 / w;
      c.font = mgFont(f);
    }
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#111114';
    c.fillText(`Hole ${i}/${n}`, 14.5, 7.9);
  });
}
function mgSkipBtn() {
  return mgUi('skip', 13, 13, c => {
    const X = 6.5,
      Y = 6.5;
    c.fillStyle = '#000';
    c.beginPath();
    c.arc(X, Y, 6, 0, 7);
    c.fill();
    const icon = x => {
      x.beginPath();
      x.moveTo(X - 2.1, Y - 2.26);
      x.lineTo(X + 0.15, Y);
      x.lineTo(X - 2.1, Y + 2.26);
      x.closePath();
      x.fill();
      x.stroke();
      rrect(x, X + 0.8, Y - 2.26, 1.24, 4.52, 0.25);
      x.fill();
    };
    c.lineJoin = 'round';
    c.lineWidth = 0.35;
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = c.strokeStyle = '#000';
    icon(c);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = c.strokeStyle = '#fff';
    icon(c);
  });
}
/* camera: s = screen units per tile; (cx,cy) = world point drawn at (50, yc) */
function mgOver(Q, H) {
  return Math.min(MG.SMAXO, 93 / (Q.cols + 0.2), (0.6 * H) / (Q.rows + 0.2));
}
function mgCamTarget(st, Q, H) {
  const m = st.cam.mode;
  if (m === 'over') return { s: mgOver(Q, H), cx: Q.cols / 2, cy: Q.rows / 2, yc: 0.47 * H };
  const p = st.camBall || st.pos || [Q.cols / 2, Q.rows / 2];
  if (m === 'start') return { s: MG.SSTART, cx: p[0], cy: p[1], yc: 0.65 * H };
  /* rolling: x on the ball; y halfway between the ball and the middle of the course, at half height */
  return { s: MG.SCLOSE, cx: p[0], cy: (p[1] + Q.rows / 2) / 2, yc: 0.5 * H };
}
/* the canvas spec */
const MGCV = {
  W: 100,
  H: 186,
  init(cv, g) {
    cv.stMe = me;
    const st = (cv.st = {
      cam: { mode: 'over', s: 12, cx: 0, cy: 0, yc: 90, snap: true },
      queue: [],
      hole: g.hole || 0,
      pos: null,
      camBall: null,
      sim: null,
      simBy: null,
      aim: null,
      ptr: null,
      intro: null,
      ring: false,
      sink: null,
      sent: null,
      wait: false,
      dim: 0,
      dimTo: 0,
      dispTot: null,
      flag: 1,
      res: null,
      busy: false,
      mills: null,
      keep: null,
      t: 0,
      expand: false,
      jr: null,
      jrLast: null,
      planO: 0,
    });
    this.plan(cv, g, true);
    if (!cv.mgPtr) {
      cv.mgPtr = true;
      this.bind(cv);
    }
  },
  /*
   * decide what this phone shows: a finished hole you have not watched (card + both balls), then your
   * next hole, else waiting / the result
   */
  plan(cv, g, first) {
    const st = cv.st;
    st.queue = [];
    const o = other(me),
      N = mgN(g),
      D = mgDone(g, me),
      O = mgDone(g, o),
      J = Math.min(D, O),
      sj = mgSeenJ(g);
    st.planO = O;
    if (g.status === 'active' && D >= N && O >= N) {
      const a = mgTot(g, 'p1'),
        b = mgTot(g, 'p2');
      upd(g, { status: 'done', winner: a === b ? 'tie' : a < b ? 'p1' : 'p2' });
    }
    const done = g.status === 'done' || (D >= N && O >= N);
    st.dispTot = mgDisp(g);
    for (let j = sj + 1; j < J; j++) st.queue.push({ k: 'intro', hole: j }, { k: 'jrep', hole: j });
    const unseen = st.queue.length > 0;
    if (done) st.queue.push({ k: 'result' });
    else if (mgCan(g, me)) st.queue.push({ k: 'intro', hole: D, play: true }, { k: 'play' });
    else st.queue.push({ k: 'wait' });
    if (first && !unseen && D > 0 && !(mgCan(g, me) && !done)) {
      /* waiting or finished: the hole you just played, ball in the cup */ const h = Math.min(D, N) - 1;
      st.hole = h;
      st.pos = mgHole(g.holes[h]).cup.slice();
      st.sunkMe = true;
      st.flag = 0;
      st.cam.mode = 'over';
    }
    st.ph = null;
    this.next(cv, g);
  },
  next(cv, g) {
    const st = cv.st,
      it = st.queue.shift();
    st.ph = it || null;
    if (!it) return;
    const T = performance.now();
    if (it.k === 'intro') {
      st.prebuild = it.hole;
      st.hole = it.hole;
      st.intro = { t0: T, play: !!it.play };
      st.pos = null;
      st.sunkMe = false;
      st.flag = 1;
      st.dim = 0;
      st.dimTo = 0;
      st.mills = mgMills(g, it.hole);
      st.res = null;
      st.jrLast = null;
    } else if (it.k === 'jrep') {
      const j = it.hole,
        hid = g.holes[j],
        tee = mgHole(hid).tee;
      st.hole = j;
      st.pos = null;
      st.sim = null;
      st.sunkMe = false;
      st.flag = 1;
      st.mills = null;
      st.dimTo = 0;
      st.dispTot = { [me]: mgSum(g, me, j), [other(me)]: mgSum(g, other(me), j) };
      st.jr = {
        hole: j,
        hid,
        t0: T,
        L: [me, other(me)].map(p => {
          const pl = mgLog(g, p, j);
          return { p, pl, i: 0, tn: T, pos: tee.slice(), sim: null, done: !pl, gone: !pl, cup: false };
        }),
      };
      st.camBall = tee.slice();
      st.cam.mode = 'start';
    } else if (it.k === 'play') {
      st.jr = null;
      st.jrLast = null;
      st.dimTo = 0;
      const D = mgDone(g, me),
        run = mgRun(g, me);
      st.hole = D;
      st.pos = run ? run.pos.slice() : mgHole(g.holes[D]).tee.slice();
      st.camBall = st.pos;
      st.mills = mgMills(g, D);
      st.ring = !run || !run.n;
      st.ring0 = T;
      st.cam.mode = st.ring ? 'start' : 'over';
      st.flag = 1;
      st.sunkMe = false;
    } else if (it.k === 'wait') {
      st.wait = true;
      st.dimTo = 0;
    } else if (it.k === 'result') {
      st.res = { t0: T };
    }
  },
  /* end the joint replay (skip button or both balls finished) */
  jrEnd(cv, g) {
    const st = cv.st,
      jr = st.jr;
    if (!jr) return;
    mgSeenJSet(g, jr.hole);
    jr.L.forEach(L => {
      if (L.sim) {
        L.sim = null;
      }
      const sh = (L.pl && L.pl.shots) || [];
      if ((L.pl && L.i < sh.length) || !L.done) {
        L.cup = !!(L.pl && !L.pl.pick);
        L.gone = !!(L.pl && L.pl.pick) || !L.pl;
        L.done = true;
      }
    });
    st.flag = jr.L.some(L => L.cup) ? 0 : st.flag;
    st.jrLast = jr;
    st.jr = null;
    st.dispTot = mgDisp(g);
    this.next(cv, g);
  },
  bind(cv) {
    const el = cv.canvas;
    el.style.touchAction = 'none';
    const toU = e => {
      const r = cv.st.rect;
      return { x: (e.clientX - r.l) / r.s, y: (e.clientY - r.t) / r.s };
    };
    el.addEventListener(
      'pointerdown',
      e => {
        const st = cv.st,
          g = cur();
        if (!st || st.ptr != null || !g) return;
        e.preventDefault();
        const r = el.getBoundingClientRect();
        st.rect = { l: r.left, t: r.top, s: cv.s };
        const p = toU(e),
          H = MGCV.H;
        if (Math.hypot(p.x - 92.9, p.y - (H - 9.3)) < 7) {
          st.expand = !st.expand;
          return;
        }
        if (Math.hypot(p.x - 7.1, p.y - (H - 9.3)) < 7) {
          G.golf.act('golf-menu', null, g);
          return;
        }
        if (st.jr && !st.intro && performance.now() - st.jr.t0 > 900 && Math.hypot(p.x - 50, p.y - (H - 36.9)) < 8) {
          MGCV.jrEnd(cv, g);
          return;
        }
        if (
          !st.ph ||
          st.ph.k !== 'play' ||
          st.sim ||
          st.sink ||
          st.sent != null ||
          !mgCan(g, me) ||
          st.hole !== mgDone(g, me)
        )
          return;
        st.ptr = e.pointerId;
        st.gest = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch (e) {
          report(e);
        }
        st.aim = { x0: p.x, y0: p.y, x: p.x, y: p.y };
        st.ring = false;
        st.expand = false;
        st.cam.mode = 'over';
      },
      { passive: false },
    );
    el.addEventListener(
      'pointermove',
      e => {
        const st = cv.st;
        if (!st || st.ptr !== e.pointerId || !st.aim) return;
        e.preventDefault();
        const p = toU(e);
        st.aim.x = p.x;
        st.aim.y = p.y;
      },
      { passive: false },
    );
    const end = e => {
      const st = cv.st;
      if (!st || st.ptr !== e.pointerId) return;
      st.ptr = null;
      const a = st.aim;
      st.aim = null;
      if (a) {
        if (e.type === 'pointerup') {
          const p = toU(e);
          a.x = p.x;
          a.y = p.y;
        }
        MGCV.shoot(cv, a, cur());
      }
      st.gest = false;
      if (ui.needRender) {
        ui.needRender = false;
        render();
      }
      if (st.refit) {
        st.refit = false;
        const g2 = cur();
        if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  },
  aimVec(cv, a) {
    const st = cv.st,
      Q = mgGeo(mgHole(cur().holes[st.hole]));
    let dx = a.x0 - a.x,
      dy = a.y0 - a.y,
      L = Math.hypot(dx, dy);
    if (L > MG.DRAGMAX) {
      dx *= MG.DRAGMAX / L;
      dy *= MG.DRAGMAX / L;
      L = MG.DRAGMAX;
    }
    const so = mgOver(Q, MGCV.H);
    return { dx: dx / so, dy: dy / so, L: L / so, Ls: L };
  },
  shoot(cv, a, g) {
    const st = cv.st;
    if (!g || !mgCan(g, me) || st.hole !== mgDone(g, me) || !st.ph || st.ph.k !== 'play' || st.sim) return;
    const v = this.aimVec(cv, a);
    if (v.Ls < 2.2) return;
    const sp = Math.min(MG.MAXV, MG.VK * v.L),
      ux = v.dx / v.L,
      uy = v.dy / v.L,
      vx = +(ux * sp).toFixed(4),
      vy = +(uy * sp).toFixed(4),
      from = [+st.pos[0].toFixed(4), +st.pos[1].toFixed(4)],
      ma = (st.mills || []).map(x => +(+x).toFixed(4));
    const id = shotId(),
      hole = st.hole,
      run = mgRun(g, me) || { n: 0, shots: [] },
      n = (run.n || 0) + 1,
      rk = 'r_' + me;
    const ph = +((st.wc || 0) % 1000).toFixed(3);
    st.sim = mgSim(g.holes[hole], from, vx, vy, ma, ph);
    st.simBy = me;
    st.cam.mode = 'follow';
    st.dispTot[me] += 1;
    st.busy = true;
    st.onDone = async s => {
      const pos = [+s.b.x.toFixed(4), +s.b.y.toFixed(4)],
        mills = s.mills.map(M => +(((M.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).toFixed(4)),
        shot = { id, from, vx, vy, ma, ph, v: 2 };
      const shots = [...(run.shots || []), shot],
        gg = cur() || g,
        o = other(me),
        N = mgN(gg);
      if (s.inCup || n >= MG.MAXN) {
        const mine = [...((gg.card || {})[me] || []), n],
          pl = { n, shots, pick: s.inCup ? 0 : 1 },
          D2 = hole + 1,
          O = mgDone(gg, o);
        const patch = {
          card: { [me]: mine },
          log: { [me]: { [hole]: pl } },
          [rk]: null,
          hole: Math.min(D2, O),
          turn: D2 <= O ? me : o,
        };
        if (gg.run && gg.run.by === me) patch.run = null;
        if (D2 >= N && O >= N) {
          const t = { card: { ...gg.card, [me]: mine } },
            x = mgTot(t, 'p1'),
            y = mgTot(t, 'p2');
          patch.status = 'done';
          patch.winner = x === y ? 'tie' : x < y ? 'p1' : 'p2';
        }
        st.endT = performance.now();
        if (s.inCup) st.sentPending = true;
        else {
          st.busy = false;
          st.sent = 0;
        }
        await upd(gg, rplc(gg, patch, [rk, 'run']));
      } else {
        await upd(gg, rplc(gg, { [rk]: { hole, n, pos, ma: mills, shots } }, [rk]));
        st.busy = false;
      }
    };
  },
  /* test hook: aim with a world vector (tiles) */
  fire(dx, dy) {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g) return false;
    const st = cv.st,
      Q = mgGeo(mgHole(g.holes[st.hole])),
      so = mgOver(Q, MGCV.H);
    if (!st.ph || st.ph.k !== 'play' || st.sim || st.sink || st.sent != null || st.intro) return false;
    st.ring = false;
    this.shoot(cv, { x0: 0, y0: 0, x: -dx * so, y: -dy * so }, g);
    return true;
  },
  dbg() {
    const cv = CV.cur;
    if (!cv) return null;
    const st = cv.st,
      g = cur();
    return {
      hid: g && g.holes && g.holes[st.hole],
      mills: st.mills,
      busy: G.golf.busy(),
      ph: st.ph && st.ph.k,
      pos: st.pos,
      hole: st.hole,
      sim: !!st.sim,
      sink: !!st.sink,
      sent: st.sent,
      intro: !!st.intro,
      rp: !!st.rp,
      jr: !!st.jr,
      res: !!st.res,
      queue: (st.queue || []).map(q => q.k),
      wait: st.wait,
      disp: st.dispTot,
      ball: st.sim ? st.sim.pos() : st.pos,
      cam: st.cam,
      dim: st.dim,
      H: MGCV.H,
      s: cv.s,
    };
  },
  apply(cv, g) {
    /* a store update while nothing is animating: keep in step */
  },
  sync(cv, g) {
    const st = cv.st;
    if (cv.stMe !== me && !st.sim && !st.sink && st.ptr == null) {
      this.init(cv, g);
      return;
    }
    if (st.sim || st.sink || st.intro || st.sent != null || st.jr || st.sentPending || st.queue.length) return;
    /* the other phone finished a hole (or the game) while you wait: replan */
    if (st.ph && (st.ph.k === 'wait' || st.ph.k === 'result')) {
      const O = mgDone(g, other(me));
      if (O !== st.planO || (st.ph.k === 'wait' && (mgCan(g, me) || g.status === 'done'))) {
        st.wait = false;
        this.plan(cv, g, false);
      }
    }
  },
  step(cv, dt) {
    const st = cv.st,
      g = cur();
    if (!g || g.type !== 'golf' || !g.gv) return;
    const T = performance.now(),
      Q = mgGeo(mgHole(g.holes[st.hole]));
    st.t += dt;
    {
      const Ls = st.jr && st.jr.L.find(L => L.sim);
      if (st.sim) st.wc = st.sim.t0 + st.sim.t;
      else if (Ls) st.wc = Ls.sim.t0 + Ls.sim.t;
      else st.wc = (st.wc || 0) + dt;
    }
    st.dim += (st.dimTo - st.dim) * Math.min(1, dt / 0.12);
    if (st.intro) {
      const e = (T - st.intro.t0) / 1000;
      if (e > MG.INTRO + MG.XFADE) {
        st.intro = null;
        this.next(cv, g);
      }
    }
    if (st.sim) {
      st.sim.step(dt);
      st.camBall = st.sim.pos();
      st.mills = st.sim.mills.map(M => M.a);
      if (st.sim.splash && !st.fx) {
        st.fx = { t0: T, at: st.sim.splash };
      }
      if (st.sim.done) {
        const s = st.sim;
        st.sim = null;
        st.pos = [s.b.x, s.b.y];
        st.camBall = st.pos;
        if (s.inCup) {
          st.sink = { t0: T, by: st.simBy };
          st.pos = Q && mgHole(g.holes[st.hole]).cup.slice();
          st.camBall = st.pos;
          try {
            navigator.vibrate && navigator.vibrate(25);
            gnFx('clunk');
            if (st.simBy === me) {
              gnImpact('light');
              gnConfetti(36);
            }
          } catch (e) {
            report(e);
          }
        } else st.cam.mode = st.rp ? 'follow' : 'over';
        const fn = st.onDone;
        st.onDone = null;
        if (fn) fn(s);
      }
    }
    if (st.sink) {
      const e = (T - st.sink.t0) / 1000;
      st.flag = Math.max(0, 1 - e / MG.SINKF);
      if (e > MG.SENTAT) {
        const by = st.sink.by;
        st.sink = null;
        st.sunkMe = by === me;
        if (st.rp) ((st.rp.t0 = T), (st.rp.after = true));
        else if (by === me) {
          st.busy = false;
          if (st.sentPending) {
            st.sentPending = false;
            st.sent = 0;
          }
        }
      }
    }
    /* SENT; if they have already played this hole, go straight on to the hole card and both balls */
    if (st.sent != null) {
      st.sent += dt;
      const gg = cur(),
        cont = gg && mgDone(gg, me) > st.hole && (gg.status === 'done' || mgDone(gg, other(me)) > st.hole);
      if (cont && st.sent > 0.8) {
        st.sent = null;
        st.wait = false;
        this.plan(cv, gg, false);
      } else if (!cont && st.sent > 1.45) {
        st.sent = null;
        st.wait = true;
        st.ph = { k: 'wait' };
      }
    }
    /* both balls replayed together, each player's strokes in order */
    if (st.jr && !st.intro) {
      const jr = st.jr;
      let all = true;
      for (const L of jr.L) {
        if (L.done) continue;
        all = false;
        if (L.sim) {
          L.sim.step(dt);
          if (L.sim.done) {
            const sm = L.sim;
            L.sim = null;
            if (sm.splash) st.fx = { t0: T, at: sm.splash };
            L.pos = [sm.b.x, sm.b.y];
            L.tn = T;
            if (sm.inCup) {
              L.cup = true;
              L.done = true;
              if (!jr.sunk) jr.sunk = T;
            }
          }
        } else {
          const sh = L.pl.shots || [];
          if (L.i < sh.length) {
            if ((T - L.tn) / 1000 > (L.i ? MG.GAP : 0.3)) {
              const x = sh[L.i++];
              L.pos = x.from.slice();
              L.sim = mgSim(jr.hid, x.from, x.vx, x.vy, x.ma, x.ph);
              st.dispTot[L.p] += 1;
              st.cam.mode = 'follow';
            }
          } else {
            if (L.pl.pick) {
              st.dispTot[L.p] += 1;
              L.gone = true;
            }
            L.done = true;
          }
        }
      }
      if (jr.sunk) st.flag = Math.max(0, 1 - (T - jr.sunk) / 1000 / MG.SINKF);
      const mv = jr.L.filter(L => L.sim).map(L => L.sim.pos()),
        pts = mv.length ? mv : jr.L.filter(L => !L.gone && !L.cup).map(L => L.pos);
      if (pts.length)
        st.camBall = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
      const Lm = jr.L.find(L => L.p === me && L.sim) || jr.L.find(L => L.sim);
      if (Lm) st.mills = Lm.sim.mills.map(M => M.a);
      if (all) {
        if (!jr.endT) jr.endT = T;
        if ((T - jr.endT) / 1000 > 0.6) this.jrEnd(cv, g);
      }
    }
    /* camera follows its target with a short lag (0.11 s) */
    {
      const H = MGCV.H,
        tg = mgCamTarget(st, Q, H),
        c = st.cam;
      if (st.expand && !st.aim && !st.sim)
        Object.assign(
          tg,
          c.mode === 'over'
            ? { s: MG.SCLOSE, cx: (st.pos || tg)[0] || tg.cx, cy: (st.pos || [0, tg.cy])[1], yc: 0.47 * H }
            : { s: mgOver(Q, H), cx: Q.cols / 2, cy: Q.rows / 2, yc: 0.47 * H },
        );
      if (c.snap) {
        c.s = tg.s;
        c.cx = tg.cx;
        c.cy = tg.cy;
        c.yc = tg.yc;
        c.snap = false;
      } else {
        const k = 1 - Math.exp(-dt / 0.11);
        c.s += (tg.s - c.s) * k;
        c.cx += (tg.cx - c.cx) * k;
        c.cy += (tg.cy - c.cy) * k;
        c.yc += (tg.yc - c.yc) * k;
      }
    }
  },
  draw(cv, c) {
    const st = cv.st,
      g = cur();
    if (!g || g.type !== 'golf' || !g.gv) return;
    const T = performance.now(),
      H = MGCV.H,
      h = mgHole(g.holes[st.hole]),
      Q = mgGeo(h),
      cam = st.cam,
      ps = cv.s * cv.dpr;
    MGC.s = ps;
    const uk = ps.toFixed(3);
    if (MGC.uiKey !== uk) {
      MGC.uiKey = uk;
      MGC.ui.clear();
    }
    /* floor: the hole's colour, a touch darker at the edges */
    const th = mgThOf(g),
      TT = MGTH[th],
      X = x => 50 + (x - cam.cx) * cam.s,
      Y = y => cam.yc + (y - cam.cy) * cam.s,
      s = cam.s;
    if (!mgFloorTheme(c, th, H, X, Y, s)) {
      const k = 'floor|' + h.id + '|' + H.toFixed(1),
        L = mgUi(k, 100, H, x => {
          const [r, gg, b] = h.floor,
            gr = x.createRadialGradient(50, H * 0.47, 10, 50, H * 0.47, Math.hypot(50, H * 0.55));
          gr.addColorStop(0, `rgb(${r + 2},${gg + 2},${b + 2})`);
          gr.addColorStop(1, `rgb(${r - 9},${gg - 11},${b - 12})`);
          x.fillStyle = gr;
          x.fillRect(0, 0, 100, H);
        });
      c.drawImage(L.cv, 0, 0, 100, H);
    }
    /* course image at the right density for the close camera */
    /* two course images: one at the close camera's density, one at the overview's; only the visible part is copied */
    {
      const hi = Math.min(220, Math.max(60, Math.round((MG.SCLOSE * ps) / 20) * 20)),
        so = mgOver(Q, H),
        lo = Math.max(40, Math.round((so * ps * 1.15) / 10) * 10),
        ppt = s <= so * 1.2 ? lo : hi,
        Ly = mgLayer(h, ppt, th);
      const x0 = X(-Ly.M),
        y0 = Y(-Ly.M),
        k = s / ppt,
        sx = Math.max(0, -x0 / k),
        sy = Math.max(0, -y0 / k),
        ex = Math.min(Ly.cv.width, (100 - x0) / k),
        ey = Math.min(Ly.cv.height, (H - y0) / k);
      if (ex > sx + 1 && ey > sy + 1)
        c.drawImage(Ly.cv, sx, sy, ex - sx, ey - sy, x0 + sx * k, y0 + sy * k, (ex - sx) * k, (ey - sy) * k);
    }
    mgDrawDyn(c, h, Q, st.wc || 0, X, Y, s, th, st, T);
    /* turnstiles */
    const mills = st.mills || Q.mills.map(m => m.a0);
    Q.mills.forEach((m, i) => {
      const a = mills[i] || 0,
        x = X(m.x),
        y = Y(m.y),
        TM = TT.mill,
        RB = ['#E8141B', '#FFD23F', '#2F6BD8', '#1FB35A'];
      for (const pass of [0, 1]) {
        c.save();
        c.translate(x + (pass ? 0 : 0.015 * s), y + (pass ? 0 : 0.035 * s));
        c.rotate(a);
        c.fillStyle = pass ? (TM && TM.arm) || '#fff' : 'rgba(0,0,0,.2)';
        for (let k = 0; k < 4; k++) {
          if (pass && TM && !TM.arm) c.fillStyle = RB[k];
          c.fillRect(MG.HUB * 0.6 * s, (-MG.ARMW / 2) * s, (MG.ARM - MG.HUB * 0.6) * s, MG.ARMW * s);
          c.rotate(Math.PI / 2);
        }
        c.fillStyle = pass ? (TM && TM.hub) || '#fff' : 'rgba(0,0,0,.2)';
        c.beginPath();
        c.arc(0, 0, MG.HUB * s, 0, 7);
        c.fill();
        c.restore();
      }
      circ(c, x, y, 0.057 * s, TM ? TM.mid : MG.GREEN);
    });
    /* balls: yours white, theirs grey */
    const ball = (x, y, p, a) => {
      const r = MG.R * s,
        grey = p !== me;
      c.save();
      if (a != null) c.globalAlpha = a;
      circ(c, x + 0.012 * s, y + 0.026 * s, r * 1.05, 'rgba(0,0,0,.26)');
      const gg = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      if (grey) {
        gg.addColorStop(0, '#B3B3B8');
        gg.addColorStop(0.75, '#8E8E94');
        gg.addColorStop(1, '#6E6E74');
      } else {
        gg.addColorStop(0, '#FFFFFF');
        gg.addColorStop(0.75, '#F2F2F4');
        gg.addColorStop(1, '#CDCED3');
      }
      c.fillStyle = gg;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.restore();
    };
    const sinking = st.sink;
    let bp = null,
      bby = null;
    if (st.sim) {
      bp = st.sim.pos();
      bby = st.simBy;
    } else if (st.pos) {
      bp = st.pos;
      bby = st.rp ? st.rp.pl.by : me;
    }
    /* the replay: both balls (or where they ended) */
    {
      const jr = st.jr || (st.jrLast && st.jrLast.hole === st.hole ? st.jrLast : null);
      if (jr && !(st.intro && !jr.done && st.jr)) {
        let cupBy = null;
        jr.L.forEach(L => {
          if (L.gone) return;
          if (L.cup) {
            if (!cupBy || L.p === me) cupBy = L.p;
            return;
          }
          const p = L.sim ? L.sim.pos() : L.pos;
          if (p) ball(X(p[0]), Y(p[1]), L.p);
        });
        if (cupBy) circ(c, X(h.cup[0]), Y(h.cup[1]), MG.R * 0.9 * s, cupBy === me ? '#E9E9EC' : '#8E8E94');
      }
    }
    if (bp && !st.jr && !(st.intro && !st.intro.play)) {
      const inCup = sinking || st.sunkMe || Math.hypot(bp[0] - h.cup[0], bp[1] - h.cup[1]) < 0.01;
      if (inCup) {
        circ(c, X(h.cup[0]), Y(h.cup[1]), MG.R * 0.9 * s, bby === me ? '#E9E9EC' : '#8E8E94');
      } else ball(X(bp[0]), Y(bp[1]), bby || me);
    }
    /* the flag: white pole, red pennant; it lifts out and fades when the ball drops */
    {
      const f = st.flag;
      if (f > 0.01) {
        const x = X(h.cup[0]),
          y = Y(h.cup[1]) - (1 - f) * 0.08 * s,
          pl = 0.46 * s;
        c.save();
        c.globalAlpha = f;
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(0,0,0,.25)';
        c.lineWidth = 0.03 * s;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y - pl);
        c.stroke();
        c.strokeStyle = '#FFFFFF';
        c.lineWidth = 0.022 * s;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y - pl);
        c.stroke();
        c.fillStyle = TT.flag || '#E8141B';
        c.beginPath();
        c.moveTo(x + 0.01 * s, y - pl);
        c.lineTo(x + 0.21 * s, y - pl + 0.055 * s);
        c.lineTo(x + 0.01 * s, y - pl + 0.11 * s);
        c.closePath();
        c.fill();
        c.restore();
      }
    }
    /* start ring around your ball until you touch */
    if (st.ring && st.pos && !st.intro && !st.jr) {
      const ph = Math.sin((((T - (st.ring0 || 0)) / 1000) * 2 * Math.PI) / 0.65 - Math.PI / 2);
      c.save();
      c.globalAlpha = 0.19 + 0.03 * ph;
      c.strokeStyle = '#fff';
      c.lineWidth = 0.025 * s;
      c.beginPath();
      c.arc(X(st.pos[0]), Y(st.pos[1]), (0.307 + 0.037 * ph) * s, 0, 7);
      c.stroke();
      c.restore();
    }
    /* aim: a dotted white line ahead of the ball, as long as your pull */
    if (st.aim && st.pos) {
      const v = this.aimVec(cv, st.aim);
      if (v.Ls > 1) {
        const bx = X(st.pos[0]),
          by = Y(st.pos[1]),
          ux = v.dx / v.L,
          uy = v.dy / v.L;
        c.fillStyle = '#FFFFFF';
        for (let k = 1; k <= 12; k++) {
          const d = ((v.L * k) / 12) * s;
          c.beginPath();
          c.arc(bx + ux * d, by + uy * d, 0.3, 0, 7);
          c.fill();
        }
      }
    }
    /* replay: the whole scene a little darker while you watch their hole */
    if (st.dim > 0.01) {
      c.fillStyle = `rgba(0,0,0,${(0.15 * st.dim).toFixed(3)})`;
      c.fillRect(0, 0, 100, H);
    }
    /* SENT, then the waiting box (both dim 15%) */
    const yW = 0.5 * H;
    if (st.sent != null) {
      const t = st.sent;
      c.fillStyle = `rgba(0,0,0,${0.15 * Math.min(1, t / 0.1)})`;
      c.fillRect(0, 0, 100, H);
      if (t < 1.3) {
        const L = mgSentBox(),
          k = Math.min(1, t / 0.15),
          sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
        c.save();
        c.translate(50, yW);
        c.scale(sc, sc);
        c.drawImage(L.cv, -13.7, -5.15, 27.4, 10.3);
        const cp = Math.max(0, Math.min(1, (t - 0.15) / 0.2));
        if (cp > 0) {
          c.beginPath();
          c.moveTo(3.9, 0.15);
          const p1 = [5.0, 1.25],
            p2 = [7.2, -1.3],
            l1 = Math.hypot(p1[0] - 3.9, p1[1] - 0.15),
            l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
            d = cp * (l1 + l2);
          if (d <= l1) c.lineTo(3.9 + ((p1[0] - 3.9) * d) / l1, 0.15 + ((p1[1] - 0.15) * d) / l1);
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
        rrect(c, 50 - w / 2, yW - hh / 2, w, hh, 1.3);
        c.fillStyle = `rgba(0,0,0,${0.95 - 0.29 * e})`;
        c.fill();
      }
    } else if (st.wait && g.status === 'active') {
      c.fillStyle = 'rgba(0,0,0,.15)';
      c.fillRect(0, 0, 100, H);
      const L = mgBox('Waiting for opponent..');
      c.drawImage(L.cv, 50 - L.w / 2, yW - L.h / 2, L.w, L.h);
    }
    /* result: dim, then the box; the winner's avatar glows */
    let glow = null;
    if (st.res && g.status === 'done') {
      const e = (T - st.res.t0) / 1000,
        a = Math.min(1, e / 0.5);
      if (g.winner !== 'tie') glow = g.winner;
      const win = g.winner === me,
        L =
          g.winner === 'tie'
            ? mgResBox('Tie!', '#010101', '#FFFFFF')
            : win
              ? mgResBox('You won!', '#FFD60A', '#111114')
              : mgResBox('You lost!', '#010101', '#F23654');
      if (win) {
        /* yellow glow along every edge: ~27% at the edge, 11% 13 units in, gone by 36 */ [
          [0, 0, 36, 0],
          [100, 0, 64, 0],
          [0, 0, 0, 36],
          [0, H, 0, H - 36],
        ].forEach(([x0, y0, x1, y1]) => {
          const vg = c.createLinearGradient(x0, y0, x1, y1);
          vg.addColorStop(0, `rgba(255,214,10,${(0.27 * a).toFixed(3)})`);
          vg.addColorStop(0.36, `rgba(255,214,10,${(0.11 * a).toFixed(3)})`);
          vg.addColorStop(1, 'rgba(255,214,10,0)');
          c.fillStyle = vg;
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
        c.translate(50, yW);
        c.scale(sc, sc);
        c.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        c.restore();
      }
    }
    {
      if (
        st.pos &&
        st.ph &&
        st.ph.k === 'play' &&
        !st.sim &&
        !st.sink &&
        !st.aim &&
        !st.intro &&
        !st.jr &&
        st.sent == null &&
        mgCan(g, me) &&
        g.status === 'active'
      ) {
        const bx = X(st.pos[0]),
          by = Y(st.pos[1]) - MG.R * s - 2.2 - Math.abs(Math.sin(T / 280)) * 1.8;
        c.save();
        c.fillStyle = PCOL[me] || '#E875A5';
        c.strokeStyle = '#fff';
        c.lineWidth = 0.6;
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(bx - 2.2, by - 3);
        c.lineTo(bx + 2.2, by - 3);
        c.lineTo(bx, by);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
      mgPlate(c, g, st);
    }
    mgHud(c, g, st, glow);
    /* bottom: the prompt when you can putt, the zoom button, the menu */
    if (st.jr && !st.intro) {
      const e = (T - st.jr.t0) / 1000;
      if (e > 0.9) {
        const L = mgSkipBtn();
        c.save();
        c.globalAlpha = 0.42 * Math.min(1, (e - 0.9) / 0.2);
        c.drawImage(L.cv, 50 - 6.5, H - 36.9 - 6.5, 13, 13);
        c.restore();
      }
    }
    if (
      st.ph &&
      st.ph.k === 'play' &&
      !st.sim &&
      !st.sink &&
      st.sent == null &&
      !st.aim &&
      !st.intro &&
      mgCan(g, me) &&
      g.status === 'active' &&
      !st.busy
    ) {
      const L = mgPrompt();
      c.drawImage(L.cv, 50 - 22, H - 8.8 - 3, 44, 6);
    }
    if (!st.intro) {
      mgBtn(c, 92.9, H - 9.3, 'exp');
      mgBtn(c, 7.1, H - 9.3, 'menu');
    }
    if (st.prebuild != null && st.intro && T - st.intro.t0 > 120) {
      const hh = mgHole(g.holes[st.prebuild]),
        QQ = mgGeo(hh);
      st.prebuild = null;
      mgLayer(hh, Math.min(220, Math.max(60, Math.round((MG.SCLOSE * ps) / 20) * 20)), mgThOf(g));
      mgLayer(hh, Math.max(40, Math.round((mgOver(QQ, H) * ps * 1.15) / 10) * 10), mgThOf(g));
    }
    /* hole card: white screen with the flag and "Hole n/N", then it fades into the course */
    if (st.intro) {
      const e = (T - st.intro.t0) / 1000,
        a = e < MG.INTRO ? 1 : Math.max(0, 1 - (e - MG.INTRO) / MG.XFADE);
      if (a > 0) {
        c.save();
        c.globalAlpha = a;
        c.fillStyle = '#FFFFFF';
        c.fillRect(0, 0, 100, H);
        const L = mgIntroArt(st.hole + 1, mgN(g));
        c.drawImage(L.cv, 34.8, 0.5 * H - 7.9, 40, 16);
        {
          const hn = mgHole(g.holes[st.hole]).name;
          if (hn) {
            c.font = mgFont(3.4, 700);
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = '#555';
            c.fillText(hn, 50, 0.5 * H + 12);
          }
        }
        c.restore();
      }
    }
  },
};
G.golf = {
  title: 'Mini Golf',
  blurb: 'Putt out each hole, fewest strokes wins.',
  modal() {
    const n = ui.opt.golfN || 5;
    return `<h2>Mini Golf</h2><div class="mgmodes">${[3, 5].map(k => `<button class="mgmode${n === k ? ' on' : ''}" data-act="golf-n" data-n="${k}"><svg viewBox="0 0 40 30" aria-hidden="true"><ellipse cx="20" cy="23" rx="13" ry="5" fill="#6CA82E"/><ellipse cx="20" cy="22.6" rx="2.8" ry="1.3" fill="#111"/><path d="M20 22.5V5" stroke="#111" stroke-width="1"/><path d="M20.4 5l7.5 2.7-7.5 2.7z" fill="#E8141B"/></svg><b>${k} Holes</b></button>`).join('')}</div><div class="mgths" role="group" aria-label="Theme">${[
      'classic',
      'halloween',
      'space',
      'jungle',
      'circus',
    ]
      .map(k => {
        const T = MGTH[k],
          on = (ui.opt.golfTh || 'classic') === k,
          sw = {
            classic: ['#AABCBE', '#029327', '#FFFFFF'],
            halloween: ['#2E1D45', '#2F7A2B', '#FF7A1A'],
            space: ['#0B0F26', '#4537A0', '#29D3FF'],
            jungle: ['#2A8E9C', '#3A8F2A', '#9B6B35'],
            circus: ['#C8202F', '#1F9A4B', '#FFD23F'],
          }[k];
        return `<button class="mgth${on ? ' on' : ''}" data-act="golf-th" data-th="${k}"><svg viewBox="0 0 40 26" aria-hidden="true"><rect width="40" height="26" rx="5" fill="${sw[0]}"/><rect x="8" y="5" width="24" height="16" rx="1.5" fill="${sw[1]}" stroke="${sw[2]}" stroke-width="1.6"/><circle cx="25" cy="10" r="1.6" fill="#111"/><circle cx="14" cy="16" r="1.4" fill="#fff"/></svg><b>${esc(T.name)}</b></button>`;
      })
      .join('')}</div>${startRow('golf')}`;
  },
  async start() {
    const n = ui.opt.golfN || 5,
      th = MGTH[ui.opt.golfTh] ? ui.opt.golfTh : 'classic',
      holes = shuffle(mgPool(th).map(h => h.id)).slice(0, n);
    await create(
      base('golf', {
        gv: 3,
        n,
        th,
        holes,
        hole: 0,
        turn: me,
        card: { p1: [], p2: [] },
        log: { p1: {}, p2: {} },
        r_p1: null,
        r_p2: null,
        run: null,
        prev: null,
      }),
    );
  },
  myMove: g => (g.gv ? mgCan(g, me) : g.status === 'active' && g.turn === me),
  busy() {
    const cv = CV.cur,
      st = cv && cv.st;
    return !!(
      st &&
      (st.sim ||
        st.sink ||
        st.busy ||
        st.intro ||
        st.sent != null ||
        st.jr ||
        st.sentPending ||
        (st.queue && st.queue.length))
    );
  },
  sub(g) {
    if (!g.gv) return GOLF1.sub(g);
    const N = mgN(g),
      d = mgDisp(g);
    return `Hole ${Math.min(mgDone(g, me) + 1, N)} of ${N} · You ${d[me]} · ${nameOf(other(me))} ${d[other(me)]}`;
  },
  view(g) {
    if (!g.gv) return GOLF1.view(g);
    return `<div class="cpstage mgstage"><div class="cvwrap mgwrap" id="cv-host"></div><p class="sr-only" role="status">${esc(this.sr(g))}</p>${g.status === 'done' ? `<div class="cpdone">${doneRow(g)}</div>` : ''}</div>`;
  },
  sr(g) {
    const N = mgN(g);
    if (g.status === 'done') return g.winner === 'tie' ? 'Tie game.' : g.winner === me ? 'You won.' : 'You lost.';
    return `Hole ${Math.min(mgDone(g, me) + 1, N)} of ${N}. ${mgCan(g, me) ? 'Your turn. Pull back and release.' : 'Waiting for ' + nameOf(other(me)) + '.'}`;
  },
  after(g) {
    if (!g.gv) return GOLF1.after(g);
    mgFit(g);
    requestAnimationFrame(() => {
      const g2 = cur();
      if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
    });
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
    }, 120);
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
    }, 450);
  },
  async act(a, t, g) {
    if (a === 'golf-start' || a === 'golf-again') return this.start();
    if (a === 'golf-n') {
      ui.opt.golfN = +(t && t.dataset.n) || 5;
      renderModal && renderModal();
      return;
    }
    if (a === 'golf-th') {
      ui.opt.golfTh = (t && t.dataset.th) || 'classic';
      renderModal && renderModal();
      return;
    }
    if (a === 'golf-menux') {
      document.querySelectorAll('.cpdim,.mgsheet').forEach(e => e.remove());
      return;
    }
    if (a === 'golf-menu') {
      const v = $('#view');
      if (!v || v.querySelector('.mgsheet')) return;
      const o = other(me);
      v.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="golf-menux"></div><div class="gp-sheet mgsheet"><h3>Mini Golf</h3><p class="sub">Pull back from anywhere and let go. Play each hole until the ball drops. When you have both finished a hole you watch both balls, then play the next one. You can be one hole ahead of ${esc(nameOf(o))}. Lowest total wins.</p>
        ${g && g.gv ? mgCardHtml(g) : ''}<button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(o))}</button>` : ''}<button class="btn ghost" data-act="golf-menux">Close</button></div>`,
      );
      return;
    }
    return GOLF1.act && GOLF1.act(a, t, g);
  },
};
Object.defineProperty(G.golf, 'cv', {
  get() {
    const g = cur();
    return g && g.type === 'golf' && !g.gv ? GOLF1.cv : MGCV;
  },
  configurable: true,
});
function mgCardHtml(g) {
  const N = mgN(g),
    c = g.card || {};
  return `<div class="mgcard"><table><tr><th>Hole</th>${Array.from({ length: N }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr>${[
    me,
    other(me),
  ]
    .map(p => {
      const k = p === me || g.status === 'done' ? N : mgSeenJ(g) + 1,
        d = g.status === 'done' ? { [p]: mgTot(g, p) } : mgDisp(g);
      return `<tr class="${p}"><th>${p === me ? 'You' : nm(p)}</th>${Array.from({ length: N }, (_, i) => `<td>${i < k ? ((c[p] || [])[i] ?? '') : ''}</td>`).join('')}<td><b>${d[p]}</b></td></tr>`;
    })
    .join('')}</table></div>`;
}
/* height in 100-wide units */
function mgFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap');
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.width = '';
  host.style.marginInline = '';
  const st = CV.cur && CV.cur.st;
  if (st && st.ptr != null) {
    st.refit = true;
    return;
  }
  const w = host.clientWidth || 340,
    vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9),
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const avail = vh - host.getBoundingClientRect().top,
    H = Math.max(120, Math.min(230, Math.floor((avail / w) * 100 * 4) / 4));
  if (Math.abs(H - MGCV.H) > 0.2 || !CV.cur || CV.cur.canvas.parentNode !== host) {
    MGCV.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) cvMount(g, MGCV);
  }
}

/* bowling sounds. Rolling rumble (filtered noise), release thud, a clatter per pin as it falls. */
const bwSnd = {
  ac() {
    if (GN_SND.muted) return null;
    const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
    if (A.state === 'suspended') A.resume();
    return A;
  },
  roll(TR, sp) {
    const A = this.ac();
    try {
      gnFx('thunk', { pitch: 0.45, vol: 0.8 });
      gnImpact('light');
    } catch (e) {
      report(e);
    }
    if (!A) return;
    const t = A.currentTime,
      len = TR + 0.15,
      n = Math.floor(A.sampleRate * len),
      b = A.createBuffer(1, n, A.sampleRate),
      d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < n; i++) {
      l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = l * 3.2;
    }
    const src = A.createBufferSource();
    src.buffer = b;
    const f = A.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 160 + Math.min(1, (sp || 150) / 230) * 90;
    const g = A.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.12);
    g.gain.linearRampToValueAtTime(0.35, t + TR * 0.8);
    g.gain.linearRampToValueAtTime(0, t + len);
    src.connect(f);
    f.connect(g);
    g.connect(A.destination);
    src.start(t);
    src.stop(t + len);
  },
  crash(k) {
    const A = this.ac();
    if (!A) return;
    const t = A.currentTime,
      n = Math.floor(A.sampleRate * 0.5),
      b = A.createBuffer(1, n, A.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const src = A.createBufferSource();
    src.buffer = b;
    const f = A.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800;
    f.Q.value = 0.7;
    const g = A.createGain();
    g.gain.value = Math.min(1, 0.35 + k * 0.07);
    src.connect(f);
    f.connect(g);
    g.connect(A.destination);
    src.start(t);
  },
  tick(pl, t0, t1) {
    if (!pl.snd) pl.snd = { hit: false, pins: {} };
    const S = pl.snd;
    if (!S.hit && t1 >= pl.TR && t0 < pl.TR + 0.5) {
      S.hit = true;
      const k = Object.keys(pl.falls || {}).length;
      if (k) {
        this.crash(k);
        try {
          gnFx('clank', { pitch: 0.7, vol: 0.5 });
        } catch (e) {
          report(e);
        }
      }
    }
    for (const i in pl.falls || {}) {
      const fl = pl.falls[i];
      if (!S.pins[i] && t1 >= fl.t0) {
        S.pins[i] = 1;
        try {
          gnFx(Math.random() < 0.5 ? 'clack' : 'tok', { pitch: 0.8 + Math.random() * 0.6, vol: 0.45 });
        } catch (e) {
          report(e);
        }
      }
    }
  },
};
