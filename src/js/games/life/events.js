/* what is on each space: picture, short name on the board, and everything that can happen there */
const LIFE_FACES = {
  0: ['books', ''],
  1: ['🏅', 'HONORS'],
  2: ['🏖', ''],
  3: ['club', 'CLUB'],
  4: ['coffee', ''],
  5: ['✂', ''],
  6: ['globe', 'ABROAD'],
  7: ['🎓', ''],
  8: ['💻', ''],
  11: ['radio', ''],
  12: ['dog', 'PET'],
  13: ['🚗', ''],
  15: ['🚓', ''],
  16: ['flag', 'RACE'],
  17: ['🎤', ''],
  19: ['cake', 'PARTY'],
  21: ['music', 'DANCE'],
  23: ['✈', ''],
  26: ['signpost', 'SPIN'],
  27: ['trophy', ''],
  31: ['balloon', 'DREAM'],
  32: ['chest', ''],
  34: ['🐾', ''],
  38: ['tornado', ''],
  39: ['kite', 'KIDS'],
  40: ['bulb', ''],
  44: ['🌄', 'PARKS'],
  46: ['openbook', ''],
  47: ['🚗', ''],
  48: ['parachute', 'THRILL'],
  50: ['tent', 'CAMP'],
  51: ['🩺', ''],
  52: ['🏅', ''],
  54: ['tv', ''],
  55: ['⚖', ''],
  56: ['📐', ''],
  59: ['🔧', ''],
  60: ['📰', ''],
  63: ['frame', 'FAMILY'],
  64: ['📈', 'STOCKS'],
  66: ['🏚', ''],
  67: ['💼', ''],
  69: ['🍎', ''],
  70: ['down', 'STOCKS'],
  71: ['tower', 'EUROPE'],
  73: ['ticket', ''],
  74: ['🍳', ''],
  75: ['fish', 'FISHING'],
  77: ['gift', 'PARTY'],
  78: ['🌅', 'FAREWELL'],
  80: ['popcorn', ''],
  81: ['bike', ''],
  82: ['guitar', ''],
  83: ['camera', ''],
  84: ['ball', 'TEAM'],
  85: ['🎉', 'DANCE'],
  86: ['boat', 'LAKE'],
  87: ['trophy', ''],
  88: ['💰', ''],
  89: ['guitar', 'BAND'],
  90: ['flower', 'GARDEN'],
  91: ['rocket', 'STARS'],
  92: ['🎡', 'FAIR'],
  93: ['bike', 'SPIN'],
  94: ['📈', 'STOCKS'],
  95: ['gift', 'GIFTS'],
  96: ['flower', ''],
  97: ['camera', ''],
  98: ['👑', ''],
  99: ['boat', 'DREAM'],
  100: ['gift', 'GIFTS'],
  101: ['📈', 'STOCKS'],
  102: ['guitar', ''],
  103: ['👑', ''],
  104: ['boat', 'SAIL'],
  105: ['🎡', 'FUN'],
  106: ['bike', 'BIKE'],
  107: ['rocket', 'SPACE'],
  108: ['ball', 'KIDS'],
  109: ['shoe', 'KIDS'],
  110: ['🏖', 'DREAM'],
  111: ['signpost', 'SPIN'],
  112: ['ball', ''],
  113: ['camera', ''],
  114: ['rocket', 'SPACE'],
  115: ['bike', 'HOBBY'],
  116: ['🎓', 'KIDS'],
  117: ['signpost', 'SPIN'],
  118: ['💰', ''],
  119: ['boat', 'CRUISE'],
  120: ['flower', 'ROSES'],
  121: ['guitar', 'MUSIC'],
  122: ['balloon', 'DREAM'],
  123: ['🎉', 'PARTY'],
};
const LIFE_HAPPENS = {
  0: ['Buy textbooks', 'Buy art supplies', 'Pay for lab gear', 'Return library books late'],
  1: ['Make the dean’s list', 'Win the science fair', 'Give the class speech', 'Win the chess final'],
  2: ['Spring break trip', 'Road trip with friends', 'Ski weekend', 'Theme park weekend'],
  3: ['Join a study group', 'Join the drama club', 'Start a movie club', 'Make the swim team'],
  4: ['Part-time job', 'Weekend shift at the café', 'Extra babysitting', 'Summer job by the pool'],
  5: ['Haircut', 'New hair color', 'Fancy prom hairdo', 'Fix a homemade haircut'],
  6: ['Study abroad', 'Spend a semester in Paris', 'Learn Italian in Rome', 'Exchange year in Japan'],
  7: ['Win a scholarship', 'Win an essay contest', 'Win the robot contest', 'Get a research prize'],
  8: ['New laptop', 'Website for your band', 'Laptop meets soda', 'Upgrade your gaming setup'],
  11: ['Win a radio contest', 'Guess the jelly beans', 'Win at karaoke', 'Win a dance-off'],
  12: ['Adopt a puppy', 'Rescue a kitten', 'Adopt two bunnies', 'Give an old dog a home'],
  13: ['Flat tire', 'Keys locked in the car', 'Dead battery', 'Run out of gas'],
  15: ['Parking ticket', 'Expired license plate', 'Parked by a fire hydrant', 'Car got towed'],
  16: ['Run a marathon', 'Bike across the state', 'Swim across the lake', 'Finish a mud run'],
  17: ['Concert tickets', 'Comedy show', 'Night at the musical', 'Magic show'],
  19: ['Birthday party', 'Surprise party', 'Housewarming party', 'Costume party'],
  21: ['Learn to salsa', 'Learn to tap dance', 'Learn to waltz', 'Join a dance crew'],
  23: ['Honeymoon flight', 'Flight to Hawaii', 'Helicopter tour', 'Seat in first class'],
  26: ['Find a shortcut', 'All green lights', 'Wind at your back', 'Beat the traffic'],
  27: ['Win a cooking contest', 'Grow the biggest pumpkin', 'Best chili in town', 'Win the pie contest'],
  31: ['African safari', 'See the northern lights', 'Sail around the islands', 'Hot-air balloon trip'],
  32: ['Find buried treasure', 'Find gold in the attic', 'Sell a rare comic book', 'Find a lost painting'],
  34: ['Vet bill', 'The dog ate a sock', 'Cat dentist', 'Parrot check-up'],
  38: ['Tornado damage', 'Tree falls on the house', 'Flooded basement', 'Kitchen fire'],
  39: ['Kids’ lemonade stand', 'Kids star in a commercial', 'Kids win the talent show', 'Kids’ band plays a wedding'],
  40: ['Invent a gadget', 'Your app is a hit', 'Design a hit toy', 'Invent a new ice cream'],
  44: ['See the Grand Canyon', 'Visit Niagara Falls', 'Camp under the stars', 'Hike to a waterfall'],
  46: ['Write a best seller', 'Sell a movie script', 'Record a hit song', 'Write a cookbook'],
  47: ['Car accident', 'Back into a mailbox', 'Engine trouble', 'Shopping cart hits your car'],
  48: ['Learn to skydive', 'Go bungee jumping', 'Swim with dolphins', 'Climb a mountain'],
  50: ['Summer camp', 'New braces', 'Piano lessons', 'Big school trip'],
  51: ['Doctor visit', 'Ski accident', 'Broken arm', 'New glasses'],
  52: ['Big game tickets', 'Tennis lessons', 'Signed jersey', 'Day at the ballpark'],
  54: ['Win a game show', 'Win a TV quiz', 'Win a baking show', 'Win a singing show'],
  55: ['Lawsuit', 'Fence fight with a neighbor', 'Write your will', 'Read the fine print'],
  56: ['Bridge toll', 'Fix the balcony', 'Plans for a new deck', 'Build a carport'],
  59: ['Car repair', 'New brakes', 'Oil change', 'New tires'],
  60: ['Newspaper ad', 'Magazine subscription', 'Ad for your yard sale', 'Framed front page'],
  63: ['Grandkids visit', 'Family reunion', 'Make a family album', 'Dance at a family wedding'],
  66: ['Roof leaks', 'Burst pipe', 'Hail breaks the windows', 'Termites'],
  67: ['New phone', 'New couch', 'New washing machine', 'Huge new TV'],
  69: ['Tutoring', 'Spanish lessons', 'Painting class', 'Guitar lessons'],
  71: ['Tour Europe', 'See the Eiffel Tower', 'Eat your way across Italy', 'Castle tour in Scotland'],
  73: ['Hit the lottery', 'Lucky scratch card', 'Win a big raffle', 'Win a new boat'],
  74: ['Dinner party', 'Fancy anniversary dinner', 'Cooking class', 'Cook for the whole street'],
  75: ['Teach a grandkid to fish', 'Build a treehouse', 'Fly kites with the grandkids', 'Teach a grandkid to bake'],
  77: ['Golden anniversary', 'Class reunion', 'Big birthday bash', 'Block party for you'],
  78: ['Retirement party', 'Get a gold watch', 'Sunset cruise', 'Pass on the family recipe'],
  80: ['Movie night snacks', 'Popcorn for the whole dorm', 'Two movies in one day', 'Snacks for the study group'],
  81: ['Buy a bike', 'Fix a flat tire', 'New bike helmet', 'Bike tune-up'],
  82: ['Play guitar at a café', 'Teach guitar lessons', 'Play at a wedding', 'Street music on Saturday'],
  83: ['Win a photo contest', 'Take photos at a wedding', 'Sell your best photos', 'Take the class pictures'],
  84: ['Make the soccer team', 'Score the winning goal', 'Win the penalty shootout', 'Captain the soccer team'],
  85: ['Go to the big dance', 'Throw a toga party', 'Dance until sunrise', 'Win the costume contest'],
  86: ['Learn to sail', 'Summer at the lake', 'Paddle down a river', 'Learn to water-ski'],
  87: ['Win a puzzle contest', 'Win the trivia night', 'Win a snowman contest', 'Win a board game marathon'],
  88: ['Find money in an old coat', 'Great day at the yard sale', 'Win at bingo', 'Sell an old guitar'],
  89: ['Start a band', 'Play your first concert', 'Learn the drums', 'Write a love song'],
  90: ['Plant a garden', 'Grow giant sunflowers', 'Keep bees', 'Start a vegetable patch'],
  91: ['See a rocket launch', 'Watch a meteor shower', 'Spot Saturn with a telescope', 'Visit a space museum'],
  92: ['Day at the fair', 'Win a giant teddy bear', 'Ride the tallest Ferris wheel', 'Enter the pumpkin race'],
  93: ['Take the bike path', 'New bike, top speed', 'Downhill all the way', 'No traffic today'],
  95: [
    'Friends send presents',
    'You move into your first home',
    'Everybody loves your cooking',
    'Friends pay you back',
  ],
  96: ['Win the garden show', 'Sell your best roses', 'Grow a rare orchid', 'Win best flower shop window'],
  97: ['Your photo makes the cover', 'Your pet video goes viral', 'Win a film contest', 'Sell a painting'],
  98: ['Win a talent contest', 'Crowned chess champion', 'Win the spelling bee', 'Win a dance trophy'],
  99: ['Cruise around the world', 'Sail to a tropical island', 'Houseboat vacation', 'Swim with sea turtles'],
  100: ['Baby shower', 'First anniversary', 'New home gifts', 'Big family dinner'],
  102: ['Your song is in a commercial', 'Your band goes on tour', 'Sell out a concert', 'Write a movie theme'],
  103: ['Win a national cook-off', 'Win a big design prize', 'Win a world record prize', 'Win business of the year'],
  104: ['Sail to an island', 'See whales up close', 'Catch the big wave', 'Explore a shipwreck'],
  105: ['Ride every roller coaster', 'See the circus', 'Night at the carnival', 'Ride a cable car'],
  106: ['Bike along the coast', 'Ride a mountain trail', 'Finish a triathlon', 'Tandem ride at sunset'],
  107: ['Float like an astronaut', 'Name a star', 'Build a model rocket', 'See a total eclipse'],
  108: [
    'Kids win the championship',
    'Kids win the tournament',
    'Kids win a sports prize',
    'Kids score the winning goal',
  ],
  109: [
    'Kids need new shoes',
    'Kids outgrow their coats',
    'Kids lose a mitten again',
    'Kids wear holes in their socks',
  ],
  110: ['Family beach vacation', 'Snorkel at a coral reef', 'Ride horses on the beach', 'Surf trip to Hawaii'],
  111: ['Shortcut through the woods', 'Open road ahead', 'Free toll road', 'Early bird gets ahead'],
  112: ['Your team wins the cup', 'Win the city league', 'Win the final match', 'Coach of the year prize'],
  113: ['Star in a commercial', 'Sell your vacation photos', 'Your blog takes off', 'Win a nature photo prize'],
  114: ['Discover a comet', 'Take a zero-gravity flight', 'Visit an observatory', 'Meet an astronaut'],
  115: ['Restore an old motorcycle', 'Ride across the country', 'Join a motorcycle club', 'Build your own bike'],
  116: ['Kids graduate', 'Kids get great jobs', 'Kids pay you back', 'Kids open a restaurant'],
  117: ['Second wind', 'New shoes, big steps', 'Fast lane', 'Everything goes right today'],
  118: [
    'Inherit a coin collection',
    'Sell your old records',
    'Your old toys are worth a lot',
    'Sell the family recipe',
  ],
  119: ['River cruise in Egypt', 'Cruise past the glaciers', 'Learn to fish at sea', 'Gondola ride in Venice'],
  120: ['Grow a prize rose', 'Open your garden to the town', 'Plant a family tree', 'Win the village flower show'],
  121: ['Learn the piano at last', 'Sing in a choir', 'Play in a jazz band', 'Dance at every wedding'],
  122: ['Trip to Antarctica', 'Ride the longest train', 'Visit every continent', 'See the pyramids'],
  123: ['Old friends visit', 'Your whole family visits', 'Street named after you', 'Party in the garden'],
};
/* the start is different in every game, and the two players never get the same one on a space; both phones work out the same */
function lifeHappening(game, seat, i) {
  const item = lifeItem(game, i),
    list = (lifeIsWizard() && LIFE_WIZARD_HAPPENS[item]) || LIFE_HAPPENS[item];
  if (!list) return LIFE_SPACES[item].txt;
  const start = Math.floor(+game.createdAt / 1000) || 0;
  return list[(start + item * 7 + (seat === 'p2' ? 1 : 0)) % list.length];
}
/*
 * the board of one game: a list of numbers into LIFE_SPACES, 80 for a regular life and 120 for a long one. Pay Days and stop signs
 * keep their place. On each stretch of road the other spaces change places, and some are swapped for spare ones of the same kind, so
 * careers and insurance always have theirs.
 */
const lifeNumbers = (from, count) => Array.from({ length: count }, (_, i) => from + i);
const LIFE_STRETCHES = [
  [0, 8],
  [10, 21],
  [23, 34],
  [36, 52],
  [53, 69],
  [70, 78],
];
/* the long road: the last stretch moves up, two bends come before it */
const LIFE_LONG_STRETCHES = [...LIFE_STRETCHES.slice(0, 5), [110, 118], [71, 89], [91, 109]];
/* spaces with much the same picture: no more than two of a group on one board, three at wizard school */
const LIFE_ALIKE = [
  [81, 93, 106, 115],
  [82, 89, 102, 121],
  [83, 97, 113],
  [84, 108, 112],
  [86, 99, 104, 119, 167, 177],
  [90, 96, 120, 171],
  [91, 107, 114],
  [85, 92, 105],
  [27, 87, 98, 103, 164],
  [31, 122, 162],
  [19, 95, 100, 149, 174],
];
const LIFE_ALIKE_WIZARD = [
  [0, 46, 69, 158],
  [1, 7, 21, 63, 87, 114, 156],
  [2, 13, 47, 52, 56, 81, 84, 93, 106, 110, 112, 115, 134, 167],
  [3, 85, 92, 123, 166],
  [4, 39, 50, 51, 67, 117, 132, 141],
  [5, 74, 150, 169],
  [6, 71, 122, 145],
  [11, 54, 64, 70, 83, 94, 101, 113, 128, 154, 173, 176],
  [12, 86, 138, 172, 175],
  [15, 26, 111, 136, 170],
  [16, 78, 91, 99, 107, 137, 177],
  [17, 38, 66, 82, 89, 102, 119, 153, 165],
  [19, 77, 149, 174],
  [23, 31, 48, 104, 108, 130, 152, 162],
  [27, 59, 80, 103, 129, 164],
  [32, 73, 118, 125],
  [40, 75, 98, 121, 146],
  [90, 96, 105, 120, 157, 171],
  [109, 116, 126, 133, 142, 148, 161],
];
const lifeIsStop = square => 'GMHRXV'.includes(square.t);
const lifeKind = square =>
  square.t === '$'
    ? square.amt > 0
      ? 'win'
      : 'cost'
    : square.t === 'L'
      ? 'life'
      : 'CYSO+Q'.includes(square.t)
        ? 'twist'
        : '';
function lifeDeal(random, long, wizard) {
  const mix = list => {
    for (let i = list.length - 1; i > 0; i--) {
      const k = Math.floor(random() * (i + 1));
      [list[i], list[k]] = [list[k], list[i]];
    }
    return list;
  };
  const board = long
      ? [...lifeNumbers(0, 70), ...lifeNumbers(LIFE_LATER_AT, 40), ...lifeNumbers(70, 10)]
      : lifeNumbers(0, 80),
    alike = wizard ? LIFE_ALIKE_WIZARD : LIFE_ALIKE,
    most = wizard ? 3 : 2,
    dealtAlike = alike.map(() => 0),
    spares = [...LIFE_MORE.map((x, k) => [x[0], 80 + k]), ...LIFE_LATER_MORE];
  const group = item => alike.findIndex(list => list.includes(item));
  /* the first cards of the pile, but one too many of a group goes back under it */
  const draw = (pile, count) => {
    const fresh = [],
      again = [];
    for (const item of pile) {
      const g = group(item);
      if (fresh.length < count && (g < 0 || dealtAlike[g] < most)) {
        fresh.push(item);
        if (g >= 0 && lifeKind(LIFE_SPACES[item])) dealtAlike[g]++;
      } else again.push(item);
    }
    return [...fresh, ...again].slice(0, count);
  };
  (long ? LIFE_LONG_STRETCHES : LIFE_STRETCHES).forEach(([from, to], stretch) => {
    const places = lifeNumbers(from, to - from + 1).filter(
        i => LIFE_SPACES[board[i]].t !== 'P' && !lifeIsStop(LIFE_SPACES[board[i]]),
      ),
      spare = spares.filter(x => x[0] === stretch).map(x => x[1]),
      dealt = [];
    for (const kind of ['', 'win', 'cost', 'life', 'twist']) {
      const own = places.map(i => board[i]).filter(item => lifeKind(LIFE_SPACES[item]) === kind),
        more = kind ? spare.filter(item => lifeKind(LIFE_SPACES[item]) === kind) : [];
      dealt.push(...draw(mix([...own, ...more]), own.length));
    }
    const cup = wizard ? LIFE_CUPS.find(x => x[0] === stretch) : null,
      spots = dealt.map((item, k) => k).filter(k => 'L$CO+'.includes(LIFE_SPACES[dealt[k]].t));
    if (cup) dealt[mix(spots)[0]] = cup[1];
    mix(dealt).forEach((item, k) => (board[places[k]] = item));
  });
  return board;
}
/* a game that began before boards were dealt has the first one */
const lifeItem = (game, i) => (game.board && game.board.length >= 80 ? game.board[i] : i);
const lifeCount = game => (game.board && game.board.length >= 80 ? game.board.length : 80);
const lifeSpace = (game, i) => LIFE_SPACES[lifeItem(game, i)];
/* 32 x 32 drawings, the same as on the big screen */
const LIFE_ART = {
  bike: '<path fill="none" d="M7 21l5-9h9l4 9M12 12l5 9h-10M17 21l4-9M11 9h-3M20 8h4"  stroke-width="2.2"/><circle cx="7" cy="21" r="5" fill="none"/><circle cx="25" cy="21" r="5" fill="none"/><circle cx="17" cy="21" r="2" fill="#F2559A"/>',
  guitar:
    '<path fill="none" d="M19 13L27 5"  stroke-width="3.6"/><path fill="#A9693A" d="M25 3l4 4-2.5 2-4-4z"/><path fill="#F6B73C" d="M12 11q4-2 6 0t2 5q0 2-3 3 0 8-7 9-7 0-7-7 1-5 7-6 1-2 2-4z"/><circle cx="13" cy="19" r="2.6" fill="#2A2D3A"/><path fill="none" d="M8 24l3-3"/>',
  popcorn:
    '<path fill="#FFF3C4" d="M7 13q-3-3 0-5 0-4 4-3 2-3 5-1 3-2 5 1 4-1 4 3 3 2 0 5z"/><path fill="#fff" d="M6 12h20l-3 17H9z"/><path fill="#E5503C" d="M10 12h4l.6 17h-2.6zM18 12h4l-2 17h-2.6z"/>',
  shoe: '<path fill="#4C9BF0" d="M3 9l6 2q3-1 4-4l4 1 4 8q7 1 8 7H3z"/><path fill="#fff" d="M3 23h26v2q0 2-2 2H5q-2 0-2-2z"/><path fill="none" d="M14 12l4-1.5M15.5 15l4-1.5"/>',
  camera:
    '<rect x="11" y="5" width="10" height="6" rx="2" fill="#2A2D3A"/><rect x="3" y="9" width="26" height="18" rx="3.5" fill="#C9CFDB"/><circle cx="16" cy="18" r="6.5" fill="#fff"/><circle cx="16" cy="18" r="4" fill="#4C9BF0"/><rect x="6" y="12" width="4" height="2.6" rx="1" fill="#E5503C"/><circle cx="25" cy="13" r="1.4" fill="#F6B73C"/>',
  ball: '<circle cx="16" cy="16" r="12" fill="#fff"/><path fill="#2A2D3A" d="M16 11l5 3.6-2 5.800h-6l-2-5.800z"/><path fill="none" d="M16 11V4.500M21 14.600l6-2.600M19 20.400l3.5 5.500M13 20.400l-3.5 5.500M11 14.600l-6-2.6"/>',
  boat: '<path fill="none" d="M16 3v20"/><path fill="#fff" d="M17.5 5q9 6 9 14h-9z"/><path fill="#F2559A" d="M14.5 8q-7 5-8 11h8z"/><path fill="#4C9BF0" d="M3 22h26q-2 7-7 7H10q-5 0-7-7z"/>',
  flower:
    '<path fill="none" d="M16 17v12M16 25q-5 0-6-4M16 27q5 0 6-4" stroke="#3FB56B" stroke-width="2.6"/><circle cx="16" cy="5.5" r="3.8" fill="#F2559A"/><circle cx="21.5" cy="9.5" r="3.8" fill="#F2559A"/><circle cx="19.5" cy="15.5" r="3.8" fill="#F2559A"/><circle cx="12.5" cy="15.5" r="3.8" fill="#F2559A"/><circle cx="10.5" cy="9.5" r="3.8" fill="#F2559A"/><circle cx="16" cy="11" r="3.4" fill="#F6B73C"/>',
  rocket:
    '<path fill="#E5503C" d="M10 17l-5 6 6-1zM22 17l5 6-6-1z"/><path fill="#fff" d="M16 2q7 6 6 20H10Q9 8 16 2z"/><circle cx="16" cy="12" r="3" fill="#4C9BF0"/><path fill="#F6B73C" d="M12.5 22h7L16 30z"/>',
  '🎉': '<path fill="#F2559A" d="M4 28L11 10l11 11z"/><path fill="none" d="M7.5 19l5.5 5.5M9.5 14l8 8" stroke="#fff" stroke-width="2"/><path fill="none" d="M18 11q0-5 4-6M21 14q4-4 8-1"/><circle cx="27" cy="7" r="2" fill="#F6B73C"/><circle cx="15" cy="5" r="2" fill="#4C9BF0"/><circle cx="27" cy="20" r="2" fill="#3FB56B"/>',
  '💰': '<path fill="#D9A15B" d="M12 9h8q8 7 8 13t-6 6H10q-6 0-6-6 0-6 8-13z"/><path fill="#D9A15B" d="M11 4h10l-2 5h-6z"/><path fill="none" d="M11.5 9h9" stroke="#F2559A" stroke-width="2.6"/><path fill="none" d="M19 16q-6-2-6 1.2 0 1.8 3 2.2t3 2.2q0 3-6 1.2M16 13.5v12" stroke="#fff" stroke-width="2.2"/>',
  '🎡': '<path fill="#2A2D3A" d="M13 26h6l1.5 3.5h-9z"/><circle cx="16" cy="15" r="12" fill="#fff"/><g stroke-width="1"><path fill="#F2559A" d="M16 15V4.5A10.5 10.5 0 0 1 25.1 9.75z"/><path fill="#F6B73C" d="M16 15l9.1-5.25a10.5 10.5 0 0 1 0 10.5z"/><path fill="#3FB56B" d="M16 15l9.1 5.25A10.5 10.5 0 0 1 16 25.5z"/><path fill="#4C9BF0" d="M16 15v10.5a10.5 10.5 0 0 1-9.1-5.25z"/><path fill="#9B6BE0" d="M16 15l-9.1 5.25a10.5 10.5 0 0 1 0-10.5z"/><path fill="#E5503C" d="M16 15L6.9 9.75A10.5 10.5 0 0 1 16 4.5z"/></g><circle cx="16" cy="15" r="2.8" fill="#fff"/>',
  '👑': '<path fill="#F6B73C" d="M4 25L2.5 9.5l7 5.5L16 5l6.5 10 7-5.5L28 25z"/><circle cx="16" cy="20" r="2.2" fill="#F2559A"/><circle cx="9" cy="20.5" r="1.5" fill="#4C9BF0"/><circle cx="23" cy="20.5" r="1.5" fill="#4C9BF0"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M6.5 15.5l.6 5"/>',
  books:
    '<rect x="4" y="21" width="22" height="7" rx="1.5" fill="#4C9BF0"/><rect x="7" y="13.5" width="20" height="7.5" rx="1.5" fill="#F2559A"/><rect x="5" y="6" width="19" height="7.5" rx="1.5" fill="#F6B73C"/><path fill="none" d="M9 21v7M12 13.5V21M9 6v7.5"/>',
  club: '<circle cx="9" cy="12" r="4" fill="#FFD9B8"/><circle cx="23" cy="12" r="4" fill="#FFD9B8"/><path fill="#4C9BF0" d="M2 27q0-9 7-9t7 9z"/><path fill="#3FB56B" d="M16 27q0-9 7-9t7 9z"/><circle cx="16" cy="9" r="4.6" fill="#FFD9B8"/><path fill="#F2559A" d="M8 28q0-11 8-11t8 11z"/>',
  coffee:
    '<path fill="none" d="M11 9q-2-2.5 0-5M17 9q-2-2.5 0-5"/><path fill="none" d="M23 15h2.5a4 4 0 0 1 0 8H23"  stroke-width="2.6"/><path fill="#fff" d="M5 12h18v9q0 6-6 6h-6q-6 0-6-6z"/><path fill="#A9693A" d="M5 12h18v3H5z"/><path fill="#F2559A" d="M14 24l-3.4-3.3a2 2 0 0 1 3.4-2 2 2 0 0 1 3.4 2z"  stroke="none"/>',
  globe:
    '<path fill="#A9693A" d="M10 28h12l-3-3h-6z"/><circle cx="16" cy="14" r="10.5" fill="#4C9BF0"/><path fill="#3FB56B" d="M9 7q5-3 8 0 1 4-3 5-2 4-5 2-3-3 0-7zM18 14q5-2 7 1-1 6-5 7-4-3-2-8z"/>',
  radio:
    '<path fill="none" d="M10 11L22 4"  stroke-width="2.4"/><rect x="3" y="11" width="26" height="17" rx="3.5" fill="#E5503C"/><circle cx="11" cy="20" r="5" fill="#FFF1D6"/><circle cx="11" cy="20" r="1.6" fill="#2A2D3A"/><rect x="19" y="14.5" width="7" height="4" rx="1" fill="#fff"/><circle cx="20.5" cy="23.5" r="1.6" fill="#F6B73C"/><circle cx="25" cy="23.5" r="1.6" fill="#F6B73C"/>',
  dog: '<path fill="#A9693A" d="M6 9q-4 1-3 9 1 4 5 3zM26 9q4 1 3 9-1 4-5 3z"/><path fill="#E0A86A" d="M7 13q0-8 9-8t9 8v5q0 9-9 9t-9-9z"/><path fill="#fff" d="M11 21q0-4 5-4t5 4-5 5-5-5z"/><circle cx="12" cy="14" r="1.5" fill="#2A2D3A"/><circle cx="20" cy="14" r="1.5" fill="#2A2D3A"/><path fill="#2A2D3A" d="M13.8 18.5h4.4L16 21z"/><path fill="#F2559A" d="M14.5 23h3v2.5a1.5 1.5 0 0 1-3 0z"  stroke-width="1"/>',
  flag: '<path fill="none" d="M7 3v26"  stroke-width="3"/><path fill="#fff" d="M7 5h20v14H7z"/><path fill="#2A2D3A" d="M7 5h5v4.7H7zM17 5h5v4.7h-5zM12 9.7h5v4.6h-5zM22 9.7h5v4.6h-5zM7 14.3h5V19H7zM17 14.3h5V19h-5z"  stroke="none"/><path fill="none" d="M7 5h20v14H7z"/>',
  cake: '<path fill="#F6B73C" d="M16 2q3 3 0 5-3-2 0-5z"/><rect x="14.8" y="7" width="2.4" height="6" rx="0.6" fill="#fff"/><rect x="7" y="12" width="18" height="8" rx="2.5" fill="#F2559A"/><rect x="3" y="19" width="26" height="9" rx="2.5" fill="#FFF1D6"/><path fill="none" d="M3 22q3 3.5 6.5 0t6.5 0 6.5 0 6.5 0"  stroke="#F2559A" stroke-width="2.6"/>',
  music:
    '<path fill="#8E5BE0" d="M11 6l15-3v18h-4V9.5L15 11v13h-4z"/><ellipse cx="10.5" cy="24.5" rx="5" ry="4" fill="#8E5BE0"/><ellipse cx="21.5" cy="21.5" rx="5" ry="4" fill="#8E5BE0"/>',
  signpost:
    '<rect x="14.3" y="3" width="3.4" height="26" rx="1" fill="#A9693A"/><path fill="#3FB56B" d="M5 6h17l5 4-5 4H5z"/><path fill="#F6B73C" d="M27 16H10l-5 4 5 4h17z"/><path fill="none" d="M10 10h9M14 20h9"  stroke="#fff" stroke-width="2"/>',
  trophy:
    '<path fill="none" d="M8 7H3.5q0 8 6.5 8M24 7h4.5q0 8-6.5 8"  stroke-width="2.6"/><path fill="#F6B73C" d="M8 4h16v8q0 8-8 8t-8-8z"/><rect x="14" y="19" width="4" height="5" rx="0.5" fill="#F6B73C"/><rect x="9" y="23.5" width="14" height="5" rx="1.5" fill="#A9693A"/><path fill="#fff" d="M16 7l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z"  stroke-width="1"/>',
  balloon:
    '<path fill="#E5503C" d="M16 2a10 10 0 0 1 10 10q0 5-7 10h-6Q6 17 6 12A10 10 0 0 1 16 2z"/><path fill="#F6B73C" d="M16 2q-5 4-5 10t3 10h4q3-4 3-10T16 2z"/><path fill="none" d="M13 22l.5 3M19 22l-.5 3"/><rect x="12" y="24.5" width="8" height="5" rx="1.2" fill="#A9693A"/>',
  chest:
    '<path fill="#A9693A" d="M3 14q0-8 7-8h12q7 0 7 8z"/><rect x="3" y="15" width="26" height="13" rx="2" fill="#A9693A"/><path fill="#F6B73C" d="M6 15q3-4 6-1 3-4 6 0 4-3 8 1z"/><rect x="13" y="15" width="6" height="7" rx="1" fill="#F6B73C"/><circle cx="16" cy="18.5" r="1.2" fill="#2A2D3A"/><path fill="none" d="M8 15v13M24 15v13"  stroke-width="1.4"/>',
  tornado:
    '<path fill="#C9CFDB" d="M4 5h24q1 4-2 5H7Q3 9 4 5z"/><path fill="#AEB6C6" d="M7 10h19q0 4-3 5H11q-4-1-4-5z"/><path fill="#C9CFDB" d="M11 15h12q0 4-3 5h-6q-3-1-3-5z"/><path fill="#AEB6C6" d="M14 20h6q0 6-6 9 2-5 0-9z"/>',
  kite: '<path fill="#F2559A" d="M18 2l9 10-13 8-3-11z"/><path fill="#F6B73C" d="M18 2l-7 7 8 3zM14 20l5-8 8 0z"/><path fill="none" d="M14 20q-7 1-5 5t-5 4"  stroke-width="2.2"/><path fill="#4C9BF0" d="M6 22l4 2-2 3zM12 21l-3 4 4 1z"/>',
  bulb: '<path fill="#F6B73C" d="M16 3a9 9 0 0 1 5 16.5V22H11v-2.5A9 9 0 0 1 16 3z"/><rect x="11" y="22" width="10" height="3" rx="1" fill="#C9CFDB"/><rect x="12.5" y="25" width="7" height="3.4" rx="1.4" fill="#C9CFDB"/><path fill="none" d="M13 13l3 3 3-3M16 16v6"  stroke="#fff" stroke-width="2"/>',
  openbook:
    '<path fill="#F2559A" d="M2 8h28v19H2z"/><path fill="#fff" d="M16 9q-5-4-12-2v17q7-2 12 2zM16 9q5-4 12-2v17q-7-2-12 2z"/><path fill="none" d="M7 11.5q3-.6 6 .6M7 15.5q3-.6 6 .6M19 12.1q3-1.2 6-.6M19 16.1q3-1.2 6-.6"  stroke-width="1.5"/>',
  parachute:
    '<path fill="#4C9BF0" d="M3 14a13 11 0 0 1 26 0q-3-2.5-6.5 0-3-2.5-6.5 0-3.5-2.5-6.5 0Q6 11.5 3 14z"/><path fill="#fff" d="M9.5 14Q10 5 16 3q6 2 6.5 11-3-2.5-6.5 0-3.5-2.5-6.5 0z"/><path fill="none" d="M3 14l11.5 9M29 14l-11.5 9M9.5 14L15 23M22.5 14L17 23"  stroke-width="1.3"/><circle cx="16" cy="22.5" r="2.5" fill="#FFD9B8"/><rect x="13.5" y="24.5" width="5" height="5" rx="1.5" fill="#F2559A"/>',
  tent: '<path fill="#3FB56B" d="M2 27L16 5l14 22z"/><path fill="#2C8C50" d="M16 5l3 5-7 17H2z"  stroke="none"/><path fill="#F6B73C" d="M16 12l6 15H10z"/><path fill="none" d="M16 12v15M2 27h28M14 2.5L18 7.5M18 2.5L14 7.5"/>',
  tv: '<path fill="none" d="M11 3l5 6 6-6"  stroke-width="2.4"/><rect x="3" y="8" width="26" height="18" rx="3.5" fill="#8E5BE0"/><rect x="6" y="11" width="15" height="12" rx="2" fill="#CBE6FF"/><path fill="#F6B73C" d="M13.5 12.5l1.4 2.9 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.3-2.2 3.2-.4z"  stroke-width="1"/><circle cx="25" cy="14" r="1.5" fill="#F6B73C"/><circle cx="25" cy="19" r="1.5" fill="#fff"/><path fill="none" d="M8 26l-1 3M24 26l1 3"/>',
  frame:
    '<rect x="3" y="3" width="26" height="26" rx="3" fill="#F6B73C"/><rect x="7" y="7" width="18" height="18" rx="1" fill="#FFF1D6"/><path fill="#F2559A" d="M16 23l-6.5-6.3a3.8 3.8 0 0 1 6.5-4 3.8 3.8 0 0 1 6.5 4z"/>',
  down: '<rect x="3" y="4" width="26" height="24" rx="4" fill="#fff"/><path fill="none" d="M8 10l5 6 4-3 7 9"  stroke="#E5503C" stroke-width="3.2"/><path fill="none" d="M18.5 22.5h6v-6"  stroke="#E5503C" stroke-width="3.2"/>',
  tower:
    '<path fill="#8E5BE0" d="M14.7 3h2.6l1.5 10 6.7 16h-5.3q-1-6-4.2-6t-4.2 6H6.5l6.7-16z"/><path fill="none" d="M12.5 14h7M10.5 19.5h11"  stroke="#fff" stroke-width="2"/>',
  ticket:
    '<path fill="#F6B73C" d="M3 9h26v4.5a2.8 2.8 0 0 0 0 5.5v4.5H3V19a2.8 2.8 0 0 0 0-5.5z"/><path fill="none" d="M21 10v12.5"  stroke-dasharray="2 2.4"/><path fill="#E5503C" d="M12 11.5l1.5 3 3.3.4-2.4 2.3.6 3.2-3-1.6-3 1.6.6-3.2-2.4-2.3 3.3-.4z"  stroke-width="1"/>',
  fish: '<path fill="#4C9BF0" d="M3 16Q10 6 21 14l7-6q1.5 8 0 16l-7-6Q10 26 3 16z"/><path fill="#8CC6FF" d="M12 10.5q4-5 7-2l-1 4z"/><circle cx="9" cy="15" r="2" fill="#fff"/><circle cx="9" cy="15" r="0.8" fill="#2A2D3A"/><path fill="none" d="M14 12.5q2.5 3.5 0 7"/>',
  gift: '<rect x="5" y="14" width="22" height="14" rx="2" fill="#F2559A"/><rect x="3" y="9" width="26" height="6" rx="1.5" fill="#FF8FC0"/><rect x="14" y="9" width="4" height="19" rx="0.5" fill="#F6B73C"/><path fill="none" d="M16 9Q7 8 9.5 4T16 9q9-1 6.5-5T16 9"  stroke-width="2.6"/>',
  '🏅': '<path fill="#4C9BF0" d="M9 3h6l3 9h-5z"/><path fill="#F2559A" d="M23 3h-6l-3 9h5z"/><circle cx="16" cy="20" r="9" fill="#F6B73C"/><path fill="#fff" d="M16 14.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.5z"/>',
  '🏖': '<path fill="#FFE0A0" d="M2 28q7-8 14-6 8-2 14 6z"/><path fill="none" d="M17 11l-3 15" stroke-width="2.6"/><path fill="#F2559A" d="M5 14Q8 3 19 4.5 29 7 28 18z"/><path fill="#fff" d="M12.5 15.8Q13 7 19 4.5 22 9 20.5 17z"/><circle cx="27" cy="5" r="2.6" fill="#F6B73C"/>',
  '✂': '<path fill="none" d="M11.5 20.5L24 4.5M20.5 20.5L8 4.5" stroke-width="3.2"/><circle cx="9" cy="24" r="4.4" fill="#F2559A"/><circle cx="23" cy="24" r="4.4" fill="#F2559A"/><circle cx="9" cy="24" r="1.7" fill="#fff"/><circle cx="23" cy="24" r="1.7" fill="#fff"/>',
  '🎓': '<path fill="#4A4F60" d="M7 15v7q4 4 9 4t9-4v-7z"/><path fill="#2A2D3A" d="M16 6L2 13l14 7 14-7z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M8 12.5l7-3.5"/><path fill="none" d="M27 14.5V22" stroke="#F2559A" stroke-width="2.4"/><circle cx="27" cy="23.5" r="2.2" fill="#F2559A"/>',
  '💻': '<rect x="6" y="6" width="20" height="15" rx="2.5" fill="#2A2D3A"/><rect x="8.5" y="8.5" width="15" height="10" rx="1" fill="#8CC6FF"/><path fill="#C9CFDB" d="M2.5 22h27l-2 5h-23z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M11 15l3-4"/>',
  '🚗': '<path fill="#F2559A" d="M8 8.5Q8.8 6.5 11 6.5h10q2.2 0 3 2L26 15q3 .8 3 4v4.5H3V19q0-3.2 3-4z"/><path fill="#CBE6FF" d="M10 9.5h12l1.5 5.5h-15z"/><circle cx="8" cy="19" r="1.9" fill="#fff"/><circle cx="24" cy="19" r="1.9" fill="#fff"/><rect x="5" y="23" width="5" height="4.5" rx="1.5" fill="#2A2D3A"/><rect x="22" y="23" width="5" height="4.5" rx="1.5" fill="#2A2D3A"/>',
  '🚓': '<rect x="13" y="5" width="6" height="4" rx="1.5" fill="#E5503C"/><path fill="#fff" d="M9 9h14l3 8H6z"/><path fill="#8CC6FF" d="M10.5 11h11l1.5 5H9z"/><rect x="3" y="16" width="26" height="8" rx="3" fill="#4C9BF0"/><circle cx="8" cy="20" r="1.6" fill="#fff"/><circle cx="24" cy="20" r="1.6" fill="#fff"/><circle cx="9" cy="25" r="3" fill="#2A2D3A"/><circle cx="23" cy="25" r="3" fill="#2A2D3A"/>',
  '🎤': '<path fill="#C9CFDB" d="M12.5 15L20 22.5 8.5 29.5 5 26z"/><circle cx="20" cy="11.5" r="8" fill="#F2559A"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M16 10q1-3.5 4.5-4"/><path fill="none" d="M14 17.5l6-6"/>',
  '✈': '<path fill="#fff" d="M14 4q2-2.5 4 0l1 8 10 6.5v3.5l-10-3-.7 6 3.2 2.5V30L16 28.5 10.5 30v-2.5l3.2-2.5-.7-6-10 3v-3.5L13 12z"/><path fill="#F2559A" d="M3 18.5L13 12v7L3 22zM29 18.5L19 12v7l10 3z"/>',
  '🐾': '<ellipse cx="6.5" cy="14" rx="3" ry="4" fill="#F2559A"/><ellipse cx="12.5" cy="8" rx="3" ry="4" fill="#F2559A"/><ellipse cx="19.5" cy="8" rx="3" ry="4" fill="#F2559A"/><ellipse cx="25.5" cy="14" rx="3" ry="4" fill="#F2559A"/><path fill="#F2559A" d="M16 14.5c4.5 0 8 5 8 8.5q0 4-4 4-2 0-4-1-2 1-4 1-4 0-4-4c0-3.5 3.5-8.5 8-8.5z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M12.5 20q1-2.5 3-3"/>',
  '🌄': '<rect x="3" y="5" width="26" height="22" rx="4" fill="#BFE3FF"/><circle cx="21" cy="12" r="4" fill="#F6B73C"/><path fill="#6CC98A" d="M3 23q6-9 13-3 6-6 13 0v3q0 4-4 4H7q-4 0-4-4z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M8 20.5q2-2 4-1.5"/>',
  '🩺': '<path fill="none" d="M8 4v7a5.5 5.5 0 0 0 11 0V4" stroke-width="3"/><path fill="none" d="M13.5 16.5V21a5.5 5.5 0 0 0 11 0v-2" stroke-width="3"/><circle cx="24.5" cy="16" r="3.6" fill="#F2559A"/>',
  '⚖': '<path fill="none" d="M16 5v21M7 9h18" stroke-width="2.6"/><path fill="#F6B73C" d="M2.5 18h9q-.6 4-4.5 4t-4.5-4z"/><path fill="#F6B73C" d="M20.5 18h9q-.6 4-4.5 4t-4.5-4z"/><path fill="none" d="M7 9L3 18M7 9l4 9M25 9l-4 9M25 9l4 9"/><path fill="#A9693A" d="M10 25h12v3.5H10z"/><circle cx="16" cy="6" r="2.4" fill="#F6B73C"/>',
  '📐': '<path fill="#4C9BF0" d="M5 4v24h24z"/><path fill="#fff" d="M10.5 16.5v6.5H17z"/><path fill="none" d="M5 9h3M5 14h2.4M5 19h3M10 28v-2.4M15 28v-3M20 28v-2.4"/>',
  '🔧': '<path fill="#C9CFDB" d="M20 3.5a8 8 0 0 0-7 10.5L4 23a3.6 3.6 0 0 0 5 5l9-9A8 8 0 0 0 28.5 9.5l-5 4-4.5-1-1-4.5z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M8 23l7-7"/>',
  '📰': '<path fill="#fff" d="M4 6h20v20a3 3 0 0 0 3 2H7a3 3 0 0 1-3-3z"/><path fill="#C9CFDB" d="M24 12h4.5v13a3 3 0 0 1-2 3q-2.5-.5-2.5-3z"/><rect x="7" y="9.5" width="7" height="6.5" rx="1" fill="#F2559A"/><path fill="none" d="M17 10.5h4M17 14.5h4M7.5 19.5h13M7.5 23.5h13"/>',
  '📈': '<rect x="3" y="4" width="26" height="24" rx="4" fill="#fff"/><path fill="none" d="M8 22l5-6 4 3 7-9" stroke="#3FB56B" stroke-width="3.2"/><path fill="none" d="M18.5 9.5H24.5v6" stroke="#3FB56B" stroke-width="3.2"/>',
  '🏚': '<path fill="#D8DCE6" d="M6 15h20v13H6z"/><rect x="13" y="20" width="6" height="8" rx="1" fill="#6F7487"/><path fill="#8B90A3" d="M16 4L3 16h26z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 13l6-5.5"/><path fill="none" d="M20 16.5l3 3-2 2 3 3M9 17l2 3"/><path fill="#4C9BF0" d="M25 2q3 4 0 5.5-3-1.5 0-5.5z"/>',
  '💼': '<rect x="3" y="10" width="26" height="17" rx="3.5" fill="#A9693A"/><path fill="none" d="M12 10V7.5Q12 5 14.5 5h3Q20 5 20 7.5V10" stroke-width="2.6"/><path fill="none" d="M3 17.5h26"/><rect x="13.5" y="15.5" width="5" height="4.5" rx="1" fill="#F6B73C"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M6.5 13.5h6"/>',
  '🍎': '<path fill="#E5503C" d="M16 11c-3-3-11-2-11 6 0 6 4 12 8 12 1.5 0 2-.8 3-.8s1.5.8 3 .8c4 0 8-6 8-12 0-8-8-9-11-6z"/><path fill="none" d="M16 11q0-4 2-7" stroke-width="2.4"/><path fill="#3FB56B" d="M18 7q3-5 8-3-2 5-8 3z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 18q0-4 3-4.5"/>',
  '🍳': '<rect x="22" y="20" width="8" height="4" rx="2" fill="#2A2D3A"/><circle cx="14" cy="16" r="11.5" fill="#4A4F60"/><path fill="#fff" d="M9 11q4-4 8-1 6-1 5.5 5-1 6-6.5 6-6 3-8-2-1-5 1-8z"/><circle cx="14.5" cy="15" r="3.6" fill="#F6B73C"/>',
  '🌅': '<rect x="3" y="5" width="26" height="22" rx="4" fill="#FFD3B0"/><path fill="#F6B73C" d="M9 18a7 7 0 0 1 14 0z"/><path fill="none" d="M16 8v-.5M8 11l-.5-.5M24 11l.5-.5"/><path fill="#4C9BF0" d="M3 18h26v5q0 4-4 4H7q-4 0-4-4z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 22.5h5M18 24h4"/>',
};
const lifeStrokes = '<g stroke="#2A2D3A" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">';
const lifeArt = key => `${lifeStrokes}${LIFE_ART[key] || LIFE_WIZARD_ART[key]}</g>`;
const lifeShape = item => lifeArt(lifeFace(item)[0]);
const lifeDrawing = key => `<svg class="lifepic" viewBox="0 0 32 32" aria-hidden="true">${lifeArt(key)}</svg>`;
const lifeJobPicture = job =>
  lifeIsWizard() && LIFE_WIZARD_JOBS[job] ? lifeDrawing(LIFE_WIZARD_JOBS[job]) : LIFE_ICON[job] || '💼';
const lifePicture = i => lifeDrawing(lifeFace(i)[0]);
