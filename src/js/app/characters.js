/* characters */
var GCTC = [0, 8, 12, 16, 4, 5, 7, 10],
  gnSoon = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, ms || 1500))]);
var GCOLS = ['#FF2D87', '#1F6BFF', '#5D2C14', '#1C1C22', '#FFE81A', '#138613', '#66F5FF', '#560891'],
  GCOLN = ['Pink', 'Blue', 'Brown', 'Black', 'Yellow', 'Green', 'Sky', 'Purple'];
const CH = (() => {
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
  const HAIRC = [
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
  const EYEC = ['#3B2A20', '#6B4A2B', '#9A6A3A', '#2E6DA4', '#5BA6D8', '#4E8F5A', '#7A8A99', '#8A5BB8', '#C0392B'];
  const LIPC = ['#5A2E2A', '#9E5A50', '#B34A5C', '#D23B4F', '#E86F8A', '#C77D5E', '#7A2E4A', '#4A2B3A'];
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
  const GLC = ['#1E2233', '#8B5A3C', '#C9302C', '#FF4F8B', '#3D7BFF', '#2DBE8C', '#D4A017', '#8B5CF6', '#F4F4F4'];
  const ACC = ['#FF4F8B', '#FFC93C', '#3D7BFF', '#2DBE8C', '#8B5CF6', '#F4F4F4', '#1E2233', '#C9302C'];
  const STREAK = [null, '#FF4F8B', '#8B5CF6', '#36A7C9', '#2DBE8C', '#F3DD9A', '#F4F4F4', '#C2452D'];
  const BLUSHC = ['#FF7FA0', '#FF9A76', '#E05A7A', '#C77D9E'];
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
  let GDL = [],
    GPF = '',
    GCNT = 0;
  function GBEGIN() {
    GDL = [];
    GPF = 'GQZ_';
    GCNT++;
  }
  /*
   * ids come from a hash of the picture itself (svgWrap swaps GQZ_ for it): the same picture gives
   * the same markup on every render, so view diffing / fast paths still match
   */
  function GHASH(t) {
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) {
      h ^= t.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function GDEFS() {
    return GDL.length ? '<defs>' + GDL.map(x => x.s).join('') + '</defs>' : '';
  }
  function GR(kind, c) {
    if (!GPF || !c || c[0] !== '#') return c;
    const id = GPF + kind + c.slice(1);
    if (!GDL.some(x => x.id === id)) {
      let s;
      if (kind === 'skin')
        s = `<radialGradient id="${id}" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="${shade(c, 0.13)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.15)}"/></radialGradient>`;
      else if (kind === 'hair')
        s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, 0.16)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.14)}"/></linearGradient>`;
      else
        s = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(c, -0.16)}"/><stop offset=".38" stop-color="${shade(c, 0.1)}"/><stop offset="1" stop-color="${shade(c, -0.22)}"/></linearGradient>`;
      GDL.push({ id, s });
    }
    return `url(#${id})`;
  }
  /* hair: back style (length and shape) */
  const HB_N = [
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
  function hairBack(p, c) {
    const d0 = shade(c, -0.18),
      d = GR('hair', d0),
      cap = `<path d="${CAP}" fill="${d}"/>`;
    switch (p.hb) {
      case 0:
        return '';
      case 1:
        return `<path d="M34 112 Q30 36 100 34 Q170 36 166 112 L168 168 Q142 178 128 160 L72 160 Q58 178 32 168Z" fill="${d}"/>`;
      case 2:
        return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 L170 200 Q150 212 136 196 L64 196 Q50 212 30 200Z" fill="${d}"/>`;
      case 3:
        return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 L174 236 Q100 252 26 236Z" fill="${d}"/>`;
      case 4:
        return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 Q182 140 168 166 Q184 192 170 216 Q182 236 160 244 L40 244 Q18 236 30 216 Q16 192 32 166 Q18 140 34 110Z" fill="${d}"/>`;
      case 5: {
        let s = '';
        for (let a = 150; a <= 390; a += 17) {
          const r = (a * Math.PI) / 180;
          s += `<circle cx="${100 + 70 * Math.cos(r)}" cy="${112 + 62 * Math.sin(r)}" r="22" fill="${d}"/>`;
        }
        for (let y = 120; y <= 180; y += 20) {
          s += `<circle cx="32" cy="${y}" r="21" fill="${d}"/><circle cx="168" cy="${y}" r="21" fill="${d}"/>`;
        }
        return `<g>${s}</g><ellipse cx="100" cy="76" rx="70" ry="48" fill="${d}"/>`;
      }
      case 6:
        return `<circle cx="100" cy="28" r="26" fill="${d}"/>` + cap;
      case 7:
        return `<circle cx="50" cy="44" r="23" fill="${d}"/><circle cx="150" cy="44" r="23" fill="${d}"/>` + cap;
      case 8:
        return (
          `<path d="M112 34 Q178 20 176 80 Q174 140 186 190 Q168 204 154 186 Q150 120 140 70Z" fill="${d}"/>` +
          cap +
          `<circle cx="128" cy="38" r="7" fill="#FF4F8B"/>`
        );
      case 9:
        return (
          cap +
          `<ellipse cx="170" cy="150" rx="17" ry="46" transform="rotate(-14 170 150)" fill="${d}"/><circle cx="160" cy="104" r="8" fill="#FF4F8B"/>`
        );
      case 10:
        return (
          cap +
          `<ellipse cx="30" cy="156" rx="16" ry="34" transform="rotate(14 30 156)" fill="${d}"/><ellipse cx="170" cy="156" rx="16" ry="34" transform="rotate(-14 170 156)" fill="${d}"/><circle cx="38" cy="118" r="7" fill="#FF4F8B"/><circle cx="162" cy="118" r="7" fill="#FF4F8B"/>`
        );
      case 11: {
        let s = cap;
        for (const x of [40, 160])
          for (let i = 0; i < 6; i++)
            s += `<ellipse cx="${x + (i % 2 ? 3 : -3) * (x < 100 ? 1 : -1)}" cy="${124 + i * 18}" rx="11" ry="11" fill="${i % 2 ? d : shade(d0, 0.08)}"/>`;
        return s + `<circle cx="40" cy="232" r="5" fill="#FF4F8B"/><circle cx="160" cy="232" r="5" fill="#FF4F8B"/>`;
      }
      case 12: {
        let s = `<circle cx="100" cy="98" r="88" fill="${d}"/>`;
        for (let a = 0; a < 360; a += 24) {
          const r = (a * Math.PI) / 180;
          s += `<circle cx="${100 + 84 * Math.cos(r)}" cy="${98 + 84 * Math.sin(r)}" r="14" fill="${d}"/>`;
        }
        return s;
      }
      case 13:
        return `<path d="M34 110 Q30 34 100 32 Q170 34 166 110 L172 150 L160 140 L168 184 L150 168 L150 196 L130 176 L70 176 L50 196 L50 168 L32 184 L40 140 L28 150Z" fill="${d}"/>`;
      case 14: {
        let s = cap;
        for (let i = 0; i < 10; i++) {
          const x = 36 + i * 14.2,
            len = 150 + ((i * 37) % 30);
          s += `<rect x="${x - 6}" y="70" width="12" height="${len}" rx="6" fill="${i % 2 ? d : shade(d0, 0.07)}"/>`;
        }
        return s;
      }
      case 15:
        return cap + `<path d="M44 120 L40 196 Q70 206 80 186 L120 186 Q130 206 160 196 L156 120Z" fill="${d}"/>`;
    }
  }
  /* hair: bangs / front */
  const HF_N = [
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
  function hairFront(p, c) {
    c = GR('hair', c);
    const sh = `<path d="M70 50 Q92 40 118 45" stroke="#fff" stroke-opacity=".28" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    let f;
    switch (p.hf) {
      case 0:
        f = `<path d="M38 106 Q40 40 100 38 Q160 40 162 106 Q150 62 100 60 Q50 62 38 106Z" fill="${c}"/>`;
        break;
      case 1:
        f = `<path d="M38 108 Q38 38 100 36 Q162 38 162 108 L158 88 Q100 82 42 88Z" fill="${c}"/>`;
        break;
      case 2:
        f = `<path d="M38 112 Q36 38 104 36 Q164 40 162 102 Q150 74 128 64 Q100 98 46 106Z" fill="${c}"/>`;
        break;
      case 3:
        f = `<path d="M38 112 Q38 38 100 36 Q162 38 162 112 Q156 78 104 60 L96 60 Q44 78 38 112Z" fill="${c}"/>`;
        break;
      case 4:
        f = `<path d="M38 106 Q40 40 100 38 Q160 40 162 106 Q156 76 132 66 Q118 88 84 86 Q62 86 50 76 Q40 88 38 106Z" fill="${c}"/>`;
        break;
      case 5:
        f = `<path d="M38 108 Q38 38 100 36 Q162 38 162 108 L156 84 L146 92 L138 80 L126 90 L116 78 L104 90 L94 78 L82 90 L72 80 L62 92 L52 82 L44 92Z" fill="${c}"/>`;
        break;
      case 6:
        f = `<path d="M38 102 Q40 34 104 36 Q160 40 162 98 Q150 70 120 62 Q112 82 80 80 Q56 78 44 90Z" fill="${c}"/><path d="M38 102 Q34 112 40 122 L44 100Z M162 98 Q166 110 160 120 L156 98Z" fill="${c}"/>`;
        break;
      case 7: {
        let s = '';
        for (let a = 20; a <= 160; a += 20) {
          const r = (a * Math.PI) / 180;
          s += `<circle cx="${100 + 58 * Math.cos(r)}" cy="${102 - 50 * Math.sin(r)}" r="17" fill="${c}"/>`;
        }
        f = s;
        break;
      }
      case 8:
        f = `<path d="M40 100 Q42 42 100 40 Q158 42 160 100 Q150 58 100 56 Q50 58 40 100Z" fill="${c}" opacity=".85"/>`;
        break;
      case 9:
        f = `<path d="M40 100 Q42 44 100 40 Q158 42 160 100 Q150 58 100 56 Q50 58 40 100Z" fill="${c}" opacity=".55"/><path d="M76 44 Q130 30 160 60 Q168 90 162 108 Q150 70 110 66 Q90 66 76 44Z" fill="${c}"/>`;
        break;
      case 10:
        f = `<path d="M40 104 L36 58 L56 66 L60 34 L80 52 L92 24 L106 48 L124 26 L132 54 L152 40 L150 68 L168 64 L160 104 Q150 62 100 60 Q50 62 40 104Z" fill="${c}"/>`;
        break;
      case 11:
        f = `<path d="M38 112 Q38 38 100 36 Q162 38 162 112 Q150 70 102 58 Q100 50 98 58 Q50 70 38 112Z" fill="${c}"/>`;
        break;
    }
    const st = STREAK[p.streak]
      ? `<path d="M74 44 Q64 70 58 100" stroke="${STREAK[p.streak]}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".95"/>`
      : '';
    return f + st + sh;
  }
  const HACC_N = ['None', 'Clip', 'Headband', 'Flower', 'Bow', 'Scrunchie'];
  function hairAcc(p) {
    const c = ACC[p.haccc];
    switch (p.hacc) {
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

  /* face */
  const FACE_N = ['Round', 'Oval', 'Heart', 'Square', 'Long', 'Chubby'];
  function face(p, skin) {
    skin = GR('skin', skin);
    const t = `transform="translate(100 112) scale(${p.fw} 1) translate(-100 -112)"`;
    let f;
    switch (p.face) {
      case 0:
        f = `<ellipse cx="100" cy="112" rx="62" ry="64" fill="${skin}"/>`;
        break;
      case 1:
        f = `<ellipse cx="100" cy="114" rx="56" ry="70" fill="${skin}"/>`;
        break;
      case 2:
        f = `<path d="M100 182 C68 176 38 150 38 108 C38 64 66 46 100 46 C134 46 162 64 162 108 C162 150 132 176 100 182Z" fill="${skin}"/>`;
        break;
      case 3:
        f = `<rect x="40" y="48" width="120" height="130" rx="36" fill="${skin}"/>`;
        break;
      case 4:
        f = `<rect x="44" y="44" width="112" height="144" rx="54" fill="${skin}"/>`;
        break;
      case 5:
        f = `<path d="M100 48 C142 48 164 76 166 112 C168 160 136 180 100 180 C64 180 32 160 34 112 C36 76 58 48 100 48Z" fill="${skin}"/>`;
        break;
    }
    return `<g ${t}>${f}</g>`;
  }
  const earX = p => [62, 56, 62, 60, 56, 66][p.face] * p.fw;
  const PAINT_N = ['None', 'Heart', 'Star', 'Hearts', 'Whiskers', 'Rainbow'];
  function paint(p) {
    switch (p.paint) {
      case 1:
        return `<path transform="translate(${100 + p.eg + 16} 150) scale(.5)" d="M0 14 C-22 0 -16 -14 -7 -12 C-3 -11 0 -8 0 -5 C0 -8 3 -11 7 -12 C16 -14 22 0 0 14Z" fill="#FF4F8B"/>`;
      case 2:
        return `<path transform="translate(${100 + p.eg + 16} 150) scale(.6)" d="M0 -12 L3.5 -4 L12 -4 L5 1.5 L7.5 10 L0 5 L-7.5 10 L-5 1.5 L-12 -4 L-3.5 -4Z" fill="#FFC93C"/>`;
      case 3:
        return [-1, 1]
          .map(
            s =>
              `<path transform="translate(${100 + s * (p.eg + 16)} 150) scale(.45)" d="M0 14 C-22 0 -16 -14 -7 -12 C-3 -11 0 -8 0 -5 C0 -8 3 -11 7 -12 C16 -14 22 0 0 14Z" fill="#FF4F8B"/>`,
          )
          .join('');
      case 4:
        return [-1, 1]
          .map(
            s =>
              `<g stroke="#3A2A2A" stroke-width="1.6" stroke-linecap="round"><path d="M${100 + s * 28} 150 l${s * 20} -4 M${100 + s * 28} 154 l${s * 20} 2"/></g>`,
          )
          .join('');
      case 5:
        return `<g transform="translate(${100 + p.eg + 16} 152)" fill="none" stroke-width="2.4"><path d="M-9 0 A9 9 0 0 1 9 0" stroke="#FF4F4F"/><path d="M-6.5 0 A6.5 6.5 0 0 1 6.5 0" stroke="#FFC93C"/><path d="M-4 0 A4 4 0 0 1 4 0" stroke="#3D7BFF"/></g>`;
    }
    return '';
  }

  /* eyes */
  const EYE_N = ['Dot', 'Big', 'Lashes', 'Sleepy', 'Smiley', 'Wide', 'Cat eye', 'Sparkle'];
  function eye(p, s, mood, skin) {
    const c = EYEC[p.ec],
      dk = '#22182A';
    let st = p.eye;
    if (mood === 'cheer') st = 4;
    if (mood === 'sleepy') st = -1;
    if (mood === 'cry') st = -2;
    if (mood === 'shocked') st = -3;
    if (mood === 'smug') st = -4;
    const big = `<ellipse rx="11.5" ry="9.5" fill="#fff"/><circle cy="1" r="7" fill="${c}"/><circle cy="1.4" r="3.6" fill="${dk}"/><circle cx="2.6" cy="-2" r="2" fill="#fff"/><path d="M-11.5 1 Q0 -15 11.5 1" stroke="${dk}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    let g;
    switch (st) {
      case 0:
        g = `<ellipse rx="5.5" ry="7.5" fill="${dk}"/><circle cx="1.6" cy="-2.6" r="1.6" fill="#fff"/>`;
        break;
      case 1:
        g = big;
        break;
      case 2:
        g =
          big +
          `<path d="M6 -10 L12 -15 M9.5 -6 L16 -9" stroke="${dk}" stroke-width="2.4" stroke-linecap="round"/><path d="M-11 -2 Q0 -16 11 -2" stroke="${dk}" stroke-width="2.6" fill="none"/>`;
        break;
      case 3:
        g = `<path d="M-10 0 A10 10 0 0 0 10 0Z" fill="#fff"/><path d="M-6 0 A6.5 6.5 0 0 0 6 0Z" fill="${c}"/><circle cy="1.8" r="2.6" fill="${dk}"/><path d="M-11 0 L11 0" stroke="${dk}" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      case 4:
        g = `<path d="M-9 3 Q0 -8 9 3" stroke="${dk}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
        break;
      case 5:
        g = `<circle r="13" fill="#fff"/><circle r="7" fill="${c}"/><circle r="3.4" fill="${dk}"/><circle cx="2.6" cy="-2.6" r="2" fill="#fff"/>`;
        break;
      case 6:
        g = `<path d="M-12 2 Q0 -12 12 -3 Q2 10 -12 2Z" fill="#fff"/><circle cy="-1" r="6.5" fill="${c}"/><circle cy="-1" r="3.4" fill="${dk}"/><circle cx="2" cy="-3.4" r="1.8" fill="#fff"/><path d="M-12 2 Q0 -12 12 -3 L17 -8" stroke="${dk}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
        break;
      case 7:
        g = big + `<path d="M-3 -2 L-1 -6 L1 -2 L5 0 L1 2 L-1 6 L-3 2 L-7 0Z" fill="#fff"/>`;
        break;
      case -1:
        g = `<path d="M-10 2 Q0 7 10 2" stroke="${dk}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
        break;
      case -2:
        g = `<path d="M-9 -1 Q0 7 9 -1" stroke="${dk}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-4 6 Q-6 18 -3 34" stroke="#6FC3FF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
        break;
      case -3:
        g = `<circle r="12" fill="#fff" stroke="${dk}" stroke-width="2"/><circle r="3.2" fill="${dk}"/>`;
        break;
      case -4:
        g =
          big +
          `<path d="M-13 -14 L13 -14 L13 -1 L-13 -1Z" fill="${shade(skin, 0.05)}"/><path d="M-12 -1 L12 -1" stroke="${dk}" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
    }
    if (mood === 'angry')
      g += `<path d="M-15 -18 L15 -18 L15 -11 L-15 -1Z" fill="${shade(skin, 0.05)}"/><path d="M-13 -2 L13 -11" stroke="${dk}" stroke-width="2.6" stroke-linecap="round"/>`;
    const sh =
      SHADOW[p.shadow] && st >= 0 && st !== 4
        ? `<ellipse cy="-8" rx="13" ry="7" fill="${SHADOW[p.shadow]}" opacity=".6"/>`
        : '';
    const x = 100 + s * p.eg,
      y = 124 + p.ey,
      k = p.es * 0.86;
    return `<g class="cheye"><g transform="translate(${x} ${y}) rotate(${s * p.et}) scale(${s * k * (p.ew || 1)} ${k})">${sh}${g}</g></g>`;
  }
  const BROW_N = ['Thin', 'Thick', 'Arched', 'Straight', 'Bushy', 'Soft dots'];
  function brow(p, s, mood, c) {
    const D = [
        'M-10 2 Q0 -3 10 1',
        'M-11 2 Q0 -4 11 1',
        'M-11 4 Q-2 -7 11 0',
        'M-10 0 L10 0',
        'M-12 2 Q0 -6 12 0',
        'M-6 0 L6 0',
      ][p.brow],
      W = [3, 6, 3.5, 5, 8, 5][p.brow] * p.bw;
    const rot = { angry: -24, pout: 14, cry: 18, shocked: 0, cheer: 0, smug: -8, sleepy: 6 }[mood] || 0,
      dy = mood === 'cheer' || mood === 'shocked' ? -6 : mood === 'angry' ? 4 : 0;
    return `<g transform="translate(${100 + s * (p.eg + (p.bg || 0))} ${102 + p.ey + p.by + dy}) scale(${s * (p.bs || 1)} ${p.bs || 1}) rotate(${rot + (p.bt || 0)})"><path d="${D}" stroke="${c}" stroke-width="${mood === 'angry' ? W + 1.5 : W}" fill="none" stroke-linecap="round"/></g>`;
  }
  const NOSE_N = ['Button', 'Line', 'Dots', 'None', 'Round', 'Pointy'];
  function nose(p, skin) {
    const k = p.ns,
      d = shade(skin, -0.22),
      t = `translate(100 ${143 + p.ny}) scale(${k})`;
    switch (p.nose) {
      case 0:
        return `<ellipse transform="${t}" rx="5" ry="3.6" fill="${d}"/>`;
      case 1:
        return `<path transform="${t}" d="M-1 -9 Q5 2 -3 4" stroke="${d}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      case 2:
        return `<g transform="${t}"><circle cx="-3.4" r="1.9" fill="${d}"/><circle cx="3.4" r="1.9" fill="${d}"/></g>`;
      case 3:
        return '';
      case 4:
        return `<g transform="${t}"><circle r="7.5" fill="${shade(skin, -0.08)}"/><circle cx="2.5" cy="-2.5" r="2" fill="#fff" opacity=".5"/></g>`;
      case 5:
        return `<path transform="${t}" d="M0 -10 L6 4 L-3 4" stroke="${d}" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
  }
  const MOUTH_N = ['Smile', 'Grin', 'Open', 'Smirk', 'Small', 'Full lips', 'Tongue', 'Cat'];
  function mouth(p, mood) {
    const c = LIPC[p.lc],
      t = `translate(100 ${163 + p.my}) scale(${p.ms * (p.mw || 1)} ${p.ms})`;
    let m = { cheer: 2, pout: 8, angry: 9, cry: 10, shocked: 11, smug: 3, sleepy: 4 }[mood];
    if (m === undefined) m = p.mouth;
    const S = d => `<path d="${d}" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    const g = [
      S('M-12 -2 Q0 10 12 -2'),
      `<path d="M-14 -3 Q0 -3 14 -3 Q12 14 0 14 Q-12 14 -14 -3Z" fill="${c}"/><path d="M-11 -2 L11 -2 L10 3 L-10 3Z" fill="#fff"/>`,
      `<ellipse rx="9" ry="11" fill="${shade(c, -0.35)}"/><ellipse cy="6" rx="6" ry="4" fill="#FF8FA8"/>`,
      S('M-10 2 Q2 7 12 -4'),
      `<ellipse rx="4.5" ry="5.5" fill="${c}"/>`,
      `<path d="M-14 0 Q-7 -8 0 -4 Q7 -8 14 0 Q7 10 0 10 Q-7 10 -14 0Z" fill="${c}"/><path d="M-13 0 Q0 3 13 0" stroke="${shade(c, -0.35)}" stroke-width="1.6" fill="none"/>`,
      S('M-12 -2 Q0 8 12 -2') + `<path d="M-1 3 Q-1 13 5 13 Q10 12 9 3Z" fill="#FF6F91"/>`,
      S('M-10 -2 Q-5 5 0 -1 Q5 5 10 -2'),
      `<path d="M-10 4 Q0 -3 10 4" stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-1" rx="7" ry="3" fill="${c}" opacity=".35"/>`,
      `<rect x="-14" y="-6" width="28" height="13" rx="5" fill="#fff" stroke="${shade(c, -0.3)}" stroke-width="2.4"/><path d="M-14 0.5 L14 0.5 M-7 -6 L-7 7 M0 -6 L0 7 M7 -6 L7 7" stroke="${shade(c, -0.3)}" stroke-width="1.6"/>`,
      `<path d="M-12 6 Q-6 -6 0 2 Q6 -6 12 6 Q0 14 -12 6Z" fill="${shade(c, -0.35)}"/>`,
      `<ellipse rx="8" ry="12" fill="${shade(c, -0.4)}"/>`,
    ][m];
    return `<g transform="${t}">${g}</g>`;
  }
  const FH_N = ['None', 'Stubble', 'Mustache', 'Goatee', 'Beard'];
  function facialHair(p, c) {
    switch (p.fh) {
      case 1:
        return `<path d="M50 140 Q52 182 100 186 Q148 182 150 140 Q140 172 100 174 Q60 172 50 140Z" fill="${c}" opacity=".28"/>`;
      case 2:
        return `<path d="M100 ${152 + p.my} Q86 146 78 156 Q90 154 100 ${158 + p.my} Q110 154 122 156 Q114 146 100 ${152 + p.my}Z" fill="${c}"/>`;
      case 3:
        return `<path d="M88 ${172 + p.my} Q100 ${194 + p.my} 112 ${172 + p.my} Q100 ${178 + p.my} 88 ${172 + p.my}Z" fill="${c}"/>`;
      case 4:
        return `<path d="M42 124 Q44 196 100 198 Q156 196 158 124 Q150 168 124 ${166 + p.my} Q100 ${176 + p.my} 76 ${166 + p.my} Q50 168 42 124Z" fill="${c}"/>`;
    }
    return '';
  }
  const GL_N = ['None', 'Round', 'Square', 'Heart shades', 'Cat eye', 'Big shades', 'Star shades'];
  function glasses(p) {
    if (!p.gl) return '';
    const c = GLC[p.gc],
      L = 100 - p.eg,
      R = 100 + p.eg,
      y = 124 + p.ey,
      br = `<path d="M${L + 14} ${y - 2} Q100 ${y - 7} ${R - 14} ${y - 2}" stroke="${c}" stroke-width="3" fill="none"/>`;
    const lens = 'fill="#fff" fill-opacity=".18"';
    switch (p.gl) {
      case 1:
        return (
          `<g ${lens} stroke="${c}" stroke-width="3.4"><circle cx="${L}" cy="${y}" r="15"/><circle cx="${R}" cy="${y}" r="15"/></g>` +
          br
        );
      case 2:
        return (
          `<g ${lens} stroke="${c}" stroke-width="3.6"><rect x="${L - 17}" y="${y - 12}" width="34" height="24" rx="6"/><rect x="${R - 17}" y="${y - 12}" width="34" height="24" rx="6"/></g>` +
          br
        );
      case 3: {
        const H = x =>
          `<path transform="translate(${x} ${y - 2}) scale(1.05)" d="M0 14 C-22 0 -16 -14 -7 -12 C-3 -11 0 -8 0 -5 C0 -8 3 -11 7 -12 C16 -14 22 0 0 14Z" fill="${c}"/>`;
        return H(L) + H(R) + br;
      }
      case 4: {
        const C = (x, s) =>
          `<path transform="translate(${x} ${y}) scale(${s} 1)" d="M-16 -4 Q-4 -12 18 -14 Q16 6 4 10 Q-12 10 -16 -4Z" ${lens} stroke="${c}" stroke-width="3.4"/>`;
        return C(L, -1) + C(R, 1) + br;
      }
      case 5:
        return (
          `<g fill="${c}" opacity=".92"><ellipse cx="${L}" cy="${y + 1}" rx="18" ry="15"/><ellipse cx="${R}" cy="${y + 1}" rx="18" ry="15"/></g><path d="M${L - 8} ${y - 6} l6 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>` +
          br
        );
      case 6: {
        const S = x =>
          `<path transform="translate(${x} ${y}) scale(1.5)" d="M0 -12 L3.5 -4 L12 -4 L5 1.5 L7.5 10 L0 5 L-7.5 10 L-5 1.5 L-12 -4 L-3.5 -4Z" fill="${c}"/>`;
        return S(L) + S(R) + br;
      }
    }
  }
  const EAR_N = ['None', 'Studs', 'Hoops', 'Dangles'];
  function earrings(p, ex) {
    const xs = [100 - ex, 100 + ex];
    switch (p.ear) {
      case 1:
        return xs.map(x => `<circle cx="${x}" cy="134" r="3.6" fill="#FFC93C"/>`).join('');
      case 2:
        return xs
          .map(x => `<circle cx="${x}" cy="142" r="8" fill="none" stroke="#FFC93C" stroke-width="2.8"/>`)
          .join('');
      case 3:
        return xs
          .map(
            x =>
              `<path d="M${x} 132 L${x} 146" stroke="#FFC93C" stroke-width="2"/><path d="M${x} 146 l-5 8 h10Z" fill="#FF4F8B"/>`,
          )
          .join('');
    }
    return '';
  }
  const HAT_N = [
    'None',
    'Beanie',
    'Cap',
    'Santa',
    'Crown',
    'Cowboy',
    'Cat ears',
    'Flower crown',
    'Beret',
    'Elf',
    'Top hat',
    'Party hat',
    'Bunny ears',
    'Reindeer antlers',
    'Tiara',
    'Headphones',
    'Pirate hat',
    'Wizard hat',
    'Chef hat',
    'Halo',
  ]; /* art: 10+ are shop items */
  const PREM = { hat: 10, top: 8, shs: 1 };
  function GNLK(k, i, p) {
    if (!(k in PREM) || i < PREM[k]) return 0;
    try {
      if (window.GNLOCK) return window.GNLOCK(k, i) ? 1 : 0;
    } catch (e) {
      report(e);
    }
    return p && (p[k] || 0) === i ? 0 : 2;
  }
  function hat(p) {
    if (!p.hat) return '';
    const c0 = CLOTH[p.hatc],
      c = GR('hair', c0),
      d = shade(c0, -0.2),
      l = shade(c0, 0.25);
    switch (p.hat) {
      case 1:
        return `<path d="M34 92 Q34 20 100 18 Q166 20 166 92Z" fill="${c}"/><rect x="30" y="76" width="140" height="22" rx="11" fill="${l}"/><circle cx="100" cy="16" r="12" fill="${l}"/>`;
      case 2:
        return `<path d="M38 82 Q38 26 100 24 Q162 26 162 82Z" fill="${c}"/><path d="M30 82 Q100 68 176 80 Q182 94 100 90 Q24 94 30 82Z" fill="${d}"/><circle cx="100" cy="26" r="5" fill="${d}"/>`;
      case 3:
        return `<path d="M36 84 Q46 16 110 20 Q160 24 178 70 L168 76 Q150 46 122 42 Q150 60 162 84Z" fill="#D7263D"/><rect x="30" y="74" width="140" height="22" rx="11" fill="#fff"/><circle cx="174" cy="74" r="12" fill="#fff"/>`;
      case 4:
        return `<path d="M58 60 L58 22 L76 40 L100 14 L124 40 L142 22 L142 60Z" fill="#FFC93C" stroke="#E0A800" stroke-width="2"/><circle cx="100" cy="44" r="5" fill="#FF4F8B"/><circle cx="74" cy="50" r="3.6" fill="#3D7BFF"/><circle cx="126" cy="50" r="3.6" fill="#2DBE8C"/>`;
      case 5:
        return `<path d="M60 64 Q62 14 100 16 Q138 14 140 64Z" fill="${c}"/><rect x="60" y="54" width="80" height="9" fill="${d}"/><path d="M14 66 Q40 52 100 60 Q160 52 186 66 Q180 80 100 74 Q20 80 14 66Z" fill="${c}"/>`;
      case 6:
        return `<path d="M44 66 L50 18 L82 46Z M156 66 L150 18 L118 46Z" fill="${c}"/><path d="M52 56 L55 30 L72 46Z M148 56 L145 30 L128 46Z" fill="#FF9AB8"/>`;
      case 7: {
        let s = `<path d="M40 70 Q100 44 160 70" stroke="#2DBE8C" stroke-width="5" fill="none"/>`;
        const cs = ['#FF4F8B', '#FFC93C', '#FFFFFF', '#C3A6FF', '#FF8FB8'];
        for (let i = 0; i < 7; i++) {
          const x = 44 + i * 19,
            y = 68 - Math.sin((i / 6) * Math.PI) * 22;
          s += `<circle cx="${x}" cy="${y}" r="8" fill="${cs[i % 5]}"/><circle cx="${x}" cy="${y}" r="3" fill="#FFC93C"/>`;
        }
        return s;
      }
      case 8:
        return `<ellipse cx="96" cy="44" rx="72" ry="26" transform="rotate(-8 96 44)" fill="${c}"/><circle cx="104" cy="18" r="5" fill="${d}"/>`;
      case 9:
        return `<path d="M36 86 Q44 20 104 26 Q150 30 186 10 L178 30 Q164 44 162 86Z" fill="#2DBE8C"/><rect x="30" y="76" width="140" height="18" rx="9" fill="#C9302C"/><circle cx="184" cy="12" r="9" fill="#FFC93C"/>`;

      case 10:
        return `<ellipse cx="100" cy="64" rx="64" ry="11" fill="#1E2129"/><path d="M66 64 L68 20 Q100 13 132 20 L134 64Z" fill="#2B2F3A"/><path d="M76 24 L75 58" stroke="#fff" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/><rect x="67" y="46" width="66" height="12" fill="${c0}"/><path d="M38 66 Q100 80 162 66" stroke="#3A3F4D" stroke-width="3" fill="none"/>`;
      case 11:
        return `<path d="M72 64 L106 10 L138 64Z" fill="${c}"/><circle cx="96" cy="44" r="4.5" fill="${l}"/><circle cx="118" cy="50" r="4.5" fill="${l}"/><circle cx="108" cy="30" r="4" fill="${l}"/><circle cx="86" cy="58" r="3.6" fill="${l}"/><path d="M70 64 Q105 76 140 64" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="106" cy="10" r="9" fill="#FFC93C"/><circle cx="103" cy="7" r="3" fill="#fff" opacity=".6"/>`;
      case 12:
        return `<g transform="rotate(-14 78 58)"><ellipse cx="78" cy="24" rx="14" ry="32" fill="${c}"/><ellipse cx="78" cy="28" rx="7" ry="22" fill="#FF9AB8"/></g><g transform="rotate(14 122 58)"><ellipse cx="122" cy="24" rx="14" ry="32" fill="${c}"/><ellipse cx="122" cy="28" rx="7" ry="22" fill="#FF9AB8"/></g><path d="M40 72 Q100 26 160 72" stroke="${d}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      case 13: {
        const an = `<path d="M74 54 Q62 32 54 12 M62 34 Q48 34 38 26 M57 22 Q62 12 66 6 M50 30 Q40 18 42 8" stroke="#8B5A3C" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M72 50 Q62 30 55 14" stroke="#B5814F" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
        return (
          an +
          `<g transform="translate(200 0) scale(-1 1)">${an}</g><path d="M42 72 Q100 28 158 72" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="100" cy="42" r="7" fill="#FFC93C" stroke="#E0A800" stroke-width="1.6"/><path d="M96 44 h8" stroke="#8A6400" stroke-width="1.6"/>`
        );
      }
      case 14:
        return `<path d="M62 60 L68 40 L82 50 L100 24 L118 50 L132 40 L138 60 Q100 52 62 60Z" fill="#EEF1F8" stroke="#A8B0C4" stroke-width="2" stroke-linejoin="round"/><path d="M100 30 Q106 40 100 48 Q94 40 100 30Z" fill="${c0}"/><circle cx="74" cy="51" r="3.8" fill="#7FC8FF"/><circle cx="126" cy="51" r="3.8" fill="#7FC8FF"/><circle cx="100" cy="24" r="3.4" fill="#fff"/><path d="M146 30 l2 -6 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2Z" fill="#FFE27A"/>`;
      case 15: {
        const ex = earX(p);
        return `<path d="M${100 - ex - 2} 112 Q${100 - ex - 4} 22 100 22 Q${100 + ex + 4} 22 ${100 + ex + 2} 112" stroke="${d}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${100 - ex + 8} 60 Q100 24 ${100 + ex - 8} 60" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="${100 - ex - 16}" y="98" width="26" height="44" rx="12" fill="${c}"/><rect x="${100 + ex - 10}" y="98" width="26" height="44" rx="12" fill="${c}"/><rect x="${100 - ex - 11}" y="106" width="9" height="28" rx="4.5" fill="${l}"/><rect x="${100 + ex + 2}" y="106" width="9" height="28" rx="4.5" fill="${l}"/>`;
      }
      case 16:
        return `<path d="M22 72 Q36 28 100 24 Q164 28 178 72 Q140 54 100 62 Q60 54 22 72Z" fill="#22252E"/><path d="M24 70 Q60 52 100 60 Q140 52 176 70" stroke="#FFC93C" stroke-width="3.4" fill="none"/><path d="M89 34 L111 52 M111 34 L89 52" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="100" cy="40" r="8" fill="#fff"/><rect x="95.5" y="44" width="9" height="6" rx="2" fill="#fff"/><circle cx="97" cy="39.5" r="2.1" fill="#22252E"/><circle cx="103" cy="39.5" r="2.1" fill="#22252E"/>`;
      case 17:
        return `<ellipse cx="100" cy="66" rx="66" ry="12" fill="${d}"/><path d="M60 66 Q78 44 92 14 Q100 -2 118 6 Q108 16 106 28 Q124 52 140 66Z" fill="${c}"/><path d="M64 60 Q100 70 136 60" stroke="#FFC93C" stroke-width="5" fill="none"/><path d="M104 38 l2 -5 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2Z M86 52 l1.6 -4 1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6Z M118 52 l1.4 -3.4 1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4Z" fill="#FFE27A"/>`;
      case 18:
        return `<g fill="#fff" stroke="#DCE0EA" stroke-width="2"><circle cx="72" cy="40" r="18"/><circle cx="128" cy="40" r="18"/><circle cx="100" cy="28" r="23"/></g><rect x="60" y="44" width="80" height="28" rx="6" fill="#fff" stroke="#DCE0EA" stroke-width="2"/><path d="M80 48 V68 M100 48 V68 M120 48 V68" stroke="#E6E9F1" stroke-width="2.4"/>`;
      case 19:
        return `<ellipse cx="100" cy="24" rx="42" ry="10" fill="none" stroke="#FFF3B0" stroke-width="12" opacity=".5"/><ellipse cx="100" cy="24" rx="42" ry="10" fill="none" stroke="#FFD54A" stroke-width="6"/><path d="M72 18 Q100 12 126 18" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`;
    }
  }

  function head(p, mood, part) {
    const skin = SKIN[p.skin],
      hc = HAIRC[p.hc],
      ex = earX(p),
      fl = p.flip ? 'transform="translate(200 0) scale(-1 1)"' : '';
    const back = `<g ${fl}>${hairBack(p, hc)}</g>`;
    if (part === 'back') return back;
    const bl = BLUSHC[p.blc],
      blush =
        p.blush || mood === 'cheer' || mood === 'cry'
          ? `<ellipse cx="${100 - p.eg - 8}" cy="148" rx="11" ry="6.5" fill="${bl}" opacity=".42"/><ellipse cx="${100 + p.eg + 8}" cy="148" rx="11" ry="6.5" fill="${bl}" opacity=".42"/>`
          : '';
    let fr = '';
    if (p.freck)
      [
        [-34, 138],
        [-26, 144],
        [-38, 146],
        [-30, 150],
        [34, 138],
        [26, 144],
        [38, 146],
        [30, 150],
      ].forEach(([x, y]) => (fr += `<circle cx="${100 + x}" cy="${y}" r="1.7" fill="${shade(skin, -0.35)}"/>`));
    const mole = p.mole ? `<circle cx="132" cy="160" r="2.3" fill="${shade(skin, -0.5)}"/>` : '';
    const dimp = p.dimp
      ? `<path d="M${100 - 26 * p.ms} ${162 + p.my} q-3 3 0 6 M${100 + 26 * p.ms} ${162 + p.my} q3 3 0 6" stroke="${shade(skin, -0.25)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
      : '';
    const ears = `<circle cx="${100 - ex}" cy="120" r="12" fill="${GR('skin', skin)}"/><circle cx="${100 + ex}" cy="120" r="12" fill="${GR('skin', skin)}"/><circle cx="${100 - ex}" cy="120" r="6" fill="${shade(skin, -0.12)}"/><circle cx="${100 + ex}" cy="120" r="6" fill="${shade(skin, -0.12)}"/>`;
    const nring = p.nring
      ? `<circle cx="${106 * 1}" cy="${146 + p.ny}" r="3.4" fill="none" stroke="#C9C9D2" stroke-width="1.6"/>`
      : '';
    /* mood extras */
    let fx = '';
    const flush = mood === 'angry' ? `<ellipse cx="100" cy="100" rx="54" ry="30" fill="#FF3B3B" opacity=".2"/>` : '';
    if (mood === 'angry')
      fx =
        `<g fill="#fff" stroke="#C9CED8" stroke-width="1.5"><circle cx="34" cy="44" r="9"/><circle cx="24" cy="32" r="7"/><circle cx="18" cy="20" r="5"/><circle cx="166" cy="44" r="9"/><circle cx="176" cy="32" r="7"/><circle cx="182" cy="20" r="5"/></g>` +
        `<path d="M140 72 l6 6 m0 -6 l-6 6 M143 68 v14 M136 75 h14" stroke="#E0302F" stroke-width="3" stroke-linecap="round" transform="rotate(45 143 75)"/>`;
    if (mood === 'shocked') fx = `<path d="M152 86 q-6 10 0 14 q6 -4 0 -14Z" fill="#7FC8FF"/>`;
    if (mood === 'sleepy')
      fx = `<text x="150" y="62" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#7064E0">z</text><text x="162" y="44" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#7064E0">Z</text>`;
    if (mood === 'smug') fx = `<path d="M154 70 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4Z" fill="#FFC93C"/>`;
    const fhc = shade(hc, -0.1);
    return `${part === 'front' ? '' : back}${ears}${earrings(p, ex)}${face(p, skin)}${flush}${blush}${fr}${mole}${dimp}${paint(p)}${facialHair(p, fhc)}${eye(p, -1, mood, skin)}${eye(p, 1, mood, skin)}${brow(p, -1, mood, p.bc < 0 ? shade(hc, -0.15) : HAIRC[p.bc])}${brow(p, 1, mood, p.bc < 0 ? shade(hc, -0.15) : HAIRC[p.bc])}${nose(p, skin)}${nring}${mouth(p, mood)}${p.gl ? `<g transform="translate(0 ${p.gy || 0}) translate(100 ${124 + p.ey}) scale(${p.gs || 1}) translate(-100 ${-124 - p.ey})">${glasses(p)}</g>` : ''}<g ${fl}>${hairFront(p, hc)}</g>${hairAcc(p)}${hat(p)}${fx}`;
  }

  /* body: a rounded little person. Soft vinyl shading, round mitten hands, short pill legs, rounded shoes */
  const TOP_N = [
    'Tee',
    'Hoodie',
    'Striped',
    'Holiday',
    'Overalls',
    'Jersey',
    'Dress',
    'Jacket',
    'Snowflake sweater',
    'Holiday sweater',
    'Pajamas',
    'Chef coat',
    'Puffer jacket',
    'Tuxedo',
    'Princess gown',
    'Superhero',
  ];
  const SHOE_N = [
    'Sneakers',
    'High-tops',
    'Rain boots',
    'Bunny slippers',
    'Light-ups',
    'Cowboy boots',
    'Elf shoes',
    'Ice skates',
    'Gold sneakers',
    'Snow boots',
  ];
  const TFIX = { 11: '#FAFAF7', 13: '#2A2E3A' };
  /* shoe styles: s = -1 left foot, 1 right foot */
  function shoeArt(p, s, b, L2, shoe, sg) {
    const fx = 100 + s * 12 * b,
      w = 15 * b,
      st = p.shs || 0;
    const dome = (f, y0, ww) =>
      `<path d="M${fx - (ww || w)} ${L2 + 7} Q${fx - (ww || w)} ${y0} ${fx} ${y0} Q${fx + (ww || w)} ${y0} ${fx + (ww || w)} ${L2 + 7}Z" fill="${f}"/>`;
    const shaft = (f, top, rx) =>
      `<rect x="${fx - 11.5 * b}" y="${top}" width="${23 * b}" height="${L2 + 4 - top}" rx="${rx == null ? 6 * b : rx}" fill="${f}"/>`;
    const sole = f => `<rect x="${fx - w}" y="${L2 + 3}" width="${2 * w}" height="4.5" rx="2.2" fill="${f}"/>`;
    switch (st) {
      case 1:
        return (
          shaft(sg, L2 - 17) +
          dome(sg, L2 - 6) +
          sole('#fff') +
          `<path d="M${fx - 6 * b} ${L2 - 12} h${12 * b} M${fx - 6 * b} ${L2 - 7} h${12 * b}" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="${fx + s * 7 * b}" cy="${L2 - 1}" r="${3 * b}" fill="#fff" opacity=".85"/>`
        );
      case 2:
        return (
          shaft(sg, L2 - 27, 7 * b) +
          dome(sg, L2 - 6) +
          sole(shade(shoe, -0.35)) +
          `<path d="M${fx - 6 * b} ${L2 - 23} V${L2 - 6}" stroke="#fff" stroke-opacity=".4" stroke-width="${3 * b}" stroke-linecap="round"/>`
        );
      case 3:
        return (
          `<ellipse cx="${fx - 4 * b}" cy="${L2 - 11}" rx="${3.6 * b}" ry="9" fill="#FFF6FA" stroke="#F2D6E2" stroke-width="1.2" transform="rotate(${-12} ${fx - 4 * b} ${L2 - 4})"/><ellipse cx="${fx + 4 * b}" cy="${L2 - 11}" rx="${3.6 * b}" ry="9" fill="#FFF6FA" stroke="#F2D6E2" stroke-width="1.2" transform="rotate(12 ${fx + 4 * b} ${L2 - 4})"/>` +
          dome('#FFF6FA', L2 - 9, w * 1.08) +
          `<circle cx="${fx - 4 * b}" cy="${L2 - 1}" r="1.5" fill="#2A2E3A"/><circle cx="${fx + 4 * b}" cy="${L2 - 1}" r="1.5" fill="#2A2E3A"/><circle cx="${fx}" cy="${L2 + 2}" r="1.8" fill="#FF8FB8"/>`
        );
      case 4:
        return (
          dome(sg, L2 - 6) +
          sole('#fff') +
          `<g class="chlite"><circle cx="${fx - 8 * b}" cy="${L2 + 5.2}" r="2" fill="#FF4F8B"/><circle cx="${fx}" cy="${L2 + 5.2}" r="2" fill="#FFC93C"/><circle cx="${fx + 8 * b}" cy="${L2 + 5.2}" r="2" fill="#3DC8FF"/></g><path d="M${fx - 8 * b} ${L2 - 1} q${8 * b} -5 ${16 * b} 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`
        );
      case 5:
        return (
          `<path d="M${fx - 11.5 * b} ${L2 + 4} V${L2 - 22} L${fx - 4 * b} ${L2 - 18} L${fx} ${L2 - 23} L${fx + 4 * b} ${L2 - 18} L${fx + 11.5 * b} ${L2 - 22} V${L2 + 4}Z" fill="#8B5A3C"/><path d="M${fx - 6 * b} ${L2 - 14} q${6 * b} 6 ${12 * b} 0" stroke="#D9A15E" stroke-width="1.8" fill="none"/>` +
          `<path d="M${fx - w} ${L2 + 7} Q${fx - w} ${L2 - 5} ${fx} ${L2 - 7} Q${fx + w} ${L2 - 5} ${fx + w + 3 * s * b} ${L2 + 7}Z" fill="#7A4B2E"/>` +
          sole('#4A2B1A')
        );
      case 6: {
        const tx = fx + s * (w + 9 * b);
        return `<path d="M${fx - w * s} ${L2 + 7} Q${fx - w * s} ${L2 - 6} ${fx} ${L2 - 6} Q${fx + s * w} ${L2 - 6} ${tx} ${L2 - 8} Q${tx + s * 3 * b} ${L2 - 1} ${fx + s * w} ${L2 + 7}Z" fill="#2DBE8C"/><path d="M${fx - w * s} ${L2 - 1} h${s * 2 * w}" stroke="#C9302C" stroke-width="3"/><circle cx="${tx}" cy="${L2 - 9}" r="${3.2 * b}" fill="#FFC93C" stroke="#E0A800" stroke-width="1"/>`;
      }
      case 7:
        return (
          shaft('#FAFAF7', L2 - 22, 6 * b) +
          dome('#FAFAF7', L2 - 6) +
          `<path d="M${fx - 5 * b} ${L2 - 18} l${10 * b} 4 M${fx + 5 * b} ${L2 - 18} l${-10 * b} 4 M${fx - 5 * b} ${L2 - 10} l${10 * b} 4 M${fx + 5 * b} ${L2 - 10} l${-10 * b} 4" stroke="${shoe}" stroke-width="1.8" stroke-linecap="round"/><path d="M${fx - w + 1} ${L2 + 8} V${L2 + 12} M${fx + w - 1} ${L2 + 8} V${L2 + 12}" stroke="#A8B0C4" stroke-width="2.4"/><rect x="${fx - w - 3}" y="${L2 + 11}" width="${2 * w + 6}" height="3" rx="1.5" fill="#C9CED8"/>`
        );
      case 8:
        return (
          dome('#FFC93C', L2 - 6) +
          sole('#fff') +
          `<path d="M${fx - 9 * b} ${L2 + 1} q${9 * b} -8 ${18 * b} 0" stroke="#FFF3B0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${fx + s * 10 * b} ${L2 - 12} l1.4 -3.6 1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4Z" fill="#FFE27A"/>`
        );
      case 9: {
        let fur = '';
        for (let k = -2; k <= 2; k++)
          fur += `<circle cx="${fx + k * 5 * b}" cy="${L2 - 20}" r="${4.6 * b}" fill="#FAFAF7"/>`;
        return shaft(sg, L2 - 20) + dome(sg, L2 - 6) + sole('#5A4636') + fur;
      }
      default:
        return dome(sg, L2 - 6);
    }
  }
  const BOT_N = ['Pants', 'Shorts', 'Skirt'];
  const BT1 = 182;
  function torsoPath(sx, wx, T1, T2) {
    return `M${100 - sx} ${T1 + 20} Q${100 - sx} ${T1} ${100 - sx + 20} ${T1 - 2} L${100 + sx - 20} ${T1 - 2} Q${100 + sx} ${T1} ${100 + sx} ${T1 + 20} L${100 + wx} ${T2 - 9} Q${100 + wx} ${T2 + 1} ${100 + wx - 10} ${T2 + 1} L${100 - wx + 10} ${T2 + 1} Q${100 - wx} ${T2 + 1} ${100 - wx} ${T2 - 9}Z`;
  }
  function body(p, mood) {
    const skin = SKIN[p.skin],
      ac = p.tcx || CLOTH[p.tc],
      c = TFIX[p.top] || ac,
      c2 = CLOTH[p.tc2],
      d = shade(c, -0.18),
      pc = PANTS[p.pc],
      b = p.b,
      h = p.h,
      shoe = CLOTH[p.shoe];
    const T1 = BT1,
      T2 = T1 + 84 * h,
      L2 = T2 + 64 * h,
      sx = 40 * b,
      wx = 44 * b,
      dress = p.top === 6 || p.top === 14,
      sk = GR('skin', skin),
      aw = 17 * b;
    const top = p.top === 4 ? c2 : c,
      tg = GR('cloth', top);
    const arm = s => {
      const x0 = 100 + s * (sx - 9),
        y0 = T1 + 12;
      let x1, y1;
      if (mood === 'cheer') {
        x1 = 100 + s * (sx + 24);
        y1 = T1 - 46;
      } else if (mood === 'pout' || mood === 'smug') {
        x1 = 100 - s * 12;
        y1 = T1 + 38 * h;
      } else if (mood === 'angry') {
        x1 = 100 + s * (sx + 16);
        y1 = T1 + 62 * h;
      } else if (mood === 'shocked') {
        x1 = 100 + s * (sx + 22);
        y1 = T1 - 26;
      } else if (mood === 'cry') {
        x1 = 100 + s * 30;
        y1 = T1 - 30;
      } else {
        x1 = 100 + s * (sx + 10);
        y1 = T1 + 70 * h;
      }
      const sl = p.top === 4 ? skin : mood === 'pout' || mood === 'smug' ? d : p.top === 7 ? c2 : c;
      const short = p.top === 0 || p.top === 5 || p.top === 4 || dress,
        mx = x0 + (x1 - x0) * 0.42,
        my = y0 + (y1 - y0) * 0.42;
      const hr = (mood === 'angry' ? 11.5 : 10.5) * b,
        hand =
          `<circle cx="${x1}" cy="${y1}" r="${hr}" fill="${sk}"/><circle cx="${x1 - 2 * b}" cy="${y1 - 2.6 * b}" r="${hr * 0.38}" fill="#fff" opacity=".22"/>` +
          (mood === 'angry'
            ? `<path d="M${x1 - 5 * b} ${y1 - 1} h${10 * b}" stroke="${shade(skin, -0.25)}" stroke-width="1.8" stroke-linecap="round"/>`
            : '');
      const tube = short
        ? `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${skin}" stroke-width="${aw * 0.86}" stroke-linecap="round"/><path d="M${x0} ${y0} L${mx} ${my}" stroke="${p.top === 4 ? skin : sl}" stroke-width="${aw + 1}" stroke-linecap="round"/>`
        : `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${sl}" stroke-width="${aw}" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="#fff" stroke-opacity=".13" stroke-width="${aw * 0.3}" stroke-linecap="round" transform="translate(${-s * 2.5} -2)"/>`;
      return tube + hand;
    };
    const arms = arm(-1) + arm(1);
    const TP = torsoPath(sx, wx, T1, T2);
    const torso = `<path d="${TP}" fill="${tg}"/>`;
    let deco = '';
    if (p.top === 0)
      deco = `<path d="M${100 - 13 * b} ${T1 - 2} Q100 ${T1 + 10} ${100 + 13 * b} ${T1 - 2}" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (p.top === 1)
      deco = `<path d="M${100 - 19 * b} ${T1 + 44 * h} h${38 * b} v${14 * h} q0 4 -4 4 h-${30 * b} q-4 0 -4 -4Z" fill="${d}"/><path d="M93 ${T1 + 4} l-2 20 M107 ${T1 + 4} l2 20" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M${100 - 27 * b} ${T1} Q100 ${T1 + 18} ${100 + 27 * b} ${T1}" stroke="${d}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    if (p.top === 2)
      deco = [22, 42, 62]
        .map(y => `<rect x="${100 - sx}" y="${T1 + y * h}" width="${2 * sx}" height="${8 * h}" fill="${c2}"/>`)
        .join('');
    if (p.top === 3) {
      let z = '';
      for (let x = 100 - wx + 2; x < 100 + wx - 6; x += 10) z += `L${x + 5} ${T1 + 26 * h} L${x + 10} ${T1 + 34 * h} `;
      deco = `<path d="M${100 - wx + 2} ${T1 + 34 * h} ${z}" stroke="${c2}" stroke-width="3" fill="none"/><path d="M100 ${T1 + 40 * h} l-9 16 h18Z" fill="#2DBE8C"/><circle cx="100" cy="${T1 + 38 * h}" r="2.6" fill="#FFC93C"/>`;
    }
    if (p.top === 4)
      deco = `<rect x="${100 - 23 * b}" y="${T1 + 24 * h}" width="${46 * b}" height="${T2 - T1 - 24 * h + 1}" rx="7" fill="${GR('cloth', c)}"/><path d="M${100 - 21 * b} ${T1 + 26 * h} L${100 - 27 * b} ${T1} M${100 + 21 * b} ${T1 + 26 * h} L${100 + 27 * b} ${T1}" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="${100 - 15 * b}" cy="${T1 + 31 * h}" r="3" fill="#FFC93C"/><circle cx="${100 + 15 * b}" cy="${T1 + 31 * h}" r="3" fill="#FFC93C"/>`;
    if (p.top === 5)
      deco = `<path d="M${100 - sx + 7} ${T1 + 6} L${100 - sx + 7} ${T2 - 6} M${100 + sx - 7} ${T1 + 6} L${100 + sx - 7} ${T2 - 6}" stroke="${c2}" stroke-width="4"/><text x="100" y="${T1 + 46 * h}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${26 * h}" fill="${c2}">${p.num || 7}</text>`;
    if (p.top === 6)
      deco = `<path d="M${100 - 13 * b} ${T1 - 2} Q100 ${T1 + 12} ${100 + 13 * b} ${T1 - 2}" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${100 - wx + 2} ${T1 + 40 * h} H${100 + wx - 2}" stroke="${c2}" stroke-width="5"/>`;
    if (p.top === 7)
      deco = `<path d="M100 ${T1 + 2} L100 ${T2}" stroke="${d}" stroke-width="2"/><path d="M${100 - 15 * b} ${T1 - 2} L100 ${T1 + 22 * h} L${100 + 15 * b} ${T1 - 2}" fill="${c2}"/><path d="M${100 - sx + 4} ${T1 + 6} L${100 - 12 * b} ${T1 + 3} L100 ${T1 + 22 * h} L${100 + 12 * b} ${T1 + 3} L${100 + sx - 4} ${T1 + 6}" stroke="${d}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
    const flake = (x, y, r, f) =>
        `<path d="M${x - r} ${y}h${2 * r}M${x - r * 0.5} ${y - r * 0.87}l${r} ${r * 1.73}M${x + r * 0.5} ${y - r * 0.87}l${-r} ${r * 1.73}" stroke="${f}" stroke-width="1.8" stroke-linecap="round"/>`,
      spark = (x, y, r, f) =>
        `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3} ${-r * 0.7} ${r * 0.3} ${-r * 0.3} ${r * 0.7} ${-r * 0.3} ${-r * 0.7} ${-r * 0.7} ${-r * 0.3} ${r * 0.7} ${-r * 0.3}Z" fill="${f}"/>`;
    let cape = '';
    if (p.top === 8) {
      deco =
        `<path d="M${100 - 15 * b} ${T1 - 2} Q100 ${T1 + 10} ${100 + 15 * b} ${T1 - 2}" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="${100 - sx + 3}" y="${T1 + 26 * h}" width="${2 * sx - 6}" height="${18 * h}" fill="${c2}"/>` +
        [-26, -9, 9, 26].map(x => flake(100 + x * b, T1 + 35 * h, 5.5, '#fff')).join('') +
        `<rect x="${100 - wx + 3}" y="${T2 - 11 * h}" width="${2 * wx - 6}" height="${9 * h}" rx="4" fill="${d}"/>` +
        [-30, -18, -6, 6, 18, 30]
          .map(
            x => `<path d="M${100 + x * b} ${T2 - 10 * h} v${7 * h}" stroke="${shade(c, -0.32)}" stroke-width="1.6"/>`,
          )
          .join('');
    }
    if (p.top === 9) {
      let z = '',
        z2 = '';
      for (let x = 100 - sx + 4; x < 100 + sx - 8; x += 9) {
        z += `L${x + 4.5} ${T1 + 14 * h} L${x + 9} ${T1 + 8 * h} `;
      }
      for (let x = 100 - wx + 4; x < 100 + wx - 8; x += 9) {
        z2 += `L${x + 4.5} ${T2 - 13 * h} L${x + 9} ${T2 - 7 * h} `;
      }
      deco = `<path d="M${100 - sx + 4} ${T1 + 8 * h} ${z}" stroke="${c2}" stroke-width="3" fill="none"/><path d="M${100 - wx + 4} ${T2 - 7 * h} ${z2}" stroke="${c2}" stroke-width="3" fill="none"/><path d="M100 ${T1 + 18 * h} L${100 - 17 * b} ${T1 + 56 * h} H${100 + 17 * b}Z" fill="#2DBE8C"/><rect x="${100 - 3 * b}" y="${T1 + 56 * h}" width="${6 * b}" height="${6 * h}" fill="#8B5A3C"/>${spark(100, T1 + 18 * h, 6, '#FFC93C')}<circle cx="${100 - 6 * b}" cy="${T1 + 38 * h}" r="2.6" fill="#FF4F8B"/><circle cx="${100 + 7 * b}" cy="${T1 + 46 * h}" r="2.6" fill="#FFC93C"/><circle cx="${100 - 9 * b}" cy="${T1 + 51 * h}" r="2.6" fill="#3D7BFF"/><circle cx="${100 + 3 * b}" cy="${T1 + 30 * h}" r="2.2" fill="#fff"/>`;
    }
    if (p.top === 10) {
      deco =
        `<path d="M${100 - 12 * b} ${T1 - 2} L100 ${T1 + 12 * h} L${100 + 12 * b} ${T1 - 2}" fill="${c2}"/><path d="M100 ${T1 + 12 * h} V${T2}" stroke="${d}" stroke-width="2"/>` +
        [24, 42, 60].map(y => `<circle cx="${100 + 5 * b}" cy="${T1 + y * h}" r="2.4" fill="#fff"/>`).join('') +
        [
          [-26, 22],
          [-14, 50],
          [22, 34],
          [-28, 64],
          [26, 62],
          [-10, 30],
        ]
          .map(([x, y]) => `<circle cx="${100 + x * b}" cy="${T1 + y * h}" r="3.2" fill="${c2}" opacity=".85"/>`)
          .join('');
    }
    if (p.top === 11) {
      deco =
        `<path d="M${100 - 14 * b} ${T1 - 3} L100 ${T1 + 16 * h} L${100 + 14 * b} ${T1 - 3}Z" fill="${ac}"/><path d="M${100 - 6 * b} ${T1 + 16 * h} V${T2 - 8} M${100 + 18 * b} ${T1 + 6 * h} V${T2 - 8}" stroke="#E3E6EE" stroke-width="1.6"/>` +
        [24, 40, 56]
          .map(
            y =>
              `<circle cx="${100 - 14 * b}" cy="${T1 + y * h}" r="2.6" fill="#2F3D63"/><circle cx="${100 + 8 * b}" cy="${T1 + y * h}" r="2.6" fill="#2F3D63"/>`,
          )
          .join('');
    }
    if (p.top === 12) {
      deco =
        [20, 40, 60]
          .map(
            y =>
              `<path d="M${100 - sx + 3} ${T1 + y * h} Q100 ${T1 + (y + 5) * h} ${100 + sx - 3} ${T1 + y * h}" stroke="${d}" stroke-width="2.6" fill="none"/>`,
          )
          .join('') +
        `<path d="M100 ${T1 + 4} V${T2}" stroke="${shade(c, -0.35)}" stroke-width="2.4"/><rect x="${100 - 16 * b}" y="${T1 - 12}" width="${32 * b}" height="16" rx="7" fill="${c}"/><rect x="${100 - 16 * b}" y="${T1 - 12}" width="${32 * b}" height="16" rx="7" fill="#fff" opacity=".12"/><circle cx="100" cy="${T1 + 14 * h}" r="2.4" fill="#C9CED8"/>`;
    }
    if (p.top === 13) {
      deco = `<path d="M${100 - 15 * b} ${T1 - 2} L100 ${T1 + 52 * h} L${100 + 15 * b} ${T1 - 2}Z" fill="#fff"/><path d="M${100 - 15 * b} ${T1 - 2} L${100 - 4 * b} ${T1 + 40 * h} M${100 + 15 * b} ${T1 - 2} L${100 + 4 * b} ${T1 + 40 * h}" stroke="#16181F" stroke-width="3"/><circle cx="100" cy="${T1 + 24 * h}" r="1.8" fill="#16181F"/><circle cx="100" cy="${T1 + 36 * h}" r="1.8" fill="#16181F"/><path d="M${100 - 11 * b} ${T1 + 1} L${100 - 11 * b} ${T1 + 11} L100 ${T1 + 6} Z M${100 + 11 * b} ${T1 + 1} L${100 + 11 * b} ${T1 + 11} L100 ${T1 + 6}Z" fill="${ac}"/><circle cx="100" cy="${T1 + 6}" r="2.8" fill="${shade(ac, -0.25)}"/><path d="M${100 + 18 * b} ${T1 + 22 * h} l${5 * b} -5 l${4 * b} 5Z" fill="${ac}"/><circle cx="${100 - 3 * b}" cy="${T1 + 60 * h}" r="2.2" fill="#3A3F4D"/>`;
    }
    if (p.top === 14) {
      deco =
        `<path d="M${100 - sx + 6} ${T1 + 6} Q${100 - 15 * b} ${T1 + 16 * h} 100 ${T1 + 8 * h} Q${100 + 15 * b} ${T1 + 16 * h} ${100 + sx - 6} ${T1 + 6}" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="${100 - wx + 2}" y="${T1 + 50 * h}" width="${2 * wx - 4}" height="${7 * h}" rx="3" fill="${c2}"/><circle cx="100" cy="${T1 + 53.5 * h}" r="4" fill="${c2}"/><circle cx="${100 - sx + 6}" cy="${T1 + 6}" r="${11 * b}" fill="${tg}"/><circle cx="${100 + sx - 6}" cy="${T1 + 6}" r="${11 * b}" fill="${tg}"/>` +
        [
          [-14, 30, 4],
          [16, 24, 3.4],
          [2, 40, 3],
          [-24, 86, 4],
          [22, 92, 4],
          [0, 100, 3.4],
          [-34, 104, 3],
        ]
          .map(([x, y, r]) => spark(100 + x * b, T1 + y * h, r, '#fff'))
          .join('');
    }
    if (p.top === 15) {
      cape = `<path d="M${100 - sx + 6} ${T1 + 2} L${100 - sx - 20 * b} ${T2 + 42 * h} Q100 ${T2 + 50 * h} ${100 + sx + 20 * b} ${T2 + 42 * h} L${100 + sx - 6} ${T1 + 2}Z" fill="${c2}"/><path d="M${100 - sx + 6} ${T1 + 2} L${100 - sx - 20 * b} ${T2 + 42 * h} Q100 ${T2 + 50 * h} ${100 + sx + 20 * b} ${T2 + 42 * h}" stroke="${shade(c2, -0.25)}" stroke-width="2" fill="none"/>`;
      deco = `<circle cx="100" cy="${T1 + 30 * h}" r="${15 * b}" fill="#FFC93C"/>${spark(100, T1 + 30 * h, 11 * b, c2)}<rect x="${100 - wx + 2}" y="${T2 - 15 * h}" width="${2 * wx - 4}" height="${8 * h}" fill="#FFC93C"/><rect x="${100 - 6 * b}" y="${T2 - 16 * h}" width="${12 * b}" height="${10 * h}" rx="2" fill="${shade('#FFC93C', -0.2)}"/><path d="M${100 - sx + 6} ${T1 + 2} L${100 - sx + 14} ${T1 + 12} M${100 + sx - 6} ${T1 + 2} L${100 + sx - 14} ${T1 + 12}" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>`;
    }
    const sg = GR('shoe', shoe),
      shoes = [-1, 1].map(s => shoeArt(p, s, b, L2, shoe, sg)).join('');
    const leg = (x, fill, y0, y1) =>
      `<rect x="${x}" y="${y0}" width="${21 * b}" height="${y1 - y0}" rx="${9 * b}" fill="${fill}"/>`;
    let legs;
    const bot = dress ? 2 : p.bot,
      bc = dress ? tg : GR('pants', pc);
    const lx1 = 100 - 22 * b,
      lx2 = 100 + 1 * b;
    const hips = `<rect x="${100 - wx + 2}" y="${T2 - 12}" width="${2 * wx - 4}" height="${22 * h}" rx="${10 * b}" fill="${bc}"/>`;
    if (bot === 0) legs = leg(lx1, bc, T2 - 8, L2) + leg(lx2, bc, T2 - 8, L2) + hips;
    else
      legs =
        leg(lx1, sk, T2 - 8, L2) +
        leg(lx2, sk, T2 - 8, L2) +
        (bot === 1
          ? leg(lx1 - 1, bc, T2 - 8, T2 + 24 * h) + leg(lx2 + 1, bc, T2 - 8, T2 + 24 * h) + hips
          : `<path d="M${100 - wx} ${T2 - 10} L${100 + wx} ${T2 - 10} L${100 + wx + 12} ${T2 + (dress ? 28 : 21) * h} Q100 ${T2 + (dress ? 34 : 27) * h} ${100 - wx - 12} ${T2 + (dress ? 28 : 21) * h}Z" fill="${bc}"/>`);
    const over = mood === 'pout' || mood === 'smug';
    const neck = `<rect x="89" y="${T1 - 16}" width="22" height="20" rx="8" fill="${shade(skin, -0.1)}"/>`;
    return {
      svg: `<ellipse cx="100" cy="${L2 + 8}" rx="${46 * b}" ry="7" fill="#000" opacity=".12"/>${cape}${legs}${shoes}${neck}${over ? torso + deco + arms : arms + torso + deco}`,
      H: L2 + (p.shs === 7 ? 22 : 18),
    };
  }

  /*
   * head and shoulders for round avatars: the whole head, hat and chin always inside the circle
   * (fixes faces cut off in games)
   */
  function bust(p, mood) {
    const ac = p.tcx || CLOTH[p.tc],
      c = TFIX[p.top] || ac,
      top = p.top === 4 ? CLOTH[p.tc2] : c,
      skin = SKIN[p.skin],
      sx = 40;
    const sh = `<path d="M${100 - sx - 22} 232 Q${100 - sx - 22} 190 ${100 - sx + 6} 186 L${100 + sx - 6} 186 Q${100 + sx + 22} 190 ${100 + sx + 22} 232Z" fill="${GR('cloth', top)}"/>`;
    const coll =
      bColl(p, c, ac) ||
      (p.top === 1
        ? `<path d="M72 188 Q100 206 128 188" stroke="${shade(c, -0.18)}" stroke-width="9" fill="none" stroke-linecap="round"/>`
        : p.top === 7
          ? `<path d="M86 186 L100 206 L114 186Z" fill="${CLOTH[p.tc2]}"/>`
          : p.top === 4
            ? `<path d="M74 196 L80 186 M126 196 L120 186" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`
            : `<path d="M87 186 Q100 197 113 186" stroke="${shade(top, -0.18)}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    return (
      head(p, mood, 'back') +
      `<rect x="89" y="168" width="22" height="22" rx="8" fill="${shade(skin, -0.1)}"/>` +
      sh +
      coll +
      head(p, mood, 'front')
    );
  }
  const BUSTVB = '18 26 164 164',
    HTOP = { 10: 14, 11: 0, 12: -14, 13: 2, 14: 18, 17: -4, 18: 4, 19: 10 };
  function bustVB(p) {
    const y = HTOP[p.hat];
    if (y == null) return BUSTVB;
    const z = 190 - y;
    return `${100 - z / 2} ${y} ${z} ${z}`;
  }

  function bColl(p, c, ac) {
    const t = p.top,
      c2 = CLOTH[p.tc2];
    if (t === 13)
      return `<path d="M86 186 L100 214 L114 186Z" fill="#fff"/><path d="M86 186 L96 210 M114 186 L104 210" stroke="#16181F" stroke-width="2.4"/><path d="M89 186 L89 196 L100 191Z M111 186 L111 196 L100 191Z" fill="${ac}"/><circle cx="100" cy="191" r="2.6" fill="${shade(ac, -0.25)}"/>`;
    if (t === 11)
      return `<path d="M86 185 L100 203 L114 185Z" fill="${ac}"/><circle cx="84" cy="206" r="2.6" fill="#2F3D63"/><circle cx="116" cy="206" r="2.6" fill="#2F3D63"/>`;
    if (t === 14)
      return `<path d="M70 192 Q86 204 100 196 Q114 204 130 192" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M84 214 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2Z M118 210 l1 2.6 2.6 1 -2.6 1 -1 2.6 -1 -2.6 -2.6 -1 2.6 -1Z" fill="#fff"/>`;
    if (t === 15)
      return `<path d="M64 190 L74 200 M136 190 L126 200" stroke="${c2}" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="216" r="11" fill="#FFC93C"/>`;
    if (t === 12)
      return `<rect x="84" y="176" width="32" height="16" rx="7" fill="${c}"/><path d="M100 192 V232" stroke="${shade(c, -0.35)}" stroke-width="2.4"/><path d="M70 210 Q100 216 130 210" stroke="${shade(c, -0.18)}" stroke-width="2.4" fill="none"/>`;
    if (t === 8)
      return `<path d="M85 186 Q100 199 115 186" stroke="${shade(c, -0.18)}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="62" y="212" width="76" height="14" fill="${c2}"/><path d="M80 219h8M82 215l4 8M86 215l-4 8M112 219h8M114 215l4 8M118 215l-4 8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
    if (t === 9)
      return `<path d="M87 186 Q100 197 113 186" stroke="${shade(c, -0.18)}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M100 202 L88 228 H112Z" fill="#2DBE8C"/><circle cx="100" cy="201" r="4" fill="#FFC93C"/><circle cx="96" cy="216" r="2.2" fill="#FF4F8B"/><circle cx="104" cy="222" r="2.2" fill="#fff"/>`;
    if (t === 10)
      return `<path d="M88 185 L100 197 L112 185" fill="${c2}"/><circle cx="104" cy="210" r="2.2" fill="#fff"/><circle cx="76" cy="214" r="3" fill="${c2}" opacity=".85"/><circle cx="124" cy="204" r="3" fill="${c2}" opacity=".85"/>`;
    return '';
  }
  function svgWrap(vb, inner, attrs) {
    let body = GDEFS() + inner;
    const h = GHASH(vb + body);
    body = body.split('GQZ_').join('g' + h.toString(36) + '_');
    attrs = attrs.replace('--chd:@', `--chd:-${((h % 9) * 0.61).toFixed(2)}s`);
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${attrs}>${body}</svg>`;
  }
  function svgFull(p, mood, pose) {
    const s = svgFull2D(p, mood, pose);
    try {
      return window.C3D ? C3D.swap(s, p, pose || mood, 'full') : s;
    } catch (_) {
      return s;
    }
  }
  function svgFull2D(p, mood, pose) {
    GBEGIN();
    const bd = body(p, pose || mood);
    const pm = pose || mood,
      top = Math.min(
        pm === 'cheer' || pm === 'shocked' || pm === 'cry' ? -6 : 0,
        HTOP[p.hat] == null ? 0 : HTOP[p.hat] - 4,
      );
    const inner = `<g class="chall"><g class="chhd">${head(p, mood, 'back')}</g>${bd.svg}<g class="chhd">${head(p, mood, 'front')}</g></g>`;
    return svgWrap(
      `0 ${top} 200 ${bd.H - top}`,
      inner,
      `role="img" aria-label="Character, ${mood}" data-ch="live" data-chm="${pm || 'happy'}" style="--chd:@"`,
    );
  }
  function svgHead(p, mood, vb = '14 2 172 194') {
    GBEGIN();
    const inner = head(p, mood || '');
    return svgWrap(vb, inner, 'aria-hidden="true"');
  }
  /*
   * game circles: the finished bust is drawn once into an image and reused (2 DOM nodes per avatar
   * instead of ~60, same picture)
   */
  const BIMG = new Map();
  function mfDedupe(s) {
     const e = s.indexOf('>');
    if (e < 0) return s;
    const seen = new Set();
    const h = s.slice(0, e).replace(/\s([\w:-]+)(="[^"]*")?/g, (m, n) => {
      if (seen.has(n)) return '';
      seen.add(n);
      return m;
    });
    return h + s.slice(e);
  }
  function svgBustImg(p, mood) {
    const s = mfDedupe(svgBust(p, mood)),
      c3m = /\sdata-c3([kw])="([^"]+)"/.exec(s.slice(0, s.indexOf('>'))),
      c3k = c3m && c3m[2];
    let u = BIMG.get(s);
    if (!u) {
      try {
        u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
      } catch (_) {
        u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
      }
      if (BIMG.size > 400) BIMG.clear();
      BIMG.set(s, u);
    }
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img"${c3k ? ` data-c3${c3m[1]}="${c3k}"` : ''}><image href="${u}" width="100" height="100"/></svg>`;
  }
  function svgBust(p, mood) {
    const s = svgBust2D(p, mood);
    try {
      return window.C3D ? C3D.swap(s, p, mood, 'bust') : s;
    } catch (_) {
      return s;
    }
  }
  function svgBust2D(p, mood) {
    GBEGIN();
    const inner = bust(p, mood || '');
    return svgWrap(bustVB(p), inner, `aria-hidden="true" data-ch="bust" style="--chd:@"`);
  }

  const ADJ = {
    es: ['Size', 'Smaller', 'Bigger'],
    ey: ['Up / down', 'Up', 'Down'],
    eg: ['Spacing', 'Closer', 'Farther'],
    et: ['Tilt', 'Tilt in', 'Tilt out'],
    fw: ['Width', 'Narrower', 'Wider'],
    bw: ['Thickness', 'Thinner', 'Thicker'],
    by: ['Up / down', 'Up', 'Down'],
    ns: ['Size', 'Smaller', 'Bigger'],
    ny: ['Up / down', 'Up', 'Down'],
    ms: ['Size', 'Smaller', 'Bigger'],
    my: ['Up / down', 'Up', 'Down'],
    h: ['Height', 'Shorter', 'Taller'],
    b: ['Build', 'Slimmer', 'Wider'],
    ew: ['Width', 'Thinner', 'Wider'],
    bs: ['Size', 'Smaller', 'Bigger'],
    bg: ['Spacing', 'Closer', 'Farther'],
    bt: ['Tilt', 'Tilt in', 'Tilt out'],
    mw: ['Width', 'Thinner', 'Wider'],
    gs: ['Size', 'Smaller', 'Bigger'],
    gy: ['Up / down', 'Up', 'Down'],
  };
  function stepDef(k) {
    for (const t of Object.values(TABS))
      for (const pt of t.parts) if (pt.sl) for (const q of pt.sl) if (q[0] === k) return q;
    return null;
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', e => {
      const bt = e.target.closest && e.target.closest('#chx [data-chstep]');
      if (!bt || bt.disabled) return;
      const q = stepDef(bt.dataset.chstep);
      if (!q || !E.d) return;
      const [k, , a, mx, s] = q,
        st = Math.max(s, (mx - a) / 12);
      let v = +E.d[k] + +bt.dataset.d * st;
      v = Math.round(v / s) * s;
      v = +Math.min(mx, Math.max(a, v)).toFixed(3);
      setv(k, v);
      try {
        gnSfx('tap');
      } catch (e) {
        report(e);
      }
    });
    const st = document.createElement('style');
    st.id = 'gn-mii-ed';
    st.textContent = `.chadj{display:flex;flex-direction:column;gap:12px}
.chadjr{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;align-items:center}
.chadjn{font-size:13px;font-weight:800;letter-spacing:.02em}
.chmeter{position:relative;height:6px;border-radius:3px;background:#E3E6EE;display:block}
.chmeter b{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#FF4F8B;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.chstep{min-height:44px;border:0;border-radius:12px;background:#fff;color:#1E2233;font:800 15px var(--display,system-ui);box-shadow:inset 0 0 0 2px #E3E6EE;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.chstep:active{transform:scale(.96);background:#F4F5F9}.chstep:disabled{opacity:.4;cursor:default}
html.dark .chstep{background:#24252C;color:#F2F2F5;box-shadow:inset 0 0 0 2px #34353F}html.dark .chmeter{background:#34353F}
.chbig.chzoom{animation:chzin .25s cubic-bezier(.22,1,.36,1)}@keyframes chzin{from{transform:scale(.85);opacity:.4}}
/* Mii-style life (Nov 27 round 4): breathe, blink, head tilt; hop on a win, slump when sad. Only where a character is the point of the screen (maker, result card, splash, TV); game circles are still pictures. */
@media (prefers-reduced-motion:no-preference){
:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-ch] .cheye{transform-box:fill-box;transform-origin:center;animation:chblink 4.4s infinite;animation-delay:var(--chd,0s)}
:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-ch="live"] .chall{transform-box:view-box;transform-origin:100px 330px;animation:chbreathe 3.2s ease-in-out infinite;animation-delay:var(--chd,0s)}
:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-ch="live"] .chhd{transform-box:view-box;transform-origin:100px 186px;animation:chtilt 7s ease-in-out infinite;animation-delay:var(--chd,0s)}
:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-chm="cheer"] .chall{animation:chhop 1.6s cubic-bezier(.22,1,.36,1) infinite}
:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-chm="cry"] .chhd,:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-chm="pout"] .chhd,:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-chm="sleepy"] .chhd{animation:none;transform:translateY(5px) rotate(-3deg)}
:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-chm="shocked"] .chall{animation:chjolt 2.4s cubic-bezier(.34,1.36,.64,1) infinite}
:is(.chbig,.chres svg,#splash svg,html.tv svg)[data-chm="angry"] .chhd{animation:chgrr .5s ease-in-out infinite}}
@keyframes chblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes chbreathe{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-2px) scale(1.006,1.012)}}
@keyframes chtilt{0%,100%{transform:rotate(0)}30%{transform:rotate(-2.5deg)}60%{transform:rotate(1.5deg)}}
@keyframes chhop{0%{transform:translateY(0) scale(1.06,.94)}10%{transform:translateY(0) scale(.97,1.04)}26%{transform:translateY(-22px)}42%{transform:translateY(0) scale(1.05,.95)}52%{transform:translateY(0) scale(.98,1.03)}66%{transform:translateY(-16px)}80%,100%{transform:translateY(0) scale(1,1)}}
@keyframes chjolt{0%,60%,100%{transform:translateY(0)}10%{transform:translateY(-8px) scale(.97,1.04)}22%{transform:translateY(0)}}
@keyframes chgrr{0%,100%{transform:rotate(0)}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}`;
    (document.head || document.documentElement).appendChild(st);
  }

  const MOODS = [
    ['happy', 'Happy'],
    ['cheer', 'Cheer'],
    ['angry', 'Angry'],
    ['pout', 'Pout'],
    ['cry', 'Cry'],
    ['smug', 'Smug'],
    ['shocked', 'Shocked'],
    ['sleepy', 'Sleepy'],
  ];

  const T = (k, n, names, o = {}) => ({ k, n, names, ...o });
  const TABS = {
    color: { n: 'Color', parts: [{ gcolpick: 1 }] },
    hair: {
      n: 'Hair',
      parts: [
        T('hb', 'Length and shape', HB_N, { hairOnly: 1 }),
        T('hf', 'Bangs', HF_N, { hairOnly: 1 }),
        { sw: 'hc', n: 'Color', cols: HAIRC },
        { sw: 'streak', n: 'Streak', cols: STREAK },
        { tog: [['flip', 'Flip part']] },
        T('hacc', 'Hair accessory', HACC_N, { none: 0 }),
        { sw: 'haccc', n: 'Accessory color', cols: ACC },
      ],
    },
    face: {
      n: 'Face',
      parts: [
        T('face', 'Shape', FACE_N, { bald: 1 }),
        { sw: 'skin', n: 'Skin', cols: SKIN },
        { sl: [['fw', 'Width', 0.88, 1.12, 0.01]] },
        {
          tog: [
            ['blush', 'Blush'],
            ['freck', 'Freckles'],
            ['mole', 'Beauty mark'],
            ['dimp', 'Dimples'],
          ],
        },
        { sw: 'blc', n: 'Blush color', cols: BLUSHC },
        T('paint', 'Face paint', PAINT_N, { none: 0, zoomCheek: 1 }),
      ],
    },
    eyes: {
      n: 'Eyes',
      parts: [
        T('eye', 'Style', EYE_N, { zoom: 1 }),
        { sw: 'ec', n: 'Color', cols: EYEC },
        { sw: 'shadow', n: 'Eyeshadow', cols: SHADOW },
        {
          sl: [
            ['es', 'Size', 0.75, 1.3, 0.01],
            ['ey', 'Height', -12, 12, 1],
            ['eg', 'Spacing', 16, 32, 1],
            ['et', 'Tilt', -14, 14, 1],
            ['ew', 'Width', 0.75, 1.3, 0.01],
          ],
        },
      ],
    },
    brows: {
      n: 'Brows',
      parts: [
        T('brow', 'Style', BROW_N, { zoom: 1 }),
        { sw: 'bc', n: 'Color', cols: [null, ...HAIRC], off: 1 },
        {
          sl: [
            ['bs', 'Size', 0.7, 1.4, 0.01],
            ['bw', 'Thickness', 0.6, 1.6, 0.01],
            ['by', 'Height', -8, 8, 1],
            ['bg', 'Spacing', -6, 10, 1],
            ['bt', 'Tilt', -16, 16, 1],
          ],
        },
      ],
    },
    nose: {
      n: 'Nose',
      parts: [
        T('nose', 'Style', NOSE_N, { zoom: 1, none: 3 }),
        {
          sl: [
            ['ns', 'Size', 0.7, 1.5, 0.01],
            ['ny', 'Height', -6, 6, 1],
          ],
        },
        { tog: [['nring', 'Nose ring']] },
      ],
    },
    mouth: {
      n: 'Mouth',
      parts: [
        T('mouth', 'Style', MOUTH_N, { zoom: 1 }),
        { sw: 'lc', n: 'Lip color', cols: LIPC },
        {
          sl: [
            ['ms', 'Size', 0.7, 1.4, 0.01],
            ['my', 'Height', -10, 10, 1],
            ['mw', 'Width', 0.7, 1.4, 0.01],
          ],
        },
        T('fh', 'Facial hair', FH_N, { none: 0 }),
      ],
    },
    extras: {
      n: 'Glasses',
      parts: [
        T('gl', 'Glasses', GL_N, { zoom: 1, none: 0 }),
        { sw: 'gc', n: 'Frame color', cols: GLC },
        {
          sl: [
            ['gs', 'Size', 0.8, 1.25, 0.01],
            ['gy', 'Up / down', -6, 6, 1],
          ],
        },
        T('ear', 'Earrings', EAR_N, { none: 0 }),
      ],
    },
    outfit: {
      n: 'Outfit',
      parts: [
        { chips: 'top', n: 'Top', opts: TOP_N },
        { sw: 'tc', n: 'Main color', cols: CLOTH },
        { sw: 'tc2', n: 'Second color', cols: CLOTH },
        { chips: 'bot', n: 'Bottoms', opts: BOT_N },
        { sw: 'pc', n: 'Bottoms color', cols: PANTS },
        { chips: 'shs', n: 'Shoe style', opts: SHOE_N },
        { sw: 'shoe', n: 'Shoe color', cols: CLOTH },
        {
          sl: [
            ['h', 'Height', 0.85, 1.15, 0.01],
            ['b', 'Build', 0.8, 1.25, 0.01],
          ],
        },
      ],
    },
    hat: { n: 'Hat', parts: [T('hat', 'Hat', HAT_N, { none: 0 }), { sw: 'hatc', n: 'Color', cols: CLOTH }] },
    moods: {
      n: 'Moods',
      parts: [
        { moodpick: 'win', n: 'Your face when you win', opts: ['cheer', 'smug', 'happy', 'shocked'] },
        { moodpick: 'lose', n: 'Your face when you lose', opts: ['angry', 'pout', 'cry', 'shocked', 'smug'] },
        {
          note: 'Games show these on the win screen, and your losing face pops up when the other player takes the lead.',
        },
      ],
    },
  };

  function tileVB(pt, p) {
    if (pt.zoom) return `${100 - p.eg - 28} ${70 + p.ey} ${2 * p.eg + 56} ${112}`;
    if (pt.zoomCheek) return '60 110 100 70';
    if (pt.k === 'hb') return '-4 -6 208 260';
    return '14 2 172 194';
  }

  /* app glue: saved characters, editor screen, result moment */
  const ROSTER = {
    p1: LOOK_1,
    p2: (() => {
      try {
        return (
          localStorage.getItem('gn-legacy-names') === '0' ||
          (localStorage.getItem('gn-legacy-names') === null && !localStorage.getItem('gn2-me'))
        );
      } catch (_) {
        return false;
      }
    })()
      ? { ...BASE, skin: 7, hb: 5, hf: 2, hc: 0, top: 1, tc: 9, pc: 1 }
      : LOOK_2,
  };
  const get = p => Object.assign({}, BASE, ROSTER[p] || BASE, (window.chars && window.chars[p]) || {});
  const seas = c => {
    try {
      if (typeof holiday === 'function' && holiday() === 'xmas' && !c.hat) {
        c.hat = 3;
      }
    } catch (e) {
      report(e);
    }
    return c;
  };
  const mini = (p, mood) => svgBustImg(seas(get(p)), mood || '');
  const full = (p, mood) => svgFull(seas(get(p)), mood || 'happy');
  const E = { who: 'p1', d: null, tab: 'hair', mood: 'happy', hist: [], dirty: false, drag: false, snap: '' };
  function open(p) {
    E.who = p;
    E.d = get(p);
    E.tab = window.chars && window.chars[p] ? 'hair' : 'color';
    E.mood = 'happy';
    E.hist = [];
    E.dirty = !(window.chars && window.chars[p]);
  }
  function setv(k, v) {
    E.hist.push(JSON.stringify(E.d));
    if (E.hist.length > 80) E.hist.shift();
    E.d[k] = v;
    E.dirty = true;
    repaint();
  }
  function panel() {
    const p = mkView(E.d),
      t = TABS[E.tab];
    let h = '';
    for (const pt of t.parts) {
      if (pt.k) {
        h += `<div><p class="chlbl">${pt.n}</p><div class="chtiles">`;
        pt.names.forEach((nm2, i) => {
          const lk = GNLK(pt.k, i, p);
          if (lk === 2) return;
          const q = { ...p, [pt.k]: i };
          if (pt.k !== 'hat') q.hat = 0;
          if (pt.hairOnly) q.hacc = 0;
          if (pt.bald) {
            q.hb = 0;
            q.hf = 8;
            q.hacc = 0;
            q.ear = 0;
          }
          const inner = pt.none === i ? `<span class="chnone">None</span>` : svgHead(q, '', tileVB(pt, p));
          h += `<button type="button" class="chtile ${p[pt.k] === i ? 'on' : ''}${lk ? ' chlk' : ''}" ${lk ? 'data-gnshop="1"' : `data-chk="${pt.k}" data-chv="${i}"`} aria-label="${pt.n}: ${nm2}${lk ? ', in the Shop' : ''}">${inner}${lk ? '<i class="chlkb" aria-hidden="true"><svg class="ppic" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10.5" rx="2.6" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></i>' : ''}</button>`;
        });
        h += '</div></div>';
      }
      if (pt.sw) {
        h +=
          `<div><p class="chlbl">${pt.n}</p><div class="chsws">` +
          pt.cols
            .map((c, i) => {
              const v = pt.off ? i - 1 : i;
              return c
                ? `<button type="button" class="chsw ${p[pt.sw] === v ? 'on' : ''}" style="background:${c}" data-chk="${pt.sw}" data-chv="${v}" aria-label="${pt.n} ${i + 1}"></button>`
                : `<button type="button" class="chsw ${p[pt.sw] === v ? 'on' : ''}" style="background:linear-gradient(135deg,#fff 45%,#E0303A 45% 55%,#fff 55%)" data-chk="${pt.sw}" data-chv="${v}" aria-label="${pt.off ? 'Match hair' : 'None'}"></button>`;
            })
            .join('') +
          '</div></div>';
      }
      if (pt.sl) h += moveCard(p, pt.sl);
      if (0 && pt.sl) {
        h +=
          '<div class="chsls">' +
          pt.sl
            .map(
              ([k, n, a, b, s]) =>
                `<label class="chsl" for="chsl-${k}">${n}<input id="chsl-${k}" type="range" min="${a}" max="${b}" step="${s}" value="${p[k]}" data-chsl="${k}"></label>`,
            )
            .join('') +
          '</div>';
      }
      if (pt.tog) {
        h +=
          '<div class="chtogs">' +
          pt.tog
            .map(([k, n]) => `<button type="button" class="chchip ${p[k] ? 'on' : ''}" data-chtog="${k}">${n}</button>`)
            .join('') +
          '</div>';
      }
      if (pt.chips) {
        h +=
          `<div><p class="chlbl">${pt.n}</p><div class="chtogs">` +
          pt.opts
            .map((n, i) => {
              const lk = GNLK(pt.chips, i, p);
              return lk === 2
                ? ''
                : `<button type="button" class="chchip ${(p[pt.chips] || 0) === i ? 'on' : ''}${lk ? ' chlk' : ''}" ${lk ? 'data-gnshop="1"' : `data-chk="${pt.chips}" data-chv="${i}"`}${lk ? ` aria-label="${n}, in the Shop"` : ''}>${lk ? '<svg class="ppic" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10.5" rx="2.6" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg> ' : ''}${n}</button>`;
            })
            .join('') +
          '</div></div>';
      }
      if (pt.moodpick) {
        h +=
          `<div><p class="chlbl">${pt.n}</p><div class="chtiles">` +
          pt.opts
            .map(
              m =>
                `<button type="button" class="chtile ${p[pt.moodpick] === m ? 'on' : ''}" data-chmp="${pt.moodpick}" data-chv="${m}" aria-label="${m}">${svgHead({ ...p, hat: 0 }, m, '-6 0 212 200')}</button>`,
            )
            .join('') +
          '</div></div>';
      }
      if (pt.gcolpick) h += gcEd(E);
      if (pt.note) h += `<p class="chnote">${pt.note}</p>`;
    }
    return h;
  }
  function stage0() {
    const fz = /^(face|eyes|brows|nose|mouth|extras)$/.test(E.tab);
    return (fz ? svgHead(mkView(E.d), E.mood === 'happy' ? '' : E.mood, '16 6 168 190') : svgFull(E.d, E.mood)).replace(
      '<svg ',
      `<svg class="chbig chm-${E.mood}${fz ? ' chzoom' : ''}" `,
    );
  }
  function repaint() {
    const v = document.getElementById('chx');
    if (!v) return;
    if (v.classList.contains('m3')) {
      try {
        MK3D.paint();
      } catch (e) {
        report(e);
      }
      const sv = document.querySelector('[data-act=ch-save]');
      if (sv) {
        sv.disabled = !E.dirty;
        if (E.dirty) sv.textContent = 'Save';
      }
      return;
    }
    E.snap = JSON.stringify(E.d);
    v.querySelector('.chstage .chfig').innerHTML = stage();
    v.querySelector('.chmoods').innerHTML = MOODS.map(
      ([k, n]) => `<button type="button" class="chchip ${E.mood === k ? 'on' : ''}" data-chmood="${k}">${n}</button>`,
    ).join('');
    v.querySelector('.chtabs').innerHTML = tabsHtml();
    v.querySelector('.chpanel').innerHTML = panel();
    railPaint(v);
    const sv = document.querySelector('[data-act=ch-save]');
    if (sv) {
      sv.disabled = !E.dirty;
      if (E.dirty) sv.textContent = 'Save';
    }
  }
  const MK = { tab: null, hold: null, ptr: new Map(), g: null, raf: 0, ideas: null };
  /* which saved field each control moves, per tab. L = left of the face (position), R = right (shape) */
  const MKP = {
    extras: { L: ['gy'], R: ['gs'] },
    eyes: { L: ['ey', 'eg'], R: ['es', 'ew', 'et'] },
    brows: { L: ['by', 'bg'], R: ['bs', 'bw', 'bt'] },
    nose: { L: ['ny'], R: ['ns'] },
    mouth: { L: ['my'], R: ['ms', 'mw'] },
    face: { L: [], R: ['fw'] },
    outfit: { L: [], R: ['h', 'b'] },
  };
  const MKD = {
    face: { s: 'fw' },
    outfit: { y: 'h', yf: -0.0016, s: 'b' },
    extras: { y: 'gy', s: 'gs' },
    eyes: { y: 'ey', x: 'eg', s: 'es', r: 'et' },
    brows: { y: 'by', x: 'bg', s: 'bs', r: 'bt' },
    nose: { y: 'ny', s: 'ns' },
    mouth: { y: 'my', s: 'ms' },
  };
  const MKN = {
    extras: 'glasses',
    eyes: 'eyes',
    brows: 'eyebrows',
    nose: 'nose',
    mouth: 'mouth',
    face: 'face',
    outfit: 'body',
  };
  const IC = (d, w) =>
    `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w || 2.4}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ARW = {
    up: IC('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    down: IC('<path d="M12 5v14M6 13l6 6 6-6"/>'),
    in: IC('<path d="M2 12h7M6 8.5 9.5 12 6 15.5M22 12h-7M18 8.5 14.5 12 18 15.5"/>'),
    out: IC('<path d="M9.5 12H2M5.5 8.5 2 12l3.5 3.5M14.5 12H22M18.5 8.5 22 12l-3.5 3.5"/>'),
    sm: IC('<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12h9"/>'),
    bg: IC('<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12h9M12 7.5v9"/>'),
    thin: IC(
      '<ellipse cx="12" cy="12" rx="3.2" ry="7"/><path d="M2 12h4M4.5 10l1.8 2-1.8 2M22 12h-4M19.5 10l-1.8 2 1.8 2"/>',
      2,
    ),
    wide: IC(
      '<ellipse cx="12" cy="12" rx="6" ry="5"/><path d="M5 12H1.5M3.2 10 1.4 12l1.8 2M19 12h3.5M20.8 10l1.8 2-1.8 2"/>',
      2,
    ),
    tl: IC('<path d="M5 13a7 7 0 1 0 2.2-6.2"/><path d="M6.6 2.8v4.4H11"/>'),
    tr: IC('<path d="M19 13a7 7 0 1 1-2.2-6.2"/><path d="M17.4 2.8v4.4H13"/>'),
    lthin: IC('<path d="M4 12h16"/>', 1.6),
    lthick: IC('<path d="M5 12h14"/>', 6),
    short: IC('<rect x="7.5" y="10" width="9" height="9" rx="3"/><path d="M4 21h16"/>'),
    reset: IC('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 3v4.5h4.5"/>'),
    tall: IC('<rect x="8.5" y="3" width="7" height="16" rx="3"/><path d="M4 21h16"/>'),
  };
  const MKI = {
    ey: ['up', 'down'],
    by: ['up', 'down'],
    ny: ['up', 'down'],
    my: ['up', 'down'],
    eg: ['in', 'out'],
    bg: ['in', 'out'],
    es: ['sm', 'bg'],
    bs: ['sm', 'bg'],
    ns: ['sm', 'bg'],
    ms: ['sm', 'bg'],
    ew: ['thin', 'wide'],
    gy: ['up', 'down'],
    gs: ['sm', 'bg'],
    mw: ['thin', 'wide'],
    fw: ['thin', 'wide'],
    b: ['thin', 'wide'],
    bw: ['lthin', 'lthick'],
    et: ['tl', 'tr'],
    bt: ['tl', 'tr'],
    h: ['short', 'tall'],
  };
  function mkP() {
    return E.tab === 'extras' && !(E.d && E.d.gl) ? null : MKP[E.tab];
  }
  function mkD() {
    return E.tab === 'extras' && !(E.d && E.d.gl) ? null : MKD[E.tab];
  }
  function mkStep(k, dir) {
    const q = stepDef(k);
    if (!q || !E.d) return false;
    const [, , a, mx, s] = q,
      st = Math.max(s, (mx - a) / 14);
    let v = +E.d[k] + dir * st;
    v = Math.round(v / s) * s;
    v = +Math.min(mx, Math.max(a, v)).toFixed(3);
    if (v === +E.d[k]) return false;
    E.d[k] = v;
    E.dirty = true;
    return true;
  }
  function mkFast() {
    const v = document.getElementById('chx');
    if (!v) return;
    const f = v.querySelector('.chfig');
    if (f) f.innerHTML = stage();
    mkState(v);
    const sv = document.querySelector('[data-act=ch-save]');
    if (sv && E.dirty) {
      sv.disabled = false;
      sv.textContent = 'Save';
    }
  }
  function mkState(v) {
    v.querySelectorAll('[data-chrs]').forEach(b => {
      const q = stepDef(b.dataset.chrs);
      if (!q) return;
      const x = +E.d[q[0]],
        d = +b.dataset.d;
      b.disabled = d < 0 ? x <= q[2] + 1e-9 : x >= q[3] - 1e-9;
    });
    const ub = v.querySelector('[data-chundo]');
    if (ub) ub.disabled = !E.hist.length;
    v.querySelectorAll('[data-chmt]').forEach(m => {
      const q = stepDef(m.dataset.chmt);
      if (!q) return;
      m.style.width = (100 * Math.max(0, Math.min(1, (+E.d[q[0]] - q[2]) / (q[3] - q[2])))).toFixed(1) + '%';
    });
    const rb = v.querySelector('[data-chreset]');
    if (rb) {
      const ks = rb.dataset.chreset.split(','),
        O = MK.orig || BASE,
        at = ks.every(k => +E.d[k] === +O[k]);
      rb.disabled = at;
      rb.setAttribute('aria-label', 'Reset ' + (MKN[E.tab] || 'part') + ' to how it was');
    }
  }
  function mkRow(k) {
    const L = ADJ[k] || [k, 'Less', 'More'],
      ic = MKI[k] || ['sm', 'bg'];
    return `<div class="chrow"><span>${L[0]}</span><i class="chmt" aria-hidden="true"><b data-chmt="${k}"></b></i><div><button type="button" class="chrb" data-chrs="${k}" data-d="-1" aria-label="${L[1]} (${MKN[E.tab] || 'part'})">${ARW[ic[0]]}</button><button type="button" class="chrb" data-chrs="${k}" data-d="1" aria-label="${L[2]} (${MKN[E.tab] || 'part'})">${ARW[ic[1]]}</button></div></div>`;
  }
  function railPaint(v) {
    if (!E.hist.length && MK.origD !== E.d) {
      MK.orig = { ...E.d };
      MK.origWho = E.who;
      MK.origD = E.d;
    }
    const P = mkP(),
      st = v.querySelector('.chstage');
    if (!st) return;
    st.classList.toggle('chrails', !!P);
    const tk = E.tab + (P ? '+' : '-');
    if (MK.tab !== tk) {
      MK.tab = tk;
      const l = v.querySelector('.chrl'),
        r = v.querySelector('.chrr');
      if (l)
        l.innerHTML = P
          ? P.L.map(mkRow).join('') +
            `<div class="chrow"><div><button type="button" class="chrb chrst" data-chreset="${P.L.concat(P.R).join(',')}">Reset</button></div></div>`
          : '';
      if (r) r.innerHTML = P ? P.R.map(mkRow).join('') : '';
    }
    const D = mkD(),
      t = E.tab;
    st.classList.toggle('chtouch', !!D);
    st.classList.toggle('chmoodtab', t === 'moods');
    const hn = v.querySelector('.chhint');
    if (hn) {
      const tx =
        t === 'face'
          ? '<b>Pinch</b> to change width'
          : t === 'outfit'
            ? '<b>Drag</b> or <b>pinch</b> me'
            : D
              ? D.r
                ? '<b>Drag</b>, <b>pinch</b> or <b>twist</b>'
                : '<b>Drag</b> or <b>pinch</b> it'
              : t === 'color'
                ? 'Your game color'
                : t === 'moods'
                  ? 'Win and lose faces'
                  : t === 'extras'
                    ? 'Pick glasses first'
                    : 'Tap a style below';
      hn.innerHTML = tx ? `<span>${tx}</span>` : '';
      hn.hidden = !tx;
    }
    const hb = v.querySelector('.chhid');
    if (hb) {
      const h = mkHid(t);
      hb.textContent = h ? (h === 'Glasses and hat' ? 'Glasses + hat hidden' : h + ' hidden') : '';
      hb.hidden = !h;
    }
    mkState(v);
  }
  /* the panel: one short card instead of the old rows of buttons */
  function moveCard(p, sl) {
    return '';
  }
  function selRect(svg) {
    const p = E.d,
      t = E.tab;
    if (!/^(eyes|brows|nose|mouth|extras)$/.test(t) || !/chzoom/.test(svg)) return svg;
    let x, y, w, h;
    if (t === 'eyes') {
      const k = p.es * 0.86;
      w = 2 * p.eg + 30 * k * (p.ew || 1);
      h = 26 * k;
      x = 100 - w / 2;
      y = 124 + p.ey - h / 2;
    } else if (t === 'brows') {
      const k = p.bs || 1;
      w = 2 * (p.eg + (p.bg || 0)) + 28 * k;
      h = 18 * k;
      x = 100 - w / 2;
      y = 103 + p.ey + p.by - h / 2;
    } else if (t === 'extras') {
      if (!p.gl) return svg;
      const k = p.gs || 1;
      w = (2 * p.eg + 44) * k;
      h = 34 * k;
      x = 100 - w / 2;
      y = 124 + p.ey + (p.gy || 0) - h / 2;
    } else if (t === 'nose') {
      w = 26 * p.ns;
      h = 24 * p.ns;
      x = 100 - w / 2;
      y = 143 + p.ny - h / 2;
    } else {
      w = 36 * p.ms * (p.mw || 1);
      h = 24 * p.ms;
      x = 100 - w / 2;
      y = 163 + p.my - h / 2;
    }
    const r = `<rect class="chsel${MK.g ? ' on' : ''}${MK.lim ? ' lim' : ''}" x="${(x - 5).toFixed(1)}" y="${(y - 5).toFixed(1)}" width="${(w + 10).toFixed(1)}" height="${(h + 10).toFixed(1)}" rx="9"/>`;
    const i = svg.lastIndexOf('</svg>');
    return svg.slice(0, i) + r + svg.slice(i);
  }
  function stage() {
    return selRect(stage0());
  }
  function mkHid(t) {
    const p = E.d || {};
    const g = (t === 'eyes' || t === 'brows') && p.gl,
      h = /^(face|eyes|brows|nose|mouth|extras)$/.test(t) && p.hat;
    return g && h ? 'Glasses and hat' : g ? 'Glasses' : h ? 'Hat' : '';
  }
  function mkView(p) {
    const t = E.tab;
    if (!p) return p;
    const q = { ...p };
    if (t === 'eyes' || t === 'brows') q.gl = 0;
    if (/^(face|eyes|brows|nose|mouth|extras)$/.test(t)) q.hat = 0;
    return q;
  }
  /* tab icons (all tabs on screen at once, two rows) */
  const TABIC = {
    color:
      '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="9.5" r="1.4" fill="currentColor"/><circle cx="14.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="16" cy="13.5" r="1.4" fill="currentColor"/><path d="M11 20c-1.5-2 0-4 2-3.5"/>',
    hair: '<path d="M4.5 15c-1-7 3-11 7.5-11s8.5 4 7.5 11"/><path d="M7 11c3 0 6-1.5 7.5-4 1 2 2.5 3.5 2.5 4"/><path d="M4.5 15c0 3 1 5 2 6M19.5 15c0 3-1 5-2 6"/>',
    face: '<ellipse cx="12" cy="12.5" rx="7.5" ry="8.5"/><path d="M9 11h.01M15 11h.01M9.5 15.5q2.5 2 5 0"/>',
    eyes: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>',
    brows: '<path d="M3 13q4-5 8-2M13 11q4-3 8 2"/>',
    nose: '<path d="M13 4c-1 5-4 8-4 11 0 2 2 3 4 2.5 1.5.5 3 0 3-1.5"/>',
    mouth: '<path d="M4 11q8 9 16 0"/><path d="M4 11h16"/>',
    extras: '<circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 13h2M3 12 2 9M21 12l1-3"/>',
    outfit: '<path d="M8 3 3.5 6.5 6 10l2-1v12h8V9l2 1 2.5-3.5L16 3q-1 3-4 3T8 3z"/>',
    hat: '<path d="M3 17h18"/><path d="M6 17c0-6 2.5-10 6-10s6 4 6 10"/>',
    moods: '<circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M8 14.5q4 4 8 0"/>',
  };
  function tabsHtml() {
    return Object.entries(TABS)
      .map(
        ([k, t]) =>
          `<button type="button" role="tab" aria-selected="${E.tab === k}" class="chtab ${E.tab === k ? 'on' : ''}" data-chtab="${k}">${IC(TABIC[k] || TABIC.face, 2).replace('width="22" height="22"', 'width="20" height="20"')}<span>${t.n}</span></button>`,
      )
      .join('');
  }
  function ideasPaint() {
    let o = document.querySelector('.chideas');
    if (!o) {
      o = document.createElement('div');
      o.className = 'chideas';
      o.setAttribute('role', 'dialog');
      o.setAttribute('aria-label', 'Pick a look');
      document.body.appendChild(o);
    }
    MK.ideas = Array.from({ length: 9 }, () => rlook(E.d));
    o.innerHTML = `<div class="chidc"><div class="chidh"><b>Pick a look</b><span>Then change anything you like.</span></div><div class="chidg">${MK.ideas.map((d, i) => `<button type="button" class="chtile" data-chidea="${i}" aria-label="Look ${i + 1}">${svgHead(d, '', '6 -10 188 206')}</button>`).join('')}</div><div class="chidb"><button type="button" class="btn" data-chidmore="1">${DIE}More looks</button><button type="button" class="btn ghost" data-chidx="1">Close</button></div></div>`;
    requestAnimationFrame(() => {
      o.classList.add('on');
      const f = o.querySelector('.chidc');
      try {
        f.setAttribute('tabindex', '-1');
        f.focus({ preventScroll: true });
      } catch (e) {
        report(e);
      }
    });
  }
  function ideasClose() {
    const o = document.querySelector('.chideas');
    if (o) {
      o.classList.remove('on');
      setTimeout(() => o.remove(), 220);
    }
    MK.ideas = null;
  }
  const DIE = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="vertical-align:-4px;margin-right:4px"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8.5" cy="8.5" r="1.7" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.7" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.7" fill="currentColor"/></svg>`;
  const UNDO = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="vertical-align:-4px;margin-right:4px" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>`;
  function mkBuzz() {
    try {
      navigator.vibrate && navigator.vibrate(6);
    } catch (e) {
      report(e);
    }
  }
  if (typeof document !== 'undefined') {
    /* press and hold a side button: one step at once, then repeats while held */
    const stop = () => {
      const h = MK.hold;
      if (!h) return;
      clearTimeout(h.t);
      clearInterval(h.i);
      MK.hold = null;
      if (h.moved) repaint();
    };
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest && e.target.closest('#chx [data-chrs]');
      if (!b || b.disabled) return;
      e.preventDefault();
      stop();
      const k = b.dataset.chrs,
        d = +b.dataset.d,
        snap = JSON.stringify(E.d),
        h = (MK.hold = { b, moved: false, t: 0, i: 0 });
      const go = () => {
        if (mkStep(k, d)) {
          if (!h.moved) {
            E.hist.push(snap);
            if (E.hist.length > 80) E.hist.shift();
          }
          h.n = (h.n || 0) + 1;
          h.moved = true;
          mkFast();
          mkBuzz();
          if (h.n % 3 === 1)
            try {
              gnSfx('tap');
            } catch (e) {
              report(e);
            }
        } else if (h.i) {
          clearInterval(h.i);
          h.i = 0;
        }
      };
      go();
      h.t = setTimeout(() => {
        h.i = setInterval(go, 85);
      }, 380);
      try {
        b.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => document.addEventListener(n, stop));
    document.addEventListener('pointermove', e => {
      const h = MK.hold;
      if (!h) return;
      const r = h.b.getBoundingClientRect();
      if (e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12)
        stop();
    });
    /* back to a calm face when leaving the Moods tab; Undo jumps to the tab it changes */
    const keyTab = k => {
      for (const [tk, t] of Object.entries(TABS))
        for (const pt of t.parts) {
          if (
            pt.k === k ||
            pt.sw === k ||
            pt.chips === k ||
            pt.moodpick === k ||
            (pt.gcolpick && k === 'gcol') ||
            (pt.sl && pt.sl.some(q => q[0] === k)) ||
            (pt.tog && pt.tog.some(q => q[0] === k))
          )
            return tk;
        }
      return null;
    };
    document.addEventListener(
      'click',
      e => {
        const b = e.target.closest && e.target.closest('#chx button');
        if (!b) return;
        if (b.dataset.chtab && b.dataset.chtab !== 'moods') E.mood = 'happy';
        if (b.dataset.chundo && E.hist.length) {
          const before = E.d;
          setTimeout(() => {
            if (E.d === before) return;
            const ch = Object.keys({ ...before, ...E.d }).filter(
              k => JSON.stringify(before[k]) !== JSON.stringify(E.d[k]),
            );
            const tabs = [...new Set(ch.map(keyTab).filter(Boolean))];
            if (tabs.length === 1 && tabs[0] !== E.tab) {
              E.tab = tabs[0];
              repaint();
            }
          }, 0);
        }
      },
      true,
    );
    /* keyboard / TV remote: Enter or Space still works on a side button */
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('#chx [data-chrs]');
      if (!b || b.disabled || e.detail) return;
      const s = JSON.stringify(E.d);
      if (mkStep(b.dataset.chrs, +b.dataset.d)) {
        E.hist.push(s);
        repaint();
      }
    });
    /* drag, pinch and twist the part on the face */
    const pts = () => [...MK.ptr.values()];
    const begin = () => {
      const f = document.querySelector('#chx .chfig svg'),
        D = mkD();
      if (!f || !D) return null;
      const r = f.getBoundingClientRect(),
        vb = (f.getAttribute('viewBox') || '0 0 168 190').split(/[ ,]+/).map(Number);
      const P = pts(),
        g = {
          D,
          u: vb[2] / r.width,
          cx: r.left + r.width / 2,
          d0: { ...E.d },
          snap: JSON.stringify(E.d),
          p0: P.map(q => ({ ...q })),
          moved: false,
        };
      if (P.length > 1) {
        g.dist = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y) || 1;
        g.ang = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x);
      } else g.side = P[0].x < g.cx ? -1 : 1;
      return g;
    };
    const setK = (k, v) => {
      const q = stepDef(k);
      if (!q) return;
      v = Math.round(v / q[4]) * q[4];
      if (v < q[2] - q[4] * 0.5 || v > q[3] + q[4] * 0.5) MK.hit = 1;
      E.d[k] = +Math.min(q[3], Math.max(q[2], v)).toFixed(3);
    };
    const move = () => {
      MK.raf = 0;
      const g = MK.g;
      if (!g) return;
      const P = pts(),
        D = g.D;
      MK.hit = 0;
      if (P.length > 1 && g.dist) {
        const dist = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y),
          ang = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x);
        let ra = dist / g.dist;
        ra = Math.abs(ra - 1) < 0.03 ? 1 : ra > 1 ? ra - 0.03 : ra + 0.03;
        if (D.s) setK(D.s, g.d0[D.s] * ra);
        if (D.r) {
          let da = ((ang - g.ang) * 180) / Math.PI;
          if (da > 180) da -= 360;
          if (da < -180) da += 360;
          da = Math.abs(da) < 6 ? 0 : da - Math.sign(da) * 6;
          setK(D.r, g.d0[D.r] + da * 0.6);
        }
      } else if (P.length === 1 && g.p0.length === 1) {
        const rx = P[0].x - g.p0[0].x,
          ry = P[0].y - g.p0[0].y;
        if (!g.ax && Math.hypot(rx, ry) > 8) g.ax = D.x && Math.abs(rx) > Math.abs(ry) * 1.2 ? 'x' : 'y';
        const dx = rx * g.u,
          dy = ry * g.u;
        if (g.ax === 'y' && D.y) setK(D.y, g.d0[D.y] + dy * (D.yf || 1));
        if (g.ax === 'x' && D.x) setK(D.x, g.d0[D.x] + dx * g.side);
      }
      if (MK.hit && !g.hit) {
        g.hit = 1;
        try {
          navigator.vibrate && navigator.vibrate([10, 40, 10]);
        } catch (e) {
          report(e);
        }
      }
      MK.lim = !!MK.hit;
      const ch = JSON.stringify(E.d) !== g.snap;
      if (ch && !g.moved) {
        g.moved = true;
        E.hist.push(g.snap);
        if (E.hist.length > 80) E.hist.shift();
      }
      if (ch) E.dirty = true;
      mkFast();
    };
    document.addEventListener('pointerdown', e => {
      const f = e.target.closest && e.target.closest('#chx .chstage.chtouch .chfig');
      if (!f) return;
      e.preventDefault();
      MK.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try {
        f.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
      if (MK.g && MK.g.moved && pts().length > 1) {
        /* a second finger joins: restart from here as a pinch */
      }
      MK.g = begin();
      mkFast();
    });
    document.addEventListener('pointermove', e => {
      if (!MK.ptr.has(e.pointerId)) return;
      MK.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!MK.raf) MK.raf = requestAnimationFrame(move);
    });
    const up = e => {
      if (!MK.ptr.has(e.pointerId)) return;
      MK.ptr.delete(e.pointerId);
      const moved = MK.g && MK.g.moved;
      if (MK.ptr.size) {
        MK.g = begin();
        if (MK.g && moved) MK.g.moved = true;
      } else {
        MK.g = null;
        MK.lim = false;
        if (moved) {
          try {
            gnSfx('tap');
          } catch (e) {
            report(e);
          }
        }
        repaint();
      }
    };
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
    document.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('button');
      if (!t) return;
      const ds = t.dataset;
      if (ds.chreset && t.closest('#chx')) {
        const s = JSON.stringify(E.d),
          O = MK.orig || BASE,
          ks = ds.chreset.split(',');
        ks.forEach(k => {
          E.d[k] = O[k];
        });
        try {
          gnSfx('tap');
        } catch (e) {
          report(e);
        }
        if (JSON.stringify(E.d) !== s) {
          E.hist.push(s);
          E.dirty = true;
        }
        repaint();
        return;
      }
      if (ds.chideas && t.closest('#chx')) {
        ideasPaint();
        try {
          gnSfx('tap');
        } catch (e) {
          report(e);
        }
        return;
      }
      if (ds.chidmore) {
        ideasPaint();
        try {
          gnSfx('tap');
        } catch (e) {
          report(e);
        }
        return;
      }
      if (ds.chidx) {
        ideasClose();
        return;
      }
      if (ds.chidea && MK.ideas) {
        const d = MK.ideas[+ds.chidea];
        if (d) {
          E.hist.push(JSON.stringify(E.d));
          E.d = { ...d };
          MK.orig = { ...d };
          MK.origD = E.d;
          E.dirty = true;
          ideasClose();
          repaint();
          try {
            gnSfx('pop');
          } catch (_) {
            try {
              gnSfx('tap');
            } catch (e) {
              report(e);
            }
          }
        }
        return;
      }
    });
    document.addEventListener('click', e => {
      const o = document.querySelector('.chideas');
      if (o && e.target === o) ideasClose();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.querySelector('.chideas')) ideasClose();
    });
    const st2 = document.createElement('style');
    st2.id = 'gn-mii-ed2';
    st2.textContent = `
.chstage{position:sticky}
.chfig{height:clamp(200px,31vh,280px)!important}
.chstage{padding-top:10px!important}
.chbar{margin-top:6px}
.chhid{position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:3;font:800 11px/20px var(--body,system-ui);padding:0 9px;border-radius:10px;background:rgba(255,255,255,.92);color:#44506A;white-space:nowrap;box-shadow:0 1px 3px rgba(30,60,110,.15);pointer-events:none}.chhid[hidden]{display:none}
.chrail{position:absolute;top:10px;height:clamp(200px,31vh,280px);display:flex;flex-direction:column;justify-content:center;gap:5px;z-index:2}
.chrl{left:6px}.chrr{right:6px}
.chstage:not(.chrails) .chrail{display:none}
.chrow{display:flex;flex-direction:column;align-items:center;gap:2px}
.chrow>span{font:800 11px/13px var(--body,system-ui);color:#44506A;letter-spacing:.02em;white-space:nowrap}
.chrow>div{display:flex;gap:4px}
.chmt{position:relative;display:block;width:60px;height:4px;border-radius:2px;background:#D5DDEC;margin:1px 0 3px;overflow:hidden}.chmt b{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#FF4F8B;transition:width .08s}
.chsel.lim{stroke:#E5322B;stroke-dasharray:none;stroke-width:2.4}
.chhint{display:flex;align-items:center;justify-content:center;gap:6px;height:22px;margin:0;font-size:12.5px;line-height:22px;color:#44506A;text-align:center;white-space:nowrap;overflow:hidden;max-width:100%}.chhint span{overflow:hidden;text-overflow:ellipsis}.chhint[hidden]{display:flex;visibility:hidden}
.chmoods{display:none!important}
.chbtns:empty{display:none}
.chbar{display:flex;align-items:center;gap:6px;width:100%;padding:0 4px;box-sizing:border-box}
.chbar .chhint{flex:1;min-width:0}
.chpill{flex:none;display:inline-flex;align-items:center;min-height:40px;padding:0 11px;border-radius:20px;border:0;background:#fff;color:#1E2233;font:800 14px var(--display,system-ui);box-shadow:0 2px 0 #C9D3E6;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}
.chpill.dk{background:#1E2233;color:#fff;box-shadow:0 2px 0 #000}
.chpill:active{transform:translateY(2px);box-shadow:none}.chpill:disabled{opacity:.4;box-shadow:none}
.chpill svg{width:18px;height:18px}
html.dark .chpill:not(.dk){background:#fff;color:#1E2233}.chhint svg{flex:none;color:#FF4F8B}.chhint b{color:#1E2233}
.chmoods .chchip{min-height:40px}.chpanel .chchip{min-height:40px}
.chrb.chrst{width:auto;border-radius:21px;padding:0 14px;font:800 13px var(--display,system-ui)}
.chbtns .btn:disabled{opacity:.45}
html.dark .chmoods .chchip.on{background:#1E2233;color:#fff;border-color:#1E2233}
.chrb.chrst:disabled{opacity:.4}.chtile.chlk{position:relative}.chtile.chlk svg{opacity:.55;filter:grayscale(.5)}.chlkb{position:absolute;right:3px;top:3px;font-style:normal;font-size:13px;line-height:1}.chchip.chlk{opacity:.7;border-style:dashed}
@media (prefers-reduced-motion:no-preference){:is(.chbig,.chres svg,html.tv svg) .chlite{animation:chlite 1.1s steps(2) infinite}@keyframes chlite{50%{opacity:.35}}}.chsw{width:40px!important;height:40px!important}
.chrb{width:42px;height:42px;border-radius:50%;border:0;background:#fff;color:#1E2233;display:grid;place-items:center;padding:0;box-shadow:0 2px 0 #C9D3E6,0 3px 8px rgba(30,60,110,.14);cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;transition:transform .08s,background .08s}
.chrb:active{transform:translateY(2px) scale(.94);box-shadow:0 0 0 #C9D3E6,0 1px 4px rgba(30,60,110,.14);background:#EEF3FF}
.chrb:disabled{opacity:.35;box-shadow:none;cursor:default}
.chrb svg{pointer-events:none}
.chstage.chtouch .chfig{touch-action:none;cursor:grab}
.chsel{fill:none;stroke:#FF4F8B;stroke-width:1.6;stroke-dasharray:4 3;opacity:.85;pointer-events:none}
.chsel.on{stroke-dasharray:none;stroke-width:2;opacity:1}
@media (prefers-reduced-motion:no-preference){.chsel:not(.on){animation:chselp 1.4s ease-in-out infinite}@keyframes chselp{50%{opacity:.35}}}
.chtabs{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;overflow:visible!important;padding:0 0 4px}
.chtab{display:flex!important;flex-direction:column;align-items:center;gap:1px;padding:5px 2px 4px!important;min-height:44px;border-radius:14px!important;font:800 11.5px var(--display,system-ui)!important;min-width:0}
.chtab span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chmove{display:flex;flex-direction:column;gap:10px;align-items:flex-start;background:#F4F7FD;border-radius:14px;padding:12px 14px}
.chmove p{margin:0;font-size:14px;line-height:1.4;color:#44506A}.chmove b{color:#1E2233}
.chmove .chchip{min-height:40px}
.chideas{position:fixed;inset:0;z-index:60;background:rgba(20,22,32,0);display:flex;align-items:flex-end;justify-content:center;transition:background .2s}
.chideas.on{background:rgba(20,22,32,.45)}
.chidc{width:100%;max-width:520px;background:#fff;border-radius:24px 24px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px;transform:translateY(100%);transition:transform .26s cubic-bezier(.22,1,.36,1);max-height:calc(100dvh - 40px);overflow:auto}
.chideas.on .chidc{transform:none}.chidc:focus{outline:none}
.chidh{display:flex;flex-direction:column;gap:2px}.chidh b{font:800 20px var(--display,system-ui);color:#1E2233}.chidh span{font-size:14px;color:#6B7189}
.chidg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.chidg .chtile{background:#EEF4FF}
.chidb{display:flex;gap:8px}.chidb .btn{flex:1;white-space:nowrap}
.chbtns .btn{white-space:nowrap}
html.dark .chmove{background:#24252C}html.dark .chmove p{color:#B9BED0}html.dark .chmove b{color:#fff}
html.dark .chidc{background:#1B1C22}html.dark .chidh b{color:#fff}`;
    (document.head || document.documentElement).appendChild(st2);
  }

  function view() {
    const s = view2D();
    try {
      window.CHE = () => E;
      window.CHPANEL = t => {
        const o = E.tab;
        E.tab = t;
        let h = '';
        try {
          h = panel();
        } finally {
          E.tab = o;
        }
        return h;
      };
      if (window.MK3D && MK3D.ready()) {
        MK3D.open(E.d);
        return s.replace(/<div id="chx">[\s\S]*$/, MK3D.html());
      }
    } catch (e) {
      report(e);
    }
    return s;
  }
  function view2D() {
    if (!E.d) open(me || 'p1');
    return `<div class="bar"><button class="back" data-act="ch-back" aria-label="Back">←</button><h1>Your character</h1><button class="btn chsave" data-act="ch-save" ${E.dirty ? '' : 'disabled'}>Save</button></div>
 <div id="chx"><div class="chstage"><span class="chhid" hidden></span><div class="chrail chrl"></div><div class="chfig"></div><div class="chrail chrr"></div><div class="chmoods"></div><div class="chbar"><button type="button" class="chpill" data-chundo="1">${UNDO}Undo</button><p class="chhint" hidden></p><button type="button" class="chpill dk" data-chideas="1">${DIE}Pick a look</button></div></div>
 <div class="chbtns"></div>
 <div class="chtabs" role="tablist"></div><div class="chpanel"></div></div>`;
  }
  function rand() {
    E.hist.push(JSON.stringify(E.d));
    E.d = rlook(E.d);
    E.dirty = true;
    repaint();
  }
  function rlook(old) {
    const r = n => Math.floor(Math.random() * n),
      f = (a, c) => +(a + Math.random() * (c - a)).toFixed(2);
    return {
      ...old,
      ew: f(0.9, 1.12),
      bs: f(0.9, 1.12),
      bg: 0,
      bt: r(7) - 3,
      mw: f(0.9, 1.12),
      skin: r(SKIN.length),
      face: r(6),
      fw: f(0.92, 1.08),
      blush: r(2),
      blc: r(4),
      freck: r(3) === 0 ? 1 : 0,
      mole: r(6) === 0 ? 1 : 0,
      dimp: r(4) === 0 ? 1 : 0,
      paint: r(5) === 0 ? 1 + r(5) : 0,
      hb: r(16),
      hf: r(12),
      hc: r(HAIRC.length),
      flip: r(2),
      streak: r(4) === 0 ? 1 + r(7) : 0,
      hacc: r(3) === 0 ? 1 + r(5) : 0,
      haccc: r(8),
      eye: r(8),
      ec: r(EYEC.length),
      es: f(0.85, 1.2),
      ey: r(11) - 5,
      eg: 20 + r(10),
      et: r(13) - 6,
      shadow: r(3) === 0 ? 1 + r(6) : 0,
      brow: r(6),
      bw: f(0.8, 1.3),
      by: r(7) - 3,
      nose: r(6),
      ns: f(0.8, 1.3),
      ny: r(5) - 2,
      mouth: r(8),
      lc: r(LIPC.length),
      ms: f(0.85, 1.2),
      my: r(9) - 4,
      fh: r(6) === 0 ? 1 + r(4) : 0,
      gl: r(3) === 0 ? 1 + r(6) : 0,
      gc: r(GLC.length),
      ear: r(4),
      nring: r(8) === 0 ? 1 : 0,
      top: r(8),
      tc: r(CLOTH.length),
      tc2: r(CLOTH.length),
      bot: r(3),
      pc: r(PANTS.length),
      shoe: r(CLOTH.length),
      h: f(0.88, 1.12),
      b: f(0.85, 1.2),
      hat: r(3) === 0 ? 1 + r(9) : 0,
      hatc: r(CLOTH.length),
    };
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#chx button');
    if (!b) return;
    const ds = b.dataset;
    if (ds.chmood) {
      E.mood = ds.chmood;
      repaint();
      return;
    }
    if (ds.chtab) {
      E.tab = ds.chtab;
      repaint();
      return;
    }
    if (ds.chtog) {
      setv(ds.chtog, E.d[ds.chtog] ? 0 : 1);
      return;
    }
    if (ds.chmp) {
      setv(ds.chmp, ds.chv);
      E.mood = ds.chv;
      repaint();
      return;
    }
    if (ds.chk) {
      setv(ds.chk, +ds.chv);
      return;
    }
    if (ds.chrand) {
      rand();
      return;
    }
    if (ds.chundo) {
      const s = E.hist.pop();
      if (s) {
        E.d = JSON.parse(s);
        E.dirty = true;
        repaint();
      }
    }
  });
  document.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.chsl;
    if (!k) return;
    if (!E.drag) {
      E.hist.push(E.snap);
      E.drag = true;
    }
    E.d[k] = +e.target.value;
    E.dirty = true;
    const f = document.querySelector('#chx .chfig');
    if (f) f.innerHTML = stage();
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.chsl;
    if (k) {
      E.drag = false;
      repaint();
    }
  });
  /* the result moment: once per finished game, both characters with their win / lose faces */
  /* moving pictures of a player's own 3D character. SL = picture name: [slot in the clip, mouth] */
  /* pictures of a player's own character stay on the phone, by look, for this app version */
  window.__gnKeep = (() => {
    const C = () => (!window.caches ? Promise.reject(0) : caches.open('gn-dnpics')),
      V = () => (typeof GN_VER !== 'undefined' ? GN_VER : 0),
      U = (k, n) => {
        let a = 5381,
          b = 52711;
        for (let i = 0; i < k.length; i++) {
          const c = k.charCodeAt(i);
          a = ((a * 33) ^ c) | 0;
          b = (b * 31 + c) | 0;
        }
        return new URL(
          'dnpic/' + V() + '/w' + (a >>> 0).toString(36) + (b >>> 0).toString(36) + k.length + '-' + n,
          document.baseURI,
        ).href;
      };
    return {
      async get(k, n) {
        try {
          const r = await (await C()).match(U(k, n));
          if (!r || Date.now() - (+r.headers.get('x-t') || 0) > 2592e5) return null;
          const u = URL.createObjectURL(await r.blob());
          try {
            const im = new Image();
            im.src = u;
            await im.decode();
            const c = document.createElement('canvas');
            c.width = im.naturalWidth;
            c.height = im.naturalHeight;
            c.getContext('2d').drawImage(im, 0, 0);
            return c;
          } finally {
            URL.revokeObjectURL(u);
          }
        } catch (_) {
          return null;
        }
      },
      put(k, n, cv) {
        try {
          const u = U(k, n);
          cv.toBlob(async b => {
            try {
              if (!b) return;
              const c = await C(),
                v = '/dnpic/' + V() + '/';
              if (!this.cl) {
                this.cl = 1;
                for (const x of await c.keys()) if (!x.url.includes(v)) await c.delete(x);
              }
              await c.put(u, new Response(b, { headers: { 'content-type': 'image/png', 'x-t': String(Date.now()) } }));
            } catch (e) {
              report(e);
            }
          }, 'image/png');
        } catch (e) {
          report(e);
        }
      },
    };
  })();
  window.WKD = (() => {
    const SL = {
        g: [12, 'grin'],
        a: [9, 'grin'],
        a2: [8.5, ''],
        b: [11, 'grin'],
        b2: [10.5, ''],
        l0: [1, 'grin'],
        l02: [0.5, ''],
        l1: [3, 'grin'],
        l12: [2.5, ''],
        l2: [5, 'grin'],
        l22: [4.5, ''],
        l3: [7, 'grin'],
        l32: [6.5, ''],
        m: [13, 'oh'],
        w: [15, 'grin'],
      },
      ALL = Object.keys(SL),
      by = new Map();
    let G = null,
      emo = null,
      dead = false,
      chain = Promise.resolve();
    async function clip(ch) {
      if (G.clip('dance_set')) return true;
      emo = emo || import((window.GN3D_ROOT || '/') + 'games/gnemote.js?v=2');
      const m = await emo,
        P = G.make(ch);
      try {
        m.install(G, P);
      } finally {
        try {
          G.people.delete(P);
        } catch (e) {
          report(e);
        }
        try {
          P.dispose();
        } catch (e) {
          report(e);
        }
      }
      return !!G.clip('dance_set');
    }
    async function make(ch, o, names) {
      const kk = JSON.stringify(ch);
      for (const n of names)
        if (!o.im[n]) {
          const c = await __gnKeep.get(kk, n);
          if (!c) break;
          o.im[n] = c;
        }
      if (names.every(n => o.im[n])) return;
      G = G || (window.GN3DM ? await window.GN3DM() : null);
      if (!G) {
        dead = true;
        return;
      }
      await G.preload({ c3: G.look(ch) });
      if (!(await clip(ch))) {
        dead = true;
        return;
      }
      for (const n of names) {
        if (o.im[n]) continue;
        const L = G.look(ch),
          [sl, mo] = SL[n];
        if (mo) L.mouth = mo;
        o.im[n] = G.snapshot(
          { c3: L },
          { w: 380, h: 400, anim: 'dance_set', t: Math.min(3.199, sl * 0.2), y0: -0.05, y1: 1.12 },
        );
        __gnKeep.put(kk, n, o.im[n]);
        await new Promise(r => setTimeout(r, 28));
      }
    }
    return {
      ALL,
      get(ch, names) {
        if (dead || !ch) return null;
        let k;
        try {
          k = JSON.stringify(ch);
        } catch (_) {
          return null;
        }
        let o = by.get(k);
        if (!o) {
          if (by.size > 3) by.delete(by.keys().next().value);
          by.set(k, (o = { im: {}, ask: '' }));
        }
        names = names || ALL;
        if (names.every(n => o.im[n])) return o.im;
        const q = names.join();
        if (o.ask !== q) {
          o.ask = q;
          const c = JSON.parse(k);
          chain = chain
            .then(() => make(c, o, names))
            .catch(e => {
              console.warn('dance frames', e && e.message);
              dead = true;
            });
        }
        return null;
      },
    };
  })();
  /* the winner on the result card dances */
  function wkWinDance(o, looks) {
    if (!looks.length) return;
    try {
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    } catch (e) {
      report(e);
    }
    const SEQ = ['a', 'b', 'a', 'b', 'l2', 'l1', 'l2', 'l1', 'l0', 'l3', 'l0', 'l3'],
      N = ['a2', 'a', 'b2', 'b', 'l22', 'l2', 'l12', 'l1', 'l02', 'l0', 'l32', 'l3'],
      BT = 430;
    const box = im => {
      if (im._b) return im._b;
      const w = im.width || im.naturalWidth,
        h = im.height || im.naturalHeight,
        q = 4,
        v = document.createElement('canvas');
      v.width = Math.ceil(w / q);
      v.height = Math.ceil(h / q);
      const x = v.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0, v.width, v.height);
      const d = x.getImageData(0, 0, v.width, v.height).data;
      let t = -1,
        b = 0,
        tx = 0,
        tn = 0;
      for (let y = 0; y < v.height; y++)
        for (let i = 0; i < v.width; i++)
          if (d[(y * v.width + i) * 4 + 3] > 90) {
            if (t < 0) t = y;
            b = y;
            if (y < t + 4) {
              tx += i;
              tn++;
            }
          }
      return (im._b = t < 0 ? null : { t: t * q, b: (b + 1) * q, x: (tx / tn) * q + q / 2, w, h });
    };
    looks.forEach(([ch, i]) => {
      const col = o.querySelectorAll('.chrespair>div')[i];
      if (!col) return;
      let tries = 0;
      const wait = () => {
        if ((!o.isConnected && tries > 5) || o.classList.contains('out')) return;
        const F = WKD.get(ch, N);
        if (!F) {
          if (++tries < 60) setTimeout(wait, 110);
          return;
        }
        go(F);
      };
      const go = F => {
        const sv = col.querySelector('svg'),
          hi = sv && sv.querySelector('image');
        if (!hi) return;
        const src = new Image();
        src.onload = () => {
          const B = box(src),
            R = box(F.a2);
          if (!B || !R || !o.isConnected) return;
          /* where the still picture stands on the card (its jump finished or cut short) */
          sv.style.setProperty('animation', 'none', 'important');
          const sr = sv.getBoundingClientRect(),
            cr = col.getBoundingClientRect(),
            k0 = col.offsetWidth / cr.width || 1,
            W = sr.width * k0,
            H = sr.height * k0,
            k = Math.min(W / B.w, H / B.h),
            fig = (B.b - B.t) * k,
            feet = (sr.top - cr.top) * k0 + H - (B.h - B.b) * k,
            cx = (sr.left - cr.left) * k0 + W / 2,
            z = fig / (R.b - R.t),
            CW = Math.ceil(col.offsetWidth + 20),
            CH_ = Math.ceil(fig * 1.55),
            dp = Math.min(2.5, devicePixelRatio || 1);
          const c = document.createElement('canvas');
          c.className = 'wkwd';
          c.width = CW * dp;
          c.height = CH_ * dp;
          c.setAttribute('aria-hidden', 'true');
          c.style.cssText = `position:absolute;z-index:2;pointer-events:none;width:${CW}px;height:${CH_}px;left:${cx - CW / 2}px;top:${feet - CH_ + 8}px`;
          col.appendChild(c);
          sv.style.visibility = 'hidden';
          col.classList.add('wkdn');
          const x = c.getContext('2d'),
            t0 = performance.now();
          (function f() {
            if (!c.isConnected) return;
            requestAnimationFrame(f);
            const t = performance.now() - t0,
              b = t / BT,
              n = Math.floor(b),
              p = b - n,
              nm = SEQ[n % SEQ.length],
              im = F[p < 0.17 || p > 0.86 ? nm + '2' : nm],
              up = Math.sin(Math.PI * p),
              gr = 1 + 0.16 * Math.min(1, t / 320),
              q = z * gr,
              hop = (nm === 'l2' ? 0.07 : 0.025) * fig * up,
              sq = 1 - (1 - up) * 0.03;
            x.setTransform(dp, 0, 0, dp, 0, 0);
            x.clearRect(0, 0, CW, CH_);
            x.save();
            x.translate(CW / 2, CH_ - 8 - hop);
            x.scale(1 / Math.sqrt(sq), sq);
            x.drawImage(im, -190 * q, -R.b * q, 380 * q, 400 * q);
            const h = box(im);
            if (h) {
              const s = fig * gr * 0.0062;
              x.translate((h.x - 190) * q, (h.t - R.b) * q + s * 2.5);
              x.rotate((h.x - 190) * 0.006);
              x.scale(s, s);
              x.beginPath();
              for (const [i, [a, e]] of [
                [-20, 3],
                [-17, -18],
                [-8, -8],
                [0, -22],
                [8, -8],
                [17, -18],
                [20, 3],
              ].entries())
                i ? x.lineTo(a, e) : x.moveTo(a, e);
              x.closePath();
              x.lineJoin = 'round';
              x.lineWidth = 2.4;
              x.strokeStyle = '#fff';
              x.stroke();
              x.fillStyle = '#F2559A';
              x.fill();
              x.fillStyle = '#9B6BFF';
              for (const [a, e] of [
                [-17, -19],
                [0, -23],
                [17, -19],
              ]) {
                x.beginPath();
                x.arc(a, e, 2.6, 0, 7);
                x.fill();
              }
            }
            x.restore();
          })();
        };
        src.src = hi.getAttribute('href') || hi.href.baseVal;
      };
      setTimeout(wait, 250);
    });
  }
  const LAUNCH = 1793386000000;
  function resultMoment(g) {
    try {
      if (
        !g ||
        g.status !== 'done' ||
        !(g.winner === 'p1' || g.winner === 'p2' || (g.winner === 'tie' && G[g.type] && G[g.type].tieCard)) ||
        (g.updatedAt || 0) < LAUNCH
      )
        return;
      if (window.__resHold && window.__resHold(g)) {
        setTimeout(
          () => {
            try {
              resultMoment(games.find(x => x.id === g.id) || g);
            } catch (e) {
              report(e);
            }
          },
          G[g.type] && G[g.type].fastRes ? 16 : 400,
        );
        return;
      }
      const key = 'gn-chres-' + g.id;
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
      if (route.screen === 'game' && route.id && route.id !== g.id) return;
      const tie = g.winner === 'tie',
        w = tie ? me || 'p1' : g.winner,
        l = w === 'p1' ? 'p2' : 'p1',
        W = { ...get(w) },
        L = { ...get(l) },
        mineWon = !tie && w === me,
        mw = tie ? 'happy' : W.win || 'cheer',
        ml = tie ? 'happy' : L.lose || 'pout';
      let rline = '';
      try {
        rline = (G[g.type] && G[g.type].resLine && G[g.type].resLine(g)) || '';
      } catch (e) {
        report(e);
      }
      const o = document.createElement('div');
      o.className = 'chres';
      o.setAttribute('role', 'dialog');
      o.setAttribute('aria-label', 'Result');
      if (tie) o.classList.add('tie');
      o.dataset.gid = g.id;
      o.dataset.w = String(g.winner);
      o.dataset.key = key;
      o.innerHTML = `<div class="chrescard"><span class="lvp ${tie ? 'tie' : mineWon ? 'win' : 'lose'}" aria-hidden="true"><i></i></span><b class="chrescap ${tie ? 'tie' : mineWon ? 'win' : 'lose'}">${tie ? 'It’s a tie!' : mineWon ? 'You won!' : esc(nameOf(w)) + ' won!'}</b>${rline ? `<small class="chresline">${esc(rline)}</small>` : ''}<div class="chrespair"><div>${svgFull(W, mw).replace('<svg ', `<svg class="chm-${mw}" `)}<span>${esc(nameOf(w))}</span></div><div>${svgFull(L, ml).replace('<svg ', `<svg class="chm-${ml}" `)}<span>${esc(nameOf(l))}</span></div></div><div class="chresbtns"><button class="btn" data-act="rematch" data-id="${g.id}">Play again</button><button class="btn ghost" type="button">Close</button></div></div>`;
      o.addEventListener('click', e => {
        try {
          const t = e.target;
          if (t && t !== o && t.closest && t.closest('.chrescard') && !t.closest('button')) return;
        } catch (e) {
          report(e);
        }
        o.remove();
        /* a tap on the dimmed area that lands on the Join rematch button under the card joins it */ try {
          if (e.target === o) {
            const u = document.elementFromPoint(e.clientX, e.clientY),
              b = u && u.closest && u.closest('.rejoin');
            if (b) b.click();
          }
        } catch (e) {
          report(e);
        }
      });
      /*
       * lay the card out once, unseen, while the end of the game is still playing (it used to be
       * styled, laid out and painted in the frame it appeared)
       */
      let pre = null;
      try {
        pre = document.createElement('div');
        pre.className = 'gnkeep chrespre';
        pre.setAttribute('aria-hidden', 'true');
        pre.style.cssText = 'position:fixed;inset:0;opacity:.012;pointer-events:none;z-index:9998;contain:strict';
        const c = o.cloneNode(true);
        c.style.animation = 'none';
        c.style.position = 'absolute';
        try {
          window.GNH86 && GNH86.figs && GNH86.figs(c);
        } catch (e) {
          report(e);
        }
        c.querySelectorAll('[data-act]').forEach(b => b.removeAttribute('data-act'));
        pre.appendChild(c);
        const put = () => {
          if (pre && !o.isConnected) document.body.appendChild(pre);
        };
        requestAnimationFrame(() => setTimeout(put, 0));
      } catch (e) {
        report(e);
      }
      const nf = fn => {
        let d = 0;
        const go = () => {
          if (!d) {
            d = 1;
            try {
              fn();
            } catch (e) {
              report(e);
            }
          }
        };
        requestAnimationFrame(() => setTimeout(go, 0));
        setTimeout(go, 160);
      };
      /*
       * the moment: a beat on the final move, then the card; confetti and a win tap for the winner, a
       * quiet card for the loser
       */
      setTimeout(
        () => {
          try {
            if (route.screen === 'game' && route.id && route.id !== g.id) {
              try {
                if (pre) pre.remove();
                pre = null;
              } catch (e) {
                report(e);
              }
              return;
            }
          } catch (e) {
            report(e);
          }
          try {
            window.__chresSync && window.__chresSync(o);
          } catch (e) {
            report(e);
          }
          try {
            window.C3D && C3D.fill && C3D.fill(o);
          } catch (e) {
            report(e);
          }
          try {
            window.GNH86 && GNH86.figs && GNH86.figs(o);
          } catch (e) {
            report(e);
          }
          document.body.appendChild(o);
          try {
            wkWinDance(
              o,
              tie
                ? [
                    [get(w), 0],
                    [get(l), 1],
                  ]
                : [[get(w), 0]],
            );
          } catch (e) {
            report(e);
          }
          nf(() => {
            try {
              if (pre) pre.remove();
              pre = null;
            } catch (e) {
              report(e);
            }
            try {
              if (tie) {
                gnSfx('ding');
                setTimeout(() => {
                  try {
                    gnFx('coin', { pitch: 0.84 });
                  } catch (e) {
                    report(e);
                  }
                }, 200);
              } else if (!gnResQuiet(g)) gnSfx(mineWon ? 'win' : 'lose');
            } catch (e) {
              report(e);
            }
            if ((mineWon || tie) && !gnResQuiet(g))
              nf(() => {
                try {
                  gnImpact(tie ? 'soft' : 'win');
                } catch (e) {
                  report(e);
                }
                nf(() => {
                  try {
                    gnConfetti(tie ? 50 : undefined);
                  } catch (e) {
                    report(e);
                  }
                });
              });
          });
          setTimeout(() => {
            if (o.isConnected) o.classList.add('out');
            setTimeout(() => o.remove(), 400);
          }, 6500);
        },
        G[g.type] && G[g.type].resBeat != null ? G[g.type].resBeat : 400,
      );
    } catch (e) {
      report(e);
    }
  }
  function gnResQuiet(g) {
    try {
      const R = g && window.__gnRQ && window.__gnRQ[g.type];
      if (R) return !!R(g);
    } catch (e) {
      report(e);
    }
    try {
      return !!(g && G[g.type] && G[g.type].resQuiet && G[g.type].resQuiet(g));
    } catch (_) {
      return false;
    }
  }
  window.__gnRQok = 1;
  const IMG = {};
  function img(p, mood) {
    const c = get(p),
      k = p + '|' + (mood || '') + '|' + JSON.stringify(c) + '|' + (window.C3D ? C3D.ver : 0);
    let e = IMG[k];
    if (!e) {
      e = IMG[k] = new Image();
      e.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(svgBust(seas(c), mood || '').replace('<svg ', '<svg width="264" height="264" '));
    }
    return e;
  }
  function drawHead(cx, p, x, y, r, mood) {
    const e = img(p, mood);
    if (!e.complete || !e.naturalWidth) return false;
    cx.save();
    cx.beginPath();
    cx.arc(x, y, r, 0, 7);
    cx.clip();
    cx.fillStyle = '#fff';
    cx.fill();
    cx.drawImage(e, x - r, y - r, 2 * r, 2 * r);
    cx.restore();
    return true;
  }
  function preload() {
    ['p1', 'p2'].forEach(p => img(p));
  }
  function vb(p, mood, pose) {
    const bd = body(p, pose || mood),
      pm = pose || mood,
      top = pm === 'cheer' || pm === 'shocked' || pm === 'cry' ? -6 : 4;
    return [top, bd.H - top];
  }
  return {
    vb,
    img,
    drawHead,
    preload,
    get,
    mini,
    full,
    svgHead,
    svgFull,
    svgBust,
    view,
    paint: repaint,
    open,
    resultMoment,
    editing: () => E,
    save: () => {
      E.dirty = false;
      return E.d;
    },
    pupData: p => {
      const skin = SKIN[p.skin],
        hc = HAIRC[p.hc],
        ex = earX(p),
        VB = '<svg viewBox="14 2 172 194" xmlns="http://www.w3.org/2000/svg">';
      const backHead =
        VB +
        hairBack(p, hc) +
        face(p, skin) +
        `<circle cx="${100 - ex}" cy="120" r="12" fill="${skin}"/><circle cx="${100 + ex}" cy="120" r="12" fill="${skin}"/>` +
        `<path d="M38 112 Q36 38 100 36 Q164 38 162 112 Q164 150 128 160 Q100 166 72 160 Q36 150 38 112Z" fill="${hc}"/><path d="M70 52 Q96 42 124 48" stroke="#fff" stroke-opacity=".22" stroke-width="5" fill="none" stroke-linecap="round"/>` +
        hat(p) +
        '</svg>';
      return {
        skin,
        neck: shade(skin, -0.08),
        hair: hc,
        shirt: CLOTH[p.tc],
        shirt2: CLOTH[p.tc2],
        pants: PANTS[p.pc],
        shoe: CLOTH[p.shoe],
        top: p.top,
        bot: p.bot,
        b: p.b,
        h: p.h,
        front: svgHead(p, 'happy'),
        cheer: svgHead(p, 'cheer'),
        sad: svgHead(p, 'pout'),
        angry: svgHead(p, 'angry'),
        back: backHead,
      };
    },
    npc: (seed, over) => {
      let x = (seed * 2654435761) >>> 0;
      const R = () => {
          x = (x + 0x6d2b79f5) >>> 0;
          let t = x;
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        },
        r = n => Math.floor(R() * n),
        f = (a, c) => +(a + R() * (c - a)).toFixed(2);
      return Object.assign(
        {},
        BASE,
        {
          skin: r(SKIN.length),
          face: r(6),
          fw: f(0.92, 1.08),
          blush: r(2),
          blc: r(4),
          freck: 0,
          mole: 0,
          dimp: 0,
          paint: 0,
          hb: r(6),
          hf: r(12),
          hc: r(10),
          flip: r(2),
          streak: 0,
          hacc: 0,
          haccc: 0,
          eye: r(8),
          ec: r(EYEC.length),
          es: f(0.9, 1.1),
          ey: 0,
          eg: 22 + r(6),
          et: 0,
          shadow: 0,
          brow: r(6),
          bw: 1,
          by: 0,
          nose: r(6),
          ns: 1,
          ny: 0,
          mouth: r(8),
          lc: r(LIPC.length),
          ms: 1,
          my: 0,
          fh: r(4) === 0 ? 1 + r(4) : 0,
          gl: 0,
          gc: 0,
          ear: 0,
          nring: 0,
          top: 0,
          tc: r(CLOTH.length),
          tc2: r(CLOTH.length),
          bot: 0,
          pc: r(PANTS.length),
          shoe: r(CLOTH.length),
          h: 1,
          b: 1,
          hat: 0,
          hatc: 0,
        },
        over || {},
      );
    },
  };
})();
const store = {
  db: null,
  local: { games: {}, meta: null },
  remote: [],
  key() {
    return practice ? 'gn2-practice' : 'gn2-local';
  },
  loadLocal() {
    this.local = { games: {}, meta: null };
    try {
      const s = localStorage.getItem(this.key());
      if (s) {
        const d = JSON.parse(s);
        this.local.games = d.games || {};
        this.local.meta = d.meta || null;
      }
    } catch (e) {
      report(e);
    }
  },
  saveLocal() {
    try {
      if (practice) this.tidy();
      localStorage.setItem(this.key(), JSON.stringify(this.local));
    } catch (e) {
      report(e);
    }
  },
  tidy() {
    const n = Date.now();
    if (n - (this.tidyAt || 0) < 60000) return;
    this.tidyAt = n;
    const G0 = this.local.games || {},
      at = x => +(x && (x.updatedAt || x.createdAt)) || 0,
      keep = new Set();
    let open = 0,
      fin = 0;
    const L = Object.entries(G0).sort((a, b) => at(b[1]) - at(a[1]));
    let cid = null;
    try {
      cid = route && route.id;
    } catch (e) {
      report(e);
    }
    for (const [id, x] of L) {
      const dn = x && x.status === 'done';
      if (id === cid) {
        keep.add(id);
        continue;
      }
      if (dn ? fin++ < 6 : open++ < 10) keep.add(id);
    }
    for (const id of Object.keys(G0)) if (!keep.has(id)) delete G0[id];
  },
  pushLocal() {
    games = Object.entries(this.local.games).map(([id, d]) => ({ id, ...clone(d) }));
    if (this.local.meta && this.local.meta.names) names = { ...names, ...this.local.meta.names };
    if (this.local.meta && this.local.meta.chars && !this.db) window.chars = this.local.meta.chars;
    if (!this.db) window.__gnCharsLoaded = 1;
    render();
  },
  async start() {
    try {
      CH.preload();
      if (!practice) splashOn();
      else splashOff();
    } catch (e) {
      report(e);
    }
    this.loadLocal();
    this.pushLocal();
    const landing = msg => {
      if (!msg && (navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)))
        msg = 'Log in once to use Lavi Games from your Home Screen.';
      const welcome = () => {
        window.LaviJoin ? LaviJoin.welcome(msg || '') : setTimeout(welcome, 60);
      };
      if (!practice) {
        welcome();
        return;
      }
      const v = $('#view');
      if (v)
        v.innerHTML = `<div class="land"><span class="biglogo"><i></i><i></i><i></i><i></i></span><h2>Lavi Games</h2><p class="sub">${msg || 'Lavi Games is invite only. Open the link from the person who invited you and you are in, no account needed.'}</p><div class="landc"><b>Already play on another phone or browser?</b><small class="gnlandh">There, open People and tap Get code. Type the 6 numbers here.</small><input id="codein" inputmode="numeric" maxlength="7" placeholder="123 456" autocomplete="one-time-code"><button class="btn" data-act="code-go">Sign in</button></div><p class="gnlandq">No link yet? Ask the person who invited you to send it again.</p></div>`;
      if (!document.getElementById('gnlandst'))
        document.head.insertAdjacentHTML(
          'beforeend',
          '<style id="gnlandst">.tabbar{display:none!important}#chips{display:none!important}</style>',
        );
    };
    let db = null;
    if (window.GN_FB) {
      /* hosted copy: the room key arrives once in the link (#k=...), then lives on this phone */
      let k = null,
        hp = null,
        hk = null;
      try {
        const L = localStorage,
          T = 'gnTEST|';
        if (
          !L.getItem('gn-rooms') &&
          !L.getItem('gn-room') &&
          !L.getItem('gn-person') &&
          (L.getItem(T + 'gn-rooms') || L.getItem(T + 'gn-room') || L.getItem(T + 'gn-person'))
        ) {
          ['gn-rooms', 'gn-room', 'gn-person', 'gn2-me', 'gn-legacy-names'].forEach(x => {
            const v = L.getItem(T + x);
            if (v !== null) L.setItem(x, v);
          });
        }
      } catch (e) {
        report(e);
      }
      pplLoad();
      try {
        const m1 = /[#&]p=([A-Za-z0-9_-]{24,})/.exec(location.hash || '');
        if (m1) hp = m1[1];
        const m = /[#&]k=([A-Za-z0-9_-]{8,})/.exec(location.hash || '');
        if (m) hk = m[1];
      } catch (e) {
        report(e);
      }
      if (hp) {
        const pdb = await fbDb(hp),
          P = pdb && (await docOnce(pdb, 'meta/me'));
        if (P && P.rooms && P.rooms.length) {
          /* 1: a phone never switches who it plays as. Rooms it already sits in keep their seat; new rooms join this phone's own identity */ const mine =
              PPL.rooms.filter(r => r.seat),
            clash = P.rooms.filter(x => mine.some(r => r.k === x.k && r.seat !== x.seat));
          let use = clash.length ? [] : P.rooms;
          /* you sit across from this person somewhere, so it is not you */ if (clash.length)
            setTimeout(
              () =>
                toast('That link is for ' + (P.name || 'someone else') + '. This phone stays you. Send it to them.'),
              1500,
            );
          if (mine.length) {
            const fresh = use.filter(x => !mine.some(r => r.k === x.k));
            if (fresh.length) {
              let mn = '';
              try {
                mn = await gnOpenMyName();
              } catch (e) {
                report(e);
              }
              const N = v => (v || '').trim().toLowerCase();
              if (mn && P.name && N(mn) !== N(P.name) && !(await gnOpenAsk(P.name, mn)))
                use = use.filter(x => !fresh.includes(x));
            }
          }
          if (use.length) {
            const old = mine.filter(r => !use.some(x => x.k === r.k)).map(r => ({ k: r.k, seat: r.seat })),
              fresh = use.filter(x => !mine.some(r => r.k === x.k)),
              own = PPL.pkey && PPL.pkey !== hp ? PPL.pkey : null;
            if (!own) {
              PPL.pkey = hp;
              PPL.person = P;
              PPL.reg = P.reg || null;
              if (!P.acct) {
                gnJoinApp._new = 1;
                gnJoinApp._by = P.by || '';
              }
            }
            use.forEach(r => pplAddRoom(r.k, r.seat, r.with ? { with: r.with, pl: 1 } : { pl: 1 }));
            pplSave();
            window.__gnOpenMerge = {
              into: own || hp,
              add: own ? fresh.map(r => ({ k: r.k, seat: r.seat })) : old,
              carry:
                old.length && fresh.length ? { from: old[0], to: fresh.map(r => ({ k: r.k, seat: r.seat })) } : null,
            };
            try {
              if (fresh.length) sessionStorage.setItem('gn-active', fresh[0].k);
            } catch (e) {
              report(e);
            }
            try {
              if (fresh.length && P.by && !localStorage.getItem('gn-tour-' + hp))
                ui.tourPending = { by: P.by, pk: hp, known: old.length > 0 };
            } catch (e) {
              report(e);
            }
          }
        } else if (P && P.gone && !PPL.rooms.length) {
          splashOff();
          landing('That link has been used. Log in, or ask for a new link.');
          return;
        }
      }
      if (hk) pplAddRoom(hk, null);
      let legacy = null;
      try {
        legacy = localStorage.getItem('gn-room');
      } catch (e) {
        report(e);
      }
      if (legacy && !PPL.rooms.length) pplAddRoom(legacy, null);
      let act = null;
      try {
        act = sessionStorage.getItem('gn-active');
      } catch (e) {
        report(e);
      }
      const has = x => x && PPL.rooms.some(r => r.k === x);
      if (!has(act)) act = has(hk) ? hk : has(legacy) ? legacy : PPL.rooms[0] && PPL.rooms[0].k;
      k = act || null;
      if (k) {
        try {
          localStorage.setItem('gn-room', k);
        } catch (e) {
          report(e);
        }
        const rr = PPL.rooms.find(r => r.k === k);
        if (rr && rr.seat && (rr.pl || !me)) {
          me = rr.seat;
          try {
            localStorage.setItem('gn2-me', me);
          } catch (e) {
            report(e);
          }
        } else if (rr && me) {
          rr.seat = me;
          pplSave();
        }
      }
      if (!k) {
        splashOff();
        landing();
        return;
      }
      if (!me)
        setTimeout(() => {
          if (!me) openModal('who');
        }, 250);
      else if (ui.modal === 'who') closeModal();
      window.GN_ROOM = k;
      db = await fbDb();
      if (!db) {
        toast('Couldn’t reach the game server. Check your connection and reload.');
      }
    }
    NET.tried = 1;
    if (!db) {
      shared = false;
      splashOff();
      renderChips();
      netBar();
      return;
    }
    this.db = db;
    shared = true;
    if (!practice) {
      games = [];
      render();
    }
    db.collection('games').onSnapshot(
      s => {
        splashOff();
        const pc = cur(),
          pt = pc && pc.turn;
        this.remote = s.docs.filter(d => d.exists).map(d => gnAx({ id: d.id, ...d.data() }));
        Object.entries(this.pend).forEach(([id, P]) => {
          const d = this.remote.find(x => x.id === id);
          if (d) deepMerge(d, clone(P.patch));
        });
        if (!practice) {
          games = this.remote;
          let tw = false;
          try {
            const nc = cur();
            if (pc && nc && nc.id === pc.id && pt !== me && nc.turn === me && nc.status === 'active') {
              tw = true;
              GNTW.begin(nc, pt);
            } else if (GNTW.id && (!nc || nc.id !== GNTW.id)) GNTW.stop();
          } catch (e) {
            report(e);
          }
          try {
            render();
          } finally {
            if (tw)
              try {
                GNTW.after();
              } catch (_) {
                GNTW.stop();
              }
          }
        }
      },
      () => toast('Lost the connection. Reload to reconnect.'),
    );
    db.doc('meta/players').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        window.__gnAcct = (d && d.acct) || {};
        if (d && d.names) {
          names = { ...names, ...d.names };
          if (d.reg && !PPL.reg) PPL.reg = d.reg;
          render();
        }
      },
      () => {},
    );
    if (window.GN_FB) {
      setTimeout(() => {
        (async () => {
          try {
            await gnOpenMergeRun();
          } catch (e) {
            report(e);
          }
          try {
            await gnOpenPin();
          } catch (e) {
            report(e);
          }
        })();
        // join.js arrives after the page, so on a slow connection it may not be here yet
        if (window.LaviJoin) LaviJoin.ready(gnJoinApp);
        else addEventListener('DOMContentLoaded', () => LaviJoin.ready(gnJoinApp));
        try {
          pplWatch();
          pplThen();
          if (ui.tourPending && me) {
            ui.tour = { by: ui.tourPending.by, pk: ui.tourPending.pk, step: 0, known: ui.tourPending.known };
            ui.tourPending = null;
            tourPaint();
          }
        } catch (e) {
          report(e);
        }
      }, 300);
    }
    db.doc('meta/webpush').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        WP.s = d || {};
        setTimeout(() => {
          try {
            wpRefresh();
          } catch (e) {
            report(e);
          }
        }, 1500);
      },
      () => {},
    );
    db.doc('meta/push').onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d) {
          PUSH.t = d;
          if (route && route.screen === 'settings') render();
        }
      },
      () => {},
    );
    db.doc('meta/chars').onSnapshot(
      s => {
        window.__gnCharsLoaded = 1;
        const d = s.exists ? s.data() : null;
        if (d) {
          window.chars = d;
          CH.preload();
          render();
        }
      },
      () => {},
    );
    hereStart();
  },
  setPractice(on) {
    practice = on;
    try {
      localStorage.setItem('gn2-practice-on', on ? '1' : '0');
    } catch (e) {
      report(e);
    }
    if (on) {
      try {
        localStorage.setItem('gn2-real-me', me || '');
      } catch (e) {
        report(e);
      }
    } else {
      let r = null;
      try {
        r = localStorage.getItem('gn2-real-me');
      } catch (e) {
        report(e);
      }
      if (r === 'p1' || r === 'p2') {
        me = r;
        try {
          localStorage.setItem('gn2-me', me);
        } catch (e) {
          report(e);
        }
      }
    }
    this.loadLocal();
    route = { screen: 'home', id: null };
    ui.g = {};
    if (!on && this.db) {
      games = this.remote;
      render();
    } else this.pushLocal();
    if (!on) toast('Back to real games with ' + nameOf(other(me || 'p1')) + '.');
  },
  async run(fn, localFn) {
    if (this.db && !practice) {
      try {
        await fn(this.db);
      } catch (e) {
        toast(
          window.GN_FB
            ? e && e.code === 'permission-denied'
              ? 'This link’s key is wrong. Open your invite link again.'
              : 'Couldn’t save that move. Try again.'
            : e && e.code === 'invalid_argument'
              ? 'Couldn’t save that move. Open your invite link again, then try once more.'
              : 'Couldn’t save that move. Try again.',
        );
      }
      return;
    }
    localFn();
    this.saveLocal();
    this.pushLocal();
  },
  create(id, data) {
    return this.run(
      db => db.collection('games').doc(id).set(data),
      () => {
        this.local.games[id] = clone(data);
      },
    );
  },
  update(id, patch) {
    patch.updatedAt = now();
    try {
      if (!practice && me) {
        const m = seenGet();
        if ((m.ids[id] || 0) < patch.updatedAt) {
          m.ids[id] = patch.updatedAt;
          seenSave();
        }
      }
    } catch (e) {
      report(e);
    }
    try {
      const gs = games.find(x => x.id === id);
      if (
        gs &&
        !practice &&
        gs.status === 'active' &&
        gs.turn === me &&
        patch.turn &&
        patch.turn !== me &&
        !(G[gs.type] && G[gs.type].ownSent)
      )
        setTimeout(gnSent, 30);
    } catch (e) {
      report(e);
    }
    /*
     * a 3-second undo for turn games. The move shows right away on this phone and is sent when the
     * bar runs out (or the app is closed).
     */
    const g0 = games.find(x => x.id === id);
    if (
      this.db &&
      !practice &&
      g0 &&
      UNDO_T.has(g0.type) &&
      g0.status === 'active' &&
      (g0.turn === me || this.pend[id])
    ) {
      const P = this.pend[id] || (this.pend[id] = { prev: clone(g0), patch: {} });
      deepMerge(P.patch, clone(patch));
      deepMerge(g0, clone(patch));
      clearTimeout(P.t);
      P.t = setTimeout(() => this.flush(id), 3000);
      P.until = Date.now() + 3000;
      undoBar();
      render();
      return Promise.resolve();
    }
    return this.run(
      db => db.doc('games/' + id).update(patch),
      () => {
        if (this.local.games[id]) deepMerge(this.local.games[id], patch);
      },
    );
  },
  pend: {},
  flush(id) {
    const P = this.pend[id];
    if (!P) return;
    clearTimeout(P.t);
    delete this.pend[id];
    undoBar();
    return this.run(
      db => db.doc('games/' + id).update(P.patch),
      () => {},
    );
  },
  flushAll() {
    Object.keys(this.pend).forEach(id => this.flush(id));
  },
  undo(id) {
    const P = this.pend[id];
    if (!P) return;
    clearTimeout(P.t);
    delete this.pend[id];
    const i = games.findIndex(x => x.id === id);
    if (i >= 0) games[i] = P.prev;
    const j = this.remote.findIndex(x => x.id === id);
    if (j >= 0) this.remote[j] = clone(P.prev);
    ui.g = {};
    undoBar();
    render();
    toast('Move taken back');
  },
  setNames(n) {
    if (practice && this.db) {
      return this.db
        .doc('meta/players')
        .update({ names: n })
        .catch(() => {});
    }
    return this.run(
      db => db.doc('meta/players').update({ names: n }),
      () => {
        this.local.meta = { ...(this.local.meta || {}), names: n };
      },
    );
  },
  /* only this player's part is written, and nothing bought is ever dropped */
  keepOwn(d, o) {
    const a = o && o.shop && o.shop.own;
    if (!d || !Array.isArray(a) || !a.length) return d;
    const s = d.shop || {},
      b = Array.isArray(s.own) ? s.own : [],
      own = [...new Set([...b, ...a])];
    return own.length === b.length && d.shop ? d : { ...d, shop: { ...(d.shop ? s : o.shop), own } };
  },
  async putChar(db, p, d, fresh) {
    if (!fresh || !window.__gnCharsLoaded) {
      const c = await docOnce(db, 'meta/chars');
      if (c) d = this.keepOwn(d, c[p]);
    }
    const r = db.doc('meta/chars');
    return r.seat ? r.seat(p, d) : r.update({ [p]: d });
  },
  setChar(p, d) {
    d = this.keepOwn(d, (window.chars || {})[p]);
    const all = { ...(window.chars || {}), [p]: d };
    window.chars = all;
    if (practice && this.db) {
      return this.putChar(this.db, p, d, 1).catch(() => {});
    }
    if (practice) {
      try {
        const k = 'gn2-local',
          x = JSON.parse(localStorage.getItem(k) || '{}');
        x.meta = { ...(x.meta || {}), chars: all };
        localStorage.setItem(k, JSON.stringify(x));
      } catch (e) {
        report(e);
      }
      render();
      return;
    }
    if (window.GN_FB && p === me) {
      try {
        PPL.rooms.forEach(async r => {
          if (r.k === window.GN_ROOM || !r.seat) return;
          const d2 = await fbDb(r.k);
          if (d2) this.putChar(d2, r.seat, d).catch(() => {});
        });
      } catch (e) {
        report(e);
      }
    }
    return this.run(
      db => this.putChar(db, p, d, 1),
      () => {
        this.local.meta = { ...(this.local.meta || {}), chars: all };
      },
    );
  },
};
