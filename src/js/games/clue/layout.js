/* the fit styles are still on the nodes (a re-created node has none) */
function fitClueBoard(element) {
  const key = clueFitKey() + (element.querySelector(':scope>.gp-bot') ? 'b' : '-'); // the bottom bar is missing on the pick screen: the board area is taller there
  if (element.fittedFor === key && element.style.height && keepClueFit(element)) {
    clearTimeout(clueFitTimer);
    clueFitTimer = setTimeout(() => {
      const game = cur(),
        element = document.querySelector('#view .gp-clue');
      if (!game || game.type !== 'clue' || route.screen !== 'game' || !element || drag || ui.modal) return;
      if (element.fittedFor.slice(0, -1) !== clueFitKey() || clueFitNeeded(element)) {
        element.fittedFor = '';
        render();
      }
    }, 250);
    return;
  }
  fitGameHeight(element);
  clueFit();
  element.fittedFor = key;
}
function clueAfter(game) {
  const element = document.querySelector('#view .gp-clue');
  if (!element) return;
  fitClueBoard(element);
  {
    const element = document.querySelector('#view .bar .drawer>summary');
    if (element && element.textContent !== 'Notes') {
      element.textContent = 'Notes';
      element.setAttribute('aria-label', 'Cards and notes');
    }
  }
  if (game.status === 'done' && !ui.g.caseShown)
    setTimeout(() => {
      ui.g.caseShown = true;
    }, 2600);
  const scene = clueScene(game);
  /*
   * pawn + weapon motion: compare with the last positions this phone saw. Tokens pulled in by a
   * suggestion wait until its scene is closed, then slide in
   */
  const key = 'gn-clue-tok-' + game.id;
  let prev = ui.g.tokPrev;
  if (!prev) {
    attempt(() => {
      const v = Saved.get(key);
      if (v) prev = JSON.parse(v);
    });
  }
  const nowTok = { ...game.tok, ...(game.wpn || {}) },
    from = {},
    hold = {},
    keep = {};
  if (prev) {
    Object.keys(nowTok).forEach(id => {
      const a = prev[id],
        b = nowTok[id];
      if (!a || a === b) return;
      const pulled = game.sug && b === game.sug.ask[2] && (id === game.sug.ask[0] || id === game.sug.ask[1]);
      const ptA = a[0] === 'x' ? cellPosition(a.slice(1)) : roomMid(+a.slice(1));
      if (pulled && scene) {
        hold[id] = ptA;
        keep[id] = a;
        return;
      }
      let pts = null;
      if (!pulled && id[0] === 's' && !(a[0] === 'r' && b[0] === 'r')) {
        const p = cluePath(a, b);
        if (p && p.length <= 16) pts = p.map(k2 => cellPosition(k2));
      }
      if (!pts) {
        pts = [ptA];
      }
      from[id] = pts;
    });
  }
  const store = { ...nowTok, ...keep };
  ui.g.tokPrev = store;
  Saved.set(key, JSON.stringify(store));
  cluePlace(game, prev ? from : null, hold);
  /* die */
  {
    const lastRoll = game.lastRoll;
    if (lastRoll && lastRoll.at && game.status !== 'done') {
      const lk = 'gn-clue-lr-' + game.id + '-' + me,
        rk = game.id + ':lr:' + lastRoll.at;
      if (clueSceneStore(lk) < lastRoll.at && !clueRollsSeen.has(rk)) {
        clueRollsSeen.add(rk);
        clueSceneStore(lk, lastRoll.at);
        const dl = lastRoll.by !== me ? 1200 : 0;
        clueRoll = { key: rk, t0: performance.now(), n: lastRoll.n, d: lastRoll.d, by: lastRoll.by };
        clueDiceSound(lastRoll.d && lastRoll.d.length);
        clueIsBusy = Math.max(clueIsBusy, performance.now() + 1100 + dl);
        setTimeout(() => {
          const gameState = cur();
          if (gameState && gameState.id === game.id && route.screen === 'game') render();
        }, 800);
      }
      if (clueRoll && clueRoll.key === rk) clueTumble(element);
    } else if (game.status === 'active' && game.phase === 'move' && game.roll) {
      const rk = game.id + ':' + game.turns + ':' + game.roll;
      if (!clueRollsSeen.has(rk)) {
        clueRollsSeen.add(rk);
        clueRoll = { key: rk, t0: performance.now(), n: game.roll };
        clueDiceSound(game.dice === 2 ? 2 : 1);
        clueIsBusy = Math.max(clueIsBusy, performance.now() + 1100);
        setTimeout(() => {
          const gameState = cur();
          if (gameState && gameState.id === game.id && route.screen === 'game') render();
        }, 800);
      }
      if (clueRoll && clueRoll.key === rk) clueTumble(element);
    }
  }
  /* the suggestion scene closes itself after a while */
  clearTimeout(clueSceneTimer);
  if (scene && clueSceneShown && clueSceneShown.at === scene.at) {
    const left = 5200 - (performance.now() - clueSceneShown.t0);
    clueSceneTimer = setTimeout(
      () => {
        const gameState = cur();
        if (gameState && gameState.id === game.id && clueScene(gameState)) {
          clueSceneSeen(gameState, scene.at);
          render();
        }
      },
      Math.max(300, left),
    );
  }
  if (
    game.status === 'active' &&
    !game.pending &&
    game.turn === me &&
    game.phase === 'roll' &&
    !ui.g.cHinted &&
    showOnce('gn-clue-hint2')
  ) {
    ui.g.cHinted = 1;
    element.insertAdjacentHTML('beforeend', '<div class="gp-hint">Roll, then tap a glowing square or a room</div>');
    setTimeout(() => {
      const box = element.querySelector('.gp-hint');
      if (box) box.remove();
    }, 3600);
  }
  if (ui.g.cSent && Date.now() - ui.g.cSent < 900) {
    clearTimeout(ui.g.cT);
    ui.g.cT = setTimeout(() => {
      const gameState = cur();
      if (gameState && gameState.id === game.id) render();
    }, 950);
  }
}
const clueDie = (n, cls = '', game) => {
  const F = game ? clueFaces(game) : [n];
  return F.map((f, i) => `<span class="cdie ${cls}"${i ? '' : ' id="clue-die"'}>${pipsHtml(f)}</span>`).join('');
};
const markedPiece = (k, h, i, z) => (window.markPiece ? window.markPiece(k, h, i, z) : h);
/* the header drawer is closed almost always: its panels are only brought up to date while it is open */
document.addEventListener(
  'toggle',
  event => {
    const target = event.target;
    if (target && target.open && target.matches && target.matches('#view .bar details.drawer')) {
      const game = cur();
      if (game && game.type === 'clue' && route.screen === 'game') {
        ui.drawerOpen = true;
        render();
      }
    }
  },
  true,
);
