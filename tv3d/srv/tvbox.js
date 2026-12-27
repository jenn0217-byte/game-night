/* Made by tools/one-phone-rules.js from server/games/tvbox.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// of the TV. Phones are your gloves: tap the left or right half to jab with that hand, swipe up for an uppercut, swipe sideways
// for a hook, hold both halves to guard. With motion on, hold a half and punch the air with your phone. Tilt your phone hard
// (or tap the small arrows) to dodge; a punch thrown right after a good dodge is a COUNTER: double damage and it can't be blocked.
// Every punch winds up first (the TV shows it) and lands a moment later, so the other boxer can read it and react.
// Health 0 = knockdown: mash your phone to get up before the count of 10. Three knockdowns ends it. If both are still standing
// when the last bell rings, the judges score knockdowns, then punches landed; level on both is a draw.
// 2 players: one fight, 3 rounds. 3 to 6 players: a knockout bracket of one-round fights, champion wins.
'use strict';
const swingLog = require('../swing-log');
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const PUNCH = {
  jab: { wind: 230, cd: 380, dmg: 5 },
  hook: { wind: 380, cd: 650, dmg: 9 },
  upper: { wind: 450, cd: 760, dmg: 11 },
};
const DODGE = 480,
  DODGE_CD = 950,
  COUNTER = 850,
  GBREAK = 800,
  MAXHP = 100;
function bracketRound(list) {
  const out = [];
  for (let i = 0; i + 1 < list.length; i += 2) out.push([list[i], list[i + 1]]);
  return { pairs: out, bye: list.length % 2 ? list[list.length - 1] : null };
}
function newFight(st, a, b) {
  const z = v => ({ [a]: v, [b]: v });
  st.k++;
  st.f = {
    id: st.k,
    a,
    b,
    hp: z(MAXHP),
    max: z(MAXHP),
    kd: z(0),
    landed: z(0),
    thrown: z(0),
    counters: z(0),
    guard: z(false),
    gbreak: z(0),
    dodge: {},
    counter: z(0),
    cd: { [a]: { L: 0, R: 0 }, [b]: { L: 0, R: 0 } },
    acts: [],
    down: null,
    round: 1,
    rounds: st.rounds,
    rEnd: 0,
    res: null,
  };
}
const other = (f, s) => (s === f.a ? f.b : f.a);
const actLog = (st, x) => {
  const a = Object.assign({ k: ++st.k }, x);
  st.f.acts.push(a);
  if (st.f.acts.length > 10) st.f.acts.splice(0, st.f.acts.length - 10);
  return a;
};
function startFight(st, ctx) {
  const f = st.f;
  st.phase = 'intro';
  st.dl = Date.now() + 3500;
  ctx.cancel(st.tm);
  st.tm = ctx.after(3500, () => bell(st, ctx));
}
function bell(st, ctx) {
  const f = st.f;
  st.phase = 'fight';
  f.rEnd = Date.now() + st.roundMs;
  st.dl = f.rEnd;
  ctx.cancel(st.tm);
  st.tm = ctx.after(st.roundMs, () => roundEnd(st, ctx));
  bots(st, ctx);
}
const cpuB = (st, ctx, s) =>
  !!(st.bot && st.bot[s]) || !!(ctx.isBot && ctx.isBot(s)); /* the Computer players setting */
function bots(st, ctx) {
  // a boxer whose phone is gone keeps fighting on their own, so a fight always finishes
  const f = st.f,
    r = ctx.rng || Math.random;
  ctx.cancel(st.bt);
  st.bt = ctx.after(650 + r() * 650, () => {
    if (!st.f || st.f !== f || (st.phase !== 'fight' && st.phase !== 'down')) return;
    for (const s of [f.a, f.b]) {
      if (ctx.isOn(s) && !st.bot[s]) continue;
      if (f.down && f.down.s === s) {
        if (r() < 0.7 - 0.2 * f.kd[s]) for (let i = 0; i < 3; i++) mash(st, ctx, s);
        continue;
      }
      if (st.phase !== 'fight') continue;
      const lv = cpuB(st, ctx, s) ? ctx.level : '';
      if (lv === 'easy' && r() < 0.2) continue; // easy: stands there now and then
      if (lv === 'hard' && r() < 0.3)
        ctx.after(330, () => {
          if (st.f === f) punch(st, ctx, s, { h: r() < 0.5 ? 'L' : 'R', type: 'jab' });
        }); // hard: follows up with a second punch
      const x = r();
      if (x < 0.62)
        punch(st, ctx, s, { h: r() < 0.5 ? 'L' : 'R', type: x < 0.4 ? 'jab' : x < 0.53 ? 'hook' : 'upper' });
      else if (x < 0.8) {
        f.guard[s] = true;
        ctx.after(700, () => {
          if (st.f === f) f.guard[s] = false;
        });
      } else dodge(st, ctx, s, { d: r() < 0.5 ? 'L' : 'R' });
    }
    bots(st, ctx);
  });
}
function punch(st, ctx, s, m) {
  const f = st.f;
  if (!f || st.phase !== 'fight' || f.down) return;
  const now = Date.now(),
    h = m.h === 'L' ? 'L' : 'R',
    type = PUNCH[m.type] ? m.type : 'jab',
    P = PUNCH[type];
  if (f.cd[s][h] > now) return;
  const counter = f.counter[s] > now;
  if (f.dodge[s] && f.dodge[s].until > now) f.dodge[s].until = now; // punching ends the dodge (that's how counters happen)
  if (counter) f.counter[s] = 0;
  f.cd[s][h] = now + P.cd;
  f.guard[s] = false;
  f.thrown[s]++;
  const land = now + P.wind,
    a = actLog(st, { s, h, type, t0: now, land, counter });
  ctx.after(P.wind, () => resolve(st, ctx, f, a));
}
function resolve(st, ctx, f, a) {
  if (st.f !== f || a.cancel || st.phase !== 'fight' || f.down) {
    a.res = a.res || 'off';
    return;
  }
  const s = a.s,
    d = other(f, s),
    now = Date.now(),
    P = PUNCH[a.type];
  if (f.dodge[d] && f.dodge[d].until >= now && !a.counter) {
    a.res = 'dodged';
    f.counter[d] = now + COUNTER;
    return;
  }
  let dmg = P.dmg;
  if (a.counter) {
    dmg *= 2;
    a.res = 'counter';
    f.counters[s]++;
  } else if (f.guard[d] && f.gbreak[d] < now) {
    if (a.type === 'upper') {
      dmg = Math.round(dmg * 0.5);
      a.res = 'break';
      f.guard[d] = false;
      f.gbreak[d] = now + GBREAK;
    } else {
      dmg = 1;
      a.res = 'blocked';
    }
  } else a.res = a.type === 'jab' ? 'hit' : 'big';
  f.hp[d] = Math.max(0, f.hp[d] - dmg);
  a.dmg = dmg;
  if (a.res !== 'blocked') f.landed[s]++;
  if (a.res === 'big' || a.res === 'counter' || a.res === 'break')
    for (const x of f.acts) if (x.s === d && !x.res && x.land > now) ((x.cancel = true), (x.res = 'stopped')); // a big shot stops their punch
  if (f.hp[d] <= 0) knock(st, ctx, d);
}
function knock(st, ctx, s) {
  const f = st.f;
  f.kd[s]++;
  ctx.cancel(st.tm);
  const pause = Math.max(0, f.rEnd - Date.now()); // the round clock stops while they're down
  f.down = { s, t0: Date.now(), mash: 0, need: 5 + 5 * f.kd[s], pause, k: ++st.k };
  st.phase = 'down';
  st.dl = 0;
  if (f.kd[s] >= 3) {
    f.down.tko = true;
    st.tm = ctx.after(3200, () => finishFight(st, ctx, other(f, s), 'TKO'));
    return;
  }
  st.tm = ctx.after(10800, () => {
    if (st.f === f && f.down) finishFight(st, ctx, other(f, s), 'KO');
  });
}
function mash(st, ctx, s) {
  const f = st.f;
  if (!f || !f.down || f.down.s !== s || f.down.tko) return;
  if (Date.now() - f.down.t0 < 1500) return; // can't get up straight away
  f.down.mash++;
  if (f.down.mash >= f.down.need) {
    // back on their feet
    const now = Date.now(),
      up = Math.round(now - f.down.t0);
    f.max[s] = Math.max(40, MAXHP - 20 * f.kd[s]);
    f.hp[s] = Math.round(f.max[s] * 0.7);
    actLog(st, { s, type: 'up', t0: now, land: now, res: 'up', count: Math.min(9, Math.floor(up / 1000)) });
    f.rEnd = now + f.down.pause + 1500;
    f.down = null;
    st.phase = 'fight';
    st.dl = f.rEnd;
    ctx.cancel(st.tm);
    st.tm = ctx.after(f.rEnd - now, () => roundEnd(st, ctx));
    for (const x of [f.a, f.b]) {
      f.cd[x].L = f.cd[x].R = now + 1500;
    }
  }
}
function dodge(st, ctx, s, m) {
  const f = st.f;
  if (!f || st.phase !== 'fight' || f.down) return;
  const now = Date.now();
  if (f.dodge[s] && f.dodge[s].next > now) return;
  f.dodge[s] = { d: ['L', 'R', 'B'].includes(m.d) ? m.d : 'B', until: now + DODGE, next: now + DODGE_CD };
  f.guard[s] = false;
  actLog(st, { s, type: 'dodge', d: f.dodge[s].d, t0: now, land: now + DODGE });
}
function roundEnd(st, ctx) {
  const f = st.f;
  if (!f || f.down) return;
  if (f.round < f.rounds) {
    // between rounds: back to the corners, a little health back
    st.phase = 'bell';
    st.dl = Date.now() + 5000;
    ctx.cancel(st.bt);
    for (const s of [f.a, f.b]) f.hp[s] = Math.min(f.max[s], f.hp[s] + 25);
    f.round++;
    ctx.cancel(st.tm);
    st.tm = ctx.after(5000, () => bell(st, ctx));
    return;
  }
  // judges: knockdowns given, then punches landed
  const sc = s => f.kd[other(f, s)] * 1000 + f.landed[s],
    A = sc(f.a),
    B = sc(f.b);
  finishFight(st, ctx, A === B ? 'draw' : A > B ? f.a : f.b, 'Decision');
}
function finishFight(st, ctx, w, how) {
  const f = st.f;
  ctx.cancel(st.tm);
  ctx.cancel(st.bt);
  if (how === 'Decision') f.down = null;
  const r = ctx.rng || Math.random;
  let adv = w;
  if (
    w === 'draw' &&
    st.mode === 'bracket' &&
    !(st.round.pairs.length === 1 && !st.round.bye && st.pool.length === 2)
  ) {
    // a draw can't stand in the early rounds: most landed, then most health, then the judges pick
    const L = s => f.landed[s] * 1000 + f.hp[s];
    adv = L(f.a) === L(f.b) ? (r() < 0.5 ? f.a : f.b) : L(f.a) > L(f.b) ? f.a : f.b;
  }
  f.res = { w, adv, how, at: Date.now() };
  for (const s of [f.a, f.b]) {
    st.kdGiven[other(f, s)] = (st.kdGiven[other(f, s)] || 0) + f.kd[s];
    st.landedAll[s] = (st.landedAll[s] || 0) + f.landed[s];
    st.countersAll[s] = (st.countersAll[s] || 0) + f.counters[s];
  }
  if (w !== 'draw') st.wins[w]++;
  else if (adv !== 'draw') st.wins[adv]++;
  st.fights.push({ a: f.a, b: f.b, w, adv, how, round: f.round });
  st.phase = 'result';
  st.dl = Date.now() + 5200;
  st.tm = ctx.after(5200, () => nextFight(st, ctx));
}
function nextFight(st, ctx) {
  if (st.mode === 'fight') return end(st, ctx, st.f.res.w === 'draw' ? 'tie' : st.f.res.w);
  const f = st.f,
    loser = f.res.adv === f.a ? f.b : f.a;
  if (f.res.adv !== 'draw') {
    st.out.push({ s: loser, rnd: st.rnd });
    st.next.push(f.res.adv);
  } else {
    st.next.push(f.a, f.b);
  } // a final draw: both stay
  st.fi++;
  if (st.fi < st.round.pairs.length) {
    const [a, b] = st.round.pairs[st.fi];
    newFight(st, a, b);
    return startFight(st, ctx);
  }
  if (st.round.bye) st.next.push(st.round.bye);
  if (f.res.w === 'draw' && st.next.length === 2 && st.round.pairs.length === 1 && !st.round.bye)
    return end(st, ctx, 'tie');
  if (st.next.length <= 1) return end(st, ctx, st.next[0]);
  st.pool = st.next;
  st.next = [];
  st.rnd++;
  st.round = bracketRound(st.pool);
  st.fi = 0;
  const [a, b] = st.round.pairs[0];
  newFight(st, a, b);
  startFight(st, ctx);
}
function end(st, ctx, w) {
  st.phase = 'end';
  st.dl = 0;
  ctx.cancel(st.bt);
  const P = st.P,
    N = s => ctx.names[s] || s;
  // places: champion, then who lasted longest
  const place = {};
  if (w === 'tie') st.pool.forEach(s => (place[s] = 1));
  else place[w] = 1;
  const outs = [...st.out].sort((a, b) => b.rnd - a.rnd);
  let p = Object.keys(place).length + 1,
    i = 0;
  while (i < outs.length) {
    const r = outs[i].rnd,
      same = outs.filter(o => o.rnd === r);
    same.forEach(o => (place[o.s] = p));
    p += same.length;
    i += same.length;
  }
  st.place = place;
  if (st.mode === 'bracket') {
    st.reach = Object.fromEntries(P.map(s => [s, st.rnd]));
    st.out.forEach(o => {
      st.reach[o.s] = o.rnd - 1;
    });
    st.scores = st.reach;
  }
  const f = st.f,
    sum =
      st.mode === 'fight'
        ? w === 'tie'
          ? "A draw on the judges' cards"
          : `${N(w)} wins by ${f.res.how === 'Decision' ? 'decision' : f.res.how}`
        : w === 'tie'
          ? `${N(st.pool[0])} and ${N(st.pool[1])} drew the final`
          : `${N(w)} is the champion`;
  const hl = [];
  const most = (o, t) => {
    const k = P.filter(s => o[s]).sort((a, b) => o[b] - o[a])[0];
    if (k) hl.push({ s: k, t, v: String(o[k]) });
  };
  most(st.kdGiven, 'Knockdowns');
  most(st.landedAll, 'Punches landed');
  most(st.countersAll, 'Counters');
  ctx.finish(w, sum, hl);
}
function begin(st, ctx) {
  const P = st.P;
  st.mode = P.length === 2 ? 'fight' : 'bracket';
  st.rounds = st.mode === 'fight' ? st.nRounds : 1;
  st.roundMs = (st.mode === 'fight' ? 60000 : 75000) * (st.len === 'short' ? 0.66 : 1);
  st.pool = [...P];
  st.next = [];
  st.out = [];
  st.rnd = 1;
  st.round = bracketRound(st.pool);
  st.fi = 0;
  const [a, b] = st.round.pairs[0];
  newFight(st, a, b);
  startFight(st, ctx);
}
module.exports = {
  key: 'tvbox',
  title: 'Boxing',
  icon: '🥊',
  cat: 'Sports',
  min: 2,
  max: 6,
  hideHost: true,
  blurb:
    'Wii-style boxing on the TV. Your phone is your gloves: jab, hook, uppercut, guard and dodge. Knock them down or win on the cards.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 6),
      z = v => Object.fromEntries(P.map(s => [s, v]));
    return {
      P,
      phase: 'setup',
      mode: P.length === 2 ? 'fight' : 'bracket',
      nRounds: 3,
      len: 'normal',
      k: 0,
      f: null,
      wins: z(0),
      scores: null,
      kdGiven: {},
      landedAll: {},
      countersAll: {},
      fights: [],
      bot: {},
      out: [],
      next: [],
      pool: [...P],
      rnd: 1,
      round: null,
      fi: 0,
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
      swingLog.swing('box', s, m);
      return;
    }
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'rounds') {
        st.nRounds = [1, 2, 3].includes(+m.v) ? +m.v : 3;
        return;
      }
      if (m.a === 'len') {
        st.len = m.v === 'short' ? 'short' : 'normal';
        return;
      }
      if (m.a === 'go') begin(st, ctx);
      return;
    }
    const f = st.f;
    if (!f || (s !== f.a && s !== f.b)) return;
    if (m.a === 'mash') return mash(st, ctx, s);
    if (st.phase === 'intro' && m.a === 'ready') {
      f.ready = f.ready || {};
      f.ready[s] = 1;
      if (f.ready[f.a] && f.ready[f.b] && !f.go) {
        f.go = 1;
        ctx.cancel(st.tm);
        st.tm = ctx.after(600, () => bell(st, ctx));
        st.dl = Date.now() + 600;
      }
      return;
    }
    if (st.phase !== 'fight') return;
    if (m.a === 'punch') return punch(st, ctx, s, m);
    if (m.a === 'guard') {
      if (f.gbreak[s] < Date.now() && !(f.dodge[s] && f.dodge[s].until > Date.now())) f.guard[s] = !!m.on;
      else f.guard[s] = false;
      return;
    }
    if (m.a === 'dodge') return dodge(st, ctx, s, m);
  },
  pub(st) {
    const f = st.f;
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      mode: st.mode,
      nRounds: st.nRounds,
      len: st.len,
      rounds: st.rounds,
      k: st.k,
      dl: st.dl,
      f: f && {
        id: f.id,
        a: f.a,
        b: f.b,
        hp: f.hp,
        max: f.max,
        kd: f.kd,
        landed: f.landed,
        counters: f.counters,
        guard: f.guard,
        gbreak: f.gbreak,
        dodge: f.dodge,
        counter: f.counter,
        acts: f.acts,
        down: f.down,
        round: f.round,
        rounds: f.rounds,
        rEnd: f.rEnd,
        res: f.res,
      },
      wins: st.wins,
      scores: (st.over && st.reach) || st.wins,
      podSub: st.over && st.reach ? 'Rounds won' : undefined,
      fights: st.fights,
      pool: st.pool,
      rnd: st.rnd,
      pairs: st.round && st.round.pairs,
      bye: st.round && st.round.bye,
      fi: st.fi,
      out: st.out,
      place: st.place,
    };
  },
  _t: { PUNCH, bracketRound, MAXHP },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvbox"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvbox"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvbox"})||module.exports})();
