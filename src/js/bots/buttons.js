/* bots, games driven through their own buttons (trial) */
(() => {
  const B = VB.B;
  B.life = {
    lv: false,
    think: 1300,
    allow: /^life-(spin|pick|path|ins|stockpick|look-done)$/,
    wait: g => {
      try {
        return !!(G.life.busy && G.life.busy(g));
      } catch (_) {
        return false;
      }
    },
  };
  B.mtrain = { think: 1200 };
})();
