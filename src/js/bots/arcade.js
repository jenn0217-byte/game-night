/* bots, Simon Says, Knockout, Paintball (the bot never peeks at your secret plan) */
(() => {
  const bots = botEngine.B,
    pk = botEngine.pickR;

  /* Simon Says: repeats the pattern with a chance to slip on every step (never while it is shorter than four), then adds a colour */
  bots.simon = {
    think: 1400,
    noCands: true,
    pick(game, choices, level) {
      const miss = game.seq.length < 4 ? 0 : { easy: 0.1, med: 0.045, hard: 0.02 }[level] || 0.045;
      let at = -1;
      for (let i = 0; i < game.seq.length; i++)
        if (Math.random() < miss) {
          at = i;
          break;
        }
      return {
        fn: async round => {
          if (at >= 0) {
            await store.update(round.id, { status: 'done', winner: other(me), slip: { by: me, at } });
            return;
          }
          const k = Math.floor(Math.random() * 4);
          attempt(() => G.simon.flash(k, 260));
          await store.update(round.id, {
            seq: [...round.seq, k],
            turn: other(me),
            best: Math.max(round.best || 0, round.seq.length + 1),
          });
        },
      };
    },
  };

  /*
   * Knockout: tries shots in a quick simulation (your pucks standing still) and keeps the one that
   * knocks the most of yours off
   */
  const koAim = (game, level) => {
    const mine = game.pk[me] || [],
      opp = other(me),
      tries = level === 'hard' ? 60 : level === 'med' ? 22 : 5,
      V = KO.VMAX;
    let best = null,
      bestScore = -1e9;
    const rand = () =>
      mine.map(q => {
        if (!q) return [0, 0];
        const tg = pk((game.pk[opp] || []).filter(Boolean)) || [50, 50],
          dx = tg[0] - q[0],
          dy = tg[1] - q[1],
          j = level === 'easy' ? 0.9 : level === 'med' ? 0.35 : 0.15,
          angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * j * 2,
          sp = V * (0.55 + Math.random() * 0.45);
        return [Math.round(Math.cos(angle) * sp * 100) / 100, Math.round(Math.sin(angle) * sp * 100) / 100];
      });
    for (let n = 0; n < tries; n++) {
      const A = rand();
      let r;
      try {
        r = koSim(game.pk, me === 'p1' ? A : null, me === 'p2' ? A : null, game.R);
      } catch (_) {
        continue;
      }
      const left = p => (r.out[p] || []).filter(Boolean).length;
      const v = left(me) * 1.15 - left(opp) + Math.random() * 0.01;
      if (v > bestScore) {
        bestScore = v;
        best = A;
      }
    }
    return best || rand();
  };
  bots.knock = {
    think: 1600,
    noCands: true,
    also: game => game.status === 'active' && !game['a' + me],
    pick(game, choices, level) {
      const arr = koAim(game, level);
      return {
        fn: async game => {
          if (game['a' + me] || game.status !== 'active') return;
          const ng = { ...game, ['a' + me]: arr },
            p = koResolve(ng);
          await store.update(game.id, p ? { ...p, ['a' + me]: null } : { ['a' + me]: arr });
        },
      };
    },
  };

  /*
   * Paintball: the computer guesses your plan the way a person would (every square you can reach, every
   * shot, the ones that cover most of its own squares more likely), then weighs each plan of its own:
   * good when it hits you and you miss, bad when only you hit, and little won when both hit. It picks
   * among the best ones by chance; the easier the level, the more often a weaker one.
   */
  const PAINT_LEVEL = {
    // luck: how often a weaker plan; both, onlyMe: what it costs when both are hit, or only the computer
    easy: { luck: 0.18, both: 0, onlyMe: 0.2 },
    med: { luck: 0.11, both: 0.2, onlyMe: 0.3 },
    hard: { luck: 0.08, both: 0.25, onlyMe: 0.7 },
  };
  const weigh = (plans, value, luck) => {
    const best = Math.max(...plans.map(value));
    for (const plan of plans) plan.chance = Math.exp((value(plan) - best) / luck);
    return plans.reduce((sum, plan) => sum + plan.chance, 0);
  };
  const paintballPlans = (game, seat) => {
    const square = at => at[0] * 100 + at[1],
      reach = who => paintballReach(game, game.pos[who], 2).concat([game.pos[who]]),
      theirs = new Set(reach(other(seat)).map(square)),
      there = square(game.pos[other(seat)]);
    return reach(seat).flatMap(to =>
      PAINTBALL_FIELD.DIRS.map(dir => {
        const shot = new Set(paintballRay(game, to, dir).cells.map(square));
        let covers = shot.has(there) ? 1.5 : 0;
        for (const at of shot) if (theirs.has(at)) covers++;
        return { to, dir, at: square(to), shot, covers };
      }),
    );
  };
  const paintballPlan = (game, level) => {
    const yours = paintballPlans(game, other(me)),
      mine = paintballPlans(game, me),
      sum = weigh(yours, plan => plan.covers, 1.5),
      { luck, both, onlyMe } = PAINT_LEVEL[level] || PAINT_LEVEL.med;
    for (const plan of mine) {
      plan.value = 0;
      for (const guess of yours) {
        const hit = plan.shot.has(guess.at),
          gotHit = guess.shot.has(plan.at);
        plan.value += ((hit ? (gotHit ? -both : 1) : gotHit ? -onlyMe : 0) * guess.chance) / sum;
      }
    }
    let left = Math.random() * weigh(mine, plan => plan.value, luck);
    const { to, dir } = mine.find(plan => (left -= plan.chance) <= 0) || mine[0];
    return { to, dir };
  };
  bots.paint = {
    think: 1500,
    noCands: true,
    also: game => game.status === 'active' && !game['a' + me],
    pick(game, choices, level) {
      const plan = paintballPlan(game, level);
      return {
        fn: async game => {
          if (game['a' + me] || game.status !== 'active') return;
          const ng = { ...game, ['a' + me]: plan },
            p = paintballResolve(ng);
          await store.update(game.id, p ? { ...p, ['a' + me]: null } : { ['a' + me]: plan });
        },
      };
    },
  };
})();

/*
 * bots, arcade score games. The bot posts a score to beat. With your own finished scores in that game
 * it plays first, near your usual score; with no history yet it waits for your run. Either way you
 * come out ahead in about 3 of 4 games on Easy, half on Medium and 1 of 3 on Hard: never a sure win
 * and never a sure loss.
 */
botEngine.next = lv => {
  const below = { easy: 0.75, med: 0.5, hard: 0.35 }[lv] || 0.5;
  return Math.random() < below ? 0.65 + Math.random() * 0.32 : 1.03 + Math.random() * 0.27;
};
(() => {
  const bots = botEngine.B;
  const SKIPPED_ARCADE = new Set(['diner', 'soccer', 'qb']);
  const myScores = k => {
    const out = [];
    const add = list =>
      (list || []).forEach(game => {
        if (game && game.type === k && game.res) {
          const s = game.bot ? game.bot.seat : null;
          for (const seat of ['p1', 'p2']) {
            if (seat === s) continue;
            if (!game.bot && seat !== botEngine.realMe()) continue;
            const r = game.res[seat];
            if (r && typeof r.score === 'number' && r.score > 0) out.push(r.score);
          }
        }
      });
    attempt(() => add(store.remote));
    attempt(() => add(games));
    return out.slice(-12);
  };
  botEngine.realMe = () => {
    const r = botEngine.ls('gn2-real-me');
    return r === 'p1' || r === 'p2' ? r : me;
  };
  const med = old => {
    const b = old.slice().sort((x, y) => x - y);
    return b[Math.floor(b.length / 2)];
  };
  const roundish = v => {
    v = Math.max(1, Math.round(v));
    if (v >= 1000) return Math.round(v / 10) * 10;
    return v;
  };
  /* a score the game can really give: in its own steps, and never between nothing and its smallest win */
  const possible = (key, score) => {
    const { scoreStep = 1, scoreLeast = 0 } = ARC[key],
      fitted = Math.max(0, Math.round(roundish(score) / scoreStep) * scoreStep);
    return fitted >= scoreLeast ? fitted : fitted * 2 < scoreLeast ? 0 : scoreLeast;
  };
  const post = async (game, score) => {
    const opponent = other(me),
      result = game.res || {},
      patch = { res: { [me]: { score, at: now() } } };
    if (result[opponent]) {
      patch.status = 'done';
      patch.winner = score > result[opponent].score ? me : score < result[opponent].score ? opponent : 'tie';
    } else patch.turn = opponent;
    await store.update(game.id, patch);
  };
  Object.keys(ARC).forEach(k => {
    if (SKIPPED_ARCADE.has(k) || !G[k]) return;
    bots[k] = {
      think: 1500,
      noCands: true,
      also: game => game.status === 'active' && !(game.res && game.res[me]),
      wait: game => {
        try {
          return !!(ARS && ARS.gid === game.id && ARS.on);
        } catch (_) {
          return false;
        }
      },
      pick(game, choices, level, state) {
        const opponent = other(me),
          result = game.res || {},
          x = botEngine.next(level);
        const scores = myScores(k);
        /*
         * your own usual score decides the computer's score, not the run you just made; with
         * little history it may land under, on or over it
         */
        if (typeof game.rival === 'number') return { fn: round => post(round, game.rival) }; // it was in your race
        if (ARC[k].rival && !result[opponent]) return null; // it waits for that race
        if (result[opponent] && typeof result[opponent].score === 'number') {
          const mine = result[opponent].score;
          const old = scores.slice();
          const lastIndex = old.lastIndexOf(mine);
          if (lastIndex >= 0) old.splice(lastIndex, 1);
          let sc = possible(k, med(old.length >= 3 ? old : [mine]) * x);
          if (old.length < 3) {
            // a small score, or one that came out on the wrong side of yours, is one or two steps away
            const step = ARC[k].scoreStep || 1,
              side = x < 1 ? -1 : 1;
            if (mine < 12 * step || (sc - mine) * side <= 0)
              sc = Math.max(0, mine + side * step * (1 + Math.floor(Math.random() * 2)));
            if (sc && sc < ARC[k].scoreLeast) sc = side < 0 ? 0 : ARC[k].scoreLeast;
          }
          return { fn: round => post(round, sc) };
        }
        if (!scores.length) return null;
        return { fn: round => post(round, possible(k, med(scores) * x)) };
      },
    };
  });
})();
