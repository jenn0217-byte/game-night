/* CLUE (real rules, mansion board, the Witness holds a third hand) */
const CLUE_THEMES = {
  manor: {
    label: 'Classic Mansion',
    s: ['Miss Scarlet', 'Colonel Mustard', 'Mrs. White', 'Mr. Green', 'Mrs. Peacock', 'Professor Plum'],
    w: ['Candlestick', 'Knife', 'Lead Pipe', 'Revolver', 'Rope', 'Wrench'],
    r: ['Study', 'Hall', 'Lounge', 'Library', 'Dining Room', 'Billiard Room', 'Conservatory', 'Ballroom', 'Kitchen'],
  },
  apt: {
    label: 'Our Apartment',
    s: ['The Cat', 'The Neighbor', 'The Landlord', 'Grandma', 'The Delivery Driver', 'The Robot Vacuum'],
    w: ['Frying Pan', 'Phone Charger', 'Throw Pillow', 'Hot Sauce', 'TV Remote', 'Scented Candle'],
    r: [
      'Home Office',
      'Living Room',
      'Balcony',
      'Closet',
      'Kitchen',
      'Lavi’s Corner',
      'Mermaid Bathroom',
      'Gothic Bedroom',
      'Retro Bedroom',
    ],
  },
};
const SUS_COL = ['#C8102E', '#E3A800', '#F2F0E6', '#1E8C45', '#1F55C8', '#7B3FA6'];
const SUS_START = ['x0_16', 'x7_23', 'x24_14', 'x24_9', 'x18_0', 'x5_0'];
const BR = 25,
  BC = 24,
  CU = 10,
  CPAD = 7;
const ROOMS = [
  { r: 0, c: 0, h: 4, w: 7, doors: [[4, 6]] },
  {
    r: 0,
    c: 9,
    h: 7,
    w: 6,
    doors: [
      [7, 11],
      [7, 12],
      [4, 8],
    ],
  },
  { r: 0, c: 17, h: 6, w: 7, doors: [[6, 17]] },
  {
    r: 6,
    c: 0,
    h: 5,
    w: 6,
    doors: [
      [8, 6],
      [11, 3],
    ],
  },
  {
    r: 9,
    c: 16,
    h: 7,
    w: 8,
    doors: [
      [12, 15],
      [8, 17],
    ],
  },
  {
    r: 12,
    c: 0,
    h: 5,
    w: 6,
    doors: [
      [11, 1],
      [15, 6],
    ],
  },
  { r: 19, c: 0, h: 5, w: 6, doors: [[19, 6]] },
  {
    r: 17,
    c: 8,
    h: 6,
    w: 8,
    doors: [
      [19, 7],
      [19, 16],
      [16, 9],
      [16, 14],
    ],
  },
  { r: 18, c: 18, h: 6, w: 6, doors: [[17, 19]] },
];
const CENTER = { r: 8, c: 9, h: 7, w: 5 };
const PASSAGE = { 0: 8, 8: 0, 2: 6, 6: 2 };
const CLUE_VOID = new Set([
  '0_7',
  '0_8',
  '0_15',
  '4_0',
  '17_0',
  '6_23',
  '8_23',
  '16_23',
  '23_6',
  '23_10',
  '23_11',
  '23_12',
  '23_13',
  '23_17',
  ...Array.from({ length: BC }, (_, c) => '24_' + c).filter(k => k !== '24_9' && k !== '24_14'),
]);
const inRect = (r, c, R) => r >= R.r && r < R.r + R.h && c >= R.c && c < R.c + R.w;
const HALL = [];
for (let r = 0; r < BR; r++)
  for (let c = 0; c < BC; c++)
    HALL[r * BC + c] = !ROOMS.some(R => inRect(r, c, R)) && !inRect(r, c, CENTER) && !CLUE_VOID.has(r + '_' + c);
const DOORS = {};
ROOMS.forEach((R, i) =>
  R.doors.forEach(([r, c]) => {
    (DOORS[r + '_' + c] = DOORS[r + '_' + c] || []).push(i);
  }),
);
/*
 * squares you can land on with an exact count; rooms count as reached when a door is within the roll;
 * other pawns block squares
 */
function clueReach(pos, roll, blocked) {
  return kqReach(pos, roll, blocked);
}
function clueReachFor(g) {
  const mp = pawnPos(g, me);
  const blocked = new Set(Object.values(g.tok).filter(v => v[0] === 'x' && v !== mp));
  return clueReach(mp, g.roll, blocked);
}
let lastTap = { x: 0, y: 0 };
document.addEventListener(
  'click',
  e => {
    lastTap = { x: e.clientX, y: e.clientY };
  },
  true,
);
const CAT = { s: 'Suspects', w: 'Weapons', r: 'Rooms' },
  CAT1 = { s: 'Suspect', w: 'Weapon', r: 'Room' };
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const cn = (g, id) => esc(g.cats[id[0]][+id.slice(1)]);
const shortN = n => String(n).replace(/^(Miss|Ms\.|Mrs\.|Mr\.|The|Colonel|Professor) /, '');
const myPawn = (g, p) => g.who && g.who[p];
const pawnPos = (g, p) => g.tok[myPawn(g, p)];
const isOut = (g, p) => !!(g.out && g.out[p]);
/* every card this player has seen: their hand plus anything shown to them (by the other player or the Witness) */
function clueKnown(g, p) {
  const k = {};
  (g.hands[p] || []).forEach(c => (k[c] = 'Yours'));
  (g.log || []).forEach(e => {
    if (e.by === p && e.card) k[e.card] = 'Shown';
  });
  return k;
}
/* shown-card reveal: stays until this player taps it (per game, per player, per phone) */
const kqLS = (k, v) => {
  try {
    if (v === undefined) return +(localStorage.getItem(k) || 0);
    localStorage.setItem(k, String(v));
  } catch (e) {
    report(e);
  }
  return 0;
};
function clueSeenAt(g) {
  const v = kqLS('gn-clue-rev-' + g.id + '-' + me);
  return Math.max(v, ui.g.revSeen || 0);
}
function clueMarkSeen(g, at) {
  ui.g.revSeen = Math.max(ui.g.revSeen || 0, at);
  kqLS('gn-clue-rev-' + g.id + '-' + me, Math.max(at, kqLS('gn-clue-rev-' + g.id + '-' + me)));
}
function clueUnseen(g) {
  if (!g || !g.log) return null;
  const e = g.log.find(x => x.by === me && x.card);
  if (!e) return null;
  return e.at > clueSeenAt(g) ? e : null;
}
/* suggestion scene + accusation envelope: each plays once per phone */
function kqScene(g) {
  const s = g && g.sug;
  if (!s || !s.at) return null;
  if (Math.max(kqLS('gn-clue-sc-' + g.id + '-' + me), ui.g.scSeen || 0) >= s.at) return null;
  return s;
}
function kqSceneSeen(g, at) {
  ui.g.scSeen = at;
  kqLS('gn-clue-sc-' + g.id + '-' + me, at);
}
function kqAccU(g) {
  const a = g && g.accs && g.accs[g.accs.length - 1];
  if (!a) return null;
  if (Math.max(kqLS('gn-clue-ac-' + g.id + '-' + me), ui.g.acSeen || 0) >= a.at) return null;
  return a;
}
function kqAccSeen(g, at) {
  ui.g.acSeen = at;
  kqLS('gn-clue-ac-' + g.id + '-' + me, at);
}
/* next turn: skips a player who made a wrong accusation */
function clueAdvance(g, outAdd) {
  const o = Object.assign({}, g.out || {}, outAdd || {});
  let nx = other(g.turn);
  if (o[nx]) nx = g.turn;
  return { turn: nx, turns: (g.turns || 0) + 1, pending: null, phase: 'roll', roll: null, moveFrom: null };
}
/* weapon miniatures: polished silver strokes with a dark edge and a bright glint */
const WPN = {
  0: [
    ['M-2.6 3.4H2.6', 1.3],
    ['M0 3V-1.4', 1.1],
    ['M-1.7-1.6H1.7', 0.9],
    ['M0-1.9V-3.6', 1.3],
  ],
  1: [
    ['M-3.4 3.4L.8-.8', 1.5],
    ['M-.2-1.9L1.9.2', 0.8],
    ['M1.2-1.2L3.3-3.3', 1.7],
  ],
  2: [
    ['M-3.5 3.5L3.5-3.5', 1.8],
    ['M-3.9 2.5L-2.5 3.9M2.5-3.9L3.9-2.5', 1.1],
  ],
  3: [
    ['M-3.8-1.5H2.4', 1.5],
    ['M1.4-1L2.8 3.1', 1.8],
    ['M.6-.4V.6', 1.6],
  ],
  4: [
    ['M-1.9 0a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0M-.8 0a.8.8 0 1 0 1.6 0', 0.9],
    ['M1.9 0Q3.4 1.2 3.2 3.6', 0.9],
  ],
  5: [
    ['M-2.6 2.6L1.4-1.4', 1.4],
    ['M.6-3.6A2.2 2.2 0 1 0 3.6-.6', 1.5],
    ['M-3.6 3.6l.01 0', 2.2],
  ],
};
Object.assign(WPN, {
  10: [
    ['M-3.6-.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0', 1.2],
    ['M1.6-.8L4.4-3', 1.4],
  ],
  11: [
    ['M-3-3.6h3v3h-3z', 1],
    ['M-2.2-4.4v.8M-.8-4.4v.8', 0.8],
    ['M-1.5-.6C-1.5 2 1.5 1 1.6 3.8', 1],
  ],
  12: [['M-3.6-3C-1.2-2.2 1.2-2.2 3.6-3C2.8-1 2.8 1 3.6 3C1.2 2.2-1.2 2.2-3.6 3C-2.8 1-2.8-1-3.6-3Z', 1]],
  13: [['M-1.2-4.2h2.4M-.8-4.2v1.8L-2-1.2V3.8H2V-1.2L.8-2.4V-4.2', 1]],
  14: [
    ['M-1.6-4.2h3.2v8.4h-3.2z', 1.1],
    ['M-.4-2.6h.8M-.4-.8h.8M-.4 1h.8', 0.9],
  ],
  15: [
    ['M-2.6-.8h5.2v4.6h-5.2z', 1.1],
    ['M0-.8v-1.2M0-2.4c-.9-.8-.2-1.8 0-2.2c.2.4.9 1.4 0 2.2', 0.8],
  ],
});
const wGlyph = (i, g) => kqWpnArt(i, g);
/* a glossy pawn, side view, for cards, pickers and avatars */
function kqPawn(col) {
  const o = 'stroke="#000" stroke-opacity=".32" stroke-width=".8"';
  return `<svg class="kq-pawn" viewBox="0 0 40 56" aria-hidden="true"><ellipse cx="20" cy="51.5" rx="15" ry="3.6" fill="#000" opacity=".22"/><path d="M5.5 49c0-4.4 3.4-6.6 7.6-7.4L16 28.6h8l2.9 13c4.2.8 7.6 3 7.6 7.4c0 1.8-6 3-14.5 3S5.5 50.8 5.5 49z" fill="${col}" ${o}/><path d="M8 48.4c.4-3.2 3-4.6 6-5.2l3-14.4h2.2l-2.4 19.8z" fill="#fff" opacity=".28"/><path d="M5.5 49c0 1.8 6 3 14.5 3s14.5-1.2 14.5-3c-3 1.1-8.4 1.6-14.5 1.6S8.5 50.1 5.5 49z" fill="#000" opacity=".22"/><ellipse cx="20" cy="28.4" rx="9.4" ry="3" fill="${col}" ${o}/><circle cx="20" cy="16.4" r="10" fill="${col}" ${o}/><path d="M28.6 21.4a10 10 0 0 1-17.2 0a12 12 0 0 0 17.2 0z" fill="#000" opacity=".16"/><ellipse cx="15.8" cy="11.8" rx="3.4" ry="4.6" fill="#fff" opacity=".55" transform="rotate(-24 15.8 11.8)"/><circle cx="25" cy="10" r="1.2" fill="#fff" opacity=".5"/></svg>`;
}
const CKIND = {
  manor: ['desk', 'hall', 'lounge', 'library', 'dining', 'billiard', 'plants', 'ballroom', 'kitchen'],
  apt: ['a_office', 'a_living', 'a_balcony', 'a_closet', 'a_kitchen', 'a_lavi', 'a_bath', 'a_gothic', 'a_retro'],
};
const ckind = (g, i) => (CKIND[g && g.theme] || CKIND.manor)[i];
const f1 = v => +(+v).toFixed(1);
/*
 * saved-state fix: the store merges nested objects, so an object we mean to replace (a move, an
 * offer, an event card) keeps old keys unless they are cleared. rplc sets every old key that the new
 * object leaves out to null, recursively.
 */
function rplc(g, patch, keys) {
  const fill = (o, n) => {
    if (!o || !n || typeof o !== 'object' || typeof n !== 'object' || Array.isArray(o) || Array.isArray(n)) return;
    Object.keys(o).forEach(k => {
      if (!(k in n)) n[k] = null;
      else fill(o[k], n[k]);
    });
  };
  (keys || []).forEach(k => {
    if (patch && k in patch) fill(g && g[k], patch[k]);
  });
  return patch;
}
/* board art: a mansion floor plan with a floor and furniture per room, walls, doorways, yellow hallway tiles */
const KQ_FLOOR = {
  desk: ['#6B4428', '#5A3820', 'plank'],
  hall: ['#E9E2D2', '#D6CCB6', 'marble'],
  lounge: ['#7A4878', '#6A3A68', 'carpet'],
  library: ['#8E5D36', '#7A4E2C', 'plank'],
  dining: ['#8C2E2E', '#7A2424', 'carpet'],
  billiard: ['#A8743F', '#966434', 'plank'],
  plants: ['#D58B66', '#C47A55', 'tile'],
  ballroom: ['#C99A5E', '#B5874E', 'parquet'],
  kitchen: ['#F4F1EA', '#2E2E33', 'checker'],
  closet: ['#B98A5E', '#A67A50', 'plank'],
  laundry: ['#DCE6EA', '#C8D4DA', 'tile'],
  bath: ['#BFE3EE', '#A8D2E0', 'tile'],
  bed: ['#C8A9DE', '#B897D0', 'carpet'],
  a_office: ['#5C3832', '#422824', 'plank'],
  a_living: ['#645348', '#483B33', 'plank'],
  a_balcony: ['#6A5349', '#4C3B34', 'plank'],
  a_closet: ['#492824', '#341C19', 'plank'],
  a_kitchen: ['#765644', '#543D30', 'plank'],
  a_lavi: ['#9C6A5F', '#704C44', 'plank'],
  a_bath: ['#779C8C', '#557064', 'plank'],
  a_gothic: ['#3B151F', '#2A0F16', 'plank'],
  a_retro: ['#6F4E46', '#4F3832', 'plank'],
};
/* Our Apartment room pictures */ Object.assign(window.GNART || (window.GNART = {}), {
  cs_lavi: 'gi/349e7e0a3a021f.webp?v=1',
  cr_a_office: 'gi/35e1407d029422.webp?v=1',
  cr_a_living: 'gi/f5e223948df2b6.webp?v=1',
  cr_a_balcony: 'gi/037369ef31c730.webp?v=1',
  cr_a_closet: 'gi/6383d19444b7ec.webp?v=1',
  cr_a_kitchen: 'gi/271f75d22b46f6.webp?v=1',
  cr_a_lavi: 'gi/4e617105a9b17e.webp?v=1',
  cr_a_bath: 'gi/a56afc82f0f68a.webp?v=1',
  cr_a_gothic: 'gi/a23312c18bffbc.webp?v=1',
  cr_a_retro: 'gi/39f9a5be8af7b7.webp?v=1',
});
const kqFloor = k => KQ_FLOOR[k] || KQ_FLOOR.hall;
function kqDefs() {
  let d = '';
  for (const [k, [a, b, t]] of Object.entries(KQ_FLOOR)) {
    if (t === 'plank')
      d += `<pattern id="kqp-${k}" width="20" height="5" patternUnits="userSpaceOnUse"><rect width="20" height="5" fill="${a}"/><path d="M0 4.6H20M7 0V4.6M17 0V4.6" stroke="${b}" stroke-width=".5"/></pattern>`;
    else if (t === 'parquet')
      d += `<pattern id="kqp-${k}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${a}"/><path d="M0 0L8 8M-4 4L4 12M4-4L12 4" stroke="${b}" stroke-width="1.2"/><path d="M0 8L8 0" stroke="${b}" stroke-width=".4" opacity=".6"/></pattern>`;
    else if (t === 'checker')
      d += `<pattern id="kqp-${k}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${a}"/><rect width="5" height="5" fill="${b}"/><rect x="5" y="5" width="5" height="5" fill="${b}"/></pattern>`;
    else if (t === 'marble')
      d += `<pattern id="kqp-${k}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${a}"/><path d="M5 0L10 5L5 10L0 5Z" fill="${b}"/></pattern>`;
    else if (t === 'tile')
      d += `<pattern id="kqp-${k}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${a}"/><path d="M0 .3H6M.3 0V6" stroke="${b}" stroke-width=".6"/></pattern>`;
    else
      d += `<pattern id="kqp-${k}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${a}"/><circle cx="2" cy="2" r=".5" fill="${b}"/></pattern>`;
  }
  d += `<linearGradient id="kq-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/></linearGradient>`;
  d += `<radialGradient id="kq-glow"><stop offset="0" stop-color="#FFF4C2" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4C2" stop-opacity="0"/></radialGradient>`;
  return `<defs>${d}</defs>`;
}
const kqSh = (x, y, w, h, r) =>
  `<rect x="${f1(x + 1)}" y="${f1(y + 1.6)}" width="${f1(w)}" height="${f1(h)}" rx="${r || 1}" fill="#000" opacity=".22"/>`;
/* furniture: drawn inside a room of size w x h; the top 12 units hold the name plaque */
function kqFurn(kind, w, h) {
  const cx = w / 2,
    top = 13,
    mid = top + (h - top) / 2;
  const chair = (x, y, c) =>
    `<rect x="${f1(x - 2.4)}" y="${f1(y - 2.4)}" width="4.8" height="4.8" rx="1.2" fill="${c || '#5A3A22'}"/><rect x="${f1(x - 2.4)}" y="${f1(y - 2.4)}" width="4.8" height="1.4" rx=".6" fill="#000" opacity=".2"/>`;
  const plant = (x, y, s) =>
    `<circle cx="${f1(x + 0.6)}" cy="${f1(y + 1)}" r="${f1(4.4 * s)}" fill="#000" opacity=".2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(4.2 * s)}" fill="#2E8B4A"/><circle cx="${f1(x - 1.4 * s)}" cy="${f1(y - 1.2 * s)}" r="${f1(2.4 * s)}" fill="#46A85E"/><circle cx="${f1(x + 1.6 * s)}" cy="${f1(y + 0.4 * s)}" r="${f1(1.8 * s)}" fill="#5BBE6F"/>`;
  switch (kind) {
    case 'desk':
      return `<ellipse cx="${f1(cx)}" cy="${f1(mid + 3)}" rx="${f1(w * 0.32)}" ry="9" fill="#7E2F2F" opacity=".75"/>${kqSh(cx - 15, mid - 6, 30, 11, 1.5)}<rect x="${f1(cx - 15)}" y="${f1(mid - 6)}" width="30" height="11" rx="1.5" fill="#4A2A14"/><rect x="${f1(cx - 13.5)}" y="${f1(mid - 4.6)}" width="27" height="8" rx="1" fill="#5E3A1E"/><rect x="${f1(cx - 9)}" y="${f1(mid - 3.4)}" width="7" height="5" fill="#F4ECD8"/><circle cx="${f1(cx + 8)}" cy="${f1(mid - 1.6)}" r="2.2" fill="#F7D24A"/><circle cx="${f1(cx + 8)}" cy="${f1(mid - 1.6)}" r="6" fill="url(#kq-glow)"/>${chair(cx, mid + 8.5, '#2E1A0C')}<rect x="3" y="${top}" width="4" height="${f1(h - top - 4)}" fill="#3A2210"/>${[0, 1, 2, 3, 4].map(i => `<rect x="3.4" y="${f1(top + 2 + i * 4.6)}" width="3.2" height="3.6" fill="${['#B23A3A', '#2F6FB0', '#C9A23A', '#3C8A4E', '#7A4A9A'][i]}"/>`).join('')}`;
    case 'hall':
      return `<rect x="${f1(cx - 8)}" y="${top - 1}" width="16" height="${f1(h - top - 2)}" fill="#A8232B"/><rect x="${f1(cx - 6.4)}" y="${top}" width="12.8" height="${f1(h - top - 4)}" fill="none" stroke="#E2B84A" stroke-width=".8"/>${[0.3, 0.7].map(a => `<circle cx="${f1(w * a - (a < 0.5 ? 6 : -6))}" cy="${f1(top + 8)}" r="3.4" fill="#000" opacity=".2"/><circle cx="${f1(w * a - (a < 0.5 ? 6 : -6))}" cy="${f1(top + 7.4)}" r="3.2" fill="#D9D3C4"/><circle cx="${f1(w * a - (a < 0.5 ? 6 : -6) - 0.8)}" cy="${f1(top + 6.6)}" r="1.2" fill="#fff" opacity=".7"/>`).join('')}<rect x="${f1(w - 11)}" y="${f1(h - 22)}" width="6" height="14" rx="1" fill="#5A3416"/><circle cx="${f1(w - 8)}" cy="${f1(h - 18)}" r="2" fill="#F4ECD8" stroke="#C9A23A" stroke-width=".5"/>`;
    case 'lounge':
      return `<rect x="${f1(cx - 9)}" y="${top - 1}" width="18" height="5" fill="#3A2420"/><rect x="${f1(cx - 6)}" y="${top}" width="12" height="3.4" fill="#F28A2E"/><rect x="${f1(cx - 4)}" y="${top + 0.6}" width="8" height="2" fill="#FFD24A"/><ellipse cx="${f1(cx)}" cy="${f1(mid + 4)}" rx="${f1(w * 0.36)}" ry="${f1((h - top) * 0.3)}" fill="#C9A86A" opacity=".55"/>${kqSh(cx - 20, mid + 7, 40, 7, 2)}<rect x="${f1(cx - 20)}" y="${f1(mid + 7)}" width="40" height="7" rx="2.4" fill="#4A6E8C"/><rect x="${f1(cx - 20)}" y="${f1(mid + 7)}" width="40" height="2.4" rx="1.2" fill="#3A5872"/>${kqSh(cx - 7, mid - 2, 14, 6, 1.2)}<rect x="${f1(cx - 7)}" y="${f1(mid - 2)}" width="14" height="6" rx="1.2" fill="#6B4220"/><circle cx="${f1(w - 9)}" cy="${f1(mid)}" r="4.6" fill="#4A6E8C"/>${plant(7, mid + 12, 0.8)}`;
    case 'library':
      return `${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${f1(4 + i * ((w - 8) / 8))}" y="${top}" width="${f1((w - 8) / 8 - 0.6)}" height="5" fill="${['#8E2B2B', '#2F5E8C', '#C9A23A', '#3C7A4E', '#6B3A7A', '#B05A2A', '#2F6F6F', '#8C7A3A'][i]}"/>`).join('')}<rect x="3" y="${top + 5}" width="${w - 6}" height="1.2" fill="#3A2210"/>${kqSh(cx - 12, mid, 24, 9, 1.5)}<rect x="${f1(cx - 12)}" y="${f1(mid)}" width="24" height="9" rx="1.5" fill="#4E2E14"/><rect x="${f1(cx - 5)}" y="${f1(mid + 2)}" width="6" height="4" fill="#F4ECD8"/>${chair(cx - 7, mid + 12, '#7A2424')}${chair(cx + 7, mid + 12, '#7A2424')}<circle cx="${f1(w - 8)}" cy="${f1(h - 9)}" r="3.6" fill="#2F6FB0"/><path d="M${f1(w - 11.6)} ${f1(h - 9)}H${f1(w - 4.4)}M${f1(w - 8)} ${f1(h - 12.6)}V${f1(h - 5.4)}" stroke="#7FC27A" stroke-width=".8"/>`;
    case 'dining':
      return `<rect x="${f1(cx - w * 0.34)}" y="${f1(mid - 11)}" width="${f1(w * 0.68)}" height="22" rx="2" fill="#C9A86A" opacity=".45"/>${kqSh(cx - w * 0.28, mid - 5, w * 0.56, 10, 2)}<rect x="${f1(cx - w * 0.28)}" y="${f1(mid - 5)}" width="${f1(w * 0.56)}" height="10" rx="2" fill="#F4ECD8"/><rect x="${f1(cx - w * 0.28)}" y="${f1(mid - 5)}" width="${f1(w * 0.56)}" height="10" rx="2" fill="none" stroke="#C9A23A" stroke-width=".6"/>${[-0.2, -0.07, 0.07, 0.2].map(a => `<circle cx="${f1(cx + w * a)}" cy="${f1(mid - 2.4)}" r="1.6" fill="#fff" stroke="#C9C2B0" stroke-width=".4"/><circle cx="${f1(cx + w * a)}" cy="${f1(mid + 2.4)}" r="1.6" fill="#fff" stroke="#C9C2B0" stroke-width=".4"/>${chair(cx + w * a, mid - 8)}${chair(cx + w * a, mid + 8)}`).join('')}<circle cx="${f1(cx)}" cy="${f1(mid)}" r="1.4" fill="#E2B84A"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="7" fill="url(#kq-glow)"/>`;
    case 'billiard':
      return `${kqSh(cx - 16, mid - 9, 32, 18, 2.5)}<rect x="${f1(cx - 16)}" y="${f1(mid - 9)}" width="32" height="18" rx="2.5" fill="#5A3416"/><rect x="${f1(cx - 13.6)}" y="${f1(mid - 6.6)}" width="27.2" height="13.2" rx="1" fill="#1F8A4C"/><rect x="${f1(cx - 13.6)}" y="${f1(mid - 6.6)}" width="27.2" height="13.2" rx="1" fill="url(#kq-glow)"/>${[
        [-14, -7],
        [0, -7.4],
        [14, -7],
        [-14, 7],
        [0, 7.4],
        [14, 7],
      ]
        .map(([x, y]) => `<circle cx="${f1(cx + x)}" cy="${f1(mid + y)}" r="1.5" fill="#111"/>`)
        .join('')}${[
        [5, 0, '#F2C230'],
        [7, -1.3, '#D83A2E'],
        [7, 1.3, '#2F6FD0'],
        [9, -2.6, '#111'],
        [9, 0, '#7A3AA8'],
        [9, 2.6, '#E8792B'],
      ]
        .map(([x, y, c]) => `<circle cx="${f1(cx + x)}" cy="${f1(mid + y)}" r="1.1" fill="${c}"/>`)
        .join(
          '',
        )}<circle cx="${f1(cx - 7)}" cy="${f1(mid)}" r="1.1" fill="#fff"/><path d="M${f1(cx - 22)} ${f1(mid + 12)}L${f1(cx - 8)} ${f1(mid + 1)}" stroke="#D9B47A" stroke-width="1" stroke-linecap="round"/>`;
    case 'plants':
      return `<circle cx="${f1(cx)}" cy="${f1(mid + 1)}" r="9" fill="#000" opacity=".18"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="9" fill="#BFB6A4"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="7" fill="#5FB7E8"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="2" fill="#BFB6A4"/><path d="M${f1(cx - 3)} ${f1(mid - 2)}q3-3 6 0" stroke="#fff" stroke-width=".7" fill="none" opacity=".7"/>${plant(8, top + 5, 1)}${plant(w - 8, top + 5, 1)}${plant(8, h - 8, 1.1)}${plant(w - 8, h - 8, 1.1)}${plant(cx, h - 6, 0.8)}`;
    case 'ballroom':
      return `<rect x="${f1(cx - w * 0.3)}" y="${f1(top + 2)}" width="${f1(w * 0.6)}" height="${f1(h - top - 6)}" fill="none" stroke="#E2B84A" stroke-width=".7" opacity=".7"/>${[
        [0.3, 0.38],
        [0.7, 0.38],
        [0.5, 0.7],
      ]
        .map(([a, b]) => `<circle cx="${f1(w * a)}" cy="${f1(h * b)}" r="9" fill="url(#kq-glow)"/>`)
        .join(
          '',
        )}${kqSh(6, h - 20, 16, 14, 2)}<path d="M6 ${f1(h - 20)}h12c4 0 6 3 6 7s-3 7-7 7h-11z" fill="#141416"/><rect x="6" y="${f1(h - 20)}" width="12" height="2.6" fill="#F4F4F4"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${f1(7 + i * 1.9)}" y="${f1(h - 20)}" width=".8" height="1.6" fill="#141416"/>`).join('')}<circle cx="${f1(15)}" cy="${f1(h - 9)}" r="1.6" fill="#333"/>`;
    case 'kitchen':
      return `<rect x="2" y="${top}" width="${w - 4}" height="6" fill="#B8BCC4"/><rect x="2" y="${top + 5}" width="${w - 4}" height="1.2" fill="#8A8E96"/>${[0.22, 0.34].map(a => `<circle cx="${f1(w * a)}" cy="${top + 3}" r="1.8" fill="#2E2E33"/><circle cx="${f1(w * a)}" cy="${top + 3}" r=".9" fill="#E84A2E"/>`).join('')}<rect x="${f1(w * 0.55)}" y="${top + 1}" width="9" height="4" rx="1" fill="#DDE6EE" stroke="#8A8E96" stroke-width=".4"/><rect x="${w - 8}" y="${top + 8}" width="6" height="10" rx="1" fill="#E8ECF0" stroke="#A8ACB4" stroke-width=".4"/>${kqSh(cx - 11, mid + 1, 22, 10, 1.5)}<rect x="${f1(cx - 11)}" y="${f1(mid + 1)}" width="22" height="10" rx="1.5" fill="#B5753A"/><rect x="${f1(cx - 11)}" y="${f1(mid + 1)}" width="22" height="2" rx="1" fill="#8E5A2A"/><circle cx="${f1(cx - 4)}" cy="${f1(mid + 6)}" r="2" fill="#E5322B"/><circle cx="${f1(cx + 4)}" cy="${f1(mid + 6)}" r="2" fill="#F7C531"/>`;
    case 'closet':
      return `<rect x="4" y="${top + 2}" width="${w - 8}" height="1" fill="#555"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${f1(6 + (i * (w - 12)) / 7)}" y="${top + 3}" width="${f1((w - 12) / 7 - 1)}" height="11" rx="1" fill="${['#E5322B', '#1E7FE0', '#F5C400', '#2DB34A', '#8A4FD0', '#F06FA8', '#333'][i]}"/>`).join('')}${[0, 1, 2].map(i => `<rect x="${f1(cx - 12 + i * 9)}" y="${f1(h - 8)}" width="6" height="4" rx="1" fill="#6B4220"/>`).join('')}`;
    case 'laundry':
      return `${[cx - 10, cx + 2].map(x => `${kqSh(x, mid - 6, 10, 11, 1)}<rect x="${f1(x)}" y="${f1(mid - 6)}" width="10" height="11" rx="1" fill="#F4F6F8" stroke="#A8B4BC" stroke-width=".5"/><circle cx="${f1(x + 5)}" cy="${f1(mid)}" r="3.4" fill="#5FB7E8" stroke="#8A969E" stroke-width=".6"/>`).join('')}<rect x="${f1(cx - 6)}" y="${f1(h - 8)}" width="12" height="5" rx="1.4" fill="#C9A86A"/>`;
    case 'bath':
      return `${kqSh(4, mid - 7, 22, 13, 6)}<rect x="4" y="${f1(mid - 7)}" width="22" height="13" rx="6" fill="#fff" stroke="#A8B4BC" stroke-width=".5"/><rect x="6.5" y="${f1(mid - 4.5)}" width="17" height="8" rx="4" fill="#9FD8F0"/><rect x="${w - 12}" y="${top + 2}" width="8" height="6" rx="2" fill="#fff" stroke="#A8B4BC" stroke-width=".5"/><circle cx="${w - 8}" cy="${top + 5}" r="1.6" fill="#9FD8F0"/>`;
    case 'bed':
      return `${kqSh(cx - 11, mid - 9, 22, 22, 2)}<rect x="${f1(cx - 11)}" y="${f1(mid - 9)}" width="22" height="22" rx="2" fill="#F4F0FA"/><rect x="${f1(cx - 11)}" y="${f1(mid - 1)}" width="22" height="14" rx="2" fill="#8E6FC2"/><rect x="${f1(cx - 9)}" y="${f1(mid - 7)}" width="8" height="5" rx="1.6" fill="#fff"/><rect x="${f1(cx + 1)}" y="${f1(mid - 7)}" width="8" height="5" rx="1.6" fill="#fff"/>${[cx - 16, cx + 12].map(x => `<rect x="${f1(x)}" y="${f1(mid - 8)}" width="4" height="4" rx=".6" fill="#6B4220"/>`).join('')}`;
  }
  return '';
}
let KQ_ART = {};
function kqArt(...args) {
  return throughSteps(kqArt, plainKqArt, args);
}
function plainKqArt(g) {
  const th = g.theme || 'manor',
    SY = kqSYq(),
    ISY = (1 / SY).toFixed(4),
    key = 'v4:' + th + ':' + SY + ':' + g.cats.r.join('|');
  if (!KQ_ART[key] && Object.keys(KQ_ART).length > 3) KQ_ART = {};
  if (KQ_ART[key]) return KQ_ART[key];
  const W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  let cells = '',
    rooms = '',
    mats = '',
    walls = '';
  /* hallway: warm yellow tiles with a thin grout line, start squares in each suspect's colour */
  for (let r = 0; r < BR; r++)
    for (let c = 0; c < BC; c++) {
      if (!HALL[r * BC + c]) continue;
      const id = 'x' + r + '_' + c,
        x = CPAD + c * CU,
        y = CPAD + r * CU,
        si = SUS_START.indexOf(id);
      cells +=
        `<rect x="${x + 0.35}" y="${y + 0.35}" width="${CU - 0.7}" height="${CU - 0.7}" fill="${si >= 0 ? SUS_COL[si] : (r + c) % 2 ? '#F2CF6E' : '#EEC862'}"/>` +
        (si >= 0
          ? `<ellipse cx="${x + CU / 2}" cy="${y + CU / 2}" rx="2.6" ry="${f1(2.6 / SY)}" fill="#fff" opacity=".55"/>`
          : '');
    }
  ROOMS.forEach((R, i) => {
    const x = CPAD + R.c * CU,
      y = CPAD + R.r * CU,
      w = R.w * CU,
      h = R.h * CU,
      kd = ckind(g, i),
      name = cn(g, 'r' + i);

    rooms +=
      `<g transform="translate(${x},${y})">` +
      ((window.GNART || {})['cr_' + kd]
        ? `<rect width="${w}" height="${h}" fill="#3A2416"/><g transform="translate(0,-3) scale(1,${ISY})"><image href="${GNART['cr_' + kd]}" x="-3" y="0" width="${w + 6}" height="${f1((h + 6) * SY)}" preserveAspectRatio="xMidYMid slice"/></g>`
        : `<rect width="${w}" height="${h}" fill="url(#kqp-${kd})"/><rect width="${w}" height="${h}" fill="url(#kq-wall)"/>${kqFurn(kd, w, h)}`);
    if (PASSAGE[i] != null) {
      const px = R.c === 0 ? 2 : w - 14,
        py = h - 12;
      rooms += `<g transform="translate(${px},${py})"><rect width="12" height="10" rx="1" fill="#2A1A10"/>${[0, 1, 2, 3].map(s => `<rect x="${1 + s * 0.6}" y="${1.4 + s * 2}" width="${f1(10 - s * 1.2)}" height="1.4" fill="#C9A86A" opacity="${(1 - s * 0.2).toFixed(2)}"/>`).join('')}</g>`;
    }
    {
      const Q = kqPlq(g, i);
      rooms += `<g class="kqplq" data-r="${i}" data-box="${w},${h}" transform="translate(${f1(w / 2)},${Q.y0}) scale(1,${ISY})"><rect x="${f1(-Q.pw / 2)}" y="0" width="${f1(Q.pw)}" height="${f1(Q.ph)}" rx="2" fill="#140E0A" opacity=".9"/><rect x="${f1(-Q.pw / 2 + 0.7)}" y=".7" width="${f1(Q.pw - 1.4)}" height="${f1(Q.ph - 1.4)}" rx="1.5" fill="none" stroke="#E2B84A" stroke-width=".6"/>${Q.ln.map((t, k) => `<text y="${f1(Q.pad + Q.lh * k + Q.fs * 0.8)}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${f1(Q.fs)}"${Q.tl(t) ? ` textLength="${Q.tl(t)}" lengthAdjust="spacingAndGlyphs"` : ''} fill="#FFF1C4">${t}</text>`).join('')}</g></g>`;
    }
    walls += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2A1A10" stroke-width="2.2"/>`;
    R.doors.forEach(([r, c]) => {
      const side = r < R.r ? 't' : r >= R.r + R.h ? 'b' : c < R.c ? 'l' : 'r';
      const dx = CPAD + c * CU,
        dy = CPAD + r * CU;
      const [gx, gy, gw, gh] =
        side === 't'
          ? [dx + 1.4, dy + CU - 1.4, CU - 2.8, 2.8]
          : side === 'b'
            ? [dx + 1.4, dy - 1.4, CU - 2.8, 2.8]
            : side === 'l'
              ? [dx + CU - 1.4, dy + 1.4, 2.8, CU - 2.8]
              : [dx - 1.4, dy + 1.4, 2.8, CU - 2.8];
      walls += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${kqFloor(kd)[0]}"/>`;
      mats += `<rect x="${dx + 1.6}" y="${dy + 1.6}" width="${CU - 3.2}" height="${CU - 3.2}" rx="1" fill="#8C3A2A" opacity=".85"/><rect x="${dx + 2.6}" y="${dy + 2.6}" width="${CU - 5.2}" height="${CU - 5.2}" rx=".6" fill="none" stroke="#E2B84A" stroke-width=".4"/>`;
    });
  });
  const C = CENTER,
    cx = CPAD + C.c * CU,
    cy = CPAD + C.r * CU,
    cw = C.w * CU,
    ch = C.h * CU;
  const center = `<g transform="translate(${cx},${cy})"><rect width="${cw}" height="${ch}" fill="#3A2416"/>${[0, 1, 2, 3, 4, 5].map(s => `<rect x="${f1(3 + s * 1.6)}" y="${f1(3 + s * 1.6)}" width="${f1(cw - 6 - s * 3.2)}" height="${f1(ch - 6 - s * 3.2)}" fill="none" stroke="#5A3A22" stroke-width="1" opacity="${(0.9 - s * 0.1).toFixed(2)}"/>`).join('')}
    <g transform="translate(${cw / 2},${ch / 2 - 2}) scale(1,${ISY})">${kqSh(-13, -9, 26, 18, 1.4)}<rect x="-13" y="-9" width="26" height="18" rx="1.4" fill="#E9D9A8"/><path d="M-13-9L0 2L13-9" fill="#D9C68E" stroke="#B8A26A" stroke-width=".6"/><circle cx="0" cy="2" r="3.2" fill="#A8232B"/><text y="3.4" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="3.6" fill="#F4E3B0">?</text></g>
    <text transform="translate(${cw / 2},${ch - 7}) scale(1,${ISY})" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="9" fill="#E2B84A" letter-spacing="1.4">CLUE</text></g>`;
  KQ_ART[key] =
    `${kqDefs()}<rect width="${W}" height="${H}" rx="6" fill="#1F3D2E"/><rect x="${CPAD - 2}" y="${CPAD - 2}" width="${W - CPAD * 2 + 4}" height="${H - CPAD * 2 + 4}" rx="2" fill="#2A1A10"/>${cells}${mats}${rooms}${walls}${center}`;
  return KQ_ART[key];
}
/* flat texture for card pictures (no shared ids, so cards render anywhere) */
function kqTex(kd, w, h) {
  const [a, b, t] = kqFloor(kd);
  let o = '';
  if (t === 'plank')
    for (let y = 5; y < h; y += 5) o += `<path d="M0 ${y - 0.4}H${w}" stroke="${b}" stroke-width=".5"/>`;
  else if (t === 'checker') {
    for (let y = 0; y < h; y += 5)
      for (let x = (y / 5) % 2 ? 5 : 0; x < w; x += 10)
        o += `<rect x="${x}" y="${y}" width="5" height="5" fill="${b}"/>`;
  } else if (t === 'tile' || t === 'marble' || t === 'parquet') {
    for (let y = 0; y < h; y += 6) o += `<path d="M0 ${y}H${w}" stroke="${b}" stroke-width=".5"/>`;
    for (let x = 0; x < w; x += 6) o += `<path d="M${x} 0V${h}" stroke="${b}" stroke-width=".5"/>`;
  }
  return o;
}
/* a single room as a picture (cards, scene) */
function kqRoomPic(g, i) {
  const R = ROOMS[i],
    w = R.w * CU,
    h = R.h * CU,
    kd = ckind(g, i);
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" class="kq-rpic" aria-hidden="true">${(window.GNART || {})['cr_' + kd] ? `<image href="${GNART['cr_' + kd]}" x="-2" y="-2" width="${w + 4}" height="${h + 4}" preserveAspectRatio="xMidYMid slice"/>` : `<rect width="${w}" height="${h}" fill="${kqFloor(kd)[0]}"/>${kqTex(kd, w, h)}<rect width="${w}" height="${h}" fill="url(#kq-wall)"/>${kqFurn(kd, w, h)}`}</svg>`;
}
/* board, tokens, motion */
const cellXY = k => {
  const [r, c] = k.split('_').map(Number);
  return [CPAD + c * CU + CU / 2, CPAD + r * CU + CU / 2];
};
const roomMid = i => {
  const R = ROOMS[i];
  return [CPAD + R.c * CU + (R.w * CU) / 2, CPAD + R.r * CU + (R.h * CU) / 2];
};
/* ms since this phone started tumbling the die for the current roll (0 = it is about to; 9e3 = long ago / already seen) */
function kqR0(g) {
  const LR = g.lastRoll;
  if (LR && LR.at) {
    const rk = g.id + ':lr:' + LR.at;
    if (KQ_ROLL && KQ_ROLL.key === rk) return performance.now() - KQ_ROLL.t0;
    return !KQ_ROLLSEEN.has(rk) && kqLS('gn-clue-lr-' + g.id + '-' + me) < LR.at ? 0 : 9e3;
  }
  const rk = g.id + ':' + g.turns + ':' + g.roll;
  if (KQ_ROLL && KQ_ROLL.key === rk) return performance.now() - KQ_ROLL.t0;
  return KQ_ROLLSEEN.has(rk) ? 9e3 : 0;
}
function clueBoard(g, reach) {
  const W = BC * CU + CPAD * 2,
    H = BR * CU + CPAD * 2;
  let lit = '';
  if (reach) {
    reach.cells.forEach(k => {
      const [r, c] = k.split('_').map(Number);
      const x = CPAD + c * CU,
        y = CPAD + r * CU;
      lit += `<rect class="clit" x="${x - 1}" y="${y - 1}" width="${CU + 2}" height="${CU + 2}" rx="3"/>`;
    });
    reach.rooms.forEach(i => {
      const R = ROOMS[i],
        x = CPAD + R.c * CU,
        y = CPAD + R.r * CU,
        w = R.w * CU,
        h = R.h * CU;
      lit += `<rect class="croom" x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="2"/>`;
    });
    /* wait for the dice to land before showing where you can go */ if (lit)
      lit = kqR0(g) < 780 ? '' : `<g class="kqlitg">${lit}</g>`;
  }
  const here = pawnPos(g, me);
  let mine = '';
  if (here && here[0] === 'r') {
    const R = ROOMS[+here.slice(1)],
      x = CPAD + R.c * CU,
      y = CPAD + R.r * CU;
    mine = `<rect x="${x + 1.2}" y="${y + 1.2}" width="${R.w * CU - 2.4}" height="${R.h * CU - 2.4}" rx="2" fill="none" stroke="${PCOL[me]}" stroke-width="1.6" stroke-dasharray="4 2.4" opacity=".95"/>`;
  }
  return `<svg class="cb" id="clue-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" ${reach ? 'data-act="clue-tap"' : ''} role="img" aria-label="Game board">${gnMk('art', kqArt(g))}${mine}${lit}${reach ? `<rect class="kqhit" x="0" y="0" width="${W}" height="${H}" fill="none" pointer-events="all"/>` : ''}</svg>`;
}
/* token spots in board units: pawns sit low in a room, weapons sit just under the name plaque */
function clueTokens(g) {
  const owner = s => P.find(p => g.who && g.who[p] === s);
  const goP = g.status === 'active' && !g.pending ? myPawn(g, g.turn) : null;
  return `<div class="ctoks">${Object.keys(g.tok)
    .map(s => {
      const o = owner(s),
        i = +s.slice(1);
      return `<div class="cpw k${i}${o ? ' own' : ''}${o && g.chm ? ' chown' : ''}${s === goP ? ' go' : ''}${o && isOut(g, o) ? ' out' : ''}" id="ctk-${s}" style="--c:${SUS_COL[i]}${o ? ';--pc:' + PCOL[o] : ''}"><i>${gnMk('tk-' + s, o ? (g.chm ? `<span class="chava">${CH.mini(o)}</span>` : ini(o)) : kqPawn(SUS_COL[i]))}</i></div>`;
    })
    .join('')}${Object.keys(g.wpn || {})
    .map(w => `<div class="cwp" id="ctk-${w}">${gnMk('wp-' + w, wGlyph(+w.slice(1), g))}</div>`)
    .join('')}</div>`;
}
/* walks and slides survive re-renders: each one remembers when it started */
let KQ_WALK = {},
  KQ_BUSY = 0,
  KQ_ROLL = null;
const KQ_ROLLSEEN = new Set();
/* sound: every Clue action makes a sound, timed to its frame */
let KQ_QT = 0;
let KQ_ST = [];
const kqFx = (k, o, at) => {
  if (at > 0) {
    KQ_ST.push(
      setTimeout(() => {
        try {
          gnFx(k, o);
        } catch (e) {
          report(e);
        }
      }, at),
    );
  } else {
    try {
      gnFx(k, o);
    } catch (e) {
      report(e);
    }
  }
};
const kqBuzz = p => {
  try {
    const ua = navigator.userActivation;
    if (ua && !ua.hasBeenActive) return;
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {
    report(e);
  }
};
function kqDiceSnd(n) {
  [0, 95, 200, 320, 455, 600].forEach((d, i) =>
    kqFx('clack', { pitch: 0.8 + ((i * 7) % 5) * 0.09, vol: 0.5 - i * 0.04 }, d),
  );
  for (let i = 0; i < (n || 1); i++) kqFx('tok', { pitch: 0.9 + i * 0.12, vol: 0.9 }, 760 + i * 70);
  KQ_ST.push(setTimeout(() => kqBuzz(24), 760));
}
function kqWalkSnd(n, dur, walk) {
  if (!walk) {
    kqFx('whoosh', { vol: 0.22 });
    kqFx('tok', { pitch: 0.8, vol: 0.5 }, Math.max(0, dur - 140));
    return;
  }
  for (let i = 1; i <= n; i++) {
    const last = i === n;
    kqFx(
      last ? 'tok' : 'tick',
      last ? { pitch: 0.75, vol: 0.7 } : { pitch: 0.55 + (i % 2) * 0.07, vol: 0.6 },
      Math.round((i * dur) / n) - 20,
    );
  }
  KQ_ST.push(setTimeout(() => kqBuzz(20), dur));
}
const KQ_ACT_SND = {
  'clue-pickpawn': ['pop'],
  'clue-dealok': ['thwip', { vol: 0.7 }],
  'clue-show': ['thwip', { vol: 0.8 }],
  'clue-revok': ['thwip', { vol: 0.6 }],
  'clue-scok': ['tick', { pitch: 0.8 }],
  'clue-acok': ['tick', { pitch: 0.8 }],
  'clue-pick': ['tick'],
  'clue-accpick': ['tick'],
  'clue-ask': ['whoosh', { vol: 0.3 }],
  'clue-stay': ['tick', { pitch: 0.7 }],
  'clue-end': ['tick', { pitch: 0.7 }],
  'clue-passage': ['whoosh', { vol: 0.35 }],
  'clue-mark': ['tick', { pitch: 1.2 }],
  'clue-note': ['tick', { pitch: 1.2 }],
  'clue-accuse': ['clunk', { vol: 0.5 }],
  'clue-accsure': ['clunk', { vol: 0.6 }],
  'clue-accback': ['tick', { pitch: 0.7 }],
  'clue-acccancel': ['tick', { pitch: 0.7 }],
  'clue-cards': ['thwip', { vol: 0.5 }],
  'clue-cardsx': ['tick', { pitch: 0.7 }],
  'clue-help': ['tick'],
  'clue-helpx': ['tick', { pitch: 0.7 }],
  'clue-tab': ['tick'],
  'clue-case': ['thwip', { vol: 0.6 }],
  'clue-undo': ['tick', { pitch: 0.7 }],
  'clue-notes': ['tick'],
};
const KQ_STEP = 240;
function cluePlace(g, from, hold) {
  const K = clueK();
  if (!K) return;
  const spots = clueSpots(g),
    tn = performance.now();
  const T = (px, py) =>
    `translate(${(K.ox + px * K.k).toFixed(1)}px,${(K.oy + py * (K.ky || K.k)).toFixed(1)}px) translate(-50%,-50%)`;
  Object.keys(spots).forEach(id => {
    const el = document.getElementById('ctk-' + id);
    if (!el) return;
    if (hold && hold[id]) {
      el.style.transform = T(...hold[id]);
      return;
    }
    const [x, y, s9] = spots[id],
      to = T(x, y) + (s9 && s9 < 0.99 ? ' scale(' + s9.toFixed(2) + ')' : ''),
      key = g.id + '|' + x.toFixed(1) + ',' + y.toFixed(1);
    el.style.transform = to;
    let w = null;
    if (from && from[id]) {
      const pts = from[id],
        walk = pts.length > 1;
      const dur = walk ? Math.min(4600, pts.length * KQ_STEP + 260) : 900;
      w = KQ_WALK[id] = { pts, walk, dur, t0: tn, key };
      kqWalkSnd(pts.length, dur, walk);
      KQ_BUSY = Math.max(KQ_BUSY, tn + dur + 300);
    } else if (KQ_WALK[id] && KQ_WALK[id].key === key && tn - KQ_WALK[id].t0 < KQ_WALK[id].dur) w = KQ_WALK[id];
    if (!w || !el.animate) return;
    const fr = w.pts.map(p => T(p[0], p[1]));
    fr.push(to);
    const n = fr.length - 1;
    const a = el.animate(
      fr.map((tr, i) => ({ transform: tr, offset: i / n, easing: w.walk ? 'cubic-bezier(.4,0,.6,1)' : 'linear' })),
      { duration: w.dur, easing: w.walk ? 'linear' : 'cubic-bezier(.3,.75,.3,1)' },
    );
    a.currentTime = Math.max(0, tn - w.t0);
    el.classList.add('moving');
    setTimeout(
      () => {
        el.classList.remove('moving');
        const q = el.firstElementChild;
        if (q && q.animate && !GN_RM)
          q.animate(
            [{ transform: 'scale(1.16,.84)' }, { transform: 'scale(.94,1.07)', offset: 0.55 }, { transform: 'none' }],
            { duration: 260, easing: 'ease-out' },
          );
      },
      Math.max(0, w.dur - (tn - w.t0)),
    );
    const inner = el.firstElementChild;
    if (w.walk && inner && inner.animate) {
      const h = inner.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }],
        { duration: w.dur / n, iterations: n, easing: 'ease-out' },
      );
      h.currentTime = Math.max(0, tn - w.t0);
    }
  });
}
function clueFit(...args) {
  return throughSteps(clueFit, plainClueFit, args);
}
/* tumbling die: random faces while it rolls in, then it lands on the real number */
const pipsHtml = n =>
  Array.from({ length: 9 }, (_, i) => `<i class="${(PIPS[n] || PIPS[1]).includes(i) ? 'on' : ''}"></i>`).join('');
const kqFaces = g =>
  g && g.rd && g.rd.length
    ? g.rd
    : [g && g.roll && g.roll <= 6 ? g.roll : 5].concat(g && g.dice === 2 && !(g.rd && g.rd.length) ? [2] : []);
function kqTumble(...args) {
  return throughSteps(kqTumble, plainKqTumble, args);
}
function plainKqTumble(sc) {
  const R = KQ_ROLL;
  if (!R) return;
  const el = performance.now() - R.t0;
  if (el > 1450) return;
  const mid = sc.querySelector('.gp-mid');
  if (!mid) return;
  const F = R.d && R.d.length ? R.d : [R.n];
  const o = document.createElement('div');
  o.className = 'kq-roll' + (el > 1100 ? ' out' : '');
  o.innerHTML = `<div class="kq-dice">${F.map((f, i) => `<span class="cdie kq-d" style="--t:-${Math.round(el) + i * 90}ms">${pipsHtml(el > 760 ? f : 1 + rnd(6))}</span>`).join('')}</div>${R.by && R.by !== me ? `<b class="kq-rcap" style="opacity:${el > 760 ? 1 : 0}">${esc(nameOf(R.by))} rolled ${R.n}</b>` : F.length > 1 ? `<b class="kq-rcap" style="opacity:${el > 760 ? 1 : 0}">${R.n}</b>` : ''}`;
  mid.appendChild(o);
  const ds = [...o.querySelectorAll('.kq-d')];
  let last = 0;
  const step = t => {
    if (!o.isConnected) return;
    const e = t - R.t0;
    if (e < 760) {
      if (e - last > 80) {
        last = e;
        ds.forEach(d => (d.innerHTML = pipsHtml(1 + rnd(6))));
      }
      requestAnimationFrame(step);
    } else {
      ds.forEach((d, i) => (d.innerHTML = pipsHtml(F[i])));
      const cp = o.querySelector('.kq-rcap');
      if (cp) cp.style.opacity = 1;
    }
  };
  if (el < 760) requestAnimationFrame(step);
  if (el <= 1100) setTimeout(() => o.classList.add('out'), 1100 - el);
  setTimeout(() => o.remove(), 1450 - el);
}
function cluePickRow(...args) {
  return throughSteps(cluePickRow, plainCluePickRow, args);
}
function plainCluePickRow(g, cat, sel, act, k) {
  return `<div class="cprow">${g.cats[cat]
    .map((n, i) => {
      const id = cat + i;
      return `<button class="cpk2 kq${cat}${sel === id ? ' on' : ''}${k && k[id] ? ' dim kqseen' : ''}" data-act="${act}" data-cat="${cat}" data-c="${id}" aria-label="${esc(n)}${k && k[id] ? ', seen' : ''}">${k && k[id] ? '<em class="kqck" aria-hidden="true">✓</em>' : ''}<i${cat === 'r' ? ` style="--c:${kqFloor(ckind(g, i))[0]}"` : ''}>${cat === 'w' ? wGlyph(i, g) : cat === 's' ? ((g.theme || 'manor') === 'manor' && (window.GNART || {})['cs_' + i] ? `<span class="kqps" style="--c:${SUS_COL[i]}"><img src="${GNART['cs_' + i]}" alt="" draggable="false"></span>` : kqPawn(SUS_COL[i])) : (window.GNART || {})['cr_' + ckind(g, i)] ? `<img class="kqrp" src="${GNART['cr_' + ckind(g, i)]}" alt="" draggable="false">` : '<b>' + esc(n.charAt(0)) + '</b>'}</i><small>${esc(cat === 's' ? shortN(n) : n.replace(/ Room$/, ''))}</small></button>`;
    })
    .join('')}</div>`;
}
/* cards */
function cluePortrait(...args) {
  return throughSteps(cluePortrait, plainCluePortrait, args);
}
function plainCluePortrait(g, i) {
  const col = SUS_COL[i];
  const bg = `<rect width="40" height="44" fill="${col}" fill-opacity=".22"/><ellipse cx="20" cy="22" rx="17" ry="20" fill="#FBF6E6" stroke="${col}" stroke-width="2.2"/>`;
  if (i === 0 && (window.GNART || {}).cs_lavi)
    return (
      bg + `<image href="${GNART.cs_lavi}" x="3.5" y="3.5" width="33" height="38" preserveAspectRatio="xMidYMid meet"/>`
    );
  if (i === 0)
    return (
      bg +
      `<path d="M9 40C9 30 13 27 20 27S31 30 31 40Z" fill="#7A7A80"/><circle cx="20" cy="20" r="9" fill="#8C8C94"/><path d="M12 15L13 6L18 12ZM28 15L27 6L22 12Z" fill="#8C8C94" stroke="#555" stroke-width=".6"/><circle cx="16.5" cy="19" r="1.6" fill="#E3C200"/><circle cx="23.5" cy="19" r="1.6" fill="#E3C200"/><path d="M19 23h2l-1 1.2zM14 24l-4-1M14 25.5l-4 1M26 24l4-1M26 25.5l4 1" stroke="#333" stroke-width=".5" fill="#F48FB1"/>`
    );
  if (i === 5)
    return (
      bg +
      `<ellipse cx="20" cy="28" rx="13" ry="7" fill="#333" /><ellipse cx="20" cy="26" rx="13" ry="7" fill="#5A5A60" stroke="#222" stroke-width=".6"/><circle cx="20" cy="25" r="3" fill="#7FD4FF"/><path d="M10 26a10 4 0 0 0 20 0" fill="none" stroke="#9A9AA0" stroke-width=".6"/>`
    );
  return null;
}
function cardArt(g, c) {
  const t = c[0],
    i = +c.slice(1);
  if (t === 's') {
    const ap = g.theme === 'apt' && cluePortrait(g, i);
    if (ap) return `<svg viewBox="0 0 40 44" class="cart" preserveAspectRatio="xMidYMid slice">${ap}</svg>`;
    if ((g.theme || 'manor') === 'manor' && (window.GNART || {})['cs_' + i])
      return `<span class="kq-sfr kq-simg" style="--c:${SUS_COL[i]}"><img src="${GNART['cs_' + i]}" alt="" draggable="false"></span>`;
    return `<span class="kq-sfr" style="--c:${SUS_COL[i]}">${kqPawn(SUS_COL[i])}</span>`;
  }
  if (t === 'w') return `<span class="kq-wfr">${wGlyph(i, g)}</span>`;
  return kqRoomPic(g, i);
}
const cardHtml = (g, c, extra = '') => {
  const t = c[0],
    i = +c.slice(1);
  const band = t === 's' ? SUS_COL[i] : t === 'w' ? '#8C939C' : kqFloor(ckind(g, i))[1];
  return `<span class="ccard kqc ${t}${extra}" style="--band:${band}"><small>${CAT1[t]}</small><span class="cfr">${cardArt(g, c)}</span><b${cn(g, c).length > 11 ? ' class="lg"' : ''}>${cn(g, c)}</b></span>`;
};
/* pawn walking: hallway path between two positions */
function cluePath(a, b) {
  const start = a[0] === 'x' ? [a.slice(1)] : ROOMS[+a.slice(1)].doors.map(([r, c]) => r + '_' + c);
  const goal = b[0] === 'x' ? new Set([b.slice(1)]) : new Set(ROOMS[+b.slice(1)].doors.map(([r, c]) => r + '_' + c));
  const prev = {},
    q = [...start];
  start.forEach(s => (prev[s] = null));
  while (q.length) {
    const cur = q.shift();
    if (goal.has(cur)) {
      const out = [];
      let c = cur;
      while (c != null) {
        out.unshift(c);
        c = prev[c];
      }
      return out;
    }
    const [r, c] = cur.split('_').map(Number);
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const rr = r + dr,
        cc = c + dc;
      if (rr < 0 || rr >= BR || cc < 0 || cc >= BC || !HALL[rr * BC + cc]) continue;
      const kk = rr + '_' + cc;
      if (!(kk in prev)) {
        prev[kk] = cur;
        q.push(kk);
      }
    }
  }
  return null;
}
/* words */
const kqLine = (g, a) => `${cn(g, a[0])}, with the ${cn(g, a[1])}, in the ${cn(g, a[2])}`;
function kqResult(g, e, forMe) {
  const opp = other(me);
  if (!e) return '';
  if (e.card) {
    if (e.from === 'witness')
      return e.by === me
        ? `${e.opp != null || g.v5 ? nm(opp) + ' had none. ' : ''}The Witness showed you ${cn(g, e.card)}`
        : `You had none. The Witness showed ${nm(e.by)} a card`;
    return e.by === me ? `${nm(opp)} showed you ${cn(g, e.card)}` : `You showed ${nm(e.by)} ${cn(g, e.card)}`;
  }
  if (g.v5) return e.by === me ? 'Nobody could disprove it!' : `Nobody could disprove ${nm(e.by)}`;
  return e.by === me ? `${nm(opp)} couldn’t disprove it` : `You couldn’t disprove ${nm(e.by)}`;
}
function clueShownTo(g) {
  const opp = other(me),
    L = (g.log || []).filter(e => e.by === me && e.card);
  const a = [...new Set(L.filter(e => e.from !== 'witness').map(e => e.card))],
    b = [...new Set(L.filter(e => e.from === 'witness').map(e => e.card))];
  return (
    (a.length
      ? `<span class="lbl cshown">Shown to you by ${nm(opp)}</span><div class="cardset cshownset">${a.map(c => cardHtml(g, c)).join('')}</div>`
      : '') +
    (b.length
      ? `<span class="lbl cshown kqw">Shown to you by the Witness</span><div class="cardset cshownset">${b.map(c => cardHtml(g, c)).join('')}</div>`
      : '')
  );
}
/* your cards: dealt at the start, reviewable any time */
const KQ_CARDS_ICO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><rect x="3" y="6" width="10" height="14" rx="2" transform="rotate(-10 8 13)"/><rect x="10" y="4" width="10" height="14" rx="2" fill="currentColor" fill-opacity=".14" transform="rotate(8 15 11)"/></svg>';
function kqDealU(g) {
  if (!g || g.status !== 'active' || !(g.hands && g.hands[me] && g.hands[me].length)) return false;
  if (ui.g.dealSeen) return false;
  if (kqLS('gn-clue-deal-' + g.id + '-' + me)) return false;
  if ((g.turns || 0) > 3 && (g.log || []).length) return false;
  return true;
}
function kqDealHtml(g) {
  const stg = kqStage('dl|' + g.id + '|' + (g.status === 'setup' ? -7 : 1), 3),
    h = g.hands[me],
    mine = myPawn(g, me),
    srt = [...h].sort((a, b) => 'swr'.indexOf(a[0]) - 'swr'.indexOf(b[0]) || +a.slice(1) - +b.slice(1));
  return `<div class="kq-deal"><div class="kq-dl-in">${mine ? `<span class="kq-dl-pw">${kqPawn(SUS_COL[+mine.slice(1)])}</span>` : ''}<h3>You are ${mine ? cn(g, mine) : 'in'}</h3><p>Here are your ${h.length} cards. None of them can be in the envelope, so they’re already crossed off your notes.</p>${g.v5 ? `<p class="kqwline"><b>The Witness</b> holds the extra 6 cards and shows one when ${nm(other(me))} can’t.</p>` : ''}
    <div class="kq-dl-cards">${srt.map((c, j) => `<span class="kq-dl-c" style="--d:${80 + j * 85}ms;--r:${(j - (srt.length - 1) / 2) * 2}deg">${stg < 1 ? '<span class="ccard kq9ph"></span>' : cardHtml(g, c)}</span>`).join('')}</div>
    ${stg < 2 ? '' : '<p class="kq-dl-tip">Keep them secret. Tap the cards button on the board any time to look again.</p><button class="btn" data-act="clue-dealok">Got it</button>'}</div></div>`;
}
function kqCardsSheet(g, pad, log) {
  const tab = ui.g.tab || 'cards',
    h = [...(g.hands[me] || [])].sort((a, b) => 'swr'.indexOf(a[0]) - 'swr'.indexOf(b[0]) || +a.slice(1) - +b.slice(1)),
    mine = myPawn(g, me);
  const T = (v, l) => `<button class="kqtab${tab === v ? ' on' : ''}" data-act="clue-tab" data-v="${v}">${l}</button>`;
  const body =
    tab === 'notes'
      ? pad.replace('class="pad kqpad', 'class="pad-s kqpad')
      : tab === 'log'
        ? log
          ? `<ul class="log">${log}</ul>`
          : '<p class="sub">No suggestions yet.</p>'
        : `<span class="lbl">Your cards${mine ? ' · you are ' + cn(g, mine) : ''}</span><div class="cardset kqhand">${gnMk('shand', h.map(c => cardHtml(g, c)).join(''))}</div>${clueShownTo(g)}${g.v5 ? '<p class="sub kqwnote"><b>The Witness</b> holds the extra 6 cards and shows one when ' + nm(other(me)) + ' can’t.</p>' : ''}`;
  return `<div class="gp-sheet csheet kqsh kqcards"><div class="kqtabs">${T('cards', 'My cards')}${T('notes', 'Notes')}${T('log', 'Case log')}<button class="kqx" data-act="clue-cardsx" aria-label="Close">✕</button></div><div class="kqbody">${body}</div></div>`;
}
/* overlays */
let KQ_SC = null,
  KQ_SCT = 0;
/*
 * staged content. kqStage(key,max) is 0 the first time a key is seen and grows by one per frame up to
 * max. Each key has its own counter (the view builds a sheet and an overlay in the same pass).
 */
const KQ_STG = new Map();
/*
 * a stage step only adds nodes to a sheet or overlay: build the view and diff it, without the shell
 * work of a full render (fit, zoom, tint, badges)
 */
function kqLite(...args) {
  return throughSteps(kqLite, plainKqLite, args);
}
function plainKqLite() {
  const g = cur(),
    v = document.getElementById('view'),
    T = G.clue,
    M = window.gnMorph;
  /* things clueAfter adds at runtime (tumbling dice, first-turn hint) need the full render that puts them back */
  if (
    !g ||
    g.type !== 'clue' ||
    route.screen !== 'game' ||
    !M ||
    !M.begin ||
    !v ||
    v.__mg !== g.id ||
    ui.modal ||
    v.querySelector('.kq-roll,.gp-hint')
  ) {
    render();
    return;
  }
  let h,
    ok = false;
  M.begin(true);
  try {
    h = T.view(g);
  } catch (e) {
    M.end(false);
    throw e;
  }
  try {
    M(v, h, t => {
      layoutGame(g, t);
      if (T.mprep) T.mprep(t, v);
      v.querySelectorAll('.cpw.moving').forEach(e => {
        const x = e.id && t.getElementById(e.id);
        if (x) x.classList.add('moving');
      });
    });
    ok = true;
  } catch (e) {
    report(e);
  }
  M.end(ok);
  if (!ok) render();
}
setTimeout(() => {
  const m0 = G.clue.mprep;
  G.clue.mprep = (t, v) => {
    if (m0) m0(t, v);
    const a = t.querySelector('.kq-scene'),
      b = a && v.querySelector(':scope>.kq-scene');
    if (a && b && a.getAttribute('data-at') === b.getAttribute('data-at')) {
      const st = b.getAttribute('style');
      if (st != null) a.setAttribute('style', st);
    }
  };
}, 0);
function kqSceneHtml(g, s) {
  if (!KQ_SC || KQ_SC.at !== s.at || KQ_SC.g !== g.id) {
    KQ_SC = { at: s.at, g: g.id, t0: performance.now() };
    kqFx('sting', { vol: 0.95 });
    kqBuzz(18);
    [0, 1, 2].forEach(j => kqFx('thwip', { vol: 0.5 }, 40 + j * 80));
  }
  const el = Math.round(performance.now() - KQ_SC.t0),
    stg = kqStage('sc|' + g.id + '|' + s.at, 2);
  const opp = other(me),
    pw = g.who && g.who[s.by],
    ri = +s.ask[2].slice(1);
  const mineC = s.ask.filter(c => (g.hands[me] || []).includes(c));
  const resolved = (g.log || []).find(e => e.at >= s.at && e.by === s.by);
  const st =
    s.by === me
      ? resolved
        ? resolved.card
          ? resolved.from === 'witness'
            ? `${nm(opp)} had none. The Witness has one`
            : `${nm(opp)} has one`
          : 'Nobody could disprove it!'
        : `${nm(opp)} is checking their cards`
      : g.pending && g.pending.at === s.at
        ? mineC.length
          ? 'You have one of these. Pick a card to show.'
          : ''
        : resolved && !resolved.card
          ? 'You have none of these'
          : resolved && resolved.from === 'witness'
            ? 'You have none of these. The Witness checks'
            : '';
  return `<div class="kq-scene" data-act="clue-scok" data-at="${s.at}" style="--t:-${el}ms"><div class="kq-sc-in">${`<div class="kq-sc-room">${kqRoomPic(g, ri)}<b>${cn(g, s.ask[2])}</b></div>
    <p class="kq-sc-by">${g.chm ? `<span class="kq-sc-pw chface"><span class="chava">${CH.mini(s.by, 'smug')}</span></span>` : pw ? `<span class="kq-sc-pw">${kqPawn(SUS_COL[+pw.slice(1)])}</span>` : ''}${s.by === me ? 'You suggest' : esc(nm(s.by)) + ' suggests'}</p>
    <div class="kq-sc-cards">${s.ask.map((c, j) => `<span class="kq-sc-c" style="--d:${j * 80}ms">${cardHtml(g, c)}</span>`).join('')}</div>`}${
    stg < 1
      ? ''
      : `
    <p class="kq-sc-line">“${kqLine(g, s.ask)}?”</p>${st ? `<p class="kq-sc-st">${st}${s.by === me && !resolved ? '<span class="kq-dots"><i></i><i></i><i></i></span>' : ''}</p>` : ''}`
  }${stg > 1 && g.chm ? clueChars(s.by, 'smug', other(s.by), resolved && !resolved.card ? 'happy' : 'shocked') : ''}<small>Tap to continue</small></div></div>`;
}
function clueChars(a, ma, b, mb) {
  const f = (p, m) =>
    `<span class="kqch"><span class="chm-${m}">${CH.full(p, m)}</span><b>${p === me ? 'You' : esc(nm(p))}</b></span>`;
  return `<div class="kqchars">${f(a, ma)}${f(b, mb)}</div>`;
}
let KQ_ACS = 0,
  KQ_ACT = 0;
/*
 * one clock per accusation on this phone. Before the verdict time nothing on screen or in the page
 * differs between right and wrong.
 */
const kqAccSee = (g, a) => a.by === me || !!a.correct || g.status === 'done';
const kqAccVt = (g, a) => (kqAccSee(g, a) ? KQ_VT : 1500);
const kqAccEl = a => (a.at === -7 ? 9e4 : KQ_ACS === a.at ? performance.now() - KQ_ACT : 0);
const kqAccRv = (g, a) => kqAccEl(a) >= kqAccVt(g, a) - 12;
function kqAccHtml(g, a) {
  const K = '|' + g.id + '|' + a.at,
    stg = kqStage('ac' + K, 2),
    el = kqAccEl(a),
    opp = other(me),
    mine = a.by === me,
    see = kqAccSee(g, a);
  const open = see && el >= KQ_OPEN - 12,
    rv = kqAccRv(g, a),
    so = open ? kqStage('aco' + K, 1) : 0,
    sr = rv ? kqStage('acr' + K, 2) : 0;
  const sol = [g.sol.s, g.sol.w, g.sol.r];
  const head = mine ? 'You accuse' : esc(nm(a.by)) + ' accuses';
  const v = a.correct
    ? mine
      ? 'You solved it!'
      : `${esc(nm(a.by))} solved it`
    : g.status === 'done' && !g.winner
      ? 'Nobody solved it'
      : mine
        ? 'Wrong. You’re out.'
        : `Wrong! ${esc(nm(a.by))} is out.`;
  const sub = a.correct
    ? mine
      ? 'Case closed.'
      : 'Case closed. Here’s what really happened.'
    : g.status === 'done' && !g.winner
      ? 'Here’s what really happened.'
      : mine
        ? `Only you saw the case file. Keep showing cards when ${esc(nm(opp))} suggests.`
        : 'The envelope stays sealed. Keep going, the case is yours to crack.';
  let chars = '';
  if (g.chm) {
    const A = CH.get(a.by),
      B = CH.get(other(a.by)),
      fa = a.correct ? A.win || 'cheer' : A.lose || 'cry',
      fb = a.correct ? B.lose || 'pout' : 'smug';
    const f = (p, m) =>
      `<span class="kqch"><span class="chm-${m}">${CH.full(p, m)}</span><b>${p === me ? 'You' : esc(nm(p))}</b></span>`;
    chars = `<div class="kqchars${rv ? '' : ' kqant'}">${stg > 0 ? f(a.by, rv && sr > 0 ? fa : 'happy') : ''}${stg > 1 ? f(other(a.by), rv && sr > 1 ? fb : 'happy') : ''}</div>`;
  }
  return `<div class="kq-env kq2${open ? ' open' : ''}${rv ? ' rv' + (a.correct ? ' win' : '') + (see ? '' : ' shut') : ''}" data-act="clue-acok" data-at="${a.at}"><div class="kq-env-in"><p class="kq-ev-h">${head}</p><p class="kq-sc-line">“${kqLine(g, a.ask)}”</p>
    <div class="kq-envwrap"><div class="kq-env-cards">${sol
      .slice(0, !open ? 0 : so > 0 ? 3 : 1)
      .map(
        (c, j) =>
          `<span class="cflip kqf" style="--d:${(0.1 + j * 0.2).toFixed(2)}s"><span class="cback"><b>?</b></span>${cardHtml(g, c, rv ? (a.ask[j] === c ? ' hit' : ' miss') : '')}</span>`,
      )
      .join('')}</div>
      <div class="kq-envelope"><span class="kq-flap"></span><span class="kq-seal">?</span><em>CONFIDENTIAL</em></div></div>
    <div class="kq-vbox">${rv ? `<p class="kq-verdict ${a.correct ? 'ok' : 'bad'}">${v}</p><p class="kq-vsub">${sub}</p>` : `<p class="kq-wait">${mine ? 'Opening the envelope' : 'The envelope'}<span class="kq-dots"><i></i><i></i><i></i></span></p>`}</div>${chars}${rv ? '<small>Tap to continue</small>' : ''}</div></div>`;
}
function clueHelp() {
  return `<div class="gp-sheet csheet kqsh kqhelp"><h3>How to play Clue</h3><ol>
  <li><b>${(cur() || {}).theme === 'apt' ? 'Solve the mystery.' : 'Solve the murder.'}</b> The suspect, weapon and room are sealed in the envelope in the middle.</li>
  <li><b>Roll and walk.</b> Tap a glowing square, or a room whose door you can reach. Corner rooms have secret passages across the board.</li>
  <li><b>Suggest in a room.</b> Name a suspect and weapon. They’re moved into that room with you.</li>
  <li><b>Disprove.</b> If ${esc(nm(other(me)))} has any of the three cards, ${esc(nm(other(me)))} must show you one in secret. Their phone only offers the cards they really hold, so nothing can be hidden. If they have none, the Witness checks its cards.</li>
  <li><b>Take notes.</b> Your own cards and every card you’re shown get crossed off for you. Tap the cards button to see your hand any time.</li>
  <li><b>Accuse when you’re sure,</b> on your turn while you’re inside a room. You can name any room. Right wins. Wrong puts you out, but you still show cards.</li>
  <li><b>One suggestion per visit.</b> If you get pulled into a room, you can suggest there next turn without rolling.</li></ol>
  <div class="kqwit"><h4>The Witness <span>2-player rule</span></h4>
  <p>Real Clue needs 3 or more players, so the cards are dealt three ways: 6 to you, 6 to ${esc(nm(other(me)))}, and 6 to the Witness, a pretend third player the game runs for you.</p>
  <ul><li>When ${esc(nm(other(me)))} can’t disprove your suggestion, the Witness checks its 6 cards and shows you one. It shows the same card again whenever it can, the way a real player would.</li>
  <li>If the Witness has none either, you’ll see “Nobody could disprove it!” Those cards aren’t in anyone’s hand, so they’re a big clue to what’s in the envelope.</li>
  <li>Cards the Witness shows you cross off in your notes just like the rest, so you can always see what’s left.</li>
  <li>Without the Witness, every card would be in one of your two hands and the case would be solved in a couple of turns.</li></ul></div>
  <div class="row gphf"><button class="btn" data-act="clue-helpx">Got it</button></div></div>`;
}
let KQ_FITT = 0;
let KQ_VPN = 0;
addEventListener(
  'resize',
  () => {
    KQ_VPN++;
  },
  true,
);
if (window.visualViewport)
  visualViewport.addEventListener(
    'resize',
    () => {
      KQ_VPN++;
    },
    true,
  );
function kqFitKey() {
  return 'v' + KQ_VPN;
}
/* the fit styles are still on the nodes (a re-created node has none) */
function kqFit(sc) {
  const key =
    kqFitKey() +
    (sc.querySelector(':scope>.gp-bot')
      ? 'b'
      : '-'); /* the bottom bar is missing on the pick screen: the board area is taller there */
  if (sc.__kqfit === key && sc.style.height && kqFitKeep(sc)) {
    clearTimeout(KQ_FITT);
    KQ_FITT = setTimeout(() => {
      try {
        const c = cur(),
          s2 = document.querySelector('#view .gp-clue');
        if (!c || c.type !== 'clue' || route.screen !== 'game' || !s2 || drag || ui.modal) return;
        if (s2.__kqfit.slice(0, -1) !== kqFitKey() || kqFitNeed(s2)) {
          s2.__kqfit = '';
          render();
        }
      } catch (e) {
        report(e);
      }
    }, 250);
    return;
  }
  gpFit(sc);
  clueFit();
  sc.__kqfit = key;
}
function clueAfter(g) {
  const sc = document.querySelector('#view .gp-clue');
  if (!sc) return;
  kqFit(sc);
  {
    const sm = document.querySelector('#view .bar .drawer>summary');
    if (sm && sm.textContent !== 'Notes') {
      sm.textContent = 'Notes';
      sm.setAttribute('aria-label', 'Cards and notes');
    }
  }
  if (g.status === 'done' && !ui.g.caseShown)
    setTimeout(() => {
      ui.g.caseShown = true;
    }, 2600);
  const scene = kqScene(g);
  /*
   * pawn + weapon motion: compare with the last positions this phone saw. Tokens pulled in by a
   * suggestion wait until its scene is closed, then slide in
   */
  const key = 'gn-clue-tok-' + g.id;
  let prev = ui.g.tokPrev;
  if (!prev) {
    try {
      const v = localStorage.getItem(key);
      if (v) prev = JSON.parse(v);
    } catch (e) {
      report(e);
    }
  }
  const nowTok = { ...g.tok, ...(g.wpn || {}) },
    from = {},
    hold = {},
    keep = {};
  if (prev) {
    Object.keys(nowTok).forEach(id => {
      const a = prev[id],
        b = nowTok[id];
      if (!a || a === b) return;
      const pulled = g.sug && b === g.sug.ask[2] && (id === g.sug.ask[0] || id === g.sug.ask[1]);
      const ptA = a[0] === 'x' ? cellXY(a.slice(1)) : roomMid(+a.slice(1));
      if (pulled && scene) {
        hold[id] = ptA;
        keep[id] = a;
        return;
      }
      let pts = null;
      if (!pulled && id[0] === 's' && !(a[0] === 'r' && b[0] === 'r')) {
        const p = cluePath(a, b);
        if (p && p.length <= 16) pts = p.map(k2 => cellXY(k2));
      }
      if (!pts) {
        pts = [ptA];
      }
      from[id] = pts;
    });
  }
  const store = { ...nowTok, ...keep };
  ui.g.tokPrev = store;
  try {
    localStorage.setItem(key, JSON.stringify(store));
  } catch (e) {
    report(e);
  }
  cluePlace(g, prev ? from : null, hold);
  /* die */
  {
    const LR = g.lastRoll;
    if (LR && LR.at && g.status !== 'done') {
      const lk = 'gn-clue-lr-' + g.id + '-' + me,
        rk = g.id + ':lr:' + LR.at;
      if (kqLS(lk) < LR.at && !KQ_ROLLSEEN.has(rk)) {
        KQ_ROLLSEEN.add(rk);
        kqLS(lk, LR.at);
        const dl = LR.by !== me ? 1200 : 0;
        KQ_ROLL = { key: rk, t0: performance.now(), n: LR.n, d: LR.d, by: LR.by };
        kqDiceSnd(LR.d && LR.d.length);
        KQ_BUSY = Math.max(KQ_BUSY, performance.now() + 1100 + dl);
        setTimeout(() => {
          const c = cur();
          if (c && c.id === g.id && route.screen === 'game') render();
        }, 800);
      }
      if (KQ_ROLL && KQ_ROLL.key === rk) kqTumble(sc);
    } else if (g.status === 'active' && g.phase === 'move' && g.roll) {
      const rk = g.id + ':' + g.turns + ':' + g.roll;
      if (!KQ_ROLLSEEN.has(rk)) {
        KQ_ROLLSEEN.add(rk);
        KQ_ROLL = { key: rk, t0: performance.now(), n: g.roll };
        kqDiceSnd(g.dice === 2 ? 2 : 1);
        KQ_BUSY = Math.max(KQ_BUSY, performance.now() + 1100);
        setTimeout(() => {
          const c = cur();
          if (c && c.id === g.id && route.screen === 'game') render();
        }, 800);
      }
      if (KQ_ROLL && KQ_ROLL.key === rk) kqTumble(sc);
    }
  }
  /* the suggestion scene closes itself after a while */
  clearTimeout(KQ_SCT);
  if (scene && KQ_SC && KQ_SC.at === scene.at) {
    const left = 5200 - (performance.now() - KQ_SC.t0);
    KQ_SCT = setTimeout(
      () => {
        const c = cur();
        if (c && c.id === g.id && kqScene(c)) {
          kqSceneSeen(c, scene.at);
          render();
        }
      },
      Math.max(300, left),
    );
  }
  if (
    g.status === 'active' &&
    !g.pending &&
    g.turn === me &&
    g.phase === 'roll' &&
    !ui.g.cHinted &&
    gpOnce('gn-clue-hint2')
  ) {
    ui.g.cHinted = 1;
    sc.insertAdjacentHTML('beforeend', '<div class="gp-hint">Roll, then tap a glowing square or a room</div>');
    setTimeout(() => {
      const e = sc.querySelector('.gp-hint');
      if (e) e.remove();
    }, 3600);
  }
  if (ui.g.cSent && Date.now() - ui.g.cSent < 900) {
    clearTimeout(ui.g.cT);
    ui.g.cT = setTimeout(() => {
      const c = cur();
      if (c && c.id === g.id) render();
    }, 950);
  }
}
const clueDie = (n, cls = '', g) => {
  const F = g ? kqFaces(g) : [n];
  return F.map((f, i) => `<span class="cdie ${cls}"${i ? '' : ' id="clue-die"'}>${pipsHtml(f)}</span>`).join('');
};
const gnMk = (k, h, i, z) => (window.gnMkX ? window.gnMkX(k, h, i, z) : h);
/* the header drawer is closed almost always: its panels are only brought up to date while it is open */
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d && d.open && d.matches && d.matches('#view .bar details.drawer')) {
      const c = cur();
      if (c && c.type === 'clue' && route.screen === 'game') {
        ui.drawerOpen = true;
        render();
      }
    }
  },
  true,
);
G.clue = {
  morph: true,
  mprep(t, v) {
    const sm = t.querySelector('.bar .drawer>summary');
    if (sm) {
      sm.textContent = 'Notes';
      sm.setAttribute('aria-label', 'Cards and notes');
    }
    const b = t.querySelector('.bar.gbar'),
      lb = v.querySelector(':scope>.bar.gbar');
    if (b && lb && lb.className !== b.className) b.className = lb.className;
  },
  title: 'Clue',
  blurb: 'The classic mansion mystery. Real rules, with the Witness as a third hand.',
  busy: g => performance.now() < KQ_BUSY || !!kqScene(g) || !!kqAccU(g) || !!kqDealU(g),
  modal() {
    const o = ui.opt.clue;
    return `<h2>New game of Clue</h2>
    <div class="field"><span class="lbl">Setting</span>${optChips(
      'clue',
      'theme',
      Object.entries(CLUE_THEMES).map(([k, t]) => [k, t.label]),
      o.theme,
    )}</div>
    <div class="field"><span class="lbl">Dice</span>${optChips(
      'clue',
      'dice',
      [
        ['1', 'One die (classic)'],
        ['2', 'Two dice (faster)'],
      ],
      String(o.dice || '1'),
    )}</div>
    <div class="field"><span class="lbl">Players</span>${optChips(
      'clue',
      'chm',
      [
        ['1', 'Our characters'],
        ['0', 'Classic pawns'],
      ],
      String(o.chm == null ? '1' : o.chm),
    )}</div>
    <div class="panel" style="gap:8px"><h3>Real rules</h3><p class="sub" style="margin:0">You each pick a suspect. The 18 cards are dealt three ways: 6 to you, 6 to ${nm(other(me || 'p1'))}, and 6 to the Witness. Roll and walk the halls, step into a room and suggest who did it and with what. ${nm(other(me || 'p1'))} shows you a card in secret, and if ${nm(other(me || 'p1'))} can’t, the Witness does. Accuse from inside a room when you’re sure. A wrong accusation puts you out.</p></div>
    ${startRow('clue')}`;
  },
  async start(theme, dice) {
    theme = theme || ui.opt.clue.theme;
    dice = +(dice || ui.opt.clue.dice || 1);
    const t = CLUE_THEMES[theme];
    const ids = { s: t.s.map((_, i) => 's' + i), w: t.w.map((_, i) => 'w' + i), r: t.r.map((_, i) => 'r' + i) };
    const sol = { s: shuffle(ids.s)[0], w: shuffle(ids.w)[0], r: shuffle(ids.r)[0] };
    const rest = shuffle([...ids.s, ...ids.w, ...ids.r].filter(c => c !== sol.s && c !== sol.w && c !== sol.r));
    const tok = {};
    ids.s.forEach((s, i) => (tok[s] = SUS_START[i]));
    const rr = shuffle(ids.r),
      wpn = {};
    ids.w.forEach((w, i) => (wpn[w] = rr[i]));
    await create(
      base('clue', {
        v4: true,
        v5: true,
        chm: String(ui.opt.clue.chm == null ? '1' : ui.opt.clue.chm) === '0' ? 0 : 1,
        dice,
        status: 'setup',
        theme,
        cats: { s: t.s, w: t.w, r: t.r },
        sol,
        open: [],
        hands: { p1: rest.slice(0, 6), p2: rest.slice(6, 12), w: rest.slice(12, 18) },
        who: { p1: null, p2: null },
        tok,
        wpn,
        turn: me,
        turns: 0,
        phase: 'roll',
        roll: null,
        pending: null,
        pulled: { p1: 0, p2: 0 },
        log: [],
        notes: { p1: {}, p2: {} },
        out: { p1: 0, p2: 0 },
        accs: [],
        sug: null,
        accusation: null,
      }),
    );
  },
  after: g => clueAfter(g),
  myMove: g => {
    if (g.status === 'setup') return !(g.who && g.who[me]);
    if (g.status !== 'active') return false;
    if (g.pending) return g.pending.by !== me;
    return g.turn === me && !isOut(g, me);
  },
  sub(g) {
    if (g.status === 'setup')
      return g.who && g.who[me] ? `Waiting for ${nameOf(other(me))} to pick` : 'Pick your suspect';
    const o = nameOf(other(me)),
      l = (g.log || [])[0];
    if (g.status === 'done')
      return g.winner ? (g.winner === me ? 'You solved it' : `${o} solved it`) : 'Nobody solved it';
    const a = kqAccU(g);
    if (a && a.by !== me) return `${o} made an accusation`;
    if (g.pending) return g.pending.by === me ? `Waiting for ${o} to show a card` : `${o} asked you to show a card`;
    if (clueUnseen(g)) return l && l.from === 'witness' ? 'The Witness showed you a card' : `${o} showed you a card`;
    if (isOut(g, me)) return `You’re out · ${o} is still playing`;
    if (l) return kqResult(g, l).replace(/<[^>]+>/g, '');
    return `${CLUE_THEMES[g.theme]?.label || ''} · turn ${(g.turns || 0) + 1}`;
  },
  view(g) {
    if (!g.v4)
      return `${head('Clue')}<div class="panel"><h3>Old board</h3><p class="sub" style="margin:0">This mystery was started on the old small board. Start a new one to play on the new board.</p><div class="row"><button class="btn" data-act="clue-again">New mystery</button><button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div></div>`;
    const opp = other(me),
      k = clueKnown(g, me),
      notes = (g.notes && g.notes[me]) || {},
      pick = ui.g.pick || (ui.g.pick = kqPickLoad(g));
    const setup = g.status === 'setup',
      iOut = isOut(g, me),
      myTurn = g.status === 'active' && !g.pending && g.turn === me && !iOut,
      mp = pawnPos(g, me) || 'x0_0';
    const blocked = new Set(Object.values(g.tok).filter(v => v[0] === 'x' && v !== mp));
    const reach = myTurn && g.phase === 'move' && !ui.g.acc ? clueReach(mp, g.roll, blocked) : null;
    const ls = (g.log || [])[0];
    const sent = ui.g.cSent && Date.now() - ui.g.cSent < 900;
    let pill = '',
      bot = '',
      sheet = '';
    const mine = myPawn(g, me),
      mySub = mine ? esc(shortN(g.cats.s[+mine.slice(1)])) : '',
      op = myPawn(g, opp),
      oppSub = op ? esc(shortN(g.cats.s[+op.slice(1)])) : '';
    const scene = kqScene(g),
      acc = kqAccU(g),
      late = '';
    if (acc) kqAccArm(g, acc);
    const accH = !!acc;
    if (setup) {
      const taken = g.who[opp];
      if (g.who[me]) {
        pill = `Waiting for ${nm(opp)} to pick`;
        bot = `<div class="gp-bot"></div>`;
      } else {
        pill = 'Pick your suspect';
        bot = '<div class="gp-bot"></div>';
        sheet = `<div class="gp-sheet csheet kqsh"><h3>Who are you this game?</h3><p class="sub">${taken ? `${nm(opp)} is ${cn(g, taken)}. ` : ''}${cn(g, 's0')} always goes first.</p><div class="cprow big">${g.cats.s
          .map((n, i) => {
            const t = taken === 's' + i;
            return `<button class="cpk2 kqs kqpk${t ? ' dim' : ''}" data-act="clue-pickpawn" data-s="s${i}" ${t ? 'aria-disabled="true"' : ''} aria-label="${esc(n)}${t ? ', taken' : ''}"><i>${(g.theme || 'manor') === 'manor' && (window.GNART || {})['cs_' + i] ? `<span class="kqpor" style="--c:${SUS_COL[i]}"><img src="${GNART['cs_' + i]}" alt="" draggable="false"></span>` : kqPawn(SUS_COL[i])}</i><small>${esc(shortN(n))}</small>${t ? `<em>${nm(opp)}</em>` : ''}</button>`;
          })
          .join('')}</div></div>`;
        sheet = kqPkWrap(g, sheet);
        if (KQ_SWAPID === g.id && kqStage('pk|' + g.id, 1) < 1) sheet = '';
      }
    } else if (g.status === 'done') {
      pill = g.winner
        ? g.winner === me
          ? '<b>You won!</b> You cracked the case'
          : `<b>${esc(nameOf(g.winner))} won!</b> ${nm(g.winner)} cracked the case`
        : '<b>Case unsolved</b> Nobody solved it';
      bot = `<div class="gp-bot"><div class="gp-res"><button class="gp-btn" data-act="clue-case">See the case file</button><button class="gp-x" data-act="clue-again">Play again</button></div></div>`;
      if (ui.g.caseOpen)
        sheet = `<div class="gp-sheet csheet kqsh kqcase"><div class="kqcfh"><h3>The case file</h3><button class="kqx" data-act="clue-casex" aria-label="Close">✕</button></div><div class="cardset${ui.g.caseShown ? '' : ' flipin'}">${[g.sol.s, g.sol.w, g.sol.r].map((c, j) => `<span class="cflip" style="--d:${0.4 + j * 0.5}s"><span class="cback"><b>?</b></span>${cardHtml(g, c)}</span>`).join('')}</div><p class="sub kqcase">${kqLine(g, [g.sol.s, g.sol.w, g.sol.r])}.</p>${(
          g.accs || []
        )
          .filter(a => !a.correct)
          .map(a => `<p class="sub">${a.by === me ? 'You' : nm(a.by)} guessed ${kqLine(g, a.ask)}.</p>`)
          .join(
            '',
          )}<div class="row"><button class="btn" data-act="clue-again">Play again</button><button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div></div>`;
    } else if (g.pending) {
      const ask = kqLine(g, g.pending.ask);
      if (g.pending.by === me) {
        pill = `${nm(opp)} is checking their cards`;
        bot = `<div class="gp-bot"><div class="cwait kq-check">You suggested ${ask}<span class="kq-dots"><i></i><i></i><i></i></span></div></div>`;
      } else {
        const mineC = g.pending.ask.filter(c => g.hands[me].includes(c));
        pill = `Show ${nm(g.pending.by)} a card`;
        bot = `<div class="gp-bot"></div>`;
        sheet = `<div class="gp-sheet csheet kqsh"${late}><h3>Show ${nm(g.pending.by)} one card</h3><p class="sub">“${ask}?” You have ${mineC.length === 1 ? 'one of these' : mineC.length + ' of these'}. Only ${nm(g.pending.by)} sees the card you pick.</p><div class="cardset">${mineC
          .map(c => {
            const before = (g.log || []).some(e => e.from === me && e.card === c);
            return `<button class="cardbtn${before ? ' kqbefore' : ''}" data-act="clue-show" data-c="${c}">${cardHtml(g, c)}${before ? '<em>Shown before</em>' : ''}</button>`;
          })
          .join('')}</div></div>`;
      }
    } else if (iOut) {
      pill = `You’re out. ${nm(opp)} keeps going`;
      bot = `<div class="gp-bot"><div class="cwait">You still show cards when ${nm(opp)} suggests</div></div>`;
    } else if (myTurn && ui.g.acc) {
      const A = ui.g.acc,
        ready = A.s && A.w && A.r;
      pill = 'Accusation';
      bot = '<div class="gp-bot"></div>';
      sheet = `<div class="gp-sheet csheet kqsh acc"><h3>Accuse</h3>${
        ui.g.accSure
          ? `<p class="sub"><b>${cn(g, A.s)}</b>, with the <b>${cn(g, A.w)}</b>, in the <b>${cn(g, A.r)}</b>.</p>${(() => {
              const kn = [A.s, A.w, A.r].filter(c => k[c]);
              return kn.length
                ? `<div class="kqwarn">⚠ You’ve already seen ${kn.map(c => '<b>' + cn(g, c) + '</b>').join(' and ')}, so ${kn.length > 1 ? 'they can’t' : 'it can’t'} be in the envelope. This accusation will lose.</div>`
                : '';
            })()}<p class="sub">You’ll open the envelope. If you’re wrong, you’re out of the game but still show cards.</p><div class="row"><button class="btn ghost" data-act="clue-accback">Back</button><button class="btn danger" data-act="clue-accgo">Open the envelope</button></div>`
          : `<p class="sub">Pick one of each. Cards you’ve seen have a ✓.</p>${(() => {
              const sg = kqStage('as|' + g.id + '|' + (A._t || (A._t = Date.now())), 2);
              return (
                cluePickRow(g, 's', A.s, 'clue-accpick', k) +
                (sg > 0 ? cluePickRow(g, 'w', A.w, 'clue-accpick', k) : '') +
                (sg > 1 ? cluePickRow(g, 'r', A.r, 'clue-accpick', k) : '')
              );
            })()}<div class="row"><button class="btn ghost" data-act="clue-acccancel">Cancel</button><button class="btn danger" data-act="clue-accsure" ${ready ? '' : 'aria-disabled="true"'}>Accuse</button></div>`
      }</div>`;
    } else if (myTurn && g.phase === 'roll') {
      const inRoom = mp[0] === 'r',
        ps = inRoom ? PASSAGE[+mp.slice(1)] : null,
        canStay = inRoom && (!!(g.pulled && g.pulled[me]) || !(g.sugIn && g.sugIn[me] === mp));
      pill =
        inRoom && g.pulled && g.pulled[me]
          ? `Pulled into the ${cn(g, mp)}`
          : inRoom
            ? `In the ${cn(g, mp)}: ${canStay ? 'stay, roll or accuse' : 'roll or accuse'}`
            : isOut(g, opp)
              ? `Your turn: roll (${nm(opp)} is out)`
              : 'Your turn: roll';
      bot = `<div class="gp-bot kqbot n${1 + (ps != null) + !!canStay + inRoom}">${ps != null ? `<button class="gp-btn ghost" data-act="clue-passage">Passage</button>` : ''}${canStay ? '<button class="gp-btn ghost" data-act="clue-stay">Stay</button>' : ''}${inRoom ? '<button class="gp-btn ghost kqacc" data-act="clue-accuse">Accuse</button>' : ''}<button class="gp-btn croll" data-act="clue-roll">${clueDie(5, '', g.dice === 2 ? { dice: 2, rd: [5, 2] } : null)} Roll</button></div>`;
    } else if (myTurn && g.phase === 'move') {
      const any = reach && (reach.cells.size || reach.rooms.size);
      const rolling = kqR0(g) < 780;
      pill = rolling
        ? 'Rolling'
        : any
          ? `Rolled ${g.roll}: tap a glowing ${reach.rooms.size ? 'spot' : 'square'}`
          : 'Blocked in';
      bot = `<div class="gp-bot">${rolling ? '' : clueDie(g.roll, 'big', g)}${any || rolling ? '' : '<button class="gp-btn" data-act="clue-end">End turn</button>'}</div>`;
    } else if (myTurn && g.phase === 'suggest') {
      pill = `In the ${cn(g, mp)}: suggest`;
      bot = '<div class="gp-bot"></div>';
      sheet = `<div class="gp-sheet csheet kqsh"><h3>Suggest in the ${cn(g, mp)}</h3><p class="sub">Who did it, and with what? They’ll be moved in here.</p>${(() => {
        const sg = kqStage('sg|' + g.id + '|' + (g.turns || 0) + '|' + mp, 3);
        return (
          (sg > 1 ? cluePickRow(g, 's', pick.s, 'clue-pick', k) : '') +
          (sg > 2 ? cluePickRow(g, 'w', pick.w, 'clue-pick', k) : '')
        );
      })()}<div class="row">${g.moveFrom && g.moveFrom.pos ? '<button class="btn ghost cundo" data-act="clue-undo" aria-label="Undo move">↶</button>' : ''}<button class="btn ghost" data-act="clue-end">Skip</button><button class="btn cgo" data-act="clue-ask" ${pick.s && pick.w ? '' : 'aria-disabled="true"'}>Suggest</button></div><button class="link cacc" data-act="clue-accuse">Make an accusation instead</button></div>`;
      if (kqStage('sg|' + g.id + '|' + (g.turns || 0) + '|' + mp, 3) < 1) sheet = '';
    } else if (myTurn && g.phase === 'after') {
      pill = ls && ls.by === me ? kqResult(g, ls).replace(/^[^.]* had none\. /, '') : 'Your turn';
      bot = `<div class="gp-bot kqbot"><button class="gp-btn ghost kqacc" data-act="clue-accuse">Accuse</button><button class="gp-btn" data-act="clue-end">End turn</button></div>`;
    } else {
      pill = sent
        ? 'Sent'
        : ls && ls.by === opp && g.status === 'active'
          ? kqResult(g, ls).replace(/^[^.]* had none\. /, '')
          : `${nm(opp)}’s turn`;
      bot = `<div class="gp-bot">${clueDie(1, 'dim', g.dice === 2 ? { dice: 2, rd: g.rd && g.rd.length ? g.rd : [1, 1] } : { rd: [g.roll && g.roll <= 6 ? g.roll : 1] })}</div>`;
    }
    if (accH) {
      pill = acc.by === me ? 'Opening the envelope' : `${nm(acc.by)} opens the envelope`;
      bot = '<div class="gp-bot"></div>';
    }
    const deal = kqDealU(g);
    if (scene || acc || deal) sheet = '';
    if (ui.g.help) sheet = clueHelp();
    const pkx = kqPkHid(g, setup && !g.who[me] && !ui.g.help && !scene && !acc && !deal);
    const hold = c =>
      (g.hands[me] || []).includes(c)
        ? me
        : (g.log || []).some(e => e.by === me && e.card === c)
          ? (g.log || []).find(e => e.by === me && e.card === c).from === 'witness'
            ? 'w'
            : opp
          : null;
    const lack = {};
    const L = (who, c) => {
      (lack[c] = lack[c] || {})[who] = 1;
    };
    (g.log || []).forEach(e => {
      if (e.by === me) {
        if (e.from !== opp && (g.v5 || e.card == null)) e.ask.forEach(c => L(opp, c));
        if (g.v5 && !e.card) e.ask.forEach(c => L('w', c));
      } else if (g.v5 && !e.card) e.ask.forEach(c => L('w', c));
    });
    const wMaybe = {};
    (g.log || []).forEach(e => {
      if (e.by === opp && e.from === 'witness') e.ask.forEach(c => (wMaybe[c] = 1));
    });
    const pad = `<div class="pad kqpad kqsimple"><div class="padtop"><span>Detective notes</span></div><div class="padhead"><span>Find the 3 cards hidden in the envelope. A crossed off card can't be in it. Your own cards and every card you are shown cross off by themselves. Tap a name to cross it off yourself. Tap it again to mark ✓ for your guess.</span></div>${[
      's',
      'w',
      'r',
    ]
      .map(cat => {
        const ids = g.cats[cat].map((_, i) => cat + i);
        const open = ids.filter(id => !k[id] && notes[id] !== 'x');
        return `<div class="padsec"><h4><span>${CAT[cat]}</span><i class="kqleft">${open.length === 1 ? '1 left. Found it!' : open.length + ' left'}</i></h4>${ids
          .map(id => {
            const auto = k[id],
              m = notes[id] || '';
            const lead =
                (open.length === 1 && open[0] === id) || (!auto && !!lack[id] && !!lack[id][opp] && !!lack[id].w),
              h = hold(id);
            const why = auto
              ? h === me
                ? 'your card'
                : h === 'w'
                  ? 'the Witness showed you'
                  : h
                    ? nm(opp) + ' showed you'
                    : 'ruled out'
              : '';
            const cls = lead ? 'lead' : auto || m === 'x' ? 'out' : m === 'c' ? 'chk' : '';
            const mk = lead ? '!' : auto || m === 'x' ? '✕' : m === 'c' ? '✓' : '';
            return `<div class="prow kqrow ${cls}"><button class="kqpm" data-act="clue-note" data-c="${id}" ${auto ? 'disabled' : ''}><span class="nm">${cn(g, id)}${lead ? '<em>must be it</em>' : ''}</span>${why ? `<span class="kqwhy">${why}</span>` : ''}<span class="box">${mk}</span></button></div>`;
          })
          .join('')}</div>`;
      })
      .join('')}</div>`;
    const log =
      (g.log || [])
        .slice(0, 14)
        .map(
          e =>
            `<li class="${e.by}">${e.by === me ? 'You' : nm(e.by)} suggested ${kqLine(g, e.ask)}. ${kqResult(g, e)}.</li>`,
        )
        .join('') +
      (g.accs || [])
        .filter(a => !a.correct)
        .map(
          a => `<li class="${a.by} kqlacc">${a.by === me ? 'You' : nm(a.by)} accused ${kqLine(g, a.ask)}. Wrong.</li>`,
        )
        .join('');
    ui.g._pad = pad;
    ui.g._log = log;
    const rev = !acc && !scene && !deal ? clueUnseen(g) : null;
    const reveal = rev
      ? `<div class="creveal" data-act="clue-revok" data-at="${rev.at}"><div class="crv-in"><p>${rev.from === 'witness' ? 'The Witness shows you' : nm(rev.from) + ' shows you'}</p><span class="cflip one"><span class="cback"><b>?</b></span>${cardHtml(g, rev.card)}</span><p class="kqcap"><b>✓</b>Crossed off in your notes</p><small class="kqtapx">Tap anywhere to close</small></div></div>`
      : '';
    if (ui.g.cards && g.status !== 'setup' && !scene && !acc && !deal) sheet = kqCardsSheet(g, pad, log);
    const over = acc ? kqAccHtml(g, acc) : deal ? kqDealHtml(g) : scene ? kqSceneHtml(g, scene) : reveal;
    if (ui.g.kqTip && Date.now() < ui.g.kqTip.u) pill = '<span class="kqtip">' + esc(ui.g.kqTip.m) + '</span>';
    const top = `<div class="gp-top">${gpAv(me, 'You', mySub, accH ? acc.by === me : myTurn || (g.pending && g.pending.by !== me), mine ? kqAv(g, me, mine) : null)}<div class="gp-pill${accH ? '' : g.status === 'done' ? (g.winner === me ? ' kqwon' : ' kqlost') : (myTurn || (g.pending && g.pending.by !== me) || (setup && !g.who[me])) && !sent ? ' go' : ''}">${pill}</div>${gpAv(opp, nm(opp), isOut(g, opp) && !(accH && acc.by === opp) ? 'out' : oppSub, accH ? acc.by === opp : g.status === 'active' && !g.pending && g.turn === opp, op ? kqAv(g, opp, op) : null)}</div>`;
    const cap = '';
    const kqV = `<div class="gp gp-clue kq">${top}<div class="gp-mid"><div class="cbw">${clueBoard(g, reach)}${clueTokens(accH ? { ...g, status: 'active', pending: null, turn: acc.by, out: { ...(g.out || {}), [acc.by]: 0 } } : g)}</div>${cap}</div>${bot}<button class="gp-c l kqcb" data-act="clue-cards" aria-label="Your cards and notes">${KQ_CARDS_ICO}</button><button class="gp-c r" data-act="clue-help" aria-label="How to play">?</button></div>${pkx}${sheet}${over}`;
    const kqD = `${gnMk('cardsp', `<div class="panel cardsp">${clueShownTo(g)}<span class="lbl">Your cards${mine ? ' · you are ' + cn(g, mine) : ''}</span><div class="cardset">${gnMk('hand', (g.hands[me] || []).map(c => cardHtml(g, c)).join(''), 0, !ui.drawerOpen)}</div>${g.v5 ? '<p class="sub kqwnote"><b>The Witness</b> holds the extra 6 cards and shows one when ' + nm(other(me)) + ' can’t.</p>' : ''}</div>`, 1, !ui.drawerOpen)}${gnMk('pad', pad, 1, !ui.drawerOpen)}${log ? gnMk('logp', `<div class="panel logp"><h3>Case log</h3><ul class="log">${log}</ul></div>`, 1, !ui.drawerOpen) : ''}`;
    return kqHead(kqD) + kqV;
  },
  async act(a, t, g) {
    const upd = (gg, p) => store.update(gg.id, rplc(gg, p, ['sug', 'pending', 'lastRoll', 'moveFrom', 'accusation']));
    try {
      const ae = document.activeElement;
      if (ae && ae !== document.body && ae.blur && ae.closest && ae.closest('#view')) ae.blur();
    } catch (e) {
      report(e);
    }
    {
      const q = KQ_ACT_SND[a];
      if (q) kqFx(q[0], q[1]);
    }
    if (a === 'clue-start') return this.start();
    if (!g) return;
    if (a === 'clue-again') return this.start(g.theme, g.dice);
    if (a === 'clue-help') {
      ui.g.help = true;
      ui.g.cards = false;
      render();
      return;
    }
    if (a === 'clue-cards') {
      ui.g.cards = !ui.g.cards;
      ui.g.help = false;
      render();
      return;
    }
    if (a === 'clue-cardsx') {
      ui.g.cards = false;
      render();
      return;
    }
    if (a === 'clue-tab') {
      ui.g.tab = t.dataset.v;
      render();
      return;
    }
    if (a === 'clue-dealok') {
      kqLS('gn-clue-deal-' + g.id + '-' + me, 1);
      ui.g.dealSeen = 1;
      render();
      return;
    }
    if (a === 'clue-helpx') {
      ui.g.help = false;
      render();
      return;
    }
    if (a === 'clue-case') {
      ui.g.caseOpen = true;
      render();
      return;
    }
    if (a === 'clue-scok') {
      kqSceneSeen(g, +t.dataset.at);
      if (practice) {
        const k2 = 'gn-clue-sc-' + g.id + '-' + other(me);
        kqLS(k2, Math.max(kqLS(k2), +t.dataset.at));
      }
      ui.g.scClosed = Date.now();
      render();
      return;
    }
    if (a === 'clue-acok') {
      const u = kqAccU(g);
      if (u && !kqAccRv(g, u)) {
        try {
          const e = document.querySelector('#view .kq-envelope');
          if (e && e.animate && !GN_RM)
            e.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 170, easing: 'ease-out' });
        } catch (e) {
          report(e);
        }
        return;
      }
      kqAccSeen(g, +t.dataset.at);
      render();
      return;
    }
    if (a === 'clue-revok') {
      clueMarkSeen(g, +t.dataset.at);
      render();
      return;
    }
    if (a === 'clue-pickpawn' && g.status === 'setup' && !g.who[me]) {
      const s = t.dataset.s,
        opp = other(me);
      if (g.who[opp] === s) {
        kqFx('thup', { vol: 0.45 });
        toast('Taken. Pick another suspect');
        return;
      }
      const patch = { who: { [me]: s } };
      if (g.who[opp]) {
        const first = +s.slice(1) < +g.who[opp].slice(1) ? me : opp;
        Object.assign(patch, { status: 'active', turn: first });
      }
      await upd(g, patch);
      if (patch.status) {
        const tm = `${patch.turn === me ? 'You go' : nameOf(opp) + ' goes'} first`;
        setTimeout(() => toast(tm), 650);
      }
      return;
    }
    const myTurn = g.status === 'active' && !g.pending && g.turn === me && !isOut(g, me),
      pw = myPawn(g, me),
      mp = g.tok[pw];
    switch (a) {
      case 'clue-roll':
        if (myTurn && g.phase === 'roll') {
          const d = g.dice === 2 ? [1 + rnd(6), 1 + rnd(6)] : [1 + rnd(6)],
            r = d.reduce((a, b) => a + b, 0),
            at = now();
          if (practice) kqLS('gn-clue-lr-' + g.id + '-' + other(me), at);
          await upd(g, { roll: r, rd: d, phase: 'move', pulled: { [me]: 0 }, lastRoll: { by: me, n: r, d, at } });
        }
        break;
      case 'clue-stay':
        if (
          myTurn &&
          g.phase === 'roll' &&
          mp[0] === 'r' &&
          (!!(g.pulled && g.pulled[me]) || !(g.sugIn && g.sugIn[me] === mp))
        )
          await upd(g, { phase: 'suggest', roll: null, pulled: { [me]: 0 }, moveFrom: { pos: mp, phase: 'roll' } });
        break;
      case 'clue-passage': {
        if (!myTurn || g.phase !== 'roll' || mp[0] !== 'r') break;
        const to = PASSAGE[+mp.slice(1)];
        if (to != null)
          await upd(g, {
            tok: { [pw]: 'r' + to },
            phase: 'suggest',
            roll: null,
            pulled: { [me]: 0 },
            sugIn: { [me]: '' },
            moveFrom: { pos: mp, phase: 'roll' },
          });
        break;
      }
      case 'clue-tap': {
        if (!myTurn || g.phase !== 'move') break;
        const pv = t && t.__pv ? t : null;
        if (!pv && performance.now() - KQ_PVAT < 450) break;
        if (performance.now() < KQ_BUSY - 300) {
          const lx = lastTap.x,
            ly = lastTap.y,
            wait = KQ_BUSY - 300 - performance.now();
          kqFx('tick', { pitch: 0.9, vol: 0.6 });
          try {
            const rp = document.createElement('i');
            rp.className = 'kqrip';
            rp.style.left = lx + 'px';
            rp.style.top = ly + 'px';
            document.body.appendChild(rp);
            setTimeout(() => rp.remove(), 520);
          } catch (e) {
            report(e);
          }
          clearTimeout(KQ_QT);
          KQ_QT = setTimeout(() => {
            const c = cur();
            if (
              c &&
              c.id === g.id &&
              c.status === 'active' &&
              c.phase === 'move' &&
              c.turn === me &&
              route.screen === 'game'
            ) {
              lastTap = { x: lx, y: ly };
              G.clue.act('clue-tap', t, c);
            }
          }, wait + 30);
          break;
        }
        const svg = document.getElementById('clue-svg');
        if (!svg) break;
        const pt = svg.createSVGPoint();
        pt.x = lastTap.x;
        pt.y = lastTap.y;
        const M = svg.getScreenCTM();
        const q = M ? pt.matrixTransform(M.inverse()) : { x: 0, y: 0 };
        const ux = q.x - CPAD,
          uy = q.y - CPAD,
          col = ux / CU,
          row = uy / CU,
          reach = clueReachFor(g);
        const ri = ROOMS.findIndex(Rm => inRect(Math.floor(row), Math.floor(col), Rm));
        const hit = pv ? pv.k : kqHit(reach, row, col);
        if (hit && hit[0] === 'r') return this.act('clue-move', { dataset: { c: hit } }, g);
        if (hit) return this.act('clue-step', { dataset: { c: hit } }, g);
        kqMiss(ri >= 0);
        break;
      }
      case 'clue-move':
        if (myTurn && g.phase === 'move')
          await upd(g, {
            tok: { [pw]: t.dataset.c },
            phase: 'suggest',
            moveFrom: { pos: mp, phase: 'move' },
            sugIn: { [me]: '' },
          });
        break;
      case 'clue-undo': {
        const mf = g.moveFrom;
        if (myTurn && g.phase === 'suggest' && mf && mf.pos) {
          ui.g.pick = {};
          await upd(g, { tok: { [pw]: mf.pos }, phase: mf.phase || 'move', moveFrom: null });
        }
        break;
      }
      case 'clue-step':
        if (myTurn && g.phase === 'move') {
          ui.g.cSent = Date.now();
          await upd(g, { tok: { [pw]: t.dataset.c }, sugIn: { [me]: '' }, ...clueAdvance(g) });
        }
        break;
      case 'clue-pick': {
        const p = ui.g.pick || (ui.g.pick = {});
        p[t.dataset.cat] = p[t.dataset.cat] === t.dataset.c ? undefined : t.dataset.c;
        render();
        break;
      }
      case 'clue-ask': {
        if (!myTurn || g.phase !== 'suggest') break;
        const p = ui.g.pick || {};
        if (!p.s || !p.w) break;
        const room = mp,
          ask = [p.s, p.w, room],
          opp = other(me),
          at = now();
        ui.g.pick = {};
        const patch = {
          tok: { [p.s]: room },
          wpn: { [p.w]: room },
          sug: { by: me, ask, at },
          moveFrom: null,
          sugIn: { [me]: room },
        };
        if (g.who[opp] === p.s && g.tok[p.s] !== room) patch.pulled = { [opp]: 1 };
        const has = ask.filter(c => (g.hands[opp] || []).includes(c));
        if (has.length) {
          patch.pending = { by: me, ask, at };
        } else {
          const wh = ask.filter(c => (g.hands.w || []).includes(c));
          const wsh = new Set(
            (g.log || []).filter(e => e.from === 'witness' && e.by === me && e.card).map(e => e.card),
          );
          const wpf = wh.filter(c => wsh.has(c));
          const card = wh.length ? (wpf.length ? wpf[rnd(wpf.length)] : wh[rnd(wh.length)]) : null;
          Object.assign(patch, {
            phase: 'after',
            log: [{ by: me, from: card ? 'witness' : null, opp, ask, card, at }, ...(g.log || [])].slice(0, 40),
          });
        }
        await upd(g, patch);
        break;
      }
      case 'clue-end':
        if (myTurn && g.phase !== 'roll') {
          ui.g.cSent = Date.now();
          await upd(g, clueAdvance(g));
        }
        break;
      case 'clue-show': {
        const p = g.pending;
        if (!p || p.by === me) break;
        await upd(g, {
          log: [{ by: p.by, from: me, ask: p.ask, card: t.dataset.c, at: now() }, ...(g.log || [])].slice(0, 40),
          pending: null,
          phase: 'after',
        });
        break;
      }
      case 'clue-mark': {
        const id = t.dataset.c,
          k2 = (t.dataset.w === 'w' ? 'w_' : 'k_') + id,
          c = ((g.notes && g.notes[me]) || {})[k2] || '';
        await upd(g, { notes: { [me]: { [k2]: c === '' ? 'y' : c === 'y' ? 'n' : '' } } });
        break;
      }
      case 'clue-note': {
        const id = t.dataset.c,
          c = ((g.notes && g.notes[me]) || {})[id] || '';
        await upd(g, { notes: { [me]: { [id]: c === 'x' ? 'c' : c === 'c' ? '' : 'x' } } });
        break;
      }
      case 'clue-notes': {
        const d = document.querySelector('#view .drawer');
        if (d) {
          d.open = true;
          ui.drawerOpen = true;
          const tgt = d.querySelector('.pad');
          if (tgt) setTimeout(() => tgt.scrollIntoView({ block: 'start' }), 60);
        }
        break;
      }
      case 'clue-accuse':
        if (myTurn && mp[0] !== 'r') {
          kqFx('thup', { vol: 0.45 });
          toast('You can only accuse from inside a room');
          break;
        }
        if (myTurn) {
          ui.g.acc = { r: mp[0] === 'r' ? mp : undefined };
          ui.g.accSure = false;
          render();
        }
        break;
      case 'clue-accpick': {
        const A = ui.g.acc || (ui.g.acc = {});
        A[t.dataset.cat] = A[t.dataset.cat] === t.dataset.c ? undefined : t.dataset.c;
        render();
        break;
      }
      case 'clue-accsure':
        ui.g.accSure = true;
        render();
        break;
      case 'clue-accback':
        ui.g.accSure = false;
        render();
        break;
      case 'clue-acccancel':
        ui.g.acc = null;
        ui.g.accSure = false;
        render();
        break;
      case 'clue-accgo': {
        if (!myTurn) break;
        const A = ui.g.acc || {};
        if (!A.s || !A.w || !A.r) break;
        const ask = [A.s, A.w, A.r];
        const correct = A.s === g.sol.s && A.w === g.sol.w && A.r === g.sol.r;
        ui.g.acc = null;
        ui.g.accSure = false;
        const at = now(),
          accs = [...(g.accs || []), { by: me, ask, correct, at }];
        if (correct) {
          await upd(g, { status: 'done', winner: me, accusation: { by: me, ask, correct }, accs, pending: null });
          break;
        }
        const out = { ...(g.out || {}), [me]: 1 };
        if (P.every(p => out[p]))
          await upd(g, {
            status: 'done',
            winner: null,
            accusation: { by: me, ask, correct: false },
            accs,
            out: { [me]: 1 },
            pending: null,
          });
        else await upd(g, { accs, out: { [me]: 1 }, ...clueAdvance(g, { [me]: 1 }) });
        break;
      }
    }
  },
};
/*
 * hall moves. Only a touch within 1.25 cells of a glowing square (or inside a glowing room) counts.
 * Press-preview: touch down shows where the pawn will go, sliding adjusts, lifting commits, sliding
 * away cancels. Synthetic clicks (no pointer events) still work.
 */
let KQ_PV = null,
  KQ_PVAT = 0;
function kqHit(reach, row, col) {
  const ri = ROOMS.findIndex(Rm => inRect(Math.floor(row), Math.floor(col), Rm));
  if (ri >= 0 && reach.rooms.has(ri)) return 'r' + ri;
  let best = null,
    bd = 1.25;
  reach.cells.forEach(k => {
    const [r, c] = k.split('_').map(Number);
    const d = Math.hypot(r + 0.5 - row, c + 0.5 - col);
    if (d < bd) {
      bd = d;
      best = k;
    }
  });
  return best ? 'x' + best : null;
}
function kqMiss(room) {
  kqFx('tok', { pitch: 0.6, vol: 0.3 });
  try {
    const rp = document.createElement('i');
    rp.className = 'kqrip kqmiss';
    rp.style.left = lastTap.x + 'px';
    rp.style.top = lastTap.y + 'px';
    document.body.appendChild(rp);
    setTimeout(() => rp.remove(), 420);
    const L = document.querySelector('#clue-svg .kqlitg');
    if (L && L.animate && !GN_RM)
      L.animate([{ opacity: 1 }, { opacity: 0.3, offset: 0.4 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' });
  } catch (e) {
    report(e);
  }
  if (room) toast('That room is too far this turn');
}
function kqPvClear() {
  const e = document.querySelector('#view .cbw>.kqpv');
  if (e) e.remove();
}
/* drawn on the next frame: a quick tap commits before any preview work is done, a held finger sees it within one frame */
function kqPvDraw() {
  const P = KQ_PV;
  if (!P || P.rq) return;
  P.rq = requestAnimationFrame(() => {
    P.rq = 0;
    if (KQ_PV === P) kqPvPaint();
  });
}
function kqPvPaint(...args) {
  return throughSteps(kqPvPaint, plainKqPvPaint, args);
}
function plainKqPvPaint() {
  const P = KQ_PV,
    svg = document.getElementById('clue-svg');
  if (!svg) return;
  if (!P || !P.k) {
    kqPvClear();
    if (P) P.shown = null;
    return;
  }
  const bw = svg.parentNode;
  let el = bw.querySelector(':scope>.kqpv');
  if (P.shown === P.k && el) return;
  if (P.shown !== P.k) kqFx('tick', { pitch: 1.3, vol: 0.3 });
  P.shown = P.k;
  const col = PCOL[me];
  let h = '';
  if (P.k[0] === 'r') {
    const R = ROOMS[+P.k.slice(1)],
      x = CPAD + R.c * CU,
      y = CPAD + R.r * CU;
    h = `<rect class="kqpvr" x="${x + 1.5}" y="${y + 1.5}" width="${R.w * CU - 3}" height="${R.h * CU - 3}" rx="2" style="stroke:${col}"/>`;
  } else {
    const [x, y] = cellXY(P.k.slice(1)),
      up = y > 40,
      py = up ? y - 26 : y + 26;
    const isy = (1 / ((KQ_KS && KQ_KS.sy) || 1)).toFixed(4);
    h = `<g transform="translate(${x},${y}) scale(1,${isy}) translate(${-x},${-y})"><circle class="kqpvo" cx="${x}" cy="${y}" r="11.5" style="stroke:${col}"/><rect class="kqpvc" x="${x - 6}" y="${y - 6}" width="12" height="12" rx="3" style="fill:${col}"/></g><g transform="translate(${x},${py}) scale(1,${isy})"><g class="kqpvp"><path d="M0 ${up ? 17 : -17}L-6.5 ${up ? 7 : -7}H6.5Z" fill="#fff"/><circle r="11" fill="#fff"/><circle r="8.4" style="fill:${col}"/><circle cx="-2.8" cy="-3" r="2.5" fill="#fff" opacity=".6"/></g></g>`;
  }
  /* drawn in its own layer above the pawns (the pin must not hide behind one); gnkeep: the diff render leaves it alone */
  if (!el) {
    el = document.createElement('div');
    el.className = 'kqpv gnkeep';
    bw.appendChild(el);
  }
  el.innerHTML = `<svg viewBox="0 0 ${BC * CU + CPAD * 2} ${BR * CU + CPAD * 2}" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`;
}
function kqPvMove(e) {
  const P = KQ_PV,
    pt = P.svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const q = pt.matrixTransform(P.inv);
  P.k = kqHit(P.reach, (q.y - CPAD) / CU, (q.x - CPAD) / CU);
  kqPvDraw();
}
document.addEventListener(
  'pointerdown',
  e => {
    try {
      if (KQ_PV) {
        KQ_PV = null;
        kqPvClear();
        return;
      } /* a second finger: pinch, not a move */
      const svg = e.target && e.target.closest && e.target.closest('#clue-svg[data-act="clue-tap"]');
      if (!svg || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const g = cur();
      if (
        !g ||
        g.type !== 'clue' ||
        route.screen !== 'game' ||
        g.status !== 'active' ||
        g.pending ||
        g.turn !== me ||
        g.phase !== 'move' ||
        isOut(g, me)
      )
        return;
      if (performance.now() < KQ_BUSY - 300 || !svg.querySelector('.clit,.croom'))
        return; /* die still rolling: the tap is buffered by the click path */
      const M = svg.getScreenCTM();
      if (!M) return;
      KQ_PV = {
        pid: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        inv: M.inverse(),
        svg,
        reach: clueReachFor(g),
        gid: g.id,
        k: null,
        shown: null,
      };
      kqPvMove(e);
    } catch (_) {
      KQ_PV = null;
    }
  },
  true,
);
document.addEventListener(
  'pointermove',
  e => {
    const P = KQ_PV;
    if (!P || e.pointerId !== P.pid) return;
    try {
      if (Math.hypot(e.clientX - P.sx, e.clientY - P.sy) > 8 && bzZ(P.gid).s > 1) {
        KQ_PV = null;
        kqPvClear();
        return;
      } /* zoomed in: a drag pans the board */
      kqPvMove(e);
    } catch (_) {
      KQ_PV = null;
    }
  },
  true,
);
const kqPvUp = (e, cancel) => {
  const P = KQ_PV;
  if (!P || e.pointerId !== P.pid) return;
  KQ_PV = null;
  kqPvClear();
  if (cancel) return;
  const g = cur();
  if (!g || g.id !== P.gid || route.screen !== 'game') return;
  KQ_PVAT = performance.now();
  window.__bzAct = KQ_PVAT;
  lastTap = { x: e.clientX, y: e.clientY };
  try {
    G.clue.act('clue-tap', { __pv: 1, k: P.k, dataset: {} }, g);
  } catch (e) {
    report(e);
  }
};
document.addEventListener('pointerup', e => kqPvUp(e, false), true);
document.addEventListener('pointercancel', e => kqPvUp(e, true), true);
/* the pick sheet is hidden (not removed) by the render that follows a pick, and removed when idle */
let KQ_PK = null,
  KQ_PKT = 0;
const KQ_PKP = '<div class="gp-sheet csheet kqsh">';
function kqPkWrap(g, sheet) {
  if (sheet.slice(0, KQ_PKP.length) !== KQ_PKP || sheet.slice(-6) !== '</div>') return sheet;
  const inner = sheet.slice(KQ_PKP.length, -6);
  KQ_PK = { id: g.id, me: me, inner: inner, gone: 0 };
  clearTimeout(KQ_PKT);
  return KQ_PKP + gnMk('pks', inner) + '</div>';
}
function kqPkHid(g, shown) {
  const K = KQ_PK;
  if (!K || K.gone || K.id !== g.id || K.me !== me || shown) return '';
  if (!(g.status === 'setup' && !g.who[me])) kqPkSweep();
  return '<div class="gp-sheet csheet kqsh kqpkx" aria-hidden="true">' + gnMk('pks', K.inner) + '</div>';
}
/* the header drawer (cards, notes, case log) is part of the view's own markup, where layoutGame used to put it */
function kqHead(dr) {
  const hd = head('Clue').replace(/<span class="herepill"[^>]*>[\s\S]*?<\/span>/, '');
  let i = hd.indexOf('<button class="pill ');
  if (i < 0) i = hd.lastIndexOf('</div>');
  if (i < 0) return hd + dr;
  return (
    hd.slice(0, i) +
    '<details class="drawer"' +
    (ui.drawerOpen ? ' open=""' : '') +
    '><summary aria-label="Cards and notes">Notes</summary><div class="dbody"><div class="dgrab"></div>' +
    dr +
    '</div></details>' +
    hd.slice(i)
  );
}
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d && !d.open && d.matches && d.matches('#view .bar details.drawer')) {
      const c = cur();
      if (c && c.type === 'clue' && route.screen === 'game') ui.drawerOpen = false;
    }
  },
  true,
);
function kqPkSweep() {
  clearTimeout(KQ_PKT);
  KQ_PKT = setTimeout(() => {
    const K = KQ_PK;
    if (!K || K.gone) return;
    const g = cur(),
      tn = performance.now();
    if (g && g.id === K.id && K.me === me && route.screen === 'game' && g.type === 'clue') {
      if (g.status === 'setup' && !g.who[me]) return;
      if (tn < KQ_BUSY + 250 || tn - KQ_TAPAT < 600 || drag || document.hidden) {
        kqPkSweep();
        return;
      }
      const e = document.querySelector('#view>.gp-sheet.kqpkx');
      if (e) e.remove();
    }
    K.gone = 1;
  }, 650);
}
/* lay out hidden copies of the sheets once, so their first real appearance does not drop a frame */
let KQ_WFOR = '',
  KQ_WQ = [],
  KQ_WT = 0,
  KQ_TAPAT = 0;
document.addEventListener(
  'pointerdown',
  () => {
    KQ_TAPAT = performance.now();
    if (KQ_WQ.length) {
      KQ_WQ = [];
      clearTimeout(KQ_WT);
      const x = document.getElementById('kqwarm');
      if (x) x.remove();
    }
  },
  true,
);
function kqWarmJobs(...args) {
  return throughSteps(kqWarmJobs, plainKqWarmJobs, args);
}
function plainKqWarmJobs(g) {
  const cs = c => cardHtml(g, c),
    tabOf = v => g2 => {
      const t = ui.g.tab;
      ui.g.tab = v;
      try {
        return kqCardsSheet(g2, ui.g._pad || '', ui.g._log || '');
      } finally {
        ui.g.tab = t;
      }
    };
  return [
    g2 => (g2.status === 'setup' && g2.hands && g2.hands[me] ? kqDealHtml(g2) : ''),
    g2 =>
      `<div class="gp-sheet csheet kqsh"><h3>Suggest in the Hall</h3><p class="sub">Who did it, and with what? They’ll be moved in here.</p>${cluePickRow(g2, 's', null, 'clue-pick', {})}</div>`,
    g2 =>
      `<div class="gp-sheet csheet kqsh">${cluePickRow(g2, 'w', null, 'clue-pick', {})}<div class="row"><button class="btn ghost cundo">↶</button><button class="btn ghost">Skip</button><button class="btn cgo">Suggest</button></div><button class="link cacc">Make an accusation instead</button></div>`,
    g2 => {
      const o = KQ_SC;
      KQ_SC = { at: -7, g: g2.id, t0: performance.now() - 9000 };
      try {
        return kqSceneHtml(g2, { by: me, ask: ['s0', 'w0', 'r0'], at: -7 });
      } finally {
        KQ_SC = o;
      }
    },
    g2 =>
      `<div class="creveal"><div class="crv-in"><p>The Witness shows you</p><span class="cflip one"><span class="cback"><b>?</b></span>${cs('s1')}</span><p class="kqcap"><b>✓</b>Crossed off in your notes</p><small class="kqtapx">Tap anywhere to close</small></div></div><div class="gp-sheet csheet kqsh"><h3>Show ${nm(other(me))} one card</h3><p class="sub">“${kqLine(g2, ['s0', 'w0', 'r0'])}?” You have one of these.</p><div class="cardset"><button class="cardbtn kqbefore">${cs('w1')}<em>Shown before</em></button></div></div>`,
    tabOf('cards'),
    tabOf('notes'),
    tabOf('log'),
    () => clueHelp(),
    g2 =>
      `<div class="gp-sheet csheet kqsh acc"><h3>Accuse</h3><p class="sub">Pick one of each. Cards you’ve seen have a ✓.</p>${cluePickRow(g2, 'r', null, 'clue-accpick', {})}<div class="kqwarn">⚠ You’ve already seen <b>${cn(g2, 's0')}</b>, so it can’t be in the envelope. This accusation will lose.</div><div class="row"><button class="btn ghost">Cancel</button><button class="btn danger">Accuse</button></div></div>`,
    g2 => {
      const o = KQ_ACS;
      KQ_ACS = -7;
      try {
        return kqAccHtml(g2, { by: other(me), ask: ['s0', 'w0', 'r0'], correct: false, at: -7 });
      } finally {
        KQ_ACS = o;
      }
    },
  ];
}
/*
 * pieces of the board as they will look in later states, painted once ahead of time (see kqWarmStep).
 * The real view builds them from a made-up copy of the game (own id, so no stage counter, roll timer
 * or seen-flag of the real game is touched).
 */
function kqPwView(g, patch, drop) {
  const sv = Object.assign({}, ui.g),
    pk = KQ_PK,
    g2 = Object.assign({}, g, { id: g.id + '~w' }, patch),
    rk = g2.id + ':' + g2.turns + ':' + g2.roll;
  let h = '';
  try {
    KQ_ROLLSEEN.add(rk);
    ui.g.dealSeen = 1;
    ui.g.help = false;
    ui.g.cards = false;
    ui.g.acc = null;
    ui.g.caseOpen = false;
    ui.g.cSent = 0;
    h = String(G.clue.view(g2) || '');
  } catch (e) {
    h = '';
    window.__kqpwErr = String((e && e.stack) || e);
  }
  KQ_ROLLSEEN.delete(rk);
  for (const k of Object.keys(ui.g)) if (!(k in sv)) delete ui.g[k];
  Object.assign(ui.g, sv);
  KQ_PK = pk;
  const a = h.indexOf('<div class="gp gp-clue kq">');
  if (a < 0) return '';
  let z = h.indexOf('<div class="panel cardsp">', a);
  if (z < 0) z = h.length;
  h = h.slice(a, z).replace(/<image [^>]*>/g, '');
  if (drop) {
    const t = document.createElement('template');
    t.innerHTML = h;
    if (typeof drop === 'function') drop(t.content);
    else t.content.querySelectorAll(drop).forEach(e => e.remove());
    h = t.innerHTML;
  }
  return h;
}
function kqPwJobs(g) {
  const opp = other(me),
    free = i => ['s0', 's1', 's2', 's3', 's4', 's5'].filter(x => x !== i)[0];
  const ms = (g.who && g.who[me]) || free(g.who && g.who[opp]),
    os = (g.who && g.who[opp]) || free(ms);
  const base = () => ({
    status: 'active',
    winner: null,
    pending: null,
    sug: null,
    accusation: null,
    who: { [me]: ms, [opp]: os },
    turn: me,
    turns: 6,
    phase: 'roll',
    roll: null,
    lastRoll: null,
    moveFrom: null,
    pulled: { p1: 0, p2: 0 },
    out: { p1: 0, p2: 0 },
  });
  return [
    g2 =>
      g2.status === 'setup' && !(g2.who && g2.who[me])
        ? kqPwView(g2, { who: Object.assign({}, g2.who, { [me]: ms }) }, 'svg.cb')
        : '',
    g2 =>
      kqPwView(
        g2,
        Object.assign(base(), { tok: Object.assign({}, g2.tok, { [ms]: 'r0' }), pulled: { [me]: 1, [opp]: 0 } }),
        '.gp-mid',
      ),
    g2 =>
      kqPwView(
        g2,
        Object.assign(base(), {
          phase: 'move',
          roll: 9,
          tok: Object.assign({}, g2.tok, { [ms]: SUS_START[+ms.slice(1)] }),
        }),
        f => {
          f.querySelectorAll('.ctoks').forEach(e => e.remove());
          const sv = f.querySelector('svg.cb');
          if (sv)
            [...sv.children].forEach(c => {
              if (!c.matches('.kqlitg,rect')) c.remove();
            });
        },
      ),
    g2 => kqPwView(g2, Object.assign(base(), { turn: opp }), '.gp-mid'),
    g2 => kqPwView(g2, Object.assign(base(), { status: 'done', winner: me }), '.gp-mid'),
    /* the first focus change of a page costs 12-14 ms at 4x (it was paid inside the first tap): do one here */
    g2 => {
      setTimeout(() => {
        try {
          const b = document.querySelector('#kqwarm button');
          if (b && document.activeElement === document.body) {
            b.focus({ preventScroll: true });
            b.blur();
          }
        } catch (e) {
          report(e);
        }
      }, 0);
      return '<button class="btn">.</button>';
    },
    /*
     * the first sound of a page builds the audio context and its first nodes (21 ms at 4x inside the
     * first tap of a phone that opened the game from a link): build them here, silent, nothing is
     * connected or started
     */
    g2 => {
      try {
        if (!GN_SND.muted) {
          const C = window.AudioContext || window.webkitAudioContext;
          if (C) {
            const A = window.__gnAC || (window.__gnAC = new C());
            A.createGain();
            A.createOscillator();
            A.createBufferSource();
            A.createBiquadFilter();
            A.createBuffer(1, 256, A.sampleRate);
          }
        }
      } catch (e) {
        report(e);
      }
      return '';
    },
  ];
}
function kqWarm(g) {
  if (!g || g.status === 'done' || !me) return;
  const k = g.id;
  if (KQ_WFOR === k) return;
  KQ_WFOR = k;
  {
    const W = kqWarmJobs(g),
      Q = kqPwJobs(g);
    KQ_WQ =
      W.length === 11
        ? [Q[5], Q[6], Q[0], W[0], Q[1], Q[2], W[1], W[2], W[3], W[4], Q[3], W[9], W[10], W[5], W[6], W[7], W[8], Q[4]]
        : Q.concat(W);
  }
  clearTimeout(KQ_WT);
  KQ_WT = setTimeout(kqWarmStep, 800);
}
setTimeout(() => {
  const a1 = G.clue.after;
  G.clue.after = g => {
    a1(g);
    try {
      kqWarm(g);
    } catch (e) {
      report(e);
    }
  };
}, 0);
document.addEventListener(
  'scroll',
  e => {
    const t = e.target;
    if (t && t.classList && t.classList.contains('kqcards') && ui && ui.g)
      ui.g._shY = [ui.g.tab || 'cards', t.scrollTop];
  },
  true,
);
setTimeout(() => {
  const a0 = G.clue.after;
  G.clue.after = g => {
    a0(g);
    const sh = document.querySelector('.gp-sheet.kqcards'),
      y = ui.g._shY;
    if (sh && y && y[0] === (ui.g.tab || 'cards')) sh.scrollTop = y[1];
  };
}, 0);
setTimeout(() => {
  const prev = window.__resHold;
  window.__resHold = g =>
    g && g.type === 'clue' ? !!kqAccU(g) || !!kqScene(g) || performance.now() < KQ_BUSY : prev ? prev(g) : false;
}, 0);
/*
 * practice mode (all games): a ⇄ tap right after the automatic handoff would flip back to the side
 * you just left; ignore it and cancel any pending handoff
 */
let bfxMe = null,
  bfxAutoAt = 0,
  bfxSwAt = 0;
setInterval(() => {
  if (me !== bfxMe) {
    if (bfxMe && Date.now() - bfxSwAt > 400) bfxAutoAt = Date.now();
    bfxMe = me;
  }
}, 120);
document.addEventListener(
  'click',
  e => {
    const t = e.target && e.target.closest && e.target.closest('[data-act="switch"]');
    if (!t || !practice) return;
    if (Date.now() - bfxAutoAt < 1500) {
      e.stopPropagation();
      e.preventDefault();
      toast('Already switched to ' + nameOf(me));
      return;
    }
    bfxSwAt = Date.now();
    clearTimeout(pracT);
  },
  true,
);
