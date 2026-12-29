/*
 * p4: scenery that changes the further you get in Snake, Sky Hopper, Piano Tiles and Paintball Rush.
 * Put one game back: set its name to 0 in ON below.
 */
(() => {
  const ON = { snake: 1, hopper: 1, piano: 1, paint: 1 };
  const RM = () => {
      return LESS_MOTION;
    },
    Z = (window.ArcadeScenery = { on: ON });
  const lg = (g, x0, y0, x1, y1, ...s) => {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c));
    return q;
  };
  const circ = (g, x, y, r, f) => {
      if (f) g.fillStyle = f;
      g.beginPath();
      g.arc(x, y, Math.max(0, r), 0, 7);
      g.fill();
    },
    ell = (g, x, y, a, b, f, r) => {
      if (f) g.fillStyle = f;
      g.beginPath();
      g.ellipse(x, y, a, b, r || 0, 0, 7);
      g.fill();
    },
    poly = (g, f, ...p) => {
      g.fillStyle = f;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
      g.fill();
    },
    rr = (g, x, y, w, h, r, f) => {
      if (f) g.fillStyle = f;
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    };
  const petal = (g, x, y, r, col, n, mid) => {
    g.fillStyle = col;
    for (let i = 0; i < (n || 5); i++) {
      const a = (i * 6.283) / (n || 5);
      g.beginPath();
      g.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.56, 0, 7);
      g.fill();
    }
    circ(g, x, y, r * 0.4, mid || '#FFD25E');
  };
  const flake = (g, x, y, r, col) => {
    g.strokeStyle = col;
    g.lineWidth = r * 0.2;
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3 + 0.3,
        X = Math.cos(a) * r,
        Y = Math.sin(a) * r;
      g.beginPath();
      g.moveTo(x - X, y - Y);
      g.lineTo(x + X, y + Y);
      g.stroke();
    }
  };
  const starfish = (g, x, y, r, a, col) => {
    g.fillStyle = col;
    g.strokeStyle = col;
    g.lineJoin = 'round';
    g.lineWidth = r * 0.35;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const q = i % 2 ? r * 0.42 : r,
        b = a + (i * Math.PI) / 5;
      g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q);
    }
    g.closePath();
    g.fill();
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const b = a + (i * Math.PI) / 2.5;
      circ(g, x + Math.cos(b) * r * 0.55, y + Math.sin(b) * r * 0.55, r * 0.1, 'rgba(255,255,255,.7)');
    }
  };
  /* a painted picture per zone; only the zone you are in and the one you left are kept */
  const layer = (S, id, w, h, k, paint) => {
    const L = S._zc || (S._zc = {}),
      K = id + '|' + w + '|' + h.toFixed(1) + '|' + k.toFixed(2);
    if (!L[K]) {
      const v = (L[K] = document.createElement('canvas'));
      v.width = Math.ceil(w * k);
      v.height = Math.ceil(h * k);
      const g = v.getContext('2d');
      g.setTransform(k, 0, 0, k, 0, 0);
      paint(g);
      const ks = Object.keys(L);
      if (ks.length > 2) {
        const o = ks[0];
        L[o].width = 0;
        delete L[o];
      }
    }
    return L[K];
  };
  /* the new zone opens out in a circle from (ox,oy) */
  const show = (c, S, t, id, pic, x, y, w, h, ox, oy) => {
    if (S._zi == null) S._zi = id;
    if (id !== S._zi) {
      S._zp = S._zi;
      S._zi = id;
      S._zt = t;
    }
    const e = S._zp == null ? 1 : (t - S._zt) / 900;
    if (e < 1) {
      c.drawImage(pic(S._zp), x, y, w, h);
      c.save();
      if (RM()) c.globalAlpha = e;
      else {
        const r = (1 - Math.pow(1 - e, 2)) * Math.hypot(100, S.H);
        c.fillStyle = 'rgba(255,255,255,' + 0.75 * (1 - e) + ')';
        c.beginPath();
        c.arc(ox, oy, r + 2.4, 0, 7);
        c.fill();
        c.beginPath();
        c.arc(ox, oy, r, 0, 7);
        c.clip();
      }
      c.drawImage(pic(id), x, y, w, h);
      c.restore();
    } else {
      S._zp = null;
      c.drawImage(pic(id), x, y, w, h);
    }
  };
  const say = (S, id, name, y) => {
    if (S._zn == null) {
      S._zn = id;
      return;
    }
    if (S._zn !== id) {
      S._zn = id;
      arcPop(S, name, 50, y, '#fff', true);
      playEffect('chime', { vol: 0.45, pitch: 1.1 });
    }
  };
  const px = () => ARS.k * ARS.dpr;

  /* Snake: garden, lagoon, blossom park, snow, moonlight */
  const OY = 17,
    CO = 13,
    SN = [
      ['Garden'],
      ['Lagoon', '#F6DFA6', '#E9C982', '#C6F0EE', '#B2E6E8', 'rgba(40,130,150,.30)'],
      ['Blossom Park', '#D77FB4', '#B85F9C', '#EBDDF9', '#DFCDF3', 'rgba(120,70,160,.28)'],
      ['Snowy Hill', '#8FB6D9', '#6C97C4', '#F1F8FF', '#E0EDFA', 'rgba(80,120,175,.28)'],
      ['Moonlight', '#2C2F6B', '#1D2050', '#9384D0', '#8676C6', 'rgba(15,15,60,.4)'],
    ];
  const snakePaint = (z, H, R) => g => {
    const T = SN[z],
      cs = 100 / (CO + 1),
      x0 = cs / 2,
      w = cs * CO,
      h = cs * R,
      by = OY + h;
    g.fillStyle = lg(g, 0, 0, 0, H, T[1], T[2]);
    g.fillRect(0, 0, 100, H);
    let k = 0;
    if (z === 1) {
      for (let i = 0; i < 150; i++)
        circ(g, (i * 37.7) % 100, (i * 53.9) % H, 0.28, i % 2 ? 'rgba(170,120,50,.35)' : 'rgba(255,255,255,.5)');
      g.lineWidth = 0.8;
      g.strokeStyle = 'rgba(180,130,60,.28)';
      for (let y = 2; y < H; y += 7) {
        g.beginPath();
        for (let x = 0; x <= 100; x += 4) g.lineTo(x, y + Math.sin(x * 0.16 + y) * 1.2);
        g.stroke();
      }
    } else
      for (let y = OY - 13; y < H + 4; y += 4.6)
        for (let x = -1; x < 103; x += 5.2) {
          k++;
          const X = x + ((k * 7) % 5) * 0.4,
            Y = y + ((k * 11) % 4) * 0.5,
            c =
              z === 2
                ? ['#F29AC6', '#FFB9DA', '#E57FB4']
                : z === 3
                  ? ['#F4FAFF', '#DCEBFA', '#C7DDF3']
                  : ['#3A4590', '#333C82', '#444FA0'];
          circ(g, X, Y, 3.5, c[k % 3]);
          circ(g, X - 0.9, Y - 1, 1.9, 'rgba(255,255,255,' + (z === 4 ? 0.07 : 0.28) + ')');
        }
    rr(
      g,
      x0 - 1.5,
      OY - 1.5,
      w + 3,
      h + 3.6,
      4.5,
      z === 1 ? '#FFF6DD' : z === 3 ? 'rgba(70,110,165,.5)' : z === 2 ? 'rgba(110,40,110,.42)' : 'rgba(8,8,40,.6)',
    );
    g.save();
    g.beginPath();
    g.roundRect(x0 - 0.7, OY - 0.7, w + 1.4, h + 1.4, 3.4);
    g.clip();
    for (let y = 0; y < R; y++)
      for (let x = 0; x < CO; x++) {
        g.fillStyle = (x + y) % 2 ? T[3] : T[4];
        g.fillRect(x0 + x * cs - (x ? 0 : 1), OY + y * cs - (y ? 0 : 1), cs + 1.1, cs + 1.1);
      }
    g.lineCap = 'round';
    for (let i = 0; i < 24; i++) {
      const X = x0 + (((i * 37) % CO) + 0.3 + ((i * 13) % 5) * 0.1) * cs,
        Y = OY + (((i * 53) % R) + 0.6) * cs;
      if (z === 1) {
        g.strokeStyle = 'rgba(255,255,255,.75)';
        g.lineWidth = 0.45;
        g.beginPath();
        g.moveTo(X - 2, Y);
        g.quadraticCurveTo(X - 1, Y - 1.2, X, Y);
        g.quadraticCurveTo(X + 1, Y + 1.2, X + 2, Y);
        g.stroke();
      } else if (z === 2) {
        ell(g, X, Y, 0.95, 0.5, 'rgba(233,120,178,.55)', i);
        ell(g, X + 1.3, Y + 0.8, 0.8, 0.42, 'rgba(255,165,207,.8)', i * 2);
      } else if (z === 3) flake(g, X, Y, 1.3, 'rgba(120,165,215,.5)');
      else {
        g.strokeStyle = 'rgba(190,205,255,.35)';
        g.lineWidth = 0.34;
        g.beginPath();
        for (const d of [-0.8, 0.1, 0.9]) {
          g.moveTo(X, Y);
          g.lineTo(X + d, Y - 1.8);
        }
        g.stroke();
      }
    }
    g.fillStyle = lg(g, 0, OY, 0, OY + 5, T[5], 'rgba(0,0,0,0)');
    g.fillRect(0, OY - 1, 100, 6);
    g.fillStyle = lg(g, x0, 0, x0 + 3.5, 0, T[5], 'rgba(0,0,0,0)');
    g.fillRect(x0 - 1, OY, 5, h);
    if (z === 4) {
      const q = g.createRadialGradient(72, OY + h * 0.25, 3, 72, OY + h * 0.25, h * 0.6);
      q.addColorStop(0, 'rgba(225,232,255,.34)');
      q.addColorStop(1, 'rgba(225,232,255,0)');
      g.fillStyle = q;
      g.fillRect(0, OY, 100, h);
    }
    g.restore();
    const n = Math.max(1, Math.floor(h / 13));
    if (z === 1) {
      for (let i = 0; i < n; i++) {
        starfish(g, 1.9, OY + 6 + i * 13, 1.5, i, ['#FF8A6B', '#FF9CC6'][i % 2]);
        ell(g, 98.2, OY + 12 + i * 13, 1.4, 1.1, '#fff');
        ell(g, 98.2, OY + 12.3 + i * 13, 0.8, 0.6, '#FFC9B0');
      }
      for (const [x, s] of [
        [13, 1],
        [87, -1],
      ]) {
        const y = by + 13;
        g.strokeStyle = '#B07A45';
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(x - s * 4, y + 3);
        g.quadraticCurveTo(x - s * 2, y - 3, x, y - 6);
        g.stroke();
        for (let j = 0; j < 6; j++) {
          const a = -3.3 + j * 0.72;
          g.save();
          g.translate(x, y - 6);
          g.rotate(a);
          ell(g, 4, 0, 4.4, 1.25, j % 2 ? '#3FB873' : '#2F9E62');
          g.restore();
        }
        circ(g, x, y - 5.6, 0.9, '#8A5A30');
      }
      circ(g, 50, by + 9.4, 3.4, '#fff');
      for (let i = 0; i < 3; i++) {
        g.fillStyle = ['#FF5C93', '#FFD25E', '#4FB8F0'][i];
        g.beginPath();
        g.moveTo(50, by + 9.4);
        g.arc(50, by + 9.4, 3.4, i * 2.1, i * 2.1 + 1.05);
        g.fill();
      }
      starfish(g, 32, by + 9, 2, 0.4, '#FF8A6B');
      starfish(g, 69, by + 8.6, 1.8, 1, '#B48BF0');
    }
    if (z === 2) {
      for (let i = 0; i < n; i++) {
        petal(g, 1.7, OY + 5 + i * 13, 1.35, '#fff', 5, '#FF8FBE');
        petal(g, 98.3, OY + 11 + i * 13, 1.35, '#FFE0F0', 5, '#FF6FA8');
      }
      for (let i = 0; i < 11; i++)
        petal(g, 5 + i * 9, by + 6 + ((i * 5) % 4) * 1.6, 1.9, ['#fff', '#FFD0E5', '#C9A6FF'][i % 3], 5, '#FF7DB0');
    }
    if (z === 3) {
      for (let i = 0; i < n; i++) {
        flake(g, 1.8, OY + 6 + i * 13, 1.5, '#5E8CC2');
        flake(g, 98.2, OY + 12 + i * 13, 1.5, '#5E8CC2');
      }
      for (const x of [8, 20, 80, 92]) {
        for (let j = 0; j < 3; j++) {
          const y = by + 12 - j * 3,
            W = 5 - j * 1.2;
          poly(g, '#2F7F6B', x - W, y, x + W, y, x, y - 4.6);
          poly(g, '#fff', x - W * 0.55, y - 2.1, x + W * 0.55, y - 2.1, x, y - 4.6);
        }
      }
      circ(g, 50, by + 11, 3.8, '#fff');
      circ(g, 50, by + 6.2, 2.6, '#fff');
      circ(g, 49.1, by + 5.8, 0.35, '#2A2D3A');
      circ(g, 50.9, by + 5.8, 0.35, '#2A2D3A');
      poly(g, '#FF9A3D', 50, by + 6.3, 50, by + 7, 52.4, by + 6.8);
      rr(g, 47.6, by + 7.9, 4.8, 1, 0.5, '#FF5C93');
    }
    if (z === 4) {
      for (let i = 0; i < 40; i++)
        circ(
          g,
          (i * 37.3) % 100,
          i % 2 ? (i * 7.1) % (OY - 3) : by + 4 + ((i * 5.3) % 12),
          0.22 + (i % 3) * 0.14,
          'rgba(255,255,255,.85)',
        );
      for (let i = 0; i < n; i++) {
        petal(g, 1.7, OY + 5 + i * 13, 1.3, '#8FB0FF', 5, '#FFF3B0');
        petal(g, 98.3, OY + 11 + i * 13, 1.3, '#C9A6FF', 5, '#FFF3B0');
      }
      for (let i = 0; i < 7; i++) {
        const x = 9 + i * 13.6,
          y = by + 10 + (i % 2) * 1.5;
        rr(g, x - 0.7, y - 2, 1.4, 3, 0.5, '#F4EBFF');
        ell(g, x, y - 2.2, 2.6, 1.9, ['#FF7DB0', '#7FD8FF', '#C08CFF'][i % 3]);
        circ(g, x - 0.8, y - 2.8, 0.42, '#fff');
        circ(g, x + 0.9, y - 2.1, 0.36, '#fff');
      }
    }
  };
  const snakeZone = n => Math.min(4, Math.floor(n / 7));
  Z.snakeZone = snakeZone;
  Z.snake = (c, S, t, R, garden) => {
    const H = S.H,
      z = snakeZone(S.n || 0);
    say(S, z, SN[z][0] + '!', S.H * 0.3);
    const h = S.sn[0],
      cs = 100 / (CO + 1);
    show(
      c,
      S,
      t,
      z,
      i => layer(S, 's' + i, 100, H, px(), i ? snakePaint(i, H, R) : g => garden(g, H, R)),
      0,
      0,
      100,
      H,
      h[0] * cs + cs,
      OY + h[1] * cs + cs / 2,
    );
  };
  const sky0 = window.snakeSky;
  window.snakeSky = (c, S, T) => {
    if (!ON.snake) return sky0 && sky0(c, S, T);
    if (RM()) return;
    const z = snakeZone(S.n || 0);
    if (z < 2 && z !== 1) return;
    for (let i = 0; i < 14; i++) {
      const s = i * 37.7;
      if (z === 4) {
        const x = (s + Math.sin(T * 0.6 + i * 2) * 7 + 100) % 100,
          y = 20 + ((i * 61.3) % (S.H - 26)) + Math.cos(T * 0.5 + i) * 5,
          a = 0.3 + 0.7 * Math.max(0, Math.sin(T * 2.1 + i * 1.9));
        circ(c, x, y, 2.4, `rgba(255,240,150,${0.25 * a})`);
        circ(c, x, y, 0.65, `rgba(255,250,200,${a})`);
      } else if (z === 1) {
        const x = s % 100,
          y = 20 + ((i * 61.3) % (S.H - 30)),
          a = Math.max(0, Math.sin(T * 1.7 + i * 1.3));
        if (a > 0.05) {
          c.fillStyle = `rgba(255,255,255,${a * 0.9})`;
          c.beginPath();
          c.moveTo(x, y - 1.5 * a);
          c.lineTo(x + 0.35, y);
          c.lineTo(x, y + 1.5 * a);
          c.lineTo(x - 0.35, y);
          c.fill();
        }
      } else {
        const y = (s * 3 + T * (z === 3 ? 7 + (i % 4) * 2 : 5 + (i % 3))) % S.H,
          x = (s + Math.sin(T * 0.8 + i) * 5 + T * (z === 2 ? 2 : 0)) % 100;
        if (z === 2) ell(c, x, y, 1.05, 0.55, 'rgba(255,140,190,.85)', T + i);
        else circ(c, x, y, 0.5 + (i % 3) * 0.2, 'rgba(255,255,255,.95)');
      }
    }
  };

  /* Sky Hopper: hills, floating islands, cloud castles, lantern night, space */
  Z.sky = [
    [0, '#5CB8FF', '#D6F1FF'],
    [450, '#4FA6FF', '#CFF3EE'],
    [1000, '#8E8BF2', '#FFC9B0'],
    [1700, '#4A3C9E', '#E77DAE'],
    [2700, '#141547', '#4A3A93'],
    [4200, '#0B0C2E', '#2B4A8F'],
  ];
  const HZ = [
      [0, 'Hills'],
      [350, 'Sky Islands'],
      [1000, 'Cloud Castles'],
      [1750, 'Lantern Night'],
      [2700, 'Space'],
    ],
    SP = {};
  const spr = (k, w, h, paint) => {
    let v = SP[k];
    if (!v) {
      v = SP[k] = document.createElement('canvas');
      v.width = w * 9;
      v.height = h * 9;
      const g = v.getContext('2d');
      g.scale(9, 9);
      paint(g);
      v._w = w;
      v._h = h;
    }
    return v;
  };
  const put = (c, v, x, y, s) => {
    s = s || 1;
    c.drawImage(v, x - (v._w * s) / 2, y - (v._h * s) / 2, v._w * s, v._h * s);
  };
  // a pine tree in three layers, light from the left
  const pine = (g, x, foot, tall, light, dark) => {
    for (let k = 0; k < 3; k++) {
      const wide = tall * (0.36 - k * 0.075),
        low = foot - tall * k * 0.25,
        tip = low - tall * 0.5;
      poly(g, dark, x - wide, low, x, tip, x + wide, low);
      poly(g, light, x - wide, low, x, tip, x + wide * 0.12, low);
    }
  };
  const ridge = () =>
    spr('ridge', 100, 64, g => {
      const m = (x, y, w, light, lightLow, shade, shadeLow) => {
        const at = (u, v) => [x + w * u, y + (64 - y) * v];
        poly(g, lg(g, 0, y, 0, 64, light, lightLow), ...at(-1, 1), x, y, ...at(1, 1));
        poly(
          g,
          lg(g, 0, y, 0, 64, shade, shadeLow),
          x,
          y,
          ...at(1, 1),
          ...at(0.18, 1),
          ...at(0.1, 0.62),
          ...at(0.2, 0.4),
        );
        // ridges running down both sides
        poly(g, 'rgba(255,255,255,.16)', ...at(-0.3, 0.42), ...at(-0.36, 0.72), ...at(-0.62, 1), ...at(-0.72, 0.84));
        poly(
          g,
          'rgba(40,70,140,.12)',
          ...at(-0.16, 0.36),
          ...at(-0.1, 0.7),
          ...at(-0.3, 1),
          ...at(-0.08, 1),
          ...at(0.02, 0.6),
        );
        poly(g, 'rgba(255,255,255,.12)', ...at(0.34, 0.4), ...at(0.4, 0.74), ...at(0.66, 1), ...at(0.52, 0.66));
        // the snow on top, in the light and in the shade
        const snow = [
          [-0.29, 0.29],
          [-0.2, 0.25],
          [-0.13, 0.33],
          [-0.05, 0.24],
          [0.03, 0.35],
        ];
        poly(g, '#fff', x, y, ...snow.flatMap(p => at(...p)), ...at(0.1, 0.18));
        poly(
          g,
          '#D3E0F8',
          x,
          y,
          ...at(0.1, 0.18),
          ...at(0.03, 0.35),
          ...at(0.13, 0.25),
          ...at(0.2, 0.32),
          ...at(0.29, 0.29),
        );
      };
      m(20, 12, 34, '#A8C2F0', '#BFD8F4', '#7F9CD6', '#A6C4EC');
      m(78, 4, 40, '#B2C9F3', '#C6DDF6', '#86A2DC', '#ACC8EE');
      m(50, 24, 30, '#96C9E0', '#B4E0E6', '#6DA6C8', '#98CCDC');
      // thin haze at their feet
      g.fillStyle = lg(g, 0, 40, 0, 60, 'rgba(224,246,255,0)', 'rgba(224,246,255,.6)');
      g.globalCompositeOperation = 'source-atop';
      g.fillRect(0, 38, 100, 26);
      g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 17; i++) pine(g, i * 6.5 - 2, 66 - ((i * 7) % 4), 13 + ((i * 5) % 6), '#8FD3B0', '#6DBB97');
      for (let i = 0; i < 14; i++) pine(g, i * 7.6 + 1.5, 68 - ((i * 5) % 3), 10 + ((i * 3) % 5), '#62BE8A', '#469E70');
    });
  const isle = n =>
    spr('isle' + n, 44, 46, g => {
      poly(g, '#A9785A', 5, 20, 39, 20, 30, 32, 24, 42, 19, 34, 11, 29);
      poly(g, '#8A5C48', 22, 20, 39, 20, 30, 32, 24, 42);
      ell(g, 22, 20, 18.5, 5, '#5DBB5A');
      ell(g, 22, 18.8, 18, 4.2, '#8EDD74');
      if (n === 0) {
        rr(g, 13, 9, 10, 9.5, 0.8, '#FFF3E0');
        poly(g, '#FF7DB0', 11, 10, 18, 3, 25, 10);
        rr(g, 16.4, 13, 3, 5.5, 1.2, '#8A5C48');
        rr(g, 20.2, 12, 2, 2, 0.4, '#7FD0FF');
        rr(g, 30, 10, 1.6, 8, 0.4, '#8A5C48');
        circ(g, 30.8, 8.6, 4.6, '#3FA968');
        circ(g, 29.6, 7.3, 2.3, '#6CCB85');
      } else if (n === 1) {
        for (const [x, s] of [
          [13, 1],
          [22, 1.35],
          [31, 0.95],
        ]) {
          rr(g, x - 0.7, 13, 1.4, 5.5, 0.4, '#8A5C48');
          circ(g, x, 12 - s * 2, 4 * s, '#FF9CC6');
          circ(g, x - 1.2, 11 - s * 2.4, 2 * s, '#FFC6DE');
        }
      } else {
        rr(g, 20, 2, 4.4, 17, 0.6, '#fff');
        for (let i = 0; i < 3; i++) ((g.fillStyle = '#FF6FA8'), g.fillRect(20, 4.4 + i * 5, 4.4, 2.4));
        poly(g, '#7B5BE0', 19, 2.6, 22.2, -1, 25.4, 2.6);
        circ(g, 32, 14.5, 3.4, '#3FA968');
        petal(g, 12, 17, 1.4, '#fff');
      }
      g.fillStyle = lg(g, 0, 20, 0, 45, 'rgba(190,240,255,.95)', 'rgba(190,240,255,0)');
      g.beginPath();
      g.roundRect(33, 19.5, 2.8, 25, 1);
      g.fill();
    });
  const ball = n =>
    spr('ball' + n, 22, 32, g => {
      const C = [
        ['#FF5C93', '#FFD3E4'],
        ['#7B5BE0', '#D9CCFF'],
        ['#2FB6A5', '#D2F7EF'],
      ][n];
      g.save();
      g.beginPath();
      g.arc(11, 11, 10, 0, 7);
      g.clip();
      for (let i = 0; i < 5; i++) {
        g.fillStyle = C[i % 2];
        g.beginPath();
        g.ellipse(11, 11, [10.5, 8, 5.4, 2.7, 0.01][i] || 0.1, 10.5, 0, 0, 7);
        g.fill();
      }
      circ(g, 7.4, 6, 2.6, 'rgba(255,255,255,.4)');
      g.restore();
      g.strokeStyle = '#8A5C48';
      g.lineWidth = 0.4;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(11 + s * 6, 19);
        g.lineTo(11 + s * 2.4, 26);
        g.stroke();
      }
      rr(g, 8.2, 25.6, 5.6, 4.4, 1, '#C98B52');
      rr(g, 8.2, 25.6, 5.6, 1.2, 0.6, '#8A5C48');
    });
  const castle = () =>
    spr('castle', 60, 58, g => {
      const tw = (x, y, w, h, r) => {
        rr(g, x - w / 2, y, w, h, 0.6, lg(g, x - w / 2, 0, x + w / 2, 0, '#FFF7FB', '#E9C9E6'));
        poly(g, r, x - w * 0.72, y + 0.4, x, y - w * 1.35, x + w * 0.72, y + 0.4);
        rr(g, x - w * 0.13, y + 3, w * 0.26, 3.6, 0.7, '#8E6BD8');
      };
      tw(16, 24, 8, 28, '#FF7DB0');
      tw(44, 24, 8, 28, '#FF7DB0');
      rr(g, 18, 30, 24, 22, 0.6, '#FCE6F3');
      for (let i = 0; i < 5; i++) rr(g, 18 + i * 5.2, 27.6, 3.2, 3.2, 0.3, '#FCE6F3');
      tw(30, 14, 10, 38, '#7B5BE0');
      rr(g, 26.4, 40, 7.2, 12, 3.4, '#8E6BD8');
      g.fillStyle = '#FFD25E';
      g.fillRect(29.8, -1, 0.5, 3);
      for (const [x, y, r] of [
        [8, 52, 7],
        [18, 50, 8],
        [30, 53, 9],
        [42, 50, 8],
        [52, 52, 7],
      ])
        circ(g, x, y, r, '#fff');
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = lg(g, 0, 44, 0, 60, 'rgba(255,180,210,0)', 'rgba(190,120,200,.6)');
      g.fillRect(0, 42, 60, 18);
    });
  const lant = n =>
    spr('lant' + n, 16, 22, g => {
      const q = g.createRadialGradient(8, 11, 1, 8, 11, 8);
      q.addColorStop(0, 'rgba(255,200,110,.75)');
      q.addColorStop(1, 'rgba(255,170,90,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 16, 22);
      g.fillStyle = lg(
        g,
        0,
        5,
        0,
        17,
        ...[
          ['#FFB35C', '#FFE9A8'],
          ['#FF7DB0', '#FFE0C2'],
        ][n],
      );
      g.beginPath();
      g.moveTo(4.6, 7);
      g.quadraticCurveTo(8, 3.4, 11.4, 7);
      g.lineTo(10.4, 16);
      g.lineTo(5.6, 16);
      g.closePath();
      g.fill();
      rr(g, 5.4, 15.4, 5.2, 1, 0.4, '#B35A2E');
    });
  const planet = n =>
    spr('planet' + n, 46, 34, g => {
      const C = [
        ['#FFB27A', '#E2587F', '#FFE0B0'],
        ['#8FE3E8', '#3E7BD6', '#fff'],
        ['#D9A8FF', '#7A4BD8', '#FFC6E6'],
      ][n];
      if (n !== 1) {
        g.strokeStyle = C[2];
        g.lineWidth = 2.4;
        g.beginPath();
        g.ellipse(23, 17, 20, 5, -0.25, Math.PI, 6.283);
        g.stroke();
      }
      g.save();
      g.beginPath();
      g.arc(23, 17, 11, 0, 7);
      g.clip();
      g.fillStyle = lg(g, 14, 8, 32, 26, C[0], C[1]);
      g.fillRect(0, 0, 46, 34);
      g.fillStyle = 'rgba(255,255,255,.22)';
      g.beginPath();
      g.ellipse(21, 12, 13, 2, -0.25, 0, 7);
      g.ellipse(24, 20, 13, 1.5, -0.25, 0, 7);
      g.fill();
      if (n === 1) {
        ell(g, 19, 15, 4, 3, '#6CCB85');
        ell(g, 28, 21, 4.4, 2.6, '#6CCB85');
      }
      g.restore();
      if (n !== 1) {
        g.beginPath();
        g.ellipse(23, 17, 20, 5, -0.25, 0, Math.PI);
        g.stroke();
      }
    });
  const rocket = () =>
    spr('rocket', 16, 30, g => {
      poly(g, '#FF5C93', 3, 20, 8, 12, 13, 20, 8, 18.6);
      g.fillStyle = lg(g, 4, 0, 12, 0, '#fff', '#CFC6EA');
      g.beginPath();
      g.moveTo(8, 1);
      g.quadraticCurveTo(13, 8, 11, 20);
      g.lineTo(5, 20);
      g.quadraticCurveTo(3, 8, 8, 1);
      g.fill();
      circ(g, 8, 10, 2.1, '#7B5BE0');
      circ(g, 8, 10, 1.4, '#9BE3FF');
      poly(g, '#FFB02E', 5.6, 20.4, 10.4, 20.4, 8, 28);
      poly(g, '#FFF1B8', 6.8, 20.4, 9.2, 20.4, 8, 24.6);
    });
  const bow = () =>
    spr('bow', 100, 60, g => {
      g.lineWidth = 2.3;
      ['#FF6F91', '#FFB35C', '#FFE36B', '#74DB8E', '#62B8FF', '#A886F5'].forEach((k, i) => {
        g.strokeStyle = k;
        g.beginPath();
        g.arc(50, 54, 48 - i * 2.2, Math.PI, 6.2832);
        g.stroke();
      });
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = lg(g, 0, 0, 0, 55, '#000', '#000', 'rgba(0,0,0,0)');
      g.fillRect(0, 0, 100, 60);
    });
  /* [first height, how fast it slides by, x, picture, size, drift] */
  let HO = null;
  const items = () =>
    HO ||
    (HO = [
      [60, 0.2, 16, () => ball(0), 0.8, 2],
      [200, 0.26, 82, () => ball(1), 1, 3],
      [380, 0.3, 22, () => isle(0), 1, 1],
      [640, 0.24, 84, () => ball(2), 0.75, 3],
      [600, 0.34, 80, () => isle(1), 0.95, 1],
      [860, 0.3, 20, () => isle(2), 1, 1],
      [1080, 0.3, 74, castle, 1, 0.6],
      [1400, 0.32, 22, castle, 0.85, 0.6],
      [1600, 0.26, 86, () => ball(0), 0.7, 3],
      ...Array.from({ length: 16 }, (_, i) => [
        1740 + i * 62,
        0.2 + (i % 3) * 0.08,
        ((i * 37 + 13) % 96) + 2,
        () => lant(i % 2),
        [0.7, 1, 1.4][i % 3],
        2.6,
      ]),
      [2650, 0.24, 76, () => planet(0), 1, 0.4],
      [2980, 0.3, 24, rocket, 1.1, 2],
      [3250, 0.26, 28, () => planet(1), 1, 0.4],
      [3700, 0.24, 74, () => planet(2), 1.1, 0.4],
    ]);
  Z.hop = (c, S, t, h) => {
    const H = S.H;
    let z = 0;
    while (z < 4 && h >= HZ[z + 1][0]) z++;
    say(S, z, HZ[z][1] + '!', H * 0.34);
    const ry = H * 0.86 - 34 + h * 0.13;
    if (ry < H + 34) {
      c.globalAlpha = 0.9;
      c.drawImage(ridge(), 0, ry - 20, 100, 64);
      if (ry + 44 < H) {
        c.fillStyle = '#64BB90';
        c.fillRect(0, ry + 43.6, 100, H - ry - 43.6);
      }
      c.globalAlpha = 1;
    }
    if (h > 620 && h < 1500) {
      c.globalAlpha = Math.min(1, (h - 620) / 160, (1500 - h) / 160) * 0.55;
      c.drawImage(bow(), 0, H * 0.1 + (h - 620) * 0.2 - 6, 100, 60);
      c.globalAlpha = 1;
    }
    if (h > 2300) {
      const a = Math.min(1, (h - 2300) / 600);
      for (const [x, y, r, k] of [
        [20, 0.3, 46, '255,110,190'],
        [84, 0.62, 50, '90,140,255'],
        [40, 0.92, 40, '150,90,255'],
      ]) {
        const q = c.createRadialGradient(x, H * y, 0, x, H * y, r);
        q.addColorStop(0, `rgba(${k},${0.34 * a})`);
        q.addColorStop(1, `rgba(${k},0)`);
        c.fillStyle = q;
        c.fillRect(x - r, H * y - r, r * 2, r * 2);
      }
      if (!RM()) {
        const u = (t / 2600) % 3;
        if (u < 1) {
          const x = 100 - u * 120,
            y = H * 0.2 + u * 40;
          c.strokeStyle = lg(c, x, y, x + 16, y - 6, 'rgba(255,255,255,' + a * (1 - u) + ')', 'rgba(255,255,255,0)');
          c.lineWidth = 0.8;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 16, y - 6);
          c.stroke();
        }
      }
    }
    const end = 4700,
      hh = h > end ? 2650 + ((h - end) % 2050) : h;
    for (const [h0, p, x, f, s, d] of items()) {
      if (h > end && h0 < 2650) continue;
      const y = -24 + (hh - h0) * p + (h0 < 120 ? H * 0.42 : 0);
      if (y < -30 || y > H + 26) continue;
      c.globalAlpha = h0 < 1700 ? 0.62 : h0 < 2600 ? 0.9 : 0.85;
      // paler than the ledges, so nobody tries to land on them
      put(c, f(), x + (RM() ? 0 : Math.sin(t / 1900 + h0) * d), y + (RM() ? 0 : Math.sin(t / 1300 + h0) * d * 0.5), s);
    }
    c.globalAlpha = 1;
  };

  /* Piano Tiles: a new place every 25 tiles */
  const PN = ['Concert Hall', 'Sunset Beach', 'City Lights', 'Blossom Garden', 'Northern Lights', 'Starry Space'];
  const beams = (g, H, a) => {
    for (const [x, k] of [
      [12, 0.22],
      [50, 0],
      [88, -0.22],
    ]) {
      g.fillStyle = lg(g, 0, 0, 0, H * 0.8, `rgba(255,255,255,${a})`, 'rgba(255,255,255,0)');
      g.beginPath();
      g.moveTo(x - 3, 0);
      g.lineTo(x + 3, 0);
      g.lineTo(x + 17 + k * 110, H * 0.8);
      g.lineTo(x - 17 + k * 110, H * 0.8);
      g.fill();
    }
  };
  const pianoPaint = (z, H, FY) => g => {
    const G = [
      ['#4B2F9A', '#B54DAE', '#FFB3CC'],
      ['#5A4FC4', '#FF7FA0', '#FFD9A0'],
      ['#1A1C56', '#4B3FA8', '#E06BB0'],
      ['#5FB4F5', '#BFE6FF', '#FFE3F0'],
      ['#0F2452', '#1F6A86', '#7FD9C0'],
      ['#120F3A', '#3F2B86', '#A04FB8'],
    ][z];
    g.fillStyle = lg(g, 0, 0, 0, H, ...G);
    g.fillRect(0, 0, 100, H);
    const stars = n => {
      for (let i = 0; i < n; i++)
        circ(
          g,
          (i * 37.3) % 100,
          ((i * 61.7) % H) * 0.62,
          0.25 + (i % 4) * 0.18,
          `rgba(255,255,255,${0.5 + (i % 3) * 0.2})`,
        );
    };
    if (z === 0) {
      beams(g, H, 0.3);
      for (const s of [0, 1]) {
        g.save();
        if (s) {
          g.translate(100, 0);
          g.scale(-1, 1);
        }
        for (let i = 0; i < 4; i++) {
          g.fillStyle = lg(g, i * 5, 0, i * 5 + 5.4, 0, '#8E1F55', '#E2468A', '#8E1F55');
          g.beginPath();
          g.moveTo(i * 5, 0);
          g.lineTo(i * 5 + 5.3, 0);
          g.quadraticCurveTo(i * 5 + 4.6, H * 0.45, i * 3 + 3.6, FY);
          g.lineTo(i * 3 - 0.4, FY);
          g.fill();
        }
        g.restore();
      }
      for (let i = 0; i < 5; i++) {
        g.fillStyle = lg(g, 0, 16, 0, 34, '#C2337A', '#8E1F55');
        g.beginPath();
        g.ellipse(10 + i * 20, 22, 11, 11, 0, 0, Math.PI);
        g.fill();
        circ(g, 10 + i * 20, 33.5, 1, '#FFD25E');
      }
      g.fillStyle = '#8E1F55';
      g.fillRect(0, 0, 100, 23);
    }
    if (z === 1) {
      const q = g.createRadialGradient(50, H * 0.5, 4, 50, H * 0.5, 40);
      q.addColorStop(0, 'rgba(255,245,190,.95)');
      q.addColorStop(1, 'rgba(255,220,150,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 100, H);
      circ(g, 50, H * 0.5, 13, '#FFF3B8');
      g.fillStyle = lg(g, 0, H * 0.55, 0, FY + 4, '#FF9E8C', '#3E8FC4');
      g.fillRect(0, H * 0.55, 100, H * 0.45);
      for (let i = 0; i < 14; i++)
        rr(
          g,
          50 - (11 - i * 0.5) + ((i * 13) % 7) - 3,
          H * 0.56 + i * 2.6,
          16 - i * 0.6,
          0.9,
          0.4,
          'rgba(255,248,200,.75)',
        );
      g.fillStyle = '#F6D79C';
      g.beginPath();
      g.moveTo(0, FY - 6);
      g.quadraticCurveTo(50, FY - 14, 100, FY - 6);
      g.lineTo(100, H);
      g.lineTo(0, H);
      g.fill();
      for (const [x, s] of [
        [7, 1],
        [93, -1],
      ]) {
        g.strokeStyle = '#5B2F5E';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x - s * 4, FY + 4);
        g.quadraticCurveTo(x - s * 2, H * 0.45, x + s * 5, H * 0.3);
        g.stroke();
        for (let j = 0; j < 7; j++) {
          g.save();
          g.translate(x + s * 5, H * 0.3);
          g.rotate(-3.6 + j * 0.68);
          ell(g, 10, 0, 11, 2.3, j % 2 ? '#2E7F6E' : '#25695F');
          g.restore();
        }
      }
    }
    if (z === 2) {
      stars(40);
      circ(g, 78, H * 0.2, 8, '#FFF3C9');
      circ(g, 81.5, H * 0.19, 7, '#2B2870');
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 9; i++) {
          const w = 9 + ((i * 5 + r) % 4) * 2,
            x = i * 12 - 4 + r * 5,
            y = H * (r ? 0.46 : 0.34) + ((i * 37 + r * 11) % 5) * H * 0.035;
          g.fillStyle = r ? '#241F5E' : '#3A3488';
          g.fillRect(x, y, w, H);
          for (let a = 0; a < w - 2.6; a += 2.6)
            for (let b = 0; b < H * 0.4; b += 4.4)
              if (((i * 7 + a * 3 + b * 5) | 0) % 3) {
                g.fillStyle = ['#FFD25E', '#FF9CC6', '#8FE3FF'][(i + (b | 0)) % 3];
                g.globalAlpha = r ? 0.95 : 0.6;
                g.fillRect(x + 1.2 + a, y + 2 + b, 1.4, 2.2);
              }
          g.globalAlpha = 1;
        }
    }
    if (z === 3) {
      circ(g, 20, H * 0.22, 7, '#FFF6CC');
      for (const [x, y, r] of [
        [66, 0.22, 6],
        [74, 0.2, 8],
        [83, 0.22, 6],
        [30, 0.36, 5],
        [37, 0.35, 6],
      ])
        circ(g, x, H * y, r, 'rgba(255,255,255,.95)');
      ell(g, 20, FY + 10, 60, 34, '#A8DE8A');
      ell(g, 86, FY + 12, 56, 34, '#8ACF78');
      for (const [x, s] of [
        [8, 1],
        [92, 1.1],
      ]) {
        rr(g, x - 2, H * 0.36, 4, FY - H * 0.36, 1, '#8A5C48');
        for (let i = 0; i < 15; i++) {
          const a = i * 2.4,
            r = 3 + i * 0.95;
          circ(
            g,
            x + Math.cos(a) * r,
            H * 0.36 + Math.sin(a) * r * 0.9,
            7 * s,
            ['#FF9CC6', '#FFB9DA', '#FF84B7'][i % 3],
          );
        }
      }
      for (let i = 0; i < 26; i++)
        petal(g, (i * 29) % 100, FY - 8 + ((i * 13) % 20), 1.3, ['#fff', '#FF8FBE', '#C9A6FF'][i % 3]);
    }
    if (z === 4) {
      stars(50);
      for (let b = 0; b < 3; b++) {
        for (let x = 0; x < 100; x += 1.4) {
          const y = H * (0.2 + b * 0.09) + Math.sin(x * 0.07 + b * 2) * 9,
            l = H * 0.2 + Math.sin(x * 0.31 + b) * 8;
          g.fillStyle = lg(
            g,
            0,
            y,
            0,
            y + l,
            'rgba(120,255,200,0)',
            ['rgba(110,255,190,.5)', 'rgba(120,220,255,.45)', 'rgba(230,140,255,.42)'][b],
            'rgba(120,255,220,0)',
          );
          g.fillRect(x, y, 1.5, l);
        }
      }
      for (const [x, y, w] of [
        [16, 0.44, 36],
        [60, 0.4, 40],
        [94, 0.46, 32],
      ]) {
        poly(g, '#33598C', x - w, H, x, H * y, x + w, H);
        poly(g, '#274775', x, H * y, x + w, H, x + w * 0.2, H);
        poly(
          g,
          '#F2FAFF',
          x,
          H * y,
          x - w * 0.17,
          H * y + H * 0.1,
          x - w * 0.04,
          H * y + H * 0.075,
          x + w * 0.05,
          H * y + H * 0.11,
          x + w * 0.17,
          H * y + H * 0.1,
        );
      }
      ell(g, 50, FY + 18, 80, 26, '#E4F3FF');
      for (const x of [5, 15, 86, 96])
        for (let j = 0; j < 3; j++) {
          const y = FY - j * 6,
            W = 8 - j * 2;
          poly(g, '#1F5C5E', x - W, y, x + W, y, x, y - 9);
        }
    }
    if (z === 5) {
      for (const [x, y, r, k] of [
        [20, 0.3, 50, '255,110,190'],
        [84, 0.55, 50, '90,140,255'],
      ]) {
        const q = g.createRadialGradient(x, H * y, 0, x, H * y, r);
        q.addColorStop(0, `rgba(${k},.5)`);
        q.addColorStop(1, `rgba(${k},0)`);
        g.fillStyle = q;
        g.fillRect(0, 0, 100, H);
      }
      stars(90);
      put(g, planet(0), 24, H * 0.3, 1.25);
      put(g, planet(1), 80, H * 0.46, 1);
      put(g, planet(2), 70, H * 0.2, 0.6);
      put(g, rocket(), 12, H * 0.52, 1);
      ell(g, 50, FY + 24, 85, 30, '#8F7AD6');
      for (const [x, y, r] of [
        [14, 8, 5],
        [82, 10, 6],
        [36, 14, 3],
      ])
        ell(g, x, FY + y, r, r * 0.4, 'rgba(60,40,130,.4)');
    }
    if (z && z !== 3) beams(g, H, 0.12);
    ell(g, 50, FY + 5, 47, 11, 'rgba(40,14,70,.35)');
    ell(g, 50, FY, 45, 9.5, lg(g, 0, FY - 9, 0, FY + 9, 'rgba(255,255,255,.88)', 'rgba(255,255,255,.5)'));
  };
  Z.piano = (c, S, t, FY) => {
    const z = Math.floor(S.score / 25) % 6,
      H = S.H;
    if (S._zn == null || S.score % 50) say(S, z, PN[z] + '!', H * 0.32);
    show(c, S, t, z, i => layer(S, 'p' + i, 100, H, px(), pianoPaint(i, H, FY)), 0, 0, 100, H, 50, FY);
  };

  /* Paintball Rush: the field changes twice in the 75 seconds */
  const PF = ['Meadow', 'Beach', 'Night Game'],
    PB = [
      ['#1F6A43', '#2E8A52'],
      ['#1C7F9E', '#2FA9C4'],
      ['#17304F', '#23566B'],
    ];
  const fieldPaint = (z, H) => g => {
    const h = H - 21,
      n = 12,
      b = h / n;
    let sd = 11;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const C = z === 1 ? ['#F3DCA8', '#EBCF95'] : ['#33877E', '#2D7A73'];
    for (let i = 0; i < n; i++) {
      g.fillStyle = C[i % 2];
      g.fillRect(0, i * b, 100, b + 0.2);
    }
    if (z === 1) {
      for (let i = 0; i < 700; i++)
        circ(g, rn() * 100, rn() * h, 0.13 + rn() * 0.14, rn() < 0.5 ? 'rgba(165,115,50,.38)' : 'rgba(255,255,255,.6)');
      g.lineWidth = 0.5;
      g.strokeStyle = 'rgba(190,140,75,.3)';
      for (let i = 0; i < 26; i++) {
        const x = rn() * 90,
          y = rn() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 3, y - 1.4, x + 6, y);
        g.quadraticCurveTo(x + 9, y + 1.4, x + 12, y);
        g.stroke();
      }
      for (const s of [0, 1]) {
        g.save();
        if (s) {
          g.translate(100, h);
          g.rotate(Math.PI);
        }
        const w = (o, f) => {
          g.fillStyle = f;
          g.beginPath();
          g.moveTo(-1, -1);
          for (let y = 0; y <= h * 0.36; y += 2)
            g.lineTo((12 - y * 0.26) * (1 - (y / (h * 0.36)) * 0.2) + o + Math.sin(y * 0.5) * 1.1, y);
          g.lineTo(-1, h * 0.36);
          g.fill();
        };
        w(2, 'rgba(205,165,100,.6)');
        w(1, '#fff');
        w(0, '#7ADDE6');
        w(-3, '#4CC3D8');
        g.restore();
      }
      for (const [x, y, c] of [
        [30, 0.12, '#FF8A6B'],
        [70, 0.3, '#FF7DB0'],
        [14, 0.55, '#FF8A6B'],
        [86, 0.62, '#B48BF0'],
        [38, 0.86, '#FF7DB0'],
      ])
        starfish(g, x, h * y, 1.7, x, c);
      for (let i = 0; i < 9; i++) {
        const x = 8 + rn() * 84,
          y = rn() * h;
        ell(g, x, y, 1.1, 0.85, '#fff', i);
        ell(g, x, y + 0.2, 0.6, 0.4, '#FFC9B0', i);
      }
      for (const [x, y] of [
        [62, 0.13],
        [36, 0.62],
      ]) {
        ell(g, x, h * y, 6, 3.4, 'rgba(0,60,90,.14)');
        rr(g, x - 6, h * y - 3.4, 12, 6, 1, '#FF7DB0');
        g.fillStyle = '#fff';
        for (let j = 0; j < 3; j++) g.fillRect(x - 4 + j * 3.6, h * y - 3.4, 1.5, 6);
      }
    } else {
      g.strokeStyle = 'rgba(150,190,255,.25)';
      g.lineWidth = 0.2;
      for (let i = 0; i < 500; i++) {
        const x = rn() * 100,
          y = rn() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (rn() - 0.5) * 0.7, y - 0.9);
        g.stroke();
      }
      for (const [x, y] of [
        [14, 0.08],
        [86, 0.08],
        [50, 0.5],
        [14, 0.92],
        [86, 0.92],
      ]) {
        const q = g.createRadialGradient(x, h * y, 2, x, h * y, 36);
        q.addColorStop(0, 'rgba(255,246,205,.62)');
        q.addColorStop(0.5, 'rgba(215,255,235,.26)');
        q.addColorStop(1, 'rgba(215,255,235,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, 100, h);
      }
      for (let i = 0; i < 16; i++)
        petal(g, 5 + rn() * 90, rn() * h, 0.95, ['#9FC0FF', '#D9B8FF', '#FFB3D6'][i % 3], 5, '#FFF3B0');
      g.strokeStyle = 'rgba(120,240,255,.75)';
      g.lineWidth = 0.7;
      g.strokeRect(4, 5, 92, h - 11);
      g.strokeStyle = 'rgba(120,240,255,.2)';
      g.lineWidth = 2.4;
      g.strokeRect(4, 5, 92, h - 11);
    }
  };
  const pz = S => Math.min(2, Math.floor(Math.max(0, Math.min(74.9, S.t)) / 25));
  Z.turf = (c, S, t, H, turf) => {
    const z = pz(S);
    say(S, z, PF[z] + '!', H * 0.36);
    show(
      c,
      S,
      t,
      z,
      i => (i ? layer(S, 'f' + i, 100, H - 21, 9, fieldPaint(i, H)) : turf(H)),
      0,
      21,
      100,
      H - 21,
      50,
      (H + 22) / 2,
    );
  };
  Z.bar = (S, i) => PB[pz(S)][i];
  Z.air = (c, S, t, top) => {
    if (RM()) return;
    const z = pz(S),
      T = t / 1000,
      h = S.H - top;
    for (let i = 0; i < 12; i++) {
      const s = i * 37.7;
      if (z === 2) {
        const x = (s + Math.sin(T * 0.6 + i * 2) * 7 + 100) % 100,
          y = top + ((i * 61.3) % h) + Math.cos(T * 0.5 + i) * 4,
          a = Math.max(0, Math.sin(T * 2 + i * 1.9));
        circ(c, x, y, 1.8, `rgba(255,240,150,${0.25 * a})`);
        circ(c, x, y, 0.55, `rgba(255,250,200,${a})`);
      } else if (z === 1 && i < 2) {
        const x = ((s * 2 + T * 9) % 150) - 25,
          y = top + h * (0.25 + i * 0.4);
        c.globalAlpha = 0.13;
        ell(c, x, y + 6, 5, 1.6, '#123');
        c.globalAlpha = 1;
        c.strokeStyle = '#fff';
        c.lineWidth = 1.1;
        c.lineCap = 'round';
        const f = Math.sin(T * 5 + i) * 1.4;
        c.beginPath();
        c.moveTo(x - 4.4, y - f);
        c.quadraticCurveTo(x - 2, y - 1.8, x, y);
        c.quadraticCurveTo(x + 2, y - 1.8, x + 4.4, y - f);
        c.stroke();
      }
    }
  };
})();
