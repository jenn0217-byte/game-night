/* body: a rounded little person. Soft vinyl shading, round mitten hands, short pill legs, rounded shoes */
const TOP_NAMES = [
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
const SHOE_NAMES = [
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
const FIXED_TOP_COLORS = { 11: '#FAFAF7', 13: '#2A2E3A' };
/* shoe styles: s = -1 left foot, 1 right foot */
function shoeArt(parts, direction, build, floorY, shoe, shadeColor) {
  const fx = 100 + direction * 12 * build,
    w = 15 * build,
    st = parts.shs || 0;
  const dome = (f, y0, ww) =>
    `<path d="M${fx - (ww || w)} ${floorY + 7} Q${fx - (ww || w)} ${y0} ${fx} ${y0} Q${fx + (ww || w)} ${y0} ${fx + (ww || w)} ${floorY + 7}Z" fill="${f}"/>`;
  const shaft = (shadeColor, top, rx) =>
    `<rect x="${fx - 11.5 * build}" y="${top}" width="${23 * build}" height="${floorY + 4 - top}" rx="${rx == null ? 6 * build : rx}" fill="${shadeColor}"/>`;
  const sole = f => `<rect x="${fx - w}" y="${floorY + 3}" width="${2 * w}" height="4.5" rx="2.2" fill="${f}"/>`;
  switch (st) {
    case 1:
      return (
        shaft(shadeColor, floorY - 17) +
        dome(shadeColor, floorY - 6) +
        sole('#fff') +
        `<path d="M${fx - 6 * build} ${floorY - 12} h${12 * build} M${fx - 6 * build} ${floorY - 7} h${12 * build}" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="${fx + direction * 7 * build}" cy="${floorY - 1}" r="${3 * build}" fill="#fff" opacity=".85"/>`
      );
    case 2:
      return (
        shaft(shadeColor, floorY - 27, 7 * build) +
        dome(shadeColor, floorY - 6) +
        sole(shade(shoe, -0.35)) +
        `<path d="M${fx - 6 * build} ${floorY - 23} V${floorY - 6}" stroke="#fff" stroke-opacity=".4" stroke-width="${3 * build}" stroke-linecap="round"/>`
      );
    case 3:
      return (
        `<ellipse cx="${fx - 4 * build}" cy="${floorY - 11}" rx="${3.6 * build}" ry="9" fill="#FFF6FA" stroke="#F2D6E2" stroke-width="1.2" transform="rotate(${-12} ${fx - 4 * build} ${floorY - 4})"/><ellipse cx="${fx + 4 * build}" cy="${floorY - 11}" rx="${3.6 * build}" ry="9" fill="#FFF6FA" stroke="#F2D6E2" stroke-width="1.2" transform="rotate(12 ${fx + 4 * build} ${floorY - 4})"/>` +
        dome('#FFF6FA', floorY - 9, w * 1.08) +
        `<circle cx="${fx - 4 * build}" cy="${floorY - 1}" r="1.5" fill="#2A2E3A"/><circle cx="${fx + 4 * build}" cy="${floorY - 1}" r="1.5" fill="#2A2E3A"/><circle cx="${fx}" cy="${floorY + 2}" r="1.8" fill="#FF8FB8"/>`
      );
    case 4:
      return (
        dome(shadeColor, floorY - 6) +
        sole('#fff') +
        `<g class="chlite"><circle cx="${fx - 8 * build}" cy="${floorY + 5.2}" r="2" fill="#FF4F8B"/><circle cx="${fx}" cy="${floorY + 5.2}" r="2" fill="#FFC93C"/><circle cx="${fx + 8 * build}" cy="${floorY + 5.2}" r="2" fill="#3DC8FF"/></g><path d="M${fx - 8 * build} ${floorY - 1} q${8 * build} -5 ${16 * build} 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`
      );
    case 5:
      return (
        `<path d="M${fx - 11.5 * build} ${floorY + 4} V${floorY - 22} L${fx - 4 * build} ${floorY - 18} L${fx} ${floorY - 23} L${fx + 4 * build} ${floorY - 18} L${fx + 11.5 * build} ${floorY - 22} V${floorY + 4}Z" fill="#8B5A3C"/><path d="M${fx - 6 * build} ${floorY - 14} q${6 * build} 6 ${12 * build} 0" stroke="#D9A15E" stroke-width="1.8" fill="none"/>` +
        `<path d="M${fx - w} ${floorY + 7} Q${fx - w} ${floorY - 5} ${fx} ${floorY - 7} Q${fx + w} ${floorY - 5} ${fx + w + 3 * direction * build} ${floorY + 7}Z" fill="#7A4B2E"/>` +
        sole('#4A2B1A')
      );
    case 6: {
      const tx = fx + direction * (w + 9 * build);
      return `<path d="M${fx - w * direction} ${floorY + 7} Q${fx - w * direction} ${floorY - 6} ${fx} ${floorY - 6} Q${fx + direction * w} ${floorY - 6} ${tx} ${floorY - 8} Q${tx + direction * 3 * build} ${floorY - 1} ${fx + direction * w} ${floorY + 7}Z" fill="#2DBE8C"/><path d="M${fx - w * direction} ${floorY - 1} h${direction * 2 * w}" stroke="#C9302C" stroke-width="3"/><circle cx="${tx}" cy="${floorY - 9}" r="${3.2 * build}" fill="#FFC93C" stroke="#E0A800" stroke-width="1"/>`;
    }
    case 7:
      return (
        shaft('#FAFAF7', floorY - 22, 6 * build) +
        dome('#FAFAF7', floorY - 6) +
        `<path d="M${fx - 5 * build} ${floorY - 18} l${10 * build} 4 M${fx + 5 * build} ${floorY - 18} l${-10 * build} 4 M${fx - 5 * build} ${floorY - 10} l${10 * build} 4 M${fx + 5 * build} ${floorY - 10} l${-10 * build} 4" stroke="${shoe}" stroke-width="1.8" stroke-linecap="round"/><path d="M${fx - w + 1} ${floorY + 8} V${floorY + 12} M${fx + w - 1} ${floorY + 8} V${floorY + 12}" stroke="#A8B0C4" stroke-width="2.4"/><rect x="${fx - w - 3}" y="${floorY + 11}" width="${2 * w + 6}" height="3" rx="1.5" fill="#C9CED8"/>`
      );
    case 8:
      return (
        dome('#FFC93C', floorY - 6) +
        sole('#fff') +
        `<path d="M${fx - 9 * build} ${floorY + 1} q${9 * build} -8 ${18 * build} 0" stroke="#FFF3B0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${fx + direction * 10 * build} ${floorY - 12} l1.4 -3.6 1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4Z" fill="#FFE27A"/>`
      );
    case 9: {
      let fur = '';
      for (let k = -2; k <= 2; k++)
        fur += `<circle cx="${fx + k * 5 * build}" cy="${floorY - 20}" r="${4.6 * build}" fill="#FAFAF7"/>`;
      return shaft(shadeColor, floorY - 20) + dome(shadeColor, floorY - 6) + sole('#5A4636') + fur;
    }
    default:
      return dome(shadeColor, floorY - 6);
  }
}
const BOTTOM_NAMES = ['Pants', 'Shorts', 'Skirt'];
const BT1 = 182;
function torsoPath(sx, wx, shoulderY, hipY) {
  return `M${100 - sx} ${shoulderY + 20} Q${100 - sx} ${shoulderY} ${100 - sx + 20} ${shoulderY - 2} L${100 + sx - 20} ${shoulderY - 2} Q${100 + sx} ${shoulderY} ${100 + sx} ${shoulderY + 20} L${100 + wx} ${hipY - 9} Q${100 + wx} ${hipY + 1} ${100 + wx - 10} ${hipY + 1} L${100 - wx + 10} ${hipY + 1} Q${100 - wx} ${hipY + 1} ${100 - wx} ${hipY - 9}Z`;
}
function body(parts, mood) {
  const skin = SKIN[parts.skin],
    ac = parts.tcx || CLOTH[parts.tc],
    c = FIXED_TOP_COLORS[parts.top] || ac,
    sleeveColor = CLOTH[parts.tc2],
    darkColor = shade(c, -0.18),
    pendingChange = PANTS[parts.pc],
    build = parts.b,
    height = parts.h,
    shoe = CLOTH[parts.shoe];
  const shoulderY = BT1,
    hipY = shoulderY + 84 * height,
    footY = hipY + 64 * height,
    sx = 40 * build,
    wx = 44 * build,
    dress = parts.top === 6 || parts.top === 14,
    sk = gradientFill('skin', skin),
    aw = 17 * build;
  const top = parts.top === 4 ? sleeveColor : c,
    tg = gradientFill('cloth', top);
  const arm = side => {
    const x0 = 100 + side * (sx - 9),
      y0 = shoulderY + 12;
    let x1, y1;
    if (mood === 'cheer') {
      x1 = 100 + side * (sx + 24);
      y1 = shoulderY - 46;
    } else if (mood === 'pout' || mood === 'smug') {
      x1 = 100 - side * 12;
      y1 = shoulderY + 38 * height;
    } else if (mood === 'angry') {
      x1 = 100 + side * (sx + 16);
      y1 = shoulderY + 62 * height;
    } else if (mood === 'shocked') {
      x1 = 100 + side * (sx + 22);
      y1 = shoulderY - 26;
    } else if (mood === 'cry') {
      x1 = 100 + side * 30;
      y1 = shoulderY - 30;
    } else {
      x1 = 100 + side * (sx + 10);
      y1 = shoulderY + 70 * height;
    }
    const sl =
      parts.top === 4 ? skin : mood === 'pout' || mood === 'smug' ? darkColor : parts.top === 7 ? sleeveColor : c;
    const short = parts.top === 0 || parts.top === 5 || parts.top === 4 || dress,
      mx = x0 + (x1 - x0) * 0.42,
      my = y0 + (y1 - y0) * 0.42;
    const hr = (mood === 'angry' ? 11.5 : 10.5) * build,
      hand =
        `<circle cx="${x1}" cy="${y1}" r="${hr}" fill="${sk}"/><circle cx="${x1 - 2 * build}" cy="${y1 - 2.6 * build}" r="${hr * 0.38}" fill="#fff" opacity=".22"/>` +
        (mood === 'angry'
          ? `<path d="M${x1 - 5 * build} ${y1 - 1} h${10 * build}" stroke="${shade(skin, -0.25)}" stroke-width="1.8" stroke-linecap="round"/>`
          : '');
    const tube = short
      ? `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${skin}" stroke-width="${aw * 0.86}" stroke-linecap="round"/><path d="M${x0} ${y0} L${mx} ${my}" stroke="${parts.top === 4 ? skin : sl}" stroke-width="${aw + 1}" stroke-linecap="round"/>`
      : `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${sl}" stroke-width="${aw}" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="#fff" stroke-opacity=".13" stroke-width="${aw * 0.3}" stroke-linecap="round" transform="translate(${-side * 2.5} -2)"/>`;
    return tube + hand;
  };
  const arms = arm(-1) + arm(1);
  const TP = torsoPath(sx, wx, shoulderY, hipY);
  const torso = `<path d="${TP}" fill="${tg}"/>`;
  let deco = '';
  if (parts.top === 0)
    deco = `<path d="M${100 - 13 * build} ${shoulderY - 2} Q100 ${shoulderY + 10} ${100 + 13 * build} ${shoulderY - 2}" stroke="${darkColor}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (parts.top === 1)
    deco = `<path d="M${100 - 19 * build} ${shoulderY + 44 * height} h${38 * build} v${14 * height} q0 4 -4 4 h-${30 * build} q-4 0 -4 -4Z" fill="${darkColor}"/><path d="M93 ${shoulderY + 4} l-2 20 M107 ${shoulderY + 4} l2 20" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M${100 - 27 * build} ${shoulderY} Q100 ${shoulderY + 18} ${100 + 27 * build} ${shoulderY}" stroke="${darkColor}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  if (parts.top === 2)
    deco = [22, 42, 62]
      .map(
        y =>
          `<rect x="${100 - sx}" y="${shoulderY + y * height}" width="${2 * sx}" height="${8 * height}" fill="${sleeveColor}"/>`,
      )
      .join('');
  if (parts.top === 3) {
    let z = '';
    for (let x = 100 - wx + 2; x < 100 + wx - 6; x += 10)
      z += `L${x + 5} ${shoulderY + 26 * height} L${x + 10} ${shoulderY + 34 * height} `;
    deco = `<path d="M${100 - wx + 2} ${shoulderY + 34 * height} ${z}" stroke="${sleeveColor}" stroke-width="3" fill="none"/><path d="M100 ${shoulderY + 40 * height} l-9 16 h18Z" fill="#2DBE8C"/><circle cx="100" cy="${shoulderY + 38 * height}" r="2.6" fill="#FFC93C"/>`;
  }
  if (parts.top === 4)
    deco = `<rect x="${100 - 23 * build}" y="${shoulderY + 24 * height}" width="${46 * build}" height="${hipY - shoulderY - 24 * height + 1}" rx="7" fill="${gradientFill('cloth', c)}"/><path d="M${100 - 21 * build} ${shoulderY + 26 * height} L${100 - 27 * build} ${shoulderY} M${100 + 21 * build} ${shoulderY + 26 * height} L${100 + 27 * build} ${shoulderY}" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="${100 - 15 * build}" cy="${shoulderY + 31 * height}" r="3" fill="#FFC93C"/><circle cx="${100 + 15 * build}" cy="${shoulderY + 31 * height}" r="3" fill="#FFC93C"/>`;
  if (parts.top === 5)
    deco = `<path d="M${100 - sx + 7} ${shoulderY + 6} L${100 - sx + 7} ${hipY - 6} M${100 + sx - 7} ${shoulderY + 6} L${100 + sx - 7} ${hipY - 6}" stroke="${sleeveColor}" stroke-width="4"/><text x="100" y="${shoulderY + 46 * height}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${26 * height}" fill="${sleeveColor}">${parts.num || 7}</text>`;
  if (parts.top === 6)
    deco = `<path d="M${100 - 13 * build} ${shoulderY - 2} Q100 ${shoulderY + 12} ${100 + 13 * build} ${shoulderY - 2}" stroke="${sleeveColor}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${100 - wx + 2} ${shoulderY + 40 * height} H${100 + wx - 2}" stroke="${sleeveColor}" stroke-width="5"/>`;
  if (parts.top === 7)
    deco = `<path d="M100 ${shoulderY + 2} L100 ${hipY}" stroke="${darkColor}" stroke-width="2"/><path d="M${100 - 15 * build} ${shoulderY - 2} L100 ${shoulderY + 22 * height} L${100 + 15 * build} ${shoulderY - 2}" fill="${sleeveColor}"/><path d="M${100 - sx + 4} ${shoulderY + 6} L${100 - 12 * build} ${shoulderY + 3} L100 ${shoulderY + 22 * height} L${100 + 12 * build} ${shoulderY + 3} L${100 + sx - 4} ${shoulderY + 6}" stroke="${darkColor}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
  const flake = (x, y, r, f) =>
      `<path d="M${x - r} ${y}h${2 * r}M${x - r * 0.5} ${y - r * 0.87}l${r} ${r * 1.73}M${x + r * 0.5} ${y - r * 0.87}l${-r} ${r * 1.73}" stroke="${f}" stroke-width="1.8" stroke-linecap="round"/>`,
    spark = (x, y, r, f) =>
      `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3} ${-r * 0.7} ${r * 0.3} ${-r * 0.3} ${r * 0.7} ${-r * 0.3} ${-r * 0.7} ${-r * 0.7} ${-r * 0.3} ${r * 0.7} ${-r * 0.3}Z" fill="${f}"/>`;
  let cape = '';
  if (parts.top === 8) {
    deco =
      `<path d="M${100 - 15 * build} ${shoulderY - 2} Q100 ${shoulderY + 10} ${100 + 15 * build} ${shoulderY - 2}" stroke="${darkColor}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="${100 - sx + 3}" y="${shoulderY + 26 * height}" width="${2 * sx - 6}" height="${18 * height}" fill="${sleeveColor}"/>` +
      [-26, -9, 9, 26].map(x => flake(100 + x * build, shoulderY + 35 * height, 5.5, '#fff')).join('') +
      `<rect x="${100 - wx + 3}" y="${hipY - 11 * height}" width="${2 * wx - 6}" height="${9 * height}" rx="4" fill="${darkColor}"/>` +
      [-30, -18, -6, 6, 18, 30]
        .map(
          x =>
            `<path d="M${100 + x * build} ${hipY - 10 * height} v${7 * height}" stroke="${shade(c, -0.32)}" stroke-width="1.6"/>`,
        )
        .join('');
  }
  if (parts.top === 9) {
    let z = '',
      z2 = '';
    for (let x = 100 - sx + 4; x < 100 + sx - 8; x += 9) {
      z += `L${x + 4.5} ${shoulderY + 14 * height} L${x + 9} ${shoulderY + 8 * height} `;
    }
    for (let x = 100 - wx + 4; x < 100 + wx - 8; x += 9) {
      z2 += `L${x + 4.5} ${hipY - 13 * height} L${x + 9} ${hipY - 7 * height} `;
    }
    deco = `<path d="M${100 - sx + 4} ${shoulderY + 8 * height} ${z}" stroke="${sleeveColor}" stroke-width="3" fill="none"/><path d="M${100 - wx + 4} ${hipY - 7 * height} ${z2}" stroke="${sleeveColor}" stroke-width="3" fill="none"/><path d="M100 ${shoulderY + 18 * height} L${100 - 17 * build} ${shoulderY + 56 * height} H${100 + 17 * build}Z" fill="#2DBE8C"/><rect x="${100 - 3 * build}" y="${shoulderY + 56 * height}" width="${6 * build}" height="${6 * height}" fill="#8B5A3C"/>${spark(100, shoulderY + 18 * height, 6, '#FFC93C')}<circle cx="${100 - 6 * build}" cy="${shoulderY + 38 * height}" r="2.6" fill="#FF4F8B"/><circle cx="${100 + 7 * build}" cy="${shoulderY + 46 * height}" r="2.6" fill="#FFC93C"/><circle cx="${100 - 9 * build}" cy="${shoulderY + 51 * height}" r="2.6" fill="#3D7BFF"/><circle cx="${100 + 3 * build}" cy="${shoulderY + 30 * height}" r="2.2" fill="#fff"/>`;
  }
  if (parts.top === 10) {
    deco =
      `<path d="M${100 - 12 * build} ${shoulderY - 2} L100 ${shoulderY + 12 * height} L${100 + 12 * build} ${shoulderY - 2}" fill="${sleeveColor}"/><path d="M100 ${shoulderY + 12 * height} V${hipY}" stroke="${darkColor}" stroke-width="2"/>` +
      [24, 42, 60]
        .map(y => `<circle cx="${100 + 5 * build}" cy="${shoulderY + y * height}" r="2.4" fill="#fff"/>`)
        .join('') +
      [
        [-26, 22],
        [-14, 50],
        [22, 34],
        [-28, 64],
        [26, 62],
        [-10, 30],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${100 + x * build}" cy="${shoulderY + y * height}" r="3.2" fill="${sleeveColor}" opacity=".85"/>`,
        )
        .join('');
  }
  if (parts.top === 11) {
    deco =
      `<path d="M${100 - 14 * build} ${shoulderY - 3} L100 ${shoulderY + 16 * height} L${100 + 14 * build} ${shoulderY - 3}Z" fill="${ac}"/><path d="M${100 - 6 * build} ${shoulderY + 16 * height} V${hipY - 8} M${100 + 18 * build} ${shoulderY + 6 * height} V${hipY - 8}" stroke="#E3E6EE" stroke-width="1.6"/>` +
      [24, 40, 56]
        .map(
          y =>
            `<circle cx="${100 - 14 * build}" cy="${shoulderY + y * height}" r="2.6" fill="#2F3D63"/><circle cx="${100 + 8 * build}" cy="${shoulderY + y * height}" r="2.6" fill="#2F3D63"/>`,
        )
        .join('');
  }
  if (parts.top === 12) {
    deco =
      [20, 40, 60]
        .map(
          y =>
            `<path d="M${100 - sx + 3} ${shoulderY + y * height} Q100 ${shoulderY + (y + 5) * height} ${100 + sx - 3} ${shoulderY + y * height}" stroke="${darkColor}" stroke-width="2.6" fill="none"/>`,
        )
        .join('') +
      `<path d="M100 ${shoulderY + 4} V${hipY}" stroke="${shade(c, -0.35)}" stroke-width="2.4"/><rect x="${100 - 16 * build}" y="${shoulderY - 12}" width="${32 * build}" height="16" rx="7" fill="${c}"/><rect x="${100 - 16 * build}" y="${shoulderY - 12}" width="${32 * build}" height="16" rx="7" fill="#fff" opacity=".12"/><circle cx="100" cy="${shoulderY + 14 * height}" r="2.4" fill="#C9CED8"/>`;
  }
  if (parts.top === 13) {
    deco = `<path d="M${100 - 15 * build} ${shoulderY - 2} L100 ${shoulderY + 52 * height} L${100 + 15 * build} ${shoulderY - 2}Z" fill="#fff"/><path d="M${100 - 15 * build} ${shoulderY - 2} L${100 - 4 * build} ${shoulderY + 40 * height} M${100 + 15 * build} ${shoulderY - 2} L${100 + 4 * build} ${shoulderY + 40 * height}" stroke="#16181F" stroke-width="3"/><circle cx="100" cy="${shoulderY + 24 * height}" r="1.8" fill="#16181F"/><circle cx="100" cy="${shoulderY + 36 * height}" r="1.8" fill="#16181F"/><path d="M${100 - 11 * build} ${shoulderY + 1} L${100 - 11 * build} ${shoulderY + 11} L100 ${shoulderY + 6} Z M${100 + 11 * build} ${shoulderY + 1} L${100 + 11 * build} ${shoulderY + 11} L100 ${shoulderY + 6}Z" fill="${ac}"/><circle cx="100" cy="${shoulderY + 6}" r="2.8" fill="${shade(ac, -0.25)}"/><path d="M${100 + 18 * build} ${shoulderY + 22 * height} l${5 * build} -5 l${4 * build} 5Z" fill="${ac}"/><circle cx="${100 - 3 * build}" cy="${shoulderY + 60 * height}" r="2.2" fill="#3A3F4D"/>`;
  }
  if (parts.top === 14) {
    deco =
      `<path d="M${100 - sx + 6} ${shoulderY + 6} Q${100 - 15 * build} ${shoulderY + 16 * height} 100 ${shoulderY + 8 * height} Q${100 + 15 * build} ${shoulderY + 16 * height} ${100 + sx - 6} ${shoulderY + 6}" stroke="${sleeveColor}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="${100 - wx + 2}" y="${shoulderY + 50 * height}" width="${2 * wx - 4}" height="${7 * height}" rx="3" fill="${sleeveColor}"/><circle cx="100" cy="${shoulderY + 53.5 * height}" r="4" fill="${sleeveColor}"/><circle cx="${100 - sx + 6}" cy="${shoulderY + 6}" r="${11 * build}" fill="${tg}"/><circle cx="${100 + sx - 6}" cy="${shoulderY + 6}" r="${11 * build}" fill="${tg}"/>` +
      [
        [-14, 30, 4],
        [16, 24, 3.4],
        [2, 40, 3],
        [-24, 86, 4],
        [22, 92, 4],
        [0, 100, 3.4],
        [-34, 104, 3],
      ]
        .map(([x, y, r]) => spark(100 + x * build, shoulderY + y * height, r, '#fff'))
        .join('');
  }
  if (parts.top === 15) {
    cape = `<path d="M${100 - sx + 6} ${shoulderY + 2} L${100 - sx - 20 * build} ${hipY + 42 * height} Q100 ${hipY + 50 * height} ${100 + sx + 20 * build} ${hipY + 42 * height} L${100 + sx - 6} ${shoulderY + 2}Z" fill="${sleeveColor}"/><path d="M${100 - sx + 6} ${shoulderY + 2} L${100 - sx - 20 * build} ${hipY + 42 * height} Q100 ${hipY + 50 * height} ${100 + sx + 20 * build} ${hipY + 42 * height}" stroke="${shade(sleeveColor, -0.25)}" stroke-width="2" fill="none"/>`;
    deco = `<circle cx="100" cy="${shoulderY + 30 * height}" r="${15 * build}" fill="#FFC93C"/>${spark(100, shoulderY + 30 * height, 11 * build, sleeveColor)}<rect x="${100 - wx + 2}" y="${hipY - 15 * height}" width="${2 * wx - 4}" height="${8 * height}" fill="#FFC93C"/><rect x="${100 - 6 * build}" y="${hipY - 16 * height}" width="${12 * build}" height="${10 * height}" rx="2" fill="${shade('#FFC93C', -0.2)}"/><path d="M${100 - sx + 6} ${shoulderY + 2} L${100 - sx + 14} ${shoulderY + 12} M${100 + sx - 6} ${shoulderY + 2} L${100 + sx - 14} ${shoulderY + 12}" stroke="${sleeveColor}" stroke-width="6" stroke-linecap="round"/>`;
  }
  const sg = gradientFill('shoe', shoe),
    shoes = [-1, 1].map(s => shoeArt(parts, s, build, footY, shoe, sg)).join('');
  const leg = (x, fill, y0, y1) =>
    `<rect x="${x}" y="${y0}" width="${21 * build}" height="${y1 - y0}" rx="${9 * build}" fill="${fill}"/>`;
  let legs;
  const bot = dress ? 2 : parts.bot,
    bottomColor = dress ? tg : gradientFill('pants', pendingChange);
  const lx1 = 100 - 22 * build,
    lx2 = 100 + 1 * build;
  const hips = `<rect x="${100 - wx + 2}" y="${hipY - 12}" width="${2 * wx - 4}" height="${22 * height}" rx="${10 * build}" fill="${bottomColor}"/>`;
  if (bot === 0) legs = leg(lx1, bottomColor, hipY - 8, footY) + leg(lx2, bottomColor, hipY - 8, footY) + hips;
  else
    legs =
      leg(lx1, sk, hipY - 8, footY) +
      leg(lx2, sk, hipY - 8, footY) +
      (bot === 1
        ? leg(lx1 - 1, bottomColor, hipY - 8, hipY + 24 * height) +
          leg(lx2 + 1, bottomColor, hipY - 8, hipY + 24 * height) +
          hips
        : `<path d="M${100 - wx} ${hipY - 10} L${100 + wx} ${hipY - 10} L${100 + wx + 12} ${hipY + (dress ? 28 : 21) * height} Q100 ${hipY + (dress ? 34 : 27) * height} ${100 - wx - 12} ${hipY + (dress ? 28 : 21) * height}Z" fill="${bottomColor}"/>`);
  const over = mood === 'pout' || mood === 'smug';
  const neck = `<rect x="89" y="${shoulderY - 16}" width="22" height="20" rx="8" fill="${shade(skin, -0.1)}"/>`;
  return {
    svg: `<ellipse cx="100" cy="${footY + 8}" rx="${46 * build}" ry="7" fill="#000" opacity=".12"/>${cape}${legs}${shoes}${neck}${over ? torso + deco + arms : arms + torso + deco}`,
    H: footY + (parts.shs === 7 ? 22 : 18),
  };
}

/*
 * head and shoulders for round avatars: the whole head, hat and chin always inside the circle
 * (fixes faces cut off in games)
 */
function bust(p, mood) {
  const ac = p.tcx || CLOTH[p.tc],
    c = FIXED_TOP_COLORS[p.top] || ac,
    top = p.top === 4 ? CLOTH[p.tc2] : c,
    skin = SKIN[p.skin],
    sx = 40;
  const sh = `<path d="M${100 - sx - 22} 232 Q${100 - sx - 22} 190 ${100 - sx + 6} 186 L${100 + sx - 6} 186 Q${100 + sx + 22} 190 ${100 + sx + 22} 232Z" fill="${gradientFill('cloth', top)}"/>`;
  const coll =
    collarArt(p, c, ac) ||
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
const BUST_VIEW = '18 26 164 164',
  HAT_TOPS = { 10: 14, 11: 0, 12: -14, 13: 2, 14: 18, 17: -4, 18: 4, 19: 10 };
function bustView(p) {
  const y = HAT_TOPS[p.hat];
  if (y == null) return BUST_VIEW;
  const z = 190 - y;
  return `${100 - z / 2} ${y} ${z} ${z}`;
}

function collarArt(p, c, ac) {
  const t = p.top,
    sleeveColor = CLOTH[p.tc2];
  if (t === 13)
    return `<path d="M86 186 L100 214 L114 186Z" fill="#fff"/><path d="M86 186 L96 210 M114 186 L104 210" stroke="#16181F" stroke-width="2.4"/><path d="M89 186 L89 196 L100 191Z M111 186 L111 196 L100 191Z" fill="${ac}"/><circle cx="100" cy="191" r="2.6" fill="${shade(ac, -0.25)}"/>`;
  if (t === 11)
    return `<path d="M86 185 L100 203 L114 185Z" fill="${ac}"/><circle cx="84" cy="206" r="2.6" fill="#2F3D63"/><circle cx="116" cy="206" r="2.6" fill="#2F3D63"/>`;
  if (t === 14)
    return `<path d="M70 192 Q86 204 100 196 Q114 204 130 192" stroke="${sleeveColor}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M84 214 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2Z M118 210 l1 2.6 2.6 1 -2.6 1 -1 2.6 -1 -2.6 -2.6 -1 2.6 -1Z" fill="#fff"/>`;
  if (t === 15)
    return `<path d="M64 190 L74 200 M136 190 L126 200" stroke="${sleeveColor}" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="216" r="11" fill="#FFC93C"/>`;
  if (t === 12)
    return `<rect x="84" y="176" width="32" height="16" rx="7" fill="${c}"/><path d="M100 192 V232" stroke="${shade(c, -0.35)}" stroke-width="2.4"/><path d="M70 210 Q100 216 130 210" stroke="${shade(c, -0.18)}" stroke-width="2.4" fill="none"/>`;
  if (t === 8)
    return `<path d="M85 186 Q100 199 115 186" stroke="${shade(c, -0.18)}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="62" y="212" width="76" height="14" fill="${sleeveColor}"/><path d="M80 219h8M82 215l4 8M86 215l-4 8M112 219h8M114 215l4 8M118 215l-4 8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
  if (t === 9)
    return `<path d="M87 186 Q100 197 113 186" stroke="${shade(c, -0.18)}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M100 202 L88 228 H112Z" fill="#2DBE8C"/><circle cx="100" cy="201" r="4" fill="#FFC93C"/><circle cx="96" cy="216" r="2.2" fill="#FF4F8B"/><circle cx="104" cy="222" r="2.2" fill="#fff"/>`;
  if (t === 10)
    return `<path d="M88 185 L100 197 L112 185" fill="${sleeveColor}"/><circle cx="104" cy="210" r="2.2" fill="#fff"/><circle cx="76" cy="214" r="3" fill="${sleeveColor}" opacity=".85"/><circle cx="124" cy="204" r="3" fill="${sleeveColor}" opacity=".85"/>`;
  return '';
}
function svgWrap(vb, inner, attrs) {
  let body = gradientDefs() + inner;
  const h = gradientHash(vb + body);
  body = body.split('GQZ_').join('g' + h.toString(36) + '_');
  attrs = attrs.replace('--chd:@', `--chd:-${((h % 9) * 0.61).toFixed(2)}s`);
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${attrs}>${body}</svg>`;
}
function svgFull(p, mood, pose) {
  const s = fullFigureSvg(p, mood, pose);
  try {
    return window.C3D ? C3D.swap(s, p, pose || mood, 'full') : s;
  } catch (_) {
    return s;
  }
}
function fullFigureSvg(p, mood, pose) {
  beginGradients();
  const bd = body(p, pose || mood);
  const pm = pose || mood,
    top = Math.min(
      pm === 'cheer' || pm === 'shocked' || pm === 'cry' ? -6 : 0,
      HAT_TOPS[p.hat] == null ? 0 : HAT_TOPS[p.hat] - 4,
    );
  const inner = `<g class="chall"><g class="chhd">${head(p, mood, 'back')}</g>${bd.svg}<g class="chhd">${head(p, mood, 'front')}</g></g>`;
  return svgWrap(
    `0 ${top} 200 ${bd.H - top}`,
    inner,
    `role="img" aria-label="Character, ${mood}" data-ch="live" data-chm="${pm || 'happy'}" style="--chd:@"`,
  );
}
function svgHead(p, mood, vb = '14 2 172 194') {
  beginGradients();
  const inner = head(p, mood || '');
  return svgWrap(vb, inner, 'aria-hidden="true"');
}
/*
 * game circles: the finished bust is drawn once into an image and reused (2 DOM nodes per avatar
 * instead of ~60, same picture)
 */
const bustPictures = new Map();
function withoutDoubleAttributes(s) {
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
function bustPictureSvg(p, mood) {
  const s = withoutDoubleAttributes(svgBust(p, mood)),
    c3m = /\sdata-c3([kw])="([^"]+)"/.exec(s.slice(0, s.indexOf('>'))),
    c3k = c3m && c3m[2];
  /* a finished 3D picture goes in as it is: a picture inside a picture file can come out empty */
  const ready = /^<svg\b[^>]*\sdata-c3="1"[^>]*><image href="(data:image\/[^"]+)"/.exec(s);
  let u = ready ? ready[1] : bustPictures.get(s);
  if (!u) {
    try {
      u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
    } catch (_) {
      u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    }
    if (bustPictures.size > 400) bustPictures.clear();
    bustPictures.set(s, u);
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ch="img"${c3k ? ` data-c3${c3m[1]}="${c3k}"` : ''}><image href="${u}" width="100" height="100"/></svg>`;
}
function svgBust(p, mood) {
  const s = bustSvg(p, mood);
  try {
    return window.C3D ? C3D.swap(s, p, mood, 'bust') : s;
  } catch (_) {
    return s;
  }
}
function bustSvg(p, mood) {
  beginGradients();
  const inner = bust(p, mood || '');
  return svgWrap(bustView(p), inner, `aria-hidden="true" data-ch="bust" style="--chd:@"`);
}

const SLIDER_LABELS = {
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
    for (const part of t.parts) if (part.sl) for (const q of part.sl) if (q[0] === k) return q;
  return null;
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', event => {
    const element = event.target.closest && event.target.closest('#chx [data-chstep]');
    if (!element || element.disabled) return;
    const q = stepDef(element.dataset.chstep);
    if (!q || !E.d) return;
    const [k, , a, mx, s] = q,
      st = Math.max(s, (mx - a) / 12);
    let v = +E.d[k] + +element.dataset.d * st;
    v = Math.round(v / s) * s;
    v = +Math.min(mx, Math.max(a, v)).toFixed(3);
    setv(k, v);
    playSound('tap');
  });
  const style = document.createElement('style');
  style.id = 'gn-mii-ed';
  style.textContent = `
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
    /* small signs of life: breathe, blink, head tilt; hop on a win, slump when sad. Only where a character is the point of the screen (maker, result card, splash, TV); game circles are still pictures. */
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
  (document.head || document.documentElement).appendChild(style);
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
      T('hb', 'Length and shape', HAIR_BACK_NAMES, { hairOnly: 1 }),
      T('hf', 'Bangs', HAIR_FRONT_NAMES, { hairOnly: 1 }),
      { sw: 'hc', n: 'Color', cols: HAIR_COLORS },
      { sw: 'streak', n: 'Streak', cols: STREAK },
      { tog: [['flip', 'Flip part']] },
      T('hacc', 'Hair accessory', HAIR_CLIP_NAMES, { none: 0 }),
      { sw: 'haccc', n: 'Accessory color', cols: HAIR_CLIP_COLORS },
    ],
  },
  face: {
    n: 'Face',
    parts: [
      T('face', 'Shape', FACE_NAMES, { bald: 1 }),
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
      { sw: 'blc', n: 'Blush color', cols: BLUSH_COLORS },
      T('paint', 'Face paint', PAINT_NAMES, { none: 0, zoomCheek: 1 }),
    ],
  },
  eyes: {
    n: 'Eyes',
    parts: [
      T('eye', 'Style', EYE_NAMES, { zoom: 1 }),
      { sw: 'ec', n: 'Color', cols: EYE_COLORS },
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
      T('brow', 'Style', BROW_NAMES, { zoom: 1 }),
      { sw: 'bc', n: 'Color', cols: [null, ...HAIR_COLORS], off: 1 },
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
      T('nose', 'Style', NOSE_NAMES, { zoom: 1, none: 3 }),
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
      T('mouth', 'Style', MOUTH_NAMES, { zoom: 1 }),
      { sw: 'lc', n: 'Lip color', cols: LIP_COLORS },
      {
        sl: [
          ['ms', 'Size', 0.7, 1.4, 0.01],
          ['my', 'Height', -10, 10, 1],
          ['mw', 'Width', 0.7, 1.4, 0.01],
        ],
      },
      T('fh', 'Facial hair', FACIAL_HAIR_NAMES, { none: 0 }),
    ],
  },
  extras: {
    n: 'Glasses',
    parts: [
      T('gl', 'Glasses', GLASSES_NAMES, { zoom: 1, none: 0 }),
      { sw: 'gc', n: 'Frame color', cols: GLASSES_COLORS },
      {
        sl: [
          ['gs', 'Size', 0.8, 1.25, 0.01],
          ['gy', 'Up / down', -6, 6, 1],
        ],
      },
      T('ear', 'Earrings', EARRING_NAMES, { none: 0 }),
    ],
  },
  outfit: {
    n: 'Outfit',
    parts: [
      { chips: 'top', n: 'Top', opts: TOP_NAMES },
      { sw: 'tc', n: 'Main color', cols: CLOTH },
      { sw: 'tc2', n: 'Second color', cols: CLOTH },
      { chips: 'bot', n: 'Bottoms', opts: BOTTOM_NAMES },
      { sw: 'pc', n: 'Bottoms color', cols: PANTS },
      { chips: 'shs', n: 'Shoe style', opts: SHOE_NAMES },
      { sw: 'shoe', n: 'Shoe color', cols: CLOTH },
      {
        sl: [
          ['h', 'Height', 0.85, 1.15, 0.01],
          ['b', 'Build', 0.8, 1.25, 0.01],
        ],
      },
    ],
  },
  hat: { n: 'Hat', parts: [T('hat', 'Hat', HAT_NAMES, { none: 0 }), { sw: 'hatc', n: 'Color', cols: CLOTH }] },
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

function tileView(part, preview) {
  if (part.zoom) return `${100 - preview.eg - 28} ${70 + preview.ey} ${2 * preview.eg + 56} ${112}`;
  if (part.zoomCheek) return '60 110 100 70';
  if (part.k === 'hb') return '-4 -6 208 260';
  return '14 2 172 194';
}
