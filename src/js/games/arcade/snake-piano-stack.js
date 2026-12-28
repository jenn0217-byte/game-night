/* Snake garden, Piano Tiles concert, Stack Up blocks: richer look and feel. */
(() => {
  if (window.snakeSkinReady) return;
  window.snakeSkinReady = 1;
  const RM = () => {
    return GN_RM;
  };
  const fx = (k, o) => {
      gnFx(k, o);
    },
    buzz = m => {
      navigator.vibrate(m);
    };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => {
    const A = hex(a),
      B = hex(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
  };
  const mine = () => {
    try {
      return PCOL[me] || '#FF2D87';
    } catch (_) {
      return '#FF2D87';
    }
  };
  /* small particles and screen shake, shared by the three games */
  function burst(S, x, y, n, cols, sp, o) {
    o = o || {};
    const L = S._pt || (S._pt = []);
    for (let i = 0; i < n; i++) {
      const a = o.up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.2 : Math.random() * 6.283,
        v = sp * (0.45 + Math.random() * 0.75);
      L.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        r: (o.r || 0.9) * (0.6 + Math.random() * 0.7),
        c: cols[i % cols.length],
        t: 0,
        l: (o.l || 0.6) * (0.7 + Math.random() * 0.6),
        g: o.g == null ? 60 : o.g,
        s: o.s || 0,
        a,
      });
    }
    if (L.length > 160) L.splice(0, L.length - 160);
  }
  function parts(c, S, dt) {
    const L = S._pt;
    if (!L || !L.length) return;
    for (const p of L) {
      p.t += dt;
      const k = p.t / p.l;
      if (k >= 1) continue;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      c.globalAlpha = 1 - k * k;
      c.fillStyle = p.c;
      if (p.s) star(c, p.x, p.y, p.r * 1.7 * (1 - k * 0.4), p.a + p.t * 4);
      else {
        c.beginPath();
        c.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 7);
        c.fill();
      }
    }
    c.globalAlpha = 1;
    S._pt = L.filter(p => p.t < p.l);
  }
  function star(c, x, y, r, a) {
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const q = j % 2 ? r * 0.46 : r,
        b = (a || 0) - Math.PI / 2 + (j * Math.PI) / 5;
      c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q);
    }
    c.closePath();
    c.fill();
  }
  const tick = (S, t) => {
    const d = Math.min(0.05, Math.max(0, (t - (S._dt0 || t)) / 1000));
    S._dt0 = t;
    return d;
  };
  const shake = (S, m) => {
    S._shk = RM() ? 0 : m;
  };
  function shaken(c, S, dt) {
    if (!S._shk) return;
    S._shk *= Math.pow(0.002, dt);
    if (S._shk < 0.05) {
      S._shk = 0;
      return;
    }
    c.translate((Math.random() - 0.5) * S._shk, (Math.random() - 0.5) * S._shk);
  }
  /* still scenery is painted once per size */
  function still(S, key, paint) {
    const k = ARS.k * ARS.dpr,
      id = key + '|' + S.H.toFixed(1) + '|' + k.toFixed(2);
    if (S._bgk !== id) {
      const v = S._bg || (S._bg = document.createElement('canvas'));
      v.width = Math.ceil(100 * k);
      v.height = Math.ceil(S.H * k);
      const g = v.getContext('2d');
      g.setTransform(k, 0, 0, k, 0, 0);
      paint(g);
      S._bgk = id;
    }
    return S._bg;
  }
  function flower(c, x, y, r, col) {
    c.fillStyle = 'rgba(20,70,40,.22)';
    c.beginPath();
    c.ellipse(x + r * 0.2, y + r * 0.5, r * 1.2, r * 0.8, 0, 0, 7);
    c.fill();
    c.fillStyle = col;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566;
      c.beginPath();
      c.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.56, 0, 7);
      c.fill();
    }
    c.fillStyle = '#FFD25E';
    c.beginPath();
    c.arc(x, y, r * 0.42, 0, 7);
    c.fill();
  }

  /* Snake: a garden, bigger squares, two saved turns, golden apples */
  const N = ARC.snake;
  if (N) {
    const OY = 17,
      CO = 13;
    N.__at = (S, q) => at(S, q);
    N.__burst = (...a) => burst(...a);
    N.how =
      'Swipe to turn. Each apple makes you longer and a little faster. Every fifth apple is golden and worth 30. Hit the hedge or yourself and it’s over.';
    N.rules = [
      'Most points wins',
      'Swipe up, down, left or right to turn.',
      'Each apple is 10 points and makes the snake longer and faster.',
      'Every fifth apple is golden: 30 points.',
      'The hedge and your own tail end the run.',
    ];

    const rows = S => Math.max(12, Math.floor((S.H - OY - 13) / (100 / (CO + 1))));
    N.hud = S => (!S.go ? 'Swipe!' : S.bst && !S.record ? `Best ${S.bst}` : `${S.sn.length} long`);
    N.init = function (S) {
      S.N = CO;
      S.rows = () => rows(S);
      S.sn = [
        [6, 9],
        [6, 10],
        [6, 11],
      ];
      S.dir = [0, -1];
      S.nd = [0, -1];
      S.q = [];
      S.acc = 0;
      S.sp = 0.27;
      S.n = 0;
      S.bul = [];
      this.apple(S);
    };
    N.apple = function (S) {
      let p,
        k = 0;
      do {
        p = [Math.floor(S.rnd() * S.N), Math.floor(S.rnd() * S.rows())];
      } while (k++ < 900 && S.sn.some(q => q[0] === p[0] && q[1] === p[1]));
      S.ap = p;
      S.gold = S.n % 5 === 4;
      S.apz = window.ArcadeScenery && ArcadeScenery.on.snake ? ArcadeScenery.snakeZone(S.n) : 0;
      S.apT = performance.now();
    };
    const turn = (S, d) => {
      if (!S.go) {
        S.go = 1;
        S.dir = d;
        S.nd = d;
        S.q = [];
        const h = S.sn[0];
        S.sn = [
          [h[0], h[1]],
          [h[0] - d[0], h[1] - d[1]],
          [h[0] - 2 * d[0], h[1] - 2 * d[1]],
        ];
        S._pv = S._cur = null;
        S.acc = 0;
        fx('pop', { vol: 0.5 });
        return;
      }
      const q = S.q || (S.q = []),
        l = q.length ? q[q.length - 1] : S.dir;
      if ((d[0] === l[0] && d[1] === l[1]) || (d[0] === -l[0] && d[1] === -l[1]) || q.length >= 2) return;
      q.push(d);
      fx('tick', { vol: 0.5 });
    };
    const sw = (S, p, min) => {
      const a = S.t0p;
      if (!a) return 0;
      const dx = p.x - a.x,
        dy = p.y - a.y;
      if (Math.hypot(dx, dy) < min) return 0;
      turn(S, Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
      return 1;
    };
    N.down = (S, p) => {
      S.t0p = p;
    };
    N.move = (S, p) => {
      if (sw(S, p, 5)) S.t0p = p;
    };
    N.up = (S, p) => {
      sw(S, p, 2.5);
      S.t0p = null;
    };
    const at = (S, q) => {
      const cs = 100 / (CO + 1);
      return [q[0] * cs + cs, OY + q[1] * cs + cs / 2];
    };
    N.step = function (S, dt) {
      if (!S.go) return;
      S.acc += dt;
      while (S.acc >= S.sp && !S.over) {
        S.acc -= S.sp;
        if (S.q && S.q.length) S.dir = S.q.shift();
        const h = S.sn[0],
          n = [h[0] + S.dir[0], h[1] + S.dir[1]];
        if (
          n[0] < 0 ||
          n[1] < 0 ||
          n[0] >= S.N ||
          n[1] >= S.rows() ||
          S.sn.some((q, i) => i < S.sn.length - 1 && q[0] === n[0] && q[1] === n[1])
        ) {
          S.over = true;
          S.dead = performance.now();
          shake(S, 5);
          const e = at(S, h);
          burst(S, e[0] + S.dir[0] * 3, e[1] + S.dir[1] * 3, 14, ['#FFE08A', '#fff', '#FFC23C'], 34, {
            s: 1,
            g: 30,
            l: 0.8,
          });
          fx('thunk');
          buzz(40);
          return;
        }
        S.sn.unshift(n);
        if (n[0] === S.ap[0] && n[1] === S.ap[1]) {
          const pts = S.gold ? 30 : 10,
            e = at(S, n);
          S.score += pts;
          S.n++;
          S.sp = Math.max(0.085, S.sp * 0.968);
          S.bul.push(performance.now());
          S.eat = performance.now();
          arcPop(S, '+' + pts, e[0], e[1] - 6, S.gold ? '#FFD25E' : '#fff', S.gold);
          burst(
            S,
            e[0],
            e[1],
            S.gold ? 18 : 10,
            S.gold ? ['#FFD25E', '#FFF1B8', '#FFB02E'] : ['#FF6B61', '#FFB3AD', '#fff'],
            S.gold ? 34 : 26,
            { r: 0.85, s: S.gold ? 1 : 0 },
          );
          fx('pop', { pitch: 1 + Math.min(0.6, S.n * 0.02) });
          if (S.gold) fx('note', { pitch: 1.5 });
          buzz(S.gold ? 25 : 10);
          this.apple(S);
        } else S.sn.pop();
      }
    };
    function garden(c, H, R) {
      const cs = 100 / (CO + 1),
        x0 = cs / 2,
        w = cs * CO,
        h = cs * R;
      let g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#2F8F57');
      g.addColorStop(1, '#237A48');
      c.fillStyle = g;
      c.fillRect(0, 0, 100, H);
      /* hedge: rows of leafy puffs around the lawn */
      const puff = (x, y, r, k) => {
        c.fillStyle = k ? '#3FA968' : '#379C5E';
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.10)';
        c.beginPath();
        c.arc(x - r * 0.25, y - r * 0.3, r * 0.55, 0, 7);
        c.fill();
      };
      let k = 0;
      for (let y = OY - 13; y < H + 4; y += 4.6)
        for (let x = -1; x < 103; x += 5.2) {
          k++;
          const px = x + ((k * 7) % 5) * 0.4,
            py = y + ((k * 11) % 4) * 0.5;
          puff(px, py, 3.5, k % 3);
        }
      c.fillStyle = 'rgba(12,60,34,.42)';
      c.beginPath();
      c.roundRect(x0 - 1.5, OY - 1.5, w + 3, h + 3.6, 4.5);
      c.fill();
      c.save();
      c.beginPath();
      c.roundRect(x0 - 0.7, OY - 0.7, w + 1.4, h + 1.4, 3.4);
      c.clip();
      for (let y = 0; y < R; y++)
        for (let x = 0; x < CO; x++) {
          c.fillStyle = (x + y) % 2 ? '#A6E3A1' : '#97DA95';
          c.fillRect(x0 + x * cs - (x ? 0 : 1), OY + y * cs - (y ? 0 : 1), cs + 1.1, cs + 1.1);
        }
      c.lineCap = 'round';
      c.lineWidth = 0.34;
      c.strokeStyle = 'rgba(60,145,80,.42)';
      for (let i = 0; i < 34; i++) {
        const gx = x0 + (((i * 37) % CO) + 0.25 + ((i * 13) % 5) * 0.1) * cs,
          gy = OY + (((i * 53) % R) + 0.75) * cs;
        c.beginPath();
        c.moveTo(gx, gy);
        c.lineTo(gx - 0.8, gy - 1.7);
        c.moveTo(gx, gy);
        c.lineTo(gx + 0.1, gy - 2.1);
        c.moveTo(gx, gy);
        c.lineTo(gx + 0.9, gy - 1.5);
        c.stroke();
      }
      g = c.createLinearGradient(0, OY, 0, OY + 5);
      g.addColorStop(0, 'rgba(20,80,45,.34)');
      g.addColorStop(1, 'rgba(20,80,45,0)');
      c.fillStyle = g;
      c.fillRect(0, OY - 1, 100, 6);
      g = c.createLinearGradient(x0, 0, x0 + 3.5, 0);
      g.addColorStop(0, 'rgba(20,80,45,.24)');
      g.addColorStop(1, 'rgba(20,80,45,0)');
      c.fillStyle = g;
      c.fillRect(x0 - 1, OY, 5, h);
      g = c.createRadialGradient(28, OY + h * 0.2, 4, 50, OY + h * 0.5, h * 0.75);
      g.addColorStop(0, 'rgba(255,255,220,.30)');
      g.addColorStop(1, 'rgba(255,255,220,0)');
      c.fillStyle = g;
      c.fillRect(0, OY, 100, h);
      c.restore();
      const F = ['#FF7DB0', '#fff', '#FFB3D1', '#C9A6FF'];
      for (let i = 0, y = OY + 4; y < OY + h; y += 11.5, i++) {
        flower(c, 1.6, y + ((i * 7) % 5), 1.25, F[i % 4]);
        flower(c, 98.4, y + 4 + ((i * 5) % 6), 1.25, F[(i + 2) % 4]);
      }
      for (let i = 0; i < 12; i++)
        flower(c, 5 + i * 8.3, OY + h + 5.4 + ((i * 5) % 4) * 1.5, 1.5 + (i % 3) * 0.3, F[i % 4]);
    }
    /* every world has its own fruit: apple, orange, cherries, blueberry, glowing strawberry. The golden one is always an apple. */
    const shine = (c, x, y, r, light, body, dark) => {
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.1);
      g.addColorStop(0, light);
      g.addColorStop(0.45, body);
      g.addColorStop(1, dark);
      return g;
    };
    const glint = (c, x, y, r) => {
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath();
      c.ellipse(x - r * 0.42, y - r * 0.36, r * 0.15, r * 0.27, 0.5, 0, 7);
      c.fill();
    };
    const leaf = (c, x, y, r, a) => {
      c.fillStyle = '#2F9E57';
      c.beginPath();
      c.ellipse(x, y, r * 0.42, r * 0.2, a, 0, 7);
      c.fill();
    };
    const stem = (c, r, x0, y0, x1, y1) => {
      c.strokeStyle = '#7A4B24';
      c.lineWidth = r * 0.22;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1);
      c.stroke();
    };
    const FRUIT = [
      (c, x, y, r, gold) => {
        c.fillStyle = gold
          ? shine(c, x, y, r, '#FFF6CF', '#FFD04A', '#D98B06')
          : shine(c, x, y, r, '#FF9C92', '#F8483F', '#B81F2B');
        c.beginPath();
        c.moveTo(x, y - r * 0.72);
        c.bezierCurveTo(x + r * 0.5, y - r * 1.1, x + r * 1.12, y - r * 0.6, x + r, y + r * 0.1);
        c.bezierCurveTo(x + r * 0.86, y + r * 0.85, x + r * 0.35, y + r * 1.05, x, y + r * 0.86);
        c.bezierCurveTo(x - r * 0.35, y + r * 1.05, x - r * 0.86, y + r * 0.85, x - r, y + r * 0.1);
        c.bezierCurveTo(x - r * 1.12, y - r * 0.6, x - r * 0.5, y - r * 1.1, x, y - r * 0.72);
        c.fill();
        stem(c, r, x, y - r * 0.7, x + r * 0.18, y - r * 1.32);
        leaf(c, x + r * 0.52, y - r * 1.12, r, -0.5);
        glint(c, x, y, r);
      },
      (c, x, y, r) => {
        c.fillStyle = shine(c, x, y, r, '#FFD9A0', '#FF9A2E', '#D9640B');
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        c.fillStyle = 'rgba(170,70,0,.35)';
        for (let i = 0; i < 7; i++) {
          c.beginPath();
          c.arc(x + Math.cos(i * 2.4) * r * 0.62, y + Math.sin(i * 2.4) * r * 0.62, r * 0.06, 0, 7);
          c.fill();
        }
        leaf(c, x + r * 0.34, y - r * 1.02, r, -0.4);
        leaf(c, x - r * 0.3, y - r * 1.0, r * 0.8, 0.4);
        glint(c, x, y, r);
      },
      (c, x, y, r) => {
        const q = r * 0.62;
        stem(c, r * 0.7, x - r * 0.5, y + r * 0.2, x + r * 0.15, y - r * 1.2);
        stem(c, r * 0.7, x + r * 0.55, y + r * 0.3, x + r * 0.15, y - r * 1.2);
        for (const [dx, dy] of [
          [-0.52, 0.32],
          [0.55, 0.46],
        ]) {
          c.fillStyle = shine(c, x + dx * r, y + dy * r, q, '#FF9FB6', '#E3244F', '#8E0F33');
          c.beginPath();
          c.arc(x + dx * r, y + dy * r, q, 0, 7);
          c.fill();
          glint(c, x + dx * r, y + dy * r, q);
        }
        leaf(c, x + r * 0.55, y - r * 1.08, r, -0.3);
      },
      (c, x, y, r) => {
        c.fillStyle = shine(c, x, y, r, '#A9C4FF', '#4B6BE0', '#26348F');
        c.beginPath();
        c.arc(x, y + r * 0.05, r * 0.95, 0, 7);
        c.fill();
        c.fillStyle = '#222B6E';
        c.save();
        c.translate(x + r * 0.1, y - r * 0.5);
        c.scale(1, 0.62);
        star(c, 0, 0, r * 0.46, 0);
        c.restore();
        glint(c, x, y + r * 0.1, r);
      },
      (c, x, y, r) => {
        const halo = c.createRadialGradient(x, y, r * 0.4, x, y, r * 2);
        halo.addColorStop(0, 'rgba(255,190,220,.75)');
        halo.addColorStop(1, 'rgba(255,190,220,0)');
        c.fillStyle = halo;
        c.beginPath();
        c.arc(x, y, r * 2, 0, 7);
        c.fill();
        c.fillStyle = shine(c, x, y, r, '#FFC2D8', '#FF4F8B', '#C21F63');
        c.beginPath();
        c.moveTo(x, y + r * 1.1);
        c.bezierCurveTo(x - r * 0.8, y + r * 0.6, x - r * 1.25, y - r * 0.35, x - r * 0.62, y - r * 0.72);
        c.bezierCurveTo(x - r * 0.3, y - r * 0.88, x + r * 0.3, y - r * 0.88, x + r * 0.62, y - r * 0.72);
        c.bezierCurveTo(x + r * 1.25, y - r * 0.35, x + r * 0.8, y + r * 0.6, x, y + r * 1.1);
        c.fill();
        c.fillStyle = '#FFF0C2';
        for (const [dx, dy] of [
          [-0.4, 0],
          [0.05, -0.15],
          [0.45, 0.05],
          [-0.15, 0.4],
          [0.25, 0.5],
        ]) {
          c.beginPath();
          c.ellipse(x + dx * r, y + dy * r, r * 0.06, r * 0.11, 0, 0, 7);
          c.fill();
        }
        for (const a of [-0.9, 0, 0.9]) {
          c.save();
          c.translate(x, y - r * 0.8);
          c.rotate(a);
          leaf(c, 0, -r * 0.18, r, Math.PI / 2);
          c.restore();
        }
      },
    ];
    const crown = (c, x, y, r) => {
      c.fillStyle = '#FFD04A';
      c.strokeStyle = '#8A5200';
      c.lineWidth = r * 0.14;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(x - r, y);
      c.lineTo(x - r * 1.1, y - r * 0.95);
      c.lineTo(x - r * 0.45, y - r * 0.5);
      c.lineTo(x, y - r * 1.2);
      c.lineTo(x + r * 0.45, y - r * 0.5);
      c.lineTo(x + r * 1.1, y - r * 0.95);
      c.lineTo(x + r, y);
      c.closePath();
      c.fill();
      c.stroke();
    };
    const fruit = (c, zone, x, y, r, gold) => FRUIT[zone](c, x, y, r, gold);
    N.draw = function (c, S, t) {
      const cs = 100 / (CO + 1),
        R = S.rows(),
        dt = tick(S, t),
        T = t / 1000,
        H = S.H;
      if (window.ArcadeScenery && ArcadeScenery.on.snake) ArcadeScenery.snake(c, S, t, R, garden);
      else
        c.drawImage(
          still(S, 'snake', g => garden(g, H, R)),
          0,
          0,
          100,
          H,
        );
      c.save();
      shaken(c, S, dt);
      if (window.snakeSky) snakeSky(c, S, T);
      /* apple */
      const [ax, ay0] = at(S, S.ap),
        bt = Math.max(0, Math.min(1, (t - S.apT) / 320)),
        pop = bt < 1 ? 1 + Math.sin(bt * Math.PI) * 0.28 - (1 - bt) * 0.8 : 1,
        ay = ay0 + Math.sin(T * 3) * 0.25,
        ar = cs * 0.42 * pop,
        G = S.gold;
      c.fillStyle = 'rgba(20,80,45,.28)';
      c.beginPath();
      c.ellipse(ax, ay0 + cs * 0.4, ar * 0.8, ar * 0.26, 0, 0, 7);
      c.fill();
      if (G) {
        c.save();
        c.translate(ax, ay);
        c.rotate(T * 0.7);
        c.fillStyle = 'rgba(255,226,120,.42)';
        for (let i = 0; i < 8; i++) {
          c.rotate(Math.PI / 4);
          c.beginPath();
          c.moveTo(-0.7, 0);
          c.lineTo(0, -cs * 0.95);
          c.lineTo(0.7, 0);
          c.fill();
        }
        c.restore();
      }
      let g;
      fruit(c, G ? 0 : S.apz || 0, ax, ay, ar, G);
      /* snake: smooth path between squares, tapered, with a bump that travels down after each apple */
      if (S._h !== S.sn[0]) {
        S._pv = S._cur || S.sn.slice();
        S._cur = S.sn.slice();
        S._h = S.sn[0];
      }
      const f = S.over ? 1 : S.go ? Math.max(0, Math.min(1, S.acc / S.sp)) : 1,
        pv = S._pv || S.sn,
        P = S.sn.map((q, i) => {
          const p = pv[i] || pv[pv.length - 1] || q;
          return at(S, [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
        });
      const col = mine(),
        pts = [],
        n = P.length;
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < 8; j++) {
          const k = j / 8;
          pts.push([P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k, i + k]);
        }
      }
      pts.push([P[n - 1][0], P[n - 1][1], n - 1]);
      for (let r = 0; r < 5; r++)
        for (let i = 1; i < pts.length - 1; i++) {
          pts[i][0] = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4;
          pts[i][1] = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4;
        }
      S.bul = S.bul.filter(b => (t - b) / 70 < n + 2);
      const rad = u => {
        let r = cs * (0.45 - 0.02 * Math.sin(u * 0.9));
        const e = n - 1 - u;
        if (e < 2.2) r *= 0.42 + (0.58 * Math.max(0, e)) / 2.2;
        let bump = 0; // two apples close together are one bump, not a balloon
        for (const b of S.bul) {
          const d = Math.abs((t - b) / 70 - u);
          if (d < 1.3) bump = Math.max(bump, 0.13 * (1 + Math.cos((d / 1.3) * Math.PI)));
        }
        return r * (1 + bump);
      };
      c.fillStyle = 'rgba(20,80,45,.25)';
      for (let i = pts.length - 1; i >= 0; i -= 2) {
        const q = pts[i];
        c.beginPath();
        c.arc(q[0] + 0.5, q[1] + cs * 0.2, rad(q[2]) * 1.02, 0, 7);
        c.fill();
      }
      const wkL = [
        [1.04, 0.3, 0, 0.03],
        [0.94, 0.1, 0, 0],
        [0.78, -0.12, -0.1, -0.1],
        [0.56, -0.26, -0.18, -0.22],
        [0.32, -0.4, -0.26, -0.42],
      ];
      for (const L of wkL) {
        c.fillStyle = L[1] >= 0 ? mix(col, '#1B1233', L[1]) : mix(col, '#FFFFFF', -L[1]);
        for (let i = pts.length - 1; i >= 0; i--) {
          const q = pts[i],
            r = rad(q[2]);
          c.beginPath();
          c.arc(q[0] + r * L[2], q[1] + r * L[3] + (L[1] > 0.2 ? r * 0.1 : 0), r * L[0], 0, 7);
          c.fill();
        }
      }
      /* the pattern down its back: a pale diamond on every square, with a dark edge */
      for (const [size, colour] of [
        [0.78, mix(col, '#1B1233', 0.3)],
        [0.56, mix(col, '#FFFFFF', 0.72)],
      ]) {
        c.fillStyle = colour;
        for (let u = 1; u < n - 1; u++) {
          const i = u * 8,
            q = pts[i],
            a = pts[i - 2],
            b = pts[i + 2],
            r = rad(q[2]) * size;
          c.save();
          c.translate(q[0], q[1]);
          c.rotate(Math.atan2(a[1] - b[1], a[0] - b[0]));
          c.beginPath();
          c.moveTo(r * 0.95, 0);
          c.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 0.85);
          c.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 0.95, 0);
          c.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r * 0.85);
          c.quadraticCurveTo(r * 0.2, -r * 0.2, r * 0.95, 0);
          c.fill();
          c.restore();
        }
      }

      /* head: snout, blinking eyes, cheeks, open mouth near an apple */
      const d = S.dir,
        near = Math.hypot(P[0][0] - ax, P[0][1] - ay) < cs * 1.9 && !S.over,
        he = Math.max(0, 1 - (t - (S.eat || -1e9)) / 220),
        hr = cs * (0.7 + 0.1 * he),
        an = (() => {
          const g = Math.atan2(d[1], d[0]);
          if (S._an == null) S._an = g;
          const k = g - S._an;
          S._an += Math.atan2(Math.sin(k), Math.cos(k)) * Math.min(1, Math.max(0, dt) * 22);
          return S._an;
        })();
      c.save();
      c.translate(P[0][0], P[0][1]);
      c.rotate(an);
      if (!S.over && !near && Math.sin(T * 2.6) > 0.55) {
        c.strokeStyle = '#E8375F';
        c.lineWidth = cs * 0.09;
        c.beginPath();
        c.moveTo(hr, 0);
        c.lineTo(hr * 1.55, Math.sin(T * 24) * 0.35);
        c.lineTo(hr * 1.85, -hr * 0.22);
        c.moveTo(hr * 1.55, Math.sin(T * 24) * 0.35);
        c.lineTo(hr * 1.85, hr * 0.22);
        c.stroke();
      }
      const wl = Math.cos(-an - 2.2),
        wm = Math.sin(-an - 2.2);
      g = c.createRadialGradient(
        hr * 0.1 + wl * hr * 0.45,
        wm * hr * 0.45,
        hr * 0.05,
        hr * 0.1 + wl * hr * 0.12,
        wm * hr * 0.12,
        hr * 1.28,
      );
      g.addColorStop(0, mix(col, '#FFFFFF', 0.62));
      g.addColorStop(0.35, mix(col, '#FFFFFF', 0.24));
      g.addColorStop(0.7, col);
      g.addColorStop(1, mix(col, '#1B1233', 0.34));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(hr * 0.1, 0, hr * 1.16, hr, 0, 0, 7);
      c.fill();
      if (near) {
        c.fillStyle = '#7A1230';
        c.beginPath();
        c.ellipse(hr * 0.95, 0, hr * 0.36, hr * 0.5, 0, 0, 7);
        c.fill();
        c.fillStyle = '#FF8FA8';
        c.beginPath();
        c.ellipse(hr * 0.84, 0, hr * 0.18, hr * 0.28, 0, 0, 7);
        c.fill();
      }
      c.fillStyle = 'rgba(255,140,170,.75)';
      for (const s of [-1, 1]) {
        c.beginPath();
        c.arc(hr * 0.62, s * hr * 0.62, hr * 0.17, 0, 7);
        c.fill();
      }
      const bl = T % 3.1 < 0.12;
      for (const s of [-1, 1]) {
        const ex = hr * 0.18,
          ey = s * hr * 0.52;
        if (S.over) {
          c.strokeStyle = '#fff';
          c.lineWidth = hr * 0.17;
          c.beginPath();
          c.moveTo(ex - hr * 0.2, ey - hr * 0.2);
          c.lineTo(ex + hr * 0.2, ey + hr * 0.2);
          c.moveTo(ex + hr * 0.2, ey - hr * 0.2);
          c.lineTo(ex - hr * 0.2, ey + hr * 0.2);
          c.stroke();
          continue;
        }
        if (bl) {
          c.strokeStyle = '#2A2D3A';
          c.lineWidth = hr * 0.14;
          c.beginPath();
          c.moveTo(ex, ey - hr * 0.26);
          c.lineTo(ex, ey + hr * 0.26);
          c.stroke();
          continue;
        }
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(ex, ey, hr * 0.36, 0, 7);
        c.fill();
        c.fillStyle = '#2A2D3A';
        c.beginPath();
        c.arc(ex + hr * 0.12, ey, hr * 0.21, 0, 7);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(ex + hr * 0.17, ey - hr * 0.09, hr * 0.08, 0, 7);
        c.fill();
      }
      c.restore();
      if (S.record && !S.over) crown(c, P[0][0] - d[0] * hr * 0.5, P[0][1] - hr * (d[0] ? 0.95 : 0.7), hr * 0.8);
      if (S.over && S.dead) {
        const e = (t - S.dead) / 1000;
        c.fillStyle = '#FFD25E';
        for (let i = 0; i < 3; i++) {
          const a = e * 5 + i * 2.094;
          star(c, P[0][0] + Math.cos(a) * cs * 0.95, P[0][1] - cs * 0.75 + Math.sin(a) * cs * 0.3, 1.35, e * 3);
        }
      }
      if (window.snakeTopLayer) snakeTopLayer(c, S, cs, T);
      parts(c, S, dt);
      if (!S.go) {
        const y = OY + R * cs * 0.68,
          b = Math.sin(T * 3) * 0.8;
        c.fillStyle = 'rgba(42,45,58,.88)';
        c.beginPath();
        c.roundRect(24, y - 5, 52, 10, 5);
        c.fill();
        arcTxt(c, 'Swipe to start', 50, y + 0.2, 4.2, '#fff');
        c.strokeStyle = '#fff';
        c.lineWidth = 1;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        for (const [dx, dy] of [
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ]) {
          const X = 50 + dx * (33 + b),
            Y = y + dy * (10 + b);
          c.beginPath();
          c.moveTo(X - dx * 1.6 - dy * 2, Y - dy * 1.6 - dx * 2);
          c.lineTo(X, Y);
          c.lineTo(X - dx * 1.6 + dy * 2, Y - dy * 1.6 + dx * 2);
          c.stroke();
        }
      }
      c.restore();
    };
  }

  /* Piano Tiles: concert stage, kinder taps, streak lights, the missed tile is shown */
  const P = ARC.piano;
  if (P) {
    const GND = [
      ['#5B3FA8', '#C45BB0', '#FFB3CC'],
      ['#234E9E', '#4F8FE0', '#B9E2FF'],
      ['#7A2E6E', '#F0628F', '#FFD0A8'],
      ['#17665F', '#3DB59C', '#D5F5C9'],
    ];
    P.rules = [
      'Most tiles wins',
      'Tap the dark tiles from the bottom up.',
      'Miss one or tap an empty lane and the song ends.',
      'It keeps getting faster. 50, 100 and 150 tiles earn a star.',
    ];

    const topOf = (S, i) => S.H - S.TH * (i + 1) + S.y - S.TH * 1.2;
    P.hud = S => (S.score >= 150 ? '3 stars' : S.score >= 100 ? '2 stars' : S.score >= 50 ? '1 star' : 'Star at 50');
    P.down = function (S, p) {
      const lane = Math.max(0, Math.min(3, Math.floor(p.x / 25))),
        i = S.next,
        ty = topOf(S, i),
        pad = S.started ? S.TH * 0.3 : 0;
      if (p.y >= ty - pad && p.y <= ty + S.TH + pad && lane === S.rows[i % S.rows.length]) {
        S.hit[i] = performance.now();
        S.next++;
        S.score++;
        S.started = true;
        const n = PT_SONG[i % PT_SONG.length];
        fx('note', { pitch: Math.pow(2, [0, 2, 4, 5, 7, 9, 11][n] / 12) });
        buzz(8);
        const cx = lane * 25 + 12.5;
        burst(S, cx, p.y, 6, ['#fff', '#FFD3E4', '#FF7DB0'], 30, { up: 1, r: 0.8, l: 0.5 });
        (S.note || (S.note = [])).push({
          x: cx + (Math.random() - 0.5) * 8,
          y: p.y - 4,
          t: performance.now(),
          k: i % 2,
        });
        if (S.score === 50 || S.score === 100 || S.score === 150) {
          S.starT = performance.now();
          arcPop(S, '★ ' + S.score + ' tiles!', 50, S.H * 0.36, '#FFD25E', true);
          burst(S, 50, S.H * 0.36, 26, ['#FFD25E', '#fff', '#FF7DB0'], 46, { s: 1, l: 0.9 });
          fx('note', { pitch: 2 });
          buzz([15, 30, 15]);
        }
        if (S.next >= S.rows.length - 6) for (let k = 0; k < 20; k++) S.rows.push(Math.floor(S.rnd() * 4));
      } else if (!S.started) return; /* nothing is lost before the first tile */
      else {
        S.over = true;
        S.miss = { lane, y: p.y, t: performance.now() };
        shake(S, 4);
        fx('clank');
        buzz(40);
      }
    };
    P.step = function (S, dt) {
      if (!S.started) return;
      S.sp = Math.min(S.H * 2.4, S.sp + dt * S.H * 0.04);
      S.y += S.sp * dt;
      if (topOf(S, S.next) > S.H) {
        S.over = true;
        S.late = { t: performance.now(), y: S.y };
        shake(S, 4);
        fx('clank');
        buzz(40);
      }
    };
    /*
     * Piano Tiles: your character dances on the stage behind the lanes, real keys at the bottom that
     * press down, long tiles to hold.
     */
    {
      P.rules = [
        'Most tiles wins',
        'Tap the dark tiles from the bottom up.',
        'Keep your finger on a long tile to play both notes.',
        'Miss one or tap an empty lane and the song ends.',
        'It keeps getting faster. 50, 100 and 150 tiles earn a star.',
      ];

      P.how =
        'Dark tiles slide down four lanes. Tap each one before it reaches the bottom. Hold the long ones. It speeds up.';
      const KB = 17,
        LEN = (S, i) => {
          const L = S.lg || (S.lg = []);
          for (let k = L.length; k < S.rows.length - 1; k++) {
            const on =
              k > 7 &&
              !L[k - 1] &&
              !L[k - 2] &&
              (k * 7919 + S.rows[k] * 31 + S.rows[k + 1] * 17 + S.rows[k - 1] * 5) % 6 === 0;
            if (on) S.rows[k + 1] = S.rows[k];
            L[k] = on ? 1 : 0;
          }
          return L[i];
        },
        key = (S, l) => {
          (S.pr || (S.pr = [0, 0, 0, 0]))[l] = performance.now();
          S.bop = performance.now();
          S.bl = l;
        },
        star5 = (c, x, y, r) => {
          c.beginPath();
          for (let j = 0; j < 10; j++) {
            const q = j % 2 ? r * 0.45 : r,
              a = -Math.PI / 2 + (j * Math.PI) / 5;
            c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
          }
          c.closePath();
          c.fill();
        };
      const d0 = P.down,
        s0 = P.step;
      P.down = function (S, p) {
        LEN(S, 0);
        const i = S.next,
          sc = S.score,
          lane = Math.max(0, Math.min(3, Math.floor(p.x / 25)));
        d0.call(this, S, p);
        if (S.score > sc) {
          key(S, lane);
          if (LEN(S, i) && S.next === i + 1) S.hd = { i: i + 1, l: lane, y: p.y };
        }
      };
      P.move = function (S, p) {
        if (S.hd) {
          if (Math.abs(p.x - (S.hd.l * 25 + 12.5)) > 20) S.hd = null;
          else S.hd.y = p.y;
        }
      };
      P.up = function (S) {
        S.hd = null;
      };
      P.step = function (S, dt) {
        LEN(S, 0);
        const h = S.hd;
        if (h && S.started && !S.over && S.next === h.i) {
          const y = topOf(S, h.i) + S.TH * 0.5;
          if (y >= Math.min(h.y, S.H - KB - 4)) {
            S.hd = null;
            const sc = S.score;
            d0.call(this, S, { x: h.l * 25 + 12.5, y: topOf(S, h.i) + S.TH * 0.5 });
            if (S.score > sc) {
              key(S, h.l);
              S.lhit = S.lhit || {};
              S.lhit[h.i] = 1;
              arcPop(S, 'Held!', h.l * 25 + 12.5, Math.max(34, topOf(S, h.i)), '#fff');
            }
          }
        }
        s0.call(this, S, dt);
      };
      P.draw = function (c, S, t) {
        const H = S.H,
          TH = S.TH,
          dt = tick(S, t),
          T = t / 1000,
          lv = Math.floor(S.score / 50) % 4,
          FY = H * 0.74;
        LEN(S, 0);
        if (window.ArcadeScenery && ArcadeScenery.on.piano) ArcadeScenery.piano(c, S, t, FY);
        else
          c.drawImage(
            still(S, 'pianoB' + lv, g => {
              const G = GND[lv],
                q = g.createLinearGradient(0, 0, 0, H);
              q.addColorStop(0, G[0]);
              q.addColorStop(0.62, G[1]);
              q.addColorStop(1, G[2]);
              g.fillStyle = q;
              g.fillRect(0, 0, 100, H);
              for (const [x, a] of [
                [12, 0.22],
                [50, 0],
                [88, -0.22],
              ]) {
                const s = g.createLinearGradient(0, 0, 0, H * 0.8);
                s.addColorStop(0, 'rgba(255,255,255,.3)');
                s.addColorStop(1, 'rgba(255,255,255,0)');
                g.fillStyle = s;
                g.beginPath();
                g.moveTo(x - 3, 0);
                g.lineTo(x + 3, 0);
                g.lineTo(x + 17 + a * 110, H * 0.8);
                g.lineTo(x - 17 + a * 110, H * 0.8);
                g.fill();
              }
              g.fillStyle = 'rgba(255,255,255,.5)';
              for (let i = 0; i < 34; i++) {
                g.globalAlpha = 0.2 + ((i * 7) % 5) * 0.12;
                g.beginPath();
                g.arc((i * 37.3) % 100, ((i * 61.7) % H) * 0.7, 0.3 + (i % 3) * 0.22, 0, 7);
                g.fill();
              }
              g.globalAlpha = 1;
              /* the round stage */ g.fillStyle = 'rgba(40,14,70,.28)';
              g.beginPath();
              g.ellipse(50, FY + 5, 47, 11, 0, 0, 7);
              g.fill();
              const f = g.createLinearGradient(0, FY - 9, 0, FY + 9);
              f.addColorStop(0, 'rgba(255,255,255,.78)');
              f.addColorStop(1, 'rgba(255,255,255,.34)');
              g.fillStyle = f;
              g.beginPath();
              g.ellipse(50, FY, 45, 9.5, 0, 0, 7);
              g.fill();
            }),
            0,
            0,
            100,
            H,
          );
        /* your character keeps the beat, leaning to the key you hit */
        {
          const b = S.bop ? Math.min(1, (t - S.bop) / 260) : 1,
            k = 1 - b,
            sw = S.started ? (S.bl == null ? 1.5 : S.bl) - 1.5 : Math.sin(T * 2),
            up = S.started ? Math.sin(b * Math.PI) * 7 : Math.abs(Math.sin(T * 3)) * 2,
            w = 86,
            i9 = sfImgBB(me, S.over ? 'pout' : S.started ? 'cheer' : 'happy'),
            im = i9 && i9._h ? (S.im9 = i9) : S.im9;
          if (!S.pl9) {
            S.pl9 = 1;
            sfImgBB(me, 'cheer');
            sfImgBB(me, 'pout');
          }
          if (im && im._h) {
            const h = (w * im._h) / 200;
            c.save();
            c.globalAlpha = 0.22;
            c.fillStyle = '#28104A';
            c.beginPath();
            c.ellipse(50 + sw * 3, FY, 14 - up * 0.5, 3, 0, 0, 7);
            c.fill();
            c.globalAlpha = 1;
            c.translate(50 + sw * 3, FY - up);
            c.rotate(sw * 0.07 * (0.4 + k));
            c.scale(1 + k * 0.05, 1 - k * 0.06);
            c.drawImage(im, -w / 2, -h * 0.775, w, h);
            c.restore();
          }
        }
        /* lanes: a light veil so the dark tiles read first */
        for (let l = 0; l < 4; l++) {
          const a = S.pr ? Math.max(0, 1 - (t - S.pr[l]) / 260) : 0;
          c.fillStyle = l % 2 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.3)';
          c.fillRect(l * 25, 0, 25, H);
          if (a > 0) {
            const g = c.createLinearGradient(0, H * 0.35, 0, H);
            g.addColorStop(0, 'rgba(255,125,176,0)');
            g.addColorStop(1, `rgba(255,125,176,${0.75 * a})`);
            c.fillStyle = g;
            c.fillRect(l * 25, H * 0.35, 25, H * 0.65);
          }
        }
        c.fillStyle = 'rgba(255,255,255,.55)';
        for (let x = 25; x < 100; x += 25) c.fillRect(x - 0.15, 0, 0.3, H);
        c.save();
        shaken(c, S, dt);
        if (S.late) {
          const e = Math.min(1, (t - S.late.t) / 320);
          S.y = S.late.y - TH * 1.25 * (1 - Math.pow(1 - e, 3));
        }
        const dark = (x, y, w, h, bad, next) => {
          c.fillStyle = 'rgba(30,14,60,.3)';
          c.beginPath();
          c.roundRect(x + 0.4, y + 1.8, w, h, 3);
          c.fill();
          const g = c.createLinearGradient(0, y, 0, y + h);
          g.addColorStop(0, bad ? '#FF7C86' : '#565B78');
          g.addColorStop(Math.min(0.2, 8 / h), bad ? '#EF4056' : '#2A2D3A');
          g.addColorStop(1, bad ? '#C91F3D' : '#141620');
          c.fillStyle = g;
          c.beginPath();
          c.roundRect(x, y, w, h, 3);
          c.fill();
          c.strokeStyle = next ? '#FF7DB0' : 'rgba(255,255,255,.55)';
          c.lineWidth = next ? 1.1 : 0.45;
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.2)';
          c.beginPath();
          c.roundRect(x + 1.5, y + 1.2, w - 3, 2.2, 1.1);
          c.fill();
        };
        for (let i = Math.max(0, S.next - 6); i < S.next + 8; i++) {
          const y = topOf(S, i);
          if (y > H || y + TH < 0) continue;
          const l = S.rows[i % S.rows.length],
            x = l * 25 + 0.9,
            w = 23.2,
            h = TH - 1.3,
            hit = S.hit[i],
            lg = LEN(S, i),
            tail = i > 0 && LEN(S, i - 1);
          if (hit) {
            if (tail || lg) continue;
            const e = Math.min(1, (t - hit) / 260);
            c.globalAlpha = (1 - e) * 0.9;
            c.fillStyle = '#fff';
            c.beginPath();
            c.roundRect(x + e * 1.2, y + 0.6 + e * 1.2, w - e * 2.4, h - e * 2.4, 3);
            c.fill();
            if (e < 1) {
              c.strokeStyle = `rgba(255,255,255,${1 - e})`;
              c.lineWidth = 1;
              c.beginPath();
              c.roundRect(x - e * 3, y + 0.6 - e * 3, w + e * 6, h + e * 6, 4);
              c.stroke();
            }
            c.globalAlpha = 1;
            continue;
          }
          const bad = S.late && i === S.next && Math.floor((t - S.late.t) / 130) % 2 === 0;
          if (tail && !S.hit[i - 1]) continue; /* drawn with its first half */
          if (lg) {
            const y2 = topOf(S, i + 1);
            dark(x, y2 + 0.6, w, TH * 2 - 1.3, bad, i === S.next);
            c.fillStyle = '#FF9CC6';
            c.beginPath();
            c.roundRect(x + w / 2 - 0.8, y2 + TH * 0.42, 1.6, TH * 1.05, 0.8);
            c.fill();
            c.beginPath();
            c.arc(x + w / 2, y2 + TH * 1.5, 3.1, 0, 7);
            c.fill();
            c.fillStyle = '#fff';
            star5(c, x + w / 2, y2 + TH * 0.36, 3);
            continue;
          }
          if (tail) {
            const on = S.hd && S.hd.i === i;
            dark(x, y + 0.6, w, on ? h + TH * 0.5 : h, bad, i === S.next);
            if (on) {
              const g = c.createLinearGradient(0, y, 0, y + h + TH * 0.5);
              g.addColorStop(0, 'rgba(255,125,176,.15)');
              g.addColorStop(1, 'rgba(255,125,176,.95)');
              c.fillStyle = g;
              c.beginPath();
              c.roundRect(x, y + 0.6, w, h + TH * 0.5, 3);
              c.fill();
              if (Math.random() < 0.4)
                burst(S, l * 25 + 12.5, Math.min(S.hd.y, H - KB), 1, ['#fff', '#FFD3E4'], 26, {
                  up: 1,
                  r: 0.7,
                  l: 0.4,
                });
            }
            c.fillStyle = '#fff';
            star5(c, x + w / 2, y + TH * 0.36, 3 * (on ? 1.25 + Math.sin(T * 14) * 0.12 : 1));
            continue;
          }
          dark(x, y + 0.6, w, h, bad, i === S.next);
          if (i === S.next && !S.started)
            arcTxt(c, 'START', l * 25 + 12.5, y + TH / 2, 4.6 * (1 + Math.sin(T * 5) * 0.05), '#fff');
        }
        if (S.miss) {
          const e = (t - S.miss.t) / 1000;
          c.fillStyle = `rgba(239,64,86,${Math.floor(e * 8) % 2 ? 0.35 : 0.7})`;
          c.beginPath();
          c.roundRect(S.miss.lane * 25 + 0.9, S.miss.y - TH / 2, 23.2, TH, 2.8);
          c.fill();
          c.strokeStyle = '#fff';
          c.lineWidth = 1.6;
          c.lineCap = 'round';
          const X = S.miss.lane * 25 + 12.5;
          c.beginPath();
          c.moveTo(X - 4, S.miss.y - 4);
          c.lineTo(X + 4, S.miss.y + 4);
          c.moveTo(X + 4, S.miss.y - 4);
          c.lineTo(X - 4, S.miss.y + 4);
          c.stroke();
        }
        /* the keys */
        {
          const y = H - KB;
          c.fillStyle = 'rgba(30,10,50,.35)';
          c.fillRect(0, y - 2.4, 100, 3);
          c.fillStyle = '#E2468A';
          c.fillRect(0, y - 1.4, 100, KB + 1.4);
          c.fillStyle = '#FF9CC6';
          c.fillRect(0, y - 1.4, 100, 0.6);
          for (let l = 0; l < 4; l++) {
            const a = S.pr ? Math.max(0, 1 - (t - S.pr[l]) / 220) : 0,
              on = S.hd && S.hd.l === l ? 1 : a,
              d = on * 1.8;
            c.fillStyle = '#B9A9C9';
            c.beginPath();
            c.roundRect(l * 25 + 0.4, y, 24.2, KB + 4, [0, 0, 2.4, 2.4]);
            c.fill();
            const g = c.createLinearGradient(0, y, 0, H);
            g.addColorStop(0, on > 0.05 ? '#FFD3E4' : '#FFFFFF');
            g.addColorStop(1, on > 0.05 ? '#FF9CC6' : '#F1EAF6');
            c.fillStyle = g;
            c.beginPath();
            c.roundRect(l * 25 + 0.4, y, 24.2, KB - 3.2 + d, [0, 0, 2.4, 2.4]);
            c.fill();
          }
          for (const x of [25, 50, 75]) {
            const g = c.createLinearGradient(0, y, 0, y + 9);
            g.addColorStop(0, '#4A4E66');
            g.addColorStop(1, '#171923');
            c.fillStyle = 'rgba(30,14,60,.25)';
            c.beginPath();
            c.roundRect(x - 3.6, y, 8, 9.6, [0, 0, 1.6, 1.6]);
            c.fill();
            c.fillStyle = g;
            c.beginPath();
            c.roundRect(x - 4, y, 8, 8.8, [0, 0, 1.6, 1.6]);
            c.fill();
            c.fillStyle = 'rgba(255,255,255,.22)';
            c.fillRect(x - 2.8, y + 0.6, 1.2, 6.4);
          }
        }
        if (S.note) {
          for (const n of S.note) {
            const e = (t - n.t) / 800;
            if (e > 1) continue;
            c.globalAlpha = 1 - e;
            c.fillStyle = '#fff';
            const x = n.x + Math.sin(e * 6) * 2,
              y = n.y - e * 22;
            c.beginPath();
            c.ellipse(x, y, 1.7, 1.25, -0.4, 0, 7);
            c.fill();
            c.fillRect(x + 1.2, y - 6.4, 0.6, 6.4);
            c.beginPath();
            c.moveTo(x + 1.2, y - 6.4);
            c.quadraticCurveTo(x + 4.4, y - 5, x + 3.8, y - 2.6);
            c.quadraticCurveTo(x + 3.4, y - 4.4, x + 1.2, y - 4.4);
            c.fill();
          }
          c.globalAlpha = 1;
          S.note = S.note.filter(n => t - n.t < 800);
        }
        parts(c, S, dt);
        c.restore();
        const BY = 20,
          pr = Math.min(1, S.score / 150);
        c.fillStyle = 'rgba(42,45,58,.4)';
        c.beginPath();
        c.roundRect(14, BY, 72, 2.8, 1.4);
        c.fill();
        if (pr > 0) {
          c.fillStyle = '#FF2D87';
          c.beginPath();
          c.roundRect(14, BY, Math.max(2.8, 72 * pr), 2.8, 1.4);
          c.fill();
        }
        [50, 100, 150].forEach(v => {
          const x = 14 + (72 * v) / 150,
            on = S.score >= v,
            pp =
              on && S.starT && t - S.starT < 400 && v === Math.floor(S.score / 50) * 50
                ? 1 + Math.sin(((t - S.starT) / 400) * Math.PI) * 0.7
                : 1;
          c.fillStyle = 'rgba(42,45,58,.4)';
          star(c, x, BY + 1.9, 3.4 * pp);
          c.fillStyle = on ? '#FFD25E' : '#fff';
          star(c, x, BY + 1.4, 3 * pp);
        });
      };
    }
  }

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

    const ini = K.init;
    K.init = function (S) {
      ini.call(this, S);
      S.hue = 330 + S.rnd() * 14;
      S.zoom = 1;
      S.combo = 0;
    };
    K.hud = S => `${S.b.length - 1} high`;
    const GROW = 4, // perfect drops in a row that make the slab grow
      PLACES = ['', 'Over the rooftops', 'Up with the stars', 'Past the balloons', 'Out in space', 'Higher than the moon'];
    /* two things to beat: the other player's score and your own tallest tower */
    const passSign = (S, high) => {
      const rival = arcRival();
      if (S.toBeat == null) S.toBeat = rival && rival.score > S.score ? rival.score : 0;
      if (S.toBeat && S.score > S.toBeat) {
        S.toBeat = 0;
        arcSign(S, `You passed ${rival.name}!`, 'Keep going', { rank: 3, ms: 1500, y: 0.26 });
      } else if (S.bst >= 5 && high === S.bst + 1) arcSign(S, 'New best!', `${high} high`, { rank: 3, ms: 1500, y: 0.26 });
    };
    const endSign = (S, high) => {
      const less = (S.bst || 0) - high;
      const note = less < 0 && S.bst >= 5 ? 'Your tallest tower yet' : less > 0 && less < 6 ? `${less} short of your best` : '';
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
    K.down = function (S) {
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
      } /* time to see the whole tower */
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
          if (S.combo === GROW && (m.w < 30 || m.d < 30)) arcSign(S, 'Bigger slab!', 'Keep the perfect drops going', { y: 0.26 });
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
      const d83 = K.down;
      K.down = function (S) {
        if (S.bst == null) S.bst = best();
        const n0 = S.b.length;
        d83.call(this, S);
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
          g.addColorStop(
            0,
            `rgba(${lerp(38, 14, sp) | 0},${lerp(30, 12, sp) | 0},${lerp(110, 52, sp) | 0},${0.97 * n})`,
          );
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
})();
