/* BINGO (each has a card, take turns calling two balls, daub, first to the pattern calls BINGO) */
const BINGO_PATTERNS = {
  line: { n: 'Any line', d: 'A full row, column or diagonal' },
  corners: { n: 'Four corners', d: 'All four corner squares' },
  x: { n: 'Big X', d: 'Both diagonals' },
  full: { n: 'Blackout', d: 'Every square on the card' },
};
const BINGO_COLOR = ['#FF3B5C', '#DB7600', '#1C9A5C', '#1F8BFF', '#9B5CFF'],
  BINGO_LETTERS = 'BINGO';
const bingoLetter = n => BINGO_LETTERS[Math.floor((n - 1) / 15)];
function bingoCard() {
  const c = [];
  for (let col = 0; col < 5; col++) {
    const pool = [];
    for (let n = col * 15 + 1; n <= col * 15 + 15; n++) pool.push(n);
    const sp = shuffle(pool) || pool;
    for (let r = 0; r < 5; r++) c[r * 5 + col] = sp[r];
  }
  c[12] = 0;
  return c;
}
function bingoLines(pat) {
  const list = [];
  if (pat === 'corners') return [[0, 4, 20, 24]];
  if (pat === 'x') return [[0, 6, 12, 18, 24, 4, 8, 16, 20]];
  if (pat === 'full') return [[...Array(25).keys()]];
  for (let r = 0; r < 5; r++) list.push([0, 1, 2, 3, 4].map(c => r * 5 + c));
  for (let c = 0; c < 5; c++) list.push([0, 1, 2, 3, 4].map(r => r * 5 + c));
  list.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  return list;
}
function bingoDaub(game, p) {
  const s = game['d' + p] || '';
  return i => i === 12 || s[i] === '1';
}
function bingoCalled(game) {
  return new Set(game.balls || []);
}
/* how close: fewest squares still needed for any line, counting only called-and-daubed squares as done */
function bingoNeed(game, p, daubOnly) {
  const card = game.cards[p],
    called = bingoCalled(game),
    dd = bingoDaub(game, p);
  let best = 99;
  for (const l of bingoLines(game.pat)) {
    let n = 0;
    for (const i of l) {
      const ok = i === 12 || (daubOnly ? dd(i) && called.has(card[i]) : called.has(card[i]));
      if (!ok) n++;
    }
    best = Math.min(best, n);
  }
  return best;
}
function bingoAuto() {
  return Saved.get('gn-bingo-auto') === '1';
}
G.bingo = {
  title: 'Bingo',
  blurb: 'Your own card. Take turns calling balls. First to shout BINGO wins.',
  modal() {
    const bingo = ui.opt.bingo || (ui.opt.bingo = { pat: 'line' });
    return `<h2>New Bingo</h2><div class="field"><span class="lbl">Win with</span>${optChips(
      'bingo',
      'pat',
      Object.entries(BINGO_PATTERNS).map(([k, v]) => [k, v.n]),
      bingo.pat,
    )}</div><p class="sub">${BINGO_PATTERNS[bingo.pat].d}. You each get your own card and take turns calling two balls. Mark your numbers, then tap BINGO.</p>${startRow('bingo')}`;
  },
  async start() {
    const bingo = ui.opt.bingo || { pat: 'line' };
    const deck = shuffle([...Array(75).keys()].map(i => i + 1));
    await create(
      base('bingo', {
        pat: bingo.pat || 'line',
        cards: { p1: bingoCard(), p2: bingoCard() },
        deck,
        balls: [],
        turn: me,
        dp1: '',
        dp2: '',
      }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `${(game.balls || []).length} balls called · ${BINGO_PATTERNS[game.pat].n}`,
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      opp = other(me),
      card = game.cards[me],
      called = bingoCalled(game),
      dd = bingoDaub(game, me),
      auto = bingoAuto(),
      balls = game.balls || [];
    const needMe = bingoNeed(game, me, true),
      needOpponent = bingoNeed(game, opp, true),
      ready = game.status === 'active' && needMe === 0;
    const lines = bingoLines(game.pat),
      nearSet = new Set();
    if (game.status === 'active')
      for (const line of lines) {
        const miss = line.filter(i => !(dd(i) && (i === 12 || called.has(card[i]))));
        if (miss.length === 1) line.forEach(i => nearSet.add(i));
      }
    const winLine =
      game.status === 'done' && game.winner === me
        ? lines.find(line => line.every(i => dd(i) && (i === 12 || called.has(card[i])))) || []
        : [];
    /* new balls keep rolling when the page is drawn again while they do */
    const roll =
      ui.g.bgSeen && ui.g.bgSeen.id === game.id
        ? ui.g.bgSeen
        : { id: game.id, n: balls.length, from: balls.length, at: 0 };
    if (roll.n !== balls.length) Object.assign(roll, { from: roll.n, n: balls.length, at: Date.now() });
    ui.g.bgSeen = roll;
    const rolledFor = Date.now() - roll.at,
      seen = rolledFor < 700 ? roll.from : balls.length;
    const head5 = BINGO_LETTERS.split('')
      .map((L, i) => `<b style="background:${BINGO_COLOR[i]}">${L}</b>`)
      .join('');
    const look = window.gameLook(me, 'stamp'),
      stamp = GameItems.stamp(look && { st: look.d, col: look.col });
    const sq = card
      .map((n, i) => {
        const isC = n === 0 || called.has(n),
          dab = dd(i) && (i === 12 || called.has(n)),
          hot = isC && !dab && game.status === 'active';
        return `<button class="bgsq${dab ? ' dab' : ''}${hot ? ' hot' : ''}${winLine.includes(i) ? ' win' : ''}${nearSet.has(i) ? ' near' : ''}${n === 0 ? ' free' : ''}" style="--rot:${(i * 47) % 360}deg${winLine.includes(i) ? `;--k:${winLine.indexOf(i)}` : ''}" ${game.status === 'active' && !dab && n !== 0 ? `data-act="bingo-daub" data-i="${i}"` : 'disabled'} aria-label="${n === 0 ? 'Free space' : bingoLetter(n) + ' ' + n}${dab ? ', marked' : ''}">${dab ? `<i class="dab${stamp.cls}" style="${stamp.css}" aria-hidden="true"></i>` : ''}<span class="bgn">${n === 0 ? 'FREE' : n}</span></button>`;
      })
      .join('');
    const last = balls
      .slice(-6)
      .reverse()
      .map(
        (ball, i) =>
          `<span class="bgball${i === 0 ? ' big' : ''}${balls.length - 1 - i >= seen ? ' new' : ''}" style="--c:${BINGO_COLOR[Math.floor((ball - 1) / 15)]}"><small>${bingoLetter(ball)}</small>${ball}</span>`,
      )
      .join('');
    /* their card as a mini map: how close they are */
    const oc = game.cards[opp],
      od = bingoDaub(game, opp),
      mini = oc.map((n, i) => `<i class="${od(i) && (i === 12 || called.has(n)) ? 'on' : ''}"></i>`).join('');
    let cap;
    if (game.status === 'done')
      cap =
        game.winner === me
          ? '<span class="tcap win">You won!</span>'
          : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
    else if (ready) cap = '<span class="tcap go">You have bingo! Tap it</span>';
    else if (can) cap = '<span class="tcap go">Your turn · call 2 balls</span>';
    else cap = `<span class="tcap">${esc(nameOf(opp))} calls next</span>`;
    const near = n => (n === 0 ? 'BINGO!' : n === 1 ? '1 away!' : n + ' to go');
    const ctl =
      game.status !== 'active'
        ? `<div class="tfoot">${rematchButton(game, '<button class="btn" data-act="bingo-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : `<div class="bgctl"><button class="bgcall" ${can ? 'data-act="bingo-call"' : 'disabled'}>${can ? 'Call 2 balls' : 'Their turn to call'}</button><button class="bgshout${ready ? ' ready' : ''}" ${ready ? 'data-act="bingo-shout"' : 'disabled'}>BINGO!</button></div>
        <label class="bgauto"><input type="checkbox" data-act="bingo-auto" ${auto ? 'checked' : ''}> Auto-mark my numbers</label>`;
    return `${head('Bingo')}<div class="tsc bgsc">
      <div class="thud">${ticTacToePlayerBadge(me, 'You', '', can, `<span class="bgnear${needMe <= 1 ? ' hot' : ''}">${near(needMe)}</span>`)}<div class="tmid">${cap}<small class="tnote">${BINGO_PATTERNS[game.pat].n} · ${balls.length} of 75 called</small></div>
        <div class="tav ${opp}${game.status === 'active' && game.turn === opp ? ' on' : ''}"><span class="tring"><b>${ava(opp)}</b></span><span class="tnm">${nameHtml(opp)}</span><span class="bgmini" aria-label="${esc(nameOf(opp))}'s card">${mini}</span><span class="bgnear${needOpponent <= 1 ? ' hot' : ''}">${near(needOpponent)}</span></div></div>
      <div class="bgrail${rolledFor < 700 ? ' rolls' : ''}" style="--gone:-${Math.min(rolledFor, 700)}ms">${last || '<span class="bgempty">No balls yet</span>'}</div>
      <div class="bgcard"><div class="bghd">${head5}</div><div class="bggrid">${sq}</div></div>${ctl}</div>`;
  },
  after(game) {
    showRematchToast(game);
    {
      const element = document.querySelector('#view .tsc.bgsc');
      if (element) {
        const viewport = window.visualViewport,
          vh = viewport ? viewport.height : innerHeight,
          top = element.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        element.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
      }
    }
    /* auto-mark: mark my called numbers as soon as I see them (my own field only, so no clash with theirs) */
    if (game.status === 'active' && bingoAuto()) {
      const card = game.cards[me],
        called = bingoCalled(game),
        parts = (game['d' + me] || '').padEnd(25, '0').split('');
      let ch = false;
      card.forEach((n, i) => {
        if (n && called.has(n) && parts[i] !== '1') {
          parts[i] = '1';
          ch = true;
        }
      });
      if (ch && !ui.g.bgAutoBusy) {
        ui.g.bgAutoBusy = 1;
        store.update(game.id, { ['d' + me]: parts.join('') }).finally(() => {
          ui.g.bgAutoBusy = 0;
        });
      }
    }
    const element = document.querySelector('#view .bgball.big.new');
    if (element && ui.g.bgSeen.heard !== ui.g.bgSeen.n) {
      ui.g.bgSeen.heard = ui.g.bgSeen.n;
      playSound('ding');
    }
  },
  async act(action, element, game) {
    if (action === 'bingo-start') return this.start();
    if (action === 'bingo-auto') {
      attempt(() => Saved.set('gn-bingo-auto', element.checked ? '1' : '0'));
      render();
      return;
    }
    if (!game) return;
    if (action === 'bingo-again') {
      await startRematch(game, () => {
        ui.opt.bingo = { pat: game.pat };
        const deck = shuffle([...Array(75).keys()].map(i => i + 1));
        return create(
          base('bingo', {
            pat: game.pat,
            cards: { p1: bingoCard(), p2: bingoCard() },
            deck,
            balls: [],
            turn: other(game.turn === me ? me : other(me)),
            dp1: '',
            dp2: '',
          }),
        );
      });
      return;
    }
    if (game.status !== 'active') return;
    if (action === 'bingo-daub') {
      const i = +element.dataset.i,
        parts = (game['d' + me] || '').padEnd(25, '0').split('');
      if (parts[i] === '1') return;
      if (!bingoCalled(game).has(game.cards[me][i])) {
        element.classList.remove('no');
        void element.offsetWidth;
        element.classList.add('no');
        playEffect('tick', { pitch: 0.6 });
        toast(`${bingoLetter(game.cards[me][i])} ${game.cards[me][i]} hasn't been called yet`);
        return;
      }
      parts[i] = '1';
      playEffect('thup');
      navigator.vibrate(12);
      await store.update(game.id, { ['d' + me]: parts.join('') });
      return;
    }
    if (action === 'bingo-call' && game.turn === me) {
      const balls = [...(game.balls || [])],
        deck = game.deck || [];
      for (let k = 0; k < 2 && balls.length < 75; k++) balls.push(deck[balls.length]);
      const patch = { balls, turn: other(me) };
      if (
        balls.length >= 75 &&
        bingoNeed({ ...game, balls }, me, false) > 0 &&
        bingoNeed({ ...game, balls }, other(me), false) > 0
      ) {
        patch.status = 'done';
        patch.winner = 'tie';
      }
      await upd(game, patch);
      return;
    }
    if (action === 'bingo-shout' && bingoNeed(game, me, true) === 0) {
      await store.update(game.id, { status: 'done', winner: me });
      return;
    }
  },
};
