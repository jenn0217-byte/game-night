/* Player history: one game is one row, however it was played: on two phones, on the big screen or against the computer */
const CUP_WINS = [1, 10, 25];
const gameOf = type => {
  const name = (window.Wallet ? Wallet.fam(type) : String(type)).replace(/^tv-(vb-)?/, '');
  return name === 'tvdg' ? 'dg' : name;
};
/* games where more points is a better game. In the others the points only say who won: Sorry! always ends at 4 pawns
   home, and Mini Golf has more strokes with more holes */
const SCORE_GAMES =
  'archery bluff bowl chimney derby dg hoops ornament qb skee snowman trivia tvarcade tvlaser witty ws'.split(' ');
const pointsOf = (game, seat) =>
  game.res?.[seat]?.score ?? (SCORE_GAMES.includes(gameOf(game.type)) ? game.points?.[seat] : null) ?? null;

/* game -> what all its types add up to; items = its finished games, oldest first */
function byGame() {
  const stats = compute();
  if (stats.memo.byGame) return stats.memo.byGame;
  const all = {};
  for (const item of stats.ev) {
    const key = gameOf(item.type),
      row = (all[key] ||= {
        key,
        types: [],
        items: [],
        n: 0,
        w: 0,
        l: 0,
        t: 0,
        streak: 0,
        best: 0,
        opp: {},
        cups: [],
        record: null,
      });
    if (!row.types.includes(item.type)) row.types.push(item.type);
    row.items.push(item);
    row.n++;
    row[item.S === 1 ? 'w' : item.S === 0 ? 'l' : 't']++;
    row.streak = item.S === 1 ? row.streak + 1 : 0;
    row.best = Math.max(row.best, row.streak);
    if (item.S === 1 && CUP_WINS.includes(row.w)) row.cups.push({ tier: CUP_WINS.indexOf(row.w), t: item.t });
    if (item.duel != null) {
      const against = (row.opp[item.room] ||= { w: 0, l: 0, t: 0 });
      against[{ 1: 'w', 0: 'l', 0.5: 't' }[item.duel]]++;
    }
    const seat = stats.R.find(r => r.k === item.room).seat,
      points = pointsOf(item.g, seat);
    if (typeof points === 'number' && points > (row.record ? row.record.points : 0)) row.record = { points, t: item.t };
  }
  for (const row of Object.values(all)) {
    // the skill to show is the best one: a new way to play the same game never makes it look worse
    const scored = row.types.filter(type => stats.my[type].n >= RATED_AFTER);
    row.top = scored.sort((a, b) => stats.my[b].r - stats.my[a].r)[0] || null;
    row.skill = row.top ? Math.round(stats.my[row.top].r) : null;
    row.toSkill = RATED_AFTER - Math.max(...row.types.map(type => stats.my[type].n));
    row.title = ((G[row.key] || {}).title || titleOfGame(row.types[0])).replace(/ vs the computer$/, '');
  }
  return (stats.memo.byGame = all);
}
/* who won this game last. A lost game against the computer takes no crown away, unless nobody else plays it */
function crownOf(row) {
  const held = row.types.map(type => [type, crowns()[type]]).filter(([, crown]) => crown),
    people = held.filter(([type]) => !/^tv-vb-/.test(type));
  return (people.length ? people : held).map(([, crown]) => crown).sort((a, b) => b.last - a.last)[0] || null;
}
Object.assign(api, { gameOf, byGame, crownOf });
