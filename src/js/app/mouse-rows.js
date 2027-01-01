/*
 * On a computer: a row that slides sideways (the games on Home, the kinds in the shop) can be pulled
 * along with the mouse, as a finger does on a phone, Escape closes an open sheet like its Cancel button,
 * and Tab stays on that sheet.
 */
(function () {
  'use strict';
  const MOVED = 6; // pixels: less is a click
  let row = null,
    pulled = false,
    startX = 0,
    startLeft = 0;

  function slidingRow(element) {
    for (let e = element; e && e !== document.body; e = e.parentElement)
      if (e.scrollWidth > e.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e;
    return null;
  }

  addEventListener(
    'pointerdown',
    event => {
      pulled = false;
      const playing = document.body.classList.contains('ingame');
      const typing = event.target.closest?.('input, textarea, [contenteditable]');
      row = event.pointerType !== 'mouse' || event.button || playing || typing ? null : slidingRow(event.target);
      if (!row) return;
      startX = event.clientX;
      startLeft = row.scrollLeft;
    },
    true,
  );
  addEventListener('pointermove', event => {
    if (!row) return;
    const way = event.clientX - startX;
    if (!pulled && Math.abs(way) < MOVED) return;
    if (!pulled) {
      pulled = true;
      row.style.scrollSnapType = 'none'; // else it jumps from game to game under the mouse
      row.style.scrollBehavior = 'auto';
    }
    row.scrollLeft = startLeft - way;
  });
  function letGo() {
    if (row && pulled) row.style.scrollSnapType = row.style.scrollBehavior = '';
    row = null;
  }
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', letGo);
  // letting go over a game doesn't open it, and the picture itself isn't picked up
  addEventListener(
    'click',
    event => {
      if (!pulled) return;
      pulled = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );
  addEventListener('dragstart', event => {
    if (row) event.preventDefault();
  });

  /*
   * the sheet on top, if one is open. The shop and the Trophy Room are whole pages, not sheets, and a
   * hidden #modal may hold a sheet that is prepared below the screen.
   */
  const sheetOnTop = () =>
    [...document.querySelectorAll('#modal:not([hidden]) .sheet, .bothsh .bsin, [role="dialog"]:not(.trs)')]
      .filter(sheet => sheet.getClientRects().length && !sheet.closest('#modal[hidden], .gnwarmm'))
      .pop();
  /* the shop or the Trophy Room, when nothing else covers it */
  const pageOnTop = () =>
    [...document.querySelectorAll('.trs[role="dialog"]')].filter(page => page.getClientRects().length).pop();
  let openedFrom = null;
  addEventListener('keydown', event => {
    if (event.defaultPrevented || !['Escape', 'Tab'].includes(event.key)) return;
    const sheet = sheetOnTop();
    if (event.key === 'Escape') {
      const cancel = sheet
        ? sheet.querySelector('[data-act="close"], [data-close], [data-gx="stay"], .bsin > button.link:last-child')
        : document.querySelector('.gnmenu:not([hidden])') && document.querySelector('[data-gnm]');
      if (!cancel) return;
      cancel.click();
      if (sheet && !sheetOnTop()) {
        // the page under the sheet may have been drawn again since
        const game = openedFrom?.dataset?.k;
        (openedFrom?.isConnected ? openedFrom : game && document.querySelector(`#view [data-k="${game}"]`))?.focus?.();
      }
      openedFrom = null;
      return;
    }
    const top = sheet || pageOnTop();
    if (!top) return;
    /* Tab stays on what is open, instead of walking through the games behind it. The shop keeps the bar of pages */
    const buttons = [top, !sheet && document.querySelector('.menu-shop .tabbar')]
        .filter(Boolean)
        .flatMap(part => [...part.querySelectorAll('button, input, select, textarea, a[href], [tabindex="0"]')])
        .filter(item => !item.disabled && item.tabIndex >= 0 && item.getClientRects().length),
      at = buttons.indexOf(document.activeElement);
    if (!buttons.length) return;
    if (at < 0) openedFrom = document.activeElement;
    event.preventDefault();
    buttons.at(event.shiftKey ? Math.max(at, 0) - 1 : (at + 1) % buttons.length).focus();
  });
})();
