/* Mini Golf: the shape of a hole and how the ball rolls */
/* geometry: tile polygons, boundary edges (chained into loops), physics segments, obstacle shapes */
function golfHoleGeometry(h) {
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
    const loop = [e0[0]];
    let edge = e0,
      guard = 0;
    while (edge && !used.has(edge) && guard++ < 999) {
      used.add(edge);
      loop.push(edge[1]);
      const cand = (from.get(edge[1][0] + ',' + edge[1][1]) || []).filter(x => !used.has(x));
      if (cand.length > 1) {
        const angle = Math.atan2(edge[1][1] - edge[0][1], edge[1][0] - edge[0][0]);
        cand.sort((p, q) => {
          const t = x => {
            let d = Math.atan2(x[1][1] - x[0][1], x[1][0] - x[0][0]) - angle;
            while (d <= -Math.PI) d += 2 * Math.PI;
            while (d > Math.PI) d -= 2 * Math.PI;
            return d;
          };
          return t(p) - t(q);
        });
      }
      edge = cand[0];
    }
    loop.pop();
    // merge collinear points
    const M = [];
    for (let i = 0; i < loop.length; i++) {
      const a = loop[(i + loop.length - 1) % loop.length],
        b = loop[i],
        c = loop[(i + 1) % loop.length];
      if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) !== 0) M.push(b);
    }
    loops.push(M);
  }
  const segs = bnd.map(e => [e[0][0], e[0][1], e[1][0], e[1][1]]);
  const obstacles = [],
    mills = [],
    bumps = [],
    circs = [];
  for (const obstacle of h.ob || []) {
    const t = obstacle[0];
    if (t === 'sq') {
      const [, x, y, s, a] = obstacle,
        ca = (Math.cos(a) * s) / 2,
        sa = (Math.sin(a) * s) / 2,
        P = [
          [x - ca + sa, y - sa - ca],
          [x + ca + sa, y + sa - ca],
          [x + ca - sa, y + sa + ca],
          [x - ca - sa, y - sa + ca],
        ];
      obstacles.push({ t: 'poly', P });
    } else if (t === 'tri')
      obstacles.push({
        t: 'poly',
        P: [
          [obstacle[1], obstacle[2]],
          [obstacle[3], obstacle[4]],
          [obstacle[5], obstacle[6]],
        ],
      });
    else if (t === 'stick')
      obstacles.push({
        t: 'stick',
        P: [
          [obstacle[1], obstacle[2]],
          [obstacle[3], obstacle[4]],
        ],
      });
    else if (t === 'circ') circs.push({ x: obstacle[1], y: obstacle[2], r: obstacle[3] });
    else if (t === 'mill') mills.push({ x: obstacle[1], y: obstacle[2], a0: obstacle[3] });
    else if (t === 'bump') bumps.push({ x: obstacle[1], y: obstacle[2], r: GOLF_PHYSICS.BUMP });
  }
  const oseg = [];
  obstacles.forEach(options => {
    if (options.t === 'poly')
      options.P.forEach((a, i) => {
        const b = options.P[(i + 1) % options.P.length];
        oseg.push([a[0], a[1], b[0], b[1]]);
      });
  });
  const sticks = obstacles
    .filter(obstacle => obstacle.t === 'stick')
    .map(obstacle => [obstacle.P[0][0], obstacle.P[0][1], obstacle.P[1][0], obstacle.P[1][1]]);
  return (h._g = { rows, cols, tiles, polys, loops, segs, ob: obstacles, oseg, sticks, circs, mills, bumps });
}
const golfTile = (grid, x, y) => {
  const c = Math.floor(x),
    r = Math.floor(y);
  if (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows) return '.';
  const tile = grid.tiles[r * grid.cols + c];
  if (tile < '1' || tile > '4') return tile;
  const fx = x - c,
    fy = y - r;
  return (tile === '1' ? fx + fy < 1 : tile === '2' ? fx > fy : tile === '3' ? fy > fx : fx + fy > 1) ? '#' : '.';
};
const GOLF_DIRECTIONS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
/*
 * themed pieces: water currents (U D L R push hard along the flow), hazards (x water/void/pit, W
 * waterfall: the ball splashes and goes back to where it was hit from, one stroke), moving things
 * (gators, ghosts, asteroids, UFOs, clown balls) that run on a clock, a black hole that pulls, and
 * wormholes that move the ball. Moving things are a function of time only: each shot stores the clock
 * it started at (ph), so both phones replay it exactly.
 */
const GOLF_CURRENTS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function golfMoverPosition(mover, THREE) {
  const u = (((THREE / mover.T + (mover.p0 || 0)) % 1) + 1) % 1;
  if (mover.path === 'orbit') {
    const a = u * 2 * Math.PI * (mover.dir || 1);
    return {
      x: mover.c[0] + Math.cos(a) * mover.R,
      y: mover.c[1] + Math.sin(a) * mover.R,
      ang: a + (Math.PI / 2) * (mover.dir || 1),
    };
  }
  const f = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI),
    x = mover.a[0] + (mover.b[0] - mover.a[0]) * f,
    y = mover.a[1] + (mover.b[1] - mover.a[1]) * f,
    fw = u < 0.5 ? 1 : -1;
  return { x, y, ang: Math.atan2(mover.b[1] - mover.a[1], mover.b[0] - mover.a[0]) + (fw < 0 ? Math.PI : 0) };
}
/* the circles that make a moving thing solid (a gator is a chain of three) */
function golfMoverBodies(mover, THREE) {
  const p = golfMoverPosition(mover, THREE),
    n = mover.n || 1,
    out = [];
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * (mover.sp || 0.2);
    out.push({
      x: p.x + Math.cos(p.ang) * o,
      y: p.y + Math.sin(p.ang) * o,
      r: mover.r * (n > 1 && i !== (n - 1) / 2 ? 0.85 : 1),
    });
  }
  return out;
}
/*
 * simulation: fixed 240 steps/s in tile units, accumulated from elapsed time, interpolated for
 * drawing; deterministic (no randomness) so replays match
 */
function stepGolfBall(hole, from, vx, vy, ma, phase) {
  const h = golfHole(hole),
    grid = golfHoleGeometry(h),
    cup = h.cup,
    radius = GOLF_PHYSICS.R,
    MV = h.mv || [],
    T0 = +phase || 0;
  const ball = { x: from[0], y: from[1], vx, vy, r: radius, m: 1 },
    mills = grid.mills.map((mill, i) => ({ a: ma && ma[i] != null ? +ma[i] : mill.a0, w: 0 }));
  const S = {
    b: ball,
    mills,
    px: ball.x,
    py: ball.y,
    t: 0,
    t0: T0,
    acc: 0,
    done: false,
    inCup: false,
    last: [ball.x, ball.y],
    hit: 0,
    splash: null,
    tpLock: null,
    step(dt) {
      const H = 1 / 240;
      this.acc += Math.min(0.05, Math.max(0, dt));
      let n = 0;
      while (this.acc >= H && !this.done && n < 14) {
        this.px = ball.x;
        this.py = ball.y;
        this.sub(H);
        this.acc -= H;
        n++;
      }
      if (this.done) this.acc = 0;
    },
    pos() {
      if (this.done) return [ball.x, ball.y];
      const k = Math.min(1, this.acc * 240);
      return [this.px + (ball.x - this.px) * k, this.py + (ball.y - this.py) * k];
    },
    sub(step) {
      this.t += step;
      const sp0 = Math.hypot(ball.vx, ball.vy);
      if (sp0 > 0) {
        const ns = Math.max(0, sp0 - (sp0 * GOLF_PHYSICS.FK + GOLF_PHYSICS.FC) * step);
        ball.vx *= ns / sp0;
        ball.vy *= ns / sp0;
      }
      const tile = golfTile(grid, ball.x, ball.y),
        sd = GOLF_DIRECTIONS[tile],
        current = GOLF_CURRENTS[tile];
      if (sd) {
        ball.vx += sd[0] * GOLF_PHYSICS.SLOPE * step;
        ball.vy += sd[1] * GOLF_PHYSICS.SLOPE * step;
      }
      if (current) {
        ball.vx += current[0] * 7 * step;
        ball.vy += current[1] * 7 * step;
        // the stream also drags sideways motion
        const k = 1 - 2.2 * step;
        if (current[0]) ball.vy *= k;
        else ball.vx *= k;
      }
      if (tile === 'x' || tile === 'W') {
        this.splash = [ball.x, ball.y];
        ball.x = from[0];
        ball.y = from[1];
        ball.vx = ball.vy = 0;
        this.done = true;
        return;
      }
      const TT = T0 + this.t;
      for (const mover of MV) {
        if (mover.k === 'well') {
          const dx = mover.x - ball.x,
            dy = mover.y - ball.y,
            distance = Math.hypot(dx, dy);
          if (distance < mover.R && distance > 1e-4) {
            const f = mover.G * (1 - distance / mover.R) + 0.6;
            ball.vx += (dx / distance) * f * step;
            ball.vy += (dy / distance) * f * step;
            if (distance < mover.core && Math.hypot(ball.vx, ball.vy) < 5.5) {
              this.splash = [ball.x, ball.y];
              ball.x = from[0];
              ball.y = from[1];
              ball.vx = ball.vy = 0;
              this.done = true;
              return;
            }
          }
          continue;
        }
        if (mover.k === 'tp') {
          for (const [P, Qp] of [
            [mover.a, mover.b],
            [mover.b, mover.a],
          ]) {
            const distance = Math.hypot(ball.x - P[0], ball.y - P[1]);
            if (this.tpLock === P) {
              if (distance > mover.r + 0.08) this.tpLock = null;
              continue;
            }
            if (distance < mover.r * 0.6 && this.tpLock !== Qp && this.tpLock !== P) {
              const speed = Math.hypot(ball.vx, ball.vy) || 1;
              ball.x = Qp[0] + (ball.vx / speed) * 0.02;
              ball.y = Qp[1] + (ball.vy / speed) * 0.02;
              this.tpLock = Qp;
              this.last = [ball.x, ball.y];
              break;
            }
          }
          continue;
        }
        const A = golfMoverBodies(mover, TT),
          B = golfMoverBodies(mover, TT + 0.002);
        A.forEach((c, i) =>
          ballHit(
            { x: c.x, y: c.y, r: c.r, vx: (B[i].x - c.x) / 0.002, vy: (B[i].y - c.y) / 0.002, m: 1e9 },
            ball,
            0.85,
          ),
        );
      }
      ball.x += ball.vx * step;
      ball.y += ball.vy * step;
      for (const w of grid.segs) segHit(ball, w[0], w[1], w[2], w[3], GOLF_PHYSICS.EW);
      for (const w of grid.oseg) segHit(ball, w[0], w[1], w[2], w[3], GOLF_PHYSICS.EO);
      ball.r = radius + GOLF_PHYSICS.STK;
      for (const stick of grid.sticks) segHit(ball, stick[0], stick[1], stick[2], stick[3], GOLF_PHYSICS.EO);
      ball.r = radius;
      for (const c of grid.circs) ballHit({ x: c.x, y: c.y, r: c.r, vx: 0, vy: 0, m: 1e9 }, ball, GOLF_PHYSICS.EO);
      for (const bump of grid.bumps)
        if (ballHit({ x: bump.x, y: bump.y, r: bump.r, vx: 0, vy: 0, m: 1e9 }, ball, 1)) {
          const distance = Math.hypot(ball.vx, ball.vy);
          if (distance > 0 && distance < 3.4) {
            ball.vx *= 3.4 / distance;
            ball.vy *= 3.4 / distance;
          }
          this.hit = this.t;
        }
      /* turnstiles: four arms that the ball pushes round; the hub is fixed */
      grid.mills.forEach((mill, i) => {
        const millNow = mills[i];
        millNow.a += millNow.w * step;
        const wa = Math.abs(millNow.w);
        if (wa > 0) {
          const nw = Math.max(0, wa - (wa * 0.9 + 0.35) * step);
          millNow.w = Math.sign(millNow.w) * nw;
        }
        ballHit({ x: mill.x, y: mill.y, r: GOLF_PHYSICS.HUB, vx: 0, vy: 0, m: 1e9 }, ball, GOLF_PHYSICS.EO);
        for (let k = 0; k < 4; k++) {
          const a = millNow.a + (k * Math.PI) / 2,
            ex = mill.x + Math.cos(a) * GOLF_PHYSICS.ARM,
            ey = mill.y + Math.sin(a) * GOLF_PHYSICS.ARM,
            dx = ex - mill.x,
            dy = ey - mill.y,
            LL = dx * dx + dy * dy;
          let t = ((ball.x - mill.x) * dx + (ball.y - mill.y) * dy) / LL;
          t = Math.max((GOLF_PHYSICS.HUB / GOLF_PHYSICS.ARM) * 0.5, Math.min(1, t));
          const px = mill.x + dx * t,
            py = mill.y + dy * t;
          let nx = ball.x - px,
            ny = ball.y - py;
          const distance = Math.hypot(nx, ny),
            rr = radius + GOLF_PHYSICS.ARMW / 2;
          if (distance >= rr || distance === 0) continue;
          nx /= distance;
          ny /= distance;
          ball.x = px + nx * rr;
          ball.y = py + ny * rr;
          const rx = px - mill.x,
            ry = py - mill.y,
            cvx = -millNow.w * ry,
            cvy = millNow.w * rx,
            vn = (ball.vx - cvx) * nx + (ball.vy - cvy) * ny;
          if (vn < 0) {
            const rn = rx * ny - ry * nx,
              I = 0.25,
              j = (-1.6 * vn) / (1 + (rn * rn) / I);
            ball.vx += j * nx;
            ball.vy += j * ny;
            millNow.w -= (j * rn) / I;
            millNow.w = Math.max(-14, Math.min(14, millNow.w));
          }
        }
      });
      /* the cup: slow enough and over the hole, it drops; nearby it pulls in a little */
      const dx = cup[0] - ball.x,
        dy = cup[1] - ball.y,
        distance = Math.hypot(dx, dy),
        speed = Math.hypot(ball.vx, ball.vy);
      if (distance < GOLF_PHYSICS.CUP && speed < 3.2) {
        this.inCup = true;
        this.ent = [ball.x, ball.y];
        ball.vx = ball.vy = 0;
        this.done = true;
        return;
      }
      if (distance < GOLF_PHYSICS.CUP + radius && speed < 3.2) {
        ball.vx += dx * 40 * step;
        ball.vy += dy * 40 * step;
      }
      if (golfTile(grid, ball.x, ball.y) !== '.') this.last = [ball.x, ball.y];
      else {
        ball.x = this.last[0];
        ball.y = this.last[1];
      }
      const moving = mills.some(mill => Math.abs(mill.w) > 0.02);
      if ((speed < 0.035 && !sd && !current && this.t > 0.05 && !moving) || this.t > 15) {
        ball.vx = ball.vy = 0;
        this.done = true;
      }
    },
  };
  return S;
}
