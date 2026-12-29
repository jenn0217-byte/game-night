/* convex hull (screen points) for shadows */
function cupHull(pts) {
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
const CUP_POINTS = 28,
  CUP_CIRCLE = [...Array(CUP_POINTS)].map((_, i) => [
    Math.cos((i / CUP_POINTS) * Math.PI * 2),
    Math.sin((i / CUP_POINTS) * Math.PI * 2),
  ]);
const cupRing = (X, Y, Z, r, up) =>
  CUP_CIRCLE.map(([a, b]) => {
    const p = cupProject(X + a * r, Y, Z + b * r);
    return [p[0], p[1] - (up || 0)];
  });
/* the cup's shadow on the table: hull of its base and its rim pushed along the light */
function cupShadow(X, Z) {
  return cupHull(cupRing(X, 0, Z, CP.rb).concat(cupRing(X + CP.AX * CP.CH, 0, Z + CP.AZ * CP.CH, CP.R)));
}
/* body gradients: red and blue are the sampled ones; the others take the red cup's light-to-dark shape and tint it */
const CUP_SHADES = { r: CUP_ART.red.map(([u, h]) => [u, '#' + h]), b: CUP_ART.blue.map(([u, h]) => [u, '#' + h]) };
{
  const lum = CUP_ART.red.map(([u, h]) => [u, parseInt(h.slice(0, 2), 16) / 204]);
  for (const k in CUP_COLORS) {
    if (CUP_SHADES[k]) continue;
    const c = CUP_COLORS[k][1],
      R = parseInt(c.slice(1, 3), 16),
      G = parseInt(c.slice(3, 5), 16),
      B = parseInt(c.slice(5, 7), 16);
    CUP_SHADES[k] = lum.map(([u, l]) => {
      const f = k === 'k' ? 0.45 + 0.55 * l : 0.4 + 0.6 * l;
      return [u, `rgb(${Math.round(R * f)},${Math.round(G * f)},${Math.round(B * f)})`];
    });
  }
}
const cupPath = (ctx, pts) => {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
};
function drawPartyCup(ctx, X, Z, up, alpha, shadow, col) {
  up = up || 0;
  if (alpha != null) ctx.globalAlpha = alpha;
  const rim = cupRing(X, CP.CH, Z, CP.R, up),
    base = cupRing(X, 0, Z, CP.rb, up);
  let rimLeft = 0,
    rimRight = 0,
    baseLeft = 0,
    baseRight = 0;
  rim.forEach((p, i) => {
    if (p[0] < rim[rimLeft][0]) rimLeft = i;
    if (p[0] > rim[rimRight][0]) rimRight = i;
  });
  base.forEach((p, i) => {
    if (p[0] < base[baseLeft][0]) baseLeft = i;
    if (p[0] > base[baseRight][0]) baseRight = i;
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
    bx /= CUP_POINTS;
    by /= CUP_POINTS;
    bw = base[baseRight][0] - base[baseLeft][0];
    const r = bw * 0.75,
      gradient = ctx.createRadialGradient(bx, by + bw * 0.12, bw * 0.2, bx, by + bw * 0.12, r);
    gradient.addColorStop(0, 'rgba(0,20,10,.42)');
    gradient.addColorStop(1, 'rgba(0,20,10,0)');
    ctx.save();
    ctx.translate(bx, by + bw * 0.12);
    ctx.scale(1, 0.55);
    ctx.translate(-bx, -(by + bw * 0.12));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(bx, by + bw * 0.12, r, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  /* body: rim left -> base left -> near side of the base -> base right -> rim right -> far side of the rim */
  const pts = [rim[rimLeft]];
  let i = baseLeft;
  for (let n = 0; n < CUP_POINTS; n++) {
    pts.push(base[i]);
    if (i === baseRight) break;
    i = (i + CUP_POINTS - 1) % CUP_POINTS;
  }
  const near = pts.slice(1);
  if (near.length > 2 && near[Math.floor(near.length / 2)][1] < base[baseLeft][1]) {
    pts.length = 1;
    i = baseLeft;
    for (let n = 0; n < CUP_POINTS; n++) {
      pts.push(base[i]);
      if (i === baseRight) break;
      i = (i + 1) % CUP_POINTS;
    }
  }
  pts.push(rim[rimRight]);
  let j = rimRight;
  for (let n = 0; n < CUP_POINTS; n++) {
    j = (j + 1) % CUP_POINTS;
    if (j === rimLeft) break;
    pts.push(rim[j]);
  }
  const x0 = rim[rimLeft][0],
    x1 = rim[rimRight][0],
    gradient = ctx.createLinearGradient(x0, 0, x1, 0);
  for (const [u, cc] of CUP_SHADES[col] || CUP_SHADES.r) gradient.addColorStop(u, cc);
  cupPath(ctx, pts);
  ctx.fillStyle = gradient;
  ctx.fill();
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
  ctx.beginPath();
  ctx.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ty += 0.1;
  const ig = ctx.createLinearGradient(tx - irx, 0, tx + irx, 0);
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
  ctx.beginPath();
  ctx.ellipse(tx, ty, irx, iry, 0, 0, Math.PI * 2);
  ctx.fillStyle = ig;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(tx, ty, irx, iry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(tx - irx * 0.26, ty - iry * 0.06, irx * 1.02, iry * 1.0, 0, 0, Math.PI * 2);
  ctx.rect(tx - irx - 2, ty - iry - 2, irx * 2 + 4, iry * 2 + 4);
  ctx.fillStyle = '#929292';
  ctx.fill('evenodd');
  ctx.restore();
  if (alpha != null) ctx.globalAlpha = 1;
  return { tx, ty, rx: irx, ry: iry };
}
function cupBallSprite() {
  return cupLayer('ball3', 16, 16, ctx => {
    const gradient = ctx.createRadialGradient(6.2, 5.6, 0.5, 7.4, 7.4, 9.4);
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.55, '#FEFEFE');
    gradient.addColorStop(0.8, '#EDEDED');
    gradient.addColorStop(1, '#C9C9C9');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(8, 8, 8, 0, Math.PI * 2);
    ctx.fill();
  });
}
function cupGraySprite() {
  return cupLayer('ball-g', 16, 16, ctx => {
    const gradient = ctx.createRadialGradient(10, 7, 0.5, 9, 8, 9);
    gradient.addColorStop(0, '#AAACAA');
    gradient.addColorStop(0.65, '#A4A6A4');
    gradient.addColorStop(1, '#6F7A71');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(8, 8, 8, 0, Math.PI * 2);
    ctx.fill();
  });
}
const cupBallRadius = k => CP.br * Math.min(k, CP.kN * CP.kcap);
function cupBall(ctx, X, Y, Z, alpha, gray) {
  const p = cupProject(X, Y, Z),
    r = cupBallRadius(p[2]),
    state = gray ? cupGraySprite() : cupBallSprite();
  if (alpha != null) ctx.globalAlpha = alpha;
  ctx.drawImage(state.cv, p[0] - r, p[1] - r, 2 * r, 2 * r);
  if (alpha != null) ctx.globalAlpha = 1;
  return r;
}
/* hard shadow of the ball on the table, pushed along the light by its height */
function cupBallShadow(ctx, X, Y, Z, a) {
  const p = cupProject(X + CP.AX * Y, 0, Z + CP.AZ * Y),
    r = cupBallRadius(p[2]);
  const cx = p[0] - r * 0.45,
    cy = p[1] + r * 0.35,
    gradient = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.5);
  gradient.addColorStop(0, `rgba(0,0,0,${(a * 1.05).toFixed(3)})`);
  gradient.addColorStop(0.6, `rgba(0,0,0,${(a * 0.9).toFixed(3)})`);
  gradient.addColorStop(0.8, `rgba(0,0,0,${(a * 0.25).toFixed(3)})`);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.8);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.5, 0, 7);
  ctx.fill();
  ctx.restore();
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
function cupSinkPose(sink, w) {
  const eo = u => 1 - Math.pow(1 - u, 3),
    io = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    K = CPK;
  if (sink < K.a)
    return { up: 0, dx: 0, sh: 1, sc: sink < 0.16 ? 1 - 0.07 * Math.sin((Math.PI * sink) / 0.16) : 1, lean: 0 };
  if (sink < K.b) {
    const u = eo((sink - K.a) / (K.b - K.a));
    return { up: 1.4 * w * u, dx: 0, sh: 1, sc: 1 + 0.08 * u, lean: 0 };
  }
  if (sink < K.c) {
    const u = io((sink - K.b) / (K.c - K.b));
    return { up: w * (1.4 - 0.4 * u), dx: 0, sh: 1, sc: 1.08 - 0.03 * u, lean: 0 };
  }
  if (sink < K.d) return { up: w, dx: 0, sh: 1, sc: 1.05, lean: 0 };
  if (sink < K.e) {
    const u = io((sink - K.d) / (K.e - K.d));
    return { up: w, dx: -0.68 * w * u, sh: 1, sc: 1.05, lean: -4 * Math.sin(u * Math.PI) };
  }
  if (sink < K.f) return { up: w, dx: -0.68 * w, sh: 1, sc: 1.05, lean: 0 };
  const u = sink - K.f;
  return {
    up: w * (1 + 0.07 * Math.min(1, u / 0.13)),
    dx: w * (-0.68 + 26 * u + 60 * u * u),
    sh: 0,
    sc: 1.05,
    lean: 11 * Math.min(1, u / 0.07),
  };
}
function cupSinkDraw(ctx, X, Z, sink, col) {
  const a = cupProject(X - CP.R, CP.CH, Z),
    b = cupProject(X + CP.R, CP.CH, Z),
    w = Math.abs(b[0] - a[0]),
    p = cupSinkPose(sink, w);
  if (p.sh) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.32)';
    ctx.shadowBlur = 0.7 * (ctx.getTransform ? ctx.getTransform().a : 3);
    ctx.shadowOffsetX = 4000 * (ctx.getTransform ? ctx.getTransform().a : 3);
    ctx.translate(-4000, 0);
    cupPath(ctx, cupShadow(X, Z));
    ctx.fillStyle = 'rgba(0,0,0,0.001)';
    ctx.fill();
    ctx.restore();
  }
  /* scale and lean about the cup's base point on screen */
  const bp = cupProject(X, 0, Z),
    cx = bp[0] + p.dx,
    cy = bp[1] - p.up;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(p.sc, p.sc);
  ctx.rotate((p.lean * Math.PI) / 180);
  ctx.translate(-bp[0], -bp[1]);
  const r = drawPartyCup(ctx, X, Z, 0, 1, false, col);
  ctx.restore();
  return r;
}
/* Widths in screen units: Balls Back 33, REDEMPTION 52.8 */
const CUP_BANNER_WIDTHS = { 'Balls Back': 33, REDEMPTION: 52.8, OVERTIME: 45 };
function cupBanner(txt) {
  const W = CUP_BANNER_WIDTHS[txt] || 40;
  return cupLayer('ban|' + txt, W + 4, 13, ctx => {
    let f = 8;
    ctx.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const width = ctx.measureText(txt).width;
    if (width > 0) {
      f *= W / width;
      ctx.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    /* letters a little taller than the font */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.translate((W + 4) / 2, 6.7);
    ctx.scale(1, 1.14);
    ctx.lineWidth = f * 0.34;
    ctx.strokeStyle = 'rgba(233,245,237,.95)';
    ctx.strokeText(txt, 0, 0);
    ctx.lineWidth = f * 0.2;
    ctx.strokeStyle = 'rgba(19,32,25,.95)';
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(txt, 0, 0);
  });
}
function cupSentBox() {
  return cupLayer('sentbox', 25, 7, ctx => {
    roundedRect(ctx, 0, 0, 25, 7, 1.2);
    ctx.fillStyle = 'rgba(0,0,0,.92)';
    ctx.fill();
    ctx.font = '900 2.9px Nunito,"Arial Black",sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('Sent', 14.2, 3.65);
  });
}
function cupResultBox(txt, bg) {
  return cupLayer('res|' + txt, 43.4, 10.4, ctx => {
    roundedRect(ctx, 0, 0, 43.4, 10.4, 1.3);
    ctx.fillStyle = bg;
    ctx.fill();
    let f = 3.6;
    ctx.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const width = ctx.measureText('You lost!').width;
    if (width > 0) {
      f *= 20.3 / width;
      ctx.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    {
      const textWidth = ctx.measureText(txt).width;
      if (textWidth > 38) {
        f *= 38 / textWidth;
        ctx.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
      }
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(txt, 21.7, 5.4);
  });
}
/* fill every cache this size will need (both cameras, every row, the words) so no frame mid-animation pays for it */
function cupWarm(view, game) {
  if (game) {
    const opp = other(me);
    for (const t of [me, opp])
      cupHud(
        { ...game, turn: t, status: 'active' },
        `hud|${nameOf(me)}|${nameOf(opp)}|${t}|active|${PLAYER_COLORS[me]}`,
        me,
        opp,
      );
  }
  cupBallSprite();
  cupGraySprite();
  for (const t of Object.keys(CUP_BANNER_WIDTHS)) cupBanner(t);
  cupCapsule('Swipe up to throw', 'rgba(0,0,0,.5)', '#fff');
  cupSentBox();
  cupResultBox(nameOf(other(me)) + ' won!', '#2A2D3A');
  cupResultBox('You won!', '#C93A80');
  cupBox('Waiting for opponent...');
}
function cupBox(txt) {
  return cupLayer('box2|' + txt, 66, 11, ctx => {
    roundedRect(ctx, 0.1, 0, 64.2, 10.6, 1);
    ctx.fillStyle = 'rgba(0,0,0,.62)';
    ctx.fill();
    let f = 4.6;
    ctx.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    const textWidth = ctx.measureText(txt).width;
    if (textWidth > 0) {
      f *= 52.5 / textWidth;
      ctx.font = `900 ${f}px Nunito,"Arial Black",sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(txt, 32.2, 5.55);
  });
}
function cupCapsule(txt, bg, fg, big) {
  const key = `c|${txt}|${bg}|${fg}|${big ? 1 : 0}`,
    size = big ? 5.4 : 3.3,
    hh = big ? 9.5 : 6,
    w = txt.length * size * 0.66 + (big ? 10 : 7) + 2;
  return cupLayer(key, w, hh + 2, ctx => {
    ctx.font = `900 ${size}px Nunito,"Arial Black",sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(txt).width + (big ? 10 : 7);
    roundedRect(ctx, w / 2 - textWidth / 2, 1, textWidth, hh, hh / 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.fillText(txt, w / 2, 1 + hh / 2 + 0.3);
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
function cupHud(game, hk, me, opp, noOpp, glow) {
  return cupLayer(hk + avatarKey(), 100, 25, ctx => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (glow) {
      const x = glow === me ? 7.92 : 92.6,
        y = 10.2,
        gradient = ctx.createRadialGradient(x, y, 5, x, y, 10);
      gradient.addColorStop(0, 'rgba(255,229,0,.95)');
      gradient.addColorStop(0.45, 'rgba(255,212,0,.55)');
      gradient.addColorStop(1, 'rgba(255,212,0,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, 7);
      ctx.fill();
    }
    const av = (x, p, lbl) => {
      const y = 10.2,
        r = 5.5;
      const gradient = ctx.createRadialGradient(x - 2, y - 2.2, 1, x, y, r);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(1, PLAYER_COLORS[p]);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      if (!CH.drawHead(ctx, p, x, y, r)) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.clip();
        ctx.fillStyle = 'rgba(20,20,31,.82)';
        ctx.beginPath();
        ctx.arc(x, y - 1.2, 2.3, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x, y + 5.4, 4.4, 3.8, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      if (lbl) {
        ctx.font = '900 3.9px Nunito,"Arial Black",sans-serif';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 0.75;
        ctx.strokeStyle = 'rgba(30,52,18,.92)';
        ctx.strokeText(lbl, x + 0.05, 18.9);
        ctx.fillStyle = '#C2D9A6';
        ctx.fillText(lbl, x + 0.05, 18.9);
      }
    };
    av(7.92, me, 'You');
    if (!noOpp) av(92.6, opp, '');
  });
}
