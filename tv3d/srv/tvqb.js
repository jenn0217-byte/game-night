/* Made by tools/one-phone-rules.js from server/games/tvqb.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// QB Toss on the TV, 2-5 players. A passing challenge in the phone QB Toss's Retro Bowl look: one big
// field on the TV, players take turns at quarterback. Touch your phone to hike, drag to move the target on the TV, let go
// to throw. A catch scores the yards gained (receivers run after the catch until tackled), a touchdown scores 50.
// Everyone gets 3, 5 or 8 throws (p1 picks, remembered); the defense gets tighter each round. A tie at the top goes to
// sudden death (one throw each, up to 3 times), then stays a tie. The TV plays the snap and reports the result here.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const THROWS = [3, 5, 8],
  AIM_MS = 20000,
  OFF_MS = 1500,
  PLAY_MS = 16000,
  AFTER_MS = 3000,
  SD_MAX = 3;
module.exports = {
  key: 'tvqb',
  title: 'QB Toss',
  icon: '🏈',
  cat: 'Sports',
  min: 2,
  max: 5,
  hideHost: true,
  blurb:
    'Take turns at quarterback on the TV. Tap to start, drag to aim, let go to throw. Hit receivers in stride for big yards.',
  THROWS,
  AIM_MS,
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      z = v => Object.fromEntries(P.map(s => [s, v]));
    const sv = (ctx.saved && ctx.saved.seen && ctx.saved.seen.tvqb) || {};
    return {
      P,
      phase: 'setup',
      n: THROWS.includes(sv.n) ? sv.n : 5,
      round: 0,
      sd: 0,
      kickers: [],
      ki: 0,
      kicker: null,
      kid: 0,
      t0: 0,
      shot: null,
      auto: false,
      last: null,
      dl: 0,
      scores: z(0),
      hist: z(null),
      tds: z(0),
      long: z(0),
      picks: z(0),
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
        st.tm = ctx.after(AIM_MS, () => hike(st, ctx, true));
        return;
      }
      hike(st, ctx, true);
    });
  },
  input(st, s, m, ctx) {
    if (!s) {
      // the TV reports how the play went
      if (m.a === 'res' && st.phase === 'play' && +m.kid === st.kid)
        result(st, ctx, +m.pts || 0, String(m.txt || '').slice(0, 20), +m.yds || 0);
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup' && s === st.P[0]) {
      if (m.a === 'n' && THROWS.includes(+m.n)) {
        st.n = +m.n;
        if (ctx.saved && ctx.saved.seen) {
          ctx.saved.seen.tvqb = { n: st.n };
          ctx.persist && ctx.persist();
        }
      }
      if (m.a === 'go') begin(st, ctx);
      return;
    }
    if (s !== st.kicker) return;
    if (m.a === 'hike' && st.phase === 'aim') hike(st, ctx, false);
    if (m.a === 'throw' && st.phase === 'play' && !st.shot && +m.kid === st.kid) {
      const x = +m.x,
        y = +m.y;
      if (Number.isFinite(x) && Number.isFinite(y))
        st.shot = { kid: st.kid, x: Math.max(-10, Math.min(60, x)), y: Math.max(-5, Math.min(58.3, y)) };
    }
  },
  // the target moving on the TV while the quarterback drags
  live(st, s, m, ctx) {
    if (m.a === 'a' && st.phase === 'play' && s === st.kicker && !st.shot)
      ctx.toTV({ t: 'qbin', kid: st.kid, x: +(+m.x || 0).toFixed(2), y: +(+m.y || 0).toFixed(2) });
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      n: st.n,
      throws: THROWS,
      round: st.round,
      sd: st.sd,
      kickers: st.kickers,
      kicker: st.kicker,
      kid: st.kid,
      level: level(st),
      t0: st.t0,
      shot: st.shot,
      auto: st.auto,
      lv: st.lv,
      last: st.last,
      dl: st.dl,
      aimMs: AIM_MS,
      scores: st.scores,
      hist: st.hist,
    };
  },
};
// how tight the coverage is, 0-9: grows with the rounds, top in sudden death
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
          ctx.lavi('wow', st.sd === 1 ? 'Sudden death! Tied at the top, one more throw each.' : 'Still tied. Again!');
      } else return end(st, ctx);
    }
  }
  st.kicker = st.kickers[st.ki];
  st.kid++;
  st.phase = 'aim';
  st.shot = null;
  st.auto = false;
  st.t0 = 0;
  const on = ctx.isOn ? ctx.isOn(st.kicker) !== false : true;
  st.dl = Date.now() + (on ? AIM_MS : OFF_MS);
  ctx.cancel(st.tm);
  st.tm = ctx.after(on ? AIM_MS : OFF_MS, () => {
    if (st.phase === 'aim') hike(st, ctx, true);
  });
}
// the snap: the TV runs the play; auto = nobody is there, so the TV throws for them
function hike(st, ctx, auto) {
  st.phase = 'play';
  st.t0 = Date.now();
  st.auto = !!auto;
  st.lv = auto && ctx.isBot && ctx.isBot(st.kicker) ? ctx.level : 'normal';
  st.dl = 0;
  ctx.cancel(st.tm);
  st.tm = ctx.after(PLAY_MS, () => result(st, ctx, 0, 'INCOMPLETE', 0)); // the TV never answered
}
function result(st, ctx, pts, txt, yds) {
  if (st.phase !== 'play') return;
  ctx.cancel(st.tm);
  pts = Math.max(0, Math.min(50, Math.round(pts)));
  const s = st.kicker;
  st.scores[s] += pts;
  st.hist[s].push(pts);
  if (pts === 50) st.tds[s]++;
  if (/PICK/.test(txt)) st.picks[s]++;
  if (pts && pts < 50) st.long[s] = Math.max(st.long[s], Math.round(yds));
  st.last = { kid: st.kid, s, pts, txt, yds: Math.round(yds), auto: st.auto };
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
  const catches = Object.fromEntries(P.map(s => [s, (st.hist[s] || []).filter(x => x > 0).length]));
  most(st.tds, 'Touchdowns', v => v + (v === 1 ? ' TD' : ' TDs'));
  most(st.long, 'Longest catch', v => v + ' yards');
  most(catches, 'Most catches', v => v + (v === 1 ? ' catch' : ' catches'));
  if (lead.length > 1) ctx.finish('tie', `${andList(lead.map(nm))} tie with ${top} points`, hl.slice(0, 2));
  else ctx.finish(lead[0], `${nm(lead[0])} wins with ${top} points${st.sd ? ' in sudden death' : ''}`, hl.slice(0, 2));
}
module.exports._t = { begin, next, hike, result, end, level };

(window.TV3D_MODS=window.TV3D_MODS||{})["tvqb"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvqb"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvqb"})||module.exports})();
