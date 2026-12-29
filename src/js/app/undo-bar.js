/* shell: the Undo bar takes the cleared row's place on Home */
(() => {
  let entry = null; // {id,next,prev,h,t} for the row that was just cleared on Home
  const rowOf = id => {
    try {
      const element = document.querySelector(`#view .rmain[data-act=open][data-id="${id}"]`);
      return element ? element.closest('.rcard') || element.parentElement : null;
    } catch (_) {
      return null;
    }
  };
  const idOf = element => {
    const box = element && element.querySelector('.rmain[data-act=open][data-id]');
    return box ? box.dataset.id : null;
  };
  document.addEventListener(
    'click',
    event => {
      try {
        const button = event.target && event.target.closest && event.target.closest('[data-act=archive]');
        if (!button || button.disabled || !button.dataset.id || route.screen !== 'home') return;
        const element = button.closest('.rcard');
        if (!element || !element.parentElement) {
          entry = null;
          return;
        }
        entry = {
          id: button.dataset.id,
          next: idOf(element.nextElementSibling),
          prev: idOf(element.previousElementSibling),
          h: Math.round(element.getBoundingClientRect().height),
          t: performance.now(),
        };
      } catch (_) {
        entry = null;
      }
    },
    true,
  );
  function place(element) {
    if (!entry || !element || route.screen !== 'home') return false;
    const view = document.getElementById('view');
    if (!view) return false;
    let at = null,
      before = true;
    const row = entry.next && rowOf(entry.next),
      p = entry.prev && rowOf(entry.prev);
    if (row) at = row;
    else if (p) {
      at = p;
      before = false;
    } else return false;
    element.classList.add('inl');
    element.style.minHeight = Math.max(56, entry.h) + 'px';
    element.style.bottom = '';
    if (before) {
      if (at.previousElementSibling !== element) at.parentElement.insertBefore(element, at);
    } else if (at.nextElementSibling !== element) at.parentElement.insertBefore(element, at.nextSibling);
    return true;
  }
  let held = null;
  /* takes the bar away (Undo, or after 5 s) with el.remove: in the list the slot eases shut instead, so rows do not jump */
  const plainRemove = Element.prototype.remove;
  function closeSlot(element) {
    if (element.isClosed) return;
    element.isClosed = 1;
    if (held === element) held = null;
    try {
      if (LESS_MOTION || !element.animate || !element.isConnected) {
        plainRemove.call(element);
        return;
      }
      const height = element.getBoundingClientRect().height;
      element.style.overflow = 'hidden';
      element.style.pointerEvents = 'none';
      const a = element.animate(
        [
          { height: height + 'px', minHeight: '0px', opacity: 1 },
          { height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 },
        ],
        { duration: 200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' },
      );
      a.onfinish = () => plainRemove.call(element);
      setTimeout(() => {
        plainRemove.call(element);
      }, 320);
    } catch (_) {
      try {
        plainRemove.call(element);
      } catch (__) {}
    }
  }
  new MutationObserver(ms => {
    for (const m of ms)
      for (const node of m.addedNodes) {
        if (
          node &&
          node.id === 'gnclr' &&
          node.parentElement === document.body &&
          entry &&
          performance.now() - entry.t < 3000 &&
          place(node)
        ) {
          held = node;
          node.remove = function () {
            closeSlot(this);
          };
        }
      }
  }).observe(document.body, { childList: true });
  /* a Home render during the 5 s rebuilds the list: put the same bar (same Undo button and timer) back in its place */
  around(render, (next, ...args) => {
    const out = next(...args);
    attempt(() => {
      const el = held;
      if (el) {
        if (el.isClosed || !entry || performance.now() - entry.t > 5600) held = null;
        else if (!el.isConnected && !place(el)) held = null;
      }
    });
    return out;
  });
})();
