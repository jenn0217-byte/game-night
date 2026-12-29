/* phone shop: mark the featured row so its first item is the big pick */
(function () {
  if (window.shopFeaturedReady) return;
  window.shopFeaturedReady = 1;
  function fix() {
    const element = document.querySelector('.gnw-sbody');
    if (!element) return;
    const r = element.querySelector('.gnw-row');
    if (r && !r.classList.contains('shop-hero')) r.classList.add('shop-hero');
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
