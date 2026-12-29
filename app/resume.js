/* Opens a one-phone game again after a refresh. The game itself is kept by tv3d/keep.js; this only knows which one it was. */
(function () {
  'use strict';
  const SLOT = 'lavi-keep',
    MAX_AGE = 30 * 60e3,
    HOSTS = '#tv3d,#g3d,#tn3d,#gisl',
    ISLAND = 'gn-on-island'; // the island saves itself, so only being there is remembered
  function kept() {
    if (Visit.get(ISLAND)) return () => window.IslandGame.open();
    let s;
    try {
      s = JSON.parse(localStorage.getItem(SLOT));
    } catch (error) {
      report(error);
    }
    if (!s || !(Date.now() - s.at < MAX_AGE)) return null;
    if (s.game === 'tvtennis') return () => window.TennisOnPhone.open({ keep: 1 });
    if (s.game === 'golf') return () => window.GolfOnPhone.open({ keep: 1 });
    const key = Object.keys(window.OnePhoneGames.K).find(k => window.OnePhoneGames.K[k] === s.game);
    return key ? () => window.OnePhoneGames.open(key, { keep: 1 }) : null;
  }
  // leaving a game on purpose forgets it
  new MutationObserver(list => {
    for (const m of list)
      for (const removedNode of m.removedNodes)
        if (removedNode.matches && removedNode.matches(HOSTS))
          try {
            localStorage.removeItem(SLOT);
            Visit.remove(ISLAND);
          } catch (error) {
            report(error);
          }
  }).observe(document.body, { childList: true });

  let tries = 0;
  const t = setInterval(() => {
    if (++tries > 40) return clearInterval(t);
    if (
      !window.OnePhoneGames ||
      !window.GolfOnPhone ||
      !localStorage.getItem('gn2-me') ||
      document.getElementById('lj')
    )
      return;
    clearInterval(t);
    if (/#(play|t)=/.test(location.hash) || document.querySelector(HOSTS)) return;
    const open = kept();
    if (open) open();
  }, 250);
})();
