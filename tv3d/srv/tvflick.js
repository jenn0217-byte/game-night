/* Made by tools/one-phone-rules.js from server/games/tvflick.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Flick Kick on the TV, 2-5 players. A penalty shootout: the goal and the Blender keeper are big on
// the TV, players take turns, swiping up on their phone to shoot (same swipe as the phone Flick Kick). Goal 10, top
// corner 30, through the gold target 50. Everyone gets 3, 5 or 10 kicks (p1 picks, remembered); the keeper gets quicker
// as the rounds go. A tie at the top goes to sudden death (one kick each, up to 3 times), then it stays a tie.
// The TV plays the shot and reports what happened here; if it never does, the kick counts as a miss.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const KICKS = [3, 5, 10],
  AIM_MS = 20000,
  OFF_MS = 1500,
  AFTER_MS = 2600,
  SHOT_MS = 9000,
  SD_MAX = 3,
  PTS = [0, 10, 30, 50];
module.exports = {
  key: 'tvflick',
  title: 'Flick Kick',
  icon: '⚽',
  cat: 'Sports',
  min: 2,
  max: 5,
  hideHost: true,
  blurb: 'A penalty shootout on the TV. Swipe up on your phone to bend it past the keeper. Top corners score big.',
  KICKS,
  AIM_MS,
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      z = v => Object.fromEntries(P.map(s => [s, v]));
    const sv = (ctx.saved && ctx.saved.seen && ctx.saved.seen.tvflick) || {};
    return {
      P,
      phase: 'setup',
      n: KICKS.includes(sv.n) ? sv.n : 5,
      round: 0,
      sd: 0,
      kickers: [],
      ki: 0,
      kicker: null,
      kid: 0,
      shot: null,
      last: null,
      dl: 0,
      scores: z(0),
      hist: z(null),
      bins: z(0),
      bulls: z(0),
      saves: 0,
      opts: o,
    };
  },
  gone(st, s, ctx) {
    const p = st.phase,
      n = st.kid;
    if (!(p === 'aim' && st.kicker === s)) return;
    if (!(st.dl - Date.now() > 8000)) return;
    st.dl = Date.now() + 8000;
    ctx.cancel(st.tm);
    st.tm = ctx.after(8000, () => {
      if (st.phase !== p || st.kid !== n) return;
      if (ctx.isOn(s)) {
        st.dl = Date.now() + AIM_MS;
        st.tm = ctx.after(AIM_MS, () => kick(st, ctx, autoSwipe(ctx, st.kicker), true));
        return;
      }
      kick(st, ctx, autoSwipe(ctx, st.kicker), true);
    });
  },
  input(st, s, m, ctx) {
    if (!s) {
      // the TV reports how the shot went
      if (m.a === 'res' && st.phase === 'shot' && +m.kid === st.kid)
        result(st, ctx, +m.pts || 0, String(m.txt || '').slice(0, 20));
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup' && s === st.P[0]) {
      if (m.a === 'n' && KICKS.includes(+m.n)) {
        st.n = +m.n;
        if (ctx.saved && ctx.saved.seen) {
          ctx.saved.seen.tvflick = { n: st.n };
          ctx.persist && ctx.persist();
        }
      }
      if (m.a === 'go') begin(st, ctx);
      return;
    }
    if (m.a === 'kick' && st.phase === 'aim' && s === st.kicker) kick(st, ctx, clean(m.w), false);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      n: st.n,
      kicks: KICKS,
      round: st.round,
      sd: st.sd,
      kickers: st.kickers,
      kicker: st.kicker,
      kid: st.kid,
      level: level(st),
      shot: st.shot,
      last: st.last,
      dl: st.dl,
      aimMs: AIM_MS,
      scores: st.scores,
      hist: st.hist,
    };
  },
};
// a swipe from the phone: up to 40 points {x,y,t}, x/y in the phone game's units (100 = pad width), t in ms
function clean(w) {
  if (!Array.isArray(w)) return null;
  const out = w
    .slice(0, 40)
    .map(q => ({ x: +q.x, y: +q.y, t: +q.t }))
    .filter(q => [q.x, q.y, q.t].every(Number.isFinite))
    .map(q => ({
      x: Math.max(-200, Math.min(300, q.x)),
      y: Math.max(-300, Math.min(400, q.y)),
      t: Math.max(0, Math.min(5000, q.t)),
    }));
  return out.length >= 2 ? out : null;
}
// the keeper's speed level (the phone game's kick 0-9): grows with the rounds, top speed in sudden death
function level(st) {
  return st.sd ? 9 : Math.min(9, Math.round(((st.round - 1) * 9) / Math.max(1, st.n - 1)));
}
function begin(st, ctx) {
  st.round = 1;
  st.sd = 0;
  st.P.forEach(s => {
    st.hist[s] = [];
  });
  st.kickers = st.P.slice();
  st.ki = 0;
  next(st, ctx);
}
function next(st, ctx) {
  if (st.ki >= st.kickers.length) {
    // everyone in this round has kicked
    const done = st.sd ? true : st.round >= st.n;
    if (!done) {
      st.round++;
      st.ki = 0;
      st.kickers = st.P.slice();
    } else {
      const top = Math.max(...st.P.map(s => st.scores[s])),
        lead = st.P.filter(s => st.scores[s] === top);
      if (lead.length > 1 && st.sd < SD_MAX) {
        st.sd++;
        st.kickers = lead;
        st.ki = 0;
        ctx.lavi &&
          ctx.lavi('wow', st.sd === 1 ? 'Sudden death! Tied at the top, one more kick each.' : 'Still tied. Again!');
      } else return end(st, ctx);
    }
  }
  st.kicker = st.kickers[st.ki];
  st.kid++;
  st.phase = 'aim';
  st.shot = null;
  const on = ctx.isOn ? ctx.isOn(st.kicker) !== false : true;
  st.dl = Date.now() + (on ? AIM_MS : OFF_MS);
  ctx.cancel(st.tm);
  st.tm = ctx.after(on ? AIM_MS : OFF_MS, () => {
    if (st.phase === 'aim') kick(st, ctx, autoSwipe(ctx, st.kicker), true);
  });
}
// a made-up swipe for a player who didn't kick in time (or left the TV): a fair straight-ish shot
function autoSwipe(ctx, s) {
  const r = ctx.rng || Math.random,
    lv = ctx.isBot && s && ctx.isBot(s) ? ctx.level : 'normal',
    side = r() < 0.5 ? -1 : 1;
  // easy: soft kicks near the keeper, and some over the bar; hard: into the corners, now and then just over the keeper
  const dx = lv === 'easy' ? side * r() * 10 : lv === 'hard' ? side * (18 + r() * 12) : (r() - 0.5) * 30;
  const len = lv === 'easy' ? (r() < 0.4 ? 68 : 28 + r() * 10) : lv === 'hard' ? 44 + r() * 17 : 30 + r() * 25;
  const curve = (r() - 0.5) * 8,
    n = 8,
    w = [];
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    w.push({ x: 50 + dx * k + Math.sin(k * Math.PI) * curve, y: 150 - len * k, t: Math.round(k * (120 + r() * 120)) });
  }
  return w;
}
function kick(st, ctx, w, auto) {
  if (!w) return;
  st.phase = 'shot';
  st.shot = { kid: st.kid, s: st.kicker, w, auto: !!auto };
  st.dl = 0;
  ctx.cancel(st.tm);
  st.tm = ctx.after(SHOT_MS, () => result(st, ctx, 0, 'MISS')); // the TV never answered
}
function result(st, ctx, pts, txt) {
  if (st.phase !== 'shot') return;
  ctx.cancel(st.tm);
  pts = PTS.includes(pts) ? pts : 0;
  const s = st.kicker;
  st.scores[s] += pts;
  st.hist[s].push(pts);
  if (pts === 30) st.bins[s]++;
  if (pts === 50) st.bulls[s]++;
  if (/SAVED/.test(txt)) st.saves++;
  st.last = { kid: st.kid, s, pts, txt, auto: st.shot && st.shot.auto };
  st.phase = 'after';
  st.tm = ctx.after(AFTER_MS, () => {
    st.ki++;
    next(st, ctx);
  });
}
function end(st, ctx) {
  st.phase = 'end';
  st.kicker = null;
  st.shot = null;
  const P = st.P,
    nm = s => (ctx.names || {})[s] || s,
    top = Math.max(...P.map(s => st.scores[s])),
    lead = P.filter(s => st.scores[s] === top);
  const hl = [];
  const most = (o, t, f) => {
    const s = P.filter(x => o[x]).sort((a, b) => o[b] - o[a])[0];
    if (s) hl.push({ s, t, v: f(o[s]) });
  };
  const goals = Object.fromEntries(P.map(s => [s, (st.hist[s] || []).filter(x => x > 0).length]));
  most(st.bins, 'Top bins', v => v + (v === 1 ? ' corner' : ' corners'));
  most(st.bulls, 'Bullseye', v => v + (v === 1 ? ' target' : ' targets'));
  most(goals, 'Most goals', v => v + (v === 1 ? ' goal' : ' goals'));
  if (lead.length > 1) ctx.finish('tie', `${andList(lead.map(nm))} tie with ${top} points`, hl.slice(0, 2));
  else ctx.finish(lead[0], `${nm(lead[0])} wins with ${top} points${st.sd ? ' in sudden death' : ''}`, hl.slice(0, 2));
}
module.exports._t = { begin, next, kick, result, end, clean, autoSwipe, level };

(window.TV3D_MODS=window.TV3D_MODS||{})["tvflick"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvflick"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvflick"})||module.exports})();
