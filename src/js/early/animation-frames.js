(function () {
  const nat = window.requestAnimationFrame.bind(window);
  let queue = [],
    ids = 0,
    driving = false,
    last = 0;
  function drive(t) {
    driving = false;
    if (!queue.length) return;
    if (t - last < 15.5) {
      driving = true;
      nat(drive);
      return;
    }
    last = t;
    const run = queue;
    queue = [];
    driving = false;
    for (const e of run) {
      if (e.cb)
        try {
          e.cb(t);
        } catch (err) {
          console.error(err);
        }
    }
    if (queue.length && !driving) {
      driving = true;
      nat(drive);
    }
  }
  window.requestAnimationFrame = function (cb) {
    const e = { id: ++ids, cb };
    queue.push(e);
    if (!driving) {
      driving = true;
      nat(drive);
    }
    return e.id;
  };
  window.cancelAnimationFrame = function (id) {
    for (const e of queue) if (e.id === id) e.cb = null;
  };
})();
/* 2. Scroll lock while in a game: block page rubber-banding on iOS unless the touch is inside something that really scrolls. */
(function () {
  function scrollable(target, dx, dy) {
    while (target && target !== document.body) {
      const style = getComputedStyle(target),
        overflowY = style.overflowY,
        overflowX = style.overflowX;
      if ((overflowY === 'auto' || overflowY === 'scroll') && target.scrollHeight > target.clientHeight + 1) {
        if (
          (dy < 0 && target.scrollTop > 0) ||
          (dy > 0 && target.scrollTop + target.clientHeight < target.scrollHeight - 1)
        )
          return true;
      }
      if ((overflowX === 'auto' || overflowX === 'scroll') && target.scrollWidth > target.clientWidth + 1) {
        if (
          (dx < 0 && target.scrollLeft > 0) ||
          (dx > 0 && target.scrollLeft + target.clientWidth < target.scrollWidth - 1)
        )
          return true;
      }
      target = target.parentElement;
    }
    return false;
  }
  let sx = 0,
    sy = 0;
  document.addEventListener(
    'touchstart',
    event => {
      const touch = event.touches[0];
      if (touch) {
        sx = touch.clientX;
        sy = touch.clientY;
      }
    },
    { passive: true },
  );
  document.addEventListener(
    'touchmove',
    event => {
      if (!document.body.classList.contains('ingame')) return;
      const touch = event.touches[0];
      if (!touch) return;
      const dx = sx - touch.clientX,
        dy = sy - touch.clientY;
      if (event.target && event.target.closest && event.target.closest('#modal')) return;
      if (scrollable(event.target, dx, dy)) return;
      event.preventDefault();
    },
    { passive: false },
  );
})();
