/* The result card can wait for a game: for the last pawn to land, a sinking ship, the final beat.
   The game says when: holdResultCard('battle', game => true while it is still busy) */
const resultCardHolds = {};
function holdResultCard(type, isBusy) {
  resultCardHolds[type] = isBusy;
}
function isResultCardHeld(game) {
  const isBusy = game && resultCardHolds[game.type];
  let held = false;
  if (isBusy) attempt(() => (held = !!isBusy(game)));
  return held;
}
/* Board and card games: the last move and the winning line are seen first, `ms` long */
const resultSeenAt = {};
function holdResultCardFor(type, ms) {
  holdResultCard(type, game => {
    if (game.status !== 'done' || route.screen !== 'game' || route.id !== game.id) return false;
    resultSeenAt[game.id] ??= performance.now();
    return performance.now() - resultSeenAt[game.id] < ms;
  });
}
Object.entries({
  ttt: 1100,
  uttt: 1500,
  dots: 1100,
  memory: 1500,
  gin: 2600,
  fish: 1500,
  bingo: 1500,
  ice: 1900,
}).forEach(([type, ms]) => holdResultCardFor(type, ms));
