/* Made by tools/one-phone-rules.js from server/games/tvderby.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Each player takes a full turn at the plate (10 pitches by
// default) while everyone watches; most home runs wins, total home run distance breaks a tie, and a dead heat is a real tie.
// The phone is the bat: swing it like a bat when the ball reaches the plate (no motion sensor: tap the big button).
// Timing is judged on the SERVER CLOCK at the moment the bat meets the ball (the phone sends the time of its swing peak)
// minus a TV display allowance, so phone lag and TV lag do not turn every swing "late". Early pulls to left field, late goes right.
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
const missBy = (ctx, s, auto) => wobble(ctx, s, auto, 0.82, 1.45);
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const LAT = 80; // ms: the TV shows the ball a little late (HDMI, Fire TV), so people swing a little late
const WIN = 200; // ms either side of perfect that still makes contact
const PERF = 55; // ms either side that is a "perfect" barrel
const EARLY = 0.35; // a swing before the ball is 35% of the way to the plate is a practice wave: ignored, the pitch is not used up
const CALMAX = 120; // each batter's own timing allowance (TV + phone + reaction lag), learned from their swings, capped
const WINDUP = 1700; // pitcher's windup before the ball leaves the hand
/* pitch list for one turn: starts gentle, gets trickier. t = ms from the hand to the plate */
const PT = {
  straight: { t: 1150, name: 'Straight ball', curve: 0, drop: 0 },
  fast: { t: 860, name: 'Fastball', curve: 0, drop: 0 },
  change: { t: 1350, name: 'Changeup', curve: 0, drop: 0.25 },
  curve: { t: 1080, name: 'Curveball', curve: 0.9, drop: 0.35 },
  slider: { t: 960, name: 'Slider', curve: -0.7, drop: 0.1 },
  heater: { t: 760, name: 'Heater', curve: 0, drop: 0 },
};
function pitchList(n, r) {
  const easy = ['straight', 'straight', 'fast'],
    mid = ['fast', 'change', 'curve', 'slider', 'straight'],
    hard = ['heater', 'curve', 'slider', 'change', 'fast'];
  const out = [];
  for (let i = 0; i < n; i++) {
    const pool = i < 3 ? easy : i < 6 ? mid : hard;
    out.push(pool[Math.floor(r() * pool.length)]);
  }
  return out;
}
/* fence distance (ft) along a direction (deg, - = left field, + = right field). 330 down the lines, 405 to centre. */
const fence = d => Math.round(405 - 75 * Math.pow(Math.min(1, Math.abs(d) / 45), 1.4));
/* what happens to the ball. off = ms early (-) or late (+) after the display allowance; pow 0..1 = bat speed */
function contact(off, pow, how, r) {
  const a = Math.abs(off);
  if (a > WIN) return { kind: 'miss', off: Math.round(off) };
  const q = a / WIN,
    perfect = a <= PERF;
  // direction: early pulls to left field, late pushes to right; past 45 deg is foul
  const dir = Math.round((off / WIN) * 58 + (r() - 0.5) * 6);
  pow = num(pow, 0, 1, 0.6);
  if (how === 'tap') pow = Math.max(pow, 0.7); // a tap has no bat speed: treat it as a good, not great, swing
  let ang, dist;
  if (perfect) {
    ang = 24 + (r() - 0.5) * 10;
    dist = 385 + pow * 70 + r() * 25;
  } else if (q < 0.5) {
    ang = 18 + r() * 22;
    dist = 250 + (1 - q) * 160 * (0.75 + pow * 0.35) + r() * 30;
  } else if (q < 0.8) {
    const pop = r() < 0.45;
    ang = pop ? 52 + r() * 18 : 4 + r() * 8;
    dist = pop ? 120 + r() * 120 : 70 + r() * 120;
  } else {
    ang = r() < 0.5 ? -5 : 70 + r() * 15;
    dist = 20 + r() * 70;
  } // topped into the dirt or popped straight up
  dist = Math.round(dist);
  let kind;
  if (Math.abs(dir) > 45) kind = 'foul';
  else if (ang < 55 && dist >= fence(dir)) kind = 'hr';
  else if (ang < 10 && dist < 150) kind = 'ground';
  else if (ang >= 50) kind = 'pop';
  else kind = 'hit';
  return {
    kind,
    dir,
    ang: Math.round(ang),
    dist,
    perfect,
    off: Math.round(off),
    q: Math.round(q * 100) / 100,
    fence: fence(dir),
  };
}
function turn(st, ctx) {
  st.n = 0;
  st.cur = st.cur || 0;
  st.phase = 'turn';
  st.res = [];
  st.list = pitchList(st.pitches, ctx.rng || Math.random);
  st.dl = Date.now() + 3200;
  ctx.cancel(st.tm);
  st.tm = ctx.after(3200, () => windup(st, ctx));
}
function windup(st, ctx) {
  if (st.n >= st.pitches) return tally(st, ctx);
  const r = ctx.rng || Math.random,
    type = st.list[st.n],
    P = PT[type],
    now = Date.now();
  st.k++;
  const rel = now + WINDUP,
    t = Math.round(P.t * (0.96 + r() * 0.08));
  st.pitch = {
    k: st.k,
    n: st.n,
    type,
    name: P.name,
    rel,
    at: rel + t,
    t,
    curve: P.curve,
    drop: P.drop,
    x: Math.round((r() - 0.5) * 30) / 100,
  };
  st.swung = null;
  st.phase = 'pitch';
  st.dl = 0;
  ctx.cancel(st.tm);
  // a player whose phone is gone still gets their turn played out (auto swing, so the game never stalls)
  const s = st.P[st.cur];
  if (!ctx.isOn(s) || st.auto[s]) {
    const k = missBy(ctx, s, true),
      off = (r() - 0.5) * 230 * k;
    st.tm = ctx.after(rel + t + off - now + LAT, () =>
      swing(st, ctx, s, { at: st.pitch.at + off + LAT, pow: k < 1 ? 0.75 + r() * 0.2 : 0.5 + r() * 0.4, how: 'auto' }),
    );
    /* lv */ return;
  }
  st.tm = ctx.after(rel + t + WIN + LAT + 450 - now, () => {
    if (st.phase === 'pitch' && !st.swung) result(st, ctx, { kind: 'take', off: null });
  });
}
function swing(st, ctx, s, m) {
  if (st.phase !== 'pitch' || st.swung || s !== st.P[st.cur]) return;
  const p = st.pitch,
    at = num(m.at, p.rel - 5000, p.at + 5000, Date.now());
  if (at < p.rel + p.t * EARLY) return; // a wave before the ball is well on its way does not count (and does not use the pitch up)
  st.swung = { at, pow: num(m.pow, 0, 1, 0.6), how: m.how === 'tap' ? 'tap' : m.how === 'auto' ? 'auto' : 'swing' };
  // the batter's own learned allowance (starts from what their phone remembers from earlier games)
  st.cal = st.cal || {};
  st.ncal = st.ncal || {};
  if (st.cal[s] == null) st.cal[s] = num(m.cal, -CALMAX, CALMAX, 0);
  const raw = at - LAT - p.at,
    cal = st.swung.how === 'auto' ? 0 : st.cal[s],
    off = (raw - cal) * (st.swung.how !== 'auto' ? missBy(ctx, s, false) : 1);
  // learn: only from real attempts near the ball (not wild waves), slowly, and capped so it helps lag, not bad swings
  if (st.swung.how !== 'auto' && Math.abs(raw) <= 320) {
    st.ncal[s] = (st.ncal[s] || 0) + 1;
    const k = st.ncal[s] < 3 ? 0.35 : 0.2;
    st.cal[s] = Math.round(Math.max(-CALMAX, Math.min(CALMAX, cal + (raw - cal) * k)));
  }
  st.swung.off = off;
  st.swung.raw = raw;
  // a motion swing is sent the moment it starts; its power follows ~0.1 s later ('swpow'). Wait for it briefly, never long.
  // but never past the moment the ball reaches the bat on the TV (then the first guess of power is used)
  const hold = Math.min(140, p.at + Math.max(-WIN, Math.min(WIN, off)) - 25 - Date.now());
  if (m.early && st.swung.how === 'swing' && hold > 0) {
    ctx.cancel(st.tm);
    st.tm = ctx.after(hold, () => decide(st, ctx));
    return;
  }
  decide(st, ctx);
}
function decide(st, ctx) {
  if (st.phase !== 'pitch' || !st.swung || st.swung.done) return;
  st.swung.done = true;
  const s = st.P[st.cur],
    p = st.pitch,
    off = st.swung.off,
    raw = st.swung.raw;
  const c = contact(off, st.swung.pow, st.swung.how, ctx.rng || Math.random);
  c.how = st.swung.how;
  c.pow = Math.round(st.swung.pow * 100) / 100;
  c.raw = Math.round(raw);
  c.cal = st.cal[s];
  if (c.kind === 'miss') c.late = off > 0;
  // decide NOW (no waiting for the ball), so the TV can turn the ball around the moment the bat meets it.
  // show = server time the bat meets the ball on the TV picture; the TV keeps the ball coming until then.
  c.show = Math.round(p.at + Math.max(-WIN, Math.min(WIN, off)));
  result(st, ctx, c);
}
function result(st, ctx, c) {
  const s = st.P[st.cur];
  st.phase = 'result';
  c.k = st.pitch.k;
  c.n = st.n;
  c.type = st.pitch.type;
  st.last = c;
  st.res.push(c);
  if (c.kind === 'hr') {
    st.hr[s]++;
    st.dist[s] += c.dist;
    st.long[s] = Math.max(st.long[s] || 0, c.dist);
    st.streak[s] = (st.streak[s] || 0) + 1;
    st.bestStreak[s] = Math.max(st.bestStreak[s] || 0, st.streak[s]);
  } else st.streak[s] = 0;
  if (c.perfect) st.perf[s] = (st.perf[s] || 0) + 1;
  swingLog.throwDone('derby', s, { c });
  st.n++;
  st.dl = 0;
  ctx.cancel(st.tm);
  const ms = c.kind === 'hr' ? 5200 : c.kind === 'hit' || c.kind === 'pop' ? 3600 : c.kind === 'foul' ? 2800 : 2000;
  const ahead = st.pitch ? Math.max(0, (c.show || st.pitch.at) - Date.now()) : 0; // an early swing is decided early, but the show starts at the plate
  st.tm = ctx.after(ms + ahead, () => windup(st, ctx));
}
function tally(st, ctx) {
  st.phase = 'tally';
  st.pitch = null;
  st.dl = Date.now() + 4200;
  ctx.cancel(st.tm);
  st.tm = ctx.after(4200, () => next(st, ctx));
}
function next(st, ctx) {
  st.cur++;
  if (st.cur >= st.P.length) return end(st, ctx);
  turn(st, ctx);
}
function end(st, ctx) {
  st.phase = 'end';
  st.dl = 0;
  st.pitch = null;
  const P = st.P;
  // most home runs, then the most total home run distance; level on both is a tie
  const key = s => st.hr[s] * 1e6 + st.dist[s],
    top = Math.max(...P.map(key)),
    best = P.filter(s => key(s) === top);
  const w = best.length === 1 ? best[0] : 'tie',
    N = s => ctx.names[s] || s,
    hr = n => (n === 1 ? '1 home run' : n + ' home runs');
  const sum =
    P.length === 1
      ? `${N(P[0])} hit ${hr(st.hr[P[0]])}`
      : w === 'tie'
        ? `Tied at ${hr(st.hr[best[0]])}`
        : `${N(w)} wins with ${hr(st.hr[w])}` +
          (P.some(s => s !== w && st.hr[s] === st.hr[w]) ? ` (${st.dist[w]} ft total)` : '');
  const hl = [];
  const most = (o, t, f) => {
    const k = P.filter(s => o[s]).sort((a, b) => o[b] - o[a])[0];
    if (k) hl.push({ s: k, t, v: f ? f(o[k]) : String(o[k]) });
  };
  most(st.long, 'Longest home run', v => v + ' ft');
  most(st.bestStreak, 'Home runs in a row');
  most(st.perf, 'Perfect swings');
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvderby',
  title: 'Home Run Derby',
  icon: '⚾',
  cat: 'Sports',
  min: 1,
  max: 6,
  hideHost: true,
  blurb: 'Batting practice on the TV. Swing your phone like a bat when the pitch arrives. Most home runs wins.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 6),
      z = v => Object.fromEntries(P.map(s => [s, v]));
    return {
      P,
      phase: 'setup',
      pitches: 10,
      cur: 0,
      n: 0,
      k: 0,
      list: [],
      res: [],
      pitch: null,
      swung: null,
      last: null,
      hr: z(0),
      dist: z(0),
      long: {},
      perf: {},
      streak: {},
      bestStreak: {},
      auto: {},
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
    if (m.a === 'dbg') {
      swingLog.swing('derby', s, m);
      return;
    }
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'pitches') {
        st.pitches = [5, 10, 15].includes(+m.v) ? +m.v : 10;
        return;
      }
      if (m.a === 'go') turn(st, ctx);
      return;
    }
    if (s !== st.P[st.cur]) return;
    if (st.phase === 'turn' && m.a === 'ready') {
      if (st.dl - Date.now() <= 400) return;
      // a second tap must not start the wait again
      ctx.cancel(st.tm);
      st.tm = ctx.after(400, () => windup(st, ctx));
      st.dl = Date.now() + 400;
      return;
    }
    if (m.a === 'grip') {
      ctx.toTV({ t: 'skin', a: 'grip', on: !!m.on, sw: !!m.sw });
      return;
    }
    if (m.a === 'swing') swing(st, ctx, s, m);
    if (m.a === 'swpow' && st.phase === 'pitch' && st.swung && !st.swung.done && st.pitch && +m.k === st.pitch.k) {
      st.swung.pow = num(m.pow, 0, 1, st.swung.pow);
      ctx.cancel(st.tm);
      decide(st, ctx);
    }
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      pitches: st.pitches,
      cur: st.cur,
      n: st.n,
      k: st.k,
      pitch: st.pitch,
      res: st.res,
      last: st.last,
      scores: st.hr,
      hr: st.hr,
      dist: st.dist,
      long: st.long,
      dl: st.dl,
      lat: LAT,
      win: WIN,
      early: EARLY,
      windup: WINDUP,
    };
  },
  _t: { contact, fence, pitchList, PT, LAT, WIN, PERF, EARLY, CALMAX },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvderby"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvderby"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvderby"})||module.exports})();
