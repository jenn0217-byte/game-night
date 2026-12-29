/* Retro Soccer: chances, goals and full time */
Z.nextChance = function (S) {
  if (S.ci >= S.list.length) return this.fullTime(S);
  const ch = S.list[S.ci++];
  if (S.half === 1 && S.ci > S.list.length / 2) {
    S.half = 2;
    playMatchEffect('beep', { pitch: 1.6 });
    S.ph = 'half';
    S.gr = S.t;
    S.ci--;
    this.tick(
      S,
      'HALF TIME',
      `${S.M.my.name} ${S.M.sc[0]} - ${S.M.sc[1]} ${S.M.op.name} · shots ${S.stat.sh[0]}-${S.stat.sh[1]}`,
    );
    playMatchEffect('beep', { pitch: 1.6 });
    return;
  }
  S.ch = Object.assign({}, ch);
  S.min = ch.min;
  this.place(S);
  const nmT = ch.t ? S.M.op.name : S.M.my.name,
    U = String(nmT).toUpperCase();
  if (S.ci === S.list.length && Math.abs(S.M.sc[0] - S.M.sc[1]) <= 1) {
    this.tick(
      S,
      `LAST CHANCE! ${U} ${ch.k === 'fk' ? 'WIN A FREE KICK' : ch.k === 'corner' ? 'WIN A CORNER' : 'GO FOR IT'}`,
    );
    S.ph = 'pre';
    S.gr = S.t;
    S.last = 1;
    return;
  }
  this.tick(
    S,
    ch.k === 'fk'
      ? `${U} WIN A FREE KICK`
      : ch.k === 'corner'
        ? `${U} WIN A CORNER`
        : S.rnd() < 0.5
          ? `${U} HAVE IT IN MIDFIELD`
          : `${U} BREAK FORWARD`,
  );
  S.ph = 'pre';
  S.gr = S.t;
};
Z.endChance = function (S, txt, sub, ok) {
  if (S.ph !== 'play' && S.ph !== 'pen') return;
  S.ph = 'after';
  S.gr = S.t;
  S.res = { txt, sub: sub || '', t: S.t, ok: !!ok };
  S.tg = null;
  S.shot = null;
  S.in = [{}, {}];
};
Z.goal = function (S, t, how) {
  S.M.sc[t]++;
  const sc = S.P[S.ball.kp] || { nm: '?' };
  S.ph = 'after';
  S.gr = S.t;
  const H1 = S.shot || S.lastShot,
    dd = H1 ? H1.dist : 0,
    line =
      how ||
      (dd >= 24
        ? 'what a strike!'
        : dd && dd < 9
          ? 'tap in'
          : S.woodT && S.t - S.woodT < 3
            ? 'in off the rebound'
            : '');
  S.res = { txt: 'GOAL!', sub: `${sc.nm} ${S.min}'${line ? ' · ' + line : ''}`, t: S.t, ok: 1, goal: 1 };
  S.cel = { i: sc.i, t: S.t, team: t };
  playMatchEffect('swish');
  playMatchEffect('whoosh', { vol: 0.7 });
  playMatchEffect('thunk');
  HAP('heavy');
  const H0 = S.shot || S.lastShot;
  S.lastFar = H0 ? H0.dist : 0;
  if (!S.live && !S.tv && t === 0) {
    const R = RECK.get();
    if (H0 && H0.dist > (R.far || 0) && H0.dist >= 12) {
      R.far = H0.dist;
      RECK.set(R);
      S.pop = { t: S.t, txt: `Longest goal: ${H0.dist} m` };
    }
  }
  S._rw = 1;
  S.shot = null;
  S.tg = null;
};
Z.endMatch = function (S) {
  const a = S.M.sc[0],
    b = S.M.sc[1];
  if (a === b && (S.live || S.tv || S.cfg.ko) && !S.pens) {
    S.pens = { n: [0, 0], k: [0, 0], i: 0 };
    S.ph = 'half';
    S.gr = S.t;
    this.tick(S, 'PENALTIES!', 'Five each, then sudden death');
    return;
  }
  S.ph = 'ft';
  S.gr = S.t;
  S.final = 1;
  const w = a > b ? 0 : b > a ? 1 : -1;
  S.res = {
    txt: 'FULL TIME',
    sub: `${S.M.my.name} ${a} - ${b} ${S.M.op.name}${S.pens ? ` (pens ${S.pens.k[0]}-${S.pens.k[1]})` : ` · shots ${S.stat.sh[0]}-${S.stat.sh[1]}`}`,
    t: S.t,
    ok: w === S.me,
    fin: 1,
  };
  S.liveRes = { a, b, w: S.pens ? (S.pens.k[0] > S.pens.k[1] ? 0 : 1) : w };
  playMatchEffect(w === S.me ? 'win' : w < 0 ? 'ding' : 'lose');
  if (!S.live && !S.tv) {
    const R = RECK.get();
    if (a - b > (R.win || 0)) {
      R.win = a - b;
      S.pop = { t: S.t, txt: `Biggest win: ${a}-${b}` };
    }
    if (a > (R.gf || 0)) R.gf = a;
    if (!b) R.cs = (R.cs || 0) + 1;
    RECK.set(R);
  }
};
/* penalties (fouls in the box and shootouts) */
