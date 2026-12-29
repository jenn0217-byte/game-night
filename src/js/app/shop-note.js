/* phone: short shop note; maker zooms closer when held sideways */
(function () {
  if (window.shopNoteReady) return;
  window.shopNoteReady = 1;
  const element = matchMedia('(orientation:landscape) and (max-height:620px)');
  const z = () => {
    window.shopFaceZoom = element.matches ? 0.34 : 0.2;
  };
  z();
  element.addEventListener?.('change', z);
  function fix() {
    const element = document.querySelector('.gnw-sbody>.gnw-sub.gnw-mk:not(.shop-note-short)');
    if (element) {
      element.classList.add('shop-note-short');
      element.textContent = 'Make your character first to try things on.';
    }
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
