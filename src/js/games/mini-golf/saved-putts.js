/* Mini Golf: the score, and which putts this phone has seen */
/* game state helpers */
const mgN = g => g.n || 5;
const mgTot = (g, p) => ((g.card && g.card[p]) || []).reduce((a, b) => a + (+b || 0), 0);
const mgSeen = id => {
  return Saved.get('gn-golf2-seen-' + id + '-' + me);
};
const mgPlayKey = pl => (pl ? pl.by + ':' + pl.hole + ':' + (pl.shots || []).length : '');
/*
 * rules: each player plays the holes in order and may be at most one hole ahead. When both have
 * finished a hole, each phone shows "Hole n/N" then both balls replayed together.
 */
const mgDone = (g, p) => ((g.card || {})[p] || []).length;
const mgCan = (g, p) => g.status === 'active' && mgDone(g, p) < mgN(g) && mgDone(g, p) <= mgDone(g, other(p));
const mgRun = (g, p) => {
  const D = mgDone(g, p),
    r = g['r_' + p];
  if (r && r.hole === D) return r;
  const o = g.run;
  return o && o.by === p && o.hole === D ? o : null;
};
const mgLog = (g, p, h) => {
  const l = g.log && g.log[p] && g.log[p][h];
  if (l) return l;
  const pv = g.prev;
  return pv && pv.by === p && pv.hole === h ? pv : null;
};
const mgSum = (g, p, k) => ((g.card || {})[p] || []).slice(0, k).reduce((a, b) => a + (+b || 0), 0);
function mgSeenJ(g) {
  return Math.max(-1, mgSeenJ0(g));
}
function mgSeenJ0(g) {
  const J = Math.min(mgDone(g, me), mgDone(g, other(me)));
  let v = null;
  try {
    v = Saved.get('gn-golf3-seenj-' + g.id + '-' + me);
  } catch (e) {
    report(e);
  }
  if (v != null && !isNaN(+v)) return Math.max(+v, J - 2);
  /* older game or new phone: only the latest finished hole can still be unseen */
  const pv = g.prev;
  if (!g.log && pv && pv.by !== me && mgPlayKey(pv) !== mgSeen(g.id) && pv.hole === J - 1) return J - 2;
  return g.log ? J - 2 : J - 1;
}
const mgSeenJSet = (g, j) => {
  try {
    Saved.set('gn-golf3-seenj-' + g.id + '-' + me, String(j));
  } catch (e) {
    report(e);
  }
};
/* badges: your strokes so far; theirs only for holes you have watched */
const mgDisp = g => {
  const o = other(me),
    r = mgRun(g, me),
    sj = mgSeenJ(g);
  return { [me]: mgTot(g, me) + ((r && r.n) || 0), [o]: mgSum(g, o, sj + 1) };
};
const mgMills = (g, hole) => {
  const h = mgHole((g.holes || [])[hole]),
    Q = mgGeo(h),
    r = mgRun(g, me);
  const m = r && r.hole === hole && r.ma;
  return Q.mills.map((x, i) => (m && m[i] != null ? m[i] : x.a0));
};
