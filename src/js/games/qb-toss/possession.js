/* QB Toss: a new game, who has the ball, the computer's drive and the kickoff return */
Q.initGame = function (state) {
  let cfg = ARS && ARS.qbm;
  cfg = cfg || { mode: 'quick' };
  state.cfg = cfg;
  const opponent = other(me);
  state.ros = cfg.ros ? JSON.parse(JSON.stringify(cfg.ros)) : defaultRoster();
  if (!state.ros.QB.n) state.ros.QB.n = nameOf(me) || 'You';
  const my = {
    name: cfg.myName || (cfg.mode === 'h2h' ? nameOf(me) : 'Tampa Bay'),
    pal: cfg.myPal != null ? cfg.myPal : 0,
  };
  const op = Object.assign(
    {},
    cfg.op ||
      (cfg.mode === 'h2h'
        ? { name: nameOf(opponent), pal: 1, off: 3, def: 3 }
        : { name: 'Miami', pal: 6, off: 3, def: 3 }),
  );
  if (op.pal === my.pal) op.pal = my.pal === 1 ? 6 : 1;
  state.M = {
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
  state.score = 0;
  state.cam = { x: 40, y: 0, z: 1 };
  state.yds = 0;
  state.plays = 0;
  state.rec = recordStore.get();
  state.ach = ACHS.get();
  state.pop = null;
  state.popQ = [];
  state.tds = 0;
  state.clk = 120;
  state.gr = state.t;
  state.los = 85;
  state.fd = 75;
  state.down = 1;
  state.O = [];
  state.D = [];
  state.E = [];
  state.qb = { x: 89, y: MID, hide: 1 };
  state.RB = null;
  state.ph = 'toss';
  state.toss = { st: 'call', t: state.t };
  if (cfg.mode === 'h2h' && !cfg.needToss) {
    state.toss = null;
    this.startMine(state, cfg.next || { kick: 1 });
  } else if (cfg.mode !== 'h2h') {
    state.ph = 'intro';
    state.toss = null;
  }
  state.cam.x = state.los - 0.6 * ((state.H * PX) / XP);
};
const myPoints = state => state.M.base[0] + state.score,
  opPoints = state => state.M.base[1] + state.M.sc[1];
const quarterOf = state => (state.M.pi < 8 ? Math.floor(state.M.pi / 2) + 1 : 5);
const owner = state => (state.M.pi % 2 === 0 ? state.M.first : 1 - state.M.first);
Q.achieveSolo = function (state, id) {
  if (state.ach[id] || !ACHIEVEMENT_BY_ID[id]) return;
  state.ach[id] = 1;
  ACHS.set(state.ach);
  state.M.newAch.push(id);
  const p = { t: state.t, head: 'ACHIEVEMENT!', txt: ACHIEVEMENT_BY_ID[id][1] };
  if (state.pop) state.popQ.push(p);
  else state.pop = p;
};
Q.recordSolo = function (state, k, air, txt) {
  const min = { pass: 15, run: 10, pts: 7 }[k] || 1;
  if (!(air >= min && air > (state.rec[k] || 0))) return;
  state.rec[k] = Math.round(air);
  recordStore.set(state.rec);
  const p = { t: state.t, head: 'NEW RECORD!', txt };
  if (state.pop) state.popQ.push(p);
  else state.pop = p;
};
Q.afterToss = function (state, rec) {
  state.toss = null;
  if (state.M.mode === 'h2h') {
    if (rec === 0) return this.startMine(state, { kick: 1 });
    state.h2hOut = state.tossLost ? { tossLost: 1 } : { kickChoice: 1 };
    state.final = 1;
    state.res = { t: state.t, txt: `${String(nameOf(other(me))).toUpperCase()} RECEIVES`, sub: 'Their drive is next' };
    state.ph = 'res';
    return;
  }
  state.M.first = rec;
  this.startPoss(state);
};
Q.gameDone = function (state) {
  if (state.M.mode === 'h2h') return false;
  const pi = state.M.pi,
    points = myPoints(state),
    b = opPoints(state);
  if (pi < 8 || pi % 2) return false;
  if (points !== b) return true;
  return pi >= (state.M.playoff ? 20 : 10);
};
Q.finishSolo = function (state) {
  let points = myPoints(state),
    b = opPoints(state);
  if (points === b && state.M.playoff) {
    if (state.rnd() < 0.5) state.score += 3;
    else state.M.sc[1] += 3;
    points = myPoints(state);
    b = opPoints(state);
  }
  state.final = 1;
  state.res = {
    t: state.t,
    txt: points > b ? 'You won!' : points < b ? `${state.M.op.name} won!` : 'It’s a tie!',
    sub: `${abbr(state.M.my.name)} ${points} - ${b} ${abbr(state.M.op.name)}`,
    ok: points > b,
    fin: 1,
  };
  state.ph = 'res';
  if (points > b) this.record(state, 'pts', points, 'Most points');
};
Q.startPossSolo = function (state) {
  if (this.gameDone(state)) return this.finish(state);
  if (owner(state) === 0) this.startMine(state, state.M.next || { kick: 1 });
  else this.startDef(state, state.M.cnext || { kick: 1 });
};
Q.startMine = function (state, st) {
  state.dpos = 0;
  state.uD = null;
  state.clk = 120;
  state.over2 = 0;
  state.gr = state.t;
  state.lastEnd = null;
  state.res = null;
  state.qb.hide = 0;
  if (st.kick) {
    state.ph = 'krpre';
    state.los = 85;
    state.fd = 75;
    state.down = 1;
    state.O = [];
    state.D = [];
    state.E = [];
    state.kk = null;
    state.car = null;
    state.ball = null;
    state.qb = { x: 89, y: MID, hide: 1 };
    state.kr = 0;
    return;
  }
  state.los = clamp(st.los, 12, 105);
  state.fd = Math.max(10, state.los - 10);
  state.down = 1;
  this.setup(state);
};
Q.possEndSolo = function (state) {
  const lastEnd = state.lastEnd || { kind: 'punt', x: state.los };
  let nx;
  if (lastEnd.kind === 'td' || lastEnd.kind === 'fg' || lastEnd.kind === 'xp') nx = { kick: 1 };
  else if (lastEnd.kind === 'punt') {
    const land = state.los - (state.puntD || 40);
    state.puntD = 0;
    nx = { ytg: land <= 10 ? 80 : 110 - land };
  } else if (lastEnd.kind === 'int' || lastEnd.kind === 'fum')
    nx = { ytg: clamp(110 - (lastEnd.x || state.los), 5, 95) };
  else if (lastEnd.kind === 'downs') nx = { ytg: clamp(110 - state.los, 5, 95) };
  else nx = { ytg: 75 };
  if (state.M.mode === 'h2h') {
    state.h2hOut = {
      pts: state.score,
      kind: lastEnd.kind,
      next: nx.kick ? { kick: 1 } : { los: 10 + nx.ytg },
      yds: Math.round(state.yds),
      plays: state.plays,
    };
    state.final = 1;
    state.res = { t: state.t, txt: 'END OF DRIVE', sub: `${nameOf(other(me))} gets the ball` };
    state.ph = 'res';
    return;
  }
  state.M.pi++;
  state.M.cnext = nx;
  this.startPoss(state);
};

Q.cpuStep = function (state, dt) {
  const cpu = state.cpu,
    e = state.t - cpu.t0,
    count = cpu.msgs.length;
  state.clk = Math.max(0, state.clk - dt * 14);
  const prog = Math.min(1, e / (count * 1.5)),
    y = cpu.y0 + (cpu.y1 - cpu.y0) * prog;
  state.cpuX = 110 - y;
  if (e > count * 1.5 + 0.2) {
    state.M.sc[1] += cpu.pts;
    state.M.next = cpu.nextMe;
    state.res = { t: state.t, txt: cpu.txt, sub: cpu.sub, ok: 0 };
    state.cpuRes = 1;
    state.ph = 'res';
    playEffect(cpu.pts ? 'thunk' : 'thup', { pitch: cpu.pts ? 0.7 : 1 });
  }
};
/* the kickoff return */
Q.setupKR = function (state) {
  const random = state.rnd;
  state.kr = 1;
  state.los = 85;
  state.fd = 75;
  state.down = 1;
  const R = {
    r: 'KR',
    x: 112,
    y: MID,
    sk: 2,
    nm: state.ros.RB.n,
    tg: tagOf(state.ros.RB.n),
    sp: 6.8 + ST(state, 'RB') * 0.15,
  };
  const list = [];
  for (let i = 0; i < 5; i++) list.push({ r: 'OL', x: 74, y: 7 + i * 9.8, sk: i });
  for (let i = 0; i < 5; i++) list.push({ r: 'OL', x: 93, y: 11 + i * 7.8, sk: i + 2 });
  list.push(R);
  const defenders = [];
  for (let i = 0; i < 11; i++)
    defenders.push({ r: 'LB', x: 44, y: 2.5 + i * 4.8, sp: 6.4 + random() * 0.7, sk: i % 5 });
  const tx = state.koD ? clamp(44 + state.koD + (random() - 0.5) * 3, 80, 119) : 104 + random() * 12,
    ty = state.koD ? clamp(MID + (state.koY || 0) + (random() - 0.5) * 4, 3, FH - 3) : MID + (random() - 0.5) * 18;
  state.koD = 0;
  state.O = list;
  state.E = [R];
  state.D = defenders;
  state.RB = R;
  state.qb = { x: 44, y: MID, hide: 1 };
  state.ball = { x0: 44, y0: MID, tx, ty, t: 0, dur: 2.3, kr: 1 };
  state.ph = 'live';
  state.snap = state.t;
  state.car = null;
  state.aim = null;
  state.res = null;
  state.thrown = state.t;
  state.hoff = 0;
  state.kk = null;
  state.run = 0;
  state.dlg = null;
  state.knee = null;
  state.lastF = null;
  playEffect('thup');
};
