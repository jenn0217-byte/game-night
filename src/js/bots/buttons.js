/* bots, games driven through their own buttons (trial) */
(() => {
  const bots = botEngine.B;
  bots.life = {
    lv: false,
    think: 1300,
    allow: /^life-(spin|pick|path|ins|stockpick|look-done)$/,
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
