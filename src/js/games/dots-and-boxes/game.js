/* DOTS & BOXES */
/* Lines are plain rounded bars, boxes fill with the owner's colour. */
/* first-time hint capsule: shown once per phone, never again */
let DTHINT = null;
const dtHintOn = () => {
  if (DTHINT == null) {
    try {
      DTHINT = localStorage.getItem('gn-hint-dots') !== '1';
    } catch (_) {
      DTHINT = true;
    }
  }
  return DTHINT;
};
const dtHintDone = () => {
  if (DTHINT === false) return;
  DTHINT = false;
  try {
    localStorage.setItem('gn-hint-dots', '1');
  } catch (e) {
    report(e);
  }
};
const dtLS = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch (e) {
    report(e);
  }
  return null;
};
const dtCount = g => {
  const c = { p1: 0, p2: 0 };
  Object.values(g.boxes || {}).forEach(p => {
    if (c[p] != null) c[p]++;
  });
  return c;
};
/* what the other player did since this phone last looked: one short line */
function dtSince(g) {
  const k = 'gn2-dots-seen-' + g.id + '-' + me;
  let sn = null;
  try {
    sn = JSON.parse(dtLS(k) || 'null');
  } catch (_) {
    sn = null;
  }
  const L = Object.values(g.lines || {}).length,
    c = dtCount(g),
    op = other(me);
  const out = sn
    ? { lines: Object.values(g.lines || {}).filter(p => p === op).length - (sn.ol || 0), boxes: c[op] - (sn.ob || 0) }
    : null;
  dtLS(k, JSON.stringify({ ol: Object.values(g.lines || {}).filter(p => p === op).length, ob: c[op], n: L }));
  if (!out) {
    return g.last && (g.lines || {})[g.last] === op && g.turn === me ? `${nm(op)} drew a line` : '';
  }
  if (out.lines <= 0) return '';
  if (out.boxes > 0) return `${nm(op)} took ${out.boxes} box${out.boxes === 1 ? '' : 'es'}`;
  return out.lines === 1 ? `${nm(op)} drew a line` : `${nm(op)} drew ${out.lines} lines`;
}
/* in-scene status line swap without a re-render (keeps the practice hand-off timer untouched) */
function dtSay(txt, cls, ms) {
  const c = document.querySelector('#view .dots-sc .dcap');
  if (!c) return;
  const old = c.className,
    oh = c.innerHTML;
  c.className = 'dcap ' + (cls || '');
  c.textContent = txt;
  clearTimeout(ui.g.dtSayT);
  if (ms)
    ui.g.dtSayT = setTimeout(() => {
      const c2 = document.querySelector('#view .dots-sc .dcap');
      if (c2) {
        c2.className = old;
        c2.innerHTML = oh;
      }
    }, ms);
}
G.dots = {
  title: 'Dots and Boxes',
  blurb: 'Draw lines. Close a box to claim it and go again.',
  modal() {
    const o = ui.opt.dots;
    return `<h2>New Dots &amp; Boxes</h2><div class="field"><span class="lbl">Board</span>${optChips(
      'dots',
      'n',
      [
        [3, '3×3 quick'],
        [4, '4×4'],
        [5, '5×5 long'],
      ],
      o.n,
      true,
    )}</div><p class="sub">Take turns drawing one line. Finish a box and it’s yours, plus you go again. You go first.</p>${startRow('dots')}`;
  },
  async start(n) {
    await create(base('dots', { n: n || ui.opt.dots.n, lines: {}, boxes: {}, turn: me }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub(g) {
    const c = dtCount(g);
    return `${g.n}×${g.n} · ${nameOf('p1')} ${c.p1}, ${nameOf('p2')} ${c.p2}`;
  },
  view(g) {
    const n = g.n,
      N = 2 * n + 1,
      c = dtCount(g),
      can = g.status === 'active' && g.turn === me,
      op = other(me);
    const init = ui.g.dotsInit,
      bs = ui.g.boxSeen || (ui.g.boxSeen = {});
    const ln = (k, d) => {
      const o = (g.lines || {})[k];
      const nw = init && k === g.last && ui.g.dotsLast !== g.last;
      return `<button class="ln ${d} ${o || ''}${nw ? ' new' : ''}${k === g.last ? ' last' : ''}" data-k="${k}" ${!o && can ? 'data-act="dots-line"' : 'disabled'} aria-label="Line"><i></i></button>`;
    };
    let h = '';
    for (let R = 0; R < N; R++)
      for (let C = 0; C < N; C++) {
        if (R % 2 === 0 && C % 2 === 0) h += '<span class="dot"></span>';
        else if (R % 2 === 0) h += ln(`h-${R / 2}-${(C - 1) / 2}`, 'h');
        else if (C % 2 === 0) h += ln(`v-${(R - 1) / 2}-${C / 2}`, 'v');
        else {
          const bk = `${(R - 1) / 2}-${(C - 1) / 2}`,
            o = (g.boxes || {})[bk];
          const nb = o && init && !bs[bk];
          if (o) bs[bk] = 1;
          h += `<span class="box ${o || ''}${nb ? ' new' : ''}${!o && can ? ' tapbox' : ''}" ${!o && can ? `data-act="dots-box" data-b="${bk}"` : ''}>${o ? `<b class="wkf">${ava(o)}</b>` : ''}</span>`;
        }
      }
    const tpl = `repeat(${n},16px minmax(0,1fr)) 16px`;
    const since = init ? (dtSince(g), '') : dtSince(g);
    ui.g.dotsInit = true;
    ui.g.dotsLast = g.last;
    const st = g.status,
      av = p =>
        `<div class="dav ${p}${st === 'active' && g.turn === p ? ' on' : ''}"><span class="dring">${ava(p)}</span><em>${p === me ? 'You' : nm(p)}</em><b class="dsc">${c[p]}</b></div>`;
    let cap;
    if (st === 'done') {
      cap =
        g.winner === 'tie'
          ? '<span class="dcap">Tie game</span>'
          : g.winner === me
            ? '<span class="dcap win">You won!</span>'
            : `<span class="dcap lose">${nm(g.winner)} won</span>`;
    } else
      cap = can
        ? g.again && (g.lines || {})[g.last] === me
          ? `<span class="dcap go">${g.again > 1 ? 'DOUBLE! ' : ''}GO AGAIN!</span>`
          : '<span class="dcap go">Your turn</span>'
        : `<span class="dcap">Waiting for ${nm(g.turn)}...</span>`;
    const left = n * n - c.p1 - c.p2;
    const sub =
      st === 'done'
        ? `${Math.max(c.p1, c.p2)} boxes to ${Math.min(c.p1, c.p2)}`
        : since ||
          (can && dtHintOn()
            ? 'Tap between two dots to draw a line. Close a box to go again.'
            : `${left} box${left === 1 ? '' : 'es'} left`);
    const foot =
      st === 'done'
        ? `<div class="dfoot">${wgAgain(g, `<button class="btn" data-act="dots-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : '';
    return `${head('Dots &amp; Boxes')}<div class="dots-sc">
      <div class="dhud">${av(me)}<div class="dmid">${cap}<small class="${since ? 'dsince' : ''}">${sub}</small></div>${av(op)}</div>
      <div class="dstage"><div class="dots${can ? ' can' : ''}" style="grid-template-columns:${tpl};grid-template-rows:${tpl}">${h}</div></div>${foot}</div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .dots-sc');
    if (!sc) return;
    /* fit by measurement: the scene takes the real height under the header; the board is the largest square left */
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
    const stg = sc.querySelector('.dstage'),
      bd = stg && stg.querySelector('.dots');
    if (!bd) return;
    const r = stg.getBoundingClientRect(),
      cs = getComputedStyle(stg),
      aw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      ah = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const w = Math.max(150, Math.floor(Math.min(aw, ah)));
    bd.style.width = w + 'px';
    bd.style.height = w + 'px';
    if (g.status === 'active' && g.turn === me && Object.keys(g.lines || {}).length) dtHintDone();
    if (ui.g.dtSent && Date.now() - ui.g.dtSent < 900) {
      dtSay('Sent', 'sent', Math.max(100, 800 - (Date.now() - ui.g.dtSent)));
      ui.g.dtSent = 0;
    }
    /* taps anywhere on the board pick the nearest open line (within half a box, so every line has a band >= 40px) */
    if (bd.dataset.pick) return;
    bd.dataset.pick = '1';
    bd.addEventListener('click', e => {
      e.stopPropagation();
      const gg = cur();
      if (!gg || gg.type !== 'dots' || gg.status !== 'active' || gg.turn !== me) return;
      const t0 = e.target.closest('.ln[data-act]');
      if (t0 && e.detail === 0) {
        G.dots.act('dots-line', t0, gg);
        return;
      } /* keyboard */
      let best = null,
        bd2 = 1e9;
      bd.querySelectorAll('.ln[data-act]').forEach(el => {
        const r = el.getBoundingClientRect();
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right),
          dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom),
          d = Math.hypot(dx, dy);
        if (d < bd2) {
          bd2 = d;
          best = el;
        }
      });
      const cell = bd.querySelector('.box');
      const lim = Math.max(24, (cell ? cell.getBoundingClientRect().width : 40) * 0.5);
      if (best && bd2 <= lim) G.dots.act('dots-line', best, gg);
    });
  },
  async act(a, t, g) {
    if (a === 'dots-start') return this.start();
    if (!g) return;
    if (a === 'dots-again') return wgRematch(g, () => this.start(g.n));
    if (a === 'dots-box') {
      /* tap inside a box: the nearest open side lights up, then it is drawn */ const [br, bc] = t.dataset.b
          .split('-')
          .map(Number),
        r = t.getBoundingClientRect(),
        pt = ui.lastPt || { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      const fx = (pt.x - r.left) / r.width,
        fy = (pt.y - r.top) / r.height,
        L = g.lines || {};
      const sides = [
        [`h-${br}-${bc}`, fy],
        [`h-${br + 1}-${bc}`, 1 - fy],
        [`v-${br}-${bc}`, fx],
        [`v-${br}-${bc + 1}`, 1 - fx],
      ]
        .filter(([k]) => !L[k])
        .sort((a, b) => a[1] - b[1]);
      if (!sides.length) return;
      const el = document.querySelector(`#view .ln[data-k="${sides[0][0]}"]`);
      if (!el) return;
      el.classList.add('pv');
      try {
        gnFx('tick');
      } catch (e) {
        report(e);
      }
      setTimeout(() => {
        el.classList.remove('pv');
        el.click();
      }, 140);
      return;
    }
    if (a === 'dots-line') {
      const k = t.dataset.k;
      if ((g.lines || {})[k] || g.turn !== me || g.status !== 'active') return;
      const L = { ...(g.lines || {}), [k]: me };
      const [d, x, y] = k.split('-');
      const r = +x,
        cc = +y;
      const cand =
        d === 'h'
          ? [
              [r - 1, cc],
              [r, cc],
            ]
          : [
              [r, cc - 1],
              [r, cc],
            ];
      const nb = {};
      cand.forEach(([br, bc]) => {
        if (br < 0 || bc < 0 || br >= g.n || bc >= g.n) return;
        const key = br + '-' + bc;
        if ((g.boxes || {})[key]) return;
        if (L[`h-${br}-${bc}`] && L[`h-${br + 1}-${bc}`] && L[`v-${br}-${bc}`] && L[`v-${br}-${bc + 1}`]) nb[key] = me;
      });
      const patch = { lines: { [k]: me }, last: k, again: 0 };
      if (Object.keys(nb).length) {
        patch.boxes = nb;
        patch.again = Object.keys(nb).length;
        const all = { ...(g.boxes || {}), ...nb };
        if (Object.keys(all).length === g.n * g.n) {
          const c = { p1: 0, p2: 0 };
          Object.values(all).forEach(p => c[p]++);
          patch.status = 'done';
          patch.winner = c.p1 === c.p2 ? 'tie' : c.p1 > c.p2 ? 'p1' : 'p2';
        }
      } else {
        patch.turn = other(me);
        ui.g.dtSent = Date.now();
      }
      await upd(g, patch);
    }
  },
};
