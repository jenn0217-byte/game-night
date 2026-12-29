/* Made by tools/one-phone-rules.js from server/games/mystery.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Who Stole Christmas? Built like our Clue.
// 18 cards: 6 suspects, 6 places, 6 ways. Three go in Santa's envelope. You each hold 6, Lavi the witness holds 3.
// On your turn: visit a place, suggest who did it there and how.
// Cross things off in your notebook. Accuse from inside a place: right wins, wrong loses.
'use strict';
const { byLevel } = (function(){var module={exports:{}};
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
const shuffle = (function(){var module={exports:{}};
// Mixes a list fairly, in place: every order is equally likely.
module.exports = function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

;return module.exports})();
const SUS = [
  ['elf', 'Pepper the Elf', '🧝‍♀️'],
  ['deer', 'Doc Holly', '🦌'],
  ['snow', 'Coach Frost', '☃️'],
  ['ginger', 'Mrs. Nutmeg', '🍪'],
  ['peng', 'Gus the Mail Elf', '📮'],
  ['soldier', 'Sir Tinsel', '💂'],
];
// how each suspect looks (same character maker as your phone app): skin, hair, hair color, top, top color, hat, hat color, glasses
const LOOKS = {
  elf: { skin: 1, hb: 3, hf: 2, hc: 9, top: 3, tc: 5, tc2: 2, hat: 9, hatc: 5, bot: 1, pc: 6 },
  deer: { skin: 7, hb: 6, hf: 5, hc: 1, top: 7, tc: 12, hat: 0, gl: 2, gc: 0, bot: 0, pc: 9 },
  snow: { skin: 3, hb: 1, hf: 0, hc: 4, top: 1, tc: 7, hat: 1, hatc: 8, bot: 0, pc: 9 },
  ginger: { skin: 5, hb: 12, hf: 3, hc: 14, top: 6, tc: 3, hat: 0, gl: 1, gc: 2, bot: 2, pc: 2 },
  peng: { skin: 9, hb: 4, hf: 1, hc: 0, top: 0, tc: 9, hat: 2, hatc: 9, bot: 0, pc: 16 },
  soldier: { skin: 2, hb: 2, hf: 4, hc: 2, top: 7, tc: 2, tc2: 4, hat: 4, hatc: 4, bot: 0, pc: 16 },
};
const ROLES = {
  elf: 'toy maker',
  deer: 'reindeer vet',
  snow: 'skating coach',
  ginger: 'head baker',
  peng: 'mail sorter',
  soldier: 'palace guard',
};
const STORY = [
  "Chapter one. Christmas Eve, eleven o'clock at night. The workshop lights are off and Santa's sack is gone. Footprints, glitter, and one very suspicious cookie crumb. Read your clues out loud.",
  'Chapter two. More witnesses have come forward, and somebody is getting nervous. Check your phones for new clues.',
  'Chapter three. Midnight is close. Every clue is on the table now. Name the thief before Christmas is ruined.',
];
const PLC = [
  ['shop', 'Toy Workshop', '🧸'],
  ['stable', 'Reindeer Stable', '🐴'],
  ['kitchen', 'Cocoa Kitchen', '☕'],
  ['rink', 'Ice Rink', '⛸️'],
  ['mail', 'Mail Room', '📬'],
  ['forest', 'Candy Shop', '🍭'],
];
const HOW = [
  ['sled', 'a getaway sled', '🛷'],
  ['pole', 'a fishing pole', '🎣'],
  ['magnet', 'a giant magnet', '🧲'],
  ['rope', 'a tinsel rope', '🎀'],
  ['hook', 'a candy cane hook', '🍬'],
  ['shovel', 'a snow shovel', '❄️'],
];
// The board: a ring of 18 stepping stones around the town square. Each place has a door on the ring. Roll one die, walk up to that many stones.
const RING = 18,
  DOOR = { shop: 0, stable: 2, forest: 6, mail: 8, kitchen: 15, rink: 17 };
const dist = (a, b) => {
  const d = (((a - b) % RING) + RING) % RING;
  return Math.min(d, RING - d);
};
const reach = (st, s) =>
  st.roll ? PLC.map(x => x[0]).filter(p => p !== st.pos[s] && dist(st.at[s], DOOR[p]) <= st.roll) : [];
const other = s => (s === 'p1' ? 'p2' : 'p1');
/*
 * 2 to 6 detectives. With 2, Lavi the witness holds 3 cards like before. With more, all 15 are dealt
 * around the table, the first detective after you (in turn order) who holds a match must show one,
 * and a wrong accusation puts you out (you still show cards).
 */
const nextOf = (st, s) => {
  const o = st.order || ['p1', 'p2'],
    i = o.indexOf(s);
  for (let k = 1; k <= o.length; k++) {
    const q = o[(i + k) % o.length];
    if (!(st.out || {})[q]) return q;
  }
  return s;
};
const live = st => (st.order || ['p1', 'p2']).filter(q => !(st.out || {})[q]);
const nm = k => {
  const [t, id] = k.split(':');
  return { s: SUS, p: PLC, h: HOW }[t].find(x => x[0] === id)[1];
};
const ALL = [...SUS.map(x => 's:' + x[0]), ...PLC.map(x => 'p:' + x[0]), ...HOW.map(x => 'h:' + x[0])];
function pass(st, ctx) {
  ctx.lavi('idle', '', { quiet: true }); // fresh
  st.turn = nextOf(st, st.turn);
  st.step = 'roll';
  st.roll = 0;
  st.sug = null;
  st.shown = null;
  st.turns++;
  auto(st, ctx);
}
// a phone that dropped off never stalls the table: its turn plays itself after a pause
const nobody = (st, s, keys) => {
  st.nob = st.nob || {};
  st.nob[s] = (st.nob[s] || []).concat(keys.filter(k => !st.hand[s].includes(k)));
};
function auto(st, ctx) {
  if (!ctx.isOn) return;
  ctx.cancel(st.autoT);
  if (st.phase !== 'play') return;
  const who = st.step === 'show' ? st.showBy : st.turn;
  if (!who || ctx.isOn(who)) return;
  st.autoT = ctx.after(ctx.isBot && ctx.isBot(who) ? 2200 : 7000, () => {
    if (st.phase !== 'play' || ctx.isOn(who)) return;
    bot(st, who, ctx);
    auto(st, ctx);
  });
}
// what a computer player knows: its own cards, cards it was shown, and its own suggestions nobody could answer
function opens(st, s) {
  const no = new Set([...(st.hand[s] || []), ...Object.keys(st.seen[s] || {})]),
    yes = {};
  for (const c of (st.nob && st.nob[s]) || []) yes[c[0]] = c;
  const O = t => (yes[t] ? [yes[t]] : ALL.filter(c => c[0] === t && !no.has(c)));
  return { s: O('s'), p: O('p'), h: O('h') };
}
function botAccuse(st, s, ctx) {
  const isB = ctx.isBot && ctx.isBot(s),
    ppl = st.P.filter(q => !(ctx.isBot && ctx.isBot(q))),
    go = (a, p, h) => {
      module.exports.input(st, s, { a: 'accuse', s: a, p, h }, ctx);
      return true;
    };
  if (isB && ppl.length && ppl.every(q => (st.out || {})[q])) return go(st.sol.s, st.sol.p, st.sol.h);
  const O = opens(st, s);
  if (O.s.length !== 1 || O.p.length !== 1 || O.h.length !== 1) return false;
  if (!isB) {
    st.awayT = st.awayT || {};
    st.awayT[s] = (st.awayT[s] || 0) + 1;
    if (st.awayT[s] < 4) return false;
  }
  if (isB && ctx.rng() < byLevel(ctx, s, 0.7, 0.3, 0)) return false;
  return go(O.s[0].slice(2), O.p[0].slice(2), O.h[0].slice(2));
}
function bot(st, s, ctx) {
  const I = m => module.exports.input(st, s, m, ctx),
    r = ctx.rng,
    any = a => a[Math.floor(r() * a.length)];
  if (st.step === 'show' && st.showBy === s) {
    const S = st.sug,
      c = ['s:' + S.s, 'p:' + S.p, 'h:' + S.h].filter(k => st.hand[s].includes(k));
    return I({ a: 'show', c: c[0] });
  }
  if (st.turn !== s) return;
  if (st.step === 'roll') return I({ a: 'roll' });
  if (st.step === 'move') {
    const rc = reach(st, s);
    const w = opens(st, s).p.map(c => c.slice(2)),
      g = rc.filter(p => w.includes(p));
    return rc.length ? I({ a: 'move', p: any(g.length ? g : rc) }) : I({ a: 'move', d: 1 });
  }
  if (st.step === 'suggest') {
    const O = r() < byLevel(ctx, s, 0.5, 0.2, 0) ? { s: [], h: [] } : opens(st, s);
    return I({
      a: 'suggest',
      s: O.s.length ? any(O.s).slice(2) : SUS[Math.floor(r() * 6)][0],
      h: O.h.length ? any(O.h).slice(2) : HOW[Math.floor(r() * 6)][0],
    });
  }
  if (st.step === 'seen') {
    if (botAccuse(st, s, ctx)) return;
    return I({ a: 'done' });
  }
}
module.exports = {
  min: 2,
  max: 6,
  key: 'mystery',
  title: 'Who Stole Christmas?',
  icon: '🕵️‍♀️',
  cat: 'Holiday',
  season: 'xmas',
  blurb: "Clue at the North Pole. Visit places, suggest, see cards, and name who took Santa's sack.",
  create(ctx, o) {
    const r = ctx.rng,
      pk = a => a[Math.floor(r() * a.length)][0];
    const sol = { s: pk(SUS), p: pk(PLC), h: pk(HOW) },
      env = ['s:' + sol.s, 'p:' + sol.p, 'h:' + sol.h];
    const deck = shuffle(
        ALL.filter(k => !env.includes(k)),
        r,
      ),
      P = (ctx.players || ['p1', 'p2']).slice(0, 6);
    if (P.length <= 2)
      return {
        P: ['p1', 'p2'],
        order: ['p1', 'p2'],
        out: {},
        phase: 'play',
        sol,
        hand: { p1: deck.slice(0, 6), p2: deck.slice(6, 12), lavi: deck.slice(12) },
        turn: r() < 0.5 ? 'p1' : 'p2',
        step: 'roll',
        roll: 0,
        at: { p1: 4, p2: 12 },
        pos: { p1: null, p2: null },
        sug: null,
        shown: null,
        log: [],
        seen: { p1: {}, p2: {} },
        notes: { p1: {}, p2: {} },
        turns: 1,
        opts: o,
      };
    const OM = f => Object.fromEntries(P.map((s, i) => [s, f(s, i)])),
      hand = OM(() => []);
    deck.forEach((k, i) => hand[P[i % P.length]].push(k));
    hand.lavi = []; // dealt around the table
    const START = [4, 12, 10, 1, 7, 14]; // hallway stones spread around the loop (not on a door)
    return {
      P,
      order: P.slice(),
      out: {},
      phase: 'play',
      sol,
      hand,
      turn: P[Math.floor(r() * P.length)],
      step: 'roll',
      roll: 0,
      at: OM((s, i) => START[i]),
      pos: OM(() => null),
      sug: null,
      shown: null,
      log: [],
      seen: OM(() => ({})),
      notes: OM(() => ({})),
      turns: 1,
      opts: o,
    };
  },
  begin(st, ctx) {
    ctx.lavi(
      'talk',
      `Christmas Eve. Santa's sack is gone. Three secret cards say who, where and how.${'' /* intro */} ${ctx.names[st.turn]} goes first. Roll the die and walk to a place.`,
    );
    auto(st, ctx);
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play') return;
    if (m.a === 'note' && ALL.includes(m.k)) {
      const n = st.notes[s],
        c = n[m.k];
      if (!c) n[m.k] = 'x';
      else if (c === 'x') n[m.k] = '?';
      else delete n[m.k];
      return;
    }
    if (m.a === 'show' && st.step === 'show' && s === st.showBy) {
      const S = st.sug,
        match = ['s:' + S.s, 'p:' + S.p, 'h:' + S.h].filter(k => st.hand[s].includes(k));
      if (!match.includes(m.c)) return;
      ctx.cancel(st.oneT);
      st.shown = { from: s, card: m.c };
      st.seen[st.turn][m.c] = s;
      st.log[st.log.length - 1].from = s;
      st.step = 'seen';
      st.showBy = null;
      auto(st, ctx);
      return;
    }
    if (s !== st.turn) return;
    if (m.a === 'roll' && st.step === 'roll') {
      st.roll = 1 + Math.floor(ctx.rng() * 6);
      st.step = 'move';
      st.sug = null;
      st.shown = null;
      return;
    }
    if (m.a === 'move' && st.step === 'move') {
      if (m.p && reach(st, s).includes(m.p)) {
        st.at[s] = DOOR[m.p];
        st.pos[s] = m.p;
        st.step = 'suggest';
        return;
      }
      if (m.d === 1 || m.d === -1) {
        st.at[s] = (((st.at[s] + m.d * st.roll) % RING) + RING) % RING;
        const p = Object.keys(DOOR).find(k => DOOR[k] === st.at[s]);
        if (p && p !== st.pos[s]) {
          st.pos[s] = p;
          st.step = 'suggest';
          return;
        }
        st.pos[s] = null;
        return pass(st, ctx);
      }
      return;
    }
    if (m.a === 'suggest' && st.step === 'suggest' && SUS.some(x => x[0] === m.s) && HOW.some(x => x[0] === m.h)) {
      const S = (st.sug = { by: s, s: m.s, p: st.pos[s], h: m.h }),
        keys = ['s:' + S.s, 'p:' + S.p, 'h:' + S.h],
        o = other(s);
      st.log.push({ by: s, s: S.s, p: S.p, h: S.h, from: null });
      st.log = st.log.slice(-8);
      {
        const oo = st.order || ['p1', 'p2'],
          i = oo.indexOf(s),
          pass = []; // the first detective after you who has a match shows one (out players still show)
        for (let k = 1; k < oo.length; k++) {
          const q = oo[(i + k) % oo.length],
            has = keys.filter(c => st.hand[q].includes(c));
          if (has.length) {
            st.step = 'show';
            st.showBy = q;
            st.log[st.log.length - 1].pass = pass;
            if (has.length === 1) {
              const g = st.log.length;
              ctx.cancel(st.oneT);
              st.oneT = ctx.after(4500, () => {
                if (st.step === 'show' && st.showBy === q && st.log.length === g)
                  module.exports.input(st, q, { a: 'show', c: has[0] }, ctx);
              });
            }
            auto(st, ctx);
            return;
          }
          pass.push(q);
        }
        st.log[st.log.length - 1].pass = pass;
      }
      if (st.P.length > 2) {
        st.shown = { from: null, card: null };
        st.log[st.log.length - 1].from = 'none';
        nobody(st, s, keys);
        ctx.lavi('shock', 'Nobody can show a card. Nobody. Interesting.');
        st.step = 'seen';
        return;
      }
      const lv = keys.filter(k => st.hand.lavi.includes(k));
      if (lv.length) {
        const c = lv[Math.floor(ctx.rng() * lv.length)];
        st.shown = { from: 'lavi', card: c };
        st.seen[s][c] = 'lavi';
        st.log[st.log.length - 1].from = 'lavi';
        ctx.lavi('smug', `${ctx.names[o]} has nothing. But I do. One card, for ${ctx.names[s]}'s eyes only.`);
      } else {
        st.shown = { from: null, card: null };
        st.log[st.log.length - 1].from = 'none';
        nobody(st, s, keys);
        ctx.lavi('shock', 'Nobody can show a card. Nobody. Interesting.');
      }
      st.step = 'seen';
      return;
    }
    if (m.a === 'done' && st.step === 'seen') return pass(st, ctx);
    if (
      m.a === 'accuse' &&
      (st.step === 'suggest' || st.step === 'seen') &&
      st.pos[s] &&
      SUS.some(x => x[0] === m.s) &&
      PLC.some(x => x[0] === m.p) &&
      HOW.some(x => x[0] === m.h)
    ) {
      const ok = m.s === st.sol.s && m.p === st.sol.p && m.h === st.sol.h,
        o = other(s),
        say = `${nm('s:' + st.sol.s)}, the ${ROLES[st.sol.s]}, in the ${nm('p:' + st.sol.p)}, with ${nm('h:' + st.sol.h)}`;
      if (!ok && st.P.length > 2) {
        // wrong with 3+: you are out but still show cards; the last detective standing wins
        st.out[s] = 1;
        st.accs = (st.accs || []).concat({ by: s, s: m.s, p: m.p, h: m.h });
        ctx.lights('wrong');
        const lv = live(st);
        if (lv.length > 1) {
          ctx.lavi('sad', `Wrong, ${ctx.names[s]}. You're out of the case, but you still show cards.`);
          st.turn = s;
          return pass(st, ctx);
        }
        st.acc = { by: s, s: m.s, p: m.p, h: m.h, ok: false, win: lv[0] };
        st.phase = 'lost';
        ctx.lavi('cheer', `Wrong, ${ctx.names[s]}. ${ctx.names[lv[0]]} is the last detective standing and wins.`);
        return ctx.after(6500, () =>
          ctx.finish(lv[0], `${ctx.names[lv[0]]} was the last detective standing`, [
            { t: 'It was', v: `${nm('s:' + st.sol.s)}, ${nm('p:' + st.sol.p)}, ${nm('h:' + st.sol.h)}` },
          ]),
        );
      }
      st.acc = { by: s, s: m.s, p: m.p, h: m.h, ok, win: ok ? s : o };
      st.phase = ok ? 'solved' : 'lost';
      ctx.lights(ok ? 'win' : 'wrong');
      ctx.lavi(
        ok ? 'cheer' : 'sad',
        ok
          ? `Case closed! ${ctx.names[s]} got it. It was ${say}. The sack is back under the tree.`
          : `Wrong, ${ctx.names[s]}. ${ctx.names[o]} wins the case.` /* short */,
      );
      ctx.after(6500, () =>
        ctx.finish(
          ok ? s : o,
          ok
            ? `${ctx.names[s]} solved it in ${(n => n + (n === 1 ? ' round' : ' rounds'))(Math.ceil(st.turns / (st.P || [1, 2]).length))}`
            : `${ctx.names[s]} guessed wrong, so ${ctx.names[o]} wins`,
          [{ t: 'It was' /* ans */, v: `${nm('s:' + st.sol.s)}, ${nm('p:' + st.sol.p)}, ${nm('h:' + st.sol.h)}` }],
        ),
      );
    }
  },
  gone(st, s, ctx) {
    auto(st, ctx);
  }, // a phone that drops in the middle of its own turn starts the auto-play clock (the game waited forever)
  pub(st) {
    return {
      P: st.P || ['p1', 'p2'],
      out: st.out || {},
      accs: st.accs || [],
      showBy: st.showBy || null,
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      SUS,
      PLC,
      HOW,
      LOOKS,
      ROLES,
      turn: st.turn,
      step: st.step,
      RING,
      DOOR,
      at: st.at,
      roll: st.roll,
      reach: st.phase === 'play' && st.step === 'move' ? reach(st, st.turn) : [],
      pos: st.pos,
      sug: st.sug,
      shown: st.shown ? { from: st.shown.from } : null,
      log: st.log,
      counts: Object.fromEntries(Object.keys(st.hand).map(k => [k, st.hand[k].length])),
      acc: st.acc || null,
      sol: st.phase !== 'play' ? st.sol : null,
      hands: st.phase !== 'play' ? st.hand : null,
      round: Math.ceil(st.turns / (st.P || [1, 2]).length),
    };
  },
  priv(st, s) {
    const S = st.sug;
    return {
      hand: st.hand[s] || [],
      seen: st.seen[s] || {},
      notes: st.notes[s] || {},
      canShow:
        st.step === 'show' && s === st.showBy && S
          ? ['s:' + S.s, 'p:' + S.p, 'h:' + S.h].filter(k => st.hand[s].includes(k))
          : null,
      card: st.step === 'seen' && s === st.turn && st.shown ? st.shown.card : null,
    };
  },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["mystery"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["mystery"]=[].concat(module.exports).find(function(x){return x&&x.key==="mystery"})||module.exports})();
