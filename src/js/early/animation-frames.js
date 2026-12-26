(function () {
  const nat = window.requestAnimationFrame.bind(window),
    natCancel = window.cancelAnimationFrame.bind(window);
  let q = [],
    ids = 0,
    driving = false,
    last = 0;
  function drive(t) {
    driving = false;
    if (!q.length) return;
    if (t - last < 15.5) {
      driving = true;
      nat(drive);
      return;
    }
    last = t;
    const run = q;
    q = [];
    driving = false;
    for (const e of run) {
      if (e.cb)
        try {
          e.cb(t);
        } catch (err) {
          console.error(err);
        }
    }
    if (q.length && !driving) {
      driving = true;
      nat(drive);
    }
  }
  window.requestAnimationFrame = function (cb) {
    const e = { id: ++ids, cb };
    q.push(e);
    if (!driving) {
      driving = true;
      nat(drive);
    }
    return e.id;
  };
  window.cancelAnimationFrame = function (id) {
    for (const e of q) if (e.id === id) e.cb = null;
  };
})();
/* 2. Scroll lock while in a game: block page rubber-banding on iOS unless the touch is inside something that really scrolls. */
(function () {
  function scrollable(el, dx, dy) {
    while (el && el !== document.body) {
      const cs = getComputedStyle(el),
        oy = cs.overflowY,
        ox = cs.overflowX;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1))
          return true;
      }
      if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 1) {
        if ((dx < 0 && el.scrollLeft > 0) || (dx > 0 && el.scrollLeft + el.clientWidth < el.scrollWidth - 1))
          return true;
      }
      el = el.parentElement;
    }
    return false;
  }
  let sx = 0,
    sy = 0;
  document.addEventListener(
    'touchstart',
    e => {
      const t = e.touches[0];
      if (t) {
        sx = t.clientX;
        sy = t.clientY;
      }
    },
    { passive: true },
  );
  document.addEventListener(
    'touchmove',
    e => {
      if (!document.body.classList.contains('ingame')) return;
      const t = e.touches[0];
      if (!t) return;
      const dx = sx - t.clientX,
        dy = sy - t.clientY;
      if (e.target && e.target.closest && e.target.closest('#modal')) return;
      if (scrollable(e.target, dx, dy)) return;
      e.preventDefault();
    },
    { passive: false },
  );
})();
