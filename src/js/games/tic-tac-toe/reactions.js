/*ttbl-js*/ /* the two faces react to what just happened, on both phones */
(() => {
  if (/[?&]ttbl=0/.test(location.search)) {
    addEventListener('DOMContentLoaded', () => {
      const s = document.getElementById('ttbl-css');
      s && s.remove();
    });
    return;
  }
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
    lines.some(l => {
      const v = l.map(i => b[i]);
      return v.filter(x => x === c).length === 2 && v.includes('.');
    });
  const cnt = (s, c) => [...s].filter(x => x === c).length,
    op = p => (p === 'p1' ? 'p2' : 'p1');
  const snap = g =>
    g.type === 'mancala'
      ? JSON.stringify(g.mv || 0)
      : g.type === 'dots'
        ? JSON.stringify([Object.keys(g.lines || {}).length, Object.values(g.boxes || {}).sort()])
        : g.b;
  function mood(g, o) {
    const t = g.type,
      set = (p, a, b) => ({ [p]: a, [op(p)]: b });
    if (g.status === 'done') return null;
    if (t === 'ttt') {
      const c = cnt(g.b, 'X') > cnt(o.b, 'X') ? 'X' : 'O',
        p = (g.x === 'p1') === (c === 'X') ? 'p1' : 'p2';
      return two(g.b, c) ? set(p, 'smug', 'shocked') : set(p, 'happy', '');
    }
    if (t === 'uttt') {
      const c = cnt(g.b, 'X') > cnt(o.b, 'X') ? 'X' : 'O',
        p = (g.x === 'p1') === (c === 'X') ? 'p1' : 'p2';
      if (cnt(g.W, c) > cnt(o.W, c)) return set(p, 'cheer', 'shocked');
      const k = Math.floor(g.last / 9);
      return two(g.b.slice(k * 9, k * 9 + 9), c) ? set(p, 'smug', '') : set(p, 'happy', '');
    }
    if (t === 'dots') {
      const n = (x, p) => Object.values(x.boxes || {}).filter(v => v === p).length;
      for (const p of ['p1', 'p2'])
        if (n(g, p) > n(o, p)) return set(p, 'cheer', n(g, p) - n(o, p) > 1 ? 'shocked' : 'pout');
      return null;
    }
    if (t === 'mancala' && g.mv) {
      const p = g.mv.by;
      return g.mv.cap ? set(p, 'cheer', 'shocked') : g.mv.extra ? set(p, 'smug', '') : null;
    }
    return null;
  }
  function paint() {
    let g;
    try {
      g = cur();
    } catch (_) {
      return;
    }
    if (!g || !ON.includes(g.type)) return;
    const s = snap(g),
      o = SEE[g.id];
    if (!o || o.s !== s) {
      if (o) {
        const m = mood(g, o.g);
        if (m) {
          const w = g.type === 'mancala' ? Math.min(3200, 420 + (g.mv.path || []).length * 170) : 0;
          setTimeout(() => {
            M[g.id] = { m, end: Date.now() + 2400 };
            paint();
            clearTimeout(tid);
            tid = setTimeout(paint, 2450);
          }, w);
        } else if (g.status === 'done') delete M[g.id];
      }
      SEE[g.id] = { s, g: { b: g.b, W: g.W || '', boxes: Object.assign({}, g.boxes || {}) } };
    }
    const a = M[g.id],
      live = a && Date.now() < a.end;
    for (const p of ['p1', 'p2']) {
      const r = document.querySelector('#view :is(.tav,.dav).' + p + ' :is(.tring,.dring)');
      if (!r) continue;
      const done = g.status === 'done' && g.winner && g.winner !== 'tie',
        m = live ? a.m[p] || '' : '',
        k = done ? (g.winner === p ? 'cheer' : 'pout') : m;
      if ((r.dataset.tm || '') === k) continue;
      if (k) r.dataset.tm = k;
      else delete r.dataset.tm;
      if (done) continue;
      const f = r.querySelector('.chava');
      if (f)
        try {
          f.innerHTML = CH.mini(p, m);
        } catch (e) {
          report(e);
        }
    }
  }
  let q = 0;
  const go = () => {
    if (q) return;
    q = 1;
    requestAnimationFrame(() => {
      q = 0;
      try {
        paint();
      } catch (e) {
        report(e);
      }
    });
  };
  const st = () => {
    const v = document.querySelector('#view');
    if (!v) return setTimeout(st, 300);
    new MutationObserver(go).observe(v, { childList: true, subtree: true });
    go();
  };
  st();
})();
render();
if (!me) {
  if (practice) {
    me = 'p1';
  } else if (!window.GN_FB) openModal('who');
}
store.start();
