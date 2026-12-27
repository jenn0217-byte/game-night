/* Word Search: capsule colours read at idle, not inside the find */
(() => {
  const WSJ = (window.WSJ = window.WSJ || {});
  const toRgb = c => {
    const m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c || '');
    return m ? `rgb(${Math.round(m[1] * 255)},${Math.round(m[2] * 255)},${Math.round(m[3] * 255)})` : c;
  };
  const cv = () => {
    try {
      return WSC.colVars();
    } catch (_) {
      return null;
    }
  };
  WSJ.n = { hl: 0, miss: 0, warm: 0 };
  WSJ.hl = function (ln) {
    try {
      const C = ui.g && ui.g.jHl;
      if (!C || C.cv !== cv()) return null;
      const k = (ln.getAttribute('class') || '')
        .replace(/\bnew\b/g, '')
        .trim()
        .replace(/\s+/g, ' ');
      const v = C[k];
      if (v) WSJ.n.hl++;
      else WSJ.n.miss++;
      return v || null;
    } catch (_) {
      return null;
    }
  };
  function warm(G0) {
    try {
      if (ui.g !== G0 || G0.jHl || document.hidden || drag) return;
      const w = document.querySelector('#view>.wgw.ws.wsc');
      if (!w || w.dataset.st !== 'play') return;
      const svg = document.querySelector('#ws-board .ws-svg');
      if (!svg) return;
      const NS = 'http://www.w3.org/2000/svg',
        C = { cv: cv() },
        ls = [];
      for (const p of ['p1', 'p2']) {
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('class', 'hl ' + p);
        l.setAttribute('visibility', 'hidden');
        l.setAttribute('data-jw', '1');
        svg.appendChild(l);
        ls.push([p, l]);
      }
      for (const [p, l] of ls) {
        const cs = getComputedStyle(l);
        C['hl ' + p] = [toRgb(cs.stroke), parseFloat(cs.strokeWidth) || 0.84];
      }
      for (const [, l] of ls) l.remove();
      G0.jHl = C;
      WSJ.n.warm++;
    } catch (e) {
      report(e);
    }
  }
  /* after every Word Search render: once the play screen is up, wait 0.7 s, then read just after a frame (style clean) */
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    const r = after0.apply(this, arguments);
    try {
      const G0 = ui.g;
      if (!G0.jHl && !G0.jHlT) {
        const w = document.querySelector('#view>.wgw.ws.wsc');
        if (w && w.dataset.st === 'play') {
          G0.jHlT = 1;
          setTimeout(() => {
            G0.jHlT = 0;
            requestAnimationFrame(() => setTimeout(() => warm(G0), 0));
          }, 700);
        }
      }
    } catch (e) {
      report(e);
    }
    return r;
  };
})();

/* Word Search perf 6: puzzle made while the sheet sits, chip colours read at idle, sparkles after a frame */
(() => {
  const WSK = (window.WSK = window.WSK || {});
  WSK.n = { pre: 0, hit: 0, miss: 0, chip: 0, chipMiss: 0, chipWarm: 0 };
  const P = () => performance.now();
  /* 1. the puzzle for the options on the sheet */
  const keyOf = () => {
    const o = ui.opt.ws || {};
    return JSON.stringify([
      o.theme || '',
      WS_DIFF[o.diff] ? o.diff : 'med',
      o.theme === 'custom' ? o.custom || '' : '',
      ui.wsLastTheme || '',
      me || '',
    ]);
  };
  function gen() {
    const o = ui.opt.ws;
    if (!o || !window.WSA || !WSA.clash) return null;
    const D = WS_DIFF[WS_DIFF[o.diff] ? o.diff : 'med'];
    let list,
      n = D.n,
      theme = o.theme,
      auto = false,
      s = null,
      th = null;
    if (o.theme === 'custom') {
      list = wsParseCustom(o.custom || '').ok;
      if (list.length < 3) return null;
      n = Math.min(15, Math.max(n, ...list.map(w => w.length)));
      for (; n <= 15; n++) {
        for (let t = 0; t < 3 && !(s && s.words.length === list.length); t++) s = makeSearch(list, n, D.d, D.decoy);
        if (s && s.words.length === list.length) break;
      }
      if (!s || s.words.length < list.length) return null;
      n = Math.min(15, n);
    } else {
      const keys = Object.keys(WS_THEMES).filter(k => k !== 'custom' && !(window.__wsLocked && __wsLocked(k))),
        last = ui.wsLastTheme;
      th = o.theme;
      if (th === 'auto' || !WS_THEMES[th] || (window.__wsLocked && __wsLocked(th))) {
        const pool = keys.filter(k => k !== last);
        th = pool[rnd(pool.length)];
        auto = true;
      }
      theme = th;
      for (let t = 0; t < 8; t++) {
        list = [];
        for (const w of shuffle(WS_THEMES[th].w.split(' ').filter(w => w.length >= 3 && w.length <= n))) {
          if (list.length >= D.k) break;
          if (!list.some(x => WSA.clash(x, w))) list.push(w);
        }
        const r = makeSearch(list, n, D.d, D.decoy);
        if (r && (!s || r.words.length > s.words.length)) s = r;
        if (s && s.words.length === list.length) break;
      }
      if (!s) return null;
    }
    return { theme, auto, n, letters: s.letters, words: s.words, th };
  }
  let preT = 0,
    openT = 0;
  const onSheet = () => {
    try {
      const S = window.GNSTG;
      return (
        route.screen === 'home' &&
        ui.modal === 'new-ws' &&
        !!me &&
        !(S && (S.warmOn || S.run || S.pre || S.wait)) &&
        !document.hidden
      );
    } catch (_) {
      return false;
    }
  };
  function pre() {
    preT = 0;
    if (!onSheet()) return;
    const k = keyOf();
    if (WSK.c && WSK.c.key === k) return;
    if (drag || P() - (WSK.touchT || 0) < 200) {
      sched(200);
      return;
    }
    let c = null;
    try {
      c = gen();
    } catch (_) {
      c = null;
    }
    if (c && onSheet() && keyOf() === k) {
      c.key = k;
      WSK.c = c;
      WSK.n.pre++;
    }
  }
  function sched(ms) {
    clearTimeout(preT);
    preT = setTimeout(() => {
      preT = 0;
      const run = () => pre();
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 700 });
      else requestAnimationFrame(() => setTimeout(run, 0));
    }, ms);
  }
  addEventListener(
    'pointerdown',
    () => {
      WSK.touchT = P();
    },
    true,
  );
  const modal0 = G.ws.modal;
  G.ws.modal = function () {
    const m = document.getElementById('modal'),
      was = !!(m && !m.hidden && m.querySelector('#ws-theme'));
    const h = modal0.apply(this, arguments);
    try {
      if (!was) openT = P();
      const S = window.GNSTG;
      if (!(S && S.warmOn)) sched(Math.max(300, 750 - (P() - openT)));
    } catch (e) {
      report(e);
    }
    return h;
  };
  for (const ty of ['change', 'input'])
    document.addEventListener(
      ty,
      e => {
        try {
          if (e.target && e.target.closest && e.target.closest('#modal') && ui.modal === 'new-ws')
            sched(Math.max(300, 750 - (P() - openT)));
        } catch (e) {
          report(e);
        }
      },
      true,
    );
  const st0 = G.ws.start;
  G.ws.start = async function () {
    const o = ui.opt.ws,
      c = WSK.c;
    WSK.c = null;
    let ok = false;
    try {
      ok = !!(c && o && c.key === keyOf() && route.screen === 'home');
    } catch (_) {
      ok = false;
    }
    if (!ok) {
      WSK.n.miss++;
      return st0.apply(this, arguments);
    }
    if (!WS_DIFF[o.diff]) o.diff = 'med';
    if (c.th != null) ui.wsLastTheme = c.th;
    WSK.n.hit++;
    const timer = o.mode === 'race' ? (WS_TIMERS[o.timer] || WS_TIMERS.off).s : 0;
    await create(
      base('ws', {
        theme: c.theme,
        auto: c.auto,
        size: o.diff,
        diff: o.diff,
        mode: o.mode,
        timer,
        gate: o.mode === 'race' ? 1 : 0,
        startAt: null,
        endsAt: null,
        ready: {},
        hints: {},
        custom: o.theme === 'custom' ? o.custom : '',
        n: c.n,
        letters: c.letters,
        words: c.words,
        found: {},
        ft: {},
        sf: { p1: {}, p2: {} },
        times: { p1: {}, p2: {} },
      }),
    );
  };
  /* 2. the chip's found colours, read at idle */
  const toRgb = c => {
    const m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c || '');
    return m ? `rgb(${Math.round(m[1] * 255)},${Math.round(m[2] * 255)},${Math.round(m[3] * 255)})` : c;
  };
  const cv = () => {
    try {
      return WSC.colVars();
    } catch (_) {
      return null;
    }
  };
  WSK.chip = function (li) {
    try {
      const C = ui.g && ui.g.kChip;
      if (!C || C.cv !== cv()) return null;
      const v = C[(li.getAttribute('class') || '').trim()];
      if (v) WSK.n.chip++;
      else WSK.n.chipMiss++;
      return v || null;
    } catch (_) {
      return null;
    }
  };
  function warm(G0) {
    try {
      if (ui.g !== G0 || G0.kChip || document.hidden || drag) return;
      const w = document.querySelector('#view>.wgw.ws.wsc');
      if (!w || w.dataset.st !== 'play') return;
      const ul = document.getElementById('ws-chips');
      if (!ul) return;
      const C = { cv: cv() },
        ls = [];
      for (const p of ['p1', 'p2']) {
        const l = document.createElement('li');
        l.className = p;
        l.style.display = 'none';
        l.setAttribute('aria-hidden', 'true');
        l.textContent = 'W';
        ul.appendChild(l);
        ls.push([p, l]);
      }
      for (const [p, l] of ls) {
        const cs = getComputedStyle(l);
        C[p] = [toRgb(cs.backgroundColor), toRgb(cs.color)];
      }
      for (const [, l] of ls) l.remove();
      G0.kChip = C;
      WSK.n.chipWarm++;
    } catch (e) {
      report(e);
    }
  }
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    const r = after0.apply(this, arguments);
    try {
      const G0 = ui.g;
      if (!G0.kChip && !G0.kChipT) {
        const w = document.querySelector('#view>.wgw.ws.wsc');
        if (w && w.dataset.st === 'play') {
          G0.kChipT = 1;
          setTimeout(() => {
            G0.kChipT = 0;
            requestAnimationFrame(() => setTimeout(() => warm(G0), 0));
          }, 760);
        }
      }
    } catch (e) {
      report(e);
    }
    return r;
  };
})();

(() => {
  const J = (window.WSJ9 = window.WSJ9 || {});

  J.once = k => {
    try {
      if (localStorage.getItem(k)) return false;
      localStorage.setItem(k, '1');
    } catch (e) {
      report(e);
    }
    return true;
  };
  /* colours: parse, mix in sRGB, contrast */
  const parse = c => {
    c = String(c || '').trim();
    let m;
    if ((m = /^#([0-9a-f]{6})$/i.exec(c))) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
    if ((m = /^#([0-9a-f]{3})$/i.exec(c))) return [0, 1, 2].map(i => parseInt(m[1][i] + m[1][i], 16));
    if ((m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(c))) return [+m[1], +m[2], +m[3]];
    if ((m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c)))
      return [m[1] * 255, m[2] * 255, m[3] * 255];
    return null;
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = a => `rgb(${a.map(v => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;
  const lum = a => {
    const f = v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]);
  };
  const con = (a, b) => {
    const x = lum(a),
      y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  /* keyframes from a to b in sRGB steps (the browser would interpolate a colour value in OKLab and pass near white) */
  J.ramp = (a, b, prop) => {
    let A = parse(a);
    const B = parse(b);
    if (A && B && a === 'rgb(255,224,112)' && prop === 'stroke') A = mix(B, [255, 255, 255], 0.6);
    if (!A || !B) return null;
    const K = [];
    for (let i = 0; i <= 5; i++) {
      const k = { offset: i / 5 };
      k[prop] = css(mix(A, B, i / 5));
      K.push(k);
    }
    return K;
  };
  /* the found chip: background in sRGB steps; the text switches dark -> light where both read the same */
  J.chipKF = (bg0, fg0, bg1, fg1) => {
    const A = parse(bg0),
      B = parse(bg1),
      F0 = parse(fg0),
      F1 = parse(fg1);
    if (!A || !B || !F0 || !F1) return null;
    let best = 0.5,
      bd = 1e9;
    for (let i = 1; i < 20; i++) {
      const t = i / 20,
        bg = mix(A, B, t),
        d = Math.abs(con(F0, bg) - con(F1, bg));
      if (d < bd) {
        bd = d;
        best = t;
      }
    }
    const K0 = [];
    for (let i = 0; i <= 5; i++) K0.push({ offset: i / 5, backgroundColor: css(mix(A, B, i / 5)) });
    const s = +best.toFixed(3);
    return [
      K0,
      [
        { offset: 0, color: css(F0) },
        { offset: s, color: css(F0) },
        { offset: Math.min(1, s + 0.001), color: css(F1) },
        { offset: 1, color: css(F1) },
      ],
    ];
  };
  /* what a word is called on screen */
  const DISP = {
    WENDYS: "WENDY'S",
    ARBYS: "ARBY'S",
    TACOBELL: 'TACO BELL',
    DAIRYQUEEN: 'DAIRY QUEEN',
    CULVERS: "CULVER'S",
    CHICKFILA: 'CHICK-FIL-A',
    DOMINOS: "DOMINO'S",
    PIZZAHUT: 'PIZZA HUT',
    BURGERKING: 'BURGER KING',
    FIVEGUYS: 'FIVE GUYS',
    SHAKESHACK: 'SHAKE SHACK',
    ZAXBYS: "ZAXBY'S",
    CANES: "CANE'S",
    WAFFLEHOUSE: 'WAFFLE HOUSE',
    HARDEES: "HARDEE'S",
    MCDONALDS: "MCDONALD'S",
    INNOUT: 'IN-N-OUT',
    HASHBROWN: 'HASH BROWN',
    JELLYBEAN: 'JELLY BEAN',
    CANDYCORN: 'CANDY CORN',
    TRAILMIX: 'TRAIL MIX',
    COLDBREW: 'COLD BREW',
    HOTDOG: 'HOT DOG',
    GUINEAPIG: 'GUINEA PIG',
    SHIHTZU: 'SHIH TZU',
    BLUEJAY: 'BLUE JAY',
    ROADTRIP: 'ROAD TRIP',
    SMORES: "S'MORES",
  };
  J.DISP = DISP;
  const CUS = {};
  function customMap(g) {
    const k = g && g.custom;
    if (!k) return null;
    if (CUS[k]) return CUS[k];
    const m = {};
    for (const raw of String(k)
      .split(/[\n,;]+/)
      .map(s => s.trim())
      .filter(Boolean)) {
      let b = raw;
      try {
        b = raw.normalize('NFD').replace(/[̀-ͯ]/g, '');
      } catch (e) {
        report(e);
      }
      const w = b.toUpperCase().replace(/[^A-Z]/g, '');
      const d = b
        .toUpperCase()
        .replace(/[^A-Z' -]/g, '')
        .replace(/\s+/g, ' ')
        .replace(/^[ '-]+|[ '-]+$/g, '');
      if (w && d && d !== w && d.replace(/[^A-Z]/g, '') === w && !m[w]) m[w] = d;
    }
    return (CUS[k] = m);
  }
  J.disp = (w, g) => {
    try {
      g = g || cur();
      if (g && g.type === 'ws' && g.theme === 'custom') {
        const m = customMap(g);
        return (m && m[w]) || w;
      }
      if (
        g &&
        g.type === 'ws' &&
        g.theme &&
        WS_THEMES[g.theme] &&
        (' ' + WS_THEMES[g.theme].w + ' ').indexOf(' ' + w + ' ') < 0
      )
        return w;
    } catch (e) {
      report(e);
    }
    return DISP[w] || w;
  };
  const dispHtml = (h, g) =>
    h.replace(/data-w="([A-Z]+)"><span>([A-Z]+)<\/span>/g, (m, a, b) =>
      a === b ? `data-w="${a}"><span>${esc(J.disp(a, g))}</span>` : m,
    );
  const view0 = G.ws.view;
  G.ws.view = function (g) {
    const h = view0.apply(this, arguments);
    try {
      if (typeof h === 'string' && g && g.type === 'ws') return dispHtml(h, g);
    } catch (e) {
      report(e);
    }
    return h;
  };

  const msg0 = instead(wsMsg, function (html, cls, ms) {
    try {
      if (typeof html === 'string' && html.indexOf('<b>') >= 0)
        html = html.replace(/<b>([A-Z]+)<\/b>/g, (m, w) => '<b>' + esc(J.disp(w)) + '</b>');
    } catch (e) {
      report(e);
    }
    return msg0.call(this, html, cls, ms);
  });
  /* long names shrink, then wrap */
  function fitName(el, min) {
    try {
      if (!el || el.__jfit === el.textContent) return;
      const t = el.textContent || '';
      if (t.length < 9) {
        el.__jfit = t;
        return;
      }
      if (!el.clientWidth) {
        J.fitSkip = 1;
        return;
      }
      el.style.fontSize = '';
      el.style.whiteSpace = '';
      el.style.textOverflow = '';
      el.style.overflow = '';
      let fs = parseFloat(getComputedStyle(el).fontSize) || 12;
      while (el.scrollWidth > el.clientWidth + 1 && fs > min) {
        fs = Math.max(min, fs - 0.5);
        el.style.fontSize = fs + 'px';
      }
      if (el.scrollWidth > el.clientWidth + 1) {
        el.style.whiteSpace = 'normal';
        el.style.overflowWrap = 'anywhere';
        el.style.lineHeight = '1';
        el.style.textOverflow = 'clip';
        el.style.overflow = 'visible';
        el.style.textAlign = 'center';
        const sm = el.nextElementSibling;
        if (sm && sm.tagName === 'SMALL' && !sm.textContent.trim()) sm.style.minHeight = '0';
      }
      el.__jfit = t;
    } catch (e) {
      report(e);
    }
  }
  let fitN = 0;
  function fitNames() {
    const v = document.querySelector('#view>.wgw.ws');
    if (!v) return;
    J.fitSkip = 0;
    setTimeout(() => {
      if (J.fitSkip && fitN < 6) {
        fitN++;
        fitNames();
      } else if (!J.fitSkip) fitN = 0;
    }, 150);
    v.querySelectorAll('.wgav em').forEach(e => fitName(e, 11));
    v.querySelectorAll('.wsrd em').forEach(e => fitName(e, 11));
  }
  J.fitNames = fitNames;
  /* praise beat on my own find */
  const PR = L => (L >= 9 ? 'AMAZING!' : L >= 7 ? 'SUPER!' : L >= 5 ? 'GREAT!' : 'NICE!');
  function praise(g, p) {
    try {
      const b = document.getElementById('ws-board'),
        pap = b && b.querySelector('.ws-paper');
      if (!b || !pap) return;
      const n = g.n,
        L = p.w.length - 1;
      const cx = (p.c + (p.dc * L) / 2 + 0.5) / n;
      b.querySelectorAll('.wsj-pr').forEach(e => e.remove());
      if (document.getElementById('ws-mid')) {
        wsMsg(`<b>${esc(PR(p.w.length))}</b>`, 'wsprz ' + me, 1150);
        return;
      }
      const d = document.createElement('div');
      d.className = 'wsj-pr ' + me;
      d.setAttribute('aria-hidden', 'true');
      d.textContent = PR(p.w.length);
      const hw =
        (d.textContent.length * 11 + 30) / 2 + 12; /* no layout reads: percentages of the board, clamped by CSS */
      d.style.left = `clamp(${hw}px,${(2.4 + 95.2 * cx).toFixed(2)}%,calc(100% - ${hw}px))`;
      d.style.top = '-6px';
      b.appendChild(d);
      const rm = GN_RM;
      let a = null;
      try {
        a = d.animate(
          rm
            ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }]
            : [
                { opacity: 0, transform: 'translate(-50%,-50%) scale(.6)' },
                { opacity: 1, transform: 'translate(-50%,-50%) scale(1.08)', offset: 0.16, easing: 'ease-out' },
                { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.28 },
                { opacity: 1, transform: 'translate(-50%,-70%) scale(1)', offset: 0.75, easing: 'ease-in' },
                { opacity: 0, transform: 'translate(-50%,-95%) scale(.96)' },
              ],
          { duration: 760, easing: 'linear', fill: 'both' },
        );
      } catch (e) {
        report(e);
      }
      const off = () => {
        try {
          d.remove();
        } catch (e) {
          report(e);
        }
      };
      if (a) {
        a.onfinish = off;
        a.oncancel = off;
      }
      setTimeout(off, 900);
    } catch (e) {
      report(e);
    }
  }
  /*
   * the table the staged open slides in (board frame + word tray where they will be; measured on a
   * real screen, kept per screen size)
   */
  const GK = 'gn-wsj-geo';
  let GJ = {};
  try {
    GJ = JSON.parse(localStorage.getItem(GK) || '{}') || {};
  } catch (_) {
    GJ = {};
  }
  const vk = () => innerWidth + 'x' + innerHeight;
  let recT = 0;
  function geoRec() {
    if (recT) return;
    recT = setTimeout(() => {
      recT = 0;
      const run = () => {
        try {
          const S = window.GNSTG;
          if ((S && (S.run || S.pre || S.wait)) || drag) return;
          const w = document.querySelector('#view>.wgw.ws.wsc');
          if (!w) return;
          const st = w.dataset.st;
          if (!(st === 'ready' || st === 'play')) return;
          const b = w.querySelector('.ws-board'),
            u = w.querySelector('.wstray');
          if (!b || !u) return;
          const r = b.getBoundingClientRect(),
            q = u.getBoundingClientRect();
          if (r.width < 100 || q.height < 10) return;
          const k = vk(),
            v = { b: [r.left, r.top, r.width].map(Math.round), u: [q.left, q.top, q.width, q.height].map(Math.round) };
          const o = GJ[k];
          if (o && JSON.stringify(o) === JSON.stringify(v)) return;
          GJ[k] = v;
          localStorage.setItem(GK, JSON.stringify(GJ));
        } catch (e) {
          report(e);
        }
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 });
      else run();
    }, 1500);
  }
  try {
    if (G.ws.stage)
      G.ws.stage.scene = function () {
        const v = GJ && GJ[vk()];
        if (!v) return '';
        const [l, t, B] = v.b,
          [ul, ut, uw, uh] = v.u;
        /* plain solid shapes only (a copy of the real felt / wood gradients in the sliding cover cost extra frames at 4x CPU) */
        return `<div style="position:absolute;left:${l}px;top:${t}px;width:${B}px;height:${B}px;border-radius:18px;background:#A8723C"><div style="position:absolute;left:8px;top:8px;right:8px;bottom:8px;border-radius:11px;background:#FFF8E8"></div></div><div style="position:absolute;left:${ul}px;top:${ut}px;width:${uw}px;height:${uh}px;border-radius:16px;background:rgba(0,0,0,.2)"></div>`;
      };
  } catch (e) {
    report(e);
  }
  /* after every render */
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    const fresh = ((ui.g && ui.g.fresh) || []).slice();
    const r = after0.apply(this, arguments);
    try {
      if (g && g.status === 'active')
        for (const { p, f, prev } of fresh) {
          if (f === me && !prev) {
            const last = g.words.every(x => wsOwn(g)[x.w]);
            if (!last) praise(g, p);
          }
        }
    } catch (e) {
      report(e);
    }
    try {
      fitNames();
    } catch (e) {
      report(e);
    }
    try {
      rmChips();
    } catch (e) {
      report(e);
    }
    try {
      geoRec();
    } catch (e) {
      report(e);
    }
    return r;
  };
  /* Reduce Motion at GO, words straight in (never an empty pill) */
  function rmChips() {
    if (!GN_RM) return;
    const ul = document.getElementById('ws-chips');
    if (!ul) return;
    for (const li of ul.children) {
      if (li.classList.contains('wse-fd')) li.classList.remove('wse-fd');
    }
  }
  J.rmChips = rmChips;
})();
