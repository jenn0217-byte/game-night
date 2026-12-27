/* Word Search: big moments, a tray that never moves, faces that react */
(() => {
  const WSA = (window.WSA = window.WSA || {}),
    WSC = (window.WSC = window.WSC || {}),
    WSE = (window.WSE = window.WSE || {});
  const P = () => performance.now(),
    q = s => document.querySelector(s),
    RM = () => {
      try {
        return !!GN_RM;
      } catch (_) {
        return false;
      }
    };
  const fx = (k, o) => {
    try {
      if (!document.hidden) gnFx(k, o);
    } catch (e) {
      report(e);
    }
  };
  const buzz = p => {
    try {
      const ua = navigator.userActivation;
      if (ua && !ua.hasBeenActive) return;
      if (!document.hidden && navigator.vibrate) navigator.vibrate(p);
    } catch (e) {
      report(e);
    }
  };
  const scene = () => q('#view>.wgw.ws.wsc');
  const at = (an, el) => {
    try {
      an.currentTime = el;
    } catch (e) {
      report(e);
    }
  };
  /*
   * one frame loop for everything that starts a little later (letters of a wave, capsule pulses):
   * each start is its own small job
   */
  const SQ = [];
  let sraf = 0;
  function soon(ms, fn) {
    SQ.push({ t: P() + ms, fn, G: ui.g });
    if (!sraf) {
      sraf = 1;
      requestAnimationFrame(stick);
    }
  }
  function stick() {
    const t = P();
    let k = 0;
    for (let i = 0; i < SQ.length; i++) {
      const e = SQ[i];
      if (e.t > t) {
        SQ[k++] = e;
        continue;
      }
      if (e.G === ui.g)
        try {
          e.fn();
        } catch (e) {
          report(e);
        }
    }
    SQ.length = k;
    if (k) requestAnimationFrame(stick);
    else sraf = 0;
  }

  /* the view: end-of-game row in the HUD, tray untouched */
  let FOOT_OK = true;
  const btnOn = g => ui.g.wseLive !== g.id || !!ui.g.wseBtn;
  function doneFix(g, h) {
    const A = '<div class="row wgrow">',
      i = h.indexOf(A),
      k = h.indexOf('<div class="wgmid">');
    let moved = false;
    if (i >= 0 && k >= 0 && k < i) {
      const j = h.indexOf('</div>', i),
        k2 = h.indexOf('</div><div class="wgav', k);
      if (j > 0 && k2 > 0 && k2 < i) {
        const foot = h.slice(i, j + 6);
        h = h.slice(0, k2) + foot + h.slice(k2, i) + h.slice(j + 6);
        moved = true;
      }
    }
    if (i >= 0 && !moved) {
      FOOT_OK = false;
      return h;
    }
    FOOT_OK = true;
    const C = ui.g.wscFit;
    if (C && C.gid === g.id) {
      C.csD = C.cs;
      h = h.replace(/--cs:[\d.]+;/, '--cs:' + C.cs + ';');
    }
    h = h
      .replace(' data-nc="1"', '')
      .replace('data-st="done"', 'data-st="done" data-e="1"' + (btnOn(g) ? ' data-btn="1"' : ''));
    if (g.resigned)
      h = h.replace(
        new RegExp('(<div class="wgav[^"]*" data-p="' + g.resigned + '">[\\s\\S]*?<small>)[^<]*(</small>)'),
        '$1resigned$2',
      );
    ui.g.wscHtml = h;
    return h;
  }
  /* the ready card is about to be replaced by the countdown: keep a copy to ease out */
  function grabReady(g) {
    if (ui.g.wseGhost != null) return;
    const w = scene();
    if (!w || w.dataset.gid !== g.id || w.dataset.st !== 'ready' || WSC.stOf(g) !== 'cd') return;
    const o = w.querySelector('.wsover');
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
  const view0 = G.ws.view;
  G.ws.view = function (g) {
    let done = false;
    try {
      done = g.status === 'done';
      if (done && FOOT_OK) {
        const C = ui.g.wscFit;
        if (C && C.gid === g.id && C.csD !== C.cs) C.csD = C.cs;
      }
    } catch (e) {
      report(e);
    }
    let h = view0.call(this, g);
    try {
      if (done) h = doneFix(g, h);
      else grabReady(g);
    } catch (e) {
      report(e);
    }
    return h;
  };
  /* the fit keeps one chip size for the whole game (the buttons no longer need room in the tray) */
  {
    around(wsFit, (next, ...args) => {
      let g = null;
      try {
        g = cur();
        if (FOOT_OK && g && g.type === 'ws' && g.status === 'done') {
          const C0 = ui.g.wscFit;
          if (C0 && C0.est && !C0.chk) C0.chk = 1;
        }
      } catch (e) {
        report(e);
      }
      const r = next(...args);
      try {
        const C = ui.g.wscFit;
        if (FOOT_OK && C && g && C.gid === g.id && C.csD !== C.cs) {
          C.csD = C.cs;
          if (g.status === 'done') {
            const w = scene();
            if (w) {
              w.style.setProperty('--cs', C.cs);
              w.removeAttribute('data-nc');
              try {
                w.__vs = null;
              } catch (e) {
                report(e);
              }
            }
          }
        }
      } catch (e) {
        report(e);
      }
      return r;
    });
  }

  /* faces */
  const faceHtml = (p, m) => {
    const C = ui.g.wsbFace || (ui.g.wsbFace = {}),
      k = p + '|' + (m || '');
    return C[k] || (C[k] = CH.mini(p, m || ''));
  };
  const ringOf = p => q(`.wgw.ws .wgav[data-p="${p}"] .ring`);
  function putFace(p) {
    const M = ui.g.wsbMood || {},
      s = M[p],
      t = P(),
      m = s && t >= s.t0 && t < s.until ? s.m : '',
      av = q(`.wgw.ws .wgav[data-p="${p}"]`),
      fc = av && av.querySelector('.chface');
    if (!fc) return;
    if ((fc.dataset.m || '') !== m) {
      if (window.WSH && WSH.face) WSH.face(fc, faceHtml(p, m), m);
      else fc.innerHTML = faceHtml(p, m);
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
    if (RM()) return;
    const r = ringOf(p),
      K = MOVE[k];
    if (r && r.animate && K)
      try {
        r.animate(K[0], { duration: K[1], easing: 'ease-out' });
      } catch (e) {
        report(e);
      }
  }
  /* a short reaction: mood for ms, plus a move */
  function react(p, m, ms, mv) {
    try {
      const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
        t = P();
      if (m != null) {
        M[p] = { m, t0: t, until: t + ms };
        putFace(p);
        const G0 = ui.g;
        setTimeout(() => {
          if (ui.g === G0) base(cur());
        }, ms + 30);
      }
      if (mv) move(p, mv);
    } catch (e) {
      report(e);
    }
  }
  /* the mood a face rests in: startled for the last 10 s, win / lose at the end */
  function baseMood(g, p) {
    if (!g) return '';
    if (g.status === 'done') {
      if (g.winner === 'tie') return '';
      if (g.winner !== 'p1' && g.winner !== 'p2') return '';
      const c = CH.get(p);
      return g.winner === p ? c.win || 'cheer' : c.lose || 'pout';
    }
    if (ui.g.wseLow && g.status === 'active' && g.mode !== 'speed' && g.timer > 0 && !wsOver(g)) return 'shocked';
    return '';
  }
  function base(g) {
    try {
      if (!g || g.type !== 'ws' || !scene()) return;
      const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
        t = P();
      for (const p of ['p1', 'p2']) {
        const want = baseMood(g, p),
          s = M[p];
        if (s && !s.base && t < s.until) continue;
        if (want) {
          if (!s || !s.base || s.m !== want) M[p] = { m: want, t0: 0, until: Infinity, base: 1 };
        } else if (s) delete M[p];
        putFace(p);
      }
    } catch (e) {
      report(e);
    }
  }
  /* D's clock: `ws-lowtime` fires at 30 and at 10..1 whole seconds left */
  addEventListener('ws-lowtime', e => {
    try {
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
    } catch (e) {
      report(e);
    }
  });
  /* the same from this side, in case the event is missed (reload in the last seconds): a look every half second */
  setInterval(() => {
    try {
      if (route.screen !== 'game') return;
      const g = cur();
      if (!g || g.type !== 'ws' || g.status !== 'active' || g.mode === 'speed' || !(g.timer > 0) || !g.endsAt) return;
      const left = g.endsAt - now();
      if (left > 0 && left <= 10000) {
        const r = document.getElementById('ws-ring');
        if (r && !r.classList.contains('low10')) r.classList.add('low10');
        if (!ui.g.wseLow) {
          ui.g.wseLow = 1;
          base(g);
          move('p1', 'jolt');
          move('p2', 'jolt');
        }
      }
    } catch (e) {
      report(e);
    }
  }, 500);
  /* my miss: a pout and a head shake */
  try {
    if (typeof wsbMiss === 'function') {
      around(wsbMiss, (next, ...args) => {
        const r = next(...args);
        try {
          if (me) react(me, 'pout', 760, 'no');
        } catch (e) {
          report(e);
        }
        return r;
      });
      WSE.missHook = 1;
    }
  } catch (e) {
    report(e);
  }

  /* the board's own effects layer (banner, shade, flash) */
  function fxNode() {
    const b = document.getElementById('ws-board') || document.getElementById('ws-bpre');
    if (!b) return null;
    let n = b.querySelector(':scope>.wse-fx');
    if (!n) {
      n = document.createElement('div');
      n.className = 'wse-fx gnkeep';
      n.setAttribute('aria-hidden', 'true');
      n.innerHTML = '<i class="wse-shade"></i><i class="wse-flash"></i><div class="wse-ban"><b></b></div>';
      b.appendChild(n);
    }
    return n;
  }
  function banApply() {
    const B = ui.g.wseBan,
      n = B || q('#view .wse-fx .wse-ban.on') ? fxNode() : null;
    if (!n) return;
    const el = n.querySelector('.wse-ban');
    const t = B ? P() - B.t0 : 1e9;
    if (!B || t >= B.ms + 220) {
      if (el.classList.contains('on')) {
        el.className = 'wse-ban';
        el.getAnimations && el.getAnimations().forEach(a => a.cancel());
      }
      if (B) ui.g.wseBan = null;
      return;
    }
    if (el.__wseB === B.t0) return;
    el.__wseB = B.t0;
    el.className = 'wse-ban on ' + B.kind;
    el.firstChild.textContent = B.text;
    if (!el.animate) return;
    el.getAnimations().forEach(a => a.cancel());
    const rm = RM();
    at(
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
    at(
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
    const G0 = ui.g;
    setTimeout(
      () => {
        if (ui.g === G0) banApply();
      },
      Math.max(0, B.ms + 230 - t),
    );
  }
  function banner(text, kind, ms) {
    ui.g.wseBan = { text, kind, ms, t0: P() };
    banApply();
  }
  function shadeApply() {
    const S = ui.g.wseShade,
      on = !!S && P() < S.until,
      n = on || q('#view .wse-fx .wse-shade.on') ? fxNode() : null;
    if (!n) return;
    const el = n.querySelector('.wse-shade');
    if (on !== el.classList.contains('on')) el.classList.toggle('on', on);
    if (!on && S) ui.g.wseShade = null;
  }
  function shade(ms) {
    ui.g.wseShade = { until: P() + ms };
    shadeApply();
    const G0 = ui.g;
    setTimeout(() => {
      if (ui.g === G0) shadeApply();
    }, ms + 20);
  }
  function flash() {
    const n = fxNode();
    if (!n) return;
    const el = n.querySelector('.wse-flash');
    if (el.animate)
      el.animate([{ opacity: 0 }, { opacity: 0.4, offset: 0.25, easing: 'ease-out' }, { opacity: 0 }], {
        duration: 320,
        easing: 'ease-in',
      });
  }
  function shake() {
    if (RM()) return;
    const a = q('#view .wsc .wsarea');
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
  /*
   * the shell's own win tap shakes the whole view (HUD included) and flashes it under the card: Word
   * Search keeps the vibration only
   */
  try {
    const gi0 = gnImpact;
    gnImpact = function (kind, el) {
      try {
        if (!el && (kind === 'win' || kind === 'soft') && route.screen === 'game') {
          const c = cur();
          if (c && c.type === 'ws' && scene()) {
            try {
              navigator.vibrate(kind === 'win' ? [20, 40, 60] : 24);
            } catch (e) {
              report(e);
            }
            return;
          }
        }
      } catch (e) {
        report(e);
      }
      return gi0.apply(this, arguments);
    };
    try {
      window.gnImpact = gnImpact;
    } catch (e) {
      report(e);
    }
  } catch (e) {
    report(e);
  }

  /* find: letter wave, score roll, capsule through white */
  const WKF = [
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(-24%) scale(1.26)', offset: 0.32, easing: 'ease-in-out' },
    { transform: 'translateY(5%) scale(.96)', offset: 0.7, easing: 'ease-out' },
    { transform: 'translateY(0) scale(1)' },
  ];
  function wave(g, p) {
    if (RM()) return;
    const W = ui.g.wseW || (ui.g.wseW = {});
    if (W[p.w]) return;
    W[p.w] = 1;
    const n = g.n,
      L = p.w.length,
      step = Math.min(44, 16 + 300 / L);
    for (let i = 0; i < L; i++) {
      const id = (p.r + p.dr * i) * n + p.c + p.dc * i;
      soon(34 + i * step, () => {
        const gr = document.getElementById('ws-grid'),
          c = gr && gr.children[id];
        if (c && c.animate) c.animate(WKF, { duration: 300, easing: 'ease-out' });
      });
    }
  }
  function rollApply() {
    const R = ui.g.wseRoll;
    if (!R) return;
    const t = P();
    for (const p in R) {
      const s = R[p],
        el = t - s.t0,
        sc = q(`.wgw.ws .wgav[data-p="${p}"] .sc`);
      if (el >= 450 || !sc) {
        if (sc && (sc.classList.contains('wse-roll') || sc.classList.contains('wse-roll2'))) {
          sc.classList.remove('wse-roll', 'wse-roll2');
          sc.style.removeProperty('--rd');
          if (!sc.getAttribute('style')) sc.removeAttribute('style');
        }
        if (sc) {
          sc.removeAttribute('data-o');
          sc.removeAttribute('data-n');
        }
        delete R[p];
        continue;
      }
      if (!sc.classList.contains(s.cls)) {
        sc.classList.remove('wse-roll', 'wse-roll2');
        sc.dataset.o = s.o;
        sc.dataset.n = s.n;
        sc.style.setProperty('--rd', -Math.round(el) + 'ms');
        sc.classList.add(s.cls);
      }
    }
  }
  function roll(g, f) {
    if (RM()) return;
    const sc = q(`.wgw.ws .wgav[data-p="${f}"] .sc`);
    if (!sc) return;
    const nv = (sc.textContent || '').trim();
    if (!/^\d+$/.test(nv) || +nv < 1) return;
    const R = ui.g.wseRoll || (ui.g.wseRoll = {}),
      prev = R[f];
    R[f] = { t0: P(), o: String(+nv - 1), n: nv, cls: prev && prev.cls === 'wse-roll' ? 'wse-roll2' : 'wse-roll' };
    rollApply();
    const G0 = ui.g;
    setTimeout(() => {
      if (ui.g === G0) rollApply();
    }, 470);
  }

  /* miss: a decaying shake (2.5 cycles over 360 ms), then the fade */
  try {
    {
      const MS = 600,
        SH = 360;
      wsbMissApply = function () {
        const st = ui.g && ui.g.wsbMiss;
        if (!st) return;
        const el = performance.now() - st.t0;
        if (el >= MS) {
          ui.g.wsbMiss = null;
          return;
        }
        const l = wsDragLine();
        if (!l) return;
        const G0 = st.geo;
        if (l.getAnimations)
          l.getAnimations().forEach(a => {
            a.onfinish = a.oncancel = null;
            a.cancel();
          });
        l.setAttribute('x1', G0.x1);
        l.setAttribute('y1', G0.y1);
        l.setAttribute('x2', G0.x2);
        l.setAttribute('y2', G0.y2);
        l.setAttribute('visibility', 'visible');
        const col = st.kind === 'miss' ? '#FF9C8C' : '#FFC078',
          done = () => {
            if (l.isConnected) l.setAttribute('visibility', 'hidden');
            if (ui.g.wsbMiss === st) ui.g.wsbMiss = null;
          };
        if (!l.animate) {
          setTimeout(done, MS - el);
          return;
        }
        const a = st.amp,
          tr = x => `translate(${x.toFixed(3)}px,0px)`,
          S = SH / MS;
        const kf = GN_RM
          ? [
              { stroke: col, opacity: 1 },
              { stroke: col, opacity: 1, offset: S },
              { stroke: col, opacity: 0 },
            ]
          : [
              { stroke: col, opacity: 1, transform: tr(0), easing: 'ease-out' },
              { transform: tr(a), offset: S * 0.1, easing: 'ease-in-out' },
              { transform: tr(-a * 0.78), offset: S * 0.3, easing: 'ease-in-out' },
              { transform: tr(a * 0.52), offset: S * 0.5, easing: 'ease-in-out' },
              { transform: tr(-a * 0.3), offset: S * 0.7, easing: 'ease-in-out' },
              { transform: tr(a * 0.12), offset: S * 0.88, easing: 'ease-in-out' },
              { stroke: col, opacity: 1, transform: tr(0), offset: S, easing: 'ease-in' },
              { stroke: col, opacity: 0, transform: tr(0) },
            ];
        const an = l.animate(kf, { duration: MS, easing: 'linear' });
        an.currentTime = el;
        an.onfinish = done;
        if (st.cells && el < 620)
          for (const i of st.cells) {
            const ce = document.querySelector(`#ws-grid .cell[data-i="${i}"]`);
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
        if (st.kind === 'found' && st.w && el < 360) {
          const fl = document.querySelector(`#ws-board .hl[data-w="${st.w}"]`),
            chip = document.querySelector(`#ws-chips li[data-w="${st.w}"]`);
          if (fl && fl.animate) {
            const sw = parseFloat(getComputedStyle(fl).strokeWidth) || 0.84;
            const a2 = fl.animate(
              GN_RM
                ? [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }]
                : [{ strokeWidth: sw }, { strokeWidth: sw * 1.16, offset: 0.3 }, { strokeWidth: sw }],
              { duration: 360, easing: 'ease-out' },
            );
            a2.currentTime = el;
          }
          if (chip && chip.animate && !GN_RM) {
            const a3 = chip.animate(
              [{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: 0.3 }, { transform: 'scale(1)' }],
              { duration: 360, easing: 'ease-out' },
            );
            a3.currentTime = el;
          }
        }
      };
      WSE.missShake = 1;
    }
  } catch (e) {
    report(e);
  }

  /* status pill: messages that do not fit get smaller, then wrap to two lines */
  let mcx = null,
    MIDW = { k: '', w: 0, ff: '' };
  function midW() {
    const k = String(ui.vpKey || '');
    if (MIDW.k === k && MIDW.w) return MIDW;
    const m = q('#view .wsc .wgmid');
    if (!m) return { w: Math.max(150, Math.min(innerWidth, 520) - 168), ff: MIDW.ff || 'system-ui' };
    MIDW = { k, w: m.clientWidth, ff: getComputedStyle(m).fontFamily };
    return MIDW;
  }
  function fitCls(html, cls) {
    if (/wsb-|wse-/.test(cls || '')) return '';
    const txt = String(html)
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&[a-z#0-9]+;/g, 'x');
    if (txt.length < 14) return '';
    const M = midW(),
      fs = /\b(opp|hintmsg)\b|\bwsn p[12]\b/.test(cls || '') ? 13 : 14;
    if (!mcx) mcx = document.createElement('canvas').getContext('2d');
    mcx.font = `900 ${fs}px ${M.ff}`;
    const w = mcx.measureText(txt).width * 1.04;
    if (w + 28 <= M.w) return '';
    if ((w * 12.5) / fs + 20 <= M.w) return ' wse-f1';
    if ((w * 11.5) / fs + 16 <= M.w) return ' wse-f2';
    return ' wse-two';
  }
  {
    const msg1 = instead(wsMsg, function (html, cls, ms) {
      try {
        cls = (cls || '') + fitCls(html, cls);
      } catch (e) {
        report(e);
      }
      const r = msg1.call(this, html, cls, ms);
      try {
        const G0 = ui.g;
        setTimeout(
          () => {
            if (ui.g === G0) waitSync();
          },
          (ms || 0) + 50,
        );
      } catch (e) {
        report(e);
      }
      return r;
    });
  }

  /* one tapped letter: the pill carries the letter and a caret while the start dot waits */
  function waitSync() {
    try {
      const mid = document.getElementById('ws-mid');
      if (!mid || drag) return;
      const s = ui.g.wsStart,
        g = cur();
      if (s != null && g && g.type === 'ws' && g.status === 'active' && !wsOver(g)) {
        if (ui.g.oppMsg && ui.g.oppMsg.until > now()) return;
        const L = String(g.letters[s] || '');
        if (mid.className !== 'wsmid wsb-pv wse-wait' || mid.textContent !== L) {
          mid.className = 'wsmid wsb-pv wse-wait';
          mid.style.animationDelay = '';
          mid.textContent = L;
        }
      } else if (mid.classList.contains('wse-wait')) {
        mid.className = 'wsmid';
        mid.textContent = mid.dataset.base || '';
      }
    } catch (e) {
      report(e);
    }
  }
  document.addEventListener('pointerup', () => {
    try {
      if (route.screen === 'game' && scene()) waitSync();
    } catch (e) {
      report(e);
    }
  });

  /* GO: the face-down chips flip to their words */
  const FKF = [
      { transform: 'perspective(260px) rotateX(0deg)', easing: 'ease-in' },
      { transform: 'perspective(260px) rotateX(89deg)', offset: 0.5, easing: 'ease-out' },
      { transform: 'perspective(260px) rotateX(0deg)' },
    ],
    FD = 260;
  function flipApply() {
    const t0 = ui.g.wseGo;
    if (!t0) return;
    const ul = document.getElementById('ws-chips');
    if (!ul) return;
    const lis = ul.children,
      n = lis.length,
      step = Math.min(30, 440 / Math.max(1, n)),
      el = P() - t0;
    if (RM() || el > (n - 1) * step + FD) {
      ui.g.wseGo = 0;
      for (let i = 0; i < n; i++) if (lis[i].classList.contains('wse-fd')) lis[i].classList.remove('wse-fd');
      return;
    }
    for (let i = 0; i < n; i++) {
      const li = lis[i],
        d = i * step;
      if (el < d + FD / 2 && !li.classList.contains('wse-fd')) li.classList.add('wse-fd');
      if (li.__wseF !== t0 && li.animate && el < d + FD) {
        li.__wseF = t0;
        at(li.animate(FKF, { duration: FD, delay: d, easing: 'linear', fill: 'backwards' }), el);
      }
    }
    if (!ui.g.wseFlipRaf) {
      ui.g.wseFlipRaf = 1;
      const G0 = ui.g,
        loop = () => {
          if (ui.g !== G0 || G0.wseGo !== t0) {
            G0.wseFlipRaf = 0;
            return;
          }
          const e = P() - t0,
            u2 = document.getElementById('ws-chips');
          let left = 0;
          if (u2) {
            const ls = u2.children;
            for (let i = 0; i < ls.length; i++) {
              if (e >= i * step + FD / 2) {
                if (ls[i].classList.contains('wse-fd')) ls[i].classList.remove('wse-fd');
              } else left++;
            }
          }
          if (left) requestAnimationFrame(loop);
          else {
            G0.wseFlipRaf = 0;
            setTimeout(() => {
              if (G0.wseGo === t0) G0.wseGo = 0;
            }, FD);
          }
        };
      requestAnimationFrame(loop);
    }
  }

  WSE.flip = () => flipApply();
  /*
   * the last word: is the result still open? Only when I claimed that word a moment ago and losing it
   * to the other phone would change who wins
   */
  WSE.steady = g => {
    try {
      if (!g || g.mode === 'speed' || g.resigned) return 200;
      const sd = ui.g.wsbSnd;
      if (!sd || P() - sd.t > 1500) return 200;
      const c = wsCounts(g),
        m = c[me] - c[other(me)];
      return m >= 0 && m <= 2 ? 800 : 200;
    } catch (_) {
      return 800;
    }
  };
  /* the shell asks every 400 ms whether the card may come: ask every frame instead, so the card lands when the beat ends */
  {
    const hold0 = WSA.hold;
    let armed = null;
    if (hold0)
      WSA.hold = function (g) {
        const r = hold0.apply(this, arguments);
        if (r && g && g.id && armed !== g.id) {
          armed = g.id;
          const id = g.id,
            tick = () => {
              if (armed !== id) return;
              const c = games.find(x => x.id === id);
              if (!c || c.status !== 'done' || route.screen !== 'game' || route.id !== id) {
                armed = null;
                return;
              }
              let h = true;
              try {
                h = hold0(c);
              } catch (_) {
                h = false;
              }
              if (h) {
                setTimeout(tick, 16);
                return;
              }
              armed = null;
              try {
                CH.resultMoment(c);
              } catch (e) {
                report(e);
              }
            };
          setTimeout(tick, 16);
        }
        return r;
      };
  }
  /* the button row comes once the card is up (or is not coming) */
  function btnWatch(g) {
    const id = g.id,
      G0 = ui.g,
      t0 = P();
    let seenAt = 0;
    const tick = () => {
      if (ui.g !== G0 || G0.wseBtn) return;
      const card = !!q('body>.chres'),
        el = P() - t0;
      let seen = false;
      try {
        seen = !!localStorage.getItem('gn-chres-' + id) || !!localStorage.getItem('gn-chres-' + me + id);
      } catch (e) {
        report(e);
      }
      if (seen && !seenAt) seenAt = P();
      if ((card && el > 150) || (practice && el > 650) || (seenAt && !card && P() - seenAt > 650) || el > 3200) {
        G0.wseBtn = 1;
        const w = scene();
        if (w && w.dataset.gid === id && w.dataset.e) {
          w.dataset.btn = '1';
          try {
            w.__vs = null;
          } catch (e) {
            report(e);
          }
          G0.wscHtml = null;
        }
        return;
      }
      setTimeout(tick, 70);
    };
    setTimeout(tick, 120);
  }
  function celebrate(g, win) {
    if (win) {
      soon(34, () => {
        shake();
        flash();
      });
    }
    if (!RM()) {
      const ls = document.querySelectorAll('#ws-board .hl[data-w]');
      let sw = 0.84;
      try {
        const F = ui.g.wsbF || {};
        for (const k in F)
          if (F[k].sw) {
            sw = F[k].sw;
            break;
          }
      } catch (e) {
        report(e);
      }
      ls.forEach((ln, i) =>
        soon(90 + i * 42, () => {
          if (ln.isConnected && ln.animate)
            ln.animate(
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
      try {
        gnSparkle(document.getElementById('ws-board'), 12);
      } catch (e) {
        report(e);
      }
    });
  }
  function endStart(g) {
    const tup = ui.g.wseTup && ui.g.wseTup.id === g.id,
      E = (ui.g.wseEnd = { id: g.id, t: P(), kind: tup ? 'tup' : g.resigned ? 'resign' : 'all' });
    const tie = g.winner === 'tie',
      mine = g.winner === me;
    if (E.kind === 'all') {
      banner('ALL FOUND!', 'all', 900);
      if (g.mode !== 'speed') {
        setTimeout(() => fx('coin', { pitch: 1.33, vol: 0.9 }), 110);
        setTimeout(() => fx('coin', { pitch: 1.78, vol: 0.8 }), 235);
        buzz([30, 50, 30, 50, 60]);
      }
      celebrate(g, mine || tie);
    }
    /* faces: win / lose right away (60 ms after the lift, in a frame of their own) */
    const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
      d = E.kind === 'tup' ? 1180 : 0;
    if (d) {
      const t = P();
      for (const p of ['p1', 'p2']) {
        M[p] = { m: 'shocked', t0: t, until: t + d + 80 };
        putFace(p);
      }
    } else {
      delete M.p1;
      delete M.p2;
    }
    const G0 = ui.g;
    setTimeout(() => {
      if (ui.g !== G0) return;
      const c2 = cur() || g;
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
    btnWatch(g);
  }
  /* time's up: banner across the board, the grid dims, both faces are startled, then the result */
  {
    const tu0 = WSA.timeUp;
    WSA.timeUp = function (g) {
      const first = !!g && !(ui.g.wseTup && ui.g.wseTup.id === g.id);
      let r;
      try {
        r = tu0 && tu0.apply(this, arguments);
      } catch (e) {
        report(e);
      }
      try {
        if (first && scene()) {
          ui.g.wseTup = { id: g.id, t: P() };
          banner('TIME’S UP!', 'tup', 1850);
          shade(1300);
          react('p1', 'shocked', 1200, 'jolt');
          react('p2', 'shocked', 1200, 'jolt');
        }
      } catch (e) {
        report(e);
      }
      return r;
    };
  }

  /* after every render */
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    const fresh = (ui.g.fresh || []).slice();
    const r = after0.apply(this, arguments);
    try {
      post(g, fresh);
    } catch (e) {
      report(e);
    }
    return r;
  };
  function post(g, fresh) {
    const w = scene();
    if (!w || w.dataset.gid !== g.id) return;
    const st = w.dataset.st,
      prev = ui.g.wseSt;
    ui.g.wseSt = st;
    /* the ready card eases out over the first digit's lead-in */
    const gh = ui.g.wseGhost;
    if (gh && gh.nodeType) {
      if (st === 'cd' && !w.querySelector('.wsover:not(.wse-out)')) {
        const b = document.getElementById('ws-bpre');
        ui.g.wseGhost = 0;
        if (b) {
          b.appendChild(gh);
          setTimeout(() => {
            try {
              gh.remove();
            } catch (e) {
              report(e);
            }
          }, 240);
        }
      } else if (st !== 'ready' && st !== 'cd') ui.g.wseGhost = 0;
    }
    /* countdown: a crouch on every digit */
    if (st === 'cd' && !ui.g.wseCd) {
      ui.g.wseCd = 1;
      const G0 = ui.g;
      let k0 = null;
      const loop = () => {
        if (ui.g !== G0) return;
        const el = document.getElementById('ws-cd2');
        if (!el) {
          G0.wseCd = 0;
          return;
        }
        const k = el.dataset.k || '';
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
    const active = st === 'play' && WSC.activeOf && WSC.activeOf(g);
    if (active && prev && prev !== 'play' && (prev === 'cd' || prev === 'ready' || prev === 'spre')) {
      ui.g.wseGo = P();
      soon(120, () => {
        react('p1', 'cheer', 760, 'hop');
      });
      soon(190, () => {
        react('p2', 'cheer', 760, 'hop');
      });
    }
    if (active) ui.g.wseLive = g.id;
    if (!ui.g.hFlipHold) flipApply();
    for (const f of fresh) {
      if (f.prev) continue;
      wave(g, f.p);
      roll(g, f.f);
    }
    rollApply();
    try {
    } catch (e) {
      report(e);
    }
    if (fresh.length) {
      const G0 = ui.g;
      setTimeout(() => {
        if (ui.g === G0) base(cur());
      }, 1240);
    }
    /* my own Speed copy finished while the other player is still going */
    if (g.mode === 'speed' && g.status === 'active' && ui.g.wseLive === g.id && !ui.g.wseFin) {
      const mt = (g.times || {})[me] || {};
      if (mt.end) {
        ui.g.wseFin = 1;
        banner('ALL FOUND!', 'all', 900);
        celebrate(g, false);
      }
    }
    if (g.status === 'done' && ui.g.wseLive === g.id && !(ui.g.wseEnd && ui.g.wseEnd.id === g.id)) endStart(g);
    banApply();
    shadeApply();
    base(g);
    waitSync();
  }
})();

/* Word Search: no Home render between the start sheet and the game, warm-ups moved out of interactions */
(() => {
  const WSE = (window.WSE = window.WSE || {});
  const P = () => performance.now();
  /* 1. wait for the new game before leaving Home */

  const go2 = instead(go, function (id) {
    try {
      if (route.screen === 'home' && !games.find(x => x.id === id) && ui.modal === 'new-ws') {
        if (WSE.goWait === id) return;
        WSE.goWait = id;
        const t0 = P(),
          self = this,
          args = arguments;
        const poll = () => {
          if (WSE.goWait !== id) return;
          if (!games.find(x => x.id === id) && P() - t0 < 2500) {
            setTimeout(poll, 8);
            return;
          }
          WSE.goWait = null;
          go2.apply(self, args);
        };
        setTimeout(poll, 0);
        return;
      }
    } catch (e) {
      report(e);
    }
    return go2.apply(this, arguments);
  });
  /* a snapshot that lands while that wait is on must not re-render Home under the closing sheet */

  around(render, (next, ...args) => {
    try {
      if (WSE.goWait && route.screen === 'home') return;
    } catch (e) {
      report(e);
    }
    return next(...args);
  });
  /* 2. when did anyone last touch the screen, when did the scene last change state */
  let touchT = 0;
  addEventListener(
    'pointerdown',
    () => {
      touchT = P();
    },
    true,
  );
  addEventListener(
    'pointerup',
    () => {
      touchT = P();
    },
    true,
  );
  WSE.quiet = () => {
    try {
      if (drag || ui.modal) return false;
      const w = document.querySelector('#view>.wgw.ws.wsc');
      if (!w) return false;
      const st = w.dataset.st;
      if (st !== WSE.qSt) {
        WSE.qSt = st;
        WSE.qT = P();
      }
      return (
        P() - touchT > 400 &&
        P() - (WSE.qT || 0) > (st === 'play' ? 2500 : 700) &&
        (st === 'ready' || st === 'spre' || st === 'play') &&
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
    try {
      const w = document.querySelector('#view>.wgw.ws.wsc'),
        st = w && w.dataset.st;
      ok = !drag && !document.querySelector('body>.chres') && st !== 'cd' && P() - touchT > (st === 'play' ? 900 : 350);
    } catch (e) {
      report(e);
    }
    if (ok) {
      try {
        jobs.shift()();
      } catch (e) {
        report(e);
      }
    }
    if (jobs.length) jt = setTimeout(pump, ok ? 200 : 300);
  }
  WSE.job = fn => {
    jobs.push(fn);
    if (!jt) jt = setTimeout(pump, 200);
  };
  let mwarm = 0;
  function measureWarm() {
    if (mwarm) return;
    mwarm = 1;
    WSE.job(() => {
      const c = document.createElement('canvas').getContext('2d');
      c.font = '800 12px Fredoka, system-ui, sans-serif';
      c.measureText('WARM');
      c.font = '900 13px Nunito, system-ui, sans-serif';
      c.measureText('WARM');
    });
  }

  around(renderModal, (next, ...args) => {
    const r = next(...args);
    try {
      if (ui.modal === 'new-ws') measureWarm();
    } catch (e) {
      report(e);
    }
    return r;
  });
  let fw = null;
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    const r = after0.apply(this, arguments);
    try {
      const w = document.querySelector('#view>.wgw.ws.wsc'),
        st = w && w.dataset.st;
      if (st && st !== WSE.qSt) {
        WSE.qSt = st;
        WSE.qT = P();
      }
    } catch (e) {
      report(e);
    }
    try {
      const pc = document.getElementById('ws-pre');
      if (pc && !pc.__wseW && pc.firstElementChild && pc.firstElementChild.animate) {
        pc.__wseW = 1;
        pc.firstElementChild.animate(
          [{ transform: 'translateX(0px)' }, { transform: 'translateX(.02px)' }, { transform: 'translateX(0px)' }],
          { duration: 220, easing: 'ease-out' },
        );
      }
    } catch (e) {
      report(e);
    }
    try {
      if (fw !== ui.g) {
        fw = ui.g;
        const G0 = ui.g,
          C = () => G0.wsbFace || (G0.wsbFace = {});
        for (const p of ['p1', 'p2'])
          for (const m of ['cheer', 'shocked', 'pout', CH.get(p).win || 'cheer', CH.get(p).lose || 'pout'])
            WSE.job(() => {
              if (ui.g !== G0) return;
              const k = p + '|' + m,
                c = C();
              if (!c[k]) c[k] = CH.mini(p, m);
            });
      }
    } catch (e) {
      report(e);
    }
    return r;
  };
})();
