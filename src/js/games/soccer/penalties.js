/* Retro Soccer: penalties */
Z.penStart = function (state, t, shootout) {
  state.ph = 'pen';
  state.gr = state.t;
  const gx = goalX(state, t),
    direction = dirOf(state, t),
    keeper = state.P.find(q => q.t !== t && q.r === 'G' && !q.off),
    tk =
      state.P.filter(q => q.t === t && q.r === 'F' && !q.off)[0] ||
      state.P.find(q => q.t === t && !q.off && q.r !== 'G');
  state.P.forEach(p => {
    if (p.off) return;
    p.x = gx - direction * (20 + ((p.i * 7) % 9));
    p.y = MID - 14 + ((p.i * 5) % 28);
    p.vx = p.vy = 0;
    p.sl = 0;
    p.dn = 0;
  });
  keeper.x = gx + direction * 0.3;
  keeper.y = MID;
  tk.x = gx - direction * 12;
  tk.y = MID;
  state.frs = [];
  state.pen = { t, tk: tk.i, k: keeper.i, dv: null, kick: null, so: !!shootout };
  state.ball = { x: gx - direction * 11, y: MID, z: 0, vx: 0, vy: 0, vz: 0, o: -1, lt: t, kt: state.t, kp: tk.i };
  state.cam = { x: clamp(gx - direction * 8, VWm(state) / 2 - MX + 2, L + MX - 2 - VWm(state) / 2), y: MID };
  state.shot = null;
  state.in = [{}, {}];
};
Z.penIn = function (state, t, finger) {
  const pen = state.pen;
  if (!pen || pen.kick) return;
  const input = state.in[t];
  if (t === pen.t) {
    if (!input.pd) {
      input.pd = finger;
      input.pc = finger;
      return;
    }
  } else {
    if (pen.dv == null) {
      const w = this.toW(state, finger);
      pen.dv = w.Y < MID - 1.2 ? -1 : w.Y > MID + 1.2 ? 1 : 0;
      playMatchEffect('tok');
    }
    return;
  }
};
Z.penUp = function (state, t, b) {
  const pen = state.pen,
    input = state.in[t];
  if (!pen || pen.kick || t !== pen.t || !input.pd) return;
  const dx = b.bx - input.pd.bx,
    dy = b.by - input.pd.by,
    len = hyp(dx, dy);
  input.pd = null;
  if (len < 10) return;
  const [ux, uy] = walkDirection(dx, dy),
    direction = dirOf(state, t),
    p = clamp(len / (state.FBW * 0.24), 0.1, 1);
  const ang = Math.atan2(uy, Math.max(0.05, ux * direction)),
    cy = ux * direction > 0 ? MID + (clamp(ang / 0.45, -1.35, 1.35) * GW) / 2 : MID + (uy > 0 ? 9 : -9);
  this.penKick(state, cy, p);
};
Z.penKick = function (state, cy, p) {
  const pen = state.pen,
    ball = state.ball,
    t = pen.t,
    gx = goalX(state, t);
  cy = clamp(cy, G0 - 3, G1 + 3);
  const cz = p > 0.9 ? 2.3 + (p - 0.9) * 12 : 0.3 + p * 1.2,
    tc = 0.5;
  if (pen.dv == null)
    pen.dv = state.hum[1 - t] && (state.live || state.tv) ? 0 : [-1, 0, 1][Math.floor(state.rnd() * 3)];
  pen.kick = { cy, cz, t0: state.t };
  ball.vx = (gx - ball.x) / tc;
  ball.vy = (cy - ball.y) / tc;
  ball.vz = (cz + 4.9 * tc * tc) / tc;
  ball.kt = state.t;
  const zone = cy < MID - 1.2 ? -1 : cy > MID + 1.2 ? 1 : 0,
    on = cy > G0 && cy < G1 && cz < GOAL_HEIGHT,
    save = on && zone === pen.dv && state.rnd() < (Math.abs(cy - MID) > 3 ? 0.55 : 0.85);
  pen.save = save;
  pen.on = on;
  state.stat.sh[t]++;
  playMatchEffect('tok');
  HAP('medium');
};
Z.penStep = function (state, dt) {
  const pen = state.pen,
    ball = state.ball,
    t = pen.t,
    K = state.P[pen.k],
    tk = state.P[pen.tk],
    gx = goalX(state, t),
    direction = dirOf(state, t);
  if (!pen.kick) {
    movePlayer(tk, ball.x - direction * 0.8, ball.y, 3, dt);
    if (!state.hum[t] && state.t - state.gr > 2.2)
      this.penKick(state, MID + (state.rnd() - 0.5) * (GW + 2), 0.55 + state.rnd() * 0.3);
    if (state.hum[t] && state.t - state.gr > 9 && !state.in[t].pd)
      this.penKick(state, MID + (state.rnd() - 0.5) * 4, 0.5);
    if (!state.hum[1 - t] && pen.dv == null && state.t - state.gr > 1) pen.dv = null;
    return;
  }
  const e = state.t - pen.kick.t0;
  if (pen.dv != null) movePlayer(K, gx + direction * 0.2, MID + pen.dv * 3, 8, dt);
  if (e < 0.5) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.vz -= 9.8 * dt;
    ball.z = Math.max(0, ball.z + ball.vz * dt);
    if (pen.save && e > 0.38) {
      ball.vx *= -0.3;
      ball.vy *= 0.2;
      ball.vz = 2;
    }
    return;
  }
  if (pen.done) return;
  pen.done = 1;
  const so = pen.so;
  if (pen.on && !pen.save) {
    if (so) {
      state.pens.k[t]++;
      this.penNext(state, 'SCORED!');
    } else {
      state.ball.kp = pen.tk;
      this.goal(state, t, 'penalty');
    }
  } else {
    const tx = pen.save ? 'SAVED!' : 'MISSED!';
    if (so) this.penNext(state, tx);
    else this.endChance(state, tx, pen.save ? 'The keeper guessed right' : 'Off target');
  }
};
Z.penNext = function (state, txt) {
  const pens = state.pens;
  pens.n[state.pen.t]++;
  state.ph = 'after';
  state.gr = state.t;
  state.res = { txt, sub: `Penalties ${pens.k[0]} - ${pens.k[1]}`, t: state.t, ok: 0, so: 1 };
};
Z.soDone = function (state) {
  const pens = state.pens,
    a = pens.k[0],
    b = pens.k[1],
    na = pens.n[0],
    nb = pens.n[1];
  if (na === nb && na >= 5 && a !== b) return true;
  if (na <= 5 && nb <= 5) {
    if (a + (5 - na) < b || b + (5 - nb) < a) return true;
  }
  return false;
};
/* simulation */
