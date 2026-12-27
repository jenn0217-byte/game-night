/* bots, Candy Land, Sorry!, Sea Battle, Guess Who?, Bingo, Hangman */
(() => {
  const B = VB.B,
    pk = VB.pickR;
  const by = (c, a) => c.filter(x => x.a === a);
  const odds = (lv, e, m, h) => Math.random() < (lv === 'easy' ? e : lv === 'med' ? m : h);

  /* Candy Land: pick a pawn, then draw. Pure luck, so one level */
  B.trail = {
    lv: false,
    think: 1100,
    pick(g, c) {
      if (g.status === 'setup') return pk(by(c, 'trail-pawn'));
      return by(c, 'trail-draw')[0] || null;
    },
  };

  /* Sorry!: draw, then choose among the card's moves. Medium/Hard score each move (progress, bumps, home, safety) */
  const rhScore = (pw, side, oside) => {
    const v = x => (x === 105 ? 140 : x < 0 ? 0 : x >= 100 ? 110 + x : x);
    let s = 0;
    pw[side].forEach(x => (s += v(x)));
    pw[oside].forEach(x => (s -= v(x) * 0.8));
    return s;
  };
  B.race = {
    think: 1000,
    wait: () => {
      try {
        return !!RH_MOVE.run;
      } catch (_) {
        return false;
      }
    },
    pick(g, c, lv) {
      if (g.card == null) {
        const d = by(c, 'race-draw')[0];
        return d || null;
      }
      const pass = by(c, 'race-pass')[0];
      const O = ui.g.rhOpts || [];
      const real = O.map((o, i) => ({ o, i })).filter(x => !x.o.skip);
      if (!real.length) return pass || by(c, 'race-move')[0] || null;
      if (lv === 'easy' && odds(lv, 0.6, 0, 0)) return { a: 'race-move', ds: { o: String(pk(real).i) } };
      const side = me === rhRed(g) ? 'p1' : 'p2',
        oside = side === 'p1' ? 'p2' : 'p1';
      let best = [],
        bv = -1e9;
      for (const { o, i } of real) {
        let pw = { [side]: [...g.pawns[me]], [oside]: [...g.pawns[other(me)]] };
        try {
          if (o.swap) {
            const [a, b] = o.swap,
              mv = pw[side][a],
              ov = pw[oside][b];
            pw[oside][b] = mv;
            const r = rhApply(pw, side, a, ov);
            pw = r.pw;
            pw[oside][b] = pw[oside][b] === ov ? mv : pw[oside][b];
          } else
            for (const [a, d] of o.moves) {
              const r = rhApply(pw, side, a, d);
              pw = r.pw;
            }
        } catch (_) {
          continue;
        }
        const v = rhScore(pw, side, oside) + Math.random() * (lv === 'hard' ? 0.5 : 6);
        if (v > bv) {
          bv = v;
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
  function sbBotFire(g, lv) {
    const N = g.n || 10,
      opp = other(me),
      mine = g.shots[me] || {},
      oppF = g.fleet[opp] || [],
      sunk = sbSunk(oppF, mine),
      dead = new Set();
    oppF.forEach((s, j) => {
      if (sunk[j]) {
        s.forEach(x => dead.add(x));
        sbAround(s).forEach(x => dead.add(x));
      }
    });
    const free = [];
    for (let i = 0; i < N * N; i++) if (mine[i] == null && !dead.has(i)) free.push(i);
    if (!free.length) {
      for (let i = 0; i < N * N; i++) if (mine[i] == null) free.push(i);
    }
    if (lv === 'easy' && Math.random() < 0.75) return pk(free);
    const hits = Object.keys(mine)
      .map(Number)
      .filter(i => mine[i] === 1 && !dead.has(i));
    if (hits.length) {
      const rc = i => [Math.floor(i / N), i % N],
        ok = (r, c) => r >= 0 && c >= 0 && r < N && c < N && free.includes(r * N + c);
      let cand = [];
      if (hits.length > 1) {
        const [r0, c0] = rc(hits[0]),
          [r1, c1] = rc(hits[1]);
        const hz = r0 === r1;
        const line = hits.map(rc).sort((a, b) => (hz ? a[1] - b[1] : a[0] - b[0]));
        const a = line[0],
          b = line[line.length - 1];
        if (hz) {
          if (ok(a[0], a[1] - 1)) cand.push(a[0] * N + a[1] - 1);
          if (ok(b[0], b[1] + 1)) cand.push(b[0] * N + b[1] + 1);
        } else {
          if (ok(a[0] - 1, a[1])) cand.push((a[0] - 1) * N + a[1]);
          if (ok(b[0] + 1, b[1])) cand.push((b[0] + 1) * N + b[1]);
        }
      }
      if (!cand.length)
        for (const h of hits) {
          const [r, c] = rc(h);
          for (const [dr, dc] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            if (ok(r + dr, c + dc)) cand.push((r + dr) * N + c + dc);
        }
      if (cand.length) return pk(cand);
    }
    if (lv === 'hard') {
      /* how many ways a still-floating ship could cover each free square */ const left = oppF
          .filter((s, j) => !sunk[j])
          .map(s => s.length),
        fs = new Set(free),
        cnt = {};
      for (const L of left)
        for (let r = 0; r < N; r++)
          for (let c = 0; c < N; c++)
            for (const h of [0, 1]) {
              const cells = [];
              for (let k = 0; k < L; k++) {
                const rr = h ? r : r + k,
                  cc = h ? c + k : c;
                if (rr >= N || cc >= N || !fs.has(rr * N + cc)) {
                  cells.length = 0;
                  break;
                }
                cells.push(rr * N + cc);
              }
              cells.forEach(x => (cnt[x] = (cnt[x] || 0) + 1));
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
    const par = free.filter(i => (Math.floor(i / N) + (i % N)) % 2 === 0);
    return pk(par.length ? par : free);
  }
  B.battle = {
    think: 1100,
    pick(g, c, lv) {
      if (g.status === 'setup') return { a: 'battle-ready', ds: {} };
      if (g.status !== 'active' || g.turn !== me) return null;
      sbSet(g.n || 10);
      const i = sbBotFire(g, lv);
      if (i == null) return null;
      return {
        fn: async gg => {
          sbSet(gg.n || 10);
          const opp = other(me),
            oppF = gg.fleet[opp];
          if ((gg.shots[me] || {})[i] != null) return;
          const hit = oppF.some(s => s.includes(i)),
            shots = { ...(gg.shots[me] || {}), [i]: hit ? 1 : 0 },
            sunk = sbSunk(oppF, shots),
            was = sbSunk(oppF, gg.shots[me] || {});
          const k = sunk.findIndex((v, j) => v && !was[j]),
            coord = sbCoord(i);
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
          await store.update(gg.id, patch);
        },
      };
    },
  };

  /* Guess Who?: asks the question that splits the faces still standing best (Hard), a sensible one (Medium) or any (Easy) */
  B.who = {
    think: 1300,
    pick(g, c, lv, S) {
      whoUse(g);
      const opp = other(me);
      /* answer first, truthfully */ if (g.pend) {
        if (g.pend.by === me) return null;
        const mt = WHO[g.secret[me]],
          yes = WHO_Q[g.pend.q] ? !!WHO_Q[g.pend.q][1](mt) : Math.random() < 0.5;
        return { a: 'who-ans', ds: { a: yes ? '1' : '0' } };
      }
      const mineQ = (g.asked || []).filter(x => x.by === me).map(x => x.q);
      let alive = WHO.map((w, i) => i);
      for (const x of (g.asked || []).filter(x => x && x.by === me && x.a != null && WHO_Q[x.q])) {
        const a = !!x.a;
        alive = alive.filter(i => !!WHO_Q[x.q][1](WHO[i]) === a);
      }
      /* Easy sometimes forgets an answer */
      if (lv === 'easy' && S.alive) alive = S.alive.filter(i => alive.includes(i) || Math.random() < 0.3);
      S.alive = alive;
      const down = {};
      WHO.forEach((w, i) => {
        if (!alive.includes(i)) down[i] = 1;
      });
      if (
        alive.length === 1 ||
        (lv === 'easy' && alive.length <= 3 && Math.random() < 0.5) ||
        (lv === 'med' && alive.length === 2 && Math.random() < 0.5)
      ) {
        const i = pk(alive);
        return { a: 'who-confirm', ds: { i: String(i) } };
      }
      const asked = new Set(mineQ);
      let best = [],
        bv = 1e9;
      WHO_Q.forEach((q, qi) => {
        if (asked.has(qi)) return;
        const y = alive.filter(i => !!q[1](WHO[i])).length,
          n = alive.length - y;
        if (!y || !n) return;
        const v = Math.abs(y - n);
        if (v < bv) {
          bv = v;
          best = [qi];
        } else if (v === bv) best.push(qi);
      });
      let qi = pk(best);
      if (lv === 'easy' || (lv === 'med' && Math.random() < 0.35)) {
        const any = WHO_Q.map((q, i) => i).filter(i => !asked.has(i));
        qi = pk(any);
      }
      if (qi == null) {
        return { a: 'who-confirm', ds: { i: String(pk(alive)) } };
      }
      return {
        fn: async gg => {
          if (gg.pend) return;
          await store.update(gg.id, {
            asked: [...(gg.asked || []), { by: me, q: qi, a: null }],
            pend: { by: me, q: qi },
            last: null,
            down: { ...(gg.down || {}), [me]: down },
            turn: opp,
          });
        },
      };
    },
  };

  /* Bingo: daubs called numbers (Easy is slow and sometimes misses), calls balls on its turn, shouts BINGO */
  B.bingo = {
    think: 900,
    also: g => {
      try {
        if (g.status !== 'active') return false;
        if (bgNeed(g, me, true) === 0) return true;
        const card = g.cards[me],
          cl = bgCalled(g),
          dd = bgDaub(g, me);
        return card.some((n, i) => i !== 12 && cl.has(n) && !dd(i));
      } catch (_) {
        return false;
      }
    },
    pick(g, c, lv) {
      if (bgNeed(g, me, true) === 0 && odds(lv, 0.5, 0.85, 1)) return { a: 'bingo-shout', ds: {} };
      const card = g.cards[me],
        cl = bgCalled(g),
        dd = bgDaub(g, me);
      const todo = card.map((n, i) => i).filter(i => i !== 12 && cl.has(card[i]) && !dd(i));
      if (todo.length && odds(lv, 0.55, 0.9, 1)) return { a: 'bingo-daub', ds: { i: String(todo[0]) } };
      if (g.turn === me) return { a: 'bingo-call', ds: {} };
      return null;
    },
  };

  /*
   * Hangman: when you pick the word, the bot guesses. Easy guesses loosely, Medium by letter
   * frequency, Hard by the words that still fit
   */
  const HF = 'EARIOTNSLCUDPMHGBFYWKVXZJQ';
  B.hang = {
    think: 900,
    pick(g, c, lv) {
      const m = by(c, 'hang-key');
      if (!m.length) return null;
      const left = new Set(m.map(x => x.ds.l)),
        at = l => m.find(x => x.ds.l === l);
      if (lv === 'easy' && Math.random() < 0.5) return pk(m);
      if (lv === 'hard') {
        const W = String(g.word || '').toUpperCase(),
          gs = g.guesses || '',
          bad = [...gs].filter(L => !W.includes(L));
        if (!VB.dict) {
          const set = new Set();
          try {
            HANG_BANK.forEach(x =>
              String(x[0])
                .toUpperCase()
                .split(/[^A-Z]+/)
                .forEach(w => w && set.add(w)),
            );
          } catch (e) {
            report(e);
          }
          try {
            (Array.isArray(WD_PICK) ? WD_PICK : String(WD_PICK).split(/[\s,]+/)).forEach(
              w => /^[A-Z]+$/.test(w) && set.add(w),
            );
          } catch (e) {
            report(e);
          }
          VB.dict = [...set];
        }
        const f = {};
        let any = false;
        W.split(/[^A-Z]+/)
          .filter(Boolean)
          .forEach(w => {
            const pat = [...w].map(ch => (gs.includes(ch) ? ch : '.')).join('');
            if (!pat.includes('.') || pat.replace(/\./g, '').length * 2 < w.length) return;
            const ws = VB.dict.filter(
              d =>
                d.length === w.length &&
                [...d].every((ch, i) => (pat[i] === '.' ? !gs.includes(ch) : pat[i] === ch)) &&
                !bad.some(L => d.includes(L)),
            );
            if (ws.length && ws.length < 60) {
              any = true;
              ws.forEach(d =>
                new Set(d).forEach(L => {
                  if (left.has(L)) f[L] = (f[L] || 0) + 1 / ws.length;
                }),
              );
            }
          });
        if (any) {
          const L = Object.keys(f).sort((a, b) => f[b] - f[a])[0];
          if (L) return at(L);
        }
      }
      {
        const W = String(g.word || '').toUpperCase(),
          miss = [...(g.guesses || '')].filter(L => !W.includes(L)).length,
          good = m.filter(x => W.includes(x.ds.l));
        const luck =
          lv === 'hard' ? [0, 0.1, 0.25, 0.4, 0.55, 0.7][miss] : lv === 'med' ? [0, 0, 0.1, 0.2, 0.3, 0.35][miss] : 0;
        if (good.length && Math.random() < (luck || 0)) return pk(good);
      }
      if (lv === 'med' && Math.random() < 0.25) return pk(m);
      for (const L of HF) if (left.has(L)) return at(L);
      return pk(m);
    },
  };
})();
