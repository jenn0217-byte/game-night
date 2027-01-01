/* the same groups on the phone and the TV */
const GAME_GROUPS = [
  ['you', 'For you'],
  ['xmas', 'Christmas'],
  ['board', 'Board & cards'],
  ['sports', 'Sports'],
  ['arcade', 'Arcade'],
  ['party', 'Party'],
  ['words', 'Words & trivia'],
  ['all', 'A to Z'],
];
const GROUP_GAMES = {
  xmas: ['mystery', 'bb', 'sled', 'ornament', 'chimney', 'snowman'],
  board: [
    'life',
    'clue',
    'race',
    'trail',
    'slides',
    'tvparty',
    'c4',
    'ttt',
    'battle',
    'who',
    'mancala',
    'mtrain',
    'gin',
    'fish',
    'memory',
    'bingo',
    'dots',
    'uttt',
    'jigsaw',
  ],
  sports: [
    'golf',
    'bowl',
    'hoops',
    'kart',
    'tennis',
    'cup',
    'pool',
    'cornhole',
    'tvdarts',
    'skee',
    'hockey',
    'archery',
    'derby',
    'qb',
    'soccer',
    'retrobowl',
    'flick',
    'boxing',
    'pong',
  ],
  arcade: [
    'pinball',
    'diner',
    'rock',
    'dance',
    'piano',
    'stack',
    'bubble',
    'snake',
    'hopper',
    'roadhop',
    'tanks',
    'paint',
    'paintrush',
    'knock',
    'simon',
    'tilt',
  ],
  party: ['headsup', 'witty', 'bluff', 'judges', 'tvdance', 'tvlaser', 'cats', 'tvadv', 'ice', 'surgeon', 'rps'],
  words: ['ws', 'xword', 'hang', 'wordle', 'trivia', 'spooky', 'madlibs', 'codenames', 'dg'],
};
const isChristmasGame = () => {
  const date = new Date(),
    month = date.getMonth(),
    a = date.getDate();
  return (month === 10 && a >= 15) || month === 11 || (month === 0 && a <= 1);
};
let groupMap = null;
function groupOf(k) {
  if (!groupMap) {
    groupMap = {};
    const put = (game, a) =>
      a.forEach(x => {
        if (G[x]) groupMap[x] = game;
      });
    put('party', ORDER);
    GAME_CATEGORIES.slice(1).forEach(([c]) =>
      put(
        { board: 'board', cards: 'board', quick: 'board', arcade: 'arcade', sports: 'sports', words: 'words' }[c] ||
          'party',
        cat2Keys(c),
      ),
    );
    for (const g in GROUP_GAMES) if (g !== 'xmas') put(g, GROUP_GAMES[g]);
    put('xmas', GROUP_GAMES.xmas);
  }
  return groupMap[k] || 'party';
}
/* how many tiles stand beside each other: four on a phone held upright, more on wider screens (sizes as in console-home.css) */
let tilesFit = 0; // kept until the screen changes: measuring makes the phone lay out the page that is about to go
addEventListener('resize', () => (tilesFit = 0));
const tilesInARow = () => (tilesFit = tilesFit || measureTiles());
function measureTiles() {
  const view = document.getElementById('view');
  if (innerWidth < 600 || !view) return 4;
  const style = getComputedStyle(view),
    w = view.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
    [tile, gap] = innerWidth >= 820 && innerHeight >= 600 ? [96, 16] : [76, 12];
  return Math.max(4, Math.floor((w + gap) / (tile + gap)));
}
/* turning the phone or iPad changes how many fit */
let tilesWere = 0;
addEventListener('resize', () =>
  setTimeout(() => {
    const n = tilesInARow();
    if (n !== tilesWere && homeTab === 'new' && !ui.q && document.querySelector('#view > .tiles3:not(:has(.edit))'))
      render();
    tilesWere = n;
  }, 200),
);
function allGroupGames() {
  groupOf('ttt');
  return Object.keys(groupMap);
}
function groupKeys(game) {
  const all = allGroupGames();
  if (game === 'all') return all.slice().sort((a, b) => String(G[a].title).localeCompare(String(G[b].title)));
  const pre = (GROUP_GAMES[game] || []).filter(k => G[k]);
  return game === 'xmas' ? pre : pre.concat(all.filter(k => groupOf(k) === game && !pre.includes(k)));
}
const tvTag = k => (window.needsTv && needsTv(k) ? '<em class="tv-tag">TV</em>' : '');
function gameGroups() {
  return GAME_GROUPS.filter(([game]) => game !== 'xmas' || isChristmasGame());
}
const GROUP_PICTURES = {
  xmas: 'snowman',
  board: 'race',
  sports: 'hoops',
  arcade: 'pinball',
  party: 'headsup',
  words: 'ws',
};
function gameGroupTabs(sel) {
  return `<div class="menu-g" role="group" aria-label="Kinds of games">${gameGroups()
    .map(
      ([game, l]) =>
        `<button class="menu-t${sel === game ? ' on' : ''}" data-act="menu-cat" data-g="${game}" aria-pressed="${sel === game}"><span class="menu-p">${game === 'you' ? CONSOLE_ICONS.star : game === 'all' ? CONSOLE_ICONS.az : ICON[GROUP_PICTURES[game]] || ''}</span><b>${l}</b></button>`,
    )
    .join('')}</div>`;
}
function lastPlayedGames(n) {
  const r = [];
  [...games]
    .filter(game => G[game.type])
    .sort((game, b) => (b.updatedAt || b.createdAt || 0) - (game.updatedAt || game.createdAt || 0))
    .forEach(game => {
      if (!r.includes(game.type)) r.push(game.type);
    });
  return r.slice(0, n);
}
function selectGroup() {
  let g = ui.m5 || null;
  if (!g) {
    g = Saved.get('gn-m5');
  }
  return gameGroups().some(x => x[0] === g) ? g : 'you';
}
function setGroup(game) {
  ui.m5 = game;
  Saved.set('gn-m5', game);
}
function viewHome() {
  {
    const w = needsWelcome();
    welcomeLook(w);
    if (w) {
      homeTab = 'play';
      return openWelcome();
    }
  }
  const known = games.filter(game => G[game.type]);

  const byT = (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0);
  const act = known.filter(game => game.status !== 'done' && !game.archived && !isOlderGameHidden(game));
  const mine = act
      .filter(game => isMyMove(game) || isLiveGame(game))
      .sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0)),
    wait = act.filter(game => !isMyMove(game) && !isLiveGame(game)).sort(byT);
  const done = known.filter(game => game.status === 'done');
  const wins = { p1: 0, p2: 0 };
  done.forEach(game => {
    if (wins[game.winner] != null) wins[game.winner]++;
  });
  const res = done.filter(game => !game.archived).sort((a, b) => isFresh(b) - isFresh(a) || byT(a, b));
  const newB = game => (isFresh(game) ? '<i class="nb">New</i>' : '');
  const rcard = game => {
    const winner = game.winner,
      pw = winner === 'p1' || winner === 'p2',
      r = game.rematchId && games.find(x => x.id === game.rematchId && x.status !== 'done' && !x.archived);
    const wt =
      winner === 'tie'
        ? 'It’s a tie!'
        : !pw
          ? 'Game over'
          : !practice && winner === me
            ? 'You won!'
            : nameHtml(winner) + ' won!';
    const rb = r
      ? r.by === me || seenGet().ids[r.id]
        ? `<button class="btn ghost rb" data-act="open" data-id="${r.id}">Open next game</button>`
        : `<button class="btn rb rejoin" data-act="open" data-id="${r.id}">Join next game</button>`
      : `<button class="btn rb" data-act="rematch" data-id="${game.id}">Play again</button>`;
    const item = window.Wallet && !practice && PlayerStats.gameEv(game.id),
      paid = item && Wallet.forEv(item);
    return `<div class="rcard${isFresh(game) ? ' fresh' : ''}"><button class="rmain" data-act="open" data-id="${game.id}">${ICON[game.type] || ''}<span class="tx"><span class="tt">${titleOf(game.type)}${newB(game)}</span><span class="won w-${pw ? winner : 'tie'}">${pw ? `<i class="chwon">${CH.mini(winner, CH.get(winner).win || 'cheer')}</i>` : ''}${wt}${paid ? `<small class="rpaid">${Wallet.COINSVG}+${paid.n}</small>` : ''}</span></span></button>${rb}</div>`;
  };
  const favorites = homeChoices(),
    ed = !!ui.homeEdit,
    vis = k => ed || !favorites.hide.includes(k),
    rec = k => {
      const r = headToHead(k);
      return r.p1 + r.p2 ? `<small class="tile-rec"><i class="p1">${r.p1}</i>–<i class="p2">${r.p2}</i></small>` : '';
    };
  const search = (ui.q || '').trim().toLowerCase(),
    hl = t => {
      if (!search) return t;
      const i = t.toLowerCase().indexOf(search);
      return i < 0
        ? t
        : t.slice(0, i) + '<mark>' + t.slice(i, i + search.length) + '</mark>' + t.slice(i + search.length);
    };
  const tile = k =>
    ed
      ? `<div class="t3 edit${favorites.hide.includes(k) ? ' hid' : ''}">${ICON[k] || ''}<b>${titleOf(k)}</b><span class="tile-ed"><button data-act="fav" data-k="${k}" class="${favorites.fav.includes(k) ? 'on' : ''}" aria-label="${favorites.fav.includes(k) ? 'Unpin' : 'Pin to favorites'}">★</button><button data-act="hide" data-k="${k}" class="${favorites.hide.includes(k) ? 'on' : ''}" aria-label="${favorites.hide.includes(k) ? 'Show' : 'Hide'}">${favorites.hide.includes(k) ? 'Show' : 'Hide'}</button></span></div>`
      : `<button class="t3" data-act="new" data-k="${k}">${ICON[k] || ''}<b>${hl(titleOf(k))}</b>${rec(k)}${tvTag(k)}</button>`;
  let h = '';
  const tab = homeTab;
  if (tab === 'play' && !ui.tstOn) {
    let top = '';
    const ev = multi() && !ui.roomF && peopleStore.rooms.length > 1,
      xm = [],
      xw = [],
      xh = [];
    if (ev)
      for (const room of peopleStore.rooms) {
        if (room.k === window.FAMILY_ROOM || (peopleStore.off || {})[room.k]) continue;
        const state = peopleStore.sum[room.k];
        if (!state || !state.seat) continue;
        withRoom(room.k, () => {
          for (const game of state.games) {
            if (!G[game.type] || game.archived || game.status === 'done') continue;
            if (isOlderGameHidden(game)) {
              xh.push({ g: game, k: room.k, t: game.updatedAt || 0 });
              continue;
            }
            const my = isMyMove(game) || isLiveGame(game),
              it = { g: game, k: room.k, t: game.updatedAt || 0, old: isOlderGame(game) };
            (my ? xm : xw).push(it);
          }
        });
      }
    if (me && hereNow()) {
      const game = HERE.opp.gid && games.find(game => game.id === HERE.opp.gid);
      top += `<div class="herebar"><i></i><b>On now</b>${game && G[game.type] ? `<button class="link" data-act="open" data-id="${game.id}">in ${titleOf(game.type)} · join</button>` : ''}</div>`;
    }
    if (practice && Saved.get('gn-vb-auto') !== '1')
      top += `<div class="prac on"><div><b>Practice mode</b><span>You play both sides and the phone hands you each turn. These games stay on this phone.</span></div><button class="btn ghost" data-act="practice-off">Done practicing</button></div>`;
    const everyMyTurn = [
        ...mine.map(game => ({ g: game, k: null, t: game.updatedAt || 0, old: isOlderGame(game) })),
        ...xm,
      ].sort((a, b) => a.t - b.t),
      allMine = everyMyTurn.filter(x => !x.old);
    const everyWaiting = [
      ...wait.map(game => ({ g: game, k: null, t: game.updatedAt || 0, old: isOlderGame(game) })),
      ...xw,
    ].sort((a, b) => b.t - a.t);
    {
      const sentGames = newSentGames(allMine);
      if (sentGames.length) {
        const rest = allMine.filter(x => !sentGames.includes(x));
        allMine.length = 0;
        allMine.push(...sentGames.reverse(), ...rest);
      }
    }
    try {
      window.newlySentGames = newSentGames(allMine).map(newSentGame => newSentGame.g.id);
    } catch (_) {
      window.newlySentGames = [];
    }
    h += drawConsoleHome({
      top,
      mine: allMine,
      wait: everyWaiting.filter(x => !x.old),
      old: [...everyMyTurn, ...everyWaiting].filter(x => x.old).sort((a, b) => b.t - a.t),
      hid: [
        ...known
          .filter(game => game.status !== 'done' && !game.archived && isOlderGameHidden(game))
          .map(game => ({ g: game, k: null, t: game.updatedAt || 0 })),
        ...xh,
      ],
      results: res.filter(isNewResult),
    });
  } else if (tab === 'new') {
    const ALL = allGroupGames();
    h += `<div class="srow menu-sr"><label class="sfield"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></svg><input id="hsearch" type="search" placeholder="Search ${ALL.length} games" value="${esc(ui.q || '')}" autocomplete="off" enterkeyhint="search"></label><button class="surp" data-act="surprise">${HOME_ICONS.dice}Surprise me</button></div>`;
    const sel = selectGroup(),
      lbl = (GAME_GROUPS.find(x => x[0] === sel) || [])[1];
    if (search) {
      const exact = ALL.filter(
        k =>
          vis(k) &&
          (titleOf(k).toLowerCase().includes(search) ||
            (GAME_SEARCH_WORDS[k] || '').includes(search) ||
            gameCountOf(k)[0].toLowerCase() === search ||
            String((GAME_GROUPS.find(x => x[0] === groupOf(k)) || [])[1])
              .toLowerCase()
              .includes(search)),
      );
      const hit =
        exact.length || !window.LaviFind
          ? exact
          : LaviFind(
              search,
              ALL.filter(vis).map(k => [k, titleOf(k) + ' ' + (GAME_SEARCH_WORDS[k] || '')]),
            );
      /* Lavi Island is a place, not one of the listed games, but people look for it here too */
      const island = !ed && window.IslandGame && search.length > 2 && 'lavi island town'.includes(search),
        count = exact.length + (island ? 1 : 0);
      if (island && !exact.length) hit.length = 0;
      h +=
        (hit.length || island
          ? `<h2 class="hs menu-h">${count ? count + ' match' + (count === 1 ? '' : 'es') : 'Did you mean'}</h2>`
          : '') +
        (hit.length || island
          ? homeTiles(island ? ['island', ...hit] : hit, k =>
              k === 'island'
                ? `<button class="t3" data-act="isl-open">${IslandGame.picture}<b>${hl('Lavi Island')}</b></button>`
                : tile(k),
            )
          : `<div class="menu-none"><img src="${LAVI_WAVE}" alt=""><b>No game called “${esc(ui.q)}”</b><p class="sub">Try “cards”, “dice” or “pong”.</p></div>`);
    } else if (ed) {
      h +=
        `<div class="hrow menu-h"><h2 class="hs">Your list</h2><button class="btn menu-done" data-act="home-edit">Done</button></div><p class="sub">Tap ★ to keep a game in For you, or Hide to take it off this phone.</p>` +
        homeTiles(groupKeys('all'), tile);
    } else {
      if (ui.playWith) h += `<h2 class="hs menu-h">Pick a game to play with ${esc(ui.playWith)}</h2>`;
      h += gameGroupTabs(sel);
      if (sel === 'you') {
        const favs = favorites.fav.filter(k => G[k] && !favorites.hide.includes(k)),
          rt = lastPlayedGames(8).filter(k => vis(k) && !favs.includes(k)),
          st = ['c4', 'golf', 'cup', 'mancala', 'ws', 'kart', 'memory', 'bowl', 'life', 'headsup', 'pinball', 'hoops']
            .concat(groupKeys('all'))
            .filter(k => G[k] && vis(k) && !favs.includes(k) && !rt.includes(k)),
          /* full rows, so there is never a lonely tile beside an empty space */
          row = tilesInARow(),
          least = row * (row > 4 ? 4 : 3),
          full = a => a.concat([...new Set(st)].slice(0, Math.ceil(Math.max(a.length, least) / row) * row - a.length));
        if (favs.length) h += `<h2 class="hs menu-h">Favorites</h2>` + homeTiles(favs, tile);
        h +=
          `<h2 class="hs menu-h">${rt.length ? 'Played lately and more to try' : 'Good ones to start with'}</h2>` +
          homeTiles(full(rt), tile);
      } else h += `<h2 class="hs menu-h">${lbl}</h2>` + homeTiles(groupKeys(sel).filter(vis), tile);
      h += `<button class="link more menu-ed" data-act="home-edit">Choose favorites or hide games${favorites.hide.length ? ` (${favorites.hide.length} hidden)` : ''}</button>`;
    }
  } else if (tab === 'people' || ui.tstOn) {
    h += ui.tstOn ? viewTesters() : viewPeople();
  } else {
    h += GameSearch.view();
    if (window.Wallet && !GameSearch.S.k) h += Wallet.achView();
    // recent results are from this room: hide them when another person is picked
    if (!GameSearch.S.k && (!GameSearch.S.f || GameSearch.S.f === (PlayerStats.rooms().find(room => room.act) || {}).k))
      if (res.length)
        h += `<h2 class="hs">Recent results</h2><div class="list">${res
          .slice(0, ui.resAll ? 24 : 6)
          .map(rcard)
          .join(
            '',
          )}</div>${res.length > 6 ? `<button class="link more" data-act="res-all">${ui.resAll ? 'Show fewer' : 'Show more'}</button>` : ''}`;
  }
  let nMine = mine.filter(game => !isOlderGame(game)).length;
  attempt(() => {
    if (multi()) nMine = peopleList().reduce((a, p) => a + p.turns, 0);
  });
  h += `<nav class="tabbar" aria-label="Sections">${[['play', 'Home', '<path d="M4 11.5L12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>'], ['new', 'Games', '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'], ...(multi() ? [['people', 'People', '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><circle cx="17" cy="8" r="2.6"/><path d="M15.5 13.3c2.6-.4 4.6 1.4 5 4.7"/>']] : []), ...(window.Wallet && !practice && me ? [['shop', 'Shop', '<path d="M5 8h14l-1 11.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>']] : []), ['stats', 'Stats', '<path d="M6 19V11M12 19V5M18 19v-6"/>']].map(([t, l, ic]) => `<button class="tabb${(window.M5S ? 'shop' : tab) === t ? ' on' : ''}" ${t === 'shop' ? 'data-gnshop="1"' : `data-act="tab" data-t="${t}"`} aria-current="${(window.M5S ? 'shop' : tab) === t ? 'page' : 'false'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${l}</span>${t === 'play' && tab !== 'play' && nMine + finishedCount() ? `<em>${nMine + finishedCount()}</em>` : ''}</button>`).join('')}</nav>`;
  return h;
}
function surpriseKey() {
  const favorites = homeChoices(),
    recent = [...games]
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 8)
      .map(game => game.type);
  // without the big screen nobody is surprised with a game that needs it
  const playable = CATS.flatMap(c => c[1]).filter(k => G[k] && (window.TvLink?._T?.url || !window.needsTv?.(k)));
  let pool = playable.filter(
    k => !favorites.hide.includes(k) && !recent.includes(k) && !['bb', 'pong', 'hockey'].includes(k),
  );
  if (!pool.length) pool = playable;
  return pool[Math.floor(Math.random() * pool.length)];
}
document.addEventListener('input', event => {
  if (event.target.id === 'hsearch') {
    ui.q = event.target.value;
    render();
  }
});
/* the keyboard's Search or Enter: the only game found opens, otherwise the keyboard goes away so that all games show */
document.addEventListener('keydown', event => {
  if (event.target.id !== 'hsearch' || event.key !== 'Enter' || event.isComposing) return;
  const found = ui.q.trim() ? document.querySelectorAll('#view [data-act="new"]') : [];
  event.target.blur();
  if (found.length === 1) found[0].click();
});
/* pull down on the home to refresh (no reload button when it runs from the Home Screen) */
(() => {
  let y0 = null,
    pulled = 0;
  const ind = () => {
    let element = document.getElementById('ptr');
    if (!element) {
      element = document.createElement('div');
      element.id = 'ptr';
      element.innerHTML = '<i></i>';
      document.body.appendChild(element);
    }
    return element;
  };
  addEventListener(
    'touchstart',
    event => {
      y0 =
        route.screen === 'home' && scrollY <= 0 && !ui.modal && event.touches.length === 1
          ? event.touches[0].clientY
          : null;
      pulled = 0;
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    event => {
      if (y0 == null) return;
      pulled = Math.max(0, event.touches[0].clientY - y0);
      if (pulled > 12) {
        const element = ind();
        element.style.transform = `translate(-50%,${Math.min(70, pulled * 0.5)}px) rotate(${pulled * 3}deg)`;
        element.style.opacity = Math.min(1, pulled / 90);
        element.classList.toggle('ready', pulled > 110);
      }
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    () => {
      if (y0 == null) return;
      const element = document.getElementById('ptr');
      y0 = null;
      if (pulled > 110 && element) {
        element.classList.add('spin');
        attempt(() => store.flushAll?.());
        setTimeout(() => location.reload(), 350);
      } else if (element) {
        element.style.opacity = 0;
        element.style.transform = 'translate(-50%,0)';
      }
    },
    { passive: true },
  );
})();

/* modals */
function openModal(...args) {
  return throughSteps(openModal, plainOpenModal, args);
}
function plainOpenModal(kind) {
  ui.modal = kind;
  renderModal();
}
function closeModal(...args) {
  return throughSteps(closeModal, plainCloseModal, args);
}
function plainCloseModal() {
  ui.modal = null;
  const element = $('#modal');
  element.hidden = true;
  element.innerHTML = '';
  attempt(() => window.GamePreload?.closed?.(element));
}
function renderModal(...args) {
  return throughSteps(renderModal, plainRenderModal, args);
}
function plainRenderModal() {
  const element = $('#modal');
  if (!ui.modal) {
    closeModal();
    return;
  }
  let h = '';
  if (ui.modal === 'me' && me)
    h = `<h2>This phone plays as ${nameHtml(me)}</h2><p class="mnote">Moves made here count as ${nameHtml(me)}’s.</p><div class="row"><button class="btn ghost" data-act="names">Change names</button></div><p class="phoneinfo">Screen ${innerWidth}×${innerHeight} · ${Math.round(window.visualViewport ? visualViewport.height : innerHeight)}vv · ${devicePixelRatio}x · ${(navigator.userAgent.match(/iPhone OS [0-9_]+|Android [0-9.]+|Mac OS X [0-9_]+|Windows NT [0-9.]+/) || ['?'])[0].replace(/_/g, '.')} · v15</p><button class="btn" data-act="close">Done</button>`;
  else if (ui.modal === 'who' && !me && (h = helloHtml()));
  else if (ui.modal === 'who')
    h = `<h2>Who’s playing on this phone?</h2><div class="who"><button class="p1" data-act="who" data-p="p1">${nameHtml('p1')}</button><button class="p2" data-act="who" data-p="p2">${nameHtml('p2')}</button></div><button class="link" data-act="names" style="align-self:flex-start">Change names</button>`;
  else if (ui.modal === 'names' && me && !practice)
    h = `<h2>Your name</h2><label class="f"><span>Everyone you play sees this name</span><input type="text" id="nme" value="${esc(nameHtml(me))}" maxlength="16" autocomplete="off"></label><div class="row"><button class="btn" data-act="myname-save">Save</button><button class="btn ghost" data-act="close">Cancel</button></div>`;
  else if (ui.modal === 'names')
    h = `<h2>Player names</h2><label class="f"><span>Player 1 (${colorNameOf('p1')})</span><input type="text" id="n1" value="${nameHtml('p1')}" maxlength="16"></label><label class="f"><span>Player 2 (${colorNameOf('p2')})</span><input type="text" id="n2" value="${nameHtml('p2')}" maxlength="16"></label><div class="row"><button class="btn" data-act="names-save">Save</button><button class="btn ghost" data-act="${me ? 'close' : 'back-who'}">Cancel</button></div>`;
  else if (ui.modal === 'invite') h = inviteHtml();
  else if (ui.modal === 'same') h = sameHtml();
  else if (ui.modal.startsWith('person-')) h = personHtml(ui.modal.slice(7));
  else if (ui.modal === 'with')
    h = `<h2>Play ${titleOf(ui.pendingNew || '')} with?</h2><div class="withl">${peopleList()
      .map(
        human =>
          `<button class="prow wp" data-act="with-pick" data-k="${human.k}"><span class="pc">${withRoom(human.act ? null : human.k, () => ava(human.o))}</span><div class="ptx"><b>${esc(human.name)}</b></div><i>›</i></button>`,
      )
      .join('')}</div><button class="link" data-act="close">Cancel</button>`;
  else if (ui.modal.startsWith('new-') && G[ui.modal.slice(4)]) h = G[ui.modal.slice(4)].modal();
  else if (ui.modal.startsWith('rules-')) h = rulesHtml(ui.modal.slice(6));
  const focused = document.activeElement,
    fid = focused && element.contains(focused) ? focused.id : null;
  {
    const HH = `<div class="sheet${ui.modal === 'who' && !me && window.welcomeShowing ? ' shhello' : ''}${ui.modal.startsWith('rules-') ? ' shrules' : ui.modal.startsWith('new-') ? ' shnew' : ''}" role="dialog" aria-modal="true">${h}</div>`;
    if (!(window.GamePreload && GamePreload.show && GamePreload.show(element, HH))) element.innerHTML = HH;
  }
  element.hidden = false;
  if (fid) {
    const el = document.getElementById(fid);
    if (el) el.focus();
  }
}

/* render */
const UNDO_GAMES = new Set([]); // no undo, moves send right away
function undoBar() {
  let element = document.getElementById('undobar');
  const ids = Object.keys(store.pend);
  if (!ids.length) {
    if (element) element.remove();
    clearInterval(undoBar.iv);
    undoBar.iv = null;
    return;
  }
  if (!element) {
    element = document.createElement('div');
    element.id = 'undobar';
    element.innerHTML = '<span></span><button type="button">Undo</button>';
    document.body.appendChild(element);
    element.querySelector('button').addEventListener('click', () => {
      const key = Object.keys(store.pend).pop();
      if (key) store.undo(key);
    });
  }
  const tick = () => {
    const ids = Object.keys(store.pend);
    if (!ids.length) return undoBar();
    const left = Math.max(0, Math.ceil((store.pend[ids[ids.length - 1]].until - Date.now()) / 1000));
    element.querySelector('span').textContent = `Sending your move in ${left}…`;
  };
  tick();
  if (!undoBar.iv) undoBar.iv = setInterval(tick, 250);
}
addEventListener('pagehide', () => {
  store.flushAll();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    store.flushAll();
  }
});
