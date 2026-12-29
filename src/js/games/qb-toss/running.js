/* QB Toss: the runner, the blocks and one step of the game */
/* the ball carrier: runs on his own; swipes side-step, slow up or dive. Returns true when the play ended. */
Q.carry = function (S, dt, le) {
  const R = S.car;
  R.vx = -1;
  if (S.dpos && !R.ss && !R.dive) {
    let nd = null,
      nb = 2.4;
    S.D.forEach(D => {
      if (D.blk > S.t || D.x > R.x + 0.5) return;
      const k = Math.hypot(D.x - R.x, D.y - R.y);
      if (k < nb && Math.abs(D.y - R.y) < 1.6) {
        nb = k;
        nd = D;
      }
    });
    if (nd && S.rnd() < dt * 3.5) {
      let dir = nd.y > R.y ? -1 : 1;
      if (R.y + dir * 2.8 < 1 || R.y + dir * 2.8 > FH - 1) dir = -dir;
      R.ss = { t: S.t, d: dir };
    } else if (nd && nb < 1.2 && S.los - R.x > -1 && R.x - S.fd < 2 && S.rnd() < dt * 2) R.dive = S.t;
  }
  if (R.wait && !R.go) {
    if (S.t - S.knee < 1.3) {
      R.vx = 0;
      return false;
    }
    R.go = 1;
  }
  const base = R.r === 'RB' || R.r === 'KR' ? 6.6 + ST(S, 'RB') * 0.2 : 6.5 + (R.st || 3) * 0.13;
  if (R.dive) {
    R.x -= 10 * dt;
    if (S.t - R.dive > 0.35) {
      S.lastF = [R.x, R.y];
      this.end(S, S.kr ? 'kr' : 'gain', R.x);
      return true;
    }
  } else {
    const sp = R.slow && S.t - R.slow < 0.7 ? 4 : base;
    R.x -= sp * dt;
    if (R.ss) {
      const e = (S.t - R.ss.t) / 0.24;
      if (e < 1) R.y += (R.ss.d * 2.8 * dt) / 0.24;
      else R.ss = null;
    }
  }
  if (R.x <= 10) {
    S.lastF = [10, R.y];
    this.end(S, 'td', 10);
    return true;
  }
  if (R.y < 0.3 || R.y > FH - 0.3) {
    R.y = clamp(R.y, 0.3, FH - 0.3);
    S.lastF = [R.x, R.y];
    this.end(S, S.kr ? 'kr' : 'gain', R.x);
    return true;
  }
  if (
    (S.dpos || (!R.dive && !R.ss)) &&
    S.D.some(D => !(D.blk > S.t) && Math.hypot(D.x - R.x, (D.y - R.y) * 1.2) < 0.9)
  ) {
    S.lastF = [R.x, R.y];
    if (!S.kr && S.rnd() < 0.04) {
      this.end(S, 'fum', R.x);
      return true;
    }
    this.end(S, S.kr ? 'kr' : 'gain', R.x);
    return true;
  }
  return false;
};
Q.blocks = function (S, extra) {
  S.O.concat(extra || []).forEach(p => {
    if (p === S.car || p.bk || p.r === 'KR') return;
    let d = null,
      bd = 1.5;
    S.D.forEach(D => {
      if (D.bkd) return;
      const k = Math.hypot(D.x - p.x, D.y - p.y);
      if (k < bd) {
        bd = k;
        d = D;
      }
    });
    if (d) {
      p.bk = 1;
      d.bkd = 1;
      d.blk = S.t + (d.r === 'DL' ? 1.9 : 1.1) * (0.7 + S.rnd() * 0.6) * (0.75 + 0.08 * ST(S, 'OL'));
      d.by = p;
    }
  });
};
Q.stepPlay = function (S, dt) {
  if (S.paused) {
    S.t -= dt;
    return;
  }
  if (S.pop && S.t - S.pop.t > 3) {
    S.pop = S.popQ.shift() || null;
    if (S.pop) S.pop.t = S.t;
  }
  if (S.res) {
    if (S.t - S.res.t > (S.res.fin ? 3.2 : 1.9)) this.next(S);
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'intro') {
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'toss') {
    const T = S.toss;
    if (T && T.st === 'flip' && S.t - T.t > 1.3) {
      const won = T.call === T.res;
      T.st = won ? 'won' : 'lost';
      T.t = S.t;
      if (!won) S.tossLost = 1;
    } else if (T && T.st === 'lost' && S.t - T.t > 2.2) this.afterToss(S, 1);
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'krpre') {
    if (S.t - S.gr > 1.4) {
      if (S.live) this.koStart(S, () => this.setupKR(S));
      else this.setupKR(S);
    }
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'cpu') {
    this.cpuStep(S, dt);
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'pre') {
    if (S.dpos && S.t - S.gr > (S.plays ? 3 : 3.4)) {
      const P = S.cplan;
      if (P.fg) {
        const dist = S.los + 7;
        return this.end(S, 'fg', 0, S.rnd() < clamp(1.05 - (dist - 20) / 45, 0.3, 0.97));
      }
      if (P.punt) return this.end(S, 'punt');
      S.ph = 'live';
      S.snap = S.t;
      playEffect('tok');
    }
    this.camStep(S, dt);
    return;
  }
  if (S.ph === 'kick') {
    const K = S.kk;
    if (K.kind === 'punt' || K.kind === 'ko') {
      if (K.st !== 'fly' && S.t - (K.st === 'aim' ? K.t0 : K.t1) > 7) {
        if (K.st === 'aim') {
          K.off = 0;
          K.st = 'pow';
          K.t1 = S.t;
        } else {
          K.p = 0.4;
          K.st = 'fly';
          K.t2 = S.t;
          this.kFar(S);
        }
      }
      if (K.done && S.t - K.done > 0.9) {
        if (K.kind === 'punt') this.end(S, 'punt', S.los);
        else {
          const f = K.then;
          S.kk = null;
          f && f();
        }
      }
      this.camStep(S, dt);
      return;
    }
    if (K.st === 'fly' && S.t - K.t2 > 1.5) this.end(S, K.kind, 0, K.ok);
    this.camStep(S, dt);
    return;
  }
  const le = S.t - S.snap,
    B = S.ball;
  if (S.kr) {
    /* kickoff return */
    if (B && !S.car) {
      B.t += dt;
      mv(S.RB, B.tx, B.ty, 7, dt);
      S.D.forEach(D => mv(D, Math.min(B.tx - 4, D.x + 9), D.y + (B.ty - D.y) * 0.25, D.sp, dt));
      S.O.forEach(p => {
        if (p.r === 'KR') return;
        let d = null,
          bd = 1e9;
        S.D.forEach(D => {
          const k = Math.hypot(D.x - p.x, D.y - p.y);
          if (k < bd) {
            bd = k;
            d = D;
          }
        });
        if (d && p.x > d.x + 1.5) mv(p, d.x + 1, d.y, 4.2, dt);
      });
      if (B.t >= B.dur) {
        S.ball = null;
        S.car = S.RB;
        S.RB.x = B.tx;
        S.RB.y = B.ty;
        S.carT = le;
        if (B.tx > 110) {
          S.knee = S.t;
          S.car.wait = 1;
        }
        playEffect('thup');
      }
    } else if (S.car) {
      this.blocks(S);
      S.D.forEach(D => {
        if (D.blk > S.t) {
          if (D.by) mv(D.by, D.x + 0.9, D.y, 2, dt);
          D.vx = 0;
          return;
        }
        if (le - (S.carT || 0) < 0.2) return;
        mv(D, S.car.x - 1.6, S.car.y, D.sp, dt);
      });
      S.O.forEach(p => {
        if (p.r === 'KR' || p.bk) return;
        let d = null,
          bd = 1e9;
        S.D.forEach(D => {
          if (D.blk > S.t) return;
          const k = Math.hypot(D.x - p.x, D.y - p.y);
          if (k < bd) {
            bd = k;
            d = D;
          }
        });
        if (d) mv(p, d.x + 0.8, d.y, 4.6, dt);
      });
      if (this.carry(S, dt, le)) return;
    }
    this.camStep(S, dt);
    return;
  }
  if (S.dpos) this.cpuBrain(S, dt, le);
  /* QB: drop back, or hand off */
  const RB = S.RB;
  if (S.hoff && !S.car) {
    mv(RB, S.qb.x - 0.4, S.qb.y + 0.9, 6.5, dt);
    if (Math.hypot(RB.x - S.qb.x, RB.y - S.qb.y) < 1.3 || S.t - S.hoff > 0.6) {
      S.car = RB;
      S.carT = le;
      S.qb.hand = 1;
    }
  } else if (!B && !S.car && !S.thrown) mv(S.qb, S.los + 7, MID, 3.2, dt);
  else S.qb.vx = 0;
  /* receivers run their routes */
  S.E.forEach(R => {
    if (R === S.car || (S.hoff && R === RB)) return;
    if (B && B.who === R && B.t / B.dur > 0.3) {
      mv(R, B.tx, B.ty, R.sp, dt);
      return;
    }
    const [x, y] = posOn(R, le * R.sp);
    R.vx = x < R.x ? -1 : x > R.x ? 1 : 0;
    R.x = x;
    R.y = Math.max(0.6, Math.min(FH - 0.6, y));
  });
  /* line */
  const DL = S.D.filter(q => q.r === 'DL');
  S.O.forEach(p => {
    if (p.r !== 'OL') return;
    let d = null,
      bd = 1e9;
    DL.forEach(q => {
      const k = Math.abs(q.y - p.y);
      if (k < bd) {
        bd = k;
        d = q;
      }
    });
    if (!d) return;
    if (S.hoff) mv(p, d.x + 0.9, d.y, 2.6, dt);
    else if (!S.car) mv(p, Math.min(S.los + 3, d.x + 1.1), p.y + (d.y - p.y) * 0.5, 1.8, dt);
  });
  if (S.car || S.hoff) this.blocks(S, S.hoff ? [S.E[3]] : []);
  /* defense */
  const win = 0.8 + 0.12 * ST(S, 'OL');
  S.D.forEach(D => {
    if ((S.dpos || S.live) && D === S.uD && S.ufing) {
      D.blk = 0;
      mv(D, S.ufing.X, S.ufing.Y, D.sp * 1.08, dt);
      return;
    }
    if (D.blk > S.t) {
      if (D.by) mv(D.by, D.x + 0.9, D.y, 2, dt);
      D.vx = 0;
      return;
    }
    if (S.car) {
      if (le - (S.carT || 0) < 0.25) return;
      const R = S.car;
      let sp = D.r === 'DL' ? (S.hoff && le < 1.2 ? 1.4 : 4.2) : D.sp * 0.99;
      if (S.hoff && D.r === 'LB' && le < 0.7) sp = 1.5;
      mv(D, R.x - 1.6, R.y, sp, dt);
      return;
    }
    if (D.r === 'DL') {
      if (!B && !S.thrown) mv(D, S.qb.x, S.qb.y, D.win && le > win ? 4.3 : 1.0, dt);
      else D.vx = 0;
      return;
    }
    if (B && B.t / B.dur > 0.45 && ((D.man && D.man === B.who) || Math.hypot(D.x - B.tx, D.y - B.ty) < 6)) {
      mv(D, B.tx, B.ty, D.sp * 0.9, dt);
      return;
    }
    if (D.blz) {
      if (!B && !S.thrown) mv(D, S.qb.x, S.qb.y, le < 0.15 ? 2 : D.sp * 1.02, dt);
      else D.vx = 0;
      return;
    }
    if (D.zn && !D.man) {
      qbZone(S, D, dt, le, B);
      return;
    }
    if (D.man) {
      const R = D.man;
      mv(D, R.x + 0.8, R.y + (R.y < MID ? 0.9 : -0.9), le < 0.4 ? 1 : D.sp, dt);
      return;
    }
    if (D.r === 'S') {
      const mine = S.E.filter(R => R.y < MID === D.y < MID);
      const deep = mine.reduce((m, R) => Math.min(m, R.x), 1e9);
      mv(D, Math.min(S.los - 12, deep - 4), D.y < MID ? 14 : 39, D.sp, dt);
    }
  });
  /* sack */
  if (
    !B &&
    !S.car &&
    !S.thrown &&
    !S.hoff &&
    S.D.some(D => (D.r === 'DL' || D.blz) && Math.hypot(D.x - S.qb.x, D.y - S.qb.y) < 1)
  ) {
    S.lastF = [S.qb.x, S.qb.y];
    return this.end(S, 'sack', S.qb.x);
  }
  /* ball arrives */
  if (B && !S.car) {
    B.t += dt;
    if (B.t >= B.dur) {
      let best = null,
        bd = 2.4;
      S.E.forEach(R => {
        const d = Math.hypot(R.x - B.tx, R.y - B.ty);
        if (d < bd) {
          bd = d;
          best = R;
        }
      });
      let dd = 99;
      S.D.forEach(D => {
        dd = Math.min(dd, Math.hypot(D.x - B.tx, D.y - B.ty));
      });
      S.ball = null;
      S.lastF = [B.tx, B.ty];
      if ((S.dpos || S.live) && S.uD) {
        const ud = Math.hypot(S.uD.x - B.tx, S.uD.y - B.ty),
          jump = S.ujump && S.t - S.ujump < 0.8,
          reach = jump ? 2.1 : 1.2;
        if (ud < reach && (!best || ud <= bd + 0.4)) {
          if (S.rnd() < (jump ? 0.55 : 0.35)) return this.end(S, 'int', B.tx);
          return this.end(S, 'inc', S.los, 'BROKEN UP!');
        }
      }
      if (!best && S.dpos) return this.end(S, 'inc', S.los, 'THROWN AWAY');
      if (S.dpos && dd < Math.max(1.5, bd + 0.4) && S.rnd() < 0.5)
        return this.end(S, 'inc', S.los, dd < 1 ? 'BROKEN UP!' : 'INCOMPLETE');
      const wr = best ? best.st || 3 : 3,
        mor = ((S.cfg.morale || 60) - 60) / 400;
      if (best && (dd > bd - 0.25 - (wr - 3) * 0.15 - mor || S.rnd() < 0.22 + 0.03 * wr)) {
        if (S.wx === 'rain' && !S.tv && S.rnd() < 0.14) return this.end(S, 'inc', S.los, 'DROPPED! WET BALL');
        S.car = best;
        best.x = B.tx;
        best.y = B.ty;
        S.carT = le;
        const air = B.x0 - B.tx;
        if (!S.dpos) this.record(S, 'pass', air, 'Longest pass (air)');
        if (!S.dpos && air >= 30) this.achieve(S, 'pass30');
        if (!S.dpos && air >= 50) this.achieve(S, 'pass50');
        playEffect('thup');
        if (best.x <= 10) return this.end(S, 'td', 10);
      } else if (S.dpos) return this.end(S, 'inc', S.los, dd < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
      else if (dd < 1 && S.rnd() < 0.28) return this.end(S, 'int', S.los);
      else return this.end(S, 'inc', S.los, dd < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
    }
  }
  if (S.car && this.carry(S, dt, le)) return;
  this.camStep(S, dt);
};
