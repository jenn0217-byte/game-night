/* Retro Soccer: aiming, passing and shooting */
Z.aimHere = function (state, t) {
  const input = state.in[t];
  if (!input.d || !input.c || !this.hasBall(state, t)) return null;
  const dx = input.c.bx - input.d.bx,
    dy = input.c.by - input.d.by,
    len = hyp(dx, dy);
  if (len < 10) return null;
  const [ux, uy] = walkDirection(dx, dy),
    p = clamp(len / (state.FBW * 0.24), 0.08, 1),
    carrier = state.P[state.ball.o],
    gx = goalX(state, t),
    direction = dirOf(state, t);
  const distanceToGoal = Math.abs(gx - carrier.x),
    ty = ux * direction > 0.15 ? carrier.y + (uy / Math.abs(ux)) * distanceToGoal : null,
    shot = distanceToGoal < 36 && ty != null && ty > G0 - 9 && ty < G1 + 9;
  const isCorner = state.setp === 'corner',
    shot2 = shot && !isCorner;
  let dist = shot2 ? distanceToGoal + 2 : 4 + p * 41,
    loft = isCorner || (!shot && p > 0.74),
    ax = ux,
    ay = uy,
    mate = -1;
  /* aim assist: a pass that lands near a teammate goes to him (a step ahead of where he is running) */
  if (!shot2) {
    const tx = carrier.x + ux * dist,
      ty0 = carrier.y + uy * dist;
    let bd = isCorner ? 9 : 7;
    state.P.forEach(q => {
      if (q.t !== t || q === carrier || q.off || q.r === 'G') return;
      const d2 = hyp(q.x - tx, q.y - ty0);
      if (d2 < bd) {
        bd = d2;
        mate = q.i;
      }
    });
    if (mate >= 0) {
      const q = state.P[mate],
        qx = q.x + q.vx * 0.45 + direction * 1.2,
        qy = q.y + q.vy * 0.45,
        vx = qx - carrier.x,
        vy = qy - carrier.y,
        l = hyp(vx, vy) || 1;
      if (l > 3) {
        ax = vx / l;
        ay = vy / l;
        dist = l;
        loft = isCorner || (loft && l > 18);
      } else mate = -1;
    }
  }
  return {
    ux: ax,
    uy: ay,
    p,
    shot: shot2,
    dist,
    loft,
    tx: carrier.x + ax * dist,
    ty: carrier.y + ay * dist,
    cy: ty,
    mate,
  };
};
Z.kick = function (state, t, dx, dy, len, A0) {
  state.setp = null;
  const aim =
    A0 ||
    this.aimInfo(state, t) ||
    (() => {
      const [ux, uy] = walkDirection(dx, dy);
      return { ux, uy, p: clamp(len / (state.FBW * 0.24), 0.08, 1), shot: 0, dist: 20, loft: 0 };
    })();
  const ball = state.ball,
    c = state.P[ball.o];
  ball.o = -1;
  ball.kt = state.t;
  ball.kp = c.i;
  ball.lt = t;
  state.hint = Math.max(state.hint, 1);
  playMatchEffect('tok');
  HAP('light');
  if (aim.shot) return this.shoot(state, t, c, aim.cy, aim.p, 0);
  if (aim.loft) {
    const T0 = 0.9 + aim.p * 0.9;
    ball.vz = 4.9 * T0;
    ball.vx = (aim.ux * aim.dist) / T0;
    ball.vy = (aim.uy * aim.dist) / T0;
  } else {
    const v = aim.dist * 0.75 + 3;
    ball.vx = aim.ux * v;
    ball.vy = aim.uy * v;
    ball.vz = 0;
  }
  state.tg = {
    x: clamp(c.x + aim.ux * aim.dist, 1, L - 1),
    y: clamp(c.y + aim.uy * aim.dist, 1, WD - 1),
    t,
    until: state.t + 2.4,
  };
};
Z.passTo = function (state, t, q) {
  const carrier = state.P[state.ball.o],
    direction = dirOf(state, t),
    qx = q.x + q.vx * 0.45 + direction * 1.2,
    qy = q.y + q.vy * 0.45,
    vx = qx - carrier.x,
    vy = qy - carrier.y,
    l = hyp(vx, vy) || 1;
  this.kick(state, t, 0, 0, 0, {
    ux: vx / l,
    uy: vy / l,
    p: 0.5,
    shot: 0,
    dist: l,
    loft: l > 26,
    tx: qx,
    ty: qy,
    cy: null,
    mate: q.i,
  });
};
Z.quickShot = function (state, t) {
  const ball = state.ball,
    c = state.P[ball.o];
  ball.o = -1;
  ball.kt = state.t;
  ball.kp = c.i;
  ball.lt = t;
  const err = (6 - c.tec) * 0.9;
  this.shoot(state, t, c, MID + (state.rnd() - 0.5) * (GW + err * 2), 0.8, 1);
  playMatchEffect('tok');
  HAP('medium');
};
Z.shoot = function (state, t, kicker, cy, p, quick) {
  const ball = state.ball,
    gx = goalX(state, t),
    direction = dirOf(state, t);
  cy = cy + (state.rnd() - 0.5) * (5.5 - kicker.tec) * 0.5;
  const dist = hyp(gx - kicker.x, cy - kicker.y),
    v = 15 + p * 19,
    crossTime = dist / v;
  ball.vx = (gx - kicker.x) / crossTime + direction * 0.3;
  ball.vy = (cy - kicker.y) / crossTime;
  const cz = p > 0.86 ? 2.2 + (p - 0.86) * 14 : p > 0.6 ? (p - 0.6) * 5 : 0.3;
  ball.vz = (cz + 4.9 * crossTime * crossTime) / crossTime;
  ball.x = kicker.x;
  ball.y = kicker.y;
  state.stat.sh[t]++;
  const keeper = state.P.find(q => q.t !== t && q.r === 'G' && !q.off),
    on = cy > G0 && cy < G1 && cz < GOAL_HEIGHT;
  let save = 0,
    par = 0;
  if (on && keeper) {
    const need = Math.abs(cy - keeper.y) - 0.5,
      cover = Math.max(0, crossTime - 0.3) * (4.6 + keeper.tck * 0.35),
      edge = Math.min(Math.abs(cy - G0), Math.abs(cy - G1));
    const pr =
      need <= Math.min(cover, 3.4)
        ? (edge < 0.7 ? 0.4 : edge < 1.6 ? 0.6 : 0.8) - (quick ? 0.05 : 0)
        : need < cover + 0.8
          ? 0.2
          : 0.03;
    save = state.rnd() < pr ? 1 : 0;
    par = save && state.rnd() < (state.wx === 'rain' ? 0.55 : 0.3) ? 1 : 0;
  }
  const wood =
    !save &&
    (((Math.abs(cy - G0) < 0.32 || Math.abs(cy - G1) < 0.32) && cz < GOAL_HEIGHT) ||
      (cz > GOAL_HEIGHT - 0.18 && cz < GOAL_HEIGHT + 0.3 && cy > G0 && cy < G1));
  if (on) state.stat.ot[t]++;
  state.shot = {
    t,
    wood,
    cy: clamp(cy, G0 - 4, G1 + 4),
    cz,
    tc: crossTime,
    t0: state.t,
    save,
    par,
    on,
    k: keeper ? keeper.i : -1,
    kx: keeper ? keeper.x : 0,
    ky: keeper ? keeper.y : 0,
    dist: Math.round(hyp(gx - kicker.x, MID - kicker.y)),
    who: kicker.i,
  };
  state.tg = null;
};
Z.dribble = function (state, t, dx, dy) {
  const ball = state.ball,
    c = state.P[ball.o];
  const [ux, uy] = walkDirection(dx, dy);

  c.bx = ux;
  c.by = uy;
  ball.o = -1;
  ball.kt = state.t - 0.1;
  ball.kp = c.i;
  ball.lt = t;
  ball.vx = ux * 9.5;
  ball.vy = uy * 9.5;
  ball.vz = 0;
  c.drib = state.t;
  playMatchEffect('tok', { pitch: 1.4 });
};
Z.slide = function (state, t, dx, dy) {
  const p = state.P[state.sel[t]];
  if (!p || p.sl > 0 || p.dn > 0) return;
  let [ux, uy] = walkDirection(dx, dy);
  const ball = state.ball,
    bx = ball.x - p.x,
    by = ball.y - p.y,
    bl = hyp(bx, by);
  if (bl < 4.5 && bl > 0.1 && (ux * bx + uy * by) / bl > 0.35) {
    ux = bx / bl;
    uy = by / bl;
  }
  p.sl = 0.55;
  p.sdx = ux;
  p.sdy = uy;
  p.fa = ux >= 0 ? 1 : -1;
  playMatchEffect('thup', { pitch: 1.3 });
  HAP('light');
};
/* the flow */
Z.tick = function (state, txt, sub) {
  state.tk = { txt, sub: sub || '', t: state.t };
};
