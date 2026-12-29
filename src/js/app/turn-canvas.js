/* TURN CANVAS helper (a full-height canvas in the usual game header; world is 100 wide, y grows down, H from the screen) */
const TCV = { id: null, S: null, loop: 0 };
function tcvShell(game, title, cls, cap, note, av1, av2, foot) {
  const opp = other(me);
  return `${head(title)}<div class="tsc tcvsc ${cls}"><div class="thud">${tttAv(me, 'You', '', av1, '')}<div class="tmid">${cap}<small class="tnote" id="tcvnote">${note}</small></div>${tttAv(opp, nm(opp), '', av2, '')}</div><div class="tcvhost" id="tcvhost"><canvas id="tcvcv"></canvas></div>${foot || ''}</div>`;
}
function tcvCap(game, yourCap, waitCap) {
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
function tcvFoot(game, key) {
  return game.status === 'done'
    ? `<div class="tfoot tcvfoot">${wgAgain(game, `<button class="btn" data-act="${key}-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
    : '';
}
function tcvMount(game, d) {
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
  if (TCV.id !== game.id || !TCV.S || TCV.S.key !== game.type) {
    TCV.id = game.id;
    TCV.S = { key: game.type, fx: [], t: 0 };
    d.init(TCV.S, game);
  }
  const state = TCV.S;
  state.k = width / 100;
  state.dpr = dpr;
  state.H = height / state.k;
  state.g = game;
  d.sync?.(state, game);
  const pt = event => {
    const rect = element.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * state.H,
    };
  };
  element.addEventListener('pointerdown', event => {
    event.preventDefault();
    attempt(() => element.setPointerCapture(event.pointerId));
    d.down?.(TCV.S, pt(event));
  });
  element.addEventListener('pointermove', event => {
    if (event.buttons || event.pointerType === 'touch') d.move?.(TCV.S, pt(event));
  });
  const onRelease = e => {
    d.up?.(TCV.S, pt(e));
  };
  element.addEventListener('pointerup', onRelease);
  element.addEventListener('pointercancel', onRelease);
  if (!TCV.loop) {
    TCV.loop = 1;
    let last = performance.now();
    const tick = t => {
      const element = document.getElementById('tcvcv');
      if (!element || !TCV.S) {
        TCV.loop = 0;
        return;
      }
      const state = TCV.S,
        dd = TCVD[state.key];
      if (!dd) {
        TCV.loop = 0;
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
      const ctx = element.getContext('2d');
      ctx.setTransform(state.k * state.dpr, 0, 0, state.k * state.dpr, 0, 0);
      try {
        dd.draw(ctx, state, t);
      } catch (error) {
        for (let i = 0; i < 20; i++) ctx.restore();
        ctx.setTransform(state.k * state.dpr, 0, 0, state.k * state.dpr, 0, 0);
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        console.error('game draw', error);
      }
      if (window.arcadeGlow) arcadeGlow(ctx.canvas, t);
      for (const f of state.fx) {
        const e = (t - f.t) / 900;
        if (e > 1) continue;
        ctx.globalAlpha = Math.min(1, 2 - 2 * e);
        ctx.font = mgFont(f.big ? 6 : 3.8, 900);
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
const TCVD = {};
function tcvPop(state, txt, x, y, col, big) {
  state.fx.push({ txt, x, y, col, big, t: performance.now() });
}
function tcvRng(seed) {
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
