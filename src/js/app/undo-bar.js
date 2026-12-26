/* shell: the Undo bar takes the cleared row's place on Home */
(() => {
  let A = null; /* {id,next,prev,h,t} for the row that was just cleared on Home */
  const rowOf = id => {
    try {
      const m = document.querySelector(`#view .rmain[data-act=open][data-id="${id}"]`);
      return m ? m.closest('.rcard') || m.parentElement : null;
    } catch (_) {
      return null;
    }
  };
  const idOf = r => {
    try {
      const m = r && r.querySelector('.rmain[data-act=open][data-id]');
      return m ? m.dataset.id : null;
    } catch (_) {
      return null;
    }
  };
  document.addEventListener(
    'click',
    e => {
      try {
        const b = e.target && e.target.closest && e.target.closest('[data-act=archive]');
        if (!b || b.disabled || !b.dataset.id || route.screen !== 'home') return;
        const r = b.closest('.rcard');
        if (!r || !r.parentElement) {
          A = null;
          return;
        }
        A = {
          id: b.dataset.id,
          next: idOf(r.nextElementSibling),
          prev: idOf(r.previousElementSibling),
          h: Math.round(r.getBoundingClientRect().height),
          t: performance.now(),
        };
      } catch (_) {
        A = null;
      }
    },
    true,
  );
  function place(el) {
    if (!A || !el || route.screen !== 'home') return false;
    const v = document.getElementById('view');
    if (!v) return false;
    let at = null,
      before = true;
    const n = A.next && rowOf(A.next),
      p = A.prev && rowOf(A.prev);
    if (n) at = n;
    else if (p) {
      at = p;
      before = false;
    } else return false;
    el.classList.add('inl');
    el.style.minHeight = Math.max(56, A.h) + 'px';
    el.style.bottom = '';
    if (before) {
      if (at.previousElementSibling !== el) at.parentElement.insertBefore(el, at);
    } else if (at.nextElementSibling !== el) at.parentElement.insertBefore(el, at.nextSibling);
    return true;
  }
  let held = null;
  /* takes the bar away (Undo, or after 5 s) with el.remove: in the list the slot eases shut instead, so rows do not jump */
  const rmP = Element.prototype.remove;
  function closeSlot(el) {
    if (el.__cl) return;
    el.__cl = 1;
    if (held === el) held = null;
    try {
      if (GN_RM || !el.animate || !el.isConnected) {
        rmP.call(el);
        return;
      }
      const h = el.getBoundingClientRect().height;
      el.style.overflow = 'hidden';
      el.style.pointerEvents = 'none';
      const a = el.animate(
        [
          { height: h + 'px', minHeight: '0px', opacity: 1 },
          { height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 },
        ],
        { duration: 200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' },
      );
      a.onfinish = () => rmP.call(el);
      setTimeout(() => {
        try {
          rmP.call(el);
        } catch (e) {
          report(e);
        }
      }, 320);
    } catch (_) {
      try {
        rmP.call(el);
      } catch (__) {}
    }
  }
  new MutationObserver(ms => {
    for (const m of ms)
      for (const x of m.addedNodes) {
        if (
          x &&
          x.id === 'gnclr' &&
          x.parentElement === document.body &&
          A &&
          performance.now() - A.t < 3000 &&
          place(x)
        ) {
          held = x;
          x.remove = function () {
            closeSlot(this);
          };
        }
      }
  }).observe(document.body, { childList: true });
  /* a Home render during the 5 s rebuilds the list: put the same bar (same Undo button and timer) back in its place */
  try {
    around(render, (next, ...args) => {
      const out = next(...args);
      try {
        const el = held;
        if (el) {
          if (el.__cl || !A || performance.now() - A.t > 5600) held = null;
          else if (!el.isConnected && !place(el)) held = null;
        }
      } catch (e) {
        report(e);
      }
      return out;
    });
  } catch (e) {
    report(e);
  }
})();
