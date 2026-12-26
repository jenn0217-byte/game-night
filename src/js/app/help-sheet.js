/* shell: the start / help sheet X slides out (it closed in one frame) */
document.addEventListener(
  'click',
  e => {
    try {
      const t = e.target && e.target.closest && e.target.closest('#modal [data-act=close]');
      if (!t || !ui.modal) return;
      if (
        !(ui.modal.indexOf('new-') === 0 || ui.modal.indexOf('rules-') === 0) ||
        typeof window.__gnSlideOut !== 'function'
      )
        return;
      const sh = document.querySelector('#modal .sheet');
      if (!sh) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      ui.rematchFrom = null;
      window.__gnSlideOut(sh, 0);
    } catch (e) {
      report(e);
    }
  },
  true,
);
