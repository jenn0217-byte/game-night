/* Snake: a butterfly to catch, clippers that shorten your tail, evening falls as you grow */
(() => {
  const snake = ARC.snake;
  if (!snake) return;
  const fx = (k, o) => {
      playEffect(k, o);
    },
    reducedMotion = () => {
      return LESS_MOTION;
    };
  const spot = state => {
    let p,
      k = 0;
    do {
      p = [1 + Math.floor(state.rnd() * (state.N - 2)), 1 + Math.floor(state.rnd() * (state.rows() - 2))];
    } while (
      k++ < 300 &&
      (state.sn.some(q => q[0] === p[0] && q[1] === p[1]) ||
        (state.ap[0] === p[0] && state.ap[1] === p[1]) ||
        Math.abs(p[0] - state.sn[0][0]) + Math.abs(p[1] - state.sn[0][1]) < 4)
    );
    return p;
  };
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const bestKey = 'gnSnakeBest';
  /* from the third quick bite in a row, five extra points each */
  const quick = (state, head) => {
    state.streak = state.t - (state.lastBite == null ? -99 : state.lastBite) < 3 ? (state.streak || 0) + 1 : 0;
    state.lastBite = state.t;
    if (state.streak < 2) return;
    state.score += 5;
    const spot = snake.spotOf(state, head);
    arcPop(state, 'Quick +5', spot[0], spot[1] + 7, '#BDEBFF');
    fx('note', { vol: 0.4, pitch: 1 + Math.min(8, state.streak) * 0.09 });
  };
  /* passing the other player's score, then your own best: a crown for the rest of the run */
  const ahead = (state, head) => {
    if (state.bst == null) state.bst = +Saved.get(bestKey) || 0;
    const game = ARS && games.find(game => game.id === ARS.gid),
      theirs = game && game.res && game.res[other(me)];
    const spot = snake.spotOf(state, head);
    if (theirs && !state.passed && state.score > theirs.score) {
      state.passed = 1;
      arcPop(state, 'In the lead!', 50, state.H * 0.42, '#8FF0B4', true);
      fx('chime', { vol: 0.6, pitch: 1.1 });
    }
    if (!state.record && state.bst >= 50 && state.score > state.bst) {
      state.record = 1;
      arcPop(state, 'New best!', 50, state.H * 0.36, '#FF8FBE', true);
      fx('chime', { vol: 0.7, pitch: 1.25 });
      snake.burst(state, spot[0], spot[1], 26, ['#FF8FBE', '#fff', '#8FD8FF'], 46, { s: 1, l: 1 });
    }
  };
  snake.step = function (state, dt) {
    const n0 = state.n;
    snake.stepSnake(state, dt);
    if (state.over && state.score > (state.bst || 0)) Saved.set(bestKey, (state.bst = state.score));
    if (!state.go || state.over) return;
    const h = state.sn[0];
    if (state.n > n0) {
      if (state.n % 6 === 3 && !state.bf) state.bf = { p: spot(state), o: null, mt: 0, t: 0 };
      if (state.n >= 9 && state.n % 7 === 2 && !state.clp) state.clp = { p: spot(state), t: 0 };
      quick(state, h);
    }
    ahead(state, h);
    const burst = state.bf;
    if (burst) {
      burst.t += dt;
      burst.mt += dt;
      if (burst.mt > 0.62) {
        burst.mt = 0;
        burst.o = burst.p.slice();
        const d = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ][Math.floor(Math.random() * 4)],
          q = [burst.p[0] + d[0], burst.p[1] + d[1]];
        if (
          q[0] >= 0 &&
          q[1] >= 0 &&
          q[0] < state.N &&
          q[1] < state.rows() &&
          !state.sn.some(z => same(z, q)) &&
          !same(q, state.ap)
        )
          burst.p = q;
      }
      if (same(h, burst.p) || (same(h, burst.o) && burst.mt < 0.2)) {
        const spot = snake.spotOf(state, burst.p);
        state.score += 50;
        arcPop(state, '+50', spot[0], spot[1] - 6, '#FF9CC8', true);
        snake.burst(state, spot[0], spot[1], 20, ['#FF8FBE', '#fff', '#C9A6FF'], 36, { r: 0.9, s: 1 });
        fx('chime', { vol: 0.5, pitch: 1.25 });
        state.eat = performance.now();
        state.bf = null;
      } else if (burst.t > 11) state.bf = null;
    }
    const C = state.clp;
    if (C) {
      C.t += dt;
      if (same(h, C.p)) {
        const spot = snake.spotOf(state, C.p),
          cut = Math.min(5, state.sn.length - 4);
        for (let i = 0; i < cut; i++) {
          const z = state.sn.pop(),
            spot = snake.spotOf(state, z);
          snake.burst(state, spot[0], spot[1], 5, ['#fff', '#BFE8FF'], 20, { r: 0.8 });
        }
        state._pv = state._cur = null;
        arcPop(state, 'SNIP!', spot[0], spot[1] - 6, '#BDEBFF', true);
        fx('tick');
        fx('thwip');
        state.eat = performance.now();
        state.clp = null;
      } else if (C.t > 12) state.clp = null;
    }
  };
  window.snakeTopLayer = (ctx, state, cellSize, THREE) => {
    const out = (t, l) => t > l - 2.4 && Math.sin(THREE * 16) > 0.2;
    const C = state.clp;
    if (C && !out(C.t, 12)) {
      const [x, y] = snake.spotOf(state, C.p),
        a = reducedMotion() ? 0.45 : 0.3 + 0.25 * Math.abs(Math.sin(THREE * 4)),
        r = cellSize * 0.5 * Math.min(1, C.t * 4);
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath();
      ctx.arc(x, y, r * 1.15, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(r, r);
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.rotate(side * a);
        ctx.strokeStyle = '#2A2D3A';
        ctx.lineWidth = 0.42;
        ctx.beginPath();
        ctx.moveTo(0, 0.1);
        ctx.lineTo(0, -0.85);
        ctx.stroke();
        ctx.strokeStyle = '#E6ECF5';
        ctx.lineWidth = 0.24;
        ctx.beginPath();
        ctx.moveTo(0, 0.1);
        ctx.lineTo(0, -0.85);
        ctx.stroke();
        ctx.strokeStyle = '#2A2D3A';
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.arc(-side * 0.1, 0.52, 0.26, 0, 7);
        ctx.stroke();
        ctx.strokeStyle = '#F2559A';
        ctx.lineWidth = 0.22;
        ctx.beginPath();
        ctx.arc(-side * 0.1, 0.52, 0.26, 0, 7);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    const burst = state.bf;
    if (burst && !out(burst.t, 11)) {
      const spot = snake.spotOf(state, burst.o || burst.p),
        b = snake.spotOf(state, burst.p),
        k = Math.min(1, burst.mt / 0.3),
        x = spot[0] + (b[0] - spot[0]) * k,
        y = spot[1] + (b[1] - spot[1]) * k - Math.sin(THREE * 6) * 0.6,
        w = reducedMotion() ? 0.9 : 0.35 + 0.65 * Math.abs(Math.sin(THREE * 11)),
        r = cellSize * 0.62 * Math.min(1, burst.t * 4);
      ctx.fillStyle = 'rgba(20,80,45,.25)';
      ctx.beginPath();
      ctx.ellipse(x, b[1] + cellSize * 0.5, r * 0.6, r * 0.18, 0, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(THREE * 2) * 0.18);
      ctx.scale(r, r);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * w, 1);
        ctx.fillStyle = '#2A2D3A';
        ctx.beginPath();
        ctx.ellipse(0.52, -0.32, 0.58, 0.5, -0.5, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0.42, 0.4, 0.44, 0.38, 0.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#FF7FB6';
        ctx.beginPath();
        ctx.ellipse(0.52, -0.32, 0.47, 0.39, -0.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#C9A6FF';
        ctx.beginPath();
        ctx.ellipse(0.42, 0.4, 0.33, 0.28, 0.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0.66, -0.4, 0.14, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = '#2A2D3A';
      ctx.lineWidth = 0.09;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -0.45);
        ctx.quadraticCurveTo(side * 0.1, -0.8, side * 0.3, -0.92);
        ctx.stroke();
      }
      ctx.fillStyle = '#2A2D3A';
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.15, 0.55, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  };
  /*
   * evening: after a dozen apples the light turns golden, then it is dusk with fireflies (painted
   * under the snake, so it stays bright)
   */
  window.snakeSky = (ctx, state, THREE) => {
    const n = state.n || 0,
      e = Math.max(0, Math.min(1, (n - 8) / 10)),
      d = Math.max(0, Math.min(1, (n - 18) / 10));
    state._ev = (state._ev || 0) + (e - (state._ev || 0)) * 0.02;
    state._dk = (state._dk || 0) + (d - (state._dk || 0)) * 0.02;
    if (state._ev < 0.01) return;
    const m = (k, a, b) => Math.round(a + (b - a) * k),
      D = state._dk,
      E = state._ev;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${m(D, 255, 118)},${m(D, m(E, 255, 206), 128)},${m(D, m(E, 255, 150), 214)})`;
    ctx.fillRect(-4, -4, 108, state.H + 8);
    ctx.restore();
    if (D > 0.01 && !reducedMotion())
      for (let i = 0; i < 16; i++) {
        const x = (i * 37.7 + Math.sin(THREE * 0.6 + i * 2) * 7 + 100) % 100,
          y = 20 + ((i * 61.3) % (state.H - 26)) + Math.cos(THREE * 0.5 + i) * 5,
          a = (0.35 + 0.65 * Math.max(0, Math.sin(THREE * 2.1 + i * 1.9))) * D;
        ctx.fillStyle = `rgba(255,240,150,${0.28 * a})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, 7);
        ctx.fill();
        ctx.fillStyle = `rgba(255,250,200,${a})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.7, 0, 7);
        ctx.fill();
      }
  };
  snake.rules = [
    'Most points wins',
    'Swipe up, down, left or right to turn.',
    'Each fruit is 10 points and makes the snake longer and faster. Every fifth one is golden and worth 30.',
    'Keep eating quickly: from the third quick bite, each one is worth 5 more.',
    'Catch the butterfly for 50 before it flies off.',
    'The clippers snip five pieces off your tail.',
    'Walls and your own tail end the run.',
  ];
})();
