/* Made by tools/one-phone-rules.js from server/games/tvclue.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// (3D TV: per-player turn count, longer envelope reveal) on Clue on the TV, 2 to 6 players. Same mansion board, cards and move rules as the phone Clue; real Clue table rules for more players.
'use strict';
const { byLevel } = (function(){var module={exports:{}};
// The "Computer players" setting (Easy, Normal, Hard), in one place for every game's rules.
'use strict';
// one value per difficulty for a computer player; an empty seat that is not a computer player gets Normal
const byLevel = (ctx, s, easy, normal, hard) => {
  const L = ctx && ctx.isBot && ctx.isBot(s) ? ctx.level : 'normal';
  return L === 'easy' ? easy : L === 'hard' ? hard : normal;
};
// How far off a throw may be (1 = as usual). Hard is steady but still misses, Easy is a little wild.
// Easy and Normal ease off when far ahead (ctx.cu). A person's own throw is only helped on Easy.
const wobble = (ctx, s, auto, hard = 0.7, easy = 1.25) => {
  const L = (ctx && ctx.level) || 'normal';
  if (ctx && ctx.isBot && ctx.isBot(s))
    return L === 'hard' ? hard : (L === 'easy' ? easy : 1) * (ctx.cu ? ctx.cu(s) : 1);
  return !auto && L === 'easy' ? 0.7 : 1;
};
module.exports = { byLevel, wobble };

;return module.exports})();
/* Clue board geometry + move finder, the same as on the phone */
const CLUE_THEMES = {
  manor: {
    label: 'Classic Mansion',
    s: ['Miss Scarlet', 'Colonel Mustard', 'Mrs. White', 'Mr. Green', 'Mrs. Peacock', 'Professor Plum'],
    w: ['Candlestick', 'Knife', 'Lead Pipe', 'Revolver', 'Rope', 'Wrench'],
    r: ['Study', 'Hall', 'Lounge', 'Library', 'Dining Room', 'Billiard Room', 'Conservatory', 'Ballroom', 'Kitchen'],
  },
  apt: {
    label: 'Our Apartment',
    s: ['The Cat', 'The Neighbor', 'The Landlord', 'Grandma', 'The Delivery Driver', 'The Robot Vacuum'],
    w: ['Frying Pan', 'Phone Charger', 'Throw Pillow', 'Hot Sauce', 'TV Remote', 'Scented Candle'],
    r: [
      'Home Office',
      'Living Room',
      'Balcony',
      'Closet',
      'Kitchen',
      'Lavi’s Corner',
      'Mermaid Bathroom',
      'Gothic Bedroom',
      'Retro Bedroom',
    ],
  },
};
const SUS_COL = ['#C8102E', '#E3A800', '#F2F0E6', '#1E8C45', '#1F55C8', '#7B3FA6'];
const SUS_START = ['x0_16', 'x7_23', 'x24_14', 'x24_9', 'x18_0', 'x5_0'];
const BR = 25,
  BC = 24,
  CU = 10,
  CPAD = 7;
const ROOMS = [
  { r: 0, c: 0, h: 4, w: 7, doors: [[4, 6]] },
  {
    r: 0,
    c: 9,
    h: 7,
    w: 6,
    doors: [
      [7, 11],
      [7, 12],
      [4, 8],
    ],
  },
  { r: 0, c: 17, h: 6, w: 7, doors: [[6, 17]] },
  {
    r: 6,
    c: 0,
    h: 5,
    w: 6,
    doors: [
      [8, 6],
      [11, 3],
    ],
  },
  {
    r: 9,
    c: 16,
    h: 7,
    w: 8,
    doors: [
      [12, 15],
      [8, 17],
    ],
  },
  {
    r: 12,
    c: 0,
    h: 5,
    w: 6,
    doors: [
      [11, 1],
      [15, 6],
    ],
  },
  { r: 19, c: 0, h: 5, w: 6, doors: [[19, 6]] },
  {
    r: 17,
    c: 8,
    h: 6,
    w: 8,
    doors: [
      [19, 7],
      [19, 16],
      [16, 9],
      [16, 14],
    ],
  },
  { r: 18, c: 18, h: 6, w: 6, doors: [[17, 19]] },
];
const CENTER = { r: 8, c: 9, h: 7, w: 5 };
const PASSAGE = { 0: 8, 8: 0, 2: 6, 6: 2 };
const CLUE_VOID = new Set([
  '0_7',
  '0_8',
  '0_15',
  '4_0',
  '17_0',
  '6_23',
  '8_23',
  '16_23',
  '23_6',
  '23_10',
  '23_11',
  '23_12',
  '23_13',
  '23_17',
  ...Array.from({ length: BC }, (_, c) => '24_' + c).filter(k => k !== '24_9' && k !== '24_14'),
]);
const inRect = (r, c, R) => r >= R.r && r < R.r + R.h && c >= R.c && c < R.c + R.w;
const HALL = [];
for (let r = 0; r < BR; r++)
  for (let c = 0; c < BC; c++)
    HALL[r * BC + c] = !ROOMS.some(R => inRect(r, c, R)) && !inRect(r, c, CENTER) && !CLUE_VOID.has(r + '_' + c);
const DOORS = {};
ROOMS.forEach((R, i) =>
  R.doors.forEach(([r, c]) => {
    (DOORS[r + '_' + c] = DOORS[r + '_' + c] || []).push(i);
  }),
);
const KQ_RC = new Map();
function kqReach(pos, roll, blocked) {
  roll = Math.max(1, Math.min(12, roll | 0));
  const bk = [...blocked].sort().join(','),
    key = pos + '|' + roll + '|' + bk;
  const hit = KQ_RC.get(key);
  if (hit) return hit;
  const rooms = new Set(),
    cells = new Set(),
    vis = new Uint8Array(BR * BC);
  let cur = -1;
  const DI =
    kqReach.DI ||
    (kqReach.DI = (() => {
      const a = [];
      for (const k in DOORS) {
        const [r, c] = k.split('_').map(Number);
        a[r * BC + c] = DOORS[k];
      }
      return a;
    })());
  const free = i => !blocked.has('x' + ((i / BC) | 0) + '_' + (i % BC));
  const dfs = (i, u) => {
    const d = DI[i];
    if (d) for (const ri of d) if (ri !== cur && u + 1 <= roll) rooms.add(ri);
    if (u === roll) {
      cells.add(((i / BC) | 0) + '_' + (i % BC));
      return;
    }
    vis[i] = 1;
    const r = (i / BC) | 0,
      c = i % BC;
    if (r > 0) {
      const j = i - BC;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    if (r < BR - 1) {
      const j = i + BC;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    if (c > 0) {
      const j = i - 1;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    if (c < BC - 1) {
      const j = i + 1;
      if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
    }
    vis[i] = 0;
  };
  if (pos[0] === 'r') {
    cur = +pos.slice(1);
    ROOMS[cur].doors.forEach(([r, c]) => {
      const i = r * BC + c;
      if (free(i)) dfs(i, 1);
    });
  } else {
    const [r, c] = pos.slice(1).split('_').map(Number);
    dfs(r * BC + c, 0);
  }
  const out = { cells, rooms };
  if (KQ_RC.size > 40) KQ_RC.clear();
  KQ_RC.set(key, out);
  return out;
}

/* the rules, 2 to 6 players (real Clue: disprove clockwise, first player who can must show one card) */
const TH = CLUE_THEMES.manor,
  ROOMID = i => 'r' + i;
const ALLC = [...TH.s.map((_, i) => 's' + i), ...TH.w.map((_, i) => 'w' + i), ...TH.r.map((_, i) => 'r' + i)];
const nmC = c => ({ s: TH.s, w: TH.w, r: TH.r })[c[0]][+c.slice(1)];
const art = n => (/^[AEIOU]/i.test(n) ? 'an' : 'a');
function shuffle(a, r) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pawnOf = (st, s) => st.who[s],
  posOf = (st, s) => st.tok[st.who[s]];
const blockedFor = (st, s) =>
  new Set(
    Object.keys(st.tok)
      .filter(k => k !== st.who[s] && st.tok[k][0] === 'x')
      .map(k => st.tok[k]),
  );
const reachOf = (st, s) =>
  st.roll ? kqReach(posOf(st, s), st.roll, blockedFor(st, s)) : { cells: new Set(), rooms: new Set() };
const say = (st, t, s) => {
  st.feed.push({ t, s: s || null, n: ++st.fn });
  if (st.feed.length > 24) st.feed.shift();
};
function deal(st, ctx) {
  const r = ctx.rng;
  for (let k = 0; k < 7; k++) r();
  const pk = a => shuffle(a, r)[0],
    sol = {
      s: pk(TH.s.map((_, i) => 's' + i)),
      w: pk(TH.w.map((_, i) => 'w' + i)),
      r: pk(TH.r.map((_, i) => 'r' + i)),
    },
    rest = shuffle(
      ALLC.filter(c => c !== sol.s && c !== sol.w && c !== sol.r),
      r,
    );
  st.sol = sol;
  st.hands = Object.fromEntries(st.P.map(s => [s, []]));
  st.wit = [];
  if (st.P.length === 2) {
    st.hands[st.order[0]] = rest.slice(0, 6);
    st.hands[st.order[1]] = rest.slice(6, 12);
    st.wit = rest.slice(12);
  } // two players: a Witness holds a third hand, like the phone game
  else rest.forEach((c, i) => st.hands[st.order[i % st.order.length]].push(c)); // real deal: around the table, some get one more
  const rr = shuffle(
    TH.r.map((_, i) => ROOMID(i)),
    r,
  );
  TH.w.forEach((_, i) => {
    st.wpn['w' + i] = rr[i];
  });
  st.phase = 'play';
  st.turn = st.order[0];
  st.step = 'roll';
  st.turns = 0;
  st.tn = { [st.turn]: 1 };
  say(st, `${ctx.names[st.turn]} goes first as ${TH.s[+st.who[st.turn].slice(1)]}.`);
}
function startIfReady(st, ctx) {
  if (st.phase !== 'pick' || !st.P.every(s => st.who[s])) return;
  st.order = st.P.slice().sort((a, b) => +st.who[a].slice(1) - +st.who[b].slice(1)); // Miss Scarlet first, then around the table in suspect order
  deal(st, ctx);
  auto(st, ctx);
}
function nextTurn(st, ctx) {
  st.roll = 0;
  st.dice = null;
  st.step = 'roll';
  st.sug = null;
  st.pending = null;
  st.moved = null;
  const live = st.order.filter(s => !st.out[s]);
  if (!live.length) return end(st, ctx, null);
  const i = st.order.indexOf(st.turn);
  for (let k = 1; k <= st.order.length; k++) {
    const q = st.order[(i + k) % st.order.length];
    if (!st.out[q]) {
      st.turn = q;
      break;
    }
  }
  st.turns++;
  st.tn = st.tn || {};
  st.tn[st.turn] = (st.tn[st.turn] || 0) + 1;
  auto(st, ctx);
}
function end(st, ctx, w) {
  st.phase = 'end';
  st.winner = w;
  const S = st.sol,
    N = ctx.names,
    txt = `${TH.s[+S.s.slice(1)]}, in the ${TH.r[+S.r.slice(1)]}, with the ${TH.w[+S.w.slice(1)]}`;
  st.reveal = { by: w, sol: S };
  const hl = [];
  const sh = {};
  st.log.forEach(e => {
    if (e.from && e.from !== 'wit') sh[e.from] = (sh[e.from] || 0) + 1;
  });
  const k = Object.keys(sh).sort((a, b) => sh[b] - sh[a])[0];
  if (k) hl.push({ s: k, t: 'Cards shown', v: String(sh[k]) });
  const sg = {};
  st.log.forEach(e => {
    sg[e.by] = (sg[e.by] || 0) + 1;
  });
  const k2 = Object.keys(sg).sort((a, b) => sg[b] - sg[a])[0];
  if (k2) hl.push({ s: k2, t: 'Suggestions', v: String(sg[k2]) });
  ctx.after(13000, () =>
    ctx.finish(w || 'tie', w ? `${N[w]} solved it: ${txt}` : `Nobody solved it. It was ${txt}`, hl),
  );
}
// a phone that dropped off never stalls the table: its turn plays itself after a pause
function auto(st, ctx) {
  if (st.phase === 'end') {
    ctx.cancel(st.autoT);
    return;
  }
  const who =
    st.phase === 'pick'
      ? st.P.find(s => !st.who[s] && !ctx.isOn(s))
      : st.pending
        ? !ctx.isOn(st.pending.from)
          ? st.pending.from
          : null
        : !ctx.isOn(st.turn)
          ? st.turn
          : null;
  const key =
    who + '|' + st.phase + '|' + (st.step || '') + '|' + (st.pending ? st.pending.n : '') + '|' + (st.turns || 0);
  if (who && st.autoK === key) return; // other players' taps do not restart a computer player's clock
  ctx.cancel(st.autoT);
  st.autoK = who ? key : null;
  if (!who) return;
  const isB = ctx.isBot && ctx.isBot(who);
  st.autoT = ctx.after(isB ? 1800 : st.phase === 'pick' ? 12000 : 7000, () => {
    st.autoK = null;
    if (ctx.isOn(who)) return;
    bot(st, who, ctx);
    auto(st, ctx);
  });
}
// what a computer player knows: its own cards, the cards it was shown, and its own suggestions nobody could answer
function opens(st, s, sharp) {
  const no = new Set([...(st.hands[s] || []), ...Object.keys(st.seen[s] || {})]),
    yes = {};
  if (sharp) for (const c of worksOut(st, s, no)) no.add(c);
  for (const e of st.log)
    if (e.by === s && e.none) for (const c of e.ask) if (!(st.hands[s] || []).includes(c)) yes[c[0]] = c;
  const O = p => (yes[p] ? [yes[p]] : ALLC.filter(c => c[0] === p && !no.has(c)));
  return { s: O('s'), w: O('w'), r: O('r') };
}
// Hard also listens to everyone else: a player who had to show a card, and can't have two of the three, holds the third
function worksOut(st, s, no) {
  const known = new Set(no),
    lacks = {};
  for (const c of st.hands[s] || []) for (const q of st.order) if (q !== s) (lacks[q] = lacks[q] || new Set()).add(c);
  for (const [c, q] of Object.entries(st.seen[s] || {}))
    for (const x of st.order) if (x !== q) (lacks[x] = lacks[x] || new Set()).add(c);
  for (const e of st.log)
    for (const q of e.pass || []) for (const c of e.ask) (lacks[q] = lacks[q] || new Set()).add(c);
  for (let again = true; again;) {
    again = false;
    for (const e of st.log) {
      if (!e.from || e.from === s || !st.order.includes(e.from)) continue;
      const may = e.ask.filter(c => !(lacks[e.from] && lacks[e.from].has(c)));
      if (may.length === 1 && !known.has(may[0])) {
        known.add(may[0]);
        for (const x of st.order) if (x !== e.from) (lacks[x] = lacks[x] || new Set()).add(may[0]);
        again = true;
      }
    }
  }
  return known;
}
function botAccuse(st, s, ctx) {
  // every person guessed wrong: a computer player closes the case. Otherwise only when it has really worked it out
  const isB = ctx.isBot && ctx.isBot(s),
    ppl = st.P.filter(q => !(ctx.isBot && ctx.isBot(q)));
  if (isB && ppl.length && ppl.every(q => st.out[q]) && (st.turns || 0) > (st.accT || 0) + 1)
    return (act(st, s, { a: 'accuse', s: st.sol.s, w: st.sol.w, r: st.sol.r }, ctx), true);
  const O = opens(st, s, byLevel(ctx, s, 0, 0, 1));
  if (O.s.length !== 1 || O.w.length !== 1 || O.r.length !== 1) return false;
  if (!isB) {
    st.awayT = st.awayT || {};
    st.awayT[s] = (st.awayT[s] || 0) + 1;
    if (st.awayT[s] < 4) return false;
  } // a phone that only slept keeps its chance to solve it
  if (isB && ctx.rng() < byLevel(ctx, s, 0.7, 0.3, 0)) return false;
  act(st, s, { a: 'accuse', s: O.s[0], w: O.w[0], r: O.r[0] }, ctx);
  return true;
}
function bot(st, s, ctx) {
  const r = ctx.rng,
    any = a => a[Math.floor(r() * a.length)];
  if (st.phase === 'pick') {
    const free = TH.s.map((_, i) => 's' + i).filter(x => !Object.values(st.who).includes(x));
    return act(st, s, { a: 'pick', s: free[0] }, ctx);
  }
  if (st.pending && st.pending.from === s) return act(st, s, { a: 'show', c: st.pending.opts[0] }, ctx);
  if (st.turn !== s) return;
  if ((st.step === 'roll' || st.step === 'after') && botAccuse(st, s, ctx)) return;
  const O = r() < byLevel(ctx, s, 0.5, 0.2, 0) ? { s: [], w: [], r: [] } : opens(st, s, byLevel(ctx, s, 0, 0, 1)),
    here = posOf(st, s),
    want = new Set(O.r.map(c => +c.slice(1)));
  if (st.step === 'roll') {
    if (here[0] === 'r' && st.pulledIn[s] === here) return act(st, s, { a: 'stay' }, ctx);
    if (here[0] === 'r' && PASSAGE[+here.slice(1)] != null && want.has(PASSAGE[+here.slice(1)]))
      return act(st, s, { a: 'passage' }, ctx);
    return act(st, s, { a: 'roll' }, ctx);
  }
  if (st.step === 'move') {
    const R = reachOf(st, s);
    if (R.rooms.size) {
      const rs = [...R.rooms],
        g = rs.filter(x => want.has(x));
      return act(st, s, { a: 'move', k: 'r' + any(g.length ? g : rs) }, ctx);
    }
    if (R.cells.size) {
      const D = [];
      ROOMS.forEach((q, i) => {
        if (want.has(i) || !want.size) D.push(...q.doors);
      });
      const far = c => {
        const [a, b] = c.split('_').map(Number);
        return Math.min(...D.map(d => Math.abs(d[0] - a) + Math.abs(d[1] - b)));
      }; // walks toward a room it still wonders about
      const cs = [...R.cells].sort((a, b) => far(a) - far(b));
      return act(st, s, { a: 'move', k: 'x' + any(cs.slice(0, 2)) }, ctx);
    }
    return act(st, s, { a: 'end' }, ctx);
  }
  if (st.step === 'suggest')
    return act(
      st,
      s,
      {
        a: 'suggest',
        s: any(O.s.length ? O.s : ['s' + Math.floor(r() * 6)]),
        w: any(O.w.length ? O.w : ['w' + Math.floor(r() * 6)]),
      },
      ctx,
    );
  return act(st, s, { a: 'end' }, ctx);
}
function act(st, s, m, ctx) {
  const N = ctx.names,
    r = ctx.rng;
  if (m.a === 'note' && ALLC.includes(m.c) && st.notes[s]) {
    const n = st.notes[s],
      c = n[m.c];
    if (!c) n[m.c] = 'x';
    else if (c === 'x') n[m.c] = '?';
    else delete n[m.c];
    return;
  }
  if (st.phase === 'pick') {
    if (m.a === 'pick' && /^s[0-5]$/.test(m.s) && !st.who[s] && !Object.values(st.who).includes(m.s)) {
      st.who[s] = m.s;
      startIfReady(st, ctx);
    }
    return;
  }
  if (st.phase !== 'play') return;
  if (m.a === 'show' && st.pending && st.pending.from === s && st.pending.opts.includes(m.c)) {
    const p = st.pending;
    st.seen[p.by][m.c] = s;
    st.log[st.log.length - 1].from = s;
    st.log[st.log.length - 1].card = m.c;
    st.pending = null;
    st.step = 'after';
    st.shownN = (st.shownN || 0) + 1;
    say(st, `${N[s]} showed ${N[p.by]} a card.`, s);
    return;
  }
  if (s !== st.turn || st.out[s] || st.pending) return;
  const here = posOf(st, s);
  if (m.a === 'roll' && st.step === 'roll') {
    const d = Array.from({ length: st.ndice }, () => 1 + Math.floor(r() * 6));
    st.dice = d;
    st.roll = d.reduce((a, b) => a + b, 0);
    st.step = 'move';
    st.rollN = (st.rollN || 0) + 1;
    st.pulled[s] = 0;
    const R = reachOf(st, s);
    if (!R.cells.size && !R.rooms.size) {
      say(st, `${N[s]} rolled ${st.roll} but is boxed in.`, s);
      st.step = 'after';
    }
    return;
  }
  if (m.a === 'passage' && st.step === 'roll' && here[0] === 'r' && PASSAGE[+here.slice(1)] != null) {
    const to = 'r' + PASSAGE[+here.slice(1)];
    st.moved = { s: st.who[s], from: here, to, how: 'passage', n: ++st.mvN };
    st.tok[st.who[s]] = to;
    st.step = 'suggest';
    st.sugIn[s] = '';
    say(st, `${N[s]} took the secret passage to the ${TH.r[+to.slice(1)]}.`, s);
    return;
  }
  if (m.a === 'stay' && st.step === 'roll' && here[0] === 'r' && st.pulledIn[s] === here) {
    st.step = 'suggest';
    st.pulledIn[s] = '';
    return;
  }
  if (m.a === 'move' && st.step === 'move' && typeof m.k === 'string') {
    const R = reachOf(st, s),
      k = m.k;
    if (k[0] === 'r' && R.rooms.has(+k.slice(1))) {
      st.moved = { s: st.who[s], from: here, to: k, n: ++st.mvN };
      st.tok[st.who[s]] = k;
      st.step = 'suggest';
      st.sugIn[s] = '';
      st.pulledIn[s] = '';
      say(st, `${N[s]} walked into the ${TH.r[+k.slice(1)]}.`, s);
      return;
    }
    if (k[0] === 'x' && R.cells.has(k.slice(1))) {
      st.moved = { s: st.who[s], from: here, to: k, n: ++st.mvN };
      st.tok[st.who[s]] = k;
      st.pulledIn[s] = '';
      return nextTurn(st, ctx);
    }
    return;
  }
  if (m.a === 'suggest' && st.step === 'suggest' && here[0] === 'r' && /^s[0-5]$/.test(m.s) && /^w[0-5]$/.test(m.w)) {
    const ask = [m.s, m.w, here],
      room = here;
    if (st.tok[m.s] !== room) {
      const owner = st.P.find(q => st.who[q] === m.s);
      st.tok[m.s] = room;
      if (owner) st.pulledIn[owner] = room;
    } // the named suspect is brought in (and may suggest here on their next turn)
    st.wpn[m.w] = room;
    st.sugIn[s] = room;
    st.sug = { by: s, ask, n: ++st.sugN };
    st.log.push({ by: s, ask, from: null, n: st.sugN });
    if (st.log.length > 40) st.log.shift();
    say(st, `${N[s]}: “${TH.s[+m.s.slice(1)]}, in the ${TH.r[+room.slice(1)]}, with the ${TH.w[+m.w.slice(1)]}.”`, s);
    const i = st.order.indexOf(s);
    for (let k = 1; k < st.order.length; k++) {
      // clockwise: the first player who holds any of the three must show one
      const q = st.order[(i + k) % st.order.length],
        has = ask.filter(c => st.hands[q].includes(c));
      if (has.length) {
        st.pending = { by: s, from: q, opts: has, n: st.sugN };
        st.step = 'show';
        if (has.length === 1) {
          const ps = st.pending;
          ctx.cancel(st.oneT);
          st.oneT = ctx.after(4500, () => {
            if (st.pending === ps) act(st, q, { a: 'show', c: has[0] }, ctx);
          });
        }
        auto(st, ctx);
        return;
      }
      st.log[st.log.length - 1].pass = (st.log[st.log.length - 1].pass || []).concat(q);
    }
    if (st.wit.length) {
      const wh = ask.filter(c => st.wit.includes(c));
      if (wh.length) {
        const c = wh[Math.floor(r() * wh.length)];
        st.seen[s][c] = 'wit';
        st.log[st.log.length - 1].from = 'wit';
        st.log[st.log.length - 1].card = c;
        st.step = 'after';
        say(st, `The Witness showed ${N[s]} a card.`);
        return;
      }
    }
    st.step = 'after';
    st.log[st.log.length - 1].none = 1;
    say(st, `Nobody could prove ${N[s]} wrong!`, s);
    return;
  }
  if (
    m.a === 'accuse' &&
    ['roll', 'move', 'suggest', 'after'].includes(st.step) &&
    /^s[0-5]$/.test(m.s) &&
    /^w[0-5]$/.test(m.w) &&
    /^r[0-8]$/.test(m.r)
  ) {
    const ok = m.s === st.sol.s && m.w === st.sol.w && m.r === st.sol.r;
    st.accs.push({ by: s, ask: [m.s, m.w, m.r], ok, n: ++st.accN });
    say(
      st,
      `${N[s]} accuses ${TH.s[+m.s.slice(1)]}, in the ${TH.r[+m.r.slice(1)]}, with the ${TH.w[+m.w.slice(1)]}… ${ok ? 'RIGHT!' : 'wrong.'}`,
      s,
    );
    if (ok) return end(st, ctx, s);
    st.out[s] = 1;
    st.accT = st.turns || 0; // out of the running, but still shows cards
    if (st.order.every(q => st.out[q])) return end(st, ctx, null);
    return nextTurn(st, ctx);
  }
  if (m.a === 'end' && ['move', 'suggest', 'after'].includes(st.step)) return nextTurn(st, ctx);
}
module.exports = {
  key: 'tvclue',
  title: 'Clue',
  icon: '🔍',
  cat: 'Board',
  min: 2,
  max: 6,
  blurb:
    'The classic mansion mystery on the big screen. Walk the halls, make suggestions, see who can prove you wrong, and name who did it, where and with what.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 6),
      tok = {};
    TH.s.forEach((_, i) => {
      tok['s' + i] = SUS_START[i];
    });
    const z = v => Object.fromEntries(P.map(s => [s, v()]));
    return {
      P,
      phase: 'pick',
      who: {},
      order: P.slice(),
      tok,
      wpn: {},
      hands: {},
      wit: [],
      sol: null,
      turn: P[0],
      turns: 0,
      step: 'roll',
      roll: 0,
      dice: null,
      ndice: o.dice === 1 ? 1 : 2,
      pulled: {},
      pulledIn: z(() => ''),
      sugIn: z(() => ''),
      seen: z(() => ({})),
      notes: z(() => ({})),
      out: {},
      sug: null,
      pending: null,
      log: [],
      accs: [],
      feed: [],
      fn: 0,
      mvN: 0,
      sugN: 0,
      accN: 0,
      moved: null,
      reveal: null,
      winner: null,
      opts: o,
    };
  },
  begin(st, ctx) {
    ctx.lavi(
      'talk',
      `Clue! There has been a crime in the mansion. Pick your suspect on your phone. Miss Scarlet goes first.`,
    );
    auto(st, ctx);
  },
  input(st, s, m, ctx) {
    if (!s || !st.P.includes(s)) return;
    act(st, s, m, ctx);
    auto(st, ctx);
  },
  gone(st, s, ctx) {
    auto(st, ctx);
  }, // a phone that drops in the middle of its own turn starts the auto-play clock (the game waited forever)
  pub(st) {
    return {
      phase: st.phase,
      P: st.P,
      who: st.who,
      order: st.order,
      tok: st.tok,
      wpn: st.wpn,
      turn: st.turn,
      step: st.step,
      roll: st.roll,
      dice: st.dice,
      rollN: st.rollN || 0,
      ndice: st.ndice,
      out: st.out,
      sug: st.sug,
      pending: st.pending ? { by: st.pending.by, from: st.pending.from, n: st.pending.n } : null,
      log: st.log.map(e => ({ by: e.by, ask: e.ask, from: e.from, pass: e.pass, none: e.none, n: e.n })),
      accs: st.accs,
      feed: st.feed.slice(-6),
      moved: st.moved,
      shownN: st.shownN || 0,
      ncards: Object.fromEntries(st.P.map(s => [s, (st.hands[s] || []).length])),
      wit: st.wit.length,
      reveal: st.reveal,
      winner: st.winner,
      scores:
        st.over && st.over.winner === 'tie'
          ? Object.fromEntries(st.P.map(q => [q, 0]))
          : undefined /* nobody solved it is not a tie with crowns */,
      gid: st.gid,
      over: st.over,
      // the TV and phones never heard that the game was over: no results screen, no Play again
      tn: st.tn || {},
      pulledIn: st.pulledIn,
      sugIn: st.sugIn,
    };
  },
  priv(st, s) {
    const R = st.phase === 'play' && st.turn === s && st.step === 'move' ? reachOf(st, s) : null,
      last = st.log[st.log.length - 1];
    return {
      hand: st.hands[s] || [],
      seen: st.seen[s] || {},
      notes: st.notes[s] || {},
      reach: R ? { cells: [...R.cells], rooms: [...R.rooms] } : null,
      canShow: st.pending && st.pending.from === s ? st.pending.opts : null,
      shown:
        last && last.by === s && last.card && st.sug && st.sug.n === last.n
          ? { card: last.card, from: last.from }
          : null,
    };
  },
  _t: { act, deal, reachOf, nmC, ALLC }, // for the self-test
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvclue"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvclue"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvclue"})||module.exports})();
