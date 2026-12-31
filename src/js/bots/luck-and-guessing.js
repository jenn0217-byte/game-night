/* bots, Candy Land, Sorry!, Sea Battle, Guess Who?, Bingo, Hangman */
(() => {
  const bots = botEngine.B,
    pk = botEngine.pickR;
  const by = (c, a) => c.filter(x => x.a === a);
  const odds = (lv, e, m, h) => Math.random() < (lv === 'easy' ? e : lv === 'med' ? m : h);

  /* Candy Land: pick a pawn, then draw. Pure luck, so one level */
  bots.trail = {
    lv: false,
    think: 1100,
    pick(game, choices) {
      if (game.status === 'setup') return pk(by(choices, 'trail-pawn'));
      return by(choices, 'trail-draw')[0] || null;
    },
  };

  /* Sorry!: draw, then choose among the card's moves. Medium/Hard score each move (progress, bumps, home, safety) */
  const sorryMoveScore = (pw, side, oside) => {
    const v = x => (x === 105 ? 140 : x < 0 ? 0 : x >= 100 ? 110 + x : x);
    let s = 0;
    pw[side].forEach(x => (s += v(x)));
    pw[oside].forEach(x => (s -= v(x) * 0.8));
    return s;
  };
  bots.race = {
    think: 1000,
    wait: () => {
      try {
        return !!SORRY_MOVE.run;
      } catch (_) {
        return false;
      }
    },
    pick(game, choices, level) {
      if (game.card == null) {
        const d = by(choices, 'race-draw')[0];
        return d || null;
      }
      const pass = by(choices, 'race-pass')[0];
      const O = ui.g.rhOpts || [];
      const real = O.map((o, i) => ({ o, i })).filter(x => !x.o.skip);
      if (!real.length) return pass || by(choices, 'race-move')[0] || null;
      if (level === 'easy' && odds(level, 0.6, 0, 0)) return { a: 'race-move', ds: { o: String(pk(real).i) } };
      const side = me === sorryRed(game) ? 'p1' : 'p2',
        oside = side === 'p1' ? 'p2' : 'p1';
      let best = [],
        bestScore = -1e9;
      for (const { o, i } of real) {
        let pw = { [side]: [...game.pawns[me]], [oside]: [...game.pawns[other(me)]] };
        try {
          if (o.swap) {
            const [a, b] = o.swap,
              mv = pw[side][a],
              ov = pw[oside][b];
            pw[oside][b] = mv;
            const r = applySorryMove(pw, side, a, ov);
            pw = r.pw;
            pw[oside][b] = pw[oside][b] === ov ? mv : pw[oside][b];
          } else
            for (const [a, d] of o.moves) {
              const r = applySorryMove(pw, side, a, d);
              pw = r.pw;
            }
        } catch (_) {
          continue;
        }
        const v = sorryMoveScore(pw, side, oside) + Math.random() * (level === 'hard' ? 0.5 : 6);
        if (v > bestScore) {
          bestScore = v;
          best = [i];
        }
      }
      return { a: 'race-move', ds: { o: String(best[0] != null ? best[0] : real[0].i) } };
    },
  };

  /*
   * Sea Battle: Easy fires at random, Medium hunts around hits, Hard also fires on a checkerboard and
   * on the likeliest squares
   */
  function seaBattleBotShot(game, level) {
    const size = game.n || 10,
      opp = other(me),
      mine = game.shots[me] || {},
      oppF = game.fleet[opp] || [],
      sunk = sunkShips(oppF, mine),
      dead = new Set();
    oppF.forEach((s, j) => {
      if (sunk[j]) {
        s.forEach(x => dead.add(x));
        cellsAround(s).forEach(x => dead.add(x));
      }
    });
    const free = [];
    for (let i = 0; i < size * size; i++) if (mine[i] == null && !dead.has(i)) free.push(i);
    if (!free.length) {
      for (let i = 0; i < size * size; i++) if (mine[i] == null) free.push(i);
    }
    if (level === 'easy' && Math.random() < 0.75) return pk(free);
    const hits = Object.keys(mine)
      .map(Number)
      .filter(i => mine[i] === 1 && !dead.has(i));
    if (hits.length) {
      const rc = i => [Math.floor(i / size), i % size],
        ok = (r, c) => r >= 0 && c >= 0 && r < size && c < size && free.includes(r * size + c);
      let cand = [];
      if (hits.length > 1) {
        const [r0] = rc(hits[0]),
          [r1] = rc(hits[1]);
        const hz = r0 === r1;
        const line = hits.map(rc).sort((a, b) => (hz ? a[1] - b[1] : a[0] - b[0]));
        const a = line[0],
          b = line[line.length - 1];
        if (hz) {
          if (ok(a[0], a[1] - 1)) cand.push(a[0] * size + a[1] - 1);
          if (ok(b[0], b[1] + 1)) cand.push(b[0] * size + b[1] + 1);
        } else {
          if (ok(a[0] - 1, a[1])) cand.push((a[0] - 1) * size + a[1]);
          if (ok(b[0] + 1, b[1])) cand.push((b[0] + 1) * size + b[1]);
        }
      }
      if (!cand.length)
        for (const hit of hits) {
          const [r, c] = rc(hit);
          for (const [dr, dc] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            if (ok(r + dr, c + dc)) cand.push((r + dr) * size + c + dc);
        }
      if (cand.length) return pk(cand);
    }
    if (level === 'hard') {
      // how many ways a still-floating ship could cover each free square
      const left = oppF.filter((s, j) => !sunk[j]).map(s => s.length),
        fs = new Set(free),
        cnt = {};
      for (const L of left)
        for (let r = 0; r < size; r++)
          for (let c = 0; c < size; c++)
            for (const h of [0, 1]) {
              const cells = [];
              for (let k = 0; k < L; k++) {
                const rr = h ? r : r + k,
                  cc = h ? c + k : c;
                if (rr >= size || cc >= size || !fs.has(rr * size + cc)) {
                  cells.length = 0;
                  break;
                }
                cells.push(rr * size + cc);
              }
              cells.forEach(cell => (cnt[cell] = (cnt[cell] || 0) + 1));
            }
      let best = [],
        bv = -1;
      for (const i of free) {
        const v = (cnt[i] || 0) + Math.random() * 0.5;
        if (v > bv) {
          bv = v;
          best = [i];
        }
      }
      if (best.length) return best[0];
    }
    const par = free.filter(i => (Math.floor(i / size) + (i % size)) % 2 === 0);
    return pk(par.length ? par : free);
  }
  bots.battle = {
    think: 1100,
    pick(game, choices, level) {
      if (game.status === 'setup') return { a: 'battle-ready', ds: {} };
      if (game.status !== 'active' || game.turn !== me) return null;
      setSeaBattleSize(game.n || 10);
      const i = seaBattleBotShot(game, level);
      if (i == null) return null;
      return {
        fn: async round => {
          setSeaBattleSize(round.n || 10);
          const opp = other(me),
            oppF = round.fleet[opp];
          if ((round.shots[me] || {})[i] != null) return;
          const hit = oppF.some(s => s.includes(i)),
            shots = { ...(round.shots[me] || {}), [i]: hit ? 1 : 0 },
            sunk = sunkShips(oppF, shots),
            was = sunkShips(oppF, round.shots[me] || {});
          const k = sunk.findIndex((v, j) => v && !was[j]),
            coord = seaSquareName(i);
          const msg = hit
            ? k >= 0
              ? `${nameOf(me)} sank a ${oppF[k].length}-deck ship at ${coord}!`
              : `${nameOf(me)}: ${coord} hit! Fire again`
            : `${nameOf(me)}: ${coord} miss`;
          const patch = { shots: { [me]: { [i]: hit ? 1 : 0 } }, turn: hit ? me : opp, last: { by: me, i, msg } };
          if (sunk.every(Boolean)) {
            patch.status = 'done';
            patch.winner = me;
          }
          await store.update(round.id, patch);
        },
      };
    },
  };

  /* Guess Who?: asks the question that splits the faces still standing best (Hard), a sensible one (Medium) or any (Easy) */
  bots.who = {
    think: 1300,
    steady: game => JSON.stringify([game.status, game.turn, game.pend]) /* flipping faces does not hold it up */,
    pick(game, choices, level, state) {
      whoUse(game);
      const opp = other(me);
      // answer first, truthfully
      if (game.pend) {
        if (game.pend.by === me) return null;
        const mt = WHO[game.secret[me]],
          yes = WHO_QUESTIONS[game.pend.q] ? !!WHO_QUESTIONS[game.pend.q][1](mt) : Math.random() < 0.5;
        return { a: 'who-ans', ds: { a: yes ? '1' : '0' } };
      }
      const mineQ = (game.asked || []).filter(x => x.by === me).map(x => x.q);
      let alive = WHO.map((w, i) => i);
      for (const x of (game.asked || []).filter(x => x && x.by === me && x.a != null && WHO_QUESTIONS[x.q])) {
        const a = !!x.a;
        alive = alive.filter(i => !!WHO_QUESTIONS[x.q][1](WHO[i]) === a);
      }
      /* Easy sometimes forgets an answer */
      if (level === 'easy' && state.alive) alive = state.alive.filter(i => alive.includes(i) || Math.random() < 0.3);
      state.alive = alive;
      const down = {};
      WHO.forEach((w, i) => {
        if (!alive.includes(i)) down[i] = 1;
      });
      if (
        alive.length === 1 ||
        (level === 'easy' && alive.length <= 3 && Math.random() < 0.5) ||
        (level === 'med' && alive.length === 2 && Math.random() < 0.5)
      ) {
        const i = pk(alive);
        return { a: 'who-confirm', ds: { i: String(i) } };
      }
      const asked = new Set(mineQ);
      let best = [],
        bestScore = 1e9;
      WHO_QUESTIONS.forEach((q, qi) => {
        if (asked.has(qi)) return;
        const count = alive.filter(i => !!q[1](WHO[i])).length,
          n = alive.length - count;
        if (!count || !n) return;
        const v = Math.abs(count - n);
        if (v < bestScore) {
          bestScore = v;
          best = [qi];
        } else if (v === bestScore) best.push(qi);
      });
      let qi = pk(best);
      if (level === 'easy' || (level === 'med' && Math.random() < 0.35)) {
        const any = WHO_QUESTIONS.map((q, i) => i).filter(i => !asked.has(i));
        qi = pk(any);
      }
      if (qi == null) {
        return { a: 'who-confirm', ds: { i: String(pk(alive)) } };
      }
      return {
        fn: async round => {
          if (round.pend) return;
          await store.update(round.id, {
            asked: [...(round.asked || []), { by: me, q: qi, a: null }],
            pend: { by: me, q: qi },
            last: null,
            down: { ...(round.down || {}), [me]: down },
            turn: opp,
          });
        },
      };
    },
  };

  /* Bingo: daubs called numbers (Easy is slow and sometimes misses), calls balls on its turn, shouts BINGO */
  bots.bingo = {
    think: 900,
    also: game => {
      try {
        if (game.status !== 'active') return false;
        if (bingoNeed(game, me, true) === 0) return true;
        const card = game.cards[me],
          cl = bingoCalled(game),
          dd = bingoDaub(game, me);
        return card.some((n, i) => i !== 12 && cl.has(n) && !dd(i));
      } catch (_) {
        return false;
      }
    },
    pick(game, choices, level) {
      if (bingoNeed(game, me, true) === 0 && odds(level, 0.5, 0.85, 1)) return { a: 'bingo-shout', ds: {} };
      const card = game.cards[me],
        cl = bingoCalled(game),
        dd = bingoDaub(game, me);
      const todo = card.map((n, i) => i).filter(i => i !== 12 && cl.has(card[i]) && !dd(i));
      if (todo.length && odds(level, 0.55, 0.9, 1)) return { a: 'bingo-daub', ds: { i: String(todo[0]) } };
      if (game.turn === me) return { a: 'bingo-call', ds: {} };
      return null;
    },
  };

  /*
   * Hangman: when you pick the word, the bot guesses. Easy guesses loosely, Medium by common
   * letters and now and then by the words that still fit, Hard by the words that still fit. It only
   * uses what is on the board, never the hidden word
   */
  const LETTER_ORDER = 'EARIOTNSLCUDPMHGBFYWKVXZJQ';
  bots.hang = {
    think: 900,
    pick(game, choices, level) {
      const moves = by(choices, 'hang-key');
      if (!moves.length) return null;
      const left = new Set(moves.map(move => move.ds.l)),
        at = l => moves.find(move => move.ds.l === l);
      if (level === 'easy' && Math.random() < 0.5) return pk(moves);
      if (odds(level, 0, 0.45, 1)) {
        const W = String(game.word || '').toUpperCase(),
          guesses = game.guesses || '',
          bad = [...guesses].filter(guess => !W.includes(guess));
        if (!botEngine.dict) {
          const set = new Set();
          attempt(() =>
            HANG_BANK.forEach(x =>
              String(x[0])
                .toUpperCase()
                .split(/[^A-Z]+/)
                .forEach(w => w && set.add(w)),
            ),
          );
          attempt(() =>
            (Array.isArray(WORD_DUEL_PICK) ? WORD_DUEL_PICK : String(WORD_DUEL_PICK).split(/[\s,]+/)).forEach(
              w => /^[A-Z]+$/.test(w) && set.add(w),
            ),
          );
          botEngine.dict = [...set];
        }
        const frequency = {};
        let any = false;
        W.split(/[^A-Z]+/)
          .filter(Boolean)
          .forEach(w => {
            const pat = [...w].map(ch => (guesses.includes(ch) ? ch : '.')).join('');
            if (!pat.includes('.') || pat.replace(/\./g, '').length * 2 < w.length) return;
            const ws = botEngine.dict.filter(
              d =>
                d.length === w.length &&
                [...d].every((ch, i) => (pat[i] === '.' ? !guesses.includes(ch) : pat[i] === ch)) &&
                !bad.some(L => d.includes(L)),
            );
            if (ws.length && ws.length < 60) {
              any = true;
              ws.forEach(d =>
                new Set(d).forEach(L => {
                  if (left.has(L)) frequency[L] = (frequency[L] || 0) + 1 / ws.length;
                }),
              );
            }
          });
        if (any) {
          const key = Object.keys(frequency).sort((a, b) => frequency[b] - frequency[a])[0];
          if (key) return at(key);
        }
      }
      if (level === 'med' && Math.random() < 0.12) return pk(moves);
      for (const L of LETTER_ORDER) if (left.has(L)) return at(L);
      return pk(moves);
    },
  };
})();
