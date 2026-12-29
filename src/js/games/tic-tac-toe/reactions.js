/* the two faces react to what just happened, on both phones */
(() => {
  const ON = ['ttt', 'uttt', 'dots', 'mancala'],
    M = {},
    SEE = {};
  let tid = 0;
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  const two = (b, c) =>
    lines.some(line => {
      const v = line.map(i => b[i]);
      return v.filter(x => x === c).length === 2 && v.includes('.');
    });
  const cnt = (s, c) => [...s].filter(x => x === c).length,
    op = p => (p === 'p1' ? 'p2' : 'p1');
  const snap = game =>
    game.type === 'mancala'
      ? JSON.stringify(game.mv || 0)
      : game.type === 'dots'
        ? JSON.stringify([Object.keys(game.lines || {}).length, Object.values(game.boxes || {}).sort()])
        : game.b;
  function mood(game, options) {
    const type = game.type,
      set = (p, a, b) => ({ [p]: a, [op(p)]: b });
    if (game.status === 'done') return null;
    if (type === 'ttt') {
      const c = cnt(game.b, 'X') > cnt(options.b, 'X') ? 'X' : 'O',
        p = (game.x === 'p1') === (c === 'X') ? 'p1' : 'p2';
      return two(game.b, c) ? set(p, 'smug', 'shocked') : set(p, 'happy', '');
    }
    if (type === 'uttt') {
      const c = cnt(game.b, 'X') > cnt(options.b, 'X') ? 'X' : 'O',
        p = (game.x === 'p1') === (c === 'X') ? 'p1' : 'p2';
      if (cnt(game.W, c) > cnt(options.W, c)) return set(p, 'cheer', 'shocked');
      const k = Math.floor(game.last / 9);
      return two(game.b.slice(k * 9, k * 9 + 9), c) ? set(p, 'smug', '') : set(p, 'happy', '');
    }
    if (type === 'dots') {
      const count = (x, p) => Object.values(x.boxes || {}).filter(box => box === p).length;
      for (const seat of ['p1', 'p2'])
        if (count(game, seat) > count(options, seat))
          return set(seat, 'cheer', count(game, seat) - count(options, seat) > 1 ? 'shocked' : 'pout');
      return null;
    }
    if (type === 'mancala' && game.mv) {
      const p = game.mv.by;
      return game.mv.cap ? set(p, 'cheer', 'shocked') : game.mv.extra ? set(p, 'smug', '') : null;
    }
    return null;
  }
  function paint() {
    let game;
    try {
      game = cur();
    } catch (_) {
      return;
    }
    if (!game || !ON.includes(game.type)) return;
    const s = snap(game),
      o = SEE[game.id];
    if (!o || o.s !== s) {
      if (o) {
        const m = mood(game, o.g);
        if (m) {
          const w = game.type === 'mancala' ? Math.min(3200, 420 + (game.mv.path || []).length * 170) : 0;
          setTimeout(() => {
            M[game.id] = { m, end: Date.now() + 2400 };
            paint();
            clearTimeout(tid);
            tid = setTimeout(paint, 2450);
          }, w);
        } else if (game.status === 'done') delete M[game.id];
      }
      SEE[game.id] = { s, g: { b: game.b, W: game.W || '', boxes: Object.assign({}, game.boxes || {}) } };
    }
    const a = M[game.id],
      live = a && Date.now() < a.end;
    for (const seat of ['p1', 'p2']) {
      const element = document.querySelector('#view :is(.tav,.dav).' + seat + ' :is(.tring,.dring)');
      if (!element) continue;
      const done = game.status === 'done' && game.winner && game.winner !== 'tie',
        m = live ? a.m[seat] || '' : '',
        k = done ? (game.winner === seat ? 'cheer' : 'pout') : m;
      if ((element.dataset.tm || '') === k) continue;
      if (k) element.dataset.tm = k;
      else delete element.dataset.tm;
      if (done) continue;
      const f = element.querySelector('.chava');
      if (f) attempt(() => (f.innerHTML = CH.mini(seat, m)));
    }
  }
  let q = 0;
  const go = () => {
    if (q) return;
    q = 1;
    requestAnimationFrame(() => {
      q = 0;
      paint();
    });
  };
  const st = () => {
    const view = document.querySelector('#view');
    if (!view) return setTimeout(st, 300);
    new MutationObserver(go).observe(view, { childList: true, subtree: true });
    go();
  };
  st();
})();
if (window.firebaseTools && me && !practice && store.opensAtOnce()) {
  store.drawnLater = true;
  setTimeout(() => store.drawNow(), 2000);
}
render();
if (!me) {
  if (practice) {
    me = 'p1';
  } else if (!window.firebaseTools) openModal('who');
}
store.start();
