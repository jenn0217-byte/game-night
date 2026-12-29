/*
 * Android: a finger that rests on a picture opens the phone's own menu ("Save image", "Open in new tab") or picks the
 * picture up, in the middle of a game. Neither has a use here. Fields and links keep their menu, and so does a mouse.
 */
function holdIsPlaying(page) {
  const touch = matchMedia('(pointer: coarse)');
  const stay = e => {
    if (touch.matches && !e.target.closest?.('input, textarea, [contenteditable], a[href]')) e.preventDefault();
  };
  for (const kind of ['contextmenu', 'dragstart']) page.addEventListener(kind, stay);
}
window.holdIsPlaying = holdIsPlaying;
holdIsPlaying(document);
