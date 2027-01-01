/* board zoom: pinch, drag when zoomed, double-tap, +/- and ⤢, for the board games. Per game on this phone. */
const ZOOM_BOARDS = { clue: '.cbw', race: '.raceb', trail: '.cdl-bw', slides: '.slbw' },
  /* the zoom buttons stand in the bar under the board here, never on the board */
  ZOOM_BUTTONS_IN_BAR = ['trail', 'slides'],
  ZOOM_IN_ONE_STEP = [...ZOOM_BUTTONS_IN_BAR, 'race'],
  boardZooms = {};
function boardZoomOf(gid) {
  if (!boardZooms[gid]) {
    let z = Saved.json('gn-bz-' + gid, null);
    boardZooms[gid] = z && z.s ? z : { s: 1, x: 0, y: 0 };
  }
  return boardZooms[gid];
}
function saveBoardZoom(id) {
  Saved.set('gn-bz-' + id, JSON.stringify(boardZooms[id]));
}
/* keeps the board in its frame: an edge of the board never comes further in than the edge of the frame */
function clampBoardZoom(z, board, frame) {
  z.s = Math.max(1, Math.min(3, z.s));
  const [width, height] = [board.offsetWidth, board.offsetHeight],
    [left, top] = [board.offsetLeft, board.offsetTop],
    growX = ((z.s - 1) * width) / 2,
    growY = ((z.s - 1) * height) / 2;
  z.x = Math.max(-Math.max(0, growX - (frame.clientWidth - left - width)), Math.min(Math.max(0, growX - left), z.x));
  z.y = Math.max(-Math.max(0, growY - (frame.clientHeight - top - height)), Math.min(Math.max(0, growY - top), z.y));
  if (z.s <= 1.001) {
    z.s = 1;
    z.x = 0;
    z.y = 0;
  }
}
function boardZoom(game) {
  const sel = ZOOM_BOARDS[game.type];
  if (!sel) return;
  const element = document.querySelector('#view ' + sel);
  if (!element) return;
  const box = element.parentElement,
    host = ZOOM_BUTTONS_IN_BAR.includes(game.type) ? box.parentElement : box;
  const z = boardZoomOf(game.id);
  const apply = () => {
    element.style.transformOrigin = '50% 50%';
    box.closest('.gp')?.classList.toggle('board-zoomed', z.s > 1);
    element.style.transform = z.s > 1 ? `translate(${z.x}px,${z.y}px) scale(${z.s})` : '';
    btns.querySelector('.fit').hidden = z.s <= 1;
    if (btns.children[1]) btns.children[1].hidden = z.s <= 1;
    box.style.touchAction = z.s > 1 ? 'none' : 'pan-y';
    const ov = z.s > 1 || element._bzE || !box.classList.contains('bzfree') ? 'hidden' : 'visible';
    if (box.style.overflow !== ov) box.style.overflow = ov;
  };
  /* buttons and double-tap ease (time-based CSS transition), not under Reduce Motion */
  const BZTR = 'transform .22s cubic-bezier(.22,.8,.3,1)';
  let reducedMotion = LESS_MOTION;
  if (!reducedMotion && !element._bzI) {
    element._bzI = 1;
    element.style.transition = BZTR;
  }
  const ease = () => {
    if (reducedMotion) {
      apply();
      return;
    }
    element._bzE = 1;
    element.style.transition = BZTR;
    apply();
    clearTimeout(element._bzT);
    element._bzT = setTimeout(() => {
      element._bzE = 0;
      apply();
    }, 250);
  };
  if (!box._bzp) {
    box._bzp = 1;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  }
  /* moves the view so that a pawn stands in the middle */
  const lookAt = pawn => {
    const board = element.getBoundingClientRect(),
      rect = pawn.getBoundingClientRect(),
      seen = board.width / element.offsetWidth || 1;
    z.x = ((board.left + board.width / 2 - rect.left - rect.width / 2) / seen) * z.s;
    z.y = ((board.top + board.height / 2 - rect.top - rect.height / 2) / seen) * z.s;
  };
  let btns = host.querySelector(':scope > .bzbtns');
  if (!btns) {
    btns = document.createElement('div');
    btns.className = 'bzbtns';
    btns.innerHTML =
      '<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" class="fit" aria-label="Show the whole board">⤢</button>';
    host.appendChild(btns);
    const [bi, bo, bf] = btns.querySelectorAll('button');
    const step = f => {
      z.s *= f;
      z.x *= f;
      z.y *= f;
      clampBoardZoom(z, element, box);
      saveBoardZoom(game.id);
      ease();
    };
    bi.addEventListener('click', event => {
      event.stopPropagation();
      const mine = z.s === 1 && host.querySelector(`.rpw.mv, #slpw-${me}, #cdl-pw-${me}`);
      if (mine) lookAt(mine);
      step(ZOOM_IN_ONE_STEP.includes(game.type) ? 1.8 : 1.4);
    });
    bo.addEventListener('click', event => {
      event.stopPropagation();
      step(1 / 1.4);
    });
    bf.addEventListener('click', event => {
      event.stopPropagation();
      z.s = 1;
      z.x = 0;
      z.y = 0;
      saveBoardZoom(game.id);
      ease();
    });
  }
  apply();
  if (element._bz) return;
  element._bz = 1;
  const pts = new Map();
  let state = null,
    moved = false;
  box.addEventListener('pointerdown', event => {
    if (event.target.closest('.bzbtns')) return;
    if (element._bzE) {
      clearTimeout(element._bzT);
      element._bzE = 0;
    }
    element.style.transition = 'none';
    pts.set(event.pointerId, [event.clientX, event.clientY]);
    moved = false;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      state = {
        d: Math.hypot(a[0] - b[0], a[1] - b[1]),
        s: z.s,
        x: z.x,
        y: z.y,
        cx: (a[0] + b[0]) / 2,
        cy: (a[1] + b[1]) / 2,
      };
    } else state = { px: event.clientX, py: event.clientY, x: z.x, y: z.y };
  });
  box.addEventListener(
    'pointermove',
    event => {
      if (!pts.has(event.pointerId) || !state) return;
      pts.set(event.pointerId, [event.clientX, event.clientY]);
      if (pts.size >= 2 && state.d) {
        const [a, b] = [...pts.values()],
          distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
        z.s = (state.s * distance) / state.d;
        z.x = state.x + ((a[0] + b[0]) / 2 - state.cx);
        z.y = state.y + ((a[1] + b[1]) / 2 - state.cy);
        moved = true;
        event.preventDefault();
      } else if (z.s > 1 && state.px != null) {
        const dx = event.clientX - state.px,
          dy = event.clientY - state.py;
        if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
        if (moved) {
          z.x = state.x + dx;
          z.y = state.y + dy;
          event.preventDefault();
        }
      } else return;
      clampBoardZoom(z, element, box);
      apply();
    },
    { passive: false },
  );
  /* closer up, the view goes along when a pawn walks out of sight */
  if (ZOOM_IN_ONE_STEP.includes(game.type)) {
    const stood = {};
    const timer = setInterval(() => {
      if (!element.isConnected) return clearInterval(timer);
      const camera = element.querySelector('.slcam');
      if (z.s <= 1 || pts.size || document.hidden || (camera && camera.style.transform.includes('scale'))) return;
      const frame = box.getBoundingClientRect();
      for (const pawn of element.querySelectorAll('.slpw, .cdl-pw, .rpw')) {
        const spot = pawn.style.transform || pawn.getAttribute('transform');
        if (stood[pawn.id] === spot) continue;
        const known = pawn.id in stood;
        stood[pawn.id] = spot;
        const rect = pawn.getBoundingClientRect(),
          edge = 24;
        if (
          !known ||
          (rect.left > frame.left + edge &&
            rect.right < frame.right - edge &&
            rect.top > frame.top + edge &&
            rect.bottom < frame.bottom - edge)
        )
          continue;
        lookAt(pawn);
        clampBoardZoom(z, element, box);
        ease();
        break;
      }
    }, 300);
  }
  const onRelease = event => {
    const had = pts.delete(event.pointerId);
    if (had && !pts.size) {
      if (moved) {
        saveBoardZoom(game.id);
        box._sw = Date.now();
      }
      state = null;
      moved = false;
      if (!reducedMotion) element.style.transition = BZTR;
    }
  };
  box.addEventListener('pointerup', onRelease);
  box.addEventListener('pointercancel', onRelease);
  box.addEventListener(
    'click',
    event => {
      if (box._sw && Date.now() - box._sw < 350) {
        event.stopPropagation();
        event.preventDefault();
      }
    },
    true,
  );
  box.addEventListener('dblclick', event => {
    if (event.target.closest('.bzbtns')) return;
    if (event.target.closest('[data-act$="-tap"]')) return;
    if (performance.now() - (window.boardTouchedAt || 0) < 700) return;
    const rect = box.getBoundingClientRect();
    if (z.s > 1.05) {
      z.s = 1;
      z.x = 0;
      z.y = 0;
    } else {
      z.s = 2;
      z.x = -(event.clientX - rect.left - rect.width / 2);
      z.y = -(event.clientY - rect.top - rect.height / 2);
    }
    clampBoardZoom(z, element, box);
    saveBoardZoom(game.id);
    ease();
  });
  apply();
}
