/* Trophies for each game and for the whole arcade */
/* trophies: per game bronze/silver/gold/diamond, plus arcade trophies. Never spent, never lost. */
/* skill goes down again after a loss, a Diamond stays */
const wasPro = k =>
  (window.PlayerStats.compute().hist[k] || []).some(
    e => e.t >= ALL_GAMES_SINCE && ((e.n >= RATED_AFTER && e.after >= PRO) || (e.n > RATED_AFTER && e.before >= PRO)),
  );
/* "The Whole Collection" is about these 80 games, so a new game never takes it away again */
const WHOLE =
  'clue race life trail slides battle who mtrain tanks knock paint paintrush simon dg bb pong hockey rps bubble ice surgeon bingo pinball diner dance rock stack snake hopper roadhop piano flick skee tilt gin memory fish derby qb soccer kart tennis boxing cornhole pool golf bowl hoops cup archery ws xword hang wordle mancala ttt uttt dots c4 tvparty headsup witty bluff trivia judges madlibs codenames tvdance tvlaser cats tvadv jigsaw spooky tvdarts retrobowl mystery ornament chimney snowman sled'.split(
    ' ',
  );
const TROPHIES = [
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
        return (window.PlayerStats.skillOf(k) || 0) >= 1000 || wasPro(k);
      } catch (_) {
        return false;
      }
    },
  ],
];
/*
 * A few games were still two on the shelf: Darts on the big screen and Darts on one phone. They count as one from the
 * first game after this day on, so nobody finds different cups for the past.
 */
const JOINED_SINCE = Date.UTC(2026, 11, 30, 5);
function joined(stats) {
  const { gameOf } = window.PlayerStats,
    now = new Set(stats.ev.filter(item => item.t >= JOINED_SINCE).map(item => gameOf(item.type)));
  return type => (now.has(gameOf(type)) ? gameOf(type) : fam(type));
}
/* the wins of a whole family of types go to one of them: the game itself, else the type with the most wins */
function cupWins(stats, familyOf) {
  const wins = {},
    lead = {};
  for (const type of Object.keys(stats.per)) {
    const family = familyOf(type),
      first = lead[family];
    wins[family] = (wins[family] || 0) + stats.per[type].w;
    if (first == null || type === family || (first !== family && stats.per[type].w > stats.per[first].w))
      lead[family] = type;
  }
  return Object.fromEntries(Object.entries(lead).map(([family, type]) => [type, wins[family]]));
}
function trophies() {
  const playerStats = window.PlayerStats;
  if (!playerStats) return null;
  const stats = playerStats.compute();
  const games = [];
  let n = 0;
  const sameCups = [cupWins(stats, fam), cupWins(stats, joined(stats))];
  for (const k of Object.keys(stats.per)) {
    const p0 = stats.per[k],
      p = { ...p0, w: Math.max(p0.w, ...sameCups.map(wins => wins[k] || 0)) };
    // the game's own row counts its TV and vs Bot wins too
    const got = TROPHIES.map(t => !!t[4](p, k));
    n += got.filter(Boolean).length;
    games.push({ type: k, title: gameTitleOf(k), icon: icon(k), w: p.w, n: p.n, got });
  }
  games.sort((a, b) => b.got.filter(Boolean).length - a.got.filter(Boolean).length || b.w - a.w);
  let L = 1;
  attempt(() => (L = playerStats.level().L || 1));
  const ns = nights(),
    cups = ns.filter(s => s.won).length;
  const arc = [
    ['cup', '🏆', 'Game Night Cup', 'Win a Game Night', cups],
    ['lv10', '🎖️', 'Level 10 Medal', 'Reach level 10', L >= 10 ? 1 : 0],
    ['lv25', '🏵️', 'Level 25 Medal', 'Reach level 25', L >= 25 ? 1 : 0],
    ['lv50', '👑', 'Level 50 Crown', 'Reach level 50', L >= 50 ? 1 : 0],
  ].map(a => ({ id: a[0], ic: a[1], t: a[2], d: a[3], n: a[4] }));
  arc.forEach(a => (n += a.n));
  return { games, arc, n, TRO: TROPHIES };
}
function countAchievements() {
  const playerStats = window.PlayerStats;
  if (!playerStats) return null;
  const stats = playerStats.compute();
  if (stats.memo.a2 && Date.now() - stats.memo.a2.at < 60000) return stats.memo.a2;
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
    mostGamesInNight: 0,
    nightsWon: 0,
    nightsWonInRow: 0,
    tro: 0,
    catW: 0,
    catN: CATEGORY_GAMES.length,
    days: 0,
    achN: 0,
    L: 1,
  };
  {
    const ns = nights();
    x.gn = ns.length;
    ns.forEach(s => (x.mostGamesInNight = Math.max(x.mostGamesInNight, s.n)));
    let run = 0;
    ns.filter(s => s.closed).forEach(s => {
      if (s.won) {
        x.nightsWon++;
        run++;
        x.nightsWonInRow = Math.max(x.nightsWonInRow, run);
      } else run = 0;
    });
    const tr = trophies();
    x.tro = tr ? tr.n : 0;
    attempt(() => (x.L = playerStats.level().L || 1));
    const FW = winsByFamily(stats);
    x.catW = CATEGORY_GAMES.filter(cf => cf[1].some(k => FW[k] > 0)).length;
    x.days = new Set(stats.ev.filter(e => e.t).map(e => dayNo(e.t))).size;
  }
  try {
    // only the games people can find in the list; a game counts on the phone, on the TV or against the computer
    const played = new Set(stats.ev.map(e => fam(e.type).replace(/^tv-(tvdg$)?/, (_, dg) => (dg ? 'dg' : '')))),
      now = allGroupGames(),
      list = WHOLE.filter(k => now.includes(k));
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
    closeWins = 0;
  for (const item of stats.ev) {
    x.n++;
    ty.add(item.type);
    if (item.type === 'kart' || (fam(item.type) === 'kart' && !(item.g && item.g.vb))) {
      x.kn = (x.kn || 0) + 1;
      if (item.S === 1) x.kw = (x.kw || 0) + 1;
    }
    room[item.room] = (room[item.room] || 0) + 1;
    const date = new Date(item.t || 0),
      dk = date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate();
    day[dk] = (day[dk] || 0) + 1;
    if (item.t && date.getHours() < 4) x.night = 1;
    const pw = w && w.per[item.room + '/' + item.id];
    if (pw && pw.parts.some(part => part[0] === 'New best')) x.recs++;
    const r = stats.R.find(q => q.k === item.room);
    let ms = null,
      theirTime = null;
    attempt(() => {
      ms = item.g.res?.[r.seat]?.score;
      theirTime = item.g.res?.[r.o]?.score;
    });
    if (item.S === 1) {
      x.w++;
      if (closeWins >= 3) x.cb3 = 1;
      if (closeWins >= 10) x.cb10 = 1;
      cw++;
      closeWins = 0;
      if (typeof ms === 'number' && typeof theirTime === 'number' && ms > 0 && (ms - theirTime) / ms < 0.05)
        x.humble = 1;
    } else if (item.S === 0) {
      x.l++;
      closeWins++;
      cw = 0;
      roomL[item.room] = (roomL[item.room] || 0) + 1;
      tyL[item.type] = (tyL[item.type] || 0) + 1;
      if (
        typeof ms === 'number' &&
        typeof theirTime === 'number' &&
        theirTime > 0 &&
        (theirTime - ms) / theirTime < 0.05
      )
        x.almost = 1;
    } else {
      cw = 0;
      closeWins = 0;
    }
    x.bestW = Math.max(x.bestW, cw);
    x.bestL = Math.max(x.bestL, closeWins);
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
  attempt(() => {
    const ok = new Set();
    for (const [seat, list] of [[me, games], ...stats.R.map(r => [r.seat, r.games])])
      attempt(() => achFor(seat, list).forEach(a => a.ok && ok.add(a.id)));
    old = ok.size * 25;
  });
  return (stats.memo.a2 = { list, coins: coins + old, x, at: Date.now() });
}
