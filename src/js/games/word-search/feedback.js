(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {}),
    WordSearchLayout = (window.WordSearchLayout = window.WordSearchLayout || {}),
    WordSearchDraw = (window.WordSearchDraw = {});
  const clock = () => performance.now();
  const fx = (k, o) => {
    if (!document.hidden) playEffect(k, o);
  };
  const buzz = p => {
    const userActivation = navigator.userActivation;
    if (userActivation && !userActivation.hasBeenActive) return;
    if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
  };
  const isWordSearchOpen = game => !!game && game.type === 'ws' && route.screen === 'game' && route.id === game.id;

  /* 8 / 49 / 52: words */
  attempt(() => (WORD_SEARCH_THEMES.custom.label = 'Your words'));
  attempt(() => (GAME_COUNTS.ws = ['Race', 3]));
  attempt(
    () =>
      (RULES.ws[5] =
        'You get one hint per game. It rings a word’s first letter. Race: the other player sees it. Speed: it adds 10 seconds.'),
  );

  WordSearchDraw.bell = o => fx(Recordings.ready('bell') ? 'bell' : 'clank', o);

  /* 1: TIME'S UP is a state of the result capsule */
  const tappedAt = {},
    TIME_UP_MS = 1250,
    CAPTION_PATTERN = /<span class="wgcap res (?:win|lose|tie)">[^<]*<\/span>/,
    TIME_UP_CAPTION = '<span class="wgcap res tup">TIME’S UP!</span>';
  const inBeat = game =>
    !!game && game.status === 'done' && tappedAt[game.id] != null && clock() - tappedAt[game.id] < TIME_UP_MS;
  WordSearchDraw.inBeat = inBeat;
  {
    const tu0 = WordSearchStart.timeUp;
    WordSearchStart.timeUp = function (game) {
      const first = !!game && tappedAt[game.id] == null;
      if (first) tappedAt[game.id] = clock();
      let r;
      attempt(() => (r = tu0 && tu0.apply(this, arguments)));
      if (first) {
        ui.g.wscHtml = null;
        setTimeout(() => {
          const go = () => {
            attempt(() => {
              const c = cur();
              if (c && c.id === game.id && isWordSearchOpen(c)) {
                ui.g.wscHtml = null;
                if (drag) ui.needRender = true;
                else render();
              }
            });
          };
          // not in the frame of a HUD face swap
          try {
            if (window.WordSearchHud && WordSearchHud.faceT && clock() - WordSearchHud.faceT < 40) {
              requestAnimationFrame(() => setTimeout(go, 0));
              return;
            }
          } catch (error) {
            report(error);
          }
          go();
        }, TIME_UP_MS + 45);
      }
      return r;
    };
  }
  if (WordSearchLayout.doneMid) {
    const dm0 = WordSearchLayout.doneMid;
    WordSearchLayout.doneMid = function (game) {
      const h = dm0.apply(this, arguments);
      return inBeat(game) ? h.replace(CAPTION_PATTERN, TIME_UP_CAPTION) : h;
    };
  }

  /* 53: the flag in the game bar */
  const FLAG =
    '<button class="hq wsflag" data-act="ws-flag" aria-label="Resign" aria-haspopup="dialog"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M5 2.6v15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5.6 3.6h9.2l-2.3 3.4 2.3 3.4H5.6z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button>';
  const canFlag = game => !!game && game.type === 'ws' && game.status === 'active' && !practice && !!me;
  if (WordSearchLayout.head) {
    const head = WordSearchLayout.head;
    WordSearchLayout.head = function () {
      let h = head.apply(this, arguments); // not beside the nudge button (waiting on the other player: nothing of mine left to give up, and the title needs the room)
      attempt(() => {
        if (canFlag(cur()) && h.indexOf('class="nudge"') < 0) {
          const k = h.indexOf('<button class="hq"');
          if (k >= 0) h = h.slice(0, k) + FLAG + h.slice(k);
        }
      });
      return h;
    };
  }
  function quitOff() {
    const element = document.getElementById('wsquit');
    if (element) element.remove();
    const box = document.querySelector('#view .wsflag');
    if (box) box.setAttribute('aria-expanded', 'false');
  }
  function quitOn(game) {
    quitOff();
    const element = document.querySelector('#view .wsflag');
    if (!element || !canFlag(game)) return;
    const rect = element.getBoundingClientRect(),
      box = document.createElement('div');
    box.id = 'wsquit';
    box.className = 'wsquit';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Resign this game');
    box.innerHTML = `<p><b>Resign this game?</b><span>${esc(nameOf(other(me)))} gets the win.</span></p><div class="wsqrow"><button class="btn ghost" data-act="ws-flagx">Keep playing</button><button class="btn wsqyes" data-act="resign2">Resign</button></div>`;
    box.style.top = Math.round(rect.bottom + 8) + 'px';
    box.style.setProperty('--ax', Math.round(innerWidth - (rect.left + rect.width / 2)) + 'px');
    document.body.appendChild(box);
    element.setAttribute('aria-expanded', 'true');
  }
  document.addEventListener(
    'pointerdown',
    event => {
      const element = document.getElementById('wsquit');
      if (!element) return;
      const target = event.target;
      if (target && target.closest && (target.closest('#wsquit') || target.closest('.wsflag'))) return;
      quitOff();
    },
    true,
  );
  WordSearchDraw.quitOff = quitOff;

  /* the view: capsule state, one string per state */
  wordSearchOnHtml((html, game) => {
    if (!inBeat(game)) return html;
    const beat = html.replace(CAPTION_PATTERN, TIME_UP_CAPTION);
    if (ui.g.wscHtml === html) ui.g.wscHtml = beat;
    return beat;
  });

  /* 50: the start sheet says what the timer belongs to */

  /* 4 / 2 / 12: one clock, on the second */
  const minutesText = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const LOWS = {};
  let TK = 0;
  function lowCue(s) {
    const game = cur();
    if (
      !game ||
      !isWordSearchOpen(game) ||
      game.status !== 'active' ||
      game.mode === 'speed' ||
      !(game.timer > 0) ||
      document.hidden
    )
      return;
    if (s > 30 || s < 1 || LOWS[game.id] === s) return;
    LOWS[game.id] = s;
    if (s === 30) {
      fx('tok', { pitch: 1.3, vol: 1.1 });
      setTimeout(() => fx('tok', { pitch: 1.3, vol: 1.1 }), 150);
      buzz([20, 70, 20]);
    } else if (s <= 10) {
      if (s <= 3) {
        fx('tick', { pitch: 1.5, vol: 1.7 });
        fx('tok', { pitch: 1.45, vol: 0.8 });
        buzz(25);
      } else {
        fx('tick', { pitch: 1.15, vol: 1.25 });
      }
    } else return;
    attempt(() => dispatchEvent(new CustomEvent('ws-lowtime', { detail: { left: s, gid: game.id } })));
  }
  function paint() {
    let next = 0;
    const t = now();
    const element = document.getElementById('ws-timer');
    if (element) {
      const g = cur(),
        st = g && g.type === 'ws' && me ? +(((g.times || {})[me] || {}).start || 0) : 0;
      if (st && +element.dataset.start !== st) element.dataset.start = st;
      const s0 = +element.dataset.start;
      if (s0) {
        const e = Math.max(0, t - s0),
          tx = minutesText(Math.floor(e / 1000));
        if (element.textContent !== tx) element.textContent = tx;
        next = 1000 - (e % 1000);
      }
    }
    const ring = document.getElementById('ws-ring');
    if (ring && ring.dataset.end) {
      /* the game is the truth for the end time (the ring element can be older than the last write) */
      attempt(() => {
        const game = cur();
        if (
          game &&
          game.type === 'ws' &&
          game.status === 'active' &&
          game.endsAt &&
          game.timer > 0 &&
          +ring.dataset.end !== game.endsAt
        ) {
          ring.dataset.end = game.endsAt;
          ring.dataset.total = game.timer * 1000;
        }
      });
      const T = +ring.dataset.total || 1,
        left = Math.min(T, Math.max(0, +ring.dataset.end - t)),
        s = Math.ceil(left / 1000),
        C = 2 * Math.PI * 16,
        arc = ring.querySelector('.arc'),
        element = ring.querySelector('b'),
        tx = minutesText(s);
      if (arc) arc.setAttribute('stroke-dashoffset', (C * (1 - left / T)).toFixed(2));
      if (element && element.textContent !== tx) element.textContent = tx;
      const low = left <= 30000,
        l10 = left <= 10000 && left > 0;
      if (ring.classList.contains('low') !== low) ring.classList.toggle('low', low);
      if (ring.classList.contains('low10') !== l10) ring.classList.toggle('low10', l10);
      if (left > 0) {
        lowCue(s);
        const n = left % 1000 || 1000;
        next = next ? Math.min(next, n) : n;
      }
    }
    return next;
  }
  function arm() {
    clearTimeout(TK);
    TK = 0;
    let n = 0;
    attempt(() => (n = paint()));
    if (n) TK = setTimeout(arm, Math.max(4, Math.ceil(n) + 2));
  }
  WordSearchDraw.clock = 1;
  WordSearchDraw.arm = arm;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) arm();
  });

  /* 15: the other player's Ready and rematch offer are heard */
  function heard(game) {
    const opponent = other(me),
      G0 = ui.g;
    const rd = !!(game.ready || {})[opponent],
      wait = game.status === 'active' && !!(WordSearchStart.waiting && WordSearchStart.waiting(game));
    if (G0.wsdInit && wait && rd && !G0.wsdRd && !(game.ready || {})[me]) {
      playSound('ding');
    }
    G0.wsdRd = rd;
    let rm = null;
    attempt(() => (rm = game.status === 'done' ? rematchGameOf(game) : null));
    const rid = rm && rm.by !== me ? rm.id : '';
    if (G0.wsdInit && rid && G0.wsdRm !== rid) {
      playSound('ding');
    }
    G0.wsdRm = rid;
    G0.wsdInit = 1;
  }

  wordSearchOnDraw(() => {
    arm();
  });
  wordSearchOnDraw(game => {
    if (me) heard(game);
  });
  wordSearchOnDraw(game => {
    /* after the TIME'S UP beat nothing of the in-place edit may be left */
    if (game.status === 'done' && !inBeat(game)) {
      const element = document.querySelector('#view .wgw.ws .wgmid .wsmeta');
      if (element && element.style.visibility) element.style.visibility = '';
      const box = document.querySelector('#view .wgw.ws .wgcap.res.tup');
      if (box && tappedAt[game.id] != null) {
        ui.g.wscHtml = null;
        setTimeout(() => {
          const c2 = cur();
          if (c2 && c2.id === game.id && document.querySelector('#view .wgw.ws .wgcap.res.tup')) {
            ui.g.wscHtml = null;
            render();
          }
        }, 30);
      }
    }
    if (game.status !== 'active') quitOff();
  });

  /* 18 / 53: taps */
  const act0 = G.ws.act;
  G.ws.act = function (action, t, game) {
    if (action === 'ws-flag') {
      if (document.getElementById('wsquit')) {
        quitOff();
        fx('tick', { pitch: 0.8 });
      } else {
        quitOn(game);
        fx('tok', { pitch: 0.85 });
        buzz(15);
      }
      return;
    }
    if (action === 'ws-flagx') {
      quitOff();
      fx('tick', { pitch: 0.8 });
      return;
    }
    const done = act0.apply(this, arguments);
    if (action === 'ws-ready' || action === 'ws-go' || action === 'ws-clock') buzz(20);
    return done;
  };
  /* leaving the game closes the little card */
  {
    around(go, (next, ...args) => {
      quitOff();
      return next(...args);
    });
  }
  document.addEventListener(
    'click',
    event => {
      const button = event.target && event.target.closest && event.target.closest('[data-act]');
      if (button && (button.dataset.act === 'home' || button.dataset.act === 'resign2')) setTimeout(quitOff, 0);
    },
    true,
  );

  /* 14: controls that made no sound */
  document.addEventListener(
    'click',
    event => {
      const target = event.target;
      if (!target || !target.closest) return;
      const element = target.closest('[data-act]'),
        action = element && !element.disabled ? element.dataset.act : '';
      if (!action) return;
      let sound = null,
        hz = 0;
      if (action === 'ws-play') sound = ['pop', { pitch: 1.12, vol: 0.85 }];
      else if (action === 'open' && element.closest('#view .wgw.ws')) sound = ['pop', { vol: 0.7 }];
      else if (action === 'resign') {
        sound = ['tok', { pitch: 0.85 }];
        hz = 15;
      } else if (action === 'resign2') {
        sound = ['thunk', { vol: 0.9 }];
        hz = [30, 40, 30];
      } else if (action === 'archive') sound = ['tick', { pitch: 0.8 }];
      if (!sound) return;
      if (hz) buzz(hz);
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

  /* picking a theme from the list answers like the option chips do */
  document.addEventListener('change', event => {
    if (event.target && event.target.id === 'ws-theme') fx('tick', { pitch: 1.05 });
  });

  /* 13 (shared): clearing a finished game can be taken back for 5 s */
  let clearTimer = 0;
  function stopClearing() {
    clearTimeout(clearTimer);
    const element = document.getElementById('gnclr');
    if (element) element.remove();
  }
  function startClearing(id) {
    stopClearing();
    const element = document.createElement('div');
    element.id = 'gnclr';
    element.setAttribute('role', 'status');
    element.innerHTML = '<span>Game cleared</span><button type="button">Undo</button>';
    element.querySelector('button').addEventListener('click', () => {
      stopClearing();
      playEffect('tick', { pitch: 1.1 });
      store.update(id, { archived: false });
    });
    /* above the tab bar, never on it */
    const box = document.querySelector('[data-act=tab][data-t=play]'),
      bar = box && box.parentElement,
      rect = bar && bar.getBoundingClientRect();
    if (rect && rect.height > 0 && rect.top > innerHeight * 0.6 && rect.bottom > innerHeight - 4)
      element.style.bottom = Math.round(innerHeight - rect.top + 10) + 'px';
    document.body.appendChild(element);
    clearTimer = setTimeout(stopClearing, 5000);
  }
  document.addEventListener(
    'click',
    event => {
      const button = event.target && event.target.closest && event.target.closest('[data-act=archive]');
      if (!button || button.disabled || !button.dataset.id) return;
      const id = button.dataset.id;
      let n = 0;
      const look = () => {
        const game = games.find(game => game.id === id);
        if (game && game.archived) {
          startClearing(id);
          return;
        }
        if (++n < 12) setTimeout(look, 60);
      };
      setTimeout(look, 30);
    },
    true,
  );
  WordSearchDraw.clrOff = stopClearing;
})();
