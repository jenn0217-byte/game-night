/*
 * A game's phone page is shrunk with the css property `zoom` until it fits the screen. Older browsers (Safari before
 * 26.4, Chrome and Samsung Internet from before the end of 2024) then say where a part stands as if nothing were
 * shrunk, and a finger lands beside its place: here they answer as newer ones do. Load it before anything that measures.
 */
(() => {
  'use strict';
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;width:100px;height:1px;zoom:0.5';
  document.documentElement.append(probe);
  const older = probe.getBoundingClientRect().width > 75;
  probe.remove();
  if (!older) return;

  const measure = Element.prototype.getBoundingClientRect;
  function shrunk(element) {
    let zoom = 1;
    for (let e = element; e; e = e.parentElement) zoom *= +getComputedStyle(e).zoom || 1;
    return zoom;
  }
  Element.prototype.getBoundingClientRect = function () {
    const box = measure.call(this),
      zoom = shrunk(this);
    return zoom === 1 ? box : new DOMRect(box.x * zoom, box.y * zoom, box.width * zoom, box.height * zoom);
  };
})();
