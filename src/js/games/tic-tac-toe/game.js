/* TIC TAC TOE */
const TTT_L = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const tttWin = b => {
  for (const l of TTT_L) if (b[l[0]] !== '.' && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return l;
  return null;
};
/* Pieces are clean rounded strokes that draw in (350ms), the win line draws after (400ms). */
const tttAv = (p, lab, mark, on, pips) =>
  `<div class="tav ${p}${on ? ' on' : ''}"><span class="tring"><b>${ava(p)}</b><i class="tmk">${mark}</i></span><span class="tnm">${lab}</span>${pips}</div>`;
/* first-time hint capsule: shown once per phone, never again */
let TTHINT = null;
const ttHintOn = () => {
  if (TTHINT == null) {
    try {
      TTHINT = localStorage.getItem('gn-hint-ttt') !== '1';
    } catch (_) {
      TTHINT = true;
    }
  }
  return TTHINT;
};
const ttHintDone = () => {
  if (TTHINT === false) return;
  TTHINT = false;
  try {
    localStorage.setItem('gn-hint-ttt', '1');
  } catch (e) {
    report(e);
  }
};
/* best-of-5 series: each game stores the series wins before it; first to 3 takes the series */
function tttSeries(g) {
  const sr = g.series || { n: 1, w: { p1: 0, p2: 0 } },
    w = { p1: (sr.w || {}).p1 || 0, p2: (sr.w || {}).p2 || 0 };
  if (g.status === 'done' && w[g.winner] != null) w[g.winner]++;
  const champ = w.p1 >= 3 ? 'p1' : w.p2 >= 3 ? 'p2' : null;
  return { n: sr.n || 1, w, champ };
}
const TTT_SPOT = [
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
const tttPips = (p, k) =>
  `<span class="tpips ${p}">${[0, 1, 2].map(i => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>`;
/* in-scene status swap without a re-render (keeps the practice hand-off timer untouched) */
function ttSay(txt, cls, ms) {
  const c = document.querySelector('#view .tsc .tcap');
  if (!c) return;
  const old = c.className,
    oh = c.innerHTML;
  c.className = 'tcap ' + (cls || '');
  c.textContent = txt;
  clearTimeout(ui.g.ttSayT);
  if (ms)
    ui.g.ttSayT = setTimeout(() => {
      const c2 = document.querySelector('#view .tsc .tcap');
      if (c2) {
        c2.className = old;
        c2.innerHTML = oh;
      }
    }, ms);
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
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => {
    const sr = tttSeries(g);
    return `Best of 5 · game ${sr.n} · ${nameOf('p1')} ${sr.w.p1}, ${nameOf('p2')} ${sr.w.p2}`;
  },
  view(g) {
    const can = g.status === 'active' && g.turn === me,
      win = tttWin(g.b) || [],
      opp = other(me),
      myM = g.x === me ? 'X' : 'O',
      opM = myM === 'X' ? 'O' : 'X';
    const seen = ui.g.tttSeen && ui.g.tttSeen.id === g.id ? ui.g.tttSeen.b : null;
    ui.g.tttSeen = { id: g.id, b: g.b };
    const fresh = i => seen != null && seen[i] === '.' && g.b[i] !== '.';
    /* grid, marks, win strike (viewBox 300x300) */
    const grid = [
      [100, 16, 100, 284],
      [200, 16, 200, 284],
      [16, 100, 284, 100],
      [16, 200, 284, 200],
    ]
      .map(([a, b, c, d]) => `<path class="tgl" d="M${a} ${b}L${c} ${d}"/>`)
      .join('');
    const marks = [...g.b]
      .map((c, i) => {
        if (c === '.') return '';
        const cx = 50 + (i % 3) * 100,
          cy = 50 + Math.floor(i / 3) * 100,
          own = c === 'X' ? g.x : other(g.x),
          cl = `tm ${own}${fresh(i) ? ' fresh' : ''}${win.includes(i) ? ' w' : ''}${g.status === 'active' && i === g.last && own !== me ? ' lastopp' : ''}`;
        return c === 'X'
          ? `<g class="${cl}"><path pathLength="1" d="M${cx - 26} ${cy - 26}L${cx + 26} ${cy + 26}"/><path pathLength="1" style="--d:.17s" d="M${cx + 26} ${cy - 26}L${cx - 26} ${cy + 26}"/></g>`
          : `<g class="${cl}"><circle pathLength="1" cx="${cx}" cy="${cy}" r="28" transform="rotate(-90 ${cx} ${cy})"/></g>`;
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
        L = Math.hypot(dx, dy),
        ex = (dx / L) * 38,
        ey = (dy / L) * 38;
      strike = `<path class="tstrike${fresh(g.last) ? ' fresh' : ''}" pathLength="1" d="M${P0[0] - ex} ${P0[1] - ey}L${P1[0] + ex} ${P1[1] + ey}"/>`;
    }
    const cells = [...g.b]
      .map(
        (c, i) =>
          `<button class="tcell" ${can && c === '.' ? `data-act="ttt-go" data-i="${i}"` : 'disabled'} aria-label="Square ${i + 1}${c !== '.' ? ', ' + c : ''}"></button>`,
      )
      .join('');
    const ser = tttSeries(g);
    let cap;
    if (g.status === 'done')
      cap = ser.champ
        ? `<span class="tcap ${ser.champ === me ? 'win' : 'lose'} big">${ser.champ === me ? 'You won the series!' : esc(nameOf(ser.champ)) + ' won the series'}</span>`
        : g.winner === 'tie'
          ? '<span class="tcap">Tie game</span>'
          : g.winner === me
            ? '<span class="tcap win">You won!</span>'
            : `<span class="tcap lose">${esc(nameOf(g.winner))} won</span>`;
    else if (can) cap = `<span class="tcap go">Your turn · ${myM}</span>`;
    else cap = `<span class="tcap">Waiting for ${esc(nameOf(opp))}...</span>`;
    const lastOpp = g.status === 'active' && g.last != null && g.b[g.last] !== '.' && g.b[g.last] === opM;
    const note =
      g.status === 'done'
        ? `Best of 5 · ${ser.w[me]}–${ser.w[opp]}`
        : can
          ? lastOpp
            ? `${esc(nameOf(opp))} played ${TTT_SPOT[g.last]}`
            : ttHintOn() && !g.b.replace(/\./g, '')
              ? 'Tap a square. Three in a row wins.'
              : `Best of 5 · game ${ser.n}`
          : `Best of 5 · game ${ser.n}`;
    const nextLbl = ser.champ ? 'New series →' : `Game ${ser.n + 1} →`;
    const foot =
      g.status === 'done'
        ? `<div class="tfoot">${wgAgain(g, `<button class="btn" data-act="ttt-again">${nextLbl}</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : '';
    return `${head('Tic Tac Toe')}<div class="tsc chalk">
        <div class="thud">${tttAv(me, 'You', myM, can, tttPips(me, ser.w[me]))}<div class="tmid">${cap}<small class="tnote${lastOpp && can ? ' opp' : ''}">${note}</small></div>${tttAv(opp, nm(opp), opM, g.status === 'active' && g.turn === opp, tttPips(opp, ser.w[opp]))}</div>
        <div class="tbw"><div class="tbd"><svg class="tsv" viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${grid}${marks}${strike}</g></svg><div class="tcells">${cells}</div></div></div>
        ${foot}
    </div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .tsc');
    if (!sc) return;
    /* fit by measurement: the scene takes the real height under the header; the board is the largest square left */
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
    const w = sc.querySelector('.tbw'),
      bd = w && w.querySelector('.tbd');
    if (bd) {
      const r = w.getBoundingClientRect(),
        k = Math.floor(Math.min(r.width, r.height));
      bd.style.width = bd.style.height = k + 'px';
    }
    if (g.turn === me && g.b.replace(/\./g, '').length) ttHintDone();
    if (ui.g.tttSent && Date.now() - ui.g.tttSent < 900) {
      ttSay('Sent', 'sent', Math.max(100, 800 - (Date.now() - ui.g.tttSent)));
      ui.g.tttSent = 0;
    }
    if (g.status === 'done' && g.winner && g.winner !== 'tie') {
      const av = sc.querySelector(`.tav.${g.winner} .tring`);
      if (av) av.classList.add(tttSeries(g).champ ? 'tchamp' : 'twon');
    }
  },
  async act(a, t, g) {
    if (a === 'ttt-start') return this.start();
    if (!g) return;
    if (a === 'ttt-again') {
      const sr = tttSeries(g),
        series = sr.champ ? { n: 1, w: { p1: 0, p2: 0 } } : { n: sr.n + 1, w: sr.w };
      await wgRematch(g, () => create(base('ttt', { b: '.........', x: other(g.x), turn: other(g.x), series })));
      return;
    }
    if (a === 'ttt-go' && g.turn === me && g.status === 'active') {
      const i = +t.dataset.i;
      if (g.b[i] !== '.') return;
      const ch = g.x === me ? 'X' : 'O',
        b = g.b.slice(0, i) + ch + g.b.slice(i + 1),
        patch = { b, last: i };
      if (tttWin(b)) {
        patch.status = 'done';
        patch.winner = me;
      } else if (
        !b.includes('.') ||
        !TTT_L.some(l => {
          const v = l.map(j => b[j]).filter(c => c !== '.');
          return !v.includes('X') || !v.includes('O');
        })
      ) {
        patch.status = 'done';
        patch.winner = 'tie';
      } else {
        patch.turn = other(me);
        ui.g.tttSent = Date.now();
      }
      await upd(g, patch);
    }
  },
};
