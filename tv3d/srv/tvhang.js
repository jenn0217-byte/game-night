/* Made by tools/one-phone-rules.js from server/games/tvhang.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Hangman on the TV, 1-6 players: the real drawing, every wrong guess adds a part.
// A hidden phrase and its category show on the TV. Take turns on your phone: pick a letter (10 points for each time it shows up, and you go again)
// or solve the whole phrase (50 points plus 10 for each letter still hidden). A wrong letter or a wrong solve draws the next part and passes the turn.
// Six wrong guesses and the drawing is finished. Most points after all the phrases wins (ties share it). Solo: save as many phrases as you can.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const BANK = (function(){var module={exports:{}};
module.exports = [
  ['PUMPKIN SPICE', 'Fall'],
  ['HAUNTED HOUSE', 'Halloween'],
  ['GRILLED CHEESE', 'Food'],
  ['ROAD TRIP', 'Travel'],
  ['MOVIE NIGHT', 'Date night'],
  ['SUNFLOWER', 'Plants'],
  ['PAJAMA PARTY', 'Fun'],
  ['ROLLER COASTER', 'Theme parks'],
  ['HOT CHOCOLATE', 'Drinks'],
  ['FIREFLIES', 'Summer'],
  ['PEANUT BUTTER', 'Food'],
  ['SHOOTING STAR', 'Sky'],
  ['BUBBLE BATH', 'Self care'],
  ['CHEESECAKE', 'Dessert'],
  ['THUNDERSTORM', 'Weather'],
  ['FLAMINGO', 'Animals'],
  ['WATERMELON', 'Fruit'],
  ['KARAOKE', 'Fun'],
  ['TREASURE MAP', 'Adventure'],
  ['SCARECROW', 'Fall'],
  ['MERMAID', 'Fantasy'],
  ['LIGHTHOUSE', 'Places'],
  ['BREAKFAST IN BED', 'Date night'],
  ['CANDY CORN', 'Halloween'],
  ['SNOW GLOBE', 'Holidays'],
  ['PILLOW FORT', 'Fun'],
  ['CORN MAZE', 'Fall'],
  ['SEA TURTLE', 'Animals'],
  ['CANDY CANE', 'Christmas'],
  ['GINGERBREAD HOUSE', 'Christmas'],
  ['SNOWBALL FIGHT', 'Winter'],
  ['UGLY SWEATER', 'Christmas'],
  ['REINDEER GAMES', 'Christmas'],
  ['STOCKING STUFFER', 'Christmas'],
  ['CHRISTMAS LIGHTS', 'Christmas'],
  ['WRAPPING PAPER', 'Christmas'],
  ['SLEIGH RIDE', 'Winter'],
  ['SNOW ANGEL', 'Winter'],
  ['ICE SKATING', 'Winter'],
  ['MISTLETOE', 'Christmas'],
  ['NORTH POLE', 'Places'],
  ['FAMILY GAME NIGHT', 'Fun'],
  ['BOARD GAMES', 'Fun'],
  ['MOVIE MARATHON', 'Fun'],
  ['POPCORN', 'Food'],
  ['APPLE PIE', 'Dessert'],
  ['MASHED POTATOES', 'Food'],
  ['PANCAKE BREAKFAST', 'Food'],
  ['MAC AND CHEESE', 'Food'],
  ['BIRTHDAY CAKE', 'Dessert'],
  ['ICE CREAM SUNDAE', 'Dessert'],
  ['CUPCAKE', 'Dessert'],
  ['PINEAPPLE', 'Fruit'],
  ['STRAWBERRY', 'Fruit'],
  ['BUTTERFLY', 'Animals'],
  ['KANGAROO', 'Animals'],
  ['PENGUIN', 'Animals'],
  ['GIRAFFE', 'Animals'],
  ['GOLDEN RETRIEVER', 'Animals'],
  ['KITTEN', 'Animals'],
  ['HEDGEHOG', 'Animals'],
  ['POLAR BEAR', 'Animals'],
  ['RAINBOW', 'Sky'],
  ['FULL MOON', 'Sky'],
  ['SUNSET', 'Sky'],
  ['LIGHTNING', 'Weather'],
  ['BEACH VACATION', 'Travel'],
  ['CAMPFIRE', 'Adventure'],
  ['PIRATE SHIP', 'Adventure'],
  ['DRAGON', 'Fantasy'],
  ['UNICORN', 'Fantasy'],
  ['MAGIC WAND', 'Fantasy'],
  ['CASTLE', 'Fantasy'],
  ['BOWLING ALLEY', 'Places'],
  ['AMUSEMENT PARK', 'Places'],
  ['LIBRARY', 'Places'],
  ['GROCERY STORE', 'Places'],
  ['BICYCLE', 'Things'],
  ['TELESCOPE', 'Things'],
  ['UMBRELLA', 'Things'],
  ['TOOTHBRUSH', 'Things'],
  ['SUNGLASSES', 'Things'],
  ['BACKPACK', 'Things'],
  ['DANCE PARTY', 'Fun'],
  ['SLEEPOVER', 'Fun'],
  ['ROCK AND ROLL', 'Music'],
  ['GUITAR SOLO', 'Music'],
  ['MARCHING BAND', 'Music'],
  ['BASKETBALL', 'Sports'],
  ['TOUCHDOWN', 'Sports'],
  ['HOME RUN', 'Sports'],
  ['MINI GOLF', 'Sports'],
  ['SOCCER BALL', 'Sports'],
  ['ROLLER SKATES', 'Sports'],
  ['BANANA SPLIT', 'Food'],
  ['FORTUNE COOKIE', 'Food'],
  ['GARLIC BREAD', 'Food'],
  ['SCRAMBLED EGGS', 'Food'],
  ['BLUEBERRY MUFFIN', 'Food'],
  ['FRENCH TOAST', 'Food'],
  ['ONION RINGS', 'Food'],
  ['MAPLE SYRUP', 'Food'],
  ['CINNAMON ROLL', 'Food'],
  ['BREAKFAST BURRITO', 'Food'],
  ['CORN ON THE COB', 'Food'],
  ['CHIPS AND SALSA', 'Food'],
  ['SOFT PRETZEL', 'Food'],
  ['TRAIL MIX', 'Food'],
  ['CARAMEL APPLE', 'Food'],
  ['LEMONADE', 'Drinks'],
  ['ROOT BEER FLOAT', 'Drinks'],
  ['ICED COFFEE', 'Drinks'],
  ['STRAWBERRY MILKSHAKE', 'Drinks'],
  ['APPLE CIDER', 'Drinks'],
  ['SPARKLING WATER', 'Drinks'],
  ['HUMMINGBIRD', 'Animals'],
  ['ELEPHANT', 'Animals'],
  ['OCTOPUS', 'Animals'],
  ['SNOWY OWL', 'Animals'],
  ['MOUNTAIN GOAT', 'Animals'],
  ['RED PANDA', 'Animals'],
  ['BLUE WHALE', 'Animals'],
  ['GUINEA PIG', 'Animals'],
  ['PRAYING MANTIS', 'Animals'],
  ['PEACOCK', 'Animals'],
  ['BABY CHICK', 'Animals'],
  ['CHAMELEON', 'Animals'],
  ['DOLPHIN', 'Animals'],
  ['WOODPECKER', 'Animals'],
  ['GRIZZLY BEAR', 'Animals'],
  ['TREE FROG', 'Animals'],
  ['SIBERIAN HUSKY', 'Animals'],
  ['JELLYFISH', 'Animals'],
  ['PLATYPUS', 'Animals'],
  ['RACCOON', 'Animals'],
  ['WATERFALL', 'Nature'],
  ['NORTHERN LIGHTS', 'Nature'],
  ['PALM TREE', 'Nature'],
  ['GRAND CANYON', 'Nature'],
  ['SAND DUNES', 'Nature'],
  ['MOUNTAIN TOP', 'Nature'],
  ['TIDE POOL', 'Nature'],
  ['FOUR LEAF CLOVER', 'Nature'],
  ['AUTUMN LEAVES', 'Nature'],
  ['PINE CONE', 'Nature'],
  ['CORAL REEF', 'Nature'],
  ['QUICKSAND', 'Nature'],
  ['SNOWFLAKE', 'Weather'],
  ['TORNADO', 'Weather'],
  ['PARTLY CLOUDY', 'Weather'],
  ['HAILSTORM', 'Weather'],
  ['FOGGY MORNING', 'Weather'],
  ['SOLAR ECLIPSE', 'Space'],
  ['ASTRONAUT', 'Space'],
  ['MILKY WAY', 'Space'],
  ['ROCKET SHIP', 'Space'],
  ['SPACE STATION', 'Space'],
  ['RINGS OF SATURN', 'Space'],
  ['BLACK HOLE', 'Space'],
  ['FALLING STAR', 'Space'],
  ['COFFEE TABLE', 'At home'],
  ['LAUNDRY BASKET', 'At home'],
  ['ROCKING CHAIR', 'At home'],
  ['ALARM CLOCK', 'At home'],
  ['COOKIE JAR', 'At home'],
  ['CEILING FAN', 'At home'],
  ['WELCOME MAT', 'At home'],
  ['JUNK DRAWER', 'At home'],
  ['BUNK BEDS', 'At home'],
  ['DISHWASHER', 'At home'],
  ['GARAGE DOOR', 'At home'],
  ['SHOWER CURTAIN', 'At home'],
  ['REMOTE CONTROL', 'At home'],
  ['MOVIE THEATER', 'Places'],
  ['FARMERS MARKET', 'Places'],
  ['TRAIN STATION', 'Places'],
  ['SWIMMING POOL', 'Places'],
  ['WATER PARK', 'Places'],
  ['COFFEE SHOP', 'Places'],
  ['FERRIS WHEEL', 'Places'],
  ['TREEHOUSE', 'Places'],
  ['AQUARIUM', 'Places'],
  ['DESERT ISLAND', 'Places'],
  ['PLAYGROUND', 'Places'],
  ['SKI LODGE', 'Places'],
  ['TOY STORE', 'Places'],
  ['HIDE AND SEEK', 'Fun'],
  ['SCAVENGER HUNT', 'Fun'],
  ['MUSICAL CHAIRS', 'Fun'],
  ['JIGSAW PUZZLE', 'Fun'],
  ['WATER BALLOON', 'Fun'],
  ['BUBBLE WRAP', 'Fun'],
  ['TRAMPOLINE', 'Fun'],
  ['MAGIC TRICK', 'Fun'],
  ['PINATA', 'Fun'],
  ['PAPER AIRPLANE', 'Fun'],
  ['TREASURE HUNT', 'Fun'],
  ['ROCK PAPER SCISSORS', 'Fun'],
  ['TIC TAC TOE', 'Fun'],
  ['FACE PAINTING', 'Fun'],
  ['CARD TRICK', 'Fun'],
  ['SLAM DUNK', 'Sports'],
  ['HOLE IN ONE', 'Sports'],
  ['FIGURE SKATING', 'Sports'],
  ['GOLD MEDAL', 'Sports'],
  ['SKATEBOARD', 'Sports'],
  ['TABLE TENNIS', 'Sports'],
  ['GRAND SLAM', 'Sports'],
  ['VOLLEYBALL', 'Sports'],
  ['GYMNASTICS', 'Sports'],
  ['BOWLING BALL', 'Sports'],
  ['HALFTIME SHOW', 'Sports'],
  ['SNOWBOARD', 'Sports'],
  ['PIANO KEYS', 'Music'],
  ['DRUM SOLO', 'Music'],
  ['JUKEBOX', 'Music'],
  ['SAXOPHONE', 'Music'],
  ['ELECTRIC GUITAR', 'Music'],
  ['SCHOOL BAND', 'Music'],
  ['MICROPHONE', 'Music'],
  ['TAMBOURINE', 'Music'],
  ['SING ALONG', 'Music'],
  ['FAIRY GODMOTHER', 'Fantasy'],
  ['FLYING CARPET', 'Fantasy'],
  ['CRYSTAL BALL', 'Fantasy'],
  ['SEA MONSTER', 'Fantasy'],
  ['PHOENIX', 'Fantasy'],
  ['INVISIBILITY CLOAK', 'Fantasy'],
  ['GENIE IN A BOTTLE', 'Fantasy'],
  ['WIZARD', 'Fantasy'],
  ['HOT AIR BALLOON', 'Adventure'],
  ['BURIED TREASURE', 'Adventure'],
  ['SAILBOAT', 'Adventure'],
  ['SUBMARINE', 'Adventure'],
  ['COMPASS', 'Adventure'],
  ['JUNGLE SAFARI', 'Adventure'],
  ['MESSAGE IN A BOTTLE', 'Adventure'],
  ['ROPE BRIDGE', 'Adventure'],
  ['SUITCASE', 'Travel'],
  ['PASSPORT', 'Travel'],
  ['BOARDING PASS', 'Travel'],
  ['WINDOW SEAT', 'Travel'],
  ['CRUISE SHIP', 'Travel'],
  ['POSTCARD', 'Travel'],
  ['TOUR GUIDE', 'Travel'],
  ['SANDCASTLE', 'Summer'],
  ['ICE CREAM TRUCK', 'Summer'],
  ['LEMONADE STAND', 'Summer'],
  ['BEACH TOWEL', 'Summer'],
  ['FLIP FLOPS', 'Summer'],
  ['WATER SLIDE', 'Summer'],
  ['POPSICLE', 'Summer'],
  ['FIREWORKS', 'Summer'],
  ['PICNIC BASKET', 'Summer'],
  ['WITCHES BREW', 'Halloween'],
  ['TRICK OR TREAT', 'Halloween'],
  ['BLACK CAT', 'Halloween'],
  ['CARVED PUMPKIN', 'Halloween'],
  ['VAMPIRE BAT', 'Halloween'],
  ['RAINCOAT', 'Clothes'],
  ['BOW TIE', 'Clothes'],
  ['BASEBALL CAP', 'Clothes'],
  ['FUZZY SLIPPERS', 'Clothes'],
  ['MITTENS', 'Clothes'],
  ['COWBOY BOOTS', 'Clothes'],
  ['POLKA DOTS', 'Clothes'],
  ['FIREFIGHTER', 'Jobs'],
  ['PASTRY CHEF', 'Jobs'],
  ['SCIENTIST', 'Jobs'],
  ['MAGICIAN', 'Jobs'],
  ['LIFEGUARD', 'Jobs'],
  ['DETECTIVE', 'Jobs'],
  ['ZOOKEEPER', 'Jobs'],
  ['ASTRONOMER', 'Jobs'],
  ['PIECE OF CAKE', 'Sayings'],
  ['BREAK A LEG', 'Sayings'],
  ['UNDER THE WEATHER', 'Sayings'],
  ['SPILL THE BEANS', 'Sayings'],
  ['HOLD YOUR HORSES', 'Sayings'],
  ['ONCE IN A BLUE MOON', 'Sayings'],
  ['COUCH POTATO', 'Sayings'],
  ['SECOND WIND', 'Sayings'],
  ['CAT NAP', 'Sayings'],
  ['EASY AS PIE', 'Sayings'],
  ['BUSY AS A BEE', 'Sayings'],
  ['CATNIP', 'Cats'],
  ['SCRATCHING POST', 'Cats'],
  ['CARDBOARD BOX', 'Cats'],
  ['CURIOSITY', 'Cats'],
  ['BALL OF YARN', 'Cats'],
  ['NINE LIVES', 'Cats'],
  ['TUNA FISH', 'Cats'],
];

;return module.exports})();
const TURN_MS = 40000,
  NEXT_MS = 5200,
  POPS = 6;
const norm = s =>
  String(s || '')
    .toUpperCase()
    .replace(/[^A-Z ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const hidden = st => [...new Set(st.word.replace(/ /g, ''))].filter(c => !st.used.includes(c));
module.exports = {
  key: 'tvhang',
  title: 'Hangman',
  icon: '✏️',
  cat: 'Party',
  min: 1,
  max: 6,
  blurb: 'Guess the phrase one letter at a time before the drawing is finished. Take turns on your phones.',
  create(ctx, o) {
    const P = (ctx.players || ['p1']).slice(0, 6);
    return {
      P,
      phase: 'intro',
      rounds: ctx.pick3(3, 5, 7),
      round: 0,
      scores: Object.fromEntries(P.map(s => [s, 0])),
      saved: 0,
      used: [],
      pops: 0,
      word: '',
      cat: '',
      turn: P[0],
      k: 0,
      last: null,
      log: [],
      opts: o,
    };
  },
  begin(st, ctx) {
    next(st, ctx);
  },
  input(st, s, m, ctx) {
    if (st.phase === 'intro' && m.a === 'go' && s === st.P[0]) return next(st, ctx);
    if (st.phase !== 'play' || s !== st.turn) return;
    if (m.a === 'letter')
      guess(
        st,
        s,
        String(m.v || '')
          .toUpperCase()
          .slice(0, 1),
        ctx,
      );
    if (m.a === 'solve') solve(st, s, m.v, ctx);
  },
  gone(st, s, ctx) {
    if (st.phase === 'play' && st.turn === s) arm(st, ctx, 1500);
  },
  pub(st) {
    const show = st.phase === 'end' || st.phase === 'done';
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      round: st.round,
      rounds: st.rounds,
      cat: st.cat,
      used: st.used,
      pops: st.pops,
      POPS,
      turn: st.turn,
      scores: st.scores,
      k: st.k,
      last: st.last,
      saved: st.saved,
      dl: st.dl,
      board: st.word
        .split('')
        .map(c => (c === ' ' ? ' ' : show || st.used.includes(c) ? c : '_'))
        .join(''),
      won: st.won || null,
    };
  },
};
function next(st, ctx) {
  if (st.round >= st.rounds) return end(st, ctx);
  const seen = new Set(ctx.saved.seen.tvhang || []);
  let pool = BANK.filter(x => !seen.has(x[0]));
  if (pool.length < 3) {
    ctx.saved.seen.tvhang = [];
    pool = BANK;
  }
  const [w, c] = pool[Math.floor(ctx.rng() * pool.length)];
  (ctx.saved.seen.tvhang = ctx.saved.seen.tvhang || []).push(w);
  ctx.persist();
  st.round++;
  st.word = w;
  st.cat = c;
  st.used = [];
  st.pops = 0;
  st.won = null;
  st.phase = 'play';
  st.turn = st.P[(st.round - 1) % st.P.length];
  st.k++;
  st.last = { k: st.k, kind: 'new' };
  arm(st, ctx);
}
function arm(st, ctx, ms) {
  // turn clock; a seat with no phone guesses a common letter after a short wait
  ctx.cancel(st.tm);
  const s = st.turn,
    k = st.k,
    away = !ctx.isOn(s) && !(ctx.isBot && ctx.isBot(s));
  const t = ms || (away ? 2500 : TURN_MS * ctx.tmul);
  st.dl = Date.now() + t;
  st.tm = ctx.after(
    t,
    () => {
      if (st.phase === 'play' && st.turn === s && st.k === k) {
        const c = 'ETAOINSRHLDCUMPGBYFWKVXZJQ'.split('').find(x => !st.used.includes(x));
        guess(st, s, c, ctx);
      }
    },
    s,
  );
}
const pass = st => {
  st.turn = st.P[(st.P.indexOf(st.turn) + 1) % st.P.length];
};
function guess(st, s, c, ctx) {
  if (!/^[A-Z]$/.test(c) || st.used.includes(c)) return;
  st.used.push(c);
  const n = st.word.split('').filter(x => x === c).length;
  st.k++;
  if (n) {
    st.scores[s] += 10 * n;
    st.last = { k: st.k, kind: 'hit', by: s, c, n, pts: 10 * n };
    if (!hidden(st).length) return roundWon(st, s, 50, ctx);
    return arm(st, ctx);
  }
  st.pops++;
  st.last = { k: st.k, kind: 'miss', by: s, c };
  if (st.pops >= POPS) return roundLost(st, ctx);
  pass(st);
  arm(st, ctx);
}
function solve(st, s, v, ctx) {
  const g = norm(v);
  if (!g) return;
  st.k++;
  if (g === st.word) {
    const left = st.word
      .replace(/ /g, '')
      .split('')
      .filter(c => !st.used.includes(c)).length;
    return roundWon(st, s, 50 + 10 * left, ctx, true);
  }
  st.pops++;
  st.last = { k: st.k, kind: 'wrong', by: s, guess: g.slice(0, 40) };
  if (st.pops >= POPS) return roundLost(st, ctx);
  pass(st);
  arm(st, ctx);
}
function roundWon(st, s, bonus, ctx, solved) {
  ctx.cancel(st.tm);
  st.scores[s] += bonus;
  st.saved++;
  st.won = s;
  st.phase = 'end';
  st.k++;
  st.last = { k: st.k, kind: solved ? 'solved' : 'done', by: s, pts: bonus };
  st.log.push({ w: st.word, by: s });
  ctx.lavi('cheer', `${ctx.names[s]} got it. ${st.word.toLowerCase()}.`);
  st.tm = ctx.after(NEXT_MS, () => next(st, ctx));
}
function roundLost(st, ctx) {
  ctx.cancel(st.tm);
  st.phase = 'end';
  st.k++;
  st.last = { k: st.k, kind: 'lost' };
  st.log.push({ w: st.word, by: null });
  ctx.lavi('smug', `Out of guesses. It was ${st.word.toLowerCase()}.`);
  st.tm = ctx.after(NEXT_MS, () => next(st, ctx));
}
function end(st, ctx) {
  st.phase = 'done';
  const P = st.P,
    nm = s => ctx.names[s] || s;
  if (P.length === 1)
    return ctx.finish(
      st.saved ? P[0] : 'coop-lose',
      `${st.saved} of ${st.rounds} phrases saved · ${st.scores[P[0]]} points`,
      [{ s: P[0], t: 'Points', v: String(st.scores[P[0]]) }],
    );
  const top = Math.max(...P.map(s => st.scores[s])),
    w = P.filter(s => st.scores[s] === top);
  const hl = [...P]
    .sort((a, b) => st.scores[b] - st.scores[a])
    .slice(0, 3)
    .map(s => ({ s, t: 'Points', v: String(st.scores[s]) }));
  ctx.finish(
    w.length > 1 ? 'tie' : w[0],
    w.length > 1 ? `${andList(w.map(nm))} tie on ${top} points` : `${nm(w[0])} wins with ${top} points`,
    hl,
  );
}
module.exports._t = { next, guess, solve, norm };

(window.TV3D_MODS=window.TV3D_MODS||{})["tvhang"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvhang"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvhang"})||module.exports})();
