/*
 *  soft rounded furniture (instead of the blocky low-poly models): built from rounded boxes,
 * fabric in the chosen colour, wood that can be painted
 */
export function rbox(T, w, h, d, r, seg) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  seg = seg || 4;
  const g = new T.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
  const p = g.getAttribute('position'),
    v = new T.Vector3(),
    c = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(
      Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)),
      Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)),
      Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)),
    );
    const o = v.clone().sub(c);
    if (o.lengthSq() > 1e-9) o.setLength(r);
    v.copy(c).add(o);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
export const TEX = {}; /* textures from the adventure game (fabric weave, wood grain), set by the engine */
function texd(t, rep) {
  if (!t) return null;
  const c = t.clone();
  c.repeat.set(rep, rep);
  c.needsUpdate = true;
  return c;
}
export const SOFT = new Set([
  'sofacorner',
  'sofa',
  'sofalong',
  'ottoman',
  'armchair',
  'loungechair',
  'relax',
  'designsofa',
  'bed',
  'bedsingle',
  'shelf',
  'shelflow',
  'cabinet',
  'coffee',
  'tableround',
  'side',
  'sidedrawers',
  'chair',
  'chairround',
  'desk',
  'tvcab',
]);
export function softFurn(T, it, col, def) {
  const g = new T.Group();
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o || {}));
  const FX = () => (TEX.fab ? { normalMap: texd(TEX.fab, 3), normalScale: new T.Vector2(0.55, 0.55) } : {}),
    WX = () =>
      TEX.wood ? { map: texd(TEX.wood, 1), normalMap: texd(TEX.woodN, 1), normalScale: new T.Vector2(0.35, 0.35) } : {};
  const fab = M(col || def || '#b98be0', Object.assign({ roughness: 0.95 }, FX())),
    fab2 = M(
      new T.Color(col || def || '#b98be0').lerp(new T.Color('#ffffff'), 0.35),
      Object.assign({ roughness: 0.95 }, FX()),
    );
  const woodC = !def && col ? col : '#c8915c';
  const wood = M(woodC, Object.assign({ roughness: 0.6 }, WX())),
    woodD = M(new T.Color(woodC).multiplyScalar(0.82), Object.assign({ roughness: 0.6 }, WX())),
    knob = M(0xffd447, { metalness: 0.4, roughness: 0.3 });
  const B = (w, h, d, r, m, x, y, z, ry, rx) => {
    const b = new T.Mesh(rbox(T, w, h, d, r), m);
    b.position.set(x, y, z);
    if (ry) b.rotation.y = ry;
    if (rx) b.rotation.x = rx;
    b.castShadow = b.receiveShadow = true;
    g.add(b);
    return b;
  };
  const leg = (x, z, h, r) => {
    const l = new T.Mesh(new T.CylinderGeometry(r || 0.035, (r || 0.035) * 0.75, h, 10), woodD);
    l.position.set(x, h / 2, z);
    l.castShadow = true;
    g.add(l);
  };
  const pillow = (x, y, z, s, m, rx) => {
    const p = new T.Mesh(rbox(T, 0.42 * s, 0.36 * s, 0.14 * s, 0.07 * s), m);
    p.position.set(x, y, z);
    p.rotation.x = rx || -0.22;
    p.castShadow = true;
    g.add(p);
  };
  const books = (x0, x1, y, z) => {
    const cs = [0xe7478f, 0x7cc3ee, 0xffd447, 0x8e63d2, 0x42c99a, 0xff8a5c, 0xfff4e8];
    let x = x0,
      k = 0;
    while (x < x1 - 0.06) {
      const w = 0.05 + (k % 3) * 0.015,
        h = 0.2 + ((k * 7) % 5) * 0.025;
      const b = new T.Mesh(rbox(T, w, h, 0.2, 0.012, 2), M(cs[k % cs.length], { roughness: 0.7 }));
      b.position.set(x + w / 2, y + h / 2, z);
      if (k % 6 === 5) b.rotation.z = 0.2;
      g.add(b);
      x += w + 0.008;
      k++;
    }
  };
  const sofa = (w, round, nC) => {
    const sr = round ? 0.16 : 0.1;
    leg(-w / 2 + 0.12, 0.32, 0.12);
    leg(w / 2 - 0.12, 0.32, 0.12);
    leg(-w / 2 + 0.12, -0.32, 0.12);
    leg(w / 2 - 0.12, -0.32, 0.12);
    B(w, 0.3, 0.86, sr, fab, 0, 0.27, 0);
    const n = nC || Math.max(1, Math.round((w - 0.4) / 0.62)),
      cw = (w - 0.42) / n;
    for (let i = 0; i < n; i++) B(cw - 0.03, 0.16, 0.66, 0.07, fab2, -w / 2 + 0.21 + cw * (i + 0.5), 0.5, 0.06);
    B(w - 0.1, 0.52, 0.24, round ? 0.12 : 0.09, fab, 0, 0.62, -0.3, 0, -0.1);
    for (const s of [-1, 1]) B(0.22, 0.42, 0.86, round ? 0.11 : 0.08, fab, s * (w / 2 - 0.11), 0.5, 0);
    for (let i = 0; i < Math.min(n, 3); i++)
      pillow(
        -w / 2 + 0.21 + cw * (i + 0.5),
        0.72,
        -0.14,
        0.85,
        M([0xfff4e8, 0xffd447, 0xe7478f, 0x7cc3ee][((i + w * 10) | 0) % 4], { roughness: 0.95 }),
      );
  };
  switch (it) {
    case 'sofacorner': {
      /* soft L sofa: long part along x (back at -z), short part coming forward on the right (back at +x) */
      B(2.0, 0.3, 0.86, 0.1, fab, 0, 0.27, 0);
      B(0.86, 0.3, 1.0, 0.1, fab, 0.57, 0.27, 0.93);
      for (const x of [-0.62, -0.02]) B(0.58, 0.16, 0.66, 0.07, fab2, x, 0.5, 0.06);
      B(0.66, 0.16, 0.66, 0.07, fab2, 0.5, 0.5, 0.06);
      B(0.66, 0.16, 0.9, 0.07, fab2, 0.5, 0.5, 0.86);
      B(1.9, 0.52, 0.24, 0.09, fab, -0.05, 0.62, -0.3, 0, -0.1);
      const bk = B(1.86, 0.52, 0.24, 0.09, fab, 0.89, 0.62, 0.5, Math.PI / 2);
      bk.rotation.z = 0.1;
      B(0.22, 0.42, 0.86, 0.08, fab, -0.89, 0.5, 0);
      B(0.86, 0.42, 0.22, 0.08, fab, 0.57, 0.5, 1.32);
      for (const [x, z] of [
        [-0.88, 0.32],
        [-0.88, -0.32],
        [0.88, -0.32],
        [0.2, 1.32],
        [0.92, 1.32],
        [0.2, 0.32],
      ])
        leg(x, z, 0.12);
      pillow(-0.62, 0.72, -0.14, 0.85, M(0xfff4e8, { roughness: 0.95 }));
      pillow(-0.02, 0.72, -0.14, 0.85, M(0xffd447, { roughness: 0.95 }));
      {
        const p2 = new T.Mesh(rbox(T, 0.42 * 0.85, 0.36 * 0.85, 0.14 * 0.85, 0.06), M(0xe7478f, { roughness: 0.95 }));
        p2.position.set(0.72, 0.72, 0.86);
        p2.rotation.set(0, Math.PI / 2, 0.22);
        g.add(p2);
      }
      break;
    }
    case 'sofa':
      sofa(1.8);
      break;
    case 'sofalong':
      sofa(2.5);
      break;
    case 'designsofa':
      sofa(2.0, true, 2);
      break;
    case 'armchair':
      sofa(1.0, true, 1);
      break;
    case 'loungechair':
    case 'relax': {
      sofa(0.95, false, 1);
      g.children.forEach(m => {
        if (m.position.y > 0.55 && m.position.z < -0.2) m.rotation.x = -0.32;
      });
      if (it === 'relax') {
        B(0.6, 0.14, 0.5, 0.06, fab2, 0, 0.3, 0.72);
        leg(-0.22, 0.9, 0.16);
        leg(0.22, 0.9, 0.16);
      }
      break;
    }
    case 'ottoman': {
      B(0.78, 0.38, 0.78, 0.16, fab, 0, 0.24, 0);
      for (const [x, z] of [
        [-0.18, -0.18],
        [0.18, -0.18],
        [-0.18, 0.18],
        [0.18, 0.18],
        [0, 0],
      ]) {
        const t = new T.Mesh(new T.SphereGeometry(0.025, 8, 6), fab2);
        t.position.set(x, 0.43, z);
        g.add(t);
      }
      leg(-0.28, 0.28, 0.06);
      leg(0.28, 0.28, 0.06);
      leg(-0.28, -0.28, 0.06);
      leg(0.28, -0.28, 0.06);
      break;
    }
    case 'bed':
    case 'bedsingle': {
      const w = it === 'bed' ? 1.7 : 1.05;
      B(w, 0.26, 2.0, 0.06, wood, 0, 0.2, 0);
      B(w - 0.06, 0.22, 1.9, 0.1, M(0xfffaf3, { roughness: 0.95 }), 0, 0.43, 0.02);
      B(w + 0.06, 0.95, 0.12, 0.1, fab, 0, 0.52, -1.02);
      B(w + 0.06, 0.4, 0.1, 0.08, wood, 0, 0.26, 1.0);
      B(w - 0.02, 0.09, 1.15, 0.045, fab, 0, 0.55, 0.38);
      B(w - 0.02, 0.1, 0.22, 0.05, fab2, 0, 0.57, -0.12);
      for (let i = 0; i < (it === 'bed' ? 2 : 1); i++)
        B(0.55, 0.14, 0.34, 0.07, M(0xffffff, { roughness: 0.95 }), it === 'bed' ? (i - 0.5) * 0.7 : 0, 0.6, -0.72);
      for (const s of [-1, 1]) for (const z of [-0.9, 0.9]) leg(s * (w / 2 - 0.06), z, 0.1);
      break;
    }
    case 'shelf':
    case 'shelflow': {
      const h = it === 'shelf' ? 1.6 : 0.85,
        n = it === 'shelf' ? 4 : 2,
        w = 1.0;
      for (const s of [-1, 1]) B(0.06, h, 0.34, 0.025, wood, s * (w / 2 - 0.03), h / 2, 0);
      B(w, 0.05, 0.34, 0.02, wood, 0, h - 0.025, 0);
      B(w - 0.1, h - 0.05, 0.02, 0.01, woodD, 0, h / 2, -0.16);
      for (let i = 0; i < n; i++) {
        const y = 0.04 + (i * (h - 0.06)) / n;
        B(w - 0.1, 0.04, 0.32, 0.015, wood, 0, y, 0);
        books(-w / 2 + 0.1, i % 2 ? w / 2 - 0.35 : w / 2 - 0.1, y + 0.02, 0.02);
        if (i % 2) {
          const pt = new T.Mesh(new T.CylinderGeometry(0.07, 0.055, 0.12, 12), M(0xd9825b));
          pt.position.set(w / 2 - 0.2, y + 0.08, 0);
          g.add(pt);
          const lf = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), M(0x5fae48, { roughness: 0.9 }));
          lf.position.set(w / 2 - 0.2, y + 0.2, 0);
          g.add(lf);
        }
      }
      break;
    }
    case 'cabinet':
    case 'tvcab':
    case 'sidedrawers': {
      const [w, h, d] = it === 'cabinet' ? [0.9, 1.6, 0.45] : it === 'tvcab' ? [1.3, 0.5, 0.42] : [0.5, 0.5, 0.42];
      B(w, h - 0.06, d, 0.05, wood, 0, (h - 0.06) / 2 + 0.06, 0);
      for (const s of [-1, 1]) for (const z of [-1, 1]) leg(s * (w / 2 - 0.06), z * (d / 2 - 0.06), 0.07);
      if (it === 'sidedrawers')
        for (let i = 0; i < 2; i++) {
          B(w - 0.08, (h - 0.16) / 2 - 0.02, 0.03, 0.02, woodD, 0, 0.1 + (i + 0.5) * ((h - 0.1) / 2), d / 2);
          const k = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), knob);
          k.position.set(0, 0.1 + (i + 0.5) * ((h - 0.1) / 2), d / 2 + 0.03);
          g.add(k);
        }
      else
        for (const s of [-1, 1]) {
          B(w / 2 - 0.05, h - 0.16, 0.03, 0.02, woodD, (s * w) / 4, (h + 0.06) / 2, d / 2);
          const k = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), knob);
          k.position.set(s * 0.06, (h + 0.06) / 2, d / 2 + 0.03);
          g.add(k);
        }
      break;
    }
    case 'coffee': {
      B(1.1, 0.07, 0.62, 0.035, wood, 0, 0.4, 0);
      B(0.98, 0.04, 0.5, 0.02, woodD, 0, 0.14, 0);
      for (const s of [-1, 1]) for (const z of [-1, 1]) leg(s * 0.48, z * 0.24, 0.4, 0.035);
      const bw = new T.Mesh(new T.CylinderGeometry(0.11, 0.08, 0.08, 14), M(0xfff4e8));
      bw.position.set(0.25, 0.47, 0);
      g.add(bw);
      break;
    }
    case 'tableround': {
      const t = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.06, 32), wood);
      t.position.y = 0.74;
      g.add(t);
      const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.72, 12), woodD);
      p.position.y = 0.37;
      g.add(p);
      const f = new T.Mesh(new T.CylinderGeometry(0.28, 0.3, 0.05, 24), woodD);
      f.position.y = 0.025;
      g.add(f);
      break;
    }
    case 'side': {
      B(0.48, 0.05, 0.48, 0.025, wood, 0, 0.47, 0);
      B(0.4, 0.12, 0.4, 0.03, woodD, 0, 0.38, 0);
      for (const s of [-1, 1]) for (const z of [-1, 1]) leg(s * 0.19, z * 0.19, 0.45, 0.025);
      const k = new T.Mesh(new T.SphereGeometry(0.022, 10, 8), knob);
      k.position.set(0, 0.38, 0.215);
      g.add(k);
      break;
    }
    case 'chair':
    case 'chairround': {
      const round = it === 'chairround';
      for (const s of [-1, 1]) for (const z of [-1, 1]) leg(s * 0.18, z * 0.18, 0.45, 0.025);
      if (round) {
        const s = new T.Mesh(new T.CylinderGeometry(0.27, 0.25, 0.08, 24), wood);
        s.position.y = 0.48;
        g.add(s);
      } else B(0.48, 0.06, 0.46, 0.025, wood, 0, 0.47, 0);
      B(0.44, 0.1, 0.42, 0.05, round ? fab2 : fab, 0, 0.55, 0.02);
      B(0.46, 0.5, 0.05, 0.025, wood, 0, 0.78, -0.22, 0, -0.08);
      if (!round) B(0.4, 0.32, 0.08, 0.04, fab, 0, 0.8, -0.18, 0, -0.08);
      break;
    }
    case 'desk': {
      B(1.3, 0.06, 0.62, 0.03, wood, 0, 0.74, 0);
      B(0.42, 0.66, 0.56, 0.04, woodD, 0.42, 0.38, 0);
      for (const s of [-1, 1]) {
        if (s > 0) continue;
        leg(-0.6, 0.26, 0.72, 0.03);
        leg(-0.6, -0.26, 0.72, 0.03);
      }
      for (let i = 0; i < 3; i++) {
        const k = new T.Mesh(new T.SphereGeometry(0.022, 10, 8), knob);
        k.position.set(0.42, 0.18 + i * 0.2, 0.3);
        g.add(k);
      }
      break;
    }
  }
  return g;
}
/* isl-r5t smooth parasol canopy: a gently domed lathe with a scalloped hem (the old 12-16 sided cones showed flat panels) */
export function canopy(T, R, H, n) {
  n = n || 12;
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const p = i / 14;
    pts.push(
      new T.Vector2(
        Math.max(0.001, R * Math.pow(Math.cos((p * Math.PI) / 2), 0.85)),
        H * Math.sin((p * Math.PI) / 2) - H,
      ),
    );
  }
  pts.reverse();
  const g = new T.LatheGeometry(pts, n * 8);
  const pa = g.getAttribute('position'),
    uv = g.getAttribute('uv');
  for (let i = 0; i < pa.count; i++) {
    const v = uv.getY(i);
    if (v > 0.9) {
      const a = Math.atan2(pa.getZ(i), pa.getX(i));
      pa.setY(i, pa.getY(i) + Math.abs(Math.sin((a * n) / 2)) * 0.06 * R * (v - 0.9) * 10 - 0.03 * R);
    }
  }
  g.computeVertexNormals();
  g.translate(0, H, 0);
  return g;
}
