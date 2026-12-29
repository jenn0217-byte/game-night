/* QB Toss: a live game on two phones */
/*
 * LIVE head to head: both phones at once. One phone (host) runs the game; the other sends its
 * touches and draws what the host sends (Firestore live/<game>_<player>, like Diner Together). One
 * of you has the ball, the other controls a defender; you swap every possession. The game is always
 * drawn sideways.
 */
const UNI = LSJ('gn-qb-uni', () => ({ p: 0 }));
const UB = W => ({ x: Math.round(W / 2), y: 112, w: 70, h: 16 });
const isG = S => !!(S && S.live && S.net && S.net.role === 'guest');
const vRole = S =>
  S.tv
    ? S.live
      ? 'tv'
      : S.dpos
        ? 'd'
        : 'o'
    : !S.live
      ? S.dpos
        ? 'd'
        : 'o'
      : !!(S.net && S.net.role === 'guest') === (S.persp === 1)
        ? 'o'
        : 'd';
const hostPts = S => (S.persp ? [opPts(S), myPts(S)] : [myPts(S), opPts(S)]);
Q.uniCycle = function (S) {
  const m = S.M.my;
  let p = m.pal;
  do {
    p = (p + 1) % PAL.length;
  } while (p === S.M.op.pal);
  m.pal = p;
  CUR.o = p;
  playEffect('tok');
  attempt(() => {
    if (S.M.mode === 'season') {
      const SV = SVS.get();
      if (SV) {
        SV.team.pal = p;
        const T0 = SV.lg.find(x => x.id === 0);
        if (T0) T0.pal = p;
        SVS.set(SV);
      }
    } else UNI.set({ p });
  });
};

Q.initLive = function (S) {
  Q.initGame(S);
  if (S.cfg.mode === 'live') this.liveInit(S);
};

Q.liveInit = function (S) {
  const cfg = S.cfg,
    o = other(me),
    host = cfg.role !== 'guest',
    hn = host ? me : o,
    gn = host ? o : me;
  S.live = 1;
  S.persp = 0;
  const mp = cfg.myPal || 0,
    alt = mp === 1 ? 6 : 1;
  S.M.my = { name: nameOf(hn), pal: host ? mp : alt };
  S.M.op = { name: nameOf(gn), pal: host ? alt : mp, off: 3, def: 3 };
  S.M.playoff = true;
  S.M.mode = 'live';
  S.ros = DEFROS();
  S.ros.QB.n = nameOf(hn);
  S.ros2 = DEFROS();
  S.ros2.QB.n = nameOf(gn);
  S.ph = 'lobby';
  S.toss = null;
  qbNet(S, host ? 'host' : 'guest');
};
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
Q.liveKick = function (S) {
  const rec = S.rnd() < 0.5 ? 0 : 1,
    nm = rec ? S.M.op.name : S.M.my.name;
  if (rec) this.swapP(S);
  S.M.pi = 0;
  S.M.last = `${nm} won the toss`;
  S.M.next = { kick: 1 };
  this.startMine(S, { kick: 1 });
};

Q.startPoss = function (S) {
  if (!S.live) return Q.startPossSolo(S);
  if (this.gameDone(S)) return this.finish(S);
  this.startMine(S, S.M.next || { kick: 1 });
};

Q.possEnd = function (S) {
  if (!S.live) return Q.possEndSolo(S);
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

Q.finish = function (S) {
  if (!S.live) return Q.finishSolo(S);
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
    txt: `${String(a > b ? hn : gn)} won!`,
    sub: `${abbr(hn)} ${a} - ${b} ${abbr(gn)}`,
    ok: 1,
    fin: 1,
  };
  S.ph = 'res';
};

Q.achieve = function (S, id) {
  if (!S.live) return Q.achieveSolo(S, id);
};
Q.record = function (S, k, v, txt) {
  if (!S.live) return Q.recordSolo(S, k, v, txt);
};

Q.stepLive = function (S, dt) {
  if (!S.live) return Q.stepPlay(S, dt);
  const N = S.net;
  if (!N) {
    Q.stepPlay(S, dt);
    return;
  }
  if (N.role === 'guest') {
    gStep(S, dt);
    qbSend(S);
    return;
  }
  const n = performance.now();
  if (S.ph === 'lobby') {
    if (N.ot && n - N.ot < 4000 && !N.gone) {
      S.ph = 'count';
      N.goAt = n + 3000;
    }
    qbSend(S);
    return;
  }
  if (S.ph === 'count') {
    if (n >= N.goAt) {
      N.goAt = 0;
      this.liveKick(S);
    }
    qbSend(S);
    return;
  }
  if (!LiveLink.silent(N) || S.final) Q.stepPlay(S, dt);
  qbSend(S, !!S.over);
};

/* the other phone: send touches, draw what the host sends */
Q.gEv = function (S, k, p, extra) {
  const w = this.toWorld(S, p),
    V = this.view(S),
    N = S.net;
  const e = Object.assign(
    { n: ++N.seq, k, X: +w.X.toFixed(2), Y: +w.Y.toFixed(2), fx: +(w.bx / V.W).toFixed(4), by: +w.by.toFixed(1) },
    extra || {},
  );
  const L = N.out[N.out.length - 1];
  if (k === 'm' && L && L.k === 'm' && !N.sentM) N.out[N.out.length - 1] = e;
  else N.out.push(e);
  N.sentM = 0;
  if (N.out.length > 40) N.out.splice(0, N.out.length - 40);
  N.dirty = 1;
  qbSend(S);
  return w;
};
Q.gDown = function (S, p) {
  if (S.ph === 'lobby' || S.ph === 'count') return;
  const r = vRole(S),
    N = S.net,
    x = {};
  if (((r === 'o' && S.kk && S.kk.kind !== 'ko') || (r === 'd' && S.kk && S.kk.kind === 'ko')) && S.ph === 'kick') {
    if (N.kst === S.kk.st + S.kk.t0) return;
    N.kst = S.kk.st + S.kk.t0;
    if (S.kk.st === 'aim') x.ko = +this.kOff(S).toFixed(3);
    else if (S.kk.st === 'pow') x.kp = +this.kPow(S).toFixed(3);
  }
  const w = this.gEv(S, 'd', p, x);
  N.tdn = { t: S.t, bx: w.bx, by: w.by };
  if (r === 'o') N.aimL = { a: w, b: w };
  else N.fing = { X: w.X, Y: w.Y };
};
Q.gMove = function (S, p) {
  const N = S.net;
  if (!N.tdn) return;
  const w = this.gEv(S, 'm', p);
  if (N.aimL) N.aimL.b = w;
  if (N.fing) N.fing = { X: w.X, Y: w.Y };
};
Q.gUp = function (S, p) {
  const N = S.net;
  if (!N.tdn) return;
  this.gEv(S, 'u', p);
  N.tdn = null;
  N.aimL = null;
  N.fing = null;
};
