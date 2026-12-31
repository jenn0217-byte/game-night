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
 *    F you're fired, K mid-life crisis, N night school (optional)
 */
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
  'L|Volunteer at a shelter',
  'F|You’re fired!',
  'L|Learn to salsa',
  'M|Get married!',
  'J|Honeymoon flight|Pilot|15',
  'P',
  'B|It’s a baby!',
  'L|Plant a garden',
  '$+25|Win a cooking contest',
  'P',
  'D|Taxes due',
  'B|It’s a baby!',
  'L|Family vacation',
  '$+30|Find buried treasure',
  'P',
  'J|Vet bill|Veterinarian|15',
  'H|Buy a house',
  'T|Twins!',
  'P',
  'A|Tornado damage|home|25',
  'L|Coach Little League',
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
  'B|It’s a baby!',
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
  '$+60|Stocks soar',
  'P',
  'A|Roof leaks|home|20',
  'J|New phone|Salesperson|10',
  'P',
  'J|Tutoring|Teacher|10',
  'D|Taxes due',
  'L|Tour Europe',
  'P',
  '$+40|Hit the lottery',
  'J|Dinner party|Chef|15',
  'L|Teach a grandkid to fish',
  'P',
  '$+20|Rare stamp',
  'L|Retirement party',
  'R|Retire!',
].map(x => {
  const parts = x.split('|'),
    t = parts[0][0];
  if (t === 'J') return { t, txt: parts[1], job: parts[2], amt: +parts[3] };
  if (t === 'A') return { t, txt: parts[1], ins: parts[2], amt: +parts[3] };
  return {
    t,
    amt: t === '$' ? +parts[0].slice(1) : 0,
    txt: parts[1] || (t === 'P' ? 'Pay Day' : t === 'D' ? 'Taxes due' : ''),
  };
});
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
const withArticle = word => (/^[AEIOU]/.test(word) ? 'an ' : 'a ') + word;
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
const LIFE_TILE_NAMES = {
  50: ['Learned to bake bread', 'Ran a 5K', 'Planted a tree', 'Read 100 books', 'Learned to knit'],
  100: [
    'Adopted a rescue dog',
    'Learned a new language',
    'Volunteered all summer',
    'Built a treehouse',
    'Saved a stranger’s cat',
  ],
  150: ['Climbed a mountain', 'Ran a marathon', 'Started a book club', 'Fostered kittens', 'Painted a mural'],
  200: ['Wrote a novel', 'Opened a bakery', 'Won a science prize', 'Coached a winning team', 'Built a school'],
  250: ['Won the Nobel Prize', 'Cured a disease', 'Saved the rainforest', 'Became an astronaut', 'Won an Olympic gold'],
};
const lifeTileNames = tiles => {
  const seen = {};
  return (tiles || []).map(tile => {
    const L = LIFE_TILE_NAMES[tile] || ['Life achievement'],
      k = (seen[tile] = (seen[tile] || 0) + 1);
    return L[(k - 1) % L.length];
  });
};
const lifeNet = pl =>
  pl.cash + (pl.house ? pl.house.sale : 0) + (pl.tiles || []).reduce((a, b) => a + b, 0) - Math.round(pl.loans * 1.25);
setTimeout(() => {
  const W = game => (game.winner === 'p1' || game.winner === 'p2' ? game.winner : me || 'p1'),
    lb = p => (p === me ? 'You' : nameOf(p));
  G.life.resLine = game => {
    const w = W(game),
      opponent = other(w),
      a = lifeNet(game.pl[w]),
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
