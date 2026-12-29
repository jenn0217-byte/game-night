(() => {
  const boxing = ARC.boxing;
  if (!boxing) return;
})();
/*
 * Boxing: a drawn cartoon opponent (people art), dizzy stars, left/right half jabs, swipe up
 * uppercut, swipe sideways to dodge with a big DODGE arrow, slow-mo counter, 3 rounds vs one
 * opponent, knockdowns with a 10 count, KO or points, one word at a time.
 */
(() => {
  const boxing = ARC.boxing;
  if (!boxing) return;
  const opponentPicture = new Image();
  if ((window.GameArt || {}).dj_m3) opponentPicture.src = GameArt.dj_m3;
  const gloveColor = p => {
      try {
        return wantsPink(p) ? '#FF2D87' : '#1F6BFF';
      } catch (_) {
        return '#1F6BFF';
      }
    },
    roundTime = 45,
    OPPONENT_NAME = 'Rocco';
  const OPPONENT_LOOK = (() => {
    try {
      return CH.npc(12, { hat: 0, gl: 0, hb: 0, fh: 0, blush: 0 });
    } catch (_) {
      return null;
    }
  })();
  boxing.how =
    'Tap the left or right glove to jab. Swipe up for an uppercut, sideways for a hook. Hold both to guard. Tap an arrow to dodge, then punch right away for a counter. Three rounds. Three knockdowns end the fight.';
  boxing.rules = [
    'Highest score wins. You each fight the same computer boxer for 3 rounds.',
    'Every punch that lands is 1 point, every knockdown is 50, winning the fight is 100.',
    'Tap the left or right glove to jab. Swipe up for an uppercut, sideways for a hook.',
    'Hold both to guard. Tap an arrow to dodge, then punch right away: that counter does double damage.',
    'Three knockdowns end the fight.',
  ];

  boxing.hud = state => `round ${state.rd} of 3`;
  boxing.init = function (state) {
    state.hp = 100;
    state.rd = 1;
    state.rt = roundTime;
    state.f = { hp: 140, st: 'idle', t: 2.2, side: 0, open: 0, downs: 0, blk: 0 };
    state.myDowns = 0;
    state.word = null;
    state.pause = 2;
    state.banner = 'ROUND 1';
    state.dodge = 0;
    state.dT = -9;
    state.slowT = -9;
    state.punch = null;
    state.kd = null;
  };
  const say = (state, txt, col, big) => {
    state.word = { txt, t: state.t, col: col || '#FFFFFF', big: !!big };
  };
  boxing.down = function (state, p) {
    state.tp = { x: p.x, y: p.y, t: state.t, mv: 0, j: 0 };
  };
  boxing.move = function (state, p) {
    const T = state.tp;
    if (!T) return;
    T.mv = Math.max(T.mv, Math.hypot(p.x - T.x, p.y - T.y));
    const dx = p.x - T.x,
      dy = p.y - T.y;
    if (
      !T.j &&
      state.pause <= 0 &&
      !state.kd &&
      !state.over &&
      state.t - T.t < 0.35 &&
      dy < -8 &&
      Math.abs(dx) > 6 &&
      Math.abs(dx) >= -dy * 0.5 &&
      Math.abs(dx) <= -dy * 1.6
    ) {
      T.j = 1;
      const side = dx < 0 ? 1 : -1;
      if (!(state.punch && state.t - state.punch.t < 0.24)) {
        state.punch = { side, hook: true, t: state.t };
        hit(state, false, true);
        playEffect('whoosh', { vol: 0.3 });
      }
    }
    if (!T.j && state.pause <= 0 && !state.kd && !state.over && state.t - T.t < 0.35) {
      if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        T.j = 1;
        state.dodge = dx > 0 ? 1 : -1;
        state.dT = state.t;
        playEffect('whoosh', { vol: 0.4 });
      } else if (dy < -9 && -dy > Math.abs(dx)) {
        T.j = 1;
        const side = T.x < 50 ? -1 : 1;
        if (!(state.punch && state.t - state.punch.t < 0.3)) {
          state.punch = { side, up: true, t: state.t };
          hit(state, true);
        }
      }
    }
  };
  boxing.up = function (state, p) {
    const T = state.tp;
    state.tp = null;
    state.guard = 0;
    if (!T || state.pause > 0 || state.kd || state.over) return;
    const dx = p.x - T.x,
      dy = p.y - T.y;
    if (T.j) return;
    if (state.t - T.t > 0.2 && Math.hypot(dx, dy) < 6) return;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      state.dodge = dx > 0 ? 1 : -1;
      state.dT = state.t;
      playEffect('whoosh', { vol: 0.4 });
      return;
    }
    const up = dy < -10,
      side = T.x < 50 ? -1 : 1;
    if (state.punch && state.t - state.punch.t < (state.punch.up ? 0.3 : state.punch.side === side ? 0.16 : 0.06))
      return;
    state.punch = { side, up, t: state.t };
    hit(state, up);
  };
  function hit(state, up, hook) {
    const foe = state.f;
    let dmg,
      txt,
      col = '#FFFFFF';
    if (hook && foe.open <= 0) {
      dmg = foe.st === 'block' ? 5 : foe.st === 'wind' ? 10 : state.rnd() < 0.65 ? 8 : 1;
      txt = dmg > 1 ? 'HOOK!' : 'BLOCKED';
      if (dmg > 1) col = '#FFE9A8';
    } else if (foe.open > 0) {
      dmg = up ? 24 : hook ? 18 : 13;
      txt = up ? 'UPPERCUT!' : hook ? 'HOOK!' : 'COUNTER!';
      col = '#FFD60A';
      hitFeel('heavy');
    } else if (foe.st === 'block') {
      dmg = 1;
      txt = 'BLOCKED';
    } else if (foe.st === 'wind') {
      dmg = up ? 12 : 7;
      txt = 'POW!';
    } else {
      dmg = up ? (state.rnd() < 0.5 ? 10 : 1) : state.rnd() < 0.55 ? 6 : 1;
      txt = dmg > 1 ? 'POW!' : 'BLOCKED';
    }
    foe.hp -= dmg;
    state.score += dmg * 10;
    state.hitF = { t: state.t, dmg };
    if (dmg > 1) {
      state.stopT = state.t + (dmg > 10 ? 0.1 : 0.07);
      state.boom = {
        t: state.t,
        big: dmg > 10,
        x: (state.faceX || 50) + (state.punch ? state.punch.side * 4 : 0),
        y: (state.faceY || state.H * 0.3) + (up ? 6 : 0),
      };
    }
    say(state, txt, col, dmg > 10);
    playEffect(dmg > 5 ? 'thunk' : 'tok', { pitch: dmg > 10 ? 0.7 : 1.2 });
    if (foe.hp <= 0 && !state.kd) {
      foe.downs++;
      foe.hp = 0;
      state.kd = { who: 'f', t: state.t };
      state.score += 300;
      say(state, 'DOWN!', '#FFD60A', true);
      playEffect('clunk');
      hitFeel('win');
    }
  }
  boxing.step = function (state, dt) {
    const foe = state.f;
    if (state.over) return;
    state.guard = state.tp && !state.tp.j && state.t - state.tp.t > 0.15 && state.tp.mv < 6 && !state.kd ? 1 : 0;
    if (state.stopT && state.t < state.stopT) return;
    if (state.slowT > state.t) dt *= 0.35;
    if (state.pause > 0) {
      state.pause -= dt;
      if (state.pause <= 0) {
        state.banner = null;
        if (!state.ko) {
          say(state, 'FIGHT!', '#FFD60A', true);
          playEffect('note', { pitch: 2.2, vol: 0.6 });
          setTimeout(() => {
            playEffect('note', { pitch: 2.2, vol: 0.6 });
          }, 170);
        }
      }
      return;
    }
    if (state.kd) {
      const k = state.kd,
        n = Math.floor((state.t - k.t) / 0.55) + 1;
      k.n = Math.min(10, n);
      if (k.who === 'f') {
        if (foe.downs >= 3) {
          if (state.t - k.t > 3.2) {
            state.score += 1000;
            state.banner = 'K.O.!';
            state.ko = 1;
            state.pause = 99;
            setTimeout(() => {
              state.over = true;
            }, 1800);
          }
          return;
        }
        if (k.n >= 6) {
          state.kd = null;
          foe.hp = 110;
          foe.st = 'idle';
          foe.t = 1.4;
          foe.open = 0;
          say(state, 'HE’S UP!');
        }
        return;
      } else {
        if (state.myDowns >= 3) {
          if (state.t - k.t > 3.2) {
            state.banner = 'K.O.';
            state.pause = 99;
            setTimeout(() => {
              state.over = true;
            }, 1800);
          }
          return;
        }
        if (k.n >= 5) {
          state.kd = null;
          state.hp = 60;
          foe.st = 'idle';
          foe.t = 1.6;
          say(state, 'YOU’RE UP!', '#7FE3FF');
        }
        return;
      }
    }
    state.rt -= dt;
    if (state.rt <= 0) {
      if (state.rd < 3) {
        state.rd++;
        state.rt = roundTime;
        state.banner = 'ROUND ' + state.rd;
        state.pause = 2;
        state.hp = Math.min(100, state.hp + 25);
        foe.st = 'idle';
        foe.t = 2;
        foe.open = 0;
        playEffect('note', { pitch: 1.6 });
        return;
      }
      state.banner = 'TIME! ON POINTS';
      state.pause = 99;
      setTimeout(() => {
        state.over = true;
      }, 2000);
      return;
    }
    foe.t -= dt;
    foe.open = Math.max(0, foe.open - dt);
    if (state.t - state.dT > (foe.st === 'wind' ? 1.4 : 0.7)) state.dodge = 0;
    if (foe.t > 0) return;
    const W = [1.15, 0.95, 0.8][state.rd - 1];
    if (foe.st === 'idle' || foe.st === 'block' || foe.st === 'stun') {
      if (state.rnd() < 0.22 && foe.st !== 'block') {
        foe.st = 'block';
        foe.t = 1.1;
      } else {
        foe.st = 'wind';
        foe.side = state.rnd() < 0.5 ? -1 : 1;
        foe.t = W;
      }
    } else if (foe.st === 'wind') {
      foe.st = 'punch';
      foe.t = 0.2;
      const need = -foe.side,
        ok = state.dodge === need && state.t - state.dT < W + 0.3;
      if (ok) {
        foe.open = 1.3;
        foe.st = 'stun';
        foe.t = 1.3;
        state.slowT = state.t + 0.55;
        say(state, 'DODGED! HIT HIM!', '#7FE3FF', true);
        playEffect('swish', { vol: 0.5 });
      } else if (state.guard) {
        state.hp -= 1;

        state.cheerT = 0;
        say(state, 'BLOCKED!', '#7FE3FF');
        playEffect('tok', { pitch: 0.8, vol: 0.5 });
      } else {
        const d = 5 + state.rd;
        state.hp -= d;
        state.hurt = state.t;
        state.cheerT = state.t;
        say(state, 'OUCH! -' + d, '#FF6B6B');
        playEffect('crunch');
        hitFeel('heavy');
        if (state.hp <= 0) {
          state.hp = 0;
          state.myDowns++;
          state.kd = { who: 'me', t: state.t };
          say(state, 'YOU’RE DOWN!', '#FF6B6B', true);
        }
      }
    } else if (foe.st === 'punch') {
      foe.st = 'idle';
      foe.t = (0.8 + state.rnd() * 0.9) / (1 + (state.rd - 1) * 0.15);
    }
  };
  function star(ctx, x, y, r, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let j = 0; j < 10; j++) {
      const rr = j % 2 ? r * 0.45 : r,
        a = -Math.PI / 2 + (j * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5A3A00';
    ctx.lineWidth = 0.35;
    ctx.stroke();
  }
  function glove(ctx, x, y, r, col, glow, t) {
    if (glow) {
      ctx.fillStyle = 'rgba(255,214,10,.55)';
      ctx.beginPath();
      ctx.arc(x, y, r + 3.5 + Math.sin(t / 60) * 1.2, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath();
    ctx.ellipse(x + 1, y + r * 0.9, r * 0.9, r * 0.3, 0, 0, 7);
    ctx.fill();
    sportsFigures.ball(ctx, x, y, r, col);
    if (col !== '#E23B4A') {
      ctx.fillStyle = '#F4F4F4';
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.78, r * 0.6, r * 0.26, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath();
    ctx.ellipse(x + r * 0.35, y + r * 0.1, r * 0.32, r * 0.55, 0, 0, 7);
    ctx.fill();
  }
  boxing.draw = function (ctx, state, t) {
    const height = state.H,
      foe = state.f;
    sportsFigures.bg(ctx, height, 'bg_boxing', '#2E5BD8');
    const hitR = state.hitF && state.t - state.hitF.t < 0.18,
      shake = hitR ? (Math.random() - 0.5) * (state.hitF.dmg > 10 ? 3.5 : 1.6) : 0,
      dodx = -state.dodge * 10;
    const down = state.kd && state.kd.who === 'f',
      ko = down && foe.downs >= 3,
      fx = 50 + shake + dodx + (state.kd ? 0 : Math.sin(t / 520) * 4);
    /* opponent: a real person standing inside the ring, ropes behind him */
    const feetY = height * 0.71,
      hgt = height * 0.47,
      ms0 = hgt / 312,
      headY = feetY + (112 - 308) * ms0;
    const wind = foe.st === 'wind',
      punch = foe.st === 'punch',
      blk = foe.st === 'block',
      stun = foe.open > 0;
    const handM = side =>
      down
        ? [100 + side * 62, 262]
        : punch && foe.side === side
          ? [100 + side * 20, 150]
          : wind && foe.side === side
            ? [100 + side * 80, 116]
            : blk
              ? [100 + side * 17, 122]
              : stun
                ? [100 + side * 50, 240]
                : [100 + side * 34, 156];
    const mood = down || stun ? 'sad' : wind ? 'angry' : state.cheerT && state.t - state.cheerT < 0.9 ? 'cheer' : null;
    if (OPPONENT_LOOK) {
      ctx.save();
      if (down) ctx.globalAlpha = 0.92;
      Figures.draw(ctx, OPPONENT_LOOK, fx, feetY + (down ? height * 0.05 : 0), hgt, {
        view: 'front',
        mood,
        hands: [handM(-1), handM(1)],
        lean: down ? (ko ? 1.4 : 1.15) : (hitR ? -0.07 : 0) + (stun ? 0.04 : 0),
        shirt: '#E23B4A',
        pants: '#FFD21F',
        socks: '#FFFFFF',
      });
      if (!down) {
        const hx = fx,
          hy = headY + 6 * ms0,
          hr = 64 * ms0;
        ctx.fillStyle = '#B81D2B';
        ctx.beginPath();
        ctx.arc(hx, hy, hr * 1.2, Math.PI * 0.93, Math.PI * 2.07);
        ctx.arc(hx, hy + 12 * ms0, hr * 0.86, Math.PI * 2.02, Math.PI * 0.98, true);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.25)';
        ctx.lineWidth = 2 * ms0;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.4)';
        ctx.lineWidth = 5 * ms0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(hx, hy, hr * 1.08, Math.PI * 1.25, Math.PI * 1.55);
        ctx.stroke();
        ctx.fillStyle = '#B81D2B';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(hx + side * hr * 0.98, hy + 14 * ms0, 13 * ms0, 26 * ms0, 0, 0, 7);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    state.faceX = fx;
    state.faceY = headY;
    /* dizzy stars: when open, low or down */
    if (foe.open > 0 || down || foe.hp < 25) {
      for (let k = 0; k < 4; k++) {
        const a = t / 300 + (k * Math.PI) / 2;
        star(ctx, fx + Math.cos(a) * 14, headY - 58 * ms0 + Math.sin(a) * 3.5, 2.6, '#FFE14A');
      }
    }
    /* his gloves: red, on his own hands; the punch comes at you big */
    if (!down)
      for (const side of [-1, 1]) {
        if (punch && foe.side === side) {
          glove(ctx, 50 + side * 10, height * 0.55, 17, '#E23B4A', false, t);
          continue;
        }
        const [mx, my] = handM(side);
        glove(
          ctx,
          fx + (mx - 100) * ms0,
          feetY + (my - 308) * ms0,
          (blk ? 27 : 23) * ms0,
          '#E23B4A',
          wind && foe.side === side,
          t,
        );
      }
    /* impact burst where your punch lands */
    if (state.boom && state.boom.big && state.t - state.boom.t < 0.3) {
      const k = (state.t - state.boom.t) / 0.3;
      ctx.save();
      ctx.globalAlpha = 0.55 * (1 - k);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineCap = 'round';
      for (let j = 0; j < 18; j++) {
        const an = (j * Math.PI) / 9 + 0.17,
          r0 = 26 + k * 10,
          r1 = r0 + 40;
        ctx.lineWidth = j % 2 ? 0.8 : 1.6;
        ctx.beginPath();
        ctx.moveTo(state.boom.x + Math.cos(an) * r0, state.boom.y + Math.sin(an) * r0);
        ctx.lineTo(state.boom.x + Math.cos(an) * r1, state.boom.y + Math.sin(an) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (state.boom && state.t - state.boom.t < 0.18) {
      const k = (state.t - state.boom.t) / 0.18,
        r = (state.boom.big ? 15 : 10) * (0.7 + k * 0.6);
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.translate(state.boom.x, state.boom.y);
      ctx.fillStyle = '#FFE14A';
      ctx.beginPath();
      for (let j = 0; j < 16; j++) {
        const rr = j % 2 ? r * 0.45 : r,
          an = (j * Math.PI) / 8;
        ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.38, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    /* big DODGE arrow while he winds up */
    if (foe.st === 'wind' && !state.kd) {
      const dir = -foe.side,
        ax = 50 + dir * 28,
        ay = height * 0.62,
        k = 1 + Math.sin(t / 90) * 0.08;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(dir * k, k);
      ctx.fillStyle = '#FFD60A';
      ctx.strokeStyle = '#1E2233';
      ctx.lineWidth = 1.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(2, -4);
      ctx.lineTo(2, -9);
      ctx.lineTo(12, 0);
      ctx.lineTo(2, 9);
      ctx.lineTo(2, 4);
      ctx.lineTo(-10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      sportsFigures.bigText(
        ctx,
        'SWIPE ' + (dir > 0 ? 'RIGHT' : 'LEFT'),
        50 + dir * 22,
        height * 0.7,
        4.2,
        '#FFFFFF',
        '#1E2233',
      );
    }
    /* my gloves: solid, my colour */
    const punchNow = state.punch,
      pa = punchNow ? Math.max(0, 1 - (state.t - punchNow.t) / (punchNow.up ? 0.32 : punchNow.hook ? 0.26 : 0.18)) : 0,
      me_ = gloveColor(me),
      mdx = state.dodge * 12;
    const GL = [-1, 1].map(side => {
      let x = 50 + side * 24 + mdx,
        y = height * 0.88,
        r = 11;
      if (state.guard) {
        x = 50 + side * 9 + mdx;
        y = height * 0.66;
        r = 12.5;
      }
      if (punchNow && punchNow.side === side && pa > 0) {
        const e = Math.sin(pa * Math.PI);
        if (punchNow.hook) {
          const u = 1 - pa;
          x = 50 + side * (26 - 34 * u) + mdx;
          y = height * 0.86 - height * 0.34 * e;
          r = 11 - 2.6 * e;
        } else {
          x = 50 + side * (24 - 14 * e) + mdx;
          y = height * 0.88 - (punchNow.up ? height * 0.42 : height * 0.36) * e;
          r = 11 - 3 * e;
        }
      }
      return [x, y, r];
    });
    {
      const mh = height * 0.7,
        ms = mh / 312,
        mx = 46 + mdx * 1.1,
        my = height * 1.36,
        hit = state.hurt && state.t - state.hurt < 0.3;
      const canvas = ctx.canvas,
        transform = ctx.getTransform();
      let boxerGhost = window.boxerGhost;
      if (!boxerGhost || boxerGhost.width !== canvas.width || boxerGhost.height !== canvas.height) {
        boxerGhost = window.boxerGhost = document.createElement('canvas');
        boxerGhost.width = canvas.width;
        boxerGhost.height = canvas.height;
      }
      const layer = boxerGhost.getContext('2d');
      layer.setTransform(1, 0, 0, 1, 0, 0);
      layer.clearRect(0, 0, boxerGhost.width, boxerGhost.height);
      layer.setTransform(transform);
      Figures.draw(layer, me, mx, my, mh, {
        view: 'back',
        pants: gloveColor(me),
        hands: GL.map(([x, y]) => [100 + (x - mx) / ms, 308 + (y - my) / ms]),
        lean: state.dodge * 0.12 + (hit ? 0.06 : 0),
      });
      layer.setTransform(1, 0, 0, 1, 0, 0);
      layer.globalCompositeOperation = 'source-atop';
      layer.fillStyle = 'rgba(235,245,255,.45)';
      layer.fillRect(0, 0, boxerGhost.width, boxerGhost.height);
      layer.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 0.4;
      ctx.drawImage(boxerGhost, 0, 0);
      ctx.restore();
    }
    GL.forEach(([x, y, r]) => glove(ctx, x, y, r, me_, false, t));
    if (state.hurt && state.t - state.hurt < 0.25) {
      ctx.fillStyle = 'rgba(255,40,40,' + 0.32 * (1 - (state.t - state.hurt) / 0.25) + ')';
      ctx.fillRect(0, 0, 100, height);
    }
    if (state.slowT > state.t) {
      ctx.fillStyle = 'rgba(120,200,255,.12)';
      ctx.fillRect(0, 0, 100, height);
    }
    /* bottom bar: labelled health, round + clock */
    const by = height - 13;
    ctx.fillStyle = 'rgba(20,30,70,.85)';
    ctx.fillRect(0, by, 100, 13);
    ctx.font = golfFont(2.6, 900);
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText('You', 4, by + 4);
    ctx.textAlign = 'right';
    ctx.fillText(OPPONENT_NAME, 96, by + 4);
    const pie = (x, v, col) => {
      const y = by + 6.5,
        r = 4.6;
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath();
      ctx.arc(x, y, r + 0.7, 0, 7);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, v / 100)));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.stroke();
    };
    pie(30, state.hp, gloveColor(me));
    pie(70, (foe.hp * 100) / 140, '#E23B4A');
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < state.rd ? '#FFD60A' : 'rgba(255,255,255,.3)';
      ctx.beginPath();
      ctx.arc(45.5 + i * 4.5, by - 1.2, 1.1, 0, 7);
      ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < foe.downs ? '#FFD60A' : 'rgba(255,255,255,.25)';
      star(ctx, 96 - i * 4.2, by - 2.5, 1.6, i < foe.downs ? '#FFD60A' : 'rgba(255,255,255,.3)');
    }
    ctx.save();
    ctx.translate(50, by + 1);
    ctx.fillStyle = '#22B04A';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      ctx.lineTo(Math.cos(a) * 7, Math.sin(a) * 7);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.font = golfFont(2.2, 900);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText('RD ' + state.rd, 0, -2);
    ctx.font = golfFont(3.2, 900);
    const left = Math.max(0, Math.ceil(state.rt));
    ctx.fillText('0:' + String(left).padStart(2, '0'), 0, 2.2);
    ctx.restore();
    /* count, banner, one word at a time */
    if (state.kd && !state.ko)
      sportsFigures.bigText(ctx, String(state.kd.n || 1), 50, height * 0.42, 22, '#FFFFFF', '#9BB4D6');
    if (state.banner)
      sportsFigures.bigText(
        ctx,
        state.banner,
        50,
        height * 0.4,
        state.banner.length > 8 ? 9 : 13,
        '#FFE14A',
        '#F08A12',
      );
    const word = state.word;
    if (word && state.t - word.t < 0.8 && !state.banner) {
      const a = (state.t - word.t) / 0.8;
      ctx.save();
      ctx.globalAlpha = 1 - Math.max(0, a - 0.6) / 0.4;
      sportsFigures.bigText(
        ctx,
        word.txt,
        50,
        (state.rd === 1 && state.rt > roundTime - 7 ? height * 0.24 : height * 0.13) - a * 2,
        word.big ? 8 : 6,
        word.col,
        '#5A6A8A',
      );
      ctx.restore();
    }
    if (state.guard) {
      ctx.save();
      ctx.font = golfFont(3, 900);
      ctx.textAlign = 'center';
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#1E2233';
      ctx.fillStyle = '#7FE3FF';
      ctx.strokeText('GUARD UP', 50, height * 0.56);
      ctx.fillText('GUARD UP', 50, height * 0.56);
      ctx.restore();
    }
    if (state.rd === 1 && state.rt > roundTime - 7 && !state.kd) {
      const al = Math.min(1, (state.rt - (roundTime - 7)) / 1);
      ctx.save();
      ctx.globalAlpha = al;
      ctx.fillStyle = 'rgba(16,20,48,.82)';
      ctx.beginPath();
      ctx.roundRect(14, height * 0.085, 72, 23, 4);
      ctx.fill();
      ctx.font = golfFont(3.3, 700);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      [
        ['Tap left or right:', 'jab'],
        ['Swipe up:', 'uppercut'],
        ['Swipe up and out:', 'hook'],
        ['Hold:', 'guard'],
        ['Swipe with the arrow:', 'dodge'],
      ].forEach(([k, v], i) => {
        const y = height * 0.085 + 4.2 + i * 3.9;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(k, 18, y);
        ctx.fillStyle = '#FFC1DA';
        ctx.fillText(v, 18 + ctx.measureText(k + ' ').width, y);
      });
      ctx.restore();
    }
  };
})();
