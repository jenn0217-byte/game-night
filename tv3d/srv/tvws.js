/* Made by tools/one-phone-rules.js from server/games/tvpuz.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Word Search and Crossword on the TV.
// Word Search: one big grid on the TV, everyone races on their own phone (drag across a word), most words wins.
// Crossword: The Mini (5x5) solved together. Pick a clue on your phone and type the answer; right answers fill in on the TV.
'use strict';
const shuffle = (function(){var module={exports:{}};
// Mixes a list fairly, in place: every order is equally likely.
module.exports = function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

;return module.exports})();
const D = {
  WS: {
    food: [
      'Food',
      [
        'TACOS',
        'SUSHI',
        'PASTA',
        'BURGER',
        'RAMEN',
        'WAFFLES',
        'BAGEL',
        'NACHOS',
        'CURRY',
        'DONUT',
        'BROWNIE',
        'NOODLES',
        'SALAD',
        'CHEESE',
        'PANCAKES',
      ],
    ],
    breakfast: [
      'Breakfast',
      [
        'BACON',
        'EGGS',
        'TOAST',
        'WAFFLE',
        'PANCAKE',
        'SYRUP',
        'COFFEE',
        'MUFFIN',
        'OATMEAL',
        'CEREAL',
        'BAGEL',
        'OMELET',
        'SAUSAGE',
        'HASHBROWN',
        'YOGURT',
        'GRITS',
      ],
    ],
    dessert: [
      'Desserts',
      [
        'CAKE',
        'COOKIE',
        'BROWNIE',
        'CUPCAKE',
        'PIE',
        'SUNDAE',
        'FUDGE',
        'CHEESECAKE',
        'MACARON',
        'CHURRO',
        'TIRAMISU',
        'PUDDING',
        'CANNOLI',
        'SORBET',
        'TRUFFLE',
        'ECLAIR',
      ],
    ],
    candy: [
      'Candy',
      [
        'GUMMY',
        'LOLLIPOP',
        'TAFFY',
        'CARAMEL',
        'TOFFEE',
        'NOUGAT',
        'LICORICE',
        'JELLYBEAN',
        'CANDYCORN',
        'MINTS',
        'GUMDROP',
        'FUDGE',
        'BONBON',
        'SPRINKLES',
        'TRUFFLE',
      ],
    ],
    fruit: [
      'Fruit',
      [
        'APPLE',
        'BANANA',
        'MANGO',
        'PEACH',
        'CHERRY',
        'GRAPE',
        'LEMON',
        'LIME',
        'KIWI',
        'PAPAYA',
        'PLUM',
        'PEAR',
        'ORANGE',
        'MELON',
        'BERRY',
        'COCONUT',
        'GUAVA',
      ],
    ],
    veg: [
      'Veggies',
      [
        'CARROT',
        'BROCCOLI',
        'SPINACH',
        'ONION',
        'GARLIC',
        'PEPPER',
        'CELERY',
        'POTATO',
        'TOMATO',
        'LETTUCE',
        'KALE',
        'RADISH',
        'PEAS',
        'CORN',
        'SQUASH',
        'BEET',
        'ZUCCHINI',
      ],
    ],
    pizza: [
      'Pizza night',
      [
        'CHEESE',
        'PEPPERONI',
        'MUSHROOM',
        'OLIVES',
        'SAUSAGE',
        'BASIL',
        'ONION',
        'PEPPERS',
        'CRUST',
        'OREGANO',
        'PINEAPPLE',
        'HAM',
        'ANCHOVY',
        'GARLIC',
        'BACON',
        'DOUGH',
      ],
    ],
    snacks: [
      'Snacks',
      [
        'CHIPS',
        'POPCORN',
        'PRETZEL',
        'CRACKERS',
        'SALSA',
        'QUESO',
        'PEANUTS',
        'JERKY',
        'TRAILMIX',
        'HUMMUS',
        'NACHOS',
        'COOKIES',
        'GRANOLA',
        'CHEETOS',
        'DIP',
      ],
    ],
    zoo: [
      'Cute animals',
      [
        'OTTER',
        'PENGUIN',
        'KOALA',
        'FOX',
        'PANDA',
        'BUNNY',
        'KITTEN',
        'PUPPY',
        'SLOTH',
        'LLAMA',
        'HEDGEHOG',
        'TURTLE',
        'GIRAFFE',
        'OWL',
      ],
    ],
    wild: [
      'Wild animals',
      [
        'LION',
        'TIGER',
        'BEAR',
        'WOLF',
        'ZEBRA',
        'RHINO',
        'HIPPO',
        'GORILLA',
        'CHEETAH',
        'ELEPHANT',
        'LEOPARD',
        'MOOSE',
        'BISON',
        'JAGUAR',
        'HYENA',
        'CAMEL',
      ],
    ],
    farm: [
      'Farm animals',
      [
        'COW',
        'PIG',
        'HORSE',
        'SHEEP',
        'GOAT',
        'CHICKEN',
        'ROOSTER',
        'DUCK',
        'TURKEY',
        'DONKEY',
        'GOOSE',
        'LLAMA',
        'PONY',
        'LAMB',
        'CALF',
        'PIGLET',
      ],
    ],
    pets: [
      'Pets',
      [
        'DOG',
        'CAT',
        'HAMSTER',
        'GOLDFISH',
        'PARROT',
        'RABBIT',
        'GERBIL',
        'TURTLE',
        'FERRET',
        'LIZARD',
        'GUINEAPIG',
        'CANARY',
        'PUPPY',
        'KITTEN',
        'SNAKE',
      ],
    ],
    dogs: [
      'Dog breeds',
      [
        'BEAGLE',
        'POODLE',
        'BOXER',
        'HUSKY',
        'CORGI',
        'PUG',
        'BULLDOG',
        'TERRIER',
        'LABRADOR',
        'DACHSHUND',
        'COLLIE',
        'GREYHOUND',
        'CHIHUAHUA',
        'SHIHTZU',
        'DOODLE',
      ],
    ],
    birds: [
      'Birds',
      [
        'EAGLE',
        'ROBIN',
        'OWL',
        'PARROT',
        'FLAMINGO',
        'PELICAN',
        'HERON',
        'CARDINAL',
        'BLUEJAY',
        'HAWK',
        'SWAN',
        'PEACOCK',
        'CROW',
        'FINCH',
        'SPARROW',
        'TOUCAN',
      ],
    ],
    sea: [
      'Ocean',
      [
        'WHALE',
        'CORAL',
        'SHARK',
        'OCTOPUS',
        'JELLYFISH',
        'SEAHORSE',
        'WAVE',
        'TIDE',
        'REEF',
        'SQUID',
        'CRAB',
        'STARFISH',
        'KELP',
        'ANCHOR',
      ],
    ],
    bugs: [
      'Bugs',
      [
        'BEE',
        'ANT',
        'BEETLE',
        'BUTTERFLY',
        'MOTH',
        'LADYBUG',
        'CRICKET',
        'FIREFLY',
        'SPIDER',
        'DRAGONFLY',
        'WASP',
        'SNAIL',
        'WORM',
        'MOSQUITO',
        'TERMITE',
      ],
    ],
    beach: [
      'Beach day',
      [
        'TOWEL',
        'SAND',
        'WAVES',
        'SHELLS',
        'SUNSCREEN',
        'COOLER',
        'UMBRELLA',
        'BIKINI',
        'SURF',
        'KAYAK',
        'DUNES',
        'SEAGULL',
        'SANDALS',
        'TAN',
        'TIDE',
      ],
    ],
    camp: [
      'Camping',
      [
        'TENT',
        'CAMPFIRE',
        'LANTERN',
        'SMORES',
        'CANOE',
        'TRAIL',
        'COMPASS',
        'FOREST',
        'SLEEPING',
        'BACKPACK',
        'HIKE',
        'CABIN',
        'LAKE',
        'STARS',
        'FIREWOOD',
      ],
    ],
    sports: [
      'Sports',
      [
        'SOCCER',
        'TENNIS',
        'GOLF',
        'HOCKEY',
        'BASEBALL',
        'FOOTBALL',
        'BOXING',
        'SURFING',
        'SKIING',
        'BOWLING',
        'RUGBY',
        'CYCLING',
        'KARATE',
        'ARCHERY',
        'RACING',
      ],
    ],
    space: [
      'Space',
      [
        'PLANET',
        'COMET',
        'GALAXY',
        'ROCKET',
        'NEBULA',
        'ORBIT',
        'ASTEROID',
        'METEOR',
        'SATURN',
        'MARS',
        'ECLIPSE',
        'STAR',
        'MOON',
        'ALIEN',
      ],
    ],
    music: [
      'Music',
      [
        'GUITAR',
        'PIANO',
        'DRUMS',
        'LYRICS',
        'CHORUS',
        'MELODY',
        'CONCERT',
        'VIOLIN',
        'BASS',
        'PLAYLIST',
        'VINYL',
        'RHYTHM',
        'TEMPO',
        'SING',
      ],
    ],
    garden: [
      'Garden',
      [
        'SHOVEL',
        'SEEDS',
        'HOSE',
        'ROSES',
        'TULIP',
        'SOIL',
        'WEEDS',
        'RAKE',
        'SUNFLOWER',
        'BASIL',
        'VINES',
        'COMPOST',
        'TROWEL',
        'BLOOMS',
        'PATIO',
      ],
    ],
    weather: [
      'Weather',
      [
        'SUNNY',
        'CLOUDY',
        'RAIN',
        'STORM',
        'THUNDER',
        'LIGHTNING',
        'SNOW',
        'HAIL',
        'BREEZE',
        'FOG',
        'RAINBOW',
        'TORNADO',
        'HUMID',
        'DRIZZLE',
        'FORECAST',
      ],
    ],
    colors: [
      'Colors',
      [
        'RED',
        'BLUE',
        'GREEN',
        'YELLOW',
        'PURPLE',
        'ORANGE',
        'PINK',
        'TEAL',
        'MAROON',
        'LILAC',
        'CORAL',
        'BEIGE',
        'NAVY',
        'GOLD',
        'SILVER',
        'MAGENTA',
      ],
    ],
    jobs: [
      'Jobs',
      [
        'NURSE',
        'TEACHER',
        'CHEF',
        'PILOT',
        'DOCTOR',
        'LAWYER',
        'FARMER',
        'BAKER',
        'DENTIST',
        'PLUMBER',
        'ARTIST',
        'WRITER',
        'BARBER',
        'DRIVER',
        'CASHIER',
      ],
    ],
    school: [
      'School',
      [
        'PENCIL',
        'ERASER',
        'BACKPACK',
        'TEACHER',
        'RECESS',
        'LOCKER',
        'HOMEWORK',
        'CRAYONS',
        'RULER',
        'LUNCH',
        'LIBRARY',
        'QUIZ',
        'NOTEBOOK',
        'BUS',
        'DESK',
      ],
    ],
  },
  XW: [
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
  CL: {
    POT: 'Soup holder',
    PROVE: "Show it's true",
    LOSES: "Doesn't win",
    ALERT: 'Wide awake',
    YES: 'Not no',
    PLAY: 'Game night activity',
    ROLE: 'Part in a movie',
    POSES: 'Smiles for photos',
    OVER: 'Finished',
    TEST: 'Quiz',
    STAR: 'Twinkle twinkle one',
    CAGE: "Bird's home",
    HOPED: 'Wished',
    OPEN: 'Not closed',
    WEST: 'Where the sun sets',
    HOW: '___ are you?',
    SCOPE: 'Mouthwash brand',
    TAPES: 'Old cassettes',
    AGENT: 'Secret ___ (spy)',
    RED: 'Stop sign color',
    VAST: 'Huge',
    ARCH: 'Curved doorway',
    TEARS: 'Crying drops',
    AREA: 'Length times width',
    SEED: 'It grows into a plant',
    VAT: 'Big tub',
    AREAS: 'Zones',
    SCARE: 'Jump out and say boo',
    THREE: 'Number of little pigs',
    SAD: 'Blue',
    BOTH: 'The two together',
    ECHO: 'Sound that comes back',
    DEEMS: 'Judges to be',
    NEST: "Bird's home",
    BED: 'Where you sleep',
    OCEAN: 'The Atlantic, for one',
    THERE: 'Not here',
    HOMES: 'Houses',
    SAT: 'Took a seat',
    JAM: 'Toast topper',
    SCORE: 'Points total',
    TAKES: 'Grabs',
    STAY: 'Sit, ___, good dog',
    CARE: 'Look after',
    JOKES: 'Knock-knock ones',
    MESS: 'Sticky situation',
    DID: 'Finished, as a chore',
    ADOPT: 'Bring home a shelter pet',
    FLOOR: 'Place to sit in a pinch',
    TERSE: 'Short and blunt',
    SEE: 'Look at',
    DAFT: 'Silly',
    IDLE: 'Doing nothing',
    DOORS: 'They open and close',
    POSE: 'Strike a ___',
    TREE: 'Christmas ___',
    LOG: 'Fireplace piece',
    SCENE: 'Part of a movie',
    WOMEN: 'Ladies',
    AROSE: 'Got out of bed',
    PEN: 'Writing tool',
    SWAP: 'Trade',
    CORE: 'Apple center',
    LEMON: 'Sour fruit',
    ONES: 'Dollar bills',
    GENE: 'DNA piece',
    HALT: 'Stop!',
    SIGNS: 'Traffic ___',
    SAKE: 'For goodness ___!',
    ELSE: 'Or ___!',
    HAS: 'Owns',
    ARISE: 'Get up',
    LEGAL: 'Allowed by law',
    TANKS: 'Fish homes',
    WEE: 'Tiny',
    STRAY: 'Lost cat',
    NESTS: 'Bird homes',
    GET: 'Receive',
    SANG: 'Did karaoke',
    WRIST: 'Where a watch goes',
    EAST: 'Where the sun rises',
    EYES: 'Lavi has one green one',
    ARMS: 'Hug givers',
    ROOT: "Tree's underground part",
    CURES: 'Makes better',
    TAME: 'Not wild',
    ARC: "Rainbow's shape",
    ROUTE: 'Way to go',
    MORAL: 'Lesson of a story',
    STEMS: 'Flower stalks',
    PURE: 'Clean and clear',
    SUGAR: 'Sweet stuff',
    USED: 'Secondhand',
    SUM: 'Total',
    PAUSE: 'Stop for a sec',
    URGES: 'Cravings',
    READS: 'Turns pages',
    EAR: 'Corn ___',
    EASE: 'Comfort',
    AWAY: 'Not home',
    STALE: 'Not fresh, like old bread',
    HERE: 'Not there',
    ENDS: 'Finishes',
    SHE: 'Not he',
    EATEN: 'All gone, like a snack',
    AWARD: 'Trophy or medal',
    SALES: 'Black Friday events',
    EYE: 'Wink maker',
    CAP: 'Baseball hat',
    WHOLE: 'All of it',
    REUSE: 'Use again',
    ERROR: 'Oops!',
    NET: 'Soccer goal part',
    WREN: 'Little songbird',
    COURT: 'Tennis surface',
    ALSO: 'In addition',
    PEER: 'Look closely',
    SLIP: 'Banana peel accident',
    WADE: 'Walk in shallow water',
    SOBER: 'Serious',
    WELL: 'Wishing ___',
    SAW: 'Spotted',
    SWORE: 'Promised',
    LABEL: 'Name tag',
    IDEAL: 'Perfect',
    PER: 'Each',
    HIS: 'Not hers',
    SHADE: 'Spot under a tree',
    NOBLE: 'Like a king or queen',
    ALIEN: 'E.T., for one',
    SNAG: 'Catch',
    HOLE: 'Golf cup',
    HABIT: 'Thing you do daily',
    SEEN: 'Spotted',
    LIMB: 'Tree branch',
    BADLY: 'Not well at all',
    TILE: 'Bathroom floor square',
    LAB: 'Science room, for short',
    IRATE: 'Very mad',
    MEDIA: 'News outlets',
    BALLS: 'Bowling or beach items',
    YET: 'So far',
    DEAF: "Can't hear",
    RAGE: 'Fury',
    NOTED: 'Wrote down',
    EVEN: 'Like 2, 4 or 6',
    WENT: 'Left',
    NEW: 'Never used',
    DROVE: 'Took the car',
    FED: 'Gave dinner to',
    SOLAR: '___ panel',
    USES: 'Puts to work',
    ROLES: 'Parts in a play',
    CLASS: 'School period',
    HER: 'Not him',
    SHOT: 'Basketball try',
    SHAPE: 'Circle or square',
    AMEND: 'Change, as a rule',
    LESS: 'Not more',
    SEAL: 'Barking sea animal',
    SHAME: 'What a ___!',
    HATES: "Can't stand",
    OPENS: 'Unlocks',
    TEND: 'Take care of',
    GUTS: 'Courage',
    METRO: 'City train',
    UNTIL: 'Up to the time',
    CREED: 'Set of beliefs',
    HERD: 'Group of cows',
    MUCH: 'A lot',
    GENRE: 'Rom-com or horror',
    UTTER: 'Say',
    TRIED: 'Gave it a shot',
    SOLD: 'Gone at auction',
    YAWN: 'Sleepy sign',
    STAIR: 'Step',
    DEED: 'Good ___ (kind act)',
    ACTED: 'Played a part',
    WHALE: 'Biggest sea animal',
    NOISE: 'Racket',
    SOLE: 'Bottom of a shoe',
    LIMIT: 'Speed ___',
    IDEA: 'Light bulb moment',
    TENS: 'Ten-dollar bills',
    LIT: 'Like candles on a cake',
    ASIDE: 'Off to one side',
    ALIAS: 'Fake name',
  },
};
const nmOf = (ctx, s) => (ctx.names || {})[s] || s;
function fin(st, ctx, w, sum, hl) {
  if (st.phase === 'end') return;
  st.phase = 'end';
  st.win = w;
  if (st.tm) ctx.cancel(st.tm);
  ctx.finish(w, sum, hl || []);
}
function best(st) {
  const P = st.P,
    sc = st.scores,
    top = Math.max(...P.map(s => sc[s])),
    lead = P.filter(s => sc[s] === top);
  return lead.length === 1 ? lead[0] : 'tie';
}
/* Word Search */
const N = 12,
  DIRS = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
  ];
function wsMake(r, theme) {
  const keys = Object.keys(D.WS),
    k = theme && D.WS[theme] ? theme : keys[Math.floor(r() * keys.length)],
    [label, all] = D.WS[k];
  for (let tries = 0; tries < 40; tries++) {
    const pool = shuffle(all.slice(), r),
      g = Array(N * N).fill(''),
      words = [];
    for (const w of pool) {
      if (words.length >= 10) break;
      for (let t = 0; t < 60; t++) {
        const [dr, dc] = DIRS[Math.floor(r() * DIRS.length)],
          L = w.length;
        const r0 = Math.floor(r() * N),
          c0 = Math.floor(r() * N),
          r1 = r0 + dr * (L - 1),
          c1 = c0 + dc * (L - 1);
        if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
        let ok = true;
        const cells = [];
        for (let i = 0; i < L; i++) {
          const j = (r0 + dr * i) * N + c0 + dc * i;
          if (g[j] && g[j] !== w[i]) {
            ok = false;
            break;
          }
          cells.push(j);
        }
        if (!ok) continue;
        cells.forEach((j, i) => (g[j] = w[i]));
        words.push({ w, cells });
        break;
      }
    }
    if (words.length < 8) continue;
    const AB = 'ABCDEFGHIJKLMNOPRSTUWY';
    for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = AB[Math.floor(r() * AB.length)];
    words.sort((a, b) => (a.w < b.w ? -1 : 1));
    return { theme: k, label, grid: g.join(''), words };
  }
  throw new Error('ws grid');
}
function lineCells(a, b) {
  const r0 = Math.floor(a / N),
    c0 = a % N,
    r1 = Math.floor(b / N),
    c1 = b % N,
    dr = Math.sign(r1 - r0),
    dc = Math.sign(c1 - c0),
    L = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
  if (!(r1 === r0 || c1 === c0 || Math.abs(r1 - r0) === Math.abs(c1 - c0))) return null;
  return Array.from({ length: L }, (_, i) => (r0 + dr * i) * N + c0 + dc * i);
}
/* nobody has found a word for a while: ring the first letter of one */
function hintIn(st, ctx) {
  if (st.htm) ctx.cancel(st.htm);
  st.htm = ctx.after(45000, () => {
    if (st.phase !== 'play') return;
    const x = st.words.find(w => !st.found[w.w]);
    if (!x) return;
    st.hint = { w: x.w, i: x.cells[0] };
    ctx.push && ctx.push();
  });
}
const tvws = {
  key: 'tvws',
  title: 'Word Search',
  icon: '🔎',
  cat: 'Party',
  min: 1,
  max: 5,
  hideHost: true,
  blurb: 'One big puzzle on the TV. Drag across a word on your phone to circle it. Most words found wins.',
  create(ctx, o) {
    const r = ctx.rng || Math.random,
      P = (ctx.players || ['p1']).slice(0, 5),
      m = wsMake(r, o && o.theme);
    const st = {
      P,
      phase: 'play',
      k: 0,
      theme: m.label,
      about: m.theme,
      grid: m.grid,
      words: m.words,
      found: {},
      scores: Object.fromEntries(P.map(s => [s, 0])),
      last: null,
      miss: {},
      row: null, // who found the last words, and how many in a row
      at: {}, // seat -> the letters under their finger right now
      opts: o,
    };
    st.dl = Date.now() + 240000;
    return st;
  },
  begin(st, ctx) {
    if (st.begun) return;
    st.begun = 1;
    st.dl = Date.now() + 240000;
    st.tm = ctx.after(240000, () => tvws._t.timeUp(st, ctx));
    hintIn(st, ctx);
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || !st.P.includes(s)) return;
    const a = Math.round(+m.s),
      b = Math.round(+m.e);
    if (m.a === 'at') {
      if (a >= 0 && a < N * N && b >= 0 && b < N * N && lineCells(a, b)) st.at[s] = { s: a, e: b };
      else delete st.at[s];
      return;
    }
    if (m.a !== 'find') return;
    delete st.at[s];
    if (!(a >= 0 && a < N * N && b >= 0 && b < N * N) || a === b) return;
    const cells = lineCells(a, b);
    if (!cells) return;
    const txt = cells.map(i => st.grid[i]).join(''),
      rev = txt.split('').reverse().join('');
    const hit = st.words.find(
      x =>
        !st.found[x.w] &&
        (x.w === txt || x.w === rev) &&
        (x.cells.join() === cells.join() || x.cells.slice().reverse().join() === cells.join()),
    );
    st.k++;
    if (!hit) {
      st.miss[s] = st.k;
      return;
    }
    st.found[hit.w] = s;
    st.scores[s]++;
    st.last = { w: hit.w, by: s, k: st.k };
    st.row = st.row && st.row.s === s ? { s, n: st.row.n + 1 } : { s, n: 1 };
    st.hint = null;
    hintIn(st, ctx);
    if (st.words.every(x => st.found[x.w])) {
      const w = best(st),
        sum =
          st.P.length === 1
            ? `You found all ${st.words.length} words`
            : w === 'tie'
              ? 'Every word found. A tie'
              : `${nmOf(ctx, w)} found the most words (${st.scores[w]})`;
      // the finished puzzle gets its own moment before the results
      st.phase = 'solved';
      st.at = {};
      if (st.tm) ctx.cancel(st.tm);
      if (st.htm) ctx.cancel(st.htm);
      ctx.after(2800, () => fin(st, ctx, w, sum));
    }
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      theme: st.theme,
      about: st.about,
      row: st.row,
      at: st.at,
      n: N,
      grid: st.grid,
      words: st.words,
      found: st.found,
      last: st.last,
      hint: st.hint || null,
      miss: st.miss,
      dl: st.dl,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: {
    timeUp(st, ctx) {
      if (st.phase !== 'play') return;
      const w = best(st),
        n = Object.keys(st.found).length;
      if (st.P.length === 1)
        return fin(st, ctx, n ? w : 'coop-lose', `Time! You found ${n} of ${st.words.length} words`);
      fin(
        st,
        ctx,
        w,
        w === 'tie'
          ? `Time! ${n} of ${st.words.length} words found. A tie`
          : `Time! ${nmOf(ctx, w)} found the most words (${st.scores[w]})`,
      );
    },
    lineCells,
    N,
  },
};
/* Crossword (The Mini, solved together) */
function xwMake(r) {
  const rows = D.XW[Math.floor(r() * D.XW.length)],
    R = rows.length,
    C = rows[0].length,
    words = [];
  for (let y = 0; y < R; y++) {
    let x = 0;
    while (x < C) {
      if (rows[y][x] === '#') {
        x++;
        continue;
      }
      const s = x;
      while (x < C && rows[y][x] !== '#') x++;
      if (x - s >= 2) words.push({ w: rows[y].slice(s, x), r: y, c: s, d: 0 });
    }
  }
  for (let x = 0; x < C; x++) {
    let y = 0;
    while (y < R) {
      if (rows[y][x] === '#') {
        y++;
        continue;
      }
      const s = y;
      let w = '';
      while (y < R && rows[y][x] !== '#') {
        w += rows[y][x];
        y++;
      }
      if (w.length >= 2) words.push({ w, r: s, c: x, d: 1 });
    }
  }
  const starts = new Set(words.map(w => w.r * C + w.c));
  let n = 0;
  const num = {};
  for (let i = 0; i < R * C; i++) if (rows[Math.floor(i / C)][i % C] !== '#' && starts.has(i)) num[i] = ++n;
  words.forEach((w, i) => {
    w.id = i;
    w.n = num[w.r * C + w.c];
    w.cl = D.CL[w.w] || w.w;
    w.cells = Array.from({ length: w.w.length }, (_, j) => (w.r + (w.d ? j : 0)) * C + w.c + (w.d ? 0 : j));
  });
  words.sort((a, b) => a.d - b.d || a.n - b.n);
  return { R, C, rows, words };
}
const tvxw = {
  key: 'tvxw',
  title: 'Crossword',
  icon: '✏️',
  cat: 'Party',
  min: 1,
  max: 5,
  hideHost: true,
  blurb:
    'A mini crossword everyone solves together. Pick a clue on your phone and type the answer. Right answers fill in on the TV.',
  create(ctx, o) {
    const r = ctx.rng || Math.random,
      P = (ctx.players || ['p1']).slice(0, 5),
      m = xwMake(r);
    const st = {
      P,
      phase: 'play',
      k: 0,
      R: m.R,
      C: m.C,
      rows: m.rows,
      words: m.words,
      solved: {},
      cellBy: {},
      scores: Object.fromEntries(P.map(s => [s, 0])),
      last: null,
      wrong: {},
      at: {}, // seat -> the word they are on and how many letters they have typed
      opts: o,
    };
    st.t0 = Date.now();
    st.dl = st.t0 + 480000;
    return st;
  },
  begin(st, ctx) {
    if (st.begun) return;
    st.begun = 1;
    st.t0 = Date.now();
    st.dl = st.t0 + 480000;
    st.tm = ctx.after(480000, () => tvxw._t.timeUp(st, ctx));
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || !st.P.includes(s)) return;
    const w = st.words.find(x => x.id === Math.round(+m.id));
    if (!w || st.solved[w.id] != null) return;
    if (m.a === 'at') {
      const typed = Math.round(+m.n) || 0;
      st.at[s] = { id: w.id, n: Math.max(0, Math.min(w.w.length, typed)) };
      return;
    }
    if (m.a !== 'solve') return;
    const txt = String(m.txt || '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 12);
    if (!txt) return;
    st.k++;
    if (txt !== w.w) {
      st.wrong[s] = { id: w.id, txt, k: st.k };
      st.last = { id: w.id, by: s, ok: false, k: st.k };
      st.at[s] = { id: w.id, n: 0 };
      return;
    }
    st.solved[w.id] = s;
    st.scores[s]++;
    w.cells.forEach(i => {
      if (!st.cellBy[i]) st.cellBy[i] = s;
    });
    st.last = { id: w.id, by: s, ok: true, ans: w.w, k: st.k };
    delete st.wrong[s];
    for (const x of st.words)
      if (st.solved[x.id] == null && x.cells.every(i => st.cellBy[i])) {
        st.solved[x.id] = s;
        st.scores[s]++;
      } // crossing letters can finish a word on their own: credit the solver
    for (const seat of Object.keys(st.at)) if (st.solved[st.at[seat].id] != null) delete st.at[seat];
    if (st.words.every(x => st.solved[x.id] != null)) {
      const secs = Math.round((Date.now() - st.t0) / 1000),
        t = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`,
        b = best(st);
      const sum =
        st.P.length === 1
          ? `Solved in ${t}!`
          : b === 'tie'
            ? `Solved together in ${t}!`
            : `Solved together in ${t}. ${nmOf(ctx, b)} filled in the most words (${st.scores[b]})`;
      // the finished puzzle gets its own moment before the results
      st.phase = 'solved';
      ctx.after(2600, () => fin(st, ctx, b, sum));
    }
  },
  pub(st) {
    const fill = {};
    for (const i in st.cellBy) fill[i] = st.rows[Math.floor(i / st.C)][i % st.C];
    const words = st.words.map(w => ({
      id: w.id,
      n: w.n,
      d: w.d,
      cl: w.cl,
      len: w.w.length,
      cells: w.cells,
      by: st.solved[w.id] ?? null,
      ans: st.phase === 'end' ? w.w : null,
    }));
    const block = [];
    for (let i = 0; i < st.R * st.C; i++) if (st.rows[Math.floor(i / st.C)][i % st.C] === '#') block.push(i);
    if (st.phase === 'end')
      for (let i = 0; i < st.R * st.C; i++)
        if (!block.includes(i) && !fill[i]) fill[i] = st.rows[Math.floor(i / st.C)][i % st.C];
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      R: st.R,
      C: st.C,
      block,
      fill,
      cellBy: st.cellBy,
      words,
      last: st.last,
      wrong: st.wrong,
      at: st.at,
      dl: st.dl,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: {
    timeUp(st, ctx) {
      if (st.phase !== 'play') return;
      const n = Object.keys(st.solved).length,
        b = best(st);
      fin(
        st,
        ctx,
        st.P.length === 1 && !n ? 'coop-lose' : b,
        `Time! ${n} of ${st.words.length} words filled in${b === 'tie' || st.P.length === 1 ? '' : `. ${nmOf(ctx, b)} filled in the most`}`,
      );
    },
  },
};
module.exports = [tvws, tvxw];

(window.TV3D_MODS=window.TV3D_MODS||{})["tvpuz"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvws"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvws"})||module.exports})();
