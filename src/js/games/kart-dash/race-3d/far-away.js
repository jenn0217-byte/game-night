/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/far-away.js. Do not edit here. */
// Kart Dash in 3D: birds, balloons, hills and mountains
// a living background: a flock of birds circling over the course (day tracks) and a little train running round the outside (sunny, snow, city)
function buildLife(race, X, track, root, theme) {
  const id = theme.id || 'sunny',
    night = !!theme.night;
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9,
    y1 = -1e9,
    y0 = 1e9;
  for (let i = 0; i < track.N; i++) {
    x0 = Math.min(x0, track.px[i]);
    x1 = Math.max(x1, track.px[i]);
    z0 = Math.min(z0, track.pz[i]);
    z1 = Math.max(z1, track.pz[i]);
    y1 = Math.max(y1, track.py[i]);
    y0 = Math.min(y0, track.py[i]);
  }
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    ext = Math.max(x1 - x0, z1 - z0);
  W.life = { cx, cz, ext, y1, y0 };
  if (!night) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [0, 0, 0.1, -0.9, 0.25, -0.2, 0, 0.05, -0.15, 0, 0, 0.1, 0.9, 0.25, -0.2, 0, 0.05, -0.15],
        3,
      ),
    );
    geometry.computeVertexNormals();
    const n = 14,
      mesh = new T.InstancedMesh(
        geometry,
        new T.MeshBasicMaterial({ color: id === 'snow' ? 0x3a3f52 : 0x2a2a38, side: T.DoubleSide }),
        n,
      );
    mesh.frustumCulled = false;
    root.add(mesh);
    W.birds = { m: mesh, n };
  }
  if (/sunny|snow|city/.test(id)) {
    const cars = new T.Group(),
      body = id === 'city' ? 0x3a6ff0 : 0xe8394b,
      roofC = id === 'city' ? 0xdfe8ff : 0x2a2a38,
      win = id === 'city' ? std(0xfff2b0, { emissive: 0xffe08a, emissiveIntensity: 0.8 }) : std(0xffe9a8);
    for (let k = 0; k < 5; k++) {
      const group = new T.Group();
      const mesh = new T.Mesh(
        new T.BoxGeometry(2.4, 1.6, 5.2).translate(0, 1.2, 0),
        std(k === 0 ? body : [0xffd24a, 0x3dd68c, 0x3fa9ff, 0xff8fc4][k % 4], { roughness: 0.4 }),
      );
      group.add(mesh);
      const rf = new T.Mesh(new T.BoxGeometry(2.6, 0.25, 5.4).translate(0, 2.1, 0), std(roofC));
      group.add(rf);
      for (const sx of [-1.21, 1.21]) {
        const mesh = new T.Mesh(new T.PlaneGeometry(4, 0.6), win);
        mesh.position.set(sx, 1.4, 0);
        mesh.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(mesh);
      }
      if (k === 0 && id !== 'city') {
        const mesh = new T.Mesh(new T.CylinderGeometry(0.35, 0.45, 1.2, 10).translate(0, 2.6, 1.6), std(0x2a2a38));
        group.add(mesh);
      }
      for (const sx of [-1, 1])
        for (const sz of [-1.6, 1.6]) {
          const mesh = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.3, 12).rotateZ(Math.PI / 2), std(0x222228));
          mesh.position.set(sx * 1.1, 0.45, sz);
          group.add(mesh);
        }
      group.traverse(options => {
        if (options.isMesh) options.castShadow = true;
      });
      cars.add(group);
    }
    root.add(cars);
    const m = ext * 0.2 + 30;
    W.train = { cars, x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m, y: y0 - 0.2 };
  }
}

/* mountains with rocky ridges, a darker foot and a jagged snow cap instead of one plain 8-sided cone */
function mtnGeo(cols, snow) {
  const geometry = new T.ConeGeometry(1, 1, 18, 7).translate(0, 0.5, 0),
    position = geometry.attributes.position,
    c = [];
  const n2 = (a, y) => Math.sin(a * 5 + y * 3) * 0.5 + Math.sin(a * 11 - y * 7) * 0.3 + Math.sin(a * 3 + 1.7) * 0.4;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i),
      angle = Math.atan2(z, x),
      distance = Math.hypot(x, z);
    if (distance > 1e-4 && y < 0.999) {
      const k = 1 + n2(angle, y) * 0.13 * (1 - y);
      position.setX(i, x * k);
      position.setZ(i, z * k);
      position.setY(i, y + n2(angle * 1.3, y) * 0.025 * (1 - y));
    }
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i),
      angle = Math.atan2(z, x);
    const cap = 0.76 + 0.07 * Math.sin(angle * 6) + 0.06 * Math.sin(angle * 13 + 1);
    const ridge = 0.5 + 0.5 * Math.sin(angle * 9 + y * 4);
    let q;
    if (snow && y > cap) q = C3('#FFFFFF').lerp(C3('#B9C8E4'), ridge * 0.55);
    else {
      q = C3(cols[0]).lerp(C3(cols[1] || cols[0]), ridge);
      q.multiplyScalar(0.5 + 0.5 * y + 0.14 * ridge);
      if (snow && y > cap - 0.07) q.lerp(C3('#EEF3FB'), 0.5);
    }
    c.push(q.r, q.g, q.b);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return geometry;
}

/*
 * city towers get depth: a pastel tint each, a wide cornice + roof ledge, a rooftop box and
 * antenna, and a lit shop band with an awning at street level
 */
const TWC = ['#FFFFFF', '#FFE1EC', '#DDEBFF', '#FFF0CF', '#E2F6EA', '#EFE3FF'];
let TRIMG = {};
function trimGeo(night) {
  const k = night ? 1 : 0;
  if (TRIMG[k]) return TRIMG[k];
  return (TRIMG[k] = mergeGeos([
    [new T.BoxGeometry(1.08, 0.025, 1.08), new T.Matrix4().makeTranslation(0, 1.0, 0), '#D9DCE6'],
    [new T.BoxGeometry(1.03, 0.012, 1.03), new T.Matrix4().makeTranslation(0, 0.62, 0), '#C9CDD8'],
    [new T.BoxGeometry(0.38, 0.06, 0.32), new T.Matrix4().makeTranslation(0.15, 1.04, -0.1), '#8A90A0'],
    [new T.CylinderGeometry(0.08, 0.08, 0.07, 10), new T.Matrix4().makeTranslation(-0.25, 1.045, 0.2), '#B07A55'],
    [new T.CylinderGeometry(0.006, 0.006, 0.16, 5), new T.Matrix4().makeTranslation(-0.3, 1.09, -0.3), '#5A5F6E'],
    [
      new T.BoxGeometry(1.012, 0.07, 1.012),
      new T.Matrix4().makeTranslation(0, 0.035, 0),
      night ? '#FFD98A' : '#3B4256',
    ],
    ...[0.2, 0.4, 0.8].map(y => [
      new T.BoxGeometry(1.035, 0.01, 1.035),
      new T.Matrix4().makeTranslation(0, y, 0),
      '#C8C2F0',
    ]),
    ...[
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].map(([x, z]) => [
      new T.BoxGeometry(0.07, 1, 0.07),
      new T.Matrix4().makeTranslation(x * 0.5, 0.5, z * 0.5),
      '#D7D2F6',
    ]),
    ...[
      [0, 0.512],
      [0, -0.512],
    ].map(([x, z]) => [new T.BoxGeometry(0.035, 0.93, 0.02), new T.Matrix4().makeTranslation(x, 0.535, z), '#B6AEE8']),
    ...[
      [0.512, 0],
      [-0.512, 0],
    ].map(([x, z]) => [new T.BoxGeometry(0.02, 0.93, 0.035), new T.Matrix4().makeTranslation(x, 0.535, z), '#B6AEE8']),
    [new T.BoxGeometry(1.1, 0.012, 1.1), new T.Matrix4().makeTranslation(0, 0.078, 0), '#F2559A'],
  ]));
}
// real 3D layers behind the track: rolling hills close in, mountains / mesas / towers further out, so the backdrop slides past instead of being one flat painting
function buildFar(race, X, track, root, theme) {
  const id = theme.id || 'sunny',
    night = !!theme.night;
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9,
    y0 = 1e9;
  for (let i = 0; i < track.N; i++) {
    x0 = Math.min(x0, track.px[i]);
    x1 = Math.max(x1, track.px[i]);
    z0 = Math.min(z0, track.pz[i]);
    z1 = Math.max(z1, track.pz[i]);
    y0 = Math.min(y0, track.py[i]);
  }
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    hx = (x1 - x0) / 2,
    hz = (z1 - z0) / 2;
  const random = randomFrom(77);
  const gy = W.ymin != null ? W.ymin : y0 - 3;
  const ring = (m, k) => {
    const a = k * TAU + (random() - 0.5) * 0.08,
      c = Math.cos(a),
      sn = Math.sin(a);
    const f =
      Math.min((hx + m) / Math.max(0.01, Math.abs(c)), (hz + m) / Math.max(0.01, Math.abs(sn))) *
      (0.95 + random() * 0.1);
    return [cx + c * f, cz + sn * f];
  };
  const palette = {
    sunny: [['#5DBB4F', '#4AA645', '#78C95E'], ['#8E9DC0', '#7D8DB2'], 1],
    jungle: [['#2F9A47', '#3BAA50', '#25803C'], ['#3E7A55', '#356A4A'], 0],
    snow: [['#F4F7FF', '#E4ECFA', '#FFFFFF'], ['#7D8BB0', '#66749C'], 1],
    beach: [['#F1D597', '#E8C77E', '#F6DFA8'], ['#C9A27A', '#B88F68'], 0],
    desert: [['#E8B26A', '#DFA35A', '#F0C07D'], ['#C9774A', '#B86A40'], 0],
    volcano: [['#4A3A46', '#3D3040', '#57434F'], ['#2E2430', '#3A2C38'], 0],
    city: [null, null, 0],
    star: [null, null, 0],
    ...(window.KartTrackKit ? KartTrackKit.FAR : {}),
  }[id] || [['#5DBB4F', '#4AA645', '#78C95E'], ['#8E9DC0', '#7D8DB2'], 1];
  const vc = (geometry, cols, top, topC) => {
    const position = geometry.attributes.position,
      c = [];
    geometry.computeBoundingBox();
    const h = geometry.boundingBox.max.y;
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i) / h;
      const q = C3(cols[i % cols.length]).lerp(C3(cols[0]), 0.5);
      if (top && y > top) q.copy(C3(topC));
      else q.multiplyScalar(0.82 + 0.25 * y);
      c.push(q.r, q.g, q.b);
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return geometry;
  };
  const mat = lam(0xffffff, { vertexColors: true, flatShading: false });
  if (palette[0]) {
    // near hills / dunes
    const n = 34,
      hg = vc(new T.SphereGeometry(1, 18, 10, 0, TAU, 0, Math.PI / 2), palette[0]),
      mesh = new T.InstancedMesh(hg, mat, n);
    for (let k = 0; k < n; k++) {
      const [x, z] = ring(45 + random() * 50, k / n),
        w = 28 + random() * 40,
        h = 9 + random() * 16;
      mesh.setMatrixAt(k, M4(x, gy - 1, z, w, h, w * (0.7 + random() * 0.5), random() * TAU));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  if (palette[1]) {
    // far mountains (snow caps on sunny / snow), mesas in the desert / beach, cones on the volcano
    const n = 22,
      mesa = /desert|beach/.test(id);
    const g = mesa
      ? vc(new T.CylinderGeometry(0.75, 1, 1, 9).translate(0, 0.5, 0), palette[1])
      : mtnGeo(palette[1], palette[2]);
    const mesh = new T.InstancedMesh(g, !mesa ? lam(0xffffff, { vertexColors: true, flatShading: true }) : mat, n);
    for (let k = 0; k < n; k++) {
      const [x, z] = ring(120 + random() * 70, (k + 0.5) / n),
        w = mesa ? 30 + random() * 30 : 45 + random() * 40,
        h = mesa ? 22 + random() * 26 : 55 + random() * 55;
      mesh.setMatrixAt(k, M4(x, gy - 2, z, w, h, w * (0.8 + random() * 0.4), random() * TAU));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
    if (id === 'volcano') {
      const lm = std(0xff5a1f, { emissive: 0xff4a10, emissiveIntensity: 1.2 });
      for (let k = 0; k < 3; k++) {
        const [x, z] = ring(150, (k * 7 + 2) / 22);
        const mesh = new T.Mesh(new T.CylinderGeometry(6, 9, 3, 10), lm);
        mesh.position.set(x, gy + 60, z);
        root.add(mesh);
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
      mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bm, n);
    const tr = new T.InstancedMesh(
      trimGeo(night),
      lam(0xffffff, { vertexColors: true, emissive: night ? 0x2a2440 : 0 }),
      n,
    );
    for (let k = 0; k < n; k++) {
      const [x, z] = ring(60 + random() * 90, k / n),
        w = 10 + random() * 14,
        h = 25 + random() * 70,
        mm = M4(x, gy - 1, z, w, h, w, random() * TAU);
      mesh.setMatrixAt(k, mm);
      tr.setMatrixAt(k, mm);
      mesh.setColorAt(k, C3(TWC[k % TWC.length]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
    tr.instanceMatrix.needsUpdate = true;
    tr.computeBoundingSphere();
    root.add(tr);
  }
}
