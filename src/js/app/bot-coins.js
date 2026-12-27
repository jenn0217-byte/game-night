/*
 * a finished Play vs Bot game leaves one record in the room's shared history (like a TV game with a
 * computer player), so the wallet pays it. Same doc id every time = pays once.
 */
(function () {
  if (!window.GNVB) return;
  const VB = window.GNVB,
    KEY = 'gn-vbpaid',
    seen = {};
  let paid = {};
  try {
    paid = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch (_) {
    paid = {};
  }
  const realSeat = () => {
    let s = null;
    try {
      s = localStorage.getItem('gn2-real-me');
    } catch (e) {
      report(e);
    }
    if (practice && (s === 'p1' || s === 'p2')) return s;
    return me === 'p1' || me === 'p2' ? me : s;
  };
  function rec(g) {
    if (!g || !VB.on(g) || g.status !== 'done' || !g.winner || paid[g.id]) return;
    const D = store.db;
    if (!D || !shared) return;
    const t = Date.now();
    if (!seen[g.id]) {
      seen[g.id] = t;
      return;
    }
    if (t - seen[g.id] < 2500) return; /* let a late winner fix land first */
    const rs = realSeat();
    if (rs !== 'p1' && rs !== 'p2') return;
    const bs = g.bot.seat,
      hs = bs === 'p1' ? 'p2' : 'p1',
      T = G[g.type] || {};
    const w = g.winner === 'tie' ? 'tie' : g.winner === hs ? rs : 'other';
    const doc = {
      type: 'tv-vb-' + g.type,
      tv: true,
      vb: true,
      title: (T.title || g.type) + ' vs the computer',
      status: 'done',
      winner: w,
      pl: [rs],
      n: 2,
      bots: 1,
      lvl: String(g.bot.lvl || 'med'),
      createdAt: g.createdAt || t,
      finishedAt: g.finishedAt || t,
      updatedAt: t,
    };
    try {
      const r = g.res && g.res[hs];
      if (r && typeof r.score === 'number') doc.res = { [rs]: { score: r.score } };
    } catch (e) {
      report(e);
    }
    paid[g.id] = t;
    try {
      localStorage.setItem(KEY, JSON.stringify(paid));
    } catch (e) {
      report(e);
    }
    Promise.resolve()
      .then(() =>
        D.collection('games')
          .doc('vb-' + g.id)
          .set(doc),
      )
      .then(
        () => {
          try {
            window.__vbpaid = (window.__vbpaid || 0) + 1;
          } catch (e) {
            report(e);
          }
        },
        e => {
          console.warn('vbpay', e && e.message);
          delete paid[g.id];
          try {
            localStorage.setItem(KEY, JSON.stringify(paid));
          } catch (e) {
            report(e);
          }
        },
      );
  }
  setInterval(() => {
    try {
      if (!practice) return;
      for (const g of games) if (VB.on(g) && g.status === 'done') rec(g);
    } catch (e) {
      report(e);
    }
  }, 1500);
})();
