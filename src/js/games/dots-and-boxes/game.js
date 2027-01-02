/* DOTS & BOXES */
/* Lines are plain rounded bars, boxes fill with the owner's colour. */
/* first-time hint capsule: shown once per phone, never again */
let dotsHintState = null;
const dotsHintOn = () => {
  if (dotsHintState == null) {
    dotsHintState = Saved.get('gn-hint-dots') !== '1';
  }
  return dotsHintState;
};
const dotsHintDone = () => {
  if (dotsHintState === false) return;
  dotsHintState = false;
  Saved.set('gn-hint-dots', '1');
};
const dotsStore = (k, v) => {
  if (v === undefined) return Saved.get(k);
  Saved.set(k, v);
  return null;
};
const dotsCount = game => {
  const c = { p1: 0, p2: 0 };
  Object.values(game.boxes || {}).forEach(box => {
    if (c[box] != null) c[box]++;
  });
  return c;
};
/* what the other player did since this phone last looked: one short line */
function dotsSince(game) {
  const k = 'gn2-dots-seen-' + game.id + '-' + me;
  let sn = null;
  try {
    sn = JSON.parse(dotsStore(k) || 'null');
  } catch (_) {
    sn = null;
  }
  const lineCount = Object.values(game.lines || {}).length,
    counts = dotsCount(game),
    opponent = other(me);
  const out = sn
    ? {
        lines: Object.values(game.lines || {}).filter(line => line === opponent).length - (sn.ol || 0),
        boxes: counts[opponent] - (sn.ob || 0),
      }
    : null;
  dotsStore(
    k,
    JSON.stringify({
      ol: Object.values(game.lines || {}).filter(line => line === opponent).length,
      ob: counts[opponent],
      n: lineCount,
    }),
  );
  if (!out) {
    return game.last && (game.lines || {})[game.last] === opponent && game.turn === me
      ? `${nameHtml(opponent)} drew a line`
      : '';
  }
  if (out.lines <= 0) return '';
  if (out.boxes > 0) return `${nameHtml(opponent)} took ${out.boxes} box${out.boxes === 1 ? '' : 'es'}`;
  return out.lines === 1 ? `${nameHtml(opponent)} drew a line` : `${nameHtml(opponent)} drew ${out.lines} lines`;
}
/* in-scene status line swap without a re-render (keeps the practice hand-off timer untouched) */
function dotsSay(txt, cls, ms) {
  const element = document.querySelector('#view .dots-sc .dcap');
  if (!element) return;
  const old = element.className,
    html = element.innerHTML;
  element.className = 'dcap ' + (cls || '');
  element.textContent = txt;
  clearTimeout(ui.g.dtSayT);
  if (ms)
    ui.g.dtSayT = setTimeout(() => {
      const element = document.querySelector('#view .dots-sc .dcap');
      if (element) {
        element.className = old;
        element.innerHTML = html;
      }
    }, ms);
}
G.dots = {
  title: 'Dots and Boxes',
  blurb: 'Draw lines. Close a box to claim it and go again.',
  modal() {
    const dots = ui.opt.dots;
    return `<h2>New Dots and Boxes</h2><div class="field"><span class="lbl">Board</span>${optChips(
      'dots',
      'n',
      [
        [3, '3×3 quick'],
        [4, '4×4'],
        [5, '5×5 long'],
      ],
      dots.n,
      true,
    )}</div><p class="sub">Take turns drawing one line. Finish a box and it’s yours, plus you go again. You go first.</p>${startRow('dots')}`;
  },
  async start(n) {
    await create(base('dots', { n: n || ui.opt.dots.n, lines: {}, boxes: {}, turn: me }));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub(game) {
    const counts = dotsCount(game);
    return `${game.n}×${game.n} · ${nameOf('p1')} ${counts.p1}, ${nameOf('p2')} ${counts.p2}`;
  },
  view(game) {
    const n = game.n,
      N = 2 * n + 1,
      counts = dotsCount(game),
      can = game.status === 'active' && game.turn === me,
      opponent = other(me);
    const init = ui.g.dotsInit,
      boxSeen = ui.g.boxSeen || (ui.g.boxSeen = {});
    const ln = (k, d) => {
      const line = (game.lines || {})[k];
      const nw = init && k === game.last && ui.g.dotsLast !== game.last;
      return `<button class="ln ${d} ${line || ''}${nw ? ' new' : ''}${k === game.last ? ' last' : ''}" data-k="${k}" ${!line && can ? 'data-act="dots-line"' : 'disabled'} aria-label="Line"><i></i></button>`;
    };
    let h = '';
    for (let R = 0; R < N; R++)
      for (let C = 0; C < N; C++) {
        if (R % 2 === 0 && C % 2 === 0) h += '<span class="dot"></span>';
        else if (R % 2 === 0) h += ln(`h-${R / 2}-${(C - 1) / 2}`, 'h');
        else if (C % 2 === 0) h += ln(`v-${(R - 1) / 2}-${C / 2}`, 'v');
        else {
          const bk = `${(R - 1) / 2}-${(C - 1) / 2}`,
            box = (game.boxes || {})[bk];
          const nb = box && init && !boxSeen[bk];
          if (box) boxSeen[bk] = 1;
          h += `<span class="box ${box || ''}${nb ? ' new' : ''}${!box && can ? ' tapbox' : ''}" ${!box && can ? `data-act="dots-box" data-b="${bk}"` : ''}>${box ? `<b class="wkf">${ava(box)}</b>` : ''}</span>`;
        }
      }
    const gridColumns = `repeat(${n},16px minmax(0,1fr)) 16px`;
    const since = init ? (dotsSince(game), '') : dotsSince(game);
    ui.g.dotsInit = true;
    ui.g.dotsLast = game.last;
    const st = game.status,
      av = p =>
        `<div class="dav ${p}${st === 'active' && game.turn === p ? ' on' : ''}"><span class="dring">${ava(p)}</span><em>${p === me ? 'You' : nameHtml(p)}</em><b class="dsc">${counts[p]}</b></div>`;
    let cap;
    if (st === 'done') {
      cap =
        game.winner === 'tie'
          ? '<span class="dcap">It’s a tie!</span>'
          : game.winner === me
            ? '<span class="dcap win">You won!</span>'
            : `<span class="dcap lose">${nameHtml(game.winner)} won!</span>`;
    } else
      cap = can
        ? game.again && (game.lines || {})[game.last] === me
          ? `<span class="dcap go">${game.again > 1 ? 'Double! ' : ''}Go again!</span>`
          : '<span class="dcap go">Your turn</span>'
        : `<span class="dcap">${nameHtml(game.turn)}’s turn</span>`;
    const left = n * n - counts.p1 - counts.p2;
    const sub =
      st === 'done'
        ? `${Math.max(counts.p1, counts.p2)} boxes to ${Math.min(counts.p1, counts.p2)}`
        : since ||
          (can && dotsHintOn()
            ? 'Tap between two dots to draw a line. Close a box to go again.'
            : `${left} box${left === 1 ? '' : 'es'} left`);
    const foot =
      st === 'done'
        ? `<div class="dfoot">${rematchButton(game, `<button class="btn" data-act="dots-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : '';
    return `${head('Dots &amp; Boxes')}<div class="dots-sc">
      <div class="dhud">${av(me)}<div class="dmid">${cap}<small class="${since ? 'dsince' : ''}">${sub}</small></div>${av(opponent)}</div>
      <div class="dstage"><div class="dots${can ? ' can' : ''}" style="grid-template-columns:${gridColumns};grid-template-rows:${gridColumns}">${h}</div></div>${foot}</div>`;
  },
  after(game) {
    showRematchToast(game);
    const element = document.querySelector('#view .dots-sc');
    if (!element) return;
    /* fit by measurement: the scene takes the real height under the header; the board is the largest square left */
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    element.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
    const dotsStage = element.querySelector('.dstage'),
      dots = dotsStage && dotsStage.querySelector('.dots');
    if (!dots) return;
    const rect = dotsStage.getBoundingClientRect(),
      style = getComputedStyle(dotsStage),
      aw = rect.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
      ah = rect.height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const w = Math.max(150, Math.floor(Math.min(aw, ah)));
    dots.style.width = w + 'px';
    dots.style.height = w + 'px';
    if (game.status === 'active' && game.turn === me && Object.keys(game.lines || {}).length) dotsHintDone();
    if (ui.g.dtSent && Date.now() - ui.g.dtSent < 900) {
      dotsSay('Sent', 'sent', Math.max(100, 800 - (Date.now() - ui.g.dtSent)));
      ui.g.dtSent = 0;
    }
    /* taps anywhere on the board pick the nearest open line (within half a box, so every line has a band >= 40px) */
    if (dots.dataset.pick) return;
    dots.dataset.pick = '1';
    dots.addEventListener('click', event => {
      event.stopPropagation();
      const game = cur();
      if (!game || game.type !== 'dots' || game.status !== 'active' || game.turn !== me) return;
      const startTime = event.target.closest('.ln[data-act]');
      if (startTime && event.detail === 0) {
        G.dots.act('dots-line', startTime, game);
        return;
      } // keyboard
      let best = null,
        bd2 = 1e9;
      dots.querySelectorAll('.ln[data-act]').forEach(element => {
        const rect = element.getBoundingClientRect();
        const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right),
          dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom),
          distance = Math.hypot(dx, dy);
        if (distance < bd2) {
          bd2 = distance;
          best = element;
        }
      });
      const cell = dots.querySelector('.box');
      const lim = Math.max(24, (cell ? cell.getBoundingClientRect().width : 40) * 0.5);
      if (best && bd2 <= lim) G.dots.act('dots-line', best, game);
    });
  },
  async act(a, element, game) {
    if (a === 'dots-start') return this.start();
    if (!game) return;
    if (a === 'dots-again') return startRematch(game, () => this.start(game.n));
    if (a === 'dots-box') {
      // tap inside a box: the nearest open side lights up, then it is drawn
      const [br, bc] = element.dataset.b.split('-').map(Number),
        rect = element.getBoundingClientRect(),
        pt = ui.lastPt || { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      const fx = (pt.x - rect.left) / rect.width,
        fy = (pt.y - rect.top) / rect.height,
        lines = game.lines || {};
      const sides = [
        [`h-${br}-${bc}`, fy],
        [`h-${br + 1}-${bc}`, 1 - fy],
        [`v-${br}-${bc}`, fx],
        [`v-${br}-${bc + 1}`, 1 - fx],
      ]
        .filter(([k]) => !lines[k])
        .sort((a, b) => a[1] - b[1]);
      if (!sides.length) return;
      const el = document.querySelector(`#view .ln[data-k="${sides[0][0]}"]`);
      if (!el) return;
      el.classList.add('pv');
      playEffect('tick');
      setTimeout(() => {
        el.classList.remove('pv');
        el.click();
      }, 140);
      return;
    }
    if (a === 'dots-line') {
      const k = element.dataset.k;
      if ((game.lines || {})[k] || game.turn !== me || game.status !== 'active') return;
      const L = { ...(game.lines || {}), [k]: me };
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
      const newBoxes = {};
      cand.forEach(([br, bc]) => {
        if (br < 0 || bc < 0 || br >= game.n || bc >= game.n) return;
        const key = br + '-' + bc;
        if ((game.boxes || {})[key]) return;
        if (L[`h-${br}-${bc}`] && L[`h-${br + 1}-${bc}`] && L[`v-${br}-${bc}`] && L[`v-${br}-${bc + 1}`])
          newBoxes[key] = me;
      });
      const patch = { lines: { [k]: me }, last: k, again: 0 };
      if (Object.keys(newBoxes).length) {
        patch.boxes = newBoxes;
        patch.again = Object.keys(newBoxes).length;
        const all = { ...(game.boxes || {}), ...newBoxes };
        if (Object.keys(all).length === game.n * game.n) {
          const c = { p1: 0, p2: 0 };
          Object.values(all).forEach(p => c[p]++);
          patch.status = 'done';
          patch.winner = c.p1 === c.p2 ? 'tie' : c.p1 > c.p2 ? 'p1' : 'p2';
        }
      } else {
        patch.turn = other(me);
        if (!game.bot) ui.g.dtSent = Date.now();
      }
      await upd(game, patch);
    }
  },
};
