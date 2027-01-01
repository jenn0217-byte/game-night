/*
 * The home screen, set up like a game system: one row of big game tiles (your turns first, then games
 * you are in the middle of, then what you play most), round system buttons under it, then every game.
 */
const consoleHome = { x: 0, key: '', g: 'all' };
const CONSOLE_ICONS = {
  tv: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="38" height="25" rx="5" fill="#3E7BFA"/><rect x="9" y="13" width="30" height="17" rx="2.5" fill="#CFE0FF"/><path d="M20 17v9l8-4.5z" fill="#3E7BFA"/><path d="M16 40h16M24 34v6" stroke="#8FA6D8" stroke-width="3.5" stroke-linecap="round"/></svg>',
  cup: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 9H6c0 9 4 12 10 13M34 9h8c0 9-4 12-10 13" fill="none" stroke="#E09A00" stroke-width="3.5" stroke-linecap="round"/><path d="M13 6h22v13a11 11 0 0 1-22 0z" fill="#FFC21A"/><path d="M18 9v9a6 6 0 0 0 3 5" fill="none" stroke="#FFE9A8" stroke-width="3" stroke-linecap="round"/><path d="M21 29h6l1 7h-8z" fill="#E09A00"/><rect x="13" y="36" width="22" height="6" rx="3" fill="#E09A00"/></svg>',
  dice: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="15" width="25" height="25" rx="6.5" fill="#fff" stroke="#D9DBE6" stroke-width="1.5"/><circle cx="12.5" cy="22.5" r="2.6" fill="#E0428C"/><circle cx="22.5" cy="32.5" r="2.6" fill="#E0428C"/><circle cx="17.5" cy="27.5" r="2.6" fill="#E0428C"/><rect x="24" y="6" width="19" height="19" rx="5" fill="#E0428C" transform="rotate(14 33 15)"/><circle cx="29.5" cy="11.5" r="2" fill="#fff"/><circle cx="37" cy="19" r="2" fill="#fff"/></svg>',
  old: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 14a4 4 0 0 1 4-4h9l4 5h15a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#8A7BF0"/><path d="M6 21h36v15a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#A99DF8"/><circle cx="24" cy="30" r="7" fill="#fff"/><path d="M24 26.5V30l2.6 1.7" fill="none" stroke="#6A5AD8" stroke-width="2" stroke-linecap="round"/></svg>',
  bell: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5a3 3 0 0 1 3 3v1.5c6 1.5 9.5 6.5 9.5 13V30l4 6H7.5l4-6v-7.5c0-6.5 3.5-11.5 9.5-13V8a3 3 0 0 1 3-3z" fill="#FFC21A"/><path d="M17 22c0-4 2-6.5 5-7.5" fill="none" stroke="#FFE9A8" stroke-width="3" stroke-linecap="round"/><path d="M19 38a5 5 0 0 0 10 0z" fill="#E09A00"/></svg>',
  star: '<svg viewBox="0 0 38 38" aria-hidden="true"><defs><linearGradient id="hcs1" x2="0" y2="1"><stop stop-color="#FF8CC0"/><stop offset="1" stop-color="#C2307A"/></linearGradient><linearGradient id="hcs2" x2="0" y2="1"><stop stop-color="#FFE680"/><stop offset="1" stop-color="#FFB400"/></linearGradient></defs><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#hcs1)"/><circle cx="8" cy="9" r="1.4" fill="#fff"/><circle cx="31" cy="28" r="1.6" fill="#fff"/><path d="M30 5l1 2.5L33.5 8.5 31 9.5 30 12l-1-2.5-2.5-1 2.5-1z" fill="#fff"/><path d="M19 7.5l3.6 7.4 8 1.1-5.9 5.6 1.5 8L19 25.7l-7.2 3.9 1.5-8L7.4 16l8-1.1z" fill="url(#hcs2)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M18.5 11.5l-2 4.5-5 .8" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  az: '<svg viewBox="0 0 38 38" aria-hidden="true"><defs><linearGradient id="hca1" x2="0" y2="1"><stop stop-color="#6FD0FF"/><stop offset="1" stop-color="#2B7BE8"/></linearGradient></defs><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#hca1)"/><path d="M1 27h36v1a9 9 0 0 1-9 9H10a9 9 0 0 1-9-9z" fill="#1F5FBE"/><g transform="rotate(-7 13 20)"><rect x="4.5" y="12" width="15" height="17" rx="3.5" fill="#D88A00"/><rect x="4.5" y="10" width="15" height="16" rx="3.5" fill="#FFC21A"/><path d="M8.8 22l3.2-8 3.2 8M9.9 19.5h4.2" fill="none" stroke="#6B3F00" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(6 26 20)"><rect x="19" y="14" width="15" height="17" rx="3.5" fill="#B02468"/><rect x="19" y="12" width="15" height="16" rx="3.5" fill="#FF6DB0"/><path d="M23.5 16.2h6l-6 7.6h6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
};
const homeDay = 864e5;
/* the games in the big row, each with one line about it and what a tap does */
function homeItems(mine, wait, results) {
  const out = [],
    used = new Set(),
    favorites = homeChoices(),
    add = (k, o) => {
      if (!G[k]) return;
      out.push({ k, ...o });
      used.add(k);
    },
    room = x => (x.k ? ` data-room="${x.k}"` : '');
  for (const x of mine)
    withRoom(x.k, () => {
      const game = x.g,
        who = esc(nameOf(other(me)));
      add(game.type, {
        id: game.id,
        tag: isLiveGame(game) ? 'Live now' : 'Your turn',
        hot: 1,
        sub: `${(window.newlySentGames || []).includes(game.id) ? (game.rematchOf ? who + ' wants to play again' : who + ' sent you this') : 'Your turn with ' + who} · ${timeAgo(game.updatedAt)}`,
        at: `data-act="open" data-id="${game.id}"${room(x)}`,
      });
    });
  for (const game of homeBots()
    .filter(game => now() - (game.updatedAt || 0) < homeDay)
    .slice(0, 3))
    add(game.type, {
      id: game.id,
      tag: 'Keep going',
      sub: `With the computer · ${timeAgo(game.updatedAt)}`,
      at: `data-act="vb-open" data-id="${game.id}"`,
    });
  for (const x of wait)
    withRoom(x.k, () =>
      add(x.g.type, {
        id: x.g.id,
        tag: 'Waiting',
        sub: `${esc(nameOf(other(me)))}’s turn · ${timeAgo(x.g.updatedAt)}`,
        at: `data-act="open" data-id="${x.g.id}"${room(x)}`,
        say: 'Open',
      }),
    );
  for (const result of results.filter(result => !used.has(result.type)).slice(0, 2)) {
    const winner = result.winner,
      game =
        result.rematchId &&
        games.find(game => game.id === result.rematchId && game.status !== 'done' && !game.archived);
    add(result.type, {
      id: result.id,
      tag:
        winner === 'tie'
          ? 'It’s a tie!'
          : winner === me
            ? 'You won!'
            : winner === other(me)
              ? esc(nameOf(winner)) + ' won!'
              : 'Finished',
      sub: `Finished ${timeAgo(result.updatedAt)}`,
      at: `data-act="open" data-id="${result.id}"`,
      go: game ? `data-act="open" data-id="${game.id}"` : `data-act="rematch" data-id="${result.id}"`,
      say: game ? 'Next game' : 'Play again',
    });
  }
  const start = ['c4', 'golf', 'kart', 'ws', 'bowl', 'cup', 'life', 'mancala', 'memory', 'headsup'],
    lately = lastPlayedGames(8),
    min = Math.max(12, out.length + 4);
  for (const k of [...lately, ...favorites.fav, ...start]) {
    if (out.length >= min) break;
    if (used.has(k) || favorites.hide.includes(k) || !G[k]) continue;
    const r = headToHead(k),
      a = me === 'p2' ? r.p2 : r.p1,
      b = me === 'p2' ? r.p1 : r.p2;
    add(k, {
      sub: `${gameCountOf(k)[1]} min${a + b ? ` · ${a > b ? 'You lead' : a < b ? 'You trail' : 'Even at'} ${a} to ${b}` : ''}`,
      at: `data-act="new" data-k="${k}"`,
    });
  }
  return out;
}
function homeBots() {
  try {
    return (!practice && botEngine.list()) || [];
  } catch (error) {
    report(error);
    return [];
  }
}
const homeKey = x => (x.id ? x.id : 'k-' + x.k);
function homeBar(x) {
  return `<span class="hc-now"><b>${titleOf(x.k)}</b><small>${x.sub}</small></span><button class="play-btn" ${x.go || x.at}>${HOME_ICONS.play}${x.say || 'Play'}</button>`;
}
function homeRow(L) {
  consoleHome.L = L;
  const on = (consoleHome.x > 4 && L.find(x => homeKey(x) === consoleHome.key)) || L[0];
  if (!on) return '';
  consoleHome.key = homeKey(on);
  return `<div class="hc-row" role="group" aria-label="Your games">${L.map(
    x =>
      `<button class="hc-big${x === on ? ' on' : ''}${x.hot ? ' hot' : ''}" data-hk="${homeKey(x)}" ${x.at} aria-label="${titleOf(x.k)}${x.tag ? ', ' + x.tag : ''}">${ICON[x.k] || ''}${x.tag ? `<em>${x.tag}</em>` : ''}</button>`,
  ).join(
    '',
  )}<button class="hc-big hc-all" data-act="tab" data-t="new"><span>${allGroupGames().length}</span><b>All games</b></button></div><div class="hc-bar">${homeBar(on)}</div>`;
}
/* a shortcut to one part of a page: the page slides in first, then glides to that part */
function showPart(sel, tries = 40) {
  setTimeout(() => {
    const e = document.querySelector('#view ' + sel);
    if (e)
      e.scrollIntoView({
        block: 'center',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    else if (tries) showPart(sel, tries - 1);
  }, 380);
}
/* round buttons, like the row under the games on a console */
function homeDock(oldN) {
  const b = (at, pic, l, badge) =>
    `<button class="hc-d" ${at}><span class="hc-c">${pic}${badge ? `<em>${badge}</em>` : ''}</span><b>${l}</b></button>`;
  let h = window.TvLink ? TvLink.card() : '';
  if (homeStats() && window.Wallet && Wallet.dayCount) {
    const d = Wallet.dayCount();
    h += b('data-act="tab" data-t="stats" data-hcto=".gnw-dl"', CONSOLE_ICONS.cup, 'Challenges', `${d.got}/${d.of}`);
  }
  if (me)
    h += b(
      'data-act="chars"',
      `<span class="hc-face">${ava(me)}</span>`,
      'Character',
      window.chars && window.chars[me] ? '' : '!',
    );
  if (window.IslandGame) h += b('data-act="isl-open"', IslandGame.picture, 'Lavi Island');
  h += b('data-act="surprise"', CONSOLE_ICONS.dice, 'Surprise me');
  if (alertsCard()) h += b(`data-hcbell="1" aria-expanded="${!!ui.hcBell}"`, CONSOLE_ICONS.bell, 'Turn alerts', '!');
  if (oldN) h += b(`data-oldg="t" aria-expanded="${!!ui.oldgOpen}"`, CONSOLE_ICONS.old, 'Older games', oldN);
  return `<div class="hc-dock">${h}</div>`;
}
function homeTop() {
  const state = homeStats();
  let l = '';
  attempt(() => {
    const level = state && state.level();
    if (level && level.games) {
      const n = level.need ? Math.max(1, Math.ceil(Math.max(0, level.need - level.into) / 15)) : 0;
      l = `Level ${level.L}${n ? ` · ${n} ${n === 1 ? 'game' : 'games'} to level ${level.L + 1}` : ''}`;
    }
  });
  const c = window.Wallet && !practice && me ? Wallet.chip() : '';
  return l || c ? `<div class="hc-top"><span>${l}</span>${c}</div>` : '';
}
function homeGrid() {
  const favorites = homeChoices(),
    cats = [['all', 'All'], ...gameGroups().filter(([game]) => game !== 'you' && game !== 'all')];
  if (!cats.some(cat => cat[0] === consoleHome.g)) consoleHome.g = 'all';
  const L = groupKeys(consoleHome.g).filter(k => !favorites.hide.includes(k));
  return `<div class="hc-chips" role="group" aria-label="Kinds of games">${cats
    .map(
      ([game, l]) =>
        `<button class="${game === consoleHome.g ? 'on' : ''}" data-hcg="${game}" aria-pressed="${game === consoleHome.g}">${l}</button>`,
    )
    .join('')}</div><div class="hc-grid">${L.map(
    k => `<button class="hc-t" data-act="new" data-k="${k}">${ICON[k] || ''}<b>${titleOf(k)}</b>${tvTag(k)}</button>`,
  ).join('')}</div>`;
}
function drawConsoleHome({ mine, wait, old, hid, results, top }) {
  const bots = homeBots().filter(game => now() - (game.updatedAt || 0) >= homeDay),
    oldN = old.length + bots.length;
  return `<section class="hc">${top}${homeTop()}${homeRow(homeItems(mine, wait, results))}${homeDock(oldN)}${ui.hcBell ? alertsCard() : ''}${foldOlderGames(old, hid, bots)}${homeGrid()}</section>`;
}
/* the tile in the middle of the row is the picked one: its name and Play button sit under the row */
(() => {
  let q = 0,
    row = null;
  const pick = () => {
    q = 0;
    if (!row || !row.isConnected) return;
    consoleHome.x = row.scrollLeft;
    const T = [...row.querySelectorAll('.hc-big[data-hk]')],
      first = T[0];
    if (!first) return;
    const step = T[1] ? T[1].offsetLeft - first.offsetLeft : first.offsetWidth,
      end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4,
      element = end ? T[T.length - 1] : T[Math.min(T.length - 1, Math.round(row.scrollLeft / step))];
    if (element.dataset.hk === consoleHome.key) return;
    consoleHome.key = element.dataset.hk;
    T.forEach(x => x.classList.toggle('on', x === element));
    const x = consoleHome.L.find(i => homeKey(i) === consoleHome.key),
      bar = row.parentElement.querySelector('.hc-bar');
    if (x && bar) bar.innerHTML = homeBar(x);
  };
  const arm = () => {
    const element = document.querySelector('.hc-row');
    if (!element || element === row) return;
    row = element;
    if (consoleHome.x) element.scrollLeft = consoleHome.x;
    element.addEventListener(
      'scroll',
      () => {
        if (!q) q = requestAnimationFrame(pick);
      },
      { passive: true },
    );
    const box = document.querySelector('.hc-chips');
    if (box && consoleHome.cx) box.scrollLeft = consoleHome.cx;
    if (box) box.addEventListener('scroll', () => (consoleHome.cx = box.scrollLeft), { passive: true });
  };
  new MutationObserver(arm).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('click', event => {
    const target = event.target.closest && event.target.closest('[data-hcg],[data-hcbell]');
    if (!target) return;
    if (target.dataset.hcbell) ui.hcBell = !ui.hcBell;
    else {
      consoleHome.g = target.dataset.hcg;
      /* the picked group stays in sight, with a bit of its neighbors */
      const row = target.parentElement;
      consoleHome.cx = Math.max(0, target.offsetLeft - row.offsetLeft - (row.clientWidth - target.offsetWidth) / 2);
    }
    playSound('tap');
    render();
    if (target.dataset.hcg) document.querySelector('.hc-chips')?.scrollTo({ left: consoleHome.cx, behavior: 'smooth' });
    if (target.dataset.hcbell && ui.hcBell) bringIntoView('.alert-list');
  });
})();
/* what a round button just opened may be below the edge of a small phone: glide to it */
function bringIntoView(sel) {
  const card = document.querySelector('#view ' + sel);
  if (card && card.getBoundingClientRect().top + 120 > innerHeight - 90) showPart(sel, 0);
}
