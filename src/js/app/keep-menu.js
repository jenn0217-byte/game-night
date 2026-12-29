/* Keeps the menu's first page for the next time the app opens (early/last-menu.js) */
{
  const atMenu = () =>
    route.screen === 'home' &&
    homeTab === 'play' &&
    !!me &&
    !practice &&
    !ui.modal &&
    !ui.prof &&
    !ui.tour &&
    !window.M5S &&
    !document.querySelector('body.ingame,#tv3d,#g3d,#tn3d,#gisl,.bothsh,#splash');
  const keep = () => LastMenu.keep(atMenu()).catch(report);
  let rest;
  around(render, (next, ...args) => {
    const drawn = next(...args);
    clearTimeout(rest);
    rest = setTimeout(() => window.restIsReady.then(keep), 3000);
    return drawn;
  });
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => document.hidden && keep());
}
