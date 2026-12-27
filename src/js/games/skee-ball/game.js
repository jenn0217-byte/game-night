/* Skee Ball */
arcDefine('skee', {
  title: 'Skee-Ball',
  blurb: 'Roll up the ramp into the rings. 9 balls.',
  c1: '#B5179E',
  c2: '#560BAD',
  rings(S) {
    const cx = 50,
      cy = S.H * 0.3;
    return {
      cx,
      cy,
      rs: [
        [5, 50],
        [10, 40],
        [15, 30],
        [20, 20],
        [26, 10],
      ],
      cups: [
        [16, S.H * 0.12],
        [84, S.H * 0.12],
      ],
    };
  },
});

/*
 * You stand at the end of a long cork lane that climbs to the hump; nested rings sit higher toward
 * the 50, the 100 holes are in the top corners under the metal cage, lit rails chase, LED score on
 * the marquee, balls wait in the return trough. Swipe up to roll. v2 kept in tools/66_skee_v2.js.bak
 */
(() => {
  const VW = 540,
    N = 9,
    FONT = 'ui-rounded,"SF Pro Rounded",Nunito,system-ui,sans-serif';
  const SK = {};
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  }
  function txt(c, t, x, y, sz, col, al, st) {
    c.font = `900 ${sz}px ${FONT}`;
    c.textAlign = al || 'center';
    c.textBaseline = 'middle';
    if (st) {
      c.lineJoin = 'round';
      c.lineWidth = sz * 0.2;
      c.strokeStyle = st;
      c.strokeText(t, x, y);
    }
    c.fillStyle = col;
    c.fillText(t, x, y);
  }
  /* geometry for a phone of height VH (pixels at VW=540) */
  const SKH = [
    [253, 137, 100, 44, 38],
    [652, 137, 100, 44, 38],
    [457, 168, 100, 50, 32],
    [457, 245, 50, 56, 36],
    [457, 325, 40, 56, 36],
    [457, 410, 30, 56, 38],
    [457, 505, 20, 60, 40],
    [457, 598, 10, 62, 40],
  ];
  const SW = 400,
    SKK = SW / 913;
  function geo(VH) {
    const mT = 34,
      mH = Math.round(VH * 0.09),
      tB = Math.round(VH * 0.5),
      sh = 705 * SKK,
      sy = tB + 10 - sh,
      tT = sy + 40,
      lT = tB + 6,
      lB = VH,
      cx = VW / 2,
      tw = 163;
    const sx = cx - SW / 2,
      P = (x, y) => [sx + x * SKK, sy + y * SKK];
    const top0 = tT + (tB - tT) * 0.3,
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
      tT,
      tB,
      lT,
      lB,
      cx,
      tw,
      sx,
      sy,
      sh,
      P,
      holes: SKH.map(([x, y, v, rx, ry]) => {
        const [X, Y] = P(x, y);
        return { x: X, y: Y, v, rx: rx * SKK, ry: ry * SKK };
      }),
      ring: [P(457, 388), 272 * SKK, 238 * SKK],
      inner: [P(457, 385), 185 * SKK, 105 * SKK],
      rings: R.map(([v, r, i]) => ({ v, r: tw * r, x: cx, y: top0 + i * 7 + tw * r * 0.8 })),
      cups: [
        [cx - tw * 0.78, tT + (tB - tT) * 0.14],
        [cx + tw * 0.78, tT + (tB - tT) * 0.14],
      ],
      cupR: tw * 0.12,
      trough: { x: cx, y: tB - (tB - tT) * 0.045, w: tw * 0.55, h: (tB - tT) * 0.04 },
      L: v => {
        const y = lB - (lB - lT) * v,
          w = lerp(VW * 0.4, tw * 0.82, Math.pow(v, 0.8));
        return { y, w };
      },
    };
  }
  const lerp = (a, b, p) => a + (b - a) * p;
  /* holes first; a ball that misses a hole drains down its ring: inside the inner ring 30, the outer band 20, the rest 10 */
  const inE = ([[cx, cy], rx, ry], x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  function score(G, x, y) {
    for (const h of G.holes) if (((x - h.x) / h.rx) ** 2 + ((y - h.y) / h.ry) ** 2 < 1) return h.v;
    if (inE(G.inner, x, y)) return 30;
    if (inE(G.ring, x, y)) return 20;
    return 10;
  }
  /* skee-holes-nov28 */
  const SKDT = 0.34;
  const SKO = [
    [42, 37],
    [42, 37],
    [45, 25],
    [41, 25],
    [37, 23],
    [37, 23],
    [45, 26],
    [50, 29],
  ];
  function skOp(G, h) {
    const i = G.holes.indexOf(h),
      o = SKO[i < 0 ? 7 : i];
    return [o[0] * SKK, o[1] * SKK];
  }
  function skNear(G, x, y) {
    let H = G.holes[0];
    for (const h of G.holes) if (Math.hypot(h.x - x, h.y - y) < Math.hypot(H.x - x, H.y - y)) H = h;
    return H;
  }
  /* a real hole: metal lip, lit back wall, dark well, the number sits low in the well */
  function skHole(c, G, h) {
    const [rx, ry] = skOp(G, h),
      x = h.x,
      y = h.y,
      tube = (h.v >= 30 && h.v < 100) || (Math.abs(h.x - G.cx) < 6 && h.v === 100);
    /* lip: a thin metal ring */
    c.fillStyle = '#EDE8F6';
    c.beginPath();
    c.ellipse(x, y, rx + 2.6, ry + 2.6, 0, 0, 7);
    c.fill();
    c.save();
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.clip();
    /* back wall: the far inside of the hole, lit from above */
    let g = c.createLinearGradient(0, y - ry, 0, y);
    g.addColorStop(0, tube ? '#5A5FB0' : '#55499A');
    g.addColorStop(1, '#2A2358');
    c.fillStyle = g;
    c.fillRect(x - rx - 1, y - ry - 1, rx * 2 + 2, ry * 2 + 2);
    /* the well: dark floor further down */
    g = c.createRadialGradient(x, y + ry * 0.6, 1, x, y + ry * 0.5, rx);
    g.addColorStop(0, '#000');
    g.addColorStop(0.7, '#06031A');
    g.addColorStop(1, '#120C30');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y + ry * 0.5, rx * 0.94, ry * 0.86, 0, 0, 7);
    c.fill();
    /* rim shadow falling into the hole */
    c.strokeStyle = 'rgba(0,0,0,.5)';
    c.lineWidth = 2.4;
    c.beginPath();
    c.ellipse(x, y + 1.2, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95);
    c.stroke();
    /* number, low in the well */
    c.save();
    c.translate(x, y + ry * 0.36);
    c.scale(1, 0.84);
    txt(c, String(h.v), 0, 0, Math.round(Math.min(ry * 1.4, rx * (h.v >= 100 ? 0.8 : 1.08))), 'rgba(255,255,255,.9)');
    c.restore();
    c.restore();
    c.strokeStyle = 'rgba(60,50,90,.6)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(x, y, rx + 2.6, ry + 2.6, 0, 0, 7);
    c.stroke();
    /* front lip catches the light */
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0.18, Math.PI - 0.18);
    c.stroke();
  }
  function hole(c, x, y, rx, ry) {
    const g = c.createRadialGradient(x, y - ry * 0.5, 1, x, y, rx);
    g.addColorStop(0, '#000');
    g.addColorStop(1, '#16122A');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(x, y + 0.6, rx, ry, 0, 0.25, Math.PI - 0.25);
    c.stroke();
  }
  function ball(c, x, y, r, rot, a) {
    const sp = window.GNSP && GNSP.skee1;
    if (sp && sp.ok) {
      c.save();
      c.globalAlpha = a == null ? 1 : a;
      c.translate(x, y);
      c.rotate(rot || 0);
      c.drawImage(sp.img, -r * 1.04, -r * 1.04, r * 2.08, r * 2.08);
      c.restore();
      return;
    }
    c.save();
    c.globalAlpha = a == null ? 1 : a;
    c.translate(x, y);
    const g = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.08, 0, 0, r);
    g.addColorStop(0, '#FFE2B8');
    g.addColorStop(0.4, '#D08A48');
    g.addColorStop(1, '#5E3315');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.clip();
    c.rotate(rot || 0);
    c.strokeStyle = 'rgba(90,45,15,.35)';
    c.lineWidth = r * 0.12;
    c.beginPath();
    c.ellipse(0, 0, r * 0.95, r * 0.35, 0, 0, 7);
    c.stroke();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath();
    c.ellipse(-r * 0.35, -r * 0.42, r * 0.22, r * 0.14, -0.6, 0, 7);
    c.fill();
    c.restore();
  }
  function staticArt(c, G) {
    const { VH, cx, tT, tB, lT, lB, tw } = G;
    arcadeRoom(c, G);
    /* our cabinet: dark side panels with a blue neon strip down the lane */
    for (const sd of [-1, 1]) {
      const L0 = G.L(0),
        L1 = G.L(1);
      c.fillStyle = '#120A26';
      c.beginPath();
      c.moveTo(G.cx + sd * L0.w, lB);
      c.lineTo(G.cx + sd * L1.w, lT - 4);
      c.lineTo(G.cx + sd * (L1.w + 16), lT - 4);
      c.lineTo(G.cx + sd * (L0.w + 30), lB);
      c.fill();
      c.strokeStyle = '#3EC5FF';
      c.shadowColor = '#3EC5FF';
      c.shadowBlur = 12;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(G.cx + sd * (L0.w + 22), lB);
      c.lineTo(G.cx + sd * (L1.w + 11), lT);
      c.stroke();
      c.shadowBlur = 0;
    }
    const sp = window.GNSP && GNSP.skee0;
    if (sp && sp.ok) {
      c.drawImage(sp.img, G.sx, G.sy, SW, G.sh);
      for (const h of G.holes) skHole(c, G, h);
    } else {
      c.fillStyle = '#1A1530';
      rr(c, G.sx, G.sy, SW, G.sh, 16);
      c.fill();
      for (const h of G.holes) {
        hole(c, h.x, h.y, h.rx, h.ry);
        txt(c, String(h.v), h.x, h.y, 14, '#fff');
      }
    }
    /* lane: cork, board seams, perspective dashes */
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const v = i / 40,
        { y, w } = G.L(v);
      pts.push([v, y, w]);
    }
    let g = c.createLinearGradient(0, lT, 0, lB);
    g.addColorStop(0, '#A9773F');
    g.addColorStop(0.3, '#C99556');
    g.addColorStop(1, '#E2B579');
    c.fillStyle = g;
    c.beginPath();
    pts.forEach(([v, y, w], i) => (i ? c.lineTo(cx - w, y) : c.moveTo(cx - w, y)));
    for (let i = pts.length - 1; i >= 0; i--) c.lineTo(cx + pts[i][2], pts[i][1]);
    c.fill();
    for (let k = 1; k < 10; k++) {
      const u = -1 + k * 0.2;
      c.strokeStyle = k % 2 ? 'rgba(110,60,20,.22)' : 'rgba(255,235,200,.15)';
      c.lineWidth = 1.2;
      c.beginPath();
      pts.forEach(([v, y, w], i) => (i ? c.lineTo(cx + w * u, y) : c.moveTo(cx + w * u, y)));
      c.stroke();
    }
    for (let i = 1; i < 40; i += 2) {
      const [v, y, w] = pts[i];
      c.fillStyle = `rgba(90,45,15,${0.05 + 0.05 * (1 - v)})`;
      c.fillRect(cx - w, y, w * 2, 1.2);
    }
    for (let i = 0; i < 8; i++) {
      const v = 0.08 + i * 0.1,
        { y, w } = G.L(v);
      c.fillStyle = 'rgba(255,240,210,.55)';
      c.beginPath();
      c.moveTo(cx, y - 6 * (1 - v * 0.6));
      c.lineTo(cx + 5 * (1 - v * 0.5), y);
      c.lineTo(cx - 5 * (1 - v * 0.5), y);
      c.fill();
    }
    /* hump at the top of the lane */
    {
      const v0 = 0.86,
        v1 = 1,
        A = G.L(v0),
        B = G.L(v1);
      const g = c.createLinearGradient(0, B.y, 0, A.y);
      g.addColorStop(0, '#FFE7B8');
      g.addColorStop(0.35, '#C68A4C');
      g.addColorStop(1, 'rgba(160,100,50,0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(cx - A.w, A.y);
      c.lineTo(cx + A.w, A.y);
      c.lineTo(cx + B.w, B.y);
      c.lineTo(cx - B.w, B.y);
      c.fill();
      c.strokeStyle = 'rgba(255,250,235,.85)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(cx - B.w, B.y);
      c.quadraticCurveTo(cx, B.y - 8, cx + B.w, B.y);
      c.stroke();
    }
    /* rails */
    for (const sd of [-1, 1]) {
      c.strokeStyle = '#E8ECF4';
      c.lineWidth = 5;
      c.beginPath();
      pts.forEach(([v, y, w], i) => (i ? c.lineTo(cx + sd * (w + 3), y) : c.moveTo(cx + sd * (w + 3), y)));
      c.stroke();
      c.strokeStyle = '#8A93A8';
      c.lineWidth = 2;
      c.stroke();
    }
    /* ball return trough */
    c.fillStyle = '#1A0D2B';
    rr(c, 40, VH - 46, VW - 80, 40, 20);
    c.fill();
    c.strokeStyle = '#C7CCD8';
    c.lineWidth = 3;
    rr(c, 40, VH - 46, VW - 80, 40, 20);
    c.stroke();
    /* marquee */
    const mT = G.mT,
      mH = G.mH;
    g = c.createLinearGradient(0, mT, 0, mT + mH);
    g.addColorStop(0, '#FF2E93');
    g.addColorStop(1, '#A0128E');
    c.fillStyle = g;
    rr(c, MX0, mT, MX1 - MX0, mH, 16);
    c.fill();
    c.strokeStyle = '#FFD60A';
    c.lineWidth = 4;
    rr(c, MX0 + 6, mT + 6, MX1 - MX0 - 12, mH - 12, 12);
    c.stroke();
    c.fillStyle = '#3A0636';
    c.fillRect(VW / 2 - 50, mT + mH, 8, G.sy - mT - mH + 6);
    c.fillRect(VW / 2 + 42, mT + mH, 8, G.sy - mT - mH + 6);
    txt(
      c,
      'SKEE-BALL',
      (MX0 + 62 + MX1 - 136) / 2,
      mT + mH / 2 + 2,
      Math.min(30, mH * 0.32),
      '#fff',
      'center',
      '#5A0F55',
    );
    c.fillStyle = '#120012';
    rr(c, MX1 - 136, mT + 14, 118, mH - 28, 8);
    c.fill();
  }
  const MX0 = 88,
    MX1 = VW - 88;
  /* the arcade around the lane: carpet, ceiling lights, neon wall signs, neighbour Skee-Ball lanes */
  function neon(c, t, x, y, sz, col, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    c.font = `900 ${sz}px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.shadowColor = col;
    c.shadowBlur = 18;
    c.strokeStyle = col;
    c.lineWidth = sz * 0.16;
    c.strokeText(t, 0, 0);
    c.shadowBlur = 6;
    c.lineWidth = sz * 0.06;
    c.strokeStyle = '#fff';
    c.strokeText(t, 0, 0);
    c.restore();
  }
  function arcadeRoom(c, G) {
    const { VH, cx } = G;
    let g;
    /* back wall */
    g = c.createLinearGradient(0, 0, 0, VH * 0.55);
    g.addColorStop(0, '#1B0B38');
    g.addColorStop(1, '#0E0522');
    c.fillStyle = g;
    c.fillRect(0, 0, VW, VH);
    c.strokeStyle = 'rgba(255,255,255,.035)';
    c.lineWidth = 1;
    for (let x = -VH; x < VW; x += 26) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + VH * 0.55, VH * 0.55);
      c.stroke();
    }
    /* arcade carpet on the floor */
    const fy = VH * 0.52;
    c.fillStyle = '#0A0A2A';
    c.fillRect(0, fy, VW, VH - fy);
    let sd = 7;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      cols = ['#FF2E93', '#3EC5FF', '#FFD60A', '#7CF29A', '#B26BFF'];
    for (let i = 0; i < 150; i++) {
      const x = rnd() * VW,
        y = fy + rnd() * (VH - fy),
        k = 0.5 + (y - fy) / (VH - fy),
        col = cols[i % 5],
        ty = i % 4;
      c.save();
      c.translate(x, y);
      c.rotate(rnd() * 6.3);
      c.globalAlpha = 0.75;
      c.fillStyle = col;
      c.strokeStyle = col;
      c.lineWidth = 2.4 * k;
      if (ty === 0) {
        c.beginPath();
        c.moveTo(0, -6 * k);
        c.lineTo(6 * k, 5 * k);
        c.lineTo(-6 * k, 5 * k);
        c.fill();
      } else if (ty === 1) {
        c.beginPath();
        c.arc(0, 0, 4 * k, 0, 7);
        c.stroke();
      } else if (ty === 2) {
        c.beginPath();
        c.moveTo(-8 * k, 0);
        c.quadraticCurveTo(-4 * k, -6 * k, 0, 0);
        c.quadraticCurveTo(4 * k, 6 * k, 8 * k, 0);
        c.stroke();
      } else {
        c.fillRect(-1.5 * k, -6 * k, 3 * k, 12 * k);
        c.fillRect(-6 * k, -1.5 * k, 12 * k, 3 * k);
      }
      c.restore();
    }
    c.globalAlpha = 1;
    /* neighbour Skee-Ball lanes, dimmed, peeking in at both sides */
    const sp = window.GNSP && GNSP.skee0;
    for (const s of [-1, 1]) {
      const nx = cx + s * (SW + 8),
        ny = G.sy + 18,
        L0 = G.L(0),
        L1 = G.L(1);
      c.fillStyle = '#4A3216';
      c.beginPath();
      c.moveTo(nx - L1.w * 0.95, G.lT + 18);
      c.lineTo(nx + L1.w * 0.95, G.lT + 18);
      c.lineTo(nx + L0.w * 1.1, VH);
      c.lineTo(nx - L0.w * 1.1, VH);
      c.fill();
      if (sp && sp.ok) {
        c.globalAlpha = 0.8;
        c.drawImage(sp.img, nx - SW / 2, ny, SW, G.sh);
        c.globalAlpha = 1;
      }
      c.fillStyle = 'rgba(14,5,34,.18)';
      c.fillRect(s < 0 ? 0 : cx + SW / 2, 0, cx - SW / 2, VH);
      /* their marquee edge */
      g = c.createLinearGradient(0, G.mT, 0, G.mT + G.mH);
      g.addColorStop(0, s < 0 ? '#2E8BFF' : '#12A150');
      g.addColorStop(1, s < 0 ? '#1A3F9E' : '#0B5E2F');
      c.fillStyle = g;
      rr(c, nx - SW / 2 + 20, G.mT + 16, SW - 40, G.mH - 6, 14);
      c.fill();
    }
    /* ceiling with spotlights */
    c.fillStyle = '#08030F';
    c.fillRect(0, 0, VW, 22);
    c.fillStyle = '#2A1A40';
    c.fillRect(0, 20, VW, 3);
    for (let i = 0; i < 5; i++) {
      const x = 30 + i * 120;
      c.fillStyle = '#CFC7E0';
      c.beginPath();
      c.ellipse(x, 20, 14, 4, 0, 0, 7);
      c.fill();
      const lg = c.createLinearGradient(0, 22, 0, VH * 0.5);
      lg.addColorStop(0, 'rgba(255,240,210,.22)');
      lg.addColorStop(1, 'rgba(255,240,210,0)');
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(x - 12, 22);
      c.lineTo(x + 12, 22);
      c.lineTo(x + 70, VH * 0.5);
      c.lineTo(x - 70, VH * 0.5);
      c.fill();
    }
    /* neon wall signs in the gaps beside the marquee */
    neon(c, 'PLAY', 44, G.mT + G.mH * 0.5, 22, '#3EC5FF', -0.12);
    neon(c, '★', 44, G.mT + G.mH * 0.5 + 30, 20, '#FFD60A');
    neon(c, 'WIN', VW - 44, G.mT + G.mH * 0.5, 24, '#FF2E93', 0.12);
    neon(c, '♥', VW - 44, G.mT + G.mH * 0.5 + 30, 20, '#FF7DB8');
    /* neon tube along the wall */
    c.strokeStyle = '#B26BFF';
    c.shadowColor = '#B26BFF';
    c.shadowBlur = 14;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, G.mT - 6);
    c.lineTo(VW, G.mT - 6);
    c.stroke();
    c.shadowBlur = 0;
  }
  function skPlan(G, B) {
    const E = (h, x, y) => ((x - h.x) / h.rx) ** 2 + ((y - h.y) / h.ry) ** 2 < 1,
      inH = !B.over && G.holes.some(h => E(h, B.x1, B.y1)),
      mid = v => G.holes.find(h => h.v === v && Math.abs(h.x - G.cx) < 6),
      h4 = mid(40),
      sd = B.x1 < G.cx ? -1 : 1,
      I = G.inner,
      R = G.ring;
    let s = B.over ? 10 : score(G, B.x1, B.y1),
      over40 = false;
    if (!inH && s === 30 && h4 && B.y1 < h4.y) {
      if (Math.abs(B.x1 - h4.x) < h4.rx * 1.3) s = 40;
      else over40 = true;
    }
    const hs = G.holes.filter(h => h.v === s);
    let H = hs[0];
    for (const h of hs) if (Math.hypot(h.x - B.x1, h.y - B.y1) < Math.hypot(H.x - B.x1, H.y - B.y1)) H = h;
    if (!inH && !B.over) B.y1 = Math.min(B.y1, H.y - 1);
    B.pts = s;
    B.hx = H.x;
    B.hy = H.y;
    B.hr = H.rx;
    const d = Math.hypot(H.x - B.x1, H.y - B.y1);
    B.dT = inH ? 0.06 : Math.max(0.22, Math.min(0.8, d / 160));
    if (inH) {
      B.qx = (B.x1 + H.x) / 2;
      B.qy = (B.y1 + H.y) / 2;
    } else if (s === 10) {
      B.qx = G.cx + sd * R[1] * 1.2;
      B.qy = Math.max(B.y1, R[0][1] + R[2] * 0.55);
    } else if (s === 20) {
      B.qx = G.cx + sd * I[1] * 1.2;
      B.qy = Math.max(B.y1, I[0][1] + I[2] * 0.55);
    } else if (over40) {
      B.qx = B.x1 + sd * 12;
      B.qy = h4.y + (H.y - h4.y) * 0.6;
    } else {
      B.qx = B.x1 + (H.x - B.x1) * 0.2;
      B.qy = B.y1 + (H.y - B.y1) * 0.8;
    }
  }
  arcDefine('skee', {
    title: 'Skee-Ball',
    blurb: 'Roll up the lane, hop the hump, sink it in the rings. 9 balls.',
    c1: '#B5179E',
    c2: '#560BAD',
    how: 'Swipe up from the ball to roll it. A soft roll drops in low (10, 20), a hard roll jumps high (40, 50). Angle your swipe for the 100 holes in the top corners.',
    rules: [
      'Highest total in 9 balls wins',
      'Swipe up from the ball to roll it up the lane and over the hump.',
      'Soft rolls land low (10, 20), hard rolls land high (40, 50). Too soft and it rolls back for 0.',
      'The 100 holes are in the top corners. Angle your swipe to reach them.',
    ],
    icon: arcIco(
      '#7B2CBF',
      '<circle cx="19" cy="15" r="9" fill="none" stroke="#FFD60A" stroke-width="1.6"/><circle cx="19" cy="15" r="5" fill="none" stroke="#FF7DB8" stroke-width="1.6"/><circle cx="19" cy="15" r="1.8" fill="#fff"/><circle cx="8" cy="7" r="2" fill="#FF3B30"/><circle cx="30" cy="7" r="2" fill="#FF3B30"/><circle cx="19" cy="31" r="3.4" fill="#C9A35A"/>',
    ),
    init(S) {
      S.n = 0;
      S.ball = null;
      S.ret = 0;
      S.tix = [];
      S.hist = [];
      try {
        const h = document.getElementById('archud');
        if (h) h.style.visibility = 'hidden';
      } catch (e) {
        report(e);
      }
    },
    hud: S => `ball ${Math.min(9, S.n + 1)} of 9`,
    down(S, p) {
      if (!S.ball && S.ret <= 0 && !S.over) S.sw = [{ ...p, t: performance.now() }];
    },
    move(S, p) {
      if (S.sw) S.sw.push({ ...p, t: performance.now() });
    },
    up(S, p) {
      const w = S.sw;
      S.sw = null;
      if (!w || S.ball || w.length < 2 || !S.G) return;
      const a = w[Math.max(0, w.length - 6)],
        b = w[w.length - 1],
        dt = Math.max(16, b.t - a.t),
        pxH = S.G.VH / S.H,
        v = (((a.y - b.y) * pxH) / dt) * 16;
      if (v < 6) return;
      const pw = Math.max(0.1, Math.min(1.12, v / 46)),
        ang = Math.max(-0.95, Math.min(0.95, ((b.x - a.x) / Math.max(4, a.y - b.y)) * 1.4));
      S.ball = { ph: 'roll', t: 0, pw, ang, j: (S.rnd() - 0.5) * 0.06, u: 0, v: 0, rot: 0 };
      try {
        gnFx('whoosh', { vol: 0.45 });
      } catch (e) {
        report(e);
      }
    },
    step(S, dt) {
      S.ret = Math.max(0, S.ret - dt);
      S.tix.forEach(k => (k.t += dt));
      S.tix = S.tix.filter(k => k.t < 2.4);
      const B = S.ball,
        G = S.G;
      if (!B || !G) return;
      B.t += dt;
      if (B.ph === 'roll') {
        const T = 0.7 + 0.45 * (1 - Math.min(1, B.pw)),
          reach = B.pw < 0.28 ? 0.5 + B.pw : 1;
        B.k = Math.min(1, B.t / T);
        B.v = reach * (1 - Math.pow(1 - B.k, 1.7));
        B.u = B.ang * B.v;
        B.rot += dt * 18 * (1 - B.k * 0.5);
        if (B.k >= 1) {
          if (B.pw < 0.28) {
            B.ph = 'back';
            B.t = 0;
          } else {
            B.ph = 'fly';
            B.t = 0;
            const top = G.L(1);
            B.x0 = G.cx + B.u * top.w;
            B.y0 = top.y;
            const h = (B.pw - 0.28) / 0.78 + B.j,
              hh = Math.max(0.02, Math.min(1.08, h));
            [B.x1, B.y1] = G.P(457 + (B.ang * 0.92 + B.j) * 260, 650 - hh * 540);
            B.over = h > 1.04;
            skPlan(G, B);
          }
        }
      } else if (B.ph === 'back') {
        B.v = Math.max(0, B.v - dt * 1.2);
        B.rot -= dt * 10;
        if (B.v <= 0) this.land(S, 0, G.cx, G.L(0.1).y);
      } else if (B.ph === 'fly') {
        if (B.t >= 0.46) {
          B.ph = 'bounce';
          B.t = 0;
          try {
            gnFx('clunk');
          } catch (e) {
            report(e);
          }
        }
      } else if (B.ph === 'bounce') {
        if (B.t >= 0.2) {
          B.ph = 'drain';
          B.t = 0;
        }
      } else if (B.ph === 'drain') {
        if (B.t >= B.dT) {
          B.ph = 'drop';
          B.t = 0;
          try {
            gnFx('thunk', { vol: 0.5, pitch: 1.2 });
          } catch (e) {
            report(e);
          }
        }
      } else if (B.ph === 'drop') {
        if (B.t >= SKDT) this.land(S, B.pts, B.hx, B.hy);
      }
    },
    land(S, pts, x, y) {
      S.score += pts;
      S.hist.push(pts);
      arcPop(S, pts ? '+' + pts : '0', x / 5.4, (y / S.G.VH) * S.H - 6, pts >= 50 ? '#FF9CC8' : '#fff', pts >= 50);
      try {
        if (pts >= 50) gnImpact(pts >= 100 ? 'win' : 'light');
        if (!pts) gnFx('thunk');
      } catch (e) {
        report(e);
      }
      if (pts >= 30) S.tix.push({ t: 0, n: pts >= 100 ? 6 : pts >= 50 ? 3 : 1 });
      S.ball = null;
      S.n++;
      S.ret = 0.5;
      if (S.n >= N) S.over = true;
    },
    draw(c, S, t) {
      const cv = c.canvas,
        Z = cv.width / VW,
        VH = cv.height / Z;
      t /= 1000;
      if (!S.G || S.G.VH !== VH) S.G = geo(VH);
      const G = S.G;
      const kk = cv.width + 'x' + cv.height + (window.GNSPV || 0);
      if (!SK.bg || SK.key !== kk) {
        const o = document.createElement('canvas');
        o.width = cv.width;
        o.height = cv.height;
        const oc = o.getContext('2d');
        oc.setTransform(Z, 0, 0, Z, 0, 0);
        staticArt(oc, G);
        SK.bg = o;
        SK.key = kk;
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(SK.bg, 0, 0);
      c.setTransform(Z, 0, 0, Z, 0, 0);
      /* chase lights on the rails */
      for (let i = 0; i < 24; i++) {
        const v = i / 24,
          { y, w } = G.L(v),
          on = (Math.floor(t * 8) + i) % 4 === 0;
        for (const sd of [-1, 1]) {
          c.fillStyle = on ? (sd < 0 ? '#FF5FB8' : '#5FD0FF') : 'rgba(255,255,255,.18)';
          if (on) {
            c.shadowColor = c.fillStyle;
            c.shadowBlur = 10;
          }
          c.beginPath();
          c.arc(G.cx + sd * (w + 12), y, 3.2 * (1 - v * 0.45), 0, 7);
          c.fill();
          c.shadowBlur = 0;
        }
      }
      /* marquee bulbs + LED score */
      for (let i = 0; i < 18; i++) {
        const x = MX0 + 14 + i * ((MX1 - MX0 - 28) / 17),
          on = (Math.floor(t * 6) + i) % 2;
        c.fillStyle = on ? '#FFF3A0' : '#B8860B';
        c.beginPath();
        c.arc(x, G.mT + 3, 3, 0, 7);
        c.arc(x, G.mT + G.mH - 3, 3, 0, 7);
        c.fill();
      }
      c.font = `900 ${Math.round(G.mH * 0.44)}px ui-monospace,Menlo,Consolas,monospace`;
      c.textAlign = 'right';
      c.textBaseline = 'middle';
      const sx = MX1 - 24,
        sy = G.mT + G.mH * 0.42;
      c.fillStyle = 'rgba(255,60,60,.12)';
      c.fillText('8888', sx, sy);
      c.shadowColor = '#FF3B30';
      c.shadowBlur = 8;
      c.fillStyle = '#FF4A4A';
      c.fillText(String(S.score).padStart(4, '0'), sx, sy);
      c.shadowBlur = 0;
      txt(c, `BALLS ${Math.max(0, N - S.n - (S.ball ? 1 : 0))}`, sx - 48, G.mT + G.mH * 0.8, 12, '#FFB3B3');
      /* balls waiting in the return */
      const left = Math.max(0, N - S.n - 1);
      for (let i = 0; i < Math.min(8, left); i++) ball(c, VW - 78 - i * 36, VH - 26, 15, i);
      /* tickets */ for (const k of S.tix) {
        const L = Math.min(70, k.t * 70);
        for (let i = 0; i < k.n; i++) {
          c.fillStyle = i % 2 ? '#FFB703' : '#FF8FAB';
          c.fillRect(VW - 30 + ((i % 3) - 1) * 7, G.tB + 20, 6, L * (1 - i * 0.08));
        }
      }
      const B = S.ball;
      if (!B) {
        if (!S.over) {
          if (S.ret > 0) {
            const k = S.ret / 0.5;
            ball(c, G.cx + k * 170, VH - 58 + k * 30, 34, k * 6);
          } else {
            const bob = Math.sin(t * 3) * 2;
            c.fillStyle = 'rgba(0,0,0,.3)';
            c.beginPath();
            c.ellipse(G.cx, VH - 50, 30, 8, 0, 0, 7);
            c.fill();
            ball(c, G.cx, VH - 82 + bob, 34, 0);
            if (!S.n) txt(c, 'Swipe up to roll', G.cx, G.L(0.35).y, 24, '#fff', 'center', '#3A1A00');
          }
        }
      } else if (B.ph === 'roll' || B.ph === 'back') {
        const v = B.v || 0,
          L = G.L(v),
          x = G.cx + B.u * L.w,
          s = lerp(1, 0.32, Math.pow(v, 0.8)),
          r = 34 * s,
          y = L.y - r - (v < 0.05 ? 48 * (1 - v / 0.05) : 0) * 0;
        c.fillStyle = 'rgba(60,30,10,.3)';
        c.beginPath();
        c.ellipse(x, L.y - 2, r * 1.05, r * 0.3, 0, 0, 7);
        c.fill();
        ball(c, x, lerp(VH - 82, L.y - r, Math.min(1, v * 8)), r, B.rot);
      } else if (B.ph === 'fly') {
        const k = Math.min(1, B.t / 0.46),
          x = lerp(B.x0, B.x1, k),
          gy = lerp(B.y0, B.y1, k),
          up = 4 * k * (1 - k) * (46 + Math.abs(B.y0 - B.y1) * 0.22),
          y = gy - up,
          r = lerp(12, 13, k) + up * 0.03;
        c.fillStyle = 'rgba(0,0,0,' + (0.35 - up * 0.002) + ')';
        c.beginPath();
        c.ellipse(x, gy + 6, r * (1 - up * 0.003), r * 0.35, 0, 0, 7);
        c.fill();
        ball(c, x, y - r * 0.5, r, B.t * 20);
      } else if (B.ph === 'bounce') {
        const k = Math.min(1, B.t / 0.2),
          hop = 4 * k * (1 - k) * 9;
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.beginPath();
        c.ellipse(B.x1, B.y1 + 6, 13, 4.5, 0, 0, 7);
        c.fill();
        ball(c, B.x1, B.y1 - 6.5 - hop, 13, 9.2 + B.t * 8);
      } else if (B.ph === 'drain') {
        const k0 = Math.min(1, B.t / B.dT),
          k = k0 * k0 * (0.6 + 0.4 * k0),
          a = 1 - k,
          x = a * a * B.x1 + 2 * a * k * B.qx + k * k * B.hx,
          y = a * a * B.y1 + 2 * a * k * B.qy + k * k * B.hy;
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.beginPath();
        c.ellipse(x, y + 6, 13, 4.5, 0, 0, 7);
        c.fill();
        ball(c, x, y - 6.5, 13, 10.8 + k * 9);
      } else if (B.ph === 'drop') {
        const T = SKDT,
          k = Math.min(1, B.t / T),
          h = skNear(G, B.hx, B.hy),
          [orx, ory] = skOp(G, h),
          e = k * k * (1.6 - 0.6 * k),
          r = 13 * (1 - e * 0.3),
          wob = Math.sin(k * Math.PI * 3) * (1 - k) * Math.min(2.2, orx * 0.12),
          cy = B.hy - 6.5 + e * (ory + r * 1.25);
        /* ball shows above the back rim and inside the opening; the front lip hides it as it sinks */
        c.save();
        c.beginPath();
        c.rect(h.x - orx - 30, h.y - 80, (orx + 30) * 2, 80);
        c.ellipse(h.x, h.y, orx, ory, 0, 0, 7);
        c.clip();
        c.fillStyle = 'rgba(0,0,0,' + 0.45 * (1 - e) + ')';
        c.beginPath();
        c.ellipse(B.hx + wob, B.hy + ory * 0.25, r * 0.95, r * 0.35, 0, 0, 7);
        c.fill();
        ball(c, B.hx + wob, cy, r, 12 + k * 4);
        c.fillStyle = 'rgba(5,3,14,' + Math.min(0.92, e * 1.05) + ')';
        c.beginPath();
        c.arc(B.hx + wob, cy, r + 0.5, 0, 7);
        c.fill();
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,.9)';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(h.x, h.y, orx, ory, 0, 0.18, Math.PI - 0.18);
        c.stroke();
        S.hf = { x: h.x, y: h.y, rx: orx, ry: ory, t0: t, v: h.v };
      }
      if (S.hf && !(B && B.ph === 'drop')) {
        const f = S.hf,
          a = (t - f.t0) / 0.45;
        if (a >= 1 || a < 0) S.hf = null;
        else {
          const gold = f.v >= 50,
            col = gold ? '255,214,10' : '255,255,255';
          c.strokeStyle = 'rgba(' + col + ',' + (1 - a) + ')';
          c.lineWidth = 3 * (1 - a) + 1;
          if (gold) {
            c.shadowColor = '#FFD60A';
            c.shadowBlur = 12;
          }
          c.beginPath();
          c.ellipse(f.x, f.y, f.rx + 3 + a * 9, f.ry + 3 + a * 7, 0, 0, 7);
          c.stroke();
          c.shadowBlur = 0;
        }
      }
      if (S.sw && S.sw.length > 1) {
        const sc = VH / S.H;
        c.strokeStyle = 'rgba(255,255,255,.6)';
        c.lineWidth = 5;
        c.lineCap = 'round';
        c.beginPath();
        S.sw.forEach((q, i) => (i ? c.lineTo(q.x * 5.4, q.y * sc) : c.moveTo(q.x * 5.4, q.y * sc)));
        c.stroke();
      }
      const hd = document.getElementById('archud');
      if (hd && hd.style.visibility !== 'hidden') hd.style.visibility = 'hidden';
      const k0 = cv.width / 100;
      c.setTransform(k0, 0, 0, k0, 0, 0);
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
  const S = (window.GNSP = {});
  for (const k in D) {
    const [u, w, h] = D[k],
      im = new Image(),
      o = { img: im, w, h, ok: false };
    im.onload = () => {
      o.ok = true;
      window.GNSPV = (window.GNSPV || 0) + 1;
    };
    im.src = u;
    S[k] = o;
  }
  /* tinted copy of a white sprite, cached per colour */
  window.gnTint = function (k, col) {
    const o = S[k];
    if (!o || !o.ok) return null;
    o.t = o.t || {};
    if (o.t[col]) return o.t[col];
    const c = document.createElement('canvas');
    c.width = o.w;
    c.height = o.h;
    const x = c.getContext('2d');
    x.drawImage(o.img, 0, 0);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = col;
    x.fillRect(0, 0, o.w, o.h);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(o.img, 0, 0);
    return (o.t[col] = c);
  };
})();
