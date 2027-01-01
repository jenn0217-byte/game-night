/* Stack Up: the blocks */
/* Stack Up: whole tower in view, bounce, sparkles, streak growth, pull-back at the end */
const K = ARC.stack;
if (K) {
  const HT = 4,
    SC = 1.22;
  K.rules = [
    'Tallest tower wins',
    'Tap to drop the slab. Slabs come from alternating sides.',
    'The part hanging over is sliced off, so the slabs shrink.',
    'A perfect drop keeps the full size and scores 2 extra.',
    'Four perfect drops in a row fill the stars and make the slab grow again.',
  ];

  K.init = function (state) {
    K.initTower(state);
    state.hue = 330 + state.rnd() * 14;
    state.zoom = 1;
    state.combo = 0;
  };
  K.hud = state => `${state.b.length - 1} high`;
  const GROW = 4, // perfect drops in a row that make the slab grow
    PLACES = [
      '',
      'Over the rooftops',
      'Up with the stars',
      'Past the balloons',
      'Out in space',
      'Higher than the moon',
    ];
  /* two things to beat: the other player's score and your own tallest tower */
  const passSign = (state, high) => {
    const rival = arcRival();
    if (state.toBeat == null) state.toBeat = rival && rival.score > state.score ? rival.score : 0;
    if (state.toBeat && state.score > state.toBeat) {
      state.toBeat = 0;
      arcSign(state, `You passed ${rival.name}!`, 'Keep going', { rank: 3, ms: 1500, y: 0.26 });
    } else if (state.bst >= 5 && high === state.bst + 1)
      arcSign(state, 'New best!', `${high} high`, { rank: 3, ms: 1500, y: 0.26 });
  };
  const endSign = (state, high) => {
    const less = (state.bst || 0) - high;
    const note =
      less < 0 && state.bst >= 5 ? 'Your tallest tower yet' : less > 0 && less < 6 ? `${less} short of your best` : '';
    arcSign(state, high + ' high!', note, { rank: 4, ms: 2600, y: 0.17 });
  };
  /* four stars fill up with perfect drops, then the slab grows */
  const drawStreak = (ctx, state, t) => {
    if (!state.combo || state.over) return;
    const full = state.combo >= GROW,
      y = state.H * 0.92,
      pop = state.streakSeen === state.combo ? 0 : 1;
    if (pop) {
      state.streakSeen = state.combo;
      state.streakT = t;
    }
    const e = Math.min(1, (t - state.streakT) / 260);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.beginPath();
    ctx.roundRect(50 - 25, y - 5.6, 50, 11.2, 5.6);
    ctx.fill();
    for (let i = 0; i < GROW; i++) {
      const on = i < state.combo,
        big = on && i === Math.min(GROW, state.combo) - 1 ? 1 + 0.6 * Math.sin(e * Math.PI) : 1;
      ctx.fillStyle = on ? '#F2559A' : '#EBD3DF';
      star(ctx, 32 + i * 8, y, 3.1 * big);
    }
    ctx.fillStyle = '#2A2D3A';
    ctx.font = golfFont(3.9, 700);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(full ? '×' + state.combo : state.combo + '/' + GROW, 72.5, y + 0.2);
    ctx.restore();
  };
  /* a flag goes up on the finished tower */
  const drawFlag = (ctx, state, t, project, count) => {
    const e = Math.min(1, Math.max(0, (t - state.end - 900) / 350));
    if (!e) return;
    const top = state.b[count - 1],
      [x, y] = project(top.x + top.w / 2, count - 1, top.z + top.d / 2),
      h = 13 * (1 - Math.pow(1 - e, 3)),
      wave = LESS_MOTION ? 0 : Math.sin(t / 170);
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - h);
    ctx.stroke();
    ctx.fillStyle = '#F2559A';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.quadraticCurveTo(x + 4.5, y - h - 1.6 + wave, x + 10 * e, y - h + 0.6 + wave * 0.8);
    ctx.lineTo(x + 7.8 * e, y - h + 3.2 + wave * 0.6);
    ctx.lineTo(x + 10 * e, y - h + 6.2 + wave * 0.6);
    ctx.quadraticCurveTo(x + 4.5, y - h + 4.6 + wave, x, y - h + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  /* the house under the tower: two walls with rows of windows, a ledge all round, a flat roof */
  const drawRoofHouse = (ctx, { A, B, C, D, height, scale }) => {
    const quad = (a, b, c, d, paint) => {
      ctx.fillStyle = paint;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(d[0], d[1]);
      ctx.closePath();
      ctx.fill();
    };
    const wall = (from, to, light, dark) => {
      const paint = ctx.createLinearGradient(0, C[1], 0, C[1] + 62);
      paint.addColorStop(0, light);
      paint.addColorStop(1, dark);
      quad(from, to, [to[0], height + 60], [from[0], height + 60], paint);
      const along = (part, down) => [
        from[0] + (to[0] - from[0]) * part,
        from[1] + (to[1] - from[1]) * part + down * scale,
      ];
      quad(along(0, 3), along(1, 3), along(1, 4.2), along(0, 4.2), 'rgba(40,24,90,.25)');
      return along;
    };
    const left = wall(D, C, '#7E67B8', '#5D4796'),
      right = wall(B, C, '#614B9C', '#443378');
    for (let row = 0; row < 7; row++)
      for (let column = 0; column < 4; column++)
        for (const [along, side] of [
          [left, 0],
          [right, 1],
        ]) {
          const start = 0.09 + column * 0.225,
            down = 7 + row * 7.6,
            lit = (row * 3 + column * 5 + side * 2) % 4,
            pane = (a, b, c, d, color) => quad(along(a, c), along(b, c), along(b, d), along(a, d), color);
          pane(start - 0.012, start + 0.157, down - 0.5, down + 5.2, side ? '#3B2C6B' : '#523E89');
          pane(
            start,
            start + 0.145,
            down,
            down + 4.6,
            lit ? (side ? '#F2C879' : '#FFE09A') : side ? '#4D3C85' : '#65509E',
          );
          pane(start, start + 0.145, down, down + 1.1, lit ? '#FFF3CF' : 'rgba(190,170,240,.35)');
          pane(start - 0.02, start + 0.165, down + 5.2, down + 5.9, side ? '#7B65B4' : '#A08AD6');
        }
    /* ledge: its front edges stand a little below the roof */
    quad(D, C, [C[0], C[1] + 3 * scale], [D[0], D[1] + 3 * scale], '#A48FDA');
    quad(B, C, [C[0], C[1] + 3 * scale], [B[0], B[1] + 3 * scale], '#7A64B6');
    quad(A, B, C, D, '#B5A2E6');
    const middle = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2],
      inner = p => [middle[0] + (p[0] - middle[0]) * 0.95, middle[1] + (p[1] - middle[1]) * 0.95];
    quad(inner(A), inner(B), inner(C), inner(D), '#8E78C6');
  };
  const mid = (state, q, i) => (state._P ? state._P(q.x + q.w / 2, i, q.z + q.d / 2) : [50, state.H * 0.5]);
  K.dropSlab = function (state) {
    if (state.over || performance.now() - (state.t0c || 0) < 90) return;
    state.t0c = performance.now();
    const moving = state.mv,
      t = state.b[state.b.length - 1],
      ax = state.ax ? 'x' : 'z',
      sz = state.ax ? 'w' : 'd',
      count = state.b.length;
    const lo = Math.max(moving[ax], t[ax]),
      hi = Math.min(moving[ax] + moving[sz], t[ax] + t[sz]);
    if (hi - lo <= 0) {
      state.over = true;
      state.end = performance.now();
      state.chop.push({ ...moving, y: count, vy: 0 });
      endSign(state, count - 1);
      shake(state, 4);
      fx('thunk');
      buzz(50);
      state.finQ = 1;
      setTimeout(() => {
        if (ARS && ARS.S === state) {
          const g = cur();
          if (g) arcFinish(g);
        }
      }, 2300);
      return;
    } // time to see the whole tower
    if (Math.abs(moving[ax] - t[ax]) < 1.2) {
      moving[ax] = t[ax];
      state.score += 2;
      state.combo = (state.combo || 0) + 1;
      state.perf.push({ i: count, t: state.t, ...t });
      const e = mid(state, t, count);
      state.fx = state.fx.filter(q => !/^Perfect/.test(q.txt)); // one at a time, or they pile up
      arcPop(
        state,
        state.combo > 1 ? 'Perfect ×' + state.combo : 'Perfect!',
        50,
        Math.max(30, e[1] - 20),
        '#fff',
        true,
      );
      burst(
        state,
        e[0],
        e[1],
        10 + Math.min(14, state.combo * 3),
        ['#fff', '#FFD25E', '#FFB3D1'],
        30 + state.combo * 3,
        {
          s: 1,
          g: 40,
          l: 0.7,
        },
      );
      fx('note', { pitch: 1 + state.combo * 0.06 });
      buzz(15);
      if (state.combo >= GROW) {
        if (state.combo === GROW && (moving.w < 30 || moving.d < 30))
          arcSign(state, 'Bigger slab!', 'Keep the perfect drops going', { y: 0.26 });
        for (const [a, s] of [
          ['x', 'w'],
          ['z', 'd'],
        ]) {
          const add = Math.min(2.4, 30 - moving[s]);
          if (add > 0) {
            moving[s] += add;
            moving[a] -= add / 2;
          }
        }
      }
    } else {
      state.combo = 0;
      const cut = { ...moving };
      if (moving[ax] < t[ax]) {
        cut[sz] = t[ax] - moving[ax];
      } else {
        cut[ax] = hi;
        cut[sz] = moving[ax] + moving[sz] - hi;
      }
      state.chop.push({ ...cut, y: count, vy: 0, ax, dir: moving[ax] < t[ax] ? -1 : 1 });
      moving[ax] = lo;
      moving[sz] = hi - lo;
      fx('tok');
      buzz(6);
    }
    state.b.push({ x: moving.x, z: moving.z, w: moving.w, d: moving.d });
    state.land = performance.now();
    state.score += 1;
    state.ax = 1 - state.ax;
    const n = state.b.length,
      sp = Math.min(80, 34 + n * 1.4);
    if ((n - 1) % 10 === 0) {
      arcSign(state, n - 1 + ' high!', PLACES[(n - 1) / 10] || '', { rank: 2, y: 0.26 });
      burst(state, 50, state.H * 0.34, 22, ['#FFD25E', '#fff', '#FF7DB0'], 44, { s: 1, l: 0.9 });
    }
    passSign(state, n - 1);
    state.mv = state.ax
      ? { x: -34, z: moving.z, w: moving.w, d: moving.d, dir: 1, sp }
      : { x: moving.x, z: -34, w: moving.w, d: moving.d, dir: 1, sp };
  };
  K.step = function (state, dt) {
    const moving = state.mv,
      ax = state.ax ? 'x' : 'z';
    moving[ax] += moving.dir * moving.sp * dt;
    if (moving[ax] > 38) moving.dir = -1;
    if (moving[ax] < -38) moving.dir = 1;
    const want = Math.max(0, state.b.length - 7);
    state.cam += (want - state.cam) * Math.min(1, dt * 4);
  };
  K.draw = function (ctx, state, t) {
    const height = state.H,
      dt = tick(state, t),
      count = state.b.length;
    for (const q of state.chop) {
      q.vy += 60 * dt;
      q.y -= q.vy * dt * 0.25;
      if (q.ax) q[q.ax] += q.dir * 9 * dt;
    }
    state.chop = state.chop.filter(q => q.y > state.cam - 34);
    let z = 1;
    if (state.end) {
      const e = Math.min(1, Math.max(0, (t - state.end - 250) / 800)),
        k = 1 - Math.pow(1 - e, 3),
        fit = Math.min(1, (height * 0.56) / (count * HT * SC + 30 * SC));
      state._c0 = state._c0 == null ? state.cam : state._c0;
      z = 1 + (fit - 1) * k;
      state.cam = state._c0 * (1 - k);
    }
    drawCity(ctx, height, state.cam * HT * SC * 0.8);
    window.stackHeightMark?.(ctx, state, height, t);
    ctx.save();
    shaken(ctx, state, dt);
    const base = height * 0.74,
      k = SC * z,
      project = (cam, Y, Z) => [50 + (cam - Z) * k * 0.866, base + (cam + Z - 30) * k * 0.5 - (Y - state.cam) * HT * k];
    state._P = project;
    const la = state.land ? (t - state.land) / 200 : 9;
    const quad = (a, b, d, e, f) => {
      ctx.fillStyle = f;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(d[0], d[1]);
      ctx.lineTo(e[0], e[1]);
      ctx.closePath();
      ctx.fill();
    };
    const box = (block, i, options) => {
      options = options || {};
      const height = options.h || 1,
        y = i - (options.dy || 0),
        hu = (state.hue + Math.max(0, i) * 7) % 360,
        A = project(block.x, y, block.z),
        B = project(block.x + block.w, y, block.z),
        corner = project(block.x + block.w, y, block.z + block.d),
        D = project(block.x, y, block.z + block.d),
        b = project(block.x + block.w, y - height, block.z),
        cc = project(block.x + block.w, y - height, block.z + block.d),
        d = project(block.x, y - height, block.z + block.d);
      quad(D, corner, cc, d, `hsl(${hu},66%,58%)`);
      quad(B, corner, cc, b, `hsl(${hu},58%,47%)`);
      quad(A, B, corner, D, `hsl(${hu},82%,${options.hot ? 84 : 75}%)`);
      ctx.lineWidth = 0.5 * z;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.62)';
      ctx.beginPath();
      ctx.moveTo(D[0], D[1]);
      ctx.lineTo(corner[0], corner[1]);
      ctx.lineTo(B[0], B[1]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(60,20,80,.16)';
      ctx.beginPath();
      ctx.moveTo(d[0], d[1]);
      ctx.lineTo(cc[0], cc[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    };
    /* roof the tower stands on */
    if (state.cam < 9) {
      const r = { x: -4, z: -4, w: 38, d: 38 },
        A = project(r.x, -1, r.z),
        B = project(r.x + r.w, -1, r.z),
        C = project(r.x + r.w, -1, r.z + r.d),
        D = project(r.x, -1, r.z + r.d);
      if (z === 1) {
        const left = D[0] - 1,
          top = A[1] - 1,
          moved = ([x, y]) => [x - left, y - top];
        window.stackPicture(ctx, 'roof', left, top, B[0] - left + 1, height * 0.62, pen =>
          drawRoofHouse(pen, { A: moved(A), B: moved(B), C: moved(C), D: moved(D), height: height * 0.62, scale: k }),
        );
      } else drawRoofHouse(ctx, { A, B, C, D, height, scale: k });
      /* the tower's shadow falls on the roof, away from the sun */
      const first = state.b[0],
        spot = (dx, dz) => project(first.x + dx, -1, first.z + dz);
      quad(
        spot(-0.4, -0.4),
        spot(first.w + 2.6, -0.4),
        spot(first.w + 2.6, first.d + 2.6),
        spot(-0.4, first.d + 2.6),
        'rgba(58,34,110,.3)',
      );
    }
    window.stackBestLine?.(ctx, state, project);
    const lo = Math.max(0, Math.floor(state.cam) - 9);
    for (let i = lo; i < count; i++)
      box(state.b[i], i, {
        dy: la < 1 && i > count - 4 ? (Math.sin(la * Math.PI) * 0.2 * (i - count + 4)) / 3 : 0,
        hot: la < 0.6 && i === count - 1,
      });
    for (const p of state.perf) {
      const e = (state.t - p.t) / 0.6;
      if (e > 1) continue;
      const pad = 1 + e * 7,
        A = project(p.x - pad, p.i, p.z - pad),
        B = project(p.x + p.w + pad, p.i, p.z - pad),
        C = project(p.x + p.w + pad, p.i, p.z + p.d + pad),
        D = project(p.x - pad, p.i, p.z + p.d + pad);
      ctx.strokeStyle = `rgba(255,255,255,${1 - e})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]);
      ctx.lineTo(B[0], B[1]);
      ctx.lineTo(C[0], C[1]);
      ctx.lineTo(D[0], D[1]);
      ctx.closePath();
      ctx.stroke();
    }
    if (!state.over) {
      const moving = state.mv,
        u = state.b[count - 1],
        x0 = Math.max(moving.x, u.x),
        x1 = Math.min(moving.x + moving.w, u.x + u.w),
        z0 = Math.max(moving.z, u.z),
        z1 = Math.min(moving.z + moving.d, u.z + u.d);
      if (x1 > x0 && z1 > z0)
        quad(
          project(x0, count - 1, z0),
          project(x1, count - 1, z0),
          project(x1, count - 1, z1),
          project(x0, count - 1, z1),
          'rgba(70,20,80,.2)',
        );
      box(moving, count);
    }
    for (const q of state.chop) {
      ctx.globalAlpha = 0.95;
      box(q, q.y);
    }
    ctx.globalAlpha = 1;
    if (state.end) drawFlag(ctx, state, t, project, count);
    parts(ctx, state, dt);
    ctx.restore();
    drawStreak(ctx, state, t);
    if (count < 3 && !state.over) {
      const p = 1 + Math.sin(t / 220) * 0.03;
      ctx.fillStyle = 'rgba(42,45,58,.86)';
      ctx.beginPath();
      ctx.roundRect(27, height * 0.2 - 5, 46, 10, 5);
      ctx.fill();
      arcadeText(ctx, handWords('Tap to drop', 'Space to drop'), 50, height * 0.2 + 0.2, 4.2 * p, '#fff');
    }
  };
  /*
   * Stack Up: the sky changes as the tower climbs (birds, balloon, plane, night, moon, planets,
   * rocket), your best height is marked beside the tower.
   */
  {
    const bk = 'gnStackBest',
      best = () => {
        return +Saved.get(bk) || 0;
      };

    K.down = function (state) {
      if (state.bst == null) state.bst = best();
      const count = state.b.length;
      K.dropSlab(state);
      const n = state.b.length - 1;
      if (count !== state.b.length && state.bst >= 5 && n === state.bst + 1) {
        fx('chime', { vol: 0.7, pitch: 1.25 });
        burst(state, 50, state.H * 0.4, 26, ['#FF8FBE', '#fff', '#8FD8FF'], 46, { s: 1, l: 1 });
      }
      if (state.over && n > state.bst) {
        Saved.set(bk, n);
      }
    };
    const lerp = (a, b, k) => a + (b - a) * k,
      cl = x => Math.max(0, Math.min(1, x));
    /* [height in slabs, x, kind, drift] */
    const SKY83 = [
      [3, 20, 'birds', 5],
      [7, 80, 'balloon', 1.4],
      [10, 30, 'birds', -6],
      [13, 20, 'plane', 9],
      [17, 16, 'balloon2', -1.2],
      [22, 79, 'moon', 0],
      [28, 24, 'star5', 0],
      [33, 82, 'ringed', 0.4],
      [38, 16, 'sat', 3],
      [43, 80, 'earth', 0],
      [49, 18, 'rocket', 2],
      [56, 80, 'pinkp', 0],
      [64, 20, 'ringed', 0.4],
      [72, 80, 'rocket', -2],
      [82, 20, 'moon', 0],
    ];
    const stackScene = {
      birds(ctx, t) {
        ctx.strokeStyle = 'rgba(60,40,100,.75)';
        ctx.lineWidth = 0.7;
        ctx.lineCap = 'round';
        for (const [x, y, p] of [
          [0, 0, 0],
          [6, 2.4, 1],
          [-5.5, 3, 2],
        ]) {
          const f = 1.3 * Math.sin(t * 7 + p);
          ctx.beginPath();
          ctx.moveTo(x - 2.3, y - f);
          ctx.quadraticCurveTo(x - 1, y - 1 - f * 0.2, x, y);
          ctx.quadraticCurveTo(x + 1, y - 1 - f * 0.2, x + 2.3, y - f);
          ctx.stroke();
        }
      },
      bal(ctx, A, B) {
        const gradient = ctx.createRadialGradient(-2.5, -4, 1, 0, 0, 9);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.35, A);
        gradient.addColorStop(1, A);
        ctx.beginPath();
        ctx.moveTo(-1.8, 9.6);
        ctx.bezierCurveTo(-9, 4, -9.5, -9, 0, -9);
        ctx.bezierCurveTo(9.5, -9, 9, 4, 1.8, 9.6);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = B;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.7, 10, 0, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-9, 0, 2.6, 10, 0, 0, 7);
        ctx.ellipse(9, 0, 2.6, 10, 0, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#7A5236';
        ctx.lineWidth = 0.35;
        ctx.beginPath();
        ctx.moveTo(-1.6, 9.6);
        ctx.lineTo(-1.3, 12.4);
        ctx.moveTo(1.6, 9.6);
        ctx.lineTo(1.3, 12.4);
        ctx.stroke();
        ctx.fillStyle = '#B97B4B';
        ctx.beginPath();
        ctx.roundRect(-1.9, 12.2, 3.8, 2.8, 0.6);
        ctx.fill();
        ctx.fillStyle = '#8F5A34';
        ctx.fillRect(-1.9, 12.2, 3.8, 0.8);
      },
      balloon(c) {
        stackScene.bal(c, '#FF7FB0', '#FFFFFF');
      },
      balloon2(c) {
        stackScene.bal(c, '#5BB8FF', '#FFE3A6');
      },
      plane(ctx, t, s) {
        ctx.scale(s, 1);
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath();
        ctx.roundRect(-30, -0.5, 21, 1, 0.5);
        ctx.fill();
        ctx.fillStyle = '#FF6FA8';
        ctx.beginPath();
        ctx.moveTo(-8, -1);
        ctx.lineTo(-10.4, -5);
        ctx.lineTo(-7.6, -5);
        ctx.lineTo(-4, -1);
        ctx.fill();
        const gradient = ctx.createLinearGradient(0, -2.4, 0, 2.4);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#CBD3EE');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-9, -1);
        ctx.quadraticCurveTo(-3, -2.6, 5, -2.2);
        ctx.quadraticCurveTo(9.6, -1.6, 9.8, 0.2);
        ctx.quadraticCurveTo(9, 2.1, 4, 2.1);
        ctx.lineTo(-4, 1.8);
        ctx.quadraticCurveTo(-8, 1.2, -9, -1);
        ctx.fill();
        ctx.fillStyle = '#5BB8FF';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(-2.6 + i * 2.1, -0.5, 0.55, 0, 7);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.moveTo(6.6, -1.5);
        ctx.lineTo(8.6, -0.7);
        ctx.lineTo(6.6, -0.5);
        ctx.fill();
        ctx.fillStyle = '#F2559A';
        ctx.beginPath();
        ctx.moveTo(1.8, 0.6);
        ctx.lineTo(-3.4, 5);
        ctx.lineTo(-1, 5);
        ctx.lineTo(4.4, 0.8);
        ctx.fill();
      },
      ball(ctx, r, A, B) {
        const gradient = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r);
        gradient.addColorStop(0, A);
        gradient.addColorStop(1, B);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 7);
        ctx.fill();
      },
      moon(ctx) {
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = '#FFF6D8';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
        stackScene.ball(ctx, 9.5, '#FFFDF2', '#E9DDBB');
        ctx.fillStyle = 'rgba(190,172,130,.45)';
        for (const [x, y, r] of [
          [-3, -2, 1.9],
          [3.4, 2.2, 2.4],
          [2.6, -4.6, 1.2],
          [-3.6, 4.2, 1.4],
        ]) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 7);
          ctx.fill();
        }
      },
      star5(ctx, t) {
        ctx.rotate(Math.sin(t) * 0.1);
        ctx.fillStyle = '#FFE27A';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            r = i % 2 ? 2.5 : 5.6;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#FFE27A';
        ctx.stroke();
        ctx.fill();
        ctx.fillStyle = '#7A5236';
        ctx.beginPath();
        ctx.arc(-1.2, -0.3, 0.45, 0, 7);
        ctx.arc(1.2, -0.3, 0.45, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#7A5236';
        ctx.lineWidth = 0.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0.5, 1, 0.3, 2.84);
        ctx.stroke();
      },
      ringed(ctx) {
        ctx.rotate(-0.35);
        const R = (a, b) => {
          ctx.strokeStyle = '#FFD9E8';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 3.4, 0, a, b);
          ctx.stroke();
        };
        R(Math.PI, Math.PI * 2);
        stackScene.ball(ctx, 7, '#FFC9A0', '#E8739A');
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, 7);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.25)';
        ctx.fillRect(-8, -3.4, 16, 1.5);
        ctx.fillRect(-8, 2.3, 16, 1.1);
        ctx.restore();
        R(0, Math.PI);
      },
      earth(ctx) {
        stackScene.ball(ctx, 10, '#A9E2FF', '#3E8FE0');
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, 7);
        ctx.clip();
        ctx.fillStyle = '#6FCF87';
        for (const [x, y, a, b, r] of [
          [-4, -4, 5, 3, 0.5],
          [4, 1, 3.6, 5, -0.4],
          [-5, 6, 4, 2.2, 0.2],
          [6, -7, 3, 1.8, 0],
        ]) {
          ctx.beginPath();
          ctx.ellipse(x, y, a, b, r, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        for (const [x, y, w] of [
          [-7, 1, 8],
          [0, -6, 7],
          [0, 5, 8],
        ]) {
          ctx.beginPath();
          ctx.roundRect(x, y, w, 1.4, 0.7);
          ctx.fill();
        }
        ctx.restore();
      },
      pinkp(ctx) {
        stackScene.ball(ctx, 8.5, '#E3C4FF', '#8A5BE0');
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        for (const [x, y, r] of [
          [-3, 1, 2.2],
          [3, -3, 1.6],
          [2.6, 4, 1.3],
        ]) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 7);
          ctx.fill();
        }
      },
      sat(ctx, t) {
        ctx.rotate(-0.3 + Math.sin(t * 0.6) * 0.08);
        ctx.fillStyle = '#4E86E8';
        for (const x of [-9, 3.2]) {
          ctx.beginPath();
          ctx.roundRect(x, -1.9, 5.8, 3.8, 0.5);
          ctx.fill();
        }
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.25;
        for (const x of [-7.1, -5.2, 5.1, 7]) {
          ctx.beginPath();
          ctx.moveTo(x, -1.9);
          ctx.lineTo(x, 1.9);
          ctx.stroke();
        }
        ctx.fillStyle = '#E8ECFA';
        ctx.beginPath();
        ctx.roundRect(-2.6, -2.6, 5.2, 5.2, 1);
        ctx.fill();
        ctx.fillStyle = '#FF8FBE';
        ctx.beginPath();
        ctx.arc(0, 0, 1.2, 0, 7);
        ctx.fill();
      },
      rocket(ctx, t) {
        ctx.rotate(0.5);
        const f = 3 + Math.sin(t * 22) * 0.8;
        ctx.fillStyle = '#FFB03A';
        ctx.beginPath();
        ctx.moveTo(-1.7, 7);
        ctx.quadraticCurveTo(0, 7 + f * 2.2, 1.7, 7);
        ctx.fill();
        ctx.fillStyle = '#FFF0A8';
        ctx.beginPath();
        ctx.moveTo(-0.9, 7);
        ctx.quadraticCurveTo(0, 7 + f, 0.9, 7);
        ctx.fill();
        ctx.fillStyle = '#F2559A';
        ctx.beginPath();
        ctx.moveTo(-3, 2);
        ctx.lineTo(-5.6, 7.6);
        ctx.lineTo(-2, 6);
        ctx.moveTo(3, 2);
        ctx.lineTo(5.6, 7.6);
        ctx.lineTo(2, 6);
        ctx.fill();
        const gradient = ctx.createLinearGradient(-3.4, 0, 3.4, 0);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#C5CDEB');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.bezierCurveTo(5, -3, 4, 4, 2.2, 7);
        ctx.lineTo(-2.2, 7);
        ctx.bezierCurveTo(-4, 4, -5, -3, 0, -9);
        ctx.fill();
        ctx.fillStyle = '#F2559A';
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.quadraticCurveTo(2.4, -6, 2.9, -4);
        ctx.lineTo(-2.9, -4);
        ctx.quadraticCurveTo(-2.4, -6, 0, -9);
        ctx.fill();
        ctx.fillStyle = '#5BB8FF';
        ctx.beginPath();
        ctx.arc(0, -0.6, 1.6, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      },
    };
    window.stackHeightMark = (ctx, state, height, t) => {
      const reducedMotion = LESS_MOTION,
        camera = state.cam,
        T = reducedMotion ? 0 : t / 1000,
        n = cl((camera - 9) / 14),
        nightness = cl((camera - 26) / 16);
      if (n > 0) {
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(
          0,
          `rgba(${lerp(38, 14, nightness) | 0},${lerp(30, 12, nightness) | 0},${lerp(110, 52, nightness) | 0},${0.97 * n})`,
        );
        gradient.addColorStop(
          1,
          `rgba(${lerp(120, 58, nightness) | 0},${lerp(70, 34, nightness) | 0},${lerp(170, 120, nightness) | 0},${0.93 * n})`,
        );
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 100, height);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 46; i++) {
          const x = (i * 37.7) % 100,
            y = (((i * 61.3) % height) + camera * (1.2 + (i % 3) * 0.5)) % height;
          ctx.globalAlpha = n * (0.4 + 0.5 * Math.abs(Math.sin(T * 1.3 + i * 2.1)));
          ctx.beginPath();
          ctx.arc(x, y, 0.25 + (i % 4) * 0.13, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (!reducedMotion && nightness > 0.2) {
          const q = (T % 5.5) / 0.9;
          if (q < 1) {
            const k = Math.floor(T / 5.5),
              x = 20 + ((k * 43) % 60),
              y = height * (0.12 + (k % 4) * 0.09);
            ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - q)})`;
            ctx.lineWidth = 0.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x + q * 26, y + q * 13);
            ctx.lineTo(x + q * 26 - 8, y + q * 13 - 4);
            ctx.stroke();
          }
        }
      }
      for (const [a, x, k, v] of SKY83) {
        const y = height * 0.46 - (a - camera) * 6.2 + (reducedMotion ? 0 : Math.sin(T * 0.8 + a) * 1.2);
        if (y < -22 || y > height + 18) continue;
        const X =
          Math.abs(v) < 2
            ? x + Math.sin(T * 0.3 + a) * Math.abs(v) * 2
            : v > 0
              ? ((x + T * v) % 140) - 20
              : 120 - ((100 - x - T * v) % 140);
        ctx.save();
        ctx.translate(X, y);
        stackScene[k](ctx, T, Math.sign(v) || 1);
        ctx.restore();
      }
    };
    /* your best height: a dashed line behind the tower with a tag */
    window.stackBestLine = (ctx, state, project) => {
      if (state.bst == null) state.bst = best();
      if (state.bst < 5) return;
      const y = project(15, state.bst, 15)[1];
      if (y < 18 || y > state.H - 6) return;
      const over = state.b.length - 1 > state.bst;
      ctx.save();
      ctx.strokeStyle = over ? 'rgba(255,255,255,.5)' : '#fff';
      ctx.lineWidth = 0.7;
      ctx.setLineDash([2.4, 1.8]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(100, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = golfFont(3.1, 600);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const s = 'Best ' + state.bst,
        textWidth = ctx.measureText(s).width + 5;
      ctx.fillStyle = '#F2559A';
      ctx.beginPath();
      ctx.roundRect(2, y - 3.1, textWidth, 6.2, 3.1);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(s, 4.5, y + 0.2);
      ctx.restore();
    };
  }
}
