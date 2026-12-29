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
const BOARD_ROWS = 25,
  BOARD_COLUMNS = 24,
  CELL_UNIT = 10,
  BOARD_PADDING = 7;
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
  ...Array.from({ length: BOARD_COLUMNS }, (_, c) => '24_' + c).filter(k => k !== '24_9' && k !== '24_14'),
]);
const isInRoom = (r, c, R) => r >= R.r && r < R.r + R.h && c >= R.c && c < R.c + R.w;
const HALL = [];
for (let r = 0; r < BOARD_ROWS; r++)
  for (let c = 0; c < BOARD_COLUMNS; c++)
    HALL[r * BOARD_COLUMNS + c] =
      !ROOMS.some(R => isInRoom(r, c, R)) && !isInRoom(r, c, CENTER) && !CLUE_VOID.has(r + '_' + c);
const DOORS = {};
ROOMS.forEach((room, i) =>
  room.doors.forEach(([r, c]) => {
    (DOORS[r + '_' + c] = DOORS[r + '_' + c] || []).push(i);
  }),
);
/*
 * squares you can land on with an exact count; rooms count as reached when a door is within the roll;
 * other pawns block squares
 */
function clueReach(pos, roll, blocked) {
  return roomsInReach(pos, roll, blocked);
}
function clueReachFor(game) {
  const mp = pawnPos(game, me);
  const blocked = new Set(Object.values(game.tok).filter(v => v[0] === 'x' && v !== mp));
  return clueReach(mp, game.roll, blocked);
}
let lastTap = { x: 0, y: 0 };
document.addEventListener(
  'click',
  event => {
    lastTap = { x: event.clientX, y: event.clientY };
  },
  true,
);
const CAT = { s: 'Suspects', w: 'Weapons', r: 'Rooms' },
  CAT1 = { s: 'Suspect', w: 'Weapon', r: 'Room' };
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const cn = (game, id) => esc(game.cats[id[0]][+id.slice(1)]);
const suspectShortName = n => String(n).replace(/^(Miss|Ms\.|Mrs\.|Mr\.|The|Colonel|Professor) /, '');
const myPawn = (game, p) => game.who && game.who[p];
const pawnPos = (game, p) => game.tok[myPawn(game, p)];
const isOut = (game, p) => !!(game.out && game.out[p]);
/* every card this player has seen: their hand plus anything shown to them (by the other player or the Witness) */
function clueKnown(game, p) {
  const k = {};
  (game.hands[p] || []).forEach(c => (k[c] = 'Yours'));
  (game.log || []).forEach(e => {
    if (e.by === p && e.card) k[e.card] = 'Shown';
  });
  return k;
}
/* shown-card reveal: stays until this player taps it (per game, per player, per phone) */
const clueSceneStore = (k, v) => {
  if (v === undefined) return +(Saved.get(k) || 0);
  Saved.set(k, String(v));
  return 0;
};
function clueSeenAt(game) {
  const v = clueSceneStore('gn-clue-rev-' + game.id + '-' + me);
  return Math.max(v, ui.g.revSeen || 0);
}
function clueMarkSeen(game, at) {
  ui.g.revSeen = Math.max(ui.g.revSeen || 0, at);
  clueSceneStore(
    'gn-clue-rev-' + game.id + '-' + me,
    Math.max(at, clueSceneStore('gn-clue-rev-' + game.id + '-' + me)),
  );
}
function clueUnseen(game) {
  if (!game || !game.log) return null;
  const e = game.log.find(x => x.by === me && x.card);
  if (!e) return null;
  return e.at > clueSeenAt(game) ? e : null;
}
/* suggestion scene + accusation envelope: each plays once per phone */
function clueScene(game) {
  const suggestion = game && game.sug;
  if (!suggestion || !suggestion.at) return null;
  if (Math.max(clueSceneStore('gn-clue-sc-' + game.id + '-' + me), ui.g.scSeen || 0) >= suggestion.at) return null;
  return suggestion;
}
function clueSceneSeen(game, at) {
  ui.g.scSeen = at;
  clueSceneStore('gn-clue-sc-' + game.id + '-' + me, at);
}
function clueAccuseOpen(game) {
  const a = game && game.accs && game.accs[game.accs.length - 1];
  if (!a) return null;
  if (Math.max(clueSceneStore('gn-clue-ac-' + game.id + '-' + me), ui.g.acSeen || 0) >= a.at) return null;
  return a;
}
function clueAccuseSeen(game, at) {
  ui.g.acSeen = at;
  clueSceneStore('gn-clue-ac-' + game.id + '-' + me, at);
}
/* next turn: skips a player who made a wrong accusation */
function clueAdvance(game, outAdd) {
  const o = Object.assign({}, game.out || {}, outAdd || {});
  let nx = other(game.turn);
  if (o[nx]) nx = game.turn;
  return { turn: nx, turns: (game.turns || 0) + 1, pending: null, phase: 'roll', roll: null, moveFrom: null };
}
