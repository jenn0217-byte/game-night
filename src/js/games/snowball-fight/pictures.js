function sfKidArt(c, col, pose, back) {
  sfKidArt0(c, col, pose, back);
  if (pose === 'dn') return;
  const lt = sfShade(col, 0.5),
    md = sfShade(col, -0.15),
    dk = sfShade(col, -0.6),
    st = sfShade(col, -0.25),
    walk = pose === 'w1' ? 1 : pose === 'w2' ? -1 : 0,
    bob = walk ? -0.6 : 0,
    lean = pose === 'hit' ? 0.22 : 0,
    SC = '#FFF1C9',
    PI = Math.PI;
  const E = (x, y, rx, ry, f, rot) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot || 0, 0, 7);
    c.fillStyle = f;
    c.fill();
  };
  const mit = (x, y, r) => {
    const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.5, '#EEF2F7');
    g.addColorStop(1, '#AEB9C8');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  c.save();
  c.rotate(lean);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  /* soles */ E(3.2 + walk * 1.4, -0.5 - (walk > 0 ? 1 : 0), 2.9, 0.7, '#1B1540');
  E(-2.6 - walk * 1.4, -0.35 - (walk < 0 ? 1 : 0), 3, 0.75, '#1B1540');
  /* outline on the coat */ c.globalAlpha = 0.5;
  c.strokeStyle = dk;
  c.lineWidth = 0.5;
  c.beginPath();
  c.ellipse(0, -11.8 + bob, 8.7, 9.1, 0, -0.1 * PI, 1.1 * PI);
  c.stroke();
  c.globalAlpha = 1;
  /* hem band */ c.globalAlpha = 0.55;
  c.strokeStyle = lt;
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(0, -6.6 + bob, 7.7, 3.2, 0, 0.14 * PI, 0.86 * PI);
  c.stroke();
  c.globalAlpha = 1;
  const tail = pts => {
    c.fillStyle = SC;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y + bob) : c.moveTo(x, y + bob)));
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(120,90,40,.35)';
    c.lineWidth = 0.22;
    c.stroke();
    const [a, b, d, e] = pts;
    c.strokeStyle = st;
    c.lineWidth = 0.7;
    [0.45, 0.75].forEach(u => {
      c.beginPath();
      c.moveTo(a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u + bob);
      c.lineTo(b[0] + (d[0] - b[0]) * u, b[1] + (d[1] - b[1]) * u + bob);
      c.stroke();
    });
    c.strokeStyle = SC;
    c.lineWidth = 0.3;
    for (let i = 0; i < 4; i++) {
      const u = i / 3,
        x = e[0] + (d[0] - e[0]) * u,
        y = e[1] + (d[1] - e[1]) * u + bob;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 0.1, y + 1);
      c.stroke();
    }
  };
  const wrap = (x, y, rx, ry) => {
    E(x, y + 0.9 + bob, rx * 0.96, ry * 0.8, 'rgba(20,30,60,.22)');
    E(x, y + bob, rx, ry, SC);
    c.strokeStyle = st;
    c.lineWidth = 0.45;
    [-0.45, 0.4].forEach(u => {
      const xx = x + u * rx,
        h = ry * Math.sqrt(1 - u * u) * 0.82;
      c.beginPath();
      c.moveTo(xx, y - h + bob);
      c.lineTo(xx, y + h + bob);
      c.stroke();
    });
  };
  if (back) {
    /* hood outline + knit band */ c.globalAlpha = 0.42;
    c.strokeStyle = dk;
    c.lineWidth = 0.5;
    c.beginPath();
    c.ellipse(0, -24 + bob, 8.6, 8.4, 0, 0, 7);
    c.stroke();
    c.globalAlpha = 0.6;
    c.strokeStyle = lt;
    c.lineWidth = 1.1;
    c.beginPath();
    c.ellipse(0, -22.6 + bob, 8, 3, 0, 0.1 * PI, 0.9 * PI);
    c.stroke();
    c.globalAlpha = 1;
    /* seam down the back */ c.globalAlpha = 0.4;
    c.strokeStyle = dk;
    c.lineWidth = 0.35;
    c.beginPath();
    c.moveTo(0.3, -14.4 + bob);
    c.lineTo(0.3, -4.4 + bob);
    c.stroke();
    c.globalAlpha = 1;
    /* the other arm */ if (pose !== 'th') {
      c.strokeStyle = md;
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(-5, -15.2 + bob);
      c.lineTo(-7.6 + walk * 0.6, -10.4 + bob);
      c.stroke();
      mit(-8 + walk * 0.6, -9.2 + bob, 2.3);
    }
    tail([
      [-4.8, -16.4],
      [-2, -16],
      [-2.3, -8.8],
      [-5.3, -9],
    ]);
    wrap(0, -16.2, 6.7, 2.1);
  } else {
    /* cap outline + knit band */ c.globalAlpha = 0.42;
    c.strokeStyle = dk;
    c.lineWidth = 0.5;
    c.beginPath();
    c.ellipse(0.8, -25.6 + bob, 8.3, 6.6, 0, PI, 2 * PI);
    c.stroke();
    c.globalAlpha = 0.75;
    c.lineCap = 'butt';
    c.strokeStyle = lt;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-0.6, -27 + bob);
    c.lineTo(8.9, -26.6 + bob);
    c.stroke();
    c.lineCap = 'round';
    c.globalAlpha = 1;
    /* hair at the back of the cap */ E(5.7, -21.8 + bob, 1.5, 2.8, '#7A4A2A', -0.2);
    /* pocket */ c.globalAlpha = 0.5;
    c.strokeStyle = dk;
    c.lineWidth = 0.38;
    c.beginPath();
    c.moveTo(0.8, -9.4 + bob);
    c.quadraticCurveTo(2.6, -8.3 + bob, 4.4, -9.6 + bob);
    c.stroke();
    c.globalAlpha = 1;
    tail([
      [3.4, -16.6],
      [6.2, -16],
      [7.5, -9],
      [4.8, -8.7],
    ]);
    wrap(-0.4, -16.3, 6.3, 2);
  }
  c.restore();
}
function sfFortSpriteOld(P, cx, cy) {
  const sp = sfFortSprite0(P, cx, cy);
  if (sp._d) return sp;
  sp._d = 1;
  const S = SnowballState,
    ppl = (S.res / 34) * 3,
    c = sp.getContext('2d');
  c.setTransform(ppl, 0, 0, ppl, 0, 0);
  c.translate(22 - cx, 14 - cy);
  const A = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40,
      f = t * (P.length - 1),
      k = Math.min(P.length - 2, Math.floor(f)),
      u = f - k,
      x = P[k][0] + (P[k + 1][0] - P[k][0]) * u,
      y = P[k][1] + (P[k + 1][1] - P[k][1]) * u;
    A.push([x, y, 3.3 + 1.1 * Math.pow(Math.sin(Math.PI * t), 0.35)]);
  }
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(118,150,198,.38)';
  c.lineWidth = 0.22;
  c.beginPath();
  A.forEach(([x, y, r], i) => {
    const yy = y - r * 0.42;
    i ? c.lineTo(x, yy) : c.moveTo(x, yy);
  });
  c.stroke();
  for (let i = 2; i < 40; i += 4) {
    const [x, y, r] = A[i];
    c.beginPath();
    c.moveTo(x, y + r * 0.22);
    c.lineTo(x, y - r * 0.42);
    c.stroke();
  }
  return sp;
}
function sfBg() {
  const cv = sfBg0();
  if (cv._d) return cv;
  cv._d = 1;
  const S = SnowballState,
    c = cv.getContext('2d');
  sfLand(c, S.sc, S.ox, S.oy);
  c.lineCap = 'round';
  const mid = (x, y) => Math.abs(x / SF.W + y / SF.H - 1);
  /* little mounds */ for (let i = 0; i < 26; i++) {
    const x = 6 + sfRand(i + 11e4) * 148,
      y = 8 + sfRand(i + 12e4) * 78,
      w = 1.4 + sfRand(i + 13e4) * 1.6;
    if (mid(x, y) < 0.1 || sfInFort(x, y, 9)) continue;
    c.fillStyle = 'rgba(132,165,210,.24)';
    c.beginPath();
    c.ellipse(x + 0.5, y + 0.38, w * 1.1, w * 0.3, 0, 0, 7);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(x, y, w, w * 0.36, 0, Math.PI, 0);
    c.fill();
  }
  /* frozen pond along the middle line */ c.save();
  c.translate(80, 45);
  c.rotate(-0.512);
  const pond = k => {
    c.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * 6.2832,
        r = k * (1 + 0.07 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a + 0.4)),
        x = Math.cos(a) * 31 * r,
        y = Math.sin(a) * 5.4 * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  };
  c.fillStyle = 'rgba(120,152,200,.3)';
  c.save();
  c.translate(0.6, 0.7);
  pond(1.07);
  c.fill();
  c.restore();
  c.fillStyle = '#FFFFFF';
  pond(1.07);
  c.fill();
  const ig = c.createLinearGradient(0, -5.5, 0, 5.5);
  ig.addColorStop(0, '#A9CBE8');
  ig.addColorStop(0.5, '#C9E0F3');
  ig.addColorStop(1, '#E2EFF9');
  c.fillStyle = ig;
  pond(1);
  c.fill();
  c.strokeStyle = 'rgba(96,138,190,.55)';
  c.lineWidth = 0.3;
  c.stroke();
  c.save();
  pond(1);
  c.clip();
  c.strokeStyle = 'rgba(255,255,255,.8)';
  c.lineWidth = 0.32;
  [
    [-22, -1.5, 7],
    [-9, 1.6, 10],
    [6, -2, 8],
    [17, 1.2, 6],
    [-2, -0.4, 4],
  ].forEach(([x, y, l]) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + l, y - l * 0.16);
    c.stroke();
  });
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.lineWidth = 0.18;
  c.beginPath();
  c.moveTo(-18, 2.4);
  c.bezierCurveTo(-8, -3, 2, 4, 14, -1.6);
  c.stroke();
  c.beginPath();
  c.moveTo(-4, 3);
  c.bezierCurveTo(4, -1, 12, 3.4, 23, 0.6);
  c.stroke();
  c.strokeStyle = 'rgba(90,130,185,.4)';
  c.lineWidth = 0.14;
  [
    [-12, -0.6],
    [9, 0.9],
  ].forEach(([x, y]) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 1.6, y - 0.9);
    c.lineTo(x + 2.4, y + 0.3);
    c.moveTo(x + 1.6, y - 0.9);
    c.lineTo(x + 3, y - 1.6);
    c.stroke();
  });
  c.restore();
  [
    [-27, -3.4, 1.5],
    [-14, -5.2, 1.2],
    [20, -4.6, 1.4],
    [28, 2.2, 1.3],
    [-24, 3.6, 1.1],
    [5, 5.3, 1.3],
  ].forEach(([x, y, r]) => {
    c.fillStyle = 'rgba(132,165,210,.3)';
    c.beginPath();
    c.ellipse(x + 0.3, y + 0.3, r, r * 0.5, 0, 0, 7);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.55, 0, 0, 7);
    c.fill();
  });
  c.restore();
  /* dry grass poking through */ for (let i = 0; i < 54; i++) {
    const x = 4 + sfRand(i + 21e4) * 152,
      y = 7 + sfRand(i + 22e4) * 80;
    if (mid(x, y) < 0.1 || sfInFort(x, y, 7)) continue;
    c.strokeStyle = sfRand(i + 23e4) < 0.5 ? 'rgba(140,118,70,.75)' : 'rgba(96,120,78,.7)';
    c.lineWidth = 0.17;
    [-0.5, -0.12, 0.3, 0.62].forEach((a, j) => {
      c.beginPath();
      c.moveTo(x + j * 0.16, y);
      c.lineTo(x + j * 0.16 + a * 1.1, y - 1 - sfRand(i + j) * 0.6);
      c.stroke();
    });
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(x + 0.25, y + 0.05, 0.8, 0.24, 0, 0, 7);
    c.fill();
  }
  /* tracks: a rabbit by the bottom edge, sled runners leaving the corner */ c.fillStyle = 'rgba(120,150,195,.5)';
  for (let i = 0; i < 15; i++) {
    const u = i / 14,
      x = 58 + u * 42,
      y = 85.5 - Math.sin(u * 2.6) * 5 - u * 4;
    c.beginPath();
    c.ellipse(x, y, 0.34, 0.22, 0, 0, 7);
    c.ellipse(x + 0.55, y + 0.4, 0.34, 0.22, 0, 0, 7);
    c.fill();
  }
  c.strokeStyle = 'rgba(120,150,195,.38)';
  c.lineWidth = 0.26;
  [0, 1.5].forEach(o => {
    c.beginPath();
    c.moveTo(42, 85.4 + o * 0.5);
    c.bezierCurveTo(50, 84 + o, 56, 88 + o, 64, 92 + o);
    c.stroke();
  });
  return cv;
}
SF_DECO.push(
  ['fence', 34, 6, 1],
  ['fence', 48, 6, 1],
  ['fence', 106, 5.6, 1],
  ['rock', 116, 21, 1],
  ['rock', 120, 24, 0.65],
  ['rock', 33, 73, 1.15],
  ['sled', 38, 85, 1],
  ['lamp', 119, 14, 1],
  ['logs', 14, 67, 1],
  ['flag', 108, 52.6, 1, 'me'],
  ['flag', 52, 37.4, 1, 'them'],
  ['pile', 123, 62, 1],
  ['pile', 37, 29, 1],
  ['tree', -9, 28, 1.1],
  ['tree', -5, 58, 0.9],
  ['bush', -8, 44, 1],
  ['tree', -12, 76, 1.2],
  ['tree', 169, 46, 1.15],
  ['tree', 166, 74, 0.95],
  ['bush', 171, 60, 1],
  ['tree', 172, 27, 1],
);
function sfDecoOld(c, d) {
  const k = d[0];
  if (k === 'tree' || k === 'bush' || k === 'man') return sfDeco0(c, d);
  const x = d[1],
    y = d[2],
    s = d[3];
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineCap = 'round';
  const sh = (sx, rx, ry) => {
    c.fillStyle = 'rgba(95,118,150,.22)';
    c.beginPath();
    c.ellipse(sx, 0, rx, ry, -0.2, 0, 7);
    c.fill();
  };
  const snow = (sx, sy, rx, ry) => {
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(sx, sy, rx, ry, 0, 0, 7);
    c.fill();
  };
  if (k === 'fence') {
    sh(2, 9, 1.1);
    [-7, 0, 7].forEach(px => {
      const g = c.createLinearGradient(px - 0.5, 0, px + 0.5, 0);
      g.addColorStop(0, '#A9764A');
      g.addColorStop(1, '#6E4A2C');
      c.fillStyle = g;
      c.fillRect(px - 0.5, -4.4, 1, 4.6);
      snow(px, -4.4, 0.8, 0.42);
    });
    [-3.2, -1.7].forEach(ry => {
      c.strokeStyle = '#8A5A35';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(-7.4, ry);
      c.lineTo(7.4, ry);
      c.stroke();
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 0.26;
      c.beginPath();
      c.moveTo(-6.4, ry - 0.36);
      c.lineTo(-1, ry - 0.36);
      c.moveTo(0.9, ry - 0.36);
      c.lineTo(6.2, ry - 0.36);
      c.stroke();
    });
  } else if (k === 'rock') {
    sh(1.6, 3.4, 1);
    const g = c.createLinearGradient(-2.4, -3, 2.4, 0);
    g.addColorStop(0, '#AEB7C4');
    g.addColorStop(0.6, '#7D8796');
    g.addColorStop(1, '#5A6372');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-2.6, 0);
    c.quadraticCurveTo(-2.9, -2.2, -1, -2.9);
    c.quadraticCurveTo(1.2, -3.5, 2.4, -1.8);
    c.quadraticCurveTo(3, -0.4, 2.4, 0);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(60,68,82,.5)';
    c.lineWidth = 0.2;
    c.beginPath();
    c.moveTo(0.4, -1.6);
    c.lineTo(1, -0.5);
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.moveTo(-2.2, -1.9);
    c.quadraticCurveTo(-1, -3.6, 1.2, -3.3);
    c.quadraticCurveTo(2.5, -2.8, 2.2, -2);
    c.quadraticCurveTo(0.8, -2.5, 0, -1.9);
    c.quadraticCurveTo(-1, -2.4, -2.2, -1.9);
    c.fill();
  } else if (k === 'sled') {
    sh(1.5, 5, 1);
    c.strokeStyle = '#B5332B';
    c.lineWidth = 0.42;
    [
      [0.9, -0.8],
      [0, 0],
    ].forEach(([ox, oy]) => {
      c.beginPath();
      c.moveTo(-3.8 + ox, -0.3 + oy);
      c.lineTo(2.8 + ox, -0.3 + oy);
      c.quadraticCurveTo(4.3 + ox, -0.4 + oy, 4.3 + ox, -1.9 + oy);
      c.stroke();
    });
    c.strokeStyle = '#5E4126';
    c.lineWidth = 0.3;
    [
      [-2.6, 0],
      [1.6, 0],
    ].forEach(([px]) => {
      c.beginPath();
      c.moveTo(px, -0.4);
      c.lineTo(px + 0.2, -1.7);
      c.moveTo(px + 0.9, -1.2);
      c.lineTo(px + 1.1, -2.5);
      c.stroke();
    });
    const g = c.createLinearGradient(0, -2.8, 0, -1.5);
    g.addColorStop(0, '#D09A5E');
    g.addColorStop(1, '#9A6836');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-3.4, -1.6);
    c.lineTo(2.6, -1.6);
    c.lineTo(3.6, -2.7);
    c.lineTo(-2.4, -2.7);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(90,58,28,.6)';
    c.lineWidth = 0.16;
    [-0.33, 0, 0.33].forEach(u => {
      c.beginPath();
      c.moveTo(-3.1 + u + 0.35, -1.95 - u * 1.1 + 0.0);
      c.lineTo(2.9 + u + 0.35, -1.95 - u * 1.1);
      c.stroke();
    });
    c.strokeStyle = '#E8D9B8';
    c.lineWidth = 0.16;
    c.beginPath();
    c.moveTo(4.3, -1.9);
    c.quadraticCurveTo(6.2, -0.6, 7.4, -0.1);
    c.stroke();
    snow(-1.2, -2.75, 1.3, 0.3);
  } else if (k === 'lamp') {
    sh(1.6, 3, 0.8);
    const gl = c.createRadialGradient(0, -11.6, 0.4, 0, -11.6, 8);
    gl.addColorStop(0, 'rgba(255,214,130,.5)');
    gl.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = gl;
    c.beginPath();
    c.arc(0, -11.6, 8, 0, 7);
    c.fill();
    c.fillStyle = '#39414F';
    c.fillRect(-0.32, -10.4, 0.64, 10.5);
    c.fillRect(-0.75, -0.5, 1.5, 0.6);
    c.fillRect(-0.6, -10.7, 1.2, 0.4);
    c.fillStyle = '#FFD98A';
    c.fillRect(-0.95, -12.9, 1.9, 2.2);
    c.fillStyle = '#FFF6DC';
    c.fillRect(-0.35, -12.5, 0.7, 1.5);
    c.strokeStyle = '#39414F';
    c.lineWidth = 0.24;
    c.strokeRect(-0.95, -12.9, 1.9, 2.2);
    c.fillStyle = '#39414F';
    c.beginPath();
    c.moveTo(-1.35, -12.9);
    c.lineTo(0, -14.1);
    c.lineTo(1.35, -12.9);
    c.closePath();
    c.fill();
    snow(0, -13.75, 0.95, 0.4);
    c.fillStyle = '#C0392B';
    c.beginPath();
    c.arc(0.75, -10.2, 0.5, 0, 7);
    c.fill();
    c.fillStyle = '#2F7D52';
    c.beginPath();
    c.ellipse(-0.1, -10.25, 0.75, 0.35, -0.3, 0, 7);
    c.fill();
  } else if (k === 'logs') {
    sh(1.8, 3.8, 1);
    [
      [-1.5, -1.1],
      [1.5, -1.1],
      [0, -3],
    ].forEach(([lx, ly]) => {
      c.fillStyle = '#6B4A2F';
      c.beginPath();
      c.ellipse(lx + 1.2, ly - 0.5, 1.5, 1.15, 0, 0, 7);
      c.fill();
      c.fillRect(lx, ly - 1.65, 1.2, 2.3);
      const g = c.createRadialGradient(lx, ly - 0.5, 0.1, lx, ly - 0.5, 1.3);
      g.addColorStop(0, '#E9C897');
      g.addColorStop(1, '#B88A52');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(lx, ly - 0.5, 1.25, 1.15, 0, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(120,80,40,.6)';
      c.lineWidth = 0.14;
      c.beginPath();
      c.ellipse(lx, ly - 0.5, 0.65, 0.6, 0, 0, 7);
      c.stroke();
    });
    snow(0.7, -4.25, 1.7, 0.5);
  } else if (k === 'pile') {
    sh(1.2, 2.6, 0.8);
    [
      [-1.3, -0.8],
      [0, -0.8],
      [1.3, -0.8],
      [-0.65, -1.9],
      [0.65, -1.9],
      [0, -3],
    ].forEach(([bx, by]) => {
      const g = c.createRadialGradient(bx - 0.25, by - 0.3, 0.05, bx, by, 0.82);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.7, '#EDF3FA');
      g.addColorStop(1, '#B5C9E2');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx, by, 0.78, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(110,140,185,.5)';
      c.lineWidth = 0.1;
      c.stroke();
    });
  } else if (k === 'flag') {
    const col = sfCol(d[4]),
      w = Math.sin(performance.now() / 330 + x) * 0.45;
    c.strokeStyle = '#6B4A2F';
    c.lineWidth = 0.42;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -12.4);
    c.stroke();
    const g = c.createLinearGradient(0, 0, 5.6, 0);
    g.addColorStop(0, sfShade(col, 0.15));
    g.addColorStop(1, sfShade(col, -0.25));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -12.2);
    c.quadraticCurveTo(2.6, -12.6 + w, 5.6, -10.7 + w);
    c.quadraticCurveTo(2.8, -10.2 - w * 0.5, 0, -9);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(20,30,60,.35)';
    c.lineWidth = 0.16;
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(1.7, -10.9 + w * 0.4, 0.62, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(0, -12.5, 0.5, 0, 7);
    c.fill();
  }
  c.restore();
}
const SF_KIDS = {
  'f-stand': ['gi/d1b5d0bd679f7b.webp?v=1', 'gi/33a13945c315c4.webp?v=1', 94, 150],
  'f-walk1': ['gi/034195297f99e1.webp?v=1', 'gi/c0bc2a3dfc54b5.webp?v=1', 96, 150],
  'f-walk2': ['gi/a077492d5146b0.webp?v=1', 'gi/142d9f246b5e9b.webp?v=1', 93, 150],
  'f-wind': ['gi/8f4bc98e762f35.webp?v=1', 'gi/3bedca0782cec0.webp?v=1', 105, 150],
  'f-throw': ['gi/775134a2e49c93.webp?v=1', 'gi/adc1591c7c49ed.webp?v=1', 135, 150],
  'f-hit': ['gi/fb7ef3ee97b2d7.webp?v=1', 'gi/1f3c72acfa2cd4.webp?v=1', 117, 150],
  'f-cheer': ['gi/83697656eef5c9.webp?v=1', 'gi/5d0041fa3c8ebb.webp?v=1', 110, 150],
  down: ['gi/21dc3936f39a19.webp?v=1', 'gi/22669d63a28d41.webp?v=1', 188, 175],
  'b-stand': ['gi/20402286b8bb8d.webp?v=1', 'gi/e4cbe33923b754.webp?v=1', 91, 150],
  'b-walk1': ['gi/955831eb371c14.webp?v=1', 'gi/786f8014843d17.webp?v=1', 92, 150],
  'b-walk2': ['gi/4f510452fdcdb3.webp?v=1', 'gi/8676556da8255e.webp?v=1', 99, 150],
  'b-wind': ['gi/ece1d20fd7ead7.webp?v=1', 'gi/f6e6234ca229bc.webp?v=1', 114, 150],
};
const SF_PROPS = {
  'fort-front': ['gi/8bd8a80f36adc2.webp?v=1', 253, 150],
  'fort-back': ['gi/b0422ef24a0a02.webp?v=1', 262, 150],
  pile: ['gi/c3290e65d4d624.webp?v=1', 108, 90],
  tree: ['gi/dfd15526e4ab26.webp?v=1', 162, 220],
  snowman: ['gi/7b74d9c0dd1259.webp?v=1', 136, 170],
  sled: ['gi/6402065ee52673.webp?v=1', 153, 100],
  fence: ['gi/b9f45529bd9d66.webp?v=1', 173, 110],
  lamp: ['gi/abc7c92685132b.webp?v=1', 144, 220],
};
/* Art only. Falls back to the drawn versions until the pictures have loaded. Data in 89_snowball_sprites_data.js. */
const SFA = { n: 0, need: 0, k: {}, p: {} };
(() => {
  const ld = (src, cb) => {
    SFA.need++;
    const i = new Image();
    i.onload = () => {
      SFA.n++;
      cb && cb();
    };
    i.src = src;
    return i;
  };
  for (const n in SF_KIDS)
    SFA.k[n] = { b: ld(SF_KIDS[n][0]), t: ld(SF_KIDS[n][1]), w: SF_KIDS[n][2], h: SF_KIDS[n][3] };
  for (const n in SF_PROPS) SFA.p[n] = { i: ld(SF_PROPS[n][0]), w: SF_PROPS[n][1], h: SF_PROPS[n][2] };
})();
const sfArtReady = () => SFA.need > 0 && SFA.n >= SFA.need;
const SF_POSE = {
  f: {
    st: 'f-stand',
    w1: 'f-walk1',
    w2: 'f-walk2',
    ch: 'f-wind',
    th: 'f-throw',
    hit: 'f-hit',
    dn: 'down',
    win: 'f-cheer',
  },
  b: { st: 'b-stand', w1: 'b-walk1', w2: 'b-walk2', ch: 'b-wind', th: 'b-walk1', hit: 'b-stand', dn: 'down' },
};
function sfSprite(col, pose, back) {
  if (!sfArtReady()) return sfSpriteOld(col, pose, back);
  const S = SnowballState,
    key = 'n' + col + pose + (back ? 'b' : 'f');
  let sp = S.cache[key];
  if (sp) return sp;
  const A = SFA.k[SF_POSE[back ? 'b' : 'f'][pose] || (back ? 'b-stand' : 'f-stand')],
    ppl = S.res / 34,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(46 * ppl);
  cv.height = Math.ceil(42 * ppl);
  const c = cv.getContext('2d');
  /* tint layer: the white parka, hat and scarf multiplied by the team colour */ const tc =
    document.createElement('canvas');
  tc.width = A.w;
  tc.height = A.h;
  const t = tc.getContext('2d');
  t.drawImage(A.t, 0, 0);
  t.globalCompositeOperation = 'multiply';
  t.fillStyle = col;
  t.fillRect(0, 0, A.w, A.h);
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(A.t, 0, 0);
  const down = pose === 'dn',
    hU = down ? 23 : 37,
    wU = (hU * A.w) / A.h,
    x = (23 - wU / 2) * ppl,
    y = (39.4 - hU) * ppl;
  c.imageSmoothingQuality = 'high';
  if (pose === 'hit' && back) {
    c.translate(23 * ppl, 39 * ppl);
    c.rotate(0.2);
    c.translate(-23 * ppl, -39 * ppl);
  }
  c.drawImage(A.b, x, y, wU * ppl, hU * ppl);
  c.drawImage(tc, x, y, wU * ppl, hU * ppl);
  if (pose === 'hit' && back) {
    c.fillStyle = 'rgba(255,255,255,.95)';
    [
      [24, 20, 3.2],
      [27, 23, 2],
      [21, 24, 1.8],
      [26, 11, 1.8],
    ].forEach(([px, py, r]) => {
      c.beginPath();
      c.arc(px * ppl, py * ppl, r * ppl, 0, 7);
      c.fill();
    });
  }
  S.cache[key] = cv;
  return cv;
}
function sfFortSprite(P, cx, cy) {
  if (!sfArtReady()) return sfFortSpriteOld(P, cx, cy);
  const S = SnowballState,
    kk = 'nfort' + cx;
  let sp = S.cache[kk];
  if (sp) return sp;
  const ppl = (S.res / 34) * 3,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(44 * ppl);
  cv.height = Math.ceil(26 * ppl);
  const c = cv.getContext('2d');
  c.scale(ppl, ppl);
  /* my fort is seen from inside (wall on the far side), theirs from outside */ const mine = cx > 80,
    A = SFA.p[mine ? 'fort-back' : 'fort-front'],
    w = 31,
    h = (w * A.h) / A.w,
    yc = mine ? 9.2 : 16.6;
  c.fillStyle = 'rgba(104,138,190,.35)';
  c.beginPath();
  c.ellipse(23.2, yc + h * 0.42, w * 0.5, h * 0.22, 0, 0, 7);
  c.fill();
  c.imageSmoothingQuality = 'high';
  c.drawImage(A.i, 22 - w / 2, yc - h / 2, w, h);
  S.cache[kk] = cv;
  return cv;
}
function sfDeco(c, d) {
  const k = d[0],
    M = {
      tree: ['tree', 15.5],
      man: ['snowman', 10.5],
      sled: ['sled', 4.6],
      fence: ['fence', 6.4],
      lamp: ['lamp', 14],
      pile: ['pile', 4.2],
    }[k];
  if (!M || !sfArtReady()) return sfDecoOld(c, d);
  const A = SFA.p[M[0]],
    h = M[1] * d[3],
    w = (h * A.w) / A.h,
    x = d[1],
    y = d[2];
  c.fillStyle = 'rgba(95,118,150,.22)';
  c.beginPath();
  c.ellipse(x + w * 0.22, y, w * 0.52, Math.max(0.8, h * 0.07), -0.15, 0, 7);
  c.fill();
  if (k === 'lamp') {
    const gl = c.createRadialGradient(x, y - h * 0.78, 0.4, x, y - h * 0.78, 8);
    gl.addColorStop(0, 'rgba(255,214,130,.45)');
    gl.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = gl;
    c.beginPath();
    c.arc(x, y - h * 0.78, 8, 0, 7);
    c.fill();
  }
  c.drawImage(A.i, x - w / 2, y - h + h * 0.03, w, h);
}
/* the three fence pieces of the detail pass become one piece each; redraw the cached field once the art is in */
setTimeout(function chk() {
  if (sfArtReady()) {
    if (window.SnowballState && SnowballState.cache)
      for (const k in SnowballState.cache)
        if (/^(bg|fort)/.test(k) === false && k[0] !== 'n' && !/^bg/.test(k)) delete SnowballState.cache[k];
  } else setTimeout(chk, 150);
}, 150);
