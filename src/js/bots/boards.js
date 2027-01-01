/*
 * bots, Tic Tac Toe, Super Tic Tac Toe, Connect 4, Mancala, Dots & Boxes, Memory Match, Chutes and
 * Ladders, Rock Paper Scissors, Don't Break the Ice, Go Fish. Easy = loose, Medium = sensible, Hard =
 * strong.
 */
(() => {
  const bots = botEngine.B,
    pk = botEngine.pickR;
  const by = (c, a) => c.filter(x => x.a === a);
  const odds = (lv, e, m, h) => Math.random() < (lv === 'easy' ? e : lv === 'med' ? m : h);

  /* Tic Tac Toe: nearly perfect on Hard (it slips now and then, so it can be beaten), wins/blocks on Medium, mostly random on Easy */
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  const tw = b => {
    for (const line of lines)
      if (b[line[0]] !== '.' && b[line[0]] === b[line[1]] && b[line[1]] === b[line[2]]) return b[line[0]];
    return null;
  };
  function ticTacToeSearch(b, me, op, turn, d) {
    const w = tw(b);
    if (w) return w === me ? 10 - d : d - 10;
    if (!b.includes('.')) return 0;
    let best = turn === me ? -99 : 99;
    for (let i = 0; i < 9; i++)
      if (b[i] === '.') {
        const v = ticTacToeSearch(b.slice(0, i) + turn + b.slice(i + 1), me, op, turn === me ? op : me, d + 1);
        best = turn === me ? Math.max(best, v) : Math.min(best, v);
      }
    return best;
  }
  const winningSquare = (b, ch) => {
    for (let i = 0; i < 9; i++) if (b[i] === '.' && tw(b.slice(0, i) + ch + b.slice(i + 1)) === ch) return i;
    return -1;
  };
  bots.ttt = {
    pick(g, choices, level) {
      const m = by(choices, 'ttt-go');
      if (!m.length) return null;
      const ch = g.x === me ? 'X' : 'O',
        op = ch === 'X' ? 'O' : 'X',
        at = i => m.find(x => +x.ds.i === i) || pk(m);
      if (odds(level, 0, 0.25, 0.7)) {
        let bestIndex = -1,
          bestScore = -999;
        for (const x of m) {
          const i = +x.ds.i,
            v = ticTacToeSearch(g.b.slice(0, i) + ch + g.b.slice(i + 1), ch, op, op, 1) + Math.random() * 0.1;
          if (v > bestScore) {
            bestScore = v;
            bestIndex = i;
          }
        }
        return at(bestIndex);
      }
      if (odds(level, 0.4, 1, 1)) {
        let i = winningSquare(g.b, ch);
        if (i < 0 && odds(level, 1, 0.9, 0.95)) i = winningSquare(g.b, op);
        if (i >= 0) return at(i);
        if (level !== 'easy' && g.b[4] === '.') return at(4);
      }
      return pk(m);
    },
  };

  /* Super Tic Tac Toe: win/block a small board, avoid sending them to a board they can win; Hard looks 2 plies ahead */
  const ultimate = {
    W: s => {
      for (const line of lines)
        if (s[line[0]] !== '.' && s[line[0]] !== 'T' && s[line[0]] === s[line[1]] && s[line[1]] === s[line[2]])
          return s[line[0]];
      return null;
    },
    play(game, i, ch) {
      const k = Math.floor(i / 9),
        c = i % 9,
        b = game.b.slice(0, i) + ch + game.b.slice(i + 1);
      let width = game.W;
      const sm = b.slice(k * 9, k * 9 + 9);
      if (lines.some(line => sm[line[0]] === ch && sm[line[1]] === ch && sm[line[2]] === ch))
        width = width.slice(0, k) + ch + width.slice(k + 1);
      else if (!sm.includes('.')) width = width.slice(0, k) + 'T' + width.slice(k + 1);
      return { b, W: width, next: c };
    },
    moves(s) {
      const al =
        s.next >= 0 && s.W[s.next] === '.'
          ? [s.next]
          : [...s.W].map((x, i) => (x === '.' ? i : -1)).filter(i => i >= 0);
      const out = [];
      for (const k of al) for (let j = 0; j < 9; j++) if (s.b[k * 9 + j] === '.') out.push(k * 9 + j);
      return out;
    },
    score(s, ch, op) {
      const w = ultimate.W(s.W);
      if (w === ch) return 1000;
      if (w === op) return -1000;
      let v = 0;
      for (const line of lines) {
        const a = line.map(i => s.W[i]);
        const count = a.filter(x => x === ch).length,
          o = a.filter(x => x === op).length;
        if (!o) v += count * count * 6;
        if (!count) v -= o * o * 6;
      }
      for (let k = 0; k < 9; k++) {
        if (s.W[k] !== '.') continue;
        const sm = s.b.slice(k * 9, k * 9 + 9);
        for (const line of lines) {
          const a = line.map(i => sm[i]);
          const count = a.filter(x => x === ch).length,
            o = a.filter(x => x === op).length;
          if (!o) v += count * count;
          if (!count) v -= o * o;
        }
      }
      v += [...s.W].filter(x => x === ch).length * 25 - [...s.W].filter(x => x === op).length * 25;
      return v;
    },
    search(s, ch, op, turn, d) {
      if (d === 0 || ultimate.W(s.W) || !s.W.includes('.')) return ultimate.score(s, ch, op);
      const ms = ultimate.moves(s);
      if (!ms.length) return ultimate.score(s, ch, op);
      let best = turn === ch ? -1e9 : 1e9;
      for (const i of ms) {
        const n = ultimate.play(s, i, turn),
          v = ultimate.search(n, ch, op, turn === ch ? op : ch, d - 1);
        best = turn === ch ? Math.max(best, v) : Math.min(best, v);
      }
      return best;
    },
  };
  bots.uttt = {
    pick(g, choices, level) {
      const m = by(choices, 'uttt-go');
      if (!m.length) return null;
      if (level === 'easy' && odds(level, 0.6, 0, 0)) return pk(m);
      const ch = g.x === me ? 'X' : 'O',
        op = ch === 'X' ? 'O' : 'X',
        d = level === 'hard' ? 3 : 1;
      let best = null,
        bestScore = -1e9;
      for (const x of m) {
        const n = ultimate.play(g, +x.ds.i, ch),
          v = ultimate.search(n, ch, op, op, d) + Math.random() * 3;
        if (v > bestScore) {
          bestScore = v;
          best = x;
        }
      }
      return best;
    },
  };

  /* Connect 4: negamax with alpha-beta; looks 1 / 2 / 3 drops ahead, and Medium and Hard miss something now and then */
  const connectFour = {
    win(b, ch) {
      for (let r = 0; r < 6; r++)
        for (let c = 0; c < 7; c++) {
          if (b[r * 7 + c] !== ch) continue;
          for (const [dr, dc] of [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1],
          ]) {
            let n = 1;
            for (let i = 1; i < 4; i++) {
              const rr = r + dr * i,
                cc = c + dc * i;
              if (rr < 0 || rr > 5 || cc < 0 || cc > 6 || b[rr * 7 + cc] !== ch) break;
              n++;
            }
            if (n === 4) return true;
          }
        }
      return false;
    },
    drop(b, col, ch) {
      for (let r = 5; r >= 0; r--)
        if (b[r * 7 + col] === '.') return b.slice(0, r * 7 + col) + ch + b.slice(r * 7 + col + 1);
      return null;
    },
    ev(b, ch, op) {
      let v = 0;
      const W = a => {
        const count = a.filter(x => x === ch).length,
          o = a.filter(x => x === op).length;
        if (count && o) return 0;
        if (count === 3) return 5;
        if (count === 2) return 2;
        if (o === 3) return -6;
        if (o === 2) return -2;
        return 0;
      };
      for (let r = 0; r < 6; r++)
        for (let c = 0; c < 7; c++)
          for (const [dr, dc] of [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1],
          ]) {
            const a = [];
            for (let i = 0; i < 4; i++) {
              const rr = r + dr * i,
                cc = c + dc * i;
              if (rr < 0 || rr > 5 || cc < 0 || cc > 6) {
                a.length = 0;
                break;
              }
              a.push(b[rr * 7 + cc]);
            }
            if (a.length === 4) v += W(a);
          }
      for (let r = 0; r < 6; r++) {
        if (b[r * 7 + 3] === ch) v += 3;
        else if (b[r * 7 + 3] === op) v -= 3;
      }
      return v;
    },
    nm(b, ch, op, d, al, be) {
      if (connectFour.win(b, op)) return -10000 - d;
      if (!b.includes('.')) return 0;
      if (d === 0) return connectFour.ev(b, ch, op);
      let best = -1e9;
      for (const col of [3, 2, 4, 1, 5, 0, 6]) {
        const n = connectFour.drop(b, col, ch);
        if (!n) continue;
        const v = -connectFour.nm(n, op, ch, d - 1, -be, -al);
        if (v > best) best = v;
        if (v > al) al = v;
        if (al >= be) break;
      }
      return best;
    },
  };
  bots.c4 = {
    pick(game, choices, level) {
      const m = by(choices, 'c4-drop');
      if (!m.length) return null;
      const ch = me === 'p1' ? '1' : '2',
        op = ch === '1' ? '2' : '1',
        d = odds(level, 1, 0.3, 0.12) ? 1 : level === 'hard' ? 3 : 2,
        blur = level === 'med' ? 16 : 8; // how roughly it judges a board where nobody has won yet
      if (odds(level, 0.45, 0, 0)) return pk(m);
      let best = [],
        bestScore = -1e9;
      for (const x of m) {
        const n = connectFour.drop(game.board, +x.ds.c, ch);
        if (!n) continue;
        const v = connectFour.win(n, ch)
          ? 1e6
          : -connectFour.nm(n, op, ch, d - 1, -1e9, 1e9) + (Math.random() - 0.5) * blur;
        if (v > bestScore + 0.5) {
          bestScore = v;
          best = [x];
        } else if (Math.abs(v - bestScore) <= 0.5) best.push(x);
      }
      return pk(best) || pk(m);
    },
  };

  /* Mancala: greedy on Medium (store gain, extra turns, captures), a look 2 moves ahead on Hard */
  const mancalaScore = (b, me) => (me === 'p1' ? b[6] - b[13] : b[13] - b[6]);
  function mancalaSearch(b, who, me, d) {
    const pits = who === 'p1' ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12];
    const ms = pits.filter(pit => b[pit] > 0);
    if (d === 0 || !ms.length) return mancalaScore(b, me);
    let best = who === me ? -1e9 : 1e9;
    for (const i of ms) {
      const r = sowPits(b, i, who);
      const v = r.done
        ? mancalaScore(r.b, me) * 10
        : mancalaSearch(r.b, r.extra ? who : who === 'p1' ? 'p2' : 'p1', me, d - 1);
      best = who === me ? Math.max(best, v) : Math.min(best, v);
    }
    return best;
  }
  bots.mancala = {
    pick(game, choices, level) {
      const m = by(choices, 'mancala-go');
      if (!m.length) return null;
      if (level === 'easy' && odds(level, 0.5, 0, 0)) return pk(m);
      const d = level === 'hard' ? 2 : 1;
      let best = [],
        bestScore = -1e9;
      for (const x of m) {
        const i = +x.ds.i;
        if (!game.b[i]) continue;
        const r = sowPits(game.b, i, me);
        let v = r.done
          ? mancalaScore(r.b, me) * 10
          : r.extra && d > 1
            ? mancalaSearch(r.b, me, me, d)
            : mancalaSearch(r.b, r.extra ? me : other(me), me, d - 1);
        if (level !== 'hard') v += (r.extra ? 2 : 0) + (r.cap || 0) * 0.5 + Math.random() * (level === 'med' ? 3 : 0);
        else v += Math.random() * 2.5;
        if (v > bestScore + 0.01) {
          bestScore = v;
          best = [x];
        } else if (Math.abs(v - bestScore) <= 0.01) best.push(x);
      }
      return pk(best) || pk(m);
    },
  };

  /* Dots & Boxes: take any box; avoid drawing a third side (Easy often forgets); Hard gives away the smallest chain */
  const dt = {
    sides: (br, bc) => [`h-${br}-${bc}`, `h-${br + 1}-${bc}`, `v-${br}-${bc}`, `v-${br}-${bc + 1}`],
    boxesOf(k, n) {
      const [d, x, y] = k.split('-'),
        r = +x,
        c = +y;
      return (
        d === 'h'
          ? [
              [r - 1, c],
              [r, c],
            ]
          : [
              [r, c - 1],
              [r, c],
            ]
      ).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n);
    },
    cnt: (L, br, bc) => dt.sides(br, bc).filter(side => L[side]).length,
    gives(lines, k, n) {
      return dt.boxesOf(k, n).some(([a, b]) => dt.cnt(lines, a, b) === 2);
    },
    takes(lines, k, n) {
      return dt.boxesOf(k, n).filter(([a, b]) => dt.cnt(lines, a, b) === 3).length;
    },
    chain(L0, k, n) {
      // how many boxes the other side could then take in a row
      const L = { ...L0, [k]: 1 };
      let n0 = 0,
        go = true;
      while (go) {
        go = false;
        for (let a = 0; a < n; a++)
          for (let b = 0; b < n; b++) {
            if (dt.cnt(L, a, b) === 3) {
              const side = dt.sides(a, b).find(side => !L[side]);
              L[side] = 1;
              n0++;
              go = true;
            }
          }
      }
      return n0;
    },
  };
  bots.dots = {
    pick(game, choices, level) {
      const m = by(choices, 'dots-line');
      if (!m.length) return null;
      const lines = game.lines || {},
        n = game.n;
      const take = m.filter(x => dt.takes(lines, x.ds.k, n) > 0);
      if (take.length && odds(level, 0.8, 1, 1)) return pk(take);
      if (odds(level, 0.12, 0.05, 0)) return pk(m);
      const safe = m.filter(x => !dt.gives(lines, x.ds.k, n));
      if (safe.length) return pk(safe);
      if (level !== 'hard') return pk(m);
      let best = [],
        bestScore = 1e9;
      for (const x of m) {
        const v = dt.chain(lines, x.ds.k, n);
        if (v < bestScore) {
          bestScore = v;
          best = [x];
        } else if (v === bestScore) best.push(x);
      }
      return pk(best);
    },
  };

  /* Memory Match: the bot remembers cards it has seen (Easy 30%, Medium 55%, Hard 80%) */
  bots.memory = {
    think: 800,
    wait: game => {
      try {
        return mmPeekOn(game);
      } catch (_) {
        return false;
      }
    },
    seen(game, state) {
      const keep = { easy: 0.3, med: 0.55, hard: 0.8 }[state.lv || 'med'];
      state.k = state.k || {};
      const look = i => {
        // one try per look: a card it did not take in stays unknown until it is turned up again
        const when = i + '.' + (game.miss ? game.miss.k : Object.keys(game.got || {}).length);
        if (state.k[i] != null || (state.tried = state.tried || {})[when]) return;
        state.tried[when] = 1;
        if (Math.random() < keep) state.k[i] = game.cards[i];
      };
      (game.up || []).forEach(look);
      if (game.miss && game.miss.c) game.miss.c.forEach(look);
      if (game.miss && game.miss.k && state.mk !== game.miss.k) {
        state.mk = game.miss.k;
      }
    },
    pick(game, choices, level, state) {
      state.lv = level;
      bots.memory.seen(game, state);
      const m = by(choices, 'memory-flip');
      if (!m.length) return null;
      const got = game.got || {},
        up = game.up || [],
        open = m.map(x => +x.ds.i).filter(i => !got[i] && !up.includes(i)),
        at = i => m.find(x => +x.ds.i === i);
      const known = open.filter(i => state.k[i] != null);
      if (up.length === 1) {
        const card = game.cards[up[0]];
        const mate = known.find(i => state.k[i] === card && i !== up[0]);
        if (mate != null) return at(mate);
        const un = open.filter(i => state.k[i] == null && i !== up[0]);
        return at(pk(un.length ? un : open.filter(i => i !== up[0])));
      }
      for (const i of known) for (const j of known) if (i < j && state.k[i] === state.k[j]) return at(i);
      const un = open.filter(i => state.k[i] == null);
      return at(pk(un.length ? un : open));
    },
  };

  /* Chutes and Ladders: nothing to choose, just spin */
  bots.slides = {
    lv: false,
    think: 1100,
    wait: game => {
      try {
        const A = LADDER_MOTION[game.id];
        return !!(A && !A.done);
      } catch (_) {
        return false;
      }
    },
    pick: (game, choices) => by(choices, 'slides-spin')[0] || null,
  };

  /* Rock Paper Scissors: Easy random, Medium leans on what you threw last, Hard plays what beats your favourite */
  bots.rps = {
    think: 700,
    also: game => !game['pk' + me],
    pick(game, choices, level, state) {
      const m = by(choices, 'rps-pick');
      if (!m.length) return null;
      const beat = { rock: 'paper', paper: 'scissors', scissors: 'rock' };
      const at = k => m.find(x => x.ds.k === k) || pk(m);
      const H = (game.hist || game.rounds || []).map(r => r && r[other(me)]).filter(Boolean);
      const last = H[H.length - 1];
      if (level === 'easy' || !last || odds(level, 1, 0.45, 0.3)) return pk(m);
      if (level === 'med') return at(beat[last]);
      const frequency = {};
      H.forEach(k => (frequency[k] = (frequency[k] || 0) + 1));
      const fav = Object.keys(frequency).sort((a, b) => frequency[b] - frequency[a])[0];
      return at(beat[fav]);
    },
  };

  /* Don't Break the Ice: Hard and Medium tap blocks that hold the least up */
  bots.ice = {
    think: 1000,
    noCands: true,
    pick(game, choices, level) {
      const m = Object.keys(game.ice)
        .filter(k => k !== 'C' && game.ice[k] === 1)
        .map(k => ({ a: 'ice-tap', ds: { k } }));
      if (!m.length) return null;
      if (level === 'easy') return pk(m);
      const tries = level === 'hard' ? 24 : 8;
      let best = [],
        bestScore = 1e9;
      for (const x of m) {
        let bad = 0;
        for (let n = 0; n < tries; n++) {
          attempt(() => {
            const r = iceTapSquare(game.ice, x.ds.k, Math.random);
            if (r.b.C !== 1) bad += 100;
            bad += r.fell.length;
          });
        }
        if (bad < bestScore) {
          bestScore = bad;
          best = [x];
        } else if (bad === bestScore) best.push(x);
      }
      return pk(best);
    },
  };

  /*
   * Go Fish: Easy asks for anything. Hard remembers what was asked: who asks for a number holds it, who
   * was just asked for one has none left. Medium remembers half of the time.
   */
  /* how likely the other player holds this number, from what both have seen */
  function likelyHeld(game, rank, mine) {
    const opp = other(me),
      log = game.log || []; // newest first
    let drawn = 0; // cards they took since we last heard about this number
    for (const entry of log) {
      if (entry.by === opp && entry.r === rank) return entry.book === rank ? 0 : 1;
      if (entry.by === me && entry.r === rank) break;
      if (entry.by === opp) drawn += (entry.got?.length || 0) + (entry.f ? 1 : 0);
    }
    const askedBefore = log.some(entry => entry.by === me && entry.r === rank),
      theirs = game.hands[opp].length,
      unseen = theirs + game.deck.length,
      couldBe = askedBefore ? Math.min(drawn, theirs) : theirs;
    return unseen ? 1 - (1 - couldBe / unseen) ** (4 - mine) : 0;
  }
  bots.fish = {
    think: 1200,
    pick(game, choices, level) {
      const moves = by(choices, 'fish-ask');
      if (!moves.length) return null;
      if (odds(level, 1, 0.6, 0)) return pk(moves);
      let best = null,
        most = -1;
      for (const move of moves) {
        const mine = game.hands[me].filter(card => rankOf(card) === move.ds.r).length,
          worth = likelyHeld(game, move.ds.r, mine) * (1 + mine) + Math.random() * 0.05;
        if (worth > most) [best, most] = [move, worth];
      }
      return best;
    },
  };
})();
