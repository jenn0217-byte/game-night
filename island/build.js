/*
 * Lavi Island building together: things you place outside (paths, fences, garden furniture),
 * wood + stone to find, shared projects built over days (treehouse with a room, rope bridge +
 * lookout, slide, gazebo, lighthouse, greenhouse), picnics and the island stars. outModel is pure
 * (the shop pictures use it too); initBuild(E) hooks into the running game.
 */
import { rbox, canopy } from './soft.js';

/* outdoor things: procedural, cute, base at y 0, front faces +z */
// where you sit on them (local x, z, turn, kind) and what blocks walking (local circles x, z, r)
export const OUTSEAT = {
  umbrella: [0, 2.1, 4.2].map(a => [Math.cos(a) * 0.67, Math.sin(a) * 0.67, -a - Math.PI / 2, 'chair']),
  obench: [
    [-0.3, 0.12, 0, 'bench'],
    [0.3, 0.12, 0, 'bench'],
  ],
  ptable: [
    [-0.35, 0.62, Math.PI, 'bench'],
    [0.35, 0.62, Math.PI, 'bench'],
    [-0.35, -0.62, 0, 'bench'],
    [0.35, -0.62, 0, 'bench'],
  ],
  swing: [
    [-0.25, 0.05, 0, 'swing'],
    [0.25, 0.05, 0, 'swing'],
  ],
  hammock: [[-0.62, 0, 0, 'hammock']],
};
export const OUTFP = {
  obench: [
    [-0.45, -0.05, 0.3],
    [0.45, -0.05, 0.3],
  ],
  glight: [[0, 0, 0.18]],
  fbed: [
    [-0.35, 0, 0.35],
    [0.35, 0, 0.35],
  ],
  ptable: [
    [-0.5, 0, 0.45],
    [0.5, 0, 0.45],
  ],
  planter: [[0, 0, 0.38]],
  swing: [
    [-0.85, 0, 0.2],
    [0.85, 0, 0.2],
  ],
  arch: [
    [-0.75, 0, 0.15],
    [0.75, 0, 0.15],
  ],
  birdbath: [[0, 0, 0.3]],
  hammock: [
    [-1.15, 0, 0.15],
    [1.15, 0, 0.15],
  ],
  lantern: [
    [-1.2, 0, 0.12],
    [1.2, 0, 0.12],
  ],
  opond: [[0, 0, 0.95]],
  umbrella: [[0, 0, 0.55]],
  statue: [[0, 0, 0.55]],
  fwhite: 'fence',
  fwoodo: 'fence',
  hedge: 'hedge',
};
export const OUTGRID = id => (/^(p|f)|hedge/.test(id) && id !== 'fbed' ? 0.5 : 0.25); // paths and fences snap to half steps so they join up
export function outModel(T, id, col) {
  const g = new T.Group();
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o || {}));
  const add = (geo, m, x, y, z, rx, ry, rz) => {
    const k = new T.Mesh(geo, m);
    k.position.set(x || 0, y || 0, z || 0);
    k.rotation.set(rx || 0, ry || 0, rz || 0);
    k.castShadow = true;
    k.receiveShadow = true;
    g.add(k);
    return k;
  };
  const B = (w, h, d, r, m, x, y, z, rx, ry, rz) => add(rbox(T, w, h, d, r, 3), m, x, y, z, rx, ry, rz);
  const C = (rt, rb, h, m, x, y, z, seg) => add(new T.CylinderGeometry(rt, rb, h, seg || 14), m, x, y + h / 2, z);
  const S = (r, m, x, y, z, sx, sy, sz) => {
    const k = add(new T.SphereGeometry(r, 16, 12), m, x, y, z);
    k.scale.set(sx || 1, sy || 1, sz || 1);
    return k;
  };
  const c = col ? new T.Color(col) : null,
    tint = def => M(c || def);
  const wood = tint(0xc8915c),
    woodD = M(new T.Color(col || 0xc8915c).multiplyScalar(0.8)),
    white = M(0xfffaf2),
    leaf = M(0x6cbf5a),
    leafD = M(0x4fa64a),
    stoneM = M(0xc9c3b8, { roughness: 0.95 }),
    metal = M(0x5a4a5e, { roughness: 0.45, metalness: 0.3 });
  const rope = (par, T0, m, a, b) => {
    const A = new T0.Vector3(...a),
      Bv = new T0.Vector3(...b),
      L = A.distanceTo(Bv);
    const k = new T0.Mesh(new T0.CylinderGeometry(0.01, 0.01, L, 5), m);
    k.position.copy(A).add(Bv).multiplyScalar(0.5);
    k.quaternion.setFromUnitVectors(new T0.Vector3(0, 1, 0), Bv.clone().sub(A).normalize());
    par.add(k);
    return k;
  };
  const FL = [0xe7478f, 0xffd447, 0xffffff, 0xb98be0, 0xff8a5c, 0x7cc3ee];
  const flower = (x, y, z, k, s) => {
    s = s || 1;
    const pm = M(FL[k % FL.length]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283;
      S(0.035 * s, pm, x + Math.cos(a) * 0.035 * s, y, z + Math.sin(a) * 0.035 * s, 1, 0.45, 1);
    }
    S(0.025 * s, M(0xffd447), x, y + 0.012 * s, z, 1, 0.6, 1);
  };
  if (id === 'pstone' || id === 'pflower') {
    const m = tint(0xd6cfc4);
    const pts = [
      [-0.24, -0.22, 0.2],
      [0.22, -0.2, 0.17],
      [-0.2, 0.22, 0.17],
      [0.24, 0.24, 0.19],
      [0, 0, 0.12],
    ];
    pts.forEach(([x, z, r], i) => {
      const k = add(new T.CylinderGeometry(r, r * 1.05, 0.06, 12), m, x, 0.03, z);
      k.scale.z = 0.8 + (i % 2) * 0.25;
      k.rotation.y = i;
    });
    if (id === 'pflower')
      for (let i = 0; i < 6; i++)
        flower([-0.42, 0.42, 0.05, -0.05, 0.42, -0.42][i], 0.06, [0.02, -0.02, 0.42, -0.42, -0.4, 0.4][i], i, 1.1);
  }
  if (id === 'pwood') {
    for (let i = 0; i < 3; i++)
      B(0.96, 0.05, 0.28, 0.02, i % 2 ? woodD : wood, (i - 1) * 0.015, 0.03, (i - 1) * 0.32, 0, (i - 1) * 0.03, 0);
  }
  if (id === 'pbrick') {
    const a = tint(0xd9805b),
      b = M(new T.Color(col || 0xd9805b).lerp(new T.Color(0xffffff), 0.18));
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 3; k++) {
        const off = r % 2 ? 0.16 : 0;
        const x = -0.33 + k * 0.33 + off;
        if (x > 0.45) continue;
        B(0.3, 0.05, 0.22, 0.02, (r + k) % 2 ? a : b, x, 0.025, -0.36 + r * 0.24);
      }
  }
  if (id === 'fwhite') {
    const m = tint(0xfffaf2);
    for (const x of [-0.48, 0.48]) B(0.09, 0.62, 0.09, 0.02, m, x, 0.31, 0);
    for (const y of [0.16, 0.42]) B(1.0, 0.06, 0.04, 0.015, m, 0, y, 0.045);
    for (let i = 0; i < 4; i++) {
      const x = -0.3 + i * 0.2;
      B(0.08, 0.48, 0.03, 0.015, m, x, 0.26, 0.075);
      const tp = add(new T.ConeGeometry(0.057, 0.09, 4), m, x, 0.54, 0.075);
      tp.rotation.y = Math.PI / 4;
      tp.scale.z = 0.4;
    }
  }
  if (id === 'fwoodo') {
    const m = tint(0xb07a4a);
    for (const x of [-0.48, 0.48]) {
      C(0.06, 0.07, 0.62, m, x, 0, 0, 10);
      S(0.06, m, x, 0.62, 0, 1, 0.5, 1);
    }
    for (const y of [0.22, 0.46]) add(new T.CylinderGeometry(0.04, 0.04, 1.0, 10), woodD, 0, y, 0, 0, 0, Math.PI / 2);
  }
  if (id === 'hedge') {
    const m = tint(0x5fb551),
      m2 = M(new T.Color(col || 0x5fb551).lerp(new T.Color(0xffffff), 0.15));
    B(1.0, 0.5, 0.44, 0.16, m, 0, 0.27, 0);
    for (let i = 0; i < 5; i++) S(0.16, i % 2 ? m2 : m, -0.4 + i * 0.2, 0.52, ((i % 2) - 0.5) * 0.1, 1, 0.7, 1);
    for (let i = 0; i < 3; i++) flower(-0.3 + i * 0.3, 0.58, 0.2, i + 1, 0.8);
  }
  if (id === 'obench') {
    const m = tint(0xc8915c);
    for (let i = 0; i < 3; i++) B(1.3, 0.05, 0.12, 0.02, m, 0, 0.44, -0.12 + i * 0.13);
    for (let i = 0; i < 2; i++) B(1.3, 0.1, 0.05, 0.02, m, 0, 0.66 + i * 0.14, -0.22, -0.15);
    for (const x of [-0.55, 0.55]) {
      B(0.06, 0.44, 0.06, 0.015, metal, x, 0.22, 0.12);
      B(0.06, 0.8, 0.06, 0.015, metal, x, 0.4, -0.2);
      B(0.06, 0.05, 0.42, 0.015, metal, x, 0.62, -0.02);
      add(new T.TorusGeometry(0.08, 0.016, 6, 14), metal, x, 0.28, -0.04, 0, Math.PI / 2);
    }
    B(0.34, 0.2, 0.1, 0.05, M(0xffd6e8), 0.32, 0.55, -0.13, -0.2);
  }
  if (id === 'glight') {
    C(0.1, 0.14, 0.08, metal, 0, 0, 0);
    C(0.03, 0.03, 1.0, metal, 0, 0.08, 0, 8);
    const gl = S(0.15, M(0xfff4d0, { emissive: 0xffd88a, emissiveIntensity: 1.1, roughness: 0.3 }), 0, 1.17, 0);
    gl.userData.glow = 1;
    const cap = add(new T.ConeGeometry(0.17, 0.1, 12), metal, 0, 1.33, 0);
    void cap;
    S(0.03, metal, 0, 1.4, 0);
  }
  if (id === 'fbed') {
    const fm = M(c || 0xe7478f);
    B(1.3, 0.26, 0.6, 0.05, M(0xc8915c), 0, 0.13, 0);
    B(1.22, 0.06, 0.52, 0.03, M(0x6b4a33, { roughness: 1 }), 0, 0.26, 0);
    for (let i = 0; i < 12; i++) {
      const x = -0.52 + (i % 6) * 0.21,
        z = i < 6 ? -0.12 : 0.12;
      C(0.008, 0.008, 0.12, leafD, x, 0.28, z, 4);
      S(0.05, leaf, x + 0.03, 0.32, z, 1, 0.5, 1);
      const pm = i % 3 === 2 ? M(0xffffff) : fm;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * 6.283;
        S(0.032, pm, x + Math.cos(a) * 0.035, 0.41, z + Math.sin(a) * 0.035, 1, 0.5, 1);
      }
      S(0.022, M(0xffd447), x, 0.42, z);
    }
  }
  if (id === 'blanket') {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const x2 = cv.getContext('2d');
    x2.fillStyle = '#fffaf2';
    x2.fillRect(0, 0, 128, 128);
    x2.fillStyle = '#' + new T.Color(c || 0xe7478f).getHexString();
    x2.globalAlpha = 0.55;
    for (let i = 0; i < 8; i++) {
      x2.fillRect(i * 16, 0, 8, 128);
      x2.fillRect(0, i * 16, 128, 8);
    }
    x2.globalAlpha = 1;
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    const bl = add(rbox(T, 1.7, 0.03, 1.3, 0.012, 2), M(0xffffff, { map: tx, roughness: 1 }), 0, 0.015, 0);
    bl.castShadow = false;
    for (const x of [-0.48, 0.48]) {
      const cu = add(
        new T.CylinderGeometry(0.22, 0.24, 0.12, 18),
        M(new T.Color(c || 0xe7478f).lerp(new T.Color(0xffffff), 0.3), { roughness: 1 }),
        x,
        0.09,
        0.28,
      );
      cu.scale.z = 0.85;
    }
    // basket with a lid
    const bk = M(0xd2a064, { roughness: 1 });
    B(0.36, 0.22, 0.26, 0.05, bk, -0.05, 0.14, -0.32);
    B(0.38, 0.04, 0.28, 0.02, M(0xe0b278), -0.05, 0.27, -0.32, 0, 0, 0.12);
    add(new T.TorusGeometry(0.14, 0.02, 6, 16, Math.PI), bk, -0.05, 0.27, -0.32);
  }
  if (id === 'ptable') {
    const m = tint(0xc8915c);
    for (let i = 0; i < 4; i++) B(1.5, 0.05, 0.17, 0.02, m, 0, 0.72, -0.27 + i * 0.18);
    for (const z of [-0.62, 0.62]) B(1.5, 0.05, 0.3, 0.02, m, 0, 0.42, z);
    for (const x of [-0.6, 0.6]) {
      for (const s of [-1, 1]) B(0.07, 0.85, 0.07, 0.015, woodD, x, 0.4, s * 0.3, s * 0.55);
      B(0.07, 0.05, 1.5, 0.015, woodD, x, 0.3, 0);
    }
    B(1.3, 0.02, 0.56, 0.01, M(0xfffaf2), 0, 0.755, 0);
  }
  if (id === 'planter') {
    const m = tint(0xc8915c);
    B(0.7, 0.4, 0.7, 0.06, m, 0, 0.2, 0);
    for (let i = 0; i < 4; i++) B(0.72, 0.04, 0.02, 0.01, woodD, 0, 0.08 + i * 0.1, 0.355);
    B(0.62, 0.05, 0.62, 0.03, M(0x6b4a33), 0, 0.4, 0);
    for (let i = 0; i < 6; i++)
      S(0.18, i % 2 ? leafD : leaf, Math.cos(i) * 0.14, 0.55 + (i % 3) * 0.1, Math.sin(i) * 0.14, 1, 0.9, 1);
  }
  if (id === 'swing') {
    const fr = M(0xfffaf2);
    for (const s of [-1, 1]) {
      for (const z of [-0.35, 0.35]) {
        const p = add(rbox(T, 0.08, 1.95, 0.08, 0.02, 2), fr, s * 0.9, 0.95, z * 0.55, z > 0 ? -0.33 : 0.33);
        void p;
      }
    }
    B(2.0, 0.08, 0.1, 0.03, fr, 0, 1.85, 0);
    add(new T.ConeGeometry(0.1, 0.12, 4), fr, 0, 1.95, 0);
    const seat = new T.Group();
    seat.position.y = 1.82;
    g.add(seat);
    seat.userData.swing = 1;
    const fab = M(c || 0xf08bb4, { roughness: 0.95 });
    const sb = (w, h, d, r, m, x, y, z, rx) => {
      const k = new T.Mesh(rbox(T, w, h, d, r, 3), m);
      k.position.set(x, y, z);
      k.rotation.x = rx || 0;
      k.castShadow = true;
      seat.add(k);
    };
    for (const x of [-0.6, 0.6]) {
      const r = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.42, 5), M(0xe9dcc8));
      r.position.set(x, -0.71, 0);
      seat.add(r);
    }
    sb(1.3, 0.08, 0.46, 0.03, fr, 0, -1.42, 0);
    sb(1.25, 0.1, 0.4, 0.05, fab, 0, -1.35, 0);
    sb(1.3, 0.4, 0.06, 0.03, fr, 0, -1.2, -0.22, -0.12);
    sb(0.32, 0.26, 0.1, 0.06, M(0xfff4e8), -0.35, -1.2, -0.16, -0.2);
  }
  if (id === 'arch') {
    const m = tint(0xfffaf2);
    for (const x of [-0.75, 0.75]) B(0.08, 1.5, 0.08, 0.02, m, x, 0.75, 0);
    const a = add(new T.TorusGeometry(0.75, 0.045, 8, 28, Math.PI), m, 0, 1.5, 0);
    void a;
    for (let i = 0; i < 26; i++) {
      const t = (i / 25) * Math.PI,
        r = 0.75;
      const x = Math.cos(t) * r,
        y = 1.5 + Math.sin(t) * r;
      S(0.1, i % 3 ? leaf : leafD, x, y, ((i % 2) - 0.5) * 0.08, 1, 1, 0.8);
      if (i % 2 === 0) flower(x, y + 0.03, 0.09, i / 2, 1.3);
    }
    for (const x of [-0.75, 0.75])
      for (let k = 0; k < 6; k++) {
        S(0.08, leaf, x + ((k % 2) - 0.5) * 0.08, 0.2 + k * 0.22, 0.03);
        if (k % 2) flower(x, 0.2 + k * 0.22, 0.1, k, 1.2);
      }
  }
  if (id === 'birdbath') {
    C(0.24, 0.28, 0.1, stoneM, 0, 0, 0);
    C(0.08, 0.12, 0.55, stoneM, 0, 0.1, 0);
    const bowl = add(new T.SphereGeometry(0.34, 20, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), stoneM, 0, 0.82, 0);
    void bowl;
    const w = add(new T.CircleGeometry(0.3, 20), M(0x7fd3e8, { roughness: 0.1 }), 0, 0.8, 0, -Math.PI / 2);
    w.castShadow = false;
    const bird = new T.Group();
    bird.position.set(0.22, 0.84, 0.05);
    g.add(bird);
    const bm = M(0x7cc3ee);
    const bb = new T.Mesh(new T.SphereGeometry(0.07, 12, 10), bm);
    bb.scale.set(1.3, 1, 1);
    bird.add(bb);
    const hd = new T.Mesh(new T.SphereGeometry(0.05, 12, 10), bm);
    hd.position.set(0.07, 0.07, 0);
    bird.add(hd);
    const bk = new T.Mesh(new T.ConeGeometry(0.018, 0.05, 6), M(0xffa62e));
    bk.rotation.z = -Math.PI / 2;
    bk.position.set(0.13, 0.07, 0);
    bird.add(bk);
    for (const z of [-0.03, 0.03]) {
      const e = new T.Mesh(new T.SphereGeometry(0.01, 6, 5), M(0x1a1226));
      e.position.set(0.1, 0.085, z);
      bird.add(e);
    }
    bird.userData.bird = 1;
  }
  if (id === 'hammock') {
    for (const x of [-1.15, 1.15]) {
      C(0.07, 0.08, 1.35, wood, x, 0, 0, 10);
      S(0.075, wood, x, 1.35, 0, 1, 0.5, 1);
    }
    const fab = M(c || 0x7cc3ee, { roughness: 0.95, side: T.DoubleSide });
    const geo = new T.PlaneGeometry(1.7, 0.7, 16, 4);
    const p = geo.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      p.setXYZ(i, x, 0.55 - 0.32 * (1 - (x / 0.85) ** 2) + Math.abs(y) * 0.25 * (1 - (x / 0.85) ** 2), y);
    }
    geo.computeVertexNormals();
    const h = add(geo, fab, 0, 0, 0);
    void h;
    for (const s of [-1, 1])
      for (const z of [-0.3, 0.3]) rope(g, T, M(0xe9dcc8), [s * 1.12, 1.22, 0], [s * 0.86, 0.56, z]);
    B(0.4, 0.14, 0.26, 0.06, M(0xfff4e8), -0.5, 0.38, 0, 0, 0, -0.25);
  }
  if (id === 'lantern') {
    for (const x of [-1.2, 1.2]) {
      C(0.05, 0.06, 2.0, wood, x, 0, 0, 8);
      S(0.06, wood, x, 2.0, 0, 1, 0.6, 1);
    }
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push(new T.Vector3(-1.2 + 2.4 * t, 1.95 - Math.sin(t * Math.PI) * 0.32, 0));
    }
    const crv = new T.CatmullRomCurve3(pts);
    g.add(new T.Mesh(new T.TubeGeometry(crv, 30, 0.01, 4), M(0x4a3a3a)));
    const cols = [0xffe08a, 0xffb3d1, 0xbfe6ff, 0xfff4c2, 0xc8f0b0];
    for (let i = 0; i < 9; i++) {
      const p0 = crv.getPoint((i + 0.5) / 9);
      const b = S(
        0.06,
        M(cols[i % 5], { emissive: cols[i % 5], emissiveIntensity: 0.9, roughness: 0.3 }),
        p0.x,
        p0.y - 0.09,
        0,
        1,
        1.25,
        1,
      );
      b.userData.glow = 1;
      b.castShadow = false;
    }
  }
  if (id === 'opond') {
    const w = add(
      new T.CircleGeometry(0.85, 28),
      M(0x5ec4dc, { roughness: 0.08, metalness: 0.1 }),
      0,
      0.03,
      0,
      -Math.PI / 2,
    );
    w.castShadow = false;
    w.userData.water = 1;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283;
      const k = S(
        0.15 + (i % 3) * 0.03,
        i % 4 ? stoneM : M(0xb0aa9e),
        Math.cos(a) * 0.92,
        0.05,
        Math.sin(a) * 0.92,
        1.2,
        0.55,
        1,
      );
      k.rotation.y = a;
    }
    for (const [x, z] of [
      [-0.3, 0.2],
      [0.25, -0.25],
      [0.1, 0.4],
    ]) {
      const lp = add(new T.CircleGeometry(0.13, 12, 0.3, 5.7), M(0x6cbf5a), x, 0.045, z, -Math.PI / 2);
      lp.castShadow = false;
    }
    flower(0.1, 0.07, 0.4, 0, 1.2);
    for (let i = 0; i < 4; i++) {
      C(0.01, 0.01, 0.45 + i * 0.06, leafD, -0.7 + i * 0.06, 0, -0.5 + (i % 2) * 0.08, 4);
      S(0.03, M(0x8a5a3a), -0.7 + i * 0.06, 0.5 + i * 0.06, -0.5 + (i % 2) * 0.08, 1, 2.2, 1);
    }
  }
  if (id === 'umbrella') {
    const tm = M(0xfffaf2);
    C(0.32, 0.32, 0.04, tm, 0, 0.62, 0, 20);
    C(0.03, 0.05, 0.62, tm, 0, 0, 0, 8);
    C(0.022, 0.022, 2.0, metal, 0, 0, 0, 6);
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 32;
    const x2 = cv.getContext('2d');
    for (let i = 0; i < 8; i++) {
      x2.fillStyle = i % 2 ? '#fffaf2' : '#' + new T.Color(c || 0xe7478f).getHexString();
      x2.fillRect(i * 32, 0, 32, 32);
    }
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    const can = add(canopy(T, 1.15, 0.45, 8), M(0xffffff, { map: tx, side: T.DoubleSide, roughness: 0.9 }), 0, 1.62, 0);
    void can;
    for (const a of [0, 2.1, 4.2]) {
      const ch = new T.Group();
      ch.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62);
      ch.rotation.y = -a - Math.PI / 2;
      g.add(ch);
      const cm = M(0xfffaf2);
      const sb = (w, h, d, x, y, z, rx) => {
        const k = new T.Mesh(rbox(T, w, h, d, 0.02, 2), cm);
        k.position.set(x, y, z);
        k.rotation.x = rx || 0;
        k.castShadow = true;
        ch.add(k);
      };
      sb(0.36, 0.04, 0.34, 0, 0.42, 0);
      sb(0.36, 0.34, 0.04, 0, 0.6, -0.16, -0.15);
      for (const lx of [-0.15, 0.15]) for (const lz of [-0.14, 0.14]) sb(0.03, 0.42, 0.03, lx, 0.21, lz);
      const cu = new T.Mesh(rbox(T, 0.32, 0.05, 0.3, 0.02, 2), M(c || 0xe7478f, { roughness: 1 }));
      cu.position.y = 0.46;
      ch.add(cu);
    }
  }
  if (id === 'statue') {
    C(0.48, 0.52, 0.14, stoneM, 0, 0, 0, 20);
    C(0.4, 0.44, 0.55, M(0xd8d2c6, { roughness: 0.95 }), 0, 0.14, 0, 20);
    const w = add(new T.CircleGeometry(0.36, 20), M(0x7fd3e8, { roughness: 0.08 }), 0, 0.7, 0, -Math.PI / 2);
    w.castShadow = false;
    w.userData.water = 1;
    C(0.38, 0.4, 0.04, stoneM, 0, 0.66, 0, 20);
    const pm = M(0xe9e3d8, { roughness: 0.9 }),
      pad = M(0xf5a3c0, { roughness: 0.7 });
    const paw = new T.Group();
    paw.position.set(0, 1.0, 0);
    g.add(paw);
    const pp = new T.Mesh(new T.SphereGeometry(0.2, 18, 14), pm);
    pp.scale.set(1, 0.85, 0.55);
    paw.add(pp);
    const pd = new T.Mesh(new T.SphereGeometry(0.1, 14, 10), pad);
    pd.scale.set(1.15, 0.9, 0.4);
    pd.position.set(0, -0.04, 0.1);
    paw.add(pd);
    for (let i = 0; i < 4; i++) {
      const a = -0.95 + i * 0.63;
      const t0 = new T.Mesh(new T.SphereGeometry(0.075, 12, 10), pm);
      t0.position.set(Math.sin(a) * 0.2, 0.1 + Math.cos(a) * 0.12, 0.02);
      paw.add(t0);
      const tp = new T.Mesh(new T.SphereGeometry(0.04, 10, 8), pad);
      tp.scale.z = 0.5;
      tp.position.set(Math.sin(a) * 0.21, 0.1 + Math.cos(a) * 0.13, 0.075);
      paw.add(tp);
    }
    C(0.03, 0.03, 0.3, stoneM, 0, 0.7, 0, 6);
    void 0;
  }
  return g;
}

/* the building game */
export const DECKY = 2.35; // treehouse floor height: a bit over two of you tall
export const TROOM = { x: 80, w: 4.4, d: 3.6 }; // the treehouse room, inside the house group (local x 80 = far from the house)
export function initBuild(E) {
  const { T, sc, R, Wd, hAt, P, st, send, say, sfx, anim, hint, openPanel, lavi, TV, el, fx, inkify, cvt } = E;
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o || {}));
  const now = () => performance.now();
  const api = {};
  const OSOL = [];
  let projSol = [];
  // project sites (checked free in tests): treehouse west of the river, its lookout tree to the north-west, gazebo in the meadow, lighthouse on the east beach, greenhouse by the garden
  const TH = [-18.6, 9.4],
    LK = [-24.0, 4.4],
    GZ = [15.8, 14.0],
    LH = [27.0, 2.6],
    GH = [9.4, 12.6];
  const HU = [129, 10],
    JB = [105, 8.5],
    STP = [128.4, -7.4],
    LO = [123.4, -10],
    WM = [12.5, -10]; // Sunset Isle hut, juice bar, hill steps, hilltop lookout; windmill at home
  const SITES = {
    treehouse: TH,
    bridge: LK,
    slide: [TH[0] + 3.4, TH[1] + 1.2],
    gazebo: GZ,
    lighthouse: LH,
    greenhouse: GH,
    hut: HU,
    juice: JB,
    steps: STP,
    lookout: LO,
    windmill: WM,
  };
  const SIGN = {
    treehouse: [TH[0] + 1.6, TH[1] + 3.2],
    bridge: [LK[0] + 1.5, LK[1] + 1.8],
    slide: [TH[0] + 3.8, TH[1] + 2.9],
    gazebo: [GZ[0] - 1.2, GZ[1] - 2.6],
    lighthouse: [LH[0] - 2.2, LH[1] + 1.2],
    greenhouse: [GH[0] - 2.0, GH[1] - 1.8],
    hut: [HU[0] - 2.4, HU[1] - 1.6],
    juice: [JB[0] + 2.4, JB[1] - 1.5],
    steps: [131.8, -5.5],
    lookout: [125.2, -6.6],
    windmill: [WM[0] - 1.9, WM[1] + 2.0],
  };
  api.SITES = SITES;
  api.SIGN = SIGN;
  const RES = [];
  api.reserve = L => {
    for (const c of L) RES.push(c);
  }; // story places stay free
  const yAt = (x, z) => hAt(x, z);
  const B = (par, w, h, d, r, m, x, y, z, rx, ry, rz) => {
    const k = new T.Mesh(rbox(T, w, h, d, r, 3), m);
    k.position.set(x, y, z);
    k.rotation.set(rx || 0, ry || 0, rz || 0);
    k.castShadow = k.receiveShadow = true;
    par.add(k);
    return k;
  };
  const Cy = (par, rt, rb, h, m, x, y, z, seg) => {
    const k = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 16), m);
    k.position.set(x, y + h / 2, z);
    k.castShadow = k.receiveShadow = true;
    par.add(k);
    return k;
  };
  const Sp = (par, r, m, x, y, z, sx, sy, sz) => {
    const k = new T.Mesh(new T.SphereGeometry(r, 18, 14), m);
    k.position.set(x, y, z);
    k.scale.set(sx || 1, sy || 1, sz || 1);
    k.castShadow = true;
    k.receiveShadow = true;
    par.add(k);
    return k;
  };
  const ropeM = M(0xe9dcc8),
    plankM = M(0xc8915c),
    plankD = M(0xa8784a),
    barkM = M(0x8a5a3a, { roughness: 1 }),
    leafA = M(0x6cbf5a),
    leafB = M(0x58ad50),
    leafC = M(0x83cf68),
    whiteM = M(0xfffaf2),
    roofM = M(0xe7478f, { roughness: 0.7 }),
    stoneM = M(0xd6cfc4, { roughness: 0.95 }),
    glassM = new T.MeshStandardMaterial({
      color: 0xcfefff,
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
  const rope = (par, a, b, r) => {
    const A = new T.Vector3(...a),
      Bv = new T.Vector3(...b),
      L = A.distanceTo(Bv);
    const k = new T.Mesh(new T.CylinderGeometry(r || 0.018, r || 0.018, L, 6), ropeM);
    k.position.copy(A).add(Bv).multiplyScalar(0.5);
    k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), Bv.clone().sub(A).normalize());
    k.castShadow = true;
    par.add(k);
    return k;
  };
  function oak(par, x, z, h, r) {
    // a big soft oak, base at ground
    const g = new T.Group();
    g.position.set(x, yAt(x, z), z);
    par.add(g);
    Cy(g, r * 0.75, r, h, barkM, 0, 0, 0, 14);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26;
      const rt = new T.Mesh(new T.ConeGeometry(r * 0.5, r * 2.2, 8), barkM);
      rt.position.set(Math.cos(a) * r * 0.9, r * 0.5, Math.sin(a) * r * 0.9);
      rt.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      rt.castShadow = true;
      g.add(rt);
    }
    for (const [a, l] of [
      [0.6, 1.3],
      [2.5, 1.1],
      [4.3, 1.2],
    ]) {
      const b = new T.Mesh(new T.CylinderGeometry(r * 0.22, r * 0.35, l, 8), barkM);
      b.position.set(Math.cos(a) * l * 0.4, h - 0.2, Math.sin(a) * l * 0.4);
      b.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      g.add(b);
    }
    const cn = new T.Group();
    cn.position.y = h;
    g.add(cn);
    cn.userData.canopy = 1;
    const L = [leafA, leafB, leafC];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 6.283 + (i % 3) * 0.3,
        rr = i === 0 ? 0 : 1.5 + (i % 2) * 0.5;
      Sp(
        cn,
        i === 0 ? 1.7 : 1.15 + (i % 3) * 0.2,
        L[i % 3],
        Math.cos(a) * rr,
        0.6 + (i % 4) * 0.35 + (i === 0 ? 0.9 : 0),
        Math.sin(a) * rr,
      );
    }
    inkify(g, 0.012);
    return g;
  }
  function sign(par, x, z, txt, sub) {
    const g = new T.Group();
    g.position.set(x, yAt(x, z), z);
    par.add(g);
    Cy(g, 0.05, 0.05, 0.9, plankD, 0, 0, 0, 8);
    const t = cvt(320, 180, (c, w, h) => {
      c.fillStyle = '#fff4dc';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#c8915c';
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = '#4a3560';
      c.textAlign = 'center';
      c.font = '600 46px Fredoka, sans-serif';
      c.fillText(txt, w / 2, 76);
      c.font = '500 30px Fredoka, sans-serif';
      c.fillStyle = '#8e63d2';
      c.fillText(sub || '', w / 2, 128);
    });
    const bd = new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.05), [
      plankM,
      plankM,
      plankM,
      plankM,
      new T.MeshStandardMaterial({ map: t }),
      plankM,
    ]);
    bd.position.y = 0.85;
    bd.castShadow = true;
    g.add(bd);
    g.userData.board = bd;
    inkify(g, 0.01);
    return g;
  }
  function signTex(g, txt, sub) {
    const bd = g.userData.board;
    const t = cvt(320, 180, (c, w, h) => {
      c.fillStyle = '#fff4dc';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#c8915c';
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = '#4a3560';
      c.textAlign = 'center';
      c.font = '600 44px Fredoka, sans-serif';
      c.fillText(txt, w / 2, 76);
      c.font = '500 30px Fredoka, sans-serif';
      c.fillStyle = '#8e63d2';
      c.fillText(sub || '', w / 2, 128);
    });
    bd.material[4].map = t;
    bd.material[4].needsUpdate = true;
  }

  /* placed outdoor things */
  const outM = new Map();
  let outSeats = [],
    glowMats = [],
    swings = [],
    birds = [];
  const rot = (o, lx, lz) => {
    const a = -(o.a != null ? (o.a * Math.PI) / 4 : ((o.r || 0) * Math.PI) / 2),
      ca = Math.cos(a),
      sa = Math.sin(a);
    return [o.x + lx * ca + lz * sa, o.z - lx * sa + lz * ca, a];
  };
  function blockFor(o) {
    const fp = OUTFP[o.it];
    if (!fp) return [];
    if (fp === 'fence') return [-0.5, -0.25, 0, 0.25, 0.5].map(x => [...rot(o, x, 0).slice(0, 2), 0.13]);
    if (fp === 'hedge') return [-0.35, 0, 0.35].map(x => [...rot(o, x, 0).slice(0, 2), 0.25]);
    return fp.map(([x, z, r]) => [...rot(o, x, z).slice(0, 2), r]);
  }
  function seatsFor(o) {
    const L = OUTSEAT[o.it];
    if (!L) return [];
    return L.map(([lx, lz, ry, k]) => {
      const [x, z, a] = rot(o, lx, lz);
      return { x, z, ry: ry + a, k, u: o.u, it: o.it };
    });
  }
  const outMesh = (it, col) => {
    const g = outModel(T, it, col);
    inkify(g, 0.01);
    return g;
  };
  api.outMesh = outMesh;
  function syncOut(S) {
    const L = S.out || [],
      want = new Map(L.map(o => [o.u, o]));
    for (const [u, m] of outM)
      if (!want.has(u)) {
        sc.remove(m.g);
        outM.delete(u);
      }
    for (const o of L) {
      let m = outM.get(o.u);
      if (!m || m.it !== o.it || m.col !== o.col) {
        if (m) sc.remove(m.g);
        m = { g: outMesh(o.it, o.col), it: o.it, col: o.col };
        outM.set(o.u, m);
        sc.add(m.g);
      }
      if (!(pd && pd.u === o.u)) {
        m.g.position.set(o.x, yAt(o.x, o.z), o.z);
        m.g.rotation.y = -(o.a != null ? (o.a * Math.PI) / 4 : ((o.r || 0) * Math.PI) / 2);
      }
    }
    rebuild(S);
  }
  function rebuild(S) {
    OSOL.length = 0;
    outSeats = [];
    glowMats = [];
    swings = [];
    birds = [];
    for (const o of (S || st()).out || []) {
      if (pd && pd.u === o.u) continue;
      for (const b of blockFor(o)) OSOL.push(b);
      outSeats.push(...seatsFor(o));
    }
    for (const [u, m] of outM)
      m.g.traverse(k => {
        if (k.userData.glow && k.material) {
          if (!k.userData.own) {
            k.material = k.material.clone();
            k.userData.own = 1;
          }
          k.material.userData.lu = u;
          glowMats.push(k.material);
        }
        if (k.userData.swing) swings.push({ k, u });
        if (k.userData.bird) birds.push(k);
      });
    for (const b of projSol) OSOL.push(b);
  }
  api.blocks = (x, z, r) => {
    for (const [cx, cz, cr] of OSOL) if ((x - cx) ** 2 + (z - cz) ** 2 < (cr + r) ** 2) return true;
    return false;
  };

  /* placing outside (like decorating inside, with a ring on the grass) */
  let pd = null; // {pl, u, it, col, x, z, r, g, ring, fresh}
  const ringM = () => {
    const m = new T.Mesh(
      new T.RingGeometry(0.62, 0.72, 40),
      new T.MeshBasicMaterial({ color: 0xe7478f, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 5;
    sc.add(m);
    return m;
  };
  function siteHit(x, z, rad) {
    for (const [k, c] of Object.entries(SITES)) {
      const r0 = k === 'treehouse' ? 4.2 : k === 'bridge' ? 2.4 : k === 'slide' ? 2.2 : k === 'lighthouse' ? 2.4 : 2.6;
      if (Math.hypot(x - c[0], z - c[1]) < r0 + rad) return true;
    }
    for (const c of Object.values(SIGN)) if (Math.hypot(x - c[0], z - c[1]) < 0.7 + rad) return true;
    for (const c of RES) if (Math.hypot(x - c[0], z - c[1]) < c[2] + rad) return true;
    return false;
  }
  function canPut(x, z, it, r) {
    const F = R.byId(R.FURN, it);
    const path = /^@o:p/.test(F[2]);
    const o = { x, z, a: r, it };
    const pts = path ? [[x, z, 0.35]] : blockFor(o).length ? blockFor(o) : [[x, z, 0.5]];
    const h0 = yAt(x, z);
    for (const [px, pz, pr] of pts) {
      if (yAt(px, pz) < -0.05 || Wd.isl(px, pz) > 0.93 || Math.abs(yAt(px, pz) - h0) > 0.3) return false;
      if (E.onWalk(px, pz) != null) return false;
      if (E.hitWorld(px, pz, pr * 0.8, !path)) return false;
      if (siteHit(px, pz, pr * 0.5)) return false;
      if (Math.abs(px - Wd.GARDEN[0]) < 4.5 && Math.abs(pz - Wd.GARDEN[1]) < 3.3)
        return false; /* not on the flower plots */
      for (const [u, m] of outM) {
        if (pd && u === pd.u) continue;
        const q = (st().out || []).find(v => v.u === u);
        if (!q) continue;
        const qp = /^@o:p/.test((R.byId(R.FURN, q.it) || [0, 0, ''])[2]);
        if (path !== qp) {
          if (path) continue;
          if (qp) continue;
        }
        if (path && qp) {
          if (Math.abs(q.x - px) < 0.95 && Math.abs(q.z - pz) < 0.95) return false;
          continue;
        }
        for (const b of blockFor(q)) if ((b[0] - px) ** 2 + (b[1] - pz) ** 2 < (b[2] + pr * 0.8) ** 2) return false;
      }
    }
    return true;
  }
  api.placing = () => pd;
  api.canPut = canPut;
  api.why = (x, z) => ({
    h: yAt(x, z),
    isl: Wd.isl(x, z),
    walk: E.onWalk(x, z),
    hit: E.hitWorld(x, z, 0.28),
    site: siteHit(x, z, 0.17),
  });
  api.startPlace = (pl, u) => {
    const S = st();
    const it = (S.out || []).find(x => x.u === u) || S.store.find(x => x.u === u);
    if (!it) return false;
    const F = R.byId(R.FURN, it.it);
    if (!F || F[7] !== 'out') return false;
    if (pl.inside || pl.deck) {
      say('Go outside onto the grass to place it', 2200, '#e7478f');
      E.unpanel(pl.id);
      return 'no';
    }
    if (pd) api.endPlace();
    const fresh = !(S.out || []).includes(it);
    const fx0 = Math.sin(pl.ry),
      fz0 = Math.cos(pl.ry);
    pd = {
      pl,
      u,
      it: it.it,
      col: it.col,
      x: fresh ? pl.x + fx0 * 1.8 : it.x,
      z: fresh ? pl.z + fz0 * 1.8 : it.z,
      r: it.a != null ? it.a : (it.r || 0) * 2,
      ring: ringM(),
      fresh,
      ok: true,
    };
    pd.g = fresh ? outMesh(it.it, it.col) : outM.get(u) && outM.get(u).g;
    if (fresh) sc.add(pd.g);
    rebuild(S);
    pl.busy = { k: 'deco', out: 1 };
    pl.panel = 'moving';
    hint(pl, '<i>A</i> Put it here · <i>B</i> Turn');
    return true;
  };
  api.placeMove = (dx, dz, dt) => {
    if (!pd) return;
    const pl = pd.pl;
    if (Math.hypot(dx, dz) > 0.3) pd.dir = [dx, dz];
    let x = pd.x + dx * dt * 2.6,
      z = pd.z + dz * dt * 2.6;
    const d = Math.hypot(x - pl.x, z - pl.z);
    if (d > 7) {
      x = pl.x + ((x - pl.x) * 7) / d;
      z = pl.z + ((z - pl.z) * 7) / d;
    }
    pd.x = x;
    pd.z = z;
  };
  const snap = (v, g) => Math.round(v / g) * g;
  api.placeTurn = () => {
    if (pd) pd.r = (pd.r + 1) & 7;
  }; // eighth turns
  api.place = () => {
    if (!pd) return;
    const g = OUTGRID(pd.it),
      x = snap(pd.x, g),
      z = snap(pd.z, g);
    if (!canPut(x, z, pd.it, pd.r)) {
      say('It does not fit there. Try another spot.', 1800, '#e7478f');
      sfx('bite');
      return;
    }
    send(pd.pl, { k: 'oplace', u: pd.u, x, z, r: (pd.r >> 1) & 3, a: pd.r });
    const pl = pd.pl,
      it = pd.it,
      r0 = pd.r,
      dir = pd.dir,
      fresh = pd.fresh;
    api.endPlace(pl);
    sfx('pick');
    E.sparkle && E.sparkle(x, z);
    // paths, fences and hedges go down in a row: the next one is ready right beside it
    if (fresh && OUTGRID(it) === 0.5) {
      const nx = st().store.find(q => q.it === it);
      if (nx) {
        const fence = /^(fwhite|fwoodo|hedge)$/.test(it);
        const a = (-r0 * Math.PI) / 4;
        let d = fence ? [Math.cos(a), -Math.sin(a)] : dir ? [dir[0], dir[1]] : [Math.sin(pl.ry), Math.cos(pl.ry)];
        if (!fence) {
          if (Math.abs(d[0]) > Math.abs(d[1])) d = [Math.sign(d[0]), 0];
          else d = [0, Math.sign(d[1]) || 1];
        }
        const step = fence ? (it === 'hedge' ? 1.0 : 1.5) : 1.0;
        setTimeout(() => {
          if (pl.busy) return;
          if (api.startPlace(pl, nx.u) === true) {
            pd.x = x + d[0] * step;
            pd.z = z + d[1] * step;
            pd.r = r0;
            pd.dir = dir;
            openPanel(pl, 'moving', { u: nx.u });
            hint(pl, '<i>A</i> Next one here · <i>B</i> Turn');
          }
        }, 120);
      }
    }
  };
  api.store = () => {
    if (!pd) return;
    const pl = pd.pl;
    if (!pd.fresh) send(pl, { k: 'oputaway', u: pd.u });
    api.endPlace(pl);
  };
  api.recolor = (u, col) => {
    if (!pd || pd.u !== u) return;
    pd.col = col;
    send(pd.pl, { k: 'recolor', u, col: col || null });
    if (pd.fresh) {
      sc.remove(pd.g);
      pd.g = outMesh(pd.it, col);
      sc.add(pd.g);
    } else
      setTimeout(() => {
        if (pd && pd.u === u && outM.get(u)) pd.g = outM.get(u).g;
      }, 600);
  };
  api.endPlace = pl => {
    if (pd) {
      sc.remove(pd.ring);
      if (pd.fresh && pd.g) sc.remove(pd.g);
      pl = pl || pd.pl;
    }
    pd = null;
    if (pl) {
      pl.busy = null;
      hint(pl, '');
      if (pl.panel === 'moving' || pl.panel === 'build') {
        pl.panel = null;
        E.unpanel(pl.id);
      }
    }
    rebuild();
  };
  api.camFocus = () => (pd ? [pd.x, pd.z] : null);
  function placeTick(dt) {
    if (!pd) return;
    const g = OUTGRID(pd.it),
      x = snap(pd.x, g),
      z = snap(pd.z, g),
      y = yAt(x, z);
    pd.ring.position.set(x, y + 0.04, z);
    if ((pd.hT = (pd.hT || 0) - dt) < 0) {
      pd.hT = 0.15;
      pd.ok = canPut(x, z, pd.it, pd.r);
      pd.ring.material.color.set(pd.ok ? 0xe7478f : 0xff4040);
    }
    if (pd.g) {
      pd.g.position.set(x, y, z);
      pd.g.rotation.y = (-pd.r * Math.PI) / 4;
    }
  }

  /* Sunset Isle buildings + the windmill */
  const bambooT = E.cvt(256, 128, (c, w, h) => {
    c.fillStyle = '#d8c07a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const x = i * 16;
      const gr = c.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, '#a88e4e');
      gr.addColorStop(0.25, '#e8d496');
      gr.addColorStop(0.7, '#cdb26a');
      gr.addColorStop(1, '#8e7640');
      c.fillStyle = gr;
      c.fillRect(x, 0, 16, h);
      c.fillStyle = 'rgba(120,96,48,.8)';
      const ny = ((i * 37) % 60) + 20;
      c.fillRect(x + 1, ny, 14, 3);
      c.fillRect(x + 1, ny + 64, 14, 3);
    }
  });
  bambooT.wrapS = bambooT.wrapT = T.RepeatWrapping;
  bambooT.repeat.set(3, 1); // d bamboo stalks
  const strawT = E.cvt(256, 128, (c, w, h) => {
    c.fillStyle = '#e2bd6a';
    c.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) {
      const y0 = r * 16;
      c.fillStyle = 'rgba(150,110,40,.35)';
      c.fillRect(0, y0 + 13, w, 3);
      for (let i = 0; i < 90; i++) {
        const x = (i * 29 + r * 13) % w;
        c.strokeStyle = ['#f2d488', '#c99a48', '#d8ae58', '#f6e0a0'][i % 4];
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(x, y0);
        c.lineTo(x + ((i % 5) - 2), y0 + 15);
        c.stroke();
      }
    }
  });
  strawT.wrapS = strawT.wrapT = T.RepeatWrapping;
  strawT.repeat.set(3, 2); // layered thatch
  const strawM = M(0xffffff, { roughness: 1, map: strawT }),
    strawD = M(0xc99a48, { roughness: 1 }),
    bambooM = M(0xffffff, { map: bambooT }),
    bambooD = M(0xb09a58),
    tealM = M(0x42c99a),
    coralM = M(0xff8a5c),
    canvasM = M(0xfff4e6);
  function thatch(par, x, y, z, r, h, n) {
    for (let k = 0; k < (n || 3); k++) {
      const c = new T.Mesh(
        new T.ConeGeometry(r * (1 - k * 0.18), h * (1 - k * 0.22), 12, 1, true),
        k % 2 ? strawD : strawM,
      );
      c.position.set(x, y + h / 2 + k * h * 0.18, z);
      c.material.side = T.DoubleSide;
      par.add(c);
    }
    const tip = new T.Mesh(new T.SphereGeometry(r * 0.12, 10, 8), strawD);
    tip.position.set(x, y + h * 1.15, z);
    par.add(tip);
  }
  function s2Model(id, s, g, sol, late) {
    if (id === 'hut') {
      const [x, z] = HU,
        y0 = yAt(x, z),
        fy = y0 + 0.45,
        W0 = 2.6,
        D0 = 2.2;
      if (s >= 1) {
        B(g, W0 + 0.8, 0.1, D0 + 0.6, 0.02, plankM, x, fy, z);
        for (let i = 0; i < 9; i++)
          B(g, 0.02, 0.012, D0 + 0.58, 0.005, plankD, x - (W0 + 0.8) / 2 + 0.25 + i * 0.4, fy + 0.056, z);
        for (const [px, pz] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          Cy(g, 0.08, 0.09, 0.5, barkM, x + px * (W0 / 2 + 0.3), y0 - 0.05, z + pz * (D0 / 2 + 0.2));
          sol.push([x + px * (W0 / 2 + 0.3), z + pz * (D0 / 2 + 0.2), 0.14]);
        }
        for (let i = 0; i < 3; i++)
          B(g, 0.9, 0.08, 0.3, 0.02, plankD, x, y0 + 0.1 + i * 0.13, z + D0 / 2 + 0.5 + (2 - i) * 0.25);
      }
      if (s >= 2) {
        const H0 = 1.55;
        for (const [w, d, ox, oz] of [
          [W0, 0.1, 0, -D0 / 2 + 0.05],
          [0.1, D0, -W0 / 2 + 0.05, 0],
          [0.1, D0, W0 / 2 - 0.05, 0],
        ]) {
          B(g, w, H0, d, 0.02, bambooM, x + ox, fy + H0 / 2, z + oz);
        }
        for (const sx of [-1, 1])
          B(g, W0 / 2 - 0.45, H0, 0.1, 0.02, bambooM, x + sx * (W0 / 4 + 0.22), fy + H0 / 2, z + D0 / 2 - 0.05);
        B(g, 0.9, 0.3, 0.1, 0.02, bambooM, x, fy + H0 - 0.15, z + D0 / 2 - 0.05);
        for (let i = 0; i < 12; i++) {
          const c = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, H0, 6), bambooD);
          c.position.set(x - W0 / 2 + 0.1 + (i * (W0 - 0.2)) / 11, fy + H0 / 2, z - D0 / 2 + 0.11);
          g.add(c);
        }
        for (const sx of [-1, 1]) {
          const w = B(
            g,
            0.5,
            0.45,
            0.12,
            0.03,
            M(0x7cc3ee, { roughness: 0.2 }),
            x + sx * (W0 / 2 - 0.04),
            fy + 0.95,
            z - 0.1,
          );
          w.rotation.y = Math.PI / 2;
          B(g, 0.12, 0.55, 0.62, 0.02, tealM, x + sx * (W0 / 2 + 0.02), fy + 0.95, z - 0.1);
        }
        {
          const pole = (px, pz) => {
            const c = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, H0, 6), bambooD);
            c.position.set(px, fy + H0 / 2, pz);
            g.add(c);
          };
          for (let i = 0; i < 4; i++)
            for (const sx of [-1, 1]) pole(x + sx * (W0 / 2 - 0.1 - i * 0.2), z + D0 / 2 + 0.015);
          for (let i = 0; i < 10; i++)
            for (const sx of [-1, 1]) {
              if (Math.abs(-D0 / 2 + 0.12 + (i * (D0 - 0.24)) / 9 + 0.1) < 0.4) continue;
              pole(x + sx * (W0 / 2 + 0.015), z - D0 / 2 + 0.12 + (i * (D0 - 0.24)) / 9);
            }
          for (const hy of [0.25, 1.35]) {
            B(g, W0 + 0.06, 0.06, 0.05, 0.02, plankD, x, fy + hy, z - D0 / 2 - 0.02);
            for (const sx of [-1, 1]) B(g, 0.05, 0.06, D0 + 0.06, 0.02, plankD, x + sx * (W0 / 2 + 0.04), fy + hy, z);
          }
        } // bamboo poles + bands outside
        const door = B(g, 0.82, 1.2, 0.05, 0.02, tealM, x - 0.25, fy + 0.6, z + D0 / 2 + 0.2);
        door.rotation.y = -1.1;
        sol.push([x - 0.8, z - 0.5, 0.75], [x + 0.8, z - 0.5, 0.75], [x, z - 0.6, 0.8]);
      }
      if (s >= 3) {
        {
          const pz = z + D0 / 2 + 0.15;
          B(g, 0.8, 0.015, 0.26, 0.005, M(0x42c99a, { roughness: 1 }), x - 0.25, fy + 0.06, pz);
          for (let k = 0; k < 3; k++) B(g, 0.8, 0.016, 0.04, 0.004, whiteM, x - 0.25, fy + 0.062, pz - 0.08 + k * 0.08); // porch mat
          const pot = Cy(g, 0.14, 0.1, 0.26, M(0xd9774a), x + W0 / 2 + 0.1, fy + 0.05, pz);
          void pot;
          for (let k = 0; k < 6; k++) {
            const lf = new T.Mesh(new T.ConeGeometry(0.05, 0.42, 4), leafA);
            lf.position.set(x + W0 / 2 + 0.1 + Math.cos(k) * 0.08, fy + 0.48, pz + Math.sin(k) * 0.08);
            lf.rotation.set(Math.sin(k) * 0.6, 0, Math.cos(k) * 0.6);
            g.add(lf);
          }
          Cy(g, 0.03, 0.03, 0.9, bambooD, x - W0 / 2 - 0.25, fy, pz);
          const lan = Sp(
            g,
            0.09,
            M(0xffe08a, { emissive: 0xffb84a, emissiveIntensity: 0.9 }),
            x - W0 / 2 - 0.25,
            fy + 1.0,
            pz,
            1,
            1.3,
            1,
          );
          void lan;
          Cy(g, 0.1, 0.06, 0.05, plankD, x - W0 / 2 - 0.25, fy + 1.1, pz);
          for (let k = 0; k < 3; k++)
            B(
              g,
              0.42,
              0.05,
              0.28,
              0.02,
              M([0xf08bb4, 0x7cc3ee, 0xffd447][k], { roughness: 1 }),
              x + 0.75,
              fy + 0.08 + k * 0.05,
              pz,
              0,
              k * 0.2,
            );
        } // folded towels
        thatch(g, x, fy + 1.55, z, 2.25, 1.4, 3);
        for (const [px, pz] of [
          [-1, 1],
          [1, 1],
        ])
          Cy(g, 0.05, 0.05, 1.55, bambooD, x + px * (W0 / 2 + 0.2), fy, z + pz * (D0 / 2 + 0.2));
        // hammock on the porch side
        const hx = x + W0 / 2 + 0.75;
        for (const dz of [-0.9, 0.9]) Cy(g, 0.06, 0.07, 1.3, barkM, hx, y0 - 0.05, z + dz);
        const hm = new T.Mesh(
          new T.CylinderGeometry(0.42, 0.42, 1.6, 16, 1, true, Math.PI * 0.65, Math.PI * 0.7),
          M(0xf08bb4, { side: T.DoubleSide }),
        );
        hm.rotation.x = Math.PI / 2;
        hm.position.set(hx, y0 + 0.95, z);
        g.add(hm);
        rope(g, [hx, y0 + 1.15, z - 0.85], [hx, y0 + 0.62, z - 0.78]);
        rope(g, [hx, y0 + 1.15, z + 0.85], [hx, y0 + 0.62, z + 0.78]);
        const lt = new T.PointLight(0xffc070, 0, 4);
        lt.position.set(x, fy + 1.2, z + D0 / 2 + 0.5);
        lt.userData.nightL = 1.4;
        g.add(lt);
      }
    }
    if (id === 'juice') {
      const [x, z] = JB,
        y0 = yAt(x, z);
      if (s >= 1) {
        B(g, 2.3, 0.85, 0.6, 0.05, bambooM, x, y0 + 0.43, z);
        B(g, 2.5, 0.08, 0.78, 0.03, plankM, x, y0 + 0.89, z);
        for (let i = 0; i < 10; i++) {
          const c = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.84, 6), bambooD);
          c.position.set(x - 1.08 + i * 0.24, y0 + 0.43, z + 0.31);
          g.add(c);
        }
        const cols = [0xff8a5c, 0xffd447, 0xf08bb4, 0x7cd35a];
        for (let i = 0; i < 4; i++) {
          const cup = new T.Mesh(new T.CylinderGeometry(0.07, 0.055, 0.18, 12), M(cols[i], { roughness: 0.2 }));
          cup.position.set(x - 0.75 + i * 0.5, y0 + 1.02, z + 0.12);
          g.add(cup);
          const st0 = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.22, 5), whiteM);
          st0.position.set(x - 0.72 + i * 0.5, y0 + 1.14, z + 0.12);
          st0.rotation.z = 0.3;
          g.add(st0);
        }
        for (let i = 0; i < 5; i++)
          Sp(
            g,
            0.09,
            M([0xff9a1e, 0xffd447, 0x7cd35a, 0xff5a4a, 0xffb08a][i]),
            x + 0.55 + (i % 3) * 0.14,
            y0 + 1.0 + Math.floor(i / 3) * 0.1,
            z - 0.15,
          );
        {
          const crate = (cx, cz, col, ry) => {
            const cg2 = new T.Group();
            cg2.position.set(cx, yAt(cx, cz), cz);
            cg2.rotation.y = ry;
            g.add(cg2);
            for (let k = 0; k < 3; k++) B(cg2, 0.5, 0.09, 0.36, 0.015, k % 2 ? plankD : plankM, 0, 0.06 + k * 0.11, 0);
            for (const sx2 of [-1, 1]) B(cg2, 0.05, 0.32, 0.38, 0.01, plankD, sx2 * 0.25, 0.16, 0);
            for (let k = 0; k < 6; k++)
              Sp(cg2, 0.07, M(col, { roughness: 0.5 }), -0.15 + (k % 3) * 0.15, 0.36, -0.08 + Math.floor(k / 3) * 0.16);
          };
          crate(x + 1.55, z + 0.55, 0xff9a1e, 0.3);
          crate(x + 1.75, z - 0.2, 0x9ad35a, -0.2);
          crate(x - 1.6, z + 0.45, 0xffd447, 0.1); // fruit crates
          const mb = new T.Group();
          mb.position.set(x - 1.45, yAt(x - 1.45, z + 1.05), z + 1.05);
          mb.rotation.y = 0.35;
          g.add(mb);
          for (const sx2 of [-1, 1]) B(mb, 0.05, 0.9, 0.05, 0.01, plankD, sx2 * 0.24, 0.45, -0.06, -0.12);
          const mt = E.cvt(160, 200, (c, w, h) => {
            c.fillStyle = '#2e3a34';
            c.fillRect(0, 0, w, h);
            c.strokeStyle = '#c8915c';
            c.lineWidth = 10;
            c.strokeRect(0, 0, w, h);
            c.fillStyle = '#fff';
            c.font = '30px Lilita';
            c.textAlign = 'center';
            c.fillText('Menu', w / 2, 40);
            const it = [
              ['#ff9a1e', 'Mango'],
              ['#f08bb4', 'Berry'],
              ['#9ad35a', 'Lime'],
              ['#ffd447', 'Pineapple'],
            ];
            it.forEach(([cl, t], k) => {
              c.fillStyle = cl;
              c.beginPath();
              c.arc(28, 70 + k * 34, 10, 0, 7);
              c.fill();
              c.fillStyle = '#f4f0e0';
              c.font = '20px Fredoka';
              c.textAlign = 'left';
              c.fillText(t, 46, 77 + k * 34);
            });
          });
          B(mb, 0.56, 0.7, 0.04, 0.01, M(0xffffff, { map: mt }), 0, 0.78, 0, -0.12);
        } // menu board
        sol.push(
          [x - 0.7, z, 0.45],
          [x, z, 0.45],
          [x + 0.7, z, 0.45],
          [x + 1.6, z + 0.2, 0.45],
          [x - 1.6, z + 0.45, 0.3],
        );
      }
      if (s >= 2) {
        for (const [px, pz] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ])
          Cy(g, 0.06, 0.07, 2.2, bambooD, x + px * 1.25, y0, z + pz * 0.55);
        const rf = new T.Mesh(new T.ConeGeometry(2.0, 0.9, 4, 1, true), strawM);
        rf.rotation.y = Math.PI / 4;
        rf.scale.z = 0.6;
        rf.position.set(x, y0 + 2.6, z);
        rf.material.side = T.DoubleSide;
        g.add(rf);
        for (let i = 0; i < 9; i++) {
          const f = new T.Mesh(new T.ConeGeometry(0.12, 0.5, 4), strawD);
          f.rotation.x = Math.PI;
          f.position.set(x - 1.3 + i * 0.32, y0 + 1.98, z + 0.75);
          g.add(f);
        }
        {
          const lc = [0xff8a5c, 0xffd447, 0xf08bb4, 0x7cc3ee, 0x9ad35a];
          for (let i = 0; i < 9; i++) {
            const lx = x - 1.2 + i * 0.3,
              ly = y0 + 1.9 - 0.12 * Math.sin((Math.PI * i) / 8);
            Sp(
              g,
              0.055,
              M(lc[i % 5], { emissive: lc[i % 5], emissiveIntensity: 0.5, roughness: 0.4 }),
              lx,
              ly,
              z + 0.78,
              1,
              1.25,
              1,
            );
          }
          for (let i = 0; i < 8; i++)
            rope(
              g,
              [x - 1.2 + i * 0.3, y0 + 1.95 - 0.12 * Math.sin((Math.PI * i) / 8), z + 0.78],
              [x - 0.9 + i * 0.3, y0 + 1.95 - 0.12 * Math.sin((Math.PI * (i + 1)) / 8), z + 0.78],
              0.008,
            );
        }
        const sg = new T.Mesh(new T.BoxGeometry(1.3, 0.34, 0.06), [
          canvasM,
          canvasM,
          canvasM,
          canvasM,
          new T.MeshStandardMaterial({
            map: E.cvt(256, 68, (c, W2, H2) => {
              c.fillStyle = '#ff8a5c';
              c.fillRect(0, 0, W2, H2);
              c.fillStyle = '#fff';
              c.font = '44px Lilita';
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillText('JUICE', W2 / 2, H2 / 2 + 2);
            }),
          }),
          canvasM,
        ]);
        sg.position.set(x, y0 + 2.2, z + 0.62);
        g.add(sg);
        for (let i = 0; i < 3; i++) {
          const sx = x - 0.7 + i * 0.7,
            sz = z + 0.95;
          Cy(g, 0.05, 0.07, 0.5, bambooD, sx, y0, sz);
          const top = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.07, 16), M([0xe7478f, 0x42c99a, 0xffd447][i]));
          top.position.set(sx, y0 + 0.53, sz);
          g.add(top);
        }
      }
    }
    if (id === 'steps') {
      // stone slabs up the slope with rope rails
      if (s >= 1) {
        const v0 = -8.7,
          v1 = -6.1,
          zc = (v0 + v1) / 2;
        const n = 11;
        for (let i = 0; i < n; i++) {
          const x = 130.4 - i * 0.4,
            y = yAt(x, zc);
          const k = B(g, 0.42, 0.16, 1.95, 0.03, stoneM, x, y + 0.02, zc);
          k.rotation.y = i % 2 ? 0.03 : -0.03;
        }
        for (const sz of [-1, 1]) {
          const pts = [];
          for (let i = 0; i <= 4; i++) {
            const x = 130.8 - i * 1.15,
              y = yAt(x, zc) + 0.7;
            Cy(g, 0.05, 0.06, 0.75, barkM, x, yAt(x, zc) - 0.05, zc + sz * 1.08);
            pts.push([x, y, zc + sz * 1.08]);
          }
          for (let i = 0; i < 4; i++) rope(g, pts[i], pts[i + 1], 0.022);
        }
      }
    }
    if (id === 'lookout') {
      const [x, z] = LO,
        y0 = yAt(x, z),
        dy = y0 + 0.35;
      if (s >= 1) {
        const dk = new T.Mesh(new T.CylinderGeometry(1.55, 1.55, 0.12, 12), plankM);
        dk.position.set(x, dy, z);
        g.add(dk);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283;
          Cy(g, 0.04, 0.04, 0.62, barkM, x + Math.cos(a) * 1.45, dy, z + Math.sin(a) * 1.45);
          if (i !== 3) {
            const b0 = [x + Math.cos(a) * 1.45, dy + 0.6, z + Math.sin(a) * 1.45],
              b1 = [x + Math.cos(a + 0.5236) * 1.45, dy + 0.6, z + Math.sin(a + 0.5236) * 1.45];
            rope(g, b0, b1, 0.03);
          }
        }
      }
      if (s >= 2) {
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * 6.283 + 0.4;
          Cy(g, 0.06, 0.06, 1.8, barkM, x + Math.cos(a) * 1.2, dy, z + Math.sin(a) * 1.2);
        }
        const rf = new T.Mesh(new T.ConeGeometry(1.85, 1.0, 8), M(0x42c99a));
        rf.position.set(x, dy + 2.25, z);
        g.add(rf);
        Sp(g, 0.12, M(0xffd447), x, dy + 2.8, z);
        const tp = new T.Group();
        Cy(tp, 0.03, 0.05, 0.8, M(0x5c4033), 0, 0, 0);
        const tb = new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 0.55, 12), M(0xb98be0, { roughness: 0.3 }));
        tb.rotation.x = Math.PI / 2 - 0.25;
        tb.position.set(0, 0.86, 0.1);
        tp.add(tb);
        tp.position.set(x - 0.6, dy + 0.06, z - 0.6);
        tp.rotation.y = -2.3;
        g.add(tp);
      }
    }
    if (id === 'windmill') {
      const [x, z] = WM,
        y0 = yAt(x, z);
      if (s >= 1) {
        const tw = new T.Mesh(new T.CylinderGeometry(0.75, 1.15, 3.2, 16), M(0xfff4e6));
        tw.position.set(x, y0 + 1.6, z);
        g.add(tw);
        for (let i = 0; i < 3; i++) {
          const bd = new T.Mesh(new T.TorusGeometry(0.98 - i * 0.13, 0.03, 6, 24), M(0xc8915c));
          bd.rotation.x = Math.PI / 2;
          bd.position.set(x, y0 + 0.5 + i * 1.05, z);
          g.add(bd);
        }
        B(g, 0.62, 0.95, 0.08, 0.03, M(0x2f8a80), x, y0 + 0.48, z + 1.06);
        for (const a of [-0.5, 0.5])
          B(
            g,
            0.3,
            0.36,
            0.06,
            0.02,
            M(0x7cc3ee, { roughness: 0.2 }),
            x + Math.sin(a) * 0.88,
            y0 + 2.1,
            z + Math.cos(a) * 0.88,
            0,
            a,
          );
        const cap = new T.Mesh(new T.ConeGeometry(1.0, 0.95, 16), M(0xe7478f));
        cap.position.set(x, y0 + 3.65, z);
        g.add(cap);
        sol.push([x, z, 1.15]);
      }
      if (s >= 2) {
        const hub = new T.Group();
        hub.position.set(x, y0 + 2.8, z + 0.95);
        for (let i = 0; i < 4; i++) {
          const arm = new T.Group();
          arm.rotation.z = (i * Math.PI) / 2;
          B(arm, 0.08, 1.6, 0.06, 0.02, M(0x9a6a44), 0, 0.8, 0);
          B(arm, 0.42, 1.2, 0.03, 0.02, canvasM, 0.22, 1.0, 0.02);
          for (let k = 0; k < 4; k++) B(arm, 0.46, 0.035, 0.05, 0.01, M(0x9a6a44), 0.22, 0.48 + k * 0.34, 0.05);
          B(arm, 0.035, 1.2, 0.05, 0.01, M(0x9a6a44), 0.43, 1.0, 0.05);
          hub.add(arm);
        }
        Sp(hub, 0.14, M(0xffd447), 0, 0, 0.05);
        g.add(hub);
        g.userData.sails = hub;
      }
    }
  }
  /* wood + stone to find each day */
  const woodSpots = [],
    stoneSpots = [];
  {
    for (let i = 0; i < 36; i++) {
      const a = ((i + 0.5) / 36) * 6.283;
      const c = Math.cos(a),
        s = Math.sin(a);
      const k = Math.pow(Math.pow(Math.abs(c), 2.4) + Math.pow(Math.abs(s), 2.4), -1 / 2.4) * 0.875;
      const x = c * Wd.IW * k,
        z = s * Wd.ID * k;
      if (
        yAt(x, z) > -0.05 &&
        yAt(x, z) < 0.6 &&
        !E.hitWorld(x, z, 0.5, true) &&
        !siteHit(x, z, 0.5) &&
        Math.hypot(x - Wd.PIER[0], z - Wd.PIER[1]) > 4
      )
        woodSpots.push([x, z]);
    }
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.3) / 14) * 6.283,
        x = 120 + Math.cos(a) * 22 * 0.84,
        z = Math.sin(a) * 16 * 0.84;
      if (
        yAt(x, z) > -0.05 &&
        yAt(x, z) < 0.6 &&
        !E.hitWorld(x, z, 0.5, true) &&
        !siteHit(x, z, 0.5) &&
        Math.hypot(x - 99, z - 4) > 4
      )
        woodSpots.push([x, z]);
    } // driftwood on Sunset Isle too
    for (const [x, z] of [
      [112.6, -6.2],
      [114.6, -2.6],
      [119.2, -2.0],
      [127.8, -2.9],
      [124.2, -12.8],
      [116.0, -11.6],
    ])
      if (!E.hitWorld(x, z, 0.5, true)) stoneSpots.push([x, z]); // stones at the foot of the hill
    const r = R.seeded('stonespots');
    for (let n = 0; n < 2000 && stoneSpots.length < 24; n++) {
      const x = (r() - 0.5) * Wd.IW * 1.7,
        z = (r() - 0.5) * Wd.ID * 1.7;
      const h = yAt(x, z);
      if (h < -0.05 || Wd.isl(x, z) > 0.85 || E.hitWorld(x, z, 0.55, true) || siteHit(x, z, 0.5) || Wd.rd(x, z) < 1.8)
        continue;
      const up = Math.max(yAt(x, z - 1.3), yAt(x - 1.3, z), yAt(x + 1.3, z));
      if (up - h < 0.6) continue;
      if (stoneSpots.some(s => Math.hypot(s[0] - x, s[1] - z) < 3)) continue;
      stoneSpots.push([x, z]);
    }
  }
  const matObjs = [];
  let matDay = '';
  const driftM = M(0xcdb79a, { roughness: 1 }),
    driftD = M(0xb39a7a, { roughness: 1 }),
    rockA = M(0xb9b3a8, { roughness: 0.95 }),
    rockB = M(0xa49e94, { roughness: 0.95 });
  function matMesh(m) {
    const g = new T.Group();
    if (m === 'wood') {
      const a = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 0.9, 8), driftM);
      a.rotation.z = Math.PI / 2;
      a.rotation.y = 0.3;
      a.position.y = 0.08;
      g.add(a);
      const b = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 0.6, 8), driftD);
      b.rotation.z = Math.PI / 2;
      b.rotation.y = -0.5;
      b.position.set(0.05, 0.17, 0.1);
      g.add(b);
      const br = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.3, 6), driftM);
      br.position.set(-0.2, 0.2, 0.02);
      br.rotation.z = 0.8;
      g.add(br);
    } else {
      for (const [x, z, s, mm] of [
        [0, 0, 0.2, rockA],
        [0.2, 0.1, 0.14, rockB],
        [-0.16, 0.12, 0.12, rockA],
        [0.05, -0.16, 0.11, rockB],
      ]) {
        const k = new T.Mesh(new T.DodecahedronGeometry(s, 0), mm);
        k.position.set(x, s * 0.6, z);
        k.rotation.set(x * 5, z * 7, 0);
        k.scale.y = 0.75;
        g.add(k);
      }
    }
    g.traverse(k => {
      if (k.isMesh) {
        k.castShadow = true;
        k.receiveShadow = true;
      }
    });
    const sp = new T.Mesh(
      new T.RingGeometry(0.36, 0.42, 24),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }),
    );
    sp.rotation.x = -Math.PI / 2;
    sp.position.y = 0.02;
    g.add(sp);
    g.userData.ring = sp;
    inkify(g, 0.008);
    return g;
  }
  function syncMats(S, day) {
    const taken = (S.matd && S.matd[day]) || {};
    if (matDay !== day) {
      matDay = day;
      matObjs.splice(0).forEach(o => sc.remove(o.g));
      const pick = R.matsFor(day, woodSpots.length, stoneSpots.length);
      for (const [m, L, sp] of [
        ['wood', pick.wood, woodSpots],
        ['stone', pick.stone, stoneSpots],
      ])
        for (const i of L) {
          const [x, z] = sp[i];
          const g = matMesh(m);
          g.position.set(x, yAt(x, z), z);
          g.rotation.y = i * 1.7;
          sc.add(g);
          matObjs.push({ m, i, x, z, g, key: m[0] + i });
        }
    }
    for (const o of matObjs.slice())
      if (taken[o.key]) {
        sc.remove(o.g);
        matObjs.splice(matObjs.indexOf(o), 1);
      }
  }
  api.pickMat = (pl, o) => {
    send(pl, { k: 'mat', m: o.m, key: o.key, n: 2 });
    sc.remove(o.g);
    matObjs.splice(matObjs.indexOf(o), 1);
    anim(pl, 'cheer', {});
    pl.cheerT = 1;
    sfx('pick');
    say(
      `${pl.name} found <b>2 ${o.m === 'wood' ? 'driftwood 🪵' : 'stones 🪨'}</b> for building`,
      1800,
      o.m === 'wood' ? '#c8915c' : '#9a948a',
    );
  };
  api.bonusMat = (pl, m, key) => {
    const S = st();
    if (S.matd && S.matd[E.day()] && S.matd[E.day()][key]) return;
    send(pl, { k: 'mat', m, key, n: 1 });
    setTimeout(
      () => say(`+1 ${m === 'wood' ? 'wood 🪵' : 'stone 🪨'} for building`, 1400, m === 'wood' ? '#c8915c' : '#9a948a'),
      1200,
    );
  };
  api.mats = () => {
    const S = st();
    return S.mats || { wood: 0, stone: 0 };
  };
  api.matSpots = () => ({
    wood: woodSpots.length,
    stone: stoneSpots.length,
    today: matObjs.map(o => ({ m: o.m, x: o.x, z: o.z })),
  });

  /* projects */
  const PJ = {}; // id -> {g, stage, sign}
  const root = new T.Group();
  sc.add(root);
  const bigOak = oak(sc, TH[0], TH[1] - 0.2, 6.1, 0.5);
  bigOak.userData.id = 'tree_big';
  const lkOak = oak(sc, LK[0], LK[1], 5.0, 0.42);
  lkOak.userData.id = 'tree_big';
  const thY = yAt(TH[0], TH[1]),
    lkY = yAt(LK[0], LK[1]);
  const CAB = { x: TH[0], z: TH[1] + 0.25, w: 2.3, d: 1.5 }; // the cabin sits over the trunk's front
  const LADDER = [TH[0] + 0.95, TH[1] + 2.2];
  const DOOR3 = [TH[0], CAB.z + CAB.d / 2 + 0.35];
  const BR = (() => {
    const dx = LK[0] - TH[0],
      dz = LK[1] - TH[1],
      L = Math.hypot(dx, dz),
      ux = dx / L,
      uz = dz / L;
    return { ux, uz, a: [TH[0] + ux * 2.05, TH[1] + uz * 2.05], b: [LK[0] - ux * 1.05, LK[1] - uz * 1.05] };
  })();
  const SLIDE = (() => {
    const pts = [];
    const x0 = TH[0] + 2.1,
      z0 = TH[1] + 0.5;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const a = t * 1.9;
      pts.push(
        new T.Vector3(
          x0 + Math.sin(a) * 1.7 + t * 0.9,
          thY + DECKY + 0.05 - (DECKY - 0.25) * (t < 0.95 ? t / 0.95 : 1) ** 1.15,
          z0 + (1 - Math.cos(a)) * 1.5,
        ),
      );
    }
    return new T.CatmullRomCurve3(pts);
  })();
  function stageModel(id, s, sol) {
    const g = new T.Group();
    sol = sol || [];
    const late = []; // late: added after the ink outlines (light beams)
    if (/^(hut|juice|steps|lookout|windmill)$/.test(id)) s2Model(id, s, g, sol, late);
    if (id === 'treehouse') {
      if (s >= 1) {
        const y = thY + DECKY;
        const dk = new T.Mesh(new T.CylinderGeometry(2.25, 2.25, 0.14, 10), plankM);
        dk.position.set(TH[0], y - 0.07, TH[1]);
        dk.castShadow = dk.receiveShadow = true;
        g.add(dk);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * 6.283;
          const k = new T.Mesh(new T.BoxGeometry(0.04, 0.02, 4.2), plankD);
          k.position.set(TH[0] + Math.cos(a) * 0, y + 0.005, TH[1]);
          k.rotation.y = a * 0.5;
          void k;
        }
        for (const a of [0.4, 2.0, 3.6, 5.2]) {
          const px = TH[0] + Math.cos(a) * 1.75,
            pz = TH[1] + Math.sin(a) * 1.75;
          const p = new T.Mesh(new T.CylinderGeometry(0.09, 0.1, DECKY, 8), barkM);
          p.position.set(px, yAt(px, pz) + DECKY / 2 - 0.05, pz);
          p.castShadow = true;
          g.add(p);
          sol.push([px, pz, 0.16]);
        }
        const rail = [],
          nR = 20;
        for (let i = 0; i <= nR; i++) {
          const a = (i / nR) * 6.283;
          rail.push([TH[0] + Math.cos(a) * 2.18, TH[1] + Math.sin(a) * 2.18, a]);
        }
        for (let i = 0; i < nR; i++) {
          const [x, z, a] = rail[i];
          const gap =
            Math.abs(
              Math.atan2(
                Math.sin(a - Math.atan2(LADDER[1] - TH[1], LADDER[0] - TH[0])),
                Math.cos(a - Math.atan2(LADDER[1] - TH[1], LADDER[0] - TH[0])),
              ),
            ) < 0.3 ||
            (s3done('bridge') &&
              Math.abs(Math.atan2(Math.sin(a - Math.atan2(BR.uz, BR.ux)), Math.cos(a - Math.atan2(BR.uz, BR.ux)))) <
                0.3) ||
            (s3done('slide') && Math.abs(Math.atan2(Math.sin(a - 0.24), Math.cos(a - 0.24))) < 0.25);
          if (gap) continue;
          const p = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.6, 6), plankD);
          p.position.set(x, y + 0.3, z);
          g.add(p);
          const [x2, z2] = rail[i + 1];
          rope(g, [x, y + 0.58, z], [x2, y + 0.58, z2], 0.03);
        }
      }
      if (s >= 2) {
        const y = thY + DECKY,
          cm = M(0xd9a36a, { roughness: 0.9 }),
          cd = M(0xb88352);
        const c = new T.Group();
        c.position.set(CAB.x, y, CAB.z);
        g.add(c);
        for (let i = 0; i < 9; i++) {
          const yy = 0.1 + i * 0.19;
          const lg = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, CAB.w, 10), i % 2 ? cm : cd);
          lg.rotation.z = Math.PI / 2;
          lg.position.set(0, yy, -CAB.d / 2);
          c.add(lg);
          for (const sx of [-1, 1]) {
            const l2 = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, CAB.d, 10), i % 2 ? cd : cm);
            l2.rotation.x = Math.PI / 2;
            l2.position.set((sx * CAB.w) / 2, yy, 0);
            c.add(l2);
          }
          for (const sx of [-1, 1]) {
            const l3 = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, CAB.w / 2 - 0.4, 10), i % 2 ? cm : cd);
            l3.rotation.z = Math.PI / 2;
            l3.position.set(sx * (CAB.w / 4 + 0.2), yy, CAB.d / 2);
            if (i < 6 || true) c.add(l3);
          }
        }
        const lin = new T.Mesh(new T.BoxGeometry(0.8, 0.3, 0.2), cd);
        lin.position.set(0, 1.55, CAB.d / 2);
        c.add(lin);
        const wn = new T.Mesh(
          new T.CircleGeometry(0.24, 20),
          M(0xfff1c2, { emissive: 0xffc46a, emissiveIntensity: 0.25 }),
        );
        wn.position.set(CAB.w / 2 + 0.1, 1.05, 0);
        wn.rotation.y = Math.PI / 2;
        c.add(wn);
        const wr = new T.Mesh(new T.TorusGeometry(0.25, 0.04, 8, 22), whiteM);
        wr.position.copy(wn.position);
        wr.rotation.y = Math.PI / 2;
        c.add(wr);
        c.userData.win = wn;
        c.traverse(k => {
          if (k.isMesh) {
            k.castShadow = true;
            k.receiveShadow = true;
          }
        });
      }
      if (s >= 3) {
        const y = thY + DECKY;
        const rf = new T.Group();
        rf.position.set(CAB.x, y + 1.7, CAB.z);
        g.add(rf);
        for (const sx of [-1, 1]) {
          const p = new T.Mesh(rbox(T, CAB.w / 2 + 0.45, 0.1, CAB.d + 0.6, 0.04, 2), roofM);
          p.position.set(sx * (CAB.w / 4 + 0.12), 0.42, 0);
          p.rotation.z = -sx * 0.62;
          p.castShadow = true;
          rf.add(p);
        }
        const ridge = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, CAB.d + 0.7, 8), M(0xffd447));
        ridge.rotation.x = Math.PI / 2;
        ridge.position.y = 0.86;
        rf.add(ridge);
        const tri = new T.Shape([new T.Vector2(-CAB.w / 2, 0), new T.Vector2(CAB.w / 2, 0), new T.Vector2(0, 0.78)]);
        for (const sz of [-1, 1]) {
          const gm = new T.Mesh(new T.ShapeGeometry(tri), M(0xd9a36a, { side: T.DoubleSide }));
          gm.position.set(0, 0, (sz * CAB.d) / 2);
          rf.add(gm);
        }
        const fl = new T.Mesh(new T.PlaneGeometry(0.5, 0.3), M(0xe7478f, { side: T.DoubleSide }));
        fl.position.set(0.25, 1.25, 0);
        rf.add(fl);
        const fp = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.9, 5), whiteM);
        fp.position.set(0, 1.1, 0);
        rf.add(fp);
        rf.userData.flag = fl;
        const dr = new T.Mesh(rbox(T, 0.72, 1.35, 0.08, 0.04, 2), M(0x9a6a44));
        dr.position.set(CAB.x, y + 0.68, CAB.z + CAB.d / 2 + 0.02);
        g.add(dr);
        const kn = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), M(0xffd447));
        kn.position.set(CAB.x + 0.24, y + 0.7, CAB.z + CAB.d / 2 + 0.08);
        g.add(kn);
        // ladder
        const lx = LADDER[0],
          lz = LADDER[1],
          ly = yAt(lx, lz);
        for (const sx of [-0.24, 0.24]) {
          const r0 = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, DECKY + 0.6, 8), plankD);
          r0.position.set(lx + sx, ly + (DECKY + 0.6) / 2, lz - 0.12);
          r0.rotation.x = -0.12;
          g.add(r0);
        }
        for (let i = 0; i < 8; i++) {
          const yy = 0.25 + i * 0.3;
          const rg = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.5, 6), plankM);
          rg.rotation.z = Math.PI / 2;
          rg.position.set(lx, ly + yy, lz - 0.12 - (yy - DECKY / 2) * 0.12 * 0 - 0.02 + (DECKY / 2 - yy) * 0.12);
          g.add(rg);
        }
        sol.push([lx, lz - 0.15, 0.25]);
      }
      if (s < 3) {
        /* building: a little stack of planks and a hammer */ const st0 = new T.Group();
        st0.position.set(TH[0] + 1.9, yAt(TH[0] + 1.9, TH[1] + 2.4), TH[1] + 2.4);
        g.add(st0);
        for (let i = 0; i < 4; i++)
          B(st0, 1.0, 0.08, 0.22, 0.02, i % 2 ? plankM : plankD, 0, 0.05 + i * 0.085, 0, 0, i * 0.08);
        const hm = new T.Group();
        hm.position.set(0.2, 0.4, 0.25);
        st0.add(hm);
        B(hm, 0.05, 0.05, 0.32, 0.015, plankD, 0, 0, 0);
        B(hm, 0.16, 0.07, 0.07, 0.02, M(0x7a7f8a, { metalness: 0.4, roughness: 0.4 }), 0, 0, -0.16);
      }
      sol.push([TH[0], TH[1] - 0.2, 0.62]);
    }
    if (id === 'bridge') {
      const y = lkY + DECKY;
      if (s >= 1) {
        const dk = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 0.14, 9), plankM);
        dk.position.set(LK[0], y - 0.07, LK[1]);
        dk.castShadow = dk.receiveShadow = true;
        g.add(dk);
        for (const a of [0.5, 2.6, 4.7]) {
          const px = LK[0] + Math.cos(a) * 0.95,
            pz = LK[1] + Math.sin(a) * 0.95;
          Cy(g, 0.08, 0.09, DECKY, barkM, px, yAt(px, pz) - 0.05, pz, 8);
          sol.push([px, pz, 0.14]);
        }
        const ang = Math.atan2(-BR.uz, -BR.ux);
        const nR = 14;
        for (let i = 0; i < nR; i++) {
          const a = (i / nR) * 6.283,
            a2 = ((i + 1) / nR) * 6.283;
          if (s >= 2 && Math.abs(Math.atan2(Math.sin(a + Math.PI / nR - ang), Math.cos(a + Math.PI / nR - ang))) < 0.5)
            continue;
          const [x, z] = [LK[0] + Math.cos(a) * 1.15, LK[1] + Math.sin(a) * 1.15],
            [x2, z2] = [LK[0] + Math.cos(a2) * 1.15, LK[1] + Math.sin(a2) * 1.15];
          Cy(g, 0.03, 0.03, 0.6, plankD, x, y, z, 6);
          rope(g, [x, y + 0.58, z], [x2, y + 0.58, z2], 0.03);
        }
        // a telescope on the lookout
        const ts = new T.Group();
        ts.position.set(LK[0] - 0.55, y, LK[1] - 0.45);
        g.add(ts);
        for (const a of [0, 2.1, 4.2]) {
          const lg = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.75, 5), M(0x5a4a5e));
          lg.position.set(Math.cos(a) * 0.15, 0.35, Math.sin(a) * 0.15);
          lg.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2);
          ts.add(lg);
        }
        const tb = new T.Mesh(
          new T.CylinderGeometry(0.06, 0.09, 0.55, 12),
          M(0xffd447, { metalness: 0.5, roughness: 0.3 }),
        );
        tb.rotation.z = Math.PI / 2 - 0.35;
        tb.rotation.y = -0.8;
        tb.position.y = 0.78;
        ts.add(tb);
        api.TELE = [LK[0] - 0.55, LK[1] - 0.45];
      }
      if (s >= 2) {
        const n = 16;
        const a = BR.a,
          b = BR.b;
        const yA = thY + DECKY,
          yB = y;
        const P0 = t => [
          a[0] + (b[0] - a[0]) * t,
          yA + (yB - yA) * t - Math.sin(t * Math.PI) * 0.28,
          a[1] + (b[1] - a[1]) * t,
        ];
        const ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
        for (let i = 0; i <= n; i++) {
          const [x, yy, z] = P0(i / n);
          const pl = new T.Mesh(rbox(T, 0.95, 0.06, 0.2, 0.02, 2), i % 2 ? plankM : plankD);
          pl.position.set(x, yy - 0.03, z);
          pl.rotation.y = ang + Math.PI / 2 + ((i % 3) - 1) * 0.04;
          pl.rotation.set(0, ang + Math.PI / 2 + ((i % 3) - 1) * 0.04, 0);
          pl.castShadow = true;
          g.add(pl);
        }
        const nx = Math.cos(ang),
          nz = -Math.sin(ang);
        for (const sd of [-1, 1]) {
          let prev = null;
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            const [x, yy, z] = P0(t);
            const q = [x + nx * sd * 0.48, yy + 0.62 + Math.sin(t * Math.PI) * 0.1, z + nz * sd * 0.48];
            if (prev) rope(g, prev, q, 0.025);
            if (i % 2 === 0) rope(g, [x + nx * sd * 0.48, yy, z + nz * sd * 0.48], q, 0.012);
            prev = q;
          }
        }
      }
    }
    if (id === 'slide' && s >= 1) {
      const trough = new T.Mesh(troughGeo(SLIDE, 0.36, 60), M(0xffd447, { roughness: 0.35, side: T.DoubleSide }));
      trough.castShadow = true;
      g.add(trough);
      for (const t of [0.25, 0.55, 0.85]) {
        const p = SLIDE.getPoint(t);
        const h = p.y - yAt(p.x, p.z);
        if (h > 0.4) {
          Cy(g, 0.05, 0.05, h - 0.1, plankD, p.x, yAt(p.x, p.z), p.z, 8);
          sol.push([p.x, p.z, 0.12]);
        }
      }
    }
    if (id === 'gazebo') {
      const gy = yAt(GZ[0], GZ[1]);
      if (s >= 1) {
        const fl = new T.Mesh(new T.CylinderGeometry(1.95, 2.05, 0.16, 8), M(0xfffaf2, { roughness: 0.7 }));
        fl.position.set(GZ[0], gy + 0.08, GZ[1]);
        fl.rotation.y = Math.PI / 8;
        fl.receiveShadow = fl.castShadow = true;
        g.add(fl);
        const st1 = new T.Mesh(new T.BoxGeometry(1.2, 0.08, 0.4), M(0xfffaf2));
        st1.position.set(GZ[0], gy + 0.04, GZ[1] + 2.1);
        g.add(st1);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * 6.283 + Math.PI / 8;
          if (i === 2) continue;
          const px = GZ[0] + Math.cos(a) * 1.75,
            pz = GZ[1] + Math.sin(a) * 1.75;
          const p = new T.Mesh(rbox(T, 0.14, 2.1, 0.14, 0.04, 2), whiteM);
          p.position.set(px, gy + 1.2, pz);
          p.castShadow = true;
          g.add(p);
          sol.push([px, pz, 0.14]);
          const nx2 = GZ[0] + Math.cos(a + Math.PI / 4) * 1.75,
            nz2 = GZ[1] + Math.sin(a + Math.PI / 4) * 1.75;
          if (i !== 1 && i !== 2) {
            const rl = new T.Mesh(new T.BoxGeometry(0.06, 0.06, Math.hypot(nx2 - px, nz2 - pz)), whiteM);
            rl.position.set((px + nx2) / 2, gy + 0.7, (pz + nz2) / 2);
            rl.rotation.y = Math.atan2(nx2 - px, nz2 - pz);
            g.add(rl);
          }
        }
        g.userData.walk = [GZ[0], GZ[1], 0, 1.75, 1.75, gy + 0.16];
      }
      if (s >= 2) {
        const rf = new T.Mesh(new T.ConeGeometry(2.35, 1.7, 8, 1), M(0xb98be0, { roughness: 0.7 }));
        rf.position.set(GZ[0], gy + 3.1, GZ[1]);
        rf.rotation.y = Math.PI / 8;
        rf.castShadow = true;
        g.add(rf);
        const eave = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, 0.12, 8), whiteM);
        eave.position.set(GZ[0], gy + 2.28, GZ[1]);
        eave.rotation.y = Math.PI / 8;
        g.add(eave);
        const fn = new T.Mesh(new T.SphereGeometry(0.12, 12, 10), M(0xffd447, { metalness: 0.4, roughness: 0.3 }));
        fn.position.set(GZ[0], gy + 4.0, GZ[1]);
        g.add(fn);
        const cols = [0xffe08a, 0xffb3d1, 0xbfe6ff, 0xfff4c2];
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * 6.283;
          const b = new T.Mesh(
            new T.SphereGeometry(0.045, 8, 6),
            M(cols[i % 4], { emissive: cols[i % 4], emissiveIntensity: 0.9 }),
          );
          b.position.set(
            GZ[0] + Math.cos(a) * 2.3,
            gy + 2.12 - Math.abs(Math.sin(a * 4)) * 0.1,
            GZ[1] + Math.sin(a) * 2.3,
          );
          b.userData.glow = 1;
          g.add(b);
        }
        for (const a of [-Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55]) {
          const bx = GZ[0] + Math.cos(a) * 1.3,
            bz = GZ[1] + Math.sin(a) * 1.3;
          const bn = outModel(T, 'obench', '#fffaf2');
          bn.scale.setScalar(0.85);
          bn.position.set(bx, gy + 0.16, bz);
          bn.rotation.y = -a - Math.PI / 2;
          g.add(bn);
        }
        for (let i = 0; i < 8; i++) {
          if (i === 2) continue;
          const a = (i / 8) * 6.283 + Math.PI / 8;
          for (let k = 0; k < 3; k++) {
            const fl2 = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), M([0xe7478f, 0xffd447, 0xb98be0][(i + k) % 3]));
            fl2.position.set(GZ[0] + Math.cos(a) * 1.85, gy + 1.9 - k * 0.25, GZ[1] + Math.sin(a) * 1.85);
            g.add(fl2);
          }
        }
      }
    }
    if (id === 'lighthouse') {
      const ly = yAt(LH[0], LH[1]);
      const red = M(0xe7478f, { roughness: 0.6 }),
        wht = M(0xfffaf2, { roughness: 0.6 });
      if (s >= 1) {
        Cy(g, 1.25, 1.35, 0.35, stoneM, LH[0], ly, LH[1], 20);
        for (let i = 0; i < 6; i++) {
          const r0 = 1.0 - i * 0.07,
            r1 = 1.0 - (i + 1) * 0.07;
          Cy(g, r1, r0, 0.6, i % 2 ? red : wht, LH[0], ly + 0.35 + i * 0.6, LH[1], 22);
        }
        sol.push([LH[0], LH[1], 1.25]);
        /*
         *  a real lighthouse front: arched wooden door in a stone frame, step, lantern,
         * porthole windows, life ring, rocks + flowers round the base
         */
        {
          const fz = LH[1] + 1.0,
            dW = M(0x9a6440, { roughness: 0.8 }),
            dD = M(0x6f4428),
            brass = M(0xffc94a, { roughness: 0.35, metalness: 0.5 }),
            metal = M(0x5a4a5e, { roughness: 0.45, metalness: 0.3 }),
            white = whiteM,
            leaf = leafA;
          const B = (w, h, d, r, m, x, y, z) => {
            const k = new T.Mesh(rbox(T, w, h, d, r, 2), m);
            k.position.set(x, y, z);
            k.castShadow = true;
            g.add(k);
            return k;
          };
          const arch = new T.Shape();
          arch.moveTo(-0.32, 0);
          arch.lineTo(-0.32, 0.72);
          arch.absarc(0, 0.72, 0.32, Math.PI, 0, true);
          arch.lineTo(0.32, 0);
          arch.lineTo(-0.32, 0);
          const fr = new T.Mesh(
            new T.ExtrudeGeometry(arch, {
              depth: 0.1,
              bevelEnabled: true,
              bevelSize: 0.05,
              bevelThickness: 0.03,
              bevelSegments: 2,
            }),
            stoneM,
          );
          fr.scale.set(1.25, 1.12, 1);
          fr.position.set(LH[0], ly + 0.35, fz - 0.06);
          g.add(fr);
          const dm = new T.Mesh(new T.ExtrudeGeometry(arch, { depth: 0.08, bevelEnabled: false }), dW);
          dm.position.set(LH[0], ly + 0.35, fz + 0.02);
          g.add(dm);
          for (const sx of [-0.16, 0, 0.16]) {
            const pl = new T.Mesh(new T.BoxGeometry(0.015, 0.95, 0.02), dD);
            pl.position.set(LH[0] + sx, ly + 0.35 + 0.48, fz + 0.1);
            g.add(pl);
          }
          for (const yy of [0.3, 0.78]) {
            const bnd = new T.Mesh(new T.BoxGeometry(0.6, 0.05, 0.025), metal);
            bnd.position.set(LH[0], ly + 0.35 + yy, fz + 0.11);
            g.add(bnd);
          }
          const kn = new T.Mesh(new T.SphereGeometry(0.035, 10, 8), brass);
          kn.position.set(LH[0] + 0.19, ly + 0.35 + 0.5, fz + 0.14);
          g.add(kn);
          const pw = new T.Mesh(
            new T.CircleGeometry(0.09, 16),
            M(0xbfe6ff, { emissive: 0x3a5a7a, emissiveIntensity: 0.2 }),
          );
          pw.position.set(LH[0], ly + 0.35 + 0.78, fz + 0.105);
          g.add(pw);
          B(0.95, 0.1, 0.4, 0.03, stoneM, LH[0], ly + 0.4, fz + 0.3);
          B(0.75, 0.1, 0.3, 0.03, stoneM, LH[0], ly + 0.3, fz + 0.5);
          const lp = new T.Group();
          const lb = new T.Mesh(new T.BoxGeometry(0.16, 0.2, 0.16), M(0x3b3f72));
          lp.add(lb);
          const lgl = new T.Mesh(
            new T.BoxGeometry(0.12, 0.14, 0.12),
            M(0xfff4c2, { emissive: 0xffc96a, emissiveIntensity: 0.9 }),
          );
          lgl.userData.glow = 1;
          lp.add(lgl);
          const lr = new T.Mesh(new T.ConeGeometry(0.13, 0.1, 4), M(0x3b3f72));
          lr.position.y = 0.15;
          lr.rotation.y = Math.PI / 4;
          lp.add(lr);
          lp.position.set(LH[0] + 0.55, ly + 1.55, fz - 0.02);
          g.add(lp);
          for (const [yy, rr] of [
            [1.75, 0.96],
            [2.95, 0.9],
          ]) {
            const a0 = 0.0;
            const pf = new T.Mesh(new T.TorusGeometry(0.13, 0.035, 8, 20), white);
            const pg = new T.Mesh(
              new T.CircleGeometry(0.12, 16),
              M(0x5d7fb8, { emissive: 0x23345a, emissiveIntensity: 0.25, roughness: 0.2 }),
            );
            for (const m of [pf, pg]) {
              m.position.set(LH[0] + Math.sin(a0) * rr, ly + yy, LH[1] + Math.cos(a0) * rr + 0.02);
              g.add(m);
            }
          }
          const ring = new T.Group();
          for (let i = 0; i < 4; i++) {
            const q = new T.Mesh(new T.TorusGeometry(0.2, 0.06, 8, 10, Math.PI / 2), i % 2 ? white : red);
            q.rotation.z = (i * Math.PI) / 2;
            ring.add(q);
          }
          ring.position.set(LH[0] - 0.62, ly + 1.35, LH[1] + 0.78);
          ring.rotation.y = -0.6;
          g.add(ring);
          for (let i = 0; i < 9; i++) {
            const a = -2.6 + i * 0.65;
            if (Math.abs(a) < 0.55) continue;
            const rk = new T.Mesh(new T.DodecahedronGeometry(0.16 + (i % 3) * 0.05, 0), stoneM);
            rk.position.set(LH[0] + Math.sin(a) * 1.45, ly + 0.08, LH[1] + Math.cos(a) * 1.45);
            rk.rotation.set(i, i * 2, 0);
            rk.scale.y = 0.7;
            g.add(rk);
          }
          for (let i = 0; i < 8; i++) {
            const a = -1.6 + i * 0.42;
            if (Math.abs(a) < 0.5) continue;
            const fl = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), M([0xe7478f, 0xffd447, 0xffffff, 0xb98be0][i % 4]));
            fl.position.set(LH[0] + Math.sin(a) * 1.32, ly + 0.12, LH[1] + Math.cos(a) * 1.32);
            g.add(fl);
            const lf = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), leaf);
            lf.scale.y = 0.5;
            lf.position.set(fl.position.x, ly + 0.05, fl.position.z);
            g.add(lf);
          }
        }
      }
      if (s >= 2) {
        const top = ly + 0.35 + 3.6;
        Cy(g, 0.95, 0.62, 0.14, wht, LH[0], top, LH[1], 22);
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * 6.283;
          Cy(g, 0.02, 0.02, 0.45, M(0x4a3a5a), LH[0] + Math.cos(a) * 0.9, top + 0.14, LH[1] + Math.sin(a) * 0.9, 5);
        }
        const rr = new T.Mesh(new T.TorusGeometry(0.9, 0.025, 6, 32), M(0x4a3a5a));
        rr.rotation.x = Math.PI / 2;
        rr.position.set(LH[0], top + 0.58, LH[1]);
        g.add(rr);
        const gl = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.8, 16, 1, true), glassM);
        gl.position.set(LH[0], top + 0.54, LH[1]);
        g.add(gl);
        Cy(g, 0.52, 0.52, 0.1, red, LH[0], top + 0.14, LH[1], 16);
      }
      if (s >= 3) {
        const top = ly + 0.35 + 3.6;
        const dome = new T.Mesh(new T.SphereGeometry(0.58, 18, 10, 0, 6.3, 0, Math.PI / 2), red);
        dome.position.set(LH[0], top + 0.94, LH[1]);
        dome.castShadow = true;
        g.add(dome);
        const ball = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), M(0xffd447));
        ball.position.set(LH[0], top + 1.55, LH[1]);
        g.add(ball);
        const lamp = new T.Mesh(
          new T.SphereGeometry(0.22, 14, 10),
          M(0xfff4c2, { emissive: 0xffd88a, emissiveIntensity: 1.2 }),
        );
        lamp.position.set(LH[0], top + 0.55, LH[1]);
        lamp.userData.glow = 1;
        g.add(lamp);
        const fadeT = cvt(8, 128, (c, w, h) => {
          const gr = c.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, 'rgba(255,255,255,0)');
          gr.addColorStop(0.75, 'rgba(255,255,255,.55)');
          gr.addColorStop(1, 'rgba(255,255,255,1)');
          c.fillStyle = gr;
          c.fillRect(0, 0, w, h);
        });
        const bm = new T.Mesh(
          new T.ConeGeometry(1.4, 13, 20, 1, true),
          new T.MeshBasicMaterial({
            color: 0xfff4c2,
            map: fadeT,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: T.AdditiveBlending,
            side: T.DoubleSide,
            fog: false,
          }),
        );
        bm.geometry.translate(0, -6.5, 0);
        bm.rotation.z = Math.PI / 2 - 0.08;
        const piv = new T.Group();
        piv.position.set(LH[0], top + 0.55, LH[1]);
        piv.add(bm);
        late.push(piv);
        api.beam = { piv, m: bm.material };
      } else api.beam = null;
    }
    if (id === 'greenhouse') {
      const gy = yAt(GH[0], GH[1]);
      const fr = M(0xfffaf2, { roughness: 0.5 });
      const W0 = 2.6,
        D0 = 1.9,
        H0 = 1.5;
      if (s >= 1) {
        const base = new T.Mesh(rbox(T, W0 + 0.2, 0.22, D0 + 0.2, 0.05, 2), stoneM);
        base.position.set(GH[0], gy + 0.11, GH[1]);
        base.castShadow = base.receiveShadow = true;
        g.add(base);
        for (const sx of [-1, -1 / 3, 1 / 3, 1])
          for (const sz of [-1, 1]) {
            const p = new T.Mesh(new T.BoxGeometry(0.07, H0, 0.07), fr);
            p.position.set(GH[0] + (sx * W0) / 2, gy + 0.22 + H0 / 2, GH[1] + (sz * D0) / 2);
            g.add(p);
          }
        for (const sz of [-1, 1]) {
          const tb = new T.Mesh(new T.BoxGeometry(W0, 0.07, 0.07), fr);
          tb.position.set(GH[0], gy + 0.22 + H0, GH[1] + (sz * D0) / 2);
          g.add(tb);
        }
        for (const sx of [-1, -1 / 3, 1 / 3, 1])
          for (const sz of [-1, 1]) {
            const rf = new T.Mesh(new T.BoxGeometry(0.07, 0.07, (D0 / 2) * 1.25), fr);
            rf.position.set(GH[0] + (sx * W0) / 2, gy + 0.22 + H0 + 0.37, GH[1] + (sz * D0) / 4);
            rf.rotation.x = sz * 0.65;
            g.add(rf);
          }
        const rg = new T.Mesh(new T.BoxGeometry(W0 + 0.1, 0.08, 0.08), fr);
        rg.position.set(GH[0], gy + 0.22 + H0 + 0.74, GH[1]);
        g.add(rg);
        sol.push(
          ...[-1, -0.33, 0.33, 1].map(k => [GH[0] + (k * W0) / 2, GH[1] - D0 / 2, 0.2]),
          [GH[0] - W0 / 2, GH[1], 0.2],
          [GH[0] + W0 / 2, GH[1], 0.2],
          [GH[0] - W0 / 2 + 0.2, GH[1] + D0 / 2, 0.2],
          [GH[0] + W0 / 2 - 0.2, GH[1] + D0 / 2, 0.2],
          [GH[0], GH[1], 0.6],
        );
      }
      if (s >= 2) {
        for (const sz of [-1, 1]) {
          const p = new T.Mesh(new T.PlaneGeometry(W0, H0), glassM);
          p.position.set(GH[0], gy + 0.22 + H0 / 2, GH[1] + (sz * D0) / 2);
          g.add(p);
          const rp = new T.Mesh(new T.PlaneGeometry(W0, (D0 / 2) * 1.25), glassM);
          rp.position.set(GH[0], gy + 0.22 + H0 + 0.37, GH[1] + (sz * D0) / 4);
          rp.rotation.x = -Math.PI / 2 + sz * (Math.PI / 2 - 0.65) * -1;
          rp.rotation.x = sz > 0 ? -0.92 : -Math.PI + 0.92;
          g.add(rp);
        }
        for (const sx of [-1, 1]) {
          const p = new T.Mesh(new T.PlaneGeometry(D0, H0), glassM);
          p.position.set(GH[0] + (sx * W0) / 2, gy + 0.22 + H0 / 2, GH[1]);
          p.rotation.y = Math.PI / 2;
          g.add(p);
        }
        const pm = M(0xd9825b);
        for (let i = 0; i < 7; i++) {
          const x = GH[0] - W0 / 2 + 0.3 + i * 0.33,
            z = GH[1] - D0 / 2 + 0.3;
          const pt = new T.Mesh(new T.CylinderGeometry(0.11, 0.08, 0.18, 10), pm);
          pt.position.set(x, gy + 0.7, z);
          g.add(pt);
          Sp(g, 0.14, i % 2 ? leafA : leafB, x, gy + 0.88, z);
          const fc = [0xe7478f, 0xffd447, 0xb98be0, 0xff8a5c, 0xffffff][i % 5];
          Sp(g, 0.06, M(fc), x + 0.05, gy + 1.0, z + 0.03);
        }
        const tbl = new T.Mesh(new T.BoxGeometry(W0 - 0.4, 0.06, 0.4), plankM);
        tbl.position.set(GH[0], gy + 0.6, GH[1] - D0 / 2 + 0.3);
        g.add(tbl);
      }
    }
    g.traverse(k => {
      if (k.isMesh && !k.material.transparent) {
        k.castShadow = true;
        k.receiveShadow = true;
      }
    });
    inkify(g, 0.01);
    for (const x of late) g.add(x);
    return g;
  }
  function troughGeo(curve, r, n) {
    const pos = [],
      idx = [];
    const segs = 9;
    const up = new T.Vector3(0, 1, 0);
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        p = curve.getPoint(t),
        tg = curve.getTangent(t);
      const side = new T.Vector3().crossVectors(tg, up).normalize();
      const nup = new T.Vector3().crossVectors(side, tg).normalize();
      for (let k = 0; k <= segs; k++) {
        const a = Math.PI * (k / segs);
        const v = p
          .clone()
          .addScaledVector(side, Math.cos(a) * r)
          .addScaledVector(nup, -Math.sin(a) * r + r * 0.35);
        pos.push(v.x, v.y, v.z);
      }
    }
    for (let i = 0; i < n; i++)
      for (let k = 0; k < segs; k++) {
        const a = i * (segs + 1) + k,
          b = a + segs + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }
  let s3cache = {};
  const s3done = id => !!s3cache[id];
  const walkAdded = {};
  function syncProj(S, day) {
    let changed = false;
    const done = {};
    for (const D of R.PROJ) done[D[0]] = R.projOf(S, D[0]).done;
    const dk = JSON.stringify(done);
    s3cache = done;
    for (const D of R.PROJ) {
      const id = D[0],
        P0 = R.projOf(S, id);
      const key = P0.s + '|' + dk;
      let o = PJ[id];
      if (!o) {
        o = PJ[id] = { key: '' };
      }
      if (o.key !== key) {
        const first = o.key === '';
        const old = o.s;
        o.key = key;
        o.s = P0.s;
        changed = true;
        if (o.g) sc.remove(o.g);
        o.g = null;
        if (o.sg) {
          root.remove(o.sg);
          o.sg = null;
        }
        o.sol = [];
        o.g = stageModel(id, P0.s, o.sol);
        o.g.userData.id = 'proj_' + id;
        const cc = id === 'bridge' ? LK : id === 'slide' ? SITES.slide : SITES[id];
        o.g.userData.cx = cc[0];
        o.g.userData.cz = cc[1];
        sc.add(o.g);
        if (o.g.userData.walk && !walkAdded[id]) {
          walkAdded[id] = 1;
          E.WALK.push(o.g.userData.walk);
        }
        if (!first && P0.s > old) {
          celebrate(id, P0.s);
          o.g.scale.y = 0.02;
          rising.push({ g: o.g, t: 0, c: cc });
        }
      }
      // the sign: what is next, or finished
      const need = D[3] && !R.projOf(S, D[3]).done;
      const st0 = D[4][P0.s];
      const sub = P0.done
        ? 'Finished!'
        : need
          ? R.byId(R.PROJ, D[3])[1] + ' first'
          : P0.d === day
            ? 'Next part tomorrow'
            : st0
              ? `${st0[2]}: ${P0.w}/${st0[0]} 🪵 ${P0.t}/${st0[1]} 🪨`
              : '';
      const sk = sub + P0.s;
      if (!P0.done && !o.sg) {
        const [sx, sz] = SIGN[id];
        o.sg = sign(root, sx, sz, D[1], sub);
        o.sk = sk;
      } else if (o.sg && o.sk !== sk) {
        signTex(o.sg, D[1], sub);
        o.sk = sk;
      }
      if (P0.done && o.sg) {
        root.remove(o.sg);
        o.sg = null;
      }
    }
    if (changed) {
      projSol = [];
      for (const D of R.PROJ) {
        const o = PJ[D[0]];
        if (!o) continue;
        projSol.push(...o.sol);
        if (o.sg) projSol.push([o.sg.position.x, o.sg.position.z, 0.18]);
      }
      rebuild(S);
    }
  }
  const rising = []; // a new part grows up out of the ground with a puff of dust, instead of popping in
  function riseTick(dt) {
    for (const r of rising.slice()) {
      r.t += dt;
      const u = Math.min(1, r.t / 1.3);
      const b = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
      r.g.scale.y = Math.max(0.02, b);
      if (r.t < 0.8 && Math.random() < dt * 14) {
        const d = el('iheart', '☁');
        d.style.color = '#f3e6d2';
        fx.push({
          d,
          t: 0,
          x: r.c[0] + (Math.random() - 0.5) * 2.4,
          z: r.c[1] + (Math.random() - 0.5) * 2.4,
          y: yAt(r.c[0], r.c[1]) + 0.2,
        });
      }
      if (u >= 1) {
        r.g.scale.y = 1;
        rising.splice(rising.indexOf(r), 1);
      }
    }
  }
  // building: hammer in hand, planks and stones fly over to the site, then the part goes up
  api.buildAdd = (pl, p) => {
    const S = st();
    const D = R.byId(R.PROJ, p);
    const P0 = R.projOf(S, p);
    if (!D || P0.done) return;
    const near = SIGN[p] && Math.hypot(pl.x - SIGN[p][0], pl.z - SIGN[p][1]) < 4 && !pl.inside && !pl.deck;
    if (!near || pl.busy) {
      send(pl, { k: 'build', p });
      return;
    }
    const c = p === 'bridge' ? LK : p === 'slide' ? SITES.slide : SITES[p];
    {
      const sg = SIGN[p],
        dx = c[0] - sg[0],
        dz = c[1] - sg[1],
        L = Math.hypot(dx, dz) || 1;
      for (const f of [1.3, 1.0, 0.7]) {
        const nx = sg[0] + (dx / L) * f + (dz / L) * 0.5,
          nz = sg[1] + (dz / L) * f - (dx / L) * 0.5;
        if (!E.hitWorld || !E.hitWorld(nx, nz, 0.25)) {
          pl.x = nx;
          pl.z = nz;
          pl.y = yAt(nx, nz);
          break;
        }
      }
    }
    /* step past the sign so it never hides you */ pl.ry = Math.atan2(c[0] - pl.x, c[1] - pl.z);
    const m = S.mats || { wood: 0, stone: 0 };
    const hm = new T.Group();
    const hd = new T.Mesh(
      new T.BoxGeometry(0.14, 0.07, 0.07),
      new T.MeshStandardMaterial({ color: 0x8a8f9c, metalness: 0.5, roughness: 0.4 }),
    );
    hd.position.y = 0.2;
    hm.add(hd);
    const hh = new T.Mesh(
      new T.CylinderGeometry(0.018, 0.018, 0.26, 8),
      new T.MeshStandardMaterial({ color: 0xc8915c }),
    );
    hh.position.y = 0.09;
    hm.add(hh);
    inkify(hm, 0.004);
    sc.add(hm);
    pl.busy = {
      k: 'hammer',
      t: 0,
      dur: 2.7,
      p,
      c,
      prop: hm,
      n: -1,
      w: Math.min(6, m.wood || 0),
      st: Math.min(4, m.stone || 0),
    };
    anim(pl, 'idle');
    hint(pl, '');
    say(`${pl.name} is building the ${D[1].toLowerCase()} 🔨`, 1800, '#42c99a');
  };
  function flyPiece(pl, b) {
    const wood = b.w > 0 ? (b.w--, 1) : b.st > 0 ? (b.st--, 0) : -1;
    if (wood < 0) return;
    const g = wood
      ? new T.Mesh(new T.BoxGeometry(0.5, 0.06, 0.12), new T.MeshStandardMaterial({ color: 0xb88552 }))
      : new T.Mesh(new T.DodecahedronGeometry(0.1), new T.MeshStandardMaterial({ color: 0x9a9aa8, roughness: 0.9 }));
    inkify(g, 0.004);
    sc.add(g);
    flying.push({
      g,
      t: 0,
      a: [pl.x, pl.y + 0.7, pl.z],
      b: [b.c[0] + (Math.random() - 0.5) * 1.5, yAt(b.c[0], b.c[1]) + 0.5, b.c[1] + (Math.random() - 0.5) * 1.5],
    });
  }
  const flying = [];
  function flyTick(dt) {
    for (const f of flying.slice()) {
      f.t += dt;
      const u = Math.min(1, f.t / 0.7);
      f.g.position.set(
        f.a[0] + (f.b[0] - f.a[0]) * u,
        f.a[1] + (f.b[1] - f.a[1]) * u + Math.sin(u * Math.PI) * 1.6,
        f.a[2] + (f.b[2] - f.a[2]) * u,
      );
      f.g.rotation.set(u * 8, u * 5, 0);
      if (u >= 1) {
        sc.remove(f.g);
        flying.splice(flying.indexOf(f), 1);
      }
    }
  }
  api.poseTick = pl => {
    const b = pl.busy;
    if (!b || b.k !== 'hammer' || !E.reach) return;
    const f = [Math.sin(pl.ry), Math.cos(pl.ry)];
    const sw = Math.abs(Math.sin((b.t * Math.PI) / 0.42));
    const t = new T.Vector3(pl.x + f[0] * 0.3, pl.y + 0.55 + sw * 0.35, pl.z + f[1] * 0.3);
    E.reach(pl, 'R', t, Math.min(1, b.t / 0.15, (b.dur - b.t) / 0.2));
    const h = E.boneOf(pl, 'hand.R');
    if (h) {
      const hp = h.getWorldPosition(new T.Vector3());
      b.prop.position.copy(hp).add(new T.Vector3(0, -0.06, 0));
      b.prop.rotation.set(-(0.3 + sw * 1.1) * 1, pl.ry, 0, 'YXZ');
    }
  };
  function celebrate(id, s) {
    const D = R.byId(R.PROJ, id);
    const P0 = R.projOf(st(), id);
    const c = SITES[id];
    const what = P0.done
      ? `The ${D[1].toLowerCase()} is finished! 🎉`
      : `${D[4][s - 1][2]} built for the ${D[1].toLowerCase()}! ✨`;
    say(what + (P0.done ? '' : ' The next part can start tomorrow.'), 4200, '#42c99a');
    sfx('buy');
    for (let k = 0; k < 10; k++) {
      const d = el('iheart', ['✦', '★', '♥'][k % 3]);
      d.style.color = ['#ffd447', '#e7478f', '#7cc3ee'][k % 3];
      fx.push({
        d,
        t: -k * 0.08,
        x: c[0] + (Math.random() - 0.5) * 3,
        y: 2 + Math.random() * 2,
        z: c[1] + (Math.random() - 0.5) * 3,
      });
    }
    for (const pl of P.values())
      if (!pl.busy && !pl.inside && Math.hypot(pl.x - c[0], pl.z - c[1]) < 9) {
        anim(pl, 'celebrate', {});
        pl.cheerT = 2;
      }
  }
  api.projAt = pl => {
    for (const D of R.PROJ) {
      const [sx, sz] = SIGN[D[0]];
      if (PJ[D[0]] && PJ[D[0]].sg && Math.hypot(pl.x - sx, pl.z - sz) < 1.3) return D[0];
    }
    return null;
  };

  /* treehouse deck, rope bridge, lookout, slide */
  const done = id => R.projOf(st(), id).done;
  function deckAt(x, z) {
    // walkable up top? returns y or null
    const dT = Math.hypot(x - TH[0], z - TH[1]);
    if (dT < 2.0 && dT > 0.62 && !(Math.abs(x - CAB.x) < CAB.w / 2 + 0.15 && Math.abs(z - CAB.z) < CAB.d / 2 + 0.15))
      return thY + DECKY;
    if (done('bridge')) {
      const ax = BR.a[0],
        az = BR.a[1],
        bx = BR.b[0],
        bz = BR.b[1],
        dx = bx - ax,
        dz = bz - az,
        L2 = dx * dx + dz * dz;
      const t = ((x - ax) * dx + (z - az) * dz) / L2;
      const px = ax + dx * t,
        pz = az + dz * t;
      if (t > -0.15 && t < 1.15 && Math.hypot(x - px, z - pz) < 0.4) {
        const tt = Math.max(0, Math.min(1, t));
        return thY + DECKY + (lkY - thY) * tt - Math.sin(tt * Math.PI) * 0.28;
      }
      const dL = Math.hypot(x - LK[0], z - LK[1]);
      if (dL < 0.98 && dL > 0.5) return lkY + DECKY;
    }
    return null;
  }
  api.deckY = (x, z) => deckAt(x, z);
  api.deckActs = pl => {
    const dd = p => Math.hypot(pl.x - p[0], pl.z - p[1]);
    if (dd([LADDER[0], LADDER[1] - 0.55]) < 0.7) return { k: 'climbdown', txt: 'Climb down' };
    if (dd(DOOR3) < 0.75) return { k: 'treein', txt: 'Go in' };
    if (done('slide') && dd([TH[0] + 1.85, TH[1] + 0.42]) < 0.7) return { k: 'slide', txt: 'Slide down!' };
    if (api.TELE && done('bridge') && dd(api.TELE) < 0.9)
      return { k: 'view', v: 'tele', txt: 'Look through the telescope' };
    return null;
  };
  api.groundActs = pl => {
    const dd = p => Math.hypot(pl.x - p[0], pl.z - p[1]);
    if (done('treehouse') && dd([LADDER[0], LADDER[1] + 0.35]) < 0.8) return { k: 'climbup', txt: 'Climb up' };
    if (done('lighthouse') && dd([LH[0], LH[1] + 1.55]) < 0.9)
      return { k: 'view', v: 'light', txt: 'Climb to the top' };
    if (done('greenhouse') && dd([GH[0], GH[1] + 1.45]) < 0.9) {
      const S = st();
      if (S.ghd !== E.day()) return { k: 'ghflower', txt: "Pick today's flower" };
    }
    if (done('gazebo') && dd(GZ) < 1.2) return { k: 'picnic', at: 'gazebo', txt: 'Have a picnic' };
    const p = api.projAt(pl);
    if (p) return { k: 'proj', p, txt: R.byId(R.PROJ, p)[1] };
    for (const o of matObjs)
      if (dd([o.x, o.z]) < 0.85) return { k: 'mat', o, txt: o.m === 'wood' ? 'Pick up wood' : 'Pick up stones' };
    for (const o of st().out || []) {
      if (o.it === 'blanket' && dd([o.x, o.z]) < 1.25) return { k: 'picnic', at: o.u, txt: 'Have a picnic' };
      if (o.it === 'ptable' && dd([o.x, o.z]) < 1.5) return { k: 'picnic', at: o.u, txt: 'Picnic at the table' };
    }
    let best = null,
      bd = 0.75;
    const tk = s0 =>
      [...P.values()].some(
        q => q !== pl && q.busy && q.busy.s && Math.hypot(q.busy.s[0] - s0.x, q.busy.s[1] - s0.z) < 0.3,
      );
    for (const s of outSeats) {
      if (tk(s)) continue;
      const d = dd(s.k === 'hammock' ? [s.x + Math.cos(s.ry) * 0.6, s.z - Math.sin(s.ry) * 0.6] : [s.x, s.z]);
      if (d < (s.k === 'hammock' ? 1.0 : bd)) {
        bd = d;
        best = s;
      }
    }
    if (best && best.k === 'hammock') {
      const o = (st().out || []).find(q => q.u === best.u);
      const [hx, hz] = rot(o, -0.62, 0),
        [fx2, fz2] = rot(o, 0.4, 0),
        [sx, sz] = rot(o, 0, 0.75);
      const ry = Math.atan2(fx2 - hx, fz2 - hz);
      const gy = yAt(o.x, o.z);
      const s = [hx, hz, ry, 'ix', 0, o.u];
      s.ix = { u: o.u, i: 0, kind: 'lie', top: gy + 0.3, stand: [sx, sz], gy: yAt(sx, sz), it: 'hammock', out: 1 };
      return { k: 'sit', s, txt: 'Lie in the hammock' };
    } // lie down in it
    if (best)
      return {
        k: 'sit',
        s: [
          best.x,
          best.z,
          best.ry,
          best.k === 'swing' ? 'swing' : 'obench',
          best.k === 'swing' ? 0.02 : best.k === 'chair' ? 0.02 : 0.0,
          best.u,
        ],
        txt: best.k === 'swing' ? 'Swing' : 'Sit',
      };
    {
      let bo = null,
        bd2 = 1.15;
      for (const o of st().out || []) {
        if (!OUSE[o.it]) continue;
        const d = dd([o.x, o.z]);
        if (d < bd2) {
          bd2 = d;
          bo = o;
        }
      }
      if (bo) {
        const U = OUSE[bo.it];
        const lit = U[1] === 'light';
        return { k: 'outuse', o: bo, txt: lit ? (lightOn(bo.u) ? 'Light off' : 'Light on') : U[0] };
      }
    } // use the garden things
    return null;
  };
  const OUSE = {
    glight: ['Light on', 'light'],
    lantern: ['Lights on', 'light'],
    birdbath: ['Fill the bird bath', 'bird'],
    statue: ['Make a wish', 'wish'],
    opond: ['Feed the fish', 'feed'],
    fbed: ['Water the flowers', 'water'],
    planter: ['Water the plants', 'water'],
    arch: ['Walk under the arch', 'arch'],
  };
  const lights = {};
  const lightOn = u => (lights[u] != null ? lights[u] : true);
  api.lightOn = lightOn;
  api.outUse = (pl, n) => {
    const o = n.o,
      k = OUSE[o.it][1];
    pl.ry = Math.atan2(o.x - pl.x, o.z - pl.z);
    const y0 = yAt(o.x, o.z);
    if (k === 'light') {
      lights[o.u] = !lightOn(o.u);
      sfx('pick');
      anim(pl, 'idle');
      E.reachOnce && E.reachOnce(pl, [o.x, y0 + (o.it === 'lantern' ? 1.0 : 0.9), o.z], 0.8);
      return;
    }
    if (k === 'water') {
      E.useTool(pl, 'can', 1.3);
      pl.cheerT = 1.2;
      setTimeout(() => E.sparkle && E.sparkle(o.x, o.z), 900);
      say(`${pl.name} watered the ${o.it === 'fbed' ? 'flowers' : 'plants'} 💧`, 1600, '#7cc3ee');
      return;
    }
    if (k === 'bird') {
      const g = outM.get(o.u) && outM.get(o.u).g;
      let b = null;
      g &&
        g.traverse(q => {
          if (q.userData.bird) b = q;
        });
      if (b) b.userData.splash = 1.6;
      E.reachOnce && E.reachOnce(pl, [o.x, y0 + 0.7, o.z], 1.1);
      for (let i = 0; i < 8; i++) {
        const d = el('iheart', '○');
        d.style.color = '#9fdcff';
        fx.push({ d, t: -i * 0.06, x: o.x + (Math.random() - 0.5) * 0.4, z: o.z, y: y0 + 0.8 });
      }
      say('Splish splash! 🐦', 1500, '#7cc3ee');
      return;
    }
    if (k === 'wish') {
      anim(pl, 'toss', {});
      pl.cheerT = 1.4;
      setTimeout(() => {
        for (let i = 0; i < 10; i++) {
          const d = el('iheart', ['✦', '★'][i % 2]);
          d.style.color = '#ffd447';
          fx.push({ d, t: -i * 0.07, x: o.x + (Math.random() - 0.5) * 0.6, z: o.z, y: y0 + 1.0 });
        }
        say(`${pl.name} made a wish ✨`, 1800, '#ffd447');
      }, 600);
      return;
    }
    if (k === 'feed') {
      E.reachOnce && E.reachOnce(pl, [o.x, y0 + 0.4, o.z], 1.0);
      for (let i = 0; i < 10; i++) {
        const d = el('iheart', '·');
        d.style.color = '#d9a35a';
        fx.push({
          d,
          t: -i * 0.07,
          x: o.x + (Math.random() - 0.5) * 0.8,
          z: o.z + (Math.random() - 0.5) * 0.5,
          y: y0 + 0.3,
        });
      }
      say('The fish gobble it up 🐟', 1600, '#7cc3ee');
      return;
    }
    if (k === 'arch') {
      const a = -(o.a != null ? (o.a * Math.PI) / 4 : ((o.r || 0) * Math.PI) / 2);
      const s = [o.x + Math.sin(a) * -1.0, o.z + Math.cos(a) * -1.0];
      pl.busy = { k: 'archwalk', t: 0, x0: pl.x, z0: pl.z, x1: s[0], z1: s[1] };
      pl.ry = Math.atan2(s[0] - pl.x, s[1] - pl.z);
      anim(pl, 'walk');
      return;
    }
  };
  // climbing, sliding: little scripted moves
  api.climb = (pl, up) => {
    const lx = LADDER[0],
      lz = LADDER[1];
    const ly = yAt(lx, lz);
    pl.busy = {
      k: 'climb',
      up,
      t: 0,
      x0: lx,
      z0: up ? lz + 0.05 : lz - 0.55,
      y0: up ? ly : thY + DECKY,
      y1: up ? thY + DECKY : ly,
    };
    pl.ry = Math.PI;
    anim(pl, 'walk');
    sfx('pick');
  };
  api.slide = pl => {
    pl.busy = { k: 'slide', t: 0 };
    anim(pl, 'sit');
    sfx('catch');
    say(`Wheee! ${pl.name} slid down`, 1600, '#ffd447');
  };
  api.moveTick = (pl, dt) => {
    const b = pl.busy;
    if (!b) return false;
    if (b.k === 'archwalk') {
      b.t += dt;
      const u = Math.min(1, b.t / 1.1);
      pl.x = b.x0 + (b.x1 - b.x0) * u;
      pl.z = b.z0 + (b.z1 - b.z0) * u;
      pl.y = yAt(pl.x, pl.z);
      pl.p.root.position.set(pl.x, pl.y, pl.z);
      pl.p.root.rotation.set(0, pl.ry, 0);
      if (u > 0.5 && !b.sp) {
        b.sp = 1;
        for (let i = 0; i < 6; i++) {
          const d = el('iheart', '✿');
          d.style.color = ['#e7478f', '#ffd447', '#b98be0'][i % 3];
          fx.push({ d, t: -i * 0.08, x: pl.x + (Math.random() - 0.5) * 0.8, z: pl.z, y: pl.y + 1.6 });
        }
      }
      if (u >= 1) {
        pl.busy = null;
        anim(pl, 'idle');
      }
      return true;
    }
    if (b.k === 'hammer') {
      b.t += dt;
      pl.p.root.position.set(pl.x, pl.y, pl.z);
      pl.p.root.rotation.set(0, pl.ry, 0);
      if (b.t > 0.25 && Math.floor(b.t / 0.42) !== b.n) {
        b.n = Math.floor(b.t / 0.42);
        sfx('pick');
        flyPiece(pl, b);
      }
      if (b.t >= b.dur) {
        pl.busy = null;
        if (b.prop) sc.remove(b.prop);
        anim(pl, 'idle');
        send(pl, { k: 'build', p: b.p });
      }
      return true;
    }
    if (b.k === 'climb') {
      b.t += dt;
      const u = Math.min(1, b.t / 1.5);
      pl.x = b.x0;
      pl.z = b.z0 + (b.up ? -0.15 : 0.15) * Math.sin(u * Math.PI) * 0;
      pl.y = b.y0 + (b.y1 - b.y0) * u;
      pl.ry = Math.PI;
      pl.p.root.position.set(pl.x, pl.y, pl.z + (b.up ? -0.1 * Math.sin(u * Math.PI) : 0));
      pl.p.root.rotation.y = pl.ry;
      if (u >= 1) {
        pl.busy = null;
        if (b.up) {
          pl.deck = 'tree';
          pl.z = LADDER[1] - 0.55;
          pl.ry = Math.PI;
        } else {
          pl.deck = null;
          pl.z = LADDER[1] + 0.45;
          pl.ry = 0;
        }
        anim(pl, 'idle');
      }
      return true;
    }
    if (b.k === 'slide') {
      b.t += dt;
      const u = Math.min(1, b.t / 1.5);
      const e = u * u * (3 - 2 * u) * 0.7 + u * 0.3;
      const p = SLIDE.getPoint(Math.min(1, e)),
        tg = SLIDE.getTangent(Math.min(1, e));
      pl.x = p.x;
      pl.z = p.z;
      pl.y = p.y - 0.02;
      pl.ry = Math.atan2(tg.x, tg.z);
      pl.p.root.position.set(pl.x, pl.y, pl.z);
      pl.p.root.rotation.y = pl.ry;
      if (u >= 1) {
        pl.deck = null;
        pl.busy = null;
        const fx0 = Math.sin(pl.ry),
          fz0 = Math.cos(pl.ry);
        pl.x += fx0 * 0.5;
        pl.z += fz0 * 0.5;
        pl.y = yAt(pl.x, pl.z);
        anim(pl, 'cheer', {});
        pl.cheerT = 1.2;
      }
      return true;
    }
    if (b.k === 'view') {
      b.t += dt;
      if (b.t > b.dur) {
        pl.busy = null;
        pl.view = null;
        anim(pl, 'idle');
        hint(pl, '');
        E.teleView && E.teleView(false);
      }
      return true;
    }
    return false;
  };
  api.view = (pl, v) => {
    const c =
      v === 'tele'
        ? { p: [LK[0] + 3.5, lkY + 10.5, LK[1] + 2.5], t: [9, 0, 3], tele: 1 }
        : { p: [LH[0] + 2, 21, LH[1] + 15], t: [-2, 0, -1] };
    pl.busy = { k: 'view', t: 0, dur: 5.5 };
    pl.view = c;
    anim(pl, 'idle');
    const r = R.rating(st());
    say(
      v === 'tele'
        ? `You can see the whole island! ${'★'.repeat(r.n)}${'☆'.repeat(5 - r.n)}`
        : `What a view from the lighthouse! ${'★'.repeat(r.n)}${'☆'.repeat(5 - r.n)}`,
      5000,
      '#7cc3ee',
    );
    hint(pl, '<i>A</i> Back');
    E.teleView && E.teleView(v === 'tele');
  };
  api.camView = () => {
    for (const pl of P.values()) if (pl.view) return pl.view;
    return null;
  };
  api.ghFlower = pl => {
    if (E.bagFull()) return;
    const r = R.seeded('gh' + E.day());
    const F = R.FLOWERS[Math.floor(r() * R.FLOWERS.length)];
    const cols = Object.keys(R.FCOL);
    const col = cols[Math.floor(r() * cols.length)];
    send(pl, { k: 'catch', t: 'flower', it: F[0], col, gh: 1 });
    anim(pl, 'cheer', {});
    pl.cheerT = 1.2;
    sfx('catch');
    say(`A ${col} ${F[1].toLowerCase()} bloomed in the greenhouse 🌸`, 2400, '#e7478f');
  };

  /* picnics */
  let picnic = null;
  api.picnic = (pl, n) => {
    const S = st(),
      d = E.day();
    const spot = n.at === 'gazebo' ? { x: GZ[0], z: GZ[1], it: 'gazebo', r: 0 } : (S.out || []).find(o => o.u === n.at);
    if (!spot) return;
    const had = S.pic && S.pic[d] && S.pic[d][pl.id],
      fruit = S.bag.find(x => x.t === 'fruit');
    if (!had && !fruit) {
      say('Bring some fruit for a picnic! Shake a tree first 🍎', 2600, '#e7478f');
      return;
    }
    if (!had) send(pl, { k: 'picnic' });
    // sit: blanket cushions, table benches, gazebo benches
    const seats =
      spot.it === 'blanket'
        ? [
            [-0.48, 0.28],
            [0.48, 0.28],
          ].map(([lx, lz]) => {
            const [x, z, a] = rot(spot, lx, lz);
            return [x, z, a + Math.PI, 'cushion', -0.16];
          })
        : spot.it === 'ptable'
          ? seatsFor(spot).map(s => [s.x, s.z, s.ry, 'obench', 0])
          : [
              [
                GZ[0] + Math.cos(-Math.PI / 2 - 0.55) * 1.3,
                GZ[1] + Math.sin(-Math.PI / 2 - 0.55) * 1.3,
                Math.PI - 0.55,
                'obench',
                0,
              ],
              [
                GZ[0] + Math.cos(-Math.PI / 2 + 0.55) * 1.3,
                GZ[1] + Math.sin(-Math.PI / 2 + 0.55) * 1.3,
                Math.PI + 0.55,
                'obench',
                0,
              ],
            ];
    const taken = [...P.values()].filter(q => q !== pl && q.busy && q.busy.s).map(q => q.busy.s);
    const s = seats.find(s0 => !taken.some(t => Math.hypot(t[0] - s0[0], t[1] - s0[1]) < 0.3)) || seats[0];
    E.sitDown(pl, s);
    if (picnic && picnic.u !== (spot.u || 'gazebo')) {
      sc.remove(picnic.g);
      picnic = null;
    }
    if (!picnic) {
      const g = foodMesh(fruit ? fruit.id : 'apple');
      const [fx0, fz0] =
        spot.it === 'blanket' ? rot(spot, 0, -0.05) : spot.it === 'ptable' ? [spot.x, spot.z] : [GZ[0], GZ[1] - 0.9];
      const fy =
        spot.it === 'blanket'
          ? yAt(fx0, fz0) + 0.03
          : spot.it === 'ptable'
            ? yAt(fx0, fz0) + 0.77
            : yAt(fx0, fz0) + 0.16;
      g.position.set(fx0, fy, fz0);
      sc.add(g);
      picnic = { u: spot.u || 'gazebo', g, t: 0 };
    }
    picnic.t = 0;
    setTimeout(() => {
      if (!had) say(`Picnic time! 🧺 ${pl.name} shared a snack · <b>+15 tokens</b>`, 3000, '#42c99a');
      else say('Another little picnic. Lavi loves this 💜', 2200, '#b98be0');
      for (let k = 0; k < 5; k++)
        fx.push({ d: el('iheart', '♥'), x: pl.x + (k - 2) * 0.25, y: 1.1, z: pl.z, t: -k * 0.15 });
      lavi.curl = pl.id;
    }, 900);
  };
  function foodMesh(fr) {
    const g = new T.Group();
    const F = R.byId(R.FRUIT, fr) || R.FRUIT[0];
    const plate = new T.Mesh(new T.CylinderGeometry(0.2, 0.16, 0.03, 20), whiteM);
    plate.position.y = 0.015;
    g.add(plate);
    for (let i = 0; i < 3; i++) {
      const f = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), M(F[3], { roughness: 0.35 }));
      f.position.set(Math.cos(i * 2.1) * 0.07, 0.07, Math.sin(i * 2.1) * 0.07);
      g.add(f);
    }
    const sw = (x, z, r) => {
      const s0 = new T.Group();
      s0.position.set(x, 0.02, z);
      s0.rotation.y = r;
      g.add(s0);
      const b1 = new T.Mesh(rbox(T, 0.16, 0.035, 0.16, 0.01, 2), M(0xf3d9a4));
      b1.position.y = 0.018;
      s0.add(b1);
      const f1 = new T.Mesh(rbox(T, 0.17, 0.02, 0.17, 0.008, 2), M(0x8fd37a));
      f1.position.y = 0.045;
      s0.add(f1);
      const b2 = b1.clone();
      b2.position.y = 0.07;
      s0.add(b2);
    };
    sw(0.32, 0.05, 0.3);
    sw(-0.3, 0.1, -0.4);
    for (const [x, z, c] of [
      [0.18, -0.28, 0xffb3d1],
      [-0.15, -0.3, 0xffd447],
    ]) {
      const cup = new T.Mesh(new T.CylinderGeometry(0.05, 0.04, 0.12, 12), M(c));
      cup.position.set(x, 0.06, z);
      g.add(cup);
      const st0 = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.12, 4), whiteM);
      st0.position.set(x + 0.02, 0.16, z);
      st0.rotation.z = 0.2;
      g.add(st0);
    }
    g.traverse(k => {
      if (k.isMesh) k.castShadow = true;
    });
    inkify(g, 0.006);
    return g;
  }

  /* island stars */
  let lastStars = null;
  function syncStars(S) {
    const r = R.rating(S);
    if (lastStars == null) {
      lastStars = r.n;
      return r;
    }
    if (r.n > lastStars) {
      const n0 = lastStars;
      lastStars = r.n;
      const pl = [...P.values()][0];
      for (let n = n0 + 1; n <= r.n; n++) if (pl && !(S.starp || {})[n]) send(pl, { k: 'starprize', n });
      starParty(r.n);
    } else lastStars = r.n;
    return r;
  }
  function starParty(n) {
    const pz = R.STARPRIZE[n];
    say(
      `<b>Our island has ${n} stars!</b> ${'★'.repeat(n)} ${pz ? `Gift: ${pz[0]} tokens + ${R.byId(R.FURN, pz[1])[1]} · ` : ''}New things in the Lavi Shop`,
      5200,
      '#ffd447',
    );
    sfx('buy');
    E.buzzAll && E.buzzAll([40, 60, 40, 60, 120]);
    for (const pl of P.values()) {
      if (!pl.busy) {
        anim(pl, 'celebrate', {});
        pl.cheerT = 2.2;
      }
      for (let k = 0; k < 14; k++) {
        const d = el('iheart', ['★', '✦', '♥'][k % 3]);
        d.style.color = ['#ffd447', '#e7478f', '#7cc3ee', '#42c99a'][k % 4];
        fx.push({
          d,
          t: -k * 0.07,
          x: pl.x + (Math.random() - 0.5) * 2.5,
          y: 1 + Math.random() * 1.5,
          z: pl.z + (Math.random() - 0.5) * 2.5,
        });
      }
    }
  }
  api.rating = () => R.rating(st());

  /* every frame */
  api.tick = (dt, night, t) => {
    placeTick(dt);
    riseTick(dt);
    flyTick(dt);
    {
      const wmg = PJ.windmill && PJ.windmill.g;
      if (wmg && wmg.userData.sails) wmg.userData.sails.rotation.z -= dt * 0.8;
      const hg = PJ.hut && PJ.hut.g;
      if (hg)
        hg.traverse(k => {
          if (k.isLight && k.userData.nightL) k.intensity = night * k.userData.nightL;
        });
    }
    for (const m of glowMats) m.emissiveIntensity = m.userData.lu && !lightOn(m.userData.lu) ? 0 : 0.5 + night * 1.6;
    for (const o of matObjs) o.g.userData.ring.material.opacity = 0.25 + Math.sin(t / 300) * 0.15;
    const tt = t / 1000;
    for (const b of birds) {
      b.position.y = 0.84 + Math.max(0, Math.sin(tt * 3.1)) * 0.05;
      b.rotation.y = Math.sin(tt * 0.7) * 0.8;
    }
    for (const sw of swings) {
      let a = Math.sin(tt * 1.3) * 0.04;
      for (const pl of P.values()) {
        const b = pl.busy;
        if (b && b.s && b.s[5] === sw.u && b.k === 'sit') {
          a = Math.sin((b.t || 0) * 2.2) * 0.32;
          b.t = (b.t || 0) + dt;
          const piv = sw.k.getWorldPosition(new T.Vector3());
          const L = 1.42;
          const ry = b.s[2];
          const off = Math.sin(a) * L,
            up = (1 - Math.cos(a)) * L;
          pl.p.root.position.set(pl.x + Math.sin(ry) * off, pl.y + up + 0.02, pl.z + Math.cos(ry) * off);
          pl.p.root.position.y = yAt(pl.x, pl.z) + 0.02 + up;
          void piv;
        }
      }
      sw.k.rotation.x = -a;
    }
    if (picnic) {
      picnic.t += dt;
      const any = [...P.values()].some(
        p => p.busy && p.busy.k === 'sit' && Math.hypot(p.x - picnic.g.position.x, p.z - picnic.g.position.z) < 2.2,
      );
      if (!any && picnic.t > 4) {
        sc.remove(picnic.g);
        picnic = null;
      }
    }
    if (api.beam) {
      api.beam.piv.rotation.y += dt * 0.8;
      api.beam.m.opacity = night * 0.22;
    }
    for (const o of Object.values(PJ))
      if (o.g)
        o.g.traverse(k => {
          if (k.userData.glow && k.material) k.material.emissiveIntensity = 0.5 + night * 1.6;
        });
  };
  api.sync = (S, day) => {
    syncOut(S);
    syncMats(S, day);
    syncProj(S, day);
    return syncStars(S);
  };
  api.troom = TROOM;
  api.LADDER = LADDER;
  api.DOOR3 = DOOR3;
  api.TH = TH;
  /* the treehouse room: a cosy log room up in the leaves */
  api.buildRoom = (IN, fairy) => {
    const TR = new T.Group();
    TR.position.set(TROOM.x, 0, 0);
    IN.add(TR);
    const TW = TROOM.w,
      TD = TROOM.d;
    const wallM = new T.MeshStandardMaterial({ roughness: 0.9 }),
      floorM = new T.MeshStandardMaterial({ roughness: 0.75 });
    const bx = (w, h, d, x, y, z, m) => {
      const k = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      k.position.set(x, y, z);
      k.castShadow = true;
      k.receiveShadow = true;
      TR.add(k);
      return k;
    };
    bx(TW, 0.2, TD, 0, -0.1, 0, floorM);
    bx(TW, 2.9, 0.2, 0, 1.45, -TD / 2 - 0.1, wallM);
    bx(0.2, 2.9, TD, -TW / 2 - 0.1, 1.45, 0, wallM);
    bx(0.2, 2.9, TD, TW / 2 + 0.1, 1.45, 0, wallM);
    const lg = M(0xc8915c),
      lgD = M(0xa8784a);
    for (const s of [-1, 1]) {
      const c = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 3.0, 10), lgD);
      c.position.set((s * TW) / 2, 1.5, -TD / 2);
      TR.add(c);
      const c2 = c.clone();
      c2.position.z = TD / 2;
      TR.add(c2);
    }
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, TW + 0.3, 8), lg);
      bm.rotation.z = Math.PI / 2;
      bm.position.set(0, 2.85, -TD / 2 + 0.6 + i * 1.2);
      TR.add(bm);
    }
    // the oak's trunk comes up through the back wall, with a branch and leaves
    const tk = new T.Mesh(new T.CylinderGeometry(0.36, 0.42, 3.0, 14), barkM);
    tk.position.set(0.9, 1.5, -TD / 2 + 0.1);
    TR.add(tk);
    const br = new T.Mesh(new T.CylinderGeometry(0.08, 0.13, 1.4, 8), barkM);
    br.position.set(0.4, 2.3, -TD / 2 + 0.3);
    br.rotation.z = 1.0;
    TR.add(br);
    for (let i = 0; i < 4; i++)
      Sp(TR, 0.18, [leafA, leafB, leafC][i % 3], -0.15 + i * 0.12, 2.6 + (i % 2) * 0.1, -TD / 2 + 0.35);
    // round window with leaves and sky
    const sky = cvt(256, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#8fd3ff');
      g.addColorStop(1, '#d8f3ff');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = ['#6cbf5a', '#58ad50', '#83cf68'][i % 3];
        c.beginPath();
        c.arc((i * 71) % w, i % 2 ? 20 + ((i * 13) % 50) : h - 30 - ((i * 17) % 40), 34, 0, 7);
        c.fill();
      }
    });
    const win = new T.Mesh(new T.CircleGeometry(0.5, 28), new T.MeshBasicMaterial({ map: sky }));
    win.position.set(-0.8, 1.7, -TD / 2 + 0.01);
    TR.add(win);
    const wr = new T.Mesh(new T.TorusGeometry(0.52, 0.06, 8, 28), whiteM);
    wr.position.copy(win.position);
    TR.add(wr);
    for (const a of [0, Math.PI / 2]) {
      const bar = new T.Mesh(new T.BoxGeometry(1.0, 0.04, 0.04), whiteM);
      bar.position.copy(win.position);
      bar.rotation.z = a;
      TR.add(bar);
    }
    const win2 = new T.Mesh(new T.CircleGeometry(0.4, 24), new T.MeshBasicMaterial({ map: sky }));
    win2.position.set(-TW / 2 + 0.01, 1.6, 0.2);
    win2.rotation.y = Math.PI / 2;
    TR.add(win2);
    const wr2 = new T.Mesh(new T.TorusGeometry(0.42, 0.05, 8, 24), whiteM);
    wr2.position.copy(win2.position);
    wr2.rotation.y = Math.PI / 2;
    TR.add(wr2);
    fairy(TR, -TW / 2 + 0.2, TW / 2 - 0.2, -TD / 2 + 0.14, 2.55);
    const rug = new T.Mesh(new T.CircleGeometry(0.85, 32), M(0xffd6e8, { roughness: 1 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(-0.2, 0.012, 0.3);
    TR.add(rug);
    const lan = new T.Mesh(
      new T.SphereGeometry(0.12, 12, 10),
      M(0xfff1c2, { emissive: 0xffc46a, emissiveIntensity: 1 }),
    );
    lan.position.set(-1.4, 2.3, 0.4);
    TR.add(lan);
    rope(TR, [-1.4, 2.42, 0.4], [-1.4, 2.85, 0.4], 0.01);
    const pl = new T.PointLight(0xffd59a, 2.2, 8, 1.4);
    pl.position.set(0, 2.3, 0);
    TR.add(pl);
    // outside: leaves all round and the ground far below, so it feels up high
    const below = new T.Mesh(new T.CircleGeometry(30, 32), M(0x74b957, { roughness: 1 }));
    below.rotation.x = -Math.PI / 2;
    below.position.y = -DECKY - 2.5;
    TR.add(below);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.283,
        r = 3.8 + (i % 3) * 0.9;
      const z = Math.sin(a) * r * 0.9 - 0.6,
        y = -1.5 + (i % 5) * 0.9;
      if (z > -1.2 && y > -1.6) continue;
      /* nothing between the camera and the room */ Sp(
        TR,
        0.9 + (i % 4) * 0.3,
        [leafA, leafB, leafC][i % 3],
        Math.cos(a) * r,
        z > -1.2 ? -2.6 : y,
        z,
      );
    }
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      Sp(TR, 1.4, [leafA, leafB][i % 2], Math.cos(a) * 9, -DECKY - 1.6, Math.sin(a) * 7 - 3);
    }
    const sill = new T.Mesh(new T.BoxGeometry(TW + 0.5, 0.22, 0.5), lgD);
    sill.position.set(0, -0.08, TD / 2 + 0.2);
    TR.add(sill);
    const sup = new T.Mesh(new T.CylinderGeometry(0.25, 0.3, DECKY + 2, 10), barkM);
    sup.position.set(0, -DECKY / 2 - 1.1, -0.4);
    TR.add(sup);
    inkify(TR, 0.01);
    api.troomMats = { wallM, floorM };
    return TR;
  };
  return api;
}
