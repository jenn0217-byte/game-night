/*
 * bots, Clue. The bot keeps honest notes: its own hand, cards shown to it, and (Medium/Hard) what
 * nobody could show. It never looks at the envelope or your hand. Easy suggests loosely and walks
 * anywhere; Hard heads for rooms it still needs.
 */
(() => {
  const bots = botEngine.B,
    pk = botEngine.pickR;
  const clueBrain = (game, level) => {
    const known = clueKnown(game, me),
      sol = {};
    if (level !== 'easy')
      (game.log || []).forEach(e => {
        if (e.by === me && !e.card && !e.from && e.ask)
          e.ask.forEach(c => {
            if (!known[c]) sol[c[0]] = c;
          });
      });
    const cand = {};
    for (const k of ['s', 'w', 'r']) {
      const all = game.cats[k].map((_, i) => k + i);
      cand[k] = sol[k] ? [sol[k]] : all.filter(c => !known[c]);
    }
    const sure = cand.s.length === 1 && cand.w.length === 1 && cand.r.length === 1;
    return { known, cand, sure };
  };
  const doorDistance = (key, ri) => {
    const [r, c] = key.split('_').map(Number);
    return Math.min(...ROOMS[ri].doors.map(([a, b]) => Math.abs(a - r) + Math.abs(b - c)));
  };
  bots.clue = {
    think: 1500,
    /* writing in your notes does not hold it up */
    steady: game =>
      JSON.stringify([game.status, game.turn, game.phase, game.tok, game.pending, game.who, (game.log || []).length]),
    noCands: true,
    pick(game, choices, level) {
      if (game.status === 'setup') {
        if (game.who[me]) return null;
        const opp = other(me),
          free = game.cats.s.map((_, i) => 's' + i).filter(s => game.who[opp] !== s);
        return { a: 'clue-pickpawn', ds: { s: pk(free) } };
      }
      const opp = other(me);
      if (game.pending) {
        if (game.pending.by === me) return null;
        const mine = game.pending.ask.filter(x => (game.hands[me] || []).includes(x));
        if (!mine.length) return null;
        const before = new Set((game.log || []).filter(e => e.from === me && e.by === opp && e.card).map(e => e.card)),
          pref = mine.filter(x => before.has(x));
        return { a: 'clue-show', ds: { c: level === 'easy' ? pk(mine) : pref.length ? pk(pref) : pk(mine) } };
      }
      if (game.turn !== me || isOut(game, me)) return null;
      const { cand, sure } = clueBrain(game, level),
        pawn = pawnPos(game, me),
        inRoom = pawn && pawn[0] === 'r';
      const want = level === 'easy' ? game.cats.r.map((_, i) => i) : cand.r.map(x => +x.slice(1));
      const accuse = () => ({
        fn: async round => {
          ui.g.acc = { s: cand.s[0], w: cand.w[0], r: cand.r[0] };
          await G.clue.act('clue-accgo', botEngine.fakeT({}), round);
        },
      });
      if (sure && inRoom && game.phase !== 'move') return accuse();
      if (game.phase === 'roll') {
        const ri = inRoom ? +pawn.slice(1) : -1;
        const canStay = inRoom && (!!(game.pulled && game.pulled[me]) || !(game.sugIn && game.sugIn[me] === pawn));
        if (canStay && (want.includes(ri) || (level === 'easy' && Math.random() < 0.5)))
          return { a: 'clue-stay', ds: {} };
        if (inRoom && PASSAGE[ri] != null && want.includes(PASSAGE[ri]) && level !== 'easy')
          return { a: 'clue-passage', ds: {} };
        return { a: 'clue-roll', ds: {} };
      }
      if (game.phase === 'move') {
        const clueReach = clueReachFor(game),
          rooms = [...clueReach.rooms],
          cur = inRoom ? +pawn.slice(1) : -1;
        const good = rooms.filter(room => want.includes(room) && room !== cur);
        if (good.length) return { a: 'clue-move', ds: { c: 'r' + pk(good) } };
        const tgt = (want.length ? want : game.cats.r.map((_, i) => i)).filter(r => r !== cur);
        if (level === 'easy' && rooms.length) return { a: 'clue-move', ds: { c: 'r' + pk(rooms) } };
        const cells = [...clueReach.cells];
        if (!cells.length) {
          if (rooms.length) return { a: 'clue-move', ds: { c: 'r' + pk(rooms) } };
          return { a: 'clue-end', ds: {} };
        }
        let best = null,
          bestScore = 1e9;
        for (const cell of cells) {
          const v = Math.min(...tgt.map(r => doorDistance(cell, r))) + Math.random() * (level === 'hard' ? 0.2 : 2);
          if (v < bestScore) {
            bestScore = v;
            best = cell;
          }
        }
        return { a: 'clue-step', ds: { c: 'x' + best } };
      }
      if (game.phase === 'suggest') {
        if (sure) return accuse();
        const pickC = k => {
          const all = game.cats[k].map((_, i) => k + i);
          if (level === 'easy' && Math.random() < 0.5) return pk(all);
          return pk(cand[k].length ? cand[k] : all);
        };
        const s = pickC('s'),
          w = pickC('w');
        return {
          fn: async round => {
            ui.g.pick = { s, w };
            await G.clue.act('clue-ask', botEngine.fakeT({}), round);
          },
        };
      }
      if (game.phase === 'after') {
        if (sure && inRoom) return accuse();
        return { a: 'clue-end', ds: {} };
      }
      return null;
    },
  };
})();
