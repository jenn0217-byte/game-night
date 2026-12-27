/* Made by tools/one-phone-screens.js from public/games/sled.js. Do not edit here. */
/*
 * Each player gets a behind-the-sled 3D view (split screen), 3 laps of Candy Cane Mountain. Hold a
 * turn to drift (sparks go blue, orange, pink), let go for a boost. Drive through the glowing
 * presents for an item: Snowball (throw ahead), Coal (drop behind), Candy Rocket (boost), Hot Cocoa
 * (6s super speed, knock the other sled spinning). Candy canes on the track make you a little faster.
 */
window.SledRace = function (E) {
  if (!window.Sled3D && !window.sled3DAsked) {
    window.sled3DAsked = 1;
    try {
      const sc = document.createElement('script');
      sc.src = (E.sl3Src || './sled3d.js') + '?v=1';
      document.head.appendChild(sc);
    } catch (error) {
      report(error);
    }
  } /* real 3D view */
  let { W, H } = E;
  const { headAt } = E,
    W0 = W,
    H0 = H,
    TX = new Map();
  /* W/H grow to the whole screen in 3D */ let VW = W / 2,
    VH = H;
  const XS = W / 4; /* VW/VH change per view when more than 2 race (split screen grid); XS keeps the road's shape */
  function text(c, t, x, y, size, col, align, stroke) {
    if (typeof col !== 'string') col = '#fff';
    const k = t + '|' + size + '|' + col + '|' + (stroke || '');
    let e = TX.get(k);
    if (!e) {
      if (TX.size > 400) TX.clear();
      const m = document.createElement('canvas').getContext('2d');
      m.font = `900 ${size}px Fredoka, ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
      const w = Math.ceil(m.measureText(t).width + size * 0.5),
        h = Math.ceil(size * 1.5),
        cv = document.createElement('canvas');
      cv.width = w * 2;
      cv.height = h * 2;
      const q = cv.getContext('2d');
      q.scale(2, 2);
      E.text(q, t, w / 2, h / 2, size, col, 'center', stroke);
      e = { cv, w, h };
      TX.set(k, e);
      if (window.createImageBitmap)
        createImageBitmap(cv)
          .then(b => (e.cv = b))
          .catch(() => {});
    }
    const ox = align === 'left' ? x - size * 0.25 : align === 'right' ? x - e.w + size * 0.25 : x - e.w / 2;
    c.drawImage(e.cv, ox, y - e.h / 2, e.w, e.h);
  }
  const SEG = 200,
    RW = 2000,
    CAMH = 1000,
    camD = 1 / Math.tan((50 * Math.PI) / 180),
    PZ = CAMH * camD * 1.25,
    HY = Math.round(VH * 0.4);
  let DRAW = 140,
    slowT = 0; // draw distance drops on a slow TV
  const WALL = 1.1; // the snow banks are soft walls: you bump along them instead of plowing into deep snow
  const MAX = SEG * 60,
    ACC = MAX / 4.2,
    LAPS = 3,
    LINE = 8;
  const sfx = (k, s) => {
    try {
      E.sfx && E.sfx(k, s);
    } catch (error) {
      report(error);
    }
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp = (a, b, p) => a + (b - a) * p;
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255;
    const m = f < 0 ? 0 : 255,
      a = Math.abs(f);
    return `rgb(${Math.round(r + (m - r) * a)},${Math.round(g + (m - g) * a)},${Math.round(b + (m - b) * a)})`;
  };
  const ITEMS = {
    snowball: { n: 'Snowball', e: '❄️', tip: 'throw it ahead' },
    coal: { n: 'Coal', e: '⚫', tip: 'drop it behind you' },
    rocket: { n: 'Candy Rocket', e: '🚀', tip: 'boost' },
    cocoa: { n: 'Hot Cocoa', e: '☕', tip: 'super speed' },
  };
  const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];

  /* sprite art (drawn once) */
  function mk(w, h, f) {
    const cv = document.createElement('canvas');
    cv.width = w * 2;
    cv.height = h * 2;
    const c = cv.getContext('2d');
    c.scale(2, 2);
    f(c, w, h);
    return cv;
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  }
  function pine(seed, lights) {
    let s = seed;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return mk(200, 300, (c, w, h) => {
      c.fillStyle = '#5B3A22';
      c.fillRect(90, 250, 20, 46);
      c.fillStyle = 'rgba(40,60,120,.18)';
      c.beginPath();
      c.ellipse(100, 294, 70, 8, 0, 0, 7);
      c.fill();
      const tiers = [
        [262, 96],
        [196, 78],
        [134, 60],
        [78, 40],
      ];
      tiers.forEach(([y, hw], i) => {
        const g = c.createLinearGradient(100 - hw, 0, 100 + hw, 0);
        g.addColorStop(0, '#2F8A5B');
        g.addColorStop(0.55, '#1F6B48');
        g.addColorStop(1, '#14513A');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(100, y - hw * 1.25);
        c.lineTo(100 + hw, y);
        for (let k = 6; k >= 0; k--) c.lineTo(100 - hw + (k * hw) / 3, y + (k % 2 ? 7 : 0));
        c.closePath();
        c.fill();
        c.fillStyle = '#F7FBFF';
        c.beginPath();
        c.moveTo(100, y - hw * 1.25);
        c.lineTo(100 + hw * 0.62, y - hw * 0.45);
        for (let k = 0; k <= 6; k++)
          c.quadraticCurveTo(
            100 + hw * 0.62 - ((k + 0.5) * hw * 1.24) / 7,
            y - hw * 0.32 + (k % 2 ? 9 : -2),
            100 + hw * 0.62 - ((k + 1) * hw * 1.24) / 7,
            y - hw * 0.45 + r() * 6,
          );
        c.closePath();
        c.fill();
        c.fillStyle = '#fff';
        for (let k = 0; k < 4; k++) {
          c.beginPath();
          c.ellipse(100 - hw * 0.8 + k * hw * 0.55, y - 2, 9 + r() * 6, 4, 0, 0, 7);
          c.fill();
        }
      });
      if (lights) {
        const L = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
        for (let i = 0; i < 16; i++) {
          const t = r(),
            ti = tiers[i % 4];
          c.fillStyle = L[i % 4];
          c.shadowColor = L[i % 4];
          c.shadowBlur = 8;
          c.beginPath();
          c.arc(100 + (t - 0.5) * ti[1] * 1.5, ti[0] - 10 - r() * ti[1] * 0.5, 4, 0, 7);
          c.fill();
        }
        c.shadowBlur = 0;
      }
      c.fillStyle = '#FFD84A';
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5,
          rr2 = k % 2 ? 6 : 14;
        c.lineTo(100 + Math.cos(a) * rr2, 30 + Math.sin(a) * rr2);
      }
      c.fill();
    });
  }
  const SPR = {
    pine1: pine(11, false),
    pine2: pine(77, true),
    pine3: pine(313, false),
    lamp: mk(60, 280, c => {
      c.fillStyle = '#2A2F4A';
      c.fillRect(27, 60, 6, 216);
      c.fillRect(18, 268, 24, 10);
      const g = c.createRadialGradient(30, 48, 2, 30, 48, 30);
      g.addColorStop(0, 'rgba(255,220,140,.95)');
      g.addColorStop(1, 'rgba(255,200,120,0)');
      c.fillStyle = g;
      c.fillRect(0, 18, 60, 60);
      c.fillStyle = '#2A2F4A';
      rr(c, 18, 32, 24, 30, 4);
      c.fill();
      c.fillStyle = '#FFE7A8';
      rr(c, 22, 36, 16, 22, 3);
      c.fill();
      c.fillStyle = '#2A2F4A';
      c.beginPath();
      c.moveTo(14, 34);
      c.lineTo(30, 20);
      c.lineTo(46, 34);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(30, 22, 12, 5, 0, 0, 7);
      c.fill();
      c.fillStyle = '#1F7A4A';
      c.beginPath();
      c.arc(30, 96, 14, 0, 7);
      c.fill();
      c.fillStyle = '#E23B4A';
      c.beginPath();
      c.moveTo(30, 104);
      c.lineTo(20, 118);
      c.lineTo(30, 112);
      c.lineTo(40, 118);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(30, 104, 5, 0, 7);
      c.fill();
    }),
    cane: mk(70, 240, c => {
      c.save();
      c.beginPath();
      c.moveTo(28, 236);
      c.lineTo(28, 50);
      c.arc(46, 50, 18, Math.PI, 0);
      c.lineWidth = 16;
      c.lineCap = 'round';
      c.strokeStyle = '#fff';
      c.stroke();
      c.setLineDash([12, 12]);
      c.strokeStyle = '#E23B4A';
      c.stroke();
      c.restore();
      c.fillStyle = '#1F7A4A';
      c.beginPath();
      c.ellipse(22, 86, 12, 6, -0.5, 0, 7);
      c.ellipse(36, 86, 12, 6, 0.5, 0, 7);
      c.fill();
      c.fillStyle = '#E23B4A';
      c.beginPath();
      c.arc(29, 88, 5, 0, 7);
      c.fill();
    }),
    house: mk(320, 260, c => {
      c.fillStyle = 'rgba(40,60,120,.18)';
      c.beginPath();
      c.ellipse(160, 254, 150, 10, 0, 0, 7);
      c.fill();
      c.fillStyle = '#B06A35';
      c.fillRect(40, 110, 240, 144);
      c.fillStyle = '#8C4F24';
      c.fillRect(40, 230, 240, 24);
      c.fillStyle = '#F7FBFF';
      c.beginPath();
      c.moveTo(18, 120);
      c.lineTo(160, 18);
      c.lineTo(302, 120);
      c.lineTo(288, 132);
      c.lineTo(160, 42);
      c.lineTo(32, 132);
      c.closePath();
      c.fill();
      c.fillStyle = '#C97A40';
      c.beginPath();
      c.moveTo(32, 132);
      c.lineTo(160, 42);
      c.lineTo(288, 132);
      c.closePath();
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 5;
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        c.moveTo(48 + i * 28, 110);
        c.quadraticCurveTo(62 + i * 28, 124, 76 + i * 28, 110);
      }
      c.stroke();
      for (const x of [70, 210]) {
        c.fillStyle = '#FFE07A';
        c.shadowColor = '#FFC83D';
        c.shadowBlur = 18;
        c.fillRect(x, 150, 44, 40);
        c.shadowBlur = 0;
        c.strokeStyle = '#fff';
        c.lineWidth = 5;
        c.strokeRect(x, 150, 44, 40);
        c.beginPath();
        c.moveTo(x + 22, 150);
        c.lineTo(x + 22, 190);
        c.moveTo(x, 170);
        c.lineTo(x + 44, 170);
        c.stroke();
      }
      c.fillStyle = '#6A3A18';
      rr(c, 140, 176, 40, 78, 18);
      c.fill();
      const gd = ['#FF4F7B', '#3DD68C', '#FFC83D', '#4FA3FF'];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = gd[i % 4];
        c.beginPath();
        c.arc(56 + i * 30, 238, 7, Math.PI, 0);
        c.fill();
      }
      c.fillStyle = '#E23B4A';
      c.fillRect(220, 30, 24, 56);
      c.fillStyle = '#fff';
      c.fillRect(216, 24, 32, 10);
    }),
    snowman: mk(170, 230, c => {
      c.fillStyle = 'rgba(40,60,120,.2)';
      c.beginPath();
      c.ellipse(85, 224, 66, 8, 0, 0, 7);
      c.fill();
      const b = (y, r) => {
        const g = c.createRadialGradient(85 - r * 0.35, y - r * 0.35, 2, 85, y, r);
        g.addColorStop(0, '#fff');
        g.addColorStop(1, '#D3DEF3');
        c.fillStyle = g;
        c.beginPath();
        c.arc(85, y, r, 0, 7);
        c.fill();
      };
      b(180, 46);
      b(112, 34);
      b(60, 25);
      c.fillStyle = '#222';
      c.fillRect(64, 18, 42, 8);
      c.fillRect(70, -4, 30, 24);
      c.fillStyle = '#E23B4A';
      c.fillRect(70, 12, 30, 6);
      c.fillStyle = '#222';
      for (const [x, y] of [
        [77, 54],
        [93, 54],
        [85, 102],
        [85, 116],
        [85, 130],
      ]) {
        c.beginPath();
        c.arc(x, y, 3.5, 0, 7);
        c.fill();
      }
      c.fillStyle = '#FF8A2A';
      c.beginPath();
      c.moveTo(85, 60);
      c.lineTo(112, 64);
      c.lineTo(85, 66);
      c.fill();
      c.fillStyle = '#2E8BFF';
      rr(c, 58, 80, 54, 12, 6);
      c.fill();
      c.fillRect(92, 84, 12, 30);
      c.strokeStyle = '#6B4A2A';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(52, 110);
      c.lineTo(18, 86);
      c.moveTo(118, 110);
      c.lineTo(152, 84);
      c.stroke();
    }),
    gifts: mk(220, 130, c => {
      const box = (x, y, w, h, col, rib) => {
        c.fillStyle = col;
        c.fillRect(x, y, w, h);
        c.fillStyle = 'rgba(0,0,0,.12)';
        c.fillRect(x + w * 0.7, y, w * 0.3, h);
        c.fillStyle = rib;
        c.fillRect(x + w / 2 - 5, y, 10, h);
        c.fillRect(x, y + h / 2 - 5, w, 10);
        c.beginPath();
        c.ellipse(x + w / 2 - 10, y - 4, 11, 6, -0.4, 0, 7);
        c.ellipse(x + w / 2 + 10, y - 4, 11, 6, 0.4, 0, 7);
        c.fill();
      };
      box(10, 60, 80, 66, '#E23B4A', '#FFD24A');
      box(120, 50, 90, 76, '#2E8BFF', '#fff');
      box(70, 84, 60, 42, '#3DB06B', '#FF4F7B');
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(110, 126, 110, 7, 0, 0, 7);
      c.fill();
    }),
    coal: mk(90, 56, c => {
      c.fillStyle = 'rgba(40,60,120,.25)';
      c.beginPath();
      c.ellipse(45, 50, 40, 6, 0, 0, 7);
      c.fill();
      c.fillStyle = '#23232B';
      c.beginPath();
      c.moveTo(8, 46);
      c.lineTo(18, 16);
      c.lineTo(40, 6);
      c.lineTo(66, 12);
      c.lineTo(84, 40);
      c.lineTo(70, 50);
      c.lineTo(20, 52);
      c.closePath();
      c.fill();
      c.fillStyle = '#4A4A58';
      c.beginPath();
      c.moveTo(22, 20);
      c.lineTo(40, 11);
      c.lineTo(50, 24);
      c.closePath();
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(56, 20, 3, 0, 7);
      c.fill();
    }),
    candy: mk(56, 120, c => {
      c.save();
      c.beginPath();
      c.moveTo(20, 112);
      c.lineTo(20, 34);
      c.arc(32, 34, 12, Math.PI, 0);
      c.lineWidth = 12;
      c.lineCap = 'round';
      c.strokeStyle = '#fff';
      c.stroke();
      c.setLineDash([9, 9]);
      c.strokeStyle = '#E23B4A';
      c.stroke();
      c.restore();
    }),
  };
  function bmp(obj, key) {
    if (!window.createImageBitmap) return;
    const cv = obj[key];
    if (!cv || !cv.getContext) return;
    createImageBitmap(cv)
      .then(b => {
        if (obj[key] === cv) obj[key] = b;
      })
      .catch(() => {});
  }
  function chev(dir) {
    return mk(200, 150, c => {
      c.fillStyle = '#4A3322';
      c.fillRect(40, 100, 10, 50);
      c.fillRect(150, 100, 10, 50);
      c.fillStyle = '#fff';
      rr(c, 4, 6, 192, 100, 14);
      c.fill();
      c.fillStyle = '#E23B4A';
      rr(c, 10, 12, 180, 88, 10);
      c.fill();
      c.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        const x = 40 + i * 55;
        c.beginPath();
        if (dir > 0) {
          c.moveTo(x, 24);
          c.lineTo(x + 30, 56);
          c.lineTo(x, 88);
          c.lineTo(x + 16, 88);
          c.lineTo(x + 46, 56);
          c.lineTo(x + 16, 24);
        } else {
          c.moveTo(x + 46, 24);
          c.lineTo(x + 16, 56);
          c.lineTo(x + 46, 88);
          c.lineTo(x + 30, 88);
          c.lineTo(x, 56);
          c.lineTo(x + 30, 24);
        }
        c.fill();
      }
    });
  }
  SPR.chevR = chev(1);
  SPR.chevL = chev(-1);
  /* magical Christmas town art */
  const WARM = ['#FFE7A0', '#FFD27A', '#FFC85E'],
    BULB = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF', '#FF8A3D'];
  function glowRect(c, x, y, w, h, col) {
    const g = c.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, Math.max(w, h) * 1.4);
    g.addColorStop(0, 'rgba(255,214,120,.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g;
    c.fillRect(x - w, y - h, w * 3, h * 3);
    const g2 = c.createLinearGradient(0, y, 0, y + h);
    g2.addColorStop(0, '#FFF3C4');
    g2.addColorStop(1, col || '#FFC85E');
    c.fillStyle = g2;
    c.fillRect(x, y, w, h);
  }
  function snowCap(c, pts, th) {
    c.fillStyle = '#FBFDFF';
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1] - th);
    for (const [x, y] of pts) c.lineTo(x, y - th);
    for (let i = pts.length - 1; i >= 0; i--) {
      const [x, y] = pts[i];
      c.quadraticCurveTo(x + 6, y + th * 0.6, x, y + 2);
    }
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(160,185,230,.45)';
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y + 3);
    c.lineTo(pts[pts.length - 1][0], y0(pts) + 7);
    c.lineTo(pts[0][0], y0(pts) + 7);
    c.fill();
  }
  const y0 = pts => pts[0][1];
  function bulbs(c, x0, y0b, x1, y1b, n, sag) {
    c.strokeStyle = '#2B2B3A';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(x0, y0b);
    c.quadraticCurveTo((x0 + x1) / 2, (y0b + y1b) / 2 + sag, x1, y1b);
    c.stroke();
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        x = (1 - u) * (1 - u) * x0 + (2 * u * (1 - u) * (x0 + x1)) / 2 + u * u * x1,
        y = (1 - u) * (1 - u) * y0b + 2 * u * (1 - u) * ((y0b + y1b) / 2 + sag) + u * u * y1b,
        col = BULB[i % BULB.length];
      c.fillStyle = col;
      c.shadowColor = col;
      c.shadowBlur = 9;
      c.beginPath();
      c.ellipse(x, y + 4, 3.2, 4.4, 0, 0, 7);
      c.fill();
      c.shadowBlur = 0;
    }
  }
  function wreath(c, x, y, r) {
    c.strokeStyle = '#1F7A4A';
    c.lineWidth = r * 0.55;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.stroke();
    c.fillStyle = '#E23B4A';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      c.beginPath();
      c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.14, 0, 7);
      c.fill();
    }
    c.beginPath();
    c.moveTo(x, y + r);
    c.lineTo(x - r * 0.5, y + r * 1.6);
    c.lineTo(x + r * 0.5, y + r * 1.6);
    c.fill();
  }
  function townHouse(wall, trim, roof, seed, sign) {
    let s = seed;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return mk(360, 380, (c, W2, H2) => {
      const L = 40,
        R = 320,
        top = 150,
        base = 360,
        tall = r() < 0.5;
      c.fillStyle = 'rgba(30,40,100,.25)';
      c.beginPath();
      c.ellipse(180, base + 6, 175, 14, 0, 0, 7);
      c.fill();
      // chimney + smoke
      c.fillStyle = '#8A3B2A';
      c.fillRect(240, 40, 34, 90);
      c.fillStyle = '#6E2D20';
      for (let y = 48; y < 130; y += 12) c.fillRect(240, y, 34, 2);
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.ellipse(257, 40, 22, 9, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(235,240,255,.55)';
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(262 + i * 9 + Math.sin(i) * 6, 24 - i * 16, 9 + i * 4, 0, 7);
        c.fill();
      }
      // wall
      // log cabin walls: stacked round logs with the ends poking out at the corners
      c.fillStyle = shade(wall, -0.45);
      c.fillRect(L, top, R - L, base - top);
      for (let y = top; y < base; y += 17) {
        const lg = c.createLinearGradient(0, y, 0, y + 17);
        lg.addColorStop(0, shade(wall, 0.22));
        lg.addColorStop(0.5, wall);
        lg.addColorStop(1, shade(wall, -0.35));
        c.fillStyle = lg;
        rr(c, L - 12, y + 1, R - L + 24, 15, 7.5);
        c.fill();
        c.strokeStyle = 'rgba(60,30,10,.25)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(L + 20 + r() * 60, y + 8);
        c.lineTo(L + 90 + r() * 60, y + 8);
        c.stroke();
        for (const ex of [L - 12, R + 12]) {
          c.fillStyle = shade(wall, 0.35);
          c.beginPath();
          c.ellipse(ex, y + 8.5, 6, 7.5, 0, 0, 7);
          c.fill();
          c.strokeStyle = shade(wall, -0.2);
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(ex, y + 8.5, 3, 4, 0, 0, 7);
          c.stroke();
        }
      }
      // roof
      const peak = tall ? 30 : 56;
      c.fillStyle = roof;
      c.beginPath();
      c.moveTo(L - 26, top + 8);
      c.lineTo(180, peak);
      c.lineTo(R + 26, top + 8);
      c.closePath();
      c.fill();
      c.fillStyle = shade(roof, -0.25);
      c.beginPath();
      c.moveTo(L - 26, top + 8);
      c.lineTo(180, peak);
      c.lineTo(180, peak + 14);
      c.lineTo(L - 10, top + 8);
      c.fill();
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.moveTo(L - 32, top + 12);
      c.quadraticCurveTo(L - 34, top - 4, L - 18, top - 4);
      c.lineTo(180, peak - 12);
      c.lineTo(R + 18, top - 4);
      c.quadraticCurveTo(R + 34, top - 4, R + 32, top + 12);
      for (let i = 0; i <= 12; i++) {
        const x = R + 32 - (i * (R - L + 64)) / 12;
        c.quadraticCurveTo(x + 6, top + 22 + (i % 3) * 4, x - (R - L + 64) / 24, top + 12);
      }
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(210,230,255,.9)';
      for (let i = 0; i < 14; i++) {
        const x = L - 20 + i * 24 + r() * 8,
          l = 6 + r() * 16;
        c.beginPath();
        c.moveTo(x - 3, top + 18);
        c.lineTo(x + 3, top + 18);
        c.lineTo(x, top + 18 + l);
        c.fill();
      }
      // gable window
      glowRect(c, 160, peak + 50, 40, 40);
      c.strokeStyle = trim;
      c.lineWidth = 5;
      c.strokeRect(160, peak + 50, 40, 40);
      c.beginPath();
      c.moveTo(180, peak + 50);
      c.lineTo(180, peak + 90);
      c.moveTo(160, peak + 70);
      c.lineTo(200, peak + 70);
      c.stroke();
      bulbs(c, L - 24, top + 14, 180, peak + 10, 7, 8);
      bulbs(c, 180, peak + 10, R + 24, top + 14, 7, 8);
      // windows + door / shop front
      if (sign) {
        glowRect(c, 64, 222, 232, 96);
        c.fillStyle = 'rgba(120,60,30,.25)';
        for (let i = 0; i < 5; i++) {
          c.fillStyle = BULB[i];
          c.fillRect(80 + i * 44, 290, 26, 22);
          c.fillStyle = '#FFD24A';
          c.fillRect(91 + i * 44, 290, 4, 22);
        }
        c.strokeStyle = trim;
        c.lineWidth = 6;
        c.strokeRect(64, 222, 232, 96);
        for (let i = 1; i < 4; i++) {
          c.beginPath();
          c.moveTo(64 + i * 58, 222);
          c.lineTo(64 + i * 58, 318);
          c.stroke();
        }
        const aw = sign.aw;
        for (let i = 0; i < 9; i++) {
          c.fillStyle = i % 2 ? '#fff' : aw;
          c.beginPath();
          c.moveTo(52 + i * 28, 186);
          c.lineTo(80 + i * 28, 186);
          c.lineTo(80 + i * 28, 214);
          c.quadraticCurveTo(66 + i * 28, 224, 52 + i * 28, 214);
          c.fill();
        }
        c.fillStyle = '#FBFDFF';
        c.fillRect(48, 180, 264, 8);
        c.fillStyle = '#2A1F3D';
        rr(c, 110, 160, 140, 34, 10);
        c.fill();
        c.strokeStyle = '#FFD24A';
        c.lineWidth = 3;
        c.stroke();
        c.fillStyle = '#FFE7A0';
        c.font = '900 22px Fredoka, ui-rounded, system-ui, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(sign.t, 180, 178);
      } else {
        for (const [x, y] of [
          [66, 196],
          [244, 196],
        ]) {
          glowRect(c, x, y, 50, 60);
          c.strokeStyle = trim;
          c.lineWidth = 5;
          c.strokeRect(x, y, 50, 60);
          c.beginPath();
          c.moveTo(x + 25, y);
          c.lineTo(x + 25, y + 60);
          c.moveTo(x, y + 30);
          c.lineTo(x + 50, y + 30);
          c.stroke();
          c.fillStyle = shade(wall, -0.35);
          c.fillRect(x - 12, y, 10, 60);
          c.fillRect(x + 52, y, 10, 60);
          c.fillStyle = '#FBFDFF';
          rr(c, x - 6, y + 58, 62, 9, 4);
          c.fill();
        }
        c.fillStyle = '#5B2F1B';
        rr(c, 150, 262, 60, 98, 26);
        c.fill();
        c.fillStyle = '#7A4428';
        rr(c, 156, 268, 48, 88, 22);
        c.fill();
        wreath(c, 180, 292, 14);
        c.fillStyle = '#FFD24A';
        c.beginPath();
        c.arc(198, 318, 3.5, 0, 7);
        c.fill();
        glowRect(c, 132, 270, 10, 18);
        glowRect(c, 218, 270, 10, 18);
      }
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.moveTo(20, base + 4);
      for (let x = 20; x <= 340; x += 20) c.quadraticCurveTo(x + 10, base - 12 - r() * 10, x + 20, base + 4);
      c.fill();
    });
  }
  function bigTree() {
    return mk(320, 560, c => {
      c.fillStyle = 'rgba(30,40,100,.25)';
      c.beginPath();
      c.ellipse(160, 548, 150, 12, 0, 0, 7);
      c.fill();
      c.fillStyle = '#5B3A22';
      c.fillRect(146, 480, 28, 64);
      for (let k = 0; k < 5; k++) {
        const y = 500 - k * 92,
          hw = 150 - k * 26;
        const g = c.createLinearGradient(160 - hw, 0, 160 + hw, 0);
        g.addColorStop(0, '#2F9A62');
        g.addColorStop(0.6, '#1E6E48');
        g.addColorStop(1, '#12503A');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(160, y - 150);
        c.lineTo(160 + hw, y);
        for (let i = 8; i >= 0; i--) c.lineTo(160 - hw + (i * hw) / 4, y + (i % 2 ? 10 : 0));
        c.closePath();
        c.fill();
        c.fillStyle = '#FBFDFF';
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.ellipse(160 - hw * 0.8 + i * hw * 0.4, y - 4, 14, 5, 0, 0, 7);
          c.fill();
        }
      }
      c.strokeStyle = '#FFD24A';
      c.lineWidth = 4;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.moveTo(160 - 120 + k * 24, 470 - k * 92);
        c.quadraticCurveTo(160, 500 - k * 92, 160 + 110 - k * 22, 430 - k * 92);
        c.stroke();
      }
      let s = 9;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 46; i++) {
        const y = 80 + r() * 400,
          hw = 18 + (y - 60) * 0.3,
          x = 160 + (r() - 0.5) * 2 * hw,
          col = BULB[i % 5];
        c.fillStyle = col;
        c.shadowColor = col;
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(x, y, 5 + r() * 4, 0, 7);
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = 'rgba(255,255,255,.7)';
        c.beginPath();
        c.arc(x - 2, y - 2, 2, 0, 7);
        c.fill();
      }
      const sg = c.createRadialGradient(160, 40, 4, 160, 40, 70);
      sg.addColorStop(0, 'rgba(255,240,170,.9)');
      sg.addColorStop(1, 'rgba(255,220,120,0)');
      c.fillStyle = sg;
      c.fillRect(80, -30, 160, 140);
      c.fillStyle = '#FFE066';
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5,
          q = k % 2 ? 12 : 30;
        c.lineTo(160 + Math.cos(a) * q, 40 + Math.sin(a) * q);
      }
      c.fill();
      const box = (x, y, w, h, col, rib) => {
        c.fillStyle = col;
        c.fillRect(x, y, w, h);
        c.fillStyle = 'rgba(0,0,0,.15)';
        c.fillRect(x + w * 0.7, y, w * 0.3, h);
        c.fillStyle = rib;
        c.fillRect(x + w / 2 - 4, y, 8, h);
        c.fillRect(x, y + h / 2 - 4, w, 8);
      };
      box(60, 500, 60, 46, '#E23B4A', '#FFD24A');
      box(200, 494, 70, 52, '#4FA3FF', '#fff');
      box(120, 516, 46, 32, '#3DD68C', '#FF4F7B');
    });
  }
  function lollipop(c1, c2) {
    return mk(140, 300, c => {
      c.fillStyle = 'rgba(30,40,100,.25)';
      c.beginPath();
      c.ellipse(70, 294, 30, 6, 0, 0, 7);
      c.fill();
      c.fillStyle = '#F4F1EA';
      c.fillRect(64, 110, 12, 186);
      c.save();
      c.beginPath();
      c.arc(70, 66, 60, 0, 7);
      c.clip();
      c.fillStyle = c1;
      c.fillRect(0, 0, 140, 140);
      c.strokeStyle = c2;
      c.lineWidth = 14;
      c.beginPath();
      for (let a = 0; a < 6 * Math.PI; a += 0.1) {
        const q = a * 3.2;
        c.lineTo(70 + Math.cos(a) * q, 66 + Math.sin(a) * q);
      }
      c.stroke();
      c.restore();
      c.fillStyle = 'rgba(255,255,255,.4)';
      c.beginPath();
      c.ellipse(48, 40, 16, 9, -0.6, 0, 7);
      c.fill();
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.ellipse(70, 10, 34, 8, 0, 0, 7);
      c.fill();
      c.fillStyle = '#E23B4A';
      c.beginPath();
      c.moveTo(70, 118);
      c.lineTo(46, 104);
      c.lineTo(46, 132);
      c.closePath();
      c.moveTo(70, 118);
      c.lineTo(94, 104);
      c.lineTo(94, 132);
      c.fill();
    });
  }
  function gumdrops() {
    return mk(220, 120, c => {
      c.fillStyle = 'rgba(30,40,100,.2)';
      c.beginPath();
      c.ellipse(110, 112, 104, 8, 0, 0, 7);
      c.fill();
      [
        [40, 112, 34, '#FF4F7B'],
        [104, 114, 42, '#3DD68C'],
        [170, 112, 34, '#FFC83D'],
        [74, 116, 24, '#9B6BFF'],
        [140, 116, 26, '#4FA3FF'],
      ].forEach(([x, y, r, col]) => {
        const g = c.createRadialGradient(x - r * 0.3, y - r * 0.6, 2, x, y - r * 0.3, r * 1.2);
        g.addColorStop(0, shade(col, 0.45));
        g.addColorStop(1, col);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x - r, y);
        c.quadraticCurveTo(x - r, y - r * 1.4, x, y - r * 1.4);
        c.quadraticCurveTo(x + r, y - r * 1.4, x + r, y);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (let i = 0; i < 8; i++) {
          c.fillRect(x - r * 0.7 + (((i * 37) % 10) / 10) * r * 1.4, y - r * (0.3 + ((i * 53) % 10) / 10), 2, 2);
        }
        c.fillStyle = '#FBFDFF';
        c.beginPath();
        c.ellipse(x, y - r * 1.32, r * 0.5, r * 0.16, 0, 0, 7);
        c.fill();
      });
    });
  }
  function rock() {
    return mk(170, 110, c => {
      c.fillStyle = 'rgba(30,40,100,.22)';
      c.beginPath();
      c.ellipse(85, 104, 80, 8, 0, 0, 7);
      c.fill();
      const g = c.createLinearGradient(0, 20, 0, 104);
      g.addColorStop(0, '#9AA6B8');
      g.addColorStop(1, '#5E6A80');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(10, 104);
      c.lineTo(22, 52);
      c.lineTo(60, 26);
      c.lineTo(110, 22);
      c.lineTo(150, 50);
      c.lineTo(162, 104);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(0,0,0,.15)';
      c.beginPath();
      c.moveTo(110, 22);
      c.lineTo(150, 50);
      c.lineTo(162, 104);
      c.lineTo(118, 104);
      c.closePath();
      c.fill();
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.moveTo(18, 58);
      c.quadraticCurveTo(40, 30, 62, 24);
      c.lineTo(112, 18);
      c.quadraticCurveTo(140, 30, 154, 54);
      c.quadraticCurveTo(120, 50, 96, 44);
      c.quadraticCurveTo(60, 56, 18, 58);
      c.fill();
    });
  }
  function giantCane() {
    return mk(130, 420, c => {
      c.fillStyle = 'rgba(30,40,100,.22)';
      c.beginPath();
      c.ellipse(46, 414, 30, 6, 0, 0, 7);
      c.fill();
      c.save();
      c.beginPath();
      c.moveTo(46, 414);
      c.lineTo(46, 90);
      c.arc(80, 90, 34, Math.PI, 0);
      c.lineWidth = 28;
      c.lineCap = 'round';
      c.strokeStyle = '#fff';
      c.stroke();
      c.setLineDash([22, 22]);
      c.strokeStyle = '#E23B4A';
      c.stroke();
      c.setLineDash([]);
      c.lineWidth = 6;
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.moveTo(40, 400);
      c.lineTo(40, 100);
      c.stroke();
      c.restore();
      c.fillStyle = '#1F7A4A';
      c.beginPath();
      c.ellipse(36, 150, 16, 8, -0.5, 0, 7);
      c.ellipse(58, 150, 16, 8, 0.5, 0, 7);
      c.fill();
      c.fillStyle = '#E23B4A';
      c.beginPath();
      c.arc(46, 152, 7, 0, 7);
      c.fill();
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.ellipse(80, 58, 22, 7, 0, 0, 7);
      c.fill();
    });
  }
  SPR.houseR = townHouse('#9A5B2E', '#F4E9D8', '#7A2E3A', 3);
  SPR.houseT = townHouse('#7A4524', '#FFF4E0', '#2E5A3A', 7);
  SPR.houseC = townHouse('#B87A44', '#5B2F1B', '#3D4A6A', 11);
  SPR.houseP = townHouse('#8E5A34', '#FFF4E0', '#7A2E3A', 19);
  SPR.shopToy = townHouse('#A0653A', '#FFF4E0', '#7A2E3A', 23, { t: 'TOY SHOP', aw: '#E23B4A' });
  SPR.shopCocoa = townHouse('#7A4524', '#FFE7C4', '#2E5A3A', 29, { t: 'HOT COCOA', aw: '#2E9E5E' });
  SPR.shopSweet = townHouse('#B87A44', '#FFFFFF', '#7A2E3A', 31, { t: 'SWEETS', aw: '#FF4F7B' });
  SPR.bigTree = bigTree();
  SPR.lolly1 = lollipop('#FF6FAE', '#FFFFFF');
  SPR.lolly2 = lollipop('#7FD3FF', '#FFFFFF');
  SPR.lolly3 = lollipop('#FFC83D', '#FF4F7B');
  SPR.gum = gumdrops();
  SPR.rock = rock();
  SPR.gcane = giantCane();

  /* the rider, drawn once per lean into a picture (detailed art stays cheap on the TV) */
  const RCACHE = new Map();
  function riderBody(col, look, lean) {
    // a toboggan seen from behind and a little above: the long sled shows past the rider, legs stretch forward on it
    // arms reach out to hold the side rails. No hair (characters aren't made yet): hat pulled down, scarf up.
    const key = col + lean,
      hit = RCACHE.get(key);
    if (hit) return hit;
    const S2 = 2.6,
      cw = 150 * S2,
      ch = 200 * S2,
      cv = document.createElement('canvas');
    cv.width = cw;
    cv.height = ch;
    const c = cv.getContext('2d');
    c.translate(cw / 2, 188 * S2);
    c.scale(S2, S2);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const lx = lean * 5,
      dark = shade(col, -0.32),
      light = shade(col, 0.25),
      pants = '#3B3F6B';
    // toboggan deck: wide at the back, narrower toward the front, front curls up
    const dg = c.createLinearGradient(0, -112, 0, -8);
    dg.addColorStop(0, '#D9A066');
    dg.addColorStop(1, '#A8672F');
    c.fillStyle = dg;
    c.beginPath();
    c.moveTo(-46, -8);
    c.lineTo(-30, -96);
    c.quadraticCurveTo(-30, -122, 0, -124);
    c.quadraticCurveTo(30, -122, 30, -96);
    c.lineTo(46, -8);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)';
    c.beginPath();
    c.moveTo(-28, -100);
    c.quadraticCurveTo(-28, -119, 0, -121);
    c.quadraticCurveTo(28, -119, 28, -100);
    c.quadraticCurveTo(0, -108, -28, -100);
    c.fill();
    c.strokeStyle = 'rgba(90,45,15,.5)';
    c.lineWidth = 1.3;
    for (const u of [-0.5, 0, 0.5]) {
      c.beginPath();
      c.moveTo(u * 46 * 0.95, -9);
      c.lineTo(u * 30 * 0.95, -100);
      c.stroke();
    }
    c.strokeStyle = '#B81E2E';
    c.lineWidth = 4;
    for (const sx of [-1, 1]) {
      c.beginPath();
      c.moveTo(sx * 46, -8);
      c.lineTo(sx * 30, -96);
      c.stroke();
    }
    c.strokeStyle = '#FFD24A';
    c.lineWidth = 1.2;
    for (const sx of [-1, 1]) {
      c.beginPath();
      c.moveTo(sx * 44, -10);
      c.lineTo(sx * 29, -94);
      c.stroke();
    }
    c.fillStyle = '#7A4520';
    rr(c, -47, -10, 94, 8, 3);
    c.fill();
    c.fillStyle = '#FFD24A';
    for (const sx of [-38, -13, 13, 38]) {
      c.beginPath();
      c.arc(sx, -6, 1.6, 0, 7);
      c.fill();
    }
    c.strokeStyle = '#7A1420';
    c.lineWidth = 3.5;
    for (const sx of [-1, 1]) {
      c.beginPath();
      c.moveTo(sx * 42, -3);
      c.lineTo(sx * 42, 1);
      c.stroke();
    }
    // legs stretched forward on the sled, boots at the front
    for (const sx of [-1, 1]) {
      c.strokeStyle = pants;
      c.lineWidth = 11;
      c.beginPath();
      c.moveTo(sx * 10, -30);
      c.lineTo(sx * 15 + lx * 0.3, -98);
      c.stroke();
      c.fillStyle = '#4A2E22';
      c.beginPath();
      c.ellipse(sx * 15.5 + lx * 0.3, -104, 6, 7.5, sx * 0.15, 0, 7);
      c.fill();
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.ellipse(sx * 15.5 + lx * 0.3, -98, 6.5, 2.4, 0, 0, 7);
      c.fill();
    }
    // arms reaching out to the side rails (sleeves + mittens), drawn before the body so the shoulders sit on top
    for (const sx of [-1, 1]) {
      c.strokeStyle = dark;
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(sx * 15 + lx, -54);
      c.quadraticCurveTo(sx * 27, -50, sx * 33, -32);
      c.stroke();
      c.fillStyle = '#FBFDFF';
      c.beginPath();
      c.ellipse(sx * 34, -29, 5.5, 5, 0, 0, 7);
      c.fill();
      c.fillStyle = '#E23B4A';
      c.save();
      c.translate(sx * 33, -34);
      c.rotate(sx * 1.2);
      c.fillRect(-4, -1.5, 8, 3);
      c.restore();
    }
    // jacket: a normal-sized back, a bit narrower than the sled
    const bg = c.createLinearGradient(-20, 0, 20, 0);
    bg.addColorStop(0, light);
    bg.addColorStop(0.5, col);
    bg.addColorStop(1, dark);
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(-19, -16);
    c.quadraticCurveTo(-23, -40, -18 + lx, -58);
    c.quadraticCurveTo(lx, -64, 18 + lx, -58);
    c.quadraticCurveTo(23, -40, 19, -16);
    c.quadraticCurveTo(0, -12, -19, -16);
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,.13)';
    c.lineWidth = 1.2;
    for (const y of [-26, -36, -46]) {
      c.beginPath();
      c.moveTo(-19, y);
      c.quadraticCurveTo(lx * 0.6, y + 3, 19, y);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,.85)';
    rr(c, -18, -21, 36, 4, 2);
    c.fill();
    // scarf up around the neck
    c.fillStyle = '#FFD24A';
    rr(c, -11 + lx, -64, 22, 8, 4);
    c.fill();
    c.fillStyle = '#E23B4A';
    for (const u of [-6, 0, 6]) c.fillRect(lx + u - 1, -64, 2, 8);
    // head: knit hat pulled all the way down (no hair), fluffy pompom
    const hx = lx * 1.2,
      hg = c.createLinearGradient(hx - 12, 0, hx + 12, 0);
    hg.addColorStop(0, shade(col, 0.05));
    hg.addColorStop(1, shade(col, -0.4));
    c.fillStyle = hg;
    c.beginPath();
    c.ellipse(hx, -74, 12.5, 13, 0, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,.12)';
    c.lineWidth = 0.9;
    for (let u = -8; u <= 8; u += 4) {
      c.beginPath();
      c.moveTo(hx + u, -64);
      c.quadraticCurveTo(hx + u * 1.1, -76, hx + u * 0.5, -86);
      c.stroke();
    }
    c.fillStyle = '#FBFDFF';
    rr(c, hx - 13, -71, 26, 7, 3.5);
    c.fill();
    c.fillStyle = shade(col, -0.15);
    for (let u = -9; u <= 9; u += 6) {
      c.save();
      c.translate(hx + u, -67.5);
      c.rotate(0.78);
      c.fillRect(-1.3, -1.3, 2.6, 2.6);
      c.restore();
    }
    c.fillStyle = '#FBFDFF';
    for (const [px, py, pr] of [
      [0, -89, 6],
      [-3.5, -87, 4],
      [3.5, -87, 4],
      [0, -92, 4],
    ]) {
      c.beginPath();
      c.arc(hx + px, py, pr, 0, 7);
      c.fill();
    }
    const out = { cv, ox: cw / 2 / S2, oy: 188, sc: S2 };
    RCACHE.set(key, out);
    if (window.createImageBitmap)
      createImageBitmap(cv)
        .then(b => (out.cv = b))
        .catch(() => {});
    return out;
  }
  function rider(c, x, y, w, o) {
    const pose = (o.lean || 0) < -0.45 ? 1 : (o.lean || 0) > 0.45 ? 2 : 0,
      s3 = o.seat && !window.__xwarm && window.GN3DG && GN3DG.sled(o.seat, o.col),
      p3 = s3 && (s3.pose[pose] || s3.pose[0]); /* own 3D character */
    if (p3) {
      const k = w / 100;
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      c.fillStyle = 'rgba(30,40,110,.3)';
      c.beginPath();
      c.ellipse(0, 1, 60, 11, 0, 0, 7);
      c.fill();
      c.translate(0, -(o.hop || 0) * 34);
      if (o.spin) {
        const cs = Math.cos(o.spin);
        c.scale(Math.abs(cs) < 0.15 ? 0.15 * Math.sign(cs || 1) : cs, 1);
        c.rotate(Math.sin(o.spin) * 0.25);
      }
      if (o.inv) {
        const g = c.createRadialGradient(0, -70, 10, 0, -70, 110);
        g.addColorStop(0, 'rgba(255,230,160,.7)');
        g.addColorStop(1, 'rgba(255,180,90,0)');
        c.fillStyle = g;
        c.fillRect(-120, -190, 240, 220);
      }
      const dw = 106,
        dh = (dw * p3.height) / p3.width;
      c.drawImage(p3, -dw / 2, 6 - dh, dw, dh);
      c.restore();
      return;
    }
    const pr = paintedRider(o.col, pose);
    if (pr) {
      const k = w / 100;
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      c.fillStyle = 'rgba(30,40,110,.3)';
      c.beginPath();
      c.ellipse(0, 1, 60, 11, 0, 0, 7);
      c.fill();
      c.translate(0, -(o.hop || 0) * 34);
      if (o.spin) {
        const cs = Math.cos(o.spin);
        c.scale(Math.abs(cs) < 0.15 ? 0.15 * Math.sign(cs || 1) : cs, 1);
        c.rotate(Math.sin(o.spin) * 0.25);
      }
      c.rotate((o.lean || 0) * 0.05);
      if (o.inv) {
        const g = c.createRadialGradient(0, -70, 10, 0, -70, 110);
        g.addColorStop(0, 'rgba(255,230,160,.7)');
        g.addColorStop(1, 'rgba(255,180,90,0)');
        c.fillStyle = g;
        c.fillRect(-120, -190, 240, 220);
      }
      const dw = 116,
        dh = (dw * pr.h) / pr.w;
      c.drawImage(pr.cv, -dw / 2, 4 - dh, dw, dh);
      c.restore();
      return;
    }
    const k = w / 100,
      t = o.t;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.fillStyle = 'rgba(30,40,110,.3)';
    c.beginPath();
    c.ellipse(0, 1, 58, 10, 0, 0, 7);
    c.fill();
    c.translate(0, -(o.hop || 0) * 34);
    if (o.spin) {
      const cs = Math.cos(o.spin);
      c.scale(Math.abs(cs) < 0.15 ? 0.15 * Math.sign(cs || 1) : cs, 1);
      c.rotate(Math.sin(o.spin) * 0.25);
    }
    c.rotate((o.lean || 0) * 0.09);
    if (o.inv) {
      const g = c.createRadialGradient(0, -70, 10, 0, -70, 110);
      g.addColorStop(0, 'rgba(255,230,160,.7)');
      g.addColorStop(1, 'rgba(255,180,90,0)');
      c.fillStyle = g;
      c.fillRect(-120, -190, 240, 220);
    }
    const ln = Math.round(clamp(o.lean || 0, -1.2, 1.2) / 0.6) * 0.6,
      b = riderBody(o.col, {}, +ln.toFixed(1));
    c.drawImage(b.cv, -b.ox, -b.oy, b.cv.width / b.sc, b.cv.height / b.sc);
    // scarf tails flapping in the wind
    const lx = ln * 5 * 1.2,
      fl = Math.sin(t * 16),
      fl2 = Math.sin(t * 16 + 1.4),
      sd = -(o.lean || 0) * 8;
    c.fillStyle = '#FFD24A';
    c.beginPath();
    c.moveTo(6 + lx, -62);
    c.quadraticCurveTo(18 + sd, -58 + fl * 3, 26 + sd * 1.4, -50 + fl2 * 5);
    c.lineTo(28 + sd * 1.4, -44 + fl2 * 5);
    c.quadraticCurveTo(17 + sd, -52 + fl * 3, 6 + lx, -56);
    c.closePath();
    c.fill();
    c.strokeStyle = '#E23B4A';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(15 + sd * 0.7, -58 + fl * 2);
    c.lineTo(16 + sd * 0.7, -53 + fl * 2);
    c.moveTo(22 + sd * 1.1, -52 + fl2 * 3);
    c.lineTo(23 + sd * 1.1, -47 + fl2 * 4);
    c.stroke();
    c.restore();
  }
  // falling snow over each view (one path, cheap)
  function snowfall(c, t, d) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    for (let i = 0; i < 70; i++) {
      const sp = 40 + ((i * 37) % 60),
        x = (((i * 113.7 + Math.sin(t * 0.8 + i) * 30 - d.bg * (1 + (i % 3) * 0.4)) % VW) + VW) % VW,
        y = ((i * 71.3 + t * sp * (1 + d.v / MAX)) % (VH + 20)) - 10,
        r = 1.2 + (i % 4) * 0.7;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, 7);
    }
    c.fill();
  }
  for (const k in SPR) bmp(SPR, k);
  /* Loads from games/sledart/; the drawn versions above stay as the fallback until each picture arrives. */
  const ARTB = E.artBase || 'games/sledart/',
    PIC = {};
  const SWAP = {
    houseR: 'cabin0',
    houseT: 'cabin1',
    houseC: 'cabin2',
    houseP: 'cabin3',
    shopToy: 'shop0',
    shopCocoa: 'shop1',
    shopSweet: 'shop2',
    bigTree: 'tree0',
    lolly1: 'candy0',
    lolly2: 'candy0',
    lolly3: 'candy0',
    gum: 'candy1',
    gcane: 'candy2',
  };
  let artOn = 0;
  const loadArt = () => {
    if (artOn) return;
    artOn = 1;
    for (const f of [
      'cabin0',
      'cabin1',
      'cabin2',
      'cabin3',
      'shop0',
      'shop1',
      'shop2',
      'tree0',
      'candy0',
      'candy1',
      'candy2',
      'rider0',
      'rider0j',
      'rider1',
      'rider1j',
      'rider2',
      'rider2j',
    ]) {
      const im = new Image();
      im.onload = () => {
        const done = b => {
          PIC[f] = b;
          for (const k in SWAP) if (SWAP[k] === f) SPR[k] = b;
        };
        if (window.createImageBitmap)
          createImageBitmap(im)
            .then(done)
            .catch(() => done(im));
        else done(im);
      };
      im.src = ARTB + f + '.webp';
    }
  };

  const TINT = new Map();
  function paintedRider(col, pose) {
    const k = col + pose;
    if (TINT.has(k)) return TINT.get(k);
    const b = PIC['rider' + pose],
      j = PIC['rider' + pose + 'j'];
    if (!b || !j) return null;
    const cv = document.createElement('canvas');
    cv.width = b.width;
    cv.height = b.height;
    const c = cv.getContext('2d');
    c.drawImage(j, 0, 0);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = col;
    c.fillRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(j, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(b, 0, 0);
    const out = { cv, w: cv.width, h: cv.height };
    TINT.set(k, out);
    if (window.createImageBitmap)
      createImageBitmap(cv)
        .then(x => (out.cv = x))
        .catch(() => {});
    return out;
  }
  function billboard(a, b) {
    return mk(420, 260, c => {
      c.fillStyle = '#4A3322';
      c.fillRect(70, 150, 16, 110);
      c.fillRect(334, 150, 16, 110);
      c.fillStyle = '#1B2A55';
      rr(c, 10, 10, 400, 160, 22);
      c.fill();
      c.lineWidth = 8;
      c.strokeStyle = '#FFD24A';
      c.stroke();
      const L = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
      for (let i = 0; i < 18; i++) {
        c.fillStyle = L[i % 4];
        c.beginPath();
        c.arc(26 + i * 21.6, 10, 5, 0, 7);
        c.fill();
      }
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '900 50px Fredoka, ui-rounded, system-ui, sans-serif';
      c.fillText(a, 210, 72);
      c.font = '800 30px Fredoka, ui-rounded, system-ui, sans-serif';
      c.fillStyle = '#FFD24A';
      c.fillText(b, 210, 128);
      c.fillStyle = '#F7FBFF';
      rr(c, 4, 0, 412, 14, 7);
      c.fill();
    });
  }
  function icon(c, k, x, y, r) {
    c.save();
    c.translate(x, y);
    if (k === 'snowball') {
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, '#BFD3F2');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r * 0.8, 0, 7);
      c.fill();
    } else if (k === 'coal') {
      c.drawImage(SPR.coal, -r, -r * 0.62, r * 2, r * 1.24);
    } else if (k === 'rocket') {
      c.rotate(-0.6);
      c.fillStyle = '#FF9A3D';
      c.beginPath();
      c.moveTo(-r * 0.3, r * 0.55);
      c.lineTo(0, r * 1.05);
      c.lineTo(r * 0.3, r * 0.55);
      c.fill();
      c.fillStyle = '#fff';
      rr(c, -r * 0.32, -r * 0.8, r * 0.64, r * 1.4, r * 0.3);
      c.fill();
      c.fillStyle = '#E23B4A';
      for (let i = 0; i < 3; i++) c.fillRect(-r * 0.32, -r * 0.5 + i * r * 0.42, r * 0.64, r * 0.16);
      c.beginPath();
      c.moveTo(-r * 0.32, -r * 0.55);
      c.quadraticCurveTo(0, -r * 1.25, r * 0.32, -r * 0.55);
      c.fill();
    } else if (k === 'cocoa') {
      c.fillStyle = '#fff';
      c.strokeStyle = '#fff';
      c.lineWidth = r * 0.16;
      c.beginPath();
      c.arc(r * 0.55, 0, r * 0.3, -1.3, 1.3);
      c.stroke();
      c.fillStyle = '#E23B4A';
      rr(c, -r * 0.6, -r * 0.5, r * 1.1, r * 1.1, r * 0.2);
      c.fill();
      c.fillStyle = '#6B3A1E';
      c.beginPath();
      c.ellipse(-r * 0.05, -r * 0.45, r * 0.52, r * 0.14, 0, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.lineWidth = r * 0.1;
      c.beginPath();
      c.moveTo(-r * 0.2, -r * 0.7);
      c.quadraticCurveTo(-r * 0.4, -r * 0.95, -r * 0.15, -r * 1.15);
      c.moveTo(r * 0.15, -r * 0.7);
      c.quadraticCurveTo(-r * 0.05, -r * 0.95, r * 0.2, -r * 1.15);
      c.stroke();
    }
    c.restore();
  }
  /* back-view rider on a wooden sled. unit: sled is 100 wide, origin on the snow */
  function riderOld(c, x, y, w, o) {
    const k = w / 100,
      col = o.col,
      t = o.t;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.fillStyle = 'rgba(40,50,120,.28)';
    c.beginPath();
    c.ellipse(0, 2, 62, 11, 0, 0, 7);
    c.fill();
    c.translate(0, -(o.hop || 0) * 34);
    if (o.spin) {
      const cs = Math.cos(o.spin);
      c.scale(Math.abs(cs) < 0.15 ? 0.15 * Math.sign(cs || 1) : cs, 1);
      c.rotate(Math.sin(o.spin) * 0.25);
    }
    c.rotate((o.lean || 0) * 0.1);
    if (o.inv) {
      const g = c.createRadialGradient(0, -70, 10, 0, -70, 110);
      g.addColorStop(0, 'rgba(255,230,160,.7)');
      g.addColorStop(1, 'rgba(255,180,90,0)');
      c.fillStyle = g;
      c.fillRect(-120, -190, 240, 220);
    }
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = '#C42A3A';
    c.lineWidth = 7;
    for (const sx of [-36, 36]) {
      c.beginPath();
      c.moveTo(sx, -18);
      c.lineTo(sx, -6);
      c.quadraticCurveTo(sx, 3, sx + Math.sign(sx) * 10, -1);
      c.stroke();
    }
    c.fillStyle = '#A8672F';
    rr(c, -50, -30, 100, 18, 6);
    c.fill();
    c.fillStyle = '#C98444';
    rr(c, -48, -29, 96, 6, 3);
    c.fill();
    c.strokeStyle = '#7A4520';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-17, -26);
    c.lineTo(-17, -13);
    c.moveTo(17, -26);
    c.lineTo(17, -13);
    c.stroke();
    c.translate(0, 10);
    const lx = (o.lean || 0) * 7,
      g = c.createLinearGradient(-34, 0, 34, 0);
    g.addColorStop(0, shade(col, 0.2));
    g.addColorStop(0.6, col);
    g.addColorStop(1, shade(col, -0.32));
    // arms out to the sled sides, behind the body edge
    c.strokeStyle = shade(col, -0.15);
    c.lineWidth = 13;
    c.beginPath();
    c.moveTo(-22 + lx, -80);
    c.quadraticCurveTo(-44, -66, -45, -42);
    c.moveTo(22 + lx, -80);
    c.quadraticCurveTo(44, -66, 45, -42);
    c.stroke();
    c.fillStyle = '#fff';
    for (const sx of [-45, 45]) {
      c.beginPath();
      c.arc(sx, -40, 8, 0, 7);
      c.fill();
    }
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-33, -36);
    c.quadraticCurveTo(-38, -72, -20 + lx, -88);
    c.quadraticCurveTo(lx, -95, 20 + lx, -88);
    c.quadraticCurveTo(38, -72, 33, -36);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-34, -50);
    c.quadraticCurveTo(0, -45, 34, -50);
    c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.12)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(lx * 0.6, -86);
    c.lineTo(0, -38);
    c.stroke();
    const fl = Math.sin(t * 15),
      fl2 = Math.sin(t * 15 + 1.3),
      sd = -(o.lean || 0) * 12;
    c.fillStyle = '#FFD24A';
    c.beginPath();
    c.moveTo(6 + lx, -88);
    c.quadraticCurveTo(24 + sd, -82 + fl * 5, 36 + sd * 1.5, -72 + fl2 * 7);
    c.lineTo(39 + sd * 1.5, -63 + fl2 * 7);
    c.quadraticCurveTo(24 + sd, -73 + fl * 5, 6 + lx, -79);
    c.closePath();
    c.fill();
    c.fillStyle = '#FFD24A';
    rr(c, -19 + lx, -95, 38, 12, 6);
    c.fill();
    const hx = lx * 1.3,
      hc = o.hair || '#5A3A22';
    c.fillStyle = hc;
    c.beginPath();
    c.ellipse(hx, -100, 18, 10, 0, 0, 7);
    c.fill();
    if (o.pony) {
      const sw = Math.sin(t * 9) * 4 - (o.lean || 0) * 6;
      c.beginPath();
      c.moveTo(hx + 6, -104);
      c.quadraticCurveTo(hx + 26 + sw, -92, hx + 18 + sw * 1.5, -66);
      c.quadraticCurveTo(hx + 12 + sw, -80, hx - 2, -98);
      c.fill();
      c.strokeStyle = '#FF5FA8';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(hx + 10, -100);
      c.quadraticCurveTo(hx + 22 + sw, -88, hx + 17 + sw * 1.5, -72);
      c.stroke();
    } else {
      c.beginPath();
      c.moveTo(hx - 17, -102);
      c.quadraticCurveTo(hx - 20, -84, hx - 14, -74);
      c.lineTo(hx + 14, -74);
      c.quadraticCurveTo(hx + 20, -84, hx + 17, -102);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,.15)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(hx - 5, -98);
      c.lineTo(hx - 6, -76);
      c.moveTo(hx + 5, -98);
      c.lineTo(hx + 6, -76);
      c.stroke();
    }
    c.fillStyle = shade(col, -0.25);
    c.beginPath();
    c.arc(hx, -110, 19, Math.PI, 0);
    c.lineTo(19 + hx, -104);
    c.lineTo(-19 + hx, -104);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)';
    c.beginPath();
    c.arc(hx - 6, -118, 6, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    rr(c, -20 + hx, -108, 40, 10, 5);
    c.fill();
    c.beginPath();
    c.arc(hx - lx * 0.5, -132, 8, 0, 7);
    c.fill();
    c.restore();
  }

  /* the track */
  function build(S) {
    const segs = [],
      last = () => (segs.length ? segs[segs.length - 1].p2.w.y : 0);
    const add = (cu, y) => {
      const n = segs.length;
      segs.push({
        i: n,
        p1: { w: { y: last(), z: n * SEG }, s: {} },
        p2: { w: { y, z: (n + 1) * SEG }, s: {} },
        curve: cu,
        sp: [],
      });
    };
    const eIn = (a, b, p) => a + (b - a) * p * p,
      eIO = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
    const road = (en, ho, le, cu, hi) => {
      const y0 = last(),
        y1 = y0 + hi * SEG,
        T = en + ho + le;
      for (let i = 0; i < en; i++) add(eIn(0, cu, i / en), eIO(y0, y1, i / T));
      for (let i = 0; i < ho; i++) add(cu, eIO(y0, y1, (en + i) / T));
      for (let i = 0; i < le; i++) add(eIO(cu, 0, i / le), eIO(y0, y1, (en + ho + i) / T));
    };
    road(0, 40, 0, 0, 0);
    road(25, 50, 25, 3, -16);
    road(20, 30, 20, 0, 10);
    road(25, 40, 25, 5, -20);
    road(15, 15, 15, 4, 0);
    road(15, 15, 15, -4, 0);
    road(30, 80, 30, 0, -40);
    road(25, 60, 25, 6, 22);
    road(20, 40, 20, -2, -14);
    for (let i = 0; i < 4; i++) road(10, 10, 10, 0, i % 2 ? -9 : 9);
    road(25, 70, 25, 4, 10);
    road(20, 30, 20, 2.5, 0);
    road(30, 40, 30, 0, -last() / SEG);
    const N = segs.length;
    let sd = 99;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const put = (n, k, x, w, solid) => segs[n % N].sp.push({ k, x, w, solid: !!solid });
    const zone = n =>
      n < 150 || n > 990 ? 'town' : n >= 420 && n < 560 ? 'candy' : n >= 560 && n < 700 ? 'village' : 'forest';
    const HOUSES = ['houseR', 'houseT', 'houseC', 'houseP'],
      SHOPS = ['shopToy', 'shopCocoa', 'shopSweet'];
    for (let n = 0; n < N; n++) {
      const s = segs[n],
        cu = s.curve,
        z = zone(n),
        sd = () => (r() < 0.5 ? -1 : 1);
      if (Math.abs(cu) >= 2.5 && n % 6 === 0) put(n, 'cane', -Math.sign(cu) * 1.12, 0.14, 1);
      if (Math.abs(cu) >= 3.5 && n % 9 === 3) put(n, cu > 0 ? 'chevR' : 'chevL', -Math.sign(cu) * 1.3, 0.42, 1);
      if (z === 'town' || z === 'village') {
        if (n % 12 === 0 && n > 12)
          for (const side of [-1, 1])
            if (!(Math.abs(cu) >= 3.5 && side === -Math.sign(cu)))
              put(
                n + (side > 0 ? 6 : 0),
                (z === 'town' && r() < 0.45 ? SHOPS : HOUSES)[
                  Math.floor(r() * (z === 'town' && r() < 0.45 ? 3 : 4)) % 4
                ] || 'houseR',
                side * (2.0 + r() * 0.3),
                1.35,
                1,
              );
        if (n % 12 === 9) {
          put(n, 'lamp', -1.18, 0.13, 1);
          put(n, 'lamp', 1.18, 0.13, 1);
        }
        if (n % 3 === 0 && r() < 0.6) put(n, 'pine' + (1 + Math.floor(r() * 3)), sd() * (3.2 + r() * 3), 0.6, 0);
        if (r() < 0.04) put(n, r() < 0.5 ? 'gifts' : 'snowman', sd() * (1.4 + r() * 0.2), 0.4, 1);
      } else if (z === 'candy') {
        if (n % 4 === 0)
          put(n, ['lolly1', 'lolly2', 'lolly3'][Math.floor(r() * 3)], sd() * (1.45 + r() * 1.2), 0.5 + r() * 0.15, 1);
        if (n % 7 === 2) put(n, 'gum', sd() * (1.5 + r() * 1.4), 0.5, 1);
        if (n % 10 === 5) {
          put(n, 'gcane', -1.3, 0.3, 1);
          put(n, 'gcane', 1.3, 0.3, 1);
        }
        if (n % 3 === 0 && r() < 0.5) put(n, 'pine' + (1 + Math.floor(r() * 3)), sd() * (3.5 + r() * 3), 0.6, 0);
      } else {
        if (n % 3 === 0)
          for (const side of [-1, 1])
            if (r() < 0.72)
              put(n, ['pine1', 'pine2', 'pine3'][Math.floor(r() * 3)], side * (1.4 + r() * 2.8), 0.5 + r() * 0.35, 1);
        if (n % 2 === 1 && r() < 0.35) put(n, 'pine' + (1 + Math.floor(r() * 3)), sd() * (4.2 + r() * 3), 0.7, 0);
        if (n % 25 === 0) {
          put(n, 'lamp', -1.16, 0.13, 1);
          put(n, 'lamp', 1.16, 0.13, 1);
        }
        if (n % 17 === 8 && r() < 0.7) put(n, 'rock', sd() * (1.28 + r() * 0.3), 0.3, 1);
        if (r() < 0.02) put(n, 'snowman', sd() * (1.5 + r() * 1.5), 0.38, 1);
        if (n % 140 === 70) put(n, HOUSES[Math.floor(r() * 4)], sd() * (2.4 + r()), 1.15, 1);
      }
    }
    for (const [n, x] of [
      [56, -2.25],
      [1070, 2.3],
    ])
      put(n, 'bigTree', x, 1.25, 1);
    const bb = billboard(
        `${S.names[((S.pub && S.pub.P) || [])[0]] || S.names.p1} vs ${S.names[((S.pub && S.pub.P) || [])[1]] || S.names.p2}`,
        'Lavi Games',
      ),
      bb2 = billboard('Merry Christmas!', 'Candy Cane Mountain');
    for (const [n, x, img] of [
      [30, -1.75, bb],
      [300, 1.8, bb2],
      [620, -1.8, bb],
      [900, 1.8, bb2],
    ]) {
      const o = { k: 'bb', img, x, w: 1.05, solid: true };
      segs[n].sp.push(o);
      bmp(o, 'img');
    }
    for (const [n, x] of [
      [335, -0.5],
      [360, 0.45],
      [385, -0.2],
    ])
      (put(n, 'snowman', x, 0.3, 1), (segs[n].onroad = 1));
    for (const n of [60, 150, 300, 470, 610, 760, 880, 1010])
      if (segs[n])
        segs[n].boxes = [-0.66, -0.22, 0.22, 0.66].map(x => ({
          x,
          gone: {},
        })); /* 8 rows a lap; gone per seat for every racer */
    for (let n = 70; n < N - 30; n += 85) {
      const x = [-0.55, 0, 0.55][Math.floor(r() * 3)],
        dx = (r() - 0.5) * 0.08;
      for (let k = 0; k < 6; k++) segs[n + k * 2].canes = [{ x: x + dx * k, id: n * 10 + k }];
    }
    for (let n = 160; n < N; n += 230) if (n < 420 || n >= 560) segs[n].arch = 1;
    for (let n = 432; n < 560; n += 32) segs[n].arch = 2;
    for (const [n, x] of [
      [100, 0],
      [255, 0.45],
      [420, -0.45],
      [560, 0],
      [700, 0.4],
      [880, -0.4],
      [1060, 0],
    ])
      for (let k = 0; k < 4; k++) segs[n + k].pad = x;
    segs[LINE].line = 1;
    /* ramps */ {
      const free = n => {
        for (let k = -6; k <= 18; k++) {
          const q = segs[(n + k + N) % N];
          if (Math.abs(q.curve) > 1.2 || q.pad !== undefined || q.boxes || q.canes || q.arch || q.onroad || q.line)
            return false;
        }
        return Math.abs(n - LINE) > 60;
      };
      for (const t0 of [188, 440, 790, 1030])
        for (let n = t0; n < t0 + 30 && n < N - 30; n++)
          if (free(n)) {
            segs[n].ramp = 1;
            break;
          }
    }
    return segs;
  }

  /* game */
  const lookOf = n => (/krystal/i.test(n || '') ? { hair: '#E9C47E', pony: 1 } : { hair: '#6B4226' });
  function init(S) {
    if (!window.__xwarm) loadArt();
    const P = (S && S.pub && S.pub.P) || ['p1', 'p2'],
      names = (S && S.names) || { p1: 'P1', p2: 'P2' },
      fill = f => Object.fromEntries(P.map(x => [x, f(x)]));
    const segs = build({ names }),
      N = segs.length,
      LEN = N * SEG;
    const tc = segs.reduce((a, s) => a + s.curve, 0) || 1,
      hk = (2 * Math.PI) / tc;
    let hd = 0,
      mx = 0,
      my = 0;
    const map = [];
    for (const s of segs) {
      hd += s.curve * hk;
      mx += Math.sin(hd);
      my -= Math.cos(hd);
      map.push([mx, my]);
    }
    const ex = map[N - 1][0],
      ey = map[N - 1][1];
    map.forEach((p, i) => {
      p[0] -= (ex * i) / (N - 1);
      p[1] -= (ey * i) / (N - 1);
    });
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const [a, b] of map) {
      x0 = Math.min(x0, a);
      x1 = Math.max(x1, a);
      y0 = Math.min(y0, b);
      y1 = Math.max(y1, b);
    }
    const G = {
      P,
      segs,
      N,
      LEN,
      map,
      mb: [x0, x1, y0, y1],
      names,
      col: fill(x => E.colOf(x, names)),
      look: fill(x => lookOf(names[x])),
      sc: fill(() => 0),
      stats: {},
      t: 0,
      haz: [],
      proj: [],
      pops: fill(() => []),
      sides: {},
      sky: null,
      done: 0,
    };
    if (P.length > 2 && DRAW > 110) DRAW = 110; /* more views: a little less draw distance */
    P.forEach((s, i) => {
      const back = P.length > 2 ? Math.floor(i / 2) * SEG * 0.9 : 0;
      G.sides[s] = {
        z: back ? LEN - back : 0 /* starting grid, two by two; a row behind the line starts on the last lap's wrap */,
        x:
          P.length > 2
            ? i % 2
              ? 0.62
              : -0.62
            : s === 'p1'
              ? -0.62
              : 0.62 /* wider grid: riders don't pile up at the start */,
        v: 0,
        steer: 0,
        hold: 0,
        drift: null,
        boost: 0,
        spin: 0,
        spinA: 0,
        inv: 0,
        item: null,
        roul: 0,
        canes: 0,
        got: new Set(),
        lapN: 0,
        fin: 0,
        crashCD: 0,
        lean: 0,
        hop: 0,
        shake: 0,
        bg: 0,
        pt: [],
        place: i + 1,
        lapZ: -(LINE * SEG - PZ) - back,
        wraps: back ? -1 : 0,
      };
    });
    stats(G);
    window.__sled = G;
    try {
      window.Sled3D && Sled3D.warm();
    } catch (error) {
      report(error);
    }
    return G;
  }
  const findSeg = (G, z) => G.segs[Math.floor(z / SEG) % G.N];
  function stats(G) {
    const st = { place: {}, lap: {}, item: {}, fin: {}, hit: {}, dr: {} };
    for (const s of G.P) {
      const d = G.sides[s];
      st.place[s] = d.place;
      st.lap[s] = clamp(d.lapN, 1, LAPS);
      st.item[s] = d.roul > 0 ? '?' : d.item;
      st.fin[s] = d.fin ? 1 : 0;
      st.hit[s] = d.hits || 0;
      st.dr[s] = d.drift ? (d.drift.t >= 2.4 ? 3 : d.drift.t >= 1.5 ? 2 : d.drift.t >= 0.8 ? 1 : 0) : 0;
    }
    if (G.sum) st.sum = G.sum;
    const j = JSON.stringify(st);
    if (j !== G.statsJ) {
      G.statsJ = j;
      G.stats = st;
    }
  }
  function pop(G, s, txt, col, size) {
    const lp = G.pops[s][G.pops[s].length - 1];
    if (lp && lp.s === txt && lp.t < 0.6) {
      lp.t = 0;
      return;
    }
    /* pop */ while (G.pops[s].length > 1) G.pops[s].shift(); /* pops */
    G.pops[s].push({ s: txt, t: 0, col: col || '#FFD24A', size: size || 64 });
  }
  function spinOut(G, s, why) {
    const d = G.sides[s];
    if (d.inv > 0 || d.spin > 0 || d.fin) return false;
    d.spin = 0.95;
    d.hits = (d.hits || 0) + 1;
    d.v *= 0.35;
    d.drift = null;
    d.boost = 0;
    d.shake = 0.5;
    d.lost = Math.min(3, d.canes);
    d.canes -= d.lost;
    d.lostT = G.t;
    sfx('buzz', s);
    pop(G, s, why || 'SPLAT!', '#FF6B8A');
    return true;
  }
  function giveItem(G, s) {
    const d = G.sides[s],
      lead = d.place === 1,
      gap = Math.abs(Math.max(...G.P.map(x => G.sides[x].lapZ)) - d.lapZ) / G.LEN;
    const w = lead
      ? { snowball: 40, coal: 45, rocket: 15, cocoa: 0 }
      : gap > 0.12
        ? { snowball: 20, coal: 5, rocket: 35, cocoa: 40 }
        : { snowball: 35, coal: 10, rocket: 35, cocoa: 20 };
    let r = Math.random() * 100;
    for (const k in w) {
      r -= w[k];
      if (r <= 0) return k;
    }
    return 'rocket';
  }
  function input(G, m) {
    const d = G.sides[m.s];
    if (!d) return;
    if (m.a === 'steer') d.steer = clamp(+m.v || 0, -1, 1);
    if (m.a === 'item' && d.item && !d.fin) {
      const it = d.item;
      d.item = null;
      const byPl = pl => G.P.find(x => G.sides[x].place === pl),
        o =
          byPl(d.place - 1) ||
          byPl(d.place + 1) ||
          G.P.find(x => x !== m.s); /* snowball goes for the sled just ahead */
      if (it === 'rocket') {
        d.boost = Math.max(d.boost, 1.6);
        sfx('whoosh');
        pop(G, m.s, 'ROCKET!', '#FF9A3D');
      }
      if (it === 'cocoa') {
        d.inv = 6;
        sfx('win');
        pop(G, m.s, 'HOT COCOA!', '#FFB070');
      }
      if (it === 'coal') {
        G.haz.push({ z: (d.z - SEG * 2 + G.LEN) % G.LEN, x: d.x, ttl: 30, by: m.s });
        sfx('pop');
      }
      if (it === 'snowball') {
        G.proj.push({
          z: (d.z + PZ + SEG) % G.LEN,
          x: d.x,
          v: Math.max(d.v, MAX * 0.6) + MAX * 0.9,
          by: m.s,
          ttl: 3.2,
          tg: o,
        });
        sfx('whoosh');
      }
      stats(G);
    }
  }
  function step(G, dt, S) {
    G.t += dt;
    const L2 = G.LEN;
    const leadZ = Math.max(...G.P.map(x => G.sides[x].lapZ));
    for (const s of G.P) {
      const d = G.sides[s],
        o = { lapZ: leadZ },
        seg = findSeg(G, d.z + PZ),
        pct = d.v / MAX,
        dx = dt * 2 * pct * (d.air > 0 ? 0.35 : 1); /* less steering in the air */
      let st = d.steer;
      if (d.fin) st = clamp(-d.x * 2 - seg.curve * 0.15, -1, 1);
      if (d.spin > 0) {
        d.spin -= dt;
        d.spinA += dt * 14;
        st = 0;
        if (d.spin <= 0) d.spinA = 0;
      }
      const off = Math.abs(d.x) > 1.02;
      // auto drift: hold a turn for a moment at speed
      if (!d.drift) {
        if (Math.abs(st) >= 0.7 && pct > 0.55 && d.spin <= 0 && !off && !d.fin) {
          d.hold += dt;
          if (d.hold > 0.3) {
            d.drift = { dir: Math.sign(st), t: 0 };
            d.hop = 0.16;
          }
        } else d.hold = 0;
      } else {
        {
          const ot = d.drift.t;
          d.drift.t += dt;
          for (const th of [0.8, 1.5, 2.4]) if (ot < th && d.drift.t >= th) sfx('tick');
        }
        const end =
          Math.abs(st) < 0.25 ||
          (Math.sign(st) === -d.drift.dir && Math.abs(st) > 0.9 && d.drift.t > 0.25) ||
          off ||
          pct < 0.35 ||
          d.spin > 0;
        if (end) {
          const t = d.drift.t,
            tier = t >= 2.4 ? 3 : t >= 1.5 ? 2 : t >= 0.8 ? 1 : 0;
          if (tier && !off && d.spin <= 0) {
            d.boost = Math.max(d.boost, [0, 0.55, 0.95, 1.4][tier]);
            pop(
              G,
              s,
              ['', 'BOOST!', 'SUPER BOOST!', 'ULTRA BOOST!'][tier],
              ['', '#7FD3FF', '#FFAE3D', '#FF5FB8'][tier],
              52 + tier * 6,
            );
            sfx('whoosh', s);
          }
          d.drift = null;
          d.hold = 0;
        }
      }
      if (d.hop > 0) d.hop = Math.max(0, d.hop - dt);
      if (d.drift) {
        const hold = Math.sign(seg.curve) === d.drift.dir ? Math.abs(seg.curve) * pct * 0.17 : 0;
        d.x += d.drift.dir * (hold + 0.22 + st * d.drift.dir * 0.32) * dx;
      } else d.x += st * dx * 1.25;
      d.x -= dx * pct * seg.curve * (d.drift ? 0.17 : 0.3);
      d.lean = lerp(d.lean, d.drift ? d.drift.dir * 1.25 + st * 0.2 : st, Math.min(1, dt * 8));
      // speed
      const ahead = d.lapZ < o.lapZ,
        gap = (o.lapZ - d.lapZ) / L2,
        rubber = ahead && !d.fin ? Math.min(0.12, gap * 0.6) : 0;
      /* pack stays together: trailers catch up, a runaway leader eases off */ let ease = 0;
      if (!ahead && !d.fin && G.P.length > 1) {
        const z2 = Math.max(...G.P.filter(x => x !== s).map(x => G.sides[x].lapZ)),
          g2 = (d.lapZ - z2) / L2;
        if (g2 > 0.04) ease = Math.min(0.05, (g2 - 0.04) * 0.6);
      }
      let top = MAX * (1 + d.canes * 0.007 + rubber - ease + (d.inv > 0 ? 0.14 : 0));
      if (d.fin) top = MAX * 0.45;
      if (off && d.inv <= 0) top = MAX * (d.boost > 0 ? 0.7 : 0.38);
      if (d.boost > 0) {
        d.boost -= dt;
        top = Math.max(top, MAX * 1.32);
        d.v = Math.min(top, d.v + MAX * 1.6 * dt);
      }
      if (d.inv > 0) d.inv -= dt;
      if (d.v < top) d.v = Math.min(top, d.v + ACC * dt * (1 - pct * 0.35));
      else d.v = Math.max(top, d.v - (off ? MAX * 1.2 : MAX * 0.5) * dt);
      d.z += d.v * dt;
      if (d.z >= L2) d.z -= L2;
      if (Math.abs(d.x) > WALL) {
        d.x = Math.sign(d.x) * WALL;
        if (d.wallCD <= 0 || d.wallCD === undefined) {
          d.wallCD = 0.35;
          d.v *= 0.88;
          d.shake = Math.max(d.shake, 0.15);
          if (G.t - (d.thudT || -9) > 0.5) {
            d.thudT = G.t;
            sfx('pop', s);
          }
        }
      }
      if (d.wallCD > 0) d.wallCD -= dt;
      // race progress: lap N starts when the sled crosses the line
      const raw = (d.wraps || 0) * L2 + d.z;
      if (d.zPrev !== undefined && d.z < d.zPrev - L2 / 2) d.wraps = (d.wraps || 0) + 1;
      d.zPrev = d.z;
      const lz = (d.wraps || 0) * L2 + d.z - (LINE * SEG - PZ);
      d.lapZ = d.fin ? d.lapZ : lz;
      const lapN = Math.floor(lz / L2) + 1;
      if (lapN > d.lapN && !d.fin) {
        if (lapN > LAPS) {
          d.fin = G.t;
          d.lapZ = LAPS * L2;
          sfx('win');
          pop(G, s, 'FINISH!', '#FFD24A', 96);
          d.item = null;
          d.roul = 0;
        } else if (d.lapN >= 1) {
          pop(G, s, lapN === LAPS ? 'FINAL LAP!' : 'LAP ' + lapN, lapN === LAPS ? '#FF5FB8' : '#fff', 80);
          sfx('ding', s);
          d.got.clear();
        }
        d.lapN = Math.min(LAPS, lapN);
      }
      // things on the track at the sled
      const ps = findSeg(G, d.z + PZ);
      if (d.crashCD > 0) d.crashCD -= dt;
      for (const sp of ps.sp)
        if (
          sp.solid &&
          !(d.air > 0) &&
          d.crashCD <= 0 &&
          Math.abs(sp.x - d.x) < sp.w * 0.3 + 0.1 &&
          (Math.abs(d.x) > 1 || ps.onroad)
        ) {
          d.crashCD = 0.7;
          d.shake = 0.45;
          if (d.inv > 0) {
            sfx('pop', s);
            pop(G, s, 'SMASH!', '#FFB070', 52);
          } else if (ps.onroad) spinOut(G, s, 'BONK!');
          else {
            d.v = MAX * 0.16;
            d.drift = null;
            d.x += sp.x > d.x ? -0.15 : 0.15;
            sfx('buzz', s);
            if (G.t - (d.bonkT || -9) > 2.5) {
              d.bonkT = G.t;
              pop(G, s, 'BONK!', '#FF6B8A', 56);
            }
          }
        }
      if (ps.ramp && G.d3 && !d.fin && !(d.air > 0) && d.spin <= 0 && pct > 0.3 && G.t - (d.rampT || -9) > 1) {
        d.rampT = G.t;
        d.airT = 0.55 + pct * 0.35;
        d.air = d.airT;
        d.trick = 0;
        d.trickDir = 0;
        sfx('whoosh', s);
      } /* jump */
      if (d.air > 0) {
        d.air -= dt;
        if (!d.trick && Math.abs(d.steer) > 0.6 && d.airT - d.air > 0.06 && d.air > 0.12) {
          d.trick = 1;
          d.trickDir = Math.sign(d.steer);
          d.trickT = G.t;
          sfx('jingle', s);
        }
        if (d.air <= 0) {
          d.air = 0;
          d.landT = G.t;
          d.shake = Math.max(d.shake, 0.18);
          sfx('thud', s);
          if (d.trick) {
            d.boost = Math.max(d.boost, 0.9);
            d.trickOk = G.t;
            pop(G, s, 'TRICK!', '#7FD3FF', 60);
            sfx('whoosh', s);
          }
        }
      }
      if (ps.pad !== undefined && !d.fin && Math.abs(ps.pad - d.x) < 0.22 && d.spin <= 0 && G.t - (d.padT || 0) > 0.4) {
        d.padT = G.t;
        if (d.boost < 0.8) {
          d.boost = 0.8;
          pop(G, s, 'DASH!', '#FFAE3D', 56);
          sfx('whoosh', s);
        }
      }
      if (ps.boxes)
        for (const b of ps.boxes)
          if (G.t > (b.gone[s] || 0) && Math.abs(b.x - d.x) < 0.2 && !d.fin) {
            b.gone[s] = G.t + 2.2;
            if (!d.item && d.roul <= 0) {
              d.roul = 1.1;
              sfx('ding', s);
            }
          }
      if (ps.canes)
        for (const cn of ps.canes)
          if (!d.got.has(cn.id) && Math.abs(cn.x - d.x) < 0.2) {
            d.got.add(cn.id);
            if (d.canes < 10) d.canes++;
            sfx('jingle');
            d.caneT = G.t;
          }
      if (d.roul > 0) {
        d.roul -= dt;
        if (d.roul <= 0) {
          d.item = giveItem(G, s);
          sfx('pop');
        }
      }
      d.shake = Math.max(0, d.shake - dt);
      d.bg += seg.curve * pct * dt * 16;
    }
    // sleds bumping each other (every pair)
    for (let i = 0; i < G.P.length; i++)
      for (let j = i + 1; j < G.P.length; j++) {
        const sa = G.P[i],
          sb = G.P[j],
          a = G.sides[sa],
          b = G.sides[sb];
        let dz = b.z - a.z;
        if (dz > G.LEN / 2) dz -= G.LEN;
        if (dz < -G.LEN / 2) dz += G.LEN;
        if (Math.abs(dz) < SEG * 0.7 && Math.abs(a.x - b.x) < 0.3) {
          if (a.inv > 0 && b.inv <= 0) spinOut(G, sb, 'WHAM!');
          else if (b.inv > 0 && a.inv <= 0) spinOut(G, sa, 'WHAM!');
          else {
            const push = a.x < b.x ? -1 : 1;
            a.x += push * 0.035;
            b.x -= push * 0.035;
            if (G.t - (G.bumpT || 0) > 0.4) {
              G.bumpT = G.t;
              sfx('pop');
            }
          }
        }
      }
    // hazards and snowballs
    for (let i = G.haz.length - 1; i >= 0; i--) {
      const h = G.haz[i];
      h.ttl -= dt;
      let hit = h.ttl <= 0;
      for (const s of G.P) {
        const d = G.sides[s];
        let q = d.z + PZ - h.z;
        if (q > G.LEN / 2) q -= G.LEN;
        if (q < -G.LEN / 2) q += G.LEN;
        if (
          !hit &&
          !(d.air > 0) &&
          Math.abs(q) < SEG * 0.6 &&
          Math.abs(d.x - h.x) < 0.24 &&
          !(h.by === s && G.t - (h.t0 || 0) < 1)
        ) {
          hit = true;
          spinOut(G, s, 'COAL!') || pop(G, s, 'SMASH!', '#FFB070', 52);
        }
      }
      if (hit) G.haz.splice(i, 1);
    }
    for (let i = G.proj.length - 1; i >= 0; i--) {
      const p = G.proj[i],
        t = G.sides[p.tg];
      p.ttl -= dt;
      p.z = (p.z + p.v * dt) % G.LEN;
      let q = t.z + PZ - p.z;
      if (q > G.LEN / 2) q -= G.LEN;
      if (q < -G.LEN / 2) q += G.LEN;
      if (q > 0 && q < SEG * 40) p.x += clamp(t.x - p.x, -1, 1) * dt * 1.3;
      if (Math.abs(q) < SEG * 0.8 && Math.abs(p.x - t.x) < 0.27) {
        spinOut(G, p.tg, 'SPLAT!');
        p.ttl = 0;
      }
      if (p.ttl <= 0) G.proj.splice(i, 1);
    }
    if (!G.done) {
      const rk = [...G.P].sort((x, y) => {
        const X = G.sides[x],
          Y = G.sides[y];
        return X.fin && Y.fin ? X.fin - Y.fin : X.fin ? -1 : Y.fin ? 1 : Y.lapZ - X.lapZ;
      });
      rk.forEach((x, i) => (G.sides[x].place = i + 1));
      G.rank = rk;
    } /* places for any number */
    const PTS = [15, 12, 10, 8, 6, 5];
    if (G.done || !G.scT || G.t - G.scT > 0.5) {
      G.scT = G.t;
      for (const s of G.P) {
        const d = G.sides[s];
        G.sc[s] = G.done
          ? PTS[d.place - 1] || 4
          : Math.max(0, Math.min(100, Math.floor((100 * (d.lapZ || 0)) / (LAPS * G.LEN))));
      }
    }
    if (!G.done) {
      const f = G.P.map(x => G.sides[x].fin).filter(Boolean),
        first = f.length ? Math.min(...f) : 0;
      if (f.length === G.P.length || (f.length && G.t - first > (G.P.length > 2 ? 15 : 10)) || G.t > 170) {
        const rk = G.rank,
          w = rk[0],
          W2 = G.sides[w];
        if (G.P.length === 2) {
          const l = rk[1],
            L3 = G.sides[l];
          G.sum = L3.fin
            ? `${G.names[w]} won by ${(L3.fin - W2.fin).toFixed(1)} seconds`
            : `${G.names[w]} crossed the line first`;
        } else G.sum = `${G.names[w]} won the race! ` + rk.map((x, i) => `${ORD[i + 1]} ${G.names[x]}`).join(', ');
        G.done = 3.2;
        rk.forEach((x, i) => (G.sc[x] = PTS[i] || 4));
      }
    }
    stats(G);
    G.rep = (G.rep || 0) + dt;
    if (G.rep > 0.5) {
      G.rep = 0;
      G.report = true;
    }
  }

  /* drawing */
  function skyArt() {
    const c0 = document.createElement('canvas');
    c0.width = 1600;
    c0.height = HY + 40;
    const c = c0.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, HY + 40);
    g.addColorStop(0, '#0d1640');
    g.addColorStop(0.45, '#1b2a66');
    g.addColorStop(0.78, '#33508f');
    g.addColorStop(1, '#8FA9D6');
    /* sky */ c.fillStyle = g;
    c.fillRect(0, 0, 1600, HY + 40);
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 180; i++) {
      c.globalAlpha = 0.3 + r() * 0.7;
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(r() * 1600, r() * HY * 0.55, r() * 1.8 + 0.4, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    for (let k = 0; k < 0; k++) {
      c.globalAlpha = 0.16;
      c.strokeStyle = k ? '#FF8FD0' : '#7DFFC8';
      c.lineWidth = 26;
      c.beginPath();
      for (let x = -20; x <= 1620; x += 20) c.lineTo(x, 60 + k * 30 + Math.sin((x * Math.PI) / 400 + k) * 22);
      c.stroke();
    }
    c.globalAlpha = 1;
    return c0;
  }
  function moon(c) {
    const mg = c.createRadialGradient(470, 120, 10, 470, 120, 80);
    mg.addColorStop(0, 'rgba(255,250,230,.6)');
    mg.addColorStop(1, 'rgba(255,250,230,0)');
    c.fillStyle = mg;
    c.fillRect(390, 40, 160, 160);
    c.fillStyle = '#FFF8E6';
    c.beginPath();
    c.arc(470, 120, 30, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(200,190,170,.35)';
    c.beginPath();
    c.arc(460, 112, 7, 0, 7);
    c.arc(480, 130, 5, 0, 7);
    c.fill();
  }
  function pano() {
    const sk = skyArt(),
      m = mountains(),
      h = hills(),
      c0 = document.createElement('canvas');
    c0.width = 1600;
    c0.height = HY + 50;
    const c = c0.getContext('2d');
    c.drawImage(sk, 0, 0);
    c.drawImage(m, 0, HY - 230);
    c.save();
    c.translate(700, HY - 52);
    c.scale(0.62, 0.62);
    castle(c, 0, 0);
    c.restore();
    c.drawImage(h, 0, HY - 120);
    townLine(c);
    return c0;
  }
  function castle(c, x, by) {
    const g = c.createRadialGradient(x, by - 40, 5, x, by - 40, 120);
    g.addColorStop(0, 'rgba(255,220,150,.45)');
    g.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = g;
    c.fillRect(x - 130, by - 170, 260, 200);
    c.fillStyle = '#4A4F8A';
    c.fillRect(x - 50, by - 60, 100, 60);
    for (const [tx, th] of [
      [-56, 95],
      [-20, 120],
      [20, 105],
      [56, 80],
    ]) {
      c.fillRect(x + tx - 10, by - th, 20, th);
      c.beginPath();
      c.moveTo(x + tx - 14, by - th);
      c.lineTo(x + tx, by - th - 30);
      c.lineTo(x + tx + 14, by - th);
      c.fill();
      c.fillStyle = '#F4F1FF';
      c.beginPath();
      c.moveTo(x + tx - 6, by - th - 17);
      c.lineTo(x + tx, by - th - 30);
      c.lineTo(x + tx + 6, by - th - 17);
      c.fill();
      c.fillStyle = '#FFD27A';
      c.fillRect(x + tx - 3, by - th + 14, 6, 9);
      c.fillStyle = '#4A4F8A';
    }
    c.fillStyle = '#FFD27A';
    for (let i = 0; i < 6; i++) c.fillRect(x - 40 + i * 15, by - 40, 6, 9);
    c.fillStyle = '#FF4F7B';
    c.beginPath();
    c.moveTo(x - 20, by - 150);
    c.lineTo(x - 20, by - 162);
    c.lineTo(x - 8, by - 156);
    c.fill();
  }
  function townLine(c) {
    let s = 77;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) {
      const x = r() * 1600,
        w = 14 + r() * 16,
        h = 12 + r() * 14,
        by = HY + 4 + Math.sin(x / 140) * 10 + r() * 14;
      c.fillStyle = '#5A5E9A';
      c.fillRect(x, by - h, w, h);
      c.beginPath();
      c.moveTo(x - 3, by - h);
      c.lineTo(x + w / 2, by - h - w * 0.5);
      c.lineTo(x + w + 3, by - h);
      c.fill();
      c.fillStyle = '#F4F7FF';
      c.beginPath();
      c.moveTo(x - 3, by - h);
      c.lineTo(x + w / 2, by - h - w * 0.5);
      c.lineTo(x + w + 3, by - h);
      c.lineTo(x + w + 3, by - h + 2);
      c.lineTo(x - 3, by - h + 2);
      c.fill();
      c.fillStyle = '#FFD27A';
      c.fillRect(x + w * 0.25, by - h * 0.6, 3, 4);
      if (w > 20) c.fillRect(x + w * 0.65, by - h * 0.6, 3, 4);
    }
  }
  function layer(h, f) {
    const c0 = document.createElement('canvas');
    c0.width = 1600;
    c0.height = h;
    f(c0.getContext('2d'), h);
    return c0;
  }
  function mountains() {
    return layer(260, (c, h) => {
      let sd = 21;
      const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const peak = (x0, ph, wl, wr, lit, dark, capLit, capDark) => {
        for (const x of [x0 - 1600, x0, x0 + 1600]) {
          if (x + wr < 0 || x - wl > 1600) continue;
          const top = h - ph;
          c.fillStyle = lit;
          c.beginPath();
          c.moveTo(x - wl, h);
          c.lineTo(x, top);
          c.lineTo(x + wr, h);
          c.fill();
          c.fillStyle = dark;
          c.beginPath();
          c.moveTo(x, top);
          c.lineTo(x + wr, h);
          c.lineTo(x + wr * 0.12, h);
          c.quadraticCurveTo(x + wr * 0.2, top + ph * 0.5, x, top);
          c.fill();
          const k = 0.3 + r() * 0.08,
            lx = x - wl * k,
            ly = top + ph * k,
            rx = x + wr * k,
            ry = top + ph * k,
            n = 6;
          const cap = [];
          for (let i = 0; i <= n; i++) {
            const u = i / n,
              xx = lx + (rx - lx) * u,
              dip = (i % 2 ? 0.18 : -0.04) * ph * k + r() * ph * 0.05;
            cap.push([xx, ly + dip]);
          }
          c.fillStyle = capLit;
          c.beginPath();
          c.moveTo(x, top);
          c.lineTo(lx, ly);
          for (const [xx, yy] of cap) c.lineTo(xx, yy);
          c.lineTo(rx, ry);
          c.closePath();
          c.fill();
          c.fillStyle = capDark;
          c.beginPath();
          c.moveTo(x, top);
          c.lineTo(rx, ry);
          for (let i = cap.length - 1; i >= 0; i--) {
            if (cap[i][0] < x + wr * 0.1) break;
            c.lineTo(cap[i][0], cap[i][1]);
          }
          c.lineTo(x + wr * 0.08, top + ph * k * 0.9);
          c.quadraticCurveTo(x + wr * 0.06, top + ph * 0.15, x, top);
          c.fill();
        }
      };
      // far hazy range, then a nearer, deeper range
      for (let i = 0; i < 9; i++) {
        const ph = 130 + r() * 90;
        peak(
          i * 178 + r() * 60,
          ph,
          ph * (0.95 + r() * 0.5),
          ph * (0.95 + r() * 0.5),
          '#BDB6E6',
          '#A49CD6',
          '#F7F5FF',
          '#DCD6F4',
        );
      }
      for (let i = 0; i < 7; i++) {
        const ph = 80 + r() * 70;
        peak(
          i * 229 + 90 + r() * 70,
          ph,
          ph * (1.1 + r() * 0.5),
          ph * (1.1 + r() * 0.5),
          '#8F98D8',
          '#737CC0',
          '#FFFFFF',
          '#D4D8F2',
        );
      }
      const g = c.createLinearGradient(0, h - 70, 0, h);
      g.addColorStop(0, 'rgba(232,236,250,0)');
      g.addColorStop(1, 'rgba(232,236,250,.85)');
      c.fillStyle = g;
      c.fillRect(0, h - 70, 1600, 70);
    });
  }
  function hills() {
    return layer(170, (c, h) => {
      let s = 8;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#E8ECFA';
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= 1600; x += 20) c.lineTo(x, 80 + Math.sin(x / 140) * 22 + Math.sin(x / 53) * 8);
      c.lineTo(1600, h);
      c.fill();
      for (let i = 0; i < 70; i++) {
        const x = r() * 1600,
          y = 74 + Math.sin(x / 140) * 22 + r() * 30,
          k = 0.5 + r() * 0.7;
        c.fillStyle = '#3F5C8F';
        c.beginPath();
        c.moveTo(x, y - 46 * k);
        c.lineTo(x + 15 * k, y);
        c.lineTo(x - 15 * k, y);
        c.fill();
        c.fillStyle = '#F4F7FF';
        c.beginPath();
        c.moveTo(x, y - 46 * k);
        c.lineTo(x + 6 * k, y - 28 * k);
        c.lineTo(x - 6 * k, y - 28 * k);
        c.fill();
      }
    });
  }
  const ART = { sky: null };
  const FOG = [203, 214, 242],
    FC = {};
  const fc = (hex, f) => {
    const q = Math.round(f * 24),
      k = hex + q;
    let v = FC[k];
    if (!v) {
      const n = parseInt(hex.slice(1), 16),
        m = q / 24;
      v = FC[k] =
        `rgb(${Math.round(lerp(n >> 16, FOG[0], m))},${Math.round(lerp((n >> 8) & 255, FOG[1], m))},${Math.round(lerp(n & 255, FOG[2], m))})`;
    }
    return v;
  };
  function project(p, cx, cy, cz) {
    const z = p.w.z - cz;
    p.s.sc = camD / z;
    p.s.x = VW / 2 + p.s.sc * -cx * XS;
    p.s.y = HY - (p.s.sc * (p.w.y - cy) * VH) / 2;
    p.s.w = p.s.sc * RW * XS;
    p.cz = z;
  }
  function poly(c, x1, y1, w1, x2, y2, w2, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x1 - w1, y1);
    c.lineTo(x2 - w2, y2);
    c.lineTo(x2 + w2, y2);
    c.lineTo(x1 + w1, y1);
    c.closePath();
    c.fill();
  }
  function view(c, G, s, t, dt, S) {
    const d = G.sides[s],
      segs = G.segs,
      N = G.N;
    if (!d) return; /* guard: solo first frame */
    if (!ART.sky) {
      ART.sky = pano();
      bmp(ART, 'sky');
    }
    const base = findSeg(G, d.z),
      bp = (d.z % SEG) / SEG,
      ps = findSeg(G, d.z + PZ),
      pp = ((d.z + PZ) % SEG) / SEG;
    const py = lerp(ps.p1.w.y, ps.p2.w.y, pp);
    const D3 =
      window.Sled3D && Sled3D.on
        ? Sled3D.draw(c, G, s, t, dt, { VW, VH, SEG, PZ, MAX, RW, many: G.P.length > 2 })
        : false;
    G.d3 = !!D3;
    if (D3) sl3over(c, G, s, t, d, D3);
    else {
      c.save();
      if (d.shake > 0) c.translate(Math.sin(t * 70) * d.shake * 14, Math.cos(t * 57) * d.shake * 8);
      const off = (img, k, y) => {
        const ox = Math.floor((((d.bg * k) % 1600) + 1600) % 1600),
          w1 = Math.min(VW, 1600 - ox);
        c.drawImage(img, ox, 0, w1, img.height, 0, y, w1, img.height);
        if (w1 < VW) c.drawImage(img, 0, 0, VW - w1, img.height, w1, y, VW - w1, img.height);
      };
      off(ART.sky, 1.6, 0);
      moon(c);
      {
        const fg = c.createLinearGradient(0, HY, 0, HY + 160);
        fg.addColorStop(0, '#E8ECFA');
        fg.addColorStop(1, `rgb(${FOG})`);
        c.fillStyle = fg;
        c.fillRect(0, HY + 30, VW, 200);
      }
      let x = 0,
        dx = -(base.curve * bp),
        maxy = VH;
      for (let n = 0; n < DRAW; n++) {
        const sg = segs[(base.i + n) % N],
          loop = sg.i < base.i,
          cz = d.z - (loop ? G.LEN : 0);
        project(sg.p1, d.x * RW - x, py + CAMH, cz);
        project(sg.p2, d.x * RW - x - dx, py + CAMH, cz);
        x += dx;
        dx += sg.curve;
        sg.clip = maxy;
        sg.n = n;
        const a = sg.p1.s,
          b = sg.p2.s;
        if (sg.p1.cz <= camD || b.y >= a.y || b.y >= maxy) {
          sg.vis = 0;
          continue;
        }
        sg.vis = 1;
        let x1 = a.x,
          y1 = a.y,
          w1 = a.w;
        if (y1 > maxy) {
          const f = (y1 - maxy) / (y1 - b.y);
          x1 = lerp(a.x, b.x, f);
          w1 = lerp(a.w, b.w, f);
          y1 = maxy;
        }
        const alt = Math.floor(sg.i / 3) % 2,
          ri = Math.floor(sg.i / 2) % 2,
          fog = 1 - Math.exp(-((n / DRAW) ** 2) * 3.2);
        c.fillStyle = fc(alt ? '#F6F9FF' : '#EAF0FC', fog);
        c.fillRect(0, b.y, VW, y1 - b.y + 1);
        poly(c, x1, y1, w1 * 1.13, b.x, b.y, b.w * 1.13, fc(ri ? '#E23B4A' : '#FFFFFF', fog));
        if (n < 100) poly(c, x1, y1, w1 * 1.02, b.x, b.y, b.w * 1.02, fc('#9DB2E2', fog));
        poly(c, x1, y1, w1, b.x, b.y, b.w, fc(alt ? '#C7D5F2' : '#BCCBEC', fog));
        if (sg.line) {
          const k = 8;
          for (let r2 = 0; r2 < 2; r2++)
            for (let i = 0; i < k; i++) {
              const u0 = -1 + (i * 2) / k,
                u1 = u0 + 2 / k,
                yy0 = lerp(y1, b.y, r2 / 2),
                yy1 = lerp(y1, b.y, (r2 + 1) / 2),
                xa = lerp(x1, b.x, r2 / 2),
                wa = lerp(w1, b.w, r2 / 2),
                xb = lerp(x1, b.x, (r2 + 1) / 2),
                wb = lerp(w1, b.w, (r2 + 1) / 2);
              c.fillStyle = (i + r2) % 2 ? '#fff' : '#1C1B3A';
              c.beginPath();
              c.moveTo(xa + wa * u0, yy0);
              c.lineTo(xb + wb * u0, yy1);
              c.lineTo(xb + wb * u1, yy1);
              c.lineTo(xa + wa * u1, yy0);
              c.fill();
            }
        } else if (alt && n < 110) {
          for (const u of [-0.34, 0.34])
            poly(c, x1 + w1 * u, y1, w1 * 0.012, b.x + b.w * u, b.y, b.w * 0.012, 'rgba(255,255,255,.75)');
        }
        if (sg.pad !== undefined) {
          const u0 = sg.pad - 0.17,
            u1 = sg.pad + 0.17;
          c.fillStyle = sg.i % 2 ? '#FF9A3D' : '#FFD24A';
          c.beginPath();
          c.moveTo(x1 + w1 * u0, y1);
          c.lineTo(b.x + b.w * u0, b.y);
          c.lineTo(b.x + b.w * u1, b.y);
          c.lineTo(x1 + w1 * u1, y1);
          c.fill();
          c.fillStyle = '#fff';
          const ym = (y1 + b.y) / 2,
            xm = (x1 + b.x) / 2 + ((w1 + b.w) / 2) * sg.pad,
            ww = ((w1 + b.w) / 2) * 0.1;
          c.beginPath();
          c.moveTo(xm - ww, y1);
          c.lineTo(xm, b.y);
          c.lineTo(xm + ww, y1);
          c.lineTo(xm, ym);
          c.fill();
        }
        if (n < 25) {
          let q = sg.i * 9301 + 49297;
          c.fillStyle = 'rgba(120,140,200,.22)';
          for (let k = 0; k < 5; k++) {
            q = (q * 233280 + 12345) % 1e6;
            const u = q / 5e5 - 1,
              v = (q % 997) / 997,
              yy = lerp(y1, b.y, v),
              xx = lerp(x1, b.x, v) + lerp(w1, b.w, v) * u * 0.95,
              rr2 = lerp(w1, b.w, v) * 0.012;
            if (rr2 > 0.4) {
              c.beginPath();
              c.ellipse(xx, yy, rr2 * 2.2, rr2 * 0.6, 0, 0, 7);
              c.fill();
            }
          }
        }
        if (n < 30)
          for (const u of [-0.52, -0.44, 0.44, 0.52, -0.08, 0.0])
            poly(c, x1 + w1 * u, y1, w1 * 0.004, b.x + b.w * u, b.y, b.w * 0.004, 'rgba(140,160,215,.28)');
        if (sg.i % 6 < 3 && n < 45)
          for (const u of [-0.7, 0.7])
            poly(c, x1 + w1 * u, y1, w1 * 0.006, b.x + b.w * u, b.y, b.w * 0.006, 'rgba(120,140,200,.35)');
        maxy = b.y;
      }
      // dynamic things bucketed by segment
      const bucket = {},
        putB = (z, o) => {
          const sg = findSeg(G, z),
            n = (sg.i - base.i + N) % N;
          if (n >= DRAW) return;
          o.pp = (z % SEG) / SEG;
          (bucket[n] = bucket[n] || []).push(o);
        };
      const RV = G.P.filter(x => x !== s);
      let o = RV[0],
        od = G.sides[o],
        bzMin = 1e12;
      for (const x of RV) {
        let q = d.z - G.sides[x].z;
        if (q < 0) q += G.LEN;
        if (q > 0 && q < bzMin && !G.sides[x].fin) {
          bzMin = q;
          o = x;
          od = G.sides[x];
        }
      } /* o = closest sled behind, for the arrow */
      for (const x of RV) putB(G.sides[x].z + PZ, { k: 'rival', s: x });
      for (const h of G.haz) putB(h.z, { k: 'coal', x: h.x });
      for (const p of G.proj) putB(p.z, { k: 'ball', x: p.x });
      for (let n = DRAW - 1; n >= 1; n--) {
        const sg = segs[(base.i + n) % N];
        if (!sg.p1.s.sc || sg.p1.cz <= camD) continue;
        const sc = sg.p1.s.sc,
          clip = sg.clip,
          fogA = n > DRAW * 0.7 ? 1 - (n - DRAW * 0.7) / (DRAW * 0.3) : 1;
        c.globalAlpha = Math.max(0, fogA);
        bank(c, sg, clip, n);
        for (const sp of sg.sp)
          if (sp.k === 'lamp' && n > 3) {
            const X = sg.p1.s.x + sc * sp.x * RW * XS,
              r = sc * RW * XS * 0.35;
            if (r > 2 && sg.p1.s.y < clip + r) {
              const gl = c.createRadialGradient(X, sg.p1.s.y, 1, X, sg.p1.s.y, r);
              gl.addColorStop(0, 'rgba(255,214,140,.45)');
              gl.addColorStop(1, 'rgba(255,214,140,0)');
              c.fillStyle = gl;
              c.beginPath();
              c.ellipse(X, sg.p1.s.y, r, r * 0.35, 0, 0, 7);
              c.fill();
            }
          }
        for (const sp of sg.sp) {
          const img = sp.img || SPR[sp.k];
          const w = sp.w * RW * sc * XS,
            h = (w * img.height) / img.width,
            X = sg.p1.s.x + sc * sp.x * RW * XS - w / 2,
            Y = sg.p1.s.y - h;
          if (n < 4 || h < 7 || (n > 70 && Math.abs(sp.x) > 3) || (n > 100 && sp.k[0] === 'p' && sg.i & 1)) continue;
          const big = n < 7 && h > VH * 0.4;
          if (big) continue;
          drawClip(c, img, X, Y, w, h, clip);
          if (big) c.globalAlpha = Math.max(0, fogA);
        }
        if (sg.arch && n > 7) arch(c, sg, clip, t, G);
        if (sg.line && n > 2) arch(c, sg, clip, t, G, 1);
        if (sg.boxes)
          for (const bx of sg.boxes)
            if (G.t > (bx.gone[s] || 0))
              box(c, sg.p1.s.x + sc * bx.x * RW * XS, sg.p1.s.y, sc * RW * XS * 0.2, t + bx.x, clip);
        if (sg.canes)
          for (const cn of sg.canes)
            if (!d.got.has(cn.id)) {
              const w = 0.12 * RW * sc * XS,
                h = (w * 120) / 56,
                X = sg.p1.s.x + sc * cn.x * RW * XS;
              drawClip(
                c,
                SPR.candy,
                X - w / 2,
                sg.p1.s.y - h - Math.abs(Math.sin(t * 3 + cn.id)) * h * 0.15,
                w,
                h,
                clip,
              );
            }
        if (bucket[n])
          for (const it of bucket[n]) {
            const a = sg.p1.s,
              b = sg.p2.s,
              sx0 = lerp(a.x, b.x, it.pp),
              sy0 = lerp(a.y, b.y, it.pp),
              k = lerp(a.sc, b.sc, it.pp) * RW * XS;
            if (it.k === 'rival') {
              const o = it.s,
                rd = G.sides[o],
                rw = k * 0.28,
                cd = n * SEG + it.pp * SEG - bp * SEG;
              if (cd < SEG * 2.5) continue;
              c.globalAlpha = cd < PZ * 0.8 ? 0.55 : 1;
              rider(c, sx0 + rd.x * k, sy0, rw, {
                ...G.look[o],
                seat: o,
                col: G.col[o],
                lean: rd.lean,
                t,
                spin: rd.spinA,
                hop: rd.hop,
                inv: rd.inv > 0,
              });
              if (rd.drift) sparks(c, sx0 + rd.x * k, sy0, rw, rd, t);
              tag(c, G.names[o], G.col[o], sx0 + rd.x * k, sy0 - rw * 1.5, Math.max(30, Math.min(44, rw * 0.26)));
            }
            if (it.k !== 'rival' && n < 4) continue;
            if (it.k === 'coal') {
              const w = k * 0.24;
              drawClip(c, SPR.coal, sx0 + it.x * k - w / 2, sy0 - w * 0.62, w, w * 0.62, clip);
            }
            if (it.k === 'ball') {
              const r = k * 0.065;
              c.fillStyle = 'rgba(255,255,255,.5)';
              for (let j = 1; j < 5; j++) {
                c.beginPath();
                c.arc(sx0 + it.x * k, sy0 - r * 2.2 + j * r * 0.5, r * (1 - j * 0.18), 0, 7);
                c.fill();
              }
              c.fillStyle = 'rgba(40,50,120,.25)';
              c.beginPath();
              c.ellipse(sx0 + it.x * k, sy0, r, r * 0.3, 0, 0, 7);
              c.fill();
              icon(c, 'snowball', sx0 + it.x * k, sy0 - r * 2.2, r * 1.3);
            }
          }
        c.globalAlpha = 1;
      }
      // rival close behind
      let bz = d.z - od.z;
      if (bz < 0) bz += G.LEN;
      if (bz > 0 && bz < SEG * 30 && !od.fin) {
        const side = od.x < d.x ? -1 : 1;
        c.globalAlpha = 0.9;
        c.fillStyle = G.col[o];
        c.beginPath();
        const ax = VW / 2 + side * 250,
          ay = VH * 0.62;
        c.moveTo(ax + side * 26, ay);
        c.lineTo(ax - side * 6, ay - 20);
        c.lineTo(ax - side * 6, ay + 20);
        c.fill();
        text(c, G.names[o], ax - side * 74, ay, 36, '#fff', 'center', 'rgba(0,0,0,.6)');
        c.globalAlpha = 1;
      }
      for (const p of G.proj)
        if (p.tg === s) {
          let q = d.z + PZ - p.z;
          if (q < 0) q += G.LEN;
          if (q < SEG * 45) {
            const bl = Math.floor(t * 8) % 2;
            c.fillStyle = bl ? '#FF4F7B' : '#fff';
            c.beginPath();
            c.arc(VW / 2, VH - 26, 22, 0, 7);
            c.fill();
            text(c, '!', VW / 2, VH - 25, 34, bl ? '#fff' : '#FF4F7B');
          }
        }
      snowfall(c, t, d);
      // me
      const myY = HY + ((VH / 2) * CAMH * camD) / PZ + 6,
        mw = (0.28 * RW * XS * camD) / PZ;
      if (d.boost > 0 || d.inv > 0) speedLines(c, t, d.inv > 0 ? '#FFD38A' : '#FFFFFF');
      parts(c, d, dt, VW / 2, myY, mw, t);
      rider(c, VW / 2 + d.lean * 10, myY, mw, {
        ...G.look[s],
        seat: s,
        col: G.col[s],
        lean: d.lean,
        t,
        spin: d.spinA,
        hop: d.hop,
        inv: d.inv > 0,
      });
      if (d.drift) sparks(c, VW / 2 + d.lean * 10, myY, mw, d, t);
      if (d.boost > 0) flames(c, VW / 2 + d.lean * 10, myY, mw, t);
      c.restore();
    }
    const hs = G.P.length > 2 ? 1.45 : 1,
      VW0 = VW,
      VH0 = VH;
    if (hs !== 1) {
      c.save();
      c.scale(hs, hs);
      VW /= hs;
      VH /= hs;
    } /* bigger HUD in small views */
    hud(c, G, s, t, S);
    // pops
    const pl = G.pops[s];
    if (D3) pl.length = 0;
    /* quiet */ for (let i = pl.length - 1; i >= 0; i--) {
      const p = pl[i];
      p.t += dt;
      if (p.t > 1.3) {
        pl.splice(i, 1);
        continue;
      }
      const k = p.t < 0.12 ? p.t / 0.12 : 1;
      c.globalAlpha = Math.max(0, Math.min(1, (1.3 - p.t) / 0.4));
      c.save();
      c.translate(VW / 2, VH * 0.3 + (pl.length - 1 - i) * 74 - p.t * 30);
      c.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
      c.rotate(-0.05);
      text(c, p.s, 0, 0, p.size, p.col, 'center', '#1C1B3A');
      c.restore();
      c.globalAlpha = 1;
    }
    // start lights while the TV counts down, then GO
    const pub = S && S.pub,
      ready = pub && pub.phase === 'ready',
      now = window.L && L.now ? L.now() : Date.now();
    G.ready = !!ready; /* ready */
    if (ready || G.t < 1.2) {
      const cnt = ready && pub.dl ? Math.ceil((pub.dl - now) / 1000) : 0,
        go = !ready,
        lx = VW / 2,
        ly = G.d3 ? 118 : 250,
        a = go ? Math.max(0, 1 - Math.max(0, G.t - 0.6) / 0.6) : 1;
      c.save();
      if (G.d3) {
        /* lights only, 62% size, near the top */ c.translate(lx, ly);
        c.scale(0.62, 0.62);
        c.translate(-lx, -ly);
      }
      c.globalAlpha = a;
      c.strokeStyle = '#1C1B3A';
      c.lineWidth = 6;
      c.beginPath();
      if (!G.d3) {
        /* the cord crossed out every name */ c.moveTo(lx, -400);
        c.lineTo(lx, ly - 70);
        c.stroke();
      }
      c.fillStyle = '#1C1B3A';
      rr(c, lx - 150, ly - 70, 300, 120, 30);
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = '#fff';
      c.stroke();
      for (let i = 0; i < 3; i++) {
        const on = go || (cnt <= 3 - i && cnt > 0),
          col = go ? '#3DD68C' : '#FF4F5E';
        c.fillStyle = on ? col : '#3A3A5A';
        if (on) {
          c.shadowColor = col;
          c.shadowBlur = 30;
        }
        c.beginPath();
        c.arc(lx - 90 + i * 90, ly - 10, 34, 0, 7);
        c.fill();
        c.shadowBlur = 0;
      }
      if (!G.d3)
        text(
          c,
          go ? 'GO!' : cnt > 3 || !cnt ? 'Get ready!' : String(cnt),
          lx,
          ly + 110,
          go ? 110 : cnt > 3 || !cnt ? 60 : 96,
          go ? '#3DD68C' : '#fff',
          'center',
          '#1C1B3A',
        );
      c.globalAlpha = 1;
      c.restore();
    }
    if (d.fin && G.d3) {
      /* no big words at the finish in 3D: the 3D confetti, fireworks and the place badge say it */
    } else if (d.fin) {
      c.fillStyle = 'rgba(28,27,84,.35)';
      c.fillRect(0, 0, VW, VH);
      if (d.place === 1) {
        const ft = G.t - d.fin,
          CL = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF', '#FF5FB8', '#fff'];
        for (let i = 0; i < 70; i++) {
          const sx = (i * 137.5) % VW,
            sp = 140 + ((i * 53) % 160),
            yy = ((ft * sp + ((i * 97) % VH)) % (VH + 40)) - 20,
            xx = sx + Math.sin(ft * 3 + i) * 18;
          c.save();
          c.translate(xx, yy);
          c.rotate(ft * 4 + i);
          c.fillStyle = CL[i % 6];
          c.fillRect(-6, -3, 12, 6);
          c.restore();
        }
      }
      {
        const ft2 = G.t - d.fin,
          u2 = Math.min(1, ft2 / 0.45),
          sc2 = 1 + 0.9 * Math.pow(1 - u2, 3) - 0.14 * Math.sin(u2 * Math.PI),
          PC = ['#FFD24A', '#E6EEFF', '#F2A65E'][d.place - 1] || '#D8E2FF';
        c.save();
        c.translate(VW / 2, VH * 0.42);
        c.scale(sc2, sc2);
        text(c, ORD[d.place], 0, 0, 200, PC, 'center', '#1C1B3A');
        c.restore();
        c.globalAlpha = Math.min(1, Math.max(0, (ft2 - 0.25) / 0.3));
        text(
          c,
          d.place === 1 ? 'You won the race!' : d.place <= 3 && G.P.length > 3 ? 'On the podium!' : 'Nice race!',
          VW / 2,
          VH * 0.58,
          48,
          '#fff',
          'center',
          '#1C1B3A',
        );
        c.globalAlpha = 1;
      }
    }
    if (hs !== 1) {
      c.restore();
      VW = VW0;
      VH = VH0;
    }
  }
  function sl3over(c, G, s, t, d, D3) {
    const tg = (D3.tags || [])
        .filter(q => q.d <= 45 && q.d >= 2.2)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3),
      box = []; /* no overlaps */
    for (const q of tg) {
      q.sz = Math.round(Math.max(15, Math.min(19, 19 - (q.d - 4) * 0.15)) * (G.P.length > 2 ? 1.2 : 1));
      /* smaller */ c.font = `900 ${q.sz}px Fredoka, ui-rounded, system-ui, sans-serif`;
      const w = c.measureText(G.names[q.s] || '').width + q.sz + 10,
        h = q.sz * 1.6;
      q.ty = q.y - q.sz * 1.3;
      for (let it = 0; it < 6; it++) {
        const hit = box.find(b => Math.abs(b.x - q.x) < (b.w + w) / 2 && Math.abs(b.y - q.ty) < (b.h + h) / 2);
        if (!hit) break;
        q.ty = hit.y - (hit.h + h) / 2 - 2;
      }
      box.push({ x: q.x, y: q.ty, w, h });
    }
    for (const q of tg.slice().reverse()) {
      c.globalAlpha = Math.min(1, (45 - q.d) / 8);
      tag(c, G.names[q.s], G.col[q.s], q.x, q.ty, q.sz);
      c.globalAlpha = 1;
    }
    const RV = G.P.filter(x => x !== s);
    let o = null,
      bzMin = 1e12;
    for (const x of RV) {
      let q = d.z - G.sides[x].z;
      if (q < 0) q += G.LEN;
      if (q > 0 && q < bzMin && !G.sides[x].fin) {
        bzMin = q;
        o = x;
      }
    }
    if (o && bzMin < SEG * 30 && !d.fin) {
      const od = G.sides[o],
        side = od.x < d.x ? -1 : 1;
      c.globalAlpha = 0.92;
      c.fillStyle = G.col[o];
      c.beginPath();
      const ax = VW / 2 + side * 250,
        ay = VH * 0.62;
      c.moveTo(ax + side * 18, ay);
      c.lineTo(ax - side * 4, ay - 14);
      c.lineTo(ax - side * 4, ay + 14);
      c.fill();
      /* small marker: colour dot + initial, no big name */ c.beginPath();
      c.arc(ax - side * 26, ay, 17, 0, 7);
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#fff';
      c.stroke();
      text(
        c,
        ((G.names[o] || '?').replace(/^Bot /, '')[0] || '?').toUpperCase(),
        ax - side * 26,
        ay + 1,
        20,
        '#fff',
        'center',
      );
      c.globalAlpha = 1;
    }
    for (const p of G.proj)
      if (p.tg === s) {
        let q = d.z + PZ - p.z;
        if (q < 0) q += G.LEN;
        if (q < SEG * 45) {
          const bl = Math.floor(t * 8) % 2;
          c.fillStyle = bl ? '#FF4F7B' : '#fff';
          c.beginPath();
          c.arc(VW / 2, VH - 26, 22, 0, 7);
          c.fill();
          text(c, '!', VW / 2, VH - 25, 34, bl ? '#fff' : '#FF4F7B');
        }
      }
  }
  function bank(c, sg, clip, n) {
    if (sg.nobank || n > 75) return;
    const a = sg.p1.s,
      b = sg.p2.s;
    if (!a.sc || !b.sc || b.y >= a.y) return;
    const hA = (a.sc * 110 * VH) / 2,
      hB = (b.sc * 110 * VH) / 2,
      shade = 1 - Math.min(0.5, n / DRAW);
    if (a.y - hA > clip) return;
    for (const sd of [-1, 1]) {
      const i0 = 1.14 * sd,
        i1 = 1.3 * sd,
        xa0 = a.x + a.w * i0,
        xa1 = a.x + a.w * i1,
        xb0 = b.x + b.w * i0,
        xb1 = b.x + b.w * i1;
      c.fillStyle = sd < 0 ? '#DCE6F8' : '#C9D6F0';
      c.beginPath();
      c.moveTo(xa0, a.y);
      c.lineTo(xb0, b.y);
      c.lineTo(xb0, b.y - hB);
      c.lineTo(xa0, a.y - hA);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.moveTo(xa0, a.y - hA);
      c.lineTo(xb0, b.y - hB);
      c.lineTo(xb1, b.y - hB * 0.55);
      c.lineTo(xa1, a.y - hA * 0.55);
      c.fill();
      if (sg.i % 4 === 0 && hA > 3) {
        c.fillStyle = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][(sg.i / 4) % 4];
        c.beginPath();
        c.arc(xa0, a.y - hA * 1.02, Math.max(1, a.w * 0.012), 0, 7);
        c.fill();
      }
    }
  }
  function mip(img, s) {
    const key = '__m' + s;
    if (img[key]) return img[key];
    ((w = Math.max(1, Math.round(img.width / s))),
      (h = Math.max(1, Math.round(img.height / s))),
      (cv = document.createElement('canvas')));
    cv.width = w;
    cv.height = h;
    cv.getContext('2d').drawImage(img, 0, 0, w, h);
    img[key] = cv;
    bmp(img, key);
    return cv;
  }
  function drawClip(c, img, X, Y, w, h, clip) {
    if (w < 1) return;
    if (w < img.width / 3.5) img = mip(img, 4);
    else if (w < img.width / 1.8) img = mip(img, 2);
    if (clip && Y + h > clip) {
      const vis = clip - Y;
      if (vis <= 0) return;
      const sh = (img.height * vis) / h;
      c.drawImage(img, 0, 0, img.width, sh, X, Y, w, vis);
    } else c.drawImage(img, X, Y, w, h);
  }
  function arch(c, sg, clip, t, G, start) {
    if (sg.arch === 2 && !start) return carch(c, sg, clip);
    const a = sg.p1.s,
      w = a.w * 1.2,
      hh = a.w * (start ? 0.95 : 0.8),
      top = a.y - hh;
    if (top > clip) return;
    c.save();
    c.beginPath();
    c.rect(0, 0, VW, clip);
    c.clip();
    c.fillStyle = start ? '#1C1B3A' : '#E23B4A';
    const pw = Math.max(2, a.w * 0.035);
    c.fillRect(a.x - w - pw / 2, top, pw, hh);
    c.fillRect(a.x + w - pw / 2, top, pw, hh);
    if (start) {
      c.fillStyle = '#1C1B3A';
      c.fillRect(a.x - w, top, w * 2, hh * 0.2);
      const cw = (w * 2) / 16;
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 2; j++)
          if ((i + j) % 2) {
            c.fillStyle = '#fff';
            c.fillRect(a.x - w + i * cw, top + j * hh * 0.1, cw, hh * 0.1);
          }
      c.fillStyle = '#FFD24A';
      c.fillRect(a.x - w * 0.5, top + hh * 0.2, w, hh * 0.14);
      if (hh > 30) text(c, 'FINISH', a.x, top + hh * 0.27, hh * 0.11, '#1C1B3A');
    } else {
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = Math.max(1, a.w * 0.02);
      c.beginPath();
      c.moveTo(a.x - w, top);
      c.quadraticCurveTo(a.x, top - hh * 0.25, a.x + w, top);
      c.stroke();
      const L = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14,
          xx = lerp(a.x - w, a.x + w, u),
          yy = top - Math.sin(u * Math.PI) * hh * 0.125 + Math.max(1, a.w * 0.02);
        c.fillStyle = L[(i + Math.floor(t * 4)) % 4];
        c.beginPath();
        c.arc(xx, yy, Math.max(1, a.w * 0.022), 0, 7);
        c.fill();
      }
    }
    c.restore();
  }
  function carch(c, sg, clip) {
    const a = sg.p1.s,
      w = a.w * 1.22,
      hh = a.w * 0.95,
      top = a.y - hh;
    if (top > clip) return;
    c.save();
    c.beginPath();
    c.rect(0, 0, VW, clip);
    c.clip();
    c.lineCap = 'butt';
    c.beginPath();
    c.moveTo(a.x - w, a.y);
    c.lineTo(a.x - w, top + hh * 0.3);
    c.quadraticCurveTo(a.x - w, top - hh * 0.25, a.x, top - hh * 0.25);
    c.quadraticCurveTo(a.x + w, top - hh * 0.25, a.x + w, top + hh * 0.3);
    c.lineTo(a.x + w, a.y);
    c.lineWidth = Math.max(2, a.w * 0.09);
    c.strokeStyle = '#fff';
    c.stroke();
    c.setLineDash([a.w * 0.12, a.w * 0.12]);
    c.strokeStyle = '#E23B4A';
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#1F7A4A';
    c.beginPath();
    c.ellipse(a.x - a.w * 0.1, top - hh * 0.25, a.w * 0.1, a.w * 0.05, -0.4, 0, 7);
    c.ellipse(a.x + a.w * 0.1, top - hh * 0.25, a.w * 0.1, a.w * 0.05, 0.4, 0, 7);
    c.fill();
    c.fillStyle = '#E23B4A';
    c.beginPath();
    c.arc(a.x, top - hh * 0.25, a.w * 0.05, 0, 7);
    c.fill();
    c.restore();
  }
  function box(c, x, y, r, ph, clip) {
    if (r < 2) return;
    const bob = Math.sin(ph * 3) * r * 0.15,
      cy = y - r * 1.4 - bob;
    if (cy - r > clip) return;
    c.save();
    c.beginPath();
    c.rect(0, 0, VW, clip);
    c.clip();
    c.fillStyle = 'rgba(40,50,120,.22)';
    c.beginPath();
    c.ellipse(x, y, r * 0.8, r * 0.2, 0, 0, 7);
    c.fill();
    c.translate(x, cy);
    c.rotate(Math.sin(ph * 2) * 0.25);
    const g = c.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, `hsla(${(ph * 90) % 360},90%,70%,.9)`);
    g.addColorStop(1, `hsla(${(ph * 90 + 140) % 360},90%,62%,.9)`);
    c.fillStyle = g;
    rr(c, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.3);
    c.fill();
    c.lineWidth = r * 0.12;
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillRect(-r * 0.1, -r * 0.8, r * 0.2, r * 1.6);
    c.fillRect(-r * 0.8, -r * 0.1, r * 1.6, r * 0.2);
    c.font = `900 ${r * 1.1}px Fredoka, ui-rounded, system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = r * 0.18;
    c.strokeStyle = '#1C1B3A';
    c.strokeText('?', 0, r * 0.05);
    c.fillStyle = '#fff';
    c.fillText('?', 0, r * 0.05);
    c.restore();
  }
  function tag(c, name, col, x, y, sz) {
    c.font = `900 ${sz}px Fredoka, ui-rounded, system-ui, sans-serif`;
    const w = c.measureText(name).width + sz;
    c.fillStyle = col;
    rr(c, x - w / 2, y - sz * 0.75, w, sz * 1.5, sz * 0.75);
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x - 7, y + sz * 0.7);
    c.lineTo(x + 7, y + sz * 0.7);
    c.lineTo(x, y + sz * 1.15);
    c.fill();
    text(c, name, x, y + 1, sz, '#fff');
  }
  function sparks(c, x, y, w, d, t) {
    const tt = d.drift.t,
      col =
        tt >= 2.4
          ? ['#FF5FB8', '#FFD1F0']
          : tt >= 1.5
            ? ['#FFAE3D', '#FFE3A0']
            : tt >= 0.8
              ? ['#4FB8FF', '#D2F0FF']
              : null;
    const k = w / 100;
    for (const sx of [-36, 36]) {
      const bx = x + sx * k,
        by = y - 2 * k;
      if (col) {
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI / 2 - d.drift.dir * 0.8 + (Math.random() - 0.5) * 1.6,
            l = (14 + Math.random() * 34) * k;
          c.strokeStyle = col[i % 2];
          c.lineWidth = 3.5 * k;
          c.beginPath();
          c.moveTo(bx, by);
          c.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l * 0.7);
          c.stroke();
        }
        c.fillStyle = col[1];
        c.globalAlpha = 0.7;
        c.beginPath();
        c.arc(bx, by, (8 + Math.sin(t * 40) * 3) * k, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
    }
  }
  function parts(c, d, dt, x, y, w, t) {
    const k = w / 100,
      pct = d.v / MAX,
      n = d.drift ? 4 : pct > 0.2 ? 2 : 0;
    for (let i = 0; i < n; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      d.pt.push({
        x: x + side * 40 * k,
        y: y - 4 * k,
        vx: side * (60 + Math.random() * 140) - (d.drift ? d.drift.dir * 160 : 0),
        vy: -(80 + Math.random() * 160) * (0.6 + pct),
        l: 0.5 + Math.random() * 0.3,
        r: ((3 + Math.random() * 5) * k) / 2,
      });
    }
    if (d.pt.length > 140) d.pt.splice(0, d.pt.length - 140);
    c.fillStyle = '#fff';
    for (let i = d.pt.length - 1; i >= 0; i--) {
      const p = d.pt[i];
      p.l -= dt;
      if (p.l <= 0) {
        d.pt.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      c.globalAlpha = Math.min(1, p.l * 2);
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  function flames(c, x, y, w, t) {
    const k = w / 100;
    for (const sx of [-30, 30]) {
      const fx = x + sx * k,
        fy = y - 10 * k,
        l = (34 + Math.sin(t * 50 + sx) * 10) * k;
      for (const [col, s2] of [
        ['rgba(255,95,184,.85)', 1],
        ['rgba(255,174,61,.95)', 0.7],
        ['rgba(255,255,255,.95)', 0.38],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(fx - 11 * k * s2, fy);
        c.quadraticCurveTo(fx, fy + l * s2 * 1.2, fx + 11 * k * s2, fy);
        c.quadraticCurveTo(fx, fy - 6 * k, fx - 11 * k * s2, fy);
        c.fill();
      }
    }
  }
  function speedLines(c, t, col) {
    c.strokeStyle = col;
    c.lineWidth = 4;
    for (let i = 0; i < 18; i++) {
      const a = (i % 2 ? 0.15 : Math.PI - 0.15) + ((i * 0.61) % 1) * (i % 2 ? 0.9 : -0.9),
        r0 = 300 + ((i * 97 + t * 1400) % 260),
        r1 = r0 + 90;
      c.globalAlpha = 0.45;
      c.beginPath();
      c.moveTo(VW / 2 + Math.cos(a) * r0, HY + 80 + Math.sin(a) * r0 * 0.8);
      c.lineTo(VW / 2 + Math.cos(a) * r1, HY + 80 + Math.sin(a) * r1 * 0.8);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  const PL = {};
  function placeImg(pl) {
    if (PL[pl]) return PL[pl];
    const cv = document.createElement('canvas'),
      c = cv.getContext('2d');
    c.font = '900 128px Fredoka, ui-rounded, system-ui, sans-serif';
    const w1 = c.measureText(String(pl)).width;
    c.font = '900 54px Fredoka, ui-rounded, system-ui, sans-serif';
    const suf = ['', 'st', 'nd', 'rd'][pl] || 'th',
      w2 = c.measureText(suf).width;
    const w = Math.ceil(w1 + w2 + 50),
      h = 150;
    cv.width = w * 2;
    cv.height = h * 2;
    c.scale(2, 2);
    c.translate(14, 128);
    c.transform(1, 0, -0.16, 1, 0, 0);
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    const g = c.createLinearGradient(0, -110, 0, 0);
    if (pl === 1) {
      g.addColorStop(0, '#FFF3A0');
      g.addColorStop(0.5, '#FFD24A');
      g.addColorStop(1, '#F59B1D');
    } else {
      g.addColorStop(0, '#E8F4FF');
      g.addColorStop(1, '#5FB0FF');
    }
    c.lineWidth = 14;
    c.strokeStyle = '#1C1B3A';
    c.lineJoin = 'round';
    c.font = '900 128px Fredoka, ui-rounded, system-ui, sans-serif';
    c.strokeText(String(pl), 0, 0);
    c.fillStyle = g;
    c.fillText(String(pl), 0, 0);
    c.font = '900 54px Fredoka, ui-rounded, system-ui, sans-serif';
    c.strokeText(suf, w1 + 2, 0);
    c.fillText(suf, w1 + 2, 0);
    const e = (PL[pl] = { cv, w, h });
    if (window.createImageBitmap)
      createImageBitmap(cv)
        .then(b => (e.cv = b))
        .catch(() => {});
    return e;
  }
  function hud(c, G, s, t, S) {
    const d = G.sides[s],
      pl = d.place;
    const bs = G.d3 ? 112 : 128,
      bx = G.d3 ? 30 : 24,
      by = G.d3 ? 28 : 22;
    const em3 = G.d3 && !d.item && !(d.roul > 0);
    if (G.d3 && em3) {
      /* empty slot: deep glass ring in my colour + faint present */ const cx = bx + bs / 2,
        cy = by + bs / 2,
        gq = c.createRadialGradient(cx - bs * 0.12, cy - bs * 0.16, 4, cx, cy, bs / 2);
      gq.addColorStop(0, 'rgba(70,86,170,.92)');
      gq.addColorStop(1, 'rgba(16,22,62,.92)');
      c.fillStyle = gq;
      c.beginPath();
      c.arc(cx, cy, bs / 2 - 4, 0, 7);
      c.fill();
      c.lineWidth = 12;
      c.strokeStyle = '#fff';
      c.stroke();
      c.lineWidth = 7;
      c.strokeStyle = '#F2559A';
      c.stroke();
      c.lineWidth = 4;
      c.strokeStyle = G.col[s];
      c.beginPath();
      c.arc(cx, cy, bs / 2 - 13, 0, 7);
      c.stroke();
      c.save();
      c.globalAlpha = 0.38 + 0.1 * Math.sin(t * 3);
      c.fillStyle = '#fff';
      const u = bs * 0.16;
      rr(c, cx - u * 1.3, cy - u * 0.55, u * 2.6, u * 2, 6);
      c.fill();
      rr(c, cx - u * 1.5, cy - u * 1.1, u * 3, u * 0.7, 5);
      c.fill();
      c.fillStyle = G.col[s];
      c.fillRect(cx - u * 0.22, cy - u * 1.1, u * 0.44, u * 2.55);
      c.strokeStyle = '#fff';
      c.lineWidth = u * 0.3;
      c.beginPath();
      c.ellipse(cx - u * 0.5, cy - u * 1.35, u * 0.5, u * 0.3, -0.4, 0, 7);
      c.ellipse(cx + u * 0.5, cy - u * 1.35, u * 0.5, u * 0.3, 0.4, 0, 7);
      c.stroke();
      c.restore();
    } else if (G.d3) {
      /* Kart ring */ c.globalAlpha = 1;
      /* bright when empty */ const gq = c.createRadialGradient(
        bx + bs * 0.4,
        by + bs * 0.35,
        4,
        bx + bs / 2,
        by + bs / 2,
        bs / 2,
      );
      gq.addColorStop(0, 'rgba(255,255,255,.95)');
      gq.addColorStop(1, em3 ? 'rgba(170,205,255,.9)' : 'rgba(200,215,255,.85)');
      c.fillStyle = gq;
      c.beginPath();
      c.arc(bx + bs / 2, by + bs / 2, bs / 2 - 4, 0, 7);
      c.fill();
      c.lineWidth = 12;
      c.strokeStyle = '#fff';
      c.stroke();
      c.lineWidth = 7;
      c.strokeStyle = '#F2559A';
      c.stroke();
      c.globalAlpha = 1;
    } else {
      c.fillStyle = 'rgba(12,18,52,.88)';
      c.beginPath();
      c.arc(bx + bs / 2, by + bs / 2, bs / 2, 0, 7);
      c.fill();
      c.lineWidth = 7;
      c.strokeStyle = d.item ? '#F2559A' : G.col[s];
      c.stroke();
    }
    const k = d.roul > 0 ? ['snowball', 'coal', 'rocket', 'cocoa'][Math.floor(t * 14) % 4] : d.item;
    if (k) icon(c, k, bx + bs / 2, by + bs / 2 + 4, 42);
    else if (G.d3) {
    } /* p3 empty slot, no word */ else
      text(c, 'ITEM', bx + bs / 2, by + bs / 2 + 2, 32, 'rgba(255,255,255,.6)', 'center'); /* label */
    if (d.item && !d.roul) text(c, 'Tap to use', bx + bs / 2, by + bs + 24, 30, '#fff', 'center', '#1C1B3A');
    // name tag top-right
    c.font = '900 30px Fredoka, ui-rounded, system-ui, sans-serif';
    const nw = c.measureText(G.names[s]).width + 96,
      tx0 = G.P.length > 2 ? (VW - nw) / 2 : VW - 24 - nw;
    c.fillStyle = '#fff';
    rr(c, tx0, 26, nw, 60, 30);
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = G.col[s];
    c.stroke();
    headAt(c, s, tx0 + 32, 56, 24);
    c.lineWidth = 4;
    c.strokeStyle = G.col[s];
    c.beginPath();
    c.arc(tx0 + 32, 56, 24, 0, 7);
    c.stroke();
    text(c, G.names[s], tx0 + 66, 57, 30, '#2A2D3A', 'left', '#fff');
    if (G.d3) {
      /* Kart-style pill: candy canes + lap, small, bottom-left */ const cf = G.t - (d.caneT || -9) < 0.25,
        lf = G.t - (d.lostT || -9) < 1.2,
        px = 30,
        py = VH - 84,
        ph = 58,
        pw = 300;
      c.fillStyle = 'rgba(255,255,255,.96)';
      rr(c, px, py, pw, ph, 29);
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = G.col[s];
      c.stroke();
      c.drawImage(SPR.candy, px + 20, py + 11, 17, 37);
      text(
        c,
        String(d.canes).padStart(2, '0'),
        px + 48,
        py + ph / 2 + 1,
        cf ? 40 : 36,
        lf || d.canes >= 10 ? '#E23B6A' : '#2A2D3A',
        'left',
        '#fff',
      );
      if (lf && d.lost)
        text(c, `-${d.lost}`, px + 56, py - 18 - (G.t - d.lostT) * 30, 30, '#FF6B8A', 'left', '#1C1B3A');
      c.fillStyle = 'rgba(42,45,58,.18)';
      c.fillRect(px + 118, py + 12, 3, ph - 24);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
          c.fillRect(px + 138 + i * 8, py + ph / 2 - 12 + j * 8, 8, 8);
        }
      text(
        c,
        `${clamp(d.lapN, 1, LAPS)}/${LAPS}`,
        px + 172,
        py + ph / 2 + 1,
        36,
        d.lapN >= LAPS && !d.fin && Math.floor(G.t * 3) % 2 ? '#F2559A' : '#2A2D3A',
        'left',
        '#fff',
      );
    } else {
      // canes + lap
      c.save();
      c.translate(22, -10);
      c.translate(0, VH);
      c.scale(1.3, 1.3);
      c.translate(0, -VH);
      c.fillStyle = 'rgba(12,18,52,.92)';
      rr(c, 22, VH - 72, 250, 50, 25);
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = G.col[s];
      c.stroke();
      c.drawImage(SPR.candy, 36, VH - 67, 17, 37);
      const cf = G.t - (d.caneT || -9) < 0.25,
        lf = G.t - (d.lostT || -9) < 1.2;
      text(
        c,
        String(d.canes).padStart(2, '0'),
        62,
        VH - 46,
        cf ? 38 : 32,
        lf ? '#FF6B8A' : d.canes >= 10 ? '#FFD24A' : '#fff',
        'left',
      );
      if (lf && d.lost) text(c, `-${d.lost}`, 70, VH - 92 - (G.t - d.lostT) * 30, 30, '#FF6B8A', 'left', '#1C1B3A');
      c.fillStyle = 'rgba(255,255,255,.25)';
      c.fillRect(124, VH - 64, 3, 34);
      text(c, 'CANES', 30, VH - 92, 26, '#fff', 'left', '#1C1B3A');
      text(c, 'LAP', 142, VH - 92, 26, '#fff', 'left', '#1C1B3A'); /* lbl */ /* hudlbl */
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
          c.fillRect(142 + i * 7, VH - 57 + j * 7, 7, 7);
        }
      text(
        c,
        `${clamp(d.lapN, 1, LAPS)}/${LAPS}`,
        172,
        VH - 46,
        32,
        d.lapN >= LAPS && !d.fin && Math.floor(G.t * 3) % 2 ? '#FF5FB8' : '#fff',
        'left',
      );
      c.restore();
    }
    // place, bottom-right, bounces when it changes
    if (d.lastPl !== pl) {
      d.lastPl = pl;
      d.plT = G.t;
    }
    const bz = G.t - (d.plT || -9) < 0.5 ? 1 + Math.sin(((G.t - d.plT) / 0.5) * Math.PI) * 0.35 : 1;
    if (!G.ready) {
      const PI2 = placeImg(pl);
      c.save();
      c.translate(VW * (G.P.length === 4 && s === G.P[0] ? 0.91 : 1) - 8 - PI2.w / 2, VH - 30 - 60);
      /* clear of the map in the middle */ c.scale(bz, bz);
      c.drawImage(PI2.cv, -PI2.w / 2, -PI2.h + 70, PI2.w, PI2.h);
      c.restore();
    } /* noplace */
    if (false) {
      c.save();
      c.font = '900 128px Fredoka, ui-rounded, system-ui, sans-serif';
      c.textBaseline = 'alphabetic';
      c.textAlign = 'left';
      const w1 = c.measureText(String(pl)).width;
      c.font = '900 54px Fredoka, ui-rounded, system-ui, sans-serif';
      const suf = ['', 'st', 'nd', 'rd'][pl] || 'th',
        w2 = c.measureText(suf).width;
      const px = VW - 34 - w1 - w2,
        py = VH - 30;
      c.translate(px + (w1 + w2) / 2, py - 50);
      c.scale(bz, bz);
      c.translate(-(px + (w1 + w2) / 2), -(py - 50));
      c.translate(px, py);
      c.transform(1, 0, -0.16, 1, 0, 0);
      const g = c.createLinearGradient(0, -110, 0, 0);
      if (pl === 1) {
        g.addColorStop(0, '#FFF3A0');
        g.addColorStop(0.5, '#FFD24A');
        g.addColorStop(1, '#F59B1D');
      } else {
        g.addColorStop(0, '#E8F4FF');
        g.addColorStop(1, '#5FB0FF');
      }
      c.lineWidth = 14;
      c.strokeStyle = '#1C1B3A';
      c.lineJoin = 'round';
      c.font = '900 128px Fredoka, ui-rounded, system-ui, sans-serif';
      c.strokeText(String(pl), 0, 0);
      c.fillStyle = g;
      c.fillText(String(pl), 0, 0);
      c.font = '900 54px Fredoka, ui-rounded, system-ui, sans-serif';
      c.strokeText(suf, w1 + 2, 0);
      c.fillText(suf, w1 + 2, 0);
      c.restore();
    }
    {
      const fi = G.d3 ? 4 : VW > 900 ? 30 : 16;
      c.lineWidth = G.d3 ? 8 : 8;
      c.strokeStyle = G.col[s];
      rr(c, fi, fi, VW - fi * 2, VH - fi * 2, G.d3 ? 10 : 22);
      c.stroke();
    } /* frame; on the edge in 3D */
    if (!G.d3 && G.t > 1.4 && G.t < 6.5) {
      c.globalAlpha = Math.max(0, Math.min(1, (6.5 - G.t) / 1.5, (G.t - 1.4) * 3));
      text(
        c,
        'Hold a turn to drift, let go to boost',
        VW / 2,
        VH * 0.17,
        24,
        '#fff',
        'center',
        '#1C1B3A',
      ); /* smaller so it clears the ITEM box */
      c.globalAlpha = 1;
    }
  }
  function draw(c, G, t, dt, S) {
    const t0 = performance.now();
    let bl = 0;
    /* bleed */ if (window.Sled3D && Sled3D.on && Sled3D.ok && !Sled3D.dead && c.getTransform && c.canvas) {
      const tf = c.getTransform(),
        k = tf.a || 1,
        wn = c.canvas.width / k,
        hn = c.canvas.height / k;
      if (wn > W0 * 1.01 || hn > H0 * 1.01) {
        bl = 1;
        c.save();
        c.translate(-tf.e / k, -tf.f / k);
        W = Math.min(wn, H0 * 2.6);
        H = hn;
        VW = W / 2;
        VH = H;
      }
    }
    G.bleed = bl;
    draw2(c, G, t, dt, S);
    if (bl) {
      c.restore();
      W = W0;
      H = H0;
      VW = W / 2;
      VH = H;
    }
    const ms = performance.now() - t0;
    G.ms = G.ms ? G.ms * 0.95 + ms * 0.05 : ms;
    G.draw = DRAW;
  }
  function draw2(c, G, t, dt, S) {
    if (dt > 0.026 && dt < 0.2) {
      slowT += dt;
      if (slowT > 1.5 && DRAW > 95) {
        DRAW = 95;
        slowT = 0;
      }
    } else slowT = Math.max(0, slowT - dt * 0.5);
    if (G.P.length > 2) return drawMany(c, G, t, dt, S);
    for (const s of G.P.slice(0, 2)) {
      const ox = s === G.P[0] ? 0 : VW;
      c.save();
      c.beginPath();
      c.rect(ox, 0, VW, VH);
      c.clip();
      c.translate(ox, 0);
      view(c, G, s, t, dt, S);
      c.restore();
    }
    c.fillStyle = '#1C1B3A';
    c.fillRect(VW - 4, 0, 8, VH);
    // minimap in the middle, racer heads on it
    if (G.done && !G.endT) G.endT = G.t;
    if (G.d3) {
      if (G.t > 1.3) for (const k of [0, 1]) mapAt(c, G, VW * (k + 0.5), 96, 56, 11);
      return;
    } /* 3D: a small map at the top of each view, not across the middle */
    const R = 112,
      cx = VW,
      cy = VH * 0.5;
    const [x0, x1, y0, y1] = G.mb,
      sk = (R * 1.7) / Math.max(x1 - x0, y1 - y0),
      mx = (x0 + x1) / 2,
      my = (y0 + y1) / 2,
      P = ([a, b]) => [cx + (a - mx) * sk, cy + (b - my) * sk];
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < G.N; i += 6) {
      const [a, b] = P(G.map[i]);
      i ? c.lineTo(a, b) : c.moveTo(a, b);
    }
    c.closePath();
    c.lineWidth = 16;
    c.strokeStyle = 'rgba(28,27,84,.55)';
    c.stroke();
    c.lineWidth = 9;
    c.strokeStyle = 'rgba(255,255,255,.92)';
    c.stroke();
    const [lx, ly] = P(G.map[LINE]);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
        c.fillRect(lx - 8 + i * 8, ly - 8 + j * 8, 8, 8);
      }
    const order = G.P.slice(0, 2).sort((a, b) => G.sides[b].place - G.sides[a].place);
    for (const s of order) {
      const d = G.sides[s],
        [a, b] = P(G.map[Math.floor((d.z + PZ) / SEG) % G.N]);
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(a, b, 21, 0, 7);
      c.fill();
      headAt(c, s, a, b, 17);
      c.lineWidth = 4;
      c.strokeStyle = G.col[s];
      c.beginPath();
      c.arc(a, b, 18, 0, 7);
      c.stroke();
    }
  }
  /*
   * 3-4 = 2x2, 5-6 = 3x2. Each view is drawn at half size with its own wider frame (the road keeps
   * its shape); a spare cell shows the course map and the standings.
   */
  function mapAt(c, G, cx, cy, R, hr) {
    const [x0, x1, y0, y1] = G.mb,
      sk = (R * 1.7) / Math.max(x1 - x0, y1 - y0),
      mx = (x0 + x1) / 2,
      my = (y0 + y1) / 2,
      P2 = ([a, b]) => [cx + (a - mx) * sk, cy + (b - my) * sk];
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < G.N; i += 6) {
      const [a, b] = P2(G.map[i]);
      i ? c.lineTo(a, b) : c.moveTo(a, b);
    }
    c.closePath();
    c.lineWidth = 16;
    c.strokeStyle = 'rgba(28,27,84,.55)';
    c.stroke();
    c.lineWidth = 9;
    c.strokeStyle = 'rgba(255,255,255,.92)';
    c.stroke();
    const [lx, ly] = P2(G.map[LINE]);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
        c.fillRect(lx - 8 + i * 8, ly - 8 + j * 8, 8, 8);
      }
    const order = [...G.P].sort((a, b) => G.sides[b].place - G.sides[a].place);
    for (const s of order) {
      const d = G.sides[s],
        [a, b] = P2(G.map[Math.floor(((((d.z + PZ) % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N]);
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(a, b, hr + 4, 0, 7);
      c.fill();
      headAt(c, s, a, b, hr);
      c.lineWidth = 4;
      c.strokeStyle = G.col[s];
      c.beginPath();
      c.arc(a, b, hr + 1, 0, 7);
      c.stroke();
    }
  }
  function drawMany(c, G, t, dt, S) {
    if (G.done && !G.endT) G.endT = G.t;
    const n = G.P.length,
      cols = n <= 4 ? 2 : 3,
      rows = 2,
      cw = W / cols,
      ch = H / rows,
      k = ch / H,
      vw = cw / k,
      spare = cols * rows > n;
    G.P.forEach((s, i) => {
      const cx = (i % cols) * cw,
        cy = Math.floor(i / cols) * ch;
      VW = vw;
      VH = H;
      c.save();
      c.beginPath();
      c.rect(cx, cy, cw, ch);
      c.clip();
      c.translate(cx, cy);
      c.scale(k, k);
      view(c, G, s, t, dt, S);
      c.restore();
    });
    VW = W / 2;
    VH = H;
    if (spare) {
      const i = n,
        cx = (i % cols) * cw,
        cy = Math.floor(i / cols) * ch;
      const g = c.createLinearGradient(0, cy, 0, cy + ch);
      g.addColorStop(0, '#FFF7FB');
      g.addColorStop(1, '#FFD9E8');
      c.fillStyle = g;
      c.fillRect(cx, cy, cw * (cols * rows - n), ch);
      const lw = cw * (cols * rows - n);
      mapAt(c, G, cx + lw * 0.3, cy + ch * 0.5, Math.min(lw * 0.3, ch * 0.5), 24);
      (G.rank || G.P).forEach((s, j) => {
        const sp = Math.min(96, (ch - 60) / n),
          y = cy + ch / 2 + (j - (n - 1) / 2) * sp,
          x = cx + lw * 0.56,
          hh = Math.min(38, sp * 0.42);
        c.fillStyle = '#fff';
        rr(c, x, y - hh, lw * 0.42, hh * 2, hh);
        c.fill();
        c.lineWidth = 4;
        c.strokeStyle = G.col[s];
        c.stroke();
        text(c, ORD[j + 1], x + 40, y, 29, j === 0 ? '#C2337A' : '#2A2D3A', 'center');
        headAt(c, s, x + 92, y, 20);
        c.lineWidth = 3;
        c.strokeStyle = G.col[s];
        c.beginPath();
        c.arc(x + 92, y, 20, 0, 7);
        c.stroke();
        {
          const nmS = G.names[s] || '';
          text(
            c,
            nmS,
            x + 122,
            y,
            Math.max(16, Math.min(26, (lw * 0.42 - 140) / Math.max(1, nmS.length * 0.56))),
            '#2A2D3A',
            'left',
          );
        }
      });
    } else mapAt(c, G, W / 2, H / 2, 70, 11);
    c.fillStyle = '#1C1B3A';
    for (let i = 1; i < cols; i++) c.fillRect(i * cw - 3, 0, 6, H);
    c.fillRect(0, ch - 3, W, 6);
  }
  return { ownReady: true, init, input, step, draw, ITEMS, _: { MAX, SEG, PZ } };
};
