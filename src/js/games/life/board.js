/* world: 400 wide, 900 high, start at the bottom, retire at the top; a long life has two more bends of 242 */
const LIFE_WIDTH = 400,
  LIFE_BEND = 242;
const LIFE_ROAD_FIRST = [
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
];
const LIFE_ROAD_BEND = [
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
];
const LIFE_ROAD_LAST = [
  [64, 190],
  [150, 176],
  [240, 180],
  [320, 166],
  [362, 128],
  [350, 84],
  [300, 62],
  [230, 60],
];
let LIFE_HEIGHT,
  LIFE_START,
  LIFE_OFFICE,
  LIFE_COLLEGE_ROAD,
  LIFE_CAREER_ROAD,
  LIFE_MAIN,
  LIFE_COLLEGE_STEP,
  LIFE_MAIN_STEP,
  LIFE_POS;
function lifeLayRoad(count) {
  const bends = count > 80 ? 2 : 0,
    down = bends * LIFE_BEND,
    lower = (points, by) => points.map(([x, y]) => [x, y + by]);
  LIFE_HEIGHT = 900 + down;
  LIFE_START = [44, 858 + down, 0];
  LIFE_OFFICE = [150, 800 + down, 0];
  LIFE_COLLEGE_ROAD = curvePath(
    lower(
      [
        [44, 858],
        [100, 872],
        [190, 874],
        [280, 866],
        [340, 846],
        [372, 808],
      ],
      down,
    ),
  );
  LIFE_CAREER_ROAD = curvePath(
    lower(
      [
        [150, 800],
        [260, 792],
        [372, 808],
      ],
      down,
    ),
  );
  const main = lower(LIFE_ROAD_FIRST, down);
  for (let k = bends; k >= 0; k--) main.push(...lower(LIFE_ROAD_BEND, k * LIFE_BEND));
  LIFE_MAIN = curvePath([...main, ...LIFE_ROAD_LAST]);
  LIFE_COLLEGE_STEP = (LIFE_COLLEGE_ROAD.L - 20) / 10;
  LIFE_MAIN_STEP = (LIFE_MAIN.L - 28) / (count - 10);
  LIFE_POS = Array.from({ length: count }, (_, i) =>
    i < 10 ? LIFE_COLLEGE_ROAD.at(16 + i * LIFE_COLLEGE_STEP) : LIFE_MAIN.at(18 + (i - 10) * LIFE_MAIN_STEP),
  );
}
lifeLayRoad(80);
const lifePosition = i => (i == null || i < 0 ? LIFE_START : LIFE_POS[Math.max(0, Math.min(LIFE_POS.length - 1, i))]);
/* a drive along the middle of the road: how far each space is, and where the car stands after any distance */
function lifeRoute(from, spaces) {
  const parts = [],
    marks = [0];
  let road =
      from.pos === 9 && from.path === 'career'
        ? LIFE_CAREER_ROAD
        : from.pos != null && from.pos > 9
          ? LIFE_MAIN
          : LIFE_COLLEGE_ROAD,
    at =
      road === LIFE_CAREER_ROAD || from.pos == null || from.pos < 0
        ? 0
        : from.pos < 10
          ? 16 + from.pos * LIFE_COLLEGE_STEP
          : 18 + (from.pos - 10) * LIFE_MAIN_STEP,
    length = 0;
  const go = to => {
    parts.push({ road, from: at, start: length });
    length += Math.max(0, to - at);
    at = to;
  };
  spaces.forEach(i => {
    if (i > 9 && road !== LIFE_MAIN) {
      go(road.L);
      road = LIFE_MAIN;
      at = 0;
    }
    go(i < 10 ? 16 + i * LIFE_COLLEGE_STEP : 18 + (i - 10) * LIFE_MAIN_STEP);
    marks.push(length);
  });
  const point = d => {
    let k = parts.length - 1;
    while (k > 0 && parts[k].start > d) k--;
    return parts[k].road.at(parts[k].from + Math.max(0, d) - parts[k].start);
  };
  return {
    length,
    marks,
    place(d) {
      const [x, y] = point(d),
        back = point(Math.max(0, d - 7)),
        ahead = point(Math.min(length, d + 7));
      return [x, y, Math.atan2(ahead[1] - back[1], ahead[0] - back[0])];
    },
  };
}
/* part of the way from one direction to another, the short way round */
const lifeTurnTo = (from, to, part) => {
  const by = ((((to - from) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return from + by * Math.min(1, part);
};
/* a car gets going, rolls and brakes: how much of the way is done after this part of the time */
function lifeDriveEase(time) {
  const start = 0.14,
    brake = 0.26,
    top = 1 / (1 - start / 2 - brake / 2);
  if (time < start) return (top * time * time) / (2 * start);
  if (time < 1 - brake) return top * (time - start / 2);
  const left = 1 - time;
  return 1 - (top * left * left) / (2 * brake);
}
const lifeCarPosition = v =>
  v.pos == null ? LIFE_START : v.pos === 9 && v.path === 'career' ? LIFE_OFFICE : lifePosition(v.pos);
const LIFE_WHEEL_COLORS = [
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
const LIFE_ICON = {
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
const LIFE_SHORT = {
  'Computer Designer': 'Designer',
  'Police Officer': 'Police',
  'Hair Stylist': 'Stylist',
  'Pro Athlete': 'Athlete',
  Veterinarian: 'Vet',
  Salesperson: 'Sales',
  Journalist: 'Reporter',
};
const lifeMoney = k => (k < 0 ? '−' : '') + '$' + (Math.abs(k) * 1000).toLocaleString('en-US');
window.lifeMoney = lifeMoney;
/* the short way, on a space */
const lifeThousands = k => `$${k}K`;
const MAP_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>';
/* the board, drawn once */
/* distance to the nearest road, on a 6-unit grid (cheap scatter checks), worked out when the board is first drawn */
let lifeRoads = null;
const lifeRoadShape = (x, y) => (lifeRoads = lifeRoads || lifeMeasureRoads())(x, y);
function lifeMeasureRoads() {
  const S = 6,
    cw = Math.ceil(LIFE_WIDTH / S) + 1,
    ch = Math.ceil(LIFE_HEIGHT / S) + 1,
    D = new Float32Array(cw * ch).fill(999);
  for (const P of [LIFE_MAIN, LIFE_COLLEGE_ROAD, LIFE_CAREER_ROAD])
    for (const [px, py] of P.pts) {
      const x0 = Math.max(0, Math.floor((px - 72) / S)),
        x1 = Math.min(cw - 1, Math.ceil((px + 72) / S)),
        y0 = Math.max(0, Math.floor((py - 72) / S)),
        y1 = Math.min(ch - 1, Math.ceil((py + 72) / S));
      for (let gy = y0; gy <= y1; gy++)
        for (let gx = x0; gx <= x1; gx++) {
          const distance = Math.hypot(gx * S - px, gy * S - py),
            k = gy * cw + gx;
          if (distance < D[k]) D[k] = distance;
        }
    }
  return (x, y) => {
    const gx = Math.round(x / S),
      gy = Math.round(y / S);
    if (gx < 0 || gy < 0 || gx >= cw || gy >= ch) return 999;
    return D[gy * cw + gx];
  };
}
const lifeRandom = (
  s => () =>
    (s = (s * 16807) % 2147483647) / 2147483647
)(11);
const LIFE_PLACED = [];
function lifeFree(x, y, r, road, h) {
  if (x < r * 0.6 || x > LIFE_WIDTH - r * 0.6 || y < 52 + r || y > LIFE_HEIGHT - 6) return false;
  if (lifeRoadShape(x, y) < r + (road || 25)) return false;
  if (h && (lifeRoadShape(x, y - h) < 22 || lifeRoadShape(x, y - h * 0.55) < r + 18 || y - h < 46)) return false;
  return LIFE_PLACED.every(([px, py, pr]) => Math.hypot(px - x, py - y) > pr + r + 3);
}
function lifeNear(x, y, r, road, h) {
  for (let d = 24; d <= 150; d += 5)
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2 + d * 0.37,
        px = x + Math.cos(a) * d,
        py = y + Math.sin(a) * d;
      if (lifeFree(px, py, r, road, h)) return [px, py];
    }
  return null;
}
/* room for a wide thing: the nearest place to (x, y) where its whole picture stays off the road and the signs */
function lifeRoom(x, y, w, h) {
  const fits = (cx, cy) => {
    if (cx < w / 2 + 2 || cx > LIFE_WIDTH - w / 2 - 2 || cy - h < 66 || cy > LIFE_HEIGHT - 8) return false;
    for (let dy = -h; dy <= 4; dy += 8)
      for (let dx = -w / 2; dx <= w / 2; dx += 8) if (lifeRoadShape(cx + dx, cy + dy) < 25) return false;
    return LIFE_PLACED.every(([px, py, pr]) => Math.abs(px - cx) > w / 2 + pr || py + pr < cy - h || py - pr > cy + 4);
  };
  let best = null;
  for (let cy = 70; cy < LIFE_HEIGHT; cy += 4)
    for (let cx = w / 2; cx <= LIFE_WIDTH - w / 2; cx += 6) {
      const far = Math.abs(cy - y) + Math.abs(cx - x) * 0.3;
      if ((!best || far < best[2]) && fits(cx, cy)) best = [cx, cy, far];
    }
  return best;
}
const lifeFixed = n => n.toFixed(1);
/* props: origin at the base centre, drawn upright (3/4 view), each with a soft ground shadow */
const lifeShadow = (w, h) => `<ellipse cx="2" cy="1" rx="${w}" ry="${h}" fill="#1E5A1A" opacity=".28"/>`;
const LIFE_PROP = {
  tree: (s, c) =>
    `${lifeShadow(9 * s, 3.4 * s)}<rect x="${-1.4 * s}" y="${-8 * s}" width="${2.8 * s}" height="${8 * s}" rx="${1 * s}" fill="#7A4A26"/><circle cy="${-13 * s}" r="${7.6 * s}" fill="${c || '#2E9A3E'}"/><circle cx="${-3.6 * s}" cy="${-10.6 * s}" r="${5.2 * s}" fill="${c || '#2E9A3E'}"/><circle cx="${3.8 * s}" cy="${-11 * s}" r="${5.4 * s}" fill="${c || '#2E9A3E'}"/><circle cx="${-2.4 * s}" cy="${-16 * s}" r="${3.6 * s}" fill="#fff" opacity=".22"/>`,
  pine: s =>
    `${lifeShadow(7 * s, 2.8 * s)}<rect x="${-1.2 * s}" y="${-5 * s}" width="${2.4 * s}" height="${5 * s}" fill="#6B3F1F"/><path d="M0 ${-27 * s}L${7.5 * s} ${-11 * s}H${-7.5 * s}Z" fill="#1F7A3A"/><path d="M0 ${-21 * s}L${9 * s} ${-4.5 * s}H${-9 * s}Z" fill="#228A40"/><path d="M0 ${-27 * s}L${-7.5 * s} ${-11 * s}H${-2 * s}Z" fill="#fff" opacity=".14"/>`,
  bush: s =>
    `${lifeShadow(8 * s, 2.6 * s)}<circle cx="${-4 * s}" cy="${-3.4 * s}" r="${4 * s}" fill="#3FAE47"/><circle cx="${3.6 * s}" cy="${-3.6 * s}" r="${4.4 * s}" fill="#3FAE47"/><circle cy="${-6 * s}" r="${4.6 * s}" fill="#4DBF52"/><circle cx="${-3 * s}" cy="${-7 * s}" r="1.1" fill="#FF6B9A"/><circle cx="${3 * s}" cy="${-5 * s}" r="1.1" fill="#FFE14A"/>`,
  house: (s, c) =>
    `${lifeShadow(11 * s, 3.4 * s)}<rect x="${-9 * s}" y="${-11 * s}" width="${18 * s}" height="${11 * s}" fill="#FFF6E2"/><rect x="${-9 * s}" y="${-11 * s}" width="${18 * s}" height="${11 * s}" fill="none" stroke="#C9B48A" stroke-width=".6"/><path d="M${-11 * s} ${-10.5 * s}L0 ${-20 * s}L${11 * s} ${-10.5 * s}Z" fill="${c}"/><path d="M0 ${-20 * s}L${11 * s} ${-10.5 * s}H${4 * s}Z" fill="#000" opacity=".12"/><rect x="${-2 * s}" y="${-6.4 * s}" width="${4 * s}" height="${6.4 * s}" fill="#8A4E2A"/><rect x="${-7 * s}" y="${-8.6 * s}" width="${3.4 * s}" height="${3 * s}" fill="#9FD8FF"/><rect x="${3.6 * s}" y="${-8.6 * s}" width="${3.4 * s}" height="${3 * s}" fill="#9FD8FF"/>`,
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
const LIFE_BUILDINGS = {
  college: () =>
    `${lifeShadow(30, 5)}<rect x="-26" y="-26" width="52" height="26" fill="#C8553D"/><path d="M-26-26h52v3h-52z" fill="#A9402D"/>${[-20, -12, -4, 4, 12, 20].map(x => `<rect x="${x - 2}" y="-20" width="4" height="6" fill="#FFE9A8"/>`).join('')}<path d="M-14-26L0-37L14-26Z" fill="#F4EEDD"/><rect x="-14" y="-26" width="28" height="26" fill="#F4EEDD"/>${[-11, -5.5, 0, 5.5, 11].map(x => `<rect x="${x - 1.4}" y="-24" width="2.8" height="22" fill="#fff"/><rect x="${x - 1.4}" y="-24" width="1" height="22" fill="#D9D0B8"/>`).join('')}<rect x="-15" y="-2" width="30" height="2" fill="#D9D0B8"/><circle cy="-31" r="2.4" fill="#C8553D"/><path d="M0-44V-37" stroke="#555" stroke-width=".8"/><path d="M0-44l7 2-7 2z" fill="#2A6BDB"/>`,
  office: () =>
    `${lifeShadow(16, 4)}<rect x="-12" y="-58" width="24" height="58" fill="#5C8FD6"/><rect x="2" y="-58" width="10" height="58" fill="#3F6FB8"/>${Array.from({ length: 9 }, (_, r) => [-9, -4, 4, 8].map(x => `<rect x="${x}" y="${-54 + r * 6}" width="3" height="3.4" fill="#CFE8FF" opacity="${x > 0 ? 0.6 : 0.9}"/>`).join('')).join('')}<rect x="-14" y="-60" width="28" height="3" fill="#2E4F86"/><rect x="-4" y="-6" width="8" height="6" fill="#2E4F86"/>`,
  chapel: () =>
    `${lifeShadow(18, 4)}<rect x="-15" y="-20" width="30" height="20" fill="#fff"/><path d="M-17-19L0-31L17-19Z" fill="#E36A8C"/><rect x="-5" y="-44" width="10" height="20" fill="#fff"/><path d="M-6-44L0-56L6-44Z" fill="#E36A8C"/><circle cy="-37" r="2.4" fill="#F7C51E"/><path d="M-4-10a4 4 0 0 1 8 0v10h-8z" fill="#8A4E2A"/><path d="M-12-14h5v4h-5zM7-14h5v4h-5z" fill="#BFE6FF"/><path d="M0 -62c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z" fill="#FF4F7B"/>`,
  villa: () =>
    `${lifeShadow(30, 5)}<rect x="-26" y="-22" width="52" height="22" fill="#FFF3D6"/><path d="M-29-21L-14-32H14L29-21Z" fill="#E8833A"/><rect x="-22" y="-16" width="8" height="7" fill="#9FD8FF"/><rect x="14" y="-16" width="8" height="7" fill="#9FD8FF"/><rect x="-6" y="-14" width="12" height="14" fill="#8A4E2A"/><rect x="-26" y="-2" width="52" height="2" fill="#E0C9A0"/>`,
  palm: () =>
    `<ellipse cx="3" cy="1" rx="9" ry="2.6" fill="#1E5A1A" opacity=".25"/><path d="M0 0Q-2-12 2-24" stroke="#9A6B3E" stroke-width="2.6" fill="none"/><path d="M2-24q-10-4-14 3M2-24q10-4 14 3M2-24q-6-8-13-7M2-24q6-8 13-7M2-24q0-8 1-11" stroke="#2EA84F" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
};
/* the space tile: colored, bevelled, white edge; label printed upright */
const LIFE_ICONS = {
  pay: '<rect x="-6.4" y="-4" width="12.8" height="8" rx="1.2" fill="#E9FBE6" stroke="#176B32" stroke-width=".7"/><circle r="2.3" fill="none" stroke="#176B32" stroke-width=".8"/><path d="M-4.8-2.4v4.8M4.8-2.4v4.8" stroke="#176B32" stroke-width=".6"/>',
  coin: '<circle r="4.6" fill="#FFE14A" stroke="#A86A00" stroke-width=".8"/><circle r="3" fill="none" stroke="#E0A400" stroke-width=".6"/><text y="1.9" text-anchor="middle" font-size="5" font-weight="900" fill="#A86A00" font-family="Nunito,sans-serif">$</text>',
  bill: '<rect x="-6" y="-4" width="12" height="8" rx="1.2" fill="#fff" stroke="#9A3412" stroke-width=".7"/><path d="M-4-1.4h8M-4 .6h5M-4 2.2h6" stroke="#F0A070" stroke-width=".6"/>',
  tile: '<rect x="-5.6" y="-4.4" width="11.2" height="8.8" rx="1.6" fill="#FFD43B" stroke="#9A6A00" stroke-width=".7"/><path d="M-3.6-1.2h7.2M-3.6 1.4h4.4" stroke="#9A6A00" stroke-width=".8" stroke-linecap="round"/>',
  baby: '<circle cx="-2.6" cy="-.6" r="2.3" fill="#FF7DB8" stroke="#9A2950" stroke-width=".5"/><rect x="-3.8" y="1.4" width="2.4" height="3" rx=".8" fill="#FF7DB8"/><circle cx="2.8" cy="-.6" r="2.3" fill="#5C9BFF" stroke="#1E4F9A" stroke-width=".5"/><rect x="1.6" y="1.4" width="2.4" height="3" rx=".8" fill="#5C9BFF"/>',
  stop: '<path d="M-2.4-6h4.8L6-2.4v4.8L2.4 6h-4.8L-6 2.4v-4.8z" fill="#fff"/><path d="M-1.9-4.8h3.8L4.8-1.9v3.8L1.9 4.8h-3.8L-4.8 1.9v-3.8z" fill="#E0243A"/>',
};
/* party, spin again, dream trip, kids, stock market */
const LIFE_COLORS = {
  E: '#F06FA8',
  Q: '#F06FA8',
  C: '#D6409F',
  '+': '#7B3FE4',
  O: '#0E9AA7',
  Y: '#F06FA8',
  S: '#3F51C7',
};
function lifeSquare(item, i) {
  if (lifeIsWizard()) return lifeSchoolSpace(i);
  const square = LIFE_SPACES[item];
  const [x, y, a] = lifePosition(i),
    deg = ((a * 180) / Math.PI).toFixed(1),
    stop = lifeIsStop(square);
  const c = stop
    ? '#E5322B'
    : square.t === 'P'
      ? '#27A85A'
      : square.t === 'L'
        ? '#2F86DE'
        : square.t === '$' && square.amt > 0
          ? '#F7C531'
          : square.t === '$' || square.t === 'J' || square.t === 'D' || square.t === 'A'
            ? '#F28A2E'
            : square.t === 'N'
              ? '#2F86DE'
              : square.t === 'F' || square.t === 'K'
                ? '#8E44C9'
                : LIFE_COLORS[square.t]
                  ? LIFE_COLORS[square.t]
                  : '#F06FA8';
  let ico = stop
    ? LIFE_ICONS.stop
    : square.t === 'P'
      ? LIFE_ICONS.pay
      : square.t === '$'
        ? square.amt > 0
          ? LIFE_ICONS.coin
          : LIFE_ICONS.bill
        : square.t === 'L'
          ? LIFE_ICONS.tile
          : square.t === 'B' || square.t === 'T'
            ? LIFE_ICONS.baby
            : '';
  const emo = {
    J: LIFE_ICON[square.job] || '💼',
    D: '🧾',
    A: square.ins === 'car' ? '🚗' : '🏚️',
    F: '📦',
    K: '🏍️',
    N: '🌙',
  }[square.t];
  if (emo)
    ico = `<text y="4" text-anchor="middle" font-size="11" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${emo}</text>`;
  const face = lifeFace(item);
  if (face) ico = `<g transform="translate(-6.6,-8) scale(.41)">${lifeShape(item)}</g>`;
  const lab = stop
    ? { G: 'GRADUATE', M: 'MARRY', H: 'HOUSE', X: 'NEW JOB', V: 'VACATION', R: 'RETIRE' }[square.t]
    : square.t === 'P'
      ? 'PAY DAY'
      : square.t === '$'
        ? (square.amt > 0 ? '+' : '−') + lifeThousands(Math.abs(square.amt))
        : square.t === 'J' || square.t === 'A'
          ? '−' + lifeThousands(square.amt)
          : square.t === 'D'
            ? 'TAXES'
            : square.t === 'F'
              ? 'FIRED'
              : square.t === 'K'
                ? 'CRISIS'
                : square.t === 'N'
                  ? 'SCHOOL'
                  : face && face[1]
                    ? face[1]
                    : square.t === 'T'
                      ? 'TWINS'
                      : 'BABY';
  const ink = square.t === '$' && square.amt > 0 ? '#6B4300' : '#fff';
  const shield =
    square.t === 'A'
      ? `<g transform="translate(9,-9)"><path d="M0-4.2L3.6-2.8V.4C3.6 2.6 1.8 4 0 4.6-1.8 4-3.6 2.6-3.6.4V-2.8Z" fill="#fff"/><path d="M0-3L2.5-2V.3C2.5 1.8 1.3 2.8 0 3.3-1.3 2.8-2.5 1.8-2.5.3V-2Z" fill="#2F86DE"/></g>`
      : '';
  return `<g transform="translate(${lifeFixed(x)},${lifeFixed(y)}) rotate(${deg})"><rect x="-15" y="-15" width="30" height="30" rx="4" fill="${c}"/><rect x="-15" y="-15" width="30" height="30" rx="4" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1"/><rect x="-13" y="-13" width="26" height="8" rx="3" fill="#fff" opacity=".18"/><g transform="rotate(${-deg})"><g transform="translate(0,-4) scale(1.15)">${ico}</g>${shield}<text y="10" text-anchor="middle" font-size="${lab.length > 7 ? 5.4 : lab.length > 6 ? 6.2 : lab.length > 5 ? 6.9 : 7.6}" font-weight="900" fill="${ink}" font-family="Nunito,sans-serif" letter-spacing=".2">${lab}</text></g></g>`;
}
/* a STOP sign on a post beside the stop space, with a little banner; at wizard school a cloth banner */
function lifeStopSign(i, lab) {
  const [x, y, a] = lifePosition(i);
  let best = null,
    bd = -1;
  for (const sg of [1, -1]) {
    /* below the road it stands farther off, so that the sign doesn't cover the space */
    const side = Math.sin(a + Math.PI / 2) * sg,
      away = side > 0.8 ? 58 : 34,
      nx = x + Math.cos(a + Math.PI / 2) * away * sg,
      ny = y + side * away;
    const d = lifeRoadShape(nx, ny);
    if (d > bd && nx > 24 && nx < LIFE_WIDTH - 24) {
      bd = d;
      best = [nx, ny];
    }
  }
  const [sx, sy] = best;
  const wide = Math.max(44, lab.length * 4.3 + 8);
  LIFE_PLACED.push([sx, sy - 8, 16]);
  if (lifeIsWizard()) return `<g transform="translate(${lifeFixed(sx)},${lifeFixed(sy)})">${lifeBanner(lab)}</g>`;
  return `<g transform="translate(${lifeFixed(sx)},${lifeFixed(sy)})"><ellipse cx="1.5" cy="1" rx="6" ry="2" fill="#1E5A1A" opacity=".3"/><rect x="-1" y="-20" width="2" height="20" fill="#9AA0AA"/><g transform="translate(0,-25)"><path d="M-4.6-11h9.2L11-4.6v9.2L4.6 11h-9.2L-11 4.6v-9.2z" fill="#fff"/><path d="M-4-9.6h8L9.6-4v8L4 9.6h-8L-9.6 4v-8z" fill="#E0243A"/><text y="2.4" text-anchor="middle" font-size="6.2" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">STOP</text></g><g transform="translate(0,6)"><rect x="${-wide / 2}" y="-5.6" width="${wide}" height="11.2" rx="5.6" fill="#1B2A44"/><text y="2.2" text-anchor="middle" font-size="5.6" font-weight="900" fill="#FFD60A" font-family="Nunito,sans-serif" letter-spacing=".4">${lab}</text></g></g>`;
}
/* a signpost at a fixed spot */
const lifeSign = (x, y, lab, c, ink) => {
  LIFE_PLACED.push([x, y - 12, 18]);
  const w = lab.length * 4.6 + 12;
  return `<g transform="translate(${x},${y})"><ellipse cx="1.5" cy="1" rx="5" ry="1.8" fill="#1E5A1A" opacity=".3"/><rect x="-1.1" y="-14" width="2.2" height="14" fill="#7A4A26"/><rect x="${-w / 2}" y="-25" width="${w}" height="12" rx="3" fill="${c}"/><rect x="${-w / 2}" y="-25" width="${w}" height="12" rx="3" fill="none" stroke="#000" stroke-opacity=".2"/><text y="-16.6" text-anchor="middle" font-size="7" font-weight="900" fill="${ink || '#fff'}" font-family="Nunito,sans-serif" letter-spacing=".4">${lab}</text></g>`;
};
function lifeBuildBoard() {
  LIFE_PLACED.length = 0;
  let background = '',
    props = [],
    top = '';
  /* ground: grass with soft hills */
  const night = lifeIsWizard();
  background += night
    ? LIFE_MAGIC_DEFS +
      lifeMagicGround('lifeNight', 0, 0, LIFE_WIDTH, LIFE_HEIGHT) +
      lifeMagicMeadow(LIFE_WIDTH, LIFE_HEIGHT, lifeRandom)
    : `<rect width="${LIFE_WIDTH}" height="${LIFE_HEIGHT}" fill="${lifeLand().grass}"/>`;
  const size = LIFE_HEIGHT / 900; // a long life has more land to fill
  for (let k = 0; !night && k < 26 * size; k++) {
    const x = lifeRandom() * LIFE_WIDTH,
      y = 60 + lifeRandom() * (LIFE_HEIGHT - 60),
      r = 30 + lifeRandom() * 60;
    background += `<ellipse cx="${lifeFixed(x)}" cy="${lifeFixed(y)}" rx="${lifeFixed(r)}" ry="${lifeFixed(r * 0.55)}" fill="${lifeRandom() < 0.5 ? lifeLand().hill : lifeLand().dip}"/>`;
  }
  for (let k = 0; k < (night ? 50 : 160) * size; k++) {
    const x = lifeRandom() * LIFE_WIDTH,
      y = 60 + lifeRandom() * (LIFE_HEIGHT - 60);
    background += `<path d="M${lifeFixed(x)} ${lifeFixed(y)}l1.2-3 1.2 3" stroke="${lifeLand().tuft}" stroke-width=".9" fill="none"/>`;
  }
  /* the sea and beach at the top (retirement coast) */
  background += `<path d="M0 0H${LIFE_WIDTH}V46Q360 58 330 40T250 36 170 28 90 40 0 32Z" fill="${lifeLand().sand}"/><path d="M0 0H${LIFE_WIDTH}V34Q360 46 330 28T250 24 170 16 90 28 0 20Z" fill="${lifeLand().sea}"/>${night ? '' : '<path d="M0 28Q90 22 170 12" stroke="#fff" stroke-width="1.4" opacity=".55" fill="none"/>'}`;
  /* road beds: shadow, white curb, cream plastic */
  const road = (p, w) =>
    night
      ? lifeMagicRoad(p, w)
      : `<path d="${p.d}" stroke="${lifeLand().roadShadow}" stroke-opacity=".3" stroke-width="${w + 10}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,4)"/><path d="${p.d}" stroke="${lifeLand().curb}" stroke-width="${w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p.d}" stroke="${lifeLand().road}" stroke-width="${w + 2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  let roads = (night ? '' : road(LIFE_CAREER_ROAD, 22)) + road(LIFE_COLLEGE_ROAD, 34) + road(LIFE_MAIN, 34);
  for (let s = 14; !night && s < LIFE_CAREER_ROAD.L - 8; s += 17) {
    const [x, y, a] = LIFE_CAREER_ROAD.at(s);
    roads += `<path d="M-3-4.4L2 0L-3 4.4" transform="translate(${lifeFixed(x)},${lifeFixed(y)}) rotate(${lifeFixed((a * 180) / Math.PI)})" stroke="#D9479C" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
  }
  roads += `<g transform="translate(${LIFE_START[0]},${LIFE_START[1]})"><circle r="15" fill="#fff"/><circle r="12" fill="#27A85A"/><path d="M-5-6v12M-5-6h9l-2 3 2 3h-9" stroke="#fff" stroke-width="1.6" fill="#fff" stroke-linejoin="round"/></g>`;
  if (night) roads += lifeRoadDust(LIFE_COLLEGE_ROAD, 34, lifeRandom) + lifeRoadDust(LIFE_MAIN, 34, lifeRandom);
  roads += '<!--spaces-->';
  if (night) roads += lifeSchoolYears(lifePosition);
  /* landmarks first (they get the best spots), then stops and gates */
  const land = (place, i, r, h, dx, dy) => {
    const k = lifeLookFor(place);
    const [x, y] = lifePosition(i);
    const at = lifeNear(x + (dx || 0), y + (dy || 0), r, 22, h);
    if (!at) return;
    LIFE_PLACED.push([at[0], at[1] - r * 0.7, r]);
    props.push([
      at[1],
      `<g transform="translate(${lifeFixed(at[0])},${lifeFixed(at[1])})">${(LIFE_WIZARD_BUILDINGS[k] || LIFE_BUILDINGS[k])()}</g>`,
    ]);
  };
  LIFE_PLACED.push([LIFE_START[0], LIFE_START[1], night ? 32 : 20]);
  const stopAt = type => LIFE_ON_ROAD.findIndex(square => square.t === type);
  const signs = night
    ? LIFE_ON_ROAD.flatMap((square, i) => (square.t === 'S' ? [[i, LIFE_SCHOOL_STOPS[square.number]]] : []))
    : Object.entries({
        G: 'GRADUATE',
        M: 'GET MARRIED',
        H: 'BUY A HOUSE',
        X: 'NEW START',
        V: 'VACATION HOME',
        R: 'RETIRE',
      }).map(([type, sign]) => [stopAt(type), sign]);
  top += signs
    .filter(([i]) => i >= 0)
    .map(([i, sign]) => lifeStopSign(i, sign))
    .join('');
  top += lifeSign(24, LIFE_HEIGHT - 58, 'START', '#27A85A');
  if (!night) {
    top += lifeSign(98, LIFE_HEIGHT - 52, 'COLLEGE ↓', '#2F86DE');
    top += lifeSign(196, LIFE_HEIGHT - 58, 'CAREER ↑', '#D9479C');
  }
  if (night)
    for (const [place, x, part] of LIFE_MAGIC_MAP) {
      const look = LIFE_MAGIC_PLACES[place],
        at = lifeRoom(x, LIFE_HEIGHT * part, look.w, look.h);
      if (!at) continue;
      for (let dx = -look.w / 2 + 14; dx <= look.w / 2 - 14; dx += 14)
        for (let dy = 8; dy < look.h; dy += 18) LIFE_PLACED.push([at[0] + dx, at[1] - dy, 13]);
      const where = `<g transform="translate(${lifeFixed(at[0])},${lifeFixed(at[1])})">`;
      background += `${where}${look.flat()}</g>`;
      props.push([at[1], `${where}${look.svg()}</g>`]);
    }
  else land('college', 4, 30, 44, 0, -40);
  if (!night) {
    land('office', 10, 16, 60, -60, -20);
    land('chapel', stopAt('M'), 18, 62, 0, -30);
    land('villa', LIFE_ON_ROAD.length - 4, 30, 34, 0, 30);
  }
  if (stopAt('X') > 0) land('office', stopAt('X'), 16, 46, 0, -20);
  if (stopAt('V') > 0) land('villa', stopAt('V'), 30, 34, 0, -30);
  /* a neighbourhood around the house stop */
  if (!night) {
    const [hx, hy] = lifePosition(stopAt('H'));
    const cols = lifeLand().houses;
    for (let k = 0; k < 4; k++) {
      const at = lifeNear(hx + (k - 1.5) * 26, hy - 34, 12, 22, 22);
      if (at) {
        LIFE_PLACED.push([at[0], at[1] - 8, 12]);
        props.push([
          at[1],
          `<g transform="translate(${lifeFixed(at[0])},${lifeFixed(at[1])})">${lifeProp('house', 1.05, cols[k])}</g>`,
        ]);
      }
    }
  }
  /* palms on the beach */
  for (const px of [40, 120, 210, 300, 370]) {
    const at = [px + lifeRandom() * 20 - 10, 58 + lifeRandom() * 8];
    if (lifeFree(at[0], at[1], 8, 22)) {
      LIFE_PLACED.push([at[0], at[1] - 8, 8]);
      props.push([
        at[1],
        `<g transform="translate(${lifeFixed(at[0])},${lifeFixed(at[1])})">${(LIFE_WIZARD_BUILDINGS[lifeLookFor('palm')] || LIFE_BUILDINGS.palm)()}</g>`,
      ]);
    }
  }
  /* scatter: mountains and ponds in the big gaps, then houses, trees, bushes, flowers */
  const scatter = (many, r, mk, tries, h) => {
    const n = Math.round(many * size);
    for (let k = 0, t = 0; k < n && t < (tries * size || n * 40); t++) {
      const x = lifeRandom() * LIFE_WIDTH,
        y = 70 + lifeRandom() * (LIFE_HEIGHT - 70);
      if (!lifeFree(x, y, r, 0, h)) continue;
      LIFE_PLACED.push([x, y - r * 0.6, r]);
      props.push([y, `<g transform="translate(${lifeFixed(x)},${lifeFixed(y)})">${mk()}</g>`]);
      k++;
    }
  };
  scatter(night ? 1 : 3, 30, () => lifeProp('mount', 0.9 + lifeRandom() * 0.3), 400, 36);
  scatter(night ? 2 : 4, night ? 29 : 24, () => lifeProp('pond', 0.9 + lifeRandom() * 0.25), 400);
  const hc = lifeLand().houses;
  scatter(9, 12, () => lifeProp('house', 0.9 + lifeRandom() * 0.2, hc[Math.floor(lifeRandom() * hc.length)]), 400, 22);
  const tc = lifeLand().trees;
  scatter(
    46,
    9,
    () =>
      lifeRandom() < (night ? 0.6 : 0.35)
        ? lifeProp('pine', 0.85 + lifeRandom() * 0.3)
        : lifeProp('tree', 0.8 + lifeRandom() * 0.35, tc[Math.floor(lifeRandom() * tc.length)]),
    2400,
    26,
  );
  scatter(night ? 6 : 30, 7, () => lifeProp('bush', 0.8 + lifeRandom() * 0.3), 2000);
  if (night) {
    scatter(1, 17, LIFE_MAGIC_THINGS.portal, 400, 34);
    scatter(8, 7, LIFE_MAGIC_THINGS.lantern, 800, 24);
    scatter(18, 6, lifeCandle, 1500, 26);
  }
  scatter(night ? 30 : 50, 4, () => lifeProp('flowers', 1), 3000);
  props.sort((a, b) => a[0] - b[0]);
  const all = background + roads + props.map(prop => prop[1]).join('') + top;
  return night ? lifeOutdoorDrawing(all) : all;
}
/* a house or a bush, or what stands in its place in this land */
const lifeProp = (kind, s, c) => (LIFE_WIZARD_BUILDINGS[lifeLookFor(kind)] || LIFE_PROP[kind])(s, c);
/* the drawn lands without their spaces, each drawn once */
const LIFE_STATIC = {};
/* the kinds of spaces on the road of the game on the screen */
let LIFE_ON_ROAD = LIFE_SPACES.slice(0, 80);
/* before anything of a game is worked out or drawn: its length and its land */
function lifeUse(game) {
  const count = lifeCount(game);
  lifeTheme = game.theme === 'wizard' ? 'wizard' : null;
  if (count !== LIFE_POS.length) {
    lifeLayRoad(count);
    lifeRoads = null;
    Object.keys(LIFE_PARK).forEach(i => delete LIFE_PARK[i]);
  }
  LIFE_ON_ROAD = Array.from({ length: count }, (_, i) => lifeSpace(game, i));
}
/* the drawing with this game's spaces on the road */
function lifeDrawn(game) {
  const key = (lifeTheme || 'town') + lifeCount(game),
    land = LIFE_STATIC[key] || (LIFE_STATIC[key] = lifeBuildBoard());
  return land.replace('<!--spaces-->', () =>
    Array.from({ length: lifeCount(game) }, (_, i) => lifeSquare(lifeItem(game, i), i)).join(''),
  );
}
