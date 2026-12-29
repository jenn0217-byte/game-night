/* Mini Golf: draws the course */
/* par from the shortest tile path between tee and cup */
const golfPar = h => {
  if (h._par) return h._par;
  const grid = golfHoleGeometry(h),
    ok = new Set(grid.polys.filter(o => !'xW'.includes(o.ch)).map(options => options.c + ',' + options.r)),
    t = [Math.floor(h.tee[0]), Math.floor(h.tee[1])],
    e = Math.floor(h.cup[0]) + ',' + Math.floor(h.cup[1]);
  let fr = [t],
    seen = new Set([t.join(',')]),
    d = 0,
    shapeIndex = 99;
  while (fr.length && d < 60) {
    const nx = [];
    for (const [c, r] of fr) {
      if (c + ',' + r === e) {
        shapeIndex = d;
        break;
      }
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = c + dc + ',' + (r + dr);
        if (ok.has(k) && !seen.has(k)) {
          seen.add(k);
          nx.push([c + dc, r + dr]);
        }
      }
    }
    if (shapeIndex < 99) break;
    fr = nx;
    d++;
  }
  if (shapeIndex >= 99) shapeIndex = grid.rows + grid.cols;
  const busy = (h.ob || []).filter(o => o[0] === 'mill' || o[0] === 'bump').length + (h.mv || []).length;
  return (h._par = Math.max(2, Math.min(5, 2 + Math.floor(shapeIndex / 4) + (busy >= 3 ? 1 : 0))));
};
/* the plate at the top: HOLE n/N · PAR p · STROKES s */
function golfPlate(ctx, game, state) {
  if (state.intro || !game.holes) return;
  const holeCount = golfHolesIn(game),
    hi = Math.min(state.hole, holeCount - 1),
    h = golfHole(game.holes[hi]),
    par = golfPar(h),
    r = currentGolfRun(game, me),
    mine = r && r.hole === hi ? r.n || 0 : (((game.card && game.card[me]) || [])[hi] ?? 0);
  const txt = `HOLE ${hi + 1}/${holeCount}`,
    L = golfUi('plate|' + txt + '|' + par + '|' + mine, 52, 9.6, ctx => {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      roundedRect(ctx, 0.4, 1.1, 51.2, 8.1, 4);
      ctx.fill();
      const gradient = ctx.createLinearGradient(0, 0, 0, 9);
      gradient.addColorStop(0, '#2d2a5c');
      gradient.addColorStop(1, '#1b1938');
      ctx.fillStyle = gradient;
      roundedRect(ctx, 0.4, 0.4, 51.2, 8.1, 4);
      ctx.fill();
      ctx.strokeStyle = '#FFD447';
      ctx.lineWidth = 0.55;
      ctx.stroke();
      const fontOf = (w, p) => `${w} ${p}px Fredoka,-apple-system,"SF Pro Display",Arial,sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff';
      ctx.font = fontOf(800, 3.2);
      ctx.fillText(txt, 3, 4.6);
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.fillRect(19.2, 2, 0.25, 5.2);
      ctx.fillStyle = '#FFD447';
      ctx.font = fontOf(800, 2.2);
      ctx.fillText('PAR', 20.9, 4.6);
      ctx.fillStyle = '#fff';
      ctx.font = fontOf(800, 3.5);
      ctx.fillText(String(par), 26, 4.7);
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.fillRect(29.6, 2, 0.25, 5.2);
      ctx.fillStyle = '#FFD447';
      ctx.font = fontOf(800, 2.2);
      ctx.fillText('STROKES', 31.3, 4.6);
      ctx.fillStyle = '#fff';
      ctx.font = fontOf(800, 3.5);
      ctx.textAlign = 'right';
      ctx.fillText(String(mine), 48.6, 4.7);
      ctx.restore();
    });
  ctx.drawImage(L.cv, 24, 18.2, 52, 9.6);
}
const golfThemeOf = game => (GOLF_THEMES[game && game.th] ? game.th : 'classic');
/* the floor pattern, world-anchored: one 4 x 4 tile image per theme, scaled by the camera */
const golfPatterns = {};
function golfFloorTheme(ctx, th, height, toX, toY, scale, hid) {
  const T = GOLF_THEMES[th];
  if (!T || !T.tile) return false;
  const k = 'bgth|' + th + '|' + height.toFixed(1),
    distance = golfUi(k, 100, height, ctx => {
      const gradient = ctx.createRadialGradient(
        50,
        height * 0.47,
        10,
        50,
        height * 0.47,
        Math.hypot(50, height * 0.55),
      );
      gradient.addColorStop(0, T.base[0]);
      gradient.addColorStop(1, T.base[1]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, height);
    });
  ctx.drawImage(distance.cv, 0, 0, 100, height);
  let P = golfPatterns[th];
  if (!P) {
    const N = 512,
      canvas = document.createElement('canvas');
    canvas.width = canvas.height = N;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(N / 4, N / 4);
      T.tile(ctx, golfRandom(th.length * 7 + 3));
    }
    P = golfPatterns[th] = { cv: canvas, pat: null };
  }
  attempt(() => {
    if (!P.pat) P.pat = ctx.createPattern(P.cv, 'repeat');
    if (P.pat && P.pat.setTransform && typeof DOMMatrix !== 'undefined') {
      const kk = (4 * scale) / 512;
      P.pat.setTransform(new DOMMatrix([kk, 0, 0, kk, toX(0), toY(0)]));
      ctx.save();
      ctx.globalAlpha = th === 'circus' ? 0.9 : 1;
      ctx.fillStyle = P.pat;
      ctx.fillRect(0, 0, 100, height);
      ctx.restore();
    }
  });
  if (th === 'circus') {
    const gradient = ctx.createRadialGradient(50, height * 0.47, height * 0.25, 50, height * 0.47, height * 0.75);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(40,0,5,.45)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 100, height);
  }
  return true;
}

/* drawing caches */

/* things that move every frame: streams, waterfalls, movers, black holes, wormholes, splashes */
function golfDrawMoving(ctx, h, grid, time, toX, toY, size, th, state, THREE) {
  const has = h.mv || grid.polys.some(o => 'UDLRW'.includes(o.ch));
  if (!has && !state.fx) return;
  grid.polys.forEach(options => {
    const d = GOLF_CURRENTS[options.ch];
    if (!d && options.ch !== 'W') return;
    const x0 = toX(options.c),
      y0 = toY(options.r);
    if (x0 > 100 || y0 > golfCanvas.H || x0 + size < 0 || y0 + size < 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, size, size);
    ctx.clip();
    if (options.ch === 'W') {
      // waterfall: white streaks pouring down, foam at the lip
      for (let i = 0; i < 7; i++) {
        const u = (time * 1.6 + i * 0.37) % 1,
          xx = x0 + size * (0.08 + i * 0.13);
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.4 * (1 - u)})`;
        ctx.lineWidth = size * 0.05;
        ctx.beginPath();
        ctx.moveTo(xx, y0 + size * u * 1.2 - size * 0.3);
        ctx.lineTo(xx, y0 + size * u * 1.2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 6; i++) {
        const ph = Math.sin(time * 5 + i * 1.7);
        ctx.beginPath();
        ctx.arc(x0 + size * (0.1 + i * 0.17), y0 + size * (0.06 + 0.03 * ph), size * (0.07 + 0.02 * ph), 0, 7);
        ctx.fill();
      }
    } else {
      // stream: chevrons drifting with the flow
      const angle = Math.atan2(d[1], d[0]);
      ctx.translate(x0 + size / 2, y0 + size / 2);
      ctx.rotate(angle);
      ctx.strokeStyle = 'rgba(255,255,255,.38)';
      ctx.lineWidth = size * 0.035;
      ctx.lineCap = 'round';
      for (let k = -1; k <= 1; k++) {
        const off = (((((time * 0.9 + k * 0.34) % 1) + 1) % 1) - 0.5) * size * 1.0;
        for (const yy of [-0.25, 0.25]) {
          ctx.beginPath();
          ctx.moveTo(off - size * 0.08, yy * size - size * 0.1);
          ctx.lineTo(off + size * 0.03, yy * size);
          ctx.lineTo(off - size * 0.08, yy * size + size * 0.1);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  });
  for (const mover of h.mv || []) {
    if (mover.k === 'well') {
      const x = toX(mover.x),
        y = toY(mover.y);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 1.6);
      const R = mover.R * size;
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      gradient.addColorStop(0, 'rgba(0,0,0,1)');
      gradient.addColorStop(mover.core / mover.R, 'rgba(0,0,0,.95)');
      gradient.addColorStop(0.45, 'rgba(90,40,160,.45)');
      gradient.addColorStop(1, 'rgba(90,40,160,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,90,.55)';
      ctx.lineWidth = size * 0.03;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, R * (0.35 + i * 0.18), i * 2, i * 2 + 3.6);
        ctx.stroke();
      }
      ctx.restore();
      continue;
    }
    if (mover.k === 'tp') {
      [
        [mover.a, '#B44CFF'],
        [mover.b, '#29D3FF'],
      ].forEach(([p, col], j) => {
        const x = toX(p[0]),
          y = toY(p[1]),
          R = mover.r * size;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((j ? -1 : 1) * time * 3);
        const gradient = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.35, col);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, 7);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.75)';
        ctx.lineWidth = size * 0.022;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, R * (0.45 + i * 0.17), i * 2.1, i * 2.1 + 2.2);
          ctx.stroke();
        }
        ctx.restore();
      });
      continue;
    }
    const place = golfMoverPosition(mover, time),
      x = toX(place.x),
      y = toY(place.y),
      r = mover.r * size;
    ctx.save();
    ctx.translate(x, y);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath();
    ctx.ellipse(0.03 * size, 0.05 * size, r * (mover.n || 1) * 0.62 + r * 0.3, r * 0.8, place.ang, 0, 7);
    ctx.fill();
    if (mover.k === 'gator') {
      ctx.rotate(place.ang);
      const halfLength = (((mover.n || 3) - 1) * (mover.sp || 0.2) * size) / 2 + r,
        jaw = 0.18 + 0.18 * Math.max(0, Math.sin(time * 3));
      ctx.fillStyle = '#3E7A2E';
      ctx.beginPath();
      ctx.moveTo(-halfLength - r * 0.9, 0);
      ctx.quadraticCurveTo(-halfLength, -r * 0.55, -halfLength * 0.4, -r * 0.85);
      ctx.lineTo(halfLength * 0.55, -r * 0.8);
      ctx.quadraticCurveTo(halfLength * 0.8, -r * 0.7, halfLength + r * 0.2, -r * 0.45);
      ctx.lineTo(halfLength + r * 1.15, -r * jaw);
      ctx.lineTo(halfLength + r * 0.5, 0);
      ctx.lineTo(halfLength + r * 1.15, r * jaw);
      ctx.lineTo(halfLength + r * 0.2, r * 0.45);
      ctx.quadraticCurveTo(halfLength * 0.8, r * 0.7, halfLength * 0.55, r * 0.8);
      ctx.lineTo(-halfLength * 0.4, r * 0.85);
      ctx.quadraticCurveTo(-halfLength, r * 0.55, -halfLength - r * 0.9, 0);
      ctx.fill();
      ctx.fillStyle = '#2C5A20';
      for (let i = 0; i < 5; i++) {
        const xx = -halfLength * 0.6 + i * halfLength * 0.32;
        ctx.beginPath();
        ctx.moveTo(xx - r * 0.15, 0);
        ctx.lineTo(xx, -r * 0.3);
        ctx.lineTo(xx + r * 0.15, 0);
        ctx.lineTo(xx, r * 0.3);
        ctx.closePath();
        ctx.fill();
      }
      [
        [halfLength * 0.45, -r * 0.5],
        [halfLength * 0.45, r * 0.5],
      ].forEach(([ex, ey]) => {
        circ(ctx, ex, ey, r * 0.22, '#E8E06A');
        circ(ctx, ex + r * 0.05, ey, r * 0.1, '#111');
      });
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(halfLength + r * (0.6 + i * 0.18), -r * jaw * 0.8);
        ctx.lineTo(halfLength + r * (0.68 + i * 0.18), -r * jaw * 0.35);
        ctx.lineTo(halfLength + r * (0.76 + i * 0.18), -r * jaw * 0.8);
        ctx.fill();
      }
      [
        [-halfLength * 0.2, -r * 0.85],
        [halfLength * 0.3, -r * 0.8],
        [-halfLength * 0.2, r * 0.85],
        [halfLength * 0.3, r * 0.8],
      ].forEach(([fx, fy], i) => {
        ctx.fillStyle = '#3E7A2E';
        ctx.beginPath();
        ctx.ellipse(fx + Math.sin(time * 6 + i) * r * 0.12, fy + Math.sign(fy) * r * 0.18, r * 0.22, r * 0.14, 0, 0, 7);
        ctx.fill();
      });
    } else if (mover.k === 'hippo') {
      ctx.rotate(place.ang);
      ctx.fillStyle = '#7D6E8A';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.1, r * 0.95, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#9A8BA6';
      ctx.beginPath();
      ctx.ellipse(r * 0.75, 0, r * 0.55, r * 0.7, 0, 0, 7);
      ctx.fill();
      [-1, 1].forEach(k => {
        circ(ctx, r * 1.05, k * r * 0.3, r * 0.1, '#3A2E44');
        circ(ctx, -r * 0.6, k * r * 0.75, r * 0.2, '#7D6E8A');
        circ(ctx, r * 0.1, k * r * 0.42, r * 0.13, '#fff');
        circ(ctx, r * 0.14, k * r * 0.42, r * 0.07, '#111');
      });
    } else if (mover.k === 'ghost') {
      const bob = Math.sin(time * 4) * r * 0.12;
      ctx.translate(0, bob);
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = '#F4F2FF';
      ctx.beginPath();
      ctx.moveTo(-r, r * 0.2);
      ctx.arc(0, -r * 0.1, r, Math.PI, 0);
      ctx.lineTo(r, r * 0.85);
      for (let i = 0; i < 4; i++) {
        const xx = r - ((i + 0.5) * r) / 2;
        ctx.quadraticCurveTo(xx + r * 0.12, r * (0.6 + 0.25 * Math.sin(time * 8 + i)), xx - r * 0.25, r * 0.85);
      }
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      circ(ctx, -r * 0.35, -r * 0.2, r * 0.17, '#2A1B3D');
      circ(ctx, r * 0.35, -r * 0.2, r * 0.17, '#2A1B3D');
      ctx.fillStyle = '#2A1B3D';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.25, r * 0.16, r * 0.22 * (0.6 + 0.4 * Math.abs(Math.sin(time * 3))), 0, 0, 7);
      ctx.fill();
    } else if (mover.k === 'rock') {
      ctx.rotate(time * (mover.spin || 1.2));
      ctx.fillStyle = '#8E8478';
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2,
          rr = r * (0.82 + 0.18 * Math.sin(i * 2.3 + mover.r * 9));
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      [
        [0.3, -0.2, 0.2],
        [-0.3, 0.25, 0.16],
        [-0.1, -0.4, 0.12],
      ].forEach(([a, b, q]) => circ(ctx, a * r, b * r, q * r, 'rgba(60,55,50,.6)'));
    } else if (mover.k === 'ufo') {
      ctx.fillStyle = 'rgba(120,255,160,.18)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.35, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#B8C2D0';
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.62, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#7FE3FF';
      ctx.beginPath();
      ctx.arc(0, -r * 0.1, r * 0.42, 0, 7);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + time * 2;
        circ(ctx, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.48, r * 0.09, i % 2 ? '#FFD23F' : '#FF4D6D');
      }
    } else if (mover.k === 'cball') {
      ctx.rotate(time * 4);
      const cols = ['#E8141B', '#FFD23F', '#2F6BD8', '#FFFFFF'];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = cols[i % 4];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
        ctx.fill();
      }
      circ(ctx, 0, 0, r * 0.18, '#FFD23F');
    } else {
      circ(ctx, 0, 0, r, '#fff');
    }
    ctx.restore();
  }
  if (state.fx) {
    const e = (THREE - state.fx.t0) / 1000;
    if (e > 0.7) state.fx = null;
    else {
      const x = toX(state.fx.at[0]),
        y = toY(state.fx.at[1]),
        col = th === 'space' ? '200,170,255' : th === 'halloween' ? '180,255,120' : '255,255,255';
      for (let i = 0; i < 3; i++) {
        const u = Math.max(0, e - i * 0.08) / 0.6;
        if (u <= 0 || u > 1) continue;
        ctx.strokeStyle = `rgba(${col},${(1 - u) * 0.9})`;
        ctx.lineWidth = 0.04 * size;
        ctx.beginPath();
        ctx.ellipse(x, y, (0.1 + u * 0.5) * size, (0.07 + u * 0.35) * size, 0, 0, 7);
        ctx.stroke();
      }
    }
  }
}
const golfDrawCache = { layers: new Map(), ui: new Map(), uiKey: '' };
function golfCache(layers, key, make, max) {
  let v = layers.get(key);
  if (v) return v;
  v = make();
  layers.set(key, v);
  if (layers.size > (max || 6)) layers.delete(layers.keys().next().value);
  return v;
}
/*
 * the course image: green, slopes, seams, walls and their shadows, fixed obstacles, bumpers, the cup.
 * Built once per hole and pixel density.
 */
function golfCourseLayer(h, ppt, themeKey) {
  themeKey = GOLF_THEMES[themeKey] ? themeKey : 'classic';
  const T = GOLF_THEMES[themeKey];
  return golfCache(
    golfDrawCache.layers,
    h.id + ':' + ppt + ':' + themeKey,
    () => {
      const grid = golfHoleGeometry(h),
        margin = 0.6,
        W = grid.cols + 2 * margin,
        H = grid.rows + 2 * margin,
        canvas = document.createElement('canvas');
      canvas.width = Math.ceil(W * ppt);
      canvas.height = Math.ceil(H * ppt);
      const ctx = canvas.getContext('2d');
      if (!ctx) return { cv: canvas, M: margin };
      ctx.scale(ppt, ppt);
      ctx.translate(margin, margin);
      const course = ctx => {
        ctx.beginPath();
        grid.polys.forEach(o => {
          ctx.moveTo(o.p[0][0], o.p[0][1]);
          for (let i = 1; i < o.p.length; i++) ctx.lineTo(o.p[i][0], o.p[i][1]);
          ctx.closePath();
        });
      };
      /* walls = the outline stroked 0.2 wide, minus the course: a 0.1 band on the floor side */
      const wave = document.createElement('canvas');
      wave.width = canvas.width;
      wave.height = canvas.height;
      const w = wave.getContext('2d');
      w.scale(ppt, ppt);
      w.translate(margin, margin);
      w.lineJoin = 'miter';
      w.miterLimit = 2.2;
      w.lineWidth = GOLF_PHYSICS.WALL * 2;
      w.strokeStyle = '#fff';
      grid.loops.forEach(loop => {
        w.beginPath();
        loop.forEach((p, i) => (i ? w.lineTo(p[0], p[1]) : w.moveTo(p[0], p[1])));
        w.closePath();
        w.stroke();
      });
      w.globalCompositeOperation = 'destination-out';
      course(w);
      w.fill();
      w.globalCompositeOperation = 'source-over';
      const tint = (src, col) => {
        const canvas = document.createElement('canvas');
        canvas.width = src.width;
        canvas.height = src.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(src, 0, 0);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = col;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return canvas;
      };
      ctx.fillStyle = T.turf || GOLF_PHYSICS.GREEN;
      course(ctx);
      ctx.fill();
      if (T.turfTex) {
        ctx.save();
        course(ctx);
        ctx.clip();
        T.turfTex(ctx, grid, golfRandom(h.id.charCodeAt(0) * 7 + h.id.charCodeAt(1)));
        ctx.restore();
      }
      /* slopes: darker toward the arrow; slopes falling north are lit (light green) */
      grid.polys.forEach(options => {
        const direction = GOLF_DIRECTIONS[options.ch];
        if (!direction) return;
        const x0 = options.c + 0.5 - direction[0] * 0.5,
          y0 = options.r + 0.5 - direction[1] * 0.5,
          x1 = options.c + 0.5 + direction[0] * 0.5,
          y1 = options.r + 0.5 + direction[1] * 0.5,
          gradient = ctx.createLinearGradient(x0, y0, x1, y1);
        if (T.turf) {
          if (options.ch === 'u' || options.ch === 'l') {
            gradient.addColorStop(0, golfShade(T.turf, 1.25));
            gradient.addColorStop(1, golfShade(T.turf, 1.17));
          } else {
            gradient.addColorStop(0, golfShade(T.turf, 0.76));
            gradient.addColorStop(0.85, golfShade(T.turf, 0.62));
            gradient.addColorStop(1, golfShade(T.turf, 0.65));
          }
        } else if (options.ch === 'u' || options.ch === 'l') {
          gradient.addColorStop(0, 'rgb(1,182,47)');
          gradient.addColorStop(1, 'rgb(1,170,43)');
        } else {
          gradient.addColorStop(0, 'rgb(3,112,29)');
          gradient.addColorStop(0.85, 'rgb(0,92,18)');
          gradient.addColorStop(1, 'rgb(0,96,20)');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(options.c, options.r, 1, 1);
        ctx.save();
        ctx.translate(options.c + 0.5, options.r + 0.5);
        ctx.rotate(Math.atan2(direction[1], direction[0]));
        ctx.fillStyle = T.turf
          ? 'rgba(0,0,0,.3)'
          : options.ch === 'u' || options.ch === 'l'
            ? 'rgba(0,105,25,.55)'
            : 'rgba(0,55,8,.55)';
        ctx.beginPath();
        ctx.moveTo(0.065, 0);
        ctx.lineTo(-0.045, -0.06);
        ctx.lineTo(-0.045, 0.06);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
      /* tile seams, faint */
      ctx.save();
      course(ctx);
      ctx.clip();
      ctx.strokeStyle = T.seam || 'rgba(255,255,255,.07)';
      ctx.lineWidth = 0.012;
      ctx.beginPath();
      for (let x = 1; x < grid.cols; x++) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, grid.rows);
      }
      for (let y = 1; y < grid.rows; y++) {
        ctx.moveTo(0, y);
        ctx.lineTo(grid.cols, y);
      }
      ctx.stroke();
      ctx.restore();
      /* hazards and streams */
      {
        const random = golfRandom(h.id.length * 31 + 7);
        grid.polys.forEach(options => {
          if (!'xWUDLR'.includes(options.ch)) return;
          const x = options.c,
            y = options.r;
          if (
            'UDLRW'.includes(options.ch) ||
            (options.ch === 'x' && (themeKey === 'jungle' || themeKey === 'classic'))
          ) {
            ctx.fillStyle = '#2285A0';
            ctx.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            ctx.strokeStyle = 'rgba(255,255,255,.22)';
            ctx.lineWidth = 0.02;
            for (let i = 0; i < 3; i++) {
              ctx.beginPath();
              const cx = x + 0.2 + random() * 0.6,
                cy = y + 0.2 + random() * 0.6;
              ctx.arc(cx, cy, 0.1 + random() * 0.08, Math.PI * 1.1, Math.PI * 1.9);
              ctx.stroke();
            }
          } else if (themeKey === 'halloween') {
            ctx.fillStyle = '#2E6B12';
            ctx.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            for (let i = 0; i < 5; i++) {
              const r = 0.04 + random() * 0.07;
              ctx.fillStyle = 'rgba(170,255,90,.35)';
              ctx.beginPath();
              ctx.arc(x + 0.1 + random() * 0.8, y + 0.1 + random() * 0.8, r, 0, 7);
              ctx.fill();
              ctx.strokeStyle = 'rgba(220,255,160,.5)';
              ctx.lineWidth = 0.012;
              ctx.stroke();
            }
          } else if (themeKey === 'space') {
            ctx.fillStyle = '#03040B';
            ctx.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            for (let i = 0; i < 6; i++) {
              ctx.fillStyle = `rgba(255,255,255,${0.4 + random() * 0.5})`;
              ctx.beginPath();
              ctx.arc(x + random(), y + random(), 0.008 + random() * 0.014, 0, 7);
              ctx.fill();
            }
          } else {
            ctx.fillStyle = '#2A090D';
            ctx.fillRect(x - 0.002, y - 0.002, 1.004, 1.004);
            ctx.strokeStyle = 'rgba(255,220,180,.22)';
            ctx.lineWidth = 0.02;
            for (let i = 1; i < 5; i++) {
              ctx.beginPath();
              ctx.moveTo(x + i * 0.2, y);
              ctx.lineTo(x + i * 0.2, y + 1);
              ctx.moveTo(x, y + i * 0.2);
              ctx.lineTo(x + 1, y + i * 0.2);
              ctx.stroke();
            }
          }
          /* soft edge where turf meets the hazard */
        });
        /* one soft rim around each pool (not around every tile) */
        const isH = (cc, rr) => grid.polys.some(p => p.c === cc && p.r === rr && 'xWUDLR'.includes(p.ch));
        ctx.strokeStyle = 'rgba(0,0,0,.28)';
        ctx.lineWidth = 0.05;
        ctx.lineCap = 'round';
        ctx.beginPath();
        grid.polys.forEach(options => {
          if (!'xWUDLR'.includes(options.ch)) return;
          const x = options.c,
            y = options.r;
          if (!isH(x, y - 1)) {
            ctx.moveTo(x, y + 0.025);
            ctx.lineTo(x + 1, y + 0.025);
          }
          if (!isH(x, y + 1)) {
            ctx.moveTo(x, y + 0.975);
            ctx.lineTo(x + 1, y + 0.975);
          }
          if (!isH(x - 1, y)) {
            ctx.moveTo(x + 0.025, y);
            ctx.lineTo(x + 0.025, y + 1);
          }
          if (!isH(x + 1, y)) {
            ctx.moveTo(x + 0.975, y);
            ctx.lineTo(x + 0.975, y + 1);
          }
        });
        ctx.stroke();
      }
      /* wall shadows fall down (light from the top), then the white walls */
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, Math.round((0.03 + (T.depth || 0) * 0.8) * ppt));
      ctx.globalAlpha = T.shadow || 0.22;
      ctx.drawImage(tint(wave, '#000'), 0, 0);
      ctx.restore();
      if (T.depth) {
        const sd = tint(wave, T.side || '#bbb');
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        for (let k = Math.max(1, Math.round(T.depth * ppt)); k > 0; k--) ctx.drawImage(sd, 0, k);
        ctx.restore();
      }
      let wc = wave;
      if (T.wall || T.wallStripes) {
        wc = tint(wave, T.wall || '#fff');
        const ctx = wc.getContext('2d');
        ctx.save();
        ctx.scale(ppt, ppt);
        ctx.translate(margin, margin);
        ctx.globalCompositeOperation = 'source-atop';
        if (T.wallStripes) {
          ctx.fillStyle = T.wallStripes[0];
          for (let d = -grid.rows - 2; d < grid.cols + grid.rows + 2; d += 0.36) {
            ctx.beginPath();
            ctx.moveTo(d, -1);
            ctx.lineTo(d + 0.18, -1);
            ctx.lineTo(d + 0.18 - grid.rows - 2, grid.rows + 1);
            ctx.lineTo(d - grid.rows - 2, grid.rows + 1);
            ctx.closePath();
            ctx.fill();
          }
        }
        if (T.wallTex) T.wallTex(ctx, grid);
        ctx.restore();
      }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(wc, 0, 0);
      ctx.restore();
      /* fixed obstacles: soft shadow, then white */
      const obPath = (ctx, options) => {
        ctx.beginPath();
        ctx.moveTo(options.P[0][0], options.P[0][1]);
        for (let i = 1; i < options.P.length; i++) ctx.lineTo(options.P[i][0], options.P[i][1]);
        ctx.closePath();
      };
      for (const pass of T.depth ? [0, 2, 1] : [0, 1]) {
        ctx.save();
        if (!pass) {
          ctx.translate(0.015, 0.035 + (T.depth || 0) * 0.8);
          ctx.fillStyle = ctx.strokeStyle = 'rgba(0,0,0,.2)';
        } else if (pass === 2) {
          ctx.translate(0, T.depth);
          ctx.fillStyle = ctx.strokeStyle = T.side;
        } else {
          ctx.fillStyle = ctx.strokeStyle = T.wall || '#fff';
        }
        if (pass && T.poly) {
          grid.ob.forEach(options => {
            ctx.save();
            if (options.t === 'poly') T.poly(ctx, options);
            else T.stick(ctx, options.P[0], options.P[1]);
            ctx.restore();
          });
          grid.circs.forEach(o => {
            ctx.save();
            T.circ(ctx, o);
            ctx.restore();
          });
          ctx.restore();
          continue;
        }
        grid.ob.forEach(options => {
          if (options.t === 'poly') {
            obPath(ctx, options);
            ctx.fill();
          } else {
            ctx.lineCap = 'round';
            ctx.lineWidth = GOLF_PHYSICS.STK * 2;
            ctx.beginPath();
            ctx.moveTo(options.P[0][0], options.P[0][1]);
            ctx.lineTo(options.P[1][0], options.P[1][1]);
            ctx.stroke();
          }
        });
        grid.circs.forEach(o => {
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r, 0, 7);
          ctx.fill();
        });
        ctx.restore();
      }
      /* yellow bumpers with the scatter mark */
      grid.bumps.forEach(bump => {
        circ(ctx, bump.x + 0.015, bump.y + 0.035, bump.r, 'rgba(0,0,0,.22)');
        if (T.bump) {
          ctx.save();
          T.bump(ctx, bump);
          ctx.restore();
          return;
        }
        const gradient = ctx.createRadialGradient(bump.x - 0.06, bump.y - 0.07, 0.02, bump.x, bump.y, bump.r);
        gradient.addColorStop(0, '#FFD54A');
        gradient.addColorStop(1, '#E9AE0C');
        circ(ctx, bump.x, bump.y, bump.r, null);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.save();
        ctx.translate(bump.x, bump.y);
        ctx.fillStyle = ctx.strokeStyle = '#7A5A10';
        ctx.lineWidth = 0.022;
        ctx.lineCap = 'round';
        circ(ctx, 0, 0, 0.028, '#7A5A10');
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3 - Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -0.07);
          ctx.lineTo(0, -0.15);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -0.19);
          ctx.lineTo(-0.045, -0.135);
          ctx.lineTo(0.045, -0.135);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      });
      /* the cup */
      {
        const [x, y] = h.cup;
        if (T.cupRim) {
          circ(ctx, x, y, GOLF_PHYSICS.CUP * 1.45, 'rgba(255,255,255,.9)');
          circ(ctx, x, y + 0.012, GOLF_PHYSICS.CUP * 1.08, '#2a2a2e');
        }
        circ(ctx, x, y, GOLF_PHYSICS.CUP, '#0B0B0C');
        const gradient = ctx.createRadialGradient(x + 0.02, y + 0.025, 0, x, y, GOLF_PHYSICS.CUP);
        gradient.addColorStop(0, 'rgba(70,70,74,.55)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, GOLF_PHYSICS.CUP, 0, 7);
        ctx.fill();
      }
      return { cv: canvas, M: margin };
    },
    4,
  );
}
