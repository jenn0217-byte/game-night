/* Road Hop */
arcDefine('roadhop', {
  title: 'Road Hop',
  blurb: 'Hop across busy roads. How far can you get?',
  c1: '#4CAF50',
  c2: '#2E7D32',
  icon: arcadeIcon(
    '#4CAF50',
    '<rect x="1" y="13" width="36" height="12" fill="#4A4F5C"/><path d="M4 19h6M14 19h6M24 19h6" stroke="#fff" stroke-width="1.2"/><rect x="22" y="15" width="9" height="6" rx="1.5" fill="#FF3B30"/><circle cx="12" cy="30" r="3.4" fill="#FFD60A"/>',
  ),
});

/* Road Hop: Crossy Road */
(() => {
  const R = ARC.roadhop;
  if (!R) return;
})();
/* Road Hop: Crossy Road, real 3D blocks */
(() => {
  const R = ARC.roadhop;
  if (!R) return;
  /*
   * camera like Crossy Road: turned ~20 degrees, looking down ~55 degrees. world x = across the lane
   * (columns), y = forward (rows), z = up
   */
  const TH = 0.35,
    PH = 0.96,
    cosTurn = Math.cos(TH),
    sinTurn = Math.sin(TH),
    sinTilt = Math.sin(PH),
    CP = Math.cos(PH);
  const inner = 4,
    edge = 13; // playable columns -IN..IN, world drawn -WD..WD
  const colors = {
    grass: ['#AAE861', '#B4EF69'],
    gfront: '#7FB43F',
    road: '#555B67',
    rfront: '#3C414B',
    line: '#E2E5EE',
    water: '#81EAFD',
    wdeep: '#5FD3F0',
    foam: '#F4FDFF',
    rail: '#5A5468',
    sleeper: '#7A5A4A',
    steel: '#B9BCC8',
    leaf: '#A6D42B',
    trunk: '#5B3F45',
    log: '#8E4B44',
    logTop: '#A85C52',
    logEnd: '#C98A6E',
    pad: '#31DA75',
    coin: '#FFD93B',
  };
  const CAR_COLORS = ['#E8473B', '#3DB7E0', '#9BD25B', '#8E5BE0', '#F28A2E', '#F06FA6', '#4F7BE8'];
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.round(((n >> 16) & 255) * f)),
      g = Math.min(255, Math.round(((n >> 8) & 255) * f)),
      b = Math.min(255, Math.round((n & 255) * f));
    return `rgb(${r},${g},${b})`;
  };
  const savedNumber = (k, d) => {
      return +Saved.get(k) || d;
    },
    saveNumber = (k, v) => {
      Saved.set(k, String(v));
    };
  R.how =
    'Tap to hop forward. Swipe left, right or back to hop that way. Dodge the cars, trucks and trains, ride the logs and lily pads across the water, grab stars. Five stars make a bubble that saves you once. Keep moving or the eagle gets you.';
  R.rules = [
    'Farthest hop wins',
    'Tap to hop forward. Swipe left, right or back to hop that way.',
    'Cars and trucks squash you. When the train light flashes, stay off the tracks.',
    'Water is deadly: hop onto logs and lily pads. Don’t ride a log off the edge.',
    'Keep moving forward. Stand still too long, or fall behind, and the eagle grabs you.',
    'Five stars make a bubble. It saves you once from a car, a train or the water.',
    'Your score is how far you get.',
  ];
  R.init = function (state, seed) {
    state.seed = seed || 1;
    state.gr = arcRng((state.seed ^ 0x5bd1e995) >>> 0);
    state.lanes = {};
    state.gen = -8;
    state.px = 0;
    state.pr = 0;
    state.best = 0;
    state.score = 0;
    state.coins = 0;
    state.face = 2;
    state.hop = null;
    state.q = [];
    state.idle = 0;
    state.camY = 0;
    state.camX = 0;
    state.auto = 0;
    state.dead = null;
    state.parts = [];
    state.started = 0;
    state.top = savedNumber('gn-rh-top', 0);
    state.top0 = state.top;
    state.bank = savedNumber('gn-rh-coins', 0);
    for (let r = -8; r <= 24; r++) this.lane(state, r);
  };
  /* level: lanes come in groups like Crossy Road (grass, roads, rivers, railways) */
  R.lane = function (state, r) {
    if (r < -8) {
      if (!state.lanes[r]) {
        const L = { type: 'grass', r, trees: {}, coins: {}, items: [], dir: 1 };
        for (let c = -edge; c <= edge; c++)
          if ((((c * 7 + r * 13) % 5) + 5) % 5 < 4) L.trees[c] = 1 + ((((c * 3 + r * 5) % 3) + 3) % 3);
        state.lanes[r] = L;
      }
      return state.lanes[r];
    }
    while (state.gen <= r) this.genBlock(state);
    return state.lanes[r];
  };
  R.genBlock = function (state) {
    const random = state.gr,
      gen = state.gen;
    let type, n;
    if (gen <= 2) {
      type = 'grass';
      n = 3 - gen;
    } else {
      const prev = state.lanes[gen - 1].type,
        x = random(),
        dif = Math.min(1, gen / 160);
      if (prev !== 'grass' && x < 0.42) {
        type = 'grass';
        n = 1 + (random() < 0.35 ? 1 : 0);
      } else if (x < 0.7) {
        type = 'road';
        n = 1 + Math.floor(random() * (2 + dif * 3));
      } else if (x < 0.88) {
        type = 'river';
        n = 1 + Math.floor(random() * (1.6 + dif * 1.6));
      } else {
        type = 'rail';
        n = 1 + (random() < 0.3 ? 1 : 0);
      }
      if (type === prev) ((type = 'grass'), (n = 1));
    }
    for (let i = 0; i < n; i++) {
      const r = state.gen++;
      state.lanes[r] = this.makeLane(state, r, type, i, n);
    }
  };
  R.makeLane = function (state, r, type, i, n) {
    const random = state.gr,
      dif = Math.min(1, Math.max(0, r) / 180),
      lane = { type, r, trees: {}, coins: {}, items: [], dir: random() < 0.5 ? -1 : 1 };
    if (type === 'grass') {
      for (let c = -edge; c <= edge; c++)
        if (Math.abs(c) > inner && random() < 0.8) lane.trees[c] = 1 + Math.floor(random() * 3);
      if (r < 0) {
        for (let c = -inner; c <= inner; c++)
          if (random() < (r < -1 ? 0.75 : 0.2) && !(r === -1 && Math.abs(c) < 2))
            lane.trees[c] = 1 + Math.floor(random() * 3);
      } else if (r > 2) {
        const prev = state.lanes[r - 1],
          pf = c => !(prev && prev.trees[c]);
        let k = 0;
        for (let c = -inner; c <= inner; c++)
          if (random() < 0.24 && k < 4) {
            lane.trees[c] = random() < 0.22 ? -1 : 1 + Math.floor(random() * 3);
            k++;
          }
        let open = 0;
        for (let c = -inner; c <= inner; c++) if (!lane.trees[c] && pf(c)) open++;
        if (open < 2) for (let c = -inner; c <= inner; c++) if (lane.trees[c] && random() < 0.6) delete lane.trees[c];
      }
      if (r > 2) {
        if (random() < 0.16) {
          const n0 = 3 + Math.floor(random() * 3),
            c0 = -inner + Math.floor(random() * (2 * inner + 2 - n0));
          for (let c = c0; c < c0 + n0; c++) if (!lane.trees[c]) lane.coins[c] = 1;
        } else for (let c = -inner; c <= inner; c++) if (!lane.trees[c] && random() < 0.04) lane.coins[c] = 1;
      }
    }
    if (type === 'road') {
      const ez = r < 30 ? 0.55 + (0.45 * Math.max(0, r)) / 30 : 1;
      lane.sp = (1.6 + random() * 2.2 + dif * 2.6) * ez * lane.dir;
      const big = random() < 0.35;
      let x = -edge - 2;
      while (x < edge + 2) {
        const k = big && random() < 0.6 ? 'truck' : random() < 0.18 ? 'taxi' : 'car',
          len = k === 'truck' ? 2.7 : 1.35;
        lane.items.push({ k, x: x + len / 2, len, col: CAR_COLORS[Math.floor(random() * CAR_COLORS.length)] });
        x += len + 2.2 + (r < 30 ? 1.6 : 0) + random() * (5.5 - dif * 2.5);
      }
      lane.span = x + edge + 2;
      for (let c = -inner; c <= inner; c++) if (random() < 0.03) lane.coins[c] = 1;
      lane.edge = i === 0 ? 'bot' : '';
      lane.top = i === n - 1;
    }
    if (type === 'river') {
      const pads = n === 1 && random() < 0.38;
      lane.pads = pads;
      if (i === 0) state.foamX = [-6 + random() * 12, -6 + random() * 12];
      lane.foam = state.foamX;
      if (pads) {
        for (let c = -inner; c <= inner; c++) if (random() < 0.42) lane.items.push({ k: 'pad', x: c, len: 0.8 });
        if (lane.items.length < 2) {
          lane.items.push({ k: 'pad', x: -1, len: 0.8 }, { k: 'pad', x: 2, len: 0.8 });
        }
        lane.sp = 0;
      } else {
        lane.sp = (0.9 + random() * 1.1 + dif * 1.2) * lane.dir;
        let x = -edge - 2;
        while (x < edge + 2) {
          const len = 2 + Math.floor(random() * 3);
          lane.items.push({ k: 'log', x: x + len / 2, len });
          x += len + 1.3 + random() * 2.2;
        }
        lane.span = x + edge + 2;
      }
    }
    if (type === 'rail') {
      lane.next = 2 + random() * 5;
      lane.gap = [3.5, 8];
      lane.tdir = lane.dir;
      lane.train = null;
      lane.sig = inner + 1 + (random() < 0.5 ? 0 : -2 * inner - 2);
    }
    return lane;
  };
  /* projection */
  let unit = 11,
    OX = 50,
    OY = 120;
  const project = (state, x, y, z) => {
    const X = x - state.camX,
      Y = y - state.camY;
    return [
      OX + (X * cosTurn - Y * sinTurn) * unit,
      OY - ((X * sinTurn + Y * cosTurn) * sinTilt + z * CP * 1.25) * unit,
    ];
  };
  function quad(ctx, a, b, d, e, col) {
    if (
      bounds &&
      (Math.max(a[0], b[0], d[0], e[0]) < bounds[0] ||
        Math.min(a[0], b[0], d[0], e[0]) > bounds[1] ||
        Math.max(a[1], b[1], d[1], e[1]) < bounds[2] ||
        Math.min(a[1], b[1], d[1], e[1]) > bounds[3])
    )
      return; // nothing of it on the screen
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.lineTo(e[0], e[1]);
    ctx.closePath();
    ctx.fill();
  }
  /* a block: x0..x1 across, y0..y1 forward, z0..z1 up. Shows its top, front (-y) and left (-x) faces */
  let bounds = null,
    screen = null; // how the game's units lie on the real pixels
  const roadHopVisible = (ctx, height) => {
    bounds = null;

    try {
      const transform = ctx.getTransform(),
        width = ctx.canvas.width,
        height = ctx.canvas.height;
      if (transform.b || transform.c || !(transform.a > 0 && Math.abs(transform.d - transform.a) < 0.01)) return;
      screen = { scale: transform.a, left: transform.e, top: transform.f };
      bounds = [
        -transform.e / transform.a - 1,
        (width - transform.e) / transform.a + 1,
        -transform.f / transform.d - 1,
        (height - transform.f) / transform.d + 1,
      ];
    } catch (error) {
      report(error);
    }
  };
  const roadHopDrawOut = (state, x0, y0, z0, x1, y1, z1) => {
    const X0 = (x0 - state.camX) * unit,
      X1 = (x1 - state.camX) * unit,
      Y0 = (y0 - state.camY) * unit,
      Y1 = (y1 - state.camY) * unit,
      a = X0 * cosTurn,
      b = X1 * cosTurn,
      d = Y0 * sinTurn,
      e = Y1 * sinTurn;
    if (OX + Math.max(a, b) - Math.min(d, e) < bounds[0] || OX + Math.min(a, b) - Math.max(d, e) > bounds[1])
      return true;
    const f = X0 * sinTurn,
      g = X1 * sinTurn,
      h = Y0 * cosTurn,
      i = Y1 * cosTurn,
      q = CP * 1.25 * unit,
      u = z0 * q,
      v = z1 * q;
    return (
      OY - (Math.min(f, g) + Math.min(h, i)) * sinTilt - Math.min(u, v) < bounds[2] ||
      OY - (Math.max(f, g) + Math.max(h, i)) * sinTilt - Math.max(u, v) > bounds[3]
    );
  };
  function box(c, state, x0, y0, z0, x1, y1, z1, col, top, fr, lf) {
    if (bounds && roadHopDrawOut(state, x0, y0, z0, x1, y1, z1)) return;
    const p = (x, y, z) => project(state, x, y, z);
    quad(c, p(x0, y0, z0), p(x0, y1, z0), p(x0, y1, z1), p(x0, y0, z1), lf || shade(col, 0.66));
    quad(c, p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), fr || shade(col, 0.84));
    quad(c, p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), top || col);
  }
  function shadow(ctx, state, x0, y0, x1, y1, h, z) {
    const o = h * 0.45;
    if (bounds && roadHopDrawOut(state, x0, y0, z || 0, x1 + o, y1 + o, z || 0)) return;
    const p = (x, y) => project(state, x, y, z || 0);
    ctx.fillStyle = 'rgba(20,40,0,.22)';
    ctx.beginPath();
    const a = p(x0 + 0.05, y0),
      b = p(x1, y0),
      d = p(x1 + o, y0 + o * 0.25),
      e = p(x1 + o, y1 + o * 0.25),
      f = p(x0 + o, y1 + o * 0.25),
      g = p(x0 + 0.05, y1);
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.lineTo(e[0], e[1]);
    ctx.lineTo(f[0], f[1]);
    ctx.lineTo(g[0], g[1]);
    ctx.closePath();
    ctx.fill();
  }
  const laneHeight = { grass: 0.1, road: 0, rail: 0.03, river: -0.05 };
  /* models */
  /* Road Hop: four places that change every 25 hops, own trees in each, star shield, best and rival lines on the road */
  const ROAD_WORLDS = [
    {
      n: 'Meadow',
      g: ['#A3DF66', '#ADE771'],
      gf: '#74AB3D',
      road: '#5A606E',
      rf: '#404551',
      ln: '#EEF1F7',
      w: '#7FE3F7',
      wd: '#58CBEA',
      fl: ['#FF8FC0', '#FFFFFF', '#FFD25E'],
    },
    {
      n: 'Beach',
      g: ['#FCE6AE', '#FFEDBF'],
      gf: '#D8B36B',
      road: '#8A7F88',
      rf: '#665D66',
      ln: '#FFF6E4',
      w: '#4FD0E8',
      wd: '#2FAFCF',
      fl: ['#FF9E80', '#FFFFFF', '#F2A9C4'],
    },
    {
      n: 'Blossom park',
      g: ['#93DDA6', '#9FE6B1'],
      gf: '#5CA973',
      road: '#6C6780',
      rf: '#4F4A63',
      ln: '#FFE6F1',
      w: '#8CCBFF',
      wd: '#66A9EA',
      fl: ['#FF9CC8', '#FFD3E6', '#FFFFFF'],
    },
    {
      n: 'Night city',
      g: ['#5A66B2', '#636FBE'],
      gf: '#3C4688',
      road: '#34365C',
      rf: '#24264A',
      ln: '#B9C2FF',
      w: '#4B7DE6',
      wd: '#335CBE',
      fl: ['#A7B4FF', '#FF9CD2', '#8DE3FF'],
    },
  ];
  const bi80 = r => Math.floor(Math.max(0, r) / 25) % 4,
    roadHash = (a, row) => {
      const v = Math.sin(a * 127.1 + row * 311.7 + 3.1) * 43758.5453;
      return v - Math.floor(v);
    };
  /*
   * The view never turns, so a kind of tree looks the same everywhere: it is painted once and then
   * stamped. Five heights per kind.
   */
  const treePictures = new Map(),
    TREE_KINDS = [0.12, 0.15, 0.3, 0.34, 0.55, 0.62, 0.7, 0.8];
  function tree(ctx, state, x, y, h) {
    if (!bounds) return paintTree(ctx, state, x, y, h);
    const [px, py] = project(state, x, y + 0.5, laneHeight.grass),
      side = 1.4 * unit,
      up = 3 * unit,
      down = 1.1 * unit;
    if (px + side < bounds[0] || px - side > bounds[1] || py + down < bounds[2] || py - up > bounds[3]) return;
    const { scale, left, top } = screen,
      height = Math.round(h * 4) / 4,
      kind = TREE_KINDS.filter(k => roadHash(x, y) >= k).length,
      key = [bi80(y), kind, height, y < 0, scale].join();
    let picture = treePictures.get(key);
    if (!picture) {
      if (treePictures.size > 60) treePictures.clear();
      picture = document.createElement('canvas');
      picture.width = Math.ceil(2 * side * scale);
      picture.height = Math.ceil((up + down) * scale);
      const brush = picture.getContext('2d'),
        whole = bounds;
      brush.setTransform(scale, 0, 0, scale, (side - px) * scale, (up - py) * scale);
      bounds = null; // nothing is left out while the picture is made
      paintTree(brush, state, x, y, height);
      bounds = whole;
      treePictures.set(key, picture);
    }
    // on whole pixels, so it stays sharp
    ctx.drawImage(
      picture,
      (Math.round((px - side) * scale + left) - left) / scale,
      (Math.round((py - up) * scale + top) - top) / scale,
      picture.width / scale,
      picture.height / scale,
    );
  }
  function paintTree(ctx, state, x, y, h) {
    const grass = laneHeight.grass,
      blockY = bi80(y),
      height = roadHash(x, y),
      lo = y < 0 ? 0.55 : 1,
      T = (w, z0, z1, col, f = 1) =>
        box(
          ctx,
          state,
          x - w,
          y + 0.5 - w,
          grass + z0,
          x + w,
          y + 0.5 + w,
          grass + z1,
          shade(col, f),
          shade(col, f * 1.2),
          shade(col, f * 0.9),
          shade(col, f * 0.66),
        );
    if (blockY === 1 && y >= 0) {
      if (height < 0.3) {
        // parasol
        box(ctx, state, x - 0.04, y + 0.46, grass, x + 0.04, y + 0.54, grass + 0.85, '#F4F4F4');
        const a = height < 0.15 ? '#FF6FA8' : '#3DB7E0';
        T(0.42, 0.75, 0.86, a);
        T(0.27, 0.86, 0.96, '#FFFFFF');
        T(0.13, 0.96, 1.05, a);
        return;
      }
      // palm
      const k = 0.22 + h * 0.24;
      for (let i = 0; i < 3; i++)
        box(
          ctx,
          state,
          x - 0.1 + i * 0.05,
          y + 0.42,
          grass + i * k,
          x + 0.08 + i * 0.05,
          y + 0.6,
          grass + (i + 1) * k,
          i % 2 ? '#B98452' : '#A87343',
        );
      const t = grass + 3 * k,
        legX = x + 0.1,
        L = '#4FC26B',
        D = '#37A657';
      box(ctx, state, legX - 0.62, y + 0.4, t - 0.1, legX - 0.2, y + 0.62, t + 0.03, D);
      box(ctx, state, legX + 0.2, y + 0.4, t - 0.1, legX + 0.62, y + 0.62, t + 0.03, D);
      box(ctx, state, legX - 0.12, y + 0.72, t - 0.06, legX + 0.12, y + 1.06, t + 0.05, D);
      box(ctx, state, legX - 0.3, y + 0.32, t, legX + 0.3, y + 0.72, t + 0.14, L, '#6BD884');
      box(ctx, state, legX - 0.12, y + 0.02, t - 0.1, legX + 0.12, y + 0.34, t + 0.05, L);
      box(ctx, state, legX - 0.12, y + 0.24, t - 0.14, legX, y + 0.34, t - 0.02, '#8A5A33');
      return;
    }
    if (blockY === 3 && y >= 0 && height < 0.34) {
      // street lamp
      box(ctx, state, x - 0.07, y + 0.43, grass, x + 0.07, y + 0.57, grass + 1.35, '#2B2E55');
      const p = project(state, x, y + 0.5, grass + 1.5),
        gradient = ctx.createRadialGradient(p[0], p[1], 0.5, p[0], p[1], unit * 0.95);
      gradient.addColorStop(0, 'rgba(255,236,170,.6)');
      gradient.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(p[0] - unit, p[1] - unit, 2 * unit, 2 * unit);
      T(0.17, 1.35, 1.65, '#FFF0B8');
      T(0.21, 1.65, 1.72, '#2B2E55');
      return;
    }
    box(ctx, state, x - 0.11, y + 0.39, grass, x + 0.11, y + 0.61, grass + 0.4, blockY === 3 ? '#3B2F5E' : '#7A5240');
    const top = blockY === 2 ? 0.78 + h * 0.12 : 0.4 + (0.45 + h * 0.32) * lo;
    if (blockY === 0 && height > 0.62) {
      // pine
      const a = '#3FAE62';
      T(0.4, 0.32, 0.32 + (top - 0.3) * 0.45, a);
      T(0.3, 0.32 + (top - 0.3) * 0.45, 0.32 + (top - 0.3) * 0.85, a, 1.07);
      T(0.18, 0.32 + (top - 0.3) * 0.85, 0.32 + (top - 0.3) * 1.25, a, 1.14);
      return;
    }
    const color =
      blockY === 0
        ? height < 0.3
          ? '#8FD14A'
          : '#6CC04E'
        : blockY === 2
          ? height < 0.55
            ? '#FF9CC8'
            : height < 0.8
              ? '#FFB9D8'
              : '#F57FB2'
          : blockY === 3
            ? height < 0.7
              ? '#3F8C9E'
              : '#5A57B8'
            : '#6CC04E';
    if (blockY === 2) {
      T(0.3, 0.34, 0.52, color, 0.94);
      T(0.43, 0.5, top - 0.06, color);
      T(0.32, top - 0.06, top + 0.12, color, 1.05);
      T(0.17, top + 0.12, top + 0.22, color, 1.1);
    } else {
      T(0.38, 0.34, top, color);
      T(0.26, top, top + 0.24 * lo, color, 1.09);
    }
    if (blockY === 0 && height < 0.12 && y >= 0)
      for (const [dx, dz] of [
        [-0.2, 0.62],
        [0.12, 0.8],
        [0.2, 0.52],
      ])
        box(ctx, state, x + dx - 0.05, y + 0.12, grass + dz, x + dx + 0.05, y + 0.15, grass + dz + 0.1, '#F0483E');
  }
  function coin(ctx, state, x, y, t) {
    // a star, five make a bubble
    const p = project(state, x, y + 0.5, 0.5 + Math.sin(t / 260 + x) * 0.06),
      q = project(state, x, y + 0.5, 0.12),
      r = 3.6,
      im = window.arcadePicture && arcadePicture('wk_gstar');
    ctx.fillStyle = 'rgba(20,30,20,.22)';
    ctx.beginPath();
    ctx.ellipse(q[0], q[1], r * 0.62, r * 0.26, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.rotate(Math.sin(t / 420 + x) * 0.16);
    if (im) ctx.drawImage(im, -r, -r, r * 2, r * 1.92);
    else {
      ctx.fillStyle = '#FFD25E';
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const z = j % 2 ? r * 0.46 : r * 0.92,
          b = -Math.PI / 2 + (j * Math.PI) / 5;
        ctx.lineTo(Math.cos(b) * z, Math.sin(b) * z);
      }
      ctx.fill();
    }
    ctx.restore();
  }
  /* words and lines painted flat on the ground of a row */
  function drawRowMark(ctx, state, r, txt, col) {
    const z = laneHeight[R.lane(state, r).type] + 0.02;
    ctx.globalAlpha = 0.9;
    for (let x = -edge; x < edge; x += 0.8)
      quad(
        ctx,
        project(state, x, r + 0.02, z),
        project(state, x + 0.4, r + 0.02, z),
        project(state, x + 0.4, r + 0.13, z),
        project(state, x, r + 0.13, z),
        col,
      );
    ctx.globalAlpha = 1;
  }
  function drawRowSign(ctx, state, r, txt, col) {
    const z = laneHeight[R.lane(state, r).type] + 0.02,
      p = project(state, state.camX + ((r + 0.5 - state.camY) * sinTurn) / cosTurn, r + 0.5, z);
    ctx.save();
    ctx.transform(cosTurn, -sinTurn * sinTilt, sinTurn, cosTurn * sinTilt, p[0], p[1]);
    const f = unit * 0.42;
    ctx.font = golfFont(f, 800);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(txt).width + f * 1.1;
    ctx.fillStyle = col;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-textWidth / 2, -f * 0.74, textWidth, f * 1.48, f * 0.74);
    else ctx.rect(-textWidth / 2, -f * 0.74, textWidth, f * 1.48);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(txt, 0, f * 0.04);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  const rowMarks = state => {
    if (state.mk) return state.mk;
    const M = (state.mk = {});
    if (state.top0 > 3) M[state.top0] = ['Your best ' + state.top0, '#F2559A'];
    attempt(() => {
      const game = games.find(game => game.id === ARS.gid),
        opponent = other(me),
        q = game && game.res && game.res[opponent];
      if (q && q.score > 3) {
        const n = String(nameOf(opponent) || 'Them')
          .replace(/^Bot /, '')
          .slice(0, 12);
        M[q.score] = [n + ' ' + q.score, '#3D7BFF'];
      }
    });
    return M;
  };
  const announce = (state, word, note, opt) => arcSign(state, word, note, { rank: 1, y: 0.3, ...opt }),
    bit80 = (state, n, x, y, z, cols, v) => {
      for (let i = 0; i < n; i++)
        state.parts.push({
          x,
          y,
          z,
          vx: (Math.random() - 0.5) * v,
          vy: (Math.random() - 0.5) * v,
          vz: 1.2 + Math.random() * v * 0.7,
          t: state.t,
          c: cols[i % cols.length],
        });
    };
  /* back to the last grass you stood on, with a moment of safety */
  const popBubble = state => {
    const g = state.lg || [0, 0];
    state.shield = 0;
    state.safe = state.t + 1.6;
    state.q = [];
    state.hop = null;
    state.ride = null;
    bit80(state, 16, state.px, state.pr + 0.5, 0.4, ['#BDEBFF', '#fff', '#FF9CC8'], 4);
    state.px = g[0];
    state.pr = g[1];
    state.idle = 0;
    state.face = 2;
    state.cb = Math.min(state.camY, state.pr);
    announce(state, 'Saved!', 'The bubble popped', { rank: 2 });
    playEffect('pop', { pitch: 0.8 });
    navigator.vibrate?.(30);
  };
  function drawBubble(ctx, state, x, y, z, t) {
    const p = project(state, x, y + 0.42, z + 1.12),
      r = unit * 1.02 + Math.sin(t / 220) * 0.25,
      shield = state.shield || Math.floor(t / 110) % 2;
    if (!shield) return;
    const gradient = ctx.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.35, r * 0.1, p[0], p[1], r);
    gradient.addColorStop(0, 'rgba(255,255,255,.05)');
    gradient.addColorStop(0.75, 'rgba(150,220,255,.14)');
    gradient.addColorStop(1, 'rgba(120,200,255,.55)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(p[0], p[1], r * 0.78, 3.5, 4.2);
    ctx.stroke();
  }
  R.hud = state => (state.shield ? 'bubble on' : `best ${Math.max(state.top || 0, state.score)}`);
  function drawRoadHud(ctx, state, t) {
    const height = state.H,
      im = window.arcadePicture && arcadePicture('wk_gstar');
    /* five stars fill, then the bubble */
    const w = state.shield ? 56 : 41,
      x0 = 50 - w / 2,
      y0 = 17.5;
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x0, y0, w, 8.4, 4.2);
    else ctx.rect(x0, y0, w, 8.4);
    ctx.fill();
    if (state.shield) {
      ctx.font = golfFont(4.3, 800);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2A6FB0';
      ctx.fillText('Bubble saves you once', 50, y0 + 4.4);
    } else
      for (let i = 0; i < 5; i++) {
        const on = i < state.coins % 5,
          x = x0 + 6 + i * 7.25,
          r = on && state.t - (state.gt || -9) < 0.3 && i === (state.coins % 5) - 1 ? 4.2 : 3.1;
        if (!on) {
          ctx.fillStyle = '#F7D9E6';
          ctx.strokeStyle = '#E58FB4';
          ctx.lineWidth = 0.4;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          for (let j = 0; j < 10; j++) {
            const z = j % 2 ? 1.45 : 2.9,
              a = -Math.PI / 2 + (j * Math.PI) / 5;
            ctx.lineTo(x + Math.cos(a) * z, y0 + 4.3 + Math.sin(a) * z);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (im) ctx.drawImage(im, x - r, y0 + 4.2 - r, r * 2, r * 1.92);
        else {
          ctx.fillStyle = '#FFD25E';
          ctx.beginPath();
          ctx.arc(x, y0 + 4.2, r * 0.8, 0, 7);
          ctx.fill();
        }
      }
    if (!state.started && !state.dead) {
      const T = (s, y, z, col) => {
        ctx.font = golfFont(z, 800);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = z * 0.24;
        ctx.strokeStyle = '#2A2D3A';
        ctx.strokeText(s, 50, y);
        ctx.fillStyle = col;
        ctx.fillText(s, 50, y);
      };
      T('Road Hop', height * 0.27, 17, '#fff');
      const b = Math.sin(t / 300) * 0.6;
      T(handWords('Tap to hop', 'Press ↑ to hop'), height * 0.82 + b, 7, '#fff');
      T(
        handWords('Swipe to go left, right or back', '← → ↓ go left, right or back'),
        height * 0.82 + 8 + b,
        4.4,
        '#fff',
      );
    }
  }
  /*
   * Cars, vans, buses and trucks. The look comes from the car's own colour and length, never from the level's random
   * numbers, so both players still get exactly the same road.
   */
  const looks = car =>
    car.look ||
    (car.look = (n =>
      car.k === 'truck'
        ? ['truck', 'bus', 'truck', 'icecream'][n % 4]
        : car.k === 'taxi'
          ? 'taxi'
          : ['car', 'car', 'police', 'pickup', 'car', 'open'][n % 6])(
      CAR_COLORS.indexOf(car.col) + Math.round(car.x * 10) + 200,
    ));
  function car(ctx, state, car, row, dir) {
    const look = looks(car),
      x0 = car.x - car.len / 2,
      x1 = car.x + car.len / 2,
      y0 = row + 0.14,
      y1 = row + 0.86,
      z = 0.12,
      glass = '#5B7A99',
      /* from the nose of the car (0) to its tail (1), whichever way it drives */
      along = (a, b) => {
        const p = dir > 0 ? x1 - a * car.len : x0 + a * car.len,
          q = dir > 0 ? x1 - b * car.len : x0 + b * car.len;
        return [Math.min(p, q), Math.max(p, q)];
      },
      part = (a, b, ya, yb, za, zb, ...cols) => {
        const [p, q] = along(a, b);
        box(ctx, state, p, ya, z + za, q, yb, z + zb, ...cols);
      },
      /* flat on the side we can see */
      side = (a, b, za, zb, col) => part(a, b, y0 - 0.012, y0, za, zb, col, col, col, col);
    const w = 0.13 / car.len;
    for (const at of car.k === 'truck' ? [0.14, 0.62, 0.86] : [0.2, 0.78])
      for (const wy of [y1 - 0.18, y0 - 0.05]) {
        part(at - w, at + w, wy, wy + 0.22, -0.12, 0.15, '#2A2A30');
        if (wy < y0) part(at - w * 0.45, at + w * 0.45, wy - 0.01, wy, -0.05, 0.08, '#C9CEDA', '#C9CEDA', '#C9CEDA');
      }
    if (look === 'bus') {
      part(0, 1, y0, y1, 0, 0.98, car.col, shade(car.col, 1.12));
      side(0.03, 0.97, 0.5, 0.82, '#CFF1FF');
      for (const a of [0.2, 0.38, 0.56, 0.74]) side(a, a + 0.03, 0.48, 0.84, shade(car.col, 0.84));
      side(0, 1, 0.2, 0.28, '#FFFFFF');
      part(0.12, 0.88, y0 + 0.16, y1 - 0.16, 0.98, 1.05, '#FFFFFF', '#FFFFFF', '#E3E6EE', '#CDD2DC');
    } else if (car.k === 'truck') {
      const ice = look === 'icecream',
        body = ice ? '#FFF3E0' : '#F6F7FA';
      part(0.33, 1, y0, y1, 0, 0.98, body, body, shade(body, 0.9), shade(body, 0.78));
      if (ice) {
        side(0.44, 0.88, 0.42, 0.72, '#8ED8F0');
        for (let i = 0; i < 6; i++)
          part(0.42 + i * 0.08, 0.5 + i * 0.08, y0 - 0.1, y0, 0.72, 0.82, i % 2 ? '#FFFFFF' : '#FF7DB0');
        part(0.6, 0.72, y0 + 0.26, y1 - 0.26, 0.98, 1.2, '#E8A95B');
        part(0.57, 0.75, y0 + 0.22, y1 - 0.22, 1.2, 1.42, '#FF9CC8');
      } else {
        side(0.36, 0.97, 0.18, 0.34, car.col);
        side(0.36, 0.97, 0.4, 0.46, car.col);
      }
      part(0, 0.3, y0, y1, 0, 0.62, car.col);
      part(0.03, 0.28, y0 + 0.07, y1 - 0.07, 0.62, 0.74, shade(car.col, 1.12));
      side(0.05, 0.22, 0.32, 0.56, glass);
    } else {
      const col = look === 'taxi' ? '#F7D14C' : look === 'police' ? '#FFFFFF' : car.col;
      part(0, 1, y0, y1, 0, 0.42, col);
      side(0, 1, 0, 0.09, shade(col, 0.62));
      if (look === 'police') side(0.3, 0.72, 0.09, 0.42, '#3F5FD0');
      if (look === 'open') {
        part(0.36, 0.86, y0 + 0.1, y1 - 0.1, 0.42, 0.44, '#7A4B3A');
        part(0.32, 0.36, y0 + 0.08, y1 - 0.08, 0.42, 0.68, '#CFF1FF');
        for (const a of [0.52, 0.76]) part(a, a + 0.07, y0 + 0.16, y1 - 0.16, 0.42, 0.62, '#FFE9D2');
      } else {
        const [ca, cb] = look === 'pickup' ? [0.24, 0.56] : [0.27, 0.86],
          top = look === 'police' ? '#FFFFFF' : shade(col, 1.1);
        part(ca, cb, y0 + 0.08, y1 - 0.08, 0.42, 0.76, glass, top, glass, shade(glass, 0.8));
        part((ca + cb) / 2 - 0.02, (ca + cb) / 2 + 0.03, y0 + 0.07, y0 + 0.08, 0.42, 0.76, col);
        part(ca + 0.02, cb - 0.02, y0 + 0.1, y1 - 0.1, 0.76, 0.8, top);
        if (look === 'pickup') part(0.62, 0.96, y0 + 0.1, y1 - 0.1, 0.42, 0.43, '#4A4550');
      }
      if (look === 'taxi') part(0.48, 0.66, row + 0.38, row + 0.62, 0.8, 0.92, '#2B2B2B');
      if (look === 'police') {
        const on = Math.floor(performance.now() / 160) % 2;
        part(0.5, 0.62, y0 + 0.14, row + 0.5, 0.8, 0.92, on ? '#FF5A6E' : '#8E2A3A');
        part(0.5, 0.62, row + 0.5, y1 - 0.14, 0.8, 0.92, on ? '#2D4DA8' : '#6FA0FF');
      }
    }
    /* lights, front and back */
    for (const ly of [y0 + 0.04, y1 - 0.2]) {
      part(-0.012, 0.02, ly, ly + 0.16, 0.2, 0.32, '#FFF6B0', '#FFF6B0', '#FFF6B0', '#FFF6B0');
      part(0.985, 1.01, ly, ly + 0.16, 0.2, 0.32, '#E8384A', '#E8384A', '#E8384A', '#E8384A');
    }
  }
  function log(ctx, state, o, row) {
    const river = laneHeight.river,
      x0 = o.x - o.len / 2,
      x1 = o.x + o.len / 2;
    box(
      ctx,
      state,
      x0,
      row + 0.16,
      river - 0.08,
      x1,
      row + 0.84,
      river + 0.22,
      colors.log,
      colors.logTop,
      '#7A3E38',
      '#6A3530',
    );
    box(ctx, state, x0 - 0.01, row + 0.24, river, x0, row + 0.76, river + 0.16, colors.logEnd);
    box(
      ctx,
      state,
      x0 - 0.02,
      row + 0.38,
      river + 0.04,
      x0 - 0.01,
      row + 0.62,
      river + 0.12,
      '#A86C4C',
      '#A86C4C',
      '#A86C4C',
      '#A86C4C',
    );
    if (o.len > 2) box(ctx, state, x1 - 0.75, row + 0.5, river + 0.22, x1 - 0.3, row + 0.8, river + 0.27, '#7CC75A');
    for (let k = 1; k < o.len; k++) {
      const p = project(state, x0 + k, row + 0.16, river + 0.22),
        q = project(state, x0 + k, row + 0.84, river + 0.22);
      ctx.strokeStyle = 'rgba(90,40,35,.35)';
      ctx.lineWidth = 0.25;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(q[0], q[1]);
      ctx.stroke();
    }
  }
  function pad(ctx, state, pad, y, t) {
    const z = laneHeight.river + 0.02,
      bob = Math.sin(t / 500 + pad.x) * 0.02;
    box(
      ctx,
      state,
      pad.x - 0.36,
      y + 0.16,
      z + bob - 0.04,
      pad.x + 0.36,
      y + 0.84,
      z + bob + 0.04,
      colors.pad,
      colors.pad,
      '#21A85A',
      '#1C914D',
    );
    const a = project(state, pad.x, y + 0.5, z + bob + 0.05),
      d = project(state, pad.x + 0.36, y + 0.42, z + bob + 0.05),
      e = project(state, pad.x + 0.36, y + 0.58, z + bob + 0.05);
    ctx.fillStyle = colors.water;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.lineTo(e[0], e[1]);
    ctx.fill();
    if (roadHash(pad.x, y) < 0.5) {
      box(ctx, state, pad.x - 0.24, y + 0.58, z + bob + 0.04, pad.x - 0.02, y + 0.78, z + bob + 0.13, '#FF9CC8');
      box(ctx, state, pad.x - 0.17, y + 0.64, z + bob + 0.13, pad.x - 0.09, y + 0.72, z + bob + 0.18, '#FFE27A');
    }
  }
  function rock(ctx, state, x, row) {
    const grass = laneHeight.grass;
    box(
      ctx,
      state,
      x - 0.34,
      row + 0.2,
      grass,
      x + 0.3,
      row + 0.78,
      grass + 0.4,
      '#A497C2',
      '#B9ADD8',
      '#9083B0',
      '#7A6D9A',
    );
    box(
      ctx,
      state,
      x - 0.2,
      row + 0.3,
      grass + 0.4,
      x + 0.14,
      row + 0.64,
      grass + 0.56,
      '#ADA0CB',
      '#C3B8E0',
      '#9A8DB9',
      '#84779F',
    );
  }
  function drawCatModel(ctx, state, x, y, z, face, sq, flat) {
    /* our blocky white cat (until the 3D character is ready) */
    const white = '#F7F7F7',
      hz = sq,
      fl = flat ? 0.15 : 1,
      dx = face === 1 ? 0.06 : face === -1 ? -0.06 : 0;
    if (flat) {
      box(ctx, state, x - 0.42, y + 0.1, z, x + 0.42, y + 0.9, z + 0.1, white, white, '#E2E2E2', '#CFCFCF');
      box(ctx, state, x - 0.1, y + 0.08, z + 0.1, x + 0.1, y + 0.1, z + 0.12, '#F28BA8');
      return;
    }
    box(ctx, state, x - 0.26, y + 0.25, z, x - 0.12, y + 0.4, z + 0.12, white);
    box(ctx, state, x + 0.12, y + 0.25, z, x + 0.26, y + 0.4, z + 0.12, white);
    box(ctx, state, x + 0.18, y + 0.62, z + 0.2 * hz, x + 0.3, y + 0.74, z + 0.55 * hz, '#E8E8E8');
    box(
      ctx,
      state,
      x - 0.28,
      y + 0.28,
      z + 0.1,
      x + 0.28,
      y + 0.78,
      z + 0.42 * hz * fl,
      white,
      white,
      '#E6E6E6',
      '#D2D2D2',
    );
    const headZ = z + 0.36 * hz;
    box(
      ctx,
      state,
      x - 0.27 + dx,
      y + 0.18,
      headZ,
      x + 0.27 + dx,
      y + 0.62,
      headZ + 0.4 * hz,
      white,
      white,
      '#EDEDED',
      '#D6D6D6',
    );
    box(ctx, state, x - 0.25 + dx, y + 0.36, headZ + 0.4 * hz, x - 0.11 + dx, y + 0.5, headZ + 0.54 * hz, white);
    box(ctx, state, x + 0.11 + dx, y + 0.36, headZ + 0.4 * hz, x + 0.25 + dx, y + 0.5, headZ + 0.54 * hz, white);
    box(ctx, state, x - 0.21 + dx, y + 0.4, headZ + 0.4 * hz, x - 0.15 + dx, y + 0.46, headZ + 0.48 * hz, '#F28BA8');
    box(ctx, state, x + 0.15 + dx, y + 0.4, headZ + 0.4 * hz, x + 0.21 + dx, y + 0.46, headZ + 0.48 * hz, '#F28BA8');
    if (face !== 2) {
      box(
        ctx,
        state,
        x - 0.16 + dx,
        y + 0.17,
        headZ + 0.2 * hz,
        x - 0.08 + dx,
        y + 0.18,
        headZ + 0.3 * hz,
        '#1E1E1E',
        '#1E1E1E',
        '#1E1E1E',
      );
      box(
        ctx,
        state,
        x + 0.08 + dx,
        y + 0.17,
        headZ + 0.2 * hz,
        x + 0.16 + dx,
        y + 0.18,
        headZ + 0.3 * hz,
        '#1E1E1E',
        '#1E1E1E',
        '#1E1E1E',
      );
      box(
        ctx,
        state,
        x - 0.04 + dx,
        y + 0.16,
        headZ + 0.11 * hz,
        x + 0.04 + dx,
        y + 0.17,
        headZ + 0.17 * hz,
        '#F28BA8',
        '#F28BA8',
        '#F28BA8',
      );
    }
  }
  /* the player's own 3D character, seen from behind. RHF = frames per look */
  const HERO_TURNS = { 2: Math.PI + 0.35, 1: Math.PI / 2 + 0.3, '-1': -Math.PI / 2 + 0.3, 0: 0.35 };
  const HERO_ORDER = [2, 1, -1, 0]; // from behind first: that one picture is enough to start with
  let heroFigure = null,
    heroFigureKey = '',
    heroLoading = false;
  function loadHeroFigure() {
    if (heroLoading) return null;
    let ch;
    attempt(() => (ch = CH.get(me)));
    if (!ch) return null;
    const k = JSON.stringify(ch);
    if (k === heroFigureKey) return heroFigure && heroFigure.s2 ? heroFigure : null;
    heroFigureKey = k;
    const o = (heroFigure = {});
    (async () => {
      let hit = 1;
      for (const f of HERO_ORDER)
        for (const n of ['s', 'h'])
          if (hit) {
            const c = await KeptPictures.get(k, 'rh' + n + f);
            if (c) o[n + f] = c;
            else hit = 0;
          }
      if (hit) return;
      const models = window.Models3d ? await window.Models3d() : null;
      if (!models) {
        heroLoading = true;
        return;
      }
      const L = models.look(JSON.parse(k));
      await models.preload({ c3: L });
      for (const f of HERO_ORDER) {
        for (const [n, an, tt] of [
          ['s', 'idle', 0.4],
          ['h', 'run', 0.2],
        ]) {
          const im = await models.snapshotSoon(
            { c3: models.look(JSON.parse(k)) },
            { w: 260, h: 280, anim: an, t: tt, yaw: HERO_TURNS[f] },
          );
          o[n + f] = im;
          KeptPictures.put(k, 'rh' + n + f, im);
          await new Promise(r => setTimeout(r, 20));
        }
      }
    })().catch(e => {
      heroLoading = true;
      console.warn('road hop', e && e.message);
    });
    return null;
  }
  /* how far down a picture the shoes end, as a part of its height */
  function feetOf(picture) {
    const small = document.createElement('canvas'),
      wide = (small.width = 65),
      tall = (small.height = 70),
      ctx = small.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(picture, 0, 0, wide, tall);
    const dots = ctx.getImageData(0, 0, wide, tall).data;
    let last = dots.length - 1;
    while (last > 0 && dots[last] < 90) last -= 4;
    return last > 0 ? Math.ceil((last + 1) / 4 / wide) / tall : 0.913;
  }
  function drawHeroModel(ctx, state, x, y, z, face, sq, flat, hop) {
    const F = loadHeroFigure();
    if (!F) {
      // while the pictures are made a small figure in the player's colour stands there, without 3D the animal
      if (heroLoading) return drawCatModel(ctx, state, x, y, z, face, sq, flat);
      const at = project(state, x, y + 0.42, z);
      ctx.save();
      ctx.translate(at[0], at[1]);
      ctx.scale(1 / Math.sqrt(sq), flat ? 0.3 : sq);
      arcadeStandIn(ctx, 0, 0, 17, PLAYER_COLORS[me]);
      ctx.restore();
      return;
    }
    const im = F[(hop ? 'h' : 's') + face] || F.s2,
      p = project(state, x, y + 0.42, z),
      h = 24.5,
      k = h / 218,
      w = 260 * k,
      HH = 280 * k;
    F.feet ||= feetOf(F.s2);
    ctx.save();
    ctx.translate(p[0], p[1]);
    // hit: pressed flat within a tenth of a second, springs up a little, then lies still
    const press = Math.min(1, flat / 0.1),
      spring = flat > 0.1 ? 0.12 * Math.exp(-(flat - 0.1) * 7) * Math.sin((flat - 0.1) * 26) : 0;
    if (flat) ctx.scale(1 + 0.5 * press - spring, 1 - 0.74 * press + spring);
    else ctx.scale(1 / Math.sqrt(sq), sq);
    ctx.drawImage(im, -w / 2, -HH * F.feet, w, HH);
    ctx.restore();
  }
  function eagle(ctx, state, x, y, z) {
    box(ctx, state, x - 1.6, y + 0.3, z + 0.2, x - 0.3, y + 0.9, z + 0.32, '#5B3A22');
    box(ctx, state, x + 0.3, y + 0.3, z + 0.2, x + 1.6, y + 0.9, z + 0.32, '#5B3A22');
    box(ctx, state, x - 0.35, y + 0.1, z, x + 0.35, y + 1.1, z + 0.5, '#6B4426');
    box(ctx, state, x - 0.28, y - 0.25, z + 0.25, x + 0.28, y + 0.2, z + 0.75, '#F5F5F5');
    box(ctx, state, x - 0.1, y - 0.42, z + 0.38, x + 0.1, y - 0.25, z + 0.52, '#F2B632');
  }
  function drawTrainModel(ctx, state, x0, x1, row, dir) {
    const z = laneHeight.rail + 0.1;
    let k = 0;
    for (let x = x0; x < x1 - 0.1; x += 2.6, k++) {
      const xe = Math.min(x1, x + 2.45),
        eng = dir > 0 ? xe >= x1 - 0.01 : k === 0;
      const col = eng ? '#2668C9' : '#2F7BE0';
      box(ctx, state, x, row + 0.1, z, xe, row + 0.9, z + 1.05, col);
      box(ctx, state, x + 0.2, row + 0.09, z + 0.55, xe - 0.2, row + 0.1, z + 0.85, '#BFEFFF', '#BFEFFF', '#BFEFFF');
      box(ctx, state, x + 0.1, row + 0.18, z + 1.05, xe - 0.1, row + 0.82, z + 1.15, shade(col, 1.15));
    }
  }
  function signal(ctx, state, x, row, warn, t) {
    const grass = laneHeight.grass;
    for (let k = 0; k < 6; k++) {
      const col = k % 2 ? '#E8473B' : '#F4F4F4';
      box(ctx, state, x - 0.06, row + 0.86, grass + k * 0.2, x + 0.06, row + 0.98, grass + k * 0.2 + 0.2, col);
    }
    const bl = warn && Math.floor(t / 180) % 2;
    box(ctx, state, x - 0.22, row + 0.84, grass + 1.05, x + 0.22, row + 0.98, grass + 1.35, '#1E1E1E');
    box(
      ctx,
      state,
      x - 0.18,
      row + 0.83,
      grass + 1.1,
      x - 0.03,
      row + 0.84,
      grass + 1.28,
      bl ? '#FF3B30' : '#5A1A18',
      '#5A1A18',
      '#5A1A18',
    );
    box(
      ctx,
      state,
      x + 0.03,
      row + 0.83,
      grass + 1.1,
      x + 0.18,
      row + 0.84,
      grass + 1.28,
      warn && !bl ? '#FF3B30' : '#5A1A18',
      '#5A1A18',
      '#5A1A18',
    );
  }
  /* input: tap = hop forward, swipe = hop that way */
  R.down = function (state, p) {
    state.p0 = { x: p.x, y: p.y };
    state.squash = 1;
  };
  // a swipe hops as soon as its direction is clear, a tap when the finger lifts
  R.move = function (state, p) {
    const a = state.p0;
    if (!a || a.hopped || Math.hypot(p.x - a.x, p.y - a.y) < 6) return;
    a.hopped = 1;
    state.squash = 0;
    R.ask(state, a, p);
  };
  R.up = function (state, p) {
    const a = state.p0;
    state.p0 = null;
    state.squash = 0;
    if (a && !a.hopped) R.ask(state, a, p);
  };
  R.ask = function (state, a, p) {
    if (state.dead) return;
    const dx = p.x - a.x,
      dy = p.y - a.y;
    let m = [0, 1];
    if (Math.hypot(dx, dy) > 5) {
      if (Math.abs(dx) > Math.abs(dy)) m = [Math.sign(dx), 0];
      else m = dy > 0 ? [0, -1] : [0, 1];
    }
    if (state.q.length < 2) state.q.push(m);
  };
  R.blocked = function (state, c, r) {
    if (Math.abs(c) > inner) return true;
    const lane = this.lane(state, r);
    return lane.type === 'grass' && !!lane.trees[c];
  };
  R.startHop = function (state, m) {
    let x0 = state.px,
      x1 = state.px + m[0],
      r1 = state.pr + m[1];
    state.face = m[0] ? m[0] : m[1] > 0 ? 2 : 0;
    const lane = this.lane(state, r1);
    if (lane.type !== 'river') x1 = Math.round(x1);
    if (lane.type !== 'river' && this.blocked(state, x1, r1)) {
      state.hop = { x0, x1: x0, r0: state.pr, r1: state.pr, t: 0, d: 0.1, bump: 1 };
      return;
    }
    if (Math.abs(x1) > inner + 0.4 && lane.type !== 'river') {
      state.hop = { x0, x1: x0, r0: state.pr, r1: state.pr, t: 0, d: 0.1, bump: 1 };
      return;
    }
    state.ride = null;
    state.hop = { x0, x1, r0: state.pr, r1, t: 0, d: 0.13 };
    state.idle = 0;
    state.started = 1;
    playEffect('tick', { pitch: 1.4 });
  };
  R.land = function (state) {
    const hop = state.hop;
    state.hop = null;
    state.px = hop.x1;
    state.pr = hop.r1;
    const lane = this.lane(state, state.pr);
    if (lane.type === 'river') {
      const item = lane.items.find(o => Math.abs(state.px - o.x) < o.len / 2 + 0.12);
      if (!item) return this.die(state, 'water');
      if (item.k === 'pad') state.px = item.x;
      else {
        const left = item.x - item.len / 2;
        state.px = left + 0.5 + Math.max(0, Math.min(item.len - 1, Math.round(state.px - left - 0.5)));
      }
      state.ride = item;
      state.rideOff = state.px - item.x;
    } else state.ride = null;
    if (lane.coins && lane.coins[Math.round(state.px)] && lane.type !== 'river') {
      delete lane.coins[Math.round(state.px)];
      state.coins++;
      state.gt = state.t;
      bit80(state, 7, state.px, state.pr + 0.5, 0.5, ['#FFD25E', '#fff'], 3);
      if (state.coins % 5 === 0) {
        state.shield = 1;
        announce(state, 'Bubble!', 'It saves you once', { rank: 2 });
        playEffect('ding', { pitch: 1.4 });
      } else {
        playEffect('ding');
      }
    }
    if (lane.type === 'grass') state.lg = [Math.round(state.px), state.pr];
    if (lane.type !== 'river')
      bit80(state, 4, state.px, state.pr + 0.4, 0.12, [ROAD_WORLDS[bi80(state.pr)].g[1], '#fff'], 1.6);
    if (state.pr > state.best) {
      const b0 = bi80(state.best),
        b1 = bi80(state.pr);
      if (b0 !== b1) {
        announce(state, ROAD_WORLDS[b1].n, `${state.pr} hops`);
        playEffect('pop');
      } else if (state.top0 > 3 && state.pr === state.top0 + 1) {
        announce(state, 'New best!', `${state.pr} hops`, { rank: 2 });
        playEffect('ding', { pitch: 1.3 });
      }
      state.best = state.pr;
      state.score = state.best;
      const rival = state.passed ? null : arcRival();
      if (rival && rival.score > 3 && state.score > rival.score) {
        state.passed = 1;
        announce(state, 'You are ahead!', `${rival.name} got ${rival.score}`, { rank: 3, ms: 1700 });
      }
      if (state.score > state.top) {
        state.top = state.score;
        saveNumber('gn-rh-top', state.top);
      }
    }
  };
  const OUT = { car: 'Splat!', train: 'Choo choo!', water: 'Splash!', eagle: 'Too slow!' };
  R.endMs = 1300;
  R.die = function (state, k) {
    if (state.dead || (state.safe > state.t && k === 'eagle')) return;
    if (state.shield && k !== 'eagle') return popBubble(state);
    if (k === 'car' || k === 'train')
      bit80(state, 14, state.px, state.pr + 0.5, 0.5, ['#fff', '#FFD25E', '#FF9CC8'], 5);
    state.dead = { k, t: state.t, x: state.px, r: state.pr };
    announce(
      state,
      OUT[k],
      `${state.best} ${state.best === 1 ? 'hop' : 'hops'}${state.best > state.top0 && state.top0 > 3 ? ', your best yet' : ''}`,
      {
        rank: 9,
        ms: 4000,
      },
    );
    state.q = [];
    state.hop = null;
    if (k === 'car' || k === 'train') {
      playEffect('thunk');
      hitFeel('heavy');
    } else playEffect('swish');
    if (k === 'water')
      for (let i = 0; i < 14; i++)
        state.parts.push({
          x: state.px,
          y: state.pr + 0.5,
          z: laneHeight.river,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 1.4,
          vz: 2 + Math.random() * 2.5,
          t: state.t,
        });
  };
  /* the moment somebody is hit plays slowly, so you see what it was */
  const SLOW_HIT = 0.45,
    SINK = 0.4; // seconds until a player who fell in is under water
  R.step = function (state, realDt) {
    const hit = state.dead && state.dead.k === 'car' && state.t - state.dead.t < SLOW_HIT,
      dt = hit ? realDt * 0.2 : realDt;
    for (let r = Math.floor(state.camY) - 8; r < state.camY + 26; r++) {
      const lane = this.lane(state, r);
      if (lane.sp)
        for (const o of lane.items) {
          o.x += lane.sp * dt;
          if (lane.sp > 0 && o.x - o.len / 2 > edge + 2) o.x -= lane.span;
          if (lane.sp < 0 && o.x + o.len / 2 < -edge - 2) o.x += lane.span;
        }
      if (lane.type === 'rail') {
        if (!lane.train) {
          lane.next -= dt;
          if (lane.next <= 0) {
            lane.train = { x: lane.tdir > 0 ? -edge - 30 : edge + 30, len: 5 * 2.6, sp: 28 * lane.tdir };
            lane.next = lane.gap[0] + Math.random() * lane.gap[1];
          }
        } else {
          lane.train.x += lane.train.sp * dt;
          if (lane.tdir > 0 ? lane.train.x - lane.train.len > edge + 4 : lane.train.x + lane.train.len < -edge - 4)
            lane.train = null;
        }
        lane.warn =
          (!!lane.train && (lane.tdir > 0 ? lane.train.x < -edge : lane.train.x > edge)) ||
          (!lane.train && lane.next < 1.3);
        if (lane.warn && !lane.dinged && Math.abs(r - state.pr) < 6) {
          lane.dinged = 1;
          playEffect('ding', { pitch: 0.7 });
        }
        if (!lane.warn) lane.dinged = 0;
      }
    }
    state.parts = state.parts.filter(part => {
      part.vz -= 9 * dt;
      part.x += part.vx * dt;
      part.y += part.vy * dt;
      part.z += part.vz * dt;
      return part.z > laneHeight.river - 0.2;
    });
    if (state.dead) {
      if (state.dead.k === 'eagle') {
        state.dead.ey = (state.dead.ey == null ? state.pr + 9 : state.dead.ey) - dt * 16;
        if (state.dead.ey < state.pr - 1) state.dead.gone = 1;
      }
      if (state.t - state.dead.t > 1.3) state.over = true;
      this.cam(state, dt, 1);
      return;
    }
    if (state.hop) {
      state.hop.t += dt;
      if (state.hop.t >= state.hop.d) {
        if (state.hop.bump) state.hop = null;
        else this.land(state);
      }
    }
    if (!state.hop && !state.dead && state.q.length) this.startHop(state, state.q.shift());
    if (state.dead) return;
    if (state.ride && !state.hop) {
      state.px = state.ride.x + state.rideOff;
      if (Math.abs(state.px) > inner + 0.9) return this.die(state, 'water');
    }
    if (!state.hop) state.idle += dt;
    /* hits: the row you are in (mid hop: the row you are hopping into once past halfway) */
    const hop = state.hop,
      cr = hop ? (hop.t / hop.d > 0.45 ? hop.r1 : hop.r0) : state.pr,
      cx = hop ? hop.x0 + (hop.x1 - hop.x0) * Math.min(1, hop.t / hop.d) : state.px,
      lane = this.lane(state, cr);
    if (!(state.safe > state.t) && lane.type === 'road' && lane.items.some(o => Math.abs(cx - o.x) < o.len / 2 + 0.2)) {
      state.px = cx;
      state.pr = cr;
      return this.die(state, 'car');
    }
    if (!(state.safe > state.t) && lane.type === 'rail' && lane.train) {
      const a = lane.tdir > 0 ? lane.train.x - lane.train.len : lane.train.x,
        b = a + lane.train.len;
      if (cx > a - 0.3 && cx < b + 0.3) {
        state.px = cx;
        state.pr = cr;
        return this.die(state, 'train');
      }
    }
    if (state.started && (state.idle > 7 || state.pr < state.camY - 4.6)) {
      this.die(state, 'eagle');
      return;
    }
    this.cam(state, dt, 0);
  };
  R.cam = function (state, dt, dead) {
    if (state.cb != null) {
      state.camY += (state.cb - state.camY) * Math.min(1, dt * 7);
      if (state.camY - state.cb < 0.15) state.cb = null;
      state.camX += (state.px * 0.7 - state.camX) * Math.min(1, dt * 4);
      return;
    }
    const ty =
      state.pr + (state.hop && !dead ? (state.hop.r1 - state.hop.r0) * Math.min(1, state.hop.t / state.hop.d) : 0);
    if (state.started && !dead) {
      state.auto = Math.min(0.8, 0.24 + state.best / 450);
      state.camY += state.auto * dt;
    }
    if (ty > state.camY) state.camY += (ty - state.camY) * Math.min(1, dt * 3.2);
    state.camX += (state.px * 0.7 - state.camX) * Math.min(1, dt * 2.5);
  };
  /* draw */
  R.draw = function (ctx, state, t) {
    const height = state.H;
    unit = 12.8;
    OX = 50;
    OY = height * 0.66;
    roadHopVisible(ctx, height);
    ctx.fillStyle = ROAD_WORLDS[bi80(state.camY)].g[0];
    ctx.fillRect(0, 0, 100, height);
    const rf = Math.floor(state.camY + 17),
      rn = Math.floor(state.camY - 9),
      rows = [];
    for (let r = rf; r >= rn; r--) rows.push(r);
    /* each lane, far to near: its ground slab, shadows on it, then the things in it */
    for (const row of rows) {
      {
        const lane = this.lane(state, row),
          z = laneHeight[lane.type],
          leftEdge = -edge - 1,
          rightEdge = edge + 1;
        const palette = ROAD_WORLDS[bi80(row)];
        let col =
          lane.type === 'grass'
            ? palette.g[((row % 2) + 2) % 2]
            : lane.type === 'road'
              ? palette.road
              : lane.type === 'rail'
                ? colors.rail
                : palette.w;
        if (lane.type === 'river') {
          box(ctx, state, leftEdge, row, -0.9, rightEdge, row + 1, z, palette.w, palette.w, palette.wd, palette.wd);
        } else
          box(
            ctx,
            state,
            leftEdge,
            row,
            -0.9,
            rightEdge,
            row + 1,
            z,
            col,
            col,
            lane.type === 'grass' ? palette.gf : lane.type === 'road' ? palette.rf : '#3F3A4B',
            col,
          );
        if (lane.type === 'grass')
          for (let x = -inner - 2; x <= inner + 2; x++) {
            const h = roadHash(x * 3, row);
            if (h < 0.34 && !lane.trees[x]) {
              const X = x - 0.3 + h * 1.6,
                Y = row + 0.2 + roadHash(row, x) * 0.55;
              box(ctx, state, X, Y, z, X + 0.13, Y + 0.13, z + 0.09, palette.fl[Math.floor(h * 30) % 3]);
            }
          }
        const mk = rowMarks(state)[row];
        if (mk) state.mq = (state.mq || []).concat([[row, mk]]);
        if (lane.type === 'road') {
          const lane = this.lane(state, row + 1);
          if (lane.type === 'road') {
            ctx.fillStyle = colors.line;
            for (let x = -edge; x < edge; x += 1.6) {
              quad(
                ctx,
                project(state, x, row + 0.97, 0),
                project(state, x + 0.8, row + 0.97, 0),
                project(state, x + 0.8, row + 1.03, 0),
                project(state, x, row + 1.03, 0),
                palette.ln,
              );
            }
          }
        }
        if (lane.type === 'rail') {
          for (let x = -edge; x < edge; x += 0.55)
            box(ctx, state, x, row + 0.12, z, x + 0.2, row + 0.88, z + 0.05, colors.sleeper);
          [0.3, 0.66].forEach(yy =>
            box(
              ctx,
              state,
              leftEdge,
              row + yy,
              z + 0.05,
              rightEdge,
              row + yy + 0.05,
              z + 0.12,
              colors.steel,
              '#DCDFE8',
              '#9DA1AD',
              '#9DA1AD',
            ),
          );
          if (lane.warn) {
            ctx.globalAlpha = 0.28 + 0.22 * Math.abs(Math.sin(t / 160));
            quad(
              ctx,
              project(state, leftEdge, row + 0.08, z + 0.13),
              project(state, rightEdge, row + 0.08, z + 0.13),
              project(state, rightEdge, row + 0.92, z + 0.13),
              project(state, leftEdge, row + 0.92, z + 0.13),
              '#FF2A1F',
            );
            ctx.globalAlpha = 1;
          }
        }
        if (lane.type === 'river') {
          const nb = this.lane(state, row - 1),
            nx = this.lane(state, row + 1);
          ctx.globalAlpha = 0.85;
          if (nb.type !== 'river')
            for (let x = -edge; x < edge; x += 1.1) {
              const o = (Math.sin(t / 600 + x * 1.7) + 1) * 0.08;
              quad(
                ctx,
                project(state, x, row, z + 0.01),
                project(state, x + 0.7, row, z + 0.01),
                project(state, x + 0.7, row + 0.12 + o, z + 0.01),
                project(state, x, row + 0.12 + o, z + 0.01),
                colors.foam,
              );
            }
          if (nx.type !== 'river')
            for (let x = -edge + 0.5; x < edge; x += 1.3) {
              const o = (Math.sin(t / 700 + x) + 1) * 0.07;
              quad(
                ctx,
                project(state, x, row + 0.86 - o, z + 0.01),
                project(state, x + 0.8, row + 0.86 - o, z + 0.01),
                project(state, x + 0.8, row + 1, z + 0.01),
                project(state, x, row + 1, z + 0.01),
                colors.foam,
              );
            }
          for (const fx of lane.foam || [])
            for (let yy = 0; yy < 1; yy += 0.2) {
              const w = 0.22 + 0.14 * Math.sin(t / 260 + yy * 9 + fx * 3),
                o = 0.08 * Math.sin(t / 340 + yy * 5);
              quad(
                ctx,
                project(state, fx - w + o, row + yy, z + 0.01),
                project(state, fx + w + o, row + yy, z + 0.01),
                project(state, fx + w * 0.7 + o, row + yy + 0.2, z + 0.01),
                project(state, fx - w * 0.7 + o, row + yy + 0.2, z + 0.01),
                colors.foam,
              );
            }
          ctx.globalAlpha = 1;
        }
      }
      if (state.mq) {
        state.mq.forEach(q => drawRowMark(ctx, state, q[0], q[1][0], q[1][1]));
        state.mr = state.mq;
        state.mq = null;
      }
      {
        const lane = this.lane(state, row);
        if (lane.type === 'grass')
          for (const k in lane.trees) {
            const x = +k;
            shadow(
              ctx,
              state,
              x - 0.34,
              row + 0.16,
              x + 0.34,
              row + 0.84,
              lane.trees[k] < 0 ? 0.45 : 0.6 + lane.trees[k] * 0.55,
              laneHeight.grass + 0.001,
            );
          }
        if (lane.type === 'road')
          for (const o of lane.items)
            shadow(
              ctx,
              state,
              o.x - o.len / 2,
              row + 0.14,
              o.x + o.len / 2,
              row + 0.86,
              o.k === 'truck' ? 1 : 0.7,
              0.001,
            );
      }
      {
        const lane = this.lane(state, row),
          obj = [];
        if (lane.type === 'river')
          for (const o of lane.items) o.k === 'log' ? log(ctx, state, o, row) : pad(ctx, state, o, row, t);
        if (lane.type === 'grass') {
          for (const k in lane.trees)
            obj.push([
              +k,
              () => {
                const n = state.pr - row,
                  q = row >= 0 && n > 0 && n < 4 && Math.abs(+k - state.px + n * 0.36) < 1.3;
                if (q) ctx.globalAlpha = 0.4;
                lane.trees[k] < 0 ? rock(ctx, state, +k, row) : tree(ctx, state, +k, row, lane.trees[k]);
                if (q) ctx.globalAlpha = 1;
              },
            ]);
          const nx = this.lane(state, row + 1);
          if (nx.type === 'rail') obj.push([nx.sig, () => signal(ctx, state, nx.sig, row, nx.warn, t)]);
        }
        for (const k in lane.coins) obj.push([+k, () => coin(ctx, state, +k, row, t)]);
        if (lane.type === 'road') for (const o of lane.items) obj.push([o.x, () => car(ctx, state, o, row, lane.dir)]);
        if (lane.type === 'rail' && lane.train) {
          const a = lane.tdir > 0 ? lane.train.x - lane.train.len : lane.train.x;
          obj.push([a + lane.train.len / 2, () => drawTrainModel(ctx, state, a, a + lane.train.len, row, lane.tdir)]);
        }
        const dead = state.dead,
          pv = dead ? dead.r : state.hop ? (state.hop.t / state.hop.d > 0.5 ? state.hop.r1 : state.hop.r0) : state.pr;
        if (
          pv === row &&
          !(dead && ((dead.k === 'water' && state.t - dead.t > SINK) || (dead.k === 'eagle' && dead.gone)))
        ) {
          let x = state.px,
            y = state.pr,
            z = laneHeight[this.lane(state, state.pr).type] + (state.ride ? 0.18 : 0),
            sq = state.squash ? 0.72 : 1;
          if (state.hop) {
            const f = Math.min(1, state.hop.t / state.hop.d);
            x = state.hop.x0 + (state.hop.x1 - state.hop.x0) * f;
            y = state.hop.r0 + (state.hop.r1 - state.hop.r0) * f;
            const z0 = laneHeight[this.lane(state, state.hop.r0).type],
              z1 = laneHeight[this.lane(state, state.hop.r1).type];
            z = z0 + (z1 - z0) * f + Math.sin(f * Math.PI) * 0.5;
            sq = 1.08;
          }
          if (dead && dead.k === 'eagle' && dead.ey != null && dead.ey < y + 0.3)
            ((z += (y + 0.3 - dead.ey) * 0.6), (y = dead.ey - 0.3));
          obj.push([
            x - 0.001,
            () => {
              if (!dead || dead.k === 'eagle')
                ((ctx.fillStyle = 'rgba(0,0,0,.2)'),
                  quad(
                    ctx,
                    project(state, x - 0.3, y + 0.22, laneHeight[lane.type] + 0.002),
                    project(state, x + 0.32, y + 0.22, laneHeight[lane.type] + 0.002),
                    project(state, x + 0.32, y + 0.78, laneHeight[lane.type] + 0.002),
                    project(state, x - 0.3, y + 0.78, laneHeight[lane.type] + 0.002),
                    'rgba(0,0,0,.2)',
                  ));
              const sunk = dead && dead.k === 'water' ? (state.t - dead.t) / SINK : 0;
              if (sunk) {
                const surface = project(state, x, y + 0.42, z)[1] + 1;
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, 0, 100, surface);
                ctx.clip();
              }
              drawHeroModel(
                ctx,
                state,
                x,
                y,
                z - sunk * sunk * 1.6,
                state.face,
                sq,
                dead && (dead.k === 'car' || dead.k === 'train') ? Math.max(0.01, state.t - dead.t) : 0,
                !!state.hop,
              );
              if (sunk) ctx.restore();
              if (state.shield || state.safe > state.t) drawBubble(ctx, state, x, y, z, t);
            },
          ]);
        }
        if (state.mr && row > state.pr) {
          state.mr.forEach(q => drawRowSign(ctx, state, q[0], q[1][0], q[1][1]));
          state.mr = null;
        }
        obj.sort((a, b) => b[0] - a[0]).forEach(o => o[1]());
        state.mr = null;
      }
    }
    state.parts.forEach(part =>
      box(
        ctx,
        state,
        part.x - 0.07,
        part.y - 0.07,
        part.z,
        part.x + 0.07,
        part.y + 0.07,
        part.z + 0.14,
        part.c || '#FFFFFF',
        part.c || '#FFFFFF',
        part.c || '#DFF7FF',
        part.c || '#C9EEFA',
      ),
    );
    if (state.dead && state.dead.k === 'eagle' && state.dead.ey != null)
      eagle(ctx, state, state.dead.x, state.dead.ey, 2.2);
    drawRoadHud(ctx, state, t);
  };
})();
