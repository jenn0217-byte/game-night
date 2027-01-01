/* bots, Simon Says, Knockout, Paintball (the bot never peeks at your secret plan) */
(() => {
  const bots = botEngine.B,
    pk = botEngine.pickR;

  /* Simon Says: repeats the pattern with a per-step chance to slip (Easy 8%, Medium 3.5%, Hard 1.8%), then adds a colour */
  bots.simon = {
    think: 1400,
    noCands: true,
    pick(game, choices, level) {
      const miss = { easy: 0.08, med: 0.035, hard: 0.018 }[level] || 0.035;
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

  /* Paintball: Medium/Hard move where fewest of your shots could reach and shoot where you are most likely to be */
  const paintballPlan = (game, level) => {
    const opp = other(me),
      mineTo = paintballReach(game, game.pos[me], 2).concat([game.pos[me]]),
      theirTo = paintballReach(game, game.pos[opp], 2).concat([game.pos[opp]]);
    const hitsFrom = (from, dir, set) => {
      const R = paintballRay(game, from, dir);
      return set.filter(q => R.cells.some(cell => cell[0] === q[0] && cell[1] === q[1])).length;
    };
    if (level === 'easy') return { to: pk(mineTo), dir: pk(PAINTBALL_FIELD.DIRS) };
    let best = null,
      bestScore = -1e9;
    for (const to of mineTo) {
      const danger = theirTo.reduce(
        (s, f) => s + PAINTBALL_FIELD.DIRS.reduce((m, d) => Math.max(m, hitsFrom(f, d, [to])), 0),
        0,
      );
      for (const dir of PAINTBALL_FIELD.DIRS) {
        const gain = hitsFrom(to, dir, theirTo) + (hitsFrom(to, dir, [game.pos[opp]]) ? 1.5 : 0);
        const v =
          gain * (level === 'hard' ? 1 : 0.7) -
          danger * (level === 'hard' ? 0.35 : 0.15) +
          Math.random() * (level === 'hard' ? 0.3 : 1.2);
        if (v > bestScore) {
          bestScore = v;
          best = { to, dir };
        }
      }
    }
    return best || { to: game.pos[me], dir: PAINTBALL_FIELD.DIRS[0] };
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
