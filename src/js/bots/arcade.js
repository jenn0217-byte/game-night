/* bots, Simon Says, Knockout, Paintball (the bot never peeks at your secret plan) */
(() => {
  const B = VB.B,
    pk = VB.pickR;

  /* Simon Says: repeats the pattern with a per-step chance to slip (Easy 8%, Medium 3.5%, Hard 1%), then adds a colour */
  B.simon = {
    think: 1400,
    noCands: true,
    pick(g, c, lv) {
      const miss = { easy: 0.08, med: 0.035, hard: 0.01 }[lv] || 0.035;
      let at = -1;
      for (let i = 0; i < g.seq.length; i++)
        if (Math.random() < miss) {
          at = i;
          break;
        }
      return {
        fn: async gg => {
          if (at >= 0) {
            await store.update(gg.id, { status: 'done', winner: other(me), slip: { by: me, at } });
            return;
          }
          const k = Math.floor(Math.random() * 4);
          try {
            G.simon.flash(k, 260);
          } catch (e) {
            report(e);
          }
          await store.update(gg.id, {
            seq: [...gg.seq, k],
            turn: other(me),
            best: Math.max(gg.best || 0, gg.seq.length + 1),
          });
        },
      };
    },
  };

  /*
   * Knockout: tries shots in a quick simulation (your pucks standing still) and keeps the one that
   * knocks the most of yours off
   */
  const koAim = (g, lv) => {
    const mine = g.pk[me] || [],
      opp = other(me),
      tries = lv === 'hard' ? 60 : lv === 'med' ? 22 : 5,
      V = KO.VMAX;
    let best = null,
      bv = -1e9;
    const rand = () =>
      mine.map(q => {
        if (!q) return [0, 0];
        const tg = pk((g.pk[opp] || []).filter(Boolean)) || [50, 50],
          dx = tg[0] - q[0],
          dy = tg[1] - q[1],
          j = lv === 'easy' ? 0.9 : lv === 'med' ? 0.35 : 0.15,
          a = Math.atan2(dy, dx) + (Math.random() - 0.5) * j * 2,
          sp = V * (0.55 + Math.random() * 0.45);
        return [Math.round(Math.cos(a) * sp * 100) / 100, Math.round(Math.sin(a) * sp * 100) / 100];
      });
    for (let n = 0; n < tries; n++) {
      const A = rand();
      let r;
      try {
        r = koSim(g.pk, me === 'p1' ? A : null, me === 'p2' ? A : null, g.R);
      } catch (_) {
        continue;
      }
      const left = p => (r.out[p] || []).filter(Boolean).length;
      const v = left(me) * 1.15 - left(opp) + Math.random() * 0.01;
      if (v > bv) {
        bv = v;
        best = A;
      }
    }
    return best || rand();
  };
  B.knock = {
    think: 1600,
    noCands: true,
    also: g => g.status === 'active' && !g['a' + me],
    pick(g, c, lv) {
      const arr = koAim(g, lv);
      return {
        fn: async gg => {
          if (gg['a' + me] || gg.status !== 'active') return;
          const ng = { ...gg, ['a' + me]: arr },
            p = koResolve(ng);
          await store.update(gg.id, p ? { ...p, ['a' + me]: null } : { ['a' + me]: arr });
        },
      };
    },
  };

  /* Paintball: Medium/Hard move where fewest of your shots could reach and shoot where you are most likely to be */
  const pbPlan = (g, lv) => {
    const opp = other(me),
      mineTo = pbReach(g, g.pos[me], 2).concat([g.pos[me]]),
      theirTo = pbReach(g, g.pos[opp], 2).concat([g.pos[opp]]);
    const hitsFrom = (from, dir, set) => {
      const R = pbRay(g, from, dir);
      return set.filter(q => R.cells.some(c => c[0] === q[0] && c[1] === q[1])).length;
    };
    if (lv === 'easy') return { to: pk(mineTo), dir: pk(PB.DIRS) };
    let best = null,
      bv = -1e9;
    for (const to of mineTo) {
      const danger = theirTo.reduce((s, f) => s + PB.DIRS.reduce((m, d) => Math.max(m, hitsFrom(f, d, [to])), 0), 0);
      for (const dir of PB.DIRS) {
        const gain = hitsFrom(to, dir, theirTo) + (hitsFrom(to, dir, [g.pos[opp]]) ? 1.5 : 0);
        const v =
          gain * (lv === 'hard' ? 1 : 0.7) -
          danger * (lv === 'hard' ? 0.35 : 0.15) +
          Math.random() * (lv === 'hard' ? 0.3 : 1.2);
        if (v > bv) {
          bv = v;
          best = { to, dir };
        }
      }
    }
    return best || { to: g.pos[me], dir: PB.DIRS[0] };
  };
  B.paint = {
    think: 1500,
    noCands: true,
    also: g => g.status === 'active' && !g['a' + me],
    pick(g, c, lv) {
      const plan = pbPlan(g, lv);
      return {
        fn: async gg => {
          if (gg['a' + me] || gg.status !== 'active') return;
          const ng = { ...gg, ['a' + me]: plan },
            p = pbResolve(ng);
          await store.update(gg.id, p ? { ...p, ['a' + me]: null } : { ['a' + me]: plan });
        },
      };
    },
  };
})();

/*
 * bots, arcade score games. The bot posts a score to beat. With your own finished scores in that game
 * it plays first (Easy ~65% of your usual, Medium ~100%, Hard ~135%); with no history yet it waits
 * for your run and lands just under (Easy), near (Medium) or over (Hard) it.
 */
(() => {
  const B = VB.B;
  const SKIPARC = new Set(['diner', 'soccer', 'qb']);
  const myScores = k => {
    const out = [];
    const add = list =>
      (list || []).forEach(g => {
        if (g && g.type === k && g.res) {
          const s = g.bot ? g.bot.seat : null;
          for (const p of ['p1', 'p2']) {
            if (p === s) continue;
            if (!g.bot && p !== VB.realMe()) continue;
            const r = g.res[p];
            if (r && typeof r.score === 'number' && r.score > 0) out.push(r.score);
          }
        }
      });
    try {
      add(store.remote);
    } catch (e) {
      report(e);
    }
    try {
      add(games);
    } catch (e) {
      report(e);
    }
    return out.slice(-12);
  };
  VB.realMe = () => {
    const r = VB.ls('gn2-real-me');
    return r === 'p1' || r === 'p2' ? r : me;
  };
  const med = a => {
    const b = a.slice().sort((x, y) => x - y);
    return b[Math.floor(b.length / 2)];
  };
  const F = { easy: [0.5, 0.8], med: [0.85, 1.15], hard: [1.1, 1.45] };
  const roundish = v => {
    v = Math.max(1, Math.round(v));
    if (v >= 1000) return Math.round(v / 10) * 10;
    return v;
  };
  const post = async (g, score) => {
    const o = other(me),
      r = g.res || {},
      patch = { res: { [me]: { score, at: now() } } };
    if (r[o]) {
      patch.status = 'done';
      patch.winner = score > r[o].score ? me : score < r[o].score ? o : 'tie';
    } else patch.turn = o;
    await store.update(g.id, patch);
  };
  Object.keys(ARC).forEach(k => {
    if (SKIPARC.has(k) || !G[k]) return;
    B[k] = {
      think: 1500,
      noCands: true,
      also: g => g.status === 'active' && !(g.res && g.res[me]),
      wait: g => {
        try {
          return !!(ARS && ARS.gid === g.id && ARS.on);
        } catch (_) {
          return false;
        }
      },
      pick(g, c, lv, S) {
        const o = other(me),
          r = g.res || {},
          f = F[lv] || F.med,
          x = f[0] + Math.random() * (f[1] - f[0]);
        const H = myScores(k);
        /*
         * your own usual score decides the computer's score, not the run you just made; with
         * little history it may land under, on or over it
         */
        if (r[o] && typeof r[o].score === 'number') {
          const mine = r[o].score;
          const old = H.slice();
          const z = old.lastIndexOf(mine);
          if (z >= 0) old.splice(z, 1);
          let sc = old.length >= 3 ? roundish(med(old) * x) : Math.max(0, Math.round(mine * x));
          if (old.length < 3) {
            if (mine < 12)
              sc = Math.max(
                0,
                mine +
                  (lv === 'easy'
                    ? -1 - Math.floor(Math.random() * 2)
                    : lv === 'hard'
                      ? 1 + Math.floor(Math.random() * 3)
                      : Math.floor(Math.random() * 5) - 2),
              );
            else sc = roundish(sc);
          }
          return { fn: gg => post(gg, sc) };
        }
        if (!H.length) return null;
        return { fn: gg => post(gg, roundish(med(H) * x)) };
      },
    };
  });
})();
