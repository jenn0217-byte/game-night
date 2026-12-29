/* QB Toss: a live game on two phones */
/*
 * LIVE head to head: both phones at once. One phone (host) runs the game; the other sends its
 * touches and draws what the host sends (Firestore live/<game>_<player>, like Diner Together). One
 * of you has the ball, the other controls a defender; you swap every possession. The game is always
 * drawn sideways.
 */
const UNI = LSJ('gn-qb-uni', () => ({ p: 0 }));
const undoBadge = width => ({ x: Math.round(width / 2), y: 112, w: 70, h: 16 });
const isGuest = state => !!(state && state.live && state.net && state.net.role === 'guest');
const viewRole = state =>
  state.tv
    ? state.live
      ? 'tv'
      : state.dpos
        ? 'd'
        : 'o'
    : !state.live
      ? state.dpos
        ? 'd'
        : 'o'
      : !!(state.net && state.net.role === 'guest') === (state.persp === 1)
        ? 'o'
        : 'd';
const hostPoints = state => (state.persp ? [opPoints(state), myPoints(state)] : [myPoints(state), opPoints(state)]);
Q.uniCycle = function (state) {
  const m = state.M.my;
  let pal = m.pal;
  do {
    pal = (pal + 1) % PAL.length;
  } while (pal === state.M.op.pal);
  m.pal = pal;
  CUR.o = pal;
  playEffect('tok');
  attempt(() => {
    if (state.M.mode === 'season') {
      const season = seasonStore.get();
      if (season) {
        season.team.pal = pal;
        const T0 = season.lg.find(x => x.id === 0);
        if (T0) T0.pal = pal;
        seasonStore.set(season);
      }
    } else UNI.set({ p: pal });
  });
};

Q.initLive = function (state) {
  Q.initGame(state);
  if (state.cfg.mode === 'live') this.liveInit(state);
};

Q.liveInit = function (state) {
  const cfg = state.cfg,
    opponent = other(me),
    host = cfg.role !== 'guest',
    hn = host ? me : opponent,
    gn = host ? opponent : me;
  state.live = 1;
  state.persp = 0;
  const myPal = cfg.myPal || 0,
    alt = myPal === 1 ? 6 : 1;
  state.M.my = { name: nameOf(hn), pal: host ? myPal : alt };
  state.M.op = { name: nameOf(gn), pal: host ? alt : myPal, off: 3, def: 3 };
  state.M.playoff = true;
  state.M.mode = 'live';
  state.ros = defaultRoster();
  state.ros.QB.n = nameOf(hn);
  state.ros2 = defaultRoster();
  state.ros2.QB.n = nameOf(gn);
  state.ph = 'lobby';
  state.toss = null;
  qbNet(state, host ? 'host' : 'guest');
};
Q.swapP = function (state) {
  const points = myPoints(state),
    b = opPoints(state);
  state.persp ^= 1;
  const m = state.M.my;
  state.M.my = state.M.op;
  state.M.op = m;
  state.M.base = [0, 0];
  state.score = b;
  state.M.sc = [0, points];
  const r = state.ros;
  state.ros = state.ros2;
  state.ros2 = r;
  state.uPick = null;
  state.uD = null;
  state.tdns = {};
};
Q.liveKick = function (state) {
  const rec = state.rnd() < 0.5 ? 0 : 1,
    receivingTeam = rec ? state.M.op.name : state.M.my.name;
  if (rec) this.swapP(state);
  state.M.pi = 0;
  state.M.last = `${receivingTeam} won the toss`;
  state.M.next = { kick: 1 };
  this.startMine(state, { kick: 1 });
};

Q.startPoss = function (state) {
  if (!state.live) return Q.startPossSolo(state);
  if (this.gameDone(state)) return this.finish(state);
  this.startMine(state, state.M.next || { kick: 1 });
};

Q.possEnd = function (state) {
  if (!state.live) return Q.possEndSolo(state);
  const lastEnd = state.lastEnd || { kind: 'punt', x: state.los };
  let nx;
  if (lastEnd.kind === 'td' || lastEnd.kind === 'fg' || lastEnd.kind === 'xp') nx = { kick: 1 };
  else if (lastEnd.kind === 'punt') {
    const land = state.los - (state.puntD || 40);
    state.puntD = 0;
    nx = { los: land <= 10 ? 90 : clamp(Math.round(120 - land), 20, 95) };
  } else if (lastEnd.kind === 'int' || lastEnd.kind === 'fum')
    nx = { los: clamp(Math.round(120 - (lastEnd.x || state.los)), 12, 105) };
  else if (lastEnd.kind === 'clock') nx = { los: 85 };
  else nx = { los: clamp(Math.round(120 - state.los), 12, 105) };
  this.swapP(state);
  state.M.last = null;
  state.M.pi++;
  state.M.next = nx;
  this.startPoss(state);
};

Q.finish = function (state) {
  if (!state.live) return Q.finishSolo(state);
  if (myPoints(state) === opPoints(state)) {
    if (state.rnd() < 0.5) state.score += 3;
    else state.M.sc[1] += 3;
  }
  const [a, b] = hostPoints(state),
    hn = state.persp ? state.M.op.name : state.M.my.name,
    gn = state.persp ? state.M.my.name : state.M.op.name;
  state.liveRes = { h: a, g: b };
  state.final = 1;
  state.res = {
    t: state.t,
    txt: `${String(a > b ? hn : gn)} won!`,
    sub: `${abbr(hn)} ${a} - ${b} ${abbr(gn)}`,
    ok: 1,
    fin: 1,
  };
  state.ph = 'res';
};

Q.achieve = function (state, id) {
  if (!state.live) return Q.achieveSolo(state, id);
};
Q.record = function (state, k, air, txt) {
  if (!state.live) return Q.recordSolo(state, k, air, txt);
};

Q.stepLive = function (state, dt) {
  if (!state.live) return Q.stepPlay(state, dt);
  const net = state.net;
  if (!net) {
    Q.stepPlay(state, dt);
    return;
  }
  if (net.role === 'guest') {
    guestStep(state, dt);
    qbSend(state);
    return;
  }
  const now = performance.now();
  if (state.ph === 'lobby') {
    if (net.ot && now - net.ot < 4000 && !net.gone) {
      state.ph = 'count';
      net.goAt = now + 3000;
    }
    qbSend(state);
    return;
  }
  if (state.ph === 'count') {
    if (now >= net.goAt) {
      net.goAt = 0;
      this.liveKick(state);
    }
    qbSend(state);
    return;
  }
  if (!LiveLink.silent(net) || state.final) Q.stepPlay(state, dt);
  qbSend(state, !!state.over);
};

/* the other phone: send touches, draw what the host sends */
Q.gEv = function (state, k, p, extra) {
  const w = this.toWorld(state, p),
    view = this.view(state),
    net = state.net;
  const e = Object.assign(
    { n: ++net.seq, k, X: +w.X.toFixed(2), Y: +w.Y.toFixed(2), fx: +(w.bx / view.W).toFixed(4), by: +w.by.toFixed(1) },
    extra || {},
  );
  const L = net.out[net.out.length - 1];
  if (k === 'm' && L && L.k === 'm' && !net.sentM) net.out[net.out.length - 1] = e;
  else net.out.push(e);
  net.sentM = 0;
  if (net.out.length > 40) net.out.splice(0, net.out.length - 40);
  net.dirty = 1;
  qbSend(state);
  return w;
};
Q.gDown = function (state, p) {
  if (state.ph === 'lobby' || state.ph === 'count') return;
  const r = viewRole(state),
    net = state.net,
    x = {};
  if (
    ((r === 'o' && state.kk && state.kk.kind !== 'ko') || (r === 'd' && state.kk && state.kk.kind === 'ko')) &&
    state.ph === 'kick'
  ) {
    if (net.kst === state.kk.st + state.kk.t0) return;
    net.kst = state.kk.st + state.kk.t0;
    if (state.kk.st === 'aim') x.ko = +this.kOff(state).toFixed(3);
    else if (state.kk.st === 'pow') x.kp = +this.kPow(state).toFixed(3);
  }
  const w = this.gEv(state, 'd', p, x);
  net.tdn = { t: state.t, bx: w.bx, by: w.by };
  if (r === 'o') net.aimL = { a: w, b: w };
  else net.fing = { X: w.X, Y: w.Y };
};
Q.gMove = function (state, p) {
  const net = state.net;
  if (!net.tdn) return;
  const w = this.gEv(state, 'm', p);
  if (net.aimL) net.aimL.b = w;
  if (net.fing) net.fing = { X: w.X, Y: w.Y };
};
Q.gUp = function (state, p) {
  const net = state.net;
  if (!net.tdn) return;
  this.gEv(state, 'u', p);
  net.tdn = null;
  net.aimL = null;
  net.fing = null;
};
