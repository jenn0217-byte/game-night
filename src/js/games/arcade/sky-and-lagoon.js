/* Sky Hopper climbs through a changing sky, Bubble Shooter plays in a bright lagoon. */
(() => {
  if (window.skySkinReady) return;
  window.skySkinReady = 1;
  const RM = () => {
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
  const tick = (S, t) => {
    const d = Math.min(0.05, Math.max(0, (t - (S._dt2 || t)) / 1000));
    S._dt2 = t;
    return d;
  };
  function burst(S, x, y, n, cols, sp, o) {
    o = o || {};
    const L = S._p2 || (S._p2 = []);
    if (RM()) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = o.fan ? -Math.PI / 2 + (Math.random() - 0.5) * 2.8 : Math.random() * 6.283,
        v = sp * (0.4 + Math.random() * 0.8);
      L.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * (o.fan ? 0.45 : 1),
        r: (o.r || 0.9) * (0.6 + Math.random() * 0.8),
        c: cols[i % cols.length],
        t: 0,
        l: (o.l || 0.5) * (0.7 + Math.random() * 0.6),
        g: o.g == null ? 60 : o.g,
      });
    }
    if (L.length > 170) L.splice(0, L.length - 170);
  }
  function parts(c, S, dt, oy) {
    const L = S._p2;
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
      c.beginPath();
      c.arc(p.x, p.y - (oy || 0), p.r * (1 - k * 0.4), 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    S._p2 = L.filter(p => p.t < p.l);
  }
  function pill(c, txt, y) {
    c.save();
    c.font = mgFont(3.4, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(txt).width + 9;
    c.fillStyle = 'rgba(42,45,58,.86)';
    c.beginPath();
    c.roundRect(50 - w / 2, y - 4.2, w, 8.4, 4.2);
    c.fill();
    c.fillStyle = '#fff';
    c.fillText(txt, 50, y + 0.2);
    c.restore();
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
    const v = (puff = document.createElement('canvas'));
    v.width = 240;
    v.height = 110;
    const g = v.getContext('2d');
    const puffs = [
      [60, 72, 30],
      [104, 50, 40],
      [150, 58, 35],
      [186, 76, 25],
      [120, 80, 28],
    ];
    // every puff is a soft ball: bright where the sun is, a little blue below
    for (const [x, y, r] of puffs) {
      const soft = g.createRadialGradient(x - r * 0.3, y - r * 0.45, r * 0.1, x, y, r);
      soft.addColorStop(0, '#fff');
      soft.addColorStop(0.62, '#FBFDFF');
      soft.addColorStop(1, '#DCE9FA');
      g.fillStyle = soft;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
    g.globalCompositeOperation = 'source-atop';
    const q = g.createLinearGradient(0, 34, 0, 108);
    q.addColorStop(0, 'rgba(255,255,255,0)');
    q.addColorStop(1, 'rgba(116,150,224,.5)');
    g.fillStyle = q;
    g.fillRect(0, 0, 240, 110);
    return v;
  };
  // the hill you start from: two soft hills with mown light, tufts and flowers, painted once
  let hillPicture = null;
  const hill = () => {
    if (hillPicture) return hillPicture;
    const v = (hillPicture = document.createElement('canvas'));
    v.width = 1000;
    v.height = 440;
    const g = v.getContext('2d');
    g.scale(10, 10);
    let seed = 77;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bump = (x, y, wide, high, light, deep) => {
      const q = g.createRadialGradient(x - wide * 0.25, y - high, 2, x, y - high * 0.2, wide * 1.05);
      q.addColorStop(0, light);
      q.addColorStop(1, deep);
      g.save();
      g.beginPath();
      g.ellipse(x, y, wide, high, 0, 0, 7);
      g.fillStyle = q;
      g.fill();
      g.clip();
      g.strokeStyle = 'rgba(240,255,190,.55)';
      g.lineWidth = 0.9;
      g.beginPath();
      g.ellipse(x, y + 0.4, wide, high, 0, 0, 7);
      g.stroke();
      g.lineWidth = 0.22;
      g.lineCap = 'round';
      for (let i = 0; i < 150; i++) {
        const a = r() * 100,
          b = y - high + 2 + r() * 30,
          tall = 0.8 + r() * 1.1;
        g.strokeStyle = i % 2 ? 'rgba(38,120,62,.3)' : 'rgba(226,255,170,.42)';
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(a + (r() - 0.5) * 0.8, b - tall);
        g.stroke();
      }
      g.restore();
    };
    bump(22, 38, 62, 36, '#C4F0A0', '#7CC96A');
    bump(84, 42, 66, 36, '#A6E286', '#58B45A');
    const petals = ['#FF8FBE', '#FFFFFF', '#FFD25E'];
    for (let n = 0; n < 15; n++) {
      const x = (n * 29 + 7) % 100,
        y = 15.5 + ((n * 13) % 15);
      g.fillStyle = 'rgba(24,92,50,.22)';
      g.beginPath();
      g.ellipse(x + 0.2, y + 1.1, 1.3, 0.5, 0, 0, 7);
      g.fill();
      g.fillStyle = petals[n % 3];
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        g.arc(x + Math.cos(k * 1.257) * 0.72, y + Math.sin(k * 1.257) * 0.72, 0.56, 0, 7);
        g.fill();
      }
      g.fillStyle = n % 3 === 2 ? '#fff' : '#FFC93C';
      g.beginPath();
      g.arc(x, y, 0.46, 0, 7);
      g.fill();
    }
    return v;
  };
  const wrapY = (y, m) => ((y % m) + m) % m;
  window.hopperSky = function (c, S, t) {
    const H = S.H,
      up = -S.top + (S.top0 || 0),
      h = Math.max(0, up);
    S._dt = tick(S, t);
    const ZN = window.ArcadeScenery && ArcadeScenery.on.hopper,
      SK = ZN ? ArcadeScenery.sky : SKY;
    let i = 0;
    while (i < SK.length - 2 && h > SK[i + 1][0]) i++;
    const A = SK[i],
      B = SK[i + 1],
      k = Math.max(0, Math.min(1, (h - A[0]) / (B[0] - A[0])));
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mix(A[1], B[1], k));
    g.addColorStop(1, mix(A[2], B[2], k));
    c.fillStyle = g;
    c.fillRect(0, 0, 100, H);
    /* stars come out near the top of the climb */
    const st = Math.max(0, Math.min(1, (h - 1700) / 1300));
    if (st > 0) {
      c.fillStyle = '#fff';
      for (let n = 0; n < 46; n++) {
        const x = (n * 37.7) % 100,
          y = wrapY(n * 53.3 + h * 0.06, H);
        c.globalAlpha = st * (0.35 + 0.45 * Math.abs(Math.sin(t / 900 + n)));
        c.beginPath();
        c.arc(x, y, 0.22 + (n % 4) * 0.13, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    /* sun sinks as you rise, then the moon */
    const sy = 34 + h * (ZN ? 0.1 : 0.055);
    if (sy < H + 20) {
      const q = c.createRadialGradient(79, sy, 0, 79, sy, 24);
      q.addColorStop(0, 'rgba(255,246,196,.95)');
      q.addColorStop(0.28, 'rgba(255,238,170,.6)');
      q.addColorStop(1, 'rgba(255,238,170,0)');
      c.fillStyle = q;
      c.beginPath();
      c.arc(79, sy, 24, 0, 7);
      c.fill();
      c.fillStyle = '#FFF7D0';
      c.beginPath();
      c.arc(79, sy, 6.6, 0, 7);
      c.fill();
    }
    const my = -24 + (h - 2300) * 0.045;
    if (my > -12 && my < H + 12) {
      c.fillStyle = 'rgba(255,255,255,.13)';
      c.beginPath();
      c.arc(24, my, 13, 0, 7);
      c.fill();
      c.fillStyle = '#FFF9E6';
      c.beginPath();
      c.arc(24, my, 7.4, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(200,190,220,.55)';
      for (const [a, b, r] of [
        [-2.4, -2, 1.5],
        [2.2, 1.4, 1.9],
        [-1.5, 3, 1],
      ]) {
        c.beginPath();
        c.arc(24 + a, my + b, r, 0, 7);
        c.fill();
      }
    }
    if (ZN) ArcadeScenery.hop(c, S, t, h);
    /* clouds, three depths */
    const v = cloud(),
      m = H + 44;
    for (let n = 0; n < 9; n++) {
      const d = n % 3,
        w = [20, 30, 44][d],
        x = ((n * 41 + 17) % 112) - 6 + Math.sin(t / 5200 + n * 1.7) * 2,
        y = wrapY((n * m) / 9 + h * [0.1, 0.2, 0.36][d], m) - 26;
      c.globalAlpha = [0.42, 0.55, 0.72][d] * (1 - st * 0.72);
      c.drawImage(v, x - w / 2, y, w, w * 0.46);
    }
    c.globalAlpha = 1;
    /* the hill you start from */
    const gy = H * 0.86 + h * 0.8;
    if (gy < H + 30) {
      c.drawImage(hill(), 0, gy - 4, 100, 44);
    }
  };
  const P = ARC.hopper;
  if (P) {
    P.hud = S => (S.p.fly > 0 ? 'Flying!' : 'Climbing');

    P.stepSparks = function (S, dt) {
      const vy = S.p.vy,
        n0 = S.mon.filter(m => m.dead).length;
      P.stepClimb(S, dt);
      if (vy > 0 && S.p.vy < 0 && !(S.p.fly > 0)) {
        S._sq = S.t;
        const big = S.p.vy < -120;
        burst(
          S,
          S.p.x,
          S.p.y,
          big ? 16 : 8,
          big ? ['#FFD25E', '#FF8FBE', '#fff'] : ['#fff', '#E9FFD8'],
          big ? 46 : 26,
          { fan: 1, r: big ? 1.1 : 0.95, l: 0.42, g: 30 },
        );
        if (big) buzz(18);
      }
      if (S.mon.filter(m => m.dead).length > n0) {
        const m = S.mon.filter(m => m.dead).pop();
        burst(S, m.x, m.y - 6, 16, ['#FFD25E', '#FF2D87', '#fff'], 40, { l: 0.55 });
        buzz(22);
      }
      if (S.p.fly > 0 && !RM() && Math.random() < 0.6)
        burst(S, S.p.x, S.p.y, 1, S.p.fk === 'dj_jet' ? ['#FF9A3D', '#FFD25E'] : ['#fff'], 14, {
          r: 1.3,
          l: 0.4,
          g: 40,
        });
      const ms = Math.floor(S.hi / 500);
      if (ms > (S._ms || 0)) {
        S._ms = ms;
        arcPop(S, (ms * 500).toLocaleString() + ' high!', 50, S.H * 0.27, '#FFD25E', true);
        fx('chime', { vol: 0.6 });
        burst(S, 50, S.top + S.H * 0.27, 18, ['#FFD25E', '#FF8FBE', '#fff', '#8FD3FF'], 44, { l: 0.7 });
      }
      if (!S._pb && S.best > 120 && S.hi > S.best) {
        S._pb = 1;
        arcPop(S, 'New best!', 50, S.H * 0.36, '#FF8FBE', true);
        fx('chime', { vol: 0.7, pitch: 1.2 });
        buzz([20, 40, 20]);
      }
    };
  }
  window.hopperEffects = (c, S) => parts(c, S, S._dt || 0.016, S.top);
  window.hopperSquash = S => {
    const e = S._sq == null ? 1 : (S.t - S._sq) / 0.16;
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
      const v0 = g.view;
      let done = 0;
      g.view = function () {
        if (!done) {
          done = 1;
          attempt(() => {
            for (const n in window.GameArt || {}) if (L[k].test(n)) gamePicture(n);
          });
        }
        return v0.apply(this, arguments);
      };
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
  const weed = (g, x, y, h, col, ph) => {
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineWidth = 2.1;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 1; i <= 6; i++) g.lineTo(x + Math.sin(i * 1.05 + ph) * 1.9, y - (h * i) / 6);
    g.stroke();
  };
  const coral = (g, x, y, s, col) => {
    g.strokeStyle = col;
    g.lineCap = 'round';
    const br = (x, y, a, l, w) => {
      const X = x + Math.cos(a) * l,
        Y = y + Math.sin(a) * l;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(X, Y);
      g.stroke();
      if (l > s * 0.24) {
        br(X, Y, a - 0.5, l * 0.68, w * 0.76);
        br(X, Y, a + 0.48, l * 0.64, w * 0.76);
      }
    };
    br(x, y, -Math.PI / 2, s * 0.5, s * 0.16);
  };
  window.drawDayLagoon = function (c, S) {
    const H = S.H,
      k = ARS.k * ARS.dpr,
      C1 = arcadePicture('wk_cor1'),
      C2 = arcadePicture('wk_cor2'),
      ST = arcadePicture('wk_star'),
      id = H.toFixed(1) + '|' + k.toFixed(2) + (C1 && C2 && ST ? 'p' : '');
    if (lk !== id) {
      lk = id;
      lag = document.createElement('canvas');
      lag.width = Math.ceil(100 * k);
      lag.height = Math.ceil(H * k);
      const g = lag.getContext('2d');
      g.setTransform(k, 0, 0, k, 0, 0);
      const q = g.createLinearGradient(0, 0, 0, H);
      q.addColorStop(0, '#E9FAFF');
      q.addColorStop(0.55, '#BDE8FB');
      q.addColorStop(1, '#8FD0F2');
      g.fillStyle = q;
      g.fillRect(0, 0, 100, H);
      for (let i = 0; i < 5; i++) {
        const x = -8 + i * 25,
          w = 7 + (i % 3) * 4;
        const r = g.createLinearGradient(0, 0, 0, H * 0.8);
        r.addColorStop(0, 'rgba(255,255,255,.55)');
        r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r;
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + w, 0);
        g.lineTo(x + w + 26, H * 0.8);
        g.lineTo(x + 16, H * 0.8);
        g.closePath();
        g.fill();
      }
      g.fillStyle = 'rgba(90,170,215,.32)';
      g.beginPath();
      g.ellipse(16, H - 6, 40, 20, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.ellipse(88, H - 4, 36, 25, 0, 0, 7);
      g.fill();
      weed(g, 6, H - 7, 25, '#5CC79A', 0);
      weed(g, 11, H - 6, 17, '#45B487', 1.4);
      weed(g, 93, H - 7, 28, '#5CC79A', 2);
      weed(g, 88.5, H - 6, 16, '#45B487', 0.6);
      if (C1 && C2 && ST) {
        g.drawImage(C1, 9, H - 29, 20.5, 23);
        g.drawImage(C2, 68.5, H - 32, 23.5, 26.4);
      } else {
        coral(g, 20, H - 7, 17, '#FF9EC4');
        coral(g, 80, H - 7, 19, '#FF8A9E');
      }
      g.fillStyle = '#FFE9C4';
      g.beginPath();
      g.moveTo(0, H);
      g.lineTo(0, H - 8);
      for (let x = 0; x <= 100; x += 5) g.lineTo(x, H - 8 + Math.sin(x * 0.12) * 1.6);
      g.lineTo(100, H);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(222,180,120,.55)';
      for (let i = 0; i < 26; i++) {
        g.beginPath();
        g.arc((i * 31.7) % 100, H - 1 - ((i * 17) % 50) / 10, 0.34, 0, 7);
        g.fill();
      }
      if (C1 && C2 && ST) {
        g.save();
        g.translate(88, H - 5);
        g.rotate(0.25);
        g.drawImage(ST, -4, -4, 8, 8);
        g.restore();
      }
    }
    c.drawImage(lag, 0, 0, 100, H);
    const t = S.t || 0;
    if (!RM())
      for (let i = 0; i < 9; i++) {
        const y = H - 12 - ((t * (3.4 + (i % 3)) + i * 23) % (H * 0.62)),
          x = ((i * 37 + 9) % 100) + Math.sin(t * 1.1 + i) * 1.4,
          r = 0.7 + (i % 3) * 0.45;
        c.strokeStyle = 'rgba(255,255,255,.85)';
        c.lineWidth = 0.3;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.stroke();
      }
    for (const [i, col, y0, sp] of [
      [0, '#FFB14A', 0.66, 5],
      [1, '#FF7FB0', 0.77, -3.8],
    ]) {
      const L = 132,
        p = ((t * Math.abs(sp) + i * 61) % L) - 16,
        x = sp > 0 ? p : 100 - p,
        y = H * y0 + Math.sin(t * 1.5 + i) * 1.5,
        FP = arcadePicture('wk_fish');
      c.save();
      if (FP) {
        c.globalAlpha = 0.92;
        c.translate(x, y);
        if (sp < 0) c.scale(-1, 1);
        c.rotate(Math.sin(t * 1.5 + i + 1.2) * 0.07);
        const fw = (i ? 9.5 : 12.5) * (1 + 0.03 * Math.sin(t * 9 + i));
        c.drawImage(FP, -fw / 2, -fw * 0.31, fw, fw * 0.625);
        c.restore();
        continue;
      }
      c.globalAlpha = 0.62;
      c.translate(x, y);
      if (sp < 0) c.scale(-1, 1);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-3.2, 0);
      c.lineTo(-6.6, -2.5 + Math.sin(t * 7) * 0.5);
      c.lineTo(-6.6, 2.5 - Math.sin(t * 7) * 0.5);
      c.closePath();
      c.fill();
      c.beginPath();
      c.ellipse(0, 0, 4.2, 2.5, 0, 0, 7);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(2, -0.6, 0.8, 0, 7);
      c.fill();
      c.fillStyle = '#2A2D3A';
      c.beginPath();
      c.arc(2.2, -0.6, 0.42, 0, 7);
      c.fill();
      c.restore();
    }
  };
  window.bubbleEffects = (c, S, t) => parts(c, S, tick(S, t || performance.now()));
  const U = ARC.bubble;
  if (U) {
    U.landWithSparks = function (S, b) {
      const s0 = S.score,
        np = S.pops.length,
        nd = S.drops.length;
      U.landBubble(S, b);
      const pp = S.pops.slice(np),
        dd = S.drops.slice(nd);
      if (pp.length) {
        S._cb = (S._cb || 0) + 1;
        for (const q of pp) {
          const col = BUB.COLS[q.c];
          burst(S, q.x, q.y, 7, [col, '#fff', col], 34, { l: 0.45, g: 36 });
        }
        if (S._cb >= 2 && !S.over) {
          const w = S._cb >= 6 ? 'Amazing' : S._cb >= 4 ? 'Super' : 'Nice';
          arcPop(S, `${w} ×${S._cb}`, 50, S.H * 0.56, S._cb >= 4 ? '#FFD25E' : '#FF8FBE', true);
          const x = Math.min(5, S._cb) * 5;
          S.score += x;
          fx('note', { pitch: 1 + Math.min(8, S._cb) * 0.12, vol: 0.6 });
        }
        if (dd.length >= 4) {
          S._shk2 = RM() ? 0 : 2.2;
          buzz([20, 30, 30]);
          for (const q of dd) burst(S, q.x, q.y, 2, ['#fff', BUB.COLS[q.c]], 20, { l: 0.5 });
        }
      } else if (S.score === s0) S._cb = 0;
    };
  }
  window.bubbleOffset = S => {
    let x = 0;
    if (S._shk2) {
      S._shk2 *= 0.86;
      if (S._shk2 < 0.08) S._shk2 = 0;
      x += (Math.random() - 0.5) * S._shk2;
    }
    if (!RM() && !S.ball && S.shots > 0 && (BUB.SHOTS - S.shots) % 6 === 5) x += Math.sin((S.t || 0) * 26) * 0.32;
    return x;
  };
  window.bubbleLowest = S => {
    let y = 0;
    for (let r = S.g.length - 1; r >= 0 && !y; r--) if (S.g[r].some(v => v != null)) y = bubXY(S, r, 0)[1];
    return y > S.H - 26 - bubR() * 4.4;
  };
  /*
   * Bubble Shooter: aim line with a landing spot, picture levels in waves, little fish to free, a
   * rainbow bubble for a streak, tap the next bubble to swap.
   */
  if (U) {
    const W82 = [
      ['aaaaaaaaa', 'abbaabba', 'abbbbbbba', 'abbbbbba', 'aabbbbbaa', 'ccabbacc', 'cccabaccc'],
      ['aabbccdda', 'abbccdda', 'ddaabbccd', 'daabbccd', 'ccddaabbc', 'cddaabbc', 'bbccddaab'],
      ['aaaabaaaa', 'aaabbaaa', 'abbbbbbba', 'aabbbbaa', 'aabbcbbaa', 'ddccccdd', 'dddcccddd'],
      ['aaaaaaaaa', 'bbbbbbbb', 'bccccccca', 'bcdddddc', 'bcdeeedcb', '.cdeedc.', '..cdedc..'],
      ['abcabcabc', 'abbccabb', 'ab.bc.ab.', 'ab.cc.ab', 'dd.dd.dd.', 'ed.de.ed', 'e..e..e..'],
      ['aaaaaaaaa', 'abaaaaba', 'abbacabba', 'abbccbba', 'ddbcccbdd', '.ddbbdd.', '...ddd...'],
      ['aabbaabba', 'ccddccdd', 'ccddccddc', 'aabbaabb', 'aabbaabba', 'eeddeedd', 'eeddeedde'],
    ];
    const lvl = S => {
      const w = S.wv,
        rn = S.rnd,
        L = W82[(S.w0 + w) % W82.length],
        ids = [0, 1, 2, 3, 4];
      for (let i = 4; i > 0; i--) {
        const j = Math.floor(rn() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      S.g = [];
      for (let r = 0; r < 16; r++) S.g.push(Array(BUB.C).fill(null));
      S.shift = 0;
      S.top = 18;
      S.fish = {};
      S.fr = 0;
      for (let r = 0; r < 7; r++)
        for (let c = 0; c < bubCols(S, r); c++) {
          const k = L[r][c],
            q = rn(),
            z = Math.floor(rn() * 5);
          if (k && k !== '.') S.g[r][c] = q < 0.27 + Math.min(0.18, w * 0.05) ? z : ids['abcde'.indexOf(k)];
        }
      const keep = hang(S);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) if (!keep.has(r + ',' + c)) S.g[r][c] = null;
      let n = 0,
        tr = 0;
      while (n < 3 && tr++ < 200) {
        const r = 1 + Math.floor(rn() * 4),
          c = Math.floor(rn() * bubCols(S, r)),
          k = r + ',' + c;
        if (
          S.g[r][c] == null ||
          Object.keys(S.fish).some(q => {
            const [a, b] = q.split(',').map(Number);
            return Math.abs(b - c) < 3 && Math.abs(a - r) < 2;
          })
        )
          continue;
        S.fish[k] = 1;
        n++;
      }
      S.fn = n;
    };
    const hang = S => {
      const keep = new Set(),
        st = [];
      for (let c = 0; c < bubCols(S, 0); c++)
        if (S.g[0][c] != null) {
          keep.add('0,' + c);
          st.push([0, c]);
        }
      while (st.length) {
        const [r, c] = st.pop();
        for (const [a, d] of bubNeighbors(S, r, c)) {
          const k = a + ',' + d;
          if (!keep.has(k) && S.g[a][d] != null) {
            keep.add(k);
            st.push([a, d]);
          }
        }
      }
      return keep;
    };
    const i0 = U.init;
    U.init = function (S, seed) {
      i0.call(this, S, seed);
      S.wv = 0;
      S.w0 = Math.floor(S.rnd() * W82.length);
      lvl(S);
      S.cur = bubNext(S);
      S.nxt = bubNext(S);
      S.sw = [];
    };
    const group = (S, r0, c0, col) => {
      const seen = new Set([r0 + ',' + c0]),
        q = [[r0, c0]],
        o = [];
      while (q.length) {
        const [r, c] = q.pop();
        o.push([r, c]);
        for (const [a, d] of bubNeighbors(S, r, c)) {
          const k = a + ',' + d;
          if (!seen.has(k) && S.g[a][d] === col) {
            seen.add(k);
            q.push([a, d]);
          }
        }
      }
      return o;
    };
    const cell = (S, b) => {
      let best = null,
        bd = 1e9;
      for (let r = 0; r < S.g.length; r++)
        for (let c = 0; c < bubCols(S, r); c++) {
          if (S.g[r][c] != null) continue;
          const [x, y] = bubXY(S, r, c),
            d = (x - b.x) ** 2 + (y - b.y) ** 2;
          if (d < bd) {
            bd = d;
            best = [r, c];
          }
        }
      return best;
    };
    /* the rainbow bubble becomes the colour that pops the most right where it lands */
    const wild = (S, q) => {
      let b = null,
        n = 0;
      for (const [a, d] of bubNeighbors(S, q[0], q[1])) {
        const v = S.g[a][d];
        if (v == null) continue;
        const k = group(S, q[0], q[1], v).length;
        if (k > n) {
          n = k;
          b = v;
        }
      }
      return b == null ? bubColors(S)[0] || 0 : b;
    };
    const sim = (S, a) => {
      const R = bubR();
      let x = 50,
        y = S.H - 12,
        vx = Math.cos(a),
        vy = Math.sin(a);
      const P = [[x, y]],
        G = [];
      for (let r = 0; r < S.g.length; r++)
        for (let c = 0; c < bubCols(S, r); c++) if (S.g[r][c] != null) G.push(bubXY(S, r, c));
      const lim = (R * 1.75) ** 2;
      for (let i = 0; i < 700; i++) {
        x += vx * 1.1;
        y += vy * 1.1;
        if (x < R) {
          x = R;
          vx = Math.abs(vx);
          P.push([x, y]);
        }
        if (x > 100 - R) {
          x = 100 - R;
          vx = -Math.abs(vx);
          P.push([x, y]);
        }
        if (y <= S.top + R || G.some(g => (g[0] - x) ** 2 + (g[1] - y) ** 2 < lim)) break;
      }
      P.push([x, y]);
      const q = cell(S, { x, y });
      if (!q) return { P, q: null, g: [] };
      const col = S.cur === 5 ? wild(S, q) : S.cur;
      return { P, q, g: group(S, q[0], q[1], col) };
    };
    window.bubbleAim = (c, S, sx, sy, R) => {
      const a = Math.max(-Math.PI + 0.17, Math.min(-0.17, Math.atan2(S.aim.y - sy, S.aim.x - sx))),
        key = a.toFixed(4) + S.shots + S.cur + S.top,
        M = S._sm && S._sm.key === key ? S._sm : (S._sm = Object.assign(sim(S, a), { key })),
        col = S.cur === 5 ? '#FF6FB0' : BUB.COLS[S.cur],
        off = RM() ? 0 : ((S.t || 0) * 16) % 4.4;
      let d0 = -off;
      for (let i = 1; i < M.P.length; i++) {
        const A = M.P[i - 1],
          B = M.P[i],
          L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        let d = d0;
        while (d < L) {
          if (d >= 0 && !(i === 1 && d < R * 2.6) && !(i === M.P.length - 1 && L - d < R * 0.8)) {
            const x = A[0] + ((B[0] - A[0]) * d) / L,
              y = A[1] + ((B[1] - A[1]) * d) / L;
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(x, y, 1.25, 0, 7);
            c.fill();
            c.fillStyle = col;
            c.beginPath();
            c.arc(x, y, 0.85, 0, 7);
            c.fill();
          }
          d += 4.4;
        }
        d0 = d - L;
      }
      if (M.q) {
        const pu = RM() ? 0.5 : 0.5 + 0.5 * Math.sin((S.t || 0) * 8);
        if (M.g.length > 2) {
          c.lineWidth = 0.9;
          c.strokeStyle = '#fff';
          for (const [r, q] of M.g) {
            const [x, y] = bubXY(S, r, q);
            c.globalAlpha = 0.55 + 0.45 * pu;
            c.beginPath();
            c.arc(x, y, R * (0.93 + 0.05 * pu), 0, 7);
            c.stroke();
          }
          c.globalAlpha = 1;
        }
        const [x, y] = bubXY(S, M.q[0], M.q[1]);
        c.globalAlpha = 0.38;
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, R * 0.9, 0, 7);
        c.fill();
        c.globalAlpha = 1;
        c.lineWidth = 0.7;
        c.strokeStyle = '#fff';
        c.stroke();
        c.lineWidth = 0.45;
        c.strokeStyle = col;
        c.stroke();
      }
      return true;
    };
    const dn0 = U.down,
      mv0 = U.move,
      up0 = U.up;
    U.down = function (S, p) {
      const y = S.H - 9;
      S.swp = 0;
      if (!S.ball && S.shots > 0 && (p.x - 67) ** 2 + (p.y - y) ** 2 < 100) {
        S.swp = 1;
        S.aim = null;
        [S.cur, S.nxt] = [S.nxt, S.cur];

        fx('tick', { vol: 0.7 });
        buzz(12);
        return;
      }
      dn0.call(this, S, p);
    };
    U.move = function (S, p) {
      if (!S.swp) mv0.call(this, S, p);
    };
    U.up = function (S, p) {
      if (S.swp) {
        S.swp = 0;
        return;
      }
      up0.call(this, S, p);
    };

    U.landInWave = function (S, b) {
      const at = {};
      for (const k in S.fish) {
        const [r, c] = k.split(',').map(Number);
        at[k] = bubXY(S, r, c);
      }
      const c5 = S.cur === 5,
        n5 = S.nxt === 5,
        cb0 = S._cb || 0;
      if (b.c === 5) {
        const q = cell(S, b);
        b.c = q ? wild(S, q) : 0;
        for (let i = 0; i < 14; i++) burst(S, b.x, b.y, 1, [BUB.COLS[i % 5]], 46, { l: 0.6 });
      }
      const f0 = S.fx.length;
      U.landWithSparks(S, b);
      if (c5) S.cur = 5;
      if (n5) S.nxt = 5;
      let n = 0;
      for (const k in S.fish) {
        const [r, c] = k.split(',').map(Number);
        if (S.g[r][c] != null) continue;
        delete S.fish[k];
        n++;
        S.fr++;
        S.score += 50;
        const [x, y] = at[k];
        S.sw.push({ x, y, t: -n * 0.08, s: x < 50 ? 1 : -1, w: S.wv });
        arcPop(S, 'Free! +50', x, y - 3, '#FFFFFF');
      }
      if (n) {
        fx('chime', { vol: 0.55, pitch: 1 + S.fr * 0.12 });
        buzz(18);
        if (S.fr === S.fn) {
          S.score += 150;
          arcPop(S, 'All fish free! +150', 50, S.H * 0.62, '#FF8FBE', true);
        }
      }
      if (!bubColors(S).length && S.shots > 0) {
        const x = S.shots * 20;
        S.score -= x;
        S.over = false;
        for (const f of S.fx.slice(f0)) if (/^CLEARED/.test(f.txt)) f.txt = 'Cleared! +500';
        S.wv++;
        S.nw = S.t || 0;
        lvl(S);
        S.gtp = { d: 80, t: (S.t || 0) + 0.55 };
        S.cur = S.cur === 5 ? 5 : bubNext(S);
        S.nxt = bubNext(S);
        S._sm = null;
        return;
      }
      if (!S.over && (S._cb || 0) > cb0 && S._cb % 3 === 0 && S.cur !== 5 && S.nxt !== 5) {
        S.nxt = S.cur;
        S.cur = 5;
        S.rbt = S.t || 0;
        arcPop(S, 'Rainbow bubble!', 50, S.H - 34, '#FF8FBE', true);
        fx('chime', { vol: 0.7, pitch: 1.35 });
      }
      S._sm = null;
    };
    /* the rainbow bubble's picture */
    const rb = () => {
      const K = window.bubbleSprites || (window.bubbleSprites = {});
      if (K[5]) return;
      const sp = (K[5] = document.createElement('canvas'));
      sp.width = sp.height = 96;
      const q = sp.getContext('2d'),
        P = ['#FF5A78', '#FFB03A', '#FFE15A', '#4CCB7F', '#4AA3FF', '#A678FF'];
      if (q.createConicGradient) {
        const g = q.createConicGradient(-1.2, 48, 48);
        P.concat(P[0]).forEach((k, i) => g.addColorStop(i / 6, k));
        q.fillStyle = g;
      } else q.fillStyle = '#FF8FBE';
      q.beginPath();
      q.arc(48, 48, 45, 0, 7);
      q.fill();
      let g = q.createRadialGradient(48, 48, 18, 48, 48, 45);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(0.6, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(60,0,60,.28)');
      q.fillStyle = g;
      q.beginPath();
      q.arc(48, 48, 45, 0, 7);
      q.fill();
      q.fillStyle = '#fff';
      q.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 9 : 19;
        q.lineTo(48 + Math.cos(a) * r, 49 + Math.sin(a) * r);
      }
      q.closePath();
      q.fill();
      g = q.createRadialGradient(33, 28, 0, 33, 28, 16);
      g.addColorStop(0, 'rgba(255,255,255,.95)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = g;
      q.beginPath();
      q.arc(33, 28, 16, 0, 7);
      q.fill();
    };
    const fish = (c, x, y, w, dir, rot, al) => {
      const P = arcadePicture('wk_fish');
      c.save();
      c.globalAlpha = al == null ? 1 : al;
      c.translate(x, y);
      if (dir < 0) c.scale(-1, 1);
      c.rotate(rot || 0);
      if (P) c.drawImage(P, -w / 2, -w * 0.31, w, w * 0.625);
      else {
        c.fillStyle = '#FF9A3A';
        c.beginPath();
        c.ellipse(0, 0, w * 0.36, w * 0.22, 0, 0, 7);
        c.fill();
        c.beginPath();
        c.moveTo(-w * 0.3, 0);
        c.lineTo(-w * 0.5, -w * 0.2);
        c.lineTo(-w * 0.5, w * 0.2);
        c.fill();
      }
      c.restore();
    };
    window.bubbleFish = (c, S, x, y, R, v) => {
      const g = c.createRadialGradient(x - R * 0.3, y - R * 0.35, 0, x, y, R * 0.86);
      g.addColorStop(0, 'rgba(255,255,255,.98)');
      g.addColorStop(1, 'rgba(214,241,255,.94)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, R * 0.76, 0, 7);
      c.fill();
      const t = S.t || 0,
        q = RM() ? 0 : Math.sin(t * 3 + x);
      fish(c, x + q * 0.25, y, R * 1.42, Math.sin(t * 0.7 + x * 3) > 0 ? 1 : -1, q * 0.09);
      c.fillStyle = 'rgba(255,255,255,.8)';
      c.beginPath();
      c.ellipse(x - R * 0.38, y - R * 0.46, R * 0.2, R * 0.11, -0.6, 0, 7);
      c.fill();
    };
    /* each wave has its own light: day, sunset, night with glowing jellyfish */
    const TN = [null, ['rgba(255,176,120,.5)', 'rgba(255,120,170,.42)'], ['rgba(24,28,110,.72)', 'rgba(58,24,120,.6)']];
    window.drawLagoon = (c, S) => {
      window.drawDayLagoon(c, S);
      const T = TN[(S.wv || 0) % 3];
      if (!T || S.wv == null) return;
      const H = S.H,
        g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, T[0]);
      g.addColorStop(1, T[1]);
      c.fillStyle = g;
      c.fillRect(0, 0, 100, H);
      if (S.wv % 3 === 2) {
        const t = RM() ? 0 : S.t || 0;
        for (let i = 0; i < 4; i++) {
          const x = 14 + i * 24 + Math.sin(t * 0.4 + i) * 4,
            y = H * (0.5 + 0.1 * (i % 3)) + Math.sin(t * 0.9 + i * 2) * 3,
            r = 3.4 + (i % 2) * 1.4,
            b = 1 + 0.08 * Math.sin(t * 2.4 + i),
            L = ['#FF9ED0', '#8FD8FF', '#C7A6FF', '#9CF0D0'][i];
          c.globalAlpha = 0.22;
          c.fillStyle = L;
          c.beginPath();
          c.arc(x, y, r * 2.1, 0, 7);
          c.fill();
          c.globalAlpha = 0.85;
          c.beginPath();
          c.ellipse(x, y, r * b, (r * 0.86) / b, 0, Math.PI, 0);
          c.quadraticCurveTo(x, y + r * 0.35, x - r * b, y);
          c.fill();
          c.strokeStyle = L;
          c.lineWidth = 0.5;
          c.lineCap = 'round';
          for (let k = -1; k < 2; k++) {
            c.beginPath();
            c.moveTo(x + k * r * 0.5, y + r * 0.15);
            c.quadraticCurveTo(
              x + k * r * 0.5 + Math.sin(t * 3 + k + i) * 1.1,
              y + r * 0.9,
              x + k * r * 0.45,
              y + r * 1.6,
            );
            c.stroke();
          }
          c.globalAlpha = 1;
        }
      }
    };
    const pill82 = (c, x, y, w, h) => {
      c.fillStyle = 'rgba(255,255,255,.94)';
      c.beginPath();
      c.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
      c.fill();
      c.strokeStyle = '#F9B9D3';
      c.lineWidth = 0.35;
      c.stroke();
    };

    U.drawGauges = function (c, S, t) {
      if (S.wv == null) return U.drawSliding(c, S, t);
      rb();
      U.drawSliding(c, S, t);
      const H = S.H,
        R = bubR(),
        T = S.t || 0;
      // six lights on the ceiling: how many shots until it drops
      if (!S.over) {
        const u = (BUB.SHOTS - S.shots) % 6,
          y = S.top - 1.5 + (window.BubbleMotion ? BubbleMotion.gy(S) : 0);
        c.fillStyle = '#fff';
        c.beginPath();
        c.roundRect(37, y - 1.9, 26, 3.8, 1.9);
        c.fill();
        c.strokeStyle = '#E0317D';
        c.lineWidth = 0.35;
        c.stroke();
        for (let i = 0; i < 6; i++) {
          c.fillStyle = i < 6 - u ? (u === 5 ? '#E02050' : '#FF6FA8') : '#F3DCE6';
          c.beginPath();
          c.arc(41 + i * 3.6, y, 1.15, 0, 7);
          c.fill();
        }
      }
      for (const q of S.sw) {
        const a = q.t;
        if (a < 0) continue;
        const x = q.x + q.s * (a * 10 + a * a * 26),
          y = q.y + Math.sin(a * 7) * 2.2 - a * 6;
        fish(c, x, y, R * 2.3, q.s, Math.sin(a * 14) * 0.12);
      }
      pill82(c, 33, H - 8, 17, 6);
      for (let i = 0; i < S.fn; i++) fish(c, 33 + (i - (S.fn - 1) / 2) * 4.9, H - 8, 5, 1, 0, i < S.fr ? 1 : 0.22);
      pill82(c, 33, H - 2.8, 17, 4.2);
      pill82(c, 67, H - 2.9, 20, 4.8);
      c.font = mgFont(3, 600);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#2A2D3A';
      c.fillText('Tap to swap', 67, H - 2.75);
      if (S.wv && T - S.nw < 2.2) {
        const e = T - S.nw,
          k = Math.min(1, e / 0.25) * Math.min(1, (2.2 - e) / 0.3);
        c.save();
        c.globalAlpha = k;
        c.translate(50, H * 0.47);
        c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
        c.fillStyle = '#fff';
        c.strokeStyle = '#FF6FA8';
        c.lineWidth = 0.8;
        c.beginPath();
        c.roundRect(-25, -8, 50, 16, 8);
        c.fill();
        c.stroke();
        c.fillStyle = '#D93C84';
        c.font = mgFont(7.4, 600);
        c.fillText('Wave ' + (S.wv + 1), 0, 0.4);
        c.restore();
      }
    };

    U.stepSway = function (S, dt) {
      if (S.sw) {
        for (const q of S.sw) q.t += dt;
        S.sw = S.sw.filter(q => q.t < 3);
      }
      U.stepBubbles(S, dt);
    };
    /* big moments share one sign in the open water, so words never pile up on each other */
    const sign = (S, a, b, tone) => {
      const T = S.t || 0,
        m = S.mo;
      if (m && T - m.t < 0.25 && m.n > (tone || 0)) return;
      S.mo = { a, b, t: T, n: tone || 0 };
    };

    U.land = function (S, b) {
      const d0 = S.drops.length,
        f0 = S.fx.length,
        w0 = S.wv,
        fr0 = S.fr;
      U.landInWave(S, b);
      if (S.wv == null) return;
      const fell = S.drops.length - d0,
        cb = S._cb || 0,
        big = S.fx.slice(f0).filter(f => f.big);
      if (S.wv !== w0) sign(S, 'All clear!', '+500', 3);
      else if (S.fr === S.fn && S.fr > fr0) sign(S, 'All fish free!', '+150', 2);
      else if (fell >= 4) sign(S, fell >= 12 ? 'Huge drop!' : 'Big drop!', `${fell} bubbles, +${fell * 20}`, 2);
      else if (cb >= 2 && big.length)
        sign(
          S,
          `${cb >= 6 ? 'Amazing' : cb >= 4 ? 'Super' : 'Nice'} ×${cb}`,
          big.some(f => /^Rainbow/.test(f.txt))
            ? 'You got a rainbow bubble'
            : cb % 3 === 2
              ? 'One more for a rainbow'
              : '',
          1,
        );
      else if (fell) sign(S, `Drop +${fell * 20}`, '', 1);
      if (S.over) sign(S, S.shots > 0 ? 'Too low!' : 'Last shot!', `${Math.round(S.score).toLocaleString()} points`, 4);
      S.fx = S.fx.filter((f, i) => i < f0 || !f.big);
      if (!S.over && S.shots === 5) {
        S.l5 = S.t || 0;
        fx('note', { pitch: 0.9, vol: 0.6 });
      }
    };
    /* bubbles that drop hit the sand and burst */

    U.step = function (S, dt) {
      U.stepSway(S, dt);
      if (S.wv == null) return;
      let n = 0;
      S.drops = S.drops.filter(q => {
        if (q.y < S.H - 9) return true;
        burst(S, q.x, S.H - 9, 6, [BUB.COLS[q.c], '#fff', '#BDE8FB'], 34, { fan: 1, l: 0.5, g: 90 });
        n++;
        return false;
      });
      if (n && (S.t || 0) - (S.spl || 0) > 0.05) {
        S.spl = S.t || 0;
        S.spn = (S.t || 0) - (S.sp0 || -9) < 1 ? (S.spn || 0) + 1 : 0;
        S.sp0 = S.t || 0;
        fx('pop', { vol: 0.35, pitch: 1 + Math.min(10, S.spn) * 0.07 });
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
      const g = shell.getContext('2d');
      g.setTransform(k, 0, 0, k, 0, 0);
      g.fillStyle = '#FFC3DC';
      g.fillRect(0, 0, 100, h);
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
            g.fillStyle = col;
            g.beginPath();
            g.arc(x, y, r * m, 0, Math.PI * 2);
            g.fill();
          });
        }
      return shell;
    };
    const ARS_K = () => {
      const A = window.arcadeState && window.arcadeState();
      return A && A.k ? A.k * A.dpr : 6;
    };
    const lowGlow = (c, S) => {
      if (S.over || !bubbleLowest(S)) return;
      const a = RM() ? 0.3 : 0.22 + 0.16 * Math.sin((S.t || 0) * 7);
      for (const [x0, x1] of [
        [0, 16],
        [100, 84],
      ]) {
        const g = c.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, `rgba(224,32,80,${a})`);
        g.addColorStop(1, 'rgba(224,32,80,0)');
        c.fillStyle = g;
        c.fillRect(Math.min(x0, x1), S.top, 16, S.H - S.top);
      }
    };
    const outlined = (c, txt, x, y, size, col, edge) => {
      c.font = mgFont(size, 700);
      c.lineJoin = 'round';
      c.lineWidth = size * 0.3;
      c.strokeStyle = edge || '#fff';
      c.strokeText(txt, x, y);
      c.fillStyle = col;
      c.fillText(txt, x, y);
    };

    U.draw = function (c, S, t) {
      U.drawGauges(c, S, t);
      if (S.wv == null) return;
      const H = S.H,
        T = S.t || 0,
        top = S.top + (window.BubbleMotion ? BubbleMotion.gy(S) : 0);
      if (top > 3.4) {
        const sh = shells(),
          hh = top - 3;
        c.save();
        c.beginPath();
        c.rect(0, 0, 100, hh);
        c.clip();
        c.drawImage(sh, 0, hh - 120, 100, 120);
        const g = c.createLinearGradient(0, hh - 5, 0, hh);
        g.addColorStop(0, 'rgba(179,36,106,0)');
        g.addColorStop(1, 'rgba(179,36,106,.2)');
        c.fillStyle = g;
        c.fillRect(0, hh - 5, 100, 5);
        c.restore();
      }
      lowGlow(c, S);
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      /* three pops in a row make a rainbow bubble: the pips show how close it is */
      if (!S.over) {
        const has = S.cur === 5 || S.nxt === 5,
          n = has ? 3 : (S._cb || 0) % 3,
          K = window.bubbleSprites && window.bubbleSprites[5];
        for (let i = 0; i < 3; i++) {
          c.fillStyle = i < n ? '#FF5C9E' : '#F3DCE6';
          c.beginPath();
          c.arc(27.4 + i * 3.5, H - 2.6, 1.25, 0, 7);
          c.fill();
        }
        if (K) {
          const r = has && !RM() ? 1.75 + 0.2 * Math.sin(T * 6) : 1.6;
          c.globalAlpha = has ? 1 : 0.55;
          c.drawImage(K, 38.6 - r, H - 2.6 - r, r * 2, r * 2);
          c.globalAlpha = 1;
        }
      }
      /* shots left, big on the cannon */
      {
        const hot = S.shots <= 5,
          pu = hot && !RM() ? 1 + 0.08 * Math.sin(T * 8) : 1;
        c.save();
        c.translate(50, H - 3.4);
        c.scale(pu, pu);
        outlined(c, String(S.shots), 0, 0, 5, hot ? '#E02050' : '#D93C84');
        c.restore();
      }
      if (S.l5 != null && !S.over && T - S.l5 < 1.6) {
        const e = T - S.l5;
        c.globalAlpha = Math.min(1, (1.6 - e) / 0.3);
        outlined(c, 'Last 5 shots', 50, H * 0.7, 6.4, '#E02050');
        c.globalAlpha = 1;
      }
      const m = S.mo,
        life = m && m.n === 4 ? 99 : 1.25;
      if (m && !(S.wv && T - S.nw < 2.2)) {
        /* the clock stops when the game is over, so the last sign times itself */
        if (m.n === 4 && !m.at) m.at = t;
        const e = m.n === 4 ? (t - m.at) / 1000 : T - m.t;
        if (e < life) {
          const k = RM()
              ? 1
              : e < 0.16
                ? 0.4 + (e / 0.16) * 0.75
                : 1 + 0.15 * Math.exp(-(e - 0.16) * 12) * Math.cos((e - 0.16) * 26),
            z = m.n >= 2 ? 11 : 8.4,
            fit = Math.min(1, 11 / Math.max(6, m.a.length));
          c.globalAlpha = Math.min(1, (life - e) / 0.3);
          c.translate(50, H * 0.55 - Math.min(3, e * 3));
          c.scale(k, k);
          outlined(
            c,
            m.a,
            0,
            0,
            z * (0.55 + 0.45 * fit) * (m.a.length > 11 ? 0.92 : 1),
            m.n >= 2 ? '#E0317D' : '#D93C84',
          );
          if (m.b) outlined(c, m.b, 0, z * 0.86, 4.4, '#2A2D3A');
        }
      }
      c.restore();
    };
    U.endMs = 1900;
    U.how =
      'Drag to aim, let go to shoot. Match 3 or more of a color to pop them. Free the little fish for extra points. 45 shots.';
    U.rules = [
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
  window.rockStageLights = function (c, S) {
    const H = S.H,
      b = ((S.t || 0) * (S.bpm || 120)) / 60,
      pu = RM() ? 0.4 : Math.pow(1 - (((b % 1) + 1) % 1), 2),
      hot = Math.min(1, (S.combo || 0) / 30),
      C = ['#FF2D87', '#5CC8FF', '#FFD25E', '#9B5CFF'];
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const x = [4, 34, 66, 96][i],
        a = (RM() ? 0 : Math.sin(b * 0.39 + i * 1.7) * 0.32) + [0.42, 0.16, -0.16, -0.42][i],
        L = H * 0.62,
        w = 0.13,
        g = c.createLinearGradient(x, 15, x + Math.sin(a) * L, 15 + Math.cos(a) * L);
      g.addColorStop(0, C[i]);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 0.2 + 0.16 * pu + 0.2 * hot;
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - 1, 13);
      c.lineTo(x + 1, 13);
      c.lineTo(x + Math.sin(a + w) * L, 13 + Math.cos(a + w) * L);
      c.lineTo(x + Math.sin(a - w) * L, 13 + Math.cos(a - w) * L);
      c.closePath();
      c.fill();
    }
    c.restore();
    if (window.rockStagePicture)
      try {
        rockStagePicture(c, S);
      } catch (e) {
        window.rockStagePicture = null;
        console.warn('rock stage', e);
      }
    const y0 = H * 0.36 + 3.5;
    c.fillStyle = 'rgba(16,6,34,.92)';
    for (let i = 0; i < 15; i++) {
      const x = i * 7.3 - 1,
        j = RM() ? 0 : Math.abs(Math.sin((b * 0.5 + i * 0.37) * Math.PI)) * (1 + hot * 2.4),
        y = y0 + (i % 3) * 2.6 - j;
      c.beginPath();
      c.arc(x, y, 2.5, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(x, y + 7, 4, 5.4, 0, 0, 7);
      c.fill();
      if ((i * 7) % 5 < 2 + hot * 3) {
        c.strokeStyle = 'rgba(16,6,34,.92)';
        c.lineWidth = 1.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x - 2.4, y + 4);
        c.lineTo(x - 3.6, y - 4.4);
        c.moveTo(x + 2.4, y + 4);
        c.lineTo(x + 3.6, y - 4.4);
        c.stroke();
      }
    }
    const g = c.createLinearGradient(0, y0 + 3, 0, y0 + 22);
    g.addColorStop(0, 'rgba(22,5,45,0)');
    g.addColorStop(1, '#1B0538');
    c.fillStyle = g;
    c.fillRect(0, y0 + 3, 100, H - y0);
  };
  window.rockStageEffects = function (c, S, R, CO, t) {
    const f = S.flash;
    if (f && f !== S._fl) {
      S._fl = f;
      const q = R.geo(S, 0, f[0]);
      burst(S, q[0], q[1] - 1, 12, [CO[f[0]], '#fff'], 52, { fan: 0, r: 1, l: 0.42, g: 70 });
    }
    parts(c, S, tick(S, t));
  };

  /* Simon Says: the screen glows with the pad */
  const M = G.simon;
  if (M) {
    M.glowPad = function (k, ms) {
      M.lightPad(k, ms);
      const s = document.querySelector('#view .smsc');
      if (!s) return;
      s.style.setProperty('--glow', SM_C[k]);
      s.classList.add('gl');
      clearTimeout(s._gl);
      s._gl = setTimeout(() => s.classList.remove('gl'), ms || 280);
      const st = ui.g.sm;
      if (st && st.ph === 'watch') {
        const d = [...s.querySelectorAll('.smdots i')];
        const i = d.findIndex(e => !e.classList.contains('on'));
        if (i >= 0) {
          d[i].classList.add('on');
          d[i].style.setProperty('--d', '#fff');
        }
      }
    };
  }
})();
