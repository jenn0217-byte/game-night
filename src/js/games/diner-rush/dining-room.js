/* Diner Rush: the tables, the counter and the room */
/* how many tables, where, how big, and which are 2-seaters */
window.dinerRoomOf = n => (n >= 50 ? (n - 50) >> 1 : Math.floor(n / 10));
window.dinerNumberInRoom = n => (n >= 50 ? 10 + ((n - 50) & 1) : n % 10);
window.dinerLevelNumber = (r, k) => (k < 10 ? r * 10 + k : 50 + r * 2 + (k - 10));
const dnTabN = n => {
  n = n >= 50 ? dinerRoomOf(n) * 10 + 9 : n;
  const r = Math.floor(n / 10),
    k = n % 10;
  if (r === 0) return k < 2 ? 4 : k < 4 ? 5 : k < 6 ? 6 : k < 8 ? 7 : 8;
  return k < 3 ? 6 : k < 6 ? 7 : 8;
};
const dnTS = (S, W) => {
  const n = (S.cfg && S.cfg.tables) || 6;
  if (n <= 6) return 1;
  const sp = (W - 17 - W * (S.cfg && S.cfg.ctr ? 0.42 : 0.375)) / 3;
  return Math.min(0.82, sp / 46);
};
const dnCap = (n, i) =>
  n === 5 ? (i === 4 ? 2 : 4) : n === 6 ? [4, 2, 4, 4, 2, 4][i] : n >= 7 ? [4, 2, 4, 2, 2, 4, 2, 4][i] : 4;
const dnTabs = (S, W, cx, c4, ry) => {
  const n = (S.cfg && S.cfg.tables) || 6;
  if (n === 4)
    return [
      [c4[0], ry[0]],
      [c4[1], ry[0]],
      [c4[0], ry[1]],
      [c4[1], ry[1]],
    ];
  if (n <= 6)
    return [
      [cx[0], ry[0]],
      [cx[1], ry[0]],
      [cx[2], ry[0]],
      [cx[0], ry[1]],
      [cx[1], ry[1]],
      [cx[2], ry[1]],
    ].slice(0, n);
  const a = W * (S.cfg && S.cfg.ctr ? 0.42 : 0.375),
    b = W - 17,
    sp = (b - a) / 3,
    c = [a, a + sp, a + 2 * sp, b],
    o = [
      [c[0], ry[0]],
      [c[1], ry[0]],
      [c[2], ry[0]],
      [c[3], ry[0]],
      [c[0], ry[1]],
      [c[1], ry[1]],
      [c[2], ry[1]],
      [c[3], ry[1]],
    ].slice(0, n);
  if (S.cfg && S.cfg.ctr) dnCtrX(S, W).forEach(x => o.push([x, 50.5]));
  return o;
};
window.dinerBigTables = S => S.tab.filter(T => !T.ctr && (T.cap || 4) >= 3).length;
window.dinerBigTablesFull = S => {
  const n4 = dinerBigTables(S);
  return S.L.filter(g => g.n > 2).length >= Math.max(2, n4);
};
window.dinerSize = (S, cf) => {
  const r = S.rnd,
    tb = S.tab.filter(T => !T.ctr),
    n4 = dinerBigTables(S),
    n2 = tb.length - n4,
    hi = cf.maxN,
    lo = cf.minN;
  let pb = hi <= 2 ? 0 : Math.min(0.5, n2 ? (n4 / (n4 + n2)) * 0.85 : 0.5);
  if (dinerBigTablesFull(S)) pb = 0;
  if (r() < pb) return 3 + Math.floor(r() * (hi - 2));
  return lo <= 1 && r() < 0.35 ? 1 : 2;
};
const dnFits = (S, T) => {
  const g = S.L[S.sel];
  return !g || g.n <= (T.cap || 4);
};
const dnTooBig = (S, T, i, x, y) => {
  T.no = performance.now();
  playEffect('thunk', { vol: 0.34, pitch: 0.75 });
  setTimeout(() => {
    playEffect('thunk', { vol: 0.3, pitch: 0.6 });
  }, 110);
  dnPop(S, T.ctr ? 'SINGLES ONLY' : (T.cap || 4) + ' SEATS', x, T.ctr ? y + 6 : y - 26 * (S._ts || 1), '#FF8A80');
};
const dnTabDraw = (c, S, T, i, x, y, t) => {
  const s = T.ctr ? S._cs || 1 : S._ts || 1;
  if (s === 1) return tableAt(c, S, T, i, x, y, t);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.translate(-x, -y);
  tableAt(c, S, T, i, x, y, t);
  c.restore();
};

/* the counter. Two stools, one diner each, between the line and the tables. Only the last levels have it. */
const dnCS = (S, W) => {
  const ts = dnTS(S, W),
    r = W * 0.42 - 17 * ts - 0.5;
  return Math.max(0.4, Math.min(1, (r - W * 0.2) / 29));
};
const dnCtrX = (S, W) => {
  const ts = dnTS(S, W),
    cs = dnCS(S, W),
    r = W * 0.42 - 17 * ts - 0.5,
    s2 = r - 7 * cs;
  return [s2 - 13 * cs, s2];
};
const dnStool = (c, S, T, i, x, y, t) => {
  const cu = T.c,
    n = cu ? cu.n : 0,
    ty = cu ? tyOf(cu) : null,
    mad = cu && cu.p < 2 && T.st !== 'eat';
  if (mad) x += Math.sin(t / 45) * 0.35;
  const first = S.tab[i - 1] && !S.tab[i - 1].ctr;
  if (T.st === 'free' && S.sel >= 0 && dnFits(S, T)) {
    c.strokeStyle = 'rgba(255,210,31,' + (0.65 + 0.35 * Math.sin(t / 150)) + ')';
    c.lineWidth = 1.1;
    c.setLineDash([3, 1.8]);
    c.beginPath();
    c.ellipse(x, y - 9, 8.5, 13, 0, 0, 7);
    c.stroke();
    c.setLineDash([]);
  }
  if (first) {
    // the bar itself, drawn once under both stools
    const L = x - 7,
      R = x + 20;
    c.fillStyle = 'rgba(60,30,10,.22)';
    c.beginPath();
    c.ellipse(x + 6.5, y - 0.5, 15.5, 2.8, 0, 0, 7);
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = 0.35;
    c.fillStyle = '#F3E7D3';
    c.beginPath();
    c.roundRect(L, y - 19.4, R - L, 9, 2);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillRect(L + 1.5, y - 18.6, R - L - 3, 0.7);
    c.fillStyle = '#7A3E1F';
    c.beginPath();
    c.roundRect(L, y - 10.4, R - L, 7.6, [0, 0, 1.6, 1.6]);
    c.fill();
    c.stroke();
    c.fillStyle = '#E7B84B';
    c.fillRect(L + 0.3, y - 10.2, R - L - 0.6, 0.9);
    c.fillStyle = 'rgba(30,10,0,.25)';
    for (let k = L + 3.5; k < R - 1; k += 3.5) c.fillRect(k - 0.2, y - 8.6, 0.4, 5.2);
  }
  const sx = x - 2.6;
  if (n) sprE(c, 'dn_s' + ty.seat[(cu.sd || 0) % ty.seat.length] + (cu.cols[0] || 'p'), sx, y, 20, false);
  else {
    c.fillStyle = '#5A4A60';
    c.fillRect(sx - 0.4, y - 6.4, 0.8, 6);
    c.fillStyle = '#3A2E40';
    c.beginPath();
    c.ellipse(sx, y - 0.4, 2.6, 0.8, 0, 0, 7);
    c.fill();
    spr(c, 'df_chair_' + (T.sc[0] || 'n'), sx, y - 2.4, 7.8, 0, false);
  }
  const my = y - 14.6,
    px = x + 3.6;
  if (T.st === 'dirty') spr(c, 'dn_dirty', px, my + 1.6, 6);
  if (T.st === 'menu' && n) {
    c.save();
    c.translate(px, my);
    c.rotate(0.15);
    c.fillStyle = '#8A4B2A';
    c.strokeStyle = OL;
    c.lineWidth = 0.35;
    c.beginPath();
    c.roundRect(-2, -2.8, 4, 5.4, 0.6);
    c.fill();
    c.stroke();
    c.fillStyle = '#F4E3C1';
    c.fillRect(-1.2, -1.6, 2.4, 0.5);
    c.fillRect(-1.2, -0.4, 2.4, 0.45);
    c.restore();
  }
  if (T.st === 'check') {
    c.save();
    c.translate(px, my);
    c.rotate(-0.2);
    c.fillStyle = '#57B55C';
    c.strokeStyle = '#1F6B2B';
    c.lineWidth = 0.3;
    c.fillRect(-2.4, -1.1, 4.8, 2.2);
    c.strokeRect(-2.4, -1.1, 4.8, 2.2);
    c.fillStyle = '#BFE8C0';
    c.beginPath();
    c.arc(0, 0, 0.65, 0, 7);
    c.fill();
    c.restore();
  }
  if (T.st !== 'order' && T.st !== 'dirty' && T.st !== 'check' && !(T.st === 'menu' && n))
    numCard(c, px, my + 0.6, i + 1);
  if (mad) {
    const ax = x + 7,
      ay = y - 24;
    c.strokeStyle = '#E5322B';
    c.lineWidth = 0.9;
    c.lineCap = 'round';
    [
      [-1.6, -1.6],
      [1.6, -1.6],
      [-1.6, 1.6],
      [1.6, 1.6],
    ].forEach(([dx, dy]) => {
      c.beginPath();
      c.moveTo(ax + dx * 0.45, ay + dy * 0.45);
      c.quadraticCurveTo(ax + dx * 0.2, ay + dy * 1.1, ax + dx * 1.25, ay + dy * 1.1);
      c.stroke();
    });
  }
  if (cu) {
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.strokeStyle = 'rgba(42,32,53,.5)';
    c.lineWidth = 0.25;
    c.beginPath();
    c.roundRect(x - 6.6, y - 3.2, 13.2, 3.5, 1.75);
    c.fill();
    c.stroke();
    hearts(c, x, y - 1.45, cu.p, 0.72);
    if (T.st === 'order') {
      c.save();
      c.translate(px, my + 1 - Math.abs(Math.sin(t / 160)) * 1.2);
      c.rotate(-0.18);
      c.fillStyle = '#FFE14A';
      c.strokeStyle = OL;
      c.lineWidth = 0.45;
      c.beginPath();
      c.roundRect(-4, -5, 8, 9, 0.8);
      c.fill();
      c.stroke();
      c.font = dnF(6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = OL;
      c.fillText(String(i + 1), 0, -0.3);
      c.restore();
    } else if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') {
      const tyy = my - 7.4;
      c.fillStyle = '#fff';
      c.strokeStyle = OL;
      c.lineWidth = 0.35;
      c.beginPath();
      c.roundRect(px - 3, tyy - 2.9, 6, 5.8, 0.8);
      c.fill();
      c.stroke();
      spr(c, 'dn_' + FOOD[cu.f], px, tyy, 4.8, 'c');
    }
  }
};

/* when each end-card star lands: the moment the counting score passes it */
const dnStarAt = (S, k) => {
  const cf = S.cfg || {},
    th = [cf.goal, cf.g2, cf.expert][k],
    sc = S.score || 1;
  if (!th || sc <= 0) return 340 + k * 220;
  const f = Math.min(1, th / sc);
  return 250 + 650 * (1 - Math.cbrt(1 - f));
};
D.lay = function (S) {
  const G0 = geo(S),
    W = G0.W,
    BG = dinerHasRoomPicture(S),
    K0 = BG ? 33 : 30,
    d = K0 - 30,
    x0 = W * (BG ? 0.325 : 0.31),
    x1 = W * (BG ? 0.695 : 0.7),
    cx = [W * 0.405, W * 0.638, W * 0.871],
    ry = BG ? [66, 97] : [64, 96],
    lx = y => (BG ? W * (0.168 - (0.072 * (y - 33)) / 67) : W * 0.135);
  const c4 = [W * 0.47, W * 0.8];
  return {
    W,
    ox: G0.ox,
    BG,
    x0,
    x1,
    K: K0,
    A1: 41 + d,
    A2: BG ? 71 : 69.5,
    tab: dnTabs(S, W, cx, c4, ry),
    line: (BG ? [97, 44.5] : [96.5, 39]).reduce((a, b) =>
      Array.from({ length: 6 }, (_, k) => {
        const y = a + ((b - a) * k) / 5;
        return [lx(y) + (k % 2 ? 1 : -1) * (W > 180 ? 3.2 : 1.4), y];
      }),
    ),
    clip: [x0 + 7, 21 + d],
    tub: [W * 0.905, 39 + d],
    pass: [
      [x0 + (x1 - x0) * 0.36, 21 + d],
      [x0 + (x1 - x0) * 0.55, 21 + d],
      [x0 + (x1 - x0) * 0.74, 21 + d],
    ],
    home: [x0 + (S.cfg && S.cfg.ctr ? 26 : -5), 41 + d],
    chef: [(x0 + x1) / 2, 13],
    pod: [W * 0.255, 98],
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
const planPath = (S, L, F, tgt) => {
  const fx = F.x,
    fy = F.y * S.H,
    tx = tgt[0],
    R = L.tab
      .map(([x, y], k) =>
        S.tab[k] && S.tab[k].ctr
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
  const A = [L.A1, L.A2, 98.5],
    cx = [...new Set(L.tab.filter((q, k) => !(S.tab[k] && S.tab[k].ctr)).map(q => q[0]))],
    G = [cx[0] - 25].concat(cx.slice(1).map((v, k) => (v + cx[k]) / 2)),
    C = [[tgt]];
  A.forEach(a => {
    C.push([[tx, a], tgt]);
    C.push([[fx, a], [tx, a], tgt]);
  });
  G.forEach(g =>
    A.forEach(ya =>
      A.forEach(yb => {
        if (ya === yb) return;
        C.push([[g, ya], [g, yb], [tx, yb], tgt]);
        C.push([[fx, ya], [g, ya], [g, yb], [tx, yb], tgt]);
      }),
    ),
  );
  const V = C.filter(ok).sort((a, b) => len(a) - len(b));
  return (V[0] || C[0]).map(q => q.slice());
};
const seatAt = (S, i, x, y, pick) => {
  {
    const Lw = D.lay(S),
      dg =
        S._drop && performance.now() - S._drop.t < 400
          ? [S._drop.x, S._drop.y]
          : Lw.line[Math.max(0, Math.min(S.sel, 5))] || [x, y];
    S.tab[i].wi = { x: dg[0], y: dg[1], t: performance.now() };
  }
  const T = S.tab[i],
    c = S.L.splice(S.sel, 1)[0],
    ty = tyOf(c);
  S.sel = -1;
  S.drag = null;
  T.c = c;
  T.st = 'menu';
  T.t = ty.menu + S.rnd() * 1.2;
  love(S, c, 0.6 + (window.dinerHostBonus ? dinerHostBonus(S) : 0), x, y - 22);
  act(S, 'seat', 10, x, y - 30);
  const [arr, m] = pick ? [pick, pick.reduce((q, cl, k) => q + (T.sc[k] === cl ? 1 : 0), 0)] : bestSeats(c.cols, T.sc);
  c.cols = arr;
  T.cm = T.cm || [1, 1, 1, 1];
  let cs = 0;
  for (let k = 0; k < 4; k++) {
    if (k < arr.length && T.sc[k] === arr[k]) {
      T.cm[k] = Math.min(4, (T.cm[k] || 1) + 1);
      cs += T.cm[k] - 1;
    } else T.cm[k] = 1;
  }
  if (m > 0) {
    const b = Math.round(25 * cs * (m === c.n ? 2 : 1) * ((S.cfg && S.cfg.pay) || 1));
    S.score += b;
    dnPop(S, 'COLOR MATCH +' + b, x, y - 38, '#7CFF8A', m === c.n);
    love(S, c, 0.4 * m, x + 4, y - 24);
  }
  arr.forEach((cl, k) => (T.sc[k] = cl));
  playEffect('pop');
};
const heart = (c, hx, hy, on, s) => {
  c.fillStyle = on ? '#F0303C' : '#fff';
  c.strokeStyle = OL;
  c.lineWidth = 0.3;
  c.beginPath();
  c.moveTo(hx, hy + 1.2 * s);
  c.bezierCurveTo(hx - 1.9 * s, hy - 0.1 * s, hx - 1.5 * s, hy - 1.5 * s, hx, hy - 0.55 * s);
  c.bezierCurveTo(hx + 1.5 * s, hy - 1.5 * s, hx + 1.9 * s, hy - 0.1 * s, hx, hy + 1.2 * s);
  c.fill();
  c.stroke();
};

/* tiny bitmap cache for things drawn many times a frame that look the same each time (hearts rows, table numbers) */
const letterWidths = new Map();
document.fonts?.addEventListener?.('loadingdone', () => letterWidths.clear());
const bmDraw = (c, key, ox, oy, w, h, x, y, draw) => {
  const m = c.getTransform(),
    q = Math.max(1, Math.round(Math.hypot(m.a, m.b) * 2) / 2),
    k = key + '@' + q;
  let e = letterWidths.get(k);
  if (!e) {
    e = document.createElement('canvas');
    e.width = Math.ceil(w * q) + 2;
    e.height = Math.ceil(h * q) + 2;
    const g = e.getContext('2d');
    g.setTransform(q, 0, 0, q, 1, 1);
    g.translate(-ox, -oy);
    draw(g);
    if (letterWidths.size > 90) letterWidths.delete(letterWidths.keys().next().value);
    letterWidths.set(k, e);
  }
  c.drawImage(e, x + ox - 1 / q, y + oy - 1 / q, e.width / q, e.height / q);
};
const hearts = (c, x, y, p, s) => {
  s = s || 1;
  let n = 0;
  for (let k = 0; k < 5; k++) if (p > k + 0.05) n++;
  bmDraw(c, 'h' + n + '_' + s, -7.8 * s - 0.4, -1.8 * s - 0.4, 15.6 * s + 0.8, 3.3 * s + 0.8, x, y, g => {
    for (let k = 0; k < 5; k++) heart(g, (k - 2) * 2.7 * s, 0, k < n, s);
  });
};
const numCard = (c, x, y, n) =>
  bmDraw(c, 'n' + n, -4.2, -13, 8.4, 14.5, x, y, g => {
    g.scale(1.55, 1.55);
    numCard0(g, 0, 0, n);
  });
const numCard0 = (c, x, y, n) => {
  c.strokeStyle = '#8E99A3';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - 3.4);
  c.stroke();
  c.fillStyle = '#C9D2D9';
  c.strokeStyle = OL;
  c.lineWidth = 0.3;
  c.beginPath();
  c.ellipse(x, y, 1.7, 0.6, 0, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#fff';
  c.beginPath();
  c.roundRect(x - 2, y - 7.6, 4, 4.4, 0.5);
  c.fill();
  c.stroke();
  c.font = dnF(3.1, 900);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = OL;
  c.fillText(String(n), x, y - 5.3);
};
const room = (c, S, L, t) => {
  const W = L.W,
    K = L.K,
    x0 = L.x0,
    x1 = L.x1;
  const TH = dinerRestaurant(S),
    BG = dinerRoom(c, S, L, W, K, t);
  if (!BG) {
    {
      const paint = c => {
        c.fillStyle = TH.floor || '#EBCB8E';
        c.fillRect(0, 0, W, 100);
        c.strokeStyle = TH.plank || 'rgba(150,100,40,.28)';
        c.lineWidth = 0.3;
        if (TH.pat) dinerPattern(c, TH, W, K);
        else
          for (let y = K - 12, r = 0; y < 100; y += 5.2, r++) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(W, y);
            c.stroke();
            for (let x = (r % 3) * 11 - 8; x < W; x += 33) {
              c.beginPath();
              c.moveTo(x, y);
              c.lineTo(x, y + 5.2);
              c.stroke();
            }
          }
        /* back wall */
        c.fillStyle = TH.wall || '#F6EEDC';
        c.fillRect(0, 0, W, K - 12);
        c.fillStyle = TH.stripe || '#D7262E';
        c.fillRect(0, K - 15.5, W, 2.2);
        c.fillStyle = '#8E1219';
        c.fillRect(0, K - 13.3, W, 1.3);
        c.fillStyle = TH.tint || 'rgba(215,38,46,.10)';
        for (let x = 0; x < W; x += 6) c.fillRect(x, 0, 3, K - 15.5);
        /* door */
        {
          const dx = W * 0.135;
          c.fillStyle = '#7A1218';
          c.strokeStyle = OL;
          c.lineWidth = 0.4;
          c.beginPath();
          c.roundRect(dx - 10, 1.5, 20, K - 13.5, [4, 4, 0, 0]);
          c.fill();
          c.stroke();
          c.fillStyle = '#C8202B';
          c.fillRect(dx - 8.5, 3, 8, K - 15);
          c.fillRect(dx + 0.5, 3, 8, K - 15);
          c.fillStyle = '#BFE6F5';
          c.beginPath();
          c.roundRect(dx - 7.3, 4.2, 5.6, 6.5, 1);
          c.fill();
          c.beginPath();
          c.roundRect(dx + 1.7, 4.2, 5.6, 6.5, 1);
          c.fill();
          c.fillStyle = '#F2C94C';
          c.fillRect(dx - 1.6, 10.5, 0.8, 2.4);
          c.fillRect(dx + 0.8, 10.5, 0.8, 2.4);
        }
        /* floor light */
        {
          let g = c.createLinearGradient(0, K - 12, 0, K + 4);
          g.addColorStop(0, 'rgba(60,25,20,.26)');
          g.addColorStop(1, 'rgba(60,25,20,0)');
          c.fillStyle = g;
          c.fillRect(0, K - 12, W, 16);
          g = c.createRadialGradient(W / 2, (K + 100) / 2, 8, W / 2, (K + 100) / 2, W * 0.55);
          g.addColorStop(0, 'rgba(255,255,255,.26)');
          g.addColorStop(0.6, 'rgba(255,255,255,0)');
          g.addColorStop(1, 'rgba(60,25,20,.13)');
          c.fillStyle = g;
          c.fillRect(0, K - 12, W, 112 - K);
        }
        /* red carpet */
        {
          const dx = W * 0.135;
          c.fillStyle = '#E2B84E';
          c.fillRect(dx - 13, K - 12, 26, 100);
          c.fillStyle = TH.carpet || '#C61F2A';
          c.fillRect(dx - 12, K - 12, 24, 100);
          c.fillStyle = 'rgba(0,0,0,.10)';
          for (let y = K - 12; y < 100; y += 8) c.fillRect(dx - 12, y, 24, 4);
        }
        c.save();
        window.dinerDoorDrawing = 'st';
        try {
          dinerDecor(c, S, L, W, K, 0);
        } finally {
          window.dinerDoorDrawing = 0;
          c.restore();
        }
      };
      const tr = c.getTransform(),
        sc = Math.min(24, Math.hypot(tr.a, tr.b)),
        cw = c.canvas.width,
        chh = c.canvas.height,
        key = [
          W,
          K,
          (S.cfg && S.cfg.r) || 0,
          S.sty || '',
          sc.toFixed(3),
          cw,
          chh,
          tr.e.toFixed(1),
          tr.f.toFixed(1),
        ].join();
      const SM = window.dinerSizes || (window.dinerSizes = new Map());
      window.dinerSizeNow = SM.get(key);
      if (!window.dinerSizeNow) {
        let vh = 100;
        try {
          const iv = tr.inverse();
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
        const o = document.createElement('canvas');
        o.width = Math.ceil(W * sc);
        o.height = Math.ceil(vh * sc);
        const oc = o.getContext('2d');
        oc.scale(o.width / W, o.height / vh);
        paint(oc);
        window.dinerSizeNow = { key, o, vh };
        if (SM.size >= 4) SM.delete(SM.keys().next().value);
        SM.set(key, dinerSizeNow);
      }
      c.drawImage(dinerSizeNow.o, 0, 0, W, dinerSizeNow.vh);
    }
    window.dinerDoorDrawing = 'live';
    try {
      dinerDecor(c, S, L, W, K, t);
    } finally {
      window.dinerDoorDrawing = 0;
    }
    spr(c, 'df_jukebox', W * 0.265, K - 9, 11);
    /* kitchen pass-through window */
    c.fillStyle = '#6B7680';
    c.strokeStyle = OL;
    c.lineWidth = 0.4;
    c.beginPath();
    c.roundRect(x0 + 2, 1.5, x1 - x0 - 4, K - 14, 1.5);
    c.fill();
    c.stroke();
    c.fillStyle = '#B8C2CA';
    c.fillRect(x0 + 3, 2.5, x1 - x0 - 6, K - 16);
    spr(c, 'df_oven', x0 + 12, K - 12.2, 9);
    spr(c, 'df_griddle', x0 + 25, K - 12.4, 11);
    spr(c, 'df_fryer', x1 - 24, K - 12.2, 8);
    spr(c, 'df_fridge', x1 - 10, K - 12.2, 8);
    {
      const cx = L.chef[0] + Math.sin(t / 1100) * 8,
        ci = im(DNP.chef2(t) || DNP.chef());
      if (ci.complete && ci.naturalWidth) {
        const w = 19,
          h = (w * ci.naturalHeight) / ci.naturalWidth,
          vh = h * 0.6;
        c.save();
        c.beginPath();
        c.rect(cx - w / 2, K - 12.5 - vh, w, vh);
        c.clip();
        c.drawImage(ci, cx - w / 2, K - 12.5 - vh * (DNP.chef2(t) ? 1.22 : 1) + Math.sin(t / 300) * 0.25, w, h);
        c.restore();
      }
    }
    /* counter */
    c.fillStyle = 'rgba(60,30,0,.22)';
    c.fillRect(x0 - 1, K + 0.3, x1 - x0 + 3, 2);
    c.fillStyle = TH.cf || '#B51C24';
    c.strokeStyle = OL;
    c.lineWidth = 0.45;
    c.beginPath();
    c.roundRect(x0, K - 8.5, x1 - x0, 8.7, [0, 0, 1.5, 1.5]);
    c.fill();
    c.stroke();
    c.fillStyle = TH.cs || '#E0343C';
    for (let x = x0 + 1.6; x < x1 - 2; x += 4.2) c.fillRect(x, K - 7.4, 2.6, 6.6);
    c.fillStyle = '#FBF4E4';
    c.beginPath();
    c.roundRect(x0 - 1.5, K - 14.5, x1 - x0 + 3, 6.4, 1.4);
    c.fill();
    c.stroke();
    c.fillStyle = '#DCCFB2';
    c.fillRect(x0 - 1, K - 9.5, x1 - x0 + 2, 1);
  }
  if (!(S.drinkCd > 0) && !S.flo.drink) {
    c.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
    c.beginPath();
    c.ellipse(x1 - 6, K - 15, 5.6, 6.4, 0, 0, 7);
    c.fill();
  }
  spr(c, 'df_coffee', x1 - 6.5, K - 10.6, 8.4);
  /* ticket wheel */
  {
    const wx = L.clip[0],
      wy = L.clip[1] - 6,
      n = (S.flo.order || []).length;
    c.strokeStyle = '#8E99A3';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(wx, wy + 6);
    c.lineTo(wx, wy - 4);
    c.stroke();
    c.fillStyle = '#C9D2D9';
    c.strokeStyle = OL;
    c.lineWidth = 0.3;
    c.beginPath();
    c.ellipse(wx, wy + 6, 2.6, 0.8, 0, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = '#3FB86A';
    c.beginPath();
    c.ellipse(wx, wy - 4, 6, 2.3, 0, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = '#2A8C4C';
    c.beginPath();
    c.ellipse(wx, wy - 4, 3, 1.1, 0, 0, 7);
    c.fill();
    const tk = S.kit.length;
    for (let k = 0; k < Math.min(4, tk); k++) {
      const a = k * 1.4 + 0.5,
        tx = wx + Math.cos(a) * 5,
        ty = wy - 3.4 + Math.sin(a) * 1.7;
      c.fillStyle = '#fff';
      c.strokeStyle = OL;
      c.lineWidth = 0.25;
      c.fillRect(tx - 1, ty, 2, 3.2);
      c.strokeRect(tx - 1, ty, 2, 3.2);
    }
    if (n) {
      c.fillStyle = '#FFD21F';
      c.beginPath();
      c.arc(wx + 6, wy - 8, 2, 0, 7);
      c.fill();
      c.stroke();
      c.font = dnF(2.6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = OL;
      c.fillText(String(n), wx + 6, wy - 7.9);
    }
  }
  /* domes with table flags */
  S.pass.forEach((o, j) => {
    if (!o) return;
    const [x, y] = L.pass[j];
    spr(c, 'dn_dome', x, y, 8.4);
    c.strokeStyle = '#8E99A3';
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(x, y - 6);
    c.lineTo(x, y - 11);
    c.stroke();
    c.fillStyle = '#fff';
    c.strokeStyle = OL;
    c.lineWidth = 0.3;
    c.beginPath();
    c.roundRect(x - 0.2, y - 14.6, 4.6, 4.2, 0.4);
    c.fill();
    c.stroke();
    c.font = dnF(3.2, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = OL;
    c.fillText(String(o.i + 1), x + 2.1, y - 12.4);
  });
  /* bus cart */
  {
    const [bx, by] = L.tub;
    c.strokeStyle = OL;
    c.lineWidth = 0.4;
    c.fillStyle = '#55606A';
    c.fillRect(bx - 6.6, by - 5, 1, 5);
    c.fillRect(bx + 5.6, by - 5, 1, 5);
    c.fillStyle = '#2B2F36';
    c.beginPath();
    c.arc(bx - 6, by + 0.4, 1.3, 0, 7);
    c.arc(bx + 6, by + 0.4, 1.3, 0, 7);
    c.fill();
    c.fillStyle = '#8FA89A';
    c.beginPath();
    c.moveTo(bx - 9, by - 13);
    c.lineTo(bx + 9, by - 13);
    c.lineTo(bx + 7.4, by - 4.6);
    c.lineTo(bx - 7.4, by - 4.6);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#A9C0B3';
    c.beginPath();
    c.roundRect(bx - 9.6, by - 14.4, 19.2, 2.4, 1);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.fillRect(bx - 3, by - 10.4, 6, 1.4);
  }
  /* podium */
  if (!(S.podCd > 0) && S.L.length) {
    c.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
    c.beginPath();
    c.ellipse(L.pod[0], L.pod[1] - 6, 7.5, 8, 0, 0, 7);
    c.fill();
  }
  spr(
    c,
    (window.GameArt || {}).dn_pod2 ? 'dn_pod2' : 'dn_podium',
    L.pod[0],
    L.pod[1],
    (window.GameArt || {}).dn_pod2 ? 11 : 10,
  );
};
const SEAT = [
  [-1, 0],
  [1, 0],
  [-1, -10],
  [1, -10],
];
const tableAt = (c, S, T, i, x, y, t) => {
  const cu = T.c;
  // walk in to the table
  if (cu && !T.ctr) {
    if (T._wid !== cu.id) {
      T._wid = cu.id;
      T._wt = S.t > 1 && T.st === 'menu' ? performance.now() : 0;
    }
    const wu = T._wt ? (performance.now() - T._wt) / 700 : 1;
    if (wu < 1) {
      const ty = tyOf(cu),
        fr = Math.floor(performance.now() / 110) % 4,
        ks = [];
      for (let k = 0; k < cu.n; k++) {
        const kk = DNP.mv('dn_w' + ty.stand + (cu.cols[k] || 'p') + fr);
        if (!kk) {
          ks.length = 0;
          break;
        }
        ks.push(kk);
      }
      if (ks.length) {
        tableAt0(c, S, Object.assign({}, T, { c: null, st: 'free' }), i, x, y, t);
        ks.forEach((kk, k) => {
          const sx = SEAT[k][0],
            tx = x + sx * (k > 1 ? 2.4 : 2.8) + (sx > 0 ? 6 : -6),
            ty2 = k > 1 ? y - 9 : y,
            fx = x - 34 - k * 4.4,
            e = wu * wu * (3 - 2 * wu);
          spr(c, kk, fx + (tx - fx) * e, ty2 - Math.abs(Math.sin(wu * Math.PI * 3)) * 0.6, 6.6, 0, false);
        });
        return;
      }
    }
  }
  if (
    !T.ctr &&
    S.t > 3 &&
    !(cu && cu.p < 2 && T.st !== 'eat') &&
    T.st !== 'order' &&
    !(T.st === 'free' && S.sel >= 0)
  ) {
    let hn = 0;
    if (cu) for (let k = 0; k < 5; k++) if (cu.p > k + 0.05) hn++;
    const key =
      'T' +
      i +
      T.st +
      (T.cap || 4) +
      T.sc.join(',') +
      (cu ? '|' + cu.id + '.' + hn + '.' + (cu.f || 0) + '.' + cu.n : '') +
      '|' +
      ((S.cfg && S.cfg.r) || 0) +
      '|' +
      DNP.tot +
      (T.st === 'eat' ? '|e' + (Math.floor(performance.now() / 420) % 2) : '');
    let bad = 0;
    bmDraw(c, key, -27, -37, 54, 46, x, y, g => {
      window.dinerPictureMissing = 0;
      tableAt0(g, S, T, i, 0, 0, t);
      bad = window.dinerPictureMissing;
    });
    if (bad) for (const k of [...letterWidths.keys()]) if (k.startsWith(key + '@')) letterWidths.delete(k);
    return;
  }
  return tableAt0(c, S, T, i, x, y, t);
};
const tableAt0 = (c, S, T, i, x, y, t) => {
  if (T.ctr) return dnStool(c, S, T, i, x, y, t);
  const cu = T.c,
    n = cu ? cu.n : 0,
    ty = cu ? tyOf(cu) : null,
    ids = cu
      ? [0, 1, 2, 3].map(k => {
          const b = ty.seat[(k + (cu.sd || 0)) % ty.seat.length] + (cu.cols[k] || 'p'),
            pk = T.st === 'menu' ? 'r' : T.st === 'eat' && Math.floor(performance.now() / 420 + k) % 2 ? 'e' : null;
          return pk && DNP.mv('dn_' + pk + b) ? pk + b : 's' + b;
        })
      : [],
    mad = cu && cu.p < 2 && T.st !== 'eat';
  if (mad) x += Math.sin(t / 45) * 0.35;
  c.fillStyle = 'rgba(90,50,10,.20)';
  c.beginPath();
  c.ellipse(x, y - 0.5, 20, 3.2, 0, 0, 7);
  c.fill();
  if (T.st === 'free' && S.sel >= 0 && dnFits(S, T)) {
    c.strokeStyle = 'rgba(255,210,31,' + (0.65 + 0.35 * Math.sin(t / 150)) + ')';
    c.lineWidth = 1.1;
    c.setLineDash([3, 1.8]);
    c.beginPath();
    c.ellipse(x, y - 9, 21, 14, 0, 0, 7);
    c.stroke();
    c.setLineDash([]);
  }
  /* one solid shared table, like the real game: legs go under it, plates and cups sit on it */
  const seat = (k, part) => {
    if (k >= (T.cap || 4)) return;
    const sx = SEAT[k][0],
      rear = k > 1;
    if (k < n) sprE(c, 'dn_' + ids[k], x + sx * (rear ? 2.4 : 2.8), rear ? y - 9 : y, rear ? 18.5 : 20, sx > 0, part);
    else if (part !== 'up')
      spr(
        c,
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
  c.strokeStyle = OL;
  c.lineWidth = 0.35;
  c.fillStyle = dinerLook(S).tt;
  c.beginPath();
  c.roundRect(x - 12.5, y - 19.4, 25, 14.6, 2);
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.2)';
  c.fillRect(x - 11, y - 18.5, 22, 0.7);
  c.fillStyle = 'rgba(120,70,20,.18)';
  c.fillRect(x - 11.5, y - 12.9, 23, 0.4);
  seat(2, 'up');
  seat(3, 'up');
  seat(0);
  seat(1);
  c.fillStyle = dinerLook(S).tf;
  c.beginPath();
  c.roundRect(x - 12.5, y - 5.6, 25, 5, [0, 0, 1.6, 1.6]);
  c.fill();
  c.stroke();
  c.fillStyle = '#A8652B';
  c.fillRect(x - 12.3, y - 5.4, 24.6, 1);
  c.fillStyle = 'rgba(60,30,5,.16)';
  for (let k = -2; k <= 2; k++) c.fillRect(x + k * 4.6 - 0.2, y - 4.2, 0.4, 3.2);
  dinerCloth(c, S, x, y);
  const my = y - 12.4;
  if (T.st === 'dirty') {
    spr(c, 'dn_dirty', x - 5.4, my + 2.4, 6.6);
    spr(c, 'dn_dirty', x + 5.4, my + 2.4, 6.6);
  }
  if (T.st === 'menu' && n) {
    const up = ids[0] && ids[0][0] === 'r';
    [-5.6, 5.6].slice(0, Math.min(2, n)).forEach((dx, k) => {
      c.save();
      c.translate(x + dx * (up ? 0.95 : 1), my - 0.2 - (up ? 6.2 : 0));
      c.rotate(up ? (k ? 0.08 : -0.08) : k ? 0.2 : -0.2);
      if (up) c.scale(1.25, 1.25);
      c.fillStyle = '#8A4B2A';
      c.strokeStyle = OL;
      c.lineWidth = 0.35;
      c.beginPath();
      c.roundRect(-2, -2.8, 4, 5.4, 0.6);
      c.fill();
      c.stroke();
      c.fillStyle = '#F4E3C1';
      c.fillRect(-1.2, -1.6, 2.4, 0.5);
      c.fillRect(-1.2, -0.4, 2.4, 0.45);
      c.restore();
    });
  }
  if (T.st === 'check') {
    [
      [-5.4, 0.2],
      [5, -0.2],
      [-4.2, -1.2],
    ].forEach(([dx, dy], k) => {
      c.save();
      c.translate(x + dx, my + dy);
      c.rotate(-0.25 + k * 0.3);
      c.fillStyle = '#57B55C';
      c.strokeStyle = '#1F6B2B';
      c.lineWidth = 0.3;
      c.fillRect(-2.4, -1.1, 4.8, 2.2);
      c.strokeRect(-2.4, -1.1, 4.8, 2.2);
      c.fillStyle = '#BFE8C0';
      c.beginPath();
      c.arc(0, 0, 0.65, 0, 7);
      c.fill();
      c.restore();
    });
  }
  if (T.st !== 'order') numCard(c, x, my + 1.2, i + 1);
  if (mad) {
    const ax = x + 13,
      ay = y - 24 - (n > 2 ? 7 : 0);
    c.strokeStyle = '#E5322B';
    c.lineWidth = 0.9;
    c.lineCap = 'round';
    [
      [-1.6, -1.6],
      [1.6, -1.6],
      [-1.6, 1.6],
      [1.6, 1.6],
    ].forEach(([dx, dy]) => {
      c.beginPath();
      c.moveTo(ax + dx * 0.45, ay + dy * 0.45);
      c.quadraticCurveTo(ax + dx * 0.2, ay + dy * 1.1, ax + dx * 1.25, ay + dy * 1.1);
      c.stroke();
    });
  }
  if (cu) {
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.strokeStyle = 'rgba(42,32,53,.5)';
    c.lineWidth = 0.25;
    c.beginPath();
    c.roundRect(x - 7.4, y - 4.5, 14.8, 3.7, 1.85);
    c.fill();
    c.stroke();
    hearts(c, x, y - 2.6, cu.p, 0.84);
    if (T.st === 'order') {
      c.save();
      c.translate(x, my - 2 - Math.abs(Math.sin(t / 160)) * 1.6);
      c.rotate(-0.18);
      c.fillStyle = '#FFE14A';
      c.strokeStyle = OL;
      c.lineWidth = 0.45;
      c.beginPath();
      c.roundRect(-4, -5, 8, 9, 0.8);
      c.fill();
      c.stroke();
      c.font = dnF(6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = OL;
      c.fillText(String(i + 1), 0, -0.3);
      c.restore();
    } else if (T.st === 'kitchen0' || T.st === 'kitchen' || T.st === 'wait') {
      // what they ordered: a little ticket beside the number stand, on the table
      const tx = x + 4.6,
        tyy = my - 1.6;
      c.fillStyle = '#fff';
      c.strokeStyle = OL;
      c.lineWidth = 0.35;
      c.beginPath();
      c.roundRect(tx - 3, tyy - 2.9, 6, 5.8, 0.8);
      c.fill();
      c.stroke();
      spr(c, 'dn_' + FOOD[cu.f], tx, tyy, 4.8, 'c');
    }
  }
};
