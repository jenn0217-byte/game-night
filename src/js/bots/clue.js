/*
 * bots, Clue. The bot keeps honest notes: its own hand, cards shown to it, and (Medium/Hard) what
 * nobody could show. It never looks at the envelope or your hand. Easy suggests loosely and walks
 * anywhere; Hard heads for rooms it still needs.
 */
(() => {
  const B = VB.B,
    pk = VB.pickR;
  const clueBrain = (g, lv) => {
    const known = clueKnown(g, me),
      sol = {};
    if (lv !== 'easy')
      (g.log || []).forEach(e => {
        if (e.by === me && !e.card && !e.from && e.ask)
          e.ask.forEach(c => {
            if (!known[c]) sol[c[0]] = c;
          });
      });
    const cand = {};
    for (const k of ['s', 'w', 'r']) {
      const all = g.cats[k].map((_, i) => k + i);
      cand[k] = sol[k] ? [sol[k]] : all.filter(c => !known[c]);
    }
    const sure = cand.s.length === 1 && cand.w.length === 1 && cand.r.length === 1;
    return { known, cand, sure };
  };
  const doorD = (key, ri) => {
    const [r, c] = key.split('_').map(Number);
    return Math.min(...ROOMS[ri].doors.map(([a, b]) => Math.abs(a - r) + Math.abs(b - c)));
  };
  B.clue = {
    think: 1500,
    noCands: true,
    pick(g, c, lv) {
      if (g.status === 'setup') {
        if (g.who[me]) return null;
        const opp = other(me),
          free = g.cats.s.map((_, i) => 's' + i).filter(s => g.who[opp] !== s);
        return { a: 'clue-pickpawn', ds: { s: pk(free) } };
      }
      const opp = other(me);
      if (g.pending) {
        if (g.pending.by === me) return null;
        const mine = g.pending.ask.filter(x => (g.hands[me] || []).includes(x));
        if (!mine.length) return null;
        const before = new Set((g.log || []).filter(e => e.from === me && e.by === opp && e.card).map(e => e.card)),
          pref = mine.filter(x => before.has(x));
        return { a: 'clue-show', ds: { c: lv === 'easy' ? pk(mine) : pref.length ? pk(pref) : pk(mine) } };
      }
      if (g.turn !== me || isOut(g, me)) return null;
      const { cand, sure } = clueBrain(g, lv),
        mp = pawnPos(g, me),
        inRoom = mp && mp[0] === 'r';
      const want = lv === 'easy' ? g.cats.r.map((_, i) => i) : cand.r.map(x => +x.slice(1));
      const accuse = () => ({
        fn: async gg => {
          ui.g.acc = { s: cand.s[0], w: cand.w[0], r: cand.r[0] };
          await G.clue.act('clue-accgo', VB.fakeT({}), gg);
        },
      });
      if (sure && inRoom && g.phase !== 'move') return accuse();
      if (g.phase === 'roll') {
        const ri = inRoom ? +mp.slice(1) : -1;
        const canStay = inRoom && (!!(g.pulled && g.pulled[me]) || !(g.sugIn && g.sugIn[me] === mp));
        if (canStay && (want.includes(ri) || (lv === 'easy' && Math.random() < 0.5))) return { a: 'clue-stay', ds: {} };
        if (inRoom && PASSAGE[ri] != null && want.includes(PASSAGE[ri]) && lv !== 'easy')
          return { a: 'clue-passage', ds: {} };
        return { a: 'clue-roll', ds: {} };
      }
      if (g.phase === 'move') {
        const R = clueReachFor(g),
          rooms = [...R.rooms],
          cur = inRoom ? +mp.slice(1) : -1;
        const good = rooms.filter(r => want.includes(r) && r !== cur);
        if (good.length) return { a: 'clue-move', ds: { c: 'r' + pk(good) } };
        const tgt = (want.length ? want : g.cats.r.map((_, i) => i)).filter(r => r !== cur);
        if (lv === 'easy' && rooms.length) return { a: 'clue-move', ds: { c: 'r' + pk(rooms) } };
        const cells = [...R.cells];
        if (!cells.length) {
          if (rooms.length) return { a: 'clue-move', ds: { c: 'r' + pk(rooms) } };
          return { a: 'clue-end', ds: {} };
        }
        let best = null,
          bv = 1e9;
        for (const k of cells) {
          const v = Math.min(...tgt.map(r => doorD(k, r))) + Math.random() * (lv === 'hard' ? 0.2 : 2);
          if (v < bv) {
            bv = v;
            best = k;
          }
        }
        return { a: 'clue-step', ds: { c: 'x' + best } };
      }
      if (g.phase === 'suggest') {
        if (sure) return accuse();
        const pickC = k => {
          const all = g.cats[k].map((_, i) => k + i);
          if (lv === 'easy' && Math.random() < 0.5) return pk(all);
          return pk(cand[k].length ? cand[k] : all);
        };
        const s = pickC('s'),
          w = pickC('w');
        return {
          fn: async gg => {
            ui.g.pick = { s, w };
            await G.clue.act('clue-ask', VB.fakeT({}), gg);
          },
        };
      }
      if (g.phase === 'after') {
        if (sure && inRoom) return accuse();
        return { a: 'clue-end', ds: {} };
      }
      return null;
    },
  };
})();
