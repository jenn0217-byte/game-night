/* Retro Soccer: aiming, passing and shooting */
Z.aimHere = function (S, t) {
  const I = S.in[t];
  if (!I.d || !I.c || !this.hasBall(S, t)) return null;
  const dx = I.c.bx - I.d.bx,
    dy = I.c.by - I.d.by,
    len = hyp(dx, dy);
  if (len < 10) return null;
  const [ux, uy] = wdir(dx, dy),
    p = clamp(len / (S.FBW * 0.24), 0.08, 1),
    c = S.P[S.ball.o],
    gx = goalX(S, t),
    d = dirOf(S, t);
  const toG = Math.abs(gx - c.x),
    ty = ux * d > 0.15 ? c.y + (uy / Math.abs(ux)) * toG : null,
    shot = toG < 36 && ty != null && ty > G0 - 9 && ty < G1 + 9;
  const crn = S.setp === 'corner',
    shot2 = shot && !crn;
  let dist = shot2 ? toG + 2 : 4 + p * 41,
    loft = crn || (!shot && p > 0.74),
    ax = ux,
    ay = uy,
    mate = -1;
  /* aim assist: a pass that lands near a teammate goes to him (a step ahead of where he is running) */
  if (!shot2) {
    const tx = c.x + ux * dist,
      ty0 = c.y + uy * dist;
    let bd = crn ? 9 : 7;
    S.P.forEach(q => {
      if (q.t !== t || q === c || q.off || q.r === 'G') return;
      const d2 = hyp(q.x - tx, q.y - ty0);
      if (d2 < bd) {
        bd = d2;
        mate = q.i;
      }
    });
    if (mate >= 0) {
      const q = S.P[mate],
        qx = q.x + q.vx * 0.45 + d * 1.2,
        qy = q.y + q.vy * 0.45,
        vx = qx - c.x,
        vy = qy - c.y,
        l = hyp(vx, vy) || 1;
      if (l > 3) {
        ax = vx / l;
        ay = vy / l;
        dist = l;
        loft = crn || (loft && l > 18);
      } else mate = -1;
    }
  }
  return { ux: ax, uy: ay, p, shot: shot2, dist, loft, tx: c.x + ax * dist, ty: c.y + ay * dist, cy: ty, mate };
};
Z.kick = function (S, t, dx, dy, len, A0) {
  S.setp = null;
  const A =
    A0 ||
    this.aimInfo(S, t) ||
    (() => {
      const [ux, uy] = wdir(dx, dy);
      return { ux, uy, p: clamp(len / (S.FBW * 0.24), 0.08, 1), shot: 0, dist: 20, loft: 0 };
    })();
  const B = S.ball,
    c = S.P[B.o];
  B.o = -1;
  B.kt = S.t;
  B.kp = c.i;
  B.lt = t;
  S.hint = Math.max(S.hint, 1);
  playMatchEffect('tok');
  HAP('light');
  if (A.shot) return this.shoot(S, t, c, A.cy, A.p, 0);
  if (A.loft) {
    const T0 = 0.9 + A.p * 0.9;
    B.vz = 4.9 * T0;
    B.vx = (A.ux * A.dist) / T0;
    B.vy = (A.uy * A.dist) / T0;
  } else {
    const v = A.dist * 0.75 + 3;
    B.vx = A.ux * v;
    B.vy = A.uy * v;
    B.vz = 0;
  }
  S.tg = { x: clamp(c.x + A.ux * A.dist, 1, L - 1), y: clamp(c.y + A.uy * A.dist, 1, WD - 1), t, until: S.t + 2.4 };
};
Z.passTo = function (S, t, q) {
  const c = S.P[S.ball.o],
    d = dirOf(S, t),
    qx = q.x + q.vx * 0.45 + d * 1.2,
    qy = q.y + q.vy * 0.45,
    vx = qx - c.x,
    vy = qy - c.y,
    l = hyp(vx, vy) || 1;
  this.kick(S, t, 0, 0, 0, {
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
Z.quickShot = function (S, t) {
  const B = S.ball,
    c = S.P[B.o];
  B.o = -1;
  B.kt = S.t;
  B.kp = c.i;
  B.lt = t;
  const err = (6 - c.tec) * 0.9;
  this.shoot(S, t, c, MID + (S.rnd() - 0.5) * (GW + err * 2), 0.8, 1);
  playMatchEffect('tok');
  HAP('medium');
};
Z.shoot = function (S, t, c, cy, p, quick) {
  const B = S.ball,
    gx = goalX(S, t),
    d = dirOf(S, t);
  cy = cy + (S.rnd() - 0.5) * (5.5 - c.tec) * 0.5;
  const dist = hyp(gx - c.x, cy - c.y),
    v = 15 + p * 19,
    tc = dist / v;
  B.vx = (gx - c.x) / tc + d * 0.3;
  B.vy = (cy - c.y) / tc;
  const cz = p > 0.86 ? 2.2 + (p - 0.86) * 14 : p > 0.6 ? (p - 0.6) * 5 : 0.3;
  B.vz = (cz + 4.9 * tc * tc) / tc;
  B.x = c.x;
  B.y = c.y;
  S.stat.sh[t]++;
  const K = S.P.find(q => q.t !== t && q.r === 'G' && !q.off),
    on = cy > G0 && cy < G1 && cz < GH;
  let save = 0,
    par = 0;
  if (on && K) {
    const need = Math.abs(cy - K.y) - 0.5,
      cover = Math.max(0, tc - 0.3) * (4.6 + K.tck * 0.35),
      edge = Math.min(Math.abs(cy - G0), Math.abs(cy - G1));
    const pr =
      need <= Math.min(cover, 3.4)
        ? (edge < 0.7 ? 0.4 : edge < 1.6 ? 0.6 : 0.8) - (quick ? 0.05 : 0)
        : need < cover + 0.8
          ? 0.2
          : 0.03;
    save = S.rnd() < pr ? 1 : 0;
    par = save && S.rnd() < (S.wx === 'rain' ? 0.55 : 0.3) ? 1 : 0;
  }
  const wood =
    !save &&
    (((Math.abs(cy - G0) < 0.32 || Math.abs(cy - G1) < 0.32) && cz < GH) ||
      (cz > GH - 0.18 && cz < GH + 0.3 && cy > G0 && cy < G1));
  if (on) S.stat.ot[t]++;
  S.shot = {
    t,
    wood,
    cy: clamp(cy, G0 - 4, G1 + 4),
    cz,
    tc,
    t0: S.t,
    save,
    par,
    on,
    k: K ? K.i : -1,
    kx: K ? K.x : 0,
    ky: K ? K.y : 0,
    dist: Math.round(hyp(gx - c.x, MID - c.y)),
    who: c.i,
  };
  S.tg = null;
};
Z.dribble = function (S, t, dx, dy) {
  const B = S.ball,
    c = S.P[B.o];
  const [ux, uy] = wdir(dx, dy);

  c.bx = ux;
  c.by = uy;
  B.o = -1;
  B.kt = S.t - 0.1;
  B.kp = c.i;
  B.lt = t;
  B.vx = ux * 9.5;
  B.vy = uy * 9.5;
  B.vz = 0;
  c.drib = S.t;
  playMatchEffect('tok', { pitch: 1.4 });
};
Z.slide = function (S, t, dx, dy) {
  const p = S.P[S.sel[t]];
  if (!p || p.sl > 0 || p.dn > 0) return;
  let [ux, uy] = wdir(dx, dy);
  const B = S.ball,
    bx = B.x - p.x,
    by = B.y - p.y,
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
Z.tick = function (S, txt, sub) {
  S.tk = { txt, sub: sub || '', t: S.t };
};
