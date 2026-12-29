/* Made by tools/one-phone-rules.js from server/games/tvbingo.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Bingo on the TV, 2-5 players. Same cards and win patterns as the phone Bingo (any line, four corners
// big X, blackout). The TV is the caller: it draws a ball every few seconds and says it out loud. Everyone daubs their own card
// on their phone (or turns on auto-daub) and taps BINGO when the pattern is done. Everyone who calls BINGO on the same ball
// shares that game (like a bingo hall splitting the pot). First to 1, 2 or 3 bingos (host picks) wins; reaching it together is a tie.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const PATS = { line: 'Any line', corners: 'Four corners', x: 'Big X', full: 'Blackout' };
const SPEEDS = { slow: 8000, normal: 6000, fast: 4500 };
const CHECK_MS = 2500,
  GEND_MS = 7000,
  START_MS = 3500;
function lines(pat) {
  if (pat === 'corners') return [[0, 4, 20, 24]];
  if (pat === 'x') return [[0, 6, 12, 18, 24, 4, 8, 16, 20]];
  if (pat === 'full') return [[...Array(25).keys()]];
  const L = [];
  for (let r = 0; r < 5; r++) L.push([0, 1, 2, 3, 4].map(c => r * 5 + c));
  for (let c = 0; c < 5; c++) L.push([0, 1, 2, 3, 4].map(r => r * 5 + c));
  L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  return L;
}
const shuffle = (a, r) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function card(r) {
  const c = [];
  for (let col = 0; col < 5; col++) {
    const sp = shuffle(
      Array.from({ length: 15 }, (_, k) => col * 15 + k + 1),
      r,
    );
    for (let row = 0; row < 5; row++) c[row * 5 + col] = sp[row];
  }
  c[12] = 0;
  return c;
}
const letter = n => 'BINGO'[Math.floor((n - 1) / 15)];
// fewest squares still needed for the pattern. daubOnly: count only called squares the player has marked
function need(st, s, daubOnly) {
  const c = st.cards[s],
    cl = new Set(st.balls),
    d = st.daub[s];
  let best = 99,
    bestL = null;
  for (const l of lines(st.pat)) {
    let n = 0;
    for (const i of l) {
      const ok = i === 12 || (daubOnly ? d[i] === 1 && cl.has(c[i]) : cl.has(c[i]));
      if (!ok) n++;
    }
    if (n < best) {
      best = n;
      bestL = l;
    }
  }
  return { n: best, l: bestL };
}
function autoDaub(st) {
  const cl = new Set(st.balls);
  st.P.forEach(s => {
    if (!st.auto[s]) return;
    const c = st.cards[s];
    c.forEach((n, i) => {
      if (n && cl.has(n)) st.daub[s][i] = 1;
    });
  });
}
function newGame(st, ctx) {
  const r = ctx.rng || Math.random;
  st.g++;
  st.phase = 'ready';
  st.balls = [];
  st.shout = [];
  st.gres = null;
  st.cards = {};
  st.daub = {};
  st.P.forEach(s => {
    st.cards[s] = card(r);
    st.daub[s] = Array(25).fill(0);
    st.daub[s][12] = 1;
  });
  st.deck = shuffle(
    Array.from({ length: 75 }, (_, k) => k + 1),
    r,
  );
  st.dl = Date.now() + START_MS;
  ctx.cancel(st.tm);
  st.tm = ctx.after(START_MS, () => {
    st.phase = 'call';
    call(st, ctx);
  });
  ctx.push && ctx.push();
}
function call(st, ctx) {
  if (st.phase !== 'call') return;
  if (st.balls.length >= 75) {
    // every ball is out: everyone whose card makes the pattern shares it
    const all = st.P.filter(s => need(st, s, false).n === 0);
    st.P.forEach(s => {
      st.auto[s] = 1;
    });
    autoDaub(st);
    st.shout = all.length ? all : st.P.slice();
    return check(st, ctx);
  }
  const b = st.deck[st.balls.length];
  st.balls.push(b);
  autoDaub(st);
  ctx.toTV && ctx.toTV({ t: 'bgball', n: b });
  const ms = SPEEDS[st.speed] || SPEEDS.normal;
  st.dl = Date.now() + ms;
  ctx.cancel(st.tm);
  st.tm = ctx.after(ms, () => call(st, ctx));
  ctx.push && ctx.push();
}
function check(st, ctx) {
  // stop calling; anyone else with a good card can still shout for a moment
  st.phase = 'check';
  ctx.cancel(st.tm);
  st.dl = Date.now() + CHECK_MS;
  st.tm = ctx.after(CHECK_MS, () => gend(st, ctx));
  ctx.push && ctx.push();
}
function gend(st, ctx) {
  st.phase = 'gend';
  const W = st.shout.slice();
  W.forEach(s => {
    st.wins[s] = (st.wins[s] || 0) + 1;
    st.scores[s] = st.wins[s];
    if (!st.fast[s] || st.balls.length < st.fast[s]) st.fast[s] = st.balls.length;
  });
  st.gres = {
    win: W,
    balls: st.balls.length,
    lines: Object.fromEntries(W.map(s => [s, need(st, s, true).l || need(st, s, false).l])),
  };
  st.last = st.P.some(s => st.wins[s] >= st.W);
  ctx.cancel(st.tm);
  st.dl = Date.now() + GEND_MS;
  st.tm = ctx.after(GEND_MS, () => (st.P.some(s => st.wins[s] >= st.W) ? end(st, ctx) : newGame(st, ctx)));
  ctx.push && ctx.push();
}
function end(st, ctx) {
  st.phase = 'end';
  const P = st.P,
    nm = s => (ctx.names || {})[s] || s,
    top = Math.max(...P.map(s => st.wins[s] || 0)),
    best = P.filter(s => (st.wins[s] || 0) === top);
  const w = best.length === 1 ? best[0] : 'tie';
  const sum =
    w === 'tie'
      ? `${andList(best.map(nm))} tie with ${top} bingo${top === 1 ? '' : 's'}`
      : `${nm(w)} wins with ${top} bingo${top === 1 ? '' : 's'}`;
  const hl = [];
  const f = P.filter(s => st.fast[s]).sort((a, b) => st.fast[a] - st.fast[b])[0];
  if (f) hl.push({ s: f, t: 'Fastest bingo', v: st.fast[f] + ' balls' });
  const dd = P.filter(s => st.daubs[s]).sort((a, b) => st.daubs[b] - st.daubs[a])[0];
  if (dd) hl.push({ s: dd, t: 'Busy dabber', v: String(st.daubs[dd]) });
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvbingo',
  title: 'Bingo',
  icon: '🅱️',
  cat: 'Board',
  min: 2,
  max: 5,
  hideHost: true,
  blurb: 'Everyone gets their own card on their phone. The TV calls the balls. Daub your numbers and tap BINGO first.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      sv = (ctx.saved.seen && ctx.saved.seen.tvbingo) || {};
    const z = v => Object.fromEntries(P.map(s => [s, v]));
    return {
      P,
      phase: 'setup',
      pat: PATS[sv.pat] ? sv.pat : 'line',
      speed: SPEEDS[sv.speed] ? sv.speed : 'normal',
      W: [1, 2, 3].includes(sv.W) ? sv.W : 2,
      g: 0,
      balls: [],
      deck: [],
      cards: {},
      daub: {},
      auto: z(0),
      shout: [],
      wins: z(0),
      scores: z(0),
      fast: {},
      daubs: {},
      gres: null,
      dl: 0,
      opts: o,
    };
  },
  input(st, s, m, ctx) {
    if (!s) {
      if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
      return;
    }
    if (!st.P.includes(s)) return;
    if (m.a === 'auto') {
      st.auto[s] = m.v ? 1 : 0;
      if (st.auto[s] && st.cards[s]) autoDaub(st);
      return;
    }
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'pat' && PATS[m.v]) st.pat = m.v;
      if (m.a === 'speed' && SPEEDS[m.v]) st.speed = m.v;
      if (m.a === 'W' && [1, 2, 3].includes(+m.v)) st.W = +m.v;
      if (m.a === 'pat' || m.a === 'speed' || m.a === 'W') {
        ctx.saved.seen.tvbingo = { pat: st.pat, speed: st.speed, W: st.W };
        ctx.persist();
      }
      if (m.a === 'go') newGame(st, ctx);
      return;
    }
    if (!st.cards[s]) return;
    if (m.a === 'daub' && (st.phase === 'call' || st.phase === 'check')) {
      const i = Math.round(+m.i);
      if (!(i >= 0 && i < 25) || st.daub[s][i]) return;
      if (!st.balls.includes(st.cards[s][i])) return;
      st.daub[s][i] = 1;
      st.daubs[s] = (st.daubs[s] || 0) + 1;
      return;
    }
    if (
      m.a === 'bingo' &&
      (st.phase === 'call' || st.phase === 'check') &&
      !st.shout.includes(s) &&
      need(st, s, true).n === 0
    ) {
      st.shout.push(s);
      ctx.toTV && ctx.toTV({ t: 'bgshout', s });
      if (st.phase === 'call') check(st, ctx);
    }
  },
  priv(st, s) {
    return { auto: !!st.auto[s] };
  },
  pub(st) {
    const P = st.P,
      has = !!st.cards[P[0]];
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P,
      pat: st.pat,
      patName: PATS[st.pat],
      speed: st.speed,
      W: st.W,
      g: st.g,
      balls: st.balls,
      dl: st.dl,
      cards: st.cards,
      daub: has ? Object.fromEntries(P.map(s => [s, st.daub[s].join('')])) : {},
      need: has ? Object.fromEntries(P.map(s => [s, need(st, s, true).n])) : {},
      ready: has ? Object.fromEntries(P.map(s => [s, need(st, s, false).n === 0])) : {},
      shout: st.shout,
      last: !!st.last,
      wins: st.wins,
      scores: st.scores,
      gres: st.gres,
      lines: lines(st.pat),
    };
  },
  _t: { lines, card, need, newGame, call, check, gend, end, PATS, SPEEDS, letter },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvbingo"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvbingo"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvbingo"})||module.exports})();
