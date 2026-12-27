/* Made by tools/one-phone-rules.js from server/games/tvwho.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// "for tv, it should show the backs of both sides but doesn't let tv show their characters, just how many left").
// 2 players. Each phone holds its own board of 24 faces and its secret person. On your turn ask a question (from the list or
// typed), the other player answers YES or NO on their own phone, then you flip down faces. Guess right to win, wrong loses.
// The TV shows both boards from the back (faces still up), the question, the answer and the history. Never a face or a secret.
'use strict';
const CAST = [
  [50, 'Leo', [0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]],
  [51, 'Maya', [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0]],
  [52, 'Walt', [0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]],
  [53, 'Zuri', [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0]],
  [54, 'Rory', [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0]],
  [55, 'Mei', [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1]],
  [56, 'Gloria', [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0]],
  [57, 'Jack', [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]],
  [58, 'Ruby', [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0]],
  [59, 'Marcus', [0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]],
  [60, 'Skye', [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0]],
  [61, 'Frank', [0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]],
  [62, 'Lily', [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]],
  [63, 'Andre', [0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]],
  [64, 'Rosa', [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0]],
  [65, 'Tyler', [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]],
  [66, 'Imani', [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0]],
  [67, 'Hank', [0, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]],
  [68, 'Grace', [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1]],
  [69, 'Mateo', [0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]],
  [70, 'Nia', [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0]],
  [71, 'Abe', [0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]],
  [72, 'Jasmine', [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0]],
  [73, 'Charlie', [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]],
]; // [id, name, truth for each list question]
const QS = [
  'Is your person a woman?',
  'Is your person a man?',
  'Do they wear glasses?',
  'Do they wear a hat?',
  'Do they have a beard?',
  'Are they bald?',
  'Do they wear earrings?',
  'Do they have blue eyes?',
  'Do they have black hair?',
  'Do they have brown hair?',
  'Do they have blond hair?',
  'Do they have red hair?',
  'Do they have white hair?',
  'Is their hair long?',
  'Is their hair curly?',
  'Do they wear their hair in a bun?',
];
const MAXASK = 40;
const clean = t =>
  String(t || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
const other = (st, s) => st.P.find(x => x !== s);
const upN = (st, s) => 24 - Object.keys(st.down[s] || {}).length;
function shuffle(a, r) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function truth(st, s, q) {
  const c = CAST[st.cast[st.secret[s]]];
  return c && QS[q] ? !!c[2][q] : null;
}
function end(st, ctx, w, how) {
  if (st.phase === 'end') return;
  st.phase = 'end';
  st.how = how;
  ctx.cancel && ctx.cancel(st.tm);
  // honest answers check: any list question answered against the card
  st.slips = st.asked
    .filter(
      x =>
        x.a != null &&
        x.q >= 0 &&
        truth(st, other(st, x.by), x.q) !== null &&
        !!x.a !== truth(st, other(st, x.by), x.q),
    )
    .map(x => ({ by: other(st, x.by), q: x.q, a: x.a }));
  st.scores = Object.fromEntries(st.P.map(s => [s, s === w ? 1 : 0]));
  const nm = s => (ctx.names || {})[s] || s,
    sec = s => CAST[st.cast[st.secret[s]]][1];
  const asks = st.asked.filter(x => x.by === w).length,
    sum =
      how === 'right'
        ? `${nm(w)} guessed ${sec(other(st, w))} in ${asks} question${asks === 1 ? '' : 's'}`
        : `${nm(other(st, w))} guessed wrong. It was ${sec(w)}`;
  const hl =
    how === 'right' ? [{ s: w, t: 'Questions asked', v: String(st.asked.filter(x => x.by === w).length) }] : [];
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvwho',
  title: 'Guess Who?',
  icon: '🕵️',
  cat: 'Board',
  min: 2,
  max: 2,
  hideHost: true,
  blurb:
    'Two players, two hidden people. Ask yes or no questions, the other player answers on their phone, flip down faces and guess first.',
  CAST,
  QS,
  create(ctx, o) {
    const r = ctx.rng || Math.random,
      P = (ctx.players || ['p1', 'p2']).slice(0, 2);
    const cast = shuffle(
        CAST.map((c, i) => i),
        r,
      ),
      a = Math.floor(r() * 24);
    let b = Math.floor(r() * 23);
    if (b >= a) b++;
    return {
      P,
      phase: 'play',
      cast,
      secret: { [P[0]]: a, [P[1]]: b },
      down: { [P[0]]: {}, [P[1]]: {} },
      turn: P[Math.floor(r() * 2)],
      pend: null,
      asked: [],
      last: null,
      guess: null,
      scores: Object.fromEntries(P.map(s => [s, 0])),
      opts: o,
    };
  },
  input(st, s, m, ctx) {
    if (!st.P.includes(s) || st.phase !== 'play') return;
    const o = other(st, s);
    if (m.a === 'flip') {
      const i = Math.round(+m.i);
      if (i >= 0 && i < 24) {
        const d = st.down[s];
        if (d[i]) delete d[i];
        else d[i] = 1;
      }
      return;
    }
    if (m.a === 'flips' && Array.isArray(m.v)) {
      const d = {};
      m.v.slice(0, 24).forEach(i => {
        i = Math.round(+i);
        if (i >= 0 && i < 24) d[i] = 1;
      });
      st.down[s] = d;
      return;
    }
    if (m.a === 'ans') {
      const P = st.pend;
      if (!P || P.by !== o || st.turn !== s) return;
      const a = m.v ? 1 : 0;
      const x = st.asked[st.asked.length - 1];
      if (x && x.by === o && x.a == null) x.a = a;
      st.last = Object.assign({ by: o, q: P.q, a }, P.t ? { t: P.t } : {});
      st.pend = null;
      st.k = (st.k || 0) + 1;
      return;
    }
    if (st.turn !== s || st.pend) return;
    if (m.a === 'ask') {
      if (st.asked.length >= MAXASK * 2) return;
      let q = -1,
        t = null;
      if (m.txt != null) {
        t = clean(m.txt);
        if (t.length < 3) return;
        if (!/\?$/.test(t)) t += '?';
      } else {
        q = Math.round(+m.q);
        if (!QS[q] || st.asked.some(x => x.by === s && x.q === q)) return;
      }
      const x = { by: s, q, a: null };
      if (t) x.t = t;
      st.asked.push(x);
      st.pend = Object.assign({ by: s, q }, t ? { t } : {});
      st.last = null;
      st.turn = o;
      st.k = (st.k || 0) + 1;
      return;
    }
    if (m.a === 'guess') {
      const i = Math.round(+m.i);
      if (!(i >= 0 && i < 24)) return;
      const ok = i === st.secret[o];
      st.guess = { by: s, i, ok: ok ? 1 : 0 };
      end(st, ctx, ok ? s : o, ok ? 'right' : 'wrong');
    }
  },
  gone(st, s, ctx) {
    const P = st.pend;
    if (st.phase !== 'play' || !P || P.by === s || P.q < 0) return;
    const k = st.k; // the phone that should answer left: the card answers a list question
    ctx.after(15000, () => {
      if (st.phase === 'play' && st.pend === P && st.k === k && !ctx.isOn(s))
        this.input(st, s, { a: 'ans', v: truth(st, s, P.q) ? 1 : 0 }, ctx);
    });
  },
  priv(st, s) {
    return st.P.includes(s) ? { secret: st.secret[s], down: Object.keys(st.down[s] || {}).map(Number) } : null;
  },
  pub(st) {
    const fin = st.phase === 'end';
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      cast: st.cast,
      turn: st.turn,
      pend: st.pend,
      last: st.last,
      k: st.k || 0,
      asked: st.asked.map(x => Object.assign({ by: x.by, q: x.q, a: x.a }, x.t ? { t: x.t } : {})),
      up: Object.fromEntries(st.P.map(s => [s, upN(st, s)])),
      downAt: Object.fromEntries(
        st.P.map(s => [s, Object.keys(st.down[s] || {}).map(Number)]),
      ) /* positions only: the TV draws the backs */,
      guess: st.guess,
      how: st.how || null,
      secrets: fin ? st.secret : null,
      slips: fin ? st.slips : null,
      scores: st.scores,
    };
  },
  _t: { CAST, QS, truth, other },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvwho"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvwho"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvwho"})||module.exports})();
