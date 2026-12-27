/* Made by tools/one-phone-rules.js from server/games/retrosoccer.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Retro Soccer: pixel football (soccer). The TV runs the match (same engine as the phone app's Retro Soccer); phones are controllers.
// vs: two teams, whoever has the chance attacks, the other defends. coop: everyone vs a computer team.
// 2-5 players. With 3+ the players split into two teams (p1 can move people between them) and each
// chance goes to the next teammate in turn; in team-up everyone takes turns attacking and defending. 2 players play as before.
'use strict';
const note = require('../problems');
const CPU = [
  ['Harbor Town', 1],
  ['Pine Hill', 4],
  ['Red Rock', 6],
  ['Kingsport', 3],
  ['Westfield', 8],
  ['Northgate', 2],
  ['Riverside', 5],
  ['Ashford', 9],
  ['Lakeview', 7],
];
const NKIT = 10;
// the people on each side (vs) or everyone (coop: side 0)
const members = (st, t) => (st.mode === 'coop' ? (t === 0 ? st.P.slice() : []) : st.P.filter(s => st.side[s] === t));
module.exports = {
  key: 'retrosoccer',
  title: 'Retro Soccer',
  icon: '⚽',
  cat: 'Together',
  min: 2,
  max: 5,
  blurb: 'Pixel soccer on the TV. Pass, shoot, slide tackle. Two teams, or everyone vs the computer.',
  members,
  create(ctx, o) {
    const sv = ctx.saved.seen.rs || {},
      P = (ctx.players || ['p1', 'p2']).slice(0, 5);
    const rec = {
      h2h: (ctx.saved.record || {}).retrosoccer || {},
      best: ctx.saved.seen.rsBest || {},
      coopW: (ctx.saved.seen.rsRec || {}).coopW || 0,
    };
    // sides: the last teams if the same people are playing, otherwise alternate (p1 home, p2 away, p3 home...)
    const same =
      sv.side && P.every(s => sv.side[s] === 0 || sv.side[s] === 1) && Object.keys(sv.side).length === P.length;
    const side = same
      ? Object.fromEntries(P.map(s => [s, sv.side[s]]))
      : Object.fromEntries(P.map((s, i) => [s, i % 2]));
    if (!P.some(s => side[s] === 0) || !P.some(s => side[s] === 1))
      P.forEach((s, i) => {
        side[s] = i % 2;
      });
    return {
      P,
      side,
      rec,
      wx: sv.wx || 'random',
      lvl: ctx.saved.seen.rsLvl || 2,
      phase: 'setup',
      mode: sv.mode || 'vs',
      kit: sv.kit || { p1: 1, p2: 9 },
      team: sv.team || 0,
      att: P.includes(sv.att) ? sv.att : 'p1',
      opp: null,
      scores: Object.fromEntries(P.map(s => [s, 0])),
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
        const sc = Array.isArray(m.sc) ? m.sc : m.sc ? [m.sc.p1, m.sc.p2] : null;
        if (st.mode === 'vs' && sc)
          st.P.forEach(x => {
            st.scores[x] = sc[st.side[x]] | 0;
          });
        st.line = String(m.line || '').slice(0, 80);
        return;
      }
      if (m.a === 'say' && m.text) {
        ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 140));
        return;
      }
      if (m.a === 'end' && st.phase === 'play') {
        st.phase = 'end';
        const r = (ctx.saved.seen.rsRec = ctx.saved.seen.rsRec || { coopW: 0, coopL: 0 });
        const B = (ctx.saved.seen.rsBest = ctx.saved.seen.rsBest || {}),
          S2 = m.stats || {},
          broke = [];
        st.P.forEach(se => {
          const x = S2[se] || {};
          [
            ['far', x.far],
            ['gl', x.gl],
            ['tk', x.tk],
          ].forEach(([k, v]) => {
            v = v | 0;
            if (v > 0 && v > ((B[k] || {}).v || 0)) {
              B[k] = { v, s: se, at: Date.now() };
              broke.push(k);
            }
          });
        });
        if (st.mode === 'coop' && m.win) ctx.saved.seen.rsLvl = Math.min(5, (ctx.saved.seen.rsLvl || 2) + 1);
        if (broke.length)
          setTimeout(() => {
            try {
              ctx.lavi(
                'cheer',
                'New record! ' +
                  [...new Set(broke)]
                    .map(k => ({ far: 'Longest goal', gl: 'Most goals in a match', tk: 'Most tackles' })[k])
                    .join(', ') +
                  '.',
              );
            } catch (error) {
              note(error);
            }
          }, 4500);
        ctx.persist();
        const hl = (Array.isArray(m.hl) ? m.hl : []).slice(0, 4).map(h => ({
          s: st.P.includes(h.s) ? h.s : null,
          t: String(h.t || '').slice(0, 40),
          v: String(h.v == null ? '' : h.v).slice(0, 20),
        }));
        if (st.mode === 'coop') {
          if (m.win) r.coopW++;
          else r.coopL++;
          ctx.persist();
          ctx.finish(m.win ? 'coop-win' : 'coop-lose', String(m.summary || '').slice(0, 120), hl);
        } else {
          // the winning team: the TV sends the side (0/1, -1 a draw); an older TV sends the seat ('p1'/'p2'/'tie')
          const wt =
            m.wt === 0 || m.wt === 1 || m.wt === -1 ? m.wt : m.winner === 'p1' ? 0 : m.winner === 'p2' ? 1 : -1;
          if (Array.isArray(m.sc))
            st.P.forEach(x => {
              st.scores[x] = m.sc[st.side[x]] | 0;
            });
          ctx.finish(wt < 0 ? 'tie' : members(st, wt)[0], String(m.summary || '').slice(0, 120), hl);
        }
      }
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup') {
      if (m.a === 'mode' && (m.v === 'vs' || m.v === 'coop')) st.mode = m.v;
      if (m.a === 'kit') {
        const v = m.v | 0;
        if (v >= 0 && v < NKIT) {
          if (st.mode === 'coop') st.team = v;
          else {
            const k = st.side[s] === 0 ? 'p1' : 'p2',
              o = k === 'p1' ? 'p2' : 'p1';
            if (st.kit[o] !== v) st.kit[k] = v;
          }
        }
      }
      if (m.a === 'att' && st.P.includes(m.v)) st.att = m.v;
      if (m.a === 'side' && s === st.P[0] && st.P.length > 2 && st.P.includes(m.v)) {
        // p1 moves someone to the other team; each team keeps at least one
        const from = st.side[m.v];
        if (st.P.filter(x => st.side[x] === from).length > 1) st.side[m.v] = 1 - from;
      }
      if (m.a === 'wx' && ['random', 'clear', 'rain', 'snow', 'night'].includes(m.v)) st.wx = m.v;
      ctx.saved.seen.rs = { mode: st.mode, kit: st.kit, team: st.team, att: st.att, wx: st.wx, side: st.side };
      ctx.persist();
      if (m.a === 'go' && s === st.P[0]) {
        const pool = CPU.filter(t => t[1] !== st.team),
          t = pool[Math.floor(Math.random() * pool.length)];
        st.opp = { name: t[0], kit: t[1], lvl: st.lvl };
        st.cpu = ctx.isBot && ctx.isBot(st.P[1]) ? ctx.level : null;
        st.wxNow = st.wx;
        if (st.wx === 'random') {
          const r = Math.random();
          st.wxNow = r < 0.5 ? 'clear' : r < 0.67 ? 'rain' : r < 0.84 ? 'snow' : 'night';
        }
        if (st.mode === 'coop') ctx.lavi('happy', `Team up, level ${st.lvl} of 5. ${t[0]} are waiting.`);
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
    if (st.phase === 'play' && /^(pad|stick|slide|shoot|drib|switch|dive|pause)$/.test(m.a))
      ctx.toTV({ t: 'rsin', s, a: m.a, k: m.k, x: m.x, y: m.y, v: m.v });
  },
  pub(st) {
    return {
      cpu: st.cpu,
      P: st.P,
      side: st.side,
      rec: st.rec,
      wx: st.wx,
      wxNow: st.wxNow,
      lvl: st.lvl,
      phase: st.phase,
      mode: st.mode,
      kit: st.kit,
      team: st.team,
      att: st.att,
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

(window.TV3D_MODS=window.TV3D_MODS||{})["retrosoccer"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["retrosoccer"]=[].concat(module.exports).find(function(x){return x&&x.key==="retrosoccer"})||module.exports})();
