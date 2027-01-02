/* TURN CANVAS helper (a full-height canvas in the usual game header; world is 100 wide, y grows down, H from the screen) */
const turnCanvas = { id: null, S: null, loop: 0 };
window.turnCanvasState = () => turnCanvas.S;
function turnCanvasHtml(game, title, cls, cap, note, av1, av2, foot) {
  const opp = other(me);
  return `${head(title)}<div class="tsc tcvsc ${cls}"><div class="thud">${ticTacToePlayerBadge(me, 'You', '', av1, '')}<div class="tmid">${cap}<small class="tnote" id="tcvnote">${note}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', av2, '')}</div><div class="tcvhost" id="tcvhost"><canvas id="tcvcv"></canvas></div>${foot || ''}</div>`;
}
function turnCanvasCaption(game, yourCap, waitCap) {
  const opp = other(me);
  if (game.status === 'done')
    return game.winner === 'tie'
      ? '<span class="tcap">It’s a tie!</span>'
      : game.winner === me
        ? '<span class="tcap win">You won!</span>'
        : `<span class="tcap lose">${esc(nameOf(game.winner))} won!</span>`;
  return yourCap
    ? `<span class="tcap go">${yourCap}</span>`
    : `<span class="tcap">${waitCap || 'Waiting for ' + esc(nameOf(opp)) + '...'}</span>`;
}
function turnCanvasFoot(game, key) {
  return game.status === 'done'
    ? `<div class="tfoot tcvfoot">${rematchButton(game, `<button class="btn" data-act="${key}-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
    : '';
}
/*
 * While a finger is on the picture the page waits with news: drawing it again now would put a new canvas under the
 * finger, and the game would never hear that it let go. What waited is drawn as soon as the finger is up.
 */
function keepPageWhileHeld(finger) {
  ui.penDown = true;
  const ends = ['pointerup', 'pointercancel', 'blur'];
  const onEnd = event => {
    if (event.type !== 'blur' && event.pointerId !== finger) return;
    for (const kind of ends) removeEventListener(kind, onEnd);
    ui.penDown = false;
    if (!ui.needRender) return;
    ui.needRender = false;
    render();
  };
  for (const kind of ends) addEventListener(kind, onEnd);
}
function mountTurnCanvas(game, d) {
  const element = document.getElementById('tcvcv'),
    host = document.getElementById('tcvhost'),
    sc = host && host.closest('.tsc');
  if (!element || !sc) return;
  const viewport = window.visualViewport,
    vh = viewport ? viewport.height : innerHeight,
    top = sc.getBoundingClientRect().top,
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  sc.style.height = Math.max(420, Math.floor(vh - top - pb)) + 'px';
  const width = host.clientWidth || 360,
    height = host.clientHeight || 500,
    dpr = Math.min(2, devicePixelRatio || 1);
  element.width = Math.round(width * dpr);
  element.height = Math.round(height * dpr);
  element.style.width = width + 'px';
  element.style.height = height + 'px';
  if (turnCanvas.id !== game.id || !turnCanvas.S || turnCanvas.S.key !== game.type) {
    turnCanvas.id = game.id;
    turnCanvas.S = { key: game.type, fx: [], t: 0 };
    d.init(turnCanvas.S, game);
  }
  const state = turnCanvas.S;
  // a game may show more than its 100 steps on a wide page: `ext` more on each side
  const units = d.unitsWide ? d.unitsWide(width, height) : 100;
  if (d.unitsWide) state.ext = (units - 100) / 2;
  state.k = width / units;
  state.dpr = dpr;
  state.H = height / state.k;
  state.g = game;
  d.sync?.(state, game);
  const pt = event => {
    const rect = element.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * units - (units - 100) / 2,
      y: ((event.clientY - rect.top) / rect.height) * state.H,
      id: event.pointerId,
    };
  };
  element.addEventListener('pointerdown', event => {
    event.preventDefault();
    attempt(() => element.setPointerCapture(event.pointerId));
    keepPageWhileHeld(event.pointerId);
    d.down?.(turnCanvas.S, pt(event));
  });
  element.addEventListener('pointermove', event => {
    if (event.buttons || event.pointerType === 'touch') d.move?.(turnCanvas.S, pt(event));
  });
  const onRelease = e => {
    d.up?.(turnCanvas.S, pt(e));
  };
  element.addEventListener('pointerup', onRelease);
  element.addEventListener('pointercancel', onRelease);
  if (!turnCanvas.loop) {
    turnCanvas.loop = 1;
    let last = performance.now();
    const tick = t => {
      const element = document.getElementById('tcvcv');
      if (!element || !turnCanvas.S) {
        turnCanvas.loop = 0;
        return;
      }
      const state = turnCanvas.S,
        dd = turnCanvasGames[state.key];
      if (!dd) {
        turnCanvas.loop = 0;
        return;
      }
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      state.t += dt;
      try {
        dd.step?.(state, dt);
      } catch (error) {
        console.error('game step', error);
      }
      const ctx = element.getContext('2d'),
        aside = dd.unitsWide ? state.ext * state.k * state.dpr : 0;
      ctx.setTransform(state.k * state.dpr, 0, 0, state.k * state.dpr, aside, 0);
      try {
        dd.draw(ctx, state, t);
      } catch (error) {
        for (let i = 0; i < 20; i++) ctx.restore();
        ctx.setTransform(state.k * state.dpr, 0, 0, state.k * state.dpr, aside, 0);
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        console.error('game draw', error);
      }
      if (window.arcadeGlow) arcadeGlow(ctx.canvas, t);
      for (const f of state.fx) {
        const e = (t - f.t) / 900;
        if (e > 1) continue;
        ctx.globalAlpha = Math.min(1, 2 - 2 * e);
        ctx.font = golfFont(f.big ? 6 : 3.8, 900);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = 'rgba(0,0,0,.5)';
        ctx.strokeText(f.txt, f.x, f.y - e * 8);
        ctx.fillStyle = f.col || '#fff';
        ctx.fillText(f.txt, f.x, f.y - e * 8);
        ctx.globalAlpha = 1;
      }
      state.fx = state.fx.filter(f => t - f.t < 900);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
const turnCanvasGames = {};
function popText(state, txt, x, y, col, big) {
  state.fx.push({ txt, x, y, col, big, t: performance.now() });
}
function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
