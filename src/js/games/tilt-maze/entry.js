/* Tilt Maze */
arcDefine('tilt', {
  title: 'Tilt Maze',
  blurb: 'Tilt your phone to roll the ball through the maze.',
  c1: '#C68B59',
  c2: '#7F4F24',
  icon: arcIco(
    '#9C6644',
    '<rect x="5" y="5" width="28" height="28" rx="2" fill="#E6CCB2"/><path d="M5 14h18M15 23h18M23 5v9" stroke="#7F4F24" stroke-width="2.4"/><circle cx="10" cy="28" r="3" fill="#C0C0C8"/><circle cx="28" cy="10" r="3" fill="#1E2233"/>',
  ),
  layMaze(S) {
    const C = 7,
      R = Math.max(9, Math.floor((C * (S.H - 24)) / 100)),
      cs = 100 / C,
      cells = [],
      rnd = S.rnd;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cells.push({ w: [1, 1, 1, 1], v: 0 });
    const st = [[0, R - 1]];
    cells[(R - 1) * C].v = 1;
    while (st.length) {
      const [c, r] = st[st.length - 1],
        nb = [
          [0, -1, 0, 2],
          [1, 0, 1, 3],
          [0, 1, 2, 0],
          [-1, 0, 3, 1],
        ].filter(([dc, dr]) => {
          const nc = c + dc,
            nr = r + dr;
          return nc >= 0 && nr >= 0 && nc < C && nr < R && !cells[nr * C + nc].v;
        });
      if (!nb.length) {
        st.pop();
        continue;
      }
      const [dc, dr, a, b] = nb[Math.floor(rnd() * nb.length)];
      cells[r * C + c].w[a] = 0;
      cells[(r + dr) * C + c + dc].w[b] = 0;
      cells[(r + dr) * C + c + dc].v = 1;
      st.push([c + dc, r + dr]);
    }
    // knock out a few extra walls on later levels so there are loops
    for (let k = 0; k < 6 - S.lv * 2; k++) {
      const i = Math.floor(rnd() * cells.length),
        d = Math.floor(rnd() * 4);
      const c = i % C,
        r = Math.floor(i / C),
        nc = c + [0, 1, 0, -1][d],
        nr = r + [-1, 0, 1, 0][d];
      if (nc >= 0 && nr >= 0 && nc < C && nr < R) {
        cells[i].w[d] = 0;
        cells[nr * C + nc].w[(d + 2) % 4] = 0;
      }
    }
    S.mz = { C, R, cs, cells, oy: 16 };
    S.b = { x: cs / 2, y: 16 + (R - 1) * cs + cs / 2, vx: 0, vy: 0 };
    S.hole = [C - 1, 0];
    S.stars = [];
    S.lt = 0;
    S.gx = 0;
    S.gy = 0;
  },
});
