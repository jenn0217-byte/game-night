/* drag-to-place: pointer capture on the SVG, CTM cached at pointerdown, nothing read from layout while moving */
let sbDrag = null;
document.addEventListener('pointerdown', event => {
  const target = event.target.closest && event.target.closest('.sb-place [data-sbship]');
  if (!target) return;
  const g = cur();
  if (!g || g.type !== 'battle' || !ui.g.fleet || sbDrag) return;
  event.preventDefault();
  const svg = target.ownerSVGElement,
    k = +target.dataset.sbship,
    s = ui.g.fleet[k],
    matrix = svg.getScreenCTM();
  if (!matrix) return;
  const inv = matrix.inverse(),
    point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const p = point.matrixTransform(inv);
  sbDrag = {
    k,
    svg,
    inv,
    pt: point,
    id: event.pointerId,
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
  attempt(() => svg.setPointerCapture(event.pointerId));
  target.classList.add('lift');
});
function sbMove(event) {
  const drag = sbDrag;
  if (!drag || event.pointerId !== drag.id) return;
  event.preventDefault();
  drag.pt.x = event.clientX;
  drag.pt.y = event.clientY;
  const p = drag.pt.matrixTransform(drag.inv);
  drag.lx = p.x;
  drag.ly = p.y;
  sbDragTo(drag);
}
function sbDragTo(drag) {
  const dx = drag.lx - drag.x0,
    dy = drag.ly - drag.y0;
  if (Math.hypot(dx, dy) > 3) drag.moved = true;
  if (!drag.moved) return;
  const el = document.getElementById('sbship-' + drag.k),
    element = document.getElementById('sb-ghost');
  if (!el || !element) return;
  el.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
  const r = Math.max(0, Math.min(drag.h ? SB_N - 1 : SB_N - drag.L, drag.r0 + Math.round(dy / 10))),
    c = Math.max(0, Math.min(drag.h ? SB_N - drag.L : SB_N - 1, drag.c0 + Math.round(dx / 10)));
  drag.cells = sbCells(r, c, drag.L, drag.h);
  const ok = sbFits(ui.g.fleet, drag.k, drag.cells);
  drag.ok = ok;
  element.setAttribute('x', c * 10);
  element.setAttribute('y', r * 10);
  element.setAttribute('width', drag.h ? drag.L * 10 : 10);
  element.setAttribute('height', drag.h ? 10 : drag.L * 10);
  element.setAttribute('stroke', ok ? '#fff' : '#FF3B30');
  element.setAttribute('fill', ok ? 'rgba(255,255,255,.18)' : 'rgba(255,59,48,.22)');
  element.setAttribute('visibility', 'visible');
}
document.addEventListener('pointermove', sbMove, { passive: false });
function sbEnd(event) {
  const drag = sbDrag;
  if (!drag || (event && event.pointerId !== undefined && event.pointerId !== drag.id)) return;
  sbDrag = null;
  attempt(() => drag.svg.releasePointerCapture(drag.id));
  const fleet = ui.g.fleet;
  if (!fleet) return;
  ui.g.sbFlipQ = {
    old: fleet.map(x => x.slice()),
    drop: drag.moved ? { k: drag.k, dx: drag.lx - drag.x0, dy: drag.ly - drag.y0 } : null,
  };
  if (drag.moved) {
    if (drag.ok && drag.cells) {
      fleet[drag.k] = drag.cells;
      navigator.vibrate(8);
      sbSfx('drop');
    } else {
      sbSay('Ships can’t touch');
      sbSfx('no');
    }
  } else if (drag.L > 1) {
    const L = drag.L,
      h = !drag.h;
    let best = null;
    for (const off of [0, -1, 1, -2, 2, -3, 3]) {
      const r = h ? drag.r0 : drag.r0 + off,
        c = h ? drag.c0 + off : drag.c0,
        cells = sbPlaceAt(L, h, r, c);
      if (cells && sbFits(fleet, drag.k, cells)) {
        best = cells;
        break;
      }
    }
    if (best) {
      fleet[drag.k] = best;
      navigator.vibrate(8);
      sbSfx('turn');
    } else {
      sbSay('No room to turn here');
      sbSfx('no');
      ui.g.sbFlipQ.nope = drag.k;
    }
  } else sbSfx('tap1');
  render();
}
document.addEventListener('pointerup', sbEnd);
document.addEventListener('pointercancel', sbEnd);
document.addEventListener('lostpointercapture', event => {
  if (sbDrag && event.target === sbDrag.svg) sbEnd(event);
});
const sbCoord = aim => 'ABCDEFGHIJ'[aim % SB_N] + (Math.floor(aim / SB_N) + 1);
