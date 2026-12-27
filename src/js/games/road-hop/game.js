/* Road Hop */
arcDefine('roadhop', {
  title: 'Road Hop',
  blurb: 'Hop across busy roads. How far can you get?',
  c1: '#4CAF50',
  c2: '#2E7D32',
  icon: arcIco(
    '#4CAF50',
    '<rect x="1" y="13" width="36" height="12" fill="#4A4F5C"/><path d="M4 19h6M14 19h6M24 19h6" stroke="#fff" stroke-width="1.2"/><rect x="22" y="15" width="9" height="6" rx="1.5" fill="#FF3B30"/><circle cx="12" cy="30" r="3.4" fill="#FFD60A"/>',
  ),
});

/* Road Hop: Crossy Road */
(() => {
  const R = ARC.roadhop;
  if (!R) return;

  R.rules = [
    'Farthest hop wins',
    'Tap to hop forward, swipe left or right to step sideways.',
    'Cars and trucks get faster the farther you go.',
    'In rivers, hop onto logs or lily pads. The water is deadly.',
    'Stand still too long and it’s over.',
  ];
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
    CT = Math.cos(TH),
    SN = Math.sin(TH),
    SP = Math.sin(PH),
    CP = Math.cos(PH);
  const IN = 4,
    WD = 13; /* playable columns -IN..IN, world drawn -WD..WD */
  const G = {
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
  const CARC = ['#E8473B', '#3DB7E0', '#9BD25B', '#8E5BE0', '#F28A2E', '#F06FA6', '#4F7BE8'];
  const sh = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.round(((n >> 16) & 255) * f)),
      g = Math.min(255, Math.round(((n >> 8) & 255) * f)),
      b = Math.min(255, Math.round((n & 255) * f));
    return `rgb(${r},${g},${b})`;
  };
  const LSN = (k, d) => {
      return +Saved.get(k) || d;
    },
    LSS = (k, v) => {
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
  R.init = function (S, seed) {
    S.seed = seed || 1;
    S.gr = arcRng((S.seed ^ 0x5bd1e995) >>> 0);
    S.lanes = {};
    S.gen = -8;
    S.px = 0;
    S.pr = 0;
    S.best = 0;
    S.score = 0;
    S.coins = 0;
    S.face = 2;
    S.hop = null;
    S.q = [];
    S.idle = 0;
    S.camY = 0;
    S.camX = 0;
    S.auto = 0;
    S.dead = null;
    S.parts = [];
    S.started = 0;
    S.top = LSN('gn-rh-top', 0);
    S.top0 = S.top;
    S.bank = LSN('gn-rh-coins', 0);
    for (let r = -8; r <= 24; r++) this.lane(S, r);
  };
  /* level: lanes come in groups like Crossy Road (grass, roads, rivers, railways) */
  R.lane = function (S, r) {
    if (r < -8) {
      if (!S.lanes[r]) {
        const L = { type: 'grass', r, trees: {}, coins: {}, items: [], dir: 1 };
        for (let c = -WD; c <= WD; c++)
          if ((((c * 7 + r * 13) % 5) + 5) % 5 < 4) L.trees[c] = 1 + ((((c * 3 + r * 5) % 3) + 3) % 3);
        S.lanes[r] = L;
      }
      return S.lanes[r];
    }
    while (S.gen <= r) this.genBlock(S);
    return S.lanes[r];
  };
  R.genBlock = function (S) {
    const g = S.gr,
      r0 = S.gen;
    let type, n;
    if (r0 <= 2) {
      type = 'grass';
      n = 3 - r0;
    } else {
      const prev = S.lanes[r0 - 1].type,
        x = g(),
        dif = Math.min(1, r0 / 160);
      if (prev !== 'grass' && x < 0.42) {
        type = 'grass';
        n = 1 + (g() < 0.35 ? 1 : 0);
      } else if (x < 0.7) {
        type = 'road';
        n = 1 + Math.floor(g() * (2 + dif * 3));
      } else if (x < 0.88) {
        type = 'river';
        n = 1 + Math.floor(g() * (1.6 + dif * 1.6));
      } else {
        type = 'rail';
        n = 1 + (g() < 0.3 ? 1 : 0);
      }
      if (type === prev) ((type = 'grass'), (n = 1));
    }
    for (let i = 0; i < n; i++) {
      const r = S.gen++;
      S.lanes[r] = this.makeLane(S, r, type, i, n);
    }
  };
  R.makeLane = function (S, r, type, i, n) {
    const g = S.gr,
      dif = Math.min(1, Math.max(0, r) / 180),
      L = { type, r, trees: {}, coins: {}, items: [], dir: g() < 0.5 ? -1 : 1 };
    if (type === 'grass') {
      for (let c = -WD; c <= WD; c++) if (Math.abs(c) > IN && g() < 0.8) L.trees[c] = 1 + Math.floor(g() * 3);
      if (r < 0) {
        for (let c = -IN; c <= IN; c++)
          if (g() < (r < -1 ? 0.75 : 0.2) && !(r === -1 && Math.abs(c) < 2)) L.trees[c] = 1 + Math.floor(g() * 3);
      } else if (r > 2) {
        const prev = S.lanes[r - 1],
          pf = c => !(prev && prev.trees[c]);
        let k = 0;
        for (let c = -IN; c <= IN; c++)
          if (g() < 0.24 && k < 4) {
            L.trees[c] = g() < 0.22 ? -1 : 1 + Math.floor(g() * 3);
            k++;
          }
        let open = 0;
        for (let c = -IN; c <= IN; c++) if (!L.trees[c] && pf(c)) open++;
        if (open < 2) for (let c = -IN; c <= IN; c++) if (L.trees[c] && g() < 0.6) delete L.trees[c];
      }
      if (r > 2) {
        if (g() < 0.16) {
          const n0 = 3 + Math.floor(g() * 3),
            c0 = -IN + Math.floor(g() * (2 * IN + 2 - n0));
          for (let c = c0; c < c0 + n0; c++) if (!L.trees[c]) L.coins[c] = 1;
        } else for (let c = -IN; c <= IN; c++) if (!L.trees[c] && g() < 0.04) L.coins[c] = 1;
      }
    }
    if (type === 'road') {
      const ez = r < 30 ? 0.55 + (0.45 * Math.max(0, r)) / 30 : 1;
      L.sp = (1.6 + g() * 2.2 + dif * 2.6) * ez * L.dir;
      const big = g() < 0.35;
      let x = -WD - 2;
      while (x < WD + 2) {
        const k = big && g() < 0.6 ? 'truck' : g() < 0.18 ? 'taxi' : 'car',
          len = k === 'truck' ? 2.7 : 1.35;
        L.items.push({ k, x: x + len / 2, len, col: CARC[Math.floor(g() * CARC.length)] });
        x += len + 2.2 + (r < 30 ? 1.6 : 0) + g() * (5.5 - dif * 2.5);
      }
      L.span = x + WD + 2;
      for (let c = -IN; c <= IN; c++) if (g() < 0.03) L.coins[c] = 1;
      L.edge = i === 0 ? 'bot' : '';
      L.top = i === n - 1;
    }
    if (type === 'river') {
      const pads = n === 1 && g() < 0.38;
      L.pads = pads;
      if (i === 0) S.foamX = [-6 + g() * 12, -6 + g() * 12];
      L.foam = S.foamX;
      if (pads) {
        for (let c = -IN; c <= IN; c++) if (g() < 0.42) L.items.push({ k: 'pad', x: c, len: 0.8 });
        if (L.items.length < 2) {
          L.items.push({ k: 'pad', x: -1, len: 0.8 }, { k: 'pad', x: 2, len: 0.8 });
        }
        L.sp = 0;
      } else {
        L.sp = (0.9 + g() * 1.1 + dif * 1.2) * L.dir;
        let x = -WD - 2;
        while (x < WD + 2) {
          const len = 2 + Math.floor(g() * 3);
          L.items.push({ k: 'log', x: x + len / 2, len });
          x += len + 1.3 + g() * 2.2;
        }
        L.span = x + WD + 2;
      }
    }
    if (type === 'rail') {
      L.next = 2 + g() * 5;
      L.gap = [3.5, 8];
      L.tdir = L.dir;
      L.train = null;
      L.sig = IN + 1 + (g() < 0.5 ? 0 : -2 * IN - 2);
    }
    return L;
  };
  /* projection */
  let K = 11,
    OX = 50,
    OY = 120;
  const P = (S, x, y, z) => {
    const X = x - S.camX,
      Y = y - S.camY;
    return [OX + (X * CT - Y * SN) * K, OY - ((X * SN + Y * CT) * SP + z * CP * 1.25) * K];
  };
  function quad(c, a, b, d, e, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(d[0], d[1]);
    c.lineTo(e[0], e[1]);
    c.closePath();
    c.fill();
  }
  /* a block: x0..x1 across, y0..y1 forward, z0..z1 up. Shows its top, front (-y) and left (-x) faces */
  let RB = null;
  const rbSee = (c, H) => {
    RB = null;

    try {
      const m = c.getTransform(),
        w = c.canvas.width,
        h = c.canvas.height;
      if (m.b || m.c || !(m.a > 0 && m.d > 0)) return;
      RB = [-m.e / m.a - 1, (w - m.e) / m.a + 1, -m.f / m.d - 1, (h - m.f) / m.d + 1];
    } catch (e) {
      report(e);
    }
  };
  const rbOut = (S, x0, y0, z0, x1, y1, z1) => {
    const X0 = (x0 - S.camX) * K,
      X1 = (x1 - S.camX) * K,
      Y0 = (y0 - S.camY) * K,
      Y1 = (y1 - S.camY) * K,
      a = X0 * CT,
      b = X1 * CT,
      d = Y0 * SN,
      e = Y1 * SN;
    if (OX + Math.max(a, b) - Math.min(d, e) < RB[0] || OX + Math.min(a, b) - Math.max(d, e) > RB[1]) return true;
    const f = X0 * SN,
      g = X1 * SN,
      h = Y0 * CT,
      i = Y1 * CT,
      q = CP * 1.25 * K,
      u = z0 * q,
      v = z1 * q;
    return (
      OY - (Math.min(f, g) + Math.min(h, i)) * SP - Math.min(u, v) < RB[2] ||
      OY - (Math.max(f, g) + Math.max(h, i)) * SP - Math.max(u, v) > RB[3]
    );
  };
  function box(c, S, x0, y0, z0, x1, y1, z1, col, top, fr, lf) {
    if (RB && rbOut(S, x0, y0, z0, x1, y1, z1)) return;
    const p = (x, y, z) => P(S, x, y, z);
    quad(c, p(x0, y0, z0), p(x0, y1, z0), p(x0, y1, z1), p(x0, y0, z1), lf || sh(col, 0.66));
    quad(c, p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), fr || sh(col, 0.84));
    quad(c, p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), top || col);
  }
  function shadow(c, S, x0, y0, x1, y1, h, z) {
    const o = h * 0.45;
    if (RB && rbOut(S, x0, y0, z || 0, x1 + o, y1 + o, z || 0)) return;
    const p = (x, y) => P(S, x, y, z || 0);
    c.fillStyle = 'rgba(20,40,0,.22)';
    c.beginPath();
    const a = p(x0 + 0.05, y0),
      b = p(x1, y0),
      d = p(x1 + o, y0 + o * 0.25),
      e = p(x1 + o, y1 + o * 0.25),
      f = p(x0 + o, y1 + o * 0.25),
      g = p(x0 + 0.05, y1);
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(d[0], d[1]);
    c.lineTo(e[0], e[1]);
    c.lineTo(f[0], f[1]);
    c.lineTo(g[0], g[1]);
    c.closePath();
    c.fill();
  }
  const ZG = { grass: 0.1, road: 0, rail: 0.03, river: -0.05 };
  /* models */
  /* Road Hop: four places that change every 25 hops, own trees in each, star shield, best and rival lines on the road */
  const B80 = [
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
    h80 = (a, b) => {
      const v = Math.sin(a * 127.1 + b * 311.7 + 3.1) * 43758.5453;
      return v - Math.floor(v);
    };
  function tree(c, S, x, y, h) {
    const z = ZG.grass,
      b = bi80(y),
      v = h80(x, y),
      lo = y < 0 ? 0.55 : 1,
      T = (w, z0, z1, col, f = 1) =>
        box(
          c,
          S,
          x - w,
          y + 0.5 - w,
          z + z0,
          x + w,
          y + 0.5 + w,
          z + z1,
          sh(col, f),
          sh(col, f * 1.08),
          sh(col, f * 0.88),
          sh(col, f * 0.72),
        );
    if (b === 1 && y >= 0) {
      if (v < 0.3) {
        /* parasol */ box(c, S, x - 0.04, y + 0.46, z, x + 0.04, y + 0.54, z + 0.85, '#F4F4F4');
        const a = v < 0.15 ? '#FF6FA8' : '#3DB7E0';
        T(0.42, 0.75, 0.86, a);
        T(0.27, 0.86, 0.96, '#FFFFFF');
        T(0.13, 0.96, 1.05, a);
        return;
      }
      /* palm */ const k = 0.22 + h * 0.24;
      for (let i = 0; i < 3; i++)
        box(
          c,
          S,
          x - 0.1 + i * 0.05,
          y + 0.42,
          z + i * k,
          x + 0.08 + i * 0.05,
          y + 0.6,
          z + (i + 1) * k,
          i % 2 ? '#B98452' : '#A87343',
        );
      const t = z + 3 * k,
        q = x + 0.1,
        L = '#4FC26B',
        D = '#37A657';
      box(c, S, q - 0.62, y + 0.4, t - 0.1, q - 0.2, y + 0.62, t + 0.03, D);
      box(c, S, q + 0.2, y + 0.4, t - 0.1, q + 0.62, y + 0.62, t + 0.03, D);
      box(c, S, q - 0.12, y + 0.72, t - 0.06, q + 0.12, y + 1.06, t + 0.05, D);
      box(c, S, q - 0.3, y + 0.32, t, q + 0.3, y + 0.72, t + 0.14, L, '#6BD884');
      box(c, S, q - 0.12, y + 0.02, t - 0.1, q + 0.12, y + 0.34, t + 0.05, L);
      box(c, S, q - 0.12, y + 0.24, t - 0.14, q, y + 0.34, t - 0.02, '#8A5A33');
      return;
    }
    if (b === 3 && y >= 0 && v < 0.34) {
      /* street lamp */ box(c, S, x - 0.07, y + 0.43, z, x + 0.07, y + 0.57, z + 1.35, '#2B2E55');
      const p = P(S, x, y + 0.5, z + 1.5),
        g = c.createRadialGradient(p[0], p[1], 0.5, p[0], p[1], K * 0.95);
      g.addColorStop(0, 'rgba(255,236,170,.6)');
      g.addColorStop(1, 'rgba(255,236,170,0)');
      c.fillStyle = g;
      c.fillRect(p[0] - K, p[1] - K, 2 * K, 2 * K);
      T(0.17, 1.35, 1.65, '#FFF0B8');
      T(0.21, 1.65, 1.72, '#2B2E55');
      return;
    }
    box(c, S, x - 0.11, y + 0.39, z, x + 0.11, y + 0.61, z + 0.4, b === 3 ? '#3B2F5E' : '#7A5240');
    const top = b === 2 ? 0.78 + h * 0.12 : 0.4 + (0.45 + h * 0.32) * lo;
    if (b === 0 && v > 0.62) {
      /* pine */ const a = '#3FAE62';
      T(0.4, 0.32, 0.32 + (top - 0.3) * 0.45, a);
      T(0.3, 0.32 + (top - 0.3) * 0.45, 0.32 + (top - 0.3) * 0.85, a, 1.07);
      T(0.18, 0.32 + (top - 0.3) * 0.85, 0.32 + (top - 0.3) * 1.25, a, 1.14);
      return;
    }
    const a =
      b === 0
        ? v < 0.3
          ? '#8FD14A'
          : '#6CC04E'
        : b === 2
          ? v < 0.55
            ? '#FF9CC8'
            : v < 0.8
              ? '#FFB9D8'
              : '#F57FB2'
          : b === 3
            ? v < 0.7
              ? '#3F8C9E'
              : '#5A57B8'
            : '#6CC04E';
    if (b === 2) {
      T(0.3, 0.34, 0.52, a, 0.94);
      T(0.43, 0.5, top - 0.06, a);
      T(0.32, top - 0.06, top + 0.12, a, 1.05);
      T(0.17, top + 0.12, top + 0.22, a, 1.1);
    } else {
      T(0.38, 0.34, top, a);
      T(0.26, top, top + 0.24 * lo, a, 1.09);
    }
    if (b === 0 && v < 0.12 && y >= 0)
      for (const [dx, dz] of [
        [-0.2, 0.62],
        [0.12, 0.8],
        [0.2, 0.52],
      ])
        box(c, S, x + dx - 0.05, y + 0.12, z + dz, x + dx + 0.05, y + 0.15, z + dz + 0.1, '#F0483E');
  }
  function coin(c, S, x, y, t) {
    /* a star, five make a bubble */ const p = P(S, x, y + 0.5, 0.5 + Math.sin(t / 260 + x) * 0.06),
      q = P(S, x, y + 0.5, 0.12),
      r = 3.6,
      im = window.arcadePicture && arcadePicture('wk_gstar');
    c.fillStyle = 'rgba(20,30,20,.22)';
    c.beginPath();
    c.ellipse(q[0], q[1], r * 0.62, r * 0.26, 0, 0, 7);
    c.fill();
    c.save();
    c.translate(p[0], p[1]);
    c.rotate(Math.sin(t / 420 + x) * 0.16);
    if (im) c.drawImage(im, -r, -r, r * 2, r * 1.92);
    else {
      c.fillStyle = '#FFD25E';
      c.beginPath();
      for (let j = 0; j < 10; j++) {
        const z = j % 2 ? r * 0.46 : r * 0.92,
          b = -Math.PI / 2 + (j * Math.PI) / 5;
        c.lineTo(Math.cos(b) * z, Math.sin(b) * z);
      }
      c.fill();
    }
    c.restore();
  }
  /* words and lines painted flat on the ground of a row */
  function mark80(c, S, r, txt, col) {
    const z = ZG[R.lane(S, r).type] + 0.02;
    c.globalAlpha = 0.9;
    for (let x = -WD; x < WD; x += 0.8)
      quad(c, P(S, x, r + 0.02, z), P(S, x + 0.4, r + 0.02, z), P(S, x + 0.4, r + 0.13, z), P(S, x, r + 0.13, z), col);
    c.globalAlpha = 1;
  }
  function sign80(c, S, r, txt, col) {
    const z = ZG[R.lane(S, r).type] + 0.02,
      p = P(S, S.camX + ((r + 0.5 - S.camY) * SN) / CT, r + 0.5, z);
    c.save();
    c.transform(CT, -SN * SP, SN, CT * SP, p[0], p[1]);
    const f = K * 0.42;
    c.font = mgFont(f, 800);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(txt).width + f * 1.1;
    c.fillStyle = col;
    c.beginPath();
    if (c.roundRect) c.roundRect(-w / 2, -f * 0.74, w, f * 1.48, f * 0.74);
    else c.rect(-w / 2, -f * 0.74, w, f * 1.48);
    c.fill();
    c.fillStyle = '#fff';
    c.fillText(txt, 0, f * 0.04);
    c.restore();
    c.globalAlpha = 1;
  }
  const marks80 = S => {
    if (S.mk) return S.mk;
    const M = (S.mk = {});
    if (S.top0 > 3) M[S.top0] = ['Your best ' + S.top0, '#F2559A'];
    try {
      const g = games.find(x => x.id === ARS.gid),
        o = other(me),
        q = g && g.res && g.res[o];
      if (q && q.score > 3) {
        const n = String(nameOf(o) || 'Them')
          .replace(/^Bot /, '')
          .slice(0, 12);
        M[q.score] = [n + ' ' + q.score, '#3D7BFF'];
      }
    } catch (e) {
      report(e);
    }
    return M;
  };
  const say80 = (S, word, note, opt) => arcSign(S, word, note, { rank: 1, y: 0.3, ...opt }),
    bit80 = (S, n, x, y, z, cols, v) => {
      for (let i = 0; i < n; i++)
        S.parts.push({
          x,
          y,
          z,
          vx: (Math.random() - 0.5) * v,
          vy: (Math.random() - 0.5) * v,
          vz: 1.2 + Math.random() * v * 0.7,
          t: S.t,
          c: cols[i % cols.length],
        });
    };
  /* back to the last grass you stood on, with a moment of safety */
  const save80 = S => {
    const g = S.lg || [0, 0];
    S.shield = 0;
    S.safe = S.t + 1.6;
    S.q = [];
    S.hop = null;
    S.ride = null;
    bit80(S, 16, S.px, S.pr + 0.5, 0.4, ['#BDEBFF', '#fff', '#FF9CC8'], 4);
    S.px = g[0];
    S.pr = g[1];
    S.idle = 0;
    S.face = 2;
    S.cb = Math.min(S.camY, S.pr);
    say80(S, 'Saved!', 'The bubble popped', { rank: 2 });
    gnFx('pop', { pitch: 0.8 });
    navigator.vibrate?.(30);
  };
  function bub80(c, S, x, y, z, t) {
    const p = P(S, x, y + 0.42, z + 1.12),
      r = K * 1.02 + Math.sin(t / 220) * 0.25,
      on = S.shield || Math.floor(t / 110) % 2;
    if (!on) return;
    const g = c.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.35, r * 0.1, p[0], p[1], r);
    g.addColorStop(0, 'rgba(255,255,255,.05)');
    g.addColorStop(0.75, 'rgba(150,220,255,.14)');
    g.addColorStop(1, 'rgba(120,200,255,.55)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(p[0], p[1], r, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineWidth = 0.5;
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.95)';
    c.lineWidth = 1;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(p[0], p[1], r * 0.78, 3.5, 4.2);
    c.stroke();
  }
  R.hud = S => (S.shield ? 'bubble on' : `best ${Math.max(S.top || 0, S.score)}`);
  function hud80(c, S, t) {
    const H = S.H,
      im = window.arcadePicture && arcadePicture('wk_gstar');
    /* five stars fill, then the bubble */
    const w = S.shield ? 56 : 41,
      x0 = 50 - w / 2,
      y0 = 17.5;
    c.fillStyle = 'rgba(255,255,255,.94)';
    c.beginPath();
    if (c.roundRect) c.roundRect(x0, y0, w, 8.4, 4.2);
    else c.rect(x0, y0, w, 8.4);
    c.fill();
    if (S.shield) {
      c.font = mgFont(4.3, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#2A6FB0';
      c.fillText('Bubble saves you once', 50, y0 + 4.4);
    } else
      for (let i = 0; i < 5; i++) {
        const on = i < S.coins % 5,
          x = x0 + 6 + i * 7.25,
          r = on && S.t - (S.gt || -9) < 0.3 && i === (S.coins % 5) - 1 ? 4.2 : 3.1;
        if (!on) {
          c.fillStyle = '#F7D9E6';
          c.strokeStyle = '#E58FB4';
          c.lineWidth = 0.4;
          c.lineJoin = 'round';
          c.beginPath();
          for (let j = 0; j < 10; j++) {
            const z = j % 2 ? 1.45 : 2.9,
              a = -Math.PI / 2 + (j * Math.PI) / 5;
            c.lineTo(x + Math.cos(a) * z, y0 + 4.3 + Math.sin(a) * z);
          }
          c.closePath();
          c.fill();
          c.stroke();
        } else if (im) c.drawImage(im, x - r, y0 + 4.2 - r, r * 2, r * 1.92);
        else {
          c.fillStyle = '#FFD25E';
          c.beginPath();
          c.arc(x, y0 + 4.2, r * 0.8, 0, 7);
          c.fill();
        }
      }
    if (!S.started && !S.dead) {
      const T = (s, y, z, col) => {
        c.font = mgFont(z, 800);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.lineWidth = z * 0.24;
        c.strokeStyle = '#2A2D3A';
        c.strokeText(s, 50, y);
        c.fillStyle = col;
        c.fillText(s, 50, y);
      };
      T('Road Hop', H * 0.27, 17, '#fff');
      const b = Math.sin(t / 300) * 0.6;
      T('Tap to hop', H * 0.82 + b, 7, '#fff');
      T('Swipe to go left, right or back', H * 0.82 + 8 + b, 4.4, '#fff');
    }
  }
  /*
   * Cars, vans, buses and trucks. The look comes from the car's own colour and length, never from the level's random
   * numbers, so both players still get exactly the same road.
   */
  const looks = o =>
    o.look ||
    (o.look = (n =>
      o.k === 'truck'
        ? ['truck', 'bus', 'truck', 'icecream'][n % 4]
        : o.k === 'taxi'
          ? 'taxi'
          : ['car', 'car', 'police', 'pickup', 'car', 'open'][n % 6])(
      CARC.indexOf(o.col) + Math.round(o.x * 10) + 200,
    ));
  function car(c, S, o, y, dir) {
    const look = looks(o),
      x0 = o.x - o.len / 2,
      x1 = o.x + o.len / 2,
      y0 = y + 0.14,
      y1 = y + 0.86,
      z = 0.12,
      glass = '#5B7A99',
      /* from the nose of the car (0) to its tail (1), whichever way it drives */
      along = (a, b) => {
        const p = dir > 0 ? x1 - a * o.len : x0 + a * o.len,
          q = dir > 0 ? x1 - b * o.len : x0 + b * o.len;
        return [Math.min(p, q), Math.max(p, q)];
      },
      part = (a, b, ya, yb, za, zb, ...cols) => {
        const [p, q] = along(a, b);
        box(c, S, p, ya, z + za, q, yb, z + zb, ...cols);
      },
      /* flat on the side we can see */
      side = (a, b, za, zb, col) => part(a, b, y0 - 0.012, y0, za, zb, col, col, col, col);
    const w = 0.13 / o.len;
    for (const at of o.k === 'truck' ? [0.14, 0.62, 0.86] : [0.2, 0.78])
      for (const wy of [y1 - 0.18, y0 - 0.05]) {
        part(at - w, at + w, wy, wy + 0.22, -0.12, 0.15, '#2A2A30');
        if (wy < y0) part(at - w * 0.45, at + w * 0.45, wy - 0.01, wy, -0.05, 0.08, '#C9CEDA', '#C9CEDA', '#C9CEDA');
      }
    if (look === 'bus') {
      part(0, 1, y0, y1, 0, 0.98, o.col, sh(o.col, 1.12));
      side(0.03, 0.97, 0.5, 0.82, '#CFF1FF');
      for (const a of [0.2, 0.38, 0.56, 0.74]) side(a, a + 0.03, 0.48, 0.84, sh(o.col, 0.84));
      side(0, 1, 0.2, 0.28, '#FFFFFF');
      part(0.12, 0.88, y0 + 0.16, y1 - 0.16, 0.98, 1.05, '#FFFFFF', '#FFFFFF', '#E3E6EE', '#CDD2DC');
    } else if (o.k === 'truck') {
      const ice = look === 'icecream',
        body = ice ? '#FFF3E0' : '#F6F7FA';
      part(0.33, 1, y0, y1, 0, 0.98, body, body, sh(body, 0.9), sh(body, 0.78));
      if (ice) {
        side(0.44, 0.88, 0.42, 0.72, '#8ED8F0');
        for (let i = 0; i < 6; i++)
          part(0.42 + i * 0.08, 0.5 + i * 0.08, y0 - 0.1, y0, 0.72, 0.82, i % 2 ? '#FFFFFF' : '#FF7DB0');
        part(0.6, 0.72, y0 + 0.26, y1 - 0.26, 0.98, 1.2, '#E8A95B');
        part(0.57, 0.75, y0 + 0.22, y1 - 0.22, 1.2, 1.42, '#FF9CC8');
      } else {
        side(0.36, 0.97, 0.18, 0.34, o.col);
        side(0.36, 0.97, 0.4, 0.46, o.col);
      }
      part(0, 0.3, y0, y1, 0, 0.62, o.col);
      part(0.03, 0.28, y0 + 0.07, y1 - 0.07, 0.62, 0.74, sh(o.col, 1.12));
      side(0.05, 0.22, 0.32, 0.56, glass);
    } else {
      const col = look === 'taxi' ? '#F7D14C' : look === 'police' ? '#FFFFFF' : o.col;
      part(0, 1, y0, y1, 0, 0.42, col);
      side(0, 1, 0, 0.09, sh(col, 0.62));
      if (look === 'police') side(0.3, 0.72, 0.09, 0.42, '#3F5FD0');
      if (look === 'open') {
        part(0.36, 0.86, y0 + 0.1, y1 - 0.1, 0.42, 0.44, '#7A4B3A');
        part(0.32, 0.36, y0 + 0.08, y1 - 0.08, 0.42, 0.68, '#CFF1FF');
        for (const a of [0.52, 0.76]) part(a, a + 0.07, y0 + 0.16, y1 - 0.16, 0.42, 0.62, '#FFE9D2');
      } else {
        const [ca, cb] = look === 'pickup' ? [0.24, 0.56] : [0.27, 0.86],
          top = look === 'police' ? '#FFFFFF' : sh(col, 1.1);
        part(ca, cb, y0 + 0.08, y1 - 0.08, 0.42, 0.76, glass, top, glass, sh(glass, 0.8));
        part((ca + cb) / 2 - 0.02, (ca + cb) / 2 + 0.03, y0 + 0.07, y0 + 0.08, 0.42, 0.76, col);
        part(ca + 0.02, cb - 0.02, y0 + 0.1, y1 - 0.1, 0.76, 0.8, top);
        if (look === 'pickup') part(0.62, 0.96, y0 + 0.1, y1 - 0.1, 0.42, 0.43, '#4A4550');
      }
      if (look === 'taxi') part(0.48, 0.66, y + 0.38, y + 0.62, 0.8, 0.92, '#2B2B2B');
      if (look === 'police') {
        const on = Math.floor(performance.now() / 160) % 2;
        part(0.5, 0.62, y0 + 0.14, y + 0.5, 0.8, 0.92, on ? '#FF5A6E' : '#8E2A3A');
        part(0.5, 0.62, y + 0.5, y1 - 0.14, 0.8, 0.92, on ? '#2D4DA8' : '#6FA0FF');
      }
    }
    /* lights, front and back */
    for (const ly of [y0 + 0.04, y1 - 0.2]) {
      part(-0.012, 0.02, ly, ly + 0.16, 0.2, 0.32, '#FFF6B0', '#FFF6B0', '#FFF6B0', '#FFF6B0');
      part(0.985, 1.01, ly, ly + 0.16, 0.2, 0.32, '#E8384A', '#E8384A', '#E8384A', '#E8384A');
    }
  }
  function log(c, S, o, y) {
    const z = ZG.river,
      x0 = o.x - o.len / 2,
      x1 = o.x + o.len / 2;
    box(c, S, x0, y + 0.16, z - 0.08, x1, y + 0.84, z + 0.22, G.log, G.logTop, '#7A3E38', '#6A3530');
    box(c, S, x0 - 0.01, y + 0.24, z, x0, y + 0.76, z + 0.16, G.logEnd);
    box(c, S, x0 - 0.02, y + 0.38, z + 0.04, x0 - 0.01, y + 0.62, z + 0.12, '#A86C4C', '#A86C4C', '#A86C4C', '#A86C4C');
    if (o.len > 2) box(c, S, x1 - 0.75, y + 0.5, z + 0.22, x1 - 0.3, y + 0.8, z + 0.27, '#7CC75A');
    for (let k = 1; k < o.len; k++) {
      const p = P(S, x0 + k, y + 0.16, z + 0.22),
        q = P(S, x0 + k, y + 0.84, z + 0.22);
      c.strokeStyle = 'rgba(90,40,35,.35)';
      c.lineWidth = 0.25;
      c.beginPath();
      c.moveTo(p[0], p[1]);
      c.lineTo(q[0], q[1]);
      c.stroke();
    }
  }
  function pad(c, S, o, y, t) {
    const z = ZG.river + 0.02,
      b = Math.sin(t / 500 + o.x) * 0.02;
    box(
      c,
      S,
      o.x - 0.36,
      y + 0.16,
      z + b - 0.04,
      o.x + 0.36,
      y + 0.84,
      z + b + 0.04,
      G.pad,
      G.pad,
      '#21A85A',
      '#1C914D',
    );
    const a = P(S, o.x, y + 0.5, z + b + 0.05),
      d = P(S, o.x + 0.36, y + 0.42, z + b + 0.05),
      e = P(S, o.x + 0.36, y + 0.58, z + b + 0.05);
    c.fillStyle = G.water;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(d[0], d[1]);
    c.lineTo(e[0], e[1]);
    c.fill();
    if (h80(o.x, y) < 0.5) {
      box(c, S, o.x - 0.24, y + 0.58, z + b + 0.04, o.x - 0.02, y + 0.78, z + b + 0.13, '#FF9CC8');
      box(c, S, o.x - 0.17, y + 0.64, z + b + 0.13, o.x - 0.09, y + 0.72, z + b + 0.18, '#FFE27A');
    }
  }
  function rock(c, S, x, y) {
    const z = ZG.grass;
    box(c, S, x - 0.34, y + 0.2, z, x + 0.3, y + 0.78, z + 0.4, '#A497C2', '#B9ADD8', '#9083B0', '#7A6D9A');
    box(c, S, x - 0.2, y + 0.3, z + 0.4, x + 0.14, y + 0.64, z + 0.56, '#ADA0CB', '#C3B8E0', '#9A8DB9', '#84779F');
  }
  function catM(c, S, x, y, z, face, sq, flat) {
    /* our blocky white cat (until the 3D character is ready) */
    const W = '#F7F7F7',
      hz = sq,
      fl = flat ? 0.15 : 1,
      dx = face === 1 ? 0.06 : face === -1 ? -0.06 : 0;
    if (flat) {
      box(c, S, x - 0.42, y + 0.1, z, x + 0.42, y + 0.9, z + 0.1, W, W, '#E2E2E2', '#CFCFCF');
      box(c, S, x - 0.1, y + 0.08, z + 0.1, x + 0.1, y + 0.1, z + 0.12, '#F28BA8');
      return;
    }
    box(c, S, x - 0.26, y + 0.25, z, x - 0.12, y + 0.4, z + 0.12, W);
    box(c, S, x + 0.12, y + 0.25, z, x + 0.26, y + 0.4, z + 0.12, W);
    box(c, S, x + 0.18, y + 0.62, z + 0.2 * hz, x + 0.3, y + 0.74, z + 0.55 * hz, '#E8E8E8');
    box(c, S, x - 0.28, y + 0.28, z + 0.1, x + 0.28, y + 0.78, z + 0.42 * hz * fl, W, W, '#E6E6E6', '#D2D2D2');
    const h0 = z + 0.36 * hz;
    box(c, S, x - 0.27 + dx, y + 0.18, h0, x + 0.27 + dx, y + 0.62, h0 + 0.4 * hz, W, W, '#EDEDED', '#D6D6D6');
    box(c, S, x - 0.25 + dx, y + 0.36, h0 + 0.4 * hz, x - 0.11 + dx, y + 0.5, h0 + 0.54 * hz, W);
    box(c, S, x + 0.11 + dx, y + 0.36, h0 + 0.4 * hz, x + 0.25 + dx, y + 0.5, h0 + 0.54 * hz, W);
    box(c, S, x - 0.21 + dx, y + 0.4, h0 + 0.4 * hz, x - 0.15 + dx, y + 0.46, h0 + 0.48 * hz, '#F28BA8');
    box(c, S, x + 0.15 + dx, y + 0.4, h0 + 0.4 * hz, x + 0.21 + dx, y + 0.46, h0 + 0.48 * hz, '#F28BA8');
    if (face !== 2) {
      box(
        c,
        S,
        x - 0.16 + dx,
        y + 0.17,
        h0 + 0.2 * hz,
        x - 0.08 + dx,
        y + 0.18,
        h0 + 0.3 * hz,
        '#1E1E1E',
        '#1E1E1E',
        '#1E1E1E',
      );
      box(
        c,
        S,
        x + 0.08 + dx,
        y + 0.17,
        h0 + 0.2 * hz,
        x + 0.16 + dx,
        y + 0.18,
        h0 + 0.3 * hz,
        '#1E1E1E',
        '#1E1E1E',
        '#1E1E1E',
      );
      box(
        c,
        S,
        x - 0.04 + dx,
        y + 0.16,
        h0 + 0.11 * hz,
        x + 0.04 + dx,
        y + 0.17,
        h0 + 0.17 * hz,
        '#F28BA8',
        '#F28BA8',
        '#F28BA8',
      );
    }
  }
  /* the player's own 3D character, seen from behind. RHF = frames per look */
  const RHV = { 2: Math.PI + 0.35, 1: Math.PI / 2 + 0.3, '-1': -Math.PI / 2 + 0.3, 0: 0.35 };
  let RHF = null,
    RHK = '',
    RHX = false,
    RHT = 0;
  function rhLoad() {
    if (RHX) return null;
    let ch;
    try {
      ch = CH.get(me);
    } catch (e) {
      report(e);
    }
    if (!ch) return null;
    const k = JSON.stringify(ch);
    if (k === RHK) return RHF && RHF.ok ? RHF : null;
    RHK = k;
    const o = (RHF = { ok: 0 });
    (async () => {
      let hit = 1;
      for (const f in RHV)
        for (const n of ['s', 'h'])
          if (hit) {
            const c = await KeptPictures.get(k, 'rh' + n + f);
            if (c) o[n + f] = c;
            else hit = 0;
          }
      if (hit) {
        o.ok = 1;
        return;
      }
      const G3 = window.Models3d ? await window.Models3d() : null;
      if (!G3) {
        RHX = true;
        return;
      }
      const L = G3.look(JSON.parse(k));
      await G3.preload({ c3: L });
      for (const f in RHV) {
        for (const [n, an, tt] of [
          ['s', 'idle', 0.4],
          ['h', 'run', 0.2],
        ]) {
          const im = G3.snapshot({ c3: G3.look(JSON.parse(k)) }, { w: 260, h: 280, anim: an, t: tt, yaw: RHV[f] });
          o[n + f] = im;
          KeptPictures.put(k, 'rh' + n + f, im);
          await new Promise(r => setTimeout(r, 20));
        }
      }
      o.ok = 1;
    })().catch(e => {
      RHX = true;
      console.warn('road hop', e && e.message);
    });
    return null;
  }
  function heroM(c, S, x, y, z, face, sq, flat, hop) {
    const F = rhLoad();
    if (!F) {
      if (RHX || performance.now() - (RHT = RHT || performance.now()) > 3500) catM(c, S, x, y, z, face, sq, flat);
      return;
    }
    const im = F[(hop ? 'h' : 's') + face] || F.s2,
      p = P(S, x, y + 0.42, z),
      h = 24.5,
      k = h / 218,
      w = 260 * k,
      HH = 280 * k;
    c.save();
    c.translate(p[0], p[1]);
    if (flat) c.scale(1.35, 0.2);
    else c.scale(1 / Math.sqrt(sq), sq);
    c.drawImage(im, -w / 2, -HH * 0.913, w, HH);
    c.restore();
  }
  function eagle(c, S, x, y, z) {
    box(c, S, x - 1.6, y + 0.3, z + 0.2, x - 0.3, y + 0.9, z + 0.32, '#5B3A22');
    box(c, S, x + 0.3, y + 0.3, z + 0.2, x + 1.6, y + 0.9, z + 0.32, '#5B3A22');
    box(c, S, x - 0.35, y + 0.1, z, x + 0.35, y + 1.1, z + 0.5, '#6B4426');
    box(c, S, x - 0.28, y - 0.25, z + 0.25, x + 0.28, y + 0.2, z + 0.75, '#F5F5F5');
    box(c, S, x - 0.1, y - 0.42, z + 0.38, x + 0.1, y - 0.25, z + 0.52, '#F2B632');
  }
  function trainM(c, S, x0, x1, y, dir) {
    const z = ZG.rail + 0.1;
    let k = 0;
    for (let x = x0; x < x1 - 0.1; x += 2.6, k++) {
      const xe = Math.min(x1, x + 2.45),
        eng = dir > 0 ? xe >= x1 - 0.01 : k === 0;
      const col = eng ? '#2668C9' : '#2F7BE0';
      box(c, S, x, y + 0.1, z, xe, y + 0.9, z + 1.05, col);
      box(c, S, x + 0.2, y + 0.09, z + 0.55, xe - 0.2, y + 0.1, z + 0.85, '#BFEFFF', '#BFEFFF', '#BFEFFF');
      box(c, S, x + 0.1, y + 0.18, z + 1.05, xe - 0.1, y + 0.82, z + 1.15, sh(col, 1.15));
    }
  }
  function signal(c, S, x, y, on, t) {
    const z = ZG.grass;
    for (let k = 0; k < 6; k++) {
      const col = k % 2 ? '#E8473B' : '#F4F4F4';
      box(c, S, x - 0.06, y + 0.86, z + k * 0.2, x + 0.06, y + 0.98, z + k * 0.2 + 0.2, col);
    }
    const bl = on && Math.floor(t / 180) % 2;
    box(c, S, x - 0.22, y + 0.84, z + 1.05, x + 0.22, y + 0.98, z + 1.35, '#1E1E1E');
    box(
      c,
      S,
      x - 0.18,
      y + 0.83,
      z + 1.1,
      x - 0.03,
      y + 0.84,
      z + 1.28,
      bl ? '#FF3B30' : '#5A1A18',
      '#5A1A18',
      '#5A1A18',
    );
    box(
      c,
      S,
      x + 0.03,
      y + 0.83,
      z + 1.1,
      x + 0.18,
      y + 0.84,
      z + 1.28,
      on && !bl ? '#FF3B30' : '#5A1A18',
      '#5A1A18',
      '#5A1A18',
    );
  }
  /* input: tap = hop forward, swipe = hop that way */
  R.down = function (S, p) {
    S.p0 = { x: p.x, y: p.y };
    S.squash = 1;
  };
  R.up = function (S, p) {
    const a = S.p0;
    S.p0 = null;
    S.squash = 0;
    if (!a || S.dead) return;
    const dx = p.x - a.x,
      dy = p.y - a.y;
    let m = [0, 1];
    if (Math.hypot(dx, dy) > 5) {
      if (Math.abs(dx) > Math.abs(dy)) m = [Math.sign(dx), 0];
      else m = dy > 0 ? [0, -1] : [0, 1];
    }
    if (S.q.length < 2) S.q.push(m);
  };
  R.blocked = function (S, c, r) {
    if (Math.abs(c) > IN) return true;
    const L = this.lane(S, r);
    return L.type === 'grass' && !!L.trees[c];
  };
  R.startHop = function (S, m) {
    let x0 = S.px,
      x1 = S.px + m[0],
      r1 = S.pr + m[1];
    S.face = m[0] ? m[0] : m[1] > 0 ? 2 : 0;
    const L1 = this.lane(S, r1);
    if (L1.type !== 'river') x1 = Math.round(x1);
    if (L1.type !== 'river' && this.blocked(S, x1, r1)) {
      S.hop = { x0, x1: x0, r0: S.pr, r1: S.pr, t: 0, d: 0.1, bump: 1 };
      return;
    }
    if (Math.abs(x1) > IN + 0.4 && L1.type !== 'river') {
      S.hop = { x0, x1: x0, r0: S.pr, r1: S.pr, t: 0, d: 0.1, bump: 1 };
      return;
    }
    S.ride = null;
    S.hop = { x0, x1, r0: S.pr, r1, t: 0, d: 0.13 };
    S.idle = 0;
    S.started = 1;
    gnFx('tick', { pitch: 1.4 });
  };
  R.land = function (S) {
    const H = S.hop;
    S.hop = null;
    S.px = H.x1;
    S.pr = H.r1;
    const L = this.lane(S, S.pr);
    if (L.type === 'river') {
      const o = L.items.find(o => Math.abs(S.px - o.x) < o.len / 2 + 0.12);
      if (!o) return this.die(S, 'water');
      if (o.k === 'pad') S.px = o.x;
      else {
        const left = o.x - o.len / 2;
        S.px = left + 0.5 + Math.max(0, Math.min(o.len - 1, Math.round(S.px - left - 0.5)));
      }
      S.ride = o;
      S.rideOff = S.px - o.x;
    } else S.ride = null;
    if (L.coins && L.coins[Math.round(S.px)] && L.type !== 'river') {
      delete L.coins[Math.round(S.px)];
      S.coins++;
      S.gt = S.t;
      bit80(S, 7, S.px, S.pr + 0.5, 0.5, ['#FFD25E', '#fff'], 3);
      if (S.coins % 5 === 0) {
        S.shield = 1;
        say80(S, 'Bubble!', 'It saves you once', { rank: 2 });
        gnFx('ding', { pitch: 1.4 });
      } else {
        gnFx('ding');
      }
    }
    if (L.type === 'grass') S.lg = [Math.round(S.px), S.pr];
    if (L.type !== 'river') bit80(S, 4, S.px, S.pr + 0.4, 0.12, [B80[bi80(S.pr)].g[1], '#fff'], 1.6);
    if (S.pr > S.best) {
      const b0 = bi80(S.best),
        b1 = bi80(S.pr);
      if (b0 !== b1) {
        say80(S, B80[b1].n, `${S.pr} hops`);
        gnFx('pop');
      } else if (S.top0 > 3 && S.pr === S.top0 + 1) {
        say80(S, 'New best!', `${S.pr} hops`, { rank: 2 });
        gnFx('ding', { pitch: 1.3 });
      }
      S.best = S.pr;
      S.score = S.best;
      const rival = S.passed ? null : arcRival();
      if (rival && rival.score > 3 && S.score > rival.score) {
        S.passed = 1;
        say80(S, 'You are ahead!', `${rival.name} got ${rival.score}`, { rank: 3, ms: 1700 });
      }
      if (S.score > S.top) {
        S.top = S.score;
        LSS('gn-rh-top', S.top);
      }
    }
  };
  const OUT = { car: 'Splat!', train: 'Choo choo!', water: 'Splash!', eagle: 'Too slow!' };
  R.endMs = 1300;
  R.die = function (S, k) {
    if (S.dead || (S.safe > S.t && k === 'eagle')) return;
    if (S.shield && k !== 'eagle') return save80(S);
    if (k === 'car' || k === 'train') bit80(S, 14, S.px, S.pr + 0.5, 0.5, ['#fff', '#FFD25E', '#FF9CC8'], 5);
    S.dead = { k, t: S.t, x: S.px, r: S.pr };
    say80(
      S,
      OUT[k],
      `${S.best} ${S.best === 1 ? 'hop' : 'hops'}${S.best > S.top0 && S.top0 > 3 ? ', your best yet' : ''}`,
      {
        rank: 9,
        ms: 4000,
      },
    );
    S.q = [];
    S.hop = null;
    if (k === 'car' || k === 'train') {
      gnFx('thunk');
      gnImpact('heavy');
    } else gnFx('swish');
    if (k === 'water')
      for (let i = 0; i < 14; i++)
        S.parts.push({
          x: S.px,
          y: S.pr + 0.5,
          z: ZG.river,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 1.4,
          vz: 2 + Math.random() * 2.5,
          t: S.t,
        });
  };
  R.step = function (S, dt) {
    for (let r = Math.floor(S.camY) - 8; r < S.camY + 26; r++) {
      const L = this.lane(S, r);
      if (L.sp)
        for (const o of L.items) {
          o.x += L.sp * dt;
          if (L.sp > 0 && o.x - o.len / 2 > WD + 2) o.x -= L.span;
          if (L.sp < 0 && o.x + o.len / 2 < -WD - 2) o.x += L.span;
        }
      if (L.type === 'rail') {
        if (!L.train) {
          L.next -= dt;
          if (L.next <= 0) {
            L.train = { x: L.tdir > 0 ? -WD - 30 : WD + 30, len: 5 * 2.6, sp: 28 * L.tdir };
            L.next = L.gap[0] + Math.random() * L.gap[1];
          }
        } else {
          L.train.x += L.train.sp * dt;
          if (L.tdir > 0 ? L.train.x - L.train.len > WD + 4 : L.train.x + L.train.len < -WD - 4) L.train = null;
        }
        L.warn = (!!L.train && (L.tdir > 0 ? L.train.x < -WD : L.train.x > WD)) || (!L.train && L.next < 1.3);
        if (L.warn && !L.dinged && Math.abs(r - S.pr) < 6) {
          L.dinged = 1;
          gnFx('ding', { pitch: 0.7 });
        }
        if (!L.warn) L.dinged = 0;
      }
    }
    S.parts = S.parts.filter(q => {
      q.vz -= 9 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      return q.z > ZG.river - 0.2;
    });
    if (S.dead) {
      if (S.dead.k === 'eagle') {
        S.dead.ey = (S.dead.ey == null ? S.pr + 9 : S.dead.ey) - dt * 16;
        if (S.dead.ey < S.pr - 1) S.dead.gone = 1;
      }
      if (S.t - S.dead.t > 1.3) S.over = true;
      this.cam(S, dt, 1);
      return;
    }
    if (S.hop) {
      S.hop.t += dt;
      if (S.hop.t >= S.hop.d) {
        if (S.hop.bump) S.hop = null;
        else this.land(S);
      }
    }
    if (!S.hop && !S.dead && S.q.length) this.startHop(S, S.q.shift());
    if (S.dead) return;
    if (S.ride && !S.hop) {
      S.px = S.ride.x + S.rideOff;
      if (Math.abs(S.px) > IN + 0.9) return this.die(S, 'water');
    }
    if (!S.hop) S.idle += dt;
    /* hits: the row you are in (mid hop: the row you are hopping into once past halfway) */
    const H = S.hop,
      cr = H ? (H.t / H.d > 0.45 ? H.r1 : H.r0) : S.pr,
      cx = H ? H.x0 + (H.x1 - H.x0) * Math.min(1, H.t / H.d) : S.px,
      L = this.lane(S, cr);
    if (!(S.safe > S.t) && L.type === 'road' && L.items.some(o => Math.abs(cx - o.x) < o.len / 2 + 0.2)) {
      S.px = cx;
      S.pr = cr;
      return this.die(S, 'car');
    }
    if (!(S.safe > S.t) && L.type === 'rail' && L.train) {
      const a = L.tdir > 0 ? L.train.x - L.train.len : L.train.x,
        b = a + L.train.len;
      if (cx > a - 0.3 && cx < b + 0.3) {
        S.px = cx;
        S.pr = cr;
        return this.die(S, 'train');
      }
    }
    if (S.started && (S.idle > 7 || S.pr < S.camY - 4.6)) {
      this.die(S, 'eagle');
      return;
    }
    this.cam(S, dt, 0);
  };
  R.cam = function (S, dt, dead) {
    if (S.cb != null) {
      S.camY += (S.cb - S.camY) * Math.min(1, dt * 7);
      if (S.camY - S.cb < 0.15) S.cb = null;
      S.camX += (S.px * 0.7 - S.camX) * Math.min(1, dt * 4);
      return;
    }
    const ty = S.pr + (S.hop && !dead ? (S.hop.r1 - S.hop.r0) * Math.min(1, S.hop.t / S.hop.d) : 0);
    if (S.started && !dead) {
      S.auto = Math.min(0.8, 0.24 + S.best / 450);
      S.camY += S.auto * dt;
    }
    if (ty > S.camY) S.camY += (ty - S.camY) * Math.min(1, dt * 3.2);
    S.camX += (S.px * 0.7 - S.camX) * Math.min(1, dt * 2.5);
  };
  /* draw */
  R.draw = function (c, S, t) {
    const H = S.H;
    K = 12.8;
    OX = 50;
    OY = H * 0.66;
    rbSee(c, H);
    c.fillStyle = B80[bi80(S.camY)].g[0];
    c.fillRect(0, 0, 100, H);
    const rf = Math.floor(S.camY + 17),
      rn = Math.floor(S.camY - 9),
      rows = [];
    for (let r = rf; r >= rn; r--) rows.push(r);
    /* each lane, far to near: its ground slab, shadows on it, then the things in it */
    for (const r of rows) {
      {
        const L = this.lane(S, r),
          z = ZG[L.type],
          a = -WD - 1,
          b = WD + 1;
        const Q = B80[bi80(r)];
        let col =
          L.type === 'grass' ? Q.g[((r % 2) + 2) % 2] : L.type === 'road' ? Q.road : L.type === 'rail' ? G.rail : Q.w;
        if (L.type === 'river') {
          box(c, S, a, r, -0.9, b, r + 1, z, Q.w, Q.w, Q.wd, Q.wd);
        } else
          box(
            c,
            S,
            a,
            r,
            -0.9,
            b,
            r + 1,
            z,
            col,
            col,
            L.type === 'grass' ? Q.gf : L.type === 'road' ? Q.rf : '#3F3A4B',
            col,
          );
        if (L.type === 'grass')
          for (let x = -IN - 2; x <= IN + 2; x++) {
            const h = h80(x * 3, r);
            if (h < 0.34 && !L.trees[x]) {
              const X = x - 0.3 + h * 1.6,
                Y = r + 0.2 + h80(r, x) * 0.55;
              box(c, S, X, Y, z, X + 0.13, Y + 0.13, z + 0.09, Q.fl[Math.floor(h * 30) % 3]);
            }
          }
        const mk = marks80(S)[r];
        if (mk) S.mq = (S.mq || []).concat([[r, mk]]);
        if (L.type === 'road') {
          const nx = this.lane(S, r + 1);
          if (nx.type === 'road') {
            c.fillStyle = G.line;
            for (let x = -WD; x < WD; x += 1.6) {
              quad(
                c,
                P(S, x, r + 0.97, 0),
                P(S, x + 0.8, r + 0.97, 0),
                P(S, x + 0.8, r + 1.03, 0),
                P(S, x, r + 1.03, 0),
                Q.ln,
              );
            }
          }
        }
        if (L.type === 'rail') {
          for (let x = -WD; x < WD; x += 0.55) box(c, S, x, r + 0.12, z, x + 0.2, r + 0.88, z + 0.05, G.sleeper);
          [0.3, 0.66].forEach(yy =>
            box(c, S, a, r + yy, z + 0.05, b, r + yy + 0.05, z + 0.12, G.steel, '#DCDFE8', '#9DA1AD', '#9DA1AD'),
          );
          if (L.warn) {
            c.globalAlpha = 0.28 + 0.22 * Math.abs(Math.sin(t / 160));
            quad(
              c,
              P(S, a, r + 0.08, z + 0.13),
              P(S, b, r + 0.08, z + 0.13),
              P(S, b, r + 0.92, z + 0.13),
              P(S, a, r + 0.92, z + 0.13),
              '#FF2A1F',
            );
            c.globalAlpha = 1;
          }
        }
        if (L.type === 'river') {
          const nb = this.lane(S, r - 1),
            nx = this.lane(S, r + 1);
          c.globalAlpha = 0.85;
          if (nb.type !== 'river')
            for (let x = -WD; x < WD; x += 1.1) {
              const o = (Math.sin(t / 600 + x * 1.7) + 1) * 0.08;
              quad(
                c,
                P(S, x, r, z + 0.01),
                P(S, x + 0.7, r, z + 0.01),
                P(S, x + 0.7, r + 0.12 + o, z + 0.01),
                P(S, x, r + 0.12 + o, z + 0.01),
                G.foam,
              );
            }
          if (nx.type !== 'river')
            for (let x = -WD + 0.5; x < WD; x += 1.3) {
              const o = (Math.sin(t / 700 + x) + 1) * 0.07;
              quad(
                c,
                P(S, x, r + 0.86 - o, z + 0.01),
                P(S, x + 0.8, r + 0.86 - o, z + 0.01),
                P(S, x + 0.8, r + 1, z + 0.01),
                P(S, x, r + 1, z + 0.01),
                G.foam,
              );
            }
          for (const fx of L.foam || [])
            for (let yy = 0; yy < 1; yy += 0.2) {
              const w = 0.22 + 0.14 * Math.sin(t / 260 + yy * 9 + fx * 3),
                o = 0.08 * Math.sin(t / 340 + yy * 5);
              quad(
                c,
                P(S, fx - w + o, r + yy, z + 0.01),
                P(S, fx + w + o, r + yy, z + 0.01),
                P(S, fx + w * 0.7 + o, r + yy + 0.2, z + 0.01),
                P(S, fx - w * 0.7 + o, r + yy + 0.2, z + 0.01),
                G.foam,
              );
            }
          c.globalAlpha = 1;
        }
      }
      if (S.mq) {
        S.mq.forEach(q => mark80(c, S, q[0], q[1][0], q[1][1]));
        S.mr = S.mq;
        S.mq = null;
      }
      {
        const L = this.lane(S, r);
        if (L.type === 'grass')
          for (const k in L.trees) {
            const x = +k;
            shadow(
              c,
              S,
              x - 0.34,
              r + 0.16,
              x + 0.34,
              r + 0.84,
              L.trees[k] < 0 ? 0.45 : 0.6 + L.trees[k] * 0.55,
              ZG.grass + 0.001,
            );
          }
        if (L.type === 'road')
          for (const o of L.items)
            shadow(c, S, o.x - o.len / 2, r + 0.14, o.x + o.len / 2, r + 0.86, o.k === 'truck' ? 1 : 0.7, 0.001);
      }
      {
        const L = this.lane(S, r),
          obj = [];
        if (L.type === 'river') for (const o of L.items) o.k === 'log' ? log(c, S, o, r) : pad(c, S, o, r, t);
        if (L.type === 'grass') {
          for (const k in L.trees)
            obj.push([
              +k,
              () => {
                const n = S.pr - r,
                  q = r >= 0 && n > 0 && n < 4 && Math.abs(+k - S.px + n * 0.36) < 1.3;
                if (q) c.globalAlpha = 0.4;
                L.trees[k] < 0 ? rock(c, S, +k, r) : tree(c, S, +k, r, L.trees[k]);
                if (q) c.globalAlpha = 1;
              },
            ]);
          const nx = this.lane(S, r + 1);
          if (nx.type === 'rail') obj.push([nx.sig, () => signal(c, S, nx.sig, r, nx.warn, t)]);
        }
        for (const k in L.coins) obj.push([+k, () => coin(c, S, +k, r, t)]);
        if (L.type === 'road') for (const o of L.items) obj.push([o.x, () => car(c, S, o, r, L.dir)]);
        if (L.type === 'rail' && L.train) {
          const a = L.tdir > 0 ? L.train.x - L.train.len : L.train.x;
          obj.push([a + L.train.len / 2, () => trainM(c, S, a, a + L.train.len, r, L.tdir)]);
        }
        const D = S.dead,
          pv = D ? D.r : S.hop ? (S.hop.t / S.hop.d > 0.5 ? S.hop.r1 : S.hop.r0) : S.pr;
        if (pv === r && !(D && (D.k === 'water' || (D.k === 'eagle' && D.gone)))) {
          let x = S.px,
            y = S.pr,
            z = ZG[this.lane(S, S.pr).type] + (S.ride ? 0.18 : 0),
            sq = S.squash ? 0.72 : 1;
          if (S.hop) {
            const f = Math.min(1, S.hop.t / S.hop.d);
            x = S.hop.x0 + (S.hop.x1 - S.hop.x0) * f;
            y = S.hop.r0 + (S.hop.r1 - S.hop.r0) * f;
            const z0 = ZG[this.lane(S, S.hop.r0).type],
              z1 = ZG[this.lane(S, S.hop.r1).type];
            z = z0 + (z1 - z0) * f + Math.sin(f * Math.PI) * 0.5;
            sq = 1.08;
          }
          if (D && D.k === 'eagle' && D.ey != null && D.ey < y + 0.3) ((z += (y + 0.3 - D.ey) * 0.6), (y = D.ey - 0.3));
          obj.push([
            x - 0.001,
            () => {
              if (!D || D.k === 'eagle')
                ((c.fillStyle = 'rgba(0,0,0,.2)'),
                  quad(
                    c,
                    P(S, x - 0.3, y + 0.22, ZG[L.type] + 0.002),
                    P(S, x + 0.32, y + 0.22, ZG[L.type] + 0.002),
                    P(S, x + 0.32, y + 0.78, ZG[L.type] + 0.002),
                    P(S, x - 0.3, y + 0.78, ZG[L.type] + 0.002),
                    'rgba(0,0,0,.2)',
                  ));
              heroM(c, S, x, y, z, S.face, sq, D && (D.k === 'car' || D.k === 'train'), !!S.hop);
              if (S.shield || S.safe > S.t) bub80(c, S, x, y, z, t);
            },
          ]);
        }
        if (S.mr && r > S.pr) {
          S.mr.forEach(q => sign80(c, S, q[0], q[1][0], q[1][1]));
          S.mr = null;
        }
        obj.sort((a, b) => b[0] - a[0]).forEach(o => o[1]());
        S.mr = null;
      }
    }
    S.parts.forEach(q =>
      box(
        c,
        S,
        q.x - 0.07,
        q.y - 0.07,
        q.z,
        q.x + 0.07,
        q.y + 0.07,
        q.z + 0.14,
        q.c || '#FFFFFF',
        q.c || '#FFFFFF',
        q.c || '#DFF7FF',
        q.c || '#C9EEFA',
      ),
    );
    if (S.dead && S.dead.k === 'eagle' && S.dead.ey != null) eagle(c, S, S.dead.x, S.dead.ey, 2.2);
    hud80(c, S, t);
  };
})();
