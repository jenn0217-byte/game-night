/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/road-line.js. Do not edit here. */
// Kart Dash in 3D: the road as a line through space, and flat strips along it
/* small helpers */
const colOf = h => {
  try {
    if (window.KartTracks && KartTracks.col) return KartTracks.col(h);
  } catch (error) {
    report(error);
  }
  return h;
};
const C3 = h => {
  const color = new T.Color();
  try {
    color.set(h);
  } catch (_) {
    color.set('#888');
  }
  return color;
};
const mkCanvas = (w, h, f) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  f(canvas.getContext('2d'), w, h);
  return canvas;
};
const tex = (cv, rep) => {
  const texture = new T.CanvasTexture(cv);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  if (rep) {
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
  }
  return texture;
};
const std = (col, o) =>
  new T.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.62, metalness: 0 }, o || {}));
/* signs, posts and trees that come between the camera and the kart melt away (small dots) instead of blocking the view */
const nearF = m => {
  if (!SCREEN.fadeNear) return m;
  const ob = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
  m.onBeforeCompile = function (shader, r) {
    if (ob) ob.call(this, shader, r);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\n{ float nz = smoothstep(1.3, 2.9, vViewPosition.z); if (nz < .995 && nz <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard; }',
    );
  };
  m.customProgramCacheKey = () => 'near35' + (ob ? String(ob).length : '');
  return m;
};
const lam = (col, o) => new T.MeshLambertMaterial(Object.assign({ color: col }, o || {}));
function mergeGeos(list) {
  // [geometry, matrix, colorHex] -> one non-indexed geometry with vertex colours
  let n = 0;
  const parts = [];
  for (const [g0, m, col] of list) {
    let g = g0.index ? g0.toNonIndexed() : g0.clone();
    g.applyMatrix4(m);
    n += g.attributes.position.count;
    parts.push([g, C3(col)]);
  }
  const pos = new Float32Array(n * 3),
    nor = new Float32Array(n * 3),
    cl = new Float32Array(n * 3);
  let offset = 0;
  for (const [g, c] of parts) {
    const position = g.attributes.position,
      normal = g.attributes.normal;
    for (let i = 0; i < position.count; i++) {
      pos[(offset + i) * 3] = position.getX(i);
      pos[(offset + i) * 3 + 1] = position.getY(i);
      pos[(offset + i) * 3 + 2] = position.getZ(i);
      nor[(offset + i) * 3] = normal.getX(i);
      nor[(offset + i) * 3 + 1] = normal.getY(i);
      nor[(offset + i) * 3 + 2] = normal.getZ(i);
      cl[(offset + i) * 3] = c.r;
      cl[(offset + i) * 3 + 1] = c.g;
      cl[(offset + i) * 3 + 2] = c.b;
    }
    offset += position.count;
    g.dispose();
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(pos, 3));
  out.setAttribute('normal', new T.BufferAttribute(nor, 3));
  out.setAttribute('color', new T.BufferAttribute(cl, 3));
  out.computeBoundingSphere();
  return out;
}
const M4 = (x, y, z, sx, sy, sz, ry, rx, rz) => {
  const matrix = new T.Matrix4();
  matrix.compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)),
    new T.Vector3(sx, sy == null ? sx : sy, sz == null ? sx : sz),
  );
  return matrix;
};

/* the track: centre line */
// engine: z in units along the road, x in road half-widths; SEG units per segment; curve>0 turns right.
function centre(G, X) {
  const segs = G.segs,
    segmentCount = G.N,
    SEG = X.SEG,
    unit = LOOK.unit,
    stepLength = SEG * unit;
  const c = new Float64Array(segmentCount);
  for (let i = 0; i < segmentCount; i++) c[i] = segs[i].curve || 0;
  // natural turn per segment = curve/SEG radians (what the flat picture showed); close the lap with a gentle bend on the straights
  const nat = new Float64Array(segmentCount);
  let lastHeight = 0;
  for (let i = 0; i < segmentCount; i++) {
    nat[i] = -c[i] / SEG;
    lastHeight += nat[i];
  }
  const tgt = lastHeight >= 0 ? TAU : -TAU,
    w = new Float64Array(segmentCount);
  let sw = 0;
  for (let i = 0; i < segmentCount; i++) {
    w[i] = 1 / (1 + Math.abs(c[i]) * 3);
    sw += w[i];
  }
  // smooth the extra bend so it never kinks
  const ex = new Float64Array(segmentCount);
  for (let i = 0; i < segmentCount; i++) ex[i] = ((tgt - lastHeight) * w[i]) / sw;
  const sm = new Float64Array(segmentCount);
  const R = 30;
  for (let i = 0; i < segmentCount; i++) {
    let bend = 0;
    for (let k = -R; k <= R; k++) bend += ex[(i + k + segmentCount) % segmentCount];
    sm[i] = bend / (2 * R + 1);
  }
  const dh = new Float64Array(segmentCount);
  for (let i = 0; i < segmentCount; i++) dh[i] = nat[i] + sm[i];
  // close the position: add a*cos + b*sin of the lap (keeps the total turn), solve for a, b with Newton steps
  const walk = (a, b) => {
    let h = 0,
      x = 0,
      z = 0;
    for (let i = 0; i < segmentCount; i++) {
      const u = (TAU * i) / segmentCount;
      h += dh[i] + a * Math.cos(u) + b * Math.sin(u);
      x += Math.sin(h) * stepLength;
      z += Math.cos(h) * stepLength;
    }
    return [x, z];
  };
  let bend = 0,
    shift = 0;
  for (let it = 0; it < 8; it++) {
    const e = walk(bend, shift),
      d = 1e-5,
      ea = walk(bend + d, shift),
      eb = walk(bend, shift + d);
    const j11 = (ea[0] - e[0]) / d,
      j21 = (ea[1] - e[1]) / d,
      j12 = (eb[0] - e[0]) / d,
      j22 = (eb[1] - e[1]) / d,
      det = j11 * j22 - j12 * j21;
    if (Math.abs(det) < 1e-12) break;
    bend -= (j22 * e[0] - j12 * e[1]) / det;
    shift -= (-j21 * e[0] + j11 * e[1]) / det;
    if (Math.hypot(e[0], e[1]) < 0.01) break;
  }
  const px = new Float32Array(segmentCount + 1),
    pz = new Float32Array(segmentCount + 1),
    py = new Float32Array(segmentCount + 1),
    hd = new Float32Array(segmentCount + 1),
    bk = new Float32Array(segmentCount + 1);
  let h = 0,
    x = 0,
    z = 0;
  const err = walk(bend, shift);
  for (let i = 0; i <= segmentCount; i++) {
    const segment = segs[i % segmentCount];
    px[i] = x - (err[0] * i) / segmentCount;
    pz[i] = z - (err[1] * i) / segmentCount;
    py[i] = (segment.p1.w.y || 0) * unit * LOOK.hillHeight;
    hd[i] = h;
    if (i < segmentCount) {
      const u = (TAU * i) / segmentCount;
      h += dh[i] + bend * Math.cos(u) + shift * Math.sin(u);
      x += Math.sin(h) * stepLength;
      z += Math.cos(h) * stepLength;
    }
  }
  // the heading at each point is the mean of the in/out directions; bank follows the (smoothed) curve
  for (let i = 0; i < segmentCount; i++) {
    const s = 4;
    let q = 0;
    for (let k = -s; k <= s; k++) q += c[(i + k + segmentCount) % segmentCount];
    bk[i] = clamp((q / (2 * s + 1)) * LOOK.bank, -0.22, 0.22);
  }
  bk[segmentCount] = bk[0];
  // keep heading continuous across the wrap for interpolation
  const hw = X.RW * unit * LOOK.roadWidth,
    room = new Float32Array(segmentCount + 1),
    gap = Math.max(12, segmentCount >> 3);
  // room beside the road before it meets another part of the lap (in road half-widths): the slopes stop there, so close loops don't make walls
  for (let i = 0; i < segmentCount; i++) {
    let m = 1e9;
    for (let j = 0; j < segmentCount; j += 2) {
      const di = Math.abs(i - j),
        dd = Math.min(di, segmentCount - di);
      if (dd < gap) continue;
      const q = (px[i] - px[j]) ** 2 + (pz[i] - pz[j]) ** 2;
      if (q < m) m = q;
    }
    room[i] = (Math.sqrt(m) * 0.5) / hw;
  }
  for (let p = 0; p < 2; p++)
    for (let i = 0; i < segmentCount; i++)
      room[i] = Math.min(
        room[i],
        room[(i + 1) % segmentCount] + 0.6,
        room[(i + segmentCount - 1) % segmentCount] + 0.6,
      );
  room[segmentCount] = room[0];
  // on a tight turn the grass beyond the turn's radius folds back over the road (it stood up inside tunnels as a green wall): limit each side to the turn radius
  const fold = [new Float32Array(segmentCount + 1), new Float32Array(segmentCount + 1)];
  {
    const raw = [new Float32Array(segmentCount), new Float32Array(segmentCount)];
    for (let i = 0; i < segmentCount; i++) {
      const a = (i + segmentCount - 2) % segmentCount,
        b = (i + 2) % segmentCount;
      let dh = hd[b] - hd[a];
      while (dh > Math.PI) dh -= TAU;
      while (dh < -Math.PI) dh += TAU;
      dh /= 4;
      const distance = Math.hypot(px[(i + 1) % segmentCount] - px[i], pz[(i + 1) % segmentCount] - pz[i]) || 1e-3;
      const X = Math.abs(dh) > 1e-6 ? distance / (hw * Math.abs(dh)) : 1e9;
      raw[0][i] = dh > 0 ? X : 1e9;
      raw[1][i] = dh < 0 ? X : 1e9;
    }
    for (let s2 = 0; s2 < 2; s2++) {
      for (let i = 0; i < segmentCount; i++) {
        let m = 1e9;
        for (let k = -8; k <= 8; k++) m = Math.min(m, raw[s2][(i + k + segmentCount) % segmentCount]);
        fold[s2][i] = m * 0.8;
      }
      fold[s2][segmentCount] = fold[s2][0];
    }
  }
  return { N: segmentCount, L: stepLength, px, pz, py, hd, bk, hw, room, fold };
}
// world position of engine (z, x) on the track; o = {p, F, R, h, b, y}
function at(TR, SEG, z, x, o, up) {
  const segmentCount = TR.N,
    LEN = segmentCount * SEG;
  let zz = ((z % LEN) + LEN) % LEN;
  const f0 = zz / SEG;
  let i = Math.floor(f0);
  const f = f0 - i;
  i = i % segmentCount;
  const j = i + 1;
  const cx = lerp(TR.px[i], TR.px[j], f),
    cz = lerp(TR.pz[i], TR.pz[j], f),
    cy = lerp(TR.py[i], TR.py[j], f);
  const h0 = TR.hd[i],
    h1 = TR.hd[j],
    h = h0 + (h1 - h0) * f,
    b = lerp(TR.bk[i], TR.bk[j % segmentCount === 0 ? 0 : j], f);
  const sx = Math.sin(h),
    cz2 = Math.cos(h);
  const Rx = -cz2,
    Rz = sx; // right of forward (sin h, 0, cos h)
  const lx = (x || 0) * TR.hw;
  o.h = h;
  o.b = b;
  o.F.set(sx, 0, cz2);
  o.R.set(Rx, 0, Rz);
  o.p.set(cx + Rx * lx, cy - lx * Math.sin(b) + (up || 0), cz + Rz * lx);
  o.y = cy;
  return o;
}
const tmpAt = () => ({ p: new T.Vector3(), F: new T.Vector3(), R: new T.Vector3(), h: 0, b: 0, y: 0 });

/* road + ground geometry */
function ribbon(TR, x0, x1, opt) {
  // a strip along the whole lap between half-width positions x0..x1
  const segmentCount = TR.N,
    step = opt.step || 1,
    n = Math.ceil(segmentCount / step) + 1,
    cols = opt.cols || 2;
  const pos = [],
    uv = [],
    col = [],
    idx = [];
  const spot = tmpAt();
  let dist = 0,
    lp = null;
  for (let k = 0; k < n; k++) {
    const i = Math.min(segmentCount, k * step);
    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1),
        lm = opt.lim ? opt.lim(i) : 0,
        xs = opt.lim0 ? Math.sign(x0) * Math.min(Math.abs(x0), Math.max(0, lm)) : x0,
        xe = opt.lim ? Math.sign(x1) * Math.max(Math.abs(xs) + (opt.lim0 ? 0 : 0.3), Math.min(Math.abs(x1), lm)) : x1,
        x = lerp(xs, xe, u); // lim0: where there is no room the slope shrinks to nothing at the limit
      atI(TR, i, x, spot, typeof opt.up === 'function' ? opt.up(i, x, u) : opt.up || 0);
      pos.push(spot.p.x, spot.p.y, spot.p.z);
      if (c === 0) {
        if (lp) dist += Math.hypot(spot.p.x - lp[0], spot.p.z - lp[2]);
        lp = [spot.p.x, spot.p.y, spot.p.z];
      }
      uv.push(u * (opt.uw || 1), dist / (opt.vlen || 1));
      if (opt.col) {
        const q = opt.col(i, u, x);
        col.push(q.r, q.g, q.b);
      }
    }
    if (k > 0)
      for (let c = 0; c < cols - 1; c++) {
        const a = (k - 1) * cols + c,
          b = a + 1,
          d = k * cols + c,
          e = d + 1;
        if (x1 > x0) idx.push(a, b, d, b, e, d);
        else idx.push(a, d, b, b, d, e);
      }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (opt.col) geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  return geometry;
}
function atI(TR, i, x, o, up) {
  const segmentCount = TR.N,
    ii = Math.min(i, segmentCount),
    h = TR.hd[ii],
    b = TR.bk[ii % segmentCount],
    sx = Math.sin(h),
    cz = Math.cos(h),
    Rx = -cz,
    Rz = sx,
    lx = x * TR.hw;
  o.h = h;
  o.b = b;
  o.F.set(sx, 0, cz);
  o.R.set(Rx, 0, Rz);
  o.p.set(
    TR.px[ii] + Rx * lx,
    TR.py[ii] -
      (LOOK.bankEdge ? Math.max(-LOOK.bankEdge, Math.min(LOOK.bankEdge, x)) * TR.hw : lx) * Math.sin(b) +
      (up || 0),
    TR.pz[ii] + Rz * lx,
  ); // the bank tilts the road + shoulders only: tilting the 26-wide grass slope with it stood it up as a green wall through tunnels on turns
  o.y = TR.py[ii];
  return o;
}
