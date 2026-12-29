function sowPits(pits, pit, who) {
  pits = pits.slice();
  const myStore = who === 'p1' ? 6 : 13,
    skip = who === 'p1' ? 13 : 6;
  let n = pits[pit],
    i = pit;
  pits[pit] = 0;
  const path = [];
  while (n > 0) {
    i = (i + 1) % 14;
    if (i === skip) continue;
    pits[i]++;
    n--;
    path.push(i);
  }
  let extra = i === myStore,
    cap = 0;
  const mine = who === 'p1' ? [0, 5] : [7, 12];
  if (!extra && i >= mine[0] && i <= mine[1] && pits[i] === 1 && pits[12 - i] > 0) {
    cap = pits[12 - i] + 1;
    pits[myStore] += cap;
    pits[i] = 0;
    pits[12 - i] = 0;
  }
  let done = false;
  const s1 = pits.slice(0, 6).reduce((a, c) => a + c, 0),
    s2 = pits.slice(7, 13).reduce((a, c) => a + c, 0);
  if (!s1 || !s2) {
    for (let k = 0; k < 6; k++) {
      pits[6] += pits[k];
      pits[k] = 0;
      pits[13] += pits[7 + k];
      pits[7 + k] = 0;
    }
    done = true;
  }
  return { b: pits, extra, cap, path, last: i, done };
}
G.mancala = {
  title: 'Mancala',
  blurb: 'Scoop, sow and capture. Most stones in your store wins.',

  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `${nameOf('p1')} ${game.b[6]} · ${nameOf('p2')} ${game.b[13]}`,

  async act(a, element, game) {
    if (a === 'mancala-start') return this.start();
    if (!game) return;
    if (a === 'mancala-again') {
      await startRematch(game, () =>
        create(base('mancala', { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: other(game.by), mv: null })),
      );
      return;
    }
    if (a === 'mancala-go' && game.status === 'active' && game.turn === me) {
      const i = +element.dataset.i,
        bs = me === 'p1' ? 0 : 7;
      if (i < bs || i > bs + 5 || !game.b[i]) return;
      const r = sowPits(game.b, i, me),
        time = Date.now();
      const patch = {
        b: r.b,
        mv: {
          k: time,
          by: me,
          pit: i,
          prev: game.b,
          path: r.path,
          last: r.last,
          extra: r.extra,
          cap: r.cap,
          done: r.done,
        },
      };
      if (r.done) {
        patch.status = 'done';
        patch.winner = r.b[6] > r.b[13] ? 'p1' : r.b[6] < r.b[13] ? 'p2' : 'tie';
      } else if (!r.extra) patch.turn = other(me);

      await upd(game, patch);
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
