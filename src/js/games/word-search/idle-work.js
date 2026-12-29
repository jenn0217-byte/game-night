/* Word Search: capsule colours read at idle, not inside the find */
(() => {
  const WordSearchJobs = (window.WordSearchJobs = window.WordSearchJobs || {});
  const toRgb = c => {
    const match = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c || '');
    return match ? `rgb(${Math.round(match[1] * 255)},${Math.round(match[2] * 255)},${Math.round(match[3] * 255)})` : c;
  };
  const cv = () => {
    try {
      return WordSearchLayout.colVars();
    } catch (_) {
      return null;
    }
  };
  WordSearchJobs.n = { hl: 0, miss: 0, warm: 0 };
  WordSearchJobs.hl = function (ln) {
    try {
      const C = ui.g && ui.g.jHl;
      if (!C || C.cv !== cv()) return null;
      const k = (ln.getAttribute('class') || '')
        .replace(/\bnew\b/g, '')
        .trim()
        .replace(/\s+/g, ' ');
      const v = C[k];
      if (v) WordSearchJobs.n.hl++;
      else WordSearchJobs.n.miss++;
      return v || null;
    } catch (_) {
      return null;
    }
  };
  function warm(G0) {
    try {
      if (ui.g !== G0 || G0.jHl || document.hidden || drag) return;
      const element = document.querySelector('#view>.wgw.ws.wsc');
      if (!element || element.dataset.st !== 'play') return;
      const svg = document.querySelector('#ws-board .ws-svg');
      if (!svg) return;
      const NS = 'http://www.w3.org/2000/svg',
        C = { cv: cv() },
        list = [];
      for (const seat of ['p1', 'p2']) {
        const element = document.createElementNS(NS, 'line');
        element.setAttribute('class', 'hl ' + seat);
        element.setAttribute('visibility', 'hidden');
        element.setAttribute('data-jw', '1');
        svg.appendChild(element);
        list.push([seat, element]);
      }
      for (const [p, l] of list) {
        const style = getComputedStyle(l);
        C['hl ' + p] = [toRgb(style.stroke), parseFloat(style.strokeWidth) || 0.84];
      }
      for (const [, element] of list) element.remove();
      G0.jHl = C;
      WordSearchJobs.n.warm++;
    } catch (error) {
      report(error);
    }
  }
  /* after every Word Search render: once the play screen is up, wait 0.7 s, then read just after a frame (style clean) */
  wordSearchOnDraw(game => {
    const G0 = ui.g;
    if (!G0.jHl && !G0.jHlT) {
      const element = document.querySelector('#view>.wgw.ws.wsc');
      if (element && element.dataset.st === 'play') {
        G0.jHlT = 1;
        setTimeout(() => {
          G0.jHlT = 0;
          requestAnimationFrame(() => setTimeout(() => warm(G0), 0));
        }, 700);
      }
    }
  });
})();

/* Word Search: the puzzle is made while the sheet sits, chip colours read at idle, sparkles after a frame */
(() => {
  const WordSearchTouch = (window.WordSearchTouch = window.WordSearchTouch || {});
  WordSearchTouch.n = { pre: 0, hit: 0, miss: 0, chip: 0, chipMiss: 0, chipWarm: 0 };
  const clock = () => performance.now();
  /* 1. the puzzle for the options on the sheet */
  const keyOf = () => {
    const o = ui.opt.ws || {};
    return JSON.stringify([
      o.theme || '',
      WORD_SEARCH_LEVELS[o.diff] ? o.diff : 'med',
      o.theme === 'custom' ? o.custom || '' : '',
      ui.wsLastTheme || '',
      me || '',
    ]);
  };
  function gen() {
    const options = ui.opt.ws;
    if (!options || !window.WordSearchStart || !WordSearchStart.clash) return null;
    const difficulty = WORD_SEARCH_LEVELS[WORD_SEARCH_LEVELS[options.diff] ? options.diff : 'med'];
    let list,
      n = difficulty.n,
      theme = options.theme,
      auto = false,
      puzzle = null,
      themeKey = null;
    if (options.theme === 'custom') {
      list = wsParseCustom(options.custom || '').ok;
      if (list.length < 3) return null;
      n = Math.min(15, Math.max(n, ...list.map(w => w.length)));
      for (; n <= 15; n++) {
        for (let t = 0; t < 3 && !(puzzle && puzzle.words.length === list.length); t++)
          puzzle = makeSearch(list, n, difficulty.d, difficulty.decoy);
        if (puzzle && puzzle.words.length === list.length) break;
      }
      if (!puzzle || puzzle.words.length < list.length) return null;
      n = Math.min(15, n);
    } else {
      const keys = Object.keys(WORD_SEARCH_THEMES).filter(
          k => k !== 'custom' && !(window.isThemeLocked && isThemeLocked(k)),
        ),
        last = ui.wsLastTheme;
      themeKey = options.theme;
      if (themeKey === 'auto' || !WORD_SEARCH_THEMES[themeKey] || (window.isThemeLocked && isThemeLocked(themeKey))) {
        const pool = keys.filter(k => k !== last);
        themeKey = pool[randomInt(pool.length)];
        auto = true;
      }
      theme = themeKey;
      for (let t = 0; t < 8; t++) {
        list = [];
        for (const w of shuffle(
          WORD_SEARCH_THEMES[themeKey].w.split(' ').filter(w => w.length >= 3 && w.length <= n),
        )) {
          if (list.length >= difficulty.k) break;
          if (!list.some(x => WordSearchStart.clash(x, w))) list.push(w);
        }
        const search = makeSearch(list, n, difficulty.d, difficulty.decoy);
        if (search && (!puzzle || search.words.length > puzzle.words.length)) puzzle = search;
        if (puzzle && puzzle.words.length === list.length) break;
      }
      if (!puzzle) return null;
    }
    return { theme, auto, n, letters: puzzle.letters, words: puzzle.words, th: themeKey };
  }
  let warmUpTimer = 0,
    openTimer = 0;
  const onSheet = () => {
    const stagedOpen = window.StagedOpen;
    return (
      route.screen === 'home' &&
      ui.modal === 'new-ws' &&
      !!me &&
      !(stagedOpen && (stagedOpen.warmOn || stagedOpen.run || stagedOpen.pre || stagedOpen.wait)) &&
      !document.hidden
    );
  };
  function pre() {
    warmUpTimer = 0;
    if (!onSheet()) return;
    const k = keyOf();
    if (WordSearchTouch.c && WordSearchTouch.c.key === k) return;
    if (drag || clock() - (WordSearchTouch.touchT || 0) < 200) {
      sched(200);
      return;
    }
    let game = null;
    try {
      game = gen();
    } catch (_) {
      game = null;
    }
    if (game && onSheet() && keyOf() === k) {
      game.key = k;
      WordSearchTouch.c = game;
      WordSearchTouch.n.pre++;
    }
  }
  function sched(ms) {
    clearTimeout(warmUpTimer);
    warmUpTimer = setTimeout(() => {
      warmUpTimer = 0;
      const run = () => pre();
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 700 });
      else requestAnimationFrame(() => setTimeout(run, 0));
    }, ms);
  }
  addEventListener(
    'pointerdown',
    () => {
      WordSearchTouch.touchT = clock();
    },
    true,
  );

  G.ws.modal = function () {
    const modal = document.getElementById('modal'),
      was = !!(modal && !modal.hidden && modal.querySelector('#ws-theme'));
    const h = G.ws.modalOptions(...arguments);
    if (!was) openTimer = clock();
    const stagedOpen = window.StagedOpen;
    if (!(stagedOpen && stagedOpen.warmOn)) sched(Math.max(300, 750 - (clock() - openTimer)));
    return h;
  };
  for (const ty of ['change', 'input'])
    document.addEventListener(
      ty,
      event => {
        if (event.target && event.target.closest && event.target.closest('#modal') && ui.modal === 'new-ws')
          sched(Math.max(300, 750 - (clock() - openTimer)));
      },
      true,
    );

  G.ws.start = async function () {
    const options = ui.opt.ws,
      cached = WordSearchTouch.c;
    WordSearchTouch.c = null;
    let ok = false;
    try {
      ok = !!(cached && options && cached.key === keyOf() && route.screen === 'home');
    } catch (_) {
      ok = false;
    }
    if (!ok) {
      WordSearchTouch.n.miss++;
      return G.ws.startRace(...arguments);
    }
    if (!WORD_SEARCH_LEVELS[options.diff]) options.diff = 'med';
    if (cached.th != null) ui.wsLastTheme = cached.th;
    WordSearchTouch.n.hit++;
    const timer = options.mode === 'race' ? (WORD_SEARCH_TIMERS[options.timer] || WORD_SEARCH_TIMERS.off).s : 0;
    await create(
      base('ws', {
        theme: cached.theme,
        auto: cached.auto,
        size: options.diff,
        diff: options.diff,
        mode: options.mode,
        timer,
        gate: options.mode === 'race' ? 1 : 0,
        startAt: null,
        endsAt: null,
        ready: {},
        hints: {},
        custom: options.theme === 'custom' ? options.custom : '',
        n: cached.n,
        letters: cached.letters,
        words: cached.words,
        found: {},
        ft: {},
        sf: { p1: {}, p2: {} },
        times: { p1: {}, p2: {} },
      }),
    );
  };
  /* 2. the chip's found colours, read at idle */
  const toRgb = c => {
    const match = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c || '');
    return match ? `rgb(${Math.round(match[1] * 255)},${Math.round(match[2] * 255)},${Math.round(match[3] * 255)})` : c;
  };
  const cv = () => {
    try {
      return WordSearchLayout.colVars();
    } catch (_) {
      return null;
    }
  };
  WordSearchTouch.chip = function (li) {
    try {
      const C = ui.g && ui.g.kChip;
      if (!C || C.cv !== cv()) return null;
      const v = C[(li.getAttribute('class') || '').trim()];
      if (v) WordSearchTouch.n.chip++;
      else WordSearchTouch.n.chipMiss++;
      return v || null;
    } catch (_) {
      return null;
    }
  };
  function warm(G0) {
    try {
      if (ui.g !== G0 || G0.kChip || document.hidden || drag) return;
      const element = document.querySelector('#view>.wgw.ws.wsc');
      if (!element || element.dataset.st !== 'play') return;
      const box = document.getElementById('ws-chips');
      if (!box) return;
      const C = { cv: cv() },
        list = [];
      for (const seat of ['p1', 'p2']) {
        const element = document.createElement('li');
        element.className = seat;
        element.style.display = 'none';
        element.setAttribute('aria-hidden', 'true');
        element.textContent = 'W';
        box.appendChild(element);
        list.push([seat, element]);
      }
      for (const [p, l] of list) {
        const style = getComputedStyle(l);
        C[p] = [toRgb(style.backgroundColor), toRgb(style.color)];
      }
      for (const [, element] of list) element.remove();
      G0.kChip = C;
      WordSearchTouch.n.chipWarm++;
    } catch (error) {
      report(error);
    }
  }
  wordSearchOnDraw(game => {
    const G0 = ui.g;
    if (!G0.kChip && !G0.kChipT) {
      const element = document.querySelector('#view>.wgw.ws.wsc');
      if (element && element.dataset.st === 'play') {
        G0.kChipT = 1;
        setTimeout(() => {
          G0.kChipT = 0;
          requestAnimationFrame(() => setTimeout(() => warm(G0), 0));
        }, 760);
      }
    }
  });
})();

(() => {
  const timings = (window.WordSearchTimings = window.WordSearchTimings || {});

  timings.once = k => {
    if (Saved.get(k)) return false;
    Saved.set(k, '1');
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
  timings.ramp = (a, b, prop) => {
    let A = parse(a);
    const B = parse(b);
    if (A && B && a === 'rgb(255,224,112)' && prop === 'stroke') A = mix(B, [255, 255, 255], 0.6);
    if (!A || !B) return null;
    const frames = [];
    for (let i = 0; i <= 5; i++) {
      const k = { offset: i / 5 };
      k[prop] = css(mix(A, B, i / 5));
      frames.push(k);
    }
    return frames;
  };
  /* the found chip: background in sRGB steps; the text switches dark -> light where both read the same */
  timings.chipKF = (bg0, fg0, bg1, fg1) => {
    const A = parse(bg0),
      B = parse(bg1),
      F0 = parse(fg0),
      F1 = parse(fg1);
    if (!A || !B || !F0 || !F1) return null;
    let best = 0.5,
      nearest = 1e9;
    for (let i = 1; i < 20; i++) {
      const t = i / 20,
        bg = mix(A, B, t),
        d = Math.abs(con(F0, bg) - con(F1, bg));
      if (d < nearest) {
        nearest = d;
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
  timings.DISP = DISP;
  const customWords = {};
  function customMap(game) {
    const custom = game && game.custom;
    if (!custom) return null;
    if (customWords[custom]) return customWords[custom];
    const m = {};
    for (const raw of String(custom)
      .split(/[\n,;]+/)
      .map(s => s.trim())
      .filter(Boolean)) {
      let text = raw;
      attempt(() => (text = raw.normalize('NFD').replace(/[̀-ͯ]/g, '')));
      const w = text.toUpperCase().replace(/[^A-Z]/g, '');
      const d = text
        .toUpperCase()
        .replace(/[^A-Z' -]/g, '')
        .replace(/\s+/g, ' ')
        .replace(/^[ '-]+|[ '-]+$/g, '');
      if (w && d && d !== w && d.replace(/[^A-Z]/g, '') === w && !m[w]) m[w] = d;
    }
    return (customWords[custom] = m);
  }
  timings.disp = (w, game) => {
    try {
      game = game || cur();
      if (game && game.type === 'ws' && game.theme === 'custom') {
        const m = customMap(game);
        return (m && m[w]) || w;
      }
      if (
        game &&
        game.type === 'ws' &&
        game.theme &&
        WORD_SEARCH_THEMES[game.theme] &&
        (' ' + WORD_SEARCH_THEMES[game.theme].w + ' ').indexOf(' ' + w + ' ') < 0
      )
        return w;
    } catch (error) {
      report(error);
    }
    return DISP[w] || w;
  };
  const shownWordHtml = (html, game) =>
    html.replace(/data-w="([A-Z]+)"><span>([A-Z]+)<\/span>/g, (m, a, b) =>
      a === b ? `data-w="${a}"><span>${esc(timings.disp(a, game))}</span>` : m,
    );
  wordSearchOnHtml((html, game) => (game.type === 'ws' ? shownWordHtml(html, game) : html));

  const plainMessage = instead(showWordSearchMessage, function (html, cls, ms) {
    attempt(() => {
      if (typeof html === 'string' && html.indexOf('<b>') >= 0)
        html = html.replace(/<b>([A-Z]+)<\/b>/g, (m, w) => '<b>' + esc(timings.disp(w)) + '</b>');
    });
    return plainMessage.call(this, html, cls, ms);
  });
  /* long names shrink, then wrap */
  function fitName(element, min) {
    try {
      if (!element || element.fittedText === element.textContent) return;
      const textContent = element.textContent || '';
      if (textContent.length < 9) {
        element.fittedText = textContent;
        return;
      }
      if (!element.clientWidth) {
        timings.fitSkip = 1;
        return;
      }
      element.style.fontSize = '';
      element.style.whiteSpace = '';
      element.style.textOverflow = '';
      element.style.overflow = '';
      let fs = parseFloat(getComputedStyle(element).fontSize) || 12;
      while (element.scrollWidth > element.clientWidth + 1 && fs > min) {
        fs = Math.max(min, fs - 0.5);
        element.style.fontSize = fs + 'px';
      }
      if (element.scrollWidth > element.clientWidth + 1) {
        element.style.whiteSpace = 'normal';
        element.style.overflowWrap = 'anywhere';
        element.style.lineHeight = '1';
        element.style.textOverflow = 'clip';
        element.style.overflow = 'visible';
        element.style.textAlign = 'center';
        const sibling = element.nextElementSibling;
        if (sibling && sibling.tagName === 'SMALL' && !sibling.textContent.trim()) sibling.style.minHeight = '0';
      }
      element.fittedText = textContent;
    } catch (error) {
      report(error);
    }
  }
  let fitNamesTimer = 0;
  function fitNames() {
    const element = document.querySelector('#view>.wgw.ws');
    if (!element) return;
    timings.fitSkip = 0;
    setTimeout(() => {
      if (timings.fitSkip && fitNamesTimer < 6) {
        fitNamesTimer++;
        fitNames();
      } else if (!timings.fitSkip) fitNamesTimer = 0;
    }, 150);
    element.querySelectorAll('.wgav em').forEach(e => fitName(e, 11));
    element.querySelectorAll('.wsrd em').forEach(e => fitName(e, 11));
  }
  timings.fitNames = fitNames;
  /* praise beat on my own find */
  const PR = L => (L >= 9 ? 'AMAZING!' : L >= 7 ? 'SUPER!' : L >= 5 ? 'GREAT!' : 'NICE!');
  function praise(game, p) {
    try {
      const element = document.getElementById('ws-board'),
        pap = element && element.querySelector('.ws-paper');
      if (!element || !pap) return;
      const n = game.n,
        L = p.w.length - 1;
      const cx = (p.c + (p.dc * L) / 2 + 0.5) / n;
      element.querySelectorAll('.wsj-pr').forEach(element => element.remove());
      if (document.getElementById('ws-mid')) {
        showWordSearchMessage(`<b>${esc(PR(p.w.length))}</b>`, 'wsprz ' + me, 1150);
        return;
      }
      const box = document.createElement('div');
      box.className = 'wsj-pr ' + me;
      box.setAttribute('aria-hidden', 'true');
      box.textContent = PR(p.w.length);
      const hw = (box.textContent.length * 11 + 30) / 2 + 12; // no layout reads: percentages of the board, clamped by CSS
      box.style.left = `clamp(${hw}px,${(2.4 + 95.2 * cx).toFixed(2)}%,calc(100% - ${hw}px))`;
      box.style.top = '-6px';
      element.appendChild(box);
      const reducedMotion = LESS_MOTION;
      let a = null;
      attempt(
        () =>
          (a = box.animate(
            reducedMotion
              ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }]
              : [
                  { opacity: 0, transform: 'translate(-50%,-50%) scale(.6)' },
                  { opacity: 1, transform: 'translate(-50%,-50%) scale(1.08)', offset: 0.16, easing: 'ease-out' },
                  { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.28 },
                  { opacity: 1, transform: 'translate(-50%,-70%) scale(1)', offset: 0.75, easing: 'ease-in' },
                  { opacity: 0, transform: 'translate(-50%,-95%) scale(.96)' },
                ],
            { duration: 760, easing: 'linear', fill: 'both' },
          )),
      );
      const off = () => {
        attempt(() => box.remove());
      };
      if (a) {
        a.onfinish = off;
        a.oncancel = off;
      }
      setTimeout(off, 900);
    } catch (error) {
      report(error);
    }
  }
  /*
   * the table the staged open slides in (board frame + word tray where they will be; measured on a
   * real screen, kept per screen size)
   */
  const GEOMETRY_KEY = 'gn-wsj-geo';
  let saved = Saved.json(GEOMETRY_KEY, {});
  const vk = () => innerWidth + 'x' + innerHeight;
  let recordTimer = 0;
  function geoRec() {
    if (recordTimer) return;
    recordTimer = setTimeout(() => {
      recordTimer = 0;
      const run = () => {
        try {
          const stagedOpen = window.StagedOpen;
          if ((stagedOpen && (stagedOpen.run || stagedOpen.pre || stagedOpen.wait)) || drag) return;
          const element = document.querySelector('#view>.wgw.ws.wsc');
          if (!element) return;
          const state = element.dataset.st;
          if (!(state === 'ready' || state === 'play')) return;
          const box = element.querySelector('.ws-board'),
            u = element.querySelector('.wstray');
          if (!box || !u) return;
          const rect = box.getBoundingClientRect(),
            bounds = u.getBoundingClientRect();
          if (rect.width < 100 || bounds.height < 10) return;
          const k = vk(),
            v = {
              b: [rect.left, rect.top, rect.width].map(Math.round),
              u: [bounds.left, bounds.top, bounds.width, bounds.height].map(Math.round),
            };
          const o = saved[k];
          if (o && JSON.stringify(o) === JSON.stringify(v)) return;
          saved[k] = v;
          Saved.set(GEOMETRY_KEY, JSON.stringify(saved));
        } catch (error) {
          report(error);
        }
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 });
      else run();
    }, 1500);
  }
  attempt(() => {
    if (G.ws.stage)
      G.ws.stage.scene = function () {
        const v = saved && saved[vk()];
        if (!v) return '';
        const [l, t, B] = v.b,
          [ul, ut, uw, uh] = v.u;
        /* plain solid shapes only (a copy of the real felt / wood gradients in the sliding cover cost extra frames) */
        return `<div style="position:absolute;left:${l}px;top:${t}px;width:${B}px;height:${B}px;border-radius:18px;background:#A8723C"><div style="position:absolute;left:8px;top:8px;right:8px;bottom:8px;border-radius:11px;background:#FFF8E8"></div></div><div style="position:absolute;left:${ul}px;top:${ut}px;width:${uw}px;height:${uh}px;border-radius:16px;background:rgba(0,0,0,.2)"></div>`;
      };
  });
  /* after every render */
  wordSearchOnDraw((game, fresh) => {
    if (game && game.status === 'active')
      for (const { p, f, prev } of fresh) {
        if (f === me && !prev) {
          const last = game.words.every(word => wordSearchOwn(game)[word.w]);
          if (!last) praise(game, p);
        }
      }
  });
  wordSearchOnDraw(() => {
    fitNames();
  });
  wordSearchOnDraw(() => {
    removeChips();
  });
  wordSearchOnDraw(() => {
    geoRec();
  });
  /* Reduce Motion at GO, words straight in (never an empty pill) */
  function removeChips() {
    if (!LESS_MOTION) return;
    const element = document.getElementById('ws-chips');
    if (!element) return;
    for (const child of element.children) {
      if (child.classList.contains('wse-fd')) child.classList.remove('wse-fd');
    }
  }
  timings.rmChips = removeChips;
})();
