/* Made by tools/one-phone-rules.js from server/games/tvskee.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Skee-Ball on the TV, arcade style. The phone is the ball: pick your spot with the arrows, then hold the button and
// swing underhand like rolling a ball up the lane (or swipe up). Real arcade rules: 9 balls (3 turns of 3), rings score
// 10 / 20 / 30 / 40 / 50 from the outside in, and the two small cups in the top corners score 100.
// The server decides where each ball lands (spot + swing + a little bounce), so every screen agrees.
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
const missBy = (ctx, s, auto) => wobble(ctx, s, auto, 0.8);
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
// target face, metres: x right, y up the slope, (0,0) = middle of the 50 ring
const HOLE = {
  r50: 0.055,
  r40: 0.12,
  r30: 0.185,
  r20: 0.25,
  cup: { x: 0.26, y: 0.31, r: 0.05 },
  w: 0.34,
  lo: -0.3,
  hi: 0.4,
};
function scoreAt(x, y) {
  for (const sx of [-1, 1])
    if (Math.hypot(x - sx * HOLE.cup.x, y - HOLE.cup.y) <= HOLE.cup.r)
      return { v: 100, hole: sx < 0 ? 'c100l' : 'c100r' };
  const r = Math.hypot(x, y);
  if (r <= HOLE.r50) return { v: 50, hole: 'h50' };
  if (r <= HOLE.r40) return { v: 40, hole: 'h40' };
  if (r <= HOLE.r30) return { v: 30, hole: 'h30' };
  if (r <= HOLE.r20) return { v: 20, hole: 'h20' };
  return { v: 10, hole: 'h10' };
}
const gauss = r => {
  let u = 0,
    v = 0;
  while (!u) u = r();
  while (!v) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
/*
 * where the ball lands: power.55 is the middle (50 ring); weaker lands lower, harder higher; under.2
 * it never gets over the hump and rolls back (0); over the top it bounces off the back net and drops
 * into a low ring. Spot + line move it sideways.
 */
function land(t, rng) {
  const p = num(t.speed, 0, 1, 0.5),
    sd = (t.auto ? 0.09 : t.how === 'swipe' ? 0.06 : 0.055) * (t.lv || 1);
  if (p < 0.2) return { back: true, x: 0, y: HOLE.lo - 0.2 };
  let x = num(t.lane, -2, 2, 0) * 0.085 + num(t.line, -1, 1, 0) * 0.26 + gauss(rng) * sd,
    y = (p - 0.55) * 1.05 + gauss(rng) * sd * 0.9,
    net = false;
  if (y > HOLE.hi) {
    net = true;
    y = 0.12 + rng() * 0.14;
    x = x * 0.6;
  } // off the back net, drops into the rings
  x = Math.max(-HOLE.w, Math.min(HOLE.w, x));
  y = Math.max(HOLE.lo + 0.02, y);
  return { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, net };
}
const BALLS = 3;
function turn(st, ctx) {
  st.ball = 0;
  st.balls = [];
  st.phase = 'turn';
  st.dl = Date.now() + 2000;
  ctx.cancel(st.tm);
  st.tm = ctx.after(2000, () => aim(st, ctx));
}
function aim(st, ctx) {
  st.phase = 'aim';
  const s = st.P[st.cur],
    ms = ctx.isOn(s) ? 45000 : ctx.onePhone ? 2800 : 5000;
  st.dl = Date.now() + ms;
  ctx.cancel(st.tm);
  st.tm = ctx.after(
    ms,
    () => {
      if (st.phase === 'aim') {
        const r = ctx.rng || Math.random;
        const k = missBy(ctx, s, true);
        roll(st, ctx, { speed: 0.55 + (r() - 0.5) * 0.3 * k, line: (r() - 0.5) * 0.3 * k }, true);
      }
    },
    s,
  );
}
function roll(st, ctx, t, auto) {
  const s = st.P[st.cur],
    r = ctx.rng || Math.random;
  const th = {
    speed: num(t.speed, 0, 1, 0.5),
    line: num(t.line, -1, 1, 0),
    rel: num(t.rel, -200, 200, 0),
    how: auto ? 'auto' : t.how === 'swipe' ? 'swipe' : 'swing',
    auto: !!auto,
    lane: st.lane[s] || 0,
  };
  th.lv = missBy(ctx, s, auto);
  if (!auto && th.lv < 1) {
    th.line *= th.lv;
    th.speed = 0.55 + (th.speed - 0.55) * th.lv;
  }
  const pt = land(th, r),
    sc = pt.back ? { v: 0, hole: 'back' } : scoreAt(pt.x, pt.y);
  st.k++;
  const b = { k: st.k, x: pt.x, y: pt.y, back: !!pt.back, net: !!pt.net, v: sc.v, hole: sc.hole, th };
  st.balls.push(b);
  st.last = b;
  st.scores[s] += b.v;
  (st.rolls[s] = st.rolls[s] || []).push(b.v);
  if (b.v === 100) st.hundreds[s] = (st.hundreds[s] || 0) + 1;
  if (b.v === 50) st.fifties[s] = (st.fifties[s] || 0) + 1;
  st.bestTurn[s] = Math.max(
    st.bestTurn[s] || 0,
    st.balls.reduce((a, x) => a + x.v, 0),
  );
  swingLog.throwDone('skee', s, { th, pt, v: b.v });
  st.phase = 'roll';
  st.dl = 0;
  ctx.cancel(st.tm);
  st.tm = ctx.after(b.back ? 3000 : 3300, () => {
    st.ball++;
    if (st.ball >= BALLS) {
      st.phase = 'tally';
      st.dl = Date.now() + 2400;
      return (st.tm = ctx.after(2400, () => next(st, ctx)));
    }
    aim(st, ctx);
  });
}
function next(st, ctx) {
  st.cur++;
  if (st.cur >= st.P.length) {
    st.cur = 0;
    st.frame++;
  }
  if (st.frame >= st.frames) return end(st, ctx);
  turn(st, ctx);
}
function end(st, ctx) {
  st.phase = 'end';
  st.dl = 0;
  const P = st.P,
    top = Math.max(...P.map(s => st.scores[s])),
    best = P.filter(s => st.scores[s] === top);
  const w = best.length === 1 ? best[0] : 'tie';
  const sum =
    P.length === 1
      ? `${ctx.names[P[0]]} scored ${st.scores[P[0]]}`
      : w === 'tie'
        ? `Tied at ${top}`
        : `${ctx.names[w]} wins with ${top}`;
  const hl = [];
  const most = (o, t) => {
    const k = P.filter(s => o[s]).sort((a, b) => o[b] - o[a])[0];
    if (k) hl.push({ s: k, t, v: String(o[k]) });
  };
  most(st.hundreds, '100 cups');
  most(st.fifties, 'Bullseye 50s');
  most(st.bestTurn, 'Best 3 balls');
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvskee',
  title: 'Skee-Ball',
  icon: '🎳',
  cat: 'Sports',
  min: 1,
  max: 8,
  hideHost: true,
  blurb:
    'Arcade Skee-Ball on the TV. Swing your phone underhand to roll the ball up the lane. The corner cups are worth 100.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 8),
      z = v => Object.fromEntries(P.map(s => [s, v]));
    return {
      P,
      phase: 'setup',
      frames: 3,
      frame: 0,
      cur: 0,
      ball: 0,
      balls: [],
      k: 0,
      scores: z(0),
      rolls: {},
      lane: z(0),
      hundreds: {},
      fifties: {},
      bestTurn: {},
      last: null,
      dl: 0,
      opts: o,
    };
  },
  gone(st, s, ctx) {
    const cur = () => st.P[st.cur];
    if (st.phase !== 'aim' || cur() !== s) return;
    const k = st.k;
    ctx.after(9000, () => {
      if (st.phase === 'aim' && cur() === s && st.k === k && !ctx.isOn(s)) {
        aim(st, ctx);
      }
    });
  } /* the phone dropped on its own turn */,
  input(st, s, m, ctx) {
    if (!s) {
      if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup') {
      if (s === st.P[0] && m.a === 'go') turn(st, ctx);
      return;
    }
    if (m.a === 'dbg') {
      swingLog.swing('skee', s, m);
      return;
    }
    if (s !== st.P[st.cur]) return;
    if (st.phase === 'turn' && m.a === 'skip') return aim(st, ctx);
    if (st.phase !== 'aim') return;
    if (m.a === 'lane') {
      st.lane[s] = Math.round(num(m.v, -2, 2, 0));
      return;
    }
    if (m.a === 'hold') {
      ctx.toTV(
        Object.assign({ t: 'skin', a: 'hold', on: !!m.on }, m.arm != null ? { arm: num(m.arm, -240, 240, 0) } : {}),
      );
      return;
    }
    if (m.a === 'roll') roll(st, ctx, m);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      frames: st.frames,
      frame: st.frame,
      cur: st.cur,
      ball: st.ball,
      balls: st.balls,
      k: st.k,
      scores: st.scores,
      rolls: st.rolls,
      lane: st.lane,
      last: st.last,
      best: st.bestTurn,
      dl: st.dl,
    };
  },
  _t: { scoreAt, land, HOLE },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvskee"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvskee"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvskee"})||module.exports})();
