/* Made by tools/one-phone-rules.js from server/games/tvduo.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// five small 2-player games that were phone-only
// now on the TV too. Connect 4, Tic Tac Toe, Super Tic Tac Toe, Rock Paper Scissors, Mancala. The TV shows the board big
// the phones are the controls. A computer player fills the other seat for one person.
'use strict';
const nmOf = (ctx, s) => (ctx.names || {})[s] || s;
function base(ctx, extra) {
  const r = ctx.rng || Math.random,
    P = (ctx.players || ['p1', 'p2']).slice(0, 2);
  return Object.assign(
    {
      P,
      phase: 'play',
      turn: P[Math.floor(r() * 2)],
      k: 0,
      last: null,
      scores: Object.fromEntries(P.map(s => [s, 0])),
    },
    extra,
  );
}
const oth = (st, s) => st.P.find(x => x !== s);
function fin(st, ctx, w, sum, hl) {
  if (st.phase === 'end') return;
  st.phase = 'end';
  st.win = w;
  ctx.finish(w, sum, hl || []);
}
// the winning move stays on the board for a moment (line glows, seeds finish dropping) before the results come up
function hold(st, ctx, ms, w, sum) {
  if (st.phase !== 'play') return;
  st.phase = 'won';
  st.win = w;
  ctx.after(ms, () => fin(st, ctx, w, sum));
}
const LINES3 = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const line3 = (b, who) => LINES3.find(l => l.every(i => b[i] === who)) || null;
/* Connect 4 */
const C4W = 7,
  C4H = 6;
function c4drop(b, c) {
  for (let r = C4H - 1; r >= 0; r--) if (!b[r * C4W + c]) return r * C4W + c;
  return -1;
}
function c4win(b, i) {
  const who = b[i],
    r0 = Math.floor(i / C4W),
    c0 = i % C4W;
  for (const [dr, dc] of [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ]) {
    const cells = [i];
    for (const sg of [1, -1]) {
      let r = r0 + dr * sg,
        c = c0 + dc * sg;
      while (r >= 0 && r < C4H && c >= 0 && c < C4W && b[r * C4W + c] === who) {
        cells.push(r * C4W + c);
        r += dr * sg;
        c += dc * sg;
      }
    }
    if (cells.length >= 4) return cells;
  }
  return null;
}
const tvc4 = {
  key: 'tvc4',
  title: 'Connect 4',
  icon: '🔴',
  cat: 'Board',
  min: 2,
  max: 2,
  hideHost: true,
  blurb: 'Drop discs from your phone. Four in a row across, down or slanted wins.',
  create(ctx, o) {
    return base(ctx, { b: Array(C4W * C4H).fill(null), opts: o });
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || st.turn !== s) return;
    const c = Math.round(+m.c);
    if (!(c >= 0 && c < C4W)) return;
    if (m.a === 'aim') st.aim = c;
    if (m.a !== 'drop') return;
    const i = c4drop(st.b, c);
    if (i < 0) return;
    st.b[i] = s;
    st.aim = null;
    st.last = i;
    st.k++;
    const w = c4win(st.b, i);
    if (w) {
      st.line = w;
      st.scores[s] = 1;
      return hold(st, ctx, 3200, s, `${nmOf(ctx, s)} connects four`);
    }
    if (st.b.every(Boolean)) return hold(st, ctx, 2200, 'tie', 'The board is full. A tie');
    st.turn = oth(st, s);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      turn: st.turn,
      b: st.b,
      last: st.last,
      aim: st.aim == null ? null : st.aim,
      line: st.line || null,
      win: st.win || null,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: { c4drop, c4win, C4W, C4H },
};
/* Tic Tac Toe (best of 5, first to 3, like the phone) */
const tvttt = {
  key: 'tvttt',
  title: 'Tic Tac Toe',
  icon: '❌',
  cat: 'Board',
  min: 2,
  max: 2,
  hideHost: true,
  blurb: 'Three in a row. Best of five games, first to three. Tap your square on your phone.',
  create(ctx, o) {
    const st = base(ctx, { b: Array(9).fill(null), g: 1, wins: {}, opts: o });
    st.first = st.turn;
    st.mark = { [st.P[0]]: 'X', [st.P[1]]: 'O' };
    st.P.forEach(s => (st.wins[s] = 0));
    return st;
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || st.turn !== s || m.a !== 'mark' || st.pause) return;
    const i = Math.round(+m.i);
    if (!(i >= 0 && i < 9) || st.b[i]) return;
    st.b[i] = s;
    st.last = i;
    st.k++;
    const w = line3(st.b, s),
      full = st.b.every(Boolean);
    if (!w && !full) {
      st.turn = oth(st, s);
      return;
    }
    st.line = w;
    if (w) {
      st.wins[s]++;
      st.scores = Object.assign({}, st.wins);
    }
    st.res = w ? s : 'tie';
    const done = st.P.some(x => st.wins[x] >= 3) || st.g >= 5;
    if (done) {
      const [a, b] = st.P,
        W = st.wins[a] === st.wins[b] ? 'tie' : st.wins[a] > st.wins[b] ? a : b;
      return hold(
        st,
        ctx,
        2600,
        W,
        W === 'tie'
          ? `Tic Tac Toe ends ${st.wins[a]} to ${st.wins[b]}. A tie`
          : `${nmOf(ctx, W)} wins ${Math.max(st.wins[a], st.wins[b])} to ${Math.min(st.wins[a], st.wins[b])}`,
      );
    }
    st.pause = 1;
    ctx.after(2600, () => {
      if (st.phase !== 'play') return;
      st.g++;
      st.b = Array(9).fill(null);
      st.line = null;
      st.res = null;
      st.last = null;
      st.first = oth(st, st.first);
      st.turn = st.first;
      st.pause = 0;
      st.k++;
    });
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      turn: st.turn,
      b: st.b,
      last: st.last,
      line: st.line || null,
      g: st.g,
      wins: st.wins,
      mark: st.mark,
      win: st.win || null,
      res: st.res || null,
      pause: !!st.pause,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: { line3 },
};
/* Super Tic Tac Toe */
function uSmall(st, b) {
  const sb = st.b.slice(b * 9, b * 9 + 9);
  for (const s of st.P) if (line3(sb, s)) return s;
  return sb.every(Boolean) ? 'tie' : null;
}
function uLegal(st) {
  const all = [];
  for (let b = 0; b < 9; b++) {
    if (st.sw[b]) continue;
    if (st.nb != null && st.nb !== b) continue;
    for (let c = 0; c < 9; c++) if (!st.b[b * 9 + c]) all.push(b * 9 + c);
  }
  return all;
}
const tvuttt = {
  key: 'tvuttt',
  title: 'Super Tic Tac Toe',
  icon: '#️⃣',
  cat: 'Board',
  min: 2,
  max: 2,
  hideHost: true,
  blurb: 'Nine boards in one. Where you play sends the other player to that board. Win three boards in a row.',
  create(ctx, o) {
    const st = base(ctx, { b: Array(81).fill(null), sw: Array(9).fill(null), nb: null, opts: o });
    st.mark = { [st.P[0]]: 'X', [st.P[1]]: 'O' };
    return st;
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || st.turn !== s || m.a !== 'mark') return;
    const i = Math.round(+m.i);
    if (!uLegal(st).includes(i)) return;
    st.b[i] = s;
    st.last = i;
    st.k++;
    const b = Math.floor(i / 9),
      c = i % 9;
    st.sw[b] = uSmall(st, b);
    const big = line3(st.sw, s);
    if (big) {
      st.line = big;
      st.scores[s] = st.sw.filter(x => x === s).length;
      return hold(st, ctx, 3000, s, `${nmOf(ctx, s)} wins three boards in a row`);
    }
    st.P.forEach(x => (st.scores[x] = st.sw.filter(y => y === x).length));
    st.nb = st.sw[c] ? null : c;
    st.turn = oth(st, s);
    if (!uLegal(st).length) {
      const [a, z] = st.P,
        na = st.scores[a],
        nz = st.scores[z],
        W = na === nz ? 'tie' : na > nz ? a : z;
      return hold(
        st,
        ctx,
        2400,
        W,
        W === 'tie' ? 'No moves left. A tie' : `No moves left. ${nmOf(ctx, W)} won more boards`,
      );
    }
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      turn: st.turn,
      b: st.b,
      sw: st.sw,
      nb: st.nb,
      last: st.last,
      line: st.line || null,
      win: st.win || null,
      mark: st.mark,
      k: st.k,
      scores: st.scores,
      podSub: st.over ? 'Score = small boards won' : undefined /* nrbugs-uttt */,
    };
  },
  _t: { uLegal, uSmall },
};
/* Rock Paper Scissors (first to 3) */
const BEATS = { r: 's', p: 'r', s: 'p' };
const tvrps = {
  key: 'tvrps',
  title: 'Rock Paper Scissors',
  icon: '✊',
  cat: 'Party',
  min: 2,
  max: 2,
  hideHost: true,
  blurb: 'Pick in secret on your phone, then the TV shows both hands. First to three wins.',
  create(ctx, o) {
    const st = base(ctx, { rd: 1, pick: {}, wins: {}, show: null, opts: o });
    st.P.forEach(s => (st.wins[s] = 0));
    st.dl = Date.now() + 20000;
    return st;
  },
  begin(st, ctx) {
    if (st.begun) return;
    st.begun = 1;
    st.dl = Date.now() + 20000;
    st.tm = ctx.after(20000, () => tvrps._t.reveal(st, ctx));
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || st.show || m.a !== 'pick' || !BEATS[m.v] || st.pick[s]) return;
    st.pick[s] = m.v;
    st.k++;
    if (st.P.every(x => st.pick[x])) {
      ctx.cancel(st.tm);
      st.tm = ctx.after(600, () => tvrps._t.reveal(st, ctx));
    }
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      rd: st.rd,
      wins: st.wins,
      locked: Object.fromEntries(st.P.map(s => [s, !!st.pick[s]])),
      show: st.show,
      at: st.at || 0,
      dl: st.dl,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: {
    reveal(st, ctx) {
      if (st.phase !== 'play' || st.show) return;
      const r = ctx.rng || Math.random,
        K = Object.keys(BEATS);
      st.P.forEach(s => {
        if (!st.pick[s]) st.pick[s] = K[Math.floor(r() * 3)];
      });
      const [a, b] = st.P,
        pa = st.pick[a],
        pb = st.pick[b],
        w = pa === pb ? null : BEATS[pa] === pb ? a : b;
      if (w) st.wins[w]++;
      st.scores = Object.assign({}, st.wins);
      st.show = { [a]: pa, [b]: pb, w };
      st.k++;
      st.at = Date.now() + 1900;
      if (w && st.wins[w] >= 3) {
        ctx.after(4700, () => fin(st, ctx, w, `${nmOf(ctx, w)} wins ${st.wins[w]} to ${st.wins[oth(st, w)]}`));
        return;
      }
      ctx.after(4800, () => {
        if (st.phase !== 'play') return;
        st.rd++;
        st.pick = {};
        st.show = null;
        st.k++;
        st.dl = Date.now() + 20000;
        ctx.cancel(st.tm);
        st.tm = ctx.after(20000, () => tvrps._t.reveal(st, ctx));
      });
    },
    BEATS,
  },
};
/* Mancala (Kalah, 4 seeds) */
// pits 0-5 = first player's row, 6 = their store; 7-12 = second player's row, 13 = their store
function mSow(b, side, pit) {
  b = b.slice();
  const own = side ? 13 : 6,
    skip = side ? 6 : 13;
  let i = (side ? 7 : 0) + pit,
    n = b[i];
  if (!n) return null;
  b[i] = 0;
  let cap = 0;
  while (n) {
    i = (i + 1) % 14;
    if (i === skip) continue;
    b[i]++;
    n--;
  }
  const mine = side ? i >= 7 && i <= 12 : i >= 0 && i <= 5;
  if (mine && b[i] === 1 && b[12 - i] > 0) {
    cap = b[12 - i] + 1;
    b[own] += cap;
    b[i] = 0;
    b[12 - i] = 0;
  }
  return { b, again: i === own, cap, end: i };
}
function mDone(b) {
  return b.slice(0, 6).every(x => !x) || b.slice(7, 13).every(x => !x);
}
const tvmanc = {
  key: 'tvmanc',
  title: 'Mancala',
  icon: '🫘',
  cat: 'Board',
  min: 2,
  max: 2,
  hideHost: true,
  blurb:
    'Scoop the seeds from one of your pits and drop one in each pit along the way. End in your store for another turn.',
  create(ctx, o) {
    const st = base(ctx, { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], opts: o });
    return st;
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || st.turn !== s || m.a !== 'sow') return;
    const side = st.P.indexOf(s),
      pit = Math.round(+m.i);
    if (!(pit >= 0 && pit < 6)) return;
    const r = mSow(st.b, side, pit);
    if (!r) return;
    const n0 = st.b[(side ? 7 : 0) + pit];
    st.b = r.b;
    st.last = { by: s, pit, n: n0, end: r.end, again: r.again, cap: r.cap };
    st.k++;
    st.scores = { [st.P[0]]: st.b[6], [st.P[1]]: st.b[13] };
    if (mDone(st.b)) {
      for (let i = 0; i < 6; i++) {
        st.b[6] += st.b[i];
        st.b[i] = 0;
        st.b[13] += st.b[7 + i];
        st.b[7 + i] = 0;
      }
      st.scores = { [st.P[0]]: st.b[6], [st.P[1]]: st.b[13] };
      const [a, z] = st.P,
        W = st.b[6] === st.b[13] ? 'tie' : st.b[6] > st.b[13] ? a : z;
      return hold(
        st,
        ctx,
        3400 + n0 * 190,
        W,
        W === 'tie'
          ? `Mancala ends ${st.b[6]} to ${st.b[13]}. A tie`
          : `${nmOf(ctx, W)} wins Mancala ${Math.max(st.b[6], st.b[13])} to ${Math.min(st.b[6], st.b[13])}`,
      );
    }
    if (!r.again) st.turn = oth(st, s);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      turn: st.turn,
      b: st.b,
      last: st.last,
      win: st.win || null,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: { mSow, mDone },
};
module.exports = [tvc4, tvttt, tvuttt, tvrps, tvmanc];

(window.TV3D_MODS=window.TV3D_MODS||{})["tvduo"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvuttt"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvuttt"})||module.exports})();
