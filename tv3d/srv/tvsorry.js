/* Made by tools/one-phone-rules.js from server/games/tvsorry.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Sorry! on the TV, 2-5 players. Same rules and deck as the phone Sorry! (1-3 start a pawn, 2 draws
// again, 4 back, 7 split, 10 forward or back 1, 11 forward or swap, 12, Sorry! takes a pawn's place; slides, safety zone
// bump to Start; a stuck player gets the phone game's lucky start card). 2-4 players use the classic square board
// (4 sides of 15); 5 players use a 5-sided board (5 sides of 15, every side built the same way).
// Turn: draw on your phone, the TV shows the card, pick a move on your phone (a second tap moves). First to get all their
// pawns home wins. Host picks 4 pawns (classic) or 3 / 2 for a shorter game (3 is the default with 3+ players).
'use strict';
const SPL = 15,
  HOME = 105,
  TURN_MS = 40000;
const sidesFor = n => (n <= 4 ? 4 : 5);
function seatSides(P) {
  const K = sidesFor(P.length);
  if (K === 5) return P.map((s, i) => i);
  if (P.length === 2) return [0, 2];
  return P.map((s, i) => i);
}
const entry = (st, p) => st.side[p] * SPL + 2,
  exit = (st, p) => st.side[p] * SPL + 4;
const slidesOf = st =>
  Array.from({ length: st.K }, (_, s) => [
    [s, s * SPL + 1, s * SPL + 4],
    [s, s * SPL + 9, s * SPL + 13],
  ]).flat();
function fwd(st, p, pos, n) {
  const N = st.N;
  if (pos < 0 || pos === HOME) return null;
  if (pos >= 100) {
    const nk = pos - 100 + n;
    return nk === 5 ? HOME : nk < 5 ? 100 + nk : null;
  }
  const e = entry(st, p),
    d = (e - pos + N) % N;
  if (n <= d) return (pos + n) % N;
  const rem = n - d;
  return rem <= 5 ? 100 + rem - 1 : rem === 6 ? HOME : null;
}
function back(st, p, pos, n) {
  const N = st.N;
  if (pos < 0 || pos === HOME) return null;
  if (pos >= 100) {
    const k = pos - 100;
    return k - n >= 0 ? 100 + k - n : (entry(st, p) - (n - k - 1) + N) % N;
  }
  return (pos - n + N) % N;
}
// move pawn i of p to dest: slides (on another color's slide start) sweep everyone on the slide back to Start; landing bumps
function apply(st, pw0, p, i, dest) {
  const pw = {};
  for (const q of st.P) pw[q] = pw0[q].slice();
  const notes = [];
  pw[p][i] = dest;
  if (dest >= 0 && dest < st.N) {
    const sl = slidesOf(st).find(s => s[1] === dest && s[0] !== st.side[p]);
    if (sl) {
      for (const q of st.P)
        pw[q] = pw[q].map((v, j) =>
          q === p && j === i ? v : v >= sl[1] && v <= sl[2] ? (notes.push({ bump: q, j, by: p }), -1) : v,
        );
      pw[p][i] = sl[2];
      notes.push({ slide: [sl[1], sl[2]] });
    }
    const at = pw[p][i];
    for (const q of st.P)
      if (q !== p) pw[q] = pw[q].map((v, j) => (v === at ? (notes.push({ bump: q, j, by: p }), -1) : v));
  }
  return { pw, notes };
}
const ownBlock = (pw, p, i, dest) => dest !== HOME && dest != null && pw[p].some((v, j) => j !== i && v === dest);
function options(st, p) {
  const card = st.card,
    pw = st.pawns,
    mine = pw[p],
    opps = st.P.filter(q => q !== p),
    out = [];
  const F = (i, n) => {
    const d = fwd(st, p, mine[i], n);
    if (d != null && !ownBlock(pw, p, i, d)) out.push({ t: `forward ${n}`, moves: [[i, d]], parts: [n] });
  };
  const B = (i, n) => {
    const d = back(st, p, mine[i], n);
    if (d != null && !ownBlock(pw, p, i, d)) out.push({ t: `back ${n}`, moves: [[i, d]], parts: [-n] });
  };
  const onBoard = mine.map((v, i) => i).filter(i => mine[i] >= 0 && mine[i] !== HOME);
  if (card === 'S') {
    const s = mine.findIndex(v => v === -1);
    if (s >= 0)
      opps.forEach(q =>
        pw[q].forEach((v, j) => {
          if (v >= 0 && v < st.N) out.push({ t: 'Sorry!', moves: [[s, v]], sorry: [q, j] });
        }),
      );
    return out;
  }
  if (card === 1 || card === 2 || card === 3) {
    const s = mine.findIndex(v => v === -1);
    if (s >= 0 && !ownBlock(pw, p, s, exit(st, p)))
      out.push({ t: 'start a pawn', moves: [[s, exit(st, p)]], start: 1 });
  }
  if (card === 4) {
    onBoard.forEach(i => B(i, 4));
    return out;
  }
  if (card === 10) {
    onBoard.forEach(i => {
      F(i, 10);
      B(i, 1);
    });
    return out;
  }
  if (card === 11) {
    onBoard.forEach(i => {
      F(i, 11);
      if (mine[i] < st.N)
        opps.forEach(q =>
          pw[q].forEach((v, j) => {
            if (v >= 0 && v < st.N) out.push({ t: 'swap', swap: [i, q, j] });
          }),
        );
    });
    if (out.length && out.every(o => o.swap)) out.push({ t: 'Stay where you are', moves: [], skip: 1 }); // a swap is never a must
    return out;
  }
  if (card === 7) {
    onBoard.forEach(i => F(i, 7));
    for (let x = 0; x < onBoard.length; x++)
      for (let y = x + 1; y < onBoard.length; y++) {
        const i = onBoard[x],
          j = onBoard[y];
        for (let a = 1; a <= 6; a++) {
          const d1 = fwd(st, p, mine[i], a),
            d2 = fwd(st, p, mine[j], 7 - a);
          if (d1 == null || d2 == null) continue;
          const ord = (A, dA, Bq, dB) => {
            if (ownBlock(pw, p, A, dA)) return false;
            const r = apply(st, pw, p, A, dA).pw;
            if (r[p][Bq] !== mine[Bq]) return false;
            return !(dB !== HOME && r[p].some((v, k) => k !== Bq && v === dB));
          };
          if (ord(i, d1, j, d2))
            out.push({
              t: `split ${a} + ${7 - a}`,
              moves: [
                [i, d1],
                [j, d2],
              ],
              parts: [a, 7 - a],
            });
          else if (ord(j, d2, i, d1))
            out.push({
              t: `split ${7 - a} + ${a}`,
              moves: [
                [j, d2],
                [i, d1],
              ],
              parts: [7 - a, a],
            });
        }
      }
    return out;
  }
  onBoard.forEach(i => F(i, card));
  return out;
}
// how far along a pawn is (0 start.. 65 home), for the computer's choice and the standings
const prog = (st, p, v) =>
  v === -1 ? 0 : v === HOME ? 66 : v >= 100 ? 60 + (v - 100) : 1 + (((v - exit(st, p) + st.N) % st.N) * 60) / st.N;
function score(st, p, o) {
  // simple helper for an automatic move: home > bump/sorry > safety > progress
  if (o.skip) return 0; // better than a swap that loses ground
  let pw = st.pawns,
    sc = 0;
  if (o.swap) {
    const [i, q, j] = o.swap;
    return prog(st, p, pw[q][j]) - prog(st, p, pw[p][i]) + 3;
  }
  for (const [i, d] of o.moves) {
    const r = apply(st, pw, p, i, d);
    sc += prog(st, p, r.pw[p][i]) - prog(st, p, pw[p][i]);
    sc += 8 * r.notes.filter(n => n.bump && n.bump !== p).length - 12 * r.notes.filter(n => n.bump === p).length;
    if (r.pw[p][i] === HOME) sc += 10;
    pw = r.pw;
  }
  return sc;
}
function deck(r) {
  const d = [1, 1, 1, 1, 1, ...[2, 3, 4, 5, 7, 8, 10, 11, 12, 'S'].flatMap(c => [c, c, c, c])];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
function lucky(st, p) {
  // phone game rule: no pawn out yet -> look a few cards ahead for one that starts a pawn; after one miss, always
  const mine = st.pawns[p];
  const stuck = mine.some(v => v === -1) && !mine.some(v => v >= 0 && v !== HOME);
  if (!stuck) {
    st.miss[p] = 0;
    return;
  }
  const oppOut = st.P.some(q => q !== p && st.pawns[q].some(v => v >= 0 && v < st.N)),
    ok = c => c === 1 || c === 2 || c === 3 || (c === 'S' && oppOut);
  const look = (st.miss[p] || 0) >= 1 ? st.deck.length : 4;
  let k = -1;
  for (let i = 0; i < Math.min(look, st.deck.length); i++)
    if (ok(st.deck[i])) {
      k = i;
      break;
    }
  if (k > 0) st.deck.unshift(st.deck.splice(k, 1)[0]);
  st.miss[p] = st.deck.length && ok(st.deck[0]) ? 0 : (st.miss[p] || 0) + 1;
}
function turn(st, ctx, again) {
  st.phase = 'draw';
  st.card = null;
  st.opts = [];
  st.sel = -1;
  st.again = !!again;
  const s = st.P[st.ti];
  st.dl = Date.now() + TURN_MS;
  ctx.cancel(st.tm);
  st.tm = ctx.after(ctx.isOn(s) ? TURN_MS : 1500, () => draw(st, s, ctx, true), s);
}
function draw(st, s, ctx, auto) {
  if (st.phase !== 'draw' || st.P[st.ti] !== s) return;
  const r = ctx.rng || Math.random;
  if (!st.deck.length) st.deck = deck(r);
  lucky(st, s);
  st.card = st.deck.shift();
  st.drawn++;
  st.opts = options(st, s);
  const real = st.opts.filter(o => !o.skip);
  if (!real.length) {
    return stay(st, s, ctx, 0);
  }
  st.phase = 'pick';
  st.sel = -1;
  st.dl = Date.now() + TURN_MS;
  ctx.cancel(st.tm);
  st.tm = ctx.after(
    auto || !ctx.isOn(s) ? 1800 : TURN_MS,
    () => go(st, s, best(st, s, ctx), ctx, true),
    auto ? null : s,
  );
}
// no pawn moves: the card can't be used, or it is an 11 and the player keeps their place
function stay(st, s, ctx, skip) {
  st.phase = 'none';
  st.last = { by: s, card: st.card, none: 1, skip, n: ++st.mvN };
  ctx.cancel(st.tm);
  st.dl = Date.now() + 2600;
  st.tm = ctx.after(2600, () => next(st, ctx, st.card === 2));
}
const best = (st, s, ctx) => {
  const lv = ctx && ctx.isBot && ctx.isBot(s) ? ctx.level : 'hard',
    slip = { easy: 0.65, normal: 0.2 }[lv] || 0; // the computer doesn't always see its best move
  const can = st.opts.map((o, i) => (o.skip ? -1 : i)).filter(i => i >= 0);
  if (can.length && slip && ctx.rng() < slip) return can[Math.floor(ctx.rng() * can.length)];
  let b = -1,
    bv = -1e9;
  st.opts.forEach((o, i) => {
    const v = score(st, s, o);
    if (v > bv) {
      bv = v;
      b = i;
    }
  });
  return b;
};
function go(st, s, i, ctx, auto) {
  if (st.phase !== 'pick' || st.P[st.ti] !== s) return;
  const o = st.opts[i];
  if (!o) return;
  if (o.skip) return stay(st, s, ctx, 1);
  const before = {};
  st.P.forEach(q => (before[q] = st.pawns[q].slice()));
  let notes = [],
    steps = [];
  if (o.swap) {
    const [a, q, j] = o.swap,
      x = st.pawns[s][a],
      y = st.pawns[q][j];
    st.pawns[s][a] = y;
    st.pawns[q][j] = x;
    const r = apply(st, st.pawns, s, a, y);
    st.pawns = r.pw;
    notes = r.notes;
    steps.push({ p: s, i: a, from: x, to: y, jump: 1 }, { p: q, i: j, from: y, to: x, jump: 1 });
  } else
    for (const [a, d] of o.moves) {
      const from = st.pawns[s][a],
        r = apply(st, st.pawns, s, a, d);
      st.pawns = r.pw;
      notes = notes.concat(r.notes);
      steps.push({
        p: s,
        i: a,
        from,
        to: d,
        land: d,
        jump: o.sorry || o.start ? 1 : 0,
        n: (o.parts || [])[steps.length] || 0,
      });
      if (r.pw[s][a] !== d) steps[steps.length - 1].to = r.pw[s][a];
    }
  // a Sorry! card's target is bumped by apply too: count and list each bumped pawn once
  if (o.sorry && !notes.some(n => n.bump === o.sorry[0] && n.j === o.sorry[1]))
    notes.push({ bump: o.sorry[0], j: o.sorry[1] });
  notes
    .filter(n => n.bump)
    .forEach(n => {
      if (n.bump !== s) st.bumps[s] = (st.bumps[s] || 0) + 1;
    });
  st.slides[s] = (st.slides[s] || 0) + notes.filter(n => n.slide).length;
  const bumped = notes.filter(n => n.bump).map(n => ({ p: n.bump, i: n.j, from: before[n.bump][n.j] }));
  st.last = {
    by: s,
    card: st.card,
    t: o.t,
    steps,
    bumped,
    slide: notes.some(n => n.slide),
    auto: !!auto,
    n: ++st.mvN,
    t0: Date.now(),
  };
  st.P.forEach(q => {
    st.scores[q] = st.pawns[q].filter(v => v === HOME).length;
  });
  st.phase = 'anim';
  const ms =
    900 +
    Math.max(...steps.map(x => (x.jump ? 700 : Math.abs(x.n || 1) * 160))) +
    (st.last.slide ? 600 : 0) +
    (bumped.length ? 500 : 0);
  ctx.cancel(st.tm);
  st.dl = Date.now() + ms;
  st.tm = ctx.after(ms, () => {
    if (st.pawns[s].every(v => v === HOME)) return end(st, ctx, s);
    next(st, ctx, st.card === 2);
  });
}
function next(st, ctx, again) {
  if (!again) st.ti = (st.ti + 1) % st.P.length;
  turn(st, ctx, again);
}
function end(st, ctx, w) {
  st.phase = 'end';
  const P = st.P,
    nm = s => (ctx.names || {})[s] || s,
    hl = [];
  const most = (o, t) => {
    const s = P.filter(x => o[x]).sort((a, b) => o[b] - o[a])[0];
    if (s) hl.push({ s, t, v: String(o[s]) });
  };
  most(st.bumps, 'Sorry, not sorry');
  most(st.slides, 'Slides ridden');
  ctx.finish(w, `${nm(w)} got ${st.np === 2 ? 'both' : 'all ' + ['', '', '', 'three', 'four'][st.np]} pawns home`, hl);
}
module.exports = {
  key: 'tvsorry',
  title: 'Sorry!',
  icon: '🎯',
  cat: 'Board',
  min: 2,
  max: 5,
  hideHost: true,
  blurb:
    'The classic card race for up to 5. Draw on your phone, move on the big board, and bump everyone back to Start.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      K = sidesFor(P.length),
      sides = seatSides(P);
    const z = v => Object.fromEntries(P.map(s => [s, typeof v === 'function' ? v() : v]));
    const sv = (ctx.saved.seen && ctx.saved.seen.tvsorry) || {},
      np = [2, 3, 4].includes(sv.np) ? sv.np : P.length > 2 ? 3 : 4;
    return {
      P,
      K,
      N: K * SPL,
      np,
      side: Object.fromEntries(P.map((s, i) => [s, sides[i]])),
      phase: 'setup',
      pawns: z(() => Array(np).fill(-1)),
      deck: deck(ctx.rng || Math.random),
      card: null,
      opts: [],
      sel: -1,
      ti: 0,
      mvN: 0,
      drawn: 0,
      last: null,
      miss: {},
      bumps: {},
      slides: {},
      scores: z(0),
      dl: 0,
      opts0: o,
    };
  },
  gone(st, s, ctx) {
    const p = st.phase,
      n = st.mvN;
    if (!((p === 'draw' || p === 'pick') && st.P[st.ti] === s)) return;
    if (!(st.dl - Date.now() > 8000)) return;
    st.dl = Date.now() + 8000;
    ctx.cancel(st.tm);
    st.tm = ctx.after(8000, () => {
      if (st.phase !== p || st.mvN !== n || st.P[st.ti] !== s) return;
      if (ctx.isOn(s)) {
        st.dl = Date.now() + TURN_MS;
        st.tm = ctx.after(TURN_MS, () => (p === 'draw' ? draw(st, s, ctx, true) : go(st, s, best(st, s), ctx, true)));
        return;
      }
      p === 'draw' ? draw(st, s, ctx, true) : go(st, s, best(st, s), ctx, true);
    });
  },
  input(st, s, m, ctx) {
    if (!s) {
      if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'np' && [2, 3, 4].includes(+m.v)) {
        st.np = +m.v;
        st.P.forEach(q => {
          st.pawns[q] = Array(st.np).fill(-1);
        });
        ctx.saved.seen.tvsorry = { np: st.np };
        ctx.persist();
      }
      if (m.a === 'go') turn(st, ctx);
      return;
    }
    if (st.P[st.ti] !== s) return;
    if (m.a === 'draw') return draw(st, s, ctx, false);
    if (st.phase !== 'pick') return;
    const i = Math.round(+m.i);
    if (!(i >= 0 && i < st.opts.length)) return;
    if (m.a === 'sel') {
      st.sel = i;
      return;
    }
    if (m.a === 'go') return go(st, s, i, ctx, false);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      K: st.K,
      N: st.N,
      np: st.np,
      side: st.side,
      pawns: st.pawns,
      card: st.card,
      turn: st.P[st.ti],
      again: st.again,
      opts:
        st.phase === 'pick'
          ? st.opts.map(o => ({
              t: o.t,
              moves: o.moves,
              swap: o.swap,
              sorry: o.sorry,
              start: o.start,
              parts: o.parts,
              skip: o.skip,
            }))
          : [],
      sel: st.sel,
      best: st.phase === 'pick' ? best(st, st.P[st.ti]) : -1,
      last: st.last,
      dl: st.dl,
      left: st.deck.length,
      scores: st.scores,
      bumps: st.bumps,
    };
  },
  _t: { fwd, back, apply, options, deck, sidesFor, seatSides, slidesOf, entry, exit, turn, draw, go, best, HOME, SPL },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvsorry"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvsorry"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvsorry"})||module.exports})();
