/* shell: confetti behind the result card, card fades out, sheets close by a tap outside or a swipe down */
(() => {
  const P = () => performance.now();
  /* confetti from behind the card */
  try {
    const c0 = gnConfetti;
    gnConfetti = function (n) {
      const r = c0.apply(this, arguments);
      try {
        const card = document.querySelector('body>.chres:not(.chgone)'),
          cv = document.body.lastElementChild;
        if (card && cv && cv !== card && cv.classList && cv.classList.contains('gnconf')) {
          cv.classList.add('behind');
          card.insertBefore(cv, card.firstChild);
        }
      } catch (e) {
        report(e);
      }
      return r;
    };
    try {
      window.gnConfetti = gnConfetti;
    } catch (e) {
      report(e);
    }
  } catch (e) {
    report(e);
  }
  /* the result card fades out instead of vanishing */
  try {
    const sync0 = window.__chresSync;
    window.__chresSync = function (o) {
      const r = sync0 ? sync0.apply(this, arguments) : undefined;
      try {
        if (o && o.addEventListener && !o.__fade) {
          o.__fade = 1;
          o.addEventListener('click', e => {
            try {
              if (o.isConnected || o.__gone) return;
              o.__gone = 1;
              let hold = false,
                old = null;
              try {
                const c = cur();
                old = c && c.id;
                hold =
                  !!(e.target && e.target.closest && e.target.closest('[data-act=rematch]')) &&
                  !!c &&
                  c.type === 'ws' &&
                  !!document.querySelector('#view>.wgw.ws.wsc');
              } catch (e) {
                report(e);
              }
              o.classList.add('chgone');
              o.style.animation = 'none';
              o.style.pointerEvents = 'none';
              o.setAttribute('aria-hidden', 'true');
              document.body.appendChild(o);
              const t0 = P(),
                out = () => {
                  try {
                    if (!o.animate || GN_RM) {
                      o.remove();
                      return;
                    }
                    const a = o.animate([{ opacity: 1 }, { opacity: 0 }], {
                      duration: 150,
                      easing: 'cubic-bezier(.4,0,1,1)',
                      fill: 'forwards',
                    });
                    a.onfinish = a.oncancel = () => o.remove();
                    setTimeout(() => o.remove(), 260);
                  } catch (_) {
                    o.remove();
                  }
                };
              if (!hold) {
                out();
                return;
              }
              const wait = () => {
                let sw = false;
                try {
                  const w = document.querySelector('#view>.wgw.ws.wsc');
                  sw = !w || w.dataset.gid !== old || route.screen !== 'game';
                } catch (_) {
                  sw = true;
                }
                if (sw || P() - t0 > 500) out();
                else requestAnimationFrame(wait);
              };
              requestAnimationFrame(wait);
            } catch (_) {
              try {
                o.remove();
              } catch (__) {}
            }
          });
        }
      } catch (e) {
        report(e);
      }
      return r;
    };
  } catch (e) {
    report(e);
  }
  /* sheets: tap outside the start sheet, swipe the grabber down */
  const closable = () => !!ui.modal && (ui.modal.indexOf('new-') === 0 || ui.modal.indexOf('rules-') === 0);
  function slideOut(sh, from) {
    if (sh) {
      if (sh.__out) return;
      sh.__out = 1;
    }
    try {
      gnFx('tick', { pitch: 0.7 });
    } catch (e) {
      report(e);
    }
    const fin = () => {
      try {
        if (closable()) closeModal();
      } catch (e) {
        report(e);
      }
      try {
        const m = document.getElementById('modal');
        if (m) m.style.pointerEvents = '';
        if (sh && sh.__mA) {
          const x = sh.__mA;
          sh.__mA = null;
          x.cancel();
        }
      } catch (e) {
        report(e);
      }
    };
    if (!sh || !sh.animate || GN_RM) {
      fin();
      return;
    }
    sh.style.animation = 'none';
    const a = sh.animate([{ transform: `translateY(${from || 0}px)` }, { transform: 'translateY(105%)' }], {
      duration: 190,
      easing: 'cubic-bezier(.4,0,1,1)',
      fill: 'forwards',
    });
    try {
      const m = document.getElementById('modal');
      if (m && m.animate) {
        m.style.pointerEvents = 'none';
        sh.__mA = m.animate(
          [{ backgroundColor: getComputedStyle(m).backgroundColor }, { backgroundColor: 'rgba(17,17,20,0)' }],
          { duration: 190, easing: 'linear', fill: 'forwards' },
        );
      }
    } catch (e) {
      report(e);
    }
    a.onfinish = fin;
    setTimeout(fin, 260);
  }
  window.__gnSlideOut = slideOut;
  /* a tap on the dimmed area: pointer events, because iPhone Safari sends no click to a plain element */
  let od = null;
  document.addEventListener(
    'pointerdown',
    e => {
      try {
        od =
          e.target && e.target.id === 'modal' && ui.modal && ui.modal.indexOf('new-') === 0
            ? { x: e.clientX, y: e.clientY, t: P() }
            : null;
      } catch (_) {
        od = null;
      }
    },
    true,
  );
  document.addEventListener(
    'pointerup',
    e => {
      try {
        const o = od;
        od = null;
        if (!o || !e.target || e.target.id !== 'modal' || !ui.modal || ui.modal.indexOf('new-') !== 0) return;
        if (Math.hypot(e.clientX - o.x, e.clientY - o.y) < 12 && P() - o.t < 600)
          slideOut(document.querySelector('#modal .sheet'), 0);
      } catch (e) {
        report(e);
      }
    },
    true,
  );
  let sw = null;
  document.addEventListener(
    'pointerdown',
    e => {
      try {
        sw = null;
        if (!closable()) return;
        const sh = e.target.closest && e.target.closest('#modal .sheet');
        if (!sh || sh.scrollTop > 0) return;
        if (e.target.closest('button,select,input,textarea,a,[data-act]')) return;
        const r = sh.getBoundingClientRect();
        if (e.clientY - r.top > 56) return;
        sw = { sh, y: e.clientY, id: e.pointerId, t: P(), dy: 0, on: 0 };
      } catch (e) {
        report(e);
      }
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!sw || e.pointerId !== sw.id) return;
      const dy = Math.max(0, e.clientY - sw.y);
      sw.dy = dy;
      if (dy > 5 || sw.on) {
        if (!sw.on) {
          sw.on = 1;
          sw.sh.style.animation = 'none';
        }
        sw.sh.style.transform = `translateY(${dy.toFixed(1)}px)`;
      }
    },
    true,
  );
  const swEnd = e => {
    if (!sw || (e.pointerId != null && e.pointerId !== sw.id)) return;
    const s = sw;
    sw = null;
    if (!s.on) return;
    const v = s.dy / Math.max(1, P() - s.t);
    if (s.dy > 70 || (s.dy > 24 && v > 0.5)) {
      s.sh.style.transform = '';
      slideOut(s.sh, s.dy);
    } else {
      s.sh.style.transform = '';
      if (s.sh.animate && !GN_RM)
        s.sh.animate([{ transform: `translateY(${s.dy}px)` }, { transform: 'translateY(0)' }], {
          duration: 200,
          easing: 'cubic-bezier(.2,.9,.3,1.2)',
        });
    }
  };
  document.addEventListener('pointerup', swEnd, true);
  document.addEventListener('pointercancel', swEnd, true);
  document.addEventListener(
    'touchmove',
    e => {
      if (sw && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  /* Word Search help sheet: mark it, and show a fade where a list still scrolls */
  try {
    around(renderModal, (next, ...args) => {
      const r = next(...args);
      try {
        if (ui.modal === 'rules-ws') {
          const sh = document.querySelector('#modal .sheet');
          if (sh) {
            sh.classList.add('wsr');
            const cue = () => {
              sh.querySelectorAll('ol,ul').forEach(l => {
                const more = l.scrollHeight > l.clientHeight + 2 && l.scrollTop + l.clientHeight < l.scrollHeight - 2;
                l.classList.toggle('wsmore', more);
                if (!l.__cue) {
                  l.__cue = 1;
                  l.addEventListener('scroll', cue, { passive: true });
                }
              });
            };
            requestAnimationFrame(cue);
          }
        }
      } catch (e) {
        report(e);
      }
      return r;
    });
  } catch (e) {
    report(e);
  }
})();
