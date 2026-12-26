/* Opens a one-phone game again after a refresh. The game itself is kept by tv3d/keep.js; this only knows which one it was. */
(function () {
  'use strict';
  const SLOT = 'lavi-keep', MAX_AGE = 30 * 60e3, HOSTS = '#tv3d,#g3d';
  function kept() {
    let s; try { s = JSON.parse(localStorage.getItem(SLOT)) } catch (_) { }
    if (!s || !(Date.now() - s.at < MAX_AGE)) return null;
    if (s.game === 'golf') return () => window.GNG3D.open({ keep: 1 });
    const pk = Object.keys(window.GNTV3D.K).find(k => window.GNTV3D.K[k] === s.game);
    return pk ? () => window.GNTV3D.open(pk, { keep: 1 }) : null;
  }
  // leaving a game on purpose forgets it
  new MutationObserver(list => { for (const m of list) for (const n of m.removedNodes) if (n.matches && n.matches(HOSTS)) try { localStorage.removeItem(SLOT) } catch (_) { } }).observe(document.body, { childList: true });

  let tries = 0; const t = setInterval(() => {
    if (++tries > 40) return clearInterval(t);
    if (!window.GNTV3D || !window.GNG3D || !localStorage.getItem('gn2-me') || document.getElementById('lj')) return;
    clearInterval(t); if (/#(play|t)=/.test(location.hash) || document.querySelector(HOSTS)) return;
    const open = kept(); if (open) open();
  }, 250);
})();
