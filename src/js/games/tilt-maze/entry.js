/* Tilt Maze */
arcDefine('tilt', {
  title: 'Tilt Maze',
  blurb: matchMedia('(hover: hover) and (pointer: fine)').matches
    ? 'Roll the ball through the maze.'
    : 'Tilt your phone, or drag, to roll the ball through the maze.',
  c1: '#C68B59',
  c2: '#7F4F24',
  icon: arcadeIcon(
    '#9C6644',
    '<rect x="5" y="5" width="28" height="28" rx="2" fill="#E6CCB2"/><path d="M5 14h18M15 23h18M23 5v9" stroke="#7F4F24" stroke-width="2.4"/><circle cx="10" cy="28" r="3" fill="#C0C0C8"/><circle cx="28" cy="10" r="3" fill="#1E2233"/>',
  ),
  layMaze(state) {
    const columns = 7,
      rows = Math.max(9, Math.floor((columns * (state.H - 24)) / 100)),
      cs = 100 / columns,
      cells = [],
      random = state.rnd;
    for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) cells.push({ w: [1, 1, 1, 1], v: 0 });
    const stack = [[0, rows - 1]];
    cells[(rows - 1) * columns].v = 1;
    while (stack.length) {
      const [c, r] = stack[stack.length - 1],
        nb = [
          [0, -1, 0, 2],
          [1, 0, 1, 3],
          [0, 1, 2, 0],
          [-1, 0, 3, 1],
        ].filter(([dc, dr]) => {
          const nc = c + dc,
            nr = r + dr;
          return nc >= 0 && nr >= 0 && nc < columns && nr < rows && !cells[nr * columns + nc].v;
        });
      if (!nb.length) {
        stack.pop();
        continue;
      }
      const [dc, dr, a, b] = nb[Math.floor(random() * nb.length)];
      cells[r * columns + c].w[a] = 0;
      cells[(r + dr) * columns + c + dc].w[b] = 0;
      cells[(r + dr) * columns + c + dc].v = 1;
      stack.push([c + dc, r + dr]);
    }
    // knock out a few extra walls on later levels so there are loops
    for (let k = 0; k < 6 - state.lv * 2; k++) {
      const i = Math.floor(random() * cells.length),
        d = Math.floor(random() * 4);
      const c = i % columns,
        r = Math.floor(i / columns),
        nc = c + [0, 1, 0, -1][d],
        nr = r + [-1, 0, 1, 0][d];
      if (nc >= 0 && nr >= 0 && nc < columns && nr < rows) {
        cells[i].w[d] = 0;
        cells[nr * columns + nc].w[(d + 2) % 4] = 0;
      }
    }
    state.mz = { C: columns, R: rows, cs, cells, oy: 16 };
    state.b = { x: cs / 2, y: 16 + (rows - 1) * cs + cs / 2, vx: 0, vy: 0 };
    state.hole = [columns - 1, 0];
    state.stars = [];
    state.lt = 0;
    state.gx = 0;
    state.gy = 0;
  },
});
