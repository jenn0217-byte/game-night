/* Made by tools/one-phone-rules.js from server/games/tvdom.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Dominos (Mexican Train) on the TV, 2 to 8 players. Same rules as the phone game (G.mtrain), widened to everyone at the table
// double-twelve set, the round's double in the hub (12, then 11,...), one train per player plus the shared Mexican Train.
// Play on your own train, the Mexican Train, or anyone's train with its marker up. Can't play: pick up one tile; still nothing: your train opens.
// Play a double and you must cover it (you go again; if you can't, everyone must cover it first). Out of tiles ends the round. Lowest total wins.
// The TV shows the hub and every train; each phone holds that player's hand (drag to plan, tap a tile, tap a glowing train).
'use strict';
const T = s => s.split('-').map(Number),
  S = (a, b) => a + '-' + b;
const pips = h =>
  (h || []).reduce((n, s) => {
    const [a, b] = T(s);
    return n + a + b;
  }, 0);
const engOf = r => 12 - (r % 13);
const handSize = n => (n <= 4 ? 12 : n <= 6 ? 11 : 10); // rule book: fewer tiles each as the table fills (91 tiles in the box)
const MOVE_MS = 900,
  ROUND_MS = 14000,
  AUTO_MS = 2600;

function shuffle(a, r) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const endOf = (st, tr) => {
  const t = (st.trains[tr] || {}).t || [];
  return t.length ? t[t.length - 1][1] : engOf(st.round);
};
function legal(st, p) {
  const h = st.hands[p] || [],
    out = [],
    pend = st.pend && st.pend.tr ? st.pend : null;
  const trs = pend ? [pend.tr] : [p, 'mx', ...st.P.filter(q => q !== p && st.trains[q].open)];
  for (const s of h) {
    const [a, b] = T(s);
    for (const tr of trs) {
      const e = endOf(st, tr);
      if (a === e || b === e) out.push({ s, tr });
    }
  }
  return out;
}
function deal(st, r) {
  const E = engOf(st.round),
    eng = S(E, E),
    all = [];
  for (let a = 0; a <= 12; a++) for (let b = a; b <= 12; b++) all.push(S(a, b));
  const d = shuffle(all, r),
    H = st.H,
    hands = {};
  st.P.forEach((p, i) => (hands[p] = d.slice(i * H, (i + 1) * H)));
  const bone = d.slice(st.P.length * H),
    first = st.rstart;
  let who = st.P.find(p => hands[p].includes(eng)) || null,
    drawn = 0;
  if (!who) {
    const k = bone.indexOf(eng);
    if (k >= 0) bone.splice(k, 1);
    who = first;
    drawn = -1;
  } // nobody was dealt it: it comes out of the pile, the round's first player starts
  else hands[who] = hands[who].filter(x => x !== eng);
  st.hands = hands;
  st.bone = bone;
  st.trains = Object.fromEntries([...st.P.map(p => [p, { t: [], open: false }]), ['mx', { t: [] }]]);
  st.pend = null;
  st.drew = 0;
  st.passes = 0;
  st.turn = who;
  st.eng = { by: who, drawn };
  st.last = null;
  st.rend = null;
  st.sel = null;
  st.phase = 'play';
}
const nextOf = (st, p) => st.P[(st.P.indexOf(p) + 1) % st.P.length];
function mark(st, x) {
  st.k++;
  st.last = Object.assign({ id: st.k, at: Date.now() }, x);
}

function play(st, p, m, ctx) {
  const hand = st.hands[p].filter(x => x !== m.s),
    [a, b] = T(m.s),
    e = endOf(st, m.tr),
    piece = a === e ? [a, b] : [b, a],
    dbl = a === b;
  st.trains[m.tr].t.push(piece);
  const wasOpen = m.tr === p && st.trains[p].open;
  if (m.tr === p) st.trains[p].open = false;
  st.hands[p] = hand;
  st.drew = 0;
  st.passes = 0;
  st.sel = null;
  st.newTile = null;
  st.long[p] = Math.max(st.long[p] || 0, st.trains[p].t.length);
  mark(st, { by: p, kind: 'play', tr: m.tr, s: m.s, dbl, closed: wasOpen });
  if (!hand.length) {
    st.outs.push(p);
    return roundEnd(st, p, ctx);
  }
  if (dbl) {
    st.pend = { tr: m.tr, v: a, by: p };
    st.turn = p;
  } // a double: cover it (you go again)
  else {
    st.pend = null;
    st.turn = nextOf(st, p);
  }
  lock(st, ctx);
}
function pass(st, p, ctx) {
  st.trains[p].open = true;
  st.drew = 0;
  st.passes++;
  st.sel = null;
  st.newTile = null;
  mark(st, { by: p, kind: 'pass', tr: p });
  // blocked: the pile is empty and nobody can play, not even once every pass has opened its train
  const allOpen = { ...st, trains: { ...st.trains } };
  for (const q of st.P) allOpen.trains[q] = { ...st.trains[q], open: true };
  if (!st.bone.length && st.P.every(q => !legal(allOpen, q).length)) return roundEnd(st, null, ctx);
  st.turn = nextOf(st, p);
  lock(st, ctx);
}
function draw(st, p, ctx) {
  const s = st.bone.pop();
  st.hands[p].push(s);
  st.drew = 1;
  const fits = legal(st, p).filter(m => m.s === s);
  mark(st, { by: p, kind: 'draw', s: fits.length ? s : null, fits: !!fits.length });
  st.newTile = { p, s, id: st.k };
  if (!fits.length) {
    ctx.after(MOVE_MS, () => {
      if (st.phase === 'play' && st.turn === p && st.drew) {
        pass(st, p, ctx);
      }
    });
    st.busy = 1;
    return;
  } // no play: your train opens
  auto(st, ctx);
}
function roundEnd(st, out, ctx) {
  const pp = Object.fromEntries(st.P.map(q => [q, q === out ? 0 : pips(st.hands[q])]));
  st.P.forEach(q => st.scores[q].push(pp[q]));
  st.rend = {
    round: st.round,
    out,
    pips: pp,
    hands: JSON.parse(JSON.stringify(st.hands)),
    ok: {},
    until: Date.now() + ROUND_MS,
    last: st.round + 1 >= st.R,
  };
  st.phase = 'rend';
  st.pend = null;
  st.sel = null;
  st.busy = 0;
  const done = st.round + 1 >= st.R;
  ctx.lavi('happy', out ? `${ctx.names[out]} went out!` : 'Blocked. Nobody can play.', { quiet: 1 });
  ctx.cancel(st.rT);
  st.rT = ctx.after(ROUND_MS + (done ? 0 : 0), () => nextRound(st, ctx));
}
function totals(st) {
  return Object.fromEntries(st.P.map(q => [q, st.scores[q].reduce((x, y) => x + y, 0)]));
}
function nextRound(st, ctx) {
  if (st.phase !== 'rend') return;
  ctx.cancel(st.rT);
  if (st.round + 1 >= st.R) return finish(st, ctx);
  st.round++;
  st.rstart = nextOf(st, st.rstart);
  deal(st, ctx.rng);
  auto(st, ctx);
}
function finish(st, ctx) {
  const tot = totals(st),
    lo = Math.min(...Object.values(tot)),
    best = st.P.filter(q => tot[q] === lo),
    w = best.length === 1 ? best[0] : 'tie';
  st.phase = 'end';
  st.final = tot;
  const sorted = st.P.slice().sort((a, b) => tot[a] - tot[b]),
    second = sorted[1] ? tot[sorted[1]] : 0;
  const summary =
    w === 'tie'
      ? `Tied on ${lo} points`
      : `${ctx.names[w]} wins with ${lo} point${lo === 1 ? '' : 's'}${st.P.length > 1 ? `, ${second - lo} fewer than ${ctx.names[sorted[1]]}` : ''}`;
  const hl = [],
    outs = {};
  (st.outs || []).forEach(q => (outs[q] = (outs[q] || 0) + 1));
  const mo = Object.keys(outs).sort((a, b) => outs[b] - outs[a])[0];
  if (mo) hl.push({ s: mo, t: 'Went out most', v: outs[mo] + (outs[mo] === 1 ? ' round' : ' rounds') });
  const lt = st.P.slice().sort((a, b) => (st.long[b] || 0) - (st.long[a] || 0))[0];
  if (lt && st.long[lt]) hl.push({ s: lt, t: 'Longest own train', v: st.long[lt] + ' tiles' });
  ctx.finish(w, summary, hl);
}
function lock(st, ctx) {
  st.busy = 1;
  ctx.cancel(st.busyT);
  st.busyT = ctx.after(MOVE_MS, () => {
    st.busy = 0;
    auto(st, ctx);
  });
}
// a dropped phone never stalls the table: its turn plays itself after a short pause
function auto(st, ctx) {
  ctx.cancel(st.autoT);
  if (st.phase !== 'play') return;
  const p = st.turn;
  if (ctx.isOn(p)) return;
  st.autoT = ctx.after(AUTO_MS, () => {
    if (st.phase !== 'play' || st.turn !== p || st.busy || ctx.isOn(p)) return;
    st.autoBy = p;
    botMove(st, p, ctx);
  });
}
function botMove(st, p, ctx) {
  const L = legal(st, p);
  const lv = ctx.isBot && ctx.isBot(p) ? ctx.level : 'normal';
  if (L.length && lv === 'easy' && ctx.rng() < 0.6) return play(st, p, L[Math.floor(ctx.rng() * L.length)], ctx); // easy: any tile that fits
  if (L.length) {
    const own = L.filter(m => m.tr === p),
      d = L.filter(m => {
        const [a, b] = T(m.s);
        return a === b;
      });
    const pick =
      d[0] || own.sort((x, y) => pips([y.s]) - pips([x.s]))[0] || L.sort((x, y) => pips([y.s]) - pips([x.s]))[0];
    return play(st, p, pick, ctx);
  }
  if (st.bone.length && !st.drew) return draw(st, p, ctx);
  return pass(st, p, ctx);
}

module.exports = {
  key: 'tvdom',
  title: 'Dominos',
  icon: '🁫',
  cat: 'Board',
  min: 2,
  max: 8,
  blurb: 'Mexican Train for the whole table. Your hand is on your phone, the trains are on the TV. Lowest score wins.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 8);
    return {
      P,
      phase: 'setup',
      R: 3,
      H: handSize(P.length),
      round: 0,
      rstart: P[0],
      scores: Object.fromEntries(P.map(p => [p, []])),
      hands: {},
      bone: [],
      trains: {},
      pend: null,
      drew: 0,
      passes: 0,
      turn: P[0],
      eng: null,
      last: null,
      rend: null,
      k: 0,
      busy: 0,
      sel: null,
      final: null,
      outs: [],
      long: {},
      opts: o,
    };
  },
  begin(st, ctx) {
    ctx.lavi('talk', `Dominos! ${ctx.names[st.P[0]]}, pick how many rounds on your phone.`);
  },
  input(st, s, m, ctx) {
    if (!s || !st.P.includes(s)) return;
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'rounds' && [1, 3, 13].includes(+m.v)) st.R = +m.v;
      if (m.a === 'go') {
        deal(st, ctx.rng);
        ctx.lavi('happy', `${ctx.names[st.turn]} starts. The double ${engOf(st.round)} is in the hub.`, { quiet: 1 });
        auto(st, ctx);
      }
      return;
    }
    if (st.phase === 'rend') {
      if (m.a === 'next') {
        st.rend.ok[s] = 1;
        if (s === st.P[0] || st.P.every(q => st.rend.ok[q] || !ctx.isOn(q))) nextRound(st, ctx);
      }
      return;
    }
    if (st.phase !== 'play') return;
    if (m.a === 'sel') {
      if (s === st.turn) st.sel = typeof m.s === 'string' && st.hands[s].includes(m.s) ? { by: s, s: m.s } : null;
      return;
    }
    if (s !== st.turn || st.busy) return;
    const L = legal(st, s);
    if (m.a === 'play') {
      const mv = L.find(x => x.s === m.s && x.tr === m.tr);
      if (!mv) return;
      return play(st, s, mv, ctx);
    }
    if (m.a === 'draw') {
      if (L.length || !st.bone.length || st.drew) return;
      return draw(st, s, ctx);
    }
    if (m.a === 'pass') {
      if (L.length || (st.bone.length && !st.drew)) return;
      return pass(st, s, ctx);
    }
  },
  gone(st, s, ctx) {
    auto(st, ctx);
  }, // a phone that drops in the middle of its own turn starts the auto-play clock (the game waited forever)
  pub(st) {
    const n = {};
    for (const p of st.P) n[p] = (st.hands[p] || []).length;
    return {
      gid: st.gid,
      over: st.over || null,
      phase: st.phase,
      P: st.P,
      R: st.R,
      H: st.H,
      round: st.round,
      eng: st.phase === 'setup' ? 12 : engOf(st.round),
      engBy: st.eng,
      trains: st.trains,
      pend: st.pend,
      turn: st.turn,
      drew: st.drew,
      bone: (st.bone || []).length,
      counts: n,
      scores: totals(st),
      lowWins: 1,
      totals: totals(st),
      rounds: st.scores,
      last: st.last,
      rend: st.rend,
      busy: st.busy,
      sel: st.sel,
      final: st.final,
      autoBy: st.autoBy || null,
      newTile: st.newTile ? { p: st.newTile.p, id: st.newTile.id } : null,
    };
  },
  priv(st, s) {
    if (!st.P.includes(s) || st.phase === 'setup') return null;
    return {
      hand: st.hands[s] || [],
      legal: st.phase === 'play' && st.turn === s ? legal(st, s) : [],
      newTile: st.newTile && st.newTile.p === s ? st.newTile : null,
    };
  },
  _t: { legal, pass, deal, engOf, pips, handSize, botMove, endOf }, // for the self-test
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvdom"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvdom"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvdom"})||module.exports})();
