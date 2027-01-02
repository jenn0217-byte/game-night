/* MEMORY MATCH (take turns flipping two; a match scores and you go again) */
const MM_FACES = ['🍓', '🐙', '🌵', '🦊', '🍩', '🚀', '🌈', '🐢', '🎈', '🍉', '🦄', '🌻', '🐝', '🎸', '🍕'];
const MM_PICS = Array.from({ length: 24 }, (_, i) => 'mm' + String(i).padStart(2, '0')).filter(
  k => (window.GameArt || {})[k],
);
const mmFace = card => ((window.GameArt || {})[card] ? `<img src="${GameArt[card]}" alt="" draggable="false">` : card);
function mmDeal(n) {
  n = [6, 8, 10].includes(+n) ? +n : 10;
  const picks = shuffle((MM_PICS.length >= n ? MM_PICS : MM_FACES).slice()).slice(0, n);
  return shuffle([...picks, ...picks]);
}
const MM_SIZES = {
  6: { label: 'Easy · 12', note: '12 cards, 6 pairs. A quick, easy game.' },
  8: { label: 'Medium · 16', note: '16 cards, 8 pairs.' },
  10: { label: 'Classic · 20', note: '20 cards, 10 pairs. The full game.' },
};
function mmOpt() {
  if (!ui.opt.memory) {
    let o = { n: '8', peek: '1' };
    attempt(() => {
      const v = JSON.parse(Saved.get('gn-mm-opt') || 'null');
      if (v && MM_SIZES[v.n]) o = { n: String(v.n), peek: v.peek === '0' ? '0' : '1' };
    });
    ui.opt.memory = o;
  }
  return ui.opt.memory;
}
const MM_PEEKED = new Map();
const MM_TRAY = new Set(); // the won pictures already on a side of the tray: only a new one pops in
function mmTrayPic(game, f) {
  const k = game.id + f,
    fresh = !MM_TRAY.has(k);
  MM_TRAY.add(k);
  return `<i${fresh ? ' class="new"' : ''}>${mmFace(f)}</i>`;
}
/* what every card showed last and since when: the page is drawn again after each move, and only a card that
   changed may turn. A page drawn in the middle of a turn goes on where the card was. */
const MEMORY_SHOWN = new Map();
const MEMORY_TURN_MS = 480;
function memoryCardMove(game, i, shows) {
  if (!MEMORY_SHOWN.has(game.id)) MEMORY_SHOWN.set(game.id, []);
  const cards = MEMORY_SHOWN.get(game.id),
    was = cards[i];
  if (!was) cards[i] = { shows, from: shows, since: 0 };
  else if (was.shows !== shows) cards[i] = { shows, from: was.shows, since: Date.now() };
  const { from, since } = cards[i],
    gone = Date.now() - since;
  if (gone >= MEMORY_TURN_MS) return { name: '', style: '' };
  const name = shows === 'back' ? ' turns-back' : from === 'back' ? ' turns-up' : shows === 'won' ? ' is-won' : '';
  return { name, style: `style="--gone:-${gone}ms"` };
}
const MEMORY_PEEK_MS = 3000;
function mmPeekOn(game) {
  if (!game.peek || game.status !== 'active') return false;
  let t = MM_PEEKED.get(game.id);
  if (t == null) {
    // one peek per game, also after a reload
    let a = Saved.json('gn-mm-peeked', []);
    if (!Array.isArray(a)) a = [];
    if (a.includes(game.id)) t = 0;
    else {
      t = Date.now() + MEMORY_PEEK_MS;
      a.push(game.id);
      attempt(() => Saved.set('gn-mm-peeked', JSON.stringify(a.slice(-40))));
    }
    MM_PEEKED.set(game.id, t);
  }
  return Date.now() < t;
}
G.memory = {
  title: 'Memory Match',
  blurb: 'Flip two cards. Find a pair, keep it and go again.',
  modal() {
    const o = mmOpt();
    return `<h2>New Memory Match</h2><p class="sub">Flip two cards. A pair is yours and you go again. You go first.</p>
    <div class="field"><span class="lbl">Cards</span>${optChips(
      'memory',
      'n',
      Object.entries(MM_SIZES).map(([k, v]) => [k, v.label]),
      o.n,
    )}<p class="sub" style="margin:6px 0 0">${MM_SIZES[o.n].note}</p></div>
    <div class="field"><span class="lbl">Peek first</span>${optChips(
      'memory',
      'peek',
      [
        ['1', 'Yes'],
        ['0', 'No'],
      ],
      o.peek,
    )}<p class="sub" style="margin:6px 0 0">${o.peek === '1' ? 'Every card shows face up for 3 seconds when the game opens.' : 'Cards start face down.'}</p></div>${startRow('memory')}`;
  },
  async start() {
    const o = mmOpt();
    Saved.set('gn-mm-opt', JSON.stringify(o));
    const x = { cards: mmDeal(o.n), got: {}, up: [], turn: me, miss: null };
    if (o.peek === '1') x.peek = 1;
    await create(base('memory', x));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => {
    const c = p => Object.values(game.got || {}).filter(x => x === p).length / 2;
    return `${nameOf('p1')} ${c('p1')} · ${nameOf('p2')} ${c('p2')}`;
  },
  view(game) {
    const opp = other(me),
      can = game.status === 'active' && game.turn === me,
      got = game.got || {},
      up = game.up || [],
      cnt = p => Object.values(got).filter(x => x === p).length / 2;
    const mk = game.miss ? game.miss.k : 0;
    if (game.miss && (!ui.g.mmMiss || ui.g.mmMiss.k !== mk)) {
      ui.g.mmMiss = { k: mk, until: Date.now() + (ui.g.mmMiss ? 1500 : 0) };
    }
    const showMiss = game.miss && ui.g.mmMiss && Date.now() < ui.g.mmMiss.until ? game.miss.c : [];
    const peeking = mmPeekOn(game);
    const cards = game.cards
      .map((card, i) => {
        const open = got[i] || up.includes(i) || showMiss.includes(i) || peeking,
          ok = can && !open && up.length < 2;
        const move = memoryCardMove(game, i, got[i] ? 'won' : open ? 'up' : 'back');
        return `<button ${move.style} class="mmc${move.name}${open ? ' open' : ''}${got[i] ? ' got ' + got[i] : ''}${showMiss.includes(i) ? ' miss' : ''}" ${ok ? `data-act="memory-flip" data-i="${i}"` : 'disabled'} aria-label="${open ? (card.startsWith('mm') ? 'Picture' : card) : 'Card'}"><span class="mmin"><span class="mmb"></span><span class="mmf">${mmFace(card)}</span></span></button>`;
      })
      .join('');
    let cap;
    if (game.status === 'done')
      cap =
        game.winner === 'tie'
          ? '<span class="tcap">It’s a tie!</span>'
          : game.winner === me
            ? '<span class="tcap win">You won!</span>'
            : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
    else
      cap = can
        ? `<span class="tcap go">${up.length === 1 ? 'Flip one more' : 'Your turn'}</span>`
        : `<span class="tcap">${esc(nameOf(opp))}’s turn</span>`;
    if (peeking) cap = '<span class="tcap go">Look closely...</span>';
    const note = peeking
      ? 'Remember where the pairs are'
      : game.status === 'done'
        ? `${cnt(me)} ${cnt(me) === 1 ? 'pair' : 'pairs'} to ${cnt(opp)}`
        : game.lastPair && game.lastPair.by === me && can
          ? 'A match! Go again'
          : game.miss && game.miss.by === opp && can
            ? 'No match for them. Your turn'
            : can
              ? 'Flip two cards to find a pair'
              : '';
    const foot =
      game.status === 'done'
        ? `<div class="tfoot">${rematchButton(game, '<button class="btn" data-act="memory-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : '';
    const won = p =>
      `<div class="mmwon ${p}">${[
        ...new Set(
          Object.keys(got)
            .filter(i => got[i] === p)
            .map(i => game.cards[i]),
        ),
      ]
        .map(f => mmTrayPic(game, f))
        .join('')}</div>`;
    return `${head('Memory Match')}<div class="tsc mmsc"><div class="thud">${ticTacToePlayerBadge(me, 'You', '', can, `<span class="mcsc1">${cnt(me)}</span>`)}<div class="tmid">${cap}<small class="tnote">${note}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', game.status === 'active' && game.turn === opp, `<span class="mcsc1">${cnt(opp)}</span>`)}</div>
      <div class="mmtray">${won(me)}${won(opp)}</div>
      <div class="mmbw"><div class="mmgrid mmn${game.cards.length}${peeking ? ' mmpeek' : ''}${up.length || showMiss.length ? ' two' : ''}">${cards}</div>${peeking ? '<div class="mmpeekbar"><i></i></div>' : ''}</div>${foot}</div>`;
  },
  after(game) {
    showRematchToast(game);
    const element = document.querySelector('#view .mmsc');
    if (!element) return;
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    element.style.height = Math.max(380, Math.floor(vh - top - pb)) + 'px';
    const bw = element.querySelector('.mmbw'),
      gr = element.querySelector('.mmgrid');
    if (bw && gr) {
      const rect = bw.getBoundingClientRect(),
        columns = game.cards.length === 12 ? 3 : 4,
        rows = Math.ceil(game.cards.length / columns),
        ar = (rows * 1.25) / columns,
        w = Math.min(
          rect.width - 24,
          (rect.height - 18 - 8 * rows) / ar + 30,
          game.cards.length < 20 ? Math.max(300, rect.width * 0.97) : 1e9,
        );
      gr.style.width = w + 'px';
      // on a tall phone the cards grow as tall as playing cards instead of leaving empty bands
      const gap = parseFloat(getComputedStyle(gr).rowGap) || 0,
        cardWidth = (w - gap * (columns - 1)) / columns,
        most = (rect.height - 60 - gap * (rows - 1)) / rows / cardWidth;
      gr.style.setProperty('--tall', Math.max(1.25, Math.min(1.42, most)).toFixed(3));
    }
    if (game.peek && !ui.g.mmPkT) {
      const t = MM_PEEKED.get(game.id);
      if (t && Date.now() < t)
        ui.g.mmPkT = setTimeout(
          () => {
            ui.g.mmPkT = 0;
            render();
          },
          t - Date.now() + 30,
        );
    }
    if (ui.g.mmMiss && Date.now() < ui.g.mmMiss.until && !ui.g.mmT) {
      ui.g.mmT = setTimeout(
        () => {
          ui.g.mmT = 0;
          render();
        },
        ui.g.mmMiss.until - Date.now() + 30,
      );
    }
  },
  async act(a, element, game) {
    if (a === 'memory-start') return this.start();
    if (!game) return;
    if (a === 'memory-again') {
      const x = { cards: mmDeal(game.cards.length / 2), got: {}, up: [], turn: other(game.by), miss: null };
      if (game.peek) x.peek = 1;
      await startRematch(game, () => create(base('memory', x)));
      return;
    }
    if (a !== 'memory-flip' || game.status !== 'active' || game.turn !== me || mmPeekOn(game)) return;
    const i = +element.dataset.i,
      up = game.up || [],
      got = game.got || {};
    if (got[i] || up.includes(i) || up.length >= 2) return;
    playEffect('thwip', { vol: 0.6 });
    if (!up.length) {
      ui.g.mmMiss = null;
      await upd(game, { up: [i], miss: null });
      return;
    }
    const j = up[0];
    if (game.cards[i] === game.cards[j]) {
      const ng = { ...got, [i]: me, [j]: me },
        patch = { got: ng, up: [], miss: null, lastPair: { by: me, k: Date.now() } };
      playEffect('pop');
      hitFeel('light');
      if (Object.keys(ng).length === game.cards.length) {
        const c = p => Object.values(ng).filter(x => x === p).length;
        patch.status = 'done';
        patch.winner = c('p1') > c('p2') ? 'p1' : c('p1') < c('p2') ? 'p2' : 'tie';
      }
      await upd(game, patch);
    } else {
      ui.g.mmMiss = { k: -1, until: Date.now() + 1500 };
      const time = Date.now();
      ui.g.mmMiss.k = time;
      await upd(game, { up: [], miss: { k: time, by: me, c: [j, i] }, turn: other(me), lastPair: null });
    }
  },
};

RULES['memory'] = [
  'Most pairs wins',
  'Flip two cards on your turn.',
  'A pair is yours, and you go again.',
  'No match: the cards flip back and it is their turn. Remember where they were!',
  'Want it easier? Pick 12 cards and Peek first when you start a new game.',
];
