/* QB Toss: a new game, who has the ball, the computer's drive and the kickoff return */
Q.initGame = function (S) {
  let cfg = ARS && ARS.qbm;
  cfg = cfg || { mode: 'quick' };
  S.cfg = cfg;
  const o = other(me);
  S.ros = cfg.ros ? JSON.parse(JSON.stringify(cfg.ros)) : DEFROS();
  if (!S.ros.QB.n) S.ros.QB.n = nameOf(me) || 'You';
  const my = {
    name: cfg.myName || (cfg.mode === 'h2h' ? nameOf(me) : 'Tampa Bay'),
    pal: cfg.myPal != null ? cfg.myPal : 0,
  };
  const op = Object.assign(
    {},
    cfg.op ||
      (cfg.mode === 'h2h' ? { name: nameOf(o), pal: 1, off: 3, def: 3 } : { name: 'Miami', pal: 6, off: 3, def: 3 }),
  );
  if (op.pal === my.pal) op.pal = my.pal === 1 ? 6 : 1;
  S.M = {
    mode: cfg.mode,
    my,
    op,
    base: cfg.mode === 'h2h' ? [cfg.sc[0] || 0, cfg.sc[1] || 0] : [0, 0],
    sc: [0, 0],
    pi: cfg.mode === 'h2h' ? cfg.n || 0 : 0,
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
  S.ph = 'toss';
  S.toss = { st: 'call', t: S.t };
  if (cfg.mode === 'h2h' && !cfg.needToss) {
    S.toss = null;
    this.startMine(S, cfg.next || { kick: 1 });
  } else if (cfg.mode !== 'h2h') {
    S.ph = 'intro';
    S.toss = null;
  }
  S.cam.x = S.los - 0.6 * ((S.H * PX) / XP);
};
const myPts = S => S.M.base[0] + S.score,
  opPts = S => S.M.base[1] + S.M.sc[1];
const qtr = S => (S.M.pi < 8 ? Math.floor(S.M.pi / 2) + 1 : 5);
const owner = S => (S.M.pi % 2 === 0 ? S.M.first : 1 - S.M.first);
Q.achieveSolo = function (S, id) {
  if (S.ach[id] || !ACHN[id]) return;
  S.ach[id] = 1;
  ACHS.set(S.ach);
  S.M.newAch.push(id);
  const p = { t: S.t, head: 'ACHIEVEMENT!', txt: ACHN[id][1] };
  if (S.pop) S.popQ.push(p);
  else S.pop = p;
};
Q.recordSolo = function (S, k, v, txt) {
  const min = { pass: 15, run: 10, pts: 7 }[k] || 1;
  if (!(v >= min && v > (S.rec[k] || 0))) return;
  S.rec[k] = Math.round(v);
  LS.set(S.rec);
  const p = { t: S.t, head: 'NEW RECORD!', txt };
  if (S.pop) S.popQ.push(p);
  else S.pop = p;
};
Q.afterToss = function (S, rec) {
  S.toss = null;
  if (S.M.mode === 'h2h') {
    if (rec === 0) return this.startMine(S, { kick: 1 });
    S.h2hOut = S.tossLost ? { tossLost: 1 } : { kickChoice: 1 };
    S.final = 1;
    S.res = { t: S.t, txt: `${String(nameOf(other(me))).toUpperCase()} RECEIVES`, sub: 'Their drive is next' };
    S.ph = 'res';
    return;
  }
  S.M.first = rec;
  this.startPoss(S);
};
Q.gameDone = function (S) {
  if (S.M.mode === 'h2h') return false;
  const pi = S.M.pi,
    a = myPts(S),
    b = opPts(S);
  if (pi < 8 || pi % 2) return false;
  if (a !== b) return true;
  return pi >= (S.M.playoff ? 20 : 10);
};
Q.finishSolo = function (S) {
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
    txt: a > b ? 'You won!' : a < b ? `${S.M.op.name} won!` : 'It’s a tie!',
    sub: `${abbr(S.M.my.name)} ${a} - ${b} ${abbr(S.M.op.name)}`,
    ok: a > b,
    fin: 1,
  };
  S.ph = 'res';
  if (a > b) this.record(S, 'pts', a, 'Most points');
};
Q.startPossSolo = function (S) {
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
Q.possEndSolo = function (S) {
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
  if (S.M.mode === 'h2h') {
    S.h2hOut = {
      pts: S.score,
      kind: L.kind,
      next: nx.kick ? { kick: 1 } : { los: 10 + nx.ytg },
      yds: Math.round(S.yds),
      plays: S.plays,
    };
    S.final = 1;
    S.res = { t: S.t, txt: 'END OF DRIVE', sub: `${nameOf(other(me))} gets the ball` };
    S.ph = 'res';
    return;
  }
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
