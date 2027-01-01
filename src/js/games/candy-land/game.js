/* smooth winding paths (shared by Sweet Trail and The Game of Life) */
function curvePath(path) {
  let d = `M${path[0][0]} ${path[0][1]}`;
  const segs = [];
  for (let i = 0; i < path.length - 1; i++) {
    const p0 = path[i - 1] || path[i],
      p1 = path[i],
      p2 = path[i + 1],
      p3 = path[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
    segs.push([p1, c1, c2, p2]);
  }
  const pts = [],
    len = [0];
  const bz = (s, t) => {
    const u = 1 - t;
    return [0, 1].map(
      k => u * u * u * s[0][k] + 3 * u * u * t * s[1][k] + 3 * u * t * t * s[2][k] + t * t * t * s[3][k],
    );
  };
  segs.forEach((s, i) => {
    for (let j = i ? 1 : 0; j <= 40; j++) pts.push(bz(s, j / 40));
  });
  for (let i = 1; i < pts.length; i++)
    len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const L = len[len.length - 1];
  const at = s => {
    s = Math.max(0, Math.min(L, s));
    let lo = 0,
      hi = len.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (len[m] < s) lo = m;
      else hi = m;
    }
    const f = (s - len[lo]) / (len[hi] - len[lo] || 1),
      a = pts[lo],
      b = pts[hi];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  return { d, L, at, pts };
}

/* CANDY LAND (real rules: 134 squares, 66-card deck, picture cards, licorice, Rainbow Trail + Gumdrop Pass) */
const CANDY_SQUARE_COLORS = ['#E8333C', '#8E4CC9', '#F7C52A', '#2F7FDB', '#F48A1F', '#2EA94E'],
  CANDY_NAME = ['Red', 'Purple', 'Yellow', 'Blue', 'Orange', 'Green'];
const CANDY_DARK = ['#A81E25', '#5E2E8C', '#B88C0C', '#1C559E', '#B5600C', '#1C7535'];
const CANDY_SQUARES = 134,
  CANDY_WIDTH = 360,
  CANDY_ROWS = { classic: [466, 396, 326, 256, 186, 116], modern: [398, 340, 282, 224, 166, 108] };
let CANDY_HEIGHT = 500;
/* pink picture squares, licorice squares, shortcuts (entry square -> exit square, exact landing) */
const CANDY_PICTURE = {
  9: ['tree', 'Gingerbread Plum Tree'],
  20: ['mint', 'Peppermint Forest'],
  42: ['gum', 'Gumdrop Mountains'],
  69: ['nut', 'Peanut Brittle House'],
  92: ['lolly', 'Lollipop Woods'],
  102: ['ice', 'Ice Cream Sea'],
};
const CANDY_PICK = Object.keys(CANDY_PICTURE).map(Number);
const CANDY_LICORICE = [48, 86, 121];
const CANDY_SHORT = { 4: [58, 'Rainbow Trail'], 34: [44, 'Gumdrop Pass'] };
const CANDY_PAWN = [
  ['#E23B3B', 'Red'],
  ['#2F7FDB', 'Blue'],
  ['#2EA94E', 'Green'],
  ['#F2B71C', 'Yellow'],
  ['#FF6FB5', 'Pink'],
];
/* colors cycle red, purple, yellow, blue, orange, green over the non-picture squares; the last square is rainbow */
const CANDY_COLORS = (() => {
  const c = [];
  let k = 0;
  for (let i = 0; i < CANDY_SQUARES; i++) {
    if (CANDY_PICTURE[i]) {
      c.push(-1);
      continue;
    }
    c.push(k % 6);
    k++;
  }
  return c;
})();
/* winding path: six rows joined by U-turns, then up to the castle */
const makeCandyPath = rows => {
  const left = 52,
    rightNow = 316,
    rad = (rows[0] - rows[1]) / 2,
    pts = [];
  const line = (x0, x1, y) => {
    const n = Math.ceil(Math.abs(x1 - x0) / 1.5);
    for (let j = pts.length ? 1 : 0; j <= n; j++) {
      const x = x0 + ((x1 - x0) * j) / n;
      pts.push([x, y + Math.sin(x / 38) * 3]);
    }
  };
  const turn = (y, right) => {
    const cx = right ? rightNow : left,
      cy = y - rad;
    for (let j = 1; j <= 72; j++) {
      const t = Math.PI / 2 + ((right ? -1 : 1) * Math.PI * j) / 72;
      pts.push([cx + 31.3 * Math.cos(t), cy + rad * Math.sin(t) + Math.sin(cx / 38) * 3]);
    }
  };
  line(left - 18, rightNow, rows[0]);
  turn(rows[0], 1);
  line(rightNow, left, rows[1]);
  turn(rows[1], 0);
  line(left, rightNow, rows[2]);
  turn(rows[2], 1);
  line(rightNow, left, rows[3]);
  turn(rows[3], 0);
  line(left, rightNow, rows[4]);
  turn(rows[4], 1);
  line(rightNow, left + 30, rows[5]);
  for (let j = 1; j <= 24; j++) {
    const t = j / 24;
    pts.push([left + 30 - 34 * t, rows[5] - t * t * 44]);
  }
  const len = [0];
  for (let i = 1; i < pts.length; i++)
    len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const L = len[len.length - 1];
  const at = s => {
    s = Math.max(0, Math.min(L, s));
    let lo = 0,
      hi = len.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (len[m] < s) lo = m;
      else hi = m;
    }
    const f = (s - len[lo]) / (len[hi] - len[lo] || 1),
      a = pts[lo],
      b = pts[hi];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  return { L, at };
};
const CANDY_WAYPOINTS = [
  [24, 478],
  [80, 470],
  [140, 446],
  [200, 454],
  [258, 474],
  [318, 462],
  [346, 424],
  [330, 388],
  [284, 372],
  [246, 382],
  [214, 410],
  [178, 416],
  [150, 392],
  [140, 352],
  [110, 330],
  [66, 340],
  [38, 312],
  [48, 276],
  [92, 266],
  [138, 276],
  [176, 300],
  [222, 306],
  [268, 290],
  [310, 296],
  [342, 272],
  [344, 232],
  [322, 196],
  [282, 184],
  [240, 196],
  [196, 214],
  [150, 222],
  [106, 206],
  [72, 178],
  [66, 140],
  [92, 110],
  [140, 102],
  [190, 118],
  [236, 132],
  [284, 124],
  [322, 96],
  [326, 60],
  [290, 36],
  [240, 38],
  [196, 46],
  [158, 50],
];
const makeCandySpline = points => {
  const padded = [points[0], ...points, points[points.length - 1]],
    pts = [];
  const cr = (a, b, c, d, t) => {
    const t2 = t * t,
      t3 = t2 * t;
    return [0, 1].map(
      i =>
        0.5 *
        (2 * b[i] +
          (-a[i] + c[i]) * t +
          (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t2 +
          (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * t3),
    );
  };
  for (let i = 1; i < padded.length - 2; i++)
    for (let k = 0; k < 40; k++) pts.push(cr(padded[i - 1], padded[i], padded[i + 1], padded[i + 2], k / 40));
  pts.push(points[points.length - 1]);
  const len = [0];
  for (let i = 1; i < pts.length; i++)
    len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const L = len[len.length - 1];
  const at = s => {
    s = Math.max(0, Math.min(L, s));
    let lo = 0,
      hi = len.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (len[m] < s) lo = m;
      else hi = m;
    }
    const f = (s - len[lo]) / (len[hi] - len[lo] || 1),
      a = pts[lo],
      b = pts[hi];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  return { L, at };
};
let CANDY_PATH,
  CANDY_STEP,
  CANDY_SQUARE,
  CANDY_START,
  CANDY_CASTLE,
  candyGeometryCache = '';
function candyGeometry(th) {
  if (candyGeometryCache === th) return;
  candyGeometryCache = th;
  const R = CANDY_ROWS[th];
  CANDY_HEIGHT = th === 'classic' ? 500 : 432;
  CANDY_PATH = th === 'classic' ? makeCandySpline(CANDY_WAYPOINTS) : makeCandyPath(R);
  CANDY_STEP = (CANDY_PATH.L - 16) / CANDY_SQUARES;
  CANDY_SQUARE = Array.from({ length: CANDY_SQUARES }, (_, i) => CANDY_PATH.at(16 + (i + 0.5) * CANDY_STEP));
  CANDY_START = th === 'classic' ? [16, 466] : [18, R[0]];
  CANDY_CASTLE = th === 'classic' ? [120, 78] : [40, 46];
}
candyGeometry('classic');
const candyPosition = i => (i == null || i < 0 ? CANDY_START : i >= CANDY_SQUARES ? CANDY_CASTLE : CANDY_SQUARE[i]);
const candyFixed = v => (+v).toFixed(1);
const splineControls = a => {
  if (candyGeometryCache === 'classic') return a === 4 ? [70, 372] : [192, 352];
  const [x0, y0] = CANDY_SQUARE[a],
    [x1, y1] = CANDY_SQUARE[CANDY_SHORT[a][0]];
  return a === 4 ? [(x0 + x1) / 2 - 34, (y0 + y1) / 2 - 4] : [(x0 + x1) / 2 + 6, (y0 + y1) / 2 - 14];
};
/* art */
function gingerbreadPawn(col, dark) {
  return `<svg class="cdl-gb" viewBox="0 0 40 46" aria-hidden="true"><ellipse cx="20" cy="43.5" rx="13" ry="2.6" fill="#000" opacity=".22"/><path d="M20 2.5a7.4 7.4 0 0 1 5.2 12.6c3.6.4 8.4 1 11 2.4 2.6 1.6 1.8 5-1.2 5.2l-7.6-.6 1.2 7.2 4.8 9.4c1.4 3-2.2 5.2-4.4 3L20 34.4l-9 7.3c-2.2 2.2-5.8 0-4.4-3l4.8-9.4 1.2-7.2-7.6.6c-3 -.2-3.8-3.6-1.2-5.2 2.6-1.4 7.4-2 11-2.4A7.4 7.4 0 0 1 20 2.5z" fill="${col}" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"/><path d="M14.6 6.6a7 7 0 0 1 6-3.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".55"/><circle cx="17.3" cy="9" r="1.2" fill="#2A1A10"/><circle cx="22.7" cy="9" r="1.2" fill="#2A1A10"/><path d="M17.2 12.2q2.8 2 5.6 0" stroke="#2A1A10" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="20" cy="20.4" r="1.3" fill="#fff"/><circle cx="20" cy="25" r="1.3" fill="#fff"/><path d="M7 18.6q1.2 1.4 2.4 0M30.6 18.6q1.2 1.4 2.4 0M11.2 36.4q1.4 1.4 2.8 0M26 36.4q1.4 1.4 2.8 0" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`;
}
const CANDY_ICON = {
  tree: `<path d="M-1.2 9h2.4V1h-2.4z" fill="#8A5A2E"/><circle cy="-2" r="7.4" fill="#5DBB4A"/><circle cx="-3.6" cy="-3" r="1.7" fill="#8E4CC9"/><circle cx="2.8" cy="-4.4" r="1.7" fill="#8E4CC9"/><circle cx="1.2" cy="1.2" r="1.7" fill="#8E4CC9"/><path d="M-4 6h8" stroke="#D99A55" stroke-width="2.2" stroke-linecap="round"/>`,
  mint: `<path d="M-3 9V-3a4 4 0 0 1 8 0" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-3 9V-3a4 4 0 0 1 8 0" stroke="#E8333C" stroke-width="3.2" fill="none" stroke-dasharray="2 2" stroke-linecap="butt"/>`,
  gum: `<path d="M-9 8a5 6 0 0 1 9-7a5 6 0 0 1 9 7z" fill="#2EA94E"/><path d="M-6 8a4 7 0 0 1 6-11a4 7 0 0 1 6 11z" fill="#E8333C"/><circle cx="-1.6" cy="-1" r="1.2" fill="#fff" opacity=".7"/>`,
  nut: `<path d="M-8 9V0h16v9z" fill="#E2A24C"/><path d="M-10 1L0-8l10 9z" fill="#B5651D"/><rect x="-2" y="3" width="4" height="6" rx="1" fill="#8A3B12"/><circle cx="-5" cy="4" r="1" fill="#8A3B12"/><circle cx="5" cy="4" r="1" fill="#8A3B12"/>`,
  lolly: `<path d="M0 0v9" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cy="-3" r="6.6" fill="#FF5FA2"/><path d="M0-3m-4.4 0a4.4 4.4 0 0 1 8.8 0a2.9 2.9 0 0 1-5.8 0a1.4 1.4 0 0 1 2.8 0" stroke="#fff" stroke-width="1.3" fill="none"/>`,
  ice: `<path d="M-4 1l4 9 4-9z" fill="#E2A24C"/><circle cx="-2.4" cy="-1" r="3.6" fill="#FFC2D9"/><circle cx="2.4" cy="-1.4" r="3.4" fill="#BFE8FF"/><circle cy="-5" r="3.4" fill="#FFF4DE"/><circle cx="1" cy="-8.6" r="1.3" fill="#E8333C"/>`,
};
let CANDY_ART = {};
function candyArt() {
  if (CANDY_ART[candyTheme]) return CANDY_ART[candyTheme];
  const MOD = candyTheme === 'modern';
  const W = CANDY_WIDTH,
    H = CANDY_HEIGHT,
    pointAt = CANDY_PATH.at,
    S = CANDY_STEP,
    o = 16;
  const nrm = a => [-Math.sin(a), Math.cos(a)];
  const ang = s => {
    const [x0, y0] = pointAt(s - 1.4),
      [x1, y1] = pointAt(s + 1.4);
    return Math.atan2(y1 - y0, x1 - x0);
  };
  const quad = (s0, s1, h) => {
    const list = [],
      items = [];
    for (let j = 0; j <= 6; j++) {
      const ss = o + s0 + ((s1 - s0) * j) / 6,
        [x, y] = pointAt(ss),
        [nx, ny] = nrm(ang(ss));
      list.push([x + nx * h, y + ny * h]);
      items.push([x - nx * h, y - ny * h]);
    }
    return (
      'M' +
      list
        .concat(items.reverse())
        .map(p => candyFixed(p[0]) + ' ' + candyFixed(p[1]))
        .join('L') +
      'Z'
    );
  };
  let d = `<defs><linearGradient id="cdl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3F1"/><stop offset=".35" stop-color="#D9F5D2"/><stop offset="1" stop-color="#A8E59A"/></linearGradient>
    <filter id="cdl-sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.6" flood-color="#3A2A10" flood-opacity=".28"/></filter>
    <linearGradient id="cdl-gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient><pattern id="cdl-brit" width="7" height="5" patternUnits="userSpaceOnUse"><ellipse cx="2" cy="2" rx="1.4" ry=".9" fill="#B5751D" opacity=".55"/><ellipse cx="5.4" cy="4" rx="1.1" ry=".7" fill="#B5751D" opacity=".45"/></pattern><linearGradient id="cdl-rb" x1="0" y1="0" x2="1" y2="0">${CANDY_SQUARE_COLORS.map((c, i) => `<stop offset="${(i / 5).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
  /* landscape: soft hills, sprinkles, a candy river */
  let bg = `<rect width="${W}" height="${H}" rx="14" fill="url(#cdl-sky)"/>${
    MOD
      ? ''
      : (() => {
          let art = '';
          [
            [70, '#F3D9F0', 0.9, 26, 90],
            [150, '#CDEFC2', 1, 30, 70],
            [230, '#BCE7AE', 1, 34, 95],
            [320, '#ADE09C', 1, 30, 80],
            [410, '#9ED88C', 1, 36, 100],
            [480, '#93D27F', 1, 30, 85],
          ].forEach(([y, c, a, amp, wl], k) => {
            let d = `M0 ${H}L0 ${y}`;
            for (let x = 0; x <= W; x += 6)
              d += `L${x} ${(y + Math.sin(x / wl + k * 1.7) * amp * 0.35 + Math.sin(x / (wl * 0.43) + k) * amp * 0.15).toFixed(1)}`;
            d += `L${W} ${H}Z`;
            art += `<path d="${d}" fill="${c}" opacity="${a}"/>`;
          });
          [
            [22, 300, '#8E4CC9'],
            [340, 200, '#FF8DC1'],
            [12, 410, '#2EA94E'],
            [346, 320, '#8E4CC9'],
            [210, 8, '#FF8DC1'],
          ].forEach(([x, y, c]) => {
            art += `<g transform="translate(${x},${y})" opacity=".55"><path d="M-.8 8h1.6V2h-1.6z" fill="#8A5A2E"/><circle cy="0" r="5.4" fill="${c}"/><circle cx="-1.8" cy="-1.8" r="1.8" fill="#fff" opacity=".35"/></g>`;
          });
          return art;
        })()
  }`;
  (MOD
    ? [
        [60, 430, 120, 40, '#93D884'],
        [250, 438, 150, 44, '#8BD27A'],
        [320, 250, 70, 30, '#A6E296'],
        [30, 190, 60, 26, '#A6E296'],
        [190, 312, 90, 18, '#B5E8A6'],
        [150, 140, 110, 20, '#B5E8A6'],
      ]
    : [
        [60, 452, 80, 40, '#A6E296'],
        [280, 430, 70, 34, '#9CDB8C'],
        [290, 250, 70, 34, '#A6E296'],
        [180, 160, 120, 40, '#B5E8A6'],
        [290, 340, 64, 28, '#A6E296'],
        [200, 270, 60, 20, '#9CDB8C'],
        [260, 90, 70, 26, '#A6E296'],
        [80, 60, 90, 46, '#E8F7DD'],
      ]
  ).forEach(
    ([x, y, rx, ry, c]) =>
      (bg += `<ellipse cx="${x}" cy="${MOD ? y : candyMapY(y)}" rx="${rx}" ry="${ry}" fill="${c}"/>`),
  );
  let seed = 7;
  const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < (MOD ? 70 : 0); i++) {
    const x = 10 + random() * (W - 20),
      y = 40 + random() * (H - 60),
      c = ['#FF5FA2', '#FFFFFF', '#F7C52A', '#8E4CC9', '#2F7FDB'][i % 5];
    bg += `<rect x="${candyFixed(x)}" y="${candyFixed(y)}" width="3.6" height="1.2" rx=".6" fill="${c}" opacity=".55" transform="rotate(${Math.round(random() * 180)} ${candyFixed(x)} ${candyFixed(y)})"/>`;
  }
  const scenery = MOD
    ? candySceneryModern()
    : (() => {
        candyHeightMap = y => y;
        try {
          return candySceneryClassic();
        } finally {
          candyHeightMap = null;
        }
      })();
  /* shortcuts: a rainbow bridge and gumdrop stepping stones */
  const sc = (a, b) => {
    const [x0, y0] = CANDY_SQUARE[a],
      [x1, y1] = CANDY_SQUARE[b];
    return [x0, y0, x1, y1];
  };
  let cut = '';
  {
    const [x0, y0, x1, y1] = sc(4, 58),
      [cx, cy] = splineControls(4);
    const P = `M${candyFixed(x0)} ${candyFixed(y0)}Q${candyFixed(cx)} ${candyFixed(cy)} ${candyFixed(x1)} ${candyFixed(y1)}`;
    cut += `<path d="${P}" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" filter="url(#cdl-sh)"/>${CANDY_SQUARE_COLORS.map((c, i) => `<path d="${P}" stroke="${c}" stroke-width="2.1" fill="none" transform="translate(${(i - 2.5) * 1.9},${(i - 2.5) * 0.6})" stroke-linecap="round"/>`).join('')}`;
  }
  {
    const [x0, y0, x1, y1] = sc(34, 44);
    const [cx, cy] = splineControls(34);
    for (let j = 1; j < 8; j++) {
      const t = j / 8,
        x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
        y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      cut += MOD
        ? `<circle cx="${candyFixed(x)}" cy="${candyFixed(y)}" r="5" fill="${['#FFB3D9', '#A9D8FF', '#D3B8FF'][j % 3]}" stroke="#fff" stroke-width=".8" filter="url(#cdl-sh)"/><circle cx="${candyFixed(x - 1.6)}" cy="${candyFixed(y - 1.6)}" r="1.4" fill="#fff" opacity=".6"/>`
        : `<path d="M${candyFixed(x - 5.5)} ${candyFixed(y + 4)}a5.5 6.4 0 0 1 11 0z" fill="${CANDY_SQUARE_COLORS[j % 6]}" stroke="#fff" stroke-width=".8" filter="url(#cdl-sh)"/>`;
    }
  }
  /* track: white candy border, then each colored square */
  let track = `<path d="${(() => {
    let p = '';
    for (let s = 0; s <= CANDY_PATH.L; s += 1.5) {
      const [x, y] = pointAt(s);
      p += (p ? 'L' : 'M') + candyFixed(x) + ' ' + candyFixed(y);
    }
    return p;
  })()}" stroke="#fff" stroke-width="${MOD ? 21 : 24}" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#cdl-sh)"/>`;
  {
    let bd = '';
    for (let ss = o + 2; ss < CANDY_PATH.L - 2; ss += 3.6) {
      const [x, y] = pointAt(ss),
        [nx, ny] = nrm(ang(ss));
      bd += `<circle cx="${candyFixed(x + nx * (MOD ? 9.6 : 11.1))}" cy="${candyFixed(y + ny * (MOD ? 9.6 : 11.1))}" r="1.25"/><circle cx="${candyFixed(x - nx * (MOD ? 9.6 : 11.1))}" cy="${candyFixed(y - ny * (MOD ? 9.6 : 11.1))}" r="1.25"/>`;
    }
    track += `<g fill="#fff" stroke="#F2B8D4" stroke-width=".35">${bd}</g>`;
  }
  for (let i = 0; i < CANDY_SQUARES; i++) {
    const c = CANDY_COLORS[i],
      pic = CANDY_PICTURE[i],
      lic = CANDY_LICORICE.includes(i);
    const fill = c === 6 ? 'url(#cdl-rb)' : pic ? '#FF8DC1' : CANDY_SQUARE_COLORS[c];
    track += `<path d="${quad(i * S + 0.55, (i + 1) * S - 0.55, MOD ? 8.2 : 9.8)}" fill="${fill}"/><path d="${quad(i * S + 0.55, (i + 1) * S - 0.55, MOD ? 8.2 : 9.8)}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".5"/>`;
    const [x, y] = CANDY_SQUARE[i];
    if (pic) {
      const a = !MOD && CANDY_PICTURE_ART[pic[0]],
        u = a && (window.GameArt || {})[a[0]];
      track += u
        ? `<image href="${u}" x="${candyFixed(x - 8)}" y="${candyFixed(y - 8 * a[1])}" width="16" height="${candyFixed(16 * a[1])}"/>`
        : `<g transform="translate(${candyFixed(x)},${candyFixed(y)}) scale(.62)">${CANDY_ICON[pic[0]]}</g>`;
    }
    if (CANDY_RUSH.includes(i))
      track += `<g transform="translate(${candyFixed(x)},${candyFixed(y)})"><circle r="6.4" fill="#fff" opacity=".55"/><path d="M0-5.6l1.5 3.6 3.9.3-3 2.5.9 3.8L0 2.6l-3.3 2 .9-3.8-3-2.5 3.9-.3z" fill="#F7C52A" stroke="#fff" stroke-width=".7"/></g>`;
    if (i === CANDY_SQUARES - 1)
      track += `<g transform="translate(${candyFixed(x)},${candyFixed(y)})"><path d="M-4.4 2.6l-1-5 2.6 2 2.8-3.6 2.8 3.6 2.6-2-1 5z" fill="#F7C52A" stroke="#fff" stroke-width=".6"/></g>`;
    if (lic)
      track += MOD
        ? `<g transform="translate(${candyFixed(x)},${candyFixed(y)}) scale(.6)">${CANDY_ICON.gumspot}</g>`
        : `<g transform="translate(${candyFixed(x)},${candyFixed(y)})"><circle r="5.4" fill="#1A1416"/><path d="M-3.4-2.4q3.4 1.6 6.8 0M-3.4 0q3.4 1.6 6.8 0M-3.4 2.4q3.4 1.6 6.8 0" stroke="#5A4A50" stroke-width=".9" fill="none"/></g>`;
    if (CANDY_SHORT[i] || Object.values(CANDY_SHORT).some(v => v[0] === i))
      track += `<circle cx="${candyFixed(x)}" cy="${candyFixed(y)}" r="2.2" fill="#fff"/>`;
  }
  /* start gate and the Candy Castle */
  const start = `<g transform="translate(${CANDY_START[0]},${CANDY_START[1]})" filter="url(#cdl-sh)"><path d="M-12-30v39M12-30v39" stroke="#fff" stroke-width="3"/><path d="M-12-30v39M12-30v39" stroke="#E8333C" stroke-width="3" stroke-dasharray="2.4 2.4"/><rect x="-17" y="-40" width="34" height="12" rx="6" fill="#fff" stroke="#E8333C" stroke-width="1.2"/><text y="-31" text-anchor="middle" font-size="7.4" font-weight="900" font-family="Nunito,sans-serif" fill="#E8333C" letter-spacing=".4">START</text></g>`;
  const castle =
    !MOD && (window.GameArt || {}).cl_castle
      ? ''
      : candySceneryImage('cl_castle', CANDY_CASTLE[0] + 14, CANDY_CASTLE[1] + 44, 104, 1) || candyCastle();
  const title = `<g transform="translate(232,40)"><text text-anchor="middle" font-family="'Fredoka',Nunito,sans-serif" font-weight="800" font-size="27" fill="#fff" stroke="#E8333C" stroke-width="6" paint-order="stroke" letter-spacing="1">Candy Land</text><text text-anchor="middle" y="15" font-family="Nunito,sans-serif" font-weight="900" font-size="7" fill="#8E4CC9" letter-spacing="2">Find the Candy Castle</text></g>`;
  CANDY_ART[candyTheme] =
    d.replace('</defs>', CANDY_SCENERY_DEFS + CANDY_OUTLINE + '</defs>') +
    bg +
    (candyTheme === 'classic' && (window.GameArt || {}).cl_castle ? '' : title) +
    scenery +
    cut +
    track +
    CANDY_LABELS +
    start +
    castle;
  return CANDY_ART[candyTheme];
}
/* deck: 48 single colors, 12 doubles, 6 picture cards, shuffled and stored in the game */
function candyDeck() {
  const d = [];
  for (let c = 0; c < 6; c++) {
    for (let k = 0; k < 8; k++) d.push('c' + c);
    for (let k = 0; k < 2; k++) d.push('d' + c);
  }
  CANDY_PICK.forEach(i => d.push('p' + i));
  d.push('w');
  return shuffle(d);
}
const CANDY_PICTURE_ART = {
  mint: ['cl_canes', 0.936],
  gum: ['cl_mts', 0.904],
  nut: ['cl_house', 0.943],
  lolly: ['cl_lolli', 1.013],
};
const candyCardPicture = (k, w) => {
  const a = CANDY_PICTURE_ART[k],
    u = a && (window.GameArt || {})[a[0]];
  if (u) return `<img src="${u}" alt="" style="width:${w};height:auto;display:block">`;
  const v = {
    tree: ['-26 -42 52 62', () => CANDY_SCENERY.plumTree()],
    ice: [
      '-54 -50 108 68',
      () => CANDY_SCENERY.iceSea() + '<g transform="translate(0,-22) scale(1.9)">' + CANDY_ICON.ice + '</g>',
    ],
  }[k];
  return v
    ? `<svg viewBox="${v[0]}" style="width:${w};height:auto;display:block;overflow:visible" aria-hidden="true">${v[1]()}</svg>`
    : null;
};
function candyCard(code, big) {
  if (!code) return `<span class="cdl-card back"><i></i></span>`;
  const t = code[0],
    v = +code.slice(1);
  if (t === 'w')
    return `<span class="cdl-card pic swap${big ? ' big' : ''}"><svg viewBox="-12 -13 24 26" aria-hidden="true">${CANDY_ICON.swap}</svg><small>Sweet Swap</small></span>`;
  if (t === 'p') {
    const p = CANDY_PICTURE[v],
      im = candyTheme === 'classic' && candyCardPicture(p[0], big ? '82%' : '86%');
    return `<span class="cdl-card pic${big ? ' big' : ''}">${im || `<svg viewBox="-12 -13 24 26" aria-hidden="true">${CANDY_ICON[p[0]]}</svg>`}<small>${p[1]}</small></span>`;
  }
  return `<span class="cdl-card${big ? ' big' : ''}" style="--c:${CANDY_SQUARE_COLORS[v]};--k:${CANDY_DARK[v]}"><span class="cdl-sw${t === 'd' ? ' two' : ''}"><i></i>${t === 'd' ? '<i></i>' : ''}</span><small>${t === 'd' ? 'Double ' + CANDY_NAME[v] : CANDY_NAME[v]}</small></span>`;
}
const candyCardName = code => {
  const t = code[0],
    v = +code.slice(1);
  return t === 'w'
    ? 'Sweet Swap'
    : t === 'p'
      ? CANDY_PICTURE[v][1]
      : (t === 'd' ? 'double ' : '') + CANDY_NAME[v].toLowerCase();
};
/* move: next square of that color (twice for a double); no more of that color ahead means you reach the castle */
function candyNext(p, c) {
  let q = p + 1;
  while (q < CANDY_SQUARES && CANDY_COLORS[q] !== c) q++;
  return q < CANDY_SQUARES ? q : null;
}
function candyMove(pos, code) {
  const t = code[0],
    v = +code.slice(1);
  if (t === 'p') return v;
  let p = pos;
  for (let k = 0; k < (t === 'd' ? 2 : 1); k++) {
    const q = candyNext(p, v);
    if (q == null) return CANDY_SQUARES - 1; // no more squares of this color: the last, rainbow square takes every color
    p = q;
  }
  return p;
}
const candyFirstDrawOpen = game => {
  if (!game || !game.fd || game.status !== 'active' || ui.g.fdSeen || (game.drawN || 0) > 1) return false;
  if (Saved.get('gn-cdl-fd-' + game.id + '-' + me)) return false;
  return true;
};
const CANDY_RUSH = [27, 76, 112];
const candyGumPath = (game, from) => {
  const s0 = stuckColorAt(from);
  if (s0 != null) return s0;
  return game && game.traps && game.traps[from] != null && from >= 0 && from < CANDY_SQUARES
    ? CANDY_COLORS[from]
    : null;
};
function candyTrapSpots(game) {
  const opp = other(me),
    pos = game.pos || {},
    o = pos[opp] ?? -1,
    mine = pos[me] ?? -1,
    bad = new Set([4, 58, 34, 44, CANDY_SQUARES - 1, ...CANDY_LICORICE, ...CANDY_RUSH]);
  const out = [];
  for (let i = Math.max(0, o + 1); i <= Math.min(CANDY_SQUARES - 2, o + 20); i++) {
    if (CANDY_PICTURE[i] || bad.has(i) || i === mine || (game.traps && game.traps[i] != null)) continue;
    out.push(i);
  }
  return out;
}
const stuckColorAt = from =>
  from != null && from >= 0 && from < CANDY_SQUARES && CANDY_LICORICE.includes(from) ? CANDY_COLORS[from] : null;
function candyFirstDraw() {
  for (let n = 0; n < 50; n++) {
    const d = shuffle(candyDeck().filter(c => c !== 'w'));
    const a = d[0],
      b = d[1],
      va = candyMove(-1, a),
      vb = candyMove(-1, b);
    if (va !== vb) return { p1: a, p2: b, first: va > vb ? 'p1' : 'p2' };
  }
  return { p1: 'c0', p2: 'c1', first: 'p2' };
}
/* traps and trap-placing glow drawn over the cached board */
function candyPawnArt(game) {
  let art = '';
  Object.keys(game.traps || {}).forEach(k => {
    const trap = game.traps[k];
    if (trap == null) return;
    const [x, y] = CANDY_SQUARE[+k];
    art += `<g transform="translate(${candyFixed(x)},${candyFixed(y)})"><circle r="7.6" fill="none" stroke="${PLAYER_COLORS[trap]}" stroke-width="1.6"/><g transform="scale(.66)">${CANDY_ICON.gumspot}</g></g>`;
  });
  if (ui.g.place && game.turn === me)
    candyTrapSpots(game).forEach(i => {
      const [x, y] = CANDY_SQUARE[i];
      art += `<circle class="cdl-cand" cx="${candyFixed(x)}" cy="${candyFixed(y)}" r="7.4"/>`;
    });
  return art;
}
/* motion */
let candyMotion = {},
  candyIsBusy = 0;
const CANDY_HOP_MS = 300;
function candyBoardScale() {
  const element = document.querySelector('.gp-cdl svg.cdl-b');
  if (!element) return null;
  const rect = element.getBoundingClientRect(),
    bounds = element.parentElement.getBoundingClientRect(),
    zoom = bounds.width / element.parentElement.offsetWidth || 1;
  return {
    k: rect.width / zoom / CANDY_WIDTH,
    ox: (rect.left - bounds.left) / zoom,
    oy: (rect.top - bounds.top) / zoom,
  };
}
function fitCandyBoard() {
  const mid = document.querySelector('.gp-cdl .gp-mid'),
    element = mid && mid.querySelector('.cdl-bw');
  if (!element) return;
  const rect = mid.getBoundingClientRect();
  const k = Math.min((rect.width - 6) / CANDY_WIDTH, (rect.height - 4) / CANDY_HEIGHT);
  element.style.width = Math.floor(CANDY_WIDTH * k) + 'px';
  element.style.height = Math.floor(CANDY_HEIGHT * k) + 'px';
}
function setCandyPawn(opponent, x, y, lift, extra) {
  const element = document.getElementById('cdl-pw-' + opponent),
    board = candyBoardScale();
  if (!element || !board) return;
  element.style.transform = `translate(${(board.ox + x * board.k).toFixed(1)}px,${(board.oy + y * board.k).toFixed(1)}px) translate(-50%,-82%)${lift ? ` translateY(${(-lift).toFixed(1)}px)` : ''}${extra || ''}`;
}
function candySpot(game, p) {
  const pos = game.pos || {},
    a = pos[p],
    opponent = other(p),
    [x, y] = candyPosition(a);
  const share = a != null && a === pos[opponent];
  return share ? [x + (p === 'p1' ? -5 : 5), y] : [x, y];
}
function placeCandyPawns(game) {
  P.forEach(p => {
    const [x, y] = candySpot(game, p);
    setCandyPawn(p, x, y);
  });
}
/*
 * timeline for one draw: card flips up and stays readable, then the pawn hops square by square (or
 * glides for picture cards, climbs for shortcuts)
 */
function planCandyMove(move) {
  const pts = [],
    a = move.from == null ? -1 : move.from,
    b = move.to;
  let per = CANDY_HOP_MS / animationSpeed(),
    kind = 'hop';
  if (move.still || move.over || move.swap) return { pts: [candyPosition(a)], per, kind };
  if (move.card[0] === 'p') {
    kind = 'glide';
    const dir = b >= a ? 1 : -1;
    for (let i = a; i !== b + dir; i += dir) pts.push(candyPosition(i));
    per = Math.max(45, Math.min(110, 2600 / Math.max(1, pts.length)));
  } else {
    const end = move.via != null ? move.via : b;
    for (let i = a; i <= Math.min(end, CANDY_SQUARES); i++) pts.push(candyPosition(i));
    if (b >= CANDY_SQUARES && end < CANDY_SQUARES) pts.push(CANDY_CASTLE);
  }
  return { pts, per, kind };
}
(() => {
  if (document.getElementById('cdl-dest-css')) return;
  const style = document.createElement('style');
  style.id = 'cdl-dest-css';
  style.textContent = `
      .cdl-dest {
        position: absolute;
        width: 32px;
        height: 32px;
        margin: -16px 0 0 -16px;
        border-radius: 50%;
        border: 3px solid #fff;
        box-shadow:
          0 0 0 3px #ffd60a,
          0 0 16px 4px rgba(255, 214, 10, 0.85);
        animation: cdldest 0.7s ease-in-out infinite;
        pointer-events: none;
        z-index: 3;
      }
      .cdl-dest.back {
        box-shadow:
          0 0 0 3px #ff5a7a,
          0 0 16px 4px rgba(255, 90, 122, 0.8);
      }
      @keyframes cdldest {
        50% {
          transform: scale(1.28);
          opacity: 0.55;
        }
      }
      .cdl-tw {
        animation: cdltw 2.6s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: center;
      }
      @keyframes cdltw {
        0%,
        100% {
          opacity: 0.1;
          transform: scale(0.35) rotate(0);
        }
        50% {
          opacity: 1;
          transform: scale(1) rotate(45deg);
        }
      }
      .cdl-halo {
        animation: cdlhalo 3.2s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: center;
      }
      @keyframes cdlhalo {
        50% {
          opacity: 0.55;
          transform: scale(1.06);
        }
      }
      .cdl-drift {
        animation: cdldrift 14s ease-in-out infinite alternate;
      }
      @keyframes cdldrift {
        to {
          transform: translateX(16px);
        }
      }
      .cdl-pop {
        position: absolute;
        width: 0;
        height: 0;
        pointer-events: none;
        z-index: 4;
      }
      .cdl-pop i {
        position: absolute;
        left: -5px;
        top: -5px;
        width: 10px;
        height: 10px;
        background: var(--c);
        clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
        animation: cdlpop var(--d, 0.7s) cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
      }
      @keyframes cdlpop {
        0% {
          transform: translate(0, 0) scale(0.3);
          opacity: 1;
        }
        70% {
          opacity: 1;
        }
        100% {
          transform: translate(var(--x), var(--y)) scale(1) rotate(160deg);
          opacity: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .cdl-tw,
        .cdl-halo,
        .cdl-drift {
          animation: none;
        }
      }
      .gp-cdl .cdl-bot button.cdl-draw {
        min-width: 88px;
      }
      @media (max-width: 380px) {
        .gp-cdl div.cdl-bot {
          padding-right: 46px;
          gap: 8px;
        }
        .gp-cdl .cdl-bot button.cdl-trapb {
          width: 52px;
          font-size: 0.66rem;
        }
        .gp-cdl .cdl-bot button.cdl-draw {
          padding: 0 6px;
        }
      }
    `;
  document.head.appendChild(style);
})();
function runCandyMove(game, run) {
  const move = run.mv,
    seat = move.by,
    opponent = other(seat);
  const plan = planCandyMove(move);
  const CARD = move.card ? 1700 : 0;
  const startTime = run.t0 + CARD,
    hops = Math.max(0, plan.pts.length - 1),
    T1 = startTime + hops * plan.per;
  const cut = move.via != null,
    T2 = cut ? T1 + 1100 : T1,
    END = T2 + 250;
  run.end = END;
  candyIsBusy = Math.max(candyIsBusy, END + (move.lic ? 1400 : 0));
  if (!move.still && !move.over && !move.swap && move.to != null && performance.now() < END) {
    const element = document.querySelector('.gp-cdl svg.cdl-b'),
      board = candyBoardScale();
    if (element && board) {
      const [dx, dy] = candyPosition(move.to),
        box = document.createElement('i');
      box.className = 'cdl-dest' + (move.to < (move.from ?? -1) ? ' back' : '');
      box.style.left = (board.ox + dx * board.k).toFixed(1) + 'px';
      box.style.top = (board.oy + dy * board.k).toFixed(1) + 'px';
      element.parentElement.appendChild(box);
      setTimeout(() => box.remove(), Math.max(500, END - performance.now() + 300));
      const win = move.to >= CANDY_SQUARES;
      setTimeout(
        () => {
          const board = candyBoardScale(),
            sv2 = document.querySelector('.gp-cdl svg.cdl-b');
          if (!board || !sv2) return;
          const bursts = win
            ? [
                [0, 0],
                [-60, -40],
                [60, -50],
                [0, -80],
              ]
            : [[0, 0]];
          bursts.forEach(([ox, oy], bi) =>
            setTimeout(() => {
              const element = document.createElement('div');
              element.className = 'cdl-pop';
              element.style.left = (board.ox + dx * board.k + ox).toFixed(1) + 'px';
              element.style.top = (board.oy + dy * board.k + oy).toFixed(1) + 'px';
              const n = win ? 18 : 10,
                cols = ['#FFD93D', '#FF7AB6', '#7FD8FF', '#B88CFF', '#FFFFFF', '#7CE38B'];
              for (let k = 0; k < n; k++) {
                const a = (k / n) * 6.283 + Math.random() * 0.4,
                  d = (win ? 60 : 30) + Math.random() * (win ? 40 : 16),
                  box = document.createElement('i');
                box.style.cssText = `--c:${cols[k % 6]};--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d).toFixed(1)}px;--d:${win ? 1.1 : 0.7}s`;
                element.appendChild(box);
              }
              sv2.parentElement.appendChild(element);
              setTimeout(() => element.remove(), 1400);
            }, bi * 260),
          );
        },
        Math.max(0, END - performance.now() - 120),
      );
    }
  }
  {
    const [ox, oy] = candySpot(game, opponent);
    setCandyPawn(opponent, ox, oy);
  }
  const io = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  const squareName = at => `Square ${Math.max(0, Math.min(CANDY_SQUARES, at + 1))}`;
  badgeLine(seat, squareName(move.from));
  ringAround(seat);
  if (move.swap) badgeLine(opponent, squareName(move.to));
  /* the sign names the card once it has turned over, and the next player once the pawn has arrived */
  const pill = document.getElementById('cdl-pill'),
    endWords = pill && [pill.innerHTML, pill.className],
    mover = seat === me ? 'You' : nameOf(seat);
  const saySign = words => {
    if (run.done || !pill.isConnected) return;
    pill.textContent = words;
    pill.classList.toggle('go', seat === me);
  };
  if (pill && move.card) {
    const face = run.t0 + 900 - performance.now(),
      drew = `${mover} drew ${candyCardName(move.card)}`,
      lastCard = document.querySelector('.gp-cdl .cdl-last');
    saySign(face <= 0 ? drew : seat === me ? 'You draw a card' : `${mover} draws a card`);
    if (face > 0) {
      if (lastCard) lastCard.style.visibility = 'hidden';
      setTimeout(() => {
        saySign(drew);
        if (lastCard) lastCard.style.visibility = '';
      }, face);
    }
  }
  const arrived = () => {
    if (pill && move.card) [pill.innerHTML, pill.className] = endWords;
    badgeLine(seat, squareName(move.to));
    ringAround(game.status === 'active' ? game.turn : '');
    if (move.swap) badgeLine(opponent, squareName(move.from));
  };
  let cutPts = null;
  if (cut) {
    const [x0, y0] = candyPosition(move.via),
      [x1, y1] = candyPosition(move.to);
    const [cx, cy] = splineControls(move.via);
    cutPts = t => [
      (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
      (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1,
    ];
  }
  if (move.swap) {
    const SW = 1300;
    run.end = startTime + SW + 250;
    candyIsBusy = Math.max(candyIsBusy, run.end);
    const [ax, ay] = candyPosition(move.from),
      [bx, by] = candyPosition(move.to);
    const sw = t => {
      const u = t < startTime ? 0 : Math.min(1, (t - startTime) / SW),
        e = io(u),
        arc = Math.sin(u * Math.PI) * 26;
      setCandyPawn(seat, ax + (bx - ax) * e, ay + (by - ay) * e - arc, arc * 0.4, u > 0 && u < 1 ? ' scale(1.12)' : '');
      setCandyPawn(opponent, bx + (ax - bx) * e, by + (ay - by) * e + arc * 0.3, arc * 0.2, '');
      if (t < run.end) requestAnimationFrame(sw);
      else {
        run.done = true;
        arrived();
        placeCandyPawns(game);
        candyLand(game, move);
      }
    };
    requestAnimationFrame(sw);
  } else {
    const tick = t => {
      const element = document.getElementById('cdl-pw-' + seat);
      if (!element || !element.isConnected) {
        return;
      }
      let x,
        y,
        lift = 0;
      if (t < startTime || !plan.pts.length) {
        [x, y] = plan.pts[0] || candyPosition(move.from);
      } else if (t < T1) {
        const s = (t - startTime) / plan.per,
          k = Math.min(hops - 1, Math.floor(s)),
          u = s - k;
        const [ax, ay] = plan.pts[k],
          [bx, by] = plan.pts[k + 1];
        const e = plan.kind === 'hop' ? io(u) : u;
        x = ax + (bx - ax) * e;
        y = ay + (by - ay) * e;
        lift = plan.kind === 'hop' ? Math.sin(u * Math.PI) * 7 : 2;
        if (run.hk !== k) {
          run.hk = k;
          playEffect('note', { pitch: 1 + k * 0.06 });
        }
      } else if (cut && t < T2) {
        const u = io((t - T1) / 1100);
        [x, y] = cutPts(u);
        lift = Math.sin(u * Math.PI) * 10;
        if (!run.rb) {
          run.rb = 1;
          element.classList.add('cdlrbw');
          playEffect('whoosh');
          setTimeout(() => element.classList.remove('cdlrbw'), 1300);
        }
      } else {
        [x, y] = candySpot(game, seat);
      }
      setCandyPawn(seat, x, y, lift, lift ? ' scale(1.08)' : '');
      if (t < END) requestAnimationFrame(tick);
      else {
        run.done = true;
        arrived();
        placeCandyPawns(game);
        candyLand(game, move);
      }
    };
    requestAnimationFrame(tick);
  }
  /* the big card */
  if (move.card) {
    const el = performance.now() - run.t0;
    if (el < CARD) {
      const element = document.querySelector('.gp-cdl .gp-mid');
      if (element) {
        const box = document.createElement('div');
        box.className = 'cdl-show';
        box.style.setProperty('--t', `-${Math.round(el)}ms`);
        box.innerHTML = `<div class="cdl-flip">${candyCard(null)}${candyCard(move.card, 1)}</div>`;
        element.appendChild(box);
        setTimeout(() => box.remove(), CARD - el);
      }
    }
  }
}
function candyLand(game, move) {
  const element = document.querySelector('.gp-cdl .gp-mid');
  if (!element) return;
  sparkleOver(document.getElementById('cdl-pw-' + move.by), 12);
  playEffect('pop');
  if (game.status === 'done' && move.to >= CANDY_SQUARES) {
    const c = document.getElementById('cdl-cap');
    if (c) c.classList.add('show');
    const pill = document.getElementById('cdl-pill'),
      bottom = document.querySelector('.gp-cdl .cdl-bot');
    if (pill) {
      pill.innerHTML = candyEndWords(game);
      pill.classList.add(game.winner === me ? 'won' : 'lost');
    }
    if (bottom) {
      bottom.outerHTML = candyEndButtons(game);
      fitCandyBoard();
    }
    candyConfetti(element);
    return;
  }
  let txt = null,
    cls = '';
  if (move.trap && move.lic) {
    txt = `Caught in ${move.trap === me ? 'your own' : esc(nameOf(move.trap)) + '’s'} gum trap!`;
    cls = 'lic gumc';
  } else if (move.rush) {
    txt = (move.boost ? 'Comeback boost + ' : '') + 'Sugar Rush! Draw again';
    cls = 'cut';
  } else if (move.boost && !move.still) {
    txt = 'Comeback boost! Free double';
    cls = 'cut';
  } else if (move.swap) {
    txt = 'Sweet Swap! You traded places';
    cls = 'cut';
  } else if (move.still) {
    txt = `Still stuck! Need ${CANDY_NAME[move.need].toLowerCase()}`;
    cls = 'lic gumc';
  } else if (move.over) {
    txt = 'Too far! Stay put';
    cls = 'lic';
  } else if (move.freed && !move.lic) {
    txt = 'Free from the gum!';
    cls = 'cut';
  } else if (move.via != null) {
    txt = CANDY_SHORT[move.via][1] + '!';
    cls = 'cut';
  } else if (move.lic) {
    txt = `Stuck in ${candyWordFor('stuck')}! Draw ${CANDY_NAME[CANDY_COLORS[move.to]].toLowerCase()} to get out`;
    cls = candyTheme === 'modern' ? 'lic gumc' : 'lic';
  } else if (move.card[0] === 'p')
    txt =
      move.to < (move.from ?? -1)
        ? 'Oh no, back to ' + CANDY_PICTURE[move.to][1] + '!'
        : 'Whoosh! ' + CANDY_PICTURE[move.to][1];
  else if (move.card[0] === 'd') txt = 'Double!';
  if (!txt) return;
  const box = document.createElement('div');
  box.className = 'cdl-call ' + cls;
  box.textContent = txt;
  element.appendChild(box);
  setTimeout(() => box.remove(), 2300);
}
function candyConfetti(element) {
  const box = document.createElement('div');
  box.className = 'cdl-conf';
  for (let i = 0; i < 46; i++) {
    const element = document.createElement('i');
    element.style.cssText = `left:${Math.random() * 100}%;background:${['#E8333C', '#8E4CC9', '#F7C52A', '#2F7FDB', '#F48A1F', '#2EA94E', '#FF5FA2'][i % 7]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;--x:${(Math.random() * 60 - 30).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg`;
    box.appendChild(element);
  }
  element.appendChild(box);
  setTimeout(() => box.remove(), 3200);
}
function candyHelp() {
  return `<div class="gp-sheet csheet cdl-help"><h3>How to play Candy Land</h3><ol>
  <li><b>First to the Candy Castle wins.</b> A card that goes too far does not count.</li>
  <li><b>Draw a card</b> and hop to the next square of that color. Two colors: the second one.</li>
  <li><b>Picture cards</b> take you straight to that pink square, forward or back.</li>
  <li><b>Shortcuts.</b> Land right at the foot of the Rainbow Trail or ${candyWordFor('pass')} and you climb it.</li>
  <li><b>${candyWordFor('Stuck')}.</b> On a ${candyWordFor('sq')} you wait until you draw its color.</li>
  <li><b>Star squares</b> let you draw again.</li>
  <li><b>Sweet Swap</b> trades places with the other player.</li>
  <li><b>Gum trap.</b> Once per game, put sticky gum up to 20 squares ahead of the other player.</li>
  <li><b>Far behind?</b> 25 squares or more and your next card is a free double.</li>${HAS_KEYS ? '<li><b>On a keyboard:</b> arrow keys to choose, Enter to play.</li>' : ''}</ol>
  <div class="row gphf"><button class="btn" data-act="trail-helpx">Got it</button></div></div>`;
}
const candySeenKey = game => 'gn-cdl-seen-' + game.id + '-' + me;
/* the number of the last card this phone has shown */
function lastCandyCardSeen(game) {
  const kept = Saved.get(candySeenKey(game)),
    key = game.drawN || 0;
  if (kept != null) return +kept;
  return game.mv && game.mv.by !== me ? key - 1 : key;
}
/* true while the last card and its hops still have to be seen here */
function candyMoveToShow(game) {
  const key = game.drawN || 0,
    run = candyMotion[game.id];
  if (run && run.key === key) return !run.done;
  return !!game.mv && key > lastCandyCardSeen(game);
}
const candyDrewWords = game =>
  game.mv.by === me
    ? `You drew ${candyCardName(game.mv.card)}`
    : `${nameHtml(game.mv.by)} drew ${candyCardName(game.mv.card)}`;
const candyEndWords = game =>
  game.winner === me ? 'You reached the Candy Castle!' : `${nameHtml(game.winner)} reached the castle`;
const candyEndButtons = game =>
  `<div class="gp-bot"><div class="gp-res"><button class="gp-btn" data-act="trail-again">Play again</button><button class="gp-x" data-act="archive" data-id="${game.id}">Clear from list</button></div></div>`;
/* the result card waits until the last card has turned over and the pawn stands at the castle */
holdResultCard('trail', game => {
  const run = candyMotion[game.id];
  return (!!run && !run.done && performance.now() - run.t0 < 15000) || performance.now() < candyIsBusy;
});
G.trail = {
  title: 'Candy Land',
  blurb: 'Draw color cards and race to the Candy Castle. Real rules.',
  busy: game => {
    const A = candyMotion[game.id];
    return (A && !A.done) || performance.now() < candyIsBusy || !!candyFirstDrawOpen(game);
  },
  modal() {
    return `<h2>New game of Candy Land</h2><p class="sub">The classic board: Peppermint Forest, Gumdrop Mountains, Molasses Swamp, Licorice Forest, Lollipop Woods and the Candy Castle.</p><p class="sub">Draw for who goes first, watch for the Sweet Swap card, and land exactly on the castle to win.</p>${startRow('trail')}`;
  },
  async start() {
    const th = 'classic';
    await create(
      base('trail', {
        cl: 1,
        th,
        status: 'setup',
        r24: 1,
        traps: {},
        trapUsed: { p1: 0, p2: 0 },
        boostAt: {},
        pawn: { p1: null, p2: null },
        pos: { p1: -1, p2: -1 },
        stuck: { p1: null, p2: null },
        turn: me,
        deck: candyDeck(),
        di: 0,
        card: null,
        drawN: 0,
        mv: null,
        first: me,
      }),
    );
  },
  myMove: game =>
    game.cl &&
    (game.status === 'setup' ? !(game.pawn && game.pawn[me] != null) : game.status === 'active' && game.turn === me),
  sub(game) {
    if (!game.cl) return 'Old trail';
    useCandyTheme(game);
    if (game.status === 'setup')
      return game.pawn && game.pawn[me] != null
        ? `Waiting for ${nameOf(other(me))} to pick`
        : 'Pick your gingerbread pawn';
    const sq = Math.max(0, Math.min(CANDY_SQUARES, ((game.pos || {})[me] ?? -1) + 1));
    if (game.status === 'done')
      return game.winner === me ? 'You reached the Candy Castle' : `${nameOf(game.winner)} reached the castle`;
    const move = game.mv;
    if (move && move.by !== me && game.turn === me)
      return `${nameOf(move.by)} drew ${candyCardName(move.card)} · your turn`;
    return `You’re on square ${sq} of ${CANDY_SQUARES}`;
  },
  view(game) {
    useCandyTheme(game);
    if (!game.cl)
      return `${head('Candy Land')}<div class="panel"><h3>Old trail</h3><p class="sub" style="margin:0">This game was started on the old Sweet Trail board. Start a new one to play the real Candy Land.</p><div class="row"><button class="btn" data-act="trail-again">Play again</button><button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div></div>`;
    const opp = other(me),
      pos = game.pos || {},
      pawn = game.pawn || {},
      setup = game.status === 'setup';
    const sq = p => Math.max(0, Math.min(CANDY_SQUARES, (pos[p] ?? -1) + 1));
    const pawnSvg = p => (pawn[p] != null ? gingerbreadPawn(CANDY_PAWN[pawn[p]][0], '#00000055') : '');
    const pawn3 = p => {
      try {
        const look = window.gameLook(p, 'board');
        if (look) return GameItems.pawnImage(look.d, look.col);
        return typeof CH !== 'undefined' && CH.full ? CH.full(p, 'happy') : '';
      } catch (_) {
        return '';
      }
    };
    let pill = '',
      bot = '',
      sheet = '';
    if (setup) {
      if (pawn[me] != null) {
        pill = `Waiting for ${nameHtml(opp)} to pick`;
        bot = '<div class="gp-bot"></div>';
      } else {
        pill = 'Pick your color';
        sheet = `<div class="gp-sheet csheet cdl-pick"><h3>Pick your color</h3>${pawn[opp] != null ? `<p class="sub">${nameHtml(opp)} is ${CANDY_PAWN[pawn[opp]][1]}.</p>` : ''}<div class="cdl-pawns">${CANDY_PAWN.map(
          ([c, n], i) => {
            const t = pawn[opp] === i;
            return `<button class="cdl-pp${t ? ' dim' : ''}" data-act="trail-pawn" data-v="${i}" ${t ? 'disabled' : ''}>${pawn3(me) ? `<span class="cdl-tok" style="--tc:${c}"></span>` : gingerbreadPawn(c, '#00000055')}<small>${n}</small>${t ? `<em>${nameHtml(opp)}</em>` : ''}</button>`;
          },
        ).join('')}</div></div>`;
      }
    } else if (game.status === 'done') {
      const moving = candyMoveToShow(game);
      pill = moving ? candyDrewWords(game) : candyEndWords(game);
      bot = moving ? '<div class="gp-bot cdl-bot"></div>' : candyEndButtons(game);
    } else {
      const move = game.mv,
        last = move && move.card;
      const stk = game.stuck || {};
      pill =
        game.turn === me
          ? stk[me] != null
            ? `Stuck in gum: draw ${CANDY_NAME[stk[me]].toLowerCase()} to get free`
            : move && move.by === opp
              ? `${nameHtml(opp)} drew ${candyCardName(move.card)} · your turn`
              : move && move.by === me && move.rush
                ? 'Sugar Rush! Draw again'
                : 'Your turn: draw a card'
          : move && move.by === me
            ? `You drew ${candyCardName(move.card)}`
            : `${nameHtml(opp)}’s turn`;
      const left = (game.deck || []).length - (game.di || 0);
      bot = `<div class="gp-bot cdl-bot"><div class="cdl-deck" aria-label="${left} cards left"><span class="cdl-card back"><i></i></span><span class="cdl-card back"><i></i></span><span class="cdl-card back"><i></i></span><b>${left}</b></div><div class="cdl-last">${last ? candyCard(last) : ''}</div>${game.turn === me && !(game.trapUsed || {})[me] ? `<button class="gp-btn ghost cdl-trapb${ui.g.place ? ' on' : ''}" data-act="trail-trap" aria-label="Place a gum trap">${ui.g.place ? 'Cancel' : 'Gum<br>trap'}</button>` : ''}<button class="gp-btn cdl-draw" data-act="trail-draw" ${game.turn === me && !ui.g.place ? '' : 'disabled'}>Draw</button></div>`;
      if (ui.g.place && game.turn === me) pill = `Tap a glowing square to drop gum`;
    }
    if (ui.g.help) sheet = candyHelp();
    const firstDraw = candyFirstDrawOpen(game);
    const firstDrawHtml = firstDraw
      ? `<div class="cdl-fd" data-act="trail-fdok"><div class="cdl-fd-in"><h3>Who goes first?</h3><p>You each draw a card. Whoever’s card goes farther from START starts.</p><div class="cdl-fd-cards">${[me, opp].map((p, j) => `<div class="cdl-fd-c" style="--d:${0.3 + j * 0.6}s"><div class="cdl-flip">${candyCard(null)}${candyCard(game.fd[p], 1)}</div><b>${p === me ? 'You' : nameHtml(p)}</b></div>`).join('')}</div><p class="cdl-fd-res">${game.fd.first === me ? 'You go first!' : nameHtml(game.fd.first) + ' goes first!'}</p><small>Tap to start</small></div></div>`
      : '';
    const av = p => (pawn[p] != null && !pawn3(p) ? `<span class="cdl-av">${pawnSvg(p)}</span>` : null);
    const top = `<div class="gp-top">${playerBadge(me, 'You', setup ? '' : `Square ${sq(me)}`, game.status === 'active' && game.turn === me, av(me))}<div class="gp-pill${game.status === 'done' ? (candyMoveToShow(game) ? '' : game.winner === me ? ' won' : ' lost') : (game.status === 'active' && game.turn === me) || (setup && pawn[me] == null) ? ' go' : ''}" id="cdl-pill">${pill}</div>${playerBadge(opp, nameHtml(opp), setup ? '' : `Square ${sq(opp)}`, game.status === 'active' && game.turn === opp, av(opp))}</div>`;
    const pawns = P.map(p =>
      pawn[p] != null
        ? `<div class="cdl-pw ${p}${game.status === 'active' && game.turn === p ? ' turn' : ''}${(game.stuck || {})[p] != null ? ' stuck' : ''}" id="cdl-pw-${p}" style="--pc:${PLAYER_COLORS[p]};--tc:${CANDY_PAWN[pawn[p]][0]}">${pawn3(p) ? `<span class="cdl-c3">${pawn3(p)}</span>` : pawnSvg(p)}</div>`
        : '',
    ).join('');
    const cap =
      game.status === 'done'
        ? `<div class="gp-msg ${game.winner === me ? 'win' : 'lose'}" id="cdl-cap">${game.winner === me ? 'You won!' : nameHtml(game.winner) + ' won!'}</div>`
        : '';
    return `${head('Candy Land')}<div class="gp gp-cdl">${top}<div class="gp-mid"><div class="cdl-bw"><svg class="cdl-b" viewBox="0 0 ${CANDY_WIDTH} ${CANDY_HEIGHT}" role="img" aria-label="Candy Land board"${ui.g.place && game.turn === me ? ' data-act="trail-tap"' : ''}>${candyArt()}${candyPawnArt(game)}</svg><div class="cdl-pawns">${pawns}</div></div>${cap}</div>${bot}</div>${firstDrawHtml ? '' : sheet}${firstDrawHtml}`;
  },
  after(game) {
    useCandyTheme(game);
    const element = document.querySelector('#view .gp-cdl');
    if (!element || !game.cl) return;
    fitGameHeight(element);
    fitCandyBoard();
    const id = game.id,
      key = game.drawN || 0;
    const seen = lastCandyCardSeen(game);
    const A = candyMotion[id];
    if (key > seen && game.mv && !(A && A.key === key))
      candyMotion[id] = { t0: performance.now(), key, mv: game.mv, done: false };
    Saved.set(candySeenKey(game), String(key));
    const B = candyMotion[id];
    if (B && B.key === key && !B.done) runCandyMove(game, B);
    else {
      placeCandyPawns(game);
      if (game.status === 'done') {
        const element = document.getElementById('cdl-cap');
        if (element) element.classList.add('show');
      }
    }
    if (game.status === 'active' && game.turn === me && !ui.g.cdlHint && showOnce('gn-cdl-hint')) {
      ui.g.cdlHint = 1;
      element.insertAdjacentHTML(
        'beforeend',
        '<div class="gp-hint">Tap Draw, then hop to the next square of that color</div>',
      );
      setTimeout(() => {
        const box = element.querySelector('.gp-hint');
        if (box) box.remove();
      }, 3400);
    }
  },
  async act(action, element, game) {
    if (action === 'trail-start') return this.start();
    if (action === 'trail-again') return this.start();
    if (action === 'trail-help') {
      ui.g.help = true;
      render();
      return;
    }
    if (action === 'trail-helpx') {
      ui.g.help = false;
      render();
      return;
    }
    if (!game || !game.cl) return;
    useCandyTheme(game);
    if (action === 'trail-fdok') {
      Saved.set('gn-cdl-fd-' + game.id + '-' + me, '1');
      ui.g.fdSeen = 1;
      render();
      return;
    }
    if (action === 'trail-pawn' && game.status === 'setup' && (game.pawn || {})[me] == null) {
      const v = +element.dataset.v,
        opp = other(me);
      if ((game.pawn || {})[opp] === v) {
        toast('Taken. Pick another pawn');
        return;
      }
      const patch = { pawn: { [me]: v } };
      if ((game.pawn || {})[opp] != null) {
        const fd = candyFirstDraw();
        Object.assign(patch, { status: 'active', turn: fd.first, fd });
      }
      await upd(game, patch);
      return;
    }
    if (action === 'trail-trap' && game.status === 'active' && game.turn === me && !(game.trapUsed || {})[me]) {
      ui.g.place = !ui.g.place;
      render();
      return;
    }
    if (action === 'trail-tap' && ui.g.place && game.turn === me) {
      const element = document.querySelector('.gp-cdl svg.cdl-b');
      if (!element) return;
      const point = element.createSVGPoint();
      point.x = lastTap.x;
      point.y = lastTap.y;
      const matrix = element.getScreenCTM();
      const q = matrix ? point.matrixTransform(matrix.inverse()) : { x: 0, y: 0 };
      let best = null,
        bd = 11;
      candyTrapSpots(game).forEach(i => {
        const [x, y] = CANDY_SQUARE[i],
          distance = Math.hypot(x - q.x, y - q.y);
        if (distance < bd) {
          bd = distance;
          best = i;
        }
      });
      if (best == null) {
        toast('Tap one of the glowing squares');
        return;
      }
      ui.g.place = 0;
      await upd(game, { traps: { [best]: me }, trapUsed: { [me]: 1 } });
      toast('Gum trap set!');
      return;
    }
    if (action !== 'trail-draw' || game.status !== 'active' || game.turn !== me) return;
    ui.g.place = 0;
    const A = candyMotion[game.id];
    if (A && !A.done) return;
    let deck = game.deck || candyDeck(),
      deckIndex = game.di || 0,
      shuf = false;
    if (deckIndex >= deck.length) {
      deck = candyDeck();
      deckIndex = 0;
      shuf = true;
    }
    const opp = other(me),
      pos = game.pos || {},
      from = pos[me] ?? -1,
      stuck = { ...(game.stuck || {}) },
      dn = game.drawN || 0;
    /* comeback boost: 25+ squares behind gets a free double (matching the gum color if stuck), at most every 6 draws */
    const behind = (pos[opp] ?? -1) - from >= 25 && dn - ((game.boostAt || {})[me] ?? -99) >= 6;
    const card = behind ? 'd' + (stuck[me] != null ? stuck[me] : randomInt(6)) : deck[deckIndex];
    const move = { by: me, from, card, to: from, via: null };
    const patch = { card, di: behind ? deckIndex : deckIndex + 1, drawN: dn + 1, skipMsg: null, turn: opp };
    if (behind) {
      move.boost = 1;
      patch.boostAt = { [me]: dn };
    }
    const land = to => {
      const gc = candyGumPath(game, to);
      if (gc != null) {
        if (stuckColorAt(to) == null && game.traps && game.traps[to] != null) {
          move.trap = game.traps[to];
          patch.traps = { [to]: null };
        }
        return gc;
      }
      return null;
    };
    if (card === 'w') {
      const ot = pos[opp] ?? -1;
      move.swap = 1;
      move.to = ot;
      patch.pos = { [me]: ot, [opp]: from };
      stuck[me] = land(ot);
      stuck[opp] = candyGumPath(game, from);
    } else if (stuck[me] != null && !(card[0] !== 'p' && +card.slice(1) === stuck[me])) {
      move.still = 1;
      move.need = stuck[me];
      patch.pos = { [me]: from };
    } else {
      if (stuck[me] != null) {
        stuck[me] = null;
        move.freed = 1;
      }
      let to = candyMove(from, card);
      if (to == null) {
        move.over = 1;
        patch.pos = { [me]: from };
      } else {
        if (card[0] !== 'p' && CANDY_SHORT[to]) {
          move.via = to;
          to = CANDY_SHORT[to][0];
        }
        if (to === CANDY_SQUARES - 1) {
          move.to = CANDY_SQUARES;
          patch.pos = { [me]: CANDY_SQUARES };
          patch.status = 'done';
          patch.winner = me;
        } else {
          move.to = to;
          patch.pos = { [me]: to };
          const gc = land(to);
          if (gc != null) {
            stuck[me] = gc;
            move.lic = 1;
          } else if (CANDY_RUSH.includes(to)) {
            move.rush = 1;
            patch.turn = me;
          }
        }
      }
    }
    patch.mv = move;
    patch.stuck = stuck;
    if (shuf) patch.deck = deck;
    replaceFields(game, patch, ['mv']);
    await upd(game, patch);
  },
};
