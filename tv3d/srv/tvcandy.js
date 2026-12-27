/* Made by tools/one-phone-rules.js from server/games/tvcandy.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Candy Land on the TV, 2-5 players. Same board and rules as the phone game (Modern board)
// draw a color card and hop to the next square of that color (doubles hop twice), picture cards send you straight to
// that pink square (even backwards), exact landing on the two shortcuts climbs them, bubble gum squares hold you until
// you draw their color, star squares (Sugar Rush) draw again, and the last square is the Candy Castle (no color ahead
// means you stay put). Sweet Swap trades places with whoever is in the lead. Extras (on by default, same as the phone)
// one gum trap per player (dropped in front of the leader) and a comeback boost (25+ squares behind = free double).
// Who goes first: everyone draws a card, the card that goes farthest from START starts.
'use strict';
const N = 134;
const PIC = {
  9: 'Gummy Bear Grove',
  20: 'Sour Straw Forest',
  42: 'Cotton Candy Mountains',
  69: 'Cookie Cottage',
  92: 'Lollipop Woods',
  102: 'Ice Cream Sea',
};
const PICK = Object.keys(PIC).map(Number);
const GUM = [48, 86, 121],
  RUSH = [27, 76, 112],
  SHORT = { 4: 58, 34: 44 };
const COLN = ['Red', 'Purple', 'Yellow', 'Blue', 'Orange', 'Green'];
const C = (() => {
  const c = [];
  let k = 0;
  for (let i = 0; i < N; i++) {
    if (PIC[i]) {
      c.push(-1);
      continue;
    }
    c.push(k % 6);
    k++;
  }
  return c;
})();
const WIN_HOLD = 5000;
const TURN_MS = 25000,
  CARD_MS = 1800,
  HOP_MS = 300,
  CUT_MS = 1100,
  GLIDE_MS = 2600,
  SWAP_MS = 1300,
  REST_MS = 800,
  CALL_MS = 1100,
  FIRST_MS = 5200;
function deck(r) {
  const d = [];
  for (let c = 0; c < 6; c++) {
    for (let k = 0; k < 8; k++) d.push('c' + c);
    for (let k = 0; k < 2; k++) d.push('d' + c);
  }
  PICK.forEach(i => d.push('p' + i));
  d.push('w');
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
function next(p, c) {
  let q = p + 1;
  while (q < N && C[q] !== c) q++;
  return q < N ? q : null;
}
function move(pos, code) {
  const t = code[0],
    v = +code.slice(1);
  if (t === 'p') return v;
  let p = pos;
  for (let k = 0; k < (t === 'd' ? 2 : 1); k++) {
    const q = next(p, v);
    if (q == null) return N - 1; /* real rule: no more squares of your colour = Candy Castle */
    p = q;
  }
  return p;
}
const cardName = code => {
  const t = code[0],
    v = +code.slice(1);
  return t === 'w' ? 'Sweet Swap' : t === 'p' ? PIC[v] : (t === 'd' ? 'double ' : '') + COLN[v].toLowerCase();
};
const gumAt = (st, i) => (i != null && i >= 0 && i < N && (GUM.includes(i) || st.traps[i] != null) ? C[i] : null);
const rng = ctx => ctx.rng || Math.random;
function moveMs(mv) {
  let t = mv.card ? CARD_MS : 0;
  if (mv.swap && mv.with) t += SWAP_MS;
  else if (mv.still || mv.over || mv.swap) t += 0;
  else if (mv.card[0] === 'p') t += GLIDE_MS;
  else {
    const end = mv.via != null ? mv.via : Math.min(mv.to, N);
    t += HOP_MS * Math.max(0, end - mv.from) + (mv.via != null ? CUT_MS : 0);
  }
  return t + REST_MS + (mv.call ? CALL_MS : 0);
}
const leader = (st, s) => {
  let best = null;
  for (const x of st.P) if (x !== s && (best == null || st.pos[x] > st.pos[best])) best = x;
  return best;
};
function trapSpots(st, s) {
  const L = leader(st, s);
  if (!L) return [];
  const o = st.pos[L],
    bad = new Set([4, 58, 34, 44, N - 1, ...GUM, ...RUSH]),
    taken = new Set(st.P.map(x => st.pos[x]));
  const out = [];
  for (let i = Math.max(0, o + 2); i <= Math.min(N - 2, o + 12); i++) {
    if (PIC[i] || bad.has(i) || taken.has(i) || st.traps[i] != null) continue;
    out.push(i);
  }
  return out;
}
function startTurn(st, ctx) {
  st.phase = 'turn';
  const s = st.P[st.ti];
  st.dl = Date.now() + TURN_MS;
  ctx.cancel(st.tm);
  // someone who left the TV, or doesn't draw in time, gets an automatic draw so the game never stalls
  st.tm = ctx.after(ctx.isOn(s) ? TURN_MS : 1500, () => draw(st, s, ctx, true), s);
}
function firstDraw(st, ctx) {
  const r = rng(ctx);
  let d = deck(r).filter(c => c !== 'w'),
    fd = {},
    val = {};
  st.P.forEach((s, i) => {
    fd[s] = d[i];
    val[s] = move(-1, d[i]);
  });
  // farthest from START goes first; a tie goes to whoever sits first among the tied
  let best = st.P[0];
  st.P.forEach(s => {
    if (val[s] > val[best]) best = s;
  });
  st.fd = fd;
  st.first = best;
  st.ti = st.P.indexOf(best);
  st.phase = 'first';
  st.dl = Date.now() + FIRST_MS;
  ctx.cancel(st.tm);
  st.tm = ctx.after(FIRST_MS, () => startTurn(st, ctx));
}
function draw(st, s, ctx, auto) {
  if (st.phase !== 'turn' || st.P[st.ti] !== s) return;
  const r = rng(ctx);
  if (st.di >= st.deck.length) {
    st.deck = deck(r);
    st.di = 0;
    st.shuf = (st.shuf || 0) + 1;
  }
  const from = st.pos[s],
    L = leader(st, s),
    mine = st.draws[s] || 0;
  // comeback boost: 25+ squares behind the leader gets a free double (matching the gum color if stuck), at most every 3 of your draws
  const gap = L ? st.pos[L] - from : 0,
    behind = st.extras && L && gap >= 20 && mine - (st.boostAt[s] ?? -99) >= 2;
  const bp = behind && gap >= 40 && st.stuck[s] == null ? PICK.find(i => i > from && i < st.pos[L]) : null;
  const card = behind
    ? bp != null
      ? 'p' + bp
      : 'd' + (st.stuck[s] != null ? st.stuck[s] : Math.floor(r() * 6))
    : st.deck[st.di++];
  const mv = { by: s, from, card, to: from, via: null, auto: !!auto, n: ++st.drawN, t0: Date.now() };
  if (behind) {
    mv.boost = 1;
    st.boostAt[s] = mine;
  }
  st.draws[s] = mine + 1;
  let again = false;
  const land = to => {
    const g = gumAt(st, to);
    if (g == null) return null;
    if (!GUM.includes(to) && st.traps[to] != null) {
      mv.trap = st.traps[to];
      delete st.traps[to];
    }
    return g;
  };
  if (card === 'w') {
    mv.swap = 1;
    if (L && st.pos[L] > from) {
      const ot = st.pos[L];
      mv.with = L;
      mv.to = ot;
      st.pos[s] = ot;
      st.pos[L] = from;
      const a = st.stuck[s],
        b = st.stuck[L];
      st.stuck[s] = b;
      st.stuck[L] = a;
      mv.call = 'swap';
    } else mv.call = 'lead';
  } else if (st.stuck[s] != null && !(card[0] !== 'p' && +card.slice(1) === st.stuck[s])) {
    mv.still = 1;
    mv.need = st.stuck[s];
    mv.call = 'still';
  } else {
    if (st.stuck[s] != null) {
      st.stuck[s] = null;
      mv.freed = 1;
    }
    let to = move(from, card);
    if (to == null) {
      mv.over = 1;
      mv.call = 'over';
    } else {
      if (card[0] !== 'p' && SHORT[to] != null) {
        mv.via = to;
        to = SHORT[to];
        st.cuts[s] = (st.cuts[s] || 0) + 1;
      }
      if (to === N - 1) {
        mv.to = N;
        st.pos[s] = N;
      } else {
        mv.to = to;
        st.pos[s] = to;
        const g = land(to);
        if (g != null) {
          st.stuck[s] = g;
          mv.gum = 1;
          mv.need = g;
          st.gums[s] = (st.gums[s] || 0) + 1;
        } else if (RUSH.includes(to)) {
          mv.rush = 1;
          again = true;
          st.rush[s] = (st.rush[s] || 0) + 1;
        }
      }
      mv.call =
        mv.to >= N
          ? 'castle'
          : mv.gum
            ? mv.trap
              ? 'trap'
              : 'gum'
            : mv.rush
              ? 'rush'
              : mv.via != null
                ? 'cut'
                : card[0] === 'p'
                  ? mv.to < from
                    ? 'back'
                    : 'pic'
                  : mv.boost
                    ? 'boost'
                    : mv.freed
                      ? 'freed'
                      : card[0] === 'd'
                        ? 'double'
                        : null;
    }
  }
  st.mv = mv;
  P_scores(st);
  st.phase = 'move';
  ctx.cancel(st.tm);
  const ms = moveMs(mv);
  st.dl = Date.now() + ms;
  st.tm = ctx.after(ms, () => {
    if (st.pos[s] >= N) {
      st.phase = 'end';
      st.won = s;
      st.tm = ctx.after(WIN_HOLD, () => end(st, ctx, s)); /* castle win plays before results */
    } else {
      if (!again) st.ti = (st.ti + 1) % st.P.length;
      startTurn(st, ctx);
    }
  });
}
function P_scores(st) {
  st.P.forEach(x => {
    st.scores[x] = st.pos[x] >= N ? N : st.pos[x] + 1;
  });
}
function trap(st, s, ctx) {
  if (!st.extras || st.phase !== 'turn' || st.P[st.ti] !== s || st.trapUsed[s]) return;
  const spots = trapSpots(st, s);
  if (!spots.length) return;
  const i = spots[Math.floor(rng(ctx)() * spots.length)];
  st.traps[i] = s;
  st.trapUsed[s] = 1;
  st.lastTrap = { by: s, at: i, on: leader(st, s), t0: Date.now() };
}
function end(st, ctx, w) {
  st.phase = 'end';
  const P = st.P,
    nm = s => (ctx.names || {})[s] || s;
  const hl = [];
  const most = (o, t, f) => {
    const s = P.filter(x => o[x]).sort((a, b) => o[b] - o[a])[0];
    if (s) hl.push({ s, t, v: f(o[s]) });
  };
  most(st.rush, 'Sugar rushes', v => v + (v === 1 ? ' extra draw' : ' extra draws'));
  most(st.cuts, 'Shortcut taker', v => v + (v === 1 ? ' shortcut' : ' shortcuts'));
  if (hl.length < 2) most(st.gums, 'Stuck in gum', v => v + (v === 1 ? ' time' : ' times'));
  ctx.finish(
    w,
    `${nm(w)} reached the Candy Castle in ${st.draws[w]} ${st.draws[w] === 1 ? 'draw' : 'draws'}`,
    hl.slice(0, 2),
  );
}
module.exports = {
  key: 'tvcandy',
  title: 'Candy Land',
  icon: '🍭',
  cat: 'Board',
  min: 2,
  max: 5,
  hideHost: true,
  blurb: 'Draw color cards on your phone and race to the Candy Castle on the big board.',
  N,
  C,
  PIC,
  GUM,
  RUSH,
  SHORT,
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      sv = (ctx.saved.seen && ctx.saved.seen.tvcandy) || {},
      z = v => Object.fromEntries(P.map(s => [s, v]));
    return {
      P,
      phase: 'setup',
      extras: sv.extras != null ? +!!sv.extras : 1,
      pos: z(-1),
      stuck: z(null),
      traps: {},
      trapUsed: z(0),
      boostAt: {},
      draws: {},
      rush: {},
      cuts: {},
      gums: {},
      deck: deck(rng(ctx)),
      di: 0,
      drawN: 0,
      ti: 0,
      mv: null,
      fd: null,
      first: null,
      lastTrap: null,
      scores: z(0),
      dl: 0,
      opts: o,
    };
  },
  gone(st, s, ctx) {
    const p = st.phase,
      n = st.drawN;
    if (!(p === 'turn' && st.P[st.ti] === s)) return;
    if (!(st.dl - Date.now() > 8000)) return;
    st.dl = Date.now() + 8000;
    ctx.cancel(st.tm);
    st.tm = ctx.after(8000, () => {
      if (st.phase !== p || st.drawN !== n || st.P[st.ti] !== s) return;
      if (ctx.isOn(s)) {
        st.dl = Date.now() + TURN_MS;
        st.tm = ctx.after(TURN_MS, () => draw(st, s, ctx, true));
        return;
      }
      draw(st, s, ctx, true);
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
      if (m.a === 'extras') {
        st.extras = m.v ? 1 : 0;
        ctx.saved.seen.tvcandy = { extras: st.extras };
        ctx.persist();
      }
      if (m.a === 'go') {
        P_scores(st);
        firstDraw(st, ctx);
      }
      return;
    }
    if (m.a === 'draw') draw(st, s, ctx, false);
    if (m.a === 'trap') trap(st, s, ctx);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      extras: st.extras,
      pos: st.pos,
      stuck: st.stuck,
      traps: st.traps,
      trapUsed: st.trapUsed,
      turn: st.P[st.ti],
      mv: st.mv,
      dl: st.dl,
      fd: st.fd,
      first: st.first,
      lastTrap: st.lastTrap,
      left: st.deck.length - st.di,
      won: st.won || null,
      podSub: st.phase === 'end' ? 'Squares along the trail' : undefined /* say what the results numbers are */,
      scores: st.scores,
      draws: st.draws,
      canTrap:
        st.extras && st.phase === 'turn' && !st.trapUsed[st.P[st.ti]] && trapSpots(st, st.P[st.ti]).length > 0
          ? leader(st, st.P[st.ti])
          : null,
      timing: {
        card: CARD_MS,
        hop: HOP_MS,
        cut: CUT_MS,
        glide: GLIDE_MS,
        swap: SWAP_MS,
        rest: REST_MS,
        call: CALL_MS,
        first: FIRST_MS,
      },
    };
  },
  _t: { draw, startTurn, end, moveMs, move, next, deck, trapSpots, leader, cardName },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvcandy"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvcandy"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvcandy"})||module.exports})();
