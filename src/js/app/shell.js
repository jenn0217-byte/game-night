/* a tap on the dimmed area outside the standard help sheet closes it */
document.addEventListener('click', event => {
  if (event.target && event.target.id === 'modal' && ui.modal && ui.modal.startsWith('rules-')) {
    closeModal();
    playEffect('tick', { pitch: 0.7 });
  }
});
/* classes on <html> that stand in for the old body-level:has rules */
const syncHomeState = (() => {
  const root = document.documentElement,
    IDS = [
      ['tw-stage', 'hs-tw'],
      ['sea-main', 'hs-sea'],
      ['ice-st', 'hs-ice'],
      ['sg-stage', 'hs-sg'],
    ],
    SCREEN_CLASSES = [
      ['dots-sc', 'hs-dots'],
      ['cpstage', 'hs-cp'],
      ['fsc', 'hs-fsc'],
      ['mtwrap', 'hs-mt'],
    ];
  let was = '';
  return () => {
    try {
      let k = '';
      for (const [id, c] of IDS) if (document.getElementById(id)) k += c + ' ';
      if (document.querySelector('.dots-sc,.cpstage,.fsc,.mtwrap'))
        for (const [cl, c] of SCREEN_CLASSES) if (document.querySelector('.' + cl)) k += c + ' ';
      const toast = document.getElementById('toast');
      if (toast && !toast.hidden) k += 'hs-toast ';
      if (document.querySelector('body>.chres')) k += 'hs-chres ';
      if (k === was) return;
      const a = new Set(k.split(' ')),
        b = new Set(was.split(' '));
      was = k;
      for (const c of b) if (c && !a.has(c)) root.classList.remove(c);
      for (const c of a) if (c && !b.has(c)) root.classList.add(c);
    } catch (error) {
      report(error);
    }
  };
})();
{
  around(render, (next, ...args) => {
    const x = next(...args);
    syncHomeState();
    return x;
  });

  around(layoutGame, (next, ...args) => {
    syncHomeState();
    return next(...args);
  });
  attempt(() => {
    new MutationObserver(syncHomeState).observe(document.body, { childList: true });
    const toast = document.getElementById('toast');
    if (toast) new MutationObserver(syncHomeState).observe(toast, { attributes: true, attributeFilter: ['hidden'] });
    const view = document.getElementById('view');
    if (view) new MutationObserver(syncHomeState).observe(view, { childList: true });
  });
}
/* a refresh in the middle of a game comes back to that game; a game against the computer goes back to playing the computer */
{
  /* an arcade run is kept a little longer (see arcade-keep.js), so it also opens after the app was closed */
  const keptRun = () => {
    const run = Saved.json('gn-arcade-run', null);
    return run && Date.now() - run.at < 30 * 60e3 ? run.place : '';
  };
  const PLACE = 'gn-resume',
    WAIT_MS = 45000, // for the games and their code to arrive on a slow phone
    born = Date.now();
  let want = Visit.get(PLACE) || keptRun(),
    last = null,
    allHere = false;
  if (/#(play|t)=/.test(location.hash)) want = ''; // a link to a game wins

  const back = () => {
    const [id, bot] = want.split('|');
    if (!me || !allHere) return false;
    if (bot && !practice) {
      if (!botEngine.list().some(game => game.id === id)) return false;
      want = ''; // entering draws the page again
      botEngine.enter();
    }
    const game = games.find(game => game.id === id && !game.archived);
    if (!game || !G[game.type]) return false;
    want = '';
    route = { screen: 'game', id };
    if (ARC[game.type]) ArcadeKeep.open(game);
    ui.g = {};
    ui.enter = false;
    ui.navDir = 0;
    for (const ms of [350, 1100])
      setTimeout(() => {
        if (route.screen === 'game' && route.id === id && !drag) {
          ui.vpKey = '';
          relayout();
        }
      }, ms);
    return true;
  };
  around(render, (next, ...args) => {
    const x = next(...args);
    try {
      if (want) {
        if (Date.now() - born > WAIT_MS || route.screen !== 'home' || ui.modal) want = '';
        else if (back()) return render();
      }
      if (!want) {
        const now = route.screen === 'game' && route.id ? route.id + (practice ? '|bot' : '') : '';
        if (now !== last) {
          last = now;
          Visit.set(PLACE, now);
        }
      }
    } catch (error) {
      report(error);
    }
    return x;
  });
  Promise.resolve(window.restIsReady).then(() => {
    allHere = true;
    if (want) render();
  });
  addEventListener('pointerdown', () => (want = ''), { capture: true, once: true });
}
/* shell controls that made no sound get a light one, unless the control already played its own */
document.addEventListener(
  'click',
  event => {
    const target = event.target;
    if (!target || !target.closest) return;
    const element = target.closest('[data-act]'),
      a = element && !element.disabled ? element.dataset.act : '';
    let sound = null;
    if (target.closest('.bzbtns button')) sound = ['tick', { pitch: 1.15, vol: 0.8 }];
    else if (target.closest('body>.chres')) sound = ['tick', { pitch: 0.8 }];
    else if (a === 'rules') sound = ['tick', {}];
    else if (a === 'gcol') sound = ['plip', { vol: 0.8 }];
    else if (a === 'close' && target.closest('#modal')) sound = ['tick', { pitch: 0.8 }];
    else if (a === 'home') sound = ['tick', { pitch: 0.7 }];
    else if (/-again$/.test(a)) sound = ['pop', { vol: 0.7 }];
    else if (/-helpx?$/.test(a)) sound = ['tick', { pitch: a.slice(-1) === 'x' ? 0.8 : 1 }];
    if (!sound) return;
    const startTime = performance.now(),
      go = () => {
        if (SoundState.lastAt >= startTime) return;
        attempt(() => playEffect(sound[0], sound[1]));
      };
    try {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        channel.port1.close();
        go();
      };
      channel.port2.postMessage(0);
    } catch (_) {
      setTimeout(go, 0);
    }
  },
  true,
);
