/* QB Toss: the league, the season and the playoffs */
function newLeague(team, pal) {
  const random = Math.random,
    lg = [{ id: 0, name: team, pal, conf: 0, me: 1, off: 0, def: 0 }];
  CPU.forEach((c, i) =>
    lg.push({
      id: i + 1,
      name: c[0],
      pal: c[1],
      conf: c[2],
      off: clamp(Math.round(1.4 + random() * 3.6), 1, 5),
      def: clamp(Math.round(1.4 + random() * 3.6), 1, 5),
    }),
  );
  const r0 = rr(lg.filter(t => t.conf === 0).map(t => t.id)),
    r1 = rr(lg.filter(t => t.conf === 1).map(t => t.id)),
    wk = [];
  for (let k = 0; k < 14; k++) wk.push(r0[k % 7].concat(r1[k % 7]).map(([x, y]) => (k < 7 ? [x, y] : [y, x])));
  const rec = {};
  lg.forEach(t => (rec[t.id] = { w: 0, l: 0, t: 0, pf: 0, pa: 0 }));
  return { lg, sched: wk, res: {}, rec, wk: 0, po: null, champ: null };
}
function newSeason(name, pal) {
  const R = defaultRoster();
  R.QB = { n: nameOf(me) || 'You', s: 3 };
  const SV = Object.assign(
    { v: 2, yr: 1, team: { name, pal }, ros: R, hist: [], streak: 0, last: null },
    newLeague(name, pal),
  );
  seasonStore.set(SV);
  return SV;
}
function nextSeasonGame() {
  const season = seasonStore.get();
  if (!season) return;
  season.hist.push({ yr: season.yr, rec: season.rec[0], champ: season.champ });
  const league = newLeague(season.team.name, season.team.pal);
  Object.assign(season, league, { yr: season.yr + 1, last: null, press: null, streak: 0 });
  seasonStore.set(season);
}
const teamOf = (season, id) => season.lg.find(t => t.id === id);
function simPoints(off, def) {
  const random = Math.random;
  let p = 0;
  for (let i = 0; i < 5; i++) {
    const u = random(),
      td = clamp(0.2 + 0.06 * (off - def), 0.05, 0.6);
    if (u < td) p += random() < 0.94 ? 7 : 6;
    else if (u < td + 0.16) p += 3;
  }
  return p;
}
function simGame(season, a, b, po) {
  const team = teamOf(season, a),
    B = teamOf(season, b);
  let sa = simPoints(team.off, B.def),
    sb = simPoints(B.off, team.def);
  if (sa === sb && (po || Math.random() < 0.6)) {
    if (Math.random() < 0.5) sa += 3;
    else sb += 3;
  }
  return [a, b, sa, sb];
}
function applyRes(season, [a, b, sa, sb]) {
  const A = season.rec[a],
    B = season.rec[b];
  A.pf += sa;
  A.pa += sb;
  B.pf += sb;
  B.pa += sa;
  if (sa > sb) {
    A.w++;
    B.l++;
  } else if (sb > sa) {
    B.w++;
    A.l++;
  } else {
    A.t++;
    B.t++;
  }
}
function table(SV, conf) {
  return SV.lg
    .filter(t => t.conf === conf)
    .map(t => ({ t, r: SV.rec[t.id] }))
    .sort((x, y) => {
      const px = (x.r.w + x.r.t / 2) / Math.max(1, x.r.w + x.r.l + x.r.t),
        py = (y.r.w + y.r.t / 2) / Math.max(1, y.r.w + y.r.l + y.r.t);
      return py - px || y.r.pf - y.r.pa - (x.r.pf - x.r.pa);
    });
}
function nextGame(season) {
  if (season.champ != null) return null;
  if (!season.po) {
    const g = (season.sched[season.wk] || []).find(p => p.includes(0));
    if (!g) return null;
    return { op: g[0] === 0 ? g[1] : g[0], label: 'Week ' + (season.wk + 1), po: false };
  }
  const game = season.po.games.find((game, i) => game.includes(0) && !season.po.res[i]);
  return game ? { op: game[0] === 0 ? game[1] : game[0], label: PO_NAMES[season.po.r], po: true } : null;
}
function poAdvance(season) {
  const P = season.po;
  for (let guard = 0; guard < 5; guard++) {
    P.games.forEach((game, i) => {
      if (!P.res[i] && !game.includes(0)) P.res[i] = simGame(season, game[0], game[1], 1);
    });
    if (P.res.filter(Boolean).length < P.games.length) return;
    const win = P.res.map(r => (r[2] > r[3] ? r[0] : r[1]));
    P.hist = (P.hist || []).concat([P.res.slice()]);
    if (win.length === 1) {
      season.champ = win[0];
      return;
    }
    P.r++;
    P.games = [];
    for (let i = 0; i < win.length; i += 2) P.games.push([win[i], win[i + 1]]);
    P.res = [];
  }
}
function startPlayoffs(season) {
  const s0 = table(season, 0).map(x => x.t.id),
    s1 = table(season, 1).map(x => x.t.id);
  season.po = {
    r: 0,
    games: [
      [s0[0], s0[3]],
      [s0[1], s0[2]],
      [s1[0], s1[3]],
      [s1[1], s1[2]],
    ],
    res: [],
    seeds: [s0.slice(0, 4), s1.slice(0, 4)],
  };
  poAdvance(season);
}
const PRESS = {
  win: [
    'Great win today. What made the difference?',
    [
      ['The whole team stepped up.', 2, 6],
      ['Our offense was unstoppable.', 5, -2],
    ],
  ],
  loss: [
    'Tough loss. Is this team in trouble?',
    [
      ["We'll learn from it and bounce back.", 1, 5],
      ['Some players need to step up.', 4, -6],
    ],
  ],
  big: [
    'Big game coming up. Any message for the fans?',
    [
      ['Bring the noise. We need you.', 6, 1],
      ["We're just focused on our work.", 0, 4],
    ],
  ],
};
function afterSeasonGame(season, my, opponentPoints, state) {
  const ng = nextGame(season);
  if (!ng) return [];
  const won = my > opponentPoints,
    newA = [];
  const ach = id => {
    const A = ACHS.get();
    if (!A[id]) {
      A[id] = 1;
      ACHS.set(A);
      newA.push(id);
    }
  };
  if (!ng.po) {
    const res = season.sched[season.wk].map(p =>
      p.includes(0)
        ? p[0] === 0
          ? [0, p[1], my, opponentPoints]
          : [p[0], 0, opponentPoints, my]
        : simGame(season, p[0], p[1], 0),
    );
    res.forEach(r => applyRes(season, r));
    season.res[season.wk] = res;
    season.wk++;
    if (season.wk >= 14) {
      const wins = season.rec[0];
      if (wins.l === 0 && wins.t === 0) ach('perfect');
      startPlayoffs(season);
      if (season.po && season.po.seeds[0].includes(0)) ach('playoff');
    }
  } else {
    const P = season.po,
      i = P.games.findIndex((game, k) => game.includes(0) && !P.res[k]);
    const game = P.games[i];
    let a = my,
      b = opponentPoints;
    if (a === b) a += 3;
    P.res[i] = game[0] === 0 ? [0, game[1], a, b] : [game[0], 0, b, a];
    poAdvance(season);
    if (season.champ === 0) ach('champ');
  }
  if (won) {
    season.streak = (season.streak || 0) + 1;
    ach('win1');
    if (opponentPoints === 0) ach('shut');
    if (season.streak >= 3) ach('streak3');
  } else season.streak = 0;
  const all = (state.M.newAch || []).concat(newA),
    opT = teamOf(season, ng.op);
  season.last = {
    txt: `${ng.label}: ${won ? 'Won' : my < opponentPoints ? 'Lost' : 'Tied'} ${my}-${opponentPoints} vs ${opT.name}`,
    ach: all,
  };
  return all;
}
function pressSeason(i) {
  const season = seasonStore.get();
  if (!season || !season.press) return;
  const P = PRESS[season.press.k],
    a = P[1][i];
  season.fans = clamp(season.fans + a[1], 0, 100);
  season.morale = clamp((season.morale || 60) + a[2], 0, 100);
  season.press = null;
  seasonStore.set(season);
}
function upgradeSeason(k) {
  const season = seasonStore.get();
  if (!season) return;
  const p = season.ros[k];
  if (!p || p.s >= 5) return;
  const cost = p.s + 1;
  if (season.cc < cost) {
    toast(`You need ${cost} coaching credits`);
    return;
  }
  season.cc -= cost;
  p.s++;
  seasonStore.set(season);
  playSound('ding');
}
/* menus */
const qbUi = { pick: null, tab: 'home', col: 0 };
const css = document.createElement('style');
css.textContent = `
  .qbs {
    width: 100%;
    max-width: 340px;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .qbs h3 {
    text-align: center;
  }
  .qbtabs {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .qbtabs button {
    border: 0;
    border-radius: 99px;
    padding: 5px 10px;
    font: 800 0.75rem var(--body);
    background: #eef0f5;
    color: #1e2233;
  }
  .qbtabs button.on {
    background: #1e2233;
    color: #fff;
  }
  .qbbox {
    background: #f2f4f8;
    border-radius: 14px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .qbbox small {
    font: 800 0.7rem var(--body);
    color: #6b7189;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .qbbox b {
    font: 900 1.05rem var(--display);
    color: #1e2233;
  }
  .qbbox span {
    font: 700 0.82rem var(--body);
    color: #4a5068;
  }
  .qbt {
    width: 100%;
    border-collapse: collapse;
    font: 700 0.74rem var(--body);
    color: #1e2233;
  }
  .qbt td,
  .qbt th {
    padding: 3px 4px;
    text-align: right;
  }
  .qbt td:first-child,
  .qbt th:first-child {
    text-align: left;
  }
  .qbt tr.me {
    background: #fff3b0;
  }
  .qbt th {
    color: #6b7189;
    font-size: 0.66rem;
  }
  .qbrow {
    display: flex;
    align-items: center;
    gap: 6px;
    font: 700 0.8rem var(--body);
    color: #1e2233;
  }
  .qbrow .s {
    color: #e8a400;
    letter-spacing: 1px;
  }
  .qbrow button {
    margin-left: auto;
    border: 0;
    border-radius: 10px;
    background: #2a62e8;
    color: #fff;
    font: 800 0.72rem var(--body);
    padding: 5px 8px;
  }
  .qbrow button[disabled] {
    background: #c8ccd6;
  }
  .qbsw {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .qbsw button {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 0 0 1px #ccd;
  }
  .qbsw button.on {
    box-shadow: 0 0 0 3px #1e2233;
  }
  .qbin {
    width: 100%;
    font: 800 1rem var(--body);
    padding: 10px;
    border-radius: 12px;
    border: 2px solid #dde1ea;
  }
  html.dark .qbbox,
  html.dark .qbtabs button {
    background: #2a2f42;
    color: #fff;
  }
  html.dark .qbbox b,
  html.dark .qbt,
  html.dark .qbrow {
    color: #fff;
  }
  html.dark .qbt tr.me {
    background: #4a4320;
  }
`;
document.head.appendChild(css);
const SCORE_LABELS = {
  td: 'Touchdown',
  xp: 'Touchdown',
  fg: 'Field goal',
  punt: 'Punt',
  int: 'Interception',
  fum: 'Fumble',
  downs: 'Turnover on downs',
  clock: 'End of quarter',
  kick: 'Kicked off',
};
