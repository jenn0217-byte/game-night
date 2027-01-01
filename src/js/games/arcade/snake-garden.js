/* Snake: the garden */
/* Snake: a garden, bigger squares, two saved turns, golden apples */
const N = ARC.snake;
if (N) {
  const top = 17,
    columns = 13;
  N.spotOf = (state, q) => centerOf(state, q);
  N.burst = (...a) => burst(...a);
  N.how =
    'Swipe to turn. Each fruit makes you longer and a little faster. Every fifth one is golden and worth 30. Hit a wall or yourself and it’s over.';

  const rows = state => Math.max(12, Math.floor((state.H - top - 13) / (100 / (columns + 1))));
  N.hud = state =>
    !state.go
      ? handWords('Swipe!', 'Press an arrow!')
      : state.bst && !state.record
        ? `Best ${state.bst}`
        : `${state.sn.length} long`;
  N.init = function (state) {
    state.N = columns;
    state.rows = () => rows(state);
    state.sn = [
      [6, 9],
      [6, 10],
      [6, 11],
    ];
    state.dir = [0, -1];
    state.nd = [0, -1];
    state.q = [];
    state.acc = 0;
    state.sp = 0.27;
    state.n = 0;
    state.bul = [];
    this.apple(state);
  };
  N.apple = function (state) {
    let p,
      k = 0;
    do {
      p = [Math.floor(state.rnd() * state.N), Math.floor(state.rnd() * state.rows())];
    } while (k++ < 900 && state.sn.some(q => q[0] === p[0] && q[1] === p[1]));
    state.ap = p;
    state.gold = state.n % 5 === 4;
    state.apz = window.ArcadeScenery && ArcadeScenery.on.snake ? ArcadeScenery.snakeZone(state.n) : 0;
    state.apT = performance.now();
  };
  const turn = (state, d) => {
    if (!state.go) {
      state.go = 1;
      state.dir = d;
      state.nd = d;
      state.q = [];
      const h = state.sn[0];
      state.sn = [
        [h[0], h[1]],
        [h[0] - d[0], h[1] - d[1]],
        [h[0] - 2 * d[0], h[1] - 2 * d[1]],
      ];
      state._pv = state._cur = null;
      state.acc = 0;
      fx('pop', { vol: 0.5 });
      return;
    }
    const q = state.q || (state.q = []),
      l = q.length ? q[q.length - 1] : state.dir;
    if ((d[0] === l[0] && d[1] === l[1]) || (d[0] === -l[0] && d[1] === -l[1]) || q.length >= 2) return;
    q.push(d);
    fx('tick', { vol: 0.5 });
  };
  const sw = (state, p, min) => {
    const a = state.t0p;
    if (!a) return 0;
    const dx = p.x - a.x,
      dy = p.y - a.y;
    if (Math.hypot(dx, dy) < min) return 0;
    turn(state, Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    return 1;
  };
  N.down = (state, p) => {
    state.t0p = p;
  };
  N.move = (state, p) => {
    if (sw(state, p, 3.8)) state.t0p = p;
  };
  N.up = (state, p) => {
    sw(state, p, 2.5);
    state.t0p = null;
  };
  const centerOf = (state, q) => {
    const cellSize = 100 / (columns + 1);
    return [q[0] * cellSize + cellSize, top + q[1] * cellSize + cellSize / 2];
  };
  N.stepSnake = function (state, dt) {
    if (!state.go) return;
    state.acc += dt;
    while (state.acc >= state.sp && !state.over) {
      state.acc -= state.sp;
      if (state.q && state.q.length) state.dir = state.q.shift();
      const h = state.sn[0],
        n = [h[0] + state.dir[0], h[1] + state.dir[1]];
      if (
        n[0] < 0 ||
        n[1] < 0 ||
        n[0] >= state.N ||
        n[1] >= state.rows() ||
        state.sn.some((q, i) => i < state.sn.length - 1 && q[0] === n[0] && q[1] === n[1])
      ) {
        // a last moment to turn away before the crash counts
        state.brink = (state.brink || 0) + dt;
        if (state.brink < 0.1) {
          state.acc = state.sp;
          return;
        }
        state.over = true;
        state.dead = performance.now();
        const wall = n[0] < 0 || n[1] < 0 || n[0] >= state.N || n[1] >= state.rows();
        arcSign(state, wall ? 'Into the hedge!' : 'You bit your tail!', `${state.score.toLocaleString()} points`, {
          rank: 4,
          ms: 2000,
        });
        shake(state, 5);
        const center = centerOf(state, h);
        burst(
          state,
          center[0] + state.dir[0] * 3,
          center[1] + state.dir[1] * 3,
          14,
          ['#FFE08A', '#fff', '#FFC23C'],
          34,
          {
            s: 1,
            g: 30,
            l: 0.8,
          },
        );
        fx('thunk');
        buzz(40);
        return;
      }
      state.brink = 0;
      state.sn.unshift(n);
      if (n[0] === state.ap[0] && n[1] === state.ap[1]) {
        const pts = state.gold ? 30 : 10,
          center = centerOf(state, n);
        state.score += pts;
        state.n++;
        state.sp = Math.max(0.085, state.sp * 0.968);
        state.bul.push(performance.now());
        state.eat = performance.now();
        arcPop(state, '+' + pts, center[0], center[1] - 6, state.gold ? '#FFD25E' : '#fff', state.gold);
        burst(
          state,
          center[0],
          center[1],
          state.gold ? 18 : 10,
          state.gold ? ['#FFD25E', '#FFF1B8', '#FFB02E'] : ['#FF6B61', '#FFB3AD', '#fff'],
          state.gold ? 34 : 26,
          { r: 0.85, s: state.gold ? 1 : 0 },
        );
        fx('pop', { pitch: 1 + Math.min(0.6, state.n * 0.02) });
        if (state.gold) fx('note', { pitch: 1.5 });
        buzz(state.gold ? 25 : 10);
        this.apple(state);
      } else state.sn.pop();
    }
  };
  function garden(ctx, height, R) {
    const cellSize = 100 / (columns + 1),
      x0 = cellSize / 2,
      w = cellSize * columns,
      h = cellSize * R;
    let gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#2F8F57');
    gradient.addColorStop(1, '#237A48');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 100, height);
    /* hedge: rows of leafy puffs around the lawn */
    const puff = (x, y, r, k) => {
      const lit = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
      lit.addColorStop(0, k ? '#74D08A' : '#62C27C');
      lit.addColorStop(0.55, k ? '#3FA968' : '#379C5E');
      lit.addColorStop(1, '#2A8450');
      ctx.fillStyle = lit;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      /* a few leaves on it */
      ctx.lineCap = 'round';
      ctx.lineWidth = 0.5;
      for (let j = 0; j < 5; j++) {
        const a = j * 1.26 + k + x,
          lx = x + Math.cos(a) * r * 0.55,
          ly = y + Math.sin(a) * r * 0.55;
        ctx.strokeStyle = ly < y ? 'rgba(178,240,170,.55)' : 'rgba(18,84,48,.38)';
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(a * 3) * 0.8, ly + Math.sin(a * 3) * 0.8);
        ctx.stroke();
      }
    };
    let k = 0;
    for (let y = top - 13; y < height + 4; y += 4.6)
      for (let x = -1; x < 103; x += 5.2) {
        k++;
        const px = x + ((k * 7) % 5) * 0.4,
          py = y + ((k * 11) % 4) * 0.5;
        puff(px, py, 3.5, k % 3);
      }
    ctx.fillStyle = 'rgba(12,60,34,.42)';
    ctx.beginPath();
    ctx.roundRect(x0 - 1.5, top - 1.5, w + 3, h + 3.6, 4.5);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x0 - 0.7, top - 0.7, w + 1.4, h + 1.4, 3.4);
    ctx.clip();
    for (let y = 0; y < R; y++)
      for (let x = 0; x < columns; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#A2E197' : '#8CD688';
        ctx.fillRect(x0 + x * cellSize - (x ? 0 : 1), top + y * cellSize - (y ? 0 : 1), cellSize + 1.1, cellSize + 1.1);
      }
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.34;
    /* tufts of grass, light and dark, with a clover or a daisy between them */
    for (let i = 0; i < 64; i++) {
      const gx = x0 + (((i * 37) % columns) + 0.25 + ((i * 13) % 5) * 0.1) * cellSize,
        gy = top + (((i * 53) % R) + 0.75) * cellSize;
      if (i % 9 === 4) {
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        for (let j = 0; j < 5; j++) {
          ctx.beginPath();
          ctx.arc(gx + Math.cos(j * 1.257) * 0.55, gy + Math.sin(j * 1.257) * 0.55, 0.36, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = '#FFD98A';
        ctx.beginPath();
        ctx.arc(gx, gy, 0.32, 0, 7);
        ctx.fill();
        continue;
      }
      ctx.strokeStyle = i % 3 ? 'rgba(54,140,74,.42)' : 'rgba(224,255,196,.62)';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 0.8, gy - 1.7);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 0.1, gy - 2.1);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 0.9, gy - 1.5);
      ctx.stroke();
    }
    gradient = ctx.createLinearGradient(0, top, 0, top + 5);
    gradient.addColorStop(0, 'rgba(20,80,45,.34)');
    gradient.addColorStop(1, 'rgba(20,80,45,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, top - 1, 100, 6);
    gradient = ctx.createLinearGradient(x0, 0, x0 + 3.5, 0);
    gradient.addColorStop(0, 'rgba(20,80,45,.24)');
    gradient.addColorStop(1, 'rgba(20,80,45,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x0 - 1, top, 5, h);
    gradient = ctx.createRadialGradient(28, top + h * 0.2, 4, 50, top + h * 0.5, h * 0.75);
    gradient.addColorStop(0, 'rgba(255,255,210,.34)');
    gradient.addColorStop(1, 'rgba(255,255,220,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, top, 100, h);
    ctx.restore();
    const F = ['#FF7DB0', '#fff', '#FFB3D1', '#C9A6FF'];
    for (let i = 0, y = top + 4; y < top + h; y += 11.5, i++) {
      flower(ctx, 1.6, y + ((i * 7) % 5), 1.25, F[i % 4]);
      flower(ctx, 98.4, y + 4 + ((i * 5) % 6), 1.25, F[(i + 2) % 4]);
    }
    for (let i = 0; i < 12; i++)
      flower(ctx, 5 + i * 8.3, top + h + 5.4 + ((i * 5) % 4) * 1.5, 1.5 + (i % 3) * 0.3, F[i % 4]);
  }
  /* every world has its own fruit: apple, orange, cherries, blueberry, glowing strawberry. The golden one is always an apple. */
  const shine = (ctx, x, y, r, light, body, dark) => {
    const gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.1);
    gradient.addColorStop(0, light);
    gradient.addColorStop(0.45, body);
    gradient.addColorStop(1, dark);
    return gradient;
  };
  const glint = (ctx, x, y, r) => {
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.42, y - r * 0.36, r * 0.15, r * 0.27, 0.5, 0, 7);
    ctx.fill();
  };
  const leaf = (ctx, x, y, r, a) => {
    ctx.fillStyle = '#2F9E57';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.42, r * 0.2, a, 0, 7);
    ctx.fill();
  };
  const stem = (ctx, r, x0, y0, x1, y1) => {
    ctx.strokeStyle = '#7A4B24';
    ctx.lineWidth = r * 0.22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1);
    ctx.stroke();
  };
  const FRUIT = [
    (ctx, x, y, r, gold) => {
      ctx.fillStyle = gold
        ? shine(ctx, x, y, r, '#FFF6CF', '#FFD04A', '#D98B06')
        : shine(ctx, x, y, r, '#FF9C92', '#F8483F', '#B81F2B');
      ctx.beginPath();
      ctx.moveTo(x, y - r * 0.72);
      ctx.bezierCurveTo(x + r * 0.5, y - r * 1.1, x + r * 1.12, y - r * 0.6, x + r, y + r * 0.1);
      ctx.bezierCurveTo(x + r * 0.86, y + r * 0.85, x + r * 0.35, y + r * 1.05, x, y + r * 0.86);
      ctx.bezierCurveTo(x - r * 0.35, y + r * 1.05, x - r * 0.86, y + r * 0.85, x - r, y + r * 0.1);
      ctx.bezierCurveTo(x - r * 1.12, y - r * 0.6, x - r * 0.5, y - r * 1.1, x, y - r * 0.72);
      ctx.fill();
      stem(ctx, r, x, y - r * 0.7, x + r * 0.18, y - r * 1.32);
      leaf(ctx, x + r * 0.52, y - r * 1.12, r, -0.5);
      glint(ctx, x, y, r);
    },
    (ctx, x, y, r) => {
      ctx.fillStyle = shine(ctx, x, y, r, '#FFD9A0', '#FF9A2E', '#D9640B');
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(170,70,0,.35)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(x + Math.cos(i * 2.4) * r * 0.62, y + Math.sin(i * 2.4) * r * 0.62, r * 0.06, 0, 7);
        ctx.fill();
      }
      leaf(ctx, x + r * 0.34, y - r * 1.02, r, -0.4);
      leaf(ctx, x - r * 0.3, y - r * 1.0, r * 0.8, 0.4);
      glint(ctx, x, y, r);
    },
    (ctx, x, y, r) => {
      const q = r * 0.62;
      stem(ctx, r * 0.7, x - r * 0.5, y + r * 0.2, x + r * 0.15, y - r * 1.2);
      stem(ctx, r * 0.7, x + r * 0.55, y + r * 0.3, x + r * 0.15, y - r * 1.2);
      for (const [dx, dy] of [
        [-0.52, 0.32],
        [0.55, 0.46],
      ]) {
        ctx.fillStyle = shine(ctx, x + dx * r, y + dy * r, q, '#FF9FB6', '#E3244F', '#8E0F33');
        ctx.beginPath();
        ctx.arc(x + dx * r, y + dy * r, q, 0, 7);
        ctx.fill();
        glint(ctx, x + dx * r, y + dy * r, q);
      }
      leaf(ctx, x + r * 0.55, y - r * 1.08, r, -0.3);
    },
    (ctx, x, y, r) => {
      ctx.fillStyle = shine(ctx, x, y, r, '#A9C4FF', '#4B6BE0', '#26348F');
      ctx.beginPath();
      ctx.arc(x, y + r * 0.05, r * 0.95, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#222B6E';
      ctx.save();
      ctx.translate(x + r * 0.1, y - r * 0.5);
      ctx.scale(1, 0.62);
      star(ctx, 0, 0, r * 0.46, 0);
      ctx.restore();
      glint(ctx, x, y + r * 0.1, r);
    },
    (ctx, x, y, r) => {
      const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2);
      halo.addColorStop(0, 'rgba(255,190,220,.75)');
      halo.addColorStop(1, 'rgba(255,190,220,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, r * 2, 0, 7);
      ctx.fill();
      ctx.fillStyle = shine(ctx, x, y, r, '#FFC2D8', '#FF4F8B', '#C21F63');
      ctx.beginPath();
      ctx.moveTo(x, y + r * 1.1);
      ctx.bezierCurveTo(x - r * 0.8, y + r * 0.6, x - r * 1.25, y - r * 0.35, x - r * 0.62, y - r * 0.72);
      ctx.bezierCurveTo(x - r * 0.3, y - r * 0.88, x + r * 0.3, y - r * 0.88, x + r * 0.62, y - r * 0.72);
      ctx.bezierCurveTo(x + r * 1.25, y - r * 0.35, x + r * 0.8, y + r * 0.6, x, y + r * 1.1);
      ctx.fill();
      ctx.fillStyle = '#FFF0C2';
      for (const [dx, dy] of [
        [-0.4, 0],
        [0.05, -0.15],
        [0.45, 0.05],
        [-0.15, 0.4],
        [0.25, 0.5],
      ]) {
        ctx.beginPath();
        ctx.ellipse(x + dx * r, y + dy * r, r * 0.06, r * 0.11, 0, 0, 7);
        ctx.fill();
      }
      for (const a of [-0.9, 0, 0.9]) {
        ctx.save();
        ctx.translate(x, y - r * 0.8);
        ctx.rotate(a);
        leaf(ctx, 0, -r * 0.18, r, Math.PI / 2);
        ctx.restore();
      }
    },
  ];
  const crown = (ctx, x, y, r) => {
    ctx.fillStyle = '#FFD04A';
    ctx.strokeStyle = '#8A5200';
    ctx.lineWidth = r * 0.14;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x - r * 1.1, y - r * 0.95);
    ctx.lineTo(x - r * 0.45, y - r * 0.5);
    ctx.lineTo(x, y - r * 1.2);
    ctx.lineTo(x + r * 0.45, y - r * 0.5);
    ctx.lineTo(x + r * 1.1, y - r * 0.95);
    ctx.lineTo(x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  const fruit = (ctx, zone, x, y, r, gold) => FRUIT[zone](ctx, x, y, r, gold);
  N.draw = function (ctx, state, t) {
    const cellSize = 100 / (columns + 1),
      R = state.rows(),
      dt = tick(state, t),
      T = t / 1000,
      height = state.H;
    if (window.ArcadeScenery && ArcadeScenery.on.snake) ArcadeScenery.snake(ctx, state, t, R, garden);
    else
      ctx.drawImage(
        still(state, 'snake', game => garden(game, height, R)),
        0,
        0,
        100,
        height,
      );
    ctx.save();
    shaken(ctx, state, dt);
    if (window.snakeSky) snakeSky(ctx, state, T);
    /* apple */
    const [ax, ay0] = centerOf(state, state.ap),
      bt = Math.max(0, Math.min(1, (t - state.apT) / 320)),
      pop = bt < 1 ? 1 + Math.sin(bt * Math.PI) * 0.28 - (1 - bt) * 0.8 : 1,
      ay = ay0 + Math.sin(T * 3) * 0.25,
      ar = cellSize * 0.42 * pop,
      gold = state.gold;
    ctx.fillStyle = 'rgba(20,80,45,.28)';
    ctx.beginPath();
    ctx.ellipse(ax, ay0 + cellSize * 0.4, ar * 0.8, ar * 0.26, 0, 0, 7);
    ctx.fill();
    if (gold) {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(T * 0.7);
      ctx.fillStyle = 'rgba(255,226,120,.42)';
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(-0.7, 0);
        ctx.lineTo(0, -cellSize * 0.95);
        ctx.lineTo(0.7, 0);
        ctx.fill();
      }
      ctx.restore();
    }
    let gradient;
    fruit(ctx, gold ? 0 : state.apz || 0, ax, ay, ar, gold);
    /* snake: smooth path between squares, tapered, with a bump that travels down after each apple */
    if (state._h !== state.sn[0]) {
      state._pv = state._cur || state.sn.slice();
      state._cur = state.sn.slice();
      state._h = state.sn[0];
    }
    const f = state.over ? 1 : state.go ? Math.max(0, Math.min(1, state.acc / state.sp)) : 1,
      pv = state._pv || state.sn,
      body = state.sn.map((q, i) => {
        const p = pv[i] || pv[pv.length - 1] || q;
        return centerOf(state, [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
      });
    const col = mine(),
      pts = [],
      count = body.length;
    for (let i = 0; i < count - 1; i++) {
      for (let j = 0; j < 8; j++) {
        const k = j / 8;
        pts.push([
          body[i][0] + (body[i + 1][0] - body[i][0]) * k,
          body[i][1] + (body[i + 1][1] - body[i][1]) * k,
          i + k,
        ]);
      }
    }
    pts.push([body[count - 1][0], body[count - 1][1], count - 1]);
    for (let r = 0; r < 5; r++)
      for (let i = 1; i < pts.length - 1; i++) {
        pts[i][0] = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4;
        pts[i][1] = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4;
      }
    state.bul = state.bul.filter(b => (t - b) / 70 < count + 2);
    const rad = u => {
      let r = cellSize * (0.45 - 0.02 * Math.sin(u * 0.9));
      const e = count - 1 - u;
      if (e < 2.2) r *= 0.42 + (0.58 * Math.max(0, e)) / 2.2;
      let bump = 0; // two apples close together are one bump, not a balloon
      for (const b of state.bul) {
        const d = Math.abs((t - b) / 70 - u);
        if (d < 1.3) bump = Math.max(bump, 0.13 * (1 + Math.cos((d / 1.3) * Math.PI)));
      }
      return r * (1 + bump);
    };
    ctx.fillStyle = 'rgba(20,80,45,.25)';
    for (let i = pts.length - 1; i >= 0; i -= 2) {
      const q = pts[i];
      ctx.beginPath();
      ctx.arc(q[0] + 0.5, q[1] + cellSize * 0.2, rad(q[2]) * 1.02, 0, 7);
      ctx.fill();
    }
    const LAMPS = [
      [1.04, 0.3, 0, 0.03],
      [0.94, 0.1, 0, 0],
      [0.78, -0.12, -0.1, -0.1],
      [0.56, -0.26, -0.18, -0.22],
      [0.32, -0.4, -0.26, -0.42],
    ];
    for (const L of LAMPS) {
      ctx.fillStyle = L[1] >= 0 ? mix(col, '#1B1233', L[1]) : mix(col, '#FFFFFF', -L[1]);
      for (let i = pts.length - 1; i >= 0; i--) {
        const q = pts[i],
          r = rad(q[2]);
        ctx.beginPath();
        ctx.arc(q[0] + r * L[2], q[1] + r * L[3] + (L[1] > 0.2 ? r * 0.1 : 0), r * L[0], 0, 7);
        ctx.fill();
      }
    }
    /* the pattern down its back: a pale diamond on every square, with a dark edge */
    for (const [size, colour] of [
      [0.78, mix(col, '#1B1233', 0.3)],
      [0.56, mix(col, '#FFFFFF', 0.72)],
    ]) {
      ctx.fillStyle = colour;
      for (let u = 1; u < count - 1; u++) {
        const i = u * 8,
          q = pts[i],
          a = pts[i - 2],
          b = pts[i + 2],
          r = rad(q[2]) * size;
        ctx.save();
        ctx.translate(q[0], q[1]);
        ctx.rotate(Math.atan2(a[1] - b[1], a[0] - b[0]));
        ctx.beginPath();
        ctx.moveTo(r * 0.95, 0);
        ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 0.85);
        ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 0.95, 0);
        ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r * 0.85);
        ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r * 0.95, 0);
        ctx.fill();
        ctx.restore();
      }
    }

    /* head: snout, blinking eyes, cheeks, open mouth near an apple */
    const direction = state.dir,
      near = Math.hypot(body[0][0] - ax, body[0][1] - ay) < cellSize * 1.9 && !state.over,
      he = Math.max(0, 1 - (t - (state.eat || -1e9)) / 220),
      headRadius = cellSize * (0.7 + 0.1 * he),
      an = (() => {
        const angle = Math.atan2(direction[1], direction[0]);
        if (state._an == null) state._an = angle;
        const k = angle - state._an;
        state._an += Math.atan2(Math.sin(k), Math.cos(k)) * Math.min(1, Math.max(0, dt) * 22);
        return state._an;
      })();
    ctx.save();
    ctx.translate(body[0][0], body[0][1]);
    ctx.rotate(an);
    if (!state.over && !near && Math.sin(T * 2.6) > 0.55) {
      ctx.strokeStyle = '#E8375F';
      ctx.lineWidth = cellSize * 0.09;
      ctx.beginPath();
      ctx.moveTo(headRadius, 0);
      ctx.lineTo(headRadius * 1.55, Math.sin(T * 24) * 0.35);
      ctx.lineTo(headRadius * 1.85, -headRadius * 0.22);
      ctx.moveTo(headRadius * 1.55, Math.sin(T * 24) * 0.35);
      ctx.lineTo(headRadius * 1.85, headRadius * 0.22);
      ctx.stroke();
    }
    const wl = Math.cos(-an - 2.2),
      wm = Math.sin(-an - 2.2);
    gradient = ctx.createRadialGradient(
      headRadius * 0.1 + wl * headRadius * 0.45,
      wm * headRadius * 0.45,
      headRadius * 0.05,
      headRadius * 0.1 + wl * headRadius * 0.12,
      wm * headRadius * 0.12,
      headRadius * 1.28,
    );
    gradient.addColorStop(0, mix(col, '#FFFFFF', 0.62));
    gradient.addColorStop(0.35, mix(col, '#FFFFFF', 0.24));
    gradient.addColorStop(0.7, col);
    gradient.addColorStop(1, mix(col, '#1B1233', 0.34));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(headRadius * 0.1, 0, headRadius * 1.16, headRadius, 0, 0, 7);
    ctx.fill();
    if (near) {
      ctx.fillStyle = '#7A1230';
      ctx.beginPath();
      ctx.ellipse(headRadius * 0.95, 0, headRadius * 0.36, headRadius * 0.5, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FF8FA8';
      ctx.beginPath();
      ctx.ellipse(headRadius * 0.84, 0, headRadius * 0.18, headRadius * 0.28, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,140,170,.75)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(headRadius * 0.62, side * headRadius * 0.62, headRadius * 0.17, 0, 7);
      ctx.fill();
    }
    const bl = T % 3.1 < 0.12;
    for (const side of [-1, 1]) {
      const ex = headRadius * 0.18,
        ey = side * headRadius * 0.52;
      if (state.over) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = headRadius * 0.17;
        ctx.beginPath();
        ctx.moveTo(ex - headRadius * 0.2, ey - headRadius * 0.2);
        ctx.lineTo(ex + headRadius * 0.2, ey + headRadius * 0.2);
        ctx.moveTo(ex + headRadius * 0.2, ey - headRadius * 0.2);
        ctx.lineTo(ex - headRadius * 0.2, ey + headRadius * 0.2);
        ctx.stroke();
        continue;
      }
      if (bl) {
        ctx.strokeStyle = '#2A2D3A';
        ctx.lineWidth = headRadius * 0.14;
        ctx.beginPath();
        ctx.moveTo(ex, ey - headRadius * 0.26);
        ctx.lineTo(ex, ey + headRadius * 0.26);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex, ey, headRadius * 0.36, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#2A2D3A';
      ctx.beginPath();
      ctx.arc(ex + headRadius * 0.12, ey, headRadius * 0.21, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex + headRadius * 0.17, ey - headRadius * 0.09, headRadius * 0.08, 0, 7);
      ctx.fill();
    }
    ctx.restore();
    if (state.record && !state.over)
      crown(
        ctx,
        body[0][0] - direction[0] * headRadius * 0.5,
        body[0][1] - headRadius * (direction[0] ? 0.95 : 0.7),
        headRadius * 0.8,
      );
    if (state.over && state.dead) {
      const e = (t - state.dead) / 1000;
      ctx.fillStyle = '#FFD25E';
      for (let i = 0; i < 3; i++) {
        const a = e * 5 + i * 2.094;
        star(
          ctx,
          body[0][0] + Math.cos(a) * cellSize * 0.95,
          body[0][1] - cellSize * 0.75 + Math.sin(a) * cellSize * 0.3,
          1.35,
          e * 3,
        );
      }
    }
    if (window.snakeTopLayer) snakeTopLayer(ctx, state, cellSize, T);
    parts(ctx, state, dt);
    if (!state.go) {
      // the sign and its four arrows stand under the tail, or above the head where the garden is short
      const tail = (state.sn[2][1] + 1) * cellSize + 14,
        below = Math.max(R * cellSize * 0.68, tail),
        y = top + (below + 12 < R * cellSize ? below : state.sn[0][1] * cellSize - 14),
        b = Math.sin(T * 3) * 0.8;
      ctx.fillStyle = 'rgba(42,45,58,.88)';
      ctx.beginPath();
      ctx.roundRect(24, y - 5, 52, 10, 5);
      ctx.fill();
      arcadeText(ctx, handWords('Swipe to start', 'Arrow keys to start'), 50, y + 0.2, 4.2, '#fff');
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const [dx, dy] of [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ]) {
        const X = 50 + dx * (33 + b),
          Y = y + dy * (10 + b);
        ctx.beginPath();
        ctx.moveTo(X - dx * 1.6 - dy * 2, Y - dy * 1.6 - dx * 2);
        ctx.lineTo(X, Y);
        ctx.lineTo(X - dx * 1.6 + dy * 2, Y - dy * 1.6 + dx * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  };
}
