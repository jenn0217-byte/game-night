/* TIC TAC TOE */
const TIC_TAC_TOE_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const ticTacToeWin = b => {
  for (const l of TIC_TAC_TOE_LINES) if (b[l[0]] !== '.' && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return l;
  return null;
};
/* Pieces are clean rounded strokes that draw in (350ms), the win line draws after (400ms). */
const ticTacToePlayerBadge = (p, lab, mark, on, pips) =>
  `<div class="tav ${p}${on ? ' on' : ''}"><span class="tring"><b>${ava(p)}</b><i class="tmk">${mark}</i></span><span class="tnm">${lab}</span>${pips}</div>`;
/* first-time hint capsule: shown once per phone, never again */
let ticTacToeHintState = null;
const ticTacToeHintOn = () => {
  if (ticTacToeHintState == null) {
    ticTacToeHintState = Saved.get('gn-hint-ttt') !== '1';
  }
  return ticTacToeHintState;
};
const ticTacToeHintDone = () => {
  if (ticTacToeHintState === false) return;
  ticTacToeHintState = false;
  Saved.set('gn-hint-ttt', '1');
};
/* best-of-5 series: each game stores the series wins before it; first to 3 takes the series */
function ticTacToeSeries(game) {
  const series = game.series || { n: 1, w: { p1: 0, p2: 0 } },
    w = { p1: (series.w || {}).p1 || 0, p2: (series.w || {}).p2 || 0 };
  if (game.status === 'done' && w[game.winner] != null) w[game.winner]++;
  const champ = w.p1 >= 3 ? 'p1' : w.p2 >= 3 ? 'p2' : null;
  return { n: series.n || 1, w, champ };
}
const TIC_TAC_TOE_SPOT = [
  'top left',
  'top middle',
  'top right',
  'middle left',
  'center',
  'middle right',
  'bottom left',
  'bottom middle',
  'bottom right',
];
const ticTacToePips = (p, k) =>
  `<span class="tpips ${p}">${[0, 1, 2].map(i => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>`;
/* in-scene status swap without a re-render (keeps the practice hand-off timer untouched) */
function ticTacToeSay(txt, cls, ms) {
  const element = document.querySelector('#view .tsc .tcap');
  if (!element) return;
  const old = element.className,
    html = element.innerHTML;
  element.className = 'tcap ' + (cls || '');
  element.textContent = txt;
  clearTimeout(ui.g.ttSayT);
  if (ms)
    ui.g.ttSayT = setTimeout(() => {
      const element = document.querySelector('#view .tsc .tcap');
      if (element) {
        element.className = old;
        element.innerHTML = html;
      }
    }, ms);
}

/* an X or O drawn like a glossy sticker: a dark edge, the color, a light shine. New ones draw themselves */
function ticTacToeMark(c, x, y, r, cl, seat) {
  const look = seat && window.gameLook(seat, 'xo'),
    bought = lines => (look ? GameItems.xo(look.d, lines, r < 12 ? 4.4 : 15, look.col) : ''),
    paint = look ? ` style="--mark:${look.col}"` : '';
  if (c === 'O') {
    const ring = name =>
      `<circle class="${name}" pathLength="1" cx="${x}" cy="${y}" r="${r}" transform="rotate(-90 ${x} ${y})"/>`;
    const a = r * 1.07;
    return `<g class="${cl}"${paint}>${ring('xo-edge')}${ring('xo-fill')}<path class="xo-shine" d="M${x - a * 0.92} ${y - a * 0.39}A${a} ${a} 0 0 1 ${x - a * 0.26} ${y - a * 0.966}"/>${bought([GameItems.ringPath(x, y, r)])}</g>`;
  }
  const cross = name =>
    `<path class="${name}" pathLength="1" d="M${x - r} ${y - r}L${x + r} ${y + r}"/><path class="${name}" pathLength="1" style="--d:.17s" d="M${x + r} ${y - r}L${x - r} ${y + r}"/>`;
  const up = r * 0.1;
  return `<g class="${cl}"${paint}>${cross('xo-edge')}${cross('xo-fill')}<path class="xo-shine" d="M${x - r} ${y - r - up}L${x - r * 0.45} ${y - r * 0.45 - up}M${x + r - up} ${y - r - up}L${x + r * 0.45} ${y - r * 0.45 - up}"/>${bought([`M${x - r} ${y - r}L${x + r} ${y + r}`, `M${x + r} ${y - r}L${x - r} ${y + r}`])}</g>`;
}

G.ttt = {
  title: 'Tic Tac Toe',
  blurb: 'Three in a row. Quick and classic.',
  modal() {
    return `<h2>New Tic Tac Toe</h2><p class="sub">You’re X and you go first. Get three in a row.</p>${startRow('ttt')}`;
  },
  async start() {
    await create(base('ttt', { b: '.........', x: me, turn: me, series: { n: 1, w: { p1: 0, p2: 0 } } }));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => {
    const sr = ticTacToeSeries(game);
    return `Best of 5 · game ${sr.n} · ${nameOf('p1')} ${sr.w.p1}, ${nameOf('p2')} ${sr.w.p2}`;
  },
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      win = ticTacToeWin(game.b) || [],
      opp = other(me),
      myMark = game.x === me ? 'X' : 'O',
      opponentMark = myMark === 'X' ? 'O' : 'X';
    const seen = ui.g.tttSeen && ui.g.tttSeen.id === game.id ? ui.g.tttSeen.b : null;
    ui.g.tttSeen = { id: game.id, b: game.b };
    const fresh = i => seen != null && seen[i] === '.' && game.b[i] !== '.';
    /* grid, marks, win strike (viewBox 300x300) */
    const grid = [
      [100, 16, 100, 284],
      [200, 16, 200, 284],
      [16, 100, 284, 100],
      [16, 200, 284, 200],
    ]
      .map(([a, b, c, d]) => `<path class="tgl" d="M${a} ${b}L${c} ${d}"/>`)
      .join('');
    const marks = [...game.b]
      .map((c, i) => {
        if (c === '.') return '';
        const cx = 50 + (i % 3) * 100,
          cy = 50 + Math.floor(i / 3) * 100,
          own = c === 'X' ? game.x : other(game.x),
          cl = `tm ${own}${fresh(i) ? ' fresh' : ''}${win.includes(i) ? ' w' : ''}${game.status === 'active' && i === game.last && own !== me ? ' lastopp' : ''}`;
        return ticTacToeMark(c, cx, cy, c === 'X' ? 26 : 28, cl, own);
      })
      .join('');
    let strike = '';
    if (win.length) {
      const a = win[0],
        b = win[2],
        P0 = [50 + (a % 3) * 100, 50 + Math.floor(a / 3) * 100],
        P1 = [50 + (b % 3) * 100, 50 + Math.floor(b / 3) * 100],
        dx = P1[0] - P0[0],
        dy = P1[1] - P0[1],
        distance = Math.hypot(dx, dy),
        ex = (dx / distance) * 38,
        ey = (dy / distance) * 38;
      strike = `<path class="tstrike${fresh(game.last) ? ' fresh' : ''}" pathLength="1" d="M${P0[0] - ex} ${P0[1] - ey}L${P1[0] + ex} ${P1[1] + ey}"/>`;
    }
    const cells = [...game.b]
      .map(
        (c, i) =>
          `<button class="tcell" ${can && c === '.' ? `data-act="ttt-go" data-i="${i}"` : 'disabled'} aria-label="Square ${i + 1}${c !== '.' ? ', ' + c : ''}"></button>`,
      )
      .join('');
    const ser = ticTacToeSeries(game);
    let cap;
    if (game.status === 'done')
      cap = ser.champ
        ? `<span class="tcap ${ser.champ === me ? 'win' : 'lose'} big">${ser.champ === me ? 'You won the series!' : esc(nameOf(ser.champ)) + ' won the series!'}</span>`
        : game.winner === 'tie'
          ? '<span class="tcap">It’s a tie!</span>'
          : game.winner === me
            ? '<span class="tcap win">You won!</span>'
            : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
    else if (can) cap = `<span class="tcap go">Your turn · ${myMark}</span>`;
    else cap = `<span class="tcap">${esc(nameOf(opp))}’s turn</span>`;
    const lastOpponent =
      game.status === 'active' && game.last != null && game.b[game.last] !== '.' && game.b[game.last] === opponentMark;
    const note =
      game.status === 'done'
        ? `Best of 5 · ${ser.w[me]}–${ser.w[opp]}`
        : can
          ? lastOpponent
            ? `${esc(nameOf(opp))} played ${TIC_TAC_TOE_SPOT[game.last]}`
            : ticTacToeHintOn() && !game.b.replace(/\./g, '')
              ? 'Tap a square. Three in a row wins.'
              : `Best of 5 · game ${ser.n}`
          : `Best of 5 · game ${ser.n}`;
    const nextLabel = ser.champ ? 'New series →' : `Game ${ser.n + 1} →`;
    const foot =
      game.status === 'done'
        ? `<div class="tfoot">${rematchButton(game, `<button class="btn" data-act="ttt-again">${nextLabel}</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : '';
    return `${head('Tic Tac Toe')}<div class="tsc chalk">
        <div class="thud">${ticTacToePlayerBadge(me, 'You', myMark, can, ticTacToePips(me, ser.w[me]))}<div class="tmid">${cap}<small class="tnote${lastOpponent && can ? ' opp' : ''}">${note}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), opponentMark, game.status === 'active' && game.turn === opp, ticTacToePips(opp, ser.w[opp]))}</div>
        <div class="tbw"><div class="tbd"><svg class="tsv" viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${grid}${marks}${strike}</g></svg><div class="tcells">${cells}</div></div></div>
        ${foot}
    </div>`;
  },
  after(game) {
    showRematchToast(game);
    const element = document.querySelector('#view .tsc');
    if (!element) return;
    /* fit by measurement: the scene takes the real height under the header; the board is the largest square left */
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    element.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
    const w = element.querySelector('.tbw'),
      bd = w && w.querySelector('.tbd');
    if (bd) {
      const rect = w.getBoundingClientRect(),
        k = Math.floor(Math.min(rect.width, rect.height));
      bd.style.width = bd.style.height = k + 'px';
    }
    if (game.turn === me && game.b.replace(/\./g, '').length) ticTacToeHintDone();
    if (ui.g.tttSent && Date.now() - ui.g.tttSent < 900) {
      ticTacToeSay('Sent', 'sent', Math.max(100, 800 - (Date.now() - ui.g.tttSent)));
      ui.g.tttSent = 0;
    }
    if (game.status === 'done' && game.winner && game.winner !== 'tie') {
      const av = element.querySelector(`.tav.${game.winner} .tring`);
      if (av) av.classList.add(ticTacToeSeries(game).champ ? 'tchamp' : 'twon');
    }
  },
  async act(a, element, game) {
    if (a === 'ttt-start') return this.start();
    if (!game) return;
    if (a === 'ttt-again') {
      const sr = ticTacToeSeries(game),
        series = sr.champ ? { n: 1, w: { p1: 0, p2: 0 } } : { n: sr.n + 1, w: sr.w };
      await startRematch(game, () =>
        create(base('ttt', { b: '.........', x: other(game.x), turn: other(game.x), series })),
      );
      return;
    }
    if (a === 'ttt-go' && game.turn === me && game.status === 'active') {
      const i = +element.dataset.i;
      if (game.b[i] !== '.') return;
      const ch = game.x === me ? 'X' : 'O',
        b = game.b.slice(0, i) + ch + game.b.slice(i + 1),
        patch = { b, last: i };
      if (ticTacToeWin(b)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (
        !b.includes('.') ||
        !TIC_TAC_TOE_LINES.some(l => {
          const v = l.map(j => b[j]).filter(c => c !== '.');
          return !v.includes('X') || !v.includes('O');
        })
      ) {
        patch.status = 'done';
        patch.winner = 'tie';
      } else {
        patch.turn = other(me);
        if (!game.bot) ui.g.tttSent = Date.now();
      }
      await upd(game, patch);
    }
  },
};
