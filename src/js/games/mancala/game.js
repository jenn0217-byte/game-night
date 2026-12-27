function mcSow(b, pit, who) {
  b = b.slice();
  const myStore = who === 'p1' ? 6 : 13,
    skip = who === 'p1' ? 13 : 6;
  let n = b[pit],
    i = pit;
  b[pit] = 0;
  const path = [];
  while (n > 0) {
    i = (i + 1) % 14;
    if (i === skip) continue;
    b[i]++;
    n--;
    path.push(i);
  }
  let extra = i === myStore,
    cap = 0;
  const mine = who === 'p1' ? [0, 5] : [7, 12];
  if (!extra && i >= mine[0] && i <= mine[1] && b[i] === 1 && b[12 - i] > 0) {
    cap = b[12 - i] + 1;
    b[myStore] += cap;
    b[i] = 0;
    b[12 - i] = 0;
  }
  let done = false;
  const s1 = b.slice(0, 6).reduce((a, c) => a + c, 0),
    s2 = b.slice(7, 13).reduce((a, c) => a + c, 0);
  if (!s1 || !s2) {
    for (let k = 0; k < 6; k++) {
      b[6] += b[k];
      b[k] = 0;
      b[13] += b[7 + k];
      b[7 + k] = 0;
    }
    done = true;
  }
  return { b, extra, cap, path, last: i, done };
}
G.mancala = {
  title: 'Mancala',
  blurb: 'Scoop, sow and capture. Most stones in your store wins.',

  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${nameOf('p1')} ${g.b[6]} · ${nameOf('p2')} ${g.b[13]}`,

  async act(a, t, g) {
    if (a === 'mancala-start') return this.start();
    if (!g) return;
    if (a === 'mancala-again') {
      await wgRematch(g, () =>
        create(base('mancala', { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: other(g.by), mv: null })),
      );
      return;
    }
    if (a === 'mancala-go' && g.status === 'active' && g.turn === me) {
      const i = +t.dataset.i,
        bs = me === 'p1' ? 0 : 7;
      if (i < bs || i > bs + 5 || !g.b[i]) return;
      const r = mcSow(g.b, i, me),
        k = Date.now();
      const patch = {
        b: r.b,
        mv: { k, by: me, pit: i, prev: g.b, path: r.path, last: r.last, extra: r.extra, cap: r.cap, done: r.done },
      };
      if (r.done) {
        patch.status = 'done';
        patch.winner = r.b[6] > r.b[13] ? 'p1' : r.b[6] < r.b[13] ? 'p2' : 'tie';
      } else if (!r.extra) patch.turn = other(me);
      ui.g.mcSeen = { id: g.id, k: -1 };
      await upd(g, patch);
    }
  },
};
RULES['mancala'] = [
  'Most stones in your store wins',
  'Tap one of your pits. Its stones drop one by one toward your store.',
  'Last stone in your store? You go again.',
  'Last stone in an empty pit on your side captures the stones across from it.',
  'When one side runs out, the other side keeps what is left.',
];
