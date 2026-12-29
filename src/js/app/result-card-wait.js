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
