/* QB Toss: the runner, the blocks and one step of the game */
/* the ball carrier: runs on his own; swipes side-step, slow up or dive. Returns true when the play ended. */
Q.carry = function (state, dt, le) {
  const car = state.car;
  car.vx = -1;
  if (state.dpos && !car.ss && !car.dive) {
    let nd = null,
      nb = 2.4;
    state.D.forEach(defender => {
      if (defender.blk > state.t || defender.x > car.x + 0.5) return;
      const distance = Math.hypot(defender.x - car.x, defender.y - car.y);
      if (distance < nb && Math.abs(defender.y - car.y) < 1.6) {
        nb = distance;
        nd = defender;
      }
    });
    if (nd && state.rnd() < dt * 3.5) {
      let dir = nd.y > car.y ? -1 : 1;
      if (car.y + dir * 2.8 < 1 || car.y + dir * 2.8 > FH - 1) dir = -dir;
      car.ss = { t: state.t, d: dir };
    } else if (nd && nb < 1.2 && state.los - car.x > -1 && car.x - state.fd < 2 && state.rnd() < dt * 2)
      car.dive = state.t;
  }
  if (car.wait && !car.go) {
    if (state.t - state.knee < 1.3) {
      car.vx = 0;
      return false;
    }
    car.go = 1;
  }
  const base = car.r === 'RB' || car.r === 'KR' ? 6.6 + ST(state, 'RB') * 0.2 : 6.5 + (car.st || 3) * 0.13;
  if (car.dive) {
    car.x -= 10 * dt;
    if (state.t - car.dive > 0.35) {
      state.lastF = [car.x, car.y];
      this.end(state, state.kr ? 'kr' : 'gain', car.x);
      return true;
    }
  } else {
    const sp = car.slow && state.t - car.slow < 0.7 ? 4 : base;
    car.x -= sp * dt;
    if (car.ss) {
      const e = (state.t - car.ss.t) / 0.24;
      if (e < 1) car.y += (car.ss.d * 2.8 * dt) / 0.24;
      else car.ss = null;
    }
  }
  if (car.x <= 10) {
    state.lastF = [10, car.y];
    this.end(state, 'td', 10);
    return true;
  }
  if (car.y < 0.3 || car.y > FH - 0.3) {
    car.y = clamp(car.y, 0.3, FH - 0.3);
    state.lastF = [car.x, car.y];
    this.end(state, state.kr ? 'kr' : 'gain', car.x);
    return true;
  }
  if (
    (state.dpos || (!car.dive && !car.ss)) &&
    state.D.some(D => !(D.blk > state.t) && Math.hypot(D.x - car.x, (D.y - car.y) * 1.2) < 0.9)
  ) {
    state.lastF = [car.x, car.y];
    if (!state.kr && state.rnd() < 0.04) {
      this.end(state, 'fum', car.x);
      return true;
    }
    this.end(state, state.kr ? 'kr' : 'gain', car.x);
    return true;
  }
  return false;
};
Q.blocks = function (state, extra) {
  state.O.concat(extra || []).forEach(p => {
    if (p === state.car || p.bk || p.r === 'KR') return;
    let d = null,
      bd = 1.5;
    state.D.forEach(defender => {
      if (defender.bkd) return;
      const distance = Math.hypot(defender.x - p.x, defender.y - p.y);
      if (distance < bd) {
        bd = distance;
        d = defender;
      }
    });
    if (d) {
      p.bk = 1;
      d.bkd = 1;
      d.blk = state.t + (d.r === 'DL' ? 1.9 : 1.1) * (0.7 + state.rnd() * 0.6) * (0.75 + 0.08 * ST(state, 'OL'));
      d.by = p;
    }
  });
};
Q.stepPlay = function (state, dt) {
  if (state.paused) {
    state.t -= dt;
    return;
  }
  if (state.pop && state.t - state.pop.t > 3) {
    state.pop = state.popQ.shift() || null;
    if (state.pop) state.pop.t = state.t;
  }
  if (state.res) {
    if (state.t - state.res.t > (state.res.fin ? 3.2 : 1.9)) this.next(state);
    this.camStep(state, dt);
    return;
  }
  if (state.ph === 'intro') {
    this.camStep(state, dt);
    return;
  }
  if (state.ph === 'toss') {
    const toss = state.toss;
    if (toss && toss.st === 'flip' && state.t - toss.t > 1.3) {
      const won = toss.call === toss.res;
      toss.st = won ? 'won' : 'lost';
      toss.t = state.t;
      if (!won) state.tossLost = 1;
    } else if (toss && toss.st === 'lost' && state.t - toss.t > 2.2) this.afterToss(state, 1);
    this.camStep(state, dt);
    return;
  }
  if (state.ph === 'krpre') {
    if (state.t - state.gr > 1.4) {
      if (state.live) this.koStart(state, () => this.setupKR(state));
      else this.setupKR(state);
    }
    this.camStep(state, dt);
    return;
  }
  if (state.ph === 'cpu') {
    this.cpuStep(state, dt);
    this.camStep(state, dt);
    return;
  }
  if (state.ph === 'pre') {
    if (state.dpos && state.t - state.gr > (state.plays ? 3 : 3.4)) {
      const P = state.cplan;
      if (P.fg) {
        const dist = state.los + 7;
        return this.end(state, 'fg', 0, state.rnd() < clamp(1.05 - (dist - 20) / 45, 0.3, 0.97));
      }
      if (P.punt) return this.end(state, 'punt');
      state.ph = 'live';
      state.snap = state.t;
      playEffect('tok');
    }
    this.camStep(state, dt);
    return;
  }
  if (state.ph === 'kick') {
    const kick = state.kk;
    if (kick.kind === 'punt' || kick.kind === 'ko') {
      if (kick.st !== 'fly' && state.t - (kick.st === 'aim' ? kick.t0 : kick.t1) > 7) {
        if (kick.st === 'aim') {
          kick.off = 0;
          kick.st = 'pow';
          kick.t1 = state.t;
        } else {
          kick.p = 0.4;
          kick.st = 'fly';
          kick.t2 = state.t;
          this.kFar(state);
        }
      }
      if (kick.done && state.t - kick.done > 0.9) {
        if (kick.kind === 'punt') this.end(state, 'punt', state.los);
        else {
          const then = kick.then;
          state.kk = null;
          then && then();
        }
      }
      this.camStep(state, dt);
      return;
    }
    if (kick.st === 'fly' && state.t - kick.t2 > 1.5) this.end(state, kick.kind, 0, kick.ok);
    this.camStep(state, dt);
    return;
  }
  const sinceSnap = state.t - state.snap,
    ball = state.ball;
  if (state.kr) {
    /* kickoff return */
    if (ball && !state.car) {
      ball.t += dt;
      mv(state.RB, ball.tx, ball.ty, 7, dt);
      state.D.forEach(defender =>
        mv(
          defender,
          Math.min(ball.tx - 4, defender.x + 9),
          defender.y + (ball.ty - defender.y) * 0.25,
          defender.sp,
          dt,
        ),
      );
      state.O.forEach(p => {
        if (p.r === 'KR') return;
        let d = null,
          nearest = 1e9;
        state.D.forEach(defender => {
          const distance = Math.hypot(defender.x - p.x, defender.y - p.y);
          if (distance < nearest) {
            nearest = distance;
            d = defender;
          }
        });
        if (d && p.x > d.x + 1.5) mv(p, d.x + 1, d.y, 4.2, dt);
      });
      if (ball.t >= ball.dur) {
        state.ball = null;
        state.car = state.RB;
        state.RB.x = ball.tx;
        state.RB.y = ball.ty;
        state.carT = sinceSnap;
        if (ball.tx > 110) {
          state.knee = state.t;
          state.car.wait = 1;
        }
        playEffect('thup');
      }
    } else if (state.car) {
      this.blocks(state);
      state.D.forEach(defender => {
        if (defender.blk > state.t) {
          if (defender.by) mv(defender.by, defender.x + 0.9, defender.y, 2, dt);
          defender.vx = 0;
          return;
        }
        if (sinceSnap - (state.carT || 0) < 0.2) return;
        mv(defender, state.car.x - 1.6, state.car.y, defender.sp, dt);
      });
      state.O.forEach(p => {
        if (p.r === 'KR' || p.bk) return;
        let d = null,
          nearest = 1e9;
        state.D.forEach(defender => {
          if (defender.blk > state.t) return;
          const distance = Math.hypot(defender.x - p.x, defender.y - p.y);
          if (distance < nearest) {
            nearest = distance;
            d = defender;
          }
        });
        if (d) mv(p, d.x + 0.8, d.y, 4.6, dt);
      });
      if (this.carry(state, dt, sinceSnap)) return;
    }
    this.camStep(state, dt);
    return;
  }
  if (state.dpos) this.cpuBrain(state, dt, sinceSnap);
  /* QB: drop back, or hand off */
  const runner = state.RB;
  if (state.hoff && !state.car) {
    mv(runner, state.qb.x - 0.4, state.qb.y + 0.9, 6.5, dt);
    if (Math.hypot(runner.x - state.qb.x, runner.y - state.qb.y) < 1.3 || state.t - state.hoff > 0.6) {
      state.car = runner;
      state.carT = sinceSnap;
      state.qb.hand = 1;
    }
  } else if (!ball && !state.car && !state.thrown) mv(state.qb, state.los + 7, MID, 3.2, dt);
  else state.qb.vx = 0;
  /* receivers run their routes */
  state.E.forEach(R => {
    if (R === state.car || (state.hoff && R === runner)) return;
    if (ball && ball.who === R && ball.t / ball.dur > 0.3) {
      mv(R, ball.tx, ball.ty, R.sp, dt);
      return;
    }
    const [x, y] = posOn(R, sinceSnap * R.sp);
    R.vx = x < R.x ? -1 : x > R.x ? 1 : 0;
    R.x = x;
    R.y = Math.max(0.6, Math.min(FH - 0.6, y));
  });
  /* line */
  const DL = state.D.filter(q => q.r === 'DL');
  state.O.forEach(p => {
    if (p.r !== 'OL') return;
    let d = null,
      nearest = 1e9;
    DL.forEach(q => {
      const k = Math.abs(q.y - p.y);
      if (k < nearest) {
        nearest = k;
        d = q;
      }
    });
    if (!d) return;
    if (state.hoff) mv(p, d.x + 0.9, d.y, 2.6, dt);
    else if (!state.car) mv(p, Math.min(state.los + 3, d.x + 1.1), p.y + (d.y - p.y) * 0.5, 1.8, dt);
  });
  if (state.car || state.hoff) this.blocks(state, state.hoff ? [state.E[3]] : []);
  /* defense */
  const win = 0.8 + 0.12 * ST(state, 'OL');
  state.D.forEach(defender => {
    if ((state.dpos || state.live) && defender === state.uD && state.ufing) {
      defender.blk = 0;
      mv(defender, state.ufing.X, state.ufing.Y, defender.sp * 1.08, dt);
      return;
    }
    if (defender.blk > state.t) {
      if (defender.by) mv(defender.by, defender.x + 0.9, defender.y, 2, dt);
      defender.vx = 0;
      return;
    }
    if (state.car) {
      if (sinceSnap - (state.carT || 0) < 0.25) return;
      const car = state.car;
      let sp = defender.r === 'DL' ? (state.hoff && sinceSnap < 1.2 ? 1.4 : 4.2) : defender.sp * 0.99;
      if (state.hoff && defender.r === 'LB' && sinceSnap < 0.7) sp = 1.5;
      mv(defender, car.x - 1.6, car.y, sp, dt);
      return;
    }
    if (defender.r === 'DL') {
      if (!ball && !state.thrown) mv(defender, state.qb.x, state.qb.y, defender.win && sinceSnap > win ? 4.3 : 1.0, dt);
      else defender.vx = 0;
      return;
    }
    if (
      ball &&
      ball.t / ball.dur > 0.45 &&
      ((defender.man && defender.man === ball.who) || Math.hypot(defender.x - ball.tx, defender.y - ball.ty) < 6)
    ) {
      mv(defender, ball.tx, ball.ty, defender.sp * 0.9, dt);
      return;
    }
    if (defender.blz) {
      if (!ball && !state.thrown) mv(defender, state.qb.x, state.qb.y, sinceSnap < 0.15 ? 2 : defender.sp * 1.02, dt);
      else defender.vx = 0;
      return;
    }
    if (defender.zn && !defender.man) {
      qbZone(state, defender, dt, sinceSnap, ball);
      return;
    }
    if (defender.man) {
      const man = defender.man;
      mv(defender, man.x + 0.8, man.y + (man.y < MID ? 0.9 : -0.9), sinceSnap < 0.4 ? 1 : defender.sp, dt);
      return;
    }
    if (defender.r === 'S') {
      const mine = state.E.filter(R => R.y < MID === defender.y < MID);
      const deep = mine.reduce((m, R) => Math.min(m, R.x), 1e9);
      mv(defender, Math.min(state.los - 12, deep - 4), defender.y < MID ? 14 : 39, defender.sp, dt);
    }
  });
  /* sack */
  if (
    !ball &&
    !state.car &&
    !state.thrown &&
    !state.hoff &&
    state.D.some(D => (D.r === 'DL' || D.blz) && Math.hypot(D.x - state.qb.x, D.y - state.qb.y) < 1)
  ) {
    state.lastF = [state.qb.x, state.qb.y];
    return this.end(state, 'sack', state.qb.x);
  }
  /* ball arrives */
  if (ball && !state.car) {
    ball.t += dt;
    if (ball.t >= ball.dur) {
      let best = null,
        bestDistance = 2.4;
      state.E.forEach(R => {
        const distance = Math.hypot(R.x - ball.tx, R.y - ball.ty);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = R;
        }
      });
      let closest = 99;
      state.D.forEach(defender => {
        closest = Math.min(closest, Math.hypot(defender.x - ball.tx, defender.y - ball.ty));
      });
      state.ball = null;
      state.lastF = [ball.tx, ball.ty];
      if ((state.dpos || state.live) && state.uD) {
        const distance = Math.hypot(state.uD.x - ball.tx, state.uD.y - ball.ty),
          jump = state.ujump && state.t - state.ujump < 0.8,
          reach = jump ? 2.1 : 1.2;
        if (distance < reach && (!best || distance <= bestDistance + 0.4)) {
          if (state.rnd() < (jump ? 0.55 : 0.35)) return this.end(state, 'int', ball.tx);
          return this.end(state, 'inc', state.los, 'BROKEN UP!');
        }
      }
      if (!best && state.dpos) return this.end(state, 'inc', state.los, 'THROWN AWAY');
      if (state.dpos && closest < Math.max(1.5, bestDistance + 0.4) && state.rnd() < 0.5)
        return this.end(state, 'inc', state.los, closest < 1 ? 'BROKEN UP!' : 'INCOMPLETE');
      const wr = best ? best.st || 3 : 3,
        mor = ((state.cfg.morale || 60) - 60) / 400;
      if (best && (closest > bestDistance - 0.25 - (wr - 3) * 0.15 - mor || state.rnd() < 0.22 + 0.03 * wr)) {
        if (state.wx === 'rain' && !state.tv && state.rnd() < 0.14)
          return this.end(state, 'inc', state.los, 'DROPPED! WET BALL');
        state.car = best;
        best.x = ball.tx;
        best.y = ball.ty;
        state.carT = sinceSnap;
        const air = ball.x0 - ball.tx;
        if (!state.dpos) this.record(state, 'pass', air, 'Longest pass (air)');
        if (!state.dpos && air >= 30) this.achieve(state, 'pass30');
        if (!state.dpos && air >= 50) this.achieve(state, 'pass50');
        playEffect('thup');
        if (best.x <= 10) return this.end(state, 'td', 10);
      } else if (state.dpos) return this.end(state, 'inc', state.los, closest < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
      else if (closest < 1 && state.rnd() < 0.28) return this.end(state, 'int', state.los);
      else return this.end(state, 'inc', state.los, closest < 2.4 ? 'BROKEN UP!' : 'INCOMPLETE');
    }
  }
  if (state.car && this.carry(state, dt, sinceSnap)) return;
  this.camStep(state, dt);
};
