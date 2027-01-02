/* Diner Rush: the tables, the counter and the room */
/* how many tables, where, how big, and which are 2-seaters */
window.dinerRoomOf = level => (level >= 50 ? (level - 50) >> 1 : Math.floor(level / 10));
window.dinerNumberInRoom = level => (level >= 50 ? 10 + ((level - 50) & 1) : level % 10);
window.dinerLevelNumber = (r, k) => (k < 10 ? r * 10 + k : 50 + r * 2 + (k - 10));
/* in the very first level only the next step lights up, not the extras */
const firstShift = state => !state.net && !!state.cfg && state.cfg.goal != null && state.cfg.lv < 1;
const dinerTabCount = n => {
  n = n >= 50 ? dinerRoomOf(n) * 10 + 9 : n;
  const r = Math.floor(n / 10),
    k = n % 10;
  if (r === 0) return k < 2 ? 4 : k < 4 ? 5 : k < 6 ? 6 : k < 8 ? 7 : 8;
  return k < 3 ? 6 : k < 6 ? 7 : 8;
};
/* the last column's distance from the right side, so its chairs stay on the screen */
const TABLE_EDGE = 19;
const dinerTableSize = (state, width) => {
  const tables = (state.cfg && state.cfg.tables) || 6;
  if (tables <= 6) return 1;
  const sp = (width - TABLE_EDGE - width * (state.cfg && state.cfg.ctr ? 0.42 : 0.375)) / 3;
  return Math.min(0.92, sp / 37);
};
const dinerSeatsAt = (tables, i) =>
  tables === 5
    ? i === 4
      ? 2
      : 4
    : tables === 6
      ? [4, 2, 4, 4, 2, 4][i]
      : tables >= 7
        ? [4, 2, 4, 2, 2, 4, 2, 4][i]
        : 4;
const dinerTabs = (state, width, cx, c4, ry) => {
  const tables = (state.cfg && state.cfg.tables) || 6;
  if (tables === 4)
    return [
      [c4[0], ry[0]],
      [c4[1], ry[0]],
      [c4[0], ry[1]],
      [c4[1], ry[1]],
    ];
  if (tables <= 6)
    return [
      [cx[0], ry[0]],
      [cx[1], ry[0]],
      [cx[2], ry[0]],
      [cx[0], ry[1]],
      [cx[1], ry[1]],
      [cx[2], ry[1]],
    ].slice(0, tables);
  const a = width * (state.cfg && state.cfg.ctr ? 0.42 : 0.375),
    b = width - TABLE_EDGE,
    sp = (b - a) / 3,
    columns = [a, a + sp, a + 2 * sp, b],
    o = [
      [columns[0], ry[0]],
      [columns[1], ry[0]],
      [columns[2], ry[0]],
      [columns[3], ry[0]],
      [columns[0], ry[1]],
      [columns[1], ry[1]],
      [columns[2], ry[1]],
      [columns[3], ry[1]],
    ].slice(0, tables);
  if (state.cfg && state.cfg.ctr) dinerCounterX(state, width).forEach(x => o.push([x, 51.5]));
  return o;
};
window.dinerBigTables = state => state.tab.filter(T => !T.ctr && (T.cap || 4) >= 3).length;
window.dinerBigTablesFull = state => {
  const n4 = dinerBigTables(state);
  return state.L.filter(game => game.n > 2).length >= Math.max(2, n4);
};
window.dinerSize = (state, settings) => {
  const random = state.rnd,
    tb = state.tab.filter(T => !T.ctr),
    n4 = dinerBigTables(state),
    n2 = tb.length - n4,
    hi = settings.maxN,
    lo = settings.minN;
  let pb = hi <= 2 ? 0 : Math.min(0.5, n2 ? (n4 / (n4 + n2)) * 0.85 : 0.5);
  if (dinerBigTablesFull(state)) pb = 0;
  if (random() < pb) return 3 + Math.floor(random() * (hi - 2));
  return lo <= 1 && random() < 0.35 ? 1 : 2;
};
const dinerFits = (state, T) => {
  const g = state.L[state.sel];
  return !g || g.n <= (T.cap || 4);
};
const dinerTooBig = (state, T, i, x, y) => {
  T.no = performance.now();
  playEffect('thunk', { vol: 0.34, pitch: 0.75 });
  setTimeout(() => {
    playEffect('thunk', { vol: 0.3, pitch: 0.6 });
  }, 110);
  dnPop(
    state,
    T.ctr ? 'SINGLES ONLY' : (T.cap || 4) + ' SEATS',
    x,
    T.ctr ? y + 6 : y - 26 * (state._ts || 1),
    '#FF8A80',
  );
};
/* the counter. Two stools, one diner each, between the line and the tables. Only the last levels have it. */
const dinerChairSize = (state, width) => {
  const ts = dinerTableSize(state, width),
    r = width * 0.42 - 17 * ts - 0.5;
  return Math.max(0.4, Math.min(ts, (r - width * 0.2) / 29));
};
const dinerCounterX = (state, width) => {
  const ts = dinerTableSize(state, width),
    cs = dinerChairSize(state, width),
    r = width * 0.42 - 17 * ts - 0.5,
    s2 = r - 7 * cs;
  return [s2 - 13 * cs, s2];
};
/* the strip under the hearts turns red and beats when a table is about to walk out */
const stripColor = (patience, t) =>
  patience < 2 ? 'rgb(255,' + Math.round(206 + 22 * Math.sin(t / 170)) + ',212)' : '#FFFFFF';
/* somebody is about to walk out: one red mark in a white circle beside the head */
const angryMark = (ctx, x, y) => {
  const beat = STILL_PEOPLE.matches ? 1 : 1 + 0.1 * Math.sin(performance.now() / 110);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(beat, beat);
  softPlate(ctx, -2.5, -2.5, 5, 5, 2.5, '#fff');
  ctx.strokeStyle = '#E5322B';
  ctx.lineWidth = 0.95;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].forEach(([sx, sy]) => {
    ctx.moveTo(sx * 0.5, sy * 1.65);
    ctx.quadraticCurveTo(sx * 0.5, sy * 0.5, sx * 1.65, sy * 0.5);
  });
  ctx.stroke();
  ctx.restore();
};
/* steam shoots out at both sides of an angry head */
const angrySteam = (ctx, x, y, t) => {
  if (STILL_PEOPLE.matches) return;
  for (let k = 0; k < 6; k++) {
    const side = k % 2 ? 1 : -1,
      age = (t / 720 + (k >> 1) / 3) % 1,
      far = 3.1 + age * 2.6,
      size = 0.45 + age * 0.75;
    ctx.globalAlpha = 0.95 * Math.sin(Math.min(1, age * 1.15) * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + side * far, y - age * 2.4, size, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};
/* when each end-card star lands: the moment the counting score passes it */
const dinerStarAt = (state, k) => {
  const settings = state.cfg || {},
    th = [settings.goal, settings.g2, settings.expert][k],
    score = state.score || 1;
  if (!th || score <= 0) return 340 + k * 220;
  const f = Math.min(1, th / score);
  return 250 + 650 * (1 - Math.cbrt(1 - f));
};
/* on a tablet the room is deeper: everything below the counter moves apart, and the cake counter closes the front */
const COUNTER_AISLE = 41,
  floorDepth = geometry => (geometry.k < 1 ? Math.max(1, (100 / geometry.k - 17 - COUNTER_AISLE) / 55) : 1),
  deeper = (y, depth) => (y <= COUNTER_AISLE ? y : COUNTER_AISLE + (y - COUNTER_AISLE) * depth);
D.lay = function (state) {
  const geometry = geo(state),
    depth = floorDepth(geometry),
    width = geometry.W,
    counterFoot = 30,
    x0 = width * 0.31,
    x1 = width * 0.7,
    cx = [width * 0.405, width * 0.638, width * 0.871],
    ry = [deeper(64, depth), deeper(96, depth)];
  const c4 = [width * 0.47, width * 0.8];
  return {
    W: width,
    ox: geometry.ox,
    x0,
    x1,
    K: counterFoot,
    depth,
    A1: COUNTER_AISLE,
    A2: deeper(69.5, depth),
    A3: deeper(98.5, depth),
    tab: dinerTabs(state, width, cx, c4, ry),
    line: Array.from({ length: 6 }, (_, k) => [
      width * 0.135 + (k % 2 ? 1 : -1) * (width > 180 ? 4.4 : 2),
      deeper(96.5, depth) - 12.3 * (depth + 1) * 0.5 * k,
    ]),
    clip: [x0 + 7, 21],
    tub: [width * 0.905, 39],
    pass: [0.38, 0.56, 0.74].map(along => [x0 + (x1 - x0) * along, 21]),
    home: [x0 + (state.cfg && state.cfg.ctr ? 26 : -4.5), 41.5],
    pod: [width * 0.255, deeper(98, depth)],
  };
};
const near = (p, x, y, w, h) => Math.abs(p.x - x) < w && Math.abs(p.y - y) < h;
const rotOf = (p, tx, ty, n) => Math.floor(((Math.atan2(p.y - (ty - 12), p.x - tx) + Math.PI) / (2 * Math.PI)) * n) % n,
  rotCols = (cols, r) => cols.map((_, k) => cols[(k + r) % cols.length]);
/*
 * walk like the real game (straight for the target) but go round tables: try the short ways first,
 * through the aisles and the gaps between tables
 */
/* she works from behind a table, so the order, the food and the hearts on it stay in view */
const behind = y => (y < 80 ? 17.5 : 12.5);
const planPath = (state, layout, server, tgt) => {
  const fx = server.x,
    fy = server.y * state.H,
    tx = tgt[0],
    size = dinerTableSize(state, layout.W),
    R = layout.tab.map(([x, y], k) =>
      state.tab[k] && state.tab[k].ctr
        ? [x - 8, y - 14, x + 8, y + 1]
        : [
            x - (seatsOf(state.tab[k]) < 3 ? 14 : 17.5) * size,
            y - 9.5,
            x + (seatsOf(state.tab[k]) < 3 ? 14 : 17.5) * size,
            y + 1,
          ],
    );
  const hit = (ax, ay, bx, by) => {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 1.5);
    for (let k = 1; k < n; k++) {
      const px = ax + ((bx - ax) * k) / n,
        py = ay + ((by - ay) * k) / n;
      for (const r of R) if (px > r[0] && px < r[2] && py > r[1] && py < r[3]) return true;
    }
    return false;
  };
  const ok = P => {
      let x = fx,
        y = fy;
      for (const q of P) {
        if (hit(x, y, q[0], q[1])) return false;
        x = q[0];
        y = q[1];
      }
      return true;
    },
    len = P => {
      let x = fx,
        y = fy,
        d = 0;
      for (const q of P) {
        d += Math.hypot(q[0] - x, q[1] - y);
        x = q[0];
        y = q[1];
      }
      return d;
    };
  const A = [layout.A1, layout.A2, layout.A3],
    cx = [...new Set(layout.tab.filter((q, k) => !(state.tab[k] && state.tab[k].ctr)).map(q => q[0]))],
    G = [cx[0] - 25].concat(cx.slice(1).map((v, k) => (v + cx[k]) / 2)),
    chains = [[tgt]];
  A.forEach(a => {
    chains.push([[tx, a], tgt]);
    chains.push([[fx, a], [tx, a], tgt]);
  });
  G.forEach(game =>
    A.forEach(ya =>
      A.forEach(yb => {
        if (ya === yb) return;
        chains.push([[game, ya], [game, yb], [tx, yb], tgt]);
        chains.push([[fx, ya], [game, ya], [game, yb], [tx, yb], tgt]);
      }),
    ),
  );
  const V = chains.filter(ok).sort((a, b) => len(a) - len(b));
  return (V[0] || chains[0]).map(q => q.slice());
};
const seatAt = (state, i, x, y, pick, walk = 0) => {
  const T = state.tab[i],
    customer = state.L.splice(state.sel, 1)[0],
    ty = tyOf(customer);
  state.sel = -1;
  state.drag = null;
  T.c = customer;
  T.st = 'menu';
  /* they choose on the way, but nobody calls the server before they sit */
  T.t = Math.max(ty.menu + state.rnd() * 1.2, walk + 0.5);
  love(state, customer, 0.6 + (window.dinerHostBonus ? dinerHostBonus(state) : 0), x, y - 22);
  act(state, 'seat', 10, x, y - 30);
  const [arr, m] = pick
    ? [pick, pick.reduce((q, cl, k) => q + (T.sc[k] === cl ? 1 : 0), 0)]
    : bestSeats(customer.cols, T.sc);
  customer.cols = arr;
  T.cm = T.cm || [1, 1, 1, 1];
  let cs = 0;
  for (let k = 0; k < 4; k++) {
    if (k < arr.length && T.sc[k] === arr[k]) {
      T.cm[k] = Math.min(4, (T.cm[k] || 1) + 1);
      cs += T.cm[k] - 1;
    } else T.cm[k] = 1;
  }
  if (m > 0) {
    const b = Math.round(25 * cs * (m === customer.n ? 2 : 1) * ((state.cfg && state.cfg.pay) || 1));
    state.score += b;
    dnPop(state, 'COLOR MATCH +' + b, x, y - 38, '#7CFF8A', m === customer.n);
    love(state, customer, 0.4 * m, x + 4, y - 24);
  }
  arr.forEach((cl, k) => (T.sc[k] = cl));
  playEffect('pop');
};
const heartPath = (ctx, hx, hy, s) => {
  ctx.beginPath();
  ctx.moveTo(hx, hy + 1.25 * s);
  ctx.bezierCurveTo(hx - 2 * s, hy - 0.05 * s, hx - 1.55 * s, hy - 1.6 * s, hx, hy - 0.6 * s);
  ctx.bezierCurveTo(hx + 1.55 * s, hy - 1.6 * s, hx + 2 * s, hy - 0.05 * s, hx, hy + 1.25 * s);
};
const heart = (ctx, hx, hy, on, s) => {
  ctx.fillStyle = on ? '#F0303C' : '#DCD5E4';
  heartPath(ctx, hx, hy, s);
  ctx.fill();
  if (!on) return;
  ctx.fillStyle = 'rgba(255,255,255,.62)';
  ctx.beginPath();
  ctx.ellipse(hx - 0.68 * s, hy - 0.5 * s, 0.33 * s, 0.22 * s, -0.6, 0, 7);
  ctx.fill();
};

/* tiny bitmap cache for things drawn many times a frame that look the same each time (hearts rows, table numbers) */
const letterWidths = new Map();
document.fonts?.addEventListener?.('loadingdone', () => letterWidths.clear());
const drawFromBitmap = (ctx, key, ox, oy, w, h, x, y, draw) => {
  const transform = ctx.getTransform(),
    q = Math.max(1, Math.round(Math.hypot(transform.a, transform.b) * 2) / 2),
    k = key + '@' + q;
  let canvas = letterWidths.get(k);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w * q) + 2;
    canvas.height = Math.ceil(h * q) + 2;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(q, 0, 0, q, 1, 1);
    ctx.translate(-ox, -oy);
    draw(ctx);
    if (letterWidths.size > 90) letterWidths.delete(letterWidths.keys().next().value);
    letterWidths.set(k, canvas);
  }
  ctx.drawImage(canvas, x + ox - 1 / q, y + oy - 1 / q, canvas.width / q, canvas.height / q);
};
const hearts = (c, x, y, p, s) => {
  s = s || 1;
  let n = 0;
  for (let k = 0; k < 5; k++) if (p > k + 0.05) n++;
  drawFromBitmap(c, 'h' + n + '_' + s, -7.8 * s - 0.4, -1.8 * s - 0.4, 15.6 * s + 0.8, 3.3 * s + 0.8, x, y, game => {
    for (let k = 0; k < 5; k++) heart(game, (k - 2) * 2.7 * s, 0, k < n, s);
  });
};
