/* a tap outside an own help sheet (.gp-sheet with a "-helpx" Got it) closes it instead of reaching what is underneath */
document.addEventListener(
  'click',
  event => {
    const element = document.querySelector('#view .gp-sheet>.row.gphf>[data-act$="-helpx"]');
    // the attribute keeps hidden warm-up copies (no data-act) out
    if (!element || !element.getClientRects().length) return;
    const target = event.target;
    if (target && target.closest && (target.closest('.gp-sheet') || target.closest('#modal'))) return;
    event.stopPropagation();
    event.preventDefault();
    element.click();
  },
  true,
);
