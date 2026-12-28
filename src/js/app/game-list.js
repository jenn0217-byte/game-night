/* the same groups on the phone and the TV */
const M5G = [
  ['you', 'For you'],
  ['xmas', 'Christmas'],
  ['board', 'Board & cards'],
  ['sports', 'Sports'],
  ['arcade', 'Arcade'],
  ['party', 'Party'],
  ['words', 'Words & trivia'],
  ['all', 'A to Z'],
];
const M5K = {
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
const m5Xmas = () => {
  const d = new Date(),
    m = d.getMonth(),
    a = d.getDate();
  return (m === 10 && a >= 15) || m === 11 || (m === 0 && a <= 1);
};
let m5Map = null;
function m5Of(k) {
  if (!m5Map) {
    m5Map = {};
    const put = (g, a) =>
      a.forEach(x => {
        if (G[x]) m5Map[x] = g;
      });
    put('party', ORDER);
    CAT2.slice(1).forEach(([c]) =>
      put(
        { board: 'board', cards: 'board', quick: 'board', arcade: 'arcade', sports: 'sports', words: 'words' }[c] ||
          'party',
        cat2Keys(c),
      ),
    );
    for (const g in M5K) if (g !== 'xmas') put(g, M5K[g]);
    put('xmas', M5K.xmas);
  }
  return m5Map[k] || 'party';
}
function m5All() {
  m5Of('ttt');
  return Object.keys(m5Map);
}
function m5Keys(g) {
  const all = m5All();
  if (g === 'all') return all.slice().sort((a, b) => String(G[a].title).localeCompare(String(G[b].title)));
  const pre = (M5K[g] || []).filter(k => G[k]);
  return g === 'xmas' ? pre : pre.concat(all.filter(k => m5Of(k) === g && !pre.includes(k)));
}
function m5Groups() {
  return M5G.filter(([g]) => g !== 'xmas' || m5Xmas());
}
const M5PIC = { xmas: 'snowman', board: 'race', sports: 'hoops', arcade: 'pinball', party: 'headsup', words: 'ws' };
function m5Tabs(sel) {
  return `<div class="menu-g" role="group" aria-label="Kinds of games">${m5Groups()
    .map(
      ([g, l]) =>
        `<button class="menu-t${sel === g ? ' on' : ''}" data-act="menu-cat" data-g="${g}" aria-pressed="${sel === g}"><span class="menu-p">${g === 'you' ? '<svg class="menu-s" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6l5.4 11.4 12.4 1.7-9.1 8.6 2.3 12.4L24 34l-11 6.1 2.3-12.4-9.1-8.6 12.4-1.7z" fill="#FFC94A" stroke="#E8A317" stroke-width="2.5" stroke-linejoin="round"/></svg>' : g === 'all' ? '<i class="menu-az">A-Z</i>' : ICON[M5PIC[g]] || ''}</span><b>${l}</b></button>`,
    )
    .join('')}</div>`;
}
function m5Lately(n) {
  const r = [];
  [...games]
    .filter(g => G[g.type])
    .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
    .forEach(g => {
      if (!r.includes(g.type)) r.push(g.type);
    });
  return r.slice(0, n);
}
function m5Sel() {
  let g = ui.m5 || null;
  if (!g) {
    g = Saved.get('gn-m5');
  }
  return m5Groups().some(x => x[0] === g) ? g : 'you';
}
function m5Set(g) {
  ui.m5 = g;
  Saved.set('gn-m5', g);
}
function viewHome() {
  {
    const w = gnNeedWelcome();
    gnWelStyle(w);
    if (w) {
      homeTab = 'play';
      return gnWelcome();
    }
  }
  const known = games.filter(g => G[g.type]);

  const byT = (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0);
  const act = known.filter(g => g.status !== 'done' && !g.archived && !oldgIsHid(g));
  const mine = act.filter(g => mmv(g) || livev(g)).sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0)),
    wait = act.filter(g => !mmv(g) && !livev(g)).sort(byT);
  const done = known.filter(g => g.status === 'done');
  const wins = { p1: 0, p2: 0 };
  done.forEach(g => {
    if (wins[g.winner] != null) wins[g.winner]++;
  });
  const res = done.filter(g => !g.archived).sort((a, b) => isFresh(b) - isFresh(a) || byT(a, b));
  const newB = g => (isFresh(g) ? '<i class="nb">New</i>' : '');
  const rcard = g => {
    const w = g.winner,
      pw = w === 'p1' || w === 'p2',
      r = g.rematchId && games.find(x => x.id === g.rematchId && x.status !== 'done' && !x.archived);
    const wt = w === 'tie' ? 'Tie game' : !pw ? 'Game over' : !practice && w === me ? 'You won!' : nm(w) + ' won';
    const rb = r
      ? r.by === me || seenGet().ids[r.id]
        ? `<button class="btn ghost rb" data-act="open" data-id="${r.id}">Open next game</button>`
        : `<button class="btn rb rejoin" data-act="open" data-id="${r.id}">Join next game</button>`
      : `<button class="btn rb" data-act="rematch" data-id="${g.id}">Play again</button>`;
    return `<div class="rcard${isFresh(g) ? ' fresh' : ''}"><button class="rmain" data-act="open" data-id="${g.id}">${ICON[g.type] || ''}<span class="tx"><span class="tt">${titleOf(g.type)}${newB(g)}</span><span class="won w-${pw ? w : 'tie'}">${pw ? `<i class="chwon">${CH.mini(w, CH.get(w).win || 'cheer')}</i>` : ''}${wt}</span></span></button>${rb}</div>`;
  };
  const FV = homePrefs(),
    ed = !!ui.homeEdit,
    vis = k => ed || !FV.hide.includes(k),
    rec = k => {
      const r = h2h(k);
      return r.p1 + r.p2 ? `<small class="tile-rec"><i class="p1">${r.p1}</i>–<i class="p2">${r.p2}</i></small>` : '';
    };
  const q = (ui.q || '').trim().toLowerCase(),
    hl = t => {
      if (!q) return t;
      const i = t.toLowerCase().indexOf(q);
      return i < 0 ? t : t.slice(0, i) + '<mark>' + t.slice(i, i + q.length) + '</mark>' + t.slice(i + q.length);
    };
  const tile = k =>
    ed
      ? `<div class="t3 edit${FV.hide.includes(k) ? ' hid' : ''}">${ICON[k] || ''}<b>${titleOf(k)}</b><span class="tile-ed"><button data-act="fav" data-k="${k}" class="${FV.fav.includes(k) ? 'on' : ''}" aria-label="${FV.fav.includes(k) ? 'Unpin' : 'Pin to favorites'}">★</button><button data-act="hide" data-k="${k}" class="${FV.hide.includes(k) ? 'on' : ''}" aria-label="${FV.hide.includes(k) ? 'Show' : 'Hide'}">${FV.hide.includes(k) ? 'Show' : 'Hide'}</button></span></div>`
      : `<button class="t3" data-act="new" data-k="${k}">${ICON[k] || ''}<b>${hl(titleOf(k))}</b><em class="tile-m">${gMeta(k)[1]} min</em>${rec(k)}</button>`;
  let h = '';
  const tab = homeTab;
  if (tab === 'play' && !ui.tstOn) {
    h += gnHi();
    try {
      if (window.TvLink && !practice) h += TvLink.card();
    } catch (e) {
      report(e);
    }
    try {
      if (window.Wallet && !practice && me) h += gnShopCard();
    } catch (e) {
      report(e);
    }
    try {
      if (window.IslandGame && !practice) h += IslandGame.card();
    } catch (e) {
      report(e);
    }
    const ev = multi() && !ui.roomF && PPL.rooms.length > 1,
      xm = [],
      xw = [],
      xh = [];
    if (ev)
      for (const r of PPL.rooms) {
        if (r.k === window.GN_ROOM) continue;
        const S = PPL.sum[r.k];
        if (!S || !S.seat) continue;
        withRoom(r.k, () => {
          for (const g of S.games) {
            if (!G[g.type] || g.archived || g.status === 'done') continue;
            if (oldgIsHid(g)) {
              xh.push({ g, k: r.k, t: g.updatedAt || 0 });
              continue;
            }
            const my = mmv(g) || livev(g),
              it = { g, k: r.k, t: g.updatedAt || 0, old: oldgOld(g) };
            (my ? xm : xw).push(it);
          }
        });
      }
    if (me && hereNow()) {
      const og = HERE.opp.gid && games.find(x => x.id === HERE.opp.gid);
      h += `<div class="herebar"><i></i><b>On now</b>${og && G[og.type] ? `<button class="link" data-act="open" data-id="${og.id}">in ${titleOf(og.type)} · join</button>` : ''}</div>`;
    }
    if (practice && Saved.get('gn-vb-auto') !== '1')
      h += `<div class="prac on"><div><b>Practice mode</b><span>You play both sides and the phone hands you each turn. These games stay on this phone.</span></div><button class="btn ghost" data-act="practice-off">Done practicing</button></div>`;
    const lv = isLiveNow();
    if (lv && false)
      h += `<div class="away live"><span class="awi" aria-hidden="true">🏁</span><span><b>Just now:</b> ${lv}</span><button class="awx" data-act="live-x" aria-label="Dismiss">×</button></div>`;
    const aw = awayEvents();
    if (aw && false)
      h += `<div class="away"><span class="awi" aria-hidden="true">☾</span><span><b>While you were away:</b> ${aw}</span><button class="awx" data-act="away-x" aria-label="Dismiss">×</button></div>`;

    const allMine0 = [...mine.map(g => ({ g, k: null, t: g.updatedAt || 0, old: oldgOld(g) })), ...xm].sort(
        (a, b) => a.t - b.t,
      ),
      allMine = allMine0.filter(x => !x.old);
    const allWait0 = [...wait.map(g => ({ g, k: null, t: g.updatedAt || 0, old: oldgOld(g) })), ...xw].sort(
        (a, b) => b.t - a.t,
      ),
      freshN = allMine.length + allWait0.filter(x => !x.old).length;
    {
      const nw = gnSentNew(allMine);
      if (nw.length) {
        const rest = allMine.filter(x => !nw.includes(x));
        allMine.length = 0;
        allMine.push(...nw.reverse(), ...rest);
      }
    }
    try {
      window.newlySentGames = gnSentNew(allMine).map(x => x.g.id);
    } catch (_) {
      window.newlySentGames = [];
    }
    if (allMine.length) h += gnTurns(allMine);
    else if (freshN)
      h += `<div class="caught"><b>You're all caught up</b><span>Waiting on their move. Start something new while you wait?</span><div class="cbtn"><button class="btn" data-act="tab" data-t="new">New game</button><button class="btn ghost" data-act="surprise">${GNI.dice} Surprise me</button></div></div>`;
    const allWait = allWait0.filter(x => !x.old);
    if (allWait.length)
      h += `<h2 class="hs">Their turn <span class="ct">${allWait.length}</span></h2><div class="gnlist">${allWait.map(x => withRoom(x.k, () => gnRow(x.g, x.k, false))).join('')}</div>`;
    h += oldgFold(
      [...allMine0, ...allWait0].filter(x => x.old).sort((a, b) => b.t - a.t),
      [
        ...known
          .filter(g => g.status !== 'done' && !g.archived && oldgIsHid(g))
          .map(g => ({ g, k: null, t: g.updatedAt || 0 })),
        ...xh,
      ],
    );
    h += gnAlertCard();
    h += gnRace();
    if (me && !(window.chars && window.chars[me]))
      h += `<button class="chprompt" data-act="chars"><span class="chpf">${CH.full(me, 'happy')}</span><span><b>Make your character</b><small>Pick your color and look. It plays in every game.</small></span><i>›</i></button>`;
    {
      const L = m5Lately(8).filter(k => !FV.hide.includes(k)),
        F = FV.fav.filter(k => G[k] && !FV.hide.includes(k)),
        P = [...new Set([...L, ...F])].slice(0, 4);
      const Q = P.length ? P : ['c4', 'golf', 'cup', 'mancala'].filter(k => G[k]);
      h += `<section class="menu-home"><h2 class="hs">Pick a game</h2>${m5Tabs('')}<div class="qph"><h2 class="hs">${P.length ? 'Play again' : 'Good ones to start with'}</h2></div><div class="tiles3 qp menu-again">${Q.map(tile).join('')}</div></section>`;
    }
    const resNew = res.filter(oldgResNew);
    if (resNew.length)
      h += `<div class="hrow"><h2 class="hs">Results</h2><button class="link" data-act="tab" data-t="stats">All stats ›</button></div><div class="gnlist">${resNew.slice(0, 3).map(gnResRow).join('')}</div>`;
    if (!practice && !act.length && !res.length) h += '';
  } else if (tab === 'new') {
    const ALL = m5All();
    h += `<div class="srow menu-sr"><label class="sfield"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></svg><input id="hsearch" type="search" placeholder="Search ${ALL.length} games" value="${esc(ui.q || '')}" autocomplete="off" enterkeyhint="search"></label><button class="surp" data-act="surprise">${GNI.dice}Surprise me</button></div>`;
    const sel = m5Sel(),
      lbl = (M5G.find(x => x[0] === sel) || [])[1];
    if (q) {
      const exact = ALL.filter(
        k =>
          vis(k) &&
          (titleOf(k).toLowerCase().includes(q) ||
            (GALIAS[k] || '').includes(q) ||
            gMeta(k)[0].toLowerCase() === q ||
            String((M5G.find(x => x[0] === m5Of(k)) || [])[1])
              .toLowerCase()
              .includes(q)),
      );
      const hit =
        exact.length || !window.LaviFind
          ? exact
          : LaviFind(
              q,
              ALL.filter(vis).map(k => [k, titleOf(k) + ' ' + (GALIAS[k] || '')]),
            );
      h +=
        (hit.length
          ? `<h2 class="hs menu-h">${exact.length ? hit.length + ' match' + (hit.length === 1 ? '' : 'es') : 'Did you mean'}</h2>`
          : '') +
        (hit.length
          ? homeTiles(hit, tile)
          : `<div class="menu-none"><img src="${GN_LAVI_WAVE}" alt=""><b>No game called “${esc(ui.q)}”</b><p class="sub">Try “cards”, “dice” or “pong”.</p></div>`);
    } else if (ed) {
      h +=
        `<div class="hrow menu-h"><h2 class="hs">Your list</h2><button class="btn menu-done" data-act="home-edit">Done</button></div><p class="sub">Tap ★ to keep a game in For you, or Hide to take it off this phone.</p>` +
        homeTiles(m5Keys('all'), tile);
    } else {
      h += m5Tabs(sel);
      if (sel === 'you') {
        const favs = FV.fav.filter(k => G[k] && !FV.hide.includes(k)),
          rt = m5Lately(8).filter(k => vis(k) && !favs.includes(k)),
          st = ['c4', 'golf', 'cup', 'mancala', 'ws', 'kart', 'memory', 'bowl']
            .filter(k => G[k] && vis(k) && !favs.includes(k) && !rt.includes(k))
            .slice(0, rt.length + favs.length > 4 ? 4 : 8);
        if (favs.length) h += `<h2 class="hs menu-h">Favorites</h2>` + homeTiles(favs, tile);
        if (rt.length) h += `<h2 class="hs menu-h">Played lately</h2>` + homeTiles(rt, tile);
        if (st.length) h += `<h2 class="hs menu-h">Try one of these</h2>` + homeTiles(st, tile);
      } else h += `<h2 class="hs menu-h">${lbl}</h2>` + homeTiles(m5Keys(sel).filter(vis), tile);
      h += `<button class="link more menu-ed" data-act="home-edit">Choose favorites or hide games${FV.hide.length ? ` (${FV.hide.length} hidden)` : ''}</button>`;
    }
  } else if (tab === 'people' || ui.tstOn) {
    h += ui.tstOn ? viewTesters() : viewPeople();
  } else {
    h += GNS.view();
    if (window.Wallet && !GNS.S.k) h += Wallet.achView();
    /* recent results are from this room: hide them when another person is picked */ if (
      !GNS.S.k &&
      (!GNS.S.f || GNS.S.f === (PlayerStats.rooms().find(r => r.act) || {}).k)
    )
      if (res.length)
        h += `<h2 class="hs">Recent results</h2><div class="list">${res
          .slice(0, ui.resAll ? 24 : 6)
          .map(rcard)
          .join(
            '',
          )}</div>${res.length > 6 ? `<button class="link more" data-act="res-all">${ui.resAll ? 'Show fewer' : 'Show more'}</button>` : ''}`;
  }
  let nMine = mine.filter(g => !oldgOld(g)).length;
  try {
    if (multi()) nMine = pplPeople().reduce((a, p) => a + p.turns, 0);
  } catch (e) {
    report(e);
  }
  h += `<nav class="tabbar" aria-label="Sections">${[['play', 'Home', '<path d="M4 11.5L12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>'], ['new', 'Games', '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'], ...(multi() ? [['people', 'People', '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><circle cx="17" cy="8" r="2.6"/><path d="M15.5 13.3c2.6-.4 4.6 1.4 5 4.7"/>']] : []), ...(window.Wallet && !practice && me ? [['shop', 'Shop', '<path d="M5 8h14l-1 11.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>']] : []), ['stats', 'Stats', '<path d="M6 19V11M12 19V5M18 19v-6"/>']].map(([t, l, ic]) => `<button class="tabb${(window.M5S ? 'shop' : tab) === t ? ' on' : ''}" ${t === 'shop' ? 'data-gnshop="1"' : `data-act="tab" data-t="${t}"`} aria-current="${(window.M5S ? 'shop' : tab) === t ? 'page' : 'false'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${l}</span>${t === 'play' && tab !== 'play' && nMine + finishedCount() ? `<em>${nMine + finishedCount()}</em>` : ''}</button>`).join('')}</nav>`;
  return h;
}
function surpriseKey() {
  const FV = homePrefs(),
    recent = [...games]
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 8)
      .map(g => g.type);
  let pool = CATS.flatMap(c => c[1]).filter(
    k => G[k] && !FV.hide.includes(k) && !recent.includes(k) && !['bb', 'pong', 'hockey'].includes(k),
  );
  if (!pool.length) pool = CATS.flatMap(c => c[1]).filter(k => G[k]);
  return pool[Math.floor(Math.random() * pool.length)];
}
document.addEventListener('input', e => {
  if (e.target.id === 'hsearch') {
    ui.q = e.target.value;
    render();
  }
});
/* pull down on the home to refresh (no reload button when it runs from the Home Screen) */
(() => {
  let y0 = null,
    pulled = 0;
  const ind = () => {
    let el = document.getElementById('ptr');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ptr';
      el.innerHTML = '<i></i>';
      document.body.appendChild(el);
    }
    return el;
  };
  addEventListener(
    'touchstart',
    e => {
      y0 = route.screen === 'home' && scrollY <= 0 && !ui.modal && e.touches.length === 1 ? e.touches[0].clientY : null;
      pulled = 0;
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    e => {
      if (y0 == null) return;
      pulled = Math.max(0, e.touches[0].clientY - y0);
      if (pulled > 12) {
        const el = ind();
        el.style.transform = `translate(-50%,${Math.min(70, pulled * 0.5)}px) rotate(${pulled * 3}deg)`;
        el.style.opacity = Math.min(1, pulled / 90);
        el.classList.toggle('ready', pulled > 110);
      }
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    () => {
      if (y0 == null) return;
      const el = document.getElementById('ptr');
      y0 = null;
      if (pulled > 110 && el) {
        el.classList.add('spin');
        try {
          store.flushAll && store.flushAll();
        } catch (e) {
          report(e);
        }
        setTimeout(() => location.reload(), 350);
      } else if (el) {
        el.style.opacity = 0;
        el.style.transform = 'translate(-50%,0)';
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
  const m = $('#modal');
  m.hidden = true;
  m.innerHTML = '';
  try {
    window.GamePreload && GamePreload.closed && GamePreload.closed(m);
  } catch (e) {
    report(e);
  }
}
function renderModal(...args) {
  return throughSteps(renderModal, plainRenderModal, args);
}
function plainRenderModal() {
  const m = $('#modal');
  if (!ui.modal) {
    closeModal();
    return;
  }
  let h = '';
  if (ui.modal === 'me' && me)
    h = `<h2>This phone plays as ${nm(me)}</h2><p class="mnote">Moves made here count as ${nm(me)}’s.</p><div class="row"><button class="btn ghost" data-act="names">Change names</button></div><p class="phoneinfo">Screen ${innerWidth}×${innerHeight} · ${Math.round(window.visualViewport ? visualViewport.height : innerHeight)}vv · ${devicePixelRatio}x · ${(navigator.userAgent.match(/iPhone OS [0-9_]+|Android [0-9.]+|Mac OS X [0-9_]+|Windows NT [0-9.]+/) || ['?'])[0].replace(/_/g, '.')} · v15</p><button class="btn" data-act="close">Done</button>`;
  else if (ui.modal === 'who' && !me && (h = gnHelloHtml()));
  else if (ui.modal === 'who')
    h = `<h2>Who’s playing on this phone?</h2><div class="who"><button class="p1" data-act="who" data-p="p1">${nm('p1')}</button><button class="p2" data-act="who" data-p="p2">${nm('p2')}</button></div><button class="link" data-act="names" style="align-self:flex-start">Change names</button>`;
  else if (ui.modal === 'names' && me && !practice)
    h = `<h2>Your name</h2><label class="f"><span>Everyone you play sees this name</span><input type="text" id="nme" value="${esc(nm(me))}" maxlength="16" autocomplete="off"></label><div class="row"><button class="btn" data-act="myname-save">Save</button><button class="btn ghost" data-act="close">Cancel</button></div>`;
  else if (ui.modal === 'names')
    h = `<h2>Player names</h2><label class="f"><span>Player 1 (${colorNameOf('p1')})</span><input type="text" id="n1" value="${nm('p1')}" maxlength="16"></label><label class="f"><span>Player 2 (${colorNameOf('p2')})</span><input type="text" id="n2" value="${nm('p2')}" maxlength="16"></label><div class="row"><button class="btn" data-act="names-save">Save</button><button class="btn ghost" data-act="${me ? 'close' : 'back-who'}">Cancel</button></div>`;
  else if (ui.modal === 'invite')
    h =
      invHtml() ||
      (ui.invRes
        ? `<h2>Send ${esc(ui.invRes.name)} the link</h2><div class="invcard"><span class="biglogo sm"><i></i><i></i><i></i><i></i></span><div><b>${nm(me)} invited you to Lavi Games</b><small>Tap to play. No sign-up.</small></div></div><p class="mnote">The link is only for ${esc(ui.invRes.name)}. It opens straight in as them, and they can add it to their Home Screen.</p><div class="row"><button class="btn" data-act="inv-share">Send the link</button><button class="btn ghost" data-act="close">Later</button></div>`
        : `<h2>Invite someone</h2><p class="mnote">You get your own games with them. Your games with ${multi() && PPL.rooms[0] ? esc(withRoom(PPL.rooms[0].k === window.GN_ROOM ? null : PPL.rooms[0].k, () => nameOf(other(me)))) : 'others'} stay private.</p><label class="f"><span>Their name</span><input type="text" id="inv-name" maxlength="16" placeholder="Mom" autocomplete="off"></label><div class="row"><button class="btn" data-act="inv-go">Make their link</button><button class="btn ghost" data-act="close">Cancel</button></div>`);
  else if (ui.modal === 'with')
    h = `<h2>Play ${titleOf(ui.pendingNew || '')} with?</h2><div class="withl">${pplPeople()
      .map(
        p =>
          `<button class="prow wp" data-act="with-pick" data-k="${p.k}"><span class="pc">${withRoom(p.act ? null : p.k, () => ava(p.o))}</span><div class="ptx"><b>${esc(p.name)}</b></div><i>›</i></button>`,
      )
      .join('')}</div><button class="link" data-act="close">Cancel</button>`;
  else if (ui.modal.startsWith('new-') && G[ui.modal.slice(4)]) h = G[ui.modal.slice(4)].modal();
  else if (ui.modal.startsWith('rules-')) h = rulesHtml(ui.modal.slice(6));
  const ae = document.activeElement,
    fid = ae && m.contains(ae) ? ae.id : null;
  {
    const HH = `<div class="sheet${ui.modal === 'who' && !me && window.welcomeShowing ? ' shhello' : ''}${ui.modal.startsWith('rules-') ? ' shrules' : ui.modal.startsWith('new-') ? ' shnew' : ''}" role="dialog" aria-modal="true">${h}</div>`;
    if (!(window.GamePreload && GamePreload.show && GamePreload.show(m, HH))) m.innerHTML = HH;
  }
  m.hidden = false;
  if (fid) {
    const el = document.getElementById(fid);
    if (el) el.focus();
  }
}

/* render */
const UNDO_T = new Set([]); /* no undo, moves send right away */
function undoBar() {
  let b = document.getElementById('undobar');
  const ids = Object.keys(store.pend);
  if (!ids.length) {
    if (b) b.remove();
    clearInterval(undoBar.iv);
    undoBar.iv = null;
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'undobar';
    b.innerHTML = '<span></span><button type="button">Undo</button>';
    document.body.appendChild(b);
    b.querySelector('button').addEventListener('click', () => {
      const id = Object.keys(store.pend).pop();
      if (id) store.undo(id);
    });
  }
  const tick = () => {
    const ids = Object.keys(store.pend);
    if (!ids.length) return undoBar();
    const left = Math.max(0, Math.ceil((store.pend[ids[ids.length - 1]].until - Date.now()) / 1000));
    b.querySelector('span').textContent = `Sending your move in ${left}…`;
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
