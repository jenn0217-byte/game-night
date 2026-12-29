/* QB Toss: routes, trophies and the rules page */
/* routes */
const RT = {
  go: [[18, 0]],
  slant: [
    [3, 0],
    [8, 6],
  ],
  out: [
    [7, 0],
    [0, -6],
  ],
  in: [
    [8, 0],
    [0, 8],
  ],
  post: [
    [8, 0],
    [11, 5],
  ],
  corner: [
    [8, 0],
    [9, -5],
  ],
  curl: [
    [10, 0],
    [-2, 1],
  ],
  seam: [[16, 0]],
  drag: [
    [2, 0],
    [2, 11],
  ],
  flat: [
    [1, 0],
    [2, -7],
  ],
  wheel: [
    [1, -4],
    [13, 0],
  ],
  angle: [
    [2, -3],
    [3, 6],
  ],
};
const RECEIVER_ROUTES = ['go', 'slant', 'out', 'in', 'post', 'corner', 'curl'],
  TIGHT_END_ROUTES = ['seam', 'drag', 'out', 'curl'],
  RUNNING_BACK_ROUTES = ['flat', 'wheel', 'angle'];
const defaultRoster = () => ({
  QB: { n: '', s: 3 },
  RB: { n: 'R.Diaz', s: 3 },
  WR1: { n: 'D.Ross', s: 3 },
  WR2: { n: 'J.Kim', s: 3 },
  WR3: { n: 'T.Moss', s: 3 },
  TE: { n: 'B.Hale', s: 3 },
  K: { n: 'L.Vale', s: 3 },
  OL: { n: 'Offensive line', s: 3 },
  DEF: { n: 'Defense', s: 3 },
});
const tagOf = n => {
  const p = String(n)
    .split(/[.\s]+/)
    .filter(Boolean);
  return p.length > 1 ? (p[0][0] + '.' + p[p.length - 1][0]).toUpperCase() : String(n).slice(0, 3).toUpperCase();
};
const pathOf = best => {
  const sg = best.y0 < MID ? 1 : -1;
  let x = best.x0,
    y = best.y0;
  const pts = [[x, y]];
  for (const [f, i] of best.rt) {
    x -= f;
    y += i * sg;
    pts.push([x, y]);
  }
  return pts;
};
function posOn(best, d) {
  const pts = pathOf(best);
  let x = pts[0][0],
    y = pts[0][1];
  for (let k = 1; k < pts.length; k++) {
    const dx = pts[k][0] - x,
      dy = pts[k][1] - y,
      distance = Math.hypot(dx, dy) || 1;
    if (d <= distance) return [x + (dx * d) / distance, y + (dy * d) / distance];
    d -= distance;
    x = pts[k][0];
    y = pts[k][1];
  }
  const count = pts.length,
    dx = pts[count - 1][0] - pts[count - 2][0],
    dy = pts[count - 1][1] - pts[count - 2][1],
    distance = Math.hypot(dx, dy) || 1;
  return [x + (dx / distance) * d * 0.7, y + (dy / distance) * d * 0.7];
}
const mv = (p, tx, ty, sp, dt) => {
  const dx = tx - p.x,
    dy = ty - p.y,
    distance = Math.hypot(dx, dy);
  if (distance < 0.05) {
    p.vx = 0;
    return 0;
  }
  const s = Math.min(distance, sp * dt);
  p.x += (dx / distance) * s;
  p.y += (dy / distance) * s;
  p.vx = dx / distance;
  return distance;
};
/* achievements */
const ACH = [
  ['td1', 'Score a touchdown', 1],
  ['run5', 'Make a 5 yard running play', 1],
  ['run20', 'Make a 20 yard run', 1],
  ['pass30', 'Complete a 30 yard pass (air)', 1],
  ['pass50', 'Complete a 50 yard pass (air)', 2],
  ['krtd', 'Return a kickoff for a touchdown', 3],
  ['fg40', 'Kick a 40+ yard field goal', 1],
  ['fg50', 'Kick a 50+ yard field goal', 2],
  ['dive', 'Dive for a first down', 1],
  ['td4', 'Score 4 touchdowns in one game', 2],
  ['win1', 'Win a game', 1],
  ['shut', 'Win without letting them score', 2],
  ['streak3', 'Win 3 games in a row', 2],
  ['playoff', 'Make the playoffs', 2],
  ['champ', 'Win the Retro Bowl', 5],
  ['perfect', 'Go unbeaten in a regular season', 5],
  ['beatK', 'Win a head to head game', 1],
  ['pick1', 'Make an interception', 1],
  ['sack1', 'Sack the quarterback', 1],
  ['stop4', 'Stop them on 4th down', 1],
];
const ACHIEVEMENT_BY_ID = Object.fromEntries(ACH.map(a => [a[0], a]));
/* rules text */
Q.how =
  'Touch the field to start the play. Drag to aim ahead of a receiver, then let go to throw. A catch scores the yards you gain, a touchdown scores 50.';
Q.rules = [
  'Most points wins',
  'Touch the field to start the play. The arrows show where your receivers run.',
  'Drag to move the target. Aim ahead of a receiver, then let go to throw.',
  'A catch scores the yards you gain. A touchdown scores 50.',
];
Q.hud = undefined;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ST = (state, k) =>
  state.dpos && k !== 'DEF' ? (state.M && state.M.op.off) || 3 : (state.ros && state.ros[k] && state.ros[k].s) || 3;
