/* convex hull (screen points) for shadows */
function cpHull(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [],
    up = [];
  for (const p of pts) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  up.pop();
  lo.pop();
  return lo.concat(up);
}
const CPN = 28,
  CPC = [...Array(CPN)].map((_, i) => [Math.cos((i / CPN) * Math.PI * 2), Math.sin((i / CPN) * Math.PI * 2)]);
const cpRing = (X, Y, Z, r, up) =>
  CPC.map(([a, b]) => {
    const p = cpProj(X + a * r, Y, Z + b * r);
    return [p[0], p[1] - (up || 0)];
  });
/* the cup's shadow on the table: hull of its base and its rim pushed along the light */
function cpCupShadow(X, Z) {
  return cpHull(cpRing(X, 0, Z, CP.rb).concat(cpRing(X + CP.AX * CP.CH, 0, Z + CP.AZ * CP.CH, CP.R)));
}
/* body gradients: red and blue are the sampled ones; the others take the red cup's light-to-dark shape and tint it */
const CPCOL = { r: CPGP.red.map(([u, h]) => [u, '#' + h]), b: CPGP.blue.map(([u, h]) => [u, '#' + h]) };
{
  const lum = CPGP.red.map(([u, h]) => [u, parseInt(h.slice(0, 2), 16) / 204]);
  for (const k in CPCOLS) {
    if (CPCOL[k]) continue;
    const c = CPCOLS[k][1],
      R = parseInt(c.slice(1, 3), 16),
      G = parseInt(c.slice(3, 5), 16),
      B = parseInt(c.slice(5, 7), 16);
    CPCOL[k] = lum.map(([u, l]) => {
      const f = k === 'k' ? 0.45 + 0.55 * l : 0.4 + 0.6 * l;
      return [u, `rgb(${Math.round(R * f)},${Math.round(G * f)},${Math.round(B * f)})`];
    });
  }
}
const cpPath = (c, pts) => {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
};
function cpCup(c, X, Z, up, alpha, shadow, col) {
  up = up || 0;
  if (alpha != null) c.globalAlpha = alpha;
  const rim = cpRing(X, CP.CH, Z, CP.R, up),
    base = cpRing(X, 0, Z, CP.rb, up);
  let rl = 0,
    rr = 0,
    bl = 0,
    br = 0;
  rim.forEach((p, i) => {
    if (p[0] < rim[rl][0]) rl = i;
    if (p[0] > rim[rr][0]) rr = i;
  });
  base.forEach((p, i) => {
    if (p[0] < base[bl][0]) bl = i;
    if (p[0] > base[br][0]) br = i;
  });
  /* contact shadow around the base (measured: 1.7 units of darkening below the base) */
  if (shadow) {
    let bx = 0,
      by = 0,
      bw = 0;
    for (const p of base) {
      bx += p[0];
      by += p[1];
    }
    bx /= CPN;
    by /= CPN;
    bw = base[br][0] - base[bl][0];
    const r = bw * 0.75,
      g = c.createRadialGradient(bx, by + bw * 0.12, bw * 0.2, bx, by + bw * 0.12, r);
    g.addColorStop(0, 'rgba(0,20,10,.42)');
    g.addColorStop(1, 'rgba(0,20,10,0)');
    c.save();
    c.translate(bx, by + bw * 0.12);
    c.scale(1, 0.55);
    c.translate(-bx, -(by + bw * 0.12));
    c.fillStyle = g;
    c.beginPath();
    c.arc(bx, by + bw * 0.12, r, 0, 7);
    c.fill();
    c.restore();
  }
  /* body: rim left -> base left -> near side of the base -> base right -> rim right -> far side of the rim */
  const pts = [rim[rl]];
  let i = bl;
  for (let n = 0; n < CPN; n++) {
    pts.push(base[i]);
    if (i === br) break;
    i = (i + CPN - 1) % CPN;
  }
  const near = pts.slice(1);
  if (near.length > 2 && near[Math.floor(near.length / 2)][1] < base[bl][1]) {
    pts.length = 1;
    i = bl;
    for (let n = 0; n < CPN; n++) {
      pts.push(base[i]);
      if (i === br) break;
      i = (i + 1) % CPN;
    }
  }
  pts.push(rim[rr]);
  let j = rr;
  for (let n = 0; n < CPN; n++) {
    j = (j + 1) % CPN;
    if (j === rl) break;
    pts.push(rim[j]);
  }
  const x0 = rim[rl][0],
    x1 = rim[rr][0],
    g = c.createLinearGradient(x0, 0, x1, 0);
  for (const [u, cc] of CPCOL[col] || CPCOL.r) g.addColorStop(u, cc);
  cpPath(c, pts);
  c.fillStyle = g;
  c.fill();
  /* lip and inside */
  let it = 1e9,
    ib = -1e9;
  for (const p of rim) {
    it = Math.min(it, p[1]);
    ib = Math.max(ib, p[1]);
  }
  const tx = (x0 + x1) / 2,
    rx = (x1 - x0) / 2,
    ry = (ib - it) / 2,
    irx = Math.max(0.2, rx - 0.3),
    iry = Math.max(0.12, ry - 0.5);
  let ty = (it + ib) / 2;
  c.beginPath();
  c.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = '#FFFFFF';
  c.fill();
  ty += 0.1;
  const ig = c.createLinearGradient(tx - irx, 0, tx + irx, 0);
  for (const [u, cc] of [
    [0, '#FFFFFF'],
    [0.22, '#FFFFFF'],
    [0.35, '#F8F8F8'],
    [0.5, '#E7E7E7'],
    [0.62, '#CBCBCB'],
    [0.72, '#B8B8B8'],
    [0.78, '#B2B2B2'],
    [1, '#A4A4A4'],
  ])
    ig.addColorStop(u, cc);
  c.beginPath();
  c.ellipse(tx, ty, irx, iry, 0, 0, Math.PI * 2);
  c.fillStyle = ig;
  c.fill();
  c.save();
  c.beginPath();
  c.ellipse(tx, ty, irx, iry, 0, 0, Math.PI * 2);
  c.clip();
  c.beginPath();
  c.ellipse(tx - irx * 0.26, ty - iry * 0.06, irx * 1.02, iry * 1.0, 0, 0, Math.PI * 2);
  c.rect(tx - irx - 2, ty - iry - 2, irx * 2 + 4, iry * 2 + 4);
  c.fillStyle = '#929292';
  c.fill('evenodd');
  c.restore();
  if (alpha != null) c.globalAlpha = 1;
  return { tx, ty, rx: irx, ry: iry };
}
function cpBallSprite() {
  return cpLayer('ball3', 16, 16, c => {
    const gr = c.createRadialGradient(6.2, 5.6, 0.5, 7.4, 7.4, 9.4);
    gr.addColorStop(0, '#FFFFFF');
    gr.addColorStop(0.55, '#FEFEFE');
    gr.addColorStop(0.8, '#EDEDED');
    gr.addColorStop(1, '#C9C9C9');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(8, 8, 8, 0, Math.PI * 2);
    c.fill();
  });
}
function cpGraySprite() {
  return cpLayer('ball-g', 16, 16, c => {
    const gr = c.createRadialGradient(10, 7, 0.5, 9, 8, 9);
    gr.addColorStop(0, '#AAACAA');
    gr.addColorStop(0.65, '#A4A6A4');
    gr.addColorStop(1, '#6F7A71');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(8, 8, 8, 0, Math.PI * 2);
    c.fill();
  });
}
const cpBallR = k => CP.br * Math.min(k, CP.kN * CP.kcap);
function cpBall(c, X, Y, Z, alpha, gray) {
  const p = cpProj(X, Y, Z),
    r = cpBallR(p[2]),
    S = gray ? cpGraySprite() : cpBallSprite();
  if (alpha != null) c.globalAlpha = alpha;
  c.drawImage(S.cv, p[0] - r, p[1] - r, 2 * r, 2 * r);
  if (alpha != null) c.globalAlpha = 1;
  return r;
}
/* hard shadow of the ball on the table, pushed along the light by its height */
function cpBallShadow(c, X, Y, Z, a) {
  const p = cpProj(X + CP.AX * Y, 0, Z + CP.AZ * Y),
    r = cpBallR(p[2]);
  const cx = p[0] - r * 0.45,
    cy = p[1] + r * 0.35,
    g = c.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.5);
  g.addColorStop(0, `rgba(0,0,0,${(a * 1.05).toFixed(3)})`);
  g.addColorStop(0.6, `rgba(0,0,0,${(a * 0.9).toFixed(3)})`);
  g.addColorStop(0.8, `rgba(0,0,0,${(a * 0.25).toFixed(3)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.translate(cx, cy);
  c.scale(1, 0.8);
  c.translate(-cx, -cy);
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, r * 1.5, 0, 7);
  c.fill();
  c.restore();
}
/*
 * The shadow stays on the table until the fling. Screen units, scaled by the cup's width on screen,
 * so it reads the same near or far.
 */
const CPK = { a: 0.4, b: 0.57, c: 0.7, d: 0.83, e: 1.03, f: 1.1, end: 1.25 };
/*
 * w = the cup's rim width on screen): 0.40s still after the ball drops in; up 1.4w in 0.17s (the cup
 * grows ~8%, it comes nearer the camera); settles to 1.0w in 0.13s; hovers 0.13s; drifts left 0.68w
 * in 0.2s leaning 4 degrees left; holds 0.07s; then flung right at ~1w per frame, leaning 11 degrees
 * right, rising slightly, gone in 0.13s. The shadow stays on the table until the fling.
 */
function cpSinkPose(t, w) {
  const eo = u => 1 - Math.pow(1 - u, 3),
    io = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    K = CPK;
  if (t < K.a) return { up: 0, dx: 0, sh: 1, sc: t < 0.16 ? 1 - 0.07 * Math.sin((Math.PI * t) / 0.16) : 1, lean: 0 };
  if (t < K.b) {
    const u = eo((t - K.a) / (K.b - K.a));
    return { up: 1.4 * w * u, dx: 0, sh: 1, sc: 1 + 0.08 * u, lean: 0 };
  }
  if (t < K.c) {
    const u = io((t - K.b) / (K.c - K.b));
    return { up: w * (1.4 - 0.4 * u), dx: 0, sh: 1, sc: 1.08 - 0.03 * u, lean: 0 };
  }
  if (t < K.d) return { up: w, dx: 0, sh: 1, sc: 1.05, lean: 0 };
  if (t < K.e) {
    const u = io((t - K.d) / (K.e - K.d));
    return { up: w, dx: -0.68 * w * u, sh: 1, sc: 1.05, lean: -4 * Math.sin(u * Math.PI) };
  }
  if (t < K.f) return { up: w, dx: -0.68 * w, sh: 1, sc: 1.05, lean: 0 };
  const u = t - K.f;
  return {
    up: w * (1 + 0.07 * Math.min(1, u / 0.13)),
    dx: w * (-0.68 + 26 * u + 60 * u * u),
    sh: 0,
    sc: 1.05,
    lean: 11 * Math.min(1, u / 0.07),
  };
}
function cpSinkDraw(c, X, Z, t, col) {
  const a = cpProj(X - CP.R, CP.CH, Z),
    b = cpProj(X + CP.R, CP.CH, Z),
    w = Math.abs(b[0] - a[0]),
    p = cpSinkPose(t, w);
  if (p.sh) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.32)';
    c.shadowBlur = 0.7 * (c.getTransform ? c.getTransform().a : 3);
    c.shadowOffsetX = 4000 * (c.getTransform ? c.getTransform().a : 3);
    c.translate(-4000, 0);
    cpPath(c, cpCupShadow(X, Z));
    c.fillStyle = 'rgba(0,0,0,0.001)';
    c.fill();
    c.restore();
  }
  /* scale and lean about the cup's base point on screen */
  const bp = cpProj(X, 0, Z),
    cx = bp[0] + p.dx,
    cy = bp[1] - p.up;
  c.save();
  c.translate(cx, cy);
  c.scale(p.sc, p.sc);
  c.rotate((p.lean * Math.PI) / 180);
  c.translate(-bp[0], -bp[1]);
  const r = cpCup(c, X, Z, 0, 1, false, col);
  c.restore();
  return r;
}
/* Widths in screen units: Balls Back 33, REDEMPTION 52.8 */
const CPBW = { 'Balls Back': 33, REDEMPTION: 52.8, OVERTIME: 45 };
function cpBan(txt) {
  const W = CPBW[txt] || 40;
  return cpLayer('ban|' + txt, W + 4, 13, c => {
    let f = 8;
    c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const m = c.measureText(txt).width;
    if (m > 0) {
      f *= W / m;
      c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    /* letters a little taller than the font */
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.translate((W + 4) / 2, 6.7);
    c.scale(1, 1.14);
    c.lineWidth = f * 0.34;
    c.strokeStyle = 'rgba(233,245,237,.95)';
    c.strokeText(txt, 0, 0);
    c.lineWidth = f * 0.2;
    c.strokeStyle = 'rgba(19,32,25,.95)';
    c.strokeText(txt, 0, 0);
    c.fillStyle = '#FFFFFF';
    c.fillText(txt, 0, 0);
  });
}
function cpSentBox() {
  return cpLayer('sentbox', 25, 7, c => {
    rrect(c, 0, 0, 25, 7, 1.2);
    c.fillStyle = 'rgba(0,0,0,.92)';
    c.fill();
    c.font = '900 2.9px Nunito,"Arial Black",sans-serif';
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText('Sent', 14.2, 3.65);
  });
}
function cpResBox(txt, bg) {
  return cpLayer('res|' + txt, 43.4, 10.4, c => {
    rrect(c, 0, 0, 43.4, 10.4, 1.3);
    c.fillStyle = bg;
    c.fill();
    let f = 3.6;
    c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const m = c.measureText('You lost!').width;
    if (m > 0) {
      f *= 20.3 / m;
      c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    {
      const tw = c.measureText(txt).width;
      if (tw > 38) {
        f *= 38 / tw;
        c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
      }
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText(txt, 21.7, 5.4);
  });
}
/* fill every cache this size will need (both cameras, every row, the words) so no frame mid-animation pays for it */
function cpWarm(cv, g) {
  if (g) {
    const opp = other(me);
    for (const t of [me, opp])
      cpHud({ ...g, turn: t, status: 'active' }, `hud|${nameOf(me)}|${nameOf(opp)}|${t}|active|${PCOL[me]}`, me, opp);
  }
  cpBallSprite();
  cpGraySprite();
  for (const t of Object.keys(CPBW)) cpBan(t);
  cpCap('Swipe up to throw', 'rgba(0,0,0,.5)', '#fff');
  cpSentBox();
  cpResBox(nameOf(other(me)) + ' won!', '#2A2D3A');
  cpResBox('You won!', '#C93A80');
  cpBox('Waiting for opponent...');
}
function cpBox(txt) {
  return cpLayer('box2|' + txt, 66, 11, c => {
    rrect(c, 0.1, 0, 64.2, 10.6, 1);
    c.fillStyle = 'rgba(0,0,0,.62)';
    c.fill();
    let f = 4.6;
    c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const w = c.measureText(txt).width;
    if (w > 0) {
      f *= 52.5 / w;
      c.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFFFFF';
    c.fillText(txt, 32.2, 5.55);
  });
}
function cpCap(txt, bg, fg, big) {
  const key = `c|${txt}|${bg}|${fg}|${big ? 1 : 0}`,
    size = big ? 5.4 : 3.3,
    hh = big ? 9.5 : 6,
    w = txt.length * size * 0.66 + (big ? 10 : 7) + 2;
  return cpLayer(key, w, hh + 2, c => {
    c.font = `900 ${size}px Nunito,"Arial Black",sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const tw = c.measureText(txt).width + (big ? 10 : 7);
    rrect(c, w / 2 - tw / 2, 1, tw, hh, hh / 2);
    c.fillStyle = bg;
    c.fill();
    c.fillStyle = fg;
    c.fillText(txt, w / 2, 1 + hh / 2 + 0.3);
  });
}
function avatarKey() {
  try {
    return (
      '|' +
      [me, other(me)]
        .map(p => {
          const e = CH.img(p);
          return e.complete && e.naturalWidth ? 1 : 0;
        })
        .join('') +
      (window.C3D ? C3D.ver : 0)
    );
  } catch (_) {
    return '';
  }
}
function cpHud(g, hk, me, opp, noOpp, glow) {
  return cpLayer(hk + avatarKey(), 100, 25, cx => {
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    if (glow) {
      const x = glow === me ? 7.92 : 92.6,
        y = 10.2,
        gg = cx.createRadialGradient(x, y, 5, x, y, 10);
      gg.addColorStop(0, 'rgba(255,229,0,.95)');
      gg.addColorStop(0.45, 'rgba(255,212,0,.55)');
      gg.addColorStop(1, 'rgba(255,212,0,0)');
      cx.fillStyle = gg;
      cx.beginPath();
      cx.arc(x, y, 10, 0, 7);
      cx.fill();
    }
    const av = (x, p, lbl) => {
      const y = 10.2,
        r = 5.5;
      const ag = cx.createRadialGradient(x - 2, y - 2.2, 1, x, y, r);
      ag.addColorStop(0, '#fff');
      ag.addColorStop(1, PCOL[p]);
      cx.fillStyle = ag;
      cx.beginPath();
      cx.arc(x, y, r, 0, 7);
      cx.fill();
      if (!CH.drawHead(cx, p, x, y, r)) {
        cx.save();
        cx.beginPath();
        cx.arc(x, y, r, 0, 7);
        cx.clip();
        cx.fillStyle = 'rgba(20,20,31,.82)';
        cx.beginPath();
        cx.arc(x, y - 1.2, 2.3, 0, 7);
        cx.fill();
        cx.beginPath();
        cx.ellipse(x, y + 5.4, 4.4, 3.8, 0, 0, 7);
        cx.fill();
        cx.restore();
      }
      if (lbl) {
        cx.font = '900 3.9px Nunito,"Arial Black",sans-serif';
        cx.lineJoin = 'round';
        cx.lineWidth = 0.75;
        cx.strokeStyle = 'rgba(30,52,18,.92)';
        cx.strokeText(lbl, x + 0.05, 18.9);
        cx.fillStyle = '#C2D9A6';
        cx.fillText(lbl, x + 0.05, 18.9);
      }
    };
    av(7.92, me, 'You');
    if (!noOpp) av(92.6, opp, '');
  });
}
