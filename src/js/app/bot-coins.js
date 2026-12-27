/*
 * a finished Play vs Bot game leaves one record in the room's shared history (like a TV game with a
 * computer player), so the wallet pays it. Same doc id every time = pays once.
 */
(function () {
  if (!window.BotGames) return;
  const VB = window.BotGames,
    KEY = 'gn-vbpaid',
    seen = {};
  let paid = Saved.json(KEY, {});
  const realSeat = () => {
    let s = Saved.get('gn2-real-me');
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
    const r = g.res && g.res[hs];
    if (r && typeof r.score === 'number') doc.res = { [rs]: { score: r.score } };
    paid[g.id] = t;
    Saved.set(KEY, JSON.stringify(paid));
    Promise.resolve()
      .then(() =>
        D.collection('games')
          .doc('vb-' + g.id)
          .set(doc),
      )
      .then(
        () => {},
        e => {
          console.warn('vbpay', e && e.message);
          delete paid[g.id];
          Saved.set(KEY, JSON.stringify(paid));
        },
      );
  }
  setInterval(() => {
    if (!practice) return;
    for (const g of games) if (VB.on(g) && g.status === 'done') rec(g);
  }, 1500);
})();
