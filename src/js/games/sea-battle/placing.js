/* drag-to-place: pointer capture on the SVG, CTM cached at pointerdown, nothing read from layout while moving */
let seaBattleDrag = null;
document.addEventListener('pointerdown', event => {
  const target = event.target.closest && event.target.closest('.sb-place [data-sbship]');
  if (!target) return;
  const g = cur();
  if (!g || g.type !== 'battle' || !ui.g.fleet || seaBattleDrag) return;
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
  seaBattleDrag = {
    k,
    svg,
    inv,
    pt: point,
    id: event.pointerId,
    x0: p.x,
    y0: p.y,
    r0: Math.floor(s[0] / seaBattleSize),
    c0: s[0] % seaBattleSize,
    L: s.length,
    h: isShipLevel(s),
    moved: false,
    cells: null,
    lx: p.x,
    ly: p.y,
  };
  attempt(() => svg.setPointerCapture(event.pointerId));
  target.classList.add('lift');
});
function seaBattleMove(event) {
  const drag = seaBattleDrag;
  if (!drag || event.pointerId !== drag.id) return;
  event.preventDefault();
  drag.pt.x = event.clientX;
  drag.pt.y = event.clientY;
  const p = drag.pt.matrixTransform(drag.inv);
  drag.lx = p.x;
  drag.ly = p.y;
  seaBattleDragTo(drag);
}
function seaBattleDragTo(drag) {
  const dx = drag.lx - drag.x0,
    dy = drag.ly - drag.y0;
  if (Math.hypot(dx, dy) > 3) drag.moved = true;
  if (!drag.moved) return;
  const el = document.getElementById('sbship-' + drag.k),
    element = document.getElementById('sb-ghost');
  if (!el || !element) return;
  el.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
  const r = Math.max(0, Math.min(drag.h ? seaBattleSize - 1 : seaBattleSize - drag.L, drag.r0 + Math.round(dy / 10))),
    c = Math.max(0, Math.min(drag.h ? seaBattleSize - drag.L : seaBattleSize - 1, drag.c0 + Math.round(dx / 10)));
  drag.cells = shipCells(r, c, drag.L, drag.h);
  const ok = shipFits(ui.g.fleet, drag.k, drag.cells);
  drag.ok = ok;
  element.setAttribute('x', c * 10);
  element.setAttribute('y', r * 10);
  element.setAttribute('width', drag.h ? drag.L * 10 : 10);
  element.setAttribute('height', drag.h ? 10 : drag.L * 10);
  element.setAttribute('stroke', ok ? '#fff' : '#FF3B30');
  element.setAttribute('fill', ok ? 'rgba(255,255,255,.18)' : 'rgba(255,59,48,.22)');
  element.setAttribute('visibility', 'visible');
}
document.addEventListener('pointermove', seaBattleMove, { passive: false });
function seaBattleEnd(event) {
  const drag = seaBattleDrag;
  if (!drag || (event && event.pointerId !== undefined && event.pointerId !== drag.id)) return;
  seaBattleDrag = null;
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
      seaBattleSound('drop');
    } else {
      sayAtSea('Ships can’t touch');
      seaBattleSound('no');
    }
  } else if (drag.L > 1) {
    const L = drag.L,
      h = !drag.h;
    let best = null;
    for (const off of [0, -1, 1, -2, 2, -3, 3]) {
      const r = h ? drag.r0 : drag.r0 + off,
        c = h ? drag.c0 + off : drag.c0,
        cells = placeShipAt(L, h, r, c);
      if (cells && shipFits(fleet, drag.k, cells)) {
        best = cells;
        break;
      }
    }
    if (best) {
      fleet[drag.k] = best;
      navigator.vibrate(8);
      seaBattleSound('turn');
    } else {
      sayAtSea('No room to turn here');
      seaBattleSound('no');
      ui.g.sbFlipQ.nope = drag.k;
    }
  } else seaBattleSound('tap1');
  render();
}
document.addEventListener('pointerup', seaBattleEnd);
document.addEventListener('pointercancel', seaBattleEnd);
document.addEventListener('lostpointercapture', event => {
  if (seaBattleDrag && event.target === seaBattleDrag.svg) seaBattleEnd(event);
});
const seaSquareName = aim => 'ABCDEFGHIJ'[aim % seaBattleSize] + (Math.floor(aim / seaBattleSize) + 1);
