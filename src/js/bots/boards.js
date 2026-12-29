/*
 * bots, Tic Tac Toe, Super Tic Tac Toe, Connect 4, Mancala, Dots & Boxes, Memory Match, Chutes and
 * Ladders, Rock Paper Scissors, Don't Break the Ice, Go Fish. Easy = loose, Medium = sensible, Hard =
 * strong.
 */
(() => {
  const B = VB.B,
    pk = VB.pickR;
  const by = (c, a) => c.filter(x => x.a === a);
  const odds = (lv, e, m, h) => Math.random() < (lv === 'easy' ? e : lv === 'med' ? m : h);

  /* Tic Tac Toe: nearly perfect on Hard (it slips now and then, so it can be beaten), wins/blocks on Medium, mostly random on Easy */
  const TL = [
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
    for (const l of TL) if (b[l[0]] !== '.' && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return b[l[0]];
    return null;
  };
  function tMM(b, me, op, turn, d) {
    const w = tw(b);
    if (w) return w === me ? 10 - d : d - 10;
    if (!b.includes('.')) return 0;
    let best = turn === me ? -99 : 99;
    for (let i = 0; i < 9; i++)
      if (b[i] === '.') {
        const v = tMM(b.slice(0, i) + turn + b.slice(i + 1), me, op, turn === me ? op : me, d + 1);
        best = turn === me ? Math.max(best, v) : Math.min(best, v);
      }
    return best;
  }
  const tWinAt = (b, ch) => {
    for (let i = 0; i < 9; i++) if (b[i] === '.' && tw(b.slice(0, i) + ch + b.slice(i + 1)) === ch) return i;
    return -1;
  };
  B.ttt = {
    pick(g, c, lv) {
      const m = by(c, 'ttt-go');
      if (!m.length) return null;
      const ch = g.x === me ? 'X' : 'O',
        op = ch === 'X' ? 'O' : 'X',
        at = i => m.find(x => +x.ds.i === i) || pk(m);
      if (odds(lv, 0, 0.25, 0.7)) {
        let bi = -1,
          bv = -999;
        for (const x of m) {
          const i = +x.ds.i,
            v = tMM(g.b.slice(0, i) + ch + g.b.slice(i + 1), ch, op, op, 1) + Math.random() * 0.1;
          if (v > bv) {
            bv = v;
            bi = i;
          }
        }
        return at(bi);
      }
      if (odds(lv, 0.4, 1, 1)) {
        let i = tWinAt(g.b, ch);
        if (i < 0 && odds(lv, 1, 0.9, 0.95)) i = tWinAt(g.b, op);
        if (i >= 0) return at(i);
        if (lv !== 'easy' && g.b[4] === '.') return at(4);
      }
      return pk(m);
    },
  };

  /* Super Tic Tac Toe: win/block a small board, avoid sending them to a board they can win; Hard looks 2 plies ahead */
  const ut = {
    W: s => {
      for (const l of TL)
        if (s[l[0]] !== '.' && s[l[0]] !== 'T' && s[l[0]] === s[l[1]] && s[l[1]] === s[l[2]]) return s[l[0]];
      return null;
    },
    play(g, i, ch) {
      const k = Math.floor(i / 9),
        c = i % 9,
        b = g.b.slice(0, i) + ch + g.b.slice(i + 1);
      let W = g.W;
      const sm = b.slice(k * 9, k * 9 + 9);
      if (TL.some(l => sm[l[0]] === ch && sm[l[1]] === ch && sm[l[2]] === ch)) W = W.slice(0, k) + ch + W.slice(k + 1);
      else if (!sm.includes('.')) W = W.slice(0, k) + 'T' + W.slice(k + 1);
      return { b, W, next: c };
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
      const w = ut.W(s.W);
      if (w === ch) return 1000;
      if (w === op) return -1000;
      let v = 0;
      for (const l of TL) {
        const a = l.map(i => s.W[i]);
        const m = a.filter(x => x === ch).length,
          o = a.filter(x => x === op).length;
        if (!o) v += m * m * 6;
        if (!m) v -= o * o * 6;
      }
      for (let k = 0; k < 9; k++) {
        if (s.W[k] !== '.') continue;
        const sm = s.b.slice(k * 9, k * 9 + 9);
        for (const l of TL) {
          const a = l.map(i => sm[i]);
          const m = a.filter(x => x === ch).length,
            o = a.filter(x => x === op).length;
          if (!o) v += m * m;
          if (!m) v -= o * o;
        }
      }
      v += [...s.W].filter(x => x === ch).length * 25 - [...s.W].filter(x => x === op).length * 25;
      return v;
    },
    search(s, ch, op, turn, d) {
      if (d === 0 || ut.W(s.W) || !s.W.includes('.')) return ut.score(s, ch, op);
      const ms = ut.moves(s);
      if (!ms.length) return ut.score(s, ch, op);
      let best = turn === ch ? -1e9 : 1e9;
      for (const i of ms) {
        const n = ut.play(s, i, turn),
          v = ut.search(n, ch, op, turn === ch ? op : ch, d - 1);
        best = turn === ch ? Math.max(best, v) : Math.min(best, v);
      }
      return best;
    },
  };
  B.uttt = {
    pick(g, c, lv) {
      const m = by(c, 'uttt-go');
      if (!m.length) return null;
      if (lv === 'easy' && odds(lv, 0.6, 0, 0)) return pk(m);
      const ch = g.x === me ? 'X' : 'O',
        op = ch === 'X' ? 'O' : 'X',
        d = lv === 'hard' ? 3 : 1;
      let best = null,
        bv = -1e9;
      for (const x of m) {
        const n = ut.play(g, +x.ds.i, ch),
          v = ut.search(n, ch, op, op, d) + Math.random() * 3;
        if (v > bv) {
          bv = v;
          best = x;
        }
      }
      return best;
    },
  };

  /* Connect 4: negamax with alpha-beta; looks 1 / 2 / 3 drops ahead, and Medium and Hard miss something now and then */
  const c4 = {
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
        const m = a.filter(x => x === ch).length,
          o = a.filter(x => x === op).length;
        if (m && o) return 0;
        if (m === 3) return 5;
        if (m === 2) return 2;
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
      if (c4.win(b, op)) return -10000 - d;
      if (!b.includes('.')) return 0;
      if (d === 0) return c4.ev(b, ch, op);
      let best = -1e9;
      for (const col of [3, 2, 4, 1, 5, 0, 6]) {
        const n = c4.drop(b, col, ch);
        if (!n) continue;
        const v = -c4.nm(n, op, ch, d - 1, -be, -al);
        if (v > best) best = v;
        if (v > al) al = v;
        if (al >= be) break;
      }
      return best;
    },
  };
  B.c4 = {
    pick(g, c, lv) {
      const m = by(c, 'c4-drop');
      if (!m.length) return null;
      const ch = me === 'p1' ? '1' : '2',
        op = ch === '1' ? '2' : '1',
        d = odds(lv, 1, 0.3, 0.12) ? 1 : lv === 'hard' ? 3 : 2,
        blur = lv === 'med' ? 16 : 8; // how roughly it judges a board where nobody has won yet
      if (odds(lv, 0.45, 0, 0)) return pk(m);
      let best = [],
        bv = -1e9;
      for (const x of m) {
        const n = c4.drop(g.board, +x.ds.c, ch);
        if (!n) continue;
        const v = c4.win(n, ch) ? 1e6 : -c4.nm(n, op, ch, d - 1, -1e9, 1e9) + (Math.random() - 0.5) * blur;
        if (v > bv + 0.5) {
          bv = v;
          best = [x];
        } else if (Math.abs(v - bv) <= 0.5) best.push(x);
      }
      return pk(best) || pk(m);
    },
  };

  /* Mancala: greedy on Medium (store gain, extra turns, captures), a look 2 moves ahead on Hard */
  const mcEv = (b, me) => (me === 'p1' ? b[6] - b[13] : b[13] - b[6]);
  function mcMM(b, who, me, d) {
    const pits = who === 'p1' ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12];
    const ms = pits.filter(i => b[i] > 0);
    if (d === 0 || !ms.length) return mcEv(b, me);
    let best = who === me ? -1e9 : 1e9;
    for (const i of ms) {
      const r = mcSow(b, i, who);
      const v = r.done ? mcEv(r.b, me) * 10 : mcMM(r.b, r.extra ? who : who === 'p1' ? 'p2' : 'p1', me, d - 1);
      best = who === me ? Math.max(best, v) : Math.min(best, v);
    }
    return best;
  }
  B.mancala = {
    pick(g, c, lv) {
      const m = by(c, 'mancala-go');
      if (!m.length) return null;
      if (lv === 'easy' && odds(lv, 0.5, 0, 0)) return pk(m);
      const d = lv === 'hard' ? 2 : 1;
      let best = [],
        bv = -1e9;
      for (const x of m) {
        const i = +x.ds.i;
        if (!g.b[i]) continue;
        const r = mcSow(g.b, i, me);
        let v = r.done
          ? mcEv(r.b, me) * 10
          : r.extra && d > 1
            ? mcMM(r.b, me, me, d)
            : mcMM(r.b, r.extra ? me : other(me), me, d - 1);
        if (lv !== 'hard') v += (r.extra ? 2 : 0) + (r.cap || 0) * 0.5 + Math.random() * (lv === 'med' ? 3 : 0);
        else v += Math.random() * 2.5;
        if (v > bv + 0.01) {
          bv = v;
          best = [x];
        } else if (Math.abs(v - bv) <= 0.01) best.push(x);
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
    cnt: (L, br, bc) => dt.sides(br, bc).filter(s => L[s]).length,
    gives(L, k, n) {
      return dt.boxesOf(k, n).some(([a, b]) => dt.cnt(L, a, b) === 2);
    },
    takes(L, k, n) {
      return dt.boxesOf(k, n).filter(([a, b]) => dt.cnt(L, a, b) === 3).length;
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
              const s = dt.sides(a, b).find(x => !L[x]);
              L[s] = 1;
              n0++;
              go = true;
            }
          }
      }
      return n0;
    },
  };
  B.dots = {
    pick(g, c, lv) {
      const m = by(c, 'dots-line');
      if (!m.length) return null;
      const L = g.lines || {},
        n = g.n;
      const take = m.filter(x => dt.takes(L, x.ds.k, n) > 0);
      if (take.length && odds(lv, 0.8, 1, 1)) return pk(take);
      if (odds(lv, 0.12, 0.05, 0)) return pk(m);
      const safe = m.filter(x => !dt.gives(L, x.ds.k, n));
      if (safe.length) return pk(safe);
      if (lv !== 'hard') return pk(m);
      let best = [],
        bv = 1e9;
      for (const x of m) {
        const v = dt.chain(L, x.ds.k, n);
        if (v < bv) {
          bv = v;
          best = [x];
        } else if (v === bv) best.push(x);
      }
      return pk(best);
    },
  };

  /* Memory Match: the bot remembers cards it has seen (Easy 30%, Medium 55%, Hard 80%) */
  B.memory = {
    think: 800,
    wait: g => {
      try {
        return mmPeekOn(g);
      } catch (_) {
        return false;
      }
    },
    seen(g, S) {
      const keep = { easy: 0.3, med: 0.55, hard: 0.8 }[S.lv || 'med'];
      S.k = S.k || {};
      const look = i => {
        // one try per look: a card it did not take in stays unknown until it is turned up again
        const when = i + '.' + (g.miss ? g.miss.k : Object.keys(g.got || {}).length);
        if (S.k[i] != null || (S.tried = S.tried || {})[when]) return;
        S.tried[when] = 1;
        if (Math.random() < keep) S.k[i] = g.cards[i];
      };
      (g.up || []).forEach(look);
      if (g.miss && g.miss.c) g.miss.c.forEach(look);
      if (g.miss && g.miss.k && S.mk !== g.miss.k) {
        S.mk = g.miss.k;
      }
    },
    pick(g, c, lv, S) {
      S.lv = lv;
      B.memory.seen(g, S);
      const m = by(c, 'memory-flip');
      if (!m.length) return null;
      const got = g.got || {},
        up = g.up || [],
        open = m.map(x => +x.ds.i).filter(i => !got[i] && !up.includes(i)),
        at = i => m.find(x => +x.ds.i === i);
      const known = open.filter(i => S.k[i] != null);
      if (up.length === 1) {
        const f = g.cards[up[0]];
        const mate = known.find(i => S.k[i] === f && i !== up[0]);
        if (mate != null) return at(mate);
        const un = open.filter(i => S.k[i] == null && i !== up[0]);
        return at(pk(un.length ? un : open.filter(i => i !== up[0])));
      }
      for (const i of known) for (const j of known) if (i < j && S.k[i] === S.k[j]) return at(i);
      const un = open.filter(i => S.k[i] == null);
      return at(pk(un.length ? un : open));
    },
  };

  /* Chutes and Ladders: nothing to choose, just spin */
  B.slides = {
    lv: false,
    think: 1100,
    wait: g => {
      try {
        const A = SL_ANIM[g.id];
        return !!(A && !A.done);
      } catch (_) {
        return false;
      }
    },
    pick: (g, c) => by(c, 'slides-spin')[0] || null,
  };

  /* Rock Paper Scissors: Easy random, Medium leans on what you threw last, Hard plays what beats your favourite */
  B.rps = {
    think: 700,
    also: g => !g['pk' + me],
    pick(g, c, lv, S) {
      const m = by(c, 'rps-pick');
      if (!m.length) return null;
      const beat = { rock: 'paper', paper: 'scissors', scissors: 'rock' };
      const at = k => m.find(x => x.ds.k === k) || pk(m);
      const H = (g.hist || g.rounds || []).map(r => r && r[other(me)]).filter(Boolean);
      const last = H[H.length - 1];
      if (lv === 'easy' || !last || odds(lv, 1, 0.45, 0.3)) return pk(m);
      if (lv === 'med') return at(beat[last]);
      const f = {};
      H.forEach(k => (f[k] = (f[k] || 0) + 1));
      const fav = Object.keys(f).sort((a, b) => f[b] - f[a])[0];
      return at(beat[fav]);
    },
  };

  /* Don't Break the Ice: Hard and Medium tap blocks that hold the least up */
  B.ice = {
    think: 1000,
    noCands: true,
    pick(g, c, lv) {
      const m = Object.keys(g.ice)
        .filter(k => k !== 'C' && g.ice[k] === 1)
        .map(k => ({ a: 'ice-tap', ds: { k } }));
      if (!m.length) return null;
      if (lv === 'easy') return pk(m);
      const tries = lv === 'hard' ? 24 : 8;
      let best = [],
        bv = 1e9;
      for (const x of m) {
        let bad = 0;
        for (let n = 0; n < tries; n++) {
          try {
            const r = iceTapSq(g.ice, x.ds.k, Math.random);
            if (r.b.C !== 1) bad += 100;
            bad += r.fell.length;
          } catch (e) {
            report(e);
          }
        }
        if (bad < bv) {
          bv = bad;
          best = [x];
        } else if (bad === bv) best.push(x);
      }
      return pk(best);
    },
  };

  /* Go Fish: Medium/Hard ask for ranks you asked for (you must have them) and the rank they hold most of */
  B.fish = {
    think: 1200,
    pick(g, c, lv) {
      const m = by(c, 'fish-ask');
      if (!m.length) return null;
      if (lv === 'easy') return pk(m);
      const opp = other(me),
        at = r => m.find(x => x.ds.r === r);
      const mine = {};
      (g.hands[me] || []).forEach(cd => {
        const r = rankOf(cd);
        mine[r] = (mine[r] || 0) + 1;
      });
      const theyAsked = (g.log || []).filter(e => e.by === opp && !e.got?.length).map(e => e.r);
      if (lv === 'hard') {
        const want = (g.log || [])
          .filter(e => e.by === opp)
          .map(e => e.r)
          .find(
            r =>
              mine[r] &&
              !(g.log || []).some(
                e => e.by === me && e.r === r && e.t > ((g.log || []).find(x => x.by === opp && x.r === r) || {}).t,
              ),
          );
        if (want && at(want)) return at(want);
      }
      const ranks = m.map(x => x.ds.r).sort((a, b) => (mine[b] || 0) - (mine[a] || 0));
      if (theyAsked.length && odds(lv, 0, 0.4, 0.7)) {
        const r = theyAsked.find(r => at(r));
        if (r) return at(r);
      }
      return at(ranks[0]) || pk(m);
    },
  };
})();
