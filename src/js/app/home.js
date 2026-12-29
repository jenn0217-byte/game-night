/* app shell (tabs) + new home */
const GMETA = {
  clue: ['Turns', 30],
  race: ['Turns', 20],
  life: ['Turns', 25],
  trail: ['Turns', 10],
  slides: ['Turns', 10],
  battle: ['Turns', 15],
  who: ['Turns', 10],
  mtrain: ['Turns', 25],
  tanks: ['Turns', 10],
  knock: ['Turns', 5],
  paint: ['Turns', 10],
  simon: ['Turns', 5],
  dg: ['Turns', 10],
  bb: ['Live', 3],
  pong: ['Live', 3],
  hockey: ['Live', 3],
  rps: ['Turns', 2],
  bubble: ['Score', 2],
  tower: ['Turns', 10],
  ice: ['Turns', 5],
  surgeon: ['Turns', 5],
  bingo: ['Turns', 10],
  gin: ['Turns', 15],
  memory: ['Turns', 5],
  fish: ['Turns', 10],
  cornhole: ['Turns', 10],
  pool: ['Turns', 15],
  golf: ['Turns', 10],
  bowl: ['Turns', 10],
  hoops: ['Turns', 5],
  cup: ['Turns', 10],
  archery: ['Turns', 5],
  ws: ['Score', 3],
  xword: ['Together', 10],
  hang: ['Turns', 5],
  wordle: ['Turns', 5],
  mancala: ['Turns', 10],
  ttt: ['Turns', 3],
  uttt: ['Turns', 10],
  dots: ['Turns', 10],
  c4: ['Turns', 5],
};
const GALIAS = {
  pong: 'ping pong table tennis',
  hockey: 'air hockey',
  bb: 'snowball',
  tower: 'jenga blocks',
  ice: 'penguin ice',
  surgeon: 'operation doctor',
  race: 'sorry',
  trail: 'candy land',
  slides: 'chutes ladders snakes',
  mtrain: 'dominos dominoes train',
  who: 'guess who',
  battle: 'battleship sea ships',
  cup: 'beer pong cups',
  pool: '8 ball billiards pool',
  ws: 'word search',
  xword: 'crossword',
  wordle: 'word duel wordle',
  hang: 'hangman',
  fish: 'go fish cards',
  gin: 'gin rummy cards',
  memory: 'memory match pairs cards',
  ttt: 'tic tac toe xo',
  uttt: 'super tic tac toe',
  c4: 'connect four 4',
  dots: 'dots boxes',
  dg: 'draw guess pictionary drawing',
  rps: 'rock paper scissors',
  bingo: 'bingo',
  golf: 'mini golf putt',
  bowl: 'bowling',
  hoops: 'basketball hoops',
  archery: 'archery bow arrow',
  cornhole: 'cornhole bags',
  mancala: 'mancala stones',
  simon: 'simon says memory colors',
  knock: 'knockout penguins ice',
  paint: 'paintball',
  tanks: 'tanks artillery',
  kart: 'racing kart cars',
  derby: 'baseball home run',
  qb: 'football',
  soccer: 'soccer football',
  tennis: 'tennis',
  boxing: 'boxing punch',
  diner: 'diner restaurant cooking',
  salon: 'pet salon dog cat',
  dance: 'dance ddr arrows',
  rock: 'guitar music rhythm',
  piano: 'piano tiles music',
  pinball: 'pinball',
};
function gMeta(k) {
  if (ARC[k]) return ['Score', 2];
  return GMETA[k] || ['Turns', 10];
}
const CAT2 = [
  ['all', 'All'],
  ['board', 'Board'],
  ['cards', 'Cards'],
  ['quick', 'Quick'],
  ['arcade', 'Arcade'],
  ['sports', 'Sports'],
  ['words', 'Words'],
  ['party', 'Party'],
  ['live', 'Live'],
];
function cat2Keys(c) {
  const by = {
    board: catOf('Classic board games'),
    cards: catOf('Cards'),
    quick: [...catOf('Quick strategy'), 'rps', 'simon'],
    arcade: catOf('Arcade').concat(['bubble']),
    sports: catOf('Sports'),
    words: catOf('Words'),
    party: catOf('Party & skill').filter(k => !['rps', 'simon', 'bubble', 'bb', 'pong', 'hockey'].includes(k)),
    live: ['bb', 'pong', 'hockey'],
  };
  return (by[c] || []).filter(k => G[k]);
}
let homeTab = Saved.get('gn2-tab') || 'play';
if (!['play', 'new', 'stats', 'people'].includes(homeTab)) homeTab = 'play';
ui.roomF = Visit.get('gn-roomf') || null;
function setTab(t) {
  ui.playWith = '';
  homeTab = t;
  Saved.set('gn2-tab', t);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && route.screen === 'home') render();
});
const agoS = ts => {
  if (!ts) return '';
  const s = Math.max(0, (now() - ts) / 1000);
  return s < 60
    ? 'just now'
    : s < 3600
      ? Math.floor(s / 60) + 'm'
      : s < 86400
        ? Math.floor(s / 3600) + 'h'
        : Math.floor(s / 86400) + 'd';
};
function homeTiles(keys, tile) {
  return `<div class="tiles3">${keys.map(tile).join('')}</div>`;
}
const LAVI_WAVE = 'gi/0591ca44139707.webp?v=1'; // the 3D Lavi on the home screen. Cat model by JonasDichelle (Blend Swap 18519), CC-BY
/* helpers: new home layout, avatar menu, new-player welcome. No partner names on home. */
const HOME_ICONS = {
  play: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M8 5.5v13l10.5-6.5z"/></svg>',
  plus: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  dice: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><circle class="f" cx="9" cy="9" r="1.3"/><circle class="f" cx="15" cy="15" r="1.3"/><circle class="f" cx="15" cy="9" r="1.3"/><circle class="f" cx="9" cy="15" r="1.3"/></svg>',
  clock:
    '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4.3l2.8 1.7"/></svg>',
  gear: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/></svg>',
  snd: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  mute: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  swap: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg>',
  star: '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 15.8 7.4 18.3l.9-5.2-3.8-3.6 5.2-.7z"/></svg>',
  people:
    '<svg class="gnli" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="9" r="3.3"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><circle cx="16.5" cy="8.5" r="2.6"/><path d="M16 13.6c2.4 0 4 1.5 4.6 4.4"/></svg>',
};
const timeAgo = ts => {
  const a = agoS(ts);
  return a ? (a === 'just now' ? a : a + ' ago') : '';
};
function homeGameRow(g, room, mine) {
  const dr = room ? ` data-room="${room}"` : '';
  return `<button class="gnrow" data-act="open" data-id="${g.id}"${dr}>${miniBoard(g) || ICON[g.type] || ''}<span class="rt"><b>${titleOf(g.type)}</b><small>${mine ? (oldgSentTxt(g) || (livev(g) ? 'Live now' : 'Your move')) + (g.updatedAt ? ' · ' + timeAgo(g.updatedAt) : '') : `Sent to ${esc(nameOf(other(me)))} ✓` + (g.updatedAt ? ' · ' + timeAgo(g.updatedAt) : '')}</small></span>${mine ? '<span class="go">Play</span>' : `<span class="wt">${HOME_ICONS.clock}</span>`}</button>`;
}
/* banner for games someone sent you that you have not opened yet */
function newSentGames(list) {
  const m = seenGet();
  return list.filter(
    x =>
      withRoom(x.k, () => {
        const g = x.g;
        return !!(g && g.by && g.by !== me && !m.ids[g.id]);
      }) === true,
  );
}
/* card that slides down when someone sends you a game while you are in another one */
function showSentPop(n) {
  attempt(() => {
    const old = document.querySelector('.alert-pop');
    if (old) old.remove();
    const g = n.g,
      o = esc(nameOf(g.by)),
      t = esc(titleOf(g.type));
    const d = document.createElement('div');
    d.className = 'alert-pop';
    d.setAttribute('role', 'status');
    d.innerHTML = `<span class="g4pi">${ICON[g.type] || ''}</span><span class="g4pt"><b>${n.k === 'rematch' ? `${o} wants to play again` : `${o} sent you ${t}!`}</b><small>${n.k === 'rematch' ? t : 'Your move'}</small></span><button class="g4pp" data-act="open" data-id="${g.id}">Play</button><button class="g4px" type="button">Later</button>`;
    const bye = () => {
      d.classList.add('out');
      setTimeout(() => d.remove(), 300);
    };
    d.addEventListener('click', e => {
      if (e.target.closest('.g4px') || e.target.closest('.g4pp')) bye();
    });
    document.body.appendChild(d);
    playSound('ding');
    setTimeout(() => {
      if (d.isConnected) bye();
    }, 10000);
  });
}
/* new-player welcome: shows once, before the character exists */
const welcomeKey = () => 'gn-welcomed-' + (me || '');
function needsWelcome() {
  if (!me || practice) return false;
  if (!window.charactersLoaded) return false;
  if (window.chars && window.chars[me]) return false;
  return Saved.get(welcomeKey()) !== '1';
}
function openWelcome() {
  const st = [
    [HOME_ICONS.play, 'Pick a game', `${m5All().length} board, card, sports and word games.`],
    [HOME_ICONS.clock, 'Play at your pace', 'Take your turn now or later. We let you know when it is your move.'],
    [HOME_ICONS.star, 'Play again anytime', 'Every game keeps score, so there is always a next round.'],
  ];
  return `<section class="gnwel"><img class="wl" src="${LAVI_WAVE}" alt="Lavi"><h1>Welcome to Lavi Games</h1><p class="ws">Games for the whole family, on your phones and the TV.</p>
  <ul>${st.map(([i, a, b]) => `<li><span class="si">${i}</span><span><b>${a}</b><small>${b}</small></span></li>`).join('')}</ul>
  <div class="wb"><button class="gncta" data-act="chars" data-gnw="1">Make my player</button><small>Pick your color, look and name. Takes a minute.</small><button class="wskip" data-gnwskip="1">Not now</button></div></section>`;
}
function showSaved() {
  Saved.set(welcomeKey(), '1');
  const o = document.createElement('div');
  o.className = 'gnsaved';
  o.setAttribute('role', 'status');
  o.innerHTML = `<div class="sc">${CH.full(me, 'happy')}</div><h1>Looking good, ${esc(nm(me))}!</h1><p>You're all set. Taking you to Lavi Games…</p><svg class="ck" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>`;
  document.body.appendChild(o);
  setTimeout(() => {
    route = { screen: 'home', id: null };
    homeTab = 'play';
    render();
    scrollTo(0, 0);
    o.classList.add('out');
    setTimeout(() => o.remove(), 200);
  }, 1700);
}
/* avatar menu in the header */
function homeMenuHtml() {
  const open = !!window.homeMenuOpen;
  return `<button class="gnme" data-gnm="1" aria-label="Menu" aria-expanded="${open}">${ava(me)}${levelRing()}${practice ? '<i class="gnprac" title="Against the computer"></i>' : ''}</button>
  <div class="gnmenu" ${open ? '' : 'hidden'}><div class="gnmh">${practice ? 'Playing against the computer' : shared ? 'Playing as ' + esc(nm(me)) : 'Playing as ' + esc(nm(me)) + ' · this phone only'}</div>
  <button data-act="chars">${HOME_ICONS.people}Your character</button><button data-act="mute">${SoundState.muted ? HOME_ICONS.mute + 'Sound is off' : HOME_ICONS.snd + 'Sound is on'}</button>${practice ? `<button data-act="switch">${HOME_ICONS.swap}Switch player</button>` : ''}<button data-act="settings">${HOME_ICONS.gear}Settings</button></div>`;
}
document.addEventListener(
  'click',
  e => {
    const m = e.target.closest('[data-gnm]');
    const inMenu = e.target.closest('.gnmenu');
    if (m) {
      window.homeMenuOpen = !window.homeMenuOpen;
      const mm = document.querySelector('.gnmenu');
      if (mm) mm.hidden = !window.homeMenuOpen;
      m.setAttribute('aria-expanded', window.homeMenuOpen);
      return;
    }
    if (window.homeMenuOpen && (!inMenu || e.target.closest('[data-act]'))) {
      window.homeMenuOpen = false;
      const mm = document.querySelector('.gnmenu');
      if (mm) mm.hidden = true;
      const mb = document.querySelector('.gnme');
      if (mb) mb.setAttribute('aria-expanded', 'false');
    }
    if (e.target.closest('[data-gnw]')) window.skippedWelcome = 1;
    if (e.target.closest('[data-gnwskip]')) {
      Saved.set(welcomeKey(), '1');
      render();
      scrollTo(0, 0);
    }
  },
  true,
);
/* hide the header, tab bar and leaves while the welcome shows (html/body classes get rewritten by other code) */
function welcomeLook(on) {
  {
    const l = document.getElementById('gnlandst');
    if (l && me) l.remove();
  }
  let st = document.getElementById('gnwelst');
  if (on && !st) {
    st = document.createElement('style');
    st.id = 'gnwelst';
    st.textContent = '.top,.tabbar,#holfx{display:none!important}';
    document.head.appendChild(st);
  } else if (!on && st) st.remove();
}

/*
 * A phone with no player yet gets this instead of the Player 1 / Player 2 picker: name + colour, then
 * the character maker, then home. The seat is the first one in this room without a character. If both
 * already have characters (a player on a new phone), the normal picker shows their real names.
 */
const seatWatch = { seat: null, col: null };
function helloHtml() {
  window.welcomeShowing = 0;
  if (me || practice) return '';
  if (!window.charactersLoaded) {
    clearTimeout(seatWatch.t);
    seatWatch.t = setTimeout(() => {
      if (ui.modal === 'who' && !me) renderModal();
    }, 400);
    window.welcomeShowing = 1;
    return `<div class="gnhello"><img class="wl" src="${LAVI_WAVE}" alt="Lavi"><p class="gnhwait">Getting things ready…</p></div>`;
  }
  const C = window.chars || {},
    f = ['p1', 'p2'].find(p => !C[p]);
  if (!f) return '';
  const o = other(f),
    taken = C[o] ? gcIdx(o) : -1;
  if (seatWatch.seat !== f || seatWatch.col === null || seatWatch.col === taken) {
    seatWatch.seat = f;
    let d = gcIdx(f);
    if (d === taken) d = GCOLS.findIndex((_, i) => i !== taken);
    seatWatch.col = d;
  }
  const on = esc(String(nameOf(o) || '')),
    oi = (on[0] || '?').toUpperCase(),
    v = esc(seatWatch.name || '');
  const sw = GCOLS.map((c, i) => {
    const t = i === taken,
      sel = i === seatWatch.col;
    return `<button type="button" class="gnhsw${sel ? ' on' : ''}${t ? ' tk' : ''}" style="--c:${c}" data-gnhc="${i}" aria-label="${GCOLN[i]}${t ? ', taken by ' + on : ''}" aria-pressed="${sel}"${t ? ' disabled' : ''}>${t ? `<i>${oi}</i>` : ''}</button>`;
  }).join('');
  window.welcomeShowing = 1;
  return `<div class="gnhello"><img class="wl" src="${LAVI_WAVE}" alt="Lavi"><h1>Welcome to Lavi Games</h1><p class="ws">Games for the whole family.</p>
 <label class="gnhl" for="gnhn">Your name</label><input id="gnhn" class="gnhin" type="text" maxlength="16" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" placeholder="Type your name" value="${v}">
 <p class="gnhl">Your color</p><div class="gnhsws">${sw}</div><p class="gnhnote">${GCOLN[seatWatch.col]} shows on your pieces and scores in every game.${taken >= 0 ? ` ${GCOLN[taken]} is taken by ${on}.` : ''}</p>
 <button type="button" class="gncta gnhgo" data-gnhgo="1"${(seatWatch.name || '').trim() ? '' : ' disabled'}>Next: make your character</button></div>`;
}
document.addEventListener(
  'input',
  e => {
    if (e.target && e.target.id === 'gnhn') {
      seatWatch.name = e.target.value;
      const b = document.querySelector('[data-gnhgo]');
      if (b) b.disabled = !seatWatch.name.trim();
    }
  },
  true,
);
document.addEventListener(
  'keydown',
  e => {
    if (e.target && e.target.id === 'gnhn' && e.key === 'Enter') {
      e.preventDefault();
      const b = document.querySelector('[data-gnhgo]');
      if (b && !b.disabled) b.click();
    }
  },
  true,
);
document.addEventListener(
  'click',
  async e => {
    const t = e.target.closest && e.target.closest('[data-gnhc],[data-gnhgo]');
    if (!t) return;
    e.stopPropagation();
    e.preventDefault();
    if (t.disabled) return;
    if (t.dataset.gnhc != null) {
      seatWatch.col = +t.dataset.gnhc;
      playSound('tap');
      renderModal();
      const i = document.getElementById('gnhn');
      if (i && !seatWatch.name) i.focus();
      return;
    }
    const nmv = (seatWatch.name || '').trim().slice(0, 16);
    if (!nmv || !seatWatch.seat) return;
    me = seatWatch.seat;
    attempt(() => {
      Saved.set('gn2-me', me);
      Saved.set('gn-welcomed-' + me, '1');
      const rr = PPL.rooms.find(x => x.k === window.FAMILY_ROOM);
      if (rr) {
        rr.seat = me;
        pplSave();
      }
    });
    names = { ...names, [me]: nmv };
    try {
      await withinTime(store.setNames(names));
    } catch (e) {
      report(e);
    }
    closeModal();
    ui.g = {};
    attempt(() => cvDestroy());
    window.skippedWelcome = 1;
    CH.open(me);
    const E = CH.editing();
    if (E && E.d) {
      E.d.gcol = seatWatch.col;
      E.d.tc = GCTC[seatWatch.col] ?? E.d.tc;
      E.tab = 'hair';
      E.dirty = true;
    }
    route = { screen: 'chars', id: null };
    $('#view').innerHTML = '';
    render();
    scrollTo(0, 0);
  },
  true,
);

/*
 * level ring on your own avatar, level line, this week's race, crowns on game icons. Needs stats step
 * 1 (window.PlayerStats); without it nothing shows. Phone home shows only you.
 */
const CROWN_BADGE =
  '<svg class="gncrown" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 6.5l5 4.2L12 2l5 8.7 5-4.2-2.2 10.8H4.2z" fill="#FFC21A" stroke="#C98A00" stroke-width="1.4" stroke-linejoin="round"/><circle cx="2" cy="6.3" r="1.7" fill="#FFC21A"/><circle cx="12" cy="1.9" r="1.7" fill="#FFC21A"/><circle cx="22" cy="6.3" r="1.7" fill="#FFC21A"/></svg>';
function homeStats() {
  return (!practice && me && window.PlayerStats) || null;
}
function levelRing() {
  const S = homeStats();
  if (!S) return '';
  let v;
  try {
    v = S.level();
  } catch (_) {
    return '';
  }
  if (!v || !v.games) return '';
  const f = v.need ? Math.max(0.04, Math.min(1, v.into / v.need)) : 1,
    C = 2 * Math.PI * 24;
  return `<svg class="gnring" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="24" class="tr"/><circle cx="27" cy="27" r="24" class="fl" stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 27 27)"/></svg><i class="gnlv" aria-label="Level ${v.L}">${v.L}</i>`;
}
/* crowns: drawn after each render on the icons of games you hold the crown in */
function addCrowns() {
  const S = homeStats(),
    v = document.getElementById('view');
  if (!v) return;
  v.querySelectorAll('.gncrown').forEach(e => e.remove());
  if (!S) return;
  let cr;
  try {
    cr = S.crowns() || {};
  } catch (_) {
    return;
  }
  const mine = k => cr[k] && cr[k].who === 'me';
  v.querySelectorAll('.t3[data-k],.hc-t[data-k]').forEach(b => {
    if (mine(b.dataset.k)) b.insertAdjacentHTML('afterbegin', CROWN_BADGE);
  });
  v.querySelectorAll('.gnrow[data-id]').forEach(b => {
    const id = b.dataset.id || ((b.querySelector('[data-id]') || {}).dataset || {}).id;
    const g = id && games.find(x => x.id === id);
    if (g && mine(g.type)) {
      b.insertAdjacentHTML('afterbegin', CROWN_BADGE);
    }
  });
}
(() => {
  let q = 0;
  const run = () => {
    q = 0;
    attempt(() => addCrowns());
  };
  const go = () => {
    const v = document.getElementById('view');
    if (!v) {
      setTimeout(go, 300);
      return;
    }
    new MutationObserver(m => {
      if (
        m.some(r =>
          [...r.addedNodes].some(n => n.nodeType === 1 && !(n.classList && n.classList.contains('gncrown'))),
        ) &&
        !q
      )
        q = requestAnimationFrame(run);
    }).observe(v, { childList: true, subtree: true });
    run();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();

/* old games fold away on the phone home. Hiding is this phone only and never deletes; history, stats and coins keep counting. */
const OLDG_MS = 864e5;
function oldgHid() {
  return Saved.json('gn-oldhide', {});
}
function oldgSetHid(id, on) {
  attempt(() => {
    const m = oldgHid();
    if (on) m[id] = now();
    else delete m[id];
    Saved.set('gn-oldhide', JSON.stringify(m));
  });
}
function oldgIsHid(g) {
  const t = g && oldgHid()[g.id];
  return !!t && t >= (g.updatedAt || g.createdAt || 0);
}
function oldgOld(g) {
  if (!g || practice) return false;
  return now() - (g.updatedAt || g.createdAt || 0) > OLDG_MS;
}
function oldgSentTxt(g) {
  try {
    if (!(window.newlySentGames || []).includes(g.id)) return '';
    return `<b class="oldgnew">${esc(nameOf(g.by))} ${g.rematchOf ? 'wants to play again' : 'sent you this'}</b>`;
  } catch (_) {
    return '';
  }
}
function oldgResNew(g) {
  if (practice) return true;
  try {
    if (window.finishedSeen && finishedSeen()[g.id]) return false;
  } catch (e) {
    report(e);
  }
  return now() - (g.finishedAt || g.updatedAt || 0) < 864e5;
}
function oldgRow(x, btn) {
  return withRoom(
    x.k,
    () => `<div class="gnrw oldgr">${homeGameRow(x.g, x.k, !!(mmv(x.g) || livev(x.g)))}${btn}</div>`,
  );
}
/* the list behind the Older games button */
function oldgFold(L, H, bots) {
  if (practice || !ui.oldgOpen || !(L.length + H.length + bots.length)) return '';
  let h = `<section class="hc-old"><h2>Older games</h2><p>Not played in over a day.</p>`;
  if (L.length)
    h += `<div class="gnlist oldgl">${L.map(x => oldgRow(x, `<button class="rb2 ghost" data-oldgh="${x.g.id}">Hide</button>`)).join('')}</div>`;
  if (bots.length)
    h += `<div class="gnlist oldgl">${bots
      .map(
        g =>
          `<button class="gnrow" data-act="vb-open" data-id="${g.id}">${ICON[g.type] || ''}<span class="rt"><b>${titleOf(g.type)}</b><small>With the computer · ${timeAgo(g.updatedAt)}</small></span><span class="go">Play</span></button>`,
      )
      .join('')}</div>`;
  if (H.length) {
    h += `<button class="link oldgsh" data-oldg="s">${ui.oldgShow ? 'Close hidden games' : `Hidden games (${H.length})`}</button>`;
    if (ui.oldgShow)
      h += `<div class="gnlist oldgl">${H.map(x => oldgRow(x, `<button class="rb2 ghost" data-oldgu="${x.g.id}">Show</button>`)).join('')}</div>`;
  }
  return h + '</section>';
}
document.addEventListener(
  'click',
  e => {
    const t = e.target.closest && e.target.closest('[data-oldg],[data-oldgh],[data-oldgu]');
    if (!t) return;
    e.stopPropagation();
    e.preventDefault();
    if (t.dataset.oldg === 't') ui.oldgOpen = !ui.oldgOpen;
    else if (t.dataset.oldg === 's') ui.oldgShow = !ui.oldgShow;
    else if (t.dataset.oldgh) oldgSetHid(t.dataset.oldgh, 1);
    else if (t.dataset.oldgu) oldgSetHid(t.dataset.oldgu, 0);
    playSound('tap');
    render();
    if (t.dataset.oldg === 't' && ui.oldgOpen) hcBring('.hc-old h2');
  },
  true,
);
(() => {
  const st = document.createElement('style');
  st.id = 'oldg-css';
  st.textContent = `
      .oldgnew {
        color: #e83e8c;
        font-weight: 900;
      }
      .gnup .oldgnew {
        color: #ff7db8;
      }
      .oldgf {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        margin: 14px 0 0;
        padding: 12px 16px;
        min-height: 60px;
        border: 1.5px dashed var(--gn-line, #ddd);
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.55);
        color: var(--ink);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .oldgf .rt {
        flex: 1;
        min-width: 0;
      }
      .oldgf b {
        font: 800 1rem var(--body);
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .oldgf small {
        font: 700 0.84rem var(--body);
        color: var(--gn-sub);
        display: block;
      }
      .oldgf i {
        font-style: normal;
        font: 900 1.4rem var(--body);
        color: var(--gn-sub);
        width: 28px;
        text-align: center;
      }
      .oldgl {
        margin-top: 8px;
      }
      .oldgl .gnrow {
        opacity: 0.8;
      }
      .oldgsh {
        display: block;
        margin: 10px auto 0;
      }
    `;
  (document.head || document.documentElement).appendChild(st);
})();
