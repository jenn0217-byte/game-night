/* bots, Gin Rummy */
(() => {
  const bots = botEngine.B;
  const deadwoodOf = h => {
    try {
      return ginBest(h).dw;
    } catch (_) {
      return 99;
    }
  };
  const bestThrow = (h, took) => {
    let best = null,
      bestScore = 1e9;
    for (const c of h) {
      if (c === took) continue;
      const v = deadwoodOf(h.filter(x => x !== c)) + Math.random() * 0.01;
      if (v < bestScore) {
        bestScore = v;
        best = c;
      }
    }
    return { c: best, dw: bestScore };
  };
  bots.gin = {
    think: 1200,
    also: game => game.status === 'active' && !!game.res && !(game.next || {})[me],
    pick(game, choices, level) {
      if (game.res) return { a: 'gin-next', ds: {} };
      if (game.turn !== me) return null;
      const h = game['h' + me] || [];
      if (game.ph === 'draw') {
        const top = game.disc[game.disc.length - 1];
        let take = false;
        if (top) {
          const now = bestThrow(h.concat([top]), top).dw,
            base = deadwoodOf(h);
          take = level === 'easy' ? Math.random() < 0.3 : now < base - (level === 'hard' ? 0 : 2);
        }
        return { a: take ? 'gin-disc' : 'gin-stock', ds: {} };
      }
      if (game.ph !== 'discard') return null;
      let t = bestThrow(h, game.took);
      if (level === 'easy' && Math.random() < 0.4) {
        const o = h.filter(x => x !== game.took);
        t = { c: o[Math.floor(Math.random() * o.length)], dw: deadwoodOf(o) };
      }
      const knock =
        t.dw === 0 ||
        (t.dw <= 10 &&
          (level === 'hard'
            ? t.dw <= Math.max(4, 10 - Math.floor(game.stock.length / 4))
            : level === 'med'
              ? t.dw <= 7
              : t.dw <= 3));
      return {
        fn: async round => {
          ui.g.grSel = { id: round.id, c: t.c };
          await G.gin.act(knock ? 'gin-knock' : 'gin-throw', botEngine.fakeT({}), round);
        },
      };
    },
  };
})();
