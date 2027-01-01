/* Wizard school: the shields of the six houses, colors from nature, the spaces, the hat and the great hall */
/* each animal looks straight at you, in a 100 x 100 square; only the left half is drawn, the right one is its mirror */
const LIFE_CREST_ANIMALS = {
  fox: `<path fill="#D9692F" d="M50 30Q38 28 30 32L17 8Q10 24 16 44L9 58Q24 66 34 78L50 92Z"/><path fill="#5A2A17" d="M17 8Q10 24 14 38Q18 26 27 27Z"/><path fill="#F0B27A" d="M19 18Q17 28 19 36Q22 30 27 30Z"/>
    <path fill="#FBF1E1" d="M50 62Q40 62 33 54Q22 52 9 58Q24 66 34 78L50 92Z"/><path fill="#B9501F" d="M50 30Q44 42 46 58L50 62Z"/><path fill="#2B1A14" d="M26 48Q34 44 41 53Q32 55 26 48Z"/><circle cx="35" cy="50" r="1.400" fill="#fff"/><path fill="#2B1A14" d="M50 80Q42 80 43 84Q45 90 50 92Z"/>`,
  owl: `<path fill="#6E5236" d="M50 18Q32 22 14 10Q20 24 16 40Q8 72 30 88Q40 94 50 94Z"/><path fill="#8A6A45" d="M50 30Q34 28 22 20Q24 36 20 46Q16 72 34 84Q42 90 50 90Z"/><circle cx="32" cy="46" r="18" fill="#F4E6C8"/><circle cx="32" cy="46" r="18" fill="none" stroke="#C9AE7F" stroke-width="2.500" stroke-dasharray="2.500 3"/><circle cx="34" cy="46" r="10.500" fill="#E7A62C"/><circle cx="35" cy="46" r="6" fill="#1E1712"/><circle cx="37" cy="43" r="2" fill="#fff"/>
    <path fill="#F4E6C8" d="M50 66Q40 66 34 70Q38 84 50 88Z"/><path fill="none" stroke="#8A6A45" stroke-width="2" stroke-linecap="round" d="M42 72q3 3 6 0M41 79q4 3 8 0"/><path fill="#D98E1F" d="M50 48Q44 52 46 58L50 68Z"/>`,
  hare: `<path fill="#CFC4D9" d="M50 42Q44 40 40 42Q40 16 30 4Q20 2 20 16Q21 34 30 48Q20 58 22 72Q26 90 50 94Z"/><path fill="#E7B9C6" d="M36 40Q36 20 29 10Q24 10 25 18Q26 32 33 42Z"/><path fill="#F6F1F8" d="M50 66Q38 64 32 72Q32 86 50 92Z"/><path fill="#F6F1F8" d="M50 42L46 52L50 62Z"/><ellipse cx="35" cy="60" rx="5.500" ry="6.500" fill="#241A30"/><circle cx="37" cy="57.500" r="2" fill="#fff"/><path fill="#C9788E" d="M50 70Q44 69 45 73Q47 76 50 77Z"/><path fill="none" stroke="#7C6B8C" stroke-width="1.800" stroke-linecap="round" d="M50 77v5q-4 4-8 1M36 76L22 74M36 80L23 83"/>`,
  bear: `<circle cx="22" cy="26" r="14" fill="#5B3D27"/><circle cx="23" cy="27" r="7.500" fill="#9A7049"/><path fill="#6F4B30" d="M50 18Q20 18 15 48Q12 76 32 88Q40 93 50 93Z"/><path fill="#83593A" d="M50 24Q28 26 24 44Q34 36 50 40Z"/><path fill="#E2C59C" d="M50 52Q34 52 31 70Q32 86 50 88Z"/><ellipse cx="33" cy="48" rx="4.500" ry="5.200" fill="#1D130D"/><circle cx="34.600" cy="46" r="1.700" fill="#fff"/><path fill="#1D130D" d="M50 55Q40 55 41 60Q43 66 50 67Z"/><path fill="none" stroke="#1D130D" stroke-width="2.400" stroke-linecap="round" d="M50 67v8q-5 5-10 2"/>`,
  stag: `<path fill="none" stroke="#7B5330" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round" d="M40 40Q28 34 24 22M24 22Q22 12 26 4M26 27Q16 26 10 16M33 35Q20 38 12 32"/><path fill="#A8733F" d="M36 50Q22 42 10 48Q16 60 34 58Z"/><path fill="#E5BE8E" d="M33 53Q24 48 16 50Q22 56 33 56Z"/><path fill="#B98248" d="M50 36Q38 34 34 46Q32 60 38 72Q40 92 50 94Z"/><path fill="#8E5E31" d="M50 36Q44 44 45 60L50 64Z"/><path fill="#F0D9B4" d="M50 74Q42 74 41 80Q43 92 50 94Z"/><path fill="#23170E" d="M36 54Q40 50 44 56Q40 60 36 54Z"/><circle cx="41" cy="54.500" r="1.300" fill="#fff"/><path fill="#23170E" d="M50 78Q43 78 44 82Q46 86 50 87Z"/>`,
  lynx: `<path fill="#2E3A40" d="M20 14L12 0L23 8Z"/><path fill="#A9BBC2" d="M50 26Q40 24 33 27L19 8Q12 24 16 40Q10 54 6 66L16 66L12 78L24 76L24 86Q38 94 50 94Z"/><path fill="#5E747D" d="M20 14Q15 26 17 36L29 28Z"/><path fill="#F7FAFA" d="M50 58Q36 56 28 66L24 76L24 86Q38 94 50 94Z"/><path fill="#5E747D" d="M50 26L46 30L48 42L50 44ZM38 28L40 38L43 30ZM14 50L24 52L13 55ZM12 60L22 60L11 65Z"/><path fill="#E0B23E" d="M27 50Q35 41 43 53Q34 58 27 50Z"/><ellipse cx="36" cy="50.500" rx="2.200" ry="4" fill="#152024"/><path fill="#B9737C" d="M50 64Q43 63 44 67Q46 71 50 72Z"/><path fill="none" stroke="#5E747D" stroke-width="2" stroke-linecap="round" d="M50 72v5q-4 5-10 2"/>`,
};
const lifeMirrored = half => `<g>${half}</g><g transform="translate(100,0) scale(-1,1)">${half}</g>`;
/* a shield in the color of the house, with a gold edge and the animal on it */
function lifeCrestDrawing(number) {
  const [, color, animal] = LIFE_SCHOOL_HOUSES[number],
    shield = 'M60 4Q86 16 114 12Q118 88 60 138Q2 88 6 12Q34 16 60 4Z';
  return `<path d="${shield}" fill="${color}"/><path d="M60 4Q86 16 114 12Q118 88 60 138Z" fill="#000" opacity=".13"/><path d="${shield}" fill="none" stroke="#7A5312" stroke-width="7" stroke-linejoin="round"/><path d="${shield}" fill="none" stroke="#E6B94F" stroke-width="4.600" stroke-linejoin="round"/><g transform="translate(19,23) scale(.82)">${lifeMirrored(LIFE_CREST_ANIMALS[animal])}</g>`;
}
const lifeCrest = (number, name = 'crest') =>
  number == null
    ? ''
    : `<svg class="${name}" viewBox="0 0 120 142" aria-hidden="true">${lifeCrestDrawing(number)}</svg>`;
/* red, green and blue of a hex color as hue (0 to 360), saturation and lightness (0 to 1) */
function lifeHueOf(hex) {
  const [r, g, b] = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255),
    high = Math.max(r, g, b),
    low = Math.min(r, g, b),
    gap = high - low,
    light = (high + low) / 2;
  if (!gap) return [0, 0, light];
  const turn = high === r ? ((g - b) / gap + 6) % 6 : high === g ? (b - r) / gap + 2 : (r - g) / gap + 4;
  return [turn * 60, gap / (1 - Math.abs(2 * light - 1)), light];
}
function lifeHexOf(hue, part, light) {
  const wide = part * Math.min(light, 1 - light),
    one = n => {
      const k = (n + hue / 30) % 12;
      return Math.round(255 * (light - wide * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
        .toString(16)
        .padStart(2, '0');
    };
  return '#' + one(0) + one(8) + one(4);
}
const lifeOutdoorColors = {};
/* the nearest color that a thing outdoors can have, about as light or dark as the color that was asked for */
function lifeOutdoor(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  if (lifeOutdoorColors[hex]) return lifeOutdoorColors[hex];
  const [hue, part, light] = lifeHueOf(hex);
  let to;
  if (part < 0.12) to = [hue, part, light];
  else if (hue < 18 || hue > 345) to = [8, Math.min(part, 0.52), light * 0.86];
  else if (hue <= 66) to = [light < 0.45 ? 28 : 40, Math.min(part, light < 0.45 ? 0.45 : 0.72), light];
  else if (hue < 200) to = [hue < 110 ? 92 : 128, Math.min(part, 0.3), light * 0.74];
  else if (hue < 242) to = [212, Math.min(part, 0.38), light * 0.88];
  else if (hue < 300) to = light < 0.35 ? [28, 0.24, light] : [38, 0.1, light * 0.92];
  else to = [338, Math.min(part, 0.34), light * 0.84];
  return (lifeOutdoorColors[hex] = lifeHexOf(...to));
}
const lifeOutdoorDrawing = svg => svg.replace(/#[0-9a-f]{6}\b/gi, lifeOutdoor);
/* what the letters of a year stand for: the picture, the word on the space and how it stands out */
const LIFE_SCHOOL_SPACES = {
  c: ['spellbook', 'CLASS', 'slate'],
  a: ['lantern', 'ADVENTURE', 'moss'],
  r: ['owl', 'CREATURE', 'bark'],
  m: ['ghost', 'MISCHIEF', 'dark'],
  s: ['wand', 'SPELL', 'plum'],
  t: ['chest', 'TREASURE', 'sand'],
  b: ['broom', 'MATCH', 'clay'],
  d: ['hat', 'DUEL', 'clay'],
  F: ['cup', 'FEAST', 'gold'],
  S: ['star', '', 'red'],
};
/* what the banner beside each stop says, and the short word on its space */
const LIFE_SCHOOL_STOPS = ['PICK CLASSES', 'FIND A PET', 'JOIN A CLUB', 'BIG EXAMS', 'TOURNAMENT', 'HOUSE CUP'];
const LIFE_STOP_WORDS = ['CLASSES', 'PET', 'CLUB', 'EXAMS', 'CONTEST', 'HOUSE CUP'];
const LIFE_SPACE_LOOKS = {
  slate: ['#4D6680', '#DCE6EE', '#FFFFFF'],
  moss: ['#5E7A4B', '#E4EBC8', '#FFFFFF'],
  bark: ['#8A5E3A', '#F0DCBC', '#FFFFFF'],
  plum: ['#6E5468', '#EBD9E4', '#FFFFFF'],
  sand: ['#E3C88E', '#9A7436', '#4E3714'],
  clay: ['#A5664A', '#F6DEC6', '#FFFFFF'],
  dark: ['#4B4A4D', '#B9B5AD', '#F1EEE6'],
  gold: ['#E0A93A', '#FFF0C0', '#4A3208'],
  red: ['#A93A32', '#F6DCC0', '#FFFFFF'],
};
function lifeSchoolSpace(i) {
  const [x, y, a] = lifePosition(i),
    { t, number } = LIFE_ON_ROAD[i],
    [face, name, kind] = LIFE_SCHOOL_SPACES[t],
    /* a class has the picture of its subject */
    picture = t === 'c' ? LIFE_SCHOOL_CLASSES[Math.floor(number / 3)][1] : face,
    word = name || LIFE_STOP_WORDS[number],
    turned = Math.cos(a) < 0 ? 180 : 0,
    [tile, line, ink] = LIFE_SPACE_LOOKS[kind];
  return `<g transform="translate(${lifeFixed(x)},${lifeFixed(y)}) rotate(${((a * 180) / Math.PI + turned).toFixed(1)})"><rect x="-15" y="-15" width="30" height="30" rx="3.500" fill="${tile}"/><rect x="-13.300" y="-13.300" width="26.600" height="26.600" rx="2.400" fill="none" stroke="${line}" stroke-width=".8"/><g transform="translate(-7.700,-11.500) scale(.48)">${lifeOutdoorDrawing(lifeArt(picture))}</g><text y="10" text-anchor="middle" font-family="Lavi Display,sans-serif" font-size="${Math.min(5.4, 30 / word.length).toFixed(1)}" fill="${ink}">${word}</text></g>`;
}
/* a soft old hat with a face; the brim moves when it talks */
const LIFE_HAT_DRAWING = `<svg class="hat" viewBox="0 0 240 230" aria-hidden="true"><defs><linearGradient id="hatCloth" x1="0" x2="1"><stop offset="0" stop-color="#5A4A7E"/><stop offset=".45" stop-color="#46386A"/><stop offset="1" stop-color="#2B2148"/></linearGradient><linearGradient id="hatBand" x1="0" x2="1"><stop offset="0" stop-color="#D9A93E"/><stop offset="1" stop-color="#9A6E1C"/></linearGradient></defs>
<ellipse cx="120" cy="204" rx="112" ry="20" fill="#1A1230" opacity=".35"/>
<path fill="url(#hatCloth)" d="M52 176Q66 116 92 84Q108 62 112 40Q120 10 160 6Q190 4 206 26Q182 20 170 34Q160 48 170 80Q184 126 190 176Q120 204 52 176Z"/>
<path fill="#1E1638" opacity=".35" d="M112 40Q128 54 166 44Q160 56 170 80Q184 126 190 176Q170 186 146 188Q160 110 112 40Z"/>
<path fill="none" stroke="#7C6AA6" stroke-width="3" stroke-linecap="round" opacity=".7" d="M88 98Q112 108 132 98M78 118Q92 126 104 124"/>
<path fill="url(#hatBand)" d="M52 176Q56 160 60 150Q120 176 184 150Q188 164 190 176Q120 204 52 176Z"/>
<g class="brim"><path fill="url(#hatCloth)" d="M10 190Q8 172 50 172Q120 198 192 172Q232 172 230 190Q226 214 120 216Q14 214 10 190Z"/><path fill="none" stroke="#7C6AA6" stroke-width="2.500" opacity=".6" d="M18 192Q60 208 120 208T222 192"/></g>
<path fill="#1A1230" d="M88 130Q98 120 110 128Q100 138 88 130ZM134 128Q146 120 156 130Q146 138 134 128Z"/><circle cx="101" cy="129" r="2.400" fill="#F6E3A8"/><circle cx="147" cy="129" r="2.400" fill="#F6E3A8"/>
<path fill="none" stroke="#2B2148" stroke-width="4" stroke-linecap="round" d="M84 120Q96 110 110 118M134 118Q148 110 160 120"/>
<path class="mouth" fill="#1A1230" d="M100 150Q122 160 146 149Q140 166 122 166Q106 165 100 150Z"/>
<path fill="#E6B94F" d="M196 20l3.400 7.400 8 1-6 5.400 1.600 8-7-4-7 4 1.600-8-6-5.400 8-1z"/></svg>`;
/* the great hall: stone arches, a round window with colored glass, and candles that hang in the air */
const LIFE_HALL_DRAWING = (() => {
  const arch = x =>
    `<path d="M${x} 900V430Q${x} 300 ${x + 110} 230Q${x + 220} 300 ${x + 220} 430V900Z" fill="#3a3350"/><path d="M${x + 16} 900V434Q${x + 16} 314 ${x + 110} 252Q${x + 204} 314 ${x + 204} 434V900Z" fill="url(#hallNight)"/><path d="M${x + 110} 252V900M${x + 16} 560H${x + 204}M${x + 16} 740H${x + 204}" stroke="#3a3350" stroke-width="9"/>${[
      [46, 350],
      [150, 400],
      [70, 480],
      [160, 620],
      [52, 660],
    ]
      .map(([a, b]) => `<circle cx="${x + a}" cy="${b}" r="2.600" fill="#fff3c9"/>`)
      .join('')}`;
  const lifeCandle = ([x, y, s]) =>
    `<g transform="translate(${x},${y}) scale(${s})"><circle r="46" cy="-14" fill="url(#hallGlow)"/><path d="M-7 0h14v44q-7 5-14 0z" fill="#F7EBCF"/><path d="M-7 0h5v46l-5-2z" fill="#D9C49A"/><path d="M0-26q9 12 0 24-9-12 0-24z" fill="#FFC44D"/><path d="M0-17q4 7 0 14-4-7 0-14z" fill="#FFF6D6"/></g>`;
  const petals = ['#B4482E', '#3B5C9C', '#775596', '#3E7448', '#B27A17', '#2F8792'];
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="hallStone" x2="0" y2="1"><stop offset="0" stop-color="#5d5566"/><stop offset=".6" stop-color="#8a7665"/><stop offset="1" stop-color="#6b5443"/></linearGradient><linearGradient id="hallNight" x2="0" y2="1"><stop offset="0" stop-color="#1d2749"/><stop offset="1" stop-color="#4b5f8f"/></linearGradient><radialGradient id="hallGlow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient><linearGradient id="hallFloor" x2="0" y2="1"><stop offset="0" stop-color="#4f3a2c"/><stop offset="1" stop-color="#7d5c40"/></linearGradient><pattern id="hallBricks" width="150" height="76" patternUnits="userSpaceOnUse"><path d="M0 1H150M0 39H150M40 1V39M115 39V76" stroke="#3b2d2a" stroke-opacity=".28" stroke-width="2.500" fill="none"/><path d="M0 4H150M0 42H150" stroke="#fff" stroke-opacity=".07" stroke-width="2"/></pattern></defs>
    <path d="M0 0H1600V900H0Z" fill="url(#hallStone)"/><path d="M0 0H1600V900H0Z" fill="url(#hallBricks)"/>${[70, 1310].map(arch).join('')}
    <circle cx="800" cy="330" r="172" fill="#3a3350"/>${petals.map((color, k) => `<path transform="rotate(${k * 60} 800 330)" d="M800 318Q736 250 760 190Q800 158 840 190Q864 250 800 318Z" fill="${color}" stroke="#2c2640" stroke-width="7"/><path transform="rotate(${k * 60} 800 330)" d="M800 300Q764 250 776 202Q790 186 800 184Z" fill="#fff" opacity=".2"/>`).join('')}<circle cx="800" cy="330" r="30" fill="#E6B94F" stroke="#2c2640" stroke-width="7"/>
    <path d="M330 900V250Q330 120 440 60H480V900ZM1270 900V250Q1270 120 1160 60H1120V900Z" fill="#a08a75"/><path d="M330 900V250Q330 120 440 60H452Q368 130 368 250V900ZM1270 900V250Q1270 120 1160 60H1148Q1232 130 1232 250V900Z" fill="#6f5d53"/><path d="M0 0H1600V64H0Z" fill="#4a3429"/><path d="M0 64H1600V76H0Z" fill="#2c1f19"/>
    <path d="M0 770H1600V900H0Z" fill="url(#hallFloor)"/><path d="M0 770H1600M0 806H1600M0 850H1600" stroke="#3a281d" stroke-width="3" opacity=".6"/><ellipse cx="800" cy="850" rx="760" ry="70" fill="#FFD98A" opacity=".16"/>
    ${[
      [250, 190, 1],
      [560, 150, 0.8],
      [1040, 170, 0.9],
      [1390, 190, 1],
      [520, 420, 0.7],
      [1085, 440, 0.75],
      [30, 420, 0.9],
      [1560, 440, 0.9],
    ]
      .map(lifeCandle)
      .join('')}</svg>`;
})();
const LIFE_SCHOOL_CARD_COLORS = {
  MISCHIEF: '#6B6470',
  DUEL: '#A5664A',
  'BROOM MATCH': '#A5664A',
  'GREAT FEAST': '#B8801F',
  ADVENTURE: '#5E7A4B',
  CREATURE: '#8A5E3A',
  'A NEW PET': '#8A5E3A',
  'SPELL CARD': '#77567A',
  TREASURE: '#A07A2A',
  STOP: '#A93A32',
  'THE HOUSE CUP': '#A93A32',
};
