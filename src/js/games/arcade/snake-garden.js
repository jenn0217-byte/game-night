/* Snake: the garden */
/* Snake: a garden, bigger squares, two saved turns, golden apples */
const N = ARC.snake;
if (N) {
  const OY = 17,
    CO = 13;
  N.spotOf = (S, q) => at(S, q);
  N.burst = (...a) => burst(...a);
  N.how =
    'Swipe to turn. Each fruit makes you longer and a little faster. Every fifth one is golden and worth 30. Hit a wall or yourself and it’s over.';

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
  N.stepSnake = function (S, dt) {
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
      const lit = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
      lit.addColorStop(0, k ? '#74D08A' : '#62C27C');
      lit.addColorStop(0.55, k ? '#3FA968' : '#379C5E');
      lit.addColorStop(1, '#2A8450');
      c.fillStyle = lit;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      /* a few leaves on it */
      c.lineCap = 'round';
      c.lineWidth = 0.5;
      for (let j = 0; j < 5; j++) {
        const a = j * 1.26 + k + x,
          lx = x + Math.cos(a) * r * 0.55,
          ly = y + Math.sin(a) * r * 0.55;
        c.strokeStyle = ly < y ? 'rgba(178,240,170,.55)' : 'rgba(18,84,48,.38)';
        c.beginPath();
        c.moveTo(lx, ly);
        c.lineTo(lx + Math.cos(a * 3) * 0.8, ly + Math.sin(a * 3) * 0.8);
        c.stroke();
      }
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
        c.fillStyle = (x + y) % 2 ? '#A2E197' : '#8CD688';
        c.fillRect(x0 + x * cs - (x ? 0 : 1), OY + y * cs - (y ? 0 : 1), cs + 1.1, cs + 1.1);
      }
    c.lineCap = 'round';
    c.lineWidth = 0.34;
    /* tufts of grass, light and dark, with a clover or a daisy between them */
    for (let i = 0; i < 64; i++) {
      const gx = x0 + (((i * 37) % CO) + 0.25 + ((i * 13) % 5) * 0.1) * cs,
        gy = OY + (((i * 53) % R) + 0.75) * cs;
      if (i % 9 === 4) {
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (let j = 0; j < 5; j++) {
          c.beginPath();
          c.arc(gx + Math.cos(j * 1.257) * 0.55, gy + Math.sin(j * 1.257) * 0.55, 0.36, 0, 7);
          c.fill();
        }
        c.fillStyle = '#FFD98A';
        c.beginPath();
        c.arc(gx, gy, 0.32, 0, 7);
        c.fill();
        continue;
      }
      c.strokeStyle = i % 3 ? 'rgba(54,140,74,.42)' : 'rgba(224,255,196,.62)';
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
    g.addColorStop(0, 'rgba(255,255,210,.34)');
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
    const LAMPS = [
      [1.04, 0.3, 0, 0.03],
      [0.94, 0.1, 0, 0],
      [0.78, -0.12, -0.1, -0.1],
      [0.56, -0.26, -0.18, -0.22],
      [0.32, -0.4, -0.26, -0.42],
    ];
    for (const L of LAMPS) {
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
