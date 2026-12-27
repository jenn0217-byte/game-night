(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {}),
    WordSearchLayout = (window.WordSearchLayout = window.WordSearchLayout || {}),
    WordSearchDraw = (window.WordSearchDraw = {});
  const P = () => performance.now();
  const fx = (k, o) => {
    if (!document.hidden) gnFx(k, o);
  };
  const buzz = p => {
    const ua = navigator.userActivation;
    if (ua && !ua.hasBeenActive) return;
    if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
  };
  const onWs = g => !!g && g.type === 'ws' && route.screen === 'game' && route.id === g.id;

  /* 8 / 49 / 52: words */
  try {
    WS_THEMES.custom.label = 'Your words';
  } catch (e) {
    report(e);
  }
  try {
    GMETA.ws = ['Race', 3];
  } catch (e) {
    report(e);
  }
  try {
    RULES.ws[5] =
      'You get one hint per game. It rings a word’s first letter. Race: the other player sees it. Speed: it adds 10 seconds.';
  } catch (e) {
    report(e);
  }

  WordSearchDraw.bell = o => fx(Recordings.ready('bell') ? 'bell' : 'clank', o);

  /* 1: TIME'S UP is a state of the result capsule */
  const TU = {},
    TUP_MS = 1250,
    CAPRX = /<span class="wgcap res (?:win|lose|tie)">[^<]*<\/span>/,
    TUPCAP = '<span class="wgcap res tup">TIME’S UP!</span>';
  const inBeat = g => !!g && g.status === 'done' && TU[g.id] != null && P() - TU[g.id] < TUP_MS;
  WordSearchDraw.inBeat = inBeat;
  {
    const tu0 = WordSearchStart.timeUp;
    WordSearchStart.timeUp = function (g) {
      const first = !!g && TU[g.id] == null;
      if (first) TU[g.id] = P();
      let r;
      try {
        r = tu0 && tu0.apply(this, arguments);
      } catch (e) {
        report(e);
      }
      if (first) {
        ui.g.wscHtml = null;
        setTimeout(() => {
          const go = () => {
            try {
              const c = cur();
              if (c && c.id === g.id && onWs(c)) {
                ui.g.wscHtml = null;
                if (drag) ui.needRender = true;
                else render();
              }
            } catch (e) {
              report(e);
            }
          };
          /* not in the frame of a HUD face swap */ try {
            if (window.WordSearchHud && WordSearchHud.faceT && P() - WordSearchHud.faceT < 40) {
              requestAnimationFrame(() => setTimeout(go, 0));
              return;
            }
          } catch (e) {
            report(e);
          }
          go();
        }, TUP_MS + 45);
      }
      return r;
    };
  }
  if (WordSearchLayout.doneMid) {
    const dm0 = WordSearchLayout.doneMid;
    WordSearchLayout.doneMid = function (g) {
      const h = dm0.apply(this, arguments);
      return inBeat(g) ? h.replace(CAPRX, TUPCAP) : h;
    };
  }

  /* 53: the flag in the game bar */
  const FLAG =
    '<button class="hq wsflag" data-act="ws-flag" aria-label="Resign" aria-haspopup="dialog"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M5 2.6v15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5.6 3.6h9.2l-2.3 3.4 2.3 3.4H5.6z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button>';
  const canFlag = g => !!g && g.type === 'ws' && g.status === 'active' && !practice && !!me;
  if (WordSearchLayout.head) {
    const h0 = WordSearchLayout.head;
    WordSearchLayout.head = function () {
      let h = h0.apply(
        this,
        arguments,
      ); /* not beside the nudge button (waiting on the other player: nothing of mine left to give up, and the title needs the room) */
      try {
        if (canFlag(cur()) && h.indexOf('class="nudge"') < 0) {
          const k = h.indexOf('<button class="hq"');
          if (k >= 0) h = h.slice(0, k) + FLAG + h.slice(k);
        }
      } catch (e) {
        report(e);
      }
      return h;
    };
  }
  function quitOff() {
    const q = document.getElementById('wsquit');
    if (q) q.remove();
    const b = document.querySelector('#view .wsflag');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  function quitOn(g) {
    quitOff();
    const b = document.querySelector('#view .wsflag');
    if (!b || !canFlag(g)) return;
    const r = b.getBoundingClientRect(),
      q = document.createElement('div');
    q.id = 'wsquit';
    q.className = 'wsquit';
    q.setAttribute('role', 'dialog');
    q.setAttribute('aria-label', 'Resign this game');
    q.innerHTML = `<p><b>Resign this game?</b><span>${esc(nameOf(other(me)))} gets the win.</span></p><div class="wsqrow"><button class="btn ghost" data-act="ws-flagx">Keep playing</button><button class="btn wsqyes" data-act="resign2">Resign</button></div>`;
    q.style.top = Math.round(r.bottom + 8) + 'px';
    q.style.setProperty('--ax', Math.round(innerWidth - (r.left + r.width / 2)) + 'px');
    document.body.appendChild(q);
    b.setAttribute('aria-expanded', 'true');
  }
  document.addEventListener(
    'pointerdown',
    e => {
      const q = document.getElementById('wsquit');
      if (!q) return;
      const t = e.target;
      if (t && t.closest && (t.closest('#wsquit') || t.closest('.wsflag'))) return;
      quitOff();
    },
    true,
  );
  WordSearchDraw.quitOff = quitOff;

  /* the view: capsule state, one string per state */
  wsOnHtml((html, g) => {
    if (!inBeat(g)) return html;
    const beat = html.replace(CAPRX, TUPCAP);
    if (ui.g.wscHtml === html) ui.g.wscHtml = beat;
    return beat;
  });

  /* 50: the start sheet says what the timer belongs to */

  /* 4 / 2 / 12: one clock, on the second */
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const LOWS = {};
  let TK = 0;
  function lowCue(s) {
    const g = cur();
    if (!g || !onWs(g) || g.status !== 'active' || g.mode === 'speed' || !(g.timer > 0) || document.hidden) return;
    if (s > 30 || s < 1 || LOWS[g.id] === s) return;
    LOWS[g.id] = s;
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
    try {
      dispatchEvent(new CustomEvent('ws-lowtime', { detail: { left: s, gid: g.id } }));
    } catch (e) {
      report(e);
    }
  }
  function paint() {
    let next = 0;
    const t = now();
    const el = document.getElementById('ws-timer');
    if (el) {
      const g = cur(),
        st = g && g.type === 'ws' && me ? +(((g.times || {})[me] || {}).start || 0) : 0;
      if (st && +el.dataset.start !== st) el.dataset.start = st;
      const s0 = +el.dataset.start;
      if (s0) {
        const e = Math.max(0, t - s0),
          tx = mmss(Math.floor(e / 1000));
        if (el.textContent !== tx) el.textContent = tx;
        next = 1000 - (e % 1000);
      }
    }
    const ring = document.getElementById('ws-ring');
    if (ring && ring.dataset.end) {
      /* the game is the truth for the end time (the ring element can be older than the last write) */
      try {
        const g = cur();
        if (
          g &&
          g.type === 'ws' &&
          g.status === 'active' &&
          g.endsAt &&
          g.timer > 0 &&
          +ring.dataset.end !== g.endsAt
        ) {
          ring.dataset.end = g.endsAt;
          ring.dataset.total = g.timer * 1000;
        }
      } catch (e) {
        report(e);
      }
      const T = +ring.dataset.total || 1,
        left = Math.min(T, Math.max(0, +ring.dataset.end - t)),
        s = Math.ceil(left / 1000),
        C = 2 * Math.PI * 16,
        arc = ring.querySelector('.arc'),
        b = ring.querySelector('b'),
        tx = mmss(s);
      if (arc) arc.setAttribute('stroke-dashoffset', (C * (1 - left / T)).toFixed(2));
      if (b && b.textContent !== tx) b.textContent = tx;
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
    try {
      n = paint();
    } catch (e) {
      report(e);
    }
    if (n) TK = setTimeout(arm, Math.max(4, Math.ceil(n) + 2));
  }
  WordSearchDraw.clock = 1;
  WordSearchDraw.arm = arm;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) arm();
  });

  /* 15: the other player's Ready and rematch offer are heard */
  function heard(g) {
    const op = other(me),
      G0 = ui.g;
    const rd = !!(g.ready || {})[op],
      wait = g.status === 'active' && !!(WordSearchStart.waiting && WordSearchStart.waiting(g));
    if (G0.wsdInit && wait && rd && !G0.wsdRd && !(g.ready || {})[me]) {
      gnSfx('ding');
    }
    G0.wsdRd = rd;
    let rm = null;
    try {
      rm = g.status === 'done' ? wgRematchOf(g) : null;
    } catch (e) {
      report(e);
    }
    const rid = rm && rm.by !== me ? rm.id : '';
    if (G0.wsdInit && rid && G0.wsdRm !== rid) {
      gnSfx('ding');
    }
    G0.wsdRm = rid;
    G0.wsdInit = 1;
  }

  wsOnDraw(() => {
    arm();
  });
  wsOnDraw(g => {
    if (me) heard(g);
  });
  wsOnDraw(g => {
    /* after the TIME'S UP beat nothing of the in-place edit may be left */
    if (g.status === 'done' && !inBeat(g)) {
      const m = document.querySelector('#view .wgw.ws .wgmid .wsmeta');
      if (m && m.style.visibility) m.style.visibility = '';
      const c = document.querySelector('#view .wgw.ws .wgcap.res.tup');
      if (c && TU[g.id] != null) {
        ui.g.wscHtml = null;
        setTimeout(() => {
          const c2 = cur();
          if (c2 && c2.id === g.id && document.querySelector('#view .wgw.ws .wgcap.res.tup')) {
            ui.g.wscHtml = null;
            render();
          }
        }, 30);
      }
    }
    if (g.status !== 'active') quitOff();
  });

  /* 18 / 53: taps */
  const act0 = G.ws.act;
  G.ws.act = function (a, t, g) {
    if (a === 'ws-flag') {
      if (document.getElementById('wsquit')) {
        quitOff();
        fx('tick', { pitch: 0.8 });
      } else {
        quitOn(g);
        fx('tok', { pitch: 0.85 });
        buzz(15);
      }
      return;
    }
    if (a === 'ws-flagx') {
      quitOff();
      fx('tick', { pitch: 0.8 });
      return;
    }
    const done = act0.apply(this, arguments);
    if (a === 'ws-ready' || a === 'ws-go' || a === 'ws-clock') buzz(20);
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
    e => {
      const b = e.target && e.target.closest && e.target.closest('[data-act]');
      if (b && (b.dataset.act === 'home' || b.dataset.act === 'resign2')) setTimeout(quitOff, 0);
    },
    true,
  );

  /* 14: controls that made no sound */
  document.addEventListener(
    'click',
    e => {
      const t = e.target;
      if (!t || !t.closest) return;
      const b = t.closest('[data-act]'),
        a = b && !b.disabled ? b.dataset.act : '';
      if (!a) return;
      let sn = null,
        hz = 0;
      if (a === 'ws-play') sn = ['pop', { pitch: 1.12, vol: 0.85 }];
      else if (a === 'open' && b.closest('#view .wgw.ws')) sn = ['pop', { vol: 0.7 }];
      else if (a === 'resign') {
        sn = ['tok', { pitch: 0.85 }];
        hz = 15;
      } else if (a === 'resign2') {
        sn = ['thunk', { vol: 0.9 }];
        hz = [30, 40, 30];
      } else if (a === 'archive') sn = ['tick', { pitch: 0.8 }];
      if (!sn) return;
      if (hz) buzz(hz);
      const t0 = performance.now(),
        go = () => {
          if (SoundState.lastAt >= t0) return;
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
    },
    true,
  );

  /* picking a theme from the list answers like the option chips do */
  document.addEventListener('change', e => {
    if (e.target && e.target.id === 'ws-theme') fx('tick', { pitch: 1.05 });
  });

  /* 13 (shared): clearing a finished game can be taken back for 5 s */
  let clrT = 0;
  function clrOff() {
    clearTimeout(clrT);
    const b = document.getElementById('gnclr');
    if (b) b.remove();
  }
  function clrOn(id) {
    clrOff();
    const b = document.createElement('div');
    b.id = 'gnclr';
    b.setAttribute('role', 'status');
    b.innerHTML = '<span>Game cleared</span><button type="button">Undo</button>';
    b.querySelector('button').addEventListener('click', () => {
      clrOff();
      gnFx('tick', { pitch: 1.1 });
      store.update(id, { archived: false });
    });
    /* above the tab bar, never on it */
    const tb = document.querySelector('[data-act=tab][data-t=play]'),
      bar = tb && tb.parentElement,
      r = bar && bar.getBoundingClientRect();
    if (r && r.height > 0 && r.top > innerHeight * 0.6 && r.bottom > innerHeight - 4)
      b.style.bottom = Math.round(innerHeight - r.top + 10) + 'px';
    document.body.appendChild(b);
    clrT = setTimeout(clrOff, 5000);
  }
  document.addEventListener(
    'click',
    e => {
      const b = e.target && e.target.closest && e.target.closest('[data-act=archive]');
      if (!b || b.disabled || !b.dataset.id) return;
      const id = b.dataset.id;
      let n = 0;
      const look = () => {
        const g = games.find(x => x.id === id);
        if (g && g.archived) {
          clrOn(id);
          return;
        }
        if (++n < 12) setTimeout(look, 60);
      };
      setTimeout(look, 30);
    },
    true,
  );
  WordSearchDraw.clrOff = clrOff;
})();
