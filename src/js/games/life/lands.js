/* The colors and buildings of the two lands */
/* what stands beside the road: the same places with other drawings */
const LIFE_LANDS = {
  town: {
    grass: '#7CC657',
    hill: '#86CE60',
    dip: '#72BC4E',
    tuft: '#5FA83F',
    sand: '#F3DFA2',
    sea: '#43A8EC',
    roadShadow: '#2D5A1F',
    curb: '#FFFFFF',
    road: '#EADFC3',
    trees: ['#2E9A3E', '#3BAA48', '#278A36', '#4DB34A'],
    houses: ['#E5322B', '#2F86DE', '#8E44C9', '#F28A2E', '#27A85A', '#D9479C'],
    looks: {},
  },
  wizard: {
    grass: '#4E8A4C',
    hill: '#A5EBC0',
    dip: '#2C5A34',
    tuft: '#6C8BE0',
    sand: '#D8C79A',
    sea: '#2F5E86',
    roadShadow: '#1C1450',
    curb: '#FFE08A',
    road: '#4A35A8',
    trees: ['#4E8A3E', '#6A9A45', '#C98A3A', '#B5622F', '#3F7D48'],
    houses: ['#4F6076', '#8F4A38', '#6E5A40', '#5E6E48', '#A0623C', '#54607A'],
    looks: {
      house: 'tower',
      bush: 'mushroom',
      college: 'castle',
      office: 'shop',
      chapel: 'owlery',
      villa: 'cloudCastle',
      palm: 'lantern',
      tree: 'blossomTree',
      pine: 'moonFir',
      mount: 'crystals',
      pond: 'moonPool',
      flowers: 'shiningFlowers',
    },
  },
};
const lifeLand = () => LIFE_LANDS[lifeTheme || 'town'];
const lifeLookFor = kind => lifeLand().looks[kind] || kind;
const lifeRoof = (x, y, w, h, c) =>
  `<path d="M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z" fill="${c}"/><path d="M${x} ${y - h}L${x + w} ${y}H${x + w * 0.35}Z" fill="#000" opacity=".16"/>`;
const lifeWindow = (x, y, w = 3, h = 4) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="${w / 2}" fill="#FFD76A"/>`;
const lifeWall = (x, y, w, h, c) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w * 0.16}" y="${y - h}" width="${w * 0.34}" height="${h}" fill="#000" opacity=".1"/>`;
const LIFE_WIZARD_BUILDINGS = {
  tower: (s, c) =>
    `${lifeShadow(11 * s, 3.4 * s)}<g transform="scale(${s})"><path d="M-7 0L-8.500-15L6.500-16L8 0Z" fill="#F3E6D2"/><path d="M2 0L1-15.500L6.500-16L8 0Z" fill="#000" opacity=".1"/><path d="M-11-14L1-31Q5-33 4-28L10-15.500Z" fill="${c}"/><path d="M1-31Q5-33 4-28L10-15.500L4-15Z" fill="#000" opacity=".16"/>${lifeWindow(-3.5, -7)}${lifeWindow(3, -8)}<path d="M-2 0v-4.500a2 2 0 0 1 4 0V0z" fill="#8A4E2A"/></g>`,
  castle: () =>
    `${lifeShadow(31, 5)}${lifeWall(-19, 0, 12, 30, '#CFC3EE')}${lifeWall(19, 0, 12, 30, '#CFC3EE')}${lifeWall(0, 0, 28, 24, '#DDD3F5')}${lifeWall(0, -20, 12, 20, '#CFC3EE')}${lifeRoof(-19, -29, 8.5, 17, '#7B3FE4')}${lifeRoof(19, -29, 8.5, 17, '#7B3FE4')}${lifeRoof(0, -39, 9, 18, '#5B3DBA')}<path d="M-4.500 0v-8a4.500 4.500 0 0 1 9 0v8z" fill="#8A4E2A"/>${lifeWindow(-19, -14)}${lifeWindow(19, -14)}${lifeWindow(0, -28)}${lifeWindow(-9.5, -10)}${lifeWindow(9.5, -10)}<path d="M0-57v-7l8 2.500-8 2.500" fill="#F2559A"/>`,
  shop: () =>
    `${lifeShadow(16, 4)}<path d="M-12 0L-13-22L-10-24L-12-42L11-43L13-23L12 0Z" fill="#F3E6D2"/><path d="M4 0L5-43L11-43L13-23L12 0Z" fill="#000" opacity=".1"/><path d="M-16-40L-2-60Q3-63 3-57L16-42Z" fill="#E2399B"/><rect x="-14" y="-24" width="28" height="3" fill="#8A4E2A"/><path d="M-14-13h28l-3-6h-22z" fill="#7B3FE4"/><rect x="-10" y="-11" width="12" height="9" rx="1" fill="#FFD76A"/><rect x="5" y="-12" width="6" height="12" rx="1" fill="#8A4E2A"/>${lifeWindow(-6, -28, 4, 6)}${lifeWindow(5, -28, 4, 6)}`,
  owlery: () =>
    `${lifeShadow(18, 4)}${lifeWall(0, 0, 18, 40, '#CFC3EE')}<rect x="-11" y="-42" width="22" height="4" fill="#8A4E2A"/>${lifeWall(0, -42, 15, 10, '#F3E6D2')}${lifeRoof(0, -51, 13, 18, '#2F6BD8')}<path d="M-4-43v-4a4 4 0 0 1 8 0v4z" fill="#34306B"/><circle cx="-1.500" cy="-46" r="1.100" fill="#FFD76A"/><circle cx="1.700" cy="-46" r="1.100" fill="#FFD76A"/>${lifeWindow(0, -22)}${lifeWindow(-4, -12)}<path d="M-3 0v-6a3 3 0 0 1 6 0v6z" fill="#8A4E2A"/>`,
  cloudCastle: () =>
    `${lifeShadow(30, 5)}<g transform="translate(0,-8)">${lifeWall(-13, 0, 9, 22, '#FFF3D6')}${lifeWall(13, 0, 9, 22, '#FFF3D6')}${lifeWall(0, 0, 20, 17, '#FFFBEF')}${lifeRoof(-13, -21, 7, 13, '#F2559A')}${lifeRoof(13, -21, 7, 13, '#F2559A')}${lifeRoof(0, -16, 11, 15, '#F6B73C')}${lifeWindow(-13, -9)}${lifeWindow(13, -9)}<path d="M-3 0v-5a3 3 0 0 1 6 0v5z" fill="#8A4E2A"/></g><path d="M-30-2a8 8 0 0 1 9-9 9 9 0 0 1 13-1 9 9 0 0 1 14 0 9 9 0 0 1 14 2 7.500 7.500 0 0 1 10 8q-2 5-9 4H-22q-8 1-8-4z" fill="#fff"/><path d="M-28 0q4 4 10 3h38q8 0 10-5-1 5-9 5H-22q-6 0-6-3z" fill="#C9BDF0"/>`,
  ...LIFE_MAGIC_THINGS,
};
/* a small picture of a land: its road, its houses and its colors */
function lifeLandPicture(key) {
  const wizard = key === 'wizard',
    look = LIFE_LANDS[wizard ? 'wizard' : 'town'],
    at = (x, y, size, svg) => `<g transform="translate(${x},${y}) scale(${size})">${svg}</g>`,
    road = 'M-10 84Q40 96 62 70T118 58T172 34',
    colors = wizard
      ? ['#D9A441', '#3F5F80', '#55764A', '#A23B2E', '#9A6A40', '#5E4A6E', '#55764A']
      : ['#F7B500', '#2F86DE', '#27A85A', '#F2559A', '#F28A2E', '#7B3FE4', '#27A85A'],
    [grass, curb, lane] = wizard ? ['#3E6B3C', '#5A4C3C', '#9C8C74'] : [look.grass, look.curb, look.road], // the school's road is stone
    spots = [
      [8, 87],
      [30, 86],
      [50, 79],
      [66, 66],
      [86, 61],
      [108, 60],
      [128, 54],
      [146, 43],
    ];
  return `<svg viewBox="0 0 160 100" class="lfland" aria-hidden="true">${wizard ? lifeOutdoorDrawing(LIFE_MAGIC_DEFS) : ''}<rect width="160" height="100" fill="${grass}"/><rect width="160" height="26" fill="${wizard ? '#1F2E4A' : '#9ED8F5'}"/>${
    wizard
      ? '<circle cx="132" cy="12" r="7" fill="#FFE9A8"/><circle cx="20" cy="8" r="1" fill="#fff"/><circle cx="52" cy="14" r="1" fill="#fff"/><circle cx="96" cy="6" r="1" fill="#fff"/>'
      : '<circle cx="132" cy="12" r="7" fill="#FFD447"/><path d="M14 14q4-7 10-3 8-3 9 4H16z" fill="#fff"/>'
  }<path d="M0 30Q40 18 80 27T160 24V40H0Z" fill="${grass}"/>
<path d="${road}" stroke="${curb}" stroke-width="17" fill="none"/><path d="${road}" stroke="${lane}" stroke-width="13" fill="none"/>${spots
    .map(
      ([x, y], k) =>
        `<rect x="${x - 6}" y="${y - 5}" width="12" height="10" rx="2.500" fill="${colors[k % 7]}" stroke="#fff" stroke-width="1"/>`,
    )
    .join('')}${
    wizard
      ? lifeOutdoorDrawing(
          at(64, 58, 0.72, LIFE_MAGIC_PLACES.greatCastle.flat() + LIFE_MAGIC_PLACES.greatCastle.svg()) +
            at(134, 38, 0.3, LIFE_MAGIC_PLACES.nightTrain.svg()) +
            at(104, 94, 0.5, LIFE_MAGIC_PLACES.keeperHut.svg()) +
            at(148, 84, 0.9, lifeCandle()) +
            at(136, 92, 0.75, lifeCandle()) +
            at(10, 66, 0.9, lifeCandle()) +
            at(112, 46, 0.6, LIFE_WIZARD_BUILDINGS.moonFir(1)) +
            at(6, 48, 0.7, LIFE_WIZARD_BUILDINGS.moonFir(1)) +
            lifeSparkle(92, 78, 2.2) +
            lifeSparkle(14, 76, 2) +
            lifeSparkle(112, 8, 2),
        )
      : at(40, 56, 0.72, LIFE_BUILDINGS.college()) +
        at(98, 44, 1, LIFE_PROP.house(1, '#2F86DE')) +
        at(120, 88, 1, LIFE_PROP.house(1, '#E5322B')) +
        at(90, 90, 1, LIFE_PROP.bush(1)) +
        at(148, 92, 1, LIFE_PROP.house(1, '#8E44C9'))
  }</svg>`;
}
/* a long life: the same land with one more bend in the road */
function lifeLongPicture() {
  const look = LIFE_LANDS.town,
    at = (x, y, size, svg) => `<g transform="translate(${x},${y}) scale(${size})">${svg}</g>`,
    road = 'M-10 88H122Q148 88 148 74T122 60H40Q16 60 16 48T40 36H172',
    colors = ['#F7B500', '#2F86DE', '#27A85A', '#F2559A', '#F28A2E', '#7B3FE4', '#27A85A'],
    row = (from, to, y) => Array.from({ length: 7 }, (_, k) => [from + ((to - from) * k) / 6, y]),
    spots = [...row(8, 116, 88), [144, 74], ...row(122, 40, 60), ...row(40, 150, 36)];
  return `<svg viewBox="0 0 160 100" class="lfland" aria-hidden="true"><rect width="160" height="100" fill="${look.grass}"/><rect width="160" height="22" fill="#9ED8F5"/><circle cx="132" cy="11" r="7" fill="#FFD447"/><path d="M14 13q4-7 10-3 8-3 9 4H16z" fill="#fff"/><path d="M0 25Q40 15 80 22T160 20V36H0Z" fill="${look.grass}"/>
<path d="${road}" stroke="${look.curb}" stroke-width="15" fill="none"/><path d="${road}" stroke="${look.road}" stroke-width="12" fill="none"/>${spots
    .map(
      ([x, y], k) =>
        `<rect x="${x - 5}" y="${y - 4.5}" width="10" height="9" rx="2.200" fill="${colors[k % 7]}" stroke="#fff" stroke-width="1"/>`,
    )
    .join('')}${[
    [22, 28, 0.42, LIFE_BUILDINGS.college()],
    [76, 28, 0.62, LIFE_PROP.house(1, '#2F86DE')],
    [112, 28, 0.62, LIFE_PROP.house(1, '#8E44C9')],
    [72, 79, 0.55, LIFE_PROP.house(1, '#E5322B')],
    [108, 78, 0.6, LIFE_PROP.bush(1)],
    [40, 78, 0.6, LIFE_PROP.bush(1)],
    [84, 52, 0.55, LIFE_PROP.house(1, '#F28A2E')],
  ]
    .map(spot => at(...spot))
    .join('')}</svg>`;
}
