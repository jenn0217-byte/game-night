/* Wizard school on the board: each player on a broom, with the pets behind */
/* seen from the side, flying to the right: the stick, the twigs, a cloak in the color of the school house and the player's face */
function lifeBroomSvg(seat, player) {
  const house = lifeSchoolHouse(player),
    cloak = house ? house[1] : '#6B6470';
  return `<svg viewBox="-24 -32 48 46" class="lpcarsvg" aria-hidden="true">
<path fill="#B98A46" d="M-9 3Q-15-1-22-1Q-20 2-23 4Q-20 6-22 10Q-14 9-9 6Z"/><path fill="none" stroke="#8A5F2A" stroke-width=".7" stroke-linecap="round" d="M-10 4L-20 1M-10 4.500H-21M-10 5L-20 8"/>
<path fill="none" stroke="#5E3B1E" stroke-width="2.700" stroke-linecap="round" d="M-11 4.500Q3 5.500 20 1.500"/><path fill="none" stroke="#9A6A3A" stroke-width="1.100" stroke-linecap="round" d="M-8 4Q4 4.600 19 1"/><rect x="-11.500" y="2.200" width="3" height="4.800" rx="1.200" fill="#C9973F"/>
<path fill="#3A3644" d="M0 3.500Q5 3 5.500 6.500L5 11H8.500Q9 13.500 6.500 13.500H2.500L2 7Z"/>
<path fill="${cloak}" d="M1-13Q-6-11-9-5Q-12-1-16 1Q-9 4-4 4.600H5.500Q7-4 4.500-12Z"/><path fill="#000" opacity=".16" d="M1-13Q-6-11-9-5Q-12-1-16 1Q-9 4-4 4.600Q-3-5 1-13Z"/>
<path fill="none" stroke="${cloak}" stroke-width="3.400" stroke-linecap="round" d="M3-8Q7-5 10 0"/><circle cx="10.500" cy="1" r="1.900" fill="#F0C39C"/><path fill="none" stroke="#E6B94F" stroke-width="1.300" stroke-linecap="round" d="M-1.500-12.500Q2-10.500 5.500-12"/>
${CH.mini(seat).replace('<svg ', '<svg x="-8" y="-31" width="21" height="21" ')}</svg>`;
}
/* the six pets from the side, each about 24 wide and looking to the right */
const LIFE_PET_DRAWINGS = [
  '<path fill="#8A6239" d="M2 8Q3 2 11 3L21 2Q23 9 19 15Q14 20 7 17Q1 14 2 8Z"/><path fill="#6A4828" d="M2 8Q-3 12-3 16Q5 18 10 14Q12 9 6 7Z"/><path fill="#EBD4AC" d="M11 11Q16 8 20 11Q18 17 12 17Z"/><circle cx="17" cy="7" r="3.200" fill="#FBF1DC"/><circle cx="17.600" cy="7" r="1.600" fill="#231A12"/><path fill="#E0982E" d="M20 7.500l3.600 1.600-3.400 1.600z"/><path fill="none" stroke="#E0982E" stroke-width="1.500" stroke-linecap="round" d="M9 17.500v2M13 17.500v2"/>',
  '<path fill="none" stroke="#565B66" stroke-width="2.600" stroke-linecap="round" d="M3 12Q-3 9-1 3"/><path fill="#565B66" d="M2 11Q3 7 9 7.500H15V3l3 2h2l3-2v7q0 3-4 3v6h-2.400v-4H7v4H4.500v-5Q2 14 2 11Z"/><path fill="#F1E6D2" d="M18 10q3-1 4.500.5-.5 2.500-3 2.500-1.500-1-1.500-3z"/><circle cx="20" cy="7.500" r="1" fill="#F0C64A"/><path fill="#F1E6D2" d="M4.500 17h2.600v2H4.500zM16.600 17H19v2h-2.400z"/>',
  '<path fill="#6F9A45" d="M1 17Q1 8 10 8Q13 3 17 6Q23 7 22 12Q21 17 16 17Z"/><path fill="#567B33" d="M1 17Q0 11 6 11Q11 12 9 18H1Z"/><path fill="#D9DFA0" d="M13 12Q18 14 22 11Q21 17 15 17Z"/><circle cx="16.500" cy="6.500" r="2.700" fill="#F3E8B8"/><circle cx="17.200" cy="6.500" r="1.300" fill="#231A12"/><path fill="#567B33" d="M13 17h7l1.500 2H12z"/>',
  '<path fill="#C86A30" d="M4 12Q-4 13-5 6Q-1 4 3 8Z"/><path fill="#FBF1E1" d="M-5 6Q-5 9-3 11L-1.500 6.500Z"/><path fill="#DC7B3A" d="M3 9Q7 7 14 8L15 2l3 3h2L23 2v7l3 2-4 3h-3v5h-2.400v-4H7.500v4H5v-5Q2 13 3 9Z"/><path fill="#FBF1E1" d="M19 11l7 0-4 3h-3z"/><circle cx="21" cy="8" r="1" fill="#231A12"/><circle cx="25.800" cy="11" r="1" fill="#231A12"/><path fill="#4A2A1A" d="M5 16.500h2.500V19H5zM16.600 16.500H19V19h-2.400z"/>',
  '<g class="pet-wings"><path fill="#6B5A80" d="M9 9Q5 0-4 1Q-1 5-3 10Q1 8 3 12Q6 10 9 12ZM13 9Q17 0 26 1Q23 5 25 10Q21 8 19 12Q16 10 13 12Z"/></g><path fill="#473A58" d="M7 5l2 2h4l2-2 1 7q0 6-5 6t-5-6z"/><circle cx="9.400" cy="10" r="1.100" fill="#F0C64A"/><circle cx="12.800" cy="10" r="1.100" fill="#F0C64A"/><path fill="#fff" d="M9.600 13.500h1l-.5 1.500zM11.600 13.500h1l-.5 1.500z"/>',
  '<path fill="none" stroke="#4F7F48" stroke-width="3" stroke-linecap="round" d="M4 13Q-2 15-4 10"/><path fill="#D9A441" d="M-6 10l3-3 1 4z"/><g class="pet-wings"><path fill="#2F5E3E" d="M10 9Q6-3-2-2Q1 2 0 6Q4 5 5 10Z"/></g><path fill="#5E9454" d="M3 12Q5 7 12 8Q14 3 19 3Q25 3 25 8Q25 11 20 11Q19 16 15 16v3h-3v-3H8v3H5v-4Q2 15 3 12Z"/><path fill="#E6D9A0" d="M8 15Q14 15 17 11Q18 15 14 16H8z"/><path fill="#D9A441" d="M17 3l0-3 3 2.600zM10 8l1-2.500 2 2z"/><circle cx="20.500" cy="6" r="1.100" fill="#231A12"/>',
];
const lifePets = (seat, player) =>
  (player.pets || [])
    .map(
      (pet, k) =>
        `<div class="school-pet ${seat}" data-k="${k}"><svg viewBox="-7 -3 34 24" aria-hidden="true">${LIFE_PET_DRAWINGS[pet]}</svg></div>`,
    )
    .join('');
/* where a broom has just been: its pets come along the same way */
const LIFE_TRAILS = {};
const LIFE_PET_GAP = 19;
function lifePetsFollow(seat, x, y) {
  let trail = LIFE_TRAILS[seat] || [];
  const last = trail[trail.length - 1];
  if (!last || Math.hypot(last[0] - x, last[1] - y) > 70) {
    /* the road behind this place, when nobody has seen the broom come */
    const at = LIFE_POS.reduce(
      (best, place, i) => {
        const far = Math.hypot(place[0] - x, place[1] - y);
        return far < best[1] ? [i, far] : best;
      },
      [0, 1e9],
    )[0];
    trail = [at - 5, at - 4, at - 3, at - 2, at - 1].filter(i => i >= 0).map(i => [LIFE_POS[i][0], LIFE_POS[i][1]]);
    if (!trail.length) trail = [[x - 90, y + 8]];
    trail.push([x, y]);
  } else if (Math.hypot(last[0] - x, last[1] - y) > 2) trail.push([x, y]);
  while (trail.length > 160) trail.shift();
  LIFE_TRAILS[seat] = trail;
  document.querySelectorAll(`#view .school-pet.${seat}`).forEach(element => {
    let left = 24 + LIFE_PET_GAP * +element.dataset.k,
      from = [x, y],
      to = from;
    for (let i = trail.length - 1; i >= 0; i--) {
      const far = Math.hypot(trail[i][0] - from[0], trail[i][1] - from[1]);
      to = trail[i];
      if (far >= left) {
        to = [from[0] + ((to[0] - from[0]) * left) / far, from[1] + ((to[1] - from[1]) * left) / far];
        break;
      }
      left -= far;
      from = to;
    }
    const looksLeft = from[0] - to[0] < -1;
    element.style.transform = `translate(${to[0].toFixed(1)}px,${to[1].toFixed(1)}px) translate(-50%,-70%)${looksLeft ? ' scaleX(-1)' : ''}`;
  });
}
/* the broom stays upright: it turns to the left or the right and leans a little where the road goes up or down */
function lifeSetBroom(element, seat, x, y, a) {
  const goesLeft = Math.cos(a) < -0.15 || (Math.cos(a) < 0.15 && element.dataset.left === '1');
  element.dataset.left = goesLeft ? '1' : '';
  const lean = Math.max(-0.5, Math.min(0.5, Math.sin(a) * 0.45));
  element.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-74%)${goesLeft ? ' scaleX(-1)' : ''} rotate(${((lean * 180) / Math.PI).toFixed(1)}deg)`;
  lifePetsFollow(seat, x, y);
}
/* a cloth banner on a wooden post, with the name of the stop */
function lifeBanner(words) {
  const wide = Math.max(34, words.length * 4.2 + 8);
  return `<ellipse cx="1.500" cy="1" rx="7" ry="2.200" fill="#2C3A1E" opacity=".35"/><path d="M-1.200 0V-37H1.200V0Z" fill="#6B4A2B"/><circle cy="-38.500" r="2.200" fill="#D9A441"/><path d="M${-wide / 2 - 2}-34.500H${wide / 2 + 2}" stroke="#6B4A2B" stroke-width="2" stroke-linecap="round"/><path d="M${-wide / 2}-34H${wide / 2}V-17L0-11L${-wide / 2}-17Z" fill="#9A3530"/><path d="M${-wide / 2 + 1.8}-32.500H${wide / 2 - 1.8}V-18.200L0-13L${-wide / 2 + 1.8}-18.200Z" fill="none" stroke="#E3B85C" stroke-width=".9"/><text y="-21.500" text-anchor="middle" font-size="5.600" font-weight="900" fill="#FFF3D6" font-family="Lavi Text,sans-serif" letter-spacing=".3">${words}</text>`;
}
