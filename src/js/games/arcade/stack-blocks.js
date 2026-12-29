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

  K.init = function (S) {
    K.initTower(S);
    S.hue = 330 + S.rnd() * 14;
    S.zoom = 1;
    S.combo = 0;
  };
  K.hud = S => `${S.b.length - 1} high`;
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
  const passSign = (S, high) => {
    const rival = arcRival();
    if (S.toBeat == null) S.toBeat = rival && rival.score > S.score ? rival.score : 0;
    if (S.toBeat && S.score > S.toBeat) {
      S.toBeat = 0;
      arcSign(S, `You passed ${rival.name}!`, 'Keep going', { rank: 3, ms: 1500, y: 0.26 });
    } else if (S.bst >= 5 && high === S.bst + 1)
      arcSign(S, 'New best!', `${high} high`, { rank: 3, ms: 1500, y: 0.26 });
  };
  const endSign = (S, high) => {
    const less = (S.bst || 0) - high;
    const note =
      less < 0 && S.bst >= 5 ? 'Your tallest tower yet' : less > 0 && less < 6 ? `${less} short of your best` : '';
    arcSign(S, high + ' high!', note, { rank: 4, ms: 2600, y: 0.17 });
  };
  /* four stars fill up with perfect drops, then the slab grows */
  const drawStreak = (c, S, t) => {
    if (!S.combo || S.over) return;
    const full = S.combo >= GROW,
      y = S.H * 0.92,
      pop = S.streakSeen === S.combo ? 0 : 1;
    if (pop) {
      S.streakSeen = S.combo;
      S.streakT = t;
    }
    const e = Math.min(1, (t - S.streakT) / 260);
    c.save();
    c.fillStyle = 'rgba(255,255,255,.94)';
    c.beginPath();
    c.roundRect(50 - 25, y - 5.6, 50, 11.2, 5.6);
    c.fill();
    for (let i = 0; i < GROW; i++) {
      const on = i < S.combo,
        big = on && i === Math.min(GROW, S.combo) - 1 ? 1 + 0.6 * Math.sin(e * Math.PI) : 1;
      c.fillStyle = on ? '#F2559A' : '#EBD3DF';
      star(c, 32 + i * 8, y, 3.1 * big);
    }
    c.fillStyle = '#2A2D3A';
    c.font = mgFont(3.9, 700);
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    c.fillText(full ? '×' + S.combo : S.combo + '/' + GROW, 72.5, y + 0.2);
    c.restore();
  };
  /* a flag goes up on the finished tower */
  const drawFlag = (c, S, t, P0, n) => {
    const e = Math.min(1, Math.max(0, (t - S.end - 900) / 350));
    if (!e) return;
    const top = S.b[n - 1],
      [x, y] = P0(top.x + top.w / 2, n - 1, top.z + top.d / 2),
      h = 13 * (1 - Math.pow(1 - e, 3)),
      wave = GN_RM ? 0 : Math.sin(t / 170);
    c.save();
    c.strokeStyle = '#fff';
    c.lineWidth = 1.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - h);
    c.stroke();
    c.fillStyle = '#F2559A';
    c.strokeStyle = '#fff';
    c.lineWidth = 0.7;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x, y - h);
    c.quadraticCurveTo(x + 4.5, y - h - 1.6 + wave, x + 10 * e, y - h + 0.6 + wave * 0.8);
    c.lineTo(x + 7.8 * e, y - h + 3.2 + wave * 0.6);
    c.lineTo(x + 10 * e, y - h + 6.2 + wave * 0.6);
    c.quadraticCurveTo(x + 4.5, y - h + 4.6 + wave, x, y - h + 6);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  };
  const mid = (S, q, i) => (S._P ? S._P(q.x + q.w / 2, i, q.z + q.d / 2) : [50, S.H * 0.5]);
  K.dropSlab = function (S) {
    if (S.over || performance.now() - (S.t0c || 0) < 90) return;
    S.t0c = performance.now();
    const m = S.mv,
      t = S.b[S.b.length - 1],
      ax = S.ax ? 'x' : 'z',
      sz = S.ax ? 'w' : 'd',
      i = S.b.length;
    const lo = Math.max(m[ax], t[ax]),
      hi = Math.min(m[ax] + m[sz], t[ax] + t[sz]);
    if (hi - lo <= 0) {
      S.over = true;
      S.end = performance.now();
      S.chop.push({ ...m, y: i, vy: 0 });
      endSign(S, i - 1);
      shake(S, 4);
      fx('thunk');
      buzz(50);
      S.finQ = 1;
      setTimeout(() => {
        if (ARS && ARS.S === S) {
          const g = cur();
          if (g) arcFinish(g);
        }
      }, 2300);
      return;
    } // time to see the whole tower
    if (Math.abs(m[ax] - t[ax]) < 1.2) {
      m[ax] = t[ax];
      S.score += 2;
      S.combo = (S.combo || 0) + 1;
      S.perf.push({ i, t: S.t, ...t });
      const e = mid(S, t, i);
      S.fx = S.fx.filter(q => !/^Perfect/.test(q.txt)); // one at a time, or they pile up
      arcPop(S, S.combo > 1 ? 'Perfect ×' + S.combo : 'Perfect!', 50, Math.max(30, e[1] - 20), '#fff', true);
      burst(S, e[0], e[1], 10 + Math.min(14, S.combo * 3), ['#fff', '#FFD25E', '#FFB3D1'], 30 + S.combo * 3, {
        s: 1,
        g: 40,
        l: 0.7,
      });
      fx('note', { pitch: 1 + S.combo * 0.06 });
      buzz(15);
      if (S.combo >= GROW) {
        if (S.combo === GROW && (m.w < 30 || m.d < 30))
          arcSign(S, 'Bigger slab!', 'Keep the perfect drops going', { y: 0.26 });
        for (const [a, s] of [
          ['x', 'w'],
          ['z', 'd'],
        ]) {
          const add = Math.min(2.4, 30 - m[s]);
          if (add > 0) {
            m[s] += add;
            m[a] -= add / 2;
          }
        }
      }
    } else {
      S.combo = 0;
      const cut = { ...m };
      if (m[ax] < t[ax]) {
        cut[sz] = t[ax] - m[ax];
      } else {
        cut[ax] = hi;
        cut[sz] = m[ax] + m[sz] - hi;
      }
      S.chop.push({ ...cut, y: i, vy: 0, ax, dir: m[ax] < t[ax] ? -1 : 1 });
      m[ax] = lo;
      m[sz] = hi - lo;
      fx('tok');
      buzz(6);
    }
    S.b.push({ x: m.x, z: m.z, w: m.w, d: m.d });
    S.land = performance.now();
    S.score += 1;
    S.ax = 1 - S.ax;
    const n = S.b.length,
      sp = Math.min(80, 34 + n * 1.4);
    if ((n - 1) % 10 === 0) {
      arcSign(S, n - 1 + ' high!', PLACES[(n - 1) / 10] || '', { rank: 2, y: 0.26 });
      burst(S, 50, S.H * 0.34, 22, ['#FFD25E', '#fff', '#FF7DB0'], 44, { s: 1, l: 0.9 });
    }
    passSign(S, n - 1);
    S.mv = S.ax ? { x: -34, z: m.z, w: m.w, d: m.d, dir: 1, sp } : { x: m.x, z: -34, w: m.w, d: m.d, dir: 1, sp };
  };
  K.step = function (S, dt) {
    const m = S.mv,
      ax = S.ax ? 'x' : 'z';
    m[ax] += m.dir * m.sp * dt;
    if (m[ax] > 38) m.dir = -1;
    if (m[ax] < -38) m.dir = 1;
    const want = Math.max(0, S.b.length - 7);
    S.cam += (want - S.cam) * Math.min(1, dt * 4);
  };
  K.draw = function (c, S, t) {
    const H = S.H,
      dt = tick(S, t),
      n = S.b.length;
    for (const q of S.chop) {
      q.vy += 60 * dt;
      q.y -= q.vy * dt * 0.25;
      if (q.ax) q[q.ax] += q.dir * 9 * dt;
    }
    S.chop = S.chop.filter(q => q.y > S.cam - 34);
    let z = 1;
    if (S.end) {
      const e = Math.min(1, Math.max(0, (t - S.end - 250) / 800)),
        k = 1 - Math.pow(1 - e, 3),
        fit = Math.min(1, (H * 0.56) / (n * HT * SC + 30 * SC));
      S._c0 = S._c0 == null ? S.cam : S._c0;
      z = 1 + (fit - 1) * k;
      S.cam = S._c0 * (1 - k);
    }
    drawCity(c, H, S.cam * HT * SC * 0.8);
    window.stackHeightMark && stackHeightMark(c, S, H, t);
    c.save();
    shaken(c, S, dt);
    const base = H * 0.74,
      k = SC * z,
      P0 = (X, Y, Z) => [50 + (X - Z) * k * 0.866, base + (X + Z - 30) * k * 0.5 - (Y - S.cam) * HT * k];
    S._P = P0;
    const la = S.land ? (t - S.land) / 200 : 9;
    const quad = (a, b, d, e, f) => {
      c.fillStyle = f;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.lineTo(d[0], d[1]);
      c.lineTo(e[0], e[1]);
      c.closePath();
      c.fill();
    };
    const box = (q, i, o) => {
      o = o || {};
      const h = o.h || 1,
        y = i - (o.dy || 0),
        hu = (S.hue + Math.max(0, i) * 7) % 360,
        A = P0(q.x, y, q.z),
        B = P0(q.x + q.w, y, q.z),
        C = P0(q.x + q.w, y, q.z + q.d),
        D = P0(q.x, y, q.z + q.d),
        b = P0(q.x + q.w, y - h, q.z),
        cc = P0(q.x + q.w, y - h, q.z + q.d),
        d = P0(q.x, y - h, q.z + q.d);
      quad(D, C, cc, d, `hsl(${hu},66%,58%)`);
      quad(B, C, cc, b, `hsl(${hu},58%,47%)`);
      quad(A, B, C, D, `hsl(${hu},82%,${o.hot ? 84 : 75}%)`);
      c.lineWidth = 0.5 * z;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,255,255,.62)';
      c.beginPath();
      c.moveTo(D[0], D[1]);
      c.lineTo(C[0], C[1]);
      c.lineTo(B[0], B[1]);
      c.stroke();
      c.strokeStyle = 'rgba(60,20,80,.16)';
      c.beginPath();
      c.moveTo(d[0], d[1]);
      c.lineTo(cc[0], cc[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    };
    /* roof the tower stands on */
    if (S.cam < 9) {
      const r = { x: -4, z: -4, w: 38, d: 38 },
        A = P0(r.x, -1, r.z),
        B = P0(r.x + r.w, -1, r.z),
        C = P0(r.x + r.w, -1, r.z + r.d),
        D = P0(r.x, -1, r.z + r.d);
      quad(D, C, [C[0], H + 60], [D[0], H + 60], '#6A549F');
      quad(B, C, [C[0], H + 60], [B[0], H + 60], '#54408A');
      quad(A, B, C, D, '#8E78C6');
      c.fillStyle = 'rgba(255,226,160,.8)';
      for (let r1 = 0; r1 < 5; r1++)
        for (let j = 0; j < 4; j++) {
          const X = D[0] + (C[0] - D[0]) * (0.14 + j * 0.22),
            Y = D[1] + (C[1] - D[1]) * (0.14 + j * 0.22) + (5 + r1 * 7.5) * z;
          if ((r1 * 3 + j * 5) % 4) {
            c.fillRect(X, Y, 3 * z, 3.8 * z);
          }
        }
    }
    window.stackBestLine && stackBestLine(c, S, P0);
    const lo = Math.max(0, Math.floor(S.cam) - 9);
    for (let i = lo; i < n; i++)
      box(S.b[i], i, {
        dy: la < 1 && i > n - 4 ? (Math.sin(la * Math.PI) * 0.2 * (i - n + 4)) / 3 : 0,
        hot: la < 0.6 && i === n - 1,
      });
    for (const p of S.perf) {
      const e = (S.t - p.t) / 0.6;
      if (e > 1) continue;
      const pad = 1 + e * 7,
        A = P0(p.x - pad, p.i, p.z - pad),
        B = P0(p.x + p.w + pad, p.i, p.z - pad),
        C = P0(p.x + p.w + pad, p.i, p.z + p.d + pad),
        D = P0(p.x - pad, p.i, p.z + p.d + pad);
      c.strokeStyle = `rgba(255,255,255,${1 - e})`;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(A[0], A[1]);
      c.lineTo(B[0], B[1]);
      c.lineTo(C[0], C[1]);
      c.lineTo(D[0], D[1]);
      c.closePath();
      c.stroke();
    }
    if (!S.over) {
      const m = S.mv,
        u = S.b[n - 1],
        x0 = Math.max(m.x, u.x),
        x1 = Math.min(m.x + m.w, u.x + u.w),
        z0 = Math.max(m.z, u.z),
        z1 = Math.min(m.z + m.d, u.z + u.d);
      if (x1 > x0 && z1 > z0)
        quad(P0(x0, n - 1, z0), P0(x1, n - 1, z0), P0(x1, n - 1, z1), P0(x0, n - 1, z1), 'rgba(70,20,80,.2)');
      box(m, n);
    }
    for (const q of S.chop) {
      c.globalAlpha = 0.95;
      box(q, q.y);
    }
    c.globalAlpha = 1;
    if (S.end) drawFlag(c, S, t, P0, n);
    parts(c, S, dt);
    c.restore();
    drawStreak(c, S, t);
    if (n < 3 && !S.over) {
      const p = 1 + Math.sin(t / 220) * 0.03;
      c.fillStyle = 'rgba(42,45,58,.86)';
      c.beginPath();
      c.roundRect(27, H * 0.2 - 5, 46, 10, 5);
      c.fill();
      arcTxt(c, 'Tap to drop', 50, H * 0.2 + 0.2, 4.2 * p, '#fff');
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

    K.down = function (S) {
      if (S.bst == null) S.bst = best();
      const n0 = S.b.length;
      K.dropSlab(S);
      const n = S.b.length - 1;
      if (n0 !== S.b.length && S.bst >= 5 && n === S.bst + 1) {
        fx('chime', { vol: 0.7, pitch: 1.25 });
        burst(S, 50, S.H * 0.4, 26, ['#FF8FBE', '#fff', '#8FD8FF'], 46, { s: 1, l: 1 });
      }
      if (S.over && n > S.bst) {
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
    const O = {
      birds(c, t) {
        c.strokeStyle = 'rgba(60,40,100,.75)';
        c.lineWidth = 0.7;
        c.lineCap = 'round';
        for (const [x, y, p] of [
          [0, 0, 0],
          [6, 2.4, 1],
          [-5.5, 3, 2],
        ]) {
          const f = 1.3 * Math.sin(t * 7 + p);
          c.beginPath();
          c.moveTo(x - 2.3, y - f);
          c.quadraticCurveTo(x - 1, y - 1 - f * 0.2, x, y);
          c.quadraticCurveTo(x + 1, y - 1 - f * 0.2, x + 2.3, y - f);
          c.stroke();
        }
      },
      bal(c, A, B) {
        const g = c.createRadialGradient(-2.5, -4, 1, 0, 0, 9);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.35, A);
        g.addColorStop(1, A);
        c.beginPath();
        c.moveTo(-1.8, 9.6);
        c.bezierCurveTo(-9, 4, -9.5, -9, 0, -9);
        c.bezierCurveTo(9.5, -9, 9, 4, 1.8, 9.6);
        c.closePath();
        c.fillStyle = g;
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = B;
        c.globalAlpha = 0.85;
        c.beginPath();
        c.ellipse(0, 0, 2.7, 10, 0, 0, 7);
        c.fill();
        c.beginPath();
        c.ellipse(-9, 0, 2.6, 10, 0, 0, 7);
        c.ellipse(9, 0, 2.6, 10, 0, 0, 7);
        c.fill();
        c.restore();
        c.strokeStyle = '#7A5236';
        c.lineWidth = 0.35;
        c.beginPath();
        c.moveTo(-1.6, 9.6);
        c.lineTo(-1.3, 12.4);
        c.moveTo(1.6, 9.6);
        c.lineTo(1.3, 12.4);
        c.stroke();
        c.fillStyle = '#B97B4B';
        c.beginPath();
        c.roundRect(-1.9, 12.2, 3.8, 2.8, 0.6);
        c.fill();
        c.fillStyle = '#8F5A34';
        c.fillRect(-1.9, 12.2, 3.8, 0.8);
      },
      balloon(c) {
        O.bal(c, '#FF7FB0', '#FFFFFF');
      },
      balloon2(c) {
        O.bal(c, '#5BB8FF', '#FFE3A6');
      },
      plane(c, t, s) {
        c.scale(s, 1);
        c.fillStyle = 'rgba(255,255,255,.5)';
        c.beginPath();
        c.roundRect(-30, -0.5, 21, 1, 0.5);
        c.fill();
        c.fillStyle = '#FF6FA8';
        c.beginPath();
        c.moveTo(-8, -1);
        c.lineTo(-10.4, -5);
        c.lineTo(-7.6, -5);
        c.lineTo(-4, -1);
        c.fill();
        const g = c.createLinearGradient(0, -2.4, 0, 2.4);
        g.addColorStop(0, '#fff');
        g.addColorStop(1, '#CBD3EE');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(-9, -1);
        c.quadraticCurveTo(-3, -2.6, 5, -2.2);
        c.quadraticCurveTo(9.6, -1.6, 9.8, 0.2);
        c.quadraticCurveTo(9, 2.1, 4, 2.1);
        c.lineTo(-4, 1.8);
        c.quadraticCurveTo(-8, 1.2, -9, -1);
        c.fill();
        c.fillStyle = '#5BB8FF';
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(-2.6 + i * 2.1, -0.5, 0.55, 0, 7);
          c.fill();
        }
        c.beginPath();
        c.moveTo(6.6, -1.5);
        c.lineTo(8.6, -0.7);
        c.lineTo(6.6, -0.5);
        c.fill();
        c.fillStyle = '#F2559A';
        c.beginPath();
        c.moveTo(1.8, 0.6);
        c.lineTo(-3.4, 5);
        c.lineTo(-1, 5);
        c.lineTo(4.4, 0.8);
        c.fill();
      },
      ball(c, r, A, B) {
        const g = c.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r);
        g.addColorStop(0, A);
        g.addColorStop(1, B);
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.fill();
      },
      moon(c) {
        c.globalAlpha = 0.2;
        c.fillStyle = '#FFF6D8';
        c.beginPath();
        c.arc(0, 0, 14, 0, 7);
        c.fill();
        c.globalAlpha = 1;
        O.ball(c, 9.5, '#FFFDF2', '#E9DDBB');
        c.fillStyle = 'rgba(190,172,130,.45)';
        for (const [x, y, r] of [
          [-3, -2, 1.9],
          [3.4, 2.2, 2.4],
          [2.6, -4.6, 1.2],
          [-3.6, 4.2, 1.4],
        ]) {
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        }
      },
      star5(c, t) {
        c.rotate(Math.sin(t) * 0.1);
        c.fillStyle = '#FFE27A';
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            r = i % 2 ? 2.5 : 5.6;
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.closePath();
        c.lineJoin = 'round';
        c.lineWidth = 1.6;
        c.strokeStyle = '#FFE27A';
        c.stroke();
        c.fill();
        c.fillStyle = '#7A5236';
        c.beginPath();
        c.arc(-1.2, -0.3, 0.45, 0, 7);
        c.arc(1.2, -0.3, 0.45, 0, 7);
        c.fill();
        c.strokeStyle = '#7A5236';
        c.lineWidth = 0.4;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(0, 0.5, 1, 0.3, 2.84);
        c.stroke();
      },
      ringed(c) {
        c.rotate(-0.35);
        const R = (a, b) => {
          c.strokeStyle = '#FFD9E8';
          c.lineWidth = 1.7;
          c.beginPath();
          c.ellipse(0, 0, 12, 3.4, 0, a, b);
          c.stroke();
        };
        R(Math.PI, Math.PI * 2);
        O.ball(c, 7, '#FFC9A0', '#E8739A');
        c.save();
        c.beginPath();
        c.arc(0, 0, 7, 0, 7);
        c.clip();
        c.fillStyle = 'rgba(255,255,255,.25)';
        c.fillRect(-8, -3.4, 16, 1.5);
        c.fillRect(-8, 2.3, 16, 1.1);
        c.restore();
        R(0, Math.PI);
      },
      earth(c) {
        O.ball(c, 10, '#A9E2FF', '#3E8FE0');
        c.save();
        c.beginPath();
        c.arc(0, 0, 10, 0, 7);
        c.clip();
        c.fillStyle = '#6FCF87';
        for (const [x, y, a, b, r] of [
          [-4, -4, 5, 3, 0.5],
          [4, 1, 3.6, 5, -0.4],
          [-5, 6, 4, 2.2, 0.2],
          [6, -7, 3, 1.8, 0],
        ]) {
          c.beginPath();
          c.ellipse(x, y, a, b, r, 0, 7);
          c.fill();
        }
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (const [x, y, w] of [
          [-7, 1, 8],
          [0, -6, 7],
          [0, 5, 8],
        ]) {
          c.beginPath();
          c.roundRect(x, y, w, 1.4, 0.7);
          c.fill();
        }
        c.restore();
      },
      pinkp(c) {
        O.ball(c, 8.5, '#E3C4FF', '#8A5BE0');
        c.fillStyle = 'rgba(255,255,255,.22)';
        for (const [x, y, r] of [
          [-3, 1, 2.2],
          [3, -3, 1.6],
          [2.6, 4, 1.3],
        ]) {
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        }
      },
      sat(c, t) {
        c.rotate(-0.3 + Math.sin(t * 0.6) * 0.08);
        c.fillStyle = '#4E86E8';
        for (const x of [-9, 3.2]) {
          c.beginPath();
          c.roundRect(x, -1.9, 5.8, 3.8, 0.5);
          c.fill();
        }
        c.strokeStyle = '#fff';
        c.lineWidth = 0.25;
        for (const x of [-7.1, -5.2, 5.1, 7]) {
          c.beginPath();
          c.moveTo(x, -1.9);
          c.lineTo(x, 1.9);
          c.stroke();
        }
        c.fillStyle = '#E8ECFA';
        c.beginPath();
        c.roundRect(-2.6, -2.6, 5.2, 5.2, 1);
        c.fill();
        c.fillStyle = '#FF8FBE';
        c.beginPath();
        c.arc(0, 0, 1.2, 0, 7);
        c.fill();
      },
      rocket(c, t) {
        c.rotate(0.5);
        const f = 3 + Math.sin(t * 22) * 0.8;
        c.fillStyle = '#FFB03A';
        c.beginPath();
        c.moveTo(-1.7, 7);
        c.quadraticCurveTo(0, 7 + f * 2.2, 1.7, 7);
        c.fill();
        c.fillStyle = '#FFF0A8';
        c.beginPath();
        c.moveTo(-0.9, 7);
        c.quadraticCurveTo(0, 7 + f, 0.9, 7);
        c.fill();
        c.fillStyle = '#F2559A';
        c.beginPath();
        c.moveTo(-3, 2);
        c.lineTo(-5.6, 7.6);
        c.lineTo(-2, 6);
        c.moveTo(3, 2);
        c.lineTo(5.6, 7.6);
        c.lineTo(2, 6);
        c.fill();
        const g = c.createLinearGradient(-3.4, 0, 3.4, 0);
        g.addColorStop(0, '#fff');
        g.addColorStop(1, '#C5CDEB');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, -9);
        c.bezierCurveTo(5, -3, 4, 4, 2.2, 7);
        c.lineTo(-2.2, 7);
        c.bezierCurveTo(-4, 4, -5, -3, 0, -9);
        c.fill();
        c.fillStyle = '#F2559A';
        c.beginPath();
        c.moveTo(0, -9);
        c.quadraticCurveTo(2.4, -6, 2.9, -4);
        c.lineTo(-2.9, -4);
        c.quadraticCurveTo(-2.4, -6, 0, -9);
        c.fill();
        c.fillStyle = '#5BB8FF';
        c.beginPath();
        c.arc(0, -0.6, 1.6, 0, 7);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 0.5;
        c.stroke();
      },
    };
    window.stackHeightMark = (c, S, H, t) => {
      const rm = GN_RM,
        h = S.cam,
        T = rm ? 0 : t / 1000,
        n = cl((h - 9) / 14),
        sp = cl((h - 26) / 16);
      if (n > 0) {
        const g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `rgba(${lerp(38, 14, sp) | 0},${lerp(30, 12, sp) | 0},${lerp(110, 52, sp) | 0},${0.97 * n})`);
        g.addColorStop(
          1,
          `rgba(${lerp(120, 58, sp) | 0},${lerp(70, 34, sp) | 0},${lerp(170, 120, sp) | 0},${0.93 * n})`,
        );
        c.fillStyle = g;
        c.fillRect(0, 0, 100, H);
        c.fillStyle = '#fff';
        for (let i = 0; i < 46; i++) {
          const x = (i * 37.7) % 100,
            y = (((i * 61.3) % H) + h * (1.2 + (i % 3) * 0.5)) % H;
          c.globalAlpha = n * (0.4 + 0.5 * Math.abs(Math.sin(T * 1.3 + i * 2.1)));
          c.beginPath();
          c.arc(x, y, 0.25 + (i % 4) * 0.13, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
        if (!rm && sp > 0.2) {
          const q = (T % 5.5) / 0.9;
          if (q < 1) {
            const k = Math.floor(T / 5.5),
              x = 20 + ((k * 43) % 60),
              y = H * (0.12 + (k % 4) * 0.09);
            c.strokeStyle = `rgba(255,255,255,${0.9 * (1 - q)})`;
            c.lineWidth = 0.6;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(x + q * 26, y + q * 13);
            c.lineTo(x + q * 26 - 8, y + q * 13 - 4);
            c.stroke();
          }
        }
      }
      for (const [a, x, k, v] of SKY83) {
        const y = H * 0.46 - (a - h) * 6.2 + (rm ? 0 : Math.sin(T * 0.8 + a) * 1.2);
        if (y < -22 || y > H + 18) continue;
        const X =
          Math.abs(v) < 2
            ? x + Math.sin(T * 0.3 + a) * Math.abs(v) * 2
            : v > 0
              ? ((x + T * v) % 140) - 20
              : 120 - ((100 - x - T * v) % 140);
        c.save();
        c.translate(X, y);
        O[k](c, T, Math.sign(v) || 1);
        c.restore();
      }
    };
    /* your best height: a dashed line behind the tower with a tag */
    window.stackBestLine = (c, S, P0) => {
      if (S.bst == null) S.bst = best();
      if (S.bst < 5) return;
      const y = P0(15, S.bst, 15)[1];
      if (y < 18 || y > S.H - 6) return;
      const over = S.b.length - 1 > S.bst;
      c.save();
      c.strokeStyle = over ? 'rgba(255,255,255,.5)' : '#fff';
      c.lineWidth = 0.7;
      c.setLineDash([2.4, 1.8]);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(100, y);
      c.stroke();
      c.setLineDash([]);
      c.font = mgFont(3.1, 600);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      const s = 'Best ' + S.bst,
        w = c.measureText(s).width + 5;
      c.fillStyle = '#F2559A';
      c.beginPath();
      c.roundRect(2, y - 3.1, w, 6.2, 3.1);
      c.fill();
      c.fillStyle = '#fff';
      c.fillText(s, 4.5, y + 0.2);
      c.restore();
    };
  }
}
