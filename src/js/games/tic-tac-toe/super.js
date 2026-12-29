/* SUPER TIC TAC TOE (nine little boards; where you play sends them) */
const UT_W = s => {
  for (const l of TTT_L) if (s[l[0]] !== '.' && s[l[0]] !== 'T' && s[l[0]] === s[l[1]] && s[l[1]] === s[l[2]]) return l;
  return null;
};
function utSmall(b, k) {
  return b.slice(k * 9, k * 9 + 9);
}
function utAllowed(g) {
  if (g.status !== 'active') return [];
  const W = g.W;
  if (g.next >= 0 && W[g.next] === '.') return [g.next];
  return [...W].map((c, i) => (c === '.' ? i : -1)).filter(i => i >= 0);
}
G.uttt = {
  title: 'Super Tic Tac Toe',
  blurb: 'Nine boards in one. Where you play decides where they play next.',
  async start() {
    await create(base('uttt', { b: '.'.repeat(81), W: '.........', next: -1, x: me, turn: me, last: -1 }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => {
    const won = p => [...g.W].filter(c => c === (g.x === p ? 'X' : 'O')).length;
    return `Boards: ${nameOf('p1')} ${won('p1')}, ${nameOf('p2')} ${won('p2')}`;
  },
  view(g) {
    const can = g.status === 'active' && g.turn === me,
      opp = other(me),
      myM = g.x === me ? 'X' : 'O',
      opM = myM === 'X' ? 'O' : 'X',
      al = can ? utAllowed(g) : utAllowed(g);
    const seen = ui.g.utSeen && ui.g.utSeen.id === g.id ? ui.g.utSeen.b : null;
    ui.g.utSeen = { id: g.id, b: g.b };
    const fresh = i => seen != null && seen[i] === '.' && g.b[i] !== '.';
    const big = UT_W(g.W) || [],
      own = c => (c === 'X' ? g.x : other(g.x));
    /* geometry: 300x300, boards 96 wide with 6 gaps */
    const bx = k => 3 + (k % 3) * 99,
      by = k => 3 + Math.floor(k / 3) * 99,
      cs = 96 / 3;
    let s = '';
    for (let k = 0; k < 9; k++) {
      const x0 = bx(k),
        y0 = by(k),
        w = g.W[k],
        on = al.includes(k);
      s += `<rect class="utbg${on ? (can ? ' on' : ' onx') : ''}${w !== '.' ? ' done' : ''}" x="${x0}" y="${y0}" width="96" height="96" rx="10"/>`;
      s += [
        [x0 + cs, y0 + 8, x0 + cs, y0 + 88],
        [x0 + 2 * cs, y0 + 8, x0 + 2 * cs, y0 + 88],
        [x0 + 8, y0 + cs, x0 + 88, y0 + cs],
        [x0 + 8, y0 + 2 * cs, x0 + 88, y0 + 2 * cs],
      ]
        .map(([a, b2, c, d]) => `<path class="utgl" d="M${a} ${b2}L${c} ${d}"/>`)
        .join('');
      for (let c = 0; c < 9; c++) {
        const i = k * 9 + c,
          ch = g.b[i];
        if (ch === '.') continue;
        const cx = x0 + cs / 2 + (c % 3) * cs,
          cy = y0 + cs / 2 + Math.floor(c / 3) * cs,
          r = 7.5,
          cl = `tm utm ${own(ch)}${fresh(i) ? ' fresh' : ''}${i === g.last ? ' utlast' : ''}`;
        s +=
          ch === 'X'
            ? `<g class="${cl}"><path pathLength="1" d="M${cx - r} ${cy - r}L${cx + r} ${cy + r}"/><path pathLength="1" style="--d:.17s" d="M${cx + r} ${cy - r}L${cx - r} ${cy + r}"/></g>`
            : `<g class="${cl}"><circle pathLength="1" cx="${cx}" cy="${cy}" r="${r + 1}" transform="rotate(-90 ${cx} ${cy})"/></g>`;
      }
      if (w === 'X' || w === 'O') {
        const cx = x0 + 48,
          cy = y0 + 48,
          r = 30,
          cl = `tm utbig ${own(w)}${big.includes(k) ? ' w' : ''}${seen && ui.g.utW && ui.g.utW[k] === '.' ? ' fresh' : ''}`;
        s +=
          w === 'X'
            ? `<g class="${cl}"><path pathLength="1" d="M${cx - r} ${cy - r}L${cx + r} ${cy + r}"/><path pathLength="1" style="--d:.17s" d="M${cx + r} ${cy - r}L${cx - r} ${cy + r}"/></g>`
            : `<g class="${cl}"><circle pathLength="1" cx="${cx}" cy="${cy}" r="${r + 4}" transform="rotate(-90 ${cx} ${cy})"/></g>`;
      }
    }
    ui.g.utW = g.W;
    if (big.length) {
      const a = big[0],
        b2 = big[2];
      s += `<path class="tstrike" pathLength="1" d="M${bx(a) + 48} ${by(a) + 48}L${bx(b2) + 48} ${by(b2) + 48}"/>`;
    }
    const cells = [];
    for (let k = 0; k < 9; k++)
      for (let c = 0; c < 9; c++) {
        const i = k * 9 + c,
          ok = can && al.includes(k) && g.b[i] === '.';
        cells.push(
          `<button class="utcell" style="left:${(bx(k) + (c % 3) * cs) / 3}%;top:${(by(k) + Math.floor(c / 3) * cs) / 3}%" ${ok ? `data-act="uttt-go" data-i="${i}"` : 'disabled'} aria-label="Board ${k + 1}, square ${c + 1}"></button>`,
        );
      }
    let cap;
    if (g.status === 'done')
      cap =
        g.winner === 'tie'
          ? '<span class="tcap">It’s a tie!</span>'
          : g.winner === me
            ? '<span class="tcap win">You won!</span>'
            : `<span class="tcap lose">${esc(nameOf(g.winner))} won!</span>`;
    else if (can) cap = `<span class="tcap go">Your turn · ${myM}</span>`;
    else cap = `<span class="tcap">Waiting for ${esc(nameOf(opp))}...</span>`;
    const where = k => TTT_SPOT[k];
    const note =
      g.status === 'done'
        ? ''
        : can
          ? al.length === 1
            ? `Play in the glowing ${where(al[0])} board`
            : g.last < 0
              ? 'Your square picks the board they play in next'
              : 'Play in any open board'
          : al.length === 1
            ? `They must play in the ${where(al[0])} board`
            : 'They can play anywhere';
    const won = p => [...g.W].filter(c => c === (g.x === p ? 'X' : 'O')).length;
    const foot =
      g.status === 'done'
        ? `<div class="tfoot">${wgAgain(g, `<button class="btn" data-act="uttt-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : '';
    return `${head('Super Tic Tac Toe')}<div class="tsc utsc chalk">
      <div class="thud">${tttAv(me, 'You', myM, can, tttPips(me, Math.min(3, won(me))))}<div class="tmid">${cap}<small class="tnote">${note}</small></div>${tttAv(opp, nm(opp), opM, g.status === 'active' && g.turn === opp, tttPips(opp, Math.min(3, won(opp))))}</div>
      <div class="tbw"><div class="tbd utbd"><svg class="tsv" viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg><div class="utcells">${cells.join('')}</div></div></div>${foot}</div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .tsc');
    if (!sc) return;
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.height = Math.max(260, Math.floor(vh - top - pb)) + 'px';
    const w = sc.querySelector('.tbw'),
      bd = w && w.querySelector('.tbd');
    if (bd) {
      const r = w.getBoundingClientRect(),
        k = Math.floor(Math.min(r.width, r.height));
      bd.style.width = bd.style.height = k + 'px';
    }
  },
  async act(a, t, g) {
    if (a === 'uttt-start') return this.start();
    if (!g) return;
    if (a === 'uttt-again') {
      await wgRematch(g, () =>
        create(
          base('uttt', { b: '.'.repeat(81), W: '.........', next: -1, x: other(g.x), turn: other(g.x), last: -1 }),
        ),
      );
      return;
    }
    if (a === 'uttt-go' && g.turn === me && g.status === 'active') {
      const i = +t.dataset.i,
        k = Math.floor(i / 9),
        c = i % 9;
      if (g.b[i] !== '.' || !utAllowed(g).includes(k)) return;
      const ch = g.x === me ? 'X' : 'O',
        b = g.b.slice(0, i) + ch + g.b.slice(i + 1);
      let W = g.W;
      const sm = utSmall(b, k);
      if (TTT_L.some(l => sm[l[0]] === ch && sm[l[1]] === ch && sm[l[2]] === ch))
        W = W.slice(0, k) + ch + W.slice(k + 1);
      else if (!sm.includes('.')) W = W.slice(0, k) + 'T' + W.slice(k + 1);
      const patch = { b, W, last: i, next: c };
      if (UT_W(W)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (!W.includes('.')) {
        const n = p => [...W].filter(x => x === (g.x === p ? 'X' : 'O')).length,
          a1 = n(me),
          a2 = n(other(me));
        patch.status = 'done';
        patch.winner = a1 > a2 ? me : a2 > a1 ? other(me) : 'tie';
      } else patch.turn = other(me);
      await upd(g, patch);
    }
  },
};
