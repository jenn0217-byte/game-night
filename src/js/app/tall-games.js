/* A game that is taller than a very low screen may be scrolled; everywhere else games stay still under the finger. */
(function () {
  const root = document.documentElement,
    view = document.getElementById('view'),
    LOW = { upright: 560, sideways: 300 };
  let waiting = 0;
  function check() {
    waiting = 0;
    const low = innerHeight < (innerHeight > innerWidth ? LOW.upright : LOW.sideways),
      playing = root.classList.contains('ingame') && !document.getElementById('wkside2');
    const tall =
      low &&
      playing &&
      Math.max(document.body.scrollHeight, view.getBoundingClientRect().bottom + scrollY) - innerHeight > 14;
    if (tall === root.classList.contains('tall-game')) return;
    if (!tall) scrollTo(0, 0);
    root.classList.toggle('tall-game', tall);
  }
  const soon = () => {
    if (!waiting) waiting = setTimeout(check, 250);
  };
  addEventListener('resize', soon);
  new ResizeObserver(soon).observe(view);
})();
