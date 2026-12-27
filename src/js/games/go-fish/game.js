/* GO FISH */
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],
  SUITS = ['♠', '♥', '♦', '♣'];
const rankOf = c => c.slice(0, -1),
  suitOf = c => c.slice(-1),
  isRed = c => '♥♦'.includes(suitOf(c));
function fishBooks(H, B) {
  for (const p of P) {
    const cnt = {};
    H[p].forEach(c => {
      const r = rankOf(c);
      cnt[r] = (cnt[r] || 0) + 1;
    });
    for (const r in cnt)
      if (cnt[r] === 4) {
        H[p] = H[p].filter(c => rankOf(c) !== r);
        B[p].push(r);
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
const FS_PIP = {
  '♠': 'M0-9C-3-4-9-1-9 3.2c0 3 2.6 4.6 5 4.6 1.6 0 2.8-.7 3.3-1.6C-.9 8-1.8 9.4-3.6 10h7.2C1.8 9.4.9 8 .7 6.2c.5.9 1.7 1.6 3.3 1.6 2.4 0 5-1.6 5-4.6C9-1 3-4 0-9z',
  '♥': 'M0 9C-6 4-9.4.4-9.4-3.6c0-3 2.2-5.2 4.8-5.2 2 0 3.6 1.2 4.6 3 1-1.8 2.6-3 4.6-3 2.6 0 4.8 2.2 4.8 5.2C9.4.4 6 4 0 9z',
  '♦': 'M0-10L7.4 0 0 10-7.4 0z',
  '♣': 'M0-9.4a4.3 4.3 0 0 0-3.2 7.2A4.3 4.3 0 1 0-1 5.4C-1.4 7.8-2.4 9.2-4 10h8C2.4 9.2 1.4 7.8 1 5.4a4.3 4.3 0 1 0 2.2-7.6A4.3 4.3 0 0 0 0-9.4z',
};
const FS_LAY = {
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
const fsPip = (s, x, y, k, flip, col) =>
  `<path d="${FS_PIP[s]}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})${flip ? ' rotate(180)' : ''}" fill="${col}"/>`;
function fsCourtOld(r, s, col) {
  const red = col !== '#1A1A22',
    robe = red ? '#C8232C' : '#1D4FA8',
    robe2 = red ? '#1D4FA8' : '#C8232C',
    gold = '#E9B528';
  /* half figure, mirrored like a real court card */
  const hat =
    r === 'K'
      ? `<path d="M-7-17l2-6 2.4 4L0-24l2.6 5 2.4-4 2 6z" fill="${gold}" stroke="#7A5200" stroke-width=".5"/><circle cy="-20" r="1" fill="${robe}"/>`
      : r === 'Q'
        ? `<path d="M-6.5-17q1-5 6.5-6 5.5 1 6.5 6z" fill="${gold}" stroke="#7A5200" stroke-width=".5"/><circle cx="-3" cy="-19" r=".9" fill="${robe2}"/><circle cx="3" cy="-19" r=".9" fill="${robe2}"/><circle cy="-21" r="1" fill="${robe}"/>`
        : `<path d="M-7-16.5q2-6 7-6.5 5 .5 7 6.5z" fill="${robe2}" stroke="#111" stroke-width=".5"/><path d="M4-21q5-3 6 1" stroke="${gold}" stroke-width="1.2" fill="none"/>`;
  const hair =
    r === 'Q'
      ? `<path d="M-6.4-16c-2 4-1.4 9 0 11M6.4-16c2 4 1.4 9 0 11" stroke="${gold}" stroke-width="2.2" fill="none"/>`
      : r === 'K'
        ? `<path d="M-4-7q4 5 8 0v3q-4 4-8 0z" fill="#8A5A2A"/>`
        : '';
  const prop =
    r === 'K'
      ? `<path d="M9-14V2" stroke="${gold}" stroke-width="1.4"/><path d="M7.5-15l1.5-3 1.5 3z" fill="${gold}"/>`
      : r === 'Q'
        ? `<circle cx="-9" cy="-4" r="2.6" fill="${robe}"/><path d="M-9-1.4V2" stroke="#2A7A2A" stroke-width="1"/>`
        : `<path d="M10-15L8 2" stroke="#8A6A3A" stroke-width="1.2"/><path d="M9-16l2 2" stroke="${gold}" stroke-width="1.6"/>`;
  const half = `<g>${prop}<path d="M-11 0q0-6 3-8l5-2h6l5 2q3 2 3 8z" fill="${robe}" stroke="#111" stroke-width=".5"/><path d="M-3-10l3 10 3-10" fill="${gold}" stroke="#7A5200" stroke-width=".4"/>${[-7, -4.5, 4.5, 7].map((x, k) => `<path d="M${x}-6v5" stroke="${k % 2 ? gold : '#fff'}" stroke-width="1.1"/>`).join('')}<ellipse cy="-12" rx="5" ry="5.4" fill="#F6D2B0" stroke="#111" stroke-width=".5"/>${hair}<circle cx="-1.8" cy="-12.6" r=".55" fill="#111"/><circle cx="1.8" cy="-12.6" r=".55" fill="#111"/><path d="M-1.2-9.6q1.2.8 2.4 0" stroke="#A0302A" stroke-width=".6" fill="none"/>${hat}<path d="${FS_PIP[s]}" transform="translate(-7 -4) scale(.32)" fill="${col}"/></g>`;
  return `<rect x="10" y="12" width="40" height="60" rx="1.5" fill="#FFF9E6" stroke="${col}" stroke-width=".7"/><clipPath id="fcc"><rect x="10" y="12" width="40" height="60"/></clipPath><g clip-path="url(#fcc)"><rect x="10" y="12" width="40" height="60" fill="url(#fcourt)" opacity=".5"/><g transform="translate(30 42) scale(1.12)">${half}<g transform="rotate(180)">${half}</g></g><path d="M10 42h40" stroke="#111" stroke-width=".5" opacity=".5"/></g>`;
}
function fsCourt(r, s, col) {
  const k = r.toLowerCase() + ({ '♥': 'h', '♦': 'd', '♣': 'c', '♠': 's' }[s] || '');
  if (!(window.GNART || {})['ct_' + k]) return fsCourtOld(r, s, col);
  return `<rect x="9.5" y="11.5" width="41" height="61" rx="2.2" fill="#FFFDF6" stroke="${col}" stroke-width="1"/><g clip-path="url(#fccx)"><use href="#gnct_${k}"/><g transform="rotate(180 30 42)"><use href="#gnct_${k}"/></g></g><path d="M10 42h40" stroke="${col}" stroke-width=".6" opacity=".55"/><rect x="11.4" y="13.4" width="37.2" height="57.2" rx="1.4" fill="none" stroke="#E9B528" stroke-width=".7"/>`;
}
function fsImgDefs() {
  const A = window.GNART || {};
  let o = '<clipPath id="fccx"><rect x="10" y="12" width="40" height="60" rx="2"/></clipPath>';
  for (const r of 'kqj')
    for (const t of 'hdcs') {
      const u = A['ct_' + r + t];
      if (u)
        o += `<image id="gnct_${r + t}" href="${u}" x="10" y="12" width="40" height="30" preserveAspectRatio="xMidYMin slice"/>`;
    }
  return o;
}
function fsCardSvg(cd) {
  const r = rankOf(cd),
    s = suitOf(cd),
    col = isRed(cd) ? '#D2202F' : '#1A1A22';
  let mid = '';
  if (r === 'A')
    mid =
      s === '♠'
        ? `${fsPip(s, 30, 42, 2.15, 0, col)}<path d="M30 33.5l1.4 3h-2.8z" fill="#fff" opacity=".6"/><circle cx="30" cy="42" r="15.5" fill="none" stroke="${col}" stroke-width=".5" stroke-dasharray="1 1.4"/>`
        : fsPip(s, 30, 42, 1.6, 0, col);
  else if (FS_LAY[r])
    mid = FS_LAY[r]
      .map(([cx, cy]) => fsPip(s, 17 + cx * 13, 17 + cy * 12.5, r === '10' || r === '9' ? 0.88 : 0.95, cy > 2, col))
      .join('');
  else mid = fsCourt(r, s, col);
  const idx = `<text x="5.6" y="12" font-size="${r === '10' ? 9.6 : 11.5}" font-weight="800" font-family="'Fredoka','Arial Black',system-ui,sans-serif" fill="${col}" text-anchor="middle" ${r === '10' ? 'letter-spacing="-1.2"' : ''}>${r}</text>${fsPip(s, 5.6, 18.8, 0.45, 0, col)}`;
  return `<svg viewBox="0 0 60 84" aria-hidden="true"><rect x=".5" y=".5" width="59" height="83" rx="5" fill="url(#fface)" stroke="#BFB8A8" stroke-width=".8"/>${mid}${idx}<g transform="rotate(180 30 42)">${idx}</g></svg>`;
}
const FS_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="fface" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCFAF4"/><stop offset="1" stop-color="#EFE9DC"/></linearGradient>
  <pattern id="fcourt" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#E9B528" stroke-width=".5"/></pattern>${fsImgDefs()}</defs></svg>`;
/* seeded scatter so the pond does not jump between renders */
const fsR = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const fsLS = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch (e) {
    report(e);
  }
  return null;
};
const fsCards = a => a.map(c => `<b class="${isRed(c) ? 'r' : ''}">${esc(c)}</b>`).join(' ');
/* one log entry, told from this phone's point of view */
const fsPl = r => ({ A: 'Aces', J: 'Jacks', Q: 'Queens', K: 'Kings' })[r] || r + 's';
function fsLine(e) {
  const opp = other(me),
    who = e.by === me ? 'You' : esc(nameOf(e.by));
  let t;
  if (e.got && e.got.length)
    t = e.by === me ? `You took ${esc(nameOf(opp))}’s ${fsCards(e.got)}` : `${who} took your ${fsCards(e.got)}`;
  else if (e.f)
    t =
      rankOf(e.f) === e.r
        ? `${who} asked for ${fsPl(e.r)}, fished one and went again`
        : `${who} asked for ${fsPl(e.r)} and went fishing` + (e.by === me ? ` (drew ${fsCards([e.f])})` : '');
  else t = `${who} asked for ${fsPl(e.r)}. The pond is empty`;
  if (e.book) t += ` · book of ${fsPl(esc(e.book))}!`;
  if (e.fill && e.fill[me]) t += ` · you drew ${fsCards([e.fill[me]])} (empty hand)`;
  return t;
}
/* everything the other player did since my last move, oldest first */
function fsChain(g) {
  const out = [];
  for (const e of g.log || []) {
    if (e.by === me) break;
    out.unshift(e);
  }
  return out;
}
const fsStack = (r, p, k, fresh) =>
  `<span class="fstack${fresh ? ' fresh' : ''}" style="--i:${k}" aria-label="Book of ${r}s"><b>${r}</b></span>`;
/* first-time hint capsule: shown once per phone, never again */
let FSHINT = null;
/* koi swim round the pond. Their clock is the page's own, so a redraw never makes them jump */
function fsSwim(pond) {
  if (!pond || !pond.animate || pond.querySelector('.fkoi')) return;
  const w = pond.clientWidth,
    h = pond.clientHeight,
    side = Math.min(w, h * 0.855);
  if (h < 150) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const [color, a, b, sec, back, at] of [
    [0, 0.33, 0.34, 21, 0, 0],
    [1, 0.24, 0.25, 17, 1, 0.4],
    [2, 0.29, 0.37, 26, 0, 0.6],
  ]) {
    const f = document.createElement('span'),
      rx = side * a,
      ry = (side / 0.855) * b,
      l = w / 2 - rx,
      row = color * 50 + '%';
    f.className = 'fkoi';
    f.style.offsetPath = `path("M${l} ${h / 2}a${rx} ${ry} 0 1 ${back ? 0 : 1} ${rx * 2} 0a${rx} ${ry} 0 1 ${back ? 0 : 1} ${-rx * 2} 0Z")`;
    pond.prepend(f);
    const go = f.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], {
        duration: sec * 1000,
        iterations: Infinity,
      }),
      tail = f.animate([{ backgroundPosition: '0% ' + row }, { backgroundPosition: 800 / 7 + '% ' + row }], {
        duration: 700 + sec * 14,
        iterations: Infinity,
        easing: 'steps(8)',
      });
    go.startTime = -at * sec * 1000;
    tail.startTime = 0;
    if (still) [go, tail].forEach(q => q.pause());
  }
}
const fsHintOn = () => {
  if (FSHINT == null) {
    try {
      FSHINT = localStorage.getItem('gn-hint-fish') !== '1';
    } catch (_) {
      FSHINT = true;
    }
  }
  return FSHINT;
};
const fsHintDone = () => {
  if (FSHINT === false) return;
  FSHINT = false;
  try {
    localStorage.setItem('gn-hint-fish', '1');
  } catch (e) {
    report(e);
  }
};
/* one-line result of a move, from this phone's point of view */
function fsResult(g) {
  const L = g.last;
  if (!L) return '';
  const msg = L.msg || '',
    got = /and got (\d)/.exec(msg),
    book = /New book of (\w+)s/.exec(msg),
    rk = /asked for (\w+)s/.exec(msg),
    who = L.by === me ? 'You' : esc(nameOf(L.by)),
    r = rk ? rk[1] : '';
  let t;
  if (got) t = `${who} got ${got[1]} ${fsPl(r)}${L.by === me ? '' : ' from you'}`;
  else if (/fished a .* goes again/.test(msg)) t = `${who} fished a ${r}, go${L.by === me ? '' : 'es'} again`;
  else if (/empty/.test(msg)) t = `${who} asked for ${fsPl(r)}. Pond empty`;
  else t = `${who} asked for ${fsPl(r)}. Go fish${L.by === me && L.fished ? ` · drew ${esc(L.fished)}` : ''}`;
  if (book) t += ` · book of ${fsPl(book[1])}!`;
  return t;
}
/* in-scene status swap without a re-render (keeps the practice hand-off timer untouched) */
function fsSay(txt, cls, ms) {
  const c = document.querySelector('#view .fsc .fpill');
  if (!c) return;
  const old = c.className,
    oh = c.innerHTML;
  c.className = 'fpill ' + (cls || '');
  c.textContent = txt;
  clearTimeout(ui.g.fsSayT);
  if (ms)
    ui.g.fsSayT = setTimeout(() => {
      const c2 = document.querySelector('#view .fsc .fpill');
      if (c2) {
        c2.className = old;
        c2.innerHTML = oh;
      }
    }, ms);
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
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `Books: you ${g.books[me].length}, ${nameOf(other(me))} ${g.books[other(me)].length}`,
  view(g) {
    const opp = other(me),
      can = g.status === 'active' && g.turn === me,
      hand = sortHand(g.hands[me] || []),
      L = g.last;
    let seen = ui.g.fishSeen && ui.g.fishSeenId === g.id ? ui.g.fishSeen : null;
    if (!seen) {
      try {
        const v = fsLS('gn2-fish-hand-' + g.id + '-' + me);
        seen = v ? JSON.parse(v) : null;
      } catch (_) {
        seen = null;
      }
    }
    ui.g.fishSeen = hand.slice();
    ui.g.fishSeenId = g.id;
    fsLS('gn2-fish-hand-' + g.id + '-' + me, JSON.stringify(hand));
    const bkSeen = ui.g.fishBk && ui.g.fishBkId === g.id ? ui.g.fishBk : null;
    ui.g.fishBk = { p1: g.books.p1.length, p2: g.books.p2.length };
    ui.g.fishBkId = g.id;
    const books = p => g.books[p].map((r, k) => fsStack(r, p, k, bkSeen && k >= bkSeen[p])).join('');
    if (bkSeen && (g.books.p1.length > bkSeen.p1 || g.books.p2.length > bkSeen.p2))
      setTimeout(() => {
        try {
          gnFx('thwip');
          gnFx('pop', { vol: 0.6 });
          if (g.books[me].length > bkSeen[me]) gnImpact('light');
        } catch (e) {
          report(e);
        }
      }, 300);
    const av = p =>
      `<div class="fav ${p}${g.status === 'active' && g.turn === p ? ' on' : ''}"><span class="fring"><b>${ava(p)}</b></span><span class="fnm">${p === me ? 'You' : nm(p)}</span><span class="fbooks ${p === me ? 'mine' : 'opp'}" aria-label="${g.books[p].length} books">${books(p) || '<i class="fnob">no books</i>'}</span></div>`;
    /* opponent's hand: a small fan of backs at the top */
    const on = (g.hands[opp] || []).length,
      ob = Math.min(on, 12),
      ostep = ob > 1 ? Math.min(14, 120 / (ob - 1)) : 0;
    const ofan = Array.from({ length: ob }, (_, k) => {
      const c = k - (ob - 1) / 2;
      return `<span class="fback" style="left:calc(50% + ${(c * ostep - 17).toFixed(1)}px);transform:rotate(${(c * 4).toFixed(1)}deg)"></span>`;
    }).join('');
    /* pond: loose spread of backs */
    const pn = g.deck.length,
      pv = Math.min(pn, 14);
    const pond = Array.from({ length: pv }, (_, k) => {
      const a = fsR(k, 1) * Math.PI * 2,
        rad = Math.sqrt(fsR(k, 2)) * 0.8;
      return `<span class="fback pc${k}" style="left:${(50 + Math.cos(a) * rad * 30).toFixed(1)}%;top:${(50 + Math.sin(a) * rad * 26).toFixed(1)}%;transform:translate(-50%,-50%) rotate(${(fsR(k, 3) * 60 - 30).toFixed(0)}deg)"></span>`;
    }).join('');
    /* centre: one result line (what just happened), or the other player's moves since my last turn */
    let cap = '',
      sub = '';
    if (g.status === 'done') {
      const a = g.books.p1.length,
        b = g.books.p2.length;
      cap =
        g.winner === 'tie'
          ? '<span class="fcap">Tie game</span>'
          : g.winner === me
            ? '<span class="fcap win">You won!</span>'
            : `<span class="fcap lose">${esc(nameOf(g.winner))} won</span>`;
      sub = `${Math.max(a, b)} books to ${Math.min(a, b)}`;
    } else if (L) {
      const ch = L.by !== me ? fsChain(g) : [];
      if (ch.length > 1)
        sub =
          `<span class="fmore">${nm(opp)} went ${ch.length} times:</span>` +
          ch
            .slice(-2)
            .map(e => `<span>${fsLine(e)}</span>`)
            .join('');
      else sub = `<span>${fsResult(g)}</span>`;
    }
    const hint =
      can && !L && fsHintOn()
        ? `<span class="fhelp">Tap a card to ask ${nm(opp)} for that rank. Four of a kind makes a book.</span>`
        : '';
    const status =
      g.status === 'done'
        ? ''
        : can
          ? `<span class="fpill go">Your turn</span>`
          : `<span class="fpill">Waiting for ${esc(nameOf(opp))}...</span>`;
    /* my hand: fanned rows (row split is done by measurement in after so every card keeps a >= 44px band) */
    const n = hand.length;
    const rc = {};
    hand.forEach(cd => {
      const r = rankOf(cd);
      rc[r] = (rc[r] || 0) + 1;
    });
    const cardsH = hand
      .map((cd, k) => {
        const r = rankOf(cd),
          lastOf = k === n - 1 || rankOf(hand[k + 1]) !== r;
        return `<button class="fcard${seen && !seen.includes(cd) ? ' new' : ''}" style="--c:0;--row:0;z-index:${k + 1}" ${can ? `data-act="fish-ask" data-r="${r}"` : 'disabled'} aria-label="${r} of ${suitOf(cd)}">${fsCardSvg(cd)}${lastOf && rc[r] > 1 ? `<i class="fx${rc[r] === 3 ? ' hot' : ''}" aria-hidden="true">×${rc[r]}</i>` : ''}</button>`;
      })
      .join('');
    const foot =
      g.status === 'done'
        ? `<div class="ffoot">${wgAgain(g, `<button class="btn" data-act="fish-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
        : '';
    return `${head('Go Fish')}${FS_DEFS}<div class="fsc${can ? ' mine' : ''}">
      <div class="fhud">${av(me)}<div class="ofan" aria-label="${nm(opp)} has ${on} cards">${ofan}<span class="fcnt">${on}</span></div>${av(opp)}</div>
      <div class="fpond" aria-label="Pond, ${pn} cards">${pond}${pn ? '' : '<span class="fempty">Pond is empty</span>'}<span class="fplab">${pn} left in the pond</span><div class="fmsg">${cap}${sub ? `<small>${sub}</small>` : ''}</div></div>
      <div class="fstat">${status}${hint}</div>
      <div class="fhand" style="--rows:1">${cardsH || '<span class="fnone">No cards</span>'}</div>${foot}
    </div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .fsc');
    if (!sc) return;
    /* fit by measurement: the scene takes the real height under the header */
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top = sc.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    sc.style.height = Math.max(240, Math.floor(vh - top - pb)) + 'px';
    fsSwim(sc.querySelector('.fpond'));
    /* hand rows: as many cards per row as keep a 44px band each; rows stack 46px apart */
    const hd = sc.querySelector('.fhand'),
      cards = [...sc.querySelectorAll('.fcard')];
    if (hd && cards.length) {
      const hw = hd.clientWidth,
        cw = 64,
        per = Math.max(1, Math.floor((hw - cw - 4) / 44) + 1),
        n = cards.length,
        rows = Math.ceil(n / per),
        pr = Math.ceil(n / rows);
      hd.style.setProperty('--rows', rows);
      hd.style.setProperty('--hw', hw + 'px');
      cards.forEach((el, k) => {
        const row = Math.floor(k / pr),
          i = k % pr,
          m = Math.min(pr, n - row * pr);
        el.style.setProperty('--c', (i - (m - 1) / 2).toFixed(2));
        el.style.setProperty('--m', m);
        el.style.setProperty('--row', row);
        el.style.setProperty('--pad', m >= 8 ? '4px' : '24px');
        el.style.setProperty('--rot', m >= 8 ? '0deg' : '2deg');
        el.style.zIndex = row * 20 + i + 1;
      });
    }
    if (g.turn === me && g.last) fsHintDone();
    const prev = ui.g.fishPrev && ui.g.fishPrev.id === g.id ? ui.g.fishPrev : null,
      L = g.last;
    const now = {
      id: g.id,
      p1: (g.hands.p1 || []).length,
      p2: (g.hands.p2 || []).length,
      deck: g.deck.length,
      key: L ? JSON.stringify(L) + g.deck.length : '',
    };
    ui.g.fishPrev = now;
    if (ui.g.fishSent && Date.now() - ui.g.fishSent < 900) {
      fsSay('Sent', 'sent', Math.max(100, 800 - (Date.now() - ui.g.fishSent)));
      ui.g.fishSent = 0;
    }
    const R = s => {
      const e = sc.querySelector(s);
      return e && e.getBoundingClientRect();
    };
    const ctr = r => [r.left + r.width / 2, r.top + r.height / 2];
    /* one card slide, 400ms ease-out (cards slide, they do not teleport) */
    const fly = (from, to, k, face) => {
      const el = document.createElement('span');
      el.className = 'fback ffly';
      if (face) {
        el.className = 'ffly fface';
        el.innerHTML = fsCardSvg(face);
      }
      document.body.appendChild(el);
      const [x0, y0] = from,
        [x1, y1] = to;
      el.style.left = x0 - 19 + 'px';
      el.style.top = y0 - 27 + 'px';
      const a = el.animate(
        [{ transform: `translate(0,0) scale(1)` }, { transform: `translate(${x1 - x0}px,${y1 - y0}px) scale(1.05)` }],
        { duration: 400, delay: k * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' },
      );
      a.onfinish = () => el.remove();
      setTimeout(() => el.remove(), 1200);
    };
    /* opening after the other player moved: their takes slide from my hand to theirs once */
    if (!prev && L && L.by !== me && g.log && g.log[0]) {
      const k = 'gn2-fish-anim-' + g.id + '-' + me,
        st = String(g.log[0].t || '');
      if (fsLS(k) !== st) {
        fsLS(k, st);
        const mh0 = R('.fhand'),
          of0 = R('.ofan');
        const taken = fsChain(g).flatMap(e => e.got || []);
        if (mh0 && of0 && taken.length) taken.slice(0, 4).forEach((cd, j) => fly(ctr(mh0), ctr(of0), j, cd));
      }
    }
    if (!prev || !L || prev.key === now.key) return;
    const pond = R('.fpond'),
      mh = R('.fhand'),
      of = R('.ofan');
    if (!pond || !mh || !of) return;
    const got = /and got (\d)/.exec(L.msg || '');
    const toMe = L.by === me,
      dst = toMe ? ctr(mh) : ctr(of);
    if (got) {
      const src = toMe ? ctr(of) : ctr(mh);
      for (let k = 0; k < +got[1]; k++) fly(src, dst, k);
    } else if (L.fished && prev.deck > now.deck) fly(ctr(pond), dst, 0, toMe ? L.fished : null);
  },
  async act(a, t, g) {
    if (a === 'fish-start') return this.start();
    if (a === 'fish-again') {
      if (g) return wgRematch(g, () => this.start());
      return this.start();
    }
    if (!g || a !== 'fish-ask' || g.turn !== me || g.status !== 'active') return;
    const rank = t.dataset.r,
      opp = other(me),
      H = { p1: [...g.hands.p1], p2: [...g.hands.p2] },
      deck = [...g.deck],
      B = { p1: [...g.books.p1], p2: [...g.books.p2] };
    const got = H[opp].filter(c => rankOf(c) === rank);
    let again = false,
      msg,
      fished = null;
    if (got.length) {
      H[opp] = H[opp].filter(c => rankOf(c) !== rank);
      H[me].push(...got);
      again = true;
      msg = `${nameOf(me)} asked for ${rank}s and got ${got.length}`;
    } else if (deck.length) {
      fished = deck.shift();
      H[me].push(fished);
      if (rankOf(fished) === rank) {
        again = true;
        msg = `Go fish! ${nameOf(me)} fished a ${rank} and goes again`;
      } else msg = `${nameOf(me)} asked for ${rank}s. Go fish!`;
    } else msg = `${nameOf(me)} asked for ${rank}s. The pond is empty`;
    const before = B[me].length;
    fishBooks(H, B);
    if (B[me].length > before) msg = msg.replace(/[.!]$/, '') + `. New book of ${B[me].slice(-1)[0]}s!`;
    const fill = {};
    for (const p of P)
      if (!H[p].length && deck.length) {
        const c = deck.shift();
        H[p].push(c);
        fill[p] = c;
      }
    let turn = again ? me : opp;
    if (!H[turn].length) turn = other(turn);
    const ent = {
      by: me,
      t: Date.now(),
      r: rank,
      got,
      f: fished,
      book: B[me].length > before ? B[me].slice(-1)[0] : null,
    };
    if (Object.keys(fill).length) ent.fill = fill;
    const patch = {
      hands: H,
      deck,
      books: B,
      turn,
      last: { by: me, msg, fished },
      log: [ent, ...(g.log || [])].slice(0, 12),
    };
    if (B.p1.length + B.p2.length === 13 || (!H.p1.length && !H.p2.length)) {
      patch.status = 'done';
      patch.winner = B.p1.length === B.p2.length ? 'tie' : B.p1.length > B.p2.length ? 'p1' : 'p2';
    }
    if (turn !== me && !patch.status) ui.g.fishSent = Date.now();
    await upd(g, patch);
  },
};
