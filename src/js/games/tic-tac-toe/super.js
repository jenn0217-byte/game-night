/* SUPER TIC TAC TOE (nine little boards; where you play sends them) */
const superWinner = width => {
  for (const l of TIC_TAC_TOE_LINES)
    if (width[l[0]] !== '.' && width[l[0]] !== 'T' && width[l[0]] === width[l[1]] && width[l[1]] === width[l[2]])
      return l;
  return null;
};
function utSmall(b, k) {
  return b.slice(k * 9, k * 9 + 9);
}
function utAllowed(game) {
  if (game.status !== 'active') return [];
  const width = game.W;
  if (game.next >= 0 && width[game.next] === '.') return [game.next];
  return [...width].map((c, i) => (c === '.' ? i : -1)).filter(i => i >= 0);
}
G.uttt = {
  title: 'Super Tic Tac Toe',
  blurb: 'Nine boards in one. Where you play decides where they play next.',
  async start() {
    await create(base('uttt', { b: '.'.repeat(81), W: '.........', next: -1, x: me, turn: me, last: -1 }));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: g => {
    const won = p => [...g.W].filter(c => c === (g.x === p ? 'X' : 'O')).length;
    return `Boards: ${nameOf('p1')} ${won('p1')}, ${nameOf('p2')} ${won('p2')}`;
  },
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      opp = other(me),
      myMark = game.x === me ? 'X' : 'O',
      opponentMark = myMark === 'X' ? 'O' : 'X',
      allowed = can ? utAllowed(game) : utAllowed(game);
    const seen = ui.g.utSeen && ui.g.utSeen.id === game.id ? ui.g.utSeen.b : null;
    ui.g.utSeen = { id: game.id, b: game.b };
    const fresh = i => seen != null && seen[i] === '.' && game.b[i] !== '.';
    const big = superWinner(game.W) || [],
      own = c => (c === 'X' ? game.x : other(game.x));
    /* geometry: 300x300, boards 96 wide with 6 gaps */
    const bx = k => 3 + (k % 3) * 99,
      by = k => 3 + Math.floor(k / 3) * 99,
      cell = 96 / 3;
    let svg = '';
    for (let k = 0; k < 9; k++) {
      const x0 = bx(k),
        y0 = by(k),
        w = game.W[k],
        on = allowed.includes(k);
      svg += `<rect class="utbg${on ? (can ? ' on' : ' onx') : ''}${w !== '.' ? ' done' : ''}" x="${x0}" y="${y0}" width="96" height="96" rx="10"/>`;
      svg += [
        [x0 + cell, y0 + 8, x0 + cell, y0 + 88],
        [x0 + 2 * cell, y0 + 8, x0 + 2 * cell, y0 + 88],
        [x0 + 8, y0 + cell, x0 + 88, y0 + cell],
        [x0 + 8, y0 + 2 * cell, x0 + 88, y0 + 2 * cell],
      ]
        .map(([a, b2, c, d]) => `<path class="utgl" d="M${a} ${b2}L${c} ${d}"/>`)
        .join('');
      for (let c = 0; c < 9; c++) {
        const i = k * 9 + c,
          ch = game.b[i];
        if (ch === '.') continue;
        const cx = x0 + cell / 2 + (c % 3) * cell,
          cy = y0 + cell / 2 + Math.floor(c / 3) * cell,
          r = 7.5,
          cl = `tm utm ${own(ch)}${fresh(i) ? ' fresh' : ''}${i === game.last ? ' utlast' : ''}`;
        svg +=
          ch === 'X'
            ? `<g class="${cl}"><path pathLength="1" d="M${cx - r} ${cy - r}L${cx + r} ${cy + r}"/><path pathLength="1" style="--d:.17s" d="M${cx + r} ${cy - r}L${cx - r} ${cy + r}"/></g>`
            : `<g class="${cl}"><circle pathLength="1" cx="${cx}" cy="${cy}" r="${r + 1}" transform="rotate(-90 ${cx} ${cy})"/></g>`;
      }
      if (w === 'X' || w === 'O') {
        const cx = x0 + 48,
          cy = y0 + 48,
          r = 30,
          cl = `tm utbig ${own(w)}${big.includes(k) ? ' w' : ''}${seen && ui.g.utW && ui.g.utW[k] === '.' ? ' fresh' : ''}`;
        svg +=
          w === 'X'
            ? `<g class="${cl}"><path pathLength="1" d="M${cx - r} ${cy - r}L${cx + r} ${cy + r}"/><path pathLength="1" style="--d:.17s" d="M${cx + r} ${cy - r}L${cx - r} ${cy + r}"/></g>`
            : `<g class="${cl}"><circle pathLength="1" cx="${cx}" cy="${cy}" r="${r + 4}" transform="rotate(-90 ${cx} ${cy})"/></g>`;
      }
    }
    ui.g.utW = game.W;
    if (big.length) {
      const a = big[0],
        b2 = big[2];
      svg += `<path class="tstrike" pathLength="1" d="M${bx(a) + 48} ${by(a) + 48}L${bx(b2) + 48} ${by(b2) + 48}"/>`;
    }
    const cells = [];
    for (let k = 0; k < 9; k++)
      for (let c = 0; c < 9; c++) {
        const i = k * 9 + c,
          ok = can && allowed.includes(k) && game.b[i] === '.';
        cells.push(
          `<button class="utcell" style="left:${(bx(k) + (c % 3) * cell) / 3}%;top:${(by(k) + Math.floor(c / 3) * cell) / 3}%" ${ok ? `data-act="uttt-go" data-i="${i}"` : 'disabled'} aria-label="Board ${k + 1}, square ${c + 1}"></button>`,
        );
      }
    let cap;
    if (game.status === 'done')
      cap =
        game.winner === 'tie'
          ? '<span class="tcap">It’s a tie!</span>'
          : game.winner === me
            ? '<span class="tcap win">You won!</span>'
            : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
    else if (can) cap = `<span class="tcap go">Your turn · ${myMark}</span>`;
    else cap = `<span class="tcap">Waiting for ${esc(nameOf(opp))}...</span>`;
    const where = k => TIC_TAC_TOE_SPOT[k];
    const note =
      game.status === 'done'
        ? ''
        : can
          ? allowed.length === 1
            ? `Play in the glowing ${where(allowed[0])} board`
            : game.last < 0
              ? 'Your square picks the board they play in next'
              : 'Play in any open board'
          : allowed.length === 1
            ? `They must play in the ${where(allowed[0])} board`
            : 'They can play anywhere';
    const won = p => [...game.W].filter(c => c === (game.x === p ? 'X' : 'O')).length;
    const foot =
      game.status === 'done'
        ? `<div class="tfoot">${rematchButton(game, `<button class="btn" data-act="uttt-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : '';
    return `${head('Super Tic Tac Toe')}<div class="tsc utsc chalk">
      <div class="thud">${ticTacToePlayerBadge(me, 'You', myMark, can, ticTacToePips(me, Math.min(3, won(me))))}<div class="tmid">${cap}<small class="tnote">${note}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), opponentMark, game.status === 'active' && game.turn === opp, ticTacToePips(opp, Math.min(3, won(opp))))}</div>
      <div class="tbw"><div class="tbd utbd"><svg class="tsv" viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${svg}</g></svg><div class="utcells">${cells.join('')}</div></div></div>${foot}</div>`;
  },
  after(game) {
    showRematchToast(game);
    const element = document.querySelector('#view .tsc');
    if (!element) return;
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    element.style.height = Math.max(260, Math.floor(vh - top - pb)) + 'px';
    const w = element.querySelector('.tbw'),
      bd = w && w.querySelector('.tbd');
    if (bd) {
      const rect = w.getBoundingClientRect(),
        k = Math.floor(Math.min(rect.width, rect.height));
      bd.style.width = bd.style.height = k + 'px';
    }
  },
  async act(a, element, game) {
    if (a === 'uttt-start') return this.start();
    if (!game) return;
    if (a === 'uttt-again') {
      await startRematch(game, () =>
        create(
          base('uttt', {
            b: '.'.repeat(81),
            W: '.........',
            next: -1,
            x: other(game.x),
            turn: other(game.x),
            last: -1,
          }),
        ),
      );
      return;
    }
    if (a === 'uttt-go' && game.turn === me && game.status === 'active') {
      const i = +element.dataset.i,
        k = Math.floor(i / 9),
        c = i % 9;
      if (game.b[i] !== '.' || !utAllowed(game).includes(k)) return;
      const ch = game.x === me ? 'X' : 'O',
        b = game.b.slice(0, i) + ch + game.b.slice(i + 1);
      let width = game.W;
      const sm = utSmall(b, k);
      if (TIC_TAC_TOE_LINES.some(l => sm[l[0]] === ch && sm[l[1]] === ch && sm[l[2]] === ch))
        width = width.slice(0, k) + ch + width.slice(k + 1);
      else if (!sm.includes('.')) width = width.slice(0, k) + 'T' + width.slice(k + 1);
      const patch = { b, W: width, last: i, next: c };
      if (superWinner(width)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (!width.includes('.')) {
        const count = p => [...width].filter(x => x === (game.x === p ? 'X' : 'O')).length,
          a1 = count(me),
          a2 = count(other(me));
        patch.status = 'done';
        patch.winner = a1 > a2 ? me : a2 > a1 ? other(me) : 'tie';
      } else patch.turn = other(me);
      await upd(game, patch);
    }
  },
};
