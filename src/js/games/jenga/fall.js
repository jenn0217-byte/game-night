/* Jenga: how the tower falls */
function startTowerCollapse(state, pulled) {
  const tower = state.tower,
    count = tower.length,
    topZ = Math.max(1, count * TOWER_VIEW.LH),
    random = towerRandom(state.seed ^ 0x9e3779b9);
  const a = (random() < 0.5 ? -Math.PI / 4 : (Math.PI * 3) / 4) + (random() - 0.5) * 0.9,
    dir = [Math.cos(a), Math.sin(a)];
  const fixN = pulled
      ? Math.min(3, fixedTowerLevels(count, pulled.lv))
      : Math.max(count - 8, Math.min(Math.floor(count * 0.45), 3)),
    zFix = fixN * TOWER_VIEW.LH;
  state.stub = zFix;
  const bodies = [];
  for (let level = 0; level < count; level++)
    for (let i = 0; i < 3; i++) {
      if (tower[level][i] !== '1') continue;
      const b = towerBlock(level, i, state.seed);
      if (pulled && pulled.lv === level && pulled.i === i) {
        const d = (pulled.e || 0.6) * 3.05;
        b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2]];
      }
      if (level < fixN) {
        b.fixed = true;
        bodies.push(b);
        continue;
      }
      const hz = Math.pow((b.p[2] - zFix) / Math.max(0.6, topZ - zFix), 1.15),
        sp = 1.2 + 4.2 * hz;
      b.v = [dir[0] * sp + (random() - 0.5) * 1.1 * hz, dir[1] * sp + (random() - 0.5) * 1.1 * hz, random() * 0.9 * hz];
      const w = [-dir[1] + (random() - 0.5) * 0.7, dir[0] + (random() - 0.5) * 0.7, (random() - 0.5) * 0.9],
        distance = Math.hypot(w[0], w[1], w[2]) || 1;
      b.w = [w[0] / distance, w[1] / distance, w[2] / distance];
      b.om = (1 + 3.2 * hz) * (0.6 + 0.8 * random());
      b.delay = (1 - hz) * 0.22 + random() * 0.05;
      bodies.push(b);
    }
  state.bodies = bodies;
  state.simT = 0;
  state.hm = new Float32Array(TOWER_HEIGHT_MAP.N * TOWER_HEIGHT_MAP.N);
  for (const body of bodies) if (body.fixed) raiseTowerHeightMap(state, body);
}
const TOWER_HEIGHT_MAP = { N: 84, O: -9, C: 0.25 };
function bodyExtent(body) {
  return [
    Math.abs(body.A[0]) * body.ha + Math.abs(body.B[0]) * body.hb + Math.abs(body.C[0]) * body.hc,
    Math.abs(body.A[1]) * body.ha + Math.abs(body.B[1]) * body.hb + Math.abs(body.C[1]) * body.hc,
    Math.abs(body.A[2]) * body.ha + Math.abs(body.B[2]) * body.hb + Math.abs(body.C[2]) * body.hc,
  ];
}
function eachTowerCell(body, e, f) {
  const { N, O, C } = TOWER_HEIGHT_MAP,
    x0 = Math.max(0, Math.floor((body.p[0] - e[0] * 0.85 - O) / C)),
    x1 = Math.min(N - 1, Math.floor((body.p[0] + e[0] * 0.85 - O) / C)),
    y0 = Math.max(0, Math.floor((body.p[1] - e[1] * 0.85 - O) / C)),
    y1 = Math.min(N - 1, Math.floor((body.p[1] + e[1] * 0.85 - O) / C));
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) f(x * N + y);
}
function raiseTowerHeightMap(state, body) {
  const e = bodyExtent(body),
    top = body.p[2] + e[2];
  eachTowerCell(body, e, k => {
    if (state.hm[k] < top) state.hm[k] = top;
  });
}
function rotateBody(v, width, th) {
  const c = Math.cos(th),
    s = Math.sin(th),
    d = width[0] * v[0] + width[1] * v[1] + width[2] * v[2],
    x = [width[1] * v[2] - width[2] * v[1], width[2] * v[0] - width[0] * v[2], width[0] * v[1] - width[1] * v[0]];
  return [
    v[0] * c + x[0] * s + width[0] * d * (1 - c),
    v[1] * c + x[1] * s + width[1] * d * (1 - c),
    v[2] * c + x[2] * s + width[2] * d * (1 - c),
  ];
}
function stepTowerFall(state, dt) {
  let n = Math.ceil(dt * 60);
  const h = dt / Math.max(1, n);
  while (n-- > 0) {
    state.simT += h;
    for (const body of state.bodies) {
      if (body.fixed || state.simT < body.delay) continue;
      if (body.rest) continue;
      body.v[2] -= 26 * h;
      body.p[0] += body.v[0] * h;
      body.p[1] += body.v[1] * h;
      body.p[2] += body.v[2] * h;
      if (body.om > 0.01) {
        const th = body.om * h;
        body.A = rotateBody(body.A, body.w, th);
        body.B = rotateBody(body.B, body.w, th);
        body.C = rotateBody(body.C, body.w, th);
      }
      const E = bodyExtent(body),
        ext = E[2];
      let fz = 0;
      eachTowerCell(body, E, k => {
        if (state.hm[k] > fz) fz = state.hm[k];
      });
      fz = Math.min(fz, state.stub + 1.1);
      const mz = body.p[2] - ext;
      if (mz < fz) {
        body.hits = (body.hits || 0) + 1;
        if (Math.hypot(body.v[0], body.v[1], body.v[2]) < 1.3 || body.hits > 90) {
          body.rest = true;
          body.p[2] = fz + ext;
          raiseTowerHeightMap(state, body);
          continue;
        }
        body.p[2] += fz - mz;
        if (body.v[2] < 0) body.v[2] *= -0.22;
        const f = Math.max(0, 1 - 9 * h);
        body.v[0] *= f;
        body.v[1] *= f;
        body.om *= Math.max(0, 1 - 8 * h);
        let ax = body.C,
          m = Math.abs(body.C[2]);
        if (Math.abs(body.B[2]) > m) {
          ax = body.B;
          m = Math.abs(body.B[2]);
        }
        if (Math.abs(body.A[2]) > m) ax = body.A;
        const tz = ax[2] >= 0 ? 1 : -1,
          k = [ax[1] * tz, -ax[0] * tz, 0],
          distance = Math.hypot(k[0], k[1]);
        if (distance > 1e-3) {
          const th = Math.asin(Math.min(1, distance)) * Math.min(1, h * 9),
            kk = [k[0] / distance, k[1] / distance, 0];
          body.A = rotateBody(body.A, kk, th);
          body.B = rotateBody(body.B, kk, th);
          body.C = rotateBody(body.C, kk, th);
        }
      }
    }
  }
}
