/* Made by tools/one-phone-screens.js from public/games/rbengine.js. Do not edit here. */
/* Made by tools/build.js from src/games/rbengine. Change it there. */
(() => {
// Football: what the rest of the big screen gives it
let ARS = { k: 1 };
const me = 'p1',
  nameOf = s => (window.L && L.names && L.names[s]) || s;
const FXM = { tok: 'tok', whoosh: 'throw', thup: 'hit', clunk: 'ding', thunk: 'buzz', beep: 'tick' };
const playEffect = (k, options) => {
    const n = FXM[k];
    if (n && window.L && L.sfx) L.sfx(n, { vol: options?.vol });
  },
  gnImpact = k => {
    L.sfx(k === 'win' ? 'right' : 'buzz');
  };

window.RetroBowlEngine = {
  setARS: o => {
    ARS = o;
  },
  getARS: () => ARS,
};
/* QB Toss: Retro Bowl, full games vs the computer, a season, and head-to-head drives vs the other player */
const Q = {};

// Football: the field, the teams and their colors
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
    attempt(() => {
      const cv = document.getElementById('arccv');
      vis = Math.min(S.H, (innerHeight - cv.getBoundingClientRect().top) / ARS.k);
    });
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

// Football: the players and the crowd as drawings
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

// Football: the routes the receivers run
/* routes */
const RT = {
  go: [[18, 0]],
  slant: [
    [3, 0],
    [8, 6],
  ],
  out: [
    [7, 0],
    [0, -6],
  ],
  in: [
    [8, 0],
    [0, 8],
  ],
  post: [
    [8, 0],
    [11, 5],
  ],
  corner: [
    [8, 0],
    [9, -5],
  ],
  curl: [
    [10, 0],
    [-2, 1],
  ],
  seam: [[16, 0]],
  drag: [
    [2, 0],
    [2, 11],
  ],
  flat: [
    [1, 0],
    [2, -7],
  ],
  wheel: [
    [1, -4],
    [13, 0],
  ],
  angle: [
    [2, -3],
    [3, 6],
  ],
};
const WRR = ['go', 'slant', 'out', 'in', 'post', 'corner', 'curl'],
  TER = ['seam', 'drag', 'out', 'curl'],
  RBR = ['flat', 'wheel', 'angle'];
const DEFROS = () => ({
  QB: { n: '', s: 3 },
  RB: { n: 'R.Diaz', s: 3 },
  WR1: { n: 'D.Ross', s: 3 },
  WR2: { n: 'J.Kim', s: 3 },
  WR3: { n: 'T.Moss', s: 3 },
  TE: { n: 'B.Hale', s: 3 },
  K: { n: 'L.Vale', s: 3 },
  OL: { n: 'Offensive line', s: 3 },
  DEF: { n: 'Defense', s: 3 },
});
const tagOf = n => {
  const p = String(n)
    .split(/[.\s]+/)
    .filter(Boolean);
  return p.length > 1 ? (p[0][0] + '.' + p[p.length - 1][0]).toUpperCase() : String(n).slice(0, 3).toUpperCase();
};
const pathOf = p => {
  const sg = p.y0 < MID ? 1 : -1;
  let x = p.x0,
    y = p.y0;
  const pts = [[x, y]];
  for (const [f, i] of p.rt) {
    x -= f;
    y += i * sg;
    pts.push([x, y]);
  }
  return pts;
};
function posOn(p, d) {
  const pts = pathOf(p);
  let x = pts[0][0],
    y = pts[0][1];
  for (let k = 1; k < pts.length; k++) {
    const dx = pts[k][0] - x,
      dy = pts[k][1] - y,
      L = Math.hypot(dx, dy) || 1;
    if (d <= L) return [x + (dx * d) / L, y + (dy * d) / L];
    d -= L;
    x = pts[k][0];
    y = pts[k][1];
  }
  const n = pts.length,
    dx = pts[n - 1][0] - pts[n - 2][0],
    dy = pts[n - 1][1] - pts[n - 2][1],
    L = Math.hypot(dx, dy) || 1;
  return [x + (dx / L) * d * 0.7, y + (dy / L) * d * 0.7];
}
const mv = (p, tx, ty, sp, dt) => {
  const dx = tx - p.x,
    dy = ty - p.y,
    d = Math.hypot(dx, dy);
  if (d < 0.05) {
    p.vx = 0;
    return 0;
  }
  const s = Math.min(d, sp * dt);
  p.x += (dx / d) * s;
  p.y += (dy / d) * s;
  p.vx = dx / d;
  return d;
};

// Football: goals and the rules page
/* achievements */
const ACH = [
  ['td1', 'Score a touchdown', 1],
  ['run5', 'Make a 5 yard running play', 1],
  ['run20', 'Make a 20 yard run', 1],
  ['pass30', 'Complete a 30 yard pass (air)', 1],
  ['pass50', 'Complete a 50 yard pass (air)', 2],
  ['krtd', 'Return a kickoff for a touchdown', 3],
  ['fg40', 'Kick a 40+ yard field goal', 1],
  ['fg50', 'Kick a 50+ yard field goal', 2],
  ['dive', 'Dive for a first down', 1],
  ['td4', 'Score 4 touchdowns in one game', 2],
  ['win1', 'Win a game', 1],
  ['shut', 'Win without letting them score', 2],
  ['streak3', 'Win 3 games in a row', 2],
  ['playoff', 'Make the playoffs', 2],
  ['champ', 'Win the Retro Bowl', 5],
  ['perfect', 'Go unbeaten in a regular season', 5],
  ['beatK', 'Win a head to head game', 1],
  ['pick1', 'Make an interception', 1],
  ['sack1', 'Sack the quarterback', 1],
  ['stop4', 'Stop them on 4th down', 1],
];
const ACHN = Object.fromEntries(ACH.map(a => [a[0], a]));

// Football: starts a game, keeps the score and ends it
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ST = (S, k) => (S.dpos && k !== 'DEF' ? (S.M && S.M.op.off) || 3 : (S.ros && S.ros[k] && S.ros[k].s) || 3);
Q.init = function (S) {
  let cfg = ARS && ARS.qbm;
  cfg = cfg || { mode: 'quick' };
  S.cfg = cfg;
  S.ros = cfg.ros ? JSON.parse(JSON.stringify(cfg.ros)) : DEFROS();
  if (!S.ros.QB.n) S.ros.QB.n = nameOf(me) || 'You';
  const my = {
    name: cfg.myName || 'Tampa Bay',
    pal: cfg.myPal != null ? cfg.myPal : 0,
  };
  const op = Object.assign({}, cfg.op || { name: 'Miami', pal: 6, off: 3, def: 3 });
  if (op.pal === my.pal) op.pal = my.pal === 1 ? 6 : 1;
  S.M = {
    mode: cfg.mode,
    my,
    op,
    base: [0, 0],
    sc: [0, 0],
    pi: 0,
    first: 0,
    next: null,
    cnext: null,
    label: cfg.label || '',
    playoff: !!cfg.playoff,
    newAch: [],
    last: cfg.last || null,
  };
  CUR.o = my.pal;
  CUR.d = op.pal;
  S.score = 0;
  S.cam = { x: 40, y: 0, z: 1 };
  S.yds = 0;
  S.plays = 0;
  S.rec = LS.get();
  S.ach = ACHS.get();
  S.pop = null;
  S.popQ = [];
  S.tds = 0;
  S.clk = 120;
  S.gr = S.t;
  S.los = 85;
  S.fd = 75;
  S.down = 1;
  S.O = [];
  S.D = [];
  S.E = [];
  S.qb = { x: 89, y: MID, hide: 1 };
  S.RB = null;
  S.ph = 'intro';
  S.cam.x = S.los - 0.6 * ((S.H * PX) / XP);
};
const myPts = S => S.M.base[0] + S.score,
  opPts = S => S.M.base[1] + S.M.sc[1];
const qtr = S => (S.M.pi < 8 ? Math.floor(S.M.pi / 2) + 1 : 5);
const owner = S => (S.M.pi % 2 === 0 ? S.M.first : 1 - S.M.first);
Q.achieve = function (S, id) {
  if (S.live) return;
  if (S.ach[id] || !ACHN[id]) return;
  S.ach[id] = 1;
  ACHS.set(S.ach);
  S.M.newAch.push(id);
  const p = { t: S.t, head: 'ACHIEVEMENT!', txt: ACHN[id][1] };
  if (S.pop) S.popQ.push(p);
  else S.pop = p;
};
Q.record = function (S, k, v, txt) {
  if (S.live) return;
  const min = { pass: 15, run: 10, pts: 7 }[k] || 1;
  if (!(v >= min && v > (S.rec[k] || 0))) return;
  S.rec[k] = Math.round(v);
  LS.set(S.rec);
  const p = { t: S.t, head: 'NEW RECORD!', txt };
  if (S.pop) S.popQ.push(p);
  else S.pop = p;
};

Q.gameDone = function (S) {
  const pi = S.M.pi,
    a = myPts(S),
    b = opPts(S);
  if (pi < 8 || pi % 2) return false;
  if (a !== b) return true;
  return pi >= (S.M.playoff ? 20 : 10);
};
Q.finish = function (S) {
  if (S.live) return this.liveFinish(S);
  let a = myPts(S),
    b = opPts(S);
  if (a === b && S.M.playoff) {
    if (S.rnd() < 0.5) S.score += 3;
    else S.M.sc[1] += 3;
    a = myPts(S);
    b = opPts(S);
  }
  S.final = 1;
  S.res = {
    t: S.t,
    txt: a > b ? 'YOU WON!' : a < b ? 'FINAL' : "IT'S A TIE!",
    sub: `${abbr(S.M.my.name)} ${a} - ${b} ${abbr(S.M.op.name)}`,
    ok: a > b,
    fin: 1,
  };
  S.ph = 'res';
  if (a > b) this.record(S, 'pts', a, 'Most points');
};

// Football: who has the ball, and the computer's drives
Q.startPoss = function (S) {
  if (S.live) {
    if (this.gameDone(S)) return this.finish(S);
    return this.startMine(S, S.M.next || { kick: 1 });
  }
  if (this.gameDone(S)) return this.finish(S);
  if (owner(S) === 0) this.startMine(S, S.M.next || { kick: 1 });
  else this.startDef(S, S.M.cnext || { kick: 1 });
};
Q.startMine = function (S, st) {
  S.dpos = 0;
  S.uD = null;
  S.clk = 120;
  S.over2 = 0;
  S.gr = S.t;
  S.lastEnd = null;
  S.res = null;
  S.qb.hide = 0;
  if (st.kick) {
    S.ph = 'krpre';
    S.los = 85;
    S.fd = 75;
    S.down = 1;
    S.O = [];
    S.D = [];
    S.E = [];
    S.kk = null;
    S.car = null;
    S.ball = null;
    S.qb = { x: 89, y: MID, hide: 1 };
    S.kr = 0;
    return;
  }
  S.los = clamp(st.los, 12, 105);
  S.fd = Math.max(10, S.los - 10);
  S.down = 1;
  this.setup(S);
};
Q.possEnd = function (S) {
  if (S.live) return this.livePossEnd(S);
  const L = S.lastEnd || { kind: 'punt', x: S.los };
  let nx;
  if (L.kind === 'td' || L.kind === 'fg' || L.kind === 'xp') nx = { kick: 1 };
  else if (L.kind === 'punt') {
    const land = S.los - (S.puntD || 40);
    S.puntD = 0;
    nx = { ytg: land <= 10 ? 80 : 110 - land };
  } else if (L.kind === 'int' || L.kind === 'fum') nx = { ytg: clamp(110 - (L.x || S.los), 5, 95) };
  else if (L.kind === 'downs') nx = { ytg: clamp(110 - S.los, 5, 95) };
  else nx = { ytg: 75 };
  S.M.pi++;
  S.M.cnext = nx;
  this.startPoss(S);
};

Q.cpuStep = function (S, dt) {
  const P = S.cpu,
    e = S.t - P.t0,
    n = P.msgs.length;
  S.clk = Math.max(0, S.clk - dt * 14);
  const prog = Math.min(1, e / (n * 1.5)),
    y = P.y0 + (P.y1 - P.y0) * prog;
  S.cpuX = 110 - y;
  if (e > n * 1.5 + 0.2) {
    S.M.sc[1] += P.pts;
    S.M.next = P.nextMe;
    S.res = { t: S.t, txt: P.txt, sub: P.sub, ok: 0 };
    S.cpuRes = 1;
    S.ph = 'res';
    playEffect(P.pts ? 'thunk' : 'thup', { pitch: P.pts ? 0.7 : 1 });
  }
};
/* the kickoff return */
Q.setupKR = function (S) {
  const r = S.rnd;
  S.kr = 1;
  S.los = 85;
  S.fd = 75;
  S.down = 1;
  const R = { r: 'KR', x: 112, y: MID, sk: 2, nm: S.ros.RB.n, tg: tagOf(S.ros.RB.n), sp: 6.8 + ST(S, 'RB') * 0.15 };
  const O = [];
  for (let i = 0; i < 5; i++) O.push({ r: 'OL', x: 74, y: 7 + i * 9.8, sk: i });
  for (let i = 0; i < 5; i++) O.push({ r: 'OL', x: 93, y: 11 + i * 7.8, sk: i + 2 });
  O.push(R);
  const D = [];
  for (let i = 0; i < 11; i++) D.push({ r: 'LB', x: 44, y: 2.5 + i * 4.8, sp: 6.4 + r() * 0.7, sk: i % 5 });
  const tx = S.koD ? clamp(44 + S.koD + (r() - 0.5) * 3, 80, 119) : 104 + r() * 12,
    ty = S.koD ? clamp(MID + (S.koY || 0) + (r() - 0.5) * 4, 3, FH - 3) : MID + (r() - 0.5) * 18;
  S.koD = 0;
  S.O = O;
  S.E = [R];
  S.D = D;
  S.RB = R;
  S.qb = { x: 44, y: MID, hide: 1 };
  S.ball = { x0: 44, y0: MID, tx, ty, t: 0, dur: 2.3, kr: 1 };
  S.ph = 'live';
  S.snap = S.t;
  S.car = null;
  S.aim = null;
  S.res = null;
  S.thrown = S.t;
  S.hoff = 0;
  S.kk = null;
  S.run = 0;
  S.dlg = null;
  S.knee = null;
  S.lastF = null;
  playEffect('thup');
};

// Football: lines the players up
/* one offensive play */
Q.setup = function (S) {
  const r = S.rnd,
    L = S.los,
    pk = a => a[Math.floor(r() * a.length)],
    R0 = S.dpos ? Object.fromEntries(Object.keys(ONAMES).map(k => [k, { n: ONAMES[k], s: S.M.op.off || 3 }])) : S.ros;
  const STQ = k => R0[k].s;
  const O = [];
  [-3.2, -1.6, 0, 1.6, 3.2].forEach((dy, i) => O.push({ r: 'OL', x: L + 0.8, y: MID + dy, sk: i + 1 }));
  const mk = (k, r0, x, y, rt, sp, star) => ({
    r: r0,
    k,
    x,
    y,
    x0: x,
    y0: y,
    rt: RT[rt],
    rn: rt,
    sp,
    nm: R0[k].n,
    tg: tagOf(R0[k].n),
    star,
    st: R0[k].s,
    sk: Math.floor(r() * 5),
  });
  O.push(
    mk('WR1', 'WR', L + 0.8, 5, pk(WRR), 6.9 + STQ('WR1') * 0.22 + r() * 0.3, STQ('WR1') >= 4),
    mk('WR2', 'WR', L + 0.8, 48.3, pk(WRR), 6.9 + STQ('WR2') * 0.22 + r() * 0.3, STQ('WR2') >= 4),
    mk('WR3', 'WR', L + 1.8, 14, pk(WRR), 6.8 + STQ('WR3') * 0.2 + r() * 0.3, STQ('WR3') >= 4),
    mk('TE', 'TE', L + 1, MID - 5, pk(TER), 6.0 + STQ('TE') * 0.2, STQ('TE') >= 4),
    mk('RB', 'RB', L + 5, MID + 3.6, pk(RBR), 6.4 + STQ('RB') * 0.2, STQ('RB') >= 4),
  );
  S.qb = { r: 'QB', x: L + 4.5, y: MID, sk: 0 };
  const df = S.dpos ? 0.95 + 0.03 * ST(S, 'DEF') : 0.94 + 0.025 * (S.M.op.def || 3),
    E = O.filter(p => p.rt),
    D = [];
  [-4.5, -1.5, 1.5, 4.5].forEach((dy, i) => D.push({ r: 'DL', x: L - 1.2, y: MID + dy, sp: 3, sk: (i + 2) % 5 }));
  D.push(
    { r: 'LB', x: L - 5, y: MID - 6, sp: 6.4 * df, man: E[3], sk: 1 },
    { r: 'LB', x: L - 5.5, y: MID, sp: 6.4 * df, man: E[4], sk: 3 },
    { r: 'LB', x: L - 5, y: MID + 6, sp: 6.5 * df, man: E[2], sk: 2 },
  );
  D.push(
    { r: 'CB', x: L - 6, y: 5.5, sp: 7.15 * df, man: E[0], sk: 3 },
    { r: 'CB', x: L - 6, y: 47.8, sp: 7.05 * df, man: E[1], sk: 2 },
    { r: 'S', x: L - 14, y: 16, sp: 7.2 * df, sk: 4 },
    { r: 'S', x: L - 14, y: 37, sp: 7.1 * df, sk: 0 },
  );
  D[Math.floor(r() * 4)].win = 1;
  S.O = O;
  S.E = E;
  S.D = D;
  S.RB = E[4];
  S.ph = 'pre';
  S.ball = null;
  S.car = null;
  S.aim = null;
  S.res = null;
  S.snap = 0;
  S.thrown = 0;
  S.hoff = 0;
  S.kk = null;
  S.run = 0;
  S.kr = 0;
  S.knee = null;
  S.dlg = S.down === 4 && !S.dpos ? (S.los <= 47 ? 'fg' : 'punt') : null;
  if (S.dpos || S.live) {
    D.forEach((p, i) => {
      p.nm = DNAMES[i];
      p.tg = tagOf(DNAMES[i]);
    });
    if (!S.uD || !D.includes(S.uD)) S.uD = D[S.uPick != null ? S.uPick : 5];
    S.cplan = this.planD(S);
    S.ufing = null;
    S.ujump = 0;
  }
};

// Football: a finger on the field: aim, throw and buttons
Q.view = function (S) {
  const W = Math.round(geo(S).W * PX),
    z = S.cam.z;
  return { W, VW: Math.ceil(W / z), VH: Math.ceil(BH / z), z };
};
Q.toWorld = function (S, p) {
  const l = toL(S, p),
    bx = l.x * PX,
    by = l.y * PX,
    z = S.cam.z;
  const wx = Math.round(S.cam.x * XP) + bx / z,
    wy = Math.round(S.cam.y) + by / z;
  return { bx, by, X: wx / XP, Y: (wy - FT) / YP, wx, wy };
};
const BTN = (W, i) => ({ x: Math.round(W * (i ? 0.68 : 0.32)), y: BH - 34, w: 78, h: 20 });
const inB = (w, B) => Math.abs(w.bx - B.x) < B.w / 2 + 4 && Math.abs(w.by - B.y) < B.h / 2 + 4;
Q.down = function (S, p) {
  return this.dW(S, this.toWorld(S, p), vRole(S));
};
Q.dW = function (S, w, role, e) {
  const V = this.view(S);
  S.tdns = S.tdns || {};
  S.tdn = S.tdns[role] = { t: S.t, bx: w.bx, by: w.by };
  if (S.paused) {
    S.paused = 0;
    return;
  }
  if (S.res) return;
  if (role === 'd') {
    if (S.ph === 'kick') {
      if (S.kk && S.kk.kind === 'ko') this.kTap(S, e);
      return;
    }
    if (S.ph === 'pre') {
      let b = null,
        bd = 24;
      S.D.forEach((D, i) => {
        const k = Math.hypot((w.X - D.x) * XP, (w.Y - D.y) * YP + 8);
        if (k < bd) {
          bd = k;
          b = i;
        }
      });
      if (b != null) {
        S.uPick = b;
        S.uD = S.D[b];
        playEffect('tok');
      }
      return;
    }
    if (S.ph === 'live') {
      S.ufing = { X: w.X, Y: w.Y };
    }
    return;
  }
  if (S.ph === 'kick') {
    if (S.kk.kind !== 'ko') this.kTap(S, e);
    return;
  }
  if (S.kr && S.knee && S.t - S.knee < 1.3 && S.car && !S.car.go) {
    S.lastF = [S.car.x, S.car.y];
    return this.end(S, 'tb', 85);
  }
  if (S.ph === 'pre') {
    if (S.t - S.gr < 1.1) return;
    if (S.dlg) {
      if (inB(w, BTN(V.W, 0))) {
        S.dlg = null;
        return;
      }
      if (inB(w, BTN(V.W, 1))) {
        if (S.dlg === 'fg') {
          S.dlg = null;
          this.kickStart(S, 'fg');
        } else {
          S.dlg = null;
          this.puntStart(S);
        }
      }
      return;
    }
    const R = S.RB,
      dx = (w.X - R.x) * XP,
      dy = (w.Y - R.y) * YP + 8;
    if (Math.hypot(dx, dy) < 18) {
      S.ph = 'live';
      S.snap = S.t;
      S.hoff = S.t;
      S.run = 1;
      playEffect('tok');
      return;
    }
    S.ph = 'live';
    S.snap = S.t;
    playEffect('tok');
  }
  if (S.ph !== 'live' || S.car || S.kr) return;
  if (!S.ball && !S.hoff) S.aim = { a: w, b: w };
};

Q.mW = function (S, w, role) {
  if (role === 'd') {
    if (S.ufing) S.ufing = { X: w.X, Y: w.Y };
    return;
  }
  if (S.aim) S.aim.b = w;
};
Q.tgt = function (S) {
  const A = S.aim;
  if (!A) return null;
  const z = S.cam.z,
    dx = (A.b.bx - A.a.bx) / z,
    dy = (A.b.by - A.a.by) / z;
  let fx = (dx / XP) * 2.4,
    fy = (dy / YP) * 1.25;
  if (Math.hypot(fx, fy * 0.5) < 3) return null;
  const mx = 25 + ST(S, 'QB') * 7,
    d = Math.hypot(fx, fy);
  if (d > mx) {
    fx *= mx / d;
    fy *= mx / d;
  }
  return [Math.max(0.5, S.qb.x - fx), Math.max(0.5, Math.min(FH - 0.5, S.qb.y - fy))];
};
Q.up = function (S, p) {
  this.uW(S, this.toWorld(S, p), vRole(S));
};
Q.uW = function (S, w, role) {
  const td = S.tdns && S.tdns[role];
  if (!td) return;
  S.tdn = td;
  S.tdns[role] = null;
  const dxb = w.bx - td.bx,
    dyb = w.by - td.by;
  if (role === 'd') {
    if (S.t - S.tdn.t < 0.25 && Math.hypot(dxb, dyb) < 10) S.ujump = S.t;
    S.ufing = null;
    return;
  }
  if (S.car && S.ph === 'live') {
    const R = S.car;
    if (R.dive) return;
    if (Math.abs(dyb) > Math.abs(dxb) && Math.abs(dyb) > 9) {
      R.ss = { t: S.t, d: Math.sign(dyb) };
      R.go = 1;
      playEffect('whoosh', { vol: 0.3 });
    } else if (dxb < -9) {
      R.dive = S.t;
      R.go = 1;
      playEffect('whoosh', { vol: 0.4 });
    } else if (dxb > 9) {
      R.slow = S.t;
    }
    return;
  }
  const T = this.tgt(S);
  S.aim = null;
  if (!T || S.ball || S.ph !== 'live' || S.hoff || S.kr) return;
  const er = Math.max(0, 0.9 - 0.15 * ST(S, 'QB')),
    tx = T[0] + (S.rnd() - 0.5) * 2 * er,
    ty = clamp(T[1] + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
  S.ball = { x0: S.qb.x, y0: S.qb.y, tx, ty, t: 0, dur: 0.34 + d / 25 };
  S.thrown = S.t;
  let best = null,
    bd = 1e9;
  S.E.forEach(R => {
    const dd = Math.hypot(R.x - tx, R.y - ty);
    if (dd < bd) {
      bd = dd;
      best = R;
    }
  });
  S.ball.who = bd < 8 ? best : null;
  playEffect('whoosh', { vol: 0.5 });
};

// Football: kick-offs, punts and field goals
/* kicking: tap for direction, tap for power */
Q.kTap = function (S, e) {
  const K = S.kk;
  if (!K) return;
  if (e && ((K.st === 'aim' && e.kp != null) || (K.st === 'pow' && e.ko != null))) return;
  if (K.st === 'aim') {
    K.off = e && e.ko != null ? e.ko : this.kOff(S);
    K.st = 'pow';
    K.t1 = S.t;
    playEffect('tok');
  } else if (K.st === 'pow') {
    K.p = e && e.kp != null ? e.kp : this.kPow(S);
    K.st = 'fly';
    K.t2 = S.t;
    playEffect('thup');
    if (K.kind === 'punt' || K.kind === 'ko') this.kFar(S);
    else this.kResolve(S);
  }
};
/* punts and kickoffs: power sets the distance (past the green zone = shanked), direction off-center costs distance */
Q.kFar = function (S) {
  const K = S.kk,
    [, g1] = this.kZone(S),
    q = clamp(1 - Math.abs(K.off || 0) / 7, 0, 1),
    over = K.p > g1 + 0.02;
  let d;
  if (K.kind === 'punt') {
    d = over
      ? Math.round(24 + S.rnd() * 8)
      : Math.round((24 + 30 * clamp(K.p / g1, 0, 1)) * (0.78 + 0.22 * q) + ST(S, 'K') - 3);
    S.puntD = clamp(d, 15, 60);
    K.res = S.puntD;
  } else {
    d = over
      ? Math.round(42 + S.rnd() * 6)
      : Math.round((48 + 24 * clamp(K.p / g1, 0, 1)) * (0.82 + 0.18 * q) + ST(S, 'K') - 3);
    S.koD = clamp(d, 38, 76);
    S.koY = clamp((K.off || 0) * 2.2, -20, 20);
    K.res = S.koD;
  }
  K.done = S.t;
};
Q.puntStart = function (S) {
  S.kk = { kind: 'punt', dist: 30, x: S.los, st: 'aim', t0: S.t };
  S.ph = 'kick';
  S.res = null;
  S.aim = null;
  S.car = null;
  S.ball = null;
  S.dlg = null;
};
Q.koStart = function (S, then) {
  S.kk = { kind: 'ko', dist: 40, x: S.los, st: 'aim', t0: S.t, then };
  S.ph = 'kick';
  S.res = null;
  S.aim = null;
  S.car = null;
  S.ball = null;
  S.dlg = null;
};
Q.kickStart = function (S, kind) {
  const dist = kind === 'xp' ? 33 : Math.round(S.los + 7);
  S.kk = { kind, dist, x: dist, st: 'aim', t0: S.t };
  S.ph = 'kick';
  S.res = null;
  S.aim = null;
  S.car = null;
  S.ball = null;
  S.kr = 0;
};
Q.kOff = function (S) {
  const K = S.kk;
  return Math.sin((S.t - K.t0) * 2.3 * (1.15 - 0.05 * ST(S, 'K'))) * (4.6 + K.dist / 12);
};
Q.kPow = function (S) {
  const K = S.kk,
    u = ((S.t - K.t1) * 0.95) % 2;
  return u < 1 ? u : 2 - u;
};
Q.kZone = function (S) {
  if (S.kk && (S.kk.kind === 'punt' || S.kk.kind === 'ko')) return [0.5, 0.86];
  const d = S.kk.dist,
    g0 = 0.24 + d / 140,
    w = Math.max(0.08, (0.44 - d / 140) * (0.8 + 0.07 * ST(S, 'K')));
  return [g0, Math.min(0.97, g0 + w)];
};
Q.kResolve = function (S) {
  const K = S.kk,
    [g0, g1] = this.kZone(S);
  let off = K.off,
    short = 0;
  if (K.p < g0) short = 1;
  else if (K.p > g1) off = off * 1.6 + (off >= 0 ? 1.8 : -1.8);
  K.fin = off;
  K.short = short;
  K.ok = !short && Math.abs(off) <= POST;
};

// Football: a play ends
/* the end of a play */
Q.end = function (S, kind, x, extra) {
  if (S.dpos) return this.endD(S, kind, x, extra);
  const le = S.snap ? S.t - S.snap : 0;
  if (kind !== 'xp' && kind !== 'kr' && kind !== 'tb') S.plays++;
  S.aim = null;
  if (kind === 'gain' || kind === 'sack' || kind === 'fum' || kind === 'kr') {
    const P = S.car || S.qb;
    if (!(P.y < 0.4 || P.y > FH - 0.4)) {
      P.fell = 1;
      let n = null,
        nb = 2.2;
      (S.D || []).forEach(D => {
        const k = Math.hypot(D.x - P.x, D.y - P.y);
        if (k < nb) {
          nb = k;
          n = D;
        }
      });
      if (n) n.fell = 1;
    }
  }
  const used = ['td', 'fg', 'xp', 'kr', 'tb', 'punt'].includes(kind)
    ? 0
    : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
  S.clk = Math.max(0, S.clk - used);
  let txt = '',
    sub = '',
    ok = 0,
    over = 0,
    endK = null;
  if (kind === 'td') {
    const g = S.los - 10;
    S.score += 6;
    txt = 'TOUCHDOWN!';
    sub = '+6';
    ok = 1;
    over = 1;
    S.xpNext = 1;
    S.tds++;
    this.achieve(S, 'td1');
    if (S.tds >= 4) this.achieve(S, 'td4');
    if (S.kr) this.achieve(S, 'krtd');
    else {
      S.yds += g;
      if (S.run) {
        this.record(S, 'run', g, 'Longest run');
        if (g >= 5) this.achieve(S, 'run5');
        if (g >= 20) this.achieve(S, 'run20');
      }
    }
    playEffect('clunk');
    gnImpact('win');
  } else if (kind === 'kr' || kind === 'tb') {
    const nx = kind === 'tb' ? 85 : Math.round(clamp(x, 12, 105));
    S.los = nx;
    S.fd = Math.max(10, nx - 10);
    S.down = 1;
    S.afterKR = 1;
    txt =
      kind === 'tb'
        ? 'TOUCHBACK'
        : 'RETURN TO THE ' + (nx - 10 <= 50 ? 'OWN ' : '') + (nx - 10 <= 50 ? 100 - (nx - 10) : nx - 10);
    if (kind !== 'tb') {
      const v = nx - 10;
      txt = v >= 50 ? `BALL ON YOUR OWN ${110 - nx}` : `BALL ON THEIR ${nx - 10}`;
    }
    sub = kind === 'tb' ? 'Ball on your 25' : '';
    S.kr = 0;
  } else if (kind === 'int') {
    txt = 'INTERCEPTED!';
    over = 1;
    endK = { kind: 'int', x: S.los };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'fum') {
    txt = 'FUMBLE!';
    sub = 'Turnover';
    over = 1;
    endK = { kind: 'fum', x };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'punt') {
    txt = 'PUNT';
    sub = S.puntD ? `${S.puntD} YARDS` : '';
    over = 1;
    endK = { kind: 'punt' };
  } else if (kind === 'fg') {
    if (extra) {
      S.score += 3;
      txt = "IT'S GOOD!";
      sub = `${S.ros.K.n} ${S.kk.dist} YDS`;
      ok = 1;
      if (S.kk.dist >= 40) this.achieve(S, 'fg40');
      if (S.kk.dist >= 50) this.achieve(S, 'fg50');
      endK = { kind: 'fg' };
    } else {
      txt = 'NO GOOD';
      sub = S.kk.short ? 'Short' : 'Wide';
      endK = { kind: 'downs' };
    }
    over = 1;
  } else if (kind === 'xp') {
    if (extra) {
      S.score += 1;
      txt = 'EXTRA POINT GOOD';
      sub = '+1';
      ok = 1;
    } else {
      txt = 'NO GOOD';
      sub = S.kk.short ? 'Short' : 'Wide';
    }
    over = 1;
    endK = { kind: 'xp' };
  } else {
    const nx = kind === 'inc' ? S.los : Math.min(109, x),
      g = S.los - nx;
    S.yds += g;
    if (kind === 'sack') {
      txt = 'SACKED!';
      sub = Math.round(g) + ' YDS';
    } else if (kind === 'inc') {
      txt = extra || 'INCOMPLETE';
    } else {
      txt = g >= 0 ? 'GAIN OF ' + Math.round(g) : 'LOSS OF ' + Math.round(-g);
    }
    if (kind === 'gain' && S.run) {
      this.record(S, 'run', g, 'Longest run');
      if (g >= 5) this.achieve(S, 'run5');
      if (g >= 20) this.achieve(S, 'run20');
    }
    S.los = nx;
    if (kind !== 'inc' && kind !== 'sack' && nx <= S.fd) {
      S.down = 1;
      S.fd = Math.max(10, nx - 10);
      txt = g >= 15 ? 'BIG PLAY!' : 'FIRST DOWN!';
      sub = '+' + Math.round(g) + ' YDS';
      ok = 1;
      if (S.car && S.car.dive) this.achieve(S, 'dive');
    } else {
      S.down++;
      if (S.down > 4) {
        txt = 'TURNOVER ON DOWNS';
        sub = '';
        over = 1;
        endK = { kind: 'downs' };
      }
    }
    playEffect(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
  }
  if (kind === 'td') endK = { kind: 'td' };
  if (!over && S.clk <= 0 && !S.afterKR) {
    over = 1;
    sub = 'End of quarter';
    endK = { kind: 'clock' };
  }
  if (endK && !(kind === 'td')) S.lastEnd = endK;
  if (kind === 'td') S.lastEnd = { kind: 'td' };
  S.over2 = S.over2 || over;
  S.res = { t: S.t, txt, sub, ok };
  S.ph = 'res';
};
Q.next = function (S) {
  if (S.final) {
    S.over = true;
    return;
  }
  if (S.xpNext) {
    S.xpNext = 0;
    this.kickStart(S, 'xp');
    return;
  }
  if (S.afterKR) {
    S.afterKR = 0;
    S.res = null;
    this.setup(S);
    return;
  }
  if (S.cpuRes) {
    S.cpuRes = 0;
    S.res = null;
    S.M.pi++;
    return this.startPoss(S);
  }
  if (S.over2) {
    S.over2 = 0;
    S.res = null;
    return S.dpos ? this.possEndD(S) : this.possEnd(S);
  }
  this.setup(S);
};

// Football: the camera and the player with the ball
Q.camStep = function (S, dt) {
  const cam = S.cam;
  let fx = S.los,
    fy = MID,
    zt = 1,
    ax = 0.6;
  if (S.ph === 'live' || S.ph === 'res') {
    const B = S.ball;
    if (S.car && S.ph === 'live') {
      fx = S.car.x;
      fy = S.car.y;
      zt = 1.28;
      ax = S.kr ? 0.45 : 0.55;
    } else if (B) {
      const e = Math.min(1, B.t / B.dur);
      fx = B.x0 + (B.tx - B.x0) * e;
      fy = B.y0 + (B.ty - B.y0) * e;
      zt = B.kr ? 1.05 : 1.22;
      ax = 0.5;
    } else if (S.ph === 'live') {
      fx = S.los - 4;
      zt = 1.1;
      ax = 0.55;
    } else if (S.lastF) {
      fx = S.lastF[0];
      fy = S.lastF[1];
      zt = 1.2;
      ax = 0.5;
    }
  }
  if (S.ph === 'krpre') {
    fx = 70;
    ax = 0.5;
  }
  if (S.ph === 'cpu' || (S.ph === 'res' && S.cpuRes)) {
    fx = S.cpuX || 60;
    ax = 0.5;
    zt = 1;
  }
  const V2 = this.view(S);
  cam.z += (zt - cam.z) * Math.min(1, dt * 2.2);
  const vw2 = V2.VW / XP;
  let wx = Math.max(-3, Math.min(122 - vw2, fx - vw2 * ax));
  if (S.kk && (S.ph === 'kick' || (S.ph === 'res' && !S.cpuRes))) {
    const K = S.kk,
      fl = K.st === 'fly' ? Math.min(1, (S.t - K.t2) / 1.4) : 0;
    wx = Math.max(-3.5, Math.min(K.x + 7 - vw2, (K.x + 7 - vw2) * (1 - fl) + -3.5 * fl));
  }
  const wy = Math.max(0, Math.min(BH - V2.VH, FT + fy * YP - V2.VH * 0.55));
  cam.x += (wx - cam.x) * Math.min(1, dt * 3.2);
  cam.y += (wy - cam.y) * Math.min(1, dt * 3.2);
};
/* the ball carrier: runs on his own; swipes side-step, slow up or dive. Returns true when the play ended. */
Q.carry = function (S, dt, le) {
  const R = S.car;
  R.vx = -1;
  if (S.dpos && !R.ss && !R.dive) {
    let nd = null,
      nb = 2.4;
    S.D.forEach(D => {
      if (D.blk > S.t || D.x > R.x + 0.5) return;
      const k = Math.hypot(D.x - R.x, D.y - R.y);
      if (k < nb && Math.abs(D.y - R.y) < 1.6) {
        nb = k;
        nd = D;
      }
    });
    if (nd && S.rnd() < dt * 3.5) {
      let dir = nd.y > R.y ? -1 : 1;
      if (R.y + dir * 2.8 < 1 || R.y + dir * 2.8 > FH - 1) dir = -dir;
      R.ss = { t: S.t, d: dir };
    } else if (nd && nb < 1.2 && S.los - R.x > -1 && R.x - S.fd < 2 && S.rnd() < dt * 2) R.dive = S.t;
  }
  if (R.wait && !R.go) {
    if (S.t - S.knee < 1.3) {
      R.vx = 0;
      return false;
    }
    R.go = 1;
  }
  const base = R.r === 'RB' || R.r === 'KR' ? 6.6 + ST(S, 'RB') * 0.2 : 6.5 + (R.st || 3) * 0.13;
  if (R.dive) {
    R.x -= 10 * dt;
    if (S.t - R.dive > 0.35) {
      S.lastF = [R.x, R.y];
      this.end(S, S.kr ? 'kr' : 'gain', R.x);
      return true;
    }
  } else {
    const sp = R.slow && S.t - R.slow < 0.7 ? 4 : base;
    R.x -= sp * dt;
    if (R.ss) {
      const e = (S.t - R.ss.t) / 0.24;
      if (e < 1) R.y += (R.ss.d * 2.8 * dt) / 0.24;
      else R.ss = null;
    }
  }
  if (R.x <= 10) {
    S.lastF = [10, R.y];
    this.end(S, 'td', 10);
    return true;
  }
  if (R.y < 0.3 || R.y > FH - 0.3) {
    R.y = clamp(R.y, 0.3, FH - 0.3);
    S.lastF = [R.x, R.y];
    this.end(S, S.kr ? 'kr' : 'gain', R.x);
    return true;
  }
  if (
    (S.dpos || (!R.dive && !R.ss)) &&
    S.D.some(D => !(D.blk > S.t) && Math.hypot(D.x - R.x, (D.y - R.y) * 1.2) < 0.9)
  ) {
    S.lastF = [R.x, R.y];
    if (!S.kr && S.rnd() < 0.04) {
      this.end(S, 'fum', R.x);
      return true;
    }
    this.end(S, S.kr ? 'kr' : 'gain', R.x);
    return true;
  }
  return false;
};
Q.blocks = function (S, extra) {
  S.O.concat(extra || []).forEach(p => {
    if (p === S.car || p.bk || p.r === 'KR') return;
    let d = null,
      bd = 1.5;
    S.D.forEach(D => {
      if (D.bkd) return;
      const k = Math.hypot(D.x - p.x, D.y - p.y);
      if (k < bd) {
        bd = k;
        d = D;
      }
    });
    if (d) {
      p.bk = 1;
      d.bkd = 1;
      d.blk = S.t + (d.r === 'DL' ? 1.9 : 1.1) * (0.7 + S.rnd() * 0.6) * (0.75 + 0.08 * ST(S, 'OL'));
      d.by = p;
    }
  });
};

// Football: one step of the game
Q.step = function (S, dt) {
  if (S.paused) {
    S.t -= dt;
    return;
  }
  if (S.pop && S.t - S.pop.t > 3) {
    S.pop = S.popQ.shift() || null;
    if (S.pop) S.pop.t = S.t;
  }
  if (S.res) {
    if (S.t - S.res.t > (S.res.fin ? 3.2 : 1.9)) this.next(S);
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'krpre') {
    if (S.t - S.gr > 1.4) {
      if (S.live) this.koStart(S, () => this.setupKR(S));
      else this.setupKR(S);
    }
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'cpu') {
    this.cpuStep(S, dt);
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'pre') {
    if (S.dpos && S.t - S.gr > (S.plays ? 3 : 3.4)) {
      const P = S.cplan;
      if (P.fg) {
        const dist = S.los + 7;
        return this.end(S, 'fg', 0, S.rnd() < clamp(1.05 - (dist - 20) / 45, 0.3, 0.97));
      }
      if (P.punt) return this.end(S, 'punt');
      S.ph = 'live';
      S.snap = S.t;
      playEffect('tok');
    }
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'kick') {
    const K = S.kk;
    if (K.kind === 'punt' || K.kind === 'ko') {
      if (K.st !== 'fly' && S.t - (K.st === 'aim' ? K.t0 : K.t1) > 7) {
        if (K.st === 'aim') {
          K.off = 0;
          K.st = 'pow';
          K.t1 = S.t;
        } else {
          K.p = 0.4;
          K.st = 'fly';
          K.t2 = S.t;
          this.kFar(S);
        }
      }
      if (K.done && S.t - K.done > 0.9) {
        if (K.kind === 'punt') this.end(S, 'punt', S.los);
        else {
          const f = K.then;
          S.kk = null;
          f && f();
        }
      }
      this.camStep(S, dt);
      return;
    }
    if (K.st === 'fly' && S.t - K.t2 > 1.5) this.end(S, K.kind, 0, K.ok);
    this.camStep(S, dt);
    return;
  }
  const le = S.t - S.snap,
    B = S.ball;
  if (S.kr) {
    /* kickoff return */
    if (B && !S.car) {
      B.t += dt;
      mv(S.RB, B.tx, B.ty, 7, dt);
      S.D.forEach(D => mv(D, Math.min(B.tx - 4, D.x + 9), D.y + (B.ty - D.y) * 0.25, D.sp, dt));
      S.O.forEach(p => {
        if (p.r === 'KR') return;
        let d = null,
          bd = 1e9;
        S.D.forEach(D => {
          const k = Math.hypot(D.x - p.x, D.y - p.y);
          if (k < bd) {
            bd = k;
            d = D;
          }
        });
        if (d && p.x > d.x + 1.5) mv(p, d.x + 1, d.y, 4.2, dt);
      });
      if (B.t >= B.dur) {
        S.ball = null;
        S.car = S.RB;
        S.RB.x = B.tx;
        S.RB.y = B.ty;
        S.carT = le;
        if (B.tx > 110) {
          S.knee = S.t;
          S.car.wait = 1;
        }
        playEffect('thup');
      }
    } else if (S.car) {
      this.blocks(S);
      S.D.forEach(D => {
        if (D.blk > S.t) {
          if (D.by) mv(D.by, D.x + 0.9, D.y, 2, dt);
          D.vx = 0;
          return;
        }
        if (le - (S.carT || 0) < 0.2) return;
        mv(D, S.car.x - 1.6, S.car.y, D.sp, dt);
      });
      S.O.forEach(p => {
        if (p.r === 'KR' || p.bk) return;
        let d = null,
          bd = 1e9;
        S.D.forEach(D => {
          if (D.blk > S.t) return;
          const k = Math.hypot(D.x - p.x, D.y - p.y);
          if (k < bd) {
            bd = k;
            d = D;
          }
        });
        if (d) mv(p, d.x + 0.8, d.y, 4.6, dt);
      });
      if (this.carry(S, dt, le)) return;
    }
    this.camStep(S, dt);
    return;
  }
  if (S.dpos) this.cpuBrain(S, dt, le);
  /* QB: drop back, or hand off */
  const RB = S.RB;
  if (S.hoff && !S.car) {
    mv(RB, S.qb.x - 0.4, S.qb.y + 0.9, 6.5, dt);
    if (Math.hypot(RB.x - S.qb.x, RB.y - S.qb.y) < 1.3 || S.t - S.hoff > 0.6) {
      S.car = RB;
      S.carT = le;
      S.qb.hand = 1;
    }
  } else if (!B && !S.car && !S.thrown) mv(S.qb, S.los + 7, MID, 3.2, dt);
  else S.qb.vx = 0;
  /* receivers run their routes */
  S.E.forEach(R => {
    if (R === S.car || (S.hoff && R === RB)) return;
    if (B && B.who === R && B.t / B.dur > 0.3) {
      mv(R, B.tx, B.ty, R.sp, dt);
      return;
    }
    const [x, y] = posOn(R, le * R.sp);
    R.vx = x < R.x ? -1 : x > R.x ? 1 : 0;
    R.x = x;
    R.y = Math.max(0.6, Math.min(FH - 0.6, y));
  });
  /* line */
  const DL = S.D.filter(q => q.r === 'DL');
  S.O.forEach(p => {
    if (p.r !== 'OL') return;
    let d = null,
      bd = 1e9;
    DL.forEach(q => {
      const k = Math.abs(q.y - p.y);
      if (k < bd) {
        bd = k;
        d = q;
      }
    });
    if (!d) return;
    if (S.hoff) mv(p, d.x + 0.9, d.y, 2.6, dt);
    else if (!S.car) mv(p, Math.min(S.los + 3, d.x + 1.1), p.y + (d.y - p.y) * 0.5, 1.8, dt);
  });
  if (S.car || S.hoff) this.blocks(S, S.hoff ? [S.E[3]] : []);
  /* defense */
  const win = 0.8 + 0.12 * ST(S, 'OL');
  S.D.forEach(D => {
    if ((S.dpos || S.live) && D === S.uD && S.ufing) {
      D.blk = 0;
      mv(D, S.ufing.X, S.ufing.Y, D.sp * 1.08, dt);
      return;
    }
    if (D.blk > S.t) {
      if (D.by) mv(D.by, D.x + 0.9, D.y, 2, dt);
      D.vx = 0;
      return;
    }
    if (S.car) {
      if (le - (S.carT || 0) < 0.25) return;
      const R = S.car;
      let sp = D.r === 'DL' ? (S.hoff && le < 1.2 ? 1.4 : 4.2) : D.sp * 0.99;
      if (S.hoff && D.r === 'LB' && le < 0.7) sp = 1.5;
      mv(D, R.x - 1.6, R.y, sp, dt);
      return;
    }
    if (D.r === 'DL') {
      if (!B && !S.thrown) mv(D, S.qb.x, S.qb.y, D.win && le > win ? 4.3 : 1.0, dt);
      else D.vx = 0;
      return;
    }
    if (B && B.t / B.dur > 0.45 && ((D.man && D.man === B.who) || Math.hypot(D.x - B.tx, D.y - B.ty) < 6)) {
      mv(D, B.tx, B.ty, D.sp * 0.9, dt);
      return;
    }
    if (D.man) {
      const R = D.man;
      mv(D, R.x + 0.8, R.y + (R.y < MID ? 0.9 : -0.9), le < 0.4 ? 1 : D.sp, dt);
      return;
    }
    if (D.r === 'S') {
      const mine = S.E.filter(R => R.y < MID === D.y < MID);
      const deep = mine.reduce((m, R) => Math.min(m, R.x), 1e9);
      mv(D, Math.min(S.los - 12, deep - 4), D.y < MID ? 14 : 39, D.sp, dt);
    }
  });
  /* sack */
  if (!B && !S.car && !S.thrown && !S.hoff && DL.some(D => Math.hypot(D.x - S.qb.x, D.y - S.qb.y) < 1)) {
    S.lastF = [S.qb.x, S.qb.y];
    return this.end(S, 'sack', S.qb.x);
  }
  /* ball arrives */
  if (B && !S.car) {
    B.t += dt;
    if (B.t >= B.dur) {
      let best = null,
        bd = 2.4;
      S.E.forEach(R => {
        const d = Math.hypot(R.x - B.tx, R.y - B.ty);
        if (d < bd) {
          bd = d;
          best = R;
        }
      });
      let dd = 99;
      S.D.forEach(D => {
        dd = Math.min(dd, Math.hypot(D.x - B.tx, D.y - B.ty));
      });
      S.ball = null;
      S.lastF = [B.tx, B.ty];
      if ((S.dpos || S.live) && S.uD) {
        const ud = Math.hypot(S.uD.x - B.tx, S.uD.y - B.ty),
          jump = S.ujump && S.t - S.ujump < 0.8,
          reach = jump ? 2.1 : 1.2;
        if (ud < reach && (!best || ud <= bd + 0.4)) {
          if (S.rnd() < (jump ? 0.55 : 0.35)) return this.end(S, 'int', B.tx);
          return this.end(S, 'inc', S.los, 'BROKEN UP!');
        }
      }
      if (!best && S.dpos) return this.end(S, 'inc', S.los, 'THROWN AWAY');
      if (S.dpos && dd < Math.max(1.5, bd + 0.4) && S.rnd() < 0.5)
        return this.end(S, 'inc', S.los, dd < 1 ? 'BROKEN UP!' : 'INCOMPLETE');
      const wr = best ? best.st || 3 : 3,
        mor = ((S.cfg.morale || 60) - 60) / 400;
      if (best && (dd > bd - 0.25 - (wr - 3) * 0.15 - mor || S.rnd() < 0.22 + 0.03 * wr)) {
        S.car = best;
        best.x = B.tx;
        best.y = B.ty;
        S.carT = le;
        const air = B.x0 - B.tx;
        if (!S.dpos) this.record(S, 'pass', air, 'Longest pass (air)');
        if (!S.dpos && air >= 30) this.achieve(S, 'pass30');
        if (!S.dpos && air >= 50) this.achieve(S, 'pass50');
        playEffect('thup');
        if (best.x <= 10) return this.end(S, 'td', 10);
      } else if (S.dpos) return this.end(S, 'inc', S.los, dd < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
      else if (dd < 1 && S.rnd() < 0.28) return this.end(S, 'int', S.los);
      else return this.end(S, 'inc', S.los, dd < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
    }
  }
  if (S.car && this.carry(S, dt, le)) return;
  this.camStep(S, dt);
};

// Football: you play defense
/* DEFENSE: the computer has the ball, you control one defender */
const DNAMES = [
  'M.Cole',
  'A.Reyes',
  'K.Ford',
  'T.Banks',
  'S.Lopez',
  'J.Wade',
  'C.Ortiz',
  'P.Hunt',
  'D.Shaw',
  'R.Vance',
  'L.Park',
];
const ONAMES = {
  QB: 'K.Ward',
  RB: 'D.Hill',
  WR1: 'A.Grant',
  WR2: 'M.Stone',
  WR3: 'J.Price',
  TE: 'C.Burke',
  K: 'N.Fox',
  OL: 'Line',
  DEF: 'Defense',
};
Q.startDef = function (S, st) {
  if (st.kick && !st.kicked) {
    S.dpos = 1;
    S.O = [];
    S.D = [];
    S.E = [];
    S.qb = { x: 89, y: MID, hide: 1 };
    S.los = 75;
    S.fd = 65;
    S.down = 1;
    S.clk = 120;
    S.gr = S.t;
    S.kickNote = '';
    return this.koStart(S, () => {
      const d = S.koD || 60,
        yl = 65 - d;
      S.koD = 0;
      const ytg = yl <= 0 ? 75 : clamp(100 - (yl + 14 + Math.round(S.rnd() * 10)), 45, 90);
      this.startDef(S, { ytg, kicked: 1 });
      S.kickNote = yl <= 0 ? 'Touchback' : `Kickoff ${d} yds, returned to their ${100 - ytg}`;
    });
  }
  const r = S.rnd;
  S.dpos = 1;
  S.clk = 120;
  S.over2 = 0;
  S.gr = S.t;
  S.lastEnd = null;
  S.res = null;
  S.kr = 0;
  S.kk = null;
  let ytg = st.kick ? Math.round(62 + r() * 14) : Math.round(st.ytg);
  ytg = clamp(ytg, 5, 95);
  S.los = 10 + ytg;
  S.fd = Math.max(10, S.los - 10);
  S.down = 1;
  S.kickNote = st.kick ? `Kickoff: ball on their ${100 - ytg}` : '';
  this.setup(S);
};
Q.possEndD = function (S) {
  const L = S.lastEnd || { kind: 'punt' };
  let nx;
  if (L.kind === 'td' || L.kind === 'fg') nx = { kick: 1 };
  else if (L.kind === 'punt') {
    const land = S.los - 40;
    nx = { los: land <= 10 ? 90 : clamp(120 - land, 20, 95) };
  } else if (L.kind === 'int' || L.kind === 'fum') nx = { los: clamp(Math.round(120 - (L.x || S.los)), 12, 105) };
  else nx = { los: clamp(Math.round(120 - S.los), 12, 105) };
  S.dpos = 0;
  S.uD = null;
  S.M.pi++;
  S.M.next = nx;
  this.startPoss(S);
};
Q.planD = function (S) {
  const r = S.rnd,
    tg = S.los - S.fd,
    short = tg <= 3;
  if (S.down === 4) {
    if (S.los <= 45) return { fg: 1 };
    if (tg <= 2 && S.los <= 65 && r() < 0.6) return { run: r() < 0.6 };
    return { punt: 1 };
  }
  return { run: r() < (short ? 0.6 : 0.42), t: 1.3 + r() * 1.4 };
};
Q.cpuBrain = function (S, dt, le) {
  const P = S.cplan;
  if (S.car || S.ball || S.thrown || S.hoff) return;
  if (P.run) {
    if (le > 0.12) {
      S.hoff = S.t;
      S.run = 1;
    }
    return;
  }
  const pressed = S.D.some(D => D.r === 'DL' && Math.hypot(D.x - S.qb.x, D.y - S.qb.y) < 1.8);
  if (le < 0.7 || (le < P.t && !pressed)) return;
  let best = null,
    bs = -1e9,
    bsep = 0;
  S.E.forEach(R => {
    const sep = Math.min(...S.D.map(D => Math.hypot(D.x - R.x, D.y - R.y)));
    const sc = sep * 2 + (S.los - R.x) * 0.12 + (R.x <= S.fd ? 1.5 : 0);
    if (sc > bs) {
      bs = sc;
      best = R;
      bsep = sep;
    }
  });
  if (!best) return;
  if (bsep < 1.5 && le < 2.9 && !pressed) return;
  const off = S.M.op.off || 3,
    er = Math.max(0.5, 1.9 - 0.22 * off);
  let tx = best.x,
    ty = best.y,
    dur = 0.5;
  if (bsep < 1.2 && le > 2.9 && S.rnd() < 0.5) {
    tx = S.qb.x - 12;
    ty = S.qb.y < MID ? 0.4 : FH - 0.4;
    best = null;
  } else
    for (let k = 0; k < 2; k++) {
      const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
      dur = 0.34 + d / 25;
      const [fx, fy] = posOn(best, (le + dur) * best.sp);
      tx = fx;
      ty = clamp(fy, 0.6, FH - 0.6);
    }
  tx += (S.rnd() - 0.5) * 2 * er;
  ty = clamp(ty + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
  S.ball = { x0: S.qb.x, y0: S.qb.y, tx, ty, t: 0, dur: 0.34 + d / 25, who: best };
  S.thrown = S.t;
  playEffect('whoosh', { vol: 0.45 });
};
Q.endD = function (S, kind, x, extra) {
  const le = S.snap ? S.t - S.snap : 0;
  S.plays++;
  S.aim = null;
  const OPN = String(S.M.op.name).toUpperCase();
  if (kind === 'gain' || kind === 'sack' || kind === 'fum') {
    const P = S.car || S.qb;
    if (!(P.y < 0.4 || P.y > FH - 0.4)) {
      P.fell = 1;
      let n = null,
        nb = 2.2;
      S.D.forEach(D => {
        const k = Math.hypot(D.x - P.x, D.y - P.y);
        if (k < nb) {
          nb = k;
          n = D;
        }
      });
      if (n) n.fell = 1;
    }
  }
  const used = ['td', 'fg', 'punt'].includes(kind) ? 0 : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
  S.clk = Math.max(0, S.clk - used);
  let txt = '',
    sub = '',
    ok = 0,
    over = 0,
    endK = null;
  if (kind === 'td') {
    const xp = S.rnd() < 0.94 ? 1 : 0;
    S.M.sc[1] += 6 + xp;
    txt = `${OPN} TOUCHDOWN`;
    sub = xp ? '+7' : '+6, extra point missed';
    over = 1;
    endK = { kind: 'td' };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'int') {
    txt = 'INTERCEPTED!';
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endK = { kind: 'int', x: x || S.los };
    this.achieve(S, 'pick1');
    playEffect('clunk');
    gnImpact('win');
  } else if (kind === 'fum') {
    txt = 'FUMBLE RECOVERED!';
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endK = { kind: 'fum', x };
    playEffect('clunk');
  } else if (kind === 'punt') {
    txt = `${OPN} PUNT`;
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endK = { kind: 'punt' };
  } else if (kind === 'fg') {
    if (extra) {
      S.M.sc[1] += 3;
      txt = `${OPN} FIELD GOAL`;
      sub = `+3 from ${S.los + 7} yds`;
    } else {
      txt = 'FIELD GOAL MISSED';
      sub = 'Your ball';
      ok = 1;
    }
    over = 1;
    endK = extra ? { kind: 'fg' } : { kind: 'downs' };
  } else {
    const nx = kind === 'inc' ? S.los : Math.min(109, x),
      g = S.los - nx;
    if (kind === 'sack') {
      txt = 'SACK!';
      sub = Math.round(-g) + ' YDS';
      ok = 1;
      this.achieve(S, 'sack1');
      playEffect('clunk');
    } else if (kind === 'inc') {
      txt = extra || 'INCOMPLETE';
      ok = 1;
    } else {
      txt = g >= 0 ? 'GAIN OF ' + Math.round(g) : 'LOSS OF ' + Math.round(-g);
      ok = g <= 2;
    }
    S.los = nx;
    if (kind === 'gain' && nx <= S.fd) {
      S.down = 1;
      S.fd = Math.max(10, nx - 10);
      txt = 'FIRST DOWN';
      sub = `${S.M.op.name} +${Math.round(g)} yds`;
      ok = 0;
    } else {
      S.down++;
      if (S.down > 4) {
        txt = 'TURNOVER ON DOWNS';
        sub = 'Your ball';
        ok = 1;
        over = 1;
        endK = { kind: 'downs' };
        this.achieve(S, 'stop4');
      }
    }
    playEffect(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
  }
  if (!over && S.clk <= 0) {
    over = 1;
    sub = 'End of quarter';
    endK = { kind: 'clock' };
  }
  if (endK) S.lastEnd = endK;
  S.over2 = S.over2 || over;
  S.res = { t: S.t, txt, sub, ok };
  S.ph = 'res';
};

// Football: the field and the players on it
/* drawing */
let WB = null,
  FBUF = null;
const T = (b, s, x, y, sz, col, al, sh) => {
  b.font = `${sz}px Press Start`;
  b.textAlign = al || 'left';
  b.textBaseline = 'middle';
  if (sh) {
    b.fillStyle = sh;
    b.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  }
  b.fillStyle = col;
  b.fillText(s, Math.round(x), Math.round(y));
};
const lab = X => {
  const m = X - 10;
  return String(m <= 50 ? m : 100 - m);
};
function logo(b, x, y, flip) {
  b.save();
  b.translate(Math.round(x), Math.round(y));
  if (flip) b.rotate(Math.PI);
  b.font = '12px Press Start';
  b.textAlign = 'center';
  b.textBaseline = 'middle';
  b.fillStyle = '#1E4FB0';
  for (const [ox, oy] of [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
  ])
    b.fillText('LGN', ox, oy);
  b.fillStyle = '#E9F0E4';
  b.fillText('LGN', 0, 0);
  b.fillStyle = '#8F969E';
  b.beginPath();
  b.arc(-1, -2, 5, 0, 7);
  b.fill();
  b.fillStyle = '#B9BEC5';
  b.fillRect(-4, -5, 4, 2);
  b.restore();
}
function tgtR(S) {
  const Tg = Q.tgt(S);
  if (!Tg) return (S.ball && S.ball.who) || null;
  let best = null,
    bd = 8;
  S.E.forEach(R => {
    const d = Math.hypot(R.x - Tg[0], R.y - Tg[1]);
    if (d < bd) {
      bd = d;
      best = R;
    }
  });
  return best;
}
const playLines = S =>
  !S.kr &&
  S.ph !== 'krpre' &&
  S.ph !== 'cpu' &&
  S.ph !== 'kick' &&
  !S.cpuRes &&
  !(S.kk && S.kk.kind === 'xp') &&
  !S.final;
function world(b, S, t, V) {
  const cx = Math.round(S.cam.x * XP),
    cy = Math.round(S.cam.y),
    X = x => Math.round(x * XP) - cx,
    Y = y => Math.round(FT + y * YP) - cy,
    W = V.VW,
    H = V.VH;
  b.fillStyle = C.side;
  b.fillRect(0, 0, W, H);
  b.drawImage(crowd(), -100 - cx, -cy);
  for (let k = 0; k < 44; k++) {
    const x = 28 * XP + k * 13.5 + (k % 3) * 3,
      sx = Math.round(x) - cx,
      sy = 52 - (k % 2) * 2 - cy;
    if (sx < -10 || sx > W + 10) continue;
    const tm = k % 11 === 5 ? 'coach' : k % 13 === 7 ? 'ref' : 'o';
    drawP(b, k % 4 === 1 ? 'cr' : 'st', tm, k, k % 2 === 0, sx, sy);
  }
  for (const tx of [36, 60, 84]) {
    const sx = Math.round(tx * XP) - cx,
      sy = 44 - cy;
    b.fillStyle = '#F07D12';
    b.fillRect(sx, sy, 18, 5);
    b.fillStyle = '#FFB04A';
    b.fillRect(sx, sy, 18, 1);
    b.fillStyle = '#fff';
    b.fillRect(sx + 3, sy + 2, 12, 1);
    b.fillStyle = '#F07D12';
    b.fillRect(sx + 2, sy - 5, 3, 5);
    b.fillRect(sx + 13, sy - 5, 3, 5);
  }
  for (let x = 10; x < 110; x += 5) {
    const u = X(x);
    if (u > W || u + 50 < 0) continue;
    b.fillStyle = ((x - 10) / 5) % 2 ? C.g2 : C.g1;
    b.fillRect(u, Y(0), X(x + 5) - u, Y(FH) - Y(0));
  }
  for (const [x0, pl, nm] of [
    [0, CUR.d, S.dpos ? S.M.my.name : S.M.op.name],
    [110, CUR.o, S.dpos ? S.M.op.name : S.M.my.name],
  ]) {
    const u = X(x0),
      w = X(x0 + 10) - u;
    if (u > W || u + w < 0) continue;
    b.fillStyle = PAL[pl].J;
    b.fillRect(u, Y(0), w, Y(FH) - Y(0));
    b.save();
    b.translate(u + w / 2, Y(MID));
    b.rotate(x0 ? Math.PI / 2 : -Math.PI / 2);
    T(b, String(nm).toUpperCase().slice(0, 12), 0, 0, 11, '#F2F2F2', 'center', 'rgba(0,0,0,.35)');
    b.restore();
  }
  b.fillStyle = C.line;
  b.fillRect(X(0), Y(0) - 2, X(120) - X(0), 2);
  b.fillRect(X(0), Y(FH), X(120) - X(0), 2);
  b.fillRect(X(0) - 1, Y(0), 2, Y(FH) - Y(0));
  b.fillRect(X(120) - 1, Y(0), 2, Y(FH) - Y(0));
  for (let x = 10; x <= 110; x += 5) {
    const u = X(x);
    if (u < -2 || u > W + 2) continue;
    b.fillRect(u, Y(0), 1, Y(FH) - Y(0) + 1);
  }
  for (let x = 11; x < 110; x++) {
    if (x % 5 === 0) continue;
    const u = X(x);
    if (u < -2 || u > W + 2) continue;
    b.fillRect(u, Y(0) + 1, 1, 3);
    b.fillRect(u, Y(FH) - 3, 1, 3);
    b.fillRect(u, Y(FH * 0.41), 1, 3);
    b.fillRect(u, Y(FH * 0.59) - 1, 1, 3);
  }
  b.font = '25px Georgia,"Times New Roman",serif';
  b.textAlign = 'center';
  b.textBaseline = 'middle';
  for (let x = 20; x <= 100; x += 10) {
    const u = X(x);
    if (u < -40 || u > W + 40) continue;
    const s = lab(x),
      m = x - 10,
      ar = m < 50 ? -1 : m > 50 ? 1 : 0;
    for (const [yy, fl] of [
      [FH * 0.17, 1],
      [FH * 0.83, 0],
    ]) {
      const v = Y(yy);
      b.fillStyle = C.line;
      b.save();
      b.translate(u, v);
      if (fl) b.rotate(Math.PI);
      b.fillText(s, 0, 1);
      b.restore();
      if (ar) {
        const ax = u + ar * 21;
        b.beginPath();
        b.moveTo(ax + ar * 3, v);
        b.lineTo(ax, v - 2);
        b.lineTo(ax, v + 2);
        b.fill();
        b.fillRect(u - ar * 21 - 1, v - 1, 2, 2);
      } else {
        b.fillRect(u - 23, v - 1, 2, 2);
        b.fillRect(u + 21, v - 1, 2, 2);
      }
    }
  }
  for (const x of [35, 85]) {
    const u = X(x);
    if (u < -50 || u > W + 50) continue;
    logo(b, u, Y(FH * 0.11), 1);
    logo(b, u, Y(FH * 0.89), 0);
  }
  if (playLines(S)) {
    b.fillStyle = '#2F5FE0';
    b.fillRect(X(S.los), Y(0), 1, Y(FH) - Y(0));
    if (S.fd > 10) {
      b.fillStyle = '#F2E21B';
      b.fillRect(X(S.fd), Y(0), 1, Y(FH) - Y(0));
    }
  }
  for (let x = -(cx % 12); x < W; x += 12) {
    b.fillStyle = '#F2F2E0';
    b.fillRect(x, Y(FH) + 9, 7, 1);
    b.fillStyle = '#E0C21B';
    b.fillRect(x + 3, Y(FH) + 12, 7, 1);
  }
  if (playLines(S))
    for (const x of [S.los, S.fd]) {
      if (x <= 10) continue;
      const u = X(x),
        v = Y(FH) + 10;
      b.fillStyle = '#E8701A';
      b.fillRect(u - 2, v - 3, 5, 5);
      b.fillStyle = '#5A2A08';
      b.fillRect(u - 1, v - 2, 3, 1);
    }
  if (
    S.kk &&
    S.kk.kind !== 'punt' &&
    S.kk.kind !== 'ko' &&
    (S.ph === 'kick' || (S.ph === 'res' && !S.cpuRes && !S.afterKR))
  ) {
    worldKick(b, S, t, X, Y);
    postsDraw(b, X, Y, W);
    return;
  }
  if (S.ph === 'pre' && vRole(S) === 'o') {
    S.E.forEach(R => {
      const pts = pathOf(R),
        col = R.r === 'RB' ? '#5B8CFF' : '#4CDB5A';
      b.strokeStyle = col;
      b.fillStyle = col;
      b.lineWidth = 2;
      b.beginPath();
      pts.forEach(([x, y], i) => {
        const u = X(x) + 0.5,
          v = Y(y) - 4;
        i ? b.lineTo(u, v) : b.moveTo(u, v);
      });
      b.stroke();
      const n = pts.length,
        [x1, y1] = pts[n - 1],
        [x0, y0] = pts[n - 2],
        a = Math.atan2((y1 - y0) * YP, (x1 - x0) * XP),
        ex = X(x1) + 0.5,
        ey = Y(y1) - 4;
      b.beginPath();
      b.moveTo(ex + Math.cos(a) * 4, ey + Math.sin(a) * 4);
      b.lineTo(ex + Math.cos(a + 2.3) * 4, ey + Math.sin(a + 2.3) * 4);
      b.lineTo(ex + Math.cos(a - 2.3) * 4, ey + Math.sin(a - 2.3) * 4);
      b.fill();
    });
  }
  if (S.RB && !S.kr && vRole(S) === 'o' && (S.ph === 'pre' || (S.ph === 'live' && S.hoff && !S.car))) {
    const u = X(S.RB.x),
      v = Y(S.RB.y) - 8,
      pul = 1 + Math.sin(t / 160) * 0.08;
    b.strokeStyle = '#5B8CFF';
    b.lineWidth = 2;
    b.beginPath();
    b.arc(u + 0.5, v, 11 * pul, 0, 7);
    b.stroke();
  }
  const fr = Math.floor(t / 120) % 2 ? 'ra' : 'rb',
    L = [],
    moving = p => Math.abs(p.vx || 0) > 0.1,
    lv = S.ph === 'live';
  const put = (p, tm, flip, pose) => L.push([p.y, () => drawP(b, pose, tm, p.sk || 0, flip, X(p.x), Y(p.y))]);
  S.O.forEach(p =>
    put(
      p,
      'o',
      (p.vx || 0) > 0.1,
      p.fell
        ? 'dn'
        : p.r === 'OL' && !S.kr
          ? 'cr'
          : S.ph === 'pre'
            ? 'st'
            : lv && (moving(p) || p === S.car)
              ? fr
              : 'st',
    ),
  );
  S.D.forEach(p =>
    put(
      p,
      'd',
      !((p.vx || 0) < -0.1),
      p.fell ? 'dn' : S.ph === 'pre' ? (p.r === 'DL' ? 'cr' : 'st') : lv && moving(p) ? fr : 'st',
    ),
  );
  if (!S.qb.hide)
    L.push([
      S.qb.y,
      () => {
        const u = X(S.qb.x),
          v = Y(S.qb.y);
        drawP(b, S.qb.fell ? 'dn' : moving(S.qb) && !S.aim && lv ? fr : 'st', 'o', 0, false, u, v);
        if (S.aim) {
          b.fillStyle = SKIN[0];
          b.fillRect(u + 2, v - 19, 2, 4);
          b.fillStyle = '#7A3E14';
          b.fillRect(u + 1, v - 22, 4, 3);
        }
      },
    ]);
  L.sort((a, c) => a[0] - c[0]).forEach(f => f[1]());
  const TG = tgtR(S);
  S.E.forEach(R => {
    const u = X(R.x),
      v = Y(R.y);
    if (S.ph === 'pre' && R.r === 'WR' && vRole(S) === 'o') T(b, R.tg, u + 6, v - 11, 6, '#111', 'left');
    if (vRole(S) === 'o' && ((S.ph === 'pre' && R.star) || TG === R)) {
      b.fillStyle = '#FFE14A';
      b.fillRect(u - 1, v - 25, 3, 3);
      b.fillRect(u - 3, v - 24, 7, 1);
      b.fillRect(u - 2, v - 22, 2, 1);
      b.fillRect(u + 1, v - 22, 2, 1);
    }
  });
  if ((S.dpos || S.live) && S.uD && !S.res && !S.kr && S.D.includes(S.uD)) {
    const D = S.uD,
      u = X(D.x),
      v = Y(D.y),
      bob = Math.round(Math.sin(t / 140));
    b.strokeStyle = '#FFE14A';
    b.lineWidth = 1;
    b.beginPath();
    b.ellipse(u + 0.5, v, 9, 3.5, 0, 0, 7);
    b.stroke();
    b.fillStyle = '#FFE14A';
    b.beginPath();
    b.moveTo(u - 3, v - 27 + bob);
    b.lineTo(u + 4, v - 27 + bob);
    b.lineTo(u + 0.5, v - 22 + bob);
    b.fill();
    if (S.ufing) {
      b.fillStyle = 'rgba(255,225,74,.5)';
      b.fillRect(X(S.ufing.X) - 2, Y(S.ufing.Y) - 1, 5, 3);
    }
  }
  if (S.car && lv) {
    const R = S.car,
      u = X(R.x),
      v = Y(R.y);
    b.strokeStyle = 'rgba(255,255,255,.85)';
    b.lineWidth = 1;
    b.beginPath();
    b.ellipse(u + 0.5, v, 8, 3, 0, 0, 7);
    b.stroke();
    if (!S.kr) {
      const g = Math.round(S.los - R.x);
      T(b, `${g}y`, u, v - 26, 7, '#111', 'center');
    }
  }
  const B = S.ball;
  if (B) {
    const e = Math.min(1, B.t / B.dur),
      x = B.x0 + (B.tx - B.x0) * e,
      y = B.y0 + (B.ty - B.y0) * e,
      zz = Math.sin(e * Math.PI) * (B.kr ? 70 : 10 + Math.hypot(B.tx - B.x0, B.ty - B.y0) * 0.9),
      u = X(x),
      v = Y(y);
    b.fillStyle = 'rgba(0,0,0,.3)';
    b.fillRect(u - 2, v - 1, 4, 2);
    b.fillStyle = '#7A3E14';
    b.fillRect(u - 2, Math.round(v - 12 - zz), 5, 3);
    b.fillStyle = '#fff';
    b.fillRect(u, Math.round(v - 11 - zz), 1, 1);
  }
  if (S.aim) {
    const z = S.cam.z,
      qu = X(S.qb.x),
      qv = Y(S.qb.y) - 9,
      ddx = (S.aim.b.bx - S.aim.a.bx) / z,
      ddy = (S.aim.b.by - S.aim.a.by) / z,
      dl = Math.hypot(ddx, ddy),
      cap = dl > 34 ? 34 / dl : 1,
      dx = Math.round(ddx * cap),
      dy = Math.round(ddy * cap);
    b.strokeStyle = '#fff';
    b.lineWidth = 2;
    b.beginPath();
    b.moveTo(qu, qv);
    b.lineTo(qu + dx, qv + dy);
    b.stroke();
    b.fillStyle = '#fff';
    b.fillRect(qu + dx - 2, qv + dy - 2, 5, 5);
    const Tg = Q.tgt(S);
    if (Tg) {
      const tu = X(Tg[0]),
        tv = Y(Tg[1]),
        D = Math.hypot(tu - qu, tv - qv),
        n = Math.max(6, Math.round(D / 7));
      for (let i = 1; i < n; i++) {
        const e = i / n,
          u = qu + (tu - qu) * e,
          v = qv + (tv - qv) * e - Math.sin(e * Math.PI) * Math.min(30, D * 0.18);
        b.fillRect(Math.round(u) - 1, Math.round(v) - 1, 2, 2);
      }
      b.strokeStyle = 'rgba(255,255,255,.9)';
      b.lineWidth = 1;
      b.beginPath();
      b.ellipse(tu + 0.5, tv, 8, 3.5, 0, 0, 7);
      b.stroke();
    }
  }
  postsDraw(b, X, Y, W);
}
function postsDraw(b, X, Y, W) {
  for (const x0 of [0, 120]) {
    const u = X(x0) + (x0 ? 3 : -4),
      v = Y(MID);
    if (u < -20 || u > W + 20) continue;
    b.fillStyle = '#1E4FB0';
    b.fillRect(u - 1, v + 2, 3, 10);
    b.fillStyle = '#F2D21B';
    b.fillRect(u, v - 34, 2, 36);
    b.fillRect(u - 1, Y(MID - POST) - 30, 4, 2);
    b.fillRect(u - 1, Y(MID + POST) - 30, 4, 2);
    b.fillRect(u, Y(MID - POST) - 30, 2, Y(MID + POST) - Y(MID - POST));
  }
}
function worldKick(b, S, t, X, Y) {
  const K = S.kk,
    sx = X(K.x),
    sy = Y(MID);
  b.fillStyle = 'rgba(255,255,255,.10)';
  b.beginPath();
  b.moveTo(sx, sy);
  b.lineTo(X(0), Y(MID - POST));
  b.lineTo(X(0), Y(MID + POST));
  b.fill();
  if (K.st === 'aim' || K.st === 'pow') {
    const off = K.st === 'aim' ? Q.kOff(S) : K.off,
      ex = X(0);
    b.fillStyle = 'rgba(255,255,255,.45)';
    b.beginPath();
    b.moveTo(sx - 4, sy);
    b.lineTo(ex, Y(MID + off - 1.2));
    b.lineTo(ex, Y(MID + off + 1.2));
    b.fill();
    b.fillStyle = '#fff';
    b.fillRect(ex - 3, Y(MID + off) - 1, 6, 3);
  }
  drawP(b, 'cr', 'o', 2, false, sx - 2, sy + 2);
  drawP(b, K.st === 'fly' ? 'ra' : 'st', 'o', 4, false, sx + 9 + (K.st === 'fly' ? -6 : 0), sy + 1);
  if (K.st !== 'fly') {
    b.fillStyle = '#7A3E14';
    b.fillRect(sx - 3, sy - 8, 4, 3);
  } else {
    const e = Math.min(1, (S.t - K.t2) / 1.4),
      reach = K.short ? 0.72 : 1.05,
      x = K.x - K.x * reach * e,
      y = MID + K.fin * e,
      zz = Math.sin(Math.min(1, e / reach) * Math.PI * (K.short ? 1 : 0.62)) * (30 + K.dist * 0.6),
      u = X(x),
      v = Y(y);
    b.fillStyle = 'rgba(0,0,0,.3)';
    b.fillRect(u - 2, v - 1, 4, 2);
    b.fillStyle = '#7A3E14';
    b.fillRect(u - 2, Math.round(v - 6 - zz), 5, 3);
  }
}

// Football: the score, the messages and the kick meter
const qn = ['1st', '2nd', '3rd', '4th'],
  mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const togo = S => (S.fd <= 10 ? 'Goal' : Math.max(1, Math.round(S.los - S.fd)));
let MSG = null;
function box(d, s, x, y, sz, col) {
  if (MSG) {
    MSG.push({ k: 'box', s, col });
    return;
  }
  d.font = `${sz}px Press Start`;
  const w = Math.round(d.measureText(s).width + sz * 1.6),
    h = Math.round(sz * 2.2);
  x = Math.round(x - w / 2);
  y = Math.round(y - h / 2);
  d.fillStyle = '#000';
  d.fillRect(x, y, w, h);
  T(d, s, x + w / 2, y + h / 2 + 1, sz, col || '#fff', 'center');
}
function band(d, W, s, sub, col) {
  if (MSG) {
    MSG.push({ k: 'band', s, sub, col });
    return;
  }
  const h = sub ? 40 : 30,
    y = Math.round(BH * 0.46 - h / 2);
  d.fillStyle = 'rgba(8,12,6,.78)';
  d.fillRect(0, y, W, h);
  T(d, s, W / 2, y + (sub ? 14 : h / 2 + 1), s.length > 18 ? 11 : 14, col || '#fff', 'center', '#000');
  if (sub) T(d, sub, W / 2, y + 31, 7, '#DDE8D0', 'center');
}
function blueBtn(d, B, s) {
  d.fillStyle = '#fff';
  d.fillRect(B.x - B.w / 2 - 2, B.y - B.h / 2 - 2, B.w + 4, B.h + 4);
  d.fillStyle = '#2A62E8';
  d.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
  d.fillStyle = '#1846B8';
  d.fillRect(B.x - B.w / 2, B.y + B.h / 2 - 3, B.w, 3);
  T(d, s, B.x, B.y, 7, '#fff', 'center');
}
function dialog(d, W, q, b0, b1) {
  if (MSG) {
    MSG.push({ k: 'dlg', s: q, b0, b1 });
    return;
  }
  d.fillStyle = 'rgba(255,255,255,.45)';
  d.fillRect(0, 15, W, BH - 15);
  d.font = '7px Press Start';
  const bw = Math.round(d.measureText(q).width + 20);
  d.fillStyle = '#fff';
  d.fillRect(W / 2 - bw / 2 - 2, BH * 0.42 - 14, bw + 4, 28);
  d.fillStyle = '#2A62E8';
  d.fillRect(W / 2 - bw / 2, BH * 0.42 - 12, bw, 24);
  T(d, q, W / 2, BH * 0.42, 7, '#fff', 'center');
  if (b0) blueBtn(d, BTN(W, 0), b0);
  if (b1) blueBtn(d, BTN(W, 1), b1);
}
function hud(d, S, W) {
  d.fillStyle = '#000';
  d.fillRect(0, 0, W, 15);
  if (S.live) {
    const [a, b] = hostPts(S),
      hn = S.persp ? S.M.op.name : S.M.my.name,
      gn = S.persp ? S.M.my.name : S.M.op.name;
    T(d, `${abbr(hn)} ${a}  ${abbr(gn)} ${b}`, 30, 8, 8, '#fff');
  } else T(d, `${abbr(S.M.my.name)} ${myPts(S)}  ${abbr(S.M.op.name)} ${opPts(S)}`, 30, 8, 8, '#fff');
  const q = qtr(S);
  T(d, `${q > 4 ? 'OT' : qn[q - 1] + ' Qtr'} ${mmss(S.clk)}`, W * 0.5 - 8, 8, 8, '#fff', 'center');
  if (playLines(S))
    T(d, `${vRole(S) === 'd' ? 'D · ' : ''}${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W - 10, 8, 8, '#fff', 'right');
  if (S.ph === 'cpu' || (S.cpuRes && S.res)) return;
  const nm =
    vRole(S) === 'd' && S.uD && !S.kr
      ? `${S.uD.nm} [${S.uD.r}] · YOU`
      : S.kk
        ? `${S.ros.K.n} [K]`
        : S.car
          ? `${S.car.nm} [${S.car.r}]`
          : S.kr
            ? `${S.ros.RB.n} [KR]`
            : `${S.ros.QB.n} [QB]`;
  d.fillStyle = '#F2D21B';
  d.beginPath();
  d.arc(12, BH - 9, 4.5, 0, 7);
  d.fill();
  d.fillStyle = '#111';
  d.fillRect(10, BH - 11, 1, 1);
  d.fillRect(13, BH - 11, 1, 1);
  d.fillRect(10, BH - 8, 4, 1);
  T(d, nm, 21, BH - 8, 7, '#111', 'left');
}
function kickHud(d, S, W) {
  const K = S.kk;
  if (!K || S.res || S.ph !== 'kick' || K.done) return;
  const bw = 110,
    bx = Math.round(W / 2 - bw / 2),
    by = 20,
    [g0, g1] = Q.kZone(S);
  d.fillStyle = '#000';
  d.fillRect(bx - 2, by - 2, bw + 4, 14);
  d.fillStyle = '#E02424';
  d.fillRect(bx, by, Math.round(bw * g0), 10);
  d.fillStyle = '#2BD12B';
  d.fillRect(bx + Math.round(bw * g0), by, Math.round(bw * (g1 - g0)), 10);
  d.fillStyle = '#000';
  d.fillRect(bx + Math.round(bw * g1), by, bw - Math.round(bw * g1), 10);
  if (K.st !== 'aim') {
    const p = K.st === 'pow' ? Q.kPow(S) : K.p;
    d.fillStyle = '#fff';
    d.fillRect(bx + Math.round(bw * p) - 1, by - 3, 3, 16);
  }
  const kr0 = K.kind === 'ko' ? 'd' : 'o',
    vr0 = vRole(S);
  if (vr0 !== 'tv' && vr0 !== kr0) box(d, 'Their kick', W * 0.48, BH - 30, 7);
  else if (K.st === 'aim') box(d, 'Tap to set direction', W * 0.48, BH - 30, 7);
  else if (K.st === 'pow') box(d, 'Tap to set power', W * 0.48, BH - 30, 7);
  box(
    d,
    K.kind === 'xp'
      ? 'EXTRA POINT'
      : K.kind === 'punt'
        ? K.res
          ? `PUNT ${K.res} YARDS`
          : 'PUNT'
        : K.kind === 'ko'
          ? K.res
            ? `KICKOFF ${K.res} YARDS`
            : 'KICKOFF'
          : `FIELD GOAL ${K.dist} YDS`,
    W * 0.48,
    BH * 0.3,
    7,
    '#FFE14A',
  );
}

// Football: draws the game
Q.draw = function (c, S, t) {
  const G = geo(S),
    V = this.view(S);
  if (S.dpos) {
    CUR.o = S.M.op.pal;
    CUR.d = S.M.my.pal;
  } else {
    CUR.o = S.M.my.pal;
    CUR.d = S.M.op.pal;
  }
  const VR = vRole(S);
  if (!WB) WB = document.createElement('canvas');
  if (WB.width !== V.VW || WB.height !== V.VH) {
    WB.width = V.VW;
    WB.height = V.VH;
  }
  if (!FBUF) FBUF = document.createElement('canvas');
  if (FBUF.width !== V.W || FBUF.height !== BH) {
    FBUF.width = V.W;
    FBUF.height = BH;
  }
  MSG = S.drawnIn3d ? [] : null;
  const b = WB.getContext('2d');
  b.imageSmoothingEnabled = false;
  b.setTransform(1, 0, 0, 1, 0, 0);
  if (!S.drawnIn3d) world(b, S, t, V);
  const d = FBUF.getContext('2d');
  d.imageSmoothingEnabled = false;
  d.setTransform(1, 0, 0, 1, 0, 0);
  d.drawImage(WB, 0, 0, V.VW, V.VH, 0, 0, V.VW * V.z, V.VH * V.z);
  if (!S.drawnIn3d) {
    hud(d, S, V.W);
    kickHud(d, S, V.W);
  }
  const W = V.W;

  if (S.ph === 'krpre')
    band(
      d,
      W,
      S.live ? `${String(S.M.op.name).toUpperCase()} KICKS OFF` : 'GET READY!',
      `${qtr(S) > 4 ? 'Overtime' : qn[qtr(S) - 1] + ' quarter'} · kickoff${S.live && S.M.last ? ' · ' + S.M.last : ''}`,
    );
  if (S.kr && S.knee && S.car && !S.car.go && S.t - S.knee < 1.3)
    box(d, 'Tap to take a knee', W * 0.46, BH - 30, 7, '#FFE14A');
  if (S.ph === 'cpu' && S.cpu) {
    const i = Math.min(S.cpu.msgs.length - 1, Math.floor((S.t - S.cpu.t0) / 1.5));
    box(d, S.cpu.msgs[i], W * 0.46, BH * 0.42, 7);
  }
  if (S.ph === 'pre' && VR === 'd') {
    if (S.t - S.gr < 1.4)
      band(d, W, 'DEFENSE', S.kickNote || `${S.live ? S.M.my.name : S.M.op.name} ${S.live ? 'has' : 'have'} the ball`);
    else {
      box(d, `${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W * 0.46, BH * 0.76, 7);
      box(d, S.plays < 3 ? 'SWITCH on the phone picks your defender' : 'Defense', W / 2, BH - 30, 6, '#FFE14A');
    }
  } else if (S.ph === 'pre') {
    if (S.t - S.gr < 1.4) band(d, W, 'GET READY!', '');
    else if (S.dlg)
      dialog(
        d,
        W,
        S.dlg === 'fg' ? 'Kick a field goal or play 4th down?' : 'Play 4th down or punt?',
        '4TH DOWN',
        S.dlg === 'fg' ? 'FIELD GOAL' : 'PUNT',
      );
    else {
      box(d, `${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W * 0.46, BH * 0.76, 7);
      if (S.plays < 2) box(d, 'Drag back on the phone to throw, or tap RUN', W / 2, BH - 30, 6, '#FFE14A');
    }
  }
  if (VR === 'd' && S.ph === 'live' && !S.kr && S.plays < 4)
    box(d, 'Joystick to move. Touch the runner to tackle. JUMP for passes', W / 2, BH - 30, 6, '#FFE14A');
  if (VR === 'o' && S.car && S.ph === 'live' && S.plays < 4 && !(S.knee && !S.car.go))
    box(d, 'Swipe up/down to dodge, back to slow, forward to dive', W / 2, BH - 30, 6, '#FFE14A');
  if (S.res && S.t - S.res.t < (S.res.fin ? 3.1 : 1.85)) {
    const th = x =>
      S.live && VR === 'd' && !S.res.fin && x ? String(x).replace(/YOUR/g, 'THEIR').replace(/Your/g, 'Their') : x;
    band(d, W, th(S.res.txt), th(S.res.sub), S.res.ok ? '#FFE14A' : '#fff');
  }
  if (S.pop) {
    const x = 8,
      y = BH - 46,
      hd = S.pop.head || 'NEW RECORD!';
    d.font = '6px Press Start';
    const tw = Math.max(122, Math.round(d.measureText(S.pop.txt).width + 16));
    d.fillStyle = '#fff';
    d.fillRect(x, y, tw, 30);
    d.fillStyle = '#4E8A2C';
    d.fillRect(x + 2, y + 2, tw - 4, 26);
    d.fillStyle = '#fff';
    d.fillRect(x + tw / 2 - 40, y - 8, 80, 10);
    d.fillStyle = '#4E8A2C';
    d.fillRect(x + tw / 2 - 38, y - 6, 76, 8);
    T(d, hd, x + tw / 2, y - 1, 6, '#fff', 'center', '#000');
    T(d, S.pop.txt, x + tw / 2, y + 16, 6, '#fff', 'center');
  }
  if (S.paused) {
    d.fillStyle = 'rgba(0,0,0,.55)';
    d.fillRect(0, 15, W, BH - 15);
    band(d, W, 'PAUSED', 'Press START on a phone to keep playing');
  }
  S.fieldMessages = MSG;
  MSG = null;
  if (!S.drawnIn3d) {
    c.save();
    c.imageSmoothingEnabled = false;
    if (G.rot) {
      c.translate(100, 0);
      c.rotate(Math.PI / 2);
    } else c.scale(G.k, G.k);
    c.drawImage(FBUF, 0, 0, G.W, 100);
    c.restore();
    c.imageSmoothingEnabled = true;
    const h = document.getElementById('archud');
    if (h) h.style.display = 'none';
  }
};

// Football: two players against each other
const vRole = S => (S.live ? 'tv' : S.dpos ? 'd' : 'o');
const hostPts = S => (S.persp ? [opPts(S), myPts(S)] : [myPts(S), opPts(S)]);

Q.swapP = function (S) {
  const a = myPts(S),
    b = opPts(S);
  S.persp ^= 1;
  const m = S.M.my;
  S.M.my = S.M.op;
  S.M.op = m;
  S.M.base = [0, 0];
  S.score = b;
  S.M.sc = [0, a];
  const r = S.ros;
  S.ros = S.ros2;
  S.ros2 = r;
  S.uPick = null;
  S.uD = null;
  S.tdns = {};
};
Q.livePossEnd = function (S) {
  const L = S.lastEnd || { kind: 'punt', x: S.los };
  let nx;
  if (L.kind === 'td' || L.kind === 'fg' || L.kind === 'xp') nx = { kick: 1 };
  else if (L.kind === 'punt') {
    const land = S.los - (S.puntD || 40);
    S.puntD = 0;
    nx = { los: land <= 10 ? 90 : clamp(Math.round(120 - land), 20, 95) };
  } else if (L.kind === 'int' || L.kind === 'fum') nx = { los: clamp(Math.round(120 - (L.x || S.los)), 12, 105) };
  else if (L.kind === 'clock') nx = { los: 85 };
  else nx = { los: clamp(Math.round(120 - S.los), 12, 105) };
  this.swapP(S);
  S.M.last = null;
  S.M.pi++;
  S.M.next = nx;
  this.startPoss(S);
};
Q.liveFinish = function (S) {
  if (myPts(S) === opPts(S)) {
    if (S.rnd() < 0.5) S.score += 3;
    else S.M.sc[1] += 3;
  }
  const [a, b] = hostPts(S),
    hn = S.persp ? S.M.op.name : S.M.my.name,
    gn = S.persp ? S.M.my.name : S.M.op.name;
  S.liveRes = { h: a, g: b };
  S.final = 1;
  S.res = {
    t: S.t,
    txt: `${String(a > b ? hn : gn).toUpperCase()} WON!`,
    sub: `${abbr(hn)} ${a} - ${b} ${abbr(gn)}`,
    ok: 1,
    fin: 1,
  };
  S.ph = 'res';
};
Q.liveKick = function (S) {
  const rec = S.rnd() < 0.5 ? 0 : 1,
    nm = rec ? S.M.op.name : S.M.my.name;
  if (rec) this.swapP(S);
  S.M.pi = 0;
  S.M.last = `${nm} won the toss`;
  S.M.next = { kick: 1 };
  this.startMine(S, { kick: 1 });
};

// Football: what the big screen may use
window.RetroBowlEngine.Q = Q;
window.RetroBowlEngine.PAL = PAL;
window.RetroBowlEngine.CPU = CPU;
window.RetroBowlEngine.DEFROS = DEFROS;
window.RetroBowlEngine.abbr = abbr;
window.RetroBowlEngine.myPts = myPts;
window.RetroBowlEngine.opPts = opPts;
window.RetroBowlEngine.hostPts = hostPts;
window.RetroBowlEngine.spr = spr;
window.RetroBowlEngine.CUR = CUR;
window.RetroBowlEngine.pathOf = pathOf;
window.RetroBowlEngine.RT = RT;

})();
