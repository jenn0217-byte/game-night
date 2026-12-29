/* Word Search: big moments, a tray that never moves, faces that react */
(() => {
  const WordSearchStart = (window.WordSearchStart = window.WordSearchStart || {}),
    WordSearchLayout = (window.WordSearchLayout = window.WordSearchLayout || {}),
    WordSearchFaces = (window.WordSearchFaces = window.WordSearchFaces || {});
  const clock = () => performance.now(),
    find = s => document.querySelector(s),
    reducedMotion = () => {
      return !!LESS_MOTION;
    };
  const fx = (k, o) => {
    if (!document.hidden) playEffect(k, o);
  };
  const buzz = p => {
    const userActivation = navigator.userActivation;
    if (userActivation && !userActivation.hasBeenActive) return;
    if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
  };
  const scene = () => find('#view>.wgw.ws.wsc');
  const seekTo = (an, el) => {
    attempt(() => (an.currentTime = el));
  };
  /*
   * one frame loop for everything that starts a little later (letters of a wave, capsule pulses):
   * each start is its own small job
   */
  const queue = [];
  let queueFrame = 0;
  function soon(ms, fn) {
    queue.push({ t: clock() + ms, fn, G: ui.g });
    if (!queueFrame) {
      queueFrame = 1;
      requestAnimationFrame(stick);
    }
  }
  function stick() {
    const t = clock();
    let k = 0;
    for (let i = 0; i < queue.length; i++) {
      const e = queue[i];
      if (e.t > t) {
        queue[k++] = e;
        continue;
      }
      if (e.G === ui.g) attempt(() => e.fn());
    }
    queue.length = k;
    if (k) requestAnimationFrame(stick);
    else queueFrame = 0;
  }

  /* the view: end-of-game row in the HUD, tray untouched */
  let FOOT_OK = true;
  const isButtonOn = game => ui.g.wseLive !== game.id || !!ui.g.wseBtn;
  function doneFix(game, html) {
    const A = '<div class="row wgrow">',
      i = html.indexOf(A),
      k = html.indexOf('<div class="wgmid">');
    let moved = false;
    if (i >= 0 && k >= 0 && k < i) {
      const j = html.indexOf('</div>', i),
        k2 = html.indexOf('</div><div class="wgav', k);
      if (j > 0 && k2 > 0 && k2 < i) {
        const foot = html.slice(i, j + 6);
        html = html.slice(0, k2) + foot + html.slice(k2, i) + html.slice(j + 6);
        moved = true;
      }
    }
    if (i >= 0 && !moved) {
      FOOT_OK = false;
      return html;
    }
    FOOT_OK = true;
    const C = ui.g.wscFit;
    if (C && C.gid === game.id) {
      C.csD = C.cs;
      html = html.replace(/--cs:[\d.]+;/, '--cs:' + C.cs + ';');
    }
    html = html
      .replace(' data-nc="1"', '')
      .replace('data-st="done"', 'data-st="done" data-e="1"' + (isButtonOn(game) ? ' data-btn="1"' : ''));
    if (game.resigned)
      html = html.replace(
        new RegExp('(<div class="wgav[^"]*" data-p="' + game.resigned + '">[\\s\\S]*?<small>)[^<]*(</small>)'),
        '$1resigned$2',
      );
    ui.g.wscHtml = html;
    return html;
  }
  /* the ready card is about to be replaced by the countdown: keep a copy to ease out */
  function grabReady(game) {
    if (ui.g.wseGhost != null) return;
    const element = scene();
    if (
      !element ||
      element.dataset.gid !== game.id ||
      element.dataset.st !== 'ready' ||
      WordSearchLayout.stOf(game) !== 'cd'
    )
      return;
    const o = element.querySelector('.wsover');
    if (!o) return;
    const c = o.cloneNode(true);
    c.querySelectorAll('[data-act]').forEach(b => {
      b.removeAttribute('data-act');
      b.tabIndex = -1;
    });
    c.classList.add('wse-out', 'gnkeep');
    c.setAttribute('aria-hidden', 'true');
    ui.g.wseGhost = c;
  }
  WordSearchStart.settleFit = game => {
    if (game.status !== 'done' || !FOOT_OK) return;
    const fit = ui.g.wscFit;
    if (fit && fit.gid === game.id) fit.csD = fit.cs;
  };
  wordSearchOnHtml((html, game) => {
    if (game.status === 'done') return doneFix(game, html);
    grabReady(game);
    return html;
  });
  /* the fit keeps one chip size for the whole game */
  {
    around(fitWordSearch, (next, ...args) => {
      let game = null;
      attempt(() => {
        game = cur();
        if (FOOT_OK && game && game.type === 'ws' && game.status === 'done') {
          const C0 = ui.g.wscFit;
          if (C0 && C0.est && !C0.chk) C0.chk = 1;
        }
      });
      const r = next(...args);
      attempt(() => {
        const C = ui.g.wscFit;
        if (FOOT_OK && C && game && C.gid === game.id && C.csD !== C.cs) {
          C.csD = C.cs;
          if (game.status === 'done') {
            const element = scene();
            if (element) {
              element.style.setProperty('--cs', C.cs);
              element.removeAttribute('data-nc');
              element.styleSet = null;
            }
          }
        }
      });
      return r;
    });
  }

  /* faces */
  const faceHtml = (seat, m) => {
    const C = ui.g.wsbFace || (ui.g.wsbFace = {}),
      k = seat + '|' + (m || '');
    return C[k] || (C[k] = CH.mini(seat, m || ''));
  };
  const ringOf = p => find(`.wgw.ws .wgav[data-p="${p}"] .ring`);
  function putFace(seat) {
    const M = ui.g.wsbMood || {},
      s = M[seat],
      t = clock(),
      m = s && t >= s.t0 && t < s.until ? s.m : '',
      element = find(`.wgw.ws .wgav[data-p="${seat}"]`),
      fc = element && element.querySelector('.chface');
    if (!fc) return;
    if ((fc.dataset.m || '') !== m) {
      if (window.WordSearchHud && WordSearchHud.face) WordSearchHud.face(fc, faceHtml(seat, m), m);
      else fc.innerHTML = faceHtml(seat, m);
      if (m) fc.dataset.m = m;
      else delete fc.dataset.m;
    }
  }
  const MOVE = {
    crouch: [
      [
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(2px) scale(1.07,.9)', offset: 0.4, easing: 'ease-out' },
        { transform: 'translateY(-1px) scale(.98,1.03)', offset: 0.75, easing: 'ease-in-out' },
        { transform: 'translateY(0) scale(1,1)' },
      ],
      280,
    ],
    hop: [
      [
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(2px) scale(1.08,.9)', offset: 0.14, easing: 'ease-out' },
        { transform: 'translateY(-9px) scale(.96,1.06)', offset: 0.45, easing: 'ease-in' },
        { transform: 'translateY(1px) scale(1.07,.92)', offset: 0.72, easing: 'ease-out' },
        { transform: 'translateY(0) scale(1,1)' },
      ],
      560,
    ],
    no: [
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-9deg)', offset: 0.2, easing: 'ease-in-out' },
        { transform: 'rotate(7deg)', offset: 0.45, easing: 'ease-in-out' },
        { transform: 'rotate(-4deg)', offset: 0.7, easing: 'ease-in-out' },
        { transform: 'rotate(0deg)' },
      ],
      460,
    ],
    jolt: [
      [
        { transform: 'scale(1,1)' },
        { transform: 'scale(.86,1.12)', offset: 0.18, easing: 'ease-out' },
        { transform: 'scale(1.08,.93)', offset: 0.45, easing: 'ease-in-out' },
        { transform: 'scale(.98,1.02)', offset: 0.72, easing: 'ease-in-out' },
        { transform: 'scale(1,1)' },
      ],
      480,
    ],
    droop: [
      [
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(3px) scale(1.03,.94)', offset: 0.4, easing: 'ease-out' },
        { transform: 'translateY(3px) scale(1.03,.94)', offset: 0.75, easing: 'ease-in-out' },
        { transform: 'translateY(0) scale(1,1)' },
      ],
      900,
    ],
  };
  function move(p, k) {
    if (reducedMotion()) return;
    const ring = ringOf(p),
      K = MOVE[k];
    if (ring && ring.animate && K) attempt(() => ring.animate(K[0], { duration: K[1], easing: 'ease-out' }));
  }
  /* a short reaction: mood for ms, plus a move */
  function react(p, m, ms, mv) {
    attempt(() => {
      const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
        t = clock();
      if (m != null) {
        M[p] = { m, t0: t, until: t + ms };
        putFace(p);
        const game = ui.g;
        setTimeout(() => {
          if (ui.g === game) base(cur());
        }, ms + 30);
      }
      if (mv) move(p, mv);
    });
  }
  /* the mood a face rests in: startled for the last 10 s, win / lose at the end */
  function baseMood(game, seat) {
    if (!game) return '';
    if (game.status === 'done') {
      if (game.winner === 'tie') return '';
      if (game.winner !== 'p1' && game.winner !== 'p2') return '';
      const c = CH.get(seat);
      return game.winner === seat ? c.win || 'cheer' : c.lose || 'pout';
    }
    if (ui.g.wseLow && game.status === 'active' && game.mode !== 'speed' && game.timer > 0 && !wordSearchOver(game))
      return 'shocked';
    return '';
  }
  function base(game) {
    try {
      if (!game || game.type !== 'ws' || !scene()) return;
      const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
        t = clock();
      for (const seat of ['p1', 'p2']) {
        const want = baseMood(game, seat),
          s = M[seat];
        if (s && !s.base && t < s.until) continue;
        if (want) {
          if (!s || !s.base || s.m !== want) M[seat] = { m: want, t0: 0, until: Infinity, base: 1 };
        } else if (s) delete M[seat];
        putFace(seat);
      }
    } catch (error) {
      report(error);
    }
  }
  /* D's clock: `ws-lowtime` fires at 30 and at 10..1 whole seconds left */
  addEventListener('ws-lowtime', e => {
    const left = e.detail && e.detail.left,
      g = cur();
    if (!g || g.type !== 'ws') return;
    const low = left <= 10;
    if (low && !ui.g.wseLow) {
      ui.g.wseLow = 1;
      base(g);
      move('p1', 'jolt');
      move('p2', 'jolt');
    }
  });
  /* the same from this side, in case the event is missed (reload in the last seconds): a look every half second */
  setInterval(() => {
    if (route.screen !== 'game') return;
    const game = cur();
    if (
      !game ||
      game.type !== 'ws' ||
      game.status !== 'active' ||
      game.mode === 'speed' ||
      !(game.timer > 0) ||
      !game.endsAt
    )
      return;
    const left = game.endsAt - now();
    if (left > 0 && left <= 10000) {
      const element = document.getElementById('ws-ring');
      if (element && !element.classList.contains('low10')) element.classList.add('low10');
      if (!ui.g.wseLow) {
        ui.g.wseLow = 1;
        base(game);
        move('p1', 'jolt');
        move('p2', 'jolt');
      }
    }
  }, 500);
  /* my miss: a pout and a head shake */
  if (typeof wordDragMiss === 'function') {
    around(wordDragMiss, (next, ...args) => {
      const r = next(...args);
      attempt(() => {
        if (me) react(me, 'pout', 760, 'no');
      });
      return r;
    });
  }

  /* the board's own effects layer (banner, shade, flash) */
  function effectsNode() {
    const element = document.getElementById('ws-board') || document.getElementById('ws-bpre');
    if (!element) return null;
    let box = element.querySelector(':scope>.wse-fx');
    if (!box) {
      box = document.createElement('div');
      box.className = 'wse-fx gnkeep';
      box.setAttribute('aria-hidden', 'true');
      box.innerHTML = '<i class="wse-shade"></i><i class="wse-flash"></i><div class="wse-ban"><b></b></div>';
      element.appendChild(box);
    }
    return box;
  }
  function banApply() {
    const B = ui.g.wseBan,
      element = B || find('#view .wse-fx .wse-ban.on') ? effectsNode() : null;
    if (!element) return;
    const el = element.querySelector('.wse-ban');
    const t = B ? clock() - B.t0 : 1e9;
    if (!B || t >= B.ms + 220) {
      if (el.classList.contains('on')) {
        el.className = 'wse-ban';
        el.getAnimations && el.getAnimations().forEach(animation => animation.cancel());
      }
      if (B) ui.g.wseBan = null;
      return;
    }
    if (el.burstFor === B.t0) return;
    el.burstFor = B.t0;
    el.className = 'wse-ban on ' + B.kind;
    el.firstChild.textContent = B.text;
    if (!el.animate) return;
    el.getAnimations().forEach(animation => animation.cancel());
    const rm = reducedMotion();
    seekTo(
      el.animate(
        rm
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: 'rotate(-2deg) scale(.4,.7)' },
              { opacity: 1, transform: 'rotate(-2deg) scale(1.06,1.08)', offset: 0.62, easing: 'ease-in-out' },
              { opacity: 1, transform: 'rotate(-2deg) scale(1,1)' },
            ],
        { duration: rm ? 140 : 280, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' },
      ),
      t,
    );
    seekTo(
      el.animate(
        rm
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { opacity: 1, transform: 'rotate(-2deg) scale(1,1)' },
              { opacity: 0, transform: 'rotate(-2deg) scale(.94,.9)' },
            ],
        { duration: 200, delay: B.ms, easing: 'ease-in', fill: 'forwards' },
      ),
      t,
    );
    const game = ui.g;
    setTimeout(
      () => {
        if (ui.g === game) banApply();
      },
      Math.max(0, B.ms + 230 - t),
    );
  }
  function banner(text, kind, ms) {
    ui.g.wseBan = { text, kind, ms, t0: clock() };
    banApply();
  }
  function shadeApply() {
    const state = ui.g.wseShade,
      on = !!state && clock() < state.until,
      element = on || find('#view .wse-fx .wse-shade.on') ? effectsNode() : null;
    if (!element) return;
    const el = element.querySelector('.wse-shade');
    if (on !== el.classList.contains('on')) el.classList.toggle('on', on);
    if (!on && state) ui.g.wseShade = null;
  }
  function shade(ms) {
    ui.g.wseShade = { until: clock() + ms };
    shadeApply();
    const game = ui.g;
    setTimeout(() => {
      if (ui.g === game) shadeApply();
    }, ms + 20);
  }
  function flash() {
    const element = effectsNode();
    if (!element) return;
    const el = element.querySelector('.wse-flash');
    if (el.animate)
      el.animate([{ opacity: 0 }, { opacity: 0.4, offset: 0.25, easing: 'ease-out' }, { opacity: 0 }], {
        duration: 320,
        easing: 'ease-in',
      });
  }
  function shake() {
    if (reducedMotion()) return;
    const a = find('#view .wsc .wsarea');
    if (a && a.animate)
      a.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-4px)', offset: 0.14, easing: 'ease-in-out' },
          { transform: 'translateX(3.2px)', offset: 0.36, easing: 'ease-in-out' },
          { transform: 'translateX(-2px)', offset: 0.58, easing: 'ease-in-out' },
          { transform: 'translateX(1px)', offset: 0.8, easing: 'ease-in-out' },
          { transform: 'translateX(0)' },
        ],
        { duration: 300, easing: 'ease-out' },
      );
  }

  /* find: letter wave, score roll, capsule through white */
  const LETTER_POP = [
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(-24%) scale(1.26)', offset: 0.32, easing: 'ease-in-out' },
    { transform: 'translateY(5%) scale(.96)', offset: 0.7, easing: 'ease-out' },
    { transform: 'translateY(0) scale(1)' },
  ];
  function wave(game, p) {
    if (reducedMotion()) return;
    const W = ui.g.wseW || (ui.g.wseW = {});
    if (W[p.w]) return;
    W[p.w] = 1;
    const n = game.n,
      count = p.w.length,
      step = Math.min(44, 16 + 300 / count);
    for (let i = 0; i < count; i++) {
      const id = (p.r + p.dr * i) * n + p.c + p.dc * i;
      soon(34 + i * step, () => {
        const element = document.getElementById('ws-grid'),
          child = element && element.children[id];
        if (child && child.animate) child.animate(LETTER_POP, { duration: 300, easing: 'ease-out' });
      });
    }
  }
  function rollApply() {
    const R = ui.g.wseRoll;
    if (!R) return;
    const t = clock();
    for (const p in R) {
      const s = R[p],
        el = t - s.t0,
        element = find(`.wgw.ws .wgav[data-p="${p}"] .sc`);
      if (el >= 450 || !element) {
        if (element && (element.classList.contains('wse-roll') || element.classList.contains('wse-roll2'))) {
          element.classList.remove('wse-roll', 'wse-roll2');
          element.style.removeProperty('--rd');
          if (!element.getAttribute('style')) element.removeAttribute('style');
        }
        if (element) {
          element.removeAttribute('data-o');
          element.removeAttribute('data-n');
        }
        delete R[p];
        continue;
      }
      if (!element.classList.contains(s.cls)) {
        element.classList.remove('wse-roll', 'wse-roll2');
        element.dataset.o = s.o;
        element.dataset.n = s.n;
        element.style.setProperty('--rd', -Math.round(el) + 'ms');
        element.classList.add(s.cls);
      }
    }
  }
  function roll(game, f) {
    if (reducedMotion()) return;
    const element = find(`.wgw.ws .wgav[data-p="${f}"] .sc`);
    if (!element) return;
    const nv = (element.textContent || '').trim();
    if (!/^\d+$/.test(nv) || +nv < 1) return;
    const R = ui.g.wseRoll || (ui.g.wseRoll = {}),
      prev = R[f];
    R[f] = { t0: clock(), o: String(+nv - 1), n: nv, cls: prev && prev.cls === 'wse-roll' ? 'wse-roll2' : 'wse-roll' };
    rollApply();
    const G0 = ui.g;
    setTimeout(() => {
      if (ui.g === G0) rollApply();
    }, 470);
  }

  /* miss: a decaying shake (2.5 cycles over 360 ms), then the fade */
  {
    const MS = 600,
      SH = 360;
    wordDragMissApply = function () {
      const state = ui.g && ui.g.wsbMiss;
      if (!state) return;
      const el = performance.now() - state.t0;
      if (el >= MS) {
        ui.g.wsbMiss = null;
        return;
      }
      const element = wordSearchDragLine();
      if (!element) return;
      const geometry = state.geo;
      if (element.getAnimations)
        element.getAnimations().forEach(animation => {
          animation.onfinish = animation.oncancel = null;
          animation.cancel();
        });
      element.setAttribute('x1', geometry.x1);
      element.setAttribute('y1', geometry.y1);
      element.setAttribute('x2', geometry.x2);
      element.setAttribute('y2', geometry.y2);
      element.setAttribute('visibility', 'visible');
      const col = state.kind === 'miss' ? '#FF9C8C' : '#FFC078',
        done = () => {
          if (element.isConnected) element.setAttribute('visibility', 'hidden');
          if (ui.g.wsbMiss === state) ui.g.wsbMiss = null;
        };
      if (!element.animate) {
        setTimeout(done, MS - el);
        return;
      }
      const amp = state.amp,
        shiftX = x => `translate(${x.toFixed(3)}px,0px)`,
        step = SH / MS;
      const kf = LESS_MOTION
        ? [
            { stroke: col, opacity: 1 },
            { stroke: col, opacity: 1, offset: step },
            { stroke: col, opacity: 0 },
          ]
        : [
            { stroke: col, opacity: 1, transform: shiftX(0), easing: 'ease-out' },
            { transform: shiftX(amp), offset: step * 0.1, easing: 'ease-in-out' },
            { transform: shiftX(-amp * 0.78), offset: step * 0.3, easing: 'ease-in-out' },
            { transform: shiftX(amp * 0.52), offset: step * 0.5, easing: 'ease-in-out' },
            { transform: shiftX(-amp * 0.3), offset: step * 0.7, easing: 'ease-in-out' },
            { transform: shiftX(amp * 0.12), offset: step * 0.88, easing: 'ease-in-out' },
            { stroke: col, opacity: 1, transform: shiftX(0), offset: step, easing: 'ease-in' },
            { stroke: col, opacity: 0, transform: shiftX(0) },
          ];
      const an = element.animate(kf, { duration: MS, easing: 'linear' });
      an.currentTime = el;
      an.onfinish = done;
      if (state.cells && el < 620)
        for (const cell of state.cells) {
          const ce = document.querySelector(`#ws-grid .cell[data-i="${cell}"]`);
          if (ce && ce.animate) {
            const O = 'rgba(255,138,0,0)',
              I = 'rgba(255,138,0,.6)';
            const c2 = ce.animate(
              [
                { backgroundColor: O, borderRadius: '32%' },
                { backgroundColor: I, borderRadius: '32%', offset: 0.2 },
                { backgroundColor: O, borderRadius: '32%', offset: 0.5 },
                { backgroundColor: I, borderRadius: '32%', offset: 0.7 },
                { backgroundColor: O, borderRadius: '32%' },
              ],
              { duration: 620, easing: 'ease-out' },
            );
            c2.currentTime = el;
          }
        }
      if (state.kind === 'found' && state.w && el < 360) {
        const fl = document.querySelector(`#ws-board .hl[data-w="${state.w}"]`),
          chip = document.querySelector(`#ws-chips li[data-w="${state.w}"]`);
        if (fl && fl.animate) {
          const sw = parseFloat(getComputedStyle(fl).strokeWidth) || 0.84;
          const a2 = fl.animate(
            LESS_MOTION
              ? [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }]
              : [{ strokeWidth: sw }, { strokeWidth: sw * 1.16, offset: 0.3 }, { strokeWidth: sw }],
            { duration: 360, easing: 'ease-out' },
          );
          a2.currentTime = el;
        }
        if (chip && chip.animate && !LESS_MOTION) {
          const a3 = chip.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: 0.3 }, { transform: 'scale(1)' }],
            { duration: 360, easing: 'ease-out' },
          );
          a3.currentTime = el;
        }
      }
    };
  }

  /* status pill: messages that do not fit get smaller, then wrap to two lines */
  let measureContext = null,
    middleWidthCache = { k: '', w: 0, ff: '' };
  function middleWidth() {
    const k = String(ui.vpKey || '');
    if (middleWidthCache.k === k && middleWidthCache.w) return middleWidthCache;
    const m = find('#view .wsc .wgmid');
    if (!m) return { w: Math.max(150, Math.min(innerWidth, 520) - 168), ff: middleWidthCache.ff || 'system-ui' };
    middleWidthCache = { k, w: m.clientWidth, ff: getComputedStyle(m).fontFamily };
    return middleWidthCache;
  }
  function fittedClass(html, cls) {
    if (/wsb-|wse-/.test(cls || '')) return '';
    const txt = String(html)
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&[a-z#0-9]+;/g, 'x');
    if (txt.length < 14) return '';
    const M = middleWidth(),
      fs = /\b(opp|hintmsg)\b|\bwsn p[12]\b/.test(cls || '') ? 13 : 14;
    if (!measureContext) measureContext = document.createElement('canvas').getContext('2d');
    measureContext.font = `900 ${fs}px ${M.ff}`;
    const textWidth = measureContext.measureText(txt).width * 1.04;
    if (textWidth + 28 <= M.w) return '';
    if ((textWidth * 12.5) / fs + 20 <= M.w) return ' wse-f1';
    if ((textWidth * 11.5) / fs + 16 <= M.w) return ' wse-f2';
    return ' wse-two';
  }
  {
    const msg1 = instead(showWordSearchMessage, function (html, cls, ms) {
      attempt(() => (cls = (cls || '') + fittedClass(html, cls)));
      const r = msg1.call(this, html, cls, ms);
      const game = ui.g;
      setTimeout(
        () => {
          if (ui.g === game) waitSync();
        },
        (ms || 0) + 50,
      );
      return r;
    });
  }

  /* one tapped letter: the pill carries the letter and a caret while the start dot waits */
  function waitSync() {
    try {
      const mid = document.getElementById('ws-mid');
      if (!mid || drag) return;
      const s = ui.g.wsStart,
        game = cur();
      if (s != null && game && game.type === 'ws' && game.status === 'active' && !wordSearchOver(game)) {
        if (ui.g.oppMsg && ui.g.oppMsg.until > now()) return;
        const L = String(game.letters[s] || '');
        if (mid.className !== 'wsmid wsb-pv wse-wait' || mid.textContent !== L) {
          mid.className = 'wsmid wsb-pv wse-wait';
          mid.style.animationDelay = '';
          mid.textContent = L;
        }
      } else if (mid.classList.contains('wse-wait')) {
        mid.className = 'wsmid';
        mid.textContent = mid.dataset.base || '';
      }
    } catch (error) {
      report(error);
    }
  }
  document.addEventListener('pointerup', () => {
    if (route.screen === 'game' && scene()) waitSync();
  });

  /* GO: the face-down chips flip to their words */
  const FLIP_FRAMES = [
      { transform: 'perspective(260px) rotateX(0deg)', easing: 'ease-in' },
      { transform: 'perspective(260px) rotateX(89deg)', offset: 0.5, easing: 'ease-out' },
      { transform: 'perspective(260px) rotateX(0deg)' },
    ],
    fadeTime = 260;
  function flipApply() {
    const startTime = ui.g.wseGo;
    if (!startTime) return;
    const element = document.getElementById('ws-chips');
    if (!element) return;
    const lis = element.children,
      count = lis.length,
      step = Math.min(30, 440 / Math.max(1, count)),
      el = clock() - startTime;
    if (reducedMotion() || el > (count - 1) * step + fadeTime) {
      ui.g.wseGo = 0;
      for (let i = 0; i < count; i++) if (lis[i].classList.contains('wse-fd')) lis[i].classList.remove('wse-fd');
      return;
    }
    for (let i = 0; i < count; i++) {
      const element = lis[i],
        d = i * step;
      if (el < d + fadeTime / 2 && !element.classList.contains('wse-fd')) element.classList.add('wse-fd');
      if (element.flashFor !== startTime && element.animate && el < d + fadeTime) {
        element.flashFor = startTime;
        seekTo(element.animate(FLIP_FRAMES, { duration: fadeTime, delay: d, easing: 'linear', fill: 'backwards' }), el);
      }
    }
    if (!ui.g.wseFlipRaf) {
      ui.g.wseFlipRaf = 1;
      const game = ui.g,
        loop = () => {
          if (ui.g !== game || game.wseGo !== startTime) {
            game.wseFlipRaf = 0;
            return;
          }
          const e = clock() - startTime,
            element = document.getElementById('ws-chips');
          let left = 0;
          if (element) {
            const children = element.children;
            for (let i = 0; i < children.length; i++) {
              if (e >= i * step + fadeTime / 2) {
                if (children[i].classList.contains('wse-fd')) children[i].classList.remove('wse-fd');
              } else left++;
            }
          }
          if (left) requestAnimationFrame(loop);
          else {
            game.wseFlipRaf = 0;
            setTimeout(() => {
              if (game.wseGo === startTime) game.wseGo = 0;
            }, fadeTime);
          }
        };
      requestAnimationFrame(loop);
    }
  }

  WordSearchFaces.flip = () => flipApply();
  /*
   * the last word: is the result still open? Only when I claimed that word a moment ago and losing it
   * to the other phone would change who wins
   */
  WordSearchFaces.steady = game => {
    try {
      if (!game || game.mode === 'speed' || game.resigned) return 200;
      const sd = ui.g.wsbSnd;
      if (!sd || clock() - sd.t > 1500) return 200;
      const c = wordSearchCounts(game),
        m = c[me] - c[other(me)];
      return m >= 0 && m <= 2 ? 800 : 200;
    } catch (_) {
      return 800;
    }
  };
  /* the shell asks every 400 ms whether the card may come: ask every frame instead, so the card lands when the beat ends */
  {
    const hold0 = WordSearchStart.hold;
    let armed = null;
    if (hold0)
      WordSearchStart.hold = function (game) {
        const r = hold0.apply(this, arguments);
        if (r && game && game.id && armed !== game.id) {
          armed = game.id;
          const id = game.id,
            tick = () => {
              if (armed !== id) return;
              const game = games.find(game => game.id === id);
              if (!game || game.status !== 'done' || route.screen !== 'game' || route.id !== id) {
                armed = null;
                return;
              }
              let h = true;
              try {
                h = hold0(game);
              } catch (_) {
                h = false;
              }
              if (h) {
                setTimeout(tick, 16);
                return;
              }
              armed = null;
              attempt(() => CH.resultMoment(game));
            };
          setTimeout(tick, 16);
        }
        return r;
      };
  }
  /* the button row comes once the card is up (or is not coming) */
  function watchButton(game) {
    const id = game.id,
      G0 = ui.g,
      startTime = clock();
    let seenAt = 0;
    const tick = () => {
      if (ui.g !== G0 || G0.wseBtn) return;
      const card = !!find('body>.chres'),
        el = clock() - startTime;
      let seen = !!Saved.get('gn-chres-' + id) || !!Saved.get('gn-chres-' + me + id);
      if (seen && !seenAt) seenAt = clock();
      if ((card && el > 150) || (practice && el > 650) || (seenAt && !card && clock() - seenAt > 650) || el > 3200) {
        G0.wseBtn = 1;
        const element = scene();
        if (element && element.dataset.gid === id && element.dataset.e) {
          element.dataset.btn = '1';
          element.styleSet = null;
          G0.wscHtml = null;
        }
        return;
      }
      setTimeout(tick, 70);
    };
    setTimeout(tick, 120);
  }
  function celebrate(game, win) {
    if (win) {
      soon(34, () => {
        shake();
        flash();
      });
    }
    if (!reducedMotion()) {
      const elements = document.querySelectorAll('#ws-board .hl[data-w]');
      let sw = 0.84;
      attempt(() => {
        const F = ui.g.wsbF || {};
        for (const k in F)
          if (F[k].sw) {
            sw = F[k].sw;
            break;
          }
      });
      elements.forEach((element, i) =>
        soon(90 + i * 42, () => {
          if (element.isConnected && element.animate)
            element.animate(
              [
                { strokeWidth: sw },
                { strokeWidth: sw * 1.24, offset: 0.4, easing: 'ease-in-out' },
                { strokeWidth: sw },
              ],
              { duration: 320, easing: 'ease-out' },
            );
        }),
      );
    }
    soon(170, () => {
      sparkleOver(document.getElementById('ws-board'), 12);
    });
  }
  function endStart(game) {
    const tup = ui.g.wseTup && ui.g.wseTup.id === game.id,
      E = (ui.g.wseEnd = { id: game.id, t: clock(), kind: tup ? 'tup' : game.resigned ? 'resign' : 'all' });
    const tie = game.winner === 'tie',
      mine = game.winner === me;
    if (E.kind === 'all') {
      banner('ALL FOUND!', 'all', 900);
      if (game.mode !== 'speed') {
        setTimeout(() => fx('coin', { pitch: 1.33, vol: 0.9 }), 110);
        setTimeout(() => fx('coin', { pitch: 1.78, vol: 0.8 }), 235);
        buzz([30, 50, 30, 50, 60]);
      }
      celebrate(game, mine || tie);
    }
    /* faces: win / lose right away (60 ms after the lift, in a frame of their own) */
    const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
      d = E.kind === 'tup' ? 1180 : 0;
    if (d) {
      const t = clock();
      for (const seat of ['p1', 'p2']) {
        M[seat] = { m: 'shocked', t0: t, until: t + d + 80 };
        putFace(seat);
      }
    } else {
      delete M.p1;
      delete M.p2;
    }
    const G0 = ui.g;
    setTimeout(() => {
      if (ui.g !== G0) return;
      const c2 = cur() || game;
      delete M.p1;
      delete M.p2;
      base(c2);
      if (c2.winner === 'tie') {
        move('p1', 'hop');
        move('p2', 'hop');
      } else if (c2.winner === 'p1' || c2.winner === 'p2') {
        move(c2.winner, 'hop');
        move(other(c2.winner), 'droop');
      }
    }, 62 + d);
    watchButton(game);
  }
  /* time's up: banner across the board, the grid dims, both faces are startled, then the result */
  {
    const tu0 = WordSearchStart.timeUp;
    WordSearchStart.timeUp = function (game) {
      const first = !!game && !(ui.g.wseTup && ui.g.wseTup.id === game.id);
      let r;
      attempt(() => (r = tu0 && tu0.apply(this, arguments)));
      attempt(() => {
        if (first && scene()) {
          ui.g.wseTup = { id: game.id, t: clock() };
          banner('TIME’S UP!', 'tup', 1850);
          shade(1300);
          react('p1', 'shocked', 1200, 'jolt');
          react('p2', 'shocked', 1200, 'jolt');
        }
      });
      return r;
    };
  }

  /* after every render */
  wordSearchOnDraw((game, fresh) => {
    post(game, fresh);
  });
  function post(game, fresh) {
    const element = scene();
    if (!element || element.dataset.gid !== game.id) return;
    const state = element.dataset.st,
      prev = ui.g.wseSt;
    ui.g.wseSt = state;
    /* the ready card eases out over the first digit's lead-in */
    const gh = ui.g.wseGhost;
    if (gh && gh.nodeType) {
      if (state === 'cd' && !element.querySelector('.wsover:not(.wse-out)')) {
        const element = document.getElementById('ws-bpre');
        ui.g.wseGhost = 0;
        if (element) {
          element.appendChild(gh);
          setTimeout(() => {
            gh.remove();
          }, 240);
        }
      } else if (state !== 'ready' && state !== 'cd') ui.g.wseGhost = 0;
    }
    /* countdown: a crouch on every digit */
    if (state === 'cd' && !ui.g.wseCd) {
      ui.g.wseCd = 1;
      const game = ui.g;
      let k0 = null;
      const loop = () => {
        if (ui.g !== game) return;
        const element = document.getElementById('ws-cd2');
        if (!element) {
          game.wseCd = 0;
          return;
        }
        const k = element.dataset.k || '';
        if (k !== k0) {
          if (k0 !== null && k) {
            move('p1', 'crouch');
            move('p2', 'crouch');
          }
          k0 = k;
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    const active = state === 'play' && WordSearchLayout.activeOf && WordSearchLayout.activeOf(game);
    if (active && prev && prev !== 'play' && (prev === 'cd' || prev === 'ready' || prev === 'spre')) {
      ui.g.wseGo = clock();
      soon(120, () => {
        react('p1', 'cheer', 760, 'hop');
      });
      soon(190, () => {
        react('p2', 'cheer', 760, 'hop');
      });
    }
    if (active) ui.g.wseLive = game.id;
    if (!ui.g.hFlipHold) flipApply();
    for (const f of fresh) {
      if (f.prev) continue;
      wave(game, f.p);
      roll(game, f.f);
    }
    rollApply();

    if (fresh.length) {
      const game = ui.g;
      setTimeout(() => {
        if (ui.g === game) base(cur());
      }, 1240);
    }
    /* my own Speed copy finished while the other player is still going */
    if (game.mode === 'speed' && game.status === 'active' && ui.g.wseLive === game.id && !ui.g.wseFin) {
      const time = (game.times || {})[me] || {};
      if (time.end) {
        ui.g.wseFin = 1;
        banner('ALL FOUND!', 'all', 900);
        celebrate(game, false);
      }
    }
    if (game.status === 'done' && ui.g.wseLive === game.id && !(ui.g.wseEnd && ui.g.wseEnd.id === game.id))
      endStart(game);
    banApply();
    shadeApply();
    base(game);
    waitSync();
  }
})();

/* Word Search: no Home render between the start sheet and the game, warm-ups moved out of interactions */
(() => {
  const WordSearchFaces = (window.WordSearchFaces = window.WordSearchFaces || {});
  const clock = () => performance.now();
  /* 1. wait for the new game before leaving Home */

  const go2 = instead(go, function (id) {
    try {
      if (route.screen === 'home' && !games.find(game => game.id === id) && ui.modal === 'new-ws') {
        if (WordSearchFaces.goWait === id) return;
        WordSearchFaces.goWait = id;
        const startTime = clock(),
          self = this,
          args = arguments;
        const poll = () => {
          if (WordSearchFaces.goWait !== id) return;
          if (!games.find(game => game.id === id) && clock() - startTime < 2500) {
            setTimeout(poll, 8);
            return;
          }
          WordSearchFaces.goWait = null;
          go2.apply(self, args);
        };
        setTimeout(poll, 0);
        return;
      }
    } catch (error) {
      report(error);
    }
    return go2.apply(this, arguments);
  });
  /* a snapshot that lands while that wait is on must not re-render Home under the closing sheet */

  around(render, (next, ...args) => {
    try {
      if (WordSearchFaces.goWait && route.screen === 'home') return;
    } catch (error) {
      report(error);
    }
    return next(...args);
  });
  /* 2. when did anyone last touch the screen, when did the scene last change state */
  let lastTouch = 0;
  addEventListener(
    'pointerdown',
    () => {
      lastTouch = clock();
    },
    true,
  );
  addEventListener(
    'pointerup',
    () => {
      lastTouch = clock();
    },
    true,
  );
  WordSearchFaces.quiet = () => {
    try {
      if (drag || ui.modal) return false;
      const element = document.querySelector('#view>.wgw.ws.wsc');
      if (!element) return false;
      const state = element.dataset.st;
      if (state !== WordSearchFaces.qSt) {
        WordSearchFaces.qSt = state;
        WordSearchFaces.qT = clock();
      }
      return (
        clock() - lastTouch > 400 &&
        clock() - (WordSearchFaces.qT || 0) > (state === 'play' ? 2500 : 700) &&
        (state === 'ready' || state === 'spre' || state === 'play') &&
        !document.querySelector('body>.chres')
      );
    } catch (_) {
      return false;
    }
  };
  /* 3. small jobs while the screen idles: text measuring, mood faces */
  const jobs = [];
  let jt = 0;
  function pump() {
    jt = 0;
    if (!jobs.length) return;
    let ok = false;
    attempt(() => {
      const element = document.querySelector('#view>.wgw.ws.wsc'),
        state = element && element.dataset.st;
      ok =
        !drag &&
        !document.querySelector('body>.chres') &&
        state !== 'cd' &&
        clock() - lastTouch > (state === 'play' ? 900 : 350);
    });
    if (ok) {
      attempt(() => jobs.shift()());
    }
    if (jobs.length) jt = setTimeout(pump, ok ? 200 : 300);
  }
  WordSearchFaces.job = fn => {
    jobs.push(fn);
    if (!jt) jt = setTimeout(pump, 200);
  };
  let warmingMeasure = 0;
  function measureWarm() {
    if (warmingMeasure) return;
    warmingMeasure = 1;
    WordSearchFaces.job(() => {
      const canvas = document.createElement('canvas').getContext('2d');
      canvas.font = '800 12px Fredoka, system-ui, sans-serif';
      canvas.measureText('WARM');
      canvas.font = '900 13px Nunito, system-ui, sans-serif';
      canvas.measureText('WARM');
    });
  }

  around(renderModal, (next, ...args) => {
    const r = next(...args);
    attempt(() => {
      if (ui.modal === 'new-ws') measureWarm();
    });
    return r;
  });
  let fw = null;
  wordSearchOnDraw(() => {
    const element = document.querySelector('#view>.wgw.ws.wsc'),
      state = element && element.dataset.st;
    if (state && state !== WordSearchFaces.qSt) {
      WordSearchFaces.qSt = state;
      WordSearchFaces.qT = clock();
    }
  });
  wordSearchOnDraw(() => {
    const element = document.getElementById('ws-pre');
    if (element && !element.isWaving && element.firstElementChild && element.firstElementChild.animate) {
      element.isWaving = 1;
      element.firstElementChild.animate(
        [{ transform: 'translateX(0px)' }, { transform: 'translateX(.02px)' }, { transform: 'translateX(0px)' }],
        { duration: 220, easing: 'ease-out' },
      );
    }
  });
  wordSearchOnDraw(game => {
    if (fw !== ui.g) {
      fw = ui.g;
      const game = ui.g,
        C = () => game.wsbFace || (game.wsbFace = {});
      for (const seat of ['p1', 'p2'])
        for (const m of ['cheer', 'shocked', 'pout', CH.get(seat).win || 'cheer', CH.get(seat).lose || 'pout'])
          WordSearchFaces.job(() => {
            if (ui.g !== game) return;
            const k = seat + '|' + m,
              c = C();
            if (!c[k]) c[k] = CH.mini(seat, m);
          });
    }
  });
})();
