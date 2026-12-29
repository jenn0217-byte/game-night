/* Word Search: the game */
const WS_THEMES = {};
WS_GROUPS.forEach(([, t]) =>
  Object.entries(t).forEach(([k, [label, w]]) => {
    WS_THEMES[k] = { label, w };
  }),
);
WS_THEMES.custom = { label: 'Write your own', w: '' };
/* difficulty sets the grid, the number of words, the directions and how sneaky the filler letters are */
const WS_DIFF = {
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
const WS_TIMERS = {
  3: {
    label: '3 minutes',
    s: 180,
    note: 'You both tap Ready, then a 3-2-1 countdown starts the clock on both phones. Most words when time runs out wins.',
  },
  off: { label: 'No limit', s: 0, note: 'Play until every word is found.' },
};
/* race ownership: each claim carries a timestamp, the earliest claim owns the word (both claims survive the merge) */
let wsF; // see games/word-search/rules.js
const wsT = g => g.timer * 1000;
const wsCountdown = g => {
  const a = wsGoAt(g);
  return !!a && now() < a;
};
const WS_CD = 3250;
/* capsule colours (the CSS classes carry the same values; the JS map feeds the settle animations) */
const WS_COL = { p1: '#FFB9D6', p2: '#BCD2FF', drag: '#FFE070', near: '#FFD2A0', me: '#FFE070' };
const WS_CHIP = {
  get p1() {
    return PCOL.p1;
  },
  get p2() {
    return PCOL.p2;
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
function linePath(a, b, n) {
  const r1 = Math.floor(a / n),
    c1 = a % n,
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
const wsFound = g => (g.mode === 'speed' ? (g.sf && g.sf[me]) || {} : wsF(g));
function wsCounts(g) {
  const c = { p1: 0, p2: 0 };
  Object.values(wsF(g)).forEach(p => {
    if (c[p] != null) c[p]++;
  });
  return c;
}
const wsTimed = g => g.mode !== 'speed' && g.timer > 0;
const wsLeft = g =>
  g.endsAt
    ? g.timer > 0
      ? Math.min(g.timer * 1000, Math.max(0, g.endsAt - now()))
      : Math.max(0, g.endsAt - now())
    : g.timer * 1000;
const wsOver = g => wsTimed(g) && g.endsAt && now() >= g.endsAt;
function wsWinner(c) {
  return c.p1 === c.p2 ? 'tie' : c.p1 > c.p2 ? 'p1' : 'p2';
}
/* my finds show the moment I lift my finger, before the store confirms them (pend[w] = time claimed) */
function wsPend(g) {
  const p = ui.g.pend;
  if (!p) return {};
  const f = wsFound(g),
    mine = g.mode === 'speed' ? w => !!f[w] : w => f[w] === me;
  for (const w in p) {
    if (mine(w) || now() - p[w] > 20000) delete p[w];
  }
  return p;
}
/* owner map as shown on screen: shared data first, then my pending claims */
function wsOwn(g) {
  const o = {};
  if (g.mode === 'speed') {
    for (const w in wsFound(g)) o[w] = me;
  } else Object.assign(o, wsF(g));
  const p = wsPend(g);
  for (const w in p) if (!o[w]) o[w] = me;
  return o;
}
function wsCountsView(g) {
  const c = { p1: 0, p2: 0 };
  Object.values(wsOwn(g)).forEach(p => {
    if (c[p] != null) c[p]++;
  });
  return c;
}
/* fit by measurement: the scene gets the real height under the header, the board the largest square that is left */
function wsFit(...args) {
  return throughSteps(wsFit, plainWsFit, args);
}
let plainWsFit = () => {}; // games/word-search/layout.js measures the page
let wsFinish; // see games/word-search/rules.js
/* end check on every render/snapshot, not only after my own find: both phones may finish at once with stale copies.
   The result is computed only from merged shared data, so writing it twice is harmless (idempotent). */
let wsEndPatch; // see games/word-search/rules.js
let wsCheckEnd; // see games/word-search/rules.js
/* the status capsule carries every short message (no toasts over the grid) */
function wsMsg(...args) {
  return throughSteps(wsMsg, plainWsMsg, args);
}
function plainWsMsg(html, cls, ms) {
  const el = document.getElementById('ws-mid');
  if (!el) return;
  const until = now() + ms;
  ui.g.oppMsg = { html, cls, until, t0: now() };
  el.className = 'wsmid ' + (cls || '');
  el.style.animationDelay = '';
  el.innerHTML = html;
  clearTimeout(ui.g.oppT);
  ui.g.oppT = setTimeout(() => {
    const e2 = document.getElementById('ws-mid');
    if (e2 && !(ui.g.oppMsg && ui.g.oppMsg.until > now())) {
      e2.className = 'wsmid';
      e2.textContent = e2.dataset.base;
    }
  }, ms + 30);
}
const wsOppMsg = (f, w) => wsMsg(`${nm(f)} found <b>${esc(w)}</b>`, 'opp ' + f, 2600);
/* the drag capsule: fades on a miss, turns orange on a near miss, becomes the found capsule through a render */
function wsDragLine() {
  return document.getElementById('ws-drag');
}
function wsFadeDrag(near) {
  const l = wsDragLine();
  if (!l || l.getAttribute('visibility') === 'hidden') return;
  const done = () => {
    if (l.isConnected) l.setAttribute('visibility', 'hidden');
  };
  if (!l.animate) {
    done();
    return;
  }
  const a = near
    ? l.animate(
        [
          { stroke: WS_COL.drag, opacity: 1 },
          { stroke: WS_COL.near, opacity: 1, offset: 0.25 },
          { stroke: WS_COL.near, opacity: 1, offset: 0.6 },
          { stroke: WS_COL.near, opacity: 0 },
        ],
        { duration: 800, easing: 'ease-out' },
      )
    : l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-out' });
  a.onfinish = done;
  a.oncancel = done;
}
function wsDot(...args) {
  return throughSteps(wsDot, plainWsDot, args);
}
function plainWsDot(i, n) {
  const d = document.getElementById('ws-dot');
  if (!d) return;
  if (i == null) {
    d.setAttribute('visibility', 'hidden');
    return;
  }
  d.setAttribute('cx', (i % n) + 0.5);
  d.setAttribute('cy', Math.floor(i / n) + 0.5);
  d.setAttribute('visibility', 'visible');
}
async function wsTry(g, s, e, { silent } = {}) {
  if (wsOver(g)) {
    wsFadeDrag();
    wsMsg('TIME’S UP', 'wsn', 1500);
    return;
  }
  const n = g.n,
    r1 = Math.floor(s / n),
    c1 = s % n,
    r2 = Math.floor(e / n),
    c2 = e % n;
  const hit = g.words.find(p => {
    const er = p.r + p.dr * (p.w.length - 1),
      ec = p.c + p.dc * (p.w.length - 1);
    return (p.r === r1 && p.c === c1 && er === r2 && ec === c2) || (p.r === r2 && p.c === c2 && er === r1 && ec === c1);
  });
  const own = wsOwn(g);
  if (hit && own[hit.w]) {
    wsFadeDrag();
    wsMsg('FOUND', 'wsn ' + own[hit.w], 1200);
    return;
  }
  if (!hit) {
    wsNear(g, s, e, own);
    return;
  }
  navigator.vibrate(20);
  Saved.set('gn2-ws-guide', '1');
  (ui.g.pend || (ui.g.pend = {}))[hit.w] = now();
  if (g.mode !== 'speed') (ui.g.claims || (ui.g.claims = {}))[hit.w] = now();
  const total = g.words.length,
    have = Object.keys(own).length + 1;
  let patch;
  if (g.mode === 'speed') {
    patch = { sf: { [me]: { [hit.w]: 1 } } };
    if (have >= total) {
      const end = now();
      patch.times = { [me]: { end } };
      const ot = (g.times || {})[other(me)] || {};
      if (ot.end) {
      }
    }
  } else {
    const found = { ...wsF(g), [hit.w]: me };
    patch = { found: { [hit.w]: me }, ft: { [hit.w]: { [me]: now() } } };
    if (Object.keys(found).length === total) {
      const c = { p1: 0, p2: 0 };
      Object.values(found).forEach(p => c[p]++);
    }
  }
  /* The capsule settles into my colour and the chip ticks within the same frame as the finger lifting. */
  const rc = ui.g.rc || 0;
  const done = upd(g, patch, { silent });
  if ((ui.g.rc || 0) === rc) render();
  await done;
}
/* a drag that starts on a word's first/last letter and runs along it, but stops short or overshoots */
function wsNear(g, s, e, fm) {
  const n = g.n,
    path = linePath(s, e, n) || [e];
  const ids = p => Array.from({ length: p.w.length }, (_, i) => (p.r + p.dr * i) * n + p.c + p.dc * i);
  let msg = null;
  for (const p of g.words) {
    if (fm[p.w]) continue;
    let w = ids(p);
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
  wsFadeDrag(!!msg);
  if (msg) wsMsg(msg, 'wsn', 1200);
}
/* tie-grab: a snapshot says the other player claimed a word I grabbed (my claim may already have landed locally) */
function wsLost(g) {
  const cl = ui.g.claims;
  if (!cl || g.mode === 'speed') return;
  const f = wsF(g),
    p = ui.g.pend || {};
  for (const w in cl) {
    const o = f[w];
    if (o && o !== me) {
      delete cl[w];
      delete p[w];
      wsMsg(`${nm(o)} got <b>${esc(w)}</b> first!`, 'opp lost ' + o, 2800);
      navigator.vibrate([20, 40, 20]);
    } else if (now() - cl[w] > 12000) delete cl[w];
  }
}
function wsRing(g) {
  const T = g.timer * 1000,
    left = wsLeft(g),
    C = 2 * Math.PI * 16,
    s = Math.ceil(left / 1000);
  return `<span class="wsring${left <= 30000 ? ' low' : ''}" id="ws-ring" data-end="${g.endsAt || ''}" data-total="${T}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="trk"/><circle cx="20" cy="20" r="16" class="arc" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - left / T)).toFixed(2)}"/></svg><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></span>`;
}
/* A Word Search on the screen is the work of several files. Each adds its own part here, and they run in the order the
   files load: wsOnHtml parts change the screen's HTML before it is shown, wsOnDraw parts run once it is there.
   finds = the words found since the last draw: { p: where, f: finder, prev: owner before }. */
const wsHtmlParts = [],
  wsDrawParts = [];
const wsOnHtml = part => wsHtmlParts.push(part);
const wsOnDraw = (part, { whileOpening = false } = {}) => wsDrawParts.push({ part, whileOpening });
/* a new game opens a piece per frame (app/staged-open.js); most parts wait until all of it is there */
function wsIsOpening() {
  const run = window.StagedOpen && StagedOpen.run;
  if (!run || !run.inGo || run.k !== 'ws') return false;
  run.aft = 1; // draw again at the end
  return true;
}
function wsFinishHtml(g, html) {
  for (const part of wsHtmlParts) {
    try {
      html = part(html, g);
    } catch (e) {
      report(e);
    }
  }
  return html;
}
function wsFinishDraw(g, finds, opening) {
  for (const { part, whileOpening } of wsDrawParts) {
    if (opening && !whileOpening) continue;
    try {
      part(g, finds);
    } catch (e) {
      report(e);
    }
  }
}

G.ws = {
  title: 'Word Search',
  blurb: 'Race for hidden words. 50 themes or your own, four levels.',
  live: g => g.status === 'active' && g.mode !== 'speed',
  myMove: g => g.status === 'active' && (g.mode === 'speed' ? !(g.times && g.times[me] && g.times[me].end) : true),

  after(g) {
    const finds = (ui.g.fresh || []).slice(),
      opening = wsIsOpening();
    if (!opening) this.drawn(g);
    wsFinishDraw(g, finds, opening);
  },
  drawn(g) {
    WordSearchStart.startTogether(g);
    ui.g.rc = (ui.g.rc || 0) + 1;
    wsCheckEnd(g);
    wsFit();
    wsLost(g);
    wgRmToast(g);
    /* both tapped Ready at the same moment: either phone writes the same start time */
    const r = g.ready || {};
    if (g.status === 'active' && wsTimed(g) && !g.endsAt && r.p1 && r.p2 && ui.g.wsGo !== g.id) {
      ui.g.wsGo = g.id;
      upd(g, { endsAt: Math.max(r.p1, r.p2) + WS_CD + wsT(g) });
    }
    /* one calm animation per found word: the capsule settles (mine: yellow to my colour, theirs: a fade) and the chip ticks.
       A render that lands mid-animation (the store confirming my own find) re-creates the elements, so the animation is
       re-attached and resumed from its elapsed time instead of restarting or dying. */
    const fresh = ui.g.fresh || [];
    ui.g.fresh = [];
    const A = ui.g.anim || (ui.g.anim = {}),
      t = now();
    fresh.forEach(({ p, f, prev }) => {
      A[p.w] = { t0: t, f, prev: prev || null, mine: f === me && !prev };
    });
    for (const w in A) {
      const a = A[w],
        el = t - a.t0,
        dur = a.mine ? 350 : 300;
      if (!a.msg) {
        a.msg = 1;
        if (a.f !== me && !a.prev && g.mode !== 'speed') wsOppMsg(a.f, w);
      }
      if (el >= dur) {
        delete A[w];
        continue;
      }
      const ln = document.querySelector(`#ws-board .hl[data-w="${w}"]`),
        chip = document.querySelector(`#ws-chips li[data-w="${w}"]`);
      if (ln && ln.animate) {
        const an = a.prev
          ? ln.animate([{ stroke: WS_COL[a.prev] || WS_COL[a.f] }, { stroke: WS_COL[a.f] }], {
              duration: dur,
              easing: 'ease-out',
            })
          : a.mine
            ? ln.animate([{ stroke: WS_COL.drag }, { stroke: WS_COL[a.f] }], { duration: dur, easing: 'ease-out' })
            : ln.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease-out' });
        an.currentTime = el;
      }
      if (chip && chip.animate) {
        const an = chip.animate(
          [
            { backgroundColor: a.prev ? WS_CHIP[a.prev] : WS_CHIP.off, color: a.prev ? '#fff' : WS_CHIP.offInk },
            { backgroundColor: WS_CHIP[a.f], color: '#fff' },
          ],
          { duration: dur, easing: 'ease-out' },
        );
        an.currentTime = el;
      }
    }
  },
  async act(a, t, g) {
    if (a === 'ws-start') return this.start();
    if (a === 'ws-play') {
      const o = ui.opt.ws;
      o.mode = t.dataset.v;
      return this.start();
    }
    if (a === 'ws-more') {
      ui.wsMore = !ui.wsMore;
      renderModal();
      return;
    }
    if (a === 'ws-again' && g) {
      ui.opt.ws = {
        init: 1,
        theme: g.auto ? 'auto' : g.theme,
        diff: WS_DIFF[g.diff] ? g.diff : 'med',
        mode: g.mode || 'race',
        timer: g.timer ? '3' : 'off',
        custom: g.custom || '',
      };
      return wgRematch(g, () => this.start());
    }
    if (a === 'ws-go' && g) return upd(g, { times: { [me]: { start: now() } } });
    if (a === 'ws-ready' && g) {
      if (g.endsAt) return;
      const r = g.ready || {},
        op = other(me),
        tm = now();
      const patch = { ready: { [me]: tm } };
      if (r[op]) patch.endsAt = Math.max(r[op], tm) + WS_CD + wsT(g);
      return upd(g, patch);
    }
    if (a === 'ws-clock' && g) {
      if (g.endsAt) return;
      return upd(g, { endsAt: now() + WS_CD + wsT(g), ready: { [me]: now() } });
    }
    if (a === 'ws-hint' && g) {
      const own = wsOwn(g);
      const left = g.words.filter(p => !own[p.w]);
      if (!left.length) return;
      const p = wsHintPick(g, left);
      if (!p) return;
      const h = document.getElementById('ws-hint');
      if (h) {
        h.setAttribute('cx', p.c + 0.5);
        h.setAttribute('cy', p.r + 0.5);
        h.setAttribute('visibility', 'visible');
        const hide = () => {
          if (h.isConnected) h.setAttribute('visibility', 'hidden');
        };
        if (h.animate) {
          const an = h.animate(
            [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }],
            { duration: 2000, easing: 'ease-out' },
          );
          an.onfinish = hide;
          an.oncancel = hide;
        } else setTimeout(hide, 1800);
      }
      if (window.WordSearchTimings && WordSearchTimings.once('gn-ws-hinttip1'))
        wsMsg('Starts at the green ring', '', 2000);
    }
  },
};
