/*
 * Somebody taps a square or a card they can't use right now, because the other player is on or the rules don't allow it:
 * the sign that says whose turn it is and what to do gives a small bounce, so the tap is answered.
 */
const TURN_SIGNS =
  '.dupill,.utnote,.gwpill,.gp-pill,.tcap,.icap,.sgcap,.dcap,.mtcap,.hgph h1,.gqph h1,.rpqmsg,.gxm,.bgtop,.sxph h1';
function answerTaps(page) {
  let last = 0;
  const tapped = e => {
    if (Date.now() - last < 500 || !e.target.closest || !e.target.closest('button:disabled')) return;
    last = Date.now();
    for (const sign of page.querySelectorAll(TURN_SIGNS))
      if (sign.offsetWidth && sign.animate)
        sign.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 0.98 }, { scale: 1 }], {
          duration: 380,
          easing: 'ease-out',
        });
  };
  /* Safari tells about a tap on a switched-off button in only one of the two */
  for (const kind of ['pointerdown', 'touchstart'])
    page.addEventListener(kind, tapped, { capture: true, passive: true });
}
window.answerTaps = answerTaps;
answerTaps(document);
