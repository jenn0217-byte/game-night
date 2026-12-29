/* bots, Cornhole, Tanks, and the live games that already had a practice computer (Ping Pong, Air Hockey, Snowball) */
(() => {
  const bots = botEngine.B,
    gauss = () => {
      let u = 0,
        v = 0;
      while (!u) u = Math.random();
      while (!v) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  const levelOfGame = () => {
    try {
      const g = cur();
      return (g && g.bot && g.bot.lvl) || 'med';
    } catch (_) {
      return 'med';
    }
  };

  /*
   * Cornhole: finds the toss that lands on the board and slides in (same throw maths as yours), then
   * misses by a level-sized wobble
   */
  let CH_BEST = null;
  const bestBagPower = () => {
    if (CH_BEST) return CH_BEST;
    let bp = 0.6,
      bv = -1;
    for (let p = 0.3; p <= 1; p += 0.01) {
      let v = 0;
      for (let n = 0; n < 40; n++) {
        const r = bagThrow(p, 0, seededRandom(1 + n * 7919));
        v += r.res === 'hole' ? 3 : r.res === 'board' ? 1 : 0;
      }
      if (v > bv) {
        bv = v;
        bp = p;
      }
    }
    return (CH_BEST = bp);
  };
  bots.cornhole = {
    think: 1700,
    noCands: true,
    wait: game => {
      const state = turnCanvas.S;
      return !!(state && state.play);
    },
    pick(game, choices, level) {
      const sd = { easy: [0.11, 0.3], med: [0.055, 0.14], hard: [0.03, 0.07] }[level] || [0.035, 0.09];
      const pow = Math.max(0.05, Math.min(1, bestBagPower() + gauss() * sd[0])),
        aim = Math.max(-1, Math.min(1, gauss() * sd[1]));
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          const seed = Date.now() % 2147483646,
            r0 = bagThrow(pow, aim, seededRandom(seed)),
            time = Date.now(),
            ph = bagFlight(r0, game.bags, time),
            r = ph.r;
          const bag = { p: me, k: time, ...r },
            bags = [...ph.others, bag];
          let patch = { bags, turn: other(me) };
          if (bags.length >= 8) {
            const R = bagRoundScore(bags),
              sc = { ...game.sc };
            if (R.win) sc[R.win] += R.n;
            const win = R.win || game.first;
            patch = { sc, bags: [], rd: game.rd + 1, turn: win, first: win, lastRd: { ...R, bags, k: time } };
            if (sc.p1 >= 21 || sc.p2 >= 21) {
              patch.status = 'done';
              patch.winner = sc.p1 > sc.p2 ? 'p1' : sc.p2 > sc.p1 ? 'p2' : 'tie';
            }
          }
          await upd(game, patch);
        },
      };
    },
  };

  /* Tanks: tries angles and powers with the real shell flight (wind included), picks the one that lands nearest your tank,
   then adds aim wobble that shrinks each shot as it "finds the range" (Hard tightens fastest) */
  const tankPlan = (game, level, memo) => {
    const opponent = other(me),
      M = tankMap(game),
      tx = M.X[opponent],
      face = tx > M.X[me];
    let best = null,
      bestScore = 1e9;
    // flat shots first on both sides: the first hit found is kept, and a steep one easily comes back down on the shooter
    for (let up = 8; up <= 88; up += 2)
      for (let p = 6; p <= 100; p += 3) {
        const a = face ? up : 180 - up;
        let r;
        try {
          r = tankFire(game, me, a, p);
        } catch (_) {
          continue;
        }
        if (r.dmg[me]) continue;
        const impact = r.imps[0];
        const v = r.dmg[opponent]
          ? -1
          : impact
            ? Math.abs(impact[0] - tx) + Math.max(0, impact[1] - M.ground(tx)) * 0.5
            : 1e3;
        if (v < bestScore) {
          bestScore = v;
          best = { a, p };
        }
      }
    if (!best) best = { a: face ? 45 : 135, p: 55 };
    const n = (memo.n = (memo.n || 0) + 1),
      k = { easy: [10, 13, 0.17], med: [7, 10, 0.25], hard: [4, 6, 0.4] }[level] || [7, 10, 0.25],
      sh = Math.max(0.15, 1 - k[2] * (n - 1));
    const wobbled = () => ({
      a: Math.round(Math.max(0, Math.min(180, best.a + gauss() * k[0] * sh))),
      p: Math.round(Math.max(0, Math.min(100, best.p + gauss() * k[1] * sh))),
    });
    let shot = wobbled();
    for (let again = 0; again < 6 && tankFire(game, me, shot.a, shot.p).dmg[me]; again++) shot = wobbled(); // it may miss, but not hit itself
    return shot;
  };
  bots.tanks = {
    think: 1800,
    noCands: true,
    wait: game => {
      const state = turnCanvas.S;
      return !!(state && (state.play || state.firing));
    },
    pick(game, choices, level, memo) {
      const s = tankPlan(game, level, memo);
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          const { patch } = tankApply(game, me, s.a, s.p);
          await upd(game, patch);
        },
      };
    },
  };

  /* live games: in a bot game the game's own computer player takes the other paddle / mallet / kids. Level sets its speed. */
  bots.tanks.plan = tankPlan;
  bots.tanks.fire = tankFire;
  bots.pong = { noCands: true, pick: () => null };
  bots.hockey = { noCands: true, pick: () => null };
  bots.bb = { lv: false, noCands: true, pick: () => null };
  around(pongBot, (next, dt) => {
    const L = levelOfGame(),
      state = pingPongState,
      ball = state.ball;
    if (L === 'med') return next(dt);
    const sp = L === 'easy' ? 2.5 : 7.5,
      no = L === 'easy' ? 16 : 2.5;
    if (!state.bj || performance.now() - state.bjt > 400) {
      state.bj = (Math.random() - 0.5) * no;
      state.bjt = performance.now();
    }
    const goal = ball ? ball.x + state.bj : 50;
    state.otx += (goal - state.otx) * Math.min(1, dt * sp);
    state.otx = Math.max(PING_PONG.PW / 2, Math.min(PING_PONG.W - PING_PONG.PW / 2, state.otx));
  });
  around(ahBot, (next, dt) => {
    const L = levelOfGame();
    return next(dt * (L === 'easy' ? 0.62 : L === 'hard' ? 1.3 : 1));
  });
})();
