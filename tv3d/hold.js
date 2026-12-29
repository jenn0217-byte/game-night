/* (sports round 28): a real pause for the games that run on one phone. The game's own clock (Date.now, performance.now, timers, animation frames) stops while the app is in the background or the "Leave this game?" / "How to play" sheet is open, and goes on from the same moment. Fast games wait for a tap when you come back. Loaded before every other script. */
(function () {
  'use strict';
  if (window.WaitingRoom) return;
  const Q = new URLSearchParams(window.TV3DQ || location.search);
  if (Q.get('hold') === '0') return;
  const KEY = Q.get('g') || (/tennis3d/.test(document.baseURI) ? 'tvtennis' : 'tvbowl');
  const FAST = {
    tvbox: 1,
    tvsnow: 1,
    tvhockey: 1,
    tvderby: 1,
    tvqb: 1,
    tvtennis: 1,
    retrosoccer: 1,
    retrobowl: 1,
    sled: 1,
    chimney: 1,
    snowman: 1,
  };
  const D0 = Date.now.bind(Date),
    P0 = performance.now.bind(performance),
    RAF = window.requestAnimationFrame.bind(window),
    CAF = window.cancelAnimationFrame.bind(window),
    ST = window.setTimeout.bind(window),
    CT = window.clearTimeout.bind(window),
    SI = window.setInterval.bind(window),
    CI = window.clearInterval.bind(window);
  let offD = 0,
    offP = 0,
    atD = 0,
    atP = 0,
    on = false,
    drawing = false, // after a refresh: the clock stands still but the picture is still drawn behind the card
    id = 1e9;
  const why = new Set(),
    T = new Map(),
    F = new Map();
  const nowP = () => (on ? atP : P0()) - offP;
  Date.now = () => Math.round((on ? atD : D0()) - offD);
  performance.now = nowP;

  function fire(k) {
    const o = T.get(k);
    if (!o || on) return;
    if (o.due - nowP() > 3) return arm(k, o);
    T.delete(k);
    o.fn.apply(window, o.a);
  }
  function arm(k, o) {
    o.r = ST(fire, Math.max(0, o.due - nowP()), k);
  }
  window.setTimeout = function (fn, ms) {
    if (typeof fn !== 'function') return ST(fn, ms);
    const k = ++id,
      o = { fn, a: [].slice.call(arguments, 2), due: nowP() + (+ms || 0) };
    T.set(k, o);
    if (!on) arm(k, o);
    return k;
  };
  window.clearTimeout = window.clearInterval = k => {
    const o = T.get(k);
    if (o) {
      CT(o.r);
      T.delete(k);
    } else CI(k);
  };
  window.setInterval = function (fn, ms) {
    if (typeof fn !== 'function') return SI(fn, ms);
    const a = [].slice.call(arguments, 2);
    return SI(() => {
      if (!on) fn.apply(window, a);
    }, ms);
  };
  const ask = (k, cb) => {
    F.set(k, {
      cb,
      r: RAF(t => {
        if (on && !drawing) {
          const o = F.get(k);
          if (o) o.r = 0;
          return;
        }
        if (!F.delete(k)) return;
        cb(on ? nowP() : t - offP);
      }),
    });
  };
  window.requestAnimationFrame = cb => {
    const k = ++id;
    if (on && !drawing) F.set(k, { cb, r: 0 });
    else ask(k, cb);
    return k;
  };
  window.cancelAnimationFrame = k => {
    const o = F.get(k);
    if (o) {
      if (o.r) CAF(o.r);
      F.delete(k);
    } else CAF(k);
  };

  function hold(w, yes) {
    if (yes) why.add(w);
    else why.delete(w);
    if (why.size && !on) {
      atD = D0();
      atP = P0();
      on = true;
      for (const o of T.values()) CT(o.r);
      document.documentElement.classList.add('held');
    } else if (!why.size && on) {
      offD += D0() - atD;
      offP += P0() - atP;
      on = drawing = false;
      document.documentElement.classList.remove('held');
      T.forEach((o, k) => arm(k, o));
      [...F].forEach(([k, o]) => {
        if (!o.r) ask(k, o.cb);
      });
    }
  }
  const css = document.createElement('style');
  css.textContent =
    'html.held #tvstage *,html.held #tvstage *::before,html.held #tvstage *::after,html.held #gm *{animation-play-state:paused!important}';
  (document.head || document.documentElement).appendChild(css);

  function card(title, line) {
    if (document.getElementById('t3xh') || document.getElementById('t3xs')) return;
    const d = document.createElement('div');
    d.id = 't3xh';
    d.style.cssText =
      'position:fixed;inset:0;z-index:9002;background:rgba(28,22,52,.5);display:flex;align-items:center;justify-content:center;padding:20px;touch-action:none';
    d.innerHTML =
      '<div role="dialog" aria-label="' +
      title +
      '" style="background:#fff;color:#2A2D3A;border-radius:26px;padding:24px 22px 22px;width:100%;max-width:320px;text-align:center;font:600 17px/1.35 Fredoka,Nunito,system-ui,sans-serif;box-shadow:0 14px 34px rgba(28,22,52,.28)"><b style="display:block;font:600 26px/1.2 Fredoka,Nunito,system-ui,sans-serif;margin-bottom:4px">' +
      title +
      '</b><p style="margin:0 0 16px">' +
      line +
      '</p><button type="button" style="display:block;width:100%;min-height:54px;border:0;border-radius:27px;background:#E0317D;color:#fff;font:600 20px/1 Fredoka,Nunito,system-ui,sans-serif;touch-action:manipulation">Keep playing</button></div>';
    ['pointerdown', 'pointermove', 'pointerup', 'touchstart'].forEach(t =>
      d.addEventListener(t, e => e.stopPropagation()),
    );
    d.querySelector('button').addEventListener('click', e => {
      e.stopPropagation();
      d.remove();
      hold('card', false);
    });
    document.body.appendChild(d);
  }
  const live = () =>
    !!FAST[KEY] && !!document.body && !['', 'setup', 'over', 'intro', 'end'].includes(document.body.dataset.ph || '');
  let gone = 0;
  const away = () => {
      if (!gone) gone = D0();
      hold('hide', true);
    },
    back = () => {
      if (document.hidden || !gone) return;
      const far = D0() - gone > 1200;
      gone = 0;
      if (far && live()) {
        hold('card', true);
        card('Paused', 'The game waited for you.');
      }
      hold('hide', false);
    };
  document.addEventListener('visibilitychange', () => (document.hidden ? away() : back()));
  document.addEventListener('freeze', away);
  document.addEventListener('resume', back);
  if (document.hidden) away();
  // the X: "Leave this game?" and "How to play" (here, or the phone app's own)
  SI(() => {
    let o = !!document.getElementById('t3xs');
    try {
      if (!o && parent !== window && parent.document.getElementById('gnxs')) o = true;
    } catch (error) {
      report(error);
    }
    if (o !== why.has('x')) hold('x', o);
  }, 120);
  /* a fast game that came back after a refresh waits for a tap */
  function welcome() {
    if (!live()) return;
    drawing = true;
    hold('card', true);
    card('Welcome back', 'Your game is just as you left it.');
  }
  window.WaitingRoom = {
    hold,
    welcome,
    get on() {
      return on;
    },
    why,
  };
})();
