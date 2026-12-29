/* bots, Word Duel (you pick the bot's word, it picks yours; both guess) */
(() => {
  const bots = botEngine.B,
    pk = botEngine.pickR;
  const LIST = () =>
    (Array.isArray(WORD_DUEL_PICK) ? WORD_DUEL_PICK : String(WORD_DUEL_PICK).split(/[\s,]+/))
      .map(w => String(w).toUpperCase())
      .filter(w => /^[A-Z]{5}$/.test(w));
  const fb = (gs, t) => {
    const r = Array(5).fill(0),
      left = {};
    for (let i = 0; i < 5; i++) {
      if (gs[i] === t[i]) r[i] = 2;
      else left[t[i]] = (left[t[i]] || 0) + 1;
    }
    for (let i = 0; i < 5; i++)
      if (!r[i] && left[gs[i]]) {
        r[i] = 1;
        left[gs[i]]--;
      }
    return r.join('');
  };
  bots.wordle = {
    think: 1500,
    noCands: true,
    also: game => {
      try {
        return !!G.wordle.myMove(game);
      } catch (_) {
        return false;
      }
    },
    pick(game, choices, level) {
      if (game.solo) return null;
      if (game.status === 'setting') {
        const w = pk(LIST());
        return {
          fn: async round => {
            const patch = { secret: { [me]: w } };
            if (round.secret && round.secret[other(me)]) patch.status = 'active';
            await store.update(round.id, patch);
          },
        };
      }
      if (game.status !== 'active') return null;
      const state = wordDuelStatus(game, me),
        T = String(game.secret[other(me)] || '').toUpperCase();
      if (state.done || !T) return null;
      let cand = LIST();
      for (const x of state.gs) {
        const f = fb(x, T);
        cand = cand.filter(w => fb(x, w) === f);
      }
      cand = cand.filter(w => !state.gs.includes(w));
      if (!cand.length) {
        // not one of the everyday words: any real word that fits the colours
        for (const word of WORD_DUEL_WORDS) {
          if (!state.gs.includes(word) && state.gs.every(x => fb(x, word) === fb(x, T))) cand.push(word);
        }
      }
      let w;
      if (Math.random() < (level === 'easy' ? 0.45 : level === 'med' ? 0.15 : 0))
        w = pk(LIST().filter(x => !state.gs.includes(x)));
      else w = pk(cand);
      if (!w) w = pk(LIST().filter(x => !state.gs.includes(x)));
      if (!w) return null;
      return {
        fn: async round => {
          const arr = [...wordDuelStatus(round, me).gs, w],
            ng = { ...round, guesses: { ...round.guesses, [me]: arr } },
            patch = { guesses: { [me]: arr } },
            a1 = wordDuelStatus(ng, me),
            a2 = wordDuelStatus(ng, other(me));
          if (a1.done && a2.done) {
            patch.status = 'done';
            patch.winner = a1.score === a2.score ? 'tie' : a1.score < a2.score ? me : other(me);
          }
          await store.update(round.id, patch);
        },
      };
    },
  };
})();

/* bots, Word Search, Jenga, Operation */
(() => {
  const bots = botEngine.B,
    pk = botEngine.pickR;
  /* Word Search. Race: the bot looks for one word at a time (Easy ~16s, Medium ~14s, Hard ~11s), on its own steady clock.
   Like you it is quicker on a small grid and slower on a slanted word, and it starts looking when the race starts.
   Speed: the bot waits for your time, then posts its own (Easy mostly slower, Medium half and half, Hard mostly faster). */
  const WORD_SEARCH_PACE = { easy: [12500, 6500], med: [11000, 5000], hard: [8500, 5000] },
    GRID = { easy: 0.7, med: 1, hard: 1.05, expert: 1.3 },
    SLANTED = { easy: 1.3, med: 1.2, hard: 1.1 };
  bots.ws = {
    steady: true,
    noCands: true,
    think: 1500,
    jitter: 0,
    wait: game => {
      try {
        return game.mode !== 'speed' && wordSearchCountdown(game);
      } catch (_) {
        return false;
      }
    },
    pick(game, choices, level, mem) {
      const opponent = other(me);
      bots.ws.think = 1500;
      if (game.mode === 'speed') {
        const times = game.times || {},
          time = times[opponent] || {},
          mt = times[me] || {};
        if (mt.end || !time.end) return null;
        const dur = Math.max(20000, Math.round((time.end - time.start) / botEngine.next(level))),
          end = now();
        const sf = {};
        game.words.forEach(word => (sf[word.w] = 1));
        return { fn: round => upd(round, { sf: { [me]: sf }, times: { [me]: { start: end - dur, end } } }) };
      }
      if (wordSearchTimed(game) && !game.endsAt) {
        const ready = game.ready || {};
        if (ready[me]) return null;
        return { a: 'ws-ready', ds: {} };
      }
      if (wordSearchOver(game)) return null;
      const f = wsF(game),
        left = game.words.filter(word => !f[word.w]);
      if (!left.length) return null;
      const looking = left.find(p => p.w === mem.word),
        next = pk(left.filter(p => p !== looking)),
        [least, more] = WORD_SEARCH_PACE[level] || WORD_SEARCH_PACE.med,
        taken = mem.word && !looking; // you found that one first: it already knows the grid a little
      if (next)
        bots.ws.think =
          (least + Math.random() * more) *
          (GRID[game.diff] || 1) *
          (next.dr && next.dc ? SLANTED[level] || 1.3 : 1) *
          (taken ? 0.5 : 1);
      mem.word = next && next.w;
      if (!looking) return { fn: () => {} };
      const width = looking.w;
      return {
        fn: async game => {
          const f2 = wsF(game);
          if (f2[width] || game.status !== 'active') return;
          await upd(game, { found: { [width]: me }, ft: { [width]: { [me]: now() } } });
          const g2 = games.find(x => x.id === game.id) || game,
            p = wordSearchEndPatch(g2);
          if (p) await upd(g2, p);
        },
      };
    },
  };

  /*
   * Jenga: Easy pulls any legal block, Medium a safer one, Hard the safest. The bot's pull can still
   * topple the tower (same odds as yours, a bit more on Easy).
   */
  bots.tower = {
    think: 1500,
    noCands: true,
    wait: game => {
      const tower = ui.g.tw;
      return !!(tower && tower.id === game.id && tower.phase && tower.phase !== 'idle');
    },
    pick(game, choices, level) {
      const tower = game.tower,
        list = [];
      for (let lv2 = 0; lv2 < tower.length; lv2++)
        for (let i = 0; i < 3; i++) {
          attempt(() => {
            if (canPullBlock(tower, lv2, i)) list.push({ lv: lv2, i, r: towerRiskOf(tower, lv2, i, game.moves) });
          });
        }
      if (!list.length) return null;
      list.sort((a, b) => a.r - b.r);
      let m;
      if (level === 'hard') m = list[Math.floor(Math.random() * Math.min(2, list.length))];
      else if (level === 'med') m = list[Math.floor(Math.random() * Math.max(1, Math.ceil(list.length * 0.4)))];
      else m = pk(list);
      const fail = Math.random() < towerFail(m.r) * (level === 'easy' ? 1.6 : level === 'hard' ? 0.85 : 1);
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          if (fail) {
            await upd(game, { status: 'done', winner: other(me), last: { by: me, lv: m.lv, i: m.i } });
            return;
          }
          const nx = towerNext(game.tower, m.lv, m.i);
          await upd(game, { tower: nx.nt, moves: game.moves + 1, turn: other(me), last: { by: me, lv: m.lv, i: m.i } });
        },
      };
    },
  };

  /*
   * Operation: the bot's steady hand. Chance to get the piece out clean: Easy 55%, Medium 72%, Hard
   * 86%, a little lower for small pieces.
   */
  bots.surgeon = {
    think: 2200,
    noCands: true,
    pick(game, choices, level) {
      if (!game.card) return null;
      const A = AIL[game.card.i] || {},
        base = { easy: 0.55, med: 0.72, hard: 0.86 }[level] || 0.72;
      const ok = Math.random() < Math.max(0.2, Math.min(0.95, base + ((A.s || 0.55) - 0.55) * 0.6));
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          await G.surgeon.result(game, ok);
        },
      };
    },
  };
})();

/* Crossword: the computer helps. It thinks about one word for a while, then writes it letter by letter. */
(() => {
  const THINK = { easy: [22000, 10000], med: [15000, 7000], hard: [9000, 5000] },
    WRITE = 900;
  let spot = null;
  const gaps = (game, cells) => cells.filter(cell => !game['x' + cell]);
  botEngine.B.xword = {
    steady: true,
    noCands: true,
    think: 9000,
    jitter: 0,
    also: game => game.status === 'active', // there are no turns
    pick(game, choices, level) {
      const { sol, words, cols } = crosswordBuild(game.seed, game.mini),
        yours = G.xword.at && G.xword.at.id === game.id ? G.xword.at.w : -1; // never the word you are on
      const open = words
        .map((word, k) => ({ k, gaps: gaps(game, crosswordCells(word, cols)) }))
        .filter(options => options.gaps.length && options.k !== yours);
      const word = open.find(o => spot && spot.id === game.id && spot.k === o.k) || botEngine.pickR(open);
      if (!word) return null;
      spot = { id: game.id, k: word.k };
      const cell = word.gaps[0],
        [wait, more] = THINK[level] || THINK.med;
      if (word.gaps.length > 1) this.think = WRITE;
      else {
        spot = null;
        this.think = wait + Math.random() * more;
      }
      return { fn: round => (round['x' + cell] ? null : store.update(round.id, { ['x' + cell]: sol[cell] + me })) };
    },
  };
})();
