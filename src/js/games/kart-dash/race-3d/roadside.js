/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/roadside.js. Do not edit here. */
// Kart Dash in 3D: houses, lamps, snow, ramps, tunnels and arches
// scenery right beside the road: cottages / huts / cabins, rocks, city towers, glowing crystals by theme
function buildScenery(race, X, track, root, theme, room, random) {
  const segs = race.segs,
    segmentCount = race.N,
    spot = tmpAt(),
    id = theme.id || 'sunny',
    night = !!theme.night,
    halfWidth = track.hw,
    LINE = X.LINE || 0,
    spots = [];
  const free = (i, side) => {
    for (let k = -4; k <= 4; k++) {
      const segment = segs[(i + k + segmentCount) % segmentCount];
      if (segment.tun || segment.line || segment.arch || segment.ramp) return false;
    }
    return (
      Math.min((i - LINE + segmentCount) % segmentCount, (LINE - i + segmentCount) % segmentCount) > 16 && room(i) > 4.4
    );
  };
  let side = 1;
  for (let i = 10; i < segmentCount; i += 17) {
    side = -side;
    const curve = segs[i].curve || 0;
    const sd = Math.abs(curve) >= 3 ? -Math.sign(curve) : side;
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
    const mesh = new T.InstancedMesh(wallG, std(0xffffff, { roughness: 0.7 }), L.length),
      mR = new T.InstancedMesh(roofG, std(0xffffff, { roughness: 0.45 }), L.length),
      mD = new T.InstancedMesh(detG, lam(0xffffff, { vertexColors: true, emissive: night ? 0x332200 : 0 }), L.length);
    L.forEach(([i, sd], n) => {
      const x = sd * (2.9 + random() * 0.6);
      atI(track, i, x, spot, 0);
      const sc = halfWidth * (0.7 + random() * 0.25),
        m = M4(spot.p.x, spot.p.y - 0.05, spot.p.z, sc, sc, sc, spot.h + (sd > 0 ? -Math.PI / 2 : Math.PI / 2));
      mesh.setMatrixAt(n, m);
      mR.setMatrixAt(n, m);
      mD.setMatrixAt(n, m);
      mesh.setColorAt(n, C3(walls[n % walls.length]));
      mR.setColorAt(n, C3(roofs[n % roofs.length]));
    });
    for (const m of [mesh, mR, mD]) {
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
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat, L.length);
    const tr = new T.InstancedMesh(
      trimGeo(night),
      lam(0xffffff, { vertexColors: true, emissive: night ? 0x2a2440 : 0 }),
      L.length,
    );
    L.forEach(([i, sd], n) => {
      atI(track, i, sd * (3.2 + random() * 0.8), spot, 0);
      const w = halfWidth * (0.9 + random() * 0.4),
        h = halfWidth * (2.2 + random() * 2.5),
        mm = M4(spot.p.x, spot.p.y - 0.1, spot.p.z, w, h, w, spot.h);
      mesh.setMatrixAt(n, mm);
      tr.setMatrixAt(n, mm);
      mesh.setColorAt(n, C3(TWC[n % TWC.length]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
    tr.instanceMatrix.needsUpdate = true;
    tr.computeBoundingSphere();
    tr.castShadow = true;
    root.add(tr);
  }
  if (/star|volcano|city/.test(id)) {
    const cr = [];
    for (let i = 6; i < segmentCount; i += 9)
      for (const side of [-1, 1])
        if (random() < 0.5 && room(i) > 2.6 && !segs[i].tun) cr.push([i, side * (1.85 + random() * 0.6)]);
    if (cr.length) {
      const col = id === 'volcano' ? 0xff5a2a : id === 'city' ? 0x5fd0ff : 0xb98cff;
      const mesh = new T.InstancedMesh(
        new T.ConeGeometry(0.18, 0.9, 5).translate(0, 0.4, 0),
        std(col, { emissive: col, emissiveIntensity: 0.7, roughness: 0.3 }),
        cr.length,
      );
      cr.forEach(([i, x], n) => {
        atI(track, i, x, spot, 0);
        const sc = 0.7 + random() * 0.8;
        mesh.setMatrixAt(n, M4(spot.p.x, spot.p.y - 0.05, spot.p.z, sc, sc * (0.8 + random()), sc, random() * 6));
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      root.add(mesh);
    }
  }
  if (rocky) {
    const rk = [];
    for (let i = 4; i < segmentCount; i += 7)
      for (const side of [-1, 1]) {
        if (random() > 0.45 || segs[i].tun || room(i) < 2.4) continue;
        rk.push([i, side * (1.7 + random() * Math.min(1.4, room(i) - 2))]);
      }
    const rc = {
      desert: ['#C98A52', '#B5743F', '#DDA36A'],
      volcano: ['#3A2A2E', '#4A3438', '#2E2226'],
      snow: ['#E8EEF6', '#B9C3D2', '#9AA6B8'],
      beach: ['#CDBB95', '#B9A57E', '#E0D2AE'],
    }[id] || ['#8E949E', '#7C838E', '#A3A9B2'];
    if (rk.length) {
      const mesh = new T.InstancedMesh(
        new T.DodecahedronGeometry(0.5, 0),
        std(0xffffff, { roughness: 0.9, flatShading: true }),
        rk.length,
      );
      rk.forEach(([i, x], n) => {
        atI(track, i, x, spot, 0);
        const sc = 0.6 + random() * 1.1;
        mesh.setMatrixAt(
          n,
          M4(
            spot.p.x,
            spot.p.y + sc * 0.12,
            spot.p.z,
            sc * (1 + random() * 0.5),
            sc * (0.6 + random() * 0.5),
            sc,
            random() * 6,
          ),
        );
        mesh.setColorAt(n, C3(rc[n % rc.length]));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.castShadow = true;
      root.add(mesh);
    }
  }
}
/* close trackside on the city (street lamps) and volcano (stone torches) so those roads don't feel empty */
function buildLamps(race, track, root, id, room, random) {
  if (!/city|volcano/.test(id)) return;
  const segs = race.segs,
    segmentCount = race.N,
    spot = tmpAt(),
    list = [];
  for (let i = 3; i < segmentCount; i += 6)
    for (const side of [-1, 1]) {
      const segment = segs[i];
      if (segment.tun || segment.line || segment.arch || segment.ramp || room(i) < 2.1) continue;
      list.push([i, side * 1.62]);
    }
  if (!list.length) return;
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
  const mesh = new T.InstancedMesh(
      poleG,
      std(city ? 0x2b2f45 : 0x4a3a3c, {
        roughness: city ? 0.35 : 0.9,
        metalness: city ? 0.6 : 0,
        flatShading: !city,
      }),
      list.length,
    ),
    mT = new T.InstancedMesh(topG, new T.MeshBasicMaterial({ color: col, toneMapped: false }), list.length),
    mC = new T.InstancedMesh(capG, std(city ? 0x2b2f45 : 0x3a2c2e, { roughness: 0.5 }), list.length);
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
    list.length,
  );
  list.forEach(([i, x], n) => {
    atI(track, i, x, spot, 0);
    const m = M4(spot.p.x, spot.p.y - 0.02, spot.p.z, 1, 1, 1, spot.h);
    mesh.setMatrixAt(n, m);
    mT.setMatrixAt(n, m);
    mC.setMatrixAt(n, m);
    glow.setMatrixAt(n, m);
  });
  for (const m of [mesh, mT, mC, glow]) {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
  }
  mesh.castShadow = true;
  V.lampG = glow;
}
/* the snow track gets soft snow banks along both road edges and snow falling around the camera */
function buildSnow(race, track, root, id, room, random) {
  if (id !== 'snow') return;
  const segs = race.segs,
    segmentCount = race.N,
    spot = tmpAt(),
    list = [];
  for (let i = 0; i < segmentCount; i += 2)
    for (const side of [-1, 1]) {
      const segment = segs[i];
      if (segment.tun || segment.line || segment.arch || segment.ramp || room(i) < 1.9) continue;
      list.push([i, side * (1.5 + random() * 0.35)]);
    }
  if (list.length) {
    const mesh = new T.InstancedMesh(
      new T.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2),
      std(0xffffff, { roughness: 0.85, color: 0xf6f9ff }),
      list.length,
    );
    list.forEach(([i, x], n) => {
      atI(track, i, x, spot, 0);
      mesh.setMatrixAt(
        n,
        M4(
          spot.p.x,
          spot.p.y - 0.06,
          spot.p.z,
          0.45 + random() * 0.4,
          0.16 + random() * 0.18,
          0.9 + random() * 0.7,
          spot.h + (random() - 0.5) * 0.5,
        ),
      );
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
    root.add(mesh);
    W.snowBank = mesh;
  }
  const snowflakes = LOOK.snowflakes,
    pos = new Float32Array(snowflakes * 3),
    sp = new Float32Array(snowflakes);
  for (let k = 0; k < snowflakes; k++) {
    pos[k * 3] = (Math.random() - 0.5) * 36;
    pos[k * 3 + 1] = Math.random() * 16;
    pos[k * 3 + 2] = (Math.random() - 0.5) * 36;
    sp[k] = 0.6 + Math.random() * 0.8;
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(pos, 3));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d'),
    gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.5, 'rgba(255,255,255,.85)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const points = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: 0.2,
      map: texture,
      transparent: true,
      depthWrite: false,
      color: 0xffffff,
      sizeAttenuation: true,
    }),
  );
  points.frustumCulled = false;
  points.userData = { sp, c: null };
  root.add(points);
  W.snowP = points;
}
function updSnow(P, cam, dt, t) {
  const position = P.geometry.attributes.position,
    array = position.array,
    sp = P.userData.sp,
    count = sp.length,
    cx = cam.position.x,
    cy = cam.position.y,
    cz = cam.position.z;
  for (let k = 0; k < count; k++) {
    const j = k * 3;
    array[j + 1] -= sp[k] * dt * 1.6;
    array[j] += Math.sin(t * 0.8 + k) * dt * 0.25;
    if (array[j + 1] < -4) array[j + 1] += 16;
  }
  if (!P.userData.c) P.userData.c = [cx, cz];
  const c0 = P.userData.c;
  const dx = cx - c0[0],
    dz = cz - c0[1];
  for (let k = 0; k < count; k++) {
    const j = k * 3;
    let x = array[j] - dx,
      z = array[j + 2] - dz;
    if (x < -18) x += 36;
    else if (x > 18) x -= 36;
    if (z < -18) z += 36;
    else if (z > 18) z -= 36;
    array[j] = x + dx;
    array[j + 2] = z + dz;
  }
  P.position.set(c0[0], cy - 5, c0[1]);
  position.needsUpdate = true;
}
// a real 3D jump: a blue striped wedge rising over the ramp segments, yellow sides
function rampWedge(track, i0, n, root, topM) {
  const spot = tmpAt(),
    pos = [],
    uv = [],
    idx = [],
    H = 0.42,
    x0 = -0.9,
    x1 = 0.9,
    rampLength = n + 2;
  for (let k = 0; k <= rampLength; k++) {
    const h = (H * k) / rampLength;
    for (const [x, u] of [
      [x0, 0],
      [x1, 1],
    ]) {
      atI(track, (i0 - 1 + k) % track.N, x, spot, 0.05 + h);
      pos.push(spot.p.x, spot.p.y, spot.p.z);
      uv.push(u, k / rampLength);
    }
    if (k) {
      const a = (k - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  const top = new T.Mesh(geometry, topM);
  top.castShadow = true;
  root.add(top);
  const spots = [],
    si = [];
  for (const x of [x0, x1]) {
    const b = spots.length / 3;
    for (let k = 0; k <= rampLength; k++) {
      const h = (H * k) / rampLength;
      atI(track, (i0 - 1 + k) % track.N, x, spot, 0.03);
      spots.push(spot.p.x, spot.p.y, spot.p.z);
      atI(track, (i0 - 1 + k) % track.N, x, spot, 0.05 + h);
      spots.push(spot.p.x, spot.p.y, spot.p.z);
      if (k) {
        const a = b + (k - 1) * 2;
        si.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  {
    const b = spots.length / 3;
    for (const x of [x0, x1]) {
      atI(track, (i0 - 1 + rampLength) % track.N, x, spot, 0.03);
      spots.push(spot.p.x, spot.p.y, spot.p.z);
      atI(track, (i0 - 1 + rampLength) % track.N, x, spot, 0.05 + H);
      spots.push(spot.p.x, spot.p.y, spot.p.z);
    }
    si.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const geometryNow = new T.BufferGeometry();
  geometryNow.setAttribute('position', new T.Float32BufferAttribute(spots, 3));
  geometryNow.setIndex(si);
  geometryNow.computeVertexNormals();
  root.add(new T.Mesh(geometryNow, std(C3('#FFC83D'), { roughness: 0.5, side: T.DoubleSide })));
}
function buildTunnels(race, view, track, root, theme) {
  const segs = race.segs,
    segmentCount = race.N,
    runs = [];
  for (let i = 0; i < segmentCount; i++)
    if (segs[i].tun && !segs[(i - 1 + segmentCount) % segmentCount].tun) {
      let n = 0;
      while (segs[(i + n) % segmentCount].tun && n < segmentCount) n++;
      runs.push([i, n]);
    }
  const wall = C3(colOf('#5E5280')),
    wall2 = C3(colOf('#54497A')),
    lampM = new T.MeshBasicMaterial({ color: 0xffe08a, fog: false }),
    portalC = C3(colOf('#7D6B55')),
    hill = C3(colOf('#3E9A44'));
  for (const [tunnelStart, n] of runs) {
    const prof = 14,
      pos = [],
      col = [],
      idx = [],
      spot = tmpAt();
    for (let k = 0; k <= n; k++) {
      const i = tunnelStart + k;
      for (let j = 0; j <= prof; j++) {
        const a = (Math.PI * j) / prof,
          x = -Math.cos(a) * 1.55,
          up = Math.sin(a) * 4.6;
        atI(track, i % segmentCount, x, spot, up);
        pos.push(spot.p.x, spot.p.y, spot.p.z);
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
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    geometry.setIndex(idx);
    geometry.computeVertexNormals();
    root.add(new T.Mesh(geometry, lam(0xffffff, { vertexColors: true, side: T.DoubleSide })));
    const lg = new T.BoxGeometry(0.5, 0.12, 0.9);
    const mesh = new T.InstancedMesh(lg, lampM, Math.ceil(n / 6) * 2 + 2);
    let c = 0;
    for (let k = 2; k < n; k += 6)
      for (const x of [-0.75, 0.75]) {
        atI(track, (tunnelStart + k) % segmentCount, x, spot, 4.25);
        mesh.setMatrixAt(c++, M4(spot.p.x, spot.p.y, spot.p.z, 1, 1, 1, spot.h));
      }
    mesh.count = c;
    root.add(mesh);
    // glowing light strips along both tunnel walls (dashes rush past) + lit arrows on the outside of tunnel bends

    for (const side of [-1, 1]) {
      const spots = [],
        su = [],
        si = [],
        o2 = tmpAt();
      for (let k = 0; k <= n; k++) {
        for (const [up, v] of [
          [1.15, 0],
          [1.4, 1],
        ]) {
          atI(track, (tunnelStart + k) % segmentCount, side * 1.43, o2, up);
          spots.push(o2.p.x, o2.p.y, o2.p.z);
          su.push(v, k / 3);
        }
        if (k) {
          const a = (k - 1) * 2;
          si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(spots, 3));
      geometry.setAttribute('uv', new T.Float32BufferAttribute(su, 2));
      geometry.setIndex(si);
      root.add(
        new T.Mesh(
          geometry,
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
      material = new T.MeshBasicMaterial({ map: ct, side: T.DoubleSide, fog: false, color: 0xffe9a0 });
    for (let k = 4; k < n - 4; k += 9) {
      const curve = segs[(tunnelStart + k) % segmentCount].curve || 0;
      if (Math.abs(curve) < 2) continue;
      const sd = curve > 0 ? -1 : 1;
      atI(track, (tunnelStart + k) % segmentCount, sd * 1.38, spot, 1.9);
      const mesh = new T.Mesh(new T.PlaneGeometry(1.4, 0.7), material);
      mesh.position.copy(spot.p);
      mesh.rotation.y = spot.h + Math.PI;
      if (sd > 0) mesh.scale.x = -1;
      root.add(mesh);
    }

    // portals: a rounded hillside face with a stone frame at both ends
    for (const [ii, dir] of [
      [tunnelStart, -1],
      [tunnelStart + n, 1],
    ]) {
      atI(track, ii % segmentCount, 0, spot, 0);
      const grp = new T.Group();
      grp.position.copy(spot.p);
      grp.rotation.y = spot.h;
      const halfWidth = track.hw;
      const mesh = new T.Mesh(
        new T.TorusGeometry(halfWidth * 1.62, 0.45, 8, 18, Math.PI),
        std(portalC, { roughness: 0.9 }),
      );
      mesh.position.set(0, 0, 0);
      grp.add(mesh);
      const shp = new T.Shape();
      shp.moveTo(-halfWidth * 2.6, -1);
      shp.lineTo(halfWidth * 2.6, -1);
      shp.lineTo(halfWidth * 2.6, 3.4);
      shp.quadraticCurveTo(0, 7.2, -halfWidth * 2.6, 3.4);
      shp.closePath(); // smaller hill face: the wide one became a green wall on curves
      const hole = new T.Path();
      hole.absarc(0, 0, halfWidth * 1.6, 0, Math.PI, false);
      hole.lineTo(-halfWidth * 1.6, -1);
      hole.lineTo(halfWidth * 1.6, -1);
      shp.holes.push(hole);
      const face = new T.Mesh(new T.ShapeGeometry(shp, 16), lam(hill, { side: T.DoubleSide }));
      face.position.z = dir * 0.05;
      grp.add(face);
      root.add(grp);
      (root.userData.portals = root.userData.portals || []).push({
        face,
        i0: tunnelStart,
        i1: tunnelStart + n,
        N: segmentCount,
      });
    }
  }
}

function buildArches(race, view, track, root, theme) {
  const segs = race.segs,
    segmentCount = race.N,
    spot = tmpAt(),
    halfWidth = track.hw;
  const pillar = nearF(std(C3('#2E6BFF'), { roughness: 0.4 })),
    red = nearF(std(C3('#E23B4A'), { roughness: 0.45 })),
    dark = std(C3('#1C1B3A'), { roughness: 0.5 });
  const banner = (() => {
    const cv = mkCanvas(1024, 160, (ctx, w, h) => {
      ctx.fillStyle = '#1B2A55';
      ctx.fillRect(0, 0, w, h);
      const n = 32,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 2; j++) {
          ctx.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
          ctx.fillRect(i * s, j * 18, s, 18);
          ctx.fillRect(i * s, h - 36 + j * 18, s, 18);
        }
      ctx.font = '900 76px ' + SCREEN.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFD24A';
      ctx.strokeStyle = '#1C1B3A';
      ctx.lineWidth = 10;
      const tn = (theme.n || 'Lavi Grand Prix').toUpperCase();
      ctx.strokeText(tn, w / 2, h / 2 + 2);
      ctx.fillText(tn, w / 2, h / 2 + 2);
    });
    return tex(cv);
  })();
  const bannerM = std(0xffffff, { map: banner, roughness: 0.5, emissive: 0x111122, emissiveIntensity: 0.2 });
  for (let i = 0; i < segmentCount; i++) {
    const segment = segs[i];
    if (!(segment.line || segment.arch)) continue;
    atI(track, i, 0, spot, 0);
    const group = new T.Group();
    group.position.copy(spot.p);
    group.rotation.y = spot.h;
    group.rotation.z = 0;
    const postX = halfWidth * SCREEN.finishW,
      postHeight = segment.line ? 5.2 : 4.4;
    for (const sx of [-1, 1]) {
      const mesh = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, postHeight, 12), segment.line ? pillar : red);
      mesh.position.set(sx * postX, postHeight / 2, 0);
      group.add(mesh);
      const cap = new T.Mesh(new T.SphereGeometry(0.42, 12, 8), segment.line ? std(C3('#FFD24A')) : std(C3('#FFC83D')));
      cap.position.set(sx * postX, postHeight + 0.3, 0);
      group.add(cap);
    }
    if (segment.line) {
      const mesh = new T.Mesh(new T.BoxGeometry(postX * 2, 1.1, 0.3), [dark, dark, dark, dark, bannerM, bannerM]);
      mesh.position.set(0, postHeight - 0.55, 0);
      group.add(mesh);
      // start lights hanging under the banner: red, red, red, then all green on GO
      if (!W.lights) {
        const mesh = new T.Mesh(new T.BoxGeometry(3.2, 1.05, 0.34), dark);
        mesh.position.set(0, postHeight - 1.75, -0.02);
        group.add(mesh);
        W.lights = [];
        for (let k = 0; k < 3; k++) {
          const material = new T.MeshStandardMaterial({ color: 0x3a2a30, emissive: 0x000000, roughness: 0.3 });
          const mesh = new T.Mesh(new T.SphereGeometry(0.34, 16, 12), material);
          mesh.position.set((k - 1) * 1.0, postHeight - 1.75, -0.22);
          mesh.scale.z = 0.5;
          group.add(mesh);
          W.lights.push(material);
        }
      }
    } else {
      const pts = [];
      for (let k = 0; k <= 20; k++) {
        const u = k / 20;
        pts.push(new T.Vector3(lerp(-postX, postX, u), postHeight + Math.sin(u * Math.PI) * 1.2, 0));
      }
      const cur = new T.CatmullRomCurve3(pts);
      group.add(new T.Mesh(new T.TubeGeometry(cur, 24, 0.18, 8), red));
      for (let k = 0; k <= 14; k++) {
        const u = k / 14,
          mesh = new T.Mesh(
            new T.SphereGeometry(0.28, 10, 8),
            std(C3(['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][k % 4]), { roughness: 0.3 }),
          );
        mesh.position.set(lerp(-postX, postX, u), postHeight + Math.sin(u * Math.PI) * 1.2 + 0.1, 0);
        group.add(mesh);
      }
    }
    root.add(group);
  }
}
