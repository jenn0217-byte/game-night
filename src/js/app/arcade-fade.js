/* A quick arcade game opens out of its start page, and the page with the scores comes in softly after it. */
(() => {
  'use strict';
  const view = document.getElementById('view');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = false;
  new MutationObserver(() => {
    const game = document.getElementById('archost');
    if (!!game === playing) return;
    playing = !!game;
    const arriving = game || view.querySelector('.arcsc');
    if (!arriving || calm.matches || document.documentElement.classList.contains('arcparty')) return;
    arriving.animate(
      [
        { opacity: 0, transform: game ? 'scale(1.03)' : 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: game ? 200 : 260, easing: 'ease-out' },
    );
  }).observe(view, { childList: true, subtree: true });
})();
