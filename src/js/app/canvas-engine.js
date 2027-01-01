/* CANVAS ENGINE (shared by sports games) */
const canvasGame = { cur: null };
function mountCanvas(game, spec) {
  const host = document.getElementById('cv-host');
  if (!host) return;
  let current = canvasGame.cur;
  if (!current || current.id !== game.id) {
    closeCanvas();
    const canvas = document.createElement('canvas');
    canvas.className = 'gcv';
    current = {
      id: game.id,
      spec,
      canvas,
      ctx: canvas.getContext('2d'),
      s: 1,
      dpr: 1,
      st: {},
      alive: true,
      last: performance.now(),
    };
    canvasGame.cur = current;
    const toW = event => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) / current.s,
        y: (event.clientY - rect.top) / current.s,
        t: performance.now(),
      };
    };
    canvas.addEventListener('pointerdown', event => {
      if (!spec.down) return;
      event.preventDefault();
      attempt(() => canvas.setPointerCapture(event.pointerId));
      spec.down(current, toW(event), cur());
    });
    canvas.addEventListener('pointermove', event => {
      if (spec.move) {
        event.preventDefault();
        spec.move(current, toW(event), cur());
      }
    });
    const onRelease = e => {
      if (spec.up) spec.up(current, toW(e), cur());
    };
    canvas.addEventListener('pointerup', onRelease);
    canvas.addEventListener('pointercancel', onRelease);
    spec.init(current, game);
    const loop = t => {
      if (!current.alive) return;
      const dt = Math.min(0.05, Math.max(0, (t - current.last) / 1000));
      current.last = t;
      if (spec.step) spec.step(current, dt);
      if (current.ctx) {
        const ctx = current.ctx;
        ctx.setTransform(current.dpr * current.s, 0, 0, current.dpr * current.s, 0, 0);
        spec.draw(current, ctx);
      }
      current.raf = requestAnimationFrame(loop);
    };
    current.raf = requestAnimationFrame(loop);
  }
  if (current.canvas.parentNode !== host) host.appendChild(current.canvas);
  const width = host.clientWidth || 340,
    ch = Math.round((width * spec.H) / spec.W),
    dpr = Math.min(2, window.devicePixelRatio || 1);
  current.s = width / spec.W;
  current.dpr = dpr;
  if (current.canvas.width !== Math.round(width * dpr) || current.canvas.height !== Math.round(ch * dpr)) {
    current.canvas.width = Math.round(width * dpr);
    current.canvas.height = Math.round(ch * dpr);
  }
  current.canvas.style.width = width + 'px';
  current.canvas.style.height = ch + 'px';
  spec.sync(current, game);
}
function closeCanvas() {
  const current = canvasGame.cur;
  if (!current) return;
  current.alive = false;
  cancelAnimationFrame(current.raf);
  if (current.canvas.parentNode) current.canvas.parentNode.removeChild(current.canvas);
  canvasGame.cur = null;
}
window.addEventListener('resize', () => {
  const g = cur();
  if (canvasGame.cur && g && G[g.type] && G[g.type].cv) mountCanvas(g, G[g.type].cv);
});
function ballHit(a, pin, e) {
  const dx = pin.x - a.x,
    dy = pin.y - a.y,
    distance = Math.hypot(dx, dy),
    m = a.r + pin.r;
  if (distance === 0 || distance >= m) return false;
  const nx = dx / distance,
    ny = dy / distance,
    ia = 1 / (a.m || 1),
    ib = 1 / (pin.m || 1),
    o = (m - distance) / (ia + ib);
  a.x -= nx * o * ia;
  a.y -= ny * o * ia;
  pin.x += nx * o * ib;
  pin.y += ny * o * ib;
  const rv = (pin.vx - a.vx) * nx + (pin.vy - a.vy) * ny;
  if (rv < 0) {
    const j = (-(1 + e) * rv) / (ia + ib);
    a.vx -= j * nx * ia;
    a.vy -= j * ny * ia;
    pin.vx += j * nx * ib;
    pin.vy += j * ny * ib;
  }
  return true;
}
function segHit(ball, x1, y1, x2, y2, e) {
  const dx = x2 - x1,
    dy = y2 - y1,
    L = dx * dx + dy * dy;
  let t = L ? ((ball.x - x1) * dx + (ball.y - y1) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  const px = x1 + dx * t,
    py = y1 + dy * t;
  let nx = ball.x - px,
    ny = ball.y - py;
  const distance = Math.hypot(nx, ny);
  if (distance >= ball.r || distance === 0) return false;
  nx /= distance;
  ny /= distance;
  ball.x = px + nx * ball.r;
  ball.y = py + ny * ball.r;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + e) * vn * nx;
    ball.vy -= (1 + e) * vn * ny;
  }
  return true;
}
function damp(o, k, c, h) {
  const distance = Math.hypot(o.vx, o.vy);
  if (distance > 0) {
    const ns = Math.max(0, distance - (distance * k + c) * h);
    o.vx *= ns / distance;
    o.vy *= ns / distance;
  }
}
function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
/* a white sign with rounded ends in a game's picture, like the signs around it */
function whiteSign(ctx, text, x, y, size = 4) {
  ctx.save();
  const font = px => `600 ${px}px Fredoka,Nunito,sans-serif`;
  ctx.font = font(size);
  const wide = ctx.measureText(text).width;
  if (wide > 70) ctx.font = font((size * 70) / wide);
  const w = Math.min(70, wide) + size * 2.6,
    h = size * 2.3;
  roundedRect(ctx, x - w / 2, y - h / 2 + 0.5, w, h, h / 2);
  ctx.fillStyle = 'rgba(60,20,45,.22)';
  ctx.fill();
  roundedRect(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2A2D3A';
  ctx.fillText(text, x, y + size * 0.06);
  ctx.restore();
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}
const PLAYER_COLORS = { p1: '#FF2D87', p2: '#1F6BFF' };
/* pink is her colour unless she picks another; everyone else starts with their seat's colour */
function wantsPink(p) {
  try {
    return /^krystal/i.test(String(nameOf(p)).trim());
  } catch (_) {
    return p === 'p2';
  }
}
function gameColorIndex(p) {
  const char = (window.chars || {})[p] || {};
  if (typeof char.gcol === 'number' && GAME_COLORS[char.gcol]) return char.gcol;
  return wantsPink(p) || (p === 'p2' && !wantsPink('p1')) ? 0 : 1;
}
function applyGameColor() {
  attempt(() => {
    let a = gameColorIndex('p1'),
      b = gameColorIndex('p2');
    if (a === b) {
      const kp = wantsPink('p2') ? 'p2' : wantsPink('p1') ? 'p1' : 'p1',
        ot = kp === 'p1' ? 'p2' : 'p1',
        alt = a === 1 ? 0 : 1;
      const fb = GAME_COLORS.findIndex((_, i) => i !== a && i === alt);
      if (ot === 'p1') a = fb;
      else b = fb;
    }
    PLAYER_COLORS.p1 = GAME_COLORS[a];
    PLAYER_COLORS.p2 = GAME_COLORS[b];
    const style = document.documentElement.style;
    for (const k of ['p1', 'p2']) {
      const c = PLAYER_COLORS[k];
      style.setProperty('--' + k + 'c', c);
      style.setProperty('--' + k, c);
      style.setProperty('--' + k + '-soft', `color-mix(in srgb,${c} 14%,var(--bg,#fff))`);
      style.setProperty('--' + k + '-hl', `color-mix(in srgb,${c} 24%,transparent)`);
    }
  });
}
/* colour is picked in the character maker and saved with the character */
function gameColorPicker(E) {
  const who = E.who,
    opponent = other(who),
    cur = typeof E.d.gcol === 'number' && GAME_COLORS[E.d.gcol] ? E.d.gcol : gameColorIndex(who),
    th = gameColorIndex(opponent),
    on = String(nameOf(opponent) || '').trim(),
    oi = (on[0] || '?').toUpperCase();
  const h = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const sw = GAME_COLORS.map((c, i) => {
    const sel = i === cur,
      t = i === th,
      lock = t;
    return `<button type="button" class="gcesw${sel ? ' on' : ''}${lock ? ' tk' : ''}" style="--c:${c}" data-gced="${i}" aria-label="${GAME_COLOR_NAMES[i]}${t ? ', taken by ' + h(on) : ''}" aria-pressed="${sel}"${lock ? ' disabled' : ''}>${t ? `<i>${h(oi)}</i>` : ''}</button>`;
  }).join('');
  return `<div class="gced"><p class="chlbl">Your color</p><div class="gcesws">${sw}</div><p class="chnote">${GAME_COLOR_NAMES[cur]} shows on your pieces, scores and turns in every game. It stays until you change it here. ${h(on)} has ${GAME_COLOR_NAMES[th]}, so it is taken.</p></div>`;
}
document.addEventListener(
  'click',
  event => {
    const target = event.target.closest && event.target.closest('#chx [data-gced]');
    if (!target) return;
    event.stopPropagation();
    event.preventDefault();
    if (target.disabled) return;
    const editor = CH.editing();
    if (!editor || !editor.d) return;
    editor.hist.push(JSON.stringify(editor.d));
    {
      const og = typeof editor.d.gcol === 'number' ? editor.d.gcol : gameColorIndex(editor.who);
      if (editor.d.tc == null || editor.d.tc === GAME_COLOR_TOPS[og])
        editor.d.tc = GAME_COLOR_TOPS[+target.dataset.gced];
    }
    editor.d.gcol = +target.dataset.gced;
    editor.dirty = true;
    playSound('tap');
    navigator.vibrate(8);
    CH.paint();
  },
  true,
);
(function () {
  const style = document.createElement('style');
  style.textContent = `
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
  document.head.appendChild(style);
})();
function setGameColor(...args) {
  return throughSteps(setGameColor, plainSetGameColor, args);
}
async function plainSetGameColor(v) {
  const p = me || 'p1';
  const cur = (window.chars || {})[p] || {};
  const ft = cur.tc == null || cur.tc === GAME_COLOR_TOPS[gameColorIndex(p)] ? { tc: GAME_COLOR_TOPS[+v] } : {};
  await withinTime(store.setChar(p, { ...cur, gcol: +v, ...ft }));
  applyGameColor();
  render();
  attempt(() => renderModal());
}

const shotId = () => Math.random().toString(36).slice(2, 10);
