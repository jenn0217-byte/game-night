/* Made by tools/one-phone-rules.js from server/games/tvbowl.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// The TV runs the lane and the pins (three.js + cannon-es physics) and reports
// which pins fell; phones are the ball: move, turn, then hold the button and swing the phone (or swipe up). 1 to 8 players.
// Real ten-pin scoring: strikes, spares, the last frame gets bonus balls. Each player bowls a whole frame, then the next player.
'use strict';
const swingLog = require('../swing-log');
const { wobble } = (function(){var module={exports:{}};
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
const FRAMES = [3, 5, 10];
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const ALL = () => Array(10).fill(true);
// pin numbers 1-10 are indices 0-9: row 1 [0], row 2 [1,2], row 3 [3,4,5], row 4 [6,7,8,9]
const NB = [
  [1, 2],
  [0, 2, 3, 4],
  [0, 1, 4, 5],
  [1, 4, 6, 7],
  [1, 2, 3, 5, 7, 8],
  [2, 4, 8, 9],
  [3, 7],
  [3, 4, 6, 8],
  [4, 5, 7, 9],
  [5, 8],
];
function isSplit(stand) {
  // headpin down and the pins left are in two or more groups that don't touch
  if (stand[0]) return false;
  const up = stand.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
  if (up.length < 2) return false;
  const seen = new Set([up[0]]),
    q = [up[0]];
  while (q.length) {
    const i = q.pop();
    for (const j of NB[i])
      if (stand[j] && !seen.has(j)) {
        seen.add(j);
        q.push(j);
      }
  }
  return seen.size < up.length;
}
// cumulative score per frame; null while a frame still waits for its bonus balls
function card(fr, N) {
  const rolls = [],
    start = [];
  fr.forEach(f => {
    start.push(rolls.length);
    rolls.push(...f);
  });
  const out = [];
  let tot = 0;
  for (let i = 0; i < N; i++) {
    const f = fr[i];
    if (!f || !f.length) {
      out.push(null);
      continue;
    }
    const r = start[i];
    let v = null;
    if (i === N - 1) {
      const need = f[0] === 10 || f[0] + (f[1] || 0) === 10 ? 3 : 2;
      if (f.length >= need) v = f.reduce((a, b) => a + b, 0);
    } else if (f[0] === 10) {
      if (rolls.length >= r + 3) v = 10 + rolls[r + 1] + rolls[r + 2];
    } else if (f.length === 2) {
      v = f[0] + f[1] === 10 ? (rolls.length >= r + 3 ? 10 + rolls[r + 2] : null) : f[0] + f[1];
    }
    if (v == null) {
      out.push(null);
      for (let k = i + 1; k < N; k++) out.push(null);
      break;
    }
    tot += v;
    out.push(tot);
  }
  return out;
}
const total = (fr, N) => {
  // running total, counting frames still waiting for bonus at their face value
  const c = card(fr, N);
  let last = 0,
    i = 0;
  for (; i < c.length && c[i] != null; i++) last = c[i];
  for (let k = i; k < N; k++) if (fr[k]) last += fr[k].reduce((a, b) => a + b, 0);
  return last;
};
function frameDone(f, last) {
  if (!last) return f[0] === 10 || f.length === 2;
  if (f.length < 2) return false;
  if (f.length === 3) return true;
  return !(f[0] === 10 || f[0] + f[1] === 10);
}
function nextRack(f, last) {
  // which pins stand for the next ball of this frame
  if (!last) return null; // keep what is left
  if (f.length === 1) return f[0] === 10 ? ALL() : null;
  if (f.length === 2) return (f[0] === 10 && f[1] === 10) || (f[0] !== 10 && f[0] + f[1] === 10) ? ALL() : null; // after a strike and a miss, the last ball is at what is left
  return null;
}
function turn(st, ctx) {
  const s = st.P[st.cur];
  st.ball = 0;
  st.stand = ALL();
  st.res = null;
  st.throw = null;
  st.aim = { x: 0, ang: 0 };
  st.fr[s][st.f] = [];
  st.fresh = true;
  st.phase = 'turn';
  st.dl = Date.now() + 2800;
  ctx.cancel(st.tm);
  st.tm = ctx.after(2800, () => aim(st, ctx));
}
function aim(st, ctx) {
  if (st.phase !== 'turn' && st.phase !== 'show') return;
  st.phase = 'aim';
  st.res = null;
  st.throw = null;
  const s = st.P[st.cur];
  const ms = ctx.isOn(s) ? 60000 : ctx.onePhone ? 3200 : 7000;
  st.dl = Date.now() + ms;
  ctx.cancel(st.tm);
  st.tm = ctx.after(
    ms,
    () => {
      if (st.phase === 'aim') {
        const r = ctx.rng || Math.random;
        {
          const k = wobble(ctx, s, true, 0.5, 1.5),
            a = Object.assign({ x: 0, ang: 0 }, st.aim || {}),
            spin = (r() - 0.5) * 0.4,
            miss = (r() + r() - 1) * 0.18 * k * k; // metres off at the pins
          a.ang = Math.max(-1, Math.min(1, (target(st) + miss - a.x * 0.4 + spin * 0.25) / 0.6));
          doThrow(st, ctx, Object.assign(a, { speed: 0.45 + r() * 0.3, spin }), true);
        }
      }
    },
    s,
  ); // time ran out: a throw for them, never the same twice
}
// where a throw reaches the pins, in metres from the middle of the lane (measured on the real ball)
const landing = t => t.x * 0.4 + t.ang * 0.6 - t.spin * 0.25;
// where to aim: just beside the head pin on a full rack, else at the front pin still standing
function target(st) {
  const i = st.stand.findIndex(Boolean);
  if (i < 1) return 0.06;
  const row = i < 3 ? 1 : i < 6 ? 2 : 3;
  return (i - (row * (row + 1)) / 2 - row / 2) * 0.3048;
}
function doThrow(st, ctx, t, auto) {
  st.k++;
  st.throw = {
    k: st.k,
    x: num(t.x, -1, 1, 0),
    ang: num(t.ang, -1, 1, 0),
    speed: num(t.speed, 0, 1, 0.5),
    spin: num(t.spin, -1, 1, 0),
    auto: !!auto,
    how: t.how === 'swipe' ? 'swipe' : 'swing',
  };
  {
    const lv = wobble(ctx, st.P[st.cur], auto),
      T = st.throw;
    if (!auto && lv < 1) {
      T.ang = Math.max(-1, Math.min(1, T.ang - ((landing(T) - target(st)) * 0.4) / 0.6));
      T.speed = T.speed + (0.6 - T.speed) * 0.3;
      T.help = 1;
    }
  }
  st.phase = 'roll';
  st.dl = 0;
  st.aim = null;
  swingLog.throwDone('bowl', st.P[st.cur], st.throw); // what each throw was, to check swings on real phones
  ctx.cancel(st.tm);
  st.tm = ctx.after(30000, () => {
    if (st.phase === 'roll') result(st, ctx, guess(st), true);
  }); // the TV went quiet: a fair guess
}
function guess(st) {
  // aim at the pocket = more pins. Only used if the TV never answers
  const t = st.throw,
    off = Math.abs(landing(t) - target(st)),
    n = Math.max(0, Math.round(10 - off * 25));
  const up = st.stand.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
  return up.slice(0, Math.min(up.length, n));
}
function result(st, ctx, down, fake) {
  const s = st.P[st.cur],
    f = st.fr[s][st.f],
    last = st.f === st.N - 1;
  const d = [...new Set((down || []).map(i => Math.round(+i)).filter(i => i >= 0 && i < 10 && st.stand[i]))];
  const before = st.stand.filter(Boolean).length;
  d.forEach(i => {
    st.stand[i] = false;
  });
  const n = d.length,
    left = before - n;
  f.push(n);
  const fresh = !!st.fresh,
    gutter = !!st.gutter;
  st.fresh = false; // a strike is all ten on a freshly set rack, not ten after a miss
  let mark = '';
  if (fresh && n === 10) mark = 'strike';
  else if (!fresh && left === 0) mark = 'spare';
  else if (n === 0) mark = gutter ? 'gutter' : 'miss';
  else if (fresh && isSplit(st.stand)) mark = 'split';
  if (mark === 'strike' || mark === 'double' || mark === 'turkey') {
    st.stk[s] = (st.stk[s] || 0) + 1;
    st.run[s] = (st.run[s] || 0) + 1;
    st.bestRun[s] = Math.max(st.bestRun[s] || 0, st.run[s]);
  } else st.run[s] = 0;
  if (mark === 'spare') st.spr[s] = (st.spr[s] || 0) + 1;
  if (mark === 'strike' && st.run[s] >= 2) mark = st.run[s] === 2 ? 'double' : st.run[s] === 3 ? 'turkey' : 'strike';
  st.res = { k: st.k, n, mark, left: st.stand.slice(), fake: !!fake, run: st.run[s] || 0 };
  st.scores[s] = total(st.fr[s], st.N);
  st.cards[s] = card(st.fr[s], st.N);
  st.phase = 'show';
  st.gutter = 0;
  const done = frameDone(f, last),
    ms = mark === 'strike' || mark === 'double' || mark === 'turkey' ? 3400 : mark === 'spare' ? 3000 : 2600;
  st.dl = Date.now() + ms;
  ctx.cancel(st.tm);
  st.tm = ctx.after(ms, () => {
    if (done) return next(st, ctx);
    st.ball++;
    const r = nextRack(f, last);
    if (r) {
      st.stand = r;
      st.fresh = true;
    }
    aim(st, ctx);
  });
}
function next(st, ctx) {
  st.cur++;
  if (st.cur >= st.P.length) {
    st.cur = 0;
    st.f++;
  }
  if (st.f >= st.N) return end(st, ctx);
  turn(st, ctx);
}
function end(st, ctx) {
  st.phase = 'end';
  st.dl = 0;
  const P = st.P,
    top = Math.max(...P.map(s => st.scores[s] || 0)),
    best = P.filter(s => (st.scores[s] || 0) === top);
  const w = best.length === 1 ? best[0] : 'tie';
  const rest = P.filter(s => s !== w).map(s => st.scores[s] || 0),
    second = rest.length ? Math.max(...rest) : 0;
  const summary =
    P.length === 1
      ? `${ctx.names[P[0]]} bowled ${top}`
      : w === 'tie'
        ? `Tied at ${top}`
        : `${ctx.names[w]} wins with ${top}, ${top - second} ahead`;
  const hl = [];
  const most = (o, t) => {
    const k = P.filter(s => o[s]).sort((a, b) => o[b] - o[a])[0];
    if (k) hl.push({ s: k, t, v: String(o[k]) });
  };
  most(st.stk, 'Strikes');
  most(st.spr, 'Spares');
  const br = P.filter(s => (st.bestRun[s] || 0) >= 2).sort((a, b) => st.bestRun[b] - st.bestRun[a])[0];
  if (br) hl.push({ s: br, t: 'Strikes in a row', v: String(st.bestRun[br]) });
  ctx.saved.seen.tvbowl = Object.assign(ctx.saved.seen.tvbowl || {}, {
    best: Math.max(top, (ctx.saved.seen.tvbowl || {}).best || 0),
  });
  ctx.persist();
  ctx.finish(w, summary, hl);
}
module.exports = {
  key: 'tvbowl',
  title: 'Bowling',
  icon: '🎳',
  cat: 'Sports',
  min: 1,
  max: 8,
  blurb:
    'Wii-style bowling on the TV. Line up, then hold the button and swing your phone like a bowling ball. Twist for a curve.',
  hideHost: true,
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 8),
      sv = ctx.saved.seen.tvbowl || {},
      z = v => Object.fromEntries(P.map(s => [s, v()]));
    const N = FRAMES.includes(+o.frames) ? +o.frames : FRAMES.includes(sv.frames) ? sv.frames : ctx.pick3(3, 5, 10);
    return {
      P,
      N,
      phase: 'setup',
      fr: z(() => []),
      cards: z(() => []),
      scores: z(() => 0),
      stk: {},
      spr: {},
      run: {},
      bestRun: {},
      cur: 0,
      f: 0,
      ball: 0,
      stand: ALL(),
      k: 0,
      aim: null,
      throw: null,
      res: null,
      dl: 0,
      opts: o,
      best: sv.best || 0,
    };
  },
  gone(st, s, ctx) {
    const cur = () => st.P[st.cur];
    if (st.phase !== 'aim' || cur() !== s) return;
    const k = st.k;
    ctx.after(9000, () => {
      if (st.phase === 'aim' && cur() === s && st.k === k && !ctx.isOn(s)) {
        st.phase = 'turn';
        aim(st, ctx);
      }
    });
  } /* the phone dropped on its own turn */,
  input(st, s, m, ctx) {
    if (!s) {
      // the TV reports
      if (m.a === 'res' && st.phase === 'roll' && +m.k === st.k) {
        st.gutter = m.gutter ? 1 : 0;
        result(st, ctx, Array.isArray(m.down) ? m.down.slice(0, 10) : []);
      }
      if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'frames' && FRAMES.includes(+m.v)) {
        st.N = +m.v;
        ctx.saved.seen.tvbowl = Object.assign(ctx.saved.seen.tvbowl || {}, { frames: st.N });
        ctx.persist();
      }
      if (m.a === 'go') {
        st.cards = Object.fromEntries(st.P.map(p => [p, Array(st.N).fill(null)]));
        turn(st, ctx);
      }
      return;
    }
    if (m.a === 'dbg') {
      swingLog.swing('bowl', s, m);
      return;
    }
    if (s !== st.P[st.cur]) return;
    if (st.phase === 'turn' && m.a === 'skip') return aim(st, ctx);
    if (st.phase !== 'aim') return;
    if (m.a === 'aim') {
      st.aim = { x: num(m.x, -1, 1, 0), ang: num(m.ang, -1, 1, 0) };
      ctx.toTV({ t: 'bwin', a: 'aim', x: st.aim.x, ang: st.aim.ang });
      return;
    }
    if (m.a === 'hold') {
      ctx.toTV(
        Object.assign({ t: 'bwin', a: 'hold', on: !!m.on }, m.arm != null ? { arm: num(m.arm, -240, 240, 0) } : {}),
      );
      return;
    } // arm = the live swing angle, for the TV bowler
    if (m.a === 'throw')
      doThrow(
        st,
        ctx,
        Object.assign(
          {},
          st.aim || {},
          { speed: m.speed, spin: m.spin, how: m.how },
          m.x != null ? { x: m.x } : {},
          m.ang != null ? { ang: m.ang } : {},
        ),
      );
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      N: st.N,
      fr: st.fr,
      cards: st.cards,
      scores: st.scores,
      cur: st.cur,
      f: st.f,
      ball: st.ball,
      stand: st.stand,
      k: st.k,
      aim: st.aim,
      throw: st.phase === 'roll' ? st.throw : null,
      res: st.res,
      dl: st.dl,
      best: st.best,
      stk: st.stk,
    };
  },
  _t: { card, total, isSplit, frameDone }, // for the self-test
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvbowl"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvbowl"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvbowl"})||module.exports})();
