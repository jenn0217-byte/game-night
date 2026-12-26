/* phone: short shop note; maker zooms closer when held sideways */
(function () {
  if (window.__U14P) return;
  window.__U14P = 1;
  const mq = matchMedia('(orientation:landscape) and (max-height:620px)');
  const z = () => {
    window.__U13MZ = mq.matches ? 0.34 : 0.2;
  };
  z();
  mq.addEventListener && mq.addEventListener('change', z);
  function fix() {
    const m = document.querySelector('.gnw-sbody>.gnw-sub.gnw-mk:not(.u14)');
    if (m) {
      m.classList.add('u14');
      m.textContent = 'Make your character first to try things on.';
    }
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
