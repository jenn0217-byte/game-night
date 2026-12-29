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
    const sb = [...document.querySelectorAll('button')].find(
        element => /^sort by/i.test((element.textContent || '').trim()) && element.getClientRects().length,
      ),
      rect = sv.getBoundingClientRect();
    element.style.top = (sb ? sb.getBoundingClientRect().top - 46 : Math.max(64, rect.bottom - 60)) + 'px';
    const t = '<i></i><span>Pick-up pile</span><b>' + (box.textContent || '').replace(/[<>&]/g, '') + '</b>';
    if (element.textShown !== t) {
      element.textShown = t;
      element.innerHTML = t;
    }
  }
  setInterval(up, 400);
})();
