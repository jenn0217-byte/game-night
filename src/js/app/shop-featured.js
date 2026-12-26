/* phone shop: mark the featured row so its first item is the big pick */
(function () {
  if (window.__U13P) return;
  window.__U13P = 1;
  function fix() {
    const b = document.querySelector('.gnw-sbody');
    if (!b) return;
    const r = b.querySelector('.gnw-row');
    if (r && !r.classList.contains('u13hero')) r.classList.add('u13hero');
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
