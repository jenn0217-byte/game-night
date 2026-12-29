/* Retro Soccer: chances, goals and full time */
Z.nextChance = function (state) {
  if (state.ci >= state.list.length) return this.fullTime(state);
  const chance = state.list[state.ci++];
  if (state.half === 1 && state.ci > state.list.length / 2) {
    state.half = 2;
    playMatchEffect('beep', { pitch: 1.6 });
    state.ph = 'half';
    state.gr = state.t;
    state.ci--;
    this.tick(
      state,
      'HALF TIME',
      `${state.M.my.name} ${state.M.sc[0]} - ${state.M.sc[1]} ${state.M.op.name} · shots ${state.stat.sh[0]}-${state.stat.sh[1]}`,
    );
    playMatchEffect('beep', { pitch: 1.6 });
    return;
  }
  state.ch = Object.assign({}, chance);
  state.min = chance.min;
  this.place(state);
  const chanceTeamName = chance.t ? state.M.op.name : state.M.my.name,
    teamName = String(chanceTeamName).toUpperCase();
  if (state.ci === state.list.length && Math.abs(state.M.sc[0] - state.M.sc[1]) <= 1) {
    this.tick(
      state,
      `LAST CHANCE! ${teamName} ${chance.k === 'fk' ? 'WIN A FREE KICK' : chance.k === 'corner' ? 'WIN A CORNER' : 'GO FOR IT'}`,
    );
    state.ph = 'pre';
    state.gr = state.t;
    state.last = 1;
    return;
  }
  this.tick(
    state,
    chance.k === 'fk'
      ? `${teamName} WIN A FREE KICK`
      : chance.k === 'corner'
        ? `${teamName} WIN A CORNER`
        : state.rnd() < 0.5
          ? `${teamName} HAVE IT IN MIDFIELD`
          : `${teamName} BREAK FORWARD`,
  );
  state.ph = 'pre';
  state.gr = state.t;
};
Z.endChance = function (state, txt, sub, ok) {
  if (state.ph !== 'play' && state.ph !== 'pen') return;
  state.ph = 'after';
  state.gr = state.t;
  state.res = { txt, sub: sub || '', t: state.t, ok: !!ok };
  state.tg = null;
  state.shot = null;
  state.in = [{}, {}];
};
Z.goal = function (state, t, how) {
  state.M.sc[t]++;
  const sc = state.P[state.ball.kp] || { nm: '?' };
  state.ph = 'after';
  state.gr = state.t;
  const shot = state.shot || state.lastShot,
    dd = shot ? shot.dist : 0,
    line =
      how ||
      (dd >= 24
        ? 'what a strike!'
        : dd && dd < 9
          ? 'tap in'
          : state.woodT && state.t - state.woodT < 3
            ? 'in off the rebound'
            : '');
  state.res = { txt: 'GOAL!', sub: `${sc.nm} ${state.min}'${line ? ' · ' + line : ''}`, t: state.t, ok: 1, goal: 1 };
  state.cel = { i: sc.i, t: state.t, team: t };
  playMatchEffect('swish');
  playMatchEffect('whoosh', { vol: 0.7 });
  playMatchEffect('thunk');
  HAP('heavy');
  const lastShot = state.shot || state.lastShot;
  state.lastFar = lastShot ? lastShot.dist : 0;
  if (!state.live && !state.tv && t === 0) {
    const R = RECK.get();
    if (lastShot && lastShot.dist > (R.far || 0) && lastShot.dist >= 12) {
      R.far = lastShot.dist;
      RECK.set(R);
      state.pop = { t: state.t, txt: `Longest goal: ${lastShot.dist} m` };
    }
  }
  state._rw = 1;
  state.shot = null;
  state.tg = null;
};
Z.endMatch = function (state) {
  const homeGoals = state.M.sc[0],
    awayGoals = state.M.sc[1];
  if (homeGoals === awayGoals && (state.live || state.tv || state.cfg.ko) && !state.pens) {
    state.pens = { n: [0, 0], k: [0, 0], i: 0 };
    state.ph = 'half';
    state.gr = state.t;
    this.tick(state, 'PENALTIES!', 'Five each, then sudden death');
    return;
  }
  state.ph = 'ft';
  state.gr = state.t;
  state.final = 1;
  const w = homeGoals > awayGoals ? 0 : awayGoals > homeGoals ? 1 : -1;
  state.res = {
    txt: 'FULL TIME',
    sub: `${state.M.my.name} ${homeGoals} - ${awayGoals} ${state.M.op.name}${state.pens ? ` (pens ${state.pens.k[0]}-${state.pens.k[1]})` : ` · shots ${state.stat.sh[0]}-${state.stat.sh[1]}`}`,
    t: state.t,
    ok: w === state.me,
    fin: 1,
  };
  state.liveRes = { a: homeGoals, b: awayGoals, w: state.pens ? (state.pens.k[0] > state.pens.k[1] ? 0 : 1) : w };
  playMatchEffect(w === state.me ? 'win' : w < 0 ? 'ding' : 'lose');
  if (!state.live && !state.tv) {
    const R = RECK.get();
    if (homeGoals - awayGoals > (R.win || 0)) {
      R.win = homeGoals - awayGoals;
      state.pop = { t: state.t, txt: `Biggest win: ${homeGoals}-${awayGoals}` };
    }
    if (homeGoals > (R.gf || 0)) R.gf = homeGoals;
    if (!awayGoals) R.cs = (R.cs || 0) + 1;
    RECK.set(R);
  }
};
/* penalties (fouls in the box and shootouts) */
