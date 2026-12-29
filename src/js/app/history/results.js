/* Player history: what every finished game adds up to */
const START = 500,
  PRO = 1000,
  RATE_N = 3,
  KP = 64,
  KN = 24,
  BONUS = 10,
  BONUS_N = 20,
  LOSSMAX = -1,
  D = 1000,
  CAP = 1999;
const TITLES = [
  [40, 'Legend'],
  [25, 'Champ'],
  [15, 'Star'],
  [5, 'Regular'],
  [1, 'Rookie'],
];
const PAL = [
  '#2F7BFF',
  '#1F9A5E',
  '#7B5CFF',
  '#DD6A1C',
  '#E03A5A',
  '#0E87A8',
  '#C93F92',
  '#8A6BE0',
  '#B87800',
  '#2F8550',
];
const CMAP = {
  bowl: '#2F7BFF',
  golf: '#1F9A5E',
  hoops: '#DD6A1C',
  cup: '#E03A5A',
  pool: '#0E87A8',
  archery: '#8A6BE0',
  kart: '#7B5CFF',
  dance: '#C93F92',
  clue: '#7B5CFF',
  c4: '#0E8C7F',
  ttt: '#B87800',
  uttt: '#B87800',
  mancala: '#B9772E',
  life: '#1F9A5E',
  race: '#E03A5A',
  mtrain: '#2F8550',
  dots: '#0E87A8',
  chess: '#5B6478',
  checkers: '#E5484D',
  ws: '#0E87A8',
  hang: '#C93F92',
  wordle: '#1F9A5E',
  xword: '#8A6BE0',
  bb: '#4A6CF7',
  diner: '#DD6A1C',
  sb: '#0E87A8',
  dg: '#2F8550',
};
const col = k => {
  if (CMAP[k]) return CMAP[k];
  let h = 0;
  for (const c of String(k)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PAL[h % PAL.length];
};
const otherS = p => (p === 'p1' ? 'p2' : 'p1');
/* practice solo flips me on every hand-off: stats always speak for the real seat */
const ME = () => {
  try {
    if (typeof practice !== 'undefined' && practice) {
      const r = (PPL.rooms || []).find(x => x.k === window.FAMILY_ROOM);
      if (r && r.seat) return r.seat;
      const s = Saved.get('gn2-real-me');
      if (s === 'p1' || s === 'p2') return s;
    }
  } catch (e) {
    report(e);
  }
  return me;
};
// TV games count too
const fin = g =>
  g &&
  (G[g.type] || (g.tv && typeof g.title === 'string' && /^tv-/.test(g.type))) &&
  g.status === 'done' &&
  (g.winner === 'p1' || g.winner === 'p2' || g.winner === 'tie' || (g.tv && g.winner === 'other'));
/* every room this phone knows, with my seat there and the other person's name */
function rooms() {
  const out = [],
    seen = new Set();
  attempt(() => {
    for (const r of PPL.rooms || []) {
      const act = r.k === window.FAMILY_ROOM,
        S = act ? null : PPL.sum[r.k];
      if (seen.has(r.k)) continue;
      // practice solo swaps games/me for bot games: use the room's real games and seat
      const pr = act && typeof practice !== 'undefined' && practice && store.remote;
      const gs = act ? (pr ? store.remote : games) : (S && S.games) || [];
      const seat = act ? (pr ? r.seat || me : me) : (S && S.seat) || r.seat;
      if (!seat) continue;
      const o = otherS(seat);
      const name = act ? nameOf(o) : (S && S.names && S.names[o]) || r.with || 'Friend';
      out.push({ k: r.k, act, seat, o, name, games: gs });
      seen.add(r.k);
    }
  });
  if (!out.some(r => r.act) && me)
    out.unshift({
      k: window.FAMILY_ROOM || 'here',
      act: true,
      seat: me,
      o: otherS(me),
      name: nameOf(otherS(me)),
      games,
    });
  return out;
}
/*
 * How a game ended between the two people of a room, seen from one seat: 1 won, 0 lost, 0.5 a tie. Nothing (null) when
 * they did not play against each other: against the computer, as one team, only one of them there, or someone else won.
 */
function between(g, seat) {
  const o = otherS(seat);
  if (g.vb || g.hu1 || g.coop || /^tv-vb-/.test(g.type)) return null;
  if (g.tv && Array.isArray(g.pl) && !(g.pl.includes(seat) && g.pl.includes(o))) return null;
  return { [seat]: 1, [o]: 0, tie: 0.5 }[g.winner] ?? null;
}
/* did this seat win? A game won as one team is a win for both */
const wonBy = (g, seat) =>
  !(g.tv && Array.isArray(g.pl) && !g.pl.includes(seat)) && (g.coop ? g.coop === 'win' : g.winner === seat);
let C = null,
  CK = '';
/* history order every phone agrees on: finishedAt (written when a game ends, below), else createdAt; ties broken by id */
const ftOf = (k, g) => g.finishedAt || g.createdAt || g.updatedAt || 0;
attempt(() => {
  const u0 = store.update;
  store.update = function (id, patch) {
    attempt(() => {
      if (patch && patch.status === 'done' && patch.finishedAt == null) {
        const g = games.find(x => x.id === id);
        if (!g || g.status !== 'done') patch = Object.assign({}, patch, { finishedAt: now() });
      }
    });
    return u0.apply(this, arguments.length > 1 ? [id, patch, ...[].slice.call(arguments, 2)] : arguments);
  };
});
/* cache key: names plus finished games only (count, winners and ids), so moves in live games don't force a recompute */
function sig(R) {
  let h = me + '|';
  attempt(() => (h += nameOf(ME()) + '|'));
  for (const r of R) {
    let n = 0,
      x = 0;
    for (const g of r.games) {
      if (!fin(g)) continue;
      n++;
      const id = g.id + g.winner + (g.finishedAt || '');
      for (let i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) | 0;
    }
    h += r.k + ':' + r.seat + ':' + r.name + ':' + n + ':' + x + '|';
  }
  return h;
}
function compute() {
  const R = rooms(),
    k0 = sig(R);
  if (C && k0 === CK) return C;
  CK = k0;
  const ev = [],
    ids = new Set();
  for (const r of R)
    for (const g of r.games) {
      const key = r.k + '/' + g.id;
      if (!fin(g) || ids.has(key)) continue;
      if (g.tv) {
        if (Array.isArray(g.pl) && !g.pl.includes(r.seat)) continue;
        (window.tvTitles = window.tvTitles || {})[g.type] = g.title;
      }
      ids.add(key);
      const S =
        g.tv && g.coop === 'win'
          ? 1
          : g.tv && g.coop === 'lose'
            ? 0
            : g.winner === 'tie'
              ? 0.5
              : g.winner === r.seat
                ? 1
                : 0;
      ev.push({ id: g.id, t: ftOf(r.k, g), type: g.type, room: r.k, S, g });
    }
  ev.sort(
    (a, b) => a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) || (a.room < b.room ? -1 : a.room > b.room ? 1 : 0),
  );
  const my = {},
    opp = {},
    hist = {},
    per = {},
    roomT = {};
  let xp = 0,
    games_ = 0,
    wins = 0,
    ties = 0;
  const rk = (m, k) => m[k] || (m[k] = { r: START, n: 0 });
  for (const e of ev) {
    const M = rk(my, e.type),
      O = rk(opp[e.room] || (opp[e.room] = {}), e.type);
    const E = 1 / (1 + Math.pow(10, (O.r - M.r) / D)),
      before = M.r;
    let d = (M.n < 5 ? KP : KN) * (e.S - E) + (M.n < BONUS_N ? BONUS : 0);
    if (e.S === 0) d = Math.min(d, LOSSMAX);
    let od = (O.n < 5 ? KP : KN) * (1 - e.S - (1 - E)) + (O.n < BONUS_N ? BONUS : 0);
    if (e.S === 1) od = Math.min(od, LOSSMAX);
    const soft = (r, x) => (x > 0 && r > PRO ? x * Math.max(0.08, 1 - (r - PRO) / 1000) : x);
    // soft cap: gains shrink above Pro, so skill tops out near 2,000
    d = soft(M.r, d);
    od = soft(O.r, od);
    M.r = Math.min(CAP, Math.max(0, M.r + d));
    M.n++;
    O.r = Math.min(CAP, Math.max(0, O.r + od));
    O.n++;
    e.before = Math.round(before);
    e.after = Math.round(M.r);
    e.n = M.n;
    e.run = 0;
    e.hi = (hist[e.type] || (hist[e.type] = [])).push(e) - 1;
    const P = per[e.type] || (per[e.type] = { n: 0, w: 0, l: 0, t: 0, cur: 0, best: 0, opp: {} });
    P.n++;
    if (e.S === 1) {
      P.w++;
      P.cur++;
      P.best = Math.max(P.best, P.cur);
      e.run = P.cur;
    } else if (e.S === 0) {
      P.l++;
      P.cur = 0;
    } else {
      P.t++;
      P.cur = 0;
    }
    /* against the other person of that room */
    e.duel = between(e.g, R.find(r => r.k === e.room).seat);
    if (e.duel != null) {
      const how = { 1: 'w', 0: 'l', 0.5: 't' }[e.duel],
        PO = P.opp[e.room] || (P.opp[e.room] = { w: 0, l: 0, t: 0 }),
        RT = roomT[e.room] || (roomT[e.room] = { w: 0, l: 0, t: 0, last: [], types: {} }),
        TT = RT.types[e.type] || (RT.types[e.type] = { w: 0, l: 0, t: 0 });
      PO[how]++;
      RT[how]++;
      TT[how]++;
      RT.last.push(e.duel);
    }
    e.xpBefore = xp;
    xp += 10 + (e.S === 1 ? 10 : e.S === 0.5 ? 5 : 0);
    e.xpAfter = xp;
    games_++;
    if (e.S === 1) wins++;
    if (e.S === 0.5) ties++;
  }
  C = { R, ev, my, opp, hist, per, roomT, xp, games: games_, wins, ties, memo: {} };
  return C;
}
/* levels: 40 XP for level 1 -> 2, ten more for each level after, top is 50 */
