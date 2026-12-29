/* Player history: what every finished game adds up to */
const START = 500,
  PRO = 1000,
  RATED_AFTER = 3,
  RATING_STEP = 64,
  RATING_STEP_LATER = 24,
  BONUS = 10,
  BONUS_GAMES = 20,
  MAX_LOSS = -1,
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
const CHART_COLORS = {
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
  if (CHART_COLORS[k]) return CHART_COLORS[k];
  let h = 0;
  for (const c of String(k)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PAL[h % PAL.length];
};
const otherSeat = seat => (seat === 'p1' ? 'p2' : 'p1');
/* practice solo flips me on every hand-off: stats always speak for the real seat */
const ME = () => {
  try {
    if (typeof practice !== 'undefined' && practice) {
      const room = (peopleStore.rooms || []).find(room => room.k === window.FAMILY_ROOM);
      if (room && room.seat) return room.seat;
      const s = Saved.get('gn2-real-me');
      if (s === 'p1' || s === 'p2') return s;
    }
  } catch (error) {
    report(error);
  }
  return me;
};
// TV games count too
const fin = game =>
  game &&
  (G[game.type] || (game.tv && typeof game.title === 'string' && /^tv-/.test(game.type))) &&
  game.status === 'done' &&
  (game.winner === 'p1' || game.winner === 'p2' || game.winner === 'tie' || (game.tv && game.winner === 'other'));
/* every room this phone knows, with my seat there and the other person's name */
function rooms() {
  const out = [],
    seen = new Set();
  attempt(() => {
    for (const room of peopleStore.rooms || []) {
      const act = room.k === window.FAMILY_ROOM,
        state = act ? null : peopleStore.sum[room.k];
      if (seen.has(room.k)) continue;
      // practice solo swaps games/me for bot games: use the room's real games and seat
      const remote = act && typeof practice !== 'undefined' && practice && store.remote;
      const gs = act ? (remote ? store.remote : games) : (state && state.games) || [];
      const seat = act ? (remote ? room.seat || me : me) : (state && state.seat) || room.seat;
      if (!seat) continue;
      const o = otherSeat(seat);
      const name = act ? nameOf(o) : (state && state.names && state.names[o]) || room.with || 'Friend';
      out.push({ k: room.k, act, seat, o, name, games: gs });
      seen.add(room.k);
    }
  });
  if (!out.some(r => r.act) && me)
    out.unshift({
      k: window.FAMILY_ROOM || 'here',
      act: true,
      seat: me,
      o: otherSeat(me),
      name: nameOf(otherSeat(me)),
      games,
    });
  return out;
}
/* a tie at the top is only a tie for the players in `first`; without that list everybody ties */
const isTie = (game, seat) =>
  game.winner === 'tie' && !game.coop && (!Array.isArray(game.first) || game.first.includes(seat));
/*
 * How a game ended between the two people of a room, seen from one seat: 1 won, 0 lost, 0.5 a tie. Nothing (null) when
 * they did not play against each other: against the computer, as one team, only one of them there, or someone else won.
 */
function between(game, seat) {
  const o = otherSeat(seat);
  if (game.vb || game.hu1 || game.coop || /^tv-vb-/.test(game.type)) return null;
  if (game.tv && Array.isArray(game.pl) && !(game.pl.includes(seat) && game.pl.includes(o))) return null;
  if (game.winner === 'tie' && Array.isArray(game.first)) {
    const mine = game.first.includes(seat),
      theirs = game.first.includes(o);
    return mine && theirs ? 0.5 : mine ? 1 : theirs ? 0 : null;
  }
  return { [seat]: 1, [o]: 0, tie: 0.5 }[game.winner] ?? null;
}
/* did this seat win? A game won as one team is a win for both */
const wonBy = (game, seat) =>
  !(game.tv && Array.isArray(game.pl) && !game.pl.includes(seat)) &&
  (game.coop ? game.coop === 'win' : game.winner === seat);
let C = null,
  historyKey = '';
/* history order every phone agrees on: finishedAt (written when a game ends, below), else createdAt; ties broken by id */
const finishTimeOf = (k, game) => game.finishedAt || game.createdAt || game.updatedAt || 0;
attempt(() => {
  const update = store.update;
  store.update = function (id, patch) {
    attempt(() => {
      if (patch && patch.status === 'done' && patch.finishedAt == null) {
        const game = games.find(game => game.id === id);
        if (!game || game.status !== 'done') patch = Object.assign({}, patch, { finishedAt: now() });
      }
    });
    return update.apply(this, arguments.length > 1 ? [id, patch, ...[].slice.call(arguments, 2)] : arguments);
  };
});
/* cache key: names plus finished games only (count, winners and ids), so moves in live games don't force a recompute */
function sig(R) {
  let h = me + '|';
  attempt(() => (h += nameOf(ME()) + '|'));
  for (const r of R) {
    let n = 0,
      x = 0;
    for (const game of r.games) {
      if (!fin(game)) continue;
      n++;
      const id = game.id + game.winner + (game.finishedAt || '');
      for (let i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) | 0;
    }
    h += r.k + ':' + r.seat + ':' + r.name + ':' + n + ':' + x + '|';
  }
  return h;
}
function compute() {
  const R = rooms(),
    k0 = sig(R);
  if (C && k0 === historyKey) return C;
  historyKey = k0;
  const ev = [],
    ids = new Set();
  for (const r of R)
    for (const game of r.games) {
      const key = r.k + '/' + game.id;
      if (!fin(game) || ids.has(key)) continue;
      if (game.tv) {
        if (Array.isArray(game.pl) && !game.pl.includes(r.seat)) continue;
        (window.tvTitles = window.tvTitles || {})[game.type] = game.title;
      }
      ids.add(key);
      const S =
        game.tv && game.coop === 'win'
          ? 1
          : game.tv && game.coop === 'lose'
            ? 0
            : isTie(game, r.seat)
              ? 0.5
              : game.winner === r.seat
                ? 1
                : 0;
      ev.push({ id: game.id, t: finishTimeOf(r.k, game), type: game.type, room: r.k, S, g: game });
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
  for (const item of ev) {
    const mine = rk(my, item.type),
      theirs = rk(opp[item.room] || (opp[item.room] = {}), item.type);
    const E = 1 / (1 + Math.pow(10, (theirs.r - mine.r) / D)),
      before = mine.r;
    let delta = (mine.n < 5 ? RATING_STEP : RATING_STEP_LATER) * (item.S - E) + (mine.n < BONUS_GAMES ? BONUS : 0);
    if (item.S === 0) delta = Math.min(delta, MAX_LOSS);
    let theirDelta =
      (theirs.n < 5 ? RATING_STEP : RATING_STEP_LATER) * (1 - item.S - (1 - E)) + (theirs.n < BONUS_GAMES ? BONUS : 0);
    if (item.S === 1) theirDelta = Math.min(theirDelta, MAX_LOSS);
    const soft = (r, x) => (x > 0 && r > PRO ? x * Math.max(0.08, 1 - (r - PRO) / 1000) : x);
    // soft cap: gains shrink above Pro, so skill tops out near 2,000
    delta = soft(mine.r, delta);
    theirDelta = soft(theirs.r, theirDelta);
    mine.r = Math.min(CAP, Math.max(0, mine.r + delta));
    mine.n++;
    theirs.r = Math.min(CAP, Math.max(0, theirs.r + theirDelta));
    theirs.n++;
    item.before = Math.round(before);
    item.after = Math.round(mine.r);
    item.n = mine.n;
    item.run = 0;
    item.hi = (hist[item.type] || (hist[item.type] = [])).push(item) - 1;
    const perGame = per[item.type] || (per[item.type] = { n: 0, w: 0, l: 0, t: 0, cur: 0, best: 0, opp: {} });
    perGame.n++;
    if (item.S === 1) {
      perGame.w++;
      perGame.cur++;
      perGame.best = Math.max(perGame.best, perGame.cur);
      item.run = perGame.cur;
    } else if (item.S === 0) {
      perGame.l++;
      perGame.cur = 0;
    } else {
      perGame.t++;
      perGame.cur = 0;
    }
    /* against the other person of that room */
    item.duel = between(item.g, R.find(r => r.k === item.room).seat);
    if (item.duel != null) {
      const how = { 1: 'w', 0: 'l', 0.5: 't' }[item.duel],
        PO = perGame.opp[item.room] || (perGame.opp[item.room] = { w: 0, l: 0, t: 0 }),
        roomTotal = roomT[item.room] || (roomT[item.room] = { w: 0, l: 0, t: 0, last: [], types: {} }),
        type = roomTotal.types[item.type] || (roomTotal.types[item.type] = { w: 0, l: 0, t: 0 });
      PO[how]++;
      roomTotal[how]++;
      type[how]++;
      roomTotal.last.push(item.duel);
    }
    item.xpBefore = xp;
    xp += 10 + (item.S === 1 ? 10 : item.S === 0.5 ? 5 : 0);
    item.xpAfter = xp;
    games_++;
    if (item.S === 1) wins++;
    if (item.S === 0.5) ties++;
  }
  C = { R, ev, my, opp, hist, per, roomT, xp, games: games_, wins, ties, memo: {} };
  return C;
}
/* levels: 40 XP for level 1 -> 2, ten more for each level after, top is 50 */
