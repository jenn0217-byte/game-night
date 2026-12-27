/* the fit styles are still on the nodes (a re-created node has none) */
function kqFit(sc) {
  const key =
    kqFitKey() +
    (sc.querySelector(':scope>.gp-bot')
      ? 'b'
      : '-'); /* the bottom bar is missing on the pick screen: the board area is taller there */
  if (sc.__kqfit === key && sc.style.height && kqFitKeep(sc)) {
    clearTimeout(KQ_FITT);
    KQ_FITT = setTimeout(() => {
      const c = cur(),
        s2 = document.querySelector('#view .gp-clue');
      if (!c || c.type !== 'clue' || route.screen !== 'game' || !s2 || drag || ui.modal) return;
      if (s2.__kqfit.slice(0, -1) !== kqFitKey() || kqFitNeed(s2)) {
        s2.__kqfit = '';
        render();
      }
    }, 250);
    return;
  }
  gpFit(sc);
  clueFit();
  sc.__kqfit = key;
}
function clueAfter(g) {
  const sc = document.querySelector('#view .gp-clue');
  if (!sc) return;
  kqFit(sc);
  {
    const sm = document.querySelector('#view .bar .drawer>summary');
    if (sm && sm.textContent !== 'Notes') {
      sm.textContent = 'Notes';
      sm.setAttribute('aria-label', 'Cards and notes');
    }
  }
  if (g.status === 'done' && !ui.g.caseShown)
    setTimeout(() => {
      ui.g.caseShown = true;
    }, 2600);
  const scene = kqScene(g);
  /*
   * pawn + weapon motion: compare with the last positions this phone saw. Tokens pulled in by a
   * suggestion wait until its scene is closed, then slide in
   */
  const key = 'gn-clue-tok-' + g.id;
  let prev = ui.g.tokPrev;
  if (!prev) {
    try {
      const v = Saved.get(key);
      if (v) prev = JSON.parse(v);
    } catch (e) {
      report(e);
    }
  }
  const nowTok = { ...g.tok, ...(g.wpn || {}) },
    from = {},
    hold = {},
    keep = {};
  if (prev) {
    Object.keys(nowTok).forEach(id => {
      const a = prev[id],
        b = nowTok[id];
      if (!a || a === b) return;
      const pulled = g.sug && b === g.sug.ask[2] && (id === g.sug.ask[0] || id === g.sug.ask[1]);
      const ptA = a[0] === 'x' ? cellXY(a.slice(1)) : roomMid(+a.slice(1));
      if (pulled && scene) {
        hold[id] = ptA;
        keep[id] = a;
        return;
      }
      let pts = null;
      if (!pulled && id[0] === 's' && !(a[0] === 'r' && b[0] === 'r')) {
        const p = cluePath(a, b);
        if (p && p.length <= 16) pts = p.map(k2 => cellXY(k2));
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
  cluePlace(g, prev ? from : null, hold);
  /* die */
  {
    const LR = g.lastRoll;
    if (LR && LR.at && g.status !== 'done') {
      const lk = 'gn-clue-lr-' + g.id + '-' + me,
        rk = g.id + ':lr:' + LR.at;
      if (kqLS(lk) < LR.at && !KQ_ROLLSEEN.has(rk)) {
        KQ_ROLLSEEN.add(rk);
        kqLS(lk, LR.at);
        const dl = LR.by !== me ? 1200 : 0;
        KQ_ROLL = { key: rk, t0: performance.now(), n: LR.n, d: LR.d, by: LR.by };
        kqDiceSnd(LR.d && LR.d.length);
        KQ_BUSY = Math.max(KQ_BUSY, performance.now() + 1100 + dl);
        setTimeout(() => {
          const c = cur();
          if (c && c.id === g.id && route.screen === 'game') render();
        }, 800);
      }
      if (KQ_ROLL && KQ_ROLL.key === rk) kqTumble(sc);
    } else if (g.status === 'active' && g.phase === 'move' && g.roll) {
      const rk = g.id + ':' + g.turns + ':' + g.roll;
      if (!KQ_ROLLSEEN.has(rk)) {
        KQ_ROLLSEEN.add(rk);
        KQ_ROLL = { key: rk, t0: performance.now(), n: g.roll };
        kqDiceSnd(g.dice === 2 ? 2 : 1);
        KQ_BUSY = Math.max(KQ_BUSY, performance.now() + 1100);
        setTimeout(() => {
          const c = cur();
          if (c && c.id === g.id && route.screen === 'game') render();
        }, 800);
      }
      if (KQ_ROLL && KQ_ROLL.key === rk) kqTumble(sc);
    }
  }
  /* the suggestion scene closes itself after a while */
  clearTimeout(KQ_SCT);
  if (scene && KQ_SC && KQ_SC.at === scene.at) {
    const left = 5200 - (performance.now() - KQ_SC.t0);
    KQ_SCT = setTimeout(
      () => {
        const c = cur();
        if (c && c.id === g.id && kqScene(c)) {
          kqSceneSeen(c, scene.at);
          render();
        }
      },
      Math.max(300, left),
    );
  }
  if (
    g.status === 'active' &&
    !g.pending &&
    g.turn === me &&
    g.phase === 'roll' &&
    !ui.g.cHinted &&
    gpOnce('gn-clue-hint2')
  ) {
    ui.g.cHinted = 1;
    sc.insertAdjacentHTML('beforeend', '<div class="gp-hint">Roll, then tap a glowing square or a room</div>');
    setTimeout(() => {
      const e = sc.querySelector('.gp-hint');
      if (e) e.remove();
    }, 3600);
  }
  if (ui.g.cSent && Date.now() - ui.g.cSent < 900) {
    clearTimeout(ui.g.cT);
    ui.g.cT = setTimeout(() => {
      const c = cur();
      if (c && c.id === g.id) render();
    }, 950);
  }
}
const clueDie = (n, cls = '', g) => {
  const F = g ? kqFaces(g) : [n];
  return F.map((f, i) => `<span class="cdie ${cls}"${i ? '' : ' id="clue-die"'}>${pipsHtml(f)}</span>`).join('');
};
const gnMk = (k, h, i, z) => (window.markPiece ? window.markPiece(k, h, i, z) : h);
/* the header drawer is closed almost always: its panels are only brought up to date while it is open */
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d && d.open && d.matches && d.matches('#view .bar details.drawer')) {
      const c = cur();
      if (c && c.type === 'clue' && route.screen === 'game') {
        ui.drawerOpen = true;
        render();
      }
    }
  },
  true,
);
