/* Mini Golf: the score, and which putts this phone has seen */
/* game state helpers */
const mgN = game => game.n || 5;
const mgTot = (game, p) => ((game.card && game.card[p]) || []).reduce((a, b) => a + (+b || 0), 0);
const mgSeen = id => {
  return Saved.get('gn-golf2-seen-' + id + '-' + me);
};
const mgPlayKey = previous => (previous ? previous.by + ':' + previous.hole + ':' + (previous.shots || []).length : '');
/*
 * rules: each player plays the holes in order and may be at most one hole ahead. When both have
 * finished a hole, each phone shows "Hole n/N" then both balls replayed together.
 */
const mgDone = (game, p) => ((game.card || {})[p] || []).length;
const mgCan = (game, p) =>
  game.status === 'active' && mgDone(game, p) < mgN(game) && mgDone(game, p) <= mgDone(game, other(p));
const mgRun = (game, p) => {
  const D = mgDone(game, p),
    r = game['r_' + p];
  if (r && r.hole === D) return r;
  const o = game.run;
  return o && o.by === p && o.hole === D ? o : null;
};
const mgLog = (game, p, hole) => {
  const l = game.log && game.log[p] && game.log[p][hole];
  if (l) return l;
  const previous = game.prev;
  return previous && previous.by === p && previous.hole === hole ? previous : null;
};
const mgSum = (game, p, k) => ((game.card || {})[p] || []).slice(0, k).reduce((a, b) => a + (+b || 0), 0);
function mgSeenJ(game) {
  return Math.max(-1, mgSeenJ0(game));
}
function mgSeenJ0(game) {
  const J = Math.min(mgDone(game, me), mgDone(game, other(me)));
  let v = null;
  attempt(() => (v = Saved.get('gn-golf3-seenj-' + game.id + '-' + me)));
  if (v != null && !isNaN(+v)) return Math.max(+v, J - 2);
  /* older game or new phone: only the latest finished hole can still be unseen */
  const previous = game.prev;
  if (!game.log && previous && previous.by !== me && mgPlayKey(previous) !== mgSeen(game.id) && previous.hole === J - 1)
    return J - 2;
  return game.log ? J - 2 : J - 1;
}
const mgSeenJSet = (game, hole) => {
  attempt(() => Saved.set('gn-golf3-seenj-' + game.id + '-' + me, String(hole)));
};
/* badges: your strokes so far; theirs only for holes you have watched */
const mgDisp = game => {
  const opponent = other(me),
    r = mgRun(game, me),
    sj = mgSeenJ(game);
  return { [me]: mgTot(game, me) + ((r && r.n) || 0), [opponent]: mgSum(game, opponent, sj + 1) };
};
const mgMills = (game, hole) => {
  const h = mgHole((game.holes || [])[hole]),
    grid = mgGeo(h),
    r = mgRun(game, me);
  const m = r && r.hole === hole && r.ma;
  return grid.mills.map((mill, i) => (m && m[i] != null ? m[i] : mill.a0));
};
