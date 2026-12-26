(() => {
  /* 41: holiday pieces: 4, small, slow, soft; the host sits behind the page (z-index -1 in the CSS) */
  const Q74H = [
    [11, -4, 30, 14],
    [37, -19, 38, 17],
    [63, -11, 26, 13],
    [87, -27, 34, 18],
  ];

  around(holApply, (next, ...args) => {
    const r = next(...args);
    try {
      const fx = document.getElementById('holfx');
      if (fx && fx.dataset.h && fx.dataset.q74 !== fx.dataset.h) {
        const h = fx.dataset.h;
        fx.dataset.q74 = h;
        fx.innerHTML = Q74H.map(
          ([l, d, t, z]) =>
            `<i style="left:${l}%;animation-delay:${d}s;animation-duration:${t}s;font-size:${z}px">${HOL[h][1]}</i>`,
        ).join('');
      }
    } catch (e) {
      report(e);
    }
    return r;
  });
  /* 42: the other player's colour is locked */
  const gcTheirs = v => {
    try {
      const p = me || 'p1';
      return +v === gcIdx(other(p)) && +v !== gcIdx(p);
    } catch (_) {
      return false;
    }
  };
  const gcNope = el => {
    try {
      gnFx('tok');
    } catch (e) {
      report(e);
    }
    try {
      navigator.vibrate && navigator.vibrate(12);
    } catch (e) {
      report(e);
    }
    try {
      if (el && el.animate && !GN_RM)
        el.animate(
          [
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(4px)' },
            { transform: 'translateX(-2px)' },
            { transform: 'translateX(0)' },
          ],
          { duration: 260, easing: 'ease-out' },
        );
    } catch (e) {
      report(e);
    }
  };

  around(gcSet, async (next, ...args) => {
    const [v] = args;
    if (gcTheirs(v)) {
      gcNope(
        document.querySelector('#modal .gcsw[data-v="' + +v + '"]') ||
          document.querySelector('.gcsw[data-v="' + +v + '"]'),
      );
      return;
    }
    return next(...args);
  });
  const gcMark = () => {
    try {
      document.querySelectorAll('.gcsw').forEach(b => {
        const t = b.classList.contains('theirs');
        if (t !== (b.getAttribute('aria-disabled') === 'true'))
          t ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled');
      });
      document.querySelectorAll('[data-chk=gcol]').forEach(b => {
        const t = gcTheirs(b.dataset.chv);
        if (t !== b.classList.contains('theirs')) {
          b.classList.toggle('theirs', t);
          t ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled');
        }
      });
    } catch (e) {
      report(e);
    }
  };
  document.addEventListener(
    'click',
    e => {
      try {
        const b = e.target && e.target.closest && e.target.closest('[data-chk=gcol]');
        if (b && gcTheirs(b.dataset.chv)) {
          e.stopImmediatePropagation();
          e.preventDefault();
          b.classList.add('theirs');
          gcNope(b);
          return;
        }
        if (e.target.closest && e.target.closest('.chsw,.chtile,.gcsw,[data-act=chars],[data-act=rules]'))
          setTimeout(gcMark, 0);
      } catch (e) {
        report(e);
      }
    },
    true,
  );

  around(renderModal, (next, ...args) => {
    const r = next(...args);
    try {
      if (document.querySelector('#modal .gcsw')) gcMark();
    } catch (e) {
      report(e);
    }
    return r;
  });
  /* 43: a colour change from the other phone shows at once (Word Search's render wrapper may skip the shell render) */
  let gk74 = null;

  around(render, (next, ...args) => {
    let ch = false;
    try {
      const k = gcIdx('p1') + '|' + gcIdx('p2');
      if (k !== gk74) {
        ch = gk74 !== null;
        gk74 = k;
        if (ch) {
          gcApply();
          try {
            if (ui.g) ui.g.wscHtml = null;
          } catch (e) {
            report(e);
          }
        }
      }
    } catch (e) {
      report(e);
    }
    const r = next(...args);
    if (ch) {
      try {
        if (ui.modal && document.querySelector('#modal .gcsw')) renderModal();
      } catch (e) {
        report(e);
      }
    }
    try {
      if (document.querySelector('#modal .gcsw,[data-chk=gcol]')) gcMark();
    } catch (e) {
      report(e);
    }
    return r;
  });
  /* 47: outside games the toast drops in under the header, not on it */

  let tt74 = 0;
  around(toast, (next, ...args) => {
    const [m] = args;
    const r = next(...args);
    /*mf-toast*/ requestAnimationFrame(() => {
      try {
        const t = document.getElementById('toast');
        if (t && !t.hidden) {
          if (document.body.classList.contains('ingame')) t.style.top = '';
          else {
            let b = 0;
            for (const e of document.querySelectorAll('.wrap>header.top,#view>.bar')) {
              const q = e.getBoundingClientRect();
              if (q.height > 0 && q.bottom > b && q.bottom < innerHeight * 0.4) b = q.bottom;
            }
            t.style.top = b > 0 ? Math.round(b + 6) + 'px' : '';
          }
          clearTimeout(tt74);
          tt74 = setTimeout(() => {
            try {
              if (t.hidden) t.style.top = '';
            } catch (e) {
              report(e);
            }
          }, 2700);
        }
      } catch (e) {
        report(e);
      }
    });
    return r;
  });
  /* 46: menu-screen controls and the face in a game header answer with a light sound */
  document.addEventListener(
    'click',
    e => {
      try {
        const t = e.target;
        if (!t || !t.closest) return;
        const b = t.closest('[data-act],button'),
          a = b && !b.disabled ? b.dataset.act || 'btn' : '';
        let sn = null;
        const inGame = document.body.classList.contains('ingame'),
          face = !b && t.closest('.chava');
        if (face) sn = ['tick', { pitch: 1.2, vol: 0.8 }];
        else if (!a) return;
        else if (a === 'tab') sn = ['tick', { pitch: b.classList.contains('on') ? 0.9 : 1.05, vol: 0.85 }];
        else if (a === 'open') sn = ['pop', { vol: 0.65 }];
        else if (a === 'prof-x' || a === 'prof') sn = ['tick', { pitch: 0.8 }];
        else if (a === 'switch') sn = ['tick', { vol: 0.8 }];
        else if (inGame && t.closest('#modal') && /^(who|me-|names|cancel)/.test(a)) sn = ['tick', { pitch: 0.8 }];
        else if (!inGame && !t.closest('#modal') && t.closest('.wrap')) sn = ['tick', { vol: 0.8 }];
        if (!sn) return;
        const t0 = performance.now(),
          go = () => {
            if ((window.__gnSndT || 0) >= t0) return;
            try {
              gnFx(sn[0], sn[1]);
            } catch (e) {
              report(e);
            }
          };
        try {
          const c = new MessageChannel();
          c.port1.onmessage = () => {
            c.port1.close();
            go();
          };
          c.port2.postMessage(0);
        } catch (_) {
          setTimeout(go, 0);
        }
      } catch (e) {
        report(e);
      }
    },
    true,
  );
})();
