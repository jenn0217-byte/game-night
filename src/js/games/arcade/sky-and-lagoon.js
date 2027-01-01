/* Sky Hopper climbs through a changing sky, Bubble Shooter plays in a bright lagoon. */
(() => {
  if (window.skySkinReady) return;
  window.skySkinReady = 1;
  const reducedMotion = () => {
    return LESS_MOTION;
  };
  const fx = (k, o) => {
      playEffect(k, o);
    },
    buzz = m => {
      navigator.vibrate(m);
    };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => {
    const A = hex(a),
      B = hex(b);
    return (
      '#' +
      A.map((v, i) =>
        Math.round(v + (B[i] - v) * k)
          .toString(16)
          .padStart(2, '0'),
      ).join('')
    );
  };
  const tick = (state, t) => {
    const d = Math.min(0.05, Math.max(0, (t - (state._dt2 || t)) / 1000));
    state._dt2 = t;
    return d;
  };
  function burst(state, x, y, n, cols, sp, options) {
    options = options || {};
    const L = state._p2 || (state._p2 = []);
    if (reducedMotion()) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = options.fan ? -Math.PI / 2 + (Math.random() - 0.5) * 2.8 : Math.random() * 6.283,
        v = sp * (0.4 + Math.random() * 0.8);
      L.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * (options.fan ? 0.45 : 1),
        r: (options.r || 0.9) * (0.6 + Math.random() * 0.8),
        c: cols[i % cols.length],
        t: 0,
        l: (options.l || 0.5) * (0.7 + Math.random() * 0.6),
        g: options.g == null ? 60 : options.g,
      });
    }
    if (L.length > 170) L.splice(0, L.length - 170);
  }
  function parts(ctx, state, dt, oy) {
    const L = state._p2;
    if (!L || !L.length) return;
    for (const p of L) {
      p.t += dt;
      const k = p.t / p.l;
      if (k >= 1) continue;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y - (oy || 0), p.r * (1 - k * 0.4), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    state._p2 = L.filter(p => p.t < p.l);
  }
  function pill(ctx, txt, y) {
    ctx.save();
    ctx.font = golfFont(3.4, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(txt).width + 9;
    ctx.fillStyle = 'rgba(42,45,58,.86)';
    ctx.beginPath();
    ctx.roundRect(50 - textWidth / 2, y - 4.2, textWidth, 8.4, 4.2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(txt, 50, y + 0.2);
    ctx.restore();
  }

  /* Sky Hopper */
  const SKY = [
    [0, '#5CB8FF', '#D6F1FF'],
    [700, '#6FA8FF', '#FFE3C2'],
    [1500, '#7A6BE0', '#FFB59B'],
    [2600, '#33308F', '#C36BB4'],
    [4000, '#12143F', '#4A3A93'],
  ];
  let puff = null;
  const cloud = () => {
    if (puff) return puff;
    const canvas = (puff = document.createElement('canvas'));
    canvas.width = 240;
    canvas.height = 110;
    const ctx = canvas.getContext('2d');
    const puffs = [
      [60, 72, 30],
      [104, 50, 40],
      [150, 58, 35],
      [186, 76, 25],
      [120, 80, 28],
    ];
    // every puff is a soft ball: bright where the sun is, a little blue below
    for (const [x, y, r] of puffs) {
      const soft = ctx.createRadialGradient(x - r * 0.3, y - r * 0.45, r * 0.1, x, y, r);
      soft.addColorStop(0, '#fff');
      soft.addColorStop(0.62, '#FBFDFF');
      soft.addColorStop(1, '#DCE9FA');
      ctx.fillStyle = soft;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-atop';
    const gradient = ctx.createLinearGradient(0, 34, 0, 108);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(1, 'rgba(116,150,224,.5)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 240, 110);
    return canvas;
  };
  // the hill you start from: two soft hills with mown light, tufts and flowers, painted once
  let hillPicture = null;
  const hill = () => {
    if (hillPicture) return hillPicture;
    const canvas = (hillPicture = document.createElement('canvas'));
    canvas.width = 1000;
    canvas.height = 440;
    const ctx = canvas.getContext('2d');
    ctx.scale(10, 10);
    let seed = 77;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bump = (x, y, wide, high, light, deep) => {
      const gradient = ctx.createRadialGradient(x - wide * 0.25, y - high, 2, x, y - high * 0.2, wide * 1.05);
      gradient.addColorStop(0, light);
      gradient.addColorStop(1, deep);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y, wide, high, 0, 0, 7);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = 'rgba(240,255,190,.55)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(x, y + 0.4, wide, high, 0, 0, 7);
      ctx.stroke();
      ctx.lineWidth = 0.22;
      ctx.lineCap = 'round';
      for (let i = 0; i < 150; i++) {
        const a = random() * 100,
          b = y - high + 2 + random() * 30,
          tall = 0.8 + random() * 1.1;
        ctx.strokeStyle = i % 2 ? 'rgba(38,120,62,.3)' : 'rgba(226,255,170,.42)';
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(a + (random() - 0.5) * 0.8, b - tall);
        ctx.stroke();
      }
      ctx.restore();
    };
    bump(22, 38, 62, 36, '#C4F0A0', '#7CC96A');
    bump(84, 42, 66, 36, '#A6E286', '#58B45A');
    const petals = ['#FF8FBE', '#FFFFFF', '#FFD25E'];
    for (let n = 0; n < 15; n++) {
      const x = (n * 29 + 7) % 100,
        y = 15.5 + ((n * 13) % 15);
      ctx.fillStyle = 'rgba(24,92,50,.22)';
      ctx.beginPath();
      ctx.ellipse(x + 0.2, y + 1.1, 1.3, 0.5, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = petals[n % 3];
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.arc(x + Math.cos(k * 1.257) * 0.72, y + Math.sin(k * 1.257) * 0.72, 0.56, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = n % 3 === 2 ? '#fff' : '#FFC93C';
      ctx.beginPath();
      ctx.arc(x, y, 0.46, 0, 7);
      ctx.fill();
    }
    return canvas;
  };
  const wrapHeight = (y, height) => ((y % height) + height) % height;
  window.hopperSky = function (ctx, state, t) {
    const height = state.H,
      up = -state.top + (state.top0 || 0),
      h = Math.max(0, up);
    state._dt = tick(state, t);
    const hopper = window.ArcadeScenery && ArcadeScenery.on.hopper,
      SK = hopper ? ArcadeScenery.sky : SKY;
    let i = 0;
    while (i < SK.length - 2 && h > SK[i + 1][0]) i++;
    const A = SK[i],
      B = SK[i + 1],
      progress = Math.max(0, Math.min(1, (h - A[0]) / (B[0] - A[0])));
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, mix(A[1], B[1], progress));
    gradient.addColorStop(1, mix(A[2], B[2], progress));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 100, height);
    /* stars come out near the top of the climb */
    const st = Math.max(0, Math.min(1, (h - 1700) / 1300));
    if (st > 0) {
      ctx.fillStyle = '#fff';
      for (let n = 0; n < 46; n++) {
        const x = (n * 37.7) % 100,
          y = wrapHeight(n * 53.3 + h * 0.06, height);
        ctx.globalAlpha = st * (0.35 + 0.45 * Math.abs(Math.sin(t / 900 + n)));
        ctx.beginPath();
        ctx.arc(x, y, 0.22 + (n % 4) * 0.13, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    /* sun sinks as you rise, then the moon */
    const sy = 34 + h * (hopper ? 0.1 : 0.055);
    if (sy < height + 20) {
      const gradient = ctx.createRadialGradient(79, sy, 0, 79, sy, 24);
      gradient.addColorStop(0, 'rgba(255,246,196,.95)');
      gradient.addColorStop(0.28, 'rgba(255,238,170,.6)');
      gradient.addColorStop(1, 'rgba(255,238,170,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(79, sy, 24, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FFF7D0';
      ctx.beginPath();
      ctx.arc(79, sy, 6.6, 0, 7);
      ctx.fill();
    }
    const my = -24 + (h - 2300) * 0.045;
    if (my > -12 && my < height + 12) {
      ctx.fillStyle = 'rgba(255,255,255,.13)';
      ctx.beginPath();
      ctx.arc(24, my, 13, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FFF9E6';
      ctx.beginPath();
      ctx.arc(24, my, 7.4, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(200,190,220,.55)';
      for (const [a, b, r] of [
        [-2.4, -2, 1.5],
        [2.2, 1.4, 1.9],
        [-1.5, 3, 1],
      ]) {
        ctx.beginPath();
        ctx.arc(24 + a, my + b, r, 0, 7);
        ctx.fill();
      }
    }
    if (hopper) ArcadeScenery.hop(ctx, state, t, h);
    /* clouds, three depths */
    const v = cloud(),
      m = height + 44;
    for (let n = 0; n < 9; n++) {
      const d = n % 3,
        w = [20, 30, 44][d],
        x = ((n * 41 + 17) % 112) - 6 + Math.sin(t / 5200 + n * 1.7) * 2,
        y = wrapHeight((n * m) / 9 + h * [0.1, 0.2, 0.36][d], m) - 26;
      ctx.globalAlpha = [0.42, 0.55, 0.72][d] * (1 - st * 0.72);
      ctx.drawImage(v, x - w / 2, y, w, w * 0.46);
    }
    ctx.globalAlpha = 1;
    /* the hill you start from */
    const gy = height * 0.86 + h * 0.8;
    if (gy < height + 30) {
      ctx.drawImage(hill(), 0, gy - 4, 100, 44);
    }
  };
  const hopper = ARC.hopper;
  if (hopper) {
    hopper.hud = state => (state.p.fly > 0 ? 'Flying!' : 'Climbing');

    hopper.stepSparks = function (state, dt) {
      const vy = state.p.vy,
        count = state.mon.filter(m => m.dead).length;
      hopper.stepClimb(state, dt);
      if (vy > 0 && state.p.vy < 0 && !(state.p.fly > 0)) {
        state._sq = state.t;
        const big = state.p.vy < -120;
        burst(
          state,
          state.p.x,
          state.p.y,
          big ? 16 : 8,
          big ? ['#FFD25E', '#FF8FBE', '#fff'] : ['#fff', '#E9FFD8'],
          big ? 46 : 26,
          { fan: 1, r: big ? 1.1 : 0.95, l: 0.42, g: 30 },
        );
        if (big) buzz(18);
      }
      if (state.mon.filter(m => m.dead).length > count) {
        const m = state.mon.filter(m => m.dead).pop();
        burst(state, m.x, m.y - 6, 16, ['#FFD25E', '#FF2D87', '#fff'], 40, { l: 0.55 });
        buzz(22);
      }
      if (state.p.fly > 0 && !reducedMotion() && Math.random() < 0.6)
        burst(state, state.p.x, state.p.y, 1, state.p.fk === 'dj_jet' ? ['#FF9A3D', '#FFD25E'] : ['#fff'], 14, {
          r: 1.3,
          l: 0.4,
          g: 40,
        });
      const ms = Math.floor(state.hi / 500);
      if (ms > (state._ms || 0)) {
        state._ms = ms;
        arcPop(state, (ms * 500).toLocaleString() + ' high!', 50, state.H * 0.27, '#FFD25E', true);
        fx('chime', { vol: 0.6 });
        burst(state, 50, state.top + state.H * 0.27, 18, ['#FFD25E', '#FF8FBE', '#fff', '#8FD3FF'], 44, { l: 0.7 });
      }
      if (!state._pb && state.best > 120 && state.hi > state.best) {
        state._pb = 1;
        arcPop(state, 'New best!', 50, state.H * 0.36, '#FF8FBE', true);
        fx('chime', { vol: 0.7, pitch: 1.2 });
        buzz([20, 40, 20]);
      }
    };
  }
  window.hopperEffects = (ctx, state) => parts(ctx, state, state._dt || 0.016, state.top);
  window.hopperSquash = state => {
    const e = state._sq == null ? 1 : (state.t - state._sq) / 0.16;
    return e >= 1 || e < 0 ? 0 : Math.sin(e * Math.PI);
  };
  window.scorePill = pill;

  /* Bubble Shooter */
  /* modelled pictures; null until one is ready, so the old drawing shows meanwhile */
  (() => {
    const L = {
      hopper: /^dj_|^wk_cloud/,
      roadhop: /^rh_/,
      bubble: /^wk_(bu|cor|c[bt]|fish|star)/,
      rock: /^wk_(gem|fret|gstar|ring)|^bg_rock/,
    };
    for (const k in L) {
      const g = typeof G !== 'undefined' && G[k];
      if (!g || !g.view) continue;

      let done = 0;
      addStep(g, 'view', (next, ...args) => {
        if (!done) {
          done = 1;
          attempt(() => {
            for (const n in window.GameArt || {}) if (L[k].test(n)) gamePicture(n);
          });
        }
        return next(...args);
      });
    }
  })();
  const PIC = {};
  window.arcadePicture = n => {
    const u = (window.GameArt || {})[n];
    if (!u) return null;
    let o = PIC[n];
    if (!o) o = PIC[n] = gamePicture(n);
    return o.complete && o.naturalWidth ? o : null;
  };
  let lag = null,
    lk = '';
  const weed = (game, x, y, h, col, ph) => {
    game.strokeStyle = col;
    game.lineCap = 'round';
    game.lineWidth = 2.1;
    game.beginPath();
    game.moveTo(x, y);
    for (let i = 1; i <= 6; i++) game.lineTo(x + Math.sin(i * 1.05 + ph) * 1.9, y - (h * i) / 6);
    game.stroke();
  };
  const coral = (game, x, y, s, col) => {
    game.strokeStyle = col;
    game.lineCap = 'round';
    const br = (x, y, a, l, w) => {
      const X = x + Math.cos(a) * l,
        Y = y + Math.sin(a) * l;
      game.lineWidth = w;
      game.beginPath();
      game.moveTo(x, y);
      game.lineTo(X, Y);
      game.stroke();
      if (l > s * 0.24) {
        br(X, Y, a - 0.5, l * 0.68, w * 0.76);
        br(X, Y, a + 0.48, l * 0.64, w * 0.76);
      }
    };
    br(x, y, -Math.PI / 2, s * 0.5, s * 0.16);
  };
  window.drawDayLagoon = function (ctx, state) {
    const height = state.H,
      k = ARS.k * ARS.dpr,
      C1 = arcadePicture('wk_cor1'),
      C2 = arcadePicture('wk_cor2'),
      ST = arcadePicture('wk_star'),
      id = height.toFixed(1) + '|' + k.toFixed(2) + (C1 && C2 && ST ? 'p' : '');
    if (lk !== id) {
      lk = id;
      lag = document.createElement('canvas');
      lag.width = Math.ceil(100 * k);
      lag.height = Math.ceil(height * k);
      const ctx = lag.getContext('2d');
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#E9FAFF');
      gradient.addColorStop(0.55, '#BDE8FB');
      gradient.addColorStop(1, '#8FD0F2');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, height);
      for (let i = 0; i < 5; i++) {
        const x = -8 + i * 25,
          w = 7 + (i % 3) * 4;
        const gradient = ctx.createLinearGradient(0, 0, 0, height * 0.8);
        gradient.addColorStop(0, 'rgba(255,255,255,.55)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + w, 0);
        ctx.lineTo(x + w + 26, height * 0.8);
        ctx.lineTo(x + 16, height * 0.8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(90,170,215,.32)';
      ctx.beginPath();
      ctx.ellipse(16, height - 6, 40, 20, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(88, height - 4, 36, 25, 0, 0, 7);
      ctx.fill();
      weed(ctx, 6, height - 7, 25, '#5CC79A', 0);
      weed(ctx, 11, height - 6, 17, '#45B487', 1.4);
      weed(ctx, 93, height - 7, 28, '#5CC79A', 2);
      weed(ctx, 88.5, height - 6, 16, '#45B487', 0.6);
      if (C1 && C2 && ST) {
        ctx.drawImage(C1, 9, height - 29, 20.5, 23);
        ctx.drawImage(C2, 68.5, height - 32, 23.5, 26.4);
      } else {
        coral(ctx, 20, height - 7, 17, '#FF9EC4');
        coral(ctx, 80, height - 7, 19, '#FF8A9E');
      }
      ctx.fillStyle = '#FFE9C4';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height - 8);
      for (let x = 0; x <= 100; x += 5) ctx.lineTo(x, height - 8 + Math.sin(x * 0.12) * 1.6);
      ctx.lineTo(100, height);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(222,180,120,.55)';
      for (let i = 0; i < 26; i++) {
        ctx.beginPath();
        ctx.arc((i * 31.7) % 100, height - 1 - ((i * 17) % 50) / 10, 0.34, 0, 7);
        ctx.fill();
      }
      if (C1 && C2 && ST) {
        ctx.save();
        ctx.translate(88, height - 5);
        ctx.rotate(0.25);
        ctx.drawImage(ST, -4, -4, 8, 8);
        ctx.restore();
      }
    }
    ctx.drawImage(lag, 0, 0, 100, height);
    const t = state.t || 0;
    if (!reducedMotion())
      for (let i = 0; i < 9; i++) {
        const y = height - 12 - ((t * (3.4 + (i % 3)) + i * 23) % (height * 0.62)),
          x = ((i * 37 + 9) % 100) + Math.sin(t * 1.1 + i) * 1.4,
          r = 0.7 + (i % 3) * 0.45;
        ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.stroke();
      }
    for (const [i, col, y0, sp] of [
      [0, '#FFB14A', 0.66, 5],
      [1, '#FF7FB0', 0.77, -3.8],
    ]) {
      const L = 132,
        p = ((t * Math.abs(sp) + i * 61) % L) - 16,
        x = sp > 0 ? p : 100 - p,
        y = height * y0 + Math.sin(t * 1.5 + i) * 1.5,
        FP = arcadePicture('wk_fish');
      ctx.save();
      if (FP) {
        ctx.globalAlpha = 0.92;
        ctx.translate(x, y);
        if (sp < 0) ctx.scale(-1, 1);
        ctx.rotate(Math.sin(t * 1.5 + i + 1.2) * 0.07);
        const fw = (i ? 9.5 : 12.5) * (1 + 0.03 * Math.sin(t * 9 + i));
        ctx.drawImage(FP, -fw / 2, -fw * 0.31, fw, fw * 0.625);
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = 0.62;
      ctx.translate(x, y);
      if (sp < 0) ctx.scale(-1, 1);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-3.2, 0);
      ctx.lineTo(-6.6, -2.5 + Math.sin(t * 7) * 0.5);
      ctx.lineTo(-6.6, 2.5 - Math.sin(t * 7) * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 2.5, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(2, -0.6, 0.8, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#2A2D3A';
      ctx.beginPath();
      ctx.arc(2.2, -0.6, 0.42, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  };
  window.bubbleEffects = (ctx, state, t) => parts(ctx, state, tick(state, t || performance.now()));
  const bubble = ARC.bubble;
  if (bubble) {
    bubble.landWithSparks = function (state, bubbleNow) {
      const score = state.score,
        popCount = state.pops.length,
        dropCount = state.drops.length;
      bubble.landBubble(state, bubbleNow);
      const pp = state.pops.slice(popCount),
        dd = state.drops.slice(dropCount);
      if (pp.length) {
        state._cb = (state._cb || 0) + 1;
        for (const q of pp) {
          const col = BUB.COLS[q.c];
          burst(state, q.x, q.y, 7, [col, '#fff', col], 34, { l: 0.45, g: 36 });
        }
        if (state._cb >= 2 && !state.over) {
          const w = state._cb >= 6 ? 'Amazing' : state._cb >= 4 ? 'Super' : 'Nice';
          arcPop(state, `${w} ×${state._cb}`, 50, state.H * 0.56, state._cb >= 4 ? '#FFD25E' : '#FF8FBE', true);
          const x = Math.min(5, state._cb) * 5;
          state.score += x;
          fx('note', { pitch: 1 + Math.min(8, state._cb) * 0.12, vol: 0.6 });
        }
        if (dd.length >= 4) {
          state._shk2 = reducedMotion() ? 0 : 2.2;
          buzz([20, 30, 30]);
          for (const q of dd) burst(state, q.x, q.y, 2, ['#fff', BUB.COLS[q.c]], 20, { l: 0.5 });
        }
      } else if (state.score === score) state._cb = 0;
    };
  }
  window.bubbleOffset = state => {
    let x = 0;
    if (state._shk2) {
      state._shk2 *= 0.86;
      if (state._shk2 < 0.08) state._shk2 = 0;
      x += (Math.random() - 0.5) * state._shk2;
    }
    if (!reducedMotion() && !state.ball && state.shots > 0 && (BUB.SHOTS - state.shots) % 6 === 5)
      x += Math.sin((state.t || 0) * 26) * 0.32;
    return x;
  };
  window.bubbleLowest = state => {
    let y = 0;
    for (let r = state.g.length - 1; r >= 0 && !y; r--)
      if (state.g[r].some(v => v != null)) y = bubblePosition(state, r, 0)[1];
    return y > state.H - 26 - bubbleRadius() * 4.4;
  };
  /*
   * Bubble Shooter: aim line with a landing spot, picture levels in waves, little fish to free, a
   * rainbow bubble for a streak, tap the next bubble to swap.
   */
  if (bubble) {
    const W82 = [
      ['aaaaaaaaa', 'abbaabba', 'abbbbbbba', 'abbbbbba', 'aabbbbbaa', 'ccabbacc', 'cccabaccc'],
      ['aabbccdda', 'abbccdda', 'ddaabbccd', 'daabbccd', 'ccddaabbc', 'cddaabbc', 'bbccddaab'],
      ['aaaabaaaa', 'aaabbaaa', 'abbbbbbba', 'aabbbbaa', 'aabbcbbaa', 'ddccccdd', 'dddcccddd'],
      ['aaaaaaaaa', 'bbbbbbbb', 'bccccccca', 'bcdddddc', 'bcdeeedcb', '.cdeedc.', '..cdedc..'],
      ['abcabcabc', 'abbccabb', 'ab.bc.ab.', 'ab.cc.ab', 'dd.dd.dd.', 'ed.de.ed', 'e..e..e..'],
      ['aaaaaaaaa', 'abaaaaba', 'abbacabba', 'abbccbba', 'ddbcccbdd', '.ddbbdd.', '...ddd...'],
      ['aabbaabba', 'ccddccdd', 'ccddccddc', 'aabbaabb', 'aabbaabba', 'eeddeedd', 'eeddeedde'],
    ];
    const lvl = state => {
      const w = state.wv,
        random = state.rnd,
        L = W82[(state.w0 + w) % W82.length],
        ids = [0, 1, 2, 3, 4];
      for (let i = 4; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      state.g = [];
      for (let r = 0; r < 16; r++) state.g.push(Array(BUB.C).fill(null));
      state.shift = 0;
      state.top = 18;
      state.fish = {};
      state.fr = 0;
      for (let r = 0; r < 7; r++)
        for (let c = 0; c < bubCols(state, r); c++) {
          const k = L[r][c],
            q = random(),
            z = Math.floor(random() * 5);
          if (k && k !== '.') state.g[r][c] = q < 0.27 + Math.min(0.18, w * 0.05) ? z : ids['abcde'.indexOf(k)];
        }
      const keep = hang(state);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) if (!keep.has(r + ',' + c)) state.g[r][c] = null;
      let n = 0,
        tr = 0;
      while (n < 3 && tr++ < 200) {
        const r = 1 + Math.floor(random() * 4),
          c = Math.floor(random() * bubCols(state, r)),
          k = r + ',' + c;
        if (
          state.g[r][c] == null ||
          Object.keys(state.fish).some(q => {
            const [a, b] = q.split(',').map(Number);
            return Math.abs(b - c) < 3 && Math.abs(a - r) < 2;
          })
        )
          continue;
        state.fish[k] = 1;
        n++;
      }
      state.fn = n;
    };
    const hang = state => {
      const keep = new Set(),
        st = [];
      for (let c = 0; c < bubCols(state, 0); c++)
        if (state.g[0][c] != null) {
          keep.add('0,' + c);
          st.push([0, c]);
        }
      while (st.length) {
        const [r, c] = st.pop();
        for (const [a, d] of bubNeighbors(state, r, c)) {
          const k = a + ',' + d;
          if (!keep.has(k) && state.g[a][d] != null) {
            keep.add(k);
            st.push([a, d]);
          }
        }
      }
      return keep;
    };

    addStep(bubble, 'init', (next, state, seed) => {
      next(state, seed);
      state.wv = 0;
      state.w0 = Math.floor(state.rnd() * W82.length);
      lvl(state);
      state.cur = bubNext(state);
      state.nxt = bubNext(state);
      state.sw = [];
    });
    const group = (state, r0, c0, col) => {
      const seen = new Set([r0 + ',' + c0]),
        q = [[r0, c0]],
        o = [];
      while (q.length) {
        const [r, c] = q.pop();
        o.push([r, c]);
        for (const [a, d] of bubNeighbors(state, r, c)) {
          const k = a + ',' + d;
          if (!seen.has(k) && state.g[a][d] === col) {
            seen.add(k);
            q.push([a, d]);
          }
        }
      }
      return o;
    };
    const cell = (state, b) => {
      let best = null,
        nearest = 1e9;
      for (let r = 0; r < state.g.length; r++)
        for (let c = 0; c < bubCols(state, r); c++) {
          if (state.g[r][c] != null) continue;
          const [x, y] = bubblePosition(state, r, c),
            d = (x - b.x) ** 2 + (y - b.y) ** 2;
          if (d < nearest) {
            nearest = d;
            best = [r, c];
          }
        }
      return best;
    };
    /* the rainbow bubble becomes the colour that pops the most right where it lands */
    const wild = (state, landing) => {
      let b = null,
        n = 0;
      for (const [a, d] of bubNeighbors(state, landing[0], landing[1])) {
        const v = state.g[a][d];
        if (v == null) continue;
        const count = group(state, landing[0], landing[1], v).length;
        if (count > n) {
          n = count;
          b = v;
        }
      }
      return b == null ? bubColors(state)[0] || 0 : b;
    };
    const sim = (state, a) => {
      const radius = bubbleRadius();
      let x = 50,
        y = state.H - 12,
        vx = Math.cos(a),
        vy = Math.sin(a);
      const path = [[x, y]],
        G = [];
      for (let r = 0; r < state.g.length; r++)
        for (let c = 0; c < bubCols(state, r); c++) if (state.g[r][c] != null) G.push(bubblePosition(state, r, c));
      const lim = (radius * 1.75) ** 2;
      for (let i = 0; i < 700; i++) {
        x += vx * 1.1;
        y += vy * 1.1;
        if (x < radius) {
          x = radius;
          vx = Math.abs(vx);
          path.push([x, y]);
        }
        if (x > 100 - radius) {
          x = 100 - radius;
          vx = -Math.abs(vx);
          path.push([x, y]);
        }
        if (y <= state.top + radius || G.some(game => (game[0] - x) ** 2 + (game[1] - y) ** 2 < lim)) break;
      }
      path.push([x, y]);
      const landing = cell(state, { x, y });
      if (!landing) return { P: path, q: null, g: [] };
      const col = state.cur === 5 ? wild(state, landing) : state.cur;
      return { P: path, q: landing, g: group(state, landing[0], landing[1], col) };
    };
    window.bubbleAim = (ctx, state, sx, sy, radius) => {
      const a = Math.max(-Math.PI + 0.17, Math.min(-0.17, Math.atan2(state.aim.y - sy, state.aim.x - sx))),
        key = [a.toFixed(4), state.shots, state.cur, state.top, !!state.ball].join(),
        saved = state._sm && state._sm.key === key ? state._sm : (state._sm = Object.assign(sim(state, a), { key })),
        col = state.cur === 5 ? '#FF6FB0' : BUB.COLS[state.cur],
        off = reducedMotion() ? 0 : ((state.t || 0) * 16) % 4.4;
      let d0 = -off;
      for (let i = 1; i < saved.P.length; i++) {
        const A = saved.P[i - 1],
          B = saved.P[i],
          distance = Math.hypot(B[0] - A[0], B[1] - A[1]);
        let d = d0;
        while (d < distance) {
          if (d >= 0 && !(i === 1 && d < radius * 2.6) && !(i === saved.P.length - 1 && distance - d < radius * 0.8)) {
            const x = A[0] + ((B[0] - A[0]) * d) / distance,
              y = A[1] + ((B[1] - A[1]) * d) / distance;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x, y, 1.25, 0, 7);
            ctx.fill();
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(x, y, 0.85, 0, 7);
            ctx.fill();
          }
          d += 4.4;
        }
        d0 = d - distance;
      }
      if (saved.q) {
        const pu = reducedMotion() ? 0.5 : 0.5 + 0.5 * Math.sin((state.t || 0) * 8);
        if (saved.g.length > 2) {
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = '#fff';
          for (const [r, q] of saved.g) {
            const [x, y] = bubblePosition(state, r, q);
            ctx.globalAlpha = 0.55 + 0.45 * pu;
            ctx.beginPath();
            ctx.arc(x, y, radius * (0.93 + 0.05 * pu), 0, 7);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        const [x, y] = bubblePosition(state, saved.q[0], saved.q[1]);
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.9, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
        ctx.lineWidth = 0.45;
        ctx.strokeStyle = col;
        ctx.stroke();
      }
      return true;
    };

    addStep(bubble, 'down', (next, state, p) => {
      const y = state.H - 9;
      state.swp = 0;
      if (!state.ball && state.shots > 0 && (p.x - 67) ** 2 + (p.y - y) ** 2 < 100) {
        state.swp = 1;
        state.aim = null;
        [state.cur, state.nxt] = [state.nxt, state.cur];

        fx('tick', { vol: 0.7 });
        buzz(12);
        return;
      }
      next(state, p);
    });
    addStep(bubble, 'move', (next, state, p) => {
      if (!state.swp) next(state, p);
    });
    addStep(bubble, 'up', (next, state, p) => {
      if (state.swp) {
        state.swp = 0;
        return;
      }
      next(state, p);
    });

    bubble.landInWave = function (state, bubbleNow) {
      const at = {};
      for (const k in state.fish) {
        const [r, c] = k.split(',').map(Number);
        at[k] = bubblePosition(state, r, c);
      }
      const c5 = state.cur === 5,
        n5 = state.nxt === 5,
        cb0 = state._cb || 0;
      if (bubbleNow.c === 5) {
        const q = cell(state, bubbleNow);
        bubbleNow.c = q ? wild(state, q) : 0;
        for (let i = 0; i < 14; i++) burst(state, bubbleNow.x, bubbleNow.y, 1, [BUB.COLS[i % 5]], 46, { l: 0.6 });
      }
      const count = state.fx.length;
      bubble.landWithSparks(state, bubbleNow);
      if (c5) state.cur = 5;
      if (n5) state.nxt = 5;
      let n = 0;
      for (const k in state.fish) {
        const [r, c] = k.split(',').map(Number);
        if (state.g[r][c] != null) continue;
        delete state.fish[k];
        n++;
        state.fr++;
        state.score += 50;
        const [x, y] = at[k];
        state.sw.push({ x, y, t: -n * 0.08, s: x < 50 ? 1 : -1, w: state.wv });
        arcPop(state, 'Free! +50', x, y - 3, '#FFFFFF');
      }
      if (n) {
        fx('chime', { vol: 0.55, pitch: 1 + state.fr * 0.12 });
        buzz(18);
        if (state.fr === state.fn) {
          state.score += 150;
          arcPop(state, 'All fish free! +150', 50, state.H * 0.62, '#FF8FBE', true);
        }
      }
      if (!bubColors(state).length && state.shots > 0) {
        const x = state.shots * 20;
        state.score -= x;
        state.over = false;
        for (const f of state.fx.slice(count)) if (/^CLEARED/.test(f.txt)) f.txt = 'Cleared! +500';
        state.wv++;
        state.nw = state.t || 0;
        lvl(state);
        state.gtp = { d: 80, t: (state.t || 0) + 0.55 };
        state.cur = state.cur === 5 ? 5 : bubNext(state);
        state.nxt = bubNext(state);
        state._sm = null;
        return;
      }
      if (!state.over && (state._cb || 0) > cb0 && state._cb % 3 === 0 && state.cur !== 5 && state.nxt !== 5) {
        state.nxt = state.cur;
        state.cur = 5;
        state.rbt = state.t || 0;
        arcPop(state, 'Rainbow bubble!', 50, state.H - 34, '#FF8FBE', true);
        fx('chime', { vol: 0.7, pitch: 1.35 });
      }
      state._sm = null;
    };
    /* the rainbow bubble's picture */
    const rb = () => {
      const bubbleSprites = window.bubbleSprites || (window.bubbleSprites = {});
      if (bubbleSprites[5]) return;
      const canvas = (bubbleSprites[5] = document.createElement('canvas'));
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext('2d'),
        P = ['#FF5A78', '#FFB03A', '#FFE15A', '#4CCB7F', '#4AA3FF', '#A678FF'];
      if (ctx.createConicGradient) {
        const conicGradient = ctx.createConicGradient(-1.2, 48, 48);
        P.concat(P[0]).forEach((k, i) => conicGradient.addColorStop(i / 6, k));
        ctx.fillStyle = conicGradient;
      } else ctx.fillStyle = '#FF8FBE';
      ctx.beginPath();
      ctx.arc(48, 48, 45, 0, 7);
      ctx.fill();
      let gradient = ctx.createRadialGradient(48, 48, 18, 48, 48, 45);
      gradient.addColorStop(0, 'rgba(255,255,255,.55)');
      gradient.addColorStop(0.6, 'rgba(255,255,255,0)');
      gradient.addColorStop(1, 'rgba(60,0,60,.28)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(48, 48, 45, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 9 : 19;
        ctx.lineTo(48 + Math.cos(a) * r, 49 + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      gradient = ctx.createRadialGradient(33, 28, 0, 33, 28, 16);
      gradient.addColorStop(0, 'rgba(255,255,255,.95)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(33, 28, 16, 0, 7);
      ctx.fill();
    };
    const fish = (ctx, x, y, w, dir, rot, al) => {
      const P = arcadePicture('wk_fish');
      ctx.save();
      ctx.globalAlpha = al == null ? 1 : al;
      ctx.translate(x, y);
      if (dir < 0) ctx.scale(-1, 1);
      ctx.rotate(rot || 0);
      if (P) ctx.drawImage(P, -w / 2, -w * 0.31, w, w * 0.625);
      else {
        ctx.fillStyle = '#FF9A3A';
        ctx.beginPath();
        ctx.ellipse(0, 0, w * 0.36, w * 0.22, 0, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-w * 0.3, 0);
        ctx.lineTo(-w * 0.5, -w * 0.2);
        ctx.lineTo(-w * 0.5, w * 0.2);
        ctx.fill();
      }
      ctx.restore();
    };
    window.bubbleFish = (ctx, state, x, y, radius, v) => {
      const gradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.35, 0, x, y, radius * 0.86);
      gradient.addColorStop(0, 'rgba(255,255,255,.98)');
      gradient.addColorStop(1, 'rgba(214,241,255,.94)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.76, 0, 7);
      ctx.fill();
      const t = state.t || 0,
        q = reducedMotion() ? 0 : Math.sin(t * 3 + x);
      fish(ctx, x + q * 0.25, y, radius * 1.42, Math.sin(t * 0.7 + x * 3) > 0 ? 1 : -1, q * 0.09);
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath();
      ctx.ellipse(x - radius * 0.38, y - radius * 0.46, radius * 0.2, radius * 0.11, -0.6, 0, 7);
      ctx.fill();
    };
    /* each wave has its own light: day, sunset, night with glowing jellyfish */
    const TN = [null, ['rgba(255,176,120,.5)', 'rgba(255,120,170,.42)'], ['rgba(24,28,110,.72)', 'rgba(58,24,120,.6)']];
    window.drawLagoon = (ctx, state) => {
      window.drawDayLagoon(ctx, state);
      const T = TN[(state.wv || 0) % 3];
      if (!T || state.wv == null) return;
      const height = state.H,
        gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, T[0]);
      gradient.addColorStop(1, T[1]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, height);
      if (state.wv % 3 === 2) {
        const t = reducedMotion() ? 0 : state.t || 0;
        for (let i = 0; i < 4; i++) {
          const x = 14 + i * 24 + Math.sin(t * 0.4 + i) * 4,
            y = height * (0.5 + 0.1 * (i % 3)) + Math.sin(t * 0.9 + i * 2) * 3,
            r = 3.4 + (i % 2) * 1.4,
            b = 1 + 0.08 * Math.sin(t * 2.4 + i),
            L = ['#FF9ED0', '#8FD8FF', '#C7A6FF', '#9CF0D0'][i];
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = L;
          ctx.beginPath();
          ctx.arc(x, y, r * 2.1, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.ellipse(x, y, r * b, (r * 0.86) / b, 0, Math.PI, 0);
          ctx.quadraticCurveTo(x, y + r * 0.35, x - r * b, y);
          ctx.fill();
          ctx.strokeStyle = L;
          ctx.lineWidth = 0.5;
          ctx.lineCap = 'round';
          for (let k = -1; k < 2; k++) {
            ctx.beginPath();
            ctx.moveTo(x + k * r * 0.5, y + r * 0.15);
            ctx.quadraticCurveTo(
              x + k * r * 0.5 + Math.sin(t * 3 + k + i) * 1.1,
              y + r * 0.9,
              x + k * r * 0.45,
              y + r * 1.6,
            );
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
    };
    const pill82 = (ctx, x, y, w, h) => {
      ctx.fillStyle = 'rgba(255,255,255,.94)';
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
      ctx.fill();
      ctx.strokeStyle = '#F9B9D3';
      ctx.lineWidth = 0.35;
      ctx.stroke();
    };

    bubble.drawGauges = function (ctx, state, t) {
      if (state.wv == null) return bubble.drawSliding(ctx, state, t);
      rb();
      bubble.drawSliding(ctx, state, t);
      const height = state.H,
        radius = bubbleRadius(),
        T = state.t || 0;
      // six lights on the ceiling: how many shots until it drops
      if (!state.over) {
        const u = (BUB.SHOTS - state.shots) % 6,
          y = state.top - 1.5 + (window.BubbleMotion ? BubbleMotion.gy(state) : 0);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.roundRect(37, y - 1.9, 26, 3.8, 1.9);
        ctx.fill();
        ctx.strokeStyle = '#E0317D';
        ctx.lineWidth = 0.35;
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i < 6 - u ? (u === 5 ? '#E02050' : '#FF6FA8') : '#F3DCE6';
          ctx.beginPath();
          ctx.arc(41 + i * 3.6, y, 1.15, 0, 7);
          ctx.fill();
        }
      }
      for (const q of state.sw) {
        const a = q.t;
        if (a < 0) continue;
        const x = q.x + q.s * (a * 10 + a * a * 26),
          y = q.y + Math.sin(a * 7) * 2.2 - a * 6;
        fish(ctx, x, y, radius * 2.3, q.s, Math.sin(a * 14) * 0.12);
      }
      // until the first bubble flies: how to shoot
      if (state.shots === BUB.SHOTS && !state.ball && !state.aim)
        scorePill(ctx, handWords('Drag to aim, let go to shoot', '← → aim · space shoots'), height * 0.66);
      pill82(ctx, 33, height - 8, 17, 6);
      for (let i = 0; i < state.fn; i++)
        fish(ctx, 33 + (i - (state.fn - 1) / 2) * 4.9, height - 8, 5, 1, 0, i < state.fr ? 1 : 0.22);
      pill82(ctx, 33, height - 2.8, 17, 4.2);
      pill82(ctx, 67, height - 2.9, 20, 4.8);
      ctx.font = golfFont(3, 600);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2A2D3A';
      ctx.fillText(handWords('Tap to swap', 'Swap with ↓'), 67, height - 2.75);
      if (state.wv && T - state.nw < 2.2) {
        const e = T - state.nw,
          k = Math.min(1, e / 0.25) * Math.min(1, (2.2 - e) / 0.3);
        ctx.save();
        ctx.globalAlpha = k;
        ctx.translate(50, height * 0.47);
        ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#FF6FA8';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.roundRect(-25, -8, 50, 16, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D93C84';
        ctx.font = golfFont(7.4, 600);
        ctx.fillText('Wave ' + (state.wv + 1), 0, 0.4);
        ctx.restore();
      }
    };

    bubble.stepSway = function (state, dt) {
      if (state.sw) {
        for (const q of state.sw) q.t += dt;
        state.sw = state.sw.filter(q => q.t < 3);
      }
      bubble.stepBubbles(state, dt);
    };
    /* big moments share one sign in the open water, so words never pile up on each other */
    const sign = (state, a, b, tone) => {
      const T = state.t || 0,
        swap = state.mo;
      if (swap && T - swap.t < 0.25 && swap.n > (tone || 0)) return;
      state.mo = { a, b, t: T, n: tone || 0 };
    };

    bubble.land = function (state, b) {
      const dropCount = state.drops.length,
        count = state.fx.length,
        w0 = state.wv,
        fr0 = state.fr;
      bubble.landInWave(state, b);
      if (state.wv == null) return;
      const fell = state.drops.length - dropCount,
        combo = state._cb || 0,
        big = state.fx.slice(count).filter(f => f.big);
      if (state.wv !== w0) sign(state, 'All clear!', '+500', 3);
      else if (state.fr === state.fn && state.fr > fr0) sign(state, 'All fish free!', '+150', 2);
      else if (fell >= 4) sign(state, fell >= 12 ? 'Huge drop!' : 'Big drop!', `${fell} bubbles, +${fell * 20}`, 2);
      else if (combo >= 2 && big.length)
        sign(
          state,
          `${combo >= 6 ? 'Amazing' : combo >= 4 ? 'Super' : 'Nice'} ×${combo}`,
          big.some(f => /^Rainbow/.test(f.txt))
            ? 'You got a rainbow bubble'
            : combo % 3 === 2
              ? 'One more for a rainbow'
              : '',
          1,
        );
      else if (fell) sign(state, `Drop +${fell * 20}`, '', 1);
      if (state.over)
        sign(
          state,
          state.shots > 0 ? 'Too low!' : 'Last shot!',
          `${Math.round(state.score).toLocaleString()} points`,
          4,
        );
      state.fx = state.fx.filter((f, i) => i < count || !f.big);
      if (!state.over && state.shots === 5) {
        state.l5 = state.t || 0;
        fx('note', { pitch: 0.9, vol: 0.6 });
      }
    };
    /* bubbles that drop hit the sand and burst */

    bubble.step = function (state, dt) {
      bubble.stepSway(state, dt);
      if (state.wv == null) return;
      let n = 0;
      state.drops = state.drops.filter(drop => {
        if (drop.y < state.H - 9) return true;
        burst(state, drop.x, state.H - 9, 6, [BUB.COLS[drop.c], '#fff', '#BDE8FB'], 34, { fan: 1, l: 0.5, g: 90 });
        n++;
        return false;
      });
      if (n && (state.t || 0) - (state.spl || 0) > 0.05) {
        state.spl = state.t || 0;
        state.spn = (state.t || 0) - (state.sp0 || -9) < 1 ? (state.spn || 0) + 1 : 0;
        state.sp0 = state.t || 0;
        fx('pop', { vol: 0.35, pitch: 1 + Math.min(10, state.spn) * 0.07 });
      }
    };
    /* the ceiling is a wall of pink shells instead of a plain block */
    let shell = null,
      shk = 0;
    const shells = () => {
      const k = ARS_K();
      if (shell && shk === k) return shell;
      shk = k;
      shell = document.createElement('canvas');
      const h = 120,
        r = 100 / 14;
      shell.width = Math.ceil(100 * k);
      shell.height = Math.ceil(h * k);
      const ctx = shell.getContext('2d');
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.fillStyle = '#FFC3DC';
      ctx.fillRect(0, 0, 100, h);
      const row = r * 0.62;
      for (let y = h + r, i = 0; y > -r; y -= row, i++)
        for (let x = i % 2 ? 0 : r; x <= 100 + r; x += 2 * r) {
          [
            [1, '#FFFFFF'],
            [0.92, '#FFB3D1'],
            [0.68, '#FFFFFF'],
            [0.6, '#FFCCE0'],
            [0.36, '#FF9CC4'],
          ].forEach(([m, col]) => {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(x, y, r * m, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      return shell;
    };
    const ARS_K = () => {
      const A = window.arcadeState && window.arcadeState();
      return A && A.k ? A.k * A.dpr : 6;
    };
    const lowGlow = (ctx, state) => {
      if (state.over || !bubbleLowest(state)) return;
      const a = reducedMotion() ? 0.3 : 0.22 + 0.16 * Math.sin((state.t || 0) * 7);
      for (const [x0, x1] of [
        [0, 16],
        [100, 84],
      ]) {
        const gradient = ctx.createLinearGradient(x0, 0, x1, 0);
        gradient.addColorStop(0, `rgba(224,32,80,${a})`);
        gradient.addColorStop(1, 'rgba(224,32,80,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(Math.min(x0, x1), state.top, 16, state.H - state.top);
      }
    };
    const outlined = (ctx, txt, x, y, size, col, edge) => {
      ctx.font = golfFont(size, 700);
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.3;
      ctx.strokeStyle = edge || '#fff';
      ctx.strokeText(txt, x, y);
      ctx.fillStyle = col;
      ctx.fillText(txt, x, y);
    };

    bubble.draw = function (ctx, state, t) {
      bubble.drawGauges(ctx, state, t);
      if (state.wv == null) return;
      const height = state.H,
        T = state.t || 0,
        top = state.top + (window.BubbleMotion ? BubbleMotion.gy(state) : 0);
      if (top > 3.4) {
        const sh = shells(),
          hh = top - 3;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 100, hh);
        ctx.clip();
        ctx.drawImage(sh, 0, hh - 120, 100, 120);
        const gradient = ctx.createLinearGradient(0, hh - 5, 0, hh);
        gradient.addColorStop(0, 'rgba(179,36,106,0)');
        gradient.addColorStop(1, 'rgba(179,36,106,.2)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, hh - 5, 100, 5);
        ctx.restore();
      }
      lowGlow(ctx, state);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      /* three pops in a row make a rainbow bubble: the pips show how close it is */
      if (!state.over) {
        const has = state.cur === 5 || state.nxt === 5,
          n = has ? 3 : (state._cb || 0) % 3,
          bubbleSprite = window.bubbleSprites && window.bubbleSprites[5];
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = i < n ? '#FF5C9E' : '#F3DCE6';
          ctx.beginPath();
          ctx.arc(27.4 + i * 3.5, height - 2.6, 1.25, 0, 7);
          ctx.fill();
        }
        if (bubbleSprite) {
          const r = has && !reducedMotion() ? 1.75 + 0.2 * Math.sin(T * 6) : 1.6;
          ctx.globalAlpha = has ? 1 : 0.55;
          ctx.drawImage(bubbleSprite, 38.6 - r, height - 2.6 - r, r * 2, r * 2);
          ctx.globalAlpha = 1;
        }
      }
      /* shots left, big on the cannon */
      {
        const hot = state.shots <= 5,
          pu = hot && !reducedMotion() ? 1 + 0.08 * Math.sin(T * 8) : 1;
        ctx.save();
        ctx.translate(50, height - 3.4);
        ctx.scale(pu, pu);
        outlined(ctx, String(state.shots), 0, 0, 5, hot ? '#E02050' : '#D93C84');
        ctx.restore();
      }
      if (state.l5 != null && !state.over && T - state.l5 < 1.6) {
        const e = T - state.l5;
        ctx.globalAlpha = Math.min(1, (1.6 - e) / 0.3);
        outlined(ctx, 'Last 5 shots', 50, height * 0.7, 6.4, '#E02050');
        ctx.globalAlpha = 1;
      }
      const swap = state.mo,
        life = swap && swap.n === 4 ? 99 : 1.25;
      if (swap && !(state.wv && T - state.nw < 2.2)) {
        /* the clock stops when the game is over, so the last sign times itself */
        if (swap.n === 4 && !swap.at) swap.at = t;
        const e = swap.n === 4 ? (t - swap.at) / 1000 : T - swap.t;
        if (e < life) {
          const k = reducedMotion()
              ? 1
              : e < 0.16
                ? 0.4 + (e / 0.16) * 0.75
                : 1 + 0.15 * Math.exp(-(e - 0.16) * 12) * Math.cos((e - 0.16) * 26),
            z = swap.n >= 2 ? 11 : 8.4,
            fit = Math.min(1, 11 / Math.max(6, swap.a.length));
          ctx.globalAlpha = Math.min(1, (life - e) / 0.3);
          ctx.translate(50, height * 0.55 - Math.min(3, e * 3));
          ctx.scale(k, k);
          outlined(
            ctx,
            swap.a,
            0,
            0,
            z * (0.55 + 0.45 * fit) * (swap.a.length > 11 ? 0.92 : 1),
            swap.n >= 2 ? '#E0317D' : '#D93C84',
          );
          if (swap.b) outlined(ctx, swap.b, 0, z * 0.86, 4.4, '#2A2D3A');
        }
      }
      ctx.restore();
    };
    bubble.endMs = 1900;
    bubble.how =
      'Drag to aim, let go to shoot. Match 3 or more of a color to pop them. Free the little fish for extra points. 45 shots.';
    bubble.rules = [
      'Higher score wins',
      'You both get the same level.',
      'Drag to aim, let go to shoot. Tap the next bubble to swap.',
      'Match 3 or more of a color to pop. Bubbles left hanging drop for double points.',
      'Free a fish for 50 points, all three for 150 more.',
      'Pop three shots in a row for a rainbow bubble. It matches any color.',
      'The ceiling drops every 6 shots. Clear the board and the next wave comes.',
    ];
  }

  /* Rhythm Rock: moving stage lights, a cheering crowd, sparks on every hit */
  window.rockStageLights = function (ctx, state) {
    const height = state.H,
      b = ((state.t || 0) * (state.bpm || 120)) / 60,
      pu = reducedMotion() ? 0.4 : Math.pow(1 - (((b % 1) + 1) % 1), 2),
      hot = Math.min(1, (state.combo || 0) / 30),
      C = ['#FF2D87', '#5CC8FF', '#FFD25E', '#9B5CFF'];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const x = [4, 34, 66, 96][i],
        a = (reducedMotion() ? 0 : Math.sin(b * 0.39 + i * 1.7) * 0.32) + [0.42, 0.16, -0.16, -0.42][i],
        L = height * 0.62,
        w = 0.13,
        gradient = ctx.createLinearGradient(x, 15, x + Math.sin(a) * L, 15 + Math.cos(a) * L);
      gradient.addColorStop(0, C[i]);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.2 + 0.16 * pu + 0.2 * hot;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(x - 1, 13);
      ctx.lineTo(x + 1, 13);
      ctx.lineTo(x + Math.sin(a + w) * L, 13 + Math.cos(a + w) * L);
      ctx.lineTo(x + Math.sin(a - w) * L, 13 + Math.cos(a - w) * L);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    if (window.rockStagePicture)
      try {
        rockStagePicture(ctx, state);
      } catch (error) {
        window.rockStagePicture = null;
        console.warn('rock stage', error);
      }
    const y0 = height * 0.36 + 3.5;
    ctx.fillStyle = 'rgba(16,6,34,.92)';
    for (let i = 0; i < 15; i++) {
      const x = i * 7.3 - 1,
        j = reducedMotion() ? 0 : Math.abs(Math.sin((b * 0.5 + i * 0.37) * Math.PI)) * (1 + hot * 2.4),
        y = y0 + (i % 3) * 2.6 - j;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x, y + 7, 4, 5.4, 0, 0, 7);
      ctx.fill();
      if ((i * 7) % 5 < 2 + hot * 3) {
        ctx.strokeStyle = 'rgba(16,6,34,.92)';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 2.4, y + 4);
        ctx.lineTo(x - 3.6, y - 4.4);
        ctx.moveTo(x + 2.4, y + 4);
        ctx.lineTo(x + 3.6, y - 4.4);
        ctx.stroke();
      }
    }
    const gradient = ctx.createLinearGradient(0, y0 + 3, 0, y0 + 22);
    gradient.addColorStop(0, 'rgba(22,5,45,0)');
    gradient.addColorStop(1, '#1B0538');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y0 + 3, 100, height - y0);
  };
  window.rockStageEffects = function (ctx, state, rock, laneColors, t) {
    const flash = state.flash;
    if (flash && flash !== state._fl) {
      state._fl = flash;
      const q = rock.geo(state, 0, flash[0]);
      burst(state, q[0], q[1] - 1, 12, [laneColors[flash[0]], '#fff'], 52, { fan: 0, r: 1, l: 0.42, g: 70 });
    }
    parts(ctx, state, tick(state, t));
  };

  /* Simon Says: the screen glows with the pad */
  const simon = G.simon;
  if (simon) {
    simon.glowPad = function (k, ms) {
      simon.lightPad(k, ms);
      const element = document.querySelector('#view .smsc');
      if (!element) return;
      element.style.setProperty('--glow', SIMON_COLORS[k]);
      element.classList.add('gl');
      clearTimeout(element._gl);
      element._gl = setTimeout(() => element.classList.remove('gl'), ms || 280);
      const st = ui.g.sm;
      if (st && st.ph === 'watch') {
        const d = [...element.querySelectorAll('.smdots i')];
        const i = d.findIndex(element => !element.classList.contains('on'));
        if (i >= 0) {
          d[i].classList.add('on');
          d[i].style.setProperty('--d', '#fff');
        }
      }
    };
  }
})();
