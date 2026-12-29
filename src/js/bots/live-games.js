/* bots, Cornhole, Tanks, and the live games that already had a practice computer (Ping Pong, Air Hockey, Snowball) */
(() => {
  const B = VB.B,
    gauss = () => {
      let u = 0,
        v = 0;
      while (!u) u = Math.random();
      while (!v) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  const lvOf = () => {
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
        const r = bagThrow(p, 0, tcvRng(1 + n * 7919));
        v += r.res === 'hole' ? 3 : r.res === 'board' ? 1 : 0;
      }
      if (v > bv) {
        bv = v;
        bp = p;
      }
    }
    return (CH_BEST = bp);
  };
  B.cornhole = {
    think: 1700,
    noCands: true,
    wait: g => {
      const S = TCV.S;
      return !!(S && S.play);
    },
    pick(g, c, lv) {
      const sd = { easy: [0.11, 0.3], med: [0.055, 0.14], hard: [0.03, 0.07] }[lv] || [0.035, 0.09];
      const pow = Math.max(0.05, Math.min(1, bestBagPower() + gauss() * sd[0])),
        aim = Math.max(-1, Math.min(1, gauss() * sd[1]));
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          const seed = Date.now() % 2147483646,
            r0 = bagThrow(pow, aim, tcvRng(seed)),
            k = Date.now(),
            ph = bagFlight(r0, gg.bags, k),
            r = ph.r;
          const bag = { p: me, k, ...r },
            bags = [...ph.others, bag];
          let patch = { bags, turn: other(me) };
          if (bags.length >= 8) {
            const R = bagRoundScore(bags),
              sc = { ...gg.sc };
            if (R.win) sc[R.win] += R.n;
            const nf = R.win || gg.first;
            patch = { sc, bags: [], rd: gg.rd + 1, turn: nf, first: nf, lastRd: { ...R, bags, k } };
            if (sc.p1 >= 21 || sc.p2 >= 21) {
              patch.status = 'done';
              patch.winner = sc.p1 > sc.p2 ? 'p1' : sc.p2 > sc.p1 ? 'p2' : 'tie';
            }
          }
          await upd(gg, patch);
        },
      };
    },
  };

  /* Tanks: tries angles and powers with the real shell flight (wind included), picks the one that lands nearest your tank,
   then adds aim wobble that shrinks each shot as it "finds the range" (Hard tightens fastest) */
  const tkPlan = (g, lv, memo) => {
    const o = other(me),
      M = tankMap(g),
      tx = M.X[o],
      face = tx > M.X[me];
    let best = null,
      bv = 1e9;
    // flat shots first on both sides: the first hit found is kept, and a steep one easily comes back down on the shooter
    for (let up = 8; up <= 88; up += 2)
      for (let p = 6; p <= 100; p += 3) {
        const a = face ? up : 180 - up;
        let r;
        try {
          r = tankFire(g, me, a, p);
        } catch (_) {
          continue;
        }
        if (r.dmg[me]) continue;
        const im = r.imps[0];
        const v = r.dmg[o] ? -1 : im ? Math.abs(im[0] - tx) + Math.max(0, im[1] - M.ground(tx)) * 0.5 : 1e3;
        if (v < bv) {
          bv = v;
          best = { a, p };
        }
      }
    if (!best) best = { a: face ? 45 : 135, p: 55 };
    const n = (memo.n = (memo.n || 0) + 1),
      k = { easy: [10, 13, 0.17], med: [7, 10, 0.25], hard: [4, 6, 0.4] }[lv] || [7, 10, 0.25],
      sh = Math.max(0.15, 1 - k[2] * (n - 1));
    const wobbled = () => ({
      a: Math.round(Math.max(0, Math.min(180, best.a + gauss() * k[0] * sh))),
      p: Math.round(Math.max(0, Math.min(100, best.p + gauss() * k[1] * sh))),
    });
    let shot = wobbled();
    for (let again = 0; again < 6 && tankFire(g, me, shot.a, shot.p).dmg[me]; again++) shot = wobbled(); // it may miss, but not hit itself
    return shot;
  };
  B.tanks = {
    think: 1800,
    noCands: true,
    wait: g => {
      const S = TCV.S;
      return !!(S && (S.play || S.firing));
    },
    pick(g, c, lv, memo) {
      const s = tkPlan(g, lv, memo);
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          const { patch } = tankApply(gg, me, s.a, s.p);
          await upd(gg, patch);
        },
      };
    },
  };

  /* live games: in a bot game the game's own computer player takes the other paddle / mallet / kids. Level sets its speed. */
  B.tanks.plan = tkPlan;
  B.tanks.fire = tankFire;
  B.pong = { noCands: true, pick: () => null };
  B.hockey = { noCands: true, pick: () => null };
  B.bb = { lv: false, noCands: true, pick: () => null };
  around(pongBot, (next, dt) => {
    const L = lvOf(),
      S = PONG_S,
      b = S.ball;
    if (L === 'med') return next(dt);
    const sp = L === 'easy' ? 2.5 : 7.5,
      no = L === 'easy' ? 16 : 2.5;
    if (!S.bj || performance.now() - S.bjt > 400) {
      S.bj = (Math.random() - 0.5) * no;
      S.bjt = performance.now();
    }
    const goal = b ? b.x + S.bj : 50;
    S.otx += (goal - S.otx) * Math.min(1, dt * sp);
    S.otx = Math.max(PP.PW / 2, Math.min(PP.W - PP.PW / 2, S.otx));
  });
  around(ahBot, (next, dt) => {
    const L = lvOf();
    return next(dt * (L === 'easy' ? 0.62 : L === 'hard' ? 1.3 : 1));
  });
})();
