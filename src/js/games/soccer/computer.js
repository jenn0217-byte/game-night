/* Retro Soccer: the computer players */
Z.ai = function (S, p, dt) {
  const B = S.ball,
    t = p.t,
    A = S.ch.t,
    d = dirOf(S, t),
    sp = SPD(S, p);
  let [hx, hy] = HOME(S, p, B.x, B.y, A);
  if (p.wall && S.setp) {
    return;
  }
  p.wall = 0;
  if (t === A) {
    if (S.tg && S.tg.t === t && S.t < S.tg.until) {
      const nr = S.P.filter(
        q => q.t === t && !q.off && q.r !== 'G' && B.o !== q.i && !(q.i === B.kp && S.t - B.kt < 1),
      ).reduce((a, q) => (hyp(q.x - S.tg.x, q.y - S.tg.y) < hyp(a.x - S.tg.x, a.y - S.tg.y) ? q : a));
      if (nr === p) {
        const near = hyp(B.x - S.tg.x, B.y - S.tg.y) < 12 || hyp(B.vx, B.vy) < 6;
        return mvP(p, near ? B.x : S.tg.x, near ? B.y : S.tg.y, sp, dt);
      }
    }
    if (B.o < 0 && !S.shot) {
      const nr = S.P.filter(q => q.t === t && !q.off && q.r !== 'G' && !(q.i === B.kp && S.t - B.kt < 0.6)).reduce(
        (a, q) => (hyp(q.x - B.x, q.y - B.y) < hyp(a.x - B.x, a.y - B.y) ? q : a),
      );
      if (nr === p) return mvP(p, B.x, B.y, sp, dt);
    }
    if (p.r === 'F') hx = d > 0 ? Math.min(hx, L - 9) : Math.max(hx, 9);
    mvP(p, clamp(hx, 2, L - 2), clamp(hy + Math.sin(S.t * 0.8 + p.i) * 3, 2, WD - 2), sp * 0.85, dt);
    return;
  }
  /* defending: nearest presses (and tackles), the rest hold shape */
  const cand = S.P.filter(q => q.t === t && !q.off && q.r !== 'G' && !(S.hum[t] && S.sel[t] === q.i) && q.dn <= 0),
    pr = cand.length ? cand.reduce((a, q) => (hyp(q.x - B.x, q.y - B.y) < hyp(a.x - B.x, a.y - B.y) ? q : a)) : null;
  if (pr === p && !S.setp && S.chT > 1.2) {
    const o = B.o >= 0 ? S.P[B.o] : null;
    mvP(p, o ? o.x - d * 0.6 : B.x, o ? o.y : B.y, sp * (S.hum[t] ? 0.82 : 0.93), dt);
    if (
      o &&
      o.t !== t &&
      hyp(o.x - p.x, o.y - p.y) < 1.2 &&
      S.t - (p.tkT || 0) > 0.9 &&
      !(S.hum[o.t] && S.t - (o.card || 0) < 1.1)
    ) {
      p.tkT = S.t;
      const pw = 0.42 + 0.08 * (p.tck - o.drb) - (o.drib && S.t - o.drib < 0.6 ? 0.3 : 0) - (S.hum[o.t] ? 0.18 : 0);
      if (S.rnd() < 0.1) return this.foul(S, p, o, S.rnd() < 0.4);
      if (S.rnd() < pw) {
        B.o = p.i;
        B.lt = t;
        o.dn = 0.4;
        S.stat.tk[t]++;
        playMatchEffect('thup', { pitch: 0.8 });
        if (S.hum[o.t]) HAP('medium');
      }
    }
    return;
  }
  const mk = S.P.filter(q => q.t === A && !q.off && q.r !== 'G').reduce((a, q) =>
    hyp(q.x - hx, q.y - hy) < hyp(a.x - hx, a.y - hy) ? q : a,
  );
  const nb = hyp(mk.x - B.x, mk.y - B.y) < 22;
  hx = hx * (nb ? 0.5 : 0.7) + (mk.x - d * 2.4) * (nb ? 0.5 : 0.3);
  hy = hy * (nb ? 0.5 : 0.7) + mk.y * (nb ? 0.5 : 0.3);
  mvP(p, clamp(hx, 1, L - 1), clamp(hy, 1, WD - 1), sp * 0.8, dt);
};
/* replays */
Z.rpF = function (S) {
  return {
    ts: S.t,
    P: S.P.map(p => [+p.x.toFixed(2), +p.y.toFixed(2), p.fa, p.sl > 0 ? 1 : 0]),
    b: [S.ball.x, S.ball.y, S.ball.z],
    cam: [S.cam.x, S.cam.y],
  };
};
Z.rpSet = function (S, f) {
  S.P.forEach((p, i) => {
    const a = f.P[i];
    if (a) {
      p.x = a[0];
      p.y = a[1];
      p.fa = a[2];
      p.rsl = a[3];
    }
  });
  S.ball.x = f.b[0];
  S.ball.y = f.b[1];
  S.ball.z = f.b[2];
  S.cam.x = f.cam[0];
  S.cam.y = f.cam[1];
};
Z.rpStart = function (S) {
  const f = S.frs.slice();
  S._rp = { f, k: 0, i: 0, len: Math.max(0.5, f[f.length - 1].ts - f[0].ts), end: this.rpF(S), o: S.ball.o };
  S.ball.o = -1;
  S.rp = 1;
};
Z.rpStep = function (S, dt) {
  const R = S._rp;
  R.k += dt * 0.5;
  const t0 = R.f[0].ts;
  while (R.i < R.f.length - 1 && R.f[R.i + 1].ts - t0 <= R.k) R.i++;
  this.rpSet(S, R.f[R.i]);
  S.gr += dt;
  if (R.k >= R.len) this.rpEnd(S);
};
Z.rpEnd = function (S) {
  const R = S._rp;
  if (!R) return;
  this.rpSet(S, R.end);
  S.ball.o = R.o;
  S.P.forEach(p => (p.rsl = 0));
  S._rp = null;
  S.rp = 0;
  S.frs = [];
  S.gr = S.t - 1.6;
};
/* drawing */
let FBUF = null;
