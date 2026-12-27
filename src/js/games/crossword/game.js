/* CO-OP CROSSWORD (themed criss-cross, filled in together; your letters in your color) */
const XW_PACKS = [
  [
    'Date Night',
    [
      ['MOVIE', "Popcorn's favorite place to be watched"],
      ['DINNER', 'Evening meal for two'],
      ['CANDLE', 'Gives a romantic glow'],
      ['DESSERT', 'Sweet end to a meal'],
      ['WINE', 'Red or white, poured in a glass'],
      ['DANCE', 'Move to the music together'],
      ['ROSES', 'Red flowers with thorns'],
      ['PASTA', 'Spaghetti or penne'],
      ['BLANKET', 'Cozy thing for the couch'],
      ['KISS', 'Goodnight smooch'],
    ],
  ],
  [
    'Breakfast',
    [
      ['PANCAKE', 'Stack it and add syrup'],
      ['BACON', 'Crispy strips from a pig'],
      ['COFFEE', 'Morning cup of joe'],
      ['TOAST', "Bread that's been browned"],
      ['WAFFLE', 'Has little squares for syrup'],
      ['EGGS', 'Scrambled or sunny side up'],
      ['JUICE', 'Orange drink in a glass'],
      ['CEREAL', 'Poured into a bowl with milk'],
      ['BAGEL', 'Round bread with a hole'],
      ['MUFFIN', 'Blueberry ___'],
    ],
  ],
  [
    'Beach Day',
    [
      ['SAND', 'What a castle is built from'],
      ['WAVES', 'They crash on the shore'],
      ['TOWEL', 'Dry off after a swim'],
      ['SUNSCREEN', 'Lotion that stops a burn'],
      ['SHELL', 'Hold it to your ear to hear the sea'],
      ['OCEAN', 'The big blue water'],
      ['SEAGULL', 'Bird that steals your fries'],
      ['BIKINI', 'Two-piece swimsuit'],
      ['COOLER', 'Keeps the drinks cold'],
      ['TAN', 'Sun-kissed skin color'],
    ],
  ],
  [
    'Christmas',
    [
      ['SANTA', 'Man in the red suit'],
      ['REINDEER', 'Rudolph is one'],
      ['TINSEL', 'Shiny strands on the tree'],
      ['COOKIES', 'Left out with milk'],
      ['STOCKING', 'Hung by the chimney'],
      ['SLEIGH', "Santa's ride"],
      ['ELF', "Santa's little helper"],
      ['WREATH', 'Ring of greens on the door'],
      ['GIFTS', "What's under the tree"],
      ['SNOWMAN', 'Frosty is one'],
    ],
  ],
  [
    'Pets',
    [
      ['PUPPY', 'Baby dog'],
      ['KITTEN', 'Baby cat'],
      ['LEASH', 'Clip it on for a walk'],
      ['TREAT', 'Reward for a good boy'],
      ['BARK', 'Woof sound'],
      ['PURR', 'Happy cat rumble'],
      ['FETCH', 'Throw the ball and bring it back'],
      ['COLLAR', "Goes around a pet's neck"],
      ['HAMSTER', 'Runs on a little wheel'],
      ['TAIL', 'It wags when happy'],
    ],
  ],
  [
    'Movie Night',
    [
      ['POPCORN', 'Buttery snack for a film'],
      ['COUCH', 'Where you sit to watch'],
      ['REMOTE', 'Always lost in the cushions'],
      ['SEQUEL', 'Part two'],
      ['TRAILER', 'Preview before the film'],
      ['HORROR', 'Scary kind of movie'],
      ['COMEDY', 'Funny kind of movie'],
      ['SNACKS', 'Candy and chips'],
      ['CREDITS', 'Names at the end'],
      ['TICKET', 'Buy one at the theater'],
    ],
  ],
  [
    'Home',
    [
      ['KITCHEN', 'Room with the stove'],
      ['PILLOW', 'Rest your head on it'],
      ['CARPET', 'Soft floor covering'],
      ['LAMP', 'Turn it on to read'],
      ['SOFA', 'Another word for couch'],
      ['MIRROR', 'See yourself in it'],
      ['GARDEN', 'Grows flowers and veggies'],
      ['DOOR', 'Knock on it'],
      ['SHOWER', 'Rinse off in it'],
      ['ATTIC', 'Room under the roof'],
    ],
  ],
  [
    'Travel',
    [
      ['PASSPORT', 'Needed for a trip abroad'],
      ['LUGGAGE', 'Bags for a trip'],
      ['HOTEL', 'Place to sleep on vacation'],
      ['PLANE', 'It takes off from a runway'],
      ['MAP', 'Shows the way'],
      ['BEACH', 'Sandy spot by the sea'],
      ['CAMERA', 'Takes vacation photos'],
      ['ROADTRIP', 'Long drive with snacks'],
      ['TICKET', 'Boarding pass, kind of'],
      ['ISLAND', 'Land with water all around'],
    ],
  ],
  [
    'Games',
    [
      ['DICE', 'Roll them'],
      ['CARDS', 'Shuffle the deck'],
      ['BOARD', 'Monopoly comes on one'],
      ['WINNER', 'Who gets the crown'],
      ['PUZZLE', 'Fit the pieces'],
      ['CHESS', 'Game with a king and queen'],
      ['TURN', 'Your ___!'],
      ['SCORE', 'Keep track of points'],
      ['RIVAL', 'Your favorite opponent'],
      ['TEAM', 'Players on the same side'],
    ],
  ],
  [
    'Halloween',
    [
      ['PUMPKIN', 'Carve a face in it'],
      ['GHOST', 'Says boo'],
      ['CANDY', 'Trick or treat prize'],
      ['WITCH', 'Rides a broom'],
      ['COSTUME', 'What you dress up in'],
      ['SPIDER', 'Has eight legs'],
      ['BAT', 'Flies at night'],
      ['SKELETON', 'All bones'],
      ['MOON', 'Full one on a spooky night'],
      ['CAT', 'Black one is bad luck'],
    ],
  ],
  [
    'Kitchen',
    [
      ['SPOON', 'Stir with it'],
      ['OVEN', 'Bake in it'],
      ['FORK', 'Has prongs'],
      ['PLATE', 'Food goes on it'],
      ['KNIFE', 'Cuts things'],
      ['BLENDER', 'Makes smoothies'],
      ['TOASTER', 'Pops up bread'],
      ['FRIDGE', 'Keeps food cold'],
      ['SPATULA', 'Flips pancakes'],
      ['KETTLE', 'Whistles when the water boils'],
    ],
  ],
  [
    'Weather',
    [
      ['RAIN', 'Water from the clouds'],
      ['SNOW', 'Cold white flakes'],
      ['THUNDER', 'Boom after lightning'],
      ['CLOUD', 'Fluffy thing in the sky'],
      ['RAINBOW', 'Colors after a storm'],
      ['WIND', 'It blows'],
      ['SUNNY', 'Bright day'],
      ['STORM', 'Wild weather'],
      ['FOG', 'Hard to see through'],
      ['HURRICANE', "Florida's big storm"],
    ],
  ],
];
const XW_MINI = [
    ['##POT', 'PROVE', 'LOSES', 'ALERT', 'YES##'],
    ['#STAR', '#CAGE', 'HOPED', 'OPEN#', 'WEST#'],
    ['VAST#', 'ARCH#', 'TEARS', '#AREA', '#SEED'],
    ['BOTH#', 'ECHO#', 'DEEMS', '#AREA', '#NEST'],
    ['##JAM', 'SCORE', 'TAKES', 'AREAS', 'YES##'],
    ['DID##', 'ADOPT', 'FLOOR', 'TERSE', '##SEE'],
    ['##LOG', 'SCENE', 'WOMEN', 'AROSE', 'PEN##'],
    ['HALT#', 'AREA#', 'SIGNS', '#SAKE', '#ELSE'],
    ['##WEE', 'STRAY', 'ARISE', 'NESTS', 'GET##'],
    ['ARMS#', 'ROOT#', 'CURES', '#TAME', '#ELSE'],
    ['#PURE', '#AREA', 'SUGAR', 'USED#', 'MESS#'],
    ['#EASE', '#AWAY', 'STALE', 'HERE#', 'ENDS#'],
    ['##CAP', 'WHOLE', 'REUSE', 'ERROR', 'NET##'],
    ['#SLIP', '#WADE', 'SOBER', 'AREA#', 'WELL#'],
    ['##HIS', 'SHADE', 'NOBLE', 'ALIEN', 'GET##'],
    ['LIMB#', 'AREA#', 'BADLY', '#TILE', '#EAST'],
    ['#DEAF', '#RAGE', 'NOTED', 'EVEN#', 'WENT#'],
    ['#ARCH', '#ROLE', 'SOLAR', 'USES#', 'MESS#'],
    ['#SHOT', 'SHAPE', 'EATEN', 'AMEND', 'LESS#'],
    ['#GUTS', 'METRO', 'UNTIL', 'CREED', 'HERD#'],
    ['YAWN#', 'ECHO#', 'STAIR', '#ELSE', '#DEED'],
    ['#AWAY', '#SOLE', 'LIMIT', 'IDEA#', 'TENS#'],
  ],
  XW_CL = {
    ACTED: 'Played a part',
    ADOPT: 'Bring home a shelter pet',
    AGENT: 'Secret ___ (spy)',
    ALERT: 'Wide awake',
    ALIAS: 'Fake name',
    ALIEN: 'E.T., for one',
    ALSO: 'In addition',
    AMEND: 'Change, as a rule',
    ARC: "Rainbow's shape",
    ARCH: 'Curved doorway',
    AREA: 'Length times width',
    AREAS: 'Zones',
    ARISE: 'Get up',
    ARMS: 'Hug givers',
    AROSE: 'Got out of bed',
    ASIDE: 'Off to one side',
    AWARD: 'Trophy or medal',
    AWAY: 'Not home',
    BADLY: 'Not well at all',
    BALLS: 'Bowling or beach items',
    BED: 'Where you sleep',
    BOTH: 'The two together',
    CAGE: "Bird's home",
    CAP: 'Baseball hat',
    CARE: 'Look after',
    CLASS: 'School period',
    CORE: 'Apple center',
    COURT: 'Tennis surface',
    CREED: 'Set of beliefs',
    CURES: 'Makes better',
    DAFT: 'Silly',
    DEAF: "Can't hear",
    DEED: 'Good ___ (kind act)',
    DEEMS: 'Judges to be',
    DID: 'Finished, as a chore',
    DOORS: 'They open and close',
    DROVE: 'Took the car',
    EAR: 'Corn ___',
    EASE: 'Comfort',
    EAST: 'Where the sun rises',
    EATEN: 'All gone, like a snack',
    ECHO: 'Sound that comes back',
    ELSE: 'Or ___!',
    ENDS: 'Finishes',
    ERROR: 'Oops!',
    EVEN: 'Like 2, 4 or 6',
    EYE: 'Wink maker',
    EYES: 'Lavi has one green one',
    FED: 'Gave dinner to',
    FLOOR: 'Place to sit in a pinch',
    GENE: 'DNA piece',
    GENRE: 'Rom-com or horror',
    GET: 'Receive',
    GUTS: 'Courage',
    HABIT: 'Thing you do daily',
    HALT: 'Stop!',
    HAS: 'Owns',
    HATES: "Can't stand",
    HER: 'Not him',
    HERD: 'Group of cows',
    HERE: 'Not there',
    HIS: 'Not hers',
    HOLE: 'Golf cup',
    HOMES: 'Houses',
    HOPED: 'Wished',
    HOW: '___ are you?',
    IDEA: 'Light bulb moment',
    IDEAL: 'Perfect',
    IDLE: 'Doing nothing',
    IRATE: 'Very mad',
    JAM: 'Toast topper',
    JOKES: 'Knock-knock ones',
    LAB: 'Science room, for short',
    LABEL: 'Name tag',
    LEGAL: 'Allowed by law',
    LEMON: 'Sour fruit',
    LESS: 'Not more',
    LIMB: 'Tree branch',
    LIMIT: 'Speed ___',
    LIT: 'Like candles on a cake',
    LOG: 'Fireplace piece',
    LOSES: "Doesn't win",
    MEDIA: 'News outlets',
    MESS: 'Sticky situation',
    METRO: 'City train',
    MORAL: 'Lesson of a story',
    MUCH: 'A lot',
    NEST: "Bird's home",
    NESTS: 'Bird homes',
    NET: 'Soccer goal part',
    NEW: 'Never used',
    NOBLE: 'Like a king or queen',
    NOISE: 'Racket',
    NOTED: 'Wrote down',
    OCEAN: 'The Atlantic, for one',
    ONES: 'Dollar bills',
    OPEN: 'Not closed',
    OPENS: 'Unlocks',
    OVER: 'Finished',
    PAUSE: 'Stop for a sec',
    PEER: 'Look closely',
    PEN: 'Writing tool',
    PER: 'Each',
    PLAY: 'Game night activity',
    POSE: 'Strike a ___',
    POSES: 'Smiles for photos',
    POT: 'Soup holder',
    PROVE: "Show it's true",
    PURE: 'Clean and clear',
    RAGE: 'Fury',
    READS: 'Turns pages',
    RED: 'Stop sign color',
    REUSE: 'Use again',
    ROLE: 'Part in a movie',
    ROLES: 'Parts in a play',
    ROOT: "Tree's underground part",
    ROUTE: 'Way to go',
    SAD: 'Blue',
    SAKE: 'For goodness ___!',
    SALES: 'Black Friday events',
    SANG: 'Did karaoke',
    SAT: 'Took a seat',
    SAW: 'Spotted',
    SCARE: 'Jump out and say boo',
    SCENE: 'Part of a movie',
    SCOPE: 'Mouthwash brand',
    SCORE: 'Points total',
    SEAL: 'Barking sea animal',
    SEE: 'Look at',
    SEED: 'It grows into a plant',
    SEEN: 'Spotted',
    SHADE: 'Spot under a tree',
    SHAME: 'What a ___!',
    SHAPE: 'Circle or square',
    SHE: 'Not he',
    SHOT: 'Basketball try',
    SIGNS: 'Traffic ___',
    SLIP: 'Banana peel accident',
    SNAG: 'Catch',
    SOBER: 'Serious',
    SOLAR: '___ panel',
    SOLD: 'Gone at auction',
    SOLE: 'Bottom of a shoe',
    STAIR: 'Step',
    STALE: 'Not fresh, like old bread',
    STAR: 'Twinkle twinkle one',
    STAY: 'Sit, ___, good dog',
    STEMS: 'Flower stalks',
    STRAY: 'Lost cat',
    SUGAR: 'Sweet stuff',
    SUM: 'Total',
    SWAP: 'Trade',
    SWORE: 'Promised',
    TAKES: 'Grabs',
    TAME: 'Not wild',
    TANKS: 'Fish homes',
    TAPES: 'Old cassettes',
    TEARS: 'Crying drops',
    TEND: 'Take care of',
    TENS: 'Ten-dollar bills',
    TERSE: 'Short and blunt',
    TEST: 'Quiz',
    THERE: 'Not here',
    THREE: 'Number of little pigs',
    TILE: 'Bathroom floor square',
    TREE: 'Christmas ___',
    TRIED: 'Gave it a shot',
    UNTIL: 'Up to the time',
    URGES: 'Cravings',
    USED: 'Secondhand',
    USES: 'Puts to work',
    UTTER: 'Say',
    VAST: 'Huge',
    VAT: 'Big tub',
    WADE: 'Walk in shallow water',
    WEE: 'Tiny',
    WELL: 'Wishing ___',
    WENT: 'Left',
    WEST: 'Where the sun sets',
    WHALE: 'Biggest sea animal',
    WHOLE: 'All of it',
    WOMEN: 'Ladies',
    WREN: 'Little songbird',
    WRIST: 'Where a watch goes',
    YAWN: 'Sleepy sign',
    YES: 'Not no',
    YET: 'So far',
  };
function xwMini(seed) {
  const rows = XW_MINI[seed % XW_MINI.length],
    R = rows.length,
    Cn = rows[0].length,
    sol = {},
    words = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) if (rows[r][c] !== '#') sol[r * Cn + c] = rows[r][c];
  for (let r = 0; r < R; r++) {
    let c = 0;
    while (c < Cn) {
      if (rows[r][c] === '#') {
        c++;
        continue;
      }
      const s = c;
      while (c < Cn && rows[r][c] !== '#') c++;
      if (c - s >= 2) {
        const w = rows[r].slice(s, c);
        words.push({ w, cl: XW_CL[w] || w, r, c: s, d: 0 });
      }
    }
  }
  for (let c = 0; c < Cn; c++) {
    let r = 0;
    while (r < R) {
      if (rows[r][c] === '#') {
        r++;
        continue;
      }
      const s = r;
      let w = '';
      while (r < R && rows[r][c] !== '#') {
        w += rows[r][c];
        r++;
      }
      if (w.length >= 2) words.push({ w, cl: XW_CL[w] || w, r: s, c, d: 1 });
    }
  }
  const starts = {};
  words.forEach(w => (starts[w.r * Cn + w.c] = 1));
  let n = 0;
  const num = {};
  Object.keys(sol)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach(i => {
      if (starts[i]) num[i] = ++n;
    });
  words.forEach(w => (w.n = num[w.r * Cn + w.c]));
  return { theme: 'The Mini', rows: R, cols: Cn, sol, words };
}
function xwBuild(seed, mini) {
  if (mini) return xwMini(seed);
  const rnd = arcRng(seed),
    pk = XW_PACKS[Math.floor(rnd() * XW_PACKS.length)],
    ws = pk[1]
      .slice()
      .sort(() => rnd() - 0.5)
      .slice(0, 9)
      .sort((a, b) => b[0].length - a[0].length);
  const N = 13,
    grid = {},
    placed = [],
    at = (r, c) => grid[r + ',' + c];
  const fits = (w, r, c, d) => {
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const rr = r + (d ? i : 0),
        cc = c + (d ? 0 : i);
      if (rr < 0 || cc < 0 || rr >= N || cc >= N) return -1;
      const g = at(rr, cc);
      if (g && g !== w[i]) return -1;
      if (g) cross++;
      else {
        /* no side-by-side neighbors */ const n1 = d ? at(rr, cc - 1) : at(rr - 1, cc),
          n2 = d ? at(rr, cc + 1) : at(rr + 1, cc);
        if (n1 || n2) return -1;
      }
    }
    const b = d ? at(r - 1, c) : at(r, c - 1),
      e = d ? at(r + w.length, c) : at(r, c + w.length);
    if (b || e) return -1;
    return cross;
  };
  const put = (w, cl, r, c, d) => {
    for (let i = 0; i < w.length; i++) grid[r + (d ? i : 0) + ',' + (c + (d ? 0 : i))] = w[i];
    placed.push({ w, cl, r, c, d });
  };
  put(ws[0][0], ws[0][1], 6, Math.floor((N - ws[0][0].length) / 2), 0);
  for (const [w, cl] of ws.slice(1)) {
    let best = null;
    for (const p of placed)
      for (let i = 0; i < p.w.length; i++)
        for (let j = 0; j < w.length; j++) {
          if (p.w[i] !== w[j]) continue;
          const d = p.d ? 0 : 1,
            r = p.d ? p.r + i : p.r - j,
            c = p.d ? p.c - j : p.c + i;
          const f = fits(w, r, c, d);
          if (f > 0 && (!best || f > best.f || (f === best.f && rnd() < 0.3))) best = { r, c, d, f };
        }
    if (best) put(w, cl, best.r, best.c, best.d);
  }
  /* crop to the used area */ let r0 = N,
    c0 = N,
    r1 = 0,
    c1 = 0;
  Object.keys(grid).forEach(k => {
    const [r, c] = k.split(',').map(Number);
    r0 = Math.min(r0, r);
    c0 = Math.min(c0, c);
    r1 = Math.max(r1, r);
    c1 = Math.max(c1, c);
  });
  const rows = r1 - r0 + 1,
    cols = c1 - c0 + 1,
    sol = {};
  Object.entries(grid).forEach(([k, v]) => {
    const [r, c] = k.split(',').map(Number);
    sol[(r - r0) * cols + (c - c0)] = v;
  });
  const words = placed.map(p => ({ ...p, r: p.r - r0, c: p.c - c0 }));
  /* numbering like a real crossword */ const starts = {};
  words.forEach(w => {
    const i = w.r * cols + w.c;
    starts[i] = 1;
  });
  let n = 0;
  const num = {};
  Object.keys(sol)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach(i => {
      if (starts[i]) num[i] = ++n;
    });
  words.forEach(w => (w.n = num[w.r * cols + w.c]));
  return { theme: pk[0], rows, cols, sol, words };
}
function xwCells(w, cols) {
  return Array.from({ length: w.w.length }, (_, i) => (w.r + (w.d ? i : 0)) * cols + w.c + (w.d ? 0 : i));
}
/* the word being filled in: the one tapped, or the first one that still has a gap */
function xwSelected(g, words, cols) {
  if (ui.g.xwSel && ui.g.xwSel.id === g.id) return ui.g.xwSel;
  const w = Math.max(0, words.findIndex(x => xwCells(x, cols).some(i => !g['x' + i])));
  return (ui.g.xwSel = { id: g.id, w, k: xwGap(g, xwCells(words[w], cols), 0) });
}
/* the first empty square from place k on, else k itself */
function xwGap(g, cells, k) {
  const gap = cells.findIndex((i, n) => n >= k && !g['x' + i]);
  return gap < 0 ? Math.min(k, cells.length - 1) : gap;
}
/* the next (step 1) or previous (step -1) word, passing over full ones while any has a gap */
function xwStep(g, words, cols, from, step) {
  const open = words.map(w => xwCells(w, cols).some(i => !g['x' + i])),
    any = open.some((o, k) => o && k !== from);
  let w = from;
  do w = (w + step + words.length) % words.length;
  while (any && !open[w]);
  return { id: g.id, w, k: xwGap(g, xwCells(words[w], cols), 0) };
}
G.xword = {
  title: 'Crossword',
  blurb: 'One crossword, both of you filling it in. Your letters in your color.',
  async start() {
    await create(base('xword', { seed: Math.floor(Math.random() * 2147483646) + 1, t0: now(), mini: 1 }));
  },
  myMove: g => false,
  sub: g => {
    const P = xwBuild(g.seed, g.mini),
      filled = Object.keys(P.sol).filter(i => g['x' + i]).length;
    return `${P.theme} · ${filled} of ${Object.keys(P.sol).length} letters`;
  },
  view(g) {
    const P = xwBuild(g.seed, g.mini),
      { rows, cols, sol, words } = P,
      opp = other(me);
    const done = g.status === 'done',
      sel = done ? null : xwSelected(g, words, cols);
    this.at = sel;
    const cur = sel ? words[sel.w] : null,
      cells = cur ? xwCells(cur, cols) : [],
      bad = ui.g.xwBad && ui.g.xwBad.id === g.id ? ui.g.xwBad.set : new Set();
    let grid = '';
    const num = {};
    words.forEach(w => {
      num[w.r * cols + w.c] = w.n;
    });
    for (let i = 0; i < rows * cols; i++) {
      if (sol[i] == null) {
        grid += '<i class="xwb"></i>';
        continue;
      }
      const v = g['x' + i],
        own = v ? v.slice(1) : '';
      grid += `<button class="xwc${cells.includes(i) ? ' on' : ''}${sel && cells[sel.k] === i ? ' at' : ''}${own ? ' ' + own : ''}${bad.has(i) ? ' bad' : ''}${done ? ' ok' : ''}" style="--n:${Math.floor(i / cols) + (i % cols)}" data-act="xword-cell" data-i="${i}" ${done ? 'disabled' : ''}>${num[i] ? `<small>${num[i]}</small>` : ''}${v ? v[0] : ''}</button>`;
    }
    const clue = cur
      ? `<div class="xwclue"><button data-act="xword-step" data-by="-1" aria-label="Previous clue">‹</button><span><b>${cur.n} ${cur.d ? 'Down' : 'Across'}</b>${esc(cur.cl)}</span><button data-act="xword-step" data-by="1" aria-label="Next clue">›</button></div>`
      : '';
    const list = d =>
      words
        .map((w, k) =>
          w.d === d
            ? `<button class="xwli${sel && sel.w === k ? ' on' : ''}${xwCells(w, cols).every(i => g['x' + i]) ? ' fill' : ''}" data-act="xword-clue" data-w="${k}"><b>${w.n}</b> ${esc(w.cl)}</button>`
            : '',
        )
        .join('');
    const filled = Object.keys(sol).filter(i => g['x' + i]).length,
      tot = Object.keys(sol).length;
    const kb = done
      ? `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="xword-again">New crossword</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`
      : kbd('xword-k', () => ({}), { enter: 'xword-check', del: 'xword-del' }).replace('>ENTER<', '>CHECK<');
    const mine = Object.keys(sol).filter(i => (g['x' + i] || '').slice(1) === me).length,
      theirs = Object.keys(sol).filter(i => (g['x' + i] || '').slice(1) === opp).length;
    return `${head('Crossword')}<div class="tsc xwsc"><div class="thud">${tttAv(me, 'You', '', false, `<span class="bgnear">${mine} letters</span>`)}<div class="tmid"><span class="tcap ${done ? 'win' : ''}">${done ? 'SOLVED TOGETHER!' : esc(P.theme.toUpperCase())}</span><small class="tnote">${filled} of ${tot} letters${done && g.t1 ? ` · ${Math.round((g.t1 - g.t0) / 60000)} min` : ''}</small></div>${tttAv(opp, nm(opp), '', false, `<span class="bgnear">${theirs} letters</span>`)}</div>
      <div class="xwgrid" style="--c:${cols};--r:${rows}">${grid}</div>${done ? '' : clue}${done ? '' : `<details class="xwall"><summary>All clues</summary><div><h4>Across</h4>${list(0)}<h4>Down</h4>${list(1)}</div></details>`}<div class="wgw xwkb">${kb}</div></div>`;
  },
  after(g) {
    wgRmToast(g);
    const sc = document.querySelector('#view .tsc.xwsc');
    if (sc) {
      const vv = window.visualViewport,
        vh = vv ? vv.height : innerHeight,
        top = sc.getBoundingClientRect().top,
        pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
      sc.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
    }
    const P = xwBuild(g.seed, g.mini);
    const open = Object.keys(P.sol).some(i => !g['x' + i]);
    if (open) ui.g.xwFull = 0;
    else if (g.status === 'active' && ui.g.xwFull !== g.id && Object.entries(P.sol).some(([i, l]) => g['x' + i][0] !== l)) {
      ui.g.xwFull = g.id;
      toast('So close! Tap Check to see which letters to fix');
    }
    if (g.status === 'active' && Object.entries(P.sol).every(([i, l]) => (g['x' + i] || '')[0] === l) && !ui.g.xwFin) {
      ui.g.xwFin = 1;
      try {
        gnConfetti(80);
        gnSfx('win');
      } catch (e) {
        report(e);
      }
      store.update(g.id, { status: 'done', winner: 'tie', t1: now() }).finally(() => {
        ui.g.xwFin = 0;
      });
    }
  },
  async act(a, t, g) {
    if (a === 'xword-start') return this.start();
    if (!g) return;
    if (a === 'xword-again') {
      await wgRematch(g, () => this.start());
      return;
    }
    if (g.status !== 'active') return;
    const P = xwBuild(g.seed, g.mini),
      { cols, words } = P;
    const sel = xwSelected(g, words, cols);
    if (a === 'xword-step') {
      ui.g.xwSel = xwStep(g, words, cols, sel.w, +t.dataset.by);
      render();
      return;
    }
    if (a === 'xword-cell') {
      const i = +t.dataset.i;
      const ws = words.map((w, k) => ({ k, cs: xwCells(w, cols) })).filter(o => o.cs.includes(i));
      if (!ws.length) return;
      let pick = ws[0];
      if (sel && ws.length > 1 && ws.some(o => o.k === sel.w) && xwCells(words[sel.w], cols)[sel.k] === i)
        pick = ws.find(o => o.k !== sel.w) || ws[0];
      else if (sel && ws.some(o => o.k === sel.w)) pick = ws.find(o => o.k === sel.w);
      ui.g.xwSel = { id: g.id, w: pick.k, k: pick.cs.indexOf(i) };
      render();
      return;
    }
    if (a === 'xword-clue') {
      const k = +t.dataset.w,
        cs = xwCells(words[k], cols);
      ui.g.xwSel = { id: g.id, w: k, k: xwGap(g, cs, 0) };
      const d = t.closest('details');
      if (d) d.open = false;
      render();
      return;
    }
    const cs = xwCells(words[sel.w], cols);
    if (a === 'xword-k') {
      const i = cs[sel.k];
      ui.g.xwBad = null;
      const after = { ...g, ['x' + i]: t.dataset.l + me };
      if (cs.every(c => after['x' + c]) && !g['x' + i]) ui.g.xwSel = xwStep(after, words, cols, sel.w, 1);
      else sel.k = xwGap(after, cs, Math.min(cs.length - 1, sel.k + 1));
      try {
        gnFx('tick', { pitch: 1.2, vol: 0.5 });
      } catch (e) {
        report(e);
      }
      await store.update(g.id, { ['x' + i]: t.dataset.l + me });
      return;
    }
    if (a === 'xword-del') {
      let i = cs[sel.k];
      if (!g['x' + i] && sel.k > 0) {
        sel.k--;
        i = cs[sel.k];
      }
      await store.update(g.id, { ['x' + i]: '' });
      return;
    }
    if (a === 'xword-check') {
      const bad = new Set(
        Object.entries(P.sol)
          .filter(([i, l]) => g['x' + i] && g['x' + i][0] !== l)
          .map(([i]) => +i),
      );
      ui.g.xwBad = { id: g.id, set: bad };
      toast(bad.size ? `${bad.size} letter${bad.size > 1 ? 's' : ''} to fix (in red)` : 'Everything so far is right!');
      render();
    }
  },
};
