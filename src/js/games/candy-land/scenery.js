/* high-detail scenery: glossy shading, named landmarks set right beside their pink squares */
const candyTransform = (x, y, s, body, flt) =>
  `<g transform="translate(${candyFixed(x)},${candyFixed(candyHeightMap ? candyHeightMap(y) : y)})${s && s !== 1 ? ` scale(${s})` : ''}"${candyHeightMap ? ' filter="url(#cdl-ol)"' : flt ? ' filter="url(#cdl-sh)"' : ''}>${body}</g>`;
/* shared shading: a white gloss and a soft dark shade laid over any colored shape */
let CANDY_SCENERY_DEFS = `<radialGradient id="cdl-shine" cx=".34" cy=".28" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="cdl-shade" cx=".7" cy=".8" r=".7"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="cdl-trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6B3F1C"/><stop offset=".45" stop-color="#A86A36"/><stop offset="1" stop-color="#6B3F1C"/></linearGradient>
  <linearGradient id="cdl-choc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A5A2E"/><stop offset="1" stop-color="#5A2E12"/></linearGradient>
  <linearGradient id="cdl-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8F2FF"/><stop offset="1" stop-color="#7FC8EE"/></linearGradient>
  <linearGradient id="cdl-mol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8733A"/><stop offset="1" stop-color="#6B3A14"/></linearGradient>
  <linearGradient id="cdl-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C27A"/><stop offset="1" stop-color="#D99A4A"/></linearGradient>
  <linearGradient id="cdl-mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FDDF2"/><stop offset="1" stop-color="#5FB3D6"/></linearGradient>
  <pattern id="cdl-sug" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="#fff" opacity=".7"/><circle cx="3" cy="3" r=".35" fill="#fff" opacity=".5"/></pattern>`;
/* glossy ball / dome helpers */
const glossyBall = (x, y, r, c) =>
  `<circle cx="${candyFixed(x)}" cy="${candyFixed(y)}" r="${candyFixed(r)}" fill="${c}"/><circle cx="${candyFixed(x)}" cy="${candyFixed(y)}" r="${candyFixed(r)}" fill="url(#cdl-shade)"/><circle cx="${candyFixed(x)}" cy="${candyFixed(y)}" r="${candyFixed(r)}" fill="url(#cdl-shine)"/>`;
const glossyDrop = (x, y, r, c) => {
  const d = `M${candyFixed(x - r)} ${candyFixed(y)}a${candyFixed(r)} ${candyFixed(r * 1.2)} 0 0 1 ${candyFixed(r * 2)} 0z`;
  return `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#cdl-sug)"/><path d="${d}" fill="url(#cdl-shade)"/><path d="${d}" fill="url(#cdl-shine)"/>`;
};
/* name tags on a little ribbon, drawn above the track so they always read */
Object.assign(window.GameArt || (window.GameArt = {}), {
  cla_mts: 'gi/682ee2e8dbef76.webp?v=1',
  cla_lolli: 'gi/9fed641c255bd3.webp?v=1',
  cla_canes: 'gi/cb5958a656c439.webp?v=1',
  cl_cane1: 'gi/6b2633e005633c.webp?v=1',
  cla_house: 'gi/d9748a4bcbd460.webp?v=1',
  cl_gb0: 'gi/4956dbdb9f6313.webp?v=1',
  cl_gb1: 'gi/b6df0a66958f1c.webp?v=1',
  cl_gb2: 'gi/20b5a57e47a8af.webp?v=1',
  cl_gb3: 'gi/f109ac9dce9f95.webp?v=1',
  cl_gb4: 'gi/eb052b5bb4f538.webp?v=1',
  cl_gb5: 'gi/da1993692993da.webp?v=1',
});
const CANDY_OUTLINE =
  '<filter id="cdl-ol" x="-25%" y="-25%" width="150%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius=".6" result="d"/><feFlood flood-color="#3B2230"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dy="1.4" result="so"/><feGaussianBlur in="so" stdDeviation="1" result="sb"/><feComponentTransfer in="sb" result="sh"><feFuncA type="linear" slope=".3"/></feComponentTransfer><feMerge><feMergeNode in="sh"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
let candyHeightMap = null;
const candyMapY = y => {
  const A = [
    [0, 0],
    [108, 116],
    [166, 186],
    [224, 256],
    [282, 326],
    [340, 396],
    [398, 466],
    [432, 500],
  ];
  for (let i = 1; i < A.length; i++)
    if (y <= A[i][0] || i === A.length - 1) {
      const [a0, b0] = A[i - 1],
        [a1, b1] = A[i];
      return b0 + ((y - a0) * (b1 - b0)) / (a1 - a0);
    }
  return y;
};
const candyLabel = (x, y, t) => {
  const w = t.length * 3.62 + 8;
  return `<g transform="translate(${candyFixed(x)},${candyFixed(candyHeightMap ? candyHeightMap(y) : y)})"><path d="M${candyFixed(-w / 2 - 4)} -4.6l3 4.6-3 4.6h${candyFixed(w + 8)}l-3-4.6 3-4.6z" fill="#E0559A"/><rect x="${candyFixed(-w / 2)}" y="-5.2" width="${candyFixed(w)}" height="10.4" rx="2.4" fill="#fff" stroke="#E0559A" stroke-width="1"/><text y="2.4" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="6.4" fill="#B0175E" letter-spacing=".2">${t}</text></g>`;
};
const CANDY_SCENERY = {
  plumTree: () => `<ellipse cy="17" rx="16" ry="2.6" fill="#000" opacity=".15"/>
    <path d="M-3 17h6l-1-15c2-2 5-3 7-6l-1-1c-2 2-4 3-6 4l-.6-5h-2.8l-.4 6c-2-1-4-3-5-5l-1.4.8c1.6 3 4 5 5.4 6z" fill="url(#cdl-trunk)"/>
    <path d="M-1 6v9M1.2 4v11" stroke="#5A3416" stroke-width=".5" opacity=".6"/>
    ${[
      [-10, -4, 8],
      [10, -4, 8],
      [0, -10, 10],
      [-6, -14, 6.4],
      [7, -14, 6.4],
      [0, -1, 7],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3E9A35"/>`)
      .join('')}
    ${[
      [-10, -4, 8],
      [10, -4, 8],
      [0, -10, 10],
      [-6, -14, 6.4],
      [7, -14, 6.4],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r - 1.2}" fill="#5DBB4A"/><circle cx="${x}" cy="${y}" r="${r - 1.2}" fill="url(#cdl-shine)"/>`,
      )
      .join('')}
    ${[
      [-11, -5],
      [-4, -9],
      [5, -12],
      [11, -3],
      [-6, 0],
      [3, -3],
      [-1, -17],
      [8, -8],
      [-12, -12],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y - 2.4}q1.4-1.6 2.6-1" stroke="#2E7A28" stroke-width=".7" fill="none"/>${glossyBall(x, y, 2.4, '#7B3FB0')}`,
      )
      .join('')}
    <g transform="translate(-14,10)"><path d="M0-6a2.6 2.6 0 1 1 .01 0zM-3-2h6l1 3-2 .4-.6 3.6h-1l-.6-2.6-.6 2.6h-1l-.6-3.6-2-.4z" fill="#C98A4B"/><circle cx="-.9" cy="-6.6" r=".4" fill="#3A2210"/><circle cx=".9" cy="-6.6" r=".4" fill="#3A2210"/><path d="M-2 0h4" stroke="#fff" stroke-width=".6" stroke-dasharray=".8 .8"/></g>`,
  cane: (h, c, flip) => {
    const d = `M0 ${h}V${-h * 0.55}a4.6 4.6 0 0 1 9.2 0v2`;
    return `<g${flip ? ' transform="scale(-1,1)"' : ''}><path d="${d}" stroke="#B8B0B4" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="3.8" fill="none" stroke-dasharray="2.1 2.3"/><path d="M-.9 ${h}V${-h * 0.55}" stroke="#fff" stroke-width=".7" opacity=".7"/></g>`;
  },
  mint: r =>
    `<circle r="${r + 0.6}" fill="#C9C0C4"/><circle r="${r}" fill="#fff"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M0 0L${candyFixed(Math.cos(k * 0.785) * r)} ${candyFixed(Math.sin(k * 0.785) * r)}Q${candyFixed(Math.cos(k * 0.785 + 0.2) * r * 0.8)} ${candyFixed(Math.sin(k * 0.785 + 0.2) * r * 0.8)} ${candyFixed(Math.cos(k * 0.785 + 0.39) * r)} ${candyFixed(Math.sin(k * 0.785 + 0.39) * r)}Z" fill="#E8333C"/>`).join('')}<circle r="${r}" fill="url(#cdl-shine)"/><path d="M-${r + 0.4} 0l-${candyFixed(r * 0.7)}-${candyFixed(r * 0.5)}v${candyFixed(r)}zM${r + 0.4} 0l${candyFixed(r * 0.7)}-${candyFixed(r * 0.5)}v${candyFixed(r)}z" fill="#fff" opacity=".85"/>`,
  mintLeaf: () =>
    `<path d="M0 0c-6-1-8-6-6-9 3 1 6 4 6 9zM0 0c5-2 8-6 6-9-3 1-6 4-6 9z" fill="#3FAE5A"/><path d="M0 0l-4-6M0 0l4-6" stroke="#2A7F3C" stroke-width=".5"/>`,
  gumMts:
    () => `<path d="M-56 18L-34-10-22 2-6-22 12 0 26-12 52 18z" fill="url(#cdl-mtn)"/><path d="M-34-10l-5 7 3.4.4 1.6-2.6 2.6 2.4zM-6-22l-6 9 3.6.6 2.4-3.4 3 3.4zM26-12l-4 6 3 .4 1.4-2 2 1.6z" fill="#fff"/>
    ${[
      [-44, 14, '#E8333C', 6],
      [-31, 10, '#F7C52A', 7.4],
      [-18, 14, '#2EA94E', 6],
      [-6, 8, '#8E4CC9', 8.6],
      [8, 14, '#F48A1F', 6.4],
      [20, 9, '#2F7FDB', 7.4],
      [33, 14, '#FF5FA2', 6.4],
      [44, 12, '#2EA94E', 5.4],
      [-26, 17, '#2F7FDB', 4.6],
      [0, 17, '#FF5FA2', 4.6],
      [27, 17, '#F7C52A', 4.6],
    ]
      .map(([x, y, c, r]) => glossyDrop(x, y, r, c))
      .join('')}`,
  swamp:
    () => `<path d="M-40 4c4-10 22-12 40-10s38 2 40 10-14 10-40 10-44-2-40-10z" fill="#4E2A0E"/><path d="M-36 4c4-8 20-9 36-8s34 2 36 8-12 7-36 7-40-1-36-7z" fill="url(#cdl-mol)"/>
    <path d="M-26 2q5-3 10 0t10 0M6 5q5-3 10 0t10 0" stroke="#D99A5E" stroke-width="1" fill="none" opacity=".8"/>
    ${[
      [-14, 1, 2.2],
      [14, 2, 1.7],
      [24, -1, 1.3],
      [-24, 5, 1.4],
      [2, 6, 1],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="#B8733A" stroke="#E2A86E" stroke-width=".6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${candyFixed(r * 0.3)}" fill="#fff" opacity=".6"/>`,
      )
      .join('')}
    <g transform="translate(-4,-3)"><path d="M-10 2q10-12 20 0" stroke="#8A4F1E" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M-10 2q10-12 20 0" stroke="#C47F3A" stroke-width="3" fill="none" stroke-linecap="round"/>${[
      [-7, -1],
      [-3, -4],
      [2, -4.4],
      [6, -2],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".55" fill="#fff"/>`)
      .join('')}<path d="M-8 1v4M8 1v4" stroke="#8A4F1E" stroke-width="1.6"/></g>
    ${[
      [-34, -2],
      [-30, -4],
      [33, -1],
      [29, -3],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y + 6}V${y - 6}" stroke="#4FA33A" stroke-width=".9"/><rect x="${x - 1.2}" y="${y - 8}" width="2.4" height="5" rx="1.2" fill="#6B3A14"/>`,
      )
      .join('')}`,
  nutHouse: () => `<ellipse cy="17" rx="22" ry="2.4" fill="#000" opacity=".15"/>
    <path d="M-16 17V-1h32v18z" fill="url(#cdl-wall)"/><path d="M-16 17V-1h32v18z" fill="url(#cdl-brit)"/>
    <path d="M-21 1L0-18 21 1z" fill="#A85A1E"/><path d="M-21 1L0-18 21 1" stroke="#fff" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
    <path d="M-20 1.6q2 3 4 0t4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${[
      [-10, -6],
      [-4, -11],
      [4, -11],
      [10, -6],
      [0, -6],
    ]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${CANDY_SQUARE_COLORS[i]}"/>`)
      .join('')}
    <rect x="9" y="-17" width="5.6" height="10" fill="#C98A4B"/><rect x="8.4" y="-18" width="6.8" height="2" fill="#fff"/><path d="M11.8-20q-3-3 0-6t0-6" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/>
    <path d="M-4.4 17V8a4.4 4.4 0 0 1 8.8 0v9z" fill="#7A3410"/><path d="M-4.4 17V8a4.4 4.4 0 0 1 8.8 0" stroke="#FF8DC1" stroke-width="1.2" fill="none"/><circle cx="2.4" cy="12" r=".8" fill="#F7C52A"/>
    ${[-10, 10].map(x => `<rect x="${x - 3.6}" y="2" width="7.2" height="7" rx="1.2" fill="#BFE8FF" stroke="#fff" stroke-width="1.2"/><path d="M${x} 2v7M${x - 3.6} 5.5h7.2" stroke="#fff" stroke-width=".8"/><path d="M${x - 3.6} 2q1.8 3 0 7M${x + 3.6} 2q-1.8 3 0 7" stroke="#FF8DC1" stroke-width="1.2" fill="none"/>`).join('')}
    ${[
      [-12, 13.6],
      [-7, 14.6],
      [8, 14],
      [12.6, 13.4],
    ]
      .map(
        ([x, y]) =>
          `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.1" fill="#8A5A2E"/><path d="M${x - 1} ${y}h2" stroke="#C98A4B" stroke-width=".4"/>`,
      )
      .join('')}
    ${[-32, -28, -24, 24, 28, 32].map(x => `<path d="M${x - 2} 17l2-7 2 7z" fill="#F7C52A"/><path d="M${x - 1.3} 14.6l1.3-4.6 1.3 4.6z" fill="#F48A1F"/><path d="M${x - 0.6} 11.6l.6-1.6.6 1.6z" fill="#fff"/>`).join('')}<path d="M-34 13.6H-22M22 13.6H34" stroke="#fff" stroke-width=".9"/>`,
  licTree:
    h => `<ellipse cy="${h}" rx="6" ry="1.4" fill="#000" opacity=".15"/><path d="M0 ${h}C-5 ${h * 0.5} 5 ${h * 0.1} 0 -${h * 0.3}" stroke="#141012" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M0 ${h}C-5 ${h * 0.5} 5 ${h * 0.1} 0 -${h * 0.3}" stroke="#4A3E44" stroke-width="4.4" fill="none" stroke-dasharray=".9 2.2"/>
    ${[
      [-1, -11, -13],
      [1, 11, -13],
      [0, 2, -16],
    ]
      .map(
        ([s, ex, ey]) =>
          `<path d="M0-${h * 0.3}q${ex * 0.4} -3 ${ex} ${ey}" stroke="#141012" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
      )
      .join('')}
    ${[
      [-11, -13 - h * 0.3],
      [11, -13 - h * 0.3],
      [2, -16 - h * 0.3],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${candyFixed(y)}" r="3.4" fill="#141012"/><circle cx="${x}" cy="${candyFixed(y)}" r="2.4" fill="none" stroke="#E8333C" stroke-width="1.1" stroke-dasharray="2.4 1.2"/><circle cx="${x}" cy="${candyFixed(y)}" r="1" fill="#FF8DC1"/>`,
      )
      .join('')}`,
  licWheel: () =>
    `<circle r="5" fill="#141012"/><path d="M0 0m-3.6 0a3.6 3.6 0 1 1 7.2 0a2.6 2.6 0 1 1-5.2 0a1.4 1.4 0 1 1 2.8 0" stroke="#4A3E44" stroke-width="1" fill="none"/><circle r="1" fill="#FF5FA2"/>`,
  falls:
    () => `<path d="M-20 16c0-6 4-8 20-8s20 2 20 8z" fill="#5A2E12"/><ellipse cy="13" rx="19" ry="4.4" fill="url(#cdl-choc)"/>
    <path d="M-16-12h24l4 6v8h-30z" fill="#C98A4B"/><path d="M-16-12h24l4 6" stroke="#E8B26A" stroke-width="1.6" fill="none"/>${[
      [-12, -6],
      [-4, -8],
      [4, -5],
    ]
      .map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="3" rx=".6" fill="#B5751D"/>`)
      .join('')}
    <path d="M-8 0q-1 7 0 13h12q1-6 0-13z" fill="url(#cdl-choc)"/><path d="M-5 0q-.6 7 0 13M-1 0v13M2.4 0q.6 7 0 13" stroke="#B87443" stroke-width=".9" fill="none"/>
    <path d="M-12 12q2-3 4 0M6 12q2-3 4 0" stroke="#B87443" stroke-width="1" fill="none"/>${[
      [-14, 9],
      [12, 10],
      [-6, 9],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#7A4420"/>`)
      .join('')}`,
  lolly: (r, c, h) =>
    `<path d="M0 0v${h}" stroke="#D8D0D4" stroke-width="${candyFixed(r * 0.32)}" stroke-linecap="round"/><path d="M0 0v${h}" stroke="#fff" stroke-width="${candyFixed(r * 0.18)}" stroke-linecap="round"/><circle cy="-${r * 0.2}" r="${r}" fill="${c}"/><path d="M0-${r * 0.2}m-${candyFixed(r * 0.74)} 0a${candyFixed(r * 0.74)} ${candyFixed(r * 0.74)} 0 0 1 ${candyFixed(r * 1.48)} 0a${candyFixed(r * 0.5)} ${candyFixed(r * 0.5)} 0 0 1-${candyFixed(r)} 0a${candyFixed(r * 0.25)} ${candyFixed(r * 0.25)} 0 0 1 ${candyFixed(r * 0.5)} 0" stroke="#fff" stroke-width="${candyFixed(r * 0.2)}" fill="none" opacity=".92"/><circle cy="-${r * 0.2}" r="${r}" fill="url(#cdl-shade)"/><circle cy="-${r * 0.2}" r="${r}" fill="url(#cdl-shine)"/>`,
  grass: () =>
    `<path d="M-4 0l1-4 1 4M0 0l1.4-5 1 5M3 0l1-3.4 1 3.4" stroke="#3FAE5A" stroke-width="1" fill="none" stroke-linecap="round"/>`,
  iceSea:
    () => `<path d="M-50 2c2-10 30-14 50-14s50 6 50 14-22 14-50 14-52-4-50-14z" fill="#fff"/><path d="M-46 2c2-8 28-11 46-11s46 5 46 11-20 11-46 11-48-3-46-11z" fill="url(#cdl-water)"/>
    <path d="M-38 4q4-3 8 0t8 0t8 0t8 0M6 7q4-3 8 0t8 0t8 0t8 0" stroke="#fff" stroke-width="1.3" fill="none" opacity=".9"/>
    ${[
      [-28, 0, '#FFC2D9', 7],
      [-16, -2, '#FFF4DE', 5.6],
      [28, -1, '#C9A0DC', 7],
      [38, 3, '#FFF4DE', 4.6],
      [16, 4, '#A8E6B8', 4.4],
    ]
      .map(
        ([x, y, c, r]) =>
          `<path d="M${x - r} ${y + 3}a${r} ${r} 0 0 1 ${r * 2} 0q-${candyFixed(r * 0.5)} 2.4-${r} 0t-${r} 0z" fill="${c}"/><path d="M${x - r} ${y + 3}a${r} ${r} 0 0 1 ${r * 2} 0z" fill="url(#cdl-shine)"/>`,
      )
      .join('')}
    <g transform="translate(2,-4) rotate(-10)"><path d="M-9 3h18l-9 10z" fill="#E2A24C"/><path d="M-6 5l6 6M0 4l5 5M-3 7l6-4M3 8l-6-4" stroke="#B5751D" stroke-width=".6"/>${glossyBall(0, 0, 5.6, '#FFC2D9')}<path d="M0-5v-12" stroke="#B5751D" stroke-width=".8"/><path d="M0-17l8 6h-8z" fill="#F2D6A2" stroke="#D9B47A" stroke-width=".5"/>${glossyBall(1.4, -5.6, 1.5, '#E8333C')}</g>
    <path d="M-42-6l4-3 4 3" stroke="#fff" stroke-width="1" fill="none"/>`,
  cupcake: (
    c,
    w,
  ) => `<ellipse cy="14.4" rx="10" ry="1.6" fill="#000" opacity=".15"/><path d="M-9 2h18l-3 12h-12z" fill="${w || '#F4A3C5'}"/><path d="M-6.6 2l1 12M-2.4 2l.4 12M2 2l-.2 12M6 2l-.8 12" stroke="#000" stroke-opacity=".12" stroke-width="1.2"/>
    <path d="M-11 3c-2-6 3-9 6-8 1-5 9-5 10 0 3-1 8 2 6 8z" fill="${c || '#FFF4DE'}"/><path d="M-11 3c-2-6 3-9 6-8 1-5 9-5 10 0 3-1 8 2 6 8z" fill="url(#cdl-shine)"/>${glossyBall(0, -8.4, 2.6, '#E8333C')}<path d="M0-11q1-3 3-3" stroke="#2EA94E" stroke-width=".8" fill="none"/>
    <path d="M-2.2 14V9.4a2.2 2.2 0 0 1 4.4 0V14z" fill="#8A3B12"/><rect x="-7.4" y="6" width="3.4" height="3.4" rx=".8" fill="#BFE8FF" stroke="#fff" stroke-width=".7"/><rect x="4" y="6" width="3.4" height="3.4" rx=".8" fill="#BFE8FF" stroke="#fff" stroke-width=".7"/>
    ${[
      [-6, -1, '#2F7FDB'],
      [-2, -3, '#F7C52A'],
      [4, -1, '#2EA94E'],
      [7, -3, '#8E4CC9'],
      [1, 0, '#E8333C'],
    ]
      .map(
        ([x, y, cc]) =>
          `<rect x="${x}" y="${y}" width="2.4" height=".9" rx=".45" fill="${cc}" transform="rotate(30 ${x} ${y})"/>`,
      )
      .join('')}`,
  cotton: c =>
    `<ellipse cy="14" rx="7" ry="1.4" fill="#000" opacity=".12"/><path d="M0 14v-12" stroke="#E2C8A2" stroke-width="2.2" stroke-linecap="round"/><path d="M-.6 14v-12" stroke="#fff" stroke-width=".6" opacity=".6"/>${[
      [-5, -2, 6],
      [5, -2, 6],
      [0, -8, 7],
      [-3, -12, 4.4],
      [4, -11, 4.4],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
      .join('')}<circle cx="-2" cy="-9" r="7" fill="url(#cdl-shine)"/>`,
  jelly: () =>
    `<ellipse cy="4" rx="12" ry="6.4" fill="#3E9A35"/><ellipse cx="-2" cy="1" rx="9" ry="5.4" fill="#5DBB4A"/><ellipse cx="-2" cy="1" rx="9" ry="5.4" fill="url(#cdl-shine)"/>${[
      [-7, 2, '#E8333C', 20],
      [-2, -1, '#F7C52A', -30],
      [3, 3, '#8E4CC9', 10],
      [6, 0, '#F48A1F', -15],
      [0, 4, '#2F7FDB', 40],
      [-5, -2, '#FF5FA2', 60],
    ]
      .map(
        ([x, y, c, r]) =>
          `<ellipse cx="${x}" cy="${y}" rx="2.3" ry="1.4" fill="${c}" transform="rotate(${r} ${x} ${y})"/><ellipse cx="${x - 0.6}" cy="${y - 0.5}" rx=".8" ry=".4" fill="#fff" opacity=".7" transform="rotate(${r} ${x} ${y})"/>`,
      )
      .join('')}`,
  wrap: (c, r) =>
    `<g transform="rotate(${r})"><path d="M-9-3.4l3.6 3.4-3.6 3.4zM9-3.4l-3.6 3.4 3.6 3.4z" fill="${c}"/><path d="M-9-3.4l3.6 3.4-3.6 3.4zM9-3.4l-3.6 3.4 3.6 3.4z" fill="#fff" opacity=".25"/><ellipse rx="5" ry="3.6" fill="${c}"/><ellipse rx="5" ry="3.6" fill="url(#cdl-shine)"/><path d="M-3-1.2q3 2 6 0" stroke="#fff" stroke-width=".8" fill="none" opacity=".8"/></g>`,
  flower: c =>
    `${[0, 1, 2, 3, 4].map(k => `<circle cx="${candyFixed(Math.cos(k * 1.256) * 2.6)}" cy="${candyFixed(Math.sin(k * 1.256) * 2.6)}" r="2" fill="${c}"/>`).join('')}<circle r="1.4" fill="#F7C52A"/><circle r="1.4" fill="url(#cdl-shine)"/>`,
  mallow: () =>
    `<ellipse cy="5.6" rx="15" ry="1.8" fill="#000" opacity=".12"/>${[
      [-6, -4, 12, 9, '#fff'],
      [3, -8, 10, 8, '#FFE3F1'],
      [-13, -1, 9, 7, '#FFF4DE'],
    ]
      .map(
        ([x, y, w, h, c]) =>
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${candyFixed(h * 0.42)}" fill="${c}" stroke="#E6D6DE" stroke-width=".7"/><rect x="${x + 1}" y="${y + 0.8}" width="${w - 2}" height="${candyFixed(h * 0.35)}" rx="${candyFixed(h * 0.18)}" fill="#fff" opacity=".8"/>`,
      )
      .join('')}`,
  cloud: () =>
    `<g opacity=".97"><circle cx="-8" cy="2" r="6" fill="#FFD1E8"/><circle cx="0" cy="-2" r="8" fill="#FFE3F1"/><circle cx="9" cy="2" r="6" fill="#E3D6FF"/><rect x="-14" y="2" width="29" height="6" rx="3" fill="#FFE3F1"/><circle cx="-2" cy="-4" r="5" fill="url(#cdl-shine)"/></g>`,
  donut: () =>
    `<ellipse cy="6.6" rx="7" ry="1.4" fill="#000" opacity=".15"/><circle r="6.6" fill="#D99A55"/><path d="M-5.8-1a5.9 5.9 0 0 1 11.6 0c-1 1.6-2 .4-3 1.4s-2-.6-3 .4-2-.4-3 .4-1.2-1.6-2.6-2.2z" fill="#FF8DC1"/><path d="M-5.8-1a5.9 5.9 0 0 1 11.6 0" fill="url(#cdl-shine)"/><circle r="2.1" fill="#A8E59A" stroke="#C98A4B" stroke-width=".6"/>${[
      [-3, -3.6, '#fff'],
      [2, -4.4, '#2F7FDB'],
      [4, -1.6, '#F7C52A'],
      [-4.6, -1.4, '#2EA94E'],
    ]
      .map(([x, y, c]) => `<rect x="${x}" y="${y}" width="1.8" height=".7" rx=".35" fill="${c}"/>`)
      .join('')}`,
};
const candySceneryImage = (k, x, y, w, ar) => {
  const u = (window.GameArt || {})[k];
  if (!u) return null;
  const h = w * ar;
  return `<image href="${u}" x="${(x - w / 2).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" filter="url(#cdl-sh)"/>`;
};
const candyGumballs = (x, y, n, sd) => {
    let art = '',
      k = sd;
    const R = () => (k = (k * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < n; i++) {
      const a = R() * 6.28,
        r = R() * 6,
        w = 5 + R() * 2.6;
      art +=
        candySceneryImage('cl_gb' + ((sd + i) % 6), x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 0.5, w, 1) || '';
    }
    return art;
  },
  candyCanePicture = (x, y, h, flip) => {
    const u = (window.GameArt || {}).cl_cane1;
    if (!u) return '';
    const w = h * 0.67;
    return `<image href="${u}" x="${candyFixed(flip ? -x - w / 2 : x - w / 2)}" y="${candyFixed(y - h)}" width="${candyFixed(w)}" height="${candyFixed(h)}"${flip ? ' transform="scale(-1,1)"' : ''} filter="url(#cdl-sh)"/>`;
  };

/* wooden signpost like the 1984 board: plank with a pointed end on a post */
const candySign = (x, y, t, left) => {
  const w = Math.round(t.length * 3.15 + 12),
    d = left ? -1 : 1;
  return `<g transform="translate(${candyFixed(x)},${candyFixed(y)})" filter="url(#cdl-sh)"><rect x="-1.5" y="2" width="3" height="11" rx="1" fill="#8A5A2E" stroke="#3B2230" stroke-width=".6"/>
  <path d="M${candyFixed((-w / 2) * d)} -5.6H${candyFixed((w / 2 - 4) * d)}L${candyFixed((w / 2) * d)} 0L${candyFixed((w / 2 - 4) * d)} 5.6H${candyFixed((-w / 2) * d)}Z" fill="#6E4420" stroke="#241410" stroke-width=".9" stroke-linejoin="round"/>
  <path d="M${candyFixed((-w / 2) * d + 2 * d)} -2.6H${candyFixed((w / 2 - 7) * d)}M${candyFixed((-w / 2) * d + 3 * d)} 3H${candyFixed((w / 2 - 9) * d)}" stroke="#C98A4B" stroke-width=".5"/>
  <text y="2.1" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="5.6" fill="#FFF6E4" stroke="#5A3416" stroke-width=".9" paint-order="stroke" letter-spacing=".1">${t}</text></g>`;
};
/* classic scenery for the winding path: every place in its own pocket of grass */
function candySceneryClassic() {
  const state = CANDY_SCENERY;
  let art = '',
    lollipops = '';
  const picture = (k, x, yb, h, ar, flip) => {
    const u = (window.GameArt || {})[k];
    if (!u) return '';
    const w = h / ar;
    return `<image href="${u}" x="${candyFixed(flip ? -x - w / 2 : x - w / 2)}" y="${candyFixed(yb - h)}" width="${candyFixed(w)}" height="${candyFixed(h)}"${flip ? ' transform="scale(-1,1)"' : ''} filter="url(#cdl-sh)"/>`;
  };
  /* Candy Castle top left, the road ends at its side */
  art +=
    '<path d="M158 50C148 51 138 56 128 64" fill="none" stroke="#3B2230" stroke-width="11.5" stroke-linecap="round" opacity=".18"/><path d="M158 50C148 51 138 56 128 64" fill="none" stroke="#FFE38A" stroke-width="9" stroke-linecap="round"/><path d="M158 50C148 51 138 56 128 64" fill="none" stroke="#F2B84B" stroke-width="9" stroke-dasharray="1.2 5.4"/>';
  art +=
    '<defs><radialGradient id="cdlHalo"><stop offset="0" stop-color="#FFF3A0"/><stop offset=".55" stop-color="#FFE1F3" stop-opacity=".65"/><stop offset="1" stop-color="#FFE1F3" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse class="cdl-halo" cx="90" cy="62" rx="78" ry="62" fill="url(#cdlHalo)"/>' +
    ['#FF5A6E', '#FF9F43', '#FFD93D', '#5ED17A', '#4DA8FF', '#A07BFF']
      .map((c, i) => {
        const r = 66 - i * 2.6;
        return `<path d="M${90 - r} 104A${r} ${r} 0 0 1 ${90 + r} 104" fill="none" stroke="${c}" stroke-width="2.8" opacity=".7"/>`;
      })
      .join('');
  art += picture('cl_castle', 90, 99, 97, 0.994);
  /* Molasses Swamp inside the top loop */
  art += picture('cl_swamp', 258, 110, 58, 0.951);
  lollipops += candySign(194, 90, 'Molasses Swamp');
  /* Lollipop Woods in the big middle pocket, Ice Cream Sea beside it */
  art += picture('cl_lolli', 130, 198, 64, 1.013) + picture('cla_lolli', 294, 177, 40, 1.044, 1);
  lollipops += candySign(130, 125, 'Lollipop Woods');
  art += candyTransform(222, 172, 0.95, state.iceSea());
  lollipops += candySign(222, 144, 'Ice Cream Sea');
  /* Peanut Brittle House and the Licorice Forest between the middle rows */
  art += picture('cl_house', 290, 281, 62, 0.943);
  lollipops += candySign(286, 206, 'Peanut Brittle House');
  art +=
    candyTransform(180, 284, 1, state.licTree(10), 1) +
    candyTransform(200, 288, 0.85, state.licTree(9), 1) +
    candyTransform(220, 284, 0.75, state.licTree(8), 1) +
    candyTransform(160, 288, 1, state.licWheel()) +
    candyTransform(236, 289, 0.8, state.licWheel());
  lollipops += candySign(200, 244, 'Licorice Forest', 1);
  /* Gumdrop Mountains on the right of the Gumdrop Pass, a second range inside the hairpin */
  art += picture('cl_mts', 200, 397, 62, 0.904) + picture('cla_mts', 296, 366, 50, 0.872, 1);
  lollipops += candySign(268, 352, 'Gumdrop Mountains', 1);
  /* Peppermint Forest in the bottom right bend */
  art +=
    picture('cl_canes', 282, 452, 56, 0.936) +
    candyTransform(326, 452, 1, state.mint(4.4), 1) +
    candyTransform(236, 450, 1, state.mint(3.4), 1);
  lollipops += candySign(282, 389, 'Peppermint Forest', 1);
  /* Gingerbread Plum Tree by the start */
  art +=
    candyTransform(44, 446, 1.8, state.plumTree(), 1) +
    candyTransform(92, 446, 1, state.cupcake('#FFF4DE', '#F4A3C5'), 1) +
    candyGumballs(24, 446, 4, 41);
  lollipops += candySign(58, 392, 'Gingerbread Plum Tree');
  /* small things in the leftover grass */
  art +=
    candyTransform(26, 226, 0.9, state.cotton('#FFC2D9')) +
    candyTransform(40, 250, 0.75, state.cotton('#BFE8FF')) +
    candyTransform(18, 180, 0.7, state.cotton('#D9C8FF'));
  art += candyCanePicture(342, 40, 16) + candyCanePicture(352, 180, 13, 1) + candyCanePicture(150, 462, 12);
  art +=
    '<g class="cdl-drift">' +
    candyTransform(330, 24, 0.8, state.cloud()) +
    '</g><g class="cdl-drift" style="animation-delay:-7s">' +
    candyTransform(196, 18, 0.7, state.cloud()) +
    '</g>';
  lollipops +=
    '<g pointer-events="none">' +
    [
      [36, 18],
      [142, 10],
      [22, 70],
      [158, 84],
      [104, 146],
      [168, 170],
      [250, 190],
      [196, 206],
      [326, 232],
      [262, 262],
      [150, 330],
      [312, 318],
      [214, 372],
      [258, 426],
      [318, 430],
      [26, 384],
      [84, 414],
      [232, 70],
      [300, 56],
      [70, 250],
      [330, 140],
      [124, 470],
    ]
      .map(
        ([x, y], i) =>
          `<g transform="translate(${x} ${y}) scale(${(1.5 + (i % 3) * 0.45).toFixed(2)})"><path class="cdl-tw" style="animation-delay:${-(i * 0.37) % 2.6}s;animation-duration:${2.2 + (i % 4) * 0.35}s" d="M0-4.2L1-1 4.2 0 1 1 0 4.2-1 1-4.2 0-1-1Z" fill="${i % 3 ? '#FFFFFF' : '#FFF2A8'}" stroke="#FFC93C" stroke-width=".4"/></g>`,
      )
      .join('') +
    '</g>';
  CANDY_LABELS = lollipops;
  return art;
}
let CANDY_LABELS = '';
function candyCastle() {
  return `<g transform="translate(${CANDY_CASTLE[0] + 6},${CANDY_CASTLE[1] + 2}) scale(.8)" filter="url(#cdl-sh)">
  <path d="M-46 30a46 30 0 0 1 92 0" stroke="url(#cdl-rb)" stroke-width="5" fill="none" opacity=".55" transform="translate(0,-34)"/>
  <ellipse cy="30" rx="40" ry="5" fill="#BFE8FF" stroke="#fff"/>
  <path d="M-30 28V-2h60v30z" fill="#FFB6D9"/><path d="M-30 28V-2h60v30z" fill="url(#cdl-shade)"/><path d="M-30-2h60v4c-4 4-6-2-10 2s-6-2-10 2-6-2-10 2-6-2-10 2-6-2-10 2-4-2-10 0z" fill="#fff"/>
  ${[-30, -20, -10, 0, 10, 20].map(x => `<rect x="${x}" y="-8" width="6" height="7" fill="#FFB6D9"/>${glossyBall(x + 3, -9, 1.7, CANDY_SQUARE_COLORS[((x + 30) / 10) % 6])}`).join('')}
  ${[
    [-36, -24, '#8E4CC9'],
    [24, -24, '#2F7FDB'],
  ]
    .map(
      ([x, y, c]) =>
        `<rect x="${x}" y="${y}" width="12" height="52" rx="2" fill="#FFC9E3"/><rect x="${x}" y="${y}" width="12" height="52" rx="2" fill="url(#cdl-shade)"/><path d="M${x} ${y + 6}h12" stroke="#fff" stroke-width="2" stroke-dasharray="2.4 1.6"/><path d="M${x - 2} ${y}l8-15 8 15z" fill="${c}"/><path d="M${x + 2} ${y - 6}l4-8 4 8z" fill="#fff" opacity=".25"/>${glossyBall(x + 6, y - 16, 2, '#F7C52A')}<rect x="${x + 3.6}" y="${y + 12}" width="4.8" height="7" rx="2.4" fill="#BFE8FF" stroke="#fff"/>`,
    )
    .join('')}
  <rect x="-9" y="-34" width="18" height="62" rx="2" fill="#FFD6EA"/><path d="M-9-28h18" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 2"/>
  <path d="M-12-34l12-20 12 20z" fill="#E8333C"/><path d="M-12-34l12-20 12 20" stroke="#fff" stroke-width="1" fill="none" stroke-dasharray="2 2"/><path d="M0-54v-7" stroke="#8A5A2E" stroke-width="1"/><path d="M0-61h8l-2.4 2.6 2.4 2.6H0z" fill="#F7C52A"/>
  <circle cy="-16" r="4.4" fill="#BFE8FF" stroke="#fff" stroke-width="1.2"/><path d="M-1.6-17.4q1.6-1.4 3.2 0" stroke="#fff" stroke-width=".8" fill="none"/>
  <path d="M-8 28V12a8 8 0 0 1 16 0v16z" fill="#B5651D"/><path d="M-8 28V12a8 8 0 0 1 16 0" stroke="#F7C52A" stroke-width="1.4" fill="none"/><path d="M0 4v24" stroke="#8A3B12" stroke-width=".8"/>
  ${[-26, -19, 19, 26].map((x, i) => glossyDrop(x, 8, 3, CANDY_SQUARE_COLORS[i + 1])).join('')}
  ${[
    [-48, 24],
    [48, 24],
  ]
    .map(([x, y]) => `<g transform="translate(${x},${y})">${CANDY_SCENERY.lolly(4.4, '#FF5FA2', 8)}</g>`)
    .join('')}</g>`;
}
/* Modern Candy Land: gummy bears, sour straws, cotton candy, fondue, bubble gum, cookies */
const CANDY_PICS = {
  classic: {
    9: ['tree', 'Gingerbread Plum Tree'],
    20: ['mint', 'Peppermint Forest'],
    42: ['gum', 'Gumdrop Mountains'],
    69: ['nut', 'Peanut Brittle House'],
    92: ['lolly', 'Lollipop Woods'],
    102: ['ice', 'Ice Cream Sea'],
  },
  modern: {
    9: ['bear', 'Gummy Bear Grove'],
    20: ['straw', 'Sour Straw Forest'],
    42: ['cotton', 'Cotton Candy Mountains'],
    69: ['cookie', 'Cookie Cottage'],
    92: ['lolly', 'Lollipop Woods'],
    102: ['ice', 'Ice Cream Sea'],
  },
};
const CANDY_WORDS = {
  classic: { stuck: 'licorice', Stuck: 'Licorice', pass: 'Gumdrop Pass', sq: 'black licorice square' },
  modern: { stuck: 'gum', Stuck: 'Bubble gum', pass: 'Cotton Candy Pass', sq: 'pink bubble gum square' },
};
let candyTheme = 'classic';
function useCandyTheme(game) {
  candyTheme = game && game.th === 'modern' ? 'modern' : 'classic';
  candyGeometry(candyTheme);
  const P2 = CANDY_PICS[candyTheme];
  Object.keys(CANDY_PICTURE).forEach(k => (CANDY_PICTURE[k] = P2[k]));
  CANDY_SHORT[34][1] = CANDY_WORDS[candyTheme].pass;
}
const candyWordFor = k => CANDY_WORDS[candyTheme][k];
/* modern card / square icons */
const gumBear = (c, s) =>
  `<g fill="${c}" fill-opacity=".9" stroke="#000" stroke-opacity=".18" stroke-width=".5"><circle cx="-4" cy="-8.4" r="2.4"/><circle cx="4" cy="-8.4" r="2.4"/><circle cx="-6.4" cy="0" r="2.5"/><circle cx="6.4" cy="0" r="2.5"/><circle cx="-4" cy="9.4" r="2.8"/><circle cx="4" cy="9.4" r="2.8"/><ellipse cy="3.6" rx="6.2" ry="7"/><circle cy="-4.6" r="5.2"/></g><ellipse cx="-2" cy="-6.4" rx="1.6" ry="2.4" fill="#fff" opacity=".55"/><ellipse cx="-2.4" cy="2" rx="1.6" ry="3.4" fill="#fff" opacity=".35"/><circle cx="-1.8" cy="-4.4" r=".7" fill="#000" opacity=".35"/><circle cx="1.8" cy="-4.4" r=".7" fill="#000" opacity=".35"/><ellipse cy="-2.4" rx="1.2" ry=".8" fill="#000" opacity=".2"/>`;
const sourStraw = (h, cols, a) => {
  const w = 5.4,
    sw = w / cols.length;
  return `<g transform="rotate(${a || 0})">${cols.map((c, i) => `<rect x="${candyFixed(-w / 2 + i * sw)}" y="${-h}" width="${candyFixed(sw + 0.05)}" height="${h}" fill="${c}"/>`).join('')}<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="url(#cdl-sug)"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="url(#cdl-shine)" opacity=".7"/><path d="M${-w / 2} ${-h}l${w} -1.6" stroke="#fff" stroke-width=".6" opacity=".8"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".4"/></g>`;
};
const SS = [
  ['#E8333C', '#F7C52A', '#2EA94E', '#2F7FDB'],
  ['#FF5FA2', '#F48A1F', '#F7C52A', '#8E4CC9'],
  ['#2EA94E', '#2F7FDB', '#8E4CC9', '#E8333C'],
];
Object.assign(CANDY_ICON, {
  bear: gumBear('#E8333C'),
  straw: `<g transform="translate(-5,10)">${sourStraw(20, SS[0], -14)}</g><g transform="translate(0,11)">${sourStraw(22, SS[1], 0)}</g><g transform="translate(5,10)">${sourStraw(19, SS[2], 14)}</g>`,
  cotton: `<path d="M-2.6 2L0 12 2.6 2z" fill="#fff" stroke="#D8C8D0" stroke-width=".5"/><path d="M-1.6 4l3.2 1.4M-1 7l2 1" stroke="#9FD8F5" stroke-width=".8"/>${[
    [-4, -2, 4.4, '#FFB3D9'],
    [4, -2, 4.4, '#A9D8FF'],
    [0, -6, 5.4, '#FFC9E6'],
    [-2, 1, 3.4, '#D3B8FF'],
    [3, 1, 3.4, '#FFB3D9'],
  ]
    .map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
    .join('')}<circle cx="-2" cy="-6" r="3" fill="#fff" opacity=".5"/>`,
  cookie: `<path d="M0-10a10 10 0 1 0 9.2 6.2a3 3 0 0 1-3.4-3.4a3 3 0 0 1-3.4-2.6z" fill="#D9A15E"/><path d="M0-10a10 10 0 1 0 9.2 6.2a3 3 0 0 1-3.4-3.4a3 3 0 0 1-3.4-2.6z" fill="url(#cdl-shine)" opacity=".5"/>${[
    [-4, -4],
    [2, -1],
    [-1, 4],
    [5, 4],
    [-6, 2],
    [1, -6],
  ]
    .map(([x, y]) => `<path d="M${x - 1.4} ${y + 1}l1.4-2.4 1.4 2.4z" fill="#4A2412"/>`)
    .join('')}`,
  gumspot: `<path d="M-7 3c-2-4 1-7 4-6 1-3 6-3 7 0 3-1 5 3 3 6-1 3-12 3-14 0z" fill="#FF7FC0"/><circle cx="2" cy="-4" r="4.4" fill="#FFB3DA" stroke="#FF7FC0" stroke-width=".6"/><circle cx="1" cy="-5.4" r="1.2" fill="#fff" opacity=".8"/>`,
});
/* modern scenery pieces */
const CANDY_MODERN = {
  bears: () =>
    `<ellipse cy="15" rx="26" ry="2.8" fill="#000" opacity=".14"/>${[
      [-17, 6, 0.7, '#2EA94E'],
      [17, 6, 0.72, '#F7C52A'],
      [-8, 9, 0.6, '#F48A1F'],
      [9, 10, 0.58, '#F4F4F4'],
      [0, 0, 1.12, '#E8333C'],
      [-25, 10, 0.5, '#8E4CC9'],
      [25, 10, 0.5, '#FF5FA2'],
    ]
      .map(([x, y, s, c]) => `<g transform="translate(${x},${y}) scale(${s})">${gumBear(c)}</g>`)
      .join(
        '',
      )}${[-20, -2, 14].map(x => `<path d="M${x - 3} 15l1-3.4 1 3.4M${x} 15l1.2-4 1 4M${x + 3} 15l.8-3 1 3" stroke="#3FAE5A" stroke-width=".9" fill="none"/>`).join('')}`,
  straws: () => `<ellipse cy="15" rx="40" ry="2.6" fill="#000" opacity=".12"/>${[
    [-32, 15, 24, -8, 0],
    [-22, 15, 30, 4, 1],
    [-11, 15, 22, -4, 2],
    [0, 15, 32, 6, 0],
    [11, 15, 26, -6, 1],
    [22, 15, 29, 3, 2],
    [33, 15, 21, -5, 0],
  ]
    .map(([x, y, h, a, k]) => `<g transform="translate(${x},${y})">${sourStraw(h, SS[k], a)}</g>`)
    .join('')}
    <path d="M-38 10q8-14 16-2" stroke="${SS[1][0]}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-38 10q8-14 16-2" stroke="${SS[1][2]}" stroke-width="1.2" fill="none" stroke-dasharray="2 1.6"/>`,
  cottonMts: () => {
    const peak = (cx, base, h, w, cs) => {
      let art = '';
      for (let r = 0; r < 5; r++) {
        const y = base - (r * h) / 5,
          n = Math.max(1, 5 - r),
          span = w * (1 - r / 5);
        for (let i = 0; i < n; i++) {
          const x = cx - span / 2 + (n === 1 ? span / 2 : (i * span) / (n - 1));
          art += `<circle cx="${candyFixed(x)}" cy="${candyFixed(y)}" r="${candyFixed(w / 7 + 1.6 - r * 0.4)}" fill="${cs[(i + r) % cs.length]}"/>`;
        }
      }
      return (
        art +
        `<circle cx="${candyFixed(cx - w * 0.12)}" cy="${candyFixed(base - h * 0.62)}" r="${candyFixed(w / 9)}" fill="#fff" opacity=".45"/>`
      );
    };
    return `${peak(-34, 14, 26, 34, ['#FFB3D9', '#FFC9E6', '#FF9ECF'])}${peak(26, 14, 28, 36, ['#A9D8FF', '#C2E4FF', '#94CCF7'])}${peak(-4, 16, 38, 44, ['#FFC9E6', '#D3B8FF', '#FFB3D9', '#E3D3FF'])}${[
      [-46, -4],
      [44, -6],
      [-14, -20],
      [16, -10],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y - 3}v6M${x - 3} ${y}h6" stroke="#fff" stroke-width="1" stroke-linecap="round"/>`,
      )
      .join('')}`;
  },
  fondue:
    () => `<path d="M-42 4c4-10 24-13 42-11s40 3 42 11-14 11-42 11-46-2-42-11z" fill="#2A1408"/><path d="M-38 4c4-8 22-10 38-9s36 2 38 9-12 8-38 8-42-1-38-8z" fill="url(#cdl-choc)"/><path d="M-30 1q12-6 26-3" stroke="#C88A5A" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>
    ${[
      [-16, 3, 2.2],
      [18, 5, 1.6],
      [4, 7, 1.2],
      [-26, 6, 1.4],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7A4420" stroke="#B87443" stroke-width=".6"/>`)
      .join('')}
    ${[
      [-8, 2, '#fff'],
      [10, 1, '#FFE3F1'],
      [25, 4, '#fff'],
    ]
      .map(
        ([x, y, c]) =>
          `<rect x="${x - 3}" y="${y - 2.6}" width="6" height="5" rx="2" fill="${c}" stroke="#E6D6DE" stroke-width=".5" transform="rotate(12 ${x} ${y})"/><path d="M${x - 3} ${y + 1}h6" stroke="#5A2E12" stroke-width="1.6" transform="rotate(12 ${x} ${y})"/>`,
      )
      .join('')}
    ${[
      [-30, -4, -30],
      [30, -6, 25],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0 0v-16" stroke="#C9CFD7" stroke-width="1"/><path d="M-4 0c0-5 2-7 4-7s4 2 4 7c0 3-2 5-4 5s-4-2-4-5z" fill="#E8333C"/><path d="M-4 0c0 3 2 5 4 5s4-2 4-5c-2 1-6 1-8 0z" fill="#4A2412"/><path d="M-1.6-7l1.6-2.6 1.6 2.6z" fill="#2EA94E"/>${[
            [-2, -3],
            [1.6, -4],
            [0, -1],
          ]
            .map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".35" fill="#FFE3A0"/>`)
            .join('')}</g>`,
      )
      .join('')}`,
  gumball:
    () => `<ellipse cy="16" rx="12" ry="2" fill="#000" opacity=".15"/><path d="M-7 16l1.4-9h11.2l1.4 9z" fill="#E8333C"/><rect x="-2.6" y="9" width="5.2" height="3.4" rx=".8" fill="#C9CFD7"/><circle cy="10.6" r="1" fill="#8A8F98"/><rect x="-7" y="5.4" width="14" height="2.4" rx="1" fill="#C41E2A"/>
    <circle cy="-4" r="10" fill="#E8F6FF" fill-opacity=".55" stroke="#fff" stroke-width="1"/>${[
      [-5, -1, '#F7C52A'],
      [0, 1, '#2F7FDB'],
      [5, -1, '#2EA94E'],
      [-3, -6, '#FF5FA2'],
      [3, -6, '#F48A1F'],
      [0, -10, '#8E4CC9'],
      [-7, -6, '#2EA94E'],
      [7, -6, '#E8333C'],
      [-1, -3, '#E8333C'],
    ]
      .map(([x, y, c]) => glossyBall(x, y, 2.4, c))
      .join(
        '',
      )}<circle cy="-4" r="10" fill="url(#cdl-shine)"/><rect x="-1.6" y="-16" width="3.2" height="2.4" rx=".8" fill="#E8333C"/>`,
  bubble: (r, h) =>
    `<path d="M0 ${h}v-${h - r}" stroke="#3FAE5A" stroke-width="1"/><circle cy="-${r * 0.2}" r="${r}" fill="#FFB3DA" fill-opacity=".85" stroke="#FF7FC0" stroke-width=".6"/><circle cx="-${candyFixed(r * 0.35)}" cy="-${candyFixed(r * 0.55)}" r="${candyFixed(r * 0.25)}" fill="#fff" opacity=".8"/>`,
  cookieHouse: () => `<ellipse cy="17" rx="23" ry="2.4" fill="#000" opacity=".15"/>
    <rect x="-16" y="-1" width="32" height="18" rx="2" fill="#E2B270"/><rect x="-16" y="-1" width="32" height="18" rx="2" fill="url(#cdl-shade)"/>${[
      [-12, 3],
      [-5, 13],
      [6, 3],
      [12, 12],
      [-1, 6],
      [9, 8],
      [-13, 11],
    ]
      .map(([x, y]) => `<path d="M${x - 1.2} ${y + 0.8}l1.2-2 1.2 2z" fill="#4A2412"/>`)
      .join('')}
    <path d="M-22 1L0-19 22 1z" fill="#3A2116"/><path d="M-22 1L0-19 22 1z" fill="url(#cdl-shine)" opacity=".35"/>
    ${[
      [-12, -3],
      [-4, -3],
      [4, -3],
      [12, -3],
      [-8, -9],
      [0, -9],
      [8, -9],
      [-4, -14],
      [4, -14],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="3.3" fill="#D9A15E" stroke="#B5751D" stroke-width=".5"/><circle cx="${x - 1}" cy="${y - 0.6}" r=".7" fill="#4A2412"/><circle cx="${x + 1.2}" cy="${y + 0.8}" r=".6" fill="#4A2412"/>`,
      )
      .join('')}
    <path d="M-22 1L0-19 22 1" stroke="#FFF4E6" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M-21 1.8q1.6 3.4 3.2 0t3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0" stroke="#FFF4E6" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${glossyBall(0, -20, 2.4, '#E8333C')}
    <path d="M-4 17V9a4 4 0 0 1 8 0v8z" fill="#C98A4B"/><path d="M-3 10h6M-3 12.4h6M-3 14.8h6M0 6v11" stroke="#A86A36" stroke-width=".7"/>
    ${[-10, 10].map(x => `<circle cx="${x}" cy="6" r="3.6" fill="#BFE8FF" stroke="#D99A55" stroke-width="1.6"/><path d="M${x - 3.6} 6h7.2M${x} 2.4v7.2" stroke="#fff" stroke-width=".7"/>`).join('')}
    <g transform="translate(13,-12)"><rect x="-3" y="-4" width="6" height="8" fill="#3A2116"/><path d="M-3-1h6M-3 2h6" stroke="#F4EFE6" stroke-width="1"/><path d="M0-6q-3-3 0-6t0-6" stroke="#fff" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/></g>
    ${[-30, -24, 24, 30].map(x => `<g transform="translate(${x},14)"><circle r="3.4" fill="#D9A15E"/><circle cx="-1" cy="-1" r=".6" fill="#4A2412"/><circle cx="1.2" cy=".6" r=".6" fill="#4A2412"/></g>`).join('')}`,
  worm: (c1, c2, a) =>
    `<g transform="rotate(${a})"><path d="M-8 0q4-5 8 0t8 0" stroke="${c1}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M0 0q4 5 8 0" stroke="${c2}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-8 0q4-5 8 0t8 0" stroke="url(#cdl-sug)" stroke-width="3.4" fill="none"/></g>`,
};
function candySceneryModern() {
  const state = CANDY_SCENERY,
    models = CANDY_MODERN;
  let art = '',
    lollipops = '';
  /* gap A: cupcakes by START, Gummy Bear Grove beside square 9, Sour Straw Forest wrapping the first turn (square 20) */
  art +=
    candyTransform(64, 374, 0.95, state.cupcake('#FFF4DE', '#F4A3C5'), 1) +
    candyTransform(90, 372, 0.8, state.cupcake('#C9F2D6', '#9FD8F5'), 1) +
    candyTransform(110, 378, 1, state.flower('#FF5FA2')) +
    candyTransform(48, 380, 1, state.flower('#8E4CC9'));
  art += candyTransform(176, 377, 1, state.donut(), 1) + candyTransform(212, 368, 1, models.bears(), 1);
  art += candyTransform(290, 371, 0.98, models.straws(), 1);
  lollipops += candyLabel(176, 383.5, 'Gummy Bear Grove') + candyLabel(290, 355, 'Sour Straw Forest');
  /* gap B: Cotton Candy Mountains around Cotton Candy Pass and square 42, Chocolate Fondue Swamp */
  art += candyTransform(86, 314, 0.92, models.cottonMts(), 1);
  art +=
    candyTransform(258, 314, 0.86, models.fondue(), 1) +
    candyTransform(318, 320, 1, state.flower('#F48A1F')) +
    candyTransform(206, 322, 1, state.grass()) +
    candyTransform(222, 320, 1, state.grass());
  lollipops += candyLabel(92, 300, 'Cotton Candy Mountains') + candyLabel(258, 327, 'Chocolate Fondue Swamp');
  art +=
    candyTransform(70, 252, 0.95, models.gumball(), 1) +
    [
      [92, 256, 5, 9],
      [106, 252, 4, 12],
      [118, 258, 3.4, 7],
      [50, 262, 3, 6],
    ]
      .map(([x, y, r, h]) => candyTransform(x, y, 1, models.bubble(r, h)))
      .join('');
  art += candyTransform(290, 252, 1.05, models.cookieHouse(), 1);
  lollipops += candyLabel(86, 268, 'Bubble Gum Patch') + candyLabel(214, 266, 'Cookie Cottage');
  /* gap D: Lollipop Woods by square 92, cupcake village, marshmallows */
  art +=
    [
      [66, 202, 3.8, '#8E4CC9', 7],
      [80, 197, 6, '#FF5FA2', 10],
      [97, 191, 4.8, '#F7C52A', 12],
      [112, 198, 5.6, '#2F7FDB', 9],
      [128, 192, 4.4, '#2EA94E', 12],
      [143, 199, 5.2, '#F48A1F', 9],
      [156, 193, 3.6, '#E8333C', 10],
    ]
      .map(([x, y, r, c, h]) => candyTransform(x, y, 1, state.lolly(r, c, h), 1))
      .join('') +
    candyTransform(90, 208, 1, state.grass()) +
    candyTransform(120, 208, 1, state.grass());
  art +=
    candyTransform(194, 198, 0.9, state.cupcake('#FFC2D9', '#BFE8FF'), 1) +
    candyTransform(216, 195, 0.78, state.cupcake('#FFF4DE', '#F7C52A'), 1) +
    candyTransform(234, 201, 0.66, state.cupcake('#D9C8FF', '#FF8DC1'), 1);
  art +=
    candyTransform(266, 199, 1, state.mallow(), 1) +
    candyTransform(296, 200, 0.8, state.jelly()) +
    candyTransform(316, 194, 1, state.flower('#2F7FDB')) +
    candyTransform(250, 186, 1, state.flower('#FF5FA2'));
  lollipops += candyLabel(110, 180, 'Lollipop Woods');
  /* gap E: cotton candy grove, Ice Cream Sea beside square 102, sour gummy worms */
  art +=
    candyTransform(70, 140, 1, state.cotton('#FFC2D9')) +
    candyTransform(88, 143, 0.85, state.cotton('#BFE8FF')) +
    candyTransform(106, 139, 0.95, state.cotton('#D9C8FF')) +
    candyTransform(124, 144, 0.8, state.cotton('#FFF4DE')) +
    candyTransform(146, 147, 1, state.wrap('#E8333C', -20), 1);
  art += candyTransform(226, 138, 0.92, state.iceSea());
  art +=
    candyTransform(298, 136, 1, models.worm('#F7C52A', '#E8333C', -10), 1) +
    candyTransform(312, 146, 1, models.worm('#2EA94E', '#F48A1F', 12), 1) +
    candyTransform(326, 132, 0.8, models.worm('#2F7FDB', '#FF5FA2', -25), 1);
  lollipops += candyLabel(228, 153.5, 'Ice Cream Sea');
  /* top band, sky, edges, bottom */
  art +=
    candyExtras(1) +
    candyTransform(176, 92, 0.7, state.cotton('#FFC2D9')) +
    candyTransform(192, 94, 0.6, state.cotton('#BFE8FF')) +
    candyTransform(300, 93, 0.8, state.mallow()) +
    candyTransform(334, 92, 1, state.lolly(4.4, '#2EA94E', 9), 1);
  art +=
    candyTransform(140, 22, 1, state.cloud()) +
    candyTransform(318, 82, 0.8, state.cloud()) +
    candyTransform(110, 74, 0.7, state.cloud());
  art += [
    [12, 250, '#F7C52A', 30],
    [348, 300, '#8E4CC9', -30],
    [12, 140, '#2F7FDB', 10],
    [350, 212, '#E8333C', 20],
    [120, 422, '#F48A1F', -10],
    [230, 424, '#2F7FDB', 15],
  ]
    .map(([x, y, c, r]) => candyTransform(x, y, 1, state.wrap(c, r), 1))
    .join('');
  art += [30, 70, 165, 200, 265, 300, 336]
    .map((x, i) =>
      candyTransform(
        x,
        423,
        0.9,
        state.flower(['#FF5FA2', '#8E4CC9', '#2F7FDB', '#F48A1F', '#E8333C', '#2EA94E', '#F7C52A'][i]),
      ),
    )
    .join('');
  CANDY_LABELS = lollipops;
  return art;
}
/* extras shared by both boards: balloons, hearts, popsicles, candy corn, gingerbread cookies, soft serve */
const CANDY_EXTRAS = {
  balloon: (
    c1,
    c2,
  ) => `<path d="M-3 10l-2 6h10l-2-6" fill="#C98A4B" stroke="#8A5A2E" stroke-width=".5"/><path d="M-4 16h8v4h-8z" fill="#D9A15E"/><path d="M-6 3l3 7M6 3l-3 7" stroke="#8A5A2E" stroke-width=".5"/>
    <circle cy="-6" r="10" fill="${c1}"/><path d="M-10-6a10 10 0 0 0 20 0" fill="${c2}"/><path d="M-3.4-15.4q-2 9 0 18.4M3.4-15.4q2 9 0 18.4" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/><circle cy="-6" r="10" fill="url(#cdl-shine)"/>`,
  heart: (c, t, r) =>
    `<g transform="rotate(${r || 0})"><path d="M0 4.6C-6 1-6.4-3.4-3.4-4.4c1.6-.6 2.8.4 3.4 1.6.6-1.2 1.8-2.2 3.4-1.6C6.4-3.4 6 1 0 4.6z" fill="${c}"/><path d="M0 4.6C-6 1-6.4-3.4-3.4-4.4c1.6-.6 2.8.4 3.4 1.6.6-1.2 1.8-2.2 3.4-1.6C6.4-3.4 6 1 0 4.6z" fill="url(#cdl-shine)"/>${t ? `<text y=".6" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="2.6" fill="#C2185B">${t}</text>` : ''}</g>`,
  popsicle: (c, a, h) =>
    `<g transform="rotate(${a})"><rect x="-1" y="2" width="2" height="${h}" rx="1" fill="#E2C08A"/><rect x="-4.4" y="-12" width="8.8" height="15" rx="4.2" fill="${c}"/><rect x="-4.4" y="-12" width="8.8" height="15" rx="4.2" fill="url(#cdl-shine)"/><path d="M-4.4-4q2.2 2 4.4 0t4.4 0" stroke="#fff" stroke-width=".9" fill="none" opacity=".7"/>${c === '#4A2412' ? '' : ''}</g>`,
  softServe: () =>
    `<path d="M-5 2l5 13 5-13z" fill="#E2A24C"/><path d="M-3 4l6 6M3 4l-6 6" stroke="#B5751D" stroke-width=".6"/><path d="M-7 2c-1-4 3-5 7-5s8 1 7 5z" fill="#FFF4DE"/><path d="M-5-3c0-4 3-5 5-5s5 1 5 5z" fill="#FFC2D9"/><path d="M-3-8c0-3 2-4 3-4s3 1 3 4z" fill="#FFF4DE"/><path d="M0-12q2-3 0-5" stroke="#FFF4DE" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-7 2c-1-4 3-5 7-5s8 1 7 5z" fill="url(#cdl-shine)"/>${[
      [-3, -1, '#2F7FDB'],
      [2, -5, '#F7C52A'],
      [3, 0, '#2EA94E'],
      [-1, -6, '#E8333C'],
    ]
      .map(([x, y, c]) => `<rect x="${x}" y="${y}" width="1.8" height=".7" rx=".35" fill="${c}"/>`)
      .join('')}`,
  candyCorn: a =>
    `<g transform="rotate(${a})"><path d="M-3.4 4L0-6l3.4 10q-3.4 1.4-6.8 0z" fill="#F7C52A"/><path d="M-2.2 .6L0-6l2.2 6.6q-2.2 .8-4.4 0z" fill="#F48A1F"/><path d="M-.9-3L0-6l.9 3z" fill="#fff"/><path d="M-3.4 4q3.4 1.4 6.8 0" stroke="#fff" stroke-width=".6" fill="none"/></g>`,
  gbCookie: a =>
    `<g transform="rotate(${a})"><path d="M0-7a2.6 2.6 0 1 1 .01 0zM-3.4-3h6.8l1.6 3.4-2.4.6-.6 4.4h-1.4l-.6-3-.6 3h-1.4l-.6-4.4-2.4-.6z" fill="#C98A4B" stroke="#8A5A2E" stroke-width=".4"/><circle cx="-.9" cy="-7.6" r=".4" fill="#fff"/><circle cx=".9" cy="-7.6" r=".4" fill="#fff"/><path d="M-1-6q1 .8 2 0" stroke="#fff" stroke-width=".4" fill="none"/><circle cy="-1" r=".5" fill="#E8333C"/><circle cy="1" r=".5" fill="#2EA94E"/></g>`,
  gumdropBush: () =>
    `<ellipse cy="3" rx="11" ry="5.6" fill="#3E9A35"/>${[
      [-6, 1, '#E8333C'],
      [0, -1, '#F7C52A'],
      [6, 1, '#8E4CC9'],
      [-3, 3, '#2F7FDB'],
      [3, 3, '#F48A1F'],
    ]
      .map(([x, y, c]) => glossyDrop(x, y + 2, 2.6, c))
      .join('')}`,
  peachRing: c =>
    `<circle r="4" fill="none" stroke="${c}" stroke-width="2.6"/><circle r="4" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="1 2" opacity=".35"/><path d="M-4 0a4 4 0 0 1 8 0" fill="none" stroke="#F7C52A" stroke-width="2.6" opacity=".7"/>`,
};
function candyExtras(mod) {
  const extras = CANDY_EXTRAS,
    state = CANDY_SCENERY;
  let art = '';
  art +=
    candyTransform(112, 58, 0.9, extras.balloon('#FF8DC1', '#FFD6EA'), 1) +
    candyTransform(338, 44, 0.62, extras.balloon('#8FD3FF', '#D6F0FF'), 1);
  art += [
    [132, 96, '#FFB3D9', 'HI', -12],
    [350, 252, '#C9F2D6', 'XO', 15],
    [10, 312, '#FFE6A6', 'QT', -10],
    [350, 150, '#D9C8FF', '4U', 10],
    [158, 424, '#FFB3D9', 'BFF', 0],
    [288, 424, '#BFE8FF', 'YAY', -8],
  ]
    .map(([x, y, c, t, r]) => candyTransform(x, y, 1, extras.heart(c, t, r), 1))
    .join('');
  if (mod) {
    art += [
      [134, 260, '#FF5FA2', -10, 6],
      [145, 256, '#F7C52A', 4, 7],
      [156, 261, '#2F7FDB', 12, 6],
      [172, 258, '#4A2412', -6, 6],
      [184, 262, '#8E4CC9', 8, 7],
    ]
      .map(([x, y, c, a, h]) => candyTransform(x, y, 1, extras.popsicle(c, a, h), 1))
      .join('');
    art +=
      candyTransform(262, 82, 0.9, extras.softServe(), 1) +
      [
        [186, 366],
        [196, 382],
        [236, 380],
        [246, 366],
      ]
        .map(([x, y], i) =>
          candyTransform(x, y, 0.9, extras.peachRing(['#FF8DC1', '#F48A1F', '#2EA94E', '#FF5FA2'][i])),
        )
        .join('');
  } else {
    art += [
      [134, 258],
      [142, 262],
      [150, 257],
      [158, 263],
      [226, 262],
      [234, 258],
      [242, 263],
    ]
      .map(([x, y], i) => candyTransform(x, y, 1, extras.candyCorn(i * 7 - 20)))
      .join('');
    art +=
      candyTransform(262, 96, 0.9, extras.gumdropBush()) +
      [
        [136, 374, -15],
        [244, 366, 12],
        [30, 316, -8],
      ]
        .map(([x, y, a]) => candyTransform(x, y, 1, extras.gbCookie(a), 1))
        .join('');
  }
  art += [
    [40, 410],
    [96, 412],
    [214, 413],
    [250, 411],
    [320, 412],
    [180, 300],
    [318, 296],
  ]
    .map(([x, y]) => candyTransform(x, y, 1, state.grass()))
    .join('');
  return art;
}
/*
 * richer popsicles, soft serve, peach rings and Cookie Cottage; Sweet Swap card; draw for first;
 * sticky gum; exact castle landing
 */
CANDY_SCENERY_DEFS += `<linearGradient id="cdl-pop1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
  <linearGradient id="cdl-stick" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9A06A"/><stop offset=".5" stop-color="#F2D6A2"/><stop offset="1" stop-color="#C9A06A"/></linearGradient>
  <linearGradient id="cdl-serve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9DCCB"/><stop offset=".35" stop-color="#FFFDF7"/><stop offset="1" stop-color="#E2D2BE"/></linearGradient>
  <linearGradient id="cdl-servep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F29BC0"/><stop offset=".35" stop-color="#FFD3E6"/><stop offset="1" stop-color="#E889B2"/></linearGradient>
  <linearGradient id="cdl-cone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98A3E"/><stop offset=".45" stop-color="#F0B866"/><stop offset="1" stop-color="#B8782E"/></linearGradient>
  <radialGradient id="cdl-ck" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#F0C27E"/><stop offset=".7" stop-color="#D99A4E"/><stop offset="1" stop-color="#B5752E"/></radialGradient>
  <linearGradient id="cdl-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A3322"/><stop offset="1" stop-color="#2E1810"/></linearGradient>
  <linearGradient id="cdl-ring" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE07A"/><stop offset="1" stop-color="#F7B23A"/></linearGradient>`;
/* popsicle: two-tone bar, bite out of the corner, drips, gloss, wood stick with grain */
CANDY_EXTRAS.popsicle = (c, a, h, c2) => {
  c2 = c2 || '#FFF4DE';
  const body = 'M-5 3V-10a5 5 0 0 1 4-4.9a2 2 0 0 0 3 1.6a2 2 0 0 0 2.6 1.4A5 5 0 0 1 5-10V3z';
  return `<g transform="rotate(${a})"><ellipse cy="${h + 2.4}" rx="4" ry="1" fill="#000" opacity=".15"/><rect x="-1.2" y="1" width="2.4" height="${h + 1.4}" rx="1.1" fill="url(#cdl-stick)"/><path d="M-.4 4v${h - 3}M.5 6v${h - 5}" stroke="#B88A50" stroke-width=".3"/>
    <path d="${body}" fill="${c}"/><path d="M-5-3.6h10V3H-5z" fill="${c2}" opacity=".92"/><path d="M-5-3.6q2.5 2.2 5 0t5 0" fill="${c}"/>
    <path d="M-4.4 3q.4 2.2 1.2 0M1.6 3q.5 2.8 1.4 0" fill="${c2}"/><path d="${body}" fill="url(#cdl-pop1)"/><rect x="-3.4" y="-11" width="1.3" height="10" rx=".65" fill="#fff" opacity=".55"/><path d="${body}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width=".4"/></g>`;
};
/* soft serve: waffle cone, four shaded swirl tiers, curl tip, drip and sprinkles */
CANDY_EXTRAS.softServe = () => `<ellipse cy="16.4" rx="5" ry="1.2" fill="#000" opacity=".15"/>
  <path d="M-6.4 2L0 16 6.4 2z" fill="url(#cdl-cone)"/><path d="M-5 5l8 8M-3.2 2.6l7.4 7.4M-1 2l5 5M5 5l-8 8M3.2 2.6l-7.4 7.4M1 2l-5 5" stroke="#9A6224" stroke-width=".55" opacity=".8"/><rect x="-7.4" y=".6" width="14.8" height="2.6" rx="1.3" fill="#E9A85A"/><rect x="-7.4" y=".6" width="14.8" height="1" rx=".5" fill="#fff" opacity=".35"/>
  <path d="M-8 1c-1.4-3.6 2.6-5 8-5s9.4 1.4 8 5z" fill="url(#cdl-servep)"/><path d="M-6.4-3.4c-.8-3 2.4-4.4 6.4-4.4s7.2 1.4 6.4 4.4z" fill="url(#cdl-serve)"/><path d="M-4.8-7.4c-.4-2.6 2-3.8 4.8-3.8s5.2 1.2 4.8 3.8z" fill="url(#cdl-servep)"/><path d="M-3-10.8c0-2 1.4-3 3-3s3 1 3 3z" fill="url(#cdl-serve)"/>
  <path d="M0-13.8q2.4-1.6 1-4.4" stroke="#FFFDF7" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-7 1q-.4 3.4.8 4.2q.8-1.6.4-4.2z" fill="#F29BC0"/>
  <path d="M-8 1c-1.4-3.6 2.6-5 8-5" stroke="#fff" stroke-width=".7" fill="none" opacity=".7"/><path d="M-6.4-3.4c-.8-3 2.4-4.4 6.4-4.4" stroke="#fff" stroke-width=".6" fill="none" opacity=".8"/>
  ${[
    [-4, -1, '#2F7FDB', 20],
    [3, -2, '#F7C52A', -30],
    [5, 0, '#2EA94E', 40],
    [-2, -5, '#E8333C', -10],
    [2, -6, '#8E4CC9', 30],
    [-1, -9, '#F48A1F', 60],
    [1.4, -12, '#2F7FDB', -40],
    [-5, -6, '#2EA94E', 10],
  ]
    .map(
      ([x, y, c, r]) =>
        `<rect x="${x}" y="${y}" width="1.9" height=".7" rx=".35" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`,
    )
    .join('')}
  ${glossyBall(0.4, -16.6, 1.6, '#E8333C')}<path d="M.6-18q1-2 2.6-2.2" stroke="#2E7A28" stroke-width=".6" fill="none"/>`;
/* peach ring: chunky two-tone gummy ring dusted in sugar */
CANDY_EXTRAS.peachRing =
  c => `<ellipse cy="5" rx="5" ry="1" fill="#000" opacity=".12"/><circle r="4.4" fill="none" stroke="${c}" stroke-width="3.4"/><path d="M-4.4 0a4.4 4.4 0 0 0 8.8 0" fill="none" stroke="url(#cdl-ring)" stroke-width="3.4"/><circle r="4.4" fill="none" stroke="url(#cdl-sug)" stroke-width="3.4"/>
  <path d="M-3.6-2.6a4.4 4.4 0 0 1 4.6-1.8" stroke="#fff" stroke-width="1" fill="none" opacity=".75" stroke-linecap="round"/><circle r="6.1" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".4"/><circle r="2.7" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".4"/>`;
/* Cookie Cottage: shaded cookie walls, chocolate roof shingled with cookies, icing drips, cookie-stack chimney */
const cookieTile = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cdl-ck)" stroke="#9A6224" stroke-width=".4"/>${[
    [-0.52, 0.08],
    [0.18, -0.48],
    [0.3, 0.36],
    [-0.12, 0.52],
  ]
    .map(
      ([a, b]) =>
        `<path d="M${candyFixed(x + a * r - 0.7)} ${candyFixed(y + b * r + 0.5)}q.7-1.4 1.4 0z" fill="#3A1C0C"/>`,
    )
    .join('')}`;
CANDY_MODERN.cookieHouse = () => `<ellipse cy="17.4" rx="24" ry="2.4" fill="#000" opacity=".16"/>
  <rect x="-16" y="-1" width="32" height="18" rx="2.4" fill="url(#cdl-ck)" stroke="#9A6224" stroke-width=".5"/>${[
    [-12, 3],
    [-6, 13],
    [6, 2.6],
    [12.4, 12],
    [-1, 6],
    [9, 8],
    [-13, 11],
    [3, 14],
  ]
    .map(([x, y]) => `<path d="M${x - 0.9} ${y + 0.6}q.9-1.8 1.8 0z" fill="#3A1C0C"/>`)
    .join('')}
  <path d="M-4.4 17V9.4a4.4 4.4 0 0 1 8.8 0V17z" fill="#8A4F1E"/><path d="M-4.4 17V9.4a4.4 4.4 0 0 1 8.8 0" fill="none" stroke="#FFF6EA" stroke-width="1.4"/><path d="M-3 11h6M-3 13.4h6M-3 15.8h6M0 6v11" stroke="#6B3A14" stroke-width=".55"/>${glossyBall(2.6, 12.4, 0.8, '#F7C52A')}
  ${[-10.4, 10.4].map(x => `<circle cx="${x}" cy="6.4" r="4" fill="url(#cdl-ck)" stroke="#9A6224" stroke-width=".4"/><circle cx="${x}" cy="6.4" r="2.8" fill="#BFE8FF"/><path d="M${x - 2.8} 6.4h5.6M${x} 3.6v5.6" stroke="#fff" stroke-width=".7"/><path d="M${x - 2} 4.6q1-1 2-1" stroke="#fff" stroke-width=".6" fill="none"/>`).join('')}
  <path d="M-23 1.4L0-20 23 1.4z" fill="url(#cdl-roof)"/>
  ${[
    [-14.6, -3.4, 3.6],
    [-7.3, -3.4, 3.6],
    [0, -3.4, 3.6],
    [7.3, -3.4, 3.6],
    [14.6, -3.4, 3.6],
    [-10.6, -9.6, 3.3],
    [-3.5, -9.6, 3.3],
    [3.5, -9.6, 3.3],
    [10.6, -9.6, 3.3],
    [-3.4, -15, 3],
    [3.4, -15, 3],
  ]
    .map(([x, y, r]) => cookieTile(x, y, r))
    .join('')}
  <path d="M-23 1.4L0-20 23 1.4" stroke="#FFF6EA" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M-22 2.2q1.2 3.6 2.4.4t2.4 0 2.4.6 2.4-.2 2.4.8 2.4-.4 2.4.6 2.4-.6 2.4.8 2.4-.4 2.4.6 2.4-.4 2.4.8 2.4-.6 2.4.4 2.4-.6 2.4.6 2.4 0" stroke="#FFF6EA" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${[-18, -9, 4, 15].map(x => `<path d="M${x} 2.4q-.8 3 0 3.6q.8-.6 0-3.6z" fill="#FFF6EA"/>`).join('')}
  ${glossyBall(0, -21, 2.4, '#E8333C')}<path d="M0-23.4q1-2 2.4-2.4" stroke="#2E7A28" stroke-width=".7" fill="none"/>
  <g transform="translate(13.6,-13)">${[
    [0, 3.2],
    [0, 0],
    [0, -3.2],
  ]
    .map(
      ([x, y], i) =>
        `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.7" fill="${i === 1 ? '#2E1810' : 'url(#cdl-ck)'}" stroke="#9A6224" stroke-width=".35"/>`,
    )
    .join(
      '',
    )}<path d="M0-5q-3-3 0-6t0-6" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/></g>
  ${[-31, -25, 25, 31].map(x => `<g transform="translate(${x},14.4)">${cookieTile(0, 0, 3.3)}</g>`).join('')}`;
/* the Sweet Swap card face */
CANDY_ICON.swap = `<circle r="11" fill="#FFE3F1"/><path d="M-7-3a7.6 7.6 0 0 1 13-2" stroke="#E0559A" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M7.4-7.6l-1 4.4-4.2-1.4z" fill="#E0559A"/><path d="M7 3a7.6 7.6 0 0 1-13 2" stroke="#8E4CC9" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-7.4 7.6l1-4.4 4.2 1.4z" fill="#8E4CC9"/>
  <g transform="translate(-4,1) scale(.2)">${'<path d="M20 2.5a7.4 7.4 0 0 1 5.2 12.6c3.6.4 8.4 1 11 2.4 2.6 1.6 1.8 5-1.2 5.2l-7.6-.6 1.2 7.2 4.8 9.4c1.4 3-2.2 5.2-4.4 3L20 34.4l-9 7.3c-2.2 2.2-5.8 0-4.4-3l4.8-9.4 1.2-7.2-7.6.6c-3 -.2-3.8-3.6-1.2-5.2 2.6-1.4 7.4-2 11-2.4A7.4 7.4 0 0 1 20 2.5z" fill="#FF6FB5" transform="translate(-20,-22)"/>'}</g><g transform="translate(4,1) scale(.2)">${'<path d="M20 2.5a7.4 7.4 0 0 1 5.2 12.6c3.6.4 8.4 1 11 2.4 2.6 1.6 1.8 5-1.2 5.2l-7.6-.6 1.2 7.2 4.8 9.4c1.4 3-2.2 5.2-4.4 3L20 34.4l-9 7.3c-2.2 2.2-5.8 0-4.4-3l4.8-9.4 1.2-7.2-7.6.6c-3 -.2-3.8-3.6-1.2-5.2 2.6-1.4 7.4-2 11-2.4A7.4 7.4 0 0 1 20 2.5z" fill="#2F7FDB" transform="translate(-20,-22)"/>'}</g>`;
