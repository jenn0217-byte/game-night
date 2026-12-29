/* QB Toss: sets up one play and reads the finger */
/* one offensive play */
Q.setupPlayers = function (state) {
  const random = state.rnd,
    los = state.los,
    pickOne = a => a[Math.floor(random() * a.length)],
    R0 = state.dpos
      ? Object.fromEntries(Object.keys(OFFENSE_NAMES).map(k => [k, { n: OFFENSE_NAMES[k], s: state.M.op.off || 3 }]))
      : state.ros;
  const speedStat = k => R0[k].s;
  const list = [];
  [-3.2, -1.6, 0, 1.6, 3.2].forEach((dy, i) => list.push({ r: 'OL', x: los + 0.8, y: MID + dy, sk: i + 1 }));
  const makePlayer = (k, r0, x, y, rt, sp, star) => ({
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
    sk: Math.floor(random() * 5),
  });
  list.push(
    makePlayer(
      'WR1',
      'WR',
      los + 0.8,
      5,
      pickOne(RECEIVER_ROUTES),
      6.9 + speedStat('WR1') * 0.22 + random() * 0.3,
      speedStat('WR1') >= 4,
    ),
    makePlayer(
      'WR2',
      'WR',
      los + 0.8,
      48.3,
      pickOne(RECEIVER_ROUTES),
      6.9 + speedStat('WR2') * 0.22 + random() * 0.3,
      speedStat('WR2') >= 4,
    ),
    makePlayer(
      'WR3',
      'WR',
      los + 1.8,
      14,
      pickOne(RECEIVER_ROUTES),
      6.8 + speedStat('WR3') * 0.2 + random() * 0.3,
      speedStat('WR3') >= 4,
    ),
    makePlayer(
      'TE',
      'TE',
      los + 1,
      MID - 5,
      pickOne(TIGHT_END_ROUTES),
      6.0 + speedStat('TE') * 0.2,
      speedStat('TE') >= 4,
    ),
    makePlayer(
      'RB',
      'RB',
      los + 5,
      MID + 3.6,
      pickOne(RUNNING_BACK_ROUTES),
      6.4 + speedStat('RB') * 0.2,
      speedStat('RB') >= 4,
    ),
  );
  state.qb = { r: 'QB', x: los + 4.5, y: MID, sk: 0 };
  const defenseSpeed = state.dpos ? 0.95 + 0.03 * ST(state, 'DEF') : 0.94 + 0.025 * (state.M.op.def || 3),
    eligible = list.filter(p => p.rt),
    defenders = [];
  [-4.5, -1.5, 1.5, 4.5].forEach((dy, i) =>
    defenders.push({ r: 'DL', x: los - 1.2, y: MID + dy, sp: 3, sk: (i + 2) % 5 }),
  );
  defenders.push(
    { r: 'LB', x: los - 5, y: MID - 6, sp: 6.4 * defenseSpeed, man: eligible[3], sk: 1 },
    { r: 'LB', x: los - 5.5, y: MID, sp: 6.4 * defenseSpeed, man: eligible[4], sk: 3 },
    { r: 'LB', x: los - 5, y: MID + 6, sp: 6.5 * defenseSpeed, man: eligible[2], sk: 2 },
  );
  defenders.push(
    { r: 'CB', x: los - 6, y: 5.5, sp: 7.15 * defenseSpeed, man: eligible[0], sk: 3 },
    { r: 'CB', x: los - 6, y: 47.8, sp: 7.05 * defenseSpeed, man: eligible[1], sk: 2 },
    { r: 'S', x: los - 14, y: 16, sp: 7.2 * defenseSpeed, sk: 4 },
    { r: 'S', x: los - 14, y: 37, sp: 7.1 * defenseSpeed, sk: 0 },
  );
  defenders[Math.floor(random() * 4)].win = 1;
  state.O = list;
  state.E = eligible;
  state.D = defenders;
  state.RB = eligible[4];
  state.ph = 'pre';
  state.ball = null;
  state.car = null;
  state.aim = null;
  state.res = null;
  state.snap = 0;
  state.thrown = 0;
  state.hoff = 0;
  state.kk = null;
  state.run = 0;
  state.kr = 0;
  state.knee = null;
  state.dlg = state.down === 4 && !state.dpos ? (state.los <= 47 ? 'fg' : 'punt') : null;
  if (state.dpos || state.live) {
    defenders.forEach((defender, i) => {
      defender.nm = DEFENSE_NAMES[i];
      defender.tg = tagOf(DEFENSE_NAMES[i]);
    });
    if (!state.uD || !defenders.includes(state.uD)) state.uD = defenders[state.uPick != null ? state.uPick : 5];
    state.cplan = this.planD(state);
    state.ufing = null;
    state.ujump = 0;
  }
};
Q.view = function (state) {
  const W = Math.round(geo(state).W * PX),
    z = state.cam.z;
  return { W, VW: Math.ceil(W / z), VH: Math.ceil(BH / z), z };
};
Q.toWorld = function (state, p) {
  const l = toL(state, p),
    bx = l.x * PX,
    by = l.y * PX,
    z = state.cam.z;
  const wx = Math.round(state.cam.x * XP) + bx / z,
    wy = Math.round(state.cam.y) + by / z;
  return { bx, by, X: wx / XP, Y: (wy - FT) / YP, wx, wy };
};
const pauseX = W => Math.round(W * 0.5) + 64;
const qbButtonBox = (width, i) => ({ x: Math.round(width * (i ? 0.68 : 0.32)), y: BH - 34, w: 78, h: 20 });
const isOnButton = (w, B) => Math.abs(w.bx - B.x) < B.w / 2 + 4 && Math.abs(w.by - B.y) < B.h / 2 + 4;
Q.down = function (state, p) {
  if (isGuest(state)) return this.gDown(state, p);
  return this.dW(state, this.toWorld(state, p), viewRole(state));
};
Q.pressField = function (state, w, role, act) {
  const view = this.view(state);
  if (state.ph === 'lobby' || state.ph === 'count') return;
  state.tdns = state.tdns || {};
  state.tdn = state.tdns[role] = { t: state.t, bx: w.bx, by: w.by };
  if (state.paused) {
    state.paused = 0;
    return;
  }
  if (!state.live && !state.tv && w.by < 17 && Math.abs(w.bx - pauseX(view.W)) < 14 && !state.final) {
    state.paused = 1;
    state.aim = null;
    return;
  }
  if (state.ph === 'intro' && isOnButton(w, undoBadge(view.W))) {
    this.uniCycle(state);
    return;
  }
  if (state.ph === 'intro') {
    if (isOnButton(w, qbButtonBox(view.W, 1)) || (state.t - state.gr > 0.6 && w.by > 60)) {
      state.ph = 'toss';
      state.toss = { st: 'call', t: state.t };
      playEffect('tok');
    }
    return;
  }
  if (state.ph === 'toss') {
    const toss = state.toss;
    if (!toss) return;
    const i = isOnButton(w, qbButtonBox(view.W, 0)) ? 0 : isOnButton(w, qbButtonBox(view.W, 1)) ? 1 : -1;
    if (i < 0) return;
    if (toss.st === 'call') {
      toss.call = i ? 'T' : 'H';
      toss.res = state.rnd() < 0.5 ? 'H' : 'T';
      toss.st = 'flip';
      toss.t = state.t;
      playEffect('tok');
    } else if (toss.st === 'won') {
      this.afterToss(state, i === 0 ? 0 : 1);
    }
    return;
  }
  if (state.rp && state._rp) {
    rpSet(state, state._rp.end);
    state._rp = null;
    state.rp = 0;
    return;
  }
  if (state.res) return;
  if (role === 'd') {
    if (state.ph === 'kick') {
      if (state.kk && state.kk.kind === 'ko') this.kTap(state, act);
      return;
    }
    if (state.ph === 'pre' && !state.tv && !state.res) {
      const i = pointHit(w, view.W, 3);
      if (i >= 0) {
        state.cov = ['man', 'zone', 'blitz'][i];
        Q.applyCov(state);
        playEffect('tok');
        return;
      }
    }
    if (state.ph === 'pre') {
      let b = null,
        bd = 24;
      state.D.forEach((defender, i) => {
        const distance = Math.hypot((w.X - defender.x) * XP, (w.Y - defender.y) * YP + 8);
        if (distance < bd) {
          bd = distance;
          b = i;
        }
      });
      if (b != null) {
        state.uPick = b;
        state.uD = state.D[b];
        playEffect('tok');
      }
      return;
    }
    if (state.ph === 'live') {
      state.ufing = { X: w.X, Y: w.Y };
    }
    return;
  }
  if (state.ph === 'kick') {
    if (state.kk.kind !== 'ko') this.kTap(state, act);
    return;
  }
  if (state.kr && state.knee && state.t - state.knee < 1.3 && state.car && !state.car.go) {
    state.lastF = [state.car.x, state.car.y];
    return this.end(state, 'tb', 85);
  }
  if (state.ph === 'pre' && !state.tv && state.pk && !state.dlg && !state.res) {
    const i = pointHit(w, view.W, 3);
    if (i >= 0) {
      this.applyPlay(state, i);
      playEffect('tok');
      return;
    }
  }
  if (state.ph === 'pre') {
    if (state.t - state.gr < 1.1) return;
    if (state.dlg) {
      if (isOnButton(w, qbButtonBox(view.W, 0))) {
        state.dlg = null;
        return;
      }
      if (isOnButton(w, qbButtonBox(view.W, 1))) {
        if (state.dlg === 'fg') {
          state.dlg = null;
          this.kickStart(state, 'fg');
        } else {
          state.dlg = null;
          this.puntStart(state);
        }
      }
      return;
    }
    const R = state.RB,
      dx = (w.X - R.x) * XP,
      dy = (w.Y - R.y) * YP + 8;
    if (Math.hypot(dx, dy) < 18) {
      state.ph = 'live';
      state.snap = state.t;
      state.hoff = state.t;
      state.run = 1;
      playEffect('tok');
      return;
    }
    state.ph = 'live';
    state.snap = state.t;
    playEffect('tok');
  }
  if (state.ph !== 'live' || state.car || state.kr) return;
  if (!state.ball && !state.hoff) state.aim = { a: w, b: w };
};
Q.move = function (state, p) {
  if (isGuest(state)) return this.gMove(state, p);
  this.mW(state, this.toWorld(state, p), viewRole(state));
};
Q.mW = function (state, w, role) {
  if (role === 'd') {
    if (state.ufing) state.ufing = { X: w.X, Y: w.Y };
    return;
  }
  if (state.aim) state.aim.b = w;
};
Q.tgt = function (state) {
  const aim = state.aim;
  if (!aim) return null;
  const z = state.cam.z,
    dx = (aim.b.bx - aim.a.bx) / z,
    dy = (aim.b.by - aim.a.by) / z;
  let fx = (dx / XP) * 2.4,
    fy = (dy / YP) * 1.25;
  if (Math.hypot(fx, fy * 0.5) < 3) return null;
  const mx = 25 + ST(state, 'QB') * 7,
    distance = Math.hypot(fx, fy);
  if (distance > mx) {
    fx *= mx / distance;
    fy *= mx / distance;
  }
  return [Math.max(0.5, state.qb.x - fx), Math.max(0.5, Math.min(FH - 0.5, state.qb.y - fy))];
};
Q.up = function (state, p) {
  if (isGuest(state)) return this.gUp(state, p);
  this.uW(state, this.toWorld(state, p), viewRole(state));
};
Q.releaseField = function (state, w, role) {
  const td = state.tdns && state.tdns[role];
  if (!td) return;
  state.tdn = td;
  state.tdns[role] = null;
  const defenderX = w.bx - td.bx,
    defenderY = w.by - td.by;
  if (role === 'd') {
    if (state.t - state.tdn.t < 0.25 && Math.hypot(defenderX, defenderY) < 10) state.ujump = state.t;
    state.ufing = null;
    return;
  }
  if (state.car && state.ph === 'live') {
    const car = state.car;
    if (car.dive) return;
    if (Math.abs(defenderY) > Math.abs(defenderX) && Math.abs(defenderY) > 9) {
      car.ss = { t: state.t, d: Math.sign(defenderY) };
      car.go = 1;
      playEffect('whoosh', { vol: 0.3 });
    } else if (defenderX < -9) {
      car.dive = state.t;
      car.go = 1;
      playEffect('whoosh', { vol: 0.4 });
    } else if (defenderX > 9) {
      car.slow = state.t;
    }
    return;
  }
  const T = this.tgt(state);
  state.aim = null;
  if (!T || state.ball || state.ph !== 'live' || state.hoff || state.kr) return;
  const er = Math.max(0, 0.9 - 0.15 * ST(state, 'QB')),
    tx = T[0] + (state.rnd() - 0.5) * 2 * er,
    ty = clamp(T[1] + (state.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const distance = Math.hypot(tx - state.qb.x, ty - state.qb.y);
  state.ball = { x0: state.qb.x, y0: state.qb.y, tx, ty, t: 0, dur: 0.34 + distance / 25 };
  state.thrown = state.t;
  if (!state.tv) {
    hitFeel('light');
  }
  let best = null,
    nearest = 1e9;
  state.E.forEach(R => {
    const distance = Math.hypot(R.x - tx, R.y - ty);
    if (distance < nearest) {
      nearest = distance;
      best = R;
    }
  });
  state.ball.who = nearest < 8 ? best : null;
  playEffect('whoosh', { vol: 0.5 });
};
/* kicking: tap for direction, tap for power */
Q.kTap = function (state, act) {
  const kick = state.kk;
  if (!kick) return;
  if (act && ((kick.st === 'aim' && act.kp != null) || (kick.st === 'pow' && act.ko != null))) return;
  if (kick.st === 'aim') {
    kick.off = act && act.ko != null ? act.ko : this.kOff(state);
    kick.st = 'pow';
    kick.t1 = state.t;
    playEffect('tok');
  } else if (kick.st === 'pow') {
    kick.p = act && act.kp != null ? act.kp : this.kPow(state);
    kick.st = 'fly';
    kick.t2 = state.t;
    playEffect('thup');
    if (kick.kind === 'punt' || kick.kind === 'ko') this.kFar(state);
    else this.kResolve(state);
  }
};
/* punts and kickoffs: power sets the distance (past the green zone = shanked), direction off-center costs distance */
Q.kFar = function (state) {
  const kick = state.kk,
    [, g1] = this.kZone(state),
    progress = clamp(1 - Math.abs(kick.off || 0) / 7, 0, 1),
    over = kick.p > g1 + 0.02;
  let d;
  if (kick.kind === 'punt') {
    d = over
      ? Math.round(24 + state.rnd() * 8)
      : Math.round((24 + 30 * clamp(kick.p / g1, 0, 1)) * (0.78 + 0.22 * progress) + ST(state, 'K') - 3);
    state.puntD = clamp(d, 15, 60);
    kick.res = state.puntD;
  } else {
    d = over
      ? Math.round(42 + state.rnd() * 6)
      : Math.round((48 + 24 * clamp(kick.p / g1, 0, 1)) * (0.82 + 0.18 * progress) + ST(state, 'K') - 3);
    state.koD = clamp(d, 38, 76);
    state.koY = clamp((kick.off || 0) * 2.2, -20, 20);
    kick.res = state.koD;
  }
  kick.done = state.t;
};
Q.puntStart = function (state) {
  state.kk = { kind: 'punt', dist: 30, x: state.los, st: 'aim', t0: state.t };
  state.ph = 'kick';
  state.res = null;
  state.aim = null;
  state.car = null;
  state.ball = null;
  state.dlg = null;
};
Q.koStart = function (state, then) {
  state.kk = { kind: 'ko', dist: 40, x: state.los, st: 'aim', t0: state.t, then };
  state.ph = 'kick';
  state.res = null;
  state.aim = null;
  state.car = null;
  state.ball = null;
  state.dlg = null;
};
Q.kickStart = function (state, kind) {
  const dist = kind === 'xp' ? 33 : Math.round(state.los + 7);
  state.kk = { kind, dist, x: dist, st: 'aim', t0: state.t };
  state.ph = 'kick';
  state.res = null;
  state.aim = null;
  state.car = null;
  state.ball = null;
  state.kr = 0;
};
Q.kOff = function (state) {
  const kick = state.kk;
  return Math.sin((state.t - kick.t0) * 2.3 * (1.15 - 0.05 * ST(state, 'K'))) * (4.6 + kick.dist / 12);
};
Q.kPow = function (state) {
  const kick = state.kk,
    u = ((state.t - kick.t1) * 0.95) % 2;
  return u < 1 ? u : 2 - u;
};
Q.kZone = function (state) {
  if (state.kk && (state.kk.kind === 'punt' || state.kk.kind === 'ko')) return [0.5, 0.86];
  const dist = state.kk.dist,
    g0 = 0.24 + dist / 140,
    w = Math.max(0.08, (0.44 - dist / 140) * (0.8 + 0.07 * ST(state, 'K')));
  return [g0, Math.min(0.97, g0 + w)];
};
Q.kResolve = function (state) {
  const kick = state.kk,
    [g0, g1] = this.kZone(state);
  let off = kick.off,
    short = 0;
  if (kick.p < g0) short = 1;
  else if (kick.p > g1) off = off * 1.6 + (off >= 0 ? 1.8 : -1.8);
  kick.fin = off;
  kick.short = short;
  kick.ok = !short && Math.abs(off) <= POST;
};
