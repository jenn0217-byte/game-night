/*
 * a way out of every game. When a game screen has no back arrow you can see and tap (arcade games,
 * Mini Golf 3D, Lavi Island...), a round X shows top-left. It asks first, then goes home the same way
 * the app's own back arrow does.
 */
(() => {
  if (window.top !== window) return; // Arcade Party on the TV runs the app in a frame: the TV controls that
  const X = document.createElement('button');
  X.id = 'gnx';
  X.type = 'button';
  X.hidden = true;
  X.setAttribute('aria-label', 'Leave this game');
  X.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
  document.body.appendChild(X);
  const ov = () => document.getElementById('g3d') || document.getElementById('gisl') || document.getElementById('tn3d');
  const inGame = () => {
    try {
      return route && route.screen === 'game';
    } catch (_) {
      return false;
    }
  };
  const seen = e => {
    const r = e.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return false;
    const cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) return false;
    const s = getComputedStyle(e);
    if (s.visibility === 'hidden' || +s.opacity < 0.3) return false;
    const t = document.elementFromPoint(cx, cy);
    return !!t && (t === e || e.contains(t));
  };
  function need() {
    if (document.getElementById('gnxs')) return false;
    if (document.getElementById('tv3d')) return false;
    /* the 3D game has its own X */ if (ov()) return true;
    if (!inGame()) return false;
    try {
      if (ui.modal) return false;
    } catch (e) {
      report(e);
    } // a sheet is open: it has its own close
    for (const b of document.querySelectorAll('[data-act=home]')) if (seen(b)) return false;
    return true;
  }
  function tick() {
    X.style.pointerEvents = 'none';
    let n = false;
    try {
      n = need();
    } catch (e) {
      report(e);
    }
    X.style.pointerEvents = '';
    if (X.hidden === n) X.hidden = !n;
  }
  setInterval(tick, 400);
  function ask() {
    if (document.getElementById('gnxs')) return;
    const d = document.createElement('div');
    d.id = 'gnxs';
    d.innerHTML =
      '<div class="gnxc" role="dialog" aria-label="Leave this game"><b>Leave this game?</b><p>You’ll go back to home.</p><button class="btn" data-gx="leave">Leave game</button><button class="btn ghost" data-gx="stay">Keep playing</button></div>';
    document.body.appendChild(d);
    X.hidden = true;
  }
  function leave() {
    const s = document.getElementById('gnxs');
    if (s) s.remove();
    setTimeout(() => {
      try {
        if (window.Kart3D && Kart3D.turnOff) Kart3D.turnOff();
      } catch (e) {
        report(e);
      }
    }, 60);
    const o = ov();
    if (o) {
      try {
        if (o.id === 'tn3d') {
          if (history.state && history.state.tn3d) history.back();
          else GNTN3D.close();
        } else if (o.id === 'g3d') {
          if (history.state && history.state.g3d) history.back();
          else GNG3D.close();
        } else {
          if (history.state && history.state.gisl) history.back();
          else GNISL.close();
        }
      } catch (_) {
        o.remove();
      }
    }
    try {
      closeModal();
    } catch (e) {
      report(e);
    }
    if (inGame()) {
      const b = document.createElement('button');
      b.dataset.act = 'home';
      b.hidden = true;
      (document.getElementById('view') || document.body).appendChild(b);
      b.click();
      b.remove();
    }
    X.hidden = true;
  }
  document.addEventListener(
    'click',
    e => {
      const t = e.target && e.target.closest && e.target.closest('#gnx,[data-gx],#gnxs');
      if (!t) return;
      e.stopPropagation();
      e.preventDefault();
      if (t.id === 'gnx') {
        try {
          gnFx('tick', { pitch: 0.8 });
        } catch (e) {
          report(e);
        }
        ask();
        return;
      }
      if (t.id === 'gnxs' || t.dataset.gx === 'stay') {
        const s = document.getElementById('gnxs');
        if (s) s.remove();
        tick();
        return;
      }
      if (t.dataset.gx === 'leave') {
        try {
          gnFx('tick', { pitch: 0.7 });
        } catch (e) {
          report(e);
        }
        leave();
      }
    },
    true,
  );
  window.GNX = { need, leave, ask };
})();
/* the your-turn pop kept the pill off centre, over the other player's picture (Chutes, Candy Land, Clue) */
(() => {
  const s = document.createElement('style');
  s.textContent =
    '@keyframes coins-popc{0%{transform:translateX(-50%) scale(.82)}55%{transform:translateX(-50%) scale(1.06)}100%{transform:translateX(-50%) scale(1)}}#view .gp-pill.coins-pop{animation-name:coins-popc!important}';
  document.head.appendChild(s);
})();

/* phone app: your-turn ping and the one screen transition. Additive, works from the DOM only. */
(function () {
  if (window.wayOutReady) return;
  window.wayOutReady = 1;
  const fx = (k, o) => {
    try {
      gnFx(k, o);
    } catch (_) {
      try {
        LSK.play(k, o);
      } catch (__) {}
    }
  };
  /* 5 + 1. your turn: the status pill turns pink -> one soft turn sound + a light buzz + a pop */
  const CAP =
    '.tcap,.wgcap,.c4-cap,.rhcap,.mtcap,.dcap,.sgcap,.kcap,.icap,.fcap,.kqcap,.twcap,.sb-cap,.gp-pill,.wi-pill';
  let wasGo = false,
    goKey = '';
  function turnCheck() {
    const v = document.getElementById('view');
    if (!v || !document.body.classList.contains('ingame')) {
      wasGo = false;
      return;
    }
    const g = [...v.querySelectorAll(CAP)].find(e => e.classList.contains('go'));
    const k = g ? g.textContent : '';
    if (g && !wasGo) {
      fx('turn');
      try {
        navigator.vibrate && navigator.vibrate(18);
      } catch (e) {
        report(e);
      }
      if (g.classList.contains('coins-pop')) {
        g.classList.remove('coins-pop');
        void g.offsetWidth;
      }
      g.classList.add('coins-pop');
    }
    wasGo = !!g;
    goKey = k;
  }
  /* 9. the pink logo panel sweeps when a game opens or closes */
  const W = document.createElement('div');
  W.id = 'coins-wipe';
  W.innerHTML = '<i></i>';
  document.body.appendChild(W);
  let inG = document.body.classList.contains('ingame'),
    wT = 0;
  function sweep() {
    if (W.classList.contains('go')) {
      W.classList.remove('go');
      void W.offsetWidth;
    }
    W.classList.add('go');
    clearTimeout(wT);
    wT = setTimeout(() => W.classList.remove('go'), 700);
  }
  new MutationObserver(() => {
    const n = document.body.classList.contains('ingame');
    if (n !== inG) {
      inG = n;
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
