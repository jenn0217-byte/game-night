/* LIFE PATH */
/*
 * toy board. Cream raised track with colored spaces (green Pay Day, gold/orange money, blue Life,
 * pink babies, red STOP), scenery and landmark buildings, plastic minivans with peg people, a real
 * spinner with a flapper, and dealt cards for every event. Rules and the saved-game shape are
 * unchanged from.
 */
/*
 * spaces: $ money, L life tile, P pay day, B baby, T twins, G graduation stop, M wedding stop, H
 * house stop, R retire,
 *    J pay whoever has that job (txt|career|amt), D taxes due (to the Accountant), A damage insurance
 *    covers (txt|car/home|amt),
 *    X second career, V vacation home, E grandkid, Q money for each grandkid, U house cup,
 *    F you're fired, K mid-life crisis, N night school (optional)
 */
/* more spaces than fit on the road: each game deals some of them onto its board; the number is the stretch of road */
const LIFE_MORE = [
  [0, '$-5|Movie night snacks'],
  [0, '$-10|Buy a bike'],
  [0, '$+5|Play guitar at a café'],
  [0, '$+10|Win a photo contest'],
  [0, 'L|Make the soccer team'],
  [0, 'L|Go to the big dance'],
  [0, 'L|Learn to sail'],
  [1, '$+20|Win a puzzle contest'],
  [1, '$+20|Find money in an old coat'],
  [1, 'L|Start a band'],
  [1, 'L|Plant a garden'],
  [1, 'L|See a rocket launch'],
  [1, 'L|Day at the fair'],
  [1, '+|Take the bike path'],
  [1, 'S|Stock tip from a friend|30'],
  [1, 'C|Friends send presents|10'],
  [2, '$+25|Win the garden show'],
  [2, '$+30|Your photo makes the cover'],
  [2, '$+30|Win a talent contest'],
  [2, 'O|Cruise around the world|100'],
  [2, 'C|Baby shower|20'],
  [2, 'S|Your stock is hot|40'],
  [3, '$+40|Your song is in a commercial'],
  [3, '$+50|Win a national cook-off'],
  [3, 'L|Sail to an island'],
  [3, 'L|Ride every roller coaster'],
  [3, 'L|Bike along the coast'],
  [3, 'L|Float like an astronaut'],
  [3, 'Y|Kids win the championship|5'],
  [3, 'Y|Kids need new shoes|-5'],
  [3, 'O|Family beach vacation|100'],
  [3, '+|Shortcut through the woods'],
  [4, '$+35|Your team wins the cup'],
  [4, '$+35|Star in a commercial'],
  [5, 'L|Discover a comet'],
  [3, 'L|Restore an old motorcycle'],
  [4, 'Y|Kids graduate|5'],
  [4, '+|Second wind'],
  [5, '$+40|Inherit a coin collection'],
  [5, 'L|River cruise in Egypt'],
  [5, 'L|Grow a prize rose'],
  [5, 'L|Learn the piano at last'],
  [5, 'O|Trip to Antarctica|100'],
  [5, 'C|Old friends visit|20'],
];
const lifeParse = x => {
  const parts = x.split('|'),
    t = parts[0][0];
  if (t === 'J') return { t, txt: parts[1], job: parts[2], amt: +parts[3] };
  if (t === 'A') return { t, txt: parts[1], ins: parts[2], amt: +parts[3] };
  return {
    t,
    amt: t === '$' ? +parts[0].slice(1) : +parts[2] || 0,
    txt: parts[1] || (t === 'P' ? 'Pay Day' : t === 'D' ? 'Taxes due' : ''),
  };
};
const LIFE_SPACES = [
  '$-5|Buy textbooks',
  'L|Make the dean’s list',
  '$-10|Spring break trip',
  'L|Join a study group',
  '$+5|Part-time job',
  'J|Haircut|Hair Stylist|5',
  'L|Study abroad',
  '$+10|Win a scholarship',
  'J|New laptop|Computer Designer|10',
  'G|Graduation day',
  'P',
  '$+20|Win a radio contest',
  'L|Adopt a puppy',
  'A|Flat tire|car|10',
  'P',
  'J|Parking ticket|Police Officer|5',
  'L|Run a marathon',
  'J|Concert tickets|Entertainer|10',
  'P',
  'C|Birthday party|10',
  'F|You’re fired!',
  'L|Learn to salsa',
  'M|Get married!',
  'J|Honeymoon flight|Pilot|15',
  'P',
  'B|It’s a baby!',
  '+|Find a shortcut',
  '$+25|Win a cooking contest',
  'P',
  'D|Taxes due',
  'B|It’s a baby!',
  'O|African safari|100',
  '$+30|Find buried treasure',
  'P',
  'J|Vet bill|Veterinarian|15',
  'H|Buy a house',
  'T|Twins!',
  'P',
  'A|Tornado damage|home|25',
  'Y|Kids’ lemonade stand|5',
  '$+40|Invent a gadget',
  'P',
  'B|It’s a baby!',
  'N|Night school',
  'L|See the Grand Canyon',
  'P',
  '$+50|Write a best seller',
  'A|Car accident|car|30',
  'L|Learn to skydive',
  'P',
  'Y|Summer camp|-5',
  'J|Doctor visit|Doctor|20',
  'J|Big game tickets|Pro Athlete|15',
  'P',
  '$+35|Win a game show',
  'J|Lawsuit|Lawyer|25',
  'J|Bridge toll|Engineer|5',
  'P',
  'T|Twins!',
  'J|Car repair|Mechanic|10',
  'J|Newspaper ad|Journalist|5',
  'P',
  'K|Mid-life crisis!',
  'L|Grandkids visit',
  'S|Stock market zooms!|60',
  'P',
  'A|Roof leaks|home|20',
  'J|New phone|Salesperson|10',
  'P',
  'J|Tutoring|Teacher|10',
  'S|Stock market slumps|-1',
  'L|Tour Europe',
  'P',
  '$+40|Hit the lottery',
  'J|Dinner party|Chef|15',
  'L|Teach a grandkid to fish',
  'P',
  'C|Golden anniversary|20',
  'L|Retirement party',
  'R|Retire!',
  ...LIFE_MORE.map(x => x[1]),
].map(lifeParse);
const LIFE_COLLEGE = [
  ['Doctor', 100],
  ['Lawyer', 90],
  ['Engineer', 80],
  ['Veterinarian', 80],
  ['Accountant', 70],
  ['Computer Designer', 80],
  ['Teacher', 50],
  ['Journalist', 60],
];
const LIFE_CAREER = [
  ['Salesperson', 50],
  ['Hair Stylist', 40],
  ['Mechanic', 45],
  ['Police Officer', 55],
  ['Entertainer', 60],
  ['Pro Athlete', 70],
  ['Chef', 45],
  ['Pilot', 65],
];
const LIFE_COLLEGE_JOBS = LIFE_COLLEGE.map(c => c[0]),
  LIFE_JOBS = LIFE_CAREER.map(c => c[0]);
const LIFE_SAL_DEG = [50, 60, 70, 80, 90, 100, 110, 120],
  LIFE_SAL = [30, 40, 50, 60, 70, 80, 90];
/* each career pays in its own real-world range (thousands a year); 3 salary cards are dealt from it, in $5K steps */
const LIFE_PAY = {
  Doctor: [95, 120],
  Lawyer: [85, 115],
  Engineer: [75, 100],
  Veterinarian: [70, 95],
  Accountant: [60, 85],
  'Computer Designer': [70, 95],
  Teacher: [45, 65],
  Journalist: [50, 75],
  Salesperson: [40, 65],
  'Hair Stylist': [30, 50],
  Mechanic: [35, 60],
  'Police Officer': [45, 70],
  Entertainer: [40, 80],
  'Pro Athlete': [60, 90],
  Chef: [35, 55],
  Pilot: [55, 85],
};
const lifeDegree = v => v.path === 'college';
const lifeTax = v => (v.career ? Math.max(5, Math.round((v.career[1] * 0.2) / 5) * 5) : 0);
const lifeHomeIns = h => (h ? Math.max(10, Math.round((h.buy * 0.15) / 5) * 5) : 0);
/* a Doctor, an Engineer */
const withArticle = word => (/^[AEIOU]/i.test(word) ? 'an ' : 'a ') + word;
const LIFE_HOUSES = [
  ['Mobile Home', 40],
  ['Starter Home', 60],
  ['Condo', 75],
  ['Split-Level', 90],
  ['Farmhouse', 110],
  ['Log Cabin', 130],
  ['Victorian', 150],
  ['Beach House', 200],
  ['Mansion', 300],
];
const LIFE_TILES = [50, 100, 100, 150, 150, 200, 250, 50, 100, 200, 250, 150, 100, 50, 200];
/* each Life tile is a life achievement; the name comes from its value and how many of that value you already hold */
/* Life tiles: what you did in life and its picture (a key of LIFE_ART), ten for each value */
const LIFE_TILE_NAMES = {
  50: [
    ['Learned to bake bread', '🍳'],
    ['Ran a 5K', 'flag'],
    ['Planted a tree', '🌄'],
    ['Read 100 books', 'books'],
    ['Knitted for everyone', 'gift'],
    ['Caught a giant fish', 'fish'],
    ['Learned to surf', '🏖'],
    ['Made the best coffee in town', 'coffee'],
    ['Flew the highest kite', 'kite'],
    ['Baked a wedding cake', 'cake'],
  ],
  100: [
    ['Adopted a rescue dog', 'dog'],
    ['Learned a new language', 'openbook'],
    ['Volunteered all summer', 'club'],
    ['Built a treehouse', '🔧'],
    ['Saved a stranger’s cat', '🐾'],
    ['Camped in every state', 'tent'],
    ['Hosted a radio show', 'radio'],
    ['Won a dance contest', 'music'],
    ['Traced the family tree', 'frame'],
    ['Learned to fly a plane', '✈'],
  ],
  150: [
    ['Climbed a mountain', '🌄'],
    ['Ran a marathon', 'flag'],
    ['Started a book club', 'books'],
    ['Fostered kittens', '🐾'],
    ['Painted a mural', '🏅'],
    ['Jumped out of a plane', 'parachute'],
    ['Played in a rock band', '🎤'],
    ['Crossed the sea in a balloon', 'balloon'],
    ['Found pirate gold', 'chest'],
    ['Danced under the Eiffel Tower', 'tower'],
  ],
  200: [
    ['Wrote a novel', 'openbook'],
    ['Opened a bakery', 'cake'],
    ['Won a science prize', 'bulb'],
    ['Coached a winning team', 'trophy'],
    ['Built a school', '📐'],
    ['Hosted a TV show', 'tv'],
    ['Traveled around the world', 'globe'],
    ['Started a music festival', 'music'],
    ['Opened an animal shelter', 'dog'],
    ['Invented a new toy', 'kite'],
  ],
  250: [
    ['Won the Nobel Prize', '🏅'],
    ['Cured a disease', '🩺'],
    ['Saved the rainforest', 'globe'],
    ['Invented clean power', 'bulb'],
    ['Won an Olympic gold', 'trophy'],
    ['Became president', '⚖'],
    ['Won a movie award', 'tv'],
    ['Discovered a dinosaur', 'chest'],
    ['Filled a stadium with fans', '🎤'],
    ['Swam across the ocean', '🏖'],
  ],
};
/* a tile's name never tells its value before the end, and the two players start at different names */
const lifeTileNames = (game, seat) => {
  const seen = {},
    start = (Math.floor(+game.createdAt / 1000) || 0) + (seat === 'p2' ? 5 : 0);
  return (game.pl[seat].tiles || []).map(tile => {
    const list = LIFE_TILE_NAMES[tile] || [['Life achievement', '🏅']],
      k = (seen[tile] = (seen[tile] || 0) + 1);
    return list[(start + tile / 50 + k * 3) % list.length];
  });
};
const lifeNet = pl =>
  pl.cash +
  (pl.house ? pl.house.sale : 0) +
  (pl.vacation ? pl.vacation.sale : 0) +
  (pl.tiles || []).reduce((a, b) => a + b, 0) -
  Math.round(pl.loans * 1.25);
setTimeout(() => {
  const W = game => (game.winner === 'p1' || game.winner === 'p2' ? game.winner : me || 'p1'),
    lb = p => (p === me ? 'You' : nameOf(p));
  G.life.resLine = game => {
    lifeUse(game);
    const w = W(game),
      opponent = other(w);
    if (lifeIsWizard()) return lifeSchoolResult(game, w);
    const a = lifeNet(game.pl[w]),
      b = lifeNet(game.pl[opponent]);
    return game.winner === 'tie'
      ? 'Both ' + lifeMoney(a)
      : lb(w) + ' ' + lifeMoney(a) + ' · ' + lb(opponent) + ' ' + lifeMoney(b);
  };
}, 0);
const lifeShortMoney = v => lifeMoney(v);
const lifeRepay = pl => {
  if (!pl.loans || !pl.career) return 0;
  const r = Math.min(
    pl.loans,
    Math.floor(pl.career[1] / 2 / 10) * 10 || 10,
    Math.floor(Math.max(0, pl.cash) / 10) * 10,
  );
  if (r > 0) {
    pl.cash -= r;
    pl.loans -= r;
  }
  return r;
};
const lifeFix = pl => {
  while (pl.cash < 0) {
    pl.cash += 20;
    pl.loans += 20;
  }
};
