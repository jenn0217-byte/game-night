// real 3D layers behind the track: rolling hills close in, mountains / mesas / towers further out, so the backdrop slides past instead of being one flat painting
function buildFar(G, X, TR, root, theme) {
  const id = theme.id || 'sunny',
    night = !!theme.night;
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9,
    y0 = 1e9;
  for (let i = 0; i < TR.N; i++) {
    x0 = Math.min(x0, TR.px[i]);
    x1 = Math.max(x1, TR.px[i]);
    z0 = Math.min(z0, TR.pz[i]);
    z1 = Math.max(z1, TR.pz[i]);
    y0 = Math.min(y0, TR.py[i]);
  }
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    hx = (x1 - x0) / 2,
    hz = (z1 - z0) / 2;
  let sd = 77;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const gy = W.ymin != null ? W.ymin : y0 - 3;
  const ring = (m, k) => {
    const a = k * TAU + (r() - 0.5) * 0.08,
      c = Math.cos(a),
      sn = Math.sin(a);
    const f =
      Math.min((hx + m) / Math.max(0.01, Math.abs(c)), (hz + m) / Math.max(0.01, Math.abs(sn))) * (0.95 + r() * 0.1);
    return [cx + c * f, cz + sn * f];
  };
  const P = {
    sunny: [['#5DBB4F', '#4AA645', '#78C95E'], ['#8E9DC0', '#7D8DB2'], 1],
    jungle: [['#2F9A47', '#3BAA50', '#25803C'], ['#3E7A55', '#356A4A'], 0],
    snow: [['#F4F7FF', '#E4ECFA', '#FFFFFF'], K.mtn2 ? ['#7D8BB0', '#66749C'] : ['#9AA8C8', '#8796BA'], 1],
    beach: [['#F1D597', '#E8C77E', '#F6DFA8'], ['#C9A27A', '#B88F68'], 0],
    desert: [['#E8B26A', '#DFA35A', '#F0C07D'], ['#C9774A', '#B86A40'], 0],
    volcano: [['#4A3A46', '#3D3040', '#57434F'], ['#2E2430', '#3A2C38'], 0],
    city: [null, null, 0],
    star: [null, null, 0],
    ...(window.KartTrackKit ? KartTrackKit.FAR : {}),
  }[id] || [['#5DBB4F', '#4AA645', '#78C95E'], ['#8E9DC0', '#7D8DB2'], 1];
  const vc = (g, cols, top, topC) => {
    const p = g.attributes.position,
      c = [];
    g.computeBoundingBox();
    const h = g.boundingBox.max.y;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / h;
      const q = C3(cols[i % cols.length]).lerp(C3(cols[0]), 0.5);
      if (top && y > top) q.copy(C3(topC));
      else q.multiplyScalar(0.82 + 0.25 * y);
      c.push(q.r, q.g, q.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return g;
  };
  const mat = lam(0xffffff, { vertexColors: true, flatShading: false });
  if (P[0]) {
    // near hills / dunes
    const n = 34,
      hg = vc(new T.SphereGeometry(1, 18, 10, 0, TAU, 0, Math.PI / 2), P[0]),
      m = new T.InstancedMesh(hg, mat, n);
    for (let k = 0; k < n; k++) {
      const [x, z] = ring(45 + r() * 50, k / n),
        w = 28 + r() * 40,
        h = 9 + r() * 16;
      m.setMatrixAt(k, M4(x, gy - 1, z, w, h, w * (0.7 + r() * 0.5), r() * TAU));
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    m.receiveShadow = true;
    root.add(m);
  }
  if (P[1]) {
    // far mountains (snow caps on sunny / snow), mesas in the desert / beach, cones on the volcano
    const n = 22,
      mesa = /desert|beach/.test(id);
    const g = mesa
      ? vc(new T.CylinderGeometry(0.75, 1, 1, 9).translate(0, 0.5, 0), P[1])
      : K.mtn2
        ? mtnGeo(P[1], P[2])
        : vc(new T.ConeGeometry(1, 1, 8, 4).translate(0, 0.5, 0), P[1], P[2] ? 0.68 : 0, '#FFFFFF');
    const m = new T.InstancedMesh(
      g,
      K.mtn2 && !mesa ? lam(0xffffff, { vertexColors: true, flatShading: true }) : mat,
      n,
    );
    for (let k = 0; k < n; k++) {
      const [x, z] = ring(120 + r() * 70, (k + 0.5) / n),
        w = mesa ? 30 + r() * 30 : 45 + r() * 40,
        h = mesa ? 22 + r() * 26 : 55 + r() * 55;
      m.setMatrixAt(k, M4(x, gy - 2, z, w, h, w * (0.8 + r() * 0.4), r() * TAU));
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
    if (id === 'volcano') {
      const lm = std(0xff5a1f, { emissive: 0xff4a10, emissiveIntensity: 1.2 });
      for (let k = 0; k < 3; k++) {
        const [x, z] = ring(150, (k * 7 + 2) / 22);
        const c = new T.Mesh(new T.CylinderGeometry(6, 9, 3, 10), lm);
        c.position.set(x, gy + 60, z);
        root.add(c);
      }
    }
  }
  if (id === 'city' || id === 'star') {
    // a far skyline of towers with lit windows
    const n = 60,
      t = winTex(3, night ? 1 : 0),
      bm = std(0xffffff, {
        map: t,
        roughness: 0.7,
        emissive: night ? 0xffd66b : 0,
        emissiveMap: night ? t : null,
        emissiveIntensity: night ? 0.5 : 0,
      }),
      m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bm, n);
    const tr = K.city2
      ? new T.InstancedMesh(trimGeo(night), lam(0xffffff, { vertexColors: true, emissive: night ? 0x2a2440 : 0 }), n)
      : null;
    for (let k = 0; k < n; k++) {
      const [x, z] = ring(60 + r() * 90, k / n),
        w = 10 + r() * 14,
        h = 25 + r() * 70,
        mm = M4(x, gy - 1, z, w, h, w, r() * TAU);
      m.setMatrixAt(k, mm);
      if (tr) {
        tr.setMatrixAt(k, mm);
        m.setColorAt(k, C3(TWC[k % TWC.length]));
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
    if (tr) {
      tr.instanceMatrix.needsUpdate = true;
      tr.computeBoundingSphere();
      root.add(tr);
    }
  }
}
// scenery right beside the road: cottages / huts / cabins, rocks, city towers, glowing crystals by theme
function buildScenery(G, X, TR, root, theme, room, r) {
  const segs = G.segs,
    N = G.N,
    o = tmpAt(),
    id = theme.id || 'sunny',
    night = !!theme.night,
    hw = TR.hw,
    LINE = X.LINE || 0,
    spots = [];
  const free = (i, side) => {
    for (let k = -4; k <= 4; k++) {
      const q = segs[(i + k + N) % N];
      if (q.tun || q.line || q.arch || q.ramp) return false;
    }
    return Math.min((i - LINE + N) % N, (LINE - i + N) % N) > 16 && room(i) > 4.4;
  };
  let side = 1;
  for (let i = 10; i < N; i += 17) {
    side = -side;
    const c = segs[i].curve || 0;
    const sd = Math.abs(c) >= 3 ? -Math.sign(c) : side;
    if (free(i, sd)) spots.push([i, sd]);
  }
  const houses = /sunny|beach|snow|jungle/.test(id),
    towers = /city|star/.test(id),
    rocky = /desert|volcano|jungle|beach|snow|sunny/.test(id);
  if (houses && spots.length) {
    const L = spots.filter((_, k) => k % 2 === 0);
    const wallG = new T.BoxGeometry(1, 0.8, 0.9).translate(0, 0.4, 0),
      roofG = new T.CylinderGeometry(0.62, 0.62, 1.06, 3, 1)
        .rotateZ(Math.PI / 2)
        .rotateX(Math.PI / 2)
        .scale(1, 0.75, 1)
        .rotateY(Math.PI / 2)
        .translate(0, 1.02, 0);
    const detG = mergeGeos([
      [new T.BoxGeometry(0.22, 0.4, 0.02), new T.Matrix4().makeTranslation(0, 0.2, 0.46), '#6B4A2E'],
      [
        new T.BoxGeometry(0.2, 0.18, 0.02),
        new T.Matrix4().makeTranslation(-0.3, 0.5, 0.46),
        id === 'snow' ? '#FFE9A8' : '#9FD8FF',
      ],
      [
        new T.BoxGeometry(0.2, 0.18, 0.02),
        new T.Matrix4().makeTranslation(0.3, 0.5, 0.46),
        id === 'snow' ? '#FFE9A8' : '#9FD8FF',
      ],
      [new T.BoxGeometry(0.12, 0.4, 0.12), new T.Matrix4().makeTranslation(0.28, 1.25, -0.15), '#8A8F9C'],
    ]);
    const walls = ['#FFF4E0', '#FFE1EC', '#E3F4FF', '#E8FFE6', '#FFF8C8'],
      roofs = id === 'snow' ? ['#FFFFFF'] : ['#E8394B', '#3F6FD8', '#F2559A', '#2FA36B', '#F59B1D'];
    const mW = new T.InstancedMesh(wallG, std(0xffffff, { roughness: 0.7 }), L.length),
      mR = new T.InstancedMesh(roofG, std(0xffffff, { roughness: 0.45 }), L.length),
      mD = new T.InstancedMesh(detG, lam(0xffffff, { vertexColors: true, emissive: night ? 0x332200 : 0 }), L.length);
    L.forEach(([i, sd], n) => {
      const x = sd * (2.9 + r() * 0.6);
      atI(TR, i, x, o, 0);
      const sc = hw * (0.7 + r() * 0.25),
        m = M4(o.p.x, o.p.y - 0.05, o.p.z, sc, sc, sc, o.h + (sd > 0 ? -Math.PI / 2 : Math.PI / 2));
      mW.setMatrixAt(n, m);
      mR.setMatrixAt(n, m);
      mD.setMatrixAt(n, m);
      mW.setColorAt(n, C3(walls[n % walls.length]));
      mR.setColorAt(n, C3(roofs[n % roofs.length]));
    });
    for (const m of [mW, mR, mD]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      m.castShadow = true;
      root.add(m);
    }
  }
  if (towers && spots.length) {
    const t = winTex(1, 1);
    const mat = std(0xffffff, { map: t, roughness: 0.6, emissive: 0xffd66b, emissiveMap: t, emissiveIntensity: 0.5 });
    const L = spots;
    const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat, L.length);
    const tr = K.city2
      ? new T.InstancedMesh(
          trimGeo(night),
          lam(0xffffff, { vertexColors: true, emissive: night ? 0x2a2440 : 0 }),
          L.length,
        )
      : null;
    L.forEach(([i, sd], n) => {
      atI(TR, i, sd * (3.2 + r() * 0.8), o, 0);
      const w = hw * (0.9 + r() * 0.4),
        h = hw * (2.2 + r() * 2.5),
        mm = M4(o.p.x, o.p.y - 0.1, o.p.z, w, h, w, o.h);
      m.setMatrixAt(n, mm);
      if (tr) {
        tr.setMatrixAt(n, mm);
        m.setColorAt(n, C3(TWC[n % TWC.length]));
      }
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
    if (tr) {
      tr.instanceMatrix.needsUpdate = true;
      tr.computeBoundingSphere();
      tr.castShadow = true;
      root.add(tr);
    }
  }
  if (/star|volcano|city/.test(id)) {
    const cr = [];
    for (let i = 6; i < N; i += 9)
      for (const sd of [-1, 1]) if (r() < 0.5 && room(i) > 2.6 && !segs[i].tun) cr.push([i, sd * (1.85 + r() * 0.6)]);
    if (cr.length) {
      const col = id === 'volcano' ? 0xff5a2a : id === 'city' ? 0x5fd0ff : 0xb98cff;
      const m = new T.InstancedMesh(
        new T.ConeGeometry(0.18, 0.9, 5).translate(0, 0.4, 0),
        std(col, { emissive: col, emissiveIntensity: 0.7, roughness: 0.3 }),
        cr.length,
      );
      cr.forEach(([i, x], n) => {
        atI(TR, i, x, o, 0);
        const sc = 0.7 + r() * 0.8;
        m.setMatrixAt(n, M4(o.p.x, o.p.y - 0.05, o.p.z, sc, sc * (0.8 + r()), sc, r() * 6));
      });
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
  }
  if (rocky) {
    const rk = [];
    for (let i = 4; i < N; i += 7)
      for (const sd of [-1, 1]) {
        if (r() > 0.45 || segs[i].tun || room(i) < 2.4) continue;
        rk.push([i, sd * (1.7 + r() * Math.min(1.4, room(i) - 2))]);
      }
    const rc = {
      desert: ['#C98A52', '#B5743F', '#DDA36A'],
      volcano: ['#3A2A2E', '#4A3438', '#2E2226'],
      snow: ['#E8EEF6', '#B9C3D2', '#9AA6B8'],
      beach: ['#CDBB95', '#B9A57E', '#E0D2AE'],
    }[id] || ['#8E949E', '#7C838E', '#A3A9B2'];
    if (rk.length) {
      const m = new T.InstancedMesh(
        new T.DodecahedronGeometry(0.5, 0),
        std(0xffffff, { roughness: 0.9, flatShading: true }),
        rk.length,
      );
      rk.forEach(([i, x], n) => {
        atI(TR, i, x, o, 0);
        const sc = 0.6 + r() * 1.1;
        m.setMatrixAt(
          n,
          M4(o.p.x, o.p.y + sc * 0.12, o.p.z, sc * (1 + r() * 0.5), sc * (0.6 + r() * 0.5), sc, r() * 6),
        );
        m.setColorAt(n, C3(rc[n % rc.length]));
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      m.castShadow = true;
      root.add(m);
    }
  }
}
/* close trackside on the city (street lamps) and volcano (stone torches) so those roads don't feel empty */
function buildLamps(G, TR, root, id, room, r) {
  if (!K.lamps || !/city|volcano/.test(id)) return;
  const segs = G.segs,
    N = G.N,
    o = tmpAt(),
    L = [];
  for (let i = 3; i < N; i += 6)
    for (const sd of [-1, 1]) {
      const q = segs[i];
      if (q.tun || q.line || q.arch || q.ramp || room(i) < 2.1) continue;
      L.push([i, sd * 1.62]);
    }
  if (!L.length) return;
  const city = id === 'city';
  const poleG = city
    ? new T.CylinderGeometry(0.035, 0.05, 1.6, 8).translate(0, 0.8, 0)
    : new T.CylinderGeometry(0.13, 0.17, 0.75, 6).translate(0, 0.375, 0);
  const topG = city
    ? new T.SphereGeometry(0.12, 12, 8).translate(0, 1.66, 0)
    : new T.ConeGeometry(0.13, 0.38, 7).translate(0, 0.93, 0);
  const capG = city
    ? new T.CylinderGeometry(0.16, 0.05, 0.09, 10).translate(0, 1.76, 0)
    : new T.CylinderGeometry(0.19, 0.15, 0.12, 6).translate(0, 0.78, 0);
  const col = city ? 0xbff2ff : 0xff7a1f;
  const mP = new T.InstancedMesh(
      poleG,
      std(city ? 0x2b2f45 : 0x4a3a3c, {
        roughness: city ? 0.35 : 0.9,
        metalness: city ? 0.6 : 0,
        flatShading: !city,
      }),
      L.length,
    ),
    mT = new T.InstancedMesh(topG, new T.MeshBasicMaterial({ color: col, toneMapped: false }), L.length),
    mC = new T.InstancedMesh(capG, std(city ? 0x2b2f45 : 0x3a2c2e, { roughness: 0.5 }), L.length);
  const glow = new T.InstancedMesh(
    new T.PlaneGeometry(1.1, 1.1).translate(0, city ? 1.66 : 0.95, 0),
    new T.MeshBasicMaterial({
      map: glowTex(),
      color: col,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.55,
    }),
    L.length,
  );
  L.forEach(([i, x], n) => {
    atI(TR, i, x, o, 0);
    const m = M4(o.p.x, o.p.y - 0.02, o.p.z, 1, 1, 1, o.h);
    mP.setMatrixAt(n, m);
    mT.setMatrixAt(n, m);
    mC.setMatrixAt(n, m);
    glow.setMatrixAt(n, m);
  });
  for (const m of [mP, mT, mC, glow]) {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
  }
  mP.castShadow = true;
  V.lampG = glow;
}
/* the snow track gets soft snow banks along both road edges and snow falling around the camera */
function buildSnow(G, TR, root, id, room, r) {
  if (!K.snow2 || id !== 'snow') return;
  const segs = G.segs,
    N = G.N,
    o = tmpAt(),
    L = [];
  for (let i = 0; i < N; i += 2)
    for (const sd of [-1, 1]) {
      const q = segs[i];
      if (q.tun || q.line || q.arch || q.ramp || room(i) < 1.9) continue;
      L.push([i, sd * (1.5 + r() * 0.35)]);
    }
  if (L.length) {
    const m = new T.InstancedMesh(
      new T.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2),
      std(0xffffff, { roughness: 0.85, color: 0xf6f9ff }),
      L.length,
    );
    L.forEach(([i, x], n) => {
      atI(TR, i, x, o, 0);
      m.setMatrixAt(
        n,
        M4(o.p.x, o.p.y - 0.06, o.p.z, 0.45 + r() * 0.4, 0.16 + r() * 0.18, 0.9 + r() * 0.7, o.h + (r() - 0.5) * 0.5),
      );
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    m.receiveShadow = true;
    root.add(m);
    W.snowBank = m;
  }
  const n = K.snowN,
    pos = new Float32Array(n * 3),
    sp = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    pos[k * 3] = (Math.random() - 0.5) * 36;
    pos[k * 3 + 1] = Math.random() * 16;
    pos[k * 3 + 2] = (Math.random() - 0.5) * 36;
    sp[k] = 0.6 + Math.random() * 0.8;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const cx = cv.getContext('2d'),
    gr = cx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,.85)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = gr;
  cx.fillRect(0, 0, 32, 32);
  const tx = new T.CanvasTexture(cv);
  tx.colorSpace = T.SRGBColorSpace;
  const pm = new T.Points(
    g,
    new T.PointsMaterial({
      size: 0.2,
      map: tx,
      transparent: true,
      depthWrite: false,
      color: 0xffffff,
      sizeAttenuation: true,
    }),
  );
  pm.frustumCulled = false;
  pm.userData = { sp, c: null };
  root.add(pm);
  W.snowP = pm;
}
function updSnow(P, cam, dt, t) {
  const a = P.geometry.attributes.position,
    p = a.array,
    sp = P.userData.sp,
    n = sp.length,
    cx = cam.position.x,
    cy = cam.position.y,
    cz = cam.position.z;
  for (let k = 0; k < n; k++) {
    const j = k * 3;
    p[j + 1] -= sp[k] * dt * 1.6;
    p[j] += Math.sin(t * 0.8 + k) * dt * 0.25;
    if (p[j + 1] < -4) p[j + 1] += 16;
  }
  if (!P.userData.c) P.userData.c = [cx, cz];
  const c0 = P.userData.c;
  const dx = cx - c0[0],
    dz = cz - c0[1];
  for (let k = 0; k < n; k++) {
    const j = k * 3;
    let x = p[j] - dx,
      z = p[j + 2] - dz;
    if (x < -18) x += 36;
    else if (x > 18) x -= 36;
    if (z < -18) z += 36;
    else if (z > 18) z -= 36;
    p[j] = x + dx;
    p[j + 2] = z + dz;
  }
  P.position.set(c0[0], cy - 5, c0[1]);
  a.needsUpdate = true;
}
// a real 3D jump: a blue striped wedge rising over the ramp segments, yellow sides
function rampWedge(TR, i0, n, root, topM) {
  const o = tmpAt(),
    pos = [],
    uv = [],
    idx = [],
    H = 0.42,
    x0 = -0.9,
    x1 = 0.9,
    L = n + 2;
  for (let k = 0; k <= L; k++) {
    const h = (H * k) / L;
    for (const [x, u] of [
      [x0, 0],
      [x1, 1],
    ]) {
      atI(TR, (i0 - 1 + k) % TR.N, x, o, 0.05 + h);
      pos.push(o.p.x, o.p.y, o.p.z);
      uv.push(u, k / L);
    }
    if (k) {
      const a = (k - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const top = new T.Mesh(g, topM);
  top.castShadow = true;
  root.add(top);
  const sp = [],
    si = [];
  for (const x of [x0, x1]) {
    const b = sp.length / 3;
    for (let k = 0; k <= L; k++) {
      const h = (H * k) / L;
      atI(TR, (i0 - 1 + k) % TR.N, x, o, 0.03);
      sp.push(o.p.x, o.p.y, o.p.z);
      atI(TR, (i0 - 1 + k) % TR.N, x, o, 0.05 + h);
      sp.push(o.p.x, o.p.y, o.p.z);
      if (k) {
        const a = b + (k - 1) * 2;
        si.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  {
    const b = sp.length / 3;
    for (const x of [x0, x1]) {
      atI(TR, (i0 - 1 + L) % TR.N, x, o, 0.03);
      sp.push(o.p.x, o.p.y, o.p.z);
      atI(TR, (i0 - 1 + L) % TR.N, x, o, 0.05 + H);
      sp.push(o.p.x, o.p.y, o.p.z);
    }
    si.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const g2 = new T.BufferGeometry();
  g2.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  g2.setIndex(si);
  g2.computeVertexNormals();
  root.add(new T.Mesh(g2, std(C3('#FFC83D'), { roughness: 0.5, side: T.DoubleSide })));
}
function buildTunnels(G, X, TR, root, theme) {
  const segs = G.segs,
    N = G.N,
    runs = [];
  for (let i = 0; i < N; i++)
    if (segs[i].tun && !segs[(i - 1 + N) % N].tun) {
      let n = 0;
      while (segs[(i + n) % N].tun && n < N) n++;
      runs.push([i, n]);
    }
  const wall = C3(colOf('#5E5280')),
    wall2 = C3(colOf('#54497A')),
    lampM = new T.MeshBasicMaterial({ color: 0xffe08a, fog: false }),
    portalC = C3(colOf('#7D6B55')),
    hill = C3(colOf('#3E9A44'));
  for (const [i0, n] of runs) {
    const prof = 14,
      pos = [],
      col = [],
      idx = [],
      o = tmpAt();
    for (let k = 0; k <= n; k++) {
      const i = i0 + k;
      for (let j = 0; j <= prof; j++) {
        const a = (Math.PI * j) / prof,
          x = -Math.cos(a) * 1.55,
          up = Math.sin(a) * 4.6;
        atI(TR, i % N, x, o, up);
        pos.push(o.p.x, o.p.y, o.p.z);
        const q = Math.floor(i / 3) % 2 ? wall : wall2;
        col.push(q.r, q.g, q.b);
      }
      if (k)
        for (let j = 0; j < prof; j++) {
          const a = (k - 1) * (prof + 1) + j,
            b = a + prof + 1;
          idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    root.add(new T.Mesh(g, lam(0xffffff, { vertexColors: true, side: T.DoubleSide })));
    const lg = new T.BoxGeometry(0.5, 0.12, 0.9);
    const lm = new T.InstancedMesh(lg, lampM, Math.ceil(n / 6) * 2 + 2);
    let c = 0;
    for (let k = 2; k < n; k += 6)
      for (const x of [-0.75, 0.75]) {
        atI(TR, (i0 + k) % N, x, o, 4.25);
        lm.setMatrixAt(c++, M4(o.p.x, o.p.y, o.p.z, 1, 1, 1, o.h));
      }
    lm.count = c;
    root.add(lm);
    // glowing light strips along both tunnel walls (dashes rush past) + lit arrows on the outside of tunnel bends
    if (K.tunL) {
      for (const side of [-1, 1]) {
        const sp = [],
          su = [],
          si = [],
          o2 = tmpAt();
        for (let k = 0; k <= n; k++) {
          for (const [up, v] of [
            [1.15, 0],
            [1.4, 1],
          ]) {
            atI(TR, (i0 + k) % N, side * 1.43, o2, up);
            sp.push(o2.p.x, o2.p.y, o2.p.z);
            su.push(v, k / 3);
          }
          if (k) {
            const a = (k - 1) * 2;
            si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(su, 2));
        g.setIndex(si);
        root.add(
          new T.Mesh(
            g,
            new T.MeshBasicMaterial({
              map: dashTex(),
              color: side < 0 ? 0xff6fd8 : 0x5fe8ff,
              side: T.DoubleSide,
              fog: false,
              transparent: true,
            }),
          ),
        );
      }
      const ct = chevTex(),
        cm = new T.MeshBasicMaterial({ map: ct, side: T.DoubleSide, fog: false, color: 0xffe9a0 });
      for (let k = 4; k < n - 4; k += 9) {
        const cv = segs[(i0 + k) % N].curve || 0;
        if (Math.abs(cv) < 2) continue;
        const sd = cv > 0 ? -1 : 1;
        atI(TR, (i0 + k) % N, sd * 1.38, o, 1.9);
        const b = new T.Mesh(new T.PlaneGeometry(1.4, 0.7), cm);
        b.position.copy(o.p);
        b.rotation.y = o.h + Math.PI;
        if (sd > 0) b.scale.x = -1;
        root.add(b);
      }
    }
    // portals: a rounded hillside face with a stone frame at both ends
    for (const [ii, dir] of [
      [i0, -1],
      [i0 + n, 1],
    ]) {
      atI(TR, ii % N, 0, o, 0);
      const grp = new T.Group();
      grp.position.copy(o.p);
      grp.rotation.y = o.h;
      const hw = TR.hw;
      const fr = new T.Mesh(new T.TorusGeometry(hw * 1.62, 0.45, 8, 18, Math.PI), std(portalC, { roughness: 0.9 }));
      fr.position.set(0, 0, 0);
      grp.add(fr);
      const shp = new T.Shape();
      shp.moveTo(-hw * 2.6, -1);
      shp.lineTo(hw * 2.6, -1);
      shp.lineTo(hw * 2.6, 3.4);
      shp.quadraticCurveTo(0, 7.2, -hw * 2.6, 3.4);
      shp.closePath(); /* smaller hill face: the wide one became a green wall on curves */
      const hole = new T.Path();
      hole.absarc(0, 0, hw * 1.6, 0, Math.PI, false);
      hole.lineTo(-hw * 1.6, -1);
      hole.lineTo(hw * 1.6, -1);
      shp.holes.push(hole);
      const face = new T.Mesh(new T.ShapeGeometry(shp, 16), lam(hill, { side: T.DoubleSide }));
      face.position.z = dir * 0.05;
      grp.add(face);
      root.add(grp);
      (root.userData.portals = root.userData.portals || []).push({ face, i0, i1: i0 + n, N });
    }
  }
}

function buildArches(G, X, TR, root, theme) {
  const segs = G.segs,
    N = G.N,
    o = tmpAt(),
    hw = TR.hw;
  const pillar = std(C3('#2E6BFF'), { roughness: 0.4 }),
    red = std(C3('#E23B4A'), { roughness: 0.45 }),
    dark = std(C3('#1C1B3A'), { roughness: 0.5 });
  const banner = (() => {
    const cv = mkCanvas(1024, 160, (c, w, h) => {
      c.fillStyle = '#1B2A55';
      c.fillRect(0, 0, w, h);
      const n = 32,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 2; j++) {
          c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
          c.fillRect(i * s, j * 18, s, 18);
          c.fillRect(i * s, h - 36 + j * 18, s, 18);
        }
      c.font = '900 76px ui-rounded,Nunito,system-ui,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#FFD24A';
      c.strokeStyle = '#1C1B3A';
      c.lineWidth = 10;
      const tn = (theme.n || 'Lavi Grand Prix').toUpperCase();
      c.strokeText(tn, w / 2, h / 2 + 2);
      c.fillText(tn, w / 2, h / 2 + 2);
    });
    return tex(cv);
  })();
  const bannerM = std(0xffffff, { map: banner, roughness: 0.5, emissive: 0x111122, emissiveIntensity: 0.2 });
  for (let i = 0; i < N; i++) {
    const s = segs[i];
    if (!(s.line || s.arch)) continue;
    atI(TR, i, 0, o, 0);
    const g = new T.Group();
    g.position.copy(o.p);
    g.rotation.y = o.h;
    g.rotation.z = 0;
    const W2 = hw * 1.32,
      Hh = s.line ? 5.2 : 4.4;
    for (const sx of [-1, 1]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, Hh, 12), s.line ? pillar : red);
      p.position.set(sx * W2, Hh / 2, 0);
      g.add(p);
      const cap = new T.Mesh(new T.SphereGeometry(0.42, 12, 8), s.line ? std(C3('#FFD24A')) : std(C3('#FFC83D')));
      cap.position.set(sx * W2, Hh + 0.3, 0);
      g.add(cap);
    }
    if (s.line) {
      const b = new T.Mesh(new T.BoxGeometry(W2 * 2, 1.1, 0.3), [dark, dark, dark, dark, bannerM, bannerM]);
      b.position.set(0, Hh - 0.55, 0);
      g.add(b);
      // start lights hanging under the banner: red, red, red, then all green on GO
      if (!W.lights) {
        const bd = new T.Mesh(new T.BoxGeometry(3.2, 1.05, 0.34), dark);
        bd.position.set(0, Hh - 1.75, -0.02);
        g.add(bd);
        W.lights = [];
        for (let k = 0; k < 3; k++) {
          const m = new T.MeshStandardMaterial({ color: 0x3a2a30, emissive: 0x000000, roughness: 0.3 });
          const l = new T.Mesh(new T.SphereGeometry(0.34, 16, 12), m);
          l.position.set((k - 1) * 1.0, Hh - 1.75, -0.22);
          l.scale.z = 0.5;
          g.add(l);
          W.lights.push(m);
        }
      }
    } else {
      const pts = [];
      for (let k = 0; k <= 20; k++) {
        const u = k / 20;
        pts.push(new T.Vector3(lerp(-W2, W2, u), Hh + Math.sin(u * Math.PI) * 1.2, 0));
      }
      const cur = new T.CatmullRomCurve3(pts);
      g.add(new T.Mesh(new T.TubeGeometry(cur, 24, 0.18, 8), red));
      for (let k = 0; k <= 14; k++) {
        const u = k / 14,
          b = new T.Mesh(
            new T.SphereGeometry(0.28, 10, 8),
            std(C3(['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][k % 4]), { roughness: 0.3 }),
          );
        b.position.set(lerp(-W2, W2, u), Hh + Math.sin(u * Math.PI) * 1.2 + 0.1, 0);
        g.add(b);
      }
    }
    root.add(g);
  }
}

function buildProps(G, X, TR, root, theme) {
  const segs = G.segs,
    N = G.N,
    o = tmpAt(),
    groups = {},
    bills = {},
    special = {},
    hw = TR.hw;
  for (let i = 0; i < N; i++)
    for (const sp of segs[i].sp) {
      const k = sp.k;
      if (/^fence/.test(k)) {
        (special.fence = special.fence || []).push([i, sp]);
        continue;
      }
      if (/^chev/.test(k)) {
        (special.chev = special.chev || []).push([i, sp]);
        continue;
      }
      if (/^bb\d/.test(k) || k === 'stand' || /^bld\d/.test(k)) {
        (special[k] = special[k] || []).push([i, sp]);
        continue;
      }
      const P = proto(k, theme);
      if (P) (groups[k] = groups[k] || []).push([i, sp]);
      else (bills[k] = bills[k] || []).push([i, sp]);
    }
  const vc = lam(0xffffff, { vertexColors: true }),
    vcs = std(0xffffff, { vertexColors: true, roughness: 0.55 });
  const glowK = /^(crys|starp|vent|lamp|lrock)/;
  for (const k in groups) {
    const P = proto(k, theme),
      L = groups[k],
      m = new T.InstancedMesh(
        P.g,
        glowK.test(k)
          ? (k === 'lamp'
              ? x => x
              : x => {
                  x.emissiveIntensity = 0.8;
                  x.onBeforeCompile = s => {
                    s.fragmentShader = s.fragmentShader.replace(
                      '#include <emissivemap_fragment>',
                      '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.rgb;\n#endif',
                    );
                  };
                  return x;
                })(
              std(0xffffff, {
                vertexColors: true,
                emissive: 0xffffff,
                emissiveIntensity: k === 'lamp' ? 0.15 : 0.35,
                roughness: 0.35,
              }),
            )
          : /^(cone|pipe|umb|snowman)/.test(k)
            ? vcs
            : vc,
        L.length,
      );
    L.forEach(([i, sp], n) => {
      atI(TR, i, sp.x * 1.0, o, 0);
      const s = sp.w * hw * 1.0;
      const yaw = (((i * 2654435761) % 1000) / 1000) * TAU;
      m.setMatrixAt(
        n,
        M4(
          o.p.x,
          o.p.y - 0.05,
          o.p.z,
          s,
          s,
          s,
          /^(lamp)$/.test(k) ? o.h + (sp.x > 0 ? Math.PI / 2 : -Math.PI / 2) : yaw,
        ),
      );
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
    if (K.propSh && !/^(lamp|cone|chev|flag|bal)/.test(k)) {
      if (!P.g.boundingBox) P.g.computeBoundingBox();
      const bb = P.g.boundingBox,
        fw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) * 1.25;
      if (fw > 0.05) {
        const sm = new T.InstancedMesh(
          new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
          new T.MeshBasicMaterial({
            map: blobTex(),
            transparent: true,
            depthWrite: false,
            opacity: 0.8,
            polygonOffset: true,
            polygonOffsetFactor: -2,
          }),
          L.length,
        );
        L.forEach(([i, sp], n) => {
          atI(TR, i, sp.x, o, 0);
          const s2 = sp.w * hw * fw;
          sm.setMatrixAt(n, M4(o.p.x, o.p.y + 0.03, o.p.z, s2, 1, s2, 0));
        });
        sm.instanceMatrix.needsUpdate = true;
        sm.computeBoundingSphere();
        sm.renderOrder = 1;
        root.add(sm);
      }
    } /* soft shadow under each prop */
  }
  // pictures we have no model for: upright cards facing the drivers
  for (const k in bills) {
    const img = X.SPR && X.SPR[k];
    if (!img || !img.width) continue;
    const t = tex(img);
    const L = bills[k],
      ar = img.height / img.width;
    const m = new T.InstancedMesh(
      new T.PlaneGeometry(1, ar).translate(0, ar / 2, 0),
      new T.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: T.DoubleSide }),
      L.length,
    );
    L.forEach(([i, sp], n) => {
      atI(TR, i, sp.x, o, 0);
      const s = sp.w * hw;
      m.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, s, s, s, o.h + Math.PI));
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
  }
  // fences: barrier panels that follow the road
  if (special.fence) {
    const L = special.fence,
      pan = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const mA = new T.InstancedMesh(pan, std(C3(colOf('#2E6BFF')), { roughness: 0.45 }), L.length),
      mB = new T.InstancedMesh(pan, std(C3('#FFFFFF'), { roughness: 0.45 }), L.length),
      post = new T.InstancedMesh(
        new T.CylinderGeometry(0.04, 0.04, 0.95, 6).translate(0, 0.47, 0),
        std(C3('#8A93A8')),
        L.length,
      );
    let a = 0,
      b = 0;
    L.forEach(([i, sp], n) => {
      atI(TR, i, sp.x * 1.02, o, 0);
      const len = 2 * X.SEG * K.U * 1.02;
      const m = M4(o.p.x, o.p.y, o.p.z, len, 0.62, 0.14, o.h + Math.PI / 2, 0, 0);
      if ((i >> 1) % 2) mA.setMatrixAt(a++, m);
      else mB.setMatrixAt(b++, m);
      post.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1));
    });
    mA.count = a;
    mB.count = b;
    for (const m of [mA, mB, post]) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
  }
  if (special.chev) {
    const L = special.chev,
      ct = chevTex();
    const board = new T.PlaneGeometry(1.6, 0.8).translate(0, 1.15, 0);
    const mR = new T.MeshStandardMaterial({
      map: ct,
      roughness: 0.5,
      side: T.DoubleSide,
      emissive: 0x332200,
      emissiveIntensity: 0.3,
    });
    const ctL = ct.clone();
    ctL.repeat.set(-1, 1);
    ctL.wrapS = T.RepeatWrapping;
    ctL.offset.set(1, 0);
    ctL.needsUpdate = true;
    const mL = mR.clone();
    mL.map = ctL;
    const R = L.filter(q => q[1].k === 'chevR'),
      Lf = L.filter(q => q[1].k !== 'chevR');
    for (const [arr, mat] of [
      [R, mR],
      [Lf, mL],
    ]) {
      if (!arr.length) continue;
      const m = new T.InstancedMesh(board, mat, arr.length),
        ps = new T.InstancedMesh(
          new T.BoxGeometry(0.08, 0.9, 0.08).translate(0, 0.45, 0),
          std(C3('#4A3322')),
          arr.length * 2,
        );
      let c = 0;
      arr.forEach(([i, sp], n) => {
        atI(TR, i, sp.x * 1.05, o, 0);
        m.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1, 1, 1, o.h + Math.PI));
        for (const dx of [-0.6, 0.6]) ps.setMatrixAt(c++, M4(o.p.x + o.R.x * dx, o.p.y, o.p.z + o.R.z * dx, 1));
      });
      for (const q of [m, ps]) {
        q.instanceMatrix.needsUpdate = true;
        q.computeBoundingSphere();
        root.add(q);
      }
    }
  }
  for (const k of ['bb1', 'bb2'])
    if (special[k]) {
      const img = X.SPR && X.SPR[k];
      const mat = img
        ? new T.MeshStandardMaterial({
            map: tex(img),
            transparent: true,
            alphaTest: 0.3,
            side: T.DoubleSide,
            roughness: 0.6,
          })
        : std(C3('#1B2A55'));
      for (const [i, sp] of special[k]) {
        atI(TR, i, sp.x, o, 0);
        const s = sp.w * hw * 1.1,
          ar = img ? img.height / img.width : 0.6;
        const p = new T.Mesh(new T.PlaneGeometry(s, s * ar).translate(0, (s * ar) / 2, 0), mat);
        p.position.copy(o.p);
        p.rotation.y = o.h + Math.PI + (sp.x > 0 ? -0.45 : 0.45);
        root.add(p);
      }
    }
  if (special.stand) {
    const ct = crowdTex();
    for (const [i, sp] of special.stand) {
      atI(TR, i, sp.x * 1.05, o, 0);
      const g = new T.Group();
      g.position.copy(o.p);
      g.rotation.y = o.h + (sp.x > 0 ? -Math.PI / 2 : Math.PI / 2);
      const w = sp.w * hw * 0.9;
      for (let r = 0; r < 4; r++) {
        const st = new T.Mesh(new T.BoxGeometry(w, 0.5, 0.9), std(C3('#2A3550')));
        st.position.set(0, 0.25 + r * 0.5, r * 0.9);
        g.add(st);
      }
      const crowd = new T.Mesh(new T.PlaneGeometry(w, 2.2), std(0xffffff, { map: ct, roughness: 0.8 }));
      crowd.position.set(0, 1.6, 1.0);
      crowd.rotation.x = -0.55;
      g.add(crowd);
      const roof = new T.Mesh(new T.BoxGeometry(w * 1.04, 0.12, 4.0), std(C3('#E23B4A')));
      roof.position.set(0, 3.6, 1.6);
      roof.rotation.x = -0.08;
      g.add(roof);
      for (const sx of [-1, 1]) {
        const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 3.6, 6), std(C3('#DDE3EE')));
        p.position.set((sx * w) / 2, 1.8, 3.4);
        g.add(p);
      }
      root.add(g);
    }
  }
  for (const k of ['bld0', 'bld1', 'bld2'])
    if (special[k]) {
      const sd = +k[3],
        t = winTex(sd, theme.night ? 1 : 0);
      const mat = std(0xffffff, {
        map: t,
        roughness: 0.7,
        emissive: theme.night ? 0xffd66b : 0x000000,
        emissiveMap: theme.night ? t : null,
        emissiveIntensity: theme.night ? 0.55 : 0,
      });
      const L = special[k],
        m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat, L.length);
      L.forEach(([i, sp], n) => {
        atI(TR, i, sp.x, o, 0);
        const s = sp.w * hw * 0.8,
          hh = s * [1.6, 1.3, 2.0][sd] * 1.6;
        m.setMatrixAt(
          n,
          M4(
            o.p.x + o.R.x * Math.sign(sp.x) * s * 0.5,
            o.p.y - 0.2,
            o.p.z + o.R.z * Math.sign(sp.x) * s * 0.5,
            s,
            hh,
            s,
            o.h,
          ),
        );
      });
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
}

function buildPickups(G, X, TR, root) {
  const segs = G.segs,
    N = G.N,
    o = tmpAt();
  const bl = [],
    cl = [];
  for (let i = 0; i < N; i++) {
    const s = segs[i];
    if (s.boxes) for (const b of s.boxes) bl.push([i, b]);
    if (s.coins) for (const c of s.coins) cl.push([i, c]);
  }
  let bm = new T.MeshStandardMaterial({
    map: boxTex(),
    transparent: true,
    opacity: 0.88,
    roughness: 0.12,
    metalness: 0.05,
    color: 0xdddddd,
    emissive: 0xffffff,
    emissiveMap: boxTex(),
    emissiveIntensity: 0.2,
  }); // glowing rainbow, not pale
  if (K.boxR) {
    const rt = boxShellTex();
    bm = new T.MeshPhysicalMaterial({
      map: rt,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.08,
      metalness: 0,
      iridescence: 1,
      iridescenceIOR: 1.45,
      emissive: 0xffffff,
      emissiveMap: rt,
      emissiveIntensity: 0.45,
      envMap: kartEnv(),
      envMapIntensity: 0.8,
    });
    bm.userData.kfToy = 1;
  }
  W.boxM = bm;
  const boxes = new T.InstancedMesh(
    new T.BoxGeometry(0.85 * K.boxS, 0.85 * K.boxS, 0.85 * K.boxS),
    bm,
    Math.max(1, bl.length),
  );
  if (K.boxR) {
    const qm = new T.MeshBasicMaterial({ map: boxQTex(), transparent: true, alphaTest: 0.2, side: T.DoubleSide });
    const inner = new T.InstancedMesh(
      new T.BoxGeometry(0.4 * K.boxS, 0.4 * K.boxS, 0.4 * K.boxS),
      qm,
      Math.max(1, bl.length),
    );
    inner.frustumCulled = false;
    W.boxQ = inner;
    root.add(inner);
    boxes.renderOrder = 3;
  }
  const cm = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.22,
    metalness: 0.55,
    emissive: 0x7a5200,
    emissiveIntensity: 0.45,
  });
  // a real coin, not a puck: smaller, raised gold rim + deeper face + a stamped bar
  const cg = mergeGeos([
    [new T.TorusGeometry(0.2, 0.04, 8, 28), new T.Matrix4(), '#FFD84A'],
    [new T.CylinderGeometry(0.19, 0.19, 0.045, 28).rotateX(Math.PI / 2), new T.Matrix4(), '#F2A81C'],
    [new T.BoxGeometry(0.06, 0.22, 0.07), new T.Matrix4(), '#FFE680'],
  ]);
  const coins = new T.InstancedMesh(cg, cm, Math.max(1, cl.length));
  W.boxL = bl.map(([i, b]) => {
    atI(TR, i, b.x, o, K.boxUp);
    return { b, p: o.p.clone(), h: o.h };
  });
  W.coinL = cl.map(([i, c]) => {
    atI(TR, i, c.x, o, K.coinUp);
    return { c, p: o.p.clone(), h: o.h };
  });
  boxes.frustumCulled = coins.frustumCulled = false;
  W.boxes = boxes;
  W.coins = coins;
  root.add(boxes);
  root.add(coins);
}
