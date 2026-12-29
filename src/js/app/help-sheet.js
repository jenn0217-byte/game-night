/* shell: the start / help sheet X slides out (it closed in one frame) */
document.addEventListener(
  'click',
  event => {
    const target = event.target && event.target.closest && event.target.closest('#modal [data-act=close]');
    if (!target || !ui.modal) return;
    if (
      !(ui.modal.indexOf('new-') === 0 || ui.modal.indexOf('rules-') === 0) ||
      typeof window.slideSheetOut !== 'function'
    )
      return;
    const element = document.querySelector('#modal .sheet');
    if (!element) return;
    event.stopImmediatePropagation();
    event.preventDefault();
    ui.rematchFrom = null;
    window.slideSheetOut(element, 0);
  },
  true,
);
