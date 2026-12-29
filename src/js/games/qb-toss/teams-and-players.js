/* QB Toss: Retro Bowl. The teams, the drawn players and the crowd */
const Q = ARC.qb;
if (!Q) return;
const PX = 2.4,
  BH = 240,
  FT = 56,
  YP = 2.89,
  XP = 8.96,
  FH = 53.3,
  MID = FH / 2,
  POST = 3.08;
const C = { g1: '#306C08', g2: '#377C08', line: '#CDDEC1', side: '#377C08' };
const geo = S => {
  if (innerWidth > innerHeight) {
    let vis = S.H;
    try {
      const cv = document.getElementById('arccv');
      vis = Math.min(S.H, (innerHeight - cv.getBoundingClientRect().top) / ARS.k);
    } catch (e) {
      report(e);
    }
    const k = vis / 100;
    return { rot: 0, W: 100 / k, k };
  }
  return { rot: 1, W: S.H, k: 1 };
};
const toL = (S, p) => {
  const G = geo(S);
  return G.rot ? { x: p.y, y: 100 - p.x } : { x: p.x / G.k, y: p.y / G.k };
};
const LSJ = (k, d) => ({
  get() {
    return Saved.json(k, d());
  },
  set(o) {
    Saved.set(k, JSON.stringify(o));
  },
});
const LS = LSJ('gn-qb-rec', () => ({})),
  ACHS = LSJ('gn-qb-ach', () => ({}));
/* team colors */
const PAL = [
  {
    n: 'Red',
    H: '#A51C27',
    h: '#6A0F17',
    L: '#D9505A',
    M: '#D8D8D8',
    J: '#B3202D',
    D: '#7E1620',
    j: '#FFFFFF',
    W: '#EDEDED',
    w: '#B9B9B9',
    K: '#B3202D',
  },
  {
    n: 'Blue',
    H: '#A9AFB7',
    h: '#737A84',
    L: '#DCE0E5',
    M: '#2F2F2F',
    J: '#1E73BE',
    D: '#13508A',
    j: '#FFFFFF',
    W: '#C9CED4',
    w: '#949BA4',
    K: '#1E73BE',
  },
  {
    n: 'Green',
    H: '#1E5A32',
    h: '#123A20',
    L: '#3E8A55',
    M: '#D8D8D8',
    J: '#1F6B3A',
    D: '#134726',
    j: '#FFFFFF',
    W: '#EDEDED',
    w: '#B9B9B9',
    K: '#1F6B3A',
  },
  {
    n: 'Purple',
    H: '#4B2A7A',
    h: '#2E1A4C',
    L: '#7A55B0',
    M: '#E8C547',
    J: '#5A3392',
    D: '#3B2061',
    j: '#E8C547',
    W: '#EDEDED',
    w: '#B9B9B9',
    K: '#5A3392',
  },
  {
    n: 'Orange',
    H: '#E8E8E8',
    h: '#B5B5B5',
    L: '#FFFFFF',
    M: '#222222',
    J: '#F07D12',
    D: '#B65A08',
    j: '#1A1A1A',
    W: '#F2F2F2',
    w: '#BDBDBD',
    K: '#F07D12',
  },
  {
    n: 'Black',
    H: '#1E1E1E',
    h: '#0A0A0A',
    L: '#4A4A4A',
    M: '#C9A43A',
    J: '#232323',
    D: '#111111',
    j: '#C9A43A',
    W: '#C9A43A',
    w: '#9E7F25',
    K: '#232323',
  },
  {
    n: 'Teal',
    H: '#0E6E6E',
    h: '#084848',
    L: '#29A3A3',
    M: '#E8E8E8',
    J: '#0F8080',
    D: '#095858',
    j: '#FFFFFF',
    W: '#EDEDED',
    w: '#B9B9B9',
    K: '#0F8080',
  },
  {
    n: 'Pink',
    H: '#E0418A',
    h: '#A82A63',
    L: '#FF86BC',
    M: '#E8E8E8',
    J: '#E0418A',
    D: '#A82A63',
    j: '#FFFFFF',
    W: '#F2F2F2',
    w: '#BDBDBD',
    K: '#E0418A',
  },
  {
    n: 'Gold',
    H: '#C9A43A',
    h: '#8F7322',
    L: '#EBCB6A',
    M: '#222222',
    J: '#1F2F5A',
    D: '#121D3B',
    j: '#C9A43A',
    W: '#C9A43A',
    w: '#9E7F25',
    K: '#1F2F5A',
  },
  {
    n: 'Navy',
    H: '#1A2A55',
    h: '#0E1833',
    L: '#3A5090',
    M: '#D8D8D8',
    J: '#1F3466',
    D: '#132244',
    j: '#FFFFFF',
    W: '#C9CED4',
    w: '#949BA4',
    K: '#1F3466',
  },
];
const XTRA = {
  ref: {
    H: '#111',
    h: '#000',
    L: '#333',
    M: '#111',
    J: '#F4F4F4',
    D: '#CFCFCF',
    j: '#111',
    W: '#222',
    w: '#111',
    K: '#222',
  },
  coach: {
    H: '#2A2A2A',
    h: '#1A1A1A',
    L: '#444',
    M: '#2A2A2A',
    J: '#3A4250',
    D: '#272D37',
    j: '#3A4250',
    W: '#2D2D2D',
    w: '#1E1E1E',
    K: '#2D2D2D',
  },
};
const CUR = { o: 0, d: 1 };
/* the league: 15 computer teams in two conferences (you are the 16th, in conference 0) */
const CPU = [
  ['New England', 9, 0],
  ['Miami', 6, 0],
  ['New York J', 2, 0],
  ['Buffalo', 1, 0],
  ['Pittsburgh', 5, 0],
  ['Baltimore', 3, 0],
  ['Cleveland', 4, 0],
  ['Green Bay', 2, 1],
  ['Chicago', 9, 1],
  ['Dallas', 1, 1],
  ['Kansas City', 0, 1],
  ['Las Vegas', 5, 1],
  ['Denver', 4, 1],
  ['Seattle', 6, 1],
  ['Los Angeles', 8, 1],
];
const abbr = n => {
  const w = String(n || '')
    .trim()
    .split(/\s+/);
  if (w.length >= 3)
    return w
      .map(x => x[0])
      .join('')
      .toUpperCase()
      .slice(0, 3);
  if (w.length === 2) return (w[0][0] + '.' + w[1][0]).toUpperCase();
  return (w[0] || 'YOU').slice(0, 3).toUpperCase();
};
/* pixel sprites */
const BODY = [
  '...OOOO..',
  '..OLHHhO.',
  '.OLHHHhhO',
  'OMMHHHhhO',
  'OMSsHHhO.',
  '.OSsSOO..',
  '..OJJDO..',
  '.OJJJJDO.',
  'OSJjjJDSO',
  'OsJJJJDsO',
  '.OJJJJDO.',
  '.OWWWWwO.',
];
const LEGS = {
  st: ['.OWWOWwO.', '.OWO.OwO.', '.OKO.OKO.', '.OKO.OKO.', 'OBBO.OBBO'],
  ra: ['.OWWWwO..', 'OWWO.OwO.', 'OKO...OKO', 'OKO...OBB', 'BBO......'],
  rb: ['..OWWwO..', '..OWwO...', '..OKKO...', '..OKKO...', '.OBBBO...'],
};
const CROUCH = BODY.slice(0, 11).concat(['OWWWWWwwO', 'OWO...OwO', 'OBBO..OBO']);
const SKIN = ['#F1C7A0', '#C68A5E', '#8D5A3B', '#6B3F26', '#E0AC80'],
  SKD = ['#D9A57C', '#A46D45', '#6F432A', '#4F2C19', '#C48C60'];
const SC = {};
const palOf = tm => (tm === 'o' ? PAL[CUR.o] : tm === 'd' ? PAL[CUR.d] : XTRA[tm]);
function spr(pose, tm, sk, flip) {
  const pid = tm === 'o' ? 'p' + CUR.o : tm === 'd' ? 'p' + CUR.d : tm,
    key = pose + pid + sk + (flip ? 1 : 0);
  if (SC[key]) return SC[key];
  const rows = pose === 'cr' ? CROUCH : BODY.concat(LEGS[pose] || LEGS.st),
    h = rows.length,
    o = document.createElement('canvas');
  o.width = 9;
  o.height = h;
  const c = o.getContext('2d');
  const P = Object.assign({ O: '#141414', S: SKIN[sk % 5], s: SKD[sk % 5], B: '#111' }, palOf(tm));
  rows.forEach((r, y) => {
    for (let x = 0; x < 9; x++) {
      const ch = r[x];
      if (!ch || ch === '.') continue;
      c.fillStyle = P[ch] || '#f0f';
      c.fillRect(flip ? 8 - x : x, y, 1, 1);
    }
  });
  if (tm === 'ref') {
    c.fillStyle = '#111';
    for (let y = 7; y < 11; y++) for (let x = 2; x < 7; x += 2) c.fillRect(flip ? 8 - x : x, y, 1, 1);
  }
  return (SC[key] = o);
}
function drawP(b, pose, tm, sk, flip, x, y) {
  x = Math.round(x);
  y = Math.round(y);
  if (pose === 'dn') {
    const o = spr('st', tm, sk, flip);
    b.fillStyle = 'rgba(0,0,0,.28)';
    b.fillRect(x - 8, y - 1, 17, 2);
    b.save();
    b.translate(x, y - 4);
    b.rotate(flip ? Math.PI / 2 : -Math.PI / 2);
    b.drawImage(o, -Math.floor(o.width / 2), -Math.floor(o.height / 2));
    b.restore();
    return;
  }
  const o = spr(pose, tm, sk, flip);
  b.fillStyle = 'rgba(0,0,0,.28)';
  b.fillRect(x - 3, y - 1, 8, 2);
  b.fillRect(x - 2, y, 6, 1);
  b.drawImage(o, x - 4, y - o.height);
}
let CROWD = {};
function crowd() {
  const k = CUR.o + '-' + CUR.d;
  if (CROWD[k]) return CROWD[k];
  const w = 1300,
    o = document.createElement('canvas');
  o.width = w;
  o.height = 40;
  const c = o.getContext('2d');
  let s = 7;
  const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const a = PAL[CUR.o].J,
    bb = PAL[CUR.d].J;
  c.fillStyle = '#7D848E';
  c.fillRect(0, 0, w, 40);
  for (let row = 0; row < 5; row++) {
    const y = 2 + row * 6;
    c.fillStyle = row % 2 ? '#8E959F' : '#99A0AA';
    c.fillRect(0, y + 4, w, 2);
    for (let x = 1; x < w; x += 4) {
      if (R() < 0.1) continue;
      const sh = [bb, bb, a, '#F2F2F2', a, bb, '#6E7783', '#F2F2F2'][Math.floor(R() * 8)],
        sk = SKIN[Math.floor(R() * 5)],
        up = R() < 0.15 ? -1 : 0;
      c.fillStyle = sh;
      c.fillRect(x, y + 2 + up, 3, 3);
      c.fillStyle = sk;
      c.fillRect(x + 1, y + up, 1, 2);
      if (R() < 0.4) {
        c.fillStyle = '#222';
        c.fillRect(x + 1, y - 1 + up, 1, 1);
      }
      if (up && R() < 0.5) {
        c.fillStyle = sk;
        c.fillRect(x + (R() < 0.5 ? 0 : 2), y - 2, 1, 2);
      }
    }
  }
  c.fillStyle = '#C9CDD2';
  c.fillRect(0, 32, w, 6);
  c.fillStyle = '#E9EBEE';
  c.fillRect(0, 32, w, 1);
  c.fillStyle = '#9AA0A8';
  c.fillRect(0, 37, w, 1);
  for (let x = 20; x < w; x += 170) {
    c.fillStyle = a;
    c.fillRect(x, 33, 60, 4);
    c.fillStyle = '#fff';
    c.fillRect(x + 6, 34, 48, 1);
  }
  return (CROWD[k] = o);
}
