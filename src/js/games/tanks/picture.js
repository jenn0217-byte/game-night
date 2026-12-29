/* Tanks: how the battlefield looks. The big screen's Tanks draws the same things in its own file. */
const TankPicture = (() => {
  /*
   * Sky, hills, ground and stones do not change from frame to frame. Each is painted into its own canvas, and a frame only
   * copies it. `what` says when it has to be painted again (another map, another time of day, a stone fell).
   */
  function paintedOnce(ctx, state, name, what, { XL, XR, H }, paint) {
    const kept = state.painted || (state.painted = {}),
      now = ctx.getTransform().a, // screen pixels for one step of the battlefield
      w = XR - XL + 4,
      key = [what, XL, XR, H].join();
    let p = kept[name];
    if (!p || p.key !== key || now > p.scale * 1.8 || now < p.scale * 0.5) {
      const scale = Math.min(now, Math.sqrt(3.2e6 / (w * H))),
        canvas = p ? p.cv : document.createElement('canvas');
      canvas.width = Math.ceil(w * scale); // this also wipes it
      canvas.height = Math.ceil(H * scale);
      const into = canvas.getContext('2d');
      into.setTransform(scale, 0, 0, scale, (2 - XL) * scale, 0);
      paint(into);
      p = kept[name] = { cv: canvas, key, scale: now, drawn: scale };
    }
    ctx.drawImage(p.cv, XL - 2, 0, p.cv.width / p.drawn, p.cv.height / p.drawn);
  }
  // most stars stand still in the kept picture; every fifth one twinkles
  function drawStars(ctx, t, { g: game, H, XL, XR, twinkling }) {
    const random = seededRandom((game.seed >>> 0) + 77);
    for (let i = 0; i < 110; i++) {
      const x = XL + random() * (XR - XL),
        y = random() * H * 0.62,
        r = 0.12 + random() * 0.26,
        bright = 0.35 + random() * 0.6;
      if ((i % 5 === 0) !== twinkling) continue;
      const glow = twinkling ? 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + i * 1.7)) : 0.8;
      ctx.fillStyle = `rgba(236,238,255,${bright * glow})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      if (!twinkling) continue;
      // a small cross of light
      ctx.fillStyle = `rgba(236,238,255,${0.5 * glow})`;
      ctx.fillRect(x - r * 4, y - 0.05, r * 8, 0.1);
      ctx.fillRect(x - 0.05, y - r * 4, 0.1, r * 8);
    }
  }
  // one cloud: round puffs, lit from the upper left, with a soft shadow underneath. Painted once, then reused.
  const cloudPictures = {};
  function cloudPicture(SS) {
    const key = SS ? 'sunset' : 'day';
    if (cloudPictures[key]) return cloudPictures[key];
    const K = 16,
      canvas = document.createElement('canvas');
    canvas.width = 34 * K;
    canvas.height = 18 * K;
    const ctx = canvas.getContext('2d'),
      [light, middle, shade] = SS ? ['#FFEFE2', '#F9BDB4', '#B9628C'] : ['#FFFFFF', '#F3FAFF', '#A9CFEA'];
    ctx.scale(K, K);
    ctx.translate(9, 11);
    const puffs = [
      [-3.4, 1.8, 3.2],
      [19.4, 1.9, 3],
      [14.6, -1, 4.6],
      [1.2, -1, 4.8],
      [8, -3.6, 6.4],
      [4.4, 1.2, 4],
      [11.6, 1.4, 4],
    ];
    for (const [x, y, r] of puffs) {
      const lit = ctx.createRadialGradient(x - r * 0.3, y - r * 0.6, r * 0.2, x - r * 0.1, y - r * 0.2, r * 1.35);
      lit.addColorStop(0, light);
      lit.addColorStop(0.62, middle);
      lit.addColorStop(1, shade);
      ctx.fillStyle = lit;
      ctx.globalAlpha = 0.96;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-atop';
    // a flat, darker belly, and light over the tops so the puffs read as one cloud
    const belly = ctx.createLinearGradient(0, -9, 0, 5.4);
    belly.addColorStop(0, light);
    belly.addColorStop(0.45, SS ? 'rgba(255,225,210,.45)' : 'rgba(255,255,255,.55)');
    belly.addColorStop(0.8, 'rgba(255,255,255,0)');
    belly.addColorStop(1, shade);
    ctx.fillStyle = belly;
    ctx.fillRect(-9, -11, 34, 18);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(-9, 4.6, 34, 4);
    return (cloudPictures[key] = canvas);
  }
  // a tree on the far hills
  function farTree(ctx, x, y, q, [light, dark], fir) {
    ctx.fillStyle = dark;
    ctx.beginPath();
    if (fir) {
      for (const [w, h] of [
        [1.1, 0],
        [0.9, 0.9],
        [0.6, 1.8],
      ]) {
        ctx.moveTo(x - w * q, y - h * q);
        ctx.lineTo(x, y - (h + 1.7) * q);
        ctx.lineTo(x + w * q, y - h * q);
      }
      ctx.fill();
      return;
    }
    ctx.ellipse(x, y - 1.1 * q, 1.25 * q, 1.35 * q, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = light;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(x - 0.35 * q, y - 1.5 * q, 0.6 * q, 0.55 * q, 0, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // two rows of hills right across, the near one a little darker, with trees along them
  function drawHills(ctx, { H, Y, XL, XR, N, SS, M }) {
    /* two rows of hills right across, the near one a little darker */
    const hi = Math.max(M.ground(M.X.p1), M.ground(M.X.p2));
    const row = (colors, base, h, f, ph, trees) => {
      const top = x => Y(hi + base + h * (0.5 + 0.5 * Math.sin(x * f + ph)) + h * 0.1 * Math.sin(x * f * 3.1 + ph * 2));
      const lit = ctx.createLinearGradient(0, Y(hi + base + h * 1.1), 0, Y(hi - 6));
      lit.addColorStop(0, colors[0]);
      lit.addColorStop(1, colors[1]);
      ctx.fillStyle = lit;
      ctx.beginPath();
      ctx.moveTo(XL - 1, H + 1);
      for (let x = XL - 1; x <= XR + 1; x += 1) ctx.lineTo(x, top(x));
      ctx.lineTo(XR + 1, H + 1);
      ctx.fill();
      // round trees and firs along the crest
      const R = seededRandom(Math.round(f * 1000) + 5);
      for (let x = XL; x < XR && trees; x += 1.6 + R() * (R() < 0.3 ? 9 : 2.2)) {
        const y = top(x) + 0.4 + R() * 2.5,
          q = trees * (0.7 + R() * 0.6);
        farTree(ctx, x, y, q, colors, R() < 0.45);
      }
    };
    row(N ? ['#22307C', '#141D55'] : SS ? ['#C9648B', '#8E4478'] : ['#B9E2F2', '#86C3DD'], 1, 15, 0.062, 8.1, 0);
    row(N ? ['#1B2A66', '#0B1236'] : SS ? ['#984E7C', '#5C2C58'] : ['#9AD6B4', '#5FAE8E'], -2, 11, 0.09, 3.7, 1.5);
  }
  // the ground
  function drawGround(ctx, { H, Y, XL, XR, PAL, M }) {
    // ground
    ctx.fillStyle = PAL.gr;
    ctx.beginPath();
    ctx.moveTo(XL - 1, H + 1);
    for (let x = XL - 1; x <= XR + 1; x += 0.5) ctx.lineTo(x, Y(M.ground(x)));
    ctx.lineTo(XR + 1, H + 1);
    ctx.closePath();
    ctx.fill();
  }
  // soil layers, stones and grass
  function drawSoil(ctx, { g: game, H, Y, XL, XR, N, SS, M, PAL }) {
    /* detail pass: soil layers, stones and grass on every map and time of day */
    const gx = x => Y(M.ground(x));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(XL - 1, H + 1);
    for (let x = XL - 1; x <= XR + 1; x += 0.5) ctx.lineTo(x, gx(x));
    ctx.lineTo(XR + 1, H + 1);
    ctx.closePath();
    ctx.clip();
    const top = ctx.createLinearGradient(0, Y(TK.LO + 22), 0, H);
    top.addColorStop(0, N ? 'rgba(60,120,70,.22)' : 'rgba(255,255,255,.10)');
    top.addColorStop(0.5, 'rgba(0,0,0,0)');
    top.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = top;
    ctx.fillRect(XL - 1, 0, XR - XL + 2, H + 1);
    [
      [3.2, N ? 'rgba(70,45,25,.55)' : SS ? 'rgba(90,55,35,.5)' : 'rgba(120,80,45,.55)'],
      [9, N ? 'rgba(45,30,18,.6)' : SS ? 'rgba(70,42,30,.5)' : 'rgba(96,62,36,.55)'],
      [17, N ? 'rgba(25,18,12,.65)' : 'rgba(60,40,26,.5)'],
    ].forEach(([d, col], k) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(XL - 1, H + 1);
      for (let x = XL - 1; x <= XR + 1; x += 1) ctx.lineTo(x, gx(x) + d + Math.sin(x * 0.35 + k * 2) * 0.7);
      ctx.lineTo(XR + 1, H + 1);
      ctx.closePath();
      ctx.fill();
    });
    const random = seededRandom((game.seed >>> 0) + 911);
    for (let i = 0; i < 70; i++) {
      const x = XL + random() * (XR - XL),
        y = gx(x) + 5 + random() * 34,
        r = 0.35 + random() * random() * 1.5,
        turn = random() - 0.5;
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.beginPath();
      ctx.ellipse(x + 0.1, y + 0.22, r * 1.45, r, turn, 0, 7);
      ctx.fill();
      const lit = ctx.createLinearGradient(x, y - r, x, y + r);
      lit.addColorStop(0, N ? '#4B5470' : PAL.st);
      lit.addColorStop(1, PAL.sl);
      ctx.fillStyle = lit;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.4, r * 0.95, turn, 0, 7);
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${N ? 0.12 : 0.26})`;
      ctx.beginPath();
      ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.6, r * 0.24, turn, 0, 7);
      ctx.fill();
    }
    // a thick top layer with a wavy underside: grass, sand or moon dust
    const under = x => gx(x) + 2 + Math.sin(x * 0.55) * 0.45 + Math.sin(x * 1.3 + 1) * 0.3,
      lip = (dy, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(XL - 1, 0);
        for (let x = XL - 1; x <= XR + 1; x += 0.25) ctx.lineTo(x, under(x) + dy);
        ctx.lineTo(XR + 1, 0);
        ctx.closePath();
        ctx.fill();
      };
    lip(0.7, 'rgba(0,0,0,.22)');
    lip(0, N ? '#1F5A34' : SS ? '#5E7A3C' : '#4E9E38');
    const sun = (dy, width, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let x = XL - 1; x <= XR + 1; x += 0.5) ctx.lineTo(x, gx(x) + dy);
      ctx.stroke();
    };
    sun(0.5, 1.2, PAL.edge);
    sun(0.12, 0.35, `rgba(255,255,255,${N ? 0.16 : 0.4})`);
    ctx.restore();
    const R2 = seededRandom((game.seed >>> 0) + 415);
    ctx.lineCap = 'round';
    for (let x = XL; x <= XR; x += 0.9 + R2() * 1.2) {
      const y = gx(x),
        h = 0.7 + R2() * 1.1;
      ctx.strokeStyle = N ? 'rgba(46,110,58,.9)' : SS ? 'rgba(96,130,70,.95)' : 'rgba(120,200,84,.95)';
      ctx.lineWidth = 0.22;
      [-0.5, 0, 0.5].forEach(dx => {
        ctx.beginPath();
        ctx.moveTo(x, y + 0.2);
        ctx.lineTo(x + dx * 0.9, y - h * (dx ? 0.8 : 1));
        ctx.stroke();
      });
      if (R2() < 0.12) {
        ctx.fillStyle = N ? 'rgba(200,205,255,.8)' : R2() < 0.5 ? '#FFE066' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(x + 0.3, y - h - 0.1, 0.28, 0, 7);
        ctx.fill();
      }
    }
  }
  // Tanks: one frame, and what moves by itself
  // a wall of separate stones: each a little different, with a lit upper edge and a shaded lower one
  function drawStones(ctx, { X0, W, top, bot, bodyTop, PAL, seed, round }) {
    ctx.fillStyle = PAL.sl;
    ctx.fillRect(X0, top, W, bot - top);
    const random = seededRandom(seed),
      rowH = TK.B,
      rows = Math.ceil((bot - top) / rowH);
    for (let row = 0; row < rows; row++) {
      const y = bodyTop - rowH + row * rowH;
      if (y + rowH < top - 0.1) continue;
      const crown = y < bodyTop - 0.1; // the teeth along the top
      for (let x = X0 - (crown || row % 2 ? 0 : TK.B); x < X0 + W - 0.1; x += crown ? TK.B : TK.B * 2) {
        const w = crown ? TK.B : TK.B * 2,
          tone = random();
        ctx.fillStyle = tone < 0.3 ? PAL.sd : PAL.st;
        ctx.beginPath();
        ctx.roundRect(x + 0.12, y + 0.12, w - 0.24, rowH - 0.24, 0.42);
        ctx.fill();
        ctx.fillStyle = tone > 0.75 ? 'rgba(255,255,255,.12)' : `rgba(0,0,0,${0.02 + tone * 0.08})`;
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        ctx.beginPath();
        ctx.roundRect(x + 0.35, y + 0.22, w - 0.7, 0.32, 0.16);
        ctx.fill();
        ctx.fillStyle = 'rgba(20,8,24,.2)';
        ctx.beginPath();
        ctx.roundRect(x + 0.35, y + rowH - 0.6, w - 0.7, 0.36, 0.18);
        ctx.fill();
        if (tone > 0.55 && tone < 0.68) {
          // a chip out of the stone
          ctx.fillStyle = 'rgba(20,8,24,.22)';
          ctx.beginPath();
          ctx.ellipse(x + w * (0.3 + tone * 0.4), y + rowH * 0.5, 0.42, 0.26, tone * 5, 0, 7);
          ctx.fill();
        }
      }
    }
    // light from the left; a tower is round, so both its edges turn away
    const side = ctx.createLinearGradient(X0, 0, X0 + W, 0);
    side.addColorStop(0, round ? 'rgba(20,8,34,.34)' : 'rgba(255,240,220,.12)');
    side.addColorStop(0.3, 'rgba(255,240,220,.14)');
    side.addColorStop(0.6, 'rgba(20,8,34,.04)');
    side.addColorStop(1, `rgba(20,8,34,${round ? 0.5 : 0.24})`);
    ctx.fillStyle = side;
    ctx.fillRect(X0, top, W, bot - top);
    // darker where it meets the ground
    const foot = ctx.createLinearGradient(0, bot - 5, 0, bot);
    foot.addColorStop(0, 'rgba(20,8,34,0)');
    foot.addColorStop(1, 'rgba(20,8,34,.32)');
    ctx.fillStyle = foot;
    ctx.fillRect(X0, bot - 5, W, 5);
  }
  // towers, walls, the mill's body and boulders
  function drawStoneworks(ctx, { M, brk, PAL, N, Y }) {
    for (const obstacle of M.obs) {
      const live = obstacle.ci.filter(k => !brk.has(k));
      if (!live.length) continue;
      ctx.save();
      ctx.beginPath();
      for (const k of live) {
        const cell = M.cells[k],
          a = cell.x0,
          b = cell.x1;
        ctx.rect(Math.min(a, b) - 0.03, Y(cell.y1) - 0.03, Math.abs(b - a) + 0.06, cell.y1 - cell.y0 + 0.06);
      }
      ctx.clip();
      const X0 = Math.min(obstacle.x0, obstacle.x1),
        W = Math.abs(obstacle.x1 - obstacle.x0),
        top = Y(obstacle.y1),
        bot = Y(obstacle.y0) + 0.6,
        bodyTop = Y(obstacle.y0 + obstacle.rows * TK.B);
      if (obstacle.st === 'stone' || obstacle.st === 'wall') {
        drawStones(ctx, {
          X0,
          W,
          top,
          bot,
          bodyTop,
          PAL,
          seed: Math.round(obstacle.x0 * 7) + 3,
          round: obstacle.st === 'stone',
        });
        for (const [fx, fy, s] of obstacle.win || []) {
          const x = obstacle.x0 + (obstacle.x1 - obstacle.x0) * fx,
            y = bodyTop + (bot - bodyTop) * fy;
          ctx.fillStyle = '#050B14';
          ctx.beginPath();
          ctx.moveTo(x - 0.9 * s, y + 3.6 * s);
          ctx.lineTo(x - 0.9 * s, y + 0.9 * s);
          ctx.arc(x, y + 0.9 * s, 0.9 * s, Math.PI, 0);
          ctx.lineTo(x + 0.9 * s, y + 3.6 * s);
          ctx.closePath();
          ctx.fill();
          // the stone sill catches the light
          ctx.strokeStyle = PAL.sl;
          ctx.lineWidth = 0.35;
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.35)';
          ctx.fillRect(x - 1.3 * s, y + 3.5 * s, 2.6 * s, 0.35);
        }
      }
      if (obstacle.st === 'mill') {
        const pl = N ? '#5D5866' : '#E2D6B8',
          ps = N ? '#47434F' : '#C4B694';
        const gradient = ctx.createLinearGradient(X0, 0, X0 + W, 0);
        gradient.addColorStop(0, ps);
        gradient.addColorStop(0.4, pl);
        gradient.addColorStop(1, ps);
        ctx.fillStyle = gradient;
        ctx.fillRect(X0, top, W, bot - top);
        ctx.strokeStyle = N ? '#2C2A33' : '#8A7458';
        ctx.lineWidth = 0.45;
        [
          [0.2, 0.2],
          [0.5, 0.5],
          [0.8, 0.8],
        ].forEach(([f]) => {
          ctx.beginPath();
          ctx.moveTo(X0, top + (bot - top) * f);
          ctx.lineTo(X0 + W, top + (bot - top) * f);
          ctx.stroke();
        });
        ctx.fillStyle = N ? '#1D1B22' : '#5B4632';
        ctx.beginPath();
        ctx.moveTo(X0 + W / 2 - 1.4, bot);
        ctx.lineTo(X0 + W / 2 - 1.4, bot - 3.4);
        ctx.arc(X0 + W / 2, bot - 3.4, 1.4, Math.PI, 0);
        ctx.lineTo(X0 + W / 2 + 1.4, bot);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(X0 + W / 2 - 0.7, top + 5, 1.4, 1.8);
      }
      if (obstacle.st === 'rock') {
        // boulders on top of each other
        ctx.fillStyle = N ? '#1E2028' : '#55585F';
        ctx.fillRect(X0, top, W, bot - top);
        const R = seededRandom(Math.round(obstacle.x0 * 7) + obstacle.rows);
        for (const q of obstacle.ci.map(k => M.cells[k])) {
          const x = Math.min(q.x0, q.x1),
            y = Y(q.y1),
            tone = R(),
            lit = ctx.createLinearGradient(x, y, x + TK.B * 0.5, y + TK.B);
          lit.addColorStop(0, N ? '#727889' : '#C6C8CE');
          lit.addColorStop(0.5, N ? '#4E5361' : '#9A9DA5');
          lit.addColorStop(1, N ? '#2E313A' : '#6A6D76');
          ctx.fillStyle = lit;
          ctx.beginPath();
          ctx.roundRect(x + 0.08, y + 0.08, TK.B - 0.16, TK.B - 0.16, [0.9, 0.6 + tone * 0.6, 0.8, 0.5 + tone * 0.5]);
          ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${N ? 0.16 : 0.38})`;
          ctx.beginPath();
          ctx.ellipse(x + 0.95, y + 0.55, 0.6, 0.2, -0.25, 0, 7);
          ctx.fill();
          ctx.strokeStyle = 'rgba(20,16,30,.28)';
          ctx.lineWidth = 0.18;
          ctx.beginPath();
          ctx.moveTo(x + 0.7 + tone, y + 0.9);
          ctx.lineTo(x + 1.1 + tone * 0.6, y + 1.5);
          ctx.lineTo(x + 0.8 + tone, y + 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  // the barrel: a round tube with a lit upper side and a ring at the end
  function drawBarrel(ctx, x, y, bx, by, turn, [main, dark, light]) {
    const line = (width, col, x0, y0, x1, y1) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };
    const ux = Math.cos(turn),
      uy = -Math.sin(turn),
      up = ux < 0 ? -1 : 1, // the side of the tube that looks at the sky
      nx = uy * 0.24 * up,
      ny = -ux * 0.24 * up;
    ctx.lineCap = 'round';
    line(1.3, 'rgba(24,12,34,.55)', x, y, bx, by);
    line(1.05, dark, x, y, bx, by);
    line(0.42, main, x + nx, y + ny, bx + nx, by + ny);
    ctx.lineCap = 'butt';
    line(1.55, dark, bx - ux * 0.75, by - uy * 0.75, bx + ux * 0.3, by + uy * 0.3);
    line(
      0.45,
      light,
      bx - ux * 0.75 + nx * 1.6,
      by - uy * 0.75 + ny * 1.6,
      bx + ux * 0.3 + nx * 1.6,
      by + uy * 0.3 + ny * 1.6,
    );
    ctx.lineCap = 'round';
  }
  // tracks, wheels, body and hatch
  function drawHull(ctx, [main, dark, light]) {
    const lit = (y0, y1, ...stops) => {
      const gradient = ctx.createLinearGradient(0, y0, 0, y1);
      stops.forEach(([at, col]) => gradient.addColorStop(at, col));
      return gradient;
    };
    // the track, with its treads
    ctx.fillStyle = lit(-1.5, 0.3, [0, '#4A4A58'], [0.4, '#2A2A34'], [1, '#15151C']);
    ctx.beginPath();
    ctx.roundRect(-3.6, -1.5, 7.2, 1.75, 0.87);
    ctx.fill();
    ctx.fillStyle = '#5A5A6A';
    for (let k = -3; k <= 3; k += 0.75) {
      ctx.fillRect(k - 0.14, -1.6, 0.28, 0.26);
      ctx.fillRect(k - 0.14, 0.08, 0.28, 0.24);
    }
    // wheels
    for (let k = -2; k <= 2; k++) {
      ctx.fillStyle = '#0F0F15';
      ctx.beginPath();
      ctx.arc(k * 1.28, -0.6, 0.58, 0, 7);
      ctx.fill();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(k * 1.28, -0.6, 0.44, 0, 7);
      ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(k * 1.28 - 0.1, -0.7, 0.17, 0, 7);
      ctx.fill();
    }
    // the body
    ctx.fillStyle = lit(-2.8, -1.1, [0, light], [0.35, main], [1, dark]);
    ctx.beginPath();
    ctx.moveTo(-3.75, -1.15);
    ctx.quadraticCurveTo(-3.7, -1.75, -3.2, -1.95);
    ctx.lineTo(-2.5, -2.6);
    ctx.lineTo(2.5, -2.6);
    ctx.lineTo(3.2, -1.95);
    ctx.quadraticCurveTo(3.7, -1.75, 3.75, -1.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,12,34,.4)';
    ctx.lineWidth = 0.14;
    ctx.stroke();
    // a seam with rivets
    ctx.strokeStyle = 'rgba(24,12,34,.22)';
    ctx.beginPath();
    ctx.moveTo(-3.3, -1.72);
    ctx.lineTo(3.3, -1.72);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (const k of [-2.6, -1.3, 0, 1.3, 2.6]) {
      ctx.beginPath();
      ctx.arc(k, -1.44, 0.11, 0, 7);
      ctx.fill();
    }
    // the hatch: a glossy dome
    const dome = ctx.createRadialGradient(-0.6, -3.5, 0.1, 0, -2.6, 2);
    dome.addColorStop(0, light);
    dome.addColorStop(0.45, main);
    dome.addColorStop(1, dark);
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.arc(0, -2.5, 1.7, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,12,34,.4)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.beginPath();
    ctx.ellipse(-0.72, -3.48, 0.42, 0.2, -0.6, 0, 7);
    ctx.fill();
  }
  // your phone shows the field from your own side: for the second player everything stands mirrored
  function fromMySide(M) {
    if (me !== 'p2') return M;
    const flip = q => ({ ...q, x0: 100 - q.x1, x1: 100 - q.x0 });
    return {
      ...M,
      ground: x => M.ground(100 - x),
      X: { p1: 100 - M.X.p1, p2: 100 - M.X.p2 },
      cells: M.cells.map(flip),
      obs: M.obs.map(o => ({ ...flip(o), win: (o.win || []).map(([fx, ...rest]) => [1 - fx, ...rest]) })),
    };
  }
  return {
    paintedOnce,
    drawStars,
    cloudPicture,
    drawHills,
    drawGround,
    drawSoil,
    drawStoneworks,
    drawBarrel,
    drawHull,
    fromMySide,
  };
})();
