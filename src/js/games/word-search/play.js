/* Word Search: the game */
const WORD_SEARCH_THEMES = {};
WORD_SEARCH_GROUPS.forEach(([, t]) =>
  Object.entries(t).forEach(([k, [label, w]]) => {
    WORD_SEARCH_THEMES[k] = { label, w };
  }),
);
WORD_SEARCH_THEMES.custom = { label: 'Write your own', w: '' };
/* difficulty sets the grid, the number of words, the directions and how sneaky the filler letters are */
const WORD_SEARCH_LEVELS = {
  easy: { d: 2, n: 8, k: 6, label: 'Easy', note: '8×8 grid, 6 words, across and down only.' },
  med: { d: 4, n: 10, k: 8, label: 'Medium', note: '10×10 grid, 8 words, adds diagonals.' },
  hard: {
    d: 4,
    n: 11,
    k: 10,
    label: 'Hard',
    note: '11×11 grid, 10 words, across, down and diagonal. Always read forwards.',
  },
  expert: {
    d: 4,
    n: 12,
    k: 12,
    decoy: 1,
    label: 'Expert',
    note: '12×12 grid, 12 words, always forwards, with fake starts hidden in the letters.',
  },
};
const WORD_SEARCH_TIMERS = {
  3: {
    label: '3 minutes',
    s: 180,
    note: 'You both tap Ready, then a 3-2-1 countdown starts the clock on both phones. Most words when time runs out wins.',
  },
  off: { label: 'No limit', s: 0, note: 'Play until every word is found.' },
};
/* race ownership: each claim carries a timestamp, the earliest claim owns the word (both claims survive the merge) */
let wsF; // see games/word-search/rules.js
const raceLength = game => game.timer * 1000;
const wordSearchCountdown = game => {
  const a = wsGoAt(game);
  return !!a && now() < a;
};
const COUNTDOWN_MS = 3250;
/* capsule colours (the CSS classes carry the same values; the JS map feeds the settle animations) */
const WORD_SEARCH_COLOR = { p1: '#FFB9D6', p2: '#BCD2FF', drag: '#FFE070', near: '#FFD2A0', me: '#FFE070' };
const WORD_SEARCH_CHIP = {
  get p1() {
    return PLAYER_COLORS.p1;
  },
  get p2() {
    return PLAYER_COLORS.p2;
  },
  off: '#FFF4DC',
  offInk: '#4A2C12',
};
const DIRS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
  [0, -1],
  [-1, 0],
  [-1, -1],
  [1, -1],
];
let makeSearch; // see games/word-search/rules.js
function linePath(start, b, n) {
  const r1 = Math.floor(start / n),
    c1 = start % n,
    r2 = Math.floor(b / n),
    c2 = b % n,
    dr = r2 - r1,
    dc = c2 - c1;
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
  const len = Math.max(Math.abs(dr), Math.abs(dc)) + 1,
    sr = Math.sign(dr),
    sc = Math.sign(dc);
  return Array.from({ length: len }, (_, i) => (r1 + sr * i) * n + c1 + sc * i);
}
const wordSearchFound = game => (game.mode === 'speed' ? (game.sf && game.sf[me]) || {} : wsF(game));
function wordSearchCounts(game) {
  const c = { p1: 0, p2: 0 };
  Object.values(wsF(game)).forEach(p => {
    if (c[p] != null) c[p]++;
  });
  return c;
}
const wordSearchTimed = game => game.mode !== 'speed' && game.timer > 0;
const wordSearchLeft = game =>
  game.endsAt
    ? game.timer > 0
      ? Math.min(game.timer * 1000, Math.max(0, game.endsAt - now()))
      : Math.max(0, game.endsAt - now())
    : game.timer * 1000;
const wordSearchOver = game => wordSearchTimed(game) && game.endsAt && now() >= game.endsAt;
function wordSearchWinner(c) {
  return c.p1 === c.p2 ? 'tie' : c.p1 > c.p2 ? 'p1' : 'p2';
}
/* my finds show the moment I lift my finger, before the store confirms them (pend[w] = time claimed) */
function pendingWords(game) {
  const pending = ui.g.pend;
  if (!pending) return {};
  const f = wordSearchFound(game),
    mine = game.mode === 'speed' ? w => !!f[w] : w => f[w] === me;
  for (const w in pending) {
    if (mine(w) || now() - pending[w] > 20000) delete pending[w];
  }
  return pending;
}
/* owner map as shown on screen: shared data first, then my pending claims */
function wordSearchOwn(game) {
  const o = {};
  if (game.mode === 'speed') {
    for (const w in wordSearchFound(game)) o[w] = me;
  } else Object.assign(o, wsF(game));
  const p = pendingWords(game);
  for (const w in p) if (!o[w]) o[w] = me;
  return o;
}
function wordSearchCountsView(game) {
  const c = { p1: 0, p2: 0 };
  Object.values(wordSearchOwn(game)).forEach(p => {
    if (c[p] != null) c[p]++;
  });
  return c;
}
/* fit by measurement: the scene gets the real height under the header, the board the largest square that is left */
function fitWordSearch(...args) {
  return throughSteps(fitWordSearch, plainWordSearchFit, args);
}
let plainWordSearchFit = () => {}; // games/word-search/layout.js measures the page
let finishWordSearch; // see games/word-search/rules.js
/* end check on every render/snapshot, not only after my own find: both phones may finish at once with stale copies.
   The result is computed only from merged shared data, so writing it twice is harmless (idempotent). */
let wordSearchEndPatch; // see games/word-search/rules.js
let wordSearchCheckEnd; // see games/word-search/rules.js
/* the status capsule carries every short message (no toasts over the grid) */
function showWordSearchMessage(...args) {
  return throughSteps(showWordSearchMessage, plainWordSearchMessage, args);
}
function plainWordSearchMessage(html, cls, ms) {
  const element = document.getElementById('ws-mid');
  if (!element) return;
  const until = now() + ms;
  ui.g.oppMsg = { html, cls, until, t0: now() };
  element.className = 'wsmid ' + (cls || '');
  element.style.animationDelay = '';
  element.innerHTML = html;
  clearTimeout(ui.g.oppT);
  ui.g.oppT = setTimeout(() => {
    const element = document.getElementById('ws-mid');
    if (element && !(ui.g.oppMsg && ui.g.oppMsg.until > now())) {
      element.className = 'wsmid';
      element.textContent = element.dataset.base;
    }
  }, ms + 30);
}
const showOpponentWordMessage = (f, w) =>
  showWordSearchMessage(`${nameHtml(f)} found <b>${esc(w)}</b>`, 'opp ' + f, 2600);
/* the drag capsule: fades on a miss, turns orange on a near miss, becomes the found capsule through a render */
function wordSearchDragLine() {
  return document.getElementById('ws-drag');
}
function wordSearchFadeDrag(near) {
  const element = wordSearchDragLine();
  if (!element || element.getAttribute('visibility') === 'hidden') return;
  const done = () => {
    if (element.isConnected) element.setAttribute('visibility', 'hidden');
  };
  if (!element.animate) {
    done();
    return;
  }
  const a = near
    ? element.animate(
        [
          { stroke: WORD_SEARCH_COLOR.drag, opacity: 1 },
          { stroke: WORD_SEARCH_COLOR.near, opacity: 1, offset: 0.25 },
          { stroke: WORD_SEARCH_COLOR.near, opacity: 1, offset: 0.6 },
          { stroke: WORD_SEARCH_COLOR.near, opacity: 0 },
        ],
        { duration: 800, easing: 'ease-out' },
      )
    : element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-out' });
  a.onfinish = done;
  a.oncancel = done;
}
function wordSearchDot(...args) {
  return throughSteps(wordSearchDot, plainWordSearchDot, args);
}
function plainWordSearchDot(i, n) {
  const element = document.getElementById('ws-dot');
  if (!element) return;
  if (i == null) {
    element.setAttribute('visibility', 'hidden');
    return;
  }
  element.setAttribute('cx', (i % n) + 0.5);
  element.setAttribute('cy', Math.floor(i / n) + 0.5);
  element.setAttribute('visibility', 'visible');
}
async function wordSearchTry(game, s, e, { silent } = {}) {
  if (wordSearchOver(game)) {
    wordSearchFadeDrag();
    showWordSearchMessage('TIME’S UP', 'wsn', 1500);
    return;
  }
  const n = game.n,
    r1 = Math.floor(s / n),
    c1 = s % n,
    r2 = Math.floor(e / n),
    c2 = e % n;
  const hit = game.words.find(word => {
    const er = word.r + word.dr * (word.w.length - 1),
      ec = word.c + word.dc * (word.w.length - 1);
    return (
      (word.r === r1 && word.c === c1 && er === r2 && ec === c2) ||
      (word.r === r2 && word.c === c2 && er === r1 && ec === c1)
    );
  });
  const own = wordSearchOwn(game);
  if (hit && own[hit.w]) {
    wordSearchFadeDrag();
    showWordSearchMessage('FOUND', 'wsn ' + own[hit.w], 1200);
    return;
  }
  if (!hit) {
    wordSearchNear(game, s, e, own);
    return;
  }
  navigator.vibrate(20);
  Saved.set('gn2-ws-guide', '1');
  (ui.g.pend || (ui.g.pend = {}))[hit.w] = now();
  if (game.mode !== 'speed') (ui.g.claims || (ui.g.claims = {}))[hit.w] = now();
  const total = game.words.length,
    have = Object.keys(own).length + 1;
  let patch;
  if (game.mode === 'speed') {
    patch = { sf: { [me]: { [hit.w]: 1 } } };
    if (have >= total) {
      const end = now();
      patch.times = { [me]: { end } };
      const time = (game.times || {})[other(me)] || {};
      if (time.end) {
      }
    }
  } else {
    const found = { ...wsF(game), [hit.w]: me };
    patch = { found: { [hit.w]: me }, ft: { [hit.w]: { [me]: now() } } };
    if (Object.keys(found).length === total) {
      const c = { p1: 0, p2: 0 };
      Object.values(found).forEach(p => c[p]++);
    }
  }
  /* The capsule settles into my colour and the chip ticks within the same frame as the finger lifting. */
  const rc = ui.g.rc || 0;
  const done = upd(game, patch, { silent });
  if ((ui.g.rc || 0) === rc) render();
  await done;
}
/* a drag that starts on a word's first/last letter and runs along it, but stops short or overshoots */
function wordSearchNear(game, s, e, own) {
  const n = game.n,
    path = linePath(s, e, n) || [e];
  const ids = word =>
    Array.from({ length: word.w.length }, (_, i) => (word.r + word.dr * i) * n + word.c + word.dc * i);
  let msg = null;
  for (const word of game.words) {
    if (own[word.w]) continue;
    let w = ids(word);
    if (w[0] !== s) w = w.slice().reverse();
    if (w[0] !== s) continue;
    const d = w.length > 1 ? w[1] - w[0] : 0;
    if (path.length < 2 || path[1] - path[0] !== d) continue;
    if (path.length < w.length) {
      msg = 'Too short';
      break;
    }
    if (path.length > w.length) {
      msg = 'Too long';
      break;
    }
  }
  wordSearchFadeDrag(!!msg);
  if (msg) showWordSearchMessage(msg, 'wsn', 1200);
}
/* tie-grab: a snapshot says the other player claimed a word I grabbed (my claim may already have landed locally) */
function wordSearchLost(game) {
  const claims = ui.g.claims;
  if (!claims || game.mode === 'speed') return;
  const f = wsF(game),
    pending = ui.g.pend || {};
  for (const w in claims) {
    const o = f[w];
    if (o && o !== me) {
      delete claims[w];
      delete pending[w];
      showWordSearchMessage(`${nameHtml(o)} got <b>${esc(w)}</b> first!`, 'opp lost ' + o, 2800);
      navigator.vibrate([20, 40, 20]);
    } else if (now() - claims[w] > 12000) delete claims[w];
  }
}
function wordSearchClockRing(game) {
  const T = game.timer * 1000,
    left = wordSearchLeft(game),
    C = 2 * Math.PI * 16,
    s = Math.ceil(left / 1000);
  return `<span class="wsring${left <= 30000 ? ' low' : ''}" id="ws-ring" data-end="${game.endsAt || ''}" data-total="${T}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="trk"/><circle cx="20" cy="20" r="16" class="arc" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - left / T)).toFixed(2)}"/></svg><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></span>`;
}
/* A Word Search on the screen is the work of several files. Each adds its own part here, and they run in the order the
   files load: wordSearchOnHtml parts change the screen's HTML before it is shown, wordSearchOnDraw parts run once it is there.
   finds = the words found since the last draw: { p: where, f: finder, prev: owner before }. */
const wordSearchHtmlParts = [],
  wordSearchDrawParts = [];
const wordSearchOnHtml = part => wordSearchHtmlParts.push(part);
const wordSearchOnDraw = (part, { whileOpening = false } = {}) => wordSearchDrawParts.push({ part, whileOpening });
/* a new game opens a piece per frame (app/staged-open.js); most parts wait until all of it is there */
function wordSearchIsOpening() {
  const run = window.StagedOpen && StagedOpen.run;
  if (!run || !run.inGo || run.k !== 'ws') return false;
  run.aft = 1; // draw again at the end
  return true;
}
function wordSearchFinishHtml(game, html) {
  for (const part of wordSearchHtmlParts) {
    attempt(() => (html = part(html, game)));
  }
  return html;
}
function wordSearchFinishDraw(game, finds, opening) {
  for (const { part, whileOpening } of wordSearchDrawParts) {
    if (opening && !whileOpening) continue;
    attempt(() => part(game, finds));
  }
}

G.ws = {
  title: 'Word Search',
  blurb: 'Race for hidden words. 50 themes or your own, four levels.',
  live: game => game.status === 'active' && game.mode !== 'speed',
  myMove: game =>
    game.status === 'active' && (game.mode === 'speed' ? !(game.times && game.times[me] && game.times[me].end) : true),

  after(game) {
    const finds = (ui.g.fresh || []).slice(),
      opening = wordSearchIsOpening();
    if (!opening) this.drawn(game);
    wordSearchFinishDraw(game, finds, opening);
  },
  drawn(game) {
    WordSearchStart.startTogether(game);
    ui.g.rc = (ui.g.rc || 0) + 1;
    wordSearchCheckEnd(game);
    fitWordSearch();
    wordSearchLost(game);
    showRematchToast(game);
    /* both tapped Ready at the same moment: either phone writes the same start time */
    const ready = game.ready || {};
    if (
      game.status === 'active' &&
      wordSearchTimed(game) &&
      !game.endsAt &&
      ready.p1 &&
      ready.p2 &&
      ui.g.wsGo !== game.id
    ) {
      ui.g.wsGo = game.id;
      upd(game, { endsAt: Math.max(ready.p1, ready.p2) + COUNTDOWN_MS + raceLength(game) });
    }
    /* one calm animation per found word: the capsule settles (mine: yellow to my colour, theirs: a fade) and the chip ticks.
       A render that lands mid-animation (the store confirming my own find) re-creates the elements, so the animation is
       re-attached and resumed from its elapsed time instead of restarting or dying. */
    const fresh = ui.g.fresh || [];
    ui.g.fresh = [];
    const anim = ui.g.anim || (ui.g.anim = {}),
      t = now();
    fresh.forEach(({ p, f, prev }) => {
      anim[p.w] = { t0: t, f, prev: prev || null, mine: f === me && !prev };
    });
    for (const w in anim) {
      const found = anim[w],
        el = t - found.t0,
        dur = found.mine ? 350 : 300;
      if (!found.msg) {
        found.msg = 1;
        if (found.f !== me && !found.prev && game.mode !== 'speed') showOpponentWordMessage(found.f, w);
      }
      if (el >= dur) {
        delete anim[w];
        continue;
      }
      const line = document.querySelector(`#ws-board .hl[data-w="${w}"]`),
        chip = document.querySelector(`#ws-chips li[data-w="${w}"]`);
      if (line && line.animate) {
        const an = found.prev
          ? line.animate(
              [
                { stroke: WORD_SEARCH_COLOR[found.prev] || WORD_SEARCH_COLOR[found.f] },
                { stroke: WORD_SEARCH_COLOR[found.f] },
              ],
              {
                duration: dur,
                easing: 'ease-out',
              },
            )
          : found.mine
            ? line.animate([{ stroke: WORD_SEARCH_COLOR.drag }, { stroke: WORD_SEARCH_COLOR[found.f] }], {
                duration: dur,
                easing: 'ease-out',
              })
            : line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease-out' });
        an.currentTime = el;
      }
      if (chip && chip.animate) {
        const an = chip.animate(
          [
            {
              backgroundColor: found.prev ? WORD_SEARCH_CHIP[found.prev] : WORD_SEARCH_CHIP.off,
              color: found.prev ? '#fff' : WORD_SEARCH_CHIP.offInk,
            },
            { backgroundColor: WORD_SEARCH_CHIP[found.f], color: '#fff' },
          ],
          { duration: dur, easing: 'ease-out' },
        );
        an.currentTime = el;
      }
    }
  },
  async act(action, element, game) {
    if (action === 'ws-start') return this.start();
    if (action === 'ws-play') {
      const options = ui.opt.ws;
      options.mode = element.dataset.v;
      return this.start();
    }
    if (action === 'ws-more') {
      ui.wsMore = !ui.wsMore;
      renderModal();
      return;
    }
    if (action === 'ws-again' && game) {
      ui.opt.ws = {
        init: 1,
        theme: game.auto ? 'auto' : game.theme,
        diff: WORD_SEARCH_LEVELS[game.diff] ? game.diff : 'med',
        mode: game.mode || 'race',
        timer: game.timer ? '3' : 'off',
        custom: game.custom || '',
      };
      return startRematch(game, () => this.start());
    }
    if (action === 'ws-go' && game) return upd(game, { times: { [me]: { start: now() } } });
    if (action === 'ws-ready' && game) {
      if (game.endsAt) return;
      const ready = game.ready || {},
        opponent = other(me),
        tm = now();
      const patch = { ready: { [me]: tm } };
      if (ready[opponent]) patch.endsAt = Math.max(ready[opponent], tm) + COUNTDOWN_MS + raceLength(game);
      return upd(game, patch);
    }
    if (action === 'ws-clock' && game) {
      if (game.endsAt) return;
      return upd(game, { endsAt: now() + COUNTDOWN_MS + raceLength(game), ready: { [me]: now() } });
    }
    if (action === 'ws-hint' && game) {
      const own = wordSearchOwn(game);
      const left = game.words.filter(word => !own[word.w]);
      if (!left.length) return;
      const p = wsHintPick(game, left);
      if (!p) return;
      const element = document.getElementById('ws-hint');
      if (element) {
        element.setAttribute('cx', p.c + 0.5);
        element.setAttribute('cy', p.r + 0.5);
        element.setAttribute('visibility', 'visible');
        const hide = () => {
          if (element.isConnected) element.setAttribute('visibility', 'hidden');
        };
        if (element.animate) {
          const an = element.animate(
            [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }],
            { duration: 2000, easing: 'ease-out' },
          );
          an.onfinish = hide;
          an.oncancel = hide;
        } else setTimeout(hide, 1800);
      }
      if (window.WordSearchTimings && WordSearchTimings.once('gn-ws-hinttip1'))
        showWordSearchMessage('Starts at the green ring', '', 2000);
    }
  },
};
