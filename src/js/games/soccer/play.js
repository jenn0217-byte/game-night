/* Retro Soccer: one step of play, for the ball and every player */
function movePlayer(player, tx, ty, sp, dt) {
  const dx = tx - player.x,
    dy = ty - player.y,
    d = hyp(dx, dy);
  if (d < 0.05) {
    player.vx = player.vy = 0;
    return;
  }
  const s = Math.min(d, sp * dt);
  player.vx = (dx / d) * sp;
  player.vy = (dy / d) * sp;
  player.x += (dx / d) * s;
  player.y += (dy / d) * s;
  if (Math.abs(dx) > 0.05) player.fa = dx > 0 ? 1 : -1;
}
const SPD = (state, player) => (6.2 + player.spd * 0.45) * (state.wx === 'snow' ? 0.9 : 1);
Z.stepMatch = function (state, dt) {
  if (state.paused) return;
  if (!state.PPM) this.view(state);
  if (state._rp) {
    this.rpStep(state, dt);
    return;
  }
  if (state.ph === 'lobby' || state.ph === 'count') return;
  if (state.ph === 'intro') return;
  if (state.ph === 'pre') {
    if (state.t - state.gr > 1.7) {
      state.ph = state.ch.k === 'pen' ? 'pen' : 'play';
      state.gr = state.t;
      state.chT = 0;
      state.tk = null;
    }
    this.cam(state, dt);
    return;
  }
  if (state.ph === 'half') {
    if (state.t - state.gr > 2.6) {
      if (state.pens) {
        this.penStart(state, state.pens.n[0] > state.pens.n[1] ? 1 : 0, 1);
        return;
      }
      this.nextChance(state);
    }
    return;
  }
  if (state.ph === 'after' && state.cel && !state._rp && state.t - state.cel.t < 2.6) {
    const C = state.P[state.cel.i];
    if (C) {
      const fx = C.x + (C.x < L / 2 ? 6 : -6),
        fy = C.y < MID ? C.y - 4 : C.y + 4;
      movePlayer(C, clamp(fx, 2, L - 2), clamp(fy, 2, WD - 2), 5, dt);
      state.P.forEach(q => {
        if (q.t === C.t && q !== C && q.r !== 'G' && hyp(q.x - C.x, q.y - C.y) < 25) movePlayer(q, C.x, C.y, 5.5, dt);
      });
    }
  }
  if (state.ph === 'after') {
    if (state._rw && state.t - state.gr > 1.3 && state.frs.length > 20) {
      state._rw = 0;
      this.rpStart(state);
      return;
    }
    if (state.t - state.gr > (state.res && state.res.goal ? 2.6 : 2.2)) {
      state.res = null;
      if (state.pens) {
        if (this.soDone(state)) {
          state.pens.fin = 1;
          return this.fullTime2(state);
        }
        return this.penStart(state, state.pens.n[0] > state.pens.n[1] ? 1 : 0, 1);
      }
      this.nextChance(state);
    }
    this.cam(state, dt);
    return;
  }
  if (state.ph === 'ft') {
    return;
  }
  if (state.ph === 'pen') {
    this.penStep(state, dt);
    this.cam(state, dt);
    return;
  }
  if (state.ph !== 'play') return;
  if (!state.live && !state.tv && !state.tip) {
    const TP = TIPK.get(),
      me = state.me,
      mine = this.hasBall(state, me),
      carrier = state.ball.o >= 0 ? state.P[state.ball.o] : null;
    let k = null;
    if (mine && !TP.att) k = 'att';
    else if (carrier && carrier.t !== me && !TP.def) k = 'def';
    else if (mine && !TP.shoot && hyp(goalX(state, me) - carrier.x, MID - carrier.y) < 26) k = 'shoot';
    if (k) {
      TP[k] = 1;
      TIPK.set(TP);
      state.tip = {
        k,
        t: state.t,
        txt: {
          att: 'Tap a teammate to pass. Or drag toward where the ball should go and let go. Longer = harder.',
          def: 'Drag to run. Flick at the ball to slide in. Not from behind!',
          shoot: 'In range! Drag at the goal and let go, or double tap to shoot.',
        }[k],
      };
    }
  }
  if (state.tip && state.t - state.tip.t > 4.5) state.tip = null;
  const aim = [0, 1].some(t => state.hum[t] && this.aimInfo(state, t));
  if (aim) {
    state.aimT += dt;
  } else state.aimT = 0;
  const ts = state.tip && !aim ? 0.35 : aim && state.aimT < 2.2 ? 0.3 : 1;
  dt *= ts;
  state.chT += dt;
  this.sim(state, dt);
  this.cam(state, dt);
  (state.frs = state.frs || []).push(this.rpF(state));
  while (state.frs.length > 2 && state.t - state.frs[0].ts > 4) state.frs.shift();
};
Z.fullTime2 = function (state) {
  state.ph = 'play';
  this.fullTime(state);
};
Z.cam = function (state, dt) {
  const ball = state.ball,
    vw = VWm(state),
    vh = BH / (state.PPM * SQ);
  let tx = ball.x,
    ty = ball.y;
  if (state.ph === 'pen') {
    tx = goalX(state, state.pen.t) - dirOf(state, state.pen.t) * 8;
    ty = MID;
  }
  tx = clamp(tx, vw / 2 - MX + 1, L + MX - 1 - vw / 2);
  ty = clamp(ty, vh * 0.55 - MY + 2, WD + MY - 2 - vh * 0.45);
  const k = Math.min(1, dt * 3);
  state.cam.x += (tx - state.cam.x) * k;
  state.cam.y += (ty - state.cam.y) * k;
};
Z.sim = function (state, dt) {
  const ball = state.ball,
    character = state.ch,
    attacking = character.t,
    players = state.P;
  /* who each human controls when they don't have the ball: the nearest player to the ball (switches with a margin) */
  [0, 1].forEach(t => {
    if (!state.hum[t]) return;
    if (this.hasBall(state, t)) {
      state.sel[t] = ball.o;
      return;
    }
    const c = players.filter(player => player.t === t && player.r !== 'G' && !player.off && player.dn <= 0);
    if (!c.length) return;
    const bd = p => hyp(p.x - ball.x, p.y - ball.y),
      best = c.reduce((a, b) => (bd(a) < bd(b) ? a : b)),
      cur = players[state.sel[t]];
    if (
      !cur ||
      cur.t !== t ||
      cur.r === 'G' ||
      cur.off ||
      (cur.sl <= 0 && bd(best) < bd(cur) - 3 && state.t - (state.selT || 0) > 0.4)
    ) {
      state.sel[t] = best.i;
      state.selT = state.t;
    }
  });
  if (state.setp && ball.o >= 0) {
    players.forEach(player => {
      player.vx = player.vy = 0;
    });
    const player = players[ball.o];
    if (!state.hum[player.t] && state.chT > 1.6) this.cpuKick(state, player);
    if (state.hum[player.t] && state.chT > 12) this.cpuKick(state, player);
    return;
  }
  players.forEach(player => {
    if (player.off) return;
    if (player.dn > 0) {
      player.dn -= dt;
      player.vx = player.vy = 0;
      return;
    }
    if (player.sl > 0) {
      player.sl -= dt;
      const v = 9 * Math.max(0.2, player.sl / 0.55);
      player.x += player.sdx * v * dt;
      player.y += player.sdy * v * dt;
      player.vx = player.sdx * v;
      player.vy = player.sdy * v;
      if (player.sl <= 0) player.dn = 0.55;
      this.slideHit(state, player);
      return;
    }
    const isC = ball.o === player.i,
      hum = state.hum[player.t] && state.sel[player.t] === player.i;
    if (isC) return this.carry(state, player, dt, hum);
    if (player.r === 'G') return this.keeper(state, player, dt);
    const passing = state.tg && state.tg.t === player.t && state.t < state.tg.until && ball.o < 0;
    if (hum && !this.hasBall(state, player.t) && !passing) {
      const sk = state.stk && state.stk[player.t];
      if (sk) {
        const l = hyp(sk.x, sk.y);
        if (l > 0.15) {
          const [ux, uy] = walkDirection(sk.x, sk.y);
          movePlayer(player, player.x + ux * 5, player.y + uy * 5, SPD(state, player) * Math.min(1, l), dt);
          return;
        }
      }
      const input = state.in[player.t];
      if (input.d && input.c) {
        const dx = input.c.bx - input.d.bx,
          dy = input.c.by - input.d.by,
          l = hyp(dx, dy);
        if (l > 6) {
          const [ux, uy] = walkDirection(dx, dy),
            f = Math.min(1, l / 40);
          movePlayer(player, player.x + ux * 5, player.y + uy * 5, SPD(state, player) * f, dt);
          return;
        }
      }
      const o = ball.o >= 0 ? players[ball.o] : null;
      movePlayer(player, o ? o.x - dirOf(state, o.t) * 1.2 : ball.x, o ? o.y : ball.y, SPD(state, player) * 0.72, dt);
      return;
    }
    this.ai(state, player, dt);
  });
  /* ball */
  if (ball.o >= 0) {
    const player = players[ball.o];
    ball.x = player.x + player.fa * 0.55;
    ball.y = player.y + 0.15;
    ball.z = 0;
    ball.vx = player.vx;
    ball.vy = player.vy;
  } else {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.z > 0 || ball.vz > 0) {
      ball.vz -= 9.8 * dt;
      ball.z += ball.vz * dt;
      if (ball.z < 0) {
        ball.z = 0;
        ball.vz = Math.abs(ball.vz) > 2 ? -ball.vz * 0.42 : 0;
        ball.vx *= 0.85;
        ball.vy *= 0.85;
      }
    } else {
      const f = Math.exp(-(state.wx === 'rain' ? 0.5 : state.wx === 'snow' ? 1.1 : 0.75) * dt);
      ball.vx *= f;
      ball.vy *= f;
    }
    this.shotCheck(state);
    /* pick up a loose ball */
    if (ball.o < 0 && !(state.shot && state.shot.save != null && state.t - state.shot.t0 < state.shot.tc + 0.1)) {
      let best = null,
        bd = 0.95;
      players.forEach(player => {
        if (player.off || player.dn > 0 || (player.r === 'G' && !this.inBox(state, player, 1 - player.t))) return;
        if (ball.z > 1.7 && player.r !== 'G') return;
        if (player.i === ball.kp && state.t - ball.kt < 0.3) return;
        const d = hyp(player.x - ball.x, player.y - ball.y) - (player.t === state.ch.t ? 0.45 : 0);
        if (d < bd) {
          bd = d;
          best = player;
        }
      });
      if (best) {
        if (ball.z > 0.8 && best.r !== 'G' && best.t === ball.lt && this.inBox(state, best, best.t)) {
          this.header(state, best);
          return;
        }
        if (best.r === 'G' && best.t !== attacking && state.ph === 'play') {
          ball.o = best.i;
          this.endChance(state, 'SAVED BY THE KEEPER', '', best.t === state.me);
          return;
        }
        if (best.t !== ball.lt && best.t !== attacking && state.ph === 'play') state.stat.tk[best.t]++;
        ball.o = best.i;
        ball.lt = best.t;
        ball.vz = 0;
        ball.z = 0;
        state.tg = null;
        if (state.setp) state.setp = null;
        best.card = state.t;
        playMatchEffect('tok', { pitch: 0.8 });
      }
    }
  }
  /* out of play */
  if (state.ph === 'play' && ball.o < 0 && !state.shot) {
    if (ball.y < -0.3 || ball.y > WD + 0.3)
      return this.endChance(
        state,
        'OUT OF PLAY',
        attacking === state.me ? 'The move breaks down' : '',
        attacking !== state.me,
      );
    if (ball.x < -0.2 || ball.x > L + 0.2) {
      const lastDef = ball.lt !== attacking;
      if (lastDef && state.rnd() < 0.8) {
        state.ch.k = 'corner';
        state.chT = 0;
        this.cornerSet(state);
        return;
      }
      return this.endChance(state, 'WIDE!', 'Goal kick', attacking !== state.me);
    }
  }
  /* the defending team has it: clear or hold = chance over */
  if (state.ph === 'play') {
    const owner = ball.o >= 0 ? players[ball.o].t : -1;
    if (owner === 1 - attacking) {
      state.posT[1 - attacking] += dt;
      if (state.posT[1 - attacking] > 1.5 || (dirOf(state, attacking) > 0 ? ball.x < L / 2 - 8 : ball.x > L / 2 + 8))
        return this.endChance(
          state,
          state.hum[1 - attacking] ? 'WELL DEFENDED!' : 'CLEARED',
          state.hum[1 - attacking] ? 'You won the ball' : '',
          state.me === 1 - attacking,
        );
    } else state.posT[1 - attacking] = 0;
    if (state.chT > 30) return this.endChance(state, 'THE MOVE BREAKS DOWN', '', attacking !== state.me);
  }
};
Z.inBox = (state, best, t) => {
  const gx = goalX(state, t);
  return Math.abs(best.x - gx) < 16.5 && Math.abs(best.y - MID) < 20.2;
};
Z.cornerSet = function (state) {
  const A = state.ch.t,
    goalLine = goalX(state, A),
    attackDirection = dirOf(state, A),
    by = state.ball.y < MID ? 0.6 : WD - 0.6;
  const att = state.P.filter(p => p.t === A && !p.off && p.r !== 'G').sort(
    (a, b) => hyp(a.x - goalLine, a.y - by) - hyp(b.x - goalLine, b.y - by),
  )[0];
  att.x = goalLine - attackDirection * 0.6;
  att.y = by + (by < 1 ? -0.6 : 0.6);
  state.P.forEach(p => {
    if (p.off || p === att || p.r === 'G') return;
    if (p.t === A && p.r !== 'D') {
      p.x = goalLine - attackDirection * (6 + state.rnd() * 8);
      p.y = MID + (state.rnd() - 0.5) * 16;
    }
    if (p.t !== A && p.r !== 'M') {
      p.x = goalLine - attackDirection * (3 + state.rnd() * 10);
      p.y = MID + (state.rnd() - 0.5) * 18;
    }
  });
  state.ball = {
    x: goalLine - attackDirection * 0.6,
    y: by,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    o: att.i,
    lt: A,
    kt: state.t,
    kp: att.i,
  };
  state.setp = 'corner';
  state.shot = null;
  this.tick(state, `${String(A ? state.M.op.name : state.M.my.name).toUpperCase()} WIN A CORNER`);
};
Z.header = function (state, best) {
  const ball = state.ball,
    t = best.t;
  ball.o = -1;
  ball.kp = best.i;
  ball.kt = state.t;
  ball.lt = t;
  state.tg = null;
  playMatchEffect('thup');
  best.jump = state.t;

  this.shoot(
    state,
    t,
    { x: best.x, y: best.y, tec: best.tec },
    MID + (state.rnd() - 0.5) * (GW + 1.5),
    0.55 + state.rnd() * 0.25,
    1,
  );
  state.hdr = state.t;
  this.tick(state, 'HEADER!');
  ball.x = best.x;
  ball.y = best.y;
  ball.z = 1.9;
  ball.vz = Math.min(ball.vz, 3);
};
Z.shotCheck = function (state) {
  const shot = state.shot,
    ball = state.ball;
  if (!shot) return;
  const gx = goalX(state, shot.t),
    e = state.t - shot.t0,
    kicker = state.P[shot.k];
  if (kicker && shot.save != null) {
    const f = Math.min(1, e / Math.max(0.2, shot.tc));
    kicker.x = shot.kx + (gx - (gx > L / 2 ? 0.3 : -0.3) - shot.kx) * 0;
    kicker.y =
      shot.ky + ((shot.save ? shot.cy : shot.cy + (shot.cy > kicker.y ? -1.6 : 1.6)) - shot.ky) * Math.min(1, f * 1.3);
    kicker.dive = shot.cy > shot.ky ? 1 : -1;
    kicker.dvT = state.t;
  }
  if (shot.save && e >= shot.tc - 0.04) {
    state.shot = null;
    const t = shot.t;
    if (shot.par) {
      ball.vx = -ball.vx * 0.25;
      ball.vy = (ball.y < MID ? -1 : 1) * 8;
      ball.vz = 3;
      ball.lt = 1 - t;
      ball.kt = state.t;
      ball.kp = kicker.i;
      playMatchEffect('thup');
      HAP('medium');
      setTimeout(() => {}, 0);
      this.tick(state, 'SAVED! TIPPED AROUND THE POST');
      state.parT = state.t;
      return;
    }
    ball.o = kicker.i;
    ball.vx = ball.vy = ball.vz = 0;
    ball.z = 0;
    playMatchEffect('thup');
    HAP('medium');
    return this.endChance(
      state,
      shot.cz > 1.4 || Math.min(Math.abs(shot.cy - G0), Math.abs(shot.cy - G1)) < 1.6
        ? 'WHAT A SAVE!'
        : 'SAVED BY THE KEEPER',
      kicker.nm,
      t !== state.me,
    );
  }
  if (shot.wood && Math.abs(ball.x - L / 2) > L / 2 - 0.3) {
    state.shot = null;
    ball.x = gx > 50 ? L - 0.4 : 0.4;
    ball.vx = -ball.vx * 0.4;
    ball.vy = (state.rnd() - 0.5) * 10;
    ball.vz = Math.max(2.5, ball.vz * 0.3);
    ball.lt = shot.t;
    ball.kt = state.t;
    playMatchEffect('clank');
    HAP('heavy');
    this.tick(state, shot.cz > 2.2 && Math.abs(shot.cy - MID) < GW / 2 - 0.3 ? 'OFF THE BAR!' : 'OFF THE POST!');
    state.woodT = state.t;
    return;
  }
  if (Math.abs(ball.x - L / 2) > L / 2) {
    state.shot = null;
    state.lastShot = shot;
    if (shot.on && !shot.save && ball.y > G0 && ball.y < G1 && ball.z < GOAL_HEIGHT) {
      ball.vx *= 0.15;
      ball.vy *= 0.15;
      ball.vz = 0;
      return this.goal(state, shot.t, state.hdr && state.t - state.hdr < 2 ? 'header' : '');
    }
    if (state.parT && state.t - state.parT < 2) {
      state.parT = 0;
      state.ch.k = 'corner';
      state.chT = 0;
      this.cornerSet(state);
      return;
    }
    const miss = Math.min(Math.abs(ball.y - G0), Math.abs(ball.y - G1));
    return this.endChance(
      state,
      ball.z >= GOAL_HEIGHT
        ? ball.z < GOAL_HEIGHT + 0.8
          ? 'JUST OVER!'
          : 'OVER THE BAR!'
        : miss < 1.2
          ? 'INCHES WIDE!'
          : 'WIDE!',
      'Goal kick',
      shot.t !== state.me,
    );
  }
};
Z.slideHit = function (state, player) {
  const ball = state.ball;
  if (ball.z > 1) return;
  if (ball.o < 0 && ball.lt === player.t) return;
  const d = hyp(player.x + player.sdx * 0.5 - ball.x, player.y + player.sdy * 0.5 - ball.y);
  if (d > 1.1) return;
  const carrier = ball.o >= 0 ? state.P[ball.o] : null;
  if (carrier && carrier.t === player.t) return;
  if (carrier) {
    const v = hyp(carrier.vx, carrier.vy) || 1,
      c = (player.sdx * carrier.vx + player.sdy * carrier.vy) / v;
    const behind = c > 0.55 && state.rnd() < 0.75,
      late = state.rnd() < 0.12;
    if (behind || late) {
      player.sl = 0;
      player.dn = 0.8;
      carrier.dn = 0.7;
      return this.foul(state, player, carrier, behind);
    }
    carrier.dn = 0.5;
    ball.o = -1;
    ball.lt = player.t;
    ball.kp = player.i;
    ball.kt = state.t;
    ball.vx = player.sdx * 6;
    ball.vy = player.sdy * 6;
    state.stat.tk[player.t]++;
    playMatchEffect('thup', { pitch: 0.8 });
    HAP('medium');
    return;
  }
  ball.vx = player.sdx * 6;
  ball.vy = player.sdy * 6;
  ball.lt = player.t;
  ball.kp = player.i;
  ball.kt = state.t;
};
Z.foul = function (state, player, fouled, behind) {
  const pen = this.inBox(state, fouled, fouled.t) && fouled.t === state.ch.t;
  let card = '';
  if (behind && state.rnd() < 0.6) {
    player.yc++;
    if (player.yc >= 2) {
      player.off = 1;
      card = `RED CARD! ${player.nm} IS OFF`;
      state.cards[player.t]++;
    } else card = `YELLOW CARD FOR ${player.nm}`;
  }
  playMatchEffect('beep', { pitch: 1.6 });
  HAP('heavy');
  if (fouled.t !== state.ch.t) {
    return this.endChance(state, 'FOUL!', card || 'Free kick', fouled.t === state.me);
  }
  if (pen) {
    state.ch.k = 'pen';
    this.tick(state, 'PENALTY!', card);
    this.penStart(state, fouled.t, 0);
    return;
  }
  const ball = state.ball;
  state.ch.k = 'fk';
  state.setp = 'fk';
  ball.o = fouled.i;
  ball.vx = ball.vy = 0;
  ball.x = fouled.x;
  ball.y = fouled.y;
  state.chT = 0;
  fouled.dn = 0;
  state.P.forEach(q => {
    q.sl = 0;
    if (q.t === player.t && hyp(q.x - ball.x, q.y - ball.y) < 9.15 && q.r !== 'G') {
      const ux = q.x - ball.x,
        uy = q.y - ball.y,
        l = hyp(ux, uy) || 1;
      q.x = ball.x + (ux / l) * 9.2;
      q.y = ball.y + (uy / l) * 9.2;
    }
  });
  this.tick(state, 'FREE KICK!', card);
};
Z.carry = function (state, p, dt, hum) {
  const t = p.t,
    gx = goalX(state, t),
    direction = dirOf(state, t),
    near = state.P.filter(q => q.t !== t && !q.off && q.dn <= 0).reduce(
      (a, q) => Math.min(a, hyp(q.x - p.x, q.y - p.y)),
      99,
    );
  if (state.setp) return;
  let sp = SPD(state, p) * 0.86;
  const distanceToMiddle = hyp(gx - p.x, MID - p.y);
  if (hum) {
    if (state.in[t].d) sp *= 0.35;
    const ty = clamp(p.y + (MID - p.y) * 0.02, 2, WD - 2);
    movePlayer(p, p.x + direction * 4, ty, near < 2.4 ? sp * 0.45 : sp * 0.8, dt);
    return;
  }
  /* the computer carrier: run at goal, pass when pressed, shoot in range */
  if (distanceToMiddle < 23 && state.rnd() < dt * (distanceToMiddle < 15 ? 2.6 : 1.1)) return this.cpuShoot(state, p);
  if (near < 2.8 && state.rnd() < dt * 1.6) {
    const m = this.bestMate(state, p);
    if (m) return this.cpuPass(state, p, m);
  }
  if (state.chT > 9 && state.rnd() < dt * 0.6) {
    const m = this.bestMate(state, p);
    if (m) return this.cpuPass(state, p, m);
  }
  movePlayer(p, p.x + direction * 4, p.y + (MID - p.y) * 0.08 + Math.sin(state.t * 1.7 + p.i) * 1.2, sp, dt);
};
Z.bestMate = function (state, player) {
  const direction = dirOf(state, player.t);
  let best = null,
    bestScore = -1e9;
  state.P.forEach(q => {
    if (q.t !== player.t || q === player || q.off || q.r === 'G') return;
    const dist = hyp(q.x - player.x, q.y - player.y);
    if (dist < 6 || dist > 34) return;
    const open = state.P.filter(options => options.t !== player.t && !options.off).reduce(
        (a, o) => Math.min(a, hyp(o.x - q.x, o.y - q.y)),
        99,
      ),
      fw = (q.x - player.x) * direction;
    const s = open * 1.6 + fw * 0.5 - dist * 0.1 + state.rnd() * 3;
    if (s > bestScore) {
      bestScore = s;
      best = q;
    }
  });
  return best;
};
Z.cpuPass = function (state, player, m) {
  const ball = state.ball,
    lead = 2.5,
    tx = m.x + dirOf(state, player.t) * lead,
    ty = m.y,
    dx = tx - player.x,
    dy = ty - player.y,
    dist = hyp(dx, dy),
    v = dist * 0.75 + 3;
  ball.o = -1;
  ball.kt = state.t;
  ball.kp = player.i;
  ball.lt = player.t;
  const err = (5 - player.tec) * 0.04;
  const angle = Math.atan2(dy, dx) + (state.rnd() - 0.5) * err;
  ball.vx = Math.cos(angle) * v;
  ball.vy = Math.sin(angle) * v;
  ball.vz = dist > 26 ? 3.5 : 0;
  state.tg = { x: tx, y: ty, t: player.t, until: state.t + 2 };
  playMatchEffect('tok');
};
Z.cpuShoot = function (state, player) {
  const ball = state.ball;
  ball.o = -1;
  ball.kt = state.t;
  ball.kp = player.i;
  ball.lt = player.t;
  this.shoot(state, player.t, player, MID + (state.rnd() - 0.5) * (GW + 1.2), 0.55 + state.rnd() * 0.4, 0);
  playMatchEffect('tok');
};
Z.cpuKick = function (state, player) {
  const ball = state.ball,
    t = player.t;
  state.setp = null;
  if (state.ch.k === 'corner') {
    const tx = goalX(state, t) - dirOf(state, t) * (6 + state.rnd() * 6),
      ty = MID + (state.rnd() - 0.5) * 10,
      dx = tx - player.x,
      dy = ty - player.y,
      T0 = 1.4;
    ball.o = -1;
    ball.kt = state.t;
    ball.kp = player.i;
    ball.lt = t;
    ball.vz = 4.9 * T0;
    ball.vx = dx / T0;
    ball.vy = dy / T0;
    state.tg = { x: tx, y: ty, t, until: state.t + 2 };
    playMatchEffect('tok');
    return;
  }
  if (hyp(goalX(state, t) - player.x, MID - player.y) < 30) return this.cpuShoot(state, player);
  const m = this.bestMate(state, player);
  if (m) this.cpuPass(state, player, m);
  else this.cpuShoot(state, player);
};
Z.keeper = function (state, player, dt) {
  const ball = state.ball,
    gx = dirOf(state, player.t) > 0 ? 0 : L,
    s = gx < 1 ? 1 : -1;
  if (state.shot && state.shot.k === player.i) return;
  const ty = clamp(MID + (ball.y - MID) * 0.25, G0 + 0.5, G1 - 0.5),
    tx = gx + s * (Math.abs(ball.x - gx) < 25 ? 1.2 : 3);
  movePlayer(player, tx, ty, 4.5, dt);
  if (
    ball.o < 0 &&
    ball.z < 2.3 &&
    hyp(ball.x - player.x, ball.y - player.y) < 1.3 &&
    !state.shot &&
    state.t - ball.kt > 0.2 &&
    ball.lt !== player.t &&
    state.ph === 'play'
  ) {
    ball.o = player.i;
    ball.vx = ball.vy = ball.vz = 0;
    ball.z = 0;
    this.endChance(state, 'SAVED BY THE KEEPER', player.nm, player.t === state.me);
  }
};
