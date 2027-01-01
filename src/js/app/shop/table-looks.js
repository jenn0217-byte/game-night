/*
 * Two-phone games built from page elements: bought card backs and Word Search markers are handed to the page's own
 * styles (css/games/shop-looks.css) before the game is drawn. Your cards lie on your table, the other player's hand
 * shows the back that they picked.
 */
const CARD_GAMES = new Set(['fish', 'gin', 'memory']);
const root = document.documentElement;
function cardLooks(on) {
  for (const [name, seat] of [
    ['mine', meId()],
    ['theirs', meId() === 'p1' ? 'p2' : 'p1'],
  ]) {
    const look = on && window.gameLook(seat, 'card');
    root.classList.toggle('back-' + name, !!look);
    if (look) root.style.setProperty('--back-' + name, `url(${GameItems.cardBack(look.d, look.col)})`);
  }
}
function markerLooks(on) {
  const looks = ['p1', 'p2'].map(seat => [seat, on && window.gameLook(seat, 'mark')]),
    art = looks.map(([seat, look]) => (look ? GameItems.marker(look.d, look.col, 'mark-' + seat) : '')).join('');
  let box = document.getElementById('shop-marks');
  if (!art && !box) return;
  if (!box) {
    box = document.createElement('div');
    box.id = 'shop-marks';
    box.className = 'gnkeep';
    box.setAttribute('aria-hidden', 'true');
    document.body.appendChild(box);
  }
  if (box.dataset.art !== art) {
    box.dataset.art = art;
    box.innerHTML = `<svg width="0" height="0"><defs>${art}</defs></svg>`;
  }
  for (const [seat, look] of looks) {
    root.classList.toggle('mark-' + seat, !!look);
    root.classList.toggle('mark-me-' + seat, !!look && seat === meId());
  }
}
window.tableLooks = game =>
  attempt(() => {
    cardLooks(CARD_GAMES.has(game.type));
    markerLooks(game.type === 'ws');
  });
