/* Word Search ready screen, countdown, GO, big-moment sounds */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {});
  const P = () => performance.now();
  const fx = (k, o) => {
    if (!document.hidden) gnFx(k, o);
  };
  /*
   * no buzz before the first touch on this page (Chrome logs a blocked vibrate as an error, e.g.
   * after a reload mid-countdown)
   */
  const buzz = p => {
    const ua = navigator.userActivation;
    if (ua && !ua.hasBeenActive) return;
    if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
  };
  let BEAT = 0,
    TUP = null;
  const SET = {},
    TUPD = {};
  /* the result card waits: for the end-of-game beat, and until the result has been the same for 0.8 s */
  WordSearchStart.hold = g => {
    if (!g || g.status !== 'done') return false;
    const s = SET[g.id] || (SET[g.id] = { w: g.winner, t: P() });
    if (s.w !== g.winner) {
      s.w = g.winner;
      s.t = P();
    }
    return (
      P() - s.t < (window.WordSearchFaces && WordSearchFaces.steady ? WordSearchFaces.steady(g) : 800) || P() < BEAT
    );
  };
  setTimeout(() => {
    const prev = window.holdResultCard;
    window.holdResultCard = g => (g && g.type === 'ws' ? WordSearchStart.hold(g) : prev ? prev(g) : false);
  }, 0);

  const digit = left => (left > 3000 ? '' : String(Math.max(1, Math.ceil(left / 1000))));

  /* 3-2-1-GO */
  let RUN = 0,
    GO = null,
    FB = 0,
    ENDT = 0,
    ENDAT = '';
  function punch(el) {
    try {
      if (GN_RM || !el.animate) return;
      el.animate(
        [
          { transform: 'scale(1.75)', opacity: 0.35 },
          { transform: 'scale(.93)', opacity: 1, offset: 0.6 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
    } catch (e) {
      report(e);
    }
  }
  function cdTick() {
    const el = document.getElementById('ws-cd2');
    if (!el) {
      RUN = 0;
      return false;
    }
    const left = +el.dataset.at - now();
    if (left <= 0) {
      RUN = 0;
      clearTimeout(FB);
      const g = cur();
      if (GO && g && GO.id === g.id) return false;
      GO = { id: g && g.id, t: P() };
      try {
        if (window.WordSearchHud) WordSearchHud.go = GO;
      } catch (e) {
        report(e);
      }
      fx('coin', { pitch: 1.25 });
      fx('whoosh', { vol: 0.5 });
      buzz([30, 40, 60]);
      if (drag) ui.needRender = true;
      else render();
      return false;
    }
    const k = digit(left);
    if (el.dataset.k !== k) {
      el.dataset.k = k;
      el.textContent = k;
      if (k) {
        punch(el);
        fx('tok', { pitch: k === '3' ? 1 : k === '2' ? 1.12 : 1.26 });
        fx('tick', { pitch: k === '3' ? 1 : k === '2' ? 1.12 : 1.26 });
        buzz(20);
      }
    }
    return true;
  }
  function cdStart() {
    const el = document.getElementById('ws-cd2');
    if (!el) return;
    if (!RUN) {
      RUN = 1;
      const loop = () => {
        if (cdTick()) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    clearTimeout(FB);
    FB = setTimeout(
      () => {
        if (document.getElementById('ws-cd2')) cdTick();
      },
      Math.max(0, +el.dataset.at - now()) + 60,
    );
  }

  /* time's up: bell, buzz, a beat on TIME'S UP before the result */
  WordSearchStart.timeUp = function (g) {
    if (!g || TUPD[g.id]) return;
    TUPD[g.id] = 1;
    BEAT = Math.max(BEAT, P() + 1250);
    TUP = { id: g.id, t: P() };
    WordSearchDraw.bell();
    setTimeout(() => WordSearchDraw.bell({ vol: 0.8 }), 190);
    buzz([40, 60, 40]);
    try {
      if (document.getElementById('ws-mid')) wsMsg('TIME’S UP!', 'wsn', 1300);
    } catch (e) {
      report(e);
    }
    setTimeout(() => {
      if (window.WordSearchHud && WordSearchHud.oneEndRender && window.WordSearchDraw && WordSearchDraw.inBeat) return;
      const c = cur();
      if (c && c.id === g.id) {
        if (drag) ui.needRender = true;
        else render();
      }
    }, 1270);
  };

  /* other player's find / a lost grab */

  around(wsMsg, (next, ...args) => {
    const [, cls] = args;
    try {
      if (typeof cls === 'string' && /^opp\b/.test(cls)) {
        if (/\blost\b/.test(cls)) {
          fx('thunk');
          setTimeout(() => fx('tok', { pitch: 0.7 }), 90);
        } else {
          fx('plip', { pitch: 0.8, vol: 0.9 });
          buzz(20);
        }
      }
    } catch (e) {
      report(e);
    }
    return next(...args);
  });

  wsOnDraw(g => {
    post(g);
  });
  function post(g) {
    if (document.getElementById('ws-cd2')) cdStart();
    /* GO! over the board while the letters open from the centre (re-attached if a render lands mid-way) */
    if (GO && GO.id === g.id) {
      const el = P() - GO.t,
        b = document.getElementById('ws-board');
      if (b && el < 850) {
        if (!b.querySelector('.wsgo')) {
          const d = document.createElement('div');
          d.className = 'wsgo';
          d.setAttribute('aria-hidden', 'true');
          d.innerHTML = '<b>GO!</b>';
          d.style.animationDelay = `-${Math.round(el)}ms`;
          b.appendChild(d);
          setTimeout(
            () => {
              d.remove();
            },
            Math.max(0, 830 - el),
          );
        }
        const c = document.getElementById('ws-grid');
        if (c && el < 500 && !GN_RM && !c.__hrip) {
          c.classList.add('wsrip');
          c.style.animationDelay = `-${Math.round(el)}ms`;
          setTimeout(() => {
            c.classList.remove('wsrip');
            c.style.animationDelay = '';
          }, 540 - el);
        }
      } else if (el >= 850) GO = null;
    }
    /* the bell rings on time: the app's own check only runs once a second, so arm a timer for the exact end */
    if (
      g.status === 'active' &&
      g.mode !== 'speed' &&
      g.timer > 0 &&
      g.endsAt &&
      !wsOver(g) &&
      ENDAT !== g.id + g.endsAt
    ) {
      ENDAT = g.id + g.endsAt;
      clearTimeout(ENDT);
      ENDT = setTimeout(
        () => {
          const c = cur();
          if (c && c.id === g.id && c.status === 'active' && wsOver(c) && me && ui.g.ending !== c.id) {
            ui.g.ending = c.id;
            wsFinish(c);
            if (drag) ui.needRender = true;
            else if (window.WordSearchHud && WordSearchHud.endRender) WordSearchHud.endRender(c);
            else render();
          }
        },
        Math.max(0, g.endsAt - now()) + 25,
      );
    }
    /* did I watch this game end on time? (the other phone may be the one that wrote the result) */
    if (g.status === 'active') {
      if (WordSearchStart.waiting && !WordSearchStart.waiting(g) && !wsCountdown(g)) ui.g.wsLive = g.id;
    } else if (
      g.status === 'done' &&
      ui.g.wsLive === g.id &&
      g.mode !== 'speed' &&
      g.timer > 0 &&
      !g.resigned &&
      g.endsAt &&
      now() >= g.endsAt - 1500
    ) {
      const f = wsF(g);
      if (!g.words.every(p => f[p.w])) WordSearchStart.timeUp(g);
    }
    if (g.status === 'done' && TUP && TUP.id === g.id && P() - TUP.t < 1250) {
      const cap = document.querySelector('#view .wgcap.res');
      if (cap) {
        cap.textContent = 'TIME’S UP!';
        cap.className = 'wgcap res tup';
        const m = document.querySelector('#view .wgmid .wsmeta');
        if (m) m.style.visibility = 'hidden';
      }
    }
    /* finishing my own Speed copy */
    if (g.mode === 'speed') {
      const mt = (g.times || {})[me] || {};
      if (mt.start && !mt.end) ui.g.spLive = g.id;
      else if (mt.end && ui.g.spLive === g.id && !ui.g.spFin) {
        ui.g.spFin = 1;
        BEAT = Math.max(BEAT, P() + 240);
        setTimeout(() => {
          fx('coin', { pitch: 1.12 });
          setTimeout(() => fx('pop', { pitch: 1.5 }), 120);
          buzz([20, 40, 40]);
          gnSparkle && gnSparkle(document.getElementById('ws-board'), 10);
        }, 170);
      }
    }
  }
})();

/* result moment for Word Search, toasts off the Word Search screen */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {});
  const P = () => performance.now();
  const ten = (WordSearchStart.ten = ms => {
    const t = Math.max(0, Math.round(ms / 100)),
      m = Math.floor(t / 600),
      s = (t % 600) / 10;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  });
  const durOf = (g, p) => {
    const t = (g.times || {})[p] || {};
    return t.start && t.end ? t.end - t.start : null;
  };
  G.ws.tieCard = true;
  G.ws.resLine = function (g) {
    if (g.resigned) return g.resigned === me ? 'You resigned' : `${nameOf(g.resigned)} resigned`;
    if (g.mode === 'speed') {
      const w = g.winner === 'p1' || g.winner === 'p2' ? g.winner : me,
        l = other(w),
        a = durOf(g, w),
        b = durOf(g, l),
        lb = p => (p === me ? 'You' : nameOf(p));
      return a == null || b == null ? '' : `${lb(w)} ${ten(a)} · ${lb(l)} ${ten(b)}`;
    }
    const c = wsCounts(g),
      w = g.winner === 'p1' || g.winner === 'p2' ? g.winner : me,
      l = other(w);
    return `${c[w]} to ${c[l]}`;
  };

  /* the line under the HUD pill (every screen without the status capsule) */
  function fit(el) {
    try {
      el.style.fontSize = '';
      el.style.whiteSpace = '';
      let fs = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.clientWidth + 1 && fs > 11) {
        fs -= 0.5;
        el.style.fontSize = fs + 'px';
      }
      if (el.scrollWidth > el.clientWidth + 1) el.style.whiteSpace = 'normal';
    } catch (e) {
      report(e);
    }
  }
  function line(g) {
    const mid = document.querySelector('#view .wgw.ws .wgmid');
    if (!mid || document.getElementById('ws-mid')) return null;
    let el = mid.querySelector('.wsmeta');
    if (!el) {
      el = document.createElement('span');
      el.className = 'wsmeta';
      mid.appendChild(el);
    }
    if (el.dataset.base == null) {
      el.classList.add('wsline');
      if (g.mode === 'speed') {
        const a = durOf(g, me),
          b = durOf(g, other(me));
        if (g.status === 'done' && g.resigned)
          el.textContent = g.resigned === me ? 'You resigned' : `${nameOf(g.resigned)} resigned`;
        else if (g.status === 'done' && a != null && b != null) {
          el.textContent = `${ten(a)} to ${ten(b)}`;
          el.classList.add('wstime');
        } else if (a != null) {
          el.textContent = 'Your time ' + ten(a);
          el.classList.add('wstime');
        }
      }
      if (!el.textContent) el.innerHTML = '&nbsp;';
      el.dataset.base = el.innerHTML;
    }
    const s = ui.g.say;
    if (s && s.until > P()) {
      el.textContent = s.text;
      el.classList.add('wssay');
      fit(el);
    }
    return el;
  }
  function sayOff() {
    const s = ui.g.say;
    if (s && s.until > P()) return;
    ui.g.say = null;
    const el = document.querySelector('#view .wgw.ws .wgmid .wsmeta.wssay');
    if (el && el.dataset.base != null) {
      el.innerHTML = el.dataset.base;
      el.classList.remove('wssay');
      el.style.fontSize = '';
      el.style.whiteSpace = '';
    }
  }
  WordSearchStart.say = function (m) {
    if (route.screen !== 'game' || ui.modal) return false;
    const g = cur();
    if (!g || g.type !== 'ws' || !document.querySelector('#view .wgw.ws')) return false;
    if (/^You resigned/.test(m)) return true;
    const mm = m.replace(/\. Tap Join\.$/, '').replace(/\.$/, '');
    if (document.getElementById('ws-mid')) {
      wsMsg(esc(mm), 'say', 2600);
      return true;
    }
    ui.g.say = { text: mm, until: P() + 2600 };
    line(g);
    setTimeout(sayOff, 2640);
    return true;
  };

  around(toast, (next, ...args) => {
    const [m] = args;
    try {
      if (WordSearchStart.say(String(m))) return;
    } catch (e) {
      report(e);
    }
    window.lastToastAt = { t: Date.now(), gid: route.screen === 'game' ? route.id : null };
    return next(...args);
  });
  /* a toast from the game screen you are leaving does not follow you into the next game (and none sits on Word Search) */

  around(go, (next, ...args) => {
    const [id] = args;
    try {
      const t = document.getElementById('toast');
      if (t && !t.hidden) {
        const info = window.lastToastAt || {},
          ng = games.find(x => x.id === id);
        if (info.gid || (ng && ng.type === 'ws')) t.hidden = true;
      }
    } catch (e) {
      report(e);
    }
    return next(...args);
  });
  /* a game you watched end on its own screen is not announced again from the next game */

  around(shellGame, (next, ...args) => {
    const [g] = args;
    try {
      if (g && g.status === 'done') ANN.add(g.id + 'done');
    } catch (e) {
      report(e);
    }
    return next(...args);
  });

  wsOnDraw(g => {
    line(g);
    /* the result changed under an open card (a claim from the other phone landed late): show the right one */
    const o = document.querySelector('body>.chres');
    if (o && o.dataset.gid === g.id && g.status === 'done' && o.dataset.w && o.dataset.w !== String(g.winner)) {
      o.remove();
      Saved.remove(o.dataset.key);
    }
  });
})();
/* achievements: after the result card, never on top of it, and not over another running game */
window.sayAchievement = function (msg) {
  const t0 = Date.now();
  let clear = 0;
  const tick = () => {
    try {
      const c = cur(),
        card = !!document.querySelector('body>.chres'),
        hold = card || !!(c && c.status === 'done' && window.holdResultCard && window.holdResultCard(c)),
        busy = !!ui.modal || (route.screen === 'game' && c && c.status !== 'done');
      if (hold || busy) clear = 0;
      else if (!clear) clear = Date.now();
      if (clear && Date.now() - clear >= 600 && Date.now() - t0 >= 2600) {
        toast(msg);
        gnSfx('ding');
        return;
      }
      if (Date.now() - t0 < 900000) setTimeout(tick, 300);
    } catch (e) {
      report(e);
    }
  };
  setTimeout(tick, 2600);
};
