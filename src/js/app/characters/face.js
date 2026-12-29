/* face */
const FACE_NAMES = ['Round', 'Oval', 'Heart', 'Square', 'Long', 'Chubby'];
function face(p, skin) {
  skin = gradientFill('skin', skin);
  const t = `transform="translate(100 112) scale(${p.fw} 1) translate(-100 -112)"`;
  let front;
  switch (p.face) {
    case 0:
      front = `<ellipse cx="100" cy="112" rx="62" ry="64" fill="${skin}"/>`;
      break;
    case 1:
      front = `<ellipse cx="100" cy="114" rx="56" ry="70" fill="${skin}"/>`;
      break;
    case 2:
      front = `<path d="M100 182 C68 176 38 150 38 108 C38 64 66 46 100 46 C134 46 162 64 162 108 C162 150 132 176 100 182Z" fill="${skin}"/>`;
      break;
    case 3:
      front = `<rect x="40" y="48" width="120" height="130" rx="36" fill="${skin}"/>`;
      break;
    case 4:
      front = `<rect x="44" y="44" width="112" height="144" rx="54" fill="${skin}"/>`;
      break;
    case 5:
      front = `<path d="M100 48 C142 48 164 76 166 112 C168 160 136 180 100 180 C64 180 32 160 34 112 C36 76 58 48 100 48Z" fill="${skin}"/>`;
      break;
  }
  return `<g ${t}>${front}</g>`;
}
const earSide = parts => [62, 56, 62, 60, 56, 66][parts.face] * parts.fw;
const PAINT_NAMES = ['None', 'Heart', 'Star', 'Hearts', 'Whiskers', 'Rainbow'];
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
const EYE_NAMES = ['Dot', 'Big', 'Lashes', 'Sleepy', 'Smiley', 'Wide', 'Cat eye', 'Sparkle'];
function eye(parts, s, mood, skin) {
  const c = EYE_COLORS[parts.ec],
    lineColor = '#22182A';
  let eye = parts.eye;
  if (mood === 'cheer') eye = 4;
  if (mood === 'sleepy') eye = -1;
  if (mood === 'cry') eye = -2;
  if (mood === 'shocked') eye = -3;
  if (mood === 'smug') eye = -4;
  const big = `<ellipse rx="11.5" ry="9.5" fill="#fff"/><circle cy="1" r="7" fill="${c}"/><circle cy="1.4" r="3.6" fill="${lineColor}"/><circle cx="2.6" cy="-2" r="2" fill="#fff"/><path d="M-11.5 1 Q0 -15 11.5 1" stroke="${lineColor}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  let shape;
  switch (eye) {
    case 0:
      shape = `<ellipse rx="5.5" ry="7.5" fill="${lineColor}"/><circle cx="1.6" cy="-2.6" r="1.6" fill="#fff"/>`;
      break;
    case 1:
      shape = big;
      break;
    case 2:
      shape =
        big +
        `<path d="M6 -10 L12 -15 M9.5 -6 L16 -9" stroke="${lineColor}" stroke-width="2.4" stroke-linecap="round"/><path d="M-11 -2 Q0 -16 11 -2" stroke="${lineColor}" stroke-width="2.6" fill="none"/>`;
      break;
    case 3:
      shape = `<path d="M-10 0 A10 10 0 0 0 10 0Z" fill="#fff"/><path d="M-6 0 A6.5 6.5 0 0 0 6 0Z" fill="${c}"/><circle cy="1.8" r="2.6" fill="${lineColor}"/><path d="M-11 0 L11 0" stroke="${lineColor}" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case 4:
      shape = `<path d="M-9 3 Q0 -8 9 3" stroke="${lineColor}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
      break;
    case 5:
      shape = `<circle r="13" fill="#fff"/><circle r="7" fill="${c}"/><circle r="3.4" fill="${lineColor}"/><circle cx="2.6" cy="-2.6" r="2" fill="#fff"/>`;
      break;
    case 6:
      shape = `<path d="M-12 2 Q0 -12 12 -3 Q2 10 -12 2Z" fill="#fff"/><circle cy="-1" r="6.5" fill="${c}"/><circle cy="-1" r="3.4" fill="${lineColor}"/><circle cx="2" cy="-3.4" r="1.8" fill="#fff"/><path d="M-12 2 Q0 -12 12 -3 L17 -8" stroke="${lineColor}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
      break;
    case 7:
      shape = big + `<path d="M-3 -2 L-1 -6 L1 -2 L5 0 L1 2 L-1 6 L-3 2 L-7 0Z" fill="#fff"/>`;
      break;
    case -1:
      shape = `<path d="M-10 2 Q0 7 10 2" stroke="${lineColor}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      break;
    case -2:
      shape = `<path d="M-9 -1 Q0 7 9 -1" stroke="${lineColor}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-4 6 Q-6 18 -3 34" stroke="#6FC3FF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
      break;
    case -3:
      shape = `<circle r="12" fill="#fff" stroke="${lineColor}" stroke-width="2"/><circle r="3.2" fill="${lineColor}"/>`;
      break;
    case -4:
      shape =
        big +
        `<path d="M-13 -14 L13 -14 L13 -1 L-13 -1Z" fill="${shade(skin, 0.05)}"/><path d="M-12 -1 L12 -1" stroke="${lineColor}" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
  }
  if (mood === 'angry')
    shape += `<path d="M-15 -18 L15 -18 L15 -11 L-15 -1Z" fill="${shade(skin, 0.05)}"/><path d="M-13 -2 L13 -11" stroke="${lineColor}" stroke-width="2.6" stroke-linecap="round"/>`;
  const sh =
    SHADOW[parts.shadow] && eye >= 0 && eye !== 4
      ? `<ellipse cy="-8" rx="13" ry="7" fill="${SHADOW[parts.shadow]}" opacity=".6"/>`
      : '';
  const x = 100 + s * parts.eg,
    y = 124 + parts.ey,
    k = parts.es * 0.86;
  return `<g class="cheye"><g transform="translate(${x} ${y}) rotate(${s * parts.et}) scale(${s * k * (parts.ew || 1)} ${k})">${sh}${shape}</g></g>`;
}
const BROW_NAMES = ['Thin', 'Thick', 'Arched', 'Straight', 'Bushy', 'Soft dots'];
function brow(parts, s, mood, c) {
  const D = [
      'M-10 2 Q0 -3 10 1',
      'M-11 2 Q0 -4 11 1',
      'M-11 4 Q-2 -7 11 0',
      'M-10 0 L10 0',
      'M-12 2 Q0 -6 12 0',
      'M-6 0 L6 0',
    ][parts.brow],
    W = [3, 6, 3.5, 5, 8, 5][parts.brow] * parts.bw;
  const rot = { angry: -24, pout: 14, cry: 18, shocked: 0, cheer: 0, smug: -8, sleepy: 6 }[mood] || 0,
    dy = mood === 'cheer' || mood === 'shocked' ? -6 : mood === 'angry' ? 4 : 0;
  return `<g transform="translate(${100 + s * (parts.eg + (parts.bg || 0))} ${102 + parts.ey + parts.by + dy}) scale(${s * (parts.bs || 1)} ${parts.bs || 1}) rotate(${rot + (parts.bt || 0)})"><path d="${D}" stroke="${c}" stroke-width="${mood === 'angry' ? W + 1.5 : W}" fill="none" stroke-linecap="round"/></g>`;
}
const NOSE_NAMES = ['Button', 'Line', 'Dots', 'None', 'Round', 'Pointy'];
function nose(parts, skin) {
  const k = parts.ns,
    d = shade(skin, -0.22),
    t = `translate(100 ${143 + parts.ny}) scale(${k})`;
  switch (parts.nose) {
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
const MOUTH_NAMES = ['Smile', 'Grin', 'Open', 'Smirk', 'Small', 'Full lips', 'Tongue', 'Cat'];
function mouth(parts, mood) {
  const c = LIP_COLORS[parts.lc],
    t = `translate(100 ${163 + parts.my}) scale(${parts.ms * (parts.mw || 1)} ${parts.ms})`;
  let m = { cheer: 2, pout: 8, angry: 9, cry: 10, shocked: 11, smug: 3, sleepy: 4 }[mood];
  if (m === undefined) m = parts.mouth;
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
const FACIAL_HAIR_NAMES = ['None', 'Stubble', 'Mustache', 'Goatee', 'Beard'];
function facialHair(parts, c) {
  switch (parts.fh) {
    case 1:
      return `<path d="M50 140 Q52 182 100 186 Q148 182 150 140 Q140 172 100 174 Q60 172 50 140Z" fill="${c}" opacity=".28"/>`;
    case 2:
      return `<path d="M100 ${152 + parts.my} Q86 146 78 156 Q90 154 100 ${158 + parts.my} Q110 154 122 156 Q114 146 100 ${152 + parts.my}Z" fill="${c}"/>`;
    case 3:
      return `<path d="M88 ${172 + parts.my} Q100 ${194 + parts.my} 112 ${172 + parts.my} Q100 ${178 + parts.my} 88 ${172 + parts.my}Z" fill="${c}"/>`;
    case 4:
      return `<path d="M42 124 Q44 196 100 198 Q156 196 158 124 Q150 168 124 ${166 + parts.my} Q100 ${176 + parts.my} 76 ${166 + parts.my} Q50 168 42 124Z" fill="${c}"/>`;
  }
  return '';
}
const GLASSES_NAMES = ['None', 'Round', 'Square', 'Heart shades', 'Cat eye', 'Big shades', 'Star shades'];
function glasses(parts) {
  if (!parts.gl) return '';
  const frameColor = GLASSES_COLORS[parts.gc],
    leftX = 100 - parts.eg,
    rightX = 100 + parts.eg,
    y = 124 + parts.ey,
    bridge = `<path d="M${leftX + 14} ${y - 2} Q100 ${y - 7} ${rightX - 14} ${y - 2}" stroke="${frameColor}" stroke-width="3" fill="none"/>`;
  const lens = 'fill="#fff" fill-opacity=".18"';
  switch (parts.gl) {
    case 1:
      return (
        `<g ${lens} stroke="${frameColor}" stroke-width="3.4"><circle cx="${leftX}" cy="${y}" r="15"/><circle cx="${rightX}" cy="${y}" r="15"/></g>` +
        bridge
      );
    case 2:
      return (
        `<g ${lens} stroke="${frameColor}" stroke-width="3.6"><rect x="${leftX - 17}" y="${y - 12}" width="34" height="24" rx="6"/><rect x="${rightX - 17}" y="${y - 12}" width="34" height="24" rx="6"/></g>` +
        bridge
      );
    case 3: {
      const H = x =>
        `<path transform="translate(${x} ${y - 2}) scale(1.05)" d="M0 14 C-22 0 -16 -14 -7 -12 C-3 -11 0 -8 0 -5 C0 -8 3 -11 7 -12 C16 -14 22 0 0 14Z" fill="${frameColor}"/>`;
      return H(leftX) + H(rightX) + bridge;
    }
    case 4: {
      const C = (x, s) =>
        `<path transform="translate(${x} ${y}) scale(${s} 1)" d="M-16 -4 Q-4 -12 18 -14 Q16 6 4 10 Q-12 10 -16 -4Z" ${lens} stroke="${frameColor}" stroke-width="3.4"/>`;
      return C(leftX, -1) + C(rightX, 1) + bridge;
    }
    case 5:
      return (
        `<g fill="${frameColor}" opacity=".92"><ellipse cx="${leftX}" cy="${y + 1}" rx="18" ry="15"/><ellipse cx="${rightX}" cy="${y + 1}" rx="18" ry="15"/></g><path d="M${leftX - 8} ${y - 6} l6 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>` +
        bridge
      );
    case 6: {
      const S = x =>
        `<path transform="translate(${x} ${y}) scale(1.5)" d="M0 -12 L3.5 -4 L12 -4 L5 1.5 L7.5 10 L0 5 L-7.5 10 L-5 1.5 L-12 -4 L-3.5 -4Z" fill="${frameColor}"/>`;
      return S(leftX) + S(rightX) + bridge;
    }
  }
}
const EARRING_NAMES = ['None', 'Studs', 'Hoops', 'Dangles'];
function earrings(parts, ex) {
  const xs = [100 - ex, 100 + ex];
  switch (parts.ear) {
    case 1:
      return xs.map(x => `<circle cx="${x}" cy="134" r="3.6" fill="#FFC93C"/>`).join('');
    case 2:
      return xs.map(x => `<circle cx="${x}" cy="142" r="8" fill="none" stroke="#FFC93C" stroke-width="2.8"/>`).join('');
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
const HAT_NAMES = [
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
]; // art: 10+ are shop items
const PREM = { hat: 10, top: 8, shs: 1 };
function isLockedLook(chips, i, preview) {
  if (!(chips in PREM) || i < PREM[chips]) return 0;
  try {
    if (window.isLockedItem) return window.isLockedItem(chips, i) ? 1 : 0;
  } catch (error) {
    report(error);
  }
  return preview && (preview[chips] || 0) === i ? 0 : 2;
}
function hat(parts) {
  if (!parts.hat) return '';
  const hatColor = CLOTH[parts.hatc],
    fill = gradientFill('hair', hatColor),
    dark = shade(hatColor, -0.2),
    light = shade(hatColor, 0.25);
  switch (parts.hat) {
    case 1:
      return `<path d="M34 92 Q34 20 100 18 Q166 20 166 92Z" fill="${fill}"/><rect x="30" y="76" width="140" height="22" rx="11" fill="${light}"/><circle cx="100" cy="16" r="12" fill="${light}"/>`;
    case 2:
      return `<path d="M38 82 Q38 26 100 24 Q162 26 162 82Z" fill="${fill}"/><path d="M30 82 Q100 68 176 80 Q182 94 100 90 Q24 94 30 82Z" fill="${dark}"/><circle cx="100" cy="26" r="5" fill="${dark}"/>`;
    case 3:
      return `<path d="M36 84 Q46 16 110 20 Q160 24 178 70 L168 76 Q150 46 122 42 Q150 60 162 84Z" fill="#D7263D"/><rect x="30" y="74" width="140" height="22" rx="11" fill="#fff"/><circle cx="174" cy="74" r="12" fill="#fff"/>`;
    case 4:
      return `<path d="M58 60 L58 22 L76 40 L100 14 L124 40 L142 22 L142 60Z" fill="#FFC93C" stroke="#E0A800" stroke-width="2"/><circle cx="100" cy="44" r="5" fill="#FF4F8B"/><circle cx="74" cy="50" r="3.6" fill="#3D7BFF"/><circle cx="126" cy="50" r="3.6" fill="#2DBE8C"/>`;
    case 5:
      return `<path d="M60 64 Q62 14 100 16 Q138 14 140 64Z" fill="${fill}"/><rect x="60" y="54" width="80" height="9" fill="${dark}"/><path d="M14 66 Q40 52 100 60 Q160 52 186 66 Q180 80 100 74 Q20 80 14 66Z" fill="${fill}"/>`;
    case 6:
      return `<path d="M44 66 L50 18 L82 46Z M156 66 L150 18 L118 46Z" fill="${fill}"/><path d="M52 56 L55 30 L72 46Z M148 56 L145 30 L128 46Z" fill="#FF9AB8"/>`;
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
      return `<ellipse cx="96" cy="44" rx="72" ry="26" transform="rotate(-8 96 44)" fill="${fill}"/><circle cx="104" cy="18" r="5" fill="${dark}"/>`;
    case 9:
      return `<path d="M36 86 Q44 20 104 26 Q150 30 186 10 L178 30 Q164 44 162 86Z" fill="#2DBE8C"/><rect x="30" y="76" width="140" height="18" rx="9" fill="#C9302C"/><circle cx="184" cy="12" r="9" fill="#FFC93C"/>`;

    case 10:
      return `<ellipse cx="100" cy="64" rx="64" ry="11" fill="#1E2129"/><path d="M66 64 L68 20 Q100 13 132 20 L134 64Z" fill="#2B2F3A"/><path d="M76 24 L75 58" stroke="#fff" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/><rect x="67" y="46" width="66" height="12" fill="${hatColor}"/><path d="M38 66 Q100 80 162 66" stroke="#3A3F4D" stroke-width="3" fill="none"/>`;
    case 11:
      return `<path d="M72 64 L106 10 L138 64Z" fill="${fill}"/><circle cx="96" cy="44" r="4.5" fill="${light}"/><circle cx="118" cy="50" r="4.5" fill="${light}"/><circle cx="108" cy="30" r="4" fill="${light}"/><circle cx="86" cy="58" r="3.6" fill="${light}"/><path d="M70 64 Q105 76 140 64" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="106" cy="10" r="9" fill="#FFC93C"/><circle cx="103" cy="7" r="3" fill="#fff" opacity=".6"/>`;
    case 12:
      return `<g transform="rotate(-14 78 58)"><ellipse cx="78" cy="24" rx="14" ry="32" fill="${fill}"/><ellipse cx="78" cy="28" rx="7" ry="22" fill="#FF9AB8"/></g><g transform="rotate(14 122 58)"><ellipse cx="122" cy="24" rx="14" ry="32" fill="${fill}"/><ellipse cx="122" cy="28" rx="7" ry="22" fill="#FF9AB8"/></g><path d="M40 72 Q100 26 160 72" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    case 13: {
      const an = `<path d="M74 54 Q62 32 54 12 M62 34 Q48 34 38 26 M57 22 Q62 12 66 6 M50 30 Q40 18 42 8" stroke="#8B5A3C" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M72 50 Q62 30 55 14" stroke="#B5814F" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      return (
        an +
        `<g transform="translate(200 0) scale(-1 1)">${an}</g><path d="M42 72 Q100 28 158 72" stroke="${fill}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="100" cy="42" r="7" fill="#FFC93C" stroke="#E0A800" stroke-width="1.6"/><path d="M96 44 h8" stroke="#8A6400" stroke-width="1.6"/>`
      );
    }
    case 14:
      return `<path d="M62 60 L68 40 L82 50 L100 24 L118 50 L132 40 L138 60 Q100 52 62 60Z" fill="#EEF1F8" stroke="#A8B0C4" stroke-width="2" stroke-linejoin="round"/><path d="M100 30 Q106 40 100 48 Q94 40 100 30Z" fill="${hatColor}"/><circle cx="74" cy="51" r="3.8" fill="#7FC8FF"/><circle cx="126" cy="51" r="3.8" fill="#7FC8FF"/><circle cx="100" cy="24" r="3.4" fill="#fff"/><path d="M146 30 l2 -6 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2Z" fill="#FFE27A"/>`;
    case 15: {
      const ex = earSide(parts);
      return `<path d="M${100 - ex - 2} 112 Q${100 - ex - 4} 22 100 22 Q${100 + ex + 4} 22 ${100 + ex + 2} 112" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${100 - ex + 8} 60 Q100 24 ${100 + ex - 8} 60" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="${100 - ex - 16}" y="98" width="26" height="44" rx="12" fill="${fill}"/><rect x="${100 + ex - 10}" y="98" width="26" height="44" rx="12" fill="${fill}"/><rect x="${100 - ex - 11}" y="106" width="9" height="28" rx="4.5" fill="${light}"/><rect x="${100 + ex + 2}" y="106" width="9" height="28" rx="4.5" fill="${light}"/>`;
    }
    case 16:
      return `<path d="M22 72 Q36 28 100 24 Q164 28 178 72 Q140 54 100 62 Q60 54 22 72Z" fill="#22252E"/><path d="M24 70 Q60 52 100 60 Q140 52 176 70" stroke="#FFC93C" stroke-width="3.4" fill="none"/><path d="M89 34 L111 52 M111 34 L89 52" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="100" cy="40" r="8" fill="#fff"/><rect x="95.5" y="44" width="9" height="6" rx="2" fill="#fff"/><circle cx="97" cy="39.5" r="2.1" fill="#22252E"/><circle cx="103" cy="39.5" r="2.1" fill="#22252E"/>`;
    case 17:
      return `<ellipse cx="100" cy="66" rx="66" ry="12" fill="${dark}"/><path d="M60 66 Q78 44 92 14 Q100 -2 118 6 Q108 16 106 28 Q124 52 140 66Z" fill="${fill}"/><path d="M64 60 Q100 70 136 60" stroke="#FFC93C" stroke-width="5" fill="none"/><path d="M104 38 l2 -5 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2Z M86 52 l1.6 -4 1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6Z M118 52 l1.4 -3.4 1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4Z" fill="#FFE27A"/>`;
    case 18:
      return `<g fill="#fff" stroke="#DCE0EA" stroke-width="2"><circle cx="72" cy="40" r="18"/><circle cx="128" cy="40" r="18"/><circle cx="100" cy="28" r="23"/></g><rect x="60" y="44" width="80" height="28" rx="6" fill="#fff" stroke="#DCE0EA" stroke-width="2"/><path d="M80 48 V68 M100 48 V68 M120 48 V68" stroke="#E6E9F1" stroke-width="2.4"/>`;
    case 19:
      return `<ellipse cx="100" cy="24" rx="42" ry="10" fill="none" stroke="#FFF3B0" stroke-width="12" opacity=".5"/><ellipse cx="100" cy="24" rx="42" ry="10" fill="none" stroke="#FFD54A" stroke-width="6"/><path d="M72 18 Q100 12 126 18" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`;
  }
}

function head(parts, mood, part) {
  const skin = SKIN[parts.skin],
    hairColor = HAIR_COLORS[parts.hc],
    ex = earSide(parts),
    fl = parts.flip ? 'transform="translate(200 0) scale(-1 1)"' : '';
  const back = `<g ${fl}>${hairBack(parts, hairColor)}</g>`;
  if (part === 'back') return back;
  const bl = BLUSH_COLORS[parts.blc],
    blush =
      parts.blush || mood === 'cheer' || mood === 'cry'
        ? `<ellipse cx="${100 - parts.eg - 8}" cy="148" rx="11" ry="6.5" fill="${bl}" opacity=".42"/><ellipse cx="${100 + parts.eg + 8}" cy="148" rx="11" ry="6.5" fill="${bl}" opacity=".42"/>`
        : '';
  let fr = '';
  if (parts.freck)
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
  const mole = parts.mole ? `<circle cx="132" cy="160" r="2.3" fill="${shade(skin, -0.5)}"/>` : '';
  const dimp = parts.dimp
    ? `<path d="M${100 - 26 * parts.ms} ${162 + parts.my} q-3 3 0 6 M${100 + 26 * parts.ms} ${162 + parts.my} q3 3 0 6" stroke="${shade(skin, -0.25)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    : '';
  const ears = `<circle cx="${100 - ex}" cy="120" r="12" fill="${gradientFill('skin', skin)}"/><circle cx="${100 + ex}" cy="120" r="12" fill="${gradientFill('skin', skin)}"/><circle cx="${100 - ex}" cy="120" r="6" fill="${shade(skin, -0.12)}"/><circle cx="${100 + ex}" cy="120" r="6" fill="${shade(skin, -0.12)}"/>`;
  const nring = parts.nring
    ? `<circle cx="${106 * 1}" cy="${146 + parts.ny}" r="3.4" fill="none" stroke="#C9C9D2" stroke-width="1.6"/>`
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
  const fhc = shade(hairColor, -0.1);
  return `${part === 'front' ? '' : back}${ears}${earrings(parts, ex)}${face(parts, skin)}${flush}${blush}${fr}${mole}${dimp}${paint(parts)}${facialHair(parts, fhc)}${eye(parts, -1, mood, skin)}${eye(parts, 1, mood, skin)}${brow(parts, -1, mood, parts.bc < 0 ? shade(hairColor, -0.15) : HAIR_COLORS[parts.bc])}${brow(parts, 1, mood, parts.bc < 0 ? shade(hairColor, -0.15) : HAIR_COLORS[parts.bc])}${nose(parts, skin)}${nring}${mouth(parts, mood)}${parts.gl ? `<g transform="translate(0 ${parts.gy || 0}) translate(100 ${124 + parts.ey}) scale(${parts.gs || 1}) translate(-100 ${-124 - parts.ey})">${glasses(parts)}</g>` : ''}<g ${fl}>${hairFront(parts, hairColor)}</g>${hairClipArt(parts)}${hat(parts)}${fx}`;
}
