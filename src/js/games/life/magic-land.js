/* The land of the wizard school: meadows, a stone road and everything that stands beside it */
/* The land of the wizard school: a night meadow, a road of stars and everything that glows beside it */
const LIFE_MAGIC_SKY = ['#4E8A4C', '#5A9450', '#4A8558', '#578F4A', '#4B8652', '#5C9654'];
/* light around a thing: a few pale circles on top of each other */
const lifeHalo = (x, y, r, c, strength = 1) =>
  [1, 0.68, 0.4]
    .map(
      (part, k) =>
        `<ellipse cx="${x}" cy="${y}" rx="${(r * part).toFixed(1)}" ry="${(r * part * 0.62).toFixed(1)}" fill="${c}" opacity="${((0.1 + k * 0.06) * strength).toFixed(2)}"/>`,
    )
    .join('');
/* a star with four points */
const lifeSparkleLine = (x, y, r) =>
  `M${x.toFixed(1)} ${(y - r).toFixed(1)}q${(r * 0.18).toFixed(2)} ${(r * 0.82).toFixed(2)} ${r.toFixed(2)} ${r.toFixed(2)}q${(-r * 0.82).toFixed(2)} ${(r * 0.18).toFixed(2)} ${(-r).toFixed(2)} ${r.toFixed(2)}q${(-r * 0.18).toFixed(2)} ${(-r * 0.82).toFixed(2)} ${(-r).toFixed(2)} ${(-r).toFixed(2)}q${(r * 0.82).toFixed(2)} ${(-r * 0.18).toFixed(2)} ${r.toFixed(2)} ${(-r).toFixed(2)}z`;
const lifeSparkle = (x, y, r, c = '#FFF6C9') => `<path d="${lifeSparkleLine(x, y, r)}" fill="${c}"/>`;
const LIFE_MAGIC_LIGHTS = ['#FFE58A', '#8FF3FF', '#FFB3EC', '#C9B6FF'];
/* hundreds of dots and stars as a few shapes, one for each color and size, so that the board moves smoothly */
function lifeStardust() {
  const dots = {},
    stars = {},
    put = (list, key, shape) => (list[key] = (list[key] || '') + shape);
  return {
    dot: (x, y, size, c) => put(dots, `${c}" stroke-width="${size}`, `M${x.toFixed(1)} ${y.toFixed(1)}h0`),
    star: (x, y, r, c) => put(stars, c, lifeSparkleLine(x, y, r)),
    svg: () =>
      Object.entries(dots)
        .map(([look, d]) => `<path d="${d}" stroke="${look}" stroke-linecap="round" opacity=".8"/>`)
        .join('') +
      Object.entries(stars)
        .map(([c, d]) => `<path d="${d}" fill="${c}"/>`)
        .join(''),
  };
}
/* the sky's colors run up the land; `from` and `to` are its lower and upper edge */
const lifeMagicGround = (id, x, from, width, height) =>
  `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${from + height}">${LIFE_MAGIC_SKY.map((c, k) => `<stop offset="${k / (LIFE_MAGIC_SKY.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect x="${x}" y="${from}" width="${width}" height="${height}" fill="url(#${id})"/>`;
/* ribbons of light in the grass, swirls of wind and lifeStardust */
function lifeMagicMeadow(width, height, lifeRandom) {
  const pick = list => list[Math.floor(lifeRandom() * list.length)];
  let svg = '';
  for (let y = 60, k = 0; y < height; y += 74, k++)
    svg += lifeGlow(
      (((k * 0.381966) % 1) * width).toFixed(0),
      y,
      110 + (k % 3) * 26,
      62 + (k % 2) * 18,
      ['Cool', 'Rose', 'Mint', 'Rose', 'Cool'][k % 5],
    );
  const size = (width * height) / 360000;
  for (let k = 0; k < 20 * size; k++) {
    const turn = lifeRandom() < 0.5 ? 1 : -1;
    svg += `<path d="M-15 4C-8-6 5-7 8 0S1 8-1 3 3-2 4 0M8 0Q14 6 21 1" transform="translate(${(lifeRandom() * width).toFixed(1)},${(60 + lifeRandom() * (height - 60)).toFixed(1)}) scale(${turn},1)" stroke="#D9CCFF" stroke-opacity=".3" stroke-width="1.300" stroke-linecap="round" fill="none"/>`;
  }
  const dust = lifeStardust();
  for (let k = 0; k < 230 * size; k++)
    dust.dot(
      lifeRandom() * width,
      50 + lifeRandom() * (height - 50),
      lifeRandom() < 0.6 ? 0.9 : 1.6,
      pick(LIFE_MAGIC_LIGHTS),
    );
  for (let k = 0; k < 40 * size; k++)
    dust.star(lifeRandom() * width, 60 + lifeRandom() * (height - 60), 2 + lifeRandom() * 2.2, pick(LIFE_MAGIC_LIGHTS));
  return svg + dust.svg();
}
/* a road of old stones with a golden edge; it lights up the meadow on both sides */
function lifeMagicRoad(path, width) {
  const line = (w, c, more = '') =>
    `<path d="${path.d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  let stones = '';
  for (let s = 5, k = 0; s < path.L - 3; s += 9, k++) {
    const [x, y, a] = path.at(s),
      out = width / 2 + 1.6,
      length = 2.6 + (k % 3) * 0.5,
      along = [Math.cos(a) * length, Math.sin(a) * length];
    for (const side of [1, -1]) {
      const px = x - Math.sin(a) * out * side,
        py = y + Math.cos(a) * out * side;
      stones += `M${(px - along[0]).toFixed(1)} ${(py - along[1]).toFixed(1)}L${(px + along[0]).toFixed(1)} ${(py + along[1]).toFixed(1)}`;
    }
  }
  return (
    line(width + 30, '#C9B98A', 'stroke-opacity=".2"') +
    line(width + 15, '#5A4A32') +
    line(width + 12, '#8C7A58') +
    line(width + 8.5, '#6E5F47') +
    `<path d="${stones}" stroke="#B7AE9C" stroke-width="4" stroke-linecap="round"/>` +
    line(width - 1.5, '#8A7A60')
  );
}
/* lifeStardust that the brooms left behind, along both edges of the road */
function lifeRoadDust(path, width, lifeRandom) {
  const dust = lifeStardust();
  for (let s = 6, k = 0; s < path.L - 4; s += 7, k++) {
    const [x, y, a] = path.at(s),
      side = k % 2 ? 1 : -1,
      away = side * (width / 2 + (k % 5 ? 7 + lifeRandom() * 11 : 5)),
      px = x - Math.sin(a) * away,
      py = y + Math.cos(a) * away;
    if (k % 5) dust.dot(px, py, lifeRandom() < 0.5 ? 1 : 1.9, LIFE_MAGIC_LIGHTS[k % 4]);
    else dust.star(px, py, k % 10 ? 3.2 : 4.6, k % 10 ? '#FFFFFF' : '#FFF1B0');
  }
  return dust.svg();
}
const LIFE_MUSHROOM_COLORS = [
  ['#B5402F', '#FFF1DC'],
  ['#B98B54', '#FFF1DC'],
];
const lifeMushroomColors = s => LIFE_MUSHROOM_COLORS[Math.round(s * 1000) % 2];
const LIFE_CRYSTAL_COLORS = [
  ['#7CE7FF', '#3DA9F0', '#D8FAFF'],
  ['#FF9CEB', '#C755DB', '#FFE0FA'],
  ['#B9A2FF', '#7A55F0', '#EBE3FF'],
];
const lifeCrystalColors = s => LIFE_CRYSTAL_COLORS[Math.round(s * 1000) % 3];
const lifeNightShadow = (w, h) => `<ellipse cx="2" cy="1" rx="${w}" ry="${h}" fill="#120B3A" opacity=".38"/>`;
/* a flower with five petals that shines */
const lifeShiningFlower = (x, y, c) =>
  `<circle cx="${x}" cy="${y}" r="4.800" fill="${c}" opacity=".16"/><path d="${[-90, -18, 54, 126, 198].map(turn => `M${(x + 1.9 * Math.cos((turn * Math.PI) / 180)).toFixed(1)} ${(y + 1.9 * Math.sin((turn * Math.PI) / 180)).toFixed(1)}h0`).join('')}" stroke="${c}" stroke-width="2.700" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="1" fill="#FFF6C9"/>`;
const LIFE_MAGIC_THINGS = {
  /* a tree with a twisted trunk and little lights in its crown */
  blossomTree: (s, c) =>
    `${lifeHalo(0, -1, 17 * s, c, 0.9)}${lifeNightShadow(9 * s, 3 * s)}<g transform="scale(${s})"><path d="M-3 0Q-.500-4-2.500-8L1-13L3-8Q1.500-4 4.500 0Z" fill="#6A4593"/><path d="M0-8L6-13M-1-7L-6-12" stroke="#6A4593" stroke-width="1.600" stroke-linecap="round"/><circle cy="-18" r="8.500" fill="${c}"/><circle cx="-6.500" cy="-14" r="5.800" fill="${c}"/><circle cx="6.800" cy="-14.500" r="6" fill="${c}"/><path d="M-12-12Q-6-6 0-9T12.500-12Q8-5.500 1-7.500T-12-12Z" fill="#3A1F7A" opacity=".22"/><circle cx="-3" cy="-21" r="4.600" fill="#fff" opacity=".3"/><circle cx="-7.500" cy="-16" r="2.400" fill="#fff" opacity=".22"/><path d="M-6 -13h0M0 -17h0M5.5 -20h0M7.5 -13h0M-2 -24h0" stroke="#FFF3A8" stroke-opacity=".35" stroke-width="4.200" stroke-linecap="round"/><path d="M-6 -13h0M0 -17h0M5.5 -20h0M7.5 -13h0M-2 -24h0" stroke="#FFFBE0" stroke-width="1.900" stroke-linecap="round"/></g>`,
  /* a tall fir in the moonlight */
  moonFir: s =>
    `${lifeNightShadow(8 * s, 2.8 * s)}<g transform="scale(${s})"><rect x="-1.300" y="-5" width="2.600" height="5" fill="#4B3478"/><path d="M0-15L9.500-4Q0-1.500-9.500-4Z" fill="#1C6E8C"/><path d="M0-23L8-11Q0-8.500-8-11Z" fill="#238AA0"/><path d="M0-31L6-18.500Q0-16.500-6-18.500Z" fill="#35A9B0"/><path d="M0-31L-6-18.500Q-3.500-17.500-2-18ZM-.800-22L-8-11Q-5-10-3-10.500ZM-.800-14L-9.500-4Q-6-3-4-3.400Z" fill="#B8FFF2" opacity=".42"/></g>`,
  /* a group of crystals that grew out of the ground */
  crystals: s => {
    const [light, dark, edge] = lifeCrystalColors(s),
      one = (x, h, w, lean) =>
        `<g transform="translate(${x},0) rotate(${lean})"><path d="M${-w} 0L${-w} ${-h * 0.74}L0 ${-h}V3Z" fill="${light}"/><path d="M${w} 0L${w} ${-h * 0.74}L0 ${-h}V3Z" fill="${dark}"/><path d="M${-w * 0.55} ${-h * 0.1}V${-h * 0.72}" stroke="${edge}" stroke-width="1.400" stroke-linecap="round" opacity=".8"/><path d="M${-w} ${-h * 0.74}L0 ${-h * 0.62}L${w} ${-h * 0.74}M0 ${-h * 0.62}V2" stroke="${edge}" stroke-width=".6" fill="none" opacity=".75"/></g>`;
    return `${lifeHalo(0, -4, 36 * s, light, 1.5)}${lifeNightShadow(22 * s, 5 * s)}<g transform="scale(${s})">${one(-11, 21, 4.5, -18)}${one(11, 24, 5, 15)}${one(-3, 37, 6, -4)}${one(5, 16, 4, 6)}${one(-16, 11, 3.2, -28)}${one(17, 11, 3.2, 27)}</g>${lifeSparkle(-6 * s, -36 * s, 4, '#FFFFFF')}${lifeSparkle(15 * s, -24 * s, 3, '#FFFFFF')}`;
  },
  /* a pool with the moon in it */
  moonPool: s =>
    `<g transform="scale(${s})">${lifeHalo(0, -4, 36, '#7CF0FF', 1.3)}<ellipse cy="-4" rx="23" ry="11.500" fill="#9DF5FF"/><ellipse cy="-4" rx="21" ry="10" fill="#2455B8"/><ellipse cy="-2.500" rx="18" ry="7.500" fill="#3A7FE0"/><path d="M4-9.500a5 3.400 0 1 0 4 6.200a5.800 4 0 0 1-4-6.200z" fill="#FFF3B8"/>${lifeSparkle(-9, -6, 2.6, '#FFFFFF')}${lifeSparkle(-3, -1, 1.8, '#FFFFFF')}${lifeSparkle(13, -2, 2, '#FFFFFF')}<ellipse cx="-13" cy="-1" rx="3.400" ry="1.600" fill="#3FD0A0"/>${lifeShiningFlower(-13, -2.5, '#FF9CEB')}</g>`,
  shiningFlowers: s =>
    `<g transform="scale(${s})">${lifeShiningFlower(-4.5, 0, '#FF9CEB')}${lifeShiningFlower(1, -3, '#9DF5FF')}${lifeShiningFlower(5, 1.5, '#FFD978')}</g>`,
  mushroom: s => {
    const [cap, spots] = lifeMushroomColors(s);
    return `${lifeHalo(0, -1, 15 * s, cap, 1.3)}${lifeNightShadow(6 * s, 2 * s)}<g transform="scale(${s})"><path d="M5.500-3.500h2.600L8.500 0H5.200Z" fill="#FFF1D6"/><path d="M2.800-3Q3.500-8 7-8T11-3Q7-1.600 2.800-3Z" fill="${cap}"/><path d="M-2.200-6h4.400L3 0H-3Z" fill="#FFF1D6"/><path d="M-8-5Q-7-14 0-14T8-5Q0-2.500-8-5Z" fill="${cap}"/><path d="M-8-5Q0-2.500 8-5Q0-4.300-8-5Z" fill="#fff" opacity=".7"/><circle cx="-3.500" cy="-8.500" r="1.400" fill="${spots}"/><circle cx="1.500" cy="-11" r="1.300" fill="${spots}"/><circle cx="4" cy="-7.500" r="1.200" fill="${spots}"/><circle cx="7" cy="-5.500" r=".8" fill="${spots}"/></g>`;
  },
  /* a stone ring with a door of light */
  portal: () =>
    `${lifeHalo(0, -2, 28, '#9DF5FF', 1.5)}${lifeNightShadow(15, 4)}<ellipse cy="-17" rx="12" ry="16" fill="#5B3FD0"/><ellipse cy="-17" rx="9.500" ry="13.500" fill="#4FC8F5"/><ellipse cy="-17" rx="6.500" ry="10" fill="#A8F4FF"/><path d="M-1-17c2-3 5 0 3 3s-8 2-8-3 5-10 10-7" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round"/><path d="M-12-2A12 16 0 1 1 12-2" transform="translate(0,-4)" stroke="#8F7FC8" stroke-width="5" stroke-dasharray="7 1.600" fill="none"/><path d="M-16-3h7v4h-7zM9-3h7v4H9z" fill="#77689F"/>${lifeSparkle(-17, -27, 3.6, '#FFFFFF')}${lifeSparkle(16, -33, 4.4, '#FFF1B0')}${lifeSparkle(18, -14, 2.6, '#FFFFFF')}`,
  lantern: () =>
    `${lifeHalo(6, 0, 19, '#FFE9B0', 1.1)}${lifeNightShadow(4, 1.6)}<path d="M0 0V-21Q0-26 5-25" stroke="#8C7BD0" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="6" cy="-17" r="10" fill="#FFD76A" opacity=".2"/><circle cx="6" cy="-17" r="6.500" fill="#FFE58A" opacity=".35"/><path d="M6-25v2M3-23h6l1.500 2v7L9-12H3l-1.500-2v-7Z" fill="#FFE58A" stroke="#6A58B0" stroke-width="1.100"/><circle cx="6" cy="-17" r="2" fill="#FFFDF0"/>`,
};
/* the big places of the school; each has a flat part on the ground and a part that stands up */
const LIFE_MAGIC_DEFS = `<defs><linearGradient id="lifeStone"><stop offset="0" stop-color="#D3CCF2"/><stop offset=".45" stop-color="#A79EDA"/><stop offset="1" stop-color="#6A60A8"/></linearGradient><linearGradient id="lifeSlate"><stop offset="0" stop-color="#6F8FE0"/><stop offset=".5" stop-color="#3F4FA8"/><stop offset="1" stop-color="#252C70"/></linearGradient><linearGradient id="lifeRock" x2="0" y2="1"><stop offset="0" stop-color="#6E62AE"/><stop offset="1" stop-color="#2A2264"/></linearGradient><radialGradient id="lifeWarm"><stop offset="0" stop-color="#FFD98A" stop-opacity=".85"/><stop offset=".4" stop-color="#FFB84D" stop-opacity=".3"/><stop offset="1" stop-color="#FFB84D" stop-opacity="0"/></radialGradient><radialGradient id="lifeCool"><stop offset="0" stop-color="#A8F4FF" stop-opacity=".7"/><stop offset=".5" stop-color="#5FB8FF" stop-opacity=".24"/><stop offset="1" stop-color="#5FB8FF" stop-opacity="0"/></radialGradient><radialGradient id="lifeRose"><stop offset="0" stop-color="#FF9BEA" stop-opacity=".55"/><stop offset="1" stop-color="#C45BFF" stop-opacity="0"/></radialGradient><radialGradient id="lifeMint"><stop offset="0" stop-color="#6DFFD2" stop-opacity=".42"/><stop offset="1" stop-color="#22B8B0" stop-opacity="0"/></radialGradient><radialGradient id="lifeLake"><stop offset="0" stop-color="#3E86D8"/><stop offset=".6" stop-color="#1F4A9C"/><stop offset="1" stop-color="#15266B"/></radialGradient></defs>`;
const lifeGlow = (x, y, rx, ry, kind = 'Warm') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#life${kind})"/>`;
/* lit windows with a lifeRoof arch, all in one shape */
const lifeArches = (spots, w = 2.2, h = 5) =>
  `<path d="${spots.map(([x, y]) => `M${x - w / 2} ${y}v${-h * 0.6}q0 ${-h * 0.3} ${w / 2} ${-h * 0.4}q${w / 2} ${h * 0.1} ${w / 2} ${h * 0.4}v${h * 0.6}z`).join('')}" fill="#FFD272"/>`;
/* a round stone tower with a lifeRoof slate roof */
const lifeSpire = (x, y, w, h, roof) => {
  const r = w / 2,
    over = r * 1.34,
    top = y - h;
  return `<path d="M${x - r} ${y}V${top}H${x + r}V${y}Z" fill="url(#lifeStone)"/><path d="M${x - r - 0.8} ${top + 2.4}h${w + 1.6}v-2.400h${-w - 1.6}z" fill="#D9D3F6"/><path d="M${x - over} ${top}Q${x - r * 0.5} ${top - roof * 0.35} ${x} ${top - roof}Q${x + r * 0.5} ${top - roof * 0.35} ${x + over} ${top}Q${x} ${top + 1.6} ${x - over} ${top}Z" fill="url(#lifeSlate)"/><path d="M${x} ${top - roof - 3}v4" stroke="#FFE08A" stroke-width=".9" stroke-linecap="round"/>`;
};
const lifeFlag = (x, y, c) => `<path d="M${x} ${y}v-6l7 1.800-5.500 2z" fill="${c}"/>`;
const lifePumpkin = (x, y, s) =>
  `<g transform="translate(${x},${y}) scale(${s})"><ellipse cy="-2.600" rx="4" ry="3" fill="#F07B22"/><ellipse cy="-2.600" rx="1.700" ry="3" fill="#FFA64A"/><path d="M0-5.400q.2-1.800 1.600-2" stroke="#3FA06A" stroke-width="1.100" fill="none" stroke-linecap="round"/></g>`;
const LIFE_MAGIC_PLACES = {
  /* the school: a castle on a rock above the dark lake */
  greatCastle: {
    w: 132,
    h: 66,
    flat: () =>
      `${lifeGlow(0, -22, 84, 42, 'Warm')}<ellipse cy="-6" rx="66" ry="14.500" fill="#8FD0FF" opacity=".45"/><ellipse cy="-6" rx="64" ry="13" fill="url(#lifeLake)"/><path d="M-50-1h14M-28 3h18M6 4h20M34 0h16M-10-1h9" stroke="#BFEAFF" stroke-width=".9" stroke-linecap="round" opacity=".7"/><path d="M-36 2.500h10M-14 4.500h12M10 1.500h8M24 3h12" stroke="#FFCF70" stroke-width="1.200" stroke-linecap="round" opacity=".75"/>`,
    svg: () =>
      `<g transform="translate(0,-5)"><circle cx="-34" cy="-46" r="17" fill="#FFF3C4" opacity=".16"/><circle cx="-34" cy="-46" r="12.500" fill="#FFF3C4"/><circle cx="-38" cy="-49" r="2.200" fill="#F0DDA0"/><circle cx="-31" cy="-43" r="1.500" fill="#F0DDA0"/><path d="M-57-3Q-58-12-48-14L-20-17 20-18 50-14Q59-10 57-3Q44 1 30-1T0 0-28-1-57-3Z" fill="url(#lifeRock)"/><path d="M-46-12l-5 8M-30-14l-4 11M-8-15l-3 13M14-15l4 12M36-14l5 10" stroke="#9C8FDB" stroke-width="1" opacity=".5" stroke-linecap="round"/>
${lifeSpire(-4, -14, 8, 34, 14)}${lifeSpire(33, -13, 7, 30, 13)}
<path d="M-50-13V-27H-14V-13Z" fill="url(#lifeStone)"/><path d="M-53-26.500L-48-38H-17L-12-26.500Z" fill="url(#lifeSlate)"/><path d="M-50-13v-15M-42.500-13v-14M-35-13v-14M-27.500-13v-14M-20-13v-14" stroke="#EAE6FF" stroke-width="1.300" opacity=".75"/>${lifeArches(
        [
          [-46.2, -15],
          [-38.7, -15],
          [-31.2, -15],
          [-23.7, -15],
        ],
        3.6,
        9,
      )}
<path d="M-14-13V-34H26V-13Z" fill="url(#lifeStone)"/><path d="M-14-34v-2.500h4v2.500h4v-2.500h4v2.500h4v-2.500h4v2.500h4v-2.500h4v2.500h4v-2.500h4v2.500h4v-2.500h4v2.500" fill="#D9D3F6"/>
${lifeSpire(10, -30, 11, 15, 17)}${lifeSpire(24, -12, 10, 27, 15)}${lifeSpire(-13, -12, 7, 23, 11)}
<path d="M28-13V-22H48V-13Z" fill="url(#lifeStone)"/><path d="M26-21.500L31-30H46L50-21.500Z" fill="url(#lifeSlate)"/>${lifeSpire(50, -11, 7.5, 21, 12)}
<path d="M2-12.500v-7q4-5 8 0v7z" fill="#4A2A5E"/><path d="M3.400-12.500v-6q2.600-3.400 5.200 0v6z" fill="#FFB84D"/>
${lifeArches([
  [-4, -38],
  [-4, -31],
  [33, -33],
  [10, -35],
  [24, -28],
  [24, -20],
  [-13, -25],
  [-13, -18],
  [50, -22],
  [50, -16],
  [-7, -22],
  [17, -22],
  [33, -15],
  [38, -15],
  [43, -15],
  [-1, -24],
])}
${lifeFlag(10, -62, '#FF6F9F')}${lifeFlag(24, -54, '#FFC857')}${lifeFlag(50, -44, '#5FD6C8')}
<path d="M-30 3h9l-1.500 2.400h-6zM-12 5h9l-1.500 2.400h-6z" fill="#8A5230"/><circle cx="-25.500" cy="1.200" r="1.400" fill="#FFE58A"/><circle cx="-7.500" cy="3.200" r="1.400" fill="#FFE58A"/><path d="M34 5q0-6 4-7 3 0 2.500 3M30 5q-3-4-6 0M21 5.500q-2-2.500-4 0" stroke="#4FC0A8" stroke-width="2" fill="none" stroke-linecap="round"/>
${lifeSparkle(-52, -52, 3, '#FFFFFF')}${lifeSparkle(-14, -54, 2.4)}${lifeSparkle(42, -52, 3.4, '#FFFFFF')}${lifeSparkle(59, -34, 2.4)}</g>`,
  },
  /* the night train on its high stone bridge */
  nightTrain: {
    w: 150,
    h: 46,
    flat: () =>
      `${lifeGlow(0, -8, 84, 26, 'Cool')}<ellipse cy="-4" rx="66" ry="9" fill="#8FD0FF" opacity=".4"/><ellipse cy="-4" rx="64" ry="7.500" fill="url(#lifeLake)"/><path d="M-50-4h12M-30 0h16M-8-6h10M8-1h18M32-5h14" stroke="#BFEAFF" stroke-width="1" stroke-linecap="round" opacity=".7"/>`,
    svg: () => {
      const arches = [-63, -42, -21, 0, 21, 42, 63].map(x => `M${x - 8} 1V-9a8 8 0 0 1 16 0V1z`).join(''),
        coach = x =>
          `<rect x="${x}" y="-33" width="24" height="10" rx="1.800" fill="#C2334E"/><rect x="${x - 0.6}" y="-34.500" width="25.200" height="3" rx="1.500" fill="#4A2340"/><path d="M${x + 3} -25.500v-4.500h3.600v4.500zM${x + 8} -25.500v-4.500h3.600v4.500zM${x + 13} -25.500v-4.500h3.600v4.500zM${x + 18} -25.500v-4.500h3.600v4.500z" fill="#FFE08A"/><path d="M${x + 1} -24.300h22" stroke="#FFC857" stroke-width=".8"/><path d="M${x + 5} -22h0M${x + 19} -22h0" stroke="#231B4A" stroke-width="4" stroke-linecap="round"/>`;
      return `<path d="M-75 1V-20H75V1Z${arches}" fill="url(#lifeStone)" fill-rule="evenodd"/><path d="M-77-20h154" stroke="#E4DFFC" stroke-width="2.600" stroke-linecap="round"/><path d="M-75-16.500h150" stroke="#5D549C" stroke-width=".8"/>
${coach(-64)}${coach(-38)}${coach(-12)}
<path d="M14-23V-35H24V-31H44Q48-30 48-26V-23Z" fill="#C2334E"/><path d="M24-31H44Q48-30 48-26H24Z" fill="#E4546C"/><path d="M12.500-36.500h13v2.400h-13zM38-31v-6h-1.500v-2h7v2H42v6zM30-31a2.500 2.500 0 0 1 5 0z" fill="#FFC857"/><rect x="16" y="-33" width="6" height="5" rx="1" fill="#FFE08A"/><path d="M48-23l6 2.500H46z" fill="#3B2F66"/><path d="M19-22h0M29-22h0M38-22h0" stroke="#231B4A" stroke-width="5" stroke-linecap="round"/><circle cx="48.500" cy="-27" r="1.800" fill="#FFF7D0"/>${lifeGlow(56, -26, 14, 7)}
<g fill="#EDE8FF"><circle cx="38" cy="-41" r="3" opacity=".95"/><circle cx="31" cy="-44" r="4" opacity=".8"/><circle cx="21" cy="-46" r="4.800" opacity=".62"/><circle cx="8" cy="-46" r="5.200" opacity=".42"/><circle cx="-7" cy="-45" r="5" opacity=".24"/></g>${lifeSparkle(28, -46, 2)}${lifeSparkle(12, -42, 2.2, '#FFFFFF')}${lifeSparkle(-4, -48, 2)}${lifeSparkle(-26, -42, 2.6, '#FFFFFF')}`;
    },
  },
  /* the field of the sky race team: rings on poles, stands in the colors of the four school houses */
  broomPitch: {
    w: 104,
    h: 50,
    flat: () =>
      `${lifeGlow(0, -14, 66, 30, 'Mint')}<ellipse cy="-13" rx="48" ry="15" fill="#FFE08A"/><ellipse cy="-13" rx="46.500" ry="13.800" fill="#1F8F78"/><path d="M-30-23.500a46.500 13.800 0 0 0 0 21M30-23.500a46.500 13.800 0 0 1 0 21M-10-26.400a46.500 13.800 0 0 0-10 .800v25.200a46.500 13.800 0 0 0 10 .800zM10-26.400a46.500 13.800 0 0 1 10 .800v25.200a46.500 13.800 0 0 1-10 .800z" fill="#2CAF8E"/><path d="M0-26.800V.800" stroke="#D8FFF0" stroke-width=".9"/><ellipse cy="-13" rx="8" ry="3.400" stroke="#D8FFF0" stroke-width=".9" fill="none"/>`,
    svg: () => {
      const stand = (x, y, c, dark) =>
          `<path d="M${x - 5} ${y}V${y - 15}H${x + 5}V${y}Z" fill="${c}"/><path d="M${x} ${y}V${y - 15}H${x + 5}V${y}Z" fill="${dark}"/><path d="M${x - 2.5} ${y}v-15M${x + 2.5} ${y}v-15" stroke="#FFE08A" stroke-width=".8"/><path d="M${x - 6} ${y - 14}h12l-1.500-3.500h-9z" fill="#FFF1D6"/><path d="M${x - 6.5} ${y - 17}L${x} ${y - 25}L${x + 6.5} ${y - 17}Z" fill="${c}"/><path d="M${x} ${y - 25}v-4.500l5 1.500-5 1.500" fill="#FFE08A" stroke="#FFE08A" stroke-width=".5"/>`,
        ring = (x, y, h) =>
          `<path d="M${x} ${y}v${-h + 4}" stroke="#F6B73C" stroke-width="1.500"/><ellipse cx="${x}" cy="${y - h}" rx="3.400" ry="4.400" fill="none" stroke="#FFD76A" stroke-width="1.700"/>`,
        flyer = (x, y, c, turn) =>
          `<g transform="translate(${x},${y}) scale(${turn},1) rotate(-12)"><path d="M-9 1H8" stroke="#A9693A" stroke-width="1.500" stroke-linecap="round"/><path d="M-8 1l-6-2.500v5z" fill="#F6B73C"/><path d="M-2.500 1Q-7-3-9-1.500-6-6 0-5l3 3-1 3z" fill="${c}"/><circle cx="1.800" cy="-6" r="2.300" fill="#FFDDBF"/><path d="M-.600-6.500q.5-3 3-2.500 2 .2 1.800 2z" fill="#5A3420"/></g>`;
      return `${stand(-24, -25, '#E5503C', '#B93526')}${stand(-8, -27, '#4C6FE0', '#3350B4')}${stand(8, -27, '#9B6BE0', '#7A4CC0')}${stand(24, -25, '#2FA564', '#1F8049')}${ring(-41, -13, 20)}${ring(-36, -7, 26)}${ring(-44, -4, 17)}${ring(41, -13, 20)}${ring(36, -7, 26)}${ring(44, -4, 17)}${flyer(-10, -18, '#E5503C', 1)}${flyer(13, -12, '#4C6FE0', -1)}${lifeSparkle(2, -20, 3.4, '#FFE58A')}<path d="M-.5-20q-4-3-6-1M4.500-20q4-3 6-1" stroke="#FFF6C9" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    },
  },
  /* the keeper's hut at the edge of the forest, with pumpkins */
  keeperHut: {
    w: 66,
    h: 40,
    flat: () => lifeGlow(0, -4, 42, 17),
    svg: () =>
      `${[
        [-27, -8, 0.95],
        [-18, -12, 1.15],
        [22, -12, 1.1],
        [30, -7, 0.9],
      ]
        .map(([x, y, s]) => `<g transform="translate(${x},${y})">${LIFE_MAGIC_THINGS.moonFir(s)}</g>`)
        .join(
          '',
        )}${lifeNightShadow(22, 4)}<path d="M-15 0V-11H4V0Z" fill="url(#lifeStone)"/><path d="M4 0V-8H16V0Z" fill="url(#lifeStone)"/><path d="M-19-9.500Q-12-24-5.500-27 1-24 8-9.500-5-13-19-9.500Z" fill="#7A4E38"/><path d="M2-7Q8-16 11-17 15-15 20-6.500 11-9 2-7Z" fill="#6A4232"/><path d="M-14-14q8-3 17 0M-11-19q5-2 11 0" stroke="#B98258" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M1-20v-7h4v10z" fill="#8F86C0"/><g fill="#EDE8FF"><circle cx="4" cy="-31" r="2.200" opacity=".8"/><circle cx="7" cy="-35" r="2.800" opacity=".5"/><circle cx="12" cy="-38" r="3" opacity=".28"/></g><path d="M-9 0v-6q2.500-3.500 5 0v6z" fill="#8A4E2A"/><path d="M-1.500-3v-4h4v4zM8-2.500v-3.500h4v3.500z" fill="#FFD272"/>${lifePumpkin(-20, 2, 1.2)}${lifePumpkin(-13, 4, 0.9)}${lifePumpkin(20, 2, 1.4)}${lifePumpkin(27, 4, 1)}<path d="M-32 3v-5M-27 4v-5M-34 0h9" stroke="#9A6B4A" stroke-width="1.300" stroke-linecap="round"/>`,
  },
  /* the wizard village: crooked houses in the snow */
  snowVillage: {
    w: 120,
    h: 48,
    flat: () =>
      `${lifeGlow(0, -8, 72, 28)}<path d="M-60-2Q-50-12-30-10T10-11 44-9 60-1Q40 6 10 4T-34 5-60-2Z" fill="#DCE6FF" opacity=".9"/><path d="M-42 1q20-4 40 0t42-1" stroke="#9FAEE8" stroke-width="1.600" fill="none" stroke-linecap="round" stroke-dasharray="3 4"/>`,
    svg: () => {
      const house = (x, y, w, h, lean, lifeWall) =>
        `<g transform="translate(${x},${y}) rotate(${lean})"><path d="M${-w / 2} 0V${-h}H${w / 2}V0Z" fill="${lifeWall}"/><path d="M${w * 0.12} 0V${-h}H${w / 2}V0Z" fill="#2A1F5E" opacity=".2"/><path d="M${-w / 2} ${-h * 0.52}h${w}M${-w / 2} 0V${-h}M${w / 2} 0V${-h}M${-w / 2} ${-h * 0.52}L${-w * 0.14} ${-h}" stroke="#6B4534" stroke-width="1.300"/><path d="M${w * 0.18} ${-h - w * 0.5}v${-w * 0.42}h3.400v${w * 0.5}z" fill="#8F86C0"/><path d="M${-w * 0.68} ${-h + 1}L${-w * 0.08} ${-h - w * 0.86}L${w * 0.68} ${-h + 1}Q${w * 0.34} ${-h - 2} 0 ${-h + 1}T${-w * 0.68} ${-h + 1}Z" fill="#F4F7FF"/><path d="M${-w * 0.08} ${-h - w * 0.86}L${w * 0.68} ${-h + 1}Q${w * 0.4} ${-h - 1} ${w * 0.22} ${-h}Z" fill="#AEBBEA"/><path d="M${-w * 0.34} ${-h * 0.12}v${-h * 0.28}h${w * 0.26}v${h * 0.28}zM${-w * 0.14} ${-h * 0.62}v${-h * 0.24}h${w * 0.28}v${h * 0.24}z" fill="#FFD272"/><path d="M${w * 0.1} 0v${-h * 0.36}h${w * 0.24}v${h * 0.36}z" fill="#8A4E2A"/></g>`;
      return `<g transform="translate(-52,-6)">${LIFE_MAGIC_THINGS.moonFir(0.95)}</g><g transform="translate(53,-6)">${LIFE_MAGIC_THINGS.moonFir(1.1)}</g>${house(-36, -4, 15, 15, -3, '#E9D9C4')}${house(-16, -8, 14, 22, 2, '#D9C7E8')}${house(5, -7, 17, 18, -2, '#F0DEC0')}${house(26, -8, 13, 23, 3, '#E4CFC0')}${house(42, -3, 15, 14, -2, '#D8D0F0')}<path d="M-26 2v-15M16 2v-15" stroke="#4A3F8C" stroke-width="1.400" stroke-linecap="round"/>${lifeGlow(-26, -14, 9, 9)}${lifeGlow(16, -14, 9, 9)}<circle cx="-26" cy="-14" r="2" fill="#FFF0B8"/><circle cx="16" cy="-14" r="2" fill="#FFF0B8"/><path d="M-44-34h0M-28-40h0M-6-44h0M14-38h0M36-43h0M50-34h0M-50-22h0M-4-18h0M34-16h0" stroke="#FFFFFF" stroke-width="1.800" stroke-linecap="round" opacity=".9"/>`;
    },
  },
  /* a dragon that keeps its eggs warm on a rock */
  dragonNest: {
    w: 76,
    h: 54,
    flat: () => lifeGlow(0, -12, 52, 26),
    svg: () =>
      `${lifeNightShadow(32, 5)}<path d="M-34 2L-28-8-18-10-10-15 12-14 20-9 30-7 35 2Q0 8-34 2Z" fill="url(#lifeRock)"/><path d="M-27-7l-2 7M-10-14l-5 14M13-13l5 13" stroke="#9C8FDB" stroke-width="1" opacity=".5" stroke-linecap="round"/><path d="M8-27Q20-52 36-46 30-43 31-37 25-38 24-32 19-33 14-22Z" fill="#1F8F6E"/><path d="M8-27Q20-52 36-46M14-27Q20-38 31-37M13-24Q18-32 24-32" stroke="#7BF0C0" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M22-14Q36-12 37-20 38-25 33-25 37-31 42-27 45-17 35-10 26-7 16-11Z" fill="#35B383"/><path d="M-20-40Q-8-44-5-33-4-28 4-29 20-29 24-17 25-11 18-10H-7Q-13-12-12-20-13-27-17-29Q-25-27-29-31-28-35-20-40Z" fill="#3CC48E"/><path d="M-12-29Q-8-26-7-20-7-12-1-10H-7Q-13-12-12-20-13-26-16-28Z" fill="#FFE9B0"/><path d="M-13-41l4-7 1 8zM-8-38l6-4-2 7zM-4-31l5-4 0 6z" fill="#FFC857"/><path d="M-2-27Q0-44 14-50 11-45 14-41 8-40 9-34 5-32 8-25Z" fill="#25A37C"/><circle cx="-18.500" cy="-35.500" r="2.200" fill="#FFF6C9"/><circle cx="-19" cy="-35.400" r="1.100" fill="#2A2D3A"/><path d="M-27-30.500q4 1 7-1" stroke="#1B7A5C" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M-16-10q13 7 30 0v4q-15 6-30 0z" fill="#9A6B4A"/><path d="M-10-8.500q0-7 4-7t4 7q-4 3-8 0zM0-7.500q0-8 4.500-8t4.500 8q-4.500 3-9 0z" fill="#FFB3D9"/><path d="M-7.500-12h0M-4-10h0M3-12h0M6-10h0" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>${lifeSparkle(-26, -46, 2.6)}${lifeSparkle(28, -52, 2.2, '#FFFFFF')}`,
  },
  /* a house of glass full of plants that glow */
  glassHouse: {
    w: 44,
    h: 28,
    flat: () => lifeGlow(0, -5, 32, 15, 'Mint'),
    svg: () =>
      `${lifeNightShadow(20, 3.5)}<path d="M-18 0V-11L-9-20H9L18-11V0Z" fill="#9DF5E4" opacity=".38"/><path d="M-13 0q-3-6 0-10 4 4 1.500 10zM-5 0q-2-9 2-13 4 5 1 13zM5 0q-3-7 1-11 4 5 1.500 11zM12 0q-2-5 1-8 3 4 1 8z" fill="#2FC48E"/><path d="M-13-10h0M-3-13h0M6-11h0M13-8h0" stroke="#FF9CEB" stroke-width="4" stroke-linecap="round"/><path d="M-9-5h0M1-6h0M9.500-5h0" stroke="#FFE58A" stroke-width="2.600" stroke-linecap="round"/><path d="M-18 0V-11L-9-20H9L18-11V0ZM-18-11H18M-9-20V0M0-20V0M9-20V0" stroke="#F2FFFB" stroke-width="1.200" fill="none" stroke-linejoin="round"/><path d="M-20 0h40" stroke="#8F86C0" stroke-width="2.600" stroke-linecap="round"/>`,
  },
  /* the oldest tree of the school: a door in its trunk and lights that hang down */
  oldTree: {
    w: 78,
    h: 62,
    flat: () => lifeGlow(0, -12, 50, 26, 'Rose'),
    svg: () =>
      `${lifeNightShadow(26, 5)}<path d="M-17 2Q-9-2-9-14-10-25-22-31L-19-34Q-9-30-4-25L-3-38H3L4-26Q10-31 20-34L22-31Q10-24 9-14 10-2 18 2 8 0 5 3 0 0-5 3-9 0-17 2Z" fill="#6B4A30"/><path d="M5-25Q10-31 20-34L22-31Q10-24 9-14 10-2 18 2 9 0 6 2 3-10 5-25Z" fill="#3E2663"/><path d="M-32-30a10 10 0 0 1 3-17 12 12 0 0 1 17-10 14 14 0 0 1 24 0 12 12 0 0 1 17 10 10 10 0 0 1 3 17q-9 6-16 0-7 6-16 1-9 5-16-1-8 6-16 0z" fill="#9A55D8"/><path d="M-27-36a9 9 0 0 1 2-12 11 11 0 0 1 14-7 12 12 0 0 1 20 0 10 10 0 0 1 12 5q-8 1-10 8-8-4-14 2-9-5-13 3-5-3-11 1z" fill="#D58BFF"/><path d="M-16-48q4-6 10-5M4-54q6-1 8 3M-25-43q0-3 3-4" stroke="#FBE2FF" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-26-29v10M-18-28v16M19-28v15M27-29v9M-11-27v7M12-27v8" stroke="#E9C8FF" stroke-width=".7"/><path d="M-26-18h0M-18-11h0M19-12h0M27-19h0M-11-19h0M12-18h0" stroke="#FFE58A" stroke-opacity=".4" stroke-width="6.500" stroke-linecap="round"/><path d="M-26-18h0M-18-11h0M19-12h0M27-19h0M-11-19h0M12-18h0M-20-38h0M-4-46h0M10-41h0M22-36h0M0-34h0M-12-34h0" stroke="#FFF6C9" stroke-width="2.600" stroke-linecap="round"/><path d="M-4 1v-8q4-5 8 0v8z" fill="#FFC857"/><path d="M-2.800 1v-7q2.800-3.500 5.600 0v7z" fill="#A9562A"/><circle cx="1.500" cy="-3" r=".7" fill="#FFE58A"/>`,
  },
};
/* which place stands where: how far to the right, and which part of the way down */
const LIFE_MAGIC_MAP = [
  ['greatCastle', 250, 0.82],
  ['nightTrain', 240, 0.675],
  ['oldTree', 130, 0.69],
  ['broomPitch', 250, 0.57],
  ['keeperHut', 90, 0.56],
  ['glassHouse', 180, 0.42],
  ['snowVillage', 150, 0.3],
  ['oldTree', 320, 0.3],
  ['dragonNest', 110, 0.17],
];
/* a lifeCandle that floats in the air */
const lifeCandle = () =>
  `<ellipse cy="1" rx="4" ry="1.400" fill="#120B3A" opacity=".3"/>${lifeGlow(0, -19, 13, 13)}<rect x="-1.700" y="-15.500" width="3.400" height="9.500" rx="1" fill="#FFF8E6"/><path d="M.4-15.500h1.300v9.500H.4z" fill="#D9C7B0"/><path d="M0-22q3.400 4 0 6.500-3.400-2.500 0-6.500z" fill="#FFB02E"/><path d="M0-19.500q1.600 2 0 3.600-1.600-1.600 0-3.600z" fill="#FFF6C9"/>`;
/* the school's seven years, on ribbons along the school road */
function lifeSchoolYears(place) {
  const starts = [
    0,
    ...LIFE_ON_ROAD.flatMap((square, i) => (square.t === 'F' && i < LIFE_ON_ROAD.length - 2 ? [i + 1] : [])),
  ];
  return starts
    .map((i, k) => {
      const [x, y, a] = place(i);
      return `<g transform="translate(${(x + Math.sin(a) * 21).toFixed(1)},${(y - Math.cos(a) * 21).toFixed(1)}) rotate(${((a * 180) / Math.PI).toFixed(1)})"><path d="M-15-4H15L12 0L15 4H-15L-12 0Z" fill="#7A4A2C" stroke="#FFE08A" stroke-width=".9" stroke-linejoin="round"/><text y="2.100" text-anchor="middle" font-size="5.800" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">YEAR ${k + 1}</text></g>`;
    })
    .join('');
}
/* the dragon that flies over the board now and then */
const LIFE_FLYING_DRAGON =
  '<svg viewBox="-34 -26 68 48" class="lfdragon"><path class="wing far" d="M2-4Q-6-24-18-24-12-20-14-15-8-16-7-10-3-11-1-2Z" fill="#1F8F6E"/><path d="M-32 4Q-22 8-14 3-8-4 4-4 12-5 15-11 17-17 24-15 31-13 32-9 30-5 23-6 20 3 10 6-2 9-12 6-22 11-32 4Z" fill="#3CC48E"/><path d="M20-3Q17 4 9 6-1 8.500-9 6 6 4 13-3 16-7 18-9Z" fill="#FFE9B0"/><path d="M-32 4l-2-5 6 4zM17-14l-4-5 7 2zM21-15.500l-1-5 4 5z" fill="#FFC857"/><circle cx="24.500" cy="-11.500" r="1.800" fill="#FFF6C9"/><circle cx="25" cy="-11.400" r=".9" fill="#2A2D3A"/><path class="wing" d="M7-3Q2-25-9-26-4-21-7-16-1-17-1-11 3-11 3-1Z" fill="#25A37C"/></svg>';
