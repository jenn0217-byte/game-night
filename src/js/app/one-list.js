/*
 * the games that began on the TV join the one games list (search, categories, Edit list), and every
 * game offers the same two choices: play here on this phone, or play on the TV. The separate "On the
 * TV" row is gone.
 */
(function () {
  if (!window.GNBOTH) return;
  const IC = {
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
    const d = new Date(),
      m = d.getMonth() + 1,
      day = d.getDate();
    return m === 12 || (m === 11 && day >= 15) || (m === 1 && day <= 1);
  })();
  const img = k => `<img class="ico oico" src="${IC[k]}" alt="" draggable="false">`;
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
    T = () => (window.GNTV && GNTV._T) || {};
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
    try {
      GMETA[k] = [mode, mn];
    } catch (e) {
      report(e);
    }
    try {
      ICON[k] = IC[k] ? img(k) : k === 'witty' ? emo('😼', '#9B5CFF') : emo('🎲', '#1F6BFF');
    } catch (e) {
      report(e);
    }
    try {
      NOSHEET.add(k);
    } catch (e) {
      report(e);
    }
    try {
      const c = CATS.find(c => c[0] === cat);
      if (c && !c[1].includes(k)) c[1].push(k);
    } catch (e) {
      report(e);
    }
    try {
      if (!ORDER.includes(k)) ORDER.push(k);
    } catch (e) {
      report(e);
    }
    try {
      if (cat === 'Party & skill' && CAT_KEYS.party && !CAT_KEYS.party.includes(k)) CAT_KEYS.party.push(k);
    } catch (e) {
      report(e);
    }
  }
  function go(k) {
    const t = (G[k] || {}).title || k;
    if (window.GNTV3D && GNTV3D.K[k] && T().st !== 'on') {
      if (window.openOneList && openOneList(k)) return;
      GNTV3D.open(k);
      return;
    }
    if (k !== 'headsup' && !T().url) {
      try {
        toast(t + ' plays on the TV. Turn the TV on, then pick it again.');
      } catch (e) {
        report(e);
      }
      return;
    }
    GNBOTH.ask(k, t);
  }
  /* dim TV-only tiles while the TV is off */ (function () {
    const st = document.createElement('style');
    st.textContent =
      '.t3.pfoff{opacity:.55;filter:saturate(.4)}.t3.pfoff::after{content:"TV is off";position:absolute;right:6px;top:6px;padding:2px 7px;border-radius:9px;background:#2A2D3A;color:#fff;font:800 10px/1.4 system-ui,sans-serif;letter-spacing:.02em}.t3{position:relative}';
    document.head.appendChild(st);
    const mk = () => {
      const off = !T().url;
      for (const b of document.querySelectorAll('.t3[data-k]')) {
        const k = b.dataset.k;
        b.classList.toggle('pfoff', off && ONE.has(k) && k !== 'headsup' && !(window.GNTV3D && GNTV3D.K[k]));
      }
    };
    setInterval(mk, 1500);
    addEventListener('pageshow', mk);
  })();
  /* every tap on one of these goes straight to the choice (no "who are you playing with" step: the choice covers it) */
  window.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act="new"][data-k]');
      if (!b) return;
      const k = b.dataset.k;
      if (ONE.has(k)) {
        e.stopImmediatePropagation();
        e.preventDefault();
        go(k);
        return;
      }
      if (ARCK.includes(k) && T().url && !b.dataset.here) {
        e.stopImmediatePropagation();
        e.preventDefault();
        askArc(k, b);
      }
    },
    true,
  );
  /* arcade games: here on this phone, or on the TV (Arcade Party opens on this game) */
  const ARCK = [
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
    const t = (G[k] || {}).title || k,
      d = document.createElement('div');
    d.className = 'bothsh';
    const e = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    d.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${e(t)}</h3>
   <button class="g3dbig" data-both="tv"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Play on the TV</b><small>Playing together? Everyone plays ${e(t)} at once, with every screen on the TV.</small></span><i>›</i></button>
   <button class="g3dbig" data-both="ph"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>Beat your best score, or send a challenge.</small></span><i>›</i></button>
   <button class="link" data-both="x">Cancel</button></div>`;
    d.addEventListener('click', ev => {
      const b = ev.target.closest('[data-both]');
      if (ev.target === d) {
        d.remove();
        return;
      }
      if (!b) return;
      const a = b.dataset.both;
      d.remove();
      if (a === 'tv') openArc(k);
      else if (a === 'ph') {
        const x = document.createElement('button');
        x.dataset.act = 'new';
        x.dataset.k = k;
        x.dataset.here = '1';
        x.hidden = true;
        (document.querySelector('#view') || document.body).appendChild(x);
        x.click();
        x.remove();
      }
    });
    document.body.appendChild(d);
    try {
      gnSfx('tap');
    } catch (e) {
      report(e);
    }
  }
  function openArc(k) {
    const S = T();
    if (!S.url) return;
    if (S.st === 'off') {
      try {
        toast('The TV is off right now. Turn the TV on, then try again.');
      } catch (e) {
        report(e);
      }
      return;
    }
    let seat = null;
    try {
      seat = me === 'p1' || me === 'p2' ? me : null;
    } catch (e) {
      report(e);
    }
    const u = new URL(S.url);
    if (seat) u.searchParams.set('seat', seat);
    u.searchParams.set('from', 'app');
    u.searchParams.set('game', 'tvarcade');
    u.searchParams.set('arc', k);
    u.searchParams.set('app', location.origin + location.pathname);
    try {
      gnSfx('start');
    } catch (e) {
      report(e);
    }
    location.href = u.href;
  }
  window.GNONE = { L, ONE, go, askArc };
})();

window.__cph = {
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
  const oldSheet = VB.sheet,
    M = { easy: 'easy', normal: 'med', hard: 'hard' },
    lv = () => {
      let l;
      try {
        l = localStorage.getItem('gn-tile-lv');
      } catch (e) {
        report(e);
      }
      return M[l] ? l : 'normal';
    };
  VB.sheet = function (k) {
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
    e => {
      const b = e.target.closest && e.target.closest('[data-tile-lv]');
      if (!b) return;
      const g = b.parentNode.previousElementSibling;
      if (g && g.dataset.act === 'vb-go') g.dataset.l = M[b.dataset.tileLv] || 'med';
    },
    true,
  );
}

window.GNKEY = () => {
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
    v0 = VB.sheet;
  VB.sheet = function (k) {
    const h = String(v0.apply(this, arguments));
    if (!M[k] || practice || h.includes('data-act="tv-open"')) return h;
    const c = h.lastIndexOf('<button class="link" data-act="close">');
    if (c < 0) return h;
    return (
      h.slice(0, c) +
      `<button class="g3dbig bothtv" data-act="tv-open" data-tvk="${M[k]}"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${esc((G[k] || {}).title || k)} on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>` +
      h.slice(c)
    );
  };
}

/* the 3D games that opened straight away get the start sheet too */
(function () {
  const Q = new Set(['qb', 'soccer', 'retrobowl', 'sled', 'tvdarts', 'chimney', 'snowman', 'ornament']),
    esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  window.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('[data-act="new"][data-k]');
      if (!b || !window.GNTV3D) return;
      const k = b.dataset.k,
        K = GNTV3D.K;
      if (!Q.has(k) || !K[k]) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      show(k);
    },
    true,
  );
  window.openOneList = k => {
    if (!Q.has(k) || !GNTV3D.K[k]) return false;
    show(k);
    return true;
  };
  function show(k) {
    const K = GNTV3D.K,
      old = document.querySelector('.bothsh');
    if (old) old.remove();
    let lv = 'normal';
    try {
      lv = localStorage.getItem('gn-tile-lv') || 'normal';
    } catch (e) {
      report(e);
    }
    const T = esc((G[k] || {}).title || k),
      d = document.createElement('div');
    d.className = 'bothsh un34';
    d.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${T}</h3>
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
    d.addEventListener('click', v => {
      if (v.target === d) {
        d.remove();
        return;
      }
      const x = v.target.closest('[data-where]');
      if (!x) return;
      const a = x.dataset.where;
      d.remove();
      if (a === 'ph') {
        try {
          gnSfx('start');
        } catch (e) {
          report(e);
        }
        GNTV3D.open(k);
      } else if (a === 'tv') {
        const TT = window.GNTV && GNTV._T;
        if (TT && TT.url) GNTV.open(K[k]);
        else {
          try {
            toast('Playing together is on the TV. Turn on the TV, then pick the game on the TV card.');
          } catch (e) {
            report(e);
          }
        }
      }
    });
    document.body.appendChild(d);
    try {
      gnSfx('tap');
    } catch (e) {
      report(e);
    }
  }
})();
