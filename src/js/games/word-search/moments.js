/* Word Search ready screen, countdown, GO, big-moment sounds */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {});
  const clock = () => performance.now();
  const fx = (k, o) => {
    if (!document.hidden) playEffect(k, o);
  };
  /*
   * no buzz before the first touch on this page (Chrome logs a blocked vibrate as an error, e.g.
   * after a reload mid-countdown)
   */
  const buzz = p => {
    const userActivation = navigator.userActivation;
    if (userActivation && !userActivation.hasBeenActive) return;
    if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
  };
  let BEAT = 0,
    TUP = null;
  const SET = {},
    timeUpShown = {};
  /* the result card waits: for the end-of-game beat, and until the result has been the same for 0.8 s */
  WordSearchStart.hold = game => {
    if (!game || game.status !== 'done') return false;
    const s = SET[game.id] || (SET[game.id] = { w: game.winner, t: clock() });
    if (s.w !== game.winner) {
      s.w = game.winner;
      s.t = clock();
    }
    return (
      clock() - s.t < (window.WordSearchFaces && WordSearchFaces.steady ? WordSearchFaces.steady(game) : 800) ||
      clock() < BEAT
    );
  };
  setTimeout(() => {
    const prev = window.holdResultCard;
    window.holdResultCard = game =>
      game && game.type === 'ws' ? WordSearchStart.hold(game) : prev ? prev(game) : false;
  }, 0);

  const digit = left => (left > 3000 ? '' : String(Math.max(1, Math.ceil(left / 1000))));

  /* 3-2-1-GO */
  let RUN = 0,
    goSign = null,
    FB = 0,
    endBannerTimer = 0,
    endKeyShown = '';
  function punch(el) {
    try {
      if (LESS_MOTION || !el.animate) return;
      el.animate(
        [
          { transform: 'scale(1.75)', opacity: 0.35 },
          { transform: 'scale(.93)', opacity: 1, offset: 0.6 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
    } catch (error) {
      report(error);
    }
  }
  function countdownTick() {
    const element = document.getElementById('ws-cd2');
    if (!element) {
      RUN = 0;
      return false;
    }
    const left = +element.dataset.at - now();
    if (left <= 0) {
      RUN = 0;
      clearTimeout(FB);
      const g = cur();
      if (goSign && g && goSign.id === g.id) return false;
      goSign = { id: g && g.id, t: clock() };
      attempt(() => {
        if (window.WordSearchHud) WordSearchHud.go = goSign;
      });
      fx('coin', { pitch: 1.25 });
      fx('whoosh', { vol: 0.5 });
      buzz([30, 40, 60]);
      if (drag) ui.needRender = true;
      else render();
      return false;
    }
    const k = digit(left);
    if (element.dataset.k !== k) {
      element.dataset.k = k;
      element.textContent = k;
      if (k) {
        punch(element);
        fx('tok', { pitch: k === '3' ? 1 : k === '2' ? 1.12 : 1.26 });
        fx('tick', { pitch: k === '3' ? 1 : k === '2' ? 1.12 : 1.26 });
        buzz(20);
      }
    }
    return true;
  }
  function countdownStart() {
    const element = document.getElementById('ws-cd2');
    if (!element) return;
    if (!RUN) {
      RUN = 1;
      const loop = () => {
        if (countdownTick()) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    clearTimeout(FB);
    FB = setTimeout(
      () => {
        if (document.getElementById('ws-cd2')) countdownTick();
      },
      Math.max(0, +element.dataset.at - now()) + 60,
    );
  }

  /* time's up: bell, buzz, a beat on TIME'S UP before the result */
  WordSearchStart.timeUp = function (game) {
    if (!game || timeUpShown[game.id]) return;
    timeUpShown[game.id] = 1;
    BEAT = Math.max(BEAT, clock() + 1250);
    TUP = { id: game.id, t: clock() };
    WordSearchDraw.bell();
    setTimeout(() => WordSearchDraw.bell({ vol: 0.8 }), 190);
    buzz([40, 60, 40]);
    attempt(() => {
      if (document.getElementById('ws-mid')) showWordSearchMessage('TIME’S UP!', 'wsn', 1300);
    });
    setTimeout(() => {
      if (window.WordSearchHud && WordSearchHud.oneEndRender && window.WordSearchDraw && WordSearchDraw.inBeat) return;
      const c = cur();
      if (c && c.id === game.id) {
        if (drag) ui.needRender = true;
        else render();
      }
    }, 1270);
  };

  /* other player's find / a lost grab */

  around(showWordSearchMessage, (next, ...args) => {
    const [, cls] = args;
    attempt(() => {
      if (typeof cls === 'string' && /^opp\b/.test(cls)) {
        if (/\blost\b/.test(cls)) {
          fx('thunk');
          setTimeout(() => fx('tok', { pitch: 0.7 }), 90);
        } else {
          fx('plip', { pitch: 0.8, vol: 0.9 });
          buzz(20);
        }
      }
    });
    return next(...args);
  });

  wordSearchOnDraw(game => {
    post(game);
  });
  function post(game) {
    if (document.getElementById('ws-cd2')) countdownStart();
    /* GO! over the board while the letters open from the centre (re-attached if a render lands mid-way) */
    if (goSign && goSign.id === game.id) {
      const el = clock() - goSign.t,
        element = document.getElementById('ws-board');
      if (element && el < 850) {
        if (!element.querySelector('.wsgo')) {
          const box = document.createElement('div');
          box.className = 'wsgo';
          box.setAttribute('aria-hidden', 'true');
          box.innerHTML = '<b>GO!</b>';
          box.style.animationDelay = `-${Math.round(el)}ms`;
          element.appendChild(box);
          setTimeout(
            () => {
              box.remove();
            },
            Math.max(0, 830 - el),
          );
        }
        const box = document.getElementById('ws-grid');
        if (box && el < 500 && !LESS_MOTION && !box.ripples) {
          box.classList.add('wsrip');
          box.style.animationDelay = `-${Math.round(el)}ms`;
          setTimeout(() => {
            box.classList.remove('wsrip');
            box.style.animationDelay = '';
          }, 540 - el);
        }
      } else if (el >= 850) goSign = null;
    }
    /* the bell rings on time: the app's own check only runs once a second, so arm a timer for the exact end */
    if (
      game.status === 'active' &&
      game.mode !== 'speed' &&
      game.timer > 0 &&
      game.endsAt &&
      !wordSearchOver(game) &&
      endKeyShown !== game.id + game.endsAt
    ) {
      endKeyShown = game.id + game.endsAt;
      clearTimeout(endBannerTimer);
      endBannerTimer = setTimeout(
        () => {
          const c = cur();
          if (c && c.id === game.id && c.status === 'active' && wordSearchOver(c) && me && ui.g.ending !== c.id) {
            ui.g.ending = c.id;
            finishWordSearch(c);
            if (drag) ui.needRender = true;
            else if (window.WordSearchHud && WordSearchHud.endRender) WordSearchHud.endRender(c);
            else render();
          }
        },
        Math.max(0, game.endsAt - now()) + 25,
      );
    }
    /* did I watch this game end on time? (the other phone may be the one that wrote the result) */
    if (game.status === 'active') {
      if (WordSearchStart.waiting && !WordSearchStart.waiting(game) && !wordSearchCountdown(game))
        ui.g.wsLive = game.id;
    } else if (
      game.status === 'done' &&
      ui.g.wsLive === game.id &&
      game.mode !== 'speed' &&
      game.timer > 0 &&
      !game.resigned &&
      game.endsAt &&
      now() >= game.endsAt - 1500
    ) {
      const f = wsF(game);
      if (!game.words.every(word => f[word.w])) WordSearchStart.timeUp(game);
    }
    if (game.status === 'done' && TUP && TUP.id === game.id && clock() - TUP.t < 1250) {
      const cap = document.querySelector('#view .wgcap.res');
      if (cap) {
        cap.textContent = 'TIME’S UP!';
        cap.className = 'wgcap res tup';
        const element = document.querySelector('#view .wgmid .wsmeta');
        if (element) element.style.visibility = 'hidden';
      }
    }
    /* finishing my own Speed copy */
    if (game.mode === 'speed') {
      const time = (game.times || {})[me] || {};
      if (time.start && !time.end) ui.g.spLive = game.id;
      else if (time.end && ui.g.spLive === game.id && !ui.g.spFin) {
        ui.g.spFin = 1;
        BEAT = Math.max(BEAT, clock() + 240);
        setTimeout(() => {
          fx('coin', { pitch: 1.12 });
          setTimeout(() => fx('pop', { pitch: 1.5 }), 120);
          buzz([20, 40, 40]);
          sparkleOver && sparkleOver(document.getElementById('ws-board'), 10);
        }, 170);
      }
    }
  }
})();

/* result moment for Word Search, toasts off the Word Search screen */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {});
  const clock = () => performance.now();
  const ten = (WordSearchStart.ten = ms => {
    const t = Math.max(0, Math.round(ms / 100)),
      m = Math.floor(t / 600),
      s = (t % 600) / 10;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  });
  const playerSeconds = (game, p) => {
    const time = (game.times || {})[p] || {};
    return time.start && time.end ? time.end - time.start : null;
  };
  G.ws.resLine = function (game) {
    if (game.resigned) return game.resigned === me ? 'You resigned' : `${nameOf(game.resigned)} resigned`;
    if (game.mode === 'speed') {
      const w = game.winner === 'p1' || game.winner === 'p2' ? game.winner : me,
        opponent = other(w),
        a = playerSeconds(game, w),
        b = playerSeconds(game, opponent),
        lb = p => (p === me ? 'You' : nameOf(p));
      return a == null || b == null ? '' : `${lb(w)} ${ten(a)} · ${lb(opponent)} ${ten(b)}`;
    }
    const c = wordSearchCounts(game),
      w = game.winner === 'p1' || game.winner === 'p2' ? game.winner : me,
      opponent = other(w);
    return `${c[w]} to ${c[opponent]}`;
  };

  /* the line under the HUD pill (every screen without the status capsule) */
  function fit(element) {
    attempt(() => {
      element.style.fontSize = '';
      element.style.whiteSpace = '';
      let fs = parseFloat(getComputedStyle(element).fontSize);
      while (element.scrollWidth > element.clientWidth + 1 && fs > 11) {
        fs -= 0.5;
        element.style.fontSize = fs + 'px';
      }
      if (element.scrollWidth > element.clientWidth + 1) element.style.whiteSpace = 'normal';
    });
  }
  function line(game) {
    const mid = document.querySelector('#view .wgw.ws .wgmid');
    if (!mid || document.getElementById('ws-mid')) return null;
    let element = mid.querySelector('.wsmeta');
    if (!element) {
      element = document.createElement('span');
      element.className = 'wsmeta';
      mid.appendChild(element);
    }
    if (element.dataset.base == null) {
      element.classList.add('wsline');
      if (game.mode === 'speed') {
        const a = playerSeconds(game, me),
          b = playerSeconds(game, other(me));
        if (game.status === 'done' && game.resigned)
          element.textContent = game.resigned === me ? 'You resigned' : `${nameOf(game.resigned)} resigned`;
        else if (game.status === 'done' && a != null && b != null) {
          element.textContent = `${ten(a)} to ${ten(b)}`;
          element.classList.add('wstime');
        } else if (a != null) {
          element.textContent = 'Your time ' + ten(a);
          element.classList.add('wstime');
        }
      }
      if (!element.textContent) element.innerHTML = '&nbsp;';
      element.dataset.base = element.innerHTML;
    }
    const say = ui.g.say;
    if (say && say.until > clock()) {
      element.textContent = say.text;
      element.classList.add('wssay');
      fit(element);
    }
    return element;
  }
  function sayOff() {
    const say = ui.g.say;
    if (say && say.until > clock()) return;
    ui.g.say = null;
    const element = document.querySelector('#view .wgw.ws .wgmid .wsmeta.wssay');
    if (element && element.dataset.base != null) {
      element.innerHTML = element.dataset.base;
      element.classList.remove('wssay');
      element.style.fontSize = '';
      element.style.whiteSpace = '';
    }
  }
  WordSearchStart.say = function (m) {
    if (route.screen !== 'game' || ui.modal) return false;
    const g = cur();
    if (!g || g.type !== 'ws' || !document.querySelector('#view .wgw.ws')) return false;
    if (/^You resigned/.test(m)) return true;
    const mm = m.replace(/\. Tap Join\.$/, '').replace(/\.$/, '');
    if (document.getElementById('ws-mid')) {
      showWordSearchMessage(esc(mm), 'say', 2600);
      return true;
    }
    ui.g.say = { text: mm, until: clock() + 2600 };
    line(g);
    setTimeout(sayOff, 2640);
    return true;
  };

  around(toast, (next, ...args) => {
    const [m] = args;
    try {
      if (WordSearchStart.say(String(m))) return;
    } catch (error) {
      report(error);
    }
    window.lastToastAt = { t: Date.now(), gid: route.screen === 'game' ? route.id : null };
    return next(...args);
  });
  /* a toast from the game screen you are leaving does not follow you into the next game (and none sits on Word Search) */

  around(go, (next, ...args) => {
    const [id] = args;
    attempt(() => {
      const toast = document.getElementById('toast');
      if (toast && !toast.hidden) {
        const info = window.lastToastAt || {},
          game = games.find(game => game.id === id);
        if (info.gid || (game && game.type === 'ws')) toast.hidden = true;
      }
    });
    return next(...args);
  });
  /* a game you watched end on its own screen is not announced again from the next game */

  around(shellGame, (next, ...args) => {
    const [game] = args;
    attempt(() => {
      if (game && game.status === 'done') ANN.add(game.id + 'done');
    });
    return next(...args);
  });

  wordSearchOnDraw(game => {
    line(game);
    /* the result changed under an open card (a claim from the other phone landed late): show the right one */
    const element = document.querySelector('body>.chres');
    if (
      element &&
      element.dataset.gid === game.id &&
      game.status === 'done' &&
      element.dataset.w &&
      element.dataset.w !== String(game.winner)
    ) {
      element.remove();
      Saved.remove(element.dataset.key);
    }
  });
})();
/* achievements and cups: after the result card, never on top of it, not over another running game, and one after the
   other when a game brought several. tab = the page of the Trophy Room that a tap on the message opens */
window.sayAchievement = (() => {
  const line = [];
  let free = 0; // when the one before has been read
  const openOnTap = tab => {
    if (!tab) return;
    const sign = document.querySelector('#toast');
    sign.style.pointerEvents = 'auto';
    sign.onclick = () => {
      sign.hidden = true;
      TrophyRoom.room(tab);
    };
  };
  return function (msg, tab) {
    const startTime = Date.now(),
      mine = { msg };
    let clear = 0;
    line.push(mine);
    const leave = () => line.splice(line.indexOf(mine), 1);
    const tick = () => {
      try {
        const now = Date.now(),
          game = cur(),
          card = !!document.querySelector('body>.chres'),
          hold = card || !!(game && game.status === 'done' && window.holdResultCard && window.holdResultCard(game)),
          busy =
            !!ui.modal ||
            !!document.querySelector('#tv3d,#g3d,#tn3d,#gisl') || // a one-phone game lies over the whole page
            (route.screen === 'game' && game && game.status !== 'done');
        if (hold || busy) clear = 0;
        else if (!clear) clear = now;
        if (line[0] === mine && clear && now - clear >= 600 && now - startTime >= 2600 && now >= free) {
          free = now + Math.max(2900, msg.length * 75 + 300);
          leave();
          toast(msg);
          openOnTap(tab);
          playSound('ding');
          return;
        }
        if (now - startTime < 900000) setTimeout(tick, 300);
        else leave();
      } catch (error) {
        leave();
        report(error);
      }
    };
    setTimeout(tick, 2600);
  };
})();
