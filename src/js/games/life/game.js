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
const LP_SP = [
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
  const f = x.split('|'),
    t = f[0][0];
  if (t === 'J') return { t, txt: f[1], job: f[2], amt: +f[3] };
  if (t === 'A') return { t, txt: f[1], ins: f[2], amt: +f[3] };
  return {
    t,
    amt: t === '$' ? +f[0].slice(1) : 0,
    txt: f[1] || (t === 'P' ? 'Pay Day' : t === 'D' ? 'Taxes due' : ''),
  };
});
const LP_COLLEGE = [
  ['Doctor', 100],
  ['Lawyer', 90],
  ['Engineer', 80],
  ['Veterinarian', 80],
  ['Accountant', 70],
  ['Computer Designer', 80],
  ['Teacher', 50],
  ['Journalist', 60],
];
const LP_CAREER = [
  ['Salesperson', 50],
  ['Hair Stylist', 40],
  ['Mechanic', 45],
  ['Police Officer', 55],
  ['Entertainer', 60],
  ['Pro Athlete', 70],
  ['Chef', 45],
  ['Pilot', 65],
];
const LP_DEGJOBS = LP_COLLEGE.map(c => c[0]),
  LP_JOBS = LP_CAREER.map(c => c[0]);
const LP_SAL_DEG = [50, 60, 70, 80, 90, 100, 110, 120],
  LP_SAL = [30, 40, 50, 60, 70, 80, 90];
/* each career pays in its own real-world range (thousands a year); 3 salary cards are dealt from it, in $5K steps */
const LP_PAY = {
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
const lpDegree = v => v.path === 'college';
const lpTax = v => (v.career ? Math.max(5, Math.round((v.career[1] * 0.2) / 5) * 5) : 0);
const lpHomeIns = h => (h ? Math.max(10, Math.round((h.buy * 0.15) / 5) * 5) : 0);
const LP_HOUSES = [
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
const LP_TILES = [50, 100, 100, 150, 150, 200, 250, 50, 100, 200, 250, 150, 100, 50, 200];
/* each Life tile is a life achievement; the name comes from its value and how many of that value you already hold */
const LP_TILE_NAMES = {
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
const lpTileNames = tiles => {
  const seen = {};
  return (tiles || []).map(v => {
    const L = LP_TILE_NAMES[v] || ['Life achievement'],
      k = (seen[v] = (seen[v] || 0) + 1);
    return L[(k - 1) % L.length];
  });
};
const lpNet = pl =>
  pl.cash + (pl.house ? pl.house.sale : 0) + (pl.tiles || []).reduce((a, b) => a + b, 0) - Math.round(pl.loans * 1.25);
setTimeout(() => {
  try {
    const W = g => (g.winner === 'p1' || g.winner === 'p2' ? g.winner : me || 'p1'),
      lb = p => (p === me ? 'You' : nameOf(p));
    G.life.tieCard = true;
    G.life.resLine = g => {
      const w = W(g),
        l = other(w),
        a = lpNet(g.pl[w]),
        b = lpNet(g.pl[l]);
      return g.winner === 'tie' ? 'Both ' + lpMoney(a) : lb(w) + ' ' + lpMoney(a) + ' · ' + lb(l) + ' ' + lpMoney(b);
    };
    window.__lgGame = id => games.find(x => x.id === id);
  } catch (e) {
    report(e);
  }
}, 0);
const lpK = v => lpMoney(v);
const lpRepay = pl => {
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
const lpFix = pl => {
  while (pl.cash < 0) {
    pl.cash += 20;
    pl.loans += 20;
  }
};
/* world: 400 x 900, start at the bottom, retire at the top */
const LP_W = 400,
  LP_H = 900;
const LP_START = [44, 858, 0],
  LP_OFFICE = [150, 800, 0];
const LP_BR = crPath([
  [44, 858],
  [100, 872],
  [190, 874],
  [280, 866],
  [340, 846],
  [372, 808],
]);
const LP_CR = crPath([
  [150, 800],
  [260, 792],
  [372, 808],
]);
const LP_MAIN = crPath([
  [372, 808],
  [340, 776],
  [250, 766],
  [160, 772],
  [80, 762],
  [38, 726],
  [50, 684],
  [110, 662],
  [210, 668],
  [300, 656],
  [352, 624],
  [358, 580],
  [318, 550],
  [230, 546],
  [140, 540],
  [66, 516],
  [38, 470],
  [64, 430],
  [140, 416],
  [240, 420],
  [330, 404],
  [364, 364],
  [348, 322],
  [290, 302],
  [200, 306],
  [110, 298],
  [50, 272],
  [36, 228],
  [64, 190],
  [150, 176],
  [240, 180],
  [320, 166],
  [362, 128],
  [350, 84],
  [300, 62],
  [230, 60],
]);
const LP_STB = (LP_BR.L - 20) / 10,
  LP_STM = (LP_MAIN.L - 28) / 70;
const LP_POS = Array.from({ length: 80 }, (_, i) =>
  i < 10 ? LP_BR.at(16 + i * LP_STB) : LP_MAIN.at(18 + (i - 10) * LP_STM),
);
const lpXY = i => (i == null || i < 0 ? LP_START : LP_POS[Math.max(0, Math.min(79, i))]);
const lpCarXY = v => (v.pos == null ? LP_START : v.pos === 9 && v.path === 'career' ? LP_OFFICE : lpXY(v.pos));
const LP_WC = [
  '#8E44C9',
  '#E2399B',
  '#E8312F',
  '#F5821F',
  '#F7C51E',
  '#8CCB3F',
  '#22A653',
  '#16B2C6',
  '#2A6BDB',
  '#5B3DBA',
];
const LP_ICON = {
  Doctor: '🩺',
  Lawyer: '⚖️',
  Engineer: '📐',
  Veterinarian: '🐾',
  Accountant: '🧮',
  'Computer Designer': '💻',
  Teacher: '🍎',
  Journalist: '📰',
  Salesperson: '💼',
  'Hair Stylist': '✂️',
  Mechanic: '🔧',
  'Police Officer': '🚓',
  Entertainer: '🎤',
  'Pro Athlete': '🏅',
  Chef: '🍳',
  Pilot: '✈️',
  'Mobile Home': '🚐',
  'Starter Home': '🏠',
  'Split-Level': '🏘️',
  Farmhouse: '🌾',
  Victorian: '🏰',
  'Beach House': '🏖️',
  Mansion: '🏛️',
};
const LP_SHORT = {
  'Computer Designer': 'Designer',
  'Police Officer': 'Police',
  'Hair Stylist': 'Stylist',
  'Pro Athlete': 'Athlete',
  Veterinarian: 'Vet',
  Salesperson: 'Sales',
  Journalist: 'Reporter',
};
const lpMoney = k => (k < 0 ? '−' : '') + '$' + (Math.abs(k) * 1000).toLocaleString('en-US');
const GP_MAP =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>';
/* the board, drawn once */
/* distance to the nearest road, on a 6-unit grid (cheap scatter checks) */
const LP_DG = (() => {
  const S = 6,
    cw = Math.ceil(LP_W / S) + 1,
    ch = Math.ceil(LP_H / S) + 1,
    D = new Float32Array(cw * ch).fill(999);
  for (const P of [LP_MAIN, LP_BR, LP_CR])
    for (const [px, py] of P.pts) {
      const x0 = Math.max(0, Math.floor((px - 72) / S)),
        x1 = Math.min(cw - 1, Math.ceil((px + 72) / S)),
        y0 = Math.max(0, Math.floor((py - 72) / S)),
        y1 = Math.min(ch - 1, Math.ceil((py + 72) / S));
      for (let gy = y0; gy <= y1; gy++)
        for (let gx = x0; gx <= x1; gx++) {
          const d = Math.hypot(gx * S - px, gy * S - py),
            k = gy * cw + gx;
          if (d < D[k]) D[k] = d;
        }
    }
  return (x, y) => {
    const gx = Math.round(x / S),
      gy = Math.round(y / S);
    if (gx < 0 || gy < 0 || gx >= cw || gy >= ch) return 999;
    return D[gy * cw + gx];
  };
})();
const lpRnd = (
  s => () =>
    (s = (s * 16807) % 2147483647) / 2147483647
)(11);
const LP_PLACED = [];
function lpFree(x, y, r, road, h) {
  if (x < r * 0.6 || x > LP_W - r * 0.6 || y < 52 + r || y > LP_H - 6) return false;
  if (LP_DG(x, y) < r + (road || 25)) return false;
  if (h && (LP_DG(x, y - h) < 22 || LP_DG(x, y - h * 0.55) < r + 18 || y - h < 46)) return false;
  return LP_PLACED.every(([px, py, pr]) => Math.hypot(px - x, py - y) > pr + r + 3);
}
function lpNear(x, y, r, road, h) {
  for (let d = 24; d <= 150; d += 5)
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2 + d * 0.37,
        px = x + Math.cos(a) * d,
        py = y + Math.sin(a) * d;
      if (lpFree(px, py, r, road, h)) return [px, py];
    }
  return null;
}
const lpF = n => n.toFixed(1);
/* props: origin at the base centre, drawn upright (3/4 view), each with a soft ground shadow */
const lpShadow = (w, h) => `<ellipse cx="2" cy="1" rx="${w}" ry="${h}" fill="#1E5A1A" opacity=".28"/>`;
const LP_PROP = {
  tree: (s, c) =>
    `${lpShadow(9 * s, 3.4 * s)}<rect x="${-1.4 * s}" y="${-8 * s}" width="${2.8 * s}" height="${8 * s}" rx="${1 * s}" fill="#7A4A26"/><circle cy="${-13 * s}" r="${7.6 * s}" fill="${c || '#2E9A3E'}"/><circle cx="${-3.6 * s}" cy="${-10.6 * s}" r="${5.2 * s}" fill="${c || '#2E9A3E'}"/><circle cx="${3.8 * s}" cy="${-11 * s}" r="${5.4 * s}" fill="${c || '#2E9A3E'}"/><circle cx="${-2.4 * s}" cy="${-16 * s}" r="${3.6 * s}" fill="#fff" opacity=".22"/>`,
  pine: s =>
    `${lpShadow(7 * s, 2.8 * s)}<rect x="${-1.2 * s}" y="${-5 * s}" width="${2.4 * s}" height="${5 * s}" fill="#6B3F1F"/><path d="M0 ${-27 * s}L${7.5 * s} ${-11 * s}H${-7.5 * s}Z" fill="#1F7A3A"/><path d="M0 ${-21 * s}L${9 * s} ${-4.5 * s}H${-9 * s}Z" fill="#228A40"/><path d="M0 ${-27 * s}L${-7.5 * s} ${-11 * s}H${-2 * s}Z" fill="#fff" opacity=".14"/>`,
  bush: s =>
    `${lpShadow(8 * s, 2.6 * s)}<circle cx="${-4 * s}" cy="${-3.4 * s}" r="${4 * s}" fill="#3FAE47"/><circle cx="${3.6 * s}" cy="${-3.6 * s}" r="${4.4 * s}" fill="#3FAE47"/><circle cy="${-6 * s}" r="${4.6 * s}" fill="#4DBF52"/><circle cx="${-3 * s}" cy="${-7 * s}" r="1.1" fill="#FF6B9A"/><circle cx="${3 * s}" cy="${-5 * s}" r="1.1" fill="#FFE14A"/>`,
  house: (s, c) =>
    `${lpShadow(11 * s, 3.4 * s)}<rect x="${-9 * s}" y="${-11 * s}" width="${18 * s}" height="${11 * s}" fill="#FFF6E2"/><rect x="${-9 * s}" y="${-11 * s}" width="${18 * s}" height="${11 * s}" fill="none" stroke="#C9B48A" stroke-width=".6"/><path d="M${-11 * s} ${-10.5 * s}L0 ${-20 * s}L${11 * s} ${-10.5 * s}Z" fill="${c}"/><path d="M0 ${-20 * s}L${11 * s} ${-10.5 * s}H${4 * s}Z" fill="#000" opacity=".12"/><rect x="${-2 * s}" y="${-6.4 * s}" width="${4 * s}" height="${6.4 * s}" fill="#8A4E2A"/><rect x="${-7 * s}" y="${-8.6 * s}" width="${3.4 * s}" height="${3 * s}" fill="#9FD8FF"/><rect x="${3.6 * s}" y="${-8.6 * s}" width="${3.4 * s}" height="${3 * s}" fill="#9FD8FF"/>`,
  pond: s =>
    `<ellipse cy="${-4 * s}" rx="${22 * s}" ry="${11 * s}" fill="#3FA2E0"/><ellipse cy="${-4 * s}" rx="${22 * s}" ry="${11 * s}" fill="none" stroke="#E8DDB0" stroke-width="2.4"/><ellipse cx="${-6 * s}" cy="${-7 * s}" rx="${8 * s}" ry="${2.6 * s}" fill="#fff" opacity=".35"/><circle cx="${9 * s}" cy="${-2 * s}" r="${2.6 * s}" fill="#4DBF52"/><circle cx="${12 * s}" cy="${-5 * s}" r="${1.8 * s}" fill="#4DBF52"/>`,
  mount: s =>
    `<ellipse cx="2" cy="1" rx="${26 * s}" ry="${5 * s}" fill="#1E5A1A" opacity=".25"/><path d="M${-26 * s} 0L${-6 * s} ${-34 * s}L${4 * s} ${-20 * s}L${12 * s} ${-28 * s}L${28 * s} 0Z" fill="#8C93A8"/><path d="M${-6 * s} ${-34 * s}L${4 * s} ${-20 * s}L${12 * s} ${-28 * s}L${28 * s} 0H${2 * s}Z" fill="#000" opacity=".14"/><path d="M${-6 * s} ${-34 * s}L${-12.4 * s} ${-23.4 * s}L${-8 * s} ${-25 * s}L${-4.6 * s} ${-21.6 * s}L${-1 * s} ${-26 * s}Z" fill="#fff"/><path d="M${12 * s} ${-28 * s}L${8 * s} ${-22 * s}L${11 * s} ${-23 * s}L${14 * s} ${-21 * s}L${15.6 * s} ${-23 * s}Z" fill="#fff"/>`,
  flowers: s =>
    [
      [0, 0, '#FF6B9A'],
      [4, -2, '#FFE14A'],
      [-4, -1.6, '#fff'],
      [2, 2, '#B07CFF'],
      [-2, 2.4, '#FF8A3D'],
    ]
      .map(([x, y, c]) => `<circle cx="${x * s}" cy="${y * s}" r="1.5" fill="${c}"/>`)
      .join(''),
};
/* landmark buildings */
const LP_BLD = {
  college: () =>
    `${lpShadow(30, 5)}<rect x="-26" y="-26" width="52" height="26" fill="#C8553D"/><path d="M-26-26h52v3h-52z" fill="#A9402D"/>${[-20, -12, -4, 4, 12, 20].map(x => `<rect x="${x - 2}" y="-20" width="4" height="6" fill="#FFE9A8"/>`).join('')}<path d="M-14-26L0-37L14-26Z" fill="#F4EEDD"/><rect x="-14" y="-26" width="28" height="26" fill="#F4EEDD"/>${[-11, -5.5, 0, 5.5, 11].map(x => `<rect x="${x - 1.4}" y="-24" width="2.8" height="22" fill="#fff"/><rect x="${x - 1.4}" y="-24" width="1" height="22" fill="#D9D0B8"/>`).join('')}<rect x="-15" y="-2" width="30" height="2" fill="#D9D0B8"/><circle cy="-31" r="2.4" fill="#C8553D"/><path d="M0-44V-37" stroke="#555" stroke-width=".8"/><path d="M0-44l7 2-7 2z" fill="#2A6BDB"/>`,
  office: () =>
    `${lpShadow(16, 4)}<rect x="-12" y="-58" width="24" height="58" fill="#5C8FD6"/><rect x="2" y="-58" width="10" height="58" fill="#3F6FB8"/>${Array.from({ length: 9 }, (_, r) => [-9, -4, 4, 8].map(x => `<rect x="${x}" y="${-54 + r * 6}" width="3" height="3.4" fill="#CFE8FF" opacity="${x > 0 ? 0.6 : 0.9}"/>`).join('')).join('')}<rect x="-14" y="-60" width="28" height="3" fill="#2E4F86"/><rect x="-4" y="-6" width="8" height="6" fill="#2E4F86"/>`,
  chapel: () =>
    `${lpShadow(18, 4)}<rect x="-15" y="-20" width="30" height="20" fill="#fff"/><path d="M-17-19L0-31L17-19Z" fill="#E36A8C"/><rect x="-5" y="-44" width="10" height="20" fill="#fff"/><path d="M-6-44L0-56L6-44Z" fill="#E36A8C"/><circle cy="-37" r="2.4" fill="#F7C51E"/><path d="M-4-10a4 4 0 0 1 8 0v10h-8z" fill="#8A4E2A"/><path d="M-12-14h5v4h-5zM7-14h5v4h-5z" fill="#BFE6FF"/><path d="M0 -62c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z" fill="#FF4F7B"/>`,
  villa: () =>
    `${lpShadow(30, 5)}<rect x="-26" y="-22" width="52" height="22" fill="#FFF3D6"/><path d="M-29-21L-14-32H14L29-21Z" fill="#E8833A"/><rect x="-22" y="-16" width="8" height="7" fill="#9FD8FF"/><rect x="14" y="-16" width="8" height="7" fill="#9FD8FF"/><rect x="-6" y="-14" width="12" height="14" fill="#8A4E2A"/><rect x="-26" y="-2" width="52" height="2" fill="#E0C9A0"/>`,
  palm: () =>
    `<ellipse cx="3" cy="1" rx="9" ry="2.6" fill="#1E5A1A" opacity=".25"/><path d="M0 0Q-2-12 2-24" stroke="#9A6B3E" stroke-width="2.6" fill="none"/><path d="M2-24q-10-4-14 3M2-24q10-4 14 3M2-24q-6-8-13-7M2-24q6-8 13-7M2-24q0-8 1-11" stroke="#2EA84F" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
};
/* the space tile: colored, bevelled, white edge; label printed upright */
const LP_ICO = {
  pay: '<rect x="-6.4" y="-4" width="12.8" height="8" rx="1.2" fill="#E9FBE6" stroke="#176B32" stroke-width=".7"/><circle r="2.3" fill="none" stroke="#176B32" stroke-width=".8"/><path d="M-4.8-2.4v4.8M4.8-2.4v4.8" stroke="#176B32" stroke-width=".6"/>',
  coin: '<circle r="4.6" fill="#FFE14A" stroke="#A86A00" stroke-width=".8"/><circle r="3" fill="none" stroke="#E0A400" stroke-width=".6"/><text y="1.9" text-anchor="middle" font-size="5" font-weight="900" fill="#A86A00" font-family="Nunito,sans-serif">$</text>',
  bill: '<rect x="-6" y="-4" width="12" height="8" rx="1.2" fill="#fff" stroke="#9A3412" stroke-width=".7"/><path d="M-4-1.4h8M-4 .6h5M-4 2.2h6" stroke="#F0A070" stroke-width=".6"/>',
  tile: '<rect x="-5.6" y="-4.4" width="11.2" height="8.8" rx="1.6" fill="#FFD43B" stroke="#9A6A00" stroke-width=".7"/><path d="M-3.6-1.2h7.2M-3.6 1.4h4.4" stroke="#9A6A00" stroke-width=".8" stroke-linecap="round"/>',
  baby: '<circle cx="-2.6" cy="-.6" r="2.3" fill="#FF7DB8" stroke="#9A2950" stroke-width=".5"/><rect x="-3.8" y="1.4" width="2.4" height="3" rx=".8" fill="#FF7DB8"/><circle cx="2.8" cy="-.6" r="2.3" fill="#5C9BFF" stroke="#1E4F9A" stroke-width=".5"/><rect x="1.6" y="1.4" width="2.4" height="3" rx=".8" fill="#5C9BFF"/>',
  stop: '<path d="M-2.4-6h4.8L6-2.4v4.8L2.4 6h-4.8L-6 2.4v-4.8z" fill="#fff"/><path d="M-1.9-4.8h3.8L4.8-1.9v3.8L1.9 4.8h-3.8L-4.8 1.9v-3.8z" fill="#E0243A"/>',
};
function lpSquare(s, i) {
  const [x, y, a] = lpXY(i),
    deg = ((a * 180) / Math.PI).toFixed(1),
    stop = 'GMHR'.includes(s.t);
  const c = stop
    ? '#E5322B'
    : s.t === 'P'
      ? '#27A85A'
      : s.t === 'L'
        ? '#2F86DE'
        : s.t === '$' && s.amt > 0
          ? '#F7C531'
          : s.t === '$' || s.t === 'J' || s.t === 'D' || s.t === 'A'
            ? '#F28A2E'
            : s.t === 'N'
              ? '#2F86DE'
              : s.t === 'F' || s.t === 'K'
                ? '#8E44C9'
                : '#F06FA8';
  let ico = stop
    ? LP_ICO.stop
    : s.t === 'P'
      ? LP_ICO.pay
      : s.t === '$'
        ? s.amt > 0
          ? LP_ICO.coin
          : LP_ICO.bill
        : s.t === 'L'
          ? LP_ICO.tile
          : s.t === 'B' || s.t === 'T'
            ? LP_ICO.baby
            : '';
  const emo = { J: LP_ICON[s.job] || '💼', D: '🧾', A: s.ins === 'car' ? '🚗' : '🏚️', F: '📦', K: '🏍️', N: '🌙' }[s.t];
  if (emo)
    ico = `<text y="4" text-anchor="middle" font-size="11" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${emo}</text>`;
  const lab = stop
    ? { G: 'GRADUATE', M: 'MARRY', H: 'HOUSE', R: 'RETIRE' }[s.t]
    : s.t === 'P'
      ? 'PAY DAY'
      : s.t === '$'
        ? (s.amt > 0 ? '+' : '−') + '$' + Math.abs(s.amt) + 'K'
        : s.t === 'J' || s.t === 'A'
          ? '−$' + s.amt + 'K'
          : s.t === 'D'
            ? 'TAXES'
            : s.t === 'F'
              ? 'FIRED'
              : s.t === 'K'
                ? 'CRISIS'
                : s.t === 'N'
                  ? 'SCHOOL'
                  : s.t === 'L'
                    ? 'LIFE'
                    : s.t === 'T'
                      ? 'TWINS'
                      : 'BABY';
  const ink = s.t === '$' && s.amt > 0 ? '#6B4300' : '#fff';
  const shield =
    s.t === 'A'
      ? `<g transform="translate(9,-9)"><path d="M0-4.2L3.6-2.8V.4C3.6 2.6 1.8 4 0 4.6-1.8 4-3.6 2.6-3.6.4V-2.8Z" fill="#fff"/><path d="M0-3L2.5-2V.3C2.5 1.8 1.3 2.8 0 3.3-1.3 2.8-2.5 1.8-2.5.3V-2Z" fill="#2F86DE"/></g>`
      : '';
  return `<g transform="translate(${lpF(x)},${lpF(y)}) rotate(${deg})"><rect x="-15" y="-15" width="30" height="30" rx="4" fill="${c}"/><rect x="-15" y="-15" width="30" height="30" rx="4" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1"/><rect x="-13" y="-13" width="26" height="8" rx="3" fill="#fff" opacity=".18"/><g transform="rotate(${-deg})"><g transform="translate(0,-4) scale(1.15)">${ico}</g>${shield}<text y="10" text-anchor="middle" font-size="${lab.length > 7 ? 5.4 : lab.length > 6 ? 6.2 : lab.length > 5 ? 6.9 : 7.6}" font-weight="900" fill="${ink}" font-family="Nunito,sans-serif" letter-spacing=".2">${lab}</text></g></g>`;
}
/* a STOP sign on a post beside the stop space, with a little banner */
function lpStopSign(i, lab) {
  const [x, y, a] = lpXY(i);
  let best = null,
    bd = -1;
  for (const sg of [1, -1]) {
    const nx = x + Math.cos(a + Math.PI / 2) * 34 * sg,
      ny = y + Math.sin(a + Math.PI / 2) * 34 * sg;
    const d = LP_DG(nx, ny);
    if (d > bd && nx > 24 && nx < LP_W - 24) {
      bd = d;
      best = [nx, ny];
    }
  }
  const [sx, sy] = best;
  LP_PLACED.push([sx, sy - 8, 16]);
  return `<g transform="translate(${lpF(sx)},${lpF(sy)})"><ellipse cx="1.5" cy="1" rx="6" ry="2" fill="#1E5A1A" opacity=".3"/><rect x="-1" y="-20" width="2" height="20" fill="#9AA0AA"/><g transform="translate(0,-25)"><path d="M-4.6-11h9.2L11-4.6v9.2L4.6 11h-9.2L-11 4.6v-9.2z" fill="#fff"/><path d="M-4-9.6h8L9.6-4v8L4 9.6h-8L-9.6 4v-8z" fill="#E0243A"/><text y="2.4" text-anchor="middle" font-size="6.2" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">STOP</text></g><g transform="translate(0,6)"><rect x="-22" y="-5.6" width="44" height="11.2" rx="5.6" fill="#1B2A44"/><text y="2.2" text-anchor="middle" font-size="5.6" font-weight="900" fill="#FFD60A" font-family="Nunito,sans-serif" letter-spacing=".4">${lab}</text></g></g>`;
}
/* a signpost at a fixed spot */
const lpSign = (x, y, lab, c, ink) => {
  LP_PLACED.push([x, y - 12, 18]);
  const w = lab.length * 4.6 + 12;
  return `<g transform="translate(${x},${y})"><ellipse cx="1.5" cy="1" rx="5" ry="1.8" fill="#1E5A1A" opacity=".3"/><rect x="-1.1" y="-14" width="2.2" height="14" fill="#7A4A26"/><rect x="${-w / 2}" y="-25" width="${w}" height="12" rx="3" fill="${c}"/><rect x="${-w / 2}" y="-25" width="${w}" height="12" rx="3" fill="none" stroke="#000" stroke-opacity=".2"/><text y="-16.6" text-anchor="middle" font-size="7" font-weight="900" fill="${ink || '#fff'}" font-family="Nunito,sans-serif" letter-spacing=".4">${lab}</text></g>`;
};
function lpBuildBoard() {
  LP_PLACED.length = 0;
  let bg = '',
    props = [],
    top = '';
  /* ground: grass with soft hills */
  bg += `<rect width="${LP_W}" height="${LP_H}" fill="#7CC657"/>`;
  for (let k = 0; k < 26; k++) {
    const x = lpRnd() * LP_W,
      y = 60 + lpRnd() * (LP_H - 60),
      r = 30 + lpRnd() * 60;
    bg += `<ellipse cx="${lpF(x)}" cy="${lpF(y)}" rx="${lpF(r)}" ry="${lpF(r * 0.55)}" fill="${lpRnd() < 0.5 ? '#86CE60' : '#72BC4E'}"/>`;
  }
  for (let k = 0; k < 160; k++) {
    const x = lpRnd() * LP_W,
      y = 60 + lpRnd() * (LP_H - 60);
    bg += `<path d="M${lpF(x)} ${lpF(y)}l1.2-3 1.2 3" stroke="#5FA83F" stroke-width=".9" fill="none"/>`;
  }
  /* the sea and beach at the top (retirement coast) */
  bg += `<path d="M0 0H${LP_W}V46Q360 58 330 40T250 36 170 28 90 40 0 32Z" fill="#F3DFA2"/><path d="M0 0H${LP_W}V34Q360 46 330 28T250 24 170 16 90 28 0 20Z" fill="#43A8EC"/><path d="M0 28Q90 22 170 12" stroke="#fff" stroke-width="1.4" opacity=".55" fill="none"/>`;
  /* road beds: shadow, white curb, cream plastic */
  const road = (p, w) =>
    `<path d="${p.d}" stroke="#2D5A1F" stroke-opacity=".3" stroke-width="${w + 10}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,4)"/><path d="${p.d}" stroke="#FFFFFF" stroke-width="${w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p.d}" stroke="#EADFC3" stroke-width="${w + 2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  let roads = road(LP_CR, 22) + road(LP_BR, 34) + road(LP_MAIN, 34);
  for (let s = 14; s < LP_CR.L - 8; s += 17) {
    const [x, y, a] = LP_CR.at(s);
    roads += `<path d="M-3-4.4L2 0L-3 4.4" transform="translate(${lpF(x)},${lpF(y)}) rotate(${lpF((a * 180) / Math.PI)})" stroke="#D9479C" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
  }
  roads += `<g transform="translate(${LP_START[0]},${LP_START[1]})"><circle r="15" fill="#fff"/><circle r="12" fill="#27A85A"/><path d="M-5-6v12M-5-6h9l-2 3 2 3h-9" stroke="#fff" stroke-width="1.6" fill="#fff" stroke-linejoin="round"/></g>`;
  roads += LP_SP.map(lpSquare).join('');
  /* landmarks first (they get the best spots), then stops and gates */
  const land = (k, i, r, h, dx, dy) => {
    const [x, y] = lpXY(i);
    const at = lpNear(x + (dx || 0), y + (dy || 0), r, 22, h);
    if (!at) return;
    LP_PLACED.push([at[0], at[1] - r * 0.7, r]);
    props.push([at[1], `<g transform="translate(${lpF(at[0])},${lpF(at[1])})">${LP_BLD[k]()}</g>`]);
  };
  LP_PLACED.push([LP_START[0], LP_START[1], 20]);
  top += [
    [9, 'GRADUATE'],
    [22, 'GET MARRIED'],
    [35, 'BUY A HOUSE'],
    [79, 'RETIRE'],
  ]
    .map(([i, l]) => lpStopSign(i, l))
    .join('');
  top += lpSign(24, 842, 'START', '#27A85A');
  top += lpSign(98, 848, 'COLLEGE ↓', '#2F86DE');
  top += lpSign(196, 842, 'CAREER ↑', '#D9479C');
  land('college', 4, 30, 44, 0, -40);
  land('office', 10, 16, 60, -60, -20);
  land('chapel', 22, 18, 62, 0, -30);
  land('villa', 76, 30, 34, 0, 30);
  /* a neighbourhood around the house stop */
  {
    const [hx, hy] = lpXY(35);
    const cols = ['#E5322B', '#2F86DE', '#8E44C9', '#F28A2E'];
    for (let k = 0; k < 4; k++) {
      const at = lpNear(hx + (k - 1.5) * 26, hy - 34, 12, 22, 22);
      if (at) {
        LP_PLACED.push([at[0], at[1] - 8, 12]);
        props.push([
          at[1],
          `<g transform="translate(${lpF(at[0])},${lpF(at[1])})">${LP_PROP.house(1.05, cols[k])}</g>`,
        ]);
      }
    }
  }
  /* palms on the beach */
  for (const px of [40, 120, 210, 300, 370]) {
    const at = [px + lpRnd() * 20 - 10, 58 + lpRnd() * 8];
    if (lpFree(at[0], at[1], 8, 22)) {
      LP_PLACED.push([at[0], at[1] - 8, 8]);
      props.push([at[1], `<g transform="translate(${lpF(at[0])},${lpF(at[1])})">${LP_BLD.palm()}</g>`]);
    }
  }
  /* scatter: mountains and ponds in the big gaps, then houses, trees, bushes, flowers */
  const scatter = (n, r, mk, tries, h) => {
    for (let k = 0, t = 0; k < n && t < (tries || n * 40); t++) {
      const x = lpRnd() * LP_W,
        y = 70 + lpRnd() * (LP_H - 70);
      if (!lpFree(x, y, r, 0, h)) continue;
      LP_PLACED.push([x, y - r * 0.6, r]);
      props.push([y, `<g transform="translate(${lpF(x)},${lpF(y)})">${mk()}</g>`]);
      k++;
    }
  };
  scatter(3, 30, () => LP_PROP.mount(0.9 + lpRnd() * 0.3), 400, 36);
  scatter(4, 24, () => LP_PROP.pond(0.9 + lpRnd() * 0.25), 400);
  const hc = ['#E5322B', '#2F86DE', '#8E44C9', '#F28A2E', '#27A85A', '#D9479C'];
  scatter(9, 12, () => LP_PROP.house(0.9 + lpRnd() * 0.2, hc[Math.floor(lpRnd() * hc.length)]), 400, 22);
  const tc = ['#2E9A3E', '#3BAA48', '#278A36', '#4DB34A'];
  scatter(
    46,
    9,
    () =>
      lpRnd() < 0.35
        ? LP_PROP.pine(0.85 + lpRnd() * 0.3)
        : LP_PROP.tree(0.8 + lpRnd() * 0.35, tc[Math.floor(lpRnd() * tc.length)]),
    2400,
    26,
  );
  scatter(30, 7, () => LP_PROP.bush(0.8 + lpRnd() * 0.3), 2000);
  scatter(50, 4, () => LP_PROP.flowers(1), 3000);
  props.sort((a, b) => a[0] - b[0]);
  return bg + roads + props.map(p => p[1]).join('') + top;
}
let LP_STATIC = null;
/* pieces */
/* a message without the spin number or the pay days passed, for the one-line pill */
function lpPillFade() {
  const pl = document.getElementById('lp-pill');
  if (!pl) return;
  pl.classList.remove('dim');
  clearTimeout(lpPillFade.t);
  lpPillFade.t = setTimeout(() => {
    if (pl.isConnected) pl.classList.add('dim');
  }, 3600);
}
const lpShort = m =>
  String(m || '')
    .replace(/^\S+ spun \d+\. /, '')
    .replace(/ \(.*\)$/, '');
/* plastic minivan seen from above, facing +x: six peg holes, people pegs with a highlight */
const lpShade = (c, t) => (whoMix ? whoMix(c, '#000000', t) : c);
const LP_VANS = [
  ['Pink', '#FF2D87'],
  ['Blue', '#1F6BFF'],
  ['Red', '#E5322B'],
  ['Purple', '#8E44C9'],
  ['Green', '#22A653'],
  ['Yellow', '#F7C51E'],
  ['Orange', '#F5821F'],
  ['Teal', '#16B2C6'],
  ['Black', '#34363F'],
  ['White', '#F4F4F7'],
];
const LP_PEGS = [
  ['Pink', '#FF7DB8'],
  ['Blue', '#5C9BFF'],
  ['Purple', '#B07CFF'],
  ['Yellow', '#FFD43B'],
  ['Green', '#4CD07A'],
  ['Orange', '#FF9B45'],
  ['Red', '#FF5A5A'],
  ['Teal', '#3FD6E0'],
  ['White', '#FFFFFF'],
];
const lpLookDef = p => {
  let kr = p === 'p2';
  try {
    if (typeof wantsPink === 'function') {
      const a = wantsPink('p1'),
        b = wantsPink('p2');
      if (a || b) kr = wantsPink(p);
    }
  } catch (e) {
    report(e);
  }
  return { car: PCOL[p], me: kr ? '#FF7DB8' : '#5C9BFF', sp: kr ? '#5C9BFF' : '#FF7DB8' };
};
const lpLook = (g, p) => Object.assign(lpLookDef(p), (g && g['look_' + p]) || {});
const lpSaved = () => {
  try {
    const v = JSON.parse(localStorage.getItem('gn-lp-look') || 'null');
    if (v && v.car && v.me && v.sp) return v;
  } catch (e) {
    report(e);
  }
  return null;
};
const lpCarSvg = (p, v, L) => {
  L = L || lpLookDef(p);
  const n = Math.min(6, 1 + v.married + v.kids),
    c = L.car,
    cd = lpShade(c, 0.28),
    PK = '#FF7DB8',
    BL = '#5C9BFF',
    mine = L.me,
    them = L.sp,
    light = c === '#F4F4F7' || c === '#F7C51E';
  /* front row first: you drive (left), spouse beside you, kids fill the back rows */
  const holes = [
    [0.5, -4.3],
    [0.5, 4.3],
    [-6, -4.3],
    [-6, 4.3],
    [-12.5, -4.3],
    [-12.5, 4.3],
  ];
  const pegs = holes
    .map(([x, y], k) => {
      const col =
        k >= n ? null : k === 0 ? mine : k === 1 && v.married ? them : (k + (p === 'p1' ? 0 : 1)) % 2 ? BL : PK;
      const pale = col === '#FFFFFF' || col === '#FFD43B';
      return `<circle cx="${x}" cy="${y}" r="2.9" fill="#000" opacity=".38"/>${
        col
          ? `<g class="lppeg" data-k="${k}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y - 0.4}" r="2.6" fill="${col}"${pale ? ' stroke="#000" stroke-opacity=".35" stroke-width=".6"' : ''}/>${
              k === 0
                ? (() => {
                    try {
                      return CH.mini(p).replace(
                        '<svg ',
                        `<svg x="${(x - 2.9).toFixed(2)}" y="${(y - 3.4).toFixed(2)}" width="5.8" height="5.8" `,
                      );
                    } catch (_) {
                      return '';
                    }
                  })()
                : `<circle cx="${x - 0.8}" cy="${y - 1.3}" r=".9" fill="#fff" opacity=".75"/>`
            }</g>`
          : ''
      }`;
    })
    .join('');
  return (
    `<svg viewBox="-22 -15 44 30" class="lpcarsvg" aria-hidden="true"><ellipse cx="2" cy="4" rx="21" ry="12" fill="#1B3A12" opacity=".32"/>` +
    `<rect x="-15" y="-14" width="8" height="4" rx="1.4" fill="#222"/><rect x="6" y="-14" width="8" height="4" rx="1.4" fill="#222"/><rect x="-15" y="10" width="8" height="4" rx="1.4" fill="#222"/><rect x="6" y="10" width="8" height="4" rx="1.4" fill="#222"/>` +
    `<rect x="-19.5" y="-11.5" width="38" height="23" rx="7" fill="${cd}"/><rect x="-19.5" y="-11.5" width="38" height="21" rx="7" fill="${c}"${light ? ' stroke="#000" stroke-opacity=".22" stroke-width=".8"' : ''}/>` +
    `<rect x="-16.5" y="-9" width="24" height="17.4" rx="3.4" fill="${cd}"/>` +
    `<path d="M9.4-8.4Q14-8 15.4-3.6V3.6Q14 8 9.4 8.4Z" fill="#BFE6FF"/><path d="M10.4-7Q13-6.6 14-3.6" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>` +
    `<circle cx="17.2" cy="-7.2" r="1.5" fill="#FFF3A6"/><circle cx="17.2" cy="7.2" r="1.5" fill="#FFF3A6"/><rect x="-19.6" y="-8.6" width="1.6" height="3" rx=".6" fill="#FF4A4A"/><rect x="-19.6" y="5.6" width="1.6" height="3" rx=".6" fill="#FF4A4A"/>` +
    `<path d="M-17-10.6h28" stroke="#fff" stroke-width="1" opacity=".35"/>${pegs}</svg>`
  );
};
/* the spinner: plastic base, ten wedges with posts on the rim, a fixed hub and a red flapper that ticks over the posts */
function lpWheel(can, ang) {
  const r = 52,
    W = Array.from({ length: 10 }, (_, k) => {
      const a0 = ((k * 36 - 108) * Math.PI) / 180,
        a1 = ((k * 36 - 72) * Math.PI) / 180,
        m = ((k * 36 - 90) * Math.PI) / 180;
      const Pt = (rr, aa) => `${(rr * Math.cos(aa)).toFixed(2)} ${(rr * Math.sin(aa)).toFixed(2)}`;
      return `<path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, a1)}Z" fill="${LP_WC[k]}"/><path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, (a0 + a1) / 2)}Z" fill="#fff" opacity=".1"/><text x="${(37 * Math.cos(m)).toFixed(2)}" y="${(37 * Math.sin(m) + 4.6).toFixed(2)}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Nunito,sans-serif" stroke="#000" stroke-opacity=".25" stroke-width=".8" paint-order="stroke" transform="rotate(${k * 36} ${(37 * Math.cos(m)).toFixed(2)} ${(37 * Math.sin(m)).toFixed(2)})">${k + 1}</text>`;
    }).join('');
  const sep = Array.from({ length: 10 }, (_, k) => {
    const a = ((k * 36 - 108) * Math.PI) / 180;
    return `<path d="M${(16 * Math.cos(a)).toFixed(2)} ${(16 * Math.sin(a)).toFixed(2)}L${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}" stroke="#fff" stroke-width="1.6"/><circle cx="${(48.5 * Math.cos(a)).toFixed(2)}" cy="${(48.5 * Math.sin(a)).toFixed(2)}" r="2.5" fill="#F4F4F6" stroke="#7D818C" stroke-width=".7"/>`;
  }).join('');
  return (
    `<svg viewBox="-64 -70 128 136" aria-hidden="true"><circle cy="4" r="61" fill="#000" opacity=".28"/><circle r="61" fill="#2B2D35"/><circle r="58" fill="#DADCE2"/><circle r="56" fill="#F1F2F5"/>` +
    `<g class="lp-wh" id="lp-wh" style="transform:rotate(${(ang || 0).toFixed(1)}deg)">${W}${sep}</g>` +
    `<circle r="17" fill="#000" opacity=".2" cy="1.5"/><circle r="16" fill="#fff"/><circle r="16" fill="none" stroke="#C9CCD4" stroke-width="1.4"/><circle r="11" id="lp-hubc" fill="${can ? '#FFD60A' : '#EEF0F3'}"/><text y="3.4" id="lp-hub" text-anchor="middle" font-size="8.6" font-weight="900" fill="${can ? '#111' : '#9A9DA6'}" font-family="Nunito,sans-serif">SPIN</text>` +
    `<g class="lp-flap" id="lp-ptr"><path d="M0-44L-6.4-61Q0-67 6.4-61Z" fill="#E0243A"/><path d="M0-44L-6.4-61Q-3-64 0-64Z" fill="#fff" opacity=".22"/><circle cy="-60" r="2.6" fill="#2B2D35"/></g></svg>`
  );
}
/* a player's bar: car with pegs, name, cash, what they have */
function lpPlate(g, p, lab) {
  const v = g.pl[p],
    on = g.status === 'active' && (window.LP_MOVER.u > performance.now() ? window.LP_MOVER.p === p : g.turn === p),
    n = (v.tiles || []).length;
  const job = v.career ? LP_SHORT[v.career[0]] || v.career[0] : v.path === 'college' ? 'Student' : '';
  const chips = [
    v.house ? `<i title="${esc(v.house.n)}">🏠</i>` : '',
    n ? `<i class="lt">${n}</i>` : '',
    v.stock ? `<i class="sk">📈${v.stock}</i>` : '',
    v.carIns || v.homeIns ? '<i title="Insured">🛡️</i>' : '',
    v.loans ? `<i class="ln">IOU $${v.loans}K</i>` : '',
    v.retired ? '<i>🏖️</i>' : '',
  ].join('');
  return `<div class="lpp ${p}${on ? ' on' : ''}">${p === me && g.status === 'active' ? `<button class="lpp-car mine" data-act="life-garage" aria-label="Change your van">${lpCarSvg(p, v, lpLook(g, p))}<i>🎨</i></button>` : `<span class="lpp-car">${lpCarSvg(p, v, lpLook(g, p))}</span>`}<button class="lpp-t" data-act="life-tiles" data-p="${p}" aria-label="See ${lab === 'You' ? 'your' : esc(lab) + '’s'} Life tiles"><b>${lab}${job ? `<span class="lpjb"> · ${esc(job)}</span>` : ''}</b><em>${lpMoney(g.status === 'done' && LG_END['c' + g.id] ? lpNet(v) : v.cash)}</em><small>${chips || (v.path ? '' : '<s>Not started</s>')}</small></button></div>`;
}
/* a dealt card (career, house, path choice) */
const lpCard = (k, i, ico, name, lines, flip, act, val) =>
  `<button class="lpkard ${k}${flip ? ' flip' : ''}" style="--d:${0.12 + i * 0.16}s" data-act="${act || 'life-pick'}" ${val != null ? `data-v="${val}"` : `data-i="${i}"`}><span class="lpcf"><span class="lph">${{ career: 'CAREER', house: 'HOUSE', college: 'COLLEGE', job: 'CAREER', salary: 'SALARY', estate: 'RETIRE', acres: 'RETIRE' }[k]}</span><span class="lpart"><i>${ico}</i></span><b>${esc(name)}</b>${lines}</span><span class="lpcb"><i>LIFE<br>PATH</i></span></button>`;
/* one event card after the car stops */
function lpEvent(sc, g, p, i, done) {
  const s = LP_SP[i],
    v = g.pl[p],
    mid = sc.querySelector('.gp-mid');
  if (!s || !mid) return 0;
  const who = p === me ? 'You' : esc(nameOf(p));
  let k,
    h,
    ico,
    t,
    big = '',
    note = '';
  if (s.t === '$') {
    k = s.amt > 0 ? 'gain' : 'loss';
    h = 'ACTION';
    ico = s.amt > 0 ? '💰' : '💸';
    t = esc(s.txt);
    big = (s.amt > 0 ? '+' : '−') + lpMoney(Math.abs(s.amt));
  } else if (s.t === 'P') {
    k = 'pay';
    h = 'PAY DAY';
    ico = '💵';
    t = v.career ? `${esc(v.career[0])} salary` : 'No job yet';
    big = v.career ? '+' + lpMoney(v.career[1]) : '';
  } else if (s.t === 'L') {
    k = 'life';
    h = 'LIFE TILE';
    ico = '⭐';
    t = esc(s.txt);
    big = '+1 tile';
  } else if (s.t === 'B' || s.t === 'T') {
    k = 'baby';
    h = s.t === 'T' ? 'TWINS' : 'BABY';
    ico = s.t === 'T' ? '👶👶' : '👶';
    t = s.t === 'T' ? 'Add two pegs' : 'Add a peg';
    big = '+1 Life tile';
  } else if (s.t === 'M') {
    k = 'wed';
    h = 'WEDDING';
    ico = '💍';
    const m = /\+\$([\d,]+)/.exec(g.msg || '');
    t = 'Wedding gifts';
    big = m ? '+$' + m[1] : '';
    note =
      '+1 Life tile' +
      (g.wg && g.wg.amt ? ` · ${g.wg.by === me ? 'You' : esc(nameOf(g.wg.by))} gave ${lpMoney(g.wg.amt)}` : '');
  } else if (s.t === 'G') {
    k = 'stop';
    h = 'STOP';
    ico = '🎓';
    t = 'Graduation day';
    big = 'Pick a career';
  } else if (s.t === 'H') {
    k = 'stop';
    h = 'STOP';
    ico = '🏡';
    t = 'Time to buy a house';
    big = '';
  } else if (s.t === 'R') {
    k = 'ret';
    h = 'RETIRED';
    ico = '🏖️';
    t = 'Cash';
    big = lpMoney(v.cash);
    note =
      v.home2 === 'estates'
        ? 'Millionaire Estates'
        : v.home2 === 'acres'
          ? 'Countryside Acres'
          : 'Pick where to retire';
  } else if (s.t === 'J' || s.t === 'D' || s.t === 'A') {
    const e = g.ev && g.ev.i === i ? g.ev : { big: '', note: '' };
    k = e.big === 'Free' || e.big === 'Covered' || e.big === '$0' ? 'gain' : 'loss';
    h = s.t === 'D' ? 'TAXES DUE' : s.t === 'A' ? (s.ins === 'car' ? 'CAR TROUBLE' : 'HOUSE DAMAGE') : 'PAY UP';
    ico = s.t === 'J' ? LP_ICON[s.job] || '💼' : s.t === 'D' ? '🧾' : s.ins === 'car' ? '🚗' : '🏚️';
    t = esc(s.txt);
    big = e.big;
    note = esc(e.note);
  } else if (s.t === 'F') {
    k = 'stop';
    h = 'YOU’RE FIRED';
    ico = '📦';
    t = 'Lost your job';
    big = 'Pick a new career';
  } else if (s.t === 'K') {
    k = 'stop';
    h = 'MID-LIFE CRISIS';
    ico = '🏍️';
    t = 'Time for a change';
    big = 'Pick a new career';
  } else if (s.t === 'N') {
    k = 'life';
    h = 'NIGHT SCHOOL';
    ico = '🌙';
    t = 'Go back to school?';
    big = 'Your choice';
  }
  const el = document.createElement('div');
  el.className = 'lpev ' + k;
  el.innerHTML = `<div class="lpev-c"><span class="lph">${h}</span><span class="lpart"><i>${ico}</i></span><b>${t}</b>${big ? `<em>${big}</em>` : ''}${note ? `<span class="lpev-n">${note}</span>` : ''}<small>${who}</small></div>`;
  el.querySelector('.lpev-c').insertAdjacentHTML('beforeend', '<span class="lpev-x">Tap to close</span>');
  let closed = false;
  const close = fast => {
    if (closed) return;
    closed = true;
    if (fast) {
      el.classList.add('out');
      setTimeout(() => el.remove(), 260);
    } else el.remove();
    if (done) done();
  };
  el.addEventListener('pointerup', () => close(true));
  mid.appendChild(el);
  {
    const _md =
      k === 'loss' || s.t === 'F' || s.t === 'K'
        ? 'pout'
        : k === 'gain' || k === 'pay' || k === 'life' || k === 'baby' || k === 'wed' || k === 'ret'
          ? 'cheer'
          : '';
    const _cf = CH.get(p);
    lgEv(k, s.t, p, _md, _md ? CH.mini(p, _md === 'cheer' ? _cf.win || 'cheer' : _cf.lose || 'pout') : '');
  }
  setTimeout(() => close(false), LP_CARD_MS);
  return LP_CARD_MS;
}
/* camera: the world is a 400x900 layer moved with one CSS transform; cars are HTML inside it */
const LP_CAM = {};
function lpCamOf(g) {
  const id = g.id;
  return LP_CAM[id] || (LP_CAM[id] = { x: 200, y: 800, s: 1, tx: 200, ty: 800, ts: 1, map: false, raf: 0, last: 0 });
}
function lpView() {
  const mid = document.querySelector('.gp-life .gp-mid');
  if (!mid) return null;
  const r = mid.getBoundingClientRect();
  return { W: r.width, H: r.height };
}
function lpApply(C) {
  const w = document.querySelector('.gp-life .lpw'),
    V = lpView();
  if (!w || !V) return;
  let cyv = V.H / 2;
  {
    const sh = document.querySelector('#view .lpsheet:not(.hold)'),
      md = document.querySelector('.gp-life .gp-mid');
    if (sh && md && !C.map) {
      const vis = sh.getBoundingClientRect().top - md.getBoundingClientRect().top;
      if (vis > 60 && vis < V.H) cyv = vis / 2;
    }
  }
  const s = C.s,
    tx = Math.max(V.W - LP_W * s, Math.min(0, V.W / 2 - C.x * s)),
    ty = Math.max(cyv * 2 - LP_H * s, Math.min(0, cyv - C.y * s));
  w.style.transform = `translate(${(C.map ? (V.W - LP_W * s) / 2 : tx).toFixed(1)}px,${(C.map ? (V.H - LP_H * s) / 2 : ty).toFixed(1)}px) scale(${s.toFixed(4)})`;
}
const lpZoom = V => V.W / 300;
function lpTarget(C, x, y) {
  C.tx = x;
  C.ty = y;
  const V = lpView();
  if (!V) return;
  C.ts = C.map ? Math.min(V.W / LP_W, V.H / LP_H) : lpZoom(V);
  lpDrive(C);
}
function lpDrive(C) {
  if (C.raf) return;
  C.last = performance.now();
  const tick = now => {
    const dt = Math.min(50, now - C.last);
    C.last = now;
    const k = 1 - Math.exp(-dt / 320);
    C.x += (C.tx - C.x) * k;
    C.y += (C.ty - C.y) * k;
    C.s += (C.ts - C.s) * k;
    lpApply(C);
    if (Math.abs(C.tx - C.x) > 0.3 || Math.abs(C.ty - C.y) > 0.3 || Math.abs(C.ts - C.s) > 0.001)
      C.raf = requestAnimationFrame(tick);
    else {
      C.x = C.tx;
      C.y = C.ty;
      C.s = C.ts;
      lpApply(C);
      C.raf = 0;
    }
  };
  C.raf = requestAnimationFrame(tick);
}
function lpSnap(C, x, y) {
  C.x = C.tx = x;
  C.y = C.ty = y;
  const V = lpView();
  C.s = C.ts = C.map ? Math.min(V.W / LP_W, V.H / LP_H) : lpZoom(V);
  lpApply(C);
}
const lpFocus = g => {
  const p = g.status === 'active' ? (g.pl[g.turn].retired ? other(g.turn) : g.turn) : me;
  const [x, y] = lpCarXY(g.pl[p]);
  return [x, y + 18];
};
function lpSetCar(p, x, y, a, lift) {
  const el = document.getElementById('lpcar-' + p);
  if (el)
    el.style.transform = `translate(${x.toFixed(1)}px,${(y - (lift || 0)).toFixed(1)}px) translate(-50%,-50%) rotate(${((a * 180) / Math.PI).toFixed(1)}deg)`;
}
const LP_PARK = {};
function lpParkSide(i) {
  if (LP_PARK[i] != null) return LP_PARK[i];
  const [x, y, a] = lpXY(i),
    n = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
  /* the side whose ground is farther from any other piece of road */
  const room = sg => {
    let best = 1e9;
    for (const P of [LP_MAIN, LP_BR]) {
      for (const q of P.pts) {
        const d = Math.hypot(q[0] - (x + n[0] * sg * 30), q[1] - (y + n[1] * sg * 30));
        const own = Math.hypot(q[0] - x, q[1] - y) < 40;
        if (!own && d < best) best = d;
      }
    }
    return best;
  };
  return (LP_PARK[i] = room(1) >= room(-1) ? 1 : -1);
}
function lpPlaceCars(g, slide) {
  const A1 = lpCarXY(g.pl.p1),
    A2 = lpCarXY(g.pl.p2),
    same = Math.hypot(A1[0] - A2[0], A1[1] - A2[1]) < 6;
  P.forEach(p => {
    const v = g.pl[p],
      [x, y, a] = lpCarXY(v);
    const park = v.pos != null && v.pos >= 0 && !(v.pos === 9 && v.path === 'career');
    const bk = park && same ? 34 : 0,
      o = park ? (same ? (p === 'p1' ? -17 : 17) : 17 * lpParkSide(v.pos)) : same ? (p === 'p1' ? -20 : 20) : 0;
    const el = document.getElementById('lpcar-' + p);
    if (el && slide) {
      el.style.transition = 'transform .45s cubic-bezier(.3,.7,.3,1)';
      setTimeout(() => {
        el.style.transition = '';
      }, 500);
    }
    lpSetCar(p, x + o * Math.sin(a) - bk * Math.cos(a), y - o * Math.cos(a) - bk * Math.sin(a), a);
  });
}
function lpCall(sc, txt, cls) {
  const mid = sc.querySelector('.gp-mid');
  if (!mid) return;
  const d = document.createElement('div');
  d.className = 'lpcall ' + (cls || '');
  d.textContent = txt;
  mid.appendChild(d);
  setTimeout(() => d.remove(), 2100);
}
let LP_BUSY = 0;
const LP_SCORED = {},
  LP_SEEN = {},
  LP_ANIM = {},
  LP_SPIN_MS = 2400,
  LP_TILE_MS = 330,
  LP_CARD_MS = 3400;
function lpDealJobs(v, o) {
  const pool = (lpDegree(v) ? LP_DEGJOBS.concat(LP_JOBS) : LP_JOBS).filter(
    j => !(o.career && o.career[0] === j) && !(v.career && v.career[0] === j),
  );
  return shuffle(pool).slice(0, 3);
}
function lpDealDegJobs(v, o) {
  return shuffle(LP_DEGJOBS.filter(j => !(o.career && o.career[0] === j) && !(v.career && v.career[0] === j))).slice(
    0,
    3,
  );
}
function lpDealSal(v, o, job) {
  const r = LP_PAY[job];
  let deck = r
    ? Array.from({ length: Math.floor((r[1] - r[0]) / 5) + 1 }, (_, k) => r[0] + k * 5)
    : lpDegree(v)
      ? LP_SAL_DEG
      : LP_SAL;
  /* never the other player's salary, and a new career never repeats your old salary */
  deck = deck.filter(s => !(o.career && o.career[1] === s) && !(v.career && v.career[1] === s));
  return shuffle(deck)
    .slice(0, 3)
    .sort((a, b) => a - b);
}
const lpDealHouses = (v, o) =>
  shuffle(LP_HOUSES.filter(h => !(o.house && o.house.n === h[0]) && !(v.house && v.house.n === h[0]))).slice(0, 2);
const lpPaidOn = j =>
  j === 'Accountant'
    ? 'Taxes due'
    : j === 'Police Officer'
      ? 'Parking ticket and speeding'
      : (LP_SP.find(s => s.t === 'J' && s.job === j) || {}).txt || '';
/* the turn is only handed over on screen once the mover's spin, drive and event card have finished on this phone */
function lpHold(g) {
  if (!g || g.status !== 'active' || g.turn !== me || !g.mv || g.mv.by === me || !g.mv.to || g.mv.to.pos == null)
    return false;
  const id = g.id || 'x',
    key = g.spinId || 0,
    A = LP_ANIM[id],
    S = LP_SEEN[id];
  if (A && A.key === key) return !A.done || performance.now() < LP_BUSY;
  if (!S || S.key < key) return true;
  return performance.now() < LP_BUSY;
}
function lpHoldPoll(id) {
  if (window.__lpHP) return;
  const t0 = performance.now();
  window.__lpHP = setInterval(() => {
    const c = cur();
    if (!c || c.id !== id || c.type !== 'life' || performance.now() - t0 > 90000) {
      clearInterval(window.__lpHP);
      window.__lpHP = 0;
      return;
    }
    if (!lpHold(c)) {
      clearInterval(window.__lpHP);
      window.__lpHP = 0;
      render();
    }
  }, 200);
}
const LP_WHY = {
  trade: 'Trade school! Pick a new career',
  start: 'Pick a career',
  grad: 'Graduation! Pick a career',
  fired: 'You’re fired! Pick a new career',
  crisis: 'Mid-life crisis! Pick a new career',
  night: 'Night school! Pick a career',
};
const lpOfferPill = o =>
  !o
    ? ''
    : o.k === 'career'
      ? 'Pick a career'
      : o.k === 'salary'
        ? 'Pick your salary'
        : o.k === 'house'
          ? 'Buy a house?'
          : o.k === 'night'
            ? (g0 => (g0 && g0.pl[me].path !== 'college' ? 'Trade school?' : 'Night school?'))(cur())
            : o.k === 'retire'
              ? 'Where will you retire?'
              : '';
/* one sheet for every choice */
function lpOfferSheet(g, flip) {
  const o = g.offer,
    pl = g.pl[me],
    opp = other(me),
    ov = g.pl[opp];
  const money = (lab, v, cls) => `<span class="lpval ${cls || ''}"><small>${lab}</small><em>${lpMoney(v)}</em></span>`;
  const wrap = (h, cards, n, extra) =>
    `<div class="gp-sheet lpsheet"><h3>${h}</h3>${lpRecap(g)}<div class="lpkards${n}">${cards}</div>${extra || ''}</div>`;
  if (o.k === 'career') {
    if (Array.isArray(o.o[0])) {
      const deg = pl.path === 'college';
      return wrap(
        deg ? 'Graduation! Pick a career' : 'Pick a career',
        o.o
          .map((c, i) =>
            lpCard(
              'career',
              i,
              LP_ICON[c[0]] || '💼',
              c[0],
              `${money('Salary', c[1])}${deg ? '<span class="lpln deg">Degree required</span>' : '<span class="lpln">No degree needed</span>'}`,
              flip,
            ),
          )
          .join(''),
        2,
      );
    }
    return wrap(
      LP_WHY[o.why] || 'Pick a career',
      o.o
        .map((j, i) =>
          lpCard(
            'career',
            i,
            LP_ICON[j] || '💼',
            j,
            `${LP_DEGJOBS.includes(j) ? '<span class="lptag deg">Degree</span>' : '<span class="lptag">No degree</span>'}<span class="lpln">Paid when anyone lands on <b>${esc(lpPaidOn(j))}</b></span>`,
            flip,
          ),
        )
        .join(''),
      3,
    );
  }
  if (o.k === 'salary')
    return wrap(
      `Pick your salary`,
      o.o
        .map((s, i) =>
          lpCard(
            'salary',
            i,
            '💵'.repeat(1 + o.o.filter(x => x < s).length),
            '',
            `${money('Salary', s)}<span class="lpln">Taxes ${lpMoney(lpTax({ career: ['', s] }))}</span>`,
            flip,
          ),
        )
        .join(''),
      3,
      `<p class="lpsub">${esc(o.job)} · paid on every Pay Day</p>`,
    );
  if (o.k === 'house')
    return wrap(
      'Buy a house?',
      o.o
        .map((h, i) =>
          lpCard(
            'house',
            i,
            LP_ICON[h[0]] || '🏠',
            h[0],
            `${money('Price', h[1])}<span class="lpln">Insurance ${lpMoney(lpHomeIns({ buy: h[1] }))} · sells for more when you retire</span>`,
            flip,
          ),
        )
        .join(''),
      2,
      '<button class="btn ghost" data-act="life-pick" data-i="-1">Keep renting</button>',
    );
  if (o.k === 'night')
    return pl.path !== 'college'
      ? wrap(
          'Trade school?',
          lpCard(
            'job',
            0,
            '🔧',
            'Learn a new trade',
            `${money('Cost', 20, 'neg')}<span class="lpln">Pick a new career</span>`,
            flip,
          ) +
            lpCard(
              'job',
              1,
              '💼',
              'Keep your job',
              `<span class="lpln">Stay a ${esc(pl.career ? pl.career[0] : '')}</span>`,
              flip,
            ),
          2,
        )
      : wrap(
          'Night school?',
          lpCard(
            'college',
            0,
            '🌙',
            'Go back to school',
            `${money('Tuition', 20, 'neg')}<span class="lpln">Earn a degree and pick a new career</span>`,
            flip,
          ) +
            lpCard(
              'job',
              1,
              '💼',
              'Keep your job',
              `<span class="lpln">Stay a ${esc(pl.career ? pl.career[0] : '')}</span>`,
              flip,
            ),
          2,
        );
  if (o.k === 'retire') {
    const less = ov.retired ? '' : ` (${esc(nameOf(opp))} is still playing)`;
    return wrap(
      'Where will you retire?',
      lpCard(
        'estate',
        0,
        '🏰',
        'Millionaire Estates',
        `<span class="lpln">Risky. Finish with more cash than ${esc(nameOf(opp))}: take <b>4 Life tiles</b>. Less: give ${esc(nameOf(opp))} 2 of yours.</span>`,
        flip,
      ) +
        lpCard(
          'acres',
          1,
          '🌳',
          'Countryside Acres',
          `<span class="lpln">Safe. Take <b>1 Life tile</b> now and keep all of yours.</span>`,
          flip,
        ),
      2,
      `<p class="lpsub">You have ${lpMoney(pl.cash)}${less}</p>`,
    );
  }
  return '';
}
/*
 * a player's card: career, salary, house, and every Life tile by name (values stay hidden until both
 * retire, like the real game)
 */
function lpTilesSheet(g, p) {
  const v = g.pl[p],
    mine = p === me,
    names = lpTileNames(v.tiles),
    show = g.status !== 'active';
  const who = mine ? 'Your' : esc(nameOf(p)) + '’s';
  const rows = names
    .map(
      (n, k) =>
        `<li><i class="lptn-i">⭐</i><strong>${esc(n)}</strong><i class="lptn-v">${show ? lpMoney(v.tiles[k]) : '?'}</i></li>`,
    )
    .join('');
  return `<button class="wi-dim lpdim" data-act="life-tiles-x" aria-label="Close"></button><div class="gp-sheet lptiles"><h3>${who} life so far</h3>
    <div class="lptn-sum"><p>${v.career ? `${LP_ICON[v.career[0]] || '💼'} ${esc(v.career[0])} · ${lpMoney(v.career[1])} a year` : v.path === 'college' ? '🎓 In college' : 'No career yet'}</p><p>${v.house ? `${LP_ICON[v.house.n] || '🏠'} ${esc(v.house.n)} · bought for ${lpMoney(v.house.buy)}` : '🏠 Renting'}</p><p>💵 ${lpMoney(v.cash)} cash${v.loans ? ` · ${lpMoney(v.loans)} in loans` : ''}</p></div>
    <h4>Life tiles (${names.length})</h4>${rows ? `<ul class="lptn">${rows}</ul>` : '<p class="sub">No Life tiles yet. Land on blue Life spaces, get married, have babies.</p>'}
    ${show ? '' : '<p class="sub">Each tile is worth $50,000 to $250,000. Values are revealed when you both retire.</p>'}<button class="btn" data-act="life-tiles-x">Done</button></div>`;
}
/* buy at the start of your turn: stock and insurance */
function lpShopSheet(g) {
  const v = g.pl[me],
    ov = g.pl[other(me)],
    sel = ui.g.lpStockPick;
  const stock = v.stock
    ? `<div class="lpshop-row"><span class="lpshop-ico">📈</span><div><b>Your lucky number: ${v.stock}</b><small>Every time either of you spins ${v.stock}, you get $10,000.</small></div></div>`
    : `<div class="lpshop-row"><span class="lpshop-ico">📈</span><div><b>Stock · $50,000</b><small>Pick a lucky number. Every time either of you spins it, you get $10,000.</small></div></div><div class="lpnums">${Array.from(
        { length: 10 },
        (_, k) => k + 1,
      )
        .map(n =>
          ov.stock === n
            ? `<button disabled class="taken">${n}<i>${ini(other(me))}</i></button>`
            : `<button class="${sel === n ? 'on' : ''}" data-act="life-stockpick" data-n="${n}">${n}</button>`,
        )
        .join(
          '',
        )}</div><button class="btn lpbuy" data-act="life-stock" ${sel ? '' : 'disabled'}>${sel ? `Buy number ${sel}` : 'Pick a number'}</button>`;
  const ins = (k, ico, name, cost, covers, has) =>
    `<div class="lpshop-row"><span class="lpshop-ico">${ico}</span><div><b>${name} · ${lpMoney(cost)}</b><small>${covers}</small></div>${has ? '<span class="lpok">Covered</span>' : `<button class="btn ghost lpbuy2" data-act="life-ins" data-k="${k}">Buy</button>`}</div>`;
  return `<button class="wi-dim lpdim" data-act="life-shop-x" aria-label="Close"></button><div class="gp-sheet lpsheet lpshop"><h3>Before you spin</h3>${stock}${ins('car', '🚗', 'Car insurance', 10, 'Covers Flat tire and Car accident', v.carIns)}${v.house ? ins('home', '🏠', 'Home insurance', lpHomeIns(v.house), 'Covers Tornado damage and Roof leaks', v.homeIns) : ''}<button class="btn" data-act="life-shop-x">Done</button></div>`;
}
/* the end: Millionaire Estates and Countryside Acres */
function lpFinish(pl) {
  const E = P.filter(q => pl[q].home2 === 'estates'),
    notes = {};
  if (E.length === 2) {
    if (pl.p1.cash !== pl.p2.cash) {
      const w = pl.p1.cash > pl.p2.cash ? 'p1' : 'p2';
      pl[w].tiles = [...(pl[w].tiles || []), ...shuffle(LP_TILES).slice(0, 4)];
      notes[w] = 'Richest at Millionaire Estates: +4 Life tiles';
    }
  } else if (E.length === 1) {
    const q = E[0],
      o = other(q);
    if (pl[q].cash > pl[o].cash) {
      pl[q].tiles = [...(pl[q].tiles || []), ...shuffle(LP_TILES).slice(0, 4)];
      notes[q] = 'Millionaire Estates paid off: +4 Life tiles';
    } else {
      const t = (pl[q].tiles || []).slice().sort((a, b) => b - a),
        give = t.slice(0, 2);
      pl[q].tiles = t.slice(2);
      pl[o].tiles = [...(pl[o].tiles || []), ...give];
      notes[q] = `Millionaire Estates gamble lost: gave ${give.length} Life tile${give.length === 1 ? '' : 's'}`;
      if (give.length)
        notes[o] = `Got ${give.length} Life tile${give.length === 1 ? '' : 's'} from Millionaire Estates`;
    }
  }
  return notes;
}
G.life = {
  title: 'The Game of Life',
  holdTurn: g => lpHold(g),
  busy: g => {
    const A = LP_ANIM[g.id];
    return (A && !A.done) || performance.now() < LP_BUSY;
  },
  blurb: 'Spin the wheel through college, careers, family, and retirement.',
  modal() {
    return `<h2>New Game of Life</h2><p class="sub">Spin and drive through life. Pick college or a career, collect Pay Days, get married, fill your car with kids, buy a house and gather Life tiles. Red spaces are stops. Most money at retirement wins. You go first.</p>${startRow('life')}`;
  },
  async start() {
    const mk = () => ({
      pos: null,
      cash: 10,
      loans: 0,
      career: null,
      house: null,
      kids: 0,
      married: 0,
      tiles: [],
      path: null,
      retired: 0,
    });
    await create(
      base('life', {
        pl: { p1: mk(), p2: mk() },
        turn: me,
        phase: 'play',
        offer: null,
        spin: null,
        spinId: 0,
        msg: '',
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => {
    const pl = g.pl[me],
      o = other(me),
      lm = g.lastBy && g.lastBy[o];
    if (g.status === 'active' && g.turn === me && lm) return lm.length > 46 ? lm.slice(0, 45) + '…' : lm;
    return pl.career ? `${pl.career[0]} · ${lpMoney(pl.cash)}` : 'Choosing a path';
  },
  view(g) {
    const hold = lpHold(g);
    if (hold) lpHoldPoll(g.id);
    const act = g.status === 'active',
      can = act && g.turn === me && !hold,
      pl = g.pl[me],
      opp = other(me),
      ov = g.pl[opp],
      canSpin = can && pl.path && !g.offer,
      C = lpCamOf(g);
    const world = `<div class="lpw">${P.map(p => `<div class="lpcar ${p}" id="lpcar-${p}">${lpCarSvg(p, g.pl[p], lpLook(g, p))}</div>`).join('')}</div>`;
    const lm = g.lastBy && g.lastBy[opp];
    const ls = lpShort(lm),
      pill = !act
        ? ''
        : can
          ? pl.path && !g.offer
            ? lm && !(g.msg || '').startsWith(nameOf(me))
              ? esc(nameOf(opp) + ': ' + (ls.length > 26 ? ls.slice(0, 25) + '…' : ls))
              : g.again
                ? 'Spin again'
                : 'Your turn: spin'
            : g.offer
              ? lpOfferPill(g.offer)
              : 'Choose your road'
          : `${nm(opp)}’s turn`;
    const top = `<div class="lptop">${lpPlate(g, me, 'You')}${lpPlate(g, opp, nm(opp))}</div>`;
    const solo = can && ov.retired && pl.path;
    const wheel = `<button class="lpwheel${canSpin ? '' : ' idle'}" ${canSpin ? 'data-act="life-spin" aria-label="Spin"' : 'disabled aria-label="Spinner"'}>${lpWheel(canSpin, ui.g.wAng)}</button>`;
    const bot = !act
      ? `<div class="lpdk fin"><button class="gp-btn" data-act="life-score">See the score</button><button class="gp-x${LG_END[g.id] === 2 ? '' : ' lgwait'}" data-act="life-again">Play again</button></div>`
      : `<div class="lpdk">${wheel}${canSpin && !pl.retired ? `<button class="lpshopb" data-act="life-shop" aria-label="Buy stock or insurance"><i>🛍️</i><b>Shop</b></button>` : ''}${solo ? `<button class="gp-btn ghost lpauto${ui.g.lpAuto ? ' on' : ''}" data-act="life-auto">${ui.g.lpAuto ? 'Stop' : 'Auto'}</button>` : ''}</div>`;
    let sheet = '';
    const okey = g.offer
        ? g.offer.k + (g.offer.o || []).map(x => (Array.isArray(x) ? x[0] : x)).join() + (g.offer.job || '')
        : can && !pl.path
          ? 'road'
          : '',
      flip = okey && ui.g.lpFlip !== okey;
    const money = (lab, v, cls) =>
      `<span class="lpval ${cls || ''}"><small>${lab}</small><em>${lpMoney(v)}</em></span>`;
    const firstLook = can && !pl.path && !g['look_' + me] && !ui.g.lpGarageDone;
    if (act && (ui.g.lpGarage || firstLook)) {
      const L = ui.g.lpDraft || (ui.g.lpDraft = !g['look_' + me] && lpSaved() ? { ...lpSaved() } : lpLook(g, me));
      const prev = { ...pl, married: 1, kids: 2 };
      const taken = lpLook(g, opp).car;
      if (L.car === taken) L.car = LP_VANS.map(x => x[1]).find(c => c !== taken);
      const sw = (k, list) =>
        `<div class="lpsw" style="--n:${list.length}" role="radiogroup">${list
          .map(([n, c]) => {
            const tk = k === 'car' && c === taken;
            return `<button class="${L[k] === c ? 'on' : ''}${tk ? ' taken' : ''}" style="--c:${c}" ${tk ? `disabled aria-label="${n}, ${nm(opp)}’s van"` : `data-act="life-look" data-k="${k}" data-c="${c}" aria-label="${n}"`} role="radio" aria-checked="${L[k] === c}">${tk ? ini(opp) : ''}</button>`;
          })
          .join('')}</div>`;
      sheet = `<div class="gp-sheet lpsheet lpgar${innerHeight < 640 ? ' tight' : ''}"><h3>Your van</h3><div class="lpgprev" id="lp-gprev">${lpCarSvg(me, prev, L)}</div><p class="lpgl">Van</p>${sw('car', LP_VANS)}<p class="lpgl">You</p>${sw('me', LP_PEGS)}<p class="lpgl">Your spouse</p>${sw('sp', LP_PEGS)}<button class="btn" data-act="life-look-done">${firstLook ? 'Let’s go' : 'Done'}</button></div>`;
    } else if (!act && ui.g.lpScore)
      sheet = `<div class="gp-sheet lpsheet"><h3>${g.winner === 'tie' ? 'It’s a tie' : g.winner === me ? 'You won!' : nm(g.winner) + ' won'}</h3>${lpBreak(g)}<div class="row"><button class="btn" data-act="life-again">Play again</button><button class="btn ghost" data-act="life-score-x">See the board</button></div><button class="lpclr" data-act="archive" data-id="${g.id}">Clear from list</button></div>`;
    else if (can && !pl.path)
      sheet = `<div class="gp-sheet lpsheet"><h3>Choose your road</h3>${lpRecap(g)}<div class="lpkards2">${lpCard('college', 0, '🎓', 'College', `<span class="lpln">Bigger salaries after you graduate</span>${money('Loan', 100, 'neg')}`, flip, 'life-path', 'college')}${lpCard('job', 1, '💼', 'Career', `<span class="lpln">Start working and earning now</span>${money('Loan', 0)}`, flip, 'life-path', 'career')}</div></div>`;
    else if (can && g.offer) sheet = lpOfferSheet(g, flip);
    else if (canSpin && ui.g.lpShop) sheet = lpShopSheet(g);
    if (ui.g.lpTiles && !(can && g.offer) && !(act && (ui.g.lpGarage || firstLook)))
      sheet = lpTilesSheet(g, ui.g.lpTiles);
    if (okey) ui.g.lpFlip = okey;
    const cap = !act
      ? `<div class="gp-msg ${g.winner === me ? 'win' : g.winner === 'tie' ? '' : 'lose'}">${g.winner === me ? 'You won!' : g.winner === 'tie' ? 'Tie' : String(nm(g.winner)) + ' won!'}</div>`
      : '';
    return `${head('The Game of Life')}<div class="gp gp-life">${top}<div class="gp-mid">${world}${act ? `<div class="lp-pill${can ? ' go' : ''}" id="lp-pill">${pill}</div>` : ''}${cap}</div>${bot}<button class="gp-c l${C.map ? ' on' : ''}" data-act="life-map" aria-label="Whole board">${GP_MAP}</button><button class="gp-c r" data-act="life-help" aria-label="How to play">?</button></div>${sheet}`;
  },
  after(g) {
    const sc = document.querySelector('#view .gp-life');
    if (!sc) return;
    lgFitTitle();
    lgPillSwap();
    try {
      const C0 = lpCamOf(g);
      if (document.querySelector('#view .lpsheet:not(.hold)') || C0.sh) {
        C0.sh = !!document.querySelector('#view .lpsheet:not(.hold)');
        requestAnimationFrame(() => lpApply(C0));
      }
    } catch (e) {
      report(e);
    }
    {
      const fk = document.querySelector('#view .lpkard.flip');
      if (fk && ui.g.lgDeal !== ui.g.lpFlip) {
        ui.g.lgDeal = ui.g.lpFlip;
        setTimeout(() => lgFx('deal'), 120);
      }
    }
    {
      const pl = document.getElementById('lp-pill');
      if (pl && pl.textContent !== ui.g.lpPillTxt) {
        ui.g.lpPillTxt = pl.textContent;
        lpPillFade();
      }
    }
    const hh = gpFit(sc);
    sc.classList.toggle('tight', hh < 560);
    const C = lpCamOf(g);
    {
      const w = sc.querySelector('.lpw');
      if (w && !w.querySelector('.lpworld')) {
        if (!window.LP_NODE) {
          if (!LP_STATIC) LP_STATIC = lpBuildBoard();
          const d = document.createElement('div');
          d.innerHTML = `<svg class="lpworld" viewBox="0 0 ${LP_W} ${LP_H}" width="${LP_W}" height="${LP_H}" aria-hidden="true">${LP_STATIC}</svg>`;
          window.LP_NODE = d.firstElementChild;
        }
        w.insertBefore(window.LP_NODE, w.firstChild);
      }
    }
    /* swipe across the spinner to spin it too */
    {
      const wb = sc.querySelector('.lpwheel:not(.idle)');
      if (wb) {
        let s0 = null;
        wb.addEventListener('pointerdown', e => {
          s0 = [e.clientX, e.clientY];
        });
        wb.addEventListener('pointerup', e => {
          if (!s0) return;
          const d = Math.hypot(e.clientX - s0[0], e.clientY - s0[1]);
          s0 = null;
          if (d > 14) {
            const g2 = cur();
            if (g2) G.life.act('life-spin', { dataset: {} }, g2);
          }
        });
        wb.addEventListener('pointercancel', () => {
          s0 = null;
        });
      }
    }
    const id = g.id || 'x',
      key = g.spinId || 0;
    const wh = document.getElementById('lp-wh');
    /* what this phone last saw (kept per game, so opening after their spin replays it) */
    let seen = LP_SEEN[id];
    if (!seen) {
      try {
        const v = localStorage.getItem('gn-lp-seen-' + id);
        if (v) seen = JSON.parse(v);
      } catch (e) {
        report(e);
      }
    }
    const snap = {
      key,
      spin: g.spin,
      p1: { pos: g.pl.p1.pos, path: g.pl.p1.path },
      p2: { pos: g.pl.p2.pos, path: g.pl.p2.path },
    };
    if (!seen && g.mv && g.mv.by !== me && g.turn === me && g.mv.to.pos != null)
      seen = { key: key - 1, [g.mv.by]: g.mv.from, [me]: snap[me] };
    let mover = null;
    if (seen && key > seen.key) {
      P.forEach(p => {
        const a = seen[p],
          b = snap[p];
        if (!mover && a && (a.pos !== b.pos || a.path !== b.path) && b.pos != null && !(a.pos != null && b.pos < a.pos))
          mover = { p, a, b };
      });
    }
    const A = LP_ANIM[id];
    if (mover && !(A && A.key === key)) {
      LP_ANIM[id] = {
        key,
        t0: performance.now(),
        mover,
        a0: ui.g.wAng || 0,
        a1: Math.ceil((ui.g.wAng || 0) / 360) * 360 + 1440 - ((g.spin || 1) - 1) * 36,
        done: false,
      };
    }
    LP_SEEN[id] = snap;
    try {
      localStorage.setItem('gn-lp-seen-' + id, JSON.stringify(snap));
    } catch (e) {
      report(e);
    }
    const B = LP_ANIM[id];
    if (B && B.key === key && !B.done) {
      const sh = document.querySelector('#view .lpsheet');
      if (sh) sh.classList.add('hold');
      lpRun(g, B, C);
    } else {
      if (wh) wh.style.transform = `rotate(${(ui.g.wAng || 0).toFixed(1)}deg)`;
      lpPlaceCars(g);
      const f = lpFocus(g);
      if (!C.init) {
        C.init = 1;
        lpSnap(C, f[0], f[1]);
      } else lpTarget(C, f[0], f[1]);
    }
    if (g.status === 'done') {
      const cap = sc.querySelector('.gp-msg.win,.gp-msg.lose,.gp-msg:not(.sub)');
      if (LG_END[id] === 2) {
        if (cap) cap.classList.add('show');
      } else if (!LG_END[id]) {
        LG_END[id] = 1;
        const busy = () => {
          const A2 = LP_ANIM[id];
          return (
            (A2 && !A2.done) ||
            performance.now() < LP_BUSY ||
            (!!document.querySelector('#view .lpev:not(.out)') && (go.w = (go.w || 0) + 1) < 40)
          );
        };
        const go = () => {
          const g2 = cur();
          if (!g2 || g2.id !== id) return;
          if (busy()) return setTimeout(go, 150);
          if (!LG_END['c' + id]) {
            LG_END['c' + id] = 1;
            return lgCount(
              P.map(q => [q, g2.pl[q].cash, lpNet(g2.pl[q])]),
              go,
            );
          }
          if (
            P.some(q => {
              const e = document.querySelector('#view .gp-life .lpp.' + q + ' em');
              return e && e.textContent !== lpMoney(lpNet(g2.pl[q]));
            }) &&
            (go.f = (go.f || 0) + 1) < 40
          ) {
            if (go.f === 6) {
              const rd = q => {
                const e = document.querySelector('#view .gp-life .lpp.' + q + ' em'),
                  t = e ? e.textContent : '0',
                  n = parseInt(t.replace(/[^0-9]/g, ''), 10) / 1000 || 0;
                return /−/.test(t) ? -n : n;
              };
              return lgCount(
                P.map(q => [q, rd(q), lpNet(g2.pl[q])]),
                go,
              );
            }
            return setTimeout(go, 100);
          }
          LG_END[id] = 2;
          setTimeout(
            () => document.querySelectorAll('#view .gp-life .lgwait').forEach(e => e.classList.remove('lgwait')),
            1400,
          );
          LG_END['t' + id] = window.__lgBeat = performance.now();
          document.querySelectorAll('#view .lpev').forEach(e => {
            e.classList.add('out');
            setTimeout(() => e.remove(), 260);
          });
          const c = document.querySelector('#view .gp-life .gp-msg');
          if (c) c.classList.add('show');
          const w = g2.winner === me;
          if (practice || g2.winner === 'tie') {
            lgFx(w ? 'win' : g2.winner === 'tie' ? 'tie' : 'lose');
            lgBuzz(w ? [20, 40, 60] : 30);
          }
          setTimeout(() => {
            const g3 = cur();
            if (g3 && g3.id === id) CH.resultMoment(g3);
            setTimeout(() => {
              if (w && !document.querySelector('.chres')) gnConfetti(120);
            }, 650);
          }, 1500);
          if (g2.winner !== 'tie')
            P.forEach(q => {
              const cf = CH.get(q),
                m = g2.winner === q ? 'cheer' : 'pout';
              setTimeout(
                () => lgReact(q, m, CH.mini(q, m === 'cheer' ? cf.win || 'cheer' : cf.lose || 'pout'), 2400),
                350,
              );
            });
        };
        setTimeout(go, 1000);
      }
    }
    if (g.status === 'done' && !LP_SCORED[id]) {
      LP_SCORED[id] = 1;
      const wait = B && !B.done ? LP_SPIN_MS + 7600 : 3200;
      const _sc = () => {
        const c = cur();
        if (!c || c.id !== g.id || ui.g.lpScore) return;
        const t = LG_END['t' + id];
        if (LG_END[id] === 1 || (t && performance.now() - t < 3000) || document.querySelector('body>.chres:not(.out)'))
          return setTimeout(_sc, 250);
        ui.g.lpScore = true;
        render();
      };
      setTimeout(_sc, wait);
    }
    if (ui.g.lpAuto) {
      const pl0 = g.pl[me];
      if (g.status !== 'active' || g.turn !== me || g.offer || !pl0.path || pl0.retired || !g.pl[other(me)].retired) {
        if (g.offer || g.status !== 'active' || pl0.retired) ui.g.lpAuto = false;
      } else {
        const wait = B && !B.done ? LP_SPIN_MS + 5000 : 900,
          sid = key;
        clearTimeout(ui.g.lpAutoT);
        ui.g.lpAutoT = setTimeout(() => {
          const g2 = cur();
          if (!ui.g.lpAuto || !g2 || g2.id !== g.id || (g2.spinId || 0) !== sid) return;
          G.life.act('life-spin', { dataset: {} }, g2);
        }, wait);
      }
    }
    if (g.status === 'active' && g.turn === me && g.pl[me].path && !g.offer && !ui.g.lpHinted && gpOnce('gn-lp-hint')) {
      ui.g.lpHinted = 1;
      const pl = document.getElementById('lp-pill');
      if (pl) {
        pl.textContent = 'Tap or swipe the spinner';
        lpPillFade();
      }
    }
  },
  async act(a, t, g) {
    if (a === 'life-start' || a === 'life-again') return this.start();
    if (a === 'life-help') {
      openModal('rules-life');
      return;
    }
    if (a === 'life-score') {
      ui.g.lpScore = true;
      render();
      return;
    }
    if (a === 'life-score-x') {
      ui.g.lpScore = false;
      render();
      return;
    }
    if (a === 'life-garage') {
      ui.g.lpGarage = true;
      ui.g.lpDraft = lpLook(g, me);
      render();
      return;
    }
    if (a === 'life-look') {
      if (t.dataset.k === 'car' && t.dataset.c === lpLook(g, other(me)).car) return;
      const L = ui.g.lpDraft || (ui.g.lpDraft = lpLook(g, me));
      L[t.dataset.k] = t.dataset.c;
      document.querySelectorAll(`.lpgar [data-k="${t.dataset.k}"]`).forEach(b => {
        const on = b.dataset.c === t.dataset.c;
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on);
      });
      const pv = document.getElementById('lp-gprev');
      if (pv) pv.innerHTML = lpCarSvg(me, { ...g.pl[me], married: 1, kids: 2 }, L);
      return;
    }
    if (a === 'life-look-done') {
      const L = { ...(ui.g.lpDraft || lpLook(g, me)) },
        tk = lpLook(g, other(me)).car;
      if (L.car === tk) L.car = LP_VANS.map(x => x[1]).find(c => c !== tk);
      ui.g.lpGarage = false;
      ui.g.lpGarageDone = true;
      ui.g.lpDraft = null;
      try {
        localStorage.setItem('gn-lp-look', JSON.stringify(L));
      } catch (e) {
        report(e);
      }
      await upd(g, { ['look_' + me]: L });
      return;
    }
    if (a === 'life-tiles') {
      ui.g.lpTiles = t.dataset.p;
      render();
      return;
    }
    if (a === 'life-tiles-x') {
      ui.g.lpTiles = null;
      render();
      return;
    }
    if (a === 'life-auto') {
      ui.g.lpAuto = !ui.g.lpAuto;
      render();
      if (ui.g.lpAuto && g && g.turn === me && !g.offer) return this.act('life-spin', { dataset: {} }, g);
      return;
    }
    if (a === 'life-map') {
      const C = lpCamOf(g);
      C.map = !C.map;
      const b = document.querySelector('.gp-life .gp-c.l');
      if (b) b.classList.toggle('on', C.map);
      const f = lpFocus(g);
      lpTarget(C, f[0], f[1]);
      return;
    }
    if (!g || g.turn !== me || g.status !== 'active' || lpHold(g)) return;
    const pl = clone(g.pl),
      me_ = pl[me],
      opp = other(me);
    const upd0 = upd,
      upd2 = (gg, patch) => {
        if (patch && patch.msg) patch.lastBy = { [me]: patch.msg };
        return upd0(gg, rplc(gg, patch, ['offer', 'ev', 'wg', 'mv', 'fin']));
      };
    let lpFin = null;
    const pass = patch => {
      patch.again = 0;
      if (!pl[opp].retired) patch.turn = opp;
      if (pl.p1.retired && pl.p2.retired && !(patch.offer && patch.offer.k === 'retire')) {
        lpFin = lpFinish(pl);
        patch.fin = lpFin;
        const a1 = lpNet(pl.p1),
          b1 = lpNet(pl.p2);
        patch.status = 'done';
        patch.winner = a1 === b1 ? 'tie' : a1 > b1 ? 'p1' : 'p2';
      }
      return patch;
    };
    if (a === 'life-path') {
      me_.path = t.dataset.v;
      let sv = !g['look_' + me] && lpSaved();
      if (sv && sv.car === lpLook(g, opp).car)
        sv = { ...sv, car: LP_VANS.map(x => x[1]).find(c => c !== lpLook(g, opp).car) };
      const lk = sv ? { ['look_' + me]: sv } : {};
      if (me_.path === 'college') {
        me_.loans += 100;
        me_.pos = -1;
        await upd2(g, { pl, ...lk, msg: `${nameOf(me)} heads to college` });
      } else {
        me_.pos = 9;
        await upd2(g, {
          pl,
          ...lk,
          offer: { k: 'career', o: lpDealJobs(me_, pl[opp]), why: 'start' },
          msg: `${nameOf(me)} starts a career`,
        });
      }
      return;
    }
    if (a === 'life-shop') {
      ui.g.lpShop = true;
      ui.g.lpStockPick = null;
      render();
      return;
    }
    if (a === 'life-shop-x') {
      ui.g.lpShop = false;
      render();
      return;
    }
    if (a === 'life-stockpick') {
      ui.g.lpStockPick = +t.dataset.n;
      render();
      return;
    }
    if (a === 'life-stock') {
      const n = ui.g.lpStockPick;
      if (!n || me_.stock || pl[opp].stock === n || g.offer) return;
      me_.stock = n;
      me_.cash -= 50;
      lpFix(me_);
      ui.g.lpStockPick = null;
      await upd2(g, { pl, msg: `${nameOf(me)} bought stock: lucky number ${n}` });
      return;
    }
    if (a === 'life-ins') {
      const k = t.dataset.k;
      if (g.offer) return;
      if (k === 'car' && !me_.carIns) {
        me_.carIns = 1;
        me_.cash -= 10;
      } else if (k === 'home' && me_.house && !me_.homeIns) {
        me_.homeIns = 1;
        me_.cash -= lpHomeIns(me_.house);
      } else return;
      lpFix(me_);
      await upd2(g, { pl, msg: `${nameOf(me)} bought ${k} insurance` });
      return;
    }
    if (a === 'life-pick' && g.offer) {
      lgFx('choose');
      const i = +t.dataset.i,
        o = g.offer;
      let msg;
      if (o.k === 'career') {
        if (Array.isArray(o.o[0])) {
          me_.career = o.o[i];
          msg = `${nameOf(me)} became a ${o.o[i][0]}`;
          if (me_.pos === 9 && me_.path === 'career') {
            await upd2(g, { pl, offer: null, msg });
          } else await upd2(g, pass({ pl, offer: null, msg }));
          return;
        }
        const job = o.o[i];
        if (pl[opp].career && pl[opp].career[0] === job) {
          toast(`${nameOf(opp)} already has that career`);
          await upd2(g, { pl, offer: { ...o, o: lpDealJobs(me_, pl[opp]) } });
          return;
        }
        await upd2(g, { pl, offer: { k: 'salary', o: lpDealSal(me_, pl[opp], job), job, why: o.why } });
        return;
      }
      if (o.k === 'salary') {
        if (pl[opp].career && (pl[opp].career[1] === o.o[i] || pl[opp].career[0] === o.job)) {
          toast('Taken. Here are new cards');
          await upd2(g, { pl, offer: { ...o, o: lpDealSal(me_, pl[opp], o.job) } });
          return;
        }
        me_.career = [o.job, o.o[i]];
        msg = `${nameOf(me)} became a ${o.job} (${lpMoney(o.o[i])} salary)`;
        if (o.why === 'start' || o.why === 'grad')
          await upd2(g, { pl, offer: null, again: o.why === 'grad' ? 1 : 0, msg });
        else await upd2(g, pass({ pl, offer: null, again: 0, msg }));
        return;
      }
      if (o.k === 'house') {
        if (i >= 0 && pl[opp].house && pl[opp].house.n === o.o[i][0]) {
          toast(`${nameOf(opp)} already owns that house`);
          await upd2(g, { pl, offer: { k: 'house', o: lpDealHouses(me_, pl[opp]) } });
          return;
        }
        if (i >= 0) {
          const h = o.o[i];
          me_.cash -= h[1];
          me_.house = { n: h[0], buy: h[1], sale: Math.round(h[1] * (1.15 + Math.random() * 0.4)) };
          lpFix(me_);
          msg = `${nameOf(me)} bought a ${h[0]}`;
        } else msg = `${nameOf(me)} keeps renting`;
        await upd2(g, { pl, offer: null, again: 1, msg });
        return;
      }
      if (o.k === 'night') {
        if (i === 0) {
          const col = me_.path === 'college';
          me_.cash -= 20;
          lpFix(me_);
          await upd2(g, {
            pl,
            offer: {
              k: 'career',
              o: col ? lpDealDegJobs(me_, pl[opp]) : lpDealJobs(me_, pl[opp]),
              why: col ? 'night' : 'trade',
            },
            msg: `${nameOf(me)} ${col ? 'goes to night school' : 'goes to trade school'}`,
          });
        } else
          await upd2(
            g,
            pass({ pl, offer: null, msg: `${nameOf(me)} skips ${me_.path === 'college' ? 'night' : 'trade'} school` }),
          );
        return;
      }
      if (o.k === 'retire') {
        me_.home2 = i === 0 ? 'estates' : 'acres';
        if (i === 1) me_.tiles = [...(me_.tiles || []), LP_TILES[rnd(LP_TILES.length)]];
        msg = `${nameOf(me)} retires to ${i === 0 ? 'Millionaire Estates' : 'Countryside Acres'}`;
        const patch = pass({ pl, offer: null, again: 0, msg });
        if (patch.status === 'done') patch.fin = lpFin;
        await upd2(g, patch);
        return;
      }
      return;
    }
    if (a === 'life-spin' && me_.path && !g.offer) {
      window.LP_MOVER = { p: me, u: performance.now() + 1500 };
      try {
        gnImpact('light');
      } catch (e) {
        report(e);
      }
      const A = LP_ANIM[g.id];
      if (A && !A.done) return;
      if (ui.g.lpLock === (g.spinId || 0)) return;
      ui.g.lpLock = g.spinId || 0;
      ui.g.lpShop = false;
      const n = 1 + rnd(10);
      let pos = me_.pos == null ? -1 : me_.pos,
        msgs = [];
      const sx = [];
      /* lucky numbers pay on every spin; a 10 is speeding, paid to the Police Officer */
      P.forEach(q => {
        if (pl[q].stock === n) {
          pl[q].cash += 10;
          sx.push({ c: 'pay', t: `Lucky ${n}! ${q === me ? 'You get' : nameOf(q) + ' gets'} $10,000` });
        }
      });
      const isJob = (v, j) => v.career && v.career[0] === j;
      if (n === 10 && isJob(pl[opp], 'Police Officer') && !isJob(me_, 'Police Officer')) {
        me_.cash -= 5;
        pl[opp].cash += 5;
        sx.push({ c: 'stop', t: `Speeding! Pay ${nameOf(opp)} $5,000` });
      }
      for (let k = 0; k < n; k++) {
        pos++;
        const s = LP_SP[pos];
        if (s.t === 'P' && me_.career) {
          me_.cash += me_.career[1];
          const r = lpRepay(me_);
          if (k < n - 1) msgs.push(`Pay Day +${lpMoney(me_.career[1])}${r ? `, repaid ${lpMoney(r)} loan` : ''}`);
          else if (r) msgs.push(`repaid ${lpMoney(r)} loan`);
        }
        if ('GMHR'.includes(s.t) && !(s.t === 'G' && me_.path !== 'college')) break;
        if (pos >= 79) break;
      }
      me_.pos = pos;
      const s = LP_SP[pos];
      let offer = null,
        wg = null,
        again = 0,
        ev = null,
        msg = `${nameOf(me)} spun ${n}. `;
      const tile = () => {
        me_.tiles = [...(me_.tiles || []), LP_TILES[rnd(LP_TILES.length)]];
      };
      const payTo = (amt, job) => {
        if (isJob(me_, job)) return { big: 'Free', note: `You’re the ${job}` };
        me_.cash -= amt;
        if (isJob(pl[opp], job)) {
          pl[opp].cash += amt;
          return { big: '−' + lpMoney(amt), note: `Paid to ${nameOf(opp)}, the ${job}` };
        }
        return { big: '−' + lpMoney(amt), note: 'Paid to the bank' };
      };
      if (s.t === '$') {
        me_.cash += s.amt;
        msg += `${s.txt}: ${s.amt > 0 ? '+' : '-'}${lpMoney(Math.abs(s.amt))}`;
      } else if (s.t === 'P') {
        msg += me_.career ? `Pay Day! +${lpMoney(me_.career[1])}` : 'Pay Day, but no job yet';
      } else if (s.t === 'L') {
        tile();
        msg += `${s.txt}. Collect a Life tile`;
      } else if (s.t === 'B') {
        me_.kids++;
        tile();
        msg += `${s.txt} +1 Life tile`;
      } else if (s.t === 'T') {
        me_.kids += 2;
        tile();
        msg += `${s.txt} +1 Life tile`;
      } else if (s.t === 'G') {
        offer = { k: 'career', o: lpDealJobs(me_, pl[opp]), why: 'grad' };
        msg += 'Graduation! Job search';
      } else if (s.t === 'M') {
        me_.married = 1;
        const gift = Math.min(10, Math.max(0, pl[opp].cash));
        pl[opp].cash -= gift;
        me_.cash += gift + 10;
        tile();
        again = 1;
        msg += `Got married! Wedding gifts +${lpMoney(gift + 10)}`;
        wg = { by: opp, amt: gift };
      } else if (s.t === 'H') {
        offer = { k: 'house', o: lpDealHouses(me_, pl[opp]) };
        msg += 'Time to buy a house';
      } else if (s.t === 'R') {
        me_.retired = 1;
        offer = { k: 'retire' };
        msg += `Retired with ${lpK(me_.cash)} cash`;
      } else if (s.t === 'J') {
        ev = payTo(s.amt, s.job);
        msg += `${s.txt}: ${ev.big === 'Free' ? 'free' : '-' + lpMoney(s.amt)}`;
      } else if (s.t === 'D') {
        const tx = lpTax(me_);
        if (!tx) ev = { big: '$0', note: 'No salary, no taxes' };
        else ev = payTo(tx, 'Accountant');
        msg += `Taxes due: ${ev.big}`;
      } else if (s.t === 'A') {
        const has = s.ins === 'car' ? me_.carIns : me_.homeIns;
        if (s.ins === 'home' && !me_.house) {
          ev = { big: '$0', note: 'No house, no damage' };
        } else if (has) {
          ev = { big: 'Covered', note: `Your ${s.ins} insurance paid` };
        } else {
          me_.cash -= s.amt;
          ev = { big: '−' + lpMoney(s.amt), note: `No ${s.ins} insurance` };
        }
        msg += `${s.txt}: ${ev.big}`;
      } else if (s.t === 'F' || s.t === 'K') {
        offer = { k: 'career', o: lpDealJobs(me_, pl[opp]), why: s.t === 'F' ? 'fired' : 'crisis' };
        msg += s.t === 'F' ? 'You’re fired!' : 'Mid-life crisis!';
      } else if (s.t === 'N') {
        offer = { k: 'night' };
        msg += me_.path === 'college' ? 'Night school?' : 'Trade school?';
      }
      if (ev) ev.i = pos;
      if (msgs.length) msg += ` (${msgs.join(', ')})`;
      lpFix(me_);
      const patch = {
        pl,
        spin: n,
        spinId: (g.spinId || 0) + 1,
        msg,
        offer,
        wg,
        ev,
        sx,
        again,
        mv: { by: me, from: { pos: g.pl[me].pos, path: g.pl[me].path }, to: { pos: me_.pos, path: me_.path } },
      };
      await upd2(g, offer || again ? patch : pass(patch));
    }
  },
};
/* spin (1.9s, decelerating, the flapper ticks over each post), then the car drives space by space with the camera following;
   pay days passed show a small green slip, the space it lands on deals one event card, then any choice sheet slides up */
function lpRun(g, A, C) {
  const { p, a, b } = A.mover,
    sc = document.querySelector('.gp-life'),
    wh = document.getElementById('lp-wh'),
    ptr = document.getElementById('lp-ptr'),
    pill = document.getElementById('lp-pill');
  const xs = [lpCarXY(a)],
    xsI = [null];
  const s0 = a.pos == null ? (b.path === 'career' ? 10 : 0) : a.pos + 1;
  for (let i = s0; i <= b.pos; i++) {
    xs.push(lpXY(i));
    xsI.push(i);
  }
  if (a.pos == null && b.path === 'career' && b.pos === 9) {
    xs.length = 0;
    xs.push(LP_START, LP_OFFICE);
    xsI.length = 0;
    xsI.push(null, null);
  }
  const n = xs.length - 1,
    spin = g.spin && a.pos != null,
    T0 = A.t0 + (spin ? LP_SPIN_MS + 400 : 150),
    T1 = T0 + n * LP_TILE_MS,
    END = T1 + 220,
    fired = {},
    v = g.pl[p];
  window.LP_MOVER = { p, u: END + LP_CARD_MS + 900 };
  document.querySelectorAll('#view .gp-life .lpp').forEach(e => e.classList.toggle('on', e.classList.contains(p)));
  if (spin && !A.sp) {
    A.sp = 1;
    lgFx('spin', { d: LP_SPIN_MS });
  }
  const o = other(p);
  {
    const [ox, oy, oa] = lpCarXY(g.pl[o]);
    lpSetCar(o, ox, oy, oa);
  }
  if (pill && spin) {
    pill.classList.remove('go');
    pill.textContent = (p === me ? 'You spun ' : nameOf(p) + ' spun ') + g.spin;
    lpPillFade();
  }
  const [x0, y0, r0] = xs[0];
  lpPillFade();
  lpSetCar(p, x0, y0, r0);
  if (!C.init) {
    C.init = 1;
    lpSnap(C, x0, y0 + 18);
  } else lpTarget(C, x0, y0 + 18);
  const ev = b.pos != null && LP_SP[b.pos] ? LP_SP[b.pos].t : '',
    nNew = ev === 'T' ? 2 : ev === 'B' || ev === 'M' ? 1 : 0,
    nAll = Math.min(6, 1 + v.married + v.kids);
  const newPegs = () =>
    [...document.querySelectorAll(`#lpcar-${p} .lppeg, .lpp.${p} .lppeg`)].filter(e => +e.dataset.k >= nAll - nNew);
  if (nNew) newPegs().forEach(e => e.classList.add('wait'));
  const ease = u => 1 - Math.pow(1 - u, 3.4);
  const tick = now => {
    const el = document.getElementById('lpcar-' + p);
    if (!el || !el.isConnected || !sc.isConnected) {
      A.done = true;
      return;
    }
    if (spin && wh) {
      const u = Math.max(0, Math.min(1, (now - A.t0) / LP_SPIN_MS));
      const ang = A.a0 + (A.a1 - A.a0) * ease(u);
      wh.style.transform = `rotate(${ang.toFixed(1)}deg)`;
      ui.g.wAng = ang;
      {
        const slot = Math.floor(ang / 36);
        if (A.rk != null && slot !== A.rk) {
          try {
            gnFx('ratchet');
          } catch (e) {
            report(e);
          }
        }
        A.rk = slot;
      }
      if (ptr) {
        const ph = ((ang % 36) + 36) % 36;
        ptr.style.transform = u < 1 && ph < 9 ? `rotate(${(-14 * (1 - ph / 9)).toFixed(1)}deg)` : '';
      }
      if (u >= 1 && !A.hub) {
        A.hub = 1;
        lgFx('hub');
        (g.sx || []).forEach((x, k) =>
          setTimeout(() => {
            if (sc.isConnected) lpCall(sc, x.t, x.c + ' hi');
          }, k * 1300),
        );
        const ht = document.getElementById('lp-hub'),
          hc = document.getElementById('lp-hubc');
        if (ht && hc) {
          hc.setAttribute('fill', LP_WC[(g.spin || 1) - 1]);
          ht.setAttribute('fill', '#fff');
          ht.setAttribute('font-size', '14');
          ht.setAttribute('y', '5');
          ht.textContent = g.spin;
          hc.parentNode.classList.add('lphubpop');
        }
      }
    }
    if (now >= T0 && n > 0) {
      const f = Math.max(0, Math.min(1, (now - T0) / (n * LP_TILE_MS))),
        s = f * n,
        k = Math.min(n - 1, Math.floor(s)),
        u = s - k,
        P0 = xs[k],
        P1 = xs[k + 1];
      let da = P1[2] - P0[2];
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      const e = k === n - 1 ? 1 - Math.pow(1 - u, 2) : u;
      const X = P0[0] + (P1[0] - P0[0]) * e,
        Y = P0[1] + (P1[1] - P0[1]) * e;
      lpSetCar(p, X, Y, P0[2] + da * e, Math.sin(u * Math.PI) * 2.4);
      C.tx = X;
      C.ty = Y + 18;
      if (!C.raf) lpDrive(C);
      const at = Math.round(s);
      if (at > 0 && at < n && !fired[at]) {
        fired[at] = 1;
        lgFx('step', { pitch: 1 + Math.min(at, 10) * 0.025 });
        const sq = xsI[at];
        if (sq != null && LP_SP[sq] && LP_SP[sq].t === 'P' && v.career) {
          lgFx('pay');
          lpCall(sc, (p === me ? 'You' : nm(p)) + ' · PAY DAY +' + lpMoney(v.career[1]), 'pay');
        }
      }
    }
    if (now < END) requestAnimationFrame(tick);
    else {
      A.done = true;
      if (ptr) ptr.style.transform = '';
      lpPlaceCars(g, true);
      if (!A.ld) {
        A.ld = 1;
        lgFx('land');
      }
      const f = lpFocus(g);
      let popped = false;
      const pop = () => {
        if (popped || !nNew) return;
        popped = true;
        newPegs().forEach((e, k) => {
          e.style.animationDelay = k * 450 + 'ms';
          e.classList.remove('wait');
          e.classList.add('pop');
        });
      };
      const finish = () => {
        window.LP_MOVER = { p: null, u: 0 };
        {
          const g2 = cur();
          if (g2)
            document
              .querySelectorAll('#view .gp-life .lpp')
              .forEach(e => e.classList.toggle('on', g2.status === 'active' && e.classList.contains(g2.turn)));
        }
        pop();
        LP_BUSY = performance.now() + (nNew ? nNew * 450 + 500 : 300);
        if (sc.isConnected) lpTarget(C, f[0], f[1]);
        const sh = document.querySelector('#view .lpsheet.hold');
        if (sh) sh.classList.remove('hold');
        const c = g.status === 'done' && sc.querySelector('.gp-msg.win,.gp-msg.lose');
        if (c) c.classList.add('show');
      };
      const hold =
        b.pos != null && LP_SP[b.pos] && !(a.pos == null && b.path === 'career') ? lpEvent(sc, g, p, b.pos, finish) : 0;
      if (hold) {
        LP_BUSY = performance.now() + hold + 600;
        if (nNew) setTimeout(pop, 1100);
      } else {
        setTimeout(finish, 600);
      }
      if (pill && g.status === 'active') {
        const txt = nameOf(p) + ': ' + lpShort(g.msg);
        if (g.turn === me) {
          pill.classList.add('go');
          pill.textContent = !g.pl[me].path
            ? 'Choose your road'
            : p === me
              ? g.offer
                ? lpOfferPill(g.offer)
                : g.again
                  ? 'Spin again'
                  : 'Your turn: spin'
              : txt.length > 34
                ? txt.slice(0, 33) + '…'
                : txt;
          lpPillFade();
        } else if (p === me) {
          pill.textContent = 'Sent';
          lpPillFade();
          setTimeout(() => {
            if (pill.isConnected) {
              pill.textContent = nameOf(other(me)) + '’s turn';
              lpPillFade();
            }
          }, 900);
        }
      }
    }
  };
  lpPillFade();
  {
    const c = sc.querySelector('.gp-msg.win,.gp-msg.lose');
    if (c) c.classList.remove('show');
  }
  requestAnimationFrame(tick);
}
/* what the other player just did (shown on choice sheets), and the final score explained */
function lpRecap(g) {
  const o = other(me),
    lm = g.lastBy && g.lastBy[o],
    mine = g.msg && g.msg.startsWith(nameOf(me)) ? g.msg : '';
  return `<p class="lprecap">${lm ? `<span class="${o}">${esc(lm)}</span>` : ''}${mine && mine !== lm ? `<span class="${me}">${esc(mine)}</span>` : ''}</p>`;
}
function lpBreak(g) {
  const row = (lab, f, cls = '') =>
    `<tr class="${cls}"><th>${lab}</th>${P.map(p => `<td class="${p}">${f(g.pl[p])}</td>`).join('')}</tr>`;
  const fn = g.fin
    ? P.filter(p => g.fin[p])
        .map(p => `<p class="lpfin ${p}">${p === me ? 'You' : nm(p)}: ${esc(g.fin[p])}</p>`)
        .join('')
    : '';
  return (
    fn +
    `<table class="lpbreak"><thead><tr><th></th>${P.map(p => `<th class="${p}">${p === me ? 'You' : nm(p)}</th>`).join('')}</tr></thead><tbody>
    ${row('Cash', v => lpK(v.cash))}${row('House sold', v => (v.house ? '+' + lpK(v.house.sale) : '—'))}${row('Life tiles', v => `<span class="lptl">${(v.tiles || []).map(t => `<i>${lpMoney(t)}</i>`).join('') || '—'}</span>`)}${row('', v => ((v.tiles || []).length ? '+' + lpK((v.tiles || []).reduce((a, b) => a + b, 0)) : ''))}${row('Retired to', v => (v.home2 === 'estates' ? 'Estates' : v.home2 === 'acres' ? 'Acres' : '—'))}${row('Loans +25%', v => (v.loans ? '−' + lpK(Math.round(v.loans * 1.25)) : '—'))}${row('Total', v => `<b>${lpK(lpNet(v))}</b>`, 'tot')}</tbody></table>`
  );
}

/* full-screen game layout: board fits, extras in a drawer */
const LAYOUT = {
  archery: { fit: '#cv-host' },
  cup: {},
  ws: { fit: '#ws-board' },
  clue: { fit: '.clueb', drawer: '.cardsp,.pad,.logp', label: 'Cards & notes', sheet: '.actp' },
  race: { sheet: '.actp' },
  life: { fit: '.lifeb', sheet: '.actp' },
  trail: { fit: '.trail' },
  slides: { fit: '.slides' },
  battle: { fit: '#sea-main' },
  who: { fit: '.who-grid', drawer: '.mycard', label: 'My person', sheet: '.actp' },
  tower: { fit: '.tower', scale: 1 },
  ice: { fit: '.icebox' },
  surgeon: { fit: '#cv-host', drawer: '.logp', label: 'Log' },
  fish: { drawer: '.booksp', label: 'Books' },
  pool: { fit: '#cv-host' },
  golf: { fit: '#cv-host', drawer: '.scard', label: 'Scorecard' },
  bowl: { fit: '#cv-host', drawer: '.scard', label: 'Scorecard' },
  hoops: { fit: '#cv-host' },
  wordle: { fit: '.wboard', scale: 1 },
  ttt: { fit: '.ttt' },
  dots: { fit: '.dots' },
  c4: { fit: '.c4' },
  hang: { fit: '.hangp', scale: 1 },
};
function layoutGame(...args) {
  return throughSteps(layoutGame, plainLayoutGame, args);
}
function plainLayoutGame(g, root) {
  const v = root || $('#view'),
    cfg = LAYOUT[g.type] || {};
  if (cfg.drawer) {
    const items = [...v.querySelectorAll(cfg.drawer)].filter(el => !(G[g.type].morph && el.closest('details.drawer')));
    if (items.length) {
      const d = document.createElement('details');
      d.className = 'drawer';
      if (ui.drawerOpen) d.open = true;
      d.innerHTML = `<summary>${cfg.label || 'More'}</summary><div class="dbody"><div class="dgrab"></div></div>`;
      const body = d.querySelector('.dbody');
      items.forEach(el => body.appendChild(el));
      d.addEventListener('toggle', () => {
        ui.drawerOpen = d.open;
      });
      const bar = v.querySelector('.bar');
      if (bar) bar.insertBefore(d, bar.querySelector('.pill'));
      else v.appendChild(d);
    }
  }
  if (cfg.sheet) v.querySelectorAll(cfg.sheet).forEach(el => el.classList.add('sheetpanel'));
  const host = v.querySelector('#cv-host');
  if (host && G[g.type].cv) host.style.aspectRatio = `${G[g.type].cv.W} / ${G[g.type].cv.H}`;
  if (!root) fitBoard(cfg);
}
function fitBoard(cfg) {
  if (!cfg.fit) return;
  const el = $('#view').querySelector(cfg.fit);
  if (!el) return;
  el.style.maxWidth = '';
  el.style.transform = '';
  el.style.marginBottom = '';
  const over = document.documentElement.scrollHeight - window.innerHeight;
  if (over <= 1) return;
  const r = el.getBoundingClientRect();
  if (r.height < 40) return;
  const k = Math.max(140, r.height - over - 2) / r.height;
  if (cfg.scale) {
    el.style.transformOrigin = 'top center';
    el.style.transform = `scale(${k})`;
    el.style.marginBottom = `${-(r.height * (1 - k))}px`;
  } else {
    el.style.width = '100%';
    el.style.maxWidth = Math.floor(r.width * k) + 'px';
    el.style.marginInline = 'auto';
  }
}
let relayT = null;
function vpKey(...args) {
  return throughSteps(vpKey, plainVpKey, args);
}
function plainVpKey() {
  return innerWidth + 'x' + innerHeight + 'x' + Math.round(window.visualViewport ? visualViewport.height : innerHeight);
}
function relayout() {
  clearTimeout(relayT);
  relayT = setTimeout(() => {
    if (route.screen === 'game' && !drag && vpKey() !== ui.vpKey) render();
  }, 60);
}
window.addEventListener('resize', relayout);
window.addEventListener('orientationchange', relayout);
if (window.visualViewport) {
  visualViewport.addEventListener('resize', relayout);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
/* icons */
const ICON = {
  bb: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#1F6BFF"/><rect x="5" y="22" width="12" height="5" rx="2" fill="#fff"/><rect x="21" y="11" width="12" height="5" rx="2" fill="#DCEBFF"/><circle cx="12" cy="16" r="3.4" fill="#FF4F8B"/><circle cx="27" cy="26" r="3.4" fill="#FFC93C"/><circle cx="20" cy="20" r="2.2" fill="#fff"/><path d="M15 18l3 1.2" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></svg>',
  snow: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#3D7BFF"/><path d="M1 27Q19 21 37 27V28a9 9 0 0 1-9 9H10a9 9 0 0 1-9-9z" fill="#fff"/><rect x="6" y="20" width="5" height="9" rx="2" fill="#fff"/><rect x="11.5" y="17" width="5" height="12" rx="2" fill="#fff"/><circle cx="27" cy="12" r="5" fill="#fff"/><circle cx="25.5" cy="10.6" r="1.4" fill="#DCEBFF"/><path d="M20 15l-3 2M21 18l-3 0" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
  archery:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#2F7724"/><circle cx="17" cy="20" r="11" fill="#F5F5F2"/><circle cx="17" cy="20" r="8.6" fill="#1A1A1C"/><circle cx="17" cy="20" r="6.4" fill="#1E9BE0"/><circle cx="17" cy="20" r="4.2" fill="#E5322B"/><circle cx="17" cy="20" r="2.1" fill="#F7D21E"/><path d="M18 19L31 7" stroke="#C98A4B" stroke-width="1.6" stroke-linecap="round"/><path d="M29 6.5l3.5-1.5-1 3.5M31 8.5l3.5-1.5-1 3.5" stroke="#FF2D87" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  cup: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#0E9A62"/><path d="M14 36L17 8M24 36L21 8" stroke="#fff" stroke-width="1" opacity=".55"/><path d="M8.5 15h10l-1.6 14h-6.8z" fill="#E3242B"/><path d="M9 19.5h9.1" stroke="#fff" stroke-width="1"/><ellipse cx="13.5" cy="15" rx="5" ry="1.5" fill="#fff"/><path d="M19.5 15h10l-1.6 14h-6.8z" fill="#C8161E"/><path d="M20 19.5h9.1" stroke="#fff" stroke-width="1"/><ellipse cx="24.5" cy="15" rx="5" ry="1.5" fill="#fff"/><circle cx="25" cy="8" r="3" fill="#fff"/></svg>',
  ws: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><rect x="6" y="15.5" width="26" height="8" rx="4" fill="var(--p1)"/><g fill="var(--bg)" font-family="Fredoka,sans-serif" font-weight="800" font-size="8" text-anchor="middle"><text x="11" y="12.5">Q</text><text x="19" y="12.5">W</text><text x="27" y="12.5">E</text><text x="11" y="22.5">F</text><text x="19" y="22.5">U</text><text x="27" y="22.5">N</text><text x="11" y="32">Z</text><text x="19" y="32">A</text><text x="27" y="32">P</text></g></svg>`,
  clue: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><circle cx="17" cy="17" r="7.5" fill="none" stroke="var(--pop)" stroke-width="3.5"/><path d="M22.5 22.5l7 7" stroke="var(--pop)" stroke-width="4" stroke-linecap="round"/></svg>`,
  hang: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><path d="M9 31h14M13 31V8h13v4" stroke="var(--bg)" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="26" cy="16" r="4" fill="var(--p1)"/><path d="M26 20v7" stroke="var(--p1)" stroke-width="3" stroke-linecap="round"/></svg>`,
  wordle: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><rect x="5" y="15" width="8" height="8" rx="2" fill="var(--good)"/><rect x="15" y="15" width="8" height="8" rx="2" fill="var(--pop)"/><rect x="25" y="15" width="8" height="8" rx="2" fill="var(--bg)"/></svg>`,
  dots: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><rect x="11" y="11" width="16" height="16" fill="var(--p2)"/><g fill="var(--bg)"><circle cx="11" cy="11" r="3"/><circle cx="27" cy="11" r="3"/><circle cx="11" cy="27" r="3"/><circle cx="27" cy="27" r="3"/></g></svg>`,
  c4: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><circle cx="12" cy="26" r="4.5" fill="var(--p1)"/><circle cx="19" cy="26" r="4.5" fill="var(--p2)"/><circle cx="26" cy="26" r="4.5" fill="var(--p1)"/><circle cx="19" cy="15" r="4.5" fill="var(--p1)"/><circle cx="26" cy="15" r="4.5" fill="var(--bg)"/></svg>`,
};
Object.assign(ICON, {
  tanks: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#4F9BE0"/><path d="M1 27c6-6 12-2 18-5s12-4 18 1v5a9 9 0 0 1-9 9H10a9 9 0 0 1-9-9z" fill="#3E9E4F"/><path d="M10 23l3-4" stroke="#333" stroke-width="1.6" stroke-linecap="round"/><path d="M7 24h7v-2a3.5 3.5 0 0 0-7 0z" fill="#FF2D87"/><path d="M13 16c4-8 12-8 16-2" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="1.5 1.5"/><circle cx="29" cy="14" r="2.4" fill="#FFD60A"/></svg>`,
  knock: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#0E2F55"/><circle cx="19" cy="19" r="14" fill="#DDF0FC"/><circle cx="13" cy="23" r="4" fill="#FF2D87"/><circle cx="25" cy="14" r="4" fill="#1F6BFF"/><circle cx="13" cy="22.4" r="2.4" fill="#fff"/><circle cx="25" cy="13.4" r="2.4" fill="#fff"/><path d="M16 21l5-4" stroke="#FFD60A" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  cornhole: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#3FA046"/><path d="M11 31L15 8h8l4 23z" fill="#E9C48C"/><ellipse cx="19" cy="13" rx="2.6" ry="1.5" fill="#2A1A0C"/><rect x="12" y="25" width="14" height="2" fill="#FF2D87"/><rect x="15" y="18" width="7" height="4.5" rx="1.4" fill="#1F6BFF"/></svg>`,
  paint: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#A7C957"/><rect x="15" y="14" width="9" height="9" fill="#8B5E34"/><circle cx="10" cy="28" r="4" fill="#FF2D87"/><circle cx="28" cy="9" r="4" fill="#1F6BFF"/><circle cx="21" cy="18" r="2.6" fill="#FF2D87"/><circle cx="18" cy="20" r="1.4" fill="#FF2D87"/><circle cx="23" cy="21" r="1.2" fill="#FF2D87"/></svg>`,
  gin: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#1F8A4C"/><rect x="6" y="9" width="14" height="20" rx="2" fill="#fff" transform="rotate(-14 13 19)"/><rect x="12" y="8" width="14" height="20" rx="2" fill="#fff" stroke="#ccc" stroke-width=".5"/><rect x="18" y="9" width="14" height="20" rx="2" fill="#fff" stroke="#ccc" stroke-width=".5" transform="rotate(14 25 19)"/><text x="25" y="21" font-size="9" font-weight="900" fill="#D2202F" text-anchor="middle" transform="rotate(14 25 19)">7♥</text></svg>`,
  simon: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#2B2D42"/><path d="M19 6A13 13 0 0 0 6 19h12V6z" fill="#2BD96B"/><path d="M20 6a13 13 0 0 1 13 13H20z" fill="#FF3B5C"/><path d="M6 20a13 13 0 0 0 13 13V20z" fill="#FFD60A"/><path d="M20 33a13 13 0 0 0 13-13H20z" fill="#3D7BFF"/><circle cx="19.5" cy="19.5" r="4" fill="#2B2D42"/></svg>`,
  mancala: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#9C6644"/><rect x="7" y="4" width="24" height="30" rx="9" fill="#C68B59"/><g fill="#6F4325"><circle cx="14" cy="14" r="3.4"/><circle cx="24" cy="14" r="3.4"/><circle cx="14" cy="24" r="3.4"/><circle cx="24" cy="24" r="3.4"/></g><circle cx="13" cy="13" r="1.3" fill="#FFD166"/><circle cx="15" cy="15" r="1.3" fill="#06D6A0"/><circle cx="24" cy="24" r="1.3" fill="#FF6B6B"/><circle cx="23" cy="14" r="1.3" fill="#4CC9F0"/></svg>`,
  memory: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#E64980"/><rect x="6" y="8" width="12" height="16" rx="2.5" fill="#fff" transform="rotate(-10 12 16)"/><rect x="19" y="12" width="12" height="16" rx="2.5" fill="#FFE3EE" stroke="#fff" stroke-width="1.5" transform="rotate(8 25 20)"/><text x="12" y="20" font-size="8" text-anchor="middle" transform="rotate(-10 12 16)">🍓</text></svg>`,
  pool: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#0F8A55"/><circle cx="19" cy="19" r="9" fill="#111114"/><circle cx="19" cy="19" r="4.5" fill="#fff"/><text x="19" y="21.6" text-anchor="middle" font-size="7" font-weight="900" font-family="Nunito,sans-serif" fill="#111114">8</text></svg>`,
  golf: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#38B26A"/><ellipse cx="19" cy="28" rx="6" ry="2.4" fill="#0B2B18"/><path d="M19 28V8" stroke="#fff" stroke-width="2"/><path d="M19 8l9 3.5-9 3.5z" fill="#FF3B30"/></svg>`,
  bowl: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><circle cx="13" cy="24" r="7" fill="#FF2D87"/><circle cx="11" cy="22" r="1" fill="#111"/><circle cx="14.5" cy="21.5" r="1" fill="#111"/><path d="M27 10c-2 0-2.5 3-2 5s-1.5 4-1.5 7 1.5 6 3.5 6 3.5-3 3.5-6-2-5-1.5-7-0-5-2-5z" fill="#fff"/><path d="M24.6 16h4.8" stroke="#E02A2A" stroke-width="1.6"/></svg>`,
  hoops: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><circle cx="16" cy="22" r="8" fill="#F28A2E"/><path d="M8 22h16M16 14v16" stroke="#5A2A00" stroke-width="1"/><path d="M24 11h9" stroke="#FF5A1F" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  tower: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><g fill="#E9C084"><rect x="11" y="27" width="16" height="4" rx="1"/><rect x="11" y="22" width="4.5" height="4" rx="1"/><rect x="22.5" y="22" width="4.5" height="4" rx="1"/><rect x="11" y="17" width="16" height="4" rx="1"/><rect x="11" y="12" width="16" height="4" rx="1"/></g><rect x="17" y="22" width="4" height="4" rx="1" fill="#FFD60A" transform="translate(5 0)"/></svg>`,
  fish: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><rect x="8" y="9" width="13" height="19" rx="2.5" fill="#fff" transform="rotate(-10 14 18)"/><rect x="17" y="10" width="13" height="19" rx="2.5" fill="#fff" transform="rotate(8 23 19)"/><text x="23.5" y="23" text-anchor="middle" font-size="9" fill="#E0243A" transform="rotate(8 23 19)">♥</text></svg>`,
  trail: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#FFF0F6"/><rect x="6" y="22" width="7" height="7" rx="2" fill="#FF4D6D"/><rect x="15.5" y="22" width="7" height="7" rx="2" fill="#FFC93C"/><rect x="25" y="22" width="7" height="7" rx="2" fill="#3FA7FF"/><rect x="25" y="12.5" width="7" height="7" rx="2" fill="#2BC48A"/><circle cx="12" cy="13" r="4.5" fill="#FF2D87"/></svg>`,
  battle: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#0E3A66"/><path d="M8 22h22l-3 5H11z" fill="#9AA7B5"/><rect x="15" y="17" width="8" height="5" fill="#9AA7B5"/><circle cx="27" cy="11" r="3.5" fill="#FF3B30"/><circle cx="27" cy="11" r="1.6" fill="#FFD60A"/></svg>`,
});
Object.assign(ICON, {
  ttt: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><path d="M15 8v22M23 8v22M8 15h22M8 23h22" stroke="#555" stroke-width="1.5"/><path d="M9.5 9.5l4 4M13.5 9.5l-4 4" stroke="#FF2D87" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="19" r="2.4" fill="none" stroke="#4C8DFF" stroke-width="2"/></svg>`,
  slides: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#FFF4C2"/><path d="M11 30L17 8M17 30L23 8" stroke="#8A5A2B" stroke-width="2"/><path d="M12.5 24h5M14 18h5M15.5 12h5" stroke="#8A5A2B" stroke-width="1.6"/><path d="M27 8q-8 10 2 22" stroke="#FF6B9A" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
  ice: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#0A2A55"/><g fill="#BFE6FA" stroke="#8FC9EA"><path d="M10 13l4-2.3 4 2.3v4.6l-4 2.3-4-2.3z"/><path d="M20 13l4-2.3 4 2.3v4.6l-4 2.3-4-2.3z"/><path d="M15 21.7l4-2.3 4 2.3v4.6l-4 2.3-4-2.3z"/></g><ellipse cx="19" cy="15" rx="3" ry="4" fill="#111"/><ellipse cx="19" cy="16" rx="1.8" ry="2.6" fill="#fff"/></svg>`,
  surgeon: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="var(--ink)"/><circle cx="19" cy="13" r="6" fill="#FFD7B5"/><circle cx="19" cy="14.5" r="1.8" fill="#FF1A1A"/><path d="M11 32c0-7 3.5-11 8-11s8 4 8 11z" fill="#FFD7B5"/><path d="M15 26l3-2 3 2" stroke="#5A0F12" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
  who: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#D7263D"/><rect x="7" y="9" width="11" height="14" rx="2" fill="#fff"/><rect x="20" y="9" width="11" height="14" rx="2" fill="#fff" transform="rotate(8 25 16)"/><circle cx="12.5" cy="15" r="3.4" fill="#F1C7A0"/><text x="25.5" y="19.5" text-anchor="middle" font-size="9" font-weight="900" fill="#D7263D" transform="rotate(8 25 16)">?</text><rect x="7" y="25" width="24" height="5" rx="2" fill="#fff" opacity=".5"/></svg>`,
  race: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#F4F1E8" stroke="#ddd"/><rect x="6" y="6" width="26" height="26" fill="none" stroke="#C9C9CE" stroke-width="3"/><path d="M8 7h10" stroke="#E0243A" stroke-width="3" stroke-linecap="round"/><path d="M15 26c0-3 1.5-4.5 2.6-5.2a2.7 2.7 0 1 1 3 0c1.1.7 2.6 2.2 2.6 5.2z" fill="#1F6BFF"/></svg>`,
  life: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#E9F7E4"/><circle cx="19" cy="18" r="11" fill="#FFC93C"/><path d="M19 18L19 7A11 11 0 0 1 29.5 15z" fill="#FF4D6D"/><path d="M19 18L29.5 15A11 11 0 0 1 24 28z" fill="#3FA7FF"/><path d="M19 18L24 28A11 11 0 0 1 9 23z" fill="#2BC48A"/><circle cx="19" cy="18" r="3" fill="#fff" stroke="#111"/></svg>`,
});
ICON.mtrain = `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#8B5E3C"/><polygon points="19,7.5 27.1,10.9 30.5,19 27.1,27.1 19,30.5 10.9,27.1 7.5,19 10.9,10.9" fill="#151517"/><rect x="11" y="15" width="16" height="8" rx="1.6" fill="#fff"/><rect x="18.6" y="16" width=".8" height="6" fill="#1b1b1d"/><circle cx="13.6" cy="17.4" r="1" fill="#E5322B"/><circle cx="16.2" cy="20.6" r="1" fill="#E5322B"/><circle cx="21.8" cy="17.4" r="1" fill="#1F4FD8"/><circle cx="24.4" cy="20.6" r="1" fill="#1F4FD8"/><circle cx="21.8" cy="20.6" r="1" fill="#1F4FD8"/><circle cx="24.4" cy="17.4" r="1" fill="#1F4FD8"/><rect x="28" y="3" width="6" height="12" rx="1.2" fill="#fff" transform="rotate(20 31 9)"/><circle cx="31" cy="6" r=".9" fill="#2DB34A" transform="rotate(20 31 9)"/><circle cx="31" cy="12" r=".9" fill="#E8A800" transform="rotate(20 31 9)"/></svg>`;
Object.assign(ICON, {
  uttt: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#3B4CB8"/><g fill="rgba(255,255,255,.18)"><rect x="5" y="5" width="8.6" height="8.6" rx="2"/><rect x="14.7" y="5" width="8.6" height="8.6" rx="2"/><rect x="24.4" y="5" width="8.6" height="8.6" rx="2"/><rect x="5" y="14.7" width="8.6" height="8.6" rx="2"/><rect x="24.4" y="14.7" width="8.6" height="8.6" rx="2"/><rect x="5" y="24.4" width="8.6" height="8.6" rx="2"/><rect x="14.7" y="24.4" width="8.6" height="8.6" rx="2"/><rect x="24.4" y="24.4" width="8.6" height="8.6" rx="2"/></g><rect x="14.7" y="14.7" width="8.6" height="8.6" rx="2" fill="none" stroke="#FFD60A" stroke-width="1.6"/><path d="M6.6 6.6l5.4 5.4M12 6.6l-5.4 5.4" stroke="#FF2D87" stroke-width="2" stroke-linecap="round"/><circle cx="28.7" cy="28.7" r="2.8" fill="none" stroke="#9FC2FF" stroke-width="1.8"/></svg>`,
  bingo: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#7B3FE4"/><rect x="7" y="9" width="24" height="22" rx="3" fill="#fff"/><g fill="#FF3B5C"><circle cx="12" cy="15" r="2.6"/><circle cx="19" cy="20" r="2.6"/><circle cx="26" cy="25" r="2.6"/></g><g fill="#D9D1F2"><circle cx="19" cy="15" r="1.4"/><circle cx="26" cy="15" r="1.4"/><circle cx="12" cy="20" r="1.4"/><circle cx="26" cy="20" r="1.4"/><circle cx="12" cy="25" r="1.4"/><circle cx="19" cy="25" r="1.4"/></g></svg>`,
  pong: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#0B0D17"/><path d="M5 19h28" stroke="rgba(255,255,255,.45)" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="11" y="6" width="12" height="2.6" rx="1" fill="#1F6BFF"/><rect x="15" y="29.4" width="12" height="2.6" rx="1" fill="#FF2D87"/><rect x="20" y="20" width="3.4" height="3.4" fill="#fff"/></svg>`,
  dg: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#FF7A59"/><rect x="6" y="7" width="26" height="24" rx="4" fill="#fff"/><path d="M10 24c3-7 6-9 8-5s4 2 7-6" fill="none" stroke="#1F8BFF" stroke-width="2.4" stroke-linecap="round"/><circle cx="26" cy="12" r="2.5" fill="#FFD60A"/><path d="M27 31l5-9 3 2-5 9z" fill="#1E2233"/></svg>`,
});
Object.keys(ARC).forEach(k => {
  if (ARC[k].icon) ICON[k] = ARC[k].icon;
});
Object.assign(ICON, {
  rps: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#14B8A6"/><text x="12" y="17" font-size="11" text-anchor="middle">✊</text><text x="26" y="17" font-size="11" text-anchor="middle">✋</text><text x="19" y="31" font-size="11" text-anchor="middle">✌️</text></svg>`,
  hockey: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#1F6BFF"/><rect x="5" y="5" width="28" height="28" rx="4" fill="#EAF4FF"/><path d="M5 19h28" stroke="#E5322B" stroke-width="1"/><rect x="14" y="4" width="10" height="2.4" fill="#0B1B33"/><rect x="14" y="31.6" width="10" height="2.4" fill="#0B1B33"/><circle cx="19" cy="25" r="4.4" fill="#FF2D87"/><circle cx="19" cy="25" r="2.4" fill="#FF7DB8"/><circle cx="22" cy="14" r="2.6" fill="#1E2233"/></svg>`,
  xword: `<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><rect x="1" y="1" width="36" height="36" rx="9" fill="#3D4BD8"/><g fill="#fff"><rect x="7" y="7" width="7" height="7" rx="1.2"/><rect x="15.5" y="7" width="7" height="7" rx="1.2"/><rect x="24" y="7" width="7" height="7" rx="1.2"/><rect x="15.5" y="15.5" width="7" height="7" rx="1.2"/><rect x="15.5" y="24" width="7" height="7" rx="1.2"/></g><text x="10.5" y="12.6" font-size="5.5" font-weight="900" fill="#E0156F" text-anchor="middle" font-family="sans-serif">L</text><text x="19" y="12.6" font-size="5.5" font-weight="900" fill="#1550D8" text-anchor="middle" font-family="sans-serif">O</text></svg>`,
});
const GN_ICONS_D = {
  clue: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dcluec"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dcs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1F5C"/><stop offset="1" stop-color="#5B2A4F"/></linearGradient><radialGradient id="dcl" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="rgba(255,244,214,.95)"/><stop offset="1" stop-color="rgba(247,214,140,.85)"/></radialGradient><linearGradient id="dcluegl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dcluegs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dcluec)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dcs)"/><circle cx="6" cy="6" r="0.35" fill="#fff" opacity=".7"/><circle cx="12" cy="4" r="0.35" fill="#fff" opacity=".7"/><circle cx="20" cy="7" r="0.35" fill="#fff" opacity=".7"/><circle cx="34" cy="18" r="0.35" fill="#fff" opacity=".7"/><circle cx="25" cy="4" r="0.35" fill="#fff" opacity=".7"/><circle cx="30" cy="8" r="3.4" fill="#FFF3CF"/><circle cx="31.4" cy="7.2" r="2.8" fill="#3A2457"/><path d="M14 38V23l5-4 3 2v-4h3v6l4-3 8 6v12z" fill="#140C2B"/><rect x="22" y="25" width="2.2" height="3" rx="0" fill="#FFCF5C"/><rect x="28" y="26" width="2.2" height="3" rx="0" fill="#FFCF5C"/><rect x="31.6" y="26" width="2.2" height="3" rx="0" fill="#5A4677"/><rect x="28" y="31" width="2.2" height="3" rx="0" fill="#FFCF5C"/><circle cx="14" cy="19" r="6.6" fill="url(#dcl)"/><path d="M14 12.4a6.6 6.6 0 1 1 0 13.2a6.6 6.6 0 1 1 0-13.2z" fill="none" stroke="#2A1A45" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 13.2a5.8 5.8 0 1 1 0 11.6" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.9 23.9l6.6 6.6" fill="none" stroke="#8A5A33" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.5 24.5l5.6 5.6" fill="none" stroke="#B47A48" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.2 15.4c1.3-.3 2.1.8 1.9 2.2l-.3 2.2c-.2 1.1-1.5 1.3-2.2.5l-.6-.9c-.8-1.2-.2-3.7 1.2-4z" fill="#B3122E"/><path d="M12.7 21.4c.8 0 1.4.6 1.3 1.4l-.2.7c-.2.8-1.2.9-1.7.3-.5-.7-.3-2.4.6-2.4z" fill="#B3122E"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dcluegl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dcluegs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  c4: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dc4c"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="d4b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset="1" stop-color="#2F7BFF"/></linearGradient><linearGradient id="d4r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A64E8"/><stop offset="1" stop-color="#173E9E"/></linearGradient><radialGradient id="d4h" cx="0.5" cy="0.35" r="0.6"><stop offset="0" stop-color="#0A1A4A"/><stop offset="1" stop-color="#132C6E"/></radialGradient><linearGradient id="dc4gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dc4gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dc4c)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#d4b)"/><rect x="4" y="13" width="30" height="21" rx="3" fill="url(#d4r)"/><rect x="4" y="32.5" width="30" height="2" rx="1" fill="#0F2A6E"/><rect x="2.5" y="31" width="4" height="7" rx="1" fill="#173E9E"/><rect x="31.5" y="31" width="4" height="7" rx="1" fill="#173E9E"/><circle cx="8.2" cy="16.7" r="1.45" fill="url(#d4h)"/><circle cx="12.5" cy="16.7" r="1.45" fill="url(#d4h)"/><circle cx="16.799999999999997" cy="16.7" r="1.45" fill="url(#d4h)"/><circle cx="21.099999999999998" cy="16.7" r="1.45" fill="url(#d4h)"/><circle cx="25.4" cy="16.7" r="1.45" fill="url(#d4h)"/><circle cx="29.7" cy="16.7" r="1.45" fill="url(#d4h)"/><circle cx="8.2" cy="20.3" r="1.45" fill="url(#d4h)"/><circle cx="12.5" cy="20.3" r="1.45" fill="url(#d4h)"/><circle cx="16.799999999999997" cy="20.3" r="1.45" fill="url(#d4h)"/><circle cx="21.099999999999998" cy="20.3" r="1.45" fill="#FF2D87"/><circle cx="25.4" cy="20.3" r="1.45" fill="url(#d4h)"/><circle cx="29.7" cy="20.3" r="1.45" fill="url(#d4h)"/><circle cx="8.2" cy="23.9" r="1.45" fill="url(#d4h)"/><circle cx="12.5" cy="23.9" r="1.45" fill="url(#d4h)"/><circle cx="16.799999999999997" cy="23.9" r="1.45" fill="#FF2D87"/><circle cx="21.099999999999998" cy="23.9" r="1.45" fill="#FFD60A"/><circle cx="25.4" cy="23.9" r="1.45" fill="url(#d4h)"/><circle cx="29.7" cy="23.9" r="1.45" fill="url(#d4h)"/><circle cx="8.2" cy="27.5" r="1.45" fill="url(#d4h)"/><circle cx="12.5" cy="27.5" r="1.45" fill="#FF2D87"/><circle cx="16.799999999999997" cy="27.5" r="1.45" fill="#FFD60A"/><circle cx="21.099999999999998" cy="27.5" r="1.45" fill="#FF2D87"/><circle cx="25.4" cy="27.5" r="1.45" fill="url(#d4h)"/><circle cx="29.7" cy="27.5" r="1.45" fill="url(#d4h)"/><circle cx="8.2" cy="31.1" r="1.45" fill="#FF2D87"/><circle cx="12.5" cy="31.1" r="1.45" fill="#FFD60A"/><circle cx="16.799999999999997" cy="31.1" r="1.45" fill="#FFD60A"/><circle cx="21.099999999999998" cy="31.1" r="1.45" fill="#FF2D87"/><circle cx="25.4" cy="31.1" r="1.45" fill="#FFD60A"/><circle cx="29.7" cy="31.1" r="1.45" fill="url(#d4h)"/><path d="M8.2 31.1L21.1 20.3" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.2"/><circle cx="25.4" cy="6.6" r="2.4" fill="#FFD60A"/><circle cx="24.7" cy="5.9" r="0.7" fill="rgba(255,255,255,.7)"/><path d="M25.4 1.2v1.8M23.2 2l.7 1.4M27.6 2l-.7 1.4" fill="none" stroke="#fff" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dc4gl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dc4gs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  cup: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dcupc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dcpb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B3A28"/><stop offset="1" stop-color="#147A4E"/></linearGradient><linearGradient id="dcpc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF5A69"/><stop offset="0.55" stop-color="#E01E37"/><stop offset="1" stop-color="#9E0A1F"/></linearGradient><radialGradient id="dcpbl" cx="0.35" cy="0.3" r="0.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9DDE4"/></radialGradient><linearGradient id="dcupgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dcupgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dcupc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dcpb)"/><path d="M0 19l38-4v23H0z" fill="#0E6440"/><path d="M0 19l38-4" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.1240000000000006 23.4h4.752l-0.6839999999999999 4.608h-3.384z" fill="url(#dcpc)"/><rect x="7.1240000000000006" y="23.075999999999997" width="4.752" height="0.864" rx="0.36" fill="#FFFFFF"/><path d="M7.772 24.84h3.456" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.288" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="23.508" r="1.7999999999999998" fill="#7A0010" opacity=".55"/><path d="M12.424000000000001 22.7h4.752l-0.6839999999999999 4.608h-3.384z" fill="url(#dcpc)"/><rect x="12.424000000000001" y="22.375999999999998" width="4.752" height="0.864" rx="0.36" fill="#FFFFFF"/><path d="M13.072000000000001 24.14h3.456" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.288" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14.8" cy="22.808" r="1.7999999999999998" fill="#7A0010" opacity=".55"/><path d="M17.724 22h4.752l-0.6839999999999999 4.608h-3.384z" fill="url(#dcpc)"/><rect x="17.724" y="21.676" width="4.752" height="0.864" rx="0.36" fill="#FFFFFF"/><path d="M18.372 23.44h3.456" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.288" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20.1" cy="22.108" r="1.7999999999999998" fill="#7A0010" opacity=".55"/><path d="M9.494 28.2h5.411999999999999l-0.7789999999999999 5.248h-3.854z" fill="url(#dcpc)"/><rect x="9.494" y="27.831" width="5.411999999999999" height="0.9839999999999999" rx="0.41" fill="#FFFFFF"/><path d="M10.232 29.84h3.9359999999999995" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.328" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12.2" cy="28.323" r="2.05" fill="#7A0010" opacity=".55"/><path d="M15.294 27.4h5.411999999999999l-0.7789999999999999 5.248h-3.854z" fill="url(#dcpc)"/><rect x="15.294" y="27.031" width="5.411999999999999" height="0.9839999999999999" rx="0.41" fill="#FFFFFF"/><path d="M16.032 29.04h3.9359999999999995" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.328" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="27.523" r="2.05" fill="#7A0010" opacity=".55"/><path d="M12.164 33.4h6.072l-0.874 5.888000000000001h-4.324000000000001z" fill="url(#dcpc)"/><rect x="12.164" y="32.986" width="6.072" height="1.104" rx="0.46" fill="#FFFFFF"/><path d="M12.991999999999999 35.24h4.416" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.36800000000000005" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.2" cy="33.538" r="2.3000000000000003" fill="#7A0010" opacity=".55"/><path d="M35 31C32 13 23 5 15.5 11" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.3 2"/><circle cx="15.5" cy="12" r="2.6" fill="url(#dcpbl)"/><path d="M13 21.4c1.6-.8 3.4-.8 5 0" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2" stroke-linecap="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dcupgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dcupgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  gin: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dginc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><radialGradient id="dgf" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#33C47A"/><stop offset="1" stop-color="#0A4F2D"/></radialGradient><linearGradient id="dgingl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dgings" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dginc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dgf)"/><path d="M3 3h32v32H3z" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(-26 19 35)"><rect x="12.8" y="9.6" width="13" height="19" rx="2" fill="rgba(0,0,0,.25)"/><rect x="12.5" y="9" width="13" height="19" rx="2" fill="#FFFDF7" stroke="#D9D2C0" stroke-width=".5"/><path d="M13.6966 11.194199999999999Q13.738 11.2034 13.8484 11.208Q13.9588 11.2126 14.1014 11.2149Q14.244 11.2172 14.382 11.2172H15.863199999999999V11.3138Q15.7758 11.5024 15.6401 11.7347Q15.5044 11.966999999999999 15.3664 12.2407Q15.2284 12.5144 15.1364 12.8295Q15.0444 13.1446 15.0444 13.4988Q15.0444 13.4988 15.0513 13.576999999999998Q15.0582 13.655199999999999 15.0628 13.7449Q15.0674 13.8346 15.0674 13.876Q15.0674 14.0232 14.968499999999999 14.152Q14.8696 14.2808 14.6488 14.2808Q14.437199999999999 14.2808 14.3337 14.1428Q14.2302 14.0048 14.2302 13.779399999999999Q14.2302 13.5632 14.3291 13.3424Q14.427999999999999 13.121599999999999 14.588999999999999 12.9008Q14.75 12.68 14.9317 12.4707Q15.1134 12.2614 15.2859 12.0728Q15.4584 11.8842 15.5734 11.7278L15.485999999999999 11.8934H14.129Q13.9404 11.8934 13.889800000000001 11.9348Q13.8392 11.9762 13.8208 12.081999999999999H13.715Q13.715 11.7324 13.7104 11.5369Q13.7058 11.3414 13.6966 11.194199999999999Z" fill="#1E2233"/><path d="M19 17.4c1.2 1.1 2.4 1.9 2.4 3.1c0 0.9 -0.7 1.5 -1.5 1.5c-0.4 0 -0.7 -0.2 -0.8 -0.4l0.3 1.3h-0.8l0.3 -1.3c-0.1 0.2 -0.4 0.4 -0.8 0.4c-0.8 0 -1.5 -0.6 -1.5 -1.5c0 -1.2 1.2 -2 2.4 -3.1z" fill="#1E2233"/></g><g transform="rotate(-9 19 35)"><rect x="12.8" y="9.6" width="13" height="19" rx="2" fill="rgba(0,0,0,.25)"/><rect x="12.5" y="9" width="13" height="19" rx="2" fill="#FFFDF7" stroke="#D9D2C0" stroke-width=".5"/><path d="M13.6966 11.194199999999999Q13.738 11.2034 13.8484 11.208Q13.9588 11.2126 14.1014 11.2149Q14.244 11.2172 14.382 11.2172H15.863199999999999V11.3138Q15.7758 11.5024 15.6401 11.7347Q15.5044 11.966999999999999 15.3664 12.2407Q15.2284 12.5144 15.1364 12.8295Q15.0444 13.1446 15.0444 13.4988Q15.0444 13.4988 15.0513 13.576999999999998Q15.0582 13.655199999999999 15.0628 13.7449Q15.0674 13.8346 15.0674 13.876Q15.0674 14.0232 14.968499999999999 14.152Q14.8696 14.2808 14.6488 14.2808Q14.437199999999999 14.2808 14.3337 14.1428Q14.2302 14.0048 14.2302 13.779399999999999Q14.2302 13.5632 14.3291 13.3424Q14.427999999999999 13.121599999999999 14.588999999999999 12.9008Q14.75 12.68 14.9317 12.4707Q15.1134 12.2614 15.2859 12.0728Q15.4584 11.8842 15.5734 11.7278L15.485999999999999 11.8934H14.129Q13.9404 11.8934 13.889800000000001 11.9348Q13.8392 11.9762 13.8208 12.081999999999999H13.715Q13.715 11.7324 13.7104 11.5369Q13.7058 11.3414 13.6966 11.194199999999999Z" fill="#D7263D"/><path d="M19 17l2.2 2.8-2.2 2.8-2.2-2.8z" fill="#D7263D"/></g><g transform="rotate(9 19 35)"><rect x="12.8" y="9.6" width="13" height="19" rx="2" fill="rgba(0,0,0,.25)"/><rect x="12.5" y="9" width="13" height="19" rx="2" fill="#FFFDF7" stroke="#D9D2C0" stroke-width=".5"/><path d="M13.6966 11.194199999999999Q13.738 11.2034 13.8484 11.208Q13.9588 11.2126 14.1014 11.2149Q14.244 11.2172 14.382 11.2172H15.863199999999999V11.3138Q15.7758 11.5024 15.6401 11.7347Q15.5044 11.966999999999999 15.3664 12.2407Q15.2284 12.5144 15.1364 12.8295Q15.0444 13.1446 15.0444 13.4988Q15.0444 13.4988 15.0513 13.576999999999998Q15.0582 13.655199999999999 15.0628 13.7449Q15.0674 13.8346 15.0674 13.876Q15.0674 14.0232 14.968499999999999 14.152Q14.8696 14.2808 14.6488 14.2808Q14.437199999999999 14.2808 14.3337 14.1428Q14.2302 14.0048 14.2302 13.779399999999999Q14.2302 13.5632 14.3291 13.3424Q14.427999999999999 13.121599999999999 14.588999999999999 12.9008Q14.75 12.68 14.9317 12.4707Q15.1134 12.2614 15.2859 12.0728Q15.4584 11.8842 15.5734 11.7278L15.485999999999999 11.8934H14.129Q13.9404 11.8934 13.889800000000001 11.9348Q13.8392 11.9762 13.8208 12.081999999999999H13.715Q13.715 11.7324 13.7104 11.5369Q13.7058 11.3414 13.6966 11.194199999999999Z" fill="#1E2233"/><path d="M19 16.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 1 1 0-2.8zM17.2 18.8a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 1 1 0-2.8zM20.8 18.8a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 1 1 0-2.8zM18.6 20.6h.8l.4 2.2h-1.6z" fill="#1E2233"/></g><g transform="rotate(26 19 35)"><rect x="12.8" y="9.6" width="13" height="19" rx="2" fill="rgba(0,0,0,.25)"/><rect x="12.5" y="9" width="13" height="19" rx="2" fill="#FFFDF7" stroke="#D9D2C0" stroke-width=".5"/><path d="M13.6966 11.194199999999999Q13.738 11.2034 13.8484 11.208Q13.9588 11.2126 14.1014 11.2149Q14.244 11.2172 14.382 11.2172H15.863199999999999V11.3138Q15.7758 11.5024 15.6401 11.7347Q15.5044 11.966999999999999 15.3664 12.2407Q15.2284 12.5144 15.1364 12.8295Q15.0444 13.1446 15.0444 13.4988Q15.0444 13.4988 15.0513 13.576999999999998Q15.0582 13.655199999999999 15.0628 13.7449Q15.0674 13.8346 15.0674 13.876Q15.0674 14.0232 14.968499999999999 14.152Q14.8696 14.2808 14.6488 14.2808Q14.437199999999999 14.2808 14.3337 14.1428Q14.2302 14.0048 14.2302 13.779399999999999Q14.2302 13.5632 14.3291 13.3424Q14.427999999999999 13.121599999999999 14.588999999999999 12.9008Q14.75 12.68 14.9317 12.4707Q15.1134 12.2614 15.2859 12.0728Q15.4584 11.8842 15.5734 11.7278L15.485999999999999 11.8934H14.129Q13.9404 11.8934 13.889800000000001 11.9348Q13.8392 11.9762 13.8208 12.081999999999999H13.715Q13.715 11.7324 13.7104 11.5369Q13.7058 11.3414 13.6966 11.194199999999999Z" fill="#D7263D"/><path d="M19 22.080000000000002c-1.8599999999999999 -1.7050000000000003 -3.7199999999999998 -2.945 -3.7199999999999998 -4.805000000000001c0 -1.395 1.085 -2.4800000000000004 2.325 -2.4800000000000004c0.6200000000000001 0 1.085 0.31000000000000005 1.395 0.775c0.31000000000000005 -0.46499999999999997 0.775 -0.775 1.395 -0.775c1.2400000000000002 0 2.325 1.085 2.325 2.4800000000000004c0 1.8599999999999999 -1.8599999999999999 3.1 -3.7199999999999998 4.805000000000001z" fill="#D7263D"/></g></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dgingl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dgings)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  wordle:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dwdc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dwb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26343A"/><stop offset="1" stop-color="#0F171A"/></linearGradient><linearGradient id="dwdgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dwdgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dwdc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dwb)"/><g transform="rotate(-6 11 11)"><rect x="6" y="7.3" width="10" height="10" rx="2.2" fill="#2E7D32"/><rect x="6" y="6" width="10" height="10" rx="2.2" fill="#43A047"/><rect x="6.8" y="6.6" width="8.4" height="2.4" rx="1.2" fill="rgba(255,255,255,.22)"/><path d="M8.856 14.2 7.056 8.527999999999999H8.472L9.768 12.895999999999999H9.152000000000001L10.432 8.527999999999999H11.576L12.856 12.895999999999999H12.248000000000001L13.544 8.527999999999999H14.952L13.144 14.2H11.992L10.712 9.84H11.288L10.016 14.2Z" fill="#fff"/></g><g transform="rotate(5 24.5 10.5)"><rect x="19.5" y="6.8" width="10" height="10" rx="2.2" fill="#B98D0D"/><rect x="19.5" y="5.5" width="10" height="10" rx="2.2" fill="#E5B41B"/><rect x="20.3" y="6.1" width="8.4" height="2.4" rx="1.2" fill="rgba(255,255,255,.22)"/><path d="M24.516 13.803999999999998Q23.86 13.803999999999998 23.308 13.579999999999998Q22.756 13.356 22.344 12.956Q21.932 12.556 21.7 12.015999999999998Q21.468 11.475999999999999 21.468 10.852Q21.468 10.228 21.695999999999998 9.695999999999998Q21.924 9.163999999999998 22.332 8.764Q22.74 8.363999999999999 23.291999999999998 8.143999999999998Q23.843999999999998 7.9239999999999995 24.5 7.9239999999999995Q25.156 7.9239999999999995 25.708 8.143999999999998Q26.259999999999998 8.363999999999999 26.668 8.764Q27.076 9.163999999999998 27.304000000000002 9.7Q27.532 10.235999999999999 27.532 10.86Q27.532 11.483999999999998 27.304000000000002 12.02Q27.076 12.556 26.668 12.959999999999999Q26.259999999999998 13.363999999999999 25.711999999999996 13.584Q25.163999999999998 13.803999999999998 24.516 13.803999999999998ZM24.5 12.524Q24.98 12.524 25.332 12.315999999999999Q25.683999999999997 12.107999999999999 25.875999999999998 11.732Q26.067999999999998 11.356 26.067999999999998 10.852Q26.067999999999998 10.483999999999998 25.96 10.18Q25.852 9.876 25.644 9.655999999999999Q25.436 9.436 25.148 9.315999999999999Q24.86 9.195999999999998 24.5 9.195999999999998Q24.02 9.195999999999998 23.668 9.399999999999999Q23.316 9.604 23.124 9.98Q22.932 10.356 22.932 10.852Q22.932 11.235999999999999 23.04 11.543999999999999Q23.148 11.851999999999999 23.356 12.072Q23.564 12.292 23.852 12.408Q24.14 12.524 24.5 12.524Z" fill="#fff"/></g><g transform="rotate(4 10.5 24.5)"><rect x="5.5" y="20.8" width="10" height="10" rx="2.2" fill="#40464F"/><rect x="5.5" y="19.5" width="10" height="10" rx="2.2" fill="#5B6370"/><rect x="6.3" y="20.1" width="8.4" height="2.4" rx="1.2" fill="rgba(255,255,255,.22)"/><path d="M9.488 25.404V24.38H10.568Q10.92 24.38 11.108 24.208Q11.296 24.035999999999998 11.296 23.74Q11.296 23.451999999999998 11.108 23.272Q10.92 23.092 10.568 23.092H9.488V22.028H10.768Q11.344 22.028 11.780000000000001 22.244Q12.216000000000001 22.46 12.464 22.836Q12.712 23.212 12.712 23.716Q12.712 24.22 12.46 24.6Q12.208 24.98 11.76 25.192Q11.312 25.404 10.712 25.404ZM8.352 27.7V22.028H9.783999999999999V27.7ZM11.424 27.7 9.776 25.268 11.064 24.956 13.08 27.7Z" fill="#fff"/></g><g transform="rotate(-4 24.5 24)"><rect x="19.5" y="20.3" width="10" height="10" rx="2.2" fill="#2E7D32"/><rect x="19.5" y="19" width="10" height="10" rx="2.2" fill="#43A047"/><rect x="20.3" y="19.6" width="8.4" height="2.4" rx="1.2" fill="rgba(255,255,255,.22)"/><path d="M22.928 27.2V25.968H24.288Q24.768 25.968 25.124000000000002 25.784Q25.48 25.599999999999998 25.672 25.235999999999997Q25.864 24.872 25.864 24.352Q25.864 23.84 25.668 23.484Q25.472 23.128 25.12 22.944Q24.768 22.759999999999998 24.288 22.759999999999998H22.864V21.528H24.296Q24.951999999999998 21.528 25.503999999999998 21.732Q26.056 21.936 26.464 22.311999999999998Q26.872 22.688 27.1 23.208Q27.328 23.727999999999998 27.328 24.36Q27.328 25.0 27.1 25.52Q26.872 26.04 26.464 26.415999999999997Q26.056 26.791999999999998 25.508000000000003 26.996Q24.96 27.2 24.311999999999998 27.2ZM21.96 27.2V21.528H23.392V27.2Z" fill="#fff"/></g></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dwdgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dwdgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  tanks:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dtkc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A59"/><stop offset="0.6" stop-color="#FFC36E"/><stop offset="1" stop-color="#FFE3A3"/></linearGradient><linearGradient id="dth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A3F8C"/><stop offset="1" stop-color="#2E1B47"/></linearGradient><linearGradient id="dtkgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dtkgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dtkc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dts)"/><circle cx="25" cy="15" r="6" fill="#FFF1C9" opacity=".75"/><path d="M0 25c6-5 12-3 17-1s11 0 21-6v20H0z" fill="#8A5BA8" opacity=".6"/><path d="M0 29c7-5 13-1 19-3s13-5 19-2v14H0z" fill="url(#dth)"/><path d="M4 27.4h10l-1.4 2.6h-7.2z" fill="#1E1230"/><circle cx="6" cy="28.7" r="0.8" fill="rgba(255,255,255,.25)"/><circle cx="8" cy="28.7" r="0.8" fill="rgba(255,255,255,.25)"/><circle cx="10" cy="28.7" r="0.8" fill="rgba(255,255,255,.25)"/><circle cx="12" cy="28.7" r="0.8" fill="rgba(255,255,255,.25)"/><path d="M5.6 27.4v-1.6a3.4 3.4 0 0 1 6.8 0v1.6z" fill="#1E1230"/><path d="M10.6 24.4l4.4 -3" fill="none" stroke="#1E1230" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M26.9 24.6h7.199999999999999l-1.008 1.8719999999999999h-5.184z" fill="#1E1230"/><circle cx="28.34" cy="25.536" r="0.576" fill="rgba(255,255,255,.25)"/><circle cx="29.78" cy="25.536" r="0.576" fill="rgba(255,255,255,.25)"/><circle cx="31.22" cy="25.536" r="0.576" fill="rgba(255,255,255,.25)"/><circle cx="32.66" cy="25.536" r="0.576" fill="rgba(255,255,255,.25)"/><path d="M28.052 24.6v-1.152a2.448 2.448 0 0 1 4.896 0v1.152z" fill="#1E1230"/><path d="M29.348 22.44l-3.168 -2.16" fill="none" stroke="#1E1230" stroke-width="0.9359999999999999" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 22.6C18 10 26 8 29.5 13" fill="none" stroke="rgba(255,255,255,.95)" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.4 1.7"/><circle cx="29.5" cy="13.3" r="1.3" fill="#1E1230"/><path d="M32 18.4l1.2-2.4.5 2.6 2.6-.6-1.8 2 2.2 1.4-2.8.2.4 2.6-1.7-2-1.5 2.2-.2-2.7-2.6.4 2-1.8-2.2-1.4 2.8-.1z" fill="#FFE066" opacity=".0"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtkgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtkgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  mancala:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dmnc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dmw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D79A62"/><stop offset="1" stop-color="#7A4A26"/></linearGradient><radialGradient id="dmp" cx="0.5" cy="0.35" r="0.75"><stop offset="0" stop-color="#2E1A0A"/><stop offset="1" stop-color="#5A3519"/></radialGradient><linearGradient id="dmngl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dmngs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dmnc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dmw)"/><path d="M6 1v36" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 1v36" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 1v36" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 1v36" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="9" y="3" width="20" height="6.4" rx="3.2" fill="url(#dmp)"/><rect x="9" y="28.6" width="20" height="6.4" rx="3.2" fill="url(#dmp)"/><circle cx="13" cy="14.4" r="3.6" fill="url(#dmp)"/><circle cx="13" cy="22.6" r="3.6" fill="url(#dmp)"/><circle cx="25" cy="14.4" r="3.6" fill="url(#dmp)"/><circle cx="25" cy="22.6" r="3.6" fill="url(#dmp)"/><circle cx="14" cy="6" r="1.45" fill="#4CC9F0"/><circle cx="13.55" cy="5.5" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="17" cy="6.6" r="1.45" fill="#FF6B6B"/><circle cx="16.55" cy="6.1" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="21" cy="5.8" r="1.45" fill="#FFD166"/><circle cx="20.55" cy="5.3" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="24.6" cy="6.4" r="1.45" fill="#06D6A0"/><circle cx="24.150000000000002" cy="5.9" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="12.2" cy="13.6" r="1.45" fill="#FFD166"/><circle cx="11.75" cy="13.1" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="14" cy="15.2" r="1.45" fill="#4CC9F0"/><circle cx="13.55" cy="14.7" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="24.2" cy="13.8" r="1.45" fill="#FF6B6B"/><circle cx="23.75" cy="13.3" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="13" cy="22.6" r="1.45" fill="#B388FF"/><circle cx="12.55" cy="22.1" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="24" cy="21.8" r="1.45" fill="#06D6A0"/><circle cx="23.55" cy="21.3" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="26" cy="23.4" r="1.45" fill="#FFD166"/><circle cx="25.55" cy="22.9" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="25" cy="21" r="1.45" fill="#4CC9F0"/><circle cx="24.55" cy="20.5" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="16" cy="31.4" r="1.45" fill="#FF6B6B"/><circle cx="15.55" cy="30.9" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="19.4" cy="32" r="1.45" fill="#B388FF"/><circle cx="18.95" cy="31.5" r="0.45" fill="rgba(255,255,255,.75)"/><circle cx="22.6" cy="31.2" r="1.45" fill="#4CC9F0"/><circle cx="22.150000000000002" cy="30.7" r="0.45" fill="rgba(255,255,255,.75)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dmngl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dmngs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  bowl: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dbwc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C99055"/><stop offset="1" stop-color="#F1D3A1"/></linearGradient><radialGradient id="dbb" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="#C77DFF"/><stop offset="1" stop-color="#5A189A"/></radialGradient><linearGradient id="dbk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A1030"/><stop offset="1" stop-color="#2E1B52"/></linearGradient><linearGradient id="dbwgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dbwgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dbwc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dbk)"/><path d="M12.5 1h13l10.5 37H2z" fill="url(#dbl)"/><path d="M8 38L13 1M30 38L25 1" fill="none" stroke="#8A5A33" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.2 30l-0.5 2" fill="none" stroke="#8A5A33" stroke-width=".5"/><path d="M19.0 30l0.0 2" fill="none" stroke="#8A5A33" stroke-width=".5"/><path d="M20.8 30l0.5 2" fill="none" stroke="#8A5A33" stroke-width=".5"/><path d="M16.2 2.6c-0.8800000000000001 0 -1.2800000000000002 0.96 -0.96 1.92l-0.27999999999999997 0.96c-0.32000000000000006 1.4400000000000002 0 2.8800000000000003 0.4 3.84h1.6800000000000002c0.4 -0.96 0.7200000000000001 -3 0.4 -3.84l-0.27999999999999997 -0.96c0.32000000000000006 -0.96 -0.08000000000000002 -1.92 -0.96 -1.92z" fill="#FFFFFF"/><rect x="15.36" y="4.68" width="1.6800000000000002" height="0.44000000000000006" rx="0.2" fill="#E63946"/><path d="M18.4 2.6c-0.8800000000000001 0 -1.2800000000000002 0.96 -0.96 1.92l-0.27999999999999997 0.96c-0.32000000000000006 1.4400000000000002 0 2.8800000000000003 0.4 3.84h1.6800000000000002c0.4 -0.96 0.7200000000000001 -3 0.4 -3.84l-0.27999999999999997 -0.96c0.32000000000000006 -0.96 -0.08000000000000002 -1.92 -0.96 -1.92z" fill="#FFFFFF"/><rect x="17.56" y="4.68" width="1.6800000000000002" height="0.44000000000000006" rx="0.2" fill="#E63946"/><path d="M20.6 2.6c-0.8800000000000001 0 -1.2800000000000002 0.96 -0.96 1.92l-0.27999999999999997 0.96c-0.32000000000000006 1.4400000000000002 0 2.8800000000000003 0.4 3.84h1.6800000000000002c0.4 -0.96 0.7200000000000001 -3 0.4 -3.84l-0.27999999999999997 -0.96c0.32000000000000006 -0.96 -0.08000000000000002 -1.92 -0.96 -1.92z" fill="#FFFFFF"/><rect x="19.76" y="4.68" width="1.6800000000000002" height="0.44000000000000006" rx="0.2" fill="#E63946"/><path d="M22.8 2.6c-0.8800000000000001 0 -1.2800000000000002 0.96 -0.96 1.92l-0.27999999999999997 0.96c-0.32000000000000006 1.4400000000000002 0 2.8800000000000003 0.4 3.84h1.6800000000000002c0.4 -0.96 0.7200000000000001 -3 0.4 -3.84l-0.27999999999999997 -0.96c0.32000000000000006 -0.96 -0.08000000000000002 -1.92 -0.96 -1.92z" fill="#FFFFFF"/><rect x="21.96" y="4.68" width="1.6800000000000002" height="0.44000000000000006" rx="0.2" fill="#E63946"/><path d="M17.2 5c-0.9680000000000001 0 -1.4080000000000001 1.056 -1.056 2.112l-0.308 1.056c-0.35200000000000004 1.584 0 3.168 0.44 4.224h1.848c0.44 -1.056 0.792 -3 0.44 -4.224l-0.308 -1.056c0.35200000000000004 -1.056 -0.08800000000000001 -2.112 -1.056 -2.112z" fill="#FFFFFF"/><rect x="16.276" y="7.288" width="1.848" height="0.48400000000000004" rx="0.2" fill="#E63946"/><path d="M19.4 5c-0.9680000000000001 0 -1.4080000000000001 1.056 -1.056 2.112l-0.308 1.056c-0.35200000000000004 1.584 0 3.168 0.44 4.224h1.848c0.44 -1.056 0.792 -3 0.44 -4.224l-0.308 -1.056c0.35200000000000004 -1.056 -0.08800000000000001 -2.112 -1.056 -2.112z" fill="#FFFFFF"/><rect x="18.476" y="7.288" width="1.848" height="0.48400000000000004" rx="0.2" fill="#E63946"/><path d="M21.6 5c-0.9680000000000001 0 -1.4080000000000001 1.056 -1.056 2.112l-0.308 1.056c-0.35200000000000004 1.584 0 3.168 0.44 4.224h1.848c0.44 -1.056 0.792 -3 0.44 -4.224l-0.308 -1.056c0.35200000000000004 -1.056 -0.08800000000000001 -2.112 -1.056 -2.112z" fill="#FFFFFF"/><rect x="20.676000000000002" y="7.288" width="1.848" height="0.48400000000000004" rx="0.2" fill="#E63946"/><path d="M18.2 7.6c-1.056 0 -1.536 1.152 -1.152 2.304l-0.33599999999999997 1.152c-0.384 1.728 0 3.456 0.48 4.608h2.016c0.48 -1.152 0.864 -3 0.48 -4.608l-0.33599999999999997 -1.152c0.384 -1.152 -0.096 -2.304 -1.152 -2.304z" fill="#FFFFFF"/><rect x="17.192" y="10.096" width="2.016" height="0.528" rx="0.2" fill="#E63946"/><path d="M20.4 7.6c-1.056 0 -1.536 1.152 -1.152 2.304l-0.33599999999999997 1.152c-0.384 1.728 0 3.456 0.48 4.608h2.016c0.48 -1.152 0.864 -3 0.48 -4.608l-0.33599999999999997 -1.152c0.384 -1.152 -0.096 -2.304 -1.152 -2.304z" fill="#FFFFFF"/><rect x="19.392" y="10.096" width="2.016" height="0.528" rx="0.2" fill="#E63946"/><path d="M19.3 10.4c-1.1440000000000001 0 -1.6640000000000001 1.248 -1.248 2.496l-0.364 1.248c-0.41600000000000004 1.872 0 3.744 0.52 4.992h2.184c0.52 -1.248 0.936 -3 0.52 -4.992l-0.364 -1.248c0.41600000000000004 -1.248 -0.10400000000000001 -2.496 -1.248 -2.496z" fill="#FFFFFF"/><rect x="18.208000000000002" y="13.104000000000001" width="2.184" height="0.5720000000000001" rx="0.2" fill="#E63946"/><path d="M11 30c2-4 5-6 8-6" fill="none" stroke="rgba(255,255,255,.4)" stroke-width=".8" stroke-dasharray="1 1.4" stroke-linecap="round"/><circle cx="19" cy="28.8" r="6.6" fill="url(#dbb)"/><circle cx="17.3" cy="26.4" r="0.95" fill="#2B0E52"/><circle cx="20.2" cy="26" r="0.95" fill="#2B0E52"/><circle cx="19" cy="28.9" r="0.95" fill="#2B0E52"/><path d="M14.4 26a6.6 6.6 0 0 1 3.6-3.4" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1" stroke-linecap="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbwgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbwgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  life: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dlfc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dlfs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD1FF"/><stop offset="1" stop-color="#CFF0FF"/></linearGradient><linearGradient id="dlfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CC46A"/><stop offset="1" stop-color="#2F8F45"/></linearGradient><linearGradient id="dlfgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dlfgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dlfc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dlfs)"/><path d="M0 26c8-4 14 1 22-2s12-2 16 0v14H0z" fill="url(#dlfg)"/><path d="M-2 34c10-8 20-2 26-8s10-6 16-6" fill="none" stroke="#F4E3B5" stroke-width="5" stroke-linecap="round"/><rect x="6" y="10" width="7" height="7" rx="1" fill="#fff"/><path d="M5 10.5l4.5-4 4.5 4z" fill="#E63946"/><rect x="8.4" y="13" width="2.2" height="4" rx="0" fill="#7AA6D8"/><circle cx="27" cy="14" r="8.5" fill="#FFFFFF"/><path d="M27 14L35.50 14.00A8.5 8.5 0 0 1 33.01 20.01z" fill="#E63946"/><path d="M27 14L33.01 20.01A8.5 8.5 0 0 1 27.00 22.50z" fill="#FFD60A"/><path d="M27 14L27.00 22.50A8.5 8.5 0 0 1 20.99 20.01z" fill="#3D7BFF"/><path d="M27 14L20.99 20.01A8.5 8.5 0 0 1 18.50 14.00z" fill="#2BD96B"/><path d="M27 14L18.50 14.00A8.5 8.5 0 0 1 20.99 7.99z" fill="#FF9F1C"/><path d="M27 14L20.99 7.99A8.5 8.5 0 0 1 27.00 5.50z" fill="#9B5DE5"/><path d="M27 14L27.00 5.50A8.5 8.5 0 0 1 33.01 7.99z" fill="#FF4F8B"/><path d="M27 14L33.01 7.99A8.5 8.5 0 0 1 35.50 14.00z" fill="#06D6A0"/><circle cx="27" cy="14" r="2.6" fill="#fff"/><path d="M27 4.2l1.4 3h-2.8z" fill="#1E2233"/><rect x="14" y="28" width="7" height="3.6" rx="1.6" fill="#FF2D87"/><circle cx="15.6" cy="32" r="1" fill="#1E2233"/><circle cx="19.6" cy="32" r="1" fill="#1E2233"/><circle cx="16.4" cy="28.6" r="0.9" fill="#fff"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dlfgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dlfgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  race: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="drcc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="drcb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4D8BFF"/><stop offset="1" stop-color="#1F4FB8"/></linearGradient><linearGradient id="drcgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="drcgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#drcc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#drcb)"/><rect x="4" y="4" width="30" height="30" rx="3" fill="#F4F1E8"/><rect x="4" y="4" width="6" height="3" rx="0" fill="#E63946"/><rect x="10" y="4" width="6" height="3" rx="0" fill="#FFD60A"/><rect x="16" y="4" width="6" height="3" rx="0" fill="#2BB673"/><rect x="22" y="4" width="6" height="3" rx="0" fill="#3D7BFF"/><rect x="28" y="4" width="6" height="3" rx="0" fill="#E63946"/><rect x="4" y="4" width="3" height="6" rx="0" fill="#E63946"/><rect x="4" y="10" width="3" height="6" rx="0" fill="#3D7BFF"/><rect x="4" y="16" width="3" height="6" rx="0" fill="#2BB673"/><rect x="4" y="22" width="3" height="6" rx="0" fill="#FFD60A"/><rect x="4" y="28" width="3" height="6" rx="0" fill="#E63946"/><rect x="12" y="12" width="15" height="15" rx="2" fill="#fff" stroke="#D9D2C0" stroke-width=".5"/><path d="M15.819899999999999 21.001Q15.819899999999999 20.7202 15.6984 20.5285Q15.576899999999998 20.3368 15.3798 20.2072Q15.182699999999999 20.0776 14.858699999999999 19.9318Q14.496899999999998 19.7644 14.299799999999998 19.6456Q14.102699999999999 19.5268 13.991999999999997 19.364800000000002Q13.881299999999998 19.2028 13.881299999999998 18.9652Q13.881299999999998 18.6358 14.0811 18.4441Q14.280899999999999 18.2524 14.615699999999999 18.2524Q15.171899999999999 18.2524 15.441899999999999 18.8086Q15.576899999999998 19.084 15.6633 19.4458L15.717299999999998 19.4296L15.6633 18.2524H15.593099999999998L15.463499999999998 18.5116Q15.242099999999999 18.3388 15.0504 18.263199999999998Q14.858699999999999 18.1876 14.637299999999998 18.1876Q14.318699999999998 18.1876 14.067599999999999 18.3199Q13.816499999999998 18.4522 13.673399999999997 18.6871Q13.530299999999999 18.922 13.530299999999999 19.219Q13.530299999999999 19.5106 13.662599999999998 19.7131Q13.794899999999998 19.9156 13.994699999999998 20.0425Q14.194499999999998 20.1694 14.491499999999998 20.299Q14.853299999999999 20.4556 15.053099999999999 20.5744Q15.252899999999999 20.6932 15.369 20.860599999999998Q15.4851 21.028 15.4851 21.271Q15.4851 21.6166 15.266399999999999 21.8191Q15.047699999999999 22.0216 14.6589 22.0216Q14.205299999999998 22.0216 13.929899999999998 21.7138Q13.794899999999998 21.5626 13.711199999999998 21.3574Q13.627499999999998 21.1522 13.546499999999998 20.785L13.497899999999998 20.7958L13.568099999999998 22.0864H13.6383L13.751699999999998 21.7894Q13.919099999999998 21.9298 14.156699999999997 22.0081Q14.394299999999998 22.0864 14.6481 22.0864Q14.982899999999999 22.0864 15.2502 21.945999999999998Q15.517499999999998 21.8056 15.668699999999998 21.5599Q15.819899999999999 21.3142 15.819899999999999 21.001Z M18.487499999999997 20.8552Q18.487499999999997 21.2062 18.3525 21.4789Q18.217499999999998 21.7516 17.9745 21.9028Q17.7315 22.054 17.4183 22.054Q17.1051 22.054 16.862099999999998 21.9028Q16.6191 21.7516 16.484099999999998 21.4789Q16.3491 21.2062 16.3491 20.8552Q16.3491 20.5042 16.484099999999998 20.2315Q16.6191 19.9588 16.862099999999998 19.8076Q17.1051 19.6564 17.4183 19.6564Q17.7315 19.6564 17.9745 19.8076Q18.217499999999998 19.9588 18.3525 20.2315Q18.487499999999997 20.5042 18.487499999999997 20.8552ZM17.4183 22.0Q17.7315 22.0 17.9097 21.6976Q18.087899999999998 21.3952 18.087899999999998 20.8552Q18.087899999999998 20.3152 17.9097 20.0128Q17.7315 19.7104 17.4183 19.7104Q17.1051 19.7104 16.9269 20.0128Q16.7487 20.3152 16.7487 20.8552Q16.7487 21.3952 16.9269 21.6976Q17.1051 22.0 17.4183 22.0Z M20.328899999999997 19.9048Q20.328899999999997 19.9912 20.269499999999997 20.0506Q20.210099999999997 20.11 20.1237 20.11Q20.069699999999997 20.11 20.034599999999998 20.0857Q19.999499999999998 20.0614 19.961699999999997 20.0128Q19.9239 19.9696 19.894199999999998 19.948Q19.8645 19.9264 19.821299999999997 19.9264Q19.7349 19.9264 19.6458 20.029Q19.5567 20.1316 19.5189 20.2666V21.9136L19.950899999999997 21.9568V22.0H18.8385V21.9568L19.1679 21.9136V20.0236L18.8493 19.9048V19.867L19.4595 19.6564H19.502699999999997V20.1316Q19.8051 19.6564 20.069699999999997 19.6564Q20.177699999999998 19.6564 20.253299999999996 19.729300000000002Q20.328899999999997 19.8022 20.328899999999997 19.9048Z M22.029899999999998 19.9048Q22.029899999999998 19.9912 21.970499999999998 20.0506Q21.911099999999998 20.11 21.8247 20.11Q21.770699999999998 20.11 21.735599999999998 20.0857Q21.700499999999998 20.0614 21.662699999999997 20.0128Q21.6249 19.9696 21.5952 19.948Q21.5655 19.9264 21.522299999999998 19.9264Q21.4359 19.9264 21.3468 20.029Q21.2577 20.1316 21.2199 20.2666V21.9136L21.651899999999998 21.9568V22.0H20.5395V21.9568L20.8689 21.9136V20.0236L20.5503 19.9048V19.867L21.1605 19.6564H21.203699999999998V20.1316Q21.5061 19.6564 21.770699999999998 19.6564Q21.8787 19.6564 21.954299999999996 19.729300000000002Q22.029899999999998 19.8022 22.029899999999998 19.9048Z M22.8669 19.9858Q22.8291 19.8778 22.8291 19.845399999999998Q22.8291 19.8022 22.8858 19.783299999999997Q22.9425 19.7644 23.1369 19.7536V19.7104H22.0947V19.7536Q22.278299999999998 19.7644 22.345799999999997 19.799500000000002Q22.4133 19.834600000000002 22.4565 19.9372L23.2881 22.0972L23.0775 22.7398Q23.0073 22.9504 22.9479 23.039499999999997Q22.8885 23.1286 22.8183 23.1286Q22.7697 23.1286 22.7454 23.0935Q22.7211 23.0584 22.6995 22.9828Q22.6725 22.8856 22.6293 22.8316Q22.5861 22.7776 22.4835 22.7776Q22.3755 22.7776 22.3134 22.842399999999998Q22.2513 22.9072 22.2513 23.0152Q22.2513 23.1502 22.3539 23.2393Q22.4565 23.3284 22.607699999999998 23.3284Q22.7913 23.3284 22.9317 23.1718Q23.045099999999998 23.0638 23.1369 22.7776L24.0387 20.1262Q24.0981 19.9426 24.2061 19.866999999999997Q24.3141 19.7914 24.5733 19.7536V19.7104H23.6067V19.7536Q23.822699999999998 19.786 23.9037 19.826500000000003Q23.9847 19.867 23.9847 19.9534Q23.9847 20.0128 23.9523 20.1208L23.4609 21.6058H23.4393Z M25.1403 20.542Q25.107899999999997 19.84 25.075499999999998 19.5106Q24.9837 18.5926 24.9837 18.4198Q24.9837 18.2956 25.040399999999998 18.2254Q25.097099999999998 18.1552 25.1943 18.1552Q25.296899999999997 18.1552 25.350899999999996 18.22Q25.404899999999998 18.2848 25.404899999999998 18.4036Q25.404899999999998 18.4846 25.367099999999997 18.8896Q25.3239 19.3324 25.3131 19.489Q25.2699 20.002 25.2213 21.082H25.167299999999997ZM25.1943 21.5356Q25.307699999999997 21.5356 25.380599999999998 21.6085Q25.4535 21.6814 25.4535 21.7948Q25.4535 21.9082 25.380599999999998 21.981099999999998Q25.307699999999997 22.054 25.1943 22.054Q25.0809 22.054 25.008 21.981099999999998Q24.9351 21.9082 24.9351 21.7948Q24.9351 21.6814 25.008 21.6085Q25.0809 21.5356 25.1943 21.5356Z" fill="#C1121F"/><path d="M29 24.5c-1.6 0-2.4 1.6-2 3l.6 2c-1.4.6-2.4 1.8-2.4 3.4h7.6c0-1.6-1-2.8-2.4-3.4l.6-2c.4-1.4-.4-3-2-3z" fill="#E63946"/><circle cx="28.3" cy="26" r="0.6" fill="rgba(255,255,255,.7)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drcgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drcgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  trail:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dtrc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dtrb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC2DD"/><stop offset="1" stop-color="#FF7DB8"/></linearGradient><linearGradient id="dtrgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dtrgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dtrc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dtrb)"/><path d="M24 6l3.4 5h-1.6l2.6 4h-2l2.8 4.6H20.8l2.8-4.6h-2l2.6-4h-1.6z" fill="#FFFFFF" opacity=".9"/><rect x="23" y="19.4" width="2" height="2" rx="0" fill="#B07A3E"/><path d="M-1 30c6 0 6-6 12-6s6 6 12 6 7-8 15-8" fill="none" stroke="#fff" stroke-width="6.4" stroke-linecap="round"/><path d="M-1 30c6 0 6-6 12-6s6 6 12 6 7-8 15-8" fill="none" stroke="#E63946" stroke-width="5" stroke-dasharray="3.6 18.0" stroke-dashoffset="0"/><path d="M-1 30c6 0 6-6 12-6s6 6 12 6 7-8 15-8" fill="none" stroke="#FFD60A" stroke-width="5" stroke-dasharray="3.6 18.0" stroke-dashoffset="-3.6"/><path d="M-1 30c6 0 6-6 12-6s6 6 12 6 7-8 15-8" fill="none" stroke="#2BD96B" stroke-width="5" stroke-dasharray="3.6 18.0" stroke-dashoffset="-7.2"/><path d="M-1 30c6 0 6-6 12-6s6 6 12 6 7-8 15-8" fill="none" stroke="#3D7BFF" stroke-width="5" stroke-dasharray="3.6 18.0" stroke-dashoffset="-10.8"/><path d="M-1 30c6 0 6-6 12-6s6 6 12 6 7-8 15-8" fill="none" stroke="#9B5DE5" stroke-width="5" stroke-dasharray="3.6 18.0" stroke-dashoffset="-14.4"/><path d="M-1 30c6 0 6-6 12-6s6 6 12 6 7-8 15-8" fill="none" stroke="#FF9F1C" stroke-width="5" stroke-dasharray="3.6 18.0" stroke-dashoffset="-18"/><circle cx="9" cy="11" r="4.5" fill="#fff"/><path d="M9 6.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9z" fill="none" stroke="#E63946" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 2"/><path d="M9 15.5v8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 13a2.4 2.4 0 1 1 0 4.8a2.4 2.4 0 1 1 0-4.8zM14.4 22.4c0-2.4 1.2-4.4 2.6-4.4s2.6 2 2.6 4.4z" fill="#FF4F8B"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtrgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtrgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  slides:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dslc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dslb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD36E"/><stop offset="1" stop-color="#F4A300"/></linearGradient><linearGradient id="dslgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dslgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dslc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dslb)"/><rect x="4" y="4" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="10" y="4" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="16" y="4" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="22" y="4" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="28" y="4" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="4" y="10" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="10" y="10" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="16" y="10" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="22" y="10" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="28" y="10" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="4" y="16" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="10" y="16" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="16" y="16" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="22" y="16" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="28" y="16" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="4" y="22" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="10" y="22" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="16" y="22" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="22" y="22" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="28" y="22" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="4" y="28" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="10" y="28" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="16" y="28" width="6" height="6" rx="0" fill="#FFE29A"/><rect x="22" y="28" width="6" height="6" rx="0" fill="#FFF3D1"/><rect x="28" y="28" width="6" height="6" rx="0" fill="#FFE29A"/><path d="M10 33V7M17 33V7" fill="none" stroke="#8A5A33" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 11h7" fill="none" stroke="#8A5A33" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 16h7" fill="none" stroke="#8A5A33" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 21h7" fill="none" stroke="#8A5A33" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 26h7" fill="none" stroke="#8A5A33" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 31h7" fill="none" stroke="#8A5A33" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 6c-7 3 2 9-5 13s-1 9-6 13" fill="none" stroke="#2BB673" stroke-width="4.4" stroke-linecap="round"/><path d="M30 6c-7 3 2 9-5 13s-1 9-6 13" fill="none" stroke="#9BE7A8" stroke-width="1.4" stroke-dasharray="1.2 2" stroke-linecap="round"/><circle cx="30.4" cy="6" r="2.6" fill="#2BB673"/><circle cx="31.2" cy="5.4" r="0.5" fill="#1E2233"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dslgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dslgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  battle:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dbtc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dbtb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FA3E0"/><stop offset="1" stop-color="#0B3D6E"/></linearGradient><linearGradient id="dbtgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dbtgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dbtc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dbtb)"/><path d="M-2 10c3-1.4 5 1.4 8 0s5 1.4 8 0 5 1.4 8 0 5 1.4 8 0 5 1.4 8 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M1 16c3-1.4 5 1.4 8 0s5 1.4 8 0 5 1.4 8 0 5 1.4 8 0 5 1.4 8 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1 31c3-1.4 5 1.4 8 0s5 1.4 8 0 5 1.4 8 0 5 1.4 8 0 5 1.4 8 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 22h26l-3.6 5.6H8.6z" fill="#E9EDF2"/><path d="M5 22h26l-.6 1.2H5.6z" fill="#B6C2D1"/><rect x="12" y="17.6" width="10" height="4.4" rx="1" fill="#C9D3DF"/><rect x="14" y="14" width="5" height="3.6" rx="1" fill="#E9EDF2"/><path d="M16.5 14V9" fill="none" stroke="#E9EDF2" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 9l4 1.4-4 1.4z" fill="#E63946"/><circle cx="15" cy="20" r="0.6" fill="#1E2233"/><circle cx="17.5" cy="20" r="0.6" fill="#1E2233"/><circle cx="20" cy="20" r="0.6" fill="#1E2233"/><path d="M3 28.6c3-1.2 5 1.2 8 0s5 1.2 8 0 5 1.2 8 0 5 1.2 8 0" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="11" r="3.2" fill="#FFFFFF" opacity=".25"/><path d="M30 8l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#FF5A3C"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbtgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbtgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  who: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dwhc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dwhb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6B6B"/><stop offset="1" stop-color="#B3122E"/></linearGradient><linearGradient id="dwhgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dwhgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dwhc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dwhb)"/><g transform="translate(4 5)"><rect x="0" y="0" width="9.4" height="12.4" rx="1.6" fill="#2F3D63"/><rect x="0.8" y="0.8" width="7.8" height="10.8" rx="1.2" fill="#BDE0FE"/><circle cx="4.7" cy="5" r="2.2" fill="#FFD8B5"/><path d="M1.6 10.8c0-2.2 1.4-3.6 3.1-3.6s3.1 1.4 3.1 3.6z" fill="#3D7BFF"/></g><g transform="translate(14.3 5)"><rect x="0" y="0" width="9.4" height="12.4" rx="1.6" fill="#2F3D63"/><rect x="0.8" y="0.8" width="7.8" height="10.8" rx="1.2" fill="#FFF3B0"/><circle cx="4.7" cy="5" r="2.2" fill="#FFD8B5"/><path d="M1.6 10.8c0-2.2 1.4-3.6 3.1-3.6s3.1 1.4 3.1 3.6z" fill="#2BB673"/></g><g transform="translate(24.6 5)"><rect x="0" y="0" width="9.4" height="12.4" rx="1.6" fill="#2F3D63"/><rect x="0.8" y="0.8" width="7.8" height="10.8" rx="1.2" fill="#FFD6E7"/><circle cx="4.7" cy="5" r="2.2" fill="#FFD8B5"/><path d="M1.6 10.8c0-2.2 1.4-3.6 3.1-3.6s3.1 1.4 3.1 3.6z" fill="#9B5DE5"/></g><g transform="translate(4 20)"><rect x="0" y="0" width="9.4" height="12.4" rx="1.6" fill="#2F3D63"/><path d="M.8 3h7.8v8.6H.8z" fill="#5B6B94"/></g><g transform="translate(14.3 20)"><rect x="0" y="0" width="9.4" height="12.4" rx="1.6" fill="#2F3D63"/><path d="M.8 3h7.8v8.6H.8z" fill="#5B6B94"/></g><circle cx="29.3" cy="26" r="6" fill="#FFD60A"/><path d="M29.1214 22.249200000000002Q29.8546 22.249200000000002 30.4045 22.451300000000003Q30.9544 22.6534 31.259900000000002 23.034100000000002Q31.5654 23.4148 31.5654 23.941200000000002Q31.5654 24.4676 31.241100000000003 24.8812Q30.916800000000002 25.294800000000002 30.334000000000003 25.581500000000002Q29.7512 25.8682 28.9804 26.028000000000002V27.4004H28.7924V25.9434Q29.2624 25.7084 29.4927 25.4264Q29.723 25.1444 29.8029 24.815400000000004Q29.8828 24.486400000000003 29.8828 24.1198Q29.8828 23.2268 29.5914 22.832Q29.3 22.4372 28.8394 22.4372Q28.5668 22.4372 28.3741 22.4889Q28.1814 22.5406 28.0968 22.6158Q28.3976 22.7286 28.5527 22.926000000000002Q28.7078 23.1234 28.7078 23.443Q28.7078 23.772000000000002 28.4634 24.0023Q28.219 24.2326 27.8054 24.2326Q27.4576 24.2326 27.2461 24.0023Q27.0346 23.772000000000002 27.0346 23.480600000000003Q27.0346 23.132800000000003 27.2085 22.926000000000002Q27.3824 22.7192 27.636200000000002 22.578200000000002Q27.8806 22.4466 28.2566 22.347900000000003Q28.6326 22.249200000000002 29.1214 22.249200000000002ZM28.9052 28.114800000000002Q29.347 28.114800000000002 29.5914 28.316900000000004Q29.8358 28.519000000000002 29.8358 28.9232Q29.8358 29.3274 29.5914 29.5295Q29.347 29.7316 28.9052 29.7316Q28.454 29.7316 28.2143 29.5295Q27.974600000000002 29.3274 27.974600000000002 28.9232Q27.974600000000002 28.519000000000002 28.2143 28.316900000000004Q28.454 28.114800000000002 28.9052 28.114800000000002Z" fill="#1E2233"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dwhgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dwhgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  mtrain:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dmtc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dmtb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A9D8F"/><stop offset="1" stop-color="#14514A"/></linearGradient><linearGradient id="dmtgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dmtgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dmtc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dmtb)"/><g transform="rotate(-18 19 19)"><rect x="6" y="12" width="26" height="13" rx="2.4" fill="#1E2233"/><rect x="6.6" y="12.6" width="24.8" height="11.8" rx="2" fill="#FFFDF7"/><path d="M19 13.4v10.2" fill="none" stroke="#1E2233" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.6" cy="15.6" r="1.25" fill="#E63946"/><circle cx="12.4" cy="18.5" r="1.25" fill="#E63946"/><circle cx="15.2" cy="21.4" r="1.25" fill="#E63946"/><circle cx="9.6" cy="21.4" r="1.25" fill="#E63946"/><circle cx="15.2" cy="15.6" r="1.25" fill="#E63946"/><circle cx="22.4" cy="15.6" r="1.25" fill="#3D7BFF"/><circle cx="25.6" cy="18.5" r="1.25" fill="#3D7BFF"/><circle cx="28.4" cy="21.4" r="1.25" fill="#3D7BFF"/><circle cx="22.4" cy="21.4" r="1.25" fill="#3D7BFF"/><circle cx="28.4" cy="15.6" r="1.25" fill="#3D7BFF"/><circle cx="25.6" cy="15.6" r="1.25" fill="#3D7BFF"/><circle cx="25.6" cy="21.4" r="1.25" fill="#3D7BFF"/></g><path d="M5 32h28" fill="none" stroke="#C9A35A" stroke-width="1.4"/><path d="M24 30.4h7l1.6 1.6H22.4z" fill="#E63946"/><circle cx="25" cy="32.6" r="1" fill="#1E2233"/><circle cx="30" cy="32.6" r="1" fill="#1E2233"/><rect x="25.6" y="27.6" width="3" height="2.8" rx="0.6" fill="#E63946"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dmtgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dmtgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  knock:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dknc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><radialGradient id="dknw" cx="0.5" cy="0.5" r="0.8"><stop offset="0" stop-color="#3A86C8"/><stop offset="1" stop-color="#0E2F55"/></radialGradient><radialGradient id="dkni" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#BFE3FA"/></radialGradient><linearGradient id="dkngl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dkngs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dknc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dknw)"/><circle cx="19" cy="20" r="14" fill="url(#dkni)"/><path d="M19 6a14 14 0 1 1 0 28" fill="none" stroke="rgba(140,200,238,.9)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 30l3-2M27 9l2 1.4" fill="none" stroke="#8CC8EE" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="24" r="4" fill="#FF2D87"/><circle cx="12" cy="23.4" r="2.5" fill="#fff"/><circle cx="11.1" cy="22.8" r="0.45" fill="#1E2233"/><circle cx="12.9" cy="22.8" r="0.45" fill="#1E2233"/><path d="M11.3 23.7h1.4l-.7 1z" fill="#FF9F1C"/><circle cx="25" cy="14" r="4" fill="#1F6BFF"/><circle cx="25" cy="13.4" r="2.5" fill="#fff"/><circle cx="24.1" cy="12.8" r="0.45" fill="#1E2233"/><circle cx="25.9" cy="12.8" r="0.45" fill="#1E2233"/><path d="M24.3 13.7h1.4l-.7 1z" fill="#FF9F1C"/><circle cx="24" cy="27" r="4" fill="#1F6BFF"/><circle cx="24" cy="26.4" r="2.5" fill="#fff"/><circle cx="23.1" cy="25.8" r="0.45" fill="#1E2233"/><circle cx="24.9" cy="25.8" r="0.45" fill="#1E2233"/><path d="M23.3 26.7h1.4l-.7 1z" fill="#FF9F1C"/><path d="M14.6 21.4l6.4-5" fill="none" stroke="#FFD60A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M21.6 15.2l-.2 2.8-2.4-1.6z" fill="#FFD60A"/><path d="M27 10.4l1.6-1" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.6 12.4l1.6-1" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 15.2l1.6-1" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dkngl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dkngs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  paint:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dptc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dptb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A7C957"/><stop offset="1" stop-color="#5C8A3A"/></linearGradient><linearGradient id="dptgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dptgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dptc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dptb)"/><rect x="15" y="6" width="8" height="8" rx="1" fill="#8B5E34"/><path d="M15.8 6.8l6.4 6.4M22.2 6.8l-6.4 6.4" fill="none" stroke="#5E3B1E" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="15" y="6" width="8" height="8" rx="1" fill="none" stroke="#5E3B1E" stroke-width=".7"/><rect x="4" y="18" width="8" height="8" rx="1" fill="#8B5E34"/><path d="M4.8 18.8l6.4 6.4M11.2 18.8l-6.4 6.4" fill="none" stroke="#5E3B1E" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="4" y="18" width="8" height="8" rx="1" fill="none" stroke="#5E3B1E" stroke-width=".7"/><rect x="26" y="22" width="8" height="8" rx="1" fill="#8B5E34"/><path d="M26.8 22.8l6.4 6.4M33.2 22.8l-6.4 6.4" fill="none" stroke="#5E3B1E" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="22" width="8" height="8" rx="1" fill="none" stroke="#5E3B1E" stroke-width=".7"/><path d="M18.6 9.4c1.2-1.6 3.6-1 3.2 1 2-.4 2.6 2 .8 2.8 1 1.6-1 3-2.2 1.8-.6 1.8-3.2 1.4-2.8-.6-2 .2-2.2-2.4-.4-2.8-1-1.4.4-3 1.4-2.2z" fill="#FF2D87"/><path d="M7.4 21.2c1-1.4 3-.8 2.8.8 1.6-.2 2.2 1.6.6 2.4.8 1.4-.8 2.6-1.8 1.6-.6 1.6-2.8 1.2-2.4-.4-1.8.2-1.8-2-.4-2.4-.8-1.2.4-2.6 1.2-2z" fill="#1F6BFF"/><circle cx="31" cy="9" r="3.6" fill="#1F6BFF"/><rect x="28.8" y="8.2" width="4.4" height="1.6" rx="0.6" fill="#1E2233"/><circle cx="13" cy="31" r="3.6" fill="#FF2D87"/><rect x="10.8" y="30.2" width="4.4" height="1.6" rx="0.6" fill="#1E2233"/><path d="M15.6 28.4l7-7" fill="none" stroke="#FF2D87" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.4"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dptgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dptgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  simon:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dsmc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><radialGradient id="dsmb" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#3A3D58"/><stop offset="1" stop-color="#14151F"/></radialGradient><linearGradient id="dsmgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dsmgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dsmc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dsmb)"/><circle cx="19" cy="19" r="15" fill="#0B0C12"/><path d="M18 5.2A14 14 0 0 0 5.2 18H18z" fill="#2BD96B"/><path d="M20 5.2A14 14 0 0 1 32.8 18H20z" fill="#FF3B5C" opacity=".55"/><path d="M5.2 20A14 14 0 0 0 18 32.8V20z" fill="#FFD60A" opacity=".55"/><path d="M20 32.8A14 14 0 0 0 32.8 20H20z" fill="#3D7BFF" opacity=".55"/><path d="M18 5.2A14 14 0 0 0 5.2 18H18z" fill="none" stroke="#B8FFD0" stroke-width=".8"/><circle cx="11" cy="11" r="6" fill="rgba(43,217,107,.25)"/><circle cx="19" cy="19" r="4.6" fill="#1E2030"/><circle cx="19" cy="19" r="4.6" fill="none" stroke="#0B0C12" stroke-width="1.6"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsmgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsmgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  dg: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="ddgc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="ddgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB199"/><stop offset="1" stop-color="#FF5E62"/></linearGradient><linearGradient id="ddggl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="ddggs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#ddgc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#ddgb)"/><rect x="5" y="5" width="25" height="24" rx="2.4" fill="#FFFFFF" transform="rotate(-4 17 17)"/><path d="M10 22c2-6 5-8 7-8s3 2 5 2 3-3 4-5" fill="none" stroke="#1F6BFF" stroke-width="2" stroke-linecap="round" transform="rotate(-4 17 17)"/><circle cx="13" cy="12" r="2.4" fill="#FFD60A"/><path d="M25 33l9-9 2.6 2.6-9 9-3.8 1.2z" fill="#FFD60A"/><path d="M34 24l1.6-1.6 2.6 2.6-1.6 1.6z" fill="#FF8FB8"/><path d="M25 33l-1.2 3.8 3.8-1.2z" fill="#F4D3A1"/><circle cx="31" cy="9" r="3.6" fill="#fff"/><path d="M30.697599999999998 9.5582 30.638199999999998 8.5322H30.908199999999997Q31.0216 8.5322 31.107999999999997 8.4917Q31.194399999999998 8.4512 31.240299999999998 8.3756Q31.286199999999997 8.3 31.286199999999997 8.2028Q31.286199999999997 8.100200000000001 31.240299999999998 8.0273Q31.194399999999998 7.9544 31.116099999999996 7.9166Q31.037799999999997 7.8788 30.9298 7.8788Q30.746199999999998 7.8788 30.589599999999997 7.9921999999999995Q30.433 8.105599999999999 30.330399999999997 8.273L29.752599999999997 7.711399999999999Q29.9146 7.4036 30.225099999999998 7.2011Q30.5356 6.9986 30.973 6.9986Q31.3294 6.9986 31.604799999999997 7.1525Q31.8802 7.3064 32.034099999999995 7.5629Q32.187999999999995 7.8194 32.187999999999995 8.1326Q32.187999999999995 8.4674 32.055699999999995 8.694199999999999Q31.923399999999997 8.921 31.704699999999995 9.056Q31.485999999999997 9.190999999999999 31.226799999999997 9.250399999999999L31.464399999999998 8.9048L31.4212 9.5582ZM31.059399999999997 11.0594Q30.827199999999998 11.0594 30.673299999999998 10.9028Q30.519399999999997 10.7462 30.519399999999997 10.514Q30.519399999999997 10.2818 30.673299999999998 10.1252Q30.827199999999998 9.9686 31.059399999999997 9.9686Q31.2916 9.9686 31.4428 10.1252Q31.593999999999998 10.2818 31.593999999999998 10.514Q31.593999999999998 10.7462 31.4428 10.9028Q31.2916 11.0594 31.059399999999997 11.0594Z" fill="#FF5E62"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddggl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddggs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  bb: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dbbc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dbbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FB7FF"/><stop offset="1" stop-color="#CFE6FF"/></linearGradient><linearGradient id="dbbgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dbbgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dbbc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dbbs)"/><path d="M0 28c8-3 14 0 20-1s12-3 18 0v11H0z" fill="#FFFFFF"/><path d="M3 28h10l-1 -6h-8z" fill="#E6F1FF"/><path d="M3 22h10" fill="none" stroke="#B6CFEE" stroke-width="1.2"/><circle cx="25" cy="26" r="4.8" fill="#fff"/><circle cx="25" cy="19" r="3.4" fill="#fff"/><circle cx="25" cy="13.6" r="2.4" fill="#fff"/><path d="M23.6 13.2h2.8" fill="none" stroke="#1E2233" stroke-width=".5"/><path d="M25 14.2l1.8.6-1.8.4z" fill="#FF9F1C"/><rect x="23" y="11" width="4" height="1.4" rx="0.6" fill="#E63946"/><circle cx="13" cy="12" r="2.6" fill="#fff" stroke="#CFE6FF" stroke-width=".6"/><path d="M15 13c3 0 5 1 7 3" fill="none" stroke="rgba(255,255,255,.95)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.4"/><circle cx="6" cy="6" r="0.6" fill="#fff"/><circle cx="31" cy="8" r="0.6" fill="#fff"/><circle cx="10" cy="19" r="0.6" fill="#fff"/><circle cx="34" cy="15" r="0.6" fill="#fff"/><circle cx="18" cy="5" r="0.6" fill="#fff"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbbgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbbgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  pong: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dpgc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dpgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2A4A"/><stop offset="1" stop-color="#0B1224"/></linearGradient><linearGradient id="dpggl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dpggs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dpgc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dpgb)"/><rect x="4" y="4" width="30" height="30" rx="2" fill="none" stroke="rgba(127,227,255,.35)" stroke-width=".6"/><path d="M19 5v28" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.6 1.8"/><rect x="6" y="9" width="2.6" height="10" rx="1.2" fill="#7FE3FF"/><rect x="29.4" y="17" width="2.6" height="10" rx="1.2" fill="#FF7DB8"/><circle cx="21.5" cy="15" r="1.8" fill="#FFFFFF"/><circle cx="19.3" cy="13.9" r="1.25" fill="#FFFFFF" opacity="0.38"/><circle cx="17.1" cy="12.8" r="0.9000000000000001" fill="#FFFFFF" opacity="0.26"/><circle cx="14.899999999999999" cy="11.7" r="0.5500000000000003" fill="#FFFFFF" opacity="0.14"/><circle cx="7.3" cy="14" r="4" fill="rgba(127,227,255,.18)"/><circle cx="30.7" cy="22" r="4" fill="rgba(255,125,184,.18)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpggl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpggs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  hockey:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dhkc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dhkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D7BFF"/><stop offset="1" stop-color="#173E9E"/></linearGradient><radialGradient id="dhkt" cx="0.5" cy="0.5" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8ECFF"/></radialGradient><linearGradient id="dhkgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dhkgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dhkc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dhkb)"/><rect x="4" y="3" width="30" height="32" rx="5" fill="url(#dhkt)"/><path d="M4 19h30" fill="none" stroke="#E63946" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="19" r="5" fill="none" stroke="#E63946" stroke-width=".7"/><rect x="13" y="2.4" width="12" height="2.4" rx="1" fill="#0B1B33"/><rect x="13" y="33.2" width="12" height="2.4" rx="1" fill="#0B1B33"/><circle cx="19" cy="28" r="4.8" fill="#FF2D87"/><circle cx="19" cy="28" r="2.6" fill="#FF8FC4"/><circle cx="18.2" cy="27" r="0.8" fill="rgba(255,255,255,.8)"/><circle cx="24" cy="13" r="2.8" fill="#0B1B33"/><path d="M21.6 14.4l-4 3" fill="none" stroke="rgba(11,27,51,.4)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.2"/><circle cx="14" cy="9" r="4.4" fill="#1F6BFF"/><circle cx="14" cy="9" r="2.4" fill="#7FB0FF"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dhkgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dhkgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  rps: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="drpc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="drpb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2DD4BF"/><stop offset="1" stop-color="#0E7C70"/></linearGradient><linearGradient id="drpgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="drpgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#drpc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#drpb)"/><path d="M5 26c0-3 2.4-5.4 5.4-5.4 1.4 0 2.6.5 3.6 1.3 2.6.2 4 2.2 4 4.4 0 2.8-2.4 4.6-5.6 4.6H9.6C7 30.9 5 28.8 5 26z" fill="#9AA5B1"/><path d="M8 23.6c1.2-1 2.6-1.2 3.8-.8" fill="none" stroke="#C9D1DA" stroke-width=".9" stroke-linecap="round"/><g transform="rotate(-10 26 14)"><rect x="20" y="6" width="12" height="15" rx="1" fill="#FFFFFF"/><path d="M28.4 6H32v3.6z" fill="#D9DEE5"/><path d="M22.4 10.4h7M22.4 13h7M22.4 15.6h5" fill="none" stroke="#C9D1DA" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M23 33l9-9M23 24l9 9" fill="none" stroke="#E8ECF1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="23" r="2.2" fill="none" stroke="#FF4F8B" stroke-width="1.6"/><circle cx="22" cy="34" r="2.2" fill="none" stroke="#FF4F8B" stroke-width="1.6"/><circle cx="27.5" cy="28.5" r="0.7" fill="#5B6070"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drpgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drpgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  bubble:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dbuc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dbub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7B61FF"/><stop offset="1" stop-color="#2E1B8C"/></linearGradient><linearGradient id="dbugl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dbugs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dbuc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dbub)"/><image href="gi/6a1946657a0c5d.webp?v=1" x="1" y="1" width="36" height="36"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbugl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbugs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  tower:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dtwc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dtwb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FC8FF"/><stop offset="1" stop-color="#E6F4FF"/></linearGradient><linearGradient id="dtww" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8B97A"/><stop offset="1" stop-color="#C48A4A"/></linearGradient><linearGradient id="dtwgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dtwgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dtwc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dtwb)"/><path d="M0 33h38v5H0z" fill="#8A5A33"/><rect x="11" y="29.4" width="16" height="3.6" rx="0.6" fill="url(#dtww)"/><path d="M11.4 30.599999999999998h15" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="25.8" width="16" height="3.6" rx="0.6" fill="url(#dtww)"/><path d="M11.4 27.0h15" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="22.2" width="16" height="3.6" rx="0.6" fill="url(#dtww)"/><path d="M11.4 23.4h15" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="18.6" width="16" height="3.6" rx="0.6" fill="url(#dtww)"/><path d="M11.4 19.8h15" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="15" width="16" height="3.6" rx="0.6" fill="url(#dtww)"/><path d="M11.4 16.2h15" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="11.4" width="16" height="3.6" rx="0.6" fill="url(#dtww)"/><path d="M11.4 12.6h15" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="7.8" width="16" height="3.6" rx="0.6" fill="url(#dtww)"/><rect x="15.8" y="22.2" width="6.4" height="3.6" rx="0" fill="#7FC8FF"/><rect x="25" y="21.6" width="6.4" height="3.6" rx="0.6" fill="url(#dtww)" transform="rotate(8 28 23)"/><path d="M32 22h3M32 24h2.4" fill="none" stroke="#1E2233" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtwgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtwgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  ice: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dicc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dicb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FA3E0"/><stop offset="1" stop-color="#174E8C"/></linearGradient><linearGradient id="dicgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dicgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dicc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dicb)"/><path d="M7.6 15.4l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M15.2 15.4l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M22.8 15.4l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M3.8 22l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M11.4 22l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M19 22l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M26.6 22l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M7.6 28.6l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M15.2 28.6l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M22.8 28.6l3.8-2.2 3.8 2.2v4.4l-3.8 2.2-3.8-2.2z" fill="#EAF6FF" stroke="#BFE3FA" stroke-width=".5"/><path d="M19 6c-2.6 0-4 2-4 4.4 0 2 1 3.4 2 4h4c1-.6 2-2 2-4C23 8 21.6 6 19 6z" fill="#1E2233"/><path d="M19 8.2c-1.4 0-2.2 1-2.2 2.4s.8 2.6 2.2 2.6 2.2-1.2 2.2-2.6-.8-2.4-2.2-2.4z" fill="#fff"/><circle cx="18.2" cy="9.6" r="0.45" fill="#1E2233"/><circle cx="19.8" cy="9.6" r="0.45" fill="#1E2233"/><path d="M18.4 10.6h1.2l-.6.9z" fill="#FF9F1C"/><path d="M16.4 22.4l1.6 1M19.6 25.6l1.4-1" fill="none" stroke="#BFE3FA" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dicgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dicgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  surgeon:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dsuc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dsub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA3C8"/><stop offset="1" stop-color="#EE5A9A"/></linearGradient><linearGradient id="dsugl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dsugs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dsuc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dsub)"/><image href="gi/2e5c327f451c59.webp?v=1" x="2.5" y="4" width="33" height="33"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsugl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsugs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  bingo:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dbic"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dbib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9D6BFF"/><stop offset="1" stop-color="#4B1FA8"/></linearGradient><linearGradient id="dbigl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dbigs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dbic)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dbib)"/><rect x="6" y="9" width="26" height="25" rx="3" fill="#FFFFFF"/><rect x="6.0" y="9" width="5.2" height="5" rx="0" fill="#E63946"/><rect x="11.2" y="9" width="5.2" height="5" rx="0" fill="#FF9F1C"/><rect x="16.4" y="9" width="5.2" height="5" rx="0" fill="#2BB673"/><rect x="21.6" y="9" width="5.2" height="5" rx="0" fill="#3D7BFF"/><rect x="26.8" y="9" width="5.2" height="5" rx="0" fill="#9B5DE5"/><rect x="6" y="9" width="26" height="5" rx="0" fill="none" /><rect x="7.0" y="15.0" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="12.2" y="15.0" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="17.4" y="15.0" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="22.6" y="15.0" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="27.8" y="15.0" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="7.0" y="19.6" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="12.2" y="19.6" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="17.4" y="19.6" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="22.6" y="19.6" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="27.8" y="19.6" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="7.0" y="24.2" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="12.2" y="24.2" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="17.4" y="24.2" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="22.6" y="24.2" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="27.8" y="24.2" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="7.0" y="28.799999999999997" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="12.2" y="28.799999999999997" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="17.4" y="28.799999999999997" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="22.6" y="28.799999999999997" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><rect x="27.8" y="28.799999999999997" width="4.2" height="3.6" rx="1" fill="#F1EEFB"/><circle cx="9.1" cy="16.8" r="1.9" fill="#FF4F8B" opacity=".9"/><circle cx="14.3" cy="21.4" r="1.9" fill="#FF4F8B" opacity=".9"/><circle cx="19.5" cy="26.0" r="1.9" fill="#FF4F8B" opacity=".9"/><circle cx="24.700000000000003" cy="30.6" r="1.9" fill="#FF4F8B" opacity=".9"/><circle cx="30" cy="7" r="5" fill="#FFD60A"/><circle cx="30" cy="7" r="3.2" fill="#fff"/><path d="M27.9246 7.4252 28.7238 5.7476H29.415L28.5942 7.4252ZM27.9246 7.7780000000000005V7.4252L28.1118 7.241600000000001H29.9982V7.7780000000000005ZM29.1234 8.3V6.7628H29.7534V8.3Z M30.1458 7.950800000000001 31.1466 6.932Q31.218600000000002 6.8528 31.2654 6.7898000000000005Q31.3122 6.726800000000001 31.332 6.671000000000001Q31.3518 6.615200000000001 31.3518 6.554Q31.3518 6.417200000000001 31.2636 6.338000000000001Q31.1754 6.258800000000001 31.0314 6.258800000000001Q30.8946 6.258800000000001 30.783 6.336200000000001Q30.671400000000002 6.413600000000001 30.5526 6.5936L30.131400000000003 6.219200000000001Q30.2862 5.967200000000001 30.5274 5.835800000000001Q30.7686 5.704400000000001 31.0818 5.704400000000001Q31.359 5.704400000000001 31.5606 5.805200000000001Q31.7622 5.906000000000001 31.872 6.0914Q31.9818 6.276800000000001 31.9818 6.5288Q31.9818 6.680000000000001 31.9422 6.8078Q31.9026 6.935600000000001 31.816200000000002 7.059800000000001Q31.7298 7.184000000000001 31.585800000000003 7.320800000000001L30.9234 7.965200000000001ZM30.1458 8.3V7.950800000000001L30.6822 7.7636H32.0358V8.3Z" fill="#1E2233"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbigl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbigs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  pinball:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dpbc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><radialGradient id="dpbb" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#7B2CBF"/><stop offset="1" stop-color="#240046"/></radialGradient><linearGradient id="dpbgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dpbgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dpbc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dpbb)"/><path d="M5 36V12a14 10 0 0 1 28 0v24" fill="none" stroke="#C77DFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13" cy="12" r="4" fill="#FF7DB8"/><circle cx="13" cy="12" r="2" fill="#fff"/><circle cx="13" cy="12" r="5.3" fill="none" stroke="#FF7DB8" stroke-width=".6" opacity=".6"/><circle cx="25" cy="12" r="4" fill="#7FE3FF"/><circle cx="25" cy="12" r="2" fill="#fff"/><circle cx="25" cy="12" r="5.3" fill="none" stroke="#7FE3FF" stroke-width=".6" opacity=".6"/><circle cx="19" cy="19.5" r="4" fill="#FFD60A"/><circle cx="19" cy="19.5" r="2" fill="#fff"/><circle cx="19" cy="19.5" r="5.3" fill="none" stroke="#FFD60A" stroke-width=".6" opacity=".6"/><path d="M8 31l7 2.4M30 31l-7 2.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="26" r="1.9" fill="#E5E7EB"/><circle cx="21.4" cy="25.4" r="0.6" fill="#fff"/><circle cx="13" cy="6" r="0.9" fill="#FFD60A"/><circle cx="17" cy="6" r="0.9" fill="#FFD60A"/><circle cx="21" cy="6" r="0.9" fill="#FFD60A"/><circle cx="25" cy="6" r="0.9" fill="#FFD60A"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpbgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpbgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  diner:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="ddnc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="ddnb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB4A2"/><stop offset="1" stop-color="#E5383B"/></linearGradient><linearGradient id="ddngl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="ddngs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#ddnc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#ddnb)"/><rect x="2" y="0" width="4" height="38" rx="0" fill="rgba(255,255,255,.18)"/><rect x="10" y="0" width="4" height="38" rx="0" fill="rgba(255,255,255,.18)"/><rect x="18" y="0" width="4" height="38" rx="0" fill="rgba(255,255,255,.18)"/><rect x="26" y="0" width="4" height="38" rx="0" fill="rgba(255,255,255,.18)"/><rect x="34" y="0" width="4" height="38" rx="0" fill="rgba(255,255,255,.18)"/><rect x="3" y="24" width="32" height="4" rx="2" fill="#FFFFFF"/><rect x="3" y="27.4" width="32" height="10" rx="0" fill="#C92A2A"/><path d="M8 23a11 11 0 0 1 22 0z" fill="#E9ECEF"/><path d="M8 23a11 11 0 0 1 22 0" fill="none" stroke="#fff" stroke-width=".8"/><circle cx="19" cy="10.6" r="1.6" fill="#fff"/><path d="M11 21a8 8 0 0 1 5-6" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1" stroke-linecap="round"/><path d="M26 8c0-2 2-2 2-4M29 9c0-2 2-2 2-4" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddngl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddngs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  salon:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dsac"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dsab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB3CF"/><stop offset="1" stop-color="#F06595"/></linearGradient><linearGradient id="dsagl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dsags" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dsac)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dsab)"/><image href="gi/e07ba4e151cf19.webp?v=1" x="2" y="3" width="34" height="34"/><circle cx="6" cy="20" r="2.2" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/><circle cx="31" cy="22" r="2.6" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/><circle cx="29" cy="30" r="1.6" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/><circle cx="5" cy="28" r="1.4" fill="rgba(255,255,255,.85)" stroke="#BDE0FE" stroke-width=".5"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsagl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsags)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  dance:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="ddac"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="ddab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9D4EDD"/><stop offset="1" stop-color="#3C096C"/></linearGradient><linearGradient id="ddagl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="ddags" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#ddac)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#ddab)"/><rect x="4" y="24" width="7.4" height="7.4" rx="1.6" fill="none" stroke="#FF7DB8" stroke-width=".8" opacity=".55"/><rect x="12" y="24" width="7.4" height="7.4" rx="1.6" fill="none" stroke="#7FE3FF" stroke-width=".8" opacity=".55"/><rect x="20" y="24" width="7.4" height="7.4" rx="1.6" fill="none" stroke="#FFD60A" stroke-width=".8" opacity=".55"/><rect x="28" y="24" width="7.4" height="7.4" rx="1.6" fill="none" stroke="#B8F5C8" stroke-width=".8" opacity=".55"/><g transform="translate(7.7 27.7) rotate(-90)"><path d="M0 -3.2l3.4 3.2h-2v3.2h-2.8V0h-2z" fill="#FF7DB8"/></g><g transform="translate(15.7 27.7) rotate(180)"><path d="M0 -3.2l3.4 3.2h-2v3.2h-2.8V0h-2z" fill="#7FE3FF"/></g><g transform="translate(23.7 27.7) rotate(0)"><path d="M0 -3.2l3.4 3.2h-2v3.2h-2.8V0h-2z" fill="#FFD60A"/></g><g transform="translate(31.7 27.7) rotate(90)"><path d="M0 -3.2l3.4 3.2h-2v3.2h-2.8V0h-2z" fill="#B8F5C8"/></g><g transform="translate(15.7 15) rotate(180)"><path d="M0 -3.2l3.4 3.2h-2v3.2h-2.8V0h-2z" fill="#7FE3FF"/></g><g transform="translate(23.7 8) rotate(0)"><path d="M0 -3.2l3.4 3.2h-2v3.2h-2.8V0h-2z" fill="#FFD60A"/></g><rect x="3.4" y="23.4" width="8.6" height="8.6" rx="1.8" fill="none" stroke="#FF7DB8" stroke-width="1.4"/><circle cx="6" cy="8" r="0.6" fill="#fff"/><circle cx="32" cy="12" r="0.6" fill="#fff"/><circle cx="11" cy="4" r="0.6" fill="#fff"/><circle cx="29" cy="4" r="0.6" fill="#fff"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddagl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddags)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  rock: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="drkc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="drkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A0819"/><stop offset="1" stop-color="#12000A"/></linearGradient><linearGradient id="drkh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2A38"/><stop offset="1" stop-color="#151520"/></linearGradient><linearGradient id="drkgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="drkgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#drkc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#drkb)"/><path d="M14 2h10l12 36H2z" fill="url(#drkh)"/><path d="M16.5 2L10 38M19 2v36M21.5 2L28 38" fill="none" stroke="#4A4A5A" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.6 31h28.8" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="10.2" cy="31" rx="3.2" ry="1.4400000000000002" fill="#2BD96B"/><ellipse cx="17" cy="22" rx="2.4" ry="1.08" fill="#FF3B30"/><ellipse cx="22.4" cy="14" rx="1.9" ry="0.855" fill="#FFD60A"/><ellipse cx="25.2" cy="31" rx="3.2" ry="1.4400000000000002" fill="#3D7BFF"/><ellipse cx="7.6" cy="31" rx="3.6" ry="1.5" fill="none" stroke="#2BD96B" stroke-width=".8"/><ellipse cx="15.2" cy="31" rx="3.6" ry="1.5" fill="none" stroke="#FF3B30" stroke-width=".8"/><ellipse cx="22.8" cy="31" rx="3.6" ry="1.5" fill="none" stroke="#FFD60A" stroke-width=".8"/><ellipse cx="30.4" cy="31" rx="3.6" ry="1.5" fill="none" stroke="#3D7BFF" stroke-width=".8"/><circle cx="10.2" cy="31" r="5" fill="rgba(43,217,107,.25)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drkgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drkgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  stack:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dstc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dstb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB36B"/><stop offset="1" stop-color="#E8590C"/></linearGradient><linearGradient id="dstgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dstgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dstc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dstb)"/><rect x="7" y="31" width="24" height="4.4" rx="1" fill="#FFF4E6"/><rect x="7" y="31" width="24" height="1.2" rx="1" fill="rgba(255,255,255,.35)"/><rect x="8" y="26.4" width="22" height="4.4" rx="1" fill="#FFE3C2"/><rect x="8" y="26.4" width="22" height="1.2" rx="1" fill="rgba(255,255,255,.35)"/><rect x="9.5" y="21.8" width="19" height="4.4" rx="1" fill="#FFF4E6"/><rect x="9.5" y="21.8" width="19" height="1.2" rx="1" fill="rgba(255,255,255,.35)"/><rect x="10" y="17.2" width="18" height="4.4" rx="1" fill="#FFE3C2"/><rect x="10" y="17.2" width="18" height="1.2" rx="1" fill="rgba(255,255,255,.35)"/><rect x="10.5" y="12.6" width="16.5" height="4.4" rx="1" fill="#FFF4E6"/><rect x="10.5" y="12.6" width="16.5" height="1.2" rx="1" fill="rgba(255,255,255,.35)"/><rect x="16" y="5" width="16.5" height="4.4" rx="1" fill="#FFD60A"/><rect x="27" y="12.6" width="4.4" height="4.4" rx="1" fill="#FFF4E6" opacity=".7" transform="rotate(22 29 15)"/><path d="M14 7.2h-5M13 9.4h-3" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dstgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dstgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  snake:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dsnc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dsnb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ADE80"/><stop offset="1" stop-color="#15803D"/></linearGradient><linearGradient id="dsngl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dsngs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dsnc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dsnb)"/><rect x="4" y="4" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="10" y="4" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="16" y="4" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="22" y="4" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="28" y="4" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="4" y="10" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="10" y="10" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="16" y="10" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="22" y="10" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="28" y="10" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="4" y="16" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="10" y="16" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="16" y="16" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="22" y="16" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="28" y="16" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="4" y="22" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="10" y="22" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="16" y="22" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="22" y="22" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="28" y="22" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="4" y="28" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="10" y="28" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="16" y="28" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><rect x="22" y="28" width="6" height="6" rx="0" fill="rgba(255,255,255,.06)"/><rect x="28" y="28" width="6" height="6" rx="0" fill="rgba(0,0,0,.05)"/><path d="M7 28h10v-9h10v-8" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 28h10v-9h10v-8" fill="none" stroke="#D9F99D" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 3"/><circle cx="27" cy="10.4" r="3" fill="#FFFFFF"/><circle cx="26" cy="9.6" r="0.8" fill="#1E2233"/><circle cx="28.2" cy="9.6" r="0.8" fill="#1E2233"/><path d="M27 7v-2.4M27 4.6l-1 -1M27 4.6l1-1" fill="none" stroke="#E63946" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11" cy="12" r="2.6" fill="#E63946"/><path d="M11 9.4c.4-1.2 1.4-1.6 2.4-1.4" fill="none" stroke="#2F7D32" stroke-width=".8"/><circle cx="10.2" cy="11.2" r="0.6" fill="rgba(255,255,255,.7)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsngl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsngs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  hopper:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dhoc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dhob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4DA3FF"/><stop offset="1" stop-color="#BDE0FF"/></linearGradient><linearGradient id="dhogl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dhogs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dhoc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dhob)"/><image href="gi/8a29d6816e006e.webp?v=1" x="1" y="1" width="36" height="36"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dhogl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dhogs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  roadhop:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="drhc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="drhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6BCB77"/><stop offset="1" stop-color="#3FA046"/></linearGradient><linearGradient id="drhgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="drhgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#drhc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#drhg)"/><rect x="0" y="10" width="38" height="13" rx="0" fill="#3B3F4C"/><rect x="1" y="16.2" width="4" height="0.8" rx="0" fill="#FFFFFF"/><rect x="9" y="16.2" width="4" height="0.8" rx="0" fill="#FFFFFF"/><rect x="17" y="16.2" width="4" height="0.8" rx="0" fill="#FFFFFF"/><rect x="25" y="16.2" width="4" height="0.8" rx="0" fill="#FFFFFF"/><rect x="33" y="16.2" width="4" height="0.8" rx="0" fill="#FFFFFF"/><rect x="0" y="26" width="38" height="7" rx="0" fill="#4FA3E0"/><rect x="3" y="28.4" width="6" height="2.2" rx="1" fill="#8B5E34"/><rect x="17" y="28.4" width="6" height="2.2" rx="1" fill="#8B5E34"/><rect x="29" y="28.4" width="6" height="2.2" rx="1" fill="#8B5E34"/><rect x="4" y="11.6" width="9" height="5" rx="1.6" fill="#E63946"/><rect x="5.5" y="12.4" width="3" height="2" rx="0.4" fill="#BDE0FE"/><circle cx="6" cy="16.6" r="1" fill="#1E2233"/><circle cx="11" cy="16.6" r="1" fill="#1E2233"/><rect x="23" y="17.4" width="9" height="5" rx="1.6" fill="#FFD60A"/><circle cx="25" cy="22.4" r="1" fill="#1E2233"/><circle cx="30" cy="22.4" r="1" fill="#1E2233"/><path d="M19 2.6c-1.6 0-2.6 1.2-2.6 2.6s1 2.6 2.6 2.6 2.6-1.2 2.6-2.6-1-2.6-2.6-2.6z" fill="#FFFFFF"/><circle cx="18.2" cy="4.6" r="0.5" fill="#1E2233"/><circle cx="19.8" cy="4.6" r="0.5" fill="#1E2233"/><path d="M18.6 5.8h.8l-.4.7z" fill="#FF9F1C"/><rect x="17.6" y="1.6" width="2.8" height="1" rx="0.4" fill="#E63946"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drhgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#drhgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  piano:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dpic"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dpib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2F45"/><stop offset="1" stop-color="#0D0F18"/></linearGradient><linearGradient id="dpigl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dpigs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dpic)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dpib)"/><rect x="4.0" y="2" width="7.2" height="34" rx="1" fill="#FFFFFF"/><rect x="11.8" y="2" width="7.2" height="34" rx="1" fill="#FFFFFF"/><rect x="19.6" y="2" width="7.2" height="34" rx="1" fill="#FFFFFF"/><rect x="27.4" y="2" width="7.2" height="34" rx="1" fill="#FFFFFF"/><rect x="11.8" y="4" width="7.2" height="12" rx="1" fill="#1E2233"/><rect x="27.4" y="14" width="7.2" height="12" rx="1" fill="#1E2233"/><rect x="4" y="22" width="7.2" height="12" rx="1" fill="#1E2233"/><rect x="19.6" y="29" width="7.2" height="9" rx="1" fill="#1E2233"/><rect x="11.8" y="4" width="7.2" height="12" rx="1" fill="none" stroke="#FF2D87" stroke-width="1.2"/><path d="M14 2.6c1-1 1-2 2-2.6" fill="none" stroke="#FF7DB8" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 7v-4.4l3.4-.8v4.2" fill="none" stroke="#FFD60A" stroke-width=".9"/><circle cx="23.4" cy="7.2" r="1" fill="#FFD60A"/><circle cx="26.8" cy="6.4" r="1" fill="#FFD60A"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpigl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpigs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  flick:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dfkc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dfkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD6FF"/><stop offset="1" stop-color="#BDE9FF"/></linearGradient><linearGradient id="dfkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3BAE5C"/><stop offset="1" stop-color="#2B8A47"/></linearGradient><linearGradient id="dfkgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dfkgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dfkc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dfkb)"/><path d="M0 18h38v20H0z" fill="url(#dfkg)"/><rect x="0" y="20" width="38" height="2.6" rx="0" fill="rgba(255,255,255,.07)"/><rect x="0" y="25.2" width="38" height="2.6" rx="0" fill="rgba(255,255,255,.07)"/><rect x="0" y="30.4" width="38" height="2.6" rx="0" fill="rgba(255,255,255,.07)"/><rect x="7" y="6" width="24" height="12" rx="0" fill="none" stroke="#FFFFFF" stroke-width="1.4"/><path d="M9 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 6v12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8h24" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 10h24" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 12h24" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 14h24" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 16h24" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="16" y="11.6" width="6" height="6.4" rx="1.2" fill="#FF9F1C"/><circle cx="19" cy="10.4" r="1.6" fill="#FFE0B8"/><path d="M16 13l-3 -2M22 13l3-2" fill="none" stroke="#FF9F1C" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 31c4-6 9-11 12-19" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.2 1.6"/><circle cx="27" cy="10" r="2" fill="#FFFFFF"/><circle cx="14.2" cy="31" r="3.4" fill="#FFFFFF"/><path d="M14.2 29.2l1.4 1.1-.5 1.6h-1.8l-.5-1.6z" fill="#1E2233"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dfkgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dfkgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  skee: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dskc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dskb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7209B7"/><stop offset="1" stop-color="#3A0CA3"/></linearGradient><linearGradient id="dskr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9A35A"/><stop offset="1" stop-color="#E9C48C"/></linearGradient><linearGradient id="dskgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dskgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dskc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dskb)"/><rect x="4" y="2" width="30" height="20" rx="3" fill="#240046"/><circle cx="19" cy="12" r="8" fill="none" stroke="#FFD60A" stroke-width="1.3"/><circle cx="19" cy="12" r="5.4" fill="none" stroke="#FF7DB8" stroke-width="1.3"/><circle cx="19" cy="12" r="3" fill="none" stroke="#7FE3FF" stroke-width="1.3"/><circle cx="19" cy="12" r="1.2" fill="#FFFFFF"/><circle cx="7.4" cy="5.4" r="2" fill="#FF3B30"/><circle cx="30.6" cy="5.4" r="2" fill="#FF3B30"/><path d="M13 38l2.4-16h7.2L25 38z" fill="url(#dskr)"/><path d="M14.4 24h9.2" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.25 27h9.5" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.1 30h9.799999999999999" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.950000000000001 33h10.1" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.8 36h10.399999999999999" fill="none" stroke="rgba(122,74,38,.3)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="32" r="3.2" fill="#E9C48C"/><circle cx="18" cy="31" r="1" fill="rgba(255,255,255,.7)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dskgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dskgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  tilt: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dtlc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dtlb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C68B59"/><stop offset="1" stop-color="#7F4F24"/></linearGradient><linearGradient id="dtlgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dtlgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dtlc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dtlb)"/><rect x="4" y="4" width="30" height="30" rx="3" fill="#EDD5B8"/><path d="M4 13h17" fill="none" stroke="#7F4F24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 22h20" fill="none" stroke="#7F4F24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 4v9" fill="none" stroke="#7F4F24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 22v12" fill="none" stroke="#7F4F24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 22v6" fill="none" stroke="#7F4F24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29" cy="9" r="3.2" fill="#2B1A0E"/><circle cx="29" cy="9" r="2" fill="#120A04"/><path d="M16 7.2l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.6-1.2.6.3-1.3-1-.9 1.3-.2z" fill="#FFD60A"/><path d="M30 26.8l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.6-1.2.6.3-1.3-1-.9 1.3-.2z" fill="#FFD60A"/><circle cx="8" cy="28.4" r="3.2" fill="#C0C4CE"/><circle cx="7" cy="27.4" r="1.1" fill="rgba(255,255,255,.9)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtlgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtlgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  memory:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dmec"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dmeb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8AB5"/><stop offset="1" stop-color="#C2255C"/></linearGradient><linearGradient id="dmegl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dmegs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dmec)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dmeb)"/><g transform="rotate(-10 10 13)"><rect x="4" y="5" width="12" height="16" rx="2.4" fill="#2B2D42"/><rect x="5" y="6" width="10" height="14" rx="1.8" fill="none" stroke="#fff" stroke-width=".6"/><circle cx="7" cy="9" r="0.8" fill="#FF7AA8"/><circle cx="7" cy="13" r="0.8" fill="#FFD60A"/><circle cx="7" cy="17" r="0.8" fill="#FF7AA8"/><circle cx="10" cy="9" r="0.8" fill="#FFD60A"/><circle cx="10" cy="13" r="0.8" fill="#FF7AA8"/><circle cx="10" cy="17" r="0.8" fill="#FFD60A"/><circle cx="13" cy="9" r="0.8" fill="#FF7AA8"/><circle cx="13" cy="13" r="0.8" fill="#FFD60A"/><circle cx="13" cy="17" r="0.8" fill="#FF7AA8"/></g><g transform="rotate(9 26 20)"><rect x="20" y="11" width="12" height="16" rx="2.4" fill="#FFFFFF"/><circle cx="26" cy="19" r="4.2" fill="#E63946"/><path d="M26 13.6c.6 1 1.6 1.2 2.4.8" fill="none" stroke="#2F7D32" stroke-width="1"/><circle cx="24.6" cy="17.6" r="0.5" fill="#FFD6DA"/><circle cx="27" cy="19.6" r="0.5" fill="#FFD6DA"/></g><g transform="rotate(-4 13 28)"><rect x="7" y="20" width="12" height="16" rx="2.4" fill="#FFFFFF"/><circle cx="13" cy="28" r="4.2" fill="#E63946"/><path d="M13 22.6c.6 1 1.6 1.2 2.4.8" fill="none" stroke="#2F7D32" stroke-width="1"/></g><path d="M18 8c1-1.6 3-2 4.6-1" fill="none" stroke="#FFD60A" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dmegl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dmegs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  fish: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dfic"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dfib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4CC9F0"/><stop offset="1" stop-color="#0B5E8C"/></linearGradient><linearGradient id="dfigl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dfigs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dfic)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dfib)"/><circle cx="30" cy="8" r="1.4" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".7"/><circle cx="33" cy="13" r="0.9" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".7"/><circle cx="27" cy="4" r="0.8" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".7"/><path d="M5 20c5-8 15-8 21 0-6 8-16 8-21 0z" fill="#FF9F1C"/><path d="M25 20l8-6v12z" fill="#FF9F1C"/><path d="M11 16c2-2 6-2.6 9-1.4" fill="none" stroke="#FFD166" stroke-width="1.2" stroke-linecap="round"/><circle cx="10.6" cy="19" r="1.6" fill="#FFFFFF"/><circle cx="11" cy="19" r="0.9" fill="#1E2233"/><path d="M15 16.6c1 2.2 1 4.6 0 6.8" fill="none" stroke="#E07A00" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(14 24 28)"><rect x="19" y="24" width="10" height="13" rx="1.6" fill="#FFFFFF"/><path d="M20.284 26.108Q20.32 26.116 20.416 26.119999999999997Q20.512 26.124 20.636 26.125999999999998Q20.759999999999998 26.128 20.88 26.128H22.168V26.212Q22.092 26.375999999999998 21.973999999999997 26.578Q21.855999999999998 26.78 21.735999999999997 27.018Q21.616 27.256 21.536 27.53Q21.456 27.804 21.456 28.112Q21.456 28.112 21.462 28.18Q21.468 28.247999999999998 21.472 28.326Q21.476 28.404 21.476 28.439999999999998Q21.476 28.567999999999998 21.39 28.68Q21.304 28.791999999999998 21.112 28.791999999999998Q20.928 28.791999999999998 20.838 28.671999999999997Q20.747999999999998 28.552 20.747999999999998 28.355999999999998Q20.747999999999998 28.168 20.833999999999996 27.976Q20.919999999999998 27.784 21.06 27.592Q21.2 27.4 21.357999999999997 27.217999999999996Q21.516 27.035999999999998 21.665999999999997 26.872Q21.816 26.708 21.916 26.572L21.84 26.716H20.66Q20.496 26.716 20.451999999999998 26.752000000000002Q20.407999999999998 26.788 20.392 26.88H20.3Q20.3 26.576 20.296 26.406Q20.291999999999998 26.236 20.284 26.108Z" fill="#1E2233"/><path d="M24 29.799999999999997c1.2 1.1 2.4 1.9 2.4 3.1c0 0.9 -0.7 1.5 -1.5 1.5c-0.4 0 -0.7 -0.2 -0.8 -0.4l0.3 1.3h-0.8l0.3 -1.3c-0.1 0.2 -0.4 0.4 -0.8 0.4c-0.8 0 -1.5 -0.6 -1.5 -1.5c0 -1.2 1.2 -2 2.4 -3.1z" fill="#1E2233"/></g></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dfigl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dfigs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  derby:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="ddec"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="ddes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B2545"/><stop offset="1" stop-color="#1F4E8C"/></linearGradient><linearGradient id="ddeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3BAE5C"/><stop offset="1" stop-color="#1E6B3A"/></linearGradient><linearGradient id="ddegl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="ddegs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#ddec)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#ddes)"/><circle cx="5" cy="5" r="0.5" fill="#FFFFFF"/><circle cx="12" cy="3" r="0.5" fill="#FFFFFF"/><circle cx="31" cy="6" r="0.5" fill="#FFFFFF"/><circle cx="26" cy="3" r="0.5" fill="#FFFFFF"/><path d="M0 16h38v6H0z" fill="#1B3A5C"/><rect x="4" y="12" width="1.4" height="4" rx="0" fill="#E9ECEF"/><rect x="12" y="12" width="1.4" height="4" rx="0" fill="#E9ECEF"/><rect x="26" y="12" width="1.4" height="4" rx="0" fill="#E9ECEF"/><rect x="34" y="12" width="1.4" height="4" rx="0" fill="#E9ECEF"/><circle cx="4.7" cy="11.4" r="1.6" fill="#FFF6C9"/><circle cx="12.7" cy="11.4" r="1.6" fill="#FFF6C9"/><circle cx="26.7" cy="11.4" r="1.6" fill="#FFF6C9"/><circle cx="34.7" cy="11.4" r="1.6" fill="#FFF6C9"/><path d="M0 22h38v16H0z" fill="url(#ddeg)"/><path d="M19 22l15 16H4z" fill="#C9A35A"/><path d="M19 30l2.2 2.2-2.2 2.2-2.2-2.2z" fill="#FFFFFF"/><path d="M21 13c4-4 7-4 10-2" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.3"/><circle cx="31" cy="11" r="1.8" fill="#FFFFFF"/><path d="M30.2 10.2c.6.4.8 1.2.6 1.8" fill="none" stroke="#E63946" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(-40 15 27)"><rect x="14" y="17" width="2.2" height="13" rx="1" fill="#E8C07D"/><rect x="13.6" y="28" width="3" height="3" rx="1" fill="#8A5A33"/></g></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddegl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddegs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  qb: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dqbc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dqbb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4F8F3A"/><stop offset="1" stop-color="#2D5A27"/></linearGradient><linearGradient id="dqbgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dqbgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dqbc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dqbb)"/><rect x="0" y="6" width="38" height="0.6" rx="0" fill="rgba(255,255,255,.55)"/><rect x="0" y="14" width="38" height="0.6" rx="0" fill="rgba(255,255,255,.55)"/><rect x="0" y="22" width="38" height="0.6" rx="0" fill="rgba(255,255,255,.55)"/><rect x="0" y="30" width="38" height="0.6" rx="0" fill="rgba(255,255,255,.55)"/><rect x="3" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="3" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="3" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="3" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="7" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="7" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="7" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="7" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="11" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="11" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="11" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="11" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="15" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="15" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="15" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="15" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="19" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="19" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="19" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="19" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="23" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="23" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="23" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="23" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="27" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="27" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="27" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="27" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="31" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="31" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="31" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="31" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="35" y="9.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="35" y="17.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="35" y="25.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="35" y="33.6" width="0.5" height="1.6" rx="0" fill="rgba(255,255,255,.4)"/><rect x="0" y="0" width="38" height="4.6" rx="0" fill="#BC4749"/><path d="M8 30C12 14 22 8 30 9" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.2 1.6"/><ellipse cx="22" cy="16" rx="6" ry="3.6" fill="#8B4513" transform="rotate(-30 22 16)"/><path d="M19.4 17.2l5.2-2.8" fill="none" stroke="#FFFFFF" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.6 15.4l.7 1.2M22 14.6l.7 1.2M23.4 13.8l.7 1.2" fill="none" stroke="#FFFFFF" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.6 19.4c1.4-2.6 3.2-4.6 6-6" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".8" stroke-linecap="round"/><circle cx="30" cy="9" r="2.4" fill="#FFD60A" opacity=".9"/><rect x="29" y="10.6" width="2" height="4" rx="0.8" fill="#FFD60A"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dqbgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dqbgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  soccer:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dsoc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dsob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CD45C"/><stop offset="1" stop-color="#1E7A1E"/></linearGradient><linearGradient id="dsogl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dsogs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dsoc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dsob)"/><rect x="0" y="2" width="38" height="4" rx="0" fill="rgba(255,255,255,.06)"/><rect x="0" y="10" width="38" height="4" rx="0" fill="rgba(255,255,255,.06)"/><rect x="0" y="18" width="38" height="4" rx="0" fill="rgba(255,255,255,.06)"/><rect x="0" y="26" width="38" height="4" rx="0" fill="rgba(255,255,255,.06)"/><rect x="0" y="34" width="38" height="4" rx="0" fill="rgba(255,255,255,.06)"/><rect x="6" y="4" width="26" height="11" rx="0" fill="none" stroke="#FFFFFF" stroke-width="1.4"/><path d="M8.0 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.0 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.0 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.5 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M23.0 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M25.5 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.0 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M30.5 4l-1 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="4" y="15" width="30" height="8" rx="0" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".7"/><circle cx="19" cy="27" r="6" fill="#FFFFFF"/><path d="M19 23.4l2.6 1.9-1 3.1h-3.2l-1-3.1z" fill="#1E2233"/><path d="M13.2 26.4l2.2-.6.4 2.4-2 1.6M24.8 26.4l-2.2-.6-.4 2.4 2 1.6M17 32.6l.6-1.6h2.8l.6 1.6" fill="none" stroke="#1E2233" stroke-width=".8"/><path d="M10 33c2-1 3-1 5-.4M27 33c-2-1-3-1-5-.4" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsogl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dsogs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  kart: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dkac"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dkab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB347"/><stop offset="1" stop-color="#F77F00"/></linearGradient><linearGradient id="dkagl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dkags" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dkac)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dkab)"/><path d="M10 -2c-8 14 8 22 0 42h18c8-20-8-28 0-42z" fill="#4A4E5A"/><path d="M10 -2c-8 14 8 22 0 42" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M28 -2c-8 14 8 22 0 42" fill="none" stroke="#E63946" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M19 2c-4 9 4 14 0 22" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 2"/><rect x="13" y="22" width="12" height="12" rx="3.6" fill="#FF2D87"/><rect x="11" y="23" width="3" height="4.6" rx="1" fill="#1E2233"/><rect x="24" y="23" width="3" height="4.6" rx="1" fill="#1E2233"/><rect x="11" y="30" width="3" height="4.6" rx="1" fill="#1E2233"/><rect x="24" y="30" width="3" height="4.6" rx="1" fill="#1E2233"/><rect x="15.4" y="24" width="7.2" height="4" rx="1.6" fill="#FFD6E7"/><circle cx="19" cy="30" r="2" fill="#1E2233"/><path d="M16 34.6c1 2.4 5 2.4 6 0" fill="none" stroke="#FFD60A" stroke-width="1.4" stroke-linecap="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dkagl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dkags)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  tennis:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dtec"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dteb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3AB0A0"/><stop offset="1" stop-color="#1A6F6A"/></linearGradient><linearGradient id="dtegl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dtegs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dtec)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dteb)"/><path d="M9 6h20l7 30H2z" fill="#3E9B4F"/><path d="M9 6h20l7 30H2zM19 6v30M5.3 21h27.4M7 12.6h24" fill="none" stroke="#FFFFFF" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="2.6" y="20" width="32.8" height="2.4" rx="0.4" fill="rgba(255,255,255,.75)"/><path d="M4 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 20v2.4" fill="none" stroke="rgba(30,34,51,.3)" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="11" r="2.4" fill="#E9FF70"/><path d="M24.6 9.6c1 .6 1.6 1.8 1.4 2.8M27.4 12.4c-1-.6-1.6-1.8-1.4-2.8" fill="none" stroke="#FFFFFF" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 30c3-6 7-12 11-17" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.3"/><g transform="rotate(-30 10 28)"><ellipse cx="10" cy="26" rx="3.6" ry="4.6" fill="none" stroke="#FF2D87" stroke-width="1.4"/><path d="M7 26h6M10 22v8" fill="none" stroke="rgba(255,45,135,.4)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="9.3" y="30.4" width="1.4" height="5" rx="0.6" fill="#1E2233"/></g></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtegl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dtegs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  boxing:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dbxc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><radialGradient id="dbxb" cx="0.5" cy="0.3" r="0.8"><stop offset="0" stop-color="#E5383B"/><stop offset="1" stop-color="#6A040F"/></radialGradient><linearGradient id="dbxgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dbxgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dbxc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dbxb)"/><path d="M0 8h38" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 12h38" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 16h38" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="0" y="28" width="38" height="10" rx="0" fill="#9D0208"/><path d="M6 20c0-5 3-8 7-8h3c3 0 5 2 5 5v5c0 3-2 5-5 5h-4c-3.4 0-6-3-6-7z" fill="#E63946"/><rect x="9" y="25" width="9" height="5" rx="1.4" fill="#FFFFFF"/><path d="M9 16c1-1.6 3-2.4 5-2" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.2" stroke-linecap="round"/><path d="M32 22c0-5-3-8-7-8h-3c-3 0-5 2-5 5v5c0 3 2 5 5 5h4c3.4 0 6-3 6-7z" fill="#1F6BFF" transform="translate(1 -6)"/><rect x="21" y="23" width="9" height="5" rx="1.4" fill="#FFFFFF" transform="translate(1 -6)"/><path d="M20 12l1.4-3 1 3 3-.6-2 2.4 2.4 1.6-3 .2-.2 3-1.8-2.4-2.4 1.8.6-2.8-2.8-1.2 3-.6z" fill="#FFD60A"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbxgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dbxgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  cornhole:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dcoc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dcos" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset="1" stop-color="#D9F1FF"/></linearGradient><linearGradient id="dcob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C48C"/><stop offset="1" stop-color="#C9A06A"/></linearGradient><linearGradient id="dcogl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dcogs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dcoc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dcos)"/><path d="M0 14c6-3 12-1 19-2s13-2 19 0v26H0z" fill="#5CB85C"/><path d="M12 34l4-22h6l4 22z" fill="url(#dcob)"/><rect x="13.6" y="30" width="10.8" height="2" rx="0" fill="#FF2D87"/><ellipse cx="19" cy="16.6" rx="2.4" ry="1.3" fill="#2A1A0C"/><rect x="15" y="22" width="6" height="4" rx="1.4" fill="#1F6BFF" transform="rotate(-8 18 24)"/><path d="M16 22.6h4" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".6 .6"/><path d="M33 30C30 16 24 12 20 14" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.4"/><rect x="29" y="26" width="6" height="4" rx="1.4" fill="#FF2D87" transform="rotate(20 32 28)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dcogl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dcogs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  pool: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dpoc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><radialGradient id="dpob" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#1FA463"/><stop offset="1" stop-color="#0B5132"/></radialGradient><linearGradient id="dpogl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dpogs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dpoc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dpob)"/><rect x="0" y="0" width="38" height="4" rx="0" fill="#5A3519"/><rect x="0" y="34" width="38" height="4" rx="0" fill="#5A3519"/><circle cx="3" cy="3" r="2.6" fill="#0B0C12"/><circle cx="35" cy="3" r="2.6" fill="#0B0C12"/><circle cx="3" cy="35" r="2.6" fill="#0B0C12"/><circle cx="35" cy="35" r="2.6" fill="#0B0C12"/><circle cx="19" cy="18" r="7.4" fill="#111114"/><circle cx="16.6" cy="15.4" r="1.6" fill="rgba(255,255,255,.35)"/><circle cx="19" cy="18" r="3.8" fill="#FFFFFF"/><path d="M19.0027 20.0594Q18.5761 20.0594 18.260199999999998 19.913600000000002Q17.9443 19.7678 17.7715 19.514000000000003Q17.5987 19.2602 17.5987 18.9308Q17.5987 18.6554 17.704 18.433999999999997Q17.8093 18.2126 18.000999999999998 18.069499999999998Q18.1927 17.9264 18.4411 17.8778L18.4249 18.056Q18.2089 18.0128 18.057699999999997 17.880499999999998Q17.906499999999998 17.7482 17.825499999999998 17.5565Q17.7445 17.3648 17.7445 17.1596Q17.7445 16.8518 17.903799999999997 16.6142Q18.0631 16.3766 18.3466 16.2416Q18.6301 16.1066 19.0027 16.1066Q19.3753 16.1066 19.656100000000002 16.2416Q19.9369 16.3766 20.0962 16.6142Q20.255499999999998 16.8518 20.255499999999998 17.1596Q20.255499999999998 17.3648 20.1745 17.5565Q20.0935 17.7482 19.9423 17.880499999999998Q19.7911 18.0128 19.5751 18.056L19.5535 17.8778Q19.807299999999998 17.9264 19.999 18.069499999999998Q20.1907 18.2126 20.296 18.433999999999997Q20.4013 18.6554 20.4013 18.9308Q20.4013 19.2602 20.228499999999997 19.514000000000003Q20.055699999999998 19.7678 19.7398 19.913600000000002Q19.4239 20.0594 19.0027 20.0594ZM19.0027 19.2548Q19.1431 19.2548 19.2538 19.1954Q19.3645 19.136 19.4266 19.0307Q19.488699999999998 18.9254 19.488699999999998 18.790399999999998Q19.488699999999998 18.6554 19.4266 18.552799999999998Q19.3645 18.4502 19.2538 18.3881Q19.1431 18.326 19.0027 18.326Q18.8569 18.326 18.7489 18.3881Q18.6409 18.4502 18.576099999999997 18.552799999999998Q18.5113 18.6554 18.5113 18.790399999999998Q18.5113 18.9254 18.576099999999997 19.0307Q18.6409 19.136 18.7489 19.1954Q18.8569 19.2548 19.0027 19.2548ZM19.0027 17.6402Q19.1647 17.6402 19.27 17.537599999999998Q19.3753 17.435 19.3753 17.273Q19.3753 17.1056 19.27 16.9976Q19.1647 16.8896 19.0027 16.8896Q18.8353 16.8896 18.73 16.9949Q18.6247 17.1002 18.6247 17.2622Q18.6247 17.4242 18.73 17.5322Q18.8353 17.6402 19.0027 17.6402Z" fill="#111114"/><circle cx="9" cy="29" r="2.6" fill="#FFFFFF"/><path d="M11.4 27.6l20 -11" fill="none" stroke="#E9C48C" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 18.4l4 -2.2" fill="none" stroke="#7A4A26" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpogl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dpogs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  golf: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dgoc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dgob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset="1" stop-color="#CFEFFF"/></linearGradient><linearGradient id="dgogl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dgogs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dgoc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dgob)"/><path d="M0 18c8-5 18-6 38-2v22H0z" fill="#4CC35E"/><path d="M0 26c10-4 22-4 38 0v12H0z" fill="#3AA34C"/><ellipse cx="22" cy="23" rx="10" ry="3.4" fill="#6CD97A"/><ellipse cx="22" cy="23" rx="1.8" ry=".8" fill="#1E2233"/><path d="M22 23V6" fill="none" stroke="#FFFFFF" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 6l8 3-8 3z" fill="#E63946"/><circle cx="11" cy="31" r="2" fill="#FFFFFF"/><circle cx="10.4" cy="30.4" r="0.5" fill="#D9DEE5"/><path d="M12.6 30c3-3 6-5 8.6-6.4" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.3"/><circle cx="7" cy="9" r="2.6" fill="#FFF3CF"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dgogl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dgogs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  hoops:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dhpc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dhpb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#C2410C"/></linearGradient><linearGradient id="dhpgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dhpgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dhpc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dhpb)"/><rect x="8" y="4" width="22" height="15" rx="2" fill="#FFFFFF"/><rect x="14" y="9" width="10" height="7" rx="0" fill="none" stroke="#E63946" stroke-width="1.2"/><ellipse cx="19" cy="19.4" rx="6" ry="1.6" fill="none" stroke="#E63946" stroke-width="1.6"/><path d="M13.4 20l2 7M24.6 20l-2 7M17 20.4l.6 6.6M21 20.4l-.6 6.6M14.2 23h9.6M15 25.6h8" fill="none" stroke="#FFFFFF" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="29" r="4.6" fill="#F26B1D"/><path d="M23.4 29h9.2M28 24.4v9.2" fill="none" stroke="#1E2233" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24.6 26c1.4 1 2 2.6 2 4.6M31.4 26c-1.4 1-2 2.6-2 4.6" fill="none" stroke="#1E2233" stroke-width=".6"/><circle cx="26.6" cy="27.4" r="0.9" fill="rgba(255,255,255,.4)"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dhpgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dhpgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  archery:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="darc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="darb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC8E3"/><stop offset="1" stop-color="#D4F1F9"/></linearGradient><linearGradient id="dargl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dargs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#darc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#darb)"/><path d="M0 26c8-3 16-2 38 0v12H0z" fill="#4F9A3A"/><rect x="14" y="22" width="2" height="10" rx="0" fill="#8A5A33"/><rect x="22" y="22" width="2" height="10" rx="0" fill="#8A5A33"/><circle cx="19" cy="16" r="10" fill="#FFFFFF"/><circle cx="19" cy="16" r="8" fill="#E63946"/><circle cx="19" cy="16" r="6" fill="#FFFFFF"/><circle cx="19" cy="16" r="4" fill="#E63946"/><circle cx="19" cy="16" r="2" fill="#FFD60A"/><path d="M20 15L33 4" fill="none" stroke="#5A3519" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 4l-3.4.6 2.8 2.4z" fill="#E63946"/><path d="M30.4 6.8l2.4-.4-1 2.2zM29 8l2.4-.4-1 2.2z" fill="#FFFFFF"/><circle cx="20" cy="15" r="1" fill="#1E2233"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dargl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dargs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  ws: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dwsc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dwsb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20C997"/><stop offset="1" stop-color="#0B7A65"/></linearGradient><linearGradient id="dwsgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dwsgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dwsc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dwsb)"/><rect x="4" y="4" width="30" height="30" rx="3" fill="#FFFDF7"/><path d="M8.592500000000001 10.665Q8.182500000000001 10.665 7.8375 10.524999999999999Q7.492500000000001 10.385 7.235 10.135Q6.9775 9.885 6.835 9.5475Q6.6925 9.209999999999999 6.6925 8.82Q6.6925 8.43 6.8325 8.0975Q6.9725 7.765 7.2275 7.515Q7.4825 7.265 7.8275 7.1274999999999995Q8.1725 6.99 8.5825 6.99Q8.9925 6.99 9.3375 7.1274999999999995Q9.682500000000001 7.265 9.9375 7.515Q10.1925 7.765 10.335 8.1Q10.477500000000001 8.434999999999999 10.477500000000001 8.825Q10.477500000000001 9.215 10.335 9.55Q10.1925 9.885 9.9375 10.1375Q9.682500000000001 10.389999999999999 9.34 10.5275Q8.9975 10.665 8.592500000000001 10.665ZM10.1525 10.905 8.4625 9.215 8.9625 8.719999999999999 10.6475 10.405ZM8.5825 9.865Q8.8825 9.865 9.1025 9.735Q9.3225 9.605 9.442499999999999 9.370000000000001Q9.5625 9.135 9.5625 8.82Q9.5625 8.59 9.495000000000001 8.399999999999999Q9.4275 8.209999999999999 9.2975 8.0725Q9.1675 7.935 8.9875 7.859999999999999Q8.807500000000001 7.785 8.5825 7.785Q8.2875 7.785 8.065 7.9125Q7.8425 8.04 7.7225 8.274999999999999Q7.6025 8.51 7.6025 8.82Q7.6025 9.059999999999999 7.672499999999999 9.2525Q7.7425 9.445 7.87 9.5825Q7.9975000000000005 9.719999999999999 8.18 9.7925Q8.3625 9.865 8.5825 9.865Z" fill="#2F3D63"/><path d="M14.159999999999998 10.6 13.034999999999998 7.055H13.919999999999998L14.729999999999999 9.785H14.344999999999999L15.145 7.055H15.86L16.66 9.785H16.279999999999998L17.09 7.055H17.97L16.84 10.6H16.119999999999997L15.319999999999999 7.875H15.68L14.884999999999998 10.6Z" fill="#2F3D63"/><path d="M21.1475 10.6V7.055H22.0425V10.6ZM21.857499999999998 10.6V9.844999999999999H23.7775V10.6ZM21.857499999999998 9.16V8.424999999999999H23.5975V9.16ZM21.857499999999998 7.81V7.055H23.7475V7.81Z" fill="#2F3D63"/><path d="M28.667500000000004 9.165V8.524999999999999H29.342500000000005Q29.562500000000007 8.524999999999999 29.680000000000007 8.417499999999999Q29.797500000000007 8.309999999999999 29.797500000000007 8.125Q29.797500000000007 7.944999999999999 29.680000000000007 7.8325Q29.562500000000007 7.72 29.342500000000005 7.72H28.667500000000004V7.055H29.467500000000005Q29.827500000000004 7.055 30.100000000000005 7.1899999999999995Q30.372500000000006 7.324999999999999 30.527500000000003 7.56Q30.682500000000005 7.795 30.682500000000005 8.11Q30.682500000000005 8.424999999999999 30.525000000000006 8.6625Q30.367500000000007 8.9 30.087500000000006 9.032499999999999Q29.807500000000005 9.165 29.432500000000005 9.165ZM27.957500000000007 10.6V7.055H28.852500000000006V10.6ZM29.877500000000005 10.6 28.847500000000004 9.08 29.652500000000007 8.885 30.912500000000005 10.6Z" fill="#2F3D63"/><path d="M7.41 17.6V14.055000000000001H8.305V17.6ZM8.12 16.275000000000002V15.520000000000001H9.875V16.275000000000002ZM8.12 14.810000000000002V14.055000000000001H9.955V14.810000000000002Z" fill="#2F3D63"/><path d="M15.505 17.655Q15.055 17.655 14.7125 17.4675Q14.370000000000001 17.28 14.18 16.945Q13.99 16.610000000000003 13.99 16.185000000000002V14.055000000000001H14.88V16.25Q14.88 16.44 14.9625 16.5775Q15.045 16.715 15.1875 16.7875Q15.33 16.860000000000003 15.505 16.860000000000003Q15.685 16.860000000000003 15.82 16.7875Q15.955 16.715 16.035 16.58Q16.115000000000002 16.445 16.115000000000002 16.255000000000003V14.055000000000001H17.015V16.19Q17.015 16.615000000000002 16.825000000000003 16.9475Q16.635 17.28 16.2975 17.4675Q15.96 17.655 15.505 17.655Z" fill="#2F3D63"/><path d="M20.845 17.6V14.055000000000001H21.47L21.74 14.780000000000001V17.6ZM23.29 17.6 21.22 14.970000000000002 21.47 14.055000000000001 23.544999999999998 16.685000000000002ZM23.29 17.6 23.06 16.855V14.055000000000001H23.955V17.6Z" fill="#2F3D63"/><path d="M29.235000000000007 17.655Q28.790000000000006 17.655 28.462500000000006 17.520000000000003Q28.135000000000005 17.385 27.865000000000006 17.095000000000002L28.430000000000007 16.525000000000002Q28.615000000000006 16.720000000000002 28.825000000000006 16.8225Q29.035000000000007 16.925 29.300000000000004 16.925Q29.525000000000006 16.925 29.647500000000008 16.847500000000004Q29.770000000000007 16.770000000000003 29.770000000000007 16.635Q29.770000000000007 16.51 29.680000000000007 16.427500000000002Q29.590000000000007 16.345000000000002 29.442500000000006 16.282500000000002Q29.295000000000005 16.220000000000002 29.117500000000007 16.1625Q28.940000000000005 16.105 28.762500000000003 16.0225Q28.585000000000004 15.940000000000001 28.437500000000007 15.82Q28.290000000000006 15.700000000000001 28.200000000000006 15.520000000000001Q28.110000000000007 15.340000000000002 28.110000000000007 15.075000000000001Q28.110000000000007 14.735000000000001 28.272500000000008 14.495000000000001Q28.435000000000006 14.255 28.72500000000001 14.125Q29.015000000000008 13.995000000000001 29.400000000000006 13.995000000000001Q29.785000000000007 13.995000000000001 30.110000000000007 14.125Q30.435000000000006 14.255 30.645000000000007 14.485000000000001L30.075000000000006 15.05Q29.915000000000006 14.89 29.750000000000007 14.81Q29.585000000000004 14.73 29.390000000000008 14.73Q29.205000000000005 14.73 29.100000000000005 14.795000000000002Q28.995000000000005 14.860000000000001 28.995000000000005 14.98Q28.995000000000005 15.100000000000001 29.085000000000004 15.175Q29.175000000000004 15.250000000000002 29.322500000000005 15.307500000000001Q29.470000000000006 15.365000000000002 29.647500000000008 15.425Q29.825000000000006 15.485000000000001 30.000000000000007 15.565000000000001Q30.175000000000004 15.645000000000001 30.322500000000005 15.770000000000001Q30.470000000000006 15.895000000000001 30.560000000000006 16.085Q30.650000000000006 16.275000000000002 30.650000000000006 16.545Q30.650000000000006 17.075000000000003 30.277500000000003 17.365000000000002Q29.905000000000005 17.655 29.235000000000007 17.655Z" fill="#2F3D63"/><path d="M7.197499999999999 23.98 8.907499999999999 21.675H9.987499999999999L8.2775 23.98ZM7.197499999999999 24.6V23.98L7.732499999999999 23.85H9.9475V24.6ZM7.2875 21.805V21.055H9.987499999999999V21.675L9.4475 21.805Z" fill="#2F3D63"/><path d="M13.7 24.6 15.075 21.055H15.94L17.3 24.6H16.365L15.34 21.62H15.665L14.615 24.6ZM14.535 23.98V23.270000000000003H16.49V23.98Z" fill="#2F3D63"/><path d="M21.824999999999996 23.330000000000002V22.665000000000003H22.525Q22.654999999999998 22.665000000000003 22.762499999999996 22.612500000000004Q22.869999999999997 22.560000000000002 22.934999999999995 22.455000000000002Q22.999999999999996 22.35 22.999999999999996 22.195Q22.999999999999996 22.040000000000003 22.934999999999995 21.932500000000005Q22.869999999999997 21.825000000000003 22.762499999999996 21.7725Q22.654999999999998 21.720000000000002 22.525 21.720000000000002H21.824999999999996V21.055H22.679999999999996Q23.019999999999996 21.055 23.294999999999995 21.192500000000003Q23.569999999999997 21.330000000000002 23.729999999999997 21.582500000000003Q23.889999999999997 21.835 23.889999999999997 22.195Q23.889999999999997 22.545 23.729999999999997 22.802500000000002Q23.569999999999997 23.060000000000002 23.294999999999995 23.195Q23.019999999999996 23.330000000000002 22.679999999999996 23.330000000000002ZM21.115 24.6V21.055H22.009999999999998V24.6Z" fill="#2F3D63"/><path d="M28.852500000000006 24.6V21.080000000000002H29.747500000000006V24.6ZM27.767500000000005 21.825000000000003V21.055H30.832500000000007V21.825000000000003Z" fill="#2F3D63"/><path d="M7.4975 31.6V28.055H8.392499999999998V31.6ZM8.2075 31.6V30.830000000000002H9.917499999999999V31.6Z" fill="#2F3D63"/><path d="M15.509999999999998 31.665000000000003Q15.1 31.665000000000003 14.754999999999999 31.525000000000002Q14.409999999999998 31.385 14.1525 31.135Q13.895 30.885 13.75 30.5475Q13.604999999999999 30.21 13.604999999999999 29.82Q13.604999999999999 29.43 13.747499999999999 29.0975Q13.889999999999999 28.765 14.145 28.515Q14.399999999999999 28.265 14.745 28.1275Q15.09 27.990000000000002 15.5 27.990000000000002Q15.909999999999998 27.990000000000002 16.255 28.1275Q16.599999999999998 28.265 16.854999999999997 28.515Q17.11 28.765 17.252499999999998 29.1Q17.395 29.435000000000002 17.395 29.825000000000003Q17.395 30.215 17.252499999999998 30.55Q17.11 30.885 16.854999999999997 31.137500000000003Q16.599999999999998 31.39 16.2575 31.527500000000003Q15.915 31.665000000000003 15.509999999999998 31.665000000000003ZM15.5 30.865000000000002Q15.799999999999999 30.865000000000002 16.02 30.735Q16.24 30.605 16.36 30.37Q16.48 30.135 16.48 29.82Q16.48 29.59 16.4125 29.4Q16.345 29.21 16.215 29.0725Q16.085 28.935000000000002 15.905 28.86Q15.724999999999998 28.785 15.5 28.785Q15.2 28.785 14.979999999999999 28.9125Q14.759999999999998 29.040000000000003 14.639999999999999 29.275000000000002Q14.52 29.51 14.52 29.82Q14.52 30.060000000000002 14.587499999999999 30.2525Q14.655 30.445 14.785 30.582500000000003Q14.915 30.720000000000002 15.094999999999999 30.792500000000004Q15.274999999999999 30.865000000000002 15.5 30.865000000000002Z" fill="#2F3D63"/><path d="M21.985 31.6 20.65 28.055H21.605L22.605 30.92H22.195L23.21 28.055H24.145L22.794999999999998 31.6Z" fill="#2F3D63"/><path d="M28.047500000000007 31.6V28.055H28.942500000000006V31.6ZM28.757500000000004 31.6V30.845000000000002H30.677500000000006V31.6ZM28.757500000000004 30.16V29.425H30.497500000000006V30.16ZM28.757500000000004 28.810000000000002V28.055H30.647500000000004V28.810000000000002Z" fill="#2F3D63"/><rect x="5.4" y="14" width="27.6" height="6" rx="3" fill="rgba(255,214,10,.55)"/><rect x="18" y="5.2" width="6" height="27.6" rx="3" fill="rgba(255,79,139,.4)"/><circle cx="30" cy="30" r="5" fill="none" stroke="#2F3D63" stroke-width="1.6"/><path d="M33.6 33.6l3 3" fill="none" stroke="#2F3D63" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dwsgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dwsgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  xword:
    '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dxwc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dxwb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B6CFF"/><stop offset="1" stop-color="#2F3BB0"/></linearGradient><linearGradient id="dxwgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dxwgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dxwc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dxwb)"/><rect x="4.0" y="4.0" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="11.6" y="4.0" width="6.8" height="6.8" rx="1" fill="#1E2246"/><rect x="19.2" y="4.0" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="26.799999999999997" y="4.0" width="6.8" height="6.8" rx="1" fill="#1E2246"/><rect x="4.0" y="11.6" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="11.6" y="11.6" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="19.2" y="11.6" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="26.799999999999997" y="11.6" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="4.0" y="19.2" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="11.6" y="19.2" width="6.8" height="6.8" rx="1" fill="#1E2246"/><rect x="19.2" y="19.2" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="26.799999999999997" y="19.2" width="6.8" height="6.8" rx="1" fill="#1E2246"/><rect x="4.0" y="26.799999999999997" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="11.6" y="26.799999999999997" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="19.2" y="26.799999999999997" width="6.8" height="6.8" rx="1" fill="#FFFFFF"/><rect x="26.799999999999997" y="26.799999999999997" width="6.8" height="6.8" rx="1" fill="#1E2246"/><path d="M7.4504 17.252799999999997Q7.0616 17.252799999999997 6.732800000000001 17.120799999999996Q6.404000000000001 16.988799999999994 6.1568000000000005 16.748799999999996Q5.909600000000001 16.508799999999997 5.772800000000001 16.1896Q5.636000000000001 15.870399999999997 5.636000000000001 15.495999999999995Q5.636000000000001 15.116799999999996 5.777600000000001 14.797599999999996Q5.919200000000001 14.478399999999997 6.1736 14.240799999999997Q6.428000000000001 14.003199999999996 6.766400000000001 13.871199999999996Q7.104800000000001 13.739199999999997 7.4888 13.739199999999997Q7.944800000000001 13.739199999999997 8.314400000000001 13.899999999999997Q8.684000000000001 14.060799999999997 8.9144 14.343999999999996L8.3384 14.919999999999996Q8.165600000000001 14.713599999999996 7.959200000000001 14.610399999999995Q7.752800000000001 14.507199999999996 7.4792000000000005 14.507199999999996Q7.200800000000001 14.507199999999996 6.982400000000001 14.629599999999996Q6.764000000000001 14.751999999999995 6.634400000000001 14.972799999999996Q6.5048 15.193599999999996 6.5048 15.491199999999996Q6.5048 15.788799999999997 6.6272 16.014399999999995Q6.749600000000001 16.239999999999995 6.9632000000000005 16.364799999999995Q7.1768 16.489599999999996 7.4552000000000005 16.489599999999996Q7.733600000000001 16.489599999999996 7.928000000000001 16.383999999999993Q8.1224 16.278399999999994 8.2256 16.076799999999995Q8.328800000000001 15.875199999999996 8.328800000000001 15.596799999999996L8.909600000000001 15.971199999999996L7.3592 15.932799999999997V15.231999999999996H9.1928V15.361599999999996Q9.1928 15.971199999999996 8.972000000000001 16.393599999999996Q8.7512 16.815999999999995 8.36 17.034399999999998Q7.9688 17.252799999999997 7.4504 17.252799999999997Z" fill="#2F3BB0"/><path d="M13.272 17.199999999999996 14.592 13.796799999999996H15.4224L16.728 17.199999999999996H15.830400000000001L14.846400000000001 14.339199999999996H15.1584L14.150400000000001 17.199999999999996ZM14.0736 16.604799999999997V15.923199999999996H15.9504V16.604799999999997Z" fill="#2F3BB0"/><path d="M20.824 17.199999999999996V13.796799999999996H21.443200000000004L22.748800000000003 15.769599999999995H22.456000000000003L23.756800000000002 13.796799999999996H24.376V17.199999999999996H23.526400000000002V15.217599999999996L23.660800000000002 15.255999999999997L22.878400000000003 16.431999999999995H22.321600000000004L21.544000000000004 15.255999999999997L21.678400000000003 15.217599999999996V17.199999999999996Z" fill="#2F3BB0"/><path d="M28.997599999999995 17.199999999999996V13.796799999999996H29.856799999999996V17.199999999999996ZM29.679199999999994 17.199999999999996V16.475199999999997H31.522399999999998V17.199999999999996ZM29.679199999999994 15.817599999999995V15.111999999999997H31.349599999999995V15.817599999999995ZM29.679199999999994 14.521599999999996V13.796799999999996H31.493599999999997V14.521599999999996Z" fill="#2F3BB0"/><path d="M6.848000000000001 8.3808V7.7424H7.5200000000000005Q7.644800000000001 7.7424 7.748000000000001 7.692Q7.8512 7.6415999999999995 7.913600000000001 7.540799999999999Q7.976000000000001 7.4399999999999995 7.976000000000001 7.2912Q7.976000000000001 7.1424 7.913600000000001 7.0392Q7.8512 6.936 7.748000000000001 6.8856Q7.644800000000001 6.8352 7.5200000000000005 6.8352H6.848000000000001V6.1968H7.668800000000001Q7.9952000000000005 6.1968 8.2592 6.328799999999999Q8.523200000000001 6.4608 8.6768 6.7032Q8.830400000000001 6.9456 8.830400000000001 7.2912Q8.830400000000001 7.6272 8.6768 7.8744Q8.523200000000001 8.121599999999999 8.2592 8.2512Q7.9952000000000005 8.3808 7.668800000000001 8.3808ZM6.1664 9.6V6.1968H7.025600000000001V9.6Z" fill="#2F3BB0"/><path d="M6.341600000000001 24.799999999999997V21.3968H7.200800000000001V24.799999999999997ZM7.023200000000001 24.799999999999997V24.060799999999997H8.664800000000001V24.799999999999997Z" fill="#2F3BB0"/><path d="M7.0784 31.180799999999998 5.7776000000000005 28.9968H6.7616000000000005L7.7552 30.767999999999997H7.064000000000001L8.0576 28.9968H9.022400000000001L7.712000000000001 31.180799999999998ZM6.977600000000001 32.4V30.830399999999997H7.8368V32.4Z" fill="#2F3BB0"/><rect x="3.4" y="11" width="30.6" height="7.8" rx="1.4" fill="none" stroke="#FFD60A" stroke-width="1.3"/><path d="M5.1322 6.4V4.8402H5.521599999999999V6.4ZM4.8351999999999995 5.168V4.8402H5.4996V5.168Z" fill="#E0156F"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dxwgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dxwgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  hang: '<svg class="ico" viewBox="3.1 3.1 57.8 57.8" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="14" fill="#2F6B58"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 53H34M18 53V12H42M18 23L29 12" stroke="#F1C98C" stroke-width="4.4"/><path d="M42 13V19" stroke="#FF8FC0" stroke-width="3"/><circle cx="42" cy="25" r="6" stroke="#fff" stroke-width="3.4"/><path d="M42 31V43M42 34L35 39M42 34L49 39M42 43L36 51M42 43L48 51" stroke="#fff" stroke-width="3.4"/></g></svg>',
  ttt: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dttc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dttb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A91A8"/><stop offset="1" stop-color="#1B4F60"/></linearGradient><linearGradient id="dttgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dttgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dttc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dttb)"/><path d="M15 6v26M23 6v26M6 15h26M6 23h26" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 8l5 5M13 8l-5 5" fill="none" stroke="#FF2D87" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 17l4 4M21 17l-4 4" fill="none" stroke="#FF2D87" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 25l5 5M30 25l-5 5" fill="none" stroke="#FF2D87" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27.5" cy="10.5" r="2.6" fill="none" stroke="#7FB0FF" stroke-width="1.8"/><circle cx="10.5" cy="27.5" r="2.6" fill="none" stroke="#7FB0FF" stroke-width="1.8"/><path d="M7 7L31 31" fill="none" stroke="#FFD60A" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dttgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dttgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  uttt: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="dutc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="dutb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5262D6"/><stop offset="1" stop-color="#26307E"/></linearGradient><linearGradient id="dutgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="dutgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#dutc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#dutb)"/><rect x="4.0" y="4.0" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="14.4" y="4.0" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="24.8" y="4.0" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="4.0" y="14.4" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="14.4" y="14.4" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="24.8" y="14.4" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="4.0" y="24.8" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="14.4" y="24.8" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="24.8" y="24.8" width="9.4" height="9.4" rx="2" fill="rgba(255,255,255,.14)"/><rect x="4.0" y="4.0" width="9.4" height="9.4" rx="2" fill="#FF2D87"/><rect x="14.4" y="14.4" width="9.4" height="9.4" rx="2" fill="#FFD60A"/><rect x="24.8" y="24.8" width="9.4" height="9.4" rx="2" fill="#1F6BFF"/><rect x="24.8" y="4.0" width="9.4" height="9.4" rx="2" fill="#1F6BFF"/><path d="M14.4 14.4h9.4M17.6 14.4v9.4M20.8 14.4v9.4M14.4 17.6h9.4M14.4 20.8h9.4" fill="none" stroke="rgba(30,34,51,.35)" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.6 15.6l1 1M16.6 15.6l-1 1" fill="none" stroke="#1E2233" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19.2" cy="19.2" r="0.7" fill="none" stroke="#1E2233" stroke-width=".5"/><path d="M6 6l5 5M11 6l-5 5" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.3" cy="8.7" r="2.6" fill="none" stroke="#FFFFFF" stroke-width="1.3"/><circle cx="29.3" cy="29.3" r="2.6" fill="none" stroke="#FFFFFF" stroke-width="1.3"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dutgl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#dutgs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
  dots: '<svg class="ico" viewBox="0 0 38 38" aria-hidden="true"><defs><clipPath id="ddoc"><rect x="1" y="1" width="36" height="36" rx="9"/></clipPath><linearGradient id="ddob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3F58"/><stop offset="1" stop-color="#1A1D2B"/></linearGradient><linearGradient id="ddogl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="0.35" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="ddogs" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.16)"/></linearGradient></defs><g clip-path="url(#ddoc)"><rect x="0" y="0" width="38" height="38" rx="0" fill="url(#ddob)"/><rect x="7" y="7" width="8" height="8" rx="0.8" fill="#FF2D87" opacity=".85"/><rect x="15" y="15" width="8" height="8" rx="0.8" fill="#1F6BFF" opacity=".85"/><rect x="7" y="15" width="8" height="8" rx="0.8" fill="#FF2D87" opacity=".85"/><path d="M7 7h16M7 15h16M7 23h8M7 7v16M15 7v16M23 15v8M15 23h8" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 7v8" fill="none" stroke="#FFD60A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.6 1.4"/><circle cx="7" cy="7" r="1.6" fill="#FFFFFF"/><circle cx="15" cy="7" r="1.6" fill="#FFFFFF"/><circle cx="23" cy="7" r="1.6" fill="#FFFFFF"/><circle cx="31" cy="7" r="1.6" fill="#FFFFFF"/><circle cx="7" cy="15" r="1.6" fill="#FFFFFF"/><circle cx="15" cy="15" r="1.6" fill="#FFFFFF"/><circle cx="23" cy="15" r="1.6" fill="#FFFFFF"/><circle cx="31" cy="15" r="1.6" fill="#FFFFFF"/><circle cx="7" cy="23" r="1.6" fill="#FFFFFF"/><circle cx="15" cy="23" r="1.6" fill="#FFFFFF"/><circle cx="23" cy="23" r="1.6" fill="#FFFFFF"/><circle cx="31" cy="23" r="1.6" fill="#FFFFFF"/><circle cx="7" cy="31" r="1.6" fill="#FFFFFF"/><circle cx="15" cy="31" r="1.6" fill="#FFFFFF"/><circle cx="23" cy="31" r="1.6" fill="#FFFFFF"/><circle cx="31" cy="31" r="1.6" fill="#FFFFFF"/></g><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddogl)"/><rect x="1" y="1" width="36" height="36" rx="9" fill="url(#ddogs)"/><rect x="1.25" y="1.25" width="35.5" height="35.5" rx="8.8" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".5"/></svg>',
};
Object.assign(ICON, GN_ICONS_D);
try {
} catch (e) {
  report(e);
}
const CATS = [
  ['Classic board games', ['clue', 'race', 'life', 'trail', 'slides', 'battle', 'who', 'mtrain']],
  [
    'Party & skill',
    [
      'tanks',
      'knock',
      'paint',
      'paintrush',
      'simon',
      'dg',
      'bb',
      'pong',
      'hockey',
      'rps',
      'bubble',
      'ice',
      'surgeon',
      'bingo',
    ],
  ],
  [
    'Arcade',
    ['pinball', 'diner', 'dance', 'rock', 'stack', 'snake', 'hopper', 'roadhop', 'piano', 'flick', 'skee', 'tilt'],
  ],
  ['Cards', ['gin', 'memory', 'fish']],
  [
    'Sports',
    [
      'derby',
      'qb',
      'soccer',
      'kart',
      'tennis',
      'boxing',
      'cornhole',
      'pool',
      'golf',
      'bowl',
      'hoops',
      'cup',
      'archery',
    ],
  ],
  ['Words', ['ws', 'xword', 'hang', 'wordle']],
  ['Quick strategy', ['mancala', 'ttt', 'uttt', 'dots', 'c4']],
];
const ORDER = CATS.flatMap(c => c[1]);
const titleOf = k => esc(G[k].title);

/* home */
const CAT_TABS = [
  ['all', 'All'],
  ['board', 'Board'],
  ['party', 'Party'],
  ['sports', 'Sports'],
  ['words', 'Words'],
  ['quick', 'Quick'],
];
const catOf = n => (CATS.find(c => c[0] === n) || [0, []])[1];
const CAT_KEYS = {
  holiday: catOf('Holiday'),
  board: catOf('Classic board games'),
  party: [...catOf('Party & skill'), ...catOf('Arcade'), ...catOf('Cards')],
  sports: catOf('Sports'),
  words: catOf('Words'),
  quick: catOf('Quick strategy'),
};
let catSel = 'all';
try {
  catSel = localStorage.getItem('gn2-cat') || 'all';
} catch (e) {
  report(e);
}
if (!CAT_TABS.some(c => c[0] === catSel)) catSel = 'all';
/* per-phone "seen" map: game id -> updatedAt last seen here; anything newer (from the other phone) is New */
const SEEN = { m: null };
function seenSave() {
  try {
    localStorage.setItem('gn2-seen', JSON.stringify(SEEN.m));
  } catch (e) {
    report(e);
  }
}
function seenGet() {
  if (SEEN.m) return SEEN.m;
  let m = null;
  try {
    m = JSON.parse(localStorage.getItem('gn2-seen') || 'null');
  } catch (e) {
    report(e);
  }
  if (!m || typeof m !== 'object' || !m.ids || typeof m.ids !== 'object') m = { since: now(), ids: {} };
  SEEN.m = m;
  seenSave();
  return m;
}
function markSeen(g) {
  if (practice || !g) return;
  const m = seenGet(),
    u = g.updatedAt || 0;
  if ((m.ids[g.id] || 0) < u) {
    m.ids[g.id] = u;
    const ks = Object.keys(m.ids);
    if (ks.length > 150)
      ks.forEach(k => {
        if (!games.some(x => x.id === k)) delete m.ids[k];
      });
    seenSave();
  }
}
function isFresh(g) {
  if (practice || !me || !g) return false;
  const m = seenGet(),
    u = g.updatedAt || 0;
  return u > m.since && u > (m.ids[g.id] || 0);
}
const mmv = g => {
  try {
    return !!G[g.type].myMove(g);
  } catch (e) {
    return false;
  }
};
const livev = g => {
  try {
    return !!(G[g.type].live && G[g.type].live(g));
  } catch (e) {
    return false;
  }
};
const plur = s => String(s ?? '').replace(/\b1 ([a-z]*[a-rt-z])s\b/g, '1 $1');
function lineOf(g) {
  let s = '';
  try {
    s = G[g.type].sub(g);
  } catch (e) {
    report(e);
  }
  if (me && mmv(g)) {
    const o = nameOf(other(me));
    const L =
      g.last && g.last.by && g.last.by !== me && typeof g.last.msg === 'string'
        ? g.last.msg
        : typeof g.msg === 'string'
          ? g.msg
          : '';
    if (L && L.startsWith(o)) return L;
  }
  return plur(s);
}
function notices() {
  if (practice || !me) return [];
  const o = nameOf(other(me)),
    m = seenGet();
  return games
    .filter(g => G[g.type] && !g.archived && g.id !== route.id && isFresh(g))
    .map(g => {
      const t = G[g.type].title;
      if (g.status === 'done') {
        const w = g.winner;
        return {
          g,
          k: 'done',
          w: w === 'p1' || w === 'p2' ? w : 'tie',
          t:
            w === 'tie'
              ? `${t} ended in a tie`
              : w === me
                ? `You won ${t}!`
                : w
                  ? `${nameOf(w)} won ${t}`
                  : `${t} is over`,
        };
      }
      if (g.by && g.by !== me && !m.ids[g.id])
        return {
          g,
          k: g.rematchOf ? 'rematch' : 'new',
          t: g.rematchOf ? `${o} wants to play again: ${t}` : `${o} started ${t}`,
          b: g.rematchOf ? `${o} wants to play again` : null,
        };
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => NK[a.k] - NK[b.k] || (b.g.updatedAt || 0) - (a.g.updatedAt || 0));
}
const NK = { rematch: 0, done: 1, new: 2 };
function homeBadge() {
  try {
    return notices().length;
  } catch (e) {
    return 0;
  }
}
const ANN = new Set();
function shellNotify() {
  if (practice || !me) return;
  let ns = [];
  try {
    ns = notices();
  } catch (e) {
    return;
  }
  const nw = ns.filter(n => !ANN.has(n.g.id + n.k));
  nw.forEach(n => ANN.add(n.g.id + n.k));
  if (route.screen === 'game' && nw.length) {
    const n = nw[0],
      c = cur();
    if ((n.k === 'new' || n.k === 'rematch') && !(c && n.g.rematchOf === c.id)) {
      gnSentPop(n);
      return;
    }
    toast(c && n.g.rematchOf === c.id ? `${nameOf(n.g.by)} wants to play again. Tap Join.` : n.t);
  }
}
/* the result card's own button joins a rematch the other player already started */
window.__chresSync = o => {
  try {
    const b = (o || document).querySelector(o ? '[data-act=rematch]' : 'body>.chres [data-act=rematch]');
    if (!b || b.closest('.chgone')) return;
    const og = games.find(x => x.id === b.dataset.id),
      r = og && og.rematchId && games.find(x => x.id === og.rematchId && x.status !== 'done' && !x.archived),
      tx = r ? (r.by === me ? 'Open next game' : 'Join next game') : 'Play again';
    if (b.textContent !== tx) b.textContent = tx;
  } catch (e) {
    report(e);
  }
};
function shellGame(...args) {
  return throughSteps(shellGame, plainShellGame, args);
}
function plainShellGame(g) {
  markSeen(g);
  window.__chresSync();
  if (g.status !== 'done' || !g.rematchId) return;
  const r = games.find(x => x.id === g.rematchId && x.status !== 'done' && !x.archived);
  if (!r) return;
  document.querySelectorAll(`#view [data-act="${g.type}-again"]`).forEach(b => {
    b.textContent = r.by === me ? 'Open next game' : 'Join next game';
    b.classList.add('rejoin');
  });
}
