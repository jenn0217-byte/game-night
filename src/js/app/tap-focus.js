/* a tapped button does not take the focus (as on iOS): removing a focused button later forces a style + layout */
(() => {
  try {
    document.addEventListener(
      'mousedown',
      e => {
        try {
          if (e.button !== 0) return;
          const t = e.target,
            b = t && t.closest && t.closest('button');
          if (!b) return;
          const ae = document.activeElement;
          if (ae && ae !== document.body && ae !== document.documentElement && ae.tagName !== 'BUTTON')
            return; /* a text field / select keeps its focus rules */
          e.preventDefault();
          if (ae && ae.tagName === 'BUTTON' && ae.blur) ae.blur();
        } catch (e) {
          report(e);
        }
      },
      true,
    );
  } catch (e) {
    report(e);
  }
})();
