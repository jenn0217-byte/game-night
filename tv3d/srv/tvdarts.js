/* Made by tools/one-phone-rules.js from server/games/tvdarts.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// The phone is the dart: drag to aim, then hold the button and flick the phone forward
// (or swipe up). Real board: 20 at the top, doubles on the outer ring, trebles on the inner ring, 25 outer bull, 50 bullseye.
// Games: Count-Up (rounds of 3 darts, highest total wins) or 301 (first to exactly zero; go under zero and the turn is a bust).
// The server decides where each dart lands (aim + how the throw was read + a little shake), so every screen agrees.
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
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const R = { bull: 6.35, obull: 15.9, t0: 99, t1: 107, d0: 162, d1: 170, edge: 225 }; // mm from the centre
const roundsFor = (mode, P) => (mode === 'count' && P.length > 3 ? 5 : MODES[mode].rounds);
const MODES = { count: { label: 'Count-Up', rounds: 8 }, 301: { label: '301', start: 301, rounds: 10 } };
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
function scoreAt(x, y) {
  // x right, y up, mm
  const r = Math.hypot(x, y);
  if (r <= R.bull) return { v: 50, m: 2, n: 25, ring: 'bull' };
  if (r <= R.obull) return { v: 25, m: 1, n: 25, ring: 'obull' };
  if (r > R.d1) return { v: 0, m: 0, n: 0, ring: 'out' };
  let a = (Math.atan2(x, y) * 180) / Math.PI;
  a = (a + 360 + 9) % 360;
  const n = ORDER[Math.floor(a / 18)];
  const m = r >= R.d0 ? 2 : r >= R.t0 && r <= R.t1 ? 3 : 1;
  return { v: n * m, m, n, ring: m === 2 ? 'double' : m === 3 ? 'treble' : 'single' };
}
const gauss = r => {
  let u = 0,
    v = 0;
  while (!u) u = r();
  while (!v) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
/* where the dart lands: aim (-1..1 each way = 200 mm), power ~.55 is "just right" (weaker drops low, harder flies high),
   line pushes it sideways, a sloppy release (far from the middle of the flick) and swipes shake a little more. */
function land(t, rng) {
  const ax = num(t.ax, -1.2, 1.2, 0) * 200,
    ay = num(t.ay, -1.2, 1.2, 0) * 200,
    p = num(t.speed, 0, 1, 0.55);
  const pe = p - 0.55,
    dy = (Math.abs(pe) < 0.22 ? 0 : pe - Math.sign(pe) * 0.22) * 300 /* a wide good band */,
    dx = num(t.line, -1, 1, 0) * 90,
    sloppy =
      (t.auto ? 34 : t.how === 'swipe' ? 15 : 10 + Math.min(14, Math.abs(num(t.rel, -200, 200, 0)) / 8)) *
      Math.pow(t.lv || 1, (t.lv || 1) > 1 ? 2.5 : 1);
  return {
    x: Math.round((ax + dx + gauss(rng) * sloppy) * 10) / 10,
    y: Math.round((ay + dy + gauss(rng) * sloppy) * 10) / 10,
  };
}
function turn(st, ctx) {
  const s = st.P[st.cur];
  st.dart = 0;
  st.darts = [];
  st.turnStart = st.left[s];
  st.bust = false;
  st.phase = 'turn';
  st.dl = Date.now() + 2200;
  st.aim = st.aimOf[s] || { x: 0, y: 0.25 };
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
        const r = ctx.rng || Math.random;
        const k = wobble(ctx, s, true);
        if (k < 1) st.aim = { x: 0, y: 0.515 };
        doThrow(st, ctx, { speed: 0.55 + (r() - 0.5) * 0.2 * k, line: (r() - 0.5) * 0.3 * k, how: 'auto' }, true);
      }
    },
    s,
  );
}
function doThrow(st, ctx, t, auto) {
  const s = st.P[st.cur],
    r = ctx.rng || Math.random,
    a = st.aim || { x: 0, y: 0 };
  const th = {
    speed: num(t.speed, 0, 1, 0.55),
    line: num(t.line, -1, 1, 0),
    rel: num(t.rel, -200, 200, 0),
    how: auto ? 'auto' : t.how === 'swipe' ? 'swipe' : 'swing',
    auto: !!auto,
    ax: a.x,
    ay: a.y,
  };
  th.lv = wobble(ctx, s, auto);
  if (!auto && th.lv < 1) {
    th.line *= th.lv;
    th.speed = 0.55 + (th.speed - 0.55) * th.lv;
  }
  const pt = land(th, r),
    sc = scoreAt(pt.x, pt.y);
  st.k++;
  let v = sc.v,
    bust = false;
  if (st.mode === '301') {
    const left = st.left[s] - v;
    if (left < 0) {
      bust = true;
      v = 0;
    } else st.left[s] = left;
  } else st.scores[s] += v;
  const d = Object.assign({ k: st.k, x: pt.x, y: pt.y, bust }, sc, { v, th });
  st.darts.push(d);
  st.last = d;
  if (sc.ring === 'bull') st.bulls[s] = (st.bulls[s] || 0) + 1;
  if (sc.ring === 'treble') st.tons[s] = (st.tons[s] || 0) + 1;
  st.best[s] = Math.max(
    st.best[s] || 0,
    st.darts.reduce((x, y) => x + (y.bust ? 0 : y.v), 0),
  );
  swingLog.throwDone('darts', s, { th, pt, v });
  st.phase = 'fly';
  st.dl = 0;
  ctx.cancel(st.tm);
  if (bust) {
    st.bust = true;
    st.left[s] = st.turnStart;
  }
  const won = st.mode === '301' && st.left[s] === 0;
  st.tm = ctx.after(won ? 3200 : 2100, () => {
    if (won) return end(st, ctx, s);
    st.dart++;
    if (st.dart >= 3 || st.bust) {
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
  if (st.round >= st.rounds) return end(st, ctx);
  turn(st, ctx);
}
function end(st, ctx, won) {
  st.phase = 'end';
  st.dl = 0;
  const P = st.P;
  const val = s => (st.mode === '301' ? -st.left[s] : st.scores[s]);
  let w = won;
  if (!w) {
    const top = Math.max(...P.map(val)),
      best = P.filter(s => val(s) === top);
    w = best.length === 1 ? best[0] : 'tie';
  }
  const sum =
    st.mode === '301'
      ? won
        ? `${ctx.names[w]} checked out from 301`
        : w === 'tie'
          ? 'Tied: nobody reached zero'
          : `${ctx.names[w]} got closest to zero (${st.left[w]} left)`
      : P.length === 1
        ? `${ctx.names[P[0]]} scored ${st.scores[P[0]]}`
        : w === 'tie'
          ? `Tied at ${Math.max(...P.map(val))}`
          : `${ctx.names[w]} wins with ${st.scores[w]}`;
  const hl = [];
  const most = (o, t) => {
    const k = P.filter(s => o[s]).sort((a, b) => o[b] - o[a])[0];
    if (k) hl.push({ s: k, t, v: String(o[k]) });
  };
  most(st.bulls, 'Bullseyes');
  most(st.tons, 'Trebles');
  most(st.best, 'Best 3 darts');
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvdarts',
  title: 'Darts',
  icon: '🎯',
  cat: 'Sports',
  min: 1,
  max: 8,
  hideHost: true,
  blurb: 'Wii-style darts on the TV. Drag to aim on your phone, then hold the button and flick your phone like a dart.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 8),
      z = v => Object.fromEntries(P.map(s => [s, v]));
    const sv = (ctx.saved.seen || {}).tvdarts || {},
      mode = MODES[o.mode] ? o.mode : MODES[sv.mode] ? sv.mode : 'count';
    return {
      P,
      mode,
      rounds: roundsFor(mode, P),
      phase: 'setup',
      cur: 0,
      round: 0,
      dart: 0,
      darts: [],
      k: 0,
      scores: z(0),
      left: z(MODES['301'].start),
      bulls: {},
      tons: {},
      best: {},
      aimOf: {},
      aim: null,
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
      if (s !== st.P[0]) return;
      if (m.a === 'mode' && MODES[m.v]) {
        st.mode = m.v;
        st.rounds = roundsFor(m.v, st.P);
        ctx.saved.seen.tvdarts = Object.assign(ctx.saved.seen.tvdarts || {}, { mode: m.v });
        ctx.persist();
      }
      if (m.a === 'go') turn(st, ctx);
      return;
    }
    if (m.a === 'dbg') {
      swingLog.swing('darts', s, m);
      return;
    }
    if (s !== st.P[st.cur]) return;
    if (st.phase === 'turn' && m.a === 'skip') return aim(st, ctx);
    if (st.phase !== 'aim') return;
    if (m.a === 'aim') {
      st.aim = { x: num(m.x, -1.1, 1.1, 0), y: num(m.y, -1.1, 1.1, 0) };
      st.aimOf[s] = st.aim;
      ctx.toTV({ t: 'dtin', a: 'aim', x: st.aim.x, y: st.aim.y });
      return;
    }
    if (m.a === 'hold') {
      ctx.toTV(
        Object.assign({ t: 'dtin', a: 'hold', on: !!m.on }, m.arm != null ? { arm: num(m.arm, -240, 240, 0) } : {}),
      );
      return;
    }
    if (m.a === 'throw') doThrow(st, ctx, m);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      mode: st.mode,
      label: MODES[st.mode].label,
      rounds: st.rounds,
      round: st.round,
      cur: st.cur,
      dart: st.dart,
      darts: st.darts,
      k: st.k,
      scores: st.scores,
      left: st.left,
      aim: st.aim,
      last: st.last,
      bust: st.bust,
      dl: st.dl,
      bulls: st.bulls,
    };
  },
  _t: { scoreAt, land, ORDER, R },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvdarts"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvdarts"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvdarts"})||module.exports})();
