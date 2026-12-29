/*
 * p4: scenery that changes the further you get in Snake, Sky Hopper, Piano Tiles and Paintball Rush.
 * Put one game back: set its name to 0 in ON below.
 */
(() => {
  const ON = { snake: 1, hopper: 1, piano: 1, paint: 1 };
  const reducedMotion = () => {
      return LESS_MOTION;
    },
    scenery = (window.ArcadeScenery = { on: ON });
  const fillGradient = (game, x0, y0, x1, y1, ...s) => {
    const gradient = game.createLinearGradient(x0, y0, x1, y1);
    s.forEach((c, i) => gradient.addColorStop(i / (s.length - 1), c));
    return gradient;
  };
  const circ = (game, x, y, r, f) => {
      if (f) game.fillStyle = f;
      game.beginPath();
      game.arc(x, y, Math.max(0, r), 0, 7);
      game.fill();
    },
    ell = (game, x, y, a, b, f, r) => {
      if (f) game.fillStyle = f;
      game.beginPath();
      game.ellipse(x, y, a, b, r || 0, 0, 7);
      game.fill();
    },
    poly = (game, f, ...p) => {
      game.fillStyle = f;
      game.beginPath();
      for (let i = 0; i < p.length; i += 2) game.lineTo(p[i], p[i + 1]);
      game.closePath();
      game.fill();
    },
    fillRoundRect = (game, x, y, w, h, r, f) => {
      if (f) game.fillStyle = f;
      game.beginPath();
      game.roundRect(x, y, w, h, r);
      game.fill();
    };
  const petal = (game, x, y, r, col, n, mid) => {
    game.fillStyle = col;
    for (let i = 0; i < (n || 5); i++) {
      const a = (i * 6.283) / (n || 5);
      game.beginPath();
      game.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.56, 0, 7);
      game.fill();
    }
    circ(game, x, y, r * 0.4, mid || '#FFD25E');
  };
  const flake = (game, x, y, r, col) => {
    game.strokeStyle = col;
    game.lineWidth = r * 0.2;
    game.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3 + 0.3,
        X = Math.cos(a) * r,
        Y = Math.sin(a) * r;
      game.beginPath();
      game.moveTo(x - X, y - Y);
      game.lineTo(x + X, y + Y);
      game.stroke();
    }
  };
  const starfish = (game, x, y, r, a, col) => {
    game.fillStyle = col;
    game.strokeStyle = col;
    game.lineJoin = 'round';
    game.lineWidth = r * 0.35;
    game.beginPath();
    for (let i = 0; i < 10; i++) {
      const q = i % 2 ? r * 0.42 : r,
        b = a + (i * Math.PI) / 5;
      game.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q);
    }
    game.closePath();
    game.fill();
    game.stroke();
    for (let i = 0; i < 5; i++) {
      const b = a + (i * Math.PI) / 2.5;
      circ(game, x + Math.cos(b) * r * 0.55, y + Math.sin(b) * r * 0.55, r * 0.1, 'rgba(255,255,255,.7)');
    }
  };
  /* a painted picture per zone; only the zone you are in and the one you left are kept */
  const layer = (state, id, w, h, k, paint) => {
    const L = state._zc || (state._zc = {}),
      K = id + '|' + w + '|' + h.toFixed(1) + '|' + k.toFixed(2);
    if (!L[K]) {
      const canvas = (L[K] = document.createElement('canvas'));
      canvas.width = Math.ceil(w * k);
      canvas.height = Math.ceil(h * k);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(k, 0, 0, k, 0, 0);
      paint(ctx);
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
  const show = (ctx, state, t, id, pic, x, y, w, h, ox, oy) => {
    if (state._zi == null) state._zi = id;
    if (id !== state._zi) {
      state._zp = state._zi;
      state._zi = id;
      state._zt = t;
    }
    const e = state._zp == null ? 1 : (t - state._zt) / 900;
    if (e < 1) {
      ctx.drawImage(pic(state._zp), x, y, w, h);
      ctx.save();
      if (reducedMotion()) ctx.globalAlpha = e;
      else {
        const r = (1 - Math.pow(1 - e, 2)) * Math.hypot(100, state.H);
        ctx.fillStyle = 'rgba(255,255,255,' + 0.75 * (1 - e) + ')';
        ctx.beginPath();
        ctx.arc(ox, oy, r + 2.4, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, 7);
        ctx.clip();
      }
      ctx.drawImage(pic(id), x, y, w, h);
      ctx.restore();
    } else {
      state._zp = null;
      ctx.drawImage(pic(id), x, y, w, h);
    }
  };
  const say = (state, id, name, y) => {
    if (state._zn == null) {
      state._zn = id;
      return;
    }
    if (state._zn !== id) {
      state._zn = id;
      arcPop(state, name, 50, y, '#fff', true);
      playEffect('chime', { vol: 0.45, pitch: 1.1 });
    }
  };
  const px = () => ARS.k * ARS.dpr;

  /* Snake: garden, lagoon, blossom park, snow, moonlight */
  const top = 17,
    columns = 13,
    SCENE_NAMES = [
      ['Garden'],
      ['Lagoon', '#F6DFA6', '#E9C982', '#C6F0EE', '#B2E6E8', 'rgba(40,130,150,.30)'],
      ['Blossom Park', '#D77FB4', '#B85F9C', '#EBDDF9', '#DFCDF3', 'rgba(120,70,160,.28)'],
      ['Snowy Hill', '#8FB6D9', '#6C97C4', '#F1F8FF', '#E0EDFA', 'rgba(80,120,175,.28)'],
      ['Moonlight', '#2C2F6B', '#1D2050', '#9384D0', '#8676C6', 'rgba(15,15,60,.4)'],
    ];
  const snakePaint = (z, height, R) => game => {
    const T = SCENE_NAMES[z],
      cellSize = 100 / (columns + 1),
      x0 = cellSize / 2,
      w = cellSize * columns,
      h = cellSize * R,
      by = top + h;
    game.fillStyle = fillGradient(game, 0, 0, 0, height, T[1], T[2]);
    game.fillRect(0, 0, 100, height);
    let k = 0;
    if (z === 1) {
      for (let i = 0; i < 150; i++)
        circ(
          game,
          (i * 37.7) % 100,
          (i * 53.9) % height,
          0.28,
          i % 2 ? 'rgba(170,120,50,.35)' : 'rgba(255,255,255,.5)',
        );
      game.lineWidth = 0.8;
      game.strokeStyle = 'rgba(180,130,60,.28)';
      for (let y = 2; y < height; y += 7) {
        game.beginPath();
        for (let x = 0; x <= 100; x += 4) game.lineTo(x, y + Math.sin(x * 0.16 + y) * 1.2);
        game.stroke();
      }
    } else
      for (let y = top - 13; y < height + 4; y += 4.6)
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
          circ(game, X, Y, 3.5, c[k % 3]);
          circ(game, X - 0.9, Y - 1, 1.9, 'rgba(255,255,255,' + (z === 4 ? 0.07 : 0.28) + ')');
        }
    fillRoundRect(
      game,
      x0 - 1.5,
      top - 1.5,
      w + 3,
      h + 3.6,
      4.5,
      z === 1 ? '#FFF6DD' : z === 3 ? 'rgba(70,110,165,.5)' : z === 2 ? 'rgba(110,40,110,.42)' : 'rgba(8,8,40,.6)',
    );
    game.save();
    game.beginPath();
    game.roundRect(x0 - 0.7, top - 0.7, w + 1.4, h + 1.4, 3.4);
    game.clip();
    for (let y = 0; y < R; y++)
      for (let x = 0; x < columns; x++) {
        game.fillStyle = (x + y) % 2 ? T[3] : T[4];
        game.fillRect(
          x0 + x * cellSize - (x ? 0 : 1),
          top + y * cellSize - (y ? 0 : 1),
          cellSize + 1.1,
          cellSize + 1.1,
        );
      }
    game.lineCap = 'round';
    for (let i = 0; i < 24; i++) {
      const X = x0 + (((i * 37) % columns) + 0.3 + ((i * 13) % 5) * 0.1) * cellSize,
        Y = top + (((i * 53) % R) + 0.6) * cellSize;
      if (z === 1) {
        game.strokeStyle = 'rgba(255,255,255,.75)';
        game.lineWidth = 0.45;
        game.beginPath();
        game.moveTo(X - 2, Y);
        game.quadraticCurveTo(X - 1, Y - 1.2, X, Y);
        game.quadraticCurveTo(X + 1, Y + 1.2, X + 2, Y);
        game.stroke();
      } else if (z === 2) {
        ell(game, X, Y, 0.95, 0.5, 'rgba(233,120,178,.55)', i);
        ell(game, X + 1.3, Y + 0.8, 0.8, 0.42, 'rgba(255,165,207,.8)', i * 2);
      } else if (z === 3) flake(game, X, Y, 1.3, 'rgba(120,165,215,.5)');
      else {
        game.strokeStyle = 'rgba(190,205,255,.35)';
        game.lineWidth = 0.34;
        game.beginPath();
        for (const d of [-0.8, 0.1, 0.9]) {
          game.moveTo(X, Y);
          game.lineTo(X + d, Y - 1.8);
        }
        game.stroke();
      }
    }
    game.fillStyle = fillGradient(game, 0, top, 0, top + 5, T[5], 'rgba(0,0,0,0)');
    game.fillRect(0, top - 1, 100, 6);
    game.fillStyle = fillGradient(game, x0, 0, x0 + 3.5, 0, T[5], 'rgba(0,0,0,0)');
    game.fillRect(x0 - 1, top, 5, h);
    if (z === 4) {
      const gradient = game.createRadialGradient(72, top + h * 0.25, 3, 72, top + h * 0.25, h * 0.6);
      gradient.addColorStop(0, 'rgba(225,232,255,.34)');
      gradient.addColorStop(1, 'rgba(225,232,255,0)');
      game.fillStyle = gradient;
      game.fillRect(0, top, 100, h);
    }
    game.restore();
    const n = Math.max(1, Math.floor(h / 13));
    if (z === 1) {
      for (let i = 0; i < n; i++) {
        starfish(game, 1.9, top + 6 + i * 13, 1.5, i, ['#FF8A6B', '#FF9CC6'][i % 2]);
        ell(game, 98.2, top + 12 + i * 13, 1.4, 1.1, '#fff');
        ell(game, 98.2, top + 12.3 + i * 13, 0.8, 0.6, '#FFC9B0');
      }
      for (const [x, s] of [
        [13, 1],
        [87, -1],
      ]) {
        const y = by + 13;
        game.strokeStyle = '#B07A45';
        game.lineWidth = 1.8;
        game.beginPath();
        game.moveTo(x - s * 4, y + 3);
        game.quadraticCurveTo(x - s * 2, y - 3, x, y - 6);
        game.stroke();
        for (let j = 0; j < 6; j++) {
          const a = -3.3 + j * 0.72;
          game.save();
          game.translate(x, y - 6);
          game.rotate(a);
          ell(game, 4, 0, 4.4, 1.25, j % 2 ? '#3FB873' : '#2F9E62');
          game.restore();
        }
        circ(game, x, y - 5.6, 0.9, '#8A5A30');
      }
      circ(game, 50, by + 9.4, 3.4, '#fff');
      for (let i = 0; i < 3; i++) {
        game.fillStyle = ['#FF5C93', '#FFD25E', '#4FB8F0'][i];
        game.beginPath();
        game.moveTo(50, by + 9.4);
        game.arc(50, by + 9.4, 3.4, i * 2.1, i * 2.1 + 1.05);
        game.fill();
      }
      starfish(game, 32, by + 9, 2, 0.4, '#FF8A6B');
      starfish(game, 69, by + 8.6, 1.8, 1, '#B48BF0');
    }
    if (z === 2) {
      for (let i = 0; i < n; i++) {
        petal(game, 1.7, top + 5 + i * 13, 1.35, '#fff', 5, '#FF8FBE');
        petal(game, 98.3, top + 11 + i * 13, 1.35, '#FFE0F0', 5, '#FF6FA8');
      }
      for (let i = 0; i < 11; i++)
        petal(game, 5 + i * 9, by + 6 + ((i * 5) % 4) * 1.6, 1.9, ['#fff', '#FFD0E5', '#C9A6FF'][i % 3], 5, '#FF7DB0');
    }
    if (z === 3) {
      for (let i = 0; i < n; i++) {
        flake(game, 1.8, top + 6 + i * 13, 1.5, '#5E8CC2');
        flake(game, 98.2, top + 12 + i * 13, 1.5, '#5E8CC2');
      }
      for (const x of [8, 20, 80, 92]) {
        for (let j = 0; j < 3; j++) {
          const y = by + 12 - j * 3,
            W = 5 - j * 1.2;
          poly(game, '#2F7F6B', x - W, y, x + W, y, x, y - 4.6);
          poly(game, '#fff', x - W * 0.55, y - 2.1, x + W * 0.55, y - 2.1, x, y - 4.6);
        }
      }
      circ(game, 50, by + 11, 3.8, '#fff');
      circ(game, 50, by + 6.2, 2.6, '#fff');
      circ(game, 49.1, by + 5.8, 0.35, '#2A2D3A');
      circ(game, 50.9, by + 5.8, 0.35, '#2A2D3A');
      poly(game, '#FF9A3D', 50, by + 6.3, 50, by + 7, 52.4, by + 6.8);
      fillRoundRect(game, 47.6, by + 7.9, 4.8, 1, 0.5, '#FF5C93');
    }
    if (z === 4) {
      for (let i = 0; i < 40; i++)
        circ(
          game,
          (i * 37.3) % 100,
          i % 2 ? (i * 7.1) % (top - 3) : by + 4 + ((i * 5.3) % 12),
          0.22 + (i % 3) * 0.14,
          'rgba(255,255,255,.85)',
        );
      for (let i = 0; i < n; i++) {
        petal(game, 1.7, top + 5 + i * 13, 1.3, '#8FB0FF', 5, '#FFF3B0');
        petal(game, 98.3, top + 11 + i * 13, 1.3, '#C9A6FF', 5, '#FFF3B0');
      }
      for (let i = 0; i < 7; i++) {
        const x = 9 + i * 13.6,
          y = by + 10 + (i % 2) * 1.5;
        fillRoundRect(game, x - 0.7, y - 2, 1.4, 3, 0.5, '#F4EBFF');
        ell(game, x, y - 2.2, 2.6, 1.9, ['#FF7DB0', '#7FD8FF', '#C08CFF'][i % 3]);
        circ(game, x - 0.8, y - 2.8, 0.42, '#fff');
        circ(game, x + 0.9, y - 2.1, 0.36, '#fff');
      }
    }
  };
  const snakeZone = n => Math.min(4, Math.floor(n / 7));
  scenery.snakeZone = snakeZone;
  scenery.snake = (ctx, state, t, R, garden) => {
    const height = state.H,
      z = snakeZone(state.n || 0);
    say(state, z, SCENE_NAMES[z][0] + '!', state.H * 0.3);
    const h = state.sn[0],
      cellSize = 100 / (columns + 1);
    show(
      ctx,
      state,
      t,
      z,
      i => layer(state, 's' + i, 100, height, px(), i ? snakePaint(i, height, R) : game => garden(game, height, R)),
      0,
      0,
      100,
      height,
      h[0] * cellSize + cellSize,
      top + h[1] * cellSize + cellSize / 2,
    );
  };
  const sky0 = window.snakeSky;
  window.snakeSky = (ctx, state, THREE) => {
    if (!ON.snake) return sky0 && sky0(ctx, state, THREE);
    if (reducedMotion()) return;
    const z = snakeZone(state.n || 0);
    if (z < 2 && z !== 1) return;
    for (let i = 0; i < 14; i++) {
      const s = i * 37.7;
      if (z === 4) {
        const x = (s + Math.sin(THREE * 0.6 + i * 2) * 7 + 100) % 100,
          y = 20 + ((i * 61.3) % (state.H - 26)) + Math.cos(THREE * 0.5 + i) * 5,
          a = 0.3 + 0.7 * Math.max(0, Math.sin(THREE * 2.1 + i * 1.9));
        circ(ctx, x, y, 2.4, `rgba(255,240,150,${0.25 * a})`);
        circ(ctx, x, y, 0.65, `rgba(255,250,200,${a})`);
      } else if (z === 1) {
        const x = s % 100,
          y = 20 + ((i * 61.3) % (state.H - 30)),
          a = Math.max(0, Math.sin(THREE * 1.7 + i * 1.3));
        if (a > 0.05) {
          ctx.fillStyle = `rgba(255,255,255,${a * 0.9})`;
          ctx.beginPath();
          ctx.moveTo(x, y - 1.5 * a);
          ctx.lineTo(x + 0.35, y);
          ctx.lineTo(x, y + 1.5 * a);
          ctx.lineTo(x - 0.35, y);
          ctx.fill();
        }
      } else {
        const y = (s * 3 + THREE * (z === 3 ? 7 + (i % 4) * 2 : 5 + (i % 3))) % state.H,
          x = (s + Math.sin(THREE * 0.8 + i) * 5 + THREE * (z === 2 ? 2 : 0)) % 100;
        if (z === 2) ell(ctx, x, y, 1.05, 0.55, 'rgba(255,140,190,.85)', THREE + i);
        else circ(ctx, x, y, 0.5 + (i % 3) * 0.2, 'rgba(255,255,255,.95)');
      }
    }
  };

  /* Sky Hopper: hills, floating islands, cloud castles, lantern night, space */
  scenery.sky = [
    [0, '#5CB8FF', '#D6F1FF'],
    [450, '#4FA6FF', '#CFF3EE'],
    [1000, '#8E8BF2', '#FFC9B0'],
    [1700, '#4A3C9E', '#E77DAE'],
    [2700, '#141547', '#4A3A93'],
    [4200, '#0B0C2E', '#2B4A8F'],
  ];
  const HEIGHT_ZONES = [
      [0, 'Hills'],
      [350, 'Sky Islands'],
      [1000, 'Cloud Castles'],
      [1750, 'Lantern Night'],
      [2700, 'Space'],
    ],
    SP = {};
  const spr = (k, w, h, paint) => {
    let canvas = SP[k];
    if (!canvas) {
      canvas = SP[k] = document.createElement('canvas');
      canvas.width = w * 9;
      canvas.height = h * 9;
      const ctx = canvas.getContext('2d');
      ctx.scale(9, 9);
      paint(ctx);
      canvas._w = w;
      canvas._h = h;
    }
    return canvas;
  };
  const put = (c, v, x, y, s) => {
    s = s || 1;
    c.drawImage(v, x - (v._w * s) / 2, y - (v._h * s) / 2, v._w * s, v._h * s);
  };
  // a pine tree in three layers, light from the left
  const pine = (game, x, foot, tall, light, dark) => {
    for (let k = 0; k < 3; k++) {
      const wide = tall * (0.36 - k * 0.075),
        low = foot - tall * k * 0.25,
        tip = low - tall * 0.5;
      poly(game, dark, x - wide, low, x, tip, x + wide, low);
      poly(game, light, x - wide, low, x, tip, x + wide * 0.12, low);
    }
  };
  const ridge = () =>
    spr('ridge', 100, 64, game => {
      const m = (x, y, w, light, lightLow, shade, shadeLow) => {
        const at = (u, v) => [x + w * u, y + (64 - y) * v];
        poly(game, fillGradient(game, 0, y, 0, 64, light, lightLow), ...at(-1, 1), x, y, ...at(1, 1));
        poly(
          game,
          fillGradient(game, 0, y, 0, 64, shade, shadeLow),
          x,
          y,
          ...at(1, 1),
          ...at(0.18, 1),
          ...at(0.1, 0.62),
          ...at(0.2, 0.4),
        );
        // ridges running down both sides
        poly(game, 'rgba(255,255,255,.16)', ...at(-0.3, 0.42), ...at(-0.36, 0.72), ...at(-0.62, 1), ...at(-0.72, 0.84));
        poly(
          game,
          'rgba(40,70,140,.12)',
          ...at(-0.16, 0.36),
          ...at(-0.1, 0.7),
          ...at(-0.3, 1),
          ...at(-0.08, 1),
          ...at(0.02, 0.6),
        );
        poly(game, 'rgba(255,255,255,.12)', ...at(0.34, 0.4), ...at(0.4, 0.74), ...at(0.66, 1), ...at(0.52, 0.66));
        // the snow on top, in the light and in the shade
        const snow = [
          [-0.29, 0.29],
          [-0.2, 0.25],
          [-0.13, 0.33],
          [-0.05, 0.24],
          [0.03, 0.35],
        ];
        poly(game, '#fff', x, y, ...snow.flatMap(p => at(...p)), ...at(0.1, 0.18));
        poly(
          game,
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
      game.fillStyle = fillGradient(game, 0, 40, 0, 60, 'rgba(224,246,255,0)', 'rgba(224,246,255,.6)');
      game.globalCompositeOperation = 'source-atop';
      game.fillRect(0, 38, 100, 26);
      game.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 17; i++)
        pine(game, i * 6.5 - 2, 66 - ((i * 7) % 4), 13 + ((i * 5) % 6), '#8FD3B0', '#6DBB97');
      for (let i = 0; i < 14; i++)
        pine(game, i * 7.6 + 1.5, 68 - ((i * 5) % 3), 10 + ((i * 3) % 5), '#62BE8A', '#469E70');
    });
  const isle = n =>
    spr('isle' + n, 44, 46, game => {
      poly(game, '#A9785A', 5, 20, 39, 20, 30, 32, 24, 42, 19, 34, 11, 29);
      poly(game, '#8A5C48', 22, 20, 39, 20, 30, 32, 24, 42);
      ell(game, 22, 20, 18.5, 5, '#5DBB5A');
      ell(game, 22, 18.8, 18, 4.2, '#8EDD74');
      if (n === 0) {
        fillRoundRect(game, 13, 9, 10, 9.5, 0.8, '#FFF3E0');
        poly(game, '#FF7DB0', 11, 10, 18, 3, 25, 10);
        fillRoundRect(game, 16.4, 13, 3, 5.5, 1.2, '#8A5C48');
        fillRoundRect(game, 20.2, 12, 2, 2, 0.4, '#7FD0FF');
        fillRoundRect(game, 30, 10, 1.6, 8, 0.4, '#8A5C48');
        circ(game, 30.8, 8.6, 4.6, '#3FA968');
        circ(game, 29.6, 7.3, 2.3, '#6CCB85');
      } else if (n === 1) {
        for (const [x, s] of [
          [13, 1],
          [22, 1.35],
          [31, 0.95],
        ]) {
          fillRoundRect(game, x - 0.7, 13, 1.4, 5.5, 0.4, '#8A5C48');
          circ(game, x, 12 - s * 2, 4 * s, '#FF9CC6');
          circ(game, x - 1.2, 11 - s * 2.4, 2 * s, '#FFC6DE');
        }
      } else {
        fillRoundRect(game, 20, 2, 4.4, 17, 0.6, '#fff');
        for (let i = 0; i < 3; i++) ((game.fillStyle = '#FF6FA8'), game.fillRect(20, 4.4 + i * 5, 4.4, 2.4));
        poly(game, '#7B5BE0', 19, 2.6, 22.2, -1, 25.4, 2.6);
        circ(game, 32, 14.5, 3.4, '#3FA968');
        petal(game, 12, 17, 1.4, '#fff');
      }
      game.fillStyle = fillGradient(game, 0, 20, 0, 45, 'rgba(190,240,255,.95)', 'rgba(190,240,255,0)');
      game.beginPath();
      game.roundRect(33, 19.5, 2.8, 25, 1);
      game.fill();
    });
  const ball = n =>
    spr('ball' + n, 22, 32, game => {
      const C = [
        ['#FF5C93', '#FFD3E4'],
        ['#7B5BE0', '#D9CCFF'],
        ['#2FB6A5', '#D2F7EF'],
      ][n];
      game.save();
      game.beginPath();
      game.arc(11, 11, 10, 0, 7);
      game.clip();
      for (let i = 0; i < 5; i++) {
        game.fillStyle = C[i % 2];
        game.beginPath();
        game.ellipse(11, 11, [10.5, 8, 5.4, 2.7, 0.01][i] || 0.1, 10.5, 0, 0, 7);
        game.fill();
      }
      circ(game, 7.4, 6, 2.6, 'rgba(255,255,255,.4)');
      game.restore();
      game.strokeStyle = '#8A5C48';
      game.lineWidth = 0.4;
      for (const side of [-1, 1]) {
        game.beginPath();
        game.moveTo(11 + side * 6, 19);
        game.lineTo(11 + side * 2.4, 26);
        game.stroke();
      }
      fillRoundRect(game, 8.2, 25.6, 5.6, 4.4, 1, '#C98B52');
      fillRoundRect(game, 8.2, 25.6, 5.6, 1.2, 0.6, '#8A5C48');
    });
  const castle = () =>
    spr('castle', 60, 58, game => {
      const tw = (x, y, w, h, r) => {
        fillRoundRect(
          game,
          x - w / 2,
          y,
          w,
          h,
          0.6,
          fillGradient(game, x - w / 2, 0, x + w / 2, 0, '#FFF7FB', '#E9C9E6'),
        );
        poly(game, r, x - w * 0.72, y + 0.4, x, y - w * 1.35, x + w * 0.72, y + 0.4);
        fillRoundRect(game, x - w * 0.13, y + 3, w * 0.26, 3.6, 0.7, '#8E6BD8');
      };
      tw(16, 24, 8, 28, '#FF7DB0');
      tw(44, 24, 8, 28, '#FF7DB0');
      fillRoundRect(game, 18, 30, 24, 22, 0.6, '#FCE6F3');
      for (let i = 0; i < 5; i++) fillRoundRect(game, 18 + i * 5.2, 27.6, 3.2, 3.2, 0.3, '#FCE6F3');
      tw(30, 14, 10, 38, '#7B5BE0');
      fillRoundRect(game, 26.4, 40, 7.2, 12, 3.4, '#8E6BD8');
      game.fillStyle = '#FFD25E';
      game.fillRect(29.8, -1, 0.5, 3);
      for (const [x, y, r] of [
        [8, 52, 7],
        [18, 50, 8],
        [30, 53, 9],
        [42, 50, 8],
        [52, 52, 7],
      ])
        circ(game, x, y, r, '#fff');
      game.globalCompositeOperation = 'source-atop';
      game.fillStyle = fillGradient(game, 0, 44, 0, 60, 'rgba(255,180,210,0)', 'rgba(190,120,200,.6)');
      game.fillRect(0, 42, 60, 18);
    });
  const lant = n =>
    spr('lant' + n, 16, 22, game => {
      const gradient = game.createRadialGradient(8, 11, 1, 8, 11, 8);
      gradient.addColorStop(0, 'rgba(255,200,110,.75)');
      gradient.addColorStop(1, 'rgba(255,170,90,0)');
      game.fillStyle = gradient;
      game.fillRect(0, 0, 16, 22);
      game.fillStyle = fillGradient(
        game,
        0,
        5,
        0,
        17,
        ...[
          ['#FFB35C', '#FFE9A8'],
          ['#FF7DB0', '#FFE0C2'],
        ][n],
      );
      game.beginPath();
      game.moveTo(4.6, 7);
      game.quadraticCurveTo(8, 3.4, 11.4, 7);
      game.lineTo(10.4, 16);
      game.lineTo(5.6, 16);
      game.closePath();
      game.fill();
      fillRoundRect(game, 5.4, 15.4, 5.2, 1, 0.4, '#B35A2E');
    });
  const planet = n =>
    spr('planet' + n, 46, 34, game => {
      const C = [
        ['#FFB27A', '#E2587F', '#FFE0B0'],
        ['#8FE3E8', '#3E7BD6', '#fff'],
        ['#D9A8FF', '#7A4BD8', '#FFC6E6'],
      ][n];
      if (n !== 1) {
        game.strokeStyle = C[2];
        game.lineWidth = 2.4;
        game.beginPath();
        game.ellipse(23, 17, 20, 5, -0.25, Math.PI, 6.283);
        game.stroke();
      }
      game.save();
      game.beginPath();
      game.arc(23, 17, 11, 0, 7);
      game.clip();
      game.fillStyle = fillGradient(game, 14, 8, 32, 26, C[0], C[1]);
      game.fillRect(0, 0, 46, 34);
      game.fillStyle = 'rgba(255,255,255,.22)';
      game.beginPath();
      game.ellipse(21, 12, 13, 2, -0.25, 0, 7);
      game.ellipse(24, 20, 13, 1.5, -0.25, 0, 7);
      game.fill();
      if (n === 1) {
        ell(game, 19, 15, 4, 3, '#6CCB85');
        ell(game, 28, 21, 4.4, 2.6, '#6CCB85');
      }
      game.restore();
      if (n !== 1) {
        game.beginPath();
        game.ellipse(23, 17, 20, 5, -0.25, 0, Math.PI);
        game.stroke();
      }
    });
  const rocket = () =>
    spr('rocket', 16, 30, game => {
      poly(game, '#FF5C93', 3, 20, 8, 12, 13, 20, 8, 18.6);
      game.fillStyle = fillGradient(game, 4, 0, 12, 0, '#fff', '#CFC6EA');
      game.beginPath();
      game.moveTo(8, 1);
      game.quadraticCurveTo(13, 8, 11, 20);
      game.lineTo(5, 20);
      game.quadraticCurveTo(3, 8, 8, 1);
      game.fill();
      circ(game, 8, 10, 2.1, '#7B5BE0');
      circ(game, 8, 10, 1.4, '#9BE3FF');
      poly(game, '#FFB02E', 5.6, 20.4, 10.4, 20.4, 8, 28);
      poly(game, '#FFF1B8', 6.8, 20.4, 9.2, 20.4, 8, 24.6);
    });
  const bow = () =>
    spr('bow', 100, 60, game => {
      game.lineWidth = 2.3;
      ['#FF6F91', '#FFB35C', '#FFE36B', '#74DB8E', '#62B8FF', '#A886F5'].forEach((k, i) => {
        game.strokeStyle = k;
        game.beginPath();
        game.arc(50, 54, 48 - i * 2.2, Math.PI, 6.2832);
        game.stroke();
      });
      game.globalCompositeOperation = 'destination-in';
      game.fillStyle = fillGradient(game, 0, 0, 0, 55, '#000', '#000', 'rgba(0,0,0,0)');
      game.fillRect(0, 0, 100, 60);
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
  scenery.hop = (ctx, state, t, h) => {
    const height = state.H;
    let z = 0;
    while (z < 4 && h >= HEIGHT_ZONES[z + 1][0]) z++;
    say(state, z, HEIGHT_ZONES[z][1] + '!', height * 0.34);
    const ry = height * 0.86 - 34 + h * 0.13;
    if (ry < height + 34) {
      ctx.globalAlpha = 0.9;
      ctx.drawImage(ridge(), 0, ry - 20, 100, 64);
      if (ry + 44 < height) {
        ctx.fillStyle = '#64BB90';
        ctx.fillRect(0, ry + 43.6, 100, height - ry - 43.6);
      }
      ctx.globalAlpha = 1;
    }
    if (h > 620 && h < 1500) {
      ctx.globalAlpha = Math.min(1, (h - 620) / 160, (1500 - h) / 160) * 0.55;
      ctx.drawImage(bow(), 0, height * 0.1 + (h - 620) * 0.2 - 6, 100, 60);
      ctx.globalAlpha = 1;
    }
    if (h > 2300) {
      const a = Math.min(1, (h - 2300) / 600);
      for (const [x, y, r, k] of [
        [20, 0.3, 46, '255,110,190'],
        [84, 0.62, 50, '90,140,255'],
        [40, 0.92, 40, '150,90,255'],
      ]) {
        const gradient = ctx.createRadialGradient(x, height * y, 0, x, height * y, r);
        gradient.addColorStop(0, `rgba(${k},${0.34 * a})`);
        gradient.addColorStop(1, `rgba(${k},0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(x - r, height * y - r, r * 2, r * 2);
      }
      if (!reducedMotion()) {
        const u = (t / 2600) % 3;
        if (u < 1) {
          const x = 100 - u * 120,
            y = height * 0.2 + u * 40;
          ctx.strokeStyle = fillGradient(
            ctx,
            x,
            y,
            x + 16,
            y - 6,
            'rgba(255,255,255,' + a * (1 - u) + ')',
            'rgba(255,255,255,0)',
          );
          ctx.lineWidth = 0.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 16, y - 6);
          ctx.stroke();
        }
      }
    }
    const end = 4700,
      hh = h > end ? 2650 + ((h - end) % 2050) : h;
    for (const [h0, p, x, f, s, d] of items()) {
      if (h > end && h0 < 2650) continue;
      const y = -24 + (hh - h0) * p + (h0 < 120 ? height * 0.42 : 0);
      if (y < -30 || y > height + 26) continue;
      ctx.globalAlpha = h0 < 1700 ? 0.62 : h0 < 2600 ? 0.9 : 0.85;
      // paler than the ledges, so nobody tries to land on them
      put(
        ctx,
        f(),
        x + (reducedMotion() ? 0 : Math.sin(t / 1900 + h0) * d),
        y + (reducedMotion() ? 0 : Math.sin(t / 1300 + h0) * d * 0.5),
        s,
      );
    }
    ctx.globalAlpha = 1;
  };

  /* Piano Tiles: a new place every 25 tiles */
  const PIANO_SCENES = [
    'Concert Hall',
    'Sunset Beach',
    'City Lights',
    'Blossom Garden',
    'Northern Lights',
    'Starry Space',
  ];
  const beams = (game, height, a) => {
    for (const [x, k] of [
      [12, 0.22],
      [50, 0],
      [88, -0.22],
    ]) {
      game.fillStyle = fillGradient(game, 0, 0, 0, height * 0.8, `rgba(255,255,255,${a})`, 'rgba(255,255,255,0)');
      game.beginPath();
      game.moveTo(x - 3, 0);
      game.lineTo(x + 3, 0);
      game.lineTo(x + 17 + k * 110, height * 0.8);
      game.lineTo(x - 17 + k * 110, height * 0.8);
      game.fill();
    }
  };
  const pianoPaint = (z, height, lineY) => ctx => {
    const G = [
      ['#4B2F9A', '#B54DAE', '#FFB3CC'],
      ['#5A4FC4', '#FF7FA0', '#FFD9A0'],
      ['#1A1C56', '#4B3FA8', '#E06BB0'],
      ['#5FB4F5', '#BFE6FF', '#FFE3F0'],
      ['#0F2452', '#1F6A86', '#7FD9C0'],
      ['#120F3A', '#3F2B86', '#A04FB8'],
    ][z];
    ctx.fillStyle = fillGradient(ctx, 0, 0, 0, height, ...G);
    ctx.fillRect(0, 0, 100, height);
    const stars = n => {
      for (let i = 0; i < n; i++)
        circ(
          ctx,
          (i * 37.3) % 100,
          ((i * 61.7) % height) * 0.62,
          0.25 + (i % 4) * 0.18,
          `rgba(255,255,255,${0.5 + (i % 3) * 0.2})`,
        );
    };
    if (z === 0) {
      beams(ctx, height, 0.3);
      for (const s of [0, 1]) {
        ctx.save();
        if (s) {
          ctx.translate(100, 0);
          ctx.scale(-1, 1);
        }
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = fillGradient(ctx, i * 5, 0, i * 5 + 5.4, 0, '#8E1F55', '#E2468A', '#8E1F55');
          ctx.beginPath();
          ctx.moveTo(i * 5, 0);
          ctx.lineTo(i * 5 + 5.3, 0);
          ctx.quadraticCurveTo(i * 5 + 4.6, height * 0.45, i * 3 + 3.6, lineY);
          ctx.lineTo(i * 3 - 0.4, lineY);
          ctx.fill();
        }
        ctx.restore();
      }
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = fillGradient(ctx, 0, 16, 0, 34, '#C2337A', '#8E1F55');
        ctx.beginPath();
        ctx.ellipse(10 + i * 20, 22, 11, 11, 0, 0, Math.PI);
        ctx.fill();
        circ(ctx, 10 + i * 20, 33.5, 1, '#FFD25E');
      }
      ctx.fillStyle = '#8E1F55';
      ctx.fillRect(0, 0, 100, 23);
    }
    if (z === 1) {
      const gradient = ctx.createRadialGradient(50, height * 0.5, 4, 50, height * 0.5, 40);
      gradient.addColorStop(0, 'rgba(255,245,190,.95)');
      gradient.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, height);
      circ(ctx, 50, height * 0.5, 13, '#FFF3B8');
      ctx.fillStyle = fillGradient(ctx, 0, height * 0.55, 0, lineY + 4, '#FF9E8C', '#3E8FC4');
      ctx.fillRect(0, height * 0.55, 100, height * 0.45);
      for (let i = 0; i < 14; i++)
        fillRoundRect(
          ctx,
          50 - (11 - i * 0.5) + ((i * 13) % 7) - 3,
          height * 0.56 + i * 2.6,
          16 - i * 0.6,
          0.9,
          0.4,
          'rgba(255,248,200,.75)',
        );
      ctx.fillStyle = '#F6D79C';
      ctx.beginPath();
      ctx.moveTo(0, lineY - 6);
      ctx.quadraticCurveTo(50, lineY - 14, 100, lineY - 6);
      ctx.lineTo(100, height);
      ctx.lineTo(0, height);
      ctx.fill();
      for (const [x, s] of [
        [7, 1],
        [93, -1],
      ]) {
        ctx.strokeStyle = '#5B2F5E';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - s * 4, lineY + 4);
        ctx.quadraticCurveTo(x - s * 2, height * 0.45, x + s * 5, height * 0.3);
        ctx.stroke();
        for (let j = 0; j < 7; j++) {
          ctx.save();
          ctx.translate(x + s * 5, height * 0.3);
          ctx.rotate(-3.6 + j * 0.68);
          ell(ctx, 10, 0, 11, 2.3, j % 2 ? '#2E7F6E' : '#25695F');
          ctx.restore();
        }
      }
    }
    if (z === 2) {
      stars(40);
      circ(ctx, 78, height * 0.2, 8, '#FFF3C9');
      circ(ctx, 81.5, height * 0.19, 7, '#2B2870');
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 9; i++) {
          const w = 9 + ((i * 5 + r) % 4) * 2,
            x = i * 12 - 4 + r * 5,
            y = height * (r ? 0.46 : 0.34) + ((i * 37 + r * 11) % 5) * height * 0.035;
          ctx.fillStyle = r ? '#241F5E' : '#3A3488';
          ctx.fillRect(x, y, w, height);
          for (let a = 0; a < w - 2.6; a += 2.6)
            for (let b = 0; b < height * 0.4; b += 4.4)
              if (((i * 7 + a * 3 + b * 5) | 0) % 3) {
                ctx.fillStyle = ['#FFD25E', '#FF9CC6', '#8FE3FF'][(i + (b | 0)) % 3];
                ctx.globalAlpha = r ? 0.95 : 0.6;
                ctx.fillRect(x + 1.2 + a, y + 2 + b, 1.4, 2.2);
              }
          ctx.globalAlpha = 1;
        }
    }
    if (z === 3) {
      circ(ctx, 20, height * 0.22, 7, '#FFF6CC');
      for (const [x, y, r] of [
        [66, 0.22, 6],
        [74, 0.2, 8],
        [83, 0.22, 6],
        [30, 0.36, 5],
        [37, 0.35, 6],
      ])
        circ(ctx, x, height * y, r, 'rgba(255,255,255,.95)');
      ell(ctx, 20, lineY + 10, 60, 34, '#A8DE8A');
      ell(ctx, 86, lineY + 12, 56, 34, '#8ACF78');
      for (const [x, s] of [
        [8, 1],
        [92, 1.1],
      ]) {
        fillRoundRect(ctx, x - 2, height * 0.36, 4, lineY - height * 0.36, 1, '#8A5C48');
        for (let i = 0; i < 15; i++) {
          const a = i * 2.4,
            r = 3 + i * 0.95;
          circ(
            ctx,
            x + Math.cos(a) * r,
            height * 0.36 + Math.sin(a) * r * 0.9,
            7 * s,
            ['#FF9CC6', '#FFB9DA', '#FF84B7'][i % 3],
          );
        }
      }
      for (let i = 0; i < 26; i++)
        petal(ctx, (i * 29) % 100, lineY - 8 + ((i * 13) % 20), 1.3, ['#fff', '#FF8FBE', '#C9A6FF'][i % 3]);
    }
    if (z === 4) {
      stars(50);
      for (let b = 0; b < 3; b++) {
        for (let x = 0; x < 100; x += 1.4) {
          const y = height * (0.2 + b * 0.09) + Math.sin(x * 0.07 + b * 2) * 9,
            l = height * 0.2 + Math.sin(x * 0.31 + b) * 8;
          ctx.fillStyle = fillGradient(
            ctx,
            0,
            y,
            0,
            y + l,
            'rgba(120,255,200,0)',
            ['rgba(110,255,190,.5)', 'rgba(120,220,255,.45)', 'rgba(230,140,255,.42)'][b],
            'rgba(120,255,220,0)',
          );
          ctx.fillRect(x, y, 1.5, l);
        }
      }
      for (const [x, y, w] of [
        [16, 0.44, 36],
        [60, 0.4, 40],
        [94, 0.46, 32],
      ]) {
        poly(ctx, '#33598C', x - w, height, x, height * y, x + w, height);
        poly(ctx, '#274775', x, height * y, x + w, height, x + w * 0.2, height);
        poly(
          ctx,
          '#F2FAFF',
          x,
          height * y,
          x - w * 0.17,
          height * y + height * 0.1,
          x - w * 0.04,
          height * y + height * 0.075,
          x + w * 0.05,
          height * y + height * 0.11,
          x + w * 0.17,
          height * y + height * 0.1,
        );
      }
      ell(ctx, 50, lineY + 18, 80, 26, '#E4F3FF');
      for (const x of [5, 15, 86, 96])
        for (let j = 0; j < 3; j++) {
          const y = lineY - j * 6,
            W = 8 - j * 2;
          poly(ctx, '#1F5C5E', x - W, y, x + W, y, x, y - 9);
        }
    }
    if (z === 5) {
      for (const [x, y, r, k] of [
        [20, 0.3, 50, '255,110,190'],
        [84, 0.55, 50, '90,140,255'],
      ]) {
        const gradient = ctx.createRadialGradient(x, height * y, 0, x, height * y, r);
        gradient.addColorStop(0, `rgba(${k},.5)`);
        gradient.addColorStop(1, `rgba(${k},0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 100, height);
      }
      stars(90);
      put(ctx, planet(0), 24, height * 0.3, 1.25);
      put(ctx, planet(1), 80, height * 0.46, 1);
      put(ctx, planet(2), 70, height * 0.2, 0.6);
      put(ctx, rocket(), 12, height * 0.52, 1);
      ell(ctx, 50, lineY + 24, 85, 30, '#8F7AD6');
      for (const [x, y, r] of [
        [14, 8, 5],
        [82, 10, 6],
        [36, 14, 3],
      ])
        ell(ctx, x, lineY + y, r, r * 0.4, 'rgba(60,40,130,.4)');
    }
    if (z && z !== 3) beams(ctx, height, 0.12);
    ell(ctx, 50, lineY + 5, 47, 11, 'rgba(40,14,70,.35)');
    ell(
      ctx,
      50,
      lineY,
      45,
      9.5,
      fillGradient(ctx, 0, lineY - 9, 0, lineY + 9, 'rgba(255,255,255,.88)', 'rgba(255,255,255,.5)'),
    );
  };
  scenery.piano = (ctx, state, t, lineY) => {
    const z = Math.floor(state.score / 25) % 6,
      height = state.H;
    if (state._zn == null || state.score % 50) say(state, z, PIANO_SCENES[z] + '!', height * 0.32);
    show(
      ctx,
      state,
      t,
      z,
      i => layer(state, 'p' + i, 100, height, px(), pianoPaint(i, height, lineY)),
      0,
      0,
      100,
      height,
      50,
      lineY,
    );
  };

  /* Paintball Rush: the field changes twice in the 75 seconds */
  const FIELD_NAMES = ['Meadow', 'Beach', 'Night Game'],
    FIELD_COLORS = [
      ['#1F6A43', '#2E8A52'],
      ['#1C7F9E', '#2FA9C4'],
      ['#17304F', '#23566B'],
    ];
  const fieldPaint = (z, H) => game => {
    const h = H - 21,
      n = 12,
      b = h / n;
    let sd = 11;
    const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const C = z === 1 ? ['#F3DCA8', '#EBCF95'] : ['#33877E', '#2D7A73'];
    for (let i = 0; i < n; i++) {
      game.fillStyle = C[i % 2];
      game.fillRect(0, i * b, 100, b + 0.2);
    }
    if (z === 1) {
      for (let i = 0; i < 700; i++)
        circ(
          game,
          random() * 100,
          random() * h,
          0.13 + random() * 0.14,
          random() < 0.5 ? 'rgba(165,115,50,.38)' : 'rgba(255,255,255,.6)',
        );
      game.lineWidth = 0.5;
      game.strokeStyle = 'rgba(190,140,75,.3)';
      for (let i = 0; i < 26; i++) {
        const x = random() * 90,
          y = random() * h;
        game.beginPath();
        game.moveTo(x, y);
        game.quadraticCurveTo(x + 3, y - 1.4, x + 6, y);
        game.quadraticCurveTo(x + 9, y + 1.4, x + 12, y);
        game.stroke();
      }
      for (const s of [0, 1]) {
        game.save();
        if (s) {
          game.translate(100, h);
          game.rotate(Math.PI);
        }
        const w = (o, f) => {
          game.fillStyle = f;
          game.beginPath();
          game.moveTo(-1, -1);
          for (let y = 0; y <= h * 0.36; y += 2)
            game.lineTo((12 - y * 0.26) * (1 - (y / (h * 0.36)) * 0.2) + o + Math.sin(y * 0.5) * 1.1, y);
          game.lineTo(-1, h * 0.36);
          game.fill();
        };
        w(2, 'rgba(205,165,100,.6)');
        w(1, '#fff');
        w(0, '#7ADDE6');
        w(-3, '#4CC3D8');
        game.restore();
      }
      for (const [x, y, c] of [
        [30, 0.12, '#FF8A6B'],
        [70, 0.3, '#FF7DB0'],
        [14, 0.55, '#FF8A6B'],
        [86, 0.62, '#B48BF0'],
        [38, 0.86, '#FF7DB0'],
      ])
        starfish(game, x, h * y, 1.7, x, c);
      for (let i = 0; i < 9; i++) {
        const x = 8 + random() * 84,
          y = random() * h;
        ell(game, x, y, 1.1, 0.85, '#fff', i);
        ell(game, x, y + 0.2, 0.6, 0.4, '#FFC9B0', i);
      }
      for (const [x, y] of [
        [62, 0.13],
        [36, 0.62],
      ]) {
        ell(game, x, h * y, 6, 3.4, 'rgba(0,60,90,.14)');
        fillRoundRect(game, x - 6, h * y - 3.4, 12, 6, 1, '#FF7DB0');
        game.fillStyle = '#fff';
        for (let j = 0; j < 3; j++) game.fillRect(x - 4 + j * 3.6, h * y - 3.4, 1.5, 6);
      }
    } else {
      game.strokeStyle = 'rgba(150,190,255,.25)';
      game.lineWidth = 0.2;
      for (let i = 0; i < 500; i++) {
        const x = random() * 100,
          y = random() * h;
        game.beginPath();
        game.moveTo(x, y);
        game.lineTo(x + (random() - 0.5) * 0.7, y - 0.9);
        game.stroke();
      }
      for (const [x, y] of [
        [14, 0.08],
        [86, 0.08],
        [50, 0.5],
        [14, 0.92],
        [86, 0.92],
      ]) {
        const gradient = game.createRadialGradient(x, h * y, 2, x, h * y, 36);
        gradient.addColorStop(0, 'rgba(255,246,205,.62)');
        gradient.addColorStop(0.5, 'rgba(215,255,235,.26)');
        gradient.addColorStop(1, 'rgba(215,255,235,0)');
        game.fillStyle = gradient;
        game.fillRect(0, 0, 100, h);
      }
      for (let i = 0; i < 16; i++)
        petal(game, 5 + random() * 90, random() * h, 0.95, ['#9FC0FF', '#D9B8FF', '#FFB3D6'][i % 3], 5, '#FFF3B0');
      game.strokeStyle = 'rgba(120,240,255,.75)';
      game.lineWidth = 0.7;
      game.strokeRect(4, 5, 92, h - 11);
      game.strokeStyle = 'rgba(120,240,255,.2)';
      game.lineWidth = 2.4;
      game.strokeRect(4, 5, 92, h - 11);
    }
  };
  const pz = state => Math.min(2, Math.floor(Math.max(0, Math.min(74.9, state.t)) / 25));
  scenery.turf = (c, state, t, H, turf) => {
    const z = pz(state);
    say(state, z, FIELD_NAMES[z] + '!', H * 0.36);
    show(
      c,
      state,
      t,
      z,
      i => (i ? layer(state, 'f' + i, 100, H - 21, 9, fieldPaint(i, H)) : turf(H)),
      0,
      21,
      100,
      H - 21,
      50,
      (H + 22) / 2,
    );
  };
  scenery.bar = (state, i) => FIELD_COLORS[pz(state)][i];
  scenery.air = (ctx, state, t, top) => {
    if (reducedMotion()) return;
    const z = pz(state),
      T = t / 1000,
      h = state.H - top;
    for (let i = 0; i < 12; i++) {
      const s = i * 37.7;
      if (z === 2) {
        const x = (s + Math.sin(T * 0.6 + i * 2) * 7 + 100) % 100,
          y = top + ((i * 61.3) % h) + Math.cos(T * 0.5 + i) * 4,
          a = Math.max(0, Math.sin(T * 2 + i * 1.9));
        circ(ctx, x, y, 1.8, `rgba(255,240,150,${0.25 * a})`);
        circ(ctx, x, y, 0.55, `rgba(255,250,200,${a})`);
      } else if (z === 1 && i < 2) {
        const x = ((s * 2 + T * 9) % 150) - 25,
          y = top + h * (0.25 + i * 0.4);
        ctx.globalAlpha = 0.13;
        ell(ctx, x, y + 6, 5, 1.6, '#123');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.1;
        ctx.lineCap = 'round';
        const f = Math.sin(T * 5 + i) * 1.4;
        ctx.beginPath();
        ctx.moveTo(x - 4.4, y - f);
        ctx.quadraticCurveTo(x - 2, y - 1.8, x, y);
        ctx.quadraticCurveTo(x + 2, y - 1.8, x + 4.4, y - f);
        ctx.stroke();
      }
    }
  };
})();
