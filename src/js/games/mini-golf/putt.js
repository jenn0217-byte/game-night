/* Mini Golf: the shape of a hole and how the ball rolls */
/* geometry: tile polygons, boundary edges (chained into loops), physics segments, obstacle shapes */
function mgGeo(h) {
  if (h._g) return h._g;
  const rows = h.map.length,
    cols = Math.max(...h.map.map(r => r.length));
  const polys = [],
    tiles = [];
  const shp = (ch, c, r) => {
    const A = [c, r],
      B = [c + 1, r],
      C = [c + 1, r + 1],
      D = [c, r + 1];
    return ch === '1'
      ? [A, B, D]
      : ch === '2'
        ? [A, B, C]
        : ch === '3'
          ? [A, C, D]
          : ch === '4'
            ? [B, C, D]
            : '#udlrxWUDLR'.includes(ch)
              ? [A, B, C, D]
              : null;
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const ch = h.map[r][c] || '.';
      const p = shp(ch, c, r);
      tiles.push(ch);
      if (p) polys.push({ ch, c, r, p });
    }
  const k = (a, b) => a[0] + ',' + a[1] + '>' + b[0] + ',' + b[1],
    E = new Map();
  polys.forEach(o =>
    o.p.forEach((a, i) => {
      const b = o.p[(i + 1) % o.p.length];
      E.set(k(a, b), [a, b]);
    }),
  );
  const bnd = [];
  E.forEach((e, key) => {
    if (!E.has(k(e[1], e[0]))) bnd.push(e);
  });
  /* loops: follow edges head to tail; at a pinch point take the sharpest right turn */
  const from = new Map();
  bnd.forEach(e => {
    const s = e[0][0] + ',' + e[0][1];
    if (!from.has(s)) from.set(s, []);
    from.get(s).push(e);
  });
  const used = new Set(),
    loops = [];
  for (const e0 of bnd) {
    if (used.has(e0)) continue;
    const L = [e0[0]];
    let e = e0,
      guard = 0;
    while (e && !used.has(e) && guard++ < 999) {
      used.add(e);
      L.push(e[1]);
      const cand = (from.get(e[1][0] + ',' + e[1][1]) || []).filter(x => !used.has(x));
      if (cand.length > 1) {
        const a0 = Math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]);
        cand.sort((p, q) => {
          const t = x => {
            let d = Math.atan2(x[1][1] - x[0][1], x[1][0] - x[0][0]) - a0;
            while (d <= -Math.PI) d += 2 * Math.PI;
            while (d > Math.PI) d -= 2 * Math.PI;
            return d;
          };
          return t(p) - t(q);
        });
      }
      e = cand[0];
    }
    L.pop();
    // merge collinear points
    const M = [];
    for (let i = 0; i < L.length; i++) {
      const a = L[(i + L.length - 1) % L.length],
        b = L[i],
        c = L[(i + 1) % L.length];
      if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) !== 0) M.push(b);
    }
    loops.push(M);
  }
  const segs = bnd.map(e => [e[0][0], e[0][1], e[1][0], e[1][1]]);
  const ob = [],
    mills = [],
    bumps = [],
    circs = [];
  for (const o of h.ob || []) {
    const t = o[0];
    if (t === 'sq') {
      const [, x, y, s, a] = o,
        ca = (Math.cos(a) * s) / 2,
        sa = (Math.sin(a) * s) / 2,
        P = [
          [x - ca + sa, y - sa - ca],
          [x + ca + sa, y + sa - ca],
          [x + ca - sa, y + sa + ca],
          [x - ca - sa, y - sa + ca],
        ];
      ob.push({ t: 'poly', P });
    } else if (t === 'tri')
      ob.push({
        t: 'poly',
        P: [
          [o[1], o[2]],
          [o[3], o[4]],
          [o[5], o[6]],
        ],
      });
    else if (t === 'stick')
      ob.push({
        t: 'stick',
        P: [
          [o[1], o[2]],
          [o[3], o[4]],
        ],
      });
    else if (t === 'circ') circs.push({ x: o[1], y: o[2], r: o[3] });
    else if (t === 'mill') mills.push({ x: o[1], y: o[2], a0: o[3] });
    else if (t === 'bump') bumps.push({ x: o[1], y: o[2], r: MG.BUMP });
  }
  const oseg = [];
  ob.forEach(o => {
    if (o.t === 'poly')
      o.P.forEach((a, i) => {
        const b = o.P[(i + 1) % o.P.length];
        oseg.push([a[0], a[1], b[0], b[1]]);
      });
  });
  const sticks = ob.filter(o => o.t === 'stick').map(o => [o.P[0][0], o.P[0][1], o.P[1][0], o.P[1][1]]);
  return (h._g = { rows, cols, tiles, polys, loops, segs, ob, oseg, sticks, circs, mills, bumps });
}
const mgTile = (G, x, y) => {
  const c = Math.floor(x),
    r = Math.floor(y);
  if (c < 0 || r < 0 || c >= G.cols || r >= G.rows) return '.';
  const ch = G.tiles[r * G.cols + c];
  if (ch < '1' || ch > '4') return ch;
  const fx = x - c,
    fy = y - r;
  return (ch === '1' ? fx + fy < 1 : ch === '2' ? fx > fy : ch === '3' ? fy > fx : fx + fy > 1) ? '#' : '.';
};
const MGDIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
/*
 * themed pieces: water currents (U D L R push hard along the flow), hazards (x water/void/pit, W
 * waterfall: the ball splashes and goes back to where it was hit from, one stroke), moving things
 * (gators, ghosts, asteroids, UFOs, clown balls) that run on a clock, a black hole that pulls, and
 * wormholes that move the ball. Moving things are a function of time only: each shot stores the clock
 * it started at (ph), so both phones replay it exactly.
 */
const MGCUR = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function mgMvPos(m, T) {
  const u = (((T / m.T + (m.p0 || 0)) % 1) + 1) % 1;
  if (m.path === 'orbit') {
    const a = u * 2 * Math.PI * (m.dir || 1);
    return { x: m.c[0] + Math.cos(a) * m.R, y: m.c[1] + Math.sin(a) * m.R, ang: a + (Math.PI / 2) * (m.dir || 1) };
  }
  const f = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI),
    x = m.a[0] + (m.b[0] - m.a[0]) * f,
    y = m.a[1] + (m.b[1] - m.a[1]) * f,
    fw = u < 0.5 ? 1 : -1;
  return { x, y, ang: Math.atan2(m.b[1] - m.a[1], m.b[0] - m.a[0]) + (fw < 0 ? Math.PI : 0) };
}
/* the circles that make a moving thing solid (a gator is a chain of three) */
function mgMvBodies(m, T) {
  const p = mgMvPos(m, T),
    n = m.n || 1,
    out = [];
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * (m.sp || 0.2);
    out.push({
      x: p.x + Math.cos(p.ang) * o,
      y: p.y + Math.sin(p.ang) * o,
      r: m.r * (n > 1 && i !== (n - 1) / 2 ? 0.85 : 1),
    });
  }
  return out;
}
/*
 * simulation: fixed 240 steps/s in tile units, accumulated from elapsed time, interpolated for
 * drawing; deterministic (no randomness) so replays match
 */
function mgSim(hole, from, vx, vy, ma, ph) {
  const h = mgHole(hole),
    Q = mgGeo(h),
    cup = h.cup,
    R = MG.R,
    MV = h.mv || [],
    T0 = +ph || 0;
  const b = { x: from[0], y: from[1], vx, vy, r: R, m: 1 },
    mills = Q.mills.map((m, i) => ({ a: ma && ma[i] != null ? +ma[i] : m.a0, w: 0 }));
  const S = {
    b,
    mills,
    px: b.x,
    py: b.y,
    t: 0,
    t0: T0,
    acc: 0,
    done: false,
    inCup: false,
    last: [b.x, b.y],
    hit: 0,
    splash: null,
    tpLock: null,
    step(dt) {
      const H = 1 / 240;
      this.acc += Math.min(0.05, Math.max(0, dt));
      let n = 0;
      while (this.acc >= H && !this.done && n < 14) {
        this.px = b.x;
        this.py = b.y;
        this.sub(H);
        this.acc -= H;
        n++;
      }
      if (this.done) this.acc = 0;
    },
    pos() {
      if (this.done) return [b.x, b.y];
      const k = Math.min(1, this.acc * 240);
      return [this.px + (b.x - this.px) * k, this.py + (b.y - this.py) * k];
    },
    sub(H) {
      this.t += H;
      const sp0 = Math.hypot(b.vx, b.vy);
      if (sp0 > 0) {
        const ns = Math.max(0, sp0 - (sp0 * MG.FK + MG.FC) * H);
        b.vx *= ns / sp0;
        b.vy *= ns / sp0;
      }
      const tl = mgTile(Q, b.x, b.y),
        sd = MGDIR[tl],
        cu = MGCUR[tl];
      if (sd) {
        b.vx += sd[0] * MG.SLOPE * H;
        b.vy += sd[1] * MG.SLOPE * H;
      }
      if (cu) {
        b.vx += cu[0] * 7 * H;
        b.vy += cu[1] * 7 * H;
        // the stream also drags sideways motion
        const k = 1 - 2.2 * H;
        if (cu[0]) b.vy *= k;
        else b.vx *= k;
      }
      if (tl === 'x' || tl === 'W') {
        this.splash = [b.x, b.y];
        b.x = from[0];
        b.y = from[1];
        b.vx = b.vy = 0;
        this.done = true;
        return;
      }
      const TT = T0 + this.t;
      for (const m of MV) {
        if (m.k === 'well') {
          const dx = m.x - b.x,
            dy = m.y - b.y,
            d = Math.hypot(dx, dy);
          if (d < m.R && d > 1e-4) {
            const f = m.G * (1 - d / m.R) + 0.6;
            b.vx += (dx / d) * f * H;
            b.vy += (dy / d) * f * H;
            if (d < m.core && Math.hypot(b.vx, b.vy) < 5.5) {
              this.splash = [b.x, b.y];
              b.x = from[0];
              b.y = from[1];
              b.vx = b.vy = 0;
              this.done = true;
              return;
            }
          }
          continue;
        }
        if (m.k === 'tp') {
          for (const [P, Qp] of [
            [m.a, m.b],
            [m.b, m.a],
          ]) {
            const d = Math.hypot(b.x - P[0], b.y - P[1]);
            if (this.tpLock === P) {
              if (d > m.r + 0.08) this.tpLock = null;
              continue;
            }
            if (d < m.r * 0.6 && this.tpLock !== Qp && this.tpLock !== P) {
              const sp = Math.hypot(b.vx, b.vy) || 1;
              b.x = Qp[0] + (b.vx / sp) * 0.02;
              b.y = Qp[1] + (b.vy / sp) * 0.02;
              this.tpLock = Qp;
              this.last = [b.x, b.y];
              break;
            }
          }
          continue;
        }
        const A = mgMvBodies(m, TT),
          B = mgMvBodies(m, TT + 0.002);
        A.forEach((c, i) =>
          ballHit({ x: c.x, y: c.y, r: c.r, vx: (B[i].x - c.x) / 0.002, vy: (B[i].y - c.y) / 0.002, m: 1e9 }, b, 0.85),
        );
      }
      b.x += b.vx * H;
      b.y += b.vy * H;
      for (const w of Q.segs) segHit(b, w[0], w[1], w[2], w[3], MG.EW);
      for (const w of Q.oseg) segHit(b, w[0], w[1], w[2], w[3], MG.EO);
      b.r = R + MG.STK;
      for (const w of Q.sticks) segHit(b, w[0], w[1], w[2], w[3], MG.EO);
      b.r = R;
      for (const c of Q.circs) ballHit({ x: c.x, y: c.y, r: c.r, vx: 0, vy: 0, m: 1e9 }, b, MG.EO);
      for (const c of Q.bumps)
        if (ballHit({ x: c.x, y: c.y, r: c.r, vx: 0, vy: 0, m: 1e9 }, b, 1)) {
          const s = Math.hypot(b.vx, b.vy);
          if (s > 0 && s < 3.4) {
            b.vx *= 3.4 / s;
            b.vy *= 3.4 / s;
          }
          this.hit = this.t;
        }
      /* turnstiles: four arms that the ball pushes round; the hub is fixed */
      Q.mills.forEach((m, i) => {
        const M = mills[i];
        M.a += M.w * H;
        const wa = Math.abs(M.w);
        if (wa > 0) {
          const nw = Math.max(0, wa - (wa * 0.9 + 0.35) * H);
          M.w = Math.sign(M.w) * nw;
        }
        ballHit({ x: m.x, y: m.y, r: MG.HUB, vx: 0, vy: 0, m: 1e9 }, b, MG.EO);
        for (let k = 0; k < 4; k++) {
          const a = M.a + (k * Math.PI) / 2,
            ex = m.x + Math.cos(a) * MG.ARM,
            ey = m.y + Math.sin(a) * MG.ARM,
            dx = ex - m.x,
            dy = ey - m.y,
            LL = dx * dx + dy * dy;
          let t = ((b.x - m.x) * dx + (b.y - m.y) * dy) / LL;
          t = Math.max((MG.HUB / MG.ARM) * 0.5, Math.min(1, t));
          const px = m.x + dx * t,
            py = m.y + dy * t;
          let nx = b.x - px,
            ny = b.y - py;
          const d = Math.hypot(nx, ny),
            rr = R + MG.ARMW / 2;
          if (d >= rr || d === 0) continue;
          nx /= d;
          ny /= d;
          b.x = px + nx * rr;
          b.y = py + ny * rr;
          const rx = px - m.x,
            ry = py - m.y,
            cvx = -M.w * ry,
            cvy = M.w * rx,
            vn = (b.vx - cvx) * nx + (b.vy - cvy) * ny;
          if (vn < 0) {
            const rn = rx * ny - ry * nx,
              I = 0.25,
              j = (-1.6 * vn) / (1 + (rn * rn) / I);
            b.vx += j * nx;
            b.vy += j * ny;
            M.w -= (j * rn) / I;
            M.w = Math.max(-14, Math.min(14, M.w));
          }
        }
      });
      /* the cup: slow enough and over the hole, it drops; nearby it pulls in a little */
      const dx = cup[0] - b.x,
        dy = cup[1] - b.y,
        d = Math.hypot(dx, dy),
        sp = Math.hypot(b.vx, b.vy);
      if (d < MG.CUP && sp < 3.2) {
        this.inCup = true;
        this.ent = [b.x, b.y];
        b.vx = b.vy = 0;
        this.done = true;
        return;
      }
      if (d < MG.CUP + R && sp < 3.2) {
        b.vx += dx * 40 * H;
        b.vy += dy * 40 * H;
      }
      if (mgTile(Q, b.x, b.y) !== '.') this.last = [b.x, b.y];
      else {
        b.x = this.last[0];
        b.y = this.last[1];
      }
      const moving = mills.some(M => Math.abs(M.w) > 0.02);
      if ((sp < 0.035 && !sd && !cu && this.t > 0.05 && !moving) || this.t > 15) {
        b.vx = b.vy = 0;
        this.done = true;
      }
    },
  };
  return S;
}
