/* phone shop: mark the featured row so its first item is the big pick */
(function () {
  if (window.shopFeaturedReady) return;
  window.shopFeaturedReady = 1;
  function fix() {
    const b = document.querySelector('.gnw-sbody');
    if (!b) return;
    const r = b.querySelector('.gnw-row');
    if (r && !r.classList.contains('shop-hero')) r.classList.add('shop-hero');
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
