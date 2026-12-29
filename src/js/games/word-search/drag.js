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
  playEffect('pop', { pitch: wsbRate(i), vol: vol == null ? 0.85 : vol });
}
function wsbBuzz(p) {
  navigator.vibrate(p);
}
function wsCellAt(dragNow, clientX, clientY) {
  const n = dragNow.n,
    fx = (clientX - dragNow.x0) / dragNow.pitch,
    fy = (clientY - dragNow.y0) / dragNow.pitch;
  if (fx < -0.5 || fy < -0.5 || fx > n + 0.5 || fy > n + 0.5) return -1;
  return Math.max(0, Math.min(n - 1, Math.floor(fy))) * n + Math.max(0, Math.min(n - 1, Math.floor(fx)));
}
/* every word with its cells and who owns it on screen right now */
function wsbWords(game) {
  const own = wsOwn(game),
    n = game.n;
  return game.words.map(word => ({
    p: word,
    own: own[word.w] || null,
    ids: Array.from({ length: word.w.length }, (_, i) => (word.r + word.dr * i) * n + word.c + word.dc * i),
  }));
}
const wsbDir = k => [Math.round(Math.sin((k * Math.PI) / 4)), Math.round(Math.cos((k * Math.PI) / 4))];
/*
 * 2: an unfound word starts (or ends, read backwards) on this cell and runs in this direction. 1
 * (soft): it does one cell further on or back
 */
function wsbAl(drag, cell, dr, dc, soft) {
  const n = drag.n,
    r = Math.floor(cell / n),
    c = cell % n;
  let best = 0;
  for (const w of drag.W) {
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
function wsbCands(dragNow) {
  const n = dragNow.n,
    r0 = Math.floor(dragNow.home / n),
    c0 = dragNow.home % n,
    fx = (dragNow.tx - dragNow.x0) / dragNow.pitch,
    fy = (dragNow.ty - dragNow.y0) / dragNow.pitch,
    out = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = r0 + dr,
        c = c0 + dc;
      if (r < 0 || c < 0 || r >= n || c >= n) continue;
      const distance = Math.hypot(c + 0.5 - fx, r + 0.5 - fy);
      if (distance <= 0.85) out.push([distance, r * n + c]);
    }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
/* the start cell moves to a neighbour only when the touched cell starts nothing in this direction and the neighbour does */
function wsbPull(drag) {
  const [dr, dc] = wsbDir(drag.k);
  let best = drag.home;
  if (!wsbAl(drag, drag.home, dr, dc, true))
    for (const c of drag.cands)
      if (wsbAl(drag, c, dr, dc, false) === 2) {
        best = c;
        break;
      }
  drag.start = best;
}
/* where a line from cell s in direction k ends for a finger at x,y: the capsule tip (continuous) and the cell under it */
function wsbProj(drag, start, k, clientX, clientY) {
  const n = drag.n,
    r0 = Math.floor(start / n),
    c0 = start % n,
    [dr, dc] = wsbDir(k),
    distance = Math.hypot(dr, dc);
  const fx = (clientX - drag.x0) / drag.pitch - (c0 + 0.5),
    fy = (clientY - drag.y0) / drag.pitch - (r0 + 0.5);
  const mr = dr > 0 ? n - 1 - r0 : dr < 0 ? r0 : n,
    mc = dc > 0 ? n - 1 - c0 : dc < 0 ? c0 : n,
    max = Math.min(mr, mc);
  const t = Math.max(0, Math.min((fx * dc + fy * dr) / distance, max * distance)),
    steps = Math.round(t / distance);
  return {
    x2: c0 + 0.5 + (dc / distance) * t,
    y2: r0 + 0.5 + (dr / distance) * t,
    steps,
    end: (r0 + dr * steps) * n + c0 + dc * steps,
  };
}
function wsbPop(drag, end) {
  if (LESS_MOTION) return;
  const cell = drag.cells && drag.cells[end];
  if (cell && cell.animate)
    cell.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], {
      duration: 160,
      easing: 'ease-out',
    });
}
/* the status pill carries the traced letters; green when they spell a hidden word */
function wsbPv(drag) {
  const mid = drag.mid || (drag.mid = document.getElementById('ws-mid'));
  if (!mid) return;
  const path = linePath(drag.start, drag.end, drag.n) || [drag.start];
  let s = '';
  for (const i of path) s += drag.L[i];
  const hit = drag.W.find(
    w =>
      !w.own &&
      ((w.ids[0] === drag.start && w.ids[w.ids.length - 1] === drag.end) ||
        (w.ids[0] === drag.end && w.ids[w.ids.length - 1] === drag.start)),
  );
  if (hit) s = hit.p.w;
  if (hit && drag.hit !== hit.p.w) wsbBuzz(20);
  drag.hit = hit ? hit.p.w : null;
  drag.txt = s;
  const cls = 'wsmid wsb-pv' + (hit ? ' hit' : '');
  if (mid.className !== cls) mid.className = cls;
  mid.style.animationDelay = '';
  mid.textContent = s;
}
function wsbPvOff() {
  const element = document.getElementById('ws-mid');
  if (!element) return;
  const message = ui.g.oppMsg && ui.g.oppMsg.until > now() ? ui.g.oppMsg : null;
  if (message) {
    element.className = 'wsmid ' + (message.cls || '');
    element.innerHTML = message.html;
  } else {
    element.className = 'wsmid';
    element.textContent = element.dataset.base || '';
  }
}
function wsDrawDrag(drag, clientX, clientY, timeStamp) {
  const line = drag.line || (drag.line = wsDragLine());
  if (!line) return;
  const n = drag.n,
    vx = (clientX - drag.tx) / drag.pitch,
    vy = (clientY - drag.ty) / drag.pitch,
    dist = Math.hypot(vx, vy);
  drag.lx = clientX;
  drag.ly = clientY;
  if (!drag.moved && dist >= 0.45) drag.moved = true;
  if (drag.moved && dist >= 0.45) {
    const ang = Math.atan2(vy, vx),
      near = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
    /* inside the first cell the direction is simply the nearest of the eight; from one cell on it is locked and only a
       stroke that stays more than 30 degrees off for two move events (12 ms apart) changes it */
    if (!drag.lock) {
      if (near !== drag.k) {
        drag.k = near;
        wsbPull(drag);
      }
      drag.dev = 0;
      if (dist >= 1) drag.lock = true;
    } else if (near !== drag.k) {
      let df = Math.abs(ang - (drag.k * Math.PI) / 4) % (2 * Math.PI);
      if (df > Math.PI) df = 2 * Math.PI - df;
      const tm = timeStamp || performance.now();
      if (df <= Math.PI / 6) drag.dev = 0;
      else if (!drag.dev) drag.dev = tm;
      else if (tm - drag.dev >= 12) {
        drag.k = near;
        drag.dev = 0;
        wsbPull(drag);
      }
    } else drag.dev = 0;
  }
  const r0 = Math.floor(drag.start / n),
    c0 = drag.start % n;
  let x2 = c0 + 0.5,
    y2 = r0 + 0.5,
    end = drag.start,
    steps = 0;
  if (drag.moved && drag.k != null) {
    const q = wsbProj(drag, drag.start, drag.k, clientX, clientY);
    x2 = q.x2;
    y2 = q.y2;
    end = q.end;
    steps = q.steps;
  }
  drag.end = end;
  if (drag.lastEnd !== end || drag.lastStart !== drag.start) {
    if (steps !== drag.lastSteps) {
      drag.lastSteps = steps;
      wsbNote(steps);
    }
    drag.lastEnd = end;
    drag.lastStart = drag.start;
    wsbPop(drag, end);
    wsbPv(drag);
  }
  line.setAttribute('x1', c0 + 0.5);
  line.setAttribute('y1', r0 + 0.5);
  line.setAttribute('x2', x2 === c0 + 0.5 && y2 === r0 + 0.5 ? x2 + 0.001 : x2);
  line.setAttribute('y2', y2);
  if (!drag.shown) {
    drag.shown = true;
    if (line.getAnimations)
      line.getAnimations().forEach(animation => {
        animation.onfinish = animation.oncancel = null;
        animation.cancel();
      });
    ui.g.wsbMiss = null;
    line.setAttribute('visibility', 'visible');
  }
}
/*
 * what a released line means. Scores: exact 100, whole word with one extra letter at an end 79/78,
 * word minus one end letter 70,
 *    an already found word 40, a much too long / too short run from a word's first letter 20
 */
function wsbEval(d, start, end) {
  const path = linePath(start, end, d.n);
  if (!path || path.length < 2) return null;
  const count = path.length;
  let best = null;
  const take = (sc, kind, w, cells) => {
    if (!best || sc > best.sc) best = { sc, kind, w, cells: cells || null, s: start, e: end };
  };
  for (const w of d.W) {
    const L = w.ids.length;
    for (let o = 0; o < 2; o++) {
      const ids = o ? w.ids.slice().reverse() : w.ids;
      if (count >= L) {
        const a = path.indexOf(ids[0]);
        if (a < 0 || a + L > count || path[a + 1] !== ids[1] || path[a + L - 1] !== ids[L - 1]) continue;
        const b = count - L - a;
        if (!a && !b) take(w.own ? 40 : 100, w.own ? 'found' : 'hit', w);
        else if (!w.own) {
          if (a <= 1 && b <= 1) take(80 - a - b, 'hit', w);
          else if (!a) take(20, 'long', w, path.slice(L));
        }
      } else if (!w.own) {
        const a = ids.indexOf(path[0]);
        if (a < 0 || a + count > L || ids[a + 1] !== path[1] || ids[a + count - 1] !== path[count - 1]) continue;
        const b = L - count - a;
        if (a + b === 1) take(70, 'hit', w);
        else if (!a) take(20, 'short', w, ids.slice(count));
      }
    }
  }
  return best;
}
function wsbOff(d, best) {
  try {
    if (!best || !best.w || d.lx == null) return 0;
    const n = d.n,
      ids = best.w.ids,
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
      distance = Math.hypot(dx, dy) || 1;
    return Math.abs((px - ax) * dy - (py - ay) * dx) / distance;
  } catch (_) {
    return 0;
  }
}
function wsbResolve(game, dragNow) {
  const r = wsbResolve0(game, dragNow);
  if (r && r.kind === 'hit' && wsbOff(dragNow, r) > 0.8) return null;
  return r;
}
function wsbResolve0(game, d) {
  d.W = wsbWords(game);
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
  playEffect('tok', { pitch: kind === 'miss' ? 0.8 : kind === 'found' ? 1.2 : 1, vol: 1.25 });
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
function wsbClaim(game, dragNow, geo, r) {
  const ids = r.w.ids;
  attempt(() => wsbOnClaim && wsbOnClaim(game, r.w.p));
  ui.g.wsbSnap = { w: r.w.p.w, geo, t: performance.now() };
  wsMsg('<b>' + esc(r.w.p.w) + '</b>', 'wsb-pv hit', 900);
  wsTry(game, ids[0], ids[ids.length - 1], { silent: true });
}
function wsbRelease(game, dragNow, s, start, geo, txt) {
  if (wsOver(game)) {
    wsbPvOff();
    wsTry(game, s, start);
    return;
  }
  const r = dragNow.moved ? wsbResolve(game, dragNow) : ((dragNow.W = wsbWords(game)), wsbEval(dragNow, s, start));
  if (r && r.kind === 'hit') wsbClaim(game, dragNow, geo, r);
  else wsbMiss(dragNow, geo, r, txt);
}
function wsbDrop(drag) {
  attempt(() => drag.el.releasePointerCapture(drag.id));
  const l = wsDragLine();
  if (l) l.setAttribute('visibility', 'hidden');
  wsbPvOff();
}
document.addEventListener('pointerdown', event => {
  /* the board, its wooden frame and the felt right beside it (never the HUD, the chips or a button) */
  const scene = event.target.closest && event.target.closest('.wgw.ws');
  if (!scene || event.target.closest('button,a,[data-act],.wghud,.wschips,.wgrow')) return;
  const element = scene.querySelector('#ws-board');
  if (!element) return;
  /* a second finger: ignored while the first is dragging, takes over when the first only rests on the board */
  if (drag && !(drag.ws && !drag.moved && event.pointerId !== drag.id)) return;
  const game = cur();
  if (!game || game.type !== 'ws' || game.status !== 'active') return;
  if (game.mode === 'speed' && !(game.times && game.times[me] && game.times[me].start && !game.times[me].end)) return;
  if (wsOver(game) || (wsTimed(game) && (!game.endsAt || wsCountdown(game)))) return;
  if (!me) {
    openModal('who');
    return;
  }
  const paper = element.querySelector('.ws-paper');
  if (!paper) return;
  const rect = paper.getBoundingClientRect(),
    pitch = rect.width / game.n;
  const dragNow = {
    ws: 1,
    id: event.pointerId,
    el: element,
    n: game.n,
    x0: rect.left,
    y0: rect.top,
    pitch,
    tx: event.clientX,
    ty: event.clientY,
    moved: false,
    shown: false,
    line: null,
    k: null,
    lock: false,
    dev: 0,
    L: game.letters,
    hit: null,
  };
  const i = wsCellAt(dragNow, event.clientX, event.clientY);
  if (i < 0) return;
  event.preventDefault();
  if (drag) wsbDrop(drag);
  attempt(() => element.setPointerCapture(event.pointerId));
  dragNow.home = dragNow.start = dragNow.end = dragNow.lastEnd = dragNow.lastStart = i;
  dragNow.lastSteps = 0;
  dragNow.cells = element.querySelectorAll('#ws-grid .cell');
  dragNow.W = wsbWords(game);
  dragNow.cands = wsbCands(dragNow);
  drag = dragNow;
  wsbNote(0);
  wsbPop(dragNow, i);
  wsbPv(dragNow);
  wsDrawDrag(dragNow, event.clientX, event.clientY, event.timeStamp);
});
document.addEventListener(
  'pointermove',
  event => {
    if (!drag || !drag.ws || event.pointerId !== drag.id) return;
    if (event.cancelable) event.preventDefault();
    wsDrawDrag(drag, event.clientX, event.clientY, event.timeStamp);
  },
  { passive: false },
);
/* pointerup, pointercancel and a lost capture all finish the selection with the last known point (never abort) */
function endDrag(event) {
  if (!drag || (event && event.pointerId != null && event.pointerId !== drag.id)) return;
  const dragNow = drag;
  drag = null;
  attempt(() => dragNow.el.releasePointerCapture(dragNow.id));
  const game = cur();
  if (dragNow.ws && game && game.type === 'ws' && game.status === 'active') {
    const element = wsDragLine(),
      hide = () => {
        if (element) element.setAttribute('visibility', 'hidden');
      },
      n = game.n;
    const cg = (start, b) => ({
      x1: (start % n) + 0.5,
      y1: Math.floor(start / n) + 0.5,
      x2: (b % n) + 0.5,
      y2: Math.floor(b / n) + 0.5,
    });
    if (dragNow.moved) {
      ui.g.wsStart = null;
      wsDot(null);
      const geo = element
        ? {
            x1: +element.getAttribute('x1'),
            y1: +element.getAttribute('y1'),
            x2: +element.getAttribute('x2'),
            y2: +element.getAttribute('y2'),
          }
        : cg(dragNow.start, dragNow.end);
      const r = wsbResolve(game, dragNow);
      if (dragNow.end === dragNow.start && !(r && r.kind === 'hit')) {
        wsFadeDrag();
        wsbPvOff();
        playEffect('tick', { vol: 0.8 });
      } else if (wsOver(game)) {
        wsbPvOff();
        wsTry(game, dragNow.start, dragNow.end);
      } else if (r && r.kind === 'hit') wsbClaim(game, dragNow, geo, r);
      else wsbMiss(dragNow, geo, r, dragNow.txt);
    } else {
      const s = ui.g.wsStart;
      /*
       * tap, tap: first tap marks the start, a second tap in line with it ends the word; a tap
       * anywhere else starts over there
       */
      if (s == null || !linePath(s, dragNow.start, n) || linePath(s, dragNow.start, n).length < 3) {
        hide();
        ui.g.wsStart = dragNow.start;
        wsDot(dragNow.start, n);
      } else if (s === dragNow.start) {
        hide();
        ui.g.wsStart = null;
        wsDot(null);
        wsbPvOff();
        playEffect('tick', { vol: 0.8 });
      } else {
        hide();
        ui.g.wsStart = null;
        wsDot(null);
        const path = linePath(s, dragNow.start, n);
        let txt = '';
        for (const i of path) txt += game.letters[i];
        wsbRelease(game, dragNow, s, dragNow.start, cg(s, dragNow.start), txt);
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
