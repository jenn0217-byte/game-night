/* Word Search: drawing a line over the letters */
/*
 * drag: forgiving swipe selection. Pointer capture on the board, direction measured from the
 * touch-down point and locked after one cell, the capsule end follows the finger, the start pulls to
 * a neighbouring word start, and a release that is one letter long / short / early still finds the
 * word. Every miss says why.
 */
const WSB_PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33];
const wsbRate = i => Math.min(1.5, 0.75 * Math.pow(2, WSB_PENT[Math.max(0, Math.min(i, WSB_PENT.length - 1))] / 12));
function wsbNote(i, vol) {
  gnFx('pop', { pitch: wsbRate(i), vol: vol == null ? 0.85 : vol });
}
function wsbBuzz(p) {
  navigator.vibrate(p);
}
function wsCellAt(d, x, y) {
  const n = d.n,
    fx = (x - d.x0) / d.pitch,
    fy = (y - d.y0) / d.pitch;
  if (fx < -0.5 || fy < -0.5 || fx > n + 0.5 || fy > n + 0.5) return -1;
  return Math.max(0, Math.min(n - 1, Math.floor(fy))) * n + Math.max(0, Math.min(n - 1, Math.floor(fx)));
}
/* every word with its cells and who owns it on screen right now */
function wsbWords(g) {
  const own = wsOwn(g),
    n = g.n;
  return g.words.map(p => ({
    p,
    own: own[p.w] || null,
    ids: Array.from({ length: p.w.length }, (_, i) => (p.r + p.dr * i) * n + p.c + p.dc * i),
  }));
}
const wsbDir = k => [Math.round(Math.sin((k * Math.PI) / 4)), Math.round(Math.cos((k * Math.PI) / 4))];
/*
 * 2: an unfound word starts (or ends, read backwards) on this cell and runs in this direction. 1
 * (soft): it does one cell further on or back
 */
function wsbAl(d, cell, dr, dc, soft) {
  const n = d.n,
    r = Math.floor(cell / n),
    c = cell % n;
  let best = 0;
  for (const w of d.W) {
    if (w.own) continue;
    const p = w.p,
      fwd = p.dr === dr && p.dc === dc,
      rev = p.dr === -dr && p.dc === -dc;
    if (!fwd && !rev) continue;
    const a = fwd ? w.ids[0] : w.ids[w.ids.length - 1];
    if (a === cell) return 2;
    if (soft) {
      const ar = Math.floor(a / n),
        ac = a % n;
      if ((ar === r + dr && ac === c + dc) || (ar === r - dr && ac === c - dc)) best = 1;
    }
  }
  return best;
}
function wsbCands(d) {
  const n = d.n,
    r0 = Math.floor(d.home / n),
    c0 = d.home % n,
    fx = (d.tx - d.x0) / d.pitch,
    fy = (d.ty - d.y0) / d.pitch,
    out = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = r0 + dr,
        c = c0 + dc;
      if (r < 0 || c < 0 || r >= n || c >= n) continue;
      const q = Math.hypot(c + 0.5 - fx, r + 0.5 - fy);
      if (q <= 0.85) out.push([q, r * n + c]);
    }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
/* the start cell moves to a neighbour only when the touched cell starts nothing in this direction and the neighbour does */
function wsbPull(d) {
  const [dr, dc] = wsbDir(d.k);
  let best = d.home;
  if (!wsbAl(d, d.home, dr, dc, true))
    for (const c of d.cands)
      if (wsbAl(d, c, dr, dc, false) === 2) {
        best = c;
        break;
      }
  d.start = best;
}
/* where a line from cell s in direction k ends for a finger at x,y: the capsule tip (continuous) and the cell under it */
function wsbProj(d, s, k, x, y) {
  const n = d.n,
    r0 = Math.floor(s / n),
    c0 = s % n,
    [dr, dc] = wsbDir(k),
    L = Math.hypot(dr, dc);
  const fx = (x - d.x0) / d.pitch - (c0 + 0.5),
    fy = (y - d.y0) / d.pitch - (r0 + 0.5);
  const mr = dr > 0 ? n - 1 - r0 : dr < 0 ? r0 : n,
    mc = dc > 0 ? n - 1 - c0 : dc < 0 ? c0 : n,
    max = Math.min(mr, mc);
  const t = Math.max(0, Math.min((fx * dc + fy * dr) / L, max * L)),
    steps = Math.round(t / L);
  return {
    x2: c0 + 0.5 + (dc / L) * t,
    y2: r0 + 0.5 + (dr / L) * t,
    steps,
    end: (r0 + dr * steps) * n + c0 + dc * steps,
  };
}
function wsbPop(d, i) {
  if (GN_RM) return;
  const ce = d.cells && d.cells[i];
  if (ce && ce.animate)
    ce.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], {
      duration: 160,
      easing: 'ease-out',
    });
}
/* the status pill carries the traced letters; green when they spell a hidden word */
function wsbPv(d) {
  const el = d.mid || (d.mid = document.getElementById('ws-mid'));
  if (!el) return;
  const path = linePath(d.start, d.end, d.n) || [d.start];
  let s = '';
  for (const i of path) s += d.L[i];
  const hit = d.W.find(
    w =>
      !w.own &&
      ((w.ids[0] === d.start && w.ids[w.ids.length - 1] === d.end) ||
        (w.ids[0] === d.end && w.ids[w.ids.length - 1] === d.start)),
  );
  if (hit) s = hit.p.w;
  if (hit && d.hit !== hit.p.w) wsbBuzz(20);
  d.hit = hit ? hit.p.w : null;
  d.txt = s;
  const cls = 'wsmid wsb-pv' + (hit ? ' hit' : '');
  if (el.className !== cls) el.className = cls;
  el.style.animationDelay = '';
  el.textContent = s;
}
function wsbPvOff() {
  const el = document.getElementById('ws-mid');
  if (!el) return;
  const om = ui.g.oppMsg && ui.g.oppMsg.until > now() ? ui.g.oppMsg : null;
  if (om) {
    el.className = 'wsmid ' + (om.cls || '');
    el.innerHTML = om.html;
  } else {
    el.className = 'wsmid';
    el.textContent = el.dataset.base || '';
  }
}
function wsDrawDrag(d, x, y, ts) {
  const l = d.line || (d.line = wsDragLine());
  if (!l) return;
  const n = d.n,
    vx = (x - d.tx) / d.pitch,
    vy = (y - d.ty) / d.pitch,
    dist = Math.hypot(vx, vy);
  d.lx = x;
  d.ly = y;
  if (!d.moved && dist >= 0.45) d.moved = true;
  if (d.moved && dist >= 0.45) {
    const ang = Math.atan2(vy, vx),
      near = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
    /* inside the first cell the direction is simply the nearest of the eight; from one cell on it is locked and only a
       stroke that stays more than 30 degrees off for two move events (12 ms apart) changes it */
    if (!d.lock) {
      if (near !== d.k) {
        d.k = near;
        wsbPull(d);
      }
      d.dev = 0;
      if (dist >= 1) d.lock = true;
    } else if (near !== d.k) {
      let df = Math.abs(ang - (d.k * Math.PI) / 4) % (2 * Math.PI);
      if (df > Math.PI) df = 2 * Math.PI - df;
      const tm = ts || performance.now();
      if (df <= Math.PI / 6) d.dev = 0;
      else if (!d.dev) d.dev = tm;
      else if (tm - d.dev >= 12) {
        d.k = near;
        d.dev = 0;
        wsbPull(d);
      }
    } else d.dev = 0;
  }
  const r0 = Math.floor(d.start / n),
    c0 = d.start % n;
  let x2 = c0 + 0.5,
    y2 = r0 + 0.5,
    end = d.start,
    steps = 0;
  if (d.moved && d.k != null) {
    const q = wsbProj(d, d.start, d.k, x, y);
    x2 = q.x2;
    y2 = q.y2;
    end = q.end;
    steps = q.steps;
  }
  d.end = end;
  if (d.lastEnd !== end || d.lastStart !== d.start) {
    if (steps !== d.lastSteps) {
      d.lastSteps = steps;
      wsbNote(steps);
    }
    d.lastEnd = end;
    d.lastStart = d.start;
    wsbPop(d, end);
    wsbPv(d);
  }
  l.setAttribute('x1', c0 + 0.5);
  l.setAttribute('y1', r0 + 0.5);
  l.setAttribute('x2', x2 === c0 + 0.5 && y2 === r0 + 0.5 ? x2 + 0.001 : x2);
  l.setAttribute('y2', y2);
  if (!d.shown) {
    d.shown = true;
    if (l.getAnimations)
      l.getAnimations().forEach(a => {
        a.onfinish = a.oncancel = null;
        a.cancel();
      });
    ui.g.wsbMiss = null;
    l.setAttribute('visibility', 'visible');
  }
}
/*
 * what a released line means. Scores: exact 100, whole word with one extra letter at an end 79/78,
 * word minus one end letter 70,
 *    an already found word 40, a much too long / too short run from a word's first letter 20
 */
function wsbEval(d, s, e) {
  const path = linePath(s, e, d.n);
  if (!path || path.length < 2) return null;
  const PL = path.length;
  let best = null;
  const take = (sc, kind, w, cells) => {
    if (!best || sc > best.sc) best = { sc, kind, w, cells: cells || null, s, e };
  };
  for (const w of d.W) {
    const L = w.ids.length;
    for (let o = 0; o < 2; o++) {
      const ids = o ? w.ids.slice().reverse() : w.ids;
      if (PL >= L) {
        const a = path.indexOf(ids[0]);
        if (a < 0 || a + L > PL || path[a + 1] !== ids[1] || path[a + L - 1] !== ids[L - 1]) continue;
        const b = PL - L - a;
        if (!a && !b) take(w.own ? 40 : 100, w.own ? 'found' : 'hit', w);
        else if (!w.own) {
          if (a <= 1 && b <= 1) take(80 - a - b, 'hit', w);
          else if (!a) take(20, 'long', w, path.slice(L));
        }
      } else if (!w.own) {
        const a = ids.indexOf(path[0]);
        if (a < 0 || a + PL > L || ids[a + 1] !== path[1] || ids[a + PL - 1] !== path[PL - 1]) continue;
        const b = L - PL - a;
        if (a + b === 1) take(70, 'hit', w);
        else if (!a) take(20, 'short', w, ids.slice(PL));
      }
    }
  }
  return best;
}
function wsbOff(d, ev) {
  try {
    if (!ev || !ev.w || d.lx == null) return 0;
    const n = d.n,
      ids = ev.w.ids,
      a = ids[0],
      b = ids[ids.length - 1],
      ax = (a % n) + 0.5,
      ay = Math.floor(a / n) + 0.5,
      bx = (b % n) + 0.5,
      by = Math.floor(b / n) + 0.5,
      px = (d.lx - d.x0) / d.pitch,
      py = (d.ly - d.y0) / d.pitch,
      dx = bx - ax,
      dy = by - ay,
      L = Math.hypot(dx, dy) || 1;
    return Math.abs((px - ax) * dy - (py - ay) * dx) / L;
  } catch (_) {
    return 0;
  }
}
function wsbResolve(g, d) {
  const r = wsbResolve0(g, d);
  if (r && r.kind === 'hit' && wsbOff(d, r) > 0.8) return null;
  return r;
}
function wsbResolve0(g, d) {
  d.W = wsbWords(g);
  let best = wsbEval(d, d.start, d.end);
  if (best) best.sc += 5 - (wsbOff(d, best) > 0.6 ? 40 : 0);
  if (best && best.kind === 'hit' && best.sc >= 105) return best;
  /* forgiveness: the other start candidates and the direction of the whole stroke, accepted only when they find a word */
  const ks = [];
  if (d.k != null) ks.push(d.k);
  if (d.lx != null) {
    const vx = d.lx - d.tx,
      vy = d.ly - d.ty;
    if (Math.hypot(vx, vy) >= 0.45 * d.pitch) {
      const k2 = ((Math.round(Math.atan2(vy, vx) / (Math.PI / 4)) % 8) + 8) % 8;
      if (!ks.includes(k2)) ks.push(k2);
    }
  }
  for (const s of [d.home, ...(d.cands || [])])
    for (const k of ks) {
      if (s === d.start && k === d.k) continue;
      const q = wsbProj(d, s, k, d.lx, d.ly);
      if (q.end === s) continue;
      const ev = wsbEval(d, s, q.end);
      if (ev) ev.sc -= wsbOff(d, ev) > 0.6 ? 40 : 0;
      if (ev && ev.kind === 'hit' && (!best || ev.sc > best.sc)) best = ev;
    }
  return best;
}
let wsbMissApply; // see games/word-search/faces.js
function wsbMiss(...args) {
  return throughSteps(wsbMiss, plainWsbMiss, args);
}
function plainWsbMiss(d, geo, r, txt) {
  const kind = r ? r.kind : 'miss',
    w = r && r.w ? r.w.p.w : null;
  const html =
    kind === 'short'
      ? 'Too short'
      : kind === 'long'
        ? 'Too long'
        : kind === 'found'
          ? 'Already found'
          : txt && txt.length >= 3
            ? 'Not on list'
            : txt && txt.length === 2
              ? 'Too short'
              : '';
  if (html) wsMsg(html, 'wsn wsb-bad', kind === 'miss' ? 800 : 1300);
  else wsbPvOff();
  gnFx('tok', { pitch: kind === 'miss' ? 0.8 : kind === 'found' ? 1.2 : 1, vol: 1.25 });
  wsbBuzz(kind === 'miss' ? [30, 40, 30] : [20, 30, 20]);
  ui.g.wsbMiss = { geo, kind, w, cells: r && r.cells, amp: 6 / d.pitch, t0: performance.now() };
  wsbMissApply();
}
/*
 * a find: the claim itself stays in wsTry; the shell's generic tap is dropped so the find has its own
 * sound. wsbOnClaim plays that sound before the claim and its render, so it lands with the lift
 * itself
 */
let wsbOnClaim = null;
function wsbClaim(g, d, geo, r) {
  const ids = r.w.ids;
  try {
    wsbOnClaim && wsbOnClaim(g, r.w.p);
  } catch (e) {
    report(e);
  }
  ui.g.wsbSnap = { w: r.w.p.w, geo, t: performance.now() };
  wsMsg('<b>' + esc(r.w.p.w) + '</b>', 'wsb-pv hit', 900);
  wsTry(g, ids[0], ids[ids.length - 1], { silent: true });
}
function wsbRelease(g, d, s, e, geo, txt) {
  if (wsOver(g)) {
    wsbPvOff();
    wsTry(g, s, e);
    return;
  }
  const r = d.moved ? wsbResolve(g, d) : ((d.W = wsbWords(g)), wsbEval(d, s, e));
  if (r && r.kind === 'hit') wsbClaim(g, d, geo, r);
  else wsbMiss(d, geo, r, txt);
}
function wsbDrop(d) {
  try {
    d.el.releasePointerCapture(d.id);
  } catch (e) {
    report(e);
  }
  const l = wsDragLine();
  if (l) l.setAttribute('visibility', 'hidden');
  wsbPvOff();
}
document.addEventListener('pointerdown', e => {
  /* the board, its wooden frame and the felt right beside it (never the HUD, the chips or a button) */
  const scene = e.target.closest && e.target.closest('.wgw.ws');
  if (!scene || e.target.closest('button,a,[data-act],.wghud,.wschips,.wgrow')) return;
  const b = scene.querySelector('#ws-board');
  if (!b) return;
  /* a second finger: ignored while the first is dragging, takes over when the first only rests on the board */
  if (drag && !(drag.ws && !drag.moved && e.pointerId !== drag.id)) return;
  const g = cur();
  if (!g || g.type !== 'ws' || g.status !== 'active') return;
  if (g.mode === 'speed' && !(g.times && g.times[me] && g.times[me].start && !g.times[me].end)) return;
  if (wsOver(g) || (wsTimed(g) && (!g.endsAt || wsCountdown(g)))) return;
  if (!me) {
    openModal('who');
    return;
  }
  const paper = b.querySelector('.ws-paper');
  if (!paper) return;
  const r = paper.getBoundingClientRect(),
    pitch = r.width / g.n;
  const d = {
    ws: 1,
    id: e.pointerId,
    el: b,
    n: g.n,
    x0: r.left,
    y0: r.top,
    pitch,
    tx: e.clientX,
    ty: e.clientY,
    moved: false,
    shown: false,
    line: null,
    k: null,
    lock: false,
    dev: 0,
    L: g.letters,
    hit: null,
  };
  const i = wsCellAt(d, e.clientX, e.clientY);
  if (i < 0) return;
  e.preventDefault();
  if (drag) wsbDrop(drag);
  try {
    b.setPointerCapture(e.pointerId);
  } catch (e) {
    report(e);
  }
  d.home = d.start = d.end = d.lastEnd = d.lastStart = i;
  d.lastSteps = 0;
  d.cells = b.querySelectorAll('#ws-grid .cell');
  d.W = wsbWords(g);
  d.cands = wsbCands(d);
  drag = d;
  wsbNote(0);
  wsbPop(d, i);
  wsbPv(d);
  wsDrawDrag(d, e.clientX, e.clientY, e.timeStamp);
});
document.addEventListener(
  'pointermove',
  e => {
    if (!drag || !drag.ws || e.pointerId !== drag.id) return;
    if (e.cancelable) e.preventDefault();
    wsDrawDrag(drag, e.clientX, e.clientY, e.timeStamp);
  },
  { passive: false },
);
/* pointerup, pointercancel and a lost capture all finish the selection with the last known point (never abort) */
function endDrag(e) {
  if (!drag || (e && e.pointerId != null && e.pointerId !== drag.id)) return;
  const d = drag;
  drag = null;
  try {
    d.el.releasePointerCapture(d.id);
  } catch (e) {
    report(e);
  }
  const g = cur();
  if (d.ws && g && g.type === 'ws' && g.status === 'active') {
    const l = wsDragLine(),
      hide = () => {
        if (l) l.setAttribute('visibility', 'hidden');
      },
      n = g.n;
    const cg = (a, b) => ({
      x1: (a % n) + 0.5,
      y1: Math.floor(a / n) + 0.5,
      x2: (b % n) + 0.5,
      y2: Math.floor(b / n) + 0.5,
    });
    if (d.moved) {
      ui.g.wsStart = null;
      wsDot(null);
      const geo = l
        ? { x1: +l.getAttribute('x1'), y1: +l.getAttribute('y1'), x2: +l.getAttribute('x2'), y2: +l.getAttribute('y2') }
        : cg(d.start, d.end);
      const r = wsbResolve(g, d);
      if (d.end === d.start && !(r && r.kind === 'hit')) {
        wsFadeDrag();
        wsbPvOff();
        gnFx('tick', { vol: 0.8 });
      } else if (wsOver(g)) {
        wsbPvOff();
        wsTry(g, d.start, d.end);
      } else if (r && r.kind === 'hit') wsbClaim(g, d, geo, r);
      else wsbMiss(d, geo, r, d.txt);
    } else {
      const s = ui.g.wsStart;
      /*
       * tap, tap: first tap marks the start, a second tap in line with it ends the word; a tap
       * anywhere else starts over there
       */
      if (s == null || !linePath(s, d.start, n) || linePath(s, d.start, n).length < 3) {
        hide();
        ui.g.wsStart = d.start;
        wsDot(d.start, n);
      } else if (s === d.start) {
        hide();
        ui.g.wsStart = null;
        wsDot(null);
        wsbPvOff();
        gnFx('tick', { vol: 0.8 });
      } else {
        hide();
        ui.g.wsStart = null;
        wsDot(null);
        const path = linePath(s, d.start, n);
        let txt = '';
        for (const i of path) txt += g.letters[i];
        wsbRelease(g, d, s, d.start, cg(s, d.start), txt);
      }
    }
  } else wsFadeDrag();
  /* a store update that arrived mid-drag was held back; apply it now */
  if (ui.needRender) {
    ui.needRender = false;
    render();
  }
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
document.addEventListener('lostpointercapture', endDrag);
/* a render in the middle of a miss animation re-creates the capsule: put the animation back */
{
  wsOnDraw(() => {
    wsbMissApply();
  });
}
