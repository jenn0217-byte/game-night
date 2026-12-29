/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/road-edge.js. Do not edit here. */
// Kart Dash in 3D: flowers, stones and barriers along the road
// busier track edges: tyre walls on the outside of tight turns, flags on poles
// flower + grass tufts on the verges, a low rumble strip of bollards in towns. All instanced
function buildEdge(G, X, TR, root, theme) {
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
    buildEdge2(G, X, TR, root, theme, room, r);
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
      if (nearL) k = 4;
      else if (Math.abs(c) >= 3 && (c > 0 ? -1 : 1) === side && i % 2 === 0) k = r() < 0.8 ? 3 : 0;
      for (let j = 0; j < k; j++) ppl.push([i, side * (1.95 + r() * Math.min(1.0, lim - 2.6))]);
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
      const cs = 1.3 + r() * 0.2;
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
    const W2 = hw * SCREEN.bannerW,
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
    nearF(m.material);
    m.position.copy(o.p);
    m.rotation.y = o.h;
    m.castShadow = true;
    root.add(m);
  }
  buildScenery(G, X, TR, root, theme, room, r);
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
  try {
    buildLife(G, X, TR, root, theme);
  } catch (e) {
    console.warn('kv3 life', e);
  }
  try {
    buildFar(G, X, TR, root, theme);
  } catch (e) {
    console.warn('kv3 far', e);
  }
}
