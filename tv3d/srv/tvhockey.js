/* Made by tools/one-phone-rules.js from server/games/tvhockey.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Air Hockey on the TV, 2-5 players. The TV runs the table (puck physics, mallets, goals) and
// reports lives and the result here; phones are the mallets (drag your finger on your phone's pad, the same way the
// phone Air Hockey works). 2 players: the classic long table, first to 7. 3-5 players: a table with one side per
// player and a goal in each side; every goal let in costs a life, a player with no lives left is out and their side
// becomes a wall, and the last one standing wins. Seats that drop off the TV are played by the computer.
'use strict';
const clampI = (v, lo, hi, d) => {
  v = Math.round(+v);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const LIVES = [3, 5, 7];
module.exports = {
  key: 'tvhockey',
  title: 'Air Hockey',
  icon: '🏒',
  cat: 'Sports',
  min: 2,
  max: 5,
  hideHost: true,
  blurb: 'Your phone is the mallet. Guard your goal on the big table. 2 to 5 players, last one standing wins.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      sv = (ctx.saved.seen && ctx.saved.seen.tvhockey) || {};
    const lives = LIVES.includes(+sv.lives) ? +sv.lives : P.length === 2 ? 7 : 5;
    return {
      P,
      phase: 'setup',
      lives,
      left: Object.fromEntries(P.map(s => [s, lives])),
      goals: {},
      out: [],
      scores: Object.fromEntries(P.map(s => [s, 0])),
      round: 0,
      opts: o,
    };
  },
  input(st, s, m, ctx) {
    if (!s) {
      // the TV reports
      if (m.a === 'say' && m.text) {
        ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
        return;
      }
      if (st.phase !== 'play') return;
      if (m.a === 'goal' && st.P.includes(m.on) && st.left[m.on] > 0) {
        st.left[m.on]--;
        const by = st.P.includes(m.by) && m.by !== m.on ? m.by : st.P.length === 2 ? st.P.find(x => x !== m.on) : null;
        /* an own goal still counts for the other side */ if (by) {
          st.goals[by] = (st.goals[by] || 0) + 1;
          st.scores[by] = st.goals[by];
        }
        st.last = { on: m.on, by, n: (st.last ? st.last.n : 0) + 1, t0: Date.now() };
        if (!st.left[m.on]) st.out.push(m.on);
        const alive = st.P.filter(x => st.left[x] > 0);
        if (alive.length <= 1) end(st, ctx, alive[0]);
        return;
      }
      if (m.a === 'stats' && m.v && typeof m.v === 'object') {
        st.stats = {
          fast: clampI(m.v.fast, 0, 999, 0),
          fastBy: st.P.includes(m.v.fastBy) ? m.v.fastBy : null,
          saves: Object.fromEntries(st.P.map(x => [x, clampI((m.v.saves || {})[x], 0, 999, 0)])),
        };
        return;
      }
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'lives' && LIVES.includes(+m.v)) {
        st.lives = +m.v;
        st.P.forEach(x => (st.left[x] = st.lives));
        ctx.saved.seen.tvhockey = { lives: st.lives };
        ctx.persist();
      }
      if (m.a === 'go') {
        st.phase = 'play';
        st.round++;
        st.t0 = Date.now();
      }
      return;
    }
  },
  // mallet moves are high rate: relayed straight to the TV without a state push. u across your goal (-1..1), v out from it (0..1)
  live(st, s, m, ctx) {
    if (m.a === 'm' && st.phase === 'play' && st.P.includes(s))
      ctx.toTV({ t: 'hyin', s, u: Math.max(-1, Math.min(1, +m.u || 0)), v: Math.max(0, Math.min(1, +m.v || 0)) });
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      lives: st.lives,
      left: st.left,
      goals: st.goals,
      out: st.out,
      last: st.last || null,
      scores: st.scores,
      t0: st.t0 || 0,
    };
  },
};
function end(st, ctx, w) {
  st.phase = 'end';
  const nm = s => (ctx.names || {})[s] || s,
    P = st.P,
    hl = [];
  // 3+ players: the podium (and game-night places) follow who lasted longest, so the final score is how many players you outlasted
  if (P.length > 2) {
    const rank = [...st.out, ...P.filter(x => !st.out.includes(x) && x !== w), w];
    st.scores = Object.fromEntries(P.map(x => [x, Math.max(0, rank.indexOf(x))]));
  }
  const top = P.length > 2 && P.filter(x => st.goals[x]).sort((a, b) => st.goals[b] - st.goals[a])[0];
  if (top) hl.push({ s: top, t: 'Top scorer', v: st.goals[top] + (st.goals[top] === 1 ? ' goal' : ' goals') });
  const sv = (st.stats && st.stats.saves) || {},
    keeper = P.filter(x => sv[x]).sort((a, b) => sv[b] - sv[a])[0];
  if (keeper) hl.push({ s: keeper, t: 'Best goalie', v: sv[keeper] + (sv[keeper] === 1 ? ' save' : ' saves') });
  if (hl.length < 2 && st.stats && st.stats.fastBy)
    hl.push({ s: st.stats.fastBy, t: 'Hardest shot', v: st.stats.fast + ' mph' });
  const sum =
    P.length === 2 ? `${nm(w)} wins ${st.lives} to ${st.lives - st.left[w]}` : `${nm(w)} is the last one standing`;
  ctx.finish(w, sum, hl.slice(0, 2));
}
module.exports._t = { end, LIVES };

(window.TV3D_MODS=window.TV3D_MODS||{})["tvhockey"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvhockey"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvhockey"})||module.exports})();
