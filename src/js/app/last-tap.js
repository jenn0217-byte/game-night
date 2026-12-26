/* time of the last click on anything actionable (boardZoom ignores a double-tap that follows one) */
document.addEventListener(
  'click',
  e => {
    try {
      const t = e.target;
      if (t && t.closest && t.closest('[data-act],button,a,input,select,summary,label'))
        window.__bzAct = performance.now();
    } catch (e) {
      report(e);
    }
  },
  true,
);
