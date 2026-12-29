/* Made by tools/one-phone-rules.js from server/games/xmas.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Christmas on the TV: four action games. The TV runs the physics (it's the screen you watch); phones send taps and swipes.
// The TV reports scores back here, and says when the game is over.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
function simGame(def) {
  return Object.assign(
    {
      cat: 'Holiday',
      season: 'xmas',
      create(ctx, o) {
        const P = (ctx.players || ['p1', 'p2']).slice(0, def.max || 2);
        return { P, phase: 'ready', scores: Object.fromEntries(P.map(x => [x, 0])), stats: {}, opts: o, dl: null };
      } /* 2 to 6 players */,
      begin(st, ctx) {
        st.dl = Date.now() + 4500;
        const secs = def.secs ? Math.round(def.secs * ctx.pick3(0.7, 1, 1.4)) : 0;
        ctx.after(4500, () => {
          st.phase = 'play';
          st.t0 = Date.now();
          st.dl = secs ? Date.now() + secs * 1000 : null;
        });
      },
      input(st, s, m, ctx) {
        if (!s) {
          // from the TV
          if (m.a === 'score' && m.scores) {
            st.scores = Object.fromEntries((st.P || ['p1', 'p2']).map(x => [x, +m.scores[x] || 0]));
            if (m.stats) st.stats = m.stats;
          }
          if (m.a === 'end' && st.phase === 'play' && (st.P || []).length > 2) {
            st.phase = 'end';
            const P = st.P,
              sc = x => st.scores[x] || 0,
              top = Math.max(...P.map(sc)),
              lead = P.filter(x => sc(x) === top),
              rk = [...P].sort((a, b) => sc(b) - sc(a));
            ctx.finish(
              lead.length > 1 ? 'tie' : lead[0],
              def.sumN
                ? def.sumN(st, ctx, rk)
                : (lead.length > 1
                    ? `${andList(lead.map(x => ctx.names[x]))} tie on ${top}`
                    : `${ctx.names[lead[0]]} wins with ${top}`) +
                    ' · ' +
                    rk.map(x => `${ctx.names[x]} ${sc(x)}`).join(', '),
            );
            return;
          }
          if (m.a === 'end' && st.phase === 'play') {
            st.phase = 'end';
            const { p1, p2 } = st.scores;
            let w = p1 > p2 ? 'p1' : p2 > p1 ? 'p2' : 'tie';
            if (w === 'tie' && def.tie) w = def.tie(st) || 'tie';
            st.tieW = p1 === p2 && w !== 'tie' ? w : null;
            ctx.finish(w, def.sum ? def.sum(st, ctx) : `${p1} to ${p2}`); // tie
          }
          if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 140));
          return;
        }
        if (st.phase === 'play') ctx.toTV({ t: 'xin', s, a: m.a, x: m.x, y: m.y, v: m.v });
      },
      pub(st) {
        return {
          P: st.P || ['p1', 'p2'],
          gid: st.gid,
          over: st.over,
          phase: st.phase,
          dl: st.dl,
          t0: st.t0,
          scores: st.scores,
          stats: st.stats,
        };
      },
    },
    def,
  );
}
module.exports = [
  simGame({
    key: 'ornament',
    title: 'Ornament Toss',
    icon: '🎄',
    min: 2,
    max: 6,
    blurb:
      'Swipe up on your phone to toss ornaments onto the tree. Higher hooks score more, and the star is worth 100.',
  }),
  simGame({
    key: 'chimney',
    title: 'Chimney Drop',
    icon: '🎅',
    min: 2,
    max: 6,
    secs: 45,
    blurb: 'Tap to drop presents from your sleigh. Land them in the chimneys.',
  }),
  simGame(
    {
      key: 'snowman',
      title: 'Snowman Stack',
      icon: '⛄',
      min: 2,
      max: 6,
      secs: 60,
      blurb: 'Tap to drop snowballs. Build the tallest snowman without it toppling.',
      tie: st =>
        st.stats && st.stats.b && st.stats.b.p1 !== st.stats.b.p2
          ? st.stats.b.p1 > st.stats.b.p2
            ? 'p1'
            : 'p2'
          : null,
      sum: (st, ctx) =>
        st.tieW
          ? `Tied on points. ${ctx.names[st.tieW]} built the taller snowman (${st.stats.b[st.tieW]} tall)`
          : st.stats && st.stats.b
            ? st.stats.b.p1 === st.stats.b.p2
              ? `${ctx.names.p1} ${st.scores.p1} points, ${ctx.names.p2} ${st.scores.p2}`
              : `Tallest snowman: ${ctx.names.p1} ${st.stats.b.p1}, ${ctx.names.p2} ${st.stats.b.p2}`
            : `${st.scores.p1} to ${st.scores.p2}`,
    } /* tiesum */,
  ),
  simGame({
    key: 'sled',
    title: 'Sled Race',
    icon: '🛷',
    min: 2,
    max: 6,
    sumN: st => (st.stats && st.stats.sum) || 'Race over',
    secs: 0,
    blurb: '3 laps of Candy Cane Mountain. Drift for boosts, grab presents for items.',
    sum: st => (st.stats && st.stats.sum) || `${st.scores.p1} to ${st.scores.p2}`,
  }),
];

(window.TV3D_MODS=window.TV3D_MODS||{})["xmas"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["ornament"]=[].concat(module.exports).find(function(x){return x&&x.key==="ornament"})||module.exports})();
