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
        .map(x => `<path d="M${100 + x * b} ${T2 - 10 * h} v${7 * h}" stroke="${shade(c, -0.32)}" stroke-width="1.6"/>`)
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
  /* a finished 3D picture goes in as it is: a picture inside a picture file can come out empty */
  const ready = /^<svg\b[^>]*\sdata-c3="1"[^>]*><image href="(data:image\/[^"]+)"/.exec(s);
  let u = ready ? ready[1] : BIMG.get(s);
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
    playSound('tap');
  });
  const st = document.createElement('style');
  st.id = 'gn-mii-ed';
  st.textContent = `
    .chadj {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .chadjr {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 8px;
      align-items: center;
    }
    .chadjn {
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .chmeter {
      position: relative;
      height: 6px;
      border-radius: 3px;
      background: #e3e6ee;
      display: block;
    }
    .chmeter b {
      position: absolute;
      top: 50%;
      width: 14px;
      height: 14px;
      margin: -7px 0 0 -7px;
      border-radius: 50%;
      background: #ff4f8b;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    }
    .chstep {
      min-height: 44px;
      border: 0;
      border-radius: 12px;
      background: #fff;
      color: #1e2233;
      font: 800 15px var(--display, system-ui);
      box-shadow: inset 0 0 0 2px #e3e6ee;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    .chstep:active {
      transform: scale(0.96);
      background: #f4f5f9;
    }
    .chstep:disabled {
      opacity: 0.4;
      cursor: default;
    }
    html.dark .chstep {
      background: #24252c;
      color: #f2f2f5;
      box-shadow: inset 0 0 0 2px #34353f;
    }
    html.dark .chmeter {
      background: #34353f;
    }
    .chbig.chzoom {
      animation: chzin 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes chzin {
      from {
        transform: scale(0.85);
        opacity: 0.4;
      }
    }
    /* Mii-style life (Nov 27 round 4): breathe, blink, head tilt; hop on a win, slump when sad. Only where a character is the point of the screen (maker, result card, splash, TV); game circles are still pictures. */
    @media (prefers-reduced-motion: no-preference) {
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-ch] .cheye {
        transform-box: fill-box;
        transform-origin: center;
        animation: chblink 4.4s infinite;
        animation-delay: var(--chd, 0s);
      }
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-ch="live"] .chall {
        transform-box: view-box;
        transform-origin: 100px 330px;
        animation: chbreathe 3.2s ease-in-out infinite;
        animation-delay: var(--chd, 0s);
      }
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-ch="live"] .chhd {
        transform-box: view-box;
        transform-origin: 100px 186px;
        animation: chtilt 7s ease-in-out infinite;
        animation-delay: var(--chd, 0s);
      }
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-chm="cheer"] .chall {
        animation: chhop 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
      }
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-chm="cry"] .chhd,
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-chm="pout"] .chhd,
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-chm="sleepy"] .chhd {
        animation: none;
        transform: translateY(5px) rotate(-3deg);
      }
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-chm="shocked"] .chall {
        animation: chjolt 2.4s cubic-bezier(0.34, 1.36, 0.64, 1) infinite;
      }
      :is(.chbig, .chres svg, #splash svg, html.tv svg)[data-chm="angry"] .chhd {
        animation: chgrr 0.5s ease-in-out infinite;
      }
    }
    @keyframes chblink {
      0%,
      92%,
      100% {
        transform: scaleY(1);
      }
      95% {
        transform: scaleY(0.08);
      }
    }
    @keyframes chbreathe {
      0%,
      100% {
        transform: translateY(0) scale(1, 1);
      }
      50% {
        transform: translateY(-2px) scale(1.006, 1.012);
      }
    }
    @keyframes chtilt {
      0%,
      100% {
        transform: rotate(0);
      }
      30% {
        transform: rotate(-2.5deg);
      }
      60% {
        transform: rotate(1.5deg);
      }
    }
    @keyframes chhop {
      0% {
        transform: translateY(0) scale(1.06, 0.94);
      }
      10% {
        transform: translateY(0) scale(0.97, 1.04);
      }
      26% {
        transform: translateY(-22px);
      }
      42% {
        transform: translateY(0) scale(1.05, 0.95);
      }
      52% {
        transform: translateY(0) scale(0.98, 1.03);
      }
      66% {
        transform: translateY(-16px);
      }
      80%,
      100% {
        transform: translateY(0) scale(1, 1);
      }
    }
    @keyframes chjolt {
      0%,
      60%,
      100% {
        transform: translateY(0);
      }
      10% {
        transform: translateY(-8px) scale(0.97, 1.04);
      }
      22% {
        transform: translateY(0);
      }
    }
    @keyframes chgrr {
      0%,
      100% {
        transform: rotate(0);
      }
      25% {
        transform: rotate(-3deg);
      }
      75% {
        transform: rotate(3deg);
      }
    }
  `;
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
