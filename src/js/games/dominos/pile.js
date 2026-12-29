(function () {
  let el = null;
  function up() {
    const n = document.querySelector('.mtbonepile .mtbonen'),
      sv = n && n.closest('svg');
    if (!n || !sv || !sv.getClientRects().length) {
      if (el) {
        el.remove();
        el = null;
      }
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'nrpile';
      document.body.appendChild(el);
    }
    const sb = [...document.querySelectorAll('button')].find(
        b => /^sort by/i.test((b.textContent || '').trim()) && b.getClientRects().length,
      ),
      r = sv.getBoundingClientRect();
    el.style.top = (sb ? sb.getBoundingClientRect().top - 46 : Math.max(64, r.bottom - 60)) + 'px';
    const t = '<i></i><span>Pick-up pile</span><b>' + (n.textContent || '').replace(/[<>&]/g, '') + '</b>';
    if (el.textShown !== t) {
      el.textShown = t;
      el.innerHTML = t;
    }
  }
  setInterval(up, 400);
})();
