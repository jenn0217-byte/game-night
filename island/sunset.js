// Sunset Isle: a second island out at sea, reached by boat from the pier, plus the waterfall cave.
// Both live in the same scene as Lavi Island, far away: Sunset Isle around x = SX, the cave around x = CX.
// Terrain functions here are pure (world x, z in, height out) so world.js can hand them to the engine.
export const SX = 120,
  SZ = 0; // Sunset Isle centre
export const CX = 500,
  CZ = 0; // the cave, far away like the house room
export const S_IW = 22,
  S_ID = 16; // half size of Sunset Isle
export const HH = 2.4; // the big hill
export const HILL = [-1, -7.5, 7.4, 4.6]; // centre u,v + radii (local)
export const LAG = [1.6, -1.0, 2.0]; // lagoon under the waterfall (local)
export const FALLS = [1.15, 1.5]; // waterfall: local u, width
export const MOUTH = [-0.55, 0]; // cave mouth: local u (v from the cliff)
export const SPRING = [9.6, -2.6, 1.25]; // hot spring (local, raised stone pool)
export const DOCK = [-21, 4]; // where the dock meets the beach (local)
export const TIDE = [
  [18.4, -3.4, 1.0],
  [19.6, 0.4, 0.85],
  [18.0, 3.4, 0.95],
];
export const RAMP = { u0: 6.2, u1: 10.6, v0: -8.7, v1: -6.1 }; // the slope up the hill (stone steps go here)
export const SPOND = [-0.4, -8.6, 1.05]; // little spring pool on top
export const CAVE_R = 7.2,
  CPOOL = [2.6, -1.6, 2.1]; // cave floor radius, cave pool (local to CX, CZ)
const sst = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const L = (x, z) => [x - SX, z - SZ];
export const W = (u, v) => [u + SX, v + SZ];
export function where(x) {
  return x > 450 ? 'cave' : x > 70 ? 'sunset' : 'home';
}
// island shape: a soft rounded blob
export function sIsl(x, z) {
  const u = x - SX,
    v = z - SZ;
  const a = Math.atan2(v, u);
  const w = 1 + 0.045 * Math.sin(3 * a + 0.6) + 0.03 * Math.sin(5 * a + 2.1);
  return Math.pow(Math.pow(Math.abs(u / S_IW), 2.3) + Math.pow(Math.abs(v / S_ID), 2.3), 1 / 2.3) / w;
}
export function hillE(u, v) {
  return Math.hypot((u - HILL[0]) / HILL[2], (v - HILL[1]) / HILL[3]);
}
export function cliffV(u) {
  // the south cliff line of the hill at this u (where the slope starts)
  const t = (u - HILL[0]) / HILL[2];
  return HILL[1] + HILL[3] * Math.sqrt(Math.max(0, 1 - t * t));
}
export function sHAt(x, z) {
  const u = x - SX,
    v = z - SZ,
    d = sIsl(x, z);
  let h;
  if (d < 0.9) h = 0.08 * sst(0.86, 0.7, d);
  else h = -0.55 * sst(0.9, 1.02, d); // gentle beach up to a low grassy middle
  // the hill: plateau with steep sides (cliffs you can't walk up)
  const e = hillE(u, v);
  let hh = HH * sst(1.07, 0.97, e);
  // the slope on the east side (walkable; blocked by rocks until the steps are built)
  if (v > RAMP.v0 && v < RAMP.v1 && u > RAMP.u0 - 0.4 && u < RAMP.u1) {
    const side = Math.min(sst(RAMP.v0, RAMP.v0 + 0.22, v), sst(RAMP.v1, RAMP.v1 - 0.22, v));
    const rh = HH * Math.max(0, Math.min(1, (RAMP.u1 - u) / (RAMP.u1 - RAMP.u0 - 0.6)));
    hh = Math.max(hh, rh * side);
  }
  h += hh * sst(0.94, 0.82, d);
  // spring pool on top + the stream to the falls
  {
    const pd = Math.hypot(u - SPOND[0], v - SPOND[1]);
    if (pd < SPOND[2] + 0.5) h -= 0.5 * sst(SPOND[2] + 0.5, SPOND[2] - 0.2, pd);
  }
  if (e < 1 && v > SPOND[1] && u > -0.6 && u < 2.6) {
    const cu = SPOND[0] + (FALLS[0] - SPOND[0]) * Math.min(1, (v - SPOND[1]) / (cliffV(FALLS[0]) - SPOND[1]));
    if (Math.abs(u - cu) < 0.75) h -= 0.32 * sst(0.75, 0.35, Math.abs(u - cu));
  }
  // lagoon under the falls
  {
    const pd = Math.hypot(u - LAG[0], v - LAG[1]);
    if (pd < LAG[2] + 0.7) h = Math.min(h, h - 0.75 * sst(LAG[2] + 0.7, LAG[2] - 0.3, pd));
  }
  // rock pools on the east beach
  for (const [tu, tv, tr] of TIDE) {
    const pd = Math.hypot(u - tu, v - tv);
    if (pd < tr + 0.4) h -= 0.5 * sst(tr + 0.4, tr - 0.2, pd);
  }
  if (d >= 1.02) h = -0.55 - 0.31 * sst(1.02, 1.3, d);
  return h;
}
// the cave: a round room with a pool, walls all round
export function cIsl(x, z) {
  const u = x - CX,
    v = z - CZ;
  return Math.hypot(u / CAVE_R, v / (CAVE_R * 0.82));
}
export function cHAt(x, z) {
  const u = x - CX,
    v = z - CZ;
  let h = 0;
  const pd = Math.hypot(u - CPOOL[0], v - CPOOL[1]);
  if (pd < CPOOL[2] + 0.5) h -= 0.7 * sst(CPOOL[2] + 0.5, CPOOL[2] - 0.3, pd);
  return h;
}
export function waterKind(x, z) {
  if (x > 450) return 'cave';
  const u = x - SX,
    v = z - SZ;
  if (Math.hypot(u - LAG[0], v - LAG[1]) < LAG[2] + 0.5) return 'lagoon';
  for (const [tu, tv, tr] of TIDE) if (Math.hypot(u - tu, v - tv) < tr + 0.3) return 'tide';
  return 'isle';
}

/* drawing */
export async function dressSunset(E) {
  const { T, sc, WORLD, put, inkify, cvt, BGU, hAt } = E;
  const out = { ticks: [] };
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o || {}));
  const rnd = (() => {
    let s = 91;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  const P = (u, v) => [u + SX, v + SZ];
  const rnd2 = (() => {
    let s = 4471;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })(); // d detail pass: own random stream so the old layout stays put
  const nzI = (x, y, z) =>
    Math.sin(x * 1.7 + Math.sin(z * 1.3) * 1.5) * 0.5 +
    Math.sin(z * 2.3 - y * 1.1 + Math.sin(x * 0.9)) * 0.3 +
    Math.sin(x * 4.1 + y * 3.7 - z * 2.9) * 0.2;
  const weld = g => {
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    return BGU.mergeVertices(g, 1e-4);
  }; // smooth rounded rocks (welded, smooth shading)
  const rockI = (r, seed, det, a) => {
    const g = weld(new T.IcosahedronGeometry(r, det == null ? (r > 0.45 ? 3 : 2) : Math.min(3, det + 1)));
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const k = 1 + (a || 0.2) * nzI(x * 3 + seed, y * 3, z * 3 - seed);
      p.setXYZ(i, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    return g;
  };
  const rockMI = [0xc9b8a0, 0xb8a48e, 0xa89888, 0xd4c4ac, 0x9c8a7e].map(
    c => new T.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: false }),
  );
  const kTmp = new T.Color();
  const glowI = cvt(64, 64, c => {
    const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr;
    c.fillRect(0, 0, 64, 64);
  });
  // sandy paths between the places (local u,v polylines)
  const PATHS = [
    [
      [-19.6, 4],
      [-12, 3.2],
      [-6, 2.6],
      [-2.4, 1.6],
      [-1.6, -0.6],
    ],
    [
      [-12, 3.2],
      [-14.2, 6.2],
    ],
    [
      [-6, 2.6],
      [-1, 3.4],
      [4, 3.2],
      [8, 1.0],
      [9.2, -0.9],
    ],
    [
      [8, 1.0],
      [11.6, -3.6],
      [12.2, -6.6],
    ],
    [
      [4, 3.2],
      [7, 6.4],
      [8.6, 7.9],
    ],
  ];
  const pathD = (u, v) => {
    let best = 9;
    for (const L of PATHS)
      for (let i = 0; i < L.length - 1; i++) {
        const [a, b] = L[i],
          [c, d] = L[i + 1];
        const dx = c - a,
          dy = d - b,
          t = Math.max(0, Math.min(1, ((u - a) * dx + (v - b) * dy) / (dx * dx + dy * dy)));
        best = Math.min(best, Math.hypot(u - a - dx * t, v - b - dy * t));
      }
    return best;
  };
  /* ground */
  const GW = 66,
    GD = 52,
    NX = 330,
    NZ = 260;
  const gg = new T.PlaneGeometry(GW, GD, NX, NZ);
  gg.rotateX(-Math.PI / 2);
  gg.translate(SX, 0, SZ);
  const pa = gg.attributes.position,
    cols = [];
  for (let i = 0; i < pa.count; i++) pa.setY(i, Math.max(-0.84, sHAt(pa.getX(i), pa.getZ(i))));
  const SAND = new T.Color(0xf6e2b0),
    WET = new T.Color(0xd9c08a),
    G1 = new T.Color(0x5fb34a),
    G2 = new T.Color(0x9ad35a),
    R1 = new T.Color(0xd98a5a),
    R2 = new T.Color(0xb8664a),
    R3 = new T.Color(0xe8b07a),
    TOP = new T.Color(0x6cc24e),
    k = new T.Color();
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i),
      z = pa.getZ(i),
      h = pa.getY(i),
      u = x - SX,
      v = z - SZ,
      d = sIsl(x, z);
    const e = 0.12;
    const sl =
      Math.abs(sHAt(x + e, z) - sHAt(x - e, z)) / (2 * e) + Math.abs(sHAt(x, z + e) - sHAt(x, z - e)) / (2 * e);
    const n =
      0.5 + 0.25 * Math.sin(u * 0.5 + Math.sin(v * 0.4) * 2) + 0.25 * Math.sin(u * 1.7 - v * 1.3) * Math.sin(v * 2.1);
    if (d > 0.8 || h < 0.02) {
      k.copy(SAND).lerp(WET, Math.max(0, Math.min(1, (0.05 - h) * 3)));
      k.multiplyScalar(0.96 + 0.08 * n);
    } else {
      k.copy(G1).lerp(G2, Math.min(1, Math.max(0, n * 0.9 + (h > 2 ? -0.2 : 0))));
      if (d > 0.74) k.lerp(SAND, (d - 0.74) / 0.06);
    }
    if (sl > 1.1 && h > 0.15 && h < HH - 0.55) {
      const b = Math.sin(h * 7.5);
      k.copy(b > 0.3 ? R1 : b < -0.4 ? R2 : R3);
      k.multiplyScalar(0.92 + 0.1 * n);
    } // banded sandstone cliffs
    else if (sl > 0.55 && h > 0.15 && h < HH - 0.55) k.lerp(R3, 0.35);
    else if (sl > 0.55 && h >= HH - 0.55)
      k.lerp(new T.Color(0x3f8a3c), 0.5); /* hilltop dips stay grassy (no red smears) */
    if (h > HH - 0.25 && sl < 0.5) k.copy(TOP).lerp(G2, n * 0.6);
    {
      const pdp = pathD(u, v) + 0.12 * Math.sin(u * 3.1 + v * 2.3);
      if (h > 0.02 && h < HH - 0.5 && sl < 0.5 && pdp < 0.75) {
        k.lerp(new T.Color(0xe8d2a0), Math.min(1, (0.75 - pdp) * 3.2));
        if (pdp < 0.5) k.multiplyScalar(0.97 + 0.05 * Math.sin(u * 9) * Math.sin(v * 8));
      }
    } // sandy paths
    if (d <= 0.8 && h > 0.02 && h < 0.3 && sl < 0.4)
      k.lerp(new T.Color(0x4f9a40), Math.max(0, Math.sin(u * 0.9 + 1) * Math.sin(v * 1.1) - 0.55) * 0.6);
    {
      const eh = Math.hypot((u - HILL[0]) / HILL[2], (v - HILL[1]) / HILL[3]);
      if (eh > 1.0 && eh < 1.3 && h < 0.6 && h > 0.02) k.multiplyScalar(0.8 + 0.2 * Math.min(1, (eh - 1.0) / 0.3));
    } // soft shade where the cliff meets the grass
    if (h < -0.4) k.lerp(new T.Color(0x2f9fbc), Math.min(1, (-0.4 - h) / 0.44)); // deep water fades into the sea floor
    {
      const pd = Math.hypot(u - SPOND[0], v - SPOND[1]) - SPOND[2];
      if (pd < 1.1 && h > HH - 1.0) {
        k.copy(TOP).lerp(G2, n * 0.6);
        if (pd < 0.25) k.lerp(new T.Color(0xa8a290), Math.min(1, (0.25 - pd) * 3));
      }
    } // hill pond banks
    cols.push(k.r, k.g, k.b);
  }
  gg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  gg.computeVertexNormals();
  const ground = new T.Mesh(
    gg,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, map: E.grainTex ? E.grainTex() : null }),
  );
  ground.receiveShadow = true;
  WORLD.add(ground);
  /* isl-s2d: a real rock face round the hill (layers, ledges, cracks) instead of stretched ground colour */
  {
    const NA = 300,
      NJ = 30;
    const pos = [],
      col = [],
      idx = [],
      keepA = [];
    const C1 = new T.Color(0xd98a5a),
      C2 = new T.Color(0xb8664a),
      C3 = new T.Color(0xe8b07a),
      C4 = new T.Color(0xf0c890),
      CK = new T.Color(0x7a4a3a),
      GR = new T.Color(0x6cc24e),
      kc = new T.Color();
    const skip = th => {
      const t = Math.atan2(Math.sin(th), Math.cos(th));
      return Math.abs(t) < 0.36 || (t > 1.19 && t < 1.66);
    }; /* gap only where the falls + mouth are */
    for (let i = 0; i <= NA; i++) {
      const th = (i / NA) * 6.283;
      keepA.push(!skip(th));
      for (let j = 0; j <= NJ; j++) {
        const t = j / NJ;
        const e = 1.075 - 0.105 * t;
        const n = nzI(Math.cos(th) * 4, t * 3, Math.sin(th) * 4),
          n2 = nzI(th * 9, t * 11, th * 3);
        const ledge = Math.pow(Math.abs(Math.sin(t * 9.5 + n * 0.7)), 8);
        const out2 =
          0.06 + 0.08 * n + 0.04 * n2 + ledge * 0.1 - (Math.abs(Math.sin(th * 23 + n * 3)) < 0.08 ? 0.08 : 0);
        const u = HILL[0] + Math.cos(th) * (HILL[2] * e + out2),
          v = HILL[1] + Math.sin(th) * (HILL[3] * e + out2);
        const y =
          sHAt(SX + HILL[0] + Math.cos(th) * HILL[2] * 1.075, SZ + HILL[1] + Math.sin(th) * HILL[3] * 1.075) * (1 - t) +
          (HH - 0.02) * t -
          (j === 0 ? 0.12 : 0);
        pos.push(SX + u, y, SZ + v);
        const band = Math.sin(y * 7.5 + n * 0.8);
        kc.copy(band > 0.45 ? C1 : band < -0.4 ? C2 : band > 0 ? C3 : C4).multiplyScalar(0.9 + 0.12 * n2);
        if (ledge > 0.5) kc.lerp(C4, 0.35);
        if (Math.abs(Math.sin(th * 23 + n * 3)) < 0.08) kc.lerp(CK, 0.55);
        if (t > 0.9) kc.lerp(GR, (t - 0.9) * 8);
        if (t < 0.16) kc.lerp(new T.Color(0x6f8a44), 0.55 * (1 - t / 0.16));
        /* foot fades into the grass */ col.push(kc.r, kc.g, kc.b);
      }
    }
    for (let i = 0; i < NA; i++) {
      if (!keepA[i] || !keepA[i + 1]) continue;
      for (let j = 0; j < NJ; j++) {
        const a = i * (NJ + 1) + j,
          b = a + NJ + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const cliff = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, side: T.DoubleSide, flatShading: false }),
    );
    cliff.castShadow = cliff.receiveShadow = true;
    WORLD.add(cliff);
    // fallen rocks at the cliff foot + grass tufts hanging over the top edge
    for (let i = 0; i < 40; i++) {
      const th = rnd2() * 6.283;
      if (skip(th)) continue;
      const u = HILL[0] + Math.cos(th) * HILL[2] * 1.12,
        v = HILL[1] + Math.sin(th) * HILL[3] * 1.12;
      const r0 = 0.1 + rnd2() * 0.2;
      const rk = new T.Mesh(
        rockI(r0, i * 1.3, 1),
        new T.MeshStandardMaterial({
          color: [0xc98a5a, 0xb8764a, 0xd9a070][i % 3],
          roughness: 0.9,
          flatShading: false,
        }),
      );
      rk.scale.y = 0.7;
      rk.position.set(SX + u, sHAt(SX + u, SZ + v) + r0 * 0.3, SZ + v);
      rk.castShadow = true;
      WORLD.add(rk);
    }
    const hgM = new T.MeshStandardMaterial({ color: 0x66bb4c, roughness: 0.9 });
    for (let i = 0; i < 120; i++) {
      const th = (i / 120) * 6.283 + rnd2() * 0.03;
      if (skip(th)) continue;
      const u = HILL[0] + Math.cos(th) * HILL[2] * 0.985,
        v = HILL[1] + Math.sin(th) * HILL[3] * 0.985;
      const r0 = 0.16 + rnd2() * 0.1;
      const tf = new T.Mesh(new T.SphereGeometry(r0, 12, 8), hgM);
      tf.scale.set(1.3, 0.55, 1.3);
      tf.position.set(SX + u + Math.cos(th) * 0.06, HH - 0.06, SZ + v + Math.sin(th) * 0.06);
      WORLD.add(tf);
    }
  } /* soft grass lip over the cliff edge */
  /* water up on the hill (the sea plane covers the lagoon and rock pools already) */
  const wm = new T.MeshStandardMaterial({ color: 0x5ccbe0, transparent: true, opacity: 0.85, roughness: 0.1 });
  {
    const m = new T.Mesh(new T.CircleGeometry(SPOND[2] + 0.22, 40), wm);
    m.rotation.x = -Math.PI / 2;
    m.position.set(SX + SPOND[0], HH - 0.36, SZ + SPOND[1]);
    WORLD.add(m);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283 + rnd2() * 0.2;
      if (Math.abs(Math.atan2(Math.sin(a - 1.2), Math.cos(a - 1.2))) < 0.3) continue;
      const r0 = 0.12 + rnd2() * 0.14;
      const rk = new T.Mesh(rockI(r0, i * 2.7, 1), rockMI[i % 5]);
      rk.scale.y = 0.55;
      const d0 = SPOND[2] + 0.3 + rnd2() * 0.12;
      {
        const rx = SX + SPOND[0] + Math.cos(a) * d0,
          rz = SZ + SPOND[1] + Math.sin(a) * d0;
        rk.position.set(rx, Math.max(HH - 0.34, sHAt(rx, rz) - 0.02), rz);
      }
      rk.castShadow = true;
      WORLD.add(rk);
    }
    const lpM = new T.MeshStandardMaterial({ color: 0x5fb34a, roughness: 0.6, side: T.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const lp = new T.Mesh(new T.CircleGeometry(0.16 + i * 0.02, 14, 0.3, 5.8), lpM);
      lp.rotation.x = -Math.PI / 2;
      lp.rotation.z = i * 1.7;
      lp.position.set(SX + SPOND[0] - 0.4 + i * 0.3, HH - 0.35, SZ + SPOND[1] + (i % 2 ? 0.3 : -0.25));
      WORLD.add(lp);
    }
    {
      const fl = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), new T.MeshStandardMaterial({ color: 0xf7a8c8 }));
      fl.scale.y = 0.6;
      fl.position.set(SX + SPOND[0] - 0.1, HH - 0.32, SZ + SPOND[1] + 0.3);
      WORLD.add(fl);
    }
    const rdM = new T.MeshStandardMaterial({ color: 0x6aa050 }),
      ctM = new T.MeshStandardMaterial({ color: 0x8a5a3a });
    for (let i = 0; i < 9; i++) {
      const a = 3.4 + i * 0.18,
        d0 = SPOND[2] + 0.15;
      const h0 = 0.45 + (i % 3) * 0.12;
      const r = new T.Mesh(new T.CylinderGeometry(0.012, 0.018, h0, 5), rdM);
      r.position.set(SX + SPOND[0] + Math.cos(a) * d0, HH - 0.36 + h0 / 2, SZ + SPOND[1] + Math.sin(a) * d0);
      r.rotation.z = ((i % 3) - 1) * 0.12;
      WORLD.add(r);
      if (i % 2) {
        const ct = new T.Mesh(new T.CapsuleGeometry(0.025, 0.09, 3, 6), ctM);
        ct.position.copy(r.position);
        ct.position.y += h0 / 2 - 0.02;
        WORLD.add(ct);
      }
    }
  }
  {
    const v0 = SPOND[1] + SPOND[2] * 0.8,
      v1 = cliffV(FALLS[0]) + 0.05,
      len = v1 - v0;
    const g = new T.PlaneGeometry(0.9, len, 1, 8);
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, wm);
    m.position.set(SX + (SPOND[0] + FALLS[0]) / 2, HH - 0.26, SZ + (v0 + v1) / 2);
    m.rotation.y = Math.atan2(FALLS[0] - SPOND[0], len) * -1;
    WORLD.add(m);
  }
  /* the waterfall: from the top of the cliff into the lagoon, in front of the cave mouth */
  const fu = FALLS[0],
    fv = cliffV(fu) + 0.12;
  const ftex = cvt(128, 256, (g, W2, H2) => {
    const gr = g.createLinearGradient(0, 0, 0, H2);
    gr.addColorStop(0, 'rgba(150,218,240,.9)');
    gr.addColorStop(1, 'rgba(150,218,240,.9)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W2, H2);
    for (let i = 0; i < 14; i++) {
      const x = ((i + 0.5) / 14) * W2 + (Math.random() - 0.5) * 5;
      const sg = g.createLinearGradient(x - 6, 0, x + 6, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, 'rgba(255,255,255,.18)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg;
      g.fillRect(x - 6, 0, 12, H2);
    }
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * W2,
        y = Math.random() * H2,
        l = 20 + Math.random() * 70;
      g.strokeStyle = 'rgba(255,255,255,' + (0.18 + Math.random() * 0.4).toFixed(2) + ')';
      g.lineWidth = 0.8 + Math.random() * 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + l);
      g.stroke();
      g.beginPath();
      g.moveTo(x, y - H2);
      g.lineTo(x, y - H2 + l);
      g.stroke();
    }
  });
  ftex.wrapS = ftex.wrapT = T.RepeatWrapping;
  ftex.repeat.set(1, 2.4);
  {
    const FH = HH + 0.3,
      geo = new T.PlaneGeometry(FALLS[1], FH, 6, 8);
    const gp = geo.getAttribute('position');
    for (let i = 0; i < gp.count; i++) {
      const yy = gp.getY(i) / FH + 0.5;
      gp.setZ(i, (1 - yy) * 0.55 * (1 - yy * 0.4));
    }
    geo.computeVertexNormals();
    const wfA = cvt(64, 8, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, '#000');
      gr.addColorStop(0.18, '#fff');
      gr.addColorStop(0.82, '#fff');
      gr.addColorStop(1, '#000');
      c.fillStyle = gr;
      c.fillRect(0, 0, w, h);
    });
    {
      const BH = HH + 0.05;
      const bg = new T.PlaneGeometry(FALLS[1] + 0.7, BH, 10, 8);
      const bp = bg.getAttribute('position'),
        bc = [];
      for (let i = 0; i < bp.count; i++) {
        const x = bp.getX(i),
          y = bp.getY(i);
        bp.setZ(i, -0.12 - 0.08 * Math.abs(x) + 0.05 * nzI(x * 3, y * 3, 1));
        const sh2 = 0.62 + 0.14 * nzI(x * 2, y * 4, 2),
          bd = Math.sin((y + BH / 2) * 7.5);
        bc.push(
          (bd > 0.3 ? 0.85 : bd < -0.4 ? 0.72 : 0.9) * sh2,
          (bd > 0.3 ? 0.54 : bd < -0.4 ? 0.4 : 0.66) * sh2,
          (bd > 0.3 ? 0.35 : bd < -0.4 ? 0.29 : 0.46) * sh2,
        );
      }
      bg.setAttribute('color', new T.Float32BufferAttribute(bc, 3));
      bg.computeVertexNormals();
      const back = new T.Mesh(bg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
      back.position.set(SX + fu + 0.1, BH / 2 - 0.4, SZ + fv - 0.1);
      WORLD.add(back);
    } // wet dark rock behind the falls (no stretched ground)
    const wf = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map: ftex,
        alphaMap: wfA,
        transparent: true,
        opacity: 0.93,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    wf.position.set(SX + fu, FH / 2 - 0.32, SZ + fv);
    wf.renderOrder = 2;
    WORLD.add(wf);
    const wf2 = new T.Mesh(
      geo.clone(),
      new T.MeshBasicMaterial({
        map: ftex.clone(),
        alphaMap: wfA,
        transparent: true,
        opacity: 0.45,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    wf2.material.map.repeat.set(1.4, 1.7);
    wf2.material.map.needsUpdate = true;
    wf2.scale.set(0.86, 1, 1.25);
    wf2.position.copy(wf.position);
    wf2.position.z += 0.05;
    wf2.renderOrder = 3;
    WORLD.add(wf2); // a second faster sheet in front = depth
    const lipG = new T.CylinderGeometry(0.16, 0.16, FALLS[1] * 0.92, 18, 1, true, -Math.PI / 2, Math.PI);
    const lip = new T.Mesh(
      lipG,
      new T.MeshBasicMaterial({
        map: wf2.material.map,
        alphaMap: wfA,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: T.DoubleSide,
        color: 0xd8f4ff,
      }),
    );
    lip.rotation.z = Math.PI / 2;
    lip.rotation.x = Math.PI / 2;
    lip.position.set(SX + fu, HH - 0.28, SZ + fv - 0.02);
    lip.renderOrder = 2;
    lip.visible = false; // water rolling over the edge, not a white bar
    const puffT = cvt(128, 128, c => {
      for (let k = 0; k < 7; k++) {
        const x = 30 + Math.random() * 68,
          y = 34 + Math.random() * 60,
          r = 20 + Math.random() * 22;
        const gr = c.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,255,255,.95)');
        gr.addColorStop(0.6, 'rgba(250,254,255,.6)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gr;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
    });
    const foam = [];
    for (let i = 0; i < 12; i++) {
      const f = new T.Sprite(
        new T.SpriteMaterial({ map: puffT, color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }),
      );
      f.userData = { s: 0.55 + (i % 3) * 0.18, y: -0.2 };
      f.position.set(SX + fu + (i - 5.5) * 0.14, -0.2, SZ + fv + 0.35 + (i % 3) * 0.14);
      WORLD.add(f);
      foam.push(f);
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 6 - 0.5) * 2.6;
      const r0 = 0.18 + rnd2() * 0.2;
      const rk = new T.Mesh(
        rockI(r0, i * 4.1, 1),
        new T.MeshStandardMaterial({
          color: [0x7a6a5e, 0x6a6058, 0x8a7a6a][i % 3],
          roughness: 0.35,
          flatShading: false,
        }),
      );
      rk.scale.set(0.85, 0.5, 0.85);
      rk.position.set(SX + fu + Math.sin(a) * (FALLS[1] * 0.7 + 0.2), -0.36, SZ + fv + 0.25 + Math.cos(a) * 0.35);
      rk.castShadow = true;
      WORLD.add(rk);
    } // wet splash rocks
    const mistW = [];
    for (let i = 0; i < 8; i++) {
      const m = new T.Sprite(
        new T.SpriteMaterial({ map: glowI, color: 0xf4fdff, transparent: true, opacity: 0.4, depthWrite: false }),
      );
      m.userData = { ph: i / 8, x: (rnd2() - 0.5) * FALLS[1] };
      WORLD.add(m);
      mistW.push(m);
    }
    const ringM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const r = new T.Mesh(new T.RingGeometry(0.9, 1.0, 40), ringM.clone());
      r.rotation.x = -Math.PI / 2;
      r.position.set(SX + fu, -0.27, SZ + fv + 0.7);
      r.userData.ph = i / 3;
      WORLD.add(r);
      rings.push(r);
    }
    out.ticks.push(dt => {
      const tt = performance.now() / 1000;
      mistW.forEach(m => {
        const k = (tt * 0.35 + m.userData.ph) % 1;
        m.position.set(SX + fu + m.userData.x, -0.1 + k * 1.1, SZ + fv + 0.45);
        m.scale.setScalar(0.7 + k * 1.2);
        m.material.opacity = 0.45 * Math.sin(Math.PI * k);
      });
      rings.forEach(r => {
        const k = (tt * 0.3 + r.userData.ph) % 1;
        r.scale.setScalar(0.6 + k * 1.3);
        r.material.opacity = 0.45 * (1 - k);
      });
    });
    let t0 = 0;
    out.ticks.push(dt => {
      t0 += dt;
      ftex.offset.y -= dt * 1.2;
      wf2.material.map.offset.y -= dt * 1.9;
      foam.forEach((f, i) => {
        const k2 = (t0 * 1.3 + i * 0.37) % 1;
        f.scale.setScalar(f.userData.s * (0.7 + k2 * 0.8));
        f.material.opacity = 0.85 * Math.sin(Math.PI * k2);
        f.position.y = f.userData.y + k2 * 0.35;
      });
    });
  }
  /* the cave mouth: a dark arch in the cliff just left of the falls, half behind the water */
  const mu = MOUTH[0],
    mv = cliffV(mu) + 0.02;
  out.mouth = P(mu, mv + 0.55);
  {
    const g = new T.Group();
    const sh = new T.Shape();
    sh.moveTo(-0.75, 0);
    sh.lineTo(-0.75, 0.9);
    sh.absarc(0, 0.9, 0.75, Math.PI, 0, true);
    sh.lineTo(0.75, 0);
    sh.lineTo(-0.75, 0);
    const hole = new T.Mesh(new T.ShapeGeometry(sh, 24), new T.MeshBasicMaterial({ color: 0x1a1226 }));
    hole.position.z = 0.02;
    hole.scale.set(1.22, 1.08, 1);
    g.add(hole); /* fills right up to the arch: no ground showing inside */
    const glow = new T.Mesh(
      new T.ShapeGeometry(sh, 24),
      new T.MeshBasicMaterial({ color: 0x8e63d2, transparent: true, opacity: 0.25, depthWrite: false }),
    );
    glow.scale.set(0.7, 0.75, 1);
    glow.position.set(0, 0.12, 0.03);
    g.add(glow);
    hole.material = new T.MeshBasicMaterial({
      map: cvt(64, 128, (c, w, h) => {
        const gr = c.createLinearGradient(0, h, 0, 0);
        gr.addColorStop(0, '#3a2a4e');
        gr.addColorStop(0.5, '#1a1226');
        gr.addColorStop(1, '#0c0814');
        c.fillStyle = gr;
        c.fillRect(0, 0, w, h);
      }),
    }); // deeper inside
    const sandR = [0xc98a5a, 0xb8764a, 0xd9a070, 0xa86a4a].map(
      c => new T.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: false }),
    );
    {
      const bumpy = (geo, amp, seed) => {
        geo = weld(geo);
        geo.computeVertexNormals();
        const p = geo.getAttribute('position'),
          nn = geo.getAttribute('normal');
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i);
          const d = amp * (nzI(x * 4 + seed, y * 4, z * 4) + 0.5 * nzI(x * 9, y * 9 + seed, z * 9));
          p.setXYZ(i, x + nn.getX(i) * d, y + nn.getY(i) * d, z + nn.getZ(i) * d);
        }
        geo.computeVertexNormals();
        return geo;
      }; // one solid rock arch, not a ring of balls
      const ag = bumpy(new T.TorusGeometry(0.9, 0.24, 14, 56, Math.PI), 0.07, 3);
      const arch = new T.Mesh(ag, sandR[0]);
      arch.position.set(0, 0.9, 0.06);
      arch.scale.z = 1.25;
      arch.castShadow = true;
      g.add(arch);
      for (const sx of [-1, 1]) {
        const pg = bumpy(new T.CylinderGeometry(0.22, 0.3, 1.0, 16, 6), 0.06, sx * 7);
        const pl = new T.Mesh(pg, sandR[sx > 0 ? 1 : 3]);
        pl.position.set(sx * 0.9, 0.45, 0.06);
        pl.scale.z = 1.25;
        pl.castShadow = true;
        g.add(pl);
      }
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.12 + i * 0.19);
        const r0 = 0.1 + rnd2() * 0.05;
        const r = new T.Mesh(rockI(r0, i * 3.3, 2, 0.25), sandR[(i + 2) % 4]);
        r.position.set(Math.cos(a) * 1.0, 0.9 + Math.sin(a) * 1.0, 0.2);
        r.scale.set(1.2, 0.8, 0.7);
        g.add(r);
      }
    }
    {
      const kr = new T.Mesh(rockI(0.18, 9, 2, 0.25), sandR[2]);
      kr.position.set(0, 1.86, 0.16);
      kr.scale.set(1.3, 0.8, 0.9);
      g.add(kr);
    } // keystone
    for (const sx of [-1, 1])
      for (let k = 0; k < 2; k++) {
        const r = new T.Mesh(rockI(0.2 + k * 0.06, sx * 5 + k, 1, 0.25), sandR[(k + 1) % 4]);
        r.position.set(sx * (1.05 + k * 0.25), 0.15 + k * 0.05, 0.15 + k * 0.1);
        r.scale.y = 0.8;
        g.add(r);
      }
    const vM = new T.MeshStandardMaterial({ color: 0x5fb34a, roughness: 0.8 });
    for (let i = 0; i < 7; i++) {
      const vx = -0.6 + i * 0.2,
        vl = 0.3 + ((i * 5) % 4) * 0.14;
      const vn = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, vl, 4), vM);
      vn.position.set(vx, 1.78 - vl / 2 + Math.abs(vx) * 0.2, 0.12);
      g.add(vn);
      for (let k = 0; k < 3; k++) {
        const lf = new T.Mesh(new T.SphereGeometry(0.035, 6, 4), vM);
        lf.scale.set(1, 0.5, 0.6);
        lf.position.set(vx + (k % 2 ? 0.03 : -0.03), 1.78 - (k * vl) / 3 + Math.abs(vx) * 0.2 - 0.05, 0.13);
        g.add(lf);
      }
    } // hanging vines
    for (const [cx2, cy2, col] of [
      [-0.35, 0.15, 0xb98be0],
      [0.3, 0.1, 0x7fe0e8],
    ]) {
      const cm = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9 });
      for (let k = 0; k < 3; k++) {
        const cc = new T.Mesh(new T.ConeGeometry(0.04, 0.2 + k * 0.05, 6), cm);
        cc.position.set(cx2 + k * 0.05, cy2 + 0.1, -0.05);
        cc.rotation.z = (k - 1) * 0.35;
        cc.userData.noink = 1;
        g.add(cc);
      }
    } // crystals glinting inside
    g.position.set(SX + mu, sHAt(SX + mu, SZ + mv + 0.55) - 0.05, SZ + mv + 0.3);
    g.userData.id = 'cave_mouth';
    /* stands out in front of the slope */ sc.add(g);
    inkify(g);
    out.mouthG = g;
    out.mouthGlow = glow;
  }
  /* stepping stones from the beach to the mouth */
  {
    const sm = M(0xcfc6b8, { roughness: 0.95 });
    for (let i = 0; i < 4; i++) {
      const u = mu - 0.9 + i * 0.1,
        v = mv + 1.1 + i * 0.65;
      const s = new T.Mesh(new T.CylinderGeometry(0.32, 0.36, 0.1, 9), sm);
      s.position.set(SX + u, Math.max(-0.2, sHAt(SX + u, SZ + v)) + 0.03, SZ + v);
      s.rotation.y = i;
      s.receiveShadow = true;
      WORLD.add(s);
    }
  }
  /* hot spring: a ring of round stones, warm water, steam */
  {
    const [hu, hv, hr] = SPRING;
    const g = new T.Group();
    g.position.set(SX + hu, sHAt(SX + hu, SZ + hv), SZ + hv);
    const sm = M(0xc9bfb3, { roughness: 0.9 });
    const spM = [0xcfc4b4, 0xb8ab9a, 0xa89c8e, 0xd8cebe, 0x9a8e84].map(
      c => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: false }),
    );
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * 6.283 + rnd2() * 0.08;
      const r0 = 0.2 + rnd2() * 0.14;
      const s = new T.Mesh(rockI(r0, i * 1.9, 1, 0.22), spM[i % 5]);
      s.scale.set(1.15, 0.7 + rnd2() * 0.3, 1);
      s.rotation.y = rnd2() * 6;
      s.position.set(Math.cos(a) * (hr + rnd2() * 0.08), 0.16 + rnd2() * 0.06, Math.sin(a) * (hr + rnd2() * 0.08));
      s.castShadow = true;
      g.add(s);
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283 + 0.2;
      const s = new T.Mesh(rockI(0.15 + rnd2() * 0.08, i * 7.7, 1), spM[(i + 2) % 5]);
      s.scale.y = 0.6;
      s.position.set(Math.cos(a) * (hr + 0.32), 0.08, Math.sin(a) * (hr + 0.32));
      g.add(s);
    } // outer stones
    {
      const fs = new T.Mesh(new T.CylinderGeometry(0.34, 0.38, 0.1, 10), spM[3]);
      fs.position.set(-hr - 0.55, 0.05, 0.35);
      g.add(fs);
      const fs2 = fs.clone();
      fs2.position.set(-hr - 0.5, 0.05, -0.45);
      fs2.scale.setScalar(0.8);
      g.add(fs2);
    } // flat stones to step in from
    {
      const bk = new T.Group();
      bk.position.set(hr + 0.55, 0, 0.7);
      g.add(bk);
      const bw = new T.Mesh(
        new T.CylinderGeometry(0.16, 0.13, 0.24, 14, 1, true),
        new T.MeshStandardMaterial({ color: 0xb98a5a, side: T.DoubleSide }),
      );
      bw.position.y = 0.12;
      bk.add(bw);
      const bb = new T.Mesh(new T.CircleGeometry(0.13, 14), bw.material);
      bb.rotation.x = -Math.PI / 2;
      bb.position.y = 0.01;
      bk.add(bb);
      for (const y of [0.05, 0.19]) {
        const band = new T.Mesh(
          new T.TorusGeometry(y < 0.1 ? 0.14 : 0.155, 0.008, 4, 18),
          new T.MeshStandardMaterial({ color: 0x5a4a5e, metalness: 0.4 }),
        );
        band.rotation.x = Math.PI / 2;
        band.position.y = y;
        bk.add(band);
      }
      for (let k = 0; k < 3; k++) {
        const tw = new T.Mesh(
          new T.BoxGeometry(0.4, 0.05, 0.28),
          new T.MeshStandardMaterial({ color: [0xf7a8c8, 0xfffaf2, 0x7cc3ee][k], roughness: 1 }),
        );
        tw.position.set(0.1, 0.03 + k * 0.05, -0.55);
        tw.rotation.y = k * 0.25;
        bk.add(tw);
      }
    } // bucket + towels
    {
      const lp = new T.Group();
      lp.position.set(-hr - 0.2, 0, -hr + 0.1);
      g.add(lp);
      const pst = new T.Mesh(
        new T.CylinderGeometry(0.03, 0.035, 0.9, 6),
        new T.MeshStandardMaterial({ color: 0x8a5a3a }),
      );
      pst.position.y = 0.45;
      lp.add(pst);
      const lb = new T.Mesh(
        new T.SphereGeometry(0.09, 12, 10),
        new T.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb84a, emissiveIntensity: 0.9 }),
      );
      lb.scale.y = 1.3;
      lb.position.y = 0.98;
      lp.add(lb);
      const lt = new T.Mesh(new T.ConeGeometry(0.12, 0.1, 8), new T.MeshStandardMaterial({ color: 0x8a5a3a }));
      lt.position.y = 1.12;
      lp.add(lt);
    } // little lantern
    const swT = cvt(256, 256, c => {
      const gr = c.createRadialGradient(128, 128, 10, 128, 128, 128);
      gr.addColorStop(0, '#2fa8b4');
      gr.addColorStop(0.55, '#5cc8c8');
      gr.addColorStop(0.86, '#a8ecdf');
      gr.addColorStop(0.95, '#f2fff8');
      gr.addColorStop(1, '#ffffff');
      c.fillStyle = gr;
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 26; i++) {
        const a2 = Math.random() * 6.28,
          r2 = Math.random() * 90;
        c.strokeStyle = 'rgba(255,255,255,.35)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(128 + Math.cos(a2) * r2, 128 + Math.sin(a2) * r2, 2 + Math.random() * 4, 0, 7);
        c.stroke();
      }
    }); // warm spring: deep middle, pale foamy edge, bubbles
    const w = new T.Mesh(
      new T.CircleGeometry(hr - 0.02, 48),
      new T.MeshStandardMaterial({
        map: swT,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.95,
        emissive: 0x1e5a5a,
        emissiveIntensity: 0.25,
      }),
    );
    w.rotation.x = -Math.PI / 2;
    w.position.y = 0.3;
    w.userData.noink = 1;
    g.add(w);
    const rpT = cvt(256, 256, c => {
      for (let i = 0; i < 9; i++) {
        c.strokeStyle = 'rgba(255,255,255,' + (0.25 - i * 0.02).toFixed(2) + ')';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(128 + Math.sin(i) * 20, 128 + Math.cos(i * 1.7) * 20, 20 + i * 12, 16 + i * 11, i, 0, 6.3);
        c.stroke();
      }
    });
    const rp = new T.Mesh(
      new T.CircleGeometry(hr - 0.1, 40),
      new T.MeshBasicMaterial({ map: rpT, transparent: true, depthWrite: false, opacity: 0.6 }),
    );
    rp.rotation.x = -Math.PI / 2;
    rp.position.y = 0.305;
    rp.userData.noink = 1;
    g.add(rp);
    out.ticks.push(dt => {
      rp.rotation.z += dt * 0.15;
    });
    const steam = [];
    const stm = new T.SpriteMaterial({
      map: cvt(64, 64, (c, a, b) => {
        const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30);
        gr.addColorStop(0, 'rgba(255,255,255,.8)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gr;
        c.fillRect(0, 0, 64, 64);
      }),
      transparent: true,
      depthWrite: false,
    });
    for (let i = 0; i < 8; i++) {
      const s = new T.Sprite(stm.clone());
      s.userData = { ph: i / 8, x: (Math.random() - 0.5) * hr, z: (Math.random() - 0.5) * hr };
      g.add(s);
      steam.push(s);
    }
    g.userData.id = 'spring_stones';
    sc.add(g);
    inkify(g);
    out.spring = g;
    let t0 = 0;
    out.ticks.push(dt => {
      t0 += dt;
      steam.forEach(s => {
        const p = (t0 * 0.25 + s.userData.ph) % 1;
        s.position.set(s.userData.x, 0.4 + p * 1.4, s.userData.z);
        s.scale.setScalar(0.5 + p * 1.1);
        s.material.opacity = 0.55 * Math.sin(Math.PI * p);
      });
    });
  }
  /* the dock on the west side (the boat ties up here) */
  {
    const [du, dv] = DOCK;
    const jobs = [];
    for (let i = 0; i < 7; i++)
      jobs.push(put('n:path_wood', { w: 1.5, x: SX + du - 0.4 - i, z: SZ + dv, ry: 0, y: -0.12 }));
    const olds = await Promise.all(jobs);
    for (const o of olds)
      if (o)
        o.traverse(c => {
          if (c.isMesh) c.visible = false;
        });
    {
      const dg = new T.Group();
      dg.position.set(SX + du, 0, SZ + dv);
      WORLD.add(dg);
      const bM = [0xc8915c, 0xb98252, 0xd49e68].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.85 })),
        dM = new T.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.9 });
      for (let i = 0; i < 24; i++) {
        const bx = 0.2 - i * 0.3;
        const bd = new T.Mesh(new T.BoxGeometry(0.27, 0.06, 1.42), bM[i % 3]);
        bd.position.set(bx, 0.02 + (i % 2) * 0.004, ((i % 3) - 1) * 0.015);
        bd.rotation.y = i % 2 ? 0.01 : -0.012;
        bd.castShadow = bd.receiveShadow = true;
        dg.add(bd);
      }
      for (const sz of [-0.5, 0.5]) {
        const st = new T.Mesh(new T.BoxGeometry(7.3, 0.12, 0.1), dM);
        st.position.set(-3.35, -0.09, sz);
        dg.add(st);
      }
      const pts = [];
      for (let i = 0; i < 5; i++)
        for (const sz of [-1, 1]) {
          const px = 0.1 - i * 1.8;
          const p = new T.Mesh(new T.CylinderGeometry(0.075, 0.085, 1.5, 9), dM);
          p.position.set(px, -0.35, sz * 0.76);
          p.castShadow = true;
          dg.add(p);
          const cap = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.03, 9), bM[1]);
          cap.position.set(px, 0.41, sz * 0.76);
          dg.add(cap);
          pts.push([px, 0.36, sz * 0.76]);
        }
      const rM = new T.MeshStandardMaterial({ color: 0xe9dcc8, roughness: 1 });
      for (let i = 0; i < pts.length - 2; i++) {
        if (pts[i][2] !== pts[i + 2][2] || pts[i][2] > 0) continue;
        const A = new T.Vector3(...pts[i]),
          Bv = new T.Vector3(...pts[i + 2]);
        for (let k = 0; k < 6; k++) {
          const t0 = k / 6,
            t1 = (k + 1) / 6,
            sag = t => -0.12 * Math.sin(Math.PI * t);
          const a = A.clone().lerp(Bv, t0),
            b = A.clone().lerp(Bv, t1);
          a.y += sag(t0);
          b.y += sag(t1);
          const L = a.distanceTo(b);
          const rp = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, L, 5), rM);
          rp.position.copy(a).add(b).multiplyScalar(0.5);
          rp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
          dg.add(rp);
        }
      }
      {
        const lp = new T.Mesh(new T.CylinderGeometry(0.04, 0.045, 1.2, 8), dM);
        lp.position.set(-7.0, 0.6, -0.62);
        dg.add(lp);
        const arm = new T.Mesh(new T.BoxGeometry(0.04, 0.04, 0.28), dM);
        arm.position.set(-7.0, 1.16, -0.5);
        dg.add(arm);
        const lb = new T.Mesh(
          new T.SphereGeometry(0.09, 12, 10),
          new T.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb84a, emissiveIntensity: 0.9 }),
        );
        lb.scale.y = 1.3;
        lb.position.set(-7.0, 1.02, -0.38);
        dg.add(lb);
        const bol = new T.Mesh(
          new T.CylinderGeometry(0.08, 0.1, 0.2, 10),
          new T.MeshStandardMaterial({ color: 0x4a4450, metalness: 0.4, roughness: 0.5 }),
        );
        bol.position.set(-6.4, 0.14, 0.55);
        dg.add(bol);
      }
      inkify(dg, 0.008);
    }
  }
  /* the welcome sign */
  if (E.signpost)
    E.signpost(
      SX + DOCK[0] + 1.4,
      SZ + DOCK[1] + 1.5,
      [
        ['Sunset Isle', 1],
        ['Hill + cave', 1],
        ['Boat home', -1],
      ],
      -Math.PI / 2,
    );
  /* rocks on the shore and round the rock pools */
  {
    const jobs = [];
    for (const [tu, tv, tr] of TIDE)
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.283 + tu;
        jobs.push(
          put('n:rock_smallA', {
            h: 0.3 + rnd() * 0.35,
            x: SX + tu + Math.cos(a) * (tr + 0.35),
            z: SZ + tv + Math.sin(a) * (tr + 0.35),
            ry: rnd() * 6,
          }),
        );
      }
    for (let i = 0; i < 16; i++) {
      const a = rnd() * 6.283;
      const k2 = 0.86 + rnd() * 0.04;
      const u = Math.cos(a) * S_IW * k2,
        v = Math.sin(a) * S_ID * k2;
      if (Math.abs(u - DOCK[0]) < 3 && Math.abs(v - DOCK[1]) < 3) continue;
      jobs.push(put('n:rock_smallA', { h: 0.35 + rnd() * 0.5, x: SX + u, z: SZ + v, ry: rnd() * 6 }));
    }
    const rocks = await Promise.all(jobs);
    const shoreM = [0xb8aa96, 0xa49684, 0xc8bca8, 0x968a80].map(
        c => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: false }),
      ),
      barM = new T.MeshStandardMaterial({ color: 0xf2ece0 }),
      wetM = new T.MeshStandardMaterial({ color: 0x6a7a5a, roughness: 0.8 });
    rocks.forEach((o, i) => {
      if (!o) return;
      o.updateMatrixWorld(true);
      const bb = new T.Box3().setFromObject(o);
      const sz = bb.getSize(new T.Vector3());
      o.traverse(c => {
        if (c.isMesh) c.visible = false;
      });
      const r0 = Math.max(0.15, Math.max(sz.x, sz.z) * 0.45);
      const rk = new T.Mesh(rockI(r0, i * 2.3, r0 > 0.4 ? 2 : 1, 0.24), shoreM[i % 4]);
      rk.scale.set(1, Math.min(1, sz.y / (r0 * 1.6)) * 1.1, 0.9);
      rk.rotation.y = i;
      rk.position.set((bb.min.x + bb.max.x) / 2, bb.min.y + r0 * 0.45, (bb.min.z + bb.max.z) / 2);
      rk.castShadow = rk.receiveShadow = true;
      WORLD.add(rk);
      const sl = new T.Mesh(new T.CylinderGeometry(r0 * 1.02, r0 * 1.05, 0.08, 12), wetM);
      sl.position.set(rk.position.x, -0.28, rk.position.z);
      WORLD.add(sl); // green waterline
      for (let k = 0; k < 5; k++) {
        const a = k * 1.3 + i;
        const bn = new T.Mesh(new T.ConeGeometry(0.025, 0.03, 6), barM);
        bn.position.set(
          rk.position.x + Math.cos(a) * r0 * 0.9,
          rk.position.y - r0 * 0.1 + (k % 2) * 0.05,
          rk.position.z + Math.sin(a) * r0 * 0.8,
        );
        WORLD.add(bn);
      }
    }); // barnacles
    // life in the rock pools: starfish, shells, seaweed, a crab
    const star = col => {
      const sh = new T.Shape();
      for (let k = 0; k <= 10; k++) {
        const a = (k / 10) * 6.283 + Math.PI / 2,
          r = k % 2 ? 0.045 : 0.13;
        if (k) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      const m = new T.Mesh(
        new T.ExtrudeGeometry(sh, {
          depth: 0.025,
          bevelEnabled: true,
          bevelSize: 0.015,
          bevelThickness: 0.015,
          bevelSegments: 2,
        }),
        new T.MeshStandardMaterial({ color: col, roughness: 0.7 }),
      );
      m.rotation.x = -Math.PI / 2;
      return m;
    };
    const swM = new T.MeshStandardMaterial({ color: 0x3f8a5a, roughness: 0.7 });
    for (const [tu, tv, tr] of TIDE) {
      for (let k = 0; k < 2; k++) {
        const st = star([0xff8a5c, 0xf08bb4, 0xffb84a][(k + Math.round(tu)) % 3]);
        st.position.set(SX + tu + (k ? 0.3 : -0.25) * tr, -0.42 + k * 0.02, SZ + tv + (k ? -0.2 : 0.25) * tr);
        st.rotation.z = tu + k;
        WORLD.add(st);
      }
      for (let k = 0; k < 5; k++) {
        const h0 = 0.22 + (k % 3) * 0.08;
        const sw = new T.Mesh(new T.CylinderGeometry(0.012, 0.02, h0, 5), swM);
        const a = k * 1.25 + tv;
        sw.position.set(SX + tu + Math.cos(a) * tr * 0.6, -0.48 + h0 / 2, SZ + tv + Math.sin(a) * tr * 0.6);
        sw.rotation.z = Math.sin(k) * 0.3;
        WORLD.add(sw);
      }
    }
    {
      const cb = new T.Group();
      const cm = new T.MeshStandardMaterial({ color: 0xff6a4a, roughness: 0.5 });
      const bdy = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), cm);
      bdy.scale.set(1.3, 0.55, 1);
      cb.add(bdy);
      for (const sx2 of [-1, 1]) {
        const cl = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), cm);
        cl.position.set(sx2 * 0.16, 0.02, 0.1);
        cb.add(cl);
        for (let k = 0; k < 3; k++) {
          const lg = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.12, 4), cm);
          lg.position.set(sx2 * (0.12 + k * 0.02), -0.02, -0.05 + k * 0.05);
          lg.rotation.z = sx2 * 1.1;
          cb.add(lg);
        }
        for (const ex of [-0.04, 0.04]) {
          const ey = new T.Mesh(new T.SphereGeometry(0.018, 8, 6), new T.MeshBasicMaterial({ color: 0x1a1226 }));
          ey.position.set(ex, 0.07, 0.07);
          cb.add(ey);
        }
      }
      const [tu, tv] = TIDE[1];
      cb.position.set(SX + tu - 1.3, sHAt(SX + tu - 1.3, SZ + tv + 0.2) + 0.05, SZ + tv + 0.2);
      cb.rotation.y = -1.2;
      WORLD.add(cb);
      let tc = 0;
      out.ticks.push(dt => {
        tc += dt;
        cb.position.x = SX + tu - 1.3 + Math.sin(tc * 0.7) * 0.25;
      });
    }
  }
  /* palms, bushes, flowers */
  const keep = (u, v) => {
    const d = sIsl(u + SX, v + SZ);
    if (d > 0.86) return false;
    if (hillE(u, v) < 1.2) return false;
    if (Math.hypot(u - LAG[0], v - LAG[1]) < LAG[2] + 1.4) return false;
    if (Math.hypot(u - SPRING[0], v - SPRING[1]) < 2.3) return false;
    if (Math.abs(u - DOCK[0]) < 4 && Math.abs(v - DOCK[1]) < 2.6) return false;
    for (const s of E.reserved || []) if (Math.hypot(u + SX - s[0], v + SZ - s[1]) < s[2]) return false;
    if (u > RAMP.u0 - 1 && u < RAMP.u1 + 1.5 && v > RAMP.v0 - 1.2 && v < RAMP.v1 + 1.2) return false;
    for (const [tu, tv, tr] of TIDE) if (Math.hypot(u - tu, v - tv) < tr + 1.4) return false;
    return true;
  };
  const PALMS = [];
  {
    const jobs = [];
    let n = 0;
    for (let i = 0; i < 400 && n < 34; i++) {
      const a = rnd() * 6.283,
        r = 0.66 + rnd() * 0.2;
      const u = Math.cos(a) * S_IW * r,
        v = Math.sin(a) * S_ID * r;
      if (!keep(u, v) || PALMS.some(p => Math.hypot(p[0] - u, p[1] - v) < 2.4)) continue;
      PALMS.push([u, v]);
      n++;
      jobs.push(put('n:tree_palmTall', { h: 3.6 + rnd() * 1.0, x: SX + u, z: SZ + v, ry: rnd() * 6 }));
    }
    for (const [u, v] of [
      [-4, -10.4],
      [-6.8, -9],
      [-5.2, -5.6],
    ])
      jobs.push(put('n:tree_palmTall', { h: 3.2 + rnd() * 0.6, x: SX + u, z: SZ + v, ry: rnd() * 6 })); // up on the hill
    const pg = await Promise.all(jobs);
    const coM = new T.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.8 }),
      fernM = new T.MeshStandardMaterial({ color: 0x4f9a40, roughness: 0.8, side: T.DoubleSide });
    pg.forEach((o, i) => {
      if (!o) return;
      const lean = 0.05 + rnd2() * 0.14,
        la = rnd2() * 6.283;
      o.rotation.x += Math.cos(la) * lean;
      o.rotation.z += Math.sin(la) * lean;
      o.scale.multiplyScalar(0.88 + rnd2() * 0.26);
      const x0 = o.position.x,
        z0 = o.position.z;
      if (i % 3 === 0)
        for (let k = 0; k < 2 + (i % 2); k++) {
          const c = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), coM);
          c.position.set(x0 + Math.cos(k * 2 + i) * 0.55, sHAt(x0, z0) + 0.08, z0 + Math.sin(k * 2 + i) * 0.55);
          WORLD.add(c);
        }
      if (i % 2 === 0) {
        const fg = new T.Group();
        for (let k = 0; k < 7; k++) {
          const f = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), fernM);
          f.scale.set(0.35, 0.12, 1.4);
          const a = (k / 7) * 6.283;
          f.position.set(Math.sin(a) * 0.2, 0.12, Math.cos(a) * 0.2);
          f.rotation.set(-0.5 * Math.cos(a), a, 0.5 * Math.sin(a) * 0);
          fg.add(f);
        }
        fg.position.set(x0 + 0.45, sHAt(x0 + 0.45, z0 - 0.3), z0 - 0.3);
        WORLD.add(fg);
      }
    });
  }
  out.palms = PALMS.map(([u, v]) => P(u, v));
  /* the middle: a fire pit with log seats, tiki torches along the paths, driftwood, grass tufts */
  {
    const lgM = new T.MeshStandardMaterial({ color: 0x9a6a44, roughness: 0.9 }),
      lgE = new T.MeshStandardMaterial({ color: 0xd8b48a, roughness: 0.9 });
    const [fx, fz] = P(-4.2, 6.6);
    const fy = sHAt(fx, fz);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283;
      const r = new T.Mesh(rockI(0.12, i, 1), rockMI[i % 5]);
      r.scale.y = 0.7;
      r.position.set(fx + Math.cos(a) * 0.48, fy + 0.05, fz + Math.sin(a) * 0.48);
      WORLD.add(r);
    }
    for (let i = 0; i < 3; i++) {
      const l = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.55, 8), lgM);
      l.rotation.order = 'YXZ';
      l.rotation.set(Math.PI / 2 - 0.25, i * 2.1, 0);
      l.position.set(fx, fy + 0.12, fz);
      WORLD.add(l);
    }
    for (const [a, rr] of [
      [0.4, 1.5],
      [2.5, 1.5],
      [4.4, 1.6],
    ]) {
      const lx = fx + Math.cos(a) * rr,
        lz = fz + Math.sin(a) * rr;
      const lg = new T.Group();
      lg.position.set(lx, sHAt(lx, lz) + 0.17, lz);
      lg.rotation.y = -a + Math.PI / 2;
      WORLD.add(lg);
      const l = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 1.1, 12), lgM);
      l.rotation.z = Math.PI / 2;
      l.castShadow = true;
      lg.add(l);
      for (const e of [-1, 1]) {
        const cap = new T.Mesh(new T.CircleGeometry(0.165, 12), lgE);
        cap.position.x = e * 0.552;
        cap.rotation.y = (e * Math.PI) / 2;
        lg.add(cap);
      }
    }
    const fireS = [];
    for (let i = 0; i < 3; i++) {
      const f = new T.Sprite(
        new T.SpriteMaterial({
          map: glowI,
          color: [0xffb84a, 0xff7a3a, 0xffe08a][i],
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      f.position.set(fx, fy + 0.25 + i * 0.1, fz);
      WORLD.add(f);
      fireS.push(f);
    }
    const bamM = new T.MeshStandardMaterial({ color: 0xc8a060, roughness: 0.7 }),
      nodeM = new T.MeshStandardMaterial({ color: 0x9a7440, roughness: 0.7 }),
      wrapM = new T.MeshStandardMaterial({ color: 0xd9b46a, roughness: 0.95 }),
      bandM = new T.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.9 });
    const flG = new T.LatheGeometry(
      [
        [0, 0],
        [0.07, 0.04],
        [0.085, 0.1],
        [0.065, 0.19],
        [0.03, 0.28],
        [0, 0.34],
      ].map(([r, y]) => new T.Vector2(r, y)),
      14,
    );
    const flIn = new T.LatheGeometry(
      [
        [0, 0],
        [0.04, 0.03],
        [0.05, 0.08],
        [0.03, 0.15],
        [0, 0.2],
      ].map(([r, y]) => new T.Vector2(r, y)),
      12,
    );
    const flames = [];
    const torch = (u, v) => {
      const [x, z] = P(u, v);
      const y = sHAt(x, z);
      const g = new T.Group();
      g.position.set(x, y, z);
      WORLD.add(g); // tiki torch: bamboo pole with nodes, woven cup with bands, a real flame
      const p = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 1.3, 10), bamM);
      p.position.y = 0.65;
      p.castShadow = true;
      g.add(p);
      for (const ny of [0.28, 0.62, 0.96]) {
        const nd = new T.Mesh(new T.TorusGeometry(0.04, 0.01, 6, 14), nodeM);
        nd.rotation.x = Math.PI / 2;
        nd.position.y = ny;
        g.add(nd);
      }
      const cup = new T.Mesh(new T.CylinderGeometry(0.1, 0.055, 0.24, 12), wrapM);
      cup.position.y = 1.36;
      g.add(cup);
      for (const by of [1.29, 1.43]) {
        const bd = new T.Mesh(new T.TorusGeometry(by > 1.4 ? 0.093 : 0.075, 0.014, 6, 16), bandM);
        bd.rotation.x = Math.PI / 2;
        bd.position.y = by;
        g.add(bd);
      }
      const fo = new T.Mesh(
        flG,
        new T.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.9, depthWrite: false }),
      );
      fo.position.y = 1.47;
      g.add(fo);
      const fi = new T.Mesh(flIn, new T.MeshBasicMaterial({ color: 0xffe27a, depthWrite: false, transparent: true }));
      fi.position.y = 1.48;
      fi.renderOrder = 2;
      g.add(fi);
      fo.userData.noink = fi.userData.noink = 1;
      flames.push([fo, fi]);
      const f = new T.Sprite(
        new T.SpriteMaterial({
          map: glowI,
          color: 0xffb84a,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          opacity: 0.6,
        }),
      );
      f.position.set(x, y + 1.62, z);
      f.scale.setScalar(0.45);
      WORLD.add(f);
      fireS.push(f);
    };
    out.ticks.push(() => {
      const tt = performance.now() / 1000;
      flames.forEach(([fo, fi], i) => {
        const k = 1 + 0.12 * Math.sin(tt * 11 + i * 1.3) + 0.06 * Math.sin(tt * 27 + i);
        fo.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k));
        fo.rotation.z = 0.08 * Math.sin(tt * 5 + i);
        fi.scale.set(1, k * 0.95, 1);
      });
    });
    for (const [u, v] of [
      [-10, 4.3],
      [-4.4, 3.9],
      [1.6, 4.5],
      [6.4, 2.8],
      [7.4, -0.4],
      [-17, 5.4],
    ])
      torch(u, v);
    let tf = 0;
    out.ticks.push(dt => {
      tf += dt;
      fireS.forEach((f, i) => {
        const k = 0.85 + 0.15 * Math.sin(tf * 9 + i * 1.7) + 0.08 * Math.sin(tf * 23 + i);
        f.scale.setScalar((i < 3 ? 0.9 - i * 0.2 : 0.45) * k);
      });
    });
    for (const [u, v, a] of [
      [-14.5, -3.5, 0.6],
      [3.5, 10.6, -0.3],
      [15.5, 6.5, 1.2],
    ]) {
      const [x, z] = P(u, v);
      const l = new T.Mesh(rockI(0.5, u, 1, 0.1), lgE);
      l.scale.set(2.2, 0.28, 0.32);
      l.rotation.y = a;
      l.position.set(x, sHAt(x, z) + 0.06, z);
      WORLD.add(l);
    } // driftwood
    {
      const tg = E.bladeClump
        ? E.bladeClump(7, 0.14, 0.26, 0.06, 0x3f8a3c, 0x9ad86a)[0][0]
        : new T.ConeGeometry(0.05, 0.3, 3);
      const im = new T.InstancedMesh(
        tg,
        new T.MeshStandardMaterial({
          color: 0xffffff,
          vertexColors: !!tg.getAttribute('color'),
          roughness: 0.85,
          side: T.DoubleSide,
        }),
        700,
      );
      /* the home island's soft leafy clumps, not spiky cones */ const m4 = new T.Matrix4(),
        q = new T.Quaternion(),
        e2 = new T.Euler(),
        cA = new T.Color(0x5fb34a),
        cB = new T.Color(0x8ac858);
      let n = 0;
      for (let t = 0; t < 6000 && n < 700; t++) {
        const u = (rnd2() - 0.5) * S_IW * 1.7,
          v = (rnd2() - 0.5) * S_ID * 1.7;
        const x = u + SX,
          z = v + SZ;
        const h = sHAt(x, z);
        if (sIsl(x, z) > 0.74 || h < 0.03 || pathD(u, v) < 0.9 || hillE(u, v) < 1.1) continue;
        if (nzI(u * 0.6, 2, v * 0.6) < 0.1) continue;
        if ((E.reserved || []).some(r0 => Math.hypot(x - r0[0], z - r0[1]) < r0[2] - 0.4)) continue;
        for (let k = 0; k < 3 && n < 700; k++) {
          e2.set(0, rnd2() * 6, 0);
          q.setFromEuler(e2);
          const sc2 = 0.8 + rnd2() * 0.5;
          m4.compose(
            new T.Vector3(x + (rnd2() - 0.5) * 0.45, h - 0.01, z + (rnd2() - 0.5) * 0.45),
            q,
            new T.Vector3(sc2, sc2, sc2),
          );
          im.setMatrixAt(n, m4);
          im.setColorAt(n, kTmp.setHex([0xffffff, 0xeaf5df, 0xdfeed2][k]));
          n++;
        }
      }
      im.count = n;
      im.userData.noink = 1;
      WORLD.add(im);
    }
  }
  {
    const jobs = [];
    const fl = ['n:flower_redA', 'n:flower_purpleB', 'n:flower_yellowA', 'n:flower_redB'];
    for (let i = 0, n = 0; i < 600 && n < 26; i++) {
      const u = (rnd() - 0.5) * S_IW * 1.6,
        v = (rnd() - 0.5) * S_ID * 1.6;
      if (!keep(u, v) || sIsl(u + SX, v + SZ) > 0.76) continue;
      n++;
      jobs.push(
        put(n % 3 ? 'n:plant_bushLarge' : 'n:plant_bush', {
          h: 0.6 + rnd() * 0.3,
          x: SX + u,
          z: SZ + v,
          ry: rnd() * 6,
        }),
      );
    }
    for (let i = 0, n = 0; i < 900 && n < 70; i++) {
      const u = (rnd() - 0.5) * S_IW * 1.6,
        v = (rnd() - 0.5) * S_ID * 1.6;
      if (!keep(u, v) || sIsl(u + SX, v + SZ) > 0.8) continue;
      n++;
      jobs.push(put(fl[n % 4], { h: 0.3 + rnd() * 0.1, x: SX + u, z: SZ + v, ry: rnd() * 6, ink: false }));
    }
    for (let i = 0; i < 22; i++) {
      const a = rnd() * 6.283,
        r = rnd() * 0.8;
      const u = HILL[0] + Math.cos(a) * HILL[2] * r,
        v = HILL[1] + Math.sin(a) * HILL[3] * r;
      if (Math.hypot(u - SPOND[0], v - SPOND[1]) < 1.7 || (Math.abs(u - FALLS[0]) < 1 && v > SPOND[1])) continue;
      jobs.push(put(fl[i % 4], { h: 0.3, x: SX + u, z: SZ + v, ry: rnd() * 6, ink: false }));
    }
    await Promise.all(jobs);
  }
  /* rocks that block the hill slope until the steps are built */
  {
    const g = new T.Group();
    const rm = M(0xb07a55, { roughness: 0.95 });
    for (let i = 0; i < 5; i++) {
      const r = new T.Mesh(rockI(0.36 + (i % 2) * 0.12, i * 3.3, 2), rm);
      r.position.set(SX + RAMP.u1 - 0.2 + (i % 2) * 0.4, 0.3, SZ + RAMP.v0 + 0.3 + (i * (RAMP.v1 - RAMP.v0 - 0.6)) / 4);
      r.rotation.set(i, i * 1.7, 0);
      r.castShadow = true;
      g.add(r);
    }
    sc.add(g);
    inkify(g);
    out.blockG = g;
    out.block = [SX + RAMP.u1, SZ + (RAMP.v0 + RAMP.v1) / 2];
  }
  /* the cave room (far away) — isl-s2d detailed cave */
  {
    const cg = new T.Group();
    cg.position.set(CX, 0, CZ);
    sc.add(cg);
    out.caveG = cg;
    const kk = new T.Color();
    const nz = (x, y, z) =>
      Math.sin(x * 1.7 + Math.sin(z * 1.3) * 1.5) * 0.5 +
      Math.sin(z * 2.3 - y * 1.1 + Math.sin(x * 0.9)) * 0.3 +
      Math.sin(x * 4.1 + y * 3.7 - z * 2.9) * 0.2; // soft rock noise -1..1
    const R0 = CAVE_R + 1.7,
      ZS = 0.84,
      HC = 7.0; /* taller dome so the player camera fits */ // wall foot radius, z squash, ceiling height
    const ceilY = (u, v) => {
      const d = Math.hypot(u / R0, v / (R0 * ZS));
      return d >= 1 ? 0 : HC * Math.sqrt(1 - d * d);
    };
    out.caveIn = (x, z) => Math.hypot((x - CX) / R0, (z - CZ) / (R0 * ZS));
    out.caveCeil = (x, z) => ceilY(x - CX, z - CZ);
    out.stal = [];
    const jit = (geo, a, seed) => {
      const p = geo.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        const k = 1 + a * nz(x * 3 + seed, y * 3, z * 3 - seed);
        p.setXYZ(i, x * k, y * k, z * k);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const rockGeo = (r, seed, det) =>
      jit(weld(new T.IcosahedronGeometry(r, det == null ? (r > 0.5 ? 3 : 2) : Math.min(3, det + 1))), 0.2, seed);
    const RC = [0x7a6f80, 0x8a7562, 0x6a6478, 0x9a8a78, 0x5e5a6e];
    const rockM = RC.map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: false }));
    // floor: rocky ground, sandy middle path, cracks, wet ring by the pool
    const FS = (R0 + 0.6) * 2;
    const fgeo = new T.PlaneGeometry(FS, FS, 160, 160);
    fgeo.rotateX(-Math.PI / 2);
    const fp = fgeo.getAttribute('position');
    const fc = [];
    const sandC = new T.Color(0xb59c80),
      rockC = new T.Color(0x7e6e66),
      darkC = new T.Color(0x4e4552),
      wetC = new T.Color(0x56666e),
      mossC = new T.Color(0x5e8a52);
    for (let i = 0; i < fp.count; i++) {
      const u = fp.getX(i),
        v = fp.getZ(i),
        x = u + CX,
        z = v + CZ;
      const h = cHAt(x, z);
      const n = nz(u * 0.8, 0, v * 0.8),
        n2 = nz(u * 3.1, 1, v * 2.7);
      const edge = Math.hypot(u / R0, v / (R0 * ZS));
      const bump = 0.05 * n2 + 0.1 * Math.max(0, Math.min(edge, 1) - 0.8) * 4 * (0.6 + 0.4 * n);
      fp.setY(i, edge > 1.03 ? -0.6 : h + bump);
      const path = Math.max(0, 1 - Math.abs(u - v * 0.05) / 1.6) * (v > -1 ? 1 : 0); // sandy track in from the exit
      kk.copy(rockC).lerp(sandC, Math.min(1, 0.35 + 0.35 * n + path * 0.5));
      kk.multiplyScalar(0.88 + 0.14 * n2);
      const crack = Math.abs(Math.sin(u * 2.2 + Math.sin(v * 1.7) * 2) * Math.sin(v * 1.9 - u * 0.4));
      if (crack < 0.06) kk.lerp(darkC, 0.55 * (1 - crack / 0.06));
      const pd = Math.hypot(u - CPOOL[0], v - CPOOL[1]) - CPOOL[2];
      if (h < -0.05) kk.lerp(new T.Color(0x2c4450), Math.min(1, -h * 1.6));
      else if (pd < 0.9) kk.lerp(wetC, 0.6 * (1 - Math.max(0, pd) / 0.9));
      if (edge > 0.78 && n > 0.2) kk.lerp(mossC, Math.min(0.55, (edge - 0.78) * 3 * (n - 0.2) * 2));
      if (edge > 0.92) kk.lerp(darkC, Math.min(0.35, (edge - 0.92) * 3));
      fc.push(kk.r, kk.g, kk.b);
    }
    fgeo.setAttribute('color', new T.Float32BufferAttribute(fc, 3));
    fgeo.computeVertexNormals();
    const floor = new T.Mesh(
      fgeo,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, map: E.grainTex ? E.grainTex() : null }),
    );
    floor.receiveShadow = true;
    floor.userData.noink = 1;
    cg.add(floor);
    // walls + ceiling: one rocky shell with layered bands, ledges and a skylight over the pool
    {
      const NA = 128,
        NJ = 40;
      const pos = [],
        col = [],
        idx = [];
      const b1 = new T.Color(0x8a7466),
        b2 = new T.Color(0x6e6680),
        b3 = new T.Color(0xa08a72),
        top = new T.Color(0x3e3850);
      for (let j = 0; j <= NJ; j++) {
        const ph = (((j / NJ) * Math.PI) / 2) * 0.985;
        for (let i = 0; i <= NA; i++) {
          const th = (i / NA) * Math.PI * 2;
          let x = Math.cos(th) * Math.cos(ph) * R0,
            y = Math.sin(ph) * HC,
            z = Math.sin(th) * Math.cos(ph) * R0 * ZS;
          const n = nz(x * 0.6, y * 0.9, z * 0.6),
            n2 = nz(x * 2.2 + 3, y * 2.6, z * 2.2),
            ledge = Math.pow(Math.abs(Math.sin(y * 2.1 + n * 0.6)), 6) * 0.45;
          const k = 1 + 0.07 * n + 0.035 * n2 + (j < NJ * 0.7 ? ledge * 0.08 : 0) - (j < 2 ? 0 : 0);
          x *= k;
          z *= k;
          y = y * (1 + 0.03 * n2) + (j === 0 ? -0.3 : 0);
          pos.push(x, y, z);
          const band = Math.sin(y * 2.4 + n * 1.2);
          kk.copy(band > 0.35 ? b1 : band < -0.35 ? b2 : b3).lerp(b2, 0.25 + 0.2 * n2);
          kk.lerp(top, Math.min(0.75, Math.pow(Math.max(0, y) / HC, 1.6) * 0.9));
          kk.multiplyScalar(0.82 + 0.22 * (ledge > 0.2 ? 1 : 0.5 + 0.5 * n2));
          if (y < 1.2 && n > 0.25) kk.lerp(mossC, 0.3 * (1.2 - y));
          col.push(kk.r, kk.g, kk.b);
        }
      }
      for (let j = 0; j < NJ; j++)
        for (let i = 0; i < NA; i++) {
          const a = j * (NA + 1) + i,
            b = a + NA + 1;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const wall = new T.Mesh(
        g,
        new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.95,
          side: T.DoubleSide,
          emissive: 0x241c30,
          emissiveIntensity: 0.55,
        }),
      );
      wall.receiveShadow = true;
      wall.userData.noink = 1;
      cg.add(wall);
      out.caveWall = wall;
      const cap = new T.Mesh(
        new T.CircleGeometry(R0 * 0.3, 24),
        new T.MeshStandardMaterial({ color: 0x3e3850, roughness: 1, emissive: 0x241c30, emissiveIntensity: 0.55 }),
      );
      cap.rotation.x = Math.PI / 2;
      cap.scale.y = ZS;
      cap.position.y = HC * 1.02;
      cap.userData.noink = 1;
      cg.add(cap);
    }
    // boulders and rubble at the foot of the walls (clustered, rough, varied)
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * 6.283 + rnd() * 0.1;
      if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.32) continue; // keep the exit clear
      const s = 0.35 + rnd() * 0.75 * (i % 3 ? 1 : 1.5);
      const r = new T.Mesh(rockGeo(s, i * 7.3), rockM[i % 5]);
      const rr = R0 - 0.2 - rnd() * 1.1;
      r.position.set(Math.cos(a) * rr, s * 0.35, Math.sin(a) * rr * ZS);
      r.scale.set(1, 0.7 + rnd() * 0.6, 1);
      r.rotation.set(rnd() * 3, rnd() * 3, 0);
      r.castShadow = r.receiveShadow = true;
      cg.add(r);
    }
    // pebbles (instanced) over the floor
    {
      const pg = rockGeo(0.07, 2, 0);
      const im = new T.InstancedMesh(
        pg,
        new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: false }),
        220,
      );
      const m4 = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler();
      let n = 0;
      for (let t = 0; t < 900 && n < 220; t++) {
        const u = (rnd() - 0.5) * 2 * CAVE_R,
          v = (rnd() - 0.5) * 2 * CAVE_R;
        if (cIsl(u + CX, v + CZ) > 1.05 || Math.hypot(u - CPOOL[0], v - CPOOL[1]) < CPOOL[2] + 0.3) continue;
        const s = 0.5 + rnd() * 1.4;
        e.set(rnd() * 3, rnd() * 3, 0);
        q.setFromEuler(e);
        m4.compose(new T.Vector3(u, cHAt(u + CX, v + CZ) + 0.02, v), q, new T.Vector3(s, s * 0.6, s));
        im.setMatrixAt(n, m4);
        im.setColorAt(n, kk.set(RC[n % 5]).multiplyScalar(1.1));
        n++;
      }
      im.count = n;
      im.castShadow = true;
      im.userData.noink = 1;
      cg.add(im);
    }
    // stalactites from the ceiling + stalagmites + two drip columns
    const stM = new T.MeshStandardMaterial({ color: 0xb4a698, roughness: 0.8, flatShading: false }),
      stM2 = new T.MeshStandardMaterial({ color: 0x9a8c90, roughness: 0.8, flatShading: false });
    const spike = (r, h) => {
      const g = new T.ConeGeometry(r, h, 12, 5);
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i),
          k = 1 + 0.25 * Math.sin(y * 9 + i) * (y < h / 2 - 0.01 ? 1 : 0);
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
      g.computeVertexNormals();
      return g;
    };
    for (let i = 0; i < 70; i++) {
      const a = rnd() * 6.283,
        d = Math.sqrt(rnd()) * 0.86;
      const u = Math.cos(a) * d * R0,
        v = Math.sin(a) * d * R0 * ZS;
      if (Math.hypot(u - CPOOL[0], v - CPOOL[1]) < 1.6) continue;
      const cy = ceilY(u, v);
      if (cy < 1.9) continue;
      const h = 0.3 + rnd() * (i % 4 ? 0.8 : 1.6),
        s = new T.Mesh(spike(0.06 + h * 0.12, h), i % 3 ? stM : stM2);
      s.rotation.x = Math.PI;
      s.position.set(u, cy - h / 2 + 0.4, v);
      cg.add(s);
      out.stal.push(s);
    }
    for (let i = 0; i < 26; i++) {
      const a = rnd() * 6.283,
        rr = CAVE_R * (0.88 + rnd() * 0.3);
      const u = Math.cos(a) * rr,
        v = Math.sin(a) * rr * ZS;
      if (v > CAVE_R * 0.6 && Math.abs(u) < 2.2) continue;
      const h = 0.35 + rnd() * 0.9;
      const s = new T.Mesh(spike(0.12 + h * 0.14, h), i % 3 ? stM : stM2);
      s.position.set(u, cHAt(u + CX, v + CZ) + h / 2 - 0.05, v);
      s.castShadow = true;
      cg.add(s);
    }
    for (const [u, v] of [
      [-6.4, -1.8],
      [6.8, -0.6],
    ]) {
      const top = ceilY(u, v);
      const pr = [];
      for (let k = 0; k <= 12; k++) {
        const y = (k / 12) * (top + 0.3);
        const t = y / (top + 0.3);
        pr.push(new T.Vector2(0.2 + 0.45 * Math.pow(1 - t, 3) + 0.35 * Math.pow(t, 3) + 0.03 * Math.sin(k * 2.1), y));
      }
      const c = new T.Mesh(new T.LatheGeometry(pr, 12), stM);
      jit(c.geometry, 0.06, u);
      c.position.set(u, -0.05, v);
      c.castShadow = true;
      cg.add(c);
    }
    // glow worms on the ceiling + glowing mushrooms + moss tufts
    const glowTex = cvt(64, 64, c => {
      const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.35, 'rgba(255,255,255,.45)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gr;
      c.fillRect(0, 0, 64, 64);
    });
    {
      const gp = [];
      for (let i = 0; i < 380; i++) {
        const a = rnd() * 6.283,
          d = Math.sqrt(rnd()) * 0.93;
        const u = Math.cos(a) * d * R0,
          v = Math.sin(a) * d * R0 * ZS;
        gp.push(u, ceilY(u, v) - 0.08, v);
      }
      const gg2 = new T.BufferGeometry();
      gg2.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
      const pts = new T.Points(
        gg2,
        new T.PointsMaterial({
          map: glowTex,
          color: 0x9fe8ff,
          size: 0.22,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          fog: false,
        }),
      );
      cg.add(pts);
      out.ticks.push(() => {
        pts.material.opacity = 0.75 + 0.25 * Math.sin(performance.now() / 900);
      });
    }
    {
      const capM = [
          new T.MeshStandardMaterial({ color: 0x5fe0d0, emissive: 0x2fc0b8, emissiveIntensity: 0.9, roughness: 0.4 }),
          new T.MeshStandardMaterial({ color: 0xf59ad0, emissive: 0xd0508e, emissiveIntensity: 0.8, roughness: 0.4 }),
        ],
        stemM = new T.MeshStandardMaterial({ color: 0xf2e8da, roughness: 0.7 });
      const SP = [
        [-6.2, 0.6],
        [-5.0, 3.6],
        [-2.6, 5.0],
        [3.4, 4.9],
        [5.9, 2.2],
        [6.0, -3.4],
        [-3.6, -5.4],
        [2.6, -5.6],
        [-6.6, -3.6],
        [4.8, -1.2],
      ];
      SP.forEach(([u, v], k) => {
        const g = new T.Group();
        const n = 3 + (k % 3);
        for (let i = 0; i < n; i++) {
          const h = 0.12 + ((i * 7 + k) % 5) * 0.05,
            r = 0.07 + ((i + k) % 3) * 0.035;
          const st = new T.Mesh(new T.CylinderGeometry(r * 0.3, r * 0.38, h, 7), stemM);
          st.position.set(((i % 3) - 1) * 0.16, h / 2, (Math.floor(i / 3) - 0.3) * 0.18);
          const cp = new T.Mesh(new T.SphereGeometry(r, 12, 8, 0, 6.283, 0, Math.PI / 2), capM[k % 2]);
          cp.scale.y = 0.7;
          cp.position.set(st.position.x, h, st.position.z);
          g.add(st, cp);
        }
        const gs = new T.Sprite(
          new T.SpriteMaterial({
            map: glowTex,
            color: k % 2 ? 0xff8ac8 : 0x6ff0e0,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        gs.scale.setScalar(1.1);
        gs.position.y = 0.2;
        g.add(gs);
        g.position.set(u, cHAt(u + CX, v + CZ), v);
        g.rotation.y = k;
        cg.add(g);
        inkify(g, 0.008);
      });
      const mM = new T.MeshStandardMaterial({ color: 0x6aa050, roughness: 1 });
      for (let i = 0; i < 40; i++) {
        const a = rnd() * 6.283,
          rr = CAVE_R * (0.8 + rnd() * 0.25);
        const u = Math.cos(a) * rr,
          v = Math.sin(a) * rr * ZS;
        const t2 = new T.Mesh(rockGeo(0.16 + rnd() * 0.14, i, 1), mM);
        t2.scale.y = 0.35;
        t2.position.set(u, cHAt(u + CX, v + CZ) + 0.02, v);
        t2.userData.noink = 1;
        cg.add(t2);
      }
    }
    // the pool: soft edge, deep middle, rocky rim, moving ripples
    {
      const [pu, pv, pr] = CPOOL;
      const rip = cvt(256, 256, (c, w, h) => {
        c.fillStyle = '#3fb8c8';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(220,255,255,.13)';
        c.lineWidth = 1.2;
        for (let i = 0; i < 90; i++) {
          const x = (i * 97) % w,
            y = (i * 53) % h,
            r = 5 + (i % 5) * 4;
          c.beginPath();
          c.ellipse(x, y, r, r * 0.55, (i % 7) * 0.5, 0, Math.PI * 1.3);
          c.stroke();
        }
      });
      rip.wrapS = rip.wrapT = T.RepeatWrapping;
      rip.repeat.set(2, 2);
      const alpha = cvt(128, 128, c => {
        const gr = c.createRadialGradient(64, 64, 30, 64, 64, 64);
        gr.addColorStop(0, '#fff');
        gr.addColorStop(0.75, '#ddd');
        gr.addColorStop(1, '#000');
        c.fillStyle = gr;
        c.fillRect(0, 0, 128, 128);
      });
      const pw = new T.Mesh(
        new T.CircleGeometry(pr + 0.45, 56),
        new T.MeshStandardMaterial({
          map: rip,
          alphaMap: alpha,
          color: 0xffffff,
          roughness: 0.06,
          metalness: 0.1,
          transparent: true,
          opacity: 0.9,
          emissive: 0x1a6a78,
          emissiveIntensity: 0.55,
          depthWrite: false,
        }),
      );
      pw.rotation.x = -Math.PI / 2;
      pw.position.set(pu, -0.28, pv);
      pw.userData.noink = 1;
      cg.add(pw);
      const deep = new T.Mesh(
        new T.CircleGeometry(pr * 0.7, 40),
        new T.MeshBasicMaterial({ color: 0x0e4a5a, transparent: true, opacity: 0.55, depthWrite: false }),
      );
      deep.rotation.x = -Math.PI / 2;
      deep.position.set(pu, -0.5, pv);
      deep.userData.noink = 1;
      cg.add(deep);
      out.ticks.push(dt => {
        rip.offset.x += dt * 0.03;
        rip.offset.y += dt * 0.018;
      });
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * 6.283 + rnd() * 0.15;
        if (Math.abs(Math.atan2(Math.sin(a - 2.3), Math.cos(a - 2.3))) < 0.45) continue;
        const s = 0.16 + rnd() * 0.2;
        const r = new T.Mesh(rockGeo(s, i * 3.1), rockM[(i + 2) % 5]);
        r.scale.y = 0.5;
        const d = pr + 0.38 + rnd() * 0.2;
        r.position.set(pu + Math.cos(a) * d, -0.14 + s * 0.1, pv + Math.sin(a) * d);
        r.castShadow = true;
        cg.add(r);
      }
      // the sunbeam: a soft cone from a ragged skylight in the roof
      const cy = ceilY(pu, pv);
      const bt = cvt(32, 128, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(255,244,205,.0)');
        gr.addColorStop(0.12, 'rgba(255,244,205,.55)');
        gr.addColorStop(1, 'rgba(255,244,205,0)');
        c.fillStyle = gr;
        c.fillRect(0, 0, w, h);
      });
      const beam = new T.Mesh(
        new T.CylinderGeometry(0.6, 1.7, cy + 0.3, 28, 1, true),
        new T.MeshBasicMaterial({
          map: bt,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          fog: false,
        }),
      );
      beam.position.set(pu, cy / 2 - 0.15, pv);
      beam.userData.noink = 1;
      cg.add(beam);
      const sky = new T.Sprite(
        new T.SpriteMaterial({
          map: glowTex,
          color: 0xfff6d8,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          fog: false,
        }),
      );
      sky.scale.setScalar(2.2);
      sky.position.set(pu, cy - 0.1, pv);
      cg.add(sky);
      const sp = new T.SpotLight(0xfff0c8, 4, cy + 3, 0.45, 0.7, 1.2);
      sp.position.set(pu, cy, pv);
      sp.target.position.set(pu, -0.3, pv);
      cg.add(sp, sp.target);
      const spk = [];
      for (let i = 0; i < 18; i++) {
        const m = new T.Sprite(
          new T.SpriteMaterial({
            map: glowTex,
            color: 0xfff2c0,
            transparent: true,
            opacity: 0.7,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        m.scale.setScalar(0.07);
        m.userData = { a: rnd() * 6.3, r: rnd() * 1.2, y: rnd() * cy, s: 0.2 + rnd() * 0.3 };
        cg.add(m);
        spk.push(m);
      }
      let t2 = 0;
      out.ticks.push(dt => {
        t2 += dt;
        for (const m of spk) {
          const q = m.userData;
          q.y -= dt * q.s * 0.4;
          if (q.y < 0) q.y = cy;
          m.position.set(pu + Math.cos(q.a + t2 * 0.2) * q.r, q.y, pv + Math.sin(q.a + t2 * 0.2) * q.r);
        }
      });
    }
    // glowing crystals: 6 clusters you can pick a gem from each day
    const CR = [
      [-4.6, -2.6, 0xb98be0],
      [-2.8, -4.4, 0x7fe0e8],
      [1.6, -4.8, 0xf7a8c8],
      [4.9, -3.4, 0xffd04a],
      [-5.4, 1.6, 0x42c99a],
      [5.6, 2.2, 0xe8f0ff],
    ];
    out.crystals = [];
    for (const [u, v, col] of CR) {
      const g = new T.Group(),
        gi = new T.Group();
      gi.scale.setScalar(1.25);
      g.add(gi);
      const m = new T.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.75,
          roughness: 0.12,
          metalness: 0.05,
          transparent: true,
          opacity: 0.92,
        }),
        mIn = new T.MeshBasicMaterial({ color: new T.Color(col).lerp(new T.Color(0xffffff), 0.6) });
      const base = new T.Mesh(rockGeo(0.42, u * 3), rockM[1]);
      base.scale.set(1.3, 0.45, 1.1);
      base.position.y = 0.08;
      gi.add(base);
      for (let i = 0; i < 9; i++) {
        const big = i === 0,
          h = big ? 0.75 : 0.25 + ((i * 5) % 7) * 0.07,
          r = big ? 0.13 : 0.05 + (i % 3) * 0.02;
        const c = new T.Group();
        const body = new T.Mesh(new T.CylinderGeometry(r, r * 1.05, h, 6), m);
        body.position.y = h / 2;
        c.add(body);
        const tip = new T.Mesh(new T.ConeGeometry(r, r * 1.8, 6), m);
        tip.position.y = h + r * 0.9;
        c.add(tip);
        if (big) {
          const core = new T.Mesh(new T.CylinderGeometry(r * 0.35, r * 0.35, h * 0.8, 6), mIn);
          core.position.y = h * 0.45;
          core.userData.noink = 1;
          c.add(core);
        }
        const a = big ? 0 : ((i - 1) / 8) * 6.283,
          dd = big ? 0 : 0.18 + (i % 2) * 0.08;
        c.position.set(Math.cos(a) * dd, 0.12, Math.sin(a) * dd * 0.85);
        c.rotation.set(Math.sin(a) * (big ? 0 : 0.55), 0, -Math.cos(a) * (big ? 0 : 0.55));
        gi.add(c);
      }
      for (let i = 0; i < 5; i++) {
        const a = rnd() * 6.283;
        const sh = new T.Mesh(new T.ConeGeometry(0.035, 0.12, 5), m);
        sh.position.set(Math.cos(a) * (0.6 + rnd() * 0.3), 0.05, Math.sin(a) * (0.6 + rnd() * 0.3));
        sh.rotation.z = rnd() - 0.5;
        gi.add(sh);
      }
      const gs = new T.Sprite(
        new T.SpriteMaterial({
          map: glowTex,
          color: col,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      gs.scale.setScalar(1.9);
      gs.position.y = 0.5;
      gi.add(gs);
      const pl = new T.PointLight(col, 1.6, 4.2, 1.6);
      pl.position.y = 0.6;
      g.add(pl);
      g.position.set(u, cHAt(u + CX, v + CZ), v);
      cg.add(g);
      inkify(gi);
      out.crystals.push({ x: CX + u, z: CZ + v, g, m });
    }
    // the treasure chest: planks, iron corners, studs, a lock, coins inside, on a stone step
    {
      const g = new T.Group();
      const wd = M(0x9a6a44, { roughness: 0.85 }),
        wd2 = M(0x7a4e30, { roughness: 0.9 }),
        fe = M(0x4a4450, { metalness: 0.6, roughness: 0.45 }),
        gd = M(0xffd04a, { metalness: 0.6, roughness: 0.3, emissive: 0x6a4a00, emissiveIntensity: 0.4 });
      const step = new T.Mesh(rockGeo(0.62, 5, 1), rockM[3]);
      step.scale.set(1.25, 0.3, 0.95);
      step.position.y = 0.06;
      g.add(step);
      const body = new T.Group();
      body.position.y = 0.2;
      g.add(body);
      for (let i = 0; i < 3; i++) {
        const p = new T.Mesh(new T.BoxGeometry(0.8, 0.14, 0.5), i % 2 ? wd2 : wd);
        p.position.y = 0.08 + i * 0.15;
        body.add(p);
      }
      for (const x of [-0.36, 0.36])
        for (const z of [-0.23, 0.23]) {
          const c = new T.Mesh(new T.BoxGeometry(0.1, 0.46, 0.07), fe);
          c.position.set(x, 0.23, z);
          body.add(c);
        }
      for (const x of [-0.2, 0.2]) {
        const b = new T.Mesh(new T.BoxGeometry(0.06, 0.47, 0.52), gd);
        b.position.set(x, 0.24, 0);
        body.add(b);
      }
      for (let i = 0; i < 8; i++) {
        const s = new T.Mesh(new T.SphereGeometry(0.018, 6, 4), gd);
        s.position.set(-0.36 + (i % 4) * 0.24, 0.1 + Math.floor(i / 4) * 0.26, 0.262);
        body.add(s);
      }
      const lid = new T.Group();
      lid.position.set(0, 0.45 + 0.2, -0.25);
      g.add(lid);
      const lg = new T.Group();
      lg.position.z = 0.25;
      lid.add(lg);
      for (let i = 0; i < 4; i++) {
        const a0 = (i / 4) * Math.PI;
        const pl = new T.Mesh(
          new T.CylinderGeometry(0.25, 0.25, 0.8, 10, 1, true, a0, Math.PI / 4 + 0.02),
          i % 2 ? wd2 : wd,
        );
        pl.material = pl.material.clone();
        pl.material.side = T.DoubleSide;
        pl.rotation.z = Math.PI / 2;
        pl.rotation.y = Math.PI / 2;
        lg.add(pl);
      }
      for (const x of [-0.2, 0.2]) {
        const b = new T.Mesh(new T.TorusGeometry(0.255, 0.022, 6, 18, Math.PI), gd);
        b.rotation.y = Math.PI / 2;
        b.position.x = x;
        lg.add(b);
      }
      const lk = new T.Mesh(new T.BoxGeometry(0.13, 0.16, 0.05), gd);
      lk.position.set(0, -0.02, 0.27);
      lg.add(lk);
      const kh = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.06, 8), fe);
      kh.rotation.x = Math.PI / 2;
      kh.position.set(0, -0.02, 0.29);
      lg.add(kh);
      const coins = new T.Group();
      coins.position.y = 0.62;
      for (let i = 0; i < 14; i++) {
        const c = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.015, 12), gd);
        c.position.set((rnd() - 0.5) * 0.6, rnd() * 0.08, (rnd() - 0.5) * 0.34);
        c.rotation.set(rnd() - 0.5, 0, rnd() - 0.5);
        coins.add(c);
      }
      const heap = new T.Mesh(new T.SphereGeometry(0.3, 14, 8, 0, 6.283, 0, Math.PI / 2), gd);
      heap.scale.set(1.25, 0.3, 0.75);
      coins.add(heap);
      coins.visible = false;
      g.add(coins);
      for (let i = 0; i < 6; i++) {
        const c = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.015, 12), gd);
        c.position.set(0.55 + (rnd() - 0.5) * 0.3, 0.03 + i * 0.016, 0.25 + (rnd() - 0.5) * 0.2);
        g.add(c);
      } // a little coin stack beside it
      const gl = new T.PointLight(0xffc860, 1.4, 3.5, 1.5);
      gl.position.set(0, 0.9, 0.5);
      g.add(gl);
      g.scale.setScalar(1.5);
      g.position.set(-0.4, 0, -4.9);
      cg.add(g);
      inkify(g);
      out.chest = { x: CX - 0.4, z: CZ - 4.9, g, lid, coins };
    }
    // the way out: a rocky arch, daylight and the waterfall pouring past it, mist at the foot
    {
      const ez = R0 * ZS - 0.45;
      const lightC = cvt(64, 128, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#e8fbff');
        gr.addColorStop(1, '#9fdcef');
        c.fillStyle = gr;
        c.fillRect(0, 0, w, h);
      });
      const sh = new T.Shape();
      sh.moveTo(-1.0, -0.1);
      sh.lineTo(-1.0, 1.1);
      sh.absarc(0, 1.1, 1.0, Math.PI, 0, true);
      sh.lineTo(1.0, -0.1);
      const o = new T.Mesh(new T.ShapeGeometry(sh, 24), new T.MeshBasicMaterial({ map: lightC, fog: false }));
      o.position.set(0, 0, ez + 0.3);
      o.rotation.y = Math.PI;
      o.userData.noink = 1;
      cg.add(o);
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI;
        const s = 0.3 + rnd() * 0.22;
        const r = new T.Mesh(rockGeo(s, i * 5.7), rockM[i % 5]);
        r.position.set(
          Math.cos(a) * 1.15,
          i === 0 || i === 14 ? 0.25 : 1.1 + Math.sin(a) * 1.15,
          ez + 0.05 + rnd() * 0.15,
        );
        if (i === 0 || i === 14) r.scale.y = 1.6;
        r.castShadow = true;
        cg.add(r);
      }
      for (const sx of [-1, 1]) {
        const r = new T.Mesh(rockGeo(0.4, sx * 4), rockM[2]);
        r.position.set(sx * 1.25, 0.7, ez);
        r.scale.set(0.7, 1.8, 0.7);
        cg.add(r);
      }
      const wf = new T.Mesh(
        new T.PlaneGeometry(2.1, 2.5, 1, 1),
        new T.MeshBasicMaterial({ map: ftex, transparent: true, opacity: 0.8, depthWrite: false, fog: false }),
      );
      wf.position.set(0, 1.2, ez + 0.2);
      wf.rotation.y = Math.PI;
      wf.userData.noink = 1;
      cg.add(wf);
      const mist = [];
      for (let i = 0; i < 7; i++) {
        const m = new T.Sprite(
          new T.SpriteMaterial({ map: glowTex, color: 0xe8fbff, transparent: true, opacity: 0.35, depthWrite: false }),
        );
        m.userData = { s: 0.6 + rnd() * 0.5, x: (rnd() - 0.5) * 1.6 };
        m.position.set(m.userData.x, 0.25, ez - 0.1);
        cg.add(m);
        mist.push(m);
      }
      let t3 = 0;
      out.ticks.push(dt => {
        t3 += dt;
        mist.forEach((m, i) => {
          const k = (t3 * 0.5 + i / 7) % 1;
          m.scale.setScalar(m.userData.s * (0.7 + k * 0.8));
          m.material.opacity = 0.4 * (1 - k);
          m.position.y = 0.2 + k * 0.5;
        });
      });
      const dl = new T.PointLight(0xcff2ff, 2.0, 7, 1.4);
      dl.position.set(0, 1.4, ez - 0.8);
      cg.add(dl);
      out.exit = [CX, CZ + CAVE_R * 0.82 - 0.9];
    }
    // cool fill light + slow motes
    const hl = new T.PointLight(0x9fbcff, 1.6, 16, 1.2);
    hl.position.set(0, 3.4, 0);
    cg.add(hl);
    const wl = new T.PointLight(0xffd8a8, 0.8, 12, 1.4);
    wl.position.set(-3, 2.2, -3);
    cg.add(wl);
    const motes = [];
    for (let i = 0; i < 24; i++) {
      const m = new T.Sprite(
        new T.SpriteMaterial({
          map: glowTex,
          color: 0xcfe8ff,
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      m.scale.setScalar(0.09);
      m.userData = { a: rnd() * 6.3, r: 1 + rnd() * 5, y: 0.5 + rnd() * 2.5, s: 0.2 + rnd() * 0.4 };
      cg.add(m);
      motes.push(m);
    }
    let t1 = 0;
    out.ticks.push(dt => {
      t1 += dt;
      for (const m of motes) {
        const u = m.userData;
        m.position.set(
          Math.cos(u.a + t1 * u.s * 0.2) * u.r,
          u.y + Math.sin(t1 * u.s + u.a) * 0.3,
          Math.sin(u.a + t1 * u.s * 0.2) * u.r * 0.8,
        );
      }
      for (const c of out.crystals) c.m.emissiveIntensity = 0.6 + 0.25 * Math.sin(t1 * 1.7 + c.x);
    });
  }
  out.tick = dt => {
    for (const f of out.ticks) f(dt);
  };
  return out;
}
