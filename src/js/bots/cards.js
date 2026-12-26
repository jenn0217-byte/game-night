/* bots, Gin Rummy */
(() => {
  const B = VB.B;
  const dwOf = h => {
    try {
      return grBest(h).dw;
    } catch (_) {
      return 99;
    }
  };
  const bestThrow = (h, took) => {
    let best = null,
      bv = 1e9;
    for (const c of h) {
      if (c === took) continue;
      const v = dwOf(h.filter(x => x !== c)) + Math.random() * 0.01;
      if (v < bv) {
        bv = v;
        best = c;
      }
    }
    return { c: best, dw: bv };
  };
  B.gin = {
    think: 1200,
    also: g => g.status === 'active' && !!g.res && !(g.next || {})[me],
    pick(g, c, lv) {
      if (g.res) return { a: 'gin-next', ds: {} };
      if (g.turn !== me) return null;
      const h = g['h' + me] || [];
      if (g.ph === 'draw') {
        const top = g.disc[g.disc.length - 1];
        let take = false;
        if (top) {
          const now = bestThrow(h.concat([top]), top).dw,
            base = dwOf(h);
          take = lv === 'easy' ? Math.random() < 0.3 : now < base - (lv === 'hard' ? 0 : 2);
        }
        return { a: take ? 'gin-disc' : 'gin-stock', ds: {} };
      }
      if (g.ph !== 'discard') return null;
      let t = bestThrow(h, g.took);
      if (lv === 'easy' && Math.random() < 0.4) {
        const o = h.filter(x => x !== g.took);
        t = { c: o[Math.floor(Math.random() * o.length)], dw: dwOf(o) };
      }
      const knock =
        t.dw === 0 ||
        (t.dw <= 10 &&
          (lv === 'hard'
            ? t.dw <= Math.max(4, 10 - Math.floor(g.stock.length / 4))
            : lv === 'med'
              ? t.dw <= 7
              : t.dw <= 3));
      return {
        fn: async gg => {
          ui.g.grSel = { id: gg.id, c: t.c };
          await G.gin.act(knock ? 'gin-knock' : 'gin-throw', VB.fakeT({}), gg);
        },
      };
    },
  };
})();
