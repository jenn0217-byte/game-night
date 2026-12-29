/* Clue: sticker weapons + apartment suspect props */
const WEAPON_COLORS = {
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
function clueWeaponArt(i, game) {
  const id = game && game.theme === 'apt' ? 10 + i : i,
    P2 = WEAPON_LINES[id] || WEAPON_LINES[2],
    c = WEAPON_COLORS[id] || ['#C9CFD7', '#2A2E36'],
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
/* apartment suspects 1-4: the pawn in its own colour plus a prop (pawn coordinates 40 x 56) */
const SUSPECT_PROPS = {
  1: `<path d="M9.6 15.2a10.4 9.6 0 0 1 20.8 0z" fill="#B07A00" stroke="#000" stroke-opacity=".35" stroke-width=".7"/><rect x="9.2" y="13.2" width="21.6" height="3.8" rx="1.8" fill="#7A5200"/><path d="M12 12.2h16M13 9.6h14" stroke="#E3A800" stroke-width=".9" opacity=".8"/><circle cx="20" cy="5.2" r="3" fill="#FFF3C4" stroke="#7A5200" stroke-width=".7"/>`,
  2: `<ellipse cx="20" cy="9.8" rx="12.6" ry="2.6" fill="#24242A"/><path d="M13 9.8a7 7.2 0 0 1 14 0z" fill="#2E2E35"/><rect x="13" y="7.6" width="14" height="2" fill="#7A1E1E"/><ellipse cx="17" cy="4.6" rx="2.2" ry="1" fill="#fff" opacity=".25"/><circle cx="31.5" cy="37" r="2.6" fill="none" stroke="#C9A23A" stroke-width="1.2"/><path d="M31.5 39.6v6.6M31.5 43.4h2.2M31.5 45.6h1.6" stroke="#C9A23A" stroke-width="1.2" stroke-linecap="round"/>`,
  3: `<path d="M10 26.5q10 5.4 20 0l-.6 4.2q-9.4 4.4-18.8 0z" fill="#E86FA8" stroke="#8A2758" stroke-width=".7"/><path d="M26.5 29.5l2.6 8.4l-3.6.6l-1.4-8" fill="#E86FA8" stroke="#8A2758" stroke-width=".7"/><path d="M13 28.6l1 1.6M17 29.6l.6 1.8M21.6 29.6l-.4 1.8M26 28.6l-.8 1.6" stroke="#fff" stroke-width=".7" opacity=".7"/>
     <ellipse cx="20" cy="8.6" rx="14" ry="3" fill="#E9D28A" stroke="#9A7A2A" stroke-width=".7"/><path d="M12.6 8.6a7.4 6.8 0 0 1 14.8 0z" fill="#F2DE9A" stroke="#9A7A2A" stroke-width=".7"/><rect x="12.6" y="6.4" width="14.8" height="2.2" fill="#1E8C45"/><circle cx="25.6" cy="6.4" r="2.2" fill="#F48FB1" stroke="#8A2758" stroke-width=".5"/><circle cx="25.6" cy="6.4" r=".8" fill="#FFE14A"/>`,
  4: `<path d="M10.6 13.4a9.4 8.4 0 0 1 18.8 0z" fill="#16357A" stroke="#000" stroke-opacity=".35" stroke-width=".7"/><path d="M26 13.6q5.8-.4 8 1.6q-3.6 1.2-8 .2z" fill="#0F2758"/><rect x="10.6" y="12" width="18.8" height="2" fill="#0F2758"/><circle cx="20" cy="5.6" r="1.1" fill="#0F2758"/>
     <rect x="21" y="33.5" width="15" height="11.5" rx="1" fill="#C89A5B" stroke="#6E4A22" stroke-width=".9"/><path d="M21 37.6h15M28.5 33.5v4.1" stroke="#E8D4A8" stroke-width="1.3"/>`,
};
function clueSuspectPawn(i) {
  const p = cluePawn(SUS_COL[i]);
  const pr = SUSPECT_PROPS[i];
  if (!pr) return p;
  return p.replace('<svg class="kq-pawn"', '<svg class="kq-pawn kqapw"').replace(/<\/svg>$/, pr + '</svg>');
}
{
  around(cluePortrait, (next, ...args) => {
    const [, i] = args;
    const r = next(...args);
    if (r || !SUSPECT_PROPS[i]) return r;
    const col = SUS_COL[i];
    return (
      `<rect width="40" height="44" fill="${col}" fill-opacity=".22"/><ellipse cx="20" cy="22" rx="17" ry="20" fill="#FBF6E6" stroke="${col}" stroke-width="2.2"/>` +
      clueSuspectPawn(i).replace(
        '<svg class="kq-pawn kqapw" viewBox="0 0 40 56"',
        '<svg x="5" y="3" width="30" height="42" viewBox="0 0 40 56"',
      )
    );
  });
}
/* the apartment pawns everywhere in the view (pickers, pick sheet, tokens, scene, deal) */

G.clue.viewPawns = function (game) {
  let h = G.clue.viewCase(...arguments);
  attempt(() => {
    if (game && game.theme === 'apt' && typeof h === 'string') {
      for (const i of [1, 2, 3, 4]) {
        const a = cluePawn(SUS_COL[i]);
        if (h.indexOf(a) >= 0) h = h.split(a).join(clueSuspectPawn(i));
      }
    }
  });
  return h;
};
