/*
 * the games that began on the TV join the one games list (search, categories, Edit list), and every
 * game offers the same two choices: play here on this phone, or play on the TV. The separate "On the
 * TV" row is gone.
 */
(function () {
  if (!window.PhoneOrTv) return;
  const LIST_ICONS = {
    headsup: 'gi/fb4bfef70f6104.svg?v=1',
    bluff: 'gi/76671060853e15.webp?v=1',
    trivia: 'gi/412d923782a18e.webp?v=1',
    judges: 'gi/1a5e48d0f215bc.webp?v=1',
    tvdance: 'gi/bc44a65dc20b34.svg?v=1',
    tvlaser: 'gi/4bbd312440d9ba.svg?v=1',
    tvadv: 'gi/23d41035829bf7.svg?v=1',
    madlibs: 'gi/6167e4cce568c0.webp?v=1',
    mystery: 'gi/03265a0747c832.webp?v=1',
    ornament: 'gi/f2e2b13d8976bc.webp?v=1',
    chimney: 'gi/3db3c2f67f2f12.webp?v=1',
    snowman: 'gi/a77af5b5d69cbf.webp?v=1',
    sled: 'gi/bc143b2a7e0889.webp?v=1',
    tvdarts: 'gi/84194fb660b44a.svg?v=1',
    retrobowl: 'gi/228b398df010d1.svg?v=1',
    cats: 'gi/edabcb9a3dafdf.webp?v=1',
    codenames: 'gi/160d9dd55fd288.webp?v=1',
    jigsaw: 'gi/2574c11314f237.webp?v=1',
    spooky: 'gi/1a53cf41b6a7de.webp?v=1',
    tvparty: 'gi/77c0dd5aacce5e.webp?v=1',
  };
  const sea = (() => {
    const date = new Date(),
      m = date.getMonth() + 1,
      day = date.getDate();
    return m === 12 || (m === 11 && day >= 15) || (m === 1 && day <= 1);
  })();
  const img = k => `<img class="ico oico" src="${LIST_ICONS[k]}" alt="" draggable="false">`;
  const emo = (e, c) =>
    `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="${c}"/><text x="19" y="26.5" font-size="19" text-anchor="middle">${e}</text></svg>`;
  /* key, title, category, mode, minutes, blurb, christmas only */
  const L = [
    [
      'tvparty',
      'Lavi Party',
      'Classic board games',
      'Party',
      30,
      'A pop-up board game with mini games after every round. Lift your phone to hit the dice and grab the Lavi Star.',
    ],
    [
      'headsup',
      'Heads Up',
      'Party & skill',
      'Party',
      10,
      'Phone on your forehead, everyone else gives clues. Beat the clock.',
    ],
    [
      'witty',
      'Witty Kitty',
      'Party & skill',
      'Party',
      12,
      'Write the funniest answer, then everyone votes head to head. The last round counts triple.',
    ],
    [
      'bluff',
      'Bluff',
      'Party & skill',
      'Party',
      12,
      'A weird true fact with a blank. Write a fake answer to fool everyone, then find the real one.',
    ],
    [
      'trivia',
      'Trivia',
      'Party & skill',
      'Party',
      10,
      'Answer fast. Rush the leader once a game and bet it all at the end.',
    ],
    ['judges', 'Lavi Judges', 'Party & skill', 'Party', 15, 'Answer a funny prompt. Lavi picks the winner.'],
    ['madlibs', 'Mad Libs', 'Words', 'Party', 10, 'Fill in the blanks, hear the story, vote for the funniest word.'],
    [
      'codenames',
      'Codenames Duet',
      'Words',
      'Together',
      20,
      'Give one-word clues to find all 15 agents. Play alone with Lavi as your partner.',
    ],
    [
      'tvdance',
      'Dance Party',
      'Party & skill',
      'Live',
      5,
      'Everyone dances at once. Hold your phone and copy the moves.',
    ],
    [
      'tvlaser',
      'Laser Chase',
      'Party & skill',
      'Live',
      4,
      'Your phone is a laser pointer. Lead Lavi through hoops and into boxes.',
    ],
    [
      'cats',
      'Cat Chaos',
      'Party & skill',
      'Together',
      10,
      'Two cats, one apartment. Knock things over and steal treats.',
    ],
    [
      'tvadv',
      "Lavi's Tiny Adventure",
      'Party & skill',
      'Together',
      20,
      'A two-player story adventure. You are toy-sized at home: work together and find the paw tokens.',
    ],
    [
      'jigsaw',
      'Jigsaw Together',
      'Party & skill',
      'Together',
      15,
      'A puzzle of Lavi or your own photo, built together.',
    ],
    [
      'spooky',
      'Spooky Trivia',
      'Party & skill',
      'Party',
      10,
      'Halloween trivia. Wrong answers drag you into a creepy mini game.',
    ],
    ['tvdarts', 'Darts', 'Sports', 'Turns', 8, 'Aim, hold the button and flick your phone to throw.'],
    [
      'retrobowl',
      'Retro Bowl',
      'Sports',
      'Live',
      10,
      'Pixel football. One of you throws, the other defends, swap every drive.',
    ],
    [
      'mystery',
      'Who Stole Christmas?',
      'Classic board games',
      'Turns',
      15,
      "Clue at the North Pole. Find who took Santa's sack.",
      1,
    ],
    ['ornament', 'Ornament Toss', 'Party & skill', 'Live', 5, 'Swipe up to toss ornaments onto the tree.', 1],
    [
      'chimney',
      'Chimney Drop',
      'Party & skill',
      'Live',
      5,
      'Tap to drop presents from your sleigh into the chimneys.',
      1,
    ],
    ['snowman', 'Snowman Stack', 'Party & skill', 'Live', 5, 'Tap to drop snowballs. Build the tallest snowman.', 1],
    ['sled', 'Sled Race', 'Sports', 'Live', 5, '3 laps of Candy Cane Mountain. Drift for boosts.', 1],
  ];
  const ONE = new Set(),
    T = () => (window.TvLink && TvLink._T) || {};
  for (const [k, t, cat, mode, mn, bl, xm] of L) {
    if (xm && !sea) continue;
    if (G[k]) continue;
    G[k] = {
      title: t,
      blurb: bl,
      onelist: 1,
      async start() {
        go(k);
      },
    };
    ONE.add(k);
    attempt(() => (GAME_COUNTS[k] = [mode, mn]));
    attempt(() => (ICON[k] = LIST_ICONS[k] ? img(k) : k === 'witty' ? emo('😼', '#9B5CFF') : emo('🎲', '#1F6BFF')));
    attempt(() => NO_SHEET_GAMES.add(k));
    attempt(() => {
      const c = CATS.find(c => c[0] === cat);
      if (c && !c[1].includes(k)) c[1].push(k);
    });
    attempt(() => {
      if (!ORDER.includes(k)) ORDER.push(k);
    });
    attempt(() => {
      if (cat === 'Party & skill' && CAT_KEYS.party && !CAT_KEYS.party.includes(k)) CAT_KEYS.party.push(k);
    });
  }
  /* a game for the big screen only: what it is, what it needs, and games for right now */
  function needsTvSheet(k, title) {
    document.querySelector('.bothsh')?.remove();
    const now = groupKeys(groupOf(k))
        .filter(other => !needsTv(other))
        .slice(0, 3),
      sheet = document.createElement('div');
    sheet.className = 'bothsh tv-first';
    sheet.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${title}</h3>
   <p>${G[k].blurb}</p>
   <p><b>You play this one on the TV.</b> Open Lavi Games on the TV first, then pick ${title} again. Everyone uses their own phone.</p>
   <h4>Play now on this phone</h4>
   <div class="tv-first-now">${now.map(other => `<button class="hc-t" data-act="new" data-k="${other}">${ICON[other] || ''}<b>${G[other].title}</b></button>`).join('')}</div>
   <button class="link" data-close>Cancel</button></div>`;
    // the tap on a game goes on to its own sheet
    sheet.addEventListener('click', event => {
      if (event.target === sheet || event.target.closest('button')) sheet.remove();
    });
    document.body.appendChild(sheet);
    playSound('tap');
  }
  function go(k) {
    const title = (G[k] || {}).title || k;
    if (window.OnePhoneGames && OnePhoneGames.K[k] && T().st !== 'on') {
      if (window.openOneList && openOneList(k)) return;
      OnePhoneGames.open(k);
      return;
    }
    if (k !== 'headsup' && !T().url) {
      needsTvSheet(k, title);
      return;
    }
    PhoneOrTv.ask(k, title);
  }
  // games that need the big screen: their tile says so (Heads Up also works on one phone)
  window.needsTv = other => ONE.has(other) && other !== 'headsup' && !!window.OnePhoneGames && !OnePhoneGames.K[other];
  /* every tap on one of these goes straight to the choice (no "who are you playing with" step: the choice covers it) */
  window.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-act="new"][data-k]');
      if (!button) return;
      const k = button.dataset.k;
      if (ONE.has(k)) {
        event.stopImmediatePropagation();
        event.preventDefault();
        go(k);
        return;
      }
      if (POINT_GAMES.includes(k) && T().url && !button.dataset.here) {
        event.stopImmediatePropagation();
        event.preventDefault();
        askArc(k, button);
      }
    },
    true,
  );
  /* arcade games: here on this phone, or on the TV (Arcade Party opens on this game) */
  const POINT_GAMES = [
    'stack',
    'snake',
    'hopper',
    'roadhop',
    'piano',
    'bubble',
    'pinball',
    'salon',
    'paintrush',
    'diner',
    'dance',
  ];
  function askArc(k) {
    const old = document.querySelector('.bothsh');
    if (old) old.remove();
    const title = (G[k] || {}).title || k,
      element = document.createElement('div');
    element.className = 'bothsh';
    const e = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    element.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${e(title)}</h3>
   <button class="g3dbig" data-both="tv"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Play on the TV</b><small>Playing together? Everyone plays ${e(title)} at once, with every screen on the TV.</small></span><i>›</i></button>
   <button class="g3dbig" data-both="ph"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>Beat your best score, or send a challenge.</small></span><i>›</i></button>
   <button class="link" data-both="x">Cancel</button></div>`;
    element.addEventListener('click', event => {
      const button = event.target.closest('[data-both]');
      if (event.target === element) {
        element.remove();
        return;
      }
      if (!button) return;
      const both = button.dataset.both;
      element.remove();
      if (both === 'tv') openArc(k);
      else if (both === 'ph') {
        const button = document.createElement('button');
        button.dataset.act = 'new';
        button.dataset.k = k;
        button.dataset.here = '1';
        button.hidden = true;
        (document.querySelector('#view') || document.body).appendChild(button);
        button.click();
        button.remove();
      }
    });
    document.body.appendChild(element);
    playSound('tap');
  }
  function openArc(k) {
    const state = T();
    if (!state.url) return;
    if (state.st === 'off') {
      toast('The TV is off right now. Turn the TV on, then try again.');
      return;
    }
    let seat = me === 'p1' || me === 'p2' ? me : null;
    const url = new URL(state.url);
    if (seat) url.searchParams.set('seat', seat);
    url.searchParams.set('from', 'app');
    url.searchParams.set('game', 'tvarcade');
    url.searchParams.set('arc', k);
    url.searchParams.set('app', location.origin + location.pathname);
    playSound('start');
    location.href = url.href;
  }
})();

window.CupPongLink = {
  get route() {
    return route;
  },
  get me() {
    return me;
  },
  CH,
  nameOf,
};
/* one start sheet look. Same card and level row as the 3D games; the card starts the game at the picked level. */
{
  const oldSheet = botEngine.sheet,
    M = { easy: 'easy', normal: 'med', hard: 'hard' },
    lv = () => {
      let l;
      l = Saved.get('gn-tile-lv');
      return M[l] ? l : 'normal';
    };
  botEngine.sheet = function (k) {
    return String(oldSheet.apply(this, arguments)).replace(
      /<div class="vbbox">[\s\S]*?<div class="vblv([^"]*)"[\s\S]*?<\/div><\/div>/,
      (_, one) => {
        const L = lv();
        return (
          `<button class="g3dbig tile-go" data-act="vb-go" data-k="${k}" data-l="${M[L]}" style="border-radius:20px!important;box-shadow:0 2px 0 rgba(42,45,58,.06),0 8px 22px rgba(217,58,128,.12)!important"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>Against the computer. Wins and losses earn coins.</small></span><i>›</i></button>` +
          (one.includes('one')
            ? ''
            : `<div class="tile-lv"><span>Computer</span>${[
                ['easy', 'Easy'],
                ['normal', 'Medium'],
                ['hard', 'Hard'],
              ]
                .map(([v, n]) => `<button data-tile-lv="${v}" class="${v === L ? 'on' : ''}">${n}</button>`)
                .join('')}</div>`)
        );
      },
    );
  };
  document.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-tile-lv]');
      if (!button) return;
      const sibling = button.parentNode.previousElementSibling;
      if (sibling && sibling.dataset.act === 'vb-go') sibling.dataset.l = M[button.dataset.tileLv] || 'med';
    },
    true,
  );
}

window.closeKeyboard = () => {
  const g = route.screen === 'game' && cur();
  return g ? g.type : null;
};
/* one start sheet everywhere. A game that is also on the TV always offers it. */
{
  const M = {
      wordle: 'tvword',
      dots: 'tvdots',
      pool: 'tvpool',
      hoops: 'tvhoops',
      tower: 'tvjenga',
      pong: 'tvpong',
      tilt: 'tvtilt',
      memory: 'tvmemory',
      gin: 'tvgin',
      simon: 'tvsimon',
      knock: 'tvknock',
      paint: 'tvpaint',
      rock: 'tvrock',
      kart: 'tvkart',
      slides: 'tvchutes',
      ice: 'tvice',
      surgeon: 'tvop',
    },
    sheet = botEngine.sheet;
  botEngine.sheet = function (k) {
    const h = String(sheet.apply(this, arguments));
    if (!M[k] || practice || h.includes('data-act="tv-open"')) return h;
    const lastIndex = h.lastIndexOf('<button class="link" data-act="close">');
    if (lastIndex < 0) return h;
    return (
      h.slice(0, lastIndex) +
      `<button class="g3dbig bothtv" data-act="tv-open" data-tvk="${M[k]}"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${esc((G[k] || {}).title || k)} on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>` +
      h.slice(lastIndex)
    );
  };
}

/* the 3D games that opened straight away get the start sheet too */
(function () {
  const Q = new Set(['qb', 'soccer', 'retrobowl', 'sled', 'tvdarts', 'chimney', 'snowman', 'ornament', 'mystery']),
    esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  window.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-act="new"][data-k]');
      if (!button || !window.OnePhoneGames) return;
      const k = button.dataset.k,
        K = OnePhoneGames.K;
      if (!Q.has(k) || !K[k]) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      show(k);
    },
    true,
  );
  window.openOneList = k => {
    if (!Q.has(k) || !OnePhoneGames.K[k]) return false;
    show(k);
    return true;
  };
  function show(k) {
    const K = OnePhoneGames.K,
      old = document.querySelector('.bothsh');
    if (old) old.remove();
    let lv = 'normal';
    lv = Saved.get('gn-tile-lv') || 'normal';
    const T = esc((G[k] || {}).title || k),
      element = document.createElement('div');
    element.className = 'bothsh un34';
    element.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${T}</h3>
   <button class="g3dbig" data-where="ph"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>Against the computer, with your own character. Wins and losses earn coins.</small></span><i>›</i></button>
   <div class="tile-lv"><span>Computer</span>${[
     ['easy', 'Easy'],
     ['normal', 'Medium'],
     ['hard', 'Hard'],
   ]
     .map(([v, n]) => `<button data-tile-lv="${v}" class="${v === lv ? 'on' : ''}">${n}</button>`)
     .join('')}</div>
   <button class="g3dbig bothtv" data-where="tv"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${T} on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>
   <button class="link" data-where="x">Cancel</button></div>`;
    element.addEventListener('click', event => {
      if (event.target === element) {
        element.remove();
        return;
      }
      const target = event.target.closest('[data-where]');
      if (!target) return;
      const where = target.dataset.where;
      element.remove();
      if (where === 'ph') {
        playSound('start');
        OnePhoneGames.open(k);
      } else if (where === 'tv') {
        const TT = window.TvLink && TvLink._T;
        if (TT && TT.url) TvLink.open(K[k]);
        else {
          toast('Playing together is on the TV. Turn on the TV, then pick the game on the TV card.');
        }
      }
    });
    document.body.appendChild(element);
    playSound('tap');
    setTimeout(() => element.isConnected && OnePhoneGames.prepare(k, () => element.isConnected), 350); // once the sheet stands
  }
})();
