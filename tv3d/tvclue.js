/* Made by tools/one-phone-screens.js from public/games/tvclue.js. Do not edit here. */
if (
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('tv') &&
  !window.GNB &&
  !window.__gnbL
) {
  window.__gnbL = 1;
  const s = document.createElement('script');
  s.src = './gnbatch.js?v=1';
  document.head.appendChild(s);
}
/*
 * on top of. Clue on the TV, 2 to 6 players. TV: the phone Clue's mansion board, big, with every pawn
 * (and its player's face) and weapon; players on the left, dice and what just happened on the right;
 * each suggestion plays as a scene: the three cards, who couldn't show, who showed. Phones: pick a
 * suspect, roll, tap where to go, suggest, show a card, keep notes, accuse. The server
 * (server/games/tvclue.js) keeps the rules and the secrets.
 */
(function () {
  const { esc } = L;
  const paint = (el, h) => {
    const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
    if (el.__hk === hk && el.firstChild) return false;
    el.__hk = hk;
    return L.paint(el, h);
  };
  /* Clue board geometry + move finder: copied unchanged from the phone Clue (test build v108) */
  const CLUE_THEMES = {
    manor: {
      label: 'Classic Mansion',
      s: ['Miss Scarlet', 'Colonel Mustard', 'Mrs. White', 'Mr. Green', 'Mrs. Peacock', 'Professor Plum'],
      w: ['Candlestick', 'Knife', 'Lead Pipe', 'Revolver', 'Rope', 'Wrench'],
      r: ['Study', 'Hall', 'Lounge', 'Library', 'Dining Room', 'Billiard Room', 'Conservatory', 'Ballroom', 'Kitchen'],
    },
    apt: {
      label: 'Our Apartment',
      s: ['The Cat', 'The Neighbor', 'The Landlord', 'Grandma', 'The Delivery Driver', 'The Robot Vacuum'],
      w: ['Frying Pan', 'Phone Charger', 'Throw Pillow', 'Hot Sauce', 'TV Remote', 'Scented Candle'],
      r: [
        'Home Office',
        'Living Room',
        'Balcony',
        'Closet',
        'Kitchen',
        'Lavi’s Corner',
        'Mermaid Bathroom',
        'Gothic Bedroom',
        'Retro Bedroom',
      ],
    },
  };
  const SUS_COL = ['#C8102E', '#E3A800', '#F2F0E6', '#1E8C45', '#1F55C8', '#7B3FA6'];
  const SUS_START = ['x0_16', 'x7_23', 'x24_14', 'x24_9', 'x18_0', 'x5_0'];
  const BR = 25,
    BC = 24,
    CU = 10,
    CPAD = 7;
  const ROOMS = [
    { r: 0, c: 0, h: 4, w: 7, doors: [[4, 6]] },
    {
      r: 0,
      c: 9,
      h: 7,
      w: 6,
      doors: [
        [7, 11],
        [7, 12],
        [4, 8],
      ],
    },
    { r: 0, c: 17, h: 6, w: 7, doors: [[6, 17]] },
    {
      r: 6,
      c: 0,
      h: 5,
      w: 6,
      doors: [
        [8, 6],
        [11, 3],
      ],
    },
    {
      r: 9,
      c: 16,
      h: 7,
      w: 8,
      doors: [
        [12, 15],
        [8, 17],
      ],
    },
    {
      r: 12,
      c: 0,
      h: 5,
      w: 6,
      doors: [
        [11, 1],
        [15, 6],
      ],
    },
    { r: 19, c: 0, h: 5, w: 6, doors: [[19, 6]] },
    {
      r: 17,
      c: 8,
      h: 6,
      w: 8,
      doors: [
        [19, 7],
        [19, 16],
        [16, 9],
        [16, 14],
      ],
    },
    { r: 18, c: 18, h: 6, w: 6, doors: [[17, 19]] },
  ];
  const CENTER = { r: 8, c: 9, h: 7, w: 5 };
  const PASSAGE = { 0: 8, 8: 0, 2: 6, 6: 2 };
  const CLUE_VOID = new Set([
    '0_7',
    '0_8',
    '0_15',
    '4_0',
    '17_0',
    '6_23',
    '8_23',
    '16_23',
    '23_6',
    '23_10',
    '23_11',
    '23_12',
    '23_13',
    '23_17',
    ...Array.from({ length: BC }, (_, c) => '24_' + c).filter(k => k !== '24_9' && k !== '24_14'),
  ]);
  const inRect = (r, c, R) => r >= R.r && r < R.r + R.h && c >= R.c && c < R.c + R.w;
  const HALL = [];
  for (let r = 0; r < BR; r++)
    for (let c = 0; c < BC; c++)
      HALL[r * BC + c] = !ROOMS.some(R => inRect(r, c, R)) && !inRect(r, c, CENTER) && !CLUE_VOID.has(r + '_' + c);
  const DOORS = {};
  ROOMS.forEach((R, i) =>
    R.doors.forEach(([r, c]) => {
      (DOORS[r + '_' + c] = DOORS[r + '_' + c] || []).push(i);
    }),
  );
  const KQ_RC = new Map();
  function kqReach(pos, roll, blocked) {
    roll = Math.max(1, Math.min(12, roll | 0));
    const bk = [...blocked].sort().join(','),
      key = pos + '|' + roll + '|' + bk;
    const hit = KQ_RC.get(key);
    if (hit) return hit;
    const rooms = new Set(),
      cells = new Set(),
      vis = new Uint8Array(BR * BC);
    let cur = -1;
    const DI =
      kqReach.DI ||
      (kqReach.DI = (() => {
        const a = [];
        for (const k in DOORS) {
          const [r, c] = k.split('_').map(Number);
          a[r * BC + c] = DOORS[k];
        }
        return a;
      })());
    const free = i => !blocked.has('x' + ((i / BC) | 0) + '_' + (i % BC));
    const dfs = (i, u) => {
      const d = DI[i];
      if (d) for (const ri of d) if (ri !== cur && u + 1 <= roll) rooms.add(ri);
      if (u === roll) {
        cells.add(((i / BC) | 0) + '_' + (i % BC));
        return;
      }
      vis[i] = 1;
      const r = (i / BC) | 0,
        c = i % BC;
      if (r > 0) {
        const j = i - BC;
        if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
      }
      if (r < BR - 1) {
        const j = i + BC;
        if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
      }
      if (c > 0) {
        const j = i - 1;
        if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
      }
      if (c < BC - 1) {
        const j = i + 1;
        if (HALL[j] && !vis[j] && free(j)) dfs(j, u + 1);
      }
      vis[i] = 0;
    };
    if (pos[0] === 'r') {
      cur = +pos.slice(1);
      ROOMS[cur].doors.forEach(([r, c]) => {
        const i = r * BC + c;
        if (free(i)) dfs(i, 1);
      });
    } else {
      const [r, c] = pos.slice(1).split('_').map(Number);
      dfs(r * BC + c, 0);
    }
    const out = { cells, rooms };
    if (KQ_RC.size > 40) KQ_RC.clear();
    KQ_RC.set(key, out);
    return out;
  }
  /* Clue art: copied unchanged from the phone Clue (test build v108): floors, furniture, plaques, pawns, weapons */
  const CAT = { s: 'Suspects', w: 'Weapons', r: 'Rooms' },
    CAT1 = { s: 'Suspect', w: 'Weapon', r: 'Room' };
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const cn = (g, id) => esc(g.cats[id[0]][+id.slice(1)]);
  const WPN = {
    0: [
      ['M-2.6 3.4H2.6', 1.3],
      ['M0 3V-1.4', 1.1],
      ['M-1.7-1.6H1.7', 0.9],
      ['M0-1.9V-3.6', 1.3],
    ],
    1: [
      ['M-3.4 3.4L.8-.8', 1.5],
      ['M-.2-1.9L1.9.2', 0.8],
      ['M1.2-1.2L3.3-3.3', 1.7],
    ],
    2: [
      ['M-3.5 3.5L3.5-3.5', 1.8],
      ['M-3.9 2.5L-2.5 3.9M2.5-3.9L3.9-2.5', 1.1],
    ],
    3: [
      ['M-3.8-1.5H2.4', 1.5],
      ['M1.4-1L2.8 3.1', 1.8],
      ['M.6-.4V.6', 1.6],
    ],
    4: [
      ['M-1.9 0a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0M-.8 0a.8.8 0 1 0 1.6 0', 0.9],
      ['M1.9 0Q3.4 1.2 3.2 3.6', 0.9],
    ],
    5: [
      ['M-2.6 2.6L1.4-1.4', 1.4],
      ['M.6-3.6A2.2 2.2 0 1 0 3.6-.6', 1.5],
      ['M-3.6 3.6l.01 0', 2.2],
    ],
  };
  Object.assign(WPN, {
    10: [
      ['M-3.6-.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0', 1.2],
      ['M1.6-.8L4.4-3', 1.4],
    ],
    11: [
      ['M-3-3.6h3v3h-3z', 1],
      ['M-2.2-4.4v.8M-.8-4.4v.8', 0.8],
      ['M-1.5-.6C-1.5 2 1.5 1 1.6 3.8', 1],
    ],
    12: [['M-3.6-3C-1.2-2.2 1.2-2.2 3.6-3C2.8-1 2.8 1 3.6 3C1.2 2.2-1.2 2.2-3.6 3C-2.8 1-2.8-1-3.6-3Z', 1]],
    13: [['M-1.2-4.2h2.4M-.8-4.2v1.8L-2-1.2V3.8H2V-1.2L.8-2.4V-4.2', 1]],
    14: [
      ['M-1.6-4.2h3.2v8.4h-3.2z', 1.1],
      ['M-.4-2.6h.8M-.4-.8h.8M-.4 1h.8', 0.9],
    ],
    15: [
      ['M-2.6-.8h5.2v4.6h-5.2z', 1.1],
      ['M0-.8v-1.2M0-2.4c-.9-.8-.2-1.8 0-2.2c.2.4.9 1.4 0 2.2', 0.8],
    ],
  });
  const wpnMetal = i => {
    const P2 = WPN[i] || WPN[2],
      L = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return (
      P2.map(([d, w]) => `<path d="${d}" ${L} stroke="#2A2E36" stroke-width="${f1(w + 1.1)}"/>`).join('') +
      P2.map(([d, w]) => `<path d="${d}" ${L} stroke="#C9CFD7" stroke-width="${w}"/>`).join('') +
      P2.map(
        ([d, w]) =>
          `<path d="${d}" ${L} stroke="#fff" stroke-width="${f1(w * 0.36)}" opacity=".85" transform="translate(-.22,-.22)"/>`,
      ).join('')
    );
  };
  const wGlyph = (i, g) => kqWpnArt(i, g);
  /* a glossy pawn, side view, for cards, pickers and avatars */
  function kqPawn(col) {
    const o = 'stroke="#000" stroke-opacity=".32" stroke-width=".8"';
    return `<svg class="kq-pawn" viewBox="0 0 40 56" aria-hidden="true"><ellipse cx="20" cy="51.5" rx="15" ry="3.6" fill="#000" opacity=".22"/><path d="M5.5 49c0-4.4 3.4-6.6 7.6-7.4L16 28.6h8l2.9 13c4.2.8 7.6 3 7.6 7.4c0 1.8-6 3-14.5 3S5.5 50.8 5.5 49z" fill="${col}" ${o}/><path d="M8 48.4c.4-3.2 3-4.6 6-5.2l3-14.4h2.2l-2.4 19.8z" fill="#fff" opacity=".28"/><path d="M5.5 49c0 1.8 6 3 14.5 3s14.5-1.2 14.5-3c-3 1.1-8.4 1.6-14.5 1.6S8.5 50.1 5.5 49z" fill="#000" opacity=".22"/><ellipse cx="20" cy="28.4" rx="9.4" ry="3" fill="${col}" ${o}/><circle cx="20" cy="16.4" r="10" fill="${col}" ${o}/><path d="M28.6 21.4a10 10 0 0 1-17.2 0a12 12 0 0 0 17.2 0z" fill="#000" opacity=".16"/><ellipse cx="15.8" cy="11.8" rx="3.4" ry="4.6" fill="#fff" opacity=".55" transform="rotate(-24 15.8 11.8)"/><circle cx="25" cy="10" r="1.2" fill="#fff" opacity=".5"/></svg>`;
  }
  const CKIND = {
    manor: ['desk', 'hall', 'lounge', 'library', 'dining', 'billiard', 'plants', 'ballroom', 'kitchen'],
    apt: ['a_office', 'a_living', 'a_balcony', 'a_closet', 'a_kitchen', 'a_lavi', 'a_bath', 'a_gothic', 'a_retro'],
  };
  const ckind = (g, i) => (CKIND[g && g.theme] || CKIND.manor)[i];
  const f1 = v => +(+v).toFixed(1);
  const KQ_FLOOR = {
    desk: ['#6B4428', '#5A3820', 'plank'],
    hall: ['#E9E2D2', '#D6CCB6', 'marble'],
    lounge: ['#7A4878', '#6A3A68', 'carpet'],
    library: ['#8E5D36', '#7A4E2C', 'plank'],
    dining: ['#8C2E2E', '#7A2424', 'carpet'],
    billiard: ['#A8743F', '#966434', 'plank'],
    plants: ['#D58B66', '#C47A55', 'tile'],
    ballroom: ['#C99A5E', '#B5874E', 'parquet'],
    kitchen: ['#F4F1EA', '#2E2E33', 'checker'],
    closet: ['#B98A5E', '#A67A50', 'plank'],
    laundry: ['#DCE6EA', '#C8D4DA', 'tile'],
    bath: ['#BFE3EE', '#A8D2E0', 'tile'],
    bed: ['#C8A9DE', '#B897D0', 'carpet'],
    a_office: ['#5C3832', '#422824', 'plank'],
    a_living: ['#645348', '#483B33', 'plank'],
    a_balcony: ['#6A5349', '#4C3B34', 'plank'],
    a_closet: ['#492824', '#341C19', 'plank'],
    a_kitchen: ['#765644', '#543D30', 'plank'],
    a_lavi: ['#9C6A5F', '#704C44', 'plank'],
    a_bath: ['#779C8C', '#557064', 'plank'],
    a_gothic: ['#3B151F', '#2A0F16', 'plank'],
    a_retro: ['#6F4E46', '#4F3832', 'plank'],
  };
  const kqFloor = k => KQ_FLOOR[k] || KQ_FLOOR.hall;
  function kqDefs() {
    let d = '';
    for (const [k, [a, b, t]] of Object.entries(KQ_FLOOR)) {
      if (t === 'plank')
        d += `<pattern id="kqp-${k}" width="20" height="5" patternUnits="userSpaceOnUse"><rect width="20" height="5" fill="${a}"/><path d="M0 4.6H20M7 0V4.6M17 0V4.6" stroke="${b}" stroke-width=".5"/></pattern>`;
      else if (t === 'parquet')
        d += `<pattern id="kqp-${k}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${a}"/><path d="M0 0L8 8M-4 4L4 12M4-4L12 4" stroke="${b}" stroke-width="1.2"/><path d="M0 8L8 0" stroke="${b}" stroke-width=".4" opacity=".6"/></pattern>`;
      else if (t === 'checker')
        d += `<pattern id="kqp-${k}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${a}"/><rect width="5" height="5" fill="${b}"/><rect x="5" y="5" width="5" height="5" fill="${b}"/></pattern>`;
      else if (t === 'marble')
        d += `<pattern id="kqp-${k}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${a}"/><path d="M5 0L10 5L5 10L0 5Z" fill="${b}"/></pattern>`;
      else if (t === 'tile')
        d += `<pattern id="kqp-${k}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${a}"/><path d="M0 .3H6M.3 0V6" stroke="${b}" stroke-width=".6"/></pattern>`;
      else
        d += `<pattern id="kqp-${k}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${a}"/><circle cx="2" cy="2" r=".5" fill="${b}"/></pattern>`;
    }
    d += `<linearGradient id="kq-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/></linearGradient>`;
    d += `<radialGradient id="kq-glow"><stop offset="0" stop-color="#FFF4C2" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4C2" stop-opacity="0"/></radialGradient>`;
    return `<defs>${d}</defs>`;
  }
  const kqSh = (x, y, w, h, r) =>
    `<rect x="${f1(x + 1)}" y="${f1(y + 1.6)}" width="${f1(w)}" height="${f1(h)}" rx="${r || 1}" fill="#000" opacity=".22"/>`;
  /* furniture: drawn inside a room of size w x h; the top 12 units hold the name plaque */
  function kqFurn(kind, w, h) {
    const cx = w / 2,
      top = 13,
      mid = top + (h - top) / 2;
    const chair = (x, y, c) =>
      `<rect x="${f1(x - 2.4)}" y="${f1(y - 2.4)}" width="4.8" height="4.8" rx="1.2" fill="${c || '#5A3A22'}"/><rect x="${f1(x - 2.4)}" y="${f1(y - 2.4)}" width="4.8" height="1.4" rx=".6" fill="#000" opacity=".2"/>`;
    const plant = (x, y, s) =>
      `<circle cx="${f1(x + 0.6)}" cy="${f1(y + 1)}" r="${f1(4.4 * s)}" fill="#000" opacity=".2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(4.2 * s)}" fill="#2E8B4A"/><circle cx="${f1(x - 1.4 * s)}" cy="${f1(y - 1.2 * s)}" r="${f1(2.4 * s)}" fill="#46A85E"/><circle cx="${f1(x + 1.6 * s)}" cy="${f1(y + 0.4 * s)}" r="${f1(1.8 * s)}" fill="#5BBE6F"/>`;
    switch (kind) {
      case 'desk':
        return `<ellipse cx="${f1(cx)}" cy="${f1(mid + 3)}" rx="${f1(w * 0.32)}" ry="9" fill="#7E2F2F" opacity=".75"/>${kqSh(cx - 15, mid - 6, 30, 11, 1.5)}<rect x="${f1(cx - 15)}" y="${f1(mid - 6)}" width="30" height="11" rx="1.5" fill="#4A2A14"/><rect x="${f1(cx - 13.5)}" y="${f1(mid - 4.6)}" width="27" height="8" rx="1" fill="#5E3A1E"/><rect x="${f1(cx - 9)}" y="${f1(mid - 3.4)}" width="7" height="5" fill="#F4ECD8"/><circle cx="${f1(cx + 8)}" cy="${f1(mid - 1.6)}" r="2.2" fill="#F7D24A"/><circle cx="${f1(cx + 8)}" cy="${f1(mid - 1.6)}" r="6" fill="url(#kq-glow)"/>${chair(cx, mid + 8.5, '#2E1A0C')}<rect x="3" y="${top}" width="4" height="${f1(h - top - 4)}" fill="#3A2210"/>${[0, 1, 2, 3, 4].map(i => `<rect x="3.4" y="${f1(top + 2 + i * 4.6)}" width="3.2" height="3.6" fill="${['#B23A3A', '#2F6FB0', '#C9A23A', '#3C8A4E', '#7A4A9A'][i]}"/>`).join('')}`;
      case 'hall':
        return `<rect x="${f1(cx - 8)}" y="${top - 1}" width="16" height="${f1(h - top - 2)}" fill="#A8232B"/><rect x="${f1(cx - 6.4)}" y="${top}" width="12.8" height="${f1(h - top - 4)}" fill="none" stroke="#E2B84A" stroke-width=".8"/>${[0.3, 0.7].map(a => `<circle cx="${f1(w * a - (a < 0.5 ? 6 : -6))}" cy="${f1(top + 8)}" r="3.4" fill="#000" opacity=".2"/><circle cx="${f1(w * a - (a < 0.5 ? 6 : -6))}" cy="${f1(top + 7.4)}" r="3.2" fill="#D9D3C4"/><circle cx="${f1(w * a - (a < 0.5 ? 6 : -6) - 0.8)}" cy="${f1(top + 6.6)}" r="1.2" fill="#fff" opacity=".7"/>`).join('')}<rect x="${f1(w - 11)}" y="${f1(h - 22)}" width="6" height="14" rx="1" fill="#5A3416"/><circle cx="${f1(w - 8)}" cy="${f1(h - 18)}" r="2" fill="#F4ECD8" stroke="#C9A23A" stroke-width=".5"/>`;
      case 'lounge':
        return `<rect x="${f1(cx - 9)}" y="${top - 1}" width="18" height="5" fill="#3A2420"/><rect x="${f1(cx - 6)}" y="${top}" width="12" height="3.4" fill="#F28A2E"/><rect x="${f1(cx - 4)}" y="${top + 0.6}" width="8" height="2" fill="#FFD24A"/><ellipse cx="${f1(cx)}" cy="${f1(mid + 4)}" rx="${f1(w * 0.36)}" ry="${f1((h - top) * 0.3)}" fill="#C9A86A" opacity=".55"/>${kqSh(cx - 20, mid + 7, 40, 7, 2)}<rect x="${f1(cx - 20)}" y="${f1(mid + 7)}" width="40" height="7" rx="2.4" fill="#4A6E8C"/><rect x="${f1(cx - 20)}" y="${f1(mid + 7)}" width="40" height="2.4" rx="1.2" fill="#3A5872"/>${kqSh(cx - 7, mid - 2, 14, 6, 1.2)}<rect x="${f1(cx - 7)}" y="${f1(mid - 2)}" width="14" height="6" rx="1.2" fill="#6B4220"/><circle cx="${f1(w - 9)}" cy="${f1(mid)}" r="4.6" fill="#4A6E8C"/>${plant(7, mid + 12, 0.8)}`;
      case 'library':
        return `${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${f1(4 + i * ((w - 8) / 8))}" y="${top}" width="${f1((w - 8) / 8 - 0.6)}" height="5" fill="${['#8E2B2B', '#2F5E8C', '#C9A23A', '#3C7A4E', '#6B3A7A', '#B05A2A', '#2F6F6F', '#8C7A3A'][i]}"/>`).join('')}<rect x="3" y="${top + 5}" width="${w - 6}" height="1.2" fill="#3A2210"/>${kqSh(cx - 12, mid, 24, 9, 1.5)}<rect x="${f1(cx - 12)}" y="${f1(mid)}" width="24" height="9" rx="1.5" fill="#4E2E14"/><rect x="${f1(cx - 5)}" y="${f1(mid + 2)}" width="6" height="4" fill="#F4ECD8"/>${chair(cx - 7, mid + 12, '#7A2424')}${chair(cx + 7, mid + 12, '#7A2424')}<circle cx="${f1(w - 8)}" cy="${f1(h - 9)}" r="3.6" fill="#2F6FB0"/><path d="M${f1(w - 11.6)} ${f1(h - 9)}H${f1(w - 4.4)}M${f1(w - 8)} ${f1(h - 12.6)}V${f1(h - 5.4)}" stroke="#7FC27A" stroke-width=".8"/>`;
      case 'dining':
        return `<rect x="${f1(cx - w * 0.34)}" y="${f1(mid - 11)}" width="${f1(w * 0.68)}" height="22" rx="2" fill="#C9A86A" opacity=".45"/>${kqSh(cx - w * 0.28, mid - 5, w * 0.56, 10, 2)}<rect x="${f1(cx - w * 0.28)}" y="${f1(mid - 5)}" width="${f1(w * 0.56)}" height="10" rx="2" fill="#F4ECD8"/><rect x="${f1(cx - w * 0.28)}" y="${f1(mid - 5)}" width="${f1(w * 0.56)}" height="10" rx="2" fill="none" stroke="#C9A23A" stroke-width=".6"/>${[-0.2, -0.07, 0.07, 0.2].map(a => `<circle cx="${f1(cx + w * a)}" cy="${f1(mid - 2.4)}" r="1.6" fill="#fff" stroke="#C9C2B0" stroke-width=".4"/><circle cx="${f1(cx + w * a)}" cy="${f1(mid + 2.4)}" r="1.6" fill="#fff" stroke="#C9C2B0" stroke-width=".4"/>${chair(cx + w * a, mid - 8)}${chair(cx + w * a, mid + 8)}`).join('')}<circle cx="${f1(cx)}" cy="${f1(mid)}" r="1.4" fill="#E2B84A"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="7" fill="url(#kq-glow)"/>`;
      case 'billiard':
        return `${kqSh(cx - 16, mid - 9, 32, 18, 2.5)}<rect x="${f1(cx - 16)}" y="${f1(mid - 9)}" width="32" height="18" rx="2.5" fill="#5A3416"/><rect x="${f1(cx - 13.6)}" y="${f1(mid - 6.6)}" width="27.2" height="13.2" rx="1" fill="#1F8A4C"/><rect x="${f1(cx - 13.6)}" y="${f1(mid - 6.6)}" width="27.2" height="13.2" rx="1" fill="url(#kq-glow)"/>${[
          [-14, -7],
          [0, -7.4],
          [14, -7],
          [-14, 7],
          [0, 7.4],
          [14, 7],
        ]
          .map(([x, y]) => `<circle cx="${f1(cx + x)}" cy="${f1(mid + y)}" r="1.5" fill="#111"/>`)
          .join('')}${[
          [5, 0, '#F2C230'],
          [7, -1.3, '#D83A2E'],
          [7, 1.3, '#2F6FD0'],
          [9, -2.6, '#111'],
          [9, 0, '#7A3AA8'],
          [9, 2.6, '#E8792B'],
        ]
          .map(([x, y, c]) => `<circle cx="${f1(cx + x)}" cy="${f1(mid + y)}" r="1.1" fill="${c}"/>`)
          .join(
            '',
          )}<circle cx="${f1(cx - 7)}" cy="${f1(mid)}" r="1.1" fill="#fff"/><path d="M${f1(cx - 22)} ${f1(mid + 12)}L${f1(cx - 8)} ${f1(mid + 1)}" stroke="#D9B47A" stroke-width="1" stroke-linecap="round"/>`;
      case 'plants':
        return `<circle cx="${f1(cx)}" cy="${f1(mid + 1)}" r="9" fill="#000" opacity=".18"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="9" fill="#BFB6A4"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="7" fill="#5FB7E8"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="2" fill="#BFB6A4"/><path d="M${f1(cx - 3)} ${f1(mid - 2)}q3-3 6 0" stroke="#fff" stroke-width=".7" fill="none" opacity=".7"/>${plant(8, top + 5, 1)}${plant(w - 8, top + 5, 1)}${plant(8, h - 8, 1.1)}${plant(w - 8, h - 8, 1.1)}${plant(cx, h - 6, 0.8)}`;
      case 'ballroom':
        return `<rect x="${f1(cx - w * 0.3)}" y="${f1(top + 2)}" width="${f1(w * 0.6)}" height="${f1(h - top - 6)}" fill="none" stroke="#E2B84A" stroke-width=".7" opacity=".7"/>${[
          [0.3, 0.38],
          [0.7, 0.38],
          [0.5, 0.7],
        ]
          .map(([a, b]) => `<circle cx="${f1(w * a)}" cy="${f1(h * b)}" r="9" fill="url(#kq-glow)"/>`)
          .join(
            '',
          )}${kqSh(6, h - 20, 16, 14, 2)}<path d="M6 ${f1(h - 20)}h12c4 0 6 3 6 7s-3 7-7 7h-11z" fill="#141416"/><rect x="6" y="${f1(h - 20)}" width="12" height="2.6" fill="#F4F4F4"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${f1(7 + i * 1.9)}" y="${f1(h - 20)}" width=".8" height="1.6" fill="#141416"/>`).join('')}<circle cx="${f1(15)}" cy="${f1(h - 9)}" r="1.6" fill="#333"/>`;
      case 'kitchen':
        return `<rect x="2" y="${top}" width="${w - 4}" height="6" fill="#B8BCC4"/><rect x="2" y="${top + 5}" width="${w - 4}" height="1.2" fill="#8A8E96"/>${[0.22, 0.34].map(a => `<circle cx="${f1(w * a)}" cy="${top + 3}" r="1.8" fill="#2E2E33"/><circle cx="${f1(w * a)}" cy="${top + 3}" r=".9" fill="#E84A2E"/>`).join('')}<rect x="${f1(w * 0.55)}" y="${top + 1}" width="9" height="4" rx="1" fill="#DDE6EE" stroke="#8A8E96" stroke-width=".4"/><rect x="${w - 8}" y="${top + 8}" width="6" height="10" rx="1" fill="#E8ECF0" stroke="#A8ACB4" stroke-width=".4"/>${kqSh(cx - 11, mid + 1, 22, 10, 1.5)}<rect x="${f1(cx - 11)}" y="${f1(mid + 1)}" width="22" height="10" rx="1.5" fill="#B5753A"/><rect x="${f1(cx - 11)}" y="${f1(mid + 1)}" width="22" height="2" rx="1" fill="#8E5A2A"/><circle cx="${f1(cx - 4)}" cy="${f1(mid + 6)}" r="2" fill="#E5322B"/><circle cx="${f1(cx + 4)}" cy="${f1(mid + 6)}" r="2" fill="#F7C531"/>`;
      case 'closet':
        return `<rect x="4" y="${top + 2}" width="${w - 8}" height="1" fill="#555"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${f1(6 + (i * (w - 12)) / 7)}" y="${top + 3}" width="${f1((w - 12) / 7 - 1)}" height="11" rx="1" fill="${['#E5322B', '#1E7FE0', '#F5C400', '#2DB34A', '#8A4FD0', '#F06FA8', '#333'][i]}"/>`).join('')}${[0, 1, 2].map(i => `<rect x="${f1(cx - 12 + i * 9)}" y="${f1(h - 8)}" width="6" height="4" rx="1" fill="#6B4220"/>`).join('')}`;
      case 'laundry':
        return `${[cx - 10, cx + 2].map(x => `${kqSh(x, mid - 6, 10, 11, 1)}<rect x="${f1(x)}" y="${f1(mid - 6)}" width="10" height="11" rx="1" fill="#F4F6F8" stroke="#A8B4BC" stroke-width=".5"/><circle cx="${f1(x + 5)}" cy="${f1(mid)}" r="3.4" fill="#5FB7E8" stroke="#8A969E" stroke-width=".6"/>`).join('')}<rect x="${f1(cx - 6)}" y="${f1(h - 8)}" width="12" height="5" rx="1.4" fill="#C9A86A"/>`;
      case 'bath':
        return `${kqSh(4, mid - 7, 22, 13, 6)}<rect x="4" y="${f1(mid - 7)}" width="22" height="13" rx="6" fill="#fff" stroke="#A8B4BC" stroke-width=".5"/><rect x="6.5" y="${f1(mid - 4.5)}" width="17" height="8" rx="4" fill="#9FD8F0"/><rect x="${w - 12}" y="${top + 2}" width="8" height="6" rx="2" fill="#fff" stroke="#A8B4BC" stroke-width=".5"/><circle cx="${w - 8}" cy="${top + 5}" r="1.6" fill="#9FD8F0"/>`;
      case 'bed':
        return `${kqSh(cx - 11, mid - 9, 22, 22, 2)}<rect x="${f1(cx - 11)}" y="${f1(mid - 9)}" width="22" height="22" rx="2" fill="#F4F0FA"/><rect x="${f1(cx - 11)}" y="${f1(mid - 1)}" width="22" height="14" rx="2" fill="#8E6FC2"/><rect x="${f1(cx - 9)}" y="${f1(mid - 7)}" width="8" height="5" rx="1.6" fill="#fff"/><rect x="${f1(cx + 1)}" y="${f1(mid - 7)}" width="8" height="5" rx="1.6" fill="#fff"/>${[cx - 16, cx + 12].map(x => `<rect x="${f1(x)}" y="${f1(mid - 8)}" width="4" height="4" rx=".6" fill="#6B4220"/>`).join('')}`;
    }
    return '';
  }
  let KQ_ART = {};
  function kqPlq(g, i) {
    const R = ROOMS[i],
      w = R.w * CU,
      nm = cn(g, 'r' + i).toUpperCase(),
      ws = nm.split(' ');
    let ln = [nm];
    if (ws.length > 1 && (w - 8) / (nm.length * 0.64) < 8.6) ln = [ws.slice(0, -1).join(' '), ws[ws.length - 1]];
    else if (ws.length === 1 && nm.length >= 10 && (w - 8) / (nm.length * 0.64) < 8.6) {
      const h = Math.ceil(nm.length / 2);
      ln = [nm.slice(0, h) + '-', nm.slice(h)];
    }
    const L = Math.max(...ln.map(t => t.length)),
      fs = Math.min(9.6, (w - 8) / (L * 0.64)),
      pad = fs * 0.3,
      lh = fs * 1.02,
      ph = pad * 2 + lh * ln.length,
      pw = Math.min(
        w - 3,
        L * fs * 0.75 + 6,
      ); /* Georgia bold capitals are about.75 em wide: a line that would touch the plaque border is set to an exact width */
    return {
      ln,
      fs,
      pad,
      lh,
      ph,
      pw,
      tl: t => (t.length * fs * 0.75 > pw - 4.5 ? f1(pw - 4.5) : 0),
      y0: 1.6,
      bot: 1.6 + ph,
    };
  }
  const cellXY = k => {
    const [r, c] = k.split('_').map(Number);
    return [CPAD + c * CU + CU / 2, CPAD + r * CU + CU / 2];
  };
  const roomMid = i => {
    const R = ROOMS[i];
    return [CPAD + R.c * CU + (R.w * CU) / 2, CPAD + R.r * CU + (R.h * CU) / 2];
  };
  const KQ_WCOL = {
    0: ['#E8A317', '#8A5A10'],
    1: ['#9FB4CC', '#4A5566'],
    2: ['#7C8FA8', '#3E4A5C'],
    3: ['#5A6272', '#1E232C'],
    4: ['#D2A66A', '#7A5426'],
    5: ['#D8452F', '#7A1E12'],
    10: ['#4B4F58', '#17191D'],
    11: ['#3E8BF0', '#173E7A'],
    12: ['#E86FA8', '#8A2758'],
    13: ['#E2392B', '#7A140C'],
    14: ['#3B414D', '#121418'],
    15: ['#F0B84A', '#8A5A10'],
  };
  function kqWpnArt(i, g) {
    const id = g && g.theme === 'apt' ? 10 + i : i,
      P2 = WPN[id] || WPN[2],
      c = KQ_WCOL[id] || ['#C9CFD7', '#2A2E36'],
      L = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return (
      `<svg class="kqwg kqwc" viewBox="-6.2 -6.2 12.4 12.4" aria-hidden="true"><circle r="5.7" fill="#1B1410"/><circle r="4.95" fill="#FFFDF6"/><circle r="4.95" fill="${c[0]}" opacity=".3"/>` +
      P2.map(([d, w]) => `<path d="${d}" ${L} stroke="#1B1410" stroke-width="${f1(w + 1.5)}"/>`).join('') +
      P2.map(([d, w]) => `<path d="${d}" ${L} stroke="${c[0]}" stroke-width="${w}"/>`).join('') +
      P2.map(
        ([d, w]) =>
          `<path d="${d}" ${L} stroke="#fff" stroke-width="${f1(w * 0.32)}" opacity=".8" transform="translate(-.2,-.25)"/>`,
      ).join('') +
      `<path d="M-3.9-1.7A4.3 4.3 0 0 1-1.6-3.95" stroke="#fff" stroke-width=".75" stroke-linecap="round" fill="none" opacity=".9"/></svg>`
    );
  }
  function kqTex(kd, w, h) {
    const [a, b, t] = kqFloor(kd);
    let o = '';
    if (t === 'plank')
      for (let y = 5; y < h; y += 5) o += `<path d="M0 ${y - 0.4}H${w}" stroke="${b}" stroke-width=".5"/>`;
    else if (t === 'checker') {
      for (let y = 0; y < h; y += 5)
        for (let x = (y / 5) % 2 ? 5 : 0; x < w; x += 10)
          o += `<rect x="${x}" y="${y}" width="5" height="5" fill="${b}"/>`;
    } else if (t === 'tile' || t === 'marble' || t === 'parquet') {
      for (let y = 0; y < h; y += 6) o += `<path d="M0 ${y}H${w}" stroke="${b}" stroke-width=".5"/>`;
      for (let x = 0; x < w; x += 6) o += `<path d="M${x} 0V${h}" stroke="${b}" stroke-width=".5"/>`;
    }
    return o;
  }
  /* a single room as a picture (cards, scene) */
  function kqRoomPic(g, i) {
    const R = ROOMS[i],
      w = R.w * CU,
      h = R.h * CU,
      kd = ckind(g, i);
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" class="kq-rpic" aria-hidden="true">${(window.GNART || {})['cr_' + kd] ? `<image href="${GNART['cr_' + kd]}" x="-2" y="-2" width="${w + 4}" height="${h + 4}" preserveAspectRatio="xMidYMid slice"/>` : `<rect width="${w}" height="${h}" fill="${kqFloor(kd)[0]}"/>${kqTex(kd, w, h)}<rect width="${w}" height="${h}" fill="url(#kq-wall)"/>${kqFurn(kd, w, h)}`}</svg>`;
  }
  /* the TV and the phones */
  const G0 = { theme: 'manor', cats: { s: CLUE_THEMES.manor.s, w: CLUE_THEMES.manor.w, r: CLUE_THEMES.manor.r } };
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const colOf = (S, s) =>
    (S.chars && S.chars.cols && S.chars.cols[s]) ||
    { p1: '#1F6BFF', p2: '#FF2D87', p3: '#22A653', p4: '#F5821F', p5: '#8E44C9', p6: '#16B2C6' }[s] ||
    '#E5322B';
  const cname = c => G0.cats[c[0]][+c.slice(1)];
  const susN = c => cname(c).replace(/^(Miss|Mrs\.|Mr\.|Colonel|Professor) /, '');
  const W0 = BC * CU + CPAD * 2,
    H0 = BR * CU + CPAD * 2;
  function boardArt() {
    // the phone's mansion floor plan (kqArt), drawn flat for the TV
    if (boardArt.v) return boardArt.v;
    const g = G0;
    let cells = '',
      rooms = '',
      mats = '',
      walls = '';
    for (let r = 0; r < BR; r++)
      for (let c = 0; c < BC; c++) {
        if (!HALL[r * BC + c]) continue;
        const id = 'x' + r + '_' + c,
          x = CPAD + c * CU,
          y = CPAD + r * CU,
          si = SUS_START.indexOf(id);
        cells +=
          `<rect x="${x + 0.35}" y="${y + 0.35}" width="${CU - 0.7}" height="${CU - 0.7}" fill="${si >= 0 ? SUS_COL[si] : (r + c) % 2 ? '#F2CF6E' : '#EEC862'}"/>` +
          (si >= 0 ? `<circle cx="${x + CU / 2}" cy="${y + CU / 2}" r="2.6" fill="#fff" opacity=".55"/>` : '');
      }
    ROOMS.forEach((R, i) => {
      const x = CPAD + R.c * CU,
        y = CPAD + R.r * CU,
        w = R.w * CU,
        h = R.h * CU,
        kd = ckind(g, i);
      rooms += `<g transform="translate(${x},${y})"><rect width="${w}" height="${h}" fill="url(#kqp-${kd})"/><rect width="${w}" height="${h}" fill="url(#kq-wall)"/>${kqFurn(kd, w, h)}`;
      if (PASSAGE[i] != null) {
        const px = R.c === 0 ? 2 : w - 14,
          py = h - 12;
        rooms += `<g transform="translate(${px},${py})"><rect width="12" height="10" rx="1" fill="#2A1A10"/>${[0, 1, 2, 3].map(s => `<rect x="${1 + s * 0.6}" y="${1.4 + s * 2}" width="${f1(10 - s * 1.2)}" height="1.4" fill="#C9A86A" opacity="${(1 - s * 0.2).toFixed(2)}"/>`).join('')}</g>`;
      }
      {
        const Q = kqPlq(g, i);
        rooms += `<g transform="translate(${f1(w / 2)},${Q.y0})"><rect x="${f1(-Q.pw / 2)}" y="0" width="${f1(Q.pw)}" height="${f1(Q.ph)}" rx="2" fill="#140E0A" opacity=".9"/><rect x="${f1(-Q.pw / 2 + 0.7)}" y=".7" width="${f1(Q.pw - 1.4)}" height="${f1(Q.ph - 1.4)}" rx="1.5" fill="none" stroke="#E2B84A" stroke-width=".6"/>${Q.ln.map((t, k) => `<text y="${f1(Q.pad + Q.lh * k + Q.fs * 0.8)}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${f1(Q.fs)}"${Q.tl(t) ? ` textLength="${Q.tl(t)}" lengthAdjust="spacingAndGlyphs"` : ''} fill="#FFF1C4">${t}</text>`).join('')}</g></g>`;
      }
      walls += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2A1A10" stroke-width="2.2"/>`;
      R.doors.forEach(([r, c]) => {
        const side = r < R.r ? 't' : r >= R.r + R.h ? 'b' : c < R.c ? 'l' : 'r';
        const dx = CPAD + c * CU,
          dy = CPAD + r * CU;
        const [gx, gy, gw, gh] =
          side === 't'
            ? [dx + 1.4, dy + CU - 1.4, CU - 2.8, 2.8]
            : side === 'b'
              ? [dx + 1.4, dy - 1.4, CU - 2.8, 2.8]
              : side === 'l'
                ? [dx + CU - 1.4, dy + 1.4, 2.8, CU - 2.8]
                : [dx - 1.4, dy + 1.4, 2.8, CU - 2.8];
        walls += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${kqFloor(kd)[0]}"/>`;
        mats += `<rect x="${dx + 1.6}" y="${dy + 1.6}" width="${CU - 3.2}" height="${CU - 3.2}" rx="1" fill="#8C3A2A" opacity=".85"/><rect x="${dx + 2.6}" y="${dy + 2.6}" width="${CU - 5.2}" height="${CU - 5.2}" rx=".6" fill="none" stroke="#E2B84A" stroke-width=".4"/>`;
      });
    });
    const C = CENTER,
      cx = CPAD + C.c * CU,
      cy = CPAD + C.r * CU,
      cw = C.w * CU,
      ch = C.h * CU;
    const center = `<g transform="translate(${cx},${cy})"><rect width="${cw}" height="${ch}" fill="#3A2416"/>${[0, 1, 2, 3, 4, 5].map(s => `<rect x="${f1(3 + s * 1.6)}" y="${f1(3 + s * 1.6)}" width="${f1(cw - 6 - s * 3.2)}" height="${f1(ch - 6 - s * 3.2)}" fill="none" stroke="#5A3A22" stroke-width="1" opacity="${(0.9 - s * 0.1).toFixed(2)}"/>`).join('')}<g transform="translate(${cw / 2},${ch / 2 - 2})">${kqSh(-13, -9, 26, 18, 1.4)}<rect x="-13" y="-9" width="26" height="18" rx="1.4" fill="#E9D9A8"/><path d="M-13-9L0 2L13-9" fill="#D9C68E" stroke="#B8A26A" stroke-width=".6"/><circle cx="0" cy="2" r="3.2" fill="#A8232B"/><text y="3.4" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="3.6" fill="#F4E3B0">?</text></g><text transform="translate(${cw / 2},${ch - 7})" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="9" fill="#E2B84A" letter-spacing="1.4">CLUE</text></g>`;
    return (boardArt.v = `${kqDefs()}<rect width="${W0}" height="${H0}" rx="6" fill="#1F3D2E"/><rect x="${CPAD - 2}" y="${CPAD - 2}" width="${W0 - CPAD * 2 + 4}" height="${H0 - CPAD * 2 + 4}" rx="2" fill="#2A1A10"/>${cells}${mats}${rooms}${walls}${center}`);
  }
  const litSvg = R => {
    if (!R) return '';
    let o = '';
    (R.cells || []).forEach(k => {
      const [r, c] = k.split('_').map(Number);
      o += `<rect class="clit" x="${CPAD + c * CU - 1}" y="${CPAD + r * CU - 1}" width="${CU + 2}" height="${CU + 2}" rx="3"/>`;
    });
    (R.rooms || []).forEach(i => {
      const Q = ROOMS[i];
      o += `<rect class="croom" x="${CPAD + Q.c * CU + 1.5}" y="${CPAD + Q.r * CU + 1.5}" width="${Q.w * CU - 3}" height="${Q.h * CU - 3}" rx="2"/>`;
    });
    return o;
  };
  function spots(p) {
    // where every pawn and weapon sits, in board units (pawns low in a room, weapons under the plaque)
    const out = {};
    ROOMS.forEach((R, i) => {
      const id = 'r' + i,
        x = CPAD + R.c * CU,
        y = CPAD + R.r * CU,
        w = R.w * CU,
        h = R.h * CU;
      const ps = Object.keys(p.tok).filter(s => p.tok[s] === id),
        ws = Object.keys(p.wpn || {}).filter(k => p.wpn[k] === id);
      const wy = y + Math.max(kqPlq(G0, i).bot + 7, h * 0.5 - 6),
        py = Math.min(y + h - 7, Math.max(wy + 12, y + h * 0.5 + 9));
      ps.forEach((s, k) => {
        out[s] = [x + w / 2 + (k - (ps.length - 1) / 2) * Math.min(13, (w - 10) / Math.max(1, ps.length - 1)), py];
      });
      ws.forEach((k2, k) => {
        out[k2] = [x + w / 2 + (k - (ws.length - 1) / 2) * Math.min(11, (w - 10) / Math.max(1, ws.length - 1)), wy];
      });
    });
    Object.keys(p.tok).forEach(s => {
      const v = p.tok[s];
      if (v[0] === 'x') {
        const [r, c] = v.slice(1).split('_').map(Number);
        out[s] = [CPAD + c * CU + CU / 2, CPAD + r * CU + CU / 2];
      }
    });
    return out;
  }
  const ownerOf = (p, sid) => p.P.find(q => p.who[q] === sid);
  const cqPic = c => {
    try {
      if (!document.documentElement.classList.contains('ph') || !V || !V.t3) return '';
      const u = c[0] === 'r' ? V.roomPh[c] || (V.roomPh[c] = roomPhoto(+c.slice(1))) : V.photos[c];
      return u ? `<img class="cqimg ${c[0]}" src="${u}" alt="">` : '';
    } catch (_) {
      return '';
    }
  };
  const cardArt = c =>
    cqPic(c) ||
    (c[0] === 's'
      ? `<span class="cqpf" style="--c:${SUS_COL[+c.slice(1)]}">${kqPawn(SUS_COL[+c.slice(1)])}</span>`
      : c[0] === 'w'
        ? `<span class="cqwf">${kqWpnArt(+c.slice(1), G0)}</span>`
        : `<span class="cqrf">${kqRoomPic(G0, +c.slice(1))}</span>`);
  const cardH = (c, extra) =>
    `<span class="cqcard ${c[0]} ${extra || ''}" style="--band:${c[0] === 's' ? SUS_COL[+c.slice(1)] : c[0] === 'w' ? '#8C939C' : kqFloor(ckind(G0, +c.slice(1)))[1]}"><small>${CAT1[c[0]]}</small>${cardArt(c)}<b>${esc(cname(c))}</b></span>`;
  const back = `<span class="cqcard back"><i>?</i></span>`;
  const dieH = n =>
    `<span class="cqdie">${Array.from({ length: 9 }, (_, i) => `<i class="${(PIPS[n] || []).includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;

  const CSS = `

.cqph{display:flex;flex-direction:column;gap:10px;padding:2px 0 18px}
.cqtabs{display:flex;gap:8px}.cqtabs button{flex:1;border:0;border-radius:14px;padding:10px;font:inherit;font-weight:900;font-size:15px;background:rgba(0,0,0,.08);color:inherit}.cqtabs button.on{background:#2a1a10;color:#E2B84A}
.cqq{font-size:21px;font-weight:900;text-align:center;margin:4px 0 0}.cqhint{font-size:14px;font-weight:700;text-align:center;opacity:.75;margin:0}
.cqbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;border:0;border-radius:16px;padding:15px;font:inherit;font-weight:900;font-size:18px;background:#2a1a10;color:#FFE9A8;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.cqbtn.alt{background:#fff;color:#2a1a10}.cqbtn.red{background:#A8232B;color:#fff}.cqbtn[disabled]{opacity:.4}
.cqrow{display:flex;gap:8px}.cqrow>*{flex:1}
.cqgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.cqcell{border:0;border-radius:14px;background:#fff;color:#2a1a10;padding:6px 4px 8px;font:inherit;font-weight:800;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 3px 0 rgba(0,0,0,.12);position:relative;border-top:5px solid var(--band,#ccc)}
.cqcell .kq-pawn{height:54px}.cqcell .kqwg{width:44px;height:44px}.cqcell .kq-rpic{width:100%;height:46px;border-radius:8px}
.cqcell.pk{outline:3px solid #E2B84A;background:#FFF4D0}.cqcell[disabled]{opacity:.35}.cqcell em{position:absolute;right:5px;top:3px;font-style:normal;font-weight:900;color:#1a7a3a}
.cqmini{position:relative;width:100%;aspect-ratio:${W0}/${H0};border-radius:10px;overflow:hidden;touch-action:manipulation}
.cqmini>svg{position:absolute;inset:0;width:100%;height:100%}
.cqmini .me{position:absolute;width:5.5%;transform:translate(-50%,-75%);pointer-events:none}.cqmini .me .kq-pawn{width:100%}
.cqhand{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.cqhand .cqcard{width:104px;font-size:12px;padding:5px}.cqhand .cqcard .cqpf,.cqhand .cqcard .cqwf,.cqhand .cqcard .cqrf{width:88px;height:70px}.cqhand .cqcard b{font-size:13px}
.cqshowb{border:0;background:none;padding:0}
.cqph h4{margin:6px 0 2px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}
.cqnb h4{margin:8px 0 4px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}
.cqnb button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:#fff;color:#2a1a10;border-radius:12px;padding:9px 12px;margin-bottom:5px;font:inherit;font-weight:800;font-size:15px;text-align:left}
.cqnb button i{font-style:normal;margin-left:auto;font-weight:900;min-width:70px;text-align:right}.cqnb button.mine{background:#DFF5E3}.cqnb button.seen{background:#E3EEFF}.cqnb button.x{opacity:.5;text-decoration:line-through}.cqnb button.q i{color:#c07a00}
.cqwait{text-align:center;padding:14px 6px}.cqwait .av{width:64px;height:64px}.cqwait b{display:block;font-size:20px;font-weight:900;margin-top:6px}.cqwait span{display:block;font-size:15px;font-weight:700;opacity:.8;margin-top:4px}
.cqgot{display:flex;flex-direction:column;align-items:center;gap:6px;background:#2a1a10;color:#FFE9A8;border-radius:18px;padding:14px}.cqgot .cqcard{width:150px}.cqgot .cqcard .cqpf,.cqgot .cqcard .cqwf,.cqgot .cqcard .cqrf{width:130px;height:100px}
/* phones: the purple Trivia look */
.cqph{font-family:"Lavi Text",system-ui,sans-serif;color:#fff}
html.ph:has(.cqph) .top{background:#F1F0FF;border-bottom-color:#F2559A}
html.ph:has(.cqph),html.ph:has(.cqph) body{background:linear-gradient(180deg,#3a1d7a 0%,#7b3fe0 62%,#f07fb0 100%) fixed !important}
.cqhd{display:flex;align-items:center;gap:10px;background:#f3f0ff;color:#2A2035;border-radius:16px;padding:6px 10px}
.cqhd .av{width:40px;height:40px;border-radius:50%;border:3px solid var(--c);overflow:hidden;background:#fff;flex:none}.cqhd .av svg{width:100%;height:100%}
.cqhd b{display:block;font:18px "Lavi Display";font-weight:400}.cqhd small{font-weight:600;font-size:13px;opacity:.65}.cqhd .pw{margin-left:auto}.cqhd .pw svg{height:36px}
.cqph .cqq{font:28px "Lavi Display";font-weight:400;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.3);margin:6px 0 0}
.cqph .cqhint{color:#fff;opacity:.9;font-weight:600}
.cqph .lab{font:16px "Lavi Display";letter-spacing:4px;color:#FFC1DA;text-align:center;margin:6px 0 -2px}
.cqph .cqtabs button{background:rgba(255,255,255,.16);color:#fff;font-family:"Lavi Display";font-weight:400;font-size:17px}.cqph .cqtabs button.on{background:#FFC1DA;color:#2A2035}
.cqph .cqbtn{background:#FFC1DA;color:#2A2035;border-radius:20px;font:24px "Lavi Display";font-weight:400;padding:13px;box-shadow:0 6px 0 #C2337A}
.cqph .cqbtn:active{transform:translateY(4px);box-shadow:0 2px 0 #C2337A}
.cqph .cqbtn.pink{background:#E875A5;color:#fff;box-shadow:0 6px 0 #a4436d;font-size:20px}
.cqph .cqbtn.alt{background:rgba(255,255,255,.18);color:#fff;box-shadow:none;font-size:19px;border:2px solid rgba(255,255,255,.35)}
.cqph .cqcell{background:#FFF6DA;border:3px solid #E9B934;border-top-width:3px;color:#2A2035;font:14px "Lavi Display";font-weight:400;padding:6px 2px 14px}
.cqph .cqcell.pk{background:#FFC1DA;outline:none;box-shadow:0 0 0 4px #fff}
.cqph .cqcell.kn{opacity:.75}
.cqph .cqcell em{position:absolute;left:0;right:0;top:auto;bottom:1px;font:600 10px "Lavi Text";color:#a01818;text-align:center}
.cqph .cqmini{border:3px solid #F2559A;border-radius:14px}
.cqshows{display:flex;flex-direction:column;gap:10px}
.cqshow{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#FFF6DA;color:#2A2035;border:4px solid #E9B934;border-radius:18px;padding:10px;font:inherit;box-shadow:0 5px 0 rgba(0,0,0,.25)}
.cqshow .ar{width:54px;height:58px;display:flex;align-items:center;justify-content:center;flex:none;border-radius:10px;overflow:hidden}.cqshow .ar svg{max-width:54px;max-height:58px}
.cqshow b{display:block;font:24px "Lavi Display";font-weight:400}.cqshow small{font-weight:600;font-size:14px;color:#5c5870}
.cqshow.off{opacity:.45;border-color:#bbb;box-shadow:none}.cqshow.off .ar{background:#ddd}
.cqph .cqnb{background:#FFF6DA;border-radius:14px;overflow:hidden;color:#2A2035}
.cqph .cqnb .h{display:flex;justify-content:space-between;background:#2A2035;color:#FFC1DA;font:14px "Lavi Display";letter-spacing:3px;padding:5px 12px}
.cqph .cqnb button{display:flex;align-items:center;width:100%;border:0;border-bottom:1px solid #eadcb3;background:none;color:#2A2035;border-radius:0;padding:8px 12px;margin:0;font:600 15px "Lavi Text";text-align:left}
.cqph .cqnb button .n{flex:1}.cqph .cqnb button i{font-style:normal;font-weight:700;min-width:0}
.cqph .cqnb button.kn .n{text-decoration:line-through;color:#999}.cqph .cqnb button i.mine{color:#a01818}.cqph .cqnb button i.seen{color:#1F8A3B}
.cqph .cqnb button.x .n{text-decoration:line-through;color:#999}.cqph .cqnb button.x{opacity:1}.cqph .cqnb button.q i{color:#c07a00}
.cqph .cqnb button[disabled]{opacity:1}
.cqph .cqwait{color:#fff}.cqph .cqwait b{font:26px "Lavi Display";font-weight:400}.cqph .cqwait .av{width:84px;height:84px;display:block;margin:0 auto;border-radius:50%;background:#fff;overflow:hidden}
.cqph .cqwait .big svg{height:110px}
.cqph .cqgot{background:#13122a;border:3px solid #F2559A;color:#fff}.cqph .cqgot>b{font:22px "Lavi Display";font-weight:400;color:#FFC1DA}
.cqph .cqcard{background:#FFF6DA;border:3px solid #E9B934;border-top-width:6px;color:#2A2035}
/* the 3D TV (Trivia look). 1rem = 16px on a 1920 wide TV. */
.cqtv{position:absolute;inset:0;background:#3a2418;overflow:hidden;font-family:"Lavi Text",system-ui,sans-serif;color:#fff}
.cq3d{position:absolute;inset:0}.cq3d canvas{display:block;width:100%;height:100%}
.cqload{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:2.4rem "Lavi Display";color:#FFC1DA;z-index:4;text-align:center}
.cqload small{display:block;font:600 1.3rem "Lavi Text";color:#d8d0c0;margin-top:.4rem}
.cqtop{position:absolute;left:0;right:0;top:0;height:5.75rem;display:flex;align-items:center;justify-content:space-between;gap:1.2rem;padding:0 1.9rem;z-index:20;background:linear-gradient(#23223a,#171722);border-bottom:.25rem solid #F2559A;box-shadow:0 .4rem 1.2rem rgba(0,0,0,.4)}
.cqtop .t{font:2.6rem "Lavi Display";color:#fff;letter-spacing:.03em;white-space:nowrap}.cqtop .t small{font:600 1.25rem "Lavi Text";color:#B8B5D6;margin-left:.75rem}
.cqtop .pill{background:#FFC1DA;color:#2A2035;border-radius:99rem;padding:.6rem 1.9rem;font:2.1rem "Lavi Display";box-shadow:0 .3rem 0 #C2337A;max-width:70rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:uppercase}
.cqtop .chip{background:#2f2d4a;border:.12rem solid #4a4870;border-radius:99rem;color:#fff;font:600 1.5rem "Lavi Text";padding:.5rem 1.25rem;white-space:nowrap}
.cqmap{position:absolute;left:1rem;top:6.75rem;width:18.75rem;background:#13122a;border:.25rem solid #F2559A;border-radius:1.4rem;padding:.6rem;z-index:10;box-shadow:0 .5rem 1.5rem rgba(0,0,0,.4)}
.cqmap h4{margin:0 0 .4rem;color:#FFC1DA;font:1.5rem "Lavi Display";font-weight:400;text-align:center}
.cqmap .mb{position:relative;width:17rem;aspect-ratio:26/27;border-radius:.75rem;overflow:hidden;margin:0 auto;background:#24453a}
.cqmap .mb img{width:100%;height:100%;display:block}
.cqmap .lg{color:#cfcde6;font:600 1.05rem "Lavi Text";text-align:center;margin-top:.5rem}
.cqdot{position:absolute;width:1.1rem;height:1.1rem;border-radius:50%;border:.18rem solid #fff;margin:-.55rem 0 0 -.55rem;box-shadow:0 .1rem .25rem rgba(0,0,0,.6);transition:left .5s,top .5s}
.cqdot.np{width:.75rem;height:.75rem;margin:-.375rem 0 0 -.375rem;border-width:.12rem;opacity:.8}
.cqdot.on{width:1.6rem;height:1.6rem;margin:-.8rem 0 0 -.8rem;box-shadow:0 0 0 .25rem #F2559A,0 0 1rem #F2559A;z-index:2}
.cqcase{position:absolute;left:1rem;top:30rem;bottom:13rem;width:18.75rem;background:#13122a;border:.25rem solid #4a4870;border-radius:1.4rem;padding:.75rem .9rem;z-index:10;overflow:hidden;display:flex;flex-direction:column}
.cqcase h4{margin:0 0 .5rem;color:#FFC1DA;font:1.5rem "Lavi Display";font-weight:400;text-align:center}
.cqcase .ln{font:600 1.06rem "Lavi Text";padding:.4rem 0;border-bottom:.06rem solid #2f2d4a;color:#d8d6ef;line-height:1.25}.cqcase .ln b{font-family:"Lavi Display";font-weight:400;color:#fff}
.cqcase .ln:last-child{border:0}.cqcase .ln.nb b.x{color:#7CE08A}
.cqcase .none{font:600 1.1rem "Lavi Text";color:#9a98b8;text-align:center;margin-top:1rem}
.cqside{position:absolute;right:1.25rem;top:6.75rem;width:21.25rem;z-index:10;text-align:center}
.cqdice{display:flex;justify-content:center;gap:1.4rem;margin:.25rem 0 0;min-height:7.5rem}
.cqdie3{width:7.5rem;height:7.5rem;background:#fff;border-radius:1.5rem;box-shadow:inset -.4rem -.5rem 0 #e3dfd3,0 .5rem 0 rgba(0,0,0,.35);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:1rem;transform:rotate(-8deg)}
.cqdie3+.cqdie3{transform:rotate(7deg)}
.cqdie3 i{width:1.4rem;height:1.4rem;border-radius:50%;background:#C8102E;align-self:center;justify-self:center}
.cqdie3.roll{animation:cqroll .7s cubic-bezier(.2,.8,.3,1.2)}@keyframes cqroll{0%{transform:rotate(-260deg) scale(.3) translateY(-4rem)}100%{}}
.cqdie3.idle{opacity:.35}
.cqres{margin-top:1rem;background:#FFF6DA;border:.3rem solid #E9B934;border-radius:1.4rem;padding:.75rem;font:1.9rem "Lavi Display";color:#2A2035}
.cqres b{font:4rem "Lavi Display";color:#C8102E;display:block;line-height:1}
.cqres small{display:block;font:600 1.25rem "Lavi Text";color:#5c5870}
.cqnext{margin-top:.75rem;background:#13122a;border:.2rem solid #4a4870;border-radius:1.1rem;color:#fff;padding:.75rem 1rem;text-align:left;font:600 1.3rem "Lavi Text"}
.cqnext b{color:#FFC1DA;font-family:"Lavi Display";font-weight:400}.cqnext span{opacity:.75}
.cqdash{position:absolute;left:.75rem;right:.75rem;bottom:.6rem;height:11rem;display:flex;gap:.75rem;z-index:15}
.cqpc{flex:1;min-width:0;background:#fff;border-radius:1.4rem;border:.3rem solid var(--c);position:relative;padding:.6rem .6rem .5rem 7rem;box-shadow:0 .4rem 0 rgba(0,0,0,.25);overflow:hidden;transition:transform .35s,box-shadow .35s;color:#2A2035}
.cqpc.on{transform:translateY(-.9rem);box-shadow:0 0 0 .4rem #F2559A,0 .6rem 1.9rem rgba(242,85,154,.7)}
.cqpc.out{opacity:.6;filter:grayscale(.6)}
.cqpc .face{position:absolute;left:.6rem;top:.6rem;width:5.75rem;height:5.75rem;border-radius:50%;border:.4rem solid var(--c);background:#fff;overflow:hidden}
.cqpc .face .av,.cqpc .face svg{width:100%;height:100%;display:block}
.cqpc .nm{position:absolute;left:.4rem;top:6.1rem;width:6.25rem;text-align:center;background:var(--c);color:#fff;border-radius:99rem;font:1.35rem "Lavi Display";padding:.1rem .2rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cqpc .sus{display:flex;align-items:center;gap:.5rem;font:1.7rem "Lavi Display";padding-right:.5rem;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cqpc .sus svg{width:1.9rem;height:2.6rem;flex:none}
.cqpc .row{display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.5rem;max-height:4.4rem;overflow:hidden}
.cqtag{font:600 1.06rem "Lavi Text";border-radius:.6rem;padding:.2rem .55rem;background:#F1EFF5;color:#2A2035;white-space:nowrap}
.cqtag.r{background:#FFF1DE}.cqtag.k{background:#E5F0FF}.cqtag.x{background:#FFE1E1;color:#a01818}
.cqfan{position:absolute;right:.75rem;bottom:.6rem;display:flex;align-items:flex-end}
.cqfan i{width:1.9rem;height:2.75rem;border-radius:.4rem;background:linear-gradient(135deg,#7a1020,#C8102E);border:.12rem solid #fff;margin-left:-.9rem;box-shadow:0 .12rem .2rem rgba(0,0,0,.3);display:block}
.cqfan i:nth-child(1){transform:rotate(-12deg)}.cqfan i:nth-child(2){transform:rotate(-4deg)}.cqfan i:nth-child(3){transform:rotate(4deg)}.cqfan i:nth-child(4){transform:rotate(12deg)}
.cqfan b{font:1.2rem "Lavi Display";color:#7a1020;margin-left:.3rem}
.cqturn{position:absolute;left:.25rem;top:.1rem;z-index:3;background:#FFC1DA;color:#2A2035;font:1rem "Lavi Display";padding:.1rem .6rem;border-radius:99rem}
/* moments: suggestion, accusation, picking */
.cqmo{position:absolute;inset:0;z-index:30;pointer-events:none;opacity:0;transition:opacity .35s}
.cqmo.show{opacity:1}
.cqmo .dim{position:absolute;inset:0;background:rgba(20,14,40,.6)}
.cqmo .band{position:absolute;left:-2.5rem;right:-2.5rem;top:7.5rem;height:11.25rem;background:#1d1a33;transform:rotate(-2.5deg);display:flex;align-items:center;justify-content:center;box-shadow:0 .6rem 1.9rem rgba(0,0,0,.5);padding:0 6rem}
.cqmo .band h1{margin:0;font:4.1rem "Lavi Display";font-weight:400;color:#FFF3C4;transform:rotate(1deg);text-shadow:0 .3rem 0 #000;text-align:center;line-height:1.08}
.cqmo.show .band{animation:cqband .5s cubic-bezier(.2,.9,.3,1.15)}@keyframes cqband{from{transform:rotate(-2.5deg) translateX(-110%)}}
.cqmo .strip{position:absolute;left:-2.5rem;right:-2.5rem;top:18rem;height:3.5rem;background:#E875A5;transform:rotate(-2.5deg);display:flex;align-items:center;justify-content:center;font:1.75rem "Lavi Display";letter-spacing:.56rem;color:#fff;overflow:hidden}
.cqmo .strip:before{content:"";position:absolute;left:0;top:0;bottom:0;width:38%;background:#1d1a33}
.cqmo .strip span{position:relative}
.cqmo .strip.gold{background:#C2337A}/* no yellow */.cqmo .strip.red{background:#C8102E}.cqmo .strip.green{background:#2FA36B}
.cqmo .cards{position:absolute;left:0;right:0;top:25rem;display:flex;justify-content:center;gap:3.1rem}
.cqcc{width:21.25rem;height:23.1rem;background:#FFF6DA;border:.44rem solid #E9B934;border-radius:1.6rem;box-shadow:0 .9rem 0 rgba(0,0,0,.3);text-align:center;padding:1.1rem;position:relative;color:#2A2035}
.cqmo.show .cqcc{animation:cqdeal .55s cubic-bezier(.2,.9,.3,1.2) both}.cqmo.show .cqcc:nth-child(2){animation-delay:.15s}.cqmo.show .cqcc:nth-child(3){animation-delay:.3s}
@keyframes cqdeal{from{transform:translateY(30rem) rotate(12deg);opacity:0}}
.cqcc .cat{font:1.5rem "Lavi Display";letter-spacing:.38rem;color:#9a7a20}
.cqcc .pic{height:13.75rem;display:flex;align-items:center;justify-content:center;margin:.4rem 0;border-radius:1rem;overflow:hidden;background:#efe8d4}
.cqcc .pic img{width:100%;height:100%;object-fit:cover}.cqcc .pic img.fit{object-fit:contain}
.cqcc .pic svg{height:12rem}
.cqcc h2{margin:.25rem 0 0;font:2.6rem "Lavi Display";font-weight:400;line-height:1.05}
.cqcc .stamp{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%) rotate(-14deg);font:3.4rem "Lavi Display";padding:.2rem 1.2rem;border:.4rem solid;border-radius:1rem;background:rgba(255,255,255,.85)}
.cqcc .stamp.ok{color:#1F8A3B}.cqcc .stamp.no{color:#C8102E}
.cqmo .watch{position:absolute;bottom:1.9rem;left:0;right:0;display:flex;justify-content:center;gap:2.75rem}
.cqwb{text-align:center;color:#fff;font:1.5rem "Lavi Display";width:11.25rem;position:relative;transition:opacity .3s}
.cqwb .f{width:6.5rem;height:6.5rem;border-radius:50%;border:.4rem solid var(--c);overflow:hidden;background:#fff;margin:0 auto .25rem}.cqwb .f .av,.cqwb .f svg{width:100%;height:100%;display:block}
.cqwb .p{background:var(--c);border-radius:99rem;padding:.1rem .9rem;display:inline-block;max-width:11rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cqwb .st{display:block;margin-top:.4rem;font:600 1.2rem "Lavi Text"}
.cqwb .mk{position:absolute;left:7rem;top:-.4rem;width:3.1rem;height:3.1rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font:2rem "Lavi Display";border:.25rem solid #fff}
.cqwb.no .mk{background:#555}.cqwb.yes .mk{background:#42C99A}.cqwb.wait{opacity:.45}.cqwb.ask .mk{background:#FFC1DA;color:#2A2035}
.cqwb.yes .f{box-shadow:0 0 0 .4rem #42C99A,0 0 1.5rem #42C99A}
.cqfly{position:absolute;width:6.9rem;height:9.75rem;border-radius:.9rem;background:linear-gradient(135deg,#7a1020,#C8102E);border:.3rem solid #fff;box-shadow:0 .6rem 1.5rem rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;font:4.4rem "Lavi Display";color:#FFC1DA;right:22rem;bottom:8rem;transform:rotate(14deg);animation:cqfly .9s cubic-bezier(.2,.9,.3,1.1) both}
@keyframes cqfly{from{transform:translate(-30rem,6rem) rotate(-30deg) scale(.4);opacity:0}}
.cqsecret{position:absolute;right:1rem;bottom:1.6rem;background:#13122a;border:.2rem solid #E875A5;color:#fff;font:600 1.4rem "Lavi Text";border-radius:1rem;padding:.6rem 1rem;max-width:30rem}
.cqbig{position:absolute;left:0;right:0;bottom:13.5rem;text-align:center;font:3rem "Lavi Display";color:#FFC1DA;text-shadow:0 .3rem 0 #000}
.cqbig.no{color:#ff8a8a}
.cqmo .picks{position:absolute;left:0;right:0;top:24rem;display:flex;justify-content:center;gap:1.4rem}
.cqsp{width:15.6rem;background:#FFF6DA;border:.4rem solid #E9B934;border-radius:1.4rem;padding:.8rem;color:#2A2035;text-align:center;box-shadow:0 .6rem 0 rgba(0,0,0,.3);position:relative}
.cqsp .pic{height:11rem;border-radius:.9rem;overflow:hidden;display:flex;align-items:center;justify-content:center}.cqsp .pic img{height:100%}
.cqsp h3{margin:.3rem 0;font:1.75rem "Lavi Display";font-weight:400;line-height:1.05;min-height:3.7rem;display:flex;align-items:center;justify-content:center}
.cqsp .who{display:flex;align-items:center;justify-content:center;gap:.4rem;font:1.3rem "Lavi Display";min-height:3.6rem}
.cqsp .who .f{width:3.4rem;height:3.4rem;border-radius:50%;overflow:hidden;border:.25rem solid var(--c);background:#fff}.cqsp .who .f .av,.cqsp .who .f svg{width:100%;height:100%}
html.tv .cqmo:has(.watch) .cards{transform:scale(.8);transform-origin:50% 0}html.tv .cqmo .cqfly{right:7rem!important;bottom:18.6rem!important}
.cqmo:has(.picks) .dim{background:rgba(60,24,48,.74)!important}.cqtv:has(.cqmo.show .picks) :is(.cqres,.cqnext){visibility:hidden}
.cqsp .who .f{display:block;flex:none;box-sizing:border-box}.cqsp .who .f .av{display:block!important;width:100%!important;height:100%!important;border:0!important;box-shadow:none!important;margin:0!important}.cqsp .who .f .av>*{display:block!important;width:100%!important;height:100%!important;margin:0!important}
.cqmo .picks~.foot{left:50%;right:auto;bottom:14.6rem;transform:translateX(-50%);white-space:nowrap;padding:.7rem 2.2rem;border-radius:99rem;background:#fff;color:#2A2D3A;font-size:2.1rem;box-shadow:0 .4rem 1.4rem rgba(40,10,30,.35)}
.cqsp .pic>svg{height:92%!important;width:auto!important}html.tv .cqdash.cqdash:not(:has(.cqpc:nth-child(5))) .cqpc .nm{width:max-content!important;min-width:7.1rem;max-width:11.5rem!important;padding:.1rem .7rem!important;box-sizing:border-box}
.cqsp.free .who{color:#C2337A;font:600 1.2rem "Lavi Text"}
.cqsp.took{animation:cqpop .45s cubic-bezier(.2,.9,.3,1.4)}@keyframes cqpop{50%{transform:scale(1.08)}}
.cqmo .foot{position:absolute;left:0;right:0;bottom:3rem;text-align:center;font:600 1.8rem "Lavi Text";color:#fff}
/* case closed */
.cqend{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#7c3fd0,#2a1a6b);z-index:40;overflow:hidden;opacity:0;transition:opacity .5s;pointer-events:none}
.cqend.show{opacity:1}
.cqend .burst{position:absolute;inset:-20%;background:repeating-conic-gradient(from 0deg at 50% 44%,rgba(255,255,255,.07) 0 8deg,transparent 8deg 16deg);animation:cqspin 40s linear infinite}@keyframes cqspin{to{transform:rotate(360deg)}}
.cqend .go{position:absolute;top:2.1rem;left:0;right:0;text-align:center;font:6.9rem "Lavi Display";color:#FFC1DA;text-shadow:0 .5rem 0 #8a3b00}
.cqend .go small{display:block;font:2.25rem "Lavi Display";color:#fff;text-shadow:none;margin-top:-.4rem}
.cqenv{position:absolute;left:50%;top:15rem;width:73.75rem;margin-left:-36.875rem;height:31.9rem}
.cqenv .back{position:absolute;left:0;right:0;bottom:0;height:18.75rem;background:#D9B979;border-radius:1.1rem;box-shadow:0 .9rem 0 rgba(0,0,0,.3)}
.cqenv .back:after{content:"CONFIDENTIAL";position:absolute;left:0;right:0;bottom:1.4rem;text-align:center;font:2.75rem "Lavi Display";letter-spacing:.9rem;color:#a0182a;opacity:.85}
.cqenv .flap{position:absolute;left:0;right:0;bottom:18.75rem;height:9rem;background:#cfac68;clip-path:polygon(0 100%,50% 0,100% 100%);transform-origin:50% 100%;animation:cqflap .8s .2s both}@keyframes cqflap{to{transform:scaleY(-1);opacity:0}}
.cqenv .cqcc{position:absolute;top:0;width:20.6rem;height:24.4rem}
.cqenv .cqcc.a{left:2.5rem;--r:-6deg}.cqenv .cqcc.b{left:26.5rem;top:-1.25rem;--r:0deg}.cqenv .cqcc.c{left:50.6rem;--r:6deg}
.cqend.show .cqenv .cqcc{animation:cqout .8s cubic-bezier(.2,.9,.3,1.15) both;transform:rotate(var(--r))}
.cqend.show .cqenv .cqcc.a{animation-delay:.9s}.cqend.show .cqenv .cqcc.b{animation-delay:1.5s}.cqend.show .cqenv .cqcc.c{animation-delay:2.1s}
@keyframes cqout{from{transform:translateY(14rem) rotate(0);opacity:0}}
.cqwin{position:absolute;left:50%;bottom:4.5rem;transform:translateX(-50%);display:flex;align-items:center;gap:1.5rem;background:linear-gradient(#FFE58A,#E9B934);border-radius:1.9rem;padding:1rem 2.5rem 1rem 1.25rem;box-shadow:0 .5rem 0 #9c6f00;color:#2A2035;white-space:nowrap}
.cqwin .f{width:8.1rem;height:8.1rem;border-radius:50%;border:.5rem solid var(--c);overflow:hidden;background:#fff;position:relative}.cqwin .f .av,.cqwin .f svg{width:100%;height:100%}
.cqwin b{display:block;font:3.75rem "Lavi Display";font-weight:400;line-height:1}.cqwin span{font:600 1.6rem "Lavi Text"}
.cqwin .crown{position:absolute;left:3.6rem;top:-2.9rem;font-size:4rem}
.cqend.show .cqwin{animation:cqrise .7s 2.8s cubic-bezier(.2,.9,.3,1.2) both}@keyframes cqrise{from{transform:translate(-50%,12rem)}}
.cqrest,.cqest{position:absolute;top:18.75rem;width:20.6rem;background:rgba(19,18,42,.85);border-radius:1.4rem;padding:1rem;color:#fff;font:600 1.3rem "Lavi Text"}
.cqrest{right:2.5rem;border:.25rem solid #F2559A}.cqest{left:2.5rem;border:.25rem solid #42C99A}
.cqrest h3,.cqest h3{margin:0 0 .5rem;font:1.75rem "Lavi Display";font-weight:400;color:#FFC1DA}.cqest h3{color:#42C99A}
.cqrest div{display:flex;justify-content:space-between;gap:.6rem;padding:.4rem 0;border-bottom:.06rem solid #3e3b66}.cqrest .bad{color:#ff9a9a}
.cqest div{padding:.25rem 0}
.cqend .hint{position:absolute;right:2.5rem;bottom:1.4rem;font:600 1.3rem "Lavi Text";color:#e8defa;opacity:.85}
html.ingame:has(.cqtv) .tvtop,html.ingame:has(.cqtv) #host,html.ingame:has(.cqtv) #bubble{display:none!important}
html.ingame:has(.cqtv) #stage{top:0;padding:0}
html.ingame:has(.cqtv) #joinqr{transform:scale(.62);transform-origin:100% 100%;opacity:.85}
`;
  function css() {
    if (document.getElementById('cqcss2')) return;
    const st = document.createElement('style');
    st.id = 'cqcss2';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  /* TV: the approved 3D dollhouse mansion (Blender rooms), Trivia-style moments, the envelope at the end */
  const RK = ['study', 'hall', 'lounge', 'library', 'dining', 'billiard', 'cons', 'ball', 'kitchen'];
  const SLOTS = {
    study: [
      [6.22, -1.23, 40, 1.25],
      [5.62, -1.98, 0, 1.25],
      [5.28, -1.12, 0, 1.25],
      [4.78, -2.38, 0, 1.25],
      [2.02, -2.22, 10, 1.25],
      [1.83, -1.28, 20, 1.25],
      [1.58, -3.08, 0, 1.25],
      [1.08, -2.08, 0, 1.25],
      [6.38, -3.28, 50, 1.03],
      [4.48, -0.62, 0, 1.25],
      [0.78, -1.08, 120, 1.25],
      [0.62, -2.92, 60, 1.25],
    ],
    hall: [
      [2.98, -3.48, 0, 1.25],
      [2.98, -4.42, 0, 1.25],
      [3.92, -3.48, 0, 1.25],
      [2.98, -2.53, 0, 1.25],
      [2.02, -3.48, 0, 1.25],
      [3.92, -4.42, 0, 1.25],
      [3.92, -2.53, 0, 1.25],
      [2.98, -5.38, 0, 1.25],
      [2.02, -4.42, 0, 1.25],
      [2.98, -1.58, 0, 1.25],
      [2.02, -2.53, 0, 1.25],
      [1.08, -3.48, 0, 1.25],
    ],
    lounge: [
      [2.18, -2.92, 0, 1.25],
      [4.88, -2.98, 0, 1.25],
      [3.48, -1.62, 0, 1.25],
      [2.08, -3.88, 60, 1.25],
      [1.23, -2.98, 30, 1.25],
      [4.93, -3.92, 0, 1.25],
      [5.78, -3.22, 40, 1.25],
      [5.72, -2.28, 10, 1.25],
      [1.23, -2.02, 40, 1.25],
      [4.68, -0.88, 0, 1.25],
      [2.33, -0.88, 0, 1.25],
      [5.62, -1.28, 0, 1.25],
    ],
    library: [
      [4.23, -3.32, 0, 1.25],
      [0.73, -2.33, 90, 1.25],
      [0.88, -1.38, 60, 1.25],
      [1.62, -2.02, 10, 1.25],
      [1.72, -0.98, 0, 1.25],
      [2.38, -3.53, 60, 1.25],
      [3.32, -3.53, 0, 1.25],
      [3.42, -0.92, 0, 1.25],
      [4.12, -1.52, 80, 1.25],
      [4.48, -2.43, 40, 1.25],
      [5.03, -1.33, 0, 1.25],
      [5.38, -2.72, 60, 1.25],
    ],
    dining: [
      [3.98, -1.98, 0, 1.25],
      [3.98, -5.22, 0, 1.25],
      [4.93, -1.98, 0, 1.25],
      [3.03, -1.98, 0, 1.25],
      [3.82, -1.03, 0, 1.25],
      [4.93, -5.22, 0, 1.25],
      [3.03, -5.22, 0, 1.25],
      [0.98, -3.48, 10, 1.25],
      [1.58, -2.78, 0, 1.25],
      [1.58, -4.38, 0, 1.25],
      [2.08, -1.98, 0, 1.25],
      [5.88, -1.92, 0, 1.25],
    ],
    billiard: [
      [3.62, -0.73, 0, 1.25],
      [1.23, -3.53, 60, 1.25],
      [4.38, -3.53, 0, 1.25],
      [5.32, -3.53, 50, 1.25],
      [0.78, -2.72, 90, 1.25],
      [4.82, -2.68, 50, 1.25],
      [1.33, -1.98, 30, 1.25],
      [5.38, -1.92, 60, 1.25],
      [0.62, -1.38, 80, 1.25],
      [4.38, -1.28, 30, 1.25],
      [1.88, -1.23, 0, 1.25],
      [2.82, -1.23, 0, 1.25],
    ],
    cons: [
      [4.12, -1.92, 0, 1.25],
      [2.22, -1.78, 0, 1.25],
      [3.98, -0.98, 0, 1.25],
      [4.88, -1.38, 0, 1.25],
      [1.38, -1.38, 160, 1.25],
      [3.12, -1.42, 0, 1.25],
      [1.12, -2.28, 20, 1.25],
      [5.08, -2.33, 60, 1.25],
      [3.78, -3.32, 20, 1.25],
      [2.38, -3.32, 140, 1.25],
    ],
    ball: [
      [3.98, -2.98, 0, 1.25],
      [3.98, -3.92, 0, 1.25],
      [4.93, -2.98, 0, 1.25],
      [3.98, -2.02, 0, 1.25],
      [4.93, -3.92, 0, 1.25],
      [5.88, -2.98, 0, 1.25],
      [3.08, -4.18, 0, 1.25],
      [3.22, -1.48, 70, 1.25],
      [5.88, -3.92, 0, 1.25],
      [6.82, -2.98, 0, 1.25],
      [1.62, -3.92, 0, 1.25],
      [6.82, -3.92, 0, 1.25],
    ],
    kitchen: [
      [2.98, -4.08, 0, 1.25],
      [2.98, -1.88, 0, 1.25],
      [4.32, -2.98, 40, 1.25],
      [1.48, -2.98, 40, 1.25],
      [3.92, -3.98, 0, 1.25],
      [4.03, -2.08, 0, 1.25],
      [2.02, -1.92, 0, 1.25],
      [1.08, -2.12, 0, 1.25],
      [4.88, -4.03, 0, 1.25],
      [4.62, -1.38, 0, 1.25],
      [1.62, -1.08, 0, 1.25],
      [5.18, -4.93, 30, 1.25],
    ],
  }; // open-floor spots per room (blender/slots.py): [x, y room-local in squares, weapon turn in degrees, weapon scale]
  const U = 10,
    BM = 1,
    PXC = 40; // 3D units per square, border squares, board picture pixels per square
  const WX = c => c * U - (BC * U) / 2,
    WZ = r => r * U - (BR * U) / 2;
  const RN = i => CLUE_THEMES.manor.r[i],
    SN = i => CLUE_THEMES.manor.s[i],
    WN = i => CLUE_THEMES.manor.w[i];
  const short = c => (c[0] === 's' ? susN(c) : cname(c));
  const T3P = () =>
    window.clueParts ||
    (window.clueParts = Promise.all(
      [
        '../c3d/vendor/three.module.min.js',
        './vendor/clue3d/GLTFLoader.js',
        './vendor/clue3d/RoomEnvironment.js',
        './vendor/clue3d/meshopt_decoder.module.js',
      ].map(u => import(u)),
    ));
  const GLBP = {}; // room models, loaded once per TV page
  /* the flat board picture: hallway squares, start circles, door mats, the cellar. Highlights = [[r, c, colour]] */
  function boardPic(hl) {
    const W = (BC + 2 * BM) * PXC,
      H = (BR + 2 * BM) * PXC,
      cv = boardPic.cv || (boardPic.cv = document.createElement('canvas'));
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#24453a';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c9a84a';
    g.lineWidth = 6;
    g.strokeRect(10, 10, W - 20, H - 20);
    const ox = BM * PXC,
      oy = BM * PXC;
    for (let r = 0; r < BR; r++)
      for (let c = 0; c < BC; c++) {
        if (!HALL[r * BC + c]) continue;
        const x = ox + c * PXC,
          y = oy + r * PXC;
        g.fillStyle = (r + c) % 2 ? '#E8C25C' : '#EFCB66';
        g.fillRect(x, y, PXC, PXC);
        g.strokeStyle = '#b98f2c';
        g.lineWidth = 2;
        g.strokeRect(x + 1, y + 1, PXC - 2, PXC - 2);
      }
    ROOMS.forEach((R, i) => {
      g.fillStyle = '#5a3a24';
      g.fillRect(ox + R.c * PXC, oy + R.r * PXC, R.w * PXC, R.h * PXC);
    });
    SUS_START.forEach((k, i) => {
      const [r, c] = k.slice(1).split('_').map(Number),
        x = ox + c * PXC + PXC / 2,
        y = oy + r * PXC + PXC / 2;
      g.fillStyle = SUS_COL[i];
      g.beginPath();
      g.arc(x, y, PXC * 0.42, 0, 7);
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#222';
      g.stroke();
    });
    const cx = ox + CENTER.c * PXC,
      cy = oy + CENTER.r * PXC,
      cw = CENTER.w * PXC,
      ch = CENTER.h * PXC;
    g.fillStyle = '#3b2a4f';
    g.fillRect(cx, cy, cw, ch);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 ? '#5a4374' : '#6a5088';
      g.fillRect(cx + 12, cy + ch - 28 - i * 22, cw - 24, 20);
    }
    g.fillStyle = '#FFD447';
    g.font = '22px "Lavi Display", sans-serif';
    g.textAlign = 'center';
    g.fillText('CELLAR', cx + cw / 2, cy + 30);
    ROOMS.forEach(R =>
      R.doors.forEach(([r, c]) => {
        const x = ox + c * PXC,
          y = oy + r * PXC;
        g.fillStyle = '#c98f52';
        g.fillRect(x + 6, y + 6, PXC - 12, PXC - 12);
        g.strokeStyle = '#7a4a26';
        g.lineWidth = 3;
        g.strokeRect(x + 6, y + 6, PXC - 12, PXC - 12);
      }),
    );
    (hl || []).forEach(([r, c, a, ring]) => {
      const x = ox + c * PXC,
        y = oy + r * PXC;
      if (ring) {
        g.lineWidth = 7;
        g.strokeStyle = a;
        g.strokeRect(x + 4, y + 4, PXC - 8, PXC - 8);
      } else {
        g.fillStyle = a;
        g.fillRect(x + 3, y + 3, PXC - 6, PXC - 6);
      }
    });
    return cv;
  }
  function hexA(h, a) {
    const n = parseInt(h.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function txt3(T, lines, o) {
    o = o || {};
    const fs = o.fs || 48,
      pad = o.pad || 18,
      c = document.createElement('canvas'),
      g = c.getContext('2d');
    const F = `400 ${fs}px "Lavi Display",sans-serif`;
    g.font = F;
    const w = Math.max(...lines.map(l => g.measureText(l).width)) + pad * 2,
      h = lines.length * fs * 1.15 + pad * 1.2;
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    g.font = F;
    if (o.bg) {
      g.fillStyle = o.bg;
      g.beginPath();
      g.roundRect(3, 3, c.width - 6, c.height - 6, o.r || h / 2);
      g.fill();
      if (o.edge) {
        g.lineWidth = 6;
        g.strokeStyle = o.edge;
        g.stroke();
      }
    }
    g.fillStyle = o.ink || '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, c.width / 2, pad * 0.6 + fs * 1.15 * (i + 0.5)));
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return { t, w: c.width, h: c.height };
  }
  const mat3 = (T, c, o) =>
    new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7, metalness: 0 }, o || {}));
  /* the mansion stands in its garden (was a bare brown table) */
  function lawn3(T) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#5E9E4C';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#6BAB57';
    g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(20,60,20,.09)';
      g.fillRect((i * 97) % 256, (i * 53) % 256, 3, 7);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(50, 50);
    t.anisotropy = 8;
    return t;
  }
  function garden3(T, sc) {
    const w = ((BC + 2 * BM) * U) / 2 + 9,
      h = ((BR + 2 * BM) * U) / 2 + 9,
      P = [];
    for (let x = -w; x <= w; x += 13) P.push([x, -h], [x, h]);
    for (let z = -h + 13; z < h; z += 13) P.push([-w, z], [w, z]);
    const put = (geo, col, list) => {
      const m = new T.InstancedMesh(geo, mat3(T, col, { roughness: 0.95 }), list.length),
        d = new T.Object3D();
      list.forEach(([x, y, z, s], i) => {
        d.position.set(x, y, z);
        d.scale.setScalar(s);
        d.updateMatrix();
        m.setMatrixAt(i, d.matrix);
      });
      m.receiveShadow = true;
      m.castShadow = true;
      m.frustumCulled = false;
      sc.add(m);
    };
    put(
      new T.IcosahedronGeometry(7, 2),
      '#3F7F43',
      P.map(([x, z], i) => [x, 1, z, 1 + (i % 3) * 0.07]),
    );
    put(
      new T.SphereGeometry(1.3, 8, 6),
      '#F48BB8',
      P.flatMap(([x, z], i) =>
        [
          [x + 2.5, 7.6, z + 2, 1],
          [x - 3, 6.8, z + 3, 0.8],
        ].slice(0, 1 + (i % 2)),
      ),
    );
    const R = [];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2,
        k = 1.35 + ((i * 7) % 5) * 0.13;
      R.push([Math.cos(a) * w * k, 16, Math.sin(a) * h * k, 1 + (i % 4) * 0.14]);
    }
    put(new T.IcosahedronGeometry(12, 2), '#4C9450', R);
    put(
      new T.CylinderGeometry(2, 2.6, 14, 8),
      '#7A5236',
      R.map(([x, , z, s]) => [x, 3, z, s]),
    );
  }
  const metal3 = (T, c) => new T.MeshStandardMaterial({ color: c || '#c9cfd7', roughness: 0.25, metalness: 0.9 });
  function shadow3(o) {
    o.traverse(m => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
  }
  function pawn3(T, col) {
    // the classic Clue pawn: wide base, waist, collar, ball head (approved mockup)
    const G = new T.Group(),
      pts = [
        [0, 0],
        [4.2, 0],
        [4.4, 0.8],
        [4.0, 1.8],
        [2.9, 2.6],
        [2.3, 4],
        [1.8, 7.5],
        [1.6, 9.4],
        [2.9, 10.1],
        [2.9, 10.8],
        [1.4, 11.4],
        [0, 11.6],
      ].map(([x, y]) => new T.Vector2(x, y));
    const m = new T.MeshPhysicalMaterial({
      color: col,
      roughness: 0.18,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    G.add(new T.Mesh(new T.LatheGeometry(pts, 28), m));
    const h = new T.Mesh(new T.SphereGeometry(3, 24, 18), m);
    h.position.y = 13.6;
    G.add(h);
    shadow3(G);
    return G;
  }
  function weapon3(T, i) {
    // the six weapons (approved mockup)
    const G = new T.Group(),
      add = (geo, m, x, y, z) => {
        const me = new T.Mesh(geo, m);
        me.position.set(x || 0, y || 0, z || 0);
        G.add(me);
        return me;
      };
    const brass = metal3(T, '#d6a93a'),
      steel = metal3(T, '#cfd5de'),
      dark = mat3(T, '#3a2a20');
    if (i === 0) {
      const p = [
        [0, 0],
        [2.6, 0],
        [2.6, 0.5],
        [1, 1],
        [0.7, 5],
        [1.6, 5.6],
        [0.6, 6.2],
        [0.6, 6.6],
        [1.4, 7],
        [1.4, 7.4],
        [0, 7.4],
      ].map(([x, y]) => new T.Vector2(x, y));
      add(new T.LatheGeometry(p, 20), brass);
      add(new T.CylinderGeometry(0.75, 0.75, 3.4, 12), mat3(T, '#fff8e8'), 0, 9.1);
      add(new T.ConeGeometry(0.45, 1.1, 8), mat3(T, '#ffb030', { emissive: '#ff9a20', emissiveIntensity: 1 }), 0, 11.3);
    } else if (i === 1) {
      add(new T.BoxGeometry(6, 0.3, 1.4), steel, 2.6, 0.6);
      add(new T.BoxGeometry(3.2, 0.9, 1), dark, -2, 0.6);
      add(new T.BoxGeometry(0.4, 1.2, 2), brass, -0.3, 0.6);
    } else if (i === 2) {
      const p = add(new T.CylinderGeometry(0.75, 0.75, 10, 14), metal3(T, '#8d939c'), 0, 0.8);
      p.rotation.z = Math.PI / 2;
      for (const x of [-5, 5]) {
        const e = add(new T.CylinderGeometry(0.95, 0.95, 1, 14), metal3(T, '#6d737c'), x, 0.8);
        e.rotation.z = Math.PI / 2;
      }
    } else if (i === 3) {
      add(new T.BoxGeometry(4.6, 1.2, 0.9), steel, 1.6, 1.4);
      const bl = add(new T.CylinderGeometry(0.42, 0.42, 4, 10), steel, 4.6, 1.7);
      bl.rotation.z = Math.PI / 2;
      const c = add(new T.CylinderGeometry(1, 1, 1.4, 10), steel, 0.6, 1.5);
      c.rotation.z = Math.PI / 2;
      const h = add(new T.BoxGeometry(1.4, 3.4, 1), mat3(T, '#6b3e1f'), -1.4, 0.2);
      h.rotation.z = -0.35;
    } else if (i === 4) {
      const r = add(new T.TorusGeometry(2.2, 0.55, 10, 30), mat3(T, '#c9a46a'), 0, 0.6);
      r.rotation.x = Math.PI / 2;
      const r2 = add(new T.TorusGeometry(1.4, 0.55, 10, 26), mat3(T, '#b8915a'), 0, 1.3);
      r2.rotation.x = Math.PI / 2;
      const t = add(new T.CylinderGeometry(0.5, 0.5, 4.4, 8), mat3(T, '#c9a46a'), 3.6, 0.6, 1.2);
      t.rotation.z = Math.PI / 2;
      t.rotation.y = 0.5;
    } else {
      add(new T.BoxGeometry(7, 0.6, 1.1), steel, 0, 0.5);
      const j = add(new T.TorusGeometry(1.4, 0.55, 8, 20, Math.PI * 1.5), steel, 4, 0.5);
      j.rotation.x = Math.PI / 2;
      j.rotation.z = Math.PI * 0.75;
      const k = add(new T.TorusGeometry(1.1, 0.5, 8, 20), steel, -4, 0.5);
      k.rotation.x = Math.PI / 2;
    }
    shadow3(G);
    return G;
  }
  function plaque3(T, i) {
    const R = ROOMS[i],
      p = txt3(T, [RN(i).toUpperCase()], { fs: 64, bg: '#1d1a33', edge: '#FFD447', ink: '#FFD447', r: 16 });
    const m = new T.Mesh(
      new T.PlaneGeometry((p.w / p.h) * 5.6, 5.6),
      new T.MeshBasicMaterial({ map: p.t, transparent: true }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(WX(R.c) + (R.w * U) / 2, 0.6, WZ(R.r + R.h) - 4.6);
    return m;
  }
  function tag3(T, n, col) {
    const t = txt3(T, [n], { fs: 52, bg: col, edge: '#fff' });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t.t, depthTest: false }));
    s.scale.set((t.w / t.h) * 7, 7, 1);
    s.renderOrder = 5;
    return s;
  }
  /* where a piece stands: a hallway square, or an open-floor spot in a room */
  const cellXZ = k => {
    const [r, c] = k.split('_').map(Number);
    return [WX(c) + U / 2, WZ(r) + U / 2];
  };
  function slotXZ(ri, k) {
    const R = ROOMS[ri],
      S = SLOTS[RK[ri]] || [];
    if (!S.length) return [WX(R.c) + (R.w * U) / 2, WZ(R.r) + (R.h * U) / 2, 0, 1.25];
    const q = S[k % S.length],
      extra = k >= S.length ? 3 : 0;
    return [WX(R.c) + q[0] * U + extra, WZ(R.r) - q[1] * U + extra, ((q[2] || 0) * Math.PI) / 180, q[3] || 1.25];
  }
  /* shortest hallway walk (for the walking animation only; the server already checked the move) */
  function walkPath(from, to, blocked) {
    const starts =
      from[0] === 'r'
        ? ROOMS[+from.slice(1)].doors.map(([r, c]) => r * BC + c)
        : [
            (() => {
              const [r, c] = from.slice(1).split('_').map(Number);
              return r * BC + c;
            })(),
          ];
    const goal =
      to[0] === 'r'
        ? new Set(ROOMS[+to.slice(1)].doors.map(([r, c]) => r * BC + c))
        : new Set([
            (() => {
              const [r, c] = to.slice(1).split('_').map(Number);
              return r * BC + c;
            })(),
          ]);
    const prev = new Map(),
      q = [];
    starts.forEach(i => {
      if (!prev.has(i)) {
        prev.set(i, -1);
        q.push(i);
      }
    });
    let hit = -1;
    while (q.length) {
      const i = q.shift();
      if (goal.has(i)) {
        hit = i;
        break;
      }
      const r = (i / BC) | 0,
        c = i % BC;
      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const rr = r + dr,
          cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= BR || cc >= BC) continue;
        const j = rr * BC + cc;
        if (!HALL[j] || prev.has(j)) continue;
        if (blocked.has('x' + rr + '_' + cc) && !goal.has(j)) continue;
        prev.set(j, i);
        q.push(j);
      }
    }
    if (hit < 0) return [];
    const out = [];
    for (let i = hit; i >= 0; i = prev.get(i)) out.unshift(((i / BC) | 0) + '_' + (i % BC));
    return out;
  }
  function doorDist(from, blocked) {
    // squares from here to each room's nearest door (for "Library door is 3 away")
    const d = new Map(),
      q = [];
    const st =
      from[0] === 'r'
        ? ROOMS[+from.slice(1)].doors.map(([r, c]) => [r * BC + c, 1])
        : [
            [
              (() => {
                const [r, c] = from.slice(1).split('_').map(Number);
                return r * BC + c;
              })(),
              0,
            ],
          ];
    st.forEach(([i, k]) => {
      if (!d.has(i)) {
        d.set(i, k);
        q.push(i);
      }
    });
    const best = {};
    while (q.length) {
      const i = q.shift(),
        k = d.get(i),
        r = (i / BC) | 0,
        c = i % BC;
      const di = DOORS[r + '_' + c];
      if (di)
        di.forEach(ri => {
          if (best[ri] == null || k + 1 < best[ri]) best[ri] = k + 1;
        });
      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const rr = r + dr,
          cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= BR || cc >= BC) continue;
        const j = rr * BC + cc;
        if (!HALL[j] || d.has(j) || blocked.has('x' + rr + '_' + cc)) continue;
        d.set(j, k + 1);
        q.push(j);
      }
    }
    if (from[0] === 'r') delete best[+from.slice(1)];
    return best;
  }

  let V = null;
  window.__cqV = () => V;
  function build(el) {
    el.innerHTML = `<div class="cqtv"><div class="cq3d"></div><div class="cqload">Setting up the mansion… <small>Unpacking the rooms</small></div>
   <div class="cqtop"><div class="t">Clue<small id="cqturnn">Lavi Games</small></div><div class="pill" id="cqpill"></div><div class="chip" id="cqchip"></div></div>
   <div class="cqmap"><h4>The mansion</h4><div class="mb"><img alt=""><div class="dots"></div></div><div class="lg">Every pawn, live</div></div>
   <div class="cqcase"><h4>Case so far</h4><div class="lns"></div></div>
   <div class="cqside"><div class="cqdice"></div><div class="cqres"></div><div class="cqnext"></div></div>
   <div class="cqdash"></div><div class="cqmo"></div><div class="cqend"></div></div>`;
    V = {
      el,
      root: el.querySelector('.cqtv'),
      mo: el.querySelector('.cqmo'),
      end: el.querySelector('.cqend'),
      loc: {},
      slot: {},
      anims: [],
      cam: null,
      last: performance.now(),
      mvN: 0,
      sugK: null,
      accK: 0,
      rollK: 0,
      photos: {},
      roomPh: {},
      dirty: 1,
      hlK: '',
    };
    world(V).catch(e => {
      console.warn('clue 3d', e);
      const l = V && V.root.querySelector('.cqload');
      if (l) l.innerHTML = 'The 3D mansion could not load<small>' + esc(String((e && e.message) || e)) + '</small>';
    });
    const loop = now => {
      if (!V || !V.root.isConnected) {
        if (V && V.t3)
          try {
            V.t3.R.dispose();
            V.t3.R.forceContextLoss();
          } catch (error) {
            report(error);
          }
        V = null;
        return;
      }
      const dt = Math.min(60, now - V.last);
      V.last = now;
      tick(now, dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  async function world(V) {
    const [T, GL, RE, MO] = await T3P();
    try {
      await Promise.all([document.fonts.load('40px "Lavi Display"'), document.fonts.load('600 20px "Lavi Text"')]);
    } catch (error) {
      report(error);
    }
    if (!V.root.isConnected) return;
    const host = V.root.querySelector('.cq3d');
    const R = new T.WebGLRenderer({ antialias: true });
    R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.outputColorSpace = T.SRGBColorSpace;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.05;
    host.appendChild(R.domElement);
    const sc = new T.Scene();
    sc.background = new T.Color('#2a1a14');
    {
      const pm = new T.PMREMGenerator(R);
      sc.environment = pm.fromScene(new RE.RoomEnvironment(), 0.04).texture;
      sc.environmentIntensity = 0.55;
    }
    sc.add(new T.HemisphereLight('#fff6e8', '#4a3020', 1.5));
    const sun = new T.DirectionalLight('#fff0d8', 2.4);
    sun.position.set(-120, 300, 180);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -180, right: 180, top: 180, bottom: -180, near: 10, far: 800 });
    sun.shadow.bias = -0.0005;
    sc.add(sun);
    const lamp = new T.PointLight('#ffcf8a', 1.2, 600, 1.2);
    lamp.position.set(0, 160, 60);
    sc.add(lamp);
    const table = new T.Mesh(new T.PlaneGeometry(3000, 3000), mat3(T, '#ffffff', { map: lawn3(T), roughness: 1 }));
    garden3(T, sc);
    table.rotation.x = -Math.PI / 2;
    table.position.y = -4;
    table.receiveShadow = true;
    sc.add(table);
    const bw = (BC + 2 * BM) * U,
      bh = (BR + 2 * BM) * U;
    const base = new T.Mesh(new T.BoxGeometry(bw + 4, 4, bh + 4), mat3(T, '#1a3029'));
    base.position.y = -2.05;
    base.receiveShadow = true;
    sc.add(base);
    const tex = new T.CanvasTexture(boardPic([]));
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = R.capabilities.getMaxAnisotropy();
    const top = new T.Mesh(new T.PlaneGeometry(bw, bh), mat3(T, '#ffffff', { map: tex, roughness: 0.85 }));
    top.rotation.x = -Math.PI / 2;
    top.receiveShadow = true;
    sc.add(top);
    const ld = new GL.GLTFLoader();
    ld.setMeshoptDecoder(MO.MeshoptDecoder);
    const l = V.root.querySelector('.cqload small');
    let nd = 0;
    await Promise.all(
      RK.map(async k => {
        try {
          if (!GLBP[k]) GLBP[k] = ld.loadAsync('./art/clue3d/' + k + '.glb?v=2').then(g => g.scene);
          const g = (await GLBP[k]).clone();
          const i = RK.indexOf(k),
            Rm = ROOMS[i];
          g.scale.setScalar(U);
          g.position.set(WX(Rm.c), 0.05, WZ(Rm.r));
          shadow3(g);
          try {
            plainG(T, g);
          } catch (e) {
            console.warn('plainG', e);
          }
          sc.add(g);
        } catch (e) {
          console.warn('room', k, e);
        }
        if (l) l.textContent = `Unpacking the rooms (${++nd} of 9)`;
      }),
    );
    if (!V.root.isConnected) {
      R.dispose();
      return;
    }
    ROOMS.forEach((_, i) => sc.add(plaque3(T, i)));
    /* the cellar: the case envelope on a little stand */
    const env = new T.Group();
    const e = new T.Mesh(new T.BoxGeometry(16, 1, 11), mat3(T, '#D9B979'));
    e.position.y = 6;
    env.add(e);
    const fl = new T.Mesh(new T.BoxGeometry(16, 0.6, 6), mat3(T, '#cfac68'));
    fl.position.set(0, 6.7, -2.2);
    fl.rotation.x = 0.2;
    env.add(fl);
    const q = txt3(T, ['?'], { fs: 90, ink: '#a0182a', pad: 6 });
    const qm = new T.Mesh(new T.PlaneGeometry(5, 6), new T.MeshBasicMaterial({ map: q.t, transparent: true }));
    qm.rotation.x = -Math.PI / 2;
    qm.position.set(0, 6.6, 1.5);
    env.add(qm);
    const st = new T.Mesh(new T.CylinderGeometry(6, 7, 5, 24), mat3(T, '#4a3466'));
    st.position.y = 2.5;
    env.add(st);
    shadow3(env);
    env.position.set(WX(CENTER.c) + (CENTER.w * U) / 2, 0, WZ(CENTER.r) + (CENTER.h * U) / 2 + 4);
    sc.add(env);
    /* the pieces */
    const pieces = new T.Group();
    sc.add(pieces);
    const obj = {};
    SUS_COL.forEach((c, i) => {
      const p = pawn3(T, c);
      p.userData.k = 's' + i;
      pieces.add(p);
      obj['s' + i] = p;
    });
    for (let i = 0; i < 6; i++) {
      const w = weapon3(T, i);
      w.userData.k = 'w' + i;
      pieces.add(w);
      obj['w' + i] = w;
      w.visible = false;
    }
    const ring = new T.Mesh(new T.TorusGeometry(6.4, 0.9, 10, 40), new T.MeshBasicMaterial({ color: '#FFD447' }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.8;
    ring.visible = false;
    sc.add(ring);
    const glow = new T.PointLight('#ffe08a', 0, 60, 1.5);
    sc.add(glow);
    const frame = new T.Group();
    sc.add(frame); // gold outline around rooms the mover can reach
    const cam = new T.PerspectiveCamera(34, 16 / 9, 5, 4000);
    V.t3 = { T, R, sc, cam, tex, obj, pieces, ring, glow, frame, tags: {}, host };
    V.dirty = 1;
    /* card pictures: each pawn and weapon photographed once, then the mini map from straight above */
    const studio = new T.Scene();
    studio.add(new T.HemisphereLight('#fff', '#776', 1.6));
    const sl = new T.DirectionalLight('#fff', 2.6);
    sl.position.set(-4, 6, 6);
    studio.add(sl);
    studio.environment = sc.environment;
    studio.environmentIntensity = 0.5;
    const snap = (scene, camera, w, h) => {
      const cvs = R.domElement,
        CW = cvs.width,
        CH = cvs.height;
      camera.aspect = CW / CH;
      camera.updateProjectionMatrix();
      R.render(scene, camera);
      const o = document.createElement('canvas');
      o.width = w;
      o.height = h;
      const a = w / h;
      let sw = CW,
        sh = CW / a;
      if (sh > CH) {
        sh = CH;
        sw = CH * a;
      }
      o.getContext('2d').drawImage(cvs, (CW - sw) / 2, (CH - sh) / 2, sw, sh, 0, 0, w, h);
      return o.toDataURL('image/jpeg', 0.9);
    };
    V.snap = snap;
    resize3(V);
    for (let i = 0; i < 6; i++) {
      studio.background = new T.Color(SUS_COL[i] === '#F2F0E6' ? '#e4e0f0' : '#efe2f7');
      const p = pawn3(T, SUS_COL[i]);
      studio.add(p);
      const c = new T.PerspectiveCamera(22, 1, 1, 400);
      c.position.set(0, 16, 62);
      c.lookAt(0, 8.6, 0);
      V.photos['s' + i] = snap(studio, c, 300, 360);
      studio.remove(p);
    }
    for (let i = 0; i < 6; i++) {
      studio.background = new T.Color('#e9e4da');
      const w = weapon3(T, i);
      studio.add(w);
      const b = new T.Box3().setFromObject(w),
        ctr = b.getCenter(new T.Vector3()),
        s = b.getSize(new T.Vector3()).length();
      const c = new T.PerspectiveCamera(26, 1, 0.5, 400);
      c.position.set(ctr.x + s * 0.6, ctr.y + s * 1.3, ctr.z + s * 1.5);
      c.lookAt(ctr);
      V.photos['w' + i] = snap(studio, c, 360, 360);
      studio.remove(w);
    }
    {
      pieces.visible = false;
      const a = R.domElement.width / R.domElement.height,
        oc = new T.OrthographicCamera((-bh * a) / 2, (bh * a) / 2, bh / 2, -bh / 2, 1, 2000);
      oc.position.set(0, 600, 0);
      oc.up.set(0, 0, -1);
      oc.lookAt(0, 0, 0);
      R.render(sc, oc);
      const cv = R.domElement,
        o = document.createElement('canvas');
      o.width = 520;
      o.height = 540;
      const sh = cv.height,
        sw = (sh * bw) / bh;
      o.getContext('2d').drawImage(cv, (cv.width - sw) / 2, 0, sw, sh, 0, 0, 520, 540);
      V.mapImg = o.toDataURL('image/jpeg', 0.88);
      pieces.visible = true;
      const im = V.root.querySelector('.cqmap img');
      if (im) im.src = V.mapImg;
    }
    const lo = V.root.querySelector('.cqload');
    if (lo) lo.remove();
    if (V.S) sync(V.S, true);
  }
  /* the rooms' packed points become plain ones, so gnbatch.js can join them (same numbers) */
  const CLC = { cell: U * 9 };
  function plainG(T, g) {
    g.traverse(o => {
      if (!o.isMesh || !o.geometry || o.geometry.__pl) return;
      const G = o.geometry,
        at = G.attributes;
      for (const n of Object.keys(at)) {
        const a = at[n];
        if (!a.isInterleavedBufferAttribute && !a.normalized && a.array instanceof Float32Array) continue;
        const k = a.itemSize,
          c = a.count,
          r = new Float32Array(c * k);
        for (let i = 0; i < c; i++) for (let j = 0; j < k; j++) r[i * k + j] = a.getComponent(i, j);
        G.setAttribute(n, new T.BufferAttribute(r, k));
      }
      G.__pl = 1;
    });
  }
  function resize3(V) {
    const t = V.t3;
    if (!t) return;
    const w = t.host.clientWidth,
      h = t.host.clientHeight;
    if (!w) return;
    if (t.w === w && t.h === h) return;
    t.w = w;
    t.h = h;
    t.R.setSize(w, h, false);
    t.cam.aspect = w / h;
    const rem = w / 120;
    t.vo = [1.25 * rem, 2.75 * rem];
    t.cam.setViewOffset(w, h, t.vo[0], t.vo[1], w, h);
    t.cam.updateProjectionMatrix();
    V.dirty = 1;
  }
  /* moving pieces */
  function where(p, k) {
    return k[0] === 's' ? p.tok[k] : (p.wpn || {})[k];
  }
  function placeFor(k, loc) {
    // world x, z, turn, scale for a piece at a location (room spots are shared out so nothing overlaps)
    if (!loc) return null;
    if (loc[0] === 'x') {
      const [x, z] = cellXZ(loc.slice(1));
      return [x, z, 0, 1];
    }
    const ri = +loc.slice(1),
      S = SLOTS[RK[ri]] || [],
      used = new Set(
        Object.keys(V.slot)
          .filter(q => q !== k && V.slot[q][0] === ri)
          .map(q => V.slot[q][1]),
      );
    let s = V.slot[k] && V.slot[k][0] === ri ? V.slot[k][1] : -1;
    if (s < 0) {
      const order = k[0] === 's' ? S.map((_, i) => i) : S.map((_, i) => S.length - 1 - i);
      s = order.find(i => !used.has(i));
      if (s == null) s = S.length + Object.keys(V.slot).filter(q => V.slot[q][0] === ri).length;
      V.slot[k] = [ri, s];
    }
    const [x, z, ry, sc] = slotXZ(ri, s);
    return [x, z, k[0] === 'w' ? ry : 0, k[0] === 'w' ? sc : 1];
  }
  function anim(k, pts, dur, kind) {
    V.anims = V.anims.filter(a => a.k !== k);
    V.anims.push({ k, pts, t0: performance.now(), dur, kind });
    V.dirty = 1;
  }
  function sync(S, first) {
    const t = V.t3;
    if (!t) return;
    const p = S.pub,
      { T, obj } = t;
    const keys = Object.keys(obj);
    const mv = p.moved && p.moved.n !== V.mvN ? p.moved : null;
    if (mv) V.mvN = p.moved.n;
    keys.forEach(k => {
      const loc = where(p, k),
        o = obj[k];
      o.visible = !!loc;
      if (!loc) return;
      if (V.loc[k] === loc && !first) return;
      const old = V.loc[k];
      V.loc[k] = loc;
      if (old && old[0] === 'r' && old !== loc) delete V.slot[k];
      const P = placeFor(k, loc);
      if (!P) return;
      o.rotation.y = P[2];
      o.scale.setScalar(P[3]);
      if (!old || first) {
        o.position.set(P[0], 0, P[1]);
        return;
      }
      if (mv && mv.s === k && mv.to === loc && mv.how !== 'passage') {
        // walk square by square
        const bl = new Set(
            Object.keys(p.tok)
              .filter(q => q !== k && p.tok[q][0] === 'x')
              .map(q => p.tok[q]),
          ),
          path = walkPath(old, loc, bl),
          pts = [[o.position.x, o.position.z]];
        path.forEach(c => pts.push(cellXZ(c)));
        pts.push([P[0], P[1]]);
        anim(k, pts, Math.min(3800, 260 * (pts.length - 1) + 200), 'walk');
        V.walk = {
          k,
          by: ownerOf(p, k),
          to: loc,
          until: performance.now() + Math.min(3800, 260 * (pts.length - 1) + 200) + 300,
        };
      } else
        anim(
          k,
          [
            [o.position.x, o.position.z],
            [P[0], P[1]],
          ],
          1100,
          'fly',
        ); // secret passage, called into a room, or a weapon carried in
    });
    /* name tags on the players' pawns */
    Object.keys(SUS_COL).forEach(i => {
      const k = 's' + i,
        own = ownerOf(p, k),
        key = own ? own + '|' + colOf(S, own) + '|' + (p.out[own] ? 1 : 0) : '';
      const old = t.tags[k];
      if ((old && old.userData.key) === key) return;
      if (old) {
        obj[k].remove(old);
        old.material.map.dispose();
        old.material.dispose();
      }
      delete t.tags[k];
      if (own) {
        const tg = tag3(T, (S.names || {})[own] || own, p.out[own] ? '#777' : colOf(S, own));
        tg.userData.key = key;
        tg.position.y = 24 / 1;
        obj[k].add(tg);
        t.tags[k] = tg;
      }
    });
    /* glowing path in the mover's colour, gold frames on rooms they can reach */
    const R =
      p.phase === 'play' && p.step === 'move' && p.roll
        ? (() => {
            const mine = p.who[p.turn],
              bl = new Set(
                Object.keys(p.tok)
                  .filter(k => k !== mine && p.tok[k][0] === 'x')
                  .map(k => p.tok[k]),
              );
            return kqReach(p.tok[mine], p.roll, bl);
          })()
        : null;
    const hk = R ? p.turn + ':' + [...R.cells].join(',') + '|' + [...R.rooms].join(',') : '';
    if (hk !== V.hlK) {
      V.hlK = hk;
      const col = R ? colOf(S, p.turn) : '#fff',
        hl = [];
      if (R) {
        R.cells.forEach(c => {
          const [r, cc] = c.split('_').map(Number);
          hl.push([r, cc, hexA(col, 0.78)]);
        });
        R.rooms.forEach(i => ROOMS[i].doors.forEach(([r, c]) => hl.push([r, c, '#FFD447', 1])));
      }
      boardPic(hl);
      t.tex.needsUpdate = true;
      while (t.frame.children.length) t.frame.remove(t.frame.children[0]);
      if (R)
        R.rooms.forEach(i => {
          const Q = ROOMS[i],
            m = new T.MeshBasicMaterial({ color: '#FFD447', transparent: true, opacity: 0.9 }),
            x0 = WX(Q.c),
            z0 = WZ(Q.r),
            w = Q.w * U,
            d = Q.h * U,
            th = 1.1;
          [
            [x0 + w / 2, z0, w, th],
            [x0 + w / 2, z0 + d, w, th],
            [x0, z0 + d / 2, th, d],
            [x0 + w, z0 + d / 2, th, d],
          ].forEach(([x, z, a, b]) => {
            const e = new T.Mesh(new T.BoxGeometry(a, 0.5, b), m);
            e.position.set(x, 0.4, z);
            t.frame.add(e);
          });
        });
      V.dirty = 1;
    }
    V.dirty = 1;
  }
  function tick(now) {
    const t = V.t3;
    if (!t) return;
    resize3(V);
    const { obj } = t;
    V.anims = V.anims.filter(a => {
      const o = obj[a.k],
        u = Math.min(1, (now - a.t0) / a.dur),
        n = a.pts.length - 1;
      if (!o || n < 1 || !(u >= 0)) {
        if (o && a.pts.length) {
          const P = a.pts[a.pts.length - 1];
          o.position.set(P[0], 0, P[1]);
        }
        return false;
      }
      if (a.kind === 'walk') {
        const f = u * n,
          i = Math.min(n - 1, Math.floor(f)),
          v = f - i,
          A = a.pts[i],
          B = a.pts[i + 1];
        o.position.set(A[0] + (B[0] - A[0]) * v, Math.abs(Math.sin(v * Math.PI)) * 3, A[1] + (B[1] - A[1]) * v);
      } else {
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2,
          A = a.pts[0],
          B = a.pts[n];
        o.position.set(A[0] + (B[0] - A[0]) * e, Math.sin(u * Math.PI) * 26, A[1] + (B[1] - A[1]) * e);
      }
      if (u >= 1) {
        o.position.y = 0;
        return false;
      }
      return true;
    });
    const S = V.S,
      p = S && S.pub;
    if (!p) return;
    /* the camera: whole mansion while picking, the walker while walking, otherwise the player whose turn it is */
    let look,
      dist = 1,
      mode = 'turn';
    const walking = V.walk && now < V.walk.until ? V.walk : null;
    if (p.phase !== 'play') {
      look = [0, 10];
      mode = 'all';
    } else if (V.focusRoom != null) {
      const Q = ROOMS[V.focusRoom];
      look = [WX(Q.c) + (Q.w * U) / 2 + 14, WZ(Q.r) + (Q.h * U) / 2];
      dist = 0.62;
      mode = 'room';
    } else {
      dist = 0.74;
      /* closer */ const k = walking ? walking.k : p.who[p.turn],
        o = obj[k];
      look = o ? [o.position.x - 8, o.position.z - 6] : [0, 0];
    }
    const C = V.cam || (V.cam = { x: look[0], z: look[1], d: dist, m: mode }),
      snapCut = C.m !== mode && (mode === 'room' || C.m === 'room');
    C.m = mode;
    const k = snapCut ? 1 : 1 - Math.pow(0.0025, Math.min(60, now - (C.t || now)) / 1000);
    C.t = now;
    const nx = C.x + (look[0] - C.x) * k,
      nz = C.z + (look[1] - C.z) * k,
      nd = C.d + (dist - C.d) * k;
    const moving = Math.abs(nx - C.x) + Math.abs(nz - C.z) + Math.abs(nd - C.d) > 0.01;
    C.x = nx;
    C.z = nz;
    C.d = nd;
    if (mode === 'all') {
      t.cam.position.set(C.x + 20, 300 * C.d, C.z + 240);
      t.cam.lookAt(C.x, 0, C.z);
    } else {
      t.cam.position.set(C.x + 46 * C.d, 215 * C.d, C.z + 215 * C.d);
      t.cam.lookAt(C.x, 0, C.z);
    }
    /* the mover's ring */
    const mk = p.phase === 'play' && !walking ? p.who[p.turn] : walking ? walking.k : null,
      mo = mk && obj[mk];
    t.ring.visible = !!mo;
    t.glow.intensity = mo ? 2.2 : 0;
    if (mo) {
      t.ring.position.set(mo.position.x, 0.8, mo.position.z);
      t.glow.position.set(mo.position.x, 20, mo.position.z);
      const s = 1 + 0.07 * Math.sin(now / 240);
      t.ring.scale.set(s, s, s);
    }
    if (moving || V.anims.length || V.dirty || mo) {
      V.dirty = 0;
      if (window.GNB) window.GNB(t.T, t.sc, CLC);
      t.R.render(t.sc, t.cam);
    }
    if (walking !== V.wasWalking) {
      V.wasWalking = walking;
      if (V.S) hud(V.S);
    }
  }
  function roomPhoto(ri) {
    // a fresh close photo of one room, with whatever is standing in it now
    const t = V.t3;
    if (!t || !V.snap) return '';
    const { T } = t,
      Q = ROOMS[ri],
      x = WX(Q.c) + (Q.w * U) / 2,
      z = WZ(Q.r) + (Q.h * U) / 2,
      c = new T.PerspectiveCamera(30, 1, 5, 4000),
      k = Math.max(Q.w, Q.h) / 6;
    c.position.set(x + 8 * k, 74 * k, z + 76 * k);
    c.lookAt(x, 0, z - 2);
    const vis = t.ring.visible;
    t.ring.visible = false;
    Object.values(t.tags).forEach(g => (g.visible = false));
    const u = V.snap(t.sc, c, 640, 440);
    t.ring.visible = vis;
    Object.values(t.tags).forEach(g => (g.visible = true));
    V.dirty = 1;
    return u;
  }

  /* the panels around the board */
  const PIP9 = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const die3 = (n, cls) =>
    `<div class="cqdie3 ${cls || ''}">${(PIP9[n] || []).map(i => `<i style="grid-area:${((i / 3) | 0) + 1}/${(i % 3) + 1}"></i>`).join('')}</div>`;
  /* a real cube, face n toward you, turned a little so three sides show */
  const CQF = {
    1: '',
    6: 'rotateY(180deg)',
    2: 'rotateY(-90deg)',
    5: 'rotateY(90deg)',
    3: 'rotateX(-90deg)',
    4: 'rotateX(90deg)',
  };
  const cqFace = (k, n) =>
    `<div class="cqf cqf${k}">${(PIP9[n] || []).map(i => `<i style="grid-area:${((i / 3) | 0) + 1}/${(i % 3) + 1}"></i>`).join('')}</div>`;
  const die3c = (n, cls, j) =>
    `<div class="cqcube3 ${cls || ''}" style="--tx:${j ? 9 : -9}deg"><div class="cqcb" style="--to:${CQF[n] || ''}">${[1, 2, 3, 4, 5, 6].map(k => cqFace(k, k)).join('')}</div></div>`;
  const pawnIco = c => kqPawn(c);
  const locName = (p, s) => {
    const v = p.tok[p.who[s]];
    if (!v) return '';
    if (v[0] === 'r') return RN(+v.slice(1));
    return SUS_START.includes(v) ? 'Start' : 'Hallway';
  };
  const nameOf = (S, s) => (s === 'wit' ? 'The Witness' : nm(S, s));
  const faceH = (S, s) => (s === 'wit' ? `<span class="av">${kqPawn('#888')}</span>` : L.av(s));
  function nextUp(p) {
    const live = p.order.filter(s => !p.out[s]),
      i = p.order.indexOf(p.turn);
    for (let k = 1; k <= p.order.length; k++) {
      const q = p.order[(i + k) % p.order.length];
      if (!p.out[q] && q !== p.turn) return q;
    }
    return live[0];
  }
  function pillText(S) {
    const p = S.pub,
      N = s => (S.names || {})[s] || s,
      w = V.walk && performance.now() < V.walk.until ? V.walk : null;
    if (p.phase === 'pick') return 'Pick your suspect on your phone';
    if (p.phase === 'end') return 'Case closed!';
    if (w && w.by)
      return w.to[0] === 'r' ? `${N(w.by)} walks into the ${RN(+w.to.slice(1))}` : `${N(w.by)} moves along the hall`;
    const s = p.turn,
      here = p.tok[p.who[s]],
      room = here[0] === 'r' ? RN(+here.slice(1)) : '';
    switch (p.step) {
      case 'roll':
        return room && PASSAGE[+here.slice(1)] != null
          ? `${N(s)}: roll, or take the secret passage`
          : `${N(s)}'s turn: roll the dice`;
      case 'move': {
        const R = kqReach(
          here,
          p.roll,
          new Set(
            Object.keys(p.tok)
              .filter(k => k !== p.who[s] && p.tok[k][0] === 'x')
              .map(k => p.tok[k]),
          ),
        );
        return R.rooms.size
          ? `${N(s)} rolled ${p.roll}: can reach the ${RN([...R.rooms][0])}`
          : `${N(s)} rolled ${p.roll}: pick a square`;
      }
      case 'suggest':
        return `${N(s)} is in the ${room}: who did it?`;
      case 'show':
        return `${N(s)} makes a suggestion`;
      default:
        return `${N(s)}: end the turn, or accuse`;
    }
  }
  /* the list and the player cards said Wrong! while the envelope was still being opened */
  function cqHush(p, s) {
    const a = (p.accs || []).slice(-1)[0];
    return !!a && a.by === s && !a.ok && p.phase === 'play' && (a.n !== V.accK || Date.now() < V.accUntil - 4800);
  }
  function hud(S) {
    const p = S.pub,
      R0 = V.root;
    if (!R0.isConnected) return;
    const top = R0.querySelector('#cqpill');
    const pt = pillText(S);
    if (top.textContent !== pt) top.textContent = pt;
    const n = p.P.length;
    R0.querySelector('#cqchip').textContent = `${n} detective${n === 1 ? '' : 's'}`;
    R0.querySelector('#cqturnn').textContent =
      p.phase === 'play' ? `Lavi Games · Round ${(p.tn && p.tn[p.turn]) || 1}` : 'Lavi Games';
    /* map dots */
    {
      const box = R0.querySelector('.cqmap .dots');
      const mover = p.phase === 'play' ? p.who[p.turn] : null;
      let h = '';
      Object.keys(p.tok).forEach(k => {
        const v = p.tok[k],
          own = ownerOf(p, k),
          t = V.t3 && V.t3.obj[k];
        let x, z;
        if (t) {
          x = t.position.x;
          z = t.position.z;
        } else if (v[0] === 'x') [x, z] = cellXZ(v.slice(1));
        else {
          const Q = ROOMS[+v.slice(1)];
          x = WX(Q.c) + (Q.w * U) / 2;
          z = WZ(Q.r) + (Q.h * U) / 2;
        }
        const L2 = (((x + (BC * U) / 2) / U + BM) / (BC + 2 * BM)) * 100,
          T2 = (((z + (BR * U) / 2) / U + BM) / (BR + 2 * BM)) * 100;
        h += `<div class="cqdot ${own ? '' : 'np'} ${k === mover ? 'on' : ''}" style="left:${L2.toFixed(1)}%;top:${T2.toFixed(1)}%;background:${own ? colOf(S, own) : SUS_COL[+k.slice(1)]}"></div>`;
      });
      paint(box, h);
    }
    /* case so far: only what everyone at the table heard */
    {
      const lines = [];
      // one line of the case: who asked, the three pictures, how it ended
      const note = (e, end, tone) => {
        const [who, what, where] = e.ask;
        return `<div class="case-note ${tone}"><div class="by" style="--c:${colOf(S, e.by)}">${L.av(e.by)}<b>${nm(S, e.by)}</b></div><div class="three"><i>${kqPawn(SUS_COL[+who.slice(1)])}</i><i>${kqWpnArt(+what.slice(1), G0)}</i><u>${esc(cname(where))}</u></div><div class="end">${end}</div></div>`;
      };
      const ev = [
        ...(p.log || []).map(e => ({ n: e.n, t: 's', e })),
        ...(p.accs || []).map(a => ({ n: 1000 + a.n, t: 'a', e: a })),
      ];
      (p.log || [])
        .slice(-4)
        .reverse()
        .forEach(e => {
          const picking = p.pending && p.pending.n === e.n;
          lines.push(
            note(
              e,
              e.from
                ? `<b>${esc(nameOf(S, e.from))}</b> showed a card`
                : e.none
                  ? '<b class="hot">Nobody could!</b>'
                  : picking
                    ? `<b>${nm(S, p.pending.from)}</b> is picking…`
                    : 'Waiting…',
              e.none ? 'hot' : '',
            ),
          );
        });
      (p.accs || [])
        .filter(a => !a.ok && !cqHush(p, a.by))
        .slice(-2)
        .forEach(a => lines.unshift(note(a, '<b class="bad">Wrong accusation</b>', 'bad')));
      paint(
        R0.querySelector('.cqcase .lns'),
        lines.slice(0, 4).join('') ||
          '<div class="cqq3"><div><i>?</i><b>Who</b></div><div><i>?</i><b>With what</b></div><div><i>?</i><b>Where</b></div></div><div class="none">No suggestions yet. Walk into a room to make one.</div>',
      );
    }
    /* dice, what the roll means, who is next */
    if (p.phase === 'play') {
      const s = p.turn,
        me = p.who[s],
        here = p.tok[me];
      if (p.dice && p.rollN !== V.rollK) {
        V.rollK = p.rollN;
        V.lastDice = { d: p.dice, by: s, n: p.rollN, fresh: 1 };
        try {
          L.sfx('pop');
        } catch (error) {
          report(error);
        }
      }
      const LD = V.lastDice,
        dk = LD ? LD.n + ':' + (LD.by === s ? 1 : 0) : 'none',
        dEl = R0.querySelector('.cqdice');
      if (dEl.__k !== dk) {
        const fresh = dEl.__k && LD && LD.by === s && dEl.__k.split(':')[0] !== String(LD.n);
        dEl.__k = dk;
        dEl.innerHTML = LD
          ? LD.d.map((d, j) => die3c(d, LD.by !== s ? 'idle' : fresh ? 'roll' : '', j)).join('')
          : die3c(5, 'idle', 0) + die3c(2, 'idle', 1);
      }
      let res;
      const bl = new Set(
        Object.keys(p.tok)
          .filter(k => k !== me && p.tok[k][0] === 'x')
          .map(k => p.tok[k]),
      );
      if (p.step === 'roll') {
        const pas = here[0] === 'r' && PASSAGE[+here.slice(1)] != null;
        res = `${nm(S, s)}'s turn<b style="font-size:3rem">Roll!</b><small>${pas ? `Or take the secret passage to the ${esc(RN(PASSAGE[+here.slice(1)]))}` : 'Tap Roll on your phone'}</small>`;
      } else if (p.step === 'move') {
        const R = kqReach(here, p.roll, bl),
          dd = doorDist(here, bl),
          near = Object.keys(dd).sort((a, b) => dd[a] - dd[b])[0];
        res = `${nm(S, s)} rolled<b>${p.roll}</b><small>${R.rooms.size ? `Can reach the ${[...R.rooms].map(i => esc(RN(i))).join(' or the ')}` : near != null ? `${esc(RN(+near))} door is ${dd[near]} away` : 'Pick a glowing square'}</small>`;
      } else if (p.step === 'suggest' || p.step === 'show')
        res = `${nm(S, s)} is in the<b style="font-size:2.6rem;color:#7B3FA6">${esc(here[0] === 'r' ? RN(+here.slice(1)) : 'Hallway')}</b><small>${p.step === 'show' ? 'Waiting for a card' : 'Picking who and with what'}</small>`;
      else res = `${nm(S, s)}<b style="font-size:2.4rem">Thinking…</b><small>End the turn, or accuse</small>`;
      paint(R0.querySelector('.cqres'), res);
      const nx = nextUp(p);
      if (nx) {
        const nv = p.tok[p.who[nx]],
          pas = nv && nv[0] === 'r' && PASSAGE[+nv.slice(1)] != null;
        paint(
          R0.querySelector('.cqnext'),
          `<b>Up next</b><br>${nm(S, nx)} · ${esc(SN(+p.who[nx].slice(1)))} · ${nv[0] === 'r' ? 'in the ' + esc(RN(+nv.slice(1))) : esc(locName(p, nx).toLowerCase() === 'start' ? 'at the start' : 'in a hallway')}${pas ? `<br><span>Can take the secret passage to the ${esc(RN(PASSAGE[+nv.slice(1)]))}</span>` : ''}`,
        );
      }
    } else {
      paint(
        R0.querySelector('.cqres'),
        p.phase === 'pick' ? `Who will you be?<small>Miss Scarlet always goes first</small>` : '',
      );
      paint(R0.querySelector('.cqnext'), '');
      R0.querySelector('.cqdice').innerHTML = '';
    }
    R0.querySelector('.cqside').style.visibility = p.phase === 'end' ? 'hidden' : '';
    /* player cards */
    {
      const shown = {};
      (p.log || []).forEach(e => {
        if (e.from) shown[e.from] = (shown[e.from] || 0) + 1;
      });
      const last = (p.log || [])[(p.log || []).length - 1];
      paint(
        R0.querySelector('.cqdash'),
        (p.phase === 'pick' ? p.P : p.order)
          .map(s => {
            const sid = p.who[s],
              on = p.phase === 'play' && p.turn === s,
              nc = p.ncards[s] || 0;
            let t = '',
              tc = 'k';
            if (p.out[s] && !cqHush(p, s)) {
              t = 'Out: wrong accusation';
              tc = 'x';
            } else if (on)
              t =
                p.step === 'roll'
                  ? 'Rolling'
                  : p.step === 'move'
                    ? `Rolled ${p.roll}`
                    : p.step === 'suggest'
                      ? 'Suggesting'
                      : p.step === 'show'
                        ? 'Waiting for a card'
                        : 'Thinking…';
            else if (p.pending && p.pending.from === s) {
              t = 'Picking a card to show';
              tc = 'r';
            } else if (last && last.by === s) t = 'Suggested last turn';
            else if (shown[s]) t = `Showed ${shown[s]} card${shown[s] > 1 ? 's' : ''}`;
            return `<div class="cqpc ${on ? 'on' : ''} ${p.out[s] && !cqHush(p, s) ? 'out' : ''}" style="--c:${colOf(S, s)}"><div class="face">${L.av(s)}</div><div class="nm">${nm(S, s)}</div>${on ? '<div class="cqturn">Turn</div>' : ''}
        <div class="sus">${sid ? pawnIco(SUS_COL[+sid.slice(1)]) + esc(SN(+sid.slice(1))) : '<span style="opacity:.5">Picking…</span>'}</div><div class="row">${sid ? `<span class="cqtag r">📍 ${esc(locName(p, s))}</span>` : ''}${t ? `<span class="cqtag ${tc}">${esc(t)}</span>` : ''}</div>
        <div class="cqfan">${'<i></i>'.repeat(Math.min(4, nc))}${nc ? `<b>${nc}</b>` : ''}</div></div>`;
          })
          .join(''),
      );
    }
    moments(S);
  }
  /* big moments over the board */
  const ccH = (cat, img, name, extra, fit, drawn) =>
    `<div class="cqcc ${extra || ''}"><div class="cat">${cat}</div><div class="pic">${img ? `<img class="${fit ? 'fit' : ''}" src="${img}" alt="">` : drawn || ''}</div><h2>${esc(name)}</h2></div>`;
  const cardFor = (c, extra) =>
    c[0] === 's'
      ? ccH('SUSPECT', V.photos[c], cname(c), extra, 1, cardArt(c))
      : c[0] === 'w'
        ? ccH('WEAPON', V.photos[c], cname(c), extra, 1, cardArt(c))
        : ccH('ROOM', V.roomPh[c] || (V.roomPh[c] = roomPhoto(+c.slice(1))), cname(c), extra, 0, cardArt(c));
  function showMo(h, key) {
    if (V.moK !== key) {
      V.moK = key;
      V.mo.innerHTML = h;
      V.mo.__h = h;
      V.mo.classList.remove('show');
      void V.mo.offsetWidth;
    } else if (V.mo.__h !== h) {
      patchMo(h);
    }
    V.mo.classList.add('show');
  }
  function patchMo(h) {
    // same moment, new details (who passed, who showed): replace only the lower part so the cards don't deal again
    const tmp = document.createElement('div');
    tmp.innerHTML = h;
    ['.watch', '.cqbig', '.cqfly', '.cqsecret', '.picks', '.foot', '.strip'].forEach(sel => {
      const a = V.mo.querySelector(sel),
        b = tmp.querySelector(sel);
      if (a && b) {
        if (a.outerHTML !== b.outerHTML) a.replaceWith(b);
      } else if (b) V.mo.appendChild(b);
      else if (a) a.remove();
    });
    tmp.querySelectorAll('.cqcc').forEach((b, i) => {
      const a = V.mo.querySelectorAll('.cqcc')[i];
      if (a && a.querySelector('.stamp') == null && b.querySelector('.stamp')) a.appendChild(b.querySelector('.stamp'));
    });
    V.mo.__h = h;
  }
  function hideMo() {
    V.mo.classList.remove('show');
    V.moK = null;
    V.focusRoom = null;
  }
  function moments(S) {
    const p = S.pub,
      now = Date.now();
    if (p.phase === 'end') {
      hideMo();
      return endScreen(S);
    }
    V.end.classList.remove('show');
    V.endK = null;
    if (p.phase === 'pick') {
      const taken = new Set(Object.values(p.who));
      if (V.pickN != null && taken.size > V.pickN)
        try {
          L.sfx('pop');
        } catch (error) {
          report(error);
        }
      V.pickN = taken.size;
      return showMo(
        `<div class="dim"></div><div class="band"><h1>Who will you be?</h1></div><div class="strip gold"><span>Pick on your phone</span></div>
      <div class="picks">${SUS_COL.map((c, i) => {
        const o = ownerOf(p, 's' + i);
        return `<div class="cqsp ${o ? 'took' : 'free'}"><div class="pic" style="background:${i === 2 ? '#e4e0f0' : '#efe2f7'}">${V.photos['s' + i] ? `<img src="${V.photos['s' + i]}" alt="">` : kqPawn(c)}</div><h3>${esc(SN(i))}</h3><div class="who" style="--c:${o ? colOf(S, o) : '#ccc'}">${o ? `<span class="f">${L.av(o)}</span>${nm(S, o)}` : 'Free'}</div></div>`;
      }).join('')}</div>
      <div class="foot">${
        p.P.filter(s => !p.who[s]).length
          ? `Still picking: ${p.P.filter(s => !p.who[s])
              .map(s => nm(S, s))
              .join(', ')}. Miss Scarlet goes first.`
          : 'Everyone is ready!'
      }</div>`,
        'pick',
      );
    }
    /* an accusation */
    const A = (p.accs || [])[(p.accs || []).length - 1];
    if (A && A.n !== V.accK) {
      V.accK = A.n;
      V.accUntil = now + 7000;
      V.accShow = A;
      try {
        L.sfx('drum');
      } catch (error) {
        report(error);
      }
      setTimeout(() => {
        if (V && V.S) {
          try {
            L.sfx(V.accShow && V.accShow.ok ? 'win' : 'wrong');
          } catch (error) {
            report(error);
          }
          hud(V.S);
        }
      }, 2300);
      setTimeout(() => V && V.S && hud(V.S), 7100);
    }
    if (V.accShow && now < V.accUntil) {
      const a = V.accShow,
        told = now - (V.accUntil - 7000) > 2200,
        [cs, cw, cr] = a.ask;
      return showMo(
        `<div class="dim"></div><div class="band"><h1>${nm(S, a.by)} accuses: ${esc(SN(+cs.slice(1)))}, in the ${esc(RN(+cr.slice(1)))}, with the ${esc(WN(+cw.slice(1)))}!</h1></div><div class="strip ${told ? (a.ok ? 'green' : 'red') : 'gold'}"><span>${told ? (a.ok ? 'CASE CLOSED' : 'WRONG!') : 'OPENING THE ENVELOPE…'}</span></div>
      <div class="cards">${[cs, cw, cr].map(c => cardFor(c)).join('')}</div>${told && !a.ok ? `<div class="cqbig no">Wrong! ${nm(S, a.by)} is out, but still shows cards.</div>` : ''}`,
        'acc' + a.n,
      );
    }
    /* a suggestion: the three cards, then who can prove it wrong */
    const sg = p.sug,
      lg = sg && (p.log || []).find(e => e.n === sg.n);
    if (sg && lg && (p.step === 'show' || p.step === 'after') && p.turn === sg.by) {
      if (V.sugK !== sg.n) {
        V.sugK = sg.n;
        V.sugAt = now;
        V.focusRoom = +sg.ask[2].slice(1);
        delete V.roomPh[sg.ask[2]];
        try {
          L.sfx('whoosh');
        } catch (error) {
          report(error);
        }
      }
      if (p.step === 'after' && !V.sugDone) V.sugDone = now;
      if (p.step !== 'after') V.sugDone = 0;
      if (!(p.step === 'after' && now - V.sugDone > 5200)) {
        const [cs, cw, cr] = sg.ask,
          i = p.order.indexOf(sg.by),
          pass = lg.pass || [],
          others = [];
        for (let k = 1; k < p.order.length; k++) others.push(p.order[(i + k) % p.order.length]);
        const wb =
          others
            .map(q => {
              let c = 'wait',
                m = '',
                st = 'Not needed';
              if (pass.includes(q)) {
                c = 'no';
                m = '✕';
                st = 'No match';
              } else if (p.pending && p.pending.from === q) {
                c = 'yes';
                m = '✓';
                st = 'Has one! Picking…';
              } else if (lg.from === q) {
                c = 'yes';
                m = '✓';
                st = 'Showed a card';
              } else if (p.step === 'show' || lg.from || lg.none) st = lg.none ? 'No match' : 'Not needed';
              if (lg.none) {
                c = 'no';
                m = '✕';
              }
              return `<div class="cqwb ${c}" style="--c:${colOf(S, q)}"><div class="f">${L.av(q)}</div>${m ? `<div class="mk">${m}</div>` : ''}<span class="p">${nm(S, q)}</span><span class="st">${st}</span></div>`;
            })
            .join('') +
          (lg.from === 'wit'
            ? `<div class="cqwb yes" style="--c:#888"><div class="f">${kqPawn('#888')}</div><div class="mk">✓</div><span class="p">Witness</span><span class="st">Showed a card</span></div>`
            : '');
        const shower = p.pending ? p.pending.from : lg.from;
        showMo(
          `<div class="dim"></div><div class="band"><h1>Was it ${esc(SN(+cs.slice(1)))}, in the ${esc(RN(+cr.slice(1)))}, with the ${esc(WN(+cw.slice(1)))}?</h1></div><div class="strip"><span>${lg.none ? 'NOBODY CAN PROVE IT WRONG!' : 'WHO CAN PROVE IT WRONG?'}</span></div>
        <div class="cards">${[cs, cw, cr].map(c => cardFor(c)).join('')}</div><div class="watch">${wb}</div>
        ${lg.from ? `<div class="cqfly">?</div><div class="cqsecret">${esc(nameOf(S, lg.from))} → ${nm(S, sg.by)}. Only ${nm(S, sg.by)}'s phone sees it.</div>` : shower ? `<div class="cqsecret">${nm(S, shower)} is choosing which card to show ${nm(S, sg.by)}…</div>` : ''}
        ${lg.none ? `<div class="cqbig">Nobody could show ${nm(S, sg.by)} a card!</div>` : ''}`,
          'sug' + sg.n,
        );
        if (p.step === 'after') {
          clearTimeout(V.sugT);
          V.sugT = setTimeout(() => V && V.S && hud(V.S), 5300);
        }
        return;
      }
    }
    hideMo();
  }
  /* CASE CLOSED: the envelope opens */
  function endScreen(S) {
    const p = S.pub,
      R = p.reveal;
    if (!R) return;
    const key = 'end' + (R.by || '') + R.sol.s + R.sol.w + R.sol.r;
    if (V.endK === key) return;
    V.endK = key;
    const sol = R.sol,
      w = R.by,
      tn = p.tn || {},
      solv = [sol.s, sol.w, sol.r];
    const best = {};
    (p.log || []).forEach(e => {
      const k = e.ask.filter(c => solv.includes(c)).length;
      best[e.by] = Math.max(best[e.by] || 0, k);
    });
    (p.accs || []).forEach(a => {
      const k = a.ask.filter(c => solv.includes(c)).length;
      best[a.by] = Math.max(best[a.by] || 0, k);
    });
    const shown = {};
    (p.log || []).forEach(e => {
      if (e.from && e.from !== 'wit') shown[e.from] = (shown[e.from] || 0) + 1;
    });
    const mostShown = Object.keys(shown).sort((a, b) => shown[b] - shown[a])[0],
      others = p.order.filter(s => s !== w),
      close = others.filter(s => !p.out[s]).sort((a, b) => (best[b] || 0) - (best[a] || 0))[0];
    const est = [
      w && tn[w] ? `Solved in: <b>${nm(S, w)}</b> (${tn[w]} turn${tn[w] === 1 ? '' : 's'})` : '',
      mostShown ? `Most cards shown: <b>${nm(S, mostShown)}</b> (${shown[mostShown]})` : '',
      close && best[close] ? `Closest guess: <b>${nm(S, close)}</b> (${best[close]} of 3)` : '',
    ].filter(Boolean);
    V.end.innerHTML = `<div class="burst"></div><div class="go">CASE CLOSED!<small>${w ? `${nm(S, w)} opened the envelope and was right` : 'Nobody solved it. Here is what was in the envelope'}</small></div>
    <div class="cqenv"><div class="back"></div><div class="flap"></div>${cardFor(sol.s, 'a')}${cardFor(sol.r, 'b')}${cardFor(sol.w, 'c')}</div>
    ${est.length ? `<div class="cqest"><h3>Best detective work</h3>${est.map(x => `<div>${x}</div>`).join('')}</div>` : ''}
    <div class="cqrest"><h3>${w ? 'The other detectives' : 'The detectives'}</h3>${others.map(s => `<div><span>${nm(S, s)}</span>${p.out[s] ? '<span class="bad">Wrong accusation</span>' : `<span>${best[s] || 0} of 3 right</span>`}</div>`).join('')}</div>
    ${w ? `<div class="cqwin" style="--c:${colOf(S, w)}"><div class="f">${L.av(w)}</div><div class="crown">👑</div><div><b>${nm(S, w)} wins!</b><span>${esc(SN(+p.who[w].slice(1)))}${tn[w] ? ` · solved it on turn ${tn[w]}` : ''}</span></div></div>` : ''}`;
    void V.end.offsetWidth;
    V.end.classList.add('show');
    try {
      L.sfx('reveal');
      setTimeout(() => {
        try {
          L.sfx(w ? 'win' : 'lose');
        } catch (error) {
          report(error);
        }
      }, 2600);
    } catch (error) {
      report(error);
    }
  }

  /* phone ( purple Trivia look; same buttons and rules as ) */
  const ui = { tab: 'play', s: null, w: null, acc: null, sure: false, key: '', nbr: false };
  function known(pv) {
    const k = {};
    (pv.hand || []).forEach(c => (k[c] = 'mine'));
    Object.keys(pv.seen || {}).forEach(c => {
      if (!k[c]) k[c] = 'seen';
    });
    return k;
  }
  function grid(cat, sel, act, K, opts) {
    const ids = (cat === 'r' ? CLUE_THEMES.manor.r : CLUE_THEMES.manor[cat]).map((_, i) => cat + i);
    return `<div class="cqgrid">${ids.map(c => `<button class="cqcell ${sel === c ? 'pk' : ''} ${K[c] ? 'kn' : ''}" data-a="${act}" data-c="${c}" style="--band:${c[0] === 's' ? SUS_COL[+c.slice(1)] : c[0] === 'w' ? '#8C939C' : kqFloor(ckind(G0, +c.slice(1)))[1]}" ${opts && opts.dis && opts.dis(c) ? 'disabled' : ''}>${c[0] === 's' ? kqPawn(SUS_COL[+c.slice(1)]) : c[0] === 'w' ? kqWpnArt(+c.slice(1), G0) : kqRoomPic(G0, +c.slice(1))}<span>${esc(c[0] === 's' ? susN(c) : cname(c))}</span>${K[c] ? `<em>${K[c] === 'mine' ? 'in your hand' : 'seen'}</em>` : ''}</button>`).join('')}</div>`;
  }
  const phArt = c =>
    cqPic(c) ||
    (c[0] === 's'
      ? kqPawn(SUS_COL[+c.slice(1)])
      : c[0] === 'w'
        ? kqWpnArt(+c.slice(1), G0)
        : kqRoomPic(G0, +c.slice(1)));
  // the mansion with every pawn on it; your own pawn stands in front, bigger
  function mapView(p, me, R) {
    const at = spots(p);
    const pawns = Object.keys(p.tok)
      .filter(id => at[id] && ownerOf(p, id))
      .sort((a, b) => (a === p.who[me]) - (b === p.who[me]))
      .map(
        id =>
          `<span class="${id === p.who[me] ? 'me' : 'pal'}" style="left:${((at[id][0] / W0) * 100).toFixed(1)}%;top:${((at[id][1] / H0) * 100).toFixed(1)}%">${kqPawn(SUS_COL[+id.slice(1)])}</span>`,
      )
      .join('');
    return `<div class="cqmini" ${R ? 'data-a="cq-tapb"' : ''}><svg viewBox="0 0 ${W0} ${H0}">${boardArt()}${R ? litSvg(R) : ''}</svg>${pawns}</div>`;
  }
  // under every page: the cards you hold and how far your case has come
  function handStrip(pv, K) {
    const left = cat =>
      CLUE_THEMES.manor[cat].filter((_, i) => !K[cat + i] && (pv.notes || {})[cat + i] !== 'x').length;
    const count = (n, one, many) => `<span><b>${n}</b> ${n === 1 ? one : many}</span>`;
    return `<button class="cqleft" data-a="cq-tab" data-t="note" aria-label="Open my notebook">${count(left('s'), 'suspect', 'suspects')}${count(left('w'), 'weapon', 'weapons')}${count(left('r'), 'room', 'rooms')}<em>left</em></button>
    <div class="cqmine"><h4>Your cards</h4><div>${(pv.hand || []).map(c => `<span class="${c[0]}"><i>${phArt(c)}</i>${esc(c[0] === 's' ? susN(c) : cname(c))}</span>`).join('')}</div></div>`;
  }
  function phone(el, S) {
    const p = S.pub,
      me = L.seat,
      pv = S.priv || {},
      N = S.names || {};
    if (!p.P.includes(me))
      return paint(
        el,
        `<div class="cqph"><div class="cqwait">${L.laviSVG('idle')}<b>Watch the TV</b><span>This game is for the players who started it.</span></div></div>`,
      );
    const tk = p.turn + ':' + (p.sug ? p.sug.n : 0) + ':' + p.step;
    if (ui.key !== tk) {
      ui.key = tk;
      ui.s = ui.w = null;
      ui.sure = false;
      if (p.turn !== me) ui.acc = null;
      if ((p.turn === me && p.step !== 'show') || pv.canShow)
        ui.tab = 'play'; /* bdn: never miss your turn inside the notebook */
    }
    const K = known(pv),
      mine = p.phase === 'play' && p.turn === me && !p.out[me];
    const myS = p.who[me] ? cname(p.who[me]) : '';
    const tabs =
      p.phase === 'play'
        ? `<div class="cqtabs"><button class="${ui.tab === 'play' ? 'on' : ''}" data-a="cq-tab" data-t="play">${mine || pv.canShow ? 'Your move' : 'Play'}</button><button class="${ui.tab === 'note' ? 'on' : ''}" data-a="cq-tab" data-t="note">My notebook</button></div>`
        : '';
    let body = '';
    if (p.phase === 'pick') {
      const taken = Object.values(p.who);
      body = p.who[me]
        ? `<div class="cqwait"><span class="big">${kqPawn(SUS_COL[+p.who[me].slice(1)])}</span><b>You are ${esc(myS)}</b><span>Waiting for everyone to pick…</span></div>`
        : `<p class="cqq">Who will you be?</p><p class="cqhint">Miss Scarlet goes first. The order goes around from there.</p>${grid('s', null, 'cq-pick', {}, { dis: c => taken.includes(c) })}`;
    } else if (p.phase === 'end')
      body = `<div class="cqwait">${L.av(me)}<b>${p.winner === me ? 'You solved it!' : p.winner ? `${esc(N[p.winner] || '')} solved it` : 'Nobody solved it'}</b><span>The envelope is open on the TV.</span></div>`;
    else if (ui.tab === 'note') body = notes(p, pv, K);
    else if (pv.canShow) {
      const ask = p.sug ? p.sug.ask : pv.canShow;
      body = `<p class="cqq">Show ${esc(N[p.pending.by] || '')} one card</p><p class="cqhint">${esc(N[p.pending.by] || '')} asked ${ask.map(c => esc(short(c))).join(', ')}. ${pv.canShow.length > 1 ? `You have ${pv.canShow.length} of them. Pick one.` : 'You have this one.'} Only ${esc(N[p.pending.by] || '')} sees it.</p>
      <div class="cqshows">${ask.map(c => (pv.canShow.includes(c) ? `<button class="cqshow" data-a="cq-show" data-c="${c}"><span class="ar">${phArt(c)}</span><span><b>${esc(cname(c))}</b><small>Tap to show</small></span></button>` : `<div class="cqshow off"><span class="ar">${phArt(c)}</span><span><b>${esc(cname(c))}</b><small>Not in your hand</small></span></div>`)).join('')}</div>`;
    } else if (ui.acc && mine) {
      const A = ui.acc;
      body = ui.sure
        ? `<p class="cqq">Are you sure?</p><p class="cqhint">If you're wrong, you're out (you still show cards).</p><div class="cqhand">${[A.s, A.r, A.w].map(c => cardH(c)).join('')}</div><button class="cqbtn pink" data-a="cq-accgo">Yes, open the envelope!</button><button class="cqbtn alt" data-a="cq-accback">Go back</button>`
        : `<p class="cqq">Accuse: who, where, with what?</p><p class="cqhint">Cards marked "in your hand" or "seen" can't be the answer.</p><div class="lab">Who</div>${grid('s', A.s, 'cq-acc', K)}<div class="lab">Where</div>${grid('r', A.r, 'cq-acc', K)}<div class="lab">With</div>${grid('w', A.w, 'cq-acc', K)}<div class="cqrow"><button class="cqbtn alt" data-a="cq-acccancel">Cancel</button><button class="cqbtn pink" data-a="cq-accsure" ${A.s && A.w && A.r ? '' : 'disabled'}>Accuse</button></div>`;
    } else if (!mine) {
      const t = p.turn,
        last = p.log[p.log.length - 1];
      body = `<div class="cqwait">${L.av(t)}<b>${p.out[me] ? 'You made a wrong accusation' : esc(N[t] || t) + '’s turn'}</b><span>${p.out[me] ? 'You can’t win now, but you still show cards when asked.' : p.step === 'show' && p.pending ? `${esc(N[p.pending.from] || '')} is showing ${esc(N[p.pending.by] || '')} a card` : 'Watch the TV.'}</span></div>${last && p.sug && last.n === p.sug.n ? `<div class="cqasked"><b>${esc(N[last.by] || '')} asked</b><div>${last.ask.map(c => `<span class="${c[0]} ${K[c] ? 'kn' : ''}"><i>${phArt(c)}</i>${esc(c[0] === 's' ? susN(c) : cname(c))}</span>`).join('')}</div></div>` : ''}`;
    } else {
      const here = p.tok[p.who[me]],
        inRoom = here[0] === 'r',
        ri = inRoom ? +here.slice(1) : -1;
      if (p.step === 'roll')
        body = `<p class="cqq">Your turn!</p><p class="cqhint">${inRoom ? `You're in the ${esc(cname(here))}` : 'You are in a hallway'}</p><button class="cqbtn" data-a="cq-roll"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style="vertical-align:-5px;margin-right:4px"><rect x="2" y="2" width="20" height="20" rx="5" fill="#fff"/><g fill="#E0317D"><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="7.5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/></g></svg>Roll the dice</button>${inRoom && PASSAGE[ri] != null ? `<button class="cqbtn alt" data-a="cq-passage"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style="vertical-align:-5px;margin-right:6px"><path d="M3 20h5v-5h5v-5h5V5h3" fill="none" stroke="#E0317D" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Secret passage to the ${esc(cname('r' + PASSAGE[ri]))}</button>` : ''}${inRoom && p.pulledIn[me] === here ? `<button class="cqbtn alt" data-a="cq-stay">Stay here and suggest</button>` : ''}${L.onePhone ? '' : mapView(p, me)}<button class="cqbtn pink" data-a="cq-accuse">Make an accusation</button>`;
      else if (p.step === 'move') {
        const R = pv.reach || { cells: [], rooms: [] };
        body = `<p class="cqq">You rolled ${p.roll}!</p><p class="cqhint">${R.rooms.length ? 'Glowing rooms are ones you can reach. Or tap a glowing square.' : 'Tap a glowing square to walk there.'}</p>${mapView(p, me, R)}${R.rooms.map(i => `<button class="cqbtn" data-a="cq-move" data-k="r${i}">Go to the ${esc(cname('r' + i))}</button>`).join('')}${!R.rooms.length && !R.cells.length ? '<button class="cqbtn" data-a="cq-end">End turn</button>' : ''}<button class="cqbtn pink" data-a="cq-accuse">Make an accusation</button>`;
      } else if (p.step === 'suggest')
        body = `<p class="cqq">In the ${esc(cname(here))}…</p><div class="lab">Suspect</div>${grid('s', ui.s, 'cq-ps', K)}<div class="lab">Weapon</div>${grid('w', ui.w, 'cq-pw', K)}<button class="cqbtn" data-a="cq-suggest" ${ui.s && ui.w ? '' : 'disabled'}>Suggest it!</button><div class="cqrow"><button class="cqbtn alt" data-a="cq-end">Skip</button><button class="cqbtn pink" data-a="cq-accuse">Accuse</button></div>`;
      else if (p.step === 'show')
        body = `<div class="cqwait">${L.av(p.pending.from)}<b>${esc(N[p.pending.from] || '')} is choosing a card to show you</b><span>Only your phone will see it.</span></div>`;
      else {
        const sh = pv.shown;
        body = `${sh ? `<div class="cqgot"><b>${sh.from === 'wit' ? 'The Witness' : esc(N[sh.from] || '')} showed you</b>${cardH(sh.card)}<small>Crossed off in your notebook</small></div>` : p.sug && p.log[p.log.length - 1].none ? `<div class="cqgot"><b>Nobody could prove you wrong!</b><small>Maybe you're onto something…</small></div>` : ''}<button class="cqbtn" data-a="cq-end">End turn</button><button class="cqbtn pink" data-a="cq-accuse">Make an accusation</button>`;
      }
    }
    const hd = p.who[me]
      ? `<div class="cqhd" style="--c:${colOf(S, me)}">${L.av(me)}<div><b>${esc(N[me] || me)}</b><small>Clue · ${esc(myS)}</small></div><span class="pw">${kqPawn(SUS_COL[+p.who[me].slice(1)])}</span></div>`
      : '';
    const strip =
      p.phase === 'play' && ui.tab === 'play' && !ui.acc && !pv.canShow && p.step !== 'suggest' ? handStrip(pv, K) : '';
    paint(el, `<div class="cqph">${tabs}${body}${strip}</div>`);
  }
  function notes(p, pv, K) {
    const N = (L.state && L.state.names) || {},
      nt = pv.notes || {};
    const row = c => {
      const k = K[c],
        m = nt[c];
      return `<button class="${k ? 'kn' : m === 'x' ? 'x' : m === '?' ? 'q' : ''}" data-a="cq-note" data-c="${c}" ${k ? 'disabled' : ''}><span class="n">${esc(cname(c))}</span><i class="${k === 'mine' ? 'mine' : k === 'seen' ? 'seen' : ''}">${k === 'mine' ? 'my card' : k === 'seen' ? (pv.seen[c] === 'wit' ? 'Witness showed' : esc(N[pv.seen[c]] || '') + ' showed') : m === 'x' ? '✗' : m === '?' ? 'maybe' : '?'}</i></button>`;
    };
    const left = cat => CLUE_THEMES.manor[cat].map((_, i) => cat + i).filter(c => !K[c] && nt[c] !== 'x').length;
    return `<p class="cqq">My notebook</p><p class="cqhint">It fills in by itself. Tap a line to cross it off, again for a maybe.</p><div class="cqnb"><div class="h"><span>Suspects</span><span>${left('s')} left</span></div>${CLUE_THEMES.manor.s.map((_, i) => row('s' + i)).join('')}<div class="h"><span>Weapons</span><span>${left('w')} left</span></div>${CLUE_THEMES.manor.w.map((_, i) => row('w' + i)).join('')}<div class="h"><span>Rooms</span><span>${left('r')} left</span></div>${CLUE_THEMES.manor.r.map((_, i) => row('r' + i)).join('')}</div>
    <div class="lab">My cards</div><div class="cqhand">${(pv.hand || []).map(c => cardH(c)).join('')}</div>`;
  }
  function tapBoard(ev, b) {
    const S = L.state,
      pv = (S && S.priv) || {},
      R = pv.reach;
    if (!R) return;
    const r = b.getBoundingClientRect(),
      x = ((ev.clientX - r.left) / r.width) * W0,
      y = ((ev.clientY - r.top) / r.height) * H0;
    const c = (x - CPAD) / CU,
      rr = (y - CPAD) / CU;
    const ri = R.rooms.find(i => {
      const Q = ROOMS[i];
      return rr >= Q.r && rr < Q.r + Q.h && c >= Q.c && c < Q.c + Q.w;
    });
    if (ri != null) return L.g('move', { k: 'r' + ri });
    let best = null,
      bd = 1.4;
    R.cells.forEach(k => {
      const [r2, c2] = k.split('_').map(Number),
        d = Math.hypot(r2 + 0.5 - rr, c2 + 0.5 - c);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    if (best) L.g('move', { k: 'x' + best });
  }

  L.game('tvclue', {
    title: 'Clue',
    noLeadBan: true,
    tv(el, S) {
      css();
      if (!V || V.el !== el || !V.root.isConnected) build(el);
      V.S = S;
      sync(S);
      hud(S);
    },
    ph(el, S) {
      css();
      phone(el, S);
      const b = el.querySelector('.cqmini');
      if (b && !b.__t) {
        b.__t = 1;
        b.addEventListener('click', e => tapBoard(e, b));
      }
    },
    act(a, b) {
      const d = b.dataset,
        re = () => phone(document.getElementById('gm'), L.state);
      if (a === 'cq-tab') {
        ui.tab = d.t;
        re();
      }
      if (a === 'cq-pick') L.g('pick', { s: d.c });
      if (a === 'cq-roll') {
        L.g('roll');
        try {
          L.buzz && L.buzz(25);
        } catch (error) {
          report(error);
        }
      }
      if (a === 'cq-passage') L.g('passage');
      if (a === 'cq-stay') L.g('stay');
      if (a === 'cq-move') L.g('move', { k: d.k });
      if (a === 'cq-end') L.g('end');
      if (a === 'cq-ps') {
        ui.s = ui.s === d.c ? null : d.c;
        re();
      }
      if (a === 'cq-pw') {
        ui.w = ui.w === d.c ? null : d.c;
        re();
      }
      if (a === 'cq-suggest' && ui.s && ui.w) {
        L.g('suggest', { s: ui.s, w: ui.w });
      }
      if (a === 'cq-show') L.g('show', { c: d.c });
      if (a === 'cq-note') L.g('note', { c: d.c });
      if (a === 'cq-accuse') {
        const p = L.state.pub,
          here = p.tok[p.who[L.seat]];
        ui.acc = { r: here[0] === 'r' ? here : null };
        ui.sure = false;
        re();
      }
      if (a === 'cq-acc') {
        const A = ui.acc || (ui.acc = {}),
          k = d.c[0];
        A[k] = A[k] === d.c ? null : d.c;
        re();
      }
      if (a === 'cq-accsure') {
        ui.sure = true;
        re();
      }
      if (a === 'cq-accback') {
        ui.sure = false;
        re();
      }
      if (a === 'cq-acccancel') {
        ui.acc = null;
        ui.sure = false;
        re();
      }
      if (a === 'cq-accgo' && ui.acc) {
        const A = ui.acc;
        L.g('accuse', { s: A.s, w: A.w, r: A.r });
        ui.acc = null;
        ui.sure = false;
      }
      try {
        L.sfx('pop');
      } catch (error) {
        report(error);
      }
    },
  });
})();

(function () {
  const st = document.createElement('style');
  st.id = 'look-clue-notes';
  st.textContent = `
html.tv .cqcase .case-note{background:#FFF5F9;border-radius:1rem;padding:.55rem .6rem .5rem;margin:0 0 .55rem;box-shadow:inset 0 0 0 .14rem #FFD6E7;color:#2A2D3A}
html.tv .cqcase .case-note.hot{background:#FFE3EF;box-shadow:inset 0 0 0 .2rem #F2559A}
html.tv .cqcase .case-note.bad{background:#F1EFF4;box-shadow:inset 0 0 0 .2rem #8A8496}
.case-note .by{display:flex;align-items:center;gap:.45rem}.case-note .by b{font:600 1.6rem/1.1 "Lavi Display",Fredoka,sans-serif;color:#2A2D3A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:root .case-note .by .av{width:1.9rem!important;height:1.9rem!important;flex:none;border-radius:50%;border:0!important;background:#fff;box-shadow:0 0 0 .16rem var(--c);overflow:hidden}
.case-note .three{display:flex;align-items:center;gap:.4rem;margin:.35rem 0 .25rem}.case-note .three i{display:grid;place-items:center;width:3.2rem;height:3.2rem;border-radius:.6rem;background:#fff;box-shadow:0 .1rem .3rem rgba(42,45,58,.16);flex:none}.case-note .three i svg{width:auto;height:2.7rem;max-width:2.8rem}
.case-note .three u{flex:1;text-decoration:none;font:600 1.45rem/1.05 Fredoka,sans-serif;color:#2A2D3A}
.case-note .end{font:500 1.35rem/1.2 Fredoka,sans-serif;color:#5F5866}.case-note .end b{font-weight:600;color:#2A2D3A}.case-note .end b.hot{color:#C2337A}.case-note .end b.bad{color:#B3261E}
html.tv body .cqrest,html.tv body .cqest{width:22rem;background:#fff;border:.25rem solid #F2559A;color:#2A2D3A;padding:1.2rem 1.4rem;font:500 1.6rem/1.3 Fredoka,sans-serif;box-shadow:0 .8rem 2rem rgba(42,45,58,.25)}
html.tv body .cqrest{right:1.6rem}html.tv body .cqest{left:1.6rem}
html.tv body .cqrest h3,html.tv body .cqest h3{color:#C2337A;font:600 1.9rem/1.1 "Lavi Display",Fredoka,sans-serif}html.tv body .cqrest div{border-bottom-color:#FFD6E7}html.tv body .cqrest .bad{color:#B3261E}
.cqcc .pic .cqrf,.cqcc .pic .cqrf svg{display:block;width:100%;height:100%}
html.ph .cqmini .pal{position:absolute;width:5.4%;transform:translate(-50%,-78%);pointer-events:none}html.ph .cqmini .pal svg{display:block;width:100%;height:auto}
.cqleft{display:flex;align-items:center;justify-content:center;gap:12px;border:0;border-radius:999px;padding:10px 14px;background:#fff;color:#2A2D3A;font:500 15px Fredoka,sans-serif;box-shadow:0 2px 8px rgba(194,58,120,.12)}.cqleft b{font-size:20px;font-weight:600;color:#C2337A}.cqleft em{font-style:normal}
.cqmine,.cqasked{background:#fff;border-radius:20px;padding:10px 12px 12px;box-shadow:0 2px 8px rgba(194,58,120,.12)}
.cqph .cqmine h4,.cqasked>b{display:block;margin:0 0 8px;text-align:center;font:600 16px Fredoka,sans-serif;letter-spacing:0;text-transform:none;color:#2A2D3A;opacity:1}
.cqmine>div,.cqasked>div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.cqmine span,.cqasked span{width:72px;display:flex;flex-direction:column;align-items:center;gap:4px;font:500 12px/1.1 Fredoka,sans-serif;color:#2A2D3A;text-align:center}
.cqmine i,.cqasked i{display:grid;place-items:center;width:72px;height:58px;border-radius:14px;background:#FFF0F6;box-shadow:inset 0 0 0 2px #FFC6DC;overflow:hidden}
.cqmine i svg,.cqasked i svg{height:46px;width:auto;max-width:56px}.cqmine .r i>*,.cqasked .r i>*{width:100%;height:100%;max-width:none;object-fit:cover}
.cqasked .kn i{opacity:.45}.cqasked .kn::after{content:"you know it";color:#7A6F7C;font-size:11px}`;
  document.head.appendChild(st);
})();
(function () {
  try {
    if (document.getElementById('readable-tvclue-style')) return;
    var st = document.createElement('style');
    st.id = 'readable-tvclue-style';
    st.textContent =
      'html.tv .cqmap .lg{font-size:22px!important}html.tv .lns .none{font-size:23px!important;line-height:1.3!important}html.tv .cqres small{font-size:26px!important}html.tv .cqnext,.cqnext b{font-size:26px!important}html.tv .cqpc .cqtag{font-size:21px!important}html.tv .cqpc .nm{font-size:26px!important}html.tv .cqpc .cqturn{font-size:19px!important}html.tv .cqsp .who{font-size:24px!important}';
    document.head.appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('look-tvclue')) return;
    var st = document.createElement('style');
    st.id = 'look-tvclue';
    st.textContent =
      'html.tv .cqtop{background:linear-gradient(#FFFFFF,#FFF0F6)!important;border-bottom:.25rem solid #FFD6E7!important;box-shadow:0 .4rem 1.2rem rgba(194,58,120,.12)!important}html.tv .cqtop .t{color:#2A2D3A!important;text-shadow:none!important}html.tv .cqtop .t small{color:#8A7F8C!important}html.tv .cqtop .pill,html.tv .cqtop .hpill{background:#F2559A!important;color:#fff!important;box-shadow:0 .3rem 0 #C23A78!important}html.tv .cqtop .chip,html.tv .cqtop .hchip{background:#FFF0F6!important;border-color:#FFD6E7!important;color:#2A2D3A!important}html.tv .cqtop .hchip b{color:#C23A78!important}html.tv .cqmap,html.tv .cqcase,html.tv .cqnext,html.tv .cqsecret{background:#fff!important;border-color:#FFD6E7!important;color:#2A2D3A!important;box-shadow:0 .5rem 0 rgba(194,58,120,.12),0 1rem 2rem rgba(0,0,0,.12)!important}html.tv .cqmap h4,html.tv .cqcase h4,html.tv .cqnext b{color:#C23A78!important}html.tv .cqmap .lg,html.tv .cqcase .none{color:#6B6573!important}html.tv .cqcase .ln{color:#4A4552!important;border-bottom-color:#F6E3EC!important}html.tv .cqcase .ln b{color:#2A2D3A!important}html.tv .cqcase .ln.nb b.x{color:#1F9D55!important}html.tv .cqmo .band{background:#F2559A!important}html.tv .cqmo .band h1{color:#fff!important;text-shadow:0 .3rem 0 #C23A78!important}html.tv .cqmo .strip:before{background:#C23A78!important}html.tv .cqmo .dim{background:rgba(60,24,48,.45)!important}html.tv .cqcc,html.tv .cqsp,html.tv .cqres{background:#fff!important;border-color:#F2559A!important;color:#2A2D3A!important}html.tv .cqtop .pill.gold,html.tv .cqturn{background:#F2559A!important;color:#fff!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('clue-camera-style')) return;
    var st = document.createElement('style');
    st.id = 'clue-camera-style';
    st.textContent =
      'html.tv .cqcase h4,html.tv .cqmap h4{font-size:26px!important}html.tv .cqcase .ln{font-size:23px!important;line-height:1.3!important}html.tv .cqcase .none,html.tv .cqmap .lg{font-size:22px!important}html.tv .cqnext b,html.tv .cqnext{font-size:27px!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('look-cqdice')) return;
    var st = document.createElement('style');
    st.id = 'look-cqdice';
    st.textContent =
      ".cqdice{perspective:60rem;gap:2.2rem!important;min-height:9rem!important;align-items:center}.cqcube3{width:7rem;height:7rem;transform:rotate(var(--tx));filter:drop-shadow(0 .9rem .6rem rgba(42,45,58,.28))}.cqcb{position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:rotateX(-22deg) rotateY(24deg) var(--to)}.cqcube3.roll .cqcb{animation:cqtumble 1.1s cubic-bezier(.2,.75,.3,1) both}.cqcube3.roll+.cqcube3.roll .cqcb{animation-duration:1.25s}@keyframes cqtumble{0%{transform:translateY(-5rem) rotateX(400deg) rotateY(-300deg) rotateZ(90deg)}60%{transform:translateY(.4rem) rotateX(-30deg) rotateY(36deg) var(--to)}80%{transform:translateY(-.5rem) rotateX(-20deg) rotateY(22deg) var(--to)}100%{transform:rotateX(-22deg) rotateY(24deg) var(--to)}}.cqf{position:absolute;inset:0;background:linear-gradient(145deg,#FFFFFF,#F4EFEA);border-radius:1.3rem;box-shadow:inset 0 0 0 .2rem #E9E2DA;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:1rem;backface-visibility:hidden}.cqf i{width:1.35rem;height:1.35rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FF5A7A,#C8102E 70%);align-self:center;justify-self:center}.cqf1{transform:translateZ(3.5rem)}.cqf6{transform:rotateY(180deg) translateZ(3.5rem)}.cqf2{transform:rotateY(90deg) translateZ(3.5rem)}.cqf5{transform:rotateY(-90deg) translateZ(3.5rem)}.cqf3{transform:rotateX(90deg) translateZ(3.5rem)}.cqf4{transform:rotateX(-90deg) translateZ(3.5rem)}.cqcube3.idle{opacity:.7}.cqq3{display:flex;flex-direction:column;gap:1rem;margin:1rem .2rem 1.2rem}.cqq3>div{display:flex;align-items:center;gap:1rem;background:#FFF1F7;border-radius:1.2rem;padding:.9rem 1.1rem;box-shadow:inset 0 0 0 .2rem #FFD0E3}.cqq3 i{display:grid;place-items:center;width:3.6rem;height:3.6rem;border-radius:1rem;background:#F2559A;color:#fff;font:400 2.4rem 'Lavi Display',Fredoka,sans-serif;font-style:normal;box-shadow:0 .3rem 0 #C2337A}.cqq3 b{font:400 2rem 'Lavi Display',Fredoka,sans-serif;color:#2A2D3A}";
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('bdn-clue-css')) return;
    var st = document.createElement('style');
    st.id = 'bdn-clue-css';
    st.textContent = `html.ph .cqmini .clit{fill:#FF4F9A;fill-opacity:.82;stroke:#fff;stroke-width:3;animation:bdnlit .8s ease-in-out infinite alternate}html.ph .cqmini .croom{fill:#FF4F9A;fill-opacity:.28;stroke:#fff;stroke-width:6;animation:bdnroom .8s ease-in-out infinite alternate}@keyframes bdnroom{to{stroke:#FF4F9A;fill-opacity:.5}}
html.ph .cqph .lab{color:#8A3A60!important;text-shadow:none!important}
html.ph .cqph .cqbtn.alt{background:#fff!important;color:#2A2D3A!important;box-shadow:inset 0 0 0 2px #E3C9D6!important}
html.ph .cqph .cqgot{background:#fff!important;border-color:#F2559A!important;color:#2A2D3A!important}html.ph .cqph .cqgot>b{color:#C23A78!important}html.ph .cqph .cqgot>small{color:#6B4A5C!important}
html.ph .cqph .cqgot .cqcard{padding:8px!important;border-radius:14px!important;text-align:center}html.ph .cqph .cqgot .cqcard>*{display:block;margin:2px auto}html.ph .cqph .cqgot .cqcard b{font-size:18px!important}html.ph .cqph .cqgot .cqcard *,html.ph .cqph .cqgot>div *,html.ph .cqph .cqhand>* *,html.ph .cqph .cqshows .cqshow *{color:#2A2D3A!important;text-shadow:none!important}@keyframes bdnlit{to{fill:#FFB3D3;fill-opacity:1}}
html.ph .cqmini .me{width:8%!important;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff)}
html.ph .cqph .cqbtn.pink[data-a=cq-accuse]{background:#fff!important;color:#8A3A60!important;box-shadow:inset 0 0 0 2px #F3B6D0!important;font-size:16px!important;padding:11px!important;margin-top:6px}
html:not(.tv) .cqph .cqbtn[data-a=cq-roll]{font-size:28px!important;padding:26px!important}
html.tv .cqdash:not(:has(.cqpc:nth-child(5))) .cqpc{padding-left:7.9rem!important}
html.tv .cqdash:not(:has(.cqpc:nth-child(5))) .cqpc .face{width:6.6rem!important;height:6.6rem!important}
html.tv .cqdash:not(:has(.cqpc:nth-child(5))) .cqpc .nm{top:7.1rem!important;width:7.1rem!important;font-size:28px!important}
html.tv .cqdash:not(:has(.cqpc:nth-child(4))) .cqpc .sus{font-size:2.2rem!important}
html.tv .cqdash:not(:has(.cqpc:nth-child(4))) .cqpc .cqtag{font-size:25px!important}`;
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})(); /* bdn-clue-css */
