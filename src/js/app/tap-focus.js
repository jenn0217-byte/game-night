/* a tapped button does not take the focus (as on iOS): removing a focused button later forces a style + layout */
(() => {
  document.addEventListener(
    'mousedown',
    event => {
      if (event.button !== 0) return;
      const target = event.target,
        button = target && target.closest && target.closest('button');
      if (!button) return;
      const focused = document.activeElement;
      if (focused && focused !== document.body && focused !== document.documentElement && focused.tagName !== 'BUTTON')
        return; // a text field / select keeps its focus rules
      event.preventDefault();
      if (focused && focused.tagName === 'BUTTON' && focused.blur) focused.blur();
    },
    true,
  );
})();
