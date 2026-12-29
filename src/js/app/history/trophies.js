/* Trophies for each game and for the whole arcade */
/* trophies: per game bronze/silver/gold/diamond, plus arcade trophies. Never spent, never lost. */
const TRO = [
  ['b', '🥉', 'Bronze', 'Win 1 game', p => p.w >= 1],
  ['s', '🥈', 'Silver', 'Win 10 games', p => p.w >= 10],
  ['g', '🥇', 'Gold', 'Win 25 games', p => p.w >= 25],
  [
    'd',
    '💎',
    'Diamond',
    'Reach Pro skill (1000)',
    (p, k) => {
      try {
        return (window.PlayerStats.skillOf(k) || 0) >= 1000;
      } catch (_) {
        return false;
      }
    },
  ],
];
function trophies() {
  const S = window.PlayerStats;
  if (!S) return null;
  const c = S.compute();
  const games = [];
  let n = 0;
  const FW = famW(c),
    lead = {};
  for (const k of Object.keys(c.per)) {
    const f = fam(k),
      l = lead[f];
    if (l == null || k === f || (l !== f && c.per[k].w > c.per[l].w)) lead[f] = k;
  }
  for (const k of Object.keys(c.per)) {
    const p0 = c.per[k],
      p = lead[fam(k)] === k ? { ...p0, w: FW[fam(k)] } : p0;
    // the game's own row counts its TV and vs Bot wins too
    const got = TRO.map(t => !!t[4](p, k));
    n += got.filter(Boolean).length;
    games.push({ type: k, title: gTitle(k), icon: icon(k), w: p.w, n: p.n, got });
  }
  games.sort((a, b) => b.got.filter(Boolean).length - a.got.filter(Boolean).length || b.w - a.w);
  let L = 1;
  try {
    L = S.level().L || 1;
  } catch (e) {
    report(e);
  }
  const ns = nights(),
    cups = ns.filter(s => s.won).length;
  const arc = [
    ['cup', '🏆', 'Game Night Cup', 'Win a Game Night', cups],
    ['lv10', '🎖️', 'Level 10 Medal', 'Reach level 10', L >= 10 ? 1 : 0],
    ['lv25', '🏵️', 'Level 25 Medal', 'Reach level 25', L >= 25 ? 1 : 0],
    ['lv50', '👑', 'Level 50 Crown', 'Reach level 50', L >= 50 ? 1 : 0],
  ].map(a => ({ id: a[0], ic: a[1], t: a[2], d: a[3], n: a[4] }));
  arc.forEach(a => (n += a.n));
  return { games, arc, n, TRO };
}
function achCalc() {
  const S = window.PlayerStats;
  if (!S) return null;
  const c = S.compute();
  if (c.memo.a2 && Date.now() - c.memo.a2.at < 60000) return c.memo.a2;
  const w = calc();
  const x = {
    n: 0,
    w: 0,
    l: 0,
    types: 0,
    all: 0,
    tried: 0,
    bestW: 0,
    bestL: 0,
    recs: 0,
    cb3: 0,
    cb10: 0,
    maxRoom: 0,
    maxRoomL: 0,
    almost: 0,
    maxDay: 0,
    maxTypeL: 0,
    humble: 0,
    night: 0,
    gn: 0,
    gnMax: 0,
    gnW: 0,
    gnW2: 0,
    tro: 0,
    catW: 0,
    catN: CATF.length,
    days: 0,
    achN: 0,
    L: 1,
  };
  {
    const ns = nights();
    x.gn = ns.length;
    ns.forEach(s => (x.gnMax = Math.max(x.gnMax, s.n)));
    let run = 0;
    ns.filter(s => s.closed).forEach(s => {
      if (s.won) {
        x.gnW++;
        run++;
        x.gnW2 = Math.max(x.gnW2, run);
      } else run = 0;
    });
    const tr = trophies();
    x.tro = tr ? tr.n : 0;
    try {
      x.L = S.level().L || 1;
    } catch (e) {
      report(e);
    }
    const FW = famW(c);
    x.catW = CATF.filter(cf => cf[1].some(k => FW[k] > 0)).length;
    x.days = new Set(c.ev.filter(e => e.t).map(e => dayNo(e.t))).size;
  }
  try {
    // only the games people can find in the list; a game counts on the phone, on the TV or against the computer
    const played = new Set(c.ev.map(e => fam(e.type).replace(/^tv-/, ''))),
      list = m5All();
    x.all = list.length;
    x.tried = list.filter(k => played.has(k)).length;
  } catch (_) {
    x.all = 80;
  }
  const ty = new Set(),
    room = {},
    roomL = {},
    day = {},
    tyL = {};
  let cw = 0,
    cl = 0;
  for (const e of c.ev) {
    x.n++;
    ty.add(e.type);
    if (e.type === 'kart' || (fam(e.type) === 'kart' && !(e.g && e.g.vb))) {
      x.kn = (x.kn || 0) + 1;
      if (e.S === 1) x.kw = (x.kw || 0) + 1;
    }
    room[e.room] = (room[e.room] || 0) + 1;
    const d = new Date(e.t || 0),
      dk = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
    day[dk] = (day[dk] || 0) + 1;
    if (e.t && d.getHours() < 4) x.night = 1;
    const pw = w && w.per[e.room + '/' + e.id];
    if (pw && pw.parts.some(p => p[0] === 'New best')) x.recs++;
    const r = c.R.find(q => q.k === e.room);
    let ms = null,
      os = null;
    try {
      ms = e.g.res[r.seat].score;
      os = e.g.res[r.o].score;
    } catch (e) {
      report(e);
    }
    if (e.S === 1) {
      x.w++;
      if (cl >= 3) x.cb3 = 1;
      if (cl >= 10) x.cb10 = 1;
      cw++;
      cl = 0;
      if (typeof ms === 'number' && typeof os === 'number' && ms > 0 && (ms - os) / ms < 0.05) x.humble = 1;
    } else if (e.S === 0) {
      x.l++;
      cl++;
      cw = 0;
      roomL[e.room] = (roomL[e.room] || 0) + 1;
      tyL[e.type] = (tyL[e.type] || 0) + 1;
      if (typeof ms === 'number' && typeof os === 'number' && os > 0 && (os - ms) / os < 0.05) x.almost = 1;
    } else {
      cw = 0;
      cl = 0;
    }
    x.bestW = Math.max(x.bestW, cw);
    x.bestL = Math.max(x.bestL, cl);
  }
  const mx = o => Object.values(o).reduce((a, b) => Math.max(a, b), 0);
  x.types = ty.size;
  x.maxRoom = mx(room);
  x.maxRoomL = mx(roomL);
  x.maxDay = mx(day);
  x.maxTypeL = mx(tyL);
  const mk = () =>
    A2.map(a => {
      const [cur, max] = a[6](x);
      return {
        id: a[0],
        ic: a[1],
        t: a[2],
        d: a[3],
        coins: a[4],
        cat: a[5],
        secret: a[5] === 'D',
        ok: max > 0 && cur >= max,
        cur: Math.min(cur, max),
        max,
      };
    });
  let list = mk();
  x.achN = list.filter(q => q.ok && q.id !== 'comp').length;
  list = mk();
  let coins = 0;
  list.forEach(a => {
    if (a.ok) coins += a.coins;
  });
  /* the 16 game badges from before pay 25 each */
  let old = 0;
  try {
    const ok = new Set(
      achFor(me)
        .filter(a => a.ok)
        .map(a => a.id),
    );
    for (const r of c.R) {
      const all = r.games
          .filter(g => G[g.type] && g.status === 'done')
          .sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0)),
        wn = all.filter(g => g.winner === r.seat);
      ACH.forEach(a => {
        try {
          if (a[4](wn, all, r.seat)) ok.add(a[0]);
        } catch (e) {
          report(e);
        }
      });
    }
    old = ok.size * 25;
  } catch (e) {
    report(e);
  }
  return (c.memo.a2 = { list, coins: coins + old, x, at: Date.now() });
}
