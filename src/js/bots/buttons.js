/* bots, games driven through their own buttons (trial) */
(() => {
  const bots = botEngine.B;
  bots.life = {
    lv: false,
    think: 900,
    allow: /^life-(spin|pick|path|ins|stockpick|look-done|cast|number)$/,
    /* nobody borrows money for a trip */
    skip: (game, act, data) =>
      act === 'life-pick' &&
      !!game.offer &&
      game.offer.k === 'dream' &&
      data.i === '0' &&
      game.pl[game.turn].cash < game.offer.amt,
    wait: game => {
      try {
        return !!(G.life.busy && G.life.busy(game));
      } catch (_) {
        return false;
      }
    },
  };
  bots.mtrain = { think: 1200 };
})();
