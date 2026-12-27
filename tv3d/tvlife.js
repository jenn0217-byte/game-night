/* Made by tools/one-phone-screens.js from public/games/tvlife.js. Do not edit here. */
if (
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('tv') &&
  !window.GNB &&
  !window.__gnbL
) {
  window.__gnbL = 1;
  const s = document.createElement('script');
  s.src = './gnbatch.js?v=1';
  document.head.appendChild(s);
}
/*
 * The Game of Life on the TV, 2 to 6 players. TV: the same board, wheel and cars as the phone game,
 * big, with a camera that follows whoever is driving; every player's card on the left; the wheel,
 * whose turn and what just happened on the right; an event card pops up on each space. Phones: flick
 * the wheel, pick careers, salaries, houses, stock and insurance. The server (server/games/tvlife.js)
 * keeps the rules.
 */
(function () {
  const { esc } = L;
  const paint = (el, h) => {
    const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
    if (el.__hk === hk && el.firstChild) return false;
    el.__hk = hk;
    return L.paint(el, lfi(h));
  };
  /*
   * board art: copied unchanged from the phone game (G.life in the phone app, test build v108) so the
   * TV board is the same board
   */
  const PCOL = { p1: '#FF2D87', p2: '#1F6BFF' };
  function whoMix(a, b, t) {
    const p = (h, k) => parseInt(h.substr(k, 2), 16);
    return (
      '#' +
      [1, 3, 5]
        .map(k =>
          Math.round(p(a, k) + (p(b, k) - p(a, k)) * t)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }
  function crPath(P) {
    let d = `M${P[0][0]} ${P[0][1]}`;
    const segs = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i],
        p1 = P[i],
        p2 = P[i + 1],
        p3 = P[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
        c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
      segs.push([p1, c1, c2, p2]);
    }
    const pts = [],
      len = [0];
    const bz = (s, t) => {
      const u = 1 - t;
      return [0, 1].map(
        k => u * u * u * s[0][k] + 3 * u * u * t * s[1][k] + 3 * u * t * t * s[2][k] + t * t * t * s[3][k],
      );
    };
    segs.forEach((s, i) => {
      for (let j = i ? 1 : 0; j <= 40; j++) pts.push(bz(s, j / 40));
    });
    for (let i = 1; i < pts.length; i++)
      len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const L = len[len.length - 1];
    const at = s => {
      s = Math.max(0, Math.min(L, s));
      let lo = 0,
        hi = len.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (len[m] < s) lo = m;
        else hi = m;
      }
      const f = (s - len[lo]) / (len[hi] - len[lo] || 1),
        a = pts[lo],
        b = pts[hi];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    return { d, L, at, pts };
  }
  const pathNear = (path, x, y) => path.pts.reduce((m, p) => Math.min(m, Math.hypot(p[0] - x, p[1] - y)), 1e9);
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
    'W|Spin to Win',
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
    'W|Spin to Win',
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
    'W|Spin to Win',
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
  const lpDegree = v => v.path === 'college' || !!v.degree;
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
    250: [
      'Won the Nobel Prize',
      'Cured a disease',
      'Saved the rainforest',
      'Became an astronaut',
      'Won an Olympic gold',
    ],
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
    pl.cash +
    (pl.house ? pl.house.sale : 0) +
    (pl.tiles || []).reduce((a, b) => a + b, 0) -
    Math.round(pl.loans * 1.25);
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
  /* one drawn icon set for this game (jobs, houses, cards, choices) */
  const LFI = {
    '🩺': '<path fill="none" d="M8 4v7a5.5 5.5 0 0 0 11 0V4" stroke-width="3"/><path fill="none" d="M13.5 16.5V21a5.5 5.5 0 0 0 11 0v-2" stroke-width="3"/><circle cx="24.5" cy="16" r="3.6" fill="#F2559A"/>',
    '⚖': '<path fill="none" d="M16 5v21M7 9h18" stroke-width="2.6"/><path fill="#F6B73C" d="M2.5 18h9q-.6 4-4.5 4t-4.5-4z"/><path fill="#F6B73C" d="M20.5 18h9q-.6 4-4.5 4t-4.5-4z"/><path fill="none" d="M7 9L3 18M7 9l4 9M25 9l-4 9M25 9l4 9"/><path fill="#A9693A" d="M10 25h12v3.5H10z"/><circle cx="16" cy="6" r="2.4" fill="#F6B73C"/>',
    '📐': '<path fill="#4C9BF0" d="M5 4v24h24z"/><path fill="#fff" d="M10.5 16.5v6.5H17z"/><path fill="none" d="M5 9h3M5 14h2.4M5 19h3M10 28v-2.4M15 28v-3M20 28v-2.4"/>',
    '🐾': '<ellipse cx="6.5" cy="14" rx="3" ry="4" fill="#F2559A"/><ellipse cx="12.5" cy="8" rx="3" ry="4" fill="#F2559A"/><ellipse cx="19.5" cy="8" rx="3" ry="4" fill="#F2559A"/><ellipse cx="25.5" cy="14" rx="3" ry="4" fill="#F2559A"/><path fill="#F2559A" d="M16 14.5c4.5 0 8 5 8 8.5q0 4-4 4-2 0-4-1-2 1-4 1-4 0-4-4c0-3.5 3.5-8.5 8-8.5z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M12.5 20q1-2.5 3-3"/>',
    '🧮': '<rect x="6" y="3" width="20" height="26" rx="4" fill="#C9CFDB"/><rect x="9.5" y="6.5" width="13" height="6" rx="1.5" fill="#CFEFD9"/><circle cx="11" cy="17" r="1.7" fill="#fff"/><circle cx="11" cy="22" r="1.7" fill="#F2559A"/><circle cx="16" cy="17" r="1.7" fill="#F2559A"/><circle cx="16" cy="22" r="1.7" fill="#fff"/><circle cx="21" cy="17" r="1.7" fill="#fff"/><circle cx="21" cy="22" r="1.7" fill="#F2559A"/><path fill="none" d="M11 26.5h10"/>',
    '💻': '<rect x="6" y="6" width="20" height="15" rx="2.5" fill="#2A2D3A"/><rect x="8.5" y="8.5" width="15" height="10" rx="1" fill="#8CC6FF"/><path fill="#C9CFDB" d="M2.5 22h27l-2 5h-23z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M11 15l3-4"/>',
    '🍎': '<path fill="#E5503C" d="M16 11c-3-3-11-2-11 6 0 6 4 12 8 12 1.5 0 2-.8 3-.8s1.5.8 3 .8c4 0 8-6 8-12 0-8-8-9-11-6z"/><path fill="none" d="M16 11q0-4 2-7" stroke-width="2.4"/><path fill="#3FB56B" d="M18 7q3-5 8-3-2 5-8 3z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 18q0-4 3-4.5"/>',
    '📰': '<path fill="#fff" d="M4 6h20v20a3 3 0 0 0 3 2H7a3 3 0 0 1-3-3z"/><path fill="#C9CFDB" d="M24 12h4.5v13a3 3 0 0 1-2 3q-2.5-.5-2.5-3z"/><rect x="7" y="9.5" width="7" height="6.5" rx="1" fill="#F2559A"/><path fill="none" d="M17 10.5h4M17 14.5h4M7.5 19.5h13M7.5 23.5h13"/>',
    '💼': '<rect x="3" y="10" width="26" height="17" rx="3.5" fill="#A9693A"/><path fill="none" d="M12 10V7.5Q12 5 14.5 5h3Q20 5 20 7.5V10" stroke-width="2.6"/><path fill="none" d="M3 17.5h26"/><rect x="13.5" y="15.5" width="5" height="4.5" rx="1" fill="#F6B73C"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M6.5 13.5h6"/>',
    '✂': '<path fill="none" d="M11.5 20.5L24 4.5M20.5 20.5L8 4.5" stroke-width="3.2"/><circle cx="9" cy="24" r="4.4" fill="#F2559A"/><circle cx="23" cy="24" r="4.4" fill="#F2559A"/><circle cx="9" cy="24" r="1.7" fill="#fff"/><circle cx="23" cy="24" r="1.7" fill="#fff"/>',
    '🔧': '<path fill="#C9CFDB" d="M20 3.5a8 8 0 0 0-7 10.5L4 23a3.6 3.6 0 0 0 5 5l9-9A8 8 0 0 0 28.5 9.5l-5 4-4.5-1-1-4.5z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M8 23l7-7"/>',
    '🚓': '<rect x="13" y="5" width="6" height="4" rx="1.5" fill="#E5503C"/><path fill="#fff" d="M9 9h14l3 8H6z"/><path fill="#8CC6FF" d="M10.5 11h11l1.5 5H9z"/><rect x="3" y="16" width="26" height="8" rx="3" fill="#4C9BF0"/><circle cx="8" cy="20" r="1.6" fill="#fff"/><circle cx="24" cy="20" r="1.6" fill="#fff"/><circle cx="9" cy="25" r="3" fill="#2A2D3A"/><circle cx="23" cy="25" r="3" fill="#2A2D3A"/>',
    '🎤': '<path fill="#C9CFDB" d="M12.5 15L20 22.5 8.5 29.5 5 26z"/><circle cx="20" cy="11.5" r="8" fill="#F2559A"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M16 10q1-3.5 4.5-4"/><path fill="none" d="M14 17.5l6-6"/>',
    '🏅': '<path fill="#4C9BF0" d="M9 3h6l3 9h-5z"/><path fill="#F2559A" d="M23 3h-6l-3 9h5z"/><circle cx="16" cy="20" r="9" fill="#F6B73C"/><path fill="#fff" d="M16 14.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.5z"/>',
    '🍳': '<rect x="22" y="20" width="8" height="4" rx="2" fill="#2A2D3A"/><circle cx="14" cy="16" r="11.5" fill="#4A4F60"/><path fill="#fff" d="M9 11q4-4 8-1 6-1 5.5 5-1 6-6.5 6-6 3-8-2-1-5 1-8z"/><circle cx="14.5" cy="15" r="3.6" fill="#F6B73C"/>',
    '✈': '<path fill="#fff" d="M14 4q2-2.5 4 0l1 8 10 6.5v3.5l-10-3-.7 6 3.2 2.5V30L16 28.5 10.5 30v-2.5l3.2-2.5-.7-6-10 3v-3.5L13 12z"/><path fill="#F2559A" d="M3 18.5L13 12v7L3 22zM29 18.5L19 12v7l10 3z"/>',
    '🚐': '<path fill="#F2559A" d="M3 9q0-2.5 2.5-2.5h15q2 0 3.5 2.5l4 6.5q1 1 1 3V23H3z"/><path fill="#CBE6FF" d="M6 9.5h6v6H6zM14.5 9.5H20q1.5 0 2.5 2l2 4h-10z"/><circle cx="9" cy="24" r="3.2" fill="#2A2D3A"/><circle cx="23" cy="24" r="3.2" fill="#2A2D3A"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M5.5 19h5"/>',
    '🏠': '<path fill="#fff" d="M6 15h20v13H6z"/><rect x="13" y="20" width="6" height="8" rx="1" fill="#F2559A"/><path fill="#F2559A" d="M16 4L3 16h26z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 13l6-5.5"/>',
    '🏡': '<path fill="#FFF1D6" d="M6 15h20v13H6z"/><rect x="13" y="20" width="6" height="8" rx="1" fill="#3FB56B"/><path fill="#E5503C" d="M16 4L3 16h26z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 13l6-5.5"/><path fill="#3FB56B" d="M22 28q-1-6 4-7 5 1 4 7z"/>',
    '🏘': '<path fill="#fff" d="M3 17h13v11H3z"/><path fill="#4C9BF0" d="M9.5 8L1.5 17.5h16z"/><path fill="#FFF1D6" d="M15 18h13v10H15z"/><path fill="#F2559A" d="M21.5 9.5L13 18.5h17z"/><rect x="19.5" y="22" width="4" height="6" rx="1" fill="#A9693A"/><rect x="6" y="21" width="4" height="4" rx="1" fill="#8CC6FF"/>',
    '🌾': '<path fill="#FFF1D6" d="M7 14h18v14H7z"/><path fill="#E5503C" d="M16 4L5 9v7h22V9z"/><rect x="7" y="15" width="18" height="13" rx="1" fill="#E5503C"/><path fill="#fff" d="M12 18h8v10h-8z"/><path fill="none" d="M12 18l8 10M20 18l-8 10"/><rect x="14" y="8.5" width="4" height="4" rx="1" fill="#fff"/>',
    '🏰': '<path fill="#E9C7F2" d="M5 12h22v16H5z"/><path fill="#C98BDD" d="M3 13l5-9 5 9zM19 13l5-9 5 9z"/><path fill="#F2559A" d="M11 12l5-6 5 6z"/><path fill="#A9693A" d="M12.5 28v-5a3.5 3.5 0 0 1 7 0v5z"/><rect x="7" y="17" width="3" height="4" rx="1" fill="#8CC6FF"/><rect x="22" y="17" width="3" height="4" rx="1" fill="#8CC6FF"/>',
    '🏖': '<path fill="#FFE0A0" d="M2 28q7-8 14-6 8-2 14 6z"/><path fill="none" d="M17 11l-3 15" stroke-width="2.6"/><path fill="#F2559A" d="M5 14Q8 3 19 4.5 29 7 28 18z"/><path fill="#fff" d="M12.5 15.8Q13 7 19 4.5 22 9 20.5 17z"/><circle cx="27" cy="5" r="2.6" fill="#F6B73C"/>',
    '🏛': '<path fill="#fff" d="M4 12L16 4l12 8z"/><rect x="6" y="12" width="20" height="12" rx="0" fill="#FFF1D6"/><rect x="7" y="13" width="3.4" height="10.5" rx="1" fill="#fff"/><rect x="14.3" y="13" width="3.4" height="10.5" rx="1" fill="#fff"/><rect x="21.6" y="13" width="3.4" height="10.5" rx="1" fill="#fff"/><rect x="3" y="24" width="26" height="4" rx="1.5" fill="#C9CFDB"/><circle cx="16" cy="9" r="1.6" fill="#F2559A"/>',
    '🏚': '<path fill="#D8DCE6" d="M6 15h20v13H6z"/><rect x="13" y="20" width="6" height="8" rx="1" fill="#6F7487"/><path fill="#8B90A3" d="M16 4L3 16h26z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 13l6-5.5"/><path fill="none" d="M20 16.5l3 3-2 2 3 3M9 17l2 3"/><path fill="#4C9BF0" d="M25 2q3 4 0 5.5-3-1.5 0-5.5z"/>',
    '🧾': '<path fill="#fff" d="M6 3h20v26l-3.3-2.5L19.3 29 16 26.5 12.7 29l-3.4-2.5L6 29z"/><path fill="none" d="M10 9h12M10 13.5h12M10 18h6"/><path fill="none" d="M20 17v5" stroke="#F2559A" stroke-width="2.6"/>',
    '🚗': '<path fill="#F2559A" d="M8 8.5Q8.8 6.5 11 6.5h10q2.2 0 3 2L26 15q3 .8 3 4v4.5H3V19q0-3.2 3-4z"/><path fill="#CBE6FF" d="M10 9.5h12l1.5 5.5h-15z"/><circle cx="8" cy="19" r="1.9" fill="#fff"/><circle cx="24" cy="19" r="1.9" fill="#fff"/><rect x="5" y="23" width="5" height="4.5" rx="1.5" fill="#2A2D3A"/><rect x="22" y="23" width="5" height="4.5" rx="1.5" fill="#2A2D3A"/>',
    '📦': '<path fill="#E0A86A" d="M4 10l12-6 12 6v14l-12 6-12-6z"/><path fill="#F2C893" d="M4 10l12-6 12 6-12 6z"/><path fill="none" d="M16 16v14"/><path fill="#F2559A" d="M9 7.5l12 6v4l3-1.5V12L12 6z"/>',
    '🏍': '<circle cx="7" cy="22" r="5" fill="#2A2D3A"/><circle cx="25" cy="22" r="5" fill="#2A2D3A"/><circle cx="7" cy="22" r="1.8" fill="#C9CFDB"/><circle cx="25" cy="22" r="1.8" fill="#C9CFDB"/><path fill="#F2559A" d="M6 14l6-1 3 2h6l-2-5h4l4 10-4 .5-2-3-4 5h-6l-3-5z"/><path fill="none" d="M19 10l-2-3h5" stroke-width="2.6"/>',
    '🌙': '<path fill="#F6B73C" d="M20 4a12 12 0 1 0 8 16A10.5 10.5 0 0 1 20 4z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M8 18q0-5 4-8"/><path fill="#fff" d="M25 6l.9 2 2.1.9-2.1.9-.9 2.2-.9-2.2-2.1-.9 2.1-.9z"/>',
    '🎡': '<path fill="#2A2D3A" d="M13 26h6l1.5 3.5h-9z"/><circle cx="16" cy="15" r="12" fill="#fff"/><g stroke-width="1"><path fill="#F2559A" d="M16 15V4.5A10.5 10.5 0 0 1 25.1 9.75z"/><path fill="#F6B73C" d="M16 15l9.1-5.25a10.5 10.5 0 0 1 0 10.5z"/><path fill="#3FB56B" d="M16 15l9.1 5.25A10.5 10.5 0 0 1 16 25.5z"/><path fill="#4C9BF0" d="M16 15v10.5a10.5 10.5 0 0 1-9.1-5.25z"/><path fill="#9B6BE0" d="M16 15l-9.1 5.25a10.5 10.5 0 0 1 0-10.5z"/><path fill="#E5503C" d="M16 15L6.9 9.75A10.5 10.5 0 0 1 16 4.5z"/></g><circle cx="16" cy="15" r="2.8" fill="#fff"/>',
    '🎉': '<path fill="#F2559A" d="M4 28L11 10l11 11z"/><path fill="none" d="M7.5 19l5.5 5.5M9.5 14l8 8" stroke="#fff" stroke-width="2"/><path fill="none" d="M18 11q0-5 4-6M21 14q4-4 8-1"/><circle cx="27" cy="7" r="2" fill="#F6B73C"/><circle cx="15" cy="5" r="2" fill="#4C9BF0"/><circle cx="27" cy="20" r="2" fill="#3FB56B"/>',
    '🎓': '<path fill="#4A4F60" d="M7 15v7q4 4 9 4t9-4v-7z"/><path fill="#2A2D3A" d="M16 6L2 13l14 7 14-7z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M8 12.5l7-3.5"/><path fill="none" d="M27 14.5V22" stroke="#F2559A" stroke-width="2.4"/><circle cx="27" cy="23.5" r="2.2" fill="#F2559A"/>',
    '🌄': '<rect x="3" y="5" width="26" height="22" rx="4" fill="#BFE3FF"/><circle cx="21" cy="12" r="4" fill="#F6B73C"/><path fill="#6CC98A" d="M3 23q6-9 13-3 6-6 13 0v3q0 4-4 4H7q-4 0-4-4z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M8 20.5q2-2 4-1.5"/>',
    '🌅': '<rect x="3" y="5" width="26" height="22" rx="4" fill="#FFD3B0"/><path fill="#F6B73C" d="M9 18a7 7 0 0 1 14 0z"/><path fill="none" d="M16 8v-.5M8 11l-.5-.5M24 11l.5-.5"/><path fill="#4C9BF0" d="M3 18h26v5q0 4-4 4H7q-4 0-4-4z"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M9 22.5h5M18 24h4"/>',
    '💰': '<path fill="#D9A15B" d="M12 9h8q8 7 8 13t-6 6H10q-6 0-6-6 0-6 8-13z"/><path fill="#D9A15B" d="M11 4h10l-2 5h-6z"/><path fill="none" d="M11.5 9h9" stroke="#F2559A" stroke-width="2.6"/><path fill="none" d="M19 16q-6-2-6 1.2 0 1.8 3 2.2t3 2.2q0 3-6 1.2M16 13.5v12" stroke="#fff" stroke-width="2.2"/>',
    '💵': '<rect x="2.5" y="8" width="27" height="16" rx="3" fill="#5CC583"/><rect x="5.5" y="11" width="21" height="10" rx="1.5" fill="#D9F5E2"/><circle cx="16" cy="16" r="4" fill="#5CC583"/><path fill="none" d="M17.5 14.8q-3-1-3 .5t1.6.8q1.5.2 1.5 1.2 0 1.2-3 .4" stroke="#fff" stroke-width="1.3"/>',
    '💸': '<path fill="#fff" d="M9 11Q3 11 2 5q7 0 10 5zM23 11q6 0 7-6-7 0-10 5z"/><rect x="5" y="10" width="22" height="14" rx="3" fill="#5CC583"/><rect x="8" y="13" width="16" height="8" rx="1.5" fill="#D9F5E2"/><circle cx="16" cy="17" r="3.2" fill="#5CC583"/><path fill="none" d="M12 27v2M20 27v2M16 27v3"/>',
    '👶': '<path fill="#FFB3D3" d="M8 17h16l-2 9q-1 3-6 3t-6-3z"/><circle cx="16" cy="12" r="8" fill="#FFD9B8"/><path fill="none" d="M16 4q3 1 1 3.4"/><g fill="#2A2D3A" stroke="none"><circle cx="13" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></g><path fill="none" d="M13.6 15.2q2.4 2 4.8 0"/>',
    '💍': '<circle cx="16" cy="20.5" r="8.5" fill="#F6B73C"/><circle cx="16" cy="20.5" r="5" fill="#fff"/><path fill="#A9DBFF" d="M11 4h10l3 4-8 7-8-7z"/><path fill="none" d="M8 8h16M13 8l3 6 3-6"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M12.5 6h2"/>',
    '👑': '<path fill="#F6B73C" d="M4 25L2.5 9.5l7 5.5L16 5l6.5 10 7-5.5L28 25z"/><circle cx="16" cy="20" r="2.2" fill="#F2559A"/><circle cx="9" cy="20.5" r="1.5" fill="#4C9BF0"/><circle cx="23" cy="20.5" r="1.5" fill="#4C9BF0"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M6.5 15.5l.6 5"/>',
    '🔑': '<circle cx="10" cy="11" r="7" fill="#F6B73C"/><circle cx="10" cy="11" r="2.6" fill="#fff"/><path fill="none" d="M15 16l12 12M22 23l3.5-3.5M18.5 19.5l2.5-2.5" stroke-width="6"/><path fill="none" d="M15 16l12 12M22 23l3.5-3.5M18.5 19.5l2.5-2.5" stroke="#F6B73C" stroke-width="2.8"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M6 10q1-3 3.5-3.5"/>',
    '🛋': '<path fill="#F2559A" d="M6 15V11q0-4 4-4h12q4 0 4 4v4z"/><path fill="#FFB3D3" d="M8 16h16v6H8z"/><path fill="#F2559A" d="M2.5 17a3 3 0 0 1 6 0v4h15v-4a3 3 0 0 1 6 0v7q0 1.5-1.5 1.5H4q-1.5 0-1.5-1.5z"/><path fill="none" d="M7 25.5V28M25 25.5V28"/>',
    '📈': '<rect x="3" y="4" width="26" height="24" rx="4" fill="#fff"/><path fill="none" d="M8 22l5-6 4 3 7-9" stroke="#3FB56B" stroke-width="3.2"/><path fill="none" d="M18.5 9.5H24.5v6" stroke="#3FB56B" stroke-width="3.2"/>',
    '🥈': '<path fill="#F2559A" d="M9 3h5l4 9h-5z"/><path fill="#4C9BF0" d="M23 3h-5l-4 9h5z"/><circle cx="16" cy="20" r="9" fill="#DCE1EA"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M10.5 19q.6-3.5 4-4.5"/><path fill="none" d="M13.5 18q.5-2.5 2.7-2.5 2.5 0 2.3 2.3-.2 1.5-4.9 6h5.3"/>',
    '🥉': '<path fill="#F2559A" d="M9 3h5l4 9h-5z"/><path fill="#4C9BF0" d="M23 3h-5l-4 9h5z"/><circle cx="16" cy="20" r="9" fill="#E3A070"/><path fill="none" stroke="#fff" stroke-width="1.8" opacity=".75" d="M10.5 19q.6-3.5 4-4.5"/><path fill="none" d="M13.5 16h5l-3 3.3q3.3.2 3 2.6-.8 2.8-5 1.3"/>',
  };
  const LFRE = new RegExp('(' + Object.keys(LFI).join('|') + ')\uFE0F?', 'gu');
  const lfi = h =>
    String(h).replace(
      LFRE,
      (_, k) =>
        `<svg class="lfi" viewBox="0 0 32 32" aria-hidden="true"><g stroke="#2A2D3A" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${LFI[k]}</g></svg>`,
    );
  if (!document.getElementById('lfi34')) {
    const st = document.createElement('style');
    st.id = 'lfi34';
    st.textContent =
      '.lfi{width:1.25em;height:1.25em;display:inline-block;vertical-align:-.28em;overflow:visible}.lfopt>i .lfi{width:1.6em;height:1.6em;display:block;vertical-align:0}.cc .ic .lfi{width:1.15em;height:1.15em}';
    document.head.appendChild(st);
  }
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
  let LP_OCC = 0;
  const LP_M = 64;
  function lpFree(x, y, r, road, h) {
    if (h && LP_OCC) {
      for (let t = 0; t <= h * 1.6; t += 5)
        for (const q of [-0.8, 0, 0.8]) if (LP_DG(x + q * r, y - t) < 21) return false;
    }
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
    coin: '<circle r="4.6" fill="#FFE14A" stroke="#A86A00" stroke-width=".8"/><circle r="3" fill="none" stroke="#E0A400" stroke-width=".6"/><text y="1.9" text-anchor="middle" font-size="5" font-weight="900" fill="#A86A00" font-family="Lavi Text,sans-serif">$</text>',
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
                : s.t === 'W'
                  ? '#7B3FE4'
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
    const emo = {
      J: LP_ICON[s.job] || '💼',
      D: '🧾',
      A: s.ins === 'car' ? '🚗' : '🏚️',
      F: '📦',
      K: '🏍️',
      N: '🌙',
      W: '🎡',
    }[s.t];
    if (emo)
      ico = `<text y="4" text-anchor="middle" font-size="11" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${emo}</text>`;
    const lab = stop
      ? { G: 'GRADUATE', M: 'MARRY', H: 'HOUSE', R: 'RETIRE' }[s.t]
      : s.t === 'P'
        ? 'PAY DAY'
        : s.t === '$'
          ? (s.amt > 0 ? '+' : '−') + lpMoney(Math.abs(s.amt))
          : s.t === 'J' || s.t === 'A'
            ? '−' + lpMoney(s.amt)
            : s.t === 'D'
              ? 'TAXES'
              : s.t === 'F'
                ? 'FIRED'
                : s.t === 'K'
                  ? 'CRISIS'
                  : s.t === 'N'
                    ? 'SCHOOL'
                    : s.t === 'W'
                      ? 'SPIN WIN'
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
    return `<g transform="translate(${lpF(x)},${lpF(y)}) rotate(${deg})"><rect x="-15" y="-15" width="30" height="30" rx="4" fill="${c}"/><rect x="-15" y="-15" width="30" height="30" rx="4" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1"/><rect x="-13" y="-13" width="26" height="8" rx="3" fill="#fff" opacity=".18"/><g transform="rotate(${-deg})"><g transform="translate(0,-4) scale(1.15)">${ico}</g>${shield}<text y="10" text-anchor="middle" font-size="${lab.length > 6 ? 5.2 : 6.2}" font-weight="900" fill="${ink}" font-family="Lavi Text,sans-serif" letter-spacing=".2">${lab}</text></g></g>`;
  }
  /* a STOP sign on a post beside the stop space, with a little banner */
  function lpStopSign(i, lab) {
    const [x, y, a] = lpXY(i);
    let best = null,
      bd = -1;
    for (const sg of [1, -1]) {
      const nx = x + Math.cos(a + Math.PI / 2) * 34 * sg,
        ny = y + Math.sin(a + Math.PI / 2) * 34 * sg;
      const d = LP_DG(nx, ny) - (LP_OCC && ny > y + 4 ? 60 : 0);
      if (d > bd && nx > 24 && nx < LP_W - 24) {
        bd = d;
        best = [nx, ny];
      }
    }
    const [sx, sy] = best;
    LP_PLACED.push([sx, sy - 8, 16]);
    return `<g transform="translate(${lpF(sx)},${lpF(sy)})"><ellipse cx="1.5" cy="1" rx="6" ry="2" fill="#1E5A1A" opacity=".3"/><rect x="-1" y="-20" width="2" height="20" fill="#9AA0AA"/><g transform="translate(0,-25)"><path d="M-4.6-11h9.2L11-4.6v9.2L4.6 11h-9.2L-11 4.6v-9.2z" fill="#fff"/><path d="M-4-9.6h8L9.6-4v8L4 9.6h-8L-9.6 4v-8z" fill="#E0243A"/><text y="2.4" text-anchor="middle" font-size="6.2" font-weight="900" fill="#fff" font-family="Lavi Text,sans-serif">STOP</text></g><g transform="translate(0,6)"><rect x="-22" y="-5.6" width="44" height="11.2" rx="5.6" fill="#1B2A44"/><text y="2.2" text-anchor="middle" font-size="5.6" font-weight="900" fill="#FFD60A" font-family="Lavi Text,sans-serif" letter-spacing=".4">${lab}</text></g></g>`;
  }
  /* a signpost at a fixed spot */
  const lpSign = (x, y, lab, c, ink) => {
    LP_PLACED.push([x, y - 12, 18]);
    const w = lab.length * 4.6 + 12;
    return `<g transform="translate(${x},${y})"><ellipse cx="1.5" cy="1" rx="5" ry="1.8" fill="#1E5A1A" opacity=".3"/><rect x="-1.1" y="-14" width="2.2" height="14" fill="#7A4A26"/><rect x="${-w / 2}" y="-25" width="${w}" height="12" rx="3" fill="${c}"/><rect x="${-w / 2}" y="-25" width="${w}" height="12" rx="3" fill="none" stroke="#000" stroke-opacity=".2"/><text y="-16.6" text-anchor="middle" font-size="7" font-weight="900" fill="${ink || '#fff'}" font-family="Lavi Text,sans-serif" letter-spacing=".4">${lab}</text></g>`;
  };
  /* a signpost (start gates, finish) */
  const lpPost = (x0, y0, lab, c, ink) => {
    const at = lpNear(x0, y0, 14, 20, 28) || [x0, y0];
    const x = at[0],
      y = at[1];
    LP_PLACED.push([x, y - 12, 16]);
    const w = lab.length * 4.6 + 12;
    return `<g transform="translate(${lpF(x)},${lpF(y)})"><ellipse cx="1.5" cy="1" rx="5" ry="1.8" fill="#1E5A1A" opacity=".3"/><rect x="-1.1" y="-16" width="2.2" height="16" fill="#7A4A26"/><rect x="${-w / 2}" y="-27" width="${w}" height="12" rx="3" fill="${c}"/><rect x="${-w / 2}" y="-27" width="${w}" height="12" rx="3" fill="none" stroke="#000" stroke-opacity=".2"/><text y="-18.6" text-anchor="middle" font-size="7" font-weight="900" fill="${ink || '#fff'}" font-family="Lavi Text,sans-serif" letter-spacing=".4">${lab}</text></g>`;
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
    void pl.offsetWidth;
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
      if (typeof gcKry === 'function') {
        const a = gcKry('p1'),
          b = gcKry('p2');
        if (a || b) kr = gcKry(p);
      }
    } catch (error) {
      report(error);
    }
    return { car: PCOL[p], me: kr ? '#FF7DB8' : '#5C9BFF', sp: kr ? '#5C9BFF' : '#FF7DB8' };
  };
  const lpLook = (g, p) => Object.assign(lpLookDef(p), (g && g['look_' + p]) || {});
  const lpSaved = () => {
    try {
      const v = JSON.parse(localStorage.getItem('gn-lp-look') || 'null');
      if (v && v.car && v.me && v.sp) return v;
    } catch (error) {
      report(error);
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
        return `<path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, a1)}Z" fill="${LP_WC[k]}"/><path d="M0 0L${Pt(r, a0)}A${r} ${r} 0 0 1 ${Pt(r, (a0 + a1) / 2)}Z" fill="#fff" opacity=".1"/><text x="${(37 * Math.cos(m)).toFixed(2)}" y="${(37 * Math.sin(m) + 4.6).toFixed(2)}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Lavi Text,sans-serif" stroke="#000" stroke-opacity=".25" stroke-width=".8" paint-order="stroke" transform="rotate(${k * 36} ${(37 * Math.cos(m)).toFixed(2)} ${(37 * Math.sin(m)).toFixed(2)})">${k + 1}</text>`;
      }).join('');
    const sep = Array.from({ length: 10 }, (_, k) => {
      const a = ((k * 36 - 108) * Math.PI) / 180;
      return `<path d="M${(16 * Math.cos(a)).toFixed(2)} ${(16 * Math.sin(a)).toFixed(2)}L${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}" stroke="#fff" stroke-width="1.6"/><circle cx="${(48.5 * Math.cos(a)).toFixed(2)}" cy="${(48.5 * Math.sin(a)).toFixed(2)}" r="2.5" fill="#F4F4F6" stroke="#7D818C" stroke-width=".7"/>`;
    }).join('');
    return (
      `<svg viewBox="-64 -70 128 136" aria-hidden="true"><circle cy="4" r="61" fill="#000" opacity=".28"/><circle r="61" fill="#2B2D35"/><circle r="58" fill="#DADCE2"/><circle r="56" fill="#F1F2F5"/>` +
      `<g class="lp-wh" id="lp-wh" style="transform:rotate(${(ang || 0).toFixed(1)}deg)">${W}${sep}</g>` +
      `<circle r="17" fill="#000" opacity=".2" cy="1.5"/><circle r="16" fill="#fff"/><circle r="16" fill="none" stroke="#C9CCD4" stroke-width="1.4"/><circle r="11" id="lp-hubc" fill="${can ? '#F2559A' : '#EEF0F3'}"/><text y="3.4" id="lp-hub" text-anchor="middle" font-size="8.6" font-weight="900" fill="${can ? '#fff' : '#9A9DA6'}" font-family="Lavi Text,sans-serif">SPIN</text>` +
      `<g class="lp-flap" id="lp-ptr"><path d="M0-44L-6.4-61Q0-67 6.4-61Z" fill="#E0243A"/><path d="M0-44L-6.4-61Q-3-64 0-64Z" fill="#fff" opacity=".22"/><circle cy="-60" r="2.6" fill="#2B2D35"/></g></svg>`
    );
  }
  /* the TV and phone for 2 to 6 players */
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const colOf = (S, s) =>
    (S.chars && S.chars.cols && S.chars.cols[s]) ||
    { p1: '#1F6BFF', p2: '#FF2D87', p3: '#22A653', p4: '#F5821F', p5: '#8E44C9', p6: '#16B2C6' }[s] ||
    '#E5322B';
  const lookOf = (S, s) => {
    const c = colOf(S, s);
    return { car: c, me: c, sp: '#FFD43B' };
  };
  const SPIN_MS = 2400,
    TILE_MS = 330,
    CARD_MS = 3000; // same as the server
  const S2W_PICK_MS = 20000,
    S2W_SPIN_MS = 1700; // same as the server
  const WHY = {
    start: 'Pick a career',
    grad: 'Graduation! Pick a career',
    fired: 'You’re fired! Pick a new career',
    crisis: 'Mid-life crisis! Pick a new career',
    night: 'Night school! Pick a career',
  };
  const PAYR = {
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
  const COLLEGE = [
    'Doctor',
    'Lawyer',
    'Engineer',
    'Veterinarian',
    'Accountant',
    'Computer Designer',
    'Teacher',
    'Journalist',
  ];
  const net = v =>
    v.cash + (v.house ? v.house.sale : 0) + (v.tiles || []).reduce((a, b) => a + b, 0) - Math.round(v.loans * 1.25);
  const tiles = v => (v.tiles || []).length;
  const ico = j => LP_ICON[j] || '💼',
    short = j => LP_SHORT[j] || j;
  const homeIns = h => (h ? Math.max(10, Math.round((h.buy * 0.15) / 5) * 5) : 0);
  const K = k => '$' + Math.round(k) + 'K';
  const mk0 = () => ({ pos: null, path: null });
  const carXY = v => (v.pos == null ? LP_START : v.pos === 9 && v.path === 'career' ? LP_OFFICE : lpXY(v.pos));

  /*
   * The real board lies on a table in 3D (buildings, trees, mountains, cars with pegs), the camera
   * follows whoever is driving. Trivia-style banners for life moments, a whole-road map, the big
   * spinner, a dashboard per player, and a podium at retirement. The rules and the phone flow are
   * unchanged (server/games/tvlife.js).
   */
  /*
   * the board once more, but split: a flat picture (grass, roads, spaces) for the table top, and a
   * list of things that stand up in 3D
   */
  function lpBuild3D() {
    LP_PLACED.length = 0;
    LP_OCC = 1;
    let bg = '',
      props = [],
      top = '';
    const P3 = [];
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
    bg += `<path d="M0 0H${LP_W}V46Q360 58 330 40T250 36 170 28 90 40 0 32Z" fill="#F3DFA2"/><path d="M0 0H${LP_W}V34Q360 46 330 28T250 24 170 16 90 28 0 20Z" fill="#43A8EC"/><path d="M0 28Q90 22 170 12" stroke="#fff" stroke-width="1.4" opacity=".55" fill="none"/>`;
    const road = (p, w) =>
      `<path d="${p.d}" stroke="#2D5A1F" stroke-opacity=".3" stroke-width="${w + 10}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,4)"/><path d="${p.d}" stroke="#FFFFFF" stroke-width="${w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p.d}" stroke="#EADFC3" stroke-width="${w + 2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    let roads = road(LP_CR, 22) + road(LP_BR, 34) + road(LP_MAIN, 34);
    for (let s = 14; s < LP_CR.L - 8; s += 17) {
      const [x, y, a] = LP_CR.at(s);
      roads += `<path d="M-3-4.4L2 0L-3 4.4" transform="translate(${lpF(x)},${lpF(y)}) rotate(${lpF((a * 180) / Math.PI)})" stroke="#D9479C" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
    }
    roads += `<g transform="translate(${LP_START[0]},${LP_START[1]})"><circle r="15" fill="#fff"/><circle r="12" fill="#27A85A"/><path d="M-5-6v12M-5-6h9l-2 3 2 3h-9" stroke="#fff" stroke-width="1.6" fill="#fff" stroke-linejoin="round"/></g>`;
    roads += LP_SP.map(lpSquare).join('');
    const put = (o, svg, y) => {
      P3.push(o);
      props.push([y, svg]);
    };
    const land = (k, i, r, h, dx, dy) => {
      const [x, y] = lpXY(i);
      const at = lpNear(x + (dx || 0), y + (dy || 0), r, 22, h);
      if (!at) return;
      LP_PLACED.push([at[0], at[1] - r * 0.7, r]);
      put({ k, x: at[0], y: at[1] }, `<g transform="translate(${lpF(at[0])},${lpF(at[1])})">${LP_BLD[k]()}</g>`, at[1]);
    };
    LP_PLACED.push([LP_START[0], LP_START[1], 20]);
    [
      [9, 'GRADUATE'],
      [22, 'GET MARRIED'],
      [35, 'BUY A HOUSE'],
      [79, 'RETIRE'],
    ].forEach(([i, l]) => {
      const n = LP_PLACED.length;
      top += lpStopSign(i, l);
      const q = LP_PLACED[n];
      if (q) P3.push({ k: 'stop', x: q[0], y: q[1] + 8, lab: l });
    });
    [
      [24, 842, 'START', '#27A85A'],
      [98, 848, 'COLLEGE ↓', '#2F86DE'],
      [196, 842, 'CAREER ↑', '#D9479C'],
    ].forEach(([x, y, l, c]) => {
      top += lpSign(x, y, l, c);
      P3.push({
        k: 'sign',
        x: l[1] === 'O' ? x - 4 : x,
        y: l[1] === 'O' ? y - 26 : y /* the third car's name sat on it */,
        lab: l,
        c,
      });
    });
    land('college', 4, 30, 44, 0, -40);
    land('office', 10, 16, 46, -60, -20);
    land('chapel', 22, 18, 62, 0, -30);
    land('villa', 76, 30, 34, 0, 30);
    {
      const [hx, hy] = lpXY(35);
      const cols = ['#E5322B', '#2F86DE', '#8E44C9', '#F28A2E'];
      for (let k = 0; k < 4; k++) {
        const at = lpNear(hx + (k - 1.5) * 26, hy - 34, 12, 22, 22);
        if (at) {
          LP_PLACED.push([at[0], at[1] - 8, 12]);
          put(
            { k: 'house', x: at[0], y: at[1], s: 1.05, c: cols[k] },
            `<g transform="translate(${lpF(at[0])},${lpF(at[1])})">${LP_PROP.house(1.05, cols[k])}</g>`,
            at[1],
          );
        }
      }
    }
    for (const px of [40, 120, 210, 300, 370]) {
      const at = [px + lpRnd() * 20 - 10, 58 + lpRnd() * 8];
      if (lpFree(at[0], at[1], 8, 22)) {
        LP_PLACED.push([at[0], at[1] - 8, 8]);
        put(
          { k: 'palm', x: at[0], y: at[1] },
          `<g transform="translate(${lpF(at[0])},${lpF(at[1])})">${LP_BLD.palm()}</g>`,
          at[1],
        );
      }
    }
    const scatter = (n, r, mk, tries, h) => {
      for (let k = 0, t = 0; k < n && t < (tries || n * 40); t++) {
        const x = lpRnd() * LP_W,
          y = 70 + lpRnd() * (LP_H - 70);
        if (!lpFree(x, y, r, 0, h)) continue;
        LP_PLACED.push([x, y - r * 0.6, r]);
        const o = mk();
        o.x = x;
        o.y = y;
        if (o.flat) bg += `<g transform="translate(${lpF(x)},${lpF(y)})">${o.svg}</g>`;
        else put(o, `<g transform="translate(${lpF(x)},${lpF(y)})">${o.svg}</g>`, y);
        k++;
      }
    };
    scatter(
      3,
      30,
      () => {
        const s = 0.9 + lpRnd() * 0.3;
        return { k: 'mount', s, svg: LP_PROP.mount(s) };
      },
      400,
      36,
    );
    scatter(
      4,
      24,
      () => {
        const s = 0.9 + lpRnd() * 0.25;
        return { flat: 1, svg: LP_PROP.pond(s) };
      },
      400,
    );
    const hc = ['#E5322B', '#2F86DE', '#8E44C9', '#F28A2E', '#27A85A', '#D9479C'];
    scatter(
      9,
      12,
      () => {
        const s = 0.9 + lpRnd() * 0.2,
          c = hc[Math.floor(lpRnd() * hc.length)];
        return { k: 'house', s, c, svg: LP_PROP.house(s, c) };
      },
      400,
      22,
    );
    const tc = ['#2E9A3E', '#3BAA48', '#278A36', '#4DB34A'];
    scatter(
      46,
      9,
      () => {
        if (lpRnd() < 0.35) {
          const s = 0.85 + lpRnd() * 0.3;
          return { k: 'pine', s, svg: LP_PROP.pine(s) };
        }
        const s = 0.8 + lpRnd() * 0.35,
          c = tc[Math.floor(lpRnd() * tc.length)];
        return { k: 'tree', s, c, svg: LP_PROP.tree(s, c) };
      },
      2400,
      26,
    );
    scatter(
      30,
      7,
      () => {
        const s = 0.8 + lpRnd() * 0.3;
        return { k: 'bush', s, svg: LP_PROP.bush(s) };
      },
      2000,
    );
    scatter(50, 4, () => ({ flat: 1, svg: LP_PROP.flowers(1) }), 3000);
    {
      const M = LP_M,
        mg = [];
      const ok = (x, y, r) => mg.every(([a, b, c]) => Math.hypot(a - x, b - y) > c + r + 2);
      const side = (n, r, mk) => {
        for (let k = 0, t = 0; k < n && t < n * 60; t++) {
          const L = lpRnd() < 0.5,
            x = L ? -M + r * 0.7 + lpRnd() * (M - r * 1.4) : LP_W + r * 0.7 + lpRnd() * (M - r * 1.4),
            y = 40 + lpRnd() * (LP_H + M - 50);
          if (!ok(x, y, r)) continue;
          mg.push([x, y, r]);
          P3.push(Object.assign(mk(), { x, y }));
          k++;
        }
      };
      const low = (n, r, mk) => {
        for (let k = 0, t = 0; k < n && t < n * 60; t++) {
          const x = -M + lpRnd() * (LP_W + 2 * M),
            y = LP_H + r * 0.6 + lpRnd() * (M - r * 1.2);
          if (!ok(x, y, r)) continue;
          mg.push([x, y, r]);
          P3.push(Object.assign(mk(), { x, y }));
          k++;
        }
      };
      side(4, 28, () => ({ k: 'mount', s: 0.85 + lpRnd() * 0.3 }));
      const tc = ['#2E9A3E', '#3BAA48', '#278A36', '#4DB34A'],
        hc = ['#E5322B', '#2F86DE', '#8E44C9', '#F28A2E', '#27A85A', '#D9479C'];
      side(5, 12, () => ({ k: 'house', s: 0.95, c: hc[Math.floor(lpRnd() * hc.length)] }));
      side(70, 9, () =>
        lpRnd() < 0.4
          ? { k: 'pine', s: 0.85 + lpRnd() * 0.35 }
          : { k: 'tree', s: 0.8 + lpRnd() * 0.4, c: tc[Math.floor(lpRnd() * tc.length)] },
      );
      low(16, 7, () => ({ k: 'bush', s: 0.8 + lpRnd() * 0.3 }));
      side(24, 7, () => ({ k: 'bush', s: 0.8 + lpRnd() * 0.3 }));
    }
    LP_OCC = 0;
    props.sort((a, b) => a[0] - b[0]);
    return { flat: bg + roads, full: bg + roads + props.map(p => p[1]).join('') + top, P3 };
  }
  let LB = null;
  function lpMargin() {
    const M = LP_M;
    let s = `<rect x="${-M}" y="${-M}" width="${LP_W + 2 * M}" height="${LP_H + 2 * M}" fill="#74BF52"/>`;
    for (let k = 0; k < 30; k++) {
      const L = k % 2,
        x = L ? LP_W + lpRnd() * M : -M + lpRnd() * M,
        y = 40 + lpRnd() * (LP_H + M),
        r = 18 + lpRnd() * 30;
      s += `<ellipse cx="${lpF(x)}" cy="${lpF(y)}" rx="${lpF(r)}" ry="${lpF(r * 0.55)}" fill="${lpRnd() < 0.5 ? '#80C95B' : '#6AB64A'}"/>`;
    }
    s += `<rect x="${-M}" y="${-M}" width="${LP_W + 2 * M}" height="${M + 30}" fill="#43A8EC"/><path d="M${-M} 30H0V46H${-M}Z M${LP_W} 30H${LP_W + M}V48H${LP_W}Z" fill="#F3DFA2"/><path d="M${-M} 30H0 M${LP_W} 30H${LP_W + M}" stroke="#fff" stroke-width="1.4" opacity=".5"/>`;
    return s;
  }

  const CSS = `
.lftv{position:absolute;inset:0;background:#3a2a1c;overflow:hidden;font-family:"Lavi Text",system-ui,sans-serif}
.lf3d{position:absolute;inset:0}.lf3d canvas{display:block;width:100%;height:100%}
.lftop{position:absolute;left:0;right:0;top:0;height:5.75rem;display:flex;align-items:center;justify-content:space-between;padding:0 1.9rem;z-index:20;background:linear-gradient(#23223a,#171722);border-bottom:.25rem solid #F2559A;box-shadow:0 .4rem 1.2rem rgba(0,0,0,.4)}
.lftop .t{font:2.6rem "Lavi Display";color:#fff;letter-spacing:.03em;white-space:nowrap}.lftop .t small{font:600 1.25rem "Lavi Text";color:#B8B5D6;margin-left:.75rem}
.lftop .pill{background:#FFC1DA;color:#2A2035;border-radius:99rem;padding:.6rem 1.9rem;font:2.1rem "Lavi Display";box-shadow:0 .3rem 0 #C2337A;max-width:62rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lftop .chip{background:#2f2d4a;border:.12rem solid #4a4870;border-radius:99rem;color:#fff;font:600 1.5rem "Lavi Text";padding:.5rem 1.25rem;white-space:nowrap}
.lfmap{position:absolute;left:1rem;top:6.75rem;width:16.9rem;bottom:13rem;background:#13122a;border:.25rem solid #F2559A;border-radius:1.4rem;padding:.6rem;z-index:10;box-shadow:0 .5rem 1.5rem rgba(0,0,0,.4);display:flex;flex-direction:column}
.lfmap h4{margin:0 0 .4rem;color:#FFC1DA;font:1.5rem "Lavi Display";text-align:center;font-weight:400}
.lfmap .mb{position:relative;flex:1;min-height:0;aspect-ratio:400/900;margin:0 auto;border-radius:.75rem;overflow:hidden;max-width:100%}
.lfmap .mb>svg{position:absolute;inset:0;width:100%;height:100%}
.lfmap .dot{position:absolute;width:1.4rem;height:1.4rem;border-radius:50%;border:.2rem solid #fff;transform:translate(-50%,-50%);box-shadow:0 .1rem .3rem rgba(0,0,0,.5);transition:left .3s,top .3s}
.lfmap .dot.on{width:1.9rem;height:1.9rem;box-shadow:0 0 0 .25rem #F2559A,0 .1rem .3rem rgba(0,0,0,.5);z-index:2}
.lfmap .lg{color:#cfcde6;font:600 1.05rem "Lavi Text";text-align:center;margin-top:.4rem}
.lfside{position:absolute;right:1.75rem;top:7rem;bottom:13.2rem;overflow:hidden;width:25rem;z-index:10;display:flex;flex-direction:column;align-items:center;gap:.75rem}
.lfwheel{width:22rem;height:23.4rem;position:relative;filter:drop-shadow(0 .6rem 1rem rgba(0,0,0,.45))}.lfwheel svg{width:100%;height:100%}
.lfnow{width:100%;background:#FFF6DA;border:.3rem solid #E9B934;border-radius:1.4rem;padding:.7rem 1rem;text-align:center;color:#2A2035;box-shadow:0 .35rem 0 rgba(0,0,0,.25)}
.lfnow b{display:block;font:2rem "Lavi Display";font-weight:400}.lfnow .num{display:block;font:4.4rem "Lavi Display";color:#E8457B;line-height:1}
.lfnow span{display:block;font:600 1.35rem "Lavi Text";color:#5c5870}
.lfnext{width:100%;background:#13122a;border:.2rem solid #4a4870;border-radius:1.1rem;color:#fff;padding:.7rem 1rem;font:600 1.35rem "Lavi Text"}
.lfnext b{color:#FFC1DA;font:1.4rem "Lavi Display";font-weight:400}
.lflog{width:100%;display:flex;flex-direction:column;gap:.35rem;flex:1 1 0;min-height:0;overflow:hidden;-webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
.lflog p{margin:0;background:rgba(19,18,42,.78);color:#fff;border-radius:.8rem;padding:.35rem .8rem;font:600 1.1rem "Lavi Text";border-left:.4rem solid var(--pc)}
.lfdash{position:absolute;left:.75rem;right:.75rem;bottom:.6rem;height:11.75rem;display:flex;gap:.75rem;z-index:15}
.lfp{flex:1;min-width:0;background:#fff;border-radius:1.4rem;border:.3rem solid var(--pc);position:relative;padding:.6rem .7rem .5rem 7rem;box-shadow:0 .38rem 0 rgba(0,0,0,.25);transition:transform .35s,box-shadow .35s}
.lfp.on{transform:translateY(-.9rem);box-shadow:0 0 0 .38rem #F2559A,0 .6rem 1.9rem rgba(242,85,154,.7)}
.lfp.ret{opacity:.85}
.lfp>.av{position:absolute;left:.6rem;top:.6rem;width:5.75rem;height:5.75rem;border-radius:50%;border:.38rem solid var(--pc);background:#fff;overflow:hidden}
.lfp .nm{position:absolute;left:.35rem;top:6.1rem;width:6.3rem;text-align:center;background:var(--pc);color:#fff;border-radius:99rem;font:1.35rem "Lavi Display";padding:.1rem 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lfp .cash{font:2.5rem "Lavi Display";color:#1F8A3B;line-height:1.05;white-space:nowrap}.lfp .cash.neg{color:#c0392b}
.lfp .row{display:flex;gap:.35rem;flex-wrap:wrap;margin-top:.35rem;padding-right:3rem}
.lfp .tg{font:600 1.05rem "Lavi Text";border-radius:.6rem;padding:.15rem .5rem;background:#F1EFF5;color:#2A2035;white-space:nowrap}
.lfp .tg.j{background:#E5F0FF}.lfp .tg.h{background:#FFF1DE}.lfp .tg.l{background:#FFE9F2}.lfp .tg.i{background:#FFE1E1;color:#a3261b}
.lfp .mini{position:absolute;right:.4rem;bottom:.5rem;width:3rem;height:4.4rem}.lfp .mini svg{width:4.4rem;height:3rem;transform:rotate(-90deg) translate(-.7rem,-.7rem);transform-origin:center}
.lfp .flag{position:absolute;right:.5rem;top:.4rem;background:#FFC1DA;color:#2A2035;font:1rem "Lavi Display";padding:.1rem .6rem;border-radius:99rem}
.lfmo{position:absolute;inset:0;z-index:30;pointer-events:none;opacity:0;transition:opacity .25s}
.lfmo.show{opacity:1}
.lfmo .dim{position:absolute;inset:0;background:rgba(20,14,40,.55)}
.lfmo .band{position:absolute;left:-2.5rem;right:-2.5rem;top:9.4rem;height:11.25rem;background:#1d1a33;transform:rotate(-2.5deg) translateX(-110%);display:flex;align-items:center;justify-content:center;box-shadow:0 .6rem 1.9rem rgba(0,0,0,.5);transition:transform .45s cubic-bezier(.2,.9,.3,1.1)}
.lfmo.show .band{transform:rotate(-2.5deg)}
.lfmo .band h1{margin:0;font:5rem "Lavi Display";font-weight:400;color:#FFF3C4;text-shadow:0 .3rem 0 #000;white-space:nowrap;max-width:110rem;overflow:hidden;text-overflow:ellipsis;padding:0 4rem}
.lfmo .strip{position:absolute;left:-2.5rem;right:-2.5rem;top:20.2rem;height:3.6rem;background:var(--kc,#FFD447);transform:rotate(-2.5deg) translateX(110%);display:flex;align-items:center;justify-content:center;font:1.9rem "Lavi Display";letter-spacing:.55rem;color:#fff;text-shadow:0 .15rem 0 rgba(0,0,0,.3);transition:transform .45s .1s cubic-bezier(.2,.9,.3,1.1)}
.lfmo.show .strip{transform:rotate(-2.5deg)}
.lfmo .cards{position:absolute;left:0;right:0;top:27rem;display:flex;justify-content:center;gap:3.75rem}
.lfmo .cc{min-width:28rem;max-width:40rem;background:#FFF6DA;border:.45rem solid #E9B934;border-radius:1.6rem;box-shadow:0 .9rem 0 rgba(0,0,0,.3);text-align:center;padding:1.4rem 2rem 1.6rem;position:relative;transform:scale(.6);transition:transform .4s .2s cubic-bezier(.3,1.5,.5,1)}
.lfmo.show .cc{transform:none}
.lfmo .cc .ic{font-size:6.5rem;line-height:1.1}
.lfmo .cc h2{margin:.3rem 0 .2rem;font:3rem "Lavi Display";font-weight:400;color:#2A2035}
.lfmo .cc .big{display:inline-block;margin-top:.5rem;background:var(--kc,#1F8A3B);color:#fff;font:2.6rem "Lavi Display";padding:.3rem 1.6rem;border-radius:99rem}
.lfmo .cc p{font:600 1.5rem "Lavi Text";color:#5c5870;margin:.8rem 0 0}
.lfmo .cc .fig{position:absolute;left:-8rem;bottom:-1rem;width:10rem;height:13rem}.lfmo .cc .fig svg{width:100%;height:100%}
.lfcall{position:absolute;left:50%;top:8rem;transform:translateX(-50%);z-index:25;background:#27A85A;color:#fff;font:2.4rem "Lavi Display";padding:.5rem 2rem;border-radius:99rem;box-shadow:0 .4rem 0 rgba(0,0,0,.25);animation:lfcall 1.6s both;white-space:nowrap;border:.25rem solid #fff}
.lfcall.stop{background:#E5322B}.lfcall.pay{background:#27A85A}.lfcall.gold{background:#FFD447;color:#2A2035}
@keyframes lfcall{0%{opacity:0;transform:translate(-50%,1rem) scale(.7)}12%{opacity:1;transform:translate(-50%,0) scale(1.05)}20%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-1.4rem)}}
.lfend{position:absolute;inset:0;z-index:40;background:radial-gradient(circle at 50% 40%,#7c3fd0,#2a1a6b);overflow:hidden;animation:lfin .5s both}
@keyframes lfin{from{opacity:0}}
.lfend .burst{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 38%,rgba(255,255,255,.07) 0 8deg,transparent 8deg 16deg);animation:lfspin 60s linear infinite}
@keyframes lfspin{to{transform:rotate(360deg)}}
.lfend .go{position:absolute;top:2.5rem;left:0;right:0;text-align:center;font:6.9rem "Lavi Display";color:#FFC1DA;text-shadow:0 .5rem 0 #8a3b00}
.lfend .go small{display:block;font:2.25rem "Lavi Display";color:#fff;text-shadow:none;margin-top:-.3rem}
.lfend .podium{position:absolute;left:0;right:0;bottom:7.5rem;display:flex;justify-content:center;align-items:flex-end;gap:1.9rem}
.lfend .lfpod{width:18.75rem;text-align:center}
.lfend .lfpod .av{display:block;width:9.4rem;height:9.4rem;border-radius:50%;border:.5rem solid var(--pc);overflow:hidden;margin:0 auto -1.25rem;background:#fff;position:relative;z-index:2}
.lfend .lfpod .lfblk{background:linear-gradient(#FFE58A,#E9B934);border-radius:1.25rem 1.25rem 0 0;padding:2.1rem .6rem .6rem;color:#2A2035;box-shadow:0 .5rem 0 #9c6f00;animation:lfrise .8s both}
@keyframes lfrise{from{transform:translateY(40%);opacity:0}}
.lfend .lfpod .lfblk b{display:block;font:2.75rem "Lavi Display";font-weight:400}.lfend .lfpod .lfblk span{font:600 1.6rem "Lavi Text"}.lfend .lfpod .lfblk .tot{display:block;font:2.4rem "Lavi Display";color:#1F6B30}
.lfend .lfpod .lfblk i{display:block;font:600 1.25rem "Lavi Text";color:#6b4e00;font-style:normal;margin-top:.4rem}
.lfend .rest{position:absolute;right:3.75rem;top:18.75rem;width:22rem;background:rgba(19,18,42,.8);border-radius:1.4rem;border:.25rem solid #F2559A;padding:1rem;color:#fff;font:600 1.5rem "Lavi Text"}
.lfend .rest div{display:flex;justify-content:space-between;padding:.4rem 0;border-bottom:1px solid #3e3b66}.lfend .rest div:last-child{border:0}
.lfend .est{position:absolute;left:3.75rem;top:18.75rem;width:22rem;background:rgba(19,18,42,.8);border-radius:1.4rem;border:.25rem solid #42C99A;padding:1rem;color:#fff;font:600 1.35rem "Lavi Text"}
.lfend .est h3{margin:0 0 .4rem;font:1.75rem "Lavi Display";font-weight:400;color:#42C99A}.lfend .est h3.c{color:#FFC1DA;margin-top:.8rem}.lfend .est small{display:block;color:#cfcde6;font-size:1.15rem}
.lfend .tip{position:absolute;bottom:2rem;left:0;right:0;text-align:center;color:#fff;font:600 1.4rem "Lavi Text";opacity:.85}
/* full screen during play (TV design rule): no app header, no Lavi bubble; small join badge only */
html.ingame:has(.lftv) .tvtop,html.ingame:has(.lftv) #host,html.ingame:has(.lftv) #bubble{display:none!important}
html.ingame:has(.lftv) #stage{top:0;padding:0}
html.ingame:has(.lftv) #joinqr{transform:scale(.62);transform-origin:100% 100%;opacity:.85}
.lfs2{position:absolute;inset:0;z-index:28;pointer-events:none;opacity:0;transition:opacity .3s}.lfs2.show{opacity:1}
.lfs2 .dim{position:absolute;inset:0;background:rgba(20,14,40,.62)}
.lftv.s2on .lfside{z-index:29}
.lfs2 .band{position:absolute;left:-2.5rem;right:27rem;top:7.5rem;height:9.5rem;background:#1d1a33;transform:rotate(-2.5deg);display:flex;align-items:center;justify-content:center;box-shadow:0 .6rem 1.9rem rgba(0,0,0,.5)}
.lfs2 .band h1{margin:0;font:5rem "Lavi Display";font-weight:400;color:#FFF3C4;text-shadow:0 .3rem 0 #000;white-space:nowrap}
.lfs2 .strip{position:absolute;left:-2.5rem;right:27rem;top:16.6rem;height:3.4rem;background:#7B3FE4;transform:rotate(-2.5deg);overflow:hidden;display:flex;align-items:center;justify-content:center;font:1.8rem "Lavi Display";letter-spacing:.5rem;color:#fff}
.lfs2 .strip i{position:absolute;left:0;top:0;bottom:0;background:rgba(255,255,255,.22);width:var(--left,100%);transition:width 1s linear}
.lfs2 .strip span{position:relative}
.lfs2 .nums{position:absolute;left:21rem;right:30rem;top:23rem;display:grid;grid-template-columns:repeat(5,1fr);gap:1.4rem}
.lfs2 .n{position:relative;height:11.5rem;border-radius:1.6rem;background:#FFF6DA;border:.45rem solid #E9B934;box-shadow:0 .6rem 0 rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .2s,box-shadow .2s}
.lfs2 .n b{font:5.4rem "Lavi Display";font-weight:400;color:#2A2035;line-height:1}
.lfs2 .n.own{background:var(--pc);border-color:#fff}.lfs2 .n.own b{color:#fff;text-shadow:0 .2rem 0 rgba(0,0,0,.3)}
.lfs2 .n .who{font:600 1.5rem "Lavi Text";color:#fff;margin-top:.2rem;white-space:nowrap;max-width:95%;overflow:hidden;text-overflow:ellipsis}
.lfs2 .n .av{position:absolute;top:-1.6rem;right:-1.2rem;width:4.2rem;height:4.2rem;border-radius:50%;border:.3rem solid #fff;background:#fff;overflow:hidden}
.lfs2 .n.hit{transform:scale(1.12);box-shadow:0 0 0 .5rem #F2559A,0 0 3rem #F2559A}
.lfs2 .n.miss{opacity:.45}
.lfs2 .ppl{position:absolute;left:21rem;right:30rem;top:51rem;display:flex;justify-content:center;gap:1.6rem;flex-wrap:wrap}
.lfs2 .pp{position:relative;display:flex;align-items:center;gap:.6rem;background:#13122a;border:.25rem solid var(--pc);border-radius:99rem;padding:.3rem 1.2rem .3rem .3rem;color:#fff;font:1.7rem "Lavi Display"}
.lfs2 .pp .av{width:3.6rem;height:3.6rem;border-radius:50%;overflow:hidden;background:#fff}
.lfs2 .pp.ok:after{content:"✓";position:absolute;left:2.4rem;top:-.6rem;width:2rem;height:2rem;border-radius:50%;background:#42C99A;color:#fff;font:1.3rem "Lavi Display";display:flex;align-items:center;justify-content:center;border:.15rem solid #fff}
.lfs2 .msg{position:absolute;left:21rem;right:30rem;top:60.5rem;text-align:center;color:#fff;font:600 1.9rem "Lavi Text"}
.lfend .lfpod .lfblk em{display:block;font:600 1.05rem "Lavi Text";color:#5a4300;font-style:normal;margin-top:.2rem;line-height:1.3}
.lfend .tiebar{position:absolute;top:13.6rem;left:0;right:0;text-align:center}.lfend .tiebar span{display:inline-block;background:#FFC1DA;color:#2A2035;font:2.4rem "Lavi Display";padding:.3rem 2rem;border-radius:99rem;box-shadow:0 .3rem 0 #C2337A}
.lfph .lfs2g{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.lfph .lfs2g button{position:relative;height:64px;border-radius:16px;border:3px solid #E9B934;background:#FFF6DA;color:#2A2035;font:30px "Lavi Display"}
.lfph .lfs2g button.mine{background:#FFC1DA;border-color:#fff;box-shadow:0 0 0 3px #fff}
.lfph .lfs2g button[disabled]:not(.mine){opacity:.5;background:var(--pc,#ccc);color:#fff;border-color:transparent}
.lfph .lfs2g button small{position:absolute;left:0;right:0;bottom:2px;font:600 10px "Lavi Text";white-space:nowrap;overflow:hidden}

.lfph{display:flex;flex-direction:column;gap:12px;padding:4px 2px 18px}
.lfme{display:flex;align-items:center;gap:10px;background:#fff;border-radius:18px;padding:10px 12px;color:#1c2540;border-left:8px solid var(--pc);box-shadow:0 3px 0 rgba(0,0,0,.12)}
.lfme .av{width:46px;height:46px}.lfme b{font-size:18px;font-weight:900;display:block}.lfme small{font-size:13px;font-weight:800;color:#55607a}
html.tv3d:root .lfph:has(.lfopts,.lfwheelb,.lfs2g,.lfnums) .lfme{display:none!important}
html:root .lfph .lfopt>i{width:54px;flex:none;display:flex;justify-content:center}.lfph .lfme>div{flex:1;min-width:0}.lfph .lfme b{white-space:nowrap;font-size:clamp(14px,calc((min(100vw,430px) - 215px)/var(--bl,10)*1.75),18px)}.lfph .lfme small{white-space:nowrap;overflow:hidden;text-overflow:clip}.lfph .lfme .cash{flex:none}.lfph .lfme .cash.m{font-size:19px}html.tv3d:root .lfph .lfme .av{width:56px!important;height:56px!important;flex:none}
.lfme .cash{margin-left:auto;font-size:22px;font-weight:900;color:#1a7a3a}
.lfq{font-size:22px;font-weight:900;text-align:center;margin:6px 0 0}
.lfhint{font-size:14px;font-weight:700;text-align:center;opacity:.75;margin:0}
.lfopts{display:flex;flex-direction:column;gap:10px}
.lfopt{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#fff;color:#1c2540;border:0;border-radius:18px;padding:14px;box-shadow:0 4px 0 rgba(0,0,0,.15);font:inherit}
.lfopt:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.15)}
.lfopt i{font-size:34px;font-style:normal;width:44px;text-align:center}
.lfopt b{display:block;font-size:19px;font-weight:900}.lfopt small{display:block;font-size:13px;font-weight:700;color:#55607a}
.lfopt .amt{margin-left:auto;font-size:22px;font-weight:900;color:#1a7a3a;white-space:nowrap}
.lfopt.ghost{background:rgba(255,255,255,.18);color:inherit;box-shadow:none}
.lfwheelb{display:block;width:250px;height:266px;margin:4px auto 0;border:0;background:none;padding:0;touch-action:none}
.lfwheelb svg{width:100%;height:100%}.lfwheelb .lp-wh{transition:transform 1.6s cubic-bezier(.15,.7,.2,1)}
.lfrow2{display:flex;gap:10px;justify-content:center}
.lfsmall{background:#fff;color:#1c2540;box-shadow:0 3px 0 rgba(0,0,0,.12);border:0;border-radius:14px;padding:10px 14px;font:inherit;font-weight:900;font-size:15px}
.lfwait{text-align:center;padding:18px 8px}.lfwait .av{width:96px;height:96px;display:block;margin:6px auto 0}.lfwait b{display:block;font-size:22px;font-weight:900;margin-top:6px}.lfwait span{display:block;font-size:15px;font-weight:700;opacity:.8;margin-top:4px}
.lfnums{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.lfnums button{height:52px;border-radius:14px;border:0;font:inherit;font-size:22px;font-weight:900;background:#fff;color:#1c2540}
.lfnums button[disabled]{opacity:.3}.lfnums button.pk{background:#E0317D;color:#fff}
.lfph{font-family:"Lavi Text",system-ui,sans-serif}
html.ph:has(.lfph) .top{background:#F1F0FF;border-bottom-color:#F2559A}
html.ph:has(.lfph),html.ph:has(.lfph) body{background:linear-gradient(180deg,#43208A 0%,#6A2FC4 55%,#E57FB5 100%) fixed !important}
.lfph .lfq{font:26px "Lavi Display";font-weight:400;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.3)}
.lfph .lfhint{color:#fff}
.lfph .lfopt{background:#FFF6DA;border:3px solid #E9B934;box-shadow:0 4px 0 rgba(0,0,0,.3)}
.lfph .lfopt b{font-family:"Lavi Display";font-weight:400;font-size:21px}
.lfph .lfopt.ghost{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.3);color:#fff}.lfph .lfopt.ghost small{color:#eee}
.lfph .lfwait{color:#2A2D3A}.lfph .lfwait b{font-family:"Lavi Display";font-weight:400;font-size:26px}
.lfph .lfsmall{background:#FFC1DA;color:#2A2035;box-shadow:0 4px 0 #C2337A}
`;
  function css() {
    if (document.getElementById('lfcss')) return;
    const st = document.createElement('style');
    st.id = 'lfcss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* the 3D world */
  let T3 = null;
  const T3P = () => T3 || (T3 = import('../c3d/vendor/three.module.min.js'));
  const WX = x => x - LP_W / 2,
    WZ = y => y - LP_H / 2;
  function txtTex(T, lines, o) {
    // a small canvas picture of text, for signs and name tags
    o = o || {};
    const fs = o.fs || 44,
      pad = o.pad || 18,
      c = document.createElement('canvas'),
      g = c.getContext('2d');
    g.font = `400 ${fs}px "Lavi Display",sans-serif`;
    const w = Math.max(...lines.map(l => g.measureText(l).width)) + pad * 2,
      h = lines.length * fs * 1.15 + pad * 1.4;
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    g.font = `400 ${fs}px "Lavi Display",sans-serif`;
    if (o.bg) {
      g.fillStyle = o.bg;
      const r = Math.min(h / 2, o.r || h / 2);
      g.beginPath();
      g.roundRect(2, 2, c.width - 4, c.height - 4, r);
      g.fill();
      if (o.edge) {
        g.lineWidth = 5;
        g.strokeStyle = o.edge;
        g.stroke();
      }
    }
    g.fillStyle = o.ink || '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, c.width / 2, pad * 0.7 + fs * 1.15 * (i + 0.5)));
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return { t, w: c.width, h: c.height };
  }
  function mat(T, c, o) {
    return new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  }
  function shadowAll(o) {
    o.traverse(m => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
  }
  /* the props, built from simple shapes in the board game's plastic colours. Units = board units (a space is 30 across). */
  function prop3(T, o) {
    const G = new T.Group(),
      s = o.s || 1,
      add = (geo, m, x, y, z) => {
        const me = new T.Mesh(geo, m);
        me.position.set(x || 0, y || 0, z || 0);
        G.add(me);
        return me;
      };
    const roof = (w, d, h, c) => {
      const sh = new T.Shape();
      sh.moveTo(-w / 2, 0);
      sh.lineTo(0, h);
      sh.lineTo(w / 2, 0);
      sh.lineTo(-w / 2, 0);
      const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
      g.translate(0, 0, -d / 2);
      return new T.Mesh(g, mat(T, c));
    };
    if (o.k === 'tree') {
      add(new T.CylinderGeometry(1.2 * s, 1.6 * s, 9 * s, 7), mat(T, '#7A4A26'), 0, 4.5 * s);
      const m = mat(T, o.c || '#2E9A3E');
      add(new T.IcosahedronGeometry(7.6 * s, 1), m, 0, 14 * s);
      add(new T.IcosahedronGeometry(5.2 * s, 1), m, -4 * s, 11 * s, 1.5 * s);
      add(new T.IcosahedronGeometry(5.4 * s, 1), m, 4 * s, 11.5 * s, -1 * s);
      add(new T.IcosahedronGeometry(3.6 * s, 1), mat(T, '#5CC75A'), -2 * s, 18 * s, 2 * s);
    } else if (o.k === 'pine') {
      add(new T.CylinderGeometry(1.1 * s, 1.4 * s, 6 * s, 6), mat(T, '#6B3F1F'), 0, 3 * s);
      add(new T.ConeGeometry(9 * s, 15 * s, 8), mat(T, '#228A40'), 0, 12 * s);
      add(new T.ConeGeometry(7 * s, 13 * s, 8), mat(T, '#1F7A3A'), 0, 20 * s);
    } else if (o.k === 'bush') {
      const m = mat(T, '#3FAE47');
      add(new T.IcosahedronGeometry(4 * s, 1), m, -3.5 * s, 3 * s);
      add(new T.IcosahedronGeometry(4.4 * s, 1), m, 3.5 * s, 3.2 * s);
      add(new T.IcosahedronGeometry(4.6 * s, 1), mat(T, '#4DBF52'), 0, 5.4 * s, -1);
      add(new T.SphereGeometry(1.1, 6, 4), mat(T, '#FF6B9A'), -2.5 * s, 8.5 * s, 2);
      add(new T.SphereGeometry(1.1, 6, 4), mat(T, '#FFE14A'), 3 * s, 7 * s, 2.5);
    } else if (o.k === 'house') {
      add(new T.BoxGeometry(18 * s, 11 * s, 14 * s), mat(T, '#FFF6E2'), 0, 5.5 * s);
      const r = roof(22 * s, 16 * s, 9.5 * s, o.c || '#E5322B');
      r.position.y = 11 * s;
      G.add(r);
      add(new T.BoxGeometry(4 * s, 6.4 * s, 0.6), mat(T, '#8A4E2A'), 0, 3.2 * s, 7 * s);
      add(new T.BoxGeometry(3.4 * s, 3 * s, 0.6), mat(T, '#9FD8FF'), -5.4 * s, 7 * s, 7 * s);
      add(new T.BoxGeometry(3.4 * s, 3 * s, 0.6), mat(T, '#9FD8FF'), 5.4 * s, 7 * s, 7 * s);
      add(new T.BoxGeometry(2.6 * s, 6 * s, 2.6 * s), mat(T, '#B5564A'), 5 * s, 16 * s, -2 * s);
    } else if (o.k === 'mount') {
      add(new T.ConeGeometry(24 * s, 36 * s, 6), mat(T, '#8C93A8', { flatShading: true }), -5 * s, 18 * s);
      add(new T.ConeGeometry(7.2 * s, 10.8 * s, 6), mat(T, '#FFFFFF', { flatShading: true }), -5 * s, 31 * s);
      add(new T.ConeGeometry(17 * s, 27 * s, 6), mat(T, '#7B8297', { flatShading: true }), 12 * s, 13.5 * s, 6 * s);
      add(new T.ConeGeometry(5 * s, 7.6 * s, 6), mat(T, '#FFFFFF', { flatShading: true }), 12 * s, 23.4 * s, 6 * s);
    } else if (o.k === 'palm') {
      const tm = mat(T, '#9A6B3E');
      for (let i = 0; i < 5; i++)
        add(new T.CylinderGeometry(1.1, 1.4, 5.4, 6), tm, Math.sin(i * 0.35) * 2, 2.7 + i * 5);
      const lm = mat(T, '#2EA84F', { side: T.DoubleSide });
      for (let k = 0; k < 6; k++) {
        const l = add(new T.SphereGeometry(1, 8, 4), lm, 0, 0, 0);
        l.scale.set(11, 1, 3);
        const a = (k / 6) * Math.PI * 2;
        l.position.set(2 + Math.cos(a) * 7, 25, Math.sin(a) * 7);
        l.rotation.y = -a;
        l.rotation.z = -0.35;
      }
      add(new T.SphereGeometry(1.6, 6, 4), mat(T, '#6B3E1A'), 2, 24, 1.5);
    } else if (o.k === 'college') {
      add(new T.BoxGeometry(52, 24, 22), mat(T, '#C8553D'), 0, 12);
      add(new T.BoxGeometry(30, 26, 8), mat(T, '#F4EEDD'), 0, 13, 13);
      for (const x of [-11, -5.5, 0, 5.5, 11])
        add(new T.CylinderGeometry(1.4, 1.4, 22, 10), mat(T, '#FFFFFF'), x, 11, 17.5);
      const r = roof(32, 10, 9, '#F4EEDD');
      r.position.set(0, 26, 13);
      G.add(r);
      add(new T.SphereGeometry(6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(T, '#3E7BE0'), 0, 24);
      for (const x of [-20, -14, 14, 20]) add(new T.BoxGeometry(4, 6, 0.6), mat(T, '#FFE9A8'), x, 15, 11);
    } else if (o.k === 'office') {
      add(new T.BoxGeometry(26, 46, 20), mat(T, '#5C8FD6'), 0, 23);
      const wm = mat(T, '#CFE8FF');
      for (let r = 0; r < 6; r++)
        for (const x of [-8, -3, 3, 8]) add(new T.BoxGeometry(3, 3.6, 0.5), wm, x, 8 + r * 6.2, 10.1);
      add(new T.BoxGeometry(28, 3, 22), mat(T, '#2E4F86'), 0, 47);
      add(new T.BoxGeometry(8, 6, 0.6), mat(T, '#2E4F86'), 0, 3, 10.2);
    } else if (o.k === 'chapel') {
      add(new T.BoxGeometry(30, 20, 22), mat(T, '#FFFFFF'), 0, 10);
      const r = roof(34, 24, 12, '#E36A8C');
      r.position.y = 20;
      G.add(r);
      add(new T.BoxGeometry(10, 22, 10), mat(T, '#FFFFFF'), 0, 31, 6);
      add(new T.ConeGeometry(7.5, 14, 4), mat(T, '#E36A8C'), 0, 49, 6).rotation.y = Math.PI / 4;
      add(new T.SphereGeometry(2.4, 10, 8), mat(T, '#F7C51E'), 0, 37, 11.2);
      add(new T.BoxGeometry(8, 10, 0.6), mat(T, '#8A4E2A'), 0, 5, 11.1);
      const h = new T.Shape();
      h.moveTo(0, -3);
      h.bezierCurveTo(-5, 1, -3, 5, 0, 2.5);
      h.bezierCurveTo(3, 5, 5, 1, 0, -3);
      const hm = add(new T.ExtrudeGeometry(h, { depth: 1.6, bevelEnabled: false }), mat(T, '#FF4F7B'), 0, 61, 5.2);
      hm.scale.set(1.2, 1.2, 1);
    } else if (o.k === 'villa') {
      add(new T.BoxGeometry(52, 20, 28), mat(T, '#FFF3D6'), 0, 10);
      const r = roof(58, 32, 11, '#E8833A');
      r.position.y = 20;
      G.add(r);
      add(new T.BoxGeometry(12, 13, 0.6), mat(T, '#8A4E2A'), 0, 6.5, 14.1);
      for (const x of [-18, 18]) add(new T.BoxGeometry(8, 7, 0.6), mat(T, '#9FD8FF'), x, 11, 14.1);
      add(new T.BoxGeometry(58, 1.2, 34), mat(T, '#E0C9A0'), 0, 0.6);
    } else if (o.k === 'stop') {
      add(new T.CylinderGeometry(1, 1, 22, 8), mat(T, '#9AA0AA'), 0, 11);
      const tx = txtTex(T, ['STOP'], { fs: 60, pad: 30 });
      const oct = new T.Mesh(new T.CylinderGeometry(11, 11, 1.6, 8), [
        mat(T, '#ffffff'),
        new T.MeshLambertMaterial({ color: '#E0243A' }),
        mat(T, '#E0243A'),
      ]);
      oct.rotation.x = Math.PI / 2;
      oct.rotation.y = Math.PI / 8;
      oct.position.y = 30;
      G.add(oct);
      const face = new T.Mesh(
        new T.PlaneGeometry(16, (16 * tx.h) / tx.w),
        new T.MeshBasicMaterial({ map: tx.t, transparent: true }),
      );
      face.position.set(0, 30, 1);
      G.add(face);
      const lb = txtTex(T, [o.lab], { fs: 40, bg: '#1B2A44', ink: '#FFFFFF' });
      const ban = new T.Mesh(
        new T.PlaneGeometry((lb.w / lb.h) * 7, 7),
        new T.MeshBasicMaterial({ map: lb.t, transparent: true }),
      );
      ban.position.set(0, 13, 1.5);
      G.add(ban);
    } else if (o.k === 'sign') {
      add(new T.CylinderGeometry(1, 1, 16, 8), mat(T, '#7A4A26'), 0, 8);
      const lb = txtTex(T, [o.lab], { fs: 44, bg: o.c, r: 12 });
      const b = new T.Mesh(
        new T.PlaneGeometry((lb.w / lb.h) * 10, 10),
        new T.MeshBasicMaterial({ map: lb.t, transparent: true }),
      );
      b.position.set(0, 19, 0.8);
      G.add(b);
    }
    const lo = { stop: 52, sign: 32, tree: 28, pine: 34, palm: 38 }[o.k];
    if (lo) G.userData.lo = lo * (o.k === 'stop' || o.k === 'sign' || o.k === 'palm' ? 1 : s);
    shadowAll(G);
    G.position.set(WX(o.x), 0, WZ(o.y));
    return G;
  }
  /* a Game of Life car: open top, six peg holes, people pegs in it, the player's name above */
  const PEGP = [
    [0.5, -4.3],
    [0.5, 4.3],
    [-6, -4.3],
    [-6, 4.3],
    [-12.5, -4.3],
    [-12.5, 4.3],
  ];
  function car3(T, col, name) {
    const G = new T.Group(),
      body = new T.Group(),
      sc = new T.Group();
    sc.scale.setScalar(0.64);
    G.add(sc);
    sc.add(body);
    const C = new T.Color(col),
      sh = k => {
        const c = C.clone();
        c.offsetHSL(0, 0, -k);
        return c;
      },
      lt = k => {
        const c = C.clone();
        c.offsetHSL(0, 0, k);
        return c;
      };
    const gl = c => new T.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0.05 });
    const m = gl(C),
      mIn = gl(lt(0.06)),
      dk = C.getHSL({}).l < 0.42,
      mFl = new T.MeshStandardMaterial({ color: dk ? lt(0.13) : sh(0.12), roughness: 0.5 }),
      mHole = new T.MeshStandardMaterial({
        color: dk ? sh(0.04) : sh(0.32),
        roughness: 0.6,
      }); /* dark colours: lighter floor */
    const chrome = new T.MeshStandardMaterial({ color: '#F4F4F8', roughness: 0.2, metalness: 0.6 }),
      tyre = new T.MeshStandardMaterial({ color: '#34343E', roughness: 0.7 }),
      hub = new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.3 });
    const add = (geo, mm, x, y, z, p) => {
      const me = new T.Mesh(geo, mm);
      me.position.set(x, y, z);
      (p || body).add(me);
      return me;
    };
    const rr = (w, d, h, r, mm, x, y, z, bev) => {
      const s = new T.Shape(),
        a = w / 2 - r,
        c = d / 2 - r;
      s.absarc(a, c, r, 0, Math.PI / 2);
      s.absarc(-a, c, r, Math.PI / 2, Math.PI);
      s.absarc(-a, -c, r, Math.PI, 1.5 * Math.PI);
      s.absarc(a, -c, r, 1.5 * Math.PI, 2 * Math.PI);
      const g = new T.ExtrudeGeometry(s, {
        depth: h,
        bevelEnabled: true,
        bevelSize: bev || 1.2,
        bevelThickness: bev || 1.2,
        bevelSegments: 4,
        curveSegments: 10,
      });
      g.rotateX(-Math.PI / 2);
      return add(g, mm, x, y, z);
    };
    rr(38, 22, 4.5, 6, m, 0, 3.2, 0, 1.6); // chassis
    rr(30, 19, 2.6, 4.5, m, -2.5, 7.4, 0, 1.4); // tub walls (top at the old floor height)
    rr(26, 15, 0.6, 3.5, mFl, -3.5, 11.2, 0, 0.3); // floor, a deeper shade of the car colour
    const hood = rr(9, 19, 3.2, 4, mIn, 14.5, 7.6, 0, 1.4);
    hood.scale.y = 1;
    const ws = add(
      new T.BoxGeometry(1.2, 6, 17),
      new T.MeshStandardMaterial({ color: '#CFF0FF', transparent: true, opacity: 0.7, roughness: 0.1 }),
      11.2,
      13.2,
      0,
    );
    ws.rotation.z = -0.45;
    for (const z of [-7, 7]) {
      add(
        new T.SphereGeometry(1.6, 12, 10),
        new T.MeshStandardMaterial({ color: '#FFF6C8', emissive: '#FFE58A', emissiveIntensity: 0.35 }),
        20.4,
        6.2,
        z,
      );
    }
    for (const z of [-7, 7])
      add(
        new T.BoxGeometry(0.8, 1.8, 3.4),
        new T.MeshStandardMaterial({ color: '#FF4D6A', emissive: '#FF2E55', emissiveIntensity: 0.3 }),
        -20.2,
        6.4,
        z,
      );
    for (const x of [20.8, -20.6]) {
      const bm = add(new T.CapsuleGeometry(1, 18, 4, 10), chrome, x, 3.6, 0);
      bm.rotation.x = Math.PI / 2;
    }
    for (const [x, z] of [
      [11, -11.6],
      [11, 11.6],
      [-11, -11.6],
      [-11, 11.6],
    ]) {
      const w = add(new T.CylinderGeometry(4.2, 4.2, 3.6, 20), tyre, x, 4, z);
      w.rotation.x = Math.PI / 2;
      const h = add(new T.CylinderGeometry(2, 2, 3.8, 14), hub, x, 4, z);
      h.rotation.x = Math.PI / 2;
    }
    for (const [x, z] of PEGP) add(new T.CylinderGeometry(2, 2, 0.5, 14), mHole, x, 11.6, z);
    shadowAll(body);
    const pegs = new T.Group();
    sc.add(pegs);
    const nt = txtTex(T, [String(name).replace(/^Bot (?=.)/, '')], { fs: 46, bg: col, edge: '#ffffff' });
    const tag = new T.Sprite(new T.SpriteMaterial({ map: nt.t, depthTest: false }));
    tag.scale.set((nt.w / nt.h) * 6.6, 6.6, 1);
    tag.position.y = 28.5;
    /* above the head */ tag.renderOrder = 5;
    G.add(tag);
    const ring = new T.Mesh(
      new T.TorusGeometry(26, 2.2, 8, 40),
      new T.MeshBasicMaterial({ color: '#FFD447', transparent: true, opacity: 0.9 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1;
    ring.visible = false;
    sc.add(ring);
    return { G, body, pegs, tag, ring, n: 0, cols: '' };
  }
  function pegs3(T, c, cols, popFrom) {
    const now = performance.now();
    while (c.pegs.children.length > cols.length) c.pegs.remove(c.pegs.children[c.pegs.children.length - 1]);
    cols.forEach((col, k) => {
      let p = c.pegs.children[k];
      if (!p) {
        p = new T.Group();
        const m = mat(T, col);
        const m2 = new T.MeshStandardMaterial({ color: col, roughness: 0.3 });
        const st = new T.Mesh(new T.CapsuleGeometry(2.1, 4.2, 4, 12), m2);
        st.position.y = 4.2;
        const hd = new T.Mesh(new T.SphereGeometry(2.7, 16, 12), m2);
        hd.position.y = 9.2;
        p.add(st, hd);
        shadowAll(p);
        p.position.set(PEGP[k][0], 11.5, PEGP[k][1]);
        c.pegs.add(p);
        p.userData.popAt = k >= popFrom ? Infinity : 0;
      }
      p.children.forEach(x => x.material.color.set(col));
    });
  }
  function pegCols(S, s, v) {
    const L0 = lookOf(S, s),
      n = Math.min(6, 1 + v.married + v.kids),
      out = [];
    for (let k = 0; k < n; k++)
      out.push(
        k === 0 ? L0.me : k === 1 && v.married ? '#FF7DB8' : (k + (s === 'p1' ? 0 : 1)) % 2 ? '#5C9BFF' : '#FF7DB8',
      );
    return out;
  }
  /* bake static board scenery into one mesh per material look */
  function lfMerge(T, PG) {
    PG.updateMatrixWorld(true);
    const B = new Map(),
      kill = [];
    PG.traverse(m => {
      if (!m.isMesh || Array.isArray(m.material)) return;
      const a = m.material;
      if (!a.isMeshLambertMaterial || a.map || a.transparent) return;
      const k = a.color.getHexString() + '|' + (a.flatShading ? 1 : 0) + '|' + a.side;
      let b = B.get(k);
      if (!b) B.set(k, (b = { a, g: [] }));
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const n in g.attributes) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(m.matrixWorld);
      b.g.push(g);
      kill.push(m);
    });
    kill.forEach(m => {
      m.parent.remove(m);
      m.geometry.dispose();
    });
    B.forEach(({ a, g }) => {
      let n = 0;
      g.forEach(x => (n += x.attributes.position.count));
      const P = new Float32Array(n * 3),
        N = new Float32Array(n * 3);
      let o = 0;
      g.forEach(x => {
        P.set(x.attributes.position.array, o * 3);
        N.set(x.attributes.normal.array, o * 3);
        o += x.attributes.position.count;
        x.dispose();
      });
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.BufferAttribute(P, 3));
      G.setAttribute('normal', new T.BufferAttribute(N, 3));
      G.computeBoundingSphere();
      const me = new T.Mesh(G, a);
      me.castShadow = true;
      me.receiveShadow = true;
      me.matrixAutoUpdate = false;
      PG.add(me);
    });
    PG.updateMatrixWorld(true);
  }
  async function world(V) {
    const T = await T3P();
    if (!V.root.isConnected) return;
    const host = V.root.querySelector('.lf3d');
    const R = new T.WebGLRenderer({ antialias: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.outputColorSpace = T.SRGBColorSpace;
    host.appendChild(R.domElement);
    const sc = new T.Scene();
    sc.background = new T.Color('#9ED8F5');
    sc.fog = new T.Fog('#9ED8F5', 700, 1500);
    sc.add(new T.HemisphereLight('#ffffff', '#5a7a40', 1.6));
    const sun = new T.DirectionalLight('#fff4dc', 2.2);
    sun.position.set(-160, 320, 240);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -300, right: 300, top: 560, bottom: -560, near: 10, far: 1000 });
    sun.shadow.bias = -0.0006;
    sc.add(sun);
    try {
      !L.onePhone && window.GFIN && GFIN(T, R, sc, { ds: 40, env: 0.16 });
    } catch (e) {
      console.warn('gfin', e);
    }
    /* the table and the board on it */
    const table = new T.Mesh(new T.PlaneGeometry(3000, 3000), mat(T, '#8B5A33'));
    table.rotation.x = -Math.PI / 2;
    table.position.y = -6;
    table.receiveShadow = true;
    sc.add(table);
    const edge = new T.Mesh(new T.BoxGeometry(LP_W + 2 * LP_M + 8, 6, LP_H + 2 * LP_M + 8), [
      mat(T, '#2E6B22'),
      mat(T, '#2E6B22'),
      mat(T, '#3d8a2c'),
      mat(T, '#2E6B22'),
      mat(T, '#2E6B22'),
      mat(T, '#2E6B22'),
    ]);
    edge.position.y = -3.05;
    edge.receiveShadow = true;
    sc.add(edge);
    const cv = document.createElement('canvas'),
      K2 = 4;
    cv.width = (LP_W + 2 * LP_M) * K2;
    cv.height = (LP_H + 2 * LP_M) * K2;
    const g = cv.getContext('2d');
    g.fillStyle = '#7CC657';
    g.fillRect(0, 0, cv.width, cv.height);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = R.capabilities.getMaxAnisotropy();
    const top = new T.Mesh(
      new T.PlaneGeometry(LP_W + 2 * LP_M, LP_H + 2 * LP_M),
      new T.MeshLambertMaterial({ map: tex }),
    );
    top.rotation.x = -Math.PI / 2;
    top.receiveShadow = true;
    sc.add(top);
    const img = new Image();
    img.onload = () => {
      g.drawImage(img, 0, 0, cv.width, cv.height);
      tex.needsUpdate = true;
      V.dirty = 1;
    };
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-LP_M} ${-LP_M} ${LP_W + 2 * LP_M} ${LP_H + 2 * LP_M}" width="${(LP_W + 2 * LP_M) * K2}" height="${(LP_H + 2 * LP_M) * K2}">${lpMargin()}${LB.flat}</svg>`,
      );
    {
      const PG = new T.Group();
      LB.P3.forEach(o => PG.add(prop3(T, o)));
      sc.add(PG);
      try {
        lfMerge(T, PG);
      } catch (e) {
        console.warn('lfmerge', e);
      }
    }
    /* the Start spinner-stand and sea edge: a little plastic bridge over the college road for the real-game feel */
    const cam = new T.PerspectiveCamera(36, 16 / 9, 5, 3000);
    V.t3 = { T, R, sc, cam, cars: {}, host };
    V.dirty = 1;
    resize3(V);
  }
  function resize3(V) {
    const t = V.t3;
    if (!t) return;
    const w = t.host.clientWidth,
      h = t.host.clientHeight;
    if (!w) return;
    if (t.w === w && t.h === h) return;
    t.w = w;
    t.h = h;
    t.R.setSize(w, h, false);
    t.cam.aspect = w / h;
    /* keep the driver in the middle of the open space between the map, the wheel and the dashboards */
    const rem = w / 120;
    t.cam.setViewOffset(w, h, ((25 + 1.75 - 16.9 - 1) * rem) / 2, ((11.75 + 0.6 - 5.75) * rem) / 2, w, h);
    t.cam.updateProjectionMatrix();
  }
  function rider3(S, now) {
    /* the player's own 3D character sits in the driver seat; rides while moving, cheers on good cards */
    const t = V.t3;
    if (!t || !(window.GN3DG && GN3DG.ready)) return;
    t.W = t.W || { scene: t.sc, cam: t.cam, alive: () => !!(V && V.t3 === t && V.root.isConnected) };
    const A = V.anim,
      p = S.pub;
    for (const s in t.cars) {
      const c = t.cars[s];
      if (!p.P.includes(s)) continue;
      const m =
        A && !A.done && A.s === s && now >= A.T0 ? 'ride' : V.rm && V.rm.s === s && now < V.rm.until ? V.rm.m : 'sit';
      if (c.rm === m && c.rider && c.rider.parent === c.pegs.parent) continue;
      c.rm = m;
      const g = GN3DG.fig(t.W, s, m, { h: 21, yaw: Math.PI / 2 });
      if (!g) continue;
      const hs = c.pegs.parent;
      if (g.parent !== hs) hs.add(g);
      g.position.set(PEGP[0][0] - 2, 6.4, PEGP[0][1] * 0.8);
      c.rider = g;
      const pg = c.pegs.children[0];
      if (pg) pg.visible = false;
    }
  }
  function syncCars(S) {
    const t = V.t3;
    if (!t) return;
    const { T } = t,
      p = S.pub;
    p.P.forEach(s => {
      let c = t.cars[s];
      const col = colOf(S, s),
        v = p.pl[s];
      if (!c || c.col !== col) {
        if (c) t.sc.remove(c.G);
        c = t.cars[s] = car3(T, col, (S.names || {})[s] || s);
        c.col = col;
        t.sc.add(c.G);
        const P0 = V.pos[s];
        if (P0) poseCar(c, P0[0], P0[1], P0[2], 0);
      }
      const cols = pegCols(S, s, v),
        key = cols.join(',');
      if (c.cols !== key) {
        const had = c.cols ? c.cols.split(',').length : cols.length;
        c.cols = key;
        pegs3(T, c, cols, had);
      }
      c.ring.visible =
        p.phase === 'play' && (p.busy && p.log && p.log.length ? p.log[p.log.length - 1].s : p.turn) === s;
      if (c.rider) {
        c.rm = null;
        const pg = c.pegs.children[0];
        if (pg) pg.visible = false;
      }
    });
    rider3(S, performance.now());
  }
  function poseCar(c, x, y, a, lift) {
    c.G.position.set(WX(x), lift || 0, WZ(y));
    c.G.rotation.y = -a;
  }
  let V = null;
  window.__lfV = () => V;
  window.__lfD = () => ({ LP_MAIN, LP_BR, LP_CR, LP_W, LP_H });
  function build(el, S) {
    if (!LB) LB = lpBuild3D();
    el.innerHTML = `<div class="lftv"><div class="lf3d"></div><div class="lftop"><div class="t">The Game of Life<small>Lavi Games</small></div><div class="pill" id="lfpill"></div><div class="chip" id="lfchip"></div></div>
   <div class="lfmap"><h4>The whole road</h4><div class="mb"><svg viewBox="0 0 ${LP_W} ${LP_H}" preserveAspectRatio="none" aria-hidden="true">${LB.full}</svg><div class="dots"></div></div><div class="lg">College → Married → House → Retire</div></div>
   <div class="lfside"><div class="lfwheel">${lpWheel(false, 0)}</div><div class="lfnow"></div><div class="lfnext"></div><div class="lflog"></div></div>
   <div class="lfdash"></div><div class="lfs2"></div><div class="lfmo"></div></div>`;
    V = {
      el,
      root: el.querySelector('.lftv'),
      mo: el.querySelector('.lfmo'),
      cam: { x: 200, y: 860, tx: 200, ty: 860, z: 1, tz: 1 },
      cars: {},
      pos: {},
      mvk: null,
      evk: null,
      ang: 0,
      anim: null,
      last: performance.now(),
    };
    const ws = el.querySelector('.lfwheel svg');
    ws.querySelectorAll('[id]').forEach(n => (n.id = 'tv-' + n.id));
    V.wh = ws.querySelector('#tv-lp-wh');
    V.hub = ws.querySelector('#tv-lp-hub');
    V.hubc = ws.querySelector('#tv-lp-hubc');
    V.ptr = ws.querySelector('#tv-lp-ptr');
    if (V.hub) V.hub.textContent = '';
    world(V).catch(e => console.warn('life 3d', e));
    const loop = now => {
      if (!V || !V.root.isConnected) {
        if (V && V.t3)
          try {
            V.t3.R.dispose();
          } catch (error) {
            report(error);
          }
        V = null;
        return;
      }
      const dt = Math.min(60, now - V.last);
      V.cdt = Math.min(500, now - V.last);
      V.last = now;
      tick(now, dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  function camApply(now) {
    const t = V.t3;
    if (!t) return;
    if (V.root.querySelector('.lfend')) {
      V.endF = (V.endF || 0) + 1;
      if (V.endF > 90) return;
    } else V.endF = 0;
    /* the retirement screen covers the board: stop drawing the whole 3D road behind it */ resize3(V);
    const C = V.cam,
      x = WX(C.x),
      z = WZ(C.y),
      d = 1 / C.z;
    t.cam.position.set(x - 18 * d, 150 * d, z + 185 * d);
    t.cam.lookAt(x, 0, z - 10);
    /* active ring pulse, pegs popping in */
    Object.values(t.cars).forEach(c => {
      if (c.ring.visible) {
        const k = 1 + 0.08 * Math.sin(now / 220);
        c.ring.scale.set(k, k, k);
      }
      c.pegs.children.forEach(p => {
        const at = p.userData.popAt;
        if (at === 0) {
          p.scale.setScalar(1);
          return;
        }
        if (at === Infinity) {
          p.scale.setScalar(0.001);
          return;
        }
        const u = Math.min(1, Math.max(0, (now - at) / 600));
        const e = u <= 0 ? 0.001 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
        p.scale.setScalar(Math.max(0.001, e));
        p.position.y = 11.5 + (1 - u) * 14;
        if (u >= 1) p.userData.popAt = 0;
      });
    });
    /* nothing stands between the camera and the car that is driving */
    if (!t.lows || now - t.lowT > 3000) {
      t.lowT = now;
      t.lows = [];
      t.sc.traverse(o => {
        if (o.userData.lo) t.lows.push(o);
      });
    }
    {
      const c = Object.values(t.cars).find(c => c.ring.visible),
        P = c && c.G.position;
      for (const o of t.lows) {
        const q = o.position,
          z1 = P ? q.z - P.z : 0,
          hid = P && z1 > 4 && z1 < o.userData.lo && Math.abs(q.x - P.x + 4) < 27,
          to = hid ? 0.22 : 1,
          k = o.scale.y;
        if (Math.abs(k - to) > 0.004) o.scale.setScalar(k + (to - k) * Math.min(1, (V.cdt || 16) / 160));
        else if (k !== to) o.scale.setScalar(to);
      }
    }
    try {
      tagsClear(t, now);
    } catch (error) {
      report(error);
    }
    (window.GNB && window.GNB(t.T, t.sc), t.R.render(t.sc, t.cam));
  }
  /* a name tag slides sideways to stay clear of the road map and the wheel, as long as its car can be seen */
  function tagsClear(t, now) {
    if (!V.bcR || now - V.bcRt > 1000) {
      V.bcRt = now;
      const cr = t.R.domElement.getBoundingClientRect(),
        w = innerWidth,
        m = V.root.querySelector('.lfmap'),
        d = V.root.querySelector('.lfwheel'),
        n = V.root.querySelector('.lfside');
      const f = x => ((x - cr.left) / cr.width) * 2 - 1;
      const R = e => e && e.getBoundingClientRect(),
        a = R(m),
        b = R(d),
        c = R(n);
      V.bcR =
        b && c
          ? [
              a && a.width && a.right < w * 0.4 ? f(a.right + 8) : f(0),
              b.width && b.left > w * 0.5 ? f(b.left - 8) : f(w),
              c.width && c.left > w * 0.5 ? f(c.left - 8) : f(w),
            ]
          : 0;
      V.bcD = b ? 1 - (2 * (b.bottom - cr.top)) / cr.height : 0;
    }
    if (!V.bcR) return;
    const v3 = V.bcV || (V.bcV = new t.T.Vector3()),
      r3 = V.bcU || (V.bcU = new t.T.Vector3());
    t.cam.updateMatrixWorld();
    r3.setFromMatrixColumn(t.cam.matrixWorld, 0);
    Object.values(t.cars).forEach(c => {
      const g = c.tag;
      if (!g) return;
      g.position.set(0, 28.5, 0);
      g.parent.updateWorldMatrix(true, false);
      g.updateMatrixWorld(true);
      v3.setFromMatrixPosition(g.matrixWorld);
      const wx = v3.x,
        wy = v3.y,
        wz = v3.z;
      v3.project(t.cam);
      const x = v3.x,
        y = v3.y;
      v3.set(wx + r3.x, wy + r3.y, wz + r3.z).project(t.cam);
      const per = v3.x - x;
      if (!(per > 0)) return;
      const hw = g.scale.x * 0.5 * per * (g.parent.scale.x || 1),
        lo = V.bcR[0] + hw,
        hi = (y > V.bcD ? V.bcR[1] : V.bcR[2]) - hw;
      let to = Math.max(lo, Math.min(hi, x));
      if (to === x || Math.abs(to - x) > hw * 1.6) return;
      v3.set(wx, wy, wz).addScaledVector(r3, (to - x) / per);
      g.parent.worldToLocal(v3);
      g.position.copy(v3);
    });
  }
  function setCar(s, x, y, a, lift) {
    V.pos[s] = [x, y, a];
    const c = V.t3 && V.t3.cars[s];
    if (c) poseCar(c, x, y, a, (lift || 0) * 2);
  }
  function parkAll(S, skip, roll) {
    const roll0 = performance.now();
    if (!roll && V.roll && roll0 - V.rollT < 450) roll = 1; // cars sharing a space sit side by side
    const p = S.pub,
      groups = {};
    p.P.forEach(s => {
      if (s === skip) return;
      const v = p.pl[s],
        k = v.pos == null || v.pos < 0 ? 'st' : v.pos === 9 && v.path === 'career' ? 'of' : v.pos;
      (groups[k] = groups[k] || []).push(s);
    });
    Object.values(groups).forEach(g => {
      const cols = Math.min(3, g.length);
      g.forEach((s, i) => {
        const [x, y, a] = carXY(p.pl[s]),
          r = Math.floor(i / cols),
          n = Math.min(cols, g.length - r * cols),
          off = ((i % cols) - (n - 1) / 2) * 40 + (r % 2) * 20;
        const o0 = V.pos[s],
          X = x + off,
          Y = y + r * 34;
        if (roll && o0 && Math.hypot(o0[0] - X, o0[1] - Y) < 120) {
          (V.roll = V.roll || {})[s] = [o0.slice(), [X, Y, a], roll0];
          V.rollT = roll0;
        } else {
          if (V.roll) delete V.roll[s];
          setCar(s, X, Y, a);
        }
      });
    }); /* cars on one space spread across the screen (left-right, then a staggered row nearer the TV), so no car hides another */
  }
  function focus(S) {
    const p = S.pub,
      s = p.turn,
      v = p.pl[s];
    const [x, y] = carXY(v);
    return [x, y - 20];
  }
  function call(txt, cls) {
    const d = document.createElement('div');
    d.className = 'lfcall ' + (cls || '');
    d.textContent = txt;
    V.root.appendChild(d);
    setTimeout(() => d.remove(), 1700);
  }
  /* life moments: the Trivia banner, a strip, and a cream card. Weddings show who sent a gift. */
  function cardFor(S, ev) {
    const p = S.pub,
      s = ev.s,
      v = p.pl[s] || {};
    let k = '#2F86DE',
      h = '',
      ic = '',
      t = '',
      big = '',
      nt = '',
      mood = 'happy';
    if (ev.k === 's2w') {
      k = '#7B3FE4';
      h = 'SPIN TO WIN';
      ic = '🎉';
      t = 'Won Spin to Win!';
      big = '+$200,000';
      nt = `Number ${ev.spins[ev.spins.length - 1]} came up`;
      mood = 'cheer';
    } else if (ev.k === 'job') {
      k = '#8E44C9';
      h = 'NEW CAREER';
      ic = ico(ev.job);
      t = ev.job;
      big = K(ev.sal) + ' salary';
      nt = 'Paid on every Pay Day';
    } else if (ev.k === 'house') {
      k = '#F28A2E';
      h = 'NEW HOME';
      ic = LP_ICON[ev.n] || '🏠';
      t = ev.n;
      big = '−' + K(ev.buy);
      nt = 'Sells for more when you retire';
      mood = 'cheer';
    } else if (ev.k === 'retire') {
      const rp = v.retPlace,
        rb = [100, 50, 20, 10, 5, 0][(rp || 9) - 1] || 0;
      big = rp ? `${['1st', '2nd', '3rd', '4th', '5th', '6th'][rp - 1]} to retire${rb ? ' · +' + K(rb) : ''}` : '';
      k = '#E5322B';
      h = 'RETIRED';
      ic = ev.home2 === 'estates' ? '🏛️' : '🌄';
      t = ev.home2 === 'estates' ? 'Millionaire Estates' : 'Countryside Acres';
      nt = ev.home2 === 'estates' ? 'Richest there gets 4 Life tiles' : 'Safe and sound: +1 Life tile';
      mood = 'cheer';
    } else if (ev.k === 'sq') {
      const q = LP_SP[ev.i];
      if (!q) return '';
      if (q.t === '$') {
        k = q.amt > 0 ? '#F7B500' : '#F28A2E';
        h = q.amt > 0 ? 'LUCKY DAY' : 'BILL';
        ic = q.amt > 0 ? '💰' : '💸';
        t = q.txt;
        big = (q.amt > 0 ? '+' : '−') + lpMoney(Math.abs(q.amt));
        mood = q.amt > 0 ? 'cheer' : 'lose';
      } else if (q.t === 'P') {
        k = '#27A85A';
        h = 'PAY DAY';
        ic = '💵';
        t = 'Pay Day!';
        big = v.career ? '+' + lpMoney(v.career[1]) : '$0';
        nt = v.career ? '' : 'No job yet';
        mood = 'cheer';
      } else if (q.t === 'L') {
        k = '#2F86DE';
        h = 'LIFE TILE';
        ic = '⭐';
        t = q.txt;
        big = '+1 Life tile';
        nt = 'Worth money at the end';
      } else if (q.t === 'B' || q.t === 'T') {
        k = '#FF5FA8';
        h = q.t === 'T' ? 'TWINS!' : 'BABY!';
        ic = q.t === 'T' ? '👶👶' : '👶';
        t = q.txt;
        big = '+1 Life tile';
        mood = 'cheer';
      } else if (q.t === 'M') {
        k = '#FF5FA8';
        h = 'WEDDING';
        ic = '💍';
        t = 'Got married!';
        big = ev.gift ? '+' + K(ev.gift.amt) : '';
        nt = 'Gifts from everyone · +1 Life tile · spin again';
        mood = 'cheer';
      } else if (q.t === 'G') {
        k = '#E5322B';
        h = 'STOP';
        ic = '🎓';
        t = 'Graduation day!';
        nt = 'Pick a career on your phone';
      } else if (q.t === 'H') {
        k = '#E5322B';
        h = 'STOP';
        ic = '🏡';
        t = 'Time to buy a house';
        nt = 'Choose on your phone';
      } else if (q.t === 'R') {
        k = '#E5322B';
        h = 'STOP';
        ic = '🌅';
        t = ev.place ? `Retired ${['1st', '2nd', '3rd', '4th', '5th', '6th'][ev.place - 1]}!` : 'Retire!';
        big = ev.bonus ? '+' + K(ev.bonus) + ' bonus' : '';
        nt = 'Pick where to retire on your phone';
        mood = 'cheer';
      } else if (q.t === 'J' || q.t === 'D') {
        k = '#F28A2E';
        h = q.t === 'D' ? 'TAXES' : 'BILL';
        ic = q.t === 'D' ? '🧾' : ico(q.job);
        t = q.t === 'D' ? 'Taxes due' : q.txt;
        big = ev.big || '';
        nt = ev.note || '';
        mood = ev.big === 'Free' || ev.big === '$0' ? 'happy' : 'lose';
      } else if (q.t === 'A') {
        k = '#F28A2E';
        h = 'OOPS';
        ic = q.ins === 'car' ? '🚗' : '🏚️';
        t = q.txt;
        big = ev.big || '';
        nt = ev.note || '';
        mood = ev.big === 'Covered' || ev.big === '$0' ? 'happy' : 'lose';
      } else if (q.t === 'F') {
        k = '#8E44C9';
        h = 'YOU’RE FIRED';
        ic = '📦';
        t = 'Lost your job';
        nt = 'Pick a new career on your phone';
        mood = 'lose';
      } else if (q.t === 'K') {
        k = '#8E44C9';
        h = 'MID-LIFE CRISIS';
        ic = '🏍️';
        t = 'Time for a change';
        nt = 'Pick a new career on your phone';
      } else if (q.t === 'N') {
        k = '#2F86DE';
        h = 'NIGHT SCHOOL';
        ic = '🌙';
        t = 'Go back to school?';
        nt = '$20K for a degree career';
      } else if (q.t === 'W') {
        k = '#7B3FE4';
        h = 'SPIN TO WIN';
        ic = '🎡';
        t = 'Spin to Win!';
        big = '$200,000 prize';
        nt = 'Everyone picks a number on their phone';
        mood = 'cheer';
      }
    } else return '';
    return {
      k,
      mood,
      html: `<div class="fig">${L.full(s, mood)}</div><div class="h">${h}</div><div class="ic">${ic}</div><div class="t">${esc(t)}</div>${big ? `<div class="big">${esc(big)}</div>` : ''}${nt ? `<div class="nt">${esc(nt)}</div>` : ''}<div class="nt">${nm(S, s)}</div>`,
    };
  }
  function showCard(S, ev) {
    const c = cardFor(S, ev);
    if (!c) return;
    if (ev.s) V.rm = { s: ev.s, m: c.mood === 'cheer' ? 'sitcheer' : 'sit', until: performance.now() + 4000 };
    const box = document.createElement('div');
    box.innerHTML = lfi(c.html);
    const q = k => {
        const e = box.querySelector(k);
        return e ? e.textContent : '';
      },
      s = ev.s,
      who = (S.names || {})[s] || s;
    const h = q('.h'),
      t = q('.t'),
      big = q('.big'),
      nts = [...box.querySelectorAll('.nt')].map(e => e.textContent).filter(x => x && x !== who),
      ic = q('.ic');
    const title =
      ev.k === 'sq' && LP_SP[ev.i] && LP_SP[ev.i].t === 'M'
        ? `${who} is getting married!`
        : ev.k === 'retire'
          ? `${who} retired!`
          : ev.k === 's2w'
            ? `${who} wins $200,000!`
            : `${who}: ${t}`;
    let gifts = '';
    if (ev.k === 'sq' && LP_SP[ev.i] && LP_SP[ev.i].t === 'M') {
      const others = S.pub.P.filter(o => o !== s);
      gifts = `<p>${others.map(o => esc((S.names || {})[o] || o)).join(', ')} each send a gift. The bank adds $10,000.</p>`;
    }
    V.mo.style.setProperty('--kc', c.k);
    V.mo.innerHTML = `<div class="dim"></div><div class="band"><h1>${esc(title)}</h1></div><div class="strip">${esc(h)}</div><div class="cards"><div class="cc"><div class="fig">${L.full(s, /−|lose|FIRED/.test(c.html) ? 'lose' : 'cheer')}</div><div class="ic">${lfi(ic)}</div><h2>${esc(t)}</h2>${big ? `<div class="big">${esc(big)}</div>` : ''}${gifts}${nts.map(n => `<p>${esc(n)}</p>`).join('')}</div></div>`;
    void V.mo.offsetWidth;
    V.mo.classList.add('show');
    clearTimeout(V.cardT);
    V.cardT = setTimeout(() => V && V.mo.classList.remove('show'), CARD_MS - 150);
    V.cam.tz = 1.25;
    try {
      L.sfx(/−/.test(c.html) ? 'wrong' : 'ding');
    } catch (error) {
      report(error);
    }
  }
  /*
   * Spin to Win: the ten numbers with whoever picked them, a draining pick clock, then the big wheel
   * spins until someone's number comes up
   */
  function s2wPaint(S) {
    const p = S.pub,
      el = V.el.querySelector('.lfs2'),
      A = V.s2,
      o = p.offer && p.offer.k === 's2w' ? p.offer : null,
      N = S.names || {};
    const on = !!A || (!!o && p.phase === 'play' && (!V.anim || V.anim.done) && !V.mo.classList.contains('show'));
    el.classList.toggle('show', on);
    V.root.classList.toggle('s2on', on);
    if (!on) return;
    const picks = A ? A.ev.picks : o.picks,
      by = A ? A.ev.s : o.by,
      own = {};
    Object.entries(picks || {}).forEach(([q, a]) => a.forEach(n => (own[n] = q)));
    const want = q => (q === by ? 2 : 1),
      left = A ? 0 : Math.max(0, (o.until || 0) - (S.now || Date.now()));
    const nums = Array.from({ length: 10 }, (_, k) => {
      const n = k + 1,
        q = own[n];
      return `<div class="n ${q ? 'own' : ''}" data-n="${n}" style="--pc:${q ? colOf(S, q) : '#ccc'}">${q ? L.av(q) : ''}<b>${n}</b>${q ? `<span class="who">${nm(S, q)}</span>` : ''}</div>`;
    }).join('');
    const ppl = p.P.map(
      q =>
        `<div class="pp ${(picks[q] || []).length >= want(q) ? 'ok' : ''}" style="--pc:${colOf(S, q)}">${L.av(q)}${nm(S, q)}${want(q) === 2 ? ' ×2' : ''}</div>`,
    ).join('');
    const h = `<div class="dim"></div><div class="band"><h1>Spin to Win! $200,000</h1></div><div class="strip"><i style="--left:${A ? 0 : Math.round((left / S2W_PICK_MS) * 100)}%"></i><span>${A ? 'SPINNING' : 'PICK A NUMBER ON YOUR PHONE'}</span></div>
   <div class="nums">${nums}</div><div class="ppl">${ppl}</div><div class="msg">${A ? '' : esc(`${N[by] || by} picks 2 numbers, everyone else picks 1. First number to come up wins.`)}</div>`;
    if (paint(el, h) !== false) V.s2n = [...el.querySelectorAll('.n')];
    if (!A) {
      const st = el.querySelector('.strip i');
      requestAnimationFrame(() => {
        if (st) {
          st.style.transition = `width ${Math.max(0, left) / 1000}s linear`;
          st.style.width = '0%';
        }
      });
    }
  }
  function s2wTick(now) {
    const A = V.s2;
    if (!A || now < A.t0) return;
    const S = L.state,
      sp = A.ev.spins,
      k = Math.min(sp.length - 1, Math.floor((now - A.t0) / S2W_SPIN_MS)),
      u = Math.min(1, (now - A.t0 - k * S2W_SPIN_MS) / (S2W_SPIN_MS - 450));
    if (A.k !== k) {
      A.k = k;
      A.a0 = V.ang;
      const want = -(sp[k] - 1) * 36,
        base = V.ang + 360 * 2;
      A.a1 = base + ((((want - base) % 360) + 360) % 360);
      A.shown = 0;
      if (V.hub) V.hub.textContent = '';
      (V.s2n || []).forEach(e => e.classList.remove('hit', 'miss'));
    }
    const e = 1 - Math.pow(1 - u, 3);
    V.ang = A.a0 + (A.a1 - A.a0) * e;
    if (V.wh) V.wh.style.transform = `rotate(${V.ang.toFixed(1)}deg)`;
    const slot = Math.floor(V.ang / 36);
    if (A.rk != null && slot !== A.rk) {
      try {
        L.sfx('tick');
      } catch (error) {
        report(error);
      }
    }
    A.rk = slot;
    if (u >= 1 && !A.shown) {
      A.shown = 1;
      const n = sp[k],
        hit = k === sp.length - 1;
      if (V.hub) {
        V.hub.textContent = String(n);
        V.hub.setAttribute('font-size', '14');
        V.hub.setAttribute('y', '5');
        V.hub.setAttribute('fill', '#fff');
      }
      if (V.hubc) V.hubc.setAttribute('fill', LP_WC[n - 1]);
      const tile = (V.s2n || [])[n - 1];
      if (tile) tile.classList.add(hit ? 'hit' : 'miss');
      const m = V.el.querySelector('.lfs2 .msg');
      if (m)
        m.textContent = hit
          ? `${n}! ${(S.names || {})[A.ev.win] || A.ev.win} wins!`
          : `${n}… ${tile && tile.classList.contains('own') ? '' : 'nobody has it. '}Spin again!`;
      try {
        L.sfx(hit ? 'ding' : 'pop');
      } catch (error) {
        report(error);
      }
      if (hit)
        setTimeout(() => {
          if (!V || V.s2 !== A) return;
          V.s2 = null;
          s2wPaint(S);
          showCard(S, Object.assign({}, A.ev, { s: A.ev.win }));
        }, 1100);
    }
  }
  function startMove(S) {
    V.spun = null; // never show the last driver's number while the next one drives
    const p = S.pub,
      mv = p.mv,
      s = mv.by,
      a = Object.assign(mk0(), mv.from),
      b = mv.to,
      v = p.pl[s];
    const xs = [V.pos[s] || carXY(a)],
      xsI = [null];
    const s0 = a.pos == null ? (b.path === 'career' ? 10 : 0) : a.pos + 1;
    if (a.pos == null && b.path === 'career' && b.pos === 9) {
      xs.push(LP_OFFICE);
      xsI.push(null);
    } else
      for (let i = s0; i <= b.pos; i++) {
        xs.push(lpXY(i));
        xsI.push(i);
      }
    const spin = !!mv.spin,
      t0 = performance.now(),
      T0 = t0 + (spin ? SPIN_MS + 400 : 150),
      n = xs.length - 1,
      ev = p.ev && p.ev.s === s && p.ev.k === 'sq' ? p.ev : null;
    const nNew = ev ? (LP_SP[ev.i].t === 'T' ? 2 : 'BM'.includes(LP_SP[ev.i].t) ? 1 : 0) : 0;
    let a1 = V.ang;
    if (spin) {
      const want = -(mv.spin - 1) * 36,
        base = V.ang + 360 * 4;
      a1 = base + ((((want - base) % 360) + 360) % 360);
      if (V.hub) V.hub.textContent = '';
      if (V.hubc) V.hubc.setAttribute('fill', '#F2559A');
    }
    V.anim = {
      s,
      xs,
      xsI,
      n,
      t0,
      T0,
      T1: T0 + n * TILE_MS,
      a0: V.ang,
      a1,
      spin,
      fired: {},
      paid: (p.paid || []).map(x => x.i),
      sal: v.career ? v.career[1] : 0,
      sx: p.sx || [],
      ev,
      nNew,
      done: false,
      rk: null,
      num: mv.spin,
    };
    V.cam.tz = 0.9;
    V.anim.pk = n > 0 ? 0 : 1;
  }
  function tick(now, dt) {
    const S = L.state;
    if (!S || S.key !== 'tvlife' || !V) return;
    const A = V.anim,
      C = V.cam;
    if (V.t3 && !V.t3.synced) {
      V.t3.synced = 1;
      syncCars(S);
      Object.keys(V.pos).forEach(s => setCar(s, ...V.pos[s]));
    }
    s2wTick(now);
    if (V.roll)
      for (const s of Object.keys(V.roll)) {
        const [f, g, t0] = V.roll[s],
          u = Math.min(1, (now - t0) / 450),
          e = 1 - Math.pow(1 - u, 3);
        let da = g[2] - f[2];
        if (da > Math.PI) da -= 2 * Math.PI;
        if (da < -Math.PI) da += 2 * Math.PI;
        if (!(A && !A.done && A.s === s && A.pk && now >= A.T0 && A.n > 0))
          setCar(s, f[0] + (g[0] - f[0]) * e, f[1] + (g[1] - f[1]) * e, f[2] + da * e);
        if (u >= 1) delete V.roll[s];
      }
    if (A && !A.done) {
      if (A.spin) {
        const u = Math.max(0, Math.min(1, (now - A.t0) / SPIN_MS)),
          e = 1 - Math.pow(1 - u, 3.4),
          ang = A.a0 + (A.a1 - A.a0) * e;
        V.ang = ang;
        if (V.wh) V.wh.style.transform = `rotate(${ang.toFixed(1)}deg)`;
        const slot = Math.floor(ang / 36);
        if (A.rk != null && slot !== A.rk) {
          try {
            L.sfx('tick');
          } catch (error) {
            report(error);
          }
        }
        A.rk = slot;
        if (V.ptr) {
          const ph = ((ang % 36) + 36) % 36;
          V.ptr.style.transform = u < 1 && ph < 9 ? `rotate(${(-14 * (1 - ph / 9)).toFixed(1)}deg)` : '';
          V.ptr.style.transformOrigin = '0 -60px';
        }
        if (u >= 1 && !A.hubShown) {
          A.hubShown = 1;
          V.spun = { s: A.s, n: A.num };
          side(S);
          if (V.hub) {
            V.hub.textContent = String(A.num);
            V.hub.setAttribute('font-size', '14');
            V.hub.setAttribute('y', '5');
            V.hub.setAttribute('fill', '#fff');
          }
          if (V.hubc) V.hubc.setAttribute('fill', LP_WC[A.num - 1]);
          A.sx.forEach((x, k) => setTimeout(() => V && call(x.t, x.c === 'pay' ? 'gold' : x.c), k * 900));
        }
      }
      if (!A.pk && now >= A.T0 + Math.min(A.n, 0.7) * TILE_MS) {
        A.pk = 1;
        parkAll(S, A.s, 1);
      }
      if (now >= A.T0 && A.n > 0) {
        const f = Math.max(0, Math.min(1, (now - A.T0) / (A.n * TILE_MS))),
          s = f * A.n,
          k = Math.min(A.n - 1, Math.floor(s)),
          u = s - k,
          P0 = A.xs[k],
          P1 = A.xs[k + 1];
        let da = P1[2] - P0[2];
        if (da > Math.PI) da -= 2 * Math.PI;
        if (da < -Math.PI) da += 2 * Math.PI;
        const e = k === A.n - 1 ? 1 - Math.pow(1 - u, 2) : u;
        const X = P0[0] + (P1[0] - P0[0]) * e,
          Y = P0[1] + (P1[1] - P0[1]) * e;
        setCar(A.s, X, Y, P0[2] + da * e, Math.sin(u * Math.PI) * 2.4);
        C.tx = X;
        C.ty = Y - 20;
        const at = Math.round(s);
        if (at > 0 && !A.fired[at]) {
          A.fired[at] = 1;
          try {
            L.sfx('tick');
          } catch (error) {
            report(error);
          }
          const sq = A.xsI[at];
          if (sq != null && A.paid.includes(sq) && at < A.n) {
            call('PAY DAY +' + lpMoney(A.sal), 'pay');
            try {
              L.sfx('ding');
            } catch (error) {
              report(error);
            }
          }
        }
      }
      if (now >= A.T1 + 220) {
        A.done = true;
        plates(S);
        side(S);
        if (V.ptr) V.ptr.style.transform = '';
        parkAll(S, null, 1);
        C.tz = 1;
        if (A.ev) {
          showCard(S, A.ev);
          V.evk = A.ev.k + ':' + A.ev.n;
        }
        if (A.nNew && V.t3 && V.t3.cars[A.s]) {
          const ps = V.t3.cars[A.s].pegs.children;
          let j = 0;
          ps.forEach(pg => {
            if (pg.userData.popAt === Infinity) pg.userData.popAt = now + 900 + j++ * 450;
          });
        }
        const f = focus(S);
        C.tx = f[0];
        C.ty = f[1];
      }
    } else if (!A || A.done) {
      const f = focus(S);
      C.tx = f[0];
      C.ty = f[1];
      if (V.t3)
        Object.values(V.t3.cars).forEach(c =>
          c.pegs.children.forEach(pg => {
            if (pg.userData.popAt === Infinity && !(V.anim && !V.anim.done)) pg.userData.popAt = now + 300;
          }),
        );
    }
    {
      const Z3 = window.GN3DG && GN3DG.ready ? 1.75 : 1;
      if (!V.mo.classList.contains('show') && C.tz > Z3) C.tz = Z3;
      if (Z3 > 1 && !V.mo.classList.contains('show') && (!A || A.done) && C.tz < Z3) C.tz = Z3;
    } /* closer on the board between moves so the riders read on a TV */
    if (
      S.pub &&
      S.pub.offer &&
      S.pub.offer.k === 's2w' &&
      !V.s2 &&
      !V.root.classList.contains('s2on') &&
      (!A || A.done) &&
      !V.mo.classList.contains('show')
    )
      s2wPaint(S);

    rider3(S, now);
    const cd = V.cdt || dt,
      kk = 1 - Math.exp(-cd / 260);
    /* the camera keeps up with the driver on a slow screen too */ C.x += (C.tx - C.x) * kk;
    C.y += (C.ty - C.y) * kk;
    C.z += (C.tz - C.z) * (1 - Math.exp(-dt / 600));
    camApply(now);
    if (V.dots)
      V.dots.forEach(([el, s]) => {
        const P0 = V.pos[s];
        if (P0) {
          el.style.left = ((P0[0] / LP_W) * 100).toFixed(2) + '%';
          el.style.top = ((P0[1] / LP_H) * 100).toFixed(2) + '%';
        }
      });
  }
  /* while the wheel spins and the car drives, nobody's money, tiles or news give the result away */
  const bcHold = p =>
    !!V &&
    !!p.mv &&
    !(V.plT && performance.now() - V.plT > 14000) &&
    ((V.mvk != null && p.mv.k !== V.mvk) || (!!V.anim && !V.anim.done && performance.now() < V.anim.T1 + 2500));
  function plates(S) {
    const p = S.pub,
      el = V.el.querySelector('.lfdash');
    const lgb = p.busy && p.log && p.log[p.log.length - 1],
      drv = lgb ? lgb.s : p.turn,
      bpl = bcHold(p) && V.pl0 ? V.pl0 : ((V.plT = 0), (V.pl0 = JSON.parse(JSON.stringify(p.pl))));
    if (bpl === V.pl0 && !V.plT && bcHold(p)) V.plT = performance.now();
    const h = p.P.map(s => {
      const v = bpl[s] || p.pl[s],
        on = p.phase === 'play' && drv === s,
        c = v.career;
      const five = p.P.length > 4;
      /* five cards side by side: only what fits */ const bits = [
        c
          ? `<span class="tg j">${five ? '' : ico(c[0]) + ' '}${esc(short(c[0]))} · ${K(c[1])}</span>`
          : `<span class="tg">${v.path === 'college' ? '🎓 In college' : 'Choosing a road'}</span>`,
      ];
      if (v.house) bits.push(`<span class="tg h">${LP_ICON[v.house.n] || '🏠'} ${esc(v.house.n)}</span>`);
      if (tiles(v))
        bits.push(`<span class="tg l">★ ${tiles(v)}${five ? '' : ` Life tile${tiles(v) === 1 ? '' : 's'}`}</span>`);
      if (v.loans) bits.push(`<span class="tg i">IOU ${K(v.loans)}</span>`);
      if (v.stock) bits.push(`<span class="tg">📈 ${v.stock}</span>`);
      return `<div class="lfp ${on ? 'on' : ''} ${v.retired ? 'ret' : ''}" style="--pc:${colOf(S, s)}">${on ? '<span class="flag">Turn</span>' : v.retired ? '<span class="flag">Retired</span>' : ''}${L.av(s)}<div class="nm">${nm(S, s).replace(/^Bot (?=.)/, '')}</div><div class="cash ${v.cash < 0 ? 'neg' : ''}">${lpMoney(v.cash)}</div><div class="row">${bits.join('')}</div><div class="mini">${lpCarSvg(s, v, lookOf(S, s))}</div></div>`;
    }).join('');
    paint(el, h);
    const dk = p.P.join(',') + p.turn;
    if (V.dotk !== dk) {
      V.dotk = dk;
      const box = V.el.querySelector('.lfmap .dots');
      box.innerHTML = p.P.map(
        s => `<i class="dot ${p.turn === s ? 'on' : ''}" data-s="${s}" style="background:${colOf(S, s)}"></i>`,
      ).join('');
      V.dots = [...box.children].map(e => [e, e.dataset.s]);
    }
  }
  function side(S) {
    const p = S.pub,
      lg = (p.log || [])[(p.log || []).length - 1],
      s = p.busy && lg ? lg.s : p.turn,
      v = p.pl[s],
      o = p.offer,
      who = String((S.names || {})[p.turn] || p.turn).replace(/^Bot (?=.)/, ''),
      bcb =
        !!(S.seats && S.seats[p.turn] && S.seats[p.turn].bot) ||
        /^Bot ./.test((S.names || {})[p.turn] || ''); /* a computer player has no phone */
    const what =
      p.phase !== 'play'
        ? 'Everyone has retired'
        : !v.path
          ? 'College or career?'
          : o
            ? {
                career: WHY[o.why] || 'Pick a career',
                salary: 'Pick a salary',
                house: 'Buy a house?',
                night: 'Night school?',
                retire: 'Where to retire?',
                s2w: 'Spin to Win! Pick numbers',
              }[o.k]
            : p.again
              ? 'Spin again!'
              : 'Spin the wheel';
    const s2b = p.busy && p.ev && p.ev.k === 's2w'; // Spin to Win is spinning
    const pill =
      p.phase !== 'play'
        ? 'Everyone has retired!'
        : s2b
          ? 'Spin to Win! Watch the wheel'
          : p.busy
            ? `${String((S.names || {})[s] || s).replace(/^Bot (?=.)/, '')}${{ job: ': new career!', house: ': new house!', retire: ' is retiring!' }[p.ev && p.ev.k] || ' is driving…'}`.replace(
                /^You is /,
                'You are ',
              ) /* the server has already moved on to the next player */
            : !p.pl[p.turn].path
              ? `${who}: college or career?`
              : o && o.k === 's2w'
                ? 'Spin to Win! Everyone pick a number on your phone'
                : o
                  ? `${who}: ${what.replace(/^You’re/, 'you’re')}${/pick/i.test(what) ? (bcb ? '' : ' on your phone') : bcb ? '' : ' Choose on your phone'}`
                  : bcb
                    ? `${who} is about to spin`
                    : `${who}'s turn · Spin on your phone!`;
    paint(V.el.querySelector('#lfpill'), esc(pill));
    const done = p.P.filter(q => p.pl[q].retired).length;
    paint(V.el.querySelector('#lfchip'), `${p.P.length} players${done ? ' · ' + done + ' retired' : ''}`);
    const hd = bcHold(p) && !s2b,
      hsp = hd && !!(p.mv && p.mv.spin),
      sp = V.spun && p.busy && !s2b && !(p.mv && V.mvk !== p.mv.k) ? V.spun : null;
    if (hsp && !sp)
      paint(
        V.el.querySelector('#lfpill'),
        esc(String((S.names || {})[s] || s).replace(/^Bot (?=.)/, '') + ' is spinning…'),
      );
    paint(
      V.el.querySelector('.lfnow'),
      s2b
        ? `<b>🎡 Spin to Win</b><span>First number to come up wins $200,000</span>`
        : hsp
          ? sp
            ? `<b>${nm(S, sp.s)} spun</b><span class="num">${sp.n}</span>`
            : `<b>${nm(S, s)}</b><span>Spinning the wheel…</span>`
          : sp
            ? `<b>${nm(S, sp.s)} spun</b><span class="num">${sp.n}</span><span>${esc(String(p.msg || '').replace(/^\S+ spun (\d+)\. /, '') || 'Move ' + sp.n + ' spaces')}</span>`
            : `<b>${nm(S, s).replace(/^Bot (?=.)/, '')}</b><span>${
                p.busy
                  ? esc(
                      String(p.msg || '')
                        .replace(/\bBot (?=[A-Z])/g, '')
                        .replace(/^\S+ spun (\d+)\. /, 'Spun $1 · '),
                    )
                  : esc(what)
              }${p.autoBy ? ' · playing for them' : ''}</span>`,
    );
    V.el
      .querySelector('.lfnow')
      .classList.toggle(
        'road-question',
        !p.busy && !p.autoBy && p.phase === 'play',
      ); /* the pill on top already says it */
    const tv = p.pl[p.turn];
    let nx = '';
    if (p.phase === 'play' && !p.busy && tv && tv.path) {
      const from = tv.pos == null ? -1 : tv.pos;
      for (let i = from + 1; i < LP_SP.length; i++) {
        const q = LP_SP[i];
        if (tv.path === 'career' && i < 10) continue;
        if ('GMHR'.includes(q.t)) {
          nx =
            {
              G: 'STOP · Graduation. Pick a career',
              M: 'STOP · Get married. Everyone sends a gift!',
              H: 'STOP · Buy a house',
              R: 'STOP · Retire!',
            }[q.t] + ` (${i - from} ${i - from === 1 ? 'space' : 'spaces'})`;
          break;
        }
      }
    }
    paint(V.el.querySelector('.lfnext'), nx ? `<b>Coming up for ${esc(who)}:</b> ${esc(nx)}` : '');
    V.el.querySelector('.lfnext').classList.toggle('road-question', !nx);
    /* no wheel while someone picks a road, a job or a house: it would cover the signs */
    V.el
      .querySelector('.lfwheel')
      .classList.toggle(
        'away',
        !p.busy && p.phase === 'play' && (!p.pl[p.turn].path || (!!p.offer && p.offer.k !== 's2w')),
      );
    paint(
      V.el.querySelector('.lflog'),
      (hsp ? (p.log || []).slice(0, -1) : p.log || [])
        .slice(-3)
        .reverse()
        .map(x => `<p style="--pc:${colOf(S, x.s)}">${esc(String(x.t).replace(/\bBot (?=[A-Z])/g, ''))}</p>`)
        .join(''),
    );
  }
  function endView(S) {
    const p = S.pub;
    let e = V.root.querySelector('.lfend');
    if (p.phase !== 'end' || !p.final) {
      if (e) e.remove();
      return;
    }
    if (e) return;
    e = document.createElement('div');
    e.className = 'lfend';
    const rows = p.P.slice().sort((a, b) => p.final[b] - p.final[a]),
      N = S.names || {};
    const sub = v =>
      [
        v.career ? short(v.career[0]) : '',
        v.house ? v.house.n : '',
        v.kids ? v.kids + (v.kids === 1 ? ' kid' : ' kids') : '',
      ]
        .filter(Boolean)
        .join(' · ');
    const place = s => 1 + rows.filter(q => p.final[q] > p.final[s]).length,
      MEDP = { 1: '👑 1st', 2: '🥈 2nd', 3: '🥉 3rd' }; // a tie shares the place
    const order = [1, 0, 2].filter(i => rows[i]),
      H = { 0: 23.5, 1: 20, 2: 17.5 } /* the money line fell out of the 3rd place block */,
      MED = rows.map(s => MEDP[place(s)] || place(s) + 'th');
    const tops = rows.filter(s => place(s) === 1),
      tie = tops.length > 1;
    const brk = v => {
      const tv = (v.tiles || []).reduce((a, b) => a + b, 0);
      return [
        `Cash ${lpMoney(v.cash)}`,
        v.house ? `House sold ${lpMoney(v.house.sale)}` : '',
        tiles(v) ? `${tiles(v)} Life tile${tiles(v) === 1 ? '' : 's'} ${lpMoney(tv)}` : '',
        v.loans ? `Loans −${lpMoney(Math.round(v.loans * 1.25))}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
    };
    const est = rows.filter(s => p.pl[s].home2 === 'estates'),
      cou = rows.filter(s => p.pl[s].home2 !== 'estates');
    e.innerHTML = `<div class="burst"></div><div class="go">EVERYONE RETIRED!<small>Cash + house sale + Life tiles, minus loans</small></div>
   <div class="est"><h3>Millionaire Estates</h3>${est.map(s => esc(N[s] || s)).join(', ') || 'Nobody'}<small>${est.some(s => p.fin && /^Richest/.test(p.fin[s] || '')) ? 'The richest one here got 4 more Life tiles' : est.length ? 'Nobody here was the richest: 2 Life tiles back' : 'The richest retires with 4 more Life tiles'}</small><h3 class="c">Countryside Acres</h3>${cou.map(s => esc(N[s] || s)).join(', ') || 'Nobody'}<small>Safe and sound: +1 Life tile</small></div>
   <div class="podium">${order
     .map(i => {
       const s = rows[i];
       return `<div class="lfpod" style="--pc:${colOf(S, s)}">${L.av(s)}<div class="lfblk" style="height:${H[i]}rem;animation-delay:${(2 - i) * 0.35}s"><b>${MED[i]}</b><span>${nm(S, s)}</span><span class="tot" data-v="${p.final[s]}">$0</span><i>${esc(sub(p.pl[s]))}</i><em>${esc(brk(p.pl[s]))}</em></div></div>`;
     })
     .join(
       '',
     )}</div>${tie ? `<div class="tiebar"><span>It’s a tie! ${tops.map(s => nm(S, s)).join(' and ')} share the win</span></div>` : ''}
   ${
     rows.length > 3
       ? `<div class="rest">${rows
           .slice(3)
           .map(
             (s, k) =>
               `<div><span>${MED[k + 3]} ${nm(S, s)}</span><span class="tot" data-v="${p.final[s]}">$0</span></div>`,
           )
           .join('')}</div>`
       : ''
   }
   <div class="tip">${rows
     .map(s =>
       p.fin && p.fin[s]
         ? nm(S, s) +
           ': ' +
           esc(
             p.fin[s]
               .replace(/^Millionaire Estates gamble lost: g/, 'lost the Millionaire Estates gamble, g')
               .replace(/^Richest/, 'richest'),
           )
         : '',
     )
     .filter(Boolean)
     .slice(0, 2)
     .join(' · ')}</div>`;
    V.root.appendChild(e);
    const t0 = performance.now();
    try {
      L.sfx('win');
    } catch (error) {
      report(error);
    }
    const up = now => {
      if (!e.isConnected) return;
      const u = Math.max(0, Math.min(1, (now - t0) / 2400)),
        k = 1 - Math.pow(1 - u, 3);
      e.querySelectorAll('.tot').forEach(x => (x.textContent = lpMoney(Math.round(+x.dataset.v * k))));
      if (u < 1) requestAnimationFrame(up);
    };
    requestAnimationFrame(up);
  }

  const ui = { pick: null, buy: false, spunAt: 0, wang: 0 };
  /* While others drive: your car with your family in it, what you have, and where everyone is on the road */
  function lifeSoFar(S, me, v) {
    const p = S.pub,
      N = S.names || {},
      family = [v.married ? 'Married' : v.kids ? '' : 'Just you', v.kids ? v.kids + (v.kids === 1 ? ' kid' : ' kids') : ''].filter(
        Boolean,
      ),
      facts = [
        ['Family', family.join(', ')],
        ['Home', v.house ? esc(v.house.n) : 'Renting'],
      ],
      after = p.P.slice(p.P.indexOf(p.turn) + 1).concat(p.P.slice(0, p.P.indexOf(p.turn))),
      next = after.find(q => q !== p.turn && !p.pl[q].retired),
      when = q => (q === p.turn ? ' <b>Up now</b>' : q === next ? ' <b>Next</b>' : ''),
      along = q => (p.pl[q].retired ? 100 : Math.max(0, Math.min(97, (((p.pl[q].pos ?? -1) + 1) / 80) * 100)));
    return `<section class="life-so-far"><h3>Your life so far</h3>
      <div class="life-top"><span class="life-car">${lpCarSvg(me, v, { ...lpLookDef(me), car: colOf(S, me) })}</span>
      <dl>${facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl></div>
      <div class="life-road"><span class="life-end">Retire</span>${p.P.map(
        q =>
          `<div class="life-lane${along(q) > 55 ? ' far' : ''}" style="--pc:${colOf(S, q)};--at:${along(q).toFixed(1)}"><i>${L.av(q)}</i><span>${q === me ? 'You' : esc(N[q] || q)}${when(q)}</span></div>`,
      ).join('')}</div></section>`;
  }
  function phone(el, S) {
    const p = S.pub,
      me = L.seat,
      N = S.names || {};
    let v = p.pl[me];
    if (!v)
      return paint(
        el,
        `<div class="lfph"><div class="lfwait">${L.laviSVG('idle')}<b>Watch the TV</b><span>This game is for the players who started it.</span></div></div>`,
      );
    // on one phone the picture above already says who is driving
    const besideLife = waiting => (L.onePhone ? '' : waiting) + lifeSoFar(S, me, v);
    const mine = p.phase === 'play' && p.turn === me,
      bsp =
        p.phase === 'play' &&
        p.busy &&
        p.mv &&
        p.mv.spin &&
        !(p.ev && ['s2w', 'job', 'house', 'retire', 'path'].includes(p.ev.k)) &&
        !(p.offer && p.offer.k === 's2w'),
      blg = bsp && p.log && p.log[p.log.length - 1],
      bdr = blg ? blg.s : null;
    if (bdr && ui.pl0 && ui.pl0[me]) v = ui.pl0[me];
    else ui.pl0 = JSON.parse(JSON.stringify(p.pl));
    const c = v.career;
    const head = `<div class="lfme" style="--pc:${colOf(S, me)};--bl:${c ? c[0].length + 2 : 9}">${L.av(me)}<div><b>${c ? ico(c[0]) + ' ' + esc(c[0]) : v.path === 'college' ? '🎓 College' : esc(N[me] || '')}</b><small>${c ? K(c[1]) + ' pay · ' : ''}${tiles(v)} ${c ? '' : 'Life '}tile${tiles(v) === 1 ? '' : 's'}${v.loans ? ' · IOU ' + K(v.loans) : ''}${v.house && !v.loans && v.cash < 1000 ? ' · ' + esc(v.house.n).replace('Mobile Home', 'Mobile') : ''}</small></div><span class="cash${v.cash >= 1000 ? ' m' : ''}">${lpMoney(v.cash)}</span></div>`;
    let body = '';
    if (p.over && p.scores) {
      /* who won and everyone's money, on the phone too */ const sc = p.scores,
        R = p.P.slice().sort((a, b) => sc[b] - sc[a]),
        n = R.filter(q => sc[q] > sc[me]).length + 1,
        w = p.over.winner;
      body = `<div class="lfwait">${L.av(w === 'tie' || !p.pl[w] ? me : w)}<b>${w === me ? 'You retired richest!' : w === 'tie' ? "It's a tie!" : esc(N[w] || '') + ' retired richest!'}</b><span>${w === me ? 'You win The Game of Life.' : 'You came ' + n + (['th', 'st', 'nd', 'rd'][n] || 'th') + '.'}</span><div class="player-rows">${R.map(q => `<div class="player-row${q === me ? ' me' : ''}">${L.av(q)}<span class="player-name">${q === me ? 'You' : esc(N[q] || q)}</span><b>${lpMoney(Math.round(sc[q] / 1000))}</b></div>`).join('')}</div></div>`;
    } else if (p.phase !== 'play')
      body = `<div class="lfwait">${L.av(me)}<b>Retirement!</b><span>See who retired richest on the TV.</span></div>`;
    else if (p.offer && p.offer.k === 's2w' && !p.offer.done && p.busy)
      body = `<div class="lfwait">${L.av(p.offer.by)}<b>🎡 Spin to Win!</b><span>${L.onePhone ? 'Everyone' : 'Watch the TV. Everyone'} picks a number in a moment.</span></div>`;
    else if (p.offer && p.offer.k === 's2w' && !p.offer.done) {
      // everyone at the table picks
      const o = p.offer,
        own = {};
      Object.entries(o.picks || {}).forEach(([q, a]) => a.forEach(n => (own[n] = q)));
      const want = o.by === me ? 2 : 1,
        have = (o.picks[me] || []).length;
      body = `<p class="lfq">🎡 Spin to Win! $200,000</p><p class="lfhint">${have >= want ? 'Locked in. Watch the TV!' : o.by === me ? `You landed here: pick ${want - have} number${want - have === 1 ? '' : 's'}` : 'Pick a number. If the wheel lands on it, you win.'}</p>
      <div class="lfs2g">${Array.from({ length: 10 }, (_, k) => {
        const n = k + 1,
          q = own[n];
        return `<button data-a="lf-s2w" data-n="${n}" class="${q === me ? 'mine' : ''}" style="--pc:${q ? colOf(S, q) : '#ccc'}" ${q || have >= want ? 'disabled' : ''}>${n}${q && q !== me ? `<small>${esc(N[q] || q)}</small>` : ''}</button>`;
      }).join('')}</div>`;
    } else if (bdr)
      body = besideLife(`<div class="lfwait">${L.av(bdr)}<b>${bdr === me ? 'You are driving!' : esc(N[bdr] || bdr) + ' is driving'}</b><span>${mine && bdr !== me ? (L.onePhone ? 'Your turn is next!' : 'Watch the TV. You are next!') : 'Watch the TV to see where the car stops.'}</span></div>`);
    else if (!mine) {
      const t = p.turn;
      body = besideLife(`<div class="lfwait">${L.av(t)}<b>${esc(N[t] || t)}’s turn</b><span>${v.retired ? 'You’re retired. Enjoy the show on the TV.' : L.onePhone ? 'Your turn is coming.' : 'Watch the TV. Your turn is coming.'}</span></div>`);
    } else if (p.busy)
      body = besideLife(`<div class="lfwait">${L.av(me)}<b>Watch the TV</b><span>${esc(
        String(p.msg || '')
          .replace(/^\S+ spun \d+\. /, '')
          .replace(
            new RegExp(
              '^' + String(N[me] || '~').replace(/[^\w ]/g, '.') + ' (?=\\w+(ed|ought|old|ot|aid|on|ook|ent|ame)\\b)',
            ),
            'You ',
          )
          .replace(
            new RegExp(
              '^' + String(N[me] || '~').replace(/[^\w ]/g, '.') + ' (head|start|keep|skip|retire|go(?=es))e?s ',
            ),
            'You $1 ',
          ),
      )}</span></div>`);
    else if (!v.path)
      body = `<p class="lfq">Choose your road</p><div class="lfopts"><button class="lfopt" data-a="lf-path" data-v="college"><i>🎓</i><span><b>College</b><small>Borrow $100K. Degree careers pay the most.</small></span></button><button class="lfopt" data-a="lf-path" data-v="career"><i>💼</i><span><b>Career</b><small>Start working right away. No loans.</small></span></button></div>`;
    else if (p.offer) {
      const o = p.offer;
      if (o.k === 'career')
        body = `<p class="lfq">${esc(WHY[o.why] || 'Pick a career')}</p><div class="lfopts">${o.o.map((j, i) => `<button class="lfopt" data-a="lf-pick" data-i="${i}"><i>${ico(j)}</i><span><b>${esc(j)}</b><small>${COLLEGE.includes(j) ? 'Degree career · ' : ''}pays ${K(PAYR[j][0])} to ${K(PAYR[j][1])}</small></span></button>`).join('')}</div>`;
      else if (o.k === 'salary')
        body = `<p class="lfq">${ico(o.job)} ${esc(o.job)}: pick a salary</p><p class="lfhint">You get it on every Pay Day.</p><div class="lfopts">${o.o.map((x, i) => `<button class="lfopt" data-a="lf-pick" data-i="${i}"><i>💵</i><span><b>Salary card</b></span><span class="amt">${K(x)}</span></button>`).join('')}</div>`;
      else if (o.k === 'house')
        body = `<p class="lfq">Buy a house?</p><p class="lfhint">You have ${lpMoney(v.cash)}. Short on cash? The bank lends it (IOU).</p><div class="lfopts">${o.o.map((h, i) => `<button class="lfopt" data-a="lf-pick" data-i="${i}"><i>${LP_ICON[h[0]] || '🏠'}</i><span><b>${esc(h[0])}</b><small>Sells for more when you retire</small></span><span class="amt">${K(h[1])}</span></button>`).join('')}<button class="lfopt ghost" data-a="lf-pick" data-i="-1"><i>🔑</i><span><b>Keep renting</b><small>Save your money</small></span></button></div>`;
      else if (o.k === 'night')
        body = `<p class="lfq">Night school?</p><div class="lfopts"><button class="lfopt" data-a="lf-pick" data-i="0"><i>🌙</i><span><b>Go to night school</b><small>Pay $20K, then pick a degree career</small></span></button><button class="lfopt ghost" data-a="lf-pick" data-i="1"><i>🛋️</i><span><b>Skip it</b><small>Keep your job</small></span></button></div>`;
      else if (o.k === 'retire')
        body = `<p class="lfq">Where will you retire?</p><div class="lfopts"><button class="lfopt" data-a="lf-pick" data-i="0"><i>🏛️</i><span><b>Millionaire Estates</b><small>A gamble: if you end richest, +4 Life tiles. If not, give back your 2 best.</small></span></button><button class="lfopt" data-a="lf-pick" data-i="1"><i>🌄</i><span><b>Countryside Acres</b><small>Safe: +1 Life tile</small></span></button></div>`;
    } else if (ui.buy) {
      const taken = p.P.filter(q => q !== me)
        .map(q => p.pl[q].stock)
        .filter(Boolean);
      body = `<p class="lfq">Before you spin</p>${v.stock ? `<p class="lfhint">Your lucky number is ${v.stock}. Anyone spins it, you get $10K.</p>` : `<p class="lfhint">Stock: $50K. Pick a lucky number. Every time anyone spins it, you get $10K.</p><div class="lfnums">${Array.from({ length: 10 }, (_, k) => `<button data-a="lf-num" data-n="${k + 1}" class="${ui.pick === k + 1 ? 'pk' : ''}" ${taken.includes(k + 1) ? 'disabled' : ''}>${k + 1}</button>`).join('')}</div>${ui.pick ? `<button class="lfopt" data-a="lf-stock"><i>📈</i><span><b>Buy stock on ${ui.pick}</b></span><span class="amt">$50K</span></button>` : ''}`}
      <div class="lfopts">${v.carIns ? '<p class="lfhint">🚗 Car insured</p>' : `<button class="lfopt" data-a="lf-ins" data-k="car"><i>🚗</i><span><b>Car insurance</b><small>Covers the flat tire and car accident</small></span><span class="amt">$10K</span></button>`}${v.house ? (v.homeIns ? '<p class="lfhint">🏠 Home insured</p>' : `<button class="lfopt" data-a="lf-ins" data-k="home"><i>🏠</i><span><b>Home insurance</b><small>Covers tornado and roof damage</small></span><span class="amt">${K(homeIns(v.house))}</span></button>`) : ''}<button class="lfopt ghost" data-a="lf-buyx"><i>↩️</i><span><b>Back to the wheel</b></span></button></div>`;
    } else
      body = `<p class="lfq">${p.again ? 'Spin again!' : 'Your turn: spin!'}</p><button class="lfwheelb" data-a="lf-spin" aria-label="Spin the wheel">${lpWheel(true, ui.wang).replace(/id="lp-/g, 'id="ph-lp-')}</button><p class="lfhint">Flick or tap the wheel</p><div class="lfrow2"><button class="lfsmall" data-a="lf-buy">📈 Stock and insurance</button></div>`;
    paint(el, `<div class="lfph">${head}${body}</div>`);
    const wb = el.querySelector('.lfwheelb');
    if (wb && !wb.__f) {
      wb.__f = 1;
      let y0 = null;
      wb.addEventListener('pointerdown', e => {
        y0 = [e.clientX, e.clientY];
      });
      wb.addEventListener('pointerup', e => {
        if (!y0) return;
        const d = Math.hypot(e.clientX - y0[0], e.clientY - y0[1]);
        y0 = null;
        if (d > 25) doSpin(el);
      });
    }
  }
  function doSpin(el) {
    if (performance.now() - ui.spunAt < 1500) return;
    ui.spunAt = performance.now();
    ui.wang += 720 + Math.random() * 360;
    const g = el.querySelector('.lfwheelb .lp-wh');
    if (g) g.style.transform = `rotate(${ui.wang.toFixed(1)}deg)`;
    try {
      L.buzz && L.buzz(25);
    } catch (error) {
      report(error);
    }
    setTimeout(() => L.g('spin'), 250);
  }

  L.game('tvlife', {
    title: 'The Game of Life',
    noLeadBan: true,
    tv(el, S) {
      css();
      if (!V || V.el !== el || !V.root.isConnected) build(el, S);
      const p = S.pub;
      syncCars(S);
      plates(S);
      side(S);
      const mk = p.mv ? p.mv.k : 0;
      if (V.mvk === null) {
        V.mvk = mk;
        V.evk = p.ev ? p.ev.k + ':' + p.ev.n : null;
        V.s2k = p.ev && p.ev.k === 's2w' ? p.ev.n : null;
        /* no replay after a TV reload */ parkAll(S);
        const f = focus(S);
        Object.assign(V.cam, { x: f[0], y: f[1], tx: f[0], ty: f[1] });
      } else if (mk !== V.mvk) {
        V.mvk = mk;
        startMove(S);
      } else if (!V.anim || V.anim.done) parkAll(S);
      if (p.ev && ['job', 'house', 'retire'].includes(p.ev.k) && V.evk !== p.ev.k + ':' + p.ev.n) {
        V.evk = p.ev.k + ':' + p.ev.n;
        showCard(S, p.ev);
      }
      if (p.ev && p.ev.k === 's2w' && V.s2k !== p.ev.n) {
        V.s2k = p.ev.n;
        V.s2 = { ev: p.ev, t0: performance.now() + 300, k: -1 };
      }
      s2wPaint(S);
      if (p.buy && V.buyk !== p.buy.at) {
        if (V.buyk != null)
          call(
            p.buy.k === 'stock'
              ? `${(S.names || {})[p.buy.s]} bought stock: lucky ${p.buy.n}`
              : `${(S.names || {})[p.buy.s]} bought ${p.buy.k} insurance`,
            'gold',
          );
        V.buyk = p.buy.at;
      }
      endView(S);
    },
    ph(el, S) {
      css();
      phone(el, S);
    },
    act(a, b) {
      const d = b.dataset,
        re = () => phone(document.getElementById('gm'), L.state);
      if (a === 'lf-path') L.g('path', { v: d.v });
      if (a === 'lf-pick') L.g('pick', { i: +d.i });
      if (a === 'lf-s2w') {
        L.g('s2w', { n: +d.n });
        try {
          L.buzz && L.buzz(15);
        } catch (error) {
          report(error);
        }
      }
      if (a === 'lf-spin') doSpin(document.getElementById('gm'));
      if (a === 'lf-buy') {
        ui.buy = true;
        ui.pick = null;
        re();
      }
      if (a === 'lf-buyx') {
        ui.buy = false;
        re();
      }
      if (a === 'lf-num') {
        ui.pick = +d.n;
        re();
      }
      if (a === 'lf-stock' && ui.pick) {
        L.g('stock', { n: ui.pick });
        ui.pick = null;
        ui.buy = false;
        setTimeout(re, 300);
      }
      if (a === 'lf-ins') {
        L.g('ins', { k: d.k });
        setTimeout(re, 300);
      }
      try {
        L.sfx('pop');
      } catch (error) {
        report(error);
      }
    },
  });
})();

(function () {
  try {
    if (document.getElementById('readable-tvlife-style')) return;
    var st = document.createElement('style');
    st.id = 'readable-tvlife-style';
    st.textContent =
      'html.tv .lfmap .lg{font-size:21px!important}html.tv .lfnow{font-size:26px!important}html.tv .lfnext,.lfnext b{font-size:26px!important}html.tv .lflog{font-size:22px!important;line-height:1.3!important}html.tv .lfp .tg{font-size:21px!important}html.tv .lfp .nm{font-size:26px!important}html.tv .lfp .flag{font-size:19px!important}';
    document.head.appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('look-tvlife')) return;
    var st = document.createElement('style');
    st.id = 'look-tvlife';
    st.textContent =
      'html.tv .lftop{background:linear-gradient(#FFFFFF,#FFF0F6)!important;border-bottom:.25rem solid #FFD6E7!important;box-shadow:0 .4rem 1.2rem rgba(194,58,120,.12)!important}html.tv .lftop .t{color:#2A2D3A!important;text-shadow:none!important}html.tv .lftop .t small{color:#8A7F8C!important}html.tv .lftop .pill,html.tv .lftop .hpill{background:#F2559A!important;color:#fff!important;box-shadow:0 .3rem 0 #C23A78!important}html.tv .lftop .chip,html.tv .lftop .hchip{background:#FFF0F6!important;border-color:#FFD6E7!important;color:#2A2D3A!important}html.tv .lftop .hchip b{color:#C23A78!important}html.tv .lfmap,html.tv .lfnext{background:#fff!important;border-color:#FFD6E7!important;color:#2A2D3A!important;box-shadow:0 .5rem 0 rgba(194,58,120,.12),0 1rem 2rem rgba(0,0,0,.12)!important}html.tv .lfmap h4,html.tv .lfnext b{color:#C23A78!important}html.tv .lfmap .lg{color:#6B6573!important}html.tv .lfnow{background:#fff!important;border-color:#F2559A!important}html.tv .lfnow .num{color:#F2559A!important}html.tv .lflog p{background:rgba(255,255,255,.94)!important;color:#2A2D3A!important}html.tv .lfp{background:#fff!important;color:#2A2D3A!important}html.tv .lfp.on{box-shadow:0 0 0 .38rem #F2559A,0 .6rem 1.9rem rgba(242,85,154,.55)!important}html.tv .lfp .flag{background:#F2559A!important;color:#fff!important}html.tv .lfmo .band{background:#F2559A!important}html.tv .lfmo .band h1{color:#fff!important;text-shadow:0 .3rem 0 #C23A78!important}html.tv .lfs2 .band{background:#F2559A!important}html.tv .lfs2 .band h1{color:#fff!important;text-shadow:0 .3rem 0 #C23A78!important}html.tv .lfmo .dim,html.tv .lfs2 .dim{background:rgba(60,24,48,.42)!important}html.tv .lfmo .cc,html.tv .lfs2 .n:not(.own){background:#fff!important;border-color:#F2559A!important}html.tv .lfs2 .n.hit{box-shadow:0 0 0 .5rem #F2559A,0 0 3rem #F2559A!important}html.tv .lfs2 .pp{background:#fff!important;color:#2A2D3A!important}html.tv .lfs2 .n .who{color:#2A2D3A!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('bdn-life')) return;
    var st = document.createElement('style');
    st.id = 'bdn-life';
    st.textContent = `html.tv .lfdash:not(:has(.lfp:nth-child(4))) .lfp{padding-left:8.4rem!important}
html.tv .lfdash:not(:has(.lfp:nth-child(4))) .lfp>.av{width:7rem!important;height:7rem!important}
html.tv .lfdash:not(:has(.lfp:nth-child(4))) .lfp .nm{top:7.5rem!important;width:7.6rem!important;font-size:29px!important}
html.tv .lfdash:not(:has(.lfp:nth-child(4))) .lfp .cash{font-size:3.6rem!important}
html.tv .lfdash:not(:has(.lfp:nth-child(4))) .lfp .tg{font-size:26px!important;padding:.25rem .8rem!important}
html.tv .lfdash:not(:has(.lfp:nth-child(4))) .lfp .flag{font-size:26px!important;padding:.15rem 1rem!important}
html:not(.tv) .lfph .lfhint{color:#6B4A5C!important;opacity:1!important;font-size:16px!important}`;
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('life-tags-css')) return;
    var st = document.createElement('style');
    st.id = 'life-tags-css';
    st.textContent =
      'html.tv:root body .lfside .lfnow.road-question,html.tv:root body .lfside .lfnext.road-question{display:none!important}';
    document.head.appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('life-board-css')) return;
    var st = document.createElement('style');
    st.id = 'life-board-css';
    st.textContent =
      'html.tv:root:root .lfend{background:radial-gradient(circle at 50% 42%,#FF9CC8,#F2559A 55%,#D83A82)}html.tv:root:root .lfend .burst{background:repeating-conic-gradient(from 0deg at 50% 42%,rgba(255,255,255,.13) 0 8deg,transparent 8deg 16deg)}html.tv:root:root .lfend .go{color:#fff;text-shadow:0 .4rem 0 #A8215F}html.tv:root:root .lfend .go small{color:#fff;font-size:2.1rem;margin-top:.1rem}html.tv:root:root .lfend :is(.est,.rest){background:#fff;border:0;color:#2A2D3A;box-shadow:0 .5rem 0 rgba(150,20,85,.35),0 1.2rem 2.4rem rgba(120,10,60,.25);padding:1.2rem 1.3rem}html.tv:root:root .lfend .est :is(h3,h3.c){color:#C23A78}html.tv:root:root .lfend .est small{color:#5C6072}html.tv:root:root .lfend .rest div{border-color:#FFD6E7}html.tv:root:root .lfend .rest .tot{color:#1F6B30}html.tv:root:root .lfend .tip{color:#fff;opacity:1;text-shadow:0 .15rem .4rem rgba(120,10,60,.45)}html.tv:root:root .lfend .lfpod .av{box-shadow:0 0 0 .35rem #fff,0 .6rem 1.2rem rgba(120,10,60,.3)}html.tv:root:root .lfend .lfpod .lfblk span{color:#2A2D3A}html.tv:root:root .lfend .lfpod .lfblk .tot{color:#1F6B30}html.tv:not(.tv3d):root:root .lfend .lfpod .lfblk em{font-size:1.24rem}html.tv:not(.tv3d):root:root .lfend .podium{zoom:1.22;bottom:4.4rem}html.tv:not(.tv3d):root:root .lfend .tip{bottom:1.3rem;font-size:1.6rem}html.tv:root:root .lfend .lfpod .lfblk{background:linear-gradient(#fff,#ffd6e8);box-shadow:0 .5rem 0 #c2337a}html.tv:root:root .lfend .lfpod .lfblk :is(i,em){color:#6B3A55}html.tv3d.upr:root:root .lfend .go{top:9rem;font-size:4.9rem}html.tv3d.upr:root:root .lfend .podium{zoom:1.32;bottom:4rem}html.tv3d.upr:root:root .lfend .podium:has(.lfpod:nth-child(3)){zoom:.9;bottom:7rem}html.tv3d.upr:root:root .lfend .tip{bottom:1.2rem;font-size:1.6rem}html.tv3d.upr:root:root .lfend .podium:has(.lfpod:nth-child(3)) .lfpod .lfblk em{display:none}html.tv:not(.tv3d):root:root .lfend .est{left:1.6rem;width:21.5rem;top:17rem}html.tv:not(.tv3d):root:root .lfend .rest{right:1.6rem;width:21.5rem;top:17rem}';
    document.head.appendChild(st);
  } catch (error) {
    report(error);
  }
})();
