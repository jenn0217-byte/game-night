/* Runs first in the page. The games' code sits at the end of the page; each function is switched on
   the first time it is used. A tap made before everything is here waits for it. */
(function () {
  const LAST_RESORT_MARK = 'data-b="__BUILD__"',
    waiting = {};
  let next = 0,
    menuHere = false,
    complete = false,
    note = null,
    heldTap = null,
    ready;
  window.restOfApp = { miss: 0 };
  window.restIsReady = new Promise(done => {
    ready = done;
  });

  const add = text =>
    text.split('\x01').forEach(item => {
      const i = item.indexOf(':');
      waiting[item.slice(0, i)] = item.slice(i + 1);
    });

  /* the later code lies in a template at the end of the page */
  const part = id => {
    const box = document.getElementById('gnlz');
    return box && box.content.getElementById(id);
  };

  function takeArrived() {
    for (;;) {
      const pack = part('gnlz' + next);
      if (!pack || !(complete || pack.nextSibling)) return;
      add(pack.textContent);
      pack.textContent = '';
      next++;
    }
  }

  function fullStyles() {
    const all = part('gnlzs');
    if (!all) return;
    all.textContent.split('\x01').forEach((css, i) => {
      const style = document.querySelector('style[data-lz="' + i + '"]');
      if (style) style.textContent = css;
    });
    all.textContent = '';
  }

  /* An update came in while this page was opening, so the rest of it can no longer be had. The new page is
     already on the phone: open that, but never twice in a row. */
  function openNewest() {
    try {
      const last = +sessionStorage.getItem('gn-reopened') || 0;
      if (Date.now() - last < 20000) return;
      sessionStorage.setItem('gn-reopened', Date.now());
    } catch (e) {
      return console.warn('reopen', e);
    } // without a note of it this could go round forever
    location.reload();
  }

  /* needed before it arrived: read the page once more, waiting for it */
  function fetchNow() {
    window.restOfApp.miss++;
    try {
      const request = new XMLHttpRequest();
      request.open('GET', location.href.split('#')[0], false);
      request.send();
      if (!request.responseText.includes(LAST_RESORT_MARK)) return;
      for (const pack of request.responseText.matchAll(
        /<script type="text\/plain" id="gnlz\d+"[^>]*>([^]*?)<\/script>/g,
      ))
        add(pack[1]);
    } catch (e) {
      console.warn('later code', e);
    }
  }

  window.loadLater = function (id, scope) {
    if (waiting[id] === undefined) {
      takeArrived();
      if (waiting[id] === undefined) fetchNow();
    }
    if (waiting[id] === undefined) {
      openNewest();
      throw new Error('Later code ' + id + ' is not here');
    }
    return (scope[id] = scope(waiting[id].split('\x02').join('')));
  };

  /* Taps wait while the games' code or the newest games are still on their way. The menu's own pages only wait until
     all scripts of the menu have run. */
  const lastMenu = () => document.getElementById('last-menu'),
    turnsPage = button => /^(tab|nav)/.test(button.dataset.act || ''),
    mayTap = button =>
      menuHere && !lastMenu() && ((button && turnsPage(button)) || (complete && !window.gamesOnTheWay));
  window.releaseTap = function () {
    if (!mayTap(heldTap)) return;
    if (note) {
      note.remove();
      note = null;
    }
    if (!heldTap) return;
    const tapped = heldTap;
    heldTap = null;
    setTimeout(() => {
      // the page may have drawn that button again since
      const same = b => JSON.stringify(b.dataset) === JSON.stringify(tapped.dataset);
      const button =
        tapped.isConnected || !Object.keys(tapped.dataset).length
          ? tapped
          : [...document.querySelectorAll(tapped.localName)].find(same);
      if (button && button.isConnected) button.click();
    }, 0);
  };

  window.menuArrived = function () {
    menuHere = true;
    window.releaseTap();
  };

  window.restArrived = function () {
    complete = window.restOfApp.complete = true;
    takeArrived();
    fullStyles();
    ready();
    window.releaseTap();
  };

  window.loadFigures = () => window.restIsReady.then(() => import((window.models3dRoot || '/') + 'games/gn3d.js'));

  addEventListener('load', () =>
    setTimeout(() => {
      if (!navigator.serviceWorker || !window.firebaseTools) return;
      navigator.serviceWorker.ready
        .then(r => {
          if (r.active) r.active.postMessage({ gnKeep: location.href.split('#')[0] });
        })
        .catch(e => console.warn('keep page', e));
    }, 1500),
  );

  addEventListener(
    'click',
    e => {
      const button = e.target.closest && e.target.closest('button,a,[data-act],[data-a],[data-k]');
      if (!button || button.matches('a[href^="http"]')) return;
      if (mayTap(button)) {
        heldTap = null;
        if (note) {
          note.remove();
          note = null;
        }
        return;
      }
      e.stopImmediatePropagation();
      e.preventDefault();
      heldTap = button;
      if (lastMenu() && button.matches('.tabb')) {
        // shown as pressed at once, its page follows
        lastMenu().querySelector('.tabb.on')?.classList.remove('on');
        button.classList.add('on');
        return;
      }
      if (note) return;
      note = document.createElement('div');
      note.setAttribute('role', 'status');
      note.textContent = 'Almost ready...';
      note.style.cssText =
        'position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9999;background:#C2337A;color:#fff;font:600 17px Fredoka,system-ui,sans-serif;padding:12px 22px;border-radius:24px;box-shadow:0 6px 18px rgba(0,0,0,.2)';
      (document.body || document.documentElement).appendChild(note);
    },
    true,
  );
})();
