/* WHO IS IT? */
/*
 * toy-style tray. Your person stands top left, 6x4 yellow frames on a red / blue tray, names always
 * on a plate, frames tip back on a bottom hinge (380ms, 30ms stagger), Ask opens one sheet of
 * questions, Guess mode with a confirm, card-flip reveal. Data shape unchanged (secret, down, turn,
 * asked, last); a finished game also stores guess:{by,i,ok}.
 */
const WHO_NAMES = [
  'Ava',
  'Ben',
  'Cleo',
  'Dev',
  'Eli',
  'Faye',
  'Gus',
  'Hana',
  'Ira',
  'Jade',
  'Kai',
  'Lou',
  'Mae',
  'Nico',
  'Omar',
  'Pia',
  'Quinn',
  'Rosa',
  'Sam',
  'Tess',
  'Uma',
  'Vic',
  'Wes',
  'Zoe',
  'Ola',
  'Yara',
  'Ned',
  'Ivy',
  'Ted',
  'Kim',
  'Joy',
  'Tara',
  'Max',
  'Dina',
  'Theo',
  'Nia',
  'Finn',
  'Mia',
  'Lily',
  'Amy',
  'Wren',
  'Dan',
  'Seth',
  'Ed',
  'Rae',
  'Cal',
  'Jon',
  'Ray',
  'Gil',
  'Ian',
];
const WHO_HAIR = { black: '#1E1B1A', brown: '#6B3E22', blond: '#E8C062', red: '#C9552A', white: '#D6D6DC' };
const WHO_SKIN = ['#F6D2B4', '#E8B48A', '#C68A5E', '#8D5A3B', '#F1C7A0', '#A86B45'];
/* the full cast: the first 24 are the original board; every new round deals 24 of them */
const WHO_ALL = [
  ['f', 'brown', 'long', 0, 0, 0, 0, 'brown', 0],
  ['m', 'black', 'short', 1, 0, 0, 0, 'brown', 0],
  ['f', 'red', 'curly', 0, 0, 0, 1, 'blue', 1],
  ['m', 'brown', 'bald', 0, 0, 1, 0, 'brown', 2],
  ['m', 'blond', 'short', 0, 1, 0, 0, 'blue', 4],
  ['f', 'blond', 'long', 1, 0, 0, 1, 'blue', 0],
  ['m', 'white', 'bald', 1, 0, 1, 0, 'blue', 0],
  ['f', 'black', 'bun', 0, 0, 0, 1, 'brown', 3],
  ['m', 'red', 'curly', 0, 0, 1, 0, 'blue', 1],
  ['f', 'brown', 'bun', 1, 1, 0, 0, 'brown', 5],
  ['m', 'black', 'short', 0, 1, 0, 0, 'brown', 3],
  ['f', 'white', 'curly', 1, 0, 0, 1, 'blue', 4],
  ['f', 'black', 'long', 0, 0, 0, 0, 'brown', 2],
  ['m', 'brown', 'short', 0, 0, 0, 0, 'blue', 0],
  ['m', 'black', 'curly', 1, 0, 1, 0, 'brown', 5],
  ['f', 'red', 'long', 0, 1, 0, 0, 'blue', 4],
  ['m', 'blond', 'curly', 1, 0, 0, 0, 'blue', 1],
  ['f', 'brown', 'curly', 0, 0, 0, 1, 'brown', 2],
  ['m', 'brown', 'short', 0, 1, 1, 0, 'brown', 3],
  ['f', 'blond', 'bun', 0, 0, 0, 0, 'blue', 1],
  ['f', 'black', 'short', 1, 0, 0, 1, 'brown', 5],
  ['m', 'white', 'short', 0, 0, 1, 0, 'brown', 2],
  ['m', 'red', 'short', 0, 1, 0, 0, 'blue', 0],
  ['f', 'brown', 'long', 0, 1, 0, 1, 'blue', 3],
  ['f', 'black', 'long', 1, 0, 0, 0, 'brown', 2],
  ['f', 'black', 'long', 0, 1, 0, 0, 'brown', 4],
  ['m', 'brown', 'short', 0, 1, 0, 0, 'brown', 0],
  ['f', 'blond', 'bun', 1, 0, 0, 0, 'blue', 0],
  ['m', 'red', 'short', 0, 0, 0, 0, 'brown', 1],
  ['f', 'blond', 'curly', 0, 0, 0, 0, 'blue', 0],
  ['f', 'red', 'bun', 0, 0, 0, 1, 'blue', 5],
  ['f', 'black', 'long', 1, 1, 0, 1, 'brown', 2],
  ['m', 'black', 'curly', 1, 0, 0, 0, 'blue', 1],
  ['f', 'brown', 'bun', 0, 0, 0, 1, 'brown', 0],
  ['m', 'brown', 'bald', 0, 0, 0, 0, 'brown', 1],
  ['f', 'red', 'bun', 1, 0, 0, 1, 'blue', 1],
  ['m', 'brown', 'curly', 0, 1, 0, 0, 'blue', 4],
  ['f', 'brown', 'bun', 0, 0, 0, 1, 'blue', 1],
  ['f', 'red', 'short', 0, 0, 0, 1, 'brown', 1],
  ['f', 'brown', 'long', 0, 1, 0, 0, 'blue', 4],
  ['f', 'brown', 'long', 0, 0, 0, 0, 'blue', 2],
  ['m', 'white', 'short', 0, 0, 0, 0, 'brown', 4],
  ['m', 'black', 'bald', 0, 1, 0, 0, 'brown', 5],
  ['m', 'black', 'curly', 0, 0, 1, 0, 'brown', 4],
  ['f', 'red', 'bun', 0, 0, 0, 0, 'blue', 3],
  ['m', 'black', 'short', 1, 0, 0, 0, 'blue', 5],
  ['m', 'brown', 'short', 0, 0, 0, 0, 'brown', 0],
  ['m', 'red', 'short', 0, 0, 0, 1, 'blue', 0],
  ['m', 'black', 'curly', 1, 1, 0, 0, 'blue', 0],
  ['m', 'brown', 'curly', 0, 0, 0, 0, 'blue', 4],
].map((a, i) => ({
  id: i,
  name: WHO_NAMES[i],
  sex: a[0],
  hair: a[1],
  style: a[2],
  glasses: a[3],
  hat: a[4],
  beard: a[5],
  earrings: a[6],
  eyes: a[7],
  skin: WHO_SKIN[a[8]],
}));
WHO_ALL.forEach((c, k) => {
  c.hatN = WHO_ALL.slice(0, k).filter(x => x.hat).length;
});
const WHO_BACKGROUNDS = ['#BFE3F7', '#FFE3A3', '#C9F0D2', '#F8CFE0', '#D9D2F7', '#FFD3B5', '#CDEFF0', '#F3E7C2'];
const WHO_ART = [
  ['m', 'brown', 'short', 0, 0, 0, 0, 'Leo'],
  ['f', 'brown', 'long', 0, 0, 0, 1, 'Maya'],
  ['m', 'white', 'short', 1, 0, 0, 0, 'Walt'],
  ['f', 'black', 'curly', 0, 0, 0, 1, 'Zuri'],
  ['m', 'red', 'short', 0, 0, 0, 0, 'Rory'],
  ['f', 'black', 'bun', 0, 0, 0, 1, 'Mei'],
  ['f', 'white', 'curly', 1, 0, 0, 1, 'Gloria'],
  ['m', 'brown', 'short', 0, 1, 0, 0, 'Jack'],
  ['f', 'red', 'long', 0, 0, 0, 0, 'Ruby'],
  ['m', 'black', 'curly', 0, 0, 1, 0, 'Marcus'],
  ['f', 'blond', 'long', 0, 0, 0, 1, 'Skye'],
  ['m', 'white', 'bald', 1, 0, 0, 0, 'Frank'],
  ['f', 'black', 'short', 0, 0, 0, 0, 'Lily'],
  ['m', 'black', 'curly', 0, 0, 0, 0, 'Andre'],
  ['f', 'brown', 'curly', 1, 1, 0, 1, 'Rosa'],
  ['m', 'blond', 'short', 0, 0, 0, 0, 'Tyler'],
  ['f', 'brown', 'long', 0, 0, 0, 1, 'Imani'],
  ['m', 'brown', 'short', 0, 1, 1, 0, 'Hank'],
  ['f', 'white', 'bun', 1, 0, 0, 1, 'Grace'],
  ['m', 'brown', 'curly', 0, 0, 0, 0, 'Mateo'],
  ['f', 'black', 'curly', 0, 0, 0, 1, 'Nia'],
  ['m', 'white', 'short', 1, 0, 1, 0, 'Abe'],
  ['f', 'black', 'long', 0, 0, 0, 1, 'Jasmine'],
  ['m', 'brown', 'short', 0, 1, 0, 0, 'Charlie'],
];
WHO_ART.forEach((a, k) => {
  const u = 'pp' + String(k).padStart(2, '0');
  if (!(window.GameArt || {})[u]) return;
  WHO_ALL.push({
    id: WHO_ALL.length,
    name: a[7],
    sex: a[0],
    hair: a[1],
    style: a[2],
    glasses: a[3],
    hat: a[4],
    beard: a[5],
    earrings: a[6],
    eyes: 'brown',
    skin: '#E8B48A',
    img: u,
    hatN: 0,
    bg: WHO_BACKGROUNDS[k % 8],
  });
});
const WHO_WITH_PICTURE = WHO_ALL.filter(c => c.img).map(c => c.id);

const WHO_DEF = WHO_ALL.slice(0, 24).map(c => c.id);
/* WHO = the board of the game on screen (24 people, by position); old games without a cast use the original 24 */
let WHO = WHO_ALL.slice(0, 24);
function whoQuestionText(pending) {
  return pending && pending.t ? String(pending.t) : (pending && WHO_SHORT_QUESTIONS[pending.q]) || '';
}
function whoQuestionLine(pending) {
  return pending && pending.t
    ? String(pending.t)
    : (pending && WHO_QUESTIONS[pending.q] && WHO_QUESTIONS[pending.q][0]) || whoQuestionText(pending);
}
function whoAnswerTo(game, q) {
  const x = (game.asked || []).find(x => x && x.by === me && x.q === q && x.a != null);
  return x ? +x.a : null;
}
function whoMine(game) {
  whoUse(game);
  const t = WHO[(game.secret || {})[other(me)]];
  return (game.asked || [])
    .filter(x => x && x.by === me && (WHO_QUESTIONS[x.q] || x.t) && !(x.a == null && game.pend))
    .map(x => ({
      q: x.q,
      t: x.t,
      a: x.a != null ? +x.a : t && WHO_QUESTIONS[x.q] && WHO_QUESTIONS[x.q][1](t) ? 1 : 0,
    }));
}
function whoUse(game) {
  const c = game && Array.isArray(game.cast) && game.cast.length === 24 ? game.cast : WHO_DEF;
  WHO = c.map(i => WHO_ALL[i] || WHO_ALL[0]);
  return WHO;
}
/*
 * deal a fair board: 12 women, 12 men, every question has at least 2 yes and 2 no; a random mix of
 * the cast, leaning a little away from last round's faces
 */
function whoDeal() {
  if (WHO_WITH_PICTURE.length === 24) return shuffle(WHO_WITH_PICTURE.slice());
  const past = games
    .filter(game => game.type === 'who')
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 2)
    .map(game => new Set(Array.isArray(game.cast) ? game.cast : WHO_DEF));
  const p1 = past[0] || new Set(),
    p2 = past[1] || new Set();
  for (let t = 0; t < 600; t++) {
    const score = new Map(
      WHO_ALL.map(c => [c.id, Math.random() + (p1.has(c.id) ? 0.12 : 0) + (p2.has(c.id) ? 0.05 : 0)]),
    );
    const pool = WHO_ALL.slice().sort((a, b) => score.get(a.id) - score.get(b.id));
    const w = pool.filter(c => c.sex === 'f').slice(0, 12),
      m = pool.filter(c => c.sex === 'm').slice(0, 12);
    if (w.length < 12 || m.length < 12) continue;
    const b = [...w, ...m];
    if (
      WHO_QUESTIONS.every(([, f]) => {
        const count = b.filter(f).length;
        return count >= 2 && count <= 22;
      })
    )
      return shuffle(b.map(c => c.id));
  }
  return WHO_DEF.slice();
}
const WHO_QUESTIONS = [
  ['Is your person a woman?', c => c.sex === 'f'],
  ['Is your person a man?', c => c.sex === 'm'],
  ['Do they wear glasses?', c => !!c.glasses],
  ['Do they wear a hat?', c => !!c.hat],
  ['Do they have a beard?', c => !!c.beard],
  ['Are they bald?', element => element.style === 'bald'],
  ['Do they wear earrings?', c => !!c.earrings],
  ['Do they have blue eyes?', c => c.eyes === 'blue'],
  ['Do they have black hair?', c => c.hair === 'black'],
  ['Do they have brown hair?', c => c.hair === 'brown'],
  ['Do they have blond hair?', c => c.hair === 'blond'],
  ['Do they have red hair?', c => c.hair === 'red'],
  ['Do they have white hair?', c => c.hair === 'white'],
  ['Is their hair long?', element => element.style === 'long'],
  ['Is their hair curly?', element => element.style === 'curly'],
  ['Do they wear their hair in a bun?', element => element.style === 'bun'],
];
const WHO_SHORT_QUESTIONS = [
  'Woman?',
  'Man?',
  'Glasses?',
  'Hat?',
  'Beard?',
  'Bald?',
  'Earrings?',
  'Blue eyes?',
  'Black hair?',
  'Brown hair?',
  'Blond hair?',
  'Red hair?',
  'White hair?',
  'Long hair?',
  'Curly hair?',
  'Hair in a bun?',
];
/* the Ask sheet: three short groups, labels short enough for three across */
const WHO_SHEET = [
  [
    'Person',
    [
      [0, 'Woman?'],
      [1, 'Man?'],
    ],
  ],
  [
    'Face',
    [
      [2, 'Glasses?'],
      [3, 'Hat?'],
      [4, 'Beard?'],
      [6, 'Earrings?'],
      [7, 'Blue eyes?'],
    ],
  ],
  [
    'Hair',
    [
      [8, 'Black?'],
      [9, 'Brown?'],
      [10, 'Blond?'],
      [11, 'Red?'],
      [12, 'White?'],
      [5, 'Bald?'],
      [13, 'Long?'],
      [14, 'Curly?'],
      [15, 'Bun?'],
    ],
  ],
];
const WHO_CARD_BACKGROUNDS = ['#BFE3F7', '#FFE3A3', '#C9F0D2', '#F8CFE0', '#D9D2F7', '#FFD3B5', '#CDEFF0', '#F3E7C2'];
const WHO_SHIRT = ['#E84A5F', '#3B7DD8', '#2BAE66', '#F2A93B', '#8E5BD8', '#1FA4A0', '#E4572E', '#4F5D75'];
/* face art: built once per person, reused everywhere (tray, your card, reveal) */
const WHO_FACE_CACHE = {};
/* character art: cartoon portraits with shading. Besides the traits that the questions ask about, each person has their own face shape, nose, smile, brows and frame colour. */
function whoMix(skin, b, t) {
  const p = (h, k) => parseInt(h.substr(k, 2), 16);
  return (
    '#' +
    [1, 3, 5]
      .map(k =>
        Math.round(p(skin, k) + (p(b, k) - p(skin, k)) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
function whoFace(element) {
  const i = element.id,
    n = i;
  if (WHO_FACE_CACHE[i]) return WHO_FACE_CACHE[i];
  if (element.img && (window.GameArt || {})[element.img])
    return (WHO_FACE_CACHE[i] =
      `<img class="wi-img" src="${GameArt[element.img]}" alt="" draggable="false" style="background:radial-gradient(circle at 50% 35%,#fff 0,${element.bg} 70%)">`);
  const f = element.sex === 'f',
    H = WHO_HAIR[element.hair],
    Hd = whoMix(H, '#000000', 0.3),
    hairLight = whoMix(H, '#ffffff', 0.42);
  const skin = element.skin,
    Sd = whoMix(skin, '#6a2a10', 0.2),
    Sdd = whoMix(skin, '#3a1505', 0.45);
  const bg = WHO_CARD_BACKGROUNDS[n % 8],
    sh = WHO_SHIRT[n % 8],
    shd = whoMix(sh, '#000000', 0.25);
  const shape = n % 3,
    nose = (n * 7) % 3,
    mouth = (n * 5) % 4,
    arch = n % 2;
  const brow =
    element.hair === 'white' ? '#8E8E98' : element.hair === 'blond' ? '#B0863A' : element.style === 'bald' ? Sdd : Hd;
  const eye = element.eyes === 'blue' ? '#3B86E8' : '#7A4720',
    lid = '#2A1A12';
  const hatColor = ['#D93A30', '#2F6FD8', '#2BAE66', '#8E5BD8', '#F08A24', '#1FA4A0', '#E0457B'][element.hatN % 7],
    hatShade = whoMix(hatColor, '#000000', 0.25);
  const head = [
    'M29 47C29 31 38 22 50 22S71 31 71 47C71 62 62 74 50 74S29 62 29 47Z',
    'M28 48C28 31 37 22 50 22S72 31 72 48C72 63 63 73 50 73S28 63 28 48Z',
    'M29 46C29 30 38 22 50 22S71 30 71 46C71 58 68 66 62 70C58 73 54 74 50 74S42 73 38 70C32 66 29 58 29 46Z',
  ][shape];
  let back = '',
    front = '';
  /* hair */
  if (element.style === 'long') {
    back = `<path d="M25.5 47C23.5 26 37 14.5 50 14.5S76.5 26 74.5 47L78 86C70 92 30 92 22 86Z" fill="${H}"/><path d="M30 60L28 84M70 60L72 84" stroke="${Hd}" stroke-width="1.6" opacity=".5"/>`;
    front = `<path d="M28 51C25.5 27 38 16.5 50 16.5S74.5 27 72 51C70 40 66 32 58 28.5C55.5 32 52.5 34 50 34S44.5 32 42 28.5C34 32 30 40 28 51Z" fill="${H}"/><path d="M38 23.5Q44 20 49 21.5M58 22Q63 23 66 27" stroke="${hairLight}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".6"/>`;
  } else if (element.style === 'short') {
    front = f
      ? `<path d="M28 49C25 27 38 16 52 17S75 28 72 46C70 38 66 33 61 30C55 36 44 40 33 40C30 42 29 45 28 49Z" fill="${H}"/><path d="M42 22Q52 18 61 22" stroke="${hairLight}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".6"/>`
      : `<path d="M28 47C26 28 37 17 51 17S75 27 72 47C71 41 69 36 66 33C58 36 44 36 34 32C31 36 29 41 28 47Z" fill="${H}"/><path d="M39 23Q47 19.5 56 21" stroke="${hairLight}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".6"/>`;
  } else if (element.style === 'curly') {
    const pts = [
      [28, 44],
      [28.5, 35],
      [32, 27],
      [38, 21],
      [45, 18],
      [52, 17.5],
      [59, 19],
      [65, 23],
      [69.5, 30],
      [71.5, 38],
      [71.5, 46],
    ];
    if (f) pts.push([26.5, 53], [73.5, 53], [27, 61], [73, 61]);
    back = pts
      .map(([x, y]) => `<circle cx="${x + (x < 50 ? -1.5 : 1.5)}" cy="${y + 1}" r="7.2" fill="${Hd}"/>`)
      .join('');
    front =
      pts
        .filter(([x, y]) => y < 48)
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.6" fill="${H}"/>`)
        .join('') +
      [
        [38, 31],
        [47, 28],
        [56, 29],
        [64, 33],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="${H}"/>`)
        .join('') +
      [
        [37, 20],
        [51, 16],
        [64, 21],
      ]
        .map(
          ([x, y]) =>
            `<path d="M${x - 3} ${y}q3-2.4 6 0" stroke="${hairLight}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`,
        )
        .join('');
  } else if (element.style === 'bun') {
    front = `<path d="M28 48C27 29 38 19 50 19S73 29 72 48C70 37 63 30 50 29S30 37 28 48Z" fill="${H}"/><path d="M40 24Q50 20.5 60 24" stroke="${hairLight}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".6"/>`;
    const bun = `<circle cx="50" cy="14" r="8.6" fill="${H}"/><path d="M45 11q5-3.4 10 0" stroke="${hairLight}" stroke-width="1.6" fill="none" opacity=".6"/>`;
    if (element.hat)
      back = `<circle cx="71" cy="27" r="7.4" fill="${H}"/><path d="M67 23q4-2 7 1" stroke="${hairLight}" stroke-width="1.5" fill="none" opacity=".6"/>`;
    else back = bun;
  } else
    front = `<path d="M28.5 40C25.5 44 25 50 26.2 55L30.8 57C30.2 52 30.8 47 32.6 43ZM71.5 40C74.5 44 75 50 73.8 55L69.2 57C69.8 52 69.2 47 67.4 43Z" fill="${H}"/>`;
  /* hat: hair shows below the brim at the temples */
  let hat = '';
  if (element.hat) {
    const tm =
      element.style !== 'bald' && element.style !== 'long'
        ? `<path d="M28.6 40C26.6 44 26.6 49 27.6 53L31.4 52.6C31 48.8 31.4 45 33 41.6ZM71.4 40C73.4 44 73.4 49 72.4 53L68.6 52.6C69 48.8 68.6 45 67 41.6Z" fill="${H}"/>`
        : '';
    hat = `${tm}<path d="M27 39C27 22 37 13.5 50 13.5S73 22 73 39Z" fill="${hatColor}"/><path d="M41 15.5C37.5 21 36.5 30 37 38.5M59 15.5C62.5 21 63.5 30 63 38.5" stroke="rgba(0,0,0,.16)" stroke-width="1.2" fill="none"/><path d="M33 22Q41 15.5 49 15" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="50" cy="14" r="2.2" fill="${hatShade}"/><path d="M23.6 39.2Q50 32.6 76.4 39.2Q78.4 40.4 77.6 43Q50 37.2 22.4 43Q21.6 40.4 23.6 39.2Z" fill="${hatShade}"/>`;
  }
  /* face parts */
  const ears = `<ellipse cx="29.6" cy="51" rx="4.4" ry="6.2" fill="${skin}"/><ellipse cx="70.4" cy="51" rx="4.4" ry="6.2" fill="${skin}"/><path d="M30 48c-1.8 1.2-1.8 5 0 6.4M70 48c1.8 1.2 1.8 5 0 6.4" stroke="${Sd}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const eyeOne = (x, dir) =>
    `<ellipse cx="${x}" cy="49.4" rx="4.5" ry="4.9" fill="#fff"/><circle cx="${x + 0.4}" cy="50" r="3.2" fill="${eye}"/><circle cx="${x + 0.4}" cy="50" r="1.6" fill="#141414"/><circle cx="${x + 1.6}" cy="48.6" r="1.15" fill="#fff"/><path d="M${x - 4.8} 48.8C${x - 3.4} 44.6 ${x + 3.4} 44.6 ${x + 4.8} 48.8" stroke="${lid}" stroke-width="1.5" fill="none" stroke-linecap="round"/>${f ? `<path d="M${x + dir * 4.6} 47.6l${dir * 2.2}-1.4M${x + dir * 3.4} 45.8l${dir * 1.6}-2" stroke="${lid}" stroke-width="1.2" stroke-linecap="round"/>` : ''}`;
  const eyes = eyeOne(41, -1) + eyeOne(59, 1);
  const bw = f ? 2 : 2.8,
    brows = arch
      ? `<path d="M35.4 42.6Q40.6 38.6 46 41.2M54 41.2Q59.4 38.6 64.6 42.6" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`
      : `<path d="M35.6 41.8Q41 40 46 41.4M54 41.4Q59 40 64.4 41.8" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  const nz = [
    `<path d="M50.2 51.4q-2.8 5.4-.6 6.8q1.8.9 3.6-.4" stroke="${Sdd}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    `<ellipse cx="50" cy="56.6" rx="3.4" ry="2.4" fill="${Sd}"/><ellipse cx="49" cy="55.8" rx="1.2" ry=".8" fill="#fff" opacity=".45"/>`,
    `<path d="M48.6 51c-.6 3.4-2 5.4-1.2 6.6c1 1.3 4.8 1.3 5.8 0" stroke="${Sdd}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
  ][nose];
  const lip = f ? '#D24A63' : '#8A3A2A';
  const mo = [
    `<path d="M43 62.6q7 5.6 14 0" stroke="${lip}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    `<path d="M42.6 61.6q7.4 8.4 14.8 0z" fill="#7A1E22"/><path d="M44 62.2h12q-.5 1.8-1.6 2.3h-8.8q-1.1-.5-1.6-2.3z" fill="#fff"/><path d="M46.4 66.6q3.6 1.4 7.2 0" stroke="#E36B78" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    `<path d="M45.4 63q4.6 3.2 9.2 0" stroke="${lip}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    `<path d="M43 62q7 4.4 14 0q-7 6.6-14 0z" fill="${f ? '#D24A63' : '#A2483A'}"/>`,
  ][mouth];
  const blush = `<ellipse cx="35.6" cy="58" rx="4.6" ry="2.7" fill="#FF6F7A" opacity="${f ? 0.32 : 0.2}"/><ellipse cx="64.4" cy="58" rx="4.6" ry="2.7" fill="#FF6F7A" opacity="${f ? 0.32 : 0.2}"/>`;
  const bc = element.hair === 'white' ? '#C9C9D0' : H,
    beard = element.beard
      ? `<path d="M30 52C31 67 39 77.5 50 77.5S69 67 70 52C67 60 62 63.4 57 64C55 62.4 52.4 62 50 62S45 62.4 43 64C38 63.4 33 60 30 52Z" fill="${bc}"/><path d="M42.4 61.8C45 59 48 59.4 50 60.8C52 59.4 55 59 57.6 61.8C55 63.4 52.4 63.1 50 62.2C47.6 63.1 45 63.4 42.4 61.8Z" fill="${whoMix(bc, '#000000', 0.2)}"/>`
      : '';
  const gc = ['#1D1D1F', '#7A3B14', '#C0302B', '#2A4FA8'][n % 4],
    gl = element.glasses
      ? `<g fill="rgba(255,255,255,.22)" stroke="${gc}" stroke-width="2.3"><rect x="34.2" y="43.6" width="13.6" height="11.4" rx="4.8"/><rect x="52.2" y="43.6" width="13.6" height="11.4" rx="4.8"/></g><path d="M47.8 48.6q2.2-1.6 4.4 0M34.2 48l-4.4-1M65.8 48l4.4-1" stroke="${gc}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M36.6 46.2l3-1.6M54.6 46.2l3-1.6" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`
      : '';
  const ear = element.earrings
    ? n % 2
      ? `<circle cx="29" cy="60.6" r="3.4" fill="none" stroke="#F2B807" stroke-width="2"/><circle cx="71" cy="60.6" r="3.4" fill="none" stroke="#F2B807" stroke-width="2"/>`
      : `<circle cx="29.2" cy="58.6" r="2.6" fill="#FFD23F" stroke="#B88400" stroke-width=".8"/><circle cx="70.8" cy="58.6" r="2.6" fill="#FFD23F" stroke="#B88400" stroke-width=".8"/>`
    : '';
  const shine =
    element.style === 'bald' && !element.hat
      ? `<ellipse cx="43" cy="28.4" rx="6.4" ry="2.8" fill="#fff" opacity=".35" transform="rotate(-14 43 28.4)"/>`
      : '';
  const s =
    `<svg viewBox="14 9 72 86" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-20" y="-20" width="140" height="140" fill="${bg}"/><circle cx="50" cy="44" r="38" fill="#fff" opacity=".3"/>${back}` +
    `<path d="M41.6 64h16.8v26H41.6z" fill="${skin}"/><path d="M41.6 66.4C45 71 55 71 58.4 66.4V64H41.6z" fill="${Sd}"/>` +
    `<path d="M9 101C11 88 24 81 38 78.6L50 90.5L62 78.6C76 81 89 88 91 101Z" fill="${sh}"/><path d="M38 78.6L50 90.5L62 78.6" stroke="${shd}" stroke-width="2.6" fill="none" stroke-linejoin="round"/>` +
    `${ears}<path d="${head}" fill="${skin}"/><path d="M33 64C38 71 44 74 50 74S62 71 67 64C62 69 57 71 50 71S38 69 33 64Z" fill="${Sd}" opacity=".5"/>${shine}${blush}${brows}${eyes}${nz}${beard}${mo}${front}${hat}${gl}${ear}</svg>`;
  WHO_FACE_CACHE[i] = s;
  return s;
}
/* one card = yellow frame + face panel + name plate; the back shows when it tips down */
const whoCard = (i, cls) =>
  `<span class="wi-card${cls ? ' ' + cls : ''}"><span class="wi-front"><span class="wi-pic">${whoFace(WHO[i])}</span><b>${WHO[i].name}</b></span><span class="wi-shade"></span><span class="wi-back"></span></span>`;
const whoRevealed = {};
const GEAR_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
/* the card turns over and shows who it was; the result card waits until that has been read, or tapped away */
const whoRevealStart = {};
holdResultCard('who', game => {
  const shown = whoRevealStart[game.id];
  return !!shown && !ui.g.whoPeek && performance.now() - shown < 2400;
});
G.who = {
  title: 'Guess Who?',
  blurb: 'Ask yes or no questions to find their mystery person.',
  modal() {
    return `<h2>New Guess Who?</h2><p class="sub">Each round deals 24 faces from a cast of 50. You each get a secret person. Ask one yes or no question a turn, then tap the faces that don’t match to flip them down yourself. Tap Guess when you know. A wrong guess loses. You go first.</p>${startRow('who')}`;
  },
  async start() {
    const a = randomInt(24);
    let b = randomInt(23);
    if (b >= a) b++;
    await create(
      base('who', {
        cast: whoDeal(),
        secret: { [me]: a, [other(me)]: b },
        down: { p1: {}, p2: {} },
        turn: me,
        asked: [],
        last: null,
      }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => {
    whoUse(game);
    const count = 24 - Object.values((game.down || {})[me] || {}).filter(Boolean).length,
      M = whoMine(game);
    if (game.status === 'active' && M.length) {
      const x = M[M.length - 1];
      return `${nameOf(other(me))} said ${x.a ? 'YES' : 'NO'} to “${whoQuestionText(x)}” · ${count} faces up`;
    }
    return `${count} faces up`;
  },
  view(game) {
    whoUse(game);
    const opp = other(me),
      act = game.status === 'active',
      can = act && game.turn === me && !game.pend,
      down = (game.down && game.down[me]) || {},
      mySecret = game.secret[me],
      theirSecret = game.secret[opp];
    const up = WHO.map((c, i) => i).filter(i => !down[i]),
      myLeft = up.length,
      opponentLeft = 24 - Object.values((game.down || {})[opp] || {}).filter(Boolean).length;
    const guessing = can && ui.g.guess,
      pick = guessing && ui.g.guessPick != null && !down[ui.g.guessPick] ? ui.g.guessPick : null;
    const sheet = can && !guessing && ui.g.whoSheet,
      last = game.last,
      yesOrNo = a => (a ? 'YES' : 'NO');
    /* tray */
    const ans = !act && ui.g.whoPeek ? theirSecret : -1;
    const cards = WHO.map((c, i) => {
      const d = !!down[i] && i !== ans;
      return `<button class="wi-c${d ? ' down' : ''}${i === ans ? ' answer' : ''}${guessing && !d ? ' pick' : ''}${pick === i ? ' chosen' : ''}" data-act="${guessing ? 'who-guess' : 'who-flip'}" data-i="${i}" ${!act || (guessing && d) ? 'disabled' : ''} aria-label="${c.name}${d ? ', flipped down' : ''}"><span class="wi-slot"></span>${whoCard(i)}</button>`;
    }).join('');
    /* status pill: one bold line + one small line, colored by what happened */
    let promptClass = '',
      promptText = '',
      promptSub = '';
    const pendingQuestion = act && game.pend;
    if (pendingQuestion && game.pend.by === me) {
      promptClass = '';
      promptText = `Waiting for ${nameHtml(opp)} to answer`;
      promptSub = `You asked “${esc(whoQuestionText(game.pend))}”`;
    } else if (pendingQuestion) {
      promptClass = 'go';
      promptText = `${nameHtml(opp)} asks you`;
      promptSub = `“${esc(whoQuestionLine(game.pend))}” · answer for ${WHO[mySecret].name}`;
    } else if (act) {
      if (can) {
        if (guessing) {
          promptClass = 'go';
          promptText = pick != null ? `Guess ${WHO[pick].name}?` : 'Tap who you think it is';
          promptSub = 'A wrong guess loses';
        } else if (myLeft === 1) {
          promptClass = 'go';
          promptText = `Only ${WHO[up[0]].name} is left!`;
          promptSub = 'Tap Guess to win';
        } else {
          promptClass = 'go';
          promptText = 'Your turn';
          const M = whoMine(game),
            x = M[M.length - 1];
          promptSub = x
            ? `You asked “${esc(whoQuestionText(x))}” · ${nameHtml(opp)} said ${yesOrNo(x.a)}`
            : 'Ask a question or guess';
        }
      } else if (last && last.by === me) {
        promptClass = last.a ? 'yes' : 'no';
        promptText = `${nameHtml(opp)} said ${yesOrNo(last.a)}`;
        promptSub = `“${esc(whoQuestionText(last))}” · flip down faces that don’t fit`;
      } else {
        promptText = `${nameHtml(opp)}’s turn`;
        promptSub = 'Tap a face to flip it while you wait';
      }
    }
    const pkey = promptClass + promptText + promptSub,
      pop = act && ui.g.whoPill !== pkey;
    ui.g.whoPill = pkey;
    if (!act && ui.g.whoPeek) {
      promptClass = game.winner === me ? 'go' : 'no';
      promptText = game.winner === me ? 'You won!' : esc(nameOf(game.winner)) + ' won!';
      promptSub = `${nameHtml(opp)}’s person was ${WHO[theirSecret].name} · tap to see`;
    }
    const pill =
      act || ui.g.whoPeek
        ? `<div class="wi-pillrow"><div class="wi-pill ${promptClass}${pop ? ' pop' : ''}"${!act ? ' data-act="who-peek" role="button"' : ''}><b>${promptText}</b><small>${promptSub}</small></div></div>`
        : '<div class="wi-pillrow"></div>';
    const myQuestions = whoMine(game).slice().reverse(),
      questionLog =
        act && myQuestions.length
          ? `<div class="wi-log" aria-label="Your questions and ${nameHtml(opp)}’s answers"><span class="wi-logl">You asked</span>${myQuestions.map((x, k) => `<span class="wi-chip ${x.a ? 'y' : 'n'}${k === 0 && ui.g.whoLogN !== myQuestions.length ? ' new' : ''}">${esc(whoQuestionText(x))} <b>${x.a ? 'YES' : 'NO'}</b></span>`).join('')}</div>`
          : '';
    ui.g.whoLogN = myQuestions.length;
    const top = `<div class="wi-top"><div class="wi-mine"><div class="wi-mini">${whoCard(mySecret)}</div><div class="wi-mt"><small>Your person</small><b>${WHO[mySecret].name}</b><span>${myLeft} face${myLeft === 1 ? '' : 's'} up</span></div></div>${playerBadge(opp, nameHtml(opp), opponentLeft + ' up', act && game.turn === opp)}</div>`;
    /* result card */
    let res = '';
    if (!act) {
      const won = game.winner === me,
        guess = game.guess,
        anim = !whoRevealed[game.id];
      const line =
        guess && WHO[guess.i]
          ? `${guess.by === me ? 'You' : nameHtml(guess.by)} guessed ${WHO[guess.i].name}${guess.ok ? '. Right!' : '. Wrong.'}`
          : '';
      res = ui.g.whoPeek
        ? ''
        : `<div class="wi-res" data-act="who-peek"><div class="wi-rcard"><b class="wi-rh ${won ? 'win' : 'lose'}">${won ? 'You won!' : esc(nameOf(game.winner)) + ' won!'}</b><div class="wi-reveal"><div class="wi-flip${anim ? ' anim' : ''}">${whoCard(theirSecret, 'wi-big')}<span class="wi-cardback"></span></div></div><p>${nameHtml(opp)}’s person was <b>${WHO[theirSecret].name}</b></p>${line ? `<p class="sm">${line}</p>` : ''}<p class="tap">Tap to see the board</p></div></div>`;
    }
    /* dock */
    let bot;
    if (!act)
      bot = `<div class="wi-bot fin"><button class="gp-btn" data-act="who-again">Play again</button><button class="gp-x" data-act="archive" data-id="${game.id}">Clear from list</button></div>`;
    else if (!can) bot = `<div class="wi-bot"><span class="wi-wait">Waiting for ${nameHtml(opp)}</span></div>`;
    else if (guessing)
      bot = `<div class="wi-bot"><button class="gp-btn ghost" data-act="who-cancel">Back</button>${pick != null ? `<button class="gp-btn red wi-main" data-act="who-confirm" data-i="${pick}">Guess ${WHO[pick].name}</button>` : '<button class="gp-btn wi-main" disabled>Tap a face</button>'}</div>`;
    else if (myLeft === 1)
      bot = `<div class="wi-bot"><button class="gp-btn ghost" data-act="who-sheet">Ask</button><button class="gp-btn red wi-main" data-act="who-guessmode" data-i="${up[0]}">Guess ${WHO[up[0]].name}</button></div>`;
    else
      bot = `<div class="wi-bot"><button class="gp-btn ghost" data-act="who-guessmode">Guess</button><button class="gp-btn wi-main" data-act="who-sheet">Ask a question</button></div>`;
    /* ask sheet */
    let suggestion = '';
    if (sheet) {
      const mine = new Set((game.asked || []).filter(x => x.by === me).map(x => x.q));
      suggestion = `<button class="wi-dim" data-act="who-sheetx" aria-label="Close"></button><div class="wi-sheet" role="dialog" aria-label="Ask a question"><div class="wi-grab"></div><h3>Ask ${nameHtml(opp)}</h3><p class="wi-shs">${nameHtml(opp)} answers yes or no. Then flip down the faces that don’t fit.</p>${WHO_SHEET.map(
        ([lab, qs]) =>
          `<div class="wi-sec"><i>${lab}</i><div class="wi-qs">${qs
            .filter(([q]) => WHO.some(c => WHO_QUESTIONS[q][1](c)))
            .map(([q, t]) => {
              const d = mine.has(q),
                a = d && whoAnswerTo(game, q);
              return `<button class="wi-q" data-act="who-ask" data-q="${q}" ${d ? 'disabled' : ''}>${t}${d ? `<em class="${a ? 'y' : 'n'}">${a ? 'YES' : 'NO'}</em>` : ''}</button>`;
            })
            .join('')}</div></div>`,
      ).join('')}</div>`;
    }
    if (suggestion && !(game.bot && game.bot.seat))
      suggestion = suggestion.replace(
        /<\/div>$/,
        `<div class="wi-own"><input id="whoown" maxlength="60" autocomplete="off" placeholder="Or type your own question"><button class="gp-btn" data-act="who-askt">Ask</button></div></div>`,
      );
    if (pendingQuestion && game.pend.by !== me && game.turn === me)
      suggestion += `<div class="wi-dim"></div><div class="wi-sheet wi-ans" role="dialog" aria-label="Answer the question"><div class="wi-grab"></div><h3>${nameHtml(opp)} asks</h3><p class="wi-askq">${esc(whoQuestionLine(game.pend))}</p><div class="wi-ansme"><div class="wi-mini">${whoCard(mySecret)}</div><span><small>Your person</small><b>${WHO[mySecret].name}</b></span></div><div class="wi-ansb"><button class="gp-btn wi-yes" data-act="who-ans" data-a="1">YES</button><button class="gp-btn red" data-act="who-ans" data-a="0">NO</button></div></div>`;
    return `${head('Guess Who?')}<div class="gp gp-who ${me}">${top}${pill}${questionLog}<div class="wi-mid"><div class="wi-tray${guessing ? ' guessing' : ''}">${cards}</div>${res}</div>${bot}${suggestion}</div>`;
  },
  after(game) {
    whoUse(game);
    const element = document.querySelector('#view .gp-who');
    if (!element) return;
    const h = fitGameHeight(element);
    element.classList.toggle('tight', h < 540);
    element.classList.toggle('tiny', h < 470);
    if (game.status !== 'active') {
      whoRevealStart[game.id] ??= performance.now();
      if (!whoRevealed[game.id])
        setTimeout(() => {
          whoRevealed[game.id] = 1;
        }, 1200);
      return;
    }
    /* frames that changed since the last render tip over: hinge at the bottom, 380ms, 30ms apart */
    const down = (game.down && game.down[me]) || {},
      prev = ui.g.whoDown;
    ui.g.whoDown = { ...down };
    if (prev) {
      const ch = WHO.map((c, i) => i).filter(i => !!prev[i] !== !!down[i]),
        lead = ch.length > 1 ? 220 : 0;
      const whoOpt = ui.g.whoOpt;
      ui.g.whoOpt = null;
      ch.forEach((i, k) => {
        const el = element.querySelector(`.wi-c[data-i="${i}"]`);
        if (!el) return;
        const box = el.querySelector('.wi-card');
        /* a tapped frame already started tipping under the finger: carry on from where it is */
        const dl = whoOpt && whoOpt.i === i ? -Math.min(520, performance.now() - whoOpt.t) : lead + k * 34;
        const fb = [box, ...el.querySelectorAll('.wi-shade,.wi-back')];
        fb.forEach(element => (element.style.transition = 'none'));
        el.classList.toggle('down', !!prev[i]);
        void box.offsetWidth;
        fb.forEach(element => (element.style.transition = ''));
        el.style.setProperty('--d', dl + 'ms');
        el.classList.toggle('down', !!down[i]);
      });
    }
    /* hold a face to jump straight into guessing it */
    const tray = element.querySelector('.wi-tray'),
      can = game.turn === me;
    if (!tray || !can || ui.g.guess) return;
    let t = null,
      id = null;
    const clear = () => {
      clearTimeout(t);
      t = null;
      if (id != null) {
        const element = tray.querySelector(`.wi-c[data-i="${id}"]`);
        if (element) element.classList.remove('hold');
      }
      id = null;
    };
    tray.addEventListener('pointerdown', event => {
      const target = event.target.closest('.wi-c');
      if (!target || target.classList.contains('down')) return;
      id = +target.dataset.i;
      target.classList.add('hold');
      t = setTimeout(() => {
        t = null;
        ui.g.whoLP = performance.now();
        ui.g.guess = true;
        ui.g.guessPick = id;
        ui.g.whoSheet = false;
        navigator.vibrate(12);
        render();
      }, 550);
    });
    tray.addEventListener('pointerup', clear);
    tray.addEventListener('pointercancel', clear);
    tray.addEventListener('pointerleave', clear);
    tray.addEventListener('pointermove', event => {
      if (id != null && !event.target.closest(`.wi-c[data-i="${id}"]`)) clear();
    });
  },
  async act(action, element, game) {
    if (action === 'who-start' || action === 'who-again') return this.start();
    if (!game) return;
    whoUse(game);
    const opp = other(me);
    const upd = (gg, p) => store.update(gg.id, replaceFields(gg, p, ['last', 'guess']));
    if (action === 'who-help') {
      openModal('rules-who');
      return;
    }
    if (action === 'who-flip') {
      if (ui.g.whoLP && performance.now() - ui.g.whoLP < 700) return;
      const i = +element.dataset.i,
        mine = { ...((game.down && game.down[me]) || {}) },
        d = !!mine[i];
      playEffect('clack', { pitch: d ? 1.15 : 1 });
      /* flip it right away under the finger, then save */
      mine[i] = d ? 0 : 1;
      element.classList.toggle('down', !d);
      ui.g.whoOpt = { i, t: performance.now() };
      await upd(game, { down: { ...(game.down || {}), [me]: mine } });
      return;
    }
    if (action === 'who-peek') {
      ui.g.whoPeek = !ui.g.whoPeek;
      render();
      return;
    }
    if (action === 'who-sheet') {
      ui.g.whoSheet = true;
      ui.g.guess = false;
      render();
      return;
    }
    if (action === 'who-sheetx') {
      ui.g.whoSheet = false;
      render();
      return;
    }
    if (action === 'who-guessmode') {
      ui.g.whoSheet = false;
      ui.g.guess = true;
      ui.g.guessPick = element.dataset.i != null && element.dataset.i !== '' ? +element.dataset.i : null;
      render();
      return;
    }
    if (action === 'who-cancel') {
      ui.g.guess = false;
      ui.g.guessPick = null;
      render();
      return;
    }
    if (game.turn !== me || game.status !== 'active') return;
    if (action === 'who-ask') {
      const qi = +element.dataset.q;
      if (isNaN(qi) || !WHO_QUESTIONS[qi] || (game.asked || []).some(x => x.by === me && x.q === qi)) return;
      if (game.pend || game.turn !== me) return;
      const mine = { ...((game.down && game.down[me]) || {}) };
      ui.g.whoSheet = false;
      await upd(game, {
        asked: [...(game.asked || []), { by: me, q: qi, a: null }],
        pend: { by: me, q: qi },
        last: null,
        down: { ...(game.down || {}), [me]: mine },
        turn: opp,
      });
      return;
    }
    if (action === 'who-askt') {
      if (game.pend || game.turn !== me || (game.bot && game.bot.seat)) return;
      const inp = document.getElementById('whoown'),
        tx = ((inp && inp.value) || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (tx.length < 3) {
        toast('Type a question first');
        return;
      }
      const q = /\?$/.test(tx) ? tx : tx + '?';
      ui.g.whoSheet = false;
      await upd(game, {
        asked: [...(game.asked || []), { by: me, q: -1, t: q, a: null }],
        pend: { by: me, q: -1, t: q },
        last: null,
        turn: opp,
      });
      return;
    }
    if (action === 'who-ans') {
      const pending = game.pend;
      if (!pending || pending.by !== opp || game.turn !== me) return;
      const av = +element.dataset.a ? 1 : 0,
        asked = (game.asked || []).slice();
      for (let k = asked.length - 1; k >= 0; k--)
        if (asked[k] && asked[k].by === opp && asked[k].a == null) {
          asked[k] = { ...asked[k], a: av };
          break;
        }
      await upd(game, {
        asked,
        pend: null,
        last: Object.assign({ by: opp, q: pending.q, a: av }, pending.t ? { t: pending.t } : {}),
      });
      return;
    }
    if (action === 'who-guess') {
      if (ui.g.whoLP && performance.now() - ui.g.whoLP < 700) return;
      const i = +element.dataset.i;
      if (((game.down && game.down[me]) || {})[i]) return;
      ui.g.guessPick = ui.g.guessPick === i ? null : i;
      render();
      return;
    }
    if (action === 'who-confirm') {
      const i = +element.dataset.i,
        ok = i === game.secret[opp];
      ui.g.guess = false;
      ui.g.guessPick = null;
      await upd(game, { status: 'done', winner: ok ? me : opp, guess: { by: me, i, ok: ok ? 1 : 0 } });
    }
  },
};
