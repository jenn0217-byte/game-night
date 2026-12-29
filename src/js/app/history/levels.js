/* Player history: levels, crowns and the week */
function lvl(x) {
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
  const c = compute(),
    m = c.my[t];
  if (!m || m.n < RATE_N) return null;
  return Math.round(m.r);
};
function crowns() {
  const c = compute();
  if (c.memo.cr) return c.memo.cr;
  const out = (c.memo.cr = {});
  for (const e of c.ev) {
    if (e.S === 0.5) continue;
    const mine = e.S === 1,
      r = c.R.find(x => x.k === e.room),
      // lost to the computer or to someone else at the big screen: the other person of the room did not win it
      theirs = r && wonBy(e.g, r.o);
    const who = mine ? 'me' : theirs ? e.room : 'other';
    const cur = out[e.type];
    if (cur && cur.who === who) {
      cur.def++;
      cur.last = e.t;
    } else
      out[e.type] = {
        who,
        name: mine ? nameOf(ME()) : theirs ? r.name : e.g.vb ? 'The computer' : 'Another player',
        room: e.room,
        since: e.t,
        last: e.t,
        def: 0,
      };
  }
  return out;
}
function weekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const wd = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - wd);
  return d.getTime();
}
function week() {
  const c = compute(),
    t0 = weekStart();
  if (c.memo.wk && c.memo.wk.t0 === t0) return c.memo.wk.v;
  const rows = { '#me': { who: 'me', name: nameOf(ME()), w: 0 } };
  for (const r of c.R) rows['r:' + r.k] = { who: r.k, name: r.name, w: 0 };
  for (const e of c.ev) {
    if (e.t < t0) continue;
    if (e.S === 1) rows['#me'].w++;
  }
  // everyone's own wins, also the ones without me, so both phones show the same numbers
  for (const r of c.R) for (const g of r.games) if (fin(g) && ftOf(r.k, g) >= t0 && wonBy(g, r.o)) rows['r:' + r.k].w++;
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
    ends: t0 + 7 * 864e5,
  };
  c.memo.wk = { t0, v };
  return v;
}
function rivalry(k) {
  const c = compute(),
    T = c.roomT[k] || { w: 0, l: 0, t: 0, last: [], types: {} },
    r = c.R.find(x => x.k === k) || { name: 'Friend' };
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
  lvl,
  skillOf,
  crowns,
  week,
  rivalry,
  between,
  wonBy,
  fin,
  rooms,
  PRO,
  RATE_N,
  level() {
    const c = compute();
    return Object.assign(lvl(c.xp), {
      xp: c.xp,
      games: c.games,
      wins: c.wins,
      pro: Object.keys(c.my).filter(t => c.my[t].n >= RATE_N && Math.round(c.my[t].r) >= PRO).length,
    });
  },
  gameEv(id) {
    const c = compute();
    return (
      c.ev.find(e => e.id === id && e.room === (c.R.find(r => r.act) || {}).k) || c.ev.find(e => e.id === id) || null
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
