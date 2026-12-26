/* board zoom: pinch, drag when zoomed, double-tap, +/- and ⤢, for the board games. Per game on this phone. */
const BZ_SEL = { clue: '.cbw', race: '.raceb', trail: '.cdl-bw', slides: '.slbw' },
  BZS = {};
function bzZ(id) {
  if (!BZS[id]) {
    let z = null;
    try {
      z = JSON.parse(localStorage.getItem('gn-bz-' + id) || 'null');
    } catch (e) {
      report(e);
    }
    BZS[id] = z && z.s ? z : { s: 1, x: 0, y: 0 };
  }
  return BZS[id];
}
function bzSave(id) {
  try {
    localStorage.setItem('gn-bz-' + id, JSON.stringify(BZS[id]));
  } catch (e) {
    report(e);
  }
}
function bzClamp(z, w, h) {
  z.s = Math.max(1, Math.min(3, z.s));
  const mx = ((z.s - 1) * w) / 2,
    my = ((z.s - 1) * h) / 2;
  z.x = Math.max(-mx, Math.min(mx, z.x));
  z.y = Math.max(-my, Math.min(my, z.y));
  if (z.s <= 1.001) {
    z.s = 1;
    z.x = 0;
    z.y = 0;
  }
}
function boardZoom(g) {
  const sel = BZ_SEL[g.type];
  if (!sel) return;
  const el = document.querySelector('#view ' + sel);
  if (!el) return;
  const box = el.parentElement;
  const z = bzZ(g.id);
  const apply = () => {
    el.style.transformOrigin = '50% 50%';
    el.style.transform = z.s > 1 ? `translate(${z.x}px,${z.y}px) scale(${z.s})` : '';
    btns.querySelector('.fit').hidden = z.s <= 1;
    if (btns.children[1]) btns.children[1].hidden = z.s <= 1;
    box.style.touchAction = z.s > 1 ? 'none' : 'pan-y';
    const ov = z.s > 1 || el._bzE || !box.classList.contains('bzfree') ? 'hidden' : 'visible';
    if (box.style.overflow !== ov) box.style.overflow = ov;
  };
  /* buttons and double-tap ease (time-based CSS transition), not under Reduce Motion */
  const BZTR = 'transform .22s cubic-bezier(.22,.8,.3,1)';
  let rm = false;
  try {
    rm = GN_RM;
  } catch (e) {
    report(e);
  }
  if (!rm && !el._bzI) {
    el._bzI = 1;
    el.style.transition = BZTR;
  }
  const ease = () => {
    if (rm) {
      apply();
      return;
    }
    el._bzE = 1;
    el.style.transition = BZTR;
    apply();
    clearTimeout(el._bzT);
    el._bzT = setTimeout(() => {
      el._bzE = 0;
      apply();
    }, 250);
  };
  if (!box._bzp) {
    box._bzp = 1;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  }
  let btns = box.querySelector(':scope > .bzbtns');
  if (!btns) {
    btns = document.createElement('div');
    btns.className = 'bzbtns';
    btns.innerHTML =
      '<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" class="fit" aria-label="Show the whole board">⤢</button>';
    box.appendChild(btns);
    const [bi, bo, bf] = btns.querySelectorAll('button');
    const step = f => {
      const r = el.getBoundingClientRect();
      z.s *= f;
      z.x *= f;
      z.y *= f;
      bzClamp(z, r.width / Math.max(1, z.s / f), r.height / Math.max(1, z.s / f));
      bzSave(g.id);
      ease();
    };
    bi.addEventListener('click', e => {
      e.stopPropagation();
      step(1.4);
    });
    bo.addEventListener('click', e => {
      e.stopPropagation();
      step(1 / 1.4);
    });
    bf.addEventListener('click', e => {
      e.stopPropagation();
      z.s = 1;
      z.x = 0;
      z.y = 0;
      bzSave(g.id);
      ease();
    });
  }
  apply();
  if (el._bz) return;
  el._bz = 1;
  const pts = new Map();
  let st = null,
    moved = false;
  const base = () => {
    const r = box.getBoundingClientRect();
    return [r.width, r.height];
  };
  box.addEventListener('pointerdown', e => {
    if (e.target.closest('.bzbtns')) return;
    if (el._bzE) {
      clearTimeout(el._bzT);
      el._bzE = 0;
    }
    el.style.transition = 'none';
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    moved = false;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      st = {
        d: Math.hypot(a[0] - b[0], a[1] - b[1]),
        s: z.s,
        x: z.x,
        y: z.y,
        cx: (a[0] + b[0]) / 2,
        cy: (a[1] + b[1]) / 2,
      };
    } else st = { px: e.clientX, py: e.clientY, x: z.x, y: z.y };
  });
  box.addEventListener(
    'pointermove',
    e => {
      if (!pts.has(e.pointerId) || !st) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const [w, h] = base();
      if (pts.size >= 2 && st.d) {
        const [a, b] = [...pts.values()],
          d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        z.s = (st.s * d) / st.d;
        z.x = st.x + ((a[0] + b[0]) / 2 - st.cx);
        z.y = st.y + ((a[1] + b[1]) / 2 - st.cy);
        moved = true;
        e.preventDefault();
      } else if (z.s > 1 && st.px != null) {
        const dx = e.clientX - st.px,
          dy = e.clientY - st.py;
        if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
        if (moved) {
          z.x = st.x + dx;
          z.y = st.y + dy;
          e.preventDefault();
        }
      } else return;
      bzClamp(z, w, h);
      apply();
    },
    { passive: false },
  );
  const up = e => {
    const had = pts.delete(e.pointerId);
    if (had && !pts.size) {
      if (moved) {
        bzSave(g.id);
        box._sw = Date.now();
      }
      st = null;
      moved = false;
      if (!rm) el.style.transition = BZTR;
    }
  };
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
  box.addEventListener(
    'click',
    e => {
      if (box._sw && Date.now() - box._sw < 350) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
  box.addEventListener('dblclick', e => {
    if (e.target.closest('.bzbtns')) return;
    if (e.target.closest('[data-act$="-tap"]')) return;
    if (performance.now() - (window.__bzAct || 0) < 700) return;
    const r = box.getBoundingClientRect();
    if (z.s > 1.05) {
      z.s = 1;
      z.x = 0;
      z.y = 0;
    } else {
      z.s = 2;
      z.x = -(e.clientX - r.left - r.width / 2);
      z.y = -(e.clientY - r.top - r.height / 2);
    }
    bzClamp(z, r.width, r.height);
    bzSave(g.id);
    ease();
  });
  apply();
}
