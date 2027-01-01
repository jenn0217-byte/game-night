/*
 * real-app shell: settings, splash, slide transitions, swipe back, connection banner, profile cards,
 * achievements, holiday looks
 */
/* Rhythm Rock / Arrow Dance: Play always reachable. The song list scrolls by itself. */
(function () {
  const root = document.documentElement;
  function fitRankings() {
    const element = document.querySelector('#view .tsc.arcsc'),
      card = element && element.querySelector('.arccard');
    root.classList.remove('rk-tight', 'rk-tight2', 'rk-tight3');
    if (!card || !card.querySelector('[data-act=rock-play],[data-act=dance-play]')) {
      if (card) card.classList.remove('rkfit');
      if (element) element.style.height = '';
      return;
    }
    const box = card.querySelector('.field.rksong'),
      opts = box && box.querySelector('.opts');
    const viewport = window.visualViewport,
      vh = viewport ? viewport.height : innerHeight,
      pb = parseFloat(getComputedStyle(root).paddingBottom) || 0;
    const hgt = Math.max(260, Math.floor(vh - element.getBoundingClientRect().top - pb));
    element.style.minHeight = hgt + 'px';
    element.style.height = hgt + 'px';
    card.classList.add('rkfit');
    const over = () => card.scrollHeight - card.clientHeight;
    if (!opts) {
      if (over() > 0) root.classList.add('rk-tight');
      if (over() > 0) root.classList.add('rk-tight2');
      if (over() > 0) root.classList.add('rk-tight3');
      return;
    }
    opts.style.maxHeight = '';
    if (!box.querySelector('.rkhint')) {
      const element = document.createElement('div');
      element.className = 'rkhint';
      element.textContent = 'Scroll for more songs';
      box.appendChild(element);
    }
    const squeeze = min => {
      const ex = over();
      if (ex > 0) opts.style.maxHeight = Math.max(min, opts.offsetHeight - ex - 2) + 'px';
    };
    squeeze(150);
    if (over() > 0) {
      root.classList.add('rk-tight');
      opts.style.maxHeight = '';
      squeeze(120);
    }
    if (over() > 0) {
      root.classList.add('rk-tight2');
      opts.style.maxHeight = '';
      squeeze(110);
    }
    if (over() > 0) {
      root.classList.add('rk-tight3');
      opts.style.maxHeight = '';
      squeeze(84);
    }
    const more = opts.scrollHeight > opts.clientHeight + 2;
    opts.classList.toggle('rkmore', more && opts.scrollTop + opts.clientHeight < opts.scrollHeight - 4);
    box.querySelector('.rkhint').style.display = more ? '' : 'none';
    if (!opts.hasRankSound) {
      opts.hasRankSound = 1;
      opts.addEventListener(
        'scroll',
        () => opts.classList.toggle('rkmore', opts.scrollTop + opts.clientHeight < opts.scrollHeight - 4),
        { passive: true },
      );
    }
  }

  for (const k of ['rock', 'dance']) {
    const T = G[k];
    if (!T || T.rankFits) continue;
    T.rankFits = 1;
    addStep(T, 'after', (next, ...args) => {
      const r = next(...args);
      attempt(() => fitRankings());
      setTimeout(() => {
        fitRankings();
      }, 300);
      setTimeout(() => {
        fitRankings();
      }, 1200);
      return r;
    });
  }
  let rt = 0;
  const re = () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      fitRankings();
    }, 120);
  };
  addEventListener('resize', re);
  addEventListener('orientationchange', re);
  if (window.visualViewport) visualViewport.addEventListener('resize', re);
})();
const GN_VER = '__VERSION__';
/*
 * From here on every way to play a game counts for the badges and trophies below: on this phone, on the big screen and
 * against the computer. What people had before stays exactly as it was.
 */
const ALL_GAMES_SINCE = Date.UTC(2026, 11, 29, 19);
/* achievements, worked out from finished games (nothing extra stored) */
const ACH = [
  ['first', '🏆', 'First win', 'Win any game', (w, all, p) => w.length >= 1],
  ['hat', '🎩', 'Hat trick', 'Win 3 in a row', (w, all, p) => achStreak(all, p).best >= 3],
  ['fire', '🔥', 'On fire', 'Win 5 in a row', (w, all, p) => achStreak(all, p).best >= 5],
  ['ten', '🔟', 'Ten wins', 'Win 10 games', w => w.length >= 10],
  ['fifty', '💯', 'Fifty wins', 'Win 50 games', w => w.length >= 50],
  ['collector', '🎲', 'Collector', 'Win 5 different games', w => new Set(w.map(game => game.type)).size >= 5],
  ['allstar', '🌟', 'All-star', 'Win 12 different games', w => new Set(w.map(game => game.type)).size >= 12],
  ['detective', '🔍', 'Detective', 'Solve a game of Clue', w => w.some(game => game.type === 'clue')],
  ['domino', '🁫', 'Train boss', 'Win a game of Dominos', w => w.some(game => game.type === 'mtrain')],
  [
    'words',
    '🔤',
    'Wordsmith',
    'Win Hangman, Word Duel and Word Search',
    w => ['hang', 'wordle', 'ws'].every(t => w.some(game => game.type === t)),
  ],
  [
    'sports',
    '🏅',
    'Athlete',
    'Win Bowling, Hoops, Mini Golf and Cup Pong',
    w => ['bowl', 'hoops', 'golf', 'cup'].every(t => w.some(game => game.type === t)),
  ],
  [
    'board',
    '♟️',
    'Board boss',
    'Win Clue, Life and Sorry',
    w => ['clue', 'life', 'race'].every(t => w.some(game => game.type === t)),
  ],
  ['snow', '❄️', 'Snow champ', 'Win a Snowball Fight', w => w.some(game => game.type === 'bb')],
  [
    'owl',
    '🦉',
    'Night owl',
    'Win a game after midnight',
    w =>
      w.some(game => {
        const hours = new Date(game.endedAt || game.updatedAt || 0).getHours();
        return hours < 4;
      }),
  ],
  ['marathon', '🎮', 'Game night', 'Finish 25 games together', (w, all) => all.filter(game => !game.vb).length >= 25],
  ['century', '💞', 'Century', 'Finish 100 games together', (w, all) => all.filter(game => !game.vb).length >= 100],
];
const byDate = list => list.sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0));
const achDone = list => byDate(list.filter(game => G[game.type] && game.status === 'done'));
/* the same list with the games from the big screen and against the computer, each under the name of the phone's game */
function everyGame(list, p, since) {
  const playerStats = window.PlayerStats,
    end = game => game.finishedAt || game.createdAt || game.updatedAt || 0,
    at = game => (end(game) >= since ? end(game) : game.updatedAt || 0);
  return list
    .filter(
      game =>
        playerStats.fin(game) &&
        !(game.tv && Array.isArray(game.pl) && !game.pl.includes(p)) &&
        (!game.tv || end(game) >= since),
    )
    .map(game => ({
      type: Wallet.fam(game.type),
      winner: playerStats.wonBy(game, p) ? p : playerStats.isTie(game, p) ? 'tie' : other(p),
      vb: game.vb,
      endedAt: at(game),
    }))
    .sort((a, b) => a.endedAt - b.endedAt);
}
function achStreak(all, profile) {
  let cur = 0,
    best = 0;
  for (const g of all) {
    if (g.winner === profile) {
      cur++;
      best = Math.max(best, cur);
    } else if (g.winner === 'p1' || g.winner === 'p2') cur = 0;
  }
  return { cur, best };
}
function achFor(seat, list = games) {
  const counts = [achDone(list), everyGame(list, seat, ALL_GAMES_SINCE)].map(all => [
    all.filter(game => game.winner === seat),
    all,
  ]);
  return ACH.map(a => ({ id: a[0], ic: a[1], t: a[2], d: a[3], ok: counts.some(([w, all]) => a[4](w, all, seat)) }));
}
/* toast once when you earn one on this phone */
function achCheck() {
  if (!me || practice || !games.length) return;
  {
    const game = route && route.screen === 'game' && games.find(game => game.id === route.id);
    if (
      game &&
      game.status === 'done' &&
      (window.achievementTries = (window.achievementTries || 0) + 1) < 100 &&
      (performance.now() - (window.lifeLastMoment || -1e9) < 3200 ||
        (game.type === 'life' && EndMoments[game.id] !== 2) ||
        document.querySelector('body>.chres'))
    ) {
      clearTimeout(window.achievementTimer);
      window.achievementTimer = setTimeout(achCheck, 1200);
      return;
    }
    window.achievementTries = 0;
  }
  try {
    const game = cur();
    if (game && game.status === 'done' && isResultCardHeld(game)) {
      clearTimeout(window.achievementTimer);
      window.achievementTimer = setTimeout(achCheck, 700);
      return;
    }
  } catch (error) {
    report(error);
  }
  let seen = Saved.json('gn-ach-' + me, null);
  const now = achFor(me)
    .filter(a => a.ok)
    .map(a => a.id);
  if (seen === null) {
    Saved.set('gn-ach-' + me, JSON.stringify(now));
    return;
  }
  const fresh = now.filter(id => !seen.includes(id));
  if (fresh.length) {
    const a = ACH.find(x => x[0] === fresh[0]);
    sayAchievement(`${a[1]} Achievement: ${a[2]}!`);
    Saved.set('gn-ach-' + me, JSON.stringify(now));
  }
}
/* profile card */
function profSheet(profile) {
  // the computer has no games, badges or coins of its own: only who they are
  if (practice && profile !== me) {
    const game = cur(),
      level = game && game.bot && (botEngine.B[game.type] || {}).lv !== false ? botEngine.lvName(game.bot.lvl || 'med') : '';
    return `<div class="cpdim" data-act="prof-x"></div><div class="gp-sheet profsheet"><div class="proftop"><div class="proffig">${CH.full(profile, 'happy')}</div><div><h3>${esc(nameOf(profile))}</h3><p class="sub">Computer player${level ? ' · ' + level : ''}</p></div></div>
   <div class="row"><button class="btn" data-act="prof-x">Done</button></div></div>`;
  }
  // the same games as in Stats
  const all = everyGame(games, profile, 0),
    w = all.filter(game => game.winner === profile),
    opponent = other(profile),
    count = all.filter(game => game.winner === opponent).length,
    state = achStreak(all, profile);
  const cnt = {};
  all.forEach(game => (cnt[game.type] = (cnt[game.type] || 0) + 1));
  const fav = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  const wins = {};
  w.forEach(game => (wins[game.type] = (wins[game.type] || 0) + 1));
  const best = Object.entries(wins).sort((a, b) => b[1] - a[1])[0];
  const ach = achFor(profile),
    got = ach.filter(a => a.ok).length;
  return `<div class="cpdim" data-act="prof-x"></div><div class="gp-sheet profsheet"><div class="proftop"><div class="proffig">${CH.full(profile, 'happy')}</div><div><h3>${esc(nameOf(profile))}</h3><p class="sub">${profile === me ? 'You' : 'Your opponent'} · ${got} of ${ACH.length} badges</p></div></div>
   <div class="profstats"><div><b>${w.length}</b><span>wins</span></div><div><b>${count}</b><span>losses</span></div><div><b>${state.cur}</b><span>streak now</span></div><div><b>${state.best}</b><span>best streak</span></div></div>
   ${profile === me && window.Wallet && !practice ? `<div class="profcoins">${Wallet.chip()}</div>` : ''}<p class="proffacts">${fav ? `Most played: <b>${esc(titleOfGame(fav[0]))}</b>` : ''}${best ? ` · Best game: <b>${esc(titleOfGame(best[0]))}</b> (${best[1]} win${best[1] === 1 ? '' : 's'})` : ''}</p>
   <div class="achgrid">${ach.map(a => `<div class="ach${a.ok ? ' ok' : ''}" title="${esc(a.d)}"><i>${a.ic}</i><b>${esc(a.t)}</b><small>${esc(a.d)}</small></div>`).join('')}</div>
   <div class="row">${profile === me ? '<button class="btn ghost" data-act="chars">Edit my character</button>' : ''}<button class="btn" data-act="prof-x">Done</button></div></div>`;
}
document.addEventListener('click', event => {
  const target = event.target.closest('.chava');
  if (!target || event.target.closest('button[data-act],a,[data-act=chars]')) return;

  let p = null;
  for (let el = target; el && el !== document.body; el = el.parentElement) {
    const c = el.className && el.className.baseVal === undefined ? el.className : '';
    const match = /\b(p1|p2)\b/.exec(c);
    if (match) {
      p = match[1];
      break;
    }
  }
  if (!p) return;
  ui.prof = p;
  render();
});
/* holiday looks */
function holiday() {
  let m = Saved.get('gn-hol') || 'auto';
  if (m === 'off') return null;
  if (typeof HOLIDAYS !== 'undefined' && HOLIDAYS[m]) return m;
  const date = new Date(),
    mo = date.getMonth() + 1,
    da = date.getDate();
  if (mo === 12 && da >= 1 && da <= 26) return 'xmas';
  if ((mo === 12 && da === 31) || (mo === 1 && da === 1)) return 'ny';
  if (mo === 2 && da >= 7 && da <= 14) return 'val';
  if (mo === 10 && da >= 20) return 'hal';
  if (mo === 11 && da >= 20 && da <= 28) return 'thx';
  if (mo === 3 && da === 17) return 'stp';
  if (mo === 7 && da === 4) return 'jul';
  return null;
}
const HOLIDAYS = {
  xmas: ['🎄 Merry Christmas', '❄', 'hol-xmas'],
  ny: ['🎉 Happy New Year', '✨', 'hol-ny'],
  val: ['💘 Happy Valentine’s Day', '❤', 'hol-val'],
  hal: ['🎃 Happy Halloween', '🦇', 'hol-hal'],
  thx: ['🦃 Happy Thanksgiving', '🍁', 'hol-thx'],
  stp: ['☘️ Happy St. Patrick’s Day', '☘', 'hol-stp'],
  jul: ['🎆 Happy Fourth of July', '✦', 'hol-jul'],
};
function applyHoliday(...args) {
  return throughSteps(applyHoliday, plainApplyHoliday, args);
}
function plainApplyHoliday() {
  const h = holiday();
  document.documentElement.classList.remove(...Object.values(HOLIDAYS).map(x => x[2]));
  let element = document.getElementById('holfx');
  if (!h) {
    if (element) element.remove();
    return;
  }
  document.documentElement.classList.add(HOLIDAYS[h][2]);
  if (!element) {
    element = document.createElement('div');
    element.id = 'holfx';
    element.setAttribute('aria-hidden', 'true');
    document.body.appendChild(element);
  }
  if (element.dataset.h !== h) {
    element.dataset.h = h;
    element.innerHTML = Array.from(
      { length: 14 },
      (_, i) =>
        `<i style="left:${(i * 71) % 100}%;animation-delay:${-(i * 1.7) % 12}s;animation-duration:${9 + (i % 5) * 2}s;font-size:${12 + (i % 4) * 5}px">${HOLIDAYS[h][1]}</i>`,
    ).join('');
  }
  element.hidden = !(route.screen === 'home' && (typeof homeTab === 'undefined' || homeTab === 'play') && !ui.prof);
}
/* connection banner */
const NET = { off: !navigator.onLine };
addEventListener('online', () => {
  NET.off = false;
  netBar();
  toast('Back online');
});
addEventListener('offline', () => {
  NET.off = true;
  netBar();
});
/* a move that has not reached the shared room after 6 seconds */
function moveIsSlow() {
  const first = !practice && MoveNotes.oldest();
  return !!first && now() - first > 6000;
}
function netBar() {
  let element = document.getElementById('netbar');
  const msg = NET.off
    ? 'Offline · your moves will send when you’re back'
    : moveIsSlow()
      ? 'Slow connection · your move is on its way'
      : !shared && !practice && window.firebaseTools && !store.db && NET.tried
        ? 'Reconnecting…'
        : '';
  if (!msg) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('div');
    element.id = 'netbar';
    document.body.appendChild(element);
  }
  element.textContent = msg;
}
/* splash: logo + both characters while it connects */
function splashOff() {
  LastMenu.gone();
  const splash = document.getElementById('splash');
  if (!splash || splash.classList.contains('out')) return;
  splash.classList.add('out');
  setTimeout(() => splash.remove(), 450);
}
function splashOn() {
  let splash = document.getElementById('splash');
  if (LastMenu.standing || (splash && splash.querySelector('.splchars'))) return;
  if (!splash) {
    splash = document.createElement('div');
    splash.id = 'splash';
    document.body.appendChild(splash);
  }
  splash.innerHTML = `<div class="splin"><div class="splchars"><span>${CH.full('p1', 'cheer')}</span><span>${CH.full('p2', 'cheer')}</span></div><p class="splbrand"><span class="d" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Lavi Games</p><small>for ${esc(nameOf('p1'))} &amp; ${esc(nameOf('p2'))}</small></div>`;
  setTimeout(splashOff, 4000);
}
/* slide between screens, swipe from the left edge to go back */

/* frame + motion pass */
function snapshotPage(...args) {
  return throughSteps(snapshotPage, plainSnapshotPage, args);
}
function plainSnapshotPage() {
  const view = document.getElementById('view');
  if (!view || LESS_MOTION || !view.firstElementChild) return null;
  const rect = view.getBoundingClientRect(),
    element = document.createElement('div');
  element.id = 'navsnap';
  let cover;
  if (!document.body.classList.contains('ingame') && view.children.length > 2) {
    cover = view.cloneNode(false);
    cover.removeAttribute('id');
    cover.className = 'navclone';
    cover.style.cssText = `position:absolute;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;margin:0`;
    const vh = innerHeight;
    for (const child of view.children) {
      const bounds = child.getBoundingClientRect(),
        position = getComputedStyle(child).position;
      if (position === 'absolute' || position === 'fixed') {
        cover.appendChild(child.cloneNode(true));
        continue;
      }
      if (bounds.bottom < -40 || bounds.top > vh + 40 || (!bounds.height && !bounds.width)) continue;
      const element = child.cloneNode(true);
      const elements = child.querySelectorAll('canvas'),
        cb = element.querySelectorAll('canvas');
      elements.forEach((element, i) => {
        attempt(() => cb[i].getContext('2d').drawImage(element, 0, 0));
      });
      Object.assign(element.style, {
        position: 'absolute',
        left: bounds.left - rect.left + 'px',
        top: bounds.top - rect.top + 'px',
        width: bounds.width + 'px',
        height: bounds.height + 'px',
        margin: '0',
        boxSizing: 'border-box',
      });
      cover.appendChild(element);
    }
    cover.hasMouseFix = 1;
  } else {
    cover = view.cloneNode(true);
    cover.removeAttribute('id');
    cover.className = 'navclone';
    cover.style.cssText = `position:absolute;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;margin:0`;
  }
  if (!cover.hasMouseFix) {
    const src = view.querySelectorAll('canvas'),
      dst = cover.querySelectorAll('canvas');
    src.forEach((x, i) => {
      attempt(() => dst[i].getContext('2d').drawImage(x, 0, 0));
    });
  }
  element.appendChild(cover);
  return element;
}
function showSentTick() {
  if (route.screen !== 'game') return;
  const cap = document.querySelector('#view .tcap,#view .twcap,#view .pill-turn');
  const element = document.createElement('div');
  element.className = 'gnsent';
  element.innerHTML = '<b>✓</b> Sent';
  if (cap) {
    const rect = cap.getBoundingClientRect();
    if (rect.width) {
      element.style.left = rect.left + rect.width / 2 + 'px';
      element.style.top = rect.top + rect.height / 2 + 'px';
    }
  }
  document.body.appendChild(element);
  navigator.vibrate(10);
  setTimeout(() => element.remove(), 1100);
}
/* a mixed colour is given as color(srgb 0.1 0.4 0.9): written the usual way, as rgb(26, 102, 230) */
const plainColors = text =>
  text.replace(
    /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)/g,
    (_, ...parts) =>
      `rgb(${parts
        .slice(0, 3)
        .map(part => Math.round(part * 255))
        .join(', ')})`,
  );
function fillColorOf(el) {
  for (let k = 0; el && k < 3; k++, el = el.firstElementChild) {
    const style = getComputedStyle(el);
    if (style.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(style.backgroundColor))
      return style.backgroundColor;
    const match = /(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})/.exec(
      plainColors(style.backgroundImage || '').replace(/rgba\([^)]*,\s*(0|0?\.[0-4]\d*)\)/g, ''),
    );
    if (match) return match[1];
  }
  return null;
}
function tintTopBar(...args) {
  return throughSteps(tintTopBar, plainTintTopBar, args);
}
function plainTintTopBar() {
  const meta = document.querySelector('meta[name=theme-color]');
  const set = c => {
    if (meta) meta.setAttribute('content', c);
    document.documentElement.style.setProperty('--gtint', c);
  };
  const bar = document.querySelector('#view>.bar.gbar');
  if (route.screen !== 'game' || !bar) {
    document.documentElement.classList.remove('gtinted');
    set(document.documentElement.classList.contains('dark') ? '#111216' : '#ffffff');
    return;
  }
  let col;
  {
    const colorsNow = tintTopBar.colorsNow,
      sibling = bar.nextElementSibling,
      dk = document.documentElement.classList.contains('dark'),
      cl = sibling ? String(sibling.getAttribute('class') || '') : '';
    if (
      colorsNow &&
      colorsNow.bar === bar &&
      colorsNow.n0 === sibling &&
      colorsNow.cl === cl &&
      colorsNow.dk === dk &&
      colorsNow.id === route.id
    )
      col = colorsNow.col;
    else {
      let nx = sibling;
      while (
        nx &&
        (nx.offsetHeight < 4 ||
          getComputedStyle(nx).position === 'absolute' ||
          getComputedStyle(nx).position === 'fixed')
      )
        nx = nx.nextElementSibling;
      col = nx && fillColorOf(nx);
      tintTopBar.colorsNow = col ? { bar: bar, n0: sibling, cl: cl, dk: dk, id: route.id, col: col } : null;
    }
  }
  if (!col || /255, 255, 255\)|#fff\b|#ffffff/i.test(col)) {
    bar.classList.remove('tint');
    document.documentElement.classList.remove('gtinted');
    return;
  }
  bar.classList.add('tint');
  bar.style.setProperty('--tint', col);
  {
    const match =
      /rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(col) ||
      (/^#([0-9a-f]{6})/i.exec(col)
        ? [0, parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)]
        : null);
    bar.classList.toggle('lt', !!match && 0.299 * match[1] + 0.587 * match[2] + 0.114 * match[3] > 178);
  }
  document.documentElement.classList.add('gtinted');
  set(col);
}
function slidePage(dir) {
  const view = document.getElementById('view');
  const zoomFrom = ui.zoomFrom;
  ui.zoomFrom = null;
  if (!view || LESS_MOTION) return;
  if (view.classList.contains('slidein') || view.classList.contains('slideback') || view.classList.contains('zoomin')) {
    view.classList.remove('slidein', 'slideback', 'zoomin');
    void view.offsetWidth;
  }
  if (dir > 0 && zoomFrom) {
    const rect = view.getBoundingClientRect();
    view.style.setProperty('--zx', Math.round(zoomFrom.x - rect.left) + 'px');
    view.style.setProperty('--zy', Math.round(zoomFrom.y - rect.top) + 'px');
    view.classList.add('zoomin');
  } else view.classList.add(dir > 0 ? 'slidein' : 'slideback');
  clearTimeout(slidePage.t);
  slidePage.t = setTimeout(() => {
    view.classList.remove('slidein', 'slideback', 'zoomin');
    view.style.transformOrigin = '';
  }, 400);
}
(() => {
  let sx = null,
    sy = 0,
    startTime = 0;
  addEventListener(
    'touchstart',
    event => {
      const touch = event.touches[0];
      if (event.touches.length === 1 && touch.clientX < 22 && route.screen !== 'home') {
        sx = touch.clientX;
        sy = touch.clientY;
        startTime = Date.now();
      } else sx = null;
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    event => {
      if (sx == null) return;
      const changedTouch = event.changedTouches[0],
        dx = changedTouch.clientX - sx,
        dy = Math.abs(changedTouch.clientY - sy);
      sx = null;
      if (dx > 80 && dy < 60 && Date.now() - startTime < 700) {
        const element = document.querySelector('[data-act=home],[data-act=ch-back],[data-act=set-back]');
        if (element) element.click();
      }
    },
    { passive: true },
  );
})();
/* settings screen */
function viewSettings() {
  const F = homeChoices(),
    dk = Saved.get('gn-dark') || 'auto',
    hl = Saved.get('gn-hol') || 'auto';
  const seg = (act, cur, opts) =>
    `<div class="segc">${opts.map(([v, l]) => `<button data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
  const row = (t, sub, ctl) =>
    `<div class="setrow"><div><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>`;
  return `<div class="bar"><button class="back" data-act="set-back">←</button><h1>Settings</h1></div><div class="setw">
  <div class="setcard"><div class="setme"><span class="setfig">${CH.full(me, 'happy')}</span><div><b>${esc(nameOf(me))}</b><small>${practice ? 'Practice: you play both sides' : 'Your player on this phone'}</small><div class="row"><button class="btn ghost" data-act="chars">Edit character</button><button class="btn ghost" data-act="prof" data-p="${me}">My profile</button></div></div></div></div>
  <h3 class="sethd">You</h3><div class="setcard">${row('Your name', esc(nameOf(me)), nameFixed() ? '' : '<button class="btn ghost" data-act="names">Change</button>')}${window.LaviJoin && multi() ? row('Password', ...LaviJoin.settings()) + (LaviJoin.signedIn() ? row('Log out', 'Your games and coins stay in your account', '<button class="btn ghost" data-lj="logout">Log out</button>') : '') : ''}</div>
  ${pushOn() ? `<h3 class="sethd">Notifications</h3><div class="setcard">${alertsRow()}${canUseAlerts() && !pushMyTopic() ? '' : pushMyTopic() ? `<div class="pushset"><p>Get a lock-screen alert when ${esc(nameOf(other(me)))} challenges you or it's your turn.</p><ol><li>Get the free <a href="https://apps.apple.com/us/app/ntfy/id1625396347" target="_blank" rel="noopener">ntfy app</a> (no account).</li><li>In ntfy tap <b>+</b>, paste your code, tap Subscribe. Allow notifications.</li></ol><div class="pushcode"><code>${esc(pushMyTopic())}</code><button class="btn ghost" data-act="push-copy">Copy</button></div><button class="btn" data-act="push-test">Send me a test</button><small class="pushnote">Keep your code private: anyone with it can see your game alerts.</small></div>` : row('Lock-screen alerts', `Know when ${esc(nameOf(other(me)))} challenges you`, '<button class="btn" data-act="push-setup">Set up</button>')}</div>` : ''}
  <h3 class="sethd">Sound and look</h3><div class="setcard">${row(
    'Sound',
    'Clicks, turn chime, win and lose tunes',
    seg('set-snd', SoundState.muted ? 'off' : 'on', [
      ['on', 'On'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Music',
    'On the menus and in games',
    seg('set-mus', window.MenuMusic ? MenuMusic.mode() : 'on', [
      ['on', 'On'],
      ['menu', 'Menus only'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Vibration',
    'Taps on big moments (sinks, strikes, wins)',
    seg('set-buzz', window.buzzOn ? 'on' : 'off', [
      ['on', 'On'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Appearance',
    'Auto follows your phone',
    seg('set-dark', dk, [
      ['auto', 'Auto'],
      ['off', 'Light'],
      ['on', 'Dark'],
    ]),
  )}${row(
    'Text size',
    'Make words bigger on every screen',
    seg('set-big', document.documentElement.classList.contains('gnbig') ? 'on' : 'off', [
      ['off', 'Normal'],
      ['on', 'Larger'],
    ]),
  )}${row(
    'Holiday looks',
    'Decorations on holidays',
    seg('set-hol', hl, [
      ['auto', 'On'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Color-blind colors',
    'Word Duel uses orange and blue instead of green and yellow',
    seg('set-hc', document.documentElement.classList.contains('hc') ? 'on' : 'off', [
      ['on', 'On'],
      ['off', 'Off'],
    ]),
  )}${row(
    'Fast moves',
    'Pawns hop faster in Sorry!, Candy Land and Chutes',
    seg('set-fast', animationSpeed() > 1 ? 'on' : 'off', [
      ['off', 'Normal'],
      ['on', 'Fast'],
    ]),
  )}</div>
  <h3 class="sethd">Games list</h3><div class="setcard">${row(
    'Favorites',
    F.fav.length
      ? F.fav
          .filter(k => G[k])
          .map(k => titleOf(k))
          .join(', ')
      : 'None yet',
    '<button class="btn ghost" data-act="set-editlist">Edit list</button>',
  )}${
    F.hide.length
      ? F.hide
          .filter(k => G[k])
          .map(k => row(titleOf(k), 'Hidden', `<button class="btn ghost" data-act="hide" data-k="${k}">Show</button>`))
          .join('')
      : row('Hidden games', 'None', '')
  }</div>
  <h3 class="sethd">About</h3><div class="setcard">${row('Lavi Games', 'Version ' + GN_VER + ' · ' + (shared ? 'saved online' : 'saved on this phone'), '') + row('Credits', 'Who made the music, sounds and art', `<button class="btn ghost" data-ppcred="1">See</button>`)}${row('3D Lavi', 'Cat model by JonasDichelle (Blend Swap 18519), CC-BY', '')}${practice ? row('Practice solo', 'Play both sides, nothing is sent', `<button class="btn ghost" data-act="practice-off">Stop</button>`) : ''}</div></div>`;
}

/* hosted copy only: the app saves itself on the phone so it opens instantly; a new version shows a small reload bar */
if (window.firebaseTools && 'serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data === 'gn-updated' && !document.getElementById('updbar')) {
      const element = document.createElement('div');
      element.id = 'updbar';
      element.innerHTML = '<span>New version ready</span><button type="button">Reload</button>';
      element.querySelector('button').onclick = () => {
        attempt(() => store.flushAll());
        location.reload();
      };
      document.body.appendChild(element);
    }
  });
}
/*
 * update check: the phone's saved copy can be a version behind. When a newer copy has arrived, switch
 * to it by itself on the home screen; anywhere else show the "New version ready" bar. Also checks
 * when the app comes back to the front.
 */
(() => {
  if (!('caches' in window) || !('serviceWorker' in navigator)) return;
  let busy = false,
    tries = 0,
    timer = 0;
  const versionOf = t => {
    const match = t.match(/GN_VER\s*=\s*'(\d+)'/);
    return match ? +match[1] : 0;
  };
  const safe = () =>
    document.visibilityState === 'visible' &&
    route &&
    route.screen === 'home' &&
    !ui.modal &&
    !document.querySelector('.gnsaved') &&
    !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
  async function newest() {
    let v = 0;
    try {
      for (const k of await caches.keys()) {
        const match = await (await caches.open(k)).match('./');
        if (match) v = Math.max(v, versionOf(await match.text()));
      }
    } catch (error) {
      report(error);
    }
    return v;
  }
  function bar() {
    if (document.getElementById('updbar')) return;
    const element = document.createElement('div');
    element.id = 'updbar';
    element.innerHTML = '<span>New version ready</span><button type="button">Reload</button>';
    element.querySelector('button').onclick = () => {
      attempt(() => store.flushAll());
      location.reload();
    };
    document.body.appendChild(element);
  }
  async function check() {
    if (busy) return false;
    busy = true;
    try {
      const v = await newest();
      if (!(v > +GN_VER)) return false;
      let done = +Visit.get('gn-upd') || 0;
      if (safe() && done !== v) {
        Visit.set('gn-upd', String(v));
        attempt(() => store.flushAll());
        location.reload();
      } else bar();
      return true;
    } finally {
      busy = false;
    }
  }
  function poll() {
    clearTimeout(timer);
    if (tries++ > 30) return;
    timer = setTimeout(
      async () => {
        if (!(await check())) poll();
      },
      tries < 10 ? 3000 : 8000,
    );
  }
  window.addEventListener('load', () => {
    tries = 0;
    poll();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    attempt(() => fetch('./', { cache: 'no-cache' }).catch(() => {}));
    tries = 0;
    poll();
  });
})();

function updateBadge() {
  try {
    if (!navigator.setAppBadge || !me || practice) return;
    let count = 0;
    const add = list =>
      (count += list.filter(
        game => G[game.type] && game.status !== 'done' && !game.archived && !isOlderGame(game) && isMyMove(game),
      ).length);
    add(games);
    for (const { k } of peopleStore.rooms)
      if (k !== window.FAMILY_ROOM && peopleStore.sum[k] && !(peopleStore.off || {})[k])
        withRoom(k, () => add(peopleStore.sum[k].games));
    if (count !== updateBadge.n) {
      updateBadge.n = count;
      count ? navigator.setAppBadge(count) : navigator.clearAppBadge();
    }
  } catch (error) {
    report(error);
  }
}
function homeChoices() {
  let f = { fav: [], hide: [] };
  attempt(() => (f = JSON.parse(Saved.get('gn-home-prefs') || 'null') || f));
  f.fav = f.fav || [];
  f.hide = f.hide || [];
  return f;
}
function setHomeChoices(f) {
  Saved.set('gn-home-prefs', JSON.stringify(f));
}
function renderChips() {
  const element = $('#chips'),
    h = me ? homeMenuHtml() : '';
  if (element.drawnHtml === h && element.firstChild) return;
  element.drawnHtml = h;
  element.innerHTML = h;
}
let practiceTimer = null;
function practiceHandoff(...args) {
  return throughSteps(practiceHandoff, plainPracticeHandoff, args);
}
function plainPracticeHandoff() {
  clearTimeout(practiceTimer);
  if (!practice) return;
  practiceTimer = setTimeout(() => {
    const game = cur();
    if (!game || game.status === 'done' || ui.modal || !me) return;
    if (drag) {
      practiceHandoff();
      return;
    }
    const T = G[game.type];
    if (!T || !T.myMove) return;
    if (T.busy && T.busy(game)) {
      practiceHandoff();
      return;
    }
    let mine = false,
      theirs = false;
    attempt(() => (mine = !!T.myMove(game)));
    if (mine) return;
    const keep = me;
    me = other(keep);
    attempt(() => (theirs = !!T.myMove(game)));
    me = keep;
    if (theirs) {
      me = other(keep);
      ui.g = {};
      ui.enter = true;
      closeCanvas();
      render();
      if (!G[game.type].cv && game.type !== 'tower') toast(nameOf(me) + '’s turn');
    }
  }, 1800);
}
