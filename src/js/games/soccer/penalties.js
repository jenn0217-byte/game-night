/* Retro Soccer: penalties */
Z.penStart = function (S, t, shootout) {
  S.ph = 'pen';
  S.gr = S.t;
  const gx = goalX(S, t),
    d = dirOf(S, t),
    K = S.P.find(q => q.t !== t && q.r === 'G' && !q.off),
    tk = S.P.filter(q => q.t === t && q.r === 'F' && !q.off)[0] || S.P.find(q => q.t === t && !q.off && q.r !== 'G');
  S.P.forEach(p => {
    if (p.off) return;
    p.x = gx - d * (20 + ((p.i * 7) % 9));
    p.y = MID - 14 + ((p.i * 5) % 28);
    p.vx = p.vy = 0;
    p.sl = 0;
    p.dn = 0;
  });
  K.x = gx + d * 0.3;
  K.y = MID;
  tk.x = gx - d * 12;
  tk.y = MID;
  S.frs = [];
  S.pen = { t, tk: tk.i, k: K.i, dv: null, kick: null, so: !!shootout };
  S.ball = { x: gx - d * 11, y: MID, z: 0, vx: 0, vy: 0, vz: 0, o: -1, lt: t, kt: S.t, kp: tk.i };
  S.cam = { x: clamp(gx - d * 8, VWm(S) / 2 - MX + 2, L + MX - 2 - VWm(S) / 2), y: MID };
  S.shot = null;
  S.in = [{}, {}];
};
Z.penIn = function (S, t, b) {
  const P = S.pen;
  if (!P || P.kick) return;
  const I = S.in[t];
  if (t === P.t) {
    if (!I.pd) {
      I.pd = b;
      I.pc = b;
      return;
    }
  } else {
    if (P.dv == null) {
      const w = this.toW(S, b);
      P.dv = w.Y < MID - 1.2 ? -1 : w.Y > MID + 1.2 ? 1 : 0;
      playMatchEffect('tok');
    }
    return;
  }
};
Z.penUp = function (S, t, b) {
  const P = S.pen,
    I = S.in[t];
  if (!P || P.kick || t !== P.t || !I.pd) return;
  const dx = b.bx - I.pd.bx,
    dy = b.by - I.pd.by,
    len = hyp(dx, dy);
  I.pd = null;
  if (len < 10) return;
  const [ux, uy] = wdir(dx, dy),
    d = dirOf(S, t),
    p = clamp(len / (S.FBW * 0.24), 0.1, 1);
  const ang = Math.atan2(uy, Math.max(0.05, ux * d)),
    cy = ux * d > 0 ? MID + (clamp(ang / 0.45, -1.35, 1.35) * GW) / 2 : MID + (uy > 0 ? 9 : -9);
  this.penKick(S, cy, p);
};
Z.penKick = function (S, cy, p) {
  const P = S.pen,
    B = S.ball,
    t = P.t,
    gx = goalX(S, t);
  cy = clamp(cy, G0 - 3, G1 + 3);
  const cz = p > 0.9 ? 2.3 + (p - 0.9) * 12 : 0.3 + p * 1.2,
    tc = 0.5;
  if (P.dv == null) P.dv = S.hum[1 - t] && (S.live || S.tv) ? 0 : [-1, 0, 1][Math.floor(S.rnd() * 3)];
  P.kick = { cy, cz, t0: S.t };
  B.vx = (gx - B.x) / tc;
  B.vy = (cy - B.y) / tc;
  B.vz = (cz + 4.9 * tc * tc) / tc;
  B.kt = S.t;
  const zone = cy < MID - 1.2 ? -1 : cy > MID + 1.2 ? 1 : 0,
    on = cy > G0 && cy < G1 && cz < GH,
    save = on && zone === P.dv && S.rnd() < (Math.abs(cy - MID) > 3 ? 0.55 : 0.85);
  P.save = save;
  P.on = on;
  S.stat.sh[t]++;
  playMatchEffect('tok');
  HAP('medium');
};
Z.penStep = function (S, dt) {
  const P = S.pen,
    B = S.ball,
    t = P.t,
    K = S.P[P.k],
    tk = S.P[P.tk],
    gx = goalX(S, t),
    d = dirOf(S, t);
  if (!P.kick) {
    mvP(tk, B.x - d * 0.8, B.y, 3, dt);
    if (!S.hum[t] && S.t - S.gr > 2.2) this.penKick(S, MID + (S.rnd() - 0.5) * (GW + 2), 0.55 + S.rnd() * 0.3);
    if (S.hum[t] && S.t - S.gr > 9 && !S.in[t].pd) this.penKick(S, MID + (S.rnd() - 0.5) * 4, 0.5);
    if (!S.hum[1 - t] && P.dv == null && S.t - S.gr > 1) P.dv = null;
    return;
  }
  const e = S.t - P.kick.t0;
  if (P.dv != null) mvP(K, gx + d * 0.2, MID + P.dv * 3, 8, dt);
  if (e < 0.5) {
    B.x += B.vx * dt;
    B.y += B.vy * dt;
    B.vz -= 9.8 * dt;
    B.z = Math.max(0, B.z + B.vz * dt);
    if (P.save && e > 0.38) {
      B.vx *= -0.3;
      B.vy *= 0.2;
      B.vz = 2;
    }
    return;
  }
  if (P.done) return;
  P.done = 1;
  const so = P.so;
  if (P.on && !P.save) {
    if (so) {
      S.pens.k[t]++;
      this.penNext(S, 'SCORED!');
    } else {
      S.ball.kp = P.tk;
      this.goal(S, t, 'penalty');
    }
  } else {
    const tx = P.save ? 'SAVED!' : 'MISSED!';
    if (so) this.penNext(S, tx);
    else this.endChance(S, tx, P.save ? 'The keeper guessed right' : 'Off target');
  }
};
Z.penNext = function (S, txt) {
  const N = S.pens;
  N.n[S.pen.t]++;
  S.ph = 'after';
  S.gr = S.t;
  S.res = { txt, sub: `Penalties ${N.k[0]} - ${N.k[1]}`, t: S.t, ok: 0, so: 1 };
};
Z.soDone = function (S) {
  const N = S.pens,
    a = N.k[0],
    b = N.k[1],
    na = N.n[0],
    nb = N.n[1];
  if (na === nb && na >= 5 && a !== b) return true;
  if (na <= 5 && nb <= 5) {
    if (a + (5 - na) < b || b + (5 - nb) < a) return true;
  }
  return false;
};
/* simulation */
