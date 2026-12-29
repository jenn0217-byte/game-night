/* QB Toss: sets up one play and reads the finger */
/* one offensive play */
Q.setupPlayers = function (S) {
  const r = S.rnd,
    L = S.los,
    pk = a => a[Math.floor(r() * a.length)],
    R0 = S.dpos ? Object.fromEntries(Object.keys(ONAMES).map(k => [k, { n: ONAMES[k], s: S.M.op.off || 3 }])) : S.ros;
  const STQ = k => R0[k].s;
  const O = [];
  [-3.2, -1.6, 0, 1.6, 3.2].forEach((dy, i) => O.push({ r: 'OL', x: L + 0.8, y: MID + dy, sk: i + 1 }));
  const mk = (k, r0, x, y, rt, sp, star) => ({
    r: r0,
    k,
    x,
    y,
    x0: x,
    y0: y,
    rt: RT[rt],
    rn: rt,
    sp,
    nm: R0[k].n,
    tg: tagOf(R0[k].n),
    star,
    st: R0[k].s,
    sk: Math.floor(r() * 5),
  });
  O.push(
    mk('WR1', 'WR', L + 0.8, 5, pk(WRR), 6.9 + STQ('WR1') * 0.22 + r() * 0.3, STQ('WR1') >= 4),
    mk('WR2', 'WR', L + 0.8, 48.3, pk(WRR), 6.9 + STQ('WR2') * 0.22 + r() * 0.3, STQ('WR2') >= 4),
    mk('WR3', 'WR', L + 1.8, 14, pk(WRR), 6.8 + STQ('WR3') * 0.2 + r() * 0.3, STQ('WR3') >= 4),
    mk('TE', 'TE', L + 1, MID - 5, pk(TER), 6.0 + STQ('TE') * 0.2, STQ('TE') >= 4),
    mk('RB', 'RB', L + 5, MID + 3.6, pk(RBR), 6.4 + STQ('RB') * 0.2, STQ('RB') >= 4),
  );
  S.qb = { r: 'QB', x: L + 4.5, y: MID, sk: 0 };
  const df = S.dpos ? 0.95 + 0.03 * ST(S, 'DEF') : 0.94 + 0.025 * (S.M.op.def || 3),
    E = O.filter(p => p.rt),
    D = [];
  [-4.5, -1.5, 1.5, 4.5].forEach((dy, i) => D.push({ r: 'DL', x: L - 1.2, y: MID + dy, sp: 3, sk: (i + 2) % 5 }));
  D.push(
    { r: 'LB', x: L - 5, y: MID - 6, sp: 6.4 * df, man: E[3], sk: 1 },
    { r: 'LB', x: L - 5.5, y: MID, sp: 6.4 * df, man: E[4], sk: 3 },
    { r: 'LB', x: L - 5, y: MID + 6, sp: 6.5 * df, man: E[2], sk: 2 },
  );
  D.push(
    { r: 'CB', x: L - 6, y: 5.5, sp: 7.15 * df, man: E[0], sk: 3 },
    { r: 'CB', x: L - 6, y: 47.8, sp: 7.05 * df, man: E[1], sk: 2 },
    { r: 'S', x: L - 14, y: 16, sp: 7.2 * df, sk: 4 },
    { r: 'S', x: L - 14, y: 37, sp: 7.1 * df, sk: 0 },
  );
  D[Math.floor(r() * 4)].win = 1;
  S.O = O;
  S.E = E;
  S.D = D;
  S.RB = E[4];
  S.ph = 'pre';
  S.ball = null;
  S.car = null;
  S.aim = null;
  S.res = null;
  S.snap = 0;
  S.thrown = 0;
  S.hoff = 0;
  S.kk = null;
  S.run = 0;
  S.kr = 0;
  S.knee = null;
  S.dlg = S.down === 4 && !S.dpos ? (S.los <= 47 ? 'fg' : 'punt') : null;
  if (S.dpos || S.live) {
    D.forEach((p, i) => {
      p.nm = DNAMES[i];
      p.tg = tagOf(DNAMES[i]);
    });
    if (!S.uD || !D.includes(S.uD)) S.uD = D[S.uPick != null ? S.uPick : 5];
    S.cplan = this.planD(S);
    S.ufing = null;
    S.ujump = 0;
  }
};
Q.view = function (S) {
  const W = Math.round(geo(S).W * PX),
    z = S.cam.z;
  return { W, VW: Math.ceil(W / z), VH: Math.ceil(BH / z), z };
};
Q.toWorld = function (S, p) {
  const l = toL(S, p),
    bx = l.x * PX,
    by = l.y * PX,
    z = S.cam.z;
  const wx = Math.round(S.cam.x * XP) + bx / z,
    wy = Math.round(S.cam.y) + by / z;
  return { bx, by, X: wx / XP, Y: (wy - FT) / YP, wx, wy };
};
const PAUSE_X = W => Math.round(W * 0.5) + 64;
const BTN = (W, i) => ({ x: Math.round(W * (i ? 0.68 : 0.32)), y: BH - 34, w: 78, h: 20 });
const inB = (w, B) => Math.abs(w.bx - B.x) < B.w / 2 + 4 && Math.abs(w.by - B.y) < B.h / 2 + 4;
Q.down = function (S, p) {
  if (isG(S)) return this.gDown(S, p);
  return this.dW(S, this.toWorld(S, p), vRole(S));
};
Q.pressField = function (S, w, role, e) {
  const V = this.view(S);
  if (S.ph === 'lobby' || S.ph === 'count') return;
  S.tdns = S.tdns || {};
  S.tdn = S.tdns[role] = { t: S.t, bx: w.bx, by: w.by };
  if (S.paused) {
    S.paused = 0;
    return;
  }
  if (!S.live && !S.tv && w.by < 17 && Math.abs(w.bx - PAUSE_X(V.W)) < 14 && !S.final) {
    S.paused = 1;
    S.aim = null;
    return;
  }
  if (S.ph === 'intro' && inB(w, UB(V.W))) {
    this.uniCycle(S);
    return;
  }
  if (S.ph === 'intro') {
    if (inB(w, BTN(V.W, 1)) || (S.t - S.gr > 0.6 && w.by > 60)) {
      S.ph = 'toss';
      S.toss = { st: 'call', t: S.t };
      playEffect('tok');
    }
    return;
  }
  if (S.ph === 'toss') {
    const T = S.toss;
    if (!T) return;
    const i = inB(w, BTN(V.W, 0)) ? 0 : inB(w, BTN(V.W, 1)) ? 1 : -1;
    if (i < 0) return;
    if (T.st === 'call') {
      T.call = i ? 'T' : 'H';
      T.res = S.rnd() < 0.5 ? 'H' : 'T';
      T.st = 'flip';
      T.t = S.t;
      playEffect('tok');
    } else if (T.st === 'won') {
      this.afterToss(S, i === 0 ? 0 : 1);
    }
    return;
  }
  if (S.rp && S._rp) {
    rpSet(S, S._rp.end);
    S._rp = null;
    S.rp = 0;
    return;
  }
  if (S.res) return;
  if (role === 'd') {
    if (S.ph === 'kick') {
      if (S.kk && S.kk.kind === 'ko') this.kTap(S, e);
      return;
    }
    if (S.ph === 'pre' && !S.tv && !S.res) {
      const i = ptHit(w, V.W, 3);
      if (i >= 0) {
        S.cov = ['man', 'zone', 'blitz'][i];
        Q.applyCov(S);
        playEffect('tok');
        return;
      }
    }
    if (S.ph === 'pre') {
      let b = null,
        bd = 24;
      S.D.forEach((D, i) => {
        const k = Math.hypot((w.X - D.x) * XP, (w.Y - D.y) * YP + 8);
        if (k < bd) {
          bd = k;
          b = i;
        }
      });
      if (b != null) {
        S.uPick = b;
        S.uD = S.D[b];
        playEffect('tok');
      }
      return;
    }
    if (S.ph === 'live') {
      S.ufing = { X: w.X, Y: w.Y };
    }
    return;
  }
  if (S.ph === 'kick') {
    if (S.kk.kind !== 'ko') this.kTap(S, e);
    return;
  }
  if (S.kr && S.knee && S.t - S.knee < 1.3 && S.car && !S.car.go) {
    S.lastF = [S.car.x, S.car.y];
    return this.end(S, 'tb', 85);
  }
  if (S.ph === 'pre' && !S.tv && S.pk && !S.dlg && !S.res) {
    const i = ptHit(w, V.W, 3);
    if (i >= 0) {
      this.applyPlay(S, i);
      playEffect('tok');
      return;
    }
  }
  if (S.ph === 'pre') {
    if (S.t - S.gr < 1.1) return;
    if (S.dlg) {
      if (inB(w, BTN(V.W, 0))) {
        S.dlg = null;
        return;
      }
      if (inB(w, BTN(V.W, 1))) {
        if (S.dlg === 'fg') {
          S.dlg = null;
          this.kickStart(S, 'fg');
        } else {
          S.dlg = null;
          this.puntStart(S);
        }
      }
      return;
    }
    const R = S.RB,
      dx = (w.X - R.x) * XP,
      dy = (w.Y - R.y) * YP + 8;
    if (Math.hypot(dx, dy) < 18) {
      S.ph = 'live';
      S.snap = S.t;
      S.hoff = S.t;
      S.run = 1;
      playEffect('tok');
      return;
    }
    S.ph = 'live';
    S.snap = S.t;
    playEffect('tok');
  }
  if (S.ph !== 'live' || S.car || S.kr) return;
  if (!S.ball && !S.hoff) S.aim = { a: w, b: w };
};
Q.move = function (S, p) {
  if (isG(S)) return this.gMove(S, p);
  this.mW(S, this.toWorld(S, p), vRole(S));
};
Q.mW = function (S, w, role) {
  if (role === 'd') {
    if (S.ufing) S.ufing = { X: w.X, Y: w.Y };
    return;
  }
  if (S.aim) S.aim.b = w;
};
Q.tgt = function (S) {
  const A = S.aim;
  if (!A) return null;
  const z = S.cam.z,
    dx = (A.b.bx - A.a.bx) / z,
    dy = (A.b.by - A.a.by) / z;
  let fx = (dx / XP) * 2.4,
    fy = (dy / YP) * 1.25;
  if (Math.hypot(fx, fy * 0.5) < 3) return null;
  const mx = 25 + ST(S, 'QB') * 7,
    d = Math.hypot(fx, fy);
  if (d > mx) {
    fx *= mx / d;
    fy *= mx / d;
  }
  return [Math.max(0.5, S.qb.x - fx), Math.max(0.5, Math.min(FH - 0.5, S.qb.y - fy))];
};
Q.up = function (S, p) {
  if (isG(S)) return this.gUp(S, p);
  this.uW(S, this.toWorld(S, p), vRole(S));
};
Q.releaseField = function (S, w, role) {
  const td = S.tdns && S.tdns[role];
  if (!td) return;
  S.tdn = td;
  S.tdns[role] = null;
  const dxb = w.bx - td.bx,
    dyb = w.by - td.by;
  if (role === 'd') {
    if (S.t - S.tdn.t < 0.25 && Math.hypot(dxb, dyb) < 10) S.ujump = S.t;
    S.ufing = null;
    return;
  }
  if (S.car && S.ph === 'live') {
    const R = S.car;
    if (R.dive) return;
    if (Math.abs(dyb) > Math.abs(dxb) && Math.abs(dyb) > 9) {
      R.ss = { t: S.t, d: Math.sign(dyb) };
      R.go = 1;
      playEffect('whoosh', { vol: 0.3 });
    } else if (dxb < -9) {
      R.dive = S.t;
      R.go = 1;
      playEffect('whoosh', { vol: 0.4 });
    } else if (dxb > 9) {
      R.slow = S.t;
    }
    return;
  }
  const T = this.tgt(S);
  S.aim = null;
  if (!T || S.ball || S.ph !== 'live' || S.hoff || S.kr) return;
  const er = Math.max(0, 0.9 - 0.15 * ST(S, 'QB')),
    tx = T[0] + (S.rnd() - 0.5) * 2 * er,
    ty = clamp(T[1] + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
  S.ball = { x0: S.qb.x, y0: S.qb.y, tx, ty, t: 0, dur: 0.34 + d / 25 };
  S.thrown = S.t;
  if (!S.tv) {
    hitFeel('light');
  }
  let best = null,
    bd = 1e9;
  S.E.forEach(R => {
    const dd = Math.hypot(R.x - tx, R.y - ty);
    if (dd < bd) {
      bd = dd;
      best = R;
    }
  });
  S.ball.who = bd < 8 ? best : null;
  playEffect('whoosh', { vol: 0.5 });
};
/* kicking: tap for direction, tap for power */
Q.kTap = function (S, e) {
  const K = S.kk;
  if (!K) return;
  if (e && ((K.st === 'aim' && e.kp != null) || (K.st === 'pow' && e.ko != null))) return;
  if (K.st === 'aim') {
    K.off = e && e.ko != null ? e.ko : this.kOff(S);
    K.st = 'pow';
    K.t1 = S.t;
    playEffect('tok');
  } else if (K.st === 'pow') {
    K.p = e && e.kp != null ? e.kp : this.kPow(S);
    K.st = 'fly';
    K.t2 = S.t;
    playEffect('thup');
    if (K.kind === 'punt' || K.kind === 'ko') this.kFar(S);
    else this.kResolve(S);
  }
};
/* punts and kickoffs: power sets the distance (past the green zone = shanked), direction off-center costs distance */
Q.kFar = function (S) {
  const K = S.kk,
    [, g1] = this.kZone(S),
    q = clamp(1 - Math.abs(K.off || 0) / 7, 0, 1),
    over = K.p > g1 + 0.02;
  let d;
  if (K.kind === 'punt') {
    d = over
      ? Math.round(24 + S.rnd() * 8)
      : Math.round((24 + 30 * clamp(K.p / g1, 0, 1)) * (0.78 + 0.22 * q) + ST(S, 'K') - 3);
    S.puntD = clamp(d, 15, 60);
    K.res = S.puntD;
  } else {
    d = over
      ? Math.round(42 + S.rnd() * 6)
      : Math.round((48 + 24 * clamp(K.p / g1, 0, 1)) * (0.82 + 0.18 * q) + ST(S, 'K') - 3);
    S.koD = clamp(d, 38, 76);
    S.koY = clamp((K.off || 0) * 2.2, -20, 20);
    K.res = S.koD;
  }
  K.done = S.t;
};
Q.puntStart = function (S) {
  S.kk = { kind: 'punt', dist: 30, x: S.los, st: 'aim', t0: S.t };
  S.ph = 'kick';
  S.res = null;
  S.aim = null;
  S.car = null;
  S.ball = null;
  S.dlg = null;
};
Q.koStart = function (S, then) {
  S.kk = { kind: 'ko', dist: 40, x: S.los, st: 'aim', t0: S.t, then };
  S.ph = 'kick';
  S.res = null;
  S.aim = null;
  S.car = null;
  S.ball = null;
  S.dlg = null;
};
Q.kickStart = function (S, kind) {
  const dist = kind === 'xp' ? 33 : Math.round(S.los + 7);
  S.kk = { kind, dist, x: dist, st: 'aim', t0: S.t };
  S.ph = 'kick';
  S.res = null;
  S.aim = null;
  S.car = null;
  S.ball = null;
  S.kr = 0;
};
Q.kOff = function (S) {
  const K = S.kk;
  return Math.sin((S.t - K.t0) * 2.3 * (1.15 - 0.05 * ST(S, 'K'))) * (4.6 + K.dist / 12);
};
Q.kPow = function (S) {
  const K = S.kk,
    u = ((S.t - K.t1) * 0.95) % 2;
  return u < 1 ? u : 2 - u;
};
Q.kZone = function (S) {
  if (S.kk && (S.kk.kind === 'punt' || S.kk.kind === 'ko')) return [0.5, 0.86];
  const d = S.kk.dist,
    g0 = 0.24 + d / 140,
    w = Math.max(0.08, (0.44 - d / 140) * (0.8 + 0.07 * ST(S, 'K')));
  return [g0, Math.min(0.97, g0 + w)];
};
Q.kResolve = function (S) {
  const K = S.kk,
    [g0, g1] = this.kZone(S);
  let off = K.off,
    short = 0;
  if (K.p < g0) short = 1;
  else if (K.p > g1) off = off * 1.6 + (off >= 0 ? 1.8 : -1.8);
  K.fin = off;
  K.short = short;
  K.ok = !short && Math.abs(off) <= POST;
};
