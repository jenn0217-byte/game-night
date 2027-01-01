/*
 * a way out of every game. When a game screen has no back arrow you can see and tap (arcade games,
 * Mini Golf 3D, Lavi Island...), a round X shows top-left. It asks first, then goes home the same way
 * the app's own back arrow does.
 */
(() => {
  if (window.top !== window) return; // Arcade Party on the TV runs the app in a frame: the TV controls that
  const button = document.createElement('button');
  button.id = 'gnx';
  button.type = 'button';
  button.hidden = true;
  button.setAttribute('aria-label', 'Leave this game');
  button.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
  document.body.appendChild(button);
  const ov = () => document.getElementById('g3d') || document.getElementById('gisl') || document.getElementById('tn3d');
  const inGame = () => {
    return route && route.screen === 'game' && !!cur();
  };
  const seen = element => {
    const rect = element.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return false;
    const cx = rect.left + rect.width / 2,
      cy = rect.top + rect.height / 2;
    if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) return false;
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden' || +style.opacity < 0.3) return false;
    const t = document.elementFromPoint(cx, cy);
    return !!t && (t === element || element.contains(t));
  };
  const islandPanel = () => document.querySelector('#gisl iframe')?.contentDocument?.querySelector('.ipanel');
  /* the dark ground behind a panel of the game: a tap on it closes the panel */
  const OWN_PANELS = '#view :is(.wi-dim, .cpdim, .sb-dim, .cdl-fd)[data-act]';
  function need() {
    if (document.querySelector('.bottom-sheet, #gnxs')) return false;
    if (document.getElementById('tv3d')) return false;
    if (islandPanel()) return false; // the island's cards have an X of their own
    // the 3D game has its own X
    if (ov()) return true;
    if (!inGame()) return false;
    if (ui.modal) return false; // a sheet is open: it has its own close
    if (document.querySelector('body > .chres')) return false; // so has the win or loss card
    for (const panel of document.querySelectorAll(OWN_PANELS)) if (panel.offsetHeight) return false; // and the game's own panels
    for (const b of document.querySelectorAll('[data-act=home]')) if (seen(b)) return false;
    return true;
  }
  function tick() {
    button.style.pointerEvents = 'none';
    let n = false;
    attempt(() => (n = need()));
    button.style.pointerEvents = '';
    if (button.hidden === n) button.hidden = !n;
  }
  setInterval(tick, 400);
  addEventListener('message', event => event.data?.isl === 'panel' && tick());
  /* the rules of the game that is on: Mini Golf and Tennis run in their own page and have no entry of their own */
  const TENNIS = [
    'Win more games than they do',
    'Your player runs to the ball for you.',
    'Swipe up on the pad as the ball reaches you. Swipe up-left or up-right to aim, faster for a harder hit.',
    'A fast flick is topspin. Swipe down for a lob.',
    'To serve, swipe up or tap to toss the ball up, then swipe up as it drops.',
  ];
  function rulesNow() {
    const o = ov();
    if (o) return { g3d: RULES.golf, tn3d: TENNIS }[o.id];
    return inGame() ? rulesOf(cur().type) : null;
  }
  function showRules() {
    const card = document.querySelector('#gnxs .gnxc'),
      [goal, ...steps] = rulesNow();
    card.setAttribute('aria-label', 'How to play');
    card.classList.add('gnxhow');
    card.innerHTML = `<b>${esc(goal)}</b><ol>${steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol><button class="btn ghost" data-gx="stay">Got it</button>`;
  }
  function ask() {
    if (document.getElementById('gnxs')) return;
    const element = document.createElement('div');
    element.id = 'gnxs';
    const pause = ArcadeKeep.canPause();
    if (pause) ArcadeKeep.pause();
    element.innerHTML = `<div class="gnxc" role="dialog" aria-label="${pause ? 'Paused' : 'Leave this game'}"><b>${pause ? 'Paused' : 'Leave this game?'}</b><p>${pause ? 'If you leave, your game waits for you.' : 'You’ll go back to home.'}</p>${pause ? `<button class="btn" data-gx="stop">${ARS.counts ? 'Stop and count my score' : 'Stop this game'}</button>` : ''}${rulesNow() ? '<button class="btn" data-gx="how">How to play</button>' : ''}<button class="btn" data-gx="leave">Leave game</button><button class="btn ghost" data-gx="stay">Keep playing</button></div>`;
    document.body.appendChild(element);
    button.hidden = true;
  }
  /* the same as the round menu button, which has nothing left to ask */
  function stop() {
    const element = document.querySelector('.arcstage .cpmenu');
    if (!ARS || !element) return;
    sharedAudio();
    ARS.hold = 0;
    ARS.quitAsk = 1;
    element.click();
  }
  function leave() {
    const element = document.getElementById('gnxs');
    if (element) element.remove();
    setTimeout(() => {
      if (window.Kart3D && Kart3D.turnOff) Kart3D.turnOff();
    }, 60);
    const o = ov();
    if (o) {
      try {
        if (o.id === 'tn3d') {
          if (history.state && history.state.tn3d) history.back();
          else TennisOnPhone.close();
        } else if (o.id === 'g3d') {
          if (history.state && history.state.g3d) history.back();
          else GolfOnPhone.close();
        } else {
          if (history.state && history.state.gisl) history.back();
          else IslandGame.close();
        }
      } catch (_) {
        o.remove();
      }
    }
    attempt(() => closeModal());
    if (inGame()) {
      const button = document.createElement('button');
      button.dataset.act = 'home';
      button.hidden = true;
      (document.getElementById('view') || document.body).appendChild(button);
      button.click();
      button.remove();
    }
    button.hidden = true;
  }
  document.addEventListener(
    'click',
    event => {
      const target = event.target && event.target.closest && event.target.closest('#gnx,[data-gx],#gnxs');
      if (!target) return;
      event.stopPropagation();
      event.preventDefault();
      if (target.id === 'gnx') {
        playEffect('tick', { pitch: 0.8 });
        ask();
        return;
      }
      if (target.id === 'gnxs' || target.dataset.gx === 'stay') {
        const element = document.getElementById('gnxs');
        if (element) element.remove();
        if (ArcadeKeep.canPause()) ArcadeKeep.goOn();
        tick();
        return;
      }
      if (target.dataset.gx === 'stop') {
        document.getElementById('gnxs').remove();
        stop();
        tick();
        return;
      }
      if (target.dataset.gx === 'how') {
        playEffect('tick');
        showRules();
        return;
      }
      if (target.dataset.gx === 'leave') {
        playEffect('tick', { pitch: 0.7 });
        leave();
      }
    },
    true,
  );
})();
/* the your-turn pop kept the pill off centre, over the other player's picture (Chutes, Candy Land, Clue) */
(() => {
  const style = document.createElement('style');
  style.textContent =
    '@keyframes coins-popc{0%{transform:translateX(-50%) scale(.82)}55%{transform:translateX(-50%) scale(1.06)}100%{transform:translateX(-50%) scale(1)}}#view .gp-pill.coins-pop{animation-name:coins-popc!important}';
  document.head.appendChild(style);
})();

/* phone app: your-turn ping and the one screen transition. Additive, works from the DOM only. */
(function () {
  if (window.wayOutReady) return;
  window.wayOutReady = 1;
  const fx = (k, o) => {
    playEffect(k, o);
  };
  /* 5 + 1. your turn: the status pill turns pink -> one soft turn sound + a light buzz + a pop */
  const CAP =
    '.tcap,.wgcap,.c4-cap,.rhcap,.mtcap,.dcap,.sgcap,.kcap,.icap,.fcap,.kqcap,.twcap,.sb-cap,.gp-pill,.wi-pill';
  let wasGo = false;
  function turnCheck() {
    const view = document.getElementById('view');
    if (!view || !document.body.classList.contains('ingame')) {
      wasGo = false;
      return;
    }
    const element = [...view.querySelectorAll(CAP)].find(element => element.classList.contains('go'));
    if (element && !wasGo) {
      fx('turn');
      navigator.vibrate(18);
      if (element.classList.contains('coins-pop')) {
        element.classList.remove('coins-pop');
        void element.offsetWidth;
      }
      element.classList.add('coins-pop');
    }
    wasGo = !!element;
  }
  /* 9. the pink logo panel sweeps when a game opens or closes */
  const element = document.createElement('div');
  element.id = 'coins-wipe';
  element.innerHTML = '<i></i>';
  document.body.appendChild(element);
  let isInGame = document.body.classList.contains('ingame'),
    watchTimer = 0;
  function sweep() {
    if (element.classList.contains('go')) {
      element.classList.remove('go');
      void element.offsetWidth;
    }
    element.classList.add('go');
    clearTimeout(watchTimer);
    watchTimer = setTimeout(() => element.classList.remove('go'), 700);
  }
  const changes = () => document.body.classList.contains('ingame') !== isInGame;
  const shows = () => !LESS_MOTION && !document.getElementById('g3d');
  let leaving = false;
  window.pinkPanel = {
    /* true while a page is drawn that the panel is about to sweep over */
    covers: () => shows() && changes(),
    whenCovered(done) {
      const start = performance.now();
      const look = () => {
        const progress = element.getAnimations()[0]?.effect.getComputedTiming().progress;
        if (progress >= 0.39 || performance.now() - start > 900) done();
        else requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    },
    /* the panel comes first, and the page changes behind it */
    goBehind(change) {
      if (leaving) return;
      if (!shows() || document.hidden) {
        change();
        return;
      }
      leaving = true;
      sweep();
      this.whenCovered(() => {
        leaving = false;
        ui.coveredChange = true;
        try {
          change();
        } finally {
          ui.coveredChange = false;
          isInGame = document.body.classList.contains('ingame'); // this change has had its panel
        }
      });
    },
  };
  new MutationObserver(() => {
    const n = document.body.classList.contains('ingame');
    if (changes()) {
      isInGame = n;
      if (!document.getElementById('g3d')) sweep();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  let t = 0;
  new MutationObserver(() => {
    if (t) return;
    t = requestAnimationFrame(() => {
      t = 0;
      turnCheck();
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
})();
