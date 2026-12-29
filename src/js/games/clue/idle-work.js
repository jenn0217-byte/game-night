/* Clue: work done while nobody is waiting for it */
/* the warm-up copy of the Suggest rows has every chip selected (the first scaled raster of each picture is paid at idle) */
{
  around(clueWarmJobs, (next, ...args) => {
    const W = next(...args);
    attempt(() => {
      if (W.length === 11) {
        const on = f => g2 => String(f(g2) || '').replace(/class="cpk2 /g, 'class="cpk2 on ');
        W[1] = on(W[1]);
        W[2] = on(W[2]);
      }
    });
    return W;
  });
}
/*
 * a rematch from a Clue game into the new Clue game is patched in place: same table, no screen slide,
 * so the board picture (9 room paintings) is kept as it is instead of being parsed, decoded and laid
 * out again under a slide
 */
/* pictures in Clue's sheets decode off the frame (a sheet of 6 portraits held a frame for their decode) */

G.clue.view = function (game) {
  const h = G.clue.viewPawns(...arguments);
  return typeof h === 'string' ? h.replace(/<img (?!decoding)/g, '<img decoding="async" ') : h;
};

let clueSwap = null,
  clueSwapGame = '';
{
  around(create, (next, ...args) => {
    const [doc] = args;
    try {
      const game = cur();
      clueSwap =
        doc &&
        doc.type === 'clue' &&
        game &&
        game.type === 'clue' &&
        route.screen === 'game' &&
        (doc.theme || 'manor') === (game.theme || 'manor')
          ? { from: game.id, t: performance.now() }
          : null;
    } catch (_) {
      clueSwap = null;
    }
    return next(...args);
  });
}
{
  const swap = (id, v) => {
    clueSwapGame = id;
    route = { screen: 'game', id };
    ui.g = {};
    ui.enter = false;
    ui.navDir = 0;
    ui.zoomFrom = null;
    closeModal();
    v.waitGame = id;
    document.querySelectorAll('body>.chres').forEach(element => element.remove());
    render();
    scrollTo(0, 0);
    setTimeout(() => {
      relayout();
    }, 350);
  };
  const goQ = instead(go, function (id) {
    try {
      const gameState = cur(),
        view = document.getElementById('view'),
        state = clueSwap;
      clueSwap = null;
      if (
        gameState &&
        state &&
        state.from === gameState.id &&
        performance.now() - state.t < 4000 &&
        gameState.id !== id &&
        route.screen === 'game' &&
        view &&
        view.waitGame === gameState.id &&
        view.querySelector(':scope>.gp-clue') &&
        !(window.StagedOpen && (StagedOpen.run || StagedOpen.pre || StagedOpen.wait))
      ) {
        const startTime = performance.now(),
          self = this,
          args = arguments;
        /* the new game may reach the local list a frame after create calls go: wait for it (a render before would draw Home) */
        const wait = () => {
          const game = games.find(game => game.id === id);
          if (game) {
            if (game.type === 'clue' && route.screen === 'game' && route.id === gameState.id) swap(id, view);
            else if (route.id !== id) goQ.apply(self, args);
            return;
          }
          if (performance.now() - startTime < 2500 && route.screen === 'game' && route.id === gameState.id) {
            requestAnimationFrame(wait);
            return;
          }
          goQ.apply(self, args);
        };
        wait();
        return;
      }
    } catch (error) {
      report(error);
    }
    return goQ.apply(this, arguments);
  });
}

(() => {
  /* a rematch offer arrives with a ding and a pulse */
  const ANN9 = new Set();

  around(shellGame, (next, ...args) => {
    const [game] = args;
    const r0 = next(...args);
    attempt(() => {
      if (game && game.status === 'done' && game.rematchId && game.type !== 'ws' && me) {
        const r = games.find(x => x.id === game.rematchId && x.status !== 'done' && !x.archived);
        if (r && r.by && r.by !== me && !ANN9.has(r.id)) {
          ANN9.add(r.id);
          let seen = Visit.get('gn-rmo-' + r.id) === '1';
          Visit.set('gn-rmo-' + r.id, '1');
          if (!seen) {
            playSound('ding');
            requestAnimationFrame(() => {
              document
                .querySelectorAll(`#view [data-act="${game.type}-again"],body>.chres [data-act=rematch]`)
                .forEach(element => {
                  element.classList.remove('gnrmpulse');
                  void element.offsetWidth;
                  element.classList.add('gnrmpulse');
                });
            });
          }
        }
      }
    });
    return r0;
  });
})();

/* Clue: */
/* frame clock: when the last rAF ran, and when the last render / clueLightUpdate ended */
let clueIdleFrame = 0,
  clueLastRender = 0;
{
  let on = false;
  const want = () => {
    try {
      const c = route.screen === 'game' && cur();
      return !!(c && c.type === 'clue') && !document.hidden;
    } catch (_) {
      return false;
    }
  };
  const f = t => {
    clueIdleFrame = performance.now();
    if (want()) requestAnimationFrame(f);
    else on = false;
  };
  window.clueWake = () => {
    if (!on && want()) {
      on = true;
      requestAnimationFrame(f);
    }
  };
  document.addEventListener('visibilitychange', () => window.clueWake());
}
{
  around(render, (next, ...args) => {
    try {
      return next(...args);
    } finally {
      clueLastRender = performance.now();
      attempt(() => clueWake());
    }
  });
}
{
  around(clueLightUpdate, (next, ...args) => {
    try {
      return next(...args);
    } finally {
      clueLastRender = performance.now();
    }
  });
}
/* staged steps skip a frame (at most 2) when the frame they would run in is already heavy */
function clueStageAt(k, max) {
  if (k.slice(-3) === '|-7') return max;
  let state = clueStages.get(k);
  if (!state) {
    if (clueStages.size > 24) clueStages.clear();
    state = { n: 0, p: 0 };
    clueStages.set(k, state);
  }
  if (state.n < max && !state.p) {
    state.p = 1;
    let done = false,
      tries = 0;
    const go = () => {
      if (done) return;
      const time = performance.now();
      if (tries < 2 && !document.hidden && (time - clueIdleFrame > 8 || time - clueLastRender < 4)) {
        tries++;
        requestAnimationFrame(() => setTimeout(go, 0));
        return;
      }
      done = true;
      state.p = 0;
      if (clueStages.get(k) !== state) return;
      state.n++;
      const game = cur();
      if (game && game.type === 'clue' && route.screen === 'game' && !drag) clueLightUpdate();
    };
    requestAnimationFrame(() => setTimeout(go, 0));
    setTimeout(() => {
      tries = 9;
      go();
    }, 150);
  }
  return state.n;
}
/* warm-up: build the hidden copy in one idle task, insert it in another */
let clueWarmToken = 0;
const whenClueIdle = (tok, min, f) => {
  if (!window.requestIdleCallback) {
    clueWarmTimer = setTimeout(() => {
      if (tok === clueWarmToken) f();
    }, 40);
    return;
  }
  let n = 0;
  const w = d => {
    if (tok !== clueWarmToken) return;
    if (d.timeRemaining() < min && n++ < 12) {
      requestIdleCallback(w, { timeout: 600 });
      return;
    }
    f();
  };
  requestIdleCallback(w, { timeout: 600 });
};
function clueWarmStep() {
  clearTimeout(clueWarmTimer);
  const tok = ++clueWarmToken;
  const gameState = cur(),
    view = document.getElementById('view');
  let element = document.getElementById('kqwarm');
  if (
    !clueWarmQueue.length ||
    !gameState ||
    gameState.type !== 'clue' ||
    route.screen !== 'game' ||
    !view ||
    clueWarmGame !== gameState.id
  ) {
    clueWarmQueue = [];
    if (element) element.remove();
    return;
  }
  const time = performance.now();
  if (
    time < clueIsBusy + 250 ||
    time - clueLastTap < 700 ||
    document.hidden ||
    drag ||
    (navigator.scheduling && navigator.scheduling.isInputPending && navigator.scheduling.isInputPending())
  ) {
    clueWarmTimer = setTimeout(clueWarmStep, 300);
    return;
  }
  whenClueIdle(tok, 12, () => {
    const game = cur();
    if (
      !game ||
      game.id !== gameState.id ||
      route.screen !== 'game' ||
      clueWarmGame !== gameState.id ||
      !clueWarmQueue.length
    ) {
      clueWarmStep();
      return;
    }
    const time = performance.now();
    if (time < clueIsBusy + 250 || time - clueLastTap < 700 || drag) {
      clueWarmTimer = setTimeout(clueWarmStep, 300);
      return;
    }
    let h = '';
    attempt(() => (h = clueWarmQueue.shift()(game) || ''));
    h = String(h).replace(/ (?:data-act|data-at|id)="[^"]*"/g, '');
    if (!h) {
      clueWarmTimer = setTimeout(clueWarmStep, 0);
      return;
    }
    const startTime = performance.now();
    whenClueIdle(tok, 8, () => {
      if (clueLastTap >= startTime) return;
      // a tap since the build cancelled the warm-up
      const view = document.getElementById('view');
      let element = document.getElementById('kqwarm');
      const g3 = cur();
      if (!view || !g3 || g3.id !== gameState.id || route.screen !== 'game') {
        clueWarmStep();
        return;
      }
      if (!element || element.parentNode !== view) {
        if (element) element.remove();
        element = document.createElement('div');
        element.id = 'kqwarm';
        element.className = 'gnkeep';
        element.setAttribute('aria-hidden', 'true');
        element.style.cssText =
          'position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;contain:strict;opacity:.01;pointer-events:none;z-index:2147483000';
        view.appendChild(element);
      }
      element.innerHTML = h;
      let dn = false;
      const next = () => {
        if (dn || tok !== clueWarmToken) return;
        dn = true;
        clearTimeout(clueWarmTimer);
        clueWarmTimer = setTimeout(() => {
          if (tok !== clueWarmToken) return;
          const element = document.getElementById('kqwarm');
          if (element) element.innerHTML = '';
          clueWarmStep();
        }, 0);
      };
      clueWarmTimer = setTimeout(next, 400);
      requestAnimationFrame(next);
    });
  });
}
/* rematch in place: the bar colour cached for the old game id is the colour of the same table */
{
  const t9 = instead(tintTopBar, function () {
    attempt(() => {
      const colorsNow = tintTopBar.colorsNow || t9.colorsNow;
      if (
        colorsNow &&
        route.screen === 'game' &&
        colorsNow.id !== route.id &&
        clueSwapGame &&
        route.id === clueSwapGame
      ) {
        colorsNow.id = route.id;
        tintTopBar.colorsNow = colorsNow;
      }
    });
    return t9.apply(this, arguments);
  });
}
