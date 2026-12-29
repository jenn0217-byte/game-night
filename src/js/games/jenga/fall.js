/* Jenga: how the tower falls */
function twCollapseInit(st, pulled) {
  const T = st.tower,
    n = T.length,
    topZ = Math.max(1, n * TW3.LH),
    r = twRand(st.seed ^ 0x9e3779b9);
  const a = (r() < 0.5 ? -Math.PI / 4 : (Math.PI * 3) / 4) + (r() - 0.5) * 0.9,
    dir = [Math.cos(a), Math.sin(a)];
  const fixN = pulled ? Math.min(3, twFixN(n, pulled.lv)) : Math.max(n - 8, Math.min(Math.floor(n * 0.45), 3)),
    zFix = fixN * TW3.LH;
  st.stub = zFix;
  const bodies = [];
  for (let lv = 0; lv < n; lv++)
    for (let i = 0; i < 3; i++) {
      if (T[lv][i] !== '1') continue;
      const b = twBlk(lv, i, st.seed);
      if (pulled && pulled.lv === lv && pulled.i === i) {
        const d = (pulled.e || 0.6) * 3.05;
        b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2]];
      }
      if (lv < fixN) {
        b.fixed = true;
        bodies.push(b);
        continue;
      }
      const hz = Math.pow((b.p[2] - zFix) / Math.max(0.6, topZ - zFix), 1.15),
        sp = 1.2 + 4.2 * hz;
      b.v = [dir[0] * sp + (r() - 0.5) * 1.1 * hz, dir[1] * sp + (r() - 0.5) * 1.1 * hz, r() * 0.9 * hz];
      const w = [-dir[1] + (r() - 0.5) * 0.7, dir[0] + (r() - 0.5) * 0.7, (r() - 0.5) * 0.9],
        wl = Math.hypot(w[0], w[1], w[2]) || 1;
      b.w = [w[0] / wl, w[1] / wl, w[2] / wl];
      b.om = (1 + 3.2 * hz) * (0.6 + 0.8 * r());
      b.delay = (1 - hz) * 0.22 + r() * 0.05;
      bodies.push(b);
    }
  st.bodies = bodies;
  st.simT = 0;
  st.hm = new Float32Array(TWHM.N * TWHM.N);
  for (const b of bodies) if (b.fixed) twHmPut(st, b);
}
const TWHM = { N: 84, O: -9, C: 0.25 };
function twExt(b) {
  return [
    Math.abs(b.A[0]) * b.ha + Math.abs(b.B[0]) * b.hb + Math.abs(b.C[0]) * b.hc,
    Math.abs(b.A[1]) * b.ha + Math.abs(b.B[1]) * b.hb + Math.abs(b.C[1]) * b.hc,
    Math.abs(b.A[2]) * b.ha + Math.abs(b.B[2]) * b.hb + Math.abs(b.C[2]) * b.hc,
  ];
}
function twCells(b, e, f) {
  const { N, O, C } = TWHM,
    x0 = Math.max(0, Math.floor((b.p[0] - e[0] * 0.85 - O) / C)),
    x1 = Math.min(N - 1, Math.floor((b.p[0] + e[0] * 0.85 - O) / C)),
    y0 = Math.max(0, Math.floor((b.p[1] - e[1] * 0.85 - O) / C)),
    y1 = Math.min(N - 1, Math.floor((b.p[1] + e[1] * 0.85 - O) / C));
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) f(x * N + y);
}
function twHmPut(st, b) {
  const e = twExt(b),
    top = b.p[2] + e[2];
  twCells(b, e, k => {
    if (st.hm[k] < top) st.hm[k] = top;
  });
}
function twRot(v, k, th) {
  const c = Math.cos(th),
    s = Math.sin(th),
    d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2],
    x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return [
    v[0] * c + x[0] * s + k[0] * d * (1 - c),
    v[1] * c + x[1] * s + k[1] * d * (1 - c),
    v[2] * c + x[2] * s + k[2] * d * (1 - c),
  ];
}
function twSim(st, dt) {
  let n = Math.ceil(dt * 60);
  const h = dt / Math.max(1, n);
  while (n-- > 0) {
    st.simT += h;
    for (const b of st.bodies) {
      if (b.fixed || st.simT < b.delay) continue;
      if (b.rest) continue;
      b.v[2] -= 26 * h;
      b.p[0] += b.v[0] * h;
      b.p[1] += b.v[1] * h;
      b.p[2] += b.v[2] * h;
      if (b.om > 0.01) {
        const th = b.om * h;
        b.A = twRot(b.A, b.w, th);
        b.B = twRot(b.B, b.w, th);
        b.C = twRot(b.C, b.w, th);
      }
      const E = twExt(b),
        ext = E[2];
      let fz = 0;
      twCells(b, E, k => {
        if (st.hm[k] > fz) fz = st.hm[k];
      });
      fz = Math.min(fz, st.stub + 1.1);
      const mz = b.p[2] - ext;
      if (mz < fz) {
        b.hits = (b.hits || 0) + 1;
        if (Math.hypot(b.v[0], b.v[1], b.v[2]) < 1.3 || b.hits > 90) {
          b.rest = true;
          b.p[2] = fz + ext;
          twHmPut(st, b);
          continue;
        }
        b.p[2] += fz - mz;
        if (b.v[2] < 0) b.v[2] *= -0.22;
        const f = Math.max(0, 1 - 9 * h);
        b.v[0] *= f;
        b.v[1] *= f;
        b.om *= Math.max(0, 1 - 8 * h);
        let ax = b.C,
          m = Math.abs(b.C[2]);
        if (Math.abs(b.B[2]) > m) {
          ax = b.B;
          m = Math.abs(b.B[2]);
        }
        if (Math.abs(b.A[2]) > m) ax = b.A;
        const tz = ax[2] >= 0 ? 1 : -1,
          k = [ax[1] * tz, -ax[0] * tz, 0],
          kl = Math.hypot(k[0], k[1]);
        if (kl > 1e-3) {
          const th = Math.asin(Math.min(1, kl)) * Math.min(1, h * 9),
            kk = [k[0] / kl, k[1] / kl, 0];
          b.A = twRot(b.A, kk, th);
          b.B = twRot(b.B, kk, th);
          b.C = twRot(b.C, kk, th);
        }
      }
    }
  }
}
