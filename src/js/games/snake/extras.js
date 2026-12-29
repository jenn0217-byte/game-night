/* Snake: a butterfly to catch, clippers that shorten your tail, evening falls as you grow */
(() => {
  const N = ARC.snake;
  if (!N) return;
  const fx = (k, o) => {
      playEffect(k, o);
    },
    RM = () => {
      return LESS_MOTION;
    };
  const spot = S => {
    let p,
      k = 0;
    do {
      p = [1 + Math.floor(S.rnd() * (S.N - 2)), 1 + Math.floor(S.rnd() * (S.rows() - 2))];
    } while (
      k++ < 300 &&
      (S.sn.some(q => q[0] === p[0] && q[1] === p[1]) ||
        (S.ap[0] === p[0] && S.ap[1] === p[1]) ||
        Math.abs(p[0] - S.sn[0][0]) + Math.abs(p[1] - S.sn[0][1]) < 4)
    );
    return p;
  };
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const bestKey = 'gnSnakeBest';
  /* from the third quick bite in a row, five extra points each */
  const quick = (S, head) => {
    S.streak = S.t - (S.lastBite == null ? -99 : S.lastBite) < 3 ? (S.streak || 0) + 1 : 0;
    S.lastBite = S.t;
    if (S.streak < 2) return;
    S.score += 5;
    const e = N.spotOf(S, head);
    arcPop(S, 'Quick +5', e[0], e[1] + 7, '#BDEBFF');
    fx('note', { vol: 0.4, pitch: 1 + Math.min(8, S.streak) * 0.09 });
  };
  /* passing the other player's score, then your own best: a crown for the rest of the run */
  const ahead = (S, head) => {
    if (S.bst == null) S.bst = +Saved.get(bestKey) || 0;
    const game = ARS && games.find(g => g.id === ARS.gid),
      theirs = game && game.res && game.res[other(me)];
    const e = N.spotOf(S, head);
    if (theirs && !S.passed && S.score > theirs.score) {
      S.passed = 1;
      arcPop(S, 'In the lead!', 50, S.H * 0.42, '#8FF0B4', true);
      fx('chime', { vol: 0.6, pitch: 1.1 });
    }
    if (!S.record && S.bst >= 50 && S.score > S.bst) {
      S.record = 1;
      arcPop(S, 'New best!', 50, S.H * 0.36, '#FF8FBE', true);
      fx('chime', { vol: 0.7, pitch: 1.25 });
      N.burst(S, e[0], e[1], 26, ['#FF8FBE', '#fff', '#8FD8FF'], 46, { s: 1, l: 1 });
    }
  };
  N.step = function (S, dt) {
    const n0 = S.n;
    N.stepSnake(S, dt);
    if (S.over && S.score > (S.bst || 0)) Saved.set(bestKey, (S.bst = S.score));
    if (!S.go || S.over) return;
    const h = S.sn[0];
    if (S.n > n0) {
      if (S.n % 6 === 3 && !S.bf) S.bf = { p: spot(S), o: null, mt: 0, t: 0 };
      if (S.n >= 9 && S.n % 7 === 2 && !S.clp) S.clp = { p: spot(S), t: 0 };
      quick(S, h);
    }
    ahead(S, h);
    const B = S.bf;
    if (B) {
      B.t += dt;
      B.mt += dt;
      if (B.mt > 0.62) {
        B.mt = 0;
        B.o = B.p.slice();
        const d = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ][Math.floor(Math.random() * 4)],
          q = [B.p[0] + d[0], B.p[1] + d[1]];
        if (q[0] >= 0 && q[1] >= 0 && q[0] < S.N && q[1] < S.rows() && !S.sn.some(z => same(z, q)) && !same(q, S.ap))
          B.p = q;
      }
      if (same(h, B.p) || (same(h, B.o) && B.mt < 0.2)) {
        const e = N.spotOf(S, B.p);
        S.score += 50;
        arcPop(S, '+50', e[0], e[1] - 6, '#FF9CC8', true);
        N.burst(S, e[0], e[1], 20, ['#FF8FBE', '#fff', '#C9A6FF'], 36, { r: 0.9, s: 1 });
        fx('chime', { vol: 0.5, pitch: 1.25 });
        S.eat = performance.now();
        S.bf = null;
      } else if (B.t > 11) S.bf = null;
    }
    const C = S.clp;
    if (C) {
      C.t += dt;
      if (same(h, C.p)) {
        const e = N.spotOf(S, C.p),
          cut = Math.min(5, S.sn.length - 4);
        for (let i = 0; i < cut; i++) {
          const z = S.sn.pop(),
            a = N.spotOf(S, z);
          N.burst(S, a[0], a[1], 5, ['#fff', '#BFE8FF'], 20, { r: 0.8 });
        }
        S._pv = S._cur = null;
        arcPop(S, 'SNIP!', e[0], e[1] - 6, '#BDEBFF', true);
        fx('tick');
        fx('thwip');
        S.eat = performance.now();
        S.clp = null;
      } else if (C.t > 12) S.clp = null;
    }
  };
  window.snakeTopLayer = (c, S, cs, T) => {
    const out = (t, l) => t > l - 2.4 && Math.sin(T * 16) > 0.2;
    const C = S.clp;
    if (C && !out(C.t, 12)) {
      const [x, y] = N.spotOf(S, C.p),
        a = RM() ? 0.45 : 0.3 + 0.25 * Math.abs(Math.sin(T * 4)),
        r = cs * 0.5 * Math.min(1, C.t * 4);
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.arc(x, y, r * 1.15, 0, 7);
      c.fill();
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      c.lineCap = 'round';
      for (const s of [-1, 1]) {
        c.save();
        c.rotate(s * a);
        c.strokeStyle = '#2A2D3A';
        c.lineWidth = 0.42;
        c.beginPath();
        c.moveTo(0, 0.1);
        c.lineTo(0, -0.85);
        c.stroke();
        c.strokeStyle = '#E6ECF5';
        c.lineWidth = 0.24;
        c.beginPath();
        c.moveTo(0, 0.1);
        c.lineTo(0, -0.85);
        c.stroke();
        c.strokeStyle = '#2A2D3A';
        c.lineWidth = 0.4;
        c.beginPath();
        c.arc(-s * 0.1, 0.52, 0.26, 0, 7);
        c.stroke();
        c.strokeStyle = '#F2559A';
        c.lineWidth = 0.22;
        c.beginPath();
        c.arc(-s * 0.1, 0.52, 0.26, 0, 7);
        c.stroke();
        c.restore();
      }
      c.restore();
    }
    const B = S.bf;
    if (B && !out(B.t, 11)) {
      const a = N.spotOf(S, B.o || B.p),
        b = N.spotOf(S, B.p),
        k = Math.min(1, B.mt / 0.3),
        x = a[0] + (b[0] - a[0]) * k,
        y = a[1] + (b[1] - a[1]) * k - Math.sin(T * 6) * 0.6,
        w = RM() ? 0.9 : 0.35 + 0.65 * Math.abs(Math.sin(T * 11)),
        r = cs * 0.62 * Math.min(1, B.t * 4);
      c.fillStyle = 'rgba(20,80,45,.25)';
      c.beginPath();
      c.ellipse(x, b[1] + cs * 0.5, r * 0.6, r * 0.18, 0, 0, 7);
      c.fill();
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(T * 2) * 0.18);
      c.scale(r, r);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s * w, 1);
        c.fillStyle = '#2A2D3A';
        c.beginPath();
        c.ellipse(0.52, -0.32, 0.58, 0.5, -0.5, 0, 7);
        c.fill();
        c.beginPath();
        c.ellipse(0.42, 0.4, 0.44, 0.38, 0.5, 0, 7);
        c.fill();
        c.fillStyle = '#FF7FB6';
        c.beginPath();
        c.ellipse(0.52, -0.32, 0.47, 0.39, -0.5, 0, 7);
        c.fill();
        c.fillStyle = '#C9A6FF';
        c.beginPath();
        c.ellipse(0.42, 0.4, 0.33, 0.28, 0.5, 0, 7);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(0.66, -0.4, 0.14, 0, 7);
        c.fill();
        c.restore();
      }
      c.strokeStyle = '#2A2D3A';
      c.lineWidth = 0.09;
      c.lineCap = 'round';
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, -0.45);
        c.quadraticCurveTo(s * 0.1, -0.8, s * 0.3, -0.92);
        c.stroke();
      }
      c.fillStyle = '#2A2D3A';
      c.beginPath();
      c.ellipse(0, 0, 0.15, 0.55, 0, 0, 7);
      c.fill();
      c.restore();
    }
  };
  /*
   * evening: after a dozen apples the light turns golden, then it is dusk with fireflies (painted
   * under the snake, so it stays bright)
   */
  window.snakeSky = (c, S, T) => {
    const n = S.n || 0,
      e = Math.max(0, Math.min(1, (n - 8) / 10)),
      d = Math.max(0, Math.min(1, (n - 18) / 10));
    S._ev = (S._ev || 0) + (e - (S._ev || 0)) * 0.02;
    S._dk = (S._dk || 0) + (d - (S._dk || 0)) * 0.02;
    if (S._ev < 0.01) return;
    const m = (k, a, b) => Math.round(a + (b - a) * k),
      D = S._dk,
      E = S._ev;
    c.save();
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = `rgb(${m(D, 255, 118)},${m(D, m(E, 255, 206), 128)},${m(D, m(E, 255, 150), 214)})`;
    c.fillRect(-4, -4, 108, S.H + 8);
    c.restore();
    if (D > 0.01 && !RM())
      for (let i = 0; i < 16; i++) {
        const x = (i * 37.7 + Math.sin(T * 0.6 + i * 2) * 7 + 100) % 100,
          y = 20 + ((i * 61.3) % (S.H - 26)) + Math.cos(T * 0.5 + i) * 5,
          a = (0.35 + 0.65 * Math.max(0, Math.sin(T * 2.1 + i * 1.9))) * D;
        c.fillStyle = `rgba(255,240,150,${0.28 * a})`;
        c.beginPath();
        c.arc(x, y, 2.6, 0, 7);
        c.fill();
        c.fillStyle = `rgba(255,250,200,${a})`;
        c.beginPath();
        c.arc(x, y, 0.7, 0, 7);
        c.fill();
      }
  };
  N.rules = [
    'Most points wins',
    'Swipe up, down, left or right to turn.',
    'Each fruit is 10 points and makes the snake longer and faster. Every fifth one is golden and worth 30.',
    'Keep eating quickly: from the third quick bite, each one is worth 5 more.',
    'Catch the butterfly for 50 before it flies off.',
    'The clippers snip five pieces off your tail.',
    'Walls and your own tail end the run.',
  ];
})();
