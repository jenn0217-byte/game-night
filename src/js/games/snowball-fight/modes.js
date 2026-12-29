/* modes */
function snowballMenu(game) {
  const state = SnowballState;
  if (!state) return;
  if (state.unsub) {
    attempt(() => state.unsub());
    state.unsub = null;
  }
  if (state.myDoc) {
    attempt(() => state.myDoc.set({ gone: 1, lost: state.myLost, at: now() }));
    state.myDoc = null;
  }
  state.mode = 'menu';
  state.phase = 'menu';
  state.balls = [];
  state.fx = [];
  state.mine = SNOWBALL_START.map(([x, y]) => snowballKid(x, y, true));
  state.them = SNOWBALL_START.map(([x, y]) => snowballKid(SNOWBALL_FIELD.W - x, SNOWBALL_FIELD.H - y, false));
  state.ui = null;
  drawSnowballUi();
}
function snowballSolo(game) {
  const state = SnowballState;
  if (!state) return;
  state.mode = 'solo';
  state.score = 0;
  state.power = null;
  snowballLevel(1);
}
function snowballLevel(n) {
  const state = SnowballState;
  state.level = n;
  state.gifts = [];
  state.giftT = 0;
  state.balls = [];
  state.fx = [];
  state.marks = [];
  state.mine = SNOWBALL_START.map(([x, y]) => snowballKid(x, y, true));
  state.sel = 0;
  const cnt = Math.min(12, 2 + n),
    them = [];
  let tries = 0;
  while (them.length < cnt && tries++ < 800) {
    const x = 6 + Math.random() * 82,
      y = 12 + Math.random() * 50;
    if (
      x / SNOWBALL_FIELD.W + y / SNOWBALL_FIELD.H <= 0.86 &&
      !snowballInFort(x, y, 4.5) &&
      them.every(K => Math.hypot(K.x - x, K.y - y) > 7.5)
    )
      them.push(snowballKid(x, y, false));
  }
  if (n >= 3 && them.length) {
    them[0].big = 1;
    them[0].mh = 5;
  }
  them.forEach((K, i) => {
    K.tx = K.x;
    K.ty = K.y;
    K.x = -4 - (i % 3) * 3.5 - Math.floor(i / 3) * 2;
    K.y = 24 + i * 3.1;
    K.moving = true;
    K.fx = 1;
    K.cd = 2.4 + i * 0.45;
    K.mv = 5 + Math.random() * 3;
  });
  state.them = them;
  state.phase = 'level';
  state.greetAt = n === 1 ? performance.now() : 0;
  state.goAt = performance.now() + (n === 1 ? 3400 : 1900);
  state.ui = null;
  drawSnowballUi();
  playSnowballSound('lvl');
}
function snowballLive(game) {
  const state = SnowballState;
  if (!state || !store.db || practice) return snowballSolo(game);
  state.mode = 'live';
  state.myLost = (LiveScore.read(game.id) || { taken: 0 }).taken;
  state.oppLost = 0;
  state.opp = { here: false, t: 0, ready: false, seen: {}, lost: 0 };
  state.th = [];
  snowballRound();
  state.phase = 'lobby';
  state.myDoc = LiveLink.doc(store.db.doc(snowballLivePath(game.id, me)));
  attempt(
    () =>
      (state.unsub = store.db.doc(snowballLivePath(game.id, other(me))).onSnapshot(
        s => {
          const d = s.exists ? s.data() : null;
          if (d && SnowballState === state) snowballOnOpponent(d);
        },
        () => {},
      )),
  );
  snowballSend(true);
  if (game.status === 'active' && !(game.bb && game.bb.in && game.bb.in[me])) upd(game, { bb: { in: { [me]: 1 } } });
  state.ui = null;
  drawSnowballUi();
}
function snowballRound() {
  const state = SnowballState;
  state.gifts = [];
  state.power = null;
  state.giftT = 0;
  state.balls = [];
  state.fx = [];
  state.marks = [];
  state.mine = SNOWBALL_START.map(([x, y]) => snowballKid(x, y, true));
  state.them = SNOWBALL_START.map(([x, y]) => snowballKid(SNOWBALL_FIELD.W - x, SNOWBALL_FIELD.H - y, false));
  state.sel = 0;
  state.phase = 'count';
  state.goAt = performance.now() + 3000;
  state.ui = null;
  drawSnowballUi();
  state.dirty = true;
}
/* live: each phone owns its own three kids; the other phone's throws fly here and this phone decides if its kids are hit */
function snowballSend(force) {
  const state = SnowballState;
  if (!state || !state.myDoc) return;
  const time = performance.now();
  if (!force && time - state.lastSend < (state.dirty ? 95 : 450)) return;
  state.lastSend = time;
  state.dirty = false;
  state.myDoc
    .set({
      k: state.mine.map(K => [
        +K.x.toFixed(2),
        +K.y.toFixed(2),
        K.hits,
        K.down,
        K.chg ? 2 : time - K.throwT < 260 ? 3 : K.moving ? 1 : 0,
        +K.charge.toFixed(2),
        K.fx,
      ]),
      th: state.th.slice(-8),
      gf: (state.gifts || []).map(gift => [+gift.x.toFixed(1), +gift.y.toFixed(1), gift.k]),
      lost: state.myLost,
      ready: 1,
      ph: state.phase,
      at: now(),
    })
    .catch(() => {});
}
function snowballOnOpponent(packet) {
  const state = SnowballState,
    rival = state.opp,
    now = performance.now();
  if (packet.gone) {
    rival.here = false;
    return;
  }
  rival.here = true;
  rival.t = now;
  rival.ready = !!packet.ready;
  rival.ph = packet.ph;
  // they came back in the middle of a round: it starts again for both
  if (packet.ph === 'lobby' && state.phase === 'play') snowballRound();
  state.oppGifts = (packet.gf || []).map(([x, y, k]) => ({ x: SNOWBALL_FIELD.W - x, y: SNOWBALL_FIELD.H - y, k }));
  (packet.k || []).forEach((a, i) => {
    const K = state.them[i];
    if (!K) return;
    K.tx = SNOWBALL_FIELD.W - a[0];
    K.ty = SNOWBALL_FIELD.H - a[1];
    if (!K.seen) {
      K.x = K.tx;
      K.y = K.ty;
      K.seen = 1;
    }
    if (a[2] > K.hits) {
      K.hitT = now;
      K.stun = SNOWBALL_FIELD.STUN;
    }
    K.hits = a[2];
    if (a[3] && !K.down) {
      K.down = 1;
      K.downT = now;
      playSnowballSound('down');
    }
    if (!a[3]) K.down = 0;
    K.chg = a[4] === 2;
    K.charge = a[5] || 0;
    if (a[4] === 3 && now - K.throwT > 400) K.throwT = now;
    K.moving = a[4] === 1;
    K.fx = -a[6];
  });
  (packet.th || []).forEach(b => {
    if (rival.seen[b.i]) return;
    rival.seen[b.i] = 1;
    if (state.phase !== 'play') return;
    state.balls.push({
      x0: SNOWBALL_FIELD.W - b.x0,
      y0: SNOWBALL_FIELD.H - b.y0,
      tx: SNOWBALL_FIELD.W - b.tx,
      ty: SNOWBALL_FIELD.H - b.ty,
      dur: b.dur,
      pk: b.pk,
      t: 0,
      by: 'opp',
      big: b.g ? 1 : 0,
    });
    playSnowballSound('throw');
  });
  if ((packet.lost || 0) > state.oppLost) {
    state.oppLost = packet.lost;
    if (state.phase === 'play' || state.phase === 'count') snowballRoundEnd(true);
  }
}
function snowballRoundEnd(iWon) {
  const state = SnowballState;
  state.phase = 'rend';
  state.rendAt = performance.now() + 2800;
  state.rendWin = iWon;
  state.ui = null;
  drawSnowballUi();
  if (iWon) {
    hitFeel('light');
  }
}
/* the game clock */
function snowballStep(dt, THREE) {
  const state = SnowballState,
    game = cur();
  if (!state || !game || game.type !== 'bb') return;
  if (state.mode === 'live' && game.status === 'done' && state.phase !== 'over') {
    state.phase = 'over';
    state.ui = null;
    drawSnowballUi();
  }
  if (state.phase === 'lobby') {
    const rival = state.opp;
    if (rival.here && rival.ready && THREE - rival.t < 6000 && rival.ph !== 'over') {
      state.phase = 'count';
      state.goAt = THREE + 3000;
      state.ui = null;
      drawSnowballUi();
    }
  }
  if ((state.phase === 'level' || state.phase === 'count') && THREE >= state.goAt) {
    state.phase = 'play';
    state.ui = null;
    drawSnowballUi();
  }
  if (state.phase === 'rend' && THREE >= state.rendAt) {
    if (state.myLost >= SNOWBALL_FIELD.WIN || state.oppLost >= SNOWBALL_FIELD.WIN) {
      state.phase = 'over';
      state.ui = null;
      drawSnowballUi();
      if (!state.reported) {
        state.reported = 1;
        const sc = { [me]: state.oppLost, [other(me)]: state.myLost };
        if (state.myLost >= SNOWBALL_FIELD.WIN && state.oppLost >= SNOWBALL_FIELD.WIN) {
          if (me === 'p1') upd(game, { status: 'done', winner: 'tie', bb: { score: sc } });
        } else if (state.myLost >= SNOWBALL_FIELD.WIN)
          upd(game, { status: 'done', winner: other(me), bb: { score: sc } });
        else LiveScore.settle(state, game, { status: 'done', winner: me, bb: { score: sc } });
      }
    } else snowballRound();
  }
  if (state.phase === 'won' && THREE >= state.nextAt) snowballLevel(state.level + 1);
  const play = state.phase === 'play';
  /* wind-up from a held press */
  if (state.press && !state.press.chg && THREE - state.press.t > SNOWBALL_FIELD.HOLD && play) {
    const k = state.mine[state.sel];
    if (!k || k.down || k.stun > 0 || k.cool > 0) {
      const r = state.mine
        .map((K, i) => [K, i])
        .filter(([K]) => !K.down && K.stun <= 0 && K.cool <= 0)
        .sort(
          (a, b) =>
            Math.hypot(a[0].x - state.press.x, a[0].y - state.press.y) -
            Math.hypot(b[0].x - state.press.x, b[0].y - state.press.y),
        )[0];
      if (r) state.sel = r[1];
    }
  }
  const press = state.press,
    selected = state.mine[state.sel];
  if (
    press &&
    !press.chg &&
    THREE - press.t > SNOWBALL_FIELD.HOLD &&
    selected &&
    !selected.down &&
    selected.stun <= 0 &&
    selected.cool <= 0 &&
    play
  ) {
    press.chg = true;
    selected.chg = true;
    selected.charge = 0;
    selected.moving = false;
    selected.tx = selected.x;
    selected.ty = selected.y;
    state.dirty = true;
  }
  if (selected && selected.down) {
    const nx = state.mine.findIndex(K => !K.down);
    if (nx >= 0) state.sel = nx;
  }
  const ownAll = state.mode === 'live' ? state.mine : [...state.mine, ...state.them];
  for (const kid of [...state.mine, ...state.them]) {
    kid.stun = Math.max(0, kid.stun - dt);
    kid.cool = Math.max(0, kid.cool - dt);
    if (kid.chg && ownAll.includes(kid)) {
      const press = state.press;
      if (kid.mine && kid === state.mine[state.sel] && press && press.chg) {
        const tg = Math.max(
          0,
          Math.min(
            1,
            (Math.hypot(press.x - kid.x, press.y - kid.y) - SNOWBALL_FIELD.RMIN) /
              (SNOWBALL_FIELD.RMAX - SNOWBALL_FIELD.RMIN),
          ),
        );
        kid.charge += (tg - kid.charge) * Math.min(1, dt * 14);
      } else kid.charge = Math.min(1, kid.charge + dt / SNOWBALL_FIELD.CHG);
    }
    if (kid.down) continue;
    if (!ownAll.includes(kid)) {
      // the other phone's kids glide toward where they were last heard
      const dx = kid.tx - kid.x,
        dy = kid.ty - kid.y,
        distance = Math.hypot(dx, dy);
      if (distance > 0.05) {
        kid.x += dx * Math.min(1, dt * 10);
        kid.y += dy * Math.min(1, dt * 10);
        kid.walk += dt;
        if (Math.abs(dx) > 0.2) kid.fx = dx < 0 ? -1 : 1;
      }
      continue;
    }
    if (kid.moving && kid.stun <= 0 && !kid.chg) {
      const dx = kid.tx - kid.x,
        dy = kid.ty - kid.y,
        distance = Math.hypot(dx, dy);
      if (distance < 0.4) {
        kid.moving = false;
        state.dirty = true;
      } else {
        const st = Math.min(distance, SNOWBALL_FIELD.SPD * (kid.big ? 0.7 : 1) * dt),
          nx = kid.x + (dx / distance) * st,
          ny = kid.y + (dy / distance) * st;
        if (snowballInFort(nx, ny, 2.4)) {
          if (!snowballInFort(nx, kid.y, 2.4)) kid.x = nx;
          else if (!snowballInFort(kid.x, ny, 2.4)) kid.y = ny;
          else kid.moving = false;
        } else {
          kid.x = nx;
          kid.y = ny;
        }
        kid.walk += dt;
        kid.fx = dx < 0 ? -1 : 1;
        if (kid.mine) state.dirty = true;
      }
    }
  }
  if (state.mode === 'solo' && play) snowballComputer(dt, THREE);
  /* snowballs: a lob from the hand to where the power sends it; low enough to hit a kid or a fort on the way */
  for (const ball of state.balls) {
    if (ball.dead) continue;
    ball.t += dt;
    const flight = Math.min(1, ball.t / ball.dur),
      x = ball.x0 + (ball.tx - ball.x0) * flight,
      y = ball.y0 + (ball.ty - ball.y0) * flight,
      z = 7.5 * (1 - flight) + ball.pk * 4 * flight * (1 - flight);
    ball.x = x;
    ball.y = y;
    ball.z = z;
    if (!ball.big && flight > 0.12 && z < 4.6 && snowballInFort(x, y, 3.4)) {
      ball.dead = 1;
      state.fx.push({ x, y: y - z, t: THREE, k: 'puff' });
      playSnowballSound('land');
      continue;
    }
    const tgt = ball.by === 'me' ? state.them : state.mine,
      fromPlayer = ball.by !== 'ai',
      R0 = ball.big ? (fromPlayer ? 5.8 : 4.2) : fromPlayer ? 4.5 : 2.9,
      Y0 = fromPlayer ? 3.8 : 2.2,
      Y1 = fromPlayer ? 3 : 1.8,
      Z0 = fromPlayer ? 2 : 0.4;
    for (const K of tgt) {
      if (K.down) continue;
      const ks = K.big ? 1.35 : 1;
      if (Math.abs(x - K.x) < R0 * ks && y - K.y > -Y0 * ks && y - K.y < Y1 * ks && z < SNOWBALL_FIELD.KH * ks + Z0) {
        ball.dead = 1;
        state.fx.push({ x, y: y - z, t: THREE, k: ball.big ? 'boom' : 'bonk' });
        snowballHit(K, ball, THREE, ball.big ? 2 : 1);
        if (ball.big) snowballSplash(ball, x, y, THREE, K);
        break;
      }
    }
    if (!ball.dead && flight >= 1) {
      ball.dead = 1;
      state.fx.push({ x, y, t: THREE, k: ball.big ? 'boom' : 'land' });
      playSnowballSound(ball.big ? 'hit' : 'land');
      if (ball.big) snowballSplash(ball, x, y, THREE, null);
    }
  }
  /* gifts: every so often a present drops on your side; walk a kid to it */
  if (play && state.mode !== 'menu') {
    if (!state.giftT) state.giftT = THREE + 8000;
    state.gifts = state.gifts || [];
    state.gifts = state.gifts.filter(gift => THREE - gift.t < 15000);
    if (THREE > state.giftT) {
      state.giftT = THREE + 12000 + Math.random() * 8000;
      if (!state.gifts.length)
        for (let i = 0; i < 40; i++) {
          const x = 96 + Math.random() * 58,
            y = 46 + Math.random() * 40;
          if (
            snowballMine(x, y) &&
            !snowballInFort(x, y, 5) &&
            state.mine.every(K => Math.hypot(K.x - x, K.y - y) > 6)
          ) {
            state.gifts.push({ x, y, k: ['big', 'triple', 'cocoa'][Math.floor(Math.random() * 3)], t: THREE });
            playSnowballSound('lvl');
            state.dirty = true;
            break;
          }
        }
    }
    for (const gift of state.gifts) {
      const K = state.mine.find(K => !K.down && Math.hypot(K.x - gift.x, (K.y - gift.y) * 1.2) < 3.4);
      if (!K) continue;
      gift.got = 1;
      state.dirty = true;
      playSnowballSound('gift');
      if (gift.k === 'cocoa') {
        state.mine.forEach(k => {
          if (!k.down) k.hits = Math.max(0, k.hits - 1);
        });
        const d = state.mine.find(k => k.down);
        if (d) {
          d.down = 0;
          d.hits = (d.mh || SNOWBALL_FIELD.HITS) - 1;
          d.hitT = -9e9;
          d.stun = 0;
        }
      } else state.power = gift.k;
      (state.pops || (state.pops = [])).push({
        x: gift.x,
        y: gift.y - 6,
        t: THREE,
        w: { big: 'Giant snowball!', triple: 'Triple throw!', cocoa: 'Hot cocoa!' }[gift.k],
        big: 1,
      });
    }
    state.gifts = state.gifts.filter(gift => !gift.got);
  }
  state.prints = state.prints || [];
  for (const kid of [...state.mine, ...state.them]) {
    if (kid.down || !kid.moving) continue;
    if (!kid.pt || THREE - kid.pt > 230) {
      kid.pt = THREE;
      kid.ps = -(kid.ps || 1);
      state.prints.push({ x: kid.x, y: kid.y + 0.2, s: kid.ps, t: THREE });
    }
  }
  if (state.prints.length > 260) state.prints.splice(0, state.prints.length - 260);
  state.prints = state.prints.filter(q => THREE - q.t < 9000);
  state.balls = state.balls.filter(ball => !ball.dead);
  state.fx = state.fx.filter(f => THREE - f.t < 800);
  state.pops = (state.pops || []).filter(pop => THREE - pop.t < 1200);
  state.marks = state.marks.filter(mark => THREE - mark.t < 700);
  /* round / level outcomes */
  if (play) {
    const mineOut = state.mine.every(K => K.down),
      themOut = state.them.length && state.them.every(K => K.down);
    if (state.mode === 'solo') {
      if (mineOut) {
        state.phase = 'over';

        snowballBest.set(state.level);
        state.prevBestScore = +(Saved.get('gn-snow-bestscore') || 0);
        if ((state.score || 0) > state.prevBestScore) Saved.set('gn-snow-bestscore', String(state.score || 0));
        state.ui = null;
        drawSnowballUi();
      } else if (themOut) {
        state.phase = 'won';
        state.nextAt = THREE + 1600;
        snowballBest.set(state.level + 1);
      }
    } else if (state.mode === 'live' && mineOut) {
      state.myLost++;
      LiveScore.keep(game.id, { taken: state.myLost });
      state.dirty = true;
      snowballSend(true);
      snowballRoundEnd(false);
    }
  }
  if (state.mode === 'live') {
    snowballSend(false);
    if (state.phase === 'play' && THREE - state.opp.t > 4500) {
      if (!state.lostConn) {
        state.lostConn = 1;
      }
    } else state.lostConn = 0;
  }
}
/* the computer's kids: wander their side, wind up, throw at one of yours with an error that shrinks each level */
function snowballComputer(dt, THREE) {
  const state = SnowballState,
    level = state.level,
    live = state.mine.filter(K => !K.down);
  if (!live.length) return;
  const err = Math.max(0.045, 0.17 - 0.012 * level),
    pace = Math.max(0.42, 1 - 0.06 * (level - 1));
  for (const enemy of state.them) {
    if (enemy.down || enemy.stun > 0) continue;
    enemy.cd -= dt;
    enemy.mv -= dt;
    if (enemy.chg) {
      if (enemy.charge >= enemy.want)
        (snowballThrow(enemy, enemy.ax, enemy.ay, enemy.charge, 'ai'), (enemy.cd = (1.3 + Math.random() * 1.7) * pace));
      continue;
    }
    if (enemy.cd <= 0 && !enemy.moving) {
      const tK = live[Math.floor(Math.random() * live.length)],
        distance = Math.hypot(tK.x - enemy.x, tK.y - enemy.y);
      if (distance > SNOWBALL_FIELD.RMAX - 4) {
        const [tx, ty] = snowballClamp(enemy.x + (tK.x - enemy.x) * 0.35, enemy.y + (tK.y - enemy.y) * 0.35, false);
        enemy.tx = tx;
        enemy.ty = ty;
        enemy.moving = true;
        enemy.cd = 0.6;
        continue;
      }
      const lead = tK.moving ? 0.6 : 0,
        px = tK.x + (tK.tx - tK.x) * lead * 0.3,
        py = tK.y + (tK.ty - tK.y) * lead * 0.3,
        ang = Math.atan2(py - enemy.y, px - enemy.x) + (Math.random() - 0.5) * err * 0.9;
      enemy.want = Math.max(
        0.02,
        Math.min(
          1,
          (distance - SNOWBALL_FIELD.RMIN) / (SNOWBALL_FIELD.RMAX - SNOWBALL_FIELD.RMIN) +
            (Math.random() - 0.5) * 2 * err,
        ),
      );
      enemy.ax = enemy.x + Math.cos(ang) * 10;
      enemy.ay = enemy.y + Math.sin(ang) * 10;
      enemy.chg = true;
      enemy.charge = 0;
      enemy.fx = px < enemy.x ? -1 : 1;
      continue;
    }
    if (enemy.mv <= 0 && !enemy.moving) {
      for (let i = 0; i < 12; i++) {
        const x = 6 + Math.random() * 82,
          y = 12 + Math.random() * 50;
        if (
          x / SNOWBALL_FIELD.W + y / SNOWBALL_FIELD.H <= 0.86 &&
          !snowballInFort(x, y, 4) &&
          Math.hypot(x - enemy.x, y - enemy.y) < 40
        ) {
          enemy.tx = x;
          enemy.ty = y;
          enemy.moving = true;
          break;
        }
      }
      enemy.mv = 3 + Math.random() * 4;
    }
  }
}
