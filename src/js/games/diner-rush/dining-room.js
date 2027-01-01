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
  return Math.min(0.82, sp / 46);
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
const dinerTabDraw = (ctx, state, T, i, x, y, t) => {
  const s = T.ctr ? state._cs || 1 : state._ts || 1;
  if (s === 1) return tableAt(ctx, state, T, i, x, y, t);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.translate(-x, -y);
  tableAt(ctx, state, T, i, x, y, t);
  ctx.restore();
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
const heartPlate = (ctx, patience, t) => {
  const last = patience < 2;
  ctx.fillStyle = last ? 'rgb(255,' + Math.round(214 + 20 * Math.sin(t / 170)) + ',218)' : 'rgba(255,255,255,.92)';
  ctx.strokeStyle = last ? '#E5322B' : 'rgba(42,32,53,.5)';
  ctx.lineWidth = last ? 0.55 : 0.25;
};
/* the red mark of somebody who is about to walk out */
const angryMark = (ctx, x, y) => {
  ctx.strokeStyle = '#E5322B';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  [
    [-1.6, -1.6],
    [1.6, -1.6],
    [-1.6, 1.6],
    [1.6, 1.6],
  ].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * 0.45, y + dy * 0.45);
    ctx.quadraticCurveTo(x + dx * 0.2, y + dy * 1.1, x + dx * 1.25, y + dy * 1.1);
    ctx.stroke();
  });
};
const dinerStool = (ctx, state, T, i, x, y, t) => {
  const customer = T.c,
    n = customer ? customer.n : 0,
    mad = customer && customer.p < 2 && T.st !== 'eat';
  if (mad) x += Math.sin(t / 45) * 0.35;
  const first = state.tab[i - 1] && !state.tab[i - 1].ctr;
  if (T.st === 'free' && state.sel >= 0 && dinerFits(state, T)) {
    ctx.strokeStyle = 'rgba(255,210,31,' + (0.65 + 0.35 * Math.sin(t / 150)) + ')';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 1.8]);
    ctx.beginPath();
    ctx.ellipse(x, y - 9, 8.5, 13, 0, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (first) {
    // the bar itself, drawn once under both stools
    const L = x - 7,
      R = x + 20;
    ctx.fillStyle = 'rgba(60,30,10,.22)';
    ctx.beginPath();
    ctx.ellipse(x + 6.5, y - 0.5, 15.5, 2.8, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.35;
    ctx.fillStyle = '#F3E7D3';
    ctx.beginPath();
    ctx.roundRect(L, y - 19.4, R - L, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(L + 1.5, y - 18.6, R - L - 3, 0.7);
    ctx.fillStyle = '#7A3E1F';
    ctx.beginPath();
    ctx.roundRect(L, y - 10.4, R - L, 7.6, [0, 0, 1.6, 1.6]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E7B84B';
    ctx.fillRect(L + 0.3, y - 10.2, R - L - 0.6, 0.9);
    ctx.fillStyle = 'rgba(30,10,0,.25)';
    for (let k = L + 3.5; k < R - 1; k += 3.5) ctx.fillRect(k - 0.2, y - 8.6, 0.4, 5.2);
  }
  const sx = x - 2.6;
  /* a seated guest's picture ends 13.6 to the right of the chair, as at the tables */
  if (n) sprE(ctx, guestPicture(customer, 0, seatedPose(T, 0)), sx + 13.6, y, 20, false);
  else spr(ctx, 'df_chair_' + (T.sc[0] || 'n'), sx, y + 0.4, 10.4, 0, false);
  const my = y - 14.6,
    px = x + 3.6;
  if (T.st === 'dirty') spr(ctx, 'dn_dirty', px, my + 1.6, 6);
  if (T.st === 'eat' && n) drawMeal(ctx, T, px, my + 1.2, 5.6, -1);
  if (T.st === 'check') {
    ctx.save();
    ctx.translate(px, my);
    ctx.rotate(-0.2);
    ctx.fillStyle = '#57B55C';
    ctx.strokeStyle = '#1F6B2B';
    ctx.lineWidth = 0.3;
    ctx.fillRect(-2.4, -1.1, 4.8, 2.2);
    ctx.strokeRect(-2.4, -1.1, 4.8, 2.2);
    ctx.fillStyle = '#BFE8C0';
    ctx.beginPath();
    ctx.arc(0, 0, 0.65, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  if (T.st !== 'order' && T.st !== 'dirty' && T.st !== 'eat' && T.st !== 'check' && !(T.st === 'menu' && n))
    drawNumberCard(ctx, px, my + 0.6, i + 1);
  if (mad) {
    angryMark(ctx, x + 2.6, y - 21);
  }
  if (customer) {
    heartPlate(ctx, customer.p, t);
    ctx.beginPath();
    ctx.roundRect(x - 6.6, y - 3.2, 13.2, 3.5, 1.75);
    ctx.fill();
    ctx.stroke();
    hearts(ctx, x, y - 1.45, customer.p, 0.72);
    if (T.st === 'order') {
      ctx.save();
      ctx.translate(px, my + 1 - Math.abs(Math.sin(t / 160)) * 1.2);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#FFE14A';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.roundRect(-4, -5, 8, 9, 0.8);
      ctx.fill();
      ctx.stroke();
      ctx.font = dnF(6, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = OL;
      ctx.fillText(String(i + 1), 0, -0.3);
      ctx.restore();
    } else if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') {
      const tyy = my - 7.4;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.roundRect(px - 3, tyy - 2.9, 6, 5.8, 0.8);
      ctx.fill();
      ctx.stroke();
      spr(ctx, 'dn_' + FOOD[customer.f], px, tyy, 4.8, 'c');
    }
  }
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
D.lay = function (state) {
  const geometry = geo(state),
    width = geometry.W,
    hasPicture = dinerHasRoomPicture(state),
    counterTop = hasPicture ? 33 : 30,
    drop = counterTop - 30,
    x0 = width * (hasPicture ? 0.325 : 0.31),
    x1 = width * (hasPicture ? 0.695 : 0.7),
    cx = [width * 0.405, width * 0.638, width * 0.871],
    ry = hasPicture ? [66, 97] : [64, 96],
    lx = y => (hasPicture ? width * (0.168 - (0.072 * (y - 33)) / 67) : width * 0.135);
  const c4 = [width * 0.47, width * 0.8];
  return {
    W: width,
    ox: geometry.ox,
    BG: hasPicture,
    x0,
    x1,
    K: counterTop,
    A1: 41 + drop,
    A2: hasPicture ? 71 : 69.5,
    tab: dinerTabs(state, width, cx, c4, ry),
    line: (hasPicture ? [97, 44.5] : [96.5, 39]).reduce((a, b) =>
      Array.from({ length: 6 }, (_, k) => {
        const y = a + ((b - a) * k) / 5;
        return [lx(y) + (k % 2 ? 1 : -1) * (width > 180 ? 3.2 : 1.4), y];
      }),
    ),
    clip: [x0 + 7, 21 + drop],
    tub: [width * 0.905, 39 + drop],
    pass: [
      [x0 + (x1 - x0) * 0.36, 21 + drop],
      [x0 + (x1 - x0) * 0.55, 21 + drop],
      [x0 + (x1 - x0) * 0.74, 21 + drop],
    ],
    home: [x0 + (state.cfg && state.cfg.ctr ? 26 : -5), 41 + drop],
    chef: [(x0 + x1) / 2, 13],
    pod: [width * 0.255, 98],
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
const behind = y => (y < 80 ? 15 : 12);
const planPath = (state, layout, server, tgt) => {
  const fx = server.x,
    fy = server.y * state.H,
    tx = tgt[0],
    R = layout.tab
      .map(([x, y], k) =>
        state.tab[k] && state.tab[k].ctr
          ? [x - 8, y - 20, x + 8, y + 1]
          : [x - 19, Math.abs(tgt[0] - x) < 6 && tgt[1] === y - behind(y) ? y - behind(y) + 2 : y - 21, x + 19, y + 1],
      )
      .filter(r => !(fx > r[0] && fx < r[2] && fy > r[1] && fy < r[3]));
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
  const A = [layout.A1, layout.A2, 98.5],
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
const seatAt = (state, i, x, y, pick) => {
  const T = state.tab[i],
    customer = state.L.splice(state.sel, 1)[0],
    ty = tyOf(customer);
  state.sel = -1;
  state.drag = null;
  T.c = customer;
  T.st = 'menu';
  T.t = ty.menu + state.rnd() * 1.2;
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
const heart = (ctx, hx, hy, on, s) => {
  ctx.fillStyle = on ? '#F0303C' : '#fff';
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(hx, hy + 1.2 * s);
  ctx.bezierCurveTo(hx - 1.9 * s, hy - 0.1 * s, hx - 1.5 * s, hy - 1.5 * s, hx, hy - 0.55 * s);
  ctx.bezierCurveTo(hx + 1.5 * s, hy - 1.5 * s, hx + 1.9 * s, hy - 0.1 * s, hx, hy + 1.2 * s);
  ctx.fill();
  ctx.stroke();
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
const drawNumberCard = (ctx, x, y, n) =>
  drawFromBitmap(ctx, 'n' + n, -4.2, -13, 8.4, 14.5, x, y, g => {
    g.scale(1.55, 1.55);
    paintNumberCard(g, 0, 0, n);
  });
const paintNumberCard = (ctx, x, y, n) => {
  ctx.strokeStyle = '#8E99A3';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 3.4);
  ctx.stroke();
  ctx.fillStyle = '#C9D2D9';
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.ellipse(x, y, 1.7, 0.6, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(x - 2, y - 7.6, 4, 4.4, 0.5);
  ctx.fill();
  ctx.stroke();
  ctx.font = dnF(3.1, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = OL;
  ctx.fillText(String(n), x, y - 5.3);
};
const room = (ctx, state, layout, t) => {
  const width = layout.W,
    floorTop = layout.K,
    x0 = layout.x0,
    x1 = layout.x1;
  const theme = dinerRestaurant(state),
    roomBackground = dinerRoom(ctx, state, layout, width, floorTop, t);
  if (!roomBackground) {
    {
      const paint = ctx => {
        ctx.fillStyle = theme.floor || '#EBCB8E';
        ctx.fillRect(0, 0, width, 100);
        ctx.strokeStyle = theme.plank || 'rgba(150,100,40,.28)';
        ctx.lineWidth = 0.3;
        if (theme.pat) dinerPattern(ctx, theme, width, floorTop);
        else
          for (let y = floorTop - 12, r = 0; y < 100; y += 5.2, r++) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
            for (let x = (r % 3) * 11 - 8; x < width; x += 33) {
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x, y + 5.2);
              ctx.stroke();
            }
          }
        /* back wall */
        ctx.fillStyle = theme.wall || '#F6EEDC';
        ctx.fillRect(0, 0, width, floorTop - 12);
        ctx.fillStyle = theme.stripe || '#D7262E';
        ctx.fillRect(0, floorTop - 15.5, width, 2.2);
        ctx.fillStyle = '#8E1219';
        ctx.fillRect(0, floorTop - 13.3, width, 1.3);
        ctx.fillStyle = theme.tint || 'rgba(215,38,46,.10)';
        for (let x = 0; x < width; x += 6) ctx.fillRect(x, 0, 3, floorTop - 15.5);
        /* door */
        {
          const dx = width * 0.135;
          ctx.fillStyle = '#7A1218';
          ctx.strokeStyle = OL;
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.roundRect(dx - 10, 1.5, 20, floorTop - 13.5, [4, 4, 0, 0]);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#C8202B';
          ctx.fillRect(dx - 8.5, 3, 8, floorTop - 15);
          ctx.fillRect(dx + 0.5, 3, 8, floorTop - 15);
          ctx.fillStyle = '#BFE6F5';
          ctx.beginPath();
          ctx.roundRect(dx - 7.3, 4.2, 5.6, 6.5, 1);
          ctx.fill();
          ctx.beginPath();
          ctx.roundRect(dx + 1.7, 4.2, 5.6, 6.5, 1);
          ctx.fill();
          ctx.fillStyle = '#F2C94C';
          ctx.fillRect(dx - 1.6, 10.5, 0.8, 2.4);
          ctx.fillRect(dx + 0.8, 10.5, 0.8, 2.4);
        }
        /* floor light */
        {
          let gradient = ctx.createLinearGradient(0, floorTop - 12, 0, floorTop + 4);
          gradient.addColorStop(0, 'rgba(60,25,20,.26)');
          gradient.addColorStop(1, 'rgba(60,25,20,0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, floorTop - 12, width, 16);
          gradient = ctx.createRadialGradient(
            width / 2,
            (floorTop + 100) / 2,
            8,
            width / 2,
            (floorTop + 100) / 2,
            width * 0.55,
          );
          gradient.addColorStop(0, 'rgba(255,255,255,.26)');
          gradient.addColorStop(0.6, 'rgba(255,255,255,0)');
          gradient.addColorStop(1, 'rgba(60,25,20,.13)');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, floorTop - 12, width, 112 - floorTop);
        }
        /* red carpet */
        {
          const dx = width * 0.135;
          ctx.fillStyle = '#E2B84E';
          ctx.fillRect(dx - 13, floorTop - 12, 26, 100);
          ctx.fillStyle = theme.carpet || '#C61F2A';
          ctx.fillRect(dx - 12, floorTop - 12, 24, 100);
          ctx.fillStyle = 'rgba(0,0,0,.10)';
          for (let y = floorTop - 12; y < 100; y += 8) ctx.fillRect(dx - 12, y, 24, 4);
        }
        ctx.save();
        window.dinerDoorDrawing = 'st';
        try {
          dinerDecor(ctx, state, layout, width, floorTop, 0);
        } finally {
          window.dinerDoorDrawing = 0;
          ctx.restore();
        }
      };
      const transform = ctx.getTransform(),
        sc = Math.min(24, Math.hypot(transform.a, transform.b)),
        cw = ctx.canvas.width,
        chh = ctx.canvas.height,
        key = [
          width,
          floorTop,
          (state.cfg && state.cfg.r) || 0,
          state.sty || '',
          sc.toFixed(3),
          cw,
          chh,
          transform.e.toFixed(1),
          transform.f.toFixed(1),
        ].join();
      const dinerSizes = window.dinerSizes || (window.dinerSizes = new Map());
      window.dinerSizeNow = dinerSizes.get(key);
      if (!window.dinerSizeNow) {
        let vh = 100;
        try {
          const iv = transform.inverse();
          vh = 0;
          for (const [px, py] of [
            [0, 0],
            [cw, 0],
            [0, chh],
            [cw, chh],
          ]) {
            const q = iv.transformPoint({ x: px, y: py });
            vh = Math.max(vh, q.y);
          }
          vh = Math.max(10, Math.min(100, Math.ceil(vh + 1)));
        } catch (_) {
          vh = 100;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(width * sc);
        canvas.height = Math.ceil(vh * sc);
        const ctx = canvas.getContext('2d');
        ctx.scale(canvas.width / width, canvas.height / vh);
        paint(ctx);
        window.dinerSizeNow = { key, o: canvas, vh };
        if (dinerSizes.size >= 4) dinerSizes.delete(dinerSizes.keys().next().value);
        dinerSizes.set(key, dinerSizeNow);
      }
      const { o: floorAndWall, vh } = dinerSizeNow,
        side = layout.ox || 0;
      if (side > 0) {
        /* beside the room: its own edge, mirrored */
        const part = (side / width) * floorAndWall.width;
        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(floorAndWall, 0, 0, part, floorAndWall.height, -0.1, 0, side + 0.1, vh);
        ctx.drawImage(
          floorAndWall,
          floorAndWall.width - part,
          0,
          part,
          floorAndWall.height,
          -width - side,
          0,
          side + 0.1,
          vh,
        );
        ctx.restore();
      }
      ctx.drawImage(floorAndWall, 0, 0, width, vh);
    }
    window.dinerDoorDrawing = 'live';
    try {
      dinerDecor(ctx, state, layout, width, floorTop, t);
    } finally {
      window.dinerDoorDrawing = 0;
    }
    spr(ctx, 'df_jukebox', width * 0.265, floorTop - 9, 11);
    if (!STILL_PEOPLE.matches) musicNotes(ctx, width * 0.265, floorTop - 23, t);
    /* kitchen pass-through window */
    ctx.fillStyle = '#6B7680';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.roundRect(x0 + 2, 1.5, x1 - x0 - 4, floorTop - 14, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B8C2CA';
    ctx.fillRect(x0 + 3, 2.5, x1 - x0 - 6, floorTop - 16);
    spr(ctx, 'df_oven', x0 + 12, floorTop - 12.2, 9);
    spr(ctx, 'df_griddle', x0 + 25, floorTop - 12.4, 11);
    spr(ctx, 'df_fryer', x1 - 24, floorTop - 12.2, 8);
    spr(ctx, 'df_fridge', x1 - 10, floorTop - 12.2, 8);
    drawCooks(ctx, state, layout, floorTop - 14, 13.6, t);
    if (state.kit.length) steam(ctx, x0 + 25, floorTop - 17, t);
    /* counter */
    ctx.fillStyle = 'rgba(60,30,0,.22)';
    ctx.fillRect(x0 - 1, floorTop + 0.3, x1 - x0 + 3, 2);
    ctx.fillStyle = theme.cf || '#B51C24';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.roundRect(x0, floorTop - 8.5, x1 - x0, 8.7, [0, 0, 1.5, 1.5]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.cs || '#E0343C';
    for (let x = x0 + 1.6; x < x1 - 2; x += 4.2) ctx.fillRect(x, floorTop - 7.4, 2.6, 6.6);
    ctx.fillStyle = '#FBF4E4';
    ctx.beginPath();
    ctx.roundRect(x0 - 1.5, floorTop - 14.5, x1 - x0 + 3, 6.4, 1.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DCCFB2';
    ctx.fillRect(x0 - 1, floorTop - 9.5, x1 - x0 + 2, 1);
  }
  drawEquipment(ctx, state, layout, width, floorTop);
  signLights(ctx, bought(state, 'sign'), width * 0.135, floorTop, t);
  waitingBench(ctx, theme, bought(state, 'bench'), Math.max(5, width * 0.135 - 19), floorTop + 9);
  if (!firstShift(state) && !(state.drinkCd > 0) && !state.flo.drink) {
    ctx.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
    ctx.beginPath();
    ctx.ellipse(x1 - 6, floorTop - 15, 5.6, 6.4, 0, 0, 7);
    ctx.fill();
  }
  spr(ctx, 'df_coffee', x1 - 6.5, floorTop - 10.6, 8.4);
  /* ticket wheel */
  {
    const wx = layout.clip[0],
      wy = layout.clip[1] - 6,
      count = (state.flo.order || []).length;
    ctx.strokeStyle = '#8E99A3';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(wx, wy + 6);
    ctx.lineTo(wx, wy - 4);
    ctx.stroke();
    ctx.fillStyle = '#C9D2D9';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.ellipse(wx, wy + 6, 2.6, 0.8, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3FB86A';
    ctx.beginPath();
    ctx.ellipse(wx, wy - 4, 6, 2.3, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2A8C4C';
    ctx.beginPath();
    ctx.ellipse(wx, wy - 4, 3, 1.1, 0, 0, 7);
    ctx.fill();
    state.kit
      .slice(0, 4)
      .forEach((dish, k, shown) => orderTicket(ctx, dish, wx + (k - (shown.length - 1) / 2) * 4, wy - 3));
    if (count) {
      ctx.fillStyle = '#FFD21F';
      ctx.beginPath();
      ctx.arc(wx + 6, wy - 8, 2, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.font = dnF(2.6, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = OL;
      ctx.fillText(String(count), wx + 6, wy - 7.9);
    }
  }
  /* domes with table flags */
  state.pass.forEach((o, j) => {
    if (!o) return;
    const [x, y] = layout.pass[j];
    spr(ctx, 'dn_dome', x, y, 8.4);
    ctx.strokeStyle = '#8E99A3';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x, y - 11);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.roundRect(x - 0.2, y - 14.6, 4.6, 4.2, 0.4);
    ctx.fill();
    ctx.stroke();
    ctx.font = dnF(3.2, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = OL;
    ctx.fillText(String(o.i + 1), x + 2.1, y - 12.4);
  });
  /* bus cart */
  {
    const [bx, by] = layout.tub;
    platesIntoCart(ctx, state, bx, by - 14);
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.4;
    ctx.fillStyle = '#55606A';
    ctx.fillRect(bx - 6.6, by - 5, 1, 5);
    ctx.fillRect(bx + 5.6, by - 5, 1, 5);
    ctx.fillStyle = '#2B2F36';
    ctx.beginPath();
    ctx.arc(bx - 6, by + 0.4, 1.3, 0, 7);
    ctx.arc(bx + 6, by + 0.4, 1.3, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#8FA89A';
    ctx.beginPath();
    ctx.moveTo(bx - 9, by - 13);
    ctx.lineTo(bx + 9, by - 13);
    ctx.lineTo(bx + 7.4, by - 4.6);
    ctx.lineTo(bx - 7.4, by - 4.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#A9C0B3';
    ctx.beginPath();
    ctx.roundRect(bx - 9.6, by - 14.4, 19.2, 2.4, 1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.fillRect(bx - 3, by - 10.4, 6, 1.4);
  }
  /* podium */
  if (!firstShift(state) && !(state.podCd > 0) && state.L.length) {
    ctx.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
    ctx.beginPath();
    ctx.ellipse(layout.pod[0], layout.pod[1] - 6, 7.5, 8, 0, 0, 7);
    ctx.fill();
  }
  spr(
    ctx,
    (window.GameArt || {}).dn_pod2 ? 'dn_pod2' : 'dn_podium',
    layout.pod[0],
    layout.pod[1],
    (window.GameArt || {}).dn_pod2 ? 11 : 10,
  );
};
/* the jukebox plays: notes drift up beside it, one after the other */
const musicNotes = (ctx, x, y, t) => {
  for (let k = 0; k < 3; k++) {
    const age = (t / 3600 + k / 3) % 1,
      nx = x + [-5.8, 5.2, -4.2][k] + Math.sin(age * 7 + k * 2) * 0.8,
      ny = y + 10 - age * 11,
      color = ['#E0343C', '#7A3FC2', '#1F9E8C'][k];
    ctx.globalAlpha = Math.min(1, Math.sin(age * Math.PI) * 1.4);
    [
      ['#fff', 1.3],
      [color, 0.6],
    ].forEach(([paint, line]) => {
      ctx.fillStyle = ctx.strokeStyle = paint;
      ctx.lineWidth = line;
      ctx.beginPath();
      ctx.ellipse(nx, ny, 1.15, 0.85, -0.4, 0, 7);
      ctx.fill();
      if (paint === '#fff') ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(nx + 1, ny);
      ctx.lineTo(nx + 1, ny - 3.8);
      ctx.quadraticCurveTo(nx + 1.5, ny - 2.7, nx + 2.6, ny - 2.3);
      ctx.stroke();
    });
  }
  ctx.globalAlpha = 1;
};
/* the Snack bowls upgrade: a bowl on every table, fuller with every level */
const snackBowl = (ctx, level, x, y) => {
  if (!level) return;
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.25;
  for (let k = 0; k < 2 + level; k++) {
    ctx.fillStyle = k % 2 ? '#F2B84B' : '#FFDB8A';
    ctx.beginPath();
    ctx.arc(x - 1.5 + ((k * 1.25) % 3.4), y - 0.5 - (k % 3) * 0.45, 0.75, 0, 7);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#E5484D';
  ctx.beginPath();
  ctx.moveTo(x - 2.4, y - 0.3);
  ctx.lineTo(x + 2.4, y - 0.3);
  ctx.quadraticCurveTo(x + 2.1, y + 1.7, x, y + 1.7);
  ctx.quadraticCurveTo(x - 2.1, y + 1.7, x - 2.4, y - 0.3);
  ctx.fill();
  ctx.stroke();
};
/* how far the kitchen is with a dish, 0 to 1 */
const dishDone = dish => dish.done ?? (dish.whole ? Math.max(0, Math.min(1, 1 - dish.t / dish.whole)) : 0);
/* an order on the rail: the number of its table, filling up green while the dish cooks */
const orderTicket = (ctx, dish, x, y) => {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(x - 1.8, y, 3.6, 4.6, 0.5);
  ctx.fill();
  const done = dishDone(dish) * 4.6;
  ctx.fillStyle = '#8FE3A6';
  ctx.fillRect(x - 1.8, y + 4.6 - done, 3.6, done);
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.3;
  ctx.stroke();
  if (dish.i == null) return;
  ctx.font = dnF(3.1, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = OL;
  ctx.fillText(String(dish.i + 1), x, y + 2.5);
};
/* dirty dishes a server just brought: they drop into the cart one after the other and sink behind its rim */
const cartOf = new WeakMap();
const platesIntoCart = (ctx, state, x, rim) => {
  const now = performance.now(),
    carried = state.fl.map(server => server.dish || 0),
    cart = cartOf.get(state) || { carried, plates: [] };
  cartOf.set(state, cart);
  carried.forEach((count, k) => {
    const brought = (cart.carried[k] || 0) - count;
    for (let n = 0; n < Math.min(4, brought); n++)
      cart.plates.push({ at: now + n * 110, x: (n - (brought - 1) / 2) * 2.6 });
  });
  cart.carried = carried;
  cart.plates = cart.plates.filter(plate => now < plate.at + 1150);
  cart.plates.forEach(plate => {
    const age = now - plate.at;
    if (age < 0) return;
    const fall = Math.min(1, age / 240),
      sink = Math.max(0, (age - 700) / 450);
    spr(ctx, 'dn_dirty', x + plate.x, rim + 2.2 - 9 * (1 - fall * fall) + sink * 6, 6.6);
  });
};
/* the comfy bench beside the line: one more cushion with every level */
const waitingBench = (ctx, theme, level, x, top) => {
  if (!level) return;
  const cushion = 9.4,
    length = cushion * level;
  ctx.fillStyle = 'rgba(40,20,20,.2)';
  ctx.beginPath();
  ctx.roundRect(x - 3.4, top + 1.4, 8, length + 3.2, 1.6);
  ctx.fill();
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.35;
  ctx.fillStyle = '#A8652B';
  ctx.beginPath();
  ctx.roundRect(x - 3.6, top - 0.8, 7.2, length + 4, 1.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#C98A4B';
  ctx.beginPath();
  ctx.roundRect(x - 3.6, top - 0.8, 1.7, length + 2, 0.8);
  ctx.fill();
  ctx.stroke();
  for (let k = 0; k < level; k++) {
    const y = top + k * cushion;
    ctx.fillStyle = theme.cs || '#E0343C';
    ctx.beginPath();
    ctx.roundRect(x - 1.8, y, 5, cushion - 0.5, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath();
    ctx.roundRect(x - 1.1, y + 0.7, 3.6, 1, 0.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath();
    ctx.arc(x + 0.7, y + cushion / 2, 0.4, 0, 7);
    ctx.fill();
  }
};
/* comfy tables: lace along the front edge, from level 2 on with a ribbon through it */
const tableLace = (ctx, level, x, y) => {
  if (!level) return;
  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.22;
  ctx.beginPath();
  ctx.moveTo(x - 12.3, y - 5.5);
  for (let k = 0; k < 10; k++) ctx.arc(x - 11.07 + k * 2.46, y - 4.9, 1.23, Math.PI, 0, true);
  ctx.lineTo(x + 12.3, y - 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (level > 1) {
    ctx.fillStyle = '#FF6FA8';
    ctx.fillRect(x - 12.2, y - 5.45, 24.4, 0.55);
  }
};
/* where a restaurant's own equipment stands: [place, picture, width]; without a picture it is the one from the shop */
const EQUIPMENT_PLACES = {
  grill: ['side', 'df_griddle', 8],
  soda: ['counter', 'df_soda', 6.4],
  dess: ['wall', 'df_cakes', 10.5],
  blend: ['counter', 'df_mixer', 5.2],
  torch: ['side', '', 10],
  fruit: ['wall', 'df_salad', 11],
  grill2: ['side', 'df_griddle', 8],
  view: ['wall', '', 12],
  catch: ['counter', '', 8],
  brick: ['side', '', 10],
  bread: ['counter', '', 7],
  patio: ['wall', '', 13],
  cart: ['side', 'df_cakes', 8.5],
  velvet: ['wall', '', 12],
  espr: ['counter', '', 10],
};
const drawEquipment = (ctx, state, layout, width, floorTop) => {
  /* a narrow room has no free wall: there both stand on the floor beside the counter */
  const narrow = width < 200,
    free = width * 0.155,
    spots = {
      wall: narrow ? [layout.x1 + free * 0.31, floorTop + 6] : [(width * 0.4 + 4.5) / 2, floorTop - 10],
      counter: [layout.x0 + 16.5, floorTop - 10.6],
      side: narrow ? [layout.x1 + free * 0.76, floorTop + 6] : [layout.x1 + 5.6, floorTop - 10],
    };
  window.dinerEquipment(state).forEach(name => {
    const [place, picture, full] = EQUIPMENT_PLACES[name],
      wide = narrow && place !== 'counter' ? Math.min(full, free * 0.42) : full,
      [x, y] = spots[place];
    if (place !== 'counter') {
      ctx.fillStyle = 'rgba(40,20,30,.2)';
      ctx.beginPath();
      ctx.ellipse(x, y - 0.3, wide * 0.45, 1.1, 0, 0, 7);
      ctx.fill();
    }
    if (picture) return spr(ctx, picture, x, y, wide);
    /* the fish lies on a plate; every other drawing leaves an eighth of its height free below */
    const low = name === 'catch' ? 0.66 : 0.9;
    if (name === 'catch') {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.ellipse(x, y - 1.1, wide * 0.52, 1.3, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    ctx.drawImage(window.dinerEquipmentImage(name), x - wide / 2, y - wide * low - 0.6, wide, wide);
  });
};
/* the Bright sign upgrade: light bulbs round the door, more with every level, glowing in turn */
const signLights = (ctx, level, x, floorTop, t) => {
  if (!level) return;
  const low = floorTop - 15,
    bulbs = 5 + level * 2;
  for (let k = 0; k < bulbs; k++) {
    const along = (k / (bulbs - 1)) * 2 - 1,
      side = 3 * along,
      bx = x + 10 * Math.max(-1, Math.min(1, side)),
      by = Math.abs(side) <= 1 ? 1.9 : 1.9 + ((Math.abs(side) - 1) / 2) * (low - 1.9),
      bright = 0.5 + 0.5 * Math.sin(t / 420 + k * Math.PI);
    ctx.fillStyle = 'rgba(255,222,120,' + (0.18 + 0.3 * bright) + ')';
    ctx.beginPath();
    ctx.arc(bx, by, 1.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = bright > 0.5 ? '#FFF6CF' : '#FFD765';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 0.22;
    ctx.beginPath();
    ctx.arc(bx, by, 0.85, 0, 7);
    ctx.fill();
    ctx.stroke();
  }
};
const SEAT = [
  [-1, 0],
  [1, 0],
  [-1, -10],
  [1, -10],
];
/* the meal gets smaller while they eat: 3 = all of it, 1 = the last bites */
const mealLeft = T => Math.max(1, Math.min(3, Math.ceil((3 * T.t) / tyOf(T.c).eat)));
/* a plate with what is left of the meal, eaten from the side where the guest sits */
const drawMeal = (ctx, T, x, y, w, side) => {
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.6, w * 0.22, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  const eaten = w * [0, 0.55, 0.3, 0][mealLeft(T)];
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - w / 2 + (side < 0 ? eaten : 0), y - w * 1.5, w - eaten, w * 2);
  ctx.clip();
  spr(ctx, 'dn_' + FOOD[T.c.f], x, y + w * 0.12, w * 0.9);
  ctx.restore();
};
const tableAt = (ctx, state, T, i, x, y, t) => {
  const customer = T.c;
  if (
    !T.ctr &&
    state.t > 3 &&
    !(customer && customer.p < 2 && T.st !== 'eat') &&
    T.st !== 'order' &&
    !(T.st === 'free' && state.sel >= 0)
  ) {
    let hn = 0;
    if (customer) for (let k = 0; k < 5; k++) if (customer.p > k + 0.05) hn++;
    const key =
      'T' +
      i +
      T.st +
      (T.cap || 4) +
      T.sc.join(',') +
      (customer ? '|' + customer.id + '.' + hn + '.' + (customer.f || 0) + '.' + customer.n : '') +
      '|' +
      ((state.cfg && state.cfg.r) || 0) +
      '|' +
      DNP.tot +
      (T.st === 'eat' ? '|e' + mealLeft(T) + (Math.floor(performance.now() / 420) % 2) : '');
    let bad = 0;
    drawFromBitmap(ctx, key, -27, -37, 54, 46, x, y, game => {
      window.dinerPictureMissing = 0;
      drawTable(game, state, T, i, 0, 0, t);
      bad = window.dinerPictureMissing;
    });
    if (bad) for (const k of [...letterWidths.keys()]) if (k.startsWith(key + '@')) letterWidths.delete(k);
    return;
  }
  return drawTable(ctx, state, T, i, x, y, t);
};
/* the menu, the fork, or arms folded when it takes too long */
const seatedPose = (T, k) =>
  T.st === 'menu'
    ? 'read'
    : T.st === 'eat'
      ? Math.floor(performance.now() / 420 + k * 0.7) % 2
        ? 'eat'
        : 'sit'
      : T.c.p < 2
        ? 'crossSit'
        : 'sit';
const drawTable = (ctx, state, T, i, x, y, t) => {
  if (T.ctr) return dinerStool(ctx, state, T, i, x, y, t);
  const customer = T.c,
    n = customer ? customer.n : 0,
    ids = customer ? [0, 1, 2, 3].map(k => guestPicture(customer, k, seatedPose(T, k))) : [],
    mad = customer && customer.p < 2 && T.st !== 'eat';
  if (mad) x += Math.sin(t / 45) * 0.35;
  ctx.fillStyle = 'rgba(90,50,10,.20)';
  ctx.beginPath();
  ctx.ellipse(x, y - 0.5, 20, 3.2, 0, 0, 7);
  ctx.fill();
  if (T.st === 'free' && state.sel >= 0 && dinerFits(state, T)) {
    ctx.strokeStyle = 'rgba(255,210,31,' + (0.65 + 0.35 * Math.sin(t / 150)) + ')';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 1.8]);
    ctx.beginPath();
    ctx.ellipse(x, y - 9, 21, 14, 0, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  /* one solid shared table, like the real game: legs go under it, plates and cups sit on it */
  const seat = (k, part) => {
    if (k >= (T.cap || 4)) return;
    const sx = SEAT[k][0],
      rear = k > 1;
    if (k < n) sprE(ctx, ids[k], x + sx * (rear ? 2.4 : 2.8), rear ? y - 9 : y, rear ? 18.5 : 20, sx > 0, part);
    else if (part !== 'up')
      spr(
        ctx,
        'df_chair_' + (T.sc[k] || 'n'),
        x + sx * (rear ? 15.2 : 16.4),
        rear ? y - 9.4 : y + 0.4,
        rear ? 9.4 : 10.4,
        0,
        sx > 0,
      );
  };
  seat(2, 'lo');
  seat(3, 'lo');
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.35;
  ctx.fillStyle = dinerLook(state).tt;
  ctx.beginPath();
  ctx.roundRect(x - 12.5, y - 19.4, 25, 14.6, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  ctx.fillRect(x - 11, y - 18.5, 22, 0.7);
  ctx.fillStyle = 'rgba(120,70,20,.18)';
  ctx.fillRect(x - 11.5, y - 12.9, 23, 0.4);
  seat(2, 'up');
  seat(3, 'up');
  seat(0);
  seat(1);
  ctx.fillStyle = dinerLook(state).tf;
  ctx.beginPath();
  ctx.roundRect(x - 12.5, y - 5.6, 25, 5, [0, 0, 1.6, 1.6]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#A8652B';
  ctx.fillRect(x - 12.3, y - 5.4, 24.6, 1);
  ctx.fillStyle = 'rgba(60,30,5,.16)';
  for (let k = -2; k <= 2; k++) ctx.fillRect(x + k * 4.6 - 0.2, y - 4.2, 0.4, 3.2);
  dinerCloth(ctx, state, x, y);
  tableLace(ctx, bought(state, 'tables'), x, y);
  const fullTable = T.st === 'eat' && n > 2;
  if (!fullTable) snackBowl(ctx, bought(state, 'snack'), x - 5.6, y - 16.4);
  const my = y - 12.4;
  if (T.st === 'dirty') {
    spr(ctx, 'dn_dirty', x - 5.4, my + 2.4, 6.6);
    spr(ctx, 'dn_dirty', x + 5.4, my + 2.4, 6.6);
  }
  if (T.st === 'eat' && n) {
    /* a plate for everybody, the ones at the back first */
    if (n > 2) drawMeal(ctx, T, x - 6.6, my - 2, 5, -1);
    if (n > 3) drawMeal(ctx, T, x + 6.6, my - 2, 5, 1);
    drawMeal(ctx, T, x - 5.6, my + 2.2, 6, -1);
    if (n > 1) drawMeal(ctx, T, x + 5.6, my + 2.2, 6, 1);
  }
  if (T.st === 'check') {
    [
      [-5.4, 0.2],
      [5, -0.2],
      [-4.2, -1.2],
    ].forEach(([dx, dy], k) => {
      ctx.save();
      ctx.translate(x + dx, my + dy);
      ctx.rotate(-0.25 + k * 0.3);
      ctx.fillStyle = '#57B55C';
      ctx.strokeStyle = '#1F6B2B';
      ctx.lineWidth = 0.3;
      ctx.fillRect(-2.4, -1.1, 4.8, 2.2);
      ctx.strokeRect(-2.4, -1.1, 4.8, 2.2);
      ctx.fillStyle = '#BFE8C0';
      ctx.beginPath();
      ctx.arc(0, 0, 0.65, 0, 7);
      ctx.fill();
      ctx.restore();
    });
  }
  if (T.st !== 'order') drawNumberCard(ctx, x, my + 1.2, i + 1);
  if (mad) {
    angryMark(ctx, n > 1 ? x + 9.6 : x - 8.6, n > 2 ? y - 23.4 : n > 1 ? y - 21.4 : y - 24);
  }
  if (customer) {
    heartPlate(ctx, customer.p, t);
    ctx.beginPath();
    ctx.roundRect(x - 7.4, y - 4.5, 14.8, 3.7, 1.85);
    ctx.fill();
    ctx.stroke();
    hearts(ctx, x, y - 2.6, customer.p, 0.84);
    if (T.st === 'order') {
      ctx.save();
      ctx.translate(x, my - 2 - Math.abs(Math.sin(t / 160)) * 1.6);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#FFE14A';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.roundRect(-4, -5, 8, 9, 0.8);
      ctx.fill();
      ctx.stroke();
      ctx.font = dnF(6, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = OL;
      ctx.fillText(String(i + 1), 0, -0.3);
      ctx.restore();
    } else if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') {
      // what they ordered: a little ticket beside the number stand, on the table
      const tx = x + 4.6,
        tyy = my - 1.6;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.roundRect(tx - 3, tyy - 2.9, 6, 5.8, 0.8);
      ctx.fill();
      ctx.stroke();
      spr(ctx, 'dn_' + FOOD[customer.f], tx, tyy, 4.8, 'c');
    }
  }
};
