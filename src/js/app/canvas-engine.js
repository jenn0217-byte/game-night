/* CANVAS ENGINE (shared by sports games) */
const CV = { cur: null };
function cvMount(g, spec) {
  const host = document.getElementById('cv-host');
  if (!host) return;
  let cv = CV.cur;
  if (!cv || cv.id !== g.id) {
    cvDestroy();
    const canvas = document.createElement('canvas');
    canvas.className = 'gcv';
    cv = {
      id: g.id,
      spec,
      canvas,
      ctx: canvas.getContext('2d'),
      s: 1,
      dpr: 1,
      st: {},
      alive: true,
      last: performance.now(),
    };
    CV.cur = cv;
    const toW = e => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / cv.s, y: (e.clientY - r.top) / cv.s, t: performance.now() };
    };
    canvas.addEventListener('pointerdown', e => {
      if (!spec.down) return;
      e.preventDefault();
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
      spec.down(cv, toW(e), cur());
    });
    canvas.addEventListener('pointermove', e => {
      if (spec.move) {
        e.preventDefault();
        spec.move(cv, toW(e), cur());
      }
    });
    const up = e => {
      if (spec.up) spec.up(cv, toW(e), cur());
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    spec.init(cv, g);
    const loop = t => {
      if (!cv.alive) return;
      const dt = Math.min(0.05, Math.max(0, (t - cv.last) / 1000));
      cv.last = t;
      if (spec.step) spec.step(cv, dt);
      if (cv.ctx) {
        const c = cv.ctx;
        c.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
        spec.draw(cv, c);
      }
      cv.raf = requestAnimationFrame(loop);
    };
    cv.raf = requestAnimationFrame(loop);
  }
  if (cv.canvas.parentNode !== host) host.appendChild(cv.canvas);
  const w = host.clientWidth || 340,
    ch = Math.round((w * spec.H) / spec.W),
    dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.s = w / spec.W;
  cv.dpr = dpr;
  if (cv.canvas.width !== Math.round(w * dpr) || cv.canvas.height !== Math.round(ch * dpr)) {
    cv.canvas.width = Math.round(w * dpr);
    cv.canvas.height = Math.round(ch * dpr);
  }
  cv.canvas.style.width = w + 'px';
  cv.canvas.style.height = ch + 'px';
  spec.sync(cv, g);
}
function cvDestroy() {
  const cv = CV.cur;
  if (!cv) return;
  cv.alive = false;
  cancelAnimationFrame(cv.raf);
  if (cv.canvas.parentNode) cv.canvas.parentNode.removeChild(cv.canvas);
  CV.cur = null;
}
window.addEventListener('resize', () => {
  const g = cur();
  if (CV.cur && g && G[g.type] && G[g.type].cv) cvMount(g, G[g.type].cv);
});
function ballHit(a, b, e) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy),
    m = a.r + b.r;
  if (d === 0 || d >= m) return false;
  const nx = dx / d,
    ny = dy / d,
    ia = 1 / (a.m || 1),
    ib = 1 / (b.m || 1),
    o = (m - d) / (ia + ib);
  a.x -= nx * o * ia;
  a.y -= ny * o * ia;
  b.x += nx * o * ib;
  b.y += ny * o * ib;
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rv < 0) {
    const j = (-(1 + e) * rv) / (ia + ib);
    a.vx -= j * nx * ia;
    a.vy -= j * ny * ia;
    b.vx += j * nx * ib;
    b.vy += j * ny * ib;
  }
  return true;
}
function segHit(b, x1, y1, x2, y2, e) {
  const dx = x2 - x1,
    dy = y2 - y1,
    L = dx * dx + dy * dy;
  let t = L ? ((b.x - x1) * dx + (b.y - y1) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  const px = x1 + dx * t,
    py = y1 + dy * t;
  let nx = b.x - px,
    ny = b.y - py;
  const d = Math.hypot(nx, ny);
  if (d >= b.r || d === 0) return false;
  nx /= d;
  ny /= d;
  b.x = px + nx * b.r;
  b.y = py + ny * b.r;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + e) * vn * nx;
    b.vy -= (1 + e) * vn * ny;
  }
  return true;
}
function damp(o, k, c, h) {
  const s = Math.hypot(o.vx, o.vy);
  if (s > 0) {
    const ns = Math.max(0, s - (s * k + c) * h);
    o.vx *= ns / s;
    o.vy *= ns / s;
  }
}
function rrect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
}
const PCOL = { p1: '#FF2D87', p2: '#1F6BFF' };
/* pink is her colour unless she picks another; everyone else starts with their seat's colour */
function wantsPink(p) {
  try {
    return /^krystal/i.test(String(nameOf(p)).trim());
  } catch (_) {
    return p === 'p2';
  }
}
function gcIdx(p) {
  const c = (window.chars || {})[p] || {};
  if (typeof c.gcol === 'number' && GCOLS[c.gcol]) return c.gcol;
  return wantsPink(p) || (p === 'p2' && !wantsPink('p1')) ? 0 : 1;
}
function gcApply() {
  try {
    let a = gcIdx('p1'),
      b = gcIdx('p2');
    if (a === b) {
      const kp = wantsPink('p2') ? 'p2' : wantsPink('p1') ? 'p1' : 'p1',
        ot = kp === 'p1' ? 'p2' : 'p1',
        alt = a === 1 ? 0 : 1;
      const fb = GCOLS.findIndex((_, i) => i !== a && i === alt);
      if (ot === 'p1') a = fb;
      else b = fb;
    }
    PCOL.p1 = GCOLS[a];
    PCOL.p2 = GCOLS[b];
    const R = document.documentElement.style;
    for (const k of ['p1', 'p2']) {
      const c = PCOL[k];
      R.setProperty('--' + k + 'c', c);
      R.setProperty('--' + k, c);
      R.setProperty('--' + k + '-soft', `color-mix(in srgb,${c} 14%,var(--bg,#fff))`);
      R.setProperty('--' + k + '-hl', `color-mix(in srgb,${c} 24%,transparent)`);
    }
  } catch (e) {
    report(e);
  }
}
/* colour is picked in the character maker and saved with the character */
function gcEd(E) {
  const p = E.who,
    o = other(p),
    cur = typeof E.d.gcol === 'number' && GCOLS[E.d.gcol] ? E.d.gcol : gcIdx(p),
    th = gcIdx(o),
    on = String(nameOf(o) || '').trim(),
    oi = (on[0] || '?').toUpperCase();
  const h = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const sw = GCOLS.map((c, i) => {
    const sel = i === cur,
      t = i === th,
      lock = t;
    return `<button type="button" class="gcesw${sel ? ' on' : ''}${lock ? ' tk' : ''}" style="--c:${c}" data-gced="${i}" aria-label="${GCOLN[i]}${t ? ', taken by ' + h(on) : ''}" aria-pressed="${sel}"${lock ? ' disabled' : ''}>${t ? `<i>${h(oi)}</i>` : ''}</button>`;
  }).join('');
  return `<div class="gced"><p class="chlbl">Your color</p><div class="gcesws">${sw}</div><p class="chnote">${GCOLN[cur]} shows on your pieces, scores and turns in every game. It stays until you change it here. ${h(on)} has ${GCOLN[th]}, so it is taken.</p></div>`;
}
document.addEventListener(
  'click',
  e => {
    const t = e.target.closest && e.target.closest('#chx [data-gced]');
    if (!t) return;
    e.stopPropagation();
    e.preventDefault();
    if (t.disabled) return;
    const E = CH.editing();
    if (!E || !E.d) return;
    E.hist.push(JSON.stringify(E.d));
    {
      const og = typeof E.d.gcol === 'number' ? E.d.gcol : gcIdx(E.who);
      if (E.d.tc == null || E.d.tc === GCTC[og]) E.d.tc = GCTC[+t.dataset.gced];
    }
    E.d.gcol = +t.dataset.gced;
    E.dirty = true;
    gnSfx('tap');
    navigator.vibrate(8);
    CH.paint();
  },
  true,
);
(function () {
  const st = document.createElement('style');
  st.textContent = `
    .gced {
      margin: 2px 0 4px;
    }
    .gcesws {
      display: grid;
      grid-template-columns: repeat(4, 52px);
      gap: 4px 12px;
    }
    .gcesw {
      position: relative;
      width: 52px;
      height: 52px;
      border: 0;
      border-radius: 50%;
      background: none;
      padding: 0;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }
    .gcesw::before {
      content: "";
      position: absolute;
      left: 50%;
      top: 50%;
      width: 40px;
      height: 40px;
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.45), transparent 55%), var(--c);
      box-shadow:
        inset 0 -3px 0 rgba(0, 0, 0, 0.18),
        0 2px 4px rgba(0, 0, 0, 0.18);
      transition: transform 0.16s cubic-bezier(0.34, 1.36, 0.64, 1);
    }
    .gcesw:active::before {
      transform: translate(-50%, -50%) scale(0.88);
    }
    .gcesw.on::before {
      box-shadow:
        0 0 0 3px var(--surface, #fff),
        0 0 0 6px var(--c),
        inset 0 -3px 0 rgba(0, 0, 0, 0.18);
      transform: translate(-50%, -50%) scale(0.9);
    }
    .gcesw,
    .gcesw:disabled {
      width: 52px !important;
      height: 52px !important;
      min-width: 52px;
      flex: none;
      padding: 0 !important;
    }
    .gcesw.tk {
      cursor: default;
    }
    .gcesw.tk::before {
      opacity: 0.35;
    }
    .gcesw i {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font: 900 15px/1 var(--display, system-ui);
      font-style: normal;
      color: #fff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
      z-index: 1;
      pointer-events: none;
    }
    .gcesw:focus-visible {
      outline: 3px solid var(--ink, #111);
      outline-offset: 2px;
    }
  `;
  document.head.appendChild(st);
})();
function gcSet(...args) {
  return throughSteps(gcSet, plainGcSet, args);
}
async function plainGcSet(v) {
  const p = me || 'p1';
  const cur = (window.chars || {})[p] || {};
  const ft = cur.tc == null || cur.tc === GCTC[gcIdx(p)] ? { tc: GCTC[+v] } : {};
  await gnSoon(store.setChar(p, { ...cur, gcol: +v, ...ft }));
  gcApply();
  render();
  try {
    renderModal();
  } catch (e) {
    report(e);
  }
}

const shotId = () => Math.random().toString(36).slice(2, 10);
