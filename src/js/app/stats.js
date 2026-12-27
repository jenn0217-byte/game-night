/* Everything is worked out from finished games in every room this phone knows (nothing new is saved). */
const GNS = (() => {
  const START = 500,
    PRO = 1000,
    RATE_N = 3,
    KP = 64,
    KN = 24,
    BONUS = 10,
    BONUS_N = 20,
    LOSSMAX = -1,
    D = 1000,
    CAP = 1999;
  const TITLES = [
    [40, 'Legend'],
    [25, 'Champ'],
    [15, 'Star'],
    [5, 'Regular'],
    [1, 'Rookie'],
  ];
  const PAL = [
    '#2F7BFF',
    '#1F9A5E',
    '#7B5CFF',
    '#DD6A1C',
    '#E03A5A',
    '#0E87A8',
    '#C93F92',
    '#8A6BE0',
    '#B87800',
    '#2F8550',
  ];
  const CMAP = {
    bowl: '#2F7BFF',
    golf: '#1F9A5E',
    hoops: '#DD6A1C',
    cup: '#E03A5A',
    pool: '#0E87A8',
    archery: '#8A6BE0',
    kart: '#7B5CFF',
    dance: '#C93F92',
    clue: '#7B5CFF',
    c4: '#0E8C7F',
    ttt: '#B87800',
    uttt: '#B87800',
    mancala: '#B9772E',
    life: '#1F9A5E',
    race: '#E03A5A',
    mtrain: '#2F8550',
    dots: '#0E87A8',
    chess: '#5B6478',
    checkers: '#E5484D',
    ws: '#0E87A8',
    hang: '#C93F92',
    wordle: '#1F9A5E',
    xword: '#8A6BE0',
    bb: '#4A6CF7',
    diner: '#DD6A1C',
    sb: '#0E87A8',
    dg: '#2F8550',
  };
  const col = k => {
    if (CMAP[k]) return CMAP[k];
    let h = 0;
    for (const c of String(k)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return PAL[h % PAL.length];
  };
  const otherS = p => (p === 'p1' ? 'p2' : 'p1');
  /* practice solo flips me on every hand-off: stats always speak for the real seat */
  const ME = () => {
    try {
      if (typeof practice !== 'undefined' && practice) {
        const r = (PPL.rooms || []).find(x => x.k === window.GN_ROOM);
        if (r && r.seat) return r.seat;
        const s = localStorage.getItem('gn2-real-me');
        if (s === 'p1' || s === 'p2') return s;
      }
    } catch (e) {
      report(e);
    }
    return me;
  };
  /* TV games count too */ const fin = g =>
    g &&
    (G[g.type] || (g.tv && typeof g.title === 'string' && /^tv-/.test(g.type))) &&
    g.status === 'done' &&
    (g.winner === 'p1' || g.winner === 'p2' || g.winner === 'tie' || (g.tv && g.winner === 'other'));
  /* every room this phone knows, with my seat there and the other person's name */
  function rooms() {
    const out = [],
      seen = new Set();
    try {
      for (const r of PPL.rooms || []) {
        const act = r.k === window.GN_ROOM,
          S = act ? null : PPL.sum[r.k];
        if (seen.has(r.k)) continue;
        /* practice solo swaps games/me for bot games: use the room's real games and seat */ const pr =
          act && typeof practice !== 'undefined' && practice && store.remote;
        const gs = act ? (pr ? store.remote : games) : (S && S.games) || [];
        const seat = act ? (pr ? r.seat || me : me) : (S && S.seat) || r.seat;
        if (!seat) continue;
        const o = otherS(seat);
        const name = act ? nameOf(o) : (S && S.names && S.names[o]) || r.with || 'Friend';
        out.push({ k: r.k, act, seat, o, name, games: gs });
        seen.add(r.k);
      }
    } catch (e) {
      report(e);
    }
    if (!out.some(r => r.act) && me)
      out.unshift({ k: window.GN_ROOM || 'here', act: true, seat: me, o: otherS(me), name: nameOf(otherS(me)), games });
    return out;
  }
  let C = null,
    CK = '';
  /* history order every phone agrees on: finishedAt (written when a game ends, below), else createdAt; ties broken by id */
  const ftOf = (k, g) => g.finishedAt || g.createdAt || g.updatedAt || 0;
  try {
    const u0 = store.update;
    store.update = function (id, patch) {
      try {
        if (patch && patch.status === 'done' && patch.finishedAt == null) {
          const g = games.find(x => x.id === id);
          if (!g || g.status !== 'done') patch = Object.assign({}, patch, { finishedAt: now() });
        }
      } catch (e) {
        report(e);
      }
      return u0.apply(this, arguments.length > 1 ? [id, patch, ...[].slice.call(arguments, 2)] : arguments);
    };
  } catch (e) {
    report(e);
  }
  /* cache key: names plus finished games only (count, winners and ids), so moves in live games don't force a recompute */
  function sig(R) {
    let h = me + '|';
    try {
      h += nameOf(ME()) + '|';
    } catch (e) {
      report(e);
    }
    for (const r of R) {
      let n = 0,
        x = 0;
      for (const g of r.games) {
        if (!fin(g)) continue;
        n++;
        const id = g.id + g.winner + (g.finishedAt || '');
        for (let i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) | 0;
      }
      h += r.k + ':' + r.seat + ':' + r.name + ':' + n + ':' + x + '|';
    }
    return h;
  }
  function compute() {
    const R = rooms(),
      k0 = sig(R);
    if (C && k0 === CK) return C;
    CK = k0;
    const ev = [],
      ids = new Set();
    for (const r of R)
      for (const g of r.games) {
        const key = r.k + '/' + g.id;
        if (!fin(g) || ids.has(key)) continue;
        if (g.tv) {
          if (Array.isArray(g.pl) && !g.pl.includes(r.seat)) continue;
          (window.GNTVT = window.GNTVT || {})[g.type] = g.title;
        }
        ids.add(key);
        const S =
          g.tv && g.coop === 'win'
            ? 1
            : g.tv && g.coop === 'lose'
              ? 0
              : g.winner === 'tie'
                ? 0.5
                : g.winner === r.seat
                  ? 1
                  : 0;
        ev.push({ id: g.id, t: ftOf(r.k, g), type: g.type, room: r.k, S, g });
      }
    ev.sort(
      (a, b) =>
        a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) || (a.room < b.room ? -1 : a.room > b.room ? 1 : 0),
    );
    const my = {},
      opp = {},
      hist = {},
      per = {},
      roomT = {};
    let xp = 0,
      games_ = 0,
      wins = 0,
      ties = 0;
    const rk = (m, k) => m[k] || (m[k] = { r: START, n: 0 });
    for (const e of ev) {
      const M = rk(my, e.type),
        O = rk(opp[e.room] || (opp[e.room] = {}), e.type);
      const E = 1 / (1 + Math.pow(10, (O.r - M.r) / D)),
        before = M.r;
      let d = (M.n < 5 ? KP : KN) * (e.S - E) + (M.n < BONUS_N ? BONUS : 0);
      if (e.S === 0) d = Math.min(d, LOSSMAX);
      let od = (O.n < 5 ? KP : KN) * (1 - e.S - (1 - E)) + (O.n < BONUS_N ? BONUS : 0);
      if (e.S === 1) od = Math.min(od, LOSSMAX);
      const soft = (r, x) => (x > 0 && r > PRO ? x * Math.max(0.08, 1 - (r - PRO) / 1000) : x);
      /* soft cap: gains shrink above Pro, so skill tops out near 2,000 */ d = soft(M.r, d);
      od = soft(O.r, od);
      M.r = Math.min(CAP, Math.max(0, M.r + d));
      M.n++;
      O.r = Math.min(CAP, Math.max(0, O.r + od));
      O.n++;
      e.before = Math.round(before);
      e.after = Math.round(M.r);
      e.n = M.n;
      e.run = 0;
      e.hi = (hist[e.type] || (hist[e.type] = [])).push(e) - 1;
      const P = per[e.type] || (per[e.type] = { n: 0, w: 0, l: 0, t: 0, cur: 0, best: 0, opp: {} });
      P.n++;
      if (e.S === 1) {
        P.w++;
        P.cur++;
        P.best = Math.max(P.best, P.cur);
        e.run = P.cur;
      } else if (e.S === 0) {
        P.l++;
        P.cur = 0;
      } else {
        P.t++;
        P.cur = 0;
      }
      const PO = P.opp[e.room] || (P.opp[e.room] = { w: 0, l: 0, t: 0 });
      if (e.S === 1) PO.w++;
      else if (e.S === 0) PO.l++;
      else PO.t++;
      const RT = roomT[e.room] || (roomT[e.room] = { w: 0, l: 0, t: 0, last: [], types: {} });
      if (e.S === 1) RT.w++;
      else if (e.S === 0) RT.l++;
      else RT.t++;
      RT.last.push(e.S);
      const TT = RT.types[e.type] || (RT.types[e.type] = { w: 0, l: 0 });
      if (e.S === 1) TT.w++;
      else if (e.S === 0) TT.l++;
      e.xpBefore = xp;
      xp += 10 + (e.S === 1 ? 10 : e.S === 0.5 ? 5 : 0);
      e.xpAfter = xp;
      games_++;
      if (e.S === 1) wins++;
      if (e.S === 0.5) ties++;
    }
    C = { R, ev, my, opp, hist, per, roomT, xp, games: games_, wins, ties, memo: {} };
    return C;
  }
  /* levels: 40 XP for level 1 -> 2, ten more for each level after, top is 50 */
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
        r = c.R.find(x => x.k === e.room);
      const who = mine ? 'me' : e.room;
      const cur = out[e.type];
      if (cur && cur.who === who) {
        cur.def++;
        cur.last = e.t;
      } else
        out[e.type] = {
          who,
          name: mine ? nameOf(ME()) : r ? r.name : 'Friend',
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
      else if (e.S === 0 && rows['r:' + e.room]) rows['r:' + e.room].w++;
    }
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
    pct: x =>
      x && x.w + x.l + (x.t || 0) ? Math.round(((x.w + 0.5 * (x.t || 0)) / (x.w + x.l + (x.t || 0))) * 100) : 0,
  };
  window.GNSTATS = api;
  /*
   * Arcade Coins, worked out from every finished game (nothing stored, so past games pay in and
   * nothing pays twice). Values from specs/arcade-progression-nov30.md: finish a game 10, win +5,
   * beat your own best score in a score game +15.
   */
  (function () {
    const COIN = { done: 10, win: 5, rec: 15, day: 20, night: 50 };
    const COINSVG =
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
    const DAY0 = Math.round(Date.UTC(2026, 11, 1) / 864e5),
      GAP = 2 * 3600e3,
      GN_N = 5;
    const dayNo = t => {
      const d = new Date(t);
      return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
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
    const CATF = [
      ['board game', ['clue', 'race', 'life', 'trail', 'slides', 'battle', 'who', 'mtrain']],
      [
        'party game',
        ['tanks', 'knock', 'paint', 'simon', 'dg', 'bb', 'pong', 'hockey', 'rps', 'ice', 'surgeon', 'bingo'],
      ],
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
    const gTitle = k => {
      try {
        return (G[k] && G[k].title) || (window.gnTT ? gnTT(k) : k);
      } catch (_) {
        return k;
      }
    };
    function dayCh(n) {
      const r = rng(n * 2654435761);
      const g = POOL[Math.floor(r() * POOL.length)],
        cf = CATF[Math.floor(r() * CATF.length)];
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
      return [{ k: 'g', need: 1, type: g, txt: 'Play ' + gTitle(g), ic: '🎯' }, B, Cs[ci]].map((q, i) => ({
        ...q,
        id: n + '-' + i,
        coins: COIN.day,
      }));
    }
    /*
     * one game system: a TV game or a game vs Bot is the same game as on the phone. Frozen list, like
     * the ones above: add at the end only.
     */
    const TVF = {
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
        return TVF[t] || 'tv-' + t;
      } else return t;
      return TVF[t] || t;
    };
    const famW = c => {
      const o = {};
      for (const k of Object.keys(c.per)) {
        const f = fam(k);
        o[f] = (o[f] || 0) + c.per[k].w;
      }
      return o;
    };
    function dayCur(q, d) {
      const F = d.fy || d.ty;
      return q.k === 'g'
        ? d.ty.has(q.type) || F.has(q.type)
          ? 1
          : 0
        : q.k === 'cat'
          ? q.cat.some(t => d.ty.has(t) || F.has(t))
            ? 1
            : 0
          : q.k === 'n'
            ? d.n
            : q.k === 'w'
              ? d.w
              : q.k === 'rec'
                ? d.rec
                : q.k === 'ty'
                  ? d.ty.size
                  : 0;
    }
    function calc() {
      const S = window.GNSTATS;
      if (!S) return null;
      const c = S.compute();
      if (c.memo.wal) return c.memo.wal;
      let total = 0;
      const per = {},
        best = {},
        days = {},
        gnS = [],
        gnOpen = {};
      for (const e of c.ev) {
        const r = c.R.find(x => x.k === e.room),
          seat = r && r.seat;
        let n = COIN.done,
          parts = [['Played', COIN.done]];
        const lpP = e.g && e.g.lpPay && seat != null ? +e.g.lpPay[seat] : NaN;
        /* Lavi Party pays by place */ if (e.type === 'tv-tvparty' && isFinite(lpP) && lpP > 0) {
          n = lpP;
          parts = [['Lavi Party', lpP]];
        } else if (e.S === 1) {
          n += COIN.win;
          parts.push(['Win', COIN.win]);
        }
        const adP = e.type === 'tv-tvadv' && e.g && e.g.advPay && seat != null ? +e.g.advPay[seat] : 0;
        /* what the TV showed */ if (adP > n) {
          parts.push(['Adventure', adP - n]);
          n = adP;
        }
        const sc = seat ? scoreOf(e, seat) : null;
        if (sc != null) {
          const b = best[e.type];
          if (b != null && sc > b) {
            n += COIN.rec;
            parts.push(['New best', COIN.rec]);
          }
          if (b == null || sc > b) best[e.type] = sc;
        }
        if (e.t) {
          /* daily challenges */ const dn = dayNo(e.t);
          if (dn >= DAY0) {
            const d =
              days[dn] || (days[dn] = { ch: dayCh(dn), n: 0, w: 0, rec: 0, ty: new Set(), fy: new Set(), done: [] });
            d.n++;
            if (e.S === 1) d.w++;
            if (parts.some(p => p[0] === 'New best')) d.rec++;
            d.ty.add(e.type);
            d.fy.add(fam(e.type));
            d.ch.forEach((q, i) => {
              if (!d.done[i] && dayCur(q, d) >= q.need) {
                d.done[i] = e.room + '/' + e.id;
                n += q.coins;
                parts.push(['Daily challenge', q.coins]);
              }
            });
          }
          /*
           * Game Night: one evening with the same person, games no more than 2 hours apart; done at 5
           * games of 2+ different games
           */
          let s = gnOpen[e.room];
          if (!s || e.t - s.end > GAP) {
            if (s) gnS.push(s);
            s = gnOpen[e.room] = { room: e.room, start: e.t, end: e.t, n: 0, w: 0, l: 0, ty: new Set(), done: false };
          }
          s.end = e.t;
          s.n++;
          s.ty.add(e.type);
          if (e.S === 1) s.w++;
          else if (e.S === 0) s.l++;
          if (!s.done && s.n >= GN_N && s.ty.size >= 2) {
            s.done = e.room + '/' + e.id;
            n += COIN.night;
            parts.push(['Game Night', COIN.night]);
          }
        }
        const before = total;
        total += n;
        per[e.room + '/' + e.id] = { n, parts, before, after: total };
      }
      Object.values(gnOpen).forEach(s => gnS.push(s));
      gnS.sort((a, b) => a.end - b.end);
      return (c.memo.wal = { total, per, best, days, gn: gnS });
    }
    /* a Game Night is over once 2 hours pass with no game; only then is there a winner */
    const gnClosed = s => Date.now() - s.end > GAP;
    function nights() {
      const w = calc();
      const L = ((w && w.gn) || []).filter(s => s.done);
      const out = L.map(s => ({ ...s, closed: gnClosed(s), won: gnClosed(s) && s.w > s.l }));
      return out;
    }
    function today() {
      const w = calc(),
        dn = dayNo(Date.now());
      const d = (w && w.days[dn]) || { ch: dayCh(dn), n: 0, w: 0, rec: 0, ty: new Set(), done: [] };
      return { dn, list: d.ch.map((q, i) => ({ ...q, cur: Math.min(q.need, dayCur(q, d)), ok: !!d.done[i] })) };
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
      ['whole', '🌈', 'The Whole Collection', 'Try every game in the arcade', 250, 'A', c => [c.types, c.all]],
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
        c => [c.gnW, 1],
      ],
      ['gnwin2', '✌️', 'Double Trouble', 'Win 2 Game Nights in a row', 75, 'B', c => [c.gnW2, 2]],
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
      ['party10', '🥳', 'Party Animal', 'Play 10 games in one Game Night', 75, 'C', c => [c.gnMax, 10]],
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
            return (window.GNSTATS.skillOf(k) || 0) >= 1000;
          } catch (_) {
            return false;
          }
        },
      ],
    ];
    function trophies() {
      const S = window.GNSTATS;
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
        /* the game's own row counts its TV and vs Bot wins too */ const got = TRO.map(t => !!t[4](p, k));
        n += got.filter(Boolean).length;
        games.push({ type: k, title: gTitle(k), w: p.w, n: p.n, got });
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
      const S = window.GNSTATS;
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
        x.all = Object.keys(G).filter(k => G[k] && G[k].title).length;
      } catch (_) {
        x.all = 60;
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
    function achView() {
      const a = achCalc();
      if (!a || !a.list) return '';
      const got = a.list.filter(q => q.ok).length;
      if (window.TRS && !TRS.off) return dayView() + nightView();
      let h =
        dayView() +
        nightView() +
        `<h2 class="hs gnw-ah">Achievements <small>${got} of ${a.list.length}</small></h2><div class="gnw-ag">`;
      for (const q of a.list) {
        const hide = q.secret && !q.ok;
        const pct = q.max ? Math.round((q.cur / q.max) * 100) : 0;
        h += `<div class="gnw-a${q.ok ? ' ok' : ''}${hide ? ' sec' : ''}"><i>${hide ? '❔' : q.ic}</i><b>${hide ? 'Secret' : q.t}</b><small>${hide ? 'Keep playing to find it' : q.d}</small>${q.ok ? `<em>${COINSVG}${q.coins}</em>` : hide || q.max <= 1 ? `<em class="lk">${COINSVG}${q.coins}</em>` : `<span class="gnw-pb"><span style="width:${pct}%"></span></span><em class="lk">${q.cur}/${q.max}</em>`}</div>`;
      }
      return h + '</div>' + trophyView();
    }
    /* toast once per phone when a new one is earned (first run after the update only remembers, no flood of toasts) */
    function achToast() {
      try {
        if ((typeof practice !== 'undefined' && practice) || !me) return;
        const a = achCalc();
        if (!a || !a.list) return;
        const now = a.list.filter(q => q.ok).map(q => q.id),
          k = 'gn-ach2-' + me;
        let seen = null;
        try {
          seen = JSON.parse(localStorage.getItem(k) || 'null');
        } catch (e) {
          report(e);
        }
        localStorage.setItem(k, JSON.stringify(now));
        if (seen === null) return;
        const fresh = a.list.filter(q => q.ok && !seen.includes(q.id));
        fresh.forEach((q, i) =>
          setTimeout(
            () => {
              try {
                gnAchSay(`${q.ic} Achievement: ${q.t}! +${q.coins} coins`);
              } catch (e) {
                report(e);
              }
            },
            2600 + i * 2600,
          ),
        );
      } catch (e) {
        report(e);
      }
    }
    let atT = 0;
    new MutationObserver(() => {
      clearTimeout(atT);
      atT = setTimeout(achToast, 1200);
    }).observe(document.body, { childList: true });
    /* views: today's challenges, Game Nights, trophy shelf */
    const esc3 = v =>
      String(v).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
    function dayView() {
      const t = today();
      const got = t.list.filter(q => q.ok).length;
      let h = `<h2 class="hs gnw-ah">Today’s challenges <small>${got} of 3 done</small></h2><p class="gnw-sub2">New ones every day at midnight. Everyone gets the same three.</p><div class="gnw-dl">`;
      for (const q of t.list) {
        const pct = Math.round((q.cur / q.need) * 100);
        h += `<div class="gnw-d${q.ok ? ' ok' : ''}"><i>${window.TRS && !TRS.off ? TRS.em(q.ok ? '✅' : q.ic) : q.ok ? '✅' : q.ic}</i><span><b>${esc3(q.txt)}</b>${q.ok ? '<small>Done!</small>' : `<span class="gnw-pb"><span style="width:${pct}%"></span></span><small>${q.cur} of ${q.need}</small>`}</span><em class="${q.ok ? '' : 'lk'}">${COINSVG}${q.coins}</em></div>`;
      }
      return h + '</div>';
    }
    function dayHome() {
      try {
        if (typeof practice !== 'undefined' && practice) return '';
      } catch (e) {
        report(e);
      }
      const t = today();
      const got = t.list.filter(q => q.ok).length;
      const nx = t.list.find(q => !q.ok);
      return `<button class="gnwk gnday" data-act="tab" data-t="stats"><i class="gnday-i" aria-hidden="true">${window.TRS && !TRS.off ? TRS.em('🎯') : '🎯'}</i><span><b>Today’s challenges</b> · ${got === 3 ? 'all done!' : nx ? esc3(nx.txt) : ''}</span><em class="${got === 3 ? 'all' : ''}">${got} of 3</em></button>`;
    }
    function nightView() {
      const ns = nights();
      const w = calc();
      const op = ((w && w.gn) || []).find(s => !gnClosed(s) && !s.done);
      const now = ((w && w.gn) || []).find(s => !gnClosed(s) && s.done);
      const won = ns.filter(s => s.won).length;
      let h = `<h2 class="hs gnw-ah">Game Nights <small>${ns.length} played · ${won} won</small></h2><div class="gnw-gn">`;
      if (now)
        h += `<p><b>🎉 Game Night is on!</b> ${now.n} games so far tonight, ${now.w} wins for you. Keep going, it ends after 2 hours with no game.</p>`;
      else if (op)
        h += `<p><b>Tonight: ${op.n} of ${GN_N} games</b> <span class="gnw-pb"><span style="width:${Math.round((op.n / GN_N) * 100)}%"></span></span>Play ${GN_N - op.n} more${op.ty.size < 2 ? ' (at least 2 different games)' : ''} for a Game Night and ${COINSVG}${COIN.night}.</p>`;
      else
        h += `<p>Play ${GN_N} games with the same person in one evening (at least 2 different games) to finish a Game Night and earn ${COINSVG}${COIN.night}. Whoever wins more takes the Game Night Cup.</p>`;
      return h + '</div>';
    }
    function trophyView() {
      const tr = trophies();
      if (!tr) return '';
      let h = `<h2 class="hs gnw-ah">Trophy shelf <small>${tr.n} trophies</small></h2><div class="gnw-tro">`;
      h += `<div class="gnw-tr arc">${tr.arc.map(a => `<span class="gnw-t${a.n ? ' ok' : ''}" title="${esc3(a.d)}"><i>${a.ic}</i><b>${esc3(a.t)}${a.n > 1 ? ` ×${a.n}` : ''}</b><small>${a.n ? 'Earned' : esc3(a.d)}</small></span>`).join('')}</div>`;
      if (!tr.games.length) h += `<p class="gnw-sub2">Win a game to put your first trophy on the shelf.</p>`;
      for (const g of tr.games)
        h += `<div class="gnw-tg"><b>${esc3(g.title)}</b><span>${tr.TRO.map((t, i) => `<i class="${g.got[i] ? 'ok' : ''}" title="${t[2]}: ${t[3]}" aria-label="${t[2]} ${g.got[i] ? 'earned' : 'not yet: ' + t[3]}">${t[1]}</i>`).join('')}</span><small>${g.w} ${g.w === 1 ? 'win' : 'wins'}</small></div>`;
      return h + `</div><p class="gnw-sub2">🥉 1 win · 🥈 10 wins · 🥇 25 wins · 💎 Pro skill</p>`;
    }
    /* toasts once per phone for a finished challenge or Game Night (first run after the update only remembers) */
    function evToast() {
      try {
        if ((typeof practice !== 'undefined' && practice) || !me) return;
        const t = today(),
          ns = nights();
        const now = [
          ...t.list.filter(q => q.ok).map(q => 'd' + q.id),
          ...ns.map(s => 'n' + s.done),
          ...ns.filter(s => s.won).map(s => 'w' + s.done),
        ];
        const k = 'gn-ev2-' + me;
        let seen = null;
        try {
          seen = JSON.parse(localStorage.getItem(k) || 'null');
        } catch (e) {
          report(e);
        }
        localStorage.setItem(k, JSON.stringify(now.slice(-60)));
        if (seen === null) return;
        const say = [];
        t.list.forEach(q => {
          if (q.ok && !seen.includes('d' + q.id)) say.push(`🎯 Daily challenge done: ${q.txt}! +${q.coins} coins`);
        });
        ns.forEach(s => {
          if (!seen.includes('n' + s.done)) say.push(`🎉 Game Night finished! +${COIN.night} coins`);
          if (s.won && !seen.includes('w' + s.done)) say.push('🏆 You won the Game Night Cup!');
        });
        say.forEach((m, i) =>
          setTimeout(
            () => {
              try {
                gnAchSay(m);
              } catch (e) {
                report(e);
              }
            },
            1300 + i * 2600,
          ),
        );
      } catch (e) {
        report(e);
      }
    }
    let evT = 0;
    new MutationObserver(() => {
      clearTimeout(evT);
      evT = setTimeout(evToast, 1300);
    }).observe(document.body, { childList: true });
    const api = {
      COIN,
      COINSVG,
      achCalc,
      achView,
      dayView,
      dayHome,
      nightView,
      trophyView,
      trophies,
      nights,
      today,
      dayCh,

      coins() {
        const w = calc(),
          a = achCalc();
        return (w ? w.total : 0) + (a ? a.coins : 0);
      },
      forEv(e) {
        const w = calc();
        return w && e ? w.per[e.room + '/' + e.id] || null : null;
      },
      chip(cls) {
        return `<span class="gnw-chip ${cls || ''}">${COINSVG}<b>${api.coins().toLocaleString('en-US')}</b><small>coins</small></span>`;
      },
    };
    window.GNWAL = api;
    /* count the coin pill up on the result card */
    new MutationObserver(() => {
      document.querySelectorAll('.gss-pill.gnw:not([data-run])').forEach(p => {
        p.dataset.run = 1;
        const b = p.querySelector('b.tot');
        if (!b) return;
        const to = +b.dataset.to,
          fr = +b.dataset.fr;
        let reduce = false;
        try {
          reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (e) {
          report(e);
        }
        if (reduce || to === fr) {
          b.textContent = to.toLocaleString('en-US');
          return;
        }
        const t0 = performance.now() + 500,
          D = 900;
        const st = t => {
          const u = Math.max(0, Math.min(1, (t - t0) / D)),
            k = 1 - Math.pow(1 - u, 3);
          b.textContent = Math.round(fr + (to - fr) * k).toLocaleString('en-US');
          if (u < 1) requestAnimationFrame(st);
          else p.classList.add('pop');
        };
        requestAnimationFrame(st);
      });
    }).observe(document.body, { childList: true, subtree: true });
  })();

  /*
   * unlockables (: shoes, hats, outfits on your character): Shop. Coins left = coins earned - prices
   * of what you own (never stored, so it can't go wrong). What you own and wear lives on your saved
   * character (syncs to every room) and on this phone.
   */
  (function () {
    const W = window.GNWAL;
    if (!W) return;
    /* id, kind, name, price, look, unlock (null = coins, {a:achievement id} or {lv:level}) */
    const IT = [
      ['c-hearts', 'cel', 'Heart Rain', 200, '💗💖💕'],
      ['c-stars', 'cel', 'Star Shower', 200, '⭐🌟✨'],
      ['c-snow', 'cel', 'Snow Day', 200, '❄️⛄❄️'],
      ['c-coins', 'cel', 'Coin Fountain', 250, '🪙💰🪙'],
      ['c-party', 'cel', 'Party Time', 0, '🎉🎊🥳', { a: 'roll5' }],
      ['f-gold', 'frame', 'Gold Frame', 50, 'gold'],
      ['f-rose', 'frame', 'Rose Frame', 50, 'rose'],
      ['f-mint', 'frame', 'Mint Frame', 50, 'mint'],
      ['f-sky', 'frame', 'Sky Frame', 50, 'sky'],
      ['f-candy', 'frame', 'Candy Cane Frame', 100, 'candy'],
      ['f-snow', 'frame', 'Snowflake Frame', 100, 'snow'],
      ['f-rainbow', 'frame', 'Rainbow Frame', 150, 'rainbow'],
      ['f-galaxy', 'frame', 'Galaxy Frame', 350, 'galaxy'],
      ['f-champ', 'frame', 'Champion Frame', 0, 'champ', { a: 'champ25' }],
      ['f-crown', 'frame', 'Crown Frame', 0, 'crown', { lv: 10 }],
      ['t-cozy', 'title', 'Cozy Gamer', 50],
      ['t-lucky', 'title', 'Lucky Duck', 50],
      ['t-snack', 'title', 'Snack Captain', 50],
      ['t-pro', 'title', 'Game Night Pro', 75],
      ['t-board', 'title', 'Board Game Boss', 75],
      ['t-holiday', 'title', 'Holiday Hero', 75],
      ['t-legend', 'title', 'Arcade Legend', 300],
      ['t-owl', 'title', 'Night Owl', 0, null, { a: 'admirer' }],
      ['t-comeback', 'title', 'Comeback Champ', 0, null, { a: 'comeback' }],
      ['t-rival', 'title', 'Best Rival', 0, null, { a: 'rival10' }],
      ['t-ten', 'title', 'Level 10 Star', 0, null, { lv: 10 }],
      /* 3D wearables, fitted to every hair style (games/gnwear.js). s = slot: one item per slot */
      ['w-cap', 'wear', 'Ball Cap', 75, { w: 'cap', s: 'head' }],
      ['w-bow', 'wear', 'Hair Bow', 50, { w: 'bow', s: 'hair' }],
      ['w-glr', 'wear', 'Round Glasses', 75, { w: 'glasses_round', s: 'face' }],
      ['w-glh', 'wear', 'Heart Sunglasses', 75, { w: 'glasses_heart', s: 'face' }],
      ['w-gla', 'wear', 'Aviators', 100, { w: 'glasses_aviator', s: 'face' }],
      ['w-hoops', 'wear', 'Gold Hoops', 50, { w: 'hoops', s: 'ears' }],
      ['w-stars', 'wear', 'Star Earrings', 75, { w: 'star_earrings', s: 'ears' }],
      ['w-pack', 'wear', 'Backpack', 100, { w: 'backpack', s: 'back' }],
      /* set 2 */ ['w-skates', 'wear', 'Roller Skates', 100, { w: 'roller_skates', s: 'feet' }],
      ['w-plat', 'wear', 'Platform Sneakers', 75, { w: 'platform_sneakers', s: 'feet' }],
      ['w-slides', 'wear', 'Fluffy Slides', 75, { w: 'fluffy_slides', s: 'feet' }],
      /* set 3 */ ['w-denim', 'wear', 'Denim Jacket', 150, { w: 'denim_jacket', s: 'body' }],
      ['w-moto', 'wear', 'Moto Jacket', 150, { w: 'moto_jacket', s: 'body' }],
      ['w-tee', 'wear', 'Graphic Tee', 75, { w: 'graphic_tee', s: 'body' }],
      /* set 8 */ ['w-beanie', 'wear', 'Pom Beanie', 75, { w: 'beanie', s: 'head' }],
      ['w-bucket', 'wear', 'Bucket Hat', 75, { w: 'bucket_hat', s: 'head' }],
      ['w-frk', 'wear', 'Freckles', 50, { w: 'freckles', s: 'cheek' }],
      ['w-gems', 'wear', 'Face Gems', 75, { w: 'face_gems', s: 'cheek' }],
      ['w-sun', 'wear', 'Sun Hat', 75, { w: 'sun_hat', s: 'head' }],
      ['w-beret', 'wear', 'Beret', 75, { w: 'beret', s: 'head' }],
      ['w-cowb', 'wear', 'Cowboy Hat', 100, { w: 'cowboy_hat', s: 'head' }],
      ['w-cat', 'wear', 'Cat Ears', 50, { w: 'cat_ears', s: 'head' }],
      ['w-flcr', 'wear', 'Flower Crown', 75, { w: 'flower_crown', s: 'head' }],
      ['w-bclip', 'wear', 'Butterfly Clips', 50, { w: 'butterfly_clips', s: 'hair' }],
      ['w-glst', 'wear', 'Star Glasses', 75, { w: 'glasses_star', s: 'face' }],
      ['w-glct', 'wear', 'Cat-eye Glasses', 75, { w: 'glasses_cateye', s: 'face' }],
      ['w-hearts', 'wear', 'Heart Earrings', 50, { w: 'heart_earrings', s: 'ears' }],
      ['w-pearl', 'wear', 'Pearl Necklace', 75, { w: 'pearl_necklace', s: 'neck' }],
      ['w-locket', 'wear', 'Heart Locket', 75, { w: 'heart_locket', s: 'neck' }],
      ['w-scarf', 'wear', 'Cozy Scarf', 75, { w: 'cozy_scarf', s: 'neck' }],
      ['w-wings', 'wear', 'Butterfly Wings', 150, { w: 'butterfly_wings', s: 'back' }],
      ['w-vars', 'wear', 'Varsity Jacket', 150, { w: 'varsity_jacket', s: 'body' }],
      ['w-socc', 'wear', 'Soccer Jersey', 100, { w: 'soccer_jersey', s: 'body' }],
      ['w-strp', 'wear', 'Striped Tee', 50, { w: 'striped_tee', s: 'body' }],
      ['w-tied', 'wear', 'Tie-dye Tee', 75, { w: 'tiedye_tee', s: 'body' }],
      ['w-hswt', 'wear', 'Heart Sweater', 100, { w: 'heart_sweater', s: 'body' }],
      ['w-fldr', 'wear', 'Flower Dress', 150, { w: 'flower_dress', s: 'legs' }],
      ['w-dotd', 'wear', 'Polka Dot Dress', 150, { w: 'dotty_dress', s: 'legs' }],
      ['w-mary', 'wear', 'Mary Janes', 75, { w: 'mary_janes', s: 'feet' }],
      ['w-comb', 'wear', 'Combat Boots', 75, { w: 'combat_boots', s: 'feet' }],
      ['w-hsnk', 'wear', 'Heart Sneakers', 75, { w: 'heart_sneakers', s: 'feet' }],
      /* set 4 */ ['w-dress', 'wear', 'Party Dress', 150, { w: 'party_dress', s: 'legs' }],
      ['w-pleat', 'wear', 'Pleated Skirt', 100, { w: 'pleated_skirt', s: 'legs' }],
      /* set 9 */ ['w-mjean', 'wear', 'Jean Mini', 75, { w: 'mini_jean', s: 'legs' }],
      ['w-mlace', 'wear', 'Lace Mini', 75, { w: 'mini_lace', s: 'legs' }],
      ['w-mten', 'wear', 'Tennis Skirt', 75, { w: 'mini_tennis', s: 'legs' }],
      ['w-mlea', 'wear', 'Leather Mini', 100, { w: 'mini_leather', s: 'legs' }],
      ['w-mwrap', 'wear', 'Wrap Mini', 75, { w: 'mini_wrap', s: 'legs' }],
      ['w-mcargo', 'wear', 'Cargo Mini', 75, { w: 'mini_cargo', s: 'legs' }],
      ['w-mtier', 'wear', 'Tiered Mini', 75, { w: 'mini_tier', s: 'legs' }],
      ['w-mseq', 'wear', 'Sequin Mini', 100, { w: 'mini_sequin', s: 'legs' }],
      ['w-mleo', 'wear', 'Leopard Mini', 100, { w: 'mini_leopard', s: 'legs' }],
      ['w-baggy', 'wear', 'Baggy Jeans', 100, { w: 'baggy_jeans', s: 'legs' }],
      ['w-flare', 'wear', 'Flare Leggings', 75, { w: 'flare_leggings', s: 'legs' }],
      /*
       * unlockables: worn on your character (look = which saved character field and value). Prices
       * from the spec: accessory 50, outfit 150, premium outfit 350
       */
      ['s-hi', 'wear', 'High-tops', 50, { w: 'high_tops', s: 'feet' }],
      ['s-rain', 'wear', 'Rain Boots', 50, { w: 'rain_boots', s: 'feet' }],
      ['s-snow', 'wear', 'Snow Boots', 50, { w: 'snow_boots', s: 'feet' }],
      ['s-elf', 'wear', 'Elf Shoes', 50, { w: 'elf_shoes', s: 'feet' }],
      ['s-bunny', 'wear', 'Bunny Slippers', 75, { w: 'bunny_slippers', s: 'feet' }],
      ['s-cowboy', 'wear', 'Cowboy Boots', 75, { w: 'cowboy_boots', s: 'feet' }],
      ['s-lite', 'wear', 'Light-up Sneakers', 100, { w: 'light_sneakers', s: 'feet' }],
      ['s-skate', 'wear', 'Ice Skates', 100, { w: 'ice_skates', s: 'feet' }],
      ['s-gold', 'wear', 'Gold Sneakers', 0, { w: 'gold_sneakers', s: 'feet' }, { a: 'champ25' }],
      ['h-party', 'wear', 'Party Hat', 50, { w: 'party_hat', s: 'head' }],
      ['h-bunny', 'wear', 'Bunny Ears', 50, { w: 'bunny_ears', s: 'head' }],
      ['h-chef', 'wear', 'Chef Hat', 50, { w: 'chef_hat', s: 'head' }],
      ['h-deer', 'wear', 'Reindeer Antlers', 75, { w: 'antlers', s: 'head' }],
      ['h-phones', 'wear', 'Headphones', 75, { w: 'headphones', s: 'head' }],
      ['h-pirate', 'wear', 'Pirate Hat', 75, { w: 'pirate_hat', s: 'head' }],
      ['h-tiara', 'wear', 'Tiara', 100, { w: 'tiara', s: 'head' }],
      ['h-wizard', 'wear', 'Wizard Hat', 100, { w: 'wizard_hat', s: 'head' }],

      ['o-ugly', 'wear', 'Holiday Sweater', 150, { w: 'holiday_sweater', s: 'body' }],
      ['o-pj', 'wear', 'Pajamas', 150, { w: 'pajamas', s: 'body' }],
      ['o-chef', 'wear', 'Chef Coat', 150, { w: 'chef_coat', s: 'body' }],
      ['o-puff', 'wear', 'Puffer Jacket', 150, { w: 'puffer', s: 'body' }],
      ['o-hero', 'wear', 'Superhero Suit', 350, { w: 'superhero', s: 'body' }, { a: 'comeback' }],
      /* looks inside games, in your player colour. look = {g:game, d:design} */
      ['gb-galaxy', 'game', 'Galaxy Ball', 100, { g: 'bowl', d: 'galaxy' }],
      ['gb-disco', 'game', 'Disco Ball', 100, { g: 'bowl', d: 'disco' }],
      ['gb-beach', 'game', 'Beach Ball', 75, { g: 'bowl', d: 'beach' }],
      ['gb-gold', 'game', 'Gold Ball', 0, { g: 'bowl', d: 'gold' }, { a: 'star100' }],
      ['gk-car', 'game', 'Roadster', 150, { g: 'kart', d: 'car' }],
      ['gk-truck', 'game', 'Monster Truck', 150, { g: 'kart', d: 'truck' }],
      ['gk-moto', 'game', 'Motorcycle', 150, { g: 'kart', d: 'moto' }],
      ['gk-buggy', 'game', 'Dune Buggy', 150, { g: 'kart', d: 'buggy' }],
      ['gk-scooter', 'game', 'Scooter', 150, { g: 'kart', d: 'scooter' }],
      ['gk-hotdog', 'game', 'Hot Dog Car', 150, { g: 'kart', d: 'hotdog' }],
      ['gk-flame', 'game', 'Flames', 100, { g: 'kart', d: 'flame' }],
      ['gk-stripe', 'game', 'Racing Stripes', 75, { g: 'kart', d: 'stripe' }],
      ['gk-check', 'game', 'Checkers', 75, { g: 'kart', d: 'check' }],
      ['gk-star', 'game', 'Stars', 75, { g: 'kart', d: 'star' }],
      ['gk-gold', 'game', 'Gold Kart', 0, { g: 'kart', d: 'gold' }, { a: 'roll5' }],
      ['gg-smile', 'game', 'Smiley', 50, { g: 'golf', d: 'smile' }],
      ['gg-star', 'game', 'Star Ball', 50, { g: 'golf', d: 'star' }],
      ['gg-rainbow', 'game', 'Rainbow', 75, { g: 'golf', d: 'rainbow' }],
      ['gg-glow', 'game', 'Glow Ball', 75, { g: 'golf', d: 'glow' }],
      ['gg-gold', 'game', 'Gold Ball', 0, { g: 'golf', d: 'gold' }, { a: 'record' }],
      ['gc-star', 'game', 'Star Discs', 50, { g: 'c4', d: 'star' }],
      ['gc-heart', 'game', 'Heart Discs', 50, { g: 'c4', d: 'heart' }],
      ['gc-smile', 'game', 'Smiley Discs', 50, { g: 'c4', d: 'smile' }],
      ['gc-swirl', 'game', 'Swirl Discs', 75, { g: 'c4', d: 'swirl' }],
      ['gc-gold', 'game', 'Gold Discs', 0, { g: 'c4', d: 'gold' }, { a: 'gnwin' }],
      /* set 5: game items in the TV games (games/gngi.js) + win moves on the podium */
      ['gi-paw', 'game', 'Paw Print Bags', 75, { g: 'corn', d: 'paw' }],
      ['gi-check', 'game', 'Checker Bags', 75, { g: 'corn', d: 'check' }],
      ['gi-flame', 'game', 'Flame Flights', 50, { g: 'dart', d: 'flame' }],
      ['gi-star', 'game', 'Star Flights', 50, { g: 'dart', d: 'star' }],
      ['gi-crown', 'game', 'Crown Pawns', 100, { g: 'pawn', d: 'crown' }],
      ['gi-cat', 'game', 'Kitty Pawns', 75, { g: 'pawn', d: 'cat' }],
      ['gi-galaxy', 'game', 'Galaxy Dice', 100, { g: 'dice', d: 'galaxy' }],
      ['gi-neon', 'game', 'Neon Mallet', 75, { g: 'mallet', d: 'neon' }],
      ['gi-swirl', 'game', 'Swirl Mallet', 75, { g: 'mallet', d: 'swirl' }],
      ['gi-putt', 'game', 'Classic Putter', 75, { g: 'putt', d: 'blade' }],
      ['gm-dance', 'game', 'Victory Dance', 100, { g: 'win', d: 'victory_dance' }],
      ['gm-jump', 'game', 'Happy Jump', 75, { g: 'win', d: 'happy_jump' }],
      ['gm-spin', 'game', 'Spin', 75, { g: 'win', d: 'spin' }],
      ['gm-bow', 'game', 'Take a Bow', 50, { g: 'win', d: 'bow' }],
      ['gm-moon', 'game', 'Moonwalk', 150, { g: 'win', d: 'moonwalk' }],
      ['gm-flop', 'game', 'Funny Flop', 100, { g: 'win', d: 'funny_flop' }],
      ['gm-shrug', 'game', 'Shrug', 50, { g: 'win', d: 'shrug' }],
      /* bonus content: new things to play, bought once for keeps */
      [
        'bp-xmas',
        'bonus',
        'Christmas Word Pack',
        250,
        {
          g: 'ws',
          ic: '🎄🍪🎅',
          txt: '5 new Word Search themes: Santa’s Workshop, Christmas Cookies, Trim the Tree, Snow Day, Holiday Party',
        },
      ],
      [
        'bp-cozy',
        'bonus',
        'Cozy Word Pack',
        250,
        {
          g: 'ws',
          ic: '☕🧦📚',
          txt: '5 new Word Search themes: Pajama Party, Hot Cocoa, Baking Day, Bookstore, Rainy Day',
        },
      ],
      [
        'bp-adv',
        'bonus',
        'Adventure Word Pack',
        250,
        {
          g: 'ws',
          ic: '🏴‍☠️🦖🧚',
          txt: '5 new Word Search themes: Pirates, Dinosaurs, Fairy Tales, Superheroes, Jungle Safari',
        },
      ],
      [
        'bp-magic',
        'bonus',
        'Magic Word Pack',
        250,
        {
          g: 'ws',
          ic: '🦄🧜‍♀️🐉',
          txt: '5 new Word Search themes: Unicorns, Mermaids, Dragons, Magic School, Fairy Garden',
        },
      ],
      [
        'bp-sport',
        'bonus',
        'Sports Star Word Pack',
        250,
        {
          g: 'ws',
          ic: '⚽🏀⛸️',
          txt: '5 new Word Search themes: Soccer, Basketball, Gymnastics, Swimming, Ice Skating',
        },
      ],
      [
        'bp-world',
        'bonus',
        'Around the World Word Pack',
        250,
        { g: 'ws', ic: '🗼🗽🏯', txt: '5 new Word Search themes: Italy, Japan, Mexico, Paris, Hawaii' },
      ],
      [
        'bp-nature',
        'bonus',
        'Wild Places Word Pack',
        250,
        {
          g: 'ws',
          ic: '🌋🌵🌌',
          txt: '5 new Word Search themes: Rainforest, Desert, Mountains, Night Sky, Under the Sea',
        },
      ],
      [
        'bp-party',
        'bonus',
        'Party Time Word Pack',
        250,
        {
          g: 'ws',
          ic: '🎂🎡🎤',
          txt: '5 new Word Search themes: Birthday Party, Carnival, Theme Park, Talent Show, Arcade',
        },
      ],
      [
        'bp-pets',
        'bonus',
        'Pet Shop Word Pack',
        250,
        {
          g: 'ws',
          ic: '🐶🐱🐴',
          txt: '5 new Word Search themes: Puppies, Kittens, Horse Stable, Bunny Hutch, Aquarium',
        },
      ],
      [
        'bp-marvel',
        'bonus',
        'Marvel Heroes Word Pack',
        250,
        {
          g: 'ws',
          ic: '🕷️🛡️🔨',
          txt: '5 new Word Search themes: Avengers, Spider-Man, X-Men, Wakanda, Fantastic Four',
        },
      ],
      [
        'bp-cosmic',
        'bonus',
        'Marvel Cosmic Word Pack',
        250,
        {
          g: 'ws',
          ic: '🚀🌌🔮',
          txt: '5 new Word Search themes: Guardians of the Galaxy, Asgard, Doctor Strange, Captain Marvel, Ant-Man and the Wasp',
        },
      ],
      [
        'bp-usf',
        'bonus',
        'Universal Studios Word Pack',
        250,
        {
          g: 'ws',
          ic: '🎬🍌🎢',
          txt: '5 new Word Search themes: Minion Land, Springfield, Diagon Alley, DreamWorks Land, Hollywood',
        },
      ],
      [
        'bp-ioa',
        'bonus',
        'Islands of Adventure Word Pack',
        250,
        {
          g: 'ws',
          ic: '🦖🏰🐟',
          txt: '5 new Word Search themes: Hogsmeade, Jurassic Park, Seuss Landing, Toon Lagoon, Skull Island',
        },
      ],
      [
        'bp-epic',
        'bonus',
        'Epic Universe Word Pack',
        250,
        {
          g: 'ws',
          ic: '🌠🐉🍄',
          txt: '5 new Word Search themes: Celestial Park, Super Nintendo World, Isle of Berk, Dark Universe, Ministry of Magic',
        },
      ],
      [
        'bp-cartoon',
        'bonus',
        'Cartoon TV Word Pack',
        250,
        {
          g: 'ws',
          ic: '🧽🐶📺',
          txt: '5 new Word Search themes: SpongeBob, Bluey, Scooby-Doo, PAW Patrol, Phineas and Ferb',
        },
      ],
      [
        'bp-tvnight',
        'bonus',
        'TV Night Word Pack',
        250,
        {
          g: 'ws',
          ic: '🛋️☕🍰',
          txt: '5 new Word Search themes: Friends, Full House, Stranger Things, Gilmore Girls, Bake Off',
        },
      ],
    ].map(a => ({ id: a[0], kind: a[1], name: a[2], price: a[3], look: a[4], un: a[5] || null }));
    const BY = {};
    IT.forEach(i => (BY[i.id] = i));
    const GAMEN = {
      bowl: 'Bowling balls',
      kart: 'Kart Dash rides and paint',
      golf: 'Mini Golf balls',
      c4: 'Connect 4 discs',
      putt: 'Mini Golf putter',
      corn: 'Cornhole bags',
      dart: 'Dart flights',
      pawn: 'Sorry! pawns',
      dice: 'Lavi Party dice',
      mallet: 'Air Hockey mallets',
      win: 'Win moves (when you win on the TV)',
    };
    const KIND = {
      wear: ['Wear it in 3D', 'On your 3D character in every game. Tap a picture to pick its color'],
      bonus: ['Bonus content', 'New things to play. Buy once, keep forever'],
      game: ['Game looks', 'Inside the games, in your color. Looks only, same game'],
      shoes: ['Shoes', 'On your character, everywhere you play'],
      hat: ['Hats', 'Shows in every game picture'],
      outfit: ['Outfits', 'Your whole look on the big screens'],
      cel: ['Win celebrations', 'Plays on the results screen when you win'],
      frame: ['Avatar frames', 'Goes around your picture'],
      title: ['Titles', 'Shows under your name'],
    };
    const SLOT = { cel: 'cel', frame: 'frame', title: 'title' };
    const slotOf = i => (i.kind === 'game' ? 'g-' + i.look.g : i.kind === 'wear' ? 'w-' + i.look.s : SLOT[i.kind]);
    const isCh = i => i.kind === 'shoes' || i.kind === 'hat' || i.kind === 'outfit';
    const DEF = { shs: 0, hat: 0, top: 0 };
    const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const meId = () => {
      try {
        return me;
      } catch (_) {
        return null;
      }
    };
    const isPrac = () => {
      try {
        return !!practice;
      } catch (_) {
        return false;
      }
    };
    const LK = () => 'gn-shop-' + meId(),
      SK = () => 'gn-shop-seen-' + meId();
    function load() {
      const c = (window.chars || {})[meId()];
      const s1 = (c && c.shop) || null;
      let s2 = null;
      try {
        s2 = JSON.parse(localStorage.getItem(LK()) || 'null');
      } catch (e) {
        report(e);
      }
      const own = [...new Set([...((s1 && s1.own) || []), ...((s2 && s2.own) || [])])].filter(
        id => BY[id] && BY[id].price > 0,
      );
      const wear = { ...((s2 && s2.wear) || {}), ...((s1 && s1.wear) || {}) };
      const gcol = { ...((s2 && s2.gcol) || {}), ...((s1 && s1.gcol) || {}) };
      return { own, wear, gcol };
    }
    function save(s, ch) {
      try {
        localStorage.setItem(LK(), JSON.stringify(s));
      } catch (e) {
        report(e);
      }
      /* only onto a character that already exists, so the welcome / make-your-character steps still run for new players */
      try {
        const c = (window.chars || {})[meId()];
        if (c && !isPrac()) store.setChar(meId(), { ...c, ...(ch || {}), shop: s });
      } catch (e) {
        report(e);
      }
      /* the character maker is open: keep its copy in step so its Save can't undo a purchase */
      try {
        const E = CH.editing();
        if (E && E.d && document.getElementById('chx')) {
          E.d.shop = s;
          if (ch) {
            Object.assign(E.d, ch);
            E.dirty = true;
          }
          CH.paint();
        }
      } catch (e) {
        report(e);
      }
    }
    function hasChar() {
      try {
        return !!(window.chars || {})[meId()];
      } catch (_) {
        return false;
      }
    }
    function myLook() {
      try {
        return CH.get(meId());
      } catch (_) {
        return null;
      }
    }
    function onMe(i) {
      const c = myLook();
      return !!c && (c[i.look.k] || 0) === i.look.v;
    }
    function spent(s) {
      return s.own.reduce((t, id) => t + (BY[id] ? BY[id].price : 0), 0);
    }
    function left() {
      const s = load();
      return Math.max(0, W.coins() - spent(s));
    }
    function lvNow() {
      try {
        return window.GNSTATS.level().L || 1;
      } catch (_) {
        return 1;
      }
    }
    function req(i) {
      if (!i.un) return null;
      if (i.un.lv) {
        const L = lvNow();
        return { ok: L >= i.un.lv, txt: `Reach level ${i.un.lv}`, cur: Math.min(L, i.un.lv), max: i.un.lv };
      }
      const a = W.achCalc();
      const q = a && a.list ? a.list.find(x => x.id === i.un.a) : null;
      if (!q) return { ok: false, txt: 'Earn an achievement', cur: 0, max: 1 };
      return {
        ok: q.ok,
        txt: q.secret && !q.ok ? 'Find a secret achievement' : `Earn “${q.t}”`,
        cur: q.cur,
        max: q.max,
        secret: q.secret && !q.ok,
      };
    }
    function has(i, s) {
      return i.price > 0 ? s.own.includes(i.id) : !!(req(i) || {}).ok;
    }
    /* the maker asks this: is this hat / top / shoe style a shop item you don't have yet? */
    /*
     * which look player p uses in game g: '' or '|design'. Read from their saved character so both
     * phones agree; only counts if they really own it
     */
    window.GNGL = (p, g) => {
      try {
        const s = p === meId() ? load() : ((window.chars || {})[p] || {}).shop || {};
        const id = (s.wear || {})['g-' + g],
          i = id && BY[id];
        if (!i || i.kind !== 'game' || i.look.g !== g) return '';
        if (p === meId() ? !has(i, s) : i.price > 0 && !(s.own || []).includes(id)) return '';
        return '|' + i.look.d;
      } catch (_) {
        return '';
      }
    };
    window.GNOWN = id => {
      const i = BY[id];
      return !!i && has(i, load());
    };
    /* bought game items for the 'Your gear' row on game sheets */
    window.GNGEAR = {
      list: g => {
        const s = load();
        return IT.filter(i => i.kind === 'game' && i.look.g === g && has(i, s)).map(i => ({ id: i.id, name: i.name }));
      },
      cur: g => {
        const s = load(),
          id = (s.wear || {})['g-' + g],
          i = id && BY[id];
        return i && has(i, s) ? id : '';
      },
      set: (g, id) => {
        const s = load();
        s.wear = s.wear || {};
        s.wear['g-' + g] = id || '';
        save(s);
      },
      pic: (id, size) => {
        const k = gi3Pick(id);
        return GNI3().then(m => m.snapshot(id, { col: k.c, fin: k.f, size: size || 112 }));
      },
    };
    const GI3IMG = {};
    /* ready <img> of item id in colour c + finish f (null while it loads); GNI3P: same for what player p uses in game g */
    window.GNI3S = (id, c, f, o) => {
      o = o || {};
      const key = [id, c, f, o.size || 192, o.yaw, o.pitch, !!o.noTee].join('|');
      const e = GI3IMG[key];
      if (e) return e.ok ? e.img : null;
      const im = new Image(),
        en = (GI3IMG[key] = { img: im, ok: false });
      im.onload = () => {
        en.ok = true;
        try {
          (o.done || undefined || (() => {}))(id);
        } catch (e) {
          report(e);
        }
      };
      GNI3()
        .then(m => m.snapshot(id, { col: c, fin: f, size: o.size || 192, yaw: o.yaw, pitch: o.pitch, noTee: o.noTee }))
        .then(u => fetch(u))
        .then(r => r.blob())
        .then(b => {
          im.src = URL.createObjectURL(b);
        })
        .catch(e => console.warn('items3d', e));
      return null;
    };
    window.GNI3P = (p, g, o) => {
      try {
        const k = GNGL3(p, g);
        if (!k) return null;
        let c = k.c;
        /*
         * both players' pieces share the screen here: a pick too close to the other player's colour
         * falls back to your own colour
         */
        if (g !== 'kart' && !GI3FX.has(k.id)) {
          const q = p === 'p1' ? 'p2' : 'p1',
            h = x => {
              x = String(x || '').replace('#', '');
              return [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16) || 0);
            },
            A = h(c),
            B = h(PCOL[q]);
          if (PCOL[q] && Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) < 110) c = PCOL[p] || c;
        }
        return GNI3S(k.id, c, k.f, o);
      } catch (_) {
        return null;
      }
    };
    window.GNI3O = {
      bowl: { size: 144, pitch: 8, noTee: 1 },
      golf: { size: 128, pitch: 40, noTee: 1 },
      c4: { size: 128, pitch: 0 },
    };
    /* warm up what everyone wears, so the games have it ready */
    setTimeout(() => {
      try {
        const ps = Object.keys(window.chars || {});
        for (const p of ps) for (const g of ['bowl', 'golf', 'c4']) if (GNGL3(p, g)) GNI3P(p, g, GNI3O[g]);
      } catch (e) {
        report(e);
      }
    }, 2500);
    /*
     * GNI3: game looks are real 3D items. GNGL3(p,g) -> {id,d,c,f} or null; c = picked colour (else
     * player colour), f = finish
     */
    window.GNGL3 = (p, g) => {
      try {
        const d = GNGL(p, g);
        if (!d) return null;
        const s = p === meId() ? load() : ((window.chars || {})[p] || {}).shop || {};
        const id = (s.wear || {})['g-' + g];
        const k = (s.gcol || {})[id] || {};
        return { id, d: d.slice(1), c: k.c || PCOL[p] || '#FF4F8B', f: k.f || (GI3FX.has(id) ? 'metallic' : 'glossy') };
      } catch (_) {
        return null;
      }
    };
    W.addItems = arr => {
      (arr || []).forEach(a => {
        const i = Array.isArray(a)
          ? { id: a[0], kind: a[1], name: a[2], price: a[3], look: a[4], un: a[5] || null }
          : a;
        if (!i || !i.id || BY[i.id]) return;
        IT.push(i);
        BY[i.id] = i;
      });
    };
    window.GNLOCK = (k, v) => {
      const i = IT.find(x => isCh(x) && x.look.k === k && x.look.v === v);
      if (!i) return false;
      return !has(i, load());
    };
    function worn(kind) {
      const s = load();
      const id = s.wear[SLOT[kind]];
      const i = id && BY[id];
      return i && has(i, s) ? i : null;
    }
    /* new free unlocks get a NEW tag until you open the shop */
    function freshIds() {
      let seen = [];
      try {
        seen = JSON.parse(localStorage.getItem(SK()) || '[]');
      } catch (e) {
        report(e);
      }
      return IT.filter(i => i.un && (req(i) || {}).ok && !seen.includes(i.id)).map(i => i.id);
    }
    function markSeen() {
      try {
        localStorage.setItem(SK(), JSON.stringify(IT.filter(i => i.un && (req(i) || {}).ok).map(i => i.id)));
      } catch (e) {
        report(e);
      }
    }
    /* featured: 3 coin items that change each week; they stay in the shop after the week too */
    function featured() {
      const wk = Math.floor((Date.now() / 864e5 + 3) / 7);
      const pool = IT.filter(i => i.price > 0);
      const out = [];
      let k = wk * 7919;
      while (out.length < 3 && out.length < pool.length) {
        k = (k * 1103515245 + 12345) % 2147483648;
        const p = pool[k % pool.length];
        if (!out.includes(p)) out.push(p);
      }
      return out;
    }

    const GI3PAL = [
      '#FF6FB5',
      '#FF5A4E',
      '#FF9F1C',
      '#FFD23F',
      '#7CE06A',
      '#2DBE7E',
      '#2EC4B6',
      '#3DA9FC',
      '#3A4BC8',
      '#9B6BFF',
      '#2B2733',
      '#F4F1F8',
    ];
    const GI3FIN = [
      ['glossy', 'Glossy'],
      ['matte', 'Matte'],
      ['metallic', 'Metallic'],
      ['glitter', 'Glitter'],
      ['glow', 'Glow'],
    ];
    const GI3FX = new Set(['gb-gold', 'gg-gold', 'gc-gold', 'gk-gold']);
    window.GNI3 = () =>
      window.items3dModule ||
      (window.items3dModule = import('./items3d/gnitems3d.js').then(async m => {
        await m.init({ r3: new URL('./items3d/r3/', location.href).href });
        return m;
      }));
    {
      const g0 = window.GNI3;
      window.GNI3 = () =>
        g0()
          .catch(e => {
            console.warn('items3d', e);
            return {};
          })
          .then(m => (window.GNGI ? GNGI.wrapI3(m) : m));
    }
    function gi3Pick(id) {
      const k = (load().gcol || {})[id] || {};
      return {
        c: k.c || PCOL[meId()] || '#FF4F8B',
        f: k.f || (GI3FX.has(id) ? 'metallic' : 'glossy'),
        h: k.h || '#202228',
      };
    }
    try {
      window.GNGI && (GNGI.col2Of = id => gi3Pick(id).h);
    } catch (e) {
      report(e);
    }
    function gi3Wrap(i, h) {
      return `<span class="gnw-gi3" data-gni3="${i.id}" role="button" tabindex="0" aria-label="See ${esc2(i.name)} in 3D and pick its color">${h}<i class="gni3-b" aria-hidden="true">🎨</i></span>`;
    }
    let gi3dt = null,
      gi3v = null;
    function gi3Sheet() {
      const i = BY[gi3dt];
      if (!i) return '';
      const s = load(),
        k = gi3Pick(i.id),
        own = has(i, s),
        fx = GI3FX.has(i.id);
      const me = PCOL[meId()] || '#FF4F8B';
      const pal = [me, ...GI3PAL.filter(c => c.toLowerCase() !== me.toLowerCase())];
      return `<div class="gni3-dt" role="dialog" aria-label="${esc2(i.name)}"><button class="gnw-x gni3-x" data-gni3x="1" aria-label="Close">✕</button>
      <canvas class="gni3-cv" role="img" aria-label="${esc2(i.name)}"></canvas>
      ${fx ? '' : `<h4>${i.look && i.look.g === 'putt' ? 'Head color' : 'Color'}</h4><div class="gni3-sw">${pal.map((c, n) => `<button class="gni3-c${c.toLowerCase() === k.c.toLowerCase() ? ' on' : ''}" data-gni3c="${c}" style="--c:${c}" aria-label="${n ? 'Color ' + c : 'Your color'}">${n ? '' : '<i>you</i>'}</button>`).join('')}</div>`}
      ${window.GNGI && GNGI.IDS[i.id] ? (i.look.g === 'putt' ? `<h4>Grip color</h4><div class="gni3-sw">${['#202228', ...pal].map((c, n) => `<button class="gni3-c${c.toLowerCase() === k.h.toLowerCase() ? ' on' : ''}" data-gni3h="${c}" style="--c:${c}" aria-label="Grip color ${c}"></button>`).join('')}</div>` : '') : `<h4>Finish</h4><div class="gni3-fn">${GI3FIN.map(([f, n]) => `<button class="gni3-f${f === k.f ? ' on' : ''}" data-gni3f="${f}">${n}</button>`).join('')}</div>`}
      <p class="gnw-sub">${own ? 'Colors and finishes are free. Your pick shows in the game.' : 'Try any color. Once it’s yours, every color and finish is free.'}</p>
      <div class="gni3-card">${card(i, s, [])}</div></div>`;
    }
    function gi3After() {
      if (!ov) return;

      if (gi3v) {
        gi3v.dispose();
        gi3v = null;
      }
      if (gi3dt) {
        const w = document.createElement('div');
        w.className = 'gni3-wrap';
        w.innerHTML = gi3Sheet();
        ov.querySelector('.gnw-sh').appendChild(w);
        const cv = w.querySelector('.gni3-cv'),
          k = gi3Pick(gi3dt);
        GNI3()
          .then(m => {
            if (!cv.isConnected) return;
            gi3v = m.view(cv, gi3dt, { col: k.c, fin: k.f });
          })
          .catch(e => {
            console.warn('items3d', e);
            cv.replaceWith(
              Object.assign(document.createElement('div'), { className: 'gni3-fb', innerHTML: prev(BY[gi3dt]) }),
            );
          });
      }
      const els = [...ov.querySelectorAll('[data-gni3]')];
      if (!els.length) return;
      GNI3()
        .then(async m => {
          for (const el of els) {
            if (!el.isConnected) continue;
            const id = el.dataset.gni3,
              k = gi3Pick(id);
            try {
              const u = await m.snapshot(id, { col: k.c, fin: k.f, size: 144 });
              const g = el.querySelector('.gnw-gp');
              if (g) g.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
            } catch (e) {
              console.warn('items3d', id, e);
            }
          }
        })
        .catch(e => console.warn('items3d', e));
    }
    function gi3Set(c, f) {
      const s = load();
      s.gcol = s.gcol || {};
      const k = gi3Pick(gi3dt);
      s.gcol[gi3dt] = Object.assign({}, s.gcol[gi3dt] || {}, { c: c || k.c, f: f || k.f });
      save(s);
      if (gi3v) gi3v.set(s.gcol[gi3dt].c, s.gcol[gi3dt].f);
      const dt = ov && ov.querySelector('.gni3-dt');
      if (!dt) return;
      dt.querySelectorAll('[data-gni3c]').forEach(b => b.classList.toggle('on', b.dataset.gni3c === s.gcol[gi3dt].c));
      dt.querySelectorAll('[data-gni3f]').forEach(b => b.classList.toggle('on', b.dataset.gni3f === s.gcol[gi3dt].f));
      const el = ov.querySelector(`.gnw-sbody [data-gni3="${gi3dt}"] .gnw-gp`);
      const id = gi3dt;
      if (el)
        GNI3()
          .then(m => m.snapshot(id, { col: s.gcol[id].c, fin: s.gcol[id].f, size: 144 }))
          .then(u => {
            el.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
          })
          .catch(() => {});
      try {
        gnSfx && gnSfx('tap');
      } catch (e) {
        report(e);
      }
    }
    function gi3Grip(h) {
      const s = load();
      s.gcol = s.gcol || {};
      const k = gi3Pick(gi3dt);
      s.gcol[gi3dt] = Object.assign({ c: k.c, f: k.f }, s.gcol[gi3dt] || {}, { h });
      save(s);
      if (gi3v) gi3v.set(null, null, h);
      const dt = ov && ov.querySelector('.gni3-dt');
      if (dt) dt.querySelectorAll('[data-gni3h]').forEach(b => b.classList.toggle('on', b.dataset.gni3h === h));
      const el = ov && ov.querySelector(`.gnw-sbody [data-gni3="${gi3dt}"] .gnw-gp`);
      const id = gi3dt;
      if (el)
        GNI3()
          .then(m => m.snapshot(id, { col: s.gcol[id].c, col2: h, size: 144 }))
          .then(u => {
            el.innerHTML = `<img class="gni3-im" src="${u}" alt="">`;
          })
          .catch(() => {});
      try {
        gnSfx && gnSfx('tap');
      } catch (e) {
        report(e);
      }
    }
    function prev(i) {
      if (i.kind === 'game' && i.look.g !== 'win' && !prev.raw) {
        prev.raw = 1;
        try {
          return gi3Wrap(i, prev(i));
        } finally {
          prev.raw = 0;
        }
      }
      if (i.kind === 'frame')
        return `<span class="gnw-fp" data-gnfr="${i.look}"><span class="chava">${(() => {
          try {
            return CH.mini(meId(), '');
          } catch (_) {
            return '';
          }
        })()}</span></span>`;
      if (i.kind === 'wear')
        return `<span class="gnw-wp" data-gnwo="${i.id}" role="button" tabindex="0" aria-label="See ${esc2(i.name)} and pick its color"><span class="gnw-wpi" data-gnwp="${i.id}"><i class="gnw-wsp" aria-hidden="true"></i></span><i class="gni3-b" aria-hidden="true">🎨</i></span>`;
      if (i.kind === 'cel') return `<span class="gnw-cp" data-gncel="${i.id}">${i.look}</span>`;
      if (i.kind === 'bonus')
        return `<span class="gnw-bp" title="${esc2(i.look.txt)}">${i.look.ic}</span><small class="gnw-bt">${esc2(i.look.txt)}</small>`;
      if (i.kind === 'game') {
        try {
          if (i.look.g === 'win')
            return `<span class="gnw-gp gnw-mv"><img src="items3d/moves/${i.look.d}.gif" alt="${esc2(i.name)}" loading="lazy" style="width:84px;height:84px;border-radius:14px"></span>`;
          if (window.GNGI && GNGI.IDS[i.id]) return '<span class="gnw-gp"></span>';
          if (i.look.g === 'bowl') {
            const u = bowlBallSprite((PCOL[meId()] || '#FF4F8B') + '|' + i.look.d).toDataURL();
            return `<span class="gnw-gp"><img src="${u}" alt=""></span>`;
          }
          const pc = PCOL[meId()] || '#FF4F8B';
          if (i.look.g === 'golf') {
            const cv = document.createElement('canvas');
            cv.width = cv.height = 120;
            const c = cv.getContext('2d');
            c.scale(120 / (GOLF_BR * 2.6), 120 / (GOLF_BR * 2.6));
            golfBall(c, GOLF_BR * 1.3, GOLF_BR * 1.25, meId(), 1, null, i.look.d);
            return `<span class="gnw-gp"><img src="${cv.toDataURL()}" alt=""></span>`;
          }
          if (i.look.g === 'kart') {
            let T = null;
            try {
              T = window.gnTint && gnTint('kart0', pc);
            } catch (e) {
              report(e);
            }
            if (!T) {
              T = document.createElement('canvas');
              T.width = 160;
              T.height = 100;
              const q = T.getContext('2d');
              q.fillStyle = '#1A1A20';
              q.beginPath();
              q.roundRect(4, 58, 34, 40, 8);
              q.roundRect(122, 58, 34, 40, 8);
              q.fill();
              q.fillStyle = pc;
              q.beginPath();
              q.moveTo(20, 84);
              q.lineTo(14, 40);
              q.quadraticCurveTo(80, 18, 146, 40);
              q.lineTo(140, 84);
              q.quadraticCurveTo(80, 96, 20, 84);
              q.fill();
              q.beginPath();
              q.moveTo(50, 40);
              q.quadraticCurveTo(44, 6, 66, 2);
              q.lineTo(94, 2);
              q.quadraticCurveTo(116, 6, 110, 40);
              q.fill();
            }
            {
              const P = window.__gnKartPaint(T, i.look.d, 'kart0');
              return `<span class="gnw-gp"><img src="${P.toDataURL()}" alt="" style="width:72px;height:auto"></span>`;
            }
          }
          if (i.look.g === 'c4')
            return `<span class="gnw-gp"><i class="c4d p1 gl-${i.look.d} gnw-c4" style="--p1c:${pc}"></i></span>`;
        } catch (e) {
          report(e);
        }
        return '<span class="gnw-gp"></span>';
      }
      if (isCh(i)) {
        const c = myLook();
        if (!c) return '<span class="gnw-chp"></span>';
        const q = { ...c, [i.look.k]: i.look.v };
        try {
          if (i.kind === 'hat') return `<span class="gnw-chp hat">${CH.svgHead(q, '', '6 -8 188 200')}</span>`;
          let sv = CH.svgFull(q, 'happy');
          if (i.kind === 'outfit') sv = sv.replace(/viewBox="[^"]*"/, 'viewBox="15 14 170 300"');
          if (i.kind === 'shoes') {
            const H = CH.vb(q, 'happy')[1] + CH.vb(q, 'happy')[0];
            sv = sv.replace(/viewBox="[^"]*"/, `viewBox="52 ${H - 44} 96 44"`);
          }
          return `<span class="gnw-chp ${i.kind}">${sv.replace(/ data-ch="live"/, ' data-ch="shop"')}</span>`;
        } catch (_) {
          return '<span class="gnw-chp"></span>';
        }
      }
      return `<span class="gnw-tp"><i class="gnw-ttl">${esc2(i.name)}</i></span>`;
    }

    /* 3D wearables. Picture = your own 3D character wearing only that item (gn3d portrait, cached by look) */
    const WPAL = [
      '#E4507E',
      '#FF5A4E',
      '#FF9F1C',
      '#FFD23F',
      '#7CE06A',
      '#2DBE7E',
      '#2EC4B6',
      '#3DA9FC',
      '#3A4BC8',
      '#9B6BFF',
      '#2B2733',
      '#F4F1F8',
    ];
    window.GN3DM = () =>
      window.gn3dModule ||
      (window.gn3dModule = import((window.GN3D_ROOT || '/') + 'games/gn3d.js').then(m =>
        m.canWebGL() ? m.init() : null,
      ));
    const wpOpt = (i, big, turn) => {
      const s = i.look.s,
        yaw = turn != null ? turn : s === 'ears' ? 0.75 : s === 'hair' ? 0.6 : s === 'back' ? 1.35 : 0;
      return s === 'legs'
        ? { frame: '', y0: 0.05, y1: 0.6, yaw: turn != null ? turn : 0.35, el: 0.05 }
        : s === 'body'
          ? { frame: '', y0: 0.3, y1: 0.72, yaw: turn != null ? turn : 0.35, el: 0.1 }
          : s === 'neck'
            ? { frame: '', y0: 0.42, y1: 0.82, yaw: turn != null ? turn : 0.3, el: 0.05 }
            : s === 'cheek'
              ? { frame: '', y0: 0.6, y1: 0.92, yaw: turn != null ? turn : 0.3, el: 0.05 }
              : s === 'feet'
                ? { frame: '', y0: -0.07, y1: 0.17, yaw: turn != null ? turn : 0.55, el: 0.3 }
                : s === 'head'
                  ? { frame: '', y0: 0.6, y1: 1.18, yaw, el: 0.12 }
                  : s === 'back'
                    ? { frame: '', y0: 0.3, y1: 0.98, yaw, el: 0.1 }
                    : { frame: '', y0: 0.62, y1: 1.03, yaw, el: 0.08 };
    };
    function wpChar(i, col) {
      const c = myLook();
      if (!c) return null;
      const k = col !== undefined ? col : ((load().gcol || {})[i.id] || {}).c;
      return { ...c, shop: { wear: { [slotOf(i)]: i.id }, gcol: k ? { [i.id]: { c: k } } : {} } };
    }
    function wpFill(root) {
      const els = [...(root || document).querySelectorAll('[data-gnwp]')];
      if (!els.length) return;
      GN3DM()
        .then(async G => {
          if (!G) return;
          for (const el of els) {
            if (!el.isConnected) continue;
            const i = BY[el.dataset.gnwp];
            const c = i && wpChar(i);
            if (!c) continue;
            try {
              const u = await G.portrait(
                c,
                +(el.dataset.sz || 160),
                wpOpt(i, 0, el.dataset.yaw != null ? +el.dataset.yaw : null),
              );
              if (el.isConnected) el.innerHTML = `<img class="gnw-wim" src="${u}" alt="">`;
            } catch (e) {
              console.warn('wear3d', i.id, e);
            }
          }
        })
        .catch(e => console.warn('wear3d', e));
    }
    let wdt = null,
      wyaw = null;
    function wSheet() {
      const i = BY[wdt];
      if (!i) return '';
      const s = load(),
        k = ((s.gcol || {})[i.id] || {}).c || '',
        own = has(i, s);
      return `<div class="gni3-dt gnw-wdt" role="dialog" aria-label="${esc2(i.name)}"><button class="gnw-x gni3-x" data-gnwx="1" aria-label="Close">✕</button>
      <span class="gnw-wbig" data-gnwp="${i.id}" data-sz="300"${wyaw != null ? ` data-yaw="${wyaw}"` : ''}><i class="gnw-wsp" aria-hidden="true"></i></span>
      <div class="gni3-fn">${[
        ['Front', 0],
        ['Side', 1.2],
        ['Back', 3.14],
      ]
        .map(
          ([n, y]) =>
            `<button class="gni3-f${(wyaw == null ? wpOpt(i).yaw || 0 : wyaw) === y ? ' on' : ''}" data-gnwy="${y}">${n}</button>`,
        )
        .join('')}</div>
      <h4>Color</h4><div class="gni3-sw"><button class="gni3-c gnw-orig${k ? '' : ' on'}" data-gnwc="" aria-label="Original colors"><i>original</i></button>${WPAL.map(c => `<button class="gni3-c${c.toLowerCase() === k.toLowerCase() ? ' on' : ''}" data-gnwc="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
      <p class="gnw-sub">${own ? 'Colors are free. Your pick shows in every game.' : 'Try any color. Once it’s yours, every color is free.'}</p>
      <div class="gni3-card">${card(i, s, [])}</div></div>`;
    }
    function wAfter() {
      if (!ov) return;
      if (wdt) {
        const w = document.createElement('div');
        w.className = 'gni3-wrap';
        w.innerHTML = wSheet();
        ov.querySelector('.gnw-sh').appendChild(w);
      }
      wpFill(ov);
    }
    function wSet(c) {
      const s = load();
      s.gcol = s.gcol || {};
      if (c) s.gcol[wdt] = { c };
      else delete s.gcol[wdt];
      save(s);
      try {
        gnSfx && gnSfx('tap');
      } catch (e) {
        report(e);
      }
      draw();
    }
    const WSO = [
      'head',
      'hair',
      'face',
      'cheek',
      'ears',
      'neck',
      'back',
      'body',
      'legs',
      'feet',
    ]; /* 3D section grouped head to feet */
    let ask = '';
    function card(i, s, fr) {
      const own = has(i, s),
        r = req(i),
        on = own && (isCh(i) ? onMe(i) : load().wear[slotOf(i)] === i.id),
        lf = left();
      let b;
      if (own && i.kind === 'bonus') b = `<span class="gnw-sb on">Yours ✓</span>`;
      else if (on) b = `<button class="gnw-sb on" data-gnsw="${i.id}" aria-pressed="true">Wearing ✓</button>`;
      else if (own) b = `<button class="gnw-sb" data-gnsw="${i.id}" aria-pressed="false">Wear</button>`;
      else if (r && !r.ok)
        b = `<span class="gnw-lock"><b>🔒 ${esc2(r.txt)}</b>${r.max > 1 && !r.secret ? `<span class="gnw-pb"><span style="width:${Math.round((r.cur / r.max) * 100)}%"></span></span><small>${r.cur}/${r.max}</small>` : ''}</span>`;
      else if (ask === i.id) b = `<button class="gnw-sb buy sure" data-gnbuy="${i.id}">Buy for ${i.price}?</button>`;
      else
        b = `<button class="gnw-sb buy${lf < i.price ? ' poor' : ''}" data-gnbuy="${i.id}" ${lf < i.price ? 'aria-disabled="true"' : ''}>${W.COINSVG}${i.price}</button>${lf < i.price ? `<small class="gnw-need">${i.price - lf} more coins</small>` : ''}`;
      return `<div class="gnw-it${own ? ' own' : ''}${r && !r.ok && !own ? ' locked' : ''}${isCh(i) ? ' ch' : ''}">${r && r.ok && !own && i.price ? '<em class="gnw-ok">Unlocked</em>' : ''}${fr.includes(i.id) ? '<em class="gnw-new">NEW</em>' : ''}${prev(i)}<b>${esc2(i.name)}</b>${b}</div>`;
    }
    function view() {
      const s = load(),
        fr = freshIds();
      let h = `<div class="gnw-sh" role="dialog" aria-modal="true" aria-label="Shop"><div class="gnw-shd"><h2>Shop</h2><span class="gnw-chip">${W.COINSVG}<b>${left().toLocaleString('en-US')}</b><small>coins</small></span><button class="gnw-x" data-gnshx="1" aria-label="Close">✕</button></div><div class="gnw-sbody">`;
      if (!hasChar())
        h += `<p class="gnw-sub gnw-mk">Make your character first (tap your picture on the home screen) to try on hats, glasses, shoes and outfits.</p>`;
      h += `<h3>Featured this week</h3><p class="gnw-sub">Everything stays in the shop, no rush.</p><div class="gnw-row">${featured()
        .map(i => card(i, s, fr))
        .join('')}</div>`;
      for (const k of ['wear', 'shoes', 'hat', 'outfit', 'game', 'bonus', 'cel', 'frame', 'title'].filter(k =>
        IT.some(i => i.kind === k),
      )) {
        h += `<h3>${KIND[k][0]}</h3><p class="gnw-sub">${KIND[k][1]}</p>`;
        if (k === 'game') {
          for (const g of Object.keys(GAMEN))
            h += `<h4 class="gnw-h4">${GAMEN[g]}</h4><div class="gnw-row">${IT.filter(
              i => i.kind === 'game' && i.look.g === g,
            )
              .map(i => card(i, s, fr))
              .join('')}</div>`;
        } else
          h += `<div class="gnw-row">${IT.filter(i => i.kind === k)
            .sort((x, y) => (k === 'wear' ? WSO.indexOf(x.look.s) - WSO.indexOf(y.look.s) : 0))
            .map(i => card(i, s, fr))
            .join('')}</div>`;
      }
      return h + '</div></div>';
    }
    /* wearing an outfit remembers the top you had on, so taking it off puts that back */
    function putOn(i, s) {
      const c = myLook() || {},
        k = i.look.k;
      if (k === 'top' && !(c.top >= 8)) s.prevTop = c.top || 0;
      return { [k]: i.look.v };
    }
    function takeOff(i, s) {
      const k = i.look.k;
      return { [k]: k === 'top' ? s.prevTop || 0 : DEF[k] };
    }
    let ov = null;
    function draw() {
      if (!ov) return;
      if (window.TRS && !TRS.off) {
        TRS.shop(ov);
        return;
      }
      const sc = ov.querySelector('.gnw-sbody');
      const y = sc ? sc.scrollTop : 0;
      ov.innerHTML = view();
      const n = ov.querySelector('.gnw-sbody');
      if (n) n.scrollTop = y;
      gi3After();
      wAfter();
    }
    function open() {
      try {
        GN3DM();
      } catch (e) {
        report(e);
      }
      if (isPrac()) {
        try {
          toast('The shop opens in a real game room');
        } catch (e) {
          report(e);
        }
        return;
      }
      if (ov) return;
      ask = '';
      ov = document.createElement('div');
      ov.className = 'gnw-ov';
      document.body.appendChild(ov);
      draw();
      markSeen();
      try {
        if (route.screen === 'home') {
          window.M5S = 1;
          document.body.classList.add('menu-shop');
          render();
        }
      } catch (e) {
        report(e);
      }
      try {
        gnSfx && gnSfx('tap');
      } catch (e) {
        report(e);
      }
      const x = ov.querySelector('.gnw-x');
      x && x.focus();
    }
    function close() {
      if (gi3v) {
        gi3v.dispose();
        gi3v = null;
      }
      gi3dt = null;
      wdt = null;
      wyaw = null;
      if (ov) {
        ov.remove();
        ov = null;
      }
      if (window.M5S) {
        window.M5S = 0;
        document.body.classList.remove('menu-shop');
        try {
          render();
        } catch (e) {
          report(e);
        }
      }
      deco();
    }
    document.addEventListener(
      'click',
      e => {
        if (window.M5S && e.target.closest) {
          const b = e.target.closest('.tabbar .tabb');
          if (b && !b.matches('[data-gnshop]')) close();
        }
      },
      true,
    );
    function rain(id) {
      const i = BY[id];
      if (!i) return;
      let rm = false;
      try {
        rm = GN_RM;
      } catch (e) {
        report(e);
      }
      if (rm) return;
      const em = [...i.look.matchAll(/\p{Extended_Pictographic}️?/gu)].map(m => m[0]);
      const box = document.createElement('div');
      box.className = 'gnw-rain';
      box.setAttribute('aria-hidden', 'true');
      for (let n = 0; n < 34; n++) {
        const e = document.createElement('i');
        e.textContent = em[n % em.length];
        e.style.left = Math.random() * 100 + '%';
        e.style.animationDelay = Math.random() * 1.4 + 's';
        e.style.animationDuration = 2.2 + Math.random() * 1.6 + 's';
        e.style.fontSize = 20 + Math.random() * 18 + 'px';
        box.appendChild(e);
      }
      document.body.appendChild(box);
      setTimeout(() => box.remove(), 5600);
    }
    document.addEventListener(
      'click',
      ev => {
        const t =
          ev.target.closest &&
          ev.target.closest(
            '[data-gnshop],[data-gnshx],[data-gnbuy],[data-gnsw],[data-gncel],[data-gni3],[data-gni3x],[data-gni3c],[data-gni3f],[data-gni3h],[data-gnwo],[data-gnwx],[data-gnwc],[data-gnwy],.gni3-dt,.gnw-ov',
          );
        if (!t) return;
        if (t.matches('[data-gnshop]')) {
          ev.preventDefault();
          ev.stopPropagation();
          open();
          return;
        }
        if (!ov || !ov.contains(t)) return;
        ev.stopPropagation();
        if (t.matches('[data-gni3]')) {
          gi3dt = t.dataset.gni3;
          ask = '';
          draw();
          try {
            gnSfx && gnSfx('tap');
          } catch (e) {
            report(e);
          }
          return;
        }
        if (t.matches('[data-gni3x]')) {
          gi3dt = null;
          draw();
          return;
        }
        if (t.matches('[data-gnwo]')) {
          wdt = t.dataset.gnwo;
          wyaw = null;
          ask = '';
          draw();
          try {
            gnSfx && gnSfx('tap');
          } catch (e) {
            report(e);
          }
          return;
        }
        if (t.matches('[data-gnwx]')) {
          wdt = null;
          draw();
          return;
        }
        if (t.matches('[data-gnwc]')) {
          wSet(t.dataset.gnwc);
          return;
        }
        if (t.matches('[data-gnwy]')) {
          wyaw = +t.dataset.gnwy;
          draw();
          return;
        }
        if (t.matches('[data-gni3c]')) {
          gi3Set(t.dataset.gni3c, null);
          return;
        }
        if (t.matches('[data-gni3f]')) {
          gi3Set(null, t.dataset.gni3f);
          return;
        }
        if (t.matches('[data-gni3h]')) {
          gi3Grip(t.dataset.gni3h);
          return;
        }
        if (t.matches('.gni3-dt')) return;
        if (t.matches('[data-gnshx]') || (t === ov && ev.target === ov)) {
          close();
          return;
        }
        if (t.matches('[data-gncel]')) {
          rain(t.dataset.gncel);
          return;
        }
        if (t.matches('[data-gnbuy]')) {
          const i = BY[t.dataset.gnbuy];
          if (!i || !i.price) return;
          if (req(i) && !req(i).ok) return;
          if (left() < i.price) {
            try {
              toast(`You need ${i.price - left()} more coins. Play a few games!`);
            } catch (e) {
              report(e);
            }
            return;
          }
          if (ask !== i.id) {
            ask = i.id;
            draw();
            return;
          }
          const s = load();
          if (s.own.includes(i.id)) {
            ask = '';
            draw();
            return;
          }
          s.own.push(i.id);
          let ch = null;
          if (isCh(i)) {
            if (hasChar()) {
              ch = putOn(i, s);
            }
          } else if (i.kind !== 'bonus') s.wear[slotOf(i)] = i.id;
          save(s, ch);
          ask = '';
          try {
            gnSfx && gnSfx('win');
          } catch (e) {
            report(e);
          }
          try {
            gnConfetti(50);
          } catch (e) {
            report(e);
          }
          try {
            toast(
              i.kind === 'bonus'
                ? `${i.name} is yours! Find it in ${{ ws: 'Word Search' }[i.look.g] || 'the game'}.`
                : isCh(i) && !hasChar()
                  ? `${i.name} is yours! Make your character to wear it.`
                  : `${i.name} is yours! You’re wearing it now.`,
            );
          } catch (e) {
            report(e);
          }
          if (i.kind === 'cel') setTimeout(() => rain(i.id), 300);
          draw();
          return;
        }
        if (t.matches('[data-gnsw]') && BY[t.dataset.gnsw] && isCh(BY[t.dataset.gnsw])) {
          const i = BY[t.dataset.gnsw];
          const s = load();
          if (!i || !has(i, s)) return;
          if (!hasChar()) {
            try {
              toast('Make your character first, then wear it');
            } catch (e) {
              report(e);
            }
            return;
          }
          const ch = onMe(i) ? takeOff(i, s) : putOn(i, s);
          save(s, ch);
          ask = '';
          try {
            gnSfx && gnSfx('tap');
          } catch (e) {
            report(e);
          }
          draw();
          return;
        }
        if (t.matches('[data-gnsw]')) {
          const i = BY[t.dataset.gnsw];
          const s = load();
          if (!i || !has(i, s)) return;
          const sl = slotOf(i);
          s.wear[sl] = s.wear[sl] === i.id ? '' : i.id;
          save(s);
          ask = '';
          draw();
          return;
        }
        if (ask) {
          ask = '';
          draw();
        }
      },
      true,
    );
    document.addEventListener('keydown', e => {
      if (ov && e.key === 'Escape') {
        if (gi3dt || wdt) {
          gi3dt = null;
          wdt = null;
          draw();
        } else close();
      }
      if (
        ov &&
        (e.key === 'Enter' || e.key === ' ') &&
        e.target.matches &&
        e.target.matches('[data-gni3],[data-gnwo]')
      ) {
        e.preventDefault();
        e.target.click();
      }
    });
    /* put what you wear on screen: frame on your picture, title under your name, rain when you win */
    let dT = 0;
    function deco() {
      if (isPrac()) return;
      const f = worn('frame'),
        t = worn('title');
      document.querySelectorAll('.gnme,.gss-av').forEach(el => {
        const v = f ? f.look : '';
        if ((el.dataset.gnfr || '') !== v) {
          if (v) el.dataset.gnfr = v;
          else delete el.dataset.gnfr;
        }
      });
      document.querySelectorAll('.gss-mt>b:first-child,p.gnlvl').forEach(el => {
        const old = el.parentNode.querySelector(':scope>.gnw-ttl.mine');
        const want = t ? t.name : '';
        if (old && old.textContent === want) return;
        old && old.remove();
        if (want) {
          const x = document.createElement('i');
          x.className = 'gnw-ttl mine';
          x.textContent = want;
          el.after(x);
        }
      });
      const n = freshIds().length;
      document.querySelectorAll('.gnw-chip[data-gnshop],.gnshoprow').forEach(c => c.classList.toggle('dot', n > 0));
      const w = document.querySelector('.chrescap.win:not([data-gncel])');
      if (w) {
        w.dataset.gncel = 1;
        const c = worn('cel');
        if (c) setTimeout(() => rain(c.id), 900);
      }
    }
    new MutationObserver(() => {
      if (dT) return;
      dT = requestAnimationFrame(() => {
        dT = 0;
        deco();
      });
    }).observe(document.body, { childList: true, subtree: true });
    /* the coin count you see is coins left to spend; tap it to open the shop */
    W.earned = W.coins;
    W.left = left;
    W.S = {
      IT,
      BY,
      load,
      save,
      has,
      req,
      left,
      slotOf,
      isCh,
      hasChar,
      myLook,
      featured,
      freshIds,
      prev,
      gi3Pick,
      GI3PAL,
      GI3FIN,
      GI3FX,
      WPAL,
      wpOpt,
      meId,
      GAMEN,
      pcol: () => PCOL[meId()],
    };
    /* result-card pill counts in game coins; shift it so it matches the coins-left number everywhere else */
    W.off = () => {
      const a = W.achCalc();
      return (a ? a.coins : 0) - spent(load());
    };
    W.items = IT;
    W.shopOpen = open;
    W.rain = rain;
    W.chip = cls =>
      `<span class="gnw-chip ${cls || ''}" data-gnshop="1" role="button" tabindex="0" aria-label="${left()} coins, open the shop">${W.COINSVG}<b>${left().toLocaleString('en-US')}</b><small>coins</small></span>`;
    document.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-gnshop]')) {
        e.preventDefault();
        open();
      }
    });
  })();

  /* helpers for drawing */
  const fmt = n => Number(n).toLocaleString('en-US');
  const RM = () => {
    try {
      return matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  };
  function spark(pts, w, h, opt) {
    opt = opt || {};
    if (!pts.length) return '';
    const mx = Math.max(...pts),
      showPro = mx >= PRO - 150;
    const lo = Math.min(...pts) - 25,
      hi = (showPro ? Math.max(mx, PRO) : mx) + 25;
    const X = i => (pts.length === 1 ? w / 2 : 10 + (i * (w - 20)) / (pts.length - 1)),
      Y = v => h - 9 - ((v - lo) / (hi - lo)) * (h - 18);
    const p = pts.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '),
      py = Y(PRO).toFixed(1);
    return `<svg class="gss-sp" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" aria-hidden="true">${showPro ? `<line x1="0" y1="${py}" x2="${w}" y2="${py}" stroke="#F2B200" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>` : ''}${opt.fill ? `<path d="M${X(0)} ${h} L${p.split(' ').join(' L')} L${X(pts.length - 1)} ${h}Z" fill="${opt.fill}"/>` : ''}<polyline points="${p}" fill="none" stroke="${opt.c || '#2F7BFF'}" stroke-width="${opt.sw || 4}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${X(pts.length - 1)}" y1="${Y(pts[pts.length - 1])}" x2="${X(pts.length - 1)}" y2="${Y(pts[pts.length - 1])}" stroke="${opt.c || '#2F7BFF'}" stroke-width="12" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${X(pts.length - 1)}" y1="${Y(pts[pts.length - 1])}" x2="${X(pts.length - 1)}" y2="${Y(pts[pts.length - 1])}" stroke="#fff" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  const face = (k, p) => {
    try {
      return withRoom(k, () => CH.mini(p || otherS(me), '')) || '';
    } catch (_) {
      return '';
    }
  };
  const icon = t =>
    ICON[t] ||
    (/^tv-vb-/.test(t) ? ICON[t.slice(6)] : '') ||
    (/^tv-/.test(t) ? '<span class="gss-tvic gic gic-tv" aria-hidden="true"></span>' : '');
  window.gnTT = t =>
    (G[t] && G[t].title) ||
    (/^tv-vb-/.test(t) && G[t.slice(6)] ? G[t.slice(6)].title + ' vs the computer' : '') ||
    (window.GNTVT || {})[t] ||
    'Game';
  const proTag = '<i class="gss-pro">PRO</i>';

  /* result card strip */
  function strip(g) {
    const e = api.gameEv(g.id);
    if (!e) return '';
    const c = compute(),
      L0 = lvl(e.xpBefore),
      L1 = lvl(e.xpAfter),
      t = e.type,
      ttl = esc(gnTT(t));
    let h = '';
    if (e.n < RATE_N) {
      const left = RATE_N - e.n;
      h = `<div class="gss-rs gss-rs-new"><b>${ttl} skill</b><span>Play ${left} more to get your score</span><i class="gss-dots">${[0, 1, 2].map(i => `<em class="${i < e.n ? 'on' : ''}"></em>`).join('')}</i></div>`;
    } else {
      const d = e.after - e.before,
        pts = c.hist[t]
          .slice(0, e.hi + 1)
          .filter(x => x.n >= RATE_N)
          .slice(-10)
          .map(x => x.after);
      const pro = e.after >= PRO,
        newPro = pro && e.before < PRO;
      h = `<div class="gss-rs"><div class="gss-rs-top"><span class="gss-rs-l">${ttl} skill${pro ? ' ' + proTag : ''}</span><span class="gss-rs-n" data-from="${e.before}" data-to="${e.after}">${fmt(RM() ? e.after : e.before)}</span><i class="gss-chip ${d >= 0 ? 'up' : 'dn'}">${e.n === RATE_N ? 'NEW' : (d >= 0 ? '+' : '−') + Math.abs(d)}</i></div>${pts.length > 1 ? spark(pts, 280, 46) : ''}<small>${newPro ? '⭐ You went Pro!' : pro ? 'Pro level' : fmt(PRO - e.after) + ' to Pro'}</small></div>`;
    }
    const pills = [];
    if (L1.L > L0.L) pills.push(`<i class="gss-pill lv">⬆️ Level ${L1.L}!</i>`);
    else pills.push(`<i class="gss-pill">+${e.xpAfter - e.xpBefore} XP · Lv ${L1.L}</i>`);
    try {
      const w = window.GNWAL && GNWAL.forEv(e);
      if (w)
        pills.unshift(
          `<i class="gss-pill gnw" title="${w.parts.map(p => p[0] + ' +' + p[1]).join(', ')}">${GNWAL.COINSVG} +${w.n} · <b class="tot" data-fr="${w.before + GNWAL.off()}" data-to="${w.after + GNWAL.off()}">${(w.before + GNWAL.off()).toLocaleString('en-US')}</b></i>`,
        );
    } catch (e) {
      report(e);
    }
    if (e.S === 1 && e.run >= 2) pills.push(`<i class="gss-pill hot">🔥 ${e.run} in a row</i>`);
    try {
      if (e.S === 1) {
        /* crown state as of this game */ let prev = null;
        for (const x of c.ev) {
          if (x === e) break;
          if (x.type === t && x.S !== 0.5) prev = x;
        }
        if (pills.length < 3)
          pills.push(`<i class="gss-pill cr">👑 ${prev && prev.S === 1 ? 'Crown kept' : 'Crown is yours'}</i>`);
      }
    } catch (e) {
      report(e);
    }
    return h + `<div class="gss-pills">${pills.join('')}</div>`;
  }
  function countUp(el) {
    const n = el.querySelector('.gss-rs-n');
    if (!n) return;
    try {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        n.textContent = fmt(+n.dataset.to);
        return;
      }
    } catch (e) {
      report(e);
    }
    const a = +n.dataset.from,
      b = +n.dataset.to;
    if (a === b) return;
    const D = 900;
    let t0 = 0;
    const step = t => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / D),
        v = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)));
      n.textContent = fmt(v);
      if (k < 1) requestAnimationFrame(step);
      else {
        n.classList.add('pop');
      }
    };
    setTimeout(() => requestAnimationFrame(step), 150);
  }
  function addStrip(o) {
    try {
      if (!o || o.__gss || practice) return;
      o.__gss = 1;
      const g = games.find(x => x.id === o.dataset.gid);
      if (!g) return;
      const s = strip(g);
      if (!s) return;
      const box = document.createElement('div');
      box.className = 'gss-res';
      box.innerHTML = s;
      const b = o.querySelector('.chresbtns');
      if (b) b.parentNode.insertBefore(box, b);
      else return;
      countUp(box);
    } catch (e) {
      console.error('gss strip', e);
    }
  }
  new MutationObserver(ms => {
    for (const m of ms)
      for (const n of m.addedNodes) {
        if (n.nodeType === 1 && n.classList && n.classList.contains('chres')) addStrip(n);
        else if (n.nodeType === 1 && n.classList && n.classList.contains('chrespre')) {
          const c = n.querySelector('.chres');
          if (c && !c.__gss) {
            c.__gss = 1;
            try {
              const g = games.find(x => x.id === c.dataset.gid);
              const s = g && strip(g);
              if (s) {
                const box = document.createElement('div');
                box.className = 'gss-res';
                box.innerHTML = s;
                const b = c.querySelector('.chresbtns');
                b && b.parentNode.insertBefore(box, b);
              }
            } catch (e) {
              report(e);
            }
          }
        }
      }
  }).observe(document.body, { childList: true });

  /* Stats tab */
  const S = { f: null, k: null };
  try {
    S.f = sessionStorage.getItem('gss-f') || null;
  } catch (e) {
    report(e);
  }
  function view() {
    const c = compute(),
      Lv = api.level(),
      R = c.R,
      f = S.f && R.some(r => r.k === S.f) ? S.f : null;
    if (S.k && (G[S.k] || c.per[S.k])) return gamePage(S.k, c);
    let h = `<div class="gss">`;
    const pct = Lv.need ? Math.round((Lv.into / Lv.need) * 100) : 100;
    h += `<div class="gss-me"><span class="gss-ring" style="--p:${pct}"><span class="gss-face">${(() => {
      try {
        return CH.mini(ME(), 'happy');
      } catch (_) {
        return '';
      }
    })()}</span><b class="gss-lv">${Lv.L}</b></span><div class="gss-mt"><b>${nm(ME())}</b><span>Level ${Lv.L} · ${Lv.title}</span><small>${fmt(Lv.games)} game${Lv.games === 1 ? '' : 's'} · ${fmt(Lv.wins)} win${Lv.wins === 1 ? '' : 's'}${Lv.pro ? ` · ${Lv.pro} Pro` : ''}</small><i class="gss-xp"><em style="width:${pct}%"></em></i><small>${Lv.need ? `${Lv.need - Lv.into} XP to level ${Lv.L + 1}` : 'Top level!'}</small>${window.GNWAL ? GNWAL.chip() : ''}</div></div>`;
    if (!c.ev.length)
      return (
        h +
        `<div class="gss-empty"><span class="gss-ef">${(() => {
          try {
            return CH.mini(ME(), 'happy');
          } catch (_) {
            return '';
          }
        })()}</span><b>No finished games yet</b><span>Finish a game to get your level, your skill for that game and a rivalry card.</span><button class="gss-play" data-act="tab" data-t="new">▶ Pick a game</button></div></div>`
      );
    const wk = week();
    h += `<div class="gss-week"><span class="gss-wt">🏆</span><span><b>This week</b> · ${wk.rank === 1 ? (wk.wins ? (wk.list.filter(x => x.rank === 1).length > 1 ? 'tied for #1' : 'you’re #1!') : 'nobody has won yet') : 'you’re #' + wk.rank}</span><em>${wk.rank === 1 ? (wk.wins ? fmt(wk.wins) + ' win' + (wk.wins === 1 ? '' : 's') : 'Go win one') : wk.toFirst + ' win' + (wk.toFirst === 1 ? '' : 's') + ' to tie #1'}</em></div>`;
    h += `<div class="gss-chips" role="tablist"><button class="gss-c${f ? '' : ' on'}" data-gss="f" data-k="" role="tab" aria-selected="${!f}">Everyone</button>${R.map(r => `<button class="gss-c${f === r.k ? ' on' : ''}" data-gss="f" data-k="${esc(r.k)}" role="tab" aria-selected="${f === r.k}"><span class="gss-cf">${face(r.k, r.o)}</span>${esc(r.name)}</button>`).join('')}</div>`;
    if (f) h += rivalCard(f, c);
    const cr = crowns();
    let types = Object.keys(c.per);
    if (f) types = types.filter(t => c.per[t].opp[f]);
    types.sort((a, b) => c.per[b].n - c.per[a].n || String(gnTT(a)).localeCompare(gnTT(b)));
    h += `<h2 class="gss-h">${f ? 'Your games with ' + esc(R.find(r => r.k === f).name) : 'Your skill'}</h2><div class="gss-tiles">`;
    for (const t of types) {
      const m = c.my[t],
        sk = m && m.n >= RATE_N ? Math.round(m.r) : null,
        pro = sk != null && sk >= PRO,
        P = c.per[t],
        O = f ? P.opp[f] : null,
        mine = cr[t] && cr[t].who === 'me';
      const right = f
        ? O.w + O.l
          ? `<span class="gss-n">${O.w}–${O.l}${O.t ? `<small class="gss-tt">+${O.t} tie${O.t === 1 ? '' : 's'}</small>` : ''}</span>`
          : `<span class="gss-nn">${O.t} tie${O.t === 1 ? '' : 's'}</span>`
        : sk != null
          ? `<span class="gss-n">${fmt(sk)}</span>`
          : `<span class="gss-nn">play ${RATE_N - m.n} more<span class="gss-lg"> to get a score!</span></span>`;
      const w = f
        ? api.pct(O)
        : sk != null
          ? Math.min(100, Math.round((sk / PRO) * 100))
          : Math.round((m.n / RATE_N) * 100);
      h += `<button class="gss-t${!f && sk == null ? ' un' : ''}" data-gss="g" data-k="${t}" style="--c:${!f && sk == null ? '#5E6A84' : col(t)}"><span class="gss-ic${mine ? ' crown' : ''}">${icon(t)}</span><span class="gss-tb"><span class="gss-tr"><b>${esc(gnTT(t))}</b>${pro ? proTag : ''}${right}</span><i class="gss-m"><em style="width:${w}%"${pro ? ' class="gold"' : ''}></em></i></span></button>`;
    }
    h += `</div></div>`;
    return h;
  }
  function rivalCard(k, c) {
    const v = rivalry(k),
      r = c.R.find(x => x.k === k);
    const lead = v.w - v.l;
    const better = Object.entries(v.types)
      .filter(([t, x]) => x.w + x.l > 0)
      .sort((a, b) => b[1].w + b[1].l - (a[1].w + a[1].l))
      .slice(0, 3);
    return `<div class="gss-riv"><i class="gss-rt">${esc(v.title)}</i><div class="gss-rr"><div><span class="gss-rf">${(() => {
      try {
        return CH.mini(ME(), lead >= 0 ? 'happy' : '');
      } catch (_) {
        return '';
      }
    })()}</span><small>${nm(ME())}</small></div><div class="gss-rsc"><b>${v.w}</b><i>–</i><b>${v.l}</b></div><div><span class="gss-rf">${face(k, r.o)}</span><small>${esc(v.name)}</small></div></div>
     <small class="gss-rsub">All-time wins${v.t ? ` · ${v.t} tie${v.t === 1 ? '' : 's'}` : ''}${v.n ? ` · ${lead === 0 ? 'all square' : lead > 0 ? 'you’re ' + lead + ' ahead' : esc(v.name) + ' is ' + -lead + ' ahead'}` : ''}</small>
     ${v.last5.length ? `<div class="gss-l5"><span>Last ${v.last5.length} →</span>${v.last5.map(s => `<em class="${s === 1 ? 'w' : s === 0 ? 'l' : 't'}">${s === 1 ? 'W' : s === 0 ? 'L' : '='}</em>`).join('')}</div>` : ''}
     ${better.length ? `<div class="gss-bw"><div class="gss-bk"><b>Who’s better at what</b><span><i class="a"></i>You <i class="b"></i>${esc(v.name)}</span></div>${better.map(([t, x]) => `<div><span class="gss-bi">${icon(t)}</span><b>${esc(gnTT(t))}</b><i class="gss-bb"><em style="flex:${x.w || 0.001}"></em><em style="flex:${x.l || 0.001}"></em></i><small>${x.w}–${x.l}</small></div>`).join('')}</div>` : ''}</div>`;
  }
  function gamePage(t, c) {
    const m = c.my[t],
      P = c.per[t] || { n: 0, w: 0, l: 0, t: 0, best: 0, cur: 0, opp: {} },
      sk = m && m.n >= RATE_N ? Math.round(m.r) : null,
      pro = sk != null && sk >= PRO,
      cr = crowns()[t];
    const HH = (c.hist[t] || []).filter(e => e.n >= RATE_N),
      pts = HH.map(e => e.after);
    const dfmt = x => new Date(x).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    let h = `<div class="gss gss-gp" style="--c:${col(t)}"><button class="gss-back" data-gss="back">‹ Stats</button>
     <div class="gss-gh"><span class="gss-ic big${cr && cr.who === 'me' ? ' crown' : ''}">${icon(t)}</span><div><b>${esc(gnTT(t))}</b><span>${sk != null ? `Skill ${fmt(sk)} ${pro ? proTag : '· ' + fmt(PRO - sk) + ' to Pro'}` : `Play ${RATE_N - (m ? m.n : 0)} more to get your skill`}</span></div></div>`;
    if (pts.length > 1)
      h += `<div class="gss-card"><div class="gss-glab"><span>${sk != null && sk >= PRO ? '⭐ Pro!' : '⭐ Pro is 1,000'}</span><span>Your skill</span></div>${spark(pts, 320, 110, { fill: 'rgba(47,123,255,.12)' })}<div class="gss-glab gss-gx"><span>${dfmt(HH[0].t)} · ${fmt(pts[0])}</span><span>${pts.length} games</span><span>${new Date(HH[HH.length - 1].t).toDateString() === new Date().toDateString() ? 'Today' : dfmt(HH[HH.length - 1].t)} · ${fmt(pts[pts.length - 1])}</span></div></div>`;
    h += `<div class="gss-box3"><div style="--k:#FF4D8D"><b>${api.pct(P)}%</b><span>wins</span></div><div style="--k:#E8701E"><b>${P.best}${P.best >= 3 ? ' 🔥' : ''}</b><span>best streak</span></div><div style="--k:#1E9A5C"><b>${P.n}</b><span>played</span></div></div>`;
    if (cr)
      h += `<div class="gss-crown">👑 <span>${cr.who === 'me' ? 'You hold the crown' : esc(cr.name) + ' holds the crown'}${cr.def ? ` · kept ${cr.def} time${cr.def === 1 ? '' : 's'}` : ''}</span></div>`;
    const os = Object.entries(P.opp).sort((a, b) => b[1].w + b[1].l + b[1].t - (a[1].w + a[1].l + a[1].t));
    if (os.length)
      h += `<div class="gss-card"><b class="gss-ch">Against each person</b>${os
        .map(([k, x]) => {
          const r = c.R.find(y => y.k === k) || { name: 'Friend', o: 'p2' },
            O = (c.opp[k] || {})[t];
          return `<div class="gss-op"><span class="gss-of">${face(k, r.o)}</span><div><b>${esc(r.name)}</b><small>${O && O.n >= RATE_N ? 'their skill vs you ' + fmt(Math.round(O.r)) : 'new at this'}</small></div><span class="gss-wl">${x.w}–${x.l}${x.t ? `<small>${x.t} tie${x.t === 1 ? '' : 's'}</small>` : ''}</span><i class="gss-pc ${api.pct(x) >= 50 ? 'g' : 'r'}">${api.pct(x)}%</i></div>`;
        })
        .join('')}</div>`;
    const t6 = /^tv-vb-/.test(t) && G[t.slice(6)] ? t.slice(6) : t;
    h += G[t6]
      ? `<button class="gss-play" data-act="new" data-k="${t6}">▶ Play ${esc(gnTT(t6))}</button></div>`
      : `<p class="gss-tvnote">📺 Played on the TV</p></div>`;
    return h;
  }
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-gss]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      const a = b.dataset.gss;
      try {
        gnSfx('tap');
      } catch (e) {
        report(e);
      }
      if (a === 'f') {
        S.f = b.dataset.k || null;
        try {
          sessionStorage.setItem('gss-f', S.f || '');
        } catch (e) {
          report(e);
        }
      } else if (a === 'g') {
        S.k = b.dataset.k;
        ui.gssY = scrollY;
      } else if (a === 'back') {
        S.k = null;
      }
      render();
      if (a === 'g') scrollTo(0, 0);
      else if (a === 'back') setTimeout(() => scrollTo(0, ui.gssY || 0), 0);
    },
    true,
  );
  /* leaving the Stats tab closes a game page */
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act=tab]');
      if (b) S.k = null;
    },
    true,
  );
  /* keep the picked person chip in view */
  new MutationObserver(() => {
    const c = document.querySelector('.gss-chips .gss-c.on');
    if (c) {
      const row = c.parentNode,
        cl = c.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
      if (c === row.firstElementChild) row.scrollLeft = 0;
      else if (cl + c.offsetWidth > row.scrollLeft + row.clientWidth - 28 || cl < row.scrollLeft)
        row.scrollLeft = Math.max(0, cl - 4);
    }
  }).observe(document.getElementById('view') || document.body, { childList: true, subtree: false });
  return { view, strip, S };
})();
