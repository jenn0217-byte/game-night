/* weapon miniatures: polished silver strokes with a dark edge and a bright glint */
const WEAPON_LINES = {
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
Object.assign(WEAPON_LINES, {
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
const weaponGlyph = (i, game) => clueWeaponArt(i, game);
/* a glossy pawn, side view, for cards, pickers and avatars */
function cluePawn(col) {
  const o = 'stroke="#000" stroke-opacity=".32" stroke-width=".8"';
  return `<svg class="kq-pawn" viewBox="0 0 40 56" aria-hidden="true"><ellipse cx="20" cy="51.5" rx="15" ry="3.6" fill="#000" opacity=".22"/><path d="M5.5 49c0-4.4 3.4-6.6 7.6-7.4L16 28.6h8l2.9 13c4.2.8 7.6 3 7.6 7.4c0 1.8-6 3-14.5 3S5.5 50.8 5.5 49z" fill="${col}" ${o}/><path d="M8 48.4c.4-3.2 3-4.6 6-5.2l3-14.4h2.2l-2.4 19.8z" fill="#fff" opacity=".28"/><path d="M5.5 49c0 1.8 6 3 14.5 3s14.5-1.2 14.5-3c-3 1.1-8.4 1.6-14.5 1.6S8.5 50.1 5.5 49z" fill="#000" opacity=".22"/><ellipse cx="20" cy="28.4" rx="9.4" ry="3" fill="${col}" ${o}/><circle cx="20" cy="16.4" r="10" fill="${col}" ${o}/><path d="M28.6 21.4a10 10 0 0 1-17.2 0a12 12 0 0 0 17.2 0z" fill="#000" opacity=".16"/><ellipse cx="15.8" cy="11.8" rx="3.4" ry="4.6" fill="#fff" opacity=".55" transform="rotate(-24 15.8 11.8)"/><circle cx="25" cy="10" r="1.2" fill="#fff" opacity=".5"/></svg>`;
}
const ROOM_KINDS = {
  manor: ['desk', 'hall', 'lounge', 'library', 'dining', 'billiard', 'plants', 'ballroom', 'kitchen'],
  apt: ['a_office', 'a_living', 'a_balcony', 'a_closet', 'a_kitchen', 'a_lavi', 'a_bath', 'a_gothic', 'a_retro'],
};
const roomKindOf = (game, i) => (ROOM_KINDS[game && game.theme] || ROOM_KINDS.manor)[i];
const f1 = v => +(+v).toFixed(1);
/*
 * saved-state fix: the store merges nested objects, so an object we mean to replace (a move, an
 * offer, an event card) keeps old keys unless they are cleared. replaceFields sets every old key that the new
 * object leaves out to null, recursively.
 */
function replaceFields(game, patch, keys) {
  const fill = (o, n) => {
    if (!o || !n || typeof o !== 'object' || typeof n !== 'object' || Array.isArray(o) || Array.isArray(n)) return;
    Object.keys(o).forEach(k => {
      if (!(k in n)) n[k] = null;
      else fill(o[k], n[k]);
    });
  };
  (keys || []).forEach(k => {
    if (patch && k in patch) fill(game && game[k], patch[k]);
  });
  return patch;
}
/* board art: a mansion floor plan with a floor and furniture per room, walls, doorways, yellow hallway tiles */
const CLUE_FLOOR = {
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
// Our Apartment room pictures
Object.assign(window.GameArt || (window.GameArt = {}), {
  cs_lavi: 'gi/349e7e0a3a021f.webp?v=1',
  cr_a_office: 'gi/35e1407d029422.webp?v=1',
  cr_a_living: 'gi/f5e223948df2b6.webp?v=1',
  cr_a_balcony: 'gi/037369ef31c730.webp?v=1',
  cr_a_closet: 'gi/6383d19444b7ec.webp?v=1',
  cr_a_kitchen: 'gi/271f75d22b46f6.webp?v=1',
  cr_a_lavi: 'gi/4e617105a9b17e.webp?v=1',
  cr_a_bath: 'gi/a56afc82f0f68a.webp?v=1',
  cr_a_gothic: 'gi/a23312c18bffbc.webp?v=1',
  cr_a_retro: 'gi/39f9a5be8af7b7.webp?v=1',
});
const clueFloor = k => CLUE_FLOOR[k] || CLUE_FLOOR.hall;
function clueDefs() {
  let d = '';
  for (const [k, [a, b, t]] of Object.entries(CLUE_FLOOR)) {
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
const clueShadow = (x, y, w, h, r) =>
  `<rect x="${f1(x + 1)}" y="${f1(y + 1.6)}" width="${f1(w)}" height="${f1(h)}" rx="${r || 1}" fill="#000" opacity=".22"/>`;
/* furniture: drawn inside a room of size w x h; the top 12 units hold the name plaque */
function clueFurniture(kind, w, h) {
  const cx = w / 2,
    top = 13,
    mid = top + (h - top) / 2;
  const chair = (x, y, c) =>
    `<rect x="${f1(x - 2.4)}" y="${f1(y - 2.4)}" width="4.8" height="4.8" rx="1.2" fill="${c || '#5A3A22'}"/><rect x="${f1(x - 2.4)}" y="${f1(y - 2.4)}" width="4.8" height="1.4" rx=".6" fill="#000" opacity=".2"/>`;
  const plant = (x, y, s) =>
    `<circle cx="${f1(x + 0.6)}" cy="${f1(y + 1)}" r="${f1(4.4 * s)}" fill="#000" opacity=".2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(4.2 * s)}" fill="#2E8B4A"/><circle cx="${f1(x - 1.4 * s)}" cy="${f1(y - 1.2 * s)}" r="${f1(2.4 * s)}" fill="#46A85E"/><circle cx="${f1(x + 1.6 * s)}" cy="${f1(y + 0.4 * s)}" r="${f1(1.8 * s)}" fill="#5BBE6F"/>`;
  switch (kind) {
    case 'desk':
      return `<ellipse cx="${f1(cx)}" cy="${f1(mid + 3)}" rx="${f1(w * 0.32)}" ry="9" fill="#7E2F2F" opacity=".75"/>${clueShadow(cx - 15, mid - 6, 30, 11, 1.5)}<rect x="${f1(cx - 15)}" y="${f1(mid - 6)}" width="30" height="11" rx="1.5" fill="#4A2A14"/><rect x="${f1(cx - 13.5)}" y="${f1(mid - 4.6)}" width="27" height="8" rx="1" fill="#5E3A1E"/><rect x="${f1(cx - 9)}" y="${f1(mid - 3.4)}" width="7" height="5" fill="#F4ECD8"/><circle cx="${f1(cx + 8)}" cy="${f1(mid - 1.6)}" r="2.2" fill="#F7D24A"/><circle cx="${f1(cx + 8)}" cy="${f1(mid - 1.6)}" r="6" fill="url(#kq-glow)"/>${chair(cx, mid + 8.5, '#2E1A0C')}<rect x="3" y="${top}" width="4" height="${f1(h - top - 4)}" fill="#3A2210"/>${[0, 1, 2, 3, 4].map(i => `<rect x="3.4" y="${f1(top + 2 + i * 4.6)}" width="3.2" height="3.6" fill="${['#B23A3A', '#2F6FB0', '#C9A23A', '#3C8A4E', '#7A4A9A'][i]}"/>`).join('')}`;
    case 'hall':
      return `<rect x="${f1(cx - 8)}" y="${top - 1}" width="16" height="${f1(h - top - 2)}" fill="#A8232B"/><rect x="${f1(cx - 6.4)}" y="${top}" width="12.8" height="${f1(h - top - 4)}" fill="none" stroke="#E2B84A" stroke-width=".8"/>${[0.3, 0.7].map(a => `<circle cx="${f1(w * a - (a < 0.5 ? 6 : -6))}" cy="${f1(top + 8)}" r="3.4" fill="#000" opacity=".2"/><circle cx="${f1(w * a - (a < 0.5 ? 6 : -6))}" cy="${f1(top + 7.4)}" r="3.2" fill="#D9D3C4"/><circle cx="${f1(w * a - (a < 0.5 ? 6 : -6) - 0.8)}" cy="${f1(top + 6.6)}" r="1.2" fill="#fff" opacity=".7"/>`).join('')}<rect x="${f1(w - 11)}" y="${f1(h - 22)}" width="6" height="14" rx="1" fill="#5A3416"/><circle cx="${f1(w - 8)}" cy="${f1(h - 18)}" r="2" fill="#F4ECD8" stroke="#C9A23A" stroke-width=".5"/>`;
    case 'lounge':
      return `<rect x="${f1(cx - 9)}" y="${top - 1}" width="18" height="5" fill="#3A2420"/><rect x="${f1(cx - 6)}" y="${top}" width="12" height="3.4" fill="#F28A2E"/><rect x="${f1(cx - 4)}" y="${top + 0.6}" width="8" height="2" fill="#FFD24A"/><ellipse cx="${f1(cx)}" cy="${f1(mid + 4)}" rx="${f1(w * 0.36)}" ry="${f1((h - top) * 0.3)}" fill="#C9A86A" opacity=".55"/>${clueShadow(cx - 20, mid + 7, 40, 7, 2)}<rect x="${f1(cx - 20)}" y="${f1(mid + 7)}" width="40" height="7" rx="2.4" fill="#4A6E8C"/><rect x="${f1(cx - 20)}" y="${f1(mid + 7)}" width="40" height="2.4" rx="1.2" fill="#3A5872"/>${clueShadow(cx - 7, mid - 2, 14, 6, 1.2)}<rect x="${f1(cx - 7)}" y="${f1(mid - 2)}" width="14" height="6" rx="1.2" fill="#6B4220"/><circle cx="${f1(w - 9)}" cy="${f1(mid)}" r="4.6" fill="#4A6E8C"/>${plant(7, mid + 12, 0.8)}`;
    case 'library':
      return `${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${f1(4 + i * ((w - 8) / 8))}" y="${top}" width="${f1((w - 8) / 8 - 0.6)}" height="5" fill="${['#8E2B2B', '#2F5E8C', '#C9A23A', '#3C7A4E', '#6B3A7A', '#B05A2A', '#2F6F6F', '#8C7A3A'][i]}"/>`).join('')}<rect x="3" y="${top + 5}" width="${w - 6}" height="1.2" fill="#3A2210"/>${clueShadow(cx - 12, mid, 24, 9, 1.5)}<rect x="${f1(cx - 12)}" y="${f1(mid)}" width="24" height="9" rx="1.5" fill="#4E2E14"/><rect x="${f1(cx - 5)}" y="${f1(mid + 2)}" width="6" height="4" fill="#F4ECD8"/>${chair(cx - 7, mid + 12, '#7A2424')}${chair(cx + 7, mid + 12, '#7A2424')}<circle cx="${f1(w - 8)}" cy="${f1(h - 9)}" r="3.6" fill="#2F6FB0"/><path d="M${f1(w - 11.6)} ${f1(h - 9)}H${f1(w - 4.4)}M${f1(w - 8)} ${f1(h - 12.6)}V${f1(h - 5.4)}" stroke="#7FC27A" stroke-width=".8"/>`;
    case 'dining':
      return `<rect x="${f1(cx - w * 0.34)}" y="${f1(mid - 11)}" width="${f1(w * 0.68)}" height="22" rx="2" fill="#C9A86A" opacity=".45"/>${clueShadow(cx - w * 0.28, mid - 5, w * 0.56, 10, 2)}<rect x="${f1(cx - w * 0.28)}" y="${f1(mid - 5)}" width="${f1(w * 0.56)}" height="10" rx="2" fill="#F4ECD8"/><rect x="${f1(cx - w * 0.28)}" y="${f1(mid - 5)}" width="${f1(w * 0.56)}" height="10" rx="2" fill="none" stroke="#C9A23A" stroke-width=".6"/>${[-0.2, -0.07, 0.07, 0.2].map(a => `<circle cx="${f1(cx + w * a)}" cy="${f1(mid - 2.4)}" r="1.6" fill="#fff" stroke="#C9C2B0" stroke-width=".4"/><circle cx="${f1(cx + w * a)}" cy="${f1(mid + 2.4)}" r="1.6" fill="#fff" stroke="#C9C2B0" stroke-width=".4"/>${chair(cx + w * a, mid - 8)}${chair(cx + w * a, mid + 8)}`).join('')}<circle cx="${f1(cx)}" cy="${f1(mid)}" r="1.4" fill="#E2B84A"/><circle cx="${f1(cx)}" cy="${f1(mid)}" r="7" fill="url(#kq-glow)"/>`;
    case 'billiard':
      return `${clueShadow(cx - 16, mid - 9, 32, 18, 2.5)}<rect x="${f1(cx - 16)}" y="${f1(mid - 9)}" width="32" height="18" rx="2.5" fill="#5A3416"/><rect x="${f1(cx - 13.6)}" y="${f1(mid - 6.6)}" width="27.2" height="13.2" rx="1" fill="#1F8A4C"/><rect x="${f1(cx - 13.6)}" y="${f1(mid - 6.6)}" width="27.2" height="13.2" rx="1" fill="url(#kq-glow)"/>${[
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
        )}${clueShadow(6, h - 20, 16, 14, 2)}<path d="M6 ${f1(h - 20)}h12c4 0 6 3 6 7s-3 7-7 7h-11z" fill="#141416"/><rect x="6" y="${f1(h - 20)}" width="12" height="2.6" fill="#F4F4F4"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${f1(7 + i * 1.9)}" y="${f1(h - 20)}" width=".8" height="1.6" fill="#141416"/>`).join('')}<circle cx="${f1(15)}" cy="${f1(h - 9)}" r="1.6" fill="#333"/>`;
    case 'kitchen':
      return `<rect x="2" y="${top}" width="${w - 4}" height="6" fill="#B8BCC4"/><rect x="2" y="${top + 5}" width="${w - 4}" height="1.2" fill="#8A8E96"/>${[0.22, 0.34].map(a => `<circle cx="${f1(w * a)}" cy="${top + 3}" r="1.8" fill="#2E2E33"/><circle cx="${f1(w * a)}" cy="${top + 3}" r=".9" fill="#E84A2E"/>`).join('')}<rect x="${f1(w * 0.55)}" y="${top + 1}" width="9" height="4" rx="1" fill="#DDE6EE" stroke="#8A8E96" stroke-width=".4"/><rect x="${w - 8}" y="${top + 8}" width="6" height="10" rx="1" fill="#E8ECF0" stroke="#A8ACB4" stroke-width=".4"/>${clueShadow(cx - 11, mid + 1, 22, 10, 1.5)}<rect x="${f1(cx - 11)}" y="${f1(mid + 1)}" width="22" height="10" rx="1.5" fill="#B5753A"/><rect x="${f1(cx - 11)}" y="${f1(mid + 1)}" width="22" height="2" rx="1" fill="#8E5A2A"/><circle cx="${f1(cx - 4)}" cy="${f1(mid + 6)}" r="2" fill="#E5322B"/><circle cx="${f1(cx + 4)}" cy="${f1(mid + 6)}" r="2" fill="#F7C531"/>`;
    case 'closet':
      return `<rect x="4" y="${top + 2}" width="${w - 8}" height="1" fill="#555"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${f1(6 + (i * (w - 12)) / 7)}" y="${top + 3}" width="${f1((w - 12) / 7 - 1)}" height="11" rx="1" fill="${['#E5322B', '#1E7FE0', '#F5C400', '#2DB34A', '#8A4FD0', '#F06FA8', '#333'][i]}"/>`).join('')}${[0, 1, 2].map(i => `<rect x="${f1(cx - 12 + i * 9)}" y="${f1(h - 8)}" width="6" height="4" rx="1" fill="#6B4220"/>`).join('')}`;
    case 'laundry':
      return `${[cx - 10, cx + 2].map(x => `${clueShadow(x, mid - 6, 10, 11, 1)}<rect x="${f1(x)}" y="${f1(mid - 6)}" width="10" height="11" rx="1" fill="#F4F6F8" stroke="#A8B4BC" stroke-width=".5"/><circle cx="${f1(x + 5)}" cy="${f1(mid)}" r="3.4" fill="#5FB7E8" stroke="#8A969E" stroke-width=".6"/>`).join('')}<rect x="${f1(cx - 6)}" y="${f1(h - 8)}" width="12" height="5" rx="1.4" fill="#C9A86A"/>`;
    case 'bath':
      return `${clueShadow(4, mid - 7, 22, 13, 6)}<rect x="4" y="${f1(mid - 7)}" width="22" height="13" rx="6" fill="#fff" stroke="#A8B4BC" stroke-width=".5"/><rect x="6.5" y="${f1(mid - 4.5)}" width="17" height="8" rx="4" fill="#9FD8F0"/><rect x="${w - 12}" y="${top + 2}" width="8" height="6" rx="2" fill="#fff" stroke="#A8B4BC" stroke-width=".5"/><circle cx="${w - 8}" cy="${top + 5}" r="1.6" fill="#9FD8F0"/>`;
    case 'bed':
      return `${clueShadow(cx - 11, mid - 9, 22, 22, 2)}<rect x="${f1(cx - 11)}" y="${f1(mid - 9)}" width="22" height="22" rx="2" fill="#F4F0FA"/><rect x="${f1(cx - 11)}" y="${f1(mid - 1)}" width="22" height="14" rx="2" fill="#8E6FC2"/><rect x="${f1(cx - 9)}" y="${f1(mid - 7)}" width="8" height="5" rx="1.6" fill="#fff"/><rect x="${f1(cx + 1)}" y="${f1(mid - 7)}" width="8" height="5" rx="1.6" fill="#fff"/>${[cx - 16, cx + 12].map(x => `<rect x="${f1(x)}" y="${f1(mid - 8)}" width="4" height="4" rx=".6" fill="#6B4220"/>`).join('')}`;
  }
  return '';
}
let CLUE_ART = {};
function clueArt(...args) {
  return throughSteps(clueArt, plainClueArt, args);
}
function plainClueArt(game) {
  const theme = game.theme || 'manor',
    SY = clueStretchNow(),
    ISY = (1 / SY).toFixed(4),
    key = 'v4:' + theme + ':' + SY + ':' + game.cats.r.join('|');
  if (!CLUE_ART[key] && Object.keys(CLUE_ART).length > 3) CLUE_ART = {};
  if (CLUE_ART[key]) return CLUE_ART[key];
  const W = BOARD_COLUMNS * CELL_UNIT + BOARD_PADDING * 2,
    H = BOARD_ROWS * CELL_UNIT + BOARD_PADDING * 2;
  let cells = '',
    rooms = '',
    mats = '',
    walls = '';
  /* hallway: warm yellow tiles with a thin grout line, start squares in each suspect's colour */
  for (let r = 0; r < BOARD_ROWS; r++)
    for (let c = 0; c < BOARD_COLUMNS; c++) {
      if (!HALL[r * BOARD_COLUMNS + c]) continue;
      const id = 'x' + r + '_' + c,
        x = BOARD_PADDING + c * CELL_UNIT,
        y = BOARD_PADDING + r * CELL_UNIT,
        si = SUS_START.indexOf(id);
      cells +=
        `<rect x="${x + 0.35}" y="${y + 0.35}" width="${CELL_UNIT - 0.7}" height="${CELL_UNIT - 0.7}" fill="${si >= 0 ? SUS_COL[si] : (r + c) % 2 ? '#F2CF6E' : '#EEC862'}"/>` +
        (si >= 0
          ? `<ellipse cx="${x + CELL_UNIT / 2}" cy="${y + CELL_UNIT / 2}" rx="2.6" ry="${f1(2.6 / SY)}" fill="#fff" opacity=".55"/>`
          : '');
    }
  ROOMS.forEach((room, i) => {
    const x = BOARD_PADDING + room.c * CELL_UNIT,
      y = BOARD_PADDING + room.r * CELL_UNIT,
      w = room.w * CELL_UNIT,
      h = room.h * CELL_UNIT,
      cardKind = roomKindOf(game, i);

    rooms +=
      `<g transform="translate(${x},${y})">` +
      ((window.GameArt || {})['cr_' + cardKind]
        ? `<rect width="${w}" height="${h}" fill="#3A2416"/><g transform="translate(0,-3) scale(1,${ISY})"><image href="${GameArt['cr_' + cardKind]}" x="-3" y="0" width="${w + 6}" height="${f1((h + 6) * SY)}" preserveAspectRatio="xMidYMid slice"/></g>`
        : `<rect width="${w}" height="${h}" fill="url(#kqp-${cardKind})"/><rect width="${w}" height="${h}" fill="url(#kq-wall)"/>${clueFurniture(cardKind, w, h)}`);
    if (PASSAGE[i] != null) {
      const px = room.c === 0 ? 2 : w - 14,
        py = h - 12;
      rooms += `<g transform="translate(${px},${py})"><rect width="12" height="10" rx="1" fill="#2A1A10"/>${[0, 1, 2, 3].map(s => `<rect x="${1 + s * 0.6}" y="${1.4 + s * 2}" width="${f1(10 - s * 1.2)}" height="1.4" fill="#C9A86A" opacity="${(1 - s * 0.2).toFixed(2)}"/>`).join('')}</g>`;
    }
    {
      const Q = cluePlaque(game, i);
      rooms += `<g class="kqplq" data-r="${i}" data-box="${w},${h}" transform="translate(${f1(w / 2)},${Q.y0}) scale(1,${ISY})"><rect x="${f1(-Q.pw / 2)}" y="0" width="${f1(Q.pw)}" height="${f1(Q.ph)}" rx="2" fill="#140E0A" opacity=".9"/><rect x="${f1(-Q.pw / 2 + 0.7)}" y=".7" width="${f1(Q.pw - 1.4)}" height="${f1(Q.ph - 1.4)}" rx="1.5" fill="none" stroke="#E2B84A" stroke-width=".6"/>${Q.ln.map((t, k) => `<text y="${f1(Q.pad + Q.lh * k + Q.fs * 0.8)}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${f1(Q.fs)}"${Q.tl(t) ? ` textLength="${Q.tl(t)}" lengthAdjust="spacingAndGlyphs"` : ''} fill="#FFF1C4">${t}</text>`).join('')}</g></g>`;
    }
    walls += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2A1A10" stroke-width="2.2"/>`;
    room.doors.forEach(([r, c]) => {
      const side = r < room.r ? 't' : r >= room.r + room.h ? 'b' : c < room.c ? 'l' : 'r';
      const dx = BOARD_PADDING + c * CELL_UNIT,
        dy = BOARD_PADDING + r * CELL_UNIT;
      const [gx, gy, gw, gh] =
        side === 't'
          ? [dx + 1.4, dy + CELL_UNIT - 1.4, CELL_UNIT - 2.8, 2.8]
          : side === 'b'
            ? [dx + 1.4, dy - 1.4, CELL_UNIT - 2.8, 2.8]
            : side === 'l'
              ? [dx + CELL_UNIT - 1.4, dy + 1.4, 2.8, CELL_UNIT - 2.8]
              : [dx - 1.4, dy + 1.4, 2.8, CELL_UNIT - 2.8];
      walls += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${clueFloor(cardKind)[0]}"/>`;
      mats += `<rect x="${dx + 1.6}" y="${dy + 1.6}" width="${CELL_UNIT - 3.2}" height="${CELL_UNIT - 3.2}" rx="1" fill="#8C3A2A" opacity=".85"/><rect x="${dx + 2.6}" y="${dy + 2.6}" width="${CELL_UNIT - 5.2}" height="${CELL_UNIT - 5.2}" rx=".6" fill="none" stroke="#E2B84A" stroke-width=".4"/>`;
    });
  });
  const C = CENTER,
    cx = BOARD_PADDING + C.c * CELL_UNIT,
    cy = BOARD_PADDING + C.r * CELL_UNIT,
    cw = C.w * CELL_UNIT,
    ch = C.h * CELL_UNIT;
  const center = `<g transform="translate(${cx},${cy})"><rect width="${cw}" height="${ch}" fill="#3A2416"/>${[0, 1, 2, 3, 4, 5].map(s => `<rect x="${f1(3 + s * 1.6)}" y="${f1(3 + s * 1.6)}" width="${f1(cw - 6 - s * 3.2)}" height="${f1(ch - 6 - s * 3.2)}" fill="none" stroke="#5A3A22" stroke-width="1" opacity="${(0.9 - s * 0.1).toFixed(2)}"/>`).join('')}
    <g transform="translate(${cw / 2},${ch / 2 - 2}) scale(1,${ISY})">${clueShadow(-13, -9, 26, 18, 1.4)}<rect x="-13" y="-9" width="26" height="18" rx="1.4" fill="#E9D9A8"/><path d="M-13-9L0 2L13-9" fill="#D9C68E" stroke="#B8A26A" stroke-width=".6"/><circle cx="0" cy="2" r="3.2" fill="#A8232B"/><text y="3.4" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="3.6" fill="#F4E3B0">?</text></g>
    <text transform="translate(${cw / 2},${ch - 7}) scale(1,${ISY})" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="9" fill="#E2B84A" letter-spacing="1.4">CLUE</text></g>`;
  CLUE_ART[key] =
    `${clueDefs()}<rect width="${W}" height="${H}" rx="6" fill="#1F3D2E"/><rect x="${BOARD_PADDING - 2}" y="${BOARD_PADDING - 2}" width="${W - BOARD_PADDING * 2 + 4}" height="${H - BOARD_PADDING * 2 + 4}" rx="2" fill="#2A1A10"/>${cells}${mats}${rooms}${walls}${center}`;
  return CLUE_ART[key];
}
/* flat texture for card pictures (no shared ids, so cards render anywhere) */
function clueFloorTexture(cardKind, w, h) {
  const [, b, t] = clueFloor(cardKind);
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
function clueRoomPicture(game, i) {
  const R = ROOMS[i],
    w = R.w * CELL_UNIT,
    h = R.h * CELL_UNIT,
    cardKind = roomKindOf(game, i);
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" class="kq-rpic" aria-hidden="true">${(window.GameArt || {})['cr_' + cardKind] ? `<image href="${GameArt['cr_' + cardKind]}" x="-2" y="-2" width="${w + 4}" height="${h + 4}" preserveAspectRatio="xMidYMid slice"/>` : `<rect width="${w}" height="${h}" fill="${clueFloor(cardKind)[0]}"/>${clueFloorTexture(cardKind, w, h)}<rect width="${w}" height="${h}" fill="url(#kq-wall)"/>${clueFurniture(cardKind, w, h)}`}</svg>`;
}
