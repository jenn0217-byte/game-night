/* Mini Golf: the score, and which putts this phone has seen */
/* game state helpers */
const golfHolesIn = game => game.n || 5;
const golfTotal = (game, p) => ((game.card && game.card[p]) || []).reduce((a, b) => a + (+b || 0), 0);
const golfSeen = id => {
  return Saved.get('gn-golf2-seen-' + id + '-' + me);
};
const golfPlayKey = previous =>
  previous ? previous.by + ':' + previous.hole + ':' + (previous.shots || []).length : '';
/*
 * rules: each player plays the holes in order and may be at most one hole ahead. When both have
 * finished a hole, each phone shows "Hole n/N" then both balls replayed together.
 */
const golfHolesDone = (game, p) => ((game.card || {})[p] || []).length;
const canPutt = (game, p) =>
  game.status === 'active' &&
  golfHolesDone(game, p) < golfHolesIn(game) &&
  golfHolesDone(game, p) <= golfHolesDone(game, other(p));
const currentGolfRun = (game, p) => {
  const D = golfHolesDone(game, p),
    r = game['r_' + p];
  if (r && r.hole === D) return r;
  const o = game.run;
  return o && o.by === p && o.hole === D ? o : null;
};
const golfLog = (game, p, hole) => {
  const l = game.log && game.log[p] && game.log[p][hole];
  if (l) return l;
  const previous = game.prev;
  return previous && previous.by === p && previous.hole === hole ? previous : null;
};
const golfSum = (game, p, k) => ((game.card || {})[p] || []).slice(0, k).reduce((a, b) => a + (+b || 0), 0);
function golfSeenHole(game) {
  return Math.max(-1, golfSeenHoleSaved(game));
}
function golfSeenHoleSaved(game) {
  const J = Math.min(golfHolesDone(game, me), golfHolesDone(game, other(me)));
  let v = null;
  attempt(() => (v = Saved.get('gn-golf3-seenj-' + game.id + '-' + me)));
  if (v != null && !isNaN(+v)) return Math.max(+v, J - 2);
  /* older game or new phone: only the latest finished hole can still be unseen */
  const previous = game.prev;
  if (
    !game.log &&
    previous &&
    previous.by !== me &&
    golfPlayKey(previous) !== golfSeen(game.id) &&
    previous.hole === J - 1
  )
    return J - 2;
  return game.log ? J - 2 : J - 1;
}
const setGolfSeenHole = (game, hole) => {
  attempt(() => Saved.set('gn-golf3-seenj-' + game.id + '-' + me, String(hole)));
};
/* badges: your strokes so far; theirs only for holes you have watched */
const golfShown = game => {
  const opponent = other(me),
    r = currentGolfRun(game, me),
    sj = golfSeenHole(game);
  return { [me]: golfTotal(game, me) + ((r && r.n) || 0), [opponent]: golfSum(game, opponent, sj + 1) };
};
const golfWindmills = (game, hole) => {
  const h = golfHole((game.holes || [])[hole]),
    grid = golfHoleGeometry(h),
    r = currentGolfRun(game, me);
  const m = r && r.hole === hole && r.ma;
  return grid.mills.map((mill, i) => (m && m[i] != null ? m[i] : mill.a0));
};
