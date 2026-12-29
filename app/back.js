/*
 * The phone's Back button (and the swipe back) goes back one step inside the app: closes a sheet,
 * then a game, then returns to Home.
 *    Each step the player opens adds one entry to the browser history, and Back closes steps until the
 *    page is as deep as that entry says.
 *    Full screen games (Mini Golf 3D, Lavi Island, one-phone games) already do this for themselves and
 *    are left alone.
 */
(function () {
  'use strict';
  const FULLSCREEN = '#tv3d,#g3d,#gisl,#tn3d',
    ASKS = '#chkeep,#gnask,#wsquit,.chideas,.bothsh';
  const visible = el => el && el.getClientRects().length > 0;
  const click = sel => {
    const el = [...document.querySelectorAll(sel)].find(visible);
    if (el) el.click();
    return !!el;
  };
  const level = () => (history.state && history.state.step) || 0;
  let skip = 0;

  // what is open now, the outermost first; each knows how to close itself
  function steps() {
    const at = window.LaviNav.at(),
      open = [];
    if (at.tab !== 'play' || document.body.classList.contains('menu-shop'))
      open.push(() => click('[data-act="tab"][data-t="play"]') || window.LaviNav.home());
    if (at.screen !== 'home')
      open.push(
        () => click('[data-act="ch-back"],[data-act="set-back"],.bar .back[data-act="home"]') || window.LaviNav.home(),
      );
    // a page inside a tab: one game's page in Stats, and Edit list in Games
    const inside = ['.gss-gp [data-gss="back"]', '#view .menu-done'].find(sel => visible(document.querySelector(sel)));
    if (inside) open.push(() => click(inside));
    if (visible(document.querySelector('.trs-room'))) open.push(() => click('.trs-room [data-trx]'));
    if (visible(document.querySelector('.profsheet'))) open.push(() => click('.profsheet [data-act="prof-x"]'));
    if (at.modal) open.push(() => window.LaviNav.closeSheet());
    if (visible(document.querySelector('.gnmenu'))) open.push(() => click('.gnme'));
    const ask = [...document.querySelectorAll(ASKS)].find(visible);
    if (ask) open.push(() => ask.remove());
    return open;
  }
  const ready = () => window.LaviNav && !document.querySelector(FULLSCREEN) && !document.getElementById('lj');

  // after a tap: make the history as deep as what is on the screen
  function settle() {
    if (!ready() || skip) return;
    const want = steps().length,
      have = level();
    if (want > have) for (let i = have + 1; i <= want; i++) history.pushState({ step: i }, '');
    else if (want < have) {
      skip = 1;
      history.go(want - have);
    }
  }

  let timers = [];
  function soon() {
    timers.forEach(clearTimeout);
    timers = [60, 500].map(ms => setTimeout(settle, ms));
  }
  addEventListener('click', soon, true);
  addEventListener(
    'keyup',
    e => {
      if (e.key === 'Enter' || e.key === 'Escape') soon();
    },
    true,
  );

  addEventListener('popstate', () => {
    if (skip) {
      skip = 0;
      return;
    }
    if (!ready()) return;
    const open = steps(),
      to = level();
    for (let i = open.length - 1; i >= to; i--) open[i]();
  });
  if (level()) history.replaceState(null, ''); // a refresh starts from the first step again
})();
