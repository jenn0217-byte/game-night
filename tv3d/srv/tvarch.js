/* Made by tools/one-phone-rules.js from server/games/tvarch.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// The phone is the bow: hold the big button to draw (it takes about a second
// to reach full draw), slide your finger or tilt the phone to move the sight, let go to shoot. Real target: 10 rings
// gold 10 in the middle (the very centre is an X), white 1 on the outside. 3 rounds of 3 arrows each, at 20 m, 30 m and 40 m
// with more wind each round. A half-drawn arrow drops short. The server decides where each arrow lands, so every screen agrees.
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
const missBy = (ctx, s, auto) => wobble(ctx, s, auto, 0.85, 1.35);
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const RING = 0.061,
  FACE = 0.61; // 122 cm face: each ring 6.1 cm wide
const ROUNDS = [
  { d: 20, wind: 1.2 },
  { d: 30, wind: 2.2 },
  { d: 40, wind: 3.2 },
];
function scoreAt(x, y) {
  const r = Math.hypot(x, y);
  if (r > FACE) return { v: 0, x: false };
  return { v: Math.max(1, 10 - Math.floor(r / RING)), x: r <= RING / 2 };
}
const gauss = r => {
  let u = 0,
    v = 0;
  while (!u) u = r();
  while (!v) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
/* where the arrow lands (metres on the target face, x right, y up): the sight, pushed by the wind (more the farther it is),
   dropping short if it was not fully drawn, plus a little hand shake that grows with distance. */
const windDrift = (w, d) => ((w * d) / 40) * 0.1;
function land(t, rd, rng) {
  const d = rd.d,
    draw = num(t.draw, 0, 1, 1),
    sd = (((t.auto ? 0.2 : t.how === 'drag' ? 0.034 : 0.038) * d) / 20) * (t.lv || 1) + (draw < 0.9 ? 0.05 : 0);
  const drop = draw >= 0.97 ? 0 : (1 - draw) * (1.4 + d / 20);
  return {
    x:
      Math.round(
        (num(t.ax, -3, 3, 0) + windDrift(rd.windNow, d) * (!t.auto && t.lv < 1 ? 0.6 : 1) /* lv */ + gauss(rng) * sd) *
          1000,
      ) / 1000,
    y: Math.round((num(t.ay, -3, 3, 0) - drop + gauss(rng) * sd) * 1000) / 1000,
  };
}
function newWind(st, rng) {
  const rd = ROUNDS[st.round];
  const s = rng() < 0.5 ? -1 : 1;
  st.wind = Math.round(s * (rd.wind * (0.5 + rng() * 0.5)) * 10) / 10;
}
function turn(st, ctx) {
  const r = ctx.rng || Math.random;
  st.arrow = 0;
  st.arrows = [];
  st.phase = 'turn';
  st.dl = Date.now() + 2200;
  newWind(st, r);
  st.aim = { x: 0, y: 0 };
  ctx.cancel(st.tm);
  st.tm = ctx.after(2200, () => aim(st, ctx));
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
        const k = missBy(ctx, s, true);
        if (k < 1) st.aim = { x: -windDrift(st.wind, ROUNDS[st.round].d) * 0.9, y: 0 };
        shoot(st, ctx, { draw: k < 1 ? 0.98 : 0.9 + (ctx.rng || Math.random)() * 0.1 }, true);
      }
    },
    s,
  );
}
function shoot(st, ctx, t, auto) {
  const s = st.P[st.cur],
    r = ctx.rng || Math.random,
    a = st.aim || { x: 0, y: 0 },
    rd = Object.assign({}, ROUNDS[st.round], { windNow: st.wind });
  const th = {
    draw: num(t.draw, 0, 1, 1),
    how: auto ? 'auto' : t.how === 'drag' ? 'drag' : 'tilt',
    auto: !!auto,
    ax: a.x,
    ay: a.y,
  };
  th.lv = missBy(ctx, s, auto);
  const pt = land(th, rd, r),
    sc = scoreAt(pt.x, pt.y);
  st.k++;
  const ar = { k: st.k, x: pt.x, y: pt.y, v: sc.v, X: sc.x, th, wind: st.wind, d: rd.d };
  st.arrows.push(ar);
  st.last = ar;
  st.scores[s] += ar.v;
  if (sc.x) st.xs[s] = (st.xs[s] || 0) + 1;
  if (ar.v === 10) st.tens[s] = (st.tens[s] || 0) + 1;
  st.bestEnd[s] = Math.max(
    st.bestEnd[s] || 0,
    st.arrows.reduce((q, z) => q + z.v, 0),
  );
  swingLog.throwDone('archery', s, { th, pt, v: ar.v });
  st.phase = 'fly';
  st.dl = 0;
  ctx.cancel(st.tm);
  st.tm = ctx.after(3000, () => {
    st.arrow++;
    if (st.arrow >= 3) {
      st.phase = 'tally';
      st.dl = Date.now() + 2600;
      return (st.tm = ctx.after(2600, () => next(st, ctx)));
    }
    aim(st, ctx);
  });
}
function next(st, ctx) {
  st.cur++;
  if (st.cur >= st.P.length) {
    st.cur = 0;
    st.round++;
  }
  if (st.round >= ROUNDS.length) return end(st, ctx);
  turn(st, ctx);
}
function end(st, ctx) {
  st.phase = 'end';
  st.dl = 0;
  const P = st.P,
    top = Math.max(...P.map(s => st.scores[s])),
    best = P.filter(s => st.scores[s] === top);
  // a tie on points goes to the most tens, then the most Xs, like real archery; still level = a tie
  let w = best.length === 1 ? best[0] : null;
  if (!w) {
    const k = s => (st.tens[s] || 0) * 100 + (st.xs[s] || 0),
      m = Math.max(...best.map(k)),
      b2 = best.filter(s => k(s) === m);
    w = b2.length === 1 ? b2[0] : 'tie';
  }
  const sum =
    P.length === 1
      ? `${ctx.names[P[0]]} scored ${top} of 90`
      : w === 'tie'
        ? `Tied at ${top}`
        : best.length > 1
          ? `${ctx.names[w]} wins on tens with ${top}`
          : `${ctx.names[w]} wins with ${top}`;
  const hl = [];
  const most = (o, t) => {
    const k = P.filter(s => o[s]).sort((a, b) => o[b] - o[a])[0];
    if (k) hl.push({ s: k, t, v: String(o[k]) });
  };
  most(st.tens, 'Tens');
  most(st.xs, 'Dead center X');
  most(st.bestEnd, 'Best 3 arrows');
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvarch',
  title: 'Archery',
  icon: '🏹',
  cat: 'Sports',
  min: 1,
  max: 8,
  hideHost: true,
  blurb: 'Archery on the TV. Hold to draw your bow, move the sight onto the gold, mind the wind and let go.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 8),
      z = v => Object.fromEntries(P.map(s => [s, v]));
    return {
      P,
      phase: 'setup',
      rounds: ROUNDS.length,
      round: 0,
      cur: 0,
      arrow: 0,
      arrows: [],
      k: 0,
      scores: z(0),
      wind: 0,
      aim: null,
      tens: {},
      xs: {},
      bestEnd: {},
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
    if (m.a === 'dbg') return;
    if (s !== st.P[st.cur]) return;
    if (st.phase === 'turn' && m.a === 'skip') return aim(st, ctx);
    if (st.phase !== 'aim') return;
    if (m.a === 'aim') {
      st.aim = { x: num(m.x, -3, 3, 0), y: num(m.y, -3, 3, 0) };
      ctx.toTV({ t: 'arin', a: 'aim', x: st.aim.x, y: st.aim.y });
      return;
    }
    if (m.a === 'draw') {
      ctx.toTV({ t: 'arin', a: 'draw', on: !!m.on, d: num(m.d, 0, 1, 0) });
      return;
    }
    if (m.a === 'shoot') shoot(st, ctx, m);
  },
  pub(st) {
    const rd = ROUNDS[Math.min(st.round, ROUNDS.length - 1)];
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      rounds: st.rounds,
      round: st.round,
      dist: rd.d,
      wind: st.wind,
      cur: st.cur,
      arrow: st.arrow,
      arrows: st.arrows,
      k: st.k,
      scores: st.scores,
      aim: st.aim,
      last: st.last,
      dl: st.dl,
    };
  },
  _t: { scoreAt, land, ROUNDS, RING, FACE, windDrift },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvarch"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvarch"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvarch"})||module.exports})();
