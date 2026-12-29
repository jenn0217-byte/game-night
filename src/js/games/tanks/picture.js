/* Tanks: how the battlefield looks. The big screen's Tanks draws the same things in its own file. */
const TankPicture = (() => {
  /*
   * Sky, hills, ground and stones do not change from frame to frame. Each is painted into its own canvas, and a frame only
   * copies it. `what` says when it has to be painted again (another map, another time of day, a stone fell).
   */
  function paintedOnce(c, S, name, what, { XL, XR, H }, paint) {
    const kept = S.painted || (S.painted = {}),
      now = c.getTransform().a, // screen pixels for one step of the battlefield
      w = XR - XL + 4,
      key = [what, XL, XR, H].join();
    let p = kept[name];
    if (!p || p.key !== key || now > p.scale * 1.8 || now < p.scale * 0.5) {
      const scale = Math.min(now, Math.sqrt(3.2e6 / (w * H))),
        cv = p ? p.cv : document.createElement('canvas');
      cv.width = Math.ceil(w * scale); // this also wipes it
      cv.height = Math.ceil(H * scale);
      const into = cv.getContext('2d');
      into.setTransform(scale, 0, 0, scale, (2 - XL) * scale, 0);
      paint(into);
      p = kept[name] = { cv, key, scale: now, drawn: scale };
    }
    c.drawImage(p.cv, XL - 2, 0, p.cv.width / p.drawn, p.cv.height / p.drawn);
  }
  // most stars stand still in the kept picture; every fifth one twinkles
  function drawStars(c, t, { g, H, XL, XR, twinkling }) {
    const R = tcvRng((g.seed >>> 0) + 77);
    for (let i = 0; i < 110; i++) {
      const x = XL + R() * (XR - XL),
        y = R() * H * 0.62,
        r = 0.12 + R() * 0.26,
        bright = 0.35 + R() * 0.6;
      if ((i % 5 === 0) !== twinkling) continue;
      const glow = twinkling ? 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + i * 1.7)) : 0.8;
      c.fillStyle = `rgba(236,238,255,${bright * glow})`;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      if (!twinkling) continue;
      // a small cross of light
      c.fillStyle = `rgba(236,238,255,${0.5 * glow})`;
      c.fillRect(x - r * 4, y - 0.05, r * 8, 0.1);
      c.fillRect(x - 0.05, y - r * 4, 0.1, r * 8);
    }
  }
  // one cloud: round puffs, lit from the upper left, with a soft shadow underneath. Painted once, then reused.
  const cloudPictures = {};
  function cloudPicture(SS) {
    const key = SS ? 'sunset' : 'day';
    if (cloudPictures[key]) return cloudPictures[key];
    const K = 16,
      cv = document.createElement('canvas');
    cv.width = 34 * K;
    cv.height = 18 * K;
    const c = cv.getContext('2d'),
      [light, middle, shade] = SS ? ['#FFEFE2', '#F9BDB4', '#B9628C'] : ['#FFFFFF', '#F3FAFF', '#A9CFEA'];
    c.scale(K, K);
    c.translate(9, 11);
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
      const lit = c.createRadialGradient(x - r * 0.3, y - r * 0.6, r * 0.2, x - r * 0.1, y - r * 0.2, r * 1.35);
      lit.addColorStop(0, light);
      lit.addColorStop(0.62, middle);
      lit.addColorStop(1, shade);
      c.fillStyle = lit;
      c.globalAlpha = 0.96;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-atop';
    // a flat, darker belly, and light over the tops so the puffs read as one cloud
    const belly = c.createLinearGradient(0, -9, 0, 5.4);
    belly.addColorStop(0, light);
    belly.addColorStop(0.45, SS ? 'rgba(255,225,210,.45)' : 'rgba(255,255,255,.55)');
    belly.addColorStop(0.8, 'rgba(255,255,255,0)');
    belly.addColorStop(1, shade);
    c.fillStyle = belly;
    c.fillRect(-9, -11, 34, 18);
    c.globalCompositeOperation = 'destination-out';
    c.fillRect(-9, 4.6, 34, 4);
    return (cloudPictures[key] = cv);
  }
  // a tree on the far hills
  function farTree(c, x, y, q, [light, dark], fir) {
    c.fillStyle = dark;
    c.beginPath();
    if (fir) {
      for (const [w, h] of [
        [1.1, 0],
        [0.9, 0.9],
        [0.6, 1.8],
      ]) {
        c.moveTo(x - w * q, y - h * q);
        c.lineTo(x, y - (h + 1.7) * q);
        c.lineTo(x + w * q, y - h * q);
      }
      c.fill();
      return;
    }
    c.ellipse(x, y - 1.1 * q, 1.25 * q, 1.35 * q, 0, 0, 7);
    c.fill();
    c.fillStyle = light;
    c.globalAlpha = 0.45;
    c.beginPath();
    c.ellipse(x - 0.35 * q, y - 1.5 * q, 0.6 * q, 0.55 * q, 0, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  }
  // two rows of hills right across, the near one a little darker, with trees along them
  function drawHills(c, { H, Y, XL, XR, N, SS, M }) {
    /* two rows of hills right across, the near one a little darker */
    const hi = Math.max(M.ground(M.X.p1), M.ground(M.X.p2));
    const row = (colors, base, h, f, ph, trees) => {
      const top = x => Y(hi + base + h * (0.5 + 0.5 * Math.sin(x * f + ph)) + h * 0.1 * Math.sin(x * f * 3.1 + ph * 2));
      const lit = c.createLinearGradient(0, Y(hi + base + h * 1.1), 0, Y(hi - 6));
      lit.addColorStop(0, colors[0]);
      lit.addColorStop(1, colors[1]);
      c.fillStyle = lit;
      c.beginPath();
      c.moveTo(XL - 1, H + 1);
      for (let x = XL - 1; x <= XR + 1; x += 1) c.lineTo(x, top(x));
      c.lineTo(XR + 1, H + 1);
      c.fill();
      // round trees and firs along the crest
      const R = tcvRng(Math.round(f * 1000) + 5);
      for (let x = XL; x < XR && trees; x += 1.6 + R() * (R() < 0.3 ? 9 : 2.2)) {
        const y = top(x) + 0.4 + R() * 2.5,
          q = trees * (0.7 + R() * 0.6);
        farTree(c, x, y, q, colors, R() < 0.45);
      }
    };
    row(N ? ['#22307C', '#141D55'] : SS ? ['#C9648B', '#8E4478'] : ['#B9E2F2', '#86C3DD'], 1, 15, 0.062, 8.1, 0);
    row(N ? ['#1B2A66', '#0B1236'] : SS ? ['#984E7C', '#5C2C58'] : ['#9AD6B4', '#5FAE8E'], -2, 11, 0.09, 3.7, 1.5);
  }
  // the ground
  function drawGround(c, { H, Y, XL, XR, PAL, M }) {
    // ground
    c.fillStyle = PAL.gr;
    c.beginPath();
    c.moveTo(XL - 1, H + 1);
    for (let x = XL - 1; x <= XR + 1; x += 0.5) c.lineTo(x, Y(M.ground(x)));
    c.lineTo(XR + 1, H + 1);
    c.closePath();
    c.fill();
  }
  // soil layers, stones and grass
  function drawSoil(c, { g, H, Y, XL, XR, N, SS, M, PAL }) {
    /* detail pass: soil layers, stones and grass on every map and time of day */
    const gx = x => Y(M.ground(x));
    c.save();
    c.beginPath();
    c.moveTo(XL - 1, H + 1);
    for (let x = XL - 1; x <= XR + 1; x += 0.5) c.lineTo(x, gx(x));
    c.lineTo(XR + 1, H + 1);
    c.closePath();
    c.clip();
    const top = c.createLinearGradient(0, Y(TK.LO + 22), 0, H);
    top.addColorStop(0, N ? 'rgba(60,120,70,.22)' : 'rgba(255,255,255,.10)');
    top.addColorStop(0.5, 'rgba(0,0,0,0)');
    top.addColorStop(1, 'rgba(0,0,0,.45)');
    c.fillStyle = top;
    c.fillRect(XL - 1, 0, XR - XL + 2, H + 1);
    [
      [3.2, N ? 'rgba(70,45,25,.55)' : SS ? 'rgba(90,55,35,.5)' : 'rgba(120,80,45,.55)'],
      [9, N ? 'rgba(45,30,18,.6)' : SS ? 'rgba(70,42,30,.5)' : 'rgba(96,62,36,.55)'],
      [17, N ? 'rgba(25,18,12,.65)' : 'rgba(60,40,26,.5)'],
    ].forEach(([d, col], k) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(XL - 1, H + 1);
      for (let x = XL - 1; x <= XR + 1; x += 1) c.lineTo(x, gx(x) + d + Math.sin(x * 0.35 + k * 2) * 0.7);
      c.lineTo(XR + 1, H + 1);
      c.closePath();
      c.fill();
    });
    const R = tcvRng((g.seed >>> 0) + 911);
    for (let i = 0; i < 70; i++) {
      const x = XL + R() * (XR - XL),
        y = gx(x) + 5 + R() * 34,
        r = 0.35 + R() * R() * 1.5,
        turn = R() - 0.5;
      c.fillStyle = 'rgba(0,0,0,.22)';
      c.beginPath();
      c.ellipse(x + 0.1, y + 0.22, r * 1.45, r, turn, 0, 7);
      c.fill();
      const lit = c.createLinearGradient(x, y - r, x, y + r);
      lit.addColorStop(0, N ? '#4B5470' : PAL.st);
      lit.addColorStop(1, PAL.sl);
      c.fillStyle = lit;
      c.beginPath();
      c.ellipse(x, y, r * 1.4, r * 0.95, turn, 0, 7);
      c.fill();
      c.fillStyle = `rgba(255,255,255,${N ? 0.12 : 0.26})`;
      c.beginPath();
      c.ellipse(x - r * 0.35, y - r * 0.4, r * 0.6, r * 0.24, turn, 0, 7);
      c.fill();
    }
    // a thick top layer with a wavy underside: grass, sand or moon dust
    const under = x => gx(x) + 2 + Math.sin(x * 0.55) * 0.45 + Math.sin(x * 1.3 + 1) * 0.3,
      lip = (dy, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(XL - 1, 0);
        for (let x = XL - 1; x <= XR + 1; x += 0.25) c.lineTo(x, under(x) + dy);
        c.lineTo(XR + 1, 0);
        c.closePath();
        c.fill();
      };
    lip(0.7, 'rgba(0,0,0,.22)');
    lip(0, N ? '#1F5A34' : SS ? '#5E7A3C' : '#4E9E38');
    const sun = (dy, width, col) => {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.beginPath();
      for (let x = XL - 1; x <= XR + 1; x += 0.5) c.lineTo(x, gx(x) + dy);
      c.stroke();
    };
    sun(0.5, 1.2, PAL.edge);
    sun(0.12, 0.35, `rgba(255,255,255,${N ? 0.16 : 0.4})`);
    c.restore();
    const R2 = tcvRng((g.seed >>> 0) + 415);
    c.lineCap = 'round';
    for (let x = XL; x <= XR; x += 0.9 + R2() * 1.2) {
      const y = gx(x),
        h = 0.7 + R2() * 1.1;
      c.strokeStyle = N ? 'rgba(46,110,58,.9)' : SS ? 'rgba(96,130,70,.95)' : 'rgba(120,200,84,.95)';
      c.lineWidth = 0.22;
      [-0.5, 0, 0.5].forEach(dx => {
        c.beginPath();
        c.moveTo(x, y + 0.2);
        c.lineTo(x + dx * 0.9, y - h * (dx ? 0.8 : 1));
        c.stroke();
      });
      if (R2() < 0.12) {
        c.fillStyle = N ? 'rgba(200,205,255,.8)' : R2() < 0.5 ? '#FFE066' : '#FFFFFF';
        c.beginPath();
        c.arc(x + 0.3, y - h - 0.1, 0.28, 0, 7);
        c.fill();
      }
    }
  }
  // Tanks: one frame, and what moves by itself
  // a wall of separate stones: each a little different, with a lit upper edge and a shaded lower one
  function drawStones(c, { X0, W, top, bot, bodyTop, PAL, seed, round }) {
    c.fillStyle = PAL.sl;
    c.fillRect(X0, top, W, bot - top);
    const R = tcvRng(seed),
      rowH = TK.B,
      rows = Math.ceil((bot - top) / rowH);
    for (let row = 0; row < rows; row++) {
      const y = bodyTop - rowH + row * rowH;
      if (y + rowH < top - 0.1) continue;
      const crown = y < bodyTop - 0.1; // the teeth along the top
      for (let x = X0 - (crown || row % 2 ? 0 : TK.B); x < X0 + W - 0.1; x += crown ? TK.B : TK.B * 2) {
        const w = crown ? TK.B : TK.B * 2,
          tone = R();
        c.fillStyle = tone < 0.3 ? PAL.sd : PAL.st;
        c.beginPath();
        c.roundRect(x + 0.12, y + 0.12, w - 0.24, rowH - 0.24, 0.42);
        c.fill();
        c.fillStyle = tone > 0.75 ? 'rgba(255,255,255,.12)' : `rgba(0,0,0,${0.02 + tone * 0.08})`;
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.3)';
        c.beginPath();
        c.roundRect(x + 0.35, y + 0.22, w - 0.7, 0.32, 0.16);
        c.fill();
        c.fillStyle = 'rgba(20,8,24,.2)';
        c.beginPath();
        c.roundRect(x + 0.35, y + rowH - 0.6, w - 0.7, 0.36, 0.18);
        c.fill();
        if (tone > 0.55 && tone < 0.68) {
          // a chip out of the stone
          c.fillStyle = 'rgba(20,8,24,.22)';
          c.beginPath();
          c.ellipse(x + w * (0.3 + tone * 0.4), y + rowH * 0.5, 0.42, 0.26, tone * 5, 0, 7);
          c.fill();
        }
      }
    }
    // light from the left; a tower is round, so both its edges turn away
    const side = c.createLinearGradient(X0, 0, X0 + W, 0);
    side.addColorStop(0, round ? 'rgba(20,8,34,.34)' : 'rgba(255,240,220,.12)');
    side.addColorStop(0.3, 'rgba(255,240,220,.14)');
    side.addColorStop(0.6, 'rgba(20,8,34,.04)');
    side.addColorStop(1, `rgba(20,8,34,${round ? 0.5 : 0.24})`);
    c.fillStyle = side;
    c.fillRect(X0, top, W, bot - top);
    // darker where it meets the ground
    const foot = c.createLinearGradient(0, bot - 5, 0, bot);
    foot.addColorStop(0, 'rgba(20,8,34,0)');
    foot.addColorStop(1, 'rgba(20,8,34,.32)');
    c.fillStyle = foot;
    c.fillRect(X0, bot - 5, W, 5);
  }
  // towers, walls, the mill's body and boulders
  function drawStoneworks(c, { M, brk, PAL, N, Y }) {
    for (const o of M.obs) {
      const live = o.ci.filter(k => !brk.has(k));
      if (!live.length) continue;
      c.save();
      c.beginPath();
      for (const k of live) {
        const q = M.cells[k],
          a = q.x0,
          b = q.x1;
        c.rect(Math.min(a, b) - 0.03, Y(q.y1) - 0.03, Math.abs(b - a) + 0.06, q.y1 - q.y0 + 0.06);
      }
      c.clip();
      const X0 = Math.min(o.x0, o.x1),
        W = Math.abs(o.x1 - o.x0),
        top = Y(o.y1),
        bot = Y(o.y0) + 0.6,
        bodyTop = Y(o.y0 + o.rows * TK.B);
      if (o.st === 'stone' || o.st === 'wall') {
        drawStones(c, { X0, W, top, bot, bodyTop, PAL, seed: Math.round(o.x0 * 7) + 3, round: o.st === 'stone' });
        for (const [fx, fy, s] of o.win || []) {
          const x = o.x0 + (o.x1 - o.x0) * fx,
            y = bodyTop + (bot - bodyTop) * fy;
          c.fillStyle = '#050B14';
          c.beginPath();
          c.moveTo(x - 0.9 * s, y + 3.6 * s);
          c.lineTo(x - 0.9 * s, y + 0.9 * s);
          c.arc(x, y + 0.9 * s, 0.9 * s, Math.PI, 0);
          c.lineTo(x + 0.9 * s, y + 3.6 * s);
          c.closePath();
          c.fill();
          // the stone sill catches the light
          c.strokeStyle = PAL.sl;
          c.lineWidth = 0.35;
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.35)';
          c.fillRect(x - 1.3 * s, y + 3.5 * s, 2.6 * s, 0.35);
        }
      }
      if (o.st === 'mill') {
        const pl = N ? '#5D5866' : '#E2D6B8',
          ps = N ? '#47434F' : '#C4B694';
        const tg = c.createLinearGradient(X0, 0, X0 + W, 0);
        tg.addColorStop(0, ps);
        tg.addColorStop(0.4, pl);
        tg.addColorStop(1, ps);
        c.fillStyle = tg;
        c.fillRect(X0, top, W, bot - top);
        c.strokeStyle = N ? '#2C2A33' : '#8A7458';
        c.lineWidth = 0.45;
        [
          [0.2, 0.2],
          [0.5, 0.5],
          [0.8, 0.8],
        ].forEach(([f]) => {
          c.beginPath();
          c.moveTo(X0, top + (bot - top) * f);
          c.lineTo(X0 + W, top + (bot - top) * f);
          c.stroke();
        });
        c.fillStyle = N ? '#1D1B22' : '#5B4632';
        c.beginPath();
        c.moveTo(X0 + W / 2 - 1.4, bot);
        c.lineTo(X0 + W / 2 - 1.4, bot - 3.4);
        c.arc(X0 + W / 2, bot - 3.4, 1.4, Math.PI, 0);
        c.lineTo(X0 + W / 2 + 1.4, bot);
        c.closePath();
        c.fill();
        c.fillRect(X0 + W / 2 - 0.7, top + 5, 1.4, 1.8);
      }
      if (o.st === 'rock') {
        // boulders on top of each other
        c.fillStyle = N ? '#1E2028' : '#55585F';
        c.fillRect(X0, top, W, bot - top);
        const R = tcvRng(Math.round(o.x0 * 7) + o.rows);
        for (const q of o.ci.map(k => M.cells[k])) {
          const x = Math.min(q.x0, q.x1),
            y = Y(q.y1),
            tone = R(),
            lit = c.createLinearGradient(x, y, x + TK.B * 0.5, y + TK.B);
          lit.addColorStop(0, N ? '#727889' : '#C6C8CE');
          lit.addColorStop(0.5, N ? '#4E5361' : '#9A9DA5');
          lit.addColorStop(1, N ? '#2E313A' : '#6A6D76');
          c.fillStyle = lit;
          c.beginPath();
          c.roundRect(x + 0.08, y + 0.08, TK.B - 0.16, TK.B - 0.16, [0.9, 0.6 + tone * 0.6, 0.8, 0.5 + tone * 0.5]);
          c.fill();
          c.fillStyle = `rgba(255,255,255,${N ? 0.16 : 0.38})`;
          c.beginPath();
          c.ellipse(x + 0.95, y + 0.55, 0.6, 0.2, -0.25, 0, 7);
          c.fill();
          c.strokeStyle = 'rgba(20,16,30,.28)';
          c.lineWidth = 0.18;
          c.beginPath();
          c.moveTo(x + 0.7 + tone, y + 0.9);
          c.lineTo(x + 1.1 + tone * 0.6, y + 1.5);
          c.lineTo(x + 0.8 + tone, y + 2);
          c.stroke();
        }
      }
      c.restore();
    }
  }
  // the barrel: a round tube with a lit upper side and a ring at the end
  function drawBarrel(c, x, y, bx, by, turn, [main, dark, light]) {
    const line = (width, col, x0, y0, x1, y1) => {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    };
    const ux = Math.cos(turn),
      uy = -Math.sin(turn),
      up = ux < 0 ? -1 : 1, // the side of the tube that looks at the sky
      nx = uy * 0.24 * up,
      ny = -ux * 0.24 * up;
    c.lineCap = 'round';
    line(1.3, 'rgba(24,12,34,.55)', x, y, bx, by);
    line(1.05, dark, x, y, bx, by);
    line(0.42, main, x + nx, y + ny, bx + nx, by + ny);
    c.lineCap = 'butt';
    line(1.55, dark, bx - ux * 0.75, by - uy * 0.75, bx + ux * 0.3, by + uy * 0.3);
    line(
      0.45,
      light,
      bx - ux * 0.75 + nx * 1.6,
      by - uy * 0.75 + ny * 1.6,
      bx + ux * 0.3 + nx * 1.6,
      by + uy * 0.3 + ny * 1.6,
    );
    c.lineCap = 'round';
  }
  // tracks, wheels, body and hatch
  function drawHull(c, [main, dark, light]) {
    const lit = (y0, y1, ...stops) => {
      const q = c.createLinearGradient(0, y0, 0, y1);
      stops.forEach(([at, col]) => q.addColorStop(at, col));
      return q;
    };
    // the track, with its treads
    c.fillStyle = lit(-1.5, 0.3, [0, '#4A4A58'], [0.4, '#2A2A34'], [1, '#15151C']);
    c.beginPath();
    c.roundRect(-3.6, -1.5, 7.2, 1.75, 0.87);
    c.fill();
    c.fillStyle = '#5A5A6A';
    for (let k = -3; k <= 3; k += 0.75) {
      c.fillRect(k - 0.14, -1.6, 0.28, 0.26);
      c.fillRect(k - 0.14, 0.08, 0.28, 0.24);
    }
    // wheels
    for (let k = -2; k <= 2; k++) {
      c.fillStyle = '#0F0F15';
      c.beginPath();
      c.arc(k * 1.28, -0.6, 0.58, 0, 7);
      c.fill();
      c.fillStyle = dark;
      c.beginPath();
      c.arc(k * 1.28, -0.6, 0.44, 0, 7);
      c.fill();
      c.fillStyle = light;
      c.beginPath();
      c.arc(k * 1.28 - 0.1, -0.7, 0.17, 0, 7);
      c.fill();
    }
    // the body
    c.fillStyle = lit(-2.8, -1.1, [0, light], [0.35, main], [1, dark]);
    c.beginPath();
    c.moveTo(-3.75, -1.15);
    c.quadraticCurveTo(-3.7, -1.75, -3.2, -1.95);
    c.lineTo(-2.5, -2.6);
    c.lineTo(2.5, -2.6);
    c.lineTo(3.2, -1.95);
    c.quadraticCurveTo(3.7, -1.75, 3.75, -1.15);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(24,12,34,.4)';
    c.lineWidth = 0.14;
    c.stroke();
    // a seam with rivets
    c.strokeStyle = 'rgba(24,12,34,.22)';
    c.beginPath();
    c.moveTo(-3.3, -1.72);
    c.lineTo(3.3, -1.72);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)';
    for (const k of [-2.6, -1.3, 0, 1.3, 2.6]) {
      c.beginPath();
      c.arc(k, -1.44, 0.11, 0, 7);
      c.fill();
    }
    // the hatch: a glossy dome
    const dome = c.createRadialGradient(-0.6, -3.5, 0.1, 0, -2.6, 2);
    dome.addColorStop(0, light);
    dome.addColorStop(0.45, main);
    dome.addColorStop(1, dark);
    c.fillStyle = dome;
    c.beginPath();
    c.arc(0, -2.5, 1.7, Math.PI, 0);
    c.fill();
    c.strokeStyle = 'rgba(24,12,34,.4)';
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath();
    c.ellipse(-0.72, -3.48, 0.42, 0.2, -0.6, 0, 7);
    c.fill();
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
