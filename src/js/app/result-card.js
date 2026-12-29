/* shell: confetti behind the result card, card fades out, sheets close by a tap outside or a swipe down */
(() => {
  const clock = () => performance.now();
  /* a new result card plays the win tune and buzzes for a win, a loss or a tie */
  function announce(card) {
    if (!card.classList || !card.classList.contains('chres')) return;
    const caption = card.querySelector('.chrescap'),
      result = ['win', 'lose'].find(kind => caption && caption.classList.contains(kind));
    if (result === 'win') WinTune.play();
    setTimeout(() => PhoneBuzz.play(result || 'medium'), 30);
  }
  new MutationObserver(changes => changes.forEach(({ addedNodes }) => addedNodes.forEach(announce))).observe(
    document.body,
    { childList: true },
  );
  /* the result card fades out instead of vanishing */
  const syncPlain = window.syncCharacterRow;
  window.syncCharacterRow = function (options) {
    const r = syncPlain ? syncPlain.apply(this, arguments) : undefined;
    if (options && options.addEventListener && !options.fadesIn) {
      options.fadesIn = 1;
      options.addEventListener('click', event => {
        try {
          if (options.isConnected || options.wasRemoved) return;
          options.wasRemoved = 1;
          let hold = false,
            old = null;
          attempt(() => {
            const c = cur();
            old = c && c.id;
            hold =
              !!(event.target && event.target.closest && event.target.closest('[data-act=rematch]')) &&
              !!c &&
              c.type === 'ws' &&
              !!document.querySelector('#view>.wgw.ws.wsc');
          });
          options.classList.add('chgone');
          options.style.animation = 'none';
          options.style.pointerEvents = 'none';
          options.setAttribute('aria-hidden', 'true');
          document.body.appendChild(options);
          const startTime = clock(),
            out = () => {
              try {
                if (!options.animate || LESS_MOTION) {
                  options.remove();
                  return;
                }
                const a = options.animate([{ opacity: 1 }, { opacity: 0 }], {
                  duration: 150,
                  easing: 'cubic-bezier(.4,0,1,1)',
                  fill: 'forwards',
                });
                a.onfinish = a.oncancel = () => options.remove();
                setTimeout(() => options.remove(), 260);
              } catch (_) {
                options.remove();
              }
            };
          if (!hold) {
            out();
            return;
          }
          const wait = () => {
            let sw = false;
            try {
              const element = document.querySelector('#view>.wgw.ws.wsc');
              sw = !element || element.dataset.gid !== old || route.screen !== 'game';
            } catch (_) {
              sw = true;
            }
            if (sw || clock() - startTime > 500) out();
            else requestAnimationFrame(wait);
          };
          requestAnimationFrame(wait);
        } catch (_) {
          try {
            options.remove();
          } catch (__) {}
        }
      });
    }
    return r;
  };
  /* sheets: tap outside the start sheet, swipe the grabber down */
  const closable = () => !!ui.modal && (ui.modal.indexOf('new-') === 0 || ui.modal.indexOf('rules-') === 0);
  function slideOut(element, from) {
    if (element) {
      if (element.isLeaving) return;
      element.isLeaving = 1;
    }
    playEffect('tick', { pitch: 0.7 });
    const fin = () => {
      attempt(() => {
        if (closable()) closeModal();
      });
      attempt(() => {
        const modal = document.getElementById('modal');
        if (modal) modal.style.pointerEvents = '';
        if (element && element.slideIn) {
          const slideIn = element.slideIn;
          element.slideIn = null;
          slideIn.cancel();
        }
      });
    };
    if (!element || !element.animate || LESS_MOTION) {
      fin();
      return;
    }
    element.style.animation = 'none';
    const a = element.animate([{ transform: `translateY(${from || 0}px)` }, { transform: 'translateY(105%)' }], {
      duration: 190,
      easing: 'cubic-bezier(.4,0,1,1)',
      fill: 'forwards',
    });
    attempt(() => {
      const modal = document.getElementById('modal');
      if (modal && modal.animate) {
        modal.style.pointerEvents = 'none';
        element.slideIn = modal.animate(
          [{ backgroundColor: getComputedStyle(modal).backgroundColor }, { backgroundColor: 'rgba(17,17,20,0)' }],
          { duration: 190, easing: 'linear', fill: 'forwards' },
        );
      }
    });
    a.onfinish = fin;
    setTimeout(fin, 260);
  }
  window.slideSheetOut = slideOut;
  /* a tap on the dimmed area: pointer events, because iPhone Safari sends no click to a plain element */
  let od = null;
  document.addEventListener(
    'pointerdown',
    event => {
      try {
        od =
          event.target && event.target.id === 'modal' && ui.modal && ui.modal.indexOf('new-') === 0
            ? { x: event.clientX, y: event.clientY, t: clock() }
            : null;
      } catch (_) {
        od = null;
      }
    },
    true,
  );
  document.addEventListener(
    'pointerup',
    event => {
      const o = od;
      od = null;
      if (!o || !event.target || event.target.id !== 'modal' || !ui.modal || ui.modal.indexOf('new-') !== 0) return;
      if (Math.hypot(event.clientX - o.x, event.clientY - o.y) < 12 && clock() - o.t < 600)
        slideOut(document.querySelector('#modal .sheet'), 0);
    },
    true,
  );
  let swipe = null;
  document.addEventListener(
    'pointerdown',
    event => {
      swipe = null;
      if (!closable()) return;
      const element = event.target.closest && event.target.closest('#modal .sheet');
      if (!element || element.scrollTop > 0) return;
      if (event.target.closest('button,select,input,textarea,a,[data-act]')) return;
      const rect = element.getBoundingClientRect();
      if (event.clientY - rect.top > 56) return;
      swipe = { sh: element, y: event.clientY, id: event.pointerId, t: clock(), dy: 0, on: 0 };
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    event => {
      if (!swipe || event.pointerId !== swipe.id) return;
      const dy = Math.max(0, event.clientY - swipe.y);
      swipe.dy = dy;
      if (dy > 5 || swipe.on) {
        if (!swipe.on) {
          swipe.on = 1;
          swipe.sh.style.animation = 'none';
        }
        swipe.sh.style.transform = `translateY(${dy.toFixed(1)}px)`;
      }
    },
    true,
  );
  const endSwipe = event => {
    if (!swipe || (event.pointerId != null && event.pointerId !== swipe.id)) return;
    const s = swipe;
    swipe = null;
    if (!s.on) return;
    const v = s.dy / Math.max(1, clock() - s.t);
    if (s.dy > 70 || (s.dy > 24 && v > 0.5)) {
      s.sh.style.transform = '';
      slideOut(s.sh, s.dy);
    } else {
      s.sh.style.transform = '';
      if (s.sh.animate && !LESS_MOTION)
        s.sh.animate([{ transform: `translateY(${s.dy}px)` }, { transform: 'translateY(0)' }], {
          duration: 200,
          easing: 'cubic-bezier(.2,.9,.3,1.2)',
        });
    }
  };
  document.addEventListener('pointerup', endSwipe, true);
  document.addEventListener('pointercancel', endSwipe, true);
  document.addEventListener(
    'touchmove',
    event => {
      if (swipe && event.cancelable) event.preventDefault();
    },
    { passive: false },
  );
  /* Word Search help sheet: mark it, and show a fade where a list still scrolls */
  around(renderModal, (next, ...args) => {
    const r = next(...args);
    if (ui.modal === 'rules-ws') {
      const element = document.querySelector('#modal .sheet');
      if (element) {
        element.classList.add('wsr');
        const cue = () => {
          element.querySelectorAll('ol,ul').forEach(element => {
            const more =
              element.scrollHeight > element.clientHeight + 2 &&
              element.scrollTop + element.clientHeight < element.scrollHeight - 2;
            element.classList.toggle('wsmore', more);
            if (!element.cueGiven) {
              element.cueGiven = 1;
              element.addEventListener('scroll', cue, { passive: true });
            }
          });
        };
        requestAnimationFrame(cue);
      }
    }
    return r;
  });
})();
