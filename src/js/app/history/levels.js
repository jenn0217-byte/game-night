/* Player history: levels, crowns and the week */
function levelFromPoints(x) {
  let L = 1,
    need = 40,
    left = x;
  while (L < 50 && left >= need) {
    left -= need;
    L++;
    need = 40 + 10 * (L - 1);
  }
  return { L, into: L < 50 ? left : 0, need: L < 50 ? need : 0, title: TITLES.find(t => L >= t[0])[1] };
}
const skillOf = t => {
  const stats = compute(),
    m = stats.my[t];
  if (!m || m.n < RATED_AFTER) return null;
  return Math.round(m.r);
};
function crowns() {
  const stats = compute();
  if (stats.memo.cr) return stats.memo.cr;
  const out = (stats.memo.cr = {});
  for (const item of stats.ev) {
    if (item.g.winner === 'tie' && item.S !== 1) continue; // nobody won it: a tie, or lost together
    const mine = item.S === 1,
      r = stats.R.find(x => x.k === item.room),
      // lost to the computer or to someone else at the big screen: the other person of the room did not win it
      theirs = r && wonBy(item.g, r.o);
    const who = mine ? 'me' : theirs ? item.room : 'other';
    const cur = out[item.type];
    if (cur && cur.who === who) {
      cur.def++;
      cur.last = item.t;
    } else
      out[item.type] = {
        who,
        name: mine ? nameOf(ME()) : theirs ? r.name : item.g.vb ? 'The computer' : 'Another player',
        room: item.room,
        since: item.t,
        last: item.t,
        def: 0,
      };
  }
  return out;
}
function weekStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  const wd = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - wd);
  return date.getTime();
}
function week() {
  const stats = compute(),
    startTime = weekStart();
  if (stats.memo.wk && stats.memo.wk.t0 === startTime) return stats.memo.wk.v;
  const rows = { '#me': { who: 'me', name: nameOf(ME()), w: 0 } };
  for (const r of stats.R) rows['r:' + r.k] = { who: r.k, name: r.name, w: 0 };
  for (const item of stats.ev) {
    if (item.t < startTime) continue;
    if (item.S === 1) rows['#me'].w++;
  }
  // everyone's own wins, also the ones without me, so both phones show the same numbers
  for (const r of stats.R)
    for (const game of r.games)
      if (fin(game) && finishTimeOf(r.k, game) >= startTime && wonBy(game, r.o)) rows['r:' + r.k].w++;
  const list = Object.values(rows).sort((a, b) => b.w - a.w || (a.who === 'me' ? -1 : 1));
  let rank = 1;
  list.forEach((x, i) => {
    if (i && x.w < list[i - 1].w) rank = i + 1;
    x.rank = rank;
  });
  const mine = list.find(x => x.who === 'me');
  const v = {
    list,
    rank: mine.rank,
    wins: mine.w,
    toFirst: mine.rank === 1 ? 0 : Math.max(1, list[0].w - mine.w),
    ends: startTime + 7 * 864e5,
  };
  stats.memo.wk = { t0: startTime, v };
  return v;
}
function rivalry(k) {
  const stats = compute(),
    T = stats.roomT[k] || { w: 0, l: 0, t: 0, last: [], types: {} },
    r = stats.R.find(x => x.k === k) || { name: 'Friend' };
  const n = T.w + T.l + T.t,
    d = T.w - T.l,
    last5 = T.last.slice(-5);
  let title = 'Just getting started';
  const l3 = T.last.slice(-3);
  if (n >= 3 && l3.length === 3 && l3.every(x => x === 1)) title = 'You’re on a run 🔥';
  else if (n >= 3 && l3.length === 3 && l3.every(x => x === 0)) title = r.name + '’s on a run 👀';
  else if (n >= 10 && Math.abs(d) >= Math.max(5, n * 0.3)) title = 'Total domination';
  else if (n >= 20 && Math.abs(d) <= Math.max(2, n * 0.08)) title = 'Arch-rivals';
  else if (n >= 4 && Math.abs(d) <= 2) title = 'Neck and neck';
  else if (n >= 4) title = d > 0 ? 'You lead' : r.name + ' leads';
  return { k, name: r.name, w: T.w, l: T.l, t: T.t, n, last5, title, types: T.types };
}
const api = {
  compute,
  lvl: levelFromPoints,
  skillOf,
  crowns,
  week,
  rivalry,
  between,
  wonBy,
  isTie,
  fin,
  rooms,
  PRO,
  RATE_N: RATED_AFTER,
  level() {
    const stats = compute();
    return Object.assign(levelFromPoints(stats.xp), {
      xp: stats.xp,
      games: stats.games,
      wins: stats.wins,
      pro: Object.keys(stats.my).filter(t => stats.my[t].n >= RATED_AFTER && Math.round(stats.my[t].r) >= PRO).length,
    });
  },
  gameEv(id) {
    const stats = compute();
    return (
      stats.ev.find(e => e.id === id && e.room === (stats.R.find(r => r.act) || {}).k) ||
      stats.ev.find(e => e.id === id) ||
      null
    );
  },
  col,
  pct: x => (x && x.w + x.l + (x.t || 0) ? Math.round(((x.w + 0.5 * (x.t || 0)) / (x.w + x.l + (x.t || 0))) * 100) : 0),
};
window.PlayerStats = api;
/*
 * Arcade Coins, worked out from every finished game (nothing stored, so past games pay in and
 * nothing pays twice). Values from specs/arcade-progression-nov30.md: finish a game 10, win +5,
 * beat your own best score in a score game +15.
 */
