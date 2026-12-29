/* Made by tools/one-phone-rules.js from server/games/tvfish.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Go Fish on the TV, 1-6 players. Same rules as the phone game: on your turn pick a card from your hand
// a player to ask. If they have that rank they hand over every one and you go again. If not, Go Fish: draw from the pond
// if you fish up the rank you asked for, go again. Four of a kind is a book. Most books wins (ties share it). Solo plays a computer.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],
  SUITS = ['S', 'H', 'D', 'C'];
const TURN_MS = 40000,
  STEP_MS = 1600;
const rankOf = c => c.slice(0, -1);
function shuffle(a, r) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
module.exports = {
  key: 'tvfish',
  title: 'Go Fish',
  icon: '🐟',
  cat: 'Board',
  min: 1,
  max: 6,
  blurb: 'Ask anyone for a rank you hold. Wrong guess? Go fish. Collect sets of four. Most books wins.',
  create(ctx, o) {
    let P = (ctx.players || ['p1']).slice(0, 6);
    if (P.length === 1) P = [P[0], 'cpu'];
    const deck = shuffle(
        RANKS.flatMap(r => SUITS.map(s => r + s)),
        ctx.rng,
      ),
      n = P.length <= 3 ? 7 : 5,
      hands = {},
      books = {};
    for (const s of P) {
      hands[s] = deck.splice(0, n);
      books[s] = [];
    }
    const st = { P, hands, deck, books, turn: P[0], phase: 'play', k: 0, last: null, asked: {}, refused: {}, opts: o };
    for (const s of P) lay(st, s);
    return st;
  },
  begin(st, ctx) {
    fix(st, ctx);
    arm(st, ctx);
  },
  input(st, s, m, ctx) {
    if (st.phase === 'play' && s === st.turn && !st.busy && m.a === 'ask')
      ask(st, s, String(m.to || ''), String(m.r || ''), ctx);
  },
  gone(st, s, ctx) {
    if (st.phase === 'play' && st.turn === s && !st.busy) arm(st, ctx);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      turn: st.turn,
      k: st.k,
      last: st.last,
      pond: st.deck.length,
      dl: st.dl,
      busy: !!st.busy,
      solo: st.P.includes('cpu'),
      n: Object.fromEntries(st.P.map(s => [s, st.hands[s].length])),
      books: st.books,
      scores: Object.fromEntries(st.P.map(s => [s, st.books[s].length])),
    };
  },
  priv(st, s) {
    return { hand: sortHand(st.hands[s] || []) };
  },
};
function sortHand(h) {
  return h.slice().sort((a, b) => RANKS.indexOf(rankOf(a)) - RANKS.indexOf(rankOf(b)) || a.localeCompare(b));
}
// lay down any four of a kind; returns the ranks booked
function lay(st, s) {
  const c = {},
    out = [];
  for (const x of st.hands[s]) c[rankOf(x)] = (c[rankOf(x)] || 0) + 1;
  for (const r of Object.keys(c))
    if (c[r] === 4) {
      st.hands[s] = st.hands[s].filter(x => rankOf(x) !== r);
      st.books[s].push(r);
      out.push(r);
    }
  return out;
}
const total = st => st.P.reduce((a, s) => a + st.books[s].length, 0);
// an empty hand draws one from the pond; if it can't, the turn moves to someone who can play
function fix(st, ctx) {
  for (let n = 0; n <= st.P.length; n++) {
    const s = st.turn;
    if (!st.hands[s].length && st.deck.length) {
      st.hands[s].push(st.deck.shift());
      lay(st, s);
    }
    if (st.hands[s].length && others(st, s).length) return true;
    if (total(st) >= 13 || (st.P.every(x => !st.hands[x].length) && !st.deck.length)) break;
    st.turn = st.P[(st.P.indexOf(s) + 1) % st.P.length];
    if (n === st.P.length) break;
  }
  end(st, ctx);
  return false;
}
const others = (st, s) => st.P.filter(x => x !== s && st.hands[x].length);
function ask(st, s, to, r, ctx) {
  if (!st.hands[s].some(c => rankOf(c) === r) || to === s || !st.P.includes(to) || !st.hands[to].length) return;
  ctx.cancel(st.tm);
  st.k++;
  (st.asked[s] = st.asked[s] || {})[r] = st.k;
  const give = st.hands[to].filter(c => rankOf(c) === r),
    L = { k: st.k, by: s, to, r, got: give.length };
  if (!give.length) (st.refused[to] = st.refused[to] || {})[r] = st.k;
  if (give.length) {
    st.hands[to] = st.hands[to].filter(c => rankOf(c) !== r);
    st.hands[s].push(...give);
    L.again = 1;
    L.cards = give;
  } else if (st.deck.length) {
    const d = st.deck.shift();
    st.hands[s].push(d);
    L.fished = 1;
    L.fishCard = d;
    if (rankOf(d) === r) L.again = L.lucky = 1;
  } else L.empty = 1;
  // they surely do not hold r now; the asker does
  if (st.asked[to]) delete st.asked[to][r];
  const bk = lay(st, s);
  if (bk.length) {
    L.book = bk;
    for (const x of st.P) if (st.asked[x]) for (const b of bk) delete st.asked[x][b];
  }
  st.last = L;
  if (bk.length) ctx.lavi('cheer', `${ctx.names[s] || (s === 'cpu' ? 'The computer' : s)} made a book!`);
  if (total(st) >= 13) return end(st, ctx);
  st.busy = 1;
  st.tm = ctx.after(STEP_MS, () => {
    st.busy = 0;
    if (!L.again || (!st.hands[s].length && !st.deck.length)) st.turn = st.P[(st.P.indexOf(s) + 1) % st.P.length];
    if (fix(st, ctx)) arm(st, ctx);
  });
}
// turn clock; the computer (solo) and seats without a phone ask for themselves
function arm(st, ctx) {
  ctx.cancel(st.tm);
  const s = st.turn,
    k = st.k,
    auto = s === 'cpu' || (!ctx.isOn(s) && !(ctx.isBot && ctx.isBot(s)));
  const t = auto ? (s === 'cpu' ? 1800 : 2500) : TURN_MS * ctx.tmul;
  st.dl = Date.now() + t;
  st.tm = ctx.after(
    t,
    () => {
      if (st.phase === 'play' && st.turn === s && st.k === k && !st.busy) {
        const m = pickAsk(st, s, s === 'cpu' ? 0.8 : 0.3);
        if (m) ask(st, s, m.to, m.r, ctx);
      }
    },
    s,
  );
}
// a decent ask: someone who asked for a rank I hold probably still has it; otherwise the rank I hold most, from whoever holds most cards
function pickAsk(st, s, smart) {
  let mine = st.hands[s].map(rankOf);
  const opp = others(st, s);
  if (!mine.length || !opp.length) return null;
  if (Math.random() < smart) {
    const fresh = mine.filter(r => !opp.every(o => st.k - ((st.refused[o] || {})[r] || -99) < 6));
    if (fresh.length) mine = fresh;
  } // they just said no to that rank
  if (Math.random() < smart)
    for (const o of opp) {
      const a = st.asked[o] || {};
      const r = mine.find(x => a[x]);
      if (r) return { to: o, r };
    }
  const c = {};
  for (const r of mine) c[r] = (c[r] || 0) + 1;
  const best = Object.keys(c).sort((a, b) => c[b] - c[a]);
  const r = Math.random() < smart ? best[0] : mine[Math.floor(Math.random() * mine.length)];
  const to =
    Math.random() < smart
      ? opp.slice().sort((a, b) => st.hands[b].length - st.hands[a].length)[0]
      : opp[Math.floor(Math.random() * opp.length)];
  return { to, r };
}
function end(st, ctx) {
  if (st.phase === 'done') return;
  ctx.cancel(st.tm);
  st.phase = 'done';
  st.busy = 0;
  const sc = s => st.books[s].length,
    nm = s => (s === 'cpu' ? 'The computer' : ctx.names[s] || s),
    H = st.P.filter(s => s !== 'cpu');
  if (st.P.includes('cpu')) {
    const me = H[0],
      a = sc(me),
      b = sc('cpu');
    return ctx.after(1500, () =>
      ctx.finish(
        a > b ? me : a === b ? 'tie' : 'coop-lose',
        a > b
          ? `${nm(me)} beats the computer ${a} books to ${b}`
          : a === b
            ? `${a} books each, a tie with the computer`
            : `The computer wins ${b} books to ${a}`,
        [{ s: me, t: 'Books', v: String(a) }],
      ),
    );
  }
  const top = Math.max(...H.map(sc)),
    w = H.filter(s => sc(s) === top);
  const hl = [...H]
    .sort((a, b) => sc(b) - sc(a))
    .slice(0, 3)
    .map(s => ({ s, t: 'Books', v: String(sc(s)) }));
  ctx.after(1500, () =>
    ctx.finish(
      w.length > 1 ? 'tie' : w[0],
      w.length > 1 ? `${andList(w.map(nm))} tie with ${top} books` : `${nm(w[0])} wins with ${top} books`,
      hl,
    ),
  );
}
module.exports._t = { pickAsk, ask, lay, RANKS };

(window.TV3D_MODS=window.TV3D_MODS||{})["tvfish"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvfish"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvfish"})||module.exports})();
