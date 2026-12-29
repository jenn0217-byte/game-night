/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/props-and-boxes.js. Do not edit here. */
// Kart Dash in 3D: trees and stands from the track's own list, item boxes and coins
function buildProps(G, X, track, root, theme) {
  const segs = G.segs,
    segmentCount = G.N,
    spot = tmpAt(),
    groups = {},
    bills = {},
    special = {},
    halfWidth = track.hw;
  for (let i = 0; i < segmentCount; i++)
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
  const vc = nearF(lam(0xffffff, { vertexColors: true })),
    vcs = nearF(std(0xffffff, { vertexColors: true, roughness: 0.55 }));
  const glowK = /^(crys|starp|vent|lamp|lrock)/;
  for (const k in groups) {
    const P = proto(k, theme),
      group = groups[k],
      mesh = new T.InstancedMesh(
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
        group.length,
      );
    group.forEach(([i, sp], n) => {
      atI(track, i, sp.x * 1.0, spot, 0);
      const s = sp.w * halfWidth * 1.0;
      const yaw = (((i * 2654435761) % 1000) / 1000) * TAU;
      mesh.setMatrixAt(
        n,
        M4(
          spot.p.x,
          spot.p.y - 0.05,
          spot.p.z,
          s,
          s,
          s,
          /^(lamp)$/.test(k) ? spot.h + (sp.x > 0 ? Math.PI / 2 : -Math.PI / 2) : yaw,
        ),
      );
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
    if (!/^(lamp|cone|chev|flag|bal)/.test(k)) {
      if (!P.g.boundingBox) P.g.computeBoundingBox();
      const bounds = P.g.boundingBox,
        fw = Math.max(bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z) * 1.25;
      if (fw > 0.05) {
        const mesh = new T.InstancedMesh(
          new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
          new T.MeshBasicMaterial({
            map: blobTex(),
            transparent: true,
            depthWrite: false,
            opacity: 0.8,
            polygonOffset: true,
            polygonOffsetFactor: -2,
          }),
          group.length,
        );
        group.forEach(([i, sp], n) => {
          atI(track, i, sp.x, spot, 0);
          const s2 = sp.w * halfWidth * fw;
          mesh.setMatrixAt(n, M4(spot.p.x, spot.p.y + 0.03, spot.p.z, s2, 1, s2, 0));
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
        mesh.renderOrder = 1;
        root.add(mesh);
      }
    } // soft shadow under each prop
  }
  // pictures we have no model for: upright cards facing the drivers
  for (const k in bills) {
    const img = X.SPR && X.SPR[k];
    if (!img || !img.width) continue;
    const t = tex(img);
    const bill = bills[k],
      ar = img.height / img.width;
    const mesh = new T.InstancedMesh(
      new T.PlaneGeometry(1, ar).translate(0, ar / 2, 0),
      new T.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: T.DoubleSide }),
      bill.length,
    );
    bill.forEach(([i, sp], n) => {
      atI(track, i, sp.x, spot, 0);
      const s = sp.w * halfWidth;
      mesh.setMatrixAt(n, M4(spot.p.x, spot.p.y, spot.p.z, s, s, s, spot.h + Math.PI));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
  // fences: barrier panels that follow the road
  if (special.fence) {
    const fence = special.fence,
      pan = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const mesh = new T.InstancedMesh(pan, std(C3(colOf('#2E6BFF')), { roughness: 0.45 }), fence.length),
      mB = new T.InstancedMesh(pan, std(C3('#FFFFFF'), { roughness: 0.45 }), fence.length),
      post = new T.InstancedMesh(
        new T.CylinderGeometry(0.04, 0.04, 0.95, 6).translate(0, 0.47, 0),
        std(C3('#8A93A8')),
        fence.length,
      );
    let bend = 0,
      shift = 0;
    fence.forEach(([i, sp], n) => {
      atI(track, i, sp.x * 1.02, spot, 0);
      const len = 2 * X.SEG * LOOK.unit * 1.02;
      const m = M4(spot.p.x, spot.p.y, spot.p.z, len, 0.62, 0.14, spot.h + Math.PI / 2, 0, 0);
      if ((i >> 1) % 2) mesh.setMatrixAt(bend++, m);
      else mB.setMatrixAt(shift++, m);
      post.setMatrixAt(n, M4(spot.p.x, spot.p.y, spot.p.z, 1));
    });
    mesh.count = bend;
    mB.count = shift;
    for (const m of [mesh, mB, post]) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
  }
  if (special.chev) {
    const L = special.chev,
      ct = chevTex();
    const board = new T.PlaneGeometry(1.6, 0.8).translate(0, SCREEN.turnSignY, 0);
    const mR0 = new T.MeshStandardMaterial({
      map: ct,
      roughness: 0.5,
      side: T.DoubleSide,
      emissive: 0x332200,
      emissiveIntensity: 0.3,
    });
    const mR = nearF(mR0.clone());
    const ctL = ct.clone();
    ctL.repeat.set(-1, 1);
    ctL.wrapS = T.RepeatWrapping;
    ctL.offset.set(1, 0);
    ctL.needsUpdate = true;
    const mL = nearF(mR0.clone());
    mL.map = ctL;
    const R = L.filter(q => q[1].k === 'chevR'),
      Lf = L.filter(q => q[1].k !== 'chevR');
    for (const [arr, mat] of [
      [R, mR],
      [Lf, mL],
    ]) {
      if (!arr.length) continue;
      const mesh = new T.InstancedMesh(board, mat, arr.length),
        ps = new T.InstancedMesh(
          new T.BoxGeometry(0.08, SCREEN.turnPostH, 0.08).translate(0, SCREEN.turnPostH / 2, 0),
          nearF(std(C3('#4A3322'))),
          arr.length * 2,
        );
      let c = 0;
      arr.forEach(([i, sp], n) => {
        atI(track, i, SCREEN.turnSignX(sp.x, track.room[Math.min(i, track.N)] || 9), spot, 0);
        mesh.setMatrixAt(n, M4(spot.p.x, spot.p.y, spot.p.z, 1, 1, 1, spot.h + Math.PI));
        for (const dx of [-0.6, 0.6])
          ps.setMatrixAt(c++, M4(spot.p.x + spot.R.x * dx, spot.p.y, spot.p.z + spot.R.z * dx, 1));
      });
      for (const q of [mesh, ps]) {
        q.instanceMatrix.needsUpdate = true;
        q.computeBoundingSphere();
        root.add(q);
      }
    }
  }
  for (const k of ['bb1', 'bb2'])
    if (special[k]) {
      const img = X.SPR && X.SPR[k];
      const mat = nearF(
        img
          ? new T.MeshStandardMaterial({
              map: tex(img),
              transparent: true,
              alphaTest: 0.3,
              side: T.DoubleSide,
              roughness: 0.6,
            })
          : std(C3('#1B2A55')),
      );
      for (const [i, sp] of special[k]) {
        atI(track, i, sp.x, spot, 0);
        const s = sp.w * halfWidth * 1.1,
          ar = img ? img.height / img.width : 0.6;
        const mesh = new T.Mesh(new T.PlaneGeometry(s, s * ar).translate(0, (s * ar) / 2, 0), mat);
        mesh.position.copy(spot.p);
        mesh.rotation.y = spot.h + Math.PI + (sp.x > 0 ? -0.45 : 0.45);
        root.add(mesh);
      }
    }
  if (special.stand) {
    const ct = crowdTex();
    for (const [i, sp] of special.stand) {
      atI(track, i, sp.x * 1.05, spot, 0);
      const group = new T.Group();
      group.position.copy(spot.p);
      group.rotation.y = spot.h + (sp.x > 0 ? -Math.PI / 2 : Math.PI / 2);
      const w = sp.w * halfWidth * 0.9;
      for (let r = 0; r < 4; r++) {
        const mesh = new T.Mesh(new T.BoxGeometry(w, 0.5, 0.9), std(C3('#2A3550')));
        mesh.position.set(0, 0.25 + r * 0.5, r * 0.9);
        group.add(mesh);
      }
      const crowd = new T.Mesh(new T.PlaneGeometry(w, 2.2), std(0xffffff, { map: ct, roughness: 0.8 }));
      crowd.position.set(0, 1.6, 1.0);
      crowd.rotation.x = -0.55;
      group.add(crowd);
      const roof = new T.Mesh(new T.BoxGeometry(w * 1.04, 0.12, 4.0), std(C3('#E23B4A')));
      roof.position.set(0, 3.6, 1.6);
      roof.rotation.x = -0.08;
      group.add(roof);
      for (const sx of [-1, 1]) {
        const mesh = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 3.6, 6), std(C3('#DDE3EE')));
        mesh.position.set((sx * w) / 2, 1.8, 3.4);
        group.add(mesh);
      }
      root.add(group);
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
        mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat, L.length);
      L.forEach(([i, sp], n) => {
        atI(track, i, sp.x, spot, 0);
        const s = sp.w * halfWidth * 0.8,
          hh = s * [1.6, 1.3, 2.0][sd] * 1.6;
        mesh.setMatrixAt(
          n,
          M4(
            spot.p.x + spot.R.x * Math.sign(sp.x) * s * 0.5,
            spot.p.y - 0.2,
            spot.p.z + spot.R.z * Math.sign(sp.x) * s * 0.5,
            s,
            hh,
            s,
            spot.h,
          ),
        );
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      root.add(mesh);
    }
}

function buildPickups(race, view, track, root) {
  const segs = race.segs,
    segmentCount = race.N,
    spot = tmpAt();
  const bl = [],
    cl = [];
  for (let i = 0; i < segmentCount; i++) {
    const segment = segs[i];
    if (segment.boxes) for (const box of segment.boxes) bl.push([i, box]);
    if (segment.coins) for (const coin of segment.coins) cl.push([i, coin]);
  }
  let material = new T.MeshStandardMaterial({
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

  const rt = boxShellTex();
  material = new T.MeshPhysicalMaterial({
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
  material.userData.kfToy = 1;

  W.boxM = material;
  const boxes = new T.InstancedMesh(
    new T.BoxGeometry(0.85 * LOOK.boxSize, 0.85 * LOOK.boxSize, 0.85 * LOOK.boxSize),
    material,
    Math.max(1, bl.length),
  );

  const qm = new T.MeshBasicMaterial({ map: boxQTex(), transparent: true, alphaTest: 0.2, side: T.DoubleSide });
  const inner = new T.InstancedMesh(
    new T.BoxGeometry(0.4 * LOOK.boxSize, 0.4 * LOOK.boxSize, 0.4 * LOOK.boxSize),
    qm,
    Math.max(1, bl.length),
  );
  inner.frustumCulled = false;
  W.boxQ = inner;
  root.add(inner);
  boxes.renderOrder = 3;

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
    atI(track, i, b.x, spot, LOOK.boxUp);
    return { b, p: spot.p.clone(), h: spot.h };
  });
  W.coinL = cl.map(([i, c]) => {
    atI(track, i, c.x, spot, LOOK.coinUp);
    return { c, p: spot.p.clone(), h: spot.h };
  });
  boxes.frustumCulled = coins.frustumCulled = false;
  W.boxes = boxes;
  W.coins = coins;
  root.add(boxes);
  root.add(coins);
}
