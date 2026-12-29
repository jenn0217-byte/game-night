/* Made by tools/one-phone-rules.js from server/games/tvcorn.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// The TV runs the boards and the bags (three.js + cannon-es) and reports where
// every bag ended up; phones are the bag: line up, then hold the button and swing the phone underhand (or swipe up).
// Real rules: 4 bags each per inning, throws alternate, in the hole = 3, on the board = 1, cancellation scoring, first to 21.
// A bag that hits the ground first is a foul. Bags knock each other on and off the board. 1 to 8 players
// 1 = solo practice (5 innings), 2 = head to head, 3+ = two teams (players take turns) or everyone for themselves.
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
const TARGETS = [11, 15, 21];
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const TEAM = [
  { id: 'A', name: 'Blue team', col: '#1F6BFF' },
  { id: 'B', name: 'Pink team', col: '#FF2D87' },
];
const SOLO_INN = 5,
  CAP_INN = 24,
  CAP_RND = 10;
const pts = b => (b.st === 'in' ? 3 : b.st === 'on' ? 1 : 0);

function makeSides(st, ctx) {
  const P = st.P;
  if (st.mode === 'teams') {
    const t = st.teams || P.map((s, i) => i % 2);
    return TEAM.map((T, k) => ({ id: T.id, name: T.name, col: T.col, members: P.filter((s, i) => t[i] === k) })).filter(
      s => s.members.length,
    );
  }
  return P.map(s => ({ id: s, name: (ctx.names || {})[s] || s, col: null, members: [s] }));
}
const cancel = st => st.mode === 'duel' || st.mode === 'teams';
function inningThrows(st) {
  // who throws, in order, this inning
  const S = st.sides;
  if (cancel(st)) {
    const a = S[st.first % 2],
      b = S[(st.first + 1) % 2],
      who = side => side.members[st.inn % side.members.length],
      out = [];
    for (let i = 0; i < 4; i++) {
      out.push({ side: a.id, seat: who(a) });
      out.push({ side: b.id, seat: who(b) });
    }
    return out;
  }
  const side = S[st.turnSide];
  return [0, 1, 2, 3].map(() => ({ side: side.id, seat: side.members[0] }));
}
function inning(st, ctx) {
  st.bags = [];
  st.throws = inningThrows(st);
  st.ti = 0;
  st.tally = null;
  st.res = null;
  st.throw = null;
  st.live = live(st);
  st.cur = st.throws[0].seat;
  st.curSide = st.throws[0].side;
  st.phase = 'turn';
  st.dl = Date.now() + 2400;
  ctx.cancel(st.tm);
  st.tm = ctx.after(2400, () => aim(st, ctx));
}
function boxOf(st, side) {
  const i = st.sides.findIndex(x => x.id === side);
  return st.mode === 'ffa' || st.mode === 'solo' ? 0 : i % 2;
}
function curThrow(st) {
  return st.throws[st.ti] || null;
}
function aim(st, ctx) {
  if (st.phase !== 'turn' && st.phase !== 'show') return;
  const t = curThrow(st);
  if (!t) return tally(st, ctx);
  st.phase = 'aim';
  st.res = null;
  st.throw = null;
  st.cur = t.seat;
  st.curSide = t.side;
  st.aim = Object.assign({ x: 0, ang: 0, box: boxOf(st, t.side) }, (st.aims || {})[t.seat] || {});
  const ms = ctx.isOn(t.seat) ? 45000 : ctx.onePhone ? 3200 : 7000;
  st.dl = Date.now() + ms;
  ctx.cancel(st.tm);
  st.tm = ctx.after(
    ms,
    () => {
      if (st.phase === 'aim') {
        const r = ctx.rng || Math.random;
        {
          const k = wobble(ctx, curThrow(st).seat, true, 0.75);
          doThrow(
            st,
            ctx,
            Object.assign(
              {},
              st.aim,
              k === 1
                ? { power: 0.38 + r() * 0.24, twist: (r() - 0.5) * 0.4 }
                : { power: 0.58 + (r() - 0.5) * 0.3 * k * k, twist: (r() - 0.5) * 0.4 * k },
            ),
            true,
          );
        }
      }
    },
    t.seat,
  ); // time ran out: a toss for them, never the same twice
}
const tKey = st => (st.P.length > 3 ? 'target4' : 'target'); // a big group keeps its own choice
function doThrow(st, ctx, t, auto) {
  st.k++;
  const tr = curThrow(st),
    id = 'b' + st.k;
  st.throw = {
    k: st.k,
    id,
    side: tr.side,
    seat: tr.seat,
    n: st.bags.filter(b => b.side === tr.side).length,
    x: num(t.x, -1, 1, 0),
    ang: num(t.ang, -1, 1, 0),
    box: +t.box === 1 ? 1 : 0,
    power: num(t.power, 0, 1, 0.5),
    twist: num(t.twist, -1, 1, 0),
    auto: !!auto,
    how: t.how === 'swipe' ? 'swipe' : 'swing',
  };
  {
    const T = st.throw;
    if (!auto && wobble(ctx, tr.seat, auto) < 1) {
      T.power = 0.58 + (T.power - 0.58) * 0.65;
      T.ang *= 0.6;
      T.twist *= 0.6;
      T.help = 1;
    }
  }
  st.bags.push({ id, side: tr.side, seat: tr.seat, st: 'fly', air: 0 });
  st.phase = 'fly';
  st.dl = 0;
  ctx.cancel(st.tm);
  st.tm = ctx.after(25000, () => {
    if (st.phase === 'fly') result(st, ctx, guess(st), true);
  }); // the TV went quiet
}
function guess(st) {
  // only if the TV never answers: a fair landing from how close the throw was
  const t = st.throw,
    off = Math.abs(t.power - 0.58) * 3 + Math.abs(t.ang * 0.8 + t.twist * 0.2),
    r = ((st.k * 7919) % 100) / 100;
  const s = off < 0.12 && r < 0.35 ? 'in' : off < 0.5 && r < 0.7 ? 'on' : 'off';
  return st.bags.map(b => ({ id: b.id, st: b.id === t.id ? s : b.st }));
}
function result(st, ctx, rep, fake) {
  const t = st.throw,
    by = new Map((rep || []).map(r => [String(r.id), r]));
  const before = new Map(st.bags.map(b => [b.id, b.st]));
  for (const b of st.bags) {
    const r = by.get(b.id);
    if (!r) {
      if (b.st === 'fly') b.st = 'off';
      continue;
    }
    const s = ['in', 'on', 'off', 'foul'].includes(r.st) ? r.st : 'off';
    if (b.st === 'in' && b.id !== t.id) {
      /* a bag in the hole stays in */
    } else b.st = s;
    if (b.id === t.id) b.air = r.air ? 1 : 0;
    if (Array.isArray(r.p) && r.p.length === 3) b.p = r.p.map(v => num(v, -40, 40, 0));
    if (Array.isArray(r.q) && r.q.length === 4) b.q = r.q.map(v => num(v, -1, 1, 0));
  }
  const me = st.bags.find(b => b.id === t.id);
  let extra = '';
  for (const b of st.bags) {
    if (b.id === t.id) continue;
    const was = before.get(b.id);
    if (was === 'on' && b.st === 'in') extra = b.side === t.side ? extra || 'push' : 'oops';
    if (was === 'on' && b.st === 'off') extra = b.side === t.side ? extra || 'bump' : 'knock';
  }
  const mark =
    me.st === 'in' ? (me.air ? 'airmail' : 'cornhole') : me.st === 'on' ? 'on' : me.st === 'foul' ? 'foul' : 'off';
  const s = t.seat,
    ss = (st.stats[s] = st.stats[s] || { in: 0, on: 0, air: 0, knock: 0 });
  if (me.st === 'in') ss.in++;
  if (me.st === 'on') ss.on++;
  if (mark === 'airmail') ss.air++;
  if (extra === 'knock') ss.knock++;
  st.res = { k: t.k, id: t.id, seat: s, side: t.side, mark, extra, fake: !!fake };
  st.live = live(st);
  st.phase = 'show';
  st.ti++;
  const ms = mark === 'cornhole' || mark === 'airmail' || extra === 'knock' || extra === 'push' ? 2600 : 1900;
  st.dl = Date.now() + ms;
  ctx.cancel(st.tm);
  st.tm = ctx.after(ms, () => (st.ti >= st.throws.length ? tally(st, ctx) : aim(st, ctx)));
}
function live(st) {
  const o = {};
  st.sides.forEach(S => {
    o[S.id] = 0;
  });
  st.bags.forEach(b => {
    o[b.side] = (o[b.side] || 0) + pts(b);
  });
  return o;
}
function tally(st, ctx) {
  const raw = live(st),
    S = st.sides;
  let got = null;
  if (cancel(st)) {
    const [a, b] = S,
      d = raw[a.id] - raw[b.id];
    if (d) {
      got = { side: d > 0 ? a.id : b.id, n: Math.abs(d) };
      st.score[got.side] += got.n;
      st.first = S.findIndex(x => x.id === got.side);
    }
  } else {
    const id = S[st.turnSide].id;
    got = { side: id, n: raw[id] };
    st.score[id] += raw[id];
  }
  const four = [];
  st.throws
    .map(t => t.seat)
    .filter((v, i, a) => a.indexOf(v) === i)
    .forEach(seat => {
      const mine = st.bags.filter(b => b.seat === seat);
      if (mine.length === 4 && mine.every(b => b.st === 'in')) {
        four.push(seat);
        st.four[seat] = (st.four[seat] || 0) + 1;
      }
    });
  st.tally = { raw, got, four, inn: st.inn };
  st.phase = 'tally';
  syncSeatScores(st);
  st.dl = Date.now() + 3600;
  ctx.cancel(st.tm);
  st.tm = ctx.after(3600, () => afterInning(st, ctx));
}
function syncSeatScores(st) {
  st.sides.forEach(S =>
    S.members.forEach(m => {
      st.scores[m] = st.score[S.id];
    }),
  );
}
function afterInning(st, ctx) {
  const S = st.sides;
  if (st.mode === 'solo') {
    st.inn++;
    if (st.inn >= SOLO_INN) return end(st, ctx);
    return inning(st, ctx);
  }
  if (cancel(st)) {
    const w = S.find(x => st.score[x.id] >= st.target);
    st.inn++;
    if (w || st.inn >= CAP_INN) return end(st, ctx);
    return inning(st, ctx);
  }
  st.turnSide++; // everyone for themselves: each player throws their 4, then the next player; a round is everyone once
  if (st.turnSide >= S.length) {
    st.turnSide = 0;
    st.rnd++;
    const top = Math.max(...S.map(x => st.score[x.id])),
      lead = S.filter(x => st.score[x.id] === top);
    if ((top >= st.target && lead.length === 1) || st.rnd >= CAP_RND) return end(st, ctx);
  }
  st.inn++;
  inning(st, ctx);
}
function end(st, ctx) {
  st.phase = 'end';
  st.dl = 0;
  const S = st.sides,
    top = Math.max(...S.map(x => st.score[x.id])),
    lead = S.filter(x => st.score[x.id] === top);
  const nm = s => (ctx.names || {})[s] || s,
    sideName = x => (st.mode === 'teams' ? `${x.name} (${x.members.map(nm).join(' & ')})` : nm(x.members[0]));
  let w, summary;
  if (st.mode === 'solo') {
    w = st.P[0];
    summary = `${nm(w)} scored ${top} in ${SOLO_INN} innings`;
  } else if (lead.length > 1) {
    w = 'tie';
    summary = `Tied at ${top}`;
  } else {
    const W = lead[0],
      rest = S.filter(x => x !== W).map(x => st.score[x.id]),
      second = Math.max(...rest);
    w = W.members[0];
    summary = `${sideName(W)} ${st.mode === 'teams' ? 'win' : 'wins'}, ${top} to ${second}`;
  }
  const P = st.P,
    hl = [];
  const most = (k, t) => {
    const s = P.filter(x => st.stats[x] && st.stats[x][k]).sort((a, b) => st.stats[b][k] - st.stats[a][k])[0];
    if (s) hl.push({ s, t, v: String(st.stats[s][k]) });
  };
  most('in', 'Cornholes');
  most('air', 'Airmails');
  most('knock', 'Knocked off');
  const f = P.filter(s => st.four[s]).sort((a, b) => st.four[b] - st.four[a])[0];
  if (f) hl.push({ s: f, t: 'Four baggers', v: String(st.four[f]) });
  const sv = (ctx.saved.seen.tvcorn = ctx.saved.seen.tvcorn || {});
  if (st.mode === 'solo') sv.best = Math.max(top, sv.best || 0);
  sv.holes = sv.holes || {};
  P.forEach(s => {
    if (st.stats[s]) sv.holes[s] = (sv.holes[s] || 0) + st.stats[s].in;
  });
  ctx.persist();
  ctx.finish(w, summary, hl);
}
function defMode(n, sv) {
  if (n === 1) return 'solo';
  if (n === 2) return 'duel';
  if (sv.mode === 'teams' || sv.mode === 'ffa') return sv.mode;
  return n % 2 ? 'ffa' : 'teams';
}
module.exports = {
  key: 'tvcorn',
  title: 'Cornhole',
  icon: '🎯',
  cat: 'Sports',
  min: 1,
  max: 8,
  blurb:
    'Wii-style cornhole on the TV. Swing your phone underhand to toss the bag. In the hole is 3, on the board is 1. First to 21, or 11 with 4 or more.',
  hideHost: true,
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 8),
      sv = ctx.saved.seen.tvcorn || {};
    const st = {
      P,
      mode: defMode(P.length, sv),
      teams: P.map((s, i) => i % 2),
      phase: 'setup',
      k: 0,
      inn: 0,
      rnd: 0,
      first: 0,
      turnSide: 0,
      bags: [],
      throws: [],
      ti: 0,
      aims: {},
      stats: {},
      four: {},
      scores: {},
      score: {},
      dl: 0,
      best: sv.best || 0,
    };
    st.target = TARGETS.includes(+o.target)
      ? +o.target
      : TARGETS.includes(sv[tKey(st)])
        ? sv[tKey(st)]
        : st.P.length > 3
          ? 11
          : 21;
    st.sides = makeSides(st, ctx);
    return st;
  },
  gone(st, s, ctx) {
    const cur = () => (curThrow(st) || {}).seat;
    if (st.phase !== 'aim' || cur() !== s) return;
    const k = st.k;
    ctx.after(9000, () => {
      if (st.phase === 'aim' && cur() === s && st.k === k && !ctx.isOn(s)) {
        st.phase = 'turn';
        aim(st, ctx);
      }
    });
  } /* the phone dropped on its own turn */,
  input(st, s, m, ctx) {
    if (!s) {
      // the TV reports
      if (m.a === 'res' && st.phase === 'fly' && +m.k === st.k)
        result(st, ctx, Array.isArray(m.bags) ? m.bags.slice(0, 20) : []);
      return;
    }
    if (!st.P.includes(s)) return;
    if (m.a === 'dbg') {
      swingLog.swing('corn', s, m);
      return;
    } // real swings for tuning
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'target' && TARGETS.includes(+m.v)) {
        st.target = +m.v;
        ctx.saved.seen.tvcorn = Object.assign(ctx.saved.seen.tvcorn || {}, { [tKey(st)]: st.target });
        ctx.persist();
      }
      if (m.a === 'mode' && st.P.length >= 3 && ['teams', 'ffa'].includes(m.v)) {
        st.mode = m.v;
        ctx.saved.seen.tvcorn = Object.assign(ctx.saved.seen.tvcorn || {}, { mode: st.mode });
        ctx.persist();
      }
      if (m.a === 'shuffle' && st.mode === 'teams') {
        const idx = st.P.map((_, i) => i);
        for (let i = idx.length - 1; i > 0; i--) {
          const j = Math.floor(ctx.rng() * (i + 1));
          [idx[i], idx[j]] = [idx[j], idx[i]];
        }
        st.teams = st.P.map((_, i) => idx.indexOf(i) % 2);
      }
      if (m.a === 'swap' && st.mode === 'teams') {
        const i = st.P.indexOf(String(m.seat));
        if (i >= 0) {
          st.teams[i] = 1 - st.teams[i];
          if (st.teams.every(v => v === st.teams[0])) st.teams[i] = 1 - st.teams[i];
        }
      }
      st.sides = makeSides(st, ctx);
      if (m.a === 'go') {
        st.sides.forEach(x => {
          st.score[x.id] = 0;
        });
        syncSeatScores(st);
        inning(st, ctx);
      }
      return;
    }
    if (s !== st.cur && !(st.phase === 'turn' && curThrow(st) && curThrow(st).seat === s)) return;
    if (st.phase === 'turn' && m.a === 'skip') return aim(st, ctx);
    if (st.phase !== 'aim') return;
    if (m.a === 'aim') {
      st.aim = { x: num(m.x, -1, 1, 0), ang: num(m.ang, -1, 1, 0), box: +m.box === 1 ? 1 : 0 };
      st.aims[s] = st.aim;
      ctx.toTV({ t: 'chin', a: 'aim', x: st.aim.x, ang: st.aim.ang, box: st.aim.box });
      return;
    }
    if (m.a === 'hold') {
      ctx.toTV(
        Object.assign({ t: 'chin', a: 'hold', on: !!m.on }, m.arm != null ? { arm: num(m.arm, -240, 240, 0) } : {}),
      );
      return;
    } // arm = the live swing angle, for the TV thrower
    if (m.a === 'throw')
      doThrow(
        st,
        ctx,
        Object.assign(
          {},
          st.aim || {},
          { power: m.power, twist: m.twist, how: m.how },
          m.x != null ? { x: m.x } : {},
          m.ang != null ? { ang: m.ang } : {},
          m.box != null ? { box: m.box } : {},
        ),
      );
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      mode: st.mode,
      sides: st.sides,
      score: st.score,
      scores: st.scores,
      target: st.target,
      inn: st.inn,
      rnd: st.rnd,
      turnSide: st.turnSide,
      soloInn: SOLO_INN,
      throws: st.throws,
      ti: st.ti,
      cur: st.cur,
      curSide: st.curSide,
      bags: st.bags,
      k: st.k,
      aim: st.aim,
      throw: st.phase === 'fly' ? st.throw : null,
      res: st.res,
      live: st.live,
      tally: st.tally,
      dl: st.dl,
      best: st.best,
      stats: st.stats,
    };
  },
  _t: { inningThrows, live, makeSides }, // for the self-test
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvcorn"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvcorn"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvcorn"})||module.exports})();
