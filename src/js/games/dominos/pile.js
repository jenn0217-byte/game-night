(function () {
  let element = null;
  function up() {
    const box = document.querySelector('.mtbonepile .mtbonen'),
      sv = box && box.closest('svg');
    if (!box || !sv || !sv.getClientRects().length) {
      if (element) {
        element.remove();
        element = null;
      }
      return;
    }
    if (!element) {
      element = document.createElement('div');
      element.id = 'nrpile';
      document.body.appendChild(element);
    }
    // above the button under it: Sort by, or Pick up a tile
    const tops = [...document.querySelectorAll('button')]
        .filter(
          element =>
            (/^sort by/i.test(element.textContent.trim()) || element.matches('.mtdraw')) &&
            element.getClientRects().length,
        )
        .map(element => element.getBoundingClientRect().top),
      rect = sv.getBoundingClientRect();
    element.style.top = (tops.length ? Math.min(...tops) - 46 : Math.max(64, rect.bottom - 60)) + 'px';
    // on a wide screen the game stands in the middle, the sign goes with it
    const table = sv.closest('.mttable');
    element.style.left = Math.max(0, table ? table.getBoundingClientRect().left : 0) + 12 + 'px';
    const t = '<i></i><span>Pick-up pile</span><b>' + (box.textContent || '').replace(/[<>&]/g, '') + '</b>';
    if (element.textShown !== t) {
      element.textShown = t;
      element.innerHTML = t;
    }
  }
  setInterval(up, 400);
})();
