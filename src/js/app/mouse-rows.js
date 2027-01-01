/*
 * On a computer: a row that slides sideways (the games on Home, the kinds in the shop) can be pulled
 * along with the mouse, as a finger does on a phone, and Escape closes an open sheet like its Cancel button.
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

  addEventListener('keydown', event => {
    const sheet = document.getElementById('modal');
    if (event.key !== 'Escape' || event.defaultPrevented || !sheet || sheet.hidden) return;
    sheet.querySelector('[data-act="close"]')?.click();
  });
})();
