/* Coins: what each game paid (the rates are in coin-rates.js), daily challenges and Game Night */
const COIN = { rec: 15, day: 20, night: 50 };
const COIN_SVG =
  '<svg class="gnw-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#FFC21A" stroke="#B9800A" stroke-width="1.6"/><circle cx="12" cy="12" r="7.4" fill="#FFD95A" stroke="#E0A417" stroke-width="1.1"/><path d="M12 7.3l1.45 2.95 3.25.47-2.35 2.3.55 3.24L12 14.73l-2.9 1.53.55-3.24-2.35-2.3 3.25-.47z" fill="#fff" stroke="#E0A417" stroke-width=".8" stroke-linejoin="round"/><ellipse cx="8.6" cy="7.6" rx="2.2" ry="1.1" fill="#fff" opacity=".55" transform="rotate(-35 8.6 7.6)"/></svg>';
const scoreOf = (e, seat) => {
  try {
    const r = e.g && e.g.res && e.g.res[seat];
    return r && typeof r.score === 'number' ? r.score : null;
  } catch (_) {
    return null;
  }
};
/*
 * daily challenges + Game Nights, worked out from the same history Daily: 3 challenges a day, the
 * same for everyone (picked from the date), 20 coins each, counted from on. The lists below are
 * frozen on purpose: a past day's challenges never change, so coins already earned never move.
 */
const FIRST_DAY = Math.round(Date.UTC(2026, 11, 1) / 864e5),
  GAP = 2 * 3600e3,
  NIGHT_GAMES = 5;
const dayNo = t => {
  const date = new Date(t);
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
};
const POOL = [
  'ttt',
  'c4',
  'mancala',
  'dots',
  'hang',
  'wordle',
  'ws',
  'memory',
  'gin',
  'fish',
  'battle',
  'cup',
  'hoops',
  'bowl',
  'golf',
  'pool',
  'archery',
  'cornhole',
  'hockey',
  'pong',
  'bingo',
  'who',
  'life',
  'clue',
  'race',
  'uttt',
  'xword',
  'simon',
  'tanks',
  'paint',
  'ice',
  'knock',
  'slides',
  'trail',
  'mtrain',
  'rps',
  'dg',
  'bb',
  'surgeon',
];
const CATEGORY_GAMES = [
  ['board game', ['clue', 'race', 'life', 'trail', 'slides', 'battle', 'who', 'mtrain']],
  ['party game', ['tanks', 'knock', 'paint', 'simon', 'dg', 'bb', 'pong', 'hockey', 'rps', 'ice', 'surgeon', 'bingo']],
  ['sports game', ['cornhole', 'pool', 'golf', 'bowl', 'hoops', 'cup', 'archery']],
  ['word game', ['ws', 'xword', 'hang', 'wordle']],
  ['card game', ['gin', 'memory', 'fish']],
  ['quick strategy game', ['mancala', 'ttt', 'uttt', 'dots', 'c4']],
];
const rng = seed => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const gameTitleOf = k => {
  try {
    return (G[k] && G[k].title) || (window.titleOfGame ? titleOfGame(k) : k);
  } catch (_) {
    return k;
  }
};
function dayCh(n) {
  const r = rng(n * 2654435761);
  const g = POOL[Math.floor(r() * POOL.length)],
    cf = CATEGORY_GAMES[Math.floor(r() * CATEGORY_GAMES.length)];
  const B = [
    { k: 'cat', need: 1, cat: cf[1], txt: 'Play a ' + cf[0], ic: '🎲' },
    { k: 'n', need: 3, txt: 'Play 3 games', ic: '🎮' },
    { k: 'w', need: 1, txt: 'Win a game', ic: '🏆' },
  ][Math.floor(r() * 3)];
  const Cs = [
    { k: 'w', need: 2, txt: 'Win 2 games', ic: '🥇' },
    { k: 'rec', need: 1, txt: 'Beat your best score in any game', ic: '📈' },
    { k: 'ty', need: 2, txt: 'Play 2 different games', ic: '🌈' },
    { k: 'n', need: 5, txt: 'Play 5 games', ic: '🔥' },
  ];
  let ci = Math.floor(r() * Cs.length);
  if (Cs[ci].k === B.k) ci = (ci + 1) % Cs.length;
  return [{ k: 'g', need: 1, type: g, txt: 'Play ' + gameTitleOf(g), ic: '🎯' }, B, Cs[ci]].map((q, i) => ({
    ...q,
    id: n + '-' + i,
    coins: COIN.day,
  }));
}
/*
 * one game system: a TV game or a game vs Bot is the same game as on the phone. Frozen list, like
 * the ones above: add at the end only.
 */
const SCREEN_TWINS = {
  tvclue: 'clue',
  tvhang: 'hang',
  tvword: 'wordle',
  tvdots: 'dots',
  tvgolf: 'golf',
  tvbowl: 'bowl',
  tvjenga: 'tower',
  tvfish: 'fish',
  tvcandy: 'trail',
  tvsea: 'battle',
  tvcup: 'cup',
  tvarch: 'archery',
  tvsnow: 'bb',
  tvbingo: 'bingo',
  draw: 'dg',
  tvhockey: 'hockey',
  tvflick: 'flick',
  tvskee: 'skee',
  tvtilt: 'tilt',
  tvmemory: 'memory',
  tvgin: 'gin',
  tvsimon: 'simon',
  tanks: 'tanks',
  tvknock: 'knock',
  tvcorn: 'cornhole',
  tvrock: 'rock',
  tvderby: 'derby',
  tvqb: 'qb',
  retrosoccer: 'soccer',
  tvkart: 'kart',
  tvbox: 'boxing',
  tvchutes: 'slides',
  tvice: 'ice',
  tvop: 'surgeon',
  tvsorry: 'race',
  tvdom: 'mtrain',
  tvlife: 'life',
  tvwho: 'who',
  tvc4: 'c4',
  tvttt: 'ttt',
  tvuttt: 'uttt',
  tvrps: 'rps',
  tvmanc: 'mancala',
  tvws: 'ws',
  tvxw: 'xword',
  tvhoops: 'hoops',
  tvpong: 'pong',
  tvpool: 'pool',
  tvpaint: 'paint',
  tvtennis: 'tennis',
  tvisland: 'isl',
};
const fam = t => {
  t = String(t);
  if (t.startsWith('tv-vb-')) t = t.slice(6);
  else if (t.startsWith('tv-')) {
    t = t.slice(3);
    return SCREEN_TWINS[t] || 'tv-' + t;
  } else return t;
  return SCREEN_TWINS[t] || t;
};
const winsByFamily = stats => {
  const o = {};
  for (const k of Object.keys(stats.per)) {
    const f = fam(k);
    o[f] = (o[f] || 0) + stats.per[k].w;
  }
  return o;
};
function dayCur(q, day) {
  const F = day.fy || day.ty;
  return q.k === 'g'
    ? day.ty.has(q.type) || F.has(q.type)
      ? 1
      : 0
    : q.k === 'cat'
      ? q.cat.some(t => day.ty.has(t) || F.has(t))
        ? 1
        : 0
      : q.k === 'n'
        ? day.n
        : q.k === 'w'
          ? day.w
          : q.k === 'rec'
            ? day.rec
            : q.k === 'ty'
              ? day.ty.size
              : 0;
}
function calc() {
  const playerStats = window.PlayerStats;
  if (!playerStats) return null;
  const stats = playerStats.compute();
  if (stats.memo.wal) return stats.memo.wal;
  let total = 0;
  const per = {},
    best = {},
    days = {},
    playedNights = [],
    openNights = {},
    quick = {};
  for (const item of stats.ev) {
    const r = stats.R.find(x => x.k === item.room),
      seat = r && r.seat;
    let n = 0,
      parts = [];
    const lpP = item.g && item.g.lpPay && seat != null ? +item.g.lpPay[seat] : NaN;
    // Lavi Party pays by place
    if (item.type === 'tv-tvparty' && isFinite(lpP) && lpP > 0) {
      n = lpP;
      parts = [['Lavi Party', lpP]];
    } else if (seat && item.g.coins && item.g.coins[seat] > 0) {
      // the big screen paid it and showed it
      n = +item.g.coins[seat];
      parts = [['Played', n]];
    } else {
      const rate = onBigScreen(item.g) ? FIRST_RATE : rateOf(item, quick);
      n = rate.done;
      parts = [['Played', rate.done]];
      if (item.S === 1) {
        n += rate.win;
        parts.push(['Win', rate.win]);
      }
    }
    const adP = item.type === 'tv-tvadv' && item.g && item.g.advPay && seat != null ? +item.g.advPay[seat] : 0;
    // what the TV showed
    if (adP > n) {
      parts.push(['Adventure', adP - n]);
      n = adP;
    }
    const sc = seat ? scoreOf(item, seat) : null;
    if (sc != null) {
      const b = best[item.type];
      if (b != null && sc > b) {
        n += COIN.rec;
        parts.push(['New best', COIN.rec]);
      }
      if (b == null || sc > b) best[item.type] = sc;
    }
    if (item.t) {
      // daily challenges
      const dn = dayNo(item.t);
      if (dn >= FIRST_DAY) {
        const day =
          days[dn] || (days[dn] = { ch: dayCh(dn), n: 0, w: 0, rec: 0, ty: new Set(), fy: new Set(), done: [] });
        day.n++;
        if (item.S === 1) day.w++;
        if (parts.some(part => part[0] === 'New best')) day.rec++;
        day.ty.add(item.type);
        day.fy.add(fam(item.type));
        if (item.type === 'tv-tvdg' && item.t >= ALL_GAMES_SINCE) day.fy.add('dg'); // Draw & Guess on the big screen
        day.ch.forEach((q, i) => {
          if (!day.done[i] && dayCur(q, day) >= q.need) {
            day.done[i] = item.room + '/' + item.id;
            n += q.coins;
            parts.push(['Daily challenge', q.coins]);
          }
        });
      }
      /*
       * Game Night: one evening with the same person, games no more than 2 hours apart; done at 5
       * games of 2+ different games
       */
      let openNight = openNights[item.room];
      if (!openNight || item.t - openNight.end > GAP) {
        if (openNight) playedNights.push(openNight);
        openNight = openNights[item.room] = {
          room: item.room,
          start: item.t,
          end: item.t,
          n: 0,
          w: 0,
          l: 0,
          ty: new Set(),
          done: false,
        };
      }
      openNight.end = item.t;
      openNight.n++;
      openNight.ty.add(item.type);
      if (item.S === 1) openNight.w++;
      else if (item.S === 0) openNight.l++;
      if (!openNight.done && openNight.n >= NIGHT_GAMES && openNight.ty.size >= 2) {
        openNight.done = item.room + '/' + item.id;
        n += COIN.night;
        parts.push(['Game Night', COIN.night]);
      }
    }
    const before = total;
    total += n;
    per[item.room + '/' + item.id] = { n, parts, before, after: total };
  }
  Object.values(openNights).forEach(openNight => playedNights.push(openNight));
  playedNights.sort((a, b) => a.end - b.end);
  return (stats.memo.wal = { total, per, best, days, gn: playedNights });
}
/* a Game Night is over once 2 hours pass with no game; only then is there a winner */
const nightOver = s => Date.now() - s.end > GAP;
function nights() {
  const w = calc();
  const L = ((w && w.gn) || []).filter(s => s.done);
  const out = L.map(s => ({ ...s, closed: nightOver(s), won: nightOver(s) && s.w > s.l }));
  return out;
}
function today() {
  const w = calc(),
    dn = dayNo(Date.now());
  const day = (w && w.days[dn]) || { ch: dayCh(dn), n: 0, w: 0, rec: 0, ty: new Set(), done: [] };
  return { dn, list: day.ch.map((q, i) => ({ ...q, cur: Math.min(q.need, dayCur(q, day)), ok: !!day.done[i] })) };
}
/* arcade achievements (spec categories A-D), worked out from the same history, each pays once */
const A2 = [
  ['steps', '👣', 'First Steps', 'Play your first game', 10, 'A', c => [c.n, 1]],
  ['victory', '🏆', 'First Victory', 'Win your first game', 20, 'A', c => [c.w, 1]],
  ['start10', '🎮', 'Getting Started', 'Finish 10 games', 25, 'A', c => [c.n, 10]],
  ['reg50', '🕹️', 'Arcade Regular', 'Finish 50 games', 50, 'A', c => [c.n, 50]],
  ['vet100', '🎖️', 'Arcade Veteran', 'Finish 100 games', 100, 'A', c => [c.n, 100]],
  ['col10', '🎲', 'Game Collector', 'Try 10 different games', 50, 'A', c => [c.types, 10]],
  ['exp25', '🧭', 'Explorer', 'Try 25 different games', 100, 'A', c => [c.types, 25]],
  ['whole', '🌈', 'The Whole Collection', 'Try every game in the arcade', 250, 'A', c => [c.tried, c.all]],
  ['roll3', '🔥', 'On a Roll', 'Win 3 games in a row', 25, 'B', c => [c.bestW, 3]],
  ['roll5', '⚡', 'Unstoppable', 'Win 5 games in a row', 50, 'B', c => [c.bestW, 5]],
  ['champ25', '🥇', 'Champion', 'Win 25 games', 75, 'B', c => [c.w, 25]],
  ['star100', '🌟', 'Superstar', 'Win 100 games', 150, 'B', c => [c.w, 100]],
  ['record', '📈', 'Record Breaker', 'Beat your own best score', 25, 'B', c => [c.recs, 1]],
  ['comeback', '💪', 'Comeback Kid', 'Win right after losing 3 in a row', 30, 'B', c => [c.cb3, 1]],
  [
    'gnwin',
    '👑',
    'Family Champion',
    'Win a Game Night (more wins than the other player)',
    50,
    'B',
    c => [c.nightsWon, 1],
  ],
  ['gnwin2', '✌️', 'Double Trouble', 'Win 2 Game Nights in a row', 75, 'B', c => [c.nightsWonInRow, 2]],
  ['rival10', '🤝', 'Friendly Rivalry', 'Play 10 games against the same person', 40, 'C', c => [c.maxRoom, 10]],
  [
    'gnight',
    '🎉',
    'Family Game Night',
    'Finish a Game Night: 5 games, 2 or more different games, one evening',
    30,
    'C',
    c => [c.gn, 1],
  ],
  ['party10', '🥳', 'Party Animal', 'Play 10 games in one Game Night', 75, 'C', c => [c.mostGamesInNight, 10]],
  ['loser5', '🙃', 'Professional Loser', 'Lose 5 in a row', 20, 'D', c => [c.bestL, 5]],
  ['stop10', '🫣', 'Please Stop', 'Lose 10 in a row', 40, 'D', c => [c.bestL, 10]],
  ['embar', '😳', 'It’s Getting Embarrassing', 'Lose 25 games to the same person', 75, 'D', c => [c.maxRoomL, 25]],
  ['almost', '🤏', 'Almost Had It', 'Lose a score game by less than 5%', 25, 'D', c => [c.almost, 1]],
  ['partic', '🎗️', 'Participation Trophy', 'Lose 50 games (you kept playing!)', 50, 'D', c => [c.l, 50]],
  ['century', '🚀', 'Comeback of the Century', 'Win right after losing 10 in a row', 100, 'D', c => [c.cb10, 1]],
  ['onemore', '🌙', 'One More Game', 'Play 10 games in one day', 40, 'D', c => [c.maxDay, 10]],
  ['unlucky', '🍀', 'Unlucky Legend', 'Lose the same game 10 times', 50, 'D', c => [c.maxTypeL, 10]],
  ['humble', '😌', 'Humble Victory', 'Win a score game by less than 5%', 30, 'D', c => [c.humble, 1]],
  ['admirer', '💌', 'Secret Admirer', 'Play a game between midnight and 4 AM', 25, 'D', c => [c.night, 1]],
  ['tro10', '🏅', 'Trophy Collector', 'Earn 10 trophies', 50, 'E', c => [c.tro, 10]],
  ['tro30', '🏆', 'Trophy Hunter', 'Earn 30 trophies', 100, 'E', c => [c.tro, 30]],
  [
    'round',
    '🎡',
    'Well Rounded',
    'Win a game in every kind of game (board, party, sports, words, cards, quick)',
    100,
    'E',
    c => [c.catW, c.catN],
  ],
  ['dedic', '📅', 'Dedicated Gamer', 'Play on 30 different days', 75, 'E', c => [c.days, 30]],
  ['comp', '💎', 'Completionist', 'Earn 30 arcade achievements', 200, 'E', c => [c.achN, 30]],
  ['legend', '🌠', 'Arcade Legend', 'Reach level 40', 350, 'E', c => [c.L, 40]],
  ['kart1', '🏎️', 'Start Your Engines', 'Finish a Kart Dash race against someone', 15, 'A', c => [c.kn || 0, 1]],
  ['kart5', '🏁', 'Kart Racer', 'Win 5 Kart Dash races', 40, 'B', c => [c.kw || 0, 5]],
  ['kart20', '🏆', 'Kart Champion', 'Win 20 Kart Dash races', 100, 'B', c => [c.kw || 0, 20]],
];
