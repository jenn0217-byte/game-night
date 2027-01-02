/* GO FISH */
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],
  SUITS = ['♠', '♥', '♦', '♣'];
const rankOf = c => c.slice(0, -1),
  suitOf = c => c.slice(-1),
  isRed = c => '♥♦'.includes(suitOf(c));
function fishBooks(hands, books) {
  for (const p of P) {
    const cnt = {};
    hands[p].forEach(c => {
      const rank = rankOf(c);
      cnt[rank] = (cnt[rank] || 0) + 1;
    });
    for (const r in cnt)
      if (cnt[r] === 4) {
        hands[p] = hands[p].filter(c => rankOf(c) !== r);
        books[p].push(r);
      }
  }
}
const sortHand = h =>
  h
    .slice()
    .sort(
      (a, b) =>
        RANKS.indexOf(rankOf(a)) - RANKS.indexOf(rankOf(b)) || SUITS.indexOf(suitOf(a)) - SUITS.indexOf(suitOf(b)),
    );
/* playing card art (SVG, 60x84) */
const FISH_PIP = {
  '♠': 'M0-9C-3-4-9-1-9 3.2c0 3 2.6 4.6 5 4.6 1.6 0 2.8-.7 3.3-1.6C-.9 8-1.8 9.4-3.6 10h7.2C1.8 9.4.9 8 .7 6.2c.5.9 1.7 1.6 3.3 1.6 2.4 0 5-1.6 5-4.6C9-1 3-4 0-9z',
  '♥': 'M0 9C-6 4-9.4.4-9.4-3.6c0-3 2.2-5.2 4.8-5.2 2 0 3.6 1.2 4.6 3 1-1.8 2.6-3 4.6-3 2.6 0 4.8 2.2 4.8 5.2C9.4.4 6 4 0 9z',
  '♦': 'M0-10L7.4 0 0 10-7.4 0z',
  '♣': 'M0-9.4a4.3 4.3 0 0 0-3.2 7.2A4.3 4.3 0 1 0-1 5.4C-1.4 7.8-2.4 9.2-4 10h8C2.4 9.2 1.4 7.8 1 5.4a4.3 4.3 0 1 0 2.2-7.6A4.3 4.3 0 0 0 0-9.4z',
};
const FISH_PIP_LAYOUT = {
  A: [],
  2: [
    [1, 0],
    [1, 4],
  ],
  3: [
    [1, 0],
    [1, 2],
    [1, 4],
  ],
  4: [
    [0, 0],
    [2, 0],
    [0, 4],
    [2, 4],
  ],
  5: [
    [0, 0],
    [2, 0],
    [1, 2],
    [0, 4],
    [2, 4],
  ],
  6: [
    [0, 0],
    [2, 0],
    [0, 2],
    [2, 2],
    [0, 4],
    [2, 4],
  ],
  7: [
    [0, 0],
    [2, 0],
    [1, 1],
    [0, 2],
    [2, 2],
    [0, 4],
    [2, 4],
  ],
  8: [
    [0, 0],
    [2, 0],
    [1, 1],
    [0, 2],
    [2, 2],
    [1, 3],
    [0, 4],
    [2, 4],
  ],
  9: [
    [0, 0],
    [2, 0],
    [0, 4 / 3],
    [2, 4 / 3],
    [1, 2],
    [0, 8 / 3],
    [2, 8 / 3],
    [0, 4],
    [2, 4],
  ],
  10: [
    [0, 0],
    [2, 0],
    [1, 2 / 3],
    [0, 4 / 3],
    [2, 4 / 3],
    [0, 8 / 3],
    [2, 8 / 3],
    [1, 10 / 3],
    [0, 4],
    [2, 4],
  ],
};
const fishPip = (suit, x, y, k, flip, col) =>
  `<path d="${FISH_PIP[suit]}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})${flip ? ' rotate(180)' : ''}" fill="${col}"/>`;
function fishCourtDrawn(rank, suit, col) {
  const red = col !== '#1A1A22',
    robe = red ? '#C8232C' : '#1D4FA8',
    robe2 = red ? '#1D4FA8' : '#C8232C',
    gold = '#E9B528';
  /* half figure, mirrored like a real court card */
  const hat =
    rank === 'K'
      ? `<path d="M-7-17l2-6 2.4 4L0-24l2.6 5 2.4-4 2 6z" fill="${gold}" stroke="#7A5200" stroke-width=".5"/><circle cy="-20" r="1" fill="${robe}"/>`
      : rank === 'Q'
        ? `<path d="M-6.5-17q1-5 6.5-6 5.5 1 6.5 6z" fill="${gold}" stroke="#7A5200" stroke-width=".5"/><circle cx="-3" cy="-19" r=".9" fill="${robe2}"/><circle cx="3" cy="-19" r=".9" fill="${robe2}"/><circle cy="-21" r="1" fill="${robe}"/>`
        : `<path d="M-7-16.5q2-6 7-6.5 5 .5 7 6.5z" fill="${robe2}" stroke="#111" stroke-width=".5"/><path d="M4-21q5-3 6 1" stroke="${gold}" stroke-width="1.2" fill="none"/>`;
  const hair =
    rank === 'Q'
      ? `<path d="M-6.4-16c-2 4-1.4 9 0 11M6.4-16c2 4 1.4 9 0 11" stroke="${gold}" stroke-width="2.2" fill="none"/>`
      : rank === 'K'
        ? `<path d="M-4-7q4 5 8 0v3q-4 4-8 0z" fill="#8A5A2A"/>`
        : '';
  const prop =
    rank === 'K'
      ? `<path d="M9-14V2" stroke="${gold}" stroke-width="1.4"/><path d="M7.5-15l1.5-3 1.5 3z" fill="${gold}"/>`
      : rank === 'Q'
        ? `<circle cx="-9" cy="-4" r="2.6" fill="${robe}"/><path d="M-9-1.4V2" stroke="#2A7A2A" stroke-width="1"/>`
        : `<path d="M10-15L8 2" stroke="#8A6A3A" stroke-width="1.2"/><path d="M9-16l2 2" stroke="${gold}" stroke-width="1.6"/>`;
  const half = `<g>${prop}<path d="M-11 0q0-6 3-8l5-2h6l5 2q3 2 3 8z" fill="${robe}" stroke="#111" stroke-width=".5"/><path d="M-3-10l3 10 3-10" fill="${gold}" stroke="#7A5200" stroke-width=".4"/>${[-7, -4.5, 4.5, 7].map((x, k) => `<path d="M${x}-6v5" stroke="${k % 2 ? gold : '#fff'}" stroke-width="1.1"/>`).join('')}<ellipse cy="-12" rx="5" ry="5.4" fill="#F6D2B0" stroke="#111" stroke-width=".5"/>${hair}<circle cx="-1.8" cy="-12.6" r=".55" fill="#111"/><circle cx="1.8" cy="-12.6" r=".55" fill="#111"/><path d="M-1.2-9.6q1.2.8 2.4 0" stroke="#A0302A" stroke-width=".6" fill="none"/>${hat}<path d="${FISH_PIP[suit]}" transform="translate(-7 -4) scale(.32)" fill="${col}"/></g>`;
  return `<rect x="10" y="12" width="40" height="60" rx="1.5" fill="#FFF9E6" stroke="${col}" stroke-width=".7"/><clipPath id="fcc"><rect x="10" y="12" width="40" height="60"/></clipPath><g clip-path="url(#fcc)"><rect x="10" y="12" width="40" height="60" fill="url(#fcourt)" opacity=".5"/><g transform="translate(30 42) scale(1.12)">${half}<g transform="rotate(180)">${half}</g></g><path d="M10 42h40" stroke="#111" stroke-width=".5" opacity=".5"/></g>`;
}
function fishCourt(rank, suit, col) {
  const k = rank.toLowerCase() + ({ '♥': 'h', '♦': 'd', '♣': 'c', '♠': 's' }[suit] || '');
  if (!(window.GameArt || {})['ct_' + k]) return fishCourtDrawn(rank, suit, col);
  return `<rect x="9.5" y="11.5" width="41" height="61" rx="2.2" fill="#FFFDF6" stroke="${col}" stroke-width="1"/><g clip-path="url(#fccx)"><use href="#gnct_${k}"/><g transform="rotate(180 30 42)"><use href="#gnct_${k}"/></g></g><path d="M10 42h40" stroke="${col}" stroke-width=".6" opacity=".55"/><rect x="11.4" y="13.4" width="37.2" height="57.2" rx="1.4" fill="none" stroke="#E9B528" stroke-width=".7"/>`;
}
function fishImageDefs() {
  const gameArt = window.GameArt || {};
  let o = '<clipPath id="fccx"><rect x="10" y="12" width="40" height="60" rx="2"/></clipPath>';
  for (const r of 'kqj')
    for (const t of 'hdcs') {
      const u = gameArt['ct_' + r + t];
      if (u)
        o += `<image id="gnct_${r + t}" href="${u}" x="10" y="12" width="40" height="30" preserveAspectRatio="xMidYMin slice"/>`;
    }
  return o;
}
function fishCardSvg(cd) {
  const rank = rankOf(cd),
    suit = suitOf(cd),
    col = isRed(cd) ? '#D2202F' : '#1A1A22';
  let mid = '';
  if (rank === 'A')
    mid =
      suit === '♠'
        ? `${fishPip(suit, 30, 42, 2.15, 0, col)}<path d="M30 33.5l1.4 3h-2.8z" fill="#fff" opacity=".6"/><circle cx="30" cy="42" r="15.5" fill="none" stroke="${col}" stroke-width=".5" stroke-dasharray="1 1.4"/>`
        : fishPip(suit, 30, 42, 1.6, 0, col);
  else if (FISH_PIP_LAYOUT[rank])
    mid = FISH_PIP_LAYOUT[rank]
      .map(([cx, cy]) =>
        fishPip(suit, 19.5 + cx * 10.5, 17 + cy * 12.5, rank === '10' || rank === '9' ? 0.74 : 0.8, cy > 2, col),
      )
      .join('');
  else mid = fishCourt(rank, suit, col);
  const idx = `<text x="5.6" y="12" font-size="${rank === '10' ? 9.6 : 11.5}" font-weight="800" font-family="'Fredoka','Arial Black',system-ui,sans-serif" fill="${col}" text-anchor="middle" ${rank === '10' ? 'letter-spacing="-1.2"' : ''}>${rank}</text>${fishPip(suit, 5.6, 18.8, 0.45, 0, col)}`;
  return `<svg viewBox="0 0 60 84" aria-hidden="true"><rect x=".5" y=".5" width="59" height="83" rx="5" fill="url(#fface)" stroke="#BFB8A8" stroke-width=".8"/>${mid}${idx}<g transform="rotate(180 30 42)">${idx}</g></svg>`;
}
const FISH_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="fface" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCFAF4"/><stop offset="1" stop-color="#EFE9DC"/></linearGradient>
  <pattern id="fcourt" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#E9B528" stroke-width=".5"/></pattern>${fishImageDefs()}</defs></svg>`;
/* seeded scatter so the pond does not jump between renders */
const fishRandom = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const fishStore = (k, v) => {
  if (v === undefined) return Saved.get(k);
  Saved.set(k, v);
  return null;
};
const fishCards = a => a.map(c => `<b class="${isRed(c) ? 'r' : ''}">${esc(c)}</b>`).join(' ');
/* one log entry, told from this phone's point of view */
const fishPlural = r => ({ A: 'Aces', J: 'Jacks', Q: 'Queens', K: 'Kings' })[r] || r + 's';
function fishLine(e) {
  const opp = other(me),
    who = e.by === me ? 'You' : esc(nameOf(e.by));
  let t;
  if (e.got && e.got.length)
    t = e.by === me ? `You took ${esc(nameOf(opp))}’s ${fishCards(e.got)}` : `${who} took your ${fishCards(e.got)}`;
  else if (e.f)
    t =
      rankOf(e.f) === e.r
        ? `${who} asked for ${fishPlural(e.r)}, fished one and went again`
        : `${who} asked for ${fishPlural(e.r)} and went fishing` + (e.by === me ? ` (drew ${fishCards([e.f])})` : '');
  else t = `${who} asked for ${fishPlural(e.r)}. The pond is empty`;
  if (e.book) t += ` · book of ${fishPlural(esc(e.book))}!`;
  if (e.fill && e.fill[me]) t += ` · you drew ${fishCards([e.fill[me]])} (empty hand)`;
  return t;
}
/* everything the other player did since my last move, oldest first */
function fishChain(game) {
  const out = [];
  for (const e of game.log || []) {
    if (e.by === me) break;
    out.unshift(e);
  }
  return out;
}
const fishStack = (r, p, k, fresh) =>
  `<span class="fstack${fresh ? ' fresh' : ''}" style="--i:${k}" aria-label="Book of ${r}s"><b>${r}</b></span>`;
/* first-time hint capsule: shown once per phone, never again */
let fishHintState = null;
/* koi swim round the pond. Their clock is the page's own, so a redraw never makes them jump */
function fishSwim(pond) {
  if (!pond || !pond.animate || pond.querySelector('.fkoi')) return;
  const width = pond.clientWidth,
    height = pond.clientHeight,
    side = Math.min(width, height * 0.855);
  if (height < 150) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const [color, a, b, sec, back, at] of [
    [0, 0.33, 0.34, 21, 0, 0],
    [1, 0.24, 0.25, 17, 1, 0.4],
    [2, 0.29, 0.37, 26, 0, 0.6],
  ]) {
    const element = document.createElement('span'),
      rx = side * a,
      ry = (side / 0.855) * b,
      l = width / 2 - rx,
      row = color * 50 + '%';
    element.className = 'fkoi';
    element.style.offsetPath = `path("M${l} ${height / 2}a${rx} ${ry} 0 1 ${back ? 0 : 1} ${rx * 2} 0a${rx} ${ry} 0 1 ${back ? 0 : 1} ${-rx * 2} 0Z")`;
    pond.prepend(element);
    const go = element.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], {
        duration: sec * 1000,
        iterations: Infinity,
      }),
      tail = element.animate([{ backgroundPosition: '0% ' + row }, { backgroundPosition: 800 / 7 + '% ' + row }], {
        duration: 700 + sec * 14,
        iterations: Infinity,
        easing: 'steps(8)',
      });
    go.startTime = -at * sec * 1000;
    tail.startTime = 0;
    if (still) [go, tail].forEach(q => q.pause());
  }
}
const fishHintOn = () => {
  if (fishHintState == null) {
    fishHintState = Saved.get('gn-hint-fish') !== '1';
  }
  return fishHintState;
};
const fishHintDone = () => {
  if (fishHintState === false) return;
  fishHintState = false;
  Saved.set('gn-hint-fish', '1');
};
const fishOne = r => ({ A: 'an Ace', 8: 'an 8', J: 'a Jack', Q: 'a Queen', K: 'a King' })[r] || 'a ' + r;
/* one-line result of a move, from this phone's point of view */
function fishResult(game) {
  const last = game.last;
  if (!last) return '';
  const msg = last.msg || '',
    got = /and got (\d)/.exec(msg),
    book = /New book of (\w+)s/.exec(msg),
    match = /asked for (\w+)s|fished a (\w+)/.exec(msg),
    who = last.by === me ? 'You' : esc(nameOf(last.by)),
    r = match ? match[1] || match[2] : '';
  let t;
  if (got)
    t = `${who} got ${got[1] === '1' ? `the ${fishPlural(r).slice(0, -1)}` : `${got[1]} ${fishPlural(r)}`}${last.by === me ? '' : ' from you'}`;
  else if (/fished a .* goes again/.test(msg)) t = `${who} fished ${fishOne(r)}, go${last.by === me ? '' : 'es'} again`;
  else if (/empty/.test(msg)) t = `${who} asked for ${fishPlural(r)}. Pond empty`;
  else
    t = `${who} asked for ${fishPlural(r)}. Go fish${last.by === me && last.fished ? ` · drew ${esc(last.fished)}` : ''}`;
  if (book) t += ` · book of ${fishPlural(book[1])}!`;
  return t;
}
/* in-scene status swap without a re-render (keeps the practice hand-off timer untouched) */
function fishSay(txt, cls, ms) {
  const element = document.querySelector('#view .fsc .fpill');
  if (!element) return;
  const old = element.className,
    html = element.innerHTML;
  element.className = 'fpill ' + (cls || '');
  element.textContent = txt;
  clearTimeout(ui.g.fsSayT);
  if (ms)
    ui.g.fsSayT = setTimeout(() => {
      const element = document.querySelector('#view .fsc .fpill');
      if (element) {
        element.className = old;
        element.innerHTML = html;
      }
    }, ms);
}
/* My hand in as few rows as fit. A tap asks for a rank, so cards of one rank lie close together like one card
   and every rank keeps a band of at least 44 px for the finger. */
function layFishHand(scene, dealt) {
  const holder = scene.querySelector('.fhand'),
    cards = [...scene.querySelectorAll('.fcard')];
  if (!holder || !cards.length) return;
  const NEAR = 15,
    BAND = 44,
    roomy = scene.clientHeight >= 620,
    tablet = roomy && holder.clientWidth >= 620,
    WIDEST = tablet ? 84 : 58,
    cardWidth = tablet ? 108 : roomy ? 76 : 64,
    room = holder.clientWidth - cardWidth - 4,
    ranks = [];
  sortHand(dealt).forEach((card, k) => {
    const last = ranks[ranks.length - 1];
    if (last && last.rank === rankOf(card)) last.cards.push(cards[k]);
    else ranks.push({ rank: rankOf(card), cards: [cards[k]] });
  });
  const lengthOf = (row, band) =>
    row.reduce((sum, r) => sum + (r.cards.length - 1) * NEAR, 0) + (row.length - 1) * band;
  let rows;
  for (let many = 1; ; many++) {
    const each = Math.ceil(ranks.length / many);
    rows = Array.from({ length: many }, (_, r) => ranks.slice(r * each, (r + 1) * each)).filter(row => row.length);
    if (each === 1 || rows.every(row => lengthOf(row, BAND) <= room)) break;
  }
  holder.style.setProperty('--rows', rows.length);
  holder.classList.toggle('roomy', roomy && rows.length < 3);
  holder.classList.toggle('large', roomy);
  holder.classList.toggle('tablet', tablet);
  rows.forEach((row, r) => {
    const near = lengthOf(row, 0),
      band = Math.min(WIDEST, row.length > 1 ? (room - near) / (row.length - 1) : 0),
      length = lengthOf(row, band),
      flat = length > room - 30;
    let x = 0,
      k = 0;
    row.forEach(({ cards }) => {
      cards.forEach((card, i) => {
        if (i) x += NEAR;
        const from = x - length / 2;
        card.style.setProperty('--x', from.toFixed(1) + 'px');
        card.style.setProperty('--c', (from / 46).toFixed(2));
        card.style.setProperty('--row', r);
        card.style.setProperty('--rot', flat ? '0.6deg' : '2deg');
        card.style.zIndex = r * 20 + ++k;
      });
      x += band;
    });
  });
}

G.fish = {
  title: 'Go Fish',
  blurb: 'Ask for ranks and collect sets of four.',
  modal() {
    return `<h2>New Go Fish</h2><p class="sub">Tap a card to ask for that rank. Most sets of four wins. You go first.</p>${startRow('fish')}`;
  },
  async start() {
    const d = shuffle(RANKS.flatMap(r => SUITS.map(s => r + s)));
    const H = { p1: d.splice(0, 7), p2: d.splice(0, 7) },
      B = { p1: [], p2: [] };
    fishBooks(H, B);
    await create(base('fish', { hands: H, deck: d, books: B, turn: me, last: null }));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `Books: you ${game.books[me].length}, ${nameOf(other(me))} ${game.books[other(me)].length}`,
  view(game) {
    const opp = other(me),
      can = game.status === 'active' && game.turn === me,
      hand = sortHand(game.hands[me] || []),
      last = game.last;
    let seen = ui.g.fishSeen && ui.g.fishSeenId === game.id ? ui.g.fishSeen : null;
    if (!seen) {
      try {
        const v = fishStore('gn2-fish-hand-' + game.id + '-' + me);
        seen = v ? JSON.parse(v) : null;
      } catch (_) {
        seen = null;
      }
    }
    ui.g.fishSeen = hand.slice();
    ui.g.fishSeenId = game.id;
    fishStore('gn2-fish-hand-' + game.id + '-' + me, JSON.stringify(hand));
    const booksSeen = ui.g.fishBk && ui.g.fishBkId === game.id ? ui.g.fishBk : null;
    ui.g.fishBk = { p1: game.books.p1.length, p2: game.books.p2.length };
    ui.g.fishBkId = game.id;
    const books = p => game.books[p].map((r, k) => fishStack(r, p, k, booksSeen && k >= booksSeen[p])).join('');
    if (booksSeen && (game.books.p1.length > booksSeen.p1 || game.books.p2.length > booksSeen.p2))
      setTimeout(() => {
        playEffect('thwip');
        playEffect('pop', { vol: 0.6 });
        if (game.books[me].length > booksSeen[me]) hitFeel('light');
      }, 300);
    const av = p =>
      `<div class="fav ${p}${game.status === 'active' && game.turn === p ? ' on' : ''}"><span class="fring"><b>${ava(p)}</b></span><span class="fnm">${p === me ? 'You' : nameHtml(p)}</span><span class="fbooks ${p === me ? 'mine' : 'opp'}" aria-label="${game.books[p].length} books">${books(p) || '<i class="fnob">no books</i>'}</span></div>`;
    /* opponent's hand: a small fan of backs at the top */
    const count = (game.hands[opp] || []).length,
      ob = Math.min(count, 12),
      opponentStep = ob > 1 ? Math.min(14, 120 / (ob - 1)) : 0;
    const ofan = Array.from({ length: ob }, (_, k) => {
      const c = k - (ob - 1) / 2;
      return `<span class="fback" style="left:calc(50% + ${(c * opponentStep - 17).toFixed(1)}px);transform:rotate(${(c * 4).toFixed(1)}deg)"></span>`;
    }).join('');
    /* pond: loose spread of backs */
    const pn = game.deck.length,
      pv = Math.min(pn, 14);
    const pond = Array.from({ length: pv }, (_, k) => {
      const a = fishRandom(k, 1) * Math.PI * 2,
        rad = Math.sqrt(fishRandom(k, 2)) * 0.8;
      return `<span class="fback pc${k}" style="left:${(50 + Math.cos(a) * rad * 30).toFixed(1)}%;top:${(50 + Math.sin(a) * rad * 26).toFixed(1)}%;transform:translate(-50%,-50%) rotate(${(fishRandom(k, 3) * 60 - 30).toFixed(0)}deg)"></span>`;
    }).join('');
    /* centre: one result line (what just happened), or the other player's moves since my last turn */
    let cap = '',
      sub = '';
    if (game.status === 'done') {
      const count = game.books.p1.length,
        b = game.books.p2.length;
      cap =
        game.winner === 'tie'
          ? '<span class="fcap">It’s a tie!</span>'
          : game.winner === me
            ? '<span class="fcap win">You won!</span>'
            : `<span class="fcap lose">${esc(nameOf(game.winner))} won!</span>`;
      sub = `${Math.max(count, b)} books to ${Math.min(count, b)}`;
    } else if (last) {
      const ch = last.by !== me ? fishChain(game) : [];
      if (ch.length > 1)
        sub =
          `<span class="fmore">${nameHtml(opp)} went ${ch.length} times:</span>` +
          ch
            .slice(-2)
            .map(e => `<span>${fishLine(e)}</span>`)
            .join('');
      else sub = `<span>${fishResult(game)}</span>`;
    }
    const hint =
      can && !last && fishHintOn()
        ? `<span class="fhelp">Tap a card to ask ${nameHtml(opp)} for that rank. Four of a kind makes a book.</span>`
        : '';
    const status =
      game.status === 'done'
        ? ''
        : can
          ? `<span class="fpill go">Your turn</span>`
          : `<span class="fpill">${esc(nameOf(opp))}’s turn</span>`;
    /* my hand: fanned rows, laid out by measurement in after() */
    const n = hand.length;
    const rankCounts = {};
    hand.forEach(cd => {
      const rank = rankOf(cd);
      rankCounts[rank] = (rankCounts[rank] || 0) + 1;
    });
    const handHtml = hand
      .map((cd, k) => {
        const rank = rankOf(cd),
          lastOf = k === n - 1 || rankOf(hand[k + 1]) !== rank;
        return `<button class="fcard${seen && !seen.includes(cd) ? ' new' : ''}" style="--c:0;--row:0;z-index:${k + 1}" data-r="${rank}" ${can ? 'data-act="fish-ask"' : 'disabled'} aria-label="${rank} of ${suitOf(cd)}">${fishCardSvg(cd)}${lastOf && rankCounts[rank] > 1 ? `<i class="fx${rankCounts[rank] === 3 ? ' hot' : ''}" aria-hidden="true">×${rankCounts[rank]}</i>` : ''}</button>`;
      })
      .join('');
    const foot =
      game.status === 'done'
        ? `<div class="ffoot">${rematchButton(game, `<button class="btn" data-act="fish-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
        : '';
    return `${head('Go Fish')}${FISH_DEFS}<div class="fsc${can ? ' mine' : ''}">
      <div class="fhud">${av(me)}<div class="ofan" aria-label="${nameHtml(opp)} has ${count} cards">${ofan}${count ? `<span class="fcnt">${count}</span>` : ''}</div>${av(opp)}</div>
      <div class="fpond" aria-label="Pond, ${pn} cards">${pond}${pn || cap || sub ? '' : '<span class="fempty">Pond is empty</span>'}${game.status === 'done' ? '' : `<span class="fplab">${pn} left in the pond</span>`}<div class="fmsg">${cap}${sub ? `<small>${sub}</small>` : ''}</div></div>
      <div class="fstat">${status}${hint}</div>
      <div class="fhand" style="--rows:1">${handHtml || (game.status === 'done' ? '' : '<span class="fnone">No cards</span>')}</div>${foot}
    </div>`;
  },
  after(game) {
    showRematchToast(game);
    const element = document.querySelector('#view .fsc');
    if (!element) return;
    /* fit by measurement: the scene takes the real height under the header */
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      top = element.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    element.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
    fishSwim(element.querySelector('.fpond'));
    layFishHand(element, game.hands[me] || []);
    if (game.turn === me && game.last) fishHintDone();
    const prev = ui.g.fishPrev && ui.g.fishPrev.id === game.id ? ui.g.fishPrev : null,
      last = game.last;
    const now = {
      id: game.id,
      p1: (game.hands.p1 || []).length,
      p2: (game.hands.p2 || []).length,
      deck: game.deck.length,
      key: last ? JSON.stringify(last) + game.deck.length : '',
    };
    ui.g.fishPrev = now;
    if (ui.g.fishSent && Date.now() - ui.g.fishSent < 900) {
      fishSay('Sent', 'sent', Math.max(100, 800 - (Date.now() - ui.g.fishSent)));
      ui.g.fishSent = 0;
    }
    const rect = s => {
      const e = element.querySelector(s);
      return e && e.getBoundingClientRect();
    };
    const ctr = r => [r.left + r.width / 2, r.top + r.height / 2];
    /* one card slide, 400ms ease-out (cards slide, they do not teleport) */
    const fly = (from, to, k, face) => {
      const element = document.createElement('span');
      element.className = 'fback ffly';
      if (face) {
        element.className = 'ffly fface';
        element.innerHTML = fishCardSvg(face);
      }
      document.body.appendChild(element);
      const [x0, y0] = from,
        [x1, y1] = to;
      element.style.left = x0 - 19 + 'px';
      element.style.top = y0 - 27 + 'px';
      const a = element.animate(
        [{ transform: `translate(0,0) scale(1)` }, { transform: `translate(${x1 - x0}px,${y1 - y0}px) scale(1.05)` }],
        { duration: 400, delay: k * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' },
      );
      a.onfinish = () => element.remove();
      setTimeout(() => element.remove(), 1200);
    };
    /* opening after the other player moved: their takes slide from my hand to theirs once */
    if (!prev && last && last.by !== me && game.log && game.log[0]) {
      const k = 'gn2-fish-anim-' + game.id + '-' + me,
        st = String(game.log[0].t || '');
      if (fishStore(k) !== st) {
        fishStore(k, st);
        const mh0 = rect('.fhand'),
          of0 = rect('.ofan');
        const taken = fishChain(game).flatMap(e => e.got || []);
        if (mh0 && of0 && taken.length) taken.slice(0, 4).forEach((cd, j) => fly(ctr(mh0), ctr(of0), j, cd));
      }
    }
    if (!prev || !last || prev.key === now.key) return;
    const pond = rect('.fpond'),
      mh = rect('.fhand'),
      of = rect('.ofan');
    if (!pond || !mh || !of) return;
    const got = /and got (\d)/.exec(last.msg || '');
    const toMe = last.by === me,
      targetPoint = toMe ? ctr(mh) : ctr(of);
    if (got) {
      const src = toMe ? ctr(of) : ctr(mh);
      for (let k = 0; k < +got[1]; k++) fly(src, targetPoint, k);
    } else if (last.fished && prev.deck > now.deck) fly(ctr(pond), targetPoint, 0, toMe ? last.fished : null);
  },
  async act(a, element, game) {
    if (a === 'fish-start') return this.start();
    if (a === 'fish-again') {
      if (game) return startRematch(game, () => this.start());
      return this.start();
    }
    if (!game || a !== 'fish-ask' || game.turn !== me || game.status !== 'active') return;
    const rank = element.dataset.r,
      opp = other(me),
      hands = { p1: [...game.hands.p1], p2: [...game.hands.p2] },
      deck = [...game.deck],
      books = { p1: [...game.books.p1], p2: [...game.books.p2] };
    const got = hands[opp].filter(c => rankOf(c) === rank);
    let again = false,
      msg,
      fished = null;
    if (got.length) {
      hands[opp] = hands[opp].filter(c => rankOf(c) !== rank);
      hands[me].push(...got);
      again = true;
      msg = `${nameOf(me)} asked for ${rank}s and got ${got.length}`;
    } else if (deck.length) {
      fished = deck.shift();
      hands[me].push(fished);
      if (rankOf(fished) === rank) {
        again = true;
        msg = `Go fish! ${nameOf(me)} fished a ${rank} and goes again`;
      } else msg = `${nameOf(me)} asked for ${rank}s. Go fish!`;
    } else msg = `${nameOf(me)} asked for ${rank}s. The pond is empty`;
    const before = books[me].length;
    fishBooks(hands, books);
    if (books[me].length > before) msg = msg.replace(/[.!]$/, '') + `. New book of ${books[me].slice(-1)[0]}s!`;
    const fill = {};
    for (const p of P)
      if (!hands[p].length && deck.length) {
        const c = deck.shift();
        hands[p].push(c);
        fill[p] = c;
      }
    let turn = again ? me : opp;
    if (!hands[turn].length) turn = other(turn);
    const ent = {
      by: me,
      t: Date.now(),
      r: rank,
      got,
      f: fished,
      book: books[me].length > before ? books[me].slice(-1)[0] : null,
    };
    if (Object.keys(fill).length) ent.fill = fill;
    const patch = {
      hands: hands,
      deck,
      books: books,
      turn,
      last: { by: me, msg, fished },
      log: [ent, ...(game.log || [])].slice(0, 12),
    };
    if (books.p1.length + books.p2.length === 13 || (!hands.p1.length && !hands.p2.length)) {
      patch.status = 'done';
      patch.winner = books.p1.length === books.p2.length ? 'tie' : books.p1.length > books.p2.length ? 'p1' : 'p2';
    }
    if (turn !== me && !patch.status && !game.bot) ui.g.fishSent = Date.now();
    await upd(game, patch);
  },
};
