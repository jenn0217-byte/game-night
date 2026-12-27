/* Made by tools/one-phone-rules.js from server/games/retrobowl.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Retro Bowl: pixel football. The TV runs the game (same engine as the phone app's QB Toss); phones are controllers.
// vs: one of you has the ball, the other plays defense, swap every drive. coop: both of you vs a computer team.
'use strict';
const note = require('../problems');
const CPU = [
  ['New England', 9],
  ['Miami', 6],
  ['New York J', 2],
  ['Buffalo', 1],
  ['Pittsburgh', 5],
  ['Baltimore', 3],
  ['Cleveland', 4],
  ['Green Bay', 2],
  ['Chicago', 9],
  ['Dallas', 1],
  ['Kansas City', 0],
  ['Las Vegas', 5],
  ['Denver', 4],
  ['Seattle', 6],
  ['Los Angeles', 8],
];
const NPAL = 10;
module.exports = {
  key: 'retrobowl',
  title: 'Retro Bowl',
  icon: '🏈',
  cat: 'Together',
  blurb:
    'Pixel football on the TV. One of you throws, the other defends, swap every drive. Or team up vs the computer.',
  create(ctx, o) {
    const sv = ctx.saved.seen.rb || {};
    const rec = {
      h2h: (ctx.saved.record || {}).retrobowl || {},
      best: ctx.saved.seen.rbBest || {},
      coopW: (ctx.saved.seen.rbRec || {}).coopW || 0,
    };
    return {
      rec,
      wx: sv.wx || 'random',
      lvl: ctx.saved.seen.rbLvl || 2,
      phase: 'setup',
      mode: sv.mode || 'vs',
      pal: sv.pal || { p1: 0, p2: 1 },
      team: sv.team || 0,
      qb: sv.qb || 'p1',
      opp: null,
      scores: { p1: 0, p2: 0 },
      live: null,
      line: '',
      opts: o,
    };
  },
  input(st, s, m, ctx) {
    if (!s) {
      // the TV reports
      if (m.a === 'st') {
        st.live = m.v || null;
        return;
      }
      if (m.a === 'score') {
        if (st.mode === 'vs' && m.sc) st.scores = { p1: m.sc.p1 | 0, p2: m.sc.p2 | 0 };
        st.line = String(m.line || '').slice(0, 80);
        return;
      }
      if (m.a === 'say' && m.text) {
        ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 140));
        return;
      }
      if (m.a === 'end' && st.phase === 'play') {
        st.phase = 'end';
        const r = (ctx.saved.seen.rbRec = ctx.saved.seen.rbRec || { coopW: 0, coopL: 0 });
        const B = (ctx.saved.seen.rbBest = ctx.saved.seen.rbBest || {}),
          S2 = m.stats || {},
          broke = [];
        ['p1', 'p2'].forEach(se => {
          const x = S2[se] || {};
          [
            ['lp', x.lp],
            ['lr', x.lr],
            ['pick', x.pick],
            ['td', x.td],
          ].forEach(([k, v]) => {
            v = v | 0;
            if (v > 0 && v > ((B[k] || {}).v || 0)) {
              B[k] = { v, s: se, at: Date.now() };
              broke.push(k);
            }
          });
        });
        if (st.mode === 'coop' && m.win) ctx.saved.seen.rbLvl = Math.min(5, (ctx.saved.seen.rbLvl || 2) + 1);
        if (broke.length)
          setTimeout(() => {
            try {
              ctx.lavi(
                'cheer',
                'New record! ' +
                  broke
                    .map(k => ({ lp: 'Longest pass', lr: 'Longest run', pick: 'Most picks', td: 'Most touchdowns' })[k])
                    .join(', ') +
                  '.',
              );
            } catch (error) {
              note(error);
            }
          }, 4500);
        ctx.persist();
        const hl = (Array.isArray(m.hl) ? m.hl : []).slice(0, 4).map(h => ({
          s: h.s === 'p1' || h.s === 'p2' ? h.s : null,
          t: String(h.t || '').slice(0, 40),
          v: String(h.v == null ? '' : h.v).slice(0, 20),
        }));
        if (st.mode === 'coop') {
          if (m.win) r.coopW++;
          else r.coopL++;
          ctx.persist();
          ctx.finish(m.win ? 'coop-win' : 'coop-lose', String(m.summary || '').slice(0, 120), hl);
        } else
          ctx.finish(
            m.winner === 'p1' || m.winner === 'p2' ? m.winner : 'tie',
            String(m.summary || '').slice(0, 120),
            hl,
          );
      }
      return;
    }
    if (st.phase === 'setup') {
      if (m.a === 'mode' && (m.v === 'vs' || m.v === 'coop')) st.mode = m.v;
      if (m.a === 'pal') {
        const v = m.v | 0;
        if (v >= 0 && v < NPAL) {
          if (st.mode === 'coop') st.team = v;
          else {
            const o = s === 'p1' ? 'p2' : 'p1';
            if (st.pal[o] !== v) st.pal[s] = v;
          }
        }
      }
      if (m.a === 'qb' && (m.v === 'p1' || m.v === 'p2')) st.qb = m.v;
      if (m.a === 'wx' && ['random', 'clear', 'rain', 'snow', 'night'].includes(m.v)) st.wx = m.v;
      ctx.saved.seen.rb = { mode: st.mode, pal: st.pal, team: st.team, qb: st.qb, wx: st.wx };
      ctx.persist();
      if (m.a === 'go') {
        const pool = CPU.filter(t => t[1] !== st.team),
          t = pool[Math.floor(Math.random() * pool.length)];
        st.opp = { name: t[0], pal: t[1], lvl: st.lvl };
        st.cpu = ctx.isBot && ctx.isBot('p2') ? ctx.level : null;
        if (st.wx === 'random') {
          const r = Math.random();
          st.wx = r < 0.5 ? 'clear' : r < 0.67 ? 'rain' : r < 0.84 ? 'snow' : 'night';
        }
        if (st.mode === 'coop') ctx.lavi('happy', `Team up, level ${st.lvl} of 5. ${t[0]} awaits.`);
        st.seed = Math.floor(Math.random() * 1e9) + 1;
        st.phase = 'ready';
        st.dl = Date.now() + 3500;
        ctx.after(3500, () => {
          st.phase = 'play';
          st.t0 = Date.now();
        });
      }
      return;
    }
    if (st.phase === 'play' && /^(pad|stick|jump|switch|run|tap|dlg|play|guess|pause)$/.test(m.a))
      ctx.toTV({ t: 'rbin', s, a: m.a, k: m.k, x: m.x, y: m.y, v: m.v });
  },
  pub(st) {
    return {
      cpu: st.cpu,
      rec: st.rec,
      wx: st.wx,
      lvl: st.lvl,
      phase: st.phase,
      mode: st.mode,
      pal: st.pal,
      team: st.team,
      qb: st.qb,
      opp: st.opp,
      seed: st.seed,
      live: st.live,
      scores: st.mode === 'vs' ? st.scores : undefined,
      line: st.line,
      gid: st.gid,
      over: st.over,
      dl: st.dl,
      t0: st.t0,
    };
  },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["retrobowl"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["retrobowl"]=[].concat(module.exports).find(function(x){return x&&x.key==="retrobowl"})||module.exports})();
