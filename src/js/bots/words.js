/* bots, Word Duel (you pick the bot's word, it picks yours; both guess) */
(() => {
  const B = VB.B,
    pk = VB.pickR;
  const LIST = () =>
    (Array.isArray(WD_PICK) ? WD_PICK : String(WD_PICK).split(/[\s,]+/))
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
  B.wordle = {
    think: 1500,
    noCands: true,
    also: g => {
      try {
        return !!G.wordle.myMove(g);
      } catch (_) {
        return false;
      }
    },
    pick(g, c, lv) {
      if (g.solo) return null;
      if (g.status === 'setting') {
        const w = pk(LIST());
        return {
          fn: async gg => {
            const patch = { secret: { [me]: w } };
            if (gg.secret && gg.secret[other(me)]) patch.status = 'active';
            await store.update(gg.id, patch);
          },
        };
      }
      if (g.status !== 'active') return null;
      const st = wStat(g, me),
        T = String(g.secret[other(me)] || '').toUpperCase();
      if (st.done || !T) return null;
      let cand = LIST();
      for (const x of st.gs) {
        const f = fb(x, T);
        cand = cand.filter(w => fb(x, w) === f);
      }
      cand = cand.filter(w => !st.gs.includes(w));
      if (!cand.length) {
        // not one of the everyday words: any real word that fits the colours
        for (const word of WD_WORDS) {
          if (!st.gs.includes(word) && st.gs.every(x => fb(x, word) === fb(x, T))) cand.push(word);
        }
      }
      let w;
      if (Math.random() < (lv === 'easy' ? 0.45 : lv === 'med' ? 0.15 : 0))
        w = pk(LIST().filter(x => !st.gs.includes(x)));
      else w = pk(cand);
      if (!w) w = pk(LIST().filter(x => !st.gs.includes(x)));
      if (!w) return null;
      return {
        fn: async gg => {
          const arr = [...wStat(gg, me).gs, w],
            ng = { ...gg, guesses: { ...gg.guesses, [me]: arr } },
            patch = { guesses: { [me]: arr } },
            a1 = wStat(ng, me),
            a2 = wStat(ng, other(me));
          if (a1.done && a2.done) {
            patch.status = 'done';
            patch.winner = a1.score === a2.score ? 'tie' : a1.score < a2.score ? me : other(me);
          }
          await store.update(gg.id, patch);
        },
      };
    },
  };
})();

/* bots, Word Search, Jenga, Operation */
(() => {
  const B = VB.B,
    pk = VB.pickR;
  /* Word Search. Race: the bot looks for one word at a time (Easy ~16s, Medium ~14s, Hard ~11s), on its own steady clock.
   Like you it is quicker on a small grid and slower on a slanted word, and it starts looking when the race starts.
   Speed: the bot waits for your time, then posts its own (Easy mostly slower, Medium half and half, Hard mostly faster). */
  const WSI = { easy: [12500, 6500], med: [11000, 5000], hard: [8500, 5000] },
    GRID = { easy: 0.7, med: 1, hard: 1.05, expert: 1.3 },
    SLANTED = { easy: 1.3, med: 1.2, hard: 1.1 };
  B.ws = {
    steady: true,
    noCands: true,
    think: 1500,
    jitter: 0,
    wait: g => {
      try {
        return g.mode !== 'speed' && wsCountdown(g);
      } catch (_) {
        return false;
      }
    },
    pick(g, c, lv, mem) {
      const op = other(me);
      B.ws.think = 1500;
      if (g.mode === 'speed') {
        const t = g.times || {},
          o = t[op] || {},
          mt = t[me] || {};
        if (mt.end || !o.end) return null;
        const dur = Math.max(20000, Math.round((o.end - o.start) / VB.next(lv))),
          end = now();
        const sf = {};
        g.words.forEach(p => (sf[p.w] = 1));
        return { fn: gg => upd(gg, { sf: { [me]: sf }, times: { [me]: { start: end - dur, end } } }) };
      }
      if (wsTimed(g) && !g.endsAt) {
        const r = g.ready || {};
        if (r[me]) return null;
        return { a: 'ws-ready', ds: {} };
      }
      if (wsOver(g)) return null;
      const f = wsF(g),
        left = g.words.filter(p => !f[p.w]);
      if (!left.length) return null;
      const looking = left.find(p => p.w === mem.word),
        next = pk(left.filter(p => p !== looking)),
        [least, more] = WSI[lv] || WSI.med,
        taken = mem.word && !looking; // you found that one first: it already knows the grid a little
      if (next)
        B.ws.think =
          (least + Math.random() * more) *
          (GRID[g.diff] || 1) *
          (next.dr && next.dc ? SLANTED[lv] || 1.3 : 1) *
          (taken ? 0.5 : 1);
      mem.word = next && next.w;
      if (!looking) return { fn: () => {} };
      const w = looking.w;
      return {
        fn: async gg => {
          const f2 = wsF(gg);
          if (f2[w] || gg.status !== 'active') return;
          await upd(gg, { found: { [w]: me }, ft: { [w]: { [me]: now() } } });
          const g2 = games.find(x => x.id === gg.id) || gg,
            p = wsEndPatch(g2);
          if (p) await upd(g2, p);
        },
      };
    },
  };

  /*
   * Jenga: Easy pulls any legal block, Medium a safer one, Hard the safest. The bot's pull can still
   * topple the tower (same odds as yours, a bit more on Easy).
   */
  B.tower = {
    think: 1500,
    noCands: true,
    wait: g => {
      const st = ui.g.tw;
      return !!(st && st.id === g.id && st.phase && st.phase !== 'idle');
    },
    pick(g, c, lv) {
      const t = g.tower,
        L = [];
      for (let lv2 = 0; lv2 < t.length; lv2++)
        for (let i = 0; i < 3; i++) {
          try {
            if (twCan(t, lv2, i)) L.push({ lv: lv2, i, r: twRiskOf(t, lv2, i, g.moves) });
          } catch (e) {
            report(e);
          }
        }
      if (!L.length) return null;
      L.sort((a, b) => a.r - b.r);
      let m;
      if (lv === 'hard') m = L[Math.floor(Math.random() * Math.min(2, L.length))];
      else if (lv === 'med') m = L[Math.floor(Math.random() * Math.max(1, Math.ceil(L.length * 0.4)))];
      else m = pk(L);
      const fail = Math.random() < twFail(m.r) * (lv === 'easy' ? 1.6 : lv === 'hard' ? 0.85 : 1);
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          if (fail) {
            await upd(gg, { status: 'done', winner: other(me), last: { by: me, lv: m.lv, i: m.i } });
            return;
          }
          const nx = twNext(gg.tower, m.lv, m.i);
          await upd(gg, { tower: nx.nt, moves: gg.moves + 1, turn: other(me), last: { by: me, lv: m.lv, i: m.i } });
        },
      };
    },
  };

  /*
   * Operation: the bot's steady hand. Chance to get the piece out clean: Easy 55%, Medium 72%, Hard
   * 86%, a little lower for small pieces.
   */
  B.surgeon = {
    think: 2200,
    noCands: true,
    pick(g, c, lv) {
      if (!g.card) return null;
      const A = AIL[g.card.i] || {},
        base = { easy: 0.55, med: 0.72, hard: 0.86 }[lv] || 0.72;
      const ok = Math.random() < Math.max(0.2, Math.min(0.95, base + ((A.s || 0.55) - 0.55) * 0.6));
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          await G.surgeon.result(gg, ok);
        },
      };
    },
  };
})();

/* Crossword: the computer helps. It thinks about one word for a while, then writes it letter by letter. */
(() => {
  const THINK = { easy: [22000, 10000], med: [15000, 7000], hard: [9000, 5000] },
    WRITE = 900;
  let at = null;
  const gaps = (g, cells) => cells.filter(i => !g['x' + i]);
  VB.B.xword = {
    steady: true,
    noCands: true,
    think: 9000,
    jitter: 0,
    also: g => g.status === 'active', // there are no turns
    pick(g, c, level) {
      const { sol, words, cols } = xwBuild(g.seed, g.mini),
        yours = G.xword.at && G.xword.at.id === g.id ? G.xword.at.w : -1; // never the word you are on
      const open = words
        .map((w, k) => ({ k, gaps: gaps(g, xwCells(w, cols)) }))
        .filter(o => o.gaps.length && o.k !== yours);
      const word = open.find(o => at && at.id === g.id && at.k === o.k) || VB.pickR(open);
      if (!word) return null;
      at = { id: g.id, k: word.k };
      const cell = word.gaps[0],
        [wait, more] = THINK[level] || THINK.med;
      if (word.gaps.length > 1) this.think = WRITE;
      else {
        at = null;
        this.think = wait + Math.random() * more;
      }
      return { fn: gg => (gg['x' + cell] ? null : store.update(gg.id, { ['x' + cell]: sol[cell] + me })) };
    },
  };
})();
