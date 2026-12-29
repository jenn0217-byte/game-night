/* Retro Soccer: one step of play, for the ball and every player */
function mvP(p, tx, ty, sp, dt) {
  const dx = tx - p.x,
    dy = ty - p.y,
    d = hyp(dx, dy);
  if (d < 0.05) {
    p.vx = p.vy = 0;
    return;
  }
  const s = Math.min(d, sp * dt);
  p.vx = (dx / d) * sp;
  p.vy = (dy / d) * sp;
  p.x += (dx / d) * s;
  p.y += (dy / d) * s;
  if (Math.abs(dx) > 0.05) p.fa = dx > 0 ? 1 : -1;
}
const SPD = (S, p) => (6.2 + p.spd * 0.45) * (S.wx === 'snow' ? 0.9 : 1);
Z.stepMatch = function (S, dt) {
  if (S.paused) return;
  if (!S.PPM) this.view(S);
  if (S._rp) {
    this.rpStep(S, dt);
    return;
  }
  if (S.ph === 'lobby' || S.ph === 'count') return;
  if (S.ph === 'intro') return;
  if (S.ph === 'pre') {
    if (S.t - S.gr > 1.7) {
      S.ph = S.ch.k === 'pen' ? 'pen' : 'play';
      S.gr = S.t;
      S.chT = 0;
      S.tk = null;
    }
    this.cam(S, dt);
    return;
  }
  if (S.ph === 'half') {
    if (S.t - S.gr > 2.6) {
      if (S.pens) {
        this.penStart(S, S.pens.n[0] > S.pens.n[1] ? 1 : 0, 1);
        return;
      }
      this.nextChance(S);
    }
    return;
  }
  if (S.ph === 'after' && S.cel && !S._rp && S.t - S.cel.t < 2.6) {
    const C = S.P[S.cel.i];
    if (C) {
      const fx = C.x + (C.x < L / 2 ? 6 : -6),
        fy = C.y < MID ? C.y - 4 : C.y + 4;
      mvP(C, clamp(fx, 2, L - 2), clamp(fy, 2, WD - 2), 5, dt);
      S.P.forEach(q => {
        if (q.t === C.t && q !== C && q.r !== 'G' && hyp(q.x - C.x, q.y - C.y) < 25) mvP(q, C.x, C.y, 5.5, dt);
      });
    }
  }
  if (S.ph === 'after') {
    if (S._rw && S.t - S.gr > 1.3 && S.frs.length > 20) {
      S._rw = 0;
      this.rpStart(S);
      return;
    }
    if (S.t - S.gr > (S.res && S.res.goal ? 2.6 : 2.2)) {
      S.res = null;
      if (S.pens) {
        if (this.soDone(S)) {
          S.pens.fin = 1;
          return this.fullTime2(S);
        }
        return this.penStart(S, S.pens.n[0] > S.pens.n[1] ? 1 : 0, 1);
      }
      this.nextChance(S);
    }
    this.cam(S, dt);
    return;
  }
  if (S.ph === 'ft') {
    return;
  }
  if (S.ph === 'pen') {
    this.penStep(S, dt);
    this.cam(S, dt);
    return;
  }
  if (S.ph !== 'play') return;
  if (!S.live && !S.tv && !S.tip) {
    const TP = TIPK.get(),
      me = S.me,
      mine = this.hasBall(S, me),
      o = S.ball.o >= 0 ? S.P[S.ball.o] : null;
    let k = null;
    if (mine && !TP.att) k = 'att';
    else if (o && o.t !== me && !TP.def) k = 'def';
    else if (mine && !TP.shoot && hyp(goalX(S, me) - o.x, MID - o.y) < 26) k = 'shoot';
    if (k) {
      TP[k] = 1;
      TIPK.set(TP);
      S.tip = {
        k,
        t: S.t,
        txt: {
          att: 'Tap a teammate to pass. Or drag toward where the ball should go and let go. Longer = harder.',
          def: 'Drag to run. Flick at the ball to slide in. Not from behind!',
          shoot: 'In range! Drag at the goal and let go, or double tap to shoot.',
        }[k],
      };
    }
  }
  if (S.tip && S.t - S.tip.t > 4.5) S.tip = null;
  const aim = [0, 1].some(t => S.hum[t] && this.aimInfo(S, t));
  if (aim) {
    S.aimT += dt;
  } else S.aimT = 0;
  const ts = S.tip && !aim ? 0.35 : aim && S.aimT < 2.2 ? 0.3 : 1;
  dt *= ts;
  S.chT += dt;
  this.sim(S, dt);
  this.cam(S, dt);
  (S.frs = S.frs || []).push(this.rpF(S));
  while (S.frs.length > 2 && S.t - S.frs[0].ts > 4) S.frs.shift();
};
Z.fullTime2 = function (S) {
  S.ph = 'play';
  this.fullTime(S);
};
Z.cam = function (S, dt) {
  const B = S.ball,
    vw = VWm(S),
    vh = BH / (S.PPM * SQ);
  let tx = B.x,
    ty = B.y;
  if (S.ph === 'pen') {
    tx = goalX(S, S.pen.t) - dirOf(S, S.pen.t) * 8;
    ty = MID;
  }
  tx = clamp(tx, vw / 2 - MX + 1, L + MX - 1 - vw / 2);
  ty = clamp(ty, vh * 0.55 - MY + 2, WD + MY - 2 - vh * 0.45);
  const k = Math.min(1, dt * 3);
  S.cam.x += (tx - S.cam.x) * k;
  S.cam.y += (ty - S.cam.y) * k;
};
Z.sim = function (S, dt) {
  const B = S.ball,
    ch = S.ch,
    A = ch.t,
    P = S.P;
  /* who each human controls when they don't have the ball: the nearest player to the ball (switches with a margin) */
  [0, 1].forEach(t => {
    if (!S.hum[t]) return;
    if (this.hasBall(S, t)) {
      S.sel[t] = B.o;
      return;
    }
    const c = P.filter(p => p.t === t && p.r !== 'G' && !p.off && p.dn <= 0);
    if (!c.length) return;
    const bd = p => hyp(p.x - B.x, p.y - B.y),
      best = c.reduce((a, b) => (bd(a) < bd(b) ? a : b)),
      cur = P[S.sel[t]];
    if (
      !cur ||
      cur.t !== t ||
      cur.r === 'G' ||
      cur.off ||
      (cur.sl <= 0 && bd(best) < bd(cur) - 3 && S.t - (S.selT || 0) > 0.4)
    ) {
      S.sel[t] = best.i;
      S.selT = S.t;
    }
  });
  if (S.setp && B.o >= 0) {
    P.forEach(p => {
      p.vx = p.vy = 0;
    });
    const tk = P[B.o];
    if (!S.hum[tk.t] && S.chT > 1.6) this.cpuKick(S, tk);
    if (S.hum[tk.t] && S.chT > 12) this.cpuKick(S, tk);
    return;
  }
  P.forEach(p => {
    if (p.off) return;
    if (p.dn > 0) {
      p.dn -= dt;
      p.vx = p.vy = 0;
      return;
    }
    if (p.sl > 0) {
      p.sl -= dt;
      const v = 9 * Math.max(0.2, p.sl / 0.55);
      p.x += p.sdx * v * dt;
      p.y += p.sdy * v * dt;
      p.vx = p.sdx * v;
      p.vy = p.sdy * v;
      if (p.sl <= 0) p.dn = 0.55;
      this.slideHit(S, p);
      return;
    }
    const isC = B.o === p.i,
      hum = S.hum[p.t] && S.sel[p.t] === p.i;
    if (isC) return this.carry(S, p, dt, hum);
    if (p.r === 'G') return this.keeper(S, p, dt);
    const passing = S.tg && S.tg.t === p.t && S.t < S.tg.until && B.o < 0;
    if (hum && !this.hasBall(S, p.t) && !passing) {
      const sk = S.stk && S.stk[p.t];
      if (sk) {
        const l = hyp(sk.x, sk.y);
        if (l > 0.15) {
          const [ux, uy] = wdir(sk.x, sk.y);
          mvP(p, p.x + ux * 5, p.y + uy * 5, SPD(S, p) * Math.min(1, l), dt);
          return;
        }
      }
      const I = S.in[p.t];
      if (I.d && I.c) {
        const dx = I.c.bx - I.d.bx,
          dy = I.c.by - I.d.by,
          l = hyp(dx, dy);
        if (l > 6) {
          const [ux, uy] = wdir(dx, dy),
            f = Math.min(1, l / 40);
          mvP(p, p.x + ux * 5, p.y + uy * 5, SPD(S, p) * f, dt);
          return;
        }
      }
      const o = B.o >= 0 ? P[B.o] : null;
      mvP(p, o ? o.x - dirOf(S, o.t) * 1.2 : B.x, o ? o.y : B.y, SPD(S, p) * 0.72, dt);
      return;
    }
    this.ai(S, p, dt);
  });
  /* ball */
  if (B.o >= 0) {
    const c = P[B.o];
    B.x = c.x + c.fa * 0.55;
    B.y = c.y + 0.15;
    B.z = 0;
    B.vx = c.vx;
    B.vy = c.vy;
  } else {
    B.x += B.vx * dt;
    B.y += B.vy * dt;
    if (B.z > 0 || B.vz > 0) {
      B.vz -= 9.8 * dt;
      B.z += B.vz * dt;
      if (B.z < 0) {
        B.z = 0;
        B.vz = Math.abs(B.vz) > 2 ? -B.vz * 0.42 : 0;
        B.vx *= 0.85;
        B.vy *= 0.85;
      }
    } else {
      const f = Math.exp(-(S.wx === 'rain' ? 0.5 : S.wx === 'snow' ? 1.1 : 0.75) * dt);
      B.vx *= f;
      B.vy *= f;
    }
    this.shotCheck(S);
    /* pick up a loose ball */
    if (B.o < 0 && !(S.shot && S.shot.save != null && S.t - S.shot.t0 < S.shot.tc + 0.1)) {
      let best = null,
        bd = 0.95;
      P.forEach(p => {
        if (p.off || p.dn > 0 || (p.r === 'G' && !this.inBox(S, p, 1 - p.t))) return;
        if (B.z > 1.7 && p.r !== 'G') return;
        if (p.i === B.kp && S.t - B.kt < 0.3) return;
        const d = hyp(p.x - B.x, p.y - B.y) - (p.t === S.ch.t ? 0.45 : 0);
        if (d < bd) {
          bd = d;
          best = p;
        }
      });
      if (best) {
        if (B.z > 0.8 && best.r !== 'G' && best.t === B.lt && this.inBox(S, best, best.t)) {
          this.header(S, best);
          return;
        }
        if (best.r === 'G' && best.t !== A && S.ph === 'play') {
          B.o = best.i;
          this.endChance(S, 'SAVED BY THE KEEPER', '', best.t === S.me);
          return;
        }
        if (best.t !== B.lt && best.t !== A && S.ph === 'play') S.stat.tk[best.t]++;
        B.o = best.i;
        B.lt = best.t;
        B.vz = 0;
        B.z = 0;
        S.tg = null;
        if (S.setp) S.setp = null;
        best.card = S.t;
        playMatchEffect('tok', { pitch: 0.8 });
      }
    }
  }
  /* out of play */
  if (S.ph === 'play' && B.o < 0 && !S.shot) {
    if (B.y < -0.3 || B.y > WD + 0.3)
      return this.endChance(S, 'OUT OF PLAY', A === S.me ? 'The move breaks down' : '', A !== S.me);
    if (B.x < -0.2 || B.x > L + 0.2) {
      const lastDef = B.lt !== A;
      if (lastDef && S.rnd() < 0.8) {
        S.ch.k = 'corner';
        S.chT = 0;
        this.cornerSet(S);
        return;
      }
      return this.endChance(S, 'WIDE!', 'Goal kick', A !== S.me);
    }
  }
  /* the defending team has it: clear or hold = chance over */
  if (S.ph === 'play') {
    const owner = B.o >= 0 ? P[B.o].t : -1;
    if (owner === 1 - A) {
      S.posT[1 - A] += dt;
      if (S.posT[1 - A] > 1.5 || (dirOf(S, A) > 0 ? B.x < L / 2 - 8 : B.x > L / 2 + 8))
        return this.endChance(
          S,
          S.hum[1 - A] ? 'WELL DEFENDED!' : 'CLEARED',
          S.hum[1 - A] ? 'You won the ball' : '',
          S.me === 1 - A,
        );
    } else S.posT[1 - A] = 0;
    if (S.chT > 30) return this.endChance(S, 'THE MOVE BREAKS DOWN', '', A !== S.me);
  }
};
Z.inBox = (S, p, t) => {
  const gx = goalX(S, t);
  return Math.abs(p.x - gx) < 16.5 && Math.abs(p.y - MID) < 20.2;
};
Z.cornerSet = function (S) {
  const A = S.ch.t,
    gA = goalX(S, A),
    dA = dirOf(S, A),
    by = S.ball.y < MID ? 0.6 : WD - 0.6;
  const att = S.P.filter(p => p.t === A && !p.off && p.r !== 'G').sort(
    (a, b) => hyp(a.x - gA, a.y - by) - hyp(b.x - gA, b.y - by),
  )[0];
  att.x = gA - dA * 0.6;
  att.y = by + (by < 1 ? -0.6 : 0.6);
  S.P.forEach(p => {
    if (p.off || p === att || p.r === 'G') return;
    if (p.t === A && p.r !== 'D') {
      p.x = gA - dA * (6 + S.rnd() * 8);
      p.y = MID + (S.rnd() - 0.5) * 16;
    }
    if (p.t !== A && p.r !== 'M') {
      p.x = gA - dA * (3 + S.rnd() * 10);
      p.y = MID + (S.rnd() - 0.5) * 18;
    }
  });
  S.ball = { x: gA - dA * 0.6, y: by, z: 0, vx: 0, vy: 0, vz: 0, o: att.i, lt: A, kt: S.t, kp: att.i };
  S.setp = 'corner';
  S.shot = null;
  this.tick(S, `${String(A ? S.M.op.name : S.M.my.name).toUpperCase()} WIN A CORNER`);
};
Z.header = function (S, p) {
  const B = S.ball,
    t = p.t;
  B.o = -1;
  B.kp = p.i;
  B.kt = S.t;
  B.lt = t;
  S.tg = null;
  playMatchEffect('thup');
  p.jump = S.t;

  this.shoot(S, t, { x: p.x, y: p.y, tec: p.tec }, MID + (S.rnd() - 0.5) * (GW + 1.5), 0.55 + S.rnd() * 0.25, 1);
  S.hdr = S.t;
  this.tick(S, 'HEADER!');
  B.x = p.x;
  B.y = p.y;
  B.z = 1.9;
  B.vz = Math.min(B.vz, 3);
};
Z.shotCheck = function (S) {
  const H = S.shot,
    B = S.ball;
  if (!H) return;
  const gx = goalX(S, H.t),
    e = S.t - H.t0,
    K = S.P[H.k];
  if (K && H.save != null) {
    const f = Math.min(1, e / Math.max(0.2, H.tc));
    K.x = H.kx + (gx - (gx > L / 2 ? 0.3 : -0.3) - H.kx) * 0;
    K.y = H.ky + ((H.save ? H.cy : H.cy + (H.cy > K.y ? -1.6 : 1.6)) - H.ky) * Math.min(1, f * 1.3);
    K.dive = H.cy > H.ky ? 1 : -1;
    K.dvT = S.t;
  }
  if (H.save && e >= H.tc - 0.04) {
    S.shot = null;
    const t = H.t;
    if (H.par) {
      B.vx = -B.vx * 0.25;
      B.vy = (B.y < MID ? -1 : 1) * 8;
      B.vz = 3;
      B.lt = 1 - t;
      B.kt = S.t;
      B.kp = K.i;
      playMatchEffect('thup');
      HAP('medium');
      setTimeout(() => {}, 0);
      this.tick(S, 'SAVED! TIPPED AROUND THE POST');
      S.parT = S.t;
      return;
    }
    B.o = K.i;
    B.vx = B.vy = B.vz = 0;
    B.z = 0;
    playMatchEffect('thup');
    HAP('medium');
    return this.endChance(
      S,
      H.cz > 1.4 || Math.min(Math.abs(H.cy - G0), Math.abs(H.cy - G1)) < 1.6 ? 'WHAT A SAVE!' : 'SAVED BY THE KEEPER',
      K.nm,
      t !== S.me,
    );
  }
  if (H.wood && Math.abs(B.x - L / 2) > L / 2 - 0.3) {
    S.shot = null;
    B.x = gx > 50 ? L - 0.4 : 0.4;
    B.vx = -B.vx * 0.4;
    B.vy = (S.rnd() - 0.5) * 10;
    B.vz = Math.max(2.5, B.vz * 0.3);
    B.lt = H.t;
    B.kt = S.t;
    playMatchEffect('clank');
    HAP('heavy');
    this.tick(S, H.cz > 2.2 && Math.abs(H.cy - MID) < GW / 2 - 0.3 ? 'OFF THE BAR!' : 'OFF THE POST!');
    S.woodT = S.t;
    return;
  }
  if (Math.abs(B.x - L / 2) > L / 2) {
    S.shot = null;
    S.lastShot = H;
    if (H.on && !H.save && B.y > G0 && B.y < G1 && B.z < GH) {
      B.vx *= 0.15;
      B.vy *= 0.15;
      B.vz = 0;
      return this.goal(S, H.t, S.hdr && S.t - S.hdr < 2 ? 'header' : '');
    }
    if (S.parT && S.t - S.parT < 2) {
      S.parT = 0;
      S.ch.k = 'corner';
      S.chT = 0;
      this.cornerSet(S);
      return;
    }
    const miss = Math.min(Math.abs(B.y - G0), Math.abs(B.y - G1));
    return this.endChance(
      S,
      B.z >= GH ? (B.z < GH + 0.8 ? 'JUST OVER!' : 'OVER THE BAR!') : miss < 1.2 ? 'INCHES WIDE!' : 'WIDE!',
      'Goal kick',
      H.t !== S.me,
    );
  }
};
Z.slideHit = function (S, p) {
  const B = S.ball;
  if (B.z > 1) return;
  if (B.o < 0 && B.lt === p.t) return;
  const d = hyp(p.x + p.sdx * 0.5 - B.x, p.y + p.sdy * 0.5 - B.y);
  if (d > 1.1) return;
  const o = B.o >= 0 ? S.P[B.o] : null;
  if (o && o.t === p.t) return;
  if (o) {
    const v = hyp(o.vx, o.vy) || 1,
      c = (p.sdx * o.vx + p.sdy * o.vy) / v;
    const behind = c > 0.55 && S.rnd() < 0.75,
      late = S.rnd() < 0.12;
    if (behind || late) {
      p.sl = 0;
      p.dn = 0.8;
      o.dn = 0.7;
      return this.foul(S, p, o, behind);
    }
    o.dn = 0.5;
    B.o = -1;
    B.lt = p.t;
    B.kp = p.i;
    B.kt = S.t;
    B.vx = p.sdx * 6;
    B.vy = p.sdy * 6;
    S.stat.tk[p.t]++;
    playMatchEffect('thup', { pitch: 0.8 });
    HAP('medium');
    return;
  }
  B.vx = p.sdx * 6;
  B.vy = p.sdy * 6;
  B.lt = p.t;
  B.kp = p.i;
  B.kt = S.t;
};
Z.foul = function (S, p, o, behind) {
  const pen = this.inBox(S, o, o.t) && o.t === S.ch.t;
  let card = '';
  if (behind && S.rnd() < 0.6) {
    p.yc++;
    if (p.yc >= 2) {
      p.off = 1;
      card = `RED CARD! ${p.nm} IS OFF`;
      S.cards[p.t]++;
    } else card = `YELLOW CARD FOR ${p.nm}`;
  }
  playMatchEffect('beep', { pitch: 1.6 });
  HAP('heavy');
  if (o.t !== S.ch.t) {
    return this.endChance(S, 'FOUL!', card || 'Free kick', o.t === S.me);
  }
  if (pen) {
    S.ch.k = 'pen';
    this.tick(S, 'PENALTY!', card);
    this.penStart(S, o.t, 0);
    return;
  }
  const B = S.ball;
  S.ch.k = 'fk';
  S.setp = 'fk';
  B.o = o.i;
  B.vx = B.vy = 0;
  B.x = o.x;
  B.y = o.y;
  S.chT = 0;
  o.dn = 0;
  S.P.forEach(q => {
    q.sl = 0;
    if (q.t === p.t && hyp(q.x - B.x, q.y - B.y) < 9.15 && q.r !== 'G') {
      const ux = q.x - B.x,
        uy = q.y - B.y,
        l = hyp(ux, uy) || 1;
      q.x = B.x + (ux / l) * 9.2;
      q.y = B.y + (uy / l) * 9.2;
    }
  });
  this.tick(S, 'FREE KICK!', card);
};
Z.carry = function (S, p, dt, hum) {
  const t = p.t,
    gx = goalX(S, t),
    d = dirOf(S, t),
    near = S.P.filter(q => q.t !== t && !q.off && q.dn <= 0).reduce(
      (a, q) => Math.min(a, hyp(q.x - p.x, q.y - p.y)),
      99,
    );
  if (S.setp) return;
  let sp = SPD(S, p) * 0.86;
  const toG = hyp(gx - p.x, MID - p.y);
  if (hum) {
    if (S.in[t].d) sp *= 0.35;
    const ty = clamp(p.y + (MID - p.y) * 0.02, 2, WD - 2);
    mvP(p, p.x + d * 4, ty, near < 2.4 ? sp * 0.45 : sp * 0.8, dt);
    return;
  }
  /* the computer carrier: run at goal, pass when pressed, shoot in range */
  if (toG < 23 && S.rnd() < dt * (toG < 15 ? 2.6 : 1.1)) return this.cpuShoot(S, p);
  if (near < 2.8 && S.rnd() < dt * 1.6) {
    const m = this.bestMate(S, p);
    if (m) return this.cpuPass(S, p, m);
  }
  if (S.chT > 9 && S.rnd() < dt * 0.6) {
    const m = this.bestMate(S, p);
    if (m) return this.cpuPass(S, p, m);
  }
  mvP(p, p.x + d * 4, p.y + (MID - p.y) * 0.08 + Math.sin(S.t * 1.7 + p.i) * 1.2, sp, dt);
};
Z.bestMate = function (S, p) {
  const d = dirOf(S, p.t);
  let best = null,
    bs = -1e9;
  S.P.forEach(q => {
    if (q.t !== p.t || q === p || q.off || q.r === 'G') return;
    const dist = hyp(q.x - p.x, q.y - p.y);
    if (dist < 6 || dist > 34) return;
    const open = S.P.filter(o => o.t !== p.t && !o.off).reduce((a, o) => Math.min(a, hyp(o.x - q.x, o.y - q.y)), 99),
      fw = (q.x - p.x) * d;
    const s = open * 1.6 + fw * 0.5 - dist * 0.1 + S.rnd() * 3;
    if (s > bs) {
      bs = s;
      best = q;
    }
  });
  return best;
};
Z.cpuPass = function (S, p, m) {
  const B = S.ball,
    lead = 2.5,
    tx = m.x + dirOf(S, p.t) * lead,
    ty = m.y,
    dx = tx - p.x,
    dy = ty - p.y,
    dist = hyp(dx, dy),
    v = dist * 0.75 + 3;
  B.o = -1;
  B.kt = S.t;
  B.kp = p.i;
  B.lt = p.t;
  const err = (5 - p.tec) * 0.04;
  const a = Math.atan2(dy, dx) + (S.rnd() - 0.5) * err;
  B.vx = Math.cos(a) * v;
  B.vy = Math.sin(a) * v;
  B.vz = dist > 26 ? 3.5 : 0;
  S.tg = { x: tx, y: ty, t: p.t, until: S.t + 2 };
  playMatchEffect('tok');
};
Z.cpuShoot = function (S, p) {
  const B = S.ball;
  B.o = -1;
  B.kt = S.t;
  B.kp = p.i;
  B.lt = p.t;
  this.shoot(S, p.t, p, MID + (S.rnd() - 0.5) * (GW + 1.2), 0.55 + S.rnd() * 0.4, 0);
  playMatchEffect('tok');
};
Z.cpuKick = function (S, p) {
  const B = S.ball,
    t = p.t;
  S.setp = null;
  if (S.ch.k === 'corner') {
    const tx = goalX(S, t) - dirOf(S, t) * (6 + S.rnd() * 6),
      ty = MID + (S.rnd() - 0.5) * 10,
      dx = tx - p.x,
      dy = ty - p.y,
      T0 = 1.4;
    B.o = -1;
    B.kt = S.t;
    B.kp = p.i;
    B.lt = t;
    B.vz = 4.9 * T0;
    B.vx = dx / T0;
    B.vy = dy / T0;
    S.tg = { x: tx, y: ty, t, until: S.t + 2 };
    playMatchEffect('tok');
    return;
  }
  if (hyp(goalX(S, t) - p.x, MID - p.y) < 30) return this.cpuShoot(S, p);
  const m = this.bestMate(S, p);
  if (m) this.cpuPass(S, p, m);
  else this.cpuShoot(S, p);
};
Z.keeper = function (S, p, dt) {
  const B = S.ball,
    gx = dirOf(S, p.t) > 0 ? 0 : L,
    s = gx < 1 ? 1 : -1;
  if (S.shot && S.shot.k === p.i) return;
  const ty = clamp(MID + (B.y - MID) * 0.25, G0 + 0.5, G1 - 0.5),
    tx = gx + s * (Math.abs(B.x - gx) < 25 ? 1.2 : 3);
  mvP(p, tx, ty, 4.5, dt);
  if (
    B.o < 0 &&
    B.z < 2.3 &&
    hyp(B.x - p.x, B.y - p.y) < 1.3 &&
    !S.shot &&
    S.t - B.kt > 0.2 &&
    B.lt !== p.t &&
    S.ph === 'play'
  ) {
    B.o = p.i;
    B.vx = B.vy = B.vz = 0;
    B.z = 0;
    this.endChance(S, 'SAVED BY THE KEEPER', p.nm, p.t === S.me);
  }
};
