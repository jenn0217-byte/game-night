window.TV3D_MAP = {
  tvbowl: ['gnballs', 'swingkit', 'gn3dgames', 'tvbowl'],
  tvcorn: ['shop-looks', 'swingkit', 'gn3dgames', 'tvcorn'],
  tvskee: ['swingkit', 'gn3dgames', 'tvskee'],
  tvarch: ['swingkit', 'gn3dgames', 'tvarch'],
  tvderby: ['swingkit', 'gn3dgames', 'timekit', 'tvderby'],
  tvbox: ['swingkit', 'gn3dgames', 'timekit', 'tvbox'],
  tvflick: ['gn3dgames', 'tvflick'],
  tvqb: ['swingkit', 'gn3dgames', 'tvqb'],
  retrosoccer: ['gn3dgames', 'retrobowl', 'rsengine', 'retrosoccer'],
  tvsnow: ['swingkit', 'gn3dgames', 'tvsnow'],
  tvclue: ['tvclue'],
  mystery: ['mystery'],
  tvlife: ['shop-looks', 'tvlife', 'swingkit', 'gn3dgames'],
  tvcandy: ['shop-looks', 'gn3dgames', 'tvcandy'],
  tvsorry: ['shop-looks', 'swingkit', 'tvsorry'],
  tvc4: ['shop-looks', 'tvduo'],
  tvttt: ['shop-looks', 'tvduo'],
  tvuttt: ['shop-looks', 'tvduo'],
  tvrps: ['tvduo'],
  tvmanc: ['tvduo'],
  tvws: ['shop-looks', 'tvpuz'],
  tvwho: ['tvwho'],
  tvbingo: ['shop-looks', 'tvbingo'],
  tvfish: ['shop-looks', 'tvfish'],
  tvdom: ['tvdom'],
  tvhang: ['tvhang'],
  tvsea: ['tvsea'],
  tanks: ['tkengine', 'tanks'],
  draw: ['draw'],
  tvdg: ['tvdg'],
};
window.TV3D_TVA = {
  tvbowl: ['res', 'say'],
  tvcorn: ['res'],
  tvskee: ['say'],
  tvarch: ['say'],
  tvderby: ['say'],
  tvbox: ['say'],
  tvflick: ['res'],
  tvqb: ['res'],
  retrosoccer: ['st'],
  tvsnow: ['say'],
  tvclue: [],
  mystery: [],
  tvlife: [],
  tvcandy: ['say'],
  tvsorry: ['say'],
  tvc4: [],
  tvttt: [],
  tvuttt: [],
  tvrps: [],
  tvmanc: [],
  tvws: [],
  tvwho: [],
  tvbingo: ['say'],
  tvfish: [],
  tvdom: [],
  tvhang: [],
  tvsea: ['say'],
  tanks: ['g'],
  draw: [],
  tvdg: [],
};
window.TV3D_CFG = {
  tvbowl: {
    words: [
      [
        'Hold your phone like a remote[^.]*\\.[^.]*\\.[^.]*\\.',
        'Use the arrows to line up, then hold and swipe up to bowl. Bend the end of your swipe to curve it.',
      ],
      ['Hold it like a remote, thumb on the button', 'Hold and swipe up to bowl'],
    ],
    pad: 0.36,
  },
  tvcorn: {
    pad: 0.3,
    words: [
      [
        'Hold the big button and swing your phone underhand[^.]*\\.[^.]*\\.[^.]*\\.',
        'Line up with the arrows, then hold and swipe up to toss. A longer, faster swipe throws farther.',
      ],
      [
        'Line up on your phone, then hold the button and swing underhand',
        'Line up with the arrows, then swipe up to toss',
      ],
      ['line up on your phone, then hold the button and swing underhand', 'swipe up to toss'],
    ],
  },
  tvskee: {
    pad: 0.36,
    words: [
      [
        'Then hold the big button and swing your phone underhand, like rolling the ball up the lane\\.',
        'Then swipe up to roll the ball up the lane.',
      ],
      ['Medium power lands', 'A medium swipe lands'],
      ['Hold the button and swing underhand', 'Swipe up to roll'],
    ],
  },
  tvarch: {},
  tvderby: {
    words: [
      [
        'Hold your phone like a bat handle[^]*?No motion\\? Tap the big button instead\\.',
        'Tap the big button when the ball reaches the plate. Early pulls it to the left, late goes to the right.',
      ],
      ['Swing when it reaches you!', 'Let go when it reaches you!'],
    ],
  },
  tvbox: {},
  tvflick: {
    words: [
      ['A penalty shootout on the TV\\.', 'A penalty shootout.'],
      ['Watch the TV!', 'Watch the kick!'],
    ],
  },
  tvqb: { crop: 1, middle: 1440 },
  retrosoccer: {
    words: [
      [
        'The match is on the TV\\. Your phone is the controller\\.',
        'The match plays in the picture. The buttons are next to it.',
      ],
    ],
    pre: ['retrobowl'],
    ovl: 1,
    pad: 0.45,
    minw: 1100,
  },
  tvsnow: {},
  tvclue: { wide: 1, crop: 1, pad: 0.5, minw: 900 },
  mystery: { wide: 1, n: 4, fbox: { sel: '.mymap', max: 0.36 } },
  tvlife: { wide: 1, crop: 1, pad: 0.45, minw: 900 },
  tvcandy: {},
  tvsorry: { wide: 1, focus: [0, 0, 1140, 1080], boardOnly: 1 },
  tvc4: { wide: 1, once: { tv: '.c4', map: [['.c4c > *', '.c4']] }, words: [[',? on your phone', '']] },
  tvttt: { wide: 1, slim: ['play', 'won'], words: [[',? on your phone', '']] },
  tvuttt: { wide: 1, slim: ['play', 'won'], words: [[',? on your phone', '']] },
  tvrps: {
    wide: 1,
    words: [
      ['look at the TV!', 'watch the picture!'],
      ['pick on your phone', 'pick your hand'],
    ],
  },
  tvmanc: {
    wide: 1,
    once: { tv: '.mc', map: [['.mcp > *', '.mc > i:not(.store):nth-child(-n+11)']] },
    words: [
      ['Watch the seeds on the TV', 'Watch the seeds drop'],
      [',? on your phone', ''],
    ],
  },
  tvws: { wide: 1 },
  tvwho: { wide: 1, words: [['is answering on their phone', 'is answering']] },
  tvbingo: { words: [['The TV calls the balls\\.', 'Listen for your numbers and mark them.']], wide: 1 },
  tvfish: { wide: 1 },
  tvdom: { wide: 1 },
  tvhang: { wide: 1 },
  tvsea: {
    words: [
      [
        "Everyone hides a fleet\\. Each volley you pick 3 shots on anyone's sea\\. Last fleet afloat wins\\.",
        'Hide your fleet, then take turns firing 3 shots. Last fleet afloat wins.',
      ],
      ['About 10 minutes with 5 players\\.', 'A quick game.'],
      ['About 15 minutes with 5 players\\.', 'The classic size.'],
      ['A long game: 25 minutes or more with 5 players\\.', 'A long game.'],
    ],
    wide: 1,
  },
  tanks: { wide: 1 },
  draw: {
    slim: ['draw', 'collect'],
    n: 4,
    pad: 0.5,
    words: [
      ['Watch the TV while the others finish', 'The others are still drawing'],
      ['[Ww]atch the TV', 'Watch above'],
      ['Look at the drawing on the TV', 'Look at the drawing above'],
    ],
  },
  tvdg: {
    wide: 1,
    coop: 1,
    words: [
      ['spell it on your phone', 'spell it below'],
      ['No peeking at their phone!', 'Watch it appear in the picture!'],
      ['Look at the TV', 'Watch the picture'],
    ],
  },
};
/* Air Hockey + Cup Pong on one phone */ Object.assign(window.TV3D_MAP, {
  tvhockey: ['shop-looks', 'swingkit', 'gn3dgames', 'tvhockey'],
  tvcup: ['shop-looks', 'swingkit', 'gn3dgames', 'tvcup'],
});
Object.assign(window.TV3D_TVA, { tvhockey: ['say'], tvcup: [] });
Object.assign(window.TV3D_CFG, { tvhockey: { wide: 1, pad: 0.5, middle: 1360 }, tvcup: { wide: 1, pad: 0.42 } });
(function (C) {
  C.tvcorn = Object.assign({}, C.tvcorn, { pad: 0.4 });
  C.tvflick = Object.assign({}, C.tvflick, { focus: [0, 0, 1286, 1420], pad: 0.36, tabletPad: 0.31, boardOnly: 1 });
  C.tvsnow = Object.assign({}, C.tvsnow, {
    pad: 0.5,
    wide: 1,
    focus: [60, 0, 1800, 1080],
    words: ((C.tvsnow || {}).words || []).concat([['Swing your phone to throw', 'Hold the big button to throw']]),
  });
})(window.TV3D_CFG);
/* Chimney Drop + Snowman Stack on one phone */ Object.assign(window.TV3D_MAP, {
  chimney: ['snowman', 'ornament', 'chimney', 'xmas', 'swingkit', 'gn3dgames'],
  snowman: ['snowman', 'ornament', 'chimney', 'xmas', 'swingkit', 'gn3dgames'],
});
Object.assign(window.TV3D_TVA, { chimney: ['end', 'score'], snowman: ['end', 'score'] });
Object.assign(window.TV3D_CFG, { chimney: {}, snowman: {} });
/* Retro Bowl on one phone */ Object.assign(window.TV3D_MAP, { retrobowl: ['gn3dgames', 'rbengine', 'retrobowl'] });
Object.assign(window.TV3D_TVA, { retrobowl: ['st'] });
Object.assign(window.TV3D_CFG, { retrobowl: { ovl: 1, pad: 0.45, minw: 1100 } });
/* Ornament Toss on one phone */ Object.assign(window.TV3D_MAP, {
  ornament: ['snowman', 'ornament', 'chimney', 'xmas', 'swingkit', 'gn3dgames'],
});
Object.assign(window.TV3D_TVA, { ornament: ['end', 'score'] });
Object.assign(window.TV3D_CFG, { ornament: { pad: 0.42 } });
(C => {
  for (const k of ['chimney', 'snowman']) C[k] = Object.assign({}, C[k], { wide: 1, once: 1, pad: 0.34 });
  const f = () => {
    let k = '';
    try {
      k = new URLSearchParams(window.TV3DQ || location.search).get('g') || '';
    } catch (error) {
      report(error);
    }
    if (!C[k] || !/^(chimney|snowman)$/.test(k)) return;
    const e = document.createElement('style');
    e.textContent =
      'html.tvwide:not(.big) #tvwrap{background:linear-gradient(180deg,#0B1440 0,#101B52 34%,#24397E 50%,#DCE7F7 50.1%,#C9D8F0 100%)!important}';
    document.head.appendChild(e);
  };
  f();
})(window.TV3D_CFG);
Object.assign(window.TV3D_CFG, {
  tvcandy: { words: [['Draw cards on your phone and', 'Draw cards and']] },
  tvrps: {
    wide: 1,
    words: [
      ['look at the TV!', 'watch the picture!'],
      ['pick on your phone', 'pick your hand'],
    ],
    fbox: { sel: '.rps,.dumsg' },
  },
  tvws: { wide: 1, fbox: { sel: '.pzpl', m: 8 } },
  tvwho: {
    wide: 1,
    words: [['is answering on their phone', 'is answering']],
    fbox: { sel: '.gwb .gwfr,.gwb .gwwho', m: 14 },
  },
  tvbingo: {
    words: [['The TV calls the balls\\.', 'Listen for your numbers and mark them.']],
    wide: 1,
    fbox: { sel: '.bgboard,.bgppl .bgpc', ph: ['ready', 'call'], m: 14, max: 0.25 },
  },
  tvfish: {
    wide: 1,
    boardOnly: [0, 0, 1360, 1080],
    fbox: { sel: '.gqmsg,.gqpond,.gqside' },
    words: [[',? on your phone', '']],
  },
  tvdom: { wide: 1, tall: 1, fbox: { sel: '.dmrow', m: 34, b: 120 }, words: [[',? on your phone', '']] },
  tvhang: { wide: 1, fbox: { sel: '.hgsky,.hgcat,.hgword,.hgmsg,.hgused,.hgside' }, words: [[',? on your phone', '']] },
  tvsea: {
    words: [
      [
        "Everyone hides a fleet\\. Each volley you pick 3 shots on anyone's sea\\. Last fleet afloat wins\\.",
        'Hide your fleet, then take turns firing 3 shots. Last fleet afloat wins.',
      ],
      ['About 10 minutes with 5 players\\.', 'A quick game.'],
      ['About 15 minutes with 5 players\\.', 'The classic size.'],
      ['A long game: 25 minutes or more with 5 players\\.', 'A long game.'],
      [',? on your phone', ''],
    ],
    wide: 1,
    fbox: { sel: '.seban,.secard', sels: { place: ['.seban', 150] } },
  },
  tvdg: {
    wide: 1,
    coop: 1,
    words: [
      ['spell it on your phone', 'spell it below'],
      ['No peeking at their phone!', 'Watch it appear in the picture!'],
      ['Look at the TV', 'Watch the picture'],
    ],
    slim: ['pick', 'draw'],
    fbox: { sel: '.paper', ph: ['guess', 'result'] },
  },
});
(C => {
  C.tvcup = Object.assign({}, C.tvcup, { focus: [150, 0, 1090, 1300], pad: 0.44 });
})(window.TV3D_CFG);
(C => {
  const small = Math.max(innerHeight, innerWidth) < 720; // the board leaves room for the line that says what to do
  C.tvmanc = Object.assign({}, C.tvmanc, small ? { pad: 0.34, cap: 0.65 } : { pad: 0.27, cap: 0.72 });
})(window.TV3D_CFG);
(C => {
  C.tvhang = Object.assign({}, C.tvhang, { slim: ['play'] });
  C.tvcup = Object.assign({}, C.tvcup, { slim: ['aim', 'fly'], slimMe: 'shooter' });
})(window.TV3D_CFG);
(C => {
  C.retrosoccer = Object.assign({}, C.retrosoccer, { pad: 0.37, minw: 950 });
})(window.TV3D_CFG);
/* Sled Race on one phone (only your half is drawn: sports-dec21 sled-extras) */ Object.assign(window.TV3D_MAP, {
  sled: ['sled', 'snowman', 'ornament', 'chimney', 'xmas', 'swingkit', 'gn3dgames'],
});
Object.assign(window.TV3D_TVA, { sled: ['end', 'score'] });
Object.assign(window.TV3D_CFG, { sled: { focus: [0, 0, 960, 1080], pad: 0.36, snug: 1, keysBeside: 1 } });
if (/g=sled/.test(window.TV3DQ || location.search)) {
  const s = document.createElement('style');
  s.textContent =
    'html.focus #t3x{left:10px!important;right:auto!important;top:calc(19vw + 10px)!important;bottom:auto!important}';
  document.head.appendChild(s);
  // behind the app's sheet: the 3D world's tools are fetched already
  if (/wait=1/.test(window.TV3DQ || location.search)) addEventListener('load', () => window.Sled3D?.warm());
}
Object.entries({ tvbowl: 0.46, tvcorn: 0.5, tvbox: 0.42 }).forEach(([key, shortPad]) => {
  Object.assign((window.TV3D_CFG[key] ??= {}), { shortPad });
});
/* Darts on one phone */ Object.assign(window.TV3D_MAP, {
  tvdarts: ['shop-looks', 'swingkit', 'gn3dgames', 'tvdarts'],
});
Object.assign(window.TV3D_TVA, { tvdarts: ['say'] });
Object.assign(window.TV3D_CFG, { tvdarts: { pad: 0.45 } });

Object.assign(window.TV3D_CFG, {
  tvcandy: {
    wide: 1,
    crop: 1,
    pad: 0.42,
    minw: 900,
    still: 1,
    words: [
      ['Draw (cards|a card) on your phone and', 'Draw $1 and'],
      ['Draw a card on your phone', 'Draw a card'],
      [' starts the game on their phone', ' starts the game'],
    ],
  },
});
/* one phone = no "on your phone" */ (function (C) {
  const w = [
    [': can reach.*$', ''],
    [' ON YOUR PHONE', ''],
    [' a number on their phone', ' a number'],
    ['pick on your phone', 'pick below'],
    ['Everyone pick a number on your phone', 'Pick a number'],
    [': college or career\\? Pick on your phone', ': college or career?'],
    ['Pick on your phone', 'Pick below'],
    [',? on your phone', ''],
  ];
  ['tvclue', 'tvlife'].forEach(k => {
    C[k] = Object.assign({}, C[k], { words: ((C[k] && C[k].words) || []).concat(w) });
  });
})(window.TV3D_CFG);
(() => {
  const C = window.TV3D_CFG || {},
    add = (k, a, b) => {
      const c = C[k];
      if (c) (c.words = c.words || []).push([a, b]);
    };
  add('tvcorn', 'line up on your phone, then hold the big button and toss', 'swipe up to toss');
  add('tvbowl', 'Line up on your phone, then hold the big button, swing and let go', 'Hold and swipe up to bowl');
  add('tvwho', 'Ask on your phone', 'Ask below');
  add('tvskee', 'Hold the big button and roll the ball', 'Swipe up to roll');
  add('tvdarts', 'Aim on your phone, then hold the big button and throw', 'Aim, then swipe up to throw');
  add(
    'tvdarts',
    'Hold the big button and flick your phone forward like a dart, then let go\\.',
    'Hold the big button and swipe up to throw.',
  );
  add(
    'tvderby',
    'Swing your phone like a bat when the ball reaches the plate\\.',
    'Hold the big button, then let go to swing when the ball reaches the plate.',
  );
  add('tvbox', 'Your phone is your gloves: tap', 'Tap');
  add('tvbox', 'Tilt or tap the arrows', 'Tap the arrows');
  add(
    'tvsnow',
    'Hold the big button and throw your phone hand forward',
    'Hold the big button to wind up, let go to throw',
  );
  add('ornament', 'Swipe up on your phone to toss', 'Swipe up to toss');
  add('chimney', 'Tap your phone to drop', 'Tap to drop');
})();
(C => {
  for (const [k, f] of [
    ['tvcup', [20, 0, 1180, 1080]],
    ['tvhockey', [230, 0, 1460, 1080]],
  ])
    if (C[k]) C[k] = Object.assign({}, C[k], { focus: f });
})(window.TV3D_CFG || {});
(T => {
  const add = (k, a) => {
    if (T[k]) T[k] = [...new Set(T[k].concat(a))];
  };
  add('tvhockey', ['goal', 'stats']);
  add('retrosoccer', ['score', 'say', 'end']);
  add('retrobowl', ['score', 'say', 'end']);
  add('tanks', ['say', 'end']);
})(window.TV3D_TVA || {});
(C => {
  if (C.tvdarts)
    C.tvdarts = Object.assign({}, C.tvdarts, {
      /* sp49 full picture */ words: (C.tvdarts.words || []).concat([
        ['Race to exactly zero\\. Under zero is a bust\\.', 'Race to exactly zero, never below.'],
        [
          'Hold the green button and flick your phone forward like a dart, then let go',
          'Hold the big button and swipe up, then let go',
        ],
        ['Aim on your phone, then hold', 'Aim, then hold'],
      ]),
    });
})(window.TV3D_CFG || {});
/* sp36-snow: held upright the yard is a tall picture behind your own player, not a small wide one */ (C => {
  if (C.tvsnow) {
    const o = Object.assign({}, C.tvsnow, { pad: 0.46 });
    delete o.wide;
    delete o.focus;
    C.tvsnow = o;
  }
})(window.TV3D_CFG || {});
/* sports whose 3D picture fills any shape: on a phone held sideways they use the whole height */
for (const k of ['tvbowl', 'tvcorn', 'tvskee', 'tvarch', 'tvderby', 'tvbox', 'tvdarts', 'tvsnow'])
  window.TV3D_CFG[k] = Object.assign({}, window.TV3D_CFG[k], { tall: 1 });
/* held sideways, the picture is as high as the phone: these draw themselves for any shape (tall) or leave the pad less room (side) */
for (const [key, more] of Object.entries({
  chimney: { side: 0.24, tall: 1 },
  snowman: { side: 0.24, tall: 1 },
  ornament: { side: 0.27, sideMin: 205, tall: 1 },
  tanks: { side: 0.32, tall: 1 },
  tvrps: { side: 0.3, tall: 1 },
  tvhang: { boardOnly: [30, 0, 1480, 1080] },
  tvclue: { tall: 1 },
  tvlife: { side: 0.34, tall: 1 },
  sled: { tall: 1 },
}))
  window.TV3D_CFG[key] = Object.assign({}, window.TV3D_CFG[key], more);
