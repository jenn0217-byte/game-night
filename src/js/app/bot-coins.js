/*
 * a finished Play vs Bot game leaves one record in the room's shared history (like a TV game with a
 * computer player), so the wallet pays it. Same doc id every time = pays once.
 */
(function () {
  if (!window.BotGames) return;
  const botGames = window.BotGames,
    KEY = 'gn-vbpaid',
    seen = {},
    endedAt = game => game.finishedAt || game.updatedAt || 0;
  let paid = Saved.json(KEY, {});
  /* gives true while the game still has to be saved */
  function rec(game) {
    if (!game || !botGames.on(game) || game.status !== 'done' || !game.winner || paid[game.id]) return;
    const D = store.db;
    if (!D || !shared) return true;
    const now = Date.now();
    if (!seen[game.id]) {
      seen[game.id] = now;
      return true;
    }
    if (now - seen[game.id] < 2500) return true; // let a late winner fix land first
    const seatId = realSeat();
    if (seatId !== 'p1' && seatId !== 'p2') return;
    const seat = game.bot.seat,
      hs = seat === 'p1' ? 'p2' : 'p1',
      T = G[game.type] || {};
    const w = game.winner === 'tie' ? 'tie' : game.winner === hs ? seatId : 'other';
    const doc = {
      type: 'tv-vb-' + game.type,
      tv: true,
      vb: true,
      title: (T.title || game.type) + ' vs the computer',
      status: 'done',
      winner: w,
      pl: [seatId],
      n: 2,
      bots: 1,
      lvl: String(game.bot.lvl || 'med'),
      createdAt: game.createdAt || now,
      finishedAt: endedAt(game) || now,
      updatedAt: now,
    };
    const r = game.res && game.res[hs];
    if (r && typeof r.score === 'number') doc.res = { [seatId]: { score: r.score } };
    paid[game.id] = now;
    Saved.set(KEY, JSON.stringify(paid));
    Promise.resolve()
      .then(() =>
        D.collection('games')
          .doc('vb-' + game.id)
          .set(doc),
      )
      .then(
        () => {},
        e => {
          console.warn('vbpay', e && e.message);
          delete paid[game.id];
          Saved.set(KEY, JSON.stringify(paid));
        },
      );
  }
  setInterval(() => {
    if (!practice) return;
    for (const game of games) if (botGames.on(game) && game.status === 'done') rec(game);
  }, 1500);
  /* someone who left right after the end, or closed the app, still gets the game: it waits in this phone's own list */
  let looked = '';
  setInterval(() => {
    if (practice || !shared) return;
    const list = Saved.get('gn2-practice') || '';
    if (list === looked) return;
    const left = Object.entries((Saved.json('gn2-practice', null) || {}).games || {}).filter(
      ([id, game]) => game && endedAt(game) >= ALL_GAMES_SINCE && rec({ id, ...game }),
    );
    if (!left.length) looked = list;
  }, 3000);
})();
