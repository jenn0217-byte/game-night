/* Made by tools/one-phone-rules.js from server/games/tanks.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// The TV runs the battlefield (same engine as the phone app, tkengine.js, generated)
// phones are the controllers: aim dial, power slider with − / +, Fire!. 3 hits wins. 20 second shot clock.
'use strict';
const MAPS = ['random', 'tower', 'wall', 'twin', 'mill', 'valley'],
  TODS = ['random', 'day', 'sunset', 'night'];
const num = (v, lo, hi) => {
  v = Math.round(+v);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null;
};
module.exports = {
  key: 'tanks',
  title: 'Tanks',
  icon: '💥',
  cat: 'Party',
  blurb:
    'Aim, set the power, Fire! The battlefield is on the TV, your phone is the cannon. Mind the wind. 3 hits wins.',
  create(ctx, o) {
    const sv = ctx.saved.seen.tk || {};
    return {
      phase: 'setup',
      map: sv.map || 'random',
      tod: sv.tod || 'random',
      first: sv.first === 'p2' ? 'p2' : 'p1',
      g: null,
      fly: 0,
      dl: 0,
      aim: null,
      opts: o,
      lv: ctx.level || 'normal',
    };
  },
  input(st, s, m, ctx) {
    if (!s) {
      // the TV reports
      if (m.a === 'g' && m.g && typeof m.g === 'object' && st.phase === 'play') {
        st.g = m.g;
        st.fly = m.fly ? 1 : 0;
        st.dl = +m.dl || 0;
        if (m.fly) st.aim = null;
        return;
      }
      if (m.a === 'say' && m.text) {
        ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 140));
        return;
      }
      if (m.a === 'end' && st.phase === 'play') {
        st.phase = 'end';
        const w = m.winner === 'p1' || m.winner === 'p2' ? m.winner : 'tie';
        ctx.saved.seen.tk = Object.assign(ctx.saved.seen.tk || {}, {
          first: w === 'p1' ? 'p2' : w === 'p2' ? 'p1' : st.first === 'p1' ? 'p2' : 'p1',
        });
        ctx.persist();
        ctx.finish(
          w,
          String(m.summary || '').slice(0, 120),
          (Array.isArray(m.hl) ? m.hl : []).slice(0, 4).map(h => ({
            s: h.s === 'p1' || h.s === 'p2' ? h.s : null,
            t: String(h.t || '').slice(0, 40),
            v: String(h.v == null ? '' : h.v).slice(0, 20),
          })),
        );
      }
      return;
    }
    if (st.phase === 'setup') {
      if (m.a === 'map' && MAPS.includes(m.v)) st.map = m.v;
      if (m.a === 'tod' && TODS.includes(m.v)) st.tod = m.v;
      if (m.a === 'first' && (m.v === 'p1' || m.v === 'p2')) st.first = m.v;
      ctx.saved.seen.tk = Object.assign(ctx.saved.seen.tk || {}, { map: st.map, tod: st.tod, first: st.first });
      ctx.persist();
      if (m.a === 'go') {
        const pick = a => a[1 + Math.floor(Math.random() * (a.length - 1))];
        st.seed = Math.floor(Math.random() * 2147483646) + 1;
        st.mapR = st.map === 'random' ? pick(MAPS) : st.map;
        st.todR = st.tod === 'random' ? pick(TODS) : st.tod;
        st.phase = 'ready';
        st.rdl = Date.now() + 3000;
        ctx.after(3000, () => {
          st.phase = 'play';
        });
      }
      return;
    }
    if (st.phase !== 'play' || !st.g || st.fly || st.g.status !== 'active' || st.g.turn !== s) return;
    const ang = num(m.ang, 0, 180),
      pow = num(m.pow, 0, 100);
    if (ang == null || pow == null) return;
    if (m.a === 'aim') {
      st.aim = { s, ang, pow };
      ctx.toTV({ t: 'tkin', s, a: 'aim', ang, pow });
      return;
    }
    if (m.a === 'fire') {
      st.fly = 1;
      st.aim = null;
      ctx.toTV({ t: 'tkin', s, a: 'fire', ang, pow });
    }
  },
  pub(st) {
    return {
      phase: st.phase,
      map: st.map,
      tod: st.tod,
      first: st.first,
      seed: st.seed,
      mapR: st.mapR,
      todR: st.todR,
      rdl: st.rdl,
      g: st.g,
      fly: st.fly,
      dl: st.dl,
      aim: st.aim,
      lv: st.lv,
      gid: st.gid,
      over: st.over,
    };
  },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tanks"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tanks"]=[].concat(module.exports).find(function(x){return x&&x.key==="tanks"})||module.exports})();
