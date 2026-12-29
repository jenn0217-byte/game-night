/* MEMORY MATCH (take turns flipping two; a match scores and you go again) */
const MM_FACES = ['🍓', '🐙', '🌵', '🦊', '🍩', '🚀', '🌈', '🐢', '🎈', '🍉', '🦄', '🌻', '🐝', '🎸', '🍕'];
const MM_PICS = Array.from({ length: 24 }, (_, i) => 'mm' + String(i).padStart(2, '0')).filter(
  k => (window.GameArt || {})[k],
);
const mmFace = f => ((window.GameArt || {})[f] ? `<img src="${GameArt[f]}" alt="" draggable="false">` : f);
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
    try {
      const v = JSON.parse(Saved.get('gn-mm-opt') || 'null');
      if (v && MM_SIZES[v.n]) o = { n: String(v.n), peek: v.peek === '0' ? '0' : '1' };
    } catch (e) {
      report(e);
    }
    ui.opt.memory = o;
  }
  return ui.opt.memory;
}
const MM_PEEKED = new Map();
const MM_TRAY = new Set(); // the won pictures already on a side of the tray: only a new one pops in
function mmTrayPic(g, f) {
  const k = g.id + f,
    fresh = !MM_TRAY.has(k);
  MM_TRAY.add(k);
  return `<i${fresh ? ' class="new"' : ''}>${mmFace(f)}</i>`;
}
const MM_PEEK_MS = 3000;
function mmPeekOn(g) {
  if (!g.peek || g.status !== 'active') return false;
  let t = MM_PEEKED.get(g.id);
  if (t == null) {
    // one peek per game, also after a reload
    let a = Saved.json('gn-mm-peeked', []);
    if (!Array.isArray(a)) a = [];
    if (a.includes(g.id)) t = 0;
    else {
      t = Date.now() + MM_PEEK_MS;
      a.push(g.id);
      try {
        Saved.set('gn-mm-peeked', JSON.stringify(a.slice(-40)));
      } catch (e) {
        report(e);
      }
    }
    MM_PEEKED.set(g.id, t);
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
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => {
    const c = p => Object.values(g.got || {}).filter(x => x === p).length / 2;
    return `${nameOf('p1')} ${c('p1')} · ${nameOf('p2')} ${c('p2')}`;
  },
  view(g) {
    const opp = other(me),
      can = g.status === 'active' && g.turn === me,
      got = g.got || {},
      up = g.up || [],
      cnt = p => Object.values(got).filter(x => x === p).length / 2;
    const mk = g.miss ? g.miss.k : 0;
    if (g.miss && (!ui.g.mmMiss || ui.g.mmMiss.k !== mk)) {
      ui.g.mmMiss = { k: mk, until: Date.now() + (ui.g.mmMiss ? 1500 : 0) };
    }
    const showMiss = g.miss && ui.g.mmMiss && Date.now() < ui.g.mmMiss.until ? g.miss.c : [];
    const pk = mmPeekOn(g);
    const cards = g.cards
      .map((f, i) => {
        const open = got[i] || up.includes(i) || showMiss.includes(i) || pk,
          ok = can && !open && up.length < 2;
        return `<button class="mmc${open ? ' open' : ''}${got[i] ? ' got ' + got[i] : ''}${showMiss.includes(i) ? ' miss' : ''}" ${ok ? `data-act="memory-flip" data-i="${i}"` : 'disabled'} aria-label="${open ? (f.startsWith('mm') ? 'Picture' : f) : 'Card'}"><span class="mmin"><span class="mmb"></span><span class="mmf">${mmFace(f)}</span></span></button>`;
      })
      .join('');
    let cap;
    if (g.status === 'done')
      cap =
        g.winner === 'tie'
          ? '<span class="tcap">It’s a tie!</span>'
          : g.winner === me
            ? '<span class="tcap win">You won!</span>'
            : `<span class="tcap lose">${esc(nameOf(g.winner))} won!</span>`;
    else
      cap = can
        ? `<span class="tcap go">${up.length === 1 ? 'Flip one more' : 'Your turn'}</span>`
        : `<span class="tcap">${esc(nameOf(opp))} is flipping...</span>`;
    if (pk) cap = '<span class="tcap go">Look closely...</span>';
    const note = pk
      ? 'Remember where the pairs are'
      : g.status === 'done'
        ? `${cnt(me)} pairs to ${cnt(opp)}`
        : g.lastPair && g.lastPair.by === me && can
          ? 'A match! Go again'
          : g.miss && g.miss.by === opp && can
            ? 'No match for them. Your turn'
            : can
              ? 'Flip two cards to find a pair'
              : '';
    const foot =
      g.status === 'done'
        ? `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="memory-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : '';
    const won = p =>
      `<div class="mmwon ${p}">${[
        ...new Set(
          Object.keys(got)
            .filter(i => got[i] === p)
            .map(i => g.cards[i]),
        ),
      ]
        .map(f => mmTrayPic(g, f))
        .join('')}</div>`;
    return `${head('Memory Match')}<div class="tsc mmsc"><div class="thud">${tttAv(me, 'You', '', can, `<span class="mcsc1">${cnt(me)}</span>`)}<div class="tmid">${cap}<small class="tnote">${note}</small></div>${tttAv(opp, nm(opp), '', g.status === 'active' && g.turn === opp, `<span class="mcsc1">${cnt(opp)}</span>`)}</div>
      <div class="mmtray">${won(me)}${won(opp)}</div>
      <div class="mmbw"><div class="mmgrid mmn${g.cards.length}${pk ? ' mmpeek' : ''}${up.length || showMiss.length ? ' two' : ''}">${cards}</div>${pk ? '<div class="mmpeekbar"><i></i></div>' : ''}</div>${foot}</div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .mmsc');
    if (!sc) return;
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.height = Math.max(380, Math.floor(vh - top - pb)) + 'px';
    const bw = sc.querySelector('.mmbw'),
      gr = sc.querySelector('.mmgrid');
    if (bw && gr) {
      const r = bw.getBoundingClientRect(),
        wkC = g.cards.length === 12 ? 3 : 4,
        rows = Math.ceil(g.cards.length / wkC),
        ar = (rows * 1.25) / wkC,
        w = Math.min(
          r.width - 24,
          (r.height - 18 - 8 * rows) / ar + 30,
          g.cards.length < 20 ? Math.max(300, r.width * 0.97) : 1e9,
        );
      gr.style.width = w + 'px';
    }
    if (g.peek && !ui.g.mmPkT) {
      const t = MM_PEEKED.get(g.id);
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
  async act(a, t, g) {
    if (a === 'memory-start') return this.start();
    if (!g) return;
    if (a === 'memory-again') {
      const x = { cards: mmDeal(g.cards.length / 2), got: {}, up: [], turn: other(g.by), miss: null };
      if (g.peek) x.peek = 1;
      await wgRematch(g, () => create(base('memory', x)));
      return;
    }
    if (a !== 'memory-flip' || g.status !== 'active' || g.turn !== me || mmPeekOn(g)) return;
    const i = +t.dataset.i,
      up = g.up || [],
      got = g.got || {};
    if (got[i] || up.includes(i) || up.length >= 2) return;
    gnFx('thwip', { vol: 0.6 });
    if (!up.length) {
      ui.g.mmMiss = null;
      await upd(g, { up: [i], miss: null });
      return;
    }
    const j = up[0];
    if (g.cards[i] === g.cards[j]) {
      const ng = { ...got, [i]: me, [j]: me },
        patch = { got: ng, up: [], miss: null, lastPair: { by: me, k: Date.now() } };
      gnFx('pop');
      gnImpact('light');
      if (Object.keys(ng).length === g.cards.length) {
        const c = p => Object.values(ng).filter(x => x === p).length;
        patch.status = 'done';
        patch.winner = c('p1') > c('p2') ? 'p1' : c('p1') < c('p2') ? 'p2' : 'tie';
      }
      await upd(g, patch);
    } else {
      ui.g.mmMiss = { k: -1, until: Date.now() + 1500 };
      const k = Date.now();
      ui.g.mmMiss.k = k;
      await upd(g, { up: [], miss: { k, by: me, c: [j, i] }, turn: other(me), lastPair: null });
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
