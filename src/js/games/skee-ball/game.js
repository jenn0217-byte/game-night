/* Skee Ball */

/*
 * You stand at the end of a long cork lane that climbs to the hump; nested rings sit higher toward
 * the 50, the 100 holes are in the top corners under the metal cage, lit rails chase, LED score on
 * the marquee, balls wait in the return trough. Swipe up to roll. v2 kept in tools/66_skee_v2.js.bak
 */
(() => {
  const designWidth = 540,
    N = 9,
    FONT = 'ui-rounded,"SF Pro Rounded",Nunito,system-ui,sans-serif';
  const skeeArt = {};
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  }
  function txt(ctx, t, x, y, sz, col, al, st) {
    ctx.font = `900 ${sz}px ${FONT}`;
    ctx.textAlign = al || 'center';
    ctx.textBaseline = 'middle';
    if (st) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = sz * 0.2;
      ctx.strokeStyle = st;
      ctx.strokeText(t, x, y);
    }
    ctx.fillStyle = col;
    ctx.fillText(t, x, y);
  }
  /* geometry for a phone of height VH (pixels at VW=540) */
  const SKEE_HOLES = [
    [253, 137, 100, 44, 38],
    [652, 137, 100, 44, 38],
    [457, 168, 100, 50, 32],
    [457, 245, 50, 56, 36],
    [457, 325, 40, 56, 36],
    [457, 410, 30, 56, 38],
    [457, 505, 20, 60, 40],
    [457, 598, 10, 62, 40],
  ];
  const laneSpan = 400,
    skeeScale = laneSpan / 913;
  function geo(VH) {
    const mT = 34,
      mH = Math.round(VH * 0.09),
      boardBottom = Math.round(VH * 0.5),
      sh = 705 * skeeScale,
      sy = boardBottom + 10 - sh,
      boardTop = sy + 40,
      lT = boardBottom + 6,
      lB = VH,
      cx = designWidth / 2,
      targetWidth = 163;
    const sx = cx - laneSpan / 2,
      P = (x, y) => [sx + x * skeeScale, sy + y * skeeScale];
    const top0 = boardTop + (boardBottom - boardTop) * 0.3,
      R = [
        [50, 0.17, 3],
        [40, 0.31, 2],
        [30, 0.45, 1],
        [20, 0.6, 0],
      ];
    return {
      VH,
      mT,
      mH,
      tT: boardTop,
      tB: boardBottom,
      lT,
      lB,
      cx,
      tw: targetWidth,
      sx,
      sy,
      sh,
      P,
      holes: SKEE_HOLES.map(([x, y, v, rx, ry]) => {
        const [X, Y] = P(x, y);
        return { x: X, y: Y, v, rx: rx * skeeScale, ry: ry * skeeScale };
      }),
      ring: [P(457, 388), 272 * skeeScale, 238 * skeeScale],
      inner: [P(457, 385), 185 * skeeScale, 105 * skeeScale],
      rings: R.map(([v, r, i]) => ({ v, r: targetWidth * r, x: cx, y: top0 + i * 7 + targetWidth * r * 0.8 })),
      cups: [
        [cx - targetWidth * 0.78, boardTop + (boardBottom - boardTop) * 0.14],
        [cx + targetWidth * 0.78, boardTop + (boardBottom - boardTop) * 0.14],
      ],
      cupR: targetWidth * 0.12,
      trough: {
        x: cx,
        y: boardBottom - (boardBottom - boardTop) * 0.045,
        w: targetWidth * 0.55,
        h: (boardBottom - boardTop) * 0.04,
      },
      L: v => {
        const y = lB - (lB - lT) * v,
          w = lerp(designWidth * 0.4, targetWidth * 0.82, Math.pow(v, 0.8));
        return { y, w };
      },
    };
  }
  const lerp = (a, b, p) => a + (b - a) * p;
  /* holes first; a ball that misses a hole drains down its ring: inside the inner ring 30, the outer band 20, the rest 10 */
  const isInEllipse = ([[cx, cy], rx, ry], x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  function score(G, x, y) {
    for (const hole of G.holes) if (((x - hole.x) / hole.rx) ** 2 + ((y - hole.y) / hole.ry) ** 2 < 1) return hole.v;
    if (isInEllipse(G.inner, x, y)) return 30;
    if (isInEllipse(G.ring, x, y)) return 20;
    return 10;
  }
  /* skee-holes-nov28 */
  const SKEE_STEP = 0.34;
  const SKEE_OPENINGS = [
    [42, 37],
    [42, 37],
    [45, 25],
    [41, 25],
    [37, 23],
    [37, 23],
    [45, 26],
    [50, 29],
  ];
  function skeeOpening(geometry, hole) {
    const i = geometry.holes.indexOf(hole),
      o = SKEE_OPENINGS[i < 0 ? 7 : i];
    return [o[0] * skeeScale, o[1] * skeeScale];
  }
  function nearestSkeeHole(geometry, x, y) {
    let hole = geometry.holes[0];
    for (const h of geometry.holes) if (Math.hypot(h.x - x, h.y - y) < Math.hypot(hole.x - x, hole.y - y)) hole = h;
    return hole;
  }
  /* a real hole: metal lip, lit back wall, dark well, the number sits low in the well */
  function skeeHole(ctx, geometry, hole) {
    const [rx, ry] = skeeOpening(geometry, hole),
      x = hole.x,
      y = hole.y,
      tube = (hole.v >= 30 && hole.v < 100) || (Math.abs(hole.x - geometry.cx) < 6 && hole.v === 100);
    /* lip: a thin metal ring */
    ctx.fillStyle = '#EDE8F6';
    ctx.beginPath();
    ctx.ellipse(x, y, rx + 2.6, ry + 2.6, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 7);
    ctx.clip();
    /* back wall: the far inside of the hole, lit from above */
    let gradient = ctx.createLinearGradient(0, y - ry, 0, y);
    gradient.addColorStop(0, tube ? '#5A5FB0' : '#55499A');
    gradient.addColorStop(1, '#2A2358');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - rx - 1, y - ry - 1, rx * 2 + 2, ry * 2 + 2);
    /* the well: dark floor further down */
    gradient = ctx.createRadialGradient(x, y + ry * 0.6, 1, x, y + ry * 0.5, rx);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(0.7, '#06031A');
    gradient.addColorStop(1, '#120C30');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y + ry * 0.5, rx * 0.94, ry * 0.86, 0, 0, 7);
    ctx.fill();
    /* rim shadow falling into the hole */
    ctx.strokeStyle = 'rgba(0,0,0,.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y + 1.2, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    /* number, low in the well */
    ctx.save();
    ctx.translate(x, y + ry * 0.36);
    ctx.scale(1, 0.84);
    txt(
      ctx,
      String(hole.v),
      0,
      0,
      Math.round(Math.min(ry * 1.4, rx * (hole.v >= 100 ? 0.8 : 1.08))),
      'rgba(255,255,255,.9)',
    );
    ctx.restore();
    ctx.restore();
    ctx.strokeStyle = 'rgba(60,50,90,.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, rx + 2.6, ry + 2.6, 0, 0, 7);
    ctx.stroke();
    /* front lip catches the light */
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0.18, Math.PI - 0.18);
    ctx.stroke();
  }
  function hole(ctx, x, y, rx, ry) {
    const gradient = ctx.createRadialGradient(x, y - ry * 0.5, 1, x, y, rx);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(1, '#16122A');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, y + 0.6, rx, ry, 0, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }
  function ball(ctx, x, y, r, rot, a) {
    const sp = window.SportScenery && SportScenery.skee1;
    if (sp && sp.ok) {
      ctx.save();
      ctx.globalAlpha = a == null ? 1 : a;
      ctx.translate(x, y);
      ctx.rotate(rot || 0);
      ctx.drawImage(sp.img, -r * 1.04, -r * 1.04, r * 2.08, r * 2.08);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha = a == null ? 1 : a;
    ctx.translate(x, y);
    const gradient = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.08, 0, 0, r);
    gradient.addColorStop(0, '#FFE2B8');
    gradient.addColorStop(0.4, '#D08A48');
    gradient.addColorStop(1, '#5E3315');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.clip();
    ctx.rotate(rot || 0);
    ctx.strokeStyle = 'rgba(90,45,15,.35)';
    ctx.lineWidth = r * 0.12;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.95, r * 0.35, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -r * 0.42, r * 0.22, r * 0.14, -0.6, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  function staticArt(ctx, geometry) {
    const { VH: viewHeight, cx, lT, lB } = geometry;
    arcadeRoom(ctx, geometry);
    /* our cabinet: dark side panels with a blue neon strip down the lane */
    for (const side of [-1, 1]) {
      const L0 = geometry.L(0),
        L1 = geometry.L(1);
      ctx.fillStyle = '#120A26';
      ctx.beginPath();
      ctx.moveTo(geometry.cx + side * L0.w, lB);
      ctx.lineTo(geometry.cx + side * L1.w, lT - 4);
      ctx.lineTo(geometry.cx + side * (L1.w + 16), lT - 4);
      ctx.lineTo(geometry.cx + side * (L0.w + 30), lB);
      ctx.fill();
      ctx.strokeStyle = '#3EC5FF';
      ctx.shadowColor = '#3EC5FF';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(geometry.cx + side * (L0.w + 22), lB);
      ctx.lineTo(geometry.cx + side * (L1.w + 11), lT);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    const sp = window.SportScenery && SportScenery.skee0;
    if (sp && sp.ok) {
      ctx.drawImage(sp.img, geometry.sx, geometry.sy, laneSpan, geometry.sh);
      for (const hole of geometry.holes) skeeHole(ctx, geometry, hole);
    } else {
      ctx.fillStyle = '#1A1530';
      roundRectPath(ctx, geometry.sx, geometry.sy, laneSpan, geometry.sh, 16);
      ctx.fill();
      for (const h of geometry.holes) {
        hole(ctx, h.x, h.y, h.rx, h.ry);
        txt(ctx, String(h.v), h.x, h.y, 14, '#fff');
      }
    }
    /* lane: cork, board seams, perspective dashes */
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const v = i / 40,
        { y, w } = geometry.L(v);
      pts.push([v, y, w]);
    }
    let gradient = ctx.createLinearGradient(0, lT, 0, lB);
    gradient.addColorStop(0, '#A9773F');
    gradient.addColorStop(0.3, '#C99556');
    gradient.addColorStop(1, '#E2B579');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    pts.forEach(([v, y, w], i) => (i ? ctx.lineTo(cx - w, y) : ctx.moveTo(cx - w, y)));
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(cx + pts[i][2], pts[i][1]);
    ctx.fill();
    for (let k = 1; k < 10; k++) {
      const u = -1 + k * 0.2;
      ctx.strokeStyle = k % 2 ? 'rgba(110,60,20,.22)' : 'rgba(255,235,200,.15)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      pts.forEach(([v, y, w], i) => (i ? ctx.lineTo(cx + w * u, y) : ctx.moveTo(cx + w * u, y)));
      ctx.stroke();
    }
    for (let i = 1; i < 40; i += 2) {
      const [v, y, w] = pts[i];
      ctx.fillStyle = `rgba(90,45,15,${0.05 + 0.05 * (1 - v)})`;
      ctx.fillRect(cx - w, y, w * 2, 1.2);
    }
    for (let i = 0; i < 8; i++) {
      const v = 0.08 + i * 0.1,
        { y } = geometry.L(v);
      ctx.fillStyle = 'rgba(255,240,210,.55)';
      ctx.beginPath();
      ctx.moveTo(cx, y - 6 * (1 - v * 0.6));
      ctx.lineTo(cx + 5 * (1 - v * 0.5), y);
      ctx.lineTo(cx - 5 * (1 - v * 0.5), y);
      ctx.fill();
    }
    /* hump at the top of the lane */
    {
      const v0 = 0.86,
        v1 = 1,
        A = geometry.L(v0),
        B = geometry.L(v1);
      const gradient = ctx.createLinearGradient(0, B.y, 0, A.y);
      gradient.addColorStop(0, '#FFE7B8');
      gradient.addColorStop(0.35, '#C68A4C');
      gradient.addColorStop(1, 'rgba(160,100,50,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(cx - A.w, A.y);
      ctx.lineTo(cx + A.w, A.y);
      ctx.lineTo(cx + B.w, B.y);
      ctx.lineTo(cx - B.w, B.y);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,235,.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - B.w, B.y);
      ctx.quadraticCurveTo(cx, B.y - 8, cx + B.w, B.y);
      ctx.stroke();
    }
    /* rails */
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#E8ECF4';
      ctx.lineWidth = 5;
      ctx.beginPath();
      pts.forEach(([v, y, w], i) => (i ? ctx.lineTo(cx + side * (w + 3), y) : ctx.moveTo(cx + side * (w + 3), y)));
      ctx.stroke();
      ctx.strokeStyle = '#8A93A8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    /* ball return trough */
    ctx.fillStyle = '#1A0D2B';
    roundRectPath(ctx, 40, viewHeight - 46, designWidth - 80, 40, 20);
    ctx.fill();
    ctx.strokeStyle = '#C7CCD8';
    ctx.lineWidth = 3;
    roundRectPath(ctx, 40, viewHeight - 46, designWidth - 80, 40, 20);
    ctx.stroke();
    /* marquee */
    const marqueeTop = geometry.mT,
      marqueeHeight = geometry.mH;
    gradient = ctx.createLinearGradient(0, marqueeTop, 0, marqueeTop + marqueeHeight);
    gradient.addColorStop(0, '#FF2E93');
    gradient.addColorStop(1, '#A0128E');
    ctx.fillStyle = gradient;
    roundRectPath(ctx, marbleLeft, marqueeTop, marbleRight - marbleLeft, marqueeHeight, 16);
    ctx.fill();
    ctx.strokeStyle = '#FFD60A';
    ctx.lineWidth = 4;
    roundRectPath(ctx, marbleLeft + 6, marqueeTop + 6, marbleRight - marbleLeft - 12, marqueeHeight - 12, 12);
    ctx.stroke();
    ctx.fillStyle = '#3A0636';
    ctx.fillRect(designWidth / 2 - 50, marqueeTop + marqueeHeight, 8, geometry.sy - marqueeTop - marqueeHeight + 6);
    ctx.fillRect(designWidth / 2 + 42, marqueeTop + marqueeHeight, 8, geometry.sy - marqueeTop - marqueeHeight + 6);
    txt(
      ctx,
      'SKEE-BALL',
      (marbleLeft + 62 + marbleRight - 136) / 2,
      marqueeTop + marqueeHeight / 2 + 2,
      Math.min(30, marqueeHeight * 0.32),
      '#fff',
      'center',
      '#5A0F55',
    );
    ctx.fillStyle = '#120012';
    roundRectPath(ctx, marbleRight - 136, marqueeTop + 14, 118, marqueeHeight - 28, 8);
    ctx.fill();
  }
  const marbleLeft = 88,
    marbleRight = designWidth - 88;
  /* the arcade around the lane: carpet, ceiling lights, neon wall signs, neighbour Skee-Ball lanes */
  function neon(ctx, t, x, y, sz, col, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.font = `900 ${sz}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.shadowColor = col;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = col;
    ctx.lineWidth = sz * 0.16;
    ctx.strokeText(t, 0, 0);
    ctx.shadowBlur = 6;
    ctx.lineWidth = sz * 0.06;
    ctx.strokeStyle = '#fff';
    ctx.strokeText(t, 0, 0);
    ctx.restore();
  }
  function arcadeRoom(ctx, geometry) {
    const { VH: viewHeight, cx } = geometry;
    let gradient;
    /* back wall */
    gradient = ctx.createLinearGradient(0, 0, 0, viewHeight * 0.55);
    gradient.addColorStop(0, '#1B0B38');
    gradient.addColorStop(1, '#0E0522');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, designWidth, viewHeight);
    ctx.strokeStyle = 'rgba(255,255,255,.035)';
    ctx.lineWidth = 1;
    for (let x = -viewHeight; x < designWidth; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + viewHeight * 0.55, viewHeight * 0.55);
      ctx.stroke();
    }
    /* arcade carpet on the floor */
    const fy = viewHeight * 0.52;
    ctx.fillStyle = '#0A0A2A';
    ctx.fillRect(0, fy, designWidth, viewHeight - fy);
    let sd = 7;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      cols = ['#FF2E93', '#3EC5FF', '#FFD60A', '#7CF29A', '#B26BFF'];
    for (let i = 0; i < 150; i++) {
      const x = rnd() * designWidth,
        y = fy + rnd() * (viewHeight - fy),
        k = 0.5 + (y - fy) / (viewHeight - fy),
        col = cols[i % 5],
        ty = i % 4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * 6.3);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4 * k;
      if (ty === 0) {
        ctx.beginPath();
        ctx.moveTo(0, -6 * k);
        ctx.lineTo(6 * k, 5 * k);
        ctx.lineTo(-6 * k, 5 * k);
        ctx.fill();
      } else if (ty === 1) {
        ctx.beginPath();
        ctx.arc(0, 0, 4 * k, 0, 7);
        ctx.stroke();
      } else if (ty === 2) {
        ctx.beginPath();
        ctx.moveTo(-8 * k, 0);
        ctx.quadraticCurveTo(-4 * k, -6 * k, 0, 0);
        ctx.quadraticCurveTo(4 * k, 6 * k, 8 * k, 0);
        ctx.stroke();
      } else {
        ctx.fillRect(-1.5 * k, -6 * k, 3 * k, 12 * k);
        ctx.fillRect(-6 * k, -1.5 * k, 12 * k, 3 * k);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    /* neighbour Skee-Ball lanes, dimmed, peeking in at both sides */
    const sp = window.SportScenery && SportScenery.skee0;
    for (const side of [-1, 1]) {
      const nx = cx + side * (laneSpan + 8),
        ny = geometry.sy + 18,
        L0 = geometry.L(0),
        L1 = geometry.L(1);
      ctx.fillStyle = '#4A3216';
      ctx.beginPath();
      ctx.moveTo(nx - L1.w * 0.95, geometry.lT + 18);
      ctx.lineTo(nx + L1.w * 0.95, geometry.lT + 18);
      ctx.lineTo(nx + L0.w * 1.1, viewHeight);
      ctx.lineTo(nx - L0.w * 1.1, viewHeight);
      ctx.fill();
      if (sp && sp.ok) {
        ctx.globalAlpha = 0.8;
        ctx.drawImage(sp.img, nx - laneSpan / 2, ny, laneSpan, geometry.sh);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = 'rgba(14,5,34,.18)';
      ctx.fillRect(side < 0 ? 0 : cx + laneSpan / 2, 0, cx - laneSpan / 2, viewHeight);
      /* their marquee edge */
      gradient = ctx.createLinearGradient(0, geometry.mT, 0, geometry.mT + geometry.mH);
      gradient.addColorStop(0, side < 0 ? '#2E8BFF' : '#12A150');
      gradient.addColorStop(1, side < 0 ? '#1A3F9E' : '#0B5E2F');
      ctx.fillStyle = gradient;
      roundRectPath(ctx, nx - laneSpan / 2 + 20, geometry.mT + 16, laneSpan - 40, geometry.mH - 6, 14);
      ctx.fill();
    }
    /* ceiling with spotlights */
    ctx.fillStyle = '#08030F';
    ctx.fillRect(0, 0, designWidth, 22);
    ctx.fillStyle = '#2A1A40';
    ctx.fillRect(0, 20, designWidth, 3);
    for (let i = 0; i < 5; i++) {
      const x = 30 + i * 120;
      ctx.fillStyle = '#CFC7E0';
      ctx.beginPath();
      ctx.ellipse(x, 20, 14, 4, 0, 0, 7);
      ctx.fill();
      const gradient = ctx.createLinearGradient(0, 22, 0, viewHeight * 0.5);
      gradient.addColorStop(0, 'rgba(255,240,210,.22)');
      gradient.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(x - 12, 22);
      ctx.lineTo(x + 12, 22);
      ctx.lineTo(x + 70, viewHeight * 0.5);
      ctx.lineTo(x - 70, viewHeight * 0.5);
      ctx.fill();
    }
    /* neon wall signs in the gaps beside the marquee */
    neon(ctx, 'PLAY', 44, geometry.mT + geometry.mH * 0.5, 22, '#3EC5FF', -0.12);
    neon(ctx, '★', 44, geometry.mT + geometry.mH * 0.5 + 30, 20, '#FFD60A');
    neon(ctx, 'WIN', designWidth - 44, geometry.mT + geometry.mH * 0.5, 24, '#FF2E93', 0.12);
    neon(ctx, '♥', designWidth - 44, geometry.mT + geometry.mH * 0.5 + 30, 20, '#FF7DB8');
    /* neon tube along the wall */
    ctx.strokeStyle = '#B26BFF';
    ctx.shadowColor = '#B26BFF';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, geometry.mT - 6);
    ctx.lineTo(designWidth, geometry.mT - 6);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  function planSkeeRoll(geometry, ball) {
    const E = (hole, x, y) => ((x - hole.x) / hole.rx) ** 2 + ((y - hole.y) / hole.ry) ** 2 < 1,
      inH = !ball.over && geometry.holes.some(hole => E(hole, ball.x1, ball.y1)),
      mid = v => geometry.holes.find(hole => hole.v === v && Math.abs(hole.x - geometry.cx) < 6),
      middleHole = mid(40),
      sd = ball.x1 < geometry.cx ? -1 : 1,
      inner = geometry.inner,
      ring = geometry.ring;
    let points = ball.over ? 10 : score(geometry, ball.x1, ball.y1),
      over40 = false;
    if (!inH && points === 30 && middleHole && ball.y1 < middleHole.y) {
      if (Math.abs(ball.x1 - middleHole.x) < middleHole.rx * 1.3) points = 40;
      else over40 = true;
    }
    const hs = geometry.holes.filter(hole => hole.v === points);
    let topHole = hs[0];
    for (const h of hs)
      if (Math.hypot(h.x - ball.x1, h.y - ball.y1) < Math.hypot(topHole.x - ball.x1, topHole.y - ball.y1)) topHole = h;
    if (!inH && !ball.over) ball.y1 = Math.min(ball.y1, topHole.y - 1);
    ball.pts = points;
    ball.hx = topHole.x;
    ball.hy = topHole.y;
    ball.hr = topHole.rx;
    const distance = Math.hypot(topHole.x - ball.x1, topHole.y - ball.y1);
    ball.dT = inH ? 0.06 : Math.max(0.22, Math.min(0.8, distance / 160));
    if (inH) {
      ball.qx = (ball.x1 + topHole.x) / 2;
      ball.qy = (ball.y1 + topHole.y) / 2;
    } else if (points === 10) {
      ball.qx = geometry.cx + sd * ring[1] * 1.2;
      ball.qy = Math.max(ball.y1, ring[0][1] + ring[2] * 0.55);
    } else if (points === 20) {
      ball.qx = geometry.cx + sd * inner[1] * 1.2;
      ball.qy = Math.max(ball.y1, inner[0][1] + inner[2] * 0.55);
    } else if (over40) {
      ball.qx = ball.x1 + sd * 12;
      ball.qy = middleHole.y + (topHole.y - middleHole.y) * 0.6;
    } else {
      ball.qx = ball.x1 + (topHole.x - ball.x1) * 0.2;
      ball.qy = ball.y1 + (topHole.y - ball.y1) * 0.8;
    }
  }
  arcDefine('skee', {
    title: 'Skee-Ball',
    blurb: 'Roll up the lane, hop the hump, sink it in the rings. 9 balls.',
    c1: '#B5179E',
    c2: '#560BAD',
    how: 'Pick your spot with the arrows, then hold and swipe up to roll. A medium swipe lands in the middle, a harder one goes higher up the rings. The two corner cups score 100.',
    rules: [
      'Highest total in 9 balls wins',
      'Pick your spot with the arrows, then hold and swipe up to roll. You get 3 turns of 3 balls.',
      'Rings score 10 on the outside up to 50 in the middle. The two small corner cups score 100.',
      'A medium swipe lands in the middle, a harder one goes higher. Too soft and it rolls back for 0.',
    ],
    icon: arcadeIcon(
      '#7B2CBF',
      '<circle cx="19" cy="15" r="9" fill="none" stroke="#FFD60A" stroke-width="1.6"/><circle cx="19" cy="15" r="5" fill="none" stroke="#FF7DB8" stroke-width="1.6"/><circle cx="19" cy="15" r="1.8" fill="#fff"/><circle cx="8" cy="7" r="2" fill="#FF3B30"/><circle cx="30" cy="7" r="2" fill="#FF3B30"/><circle cx="19" cy="31" r="3.4" fill="#C9A35A"/>',
    ),
    init(state) {
      state.n = 0;
      state.ball = null;
      state.ret = 0;
      state.tix = [];
      state.hist = [];
      const hud = document.getElementById('archud');
      if (hud) hud.style.visibility = 'hidden';
    },
    hud: state => `ball ${Math.min(9, state.n + 1)} of 9`,
    down(state, p) {
      if (!state.ball && state.ret <= 0 && !state.over) state.sw = [{ ...p, t: performance.now() }];
    },
    move(state, p) {
      if (state.sw) state.sw.push({ ...p, t: performance.now() });
    },
    up(state, p) {
      const w = state.sw;
      state.sw = null;
      if (!w || state.ball || w.length < 2 || !state.G) return;
      const a = w[Math.max(0, w.length - 6)],
        b = w[w.length - 1],
        dt = Math.max(16, b.t - a.t),
        pxH = state.G.VH / state.H,
        v = (((a.y - b.y) * pxH) / dt) * 16;
      if (v < 6) return;
      const pw = Math.max(0.1, Math.min(1.12, v / 46)),
        ang = Math.max(-0.95, Math.min(0.95, ((b.x - a.x) / Math.max(4, a.y - b.y)) * 1.4));
      state.ball = { ph: 'roll', t: 0, pw, ang, j: (state.rnd() - 0.5) * 0.06, u: 0, v: 0, rot: 0 };
      playEffect('whoosh', { vol: 0.45 });
    },
    step(state, dt) {
      state.ret = Math.max(0, state.ret - dt);
      state.tix.forEach(k => (k.t += dt));
      state.tix = state.tix.filter(k => k.t < 2.4);
      const ball = state.ball,
        geometry = state.G;
      if (!ball || !geometry) return;
      ball.t += dt;
      if (ball.ph === 'roll') {
        const T = 0.7 + 0.45 * (1 - Math.min(1, ball.pw)),
          reach = ball.pw < 0.28 ? 0.5 + ball.pw : 1;
        ball.k = Math.min(1, ball.t / T);
        ball.v = reach * (1 - Math.pow(1 - ball.k, 1.7));
        ball.u = ball.ang * ball.v;
        ball.rot += dt * 18 * (1 - ball.k * 0.5);
        if (ball.k >= 1) {
          if (ball.pw < 0.28) {
            ball.ph = 'back';
            ball.t = 0;
          } else {
            ball.ph = 'fly';
            ball.t = 0;
            const top = geometry.L(1);
            ball.x0 = geometry.cx + ball.u * top.w;
            ball.y0 = top.y;
            const h = (ball.pw - 0.28) / 0.78 + ball.j,
              hh = Math.max(0.02, Math.min(1.08, h));
            [ball.x1, ball.y1] = geometry.P(457 + (ball.ang * 0.92 + ball.j) * 260, 650 - hh * 540);
            ball.over = h > 1.04;
            planSkeeRoll(geometry, ball);
          }
        }
      } else if (ball.ph === 'back') {
        ball.v = Math.max(0, ball.v - dt * 1.2);
        ball.rot -= dt * 10;
        if (ball.v <= 0) this.land(state, 0, geometry.cx, geometry.L(0.1).y);
      } else if (ball.ph === 'fly') {
        if (ball.t >= 0.46) {
          ball.ph = 'bounce';
          ball.t = 0;
          playEffect('clunk');
        }
      } else if (ball.ph === 'bounce') {
        if (ball.t >= 0.2) {
          ball.ph = 'drain';
          ball.t = 0;
        }
      } else if (ball.ph === 'drain') {
        if (ball.t >= ball.dT) {
          ball.ph = 'drop';
          ball.t = 0;
          playEffect('thunk', { vol: 0.5, pitch: 1.2 });
        }
      } else if (ball.ph === 'drop') {
        if (ball.t >= SKEE_STEP) this.land(state, ball.pts, ball.hx, ball.hy);
      }
    },
    land(state, pts, x, y) {
      state.score += pts;
      state.hist.push(pts);
      arcPop(
        state,
        pts ? '+' + pts : '0',
        x / 5.4,
        (y / state.G.VH) * state.H - 6,
        pts >= 50 ? '#FF9CC8' : '#fff',
        pts >= 50,
      );
      if (pts >= 50) hitFeel(pts >= 100 ? 'win' : 'light');
      if (!pts) playEffect('thunk');
      if (pts >= 30) state.tix.push({ t: 0, n: pts >= 100 ? 6 : pts >= 50 ? 3 : 1 });
      state.ball = null;
      state.n++;
      state.ret = 0.5;
      if (state.n >= N) state.over = true;
    },
    draw(ctx, state, t) {
      const canvas = ctx.canvas,
        zoom = canvas.width / designWidth,
        viewHeight = canvas.height / zoom;
      t /= 1000;
      if (!state.G || state.G.VH !== viewHeight) state.G = geo(viewHeight);
      const geometry = state.G;
      const kk = canvas.width + 'x' + canvas.height + (window.pictureVersion || 0);
      if (!skeeArt.bg || skeeArt.key !== kk) {
        const o = document.createElement('canvas');
        o.width = canvas.width;
        o.height = canvas.height;
        const ctx = o.getContext('2d');
        ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
        staticArt(ctx, geometry);
        skeeArt.bg = o;
        skeeArt.key = kk;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(skeeArt.bg, 0, 0);
      ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
      /* chase lights on the rails */
      for (let i = 0; i < 24; i++) {
        const v = i / 24,
          { y, w } = geometry.L(v),
          on = (Math.floor(t * 8) + i) % 4 === 0;
        for (const side of [-1, 1]) {
          ctx.fillStyle = on ? (side < 0 ? '#FF5FB8' : '#5FD0FF') : 'rgba(255,255,255,.18)';
          if (on) {
            ctx.shadowColor = ctx.fillStyle;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(geometry.cx + side * (w + 12), y, 3.2 * (1 - v * 0.45), 0, 7);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      /* marquee bulbs + LED score */
      for (let i = 0; i < 18; i++) {
        const x = marbleLeft + 14 + i * ((marbleRight - marbleLeft - 28) / 17),
          on = (Math.floor(t * 6) + i) % 2;
        ctx.fillStyle = on ? '#FFF3A0' : '#B8860B';
        ctx.beginPath();
        ctx.arc(x, geometry.mT + 3, 3, 0, 7);
        ctx.arc(x, geometry.mT + geometry.mH - 3, 3, 0, 7);
        ctx.fill();
      }
      ctx.font = `900 ${Math.round(geometry.mH * 0.44)}px ui-monospace,Menlo,Consolas,monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const sx = marbleRight - 24,
        sy = geometry.mT + geometry.mH * 0.42;
      ctx.fillStyle = 'rgba(255,60,60,.12)';
      ctx.fillText('8888', sx, sy);
      ctx.shadowColor = '#FF3B30';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#FF4A4A';
      ctx.fillText(String(state.score).padStart(4, '0'), sx, sy);
      ctx.shadowBlur = 0;
      txt(
        ctx,
        `BALLS ${Math.max(0, N - state.n - (state.ball ? 1 : 0))}`,
        sx - 48,
        geometry.mT + geometry.mH * 0.8,
        12,
        '#FFB3B3',
      );
      /* balls waiting in the return */
      const left = Math.max(0, N - state.n - 1);
      for (let i = 0; i < Math.min(8, left); i++) ball(ctx, designWidth - 78 - i * 36, viewHeight - 26, 15, i);
      // tickets
      for (const k of state.tix) {
        const L = Math.min(70, k.t * 70);
        for (let i = 0; i < k.n; i++) {
          ctx.fillStyle = i % 2 ? '#FFB703' : '#FF8FAB';
          ctx.fillRect(designWidth - 30 + ((i % 3) - 1) * 7, geometry.tB + 20, 6, L * (1 - i * 0.08));
        }
      }
      const ballNow = state.ball;
      if (!ballNow) {
        if (!state.over) {
          if (state.ret > 0) {
            const k = state.ret / 0.5;
            ball(ctx, geometry.cx + k * 170, viewHeight - 58 + k * 30, 34, k * 6);
          } else {
            const bob = Math.sin(t * 3) * 2;
            ctx.fillStyle = 'rgba(0,0,0,.3)';
            ctx.beginPath();
            ctx.ellipse(geometry.cx, viewHeight - 50, 30, 8, 0, 0, 7);
            ctx.fill();
            ball(ctx, geometry.cx, viewHeight - 82 + bob, 34, 0);
            if (!state.n)
              txt(ctx, 'Swipe up to roll', geometry.cx, geometry.L(0.35).y, 24, '#fff', 'center', '#3A1A00');
          }
        }
      } else if (ballNow.ph === 'roll' || ballNow.ph === 'back') {
        const v = ballNow.v || 0,
          L = geometry.L(v),
          x = geometry.cx + ballNow.u * L.w,
          s = lerp(1, 0.32, Math.pow(v, 0.8)),
          r = 34 * s;
        ctx.fillStyle = 'rgba(60,30,10,.3)';
        ctx.beginPath();
        ctx.ellipse(x, L.y - 2, r * 1.05, r * 0.3, 0, 0, 7);
        ctx.fill();
        ball(ctx, x, lerp(viewHeight - 82, L.y - r, Math.min(1, v * 8)), r, ballNow.rot);
      } else if (ballNow.ph === 'fly') {
        const k = Math.min(1, ballNow.t / 0.46),
          x = lerp(ballNow.x0, ballNow.x1, k),
          gy = lerp(ballNow.y0, ballNow.y1, k),
          up = 4 * k * (1 - k) * (46 + Math.abs(ballNow.y0 - ballNow.y1) * 0.22),
          y = gy - up,
          r = lerp(12, 13, k) + up * 0.03;
        ctx.fillStyle = 'rgba(0,0,0,' + (0.35 - up * 0.002) + ')';
        ctx.beginPath();
        ctx.ellipse(x, gy + 6, r * (1 - up * 0.003), r * 0.35, 0, 0, 7);
        ctx.fill();
        ball(ctx, x, y - r * 0.5, r, ballNow.t * 20);
      } else if (ballNow.ph === 'bounce') {
        const k = Math.min(1, ballNow.t / 0.2),
          hop = 4 * k * (1 - k) * 9;
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.beginPath();
        ctx.ellipse(ballNow.x1, ballNow.y1 + 6, 13, 4.5, 0, 0, 7);
        ctx.fill();
        ball(ctx, ballNow.x1, ballNow.y1 - 6.5 - hop, 13, 9.2 + ballNow.t * 8);
      } else if (ballNow.ph === 'drain') {
        const k0 = Math.min(1, ballNow.t / ballNow.dT),
          k = k0 * k0 * (0.6 + 0.4 * k0),
          a = 1 - k,
          x = a * a * ballNow.x1 + 2 * a * k * ballNow.qx + k * k * ballNow.hx,
          y = a * a * ballNow.y1 + 2 * a * k * ballNow.qy + k * k * ballNow.hy;
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.beginPath();
        ctx.ellipse(x, y + 6, 13, 4.5, 0, 0, 7);
        ctx.fill();
        ball(ctx, x, y - 6.5, 13, 10.8 + k * 9);
      } else if (ballNow.ph === 'drop') {
        const T = SKEE_STEP,
          k = Math.min(1, ballNow.t / T),
          h = nearestSkeeHole(geometry, ballNow.hx, ballNow.hy),
          [orx, ory] = skeeOpening(geometry, h),
          e = k * k * (1.6 - 0.6 * k),
          r = 13 * (1 - e * 0.3),
          wob = Math.sin(k * Math.PI * 3) * (1 - k) * Math.min(2.2, orx * 0.12),
          cy = ballNow.hy - 6.5 + e * (ory + r * 1.25);
        /* ball shows above the back rim and inside the opening; the front lip hides it as it sinks */
        ctx.save();
        ctx.beginPath();
        ctx.rect(h.x - orx - 30, h.y - 80, (orx + 30) * 2, 80);
        ctx.ellipse(h.x, h.y, orx, ory, 0, 0, 7);
        ctx.clip();
        ctx.fillStyle = 'rgba(0,0,0,' + 0.45 * (1 - e) + ')';
        ctx.beginPath();
        ctx.ellipse(ballNow.hx + wob, ballNow.hy + ory * 0.25, r * 0.95, r * 0.35, 0, 0, 7);
        ctx.fill();
        ball(ctx, ballNow.hx + wob, cy, r, 12 + k * 4);
        ctx.fillStyle = 'rgba(5,3,14,' + Math.min(0.92, e * 1.05) + ')';
        ctx.beginPath();
        ctx.arc(ballNow.hx + wob, cy, r + 0.5, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, orx, ory, 0, 0.18, Math.PI - 0.18);
        ctx.stroke();
        state.hf = { x: h.x, y: h.y, rx: orx, ry: ory, t0: t, v: h.v };
      }
      if (state.hf && !(ballNow && ballNow.ph === 'drop')) {
        const f = state.hf,
          a = (t - f.t0) / 0.45;
        if (a >= 1 || a < 0) state.hf = null;
        else {
          const gold = f.v >= 50,
            col = gold ? '255,214,10' : '255,255,255';
          ctx.strokeStyle = 'rgba(' + col + ',' + (1 - a) + ')';
          ctx.lineWidth = 3 * (1 - a) + 1;
          if (gold) {
            ctx.shadowColor = '#FFD60A';
            ctx.shadowBlur = 12;
          }
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, f.rx + 3 + a * 9, f.ry + 3 + a * 7, 0, 0, 7);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }
      if (state.sw && state.sw.length > 1) {
        const sc = viewHeight / state.H;
        ctx.strokeStyle = 'rgba(255,255,255,.6)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        state.sw.forEach((q, i) => (i ? ctx.lineTo(q.x * 5.4, q.y * sc) : ctx.moveTo(q.x * 5.4, q.y * sc)));
        ctx.stroke();
      }
      const hud = document.getElementById('archud');
      if (hud && hud.style.visibility !== 'hidden') hud.style.visibility = 'hidden';
      const k0 = canvas.width / 100;
      ctx.setTransform(k0, 0, 0, k0, 0, 0);
    },
  });
})();

(() => {
  const D = {
    skee0: ['gi/146ac0ab24e564.webp?v=1', 640, 494],
    skee1: ['gi/a559cb2594623c.webp?v=1', 96, 95],
    corn0: ['gi/57afa1f9bcf027.webp?v=1', 420, 270],
    corn1: ['gi/bd34ac850d56e6.webp?v=1', 120, 102],
    corn2: ['gi/6478b01b4d7064.webp?v=1', 120, 73],
    corn3: ['gi/ffcbe1b07802db.webp?v=1', 120, 114],
    corn4: ['gi/93509725d2eb05.webp?v=1', 120, 124],
    kart0: ['gi/a8ea1d8fd1da7f.webp?v=1', 240, 186],
    kart1: ['gi/4bddb9cc1006d4.webp?v=1', 240, 208],
    kart2: ['gi/c0af7ae5f1202a.webp?v=1', 240, 207],
    keeper0: ['gi/9293225158e74b.webp?v=1', 240, 276],
    keeper1: ['gi/32a440d657704d.webp?v=1', 300, 164],
    keeper2: ['gi/c3aaf119f5603b.webp?v=1', 300, 177],
    keeper3: ['gi/6d7a0d9b821c29.webp?v=1', 96, 96],
    paint0: ['gi/12763e9cbef13d.webp?v=1', 128, 136],
    paint1: ['gi/f3304787fd280e.webp?v=1', 128, 136],
    paint2: ['gi/71855888bc8c0c.webp?v=1', 128, 136],
    paint3: ['gi/00a73233180c5e.webp?v=1', 160, 145],
    paint4: ['gi/de16d8d86aae54.webp?v=1', 160, 97],
    paint5: ['gi/c7cfd9bb79187c.webp?v=1', 56, 77],
    props0: ['gi/a3d563fa3d22df.webp?v=1', 256, 284],
    props1: ['gi/70ac4606f229bd.webp?v=1', 256, 256],
    props2: ['gi/c0a09ae8b17af8.webp?v=1', 128, 150],
    props3: ['gi/2f70b71ac4d250.webp?v=1', 128, 180],
    props4: ['gi/c5d89f57ef8d9b.webp?v=1', 128, 134],
    props5: ['gi/112de80d87af25.webp?v=1', 128, 132],
    props6: ['gi/eabb845089f2e0.webp?v=1', 128, 111],
    props7: ['gi/3b7efbfbb0ef5d.webp?v=1', 128, 128],
  };
  const S = (window.SportScenery = {});
  for (const k in D) {
    const [u, w, h] = D[k],
      image = new Image(),
      o = { img: image, w, h, ok: false };
    image.onload = () => {
      o.ok = true;
      window.pictureVersion = (window.pictureVersion || 0) + 1;
    };
    image.src = u;
    S[k] = o;
  }
  /* tinted copy of a white sprite, cached per colour */
  window.tintedSprite = function (k, col) {
    const o = S[k];
    if (!o || !o.ok) return null;
    o.t = o.t || {};
    if (o.t[col]) return o.t[col];
    const canvas = document.createElement('canvas');
    canvas.width = o.w;
    canvas.height = o.h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(o.img, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, o.w, o.h);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(o.img, 0, 0);
    return (o.t[col] = canvas);
  };
})();
