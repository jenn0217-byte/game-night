/* drag-to-place: pointer capture on the SVG, CTM cached at pointerdown, nothing read from layout while moving */
let sbDrag = null;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest && e.target.closest('.sb-place [data-sbship]');
  if (!el) return;
  const g = cur();
  if (!g || g.type !== 'battle' || !ui.g.fleet || sbDrag) return;
  e.preventDefault();
  const svg = el.ownerSVGElement,
    k = +el.dataset.sbship,
    s = ui.g.fleet[k],
    m = svg.getScreenCTM();
  if (!m) return;
  const inv = m.inverse(),
    pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const p = pt.matrixTransform(inv);
  sbDrag = {
    k,
    svg,
    inv,
    pt,
    id: e.pointerId,
    x0: p.x,
    y0: p.y,
    r0: Math.floor(s[0] / SB_N),
    c0: s[0] % SB_N,
    L: s.length,
    h: sbHoriz(s),
    moved: false,
    cells: null,
    lx: p.x,
    ly: p.y,
  };
  try {
    svg.setPointerCapture(e.pointerId);
  } catch (e) {
    report(e);
  }
  el.classList.add('lift');
});
function sbMove(e) {
  const d = sbDrag;
  if (!d || e.pointerId !== d.id) return;
  e.preventDefault();
  d.pt.x = e.clientX;
  d.pt.y = e.clientY;
  const p = d.pt.matrixTransform(d.inv);
  d.lx = p.x;
  d.ly = p.y;
  sbDragTo(d);
}
function sbDragTo(d) {
  const dx = d.lx - d.x0,
    dy = d.ly - d.y0;
  if (Math.hypot(dx, dy) > 3) d.moved = true;
  if (!d.moved) return;
  const el = document.getElementById('sbship-' + d.k),
    gh = document.getElementById('sb-ghost');
  if (!el || !gh) return;
  el.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
  const r = Math.max(0, Math.min(d.h ? SB_N - 1 : SB_N - d.L, d.r0 + Math.round(dy / 10))),
    c = Math.max(0, Math.min(d.h ? SB_N - d.L : SB_N - 1, d.c0 + Math.round(dx / 10)));
  d.cells = sbCells(r, c, d.L, d.h);
  const ok = sbFits(ui.g.fleet, d.k, d.cells);
  d.ok = ok;
  gh.setAttribute('x', c * 10);
  gh.setAttribute('y', r * 10);
  gh.setAttribute('width', d.h ? d.L * 10 : 10);
  gh.setAttribute('height', d.h ? 10 : d.L * 10);
  gh.setAttribute('stroke', ok ? '#fff' : '#FF3B30');
  gh.setAttribute('fill', ok ? 'rgba(255,255,255,.18)' : 'rgba(255,59,48,.22)');
  gh.setAttribute('visibility', 'visible');
}
document.addEventListener('pointermove', sbMove, { passive: false });
function sbEnd(e) {
  const d = sbDrag;
  if (!d || (e && e.pointerId !== undefined && e.pointerId !== d.id)) return;
  sbDrag = null;
  try {
    d.svg.releasePointerCapture(d.id);
  } catch (e) {
    report(e);
  }
  const f = ui.g.fleet;
  if (!f) return;
  ui.g.sbFlipQ = { old: f.map(x => x.slice()), drop: d.moved ? { k: d.k, dx: d.lx - d.x0, dy: d.ly - d.y0 } : null };
  if (d.moved) {
    if (d.ok && d.cells) {
      f[d.k] = d.cells;
      navigator.vibrate(8);
      sbSfx('drop');
    } else {
      sbSay('Ships can’t touch');
      sbSfx('no');
    }
  } else if (d.L > 1) {
    const L = d.L,
      h = !d.h;
    let best = null;
    for (const off of [0, -1, 1, -2, 2, -3, 3]) {
      const r = h ? d.r0 : d.r0 + off,
        c = h ? d.c0 + off : d.c0,
        cells = sbPlaceAt(L, h, r, c);
      if (cells && sbFits(f, d.k, cells)) {
        best = cells;
        break;
      }
    }
    if (best) {
      f[d.k] = best;
      navigator.vibrate(8);
      sbSfx('turn');
    } else {
      sbSay('No room to turn here');
      sbSfx('no');
      ui.g.sbFlipQ.nope = d.k;
    }
  } else sbSfx('tap1');
  render();
}
document.addEventListener('pointerup', sbEnd);
document.addEventListener('pointercancel', sbEnd);
document.addEventListener('lostpointercapture', e => {
  if (sbDrag && e.target === sbDrag.svg) sbEnd(e);
});
const sbCoord = i => 'ABCDEFGHIJ'[i % SB_N] + (Math.floor(i / SB_N) + 1);
