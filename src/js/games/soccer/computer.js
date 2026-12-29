/* Retro Soccer: the computer players */
Z.ai = function (state, player, dt) {
  const ball = state.ball,
    t = player.t,
    A = state.ch.t,
    direction = dirOf(state, t),
    pace = SPD(state, player);
  let [hx, hy] = HOME(state, player, ball.x, ball.y, A);
  if (player.wall && state.setp) {
    return;
  }
  player.wall = 0;
  if (t === A) {
    if (state.tg && state.tg.t === t && state.t < state.tg.until) {
      const nr = state.P.filter(
        q => q.t === t && !q.off && q.r !== 'G' && ball.o !== q.i && !(q.i === ball.kp && state.t - ball.kt < 1),
      ).reduce((a, q) => (hyp(q.x - state.tg.x, q.y - state.tg.y) < hyp(a.x - state.tg.x, a.y - state.tg.y) ? q : a));
      if (nr === player) {
        const near = hyp(ball.x - state.tg.x, ball.y - state.tg.y) < 12 || hyp(ball.vx, ball.vy) < 6;
        return movePlayer(player, near ? ball.x : state.tg.x, near ? ball.y : state.tg.y, pace, dt);
      }
    }
    if (ball.o < 0 && !state.shot) {
      const nr = state.P.filter(
        q => q.t === t && !q.off && q.r !== 'G' && !(q.i === ball.kp && state.t - ball.kt < 0.6),
      ).reduce((a, q) => (hyp(q.x - ball.x, q.y - ball.y) < hyp(a.x - ball.x, a.y - ball.y) ? q : a));
      if (nr === player) return movePlayer(player, ball.x, ball.y, pace, dt);
    }
    if (player.r === 'F') hx = direction > 0 ? Math.min(hx, L - 9) : Math.max(hx, 9);
    movePlayer(
      player,
      clamp(hx, 2, L - 2),
      clamp(hy + Math.sin(state.t * 0.8 + player.i) * 3, 2, WD - 2),
      pace * 0.85,
      dt,
    );
    return;
  }
  /* defending: nearest presses (and tackles), the rest hold shape */
  const cand = state.P.filter(
      q => q.t === t && !q.off && q.r !== 'G' && !(state.hum[t] && state.sel[t] === q.i) && q.dn <= 0,
    ),
    pr = cand.length
      ? cand.reduce((a, q) => (hyp(q.x - ball.x, q.y - ball.y) < hyp(a.x - ball.x, a.y - ball.y) ? q : a))
      : null;
  if (pr === player && !state.setp && state.chT > 1.2) {
    const carrier = ball.o >= 0 ? state.P[ball.o] : null;
    movePlayer(
      player,
      carrier ? carrier.x - direction * 0.6 : ball.x,
      carrier ? carrier.y : ball.y,
      pace * (state.hum[t] ? 0.82 : 0.93),
      dt,
    );
    if (
      carrier &&
      carrier.t !== t &&
      hyp(carrier.x - player.x, carrier.y - player.y) < 1.2 &&
      state.t - (player.tkT || 0) > 0.9 &&
      !(state.hum[carrier.t] && state.t - (carrier.card || 0) < 1.1)
    ) {
      player.tkT = state.t;
      const pw =
        0.42 +
        0.08 * (player.tck - carrier.drb) -
        (carrier.drib && state.t - carrier.drib < 0.6 ? 0.3 : 0) -
        (state.hum[carrier.t] ? 0.18 : 0);
      if (state.rnd() < 0.1) return this.foul(state, player, carrier, state.rnd() < 0.4);
      if (state.rnd() < pw) {
        ball.o = player.i;
        ball.lt = t;
        carrier.dn = 0.4;
        state.stat.tk[t]++;
        playMatchEffect('thup', { pitch: 0.8 });
        if (state.hum[carrier.t]) HAP('medium');
      }
    }
    return;
  }
  const mk = state.P.filter(q => q.t === A && !q.off && q.r !== 'G').reduce((a, q) =>
    hyp(q.x - hx, q.y - hy) < hyp(a.x - hx, a.y - hy) ? q : a,
  );
  const nb = hyp(mk.x - ball.x, mk.y - ball.y) < 22;
  hx = hx * (nb ? 0.5 : 0.7) + (mk.x - direction * 2.4) * (nb ? 0.5 : 0.3);
  hy = hy * (nb ? 0.5 : 0.7) + mk.y * (nb ? 0.5 : 0.3);
  movePlayer(player, clamp(hx, 1, L - 1), clamp(hy, 1, WD - 1), pace * 0.8, dt);
};
/* replays */
Z.rpF = function (state) {
  return {
    ts: state.t,
    P: state.P.map(p => [+p.x.toFixed(2), +p.y.toFixed(2), p.fa, p.sl > 0 ? 1 : 0]),
    b: [state.ball.x, state.ball.y, state.ball.z],
    cam: [state.cam.x, state.cam.y],
  };
};
Z.rpSet = function (state, f) {
  state.P.forEach((p, i) => {
    const a = f.P[i];
    if (a) {
      p.x = a[0];
      p.y = a[1];
      p.fa = a[2];
      p.rsl = a[3];
    }
  });
  state.ball.x = f.b[0];
  state.ball.y = f.b[1];
  state.ball.z = f.b[2];
  state.cam.x = f.cam[0];
  state.cam.y = f.cam[1];
};
Z.rpStart = function (state) {
  const f = state.frs.slice();
  state._rp = {
    f,
    k: 0,
    i: 0,
    len: Math.max(0.5, f[f.length - 1].ts - f[0].ts),
    end: this.rpF(state),
    o: state.ball.o,
  };
  state.ball.o = -1;
  state.rp = 1;
};
Z.rpStep = function (state, dt) {
  const R = state._rp;
  R.k += dt * 0.5;
  const startTime = R.f[0].ts;
  while (R.i < R.f.length - 1 && R.f[R.i + 1].ts - startTime <= R.k) R.i++;
  this.rpSet(state, R.f[R.i]);
  state.gr += dt;
  if (R.k >= R.len) this.rpEnd(state);
};
Z.rpEnd = function (state) {
  const R = state._rp;
  if (!R) return;
  this.rpSet(state, R.end);
  state.ball.o = R.o;
  state.P.forEach(p => (p.rsl = 0));
  state._rp = null;
  state.rp = 0;
  state.frs = [];
  state.gr = state.t - 1.6;
};
/* drawing */
let fieldBuffer = null;
