(() => {
  /* 41: holiday pieces: 4, small, slow, soft; the host sits behind the page (z-index -1 in the CSS) */
  const HEART_SHAPES = [
    [11, -4, 30, 14],
    [37, -19, 38, 17],
    [63, -11, 26, 13],
    [87, -27, 34, 18],
  ];

  around(applyHoliday, (next, ...args) => {
    const r = next(...args);
    attempt(() => {
      const element = document.getElementById('holfx');
      if (element && element.dataset.h && element.dataset.forGame !== element.dataset.h) {
        const height = element.dataset.h;
        element.dataset.forGame = height;
        element.innerHTML = HEART_SHAPES.map(
          ([l, d, t, z]) =>
            `<i style="left:${l}%;animation-delay:${d}s;animation-duration:${t}s;font-size:${z}px">${HOLIDAYS[height][1]}</i>`,
        ).join('');
      }
    });
    return r;
  });
  /* 42: the other player's colour is locked */
  const theirGameColor = v => {
    try {
      const p = me || 'p1';
      return +v === gameColorIndex(other(p)) && +v !== gameColorIndex(p);
    } catch (_) {
      return false;
    }
  };
  const gameColorTaken = el => {
    playEffect('tok');
    navigator.vibrate(12);
    attempt(() => {
      if (el && el.animate && !LESS_MOTION)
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
    });
  };

  around(setGameColor, async (next, ...args) => {
    const [v] = args;
    if (theirGameColor(v)) {
      gameColorTaken(
        document.querySelector('#modal .gcsw[data-v="' + +v + '"]') ||
          document.querySelector('.gcsw[data-v="' + +v + '"]'),
      );
      return;
    }
    return next(...args);
  });
  const markGameColor = () => {
    attempt(() => {
      document.querySelectorAll('.gcsw').forEach(element => {
        const t = element.classList.contains('theirs');
        if (t !== (element.getAttribute('aria-disabled') === 'true'))
          t ? element.setAttribute('aria-disabled', 'true') : element.removeAttribute('aria-disabled');
      });
      document.querySelectorAll('[data-chk=gcol]').forEach(element => {
        const t = theirGameColor(element.dataset.chv);
        if (t !== element.classList.contains('theirs')) {
          element.classList.toggle('theirs', t);
          t ? element.setAttribute('aria-disabled', 'true') : element.removeAttribute('aria-disabled');
        }
      });
    });
  };
  document.addEventListener(
    'click',
    event => {
      const button = event.target && event.target.closest && event.target.closest('[data-chk=gcol]');
      if (button && theirGameColor(button.dataset.chv)) {
        event.stopImmediatePropagation();
        event.preventDefault();
        button.classList.add('theirs');
        gameColorTaken(button);
        return;
      }
      if (event.target.closest && event.target.closest('.chsw,.chtile,.gcsw,[data-act=chars],[data-act=rules]'))
        setTimeout(markGameColor, 0);
    },
    true,
  );

  around(renderModal, (next, ...args) => {
    const r = next(...args);
    attempt(() => {
      if (document.querySelector('#modal .gcsw')) markGameColor();
    });
    return r;
  });
  /* 43: a colour change from the other phone shows at once (Word Search's render wrapper may skip the shell render) */
  let gameKeySeen = null;

  around(render, (next, ...args) => {
    let ch = false;
    attempt(() => {
      const k = gameColorIndex('p1') + '|' + gameColorIndex('p2');
      if (k !== gameKeySeen) {
        ch = gameKeySeen !== null;
        gameKeySeen = k;
        if (ch) {
          applyGameColor();
          if (ui.g) ui.g.wscHtml = null;
        }
      }
    });
    const r = next(...args);
    if (ch) {
      attempt(() => {
        if (ui.modal && document.querySelector('#modal .gcsw')) renderModal();
      });
    }
    attempt(() => {
      if (document.querySelector('#modal .gcsw,[data-chk=gcol]')) markGameColor();
    });
    return r;
  });
  /* 47: outside games the toast drops in under the header, not on it */

  let toastSeenAt = 0;
  around(toast, (next, ...args) => {
    const r = next(...args);
    requestAnimationFrame(() => {
      const toast = document.getElementById('toast');
      if (toast && !toast.hidden) {
        if (document.body.classList.contains('ingame')) toast.style.top = '';
        else {
          let bottom = 0;
          for (const element of document.querySelectorAll('.wrap>header.top,#view>.bar')) {
            const rect = element.getBoundingClientRect();
            if (rect.height > 0 && rect.bottom > bottom && rect.bottom < innerHeight * 0.4) bottom = rect.bottom;
          }
          toast.style.top = bottom > 0 ? Math.round(bottom + 6) + 'px' : '';
        }
        clearTimeout(toastSeenAt);
        toastSeenAt = setTimeout(() => {
          if (toast.hidden) toast.style.top = '';
        }, 2700);
      }
    });
    return r;
  });
  /* 46: menu-screen controls and the face in a game header answer with a light sound */
  document.addEventListener(
    'click',
    event => {
      const target = event.target;
      if (!target || !target.closest) return;
      const element = target.closest('[data-act],button'),
        action = element && !element.disabled ? element.dataset.act || 'btn' : '';
      let sound = null;
      const inGame = document.body.classList.contains('ingame'),
        face = !element && target.closest('.chava');
      if (face) sound = ['tick', { pitch: 1.2, vol: 0.8 }];
      else if (!action) return;
      else if (action === 'tab') sound = ['tick', { pitch: element.classList.contains('on') ? 0.9 : 1.05, vol: 0.85 }];
      else if (action === 'open') sound = ['pop', { vol: 0.65 }];
      else if (action === 'prof-x' || action === 'prof') sound = ['tick', { pitch: 0.8 }];
      else if (action === 'switch') sound = ['tick', { vol: 0.8 }];
      else if (inGame && target.closest('#modal') && /^(who|me-|names|cancel)/.test(action))
        sound = ['tick', { pitch: 0.8 }];
      else if (!inGame && !target.closest('#modal') && target.closest('.wrap')) sound = ['tick', { vol: 0.8 }];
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
})();
