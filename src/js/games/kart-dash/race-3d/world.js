/* per-track world (built once per track) */
let W = null;
function trackKey(G) {
  const th = (window.KartTracks && KartTracks.cur) || { id: 'sunny' };
  return th.id + '|' + G.N + '|' + (G.segs[7] && G.segs[7].sp.length) + '|' + G.segs[G.N >> 1].curve;
}
function disposeWorld() {
  if (!W) return;
  scene.remove(W.root);
  W.root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (m.map && !m.map.__keep) m.map.dispose();
        m.dispose();
      }
    }
  });
  W = null;
}
function buildWorld(G, X) {
  disposeWorld();
  const theme = (window.KartTracks && KartTracks.cur) || { id: 'sunny' },
    TR = centre(G, X),
    root = new T.Group(),
    N = G.N,
    segs = G.segs,
    SEG = X.SEG;
  W = { key: trackKey(G), TR, root, theme, boxes: [], coins: [], dyn: {} };
  const night = !!theme.night;
  // sky + fog
  const fogC = theme.fog || [205, 232, 250];
  const fogCol = new T.Color(fogC[0] / 255, fogC[1] / 255, fogC[2] / 255);
  scene.fog = new T.Fog(fogCol, 60, night ? 260 : 340);
  scene.background = fogCol.clone();
  const sky = theme.sky || ['#2E8BFF', '#7FC8FF', '#D8F1FF'];
  {
    const g = new T.SphereGeometry(1500, 24, 16),
      c = [],
      p = g.attributes.position,
      a = C3(sky[0]),
      b = C3(sky[1]),
      d = C3(sky[2]);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 1500,
        q = new T.Color();
      if (y > 0.25) q.copy(b).lerp(a, Math.min(1, (y - 0.25) / 0.6));
      else q.copy(d).lerp(b, Math.max(0, (y + 0.05) / 0.3));
      c.push(q.r, q.g, q.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false });
    const s = new T.Mesh(g, m);
    s.renderOrder = -20;
    s.frustumCulled = false;
    W.sky = s;
    root.add(s);
  }
  // backdrop panorama (the Blender-rendered strip of this track) on a far ring that follows the camera
  {
    const P = window.KartPictureKit && KartPictureKit.panos && KartPictureKit.panos[theme.id];
    const R = 900,
      H = ((R * Math.PI) / 1600) * 400;
    const g = new T.CylinderGeometry(R, R, H, 64, 1, true);
    const im = new Image();
    const t = new T.Texture(im);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = T.RepeatWrapping;
    t.repeat.set(-2, 1);
    im.onload = () => {
      t.needsUpdate = true;
    };
    if (P) im.src = P;
    else if (X.ART && X.ART.sky) {
      t.image = X.ART.sky;
      t.needsUpdate = true;
    }
    const m = new T.MeshBasicMaterial({
      map: t,
      transparent: true,
      side: T.BackSide,
      fog: false,
      depthWrite: false,
      alphaTest: 0.02,
    });
    const s = new T.Mesh(g, m);
    s.renderOrder = -19;
    s.frustumCulled = false;
    W.pano = s;
    W.panoH = H;
    W.panoD = Math.max(
      70,
      ({ sunny: 0.5, beach: 0.5, city: 0.1, desert: 0.34, jungle: 0.5, snow: 0.5, volcano: 0.42 }[theme.id] || 0) * H +
        20,
    );
    root.add(s);
  }
  // ground far below everything, the track's grass colour
  {
    const ymin = Math.min(...TR.py) - 3;
    const g = new T.PlaneGeometry(6000, 6000);
    g.rotateX(-Math.PI / 2);
    const m = lam(C3(colOf('#4FB847')));
    if (K.grassT) {
      const gt = grassTex().clone();
      gt.wrapS = gt.wrapT = T.RepeatWrapping;
      gt.repeat.set(900, 900);
      gt.needsUpdate = true;
      m.map = gt;
    }
    const s = new T.Mesh(g, m);
    s.position.y = ymin - 0.5;
    W.ground = s;
    root.add(s);
    W.ymin = ymin;
  }
  // grass verges and slopes following the road (lighter / darker bands like a mown lawn), sand on the beach stretch
  const gA = C3(colOf('#4FB847')),
    gB = C3(colOf('#6CD25C')),
    vA = C3(colOf('#46A940')),
    vB = C3(colOf('#5EC352')),
    tA = C3(colOf('#3E3552')),
    sand = C3('#F1D597'),
    sea = C3('#36A3F0'),
    sh = C3(colOf('#E9D49A')),
    sh2 = C3(colOf('#F0DDA8'));
  const isB = i => segs[i % N].beach,
    isT = i => segs[i % N].tun,
    alt = i => Math.floor((i % N) / 3) % 2;
  const ymin = W.ymin;
  for (const side of [-1, 1]) {
    // shoulder
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.2, side * 1.45, {
          step: 1,
          cols: 2,
          up: 0.015,
          col: i => (isT(i) ? tA : alt(i) ? sh : sh2),
        }),
        lam(0xffffff, { vertexColors: true }),
      ),
    );
    // verge (flat) then slope down to the ground, 3 bands
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.45, side * 7, {
          step: 2,
          cols: 3,
          uw: 4,
          vlen: 2.2,
          lim: i =>
            Math.min(
              TR.room[Math.min(i, TR.N)],
              K.foldC ? Math.max(1.75, TR.fold[side > 0 ? 1 : 0][Math.min(i, TR.N)]) : 1e9,
            ),
          up: 0,
          col: (i, u, x) =>
            isB(i) && side < 0 ? sand : isT(i) ? tA : alt(i) ? (u < 0.4 ? vA : gA) : u < 0.4 ? vB : gB,
        }),
        lam(0xffffff, { vertexColors: true, map: grassTex() }),
      ),
    );
    root.add(
      new T.Mesh(
        ribbon(TR, side * 7, side * 26, {
          step: 4,
          cols: 3,
          lim0: !!K.foldC,
          lim: i =>
            Math.min(TR.room[Math.min(i, TR.N)] - 0.4, K.foldC ? TR.fold[side > 0 ? 1 : 0][Math.min(i, TR.N)] : 1e9),
          up: (i, x, u) => -u * u * Math.max(0, TR.py[Math.min(i, N)] - ymin + 1.2),
          uw: 6,
          vlen: 3,
          col: (i, u) => (isB(i) && side < 0 ? (u > 0.3 ? sea : sand) : alt(i) ? gA : gB),
        }),
        lam(0xffffff, K.grassT ? { vertexColors: true, map: grassTex() } : { vertexColors: true }),
      ),
    );
  }
  // the road itself
  const rt = roadTex(theme);
  rt.repeat.set(1, 1);
  const road = new T.Mesh(
    ribbon(TR, -1.03, 1.03, { step: 1, cols: 2, up: 0.03, vlen: 6 * SEG * K.U * 1.0 }),
    std(
      0xffffff,
      Object.assign(
        { map: rt, roughness: theme.id === 'city' ? 0.5 : 0.85 },
        roadGlow(theme)
          ? {
              emissive: 0xffffff,
              emissiveMap: (() => {
                const g = roadGlow(theme);
                g.repeat.copy(rt.repeat);
                return g;
              })(),
              emissiveIntensity: 0.9,
            }
          : {},
      ),
    ),
  );
  W.road = road;
  root.add(road);
  // kerbs: red / white every 2 segments (themed), a little raised
  const ra = C3(colOf('#E8394B')),
    rb = C3(colOf('#FFFFFF'));
  for (const side of [-1, 1])
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.03, side * 1.2, {
          step: 1,
          cols: 2,
          up: (i, x, u) => 0.03 + (side > 0 ? u : 1 - u) * 0.05,
          col: i => (isT(i) ? tA : Math.floor((i % N) / 2) % 2 ? ra : rb),
        }),
        std(0xffffff, { vertexColors: true, roughness: 0.5 }),
      ),
    );
  if (K.walls) {
    const wR = C3(colOf('#E8394B')),
      wW = C3('#FFFFFF'),
      wC = C3(colOf('#D7DCE6')),
      wC2 = C3(colOf('#C6CCD8')),
      cap = C3(colOf('#3F6FD8')),
      wallH = i => {
        const q = segs[i % N];
        return q.tun || Math.min((i - X.LINE + N) % N, (X.LINE - i + N) % N) < 3 ? 0 : 0.55;
      };
    const wcol = i => {
      const q = segs[i % N];
      return Math.abs(q.curve || 0) >= 2 ? (Math.floor(i / 2) % 2 ? wR : wW) : Math.floor(i / 6) % 2 ? wC : wC2;
    };
    for (const side of [-1, 1]) {
      root.add(
        new T.Mesh(
          ribbon(TR, side * 1.5, side * 1.5004, {
            step: 1,
            cols: 2,
            up: (i, x, u) => 0.02 + u * wallH(i),
            col: i => wcol(i),
          }),
          std(0xffffff, { vertexColors: true, roughness: 0.55, side: T.DoubleSide }),
        ),
      );
      root.add(
        new T.Mesh(
          ribbon(TR, side * 1.49, side * 1.55, {
            step: 1,
            cols: 2,
            up: i => (wallH(i) ? wallH(i) + 0.03 : -0.3),
            col: i => (Math.abs(segs[i % N].curve || 0) >= 2 ? wW : cap),
          }),
          std(0xffffff, { vertexColors: true, roughness: 0.45 }),
        ),
      );
    }
  }
  // more jumps: up to 2 extra ramps on long straights (the race itself jumps on them too), and a boost pad on the inside line of the 2 tightest turns
  if (K.jumps && !G.__kvJ) {
    G.__kvJ = 1;
    const has = i => {
      for (let k = -70; k <= 70; k++) {
        const q = segs[(i + k + N) % N];
        if (q.ramp || q.line) return true;
      }
      return false;
    };
    let add = 0;
    for (let i = 30; i < N - 50 && add < 2; i += 5) {
      let ok = true;
      for (let k = -25; k <= 30; k++) {
        const q = segs[(i + k + N) % N];
        if (Math.abs(q.curve || 0) > 0.6 || q.tun || q.pad !== undefined || q.boxes || q.surf) {
          ok = false;
          break;
        }
      }
      if (!ok || has(i)) continue;
      for (let k = 0; k < 3; k++) segs[i + k].ramp = 1;
      add++;
      i += 120;
    }
    const turns = [];
    for (let i = 0; i < N; i++) {
      const c = segs[i].curve || 0;
      if (Math.abs(c) >= 4 && !segs[i].tun) turns.push([Math.abs(c), i]);
    }
    turns.sort((a, b) => b[0] - a[0]);
    const used = [];
    for (const [, i] of turns) {
      if (used.length >= 2 || used.some(j => Math.abs(j - i) < 80)) continue;
      let ok = true;
      for (let k = 0; k < 4; k++) {
        const q = segs[(i + k) % N];
        if (q.pad !== undefined || q.ramp || q.boxes) ok = false;
      }
      if (!ok) continue;
      for (let k = 0; k < 4; k++) segs[(i + k) % N].pad = Math.sign(segs[i].curve) * 0.74;
      used.push(i);
    }
  }
  // road decals: start line, boost pads, ramps, sand / mud / ice
  const decal = (i0, n, x0, x1, mat, up) => {
    const o = tmpAt(),
      pos = [],
      uv = [],
      idx = [];
    for (let k = 0; k <= n; k++) {
      for (const [x, u] of [
        [x0, 0],
        [x1, 1],
      ]) {
        atI(TR, Math.min(N, i0 + k), x, o, up || 0.045);
        pos.push(o.p.x, o.p.y, o.p.z);
        uv.push(u, k / n);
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
    const m = new T.Mesh(g, mat);
    root.add(m);
    return m;
  };
  const LINE = X.LINE;
  if (K.edge2) {
    const am = std(0xffffff, {
      map: arrowTex(),
      transparent: true,
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      depthWrite: false,
    });
    const amL = am.clone();
    const tl = arrowTex().clone();
    tl.repeat.set(-1, 1);
    tl.wrapS = T.RepeatWrapping;
    tl.offset.set(1, 0);
    tl.needsUpdate = true;
    amL.map = tl;
    let last = -99;
    for (let i = 12; i < N - 12; i++) {
      const c0 = segs[i].curve || 0,
        c1 = segs[i + 10] ? segs[i + 10].curve || 0 : 0;
      if (
        Math.abs(c0) >= 2 ||
        Math.abs(c1) < 3 ||
        i - last < 40 ||
        segs[i].tun ||
        segs[i].pad !== undefined ||
        Math.abs(i - LINE) < 8
      )
        continue;
      last = i;
      const sd = Math.sign(c1);
      decal(i, 8, sd > 0 ? -0.75 : 0.05, sd > 0 ? -0.05 : 0.75, sd > 0 ? am : amL, 0.046);
    }
  }
  {
    const m = std(0xffffff, { map: checkTex(), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
    decal(LINE, 3, -1.0, 1.0, m, 0.05);
  }
  const padM = std(0xffffff, {
      map: padTex(),
      emissive: 0xff8a1f,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    rampM = std(0xffffff, {
      map: rampTex(),
      emissive: 0x2f8fff,
      emissiveIntensity: 0.25,
      roughness: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  const SURF = { sand: ['#E0BC76', 0.95], mud: ['#6E4E30', 0.97], ice: ['#C6ECFF', 0.8] };
  for (let i = 0; i < N; i++) {
    const s = segs[i];
    if (s.pad !== undefined && (i === 0 || segs[i - 1].pad === undefined)) {
      let n = 1;
      while (segs[i + n] && segs[i + n].pad !== undefined) n++;
      decal(i, n, s.pad - 0.17, s.pad + 0.17, padM, 0.05);
    }
    if (s.ramp && (i === 0 || !segs[i - 1].ramp)) {
      let n = 1;
      while (segs[i + n] && segs[i + n].ramp) n++;
      if (K.jumps) rampWedge(TR, i, n, root, rampM);
      else decal(i, n, -0.9, 0.9, rampM, 0.05);
    }
    if (s.surf && (i === 0 || segs[i - 1].surf !== s.surf)) {
      let n = 1;
      while (segs[i + n] && segs[i + n].surf === s.surf) n++;
      const q = SURF[s.surf];
      if (q)
        decal(
          i,
          n,
          -0.98,
          0.98,
          std(C3(q[0]), {
            transparent: q[1] < 1,
            opacity: q[1],
            roughness: s.surf === 'ice' ? 0.15 : 0.95,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          }),
          0.04,
        );
    }
  }
  // tunnels: an arch over the road with warm lamps, a portal at each end
  buildTunnels(G, X, TR, root, theme);
  // arches over the road + the start gantry
  buildArches(G, X, TR, root, theme);
  // roadside pieces
  buildProps(G, X, TR, root, theme);
  try {
    if (window.KartTrackKit)
      KartTrackKit.deco(theme.id, {
        T,
        root,
        TR,
        atI,
        M4,
        std,
        lam,
        mergeGeos,
        C3,
        segs,
        N,
        hw: TR.hw,
        LINE: X.LINE || 0,
        o: tmpAt(),
      });
  } catch (e) {
    console.warn('ktrk deco', e);
  }
  try {
    buildEdge(G, X, TR, root, theme);
  } catch (e) {
    console.warn('kv3 edge', e);
  }
  // item boxes + coins (dynamic visibility)
  buildPickups(G, X, TR, root);
  // lights for the theme
  HEMI.color.set(night ? 0x8090ff : 0xeef6ff);
  HEMI.groundColor.set(night ? 0x302040 : 0x8fae6a);
  HEMI.intensity = night ? 0.9 : 1.45;
  SUN.intensity = night ? 0.9 : 2.45;
  SUN.color.set(theme.id === 'beach' || theme.id === 'volcano' ? 0xffc89a : 0xfff0d8);
  SUN.shadow.intensity = night ? 0.55 : 0.8;
  root.traverse(o => {
    if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial)) o.receiveShadow = true;
  });
  scene.add(root);
}

// busier track edges: tyre walls on the outside of tight turns, flags on poles
// flower + grass tufts on the verges, a low rumble strip of bollards in towns. All instanced; off with K.edge = 0
function buildEdge(G, X, TR, root, theme) {
  if (!K.edge) return;
  const segs = G.segs,
    N = G.N,
    o = tmpAt(),
    id = theme.id || 'sunny',
    night = !!theme.night;
  const grassy = /sunny|jungle|beach|volcano/.test(id),
    snowy = id === 'snow',
    sandy = id === 'desert';
  let sd = 99;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const room = i => TR.room[Math.min(i, TR.N)] || 9;
  // tyre walls
  const tyreG = new T.TorusGeometry(0.32, 0.14, 8, 16).rotateX(Math.PI / 2),
    tw = [];
  for (let i = 0; i < N; i += 2) {
    const c = segs[i].curve || 0;
    if (Math.abs(c) < 3 || segs[i].tun) continue;
    const side = c > 0 ? -1 : 1,
      x = side * 1.62;
    if (room(i) < 1.9) continue;
    tw.push([i, x]);
  }
  if (tw.length) {
    const mt = new T.InstancedMesh(tyreG, std(C3('#26262E'), { roughness: 0.7 }), tw.length * 3),
      rim = new T.InstancedMesh(
        new T.TorusGeometry(0.32, 0.05, 6, 16).rotateX(Math.PI / 2),
        std(C3('#FFFFFF'), { roughness: 0.5 }),
        tw.length * 3,
      ),
      rim2 = new T.InstancedMesh(rim.geometry, std(C3(colOf('#E8394B')), { roughness: 0.5 }), tw.length * 3);
    let a = 0,
      b = 0,
      cc = 0;
    tw.forEach(([i, x], n) => {
      atI(TR, i, x, o, 0);
      for (let h = 0; h < 3; h++) {
        mt.setMatrixAt(a++, M4(o.p.x, o.p.y + 0.14 + h * 0.27, o.p.z, 1, 1, 1, 0));
        const m = M4(o.p.x, o.p.y + 0.29 + h * 0.27, o.p.z, 1, 1, 1, 0);
        if ((n + h) % 2) rim.setMatrixAt(b++, m);
        else rim2.setMatrixAt(cc++, m);
      }
    });
    mt.count = a;
    rim.count = b;
    rim2.count = cc;
    for (const m of [mt, rim, rim2]) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
  }
  // flags on poles every ~14 segments, both sides, theme colours
  const fl = [];
  for (let i = 7; i < N; i += 14) {
    if (segs[i].tun) continue;
    for (const side of [-1, 1]) if (room(i) > 2.4) fl.push([i, side * 1.95]);
  }
  if (fl.length) {
    const pole = new T.InstancedMesh(
      new T.CylinderGeometry(0.04, 0.05, 2.6, 6).translate(0, 1.3, 0),
      std(C3('#E8EDF5'), { roughness: 0.4, metalness: 0.3 }),
      fl.length,
    );
    const cols = ['#FF4F8B', '#FFD24A', '#3FA9FF', '#3DD68C', '#A66BFF', '#FF8A3D'];
    const flag = new T.InstancedMesh(
      new T.PlaneGeometry(0.9, 0.55).translate(0.45, 2.3, 0),
      std(0xffffff, { side: T.DoubleSide, roughness: 0.6, emissive: night ? 0x222222 : 0 }),
      fl.length,
    );
    fl.forEach(([i, x], n) => {
      atI(TR, i, x, o, 0);
      pole.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1));
      flag.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1, 1, 1, o.h + Math.PI / 2 + (x > 0 ? Math.PI : 0) + 0.4));
      flag.setColorAt(n, C3(cols[n % cols.length]));
    });
    if (K.life)
      flag.material.onBeforeCompile = sh => {
        sh.uniforms.uT = V.crowdT = V.crowdT || { value: 0 };
        sh.vertexShader =
          'uniform float uT;\n' +
          sh.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nfloat fx = clamp(position.x / .9, 0., 1.);\n#ifdef USE_INSTANCING\nfloat ph = float(gl_InstanceID) * 1.7;\n#else\nfloat ph = 0.;\n#endif\ntransformed.z += sin(uT * 7. - position.x * 7. + ph) * .1 * fx; transformed.y += sin(uT * 5. - position.x * 5. + ph) * .03 * fx;',
          );
      };
    for (const m of [pole, flag]) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
    if (flag.instanceColor) flag.instanceColor.needsUpdate = true;
    W.flags = flag;
    W.flagL = fl;
  }
  // flower + grass tufts on the verges
  if (grassy || snowy || sandy) {
    const tufts = [],
      flw = [];
    for (let i = 0; i < N; i++) {
      if (segs[i].tun || segs[i].beach) continue;
      for (const side of [-1, 1]) {
        const lim = Math.min(room(i), 6);
        if (lim < 1.7) continue;
        const k = grassy ? 3 : 1;
        for (let j = 0; j < k; j++) {
          const x = side * (1.55 + r() * (lim - 1.6));
          if (r() < (grassy ? 0.35 : 0.5)) tufts.push([i, x, 0.7 + r() * 0.7]);
          else if (grassy && r() < 0.5) flw.push([i, x, 0.8 + r() * 0.5]);
        }
      }
    }
    const tg = new T.ConeGeometry(0.09, 0.42, 4).translate(0, 0.2, 0),
      tufG = mergeGeos([
        [tg, new T.Matrix4(), '#ffffff'],
        [tg, new T.Matrix4().makeRotationZ(0.4).setPosition(0.06, 0, 0), '#ffffff'],
        [tg, new T.Matrix4().makeRotationZ(-0.4).setPosition(-0.06, 0, 0.03), '#ffffff'],
        [tg, new T.Matrix4().makeRotationX(0.4).setPosition(0, 0, 0.06), '#ffffff'],
      ]);
    const tc = snowy ? '#EAF4FF' : sandy ? '#B9A26A' : '#5DAE3E';
    if (tufts.length) {
      const m = new T.InstancedMesh(tufG, lam(C3(tc), { vertexColors: true }), tufts.length);
      tufts.forEach(([f, x, sc], n) => {
        atI(TR, Math.min(N, f), x, o, 0);
        m.setMatrixAt(n, M4(o.p.x, o.p.y - 0.02, o.p.z, sc, sc * (0.8 + (n % 5) * 0.1), sc, n * 1.7));
      });
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
    if (flw.length) {
      const pet = new T.SphereGeometry(0.07, 6, 4),
        fG = mergeGeos([
          [new T.CylinderGeometry(0.012, 0.012, 0.3, 4).translate(0, 0.15, 0), new T.Matrix4(), '#3F8E35'],
          ...[0, 1, 2, 3, 4].map(k => [
            pet,
            new T.Matrix4().makeTranslation(Math.cos(k * 1.256) * 0.08, 0.31, Math.sin(k * 1.256) * 0.08),
            '#ffffff',
          ]),
          [new T.SphereGeometry(0.05, 6, 4), new T.Matrix4().makeTranslation(0, 0.32, 0), '#FFD24A'],
        ]);
      const m = new T.InstancedMesh(fG, lam(0xffffff, { vertexColors: true }), flw.length),
        fc = ['#FF7FB0', '#FFFFFF', '#B58CFF', '#FF6B6B', '#FFE066'];
      flw.forEach(([f, x, sc], n) => {
        atI(TR, Math.min(N, f), x, o, 0);
        m.setMatrixAt(n, M4(o.p.x, o.p.y - 0.02, o.p.z, sc, sc, sc, n));
        m.setColorAt(n, C3(fc[n % fc.length]));
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
  }
  try {
    if (K.edge2) buildEdge2(G, X, TR, root, theme, room, r);
  } catch (e) {
    console.warn('kv3 edge2', e);
  }
}
function buildEdge2(G, X, TR, root, theme, room, r) {
  const segs = G.segs,
    N = G.N,
    o = tmpAt(),
    LINE = X.LINE || 0,
    night = !!theme.night,
    hw = TR.hw;
  // crowds: little cheering people (body + raised arms, head) that bounce
  const ppl = [];
  for (let i = 0; i < N; i++) {
    if (segs[i].tun) continue;
    const nearL = Math.min((i - LINE + N) % N, (LINE - i + N) % N) < 22,
      c = segs[i].curve || 0;
    for (const side of [-1, 1]) {
      const lim = room(i);
      if (lim < 3.2) continue;
      let k = 0;
      if (nearL) k = K.crowd2 ? 4 : 3;
      else if (Math.abs(c) >= 3 && (c > 0 ? -1 : 1) === side && i % 2 === 0)
        k = r() < (K.crowd2 ? 0.8 : 0.55) ? (K.crowd2 ? 3 : 2) : 0;
      for (let j = 0; j < k; j++)
        ppl.push([i, side * ((K.crowd2 ? 1.95 : 2.35) + r() * Math.min(K.crowd2 ? 1.0 : 1.4, lim - 2.6))]);
    }
  }
  if (ppl.length) {
    const tops = ['#FF4F8B', '#3FA9FF', '#FFD24A', '#3DD68C', '#A66BFF', '#FF8A3D', '#FFFFFF', '#E8394B'],
      skins = ['#F6D2B8', '#E8B48F', '#C98E63', '#8A5A3C', '#F2C3A0'];
    const bodyG = mergeGeos([
      [new T.CylinderGeometry(0.13, 0.17, 0.5, 8).translate(0, 0.45, 0), new T.Matrix4(), '#ffffff'],
      [
        new T.CylinderGeometry(0.045, 0.045, 0.36, 6).translate(0, 0.18, 0),
        new T.Matrix4().makeRotationZ(0.5).setPosition(0.15, 0.62, 0),
        '#ffffff',
      ],
      [
        new T.CylinderGeometry(0.045, 0.045, 0.36, 6).translate(0, 0.18, 0),
        new T.Matrix4().makeRotationZ(-0.5).setPosition(-0.15, 0.62, 0),
        '#ffffff',
      ],
      [
        new T.CylinderGeometry(0.07, 0.07, 0.24, 6).translate(0, 0.12, 0),
        new T.Matrix4().setPosition(0.07, 0, 0),
        '#3A3F55',
      ],
      [
        new T.CylinderGeometry(0.07, 0.07, 0.24, 6).translate(0, 0.12, 0),
        new T.Matrix4().setPosition(-0.07, 0, 0),
        '#3A3F55',
      ],
    ]);
    const headG = new T.SphereGeometry(0.13, 10, 8).translate(0, 0.86, 0);
    const bob = m => {
      m.onBeforeCompile = sh => {
        sh.uniforms.uT = V.crowdT = V.crowdT || { value: 0 };
        sh.uniforms.uPp = V.crowdP = V.crowdP || { value: new T.Vector3(0, -1e5, 0) };
        sh.vertexShader =
          'uniform float uT;\nuniform vec3 uPp;\n' +
          sh.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat cn = smoothstep(26., 6., distance(instanceMatrix[3].xz, uPp.xz));\ntransformed.y += abs(sin(uT * (5.5 + cn * 3.) + float(gl_InstanceID) * 1.93)) * (.16 + cn * .38);\ntransformed.x += sin(uT * 9. + float(gl_InstanceID)) * .06 * cn;\n#endif',
          );
      };
      return m;
    };
    const bm = bob(lam(0xffffff, { vertexColors: true })),
      hm = bob(lam(0xffffff));
    const B = new T.InstancedMesh(bodyG, bm, ppl.length),
      H = new T.InstancedMesh(headG, hm, ppl.length);
    ppl.forEach(([i, x], n) => {
      atI(TR, i, x, o, 0);
      const cs = K.crowd2 ? 1.3 + r() * 0.2 : 1.15;
      const m = M4(
        o.p.x,
        o.p.y - 0.02,
        o.p.z,
        cs,
        cs,
        cs,
        o.h + (x > 0 ? -Math.PI / 2 : Math.PI / 2) + (r() - 0.5) * 0.6,
      );
      B.setMatrixAt(n, m);
      H.setMatrixAt(n, m);
      B.setColorAt(n, C3(tops[Math.floor(r() * tops.length)]));
      H.setColorAt(n, C3(skins[Math.floor(r() * skins.length)]));
    });
    for (const m of [B, H]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      m.castShadow = true;
      root.add(m);
    }
  }
  // bunting: posts every 6 segments on the straights, coloured triangles hanging between them
  const bp = [],
    bf = [];
  const bc = ['#FF4F8B', '#FFFFFF', '#3FA9FF', '#FFD24A', '#3DD68C'];
  for (let i = 0; i < N - 6; i += 6) {
    let ok = true;
    for (let k = 0; k <= 6; k++) {
      const q = segs[i + k];
      if (!q || q.tun || Math.abs(q.curve || 0) >= 2 || room(i + k) < 2.7) ok = false;
    }
    if (!ok || Math.min((i - LINE + N) % N, (LINE - i + N) % N) < 8) continue;
    for (const side of [-1, 1]) {
      const x = side * 2.25;
      bp.push([i, x], [i + 6, x]);
      for (let k = 0; k < 6; k++) bf.push([i + k, x, 2.05 - Math.sin((Math.PI * (k + 0.5)) / 6) * 0.35, bf.length]);
    }
  }
  if (bf.length) {
    const P = new T.InstancedMesh(
      new T.CylinderGeometry(0.04, 0.05, 2.3, 6).translate(0, 1.15, 0),
      std(C3('#E8EDF5'), { roughness: 0.4 }),
      bp.length,
    );
    bp.forEach(([i, x], n) => {
      atI(TR, Math.min(i, N), x, o, 0);
      P.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1));
    });
    const tri = new T.BufferGeometry();
    tri.setAttribute('position', new T.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.42, 0], 3));
    tri.computeVertexNormals();
    const F = new T.InstancedMesh(
      tri,
      std(0xffffff, { side: T.DoubleSide, roughness: 0.6, emissive: night ? 0x333333 : 0 }),
      bf.length,
    );
    bf.forEach(([i, x, y, k], n) => {
      atI(TR, i, x, o, 0);
      F.setMatrixAt(n, M4(o.p.x, o.p.y + y, o.p.z, 1, 1, 1, o.h + Math.PI / 2));
      F.setColorAt(n, C3(bc[k % bc.length]));
    });
    for (const m of [P, F]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
  }
  // balloon arches over the road at three spots on the lap (pink and white, a little shiny)
  for (const f of [0.22, 0.47, 0.72]) {
    let i = Math.round(N * f);
    let tries = 0;
    while (
      tries++ < 30 &&
      (segs[i].tun || segs[i].line || segs[i].arch || Math.abs(segs[i].curve || 0) >= 3 || Math.abs(i - LINE) < 10)
    )
      i = (i + 3) % N;
    if (tries >= 30) continue;
    atI(TR, i, 0, o, 0);
    const W2 = hw * 1.28,
      pts = [];
    for (let k = 0; k <= 24; k++) {
      const a = (Math.PI * k) / 24;
      pts.push(new T.Vector3(-Math.cos(a) * W2, Math.sin(a) * 4.6, 0));
    }
    const tg = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.5, 10),
      cols = [];
    const pc = C3(colOf('#FF5FA2')),
      wc = C3('#FFFFFF'),
      rs = 11;
    for (let a = 0; a < tg.attributes.position.count; a++) {
      const q = Math.floor(a / rs) % 4 < 2 ? pc : wc;
      cols.push(q.r, q.g, q.b);
    }
    tg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const m = new T.Mesh(tg, std(0xffffff, { vertexColors: true, roughness: 0.3 }));
    m.position.copy(o.p);
    m.rotation.y = o.h;
    m.castShadow = true;
    root.add(m);
  }
  if (K.scen) buildScenery(G, X, TR, root, theme, room, r);
  try {
    buildLamps(G, TR, root, theme.id || 'sunny', room, r);
  } catch (e) {
    console.warn('kv3 lamps', e);
  }
  try {
    buildSnow(G, TR, root, theme.id || 'sunny', room, r);
  } catch (e) {
    console.warn('kv3 snow', e);
  }
  if (K.life)
    try {
      buildLife(G, X, TR, root, theme);
    } catch (e) {
      console.warn('kv3 life', e);
    }
  if (K.far)
    try {
      buildFar(G, X, TR, root, theme);
    } catch (e) {
      console.warn('kv3 far', e);
    }
}
// a living background: a flock of birds circling over the course (day tracks) and a little train running round the outside (sunny, snow, city)
function buildLife(G, X, TR, root, theme) {
  const id = theme.id || 'sunny',
    night = !!theme.night;
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9,
    y1 = -1e9,
    y0 = 1e9;
  for (let i = 0; i < TR.N; i++) {
    x0 = Math.min(x0, TR.px[i]);
    x1 = Math.max(x1, TR.px[i]);
    z0 = Math.min(z0, TR.pz[i]);
    z1 = Math.max(z1, TR.pz[i]);
    y1 = Math.max(y1, TR.py[i]);
    y0 = Math.min(y0, TR.py[i]);
  }
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    ext = Math.max(x1 - x0, z1 - z0);
  W.life = { cx, cz, ext, y1, y0 };
  if (!night) {
    const bg = new T.BufferGeometry();
    bg.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [0, 0, 0.1, -0.9, 0.25, -0.2, 0, 0.05, -0.15, 0, 0, 0.1, 0.9, 0.25, -0.2, 0, 0.05, -0.15],
        3,
      ),
    );
    bg.computeVertexNormals();
    const n = 14,
      m = new T.InstancedMesh(
        bg,
        new T.MeshBasicMaterial({ color: id === 'snow' ? 0x3a3f52 : 0x2a2a38, side: T.DoubleSide }),
        n,
      );
    m.frustumCulled = false;
    root.add(m);
    W.birds = { m, n };
  }
  if (/sunny|snow|city/.test(id)) {
    const cars = new T.Group(),
      body = id === 'city' ? 0x3a6ff0 : 0xe8394b,
      roofC = id === 'city' ? 0xdfe8ff : 0x2a2a38,
      win = id === 'city' ? std(0xfff2b0, { emissive: 0xffe08a, emissiveIntensity: 0.8 }) : std(0xffe9a8);
    for (let k = 0; k < 5; k++) {
      const g = new T.Group();
      const b = new T.Mesh(
        new T.BoxGeometry(2.4, 1.6, 5.2).translate(0, 1.2, 0),
        std(k === 0 ? body : [0xffd24a, 0x3dd68c, 0x3fa9ff, 0xff8fc4][k % 4], { roughness: 0.4 }),
      );
      g.add(b);
      const rf = new T.Mesh(new T.BoxGeometry(2.6, 0.25, 5.4).translate(0, 2.1, 0), std(roofC));
      g.add(rf);
      for (const sx of [-1.21, 1.21]) {
        const w = new T.Mesh(new T.PlaneGeometry(4, 0.6), win);
        w.position.set(sx, 1.4, 0);
        w.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        g.add(w);
      }
      if (k === 0 && id !== 'city') {
        const ch = new T.Mesh(new T.CylinderGeometry(0.35, 0.45, 1.2, 10).translate(0, 2.6, 1.6), std(0x2a2a38));
        g.add(ch);
      }
      for (const sx of [-1, 1])
        for (const sz of [-1.6, 1.6]) {
          const wh = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.3, 12).rotateZ(Math.PI / 2), std(0x222228));
          wh.position.set(sx * 1.1, 0.45, sz);
          g.add(wh);
        }
      g.traverse(o => {
        if (o.isMesh) o.castShadow = true;
      });
      cars.add(g);
    }
    root.add(cars);
    const m = ext * 0.2 + 30;
    W.train = { cars, x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m, y: y0 - 0.2 };
  }
}

/* mountains with rocky ridges, a darker foot and a jagged snow cap instead of one plain 8-sided cone */
function mtnGeo(cols, snow) {
  const g = new T.ConeGeometry(1, 1, 18, 7).translate(0, 0.5, 0),
    p = g.attributes.position,
    c = [];
  const n2 = (a, y) => Math.sin(a * 5 + y * 3) * 0.5 + Math.sin(a * 11 - y * 7) * 0.3 + Math.sin(a * 3 + 1.7) * 0.4;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = Math.atan2(z, x),
      rr = Math.hypot(x, z);
    if (rr > 1e-4 && y < 0.999) {
      const k = 1 + n2(a, y) * 0.13 * (1 - y);
      p.setX(i, x * k);
      p.setZ(i, z * k);
      p.setY(i, y + n2(a * 1.3, y) * 0.025 * (1 - y));
    }
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = Math.atan2(z, x);
    const cap = 0.76 + 0.07 * Math.sin(a * 6) + 0.06 * Math.sin(a * 13 + 1);
    const ridge = 0.5 + 0.5 * Math.sin(a * 9 + y * 4);
    let q;
    if (snow && y > cap) q = C3('#FFFFFF').lerp(C3('#B9C8E4'), ridge * 0.55);
    else {
      q = C3(cols[0]).lerp(C3(cols[1] || cols[0]), ridge);
      q.multiplyScalar(0.5 + 0.5 * y + 0.14 * ridge);
      if (snow && y > cap - 0.07) q.lerp(C3('#EEF3FB'), 0.5);
    }
    c.push(q.r, q.g, q.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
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
