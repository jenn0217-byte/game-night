const SKIN = [
  '#FFEFE4',
  '#FDE2CF',
  '#F7D2B3',
  '#F0C29C',
  '#EDB98A',
  '#DFA676',
  '#D09060',
  '#BC7B4F',
  '#A06640',
  '#8E5A39',
  '#6A3E26',
  '#472A19',
];
const HAIR_COLORS = [
  '#1F1A17',
  '#3A2418',
  '#4A2E1F',
  '#7B4A2A',
  '#9B5B32',
  '#B5763C',
  '#E0B46A',
  '#F3DD9A',
  '#C2452D',
  '#E2683A',
  '#A3A3A8',
  '#F4F4F4',
  '#EE73AC',
  '#B04A8C',
  '#7064E0',
  '#36A7C9',
  '#2DBE8C',
];
const EYE_COLORS = ['#3B2A20', '#6B4A2B', '#9A6A3A', '#2E6DA4', '#5BA6D8', '#4E8F5A', '#7A8A99', '#8A5BB8', '#C0392B'];
const LIP_COLORS = ['#5A2E2A', '#9E5A50', '#B34A5C', '#D23B4F', '#E86F8A', '#C77D5E', '#7A2E4A', '#4A2B3A'];
const CLOTH = [
  '#FF4F8B',
  '#FF8FB8',
  '#C9302C',
  '#FF7A3D',
  '#FFC93C',
  '#2DBE8C',
  '#0E8F6E',
  '#7FB8E6',
  '#3D7BFF',
  '#2F3D63',
  '#8B5CF6',
  '#C3A6FF',
  '#8B5A3C',
  '#E8D9C0',
  '#F4F4F4',
  '#6B7189',
  '#1E2233',
];
const PANTS = [
  '#2F3D63',
  '#3B6E9E',
  '#7FB8E6',
  '#1E2233',
  '#6B7189',
  '#8B5A3C',
  '#C9B79C',
  '#FF8FB8',
  '#2DBE8C',
  '#C9302C',
];
const GLASSES_COLORS = [
  '#1E2233',
  '#8B5A3C',
  '#C9302C',
  '#FF4F8B',
  '#3D7BFF',
  '#2DBE8C',
  '#D4A017',
  '#8B5CF6',
  '#F4F4F4',
];
const HAIR_CLIP_COLORS = ['#FF4F8B', '#FFC93C', '#3D7BFF', '#2DBE8C', '#8B5CF6', '#F4F4F4', '#1E2233', '#C9302C'];
const STREAK = [null, '#FF4F8B', '#8B5CF6', '#36A7C9', '#2DBE8C', '#F3DD9A', '#F4F4F4', '#C2452D'];
const BLUSH_COLORS = ['#FF7FA0', '#FF9A76', '#E05A7A', '#C77D9E'];
const SHADOW = [null, '#C3A6FF', '#FF8FB8', '#7FB8E6', '#E8B26A', '#6E5A4E', '#2DBE8C'];

const BASE = {
  skin: 4,
  face: 0,
  fw: 1,
  blush: 1,
  blc: 0,
  freck: 0,
  mole: 0,
  dimp: 0,
  paint: 0,
  hb: 2,
  hf: 4,
  hc: 3,
  flip: 0,
  streak: 0,
  hacc: 0,
  haccc: 0,
  eye: 2,
  ec: 1,
  es: 1,
  ey: 0,
  eg: 24,
  et: 4,
  shadow: 0,
  brow: 2,
  bw: 1,
  by: 0,
  bc: -1,
  nose: 0,
  ns: 1,
  ny: 0,
  mouth: 0,
  lc: 2,
  ms: 1,
  my: 0,
  fh: 0,
  gl: 0,
  gc: 0,
  ear: 1,
  nring: 0,
  top: 1,
  tc: 0,
  tc2: 14,
  bot: 0,
  pc: 0,
  shoe: 16,
  h: 1,
  b: 1,
  hat: 0,
  hatc: 0,
  win: 'cheer',
  lose: 'pout',
};
Object.assign(BASE, { ew: 1, bs: 1, bg: 0, bt: 0, mw: 1, gs: 1, gy: 0 });
const LOOK_1 = { ...BASE };
const LOOK_2 = {
  ...BASE,
  skin: 2,
  face: 2,
  freck: 1,
  hb: 9,
  hf: 1,
  hc: 6,
  flip: 1,
  streak: 1,
  eye: 6,
  ec: 3,
  es: 1.05,
  ey: -2,
  eg: 25,
  et: 2,
  shadow: 1,
  brow: 0,
  by: -2,
  nose: 2,
  mouth: 4,
  lc: 3,
  gl: 1,
  gc: 4,
  ear: 2,
  top: 3,
  tc: 2,
  bot: 2,
  pc: 3,
  h: 0.95,
  b: 0.95,
  hat: 0,
  win: 'smug',
  lose: 'angry',
};

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255;
  const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
};
const CAP = `M38 104 Q36 40 100 38 Q164 40 162 104Z`;

/* Gradient ids are unique per picture, so many avatars on one screen never mix colours */
let gradientList = [],
  gradientPrefix = '';
function beginGradients() {
  gradientList = [];
  gradientPrefix = 'GQZ_';
}
/*
 * ids come from a hash of the picture itself (svgWrap swaps GQZ_ for it): the same picture gives
 * the same markup on every render, so view diffing / fast paths still match
 */
function gradientHash(t) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function gradientDefs() {
  return gradientList.length ? '<defs>' + gradientList.map(x => x.s).join('') + '</defs>' : '';
}
function gradientFill(kind, c) {
  if (!gradientPrefix || !c || c[0] !== '#') return c;
  const id = gradientPrefix + kind + c.slice(1);
  if (!gradientList.some(x => x.id === id)) {
    let s;
    if (kind === 'skin')
      s = `<radialGradient id="${id}" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="${shade(c, 0.13)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.15)}"/></radialGradient>`;
    else if (kind === 'hair')
      s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, 0.16)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.14)}"/></linearGradient>`;
    else
      s = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(c, -0.16)}"/><stop offset=".38" stop-color="${shade(c, 0.1)}"/><stop offset="1" stop-color="${shade(c, -0.22)}"/></linearGradient>`;
    gradientList.push({ id, s });
  }
  return `url(#${id})`;
}
/* hair: back style (length and shape) */
const HAIR_BACK_NAMES = [
  'Short',
  'Bob',
  'Shoulder',
  'Long',
  'Wavy',
  'Curly',
  'Top bun',
  'Space buns',
  'High pony',
  'Side pony',
  'Pigtails',
  'Braids',
  'Afro',
  'Shag',
  'Locs',
  'Mullet',
];
function hairBack(parts, hairColor) {
  const d0 = shade(hairColor, -0.18),
    fill = gradientFill('hair', d0),
    cap = `<path d="${CAP}" fill="${fill}"/>`;
  switch (parts.hb) {
    case 0:
      return '';
    case 1:
      return `<path d="M34 112 Q30 36 100 34 Q170 36 166 112 L168 168 Q142 178 128 160 L72 160 Q58 178 32 168Z" fill="${fill}"/>`;
    case 2:
      return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 L170 200 Q150 212 136 196 L64 196 Q50 212 30 200Z" fill="${fill}"/>`;
    case 3:
      return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 L174 236 Q100 252 26 236Z" fill="${fill}"/>`;
    case 4:
      return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 Q182 140 168 166 Q184 192 170 216 Q182 236 160 244 L40 244 Q18 236 30 216 Q16 192 32 166 Q18 140 34 110Z" fill="${fill}"/>`;
    case 5: {
      let s = '';
      for (let a = 150; a <= 390; a += 17) {
        const r = (a * Math.PI) / 180;
        s += `<circle cx="${100 + 70 * Math.cos(r)}" cy="${112 + 62 * Math.sin(r)}" r="22" fill="${fill}"/>`;
      }
      for (let y = 120; y <= 180; y += 20) {
        s += `<circle cx="32" cy="${y}" r="21" fill="${fill}"/><circle cx="168" cy="${y}" r="21" fill="${fill}"/>`;
      }
      return `<g>${s}</g><ellipse cx="100" cy="76" rx="70" ry="48" fill="${fill}"/>`;
    }
    case 6:
      return `<circle cx="100" cy="28" r="26" fill="${fill}"/>` + cap;
    case 7:
      return `<circle cx="50" cy="44" r="23" fill="${fill}"/><circle cx="150" cy="44" r="23" fill="${fill}"/>` + cap;
    case 8:
      return (
        `<path d="M112 34 Q178 20 176 80 Q174 140 186 190 Q168 204 154 186 Q150 120 140 70Z" fill="${fill}"/>` +
        cap +
        `<circle cx="128" cy="38" r="7" fill="#FF4F8B"/>`
      );
    case 9:
      return (
        cap +
        `<ellipse cx="170" cy="150" rx="17" ry="46" transform="rotate(-14 170 150)" fill="${fill}"/><circle cx="160" cy="104" r="8" fill="#FF4F8B"/>`
      );
    case 10:
      return (
        cap +
        `<ellipse cx="30" cy="156" rx="16" ry="34" transform="rotate(14 30 156)" fill="${fill}"/><ellipse cx="170" cy="156" rx="16" ry="34" transform="rotate(-14 170 156)" fill="${fill}"/><circle cx="38" cy="118" r="7" fill="#FF4F8B"/><circle cx="162" cy="118" r="7" fill="#FF4F8B"/>`
      );
    case 11: {
      let s = cap;
      for (const x of [40, 160])
        for (let i = 0; i < 6; i++)
          s += `<ellipse cx="${x + (i % 2 ? 3 : -3) * (x < 100 ? 1 : -1)}" cy="${124 + i * 18}" rx="11" ry="11" fill="${i % 2 ? fill : shade(d0, 0.08)}"/>`;
      return s + `<circle cx="40" cy="232" r="5" fill="#FF4F8B"/><circle cx="160" cy="232" r="5" fill="#FF4F8B"/>`;
    }
    case 12: {
      let s = `<circle cx="100" cy="98" r="88" fill="${fill}"/>`;
      for (let a = 0; a < 360; a += 24) {
        const r = (a * Math.PI) / 180;
        s += `<circle cx="${100 + 84 * Math.cos(r)}" cy="${98 + 84 * Math.sin(r)}" r="14" fill="${fill}"/>`;
      }
      return s;
    }
    case 13:
      return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 L172 150 L160 140 L168 184 L150 168 L150 196 L130 176 L70 176 L50 196 L50 168 L32 184 L40 140 L28 150Z" fill="${fill}"/>`;
    case 14: {
      let s = cap;
      for (let i = 0; i < 10; i++) {
        const x = 36 + i * 14.2,
          len = 150 + ((i * 37) % 30);
        s += `<rect x="${x - 6}" y="70" width="12" height="${len}" rx="6" fill="${i % 2 ? fill : shade(d0, 0.07)}"/>`;
      }
      return s;
    }
    case 15:
      return cap + `<path d="M44 120 L40 196 Q70 206 80 186 L120 186 Q130 206 160 196 L156 120Z" fill="${fill}"/>`;
  }
}
/* hair: bangs / front */
const HAIR_FRONT_NAMES = [
  'Slicked',
  'Blunt',
  'Side swept',
  'Curtain',
  'Choppy',
  'Wispy',
  'Pixie',
  'Curly fringe',
  'Buzz',
  'Side shave',
  'Spiky',
  'Middle part',
];
function hairFront(parts, color) {
  color = gradientFill('hair', color);
  const sh = `<path d="M70 50 Q92 40 118 45" stroke="#fff" stroke-opacity=".28" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  let front;
  switch (parts.hf) {
    case 0:
      front = `<path d="M38 106 Q40 40 100 38 Q160 40 162 106 Q150 62 100 60 Q50 62 38 106Z" fill="${color}"/>`;
      break;
    case 1:
      front = `<path d="M38 108 Q38 38 100 36 Q162 38 162 108 L158 88 Q100 82 42 88Z" fill="${color}"/>`;
      break;
    case 2:
      front = `<path d="M38 112 Q36 38 104 36 Q164 40 162 102 Q150 74 128 64 Q100 98 46 106Z" fill="${color}"/>`;
      break;
    case 3:
      front = `<path d="M38 112 Q38 38 100 36 Q162 38 162 112 Q156 78 104 60 L96 60 Q44 78 38 112Z" fill="${color}"/>`;
      break;
    case 4:
      front = `<path d="M38 106 Q40 40 100 38 Q160 40 162 106 Q156 76 132 66 Q118 88 84 86 Q62 86 50 76 Q40 88 38 106Z" fill="${color}"/>`;
      break;
    case 5:
      front = `<path d="M38 108 Q38 38 100 36 Q162 38 162 108 L156 84 L146 92 L138 80 L126 90 L116 78 L104 90 L94 78 L82 90 L72 80 L62 92 L52 82 L44 92Z" fill="${color}"/>`;
      break;
    case 6:
      front = `<path d="M38 102 Q40 34 104 36 Q160 40 162 98 Q150 70 120 62 Q112 82 80 80 Q56 78 44 90Z" fill="${color}"/><path d="M38 102 Q34 112 40 122 L44 100Z M162 98 Q166 110 160 120 L156 98Z" fill="${color}"/>`;
      break;
    case 7: {
      let s = '';
      for (let a = 20; a <= 160; a += 20) {
        const r = (a * Math.PI) / 180;
        s += `<circle cx="${100 + 58 * Math.cos(r)}" cy="${102 - 50 * Math.sin(r)}" r="17" fill="${color}"/>`;
      }
      front = s;
      break;
    }
    case 8:
      front = `<path d="M40 100 Q42 42 100 40 Q158 42 160 100 Q150 58 100 56 Q50 58 40 100Z" fill="${color}" opacity=".85"/>`;
      break;
    case 9:
      front = `<path d="M40 100 Q42 44 100 40 Q158 42 160 100 Q150 58 100 56 Q50 58 40 100Z" fill="${color}" opacity=".55"/><path d="M76 44 Q130 30 160 60 Q168 90 162 108 Q150 70 110 66 Q90 66 76 44Z" fill="${color}"/>`;
      break;
    case 10:
      front = `<path d="M40 104 L36 58 L56 66 L60 34 L80 52 L92 24 L106 48 L124 26 L132 54 L152 40 L150 68 L168 64 L160 104 Q150 62 100 60 Q50 62 40 104Z" fill="${color}"/>`;
      break;
    case 11:
      front = `<path d="M38 112 Q38 38 100 36 Q162 38 162 112 Q150 70 102 58 Q100 50 98 58 Q50 70 38 112Z" fill="${color}"/>`;
      break;
  }
  const st = STREAK[parts.streak]
    ? `<path d="M74 44 Q64 70 58 100" stroke="${STREAK[parts.streak]}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".95"/>`
    : '';
  return front + st + sh;
}
const HAIR_CLIP_NAMES = ['None', 'Clip', 'Headband', 'Flower', 'Bow', 'Scrunchie'];
function hairClipArt(parts) {
  const c = HAIR_CLIP_COLORS[parts.haccc];
  switch (parts.hacc) {
    case 1:
      return `<g transform="translate(140 66) rotate(-30)"><rect x="-12" y="-4" width="24" height="8" rx="4" fill="${c}"/><circle cx="-12" r="5" fill="${shade(c, -0.2)}"/></g>`;
    case 2:
      return `<path d="M38 96 Q40 40 100 38 Q160 40 162 96" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    case 3: {
      let s = '';
      for (let i = 0; i < 5; i++) {
        const a = (i * 72 * Math.PI) / 180;
        s += `<circle cx="${142 + 9 * Math.cos(a)}" cy="${62 + 9 * Math.sin(a)}" r="7" fill="${c}"/>`;
      }
      return s + `<circle cx="142" cy="62" r="5" fill="#FFC93C"/>`;
    }
    case 4:
      return `<g transform="translate(140 54) rotate(18)"><path d="M0 0 L-22 -13 L-22 13Z M0 0 L22 -13 L22 13Z" fill="${c}"/><circle r="6" fill="${shade(c, -0.2)}"/></g>`;
    case 5:
      return `<ellipse cx="100" cy="34" rx="20" ry="9" fill="${c}"/>`;
  }
  return '';
}
