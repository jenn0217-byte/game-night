/* Made by tools/one-phone-screens.js from public/ui/keep-drawing.js. Do not edit here. */
/*
 * one error while drawing a frame used to end a game's drawing loop, so the picture stood still for
 * good. Now the same loop simply gets its next frame. Only for functions that already ran as a loop,
 * and it gives up after 10 s of errors in a row.
 */
(function () {
  'use strict';
  const ran = new WeakSet(),
    bad = new WeakMap(),
    src = new Set() /* loops written as t => tick(t) are a new function every frame: known by their text, 20 tries */,
    N = (window.__LOOPNET = { saved: 0 });
  let again = null; // functions asked for again while a frame runs
  function put() {
    const under = window.requestAnimationFrame;
    if (under.__net) return;
    const net = function (cb) {
      if (typeof cb !== 'function') return under.call(window, cb);
      if (again) again.add(cb);
      return under.call(window, function (t) {
        const was = again,
          mine = (again = new Set());
        try {
          cb(t);
          if (!ran.has(cb)) {
            ran.add(cb);
            if (src.size < 500) src.add('' + cb);
          }
          bad.delete(cb);
        } catch (e) {
          const n = (bad.get(cb) || 0) + 1;
          bad.set(cb, n);
          if (n < 4) console.error('frame', e);
          if (ran.has(cb) ? !mine.has(cb) && n < 600 : !mine.size && n < 20 && src.has('' + cb)) {
            N.saved++;
            window.requestAnimationFrame(cb);
          }
        } finally {
          again = was;
        }
      });
    };
    net.__net = 1;
    window.requestAnimationFrame = net;
  }
  put();
  setInterval(put, 1000); // a file that loads later may put its own version on top
})();
