/* a tap outside an own help sheet (.gp-sheet with a "-helpx" Got it) closes it instead of reaching what is underneath */
document.addEventListener(
  'click',
  e => {
    try {
      const hx = document.querySelector('#view .gp-sheet>.row.gphf>[data-act$="-helpx"]');
      /* the attribute keeps hidden warm-up copies (no data-act) out */ if (!hx || !hx.getClientRects().length) return;
      const t = e.target;
      if (t && t.closest && (t.closest('.gp-sheet') || t.closest('#modal'))) return;
      e.stopPropagation();
      e.preventDefault();
      hx.click();
    } catch (e) {
      report(e);
    }
  },
  true,
);
