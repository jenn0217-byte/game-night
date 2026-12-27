// Lavi Island world: terrain, water, buildings, nature and detail props. Built from the approved round 3 mock-up.
import { canopy } from './soft.js'; // t
import { sIsl, sHAt, cIsl, cHAt, dressSunset } from './sunset.js'; // Sunset Isle + the waterfall cave
export async function buildWorld(env) {
  const { T, sc, BGU, GLTFLoader } = env;
  const USED = new Set();
  const BOARD = {};
  const PLOTS = [],
    TREES = [],
    MAILBOX = [];
  const INKW = 0.014;
  const INK = new T.MeshBasicMaterial({ color: 0x2a1c38, side: T.BackSide });
  INK.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <begin_vertex>', 'vec3 transformed=position+normal*OUTW;')
      .replace('void main() {', 'uniform float OUTW;\nvoid main() {');
    s.uniforms.OUTW = { value: 0.012 };
  };
  const INKG = new WeakMap();
  function inkify(root, w) {
    root.updateMatrixWorld(true);
    const adds = [];
    root.traverse(o => {
      if (o.isMesh && !o.isSkinnedMesh && !o.userData.noink) {
        /* one outline shell per source geometry */ const sg = o.geometry,
          pv = sg.getAttribute('position').version;
        let ce = INKG.get(sg);
        let g = ce && ce.v === pv ? ce.g : null;
        if (!g) {
          g = new T.BufferGeometry();
          g.setAttribute('position', sg.getAttribute('position').clone());
          if (sg.index) g.setIndex(sg.index.clone());
          g = BGU.mergeVertices(g, 1e-3);
          g.computeVertexNormals();
          INKG.set(sg, { v: pv, g });
        }
        const s = new T.Vector3();
        o.getWorldScale(s);
        const m = INK.clone();
        const ww = (w || INKW) / Math.max(0.0001, (s.x + s.y + s.z) / 3);
        m.onBeforeCompile = sh => {
          sh.vertexShader = sh.vertexShader.replace(
            '#include <begin_vertex>',
            'vec3 transformed=position+normal*' + ww.toFixed(5) + ';',
          );
        };
        const h = new T.Mesh(g, m);
        h.userData.noink = 1;
        adds.push([o, h]);
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    adds.forEach(([o, h]) => o.add(h));
    return root;
  }
  /* join pieces that never move into one mesh per look (outlines too) */
  function staticMerge(g, keep, prot) {
    try {
      g.updateMatrixWorld(true);
      const inv = new T.Matrix4().copy(g.matrixWorld).invert();
      const B = new Map(),
        kill = [];
      const ok = o =>
        o.isMesh &&
        !o.isSkinnedMesh &&
        !o.isInstancedMesh &&
        !o.morphTargetInfluences &&
        o.geometry &&
        o.geometry.attributes.position &&
        !Object.keys(o.geometry.morphAttributes || {}).length &&
        !o.renderOrder &&
        o.visible &&
        o.geometry.drawRange.count === Infinity;
      const mk = m =>
        prot.has(m)
          ? m.uuid
          : [
              m.type,
              m.color && m.color.getHex(),
              m.emissive && m.emissive.getHex(),
              m.emissiveIntensity,
              m.roughness,
              m.metalness,
              m.map && m.map.uuid,
              m.side,
              m.transparent,
              m.opacity,
              m.depthWrite,
              m.depthTest,
              m.alphaTest,
              m.vertexColors,
              m.flatShading,
              m.toneMapped,
              m.fog,
              m.blending,
              m.polygonOffset,
              m.onBeforeCompile ? String(m.onBeforeCompile) : '',
            ].join('|');
      g.traverse(o => {
        if (!ok(o)) return;
        for (let q = o; q && q !== g; q = q.parent) {
          if (keep.has(q) || !q.visible) return;
        }
        if (!o.children.every(c => ok(c) && !c.children.length)) return;
        const M4 = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
        if (M4.determinant() < 0) return;
        const ink = !!o.userData.noink && !Array.isArray(o.material) && o.material.side === T.BackSide;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const ge = o.geometry;
        const grs =
          Array.isArray(o.material) && ge.groups.length ? ge.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
        const ni = ge.index ? ge.toNonIndexed() : ge.clone();
        if (!ni.attributes.normal) ni.computeVertexNormals();
        ni.applyMatrix4(M4);
        const n = ni.attributes.position.count;
        for (const gr of grs) {
          const m = mats[gr.materialIndex];
          if (!m) continue;
          const s0 = Math.min(gr.start, n),
            c = Math.min(gr.count, n - s0);
          if (c <= 0) continue;
          const vc = !ink && m.vertexColors,
            cz = vc && ni.attributes.color ? ni.attributes.color.itemSize : 3;
          const k = mk(m) + '|' + o.castShadow + '|' + o.receiveShadow + '|' + (ink ? 'i' : 'm') + cz;
          const sub = new T.BufferGeometry();
          for (const a of ink
            ? ['position', 'normal']
            : vc
              ? ['position', 'normal', 'uv', 'color']
              : ['position', 'normal', 'uv']) {
            const at =
              ni.attributes[a] ||
              (a === 'color'
                ? new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)
                : new T.BufferAttribute(new Float32Array(n * 2), 2));
            sub.setAttribute(
              a,
              new T.BufferAttribute(at.array.slice(s0 * at.itemSize, (s0 + c) * at.itemSize), at.itemSize),
            );
          }
          let b = B.get(k);
          if (!b) {
            b = { m, cs: o.castShadow, rs: o.receiveShadow, ink, L: [] };
            B.set(k, b);
          }
          b.L.push(sub);
        }
        kill.push(o);
      });
      const out = [];
      for (const b of B.values()) {
        const geo = BGU.mergeGeometries(b.L, false);
        if (!geo) return g;
        out.push([geo, b]);
      }
      for (const o of kill) o.removeFromParent();
      for (const [geo, b] of out) {
        geo.computeBoundingSphere();
        const me = new T.Mesh(geo, b.m);
        me.castShadow = b.cs;
        me.receiveShadow = b.rs;
        if (b.ink) me.userData.noink = 1;
        me.userData.merged = 1;
        g.add(me);
      }
      g.updateMatrixWorld(true);
      g.userData.merged = [kill.length, out.length];
    } catch (e) {
      console.warn('staticMerge', e);
    }
    return g;
  }

  /* model loading */
  const LD = new GLTFLoader();
  const cache = {};
  const MB = new URL('./m/', import.meta.url).href;
  const KP = env.KP || { n: MB + 'n/', f: MB + 'f/', h: MB + 'h/', t: MB + 't/', s: MB + 's/' };
  /* soft round trees, pines and bushes (built here) instead of the blocky low-poly ones */
  const PROC = {
    'n:tent_detailedOpen': 'tent',
    'n:flower_redA': 'fl:e7478f:A',
    'n:flower_redB': 'fl:ff6b6b:B',
    'n:flower_yellowA': 'fl:ffc52e:A',
    'n:flower_yellowB': 'fl:fff3a0:B',
    'n:flower_purpleA': 'fl:a77be0:A',
    'n:flower_purpleB': 'fl:ff9cc8:B',
    'n:tree_oak': 'roundC',
    'n:tree_default': 'roundA',
    'n:tree_fat': 'roundB',
    'n:tree_pineRoundA': 'pine',
    'n:tree_pineRoundC': 'pine',
    'n:tree_pineRoundE': 'pine',
    'n:tree_pineDefaultA': 'pine',
    'n:plant_bushLarge': 'bushL',
    'n:plant_bush': 'bush',
    'n:tree_palmTall': 'palm',
    'n:rock_smallA': 'rock',
    'n:grass_leafsLarge': 'grassL',
    'n:plant_flatTall': 'reeds',
  }; // palms, rocks, grass and reeds are soft procedural models too
  const PG = {};
  let pseed = 11;
  const prnd = () => (pseed = (pseed * 16807) % 2147483647) / 2147483647;
  function blobs(list, det, col0, col1, wob) {
    const gs = list.map(([x, y, z, r, sy]) => {
      const g = new T.IcosahedronGeometry(r, det);
      const pa = g.getAttribute('position');
      for (let i = 0; i < pa.count; i++) {
        const vx = pa.getX(i),
          vy = pa.getY(i),
          vz = pa.getZ(i);
        const n = 1 + wob * (Math.sin(vx * 7.1 + vz * 3.3) * 0.5 + Math.sin(vy * 9.7 + vx * 2.1) * 0.5);
        pa.setXYZ(i, vx * n, vy * n * (sy || 1), vz * n);
      }
      g.translate(x, y, z);
      return g;
    });
    let g = BGU.mergeGeometries(gs.map(x => (x.index ? x.toNonIndexed() : x)));
    g = BGU.mergeVertices(g, 1e-4);
    g.computeVertexNormals();
    g.computeBoundingBox();
    const b = g.boundingBox,
      pa = g.getAttribute('position'),
      c = [],
      A = new T.Color(col0),
      B = new T.Color(col1),
      k = new T.Color();
    for (let i = 0; i < pa.count; i++) {
      const t = (pa.getY(i) - b.min.y) / Math.max(0.001, b.max.y - b.min.y);
      k.copy(A).lerp(B, Math.min(1, Math.max(0, t * 1.15)));
      c.push(k.r, k.g, k.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return g;
  }
  function trunk(h, r0, r1) {
    const g = new T.CylinderGeometry(r1, r0, h, 9, 3);
    g.translate(0, h / 2, 0);
    const pa = g.getAttribute('position');
    for (let i = 0; i < pa.count; i++) {
      const y = pa.getY(i);
      pa.setX(i, pa.getX(i) + Math.sin(y * 2.2) * 0.04);
    }
    g.computeVertexNormals();
    return g;
  }
  function vcol(g, A, B, f) {
    g.computeBoundingBox();
    const b = g.boundingBox,
      pa = g.getAttribute('position'),
      c = [],
      a = new T.Color(A),
      bb = new T.Color(B),
      k = new T.Color();
    for (let i = 0; i < pa.count; i++) {
      const t = f
        ? f(pa.getX(i), pa.getY(i), pa.getZ(i), b)
        : (pa.getY(i) - b.min.y) / Math.max(0.001, b.max.y - b.min.y);
      k.copy(a).lerp(bb, Math.max(0, Math.min(1, t)));
      c.push(k.r, k.g, k.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return g;
  }
  function palmGeo() {
    // banded curved trunk, 8 drooping fronds, coconuts
    const segs = [],
      N = 9,
      pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      pts.push(new T.Vector3(0.55 * t * t, 2.75 * t, 0));
    }
    for (let i = 0; i < N; i++) {
      const a = pts[i],
        b = pts[i + 1],
        d = b.clone().sub(a),
        L = d.length();
      const r0 = 0.15 - (0.05 * i) / N,
        r1 = 0.15 - (0.05 * (i + 1)) / N;
      const c = new T.CylinderGeometry(r1 * 1.0, r0 * 1.12, L * 1.02, 10, 1);
      c.translate(0, L / 2, 0);
      c.rotateZ(-Math.atan2(d.x, d.y));
      c.translate(a.x, a.y, a.z);
      vcol(c, i % 2 ? 0x8a6242 : 0x9f7650, i % 2 ? 0xa77d55 : 0xb88d62);
      segs.push(c.toNonIndexed());
    }
    const tr = BGU.mergeGeometries(segs);
    tr.computeVertexNormals();
    const top = pts[N],
      fr = [];
    for (let k = 0; k < 8; k++) {
      const L = 1.45 + (k % 3) * 0.15,
        g = new T.PlaneGeometry(1, 1, 10, 2);
      const pa = g.getAttribute('position');
      for (let i = 0; i < pa.count; i++) {
        const u = pa.getX(i) + 0.5,
          v = pa.getY(i);
        const w =
          Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.6) *
          0.34 *
          (1 + (Math.round(u * 10) % 2 ? 0.18 : -0.18) * (u > 0.15 ? 1 : 0));
        const x = u * L,
          z = v * w * 2 * 0.5;
        pa.setXYZ(i, x, -x * x * 0.32 + 0.25 * x - Math.abs(z) * 0.25, z);
      }
      vcol(g, 0x2f8a45, 0x7fcf5c, x => x / L);
      g.rotateY((k * Math.PI * 2) / 8 + (k % 2) * 0.2);
      g.translate(top.x, top.y - 0.02, top.z);
      fr.push(g.toNonIndexed());
    }
    const fronds = BGU.mergeGeometries(fr);
    fronds.computeVertexNormals();
    fronds.userData.frond = 1;
    const cn = [];
    for (let k = 0; k < 3; k++) {
      const s = new T.SphereGeometry(0.1, 10, 8);
      s.translate(top.x + Math.cos(k * 2.1) * 0.13, top.y - 0.14, top.z + Math.sin(k * 2.1) * 0.13);
      cn.push(s.toNonIndexed());
    }
    const co = BGU.mergeGeometries(cn);
    return [
      [tr, 0xffffff],
      [fronds, 0xffffff],
      [co, 0x7a5232],
    ];
  }
  function bladeClump(n, h0, h1, spread, A, B, heads) {
    const gs = [];
    for (let k = 0; k < n; k++) {
      const h = h0 + ((h1 - h0) * ((k * 37) % 11)) / 11,
        g = new T.PlaneGeometry(0.07, h, 1, 4);
      const pa = g.getAttribute('position');
      for (let i = 0; i < pa.count; i++) {
        const y = pa.getY(i) + h / 2,
          t = y / h;
        pa.setXYZ(i, pa.getX(i) * (1 - t * 0.85), y, t * t * h * 0.35);
      }
      g.rotateY(k * 2.4);
      const a = k * 2.4,
        r = (spread * ((k * 53) % 7)) / 7;
      g.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
      vcol(g, A, B);
      gs.push(g.toNonIndexed());
    }
    const parts = [[BGU.mergeGeometries(gs), 0xffffff]];
    if (heads) {
      const hs = [];
      for (let k = 0; k < heads; k++) {
        const c = new T.CapsuleGeometry(0.035, 0.16, 4, 8);
        c.translate(Math.cos(k * 2.6) * 0.06, h1 * 0.92 + k * 0.05, Math.sin(k * 2.6) * 0.06);
        hs.push(c.toNonIndexed());
      }
      parts.push([BGU.mergeGeometries(hs), 0x7a4e2e]);
    }
    return parts;
  }
  function cg(g, c) {
    g = g.index ? g.toNonIndexed() : g;
    const n = g.getAttribute('position').count,
      a = new Float32Array(n * 3),
      k = new T.Color(c);
    for (let i = 0; i < n; i++) {
      a[i * 3] = k.r;
      a[i * 3 + 1] = k.g;
      a[i * 3 + 2] = k.b;
    }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    return g;
  }
  function flowerGeo(col, v) {
    /* soft flowers: stem, two leaves, round petals and a centre (was the triangle chips) */ const gs = [];
    const heads =
      v === 'B'
        ? [
            [0.05, 0.78, 0, 0.85],
            [-0.12, 0.6, 0.06, 0.7],
          ]
        : [[0, 0.82, 0, 1]];
    for (const [hx, hy, hz, s] of heads) {
      const st = new T.CylinderGeometry(0.018, 0.022, hy, 6);
      st.translate(hx * 0.5, hy / 2, hz * 0.5);
      gs.push(cg(st, 0x4f9e40));
      const n = v === 'B' ? 6 : 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        const p = new T.SphereGeometry(0.085 * s, 8, 6);
        p.scale(1, 0.38, 0.62);
        p.rotateY(-a);
        p.translate(hx + Math.cos(a) * 0.085 * s, hy, hz + Math.sin(a) * 0.085 * s);
        gs.push(cg(p, '#' + col));
      }
      const c = new T.SphereGeometry(0.05 * s, 10, 8);
      c.scale(1, 0.7, 1);
      c.translate(hx, hy + 0.025, hz);
      gs.push(cg(c, v === 'B' ? 0xfff6e0 : 0xffe066));
    }
    for (const s2 of [-1, 1]) {
      const l = new T.SphereGeometry(0.07, 8, 6);
      l.scale(1.6, 0.3, 0.7);
      l.rotateZ(s2 * 0.5);
      l.translate(s2 * 0.09, 0.22, 0);
      gs.push(cg(l, 0x5fae48));
    }
    const g = BGU.mergeGeometries(gs);
    g.computeVertexNormals();
    g.scale(0.42, 0.42, 0.42);
    return g;
  }
  function procGeo(kind) {
    if (PG[kind]) return PG[kind];
    let parts;
    if (kind === 'tent') {
      /* isl-r5t soft canvas tent: bowed sides, rounded ridge, pink + cream stripes, open door with flaps tied back, poles, pegs and ropes */
      const sh = new T.Shape();
      sh.moveTo(-0.8, 0);
      sh.quadraticCurveTo(-0.62, 0.62, -0.1, 1.08);
      sh.quadraticCurveTo(0, 1.14, 0.1, 1.08);
      sh.quadraticCurveTo(0.62, 0.62, 0.8, 0);
      sh.lineTo(0.72, 0);
      sh.quadraticCurveTo(0.56, 0.58, 0.08, 1.0);
      sh.quadraticCurveTo(0, 1.05, -0.08, 1.0);
      sh.quadraticCurveTo(-0.56, 0.58, -0.72, 0);
      sh.lineTo(-0.8, 0);
      let body = new T.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false, curveSegments: 16 });
      body.translate(0, 0, -0.75);
      body = body.toNonIndexed();
      body.deleteAttribute('uv');
      {
        const pa = body.getAttribute('position'),
          cs = [];
        const P = new T.Color(0xf28fb8),
          C = new T.Color(0xfff2e4),
          K = new T.Color();
        for (let i = 0; i < pa.count; i += 3) {
          const z = (pa.getZ(i) + pa.getZ(i + 1) + pa.getZ(i + 2)) / 3,
            y = (pa.getY(i) + pa.getY(i + 1) + pa.getY(i + 2)) / 3;
          K.copy(Math.floor((z + 0.75) / 0.3) % 2 ? C : P);
          if (y < 0.08) K.multiplyScalar(0.9);
          for (let j = 0; j < 3; j++) cs.push(K.r, K.g, K.b);
        }
        body.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
      }
      const back = new T.ShapeGeometry(sh.clone(), 16);
      const bs = new T.Shape();
      bs.moveTo(-0.74, 0);
      bs.quadraticCurveTo(-0.58, 0.6, -0.08, 1.03);
      bs.quadraticCurveTo(0, 1.08, 0.08, 1.03);
      bs.quadraticCurveTo(0.58, 0.6, 0.74, 0);
      bs.lineTo(-0.74, 0);
      const bk = cg(new T.ShapeGeometry(bs, 16).translate(0, 0, -0.74), 0xf7c6dc);
      const ds = new T.Shape();
      ds.moveTo(-0.42, 0);
      ds.quadraticCurveTo(-0.3, 0.45, 0, 0.78);
      ds.quadraticCurveTo(0.3, 0.45, 0.42, 0);
      ds.lineTo(-0.42, 0);
      const door = cg(new T.ShapeGeometry(ds, 12).translate(0, 0, 0.5), 0x7a4058);
      const fs = new T.Shape(bs.getPoints(24));
      fs.holes.push(new T.Path(ds.getPoints(16)));
      const front = cg(new T.ShapeGeometry(fs, 16).translate(0, 0, 0.74), 0xf7c6dc);
      const fr = [];
      for (const s of [-1, 1]) {
        const f = new T.Shape();
        f.moveTo(0, 0);
        f.lineTo(s * 0.3, 0.0);
        f.quadraticCurveTo(s * 0.2, 0.4, s * 0.04, 0.8);
        f.lineTo(0, 0);
        const g = cg(new T.ShapeGeometry(f, 8), 0xfff2e4);
        g.rotateY(-s * 0.5);
        g.translate(s * 0.5, 0, 0.78);
        fr.push(g);
        const tie = cg(new T.TorusGeometry(0.05, 0.015, 6, 12).translate(s * 0.62, 0.42, 0.82), 0xe7478f);
        fr.push(tie);
      }
      const mat = cg(new T.BoxGeometry(1.5, 0.02, 1.7).translate(0, 0.01, 0), 0xc9a77f);
      const pegs = [];
      for (const [x, z] of [
        [-1.15, 0.6],
        [1.15, 0.6],
        [-1.15, -0.6],
        [1.15, -0.6],
      ]) {
        pegs.push(cg(new T.CylinderGeometry(0.02, 0.01, 0.12, 6).translate(x, 0.05, z), 0x8a5a3c));
        const L = new T.Vector3(x, 0.05, z).distanceTo(new T.Vector3(Math.sign(x) * 0.45, 0.7, z));
        const rp = new T.CylinderGeometry(0.006, 0.006, L, 4);
        const mid = new T.Vector3((x + Math.sign(x) * 0.45) / 2, 0.375, z);
        const q = new T.Quaternion().setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          new T.Vector3(Math.sign(x) * 0.45 - x, 0.65, 0).normalize(),
        );
        rp.applyQuaternion(q);
        rp.translate(mid.x, mid.y, mid.z);
        pegs.push(cg(rp, 0xe9dcc8));
      }
      const poles = [];
      for (const z of [-0.78]) {
        poles.push(cg(new T.CylinderGeometry(0.025, 0.025, 1.25, 6).translate(0, 0.62, z), 0x9a6a44));
        poles.push(cg(new T.SphereGeometry(0.05, 8, 6).translate(0, 1.26, z), 0xffd447));
      }
      void back;
      PG[kind] = [
        [
          BGU.mergeGeometries(
            [body, bk, door, front, ...fr]
              .map(g => (g.index ? g.toNonIndexed() : g))
              .map(g => {
                if (g.getAttribute('uv')) g.deleteAttribute('uv');
                if (g.getAttribute('normal')) g.deleteAttribute('normal');
                return g;
              }),
          ).toNonIndexed(),
          0xffffff,
        ],
        [
          BGU.mergeGeometries(
            [mat, ...pegs, ...poles].map(g => {
              g = g.index ? g.toNonIndexed() : g;
              if (g.getAttribute('normal')) g.deleteAttribute('normal');
              return g;
            }),
          ),
          0xffffff,
        ],
      ];
      for (const [g] of PG[kind]) g.computeVertexNormals();
      return PG[kind];
    }
    if (kind.startsWith('fl:')) {
      const [, c, v] = kind.split(':');
      return (PG[kind] = [[flowerGeo(c, v), 0xffffff]]);
    }
    if (kind === 'palm') return (PG[kind] = palmGeo());
    if (kind === 'rock') {
      let g = blobs(
        [
          [0, 0.22, 0, 0.42, 0.62],
          [0.28, 0.14, 0.12, 0.24, 0.7],
          [-0.22, 0.12, -0.1, 0.2, 0.75],
        ],
        2,
        0x8f8a84,
        0xd2ccc4,
        0.12,
      ); /* isl-r5t chiselled stone: flat-ish facets, speckle, darker cracks, moss on top */
      g = g.toNonIndexed();
      const pa = g.getAttribute('position');
      for (let i = 0; i < pa.count; i++) {
        const x = pa.getX(i),
          y = pa.getY(i),
          z = pa.getZ(i);
        const q = 0.06;
        pa.setXYZ(
          i,
          x + (Math.round(x / q) * q - x) * 0.45,
          y + (Math.round(y / q) * q - y) * 0.3,
          z + (Math.round(z / q) * q - z) * 0.45,
        );
      }
      g.computeVertexNormals();
      const nn = g.getAttribute('normal'),
        cc = g.getAttribute('color'),
        K = new T.Color(),
        MO = new T.Color(0x86b85a);
      for (let i = 0; i < pa.count; i += 3) {
        const ny = (nn.getY(i) + nn.getY(i + 1) + nn.getY(i + 2)) / 3,
          hs = Math.sin(i * 12.9898) * 43758.5453,
          hr = hs - Math.floor(hs);
        for (let j = 0; j < 3; j++) {
          K.setRGB(cc.getX(i + j), cc.getY(i + j), cc.getZ(i + j)).multiplyScalar(0.86 + hr * 0.24);
          if (ny < -0.1) K.multiplyScalar(0.75);
          if (ny > 0.72 && pa.getY(i + j) > 0.28) K.lerp(MO, 0.65);
          cc.setXYZ(i + j, K.r, K.g, K.b);
        }
      }
      return (PG[kind] = [[g, 0xffffff]]);
    }
    if (kind === 'grassL') return (PG[kind] = bladeClump(11, 0.35, 0.6, 0.12, 0x3f8f3c, 0x9ad86a));
    if (kind === 'reeds') return (PG[kind] = bladeClump(9, 0.6, 1.0, 0.1, 0x4c8a3a, 0xa8d36a, 2));
    if (kind === 'roundA')
      parts = [
        [trunk(1.45, 0.2, 0.12), 0x8b5e3c],
        [
          blobs(
            [
              [0, 2.1, 0, 0.95, 1.05],
              [0.55, 1.75, 0.25, 0.62],
              [-0.5, 1.8, -0.2, 0.6],
              [0.1, 2.65, -0.1, 0.6],
              [-0.25, 2.05, 0.55, 0.55],
              [0.3, 2.15, -0.55, 0.55],
            ],
            2,
            0x2c7d58,
            0x86cf96,
            0.06,
          ),
          0xffffff,
        ],
      ];
    else if (kind === 'roundB')
      parts = [
        [trunk(1.25, 0.24, 0.14), 0x8b5e3c],
        [
          blobs(
            [
              [0, 1.95, 0, 1.05, 0.85],
              [0.85, 1.75, 0.15, 0.7],
              [-0.85, 1.8, -0.1, 0.72],
              [0.2, 1.8, 0.8, 0.66],
              [-0.2, 1.85, -0.8, 0.66],
              [0, 2.5, 0, 0.7],
            ],
            2,
            0x226b48,
            0x62b97a,
            0.07,
          ),
          0xffffff,
        ],
      ];
    else if (kind === 'pine') {
      /* soft pine: stacked puffy tiers in the same soft style as the round trees */
      const L = [];
      for (let t = 0; t < 4; t++) {
        const r = 0.95 - t * 0.21,
          y = 1.0 + t * 0.62;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * 6.283 + t * 0.5;
          L.push([Math.cos(a) * r * 0.55, y - 0.06, Math.sin(a) * r * 0.55, r * 0.48, 0.62]);
        }
        L.push([0, y + 0.05, 0, r * 0.7, 0.75]);
      }
      L.push([0, 2.98, 0, 0.2, 1.15]);
      parts = [
        [trunk(1.0, 0.17, 0.11), 0x7a5134],
        [blobs(L, 2, 0x1d5c4c, 0x5aa88f, 0.07), 0xffffff],
      ];
    } else if (kind === 'roundC')
      parts = [
        [trunk(1.6, 0.18, 0.11), 0x8b5e3c],
        [
          blobs(
            [
              [0, 2.3, 0, 0.78, 1.35],
              [0.42, 1.95, 0.2, 0.5],
              [-0.4, 2.05, -0.18, 0.5],
              [0, 2.95, 0, 0.45],
            ],
            2,
            0x7a9e2a,
            0xd7e67a,
            0.06,
          ),
          0xffffff,
        ],
      ];
    else if (kind === 'bushL')
      parts = [
        [
          blobs(
            [
              [0, 0.45, 0, 0.5, 0.8],
              [0.42, 0.35, 0.1, 0.36],
              [-0.4, 0.36, -0.05, 0.38],
              [0.05, 0.38, 0.4, 0.34],
              [0, 0.4, -0.38, 0.34],
            ],
            2,
            0x2f7a50,
            0x7cc489,
            0.06,
          ),
          0xffffff,
        ],
      ];
    else
      parts = [
        [
          blobs(
            [
              [0, 0.32, 0, 0.36, 0.8],
              [0.28, 0.26, 0.05, 0.26],
              [-0.27, 0.27, 0, 0.27],
            ],
            2,
            0x2f7a50,
            0x7cc489,
            0.06,
          ),
          0xffffff,
        ],
      ];
    return (PG[kind] = parts);
  }
  function procModel(id) {
    const kind = PROC[id];
    const r = new T.Group();
    const hue = (prnd() - 0.5) * 0.08,
      lt = (prnd() - 0.5) * 0.14;
    for (const [g, col] of procGeo(kind)) {
      const vc = !!g.getAttribute('color');
      const m = new T.MeshStandardMaterial({
        color: col,
        vertexColors: vc,
        roughness: 0.88,
        metalness: 0,
        side: /pine|palm|grassL|reeds|tent/.test(kind) ? T.DoubleSide : T.FrontSide,
      });
      if (vc) m.color.setRGB(1 + lt + hue * 1.5, 1 + lt, 1 + lt - hue * 2);
      const me = new T.Mesh(g, m);
      if (!vc && kind !== 'palm') me.userData.trunk = 1;
      if (kind.startsWith('fl:')) {
        me.castShadow = false;
        me.userData.noink = true;
      }
      me.castShadow = true;
      me.receiveShadow = true;
      if (/grassL|reeds|tent/.test(kind) || (kind === 'palm' && g.userData.frond)) me.userData.noink = true;
      r.add(me);
    }
    r.rotation.y = prnd() * 6;
    const w = new T.Group();
    w.add(r);
    return w;
  }
  async function model(id) {
    if (PROC[id]) {
      USED.add(id);
      return procModel(id);
    }
    USED.add(id);
    const [k, n] = id.split(':');
    const u = KP[k] + n + '.glb';
    if (!cache[u]) cache[u] = LD.loadAsync(u);
    const g = await cache[u];
    const r = g.scene.clone(true);
    r.traverse(o => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.roughness = 0.62;
        o.material.metalness = 0;
        const mn = o.material.name || '';
        if (/leafs/.test(mn)) o.material.color = new T.Color(/Dark/.test(mn) ? 0x3f9a4c : 0x67bf4f);
        if (/^grass$/.test(mn)) o.material.color = new T.Color(0x5fae48);
        if (/woodBark/.test(mn)) o.material.color = new T.Color(0x8a5a3c);
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return r;
  }
  // put: id, opts {h|w|s, x,z,y,ry, tint:{matname:color}, ink}
  async function put(id, o) {
    o = o || {};
    const r = await model(id);
    const g = new T.Group();
    g.add(r);
    const b = new T.Box3().setFromObject(r);
    const sz = b.getSize(new T.Vector3()),
      c = b.getCenter(new T.Vector3());
    r.position.set(-c.x, -b.min.y, -c.z);
    let s = o.s || 1;
    if (o.h) s = o.h / sz.y;
    if (o.w) s = o.w / Math.max(sz.x, sz.z);
    g.scale.setScalar(s);
    if (o.sy) g.scale.y *= o.sy;
    if (o.tint)
      r.traverse(m => {
        if (m.isMesh) {
          const nm = m.material.name;
          for (const k in o.tint) if (nm === k || nm.includes(k)) m.material.color = new T.Color(o.tint[k]);
        }
      });
    g.userData.id = id;
    g.position.set(o.x || 0, o.y != null ? o.y : hAt(o.x || 0, o.z || 0), o.z || 0);
    g.rotation.y = o.ry || 0;
    (o.parent || sc).add(g);
    if (o.ink !== false) inkify(g, o.iw);
    return g;
  }
  const rnd = (() => {
    let s = 7;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();

  /* island ground */
  /* BIG island: 64 x 46, three levels */
  const IW = 32,
    ID = 23,
    MIDZ = -5.8,
    HIGHZ = -13.4,
    HIGHX = -7,
    LV = 1.0;
  const C_H = 1.05; // character height
  const river = [
    [-14.6, -13.0],
    [-14.4, -9.5],
    [-13.6, -6.4],
    [-13.4, -4.6],
    [-12.0, 0],
    [-9.6, 5.0],
    [-10.6, 10.0],
    [-15.5, 16.0],
    [-19.5, 24.5],
  ];
  const POND = [-15.2, -17.4],
    POND2 = [18.0, -1.0];
  function segd(px, pz, a, b) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    let t = ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz);
    t = Math.max(0, Math.min(1, t));
    const x = a[0] + dx * t - px,
      z = a[1] + dz * t - pz;
    return Math.hypot(x, z);
  }
  function rd(x, z) {
    let m = 1e9;
    for (let i = 0; i < river.length - 1; i++) m = Math.min(m, segd(x, z, river[i], river[i + 1]));
    return m;
  }
  const sst = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  function isl(x, z) {
    if (x > 450) return cIsl(x, z);
    if (x > 70) return sIsl(x, z);
    const nx = x / IW,
      nz = z / ID;
    return Math.pow(Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(nz), 2.4), 1 / 2.4);
  }
  function lvl(x, z) {
    // 0,1,2 levels with ramps
    const rampM = x > 8.2 && x < 10.8;
    const m = rampM ? sst(-3.2, -7.2, z) : sst(MIDZ + 0.3, MIDZ - 0.2, z);
    const rampH = x > -4.6 && x < -2.2 && z < -11;
    const inHX = sst(HIGHX + 0.3, HIGHX - 0.2, x);
    const hz = rampH ? sst(-9.6, -13.8, z) : sst(HIGHZ + 0.3, HIGHZ - 0.2, z);
    const hgh = (rampH ? 1 : inHX) * hz * (x < HIGHX + 2.6 ? 1 : 0);
    return m + hgh;
  }
  function hAt(x, z) {
    if (x > 450) return cHAt(x, z);
    if (x > 70) return sHAt(x, z);
    const d = isl(x, z);
    let h = 0;
    if (d < 0.9) {
      h = lvl(x, z) * LV * sst(0.88, 0.8, d);
    } else {
      h = -0.55 * sst(0.9, 1.02, d);
    }
    const r = rd(x, z);
    if (d < 0.93) h -= 0.62 * sst(1.15, 0.6, r);
    for (const [P, R] of [
      [POND, 2.3],
      [POND2, 2.8],
    ]) {
      const pd = Math.hypot(x - P[0], z - P[1]);
      if (pd < R + 0.6) h -= 0.6 * sst(R + 0.6, R - 0.2, pd);
    }
    if (d >= 1.02) h = -0.55 - 0.31 * sst(1.02, 1.3, d);
    return h;
  }
  const PLAZA = [2, 6.5],
    HOUSE = [2, -2.2],
    SHOP = [-4.6, 8.2],
    GARDEN = [10.6, 7.2],
    ORCH = [15, -10.5],
    PIER = [23.5, 13.5],
    CAMP = [-23, -1];
  const PATHS = [
    [PLAZA, [2, 0.4]],
    [PLAZA, SHOP],
    [SHOP, [-9.2, 7.0]],
    [
      [-11.8, 6.4],
      [-17, 3.6],
    ],
    [[-17, 3.6], CAMP],
    [PLAZA, [GARDEN[0] - 3.6, GARDEN[1]]],
    [
      [GARDEN[0] + 3.6, GARDEN[1]],
      [16, 2.6],
    ],
    [PLAZA, [4.5, 17.5]],
    [
      [2, 0.4],
      [9.5, -2.2],
    ],
    [
      [9.5, -2.2],
      [9.5, -8.6],
    ],
    [
      [9.5, -8.6],
      [ORCH[0] - 3, ORCH[1]],
    ],
    [
      [16.5, 4.2],
      [PIER[0] - 2, PIER[1] - 1],
    ],
  ];
  const GS = (() => {
    try {
      return new URLSearchParams(location.search).get('grass') || window.ISL_GRASS || 'a';
    } catch (e) {
      return 'a';
    }
  })();
  if (GS === 'old') GS = ''; /* grass look test: '' old, a painted, b painted + blades */
  function gnoise(x, z) {
    return (
      0.5 +
      0.25 * Math.sin(x * 0.23 + Math.sin(z * 0.17) * 2.1) * Math.cos(z * 0.19 + x * 0.05) +
      0.15 * Math.sin(x * 0.71 + z * 0.53) * Math.sin(z * 0.67 - x * 0.31) +
      0.1 * Math.sin(x * 1.9 + Math.cos(z * 1.3))
    );
  }
  function colAt(x, z, h, slope) {
    const d = isl(x, z);
    let c;
    if (d > 0.88) c = new T.Color(0xf3e2b3);
    else
      c = new T.Color(0x86cf6b).lerp(
        new T.Color(0x6cbc5c),
        0.5 + 0.5 * Math.sin(x * 0.9 + Math.cos(z * 0.7) * 2) * Math.sin(z * 0.6),
      );
    if (GS && d <= 0.88) {
      const n = gnoise(x, z);
      c = new T.Color(0x47953f).lerp(new T.Color(0x7dc257), Math.min(1, Math.max(0, n)));
      {
        const n2 = 0.5 + 0.5 * Math.sin(x * 2.3 + Math.sin(z * 1.9) * 1.6) * Math.sin(z * 2.1 - x * 0.7),
          hs = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453,
          hr = hs - Math.floor(hs);
        c.lerp(n2 > 0.5 ? new T.Color(0x9ad668) : new T.Color(0x3f8a3a), Math.abs(n2 - 0.5) * 0.5);
        c.multiplyScalar(0.95 + hr * 0.1);
      }
      let pm = 9;
      for (const p of PATHS) pm = Math.min(pm, segd(x, z, p[0], p[1]));
      pm = Math.min(pm, Math.hypot(x - PLAZA[0], z - PLAZA[1]) - 3.0);
      c.lerp(new T.Color(0xb3d47e), sst(1.5, 0.6, pm) * 0.55);
    } /* softer, deeper grass with lighter worn edges by the paths */
    if (h < -0.2 && d < 0.9) c = new T.Color(0x9bc7b6);
    if (Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 3.6) c = new T.Color(0xe6d6b4);
    for (const p of PATHS) {
      if (segd(x, z, p[0], p[1]) < 0.62 && h > -0.1) c = new T.Color(0xdcc69c);
    }
    {
      const r0 = rd(x, z);
      if (r0 < 1.1 && h > -0.2 && d < 0.9) c.lerp(new T.Color(0xcdb98e), sst(1.1, 0.86, r0) * 0.9);
      if (r0 < 0.95 && h > -0.32 && h < -0.12) c.lerp(new T.Color(0x9a8566), 0.6);
    } /* isl-r5t tighter sandy bank with a wet line, not a smear */ /* sandy river banks */
    if (slope > 0.5 && slope <= 0.9 && h > -0.1 && d < 0.88)
      c.lerp(new T.Color(0x3a7f36), sst(0.5, 0.9, slope) * 0.75); /* isl-r5t dark grass lip at the top of each drop */
    if (slope > 0.9) {
      const b = 0.5 + 0.5 * Math.sin(h * 13 + Math.sin(x * 1.7 + z) * 1.2);
      c = new T.Color(0xc29a70)
        .lerp(new T.Color(0x86664c), b > 0.62 ? 0.85 : b > 0.3 ? 0.35 : 0)
        .lerp(new T.Color(0xe0c49a), b > 0.9 ? 0.5 : 0);
    } /* isl-r5t crisp rock layers: three clear bands instead of a brown blur */ /* layered cliff rock */
    if (d > 1.0) c = new T.Color(0xe9d39b).lerp(new T.Color(0x2f9fbc), sst(1.04, 1.3, d));
    return c;
  }
  const GW = 90,
    GD = 68,
    NX = 420,
    NZ = 320;
  const gg = new T.PlaneGeometry(GW, GD, NX, NZ);
  gg.rotateX(-Math.PI / 2);
  const P = gg.attributes.position;
  const cols = [];
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      z = P.getZ(i);
    P.setY(i, hAt(x, z));
  }
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      z = P.getZ(i),
      h = P.getY(i);
    const e = 0.12;
    const sl = Math.abs(hAt(x + e, z) - hAt(x - e, z)) / (2 * e) + Math.abs(hAt(x, z + e) - hAt(x, z - e)) / (2 * e);
    const c = colAt(x, z, h, sl);
    cols.push(c.r, c.g, c.b);
  }
  gg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  gg.computeVertexNormals();
  function grainTex() {
    if (GS) return grainTex2();
    return grainTex1();
  }
  function grainTex2() {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#ececec';
    g.fillRect(0, 0, 512, 512);
    const r = (() => {
      let s = 7;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    for (let i = 0; i < 3200; i++) {
      const x = r() * 512,
        y = r() * 512,
        l = 6 + r() * 7,
        w = 3 + r() * 3;
      g.fillStyle = r() < 0.55 ? 'rgba(255,255,255,.8)' : 'rgba(170,170,170,.42)';
      g.beginPath();
      g.moveTo(x - w / 2, y);
      g.quadraticCurveTo(x + w * 0.2, y - l * 0.6, x + (r() - 0.5) * 2, y - l);
      g.quadraticCurveTo(x + w * 0.1, y - l * 0.5, x + w / 2, y);
      g.fill();
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(GW / 4.5, GD / 4.5);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function grainTex1() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f2f2f2';
    g.fillRect(0, 0, 256, 256);
    const r = (() => {
      let s = 3;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    for (let i = 0; i < 900; i++) {
      const x = r() * 256,
        y = r() * 256,
        l = 3 + r() * 5,
        a = -0.6 + r() * 1.2;
      g.strokeStyle = r() < 0.55 ? 'rgba(150,150,150,.35)' : 'rgba(255,255,255,.7)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.sin(a) * l * 0.4, y - l);
      g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '120,120,120' : '255,255,255'},.18)`;
      g.beginPath();
      g.ellipse(r() * 256, r() * 256, 6 + r() * 14, 4 + r() * 10, r() * 3, 0, 7);
      g.fill();
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(GW / 2.6, GD / 2.6);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  const WORLD = new T.Group();
  sc.add(WORLD);
  const ground = new T.Mesh(gg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, map: grainTex() }));
  /* grass/sand grain */ ground.receiveShadow = true;
  WORLD.add(ground);
  /*
   *  crisp sand paths: a thin ribbon laid on the ground with a clean, gently wavy edge (the
   * ground colours alone gave a smeared edge)
   */
  {
    const pos = [],
      col = [],
      idx = [];
    const cIn = new T.Color(0xe2cda3),
      cEd = new T.Color(0xcdb48a);
    const W0 = 0.66;
    const add = (x, z, c) => {
      pos.push(x, hAt(x, z) + 0.018, z);
      col.push(c.r, c.g, c.b);
      return pos.length / 3 - 1;
    };
    for (const p of PATHS) {
      const [a, b] = p,
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        L = Math.hypot(dx, dz),
        ux = dx / L,
        uz = dz / L,
        nx = -uz,
        nz = ux;
      const N = Math.max(2, Math.ceil(L / 0.2));
      let prev = null;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * L,
          x = a[0] + ux * t,
          z = a[1] + uz * t;
        if (hAt(x, z) < -0.1 || Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 3.45) {
          prev = null;
          continue;
        }
        const w1 = W0 + 0.05 * Math.sin(t * 2.3 + a[0]) + 0.03 * Math.sin(t * 5.1),
          w2 = W0 + 0.05 * Math.sin(t * 2.1 + a[1] + 1) + 0.03 * Math.sin(t * 4.7 + 2);
        const r = [
          add(x + nx * w1, z + nz * w1, cEd),
          add(x + nx * w1 * 0.8, z + nz * w1 * 0.8, cIn),
          add(x - nx * w2 * 0.8, z - nz * w2 * 0.8, cIn),
          add(x - nx * w2, z - nz * w2, cEd),
        ];
        if (prev) for (let k = 0; k < 3; k++) idx.push(prev[k], r[k], prev[k + 1], prev[k + 1], r[k], r[k + 1]);
        prev = r;
      }
      for (const e of [a, b]) {
        if (hAt(e[0], e[1]) < -0.1 || Math.hypot(e[0] - PLAZA[0], e[1] - PLAZA[1]) < 3.6) continue;
        const c0 = add(e[0], e[1], cIn);
        const M = 16;
        let f = null,
          pv = null;
        for (let k = 0; k <= M; k++) {
          const an = (k / M) * 6.283;
          const v = add(e[0] + Math.cos(an) * W0, e[1] + Math.sin(an) * W0, k % 2 ? cEd : cEd);
          if (pv != null) idx.push(c0, v, pv);
          pv = v;
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const nr = g.getAttribute('normal');
    for (let i = 0; i < nr.count; i++) {
      if (nr.getY(i) < 0) nr.setXYZ(i, -nr.getX(i), -nr.getY(i), -nr.getZ(i));
    }
    const m = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.95,
      map: grainTex1(),
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    m.map.repeat.set(1, 1);
    const uv = [];
    for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / 2.6, pos[i + 2] / 2.6);
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    const pm = new T.Mesh(g, m);
    pm.receiveShadow = true;
    pm.userData.noink = true;
    WORLD.add(pm);
  }
  function waterTex() {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(120,200,230,.55)';
    g.lineWidth = 3;
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * 512,
        y = Math.random() * 512,
        w = 20 + Math.random() * 40;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + w / 2, y - 6, x + w, y);
      g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(16, 16);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  const WT = waterTex();
  {
    const fl = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({ color: 0x2f9fbc, roughness: 1 }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.y = -0.86;
    WORLD.add(fl);
  }
  const WM = new T.MeshStandardMaterial({
    color: 0x52c6dc,
    map: WT,
    transparent: true,
    opacity: 0.8,
    roughness: 0.15,
    metalness: 0,
  });
  const sea = new T.Mesh(new T.PlaneGeometry(400, 400), WM);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.3;
  WORLD.add(sea);
  /* water: foam where the sea meets the sand, little waves rolling in, sun sparkle */
  function shoreStrip(d0, d1, tex, op) {
    const N = 320,
      pos = [],
      uv = [],
      idx = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2,
        c = Math.cos(a),
        s2 = Math.sin(a);
      const k = Math.pow(Math.pow(Math.abs(c) / IW, 2.4) + Math.pow(Math.abs(s2) / ID, 2.4), 1 / 2.4);
      for (const [j, d] of [
        [0, d0],
        [1, d1],
      ]) {
        const r = d / k;
        pos.push(c * r, 0, s2 * r);
        uv.push((i / N) * 60, j);
      }
      if (i < N) {
        const q = i * 2;
        idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }),
    );
    m.position.y = -0.285;
    m.renderOrder = 2;
    WORLD.add(m);
    return m;
  }
  function foamTex(soft) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d');
    const r = (() => {
      let s = 5;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    for (let x = 0; x < 256; x++) {
      const e = soft ? 22 + Math.sin(x * 0.07) * 8 : 14 + Math.sin(x * 0.11) * 6 + Math.sin(x * 0.37) * 3;
      const A = soft
        ? Math.max(0, Math.min(1, (Math.sin(x * 0.049) * 0.6 + Math.sin(x * 0.131 + 1) * 0.4) * 1.6 + 0.25))
        : 1;
      /* waves break in pieces, not one even ring */ const gr = g.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(Math.max(0.05, e / 64 - 0.18), 'rgba(255,255,255,' + (soft ? 0.0 : 0.55) + ')');
      gr.addColorStop(e / 64, 'rgba(255,255,255,' + (0.95 * A).toFixed(3) + ')');
      gr.addColorStop(Math.min(0.99, e / 64 + 0.12), 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(x, 0, 1, 64);
    }
    if (!soft) {
      g.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 70; i++) {
        g.beginPath();
        g.arc(r() * 256, 24 + r() * 22, 1 + r() * 2.2, 0, 7);
        g.fill();
      }
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  const FOAM = shoreStrip(0.952, 0.99, foamTex(false), 0.9),
    WAVES = [0, 1].map(() => shoreStrip(0.985, 1.025, foamTex(true), 0));
  const SPK = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, 256, 256);
    const r = (() => {
      let s = 9;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    for (let i = 0; i < 46; i++) {
      const x = r() * 256,
        y = r() * 256,
        l = 2 + r() * 5;
      g.strokeStyle = '#fff';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x - l, y);
      g.lineTo(x + l, y);
      g.stroke();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y, 1.3, 0, 7);
      g.fill();
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(36, 36);
    return t;
  })();
  const SPL = [0, 1].map(i => {
    const m = new T.Mesh(
      new T.PlaneGeometry(260, 260),
      new T.MeshBasicMaterial({
        map: i ? SPK.clone() : SPK,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity: 0.5,
      }),
    );
    if (i) {
      m.material.map.repeat.set(29, 29);
      m.material.map.needsUpdate = true;
    }
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.29;
    m.renderOrder = 1;
    WORLD.add(m);
    return m;
  });
  /* isl-r5t fountain: carved stone blocks, rippling water, a bubbling jet with falling drops */
  const STONE = cvt(256, 256, (c, W, H) => {
    const r = (() => {
      let s = 11;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    c.fillStyle = '#e9e1d3';
    c.fillRect(0, 0, W, H);
    const rows = 4;
    for (let y = 0; y < rows; y++) {
      const off = y % 2 ? W / 6 : 0;
      for (let x = -1; x < 4; x++) {
        const bx = (x * W) / 3 + off,
          by = (y * H) / rows;
        const v = (225 + r() * 25) | 0;
        c.fillStyle = `rgb(${v},${v - 8},${v - 22})`;
        c.fillRect(bx + 3, by + 3, W / 3 - 6, H / rows - 6);
        for (let k = 0; k < 30; k++) {
          c.fillStyle = `rgba(${r() < 0.5 ? '120,110,95' : '255,255,250'},${0.08 + r() * 0.12})`;
          c.beginPath();
          c.arc(bx + (r() * W) / 3, by + (r() * H) / rows, 1 + r() * 3, 0, 7);
          c.fill();
        }
      }
    }
    c.strokeStyle = 'rgba(150,135,115,.75)';
    c.lineWidth = 4;
    for (let y = 0; y <= rows; y++) {
      c.beginPath();
      c.moveTo(0, (y * H) / rows);
      c.lineTo(W, (y * H) / rows);
      c.stroke();
    }
    for (let y = 0; y < rows; y++) {
      const off = y % 2 ? W / 6 : 0;
      for (let x = 0; x < 4; x++) {
        c.beginPath();
        c.moveTo((x * W) / 3 + off, (y * H) / rows);
        c.lineTo((x * W) / 3 + off, ((y + 1) * H) / rows);
        c.stroke();
      }
    }
  });
  STONE.wrapS = STONE.wrapT = T.RepeatWrapping;
  STONE.repeat.set(3, 1);
  STONE.colorSpace = T.SRGBColorSpace;
  const FWT = cvt(256, 256, (c, W, H) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {
      c.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '110,190,225'},.7)`;
      c.lineWidth = 5;
      c.beginPath();
      c.arc(W / 2, H / 2, 14 + i * 15, 0, 7);
      c.stroke();
    }
  });
  FWT.colorSpace = T.SRGBColorSpace;
  const FNT = { drops: [], rings: [], jet: null };
  function fountainFx(g, wy) {
    const b = new T.Box3().setFromObject(g),
      cx = (b.min.x + b.max.x) / 2,
      cz = (b.min.z + b.max.z) / 2,
      top = b.max.y,
      wat = wy.length ? Math.min(...wy) + 0.01 : b.min.y + 0.4;
    const wm = new T.MeshStandardMaterial({
      color: 0xe9fbff,
      transparent: true,
      opacity: 0.6,
      roughness: 0.05,
      emissive: 0x4aa8d0,
      emissiveIntensity: 0.25,
      depthWrite: false,
    });
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push(new T.Vector2(0.05 + Math.sin(t * Math.PI) * 0.22 * (1 - t * 0.3), t * 0.55));
    }
    const jet = new T.Mesh(new T.LatheGeometry(pts, 18), wm);
    jet.position.set(cx, top - 0.05, cz);
    sc.add(jet);
    FNT.jet = jet;
    const cap = new T.Mesh(new T.SphereGeometry(0.09, 12, 8), wm);
    cap.position.set(cx, top + 0.52, cz);
    sc.add(cap);
    for (let i = 0; i < 14; i++) {
      const d = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), wm);
      d.userData = { a: (i / 14) * 6.283, ph: i / 14, top, cx, cz, wat };
      sc.add(d);
      FNT.drops.push(d);
    }
    const rm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
    for (let i = 0; i < 3; i++) {
      const r = new T.Mesh(new T.RingGeometry(0.9, 0.96, 48), rm.clone());
      r.rotation.x = -Math.PI / 2;
      r.position.set(cx, wat, cz);
      r.userData = { ph: i / 3 };
      sc.add(r);
      FNT.rings.push(r);
    }
  }
  function fountainTick() {
    RVT.offset.y = -wT * 0.22;
    if (FNT.jet) {
      const k = 1 + Math.sin(wT * 7) * 0.04;
      FNT.jet.scale.set(k, 1 / k, k);
    }
    for (const d of FNT.drops) {
      const u = d.userData,
        p = (wT * 0.8 + u.ph) % 1,
        R = 0.25 + p * 0.75;
      d.position.set(
        u.cx + Math.cos(u.a) * R,
        u.top + 0.5 + p * 0.1 - p * p * (u.top + 0.6 - u.wat),
        u.cz + Math.sin(u.a) * R,
      );
    }
    for (const r of FNT.rings) {
      const p = (wT * 0.35 + r.userData.ph) % 1;
      r.scale.setScalar(0.35 + p * 0.9);
      r.material.opacity = 0.45 * (1 - p);
    }
    FWT.rotation = wT * 0.05;
    FWT.center.set(0.5, 0.5);
  }
  let SUN = null;
  let wT = 0;
  function waterTick(dt, night) {
    wT += dt;
    if (SUN) SUN.tick(dt);
    fountainTick();
    RT.offset.y += dt * 0.35;
    WFT.forEach(t => (t.offset.y -= dt * 1.1));
    WFF.forEach((f, i) => {
      const k = (wT * 1.3 + i * 0.37) % 1;
      f.scale.setScalar(f.userData.s * (0.8 + k * 0.6));
      f.material.opacity = 0.75 * Math.sin(Math.PI * k);
      f.position.y = f.userData.y + k * 0.18;
    });
    houseTick(dt);
    FOAM.scale.setScalar(1 + Math.sin(wT * 0.9) * 0.004);
    FOAM.material.opacity = 0.75 + Math.sin(wT * 0.9) * 0.15;
    FOAM.material.map.offset.x += dt * 0.01;
    WAVES.forEach((w, i) => {
      const p = (wT / 4.5 + i * 0.5) % 1;
      if (p < (w.userData.lp || 0)) w.material.map.offset.x = Math.random();
      w.userData.lp = p;
      w.scale.setScalar(1.045 - 0.05 * p);
      w.material.opacity = Math.sin(p * Math.PI) * 0.55 * (p < 0.85 ? 1 : Math.max(0, (1 - p) / 0.15));
    });
    SPL.forEach((m, i) => {
      const o = m.material.map.offset;
      o.x += dt * (i ? -0.004 : 0.006);
      o.y += dt * (i ? 0.005 : -0.003);
      m.material.opacity = (night > 0.5 ? 0.12 : 0.45) * (0.55 + 0.45 * Math.sin(wT * (i ? 2.3 : 1.7) + i));
    });
  }
  const RT = WT.clone();
  RT.repeat.set(1.2, 3);
  RT.needsUpdate = true;
  const RM = WM.clone();
  RM.map = RT;
  RM.color = new T.Color(0x5ccbe0); /* the river flows */
  function wplane(x, z, w, d, y, ry) {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), RM);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = ry || 0;
    m.position.set(x, y, z);
    WORLD.add(m);
  }
  const pond = new T.Mesh(new T.CircleGeometry(2.4, 48), WM);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(POND[0], 2 * LV - 0.28, POND[1]);
  WORLD.add(pond);
  wplane(-14.5, -11.2, 1.6, 4.6, LV - 0.28, 0.03);
  wplane(-14.0, -8.0, 1.7, 4.6, LV - 0.28, 0.12);
  wplane(-13.6, -6.0, 1.8, 1.4, LV - 0.28, 0);
  wplane(-14.7, -14.6, 1.5, 2.6, 2 * LV - 0.28, 0);
  /* isl-r5t the lower river gets its own flowing surface: streaks that drift downstream, deeper middle, foam along both banks */
  const RVT = cvt(128, 256, (c, W, H) => {
    const r = (() => {
      let s = 21;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    const gr = c.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.12, '#d8f4fb');
    gr.addColorStop(0.3, '#9fdcef');
    gr.addColorStop(0.5, '#86d2ea');
    gr.addColorStop(0.7, '#9fdcef');
    gr.addColorStop(0.88, '#d8f4fb');
    gr.addColorStop(1, '#ffffff');
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) {
      const x = 14 + r() * (W - 28),
        y = r() * H,
        l = 18 + r() * 40;
      c.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.4})`;
      c.lineWidth = 2 + r() * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + (r() - 0.5) * 10, y + l / 2, x + (r() - 0.5) * 6, y + l);
      c.stroke();
    }
  });
  RVT.wrapS = RVT.wrapT = T.RepeatWrapping;
  RVT.colorSpace = T.SRGBColorSpace;
  {
    const pts = river.slice(3).map(p => new T.Vector3(p[0], 0, p[1]));
    const crv = new T.CatmullRomCurve3(pts);
    const N = 120,
      HW = 0.84,
      pos = [],
      uv = [],
      idx = [];
    let L = 0,
      prev = null;
    for (let i = 0; i <= N; i++) {
      const p = crv.getPoint(i / N),
        tg = crv.getTangent(i / N);
      if (prev) L += p.distanceTo(prev);
      prev = p;
      const nx = -tg.z,
        nz = tg.x;
      for (const s of [-1, 1]) {
        pos.push(p.x + nx * HW * s, 0, p.z + nz * HW * s);
        uv.push(s < 0 ? 0 : 1, L / 2.2);
      }
      if (i < N) {
        const q = i * 2;
        idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: 0x5cc6e2,
        map: RVT,
        transparent: true,
        opacity: 0.92,
        roughness: 0.1,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    m.position.y = -0.292;
    m.renderOrder = 1;
    WORLD.add(m);
  }
  const WFT = [],
    WFF =
      []; /* waterfalls: falling streaks that move, soft foam puffs and mist at the bottom (were flat with white beads) */
  {
    const tex = cvt(128, 256, (g, W, H) => {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, 'rgba(170,230,248,.95)');
      gr.addColorStop(1, 'rgba(225,247,255,.95)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 46; i++) {
        const x = Math.random() * W,
          y = Math.random() * H,
          l = 30 + Math.random() * 90;
        g.strokeStyle = 'rgba(255,255,255,' + (0.35 + Math.random() * 0.5).toFixed(2) + ')';
        g.lineWidth = 2 + Math.random() * 4;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + l);
        g.stroke();
        g.beginPath();
        g.moveTo(x, y - H);
        g.lineTo(x, y - H + l);
        g.stroke();
      }
    });
    for (const [x, z, y0] of [
      [-14.6, HIGHZ, LV],
      [-13.5, MIDZ, 0],
    ]) {
      const t = tex.clone();
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(1, 1.4);
      t.needsUpdate = true;
      WFT.push(t);
      const geo = new T.PlaneGeometry(1.5, LV + 0.12, 6, 4);
      const pa = geo.getAttribute('position');
      for (let i = 0; i < pa.count; i++) {
        const yy = pa.getY(i);
        pa.setZ(i, (0.5 - (yy / (LV + 0.12) + 0.5)) * 0.18 * (1 - (Math.abs(pa.getX(i)) / 0.75) * 0.3));
      }
      geo.computeVertexNormals();
      const wf = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false }),
      );
      wf.position.set(x, y0 + LV / 2 - 0.3, z + 0.05);
      WORLD.add(wf);
      const lip = new T.Mesh(new T.CapsuleGeometry(0.06, 1.35, 4, 10), new T.MeshBasicMaterial({ color: 0xeefbff }));
      lip.rotation.z = Math.PI / 2;
      lip.position.set(x, y0 - 0.24 + LV, z + 0.02);
      WORLD.add(lip);
      for (let i = 0; i < 7; i++) {
        const f = new T.Mesh(
          new T.SphereGeometry(0.22, 14, 10),
          new T.MeshStandardMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.7,
            roughness: 1,
            depthWrite: false,
          }),
        );
        const fx = x + (i - 3) * 0.22;
        f.userData = { s: 0.8 + (i % 3) * 0.25, y: y0 - 0.3 };
        f.scale.y = 0.6;
        f.position.set(fx, y0 - 0.3, z + 0.32 + (i % 2) * 0.18);
        WORLD.add(f);
        WFF.push(f);
      }
    }
  }

  /*
   *  a real cottage: stone base, clapboard walls, shingle roof with overhang, porch, chimney,
   * shutters, flower boxes, a door that swings open
   */
  let DOORG = null,
    SMOKE = [],
    CHIM = null;
  const HOUSEX = {};
  function rep(t, x, y) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(x, y);
    return t;
  }
  function cottage() {
    const [cx] = HOUSE,
      X0 = -0.2,
      X1 = 4.2,
      Z0 = -4.3,
      Z1 = 0.08;
    const HW = (X1 - X0) / 2,
      HD = (Z1 - Z0) / 2,
      by = hAt(cx, (Z0 + Z1) / 2);
    const g = new T.Group();
    g.position.set((X0 + X1) / 2, by, (Z0 + Z1) / 2);
    g.userData.id = 'cottage';
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o || {}));
    const box = (w, h, d, m, x, y, z, p) => {
      const b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      (p || g).add(b);
      return b;
    };
    const siding = cvt(256, 256, (c, W, H) => {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 8; i++) {
        const y = (i * H) / 8;
        const gr = c.createLinearGradient(0, y, 0, y + H / 8);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(0.85, '#f2f0ee');
        gr.addColorStop(1, '#cfcac4');
        c.fillStyle = gr;
        c.fillRect(0, y, W, H / 8);
      }
      c.globalAlpha = 0.06;
      for (let i = 0; i < 300; i++) {
        c.fillStyle = i % 2 ? '#a07050' : '#fff';
        c.fillRect(Math.random() * W, Math.random() * H, 6 + Math.random() * 20, 1);
      }
    });
    const stone = cvt(256, 64, (c, W, H) => {
      c.fillStyle = '#8f8578';
      c.fillRect(0, 0, W, H);
      let x = 0,
        row = 0;
      for (let y = 0; y < H; y += H / 2, row++) {
        x = row ? -14 : 0;
        while (x < W) {
          const w = 22 + Math.random() * 20;
          c.fillStyle = ['#cfc6b8', '#bdb3a5', '#d9d1c4', '#c4baa9'][Math.floor(Math.random() * 4)];
          c.beginPath();
          c.roundRect(x + 2, y + 2, w - 4, H / 2 - 4, 7);
          c.fill();
          x += w;
        }
      }
    });
    const shingle = cvt(256, 256, (c, W, H) => {
      c.fillStyle = '#b9b3b3';
      c.fillRect(0, 0, W, H);
      const R = 16;
      for (let r = 0; r < 11; r++) {
        const y = r * 24;
        for (let i = -1; i < 9; i++) {
          const x = i * 32 + (r % 2) * 16;
          const gr = c.createLinearGradient(0, y, 0, y + 28);
          gr.addColorStop(0, '#ffffff');
          gr.addColorStop(1, '#e4dede');
          c.fillStyle = gr;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 32, y);
          c.lineTo(x + 32, y + 14);
          c.arc(x + 16, y + 14, R, 0, Math.PI);
          c.closePath();
          c.fill();
          c.strokeStyle = 'rgba(90,70,70,.35)';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(x + 16, y + 14, R, 0, Math.PI);
          c.stroke();
        }
      }
    });
    const brick = cvt(128, 128, (c, W, H) => {
      c.fillStyle = '#e8d8c8';
      c.fillRect(0, 0, W, H);
      for (let r = 0; r < 8; r++)
        for (let i = -1; i < 4; i++) {
          c.fillStyle = ['#c8735f', '#b9654f', '#d4826a'][(r + i + 9) % 3];
          c.fillRect(i * 36 + (r % 2) * 18 + 2, r * 16 + 2, 32, 12);
        }
    });
    const wood = cvt(128, 256, (c, W, H) => {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(0,0,0,.28)';
      c.lineWidth = 5;
      c.strokeRect(14, 92, W - 28, 64);
      c.strokeRect(14, 170, W - 28, 70);
      c.fillStyle = '#d8f1f5';
      c.beginPath();
      c.arc(W / 2, 46, 26, 0, 7);
      c.fill();
      c.strokeStyle = '#f7e9d8';
      c.lineWidth = 7;
      c.beginPath();
      c.arc(W / 2, 46, 28, 0, 7);
      c.stroke();
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(W / 2 - 28, 46);
      c.lineTo(W / 2 + 28, 46);
      c.moveTo(W / 2, 18);
      c.lineTo(W / 2, 74);
      c.stroke();
    });
    const winT = cvt(128, 128, (c, W, H) => {
      const gr = c.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#fde7c6');
      gr.addColorStop(1, '#e9b98d');
      c.fillStyle = gr;
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#f7a7c0';
      for (const s of [0, 1]) {
        c.beginPath();
        const x0 = s ? W : 0,
          d = s ? -1 : 1;
        c.moveTo(x0, 0);
        c.lineTo(x0 + d * 44, 0);
        c.quadraticCurveTo(x0 + d * 20, H * 0.45, x0 + d * 30, H);
        c.lineTo(x0, H);
        c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.beginPath();
      c.moveTo(70, 0);
      c.lineTo(92, 0);
      c.lineTo(48, H);
      c.lineTo(26, H);
      c.fill();
    });
    const sideM = M(0xfff4e6, { map: siding }),
      trimM = M(0xfff9f0, { roughness: 0.6 }),
      roofM = M(0xef7f86, { map: rep(shingle, 3, 2.2), roughness: 0.7 }),
      plinthM = M(0xffffff, { map: rep(stone, 4, 1), roughness: 0.9 }),
      shutM = M(0x8fd1c0, { roughness: 0.6 }),
      woodM = M(0xa8744c);
    const WH = 2.15,
      PL = 0.32,
      YE = PL + WH,
      RR = 1.85;
    const gableM = M(0xfff4e6, { side: T.DoubleSide }),
      ridgeM = M(0xb84a58),
      slatM = M(0x6fb8a6);
    let doorM = null,
      doorS = null;
    box(2 * HW + 0.2, PL, 2 * HD + 0.2, plinthM, 0, PL / 2, 0);
    box(2 * HW, WH, 2 * HD, sideM, 0, PL + WH / 2, 0);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) box(0.18, WH, 0.18, trimM, sx * (HW - 0.02), PL + WH / 2, sz * (HD - 0.02));
    box(2 * HW + 0.12, 0.14, 2 * HD + 0.12, trimM, 0, YE - 0.04, 0);
    // gable ends (siding) with a round attic window
    const gs = new T.Shape();
    gs.moveTo(-HD, 0);
    gs.lineTo(HD, 0);
    gs.lineTo(0, RR);
    gs.closePath();
    const gt = siding.clone();
    rep(gt, (1 / WH) * 1.0, 1 / WH);
    gt.needsUpdate = true;
    gableM.map = gt;
    for (const sx of [-1, 1]) {
      const m = new T.Mesh(new T.ShapeGeometry(gs), gableM);
      m.rotation.y = (sx * Math.PI) / 2;
      m.position.set(sx * HW, YE, 0);
      g.add(m);
      const rw = new T.Mesh(
        new T.CircleGeometry(0.26, 24),
        M(0xffffff, { map: winT, emissive: 0x664422, emissiveIntensity: 0.25 }),
      );
      rw.rotation.y = (sx * Math.PI) / 2;
      rw.position.set(sx * (HW + 0.02), YE + 0.75, 0);
      g.add(rw);
      const rf = new T.Mesh(new T.TorusGeometry(0.28, 0.05, 8, 28), trimM);
      rf.rotation.y = (sx * Math.PI) / 2;
      rf.position.copy(rw.position);
      g.add(rf);
    }
    // roof: two slabs with overhang, a ridge cap and white fascia
    const OV = 0.42,
      a = Math.atan2(RR, HD),
      L = (HD + OV) / Math.cos(a) + 0.08;
    for (const sz of [-1, 1]) {
      const s = new T.Mesh(new T.BoxGeometry(2 * HW + 0.8, 0.16, L), [trimM, trimM, roofM, trimM, trimM, trimM]);
      s.rotation.x = sz * a;
      const mid = (HD + OV) / 2 - 0.04;
      s.position.set(0, YE + RR - Math.tan(a) * mid + 0.08, sz * mid);
      g.add(s);
    }
    const ridge = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 2 * HW + 0.84, 12), ridgeM);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, YE + RR + 0.14, 0);
    g.add(ridge);
    // chimney with smoke
    const ch = box(
      0.56,
      1.7,
      0.56,
      M(0xffffff, { map: rep(brick, 1, 2) }),
      HW - 0.95,
      YE + RR * 0.55 + 0.4,
      -HD * 0.42,
    );
    box(0.7, 0.14, 0.7, M(0x9a8c80), ch.position.x, ch.position.y + 0.88, ch.position.z);
    CHIM = [g.position.x + ch.position.x, by + ch.position.y + 1.0, g.position.z + ch.position.z];
    // porch: deck, posts, little gable roof with a heart
    const FZ = HD;
    box(2.3, 0.1, 0.85, woodM, 0, 0.05, FZ + 0.42);
    for (let i = 0; i < 6; i++) box(2.3, 0.012, 0.02, M(0x8a5a3c), 0, 0.102, FZ + 0.08 + i * 0.14);
    for (const sx of [-1, 1]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.1, 10), trimM);
      p.position.set(sx * 1.0, 1.05, FZ + 0.75);
      g.add(p);
    }
    const pa = Math.atan2(0.62, 1.25),
      pL = 1.25 / Math.cos(pa) + 0.12;
    for (const sx of [-1, 1]) {
      const s = new T.Mesh(new T.BoxGeometry(pL, 0.12, 1.05), [trimM, trimM, roofM, trimM, trimM, trimM]);
      s.rotation.z = -sx * pa;
      s.position.set(sx * 0.62, 2.1 + 0.31 + 0.05, FZ + 0.47);
      g.add(s);
    }
    const pg = new T.Shape();
    pg.moveTo(-1.15, 0);
    pg.lineTo(1.15, 0);
    pg.lineTo(0, 0.56);
    pg.closePath();
    const pgm = new T.Mesh(new T.ShapeGeometry(pg), gableM);
    pgm.position.set(0, 2.1, FZ + 0.98);
    g.add(pgm);
    const heart = new T.Shape();
    heart.moveTo(0, -0.1);
    heart.bezierCurveTo(-0.2, 0.05, -0.12, 0.2, 0, 0.1);
    heart.bezierCurveTo(0.12, 0.2, 0.2, 0.05, 0, -0.1);
    const hm = new T.Mesh(new T.ShapeGeometry(heart), M(0xe7478f, { side: T.DoubleSide }));
    hm.position.set(0, 2.3, FZ + 0.99);
    g.add(hm);
    box(2.3, 0.1, 0.1, trimM, 0, 2.1, FZ + 0.98);
    // door (swings open) in a frame, warm light behind it
    box(1.06, 1.62, 0.07, trimM, 0, PL + 0.79, FZ + 0.02);
    const dw = new T.Mesh(new T.PlaneGeometry(0.84, 1.48), new T.MeshBasicMaterial({ color: 0xffc98a }));
    dw.position.set(0, PL + 0.74, FZ + 0.065);
    g.add(dw);
    DOORG = new T.Group();
    DOORG.position.set(-0.42, PL, FZ + 0.09);
    g.add(DOORG);
    DOORG.userData.open = 0;
    doorM = M(0x2f8a80, { map: wood });
    doorS = M(0x2f8a80);
    const door = box(0.84, 1.48, 0.06, [doorS, doorS, doorS, doorS, doorM, doorS], 0.42, 0.74, 0, DOORG);
    door.userData.noink = 0;
    const knob = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), M(0xffc52e, { metalness: 0.5, roughness: 0.3 }));
    knob.position.set(0.72, 0.72, 0.05);
    DOORG.add(knob);
    const lampM = M(0xfff0c0, { emissive: 0xffc46a, emissiveIntensity: 0.6 });
    const lp = box(0.16, 0.24, 0.16, lampM, 0.72, PL + 1.72, FZ + 0.12);
    box(0.22, 0.05, 0.22, M(0x3a2a3a), 0.72, PL + 1.86, FZ + 0.12);
    // windows: frame, glass with curtains, cross bars, shutters, flower box
    HOUSEX.wins = [];
    function win(x, y, z, ry, sh) {
      const w = new T.Group();
      w.position.set(x, y, z);
      w.rotation.y = ry;
      g.add(w);
      box(0.98, 1.08, 0.08, trimM, 0, 0, 0, w);
      const gl = new T.Mesh(
        new T.PlaneGeometry(0.78, 0.88),
        M(0xffffff, { map: winT, emissive: 0x553311, emissiveIntensity: 0.2, roughness: 0.15 }),
      );
      gl.position.z = 0.045;
      w.add(gl);
      box(0.05, 0.88, 0.03, trimM, 0, 0, 0.06, w);
      box(0.78, 0.05, 0.03, trimM, 0, 0, 0.06, w);
      box(1.08, 0.07, 0.16, trimM, 0, -0.56, 0.06, w);
      if (sh)
        for (const s of [-1, 1]) {
          const st = box(0.32, 1.0, 0.05, shutM, s * 0.68, 0, 0.03, w);
          for (let k = 0; k < 6; k++) box(0.26, 0.02, 0.02, slatM, s * 0.68, -0.38 + k * 0.15, 0.065, w);
        }
      const fb = box(0.96, 0.2, 0.22, woodM, 0, -0.7, 0.12, w);
      for (let k = 0; k < 7; k++) {
        const f = new T.Mesh(
          new T.SphereGeometry(0.075, 10, 8),
          M([0xe7478f, 0xffc52e, 0xffffff, 0xff8fb0][k % 4], { roughness: 0.5 }),
        );
        f.position.set(-0.39 + k * 0.13, -0.55 + (k % 2) * 0.04, 0.12);
        w.add(f);
        const lf = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), M(0x5fae48));
        lf.scale.set(1.3, 0.6, 1);
        lf.position.set(-0.33 + k * 0.13, -0.6, 0.2);
        w.add(lf);
      }
      w.updateMatrixWorld(true);
      const v = new T.Vector3(0, 0, 0.2).applyMatrix4(w.matrixWorld);
      HOUSEX.wins.push(v);
    }
    g.position.y = by;
    g.updateMatrixWorld(true);
    win(-1.4, PL + 1.3, FZ, 0, 1);
    win(1.4, PL + 1.3, FZ, 0, 1);
    win(-HW, PL + 1.3, 0, -Math.PI / 2, 1);
    win(HW, PL + 1.3, 0, Math.PI / 2, 1);
    win(-1.1, PL + 1.3, -HD, Math.PI, 0);
    win(1.1, PL + 1.3, -HD, Math.PI, 0);
    sc.add(g);
    g.updateMatrixWorld(true);
    HOUSEX.wins = HOUSEX.wins.map(v => v.applyMatrix4(new T.Matrix4()).toArray());
    inkify(g, 0.012);
    HOUSEX.mats = {
      roof: [roofM],
      ridge: ridgeM,
      wall: [sideM, gableM],
      door: [doorM, doorS],
      shut: [shutM],
      slat: slatM,
    };
    HOUSEX.box = [X0 - 0.12, Z0 - 0.12, X1 + 0.12, Z1 + 0.1];
    HOUSEX.door = [cx, Z1 + 0.35];
    HOUSEX.fz = Z1;
    HOUSEX.solid = [
      [cx - 1.0 + 0.0, (Z0 + Z1) / 2 + FZ + 0.75, 0.1],
      [cx + 1.0, (Z0 + Z1) / 2 + FZ + 0.75, 0.1],
    ];
    staticMerge(g, new Set([DOORG]), new Set(Object.values(HOUSEX.mats).flat()));
    for (let i = 0; i < 6; i++) {
      const p = new T.Mesh(
        new T.SphereGeometry(0.2, 12, 10),
        new T.MeshStandardMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.7,
          roughness: 1,
          depthWrite: false,
        }),
      );
      p.userData.ph = i / 6;
      sc.add(p);
      SMOKE.push(p);
    }
    return g;
  }
  function houseColors(e) {
    e = e || {};
    const M = HOUSEX.mats;
    if (!M) return;
    const set = (L, c) => L.forEach(m => m.color.set(c));
    set(M.roof, e.roof || '#ef7f86');
    M.ridge.color.set(e.roof || '#ef7f86').multiplyScalar(0.75);
    set(M.wall, e.wall || '#fff4e6');
    set(M.door, e.door || '#2f8a80');
    set(M.shut, e.shut || '#8fd1c0');
    M.slat.color.set(e.shut || '#8fd1c0').multiplyScalar(0.82);
  }
  function houseTick(dt) {
    if (DOORG) {
      const t = DOORG.userData.open ? -1.7 : 0;
      DOORG.rotation.y += (t - DOORG.rotation.y) * Math.min(1, dt * 8);
    }
    for (const p of SMOKE) {
      p.userData.ph = (p.userData.ph + dt * 0.16) % 1;
      const k = p.userData.ph;
      p.position.set(CHIM[0] + Math.sin(k * 5 + p.id) * 0.18 + k * 0.5, CHIM[1] + k * 1.9, CHIM[2] - k * 0.2);
      p.scale.setScalar(0.6 + k * 1.6);
      p.material.opacity = 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.4));
    }
  }

  /*
   *  a real Lavi Shop stall: wooden counter with goods, shelves behind, striped awning with a
   * scalloped edge, a big sign, paper lanterns, crates and a chalkboard
   */
  function potBush(x, z, y, s) {
    const g = new T.Group();
    const pot = new T.Mesh(
      new T.CylinderGeometry(0.16, 0.12, 0.26, 14),
      new T.MeshStandardMaterial({ color: 0xd9825b, roughness: 0.8 }),
    );
    pot.position.y = 0.13;
    g.add(pot);
    const rim = new T.Mesh(new T.TorusGeometry(0.16, 0.03, 6, 16), pot.material);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.26;
    g.add(rim);
    const b = procModel('n:plant_bush');
    b.scale.setScalar(0.55);
    b.position.y = 0.18;
    g.add(b);
    g.position.set(x, y != null ? y : hAt(x, z), z);
    g.scale.setScalar(s || 1);
    sc.add(g);
    inkify(g, 0.01);
    return g;
  }
  function shopStall() {
    const [sx, sz] = SHOP;
    const g = new T.Group();
    g.position.set(sx, hAt(sx, sz), sz);
    g.rotation.y = 0.2;
    g.userData.id = 'lavishop';
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
    const box = (w, h, d, m, x, y, z, p) => {
      const b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      (p || g).add(b);
      return b;
    };
    const planks = cvt(256, 128, (c, W, H) => {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = ['#c8915c', '#bd8651', '#d19a66', '#c38b57'][i % 4];
        c.fillRect((i * W) / 8, 0, W / 8, H);
        c.fillStyle = 'rgba(90,50,25,.5)';
        c.fillRect((i * W) / 8, 0, 2, H);
      }
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.font = 'bold 44px Lilita, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff6ee';
      c.beginPath();
      c.ellipse(W / 2, H / 2, 60, 40, 0, 0, 7);
      c.fill();
      c.fillStyle = '#e7478f';
      for (const [dx, dy, r] of [
        [0, 8, 15],
        [-17, -10, 7],
        [-6, -20, 7],
        [6, -20, 7],
        [17, -10, 7],
      ]) {
        c.beginPath();
        c.arc(W / 2 + dx, H / 2 + dy, r, 0, 7);
        c.fill();
      }
    });
    const stripes = cvt(256, 64, (c, W, H) => {
      for (let i = 0; i < 10; i++) {
        c.fillStyle = i % 2 ? '#fff7ef' : '#f0679e';
        c.fillRect((i * W) / 10, 0, W / 10, H);
      }
    });
    const val = cvt(256, 64, (c, W, H) => {
      c.clearRect(0, 0, W, H);
      for (let i = 0; i < 10; i++) {
        c.fillStyle = i % 2 ? '#fff7ef' : '#f0679e';
        c.fillRect((i * W) / 10, 0, W / 10, H * 0.45);
        c.beginPath();
        c.arc((i * W) / 10 + W / 20, H * 0.45, W / 20, 0, Math.PI);
        c.fill();
      }
    });
    const sign = cvt(512, 150, (c, W, H) => {
      c.fillStyle = '#fff1f6';
      c.beginPath();
      c.roundRect(4, 4, W - 8, H - 8, 40);
      c.fill();
      c.strokeStyle = '#8a5a3c';
      c.lineWidth = 10;
      c.stroke();
      c.fillStyle = '#4a3560';
      c.font = `${H * 0.52}px Lilita, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('Lavi Shop', W / 2 + 24, H * 0.56);
      c.fillStyle = '#e7478f';
      const px = 70,
        py = H / 2;
      for (const [dx, dy, r] of [
        [0, 10, 18],
        [-20, -12, 8],
        [-7, -24, 8],
        [7, -24, 8],
        [20, -12, 8],
      ]) {
        c.beginPath();
        c.arc(px + dx, py + dy, r, 0, 7);
        c.fill();
      }
    });
    const chalk = cvt(256, 320, (c, W, H) => {
      c.fillStyle = '#3d4a44';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#b98a5a';
      c.lineWidth = 18;
      c.strokeRect(0, 0, W, H);
      c.fillStyle = '#fdf6e8';
      c.textAlign = 'center';
      c.font = '40px Lilita, sans-serif';
      c.fillText('Today', W / 2, 70);
      c.font = '30px Lilita, sans-serif';
      c.fillText('We buy', W / 2, 130);
      c.fillText('fish, bugs', W / 2, 170);
      c.fillText('& fruit', W / 2, 210);
      c.font = '46px serif';
      c.fillText('🐟🍎', W / 2, 280);
    });
    const wood = M(0xffffff, { map: planks }),
      dark = M(0x9a6a44),
      top = M(0xe8c79a, { roughness: 0.55 }),
      post = M(0xfff4e8, { roughness: 0.6 });
    box(3.0, 0.12, 1.9, M(0xb98a5a), 0, 0.06, 0);
    for (let i = 0; i < 8; i++) box(3.0, 0.012, 0.02, M(0x8a5a3c), 0, 0.122, -0.85 + i * 0.24);
    box(2.5, 0.92, 0.62, [dark, dark, top, dark, wood, dark], 0, 0.58, 0.42);
    box(2.7, 0.08, 0.78, top, 0, 1.08, 0.42);
    for (const [x, z] of [
      [-1.35, -0.78],
      [1.35, -0.78],
      [-1.35, 0.72],
      [1.35, 0.72],
    ]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, z < 0 ? 2.75 : 2.25, 10), post);
      p.position.set(x, (z < 0 ? 2.75 : 2.25) / 2 + 0.1, z);
      g.add(p);
    }
    // back wall + shelves with goods
    box(2.65, 1.8, 0.08, M(0xfff1e2), 0, 1.0, -0.8);
    const jc = [0xffc52e, 0x7cc3ee, 0xe7478f, 0x8e63d2, 0x6fbf5e];
    for (let r = 0; r < 3; r++) {
      box(2.5, 0.05, 0.3, dark, 0, 0.55 + r * 0.5, -0.66);
      for (let k = 0; k < 7; k++) {
        const x = -1.05 + k * 0.35;
        if (r === 1 && k % 3 === 0) {
          const pb = procModel('n:plant_bush');
          pb.scale.setScalar(0.32);
          pb.position.set(x, 0.58 + r * 0.5, -0.66);
          g.add(pb);
          continue;
        }
        const j = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.18, 12), M(jc[(k + r) % 5], { roughness: 0.35 }));
        j.position.set(x, 0.67 + r * 0.5, -0.66);
        g.add(j);
        const l = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.04, 12), M(0xfff4e8));
        l.position.set(x, 0.78 + r * 0.5, -0.66);
        g.add(l);
      }
    }
    // awning: striped canvas sloping out over the counter, scalloped edge
    const aw = new T.Mesh(
      new T.PlaneGeometry(3.1, 2.1),
      M(0xffffff, { map: rep(stripes, 1.6, 1), side: T.DoubleSide, roughness: 0.85 }),
    );
    aw.rotation.x = -Math.PI / 2 + 0.3;
    aw.position.set(0, 2.55, 0.18);
    g.add(aw);
    const vl = new T.Mesh(
      new T.PlaneGeometry(3.1, 0.32),
      M(0xffffff, { map: rep(val, 1.6, 1), transparent: true, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.85 }),
    );
    vl.position.set(0, 2.11, 1.18);
    g.add(vl);
    // sign on top
    const sg = box(2.3, 0.68, 0.08, [post, post, post, post, M(0xffffff, { map: sign }), post], 0, 3.25, -0.72);
    for (const s of [-1, 1]) box(0.08, 0.5, 0.08, post, s * 0.9, 2.92, -0.74);
    // paper lanterns
    const lmats = [];
    for (const s of [-1, 1]) {
      const lm = M(0xffe3a8, { emissive: 0xffb35a, emissiveIntensity: 0.5, roughness: 0.8 });
      lmats.push(lm);
      const ln = new T.Mesh(new T.SphereGeometry(0.16, 14, 10), lm);
      ln.scale.y = 1.2;
      ln.position.set(s * 1.25, 1.78, 1.05);
      g.add(ln);
      const cap = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.05, 10), M(0xe7478f));
      cap.position.set(s * 1.25, 1.98, 1.05);
      g.add(cap);
      box(0.012, 0.12, 0.012, M(0x5a4030), s * 1.25, 2.06, 1.08);
    }
    // goods on the counter: fruit basket, flower bucket, little bell
    const bk = new T.Mesh(new T.CylinderGeometry(0.22, 0.16, 0.14, 16, 1, true), M(0xc8955e, { side: T.DoubleSide }));
    bk.position.set(-0.75, 1.19, 0.42);
    g.add(bk);
    for (let k = 0; k < 6; k++) {
      const f = new T.Mesh(new T.SphereGeometry(0.075, 12, 10), M(k % 2 ? 0xff5a4a : 0xffa431, { roughness: 0.35 }));
      f.position.set(-0.75 + Math.cos(k) * 0.1, 1.26 + (k > 3 ? 0.06 : 0), 0.42 + Math.sin(k) * 0.1);
      g.add(f);
    }
    const bu = new T.Mesh(
      new T.CylinderGeometry(0.13, 0.11, 0.24, 14),
      M(0x9fb5c8, { metalness: 0.4, roughness: 0.35 }),
    );
    bu.position.set(0.8, 1.24, 0.38);
    g.add(bu);
    for (let k = 0; k < 7; k++) {
      const st = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.3, 5), M(0x4f9e40));
      st.position.set(0.8 + Math.cos(k * 0.9) * 0.06, 1.42, 0.38 + Math.sin(k * 0.9) * 0.06);
      g.add(st);
      const fl = new T.Mesh(
        new T.SphereGeometry(0.06, 10, 8),
        M([0xffffff, 0xffc52e, 0xe7478f, 0xff8fb0][k % 4], { roughness: 0.5 }),
      );
      fl.position.set(0.8 + Math.cos(k * 0.9) * 0.09, 1.58 + (k % 2) * 0.04, 0.38 + Math.sin(k * 0.9) * 0.09);
      g.add(fl);
    }
    const bell = new T.Mesh(
      new T.SphereGeometry(0.07, 12, 8, 0, 6.3, 0, 1.6),
      M(0xffc52e, { metalness: 0.6, roughness: 0.25 }),
    );
    bell.position.set(0.15, 1.13, 0.55);
    g.add(bell);
    // crates of fruit beside it, chalkboard out front
    for (const [x, z, c] of [
      [-1.85, 0.55, 0xff5a4a],
      [-1.95, -0.15, 0xffa431],
    ]) {
      box(0.55, 0.38, 0.45, M(0xffffff, { map: planks }), x, 0.19, z);
      for (let k = 0; k < 6; k++) {
        const f = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), M(c, { roughness: 0.35 }));
        f.position.set(x - 0.16 + (k % 3) * 0.16, 0.41, z - 0.08 + Math.floor(k / 3) * 0.16);
        g.add(f);
      }
    }
    const cb = new T.Group();
    cb.position.set(1.3, 0, 1.45);
    cb.rotation.y = -0.35;
    g.add(cb);
    for (const s of [-1, 1]) {
      const pn = new T.Mesh(new T.BoxGeometry(0.6, 0.78, 0.04), [
        dark,
        dark,
        dark,
        dark,
        M(0xffffff, { map: chalk }),
        M(0xffffff, { map: chalk }),
      ]);
      pn.position.set(0, 0.4, s * 0.12);
      pn.rotation.x = -s * 0.16;
      pn.rotation.y = s > 0 ? 0 : Math.PI;
      cb.add(pn);
    }
    sc.add(g);
    g.updateMatrixWorld(true);
    inkify(g, 0.011);
    const bb = new T.Box3();
    for (const [x, z] of [
      [-2.2, -0.85],
      [1.5, -0.85],
      [-2.2, 0.8],
      [1.5, 0.8],
    ])
      bb.expandByPoint(new T.Vector3(x, 0, z).applyMatrix4(g.matrixWorld));
    HOUSEX.shopBox = [bb.min.x, bb.min.z, bb.max.x, bb.max.z];
    HOUSEX.shopLamps = lmats;
    staticMerge(g, new Set(), new Set(lmats));
    return g;
  }

  /* sizes in character heights (C_H = 1.05): see the sizing chart */
  const SZ = {
    house: 3.1,
    door: 1.35,
    shop: 2.9,
    tree: 3.4,
    pine: 3.6,
    palm: 3.8,
    bush: 0.75,
    flower: 0.4,
    fence: 0.55,
    lamp: 1.9,
    bench: 0.72,
    rock: 0.45,
  };
  async function dressIsland() {
    const jobs = [];
    const fl = [
      'n:flower_redA',
      'n:flower_yellowA',
      'n:flower_purpleA',
      'n:flower_redB',
      'n:flower_yellowB',
      'n:flower_purpleB',
    ];
    HOUSEG = cottage(); /* replaces the Kenney box house */
    SHOPG = shopStall(); /* replaces the picnic-table stall */
    // plaza fountain + lamps + benches
    jobs.push(
      put('t:fountain-round-detail', { w: 3.4, x: PLAZA[0], z: PLAZA[1], ink: false }).then(g => {
        const wy = [];
        g.traverse(o => {
          if (o.isMesh) {
            if (/Water/.test(o.material.name)) {
              o.material = o.material.clone();
              o.material.color = new T.Color(0x56c3f2);
              o.material.map = FWT;
              o.material.opacity = 0.9;
              o.material.transparent = true;
              o.material.roughness = 0.06;
              o.material.emissive = new T.Color(0x0b4a6a);
              const bb = new T.Box3().setFromObject(o);
              wy.push(bb.max.y);
            } else {
              o.geometry = o.geometry.clone();
              const pa = o.geometry.getAttribute('position'),
                uv = [];
              for (let i = 0; i < pa.count; i++) {
                const x = pa.getX(i),
                  y = pa.getY(i),
                  z = pa.getZ(i);
                uv.push((Math.atan2(z, x) / 6.283 + 0.5) * 4, y * 2.2 + Math.hypot(x, z) * 0.8);
              }
              o.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
              o.material = o.material.clone();
              o.material.color = new T.Color(1, 1, 1);
              o.material.map = STONE;
              o.material.roughness = 0.85;
            } /* isl-r5t the model has no usable UVs: wrap the stone round it */
          }
        });
        fountainFx(g, wy);
        return g;
      }),
    );
    [
      [-3.0, -1.8],
      [3.0, -1.8],
      [-3.0, 2.2],
      [3.0, 2.2],
    ].forEach(([dx, dz]) =>
      jobs.push(put('t:lantern', { h: SZ.lamp * C_H, x: PLAZA[0] + dx, z: PLAZA[1] + dz, ink: false })),
    );
    jobs.push(
      put('f:bench', {
        h: SZ.bench * C_H,
        x: PLAZA[0] - 4.2,
        z: PLAZA[1] + 0.4,
        ry: Math.PI / 2,
        tint: { wood: '#c18a55' },
      }),
    );
    jobs.push(
      put('f:bench', {
        h: SZ.bench * C_H,
        x: PLAZA[0] + 4.2,
        z: PLAZA[1] + 0.4,
        ry: -Math.PI / 2,
        tint: { wood: '#c18a55' },
      }),
    );
    // bridges
    // real little plank bridges: planks with gaps, side beams, posts, rails and rope swags (walk surface stays at y.05)
    function woodBridge(x, z, a, L) {
      const g = new T.Group();
      const W = 1.5;
      const wood = new T.MeshStandardMaterial({ color: 0xc18a55, roughness: 0.8 }),
        dk = new T.MeshStandardMaterial({ color: 0x8a5a3c, roughness: 0.85 }),
        rope = new T.MeshStandardMaterial({ color: 0xe9d6ae, roughness: 0.9 });
      const n = Math.round(L / 0.2);
      for (let i = 0; i < n; i++) {
        const pl = new T.Mesh(new T.BoxGeometry(0.17, 0.06, W * (0.96 + ((i * 37) % 5) * 0.008)), wood);
        pl.position.set(-L / 2 + 0.1 + (i * L) / n, 0.06 + ((i * 13) % 3) * 0.004, 0);
        pl.rotation.y = (((i * 29) % 7) - 3) * 0.006;
        pl.castShadow = pl.receiveShadow = true;
        g.add(pl);
      }
      for (const sz of [-1, 1]) {
        const bm = new T.Mesh(new T.BoxGeometry(L + 0.2, 0.12, 0.12), dk);
        bm.position.set(0, 0, sz * (W / 2 - 0.04));
        g.add(bm);
        const np = 4;
        for (let k = 0; k < np; k++) {
          const px = -L / 2 + (k * L) / (np - 1);
          const po = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.85, 10), dk);
          po.position.set(px, 0.3, sz * (W / 2 + 0.02));
          po.castShadow = true;
          g.add(po);
          const cap = new T.Mesh(new T.SphereGeometry(0.075, 10, 8), wood);
          cap.position.set(px, 0.74, sz * (W / 2 + 0.02));
          g.add(cap);
        }
        const rl = new T.Mesh(new T.BoxGeometry(L, 0.07, 0.08), wood);
        rl.position.set(0, 0.66, sz * (W / 2 + 0.02));
        g.add(rl);
        for (let k = 0; k < np - 1; k++) {
          const x0 = -L / 2 + (k * L) / (np - 1),
            x1 = x0 + L / (np - 1);
          const pts = [];
          for (let t = 0; t <= 10; t++) {
            const u = t / 10;
            pts.push(new T.Vector3(x0 + (x1 - x0) * u, 0.42 - Math.sin(u * Math.PI) * 0.12, sz * (W / 2 + 0.05)));
          }
          const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, 0.018, 6), rope);
          g.add(tb);
        }
      }
      g.position.set(x, -0.05, z);
      g.rotation.y = a;
      inkify(g, 0.008);
      sc.add(g);
      return g;
    }
    woodBridge(-10.3, 6.6, Math.PI / 2 + 0.35, 3.0);
    woodBridge(-13.0, -2.0, Math.PI / 2 - 0.2, 2.8);
    // garden with fence
    const [GX, GZ] = GARDEN;
    for (let i = 0; i < 7; i++) {
      jobs.push(put('n:fence_simple', { w: 1.05, sy: (SZ.fence * C_H) / 0.36, x: GX - 3.15 + i * 1.05, z: GZ - 2.4 }));
    }
    for (let i = 0; i < 5; i++) {
      jobs.push(
        put('n:fence_simple', {
          w: 1.05,
          sy: (SZ.fence * C_H) / 0.36,
          x: GX - 3.7,
          z: GZ - 1.85 + i * 1.05,
          ry: Math.PI / 2,
        }),
      );
      jobs.push(
        put('n:fence_simple', {
          w: 1.05,
          sy: (SZ.fence * C_H) / 0.36,
          x: GX + 3.7,
          z: GZ - 1.85 + i * 1.05,
          ry: -Math.PI / 2,
        }),
      );
    }
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 10; c++) {
        if (r === 4 && c > 3 && c < 6) continue;
        PLOTS.push([GX - 3.1 + c * 0.68, GZ - 1.8 + r * 0.7, r, c]);
      }
    // flower meadow SE
    for (let i = 0; i < 70; i++) {
      const x = 8 + rnd() * 12,
        z = 11 + rnd() * 6;
      if (isl(x, z) > 0.84) continue;
      jobs.push(put(fl[i % 6], { h: SZ.flower * C_H * (0.85 + rnd() * 0.3), x, z, ry: rnd() * 6, ink: false }));
    }
    // orchard on the middle level
    const fruitM = new T.MeshStandardMaterial({ color: 0xff5a4a, roughness: 0.35 });
    for (let i = 0; i < 9; i++) {
      TREES.push([
        ORCH[0] - 5 + (i % 3) * 4.2 + ((i * 0.37) % 0.6),
        ORCH[1] - 3 + Math.floor(i / 3) * 3.4 + ((i * 0.21) % 0.5),
      ]);
    }
    TREES.push(
      [-1.5, -6.6],
      [5.6, -6.2],
      [8.6, -3.4],
      [-6.5, 15.8],
      [13.2, 2.4],
      [17.5, 12.6],
    ); /* the orange tree moved out from in front of the greenhouse, north of the garden */ // cherry by the house, orange by the beach
    // campsite (west)
    jobs.push(put('n:tent_detailedOpen', { h: 1.9, x: CAMP[0], z: CAMP[1], ry: 1.3 }));
    jobs.push(put('n:campfire_stones', { w: 1.0, x: CAMP[0] + 2.4, z: CAMP[1] + 0.8 }));
    jobs.push(put('n:log', { w: 1.4, x: CAMP[0] + 3.6, z: CAMP[1] + 1.8, ry: 0.5 }));
    // lookout on the high level by the pond
    jobs.push(put('f:bench', { h: SZ.bench * C_H, x: -11.2, z: -17.0, ry: -Math.PI / 2, tint: { wood: '#c18a55' } }));
    // pier
    for (let i = 0; i < 7; i++)
      jobs.push(
        put('n:path_wood', {
          w: 1.5,
          x: PIER[0] + i * 1.0 * Math.cos(0.5),
          z: PIER[1] + i * 1.0 * Math.sin(0.5),
          ry: -0.5,
          y: -0.12,
        }),
      );
    // trees: forest band along the north, edges, little groves
    const avoid = (x, z) =>
      Math.hypot(x + 18.6, z - 9.4) < 5.4 ||
      Math.hypot(x + 24, z - 4.4) < 3.2 ||
      Math.hypot(x - 15.8, z - 14) < 3.4 ||
      Math.hypot(x - 27, z - 2.6) < 3.2 ||
      Math.hypot(x - 9.4, z - 12.6) < 3.0 ||
      Math.hypot(x + 15.6, z - 11.2) < 2.6 ||
      rd(x, z) < 1.5 ||
      (Math.abs(x - PLAZA[0]) < 6.5 && z > PLAZA[1] + 3 && z < PLAZA[1] + 15) ||
      Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 5 ||
      (Math.abs(x - HOUSE[0]) < 4.2 && z > HOUSE[1] - 3 && z < HOUSE[1] + 4) ||
      (Math.abs(x - GX) < 4.6 && Math.abs(z - GZ) < 3.4) ||
      Math.hypot(x - SHOP[0], z - SHOP[1]) < 2.8 ||
      Math.hypot(x - POND2[0], z - POND2[1]) < 6.2 ||
      Math.hypot(x - POND[0], z - POND[1]) < 3.4 ||
      Math.abs(z - MIDZ) < 0.9 ||
      (Math.abs(z - HIGHZ) < 0.9 && x < HIGHX) ||
      (Math.abs(x - HIGHX) < 0.9 && z < HIGHZ) ||
      (x > 8 && x < 11 && z < -2 && z > -8) ||
      (Math.abs(x - ORCH[0]) < 7 && Math.abs(z - ORCH[1]) < 5) ||
      Math.hypot(x - CAMP[0] - 1.5, z - CAMP[1]) < 3.5 ||
      (x > 7 && x < 21 && z > 10 && z < 17.5) ||
      segd(x, z, PLAZA, [4.5, 17.5]) < 1.2 ||
      segd(x, z, [2, 0.4], [9.5, -2.2]) < 1.2 ||
      segd(x, z, [16.5, 4.2], [PIER[0] - 2, PIER[1] - 1]) < 1.3 ||
      (x > -4.8 && x < -2 && z < -9);
    const clear2 = (x, z) =>
      (Math.hypot(x - 27, z - 2.6) < 6.5 && z > -1.5) ||
      (Math.abs(x - ORCH[0]) < 9.5 && z > ORCH[1] + 4.5 && z < -1.5) ||
      (x > -17 &&
        x < -8.5 &&
        z > 8.5 &&
        z < 16); /* open views: lighthouse front, orchard front, the river below the treehouse */
    let n = 0;
    for (let k = 0; k < 900 && n < 150; k++) {
      const x = (rnd() - 0.5) * IW * 1.9,
        z = (rnd() - 0.5) * ID * 1.9;
      const d = isl(x, z);
      if (d > 0.8) continue;
      const edge = d > 0.62;
      const north = z < -7;
      if (!edge && !north && rnd() < 0.7) continue;
      if (avoid(x, z)) continue;
      n++;
      const id = [
        'n:tree_pineRoundA',
        'n:tree_oak',
        'n:tree_pineDefaultA',
        'n:tree_default',
        'n:tree_oak',
        'n:tree_fat',
      ][n % 6];
      const h0 = (id.includes('pine') ? SZ.pine : SZ.tree) * C_H * (0.85 + rnd() * 0.25),
        ry0 = rnd() * 6;
      if (clear2(x, z)) continue;
      jobs.push(put(id, { h: h0, x, z, ry: ry0 }));
    }
    for (let k = 0; k < 400 && n < 230; k++) {
      const x = (rnd() - 0.5) * IW * 1.8,
        z = (rnd() - 0.5) * ID * 1.8;
      const d = isl(x, z);
      if (d > 0.82 || avoid(x, z)) continue;
      n++;
      const t = n % 3 === 2 && n % 9 !== 2 ? 1 : n % 3;
      const id = t === 0 ? 'n:plant_bushLarge' : t === 1 ? fl[n % 6] : 'n:rock_smallA';
      /* fewer loose stones */ jobs.push(
        put(id, {
          h: t === 0 ? SZ.bush * C_H : t === 1 ? SZ.flower * C_H : SZ.rock * C_H,
          x,
          z,
          ry: rnd() * 6,
          ink: false,
          tint: t === 2 ? { '': '#c3bcb2' } : undefined,
        }),
      );
    }
    [
      [-27, 6],
      [-25, 11],
      [-6, 20.5],
      [9, 20.4],
      [21.5, -7.5],
      [28, -4],
      [-29, -6],
    ].forEach(([x, z]) => {
      if (isl(x, z) < 0.97) jobs.push(put('n:tree_palmTall', { h: SZ.palm * C_H, x, z, ry: rnd() * 6 }));
    });
    await Promise.all(jobs);
  }

  /* detail pass */
  let BOOKG = null,
    FRIDGEG = null,
    HOUSEG = null,
    SHOPG = null;
  function cvt(w, h, f) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function inst(geo, mat, list, shadow) {
    const m = new T.InstancedMesh(geo, mat, list.length);
    const o = new T.Object3D();
    list.forEach((p, i) => {
      o.position.set(p[0], p[1], p[2]);
      o.rotation.set(p[5] || 0, p[3] || 0, p[6] || 0);
      const s = p[4] || 1;
      o.scale.set(s, (p[7] || 1) * s, s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (p[8] != null) m.setColorAt(i, new T.Color(p[8]));
    });
    m.castShadow = !!shadow;
    m.receiveShadow = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    sc.add(m);
    return m;
  }
  const onGrass = (x, z) => {
    const d = isl(x, z);
    if (d > 0.86) return false;
    const h = hAt(x, z);
    if (h < -0.05) return false;
    if (Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 3.9) return false;
    for (const p of PATHS) if (segd(x, z, p[0], p[1]) < 0.8) return false;
    const e = 0.15;
    const sl = Math.abs(hAt(x + e, z) - hAt(x - e, z)) + Math.abs(hAt(x, z + e) - hAt(x, z - e));
    return sl < 0.12;
  };
  function roofTint(g, col) {
    g.traverse(o => {
      if (o.isMesh && !o.userData.noink && o.material.map) {
        o.material.onBeforeCompile = s => {
          s.fragmentShader = s.fragmentShader.replace(
            '#include <map_fragment>',
            '#include <map_fragment>\n vec3 cc=diffuseColor.rgb; if(cc.g>cc.r*1.3 && cc.g>cc.b*1.05){ float L=cc.g; diffuseColor.rgb=vec3(' +
              col.map(v => v.toFixed(3)).join('*L,') +
              '*L); }',
          );
        };
        o.material.needsUpdate = true;
      }
    });
  }
  function bunting(a, b, y, n, sag) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push(new T.Vector3(a[0] + (b[0] - a[0]) * t, y - sag * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * t));
    }
    const crv = new T.CatmullRomCurve3(pts);
    sc.add(new T.Mesh(new T.TubeGeometry(crv, 40, 0.012, 5), new T.MeshStandardMaterial({ color: 0xf3e7d6 })));
    const cols = [0xe7478f, 0xffc52e, 0x52c6dc, 0x8e63d2, 0x6fbf5e, 0xff8a5c];
    const tri = new T.BufferGeometry();
    tri.setAttribute('position', new T.Float32BufferAttribute([-0.11, 0, 0, 0.11, 0, 0, 0, -0.24, 0], 3));
    tri.computeVertexNormals();
    for (let i = 1; i < n; i++) {
      const p = crv.getPoint(i / n);
      const m = new T.Mesh(
        tri,
        new T.MeshStandardMaterial({ color: cols[i % cols.length], side: T.DoubleSide, roughness: 0.7 }),
      );
      m.position.copy(p);
      m.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2;
      sc.add(m);
    }
  }
  function signBoard(text, w, h, col) {
    return cvt(512, Math.round((512 * h) / w), (g, W, H) => {
      g.fillStyle = col || '#fff4dc';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = '#8a5a3c';
      g.lineWidth = W * 0.04;
      g.strokeRect(0, 0, W, H);
      g.fillStyle = '#4a3560';
      g.font = `${H * 0.5}px Lilita`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, W / 2, H * 0.55);
    });
  }
  function signpost(x, z, labels, ry) {
    const y = hAt(x, z);
    const g = new T.Group();
    const wood = new T.MeshStandardMaterial({ color: 0x9a6a44, roughness: 0.8 });
    const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 1.6, 10), wood);
    post.position.y = 0.8;
    g.add(post);
    labels.forEach((l, i) => {
      const t = signBoard(l[0], 1, 0.26);
      const bd = new T.Mesh(new T.BoxGeometry(0.95, 0.24, 0.05), [
        wood,
        wood,
        wood,
        wood,
        new T.MeshStandardMaterial({ map: t }),
        new T.MeshStandardMaterial({ map: t }),
      ]);
      bd.position.set(l[1] * 0.32, 1.35 - i * 0.3, 0);
      bd.rotation.y = l[1] < 0 ? Math.PI : 0;
      g.add(bd);
    });
    g.position.set(x, y, z);
    g.rotation.y = ry || 0;
    sc.add(g);
    inkify(g, 0.012);
  }
  function mailbox(x, z, ry) {
    const g = new T.Group();
    const post = new T.Mesh(new T.BoxGeometry(0.08, 0.7, 0.08), new T.MeshStandardMaterial({ color: 0x9a6a44 }));
    post.position.y = 0.35;
    g.add(post);
    const box = new T.Mesh(
      new T.CapsuleGeometry(0.13, 0.22, 6, 12),
      new T.MeshStandardMaterial({ color: 0xe7478f, roughness: 0.35 }),
    );
    box.rotation.z = Math.PI / 2;
    box.position.y = 0.78;
    g.add(box);
    const fl = new T.Mesh(new T.BoxGeometry(0.03, 0.16, 0.08), new T.MeshStandardMaterial({ color: 0xffc52e }));
    fl.position.set(0.06, 0.92, 0.14);
    g.add(fl);
    g.position.set(x, hAt(x, z), z);
    g.rotation.y = ry || 0;
    sc.add(g);
    inkify(g, 0.012);
  }
  function butterflies(cx, cz, r, n) {
    for (let i = 0; i < n; i++) {
      const g = new T.Group();
      const col = [0xffc52e, 0xe7478f, 0x7cc3ee, 0xffffff][i % 4];
      for (const s of [1, -1]) {
        const w = new T.Mesh(
          new T.CircleGeometry(0.08, 10),
          new T.MeshStandardMaterial({ color: col, side: T.DoubleSide, roughness: 0.5 }),
        );
        w.scale.set(1, 0.75, 1);
        w.position.x = s * 0.07;
        w.rotation.y = s * 0.7;
        g.add(w);
      }
      const x = cx + (rnd() - 0.5) * 2 * r,
        z = cz + (rnd() - 0.5) * 2 * r;
      g.position.set(x, hAt(x, z) + 0.55 + rnd() * 0.6, z);
      g.rotation.y = rnd() * 6;
      sc.add(g);
    }
  }
  function grassNew() {
    /* soft leafy clumps in little groups along edges + (b) a swaying blade meadow */
    const clump = bladeClump(7, 0.14, 0.26, 0.06, 0x3f8a3c, 0x9ad86a)[0][0];
    const cl = [];
    for (let i = 0; i < 9000 && cl.length < 1400; i++) {
      const x = (rnd() - 0.5) * IW * 1.8,
        z = (rnd() - 0.5) * ID * 1.8;
      if (!onGrass(x, z)) continue;
      const n = gnoise(x * 1.7, z * 1.7);
      if (n < 0.55) continue;
      for (let k = 0; k < 3; k++) {
        const ox = x + (rnd() - 0.5) * 0.5,
          oz = z + (rnd() - 0.5) * 0.5;
        if (onGrass(ox, oz))
          cl.push([
            ox,
            hAt(ox, oz) - 0.01,
            oz,
            rnd() * 6,
            0.7 + rnd() * 0.5,
            0,
            0,
            1,
            [0xffffff, 0xeaf5df, 0xdfeed2][k],
          ]);
      }
    }
    inst(
      clump,
      new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.85, side: T.DoubleSide }),
      cl,
    );
    if (GS !== 'b') return;
    const bl = new T.PlaneGeometry(0.055, 0.1, 1, 2);
    {
      const pa = bl.getAttribute('position');
      for (let i = 0; i < pa.count; i++) {
        const y = pa.getY(i) + 0.05,
          t = y / 0.1;
        pa.setXYZ(i, pa.getX(i) * (1 - t * 0.75), y, t * t * 0.02);
      }
    }
    vcol(bl, 0x4a8f3e, 0x9fd56f);
    const L = [];
    for (let i = 0; i < 220000 && L.length < 45000; i++) {
      const x = (rnd() - 0.5) * IW * 1.8,
        z = (rnd() - 0.5) * ID * 1.8;
      if (!onGrass(x, z)) continue;
      const n = gnoise(x * 1.3 + 5, z * 1.3);
      if (rnd() > n * 1.25) continue;
      L.push([
        x,
        hAt(x, z) - 0.01,
        z,
        rnd() * 6.28,
        0.7 + rnd() * 0.5,
        (rnd() - 0.5) * 0.15,
        (rnd() - 0.5) * 0.15,
        1,
        [0xffffff, 0xeef7e4, 0xd7e9c8, 0xf4ffe0][i % 4],
      ]);
    }
    const m = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9, side: T.DoubleSide });
    const U = { uT: { value: 0 } };
    m.onBeforeCompile = sh => {
      sh.uniforms.uT = U.uT;
      sh.vertexShader =
        'uniform float uT;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.); float sw=sin(uT*1.6+wp.x*.7+wp.z*.5)*.5+.5; transformed.x+=position.y*position.y*(sw*2.5+.4); transformed.z+=position.y*position.y*.4*sin(uT*1.1+wp.z*.6);',
        );
    };
    const mesh = inst(bl, m, L, false);
    if (mesh) {
      mesh.onBeforeRender = () => {
        U.uT.value = performance.now() / 1000;
      };
    }
  }
  async function detailIsland() {
    const jobs = [];
    // grass tufts + tiny flowers + clover
    const tuft = BGU.mergeGeometries(
      [0, 1, 2].map(k => {
        const c = new T.ConeGeometry(0.035, 0.22, 4);
        c.translate(0, 0.11, 0);
        c.rotateZ((k - 1) * 0.35);
        c.translate((k - 1) * 0.04, 0, (k % 2) * 0.03);
        return c;
      }),
    );
    const tl = [],
      fl = [],
      cl = [];
    for (let i = 0; i < 14000 && tl.length < 3000; i++) {
      const x = (rnd() - 0.5) * IW * 1.8,
        z = (rnd() - 0.5) * ID * 1.8;
      if (!onGrass(x, z)) continue;
      const r = rnd();
      tl.push([
        x,
        hAt(x, z) - 0.01,
        z,
        rnd() * 6,
        0.55 + rnd() * 0.35,
        0,
        0,
        1,
        r < 0.5 ? 0x5fae48 : r < 0.85 ? 0x77c45a : 0x93d36c,
      ]);
      if (rnd() < 0.18)
        fl.push([x + 0.12, hAt(x, z) + 0.09, z + 0.1, 0, 1, 0, 0, 1, [0xffffff, 0xfff3a0, 0xffc0d8, 0xd8c8ff][i % 4]]);
      if (rnd() < 0.12) cl.push([x - 0.15, hAt(x, z) + 0.01, z + 0.1, rnd() * 6, 1 + rnd(), 0, 0, 0.35, 0x4f9e40]);
    }
    if (GS) {
      grassNew();
    } else inst(tuft, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), tl);
    inst(new T.SphereGeometry(0.035, 8, 6), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), fl);
    if (!GS)
      inst(new T.SphereGeometry(0.09, 10, 6), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), cl);
    // pebbles and little shells on the beach, small stones by the paths
    {
      const pb = [],
        sh = [];
      for (let i = 0; i < 9000 && pb.length < 900; i++) {
        const x = (rnd() - 0.5) * IW * 2.1,
          z = (rnd() - 0.5) * ID * 2.1,
          d = isl(x, z),
          h = hAt(x, z);
        if (d > 0.88 && d < 0.955 && h > -0.27) {
          pb.push([
            x,
            h + 0.01,
            z,
            rnd() * 6,
            0.5 + rnd() * 0.9,
            0,
            0,
            1,
            [0xcfc6b8, 0xb9b0a3, 0xe3dccf, 0xa89e92][i % 4],
          ]);
          if (rnd() < 0.06)
            sh.push([x + 0.2, h + 0.02, z, rnd() * 6, 1, 0, 0, 1, [0xffe0e8, 0xfff4e0, 0xffd6c2][i % 3]]);
        } else if (d < 0.86 && h > -0.05) {
          for (const p of PATHS) {
            const sd = segd(x, z, p[0], p[1]);
            if (sd > 0.62 && sd < 0.85 && rnd() < 0.5) {
              pb.push([x, h + 0.005, z, rnd() * 6, 0.6 + rnd() * 0.6, 0, 0, 1, [0xc9c1b4, 0xb3ab9e][i % 2]]);
              break;
            }
          }
        }
      }
      const pg = new T.SphereGeometry(0.06, 7, 5);
      pg.scale(1, 0.45, 0.8);
      inst(pg, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }), pb, false);
      const sg = new T.ConeGeometry(0.06, 0.05, 7);
      inst(sg, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), sh, false);
    }
    // rocks along the cliff faces and river banks, so the levels read as rock, not flat brown stripes
    {
      const rk = [],
        e = 0.15;
      for (let i = 0; i < 26000 && rk.length < 170; i++) {
        const x = (rnd() - 0.5) * IW * 1.9,
          z = (rnd() - 0.5) * ID * 1.9,
          d = isl(x, z);
        if (d > 0.88) continue;
        const h = hAt(x, z);
        const sl = (Math.abs(hAt(x + e, z) - hAt(x - e, z)) + Math.abs(hAt(x, z + e) - hAt(x, z - e))) / (2 * e);
        const r0 = rd(x, z);
        const orch = Math.hypot(x - ORCH[0], z - ORCH[1]) < 7.5;
        /* calmer orchard, fewer bank stones */ if (sl > 0.9 && h > -0.1 && !orch && rnd() < 0.35)
          rk.push([
            x,
            h - 0.05,
            z,
            rnd() * 6,
            0.3 + rnd() * 0.35,
            0,
            0,
            0.8 + rnd() * 0.5,
            [0xd8d0c4, 0xc9bfb1, 0xe4ddd2][i % 3],
          ]);
        else if (r0 > 0.85 && r0 < 1.15 && h > -0.35 && !orch && rnd() < 0.1)
          rk.push([x, h - 0.04, z, rnd() * 6, 0.2 + rnd() * 0.25, 0, 0, 0.7, [0xcfc8bd, 0xbdb5aa][i % 2]]);
      }
      const rg = procGeo('rock')[0][0];
      inst(rg, new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9 }), rk, true);
    }
    // stepping stones along paths + plaza cobbles
    const st = [];
    for (const p of PATHS) {
      const L = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
      for (let t = 0.35; t < L; t += 0.62) {
        const k = t / L;
        const x = p[0][0] + (p[1][0] - p[0][0]) * k + (rnd() - 0.5) * 0.18,
          z = p[0][1] + (p[1][1] - p[0][1]) * k + (rnd() - 0.5) * 0.18;
        if (Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 3.7) continue;
        const h = hAt(x, z);
        if (h < -0.08) continue;
        st.push([
          x,
          h + 0.012,
          z,
          rnd() * 3,
          0.9 + rnd() * 0.35,
          0,
          0,
          1,
          [0xb4aca1, 0xa69e94, 0xc2baae][st.length % 3],
        ]);
      }
    }
    {
      /* isl-r5t stepping stones: rounded pebbles, darker than the path, lighter worn tops and a soft dark rim */ let sg =
        new T.SphereGeometry(0.26, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const pa = sg.getAttribute('position');
      for (let i = 0; i < pa.count; i++) {
        const x = pa.getX(i),
          y = pa.getY(i),
          z = pa.getZ(i),
          a = Math.atan2(z, x);
        const r = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5);
        pa.setXYZ(i, x * r, y * 0.26, z * r * 0.86);
      }
      sg.computeVertexNormals();
      const cs = [];
      for (let i = 0; i < pa.count; i++) {
        const t = pa.getY(i) / (0.26 * 0.26);
        const v = 0.72 + 0.36 * Math.min(1, t * 1.6);
        cs.push(v, v, v * 0.98);
      }
      sg.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
      inst(sg, new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.8 }), st, false);
    }
    const cb = [];
    for (let r = 0.5; r < 3.55; r += 0.34) {
      const n = Math.round((r * 2 * Math.PI) / 0.34);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + r;
        cb.push([
          PLAZA[0] + Math.cos(a) * r,
          hAt(...PLAZA) + 0.005,
          PLAZA[1] + Math.sin(a) * r,
          a,
          1,
          0,
          0,
          1,
          [0xe9dcc4, 0xdccdb2, 0xf0e6d2, 0xd4c4a6][(i + Math.round(r * 3)) % 4],
        ]);
      }
    }
    inst(new T.BoxGeometry(0.28, 0.05, 0.28), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), cb);
    // plaza flower ring + bunting + notice board
    const pf = ['n:flower_redA', 'n:flower_yellowA', 'n:flower_purpleA'];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283;
      if (Math.abs(Math.sin(a)) > 0.93 || Math.abs(Math.cos(a)) > 0.97) continue;
      jobs.push(
        put(pf[i % 3], {
          h: SZ.flower * C_H,
          x: PLAZA[0] + Math.cos(a) * 2.35,
          z: PLAZA[1] + Math.sin(a) * 2.35,
          ry: rnd() * 6,
          ink: false,
        }),
      );
    }
    bunting([PLAZA[0] - 3, PLAZA[1] - 1.8], [PLAZA[0] + 3, PLAZA[1] - 1.8], SZ.lamp * C_H - 0.1, 14, 0.35);
    bunting([PLAZA[0] - 3, PLAZA[1] + 2.2], [PLAZA[0] + 3, PLAZA[1] + 2.2], SZ.lamp * C_H - 0.1, 14, 0.35);
    {
      const g = new T.Group();
      const wood = new T.MeshStandardMaterial({ color: 0x9a6a44 });
      for (const s of [-1, 1]) {
        const p = new T.Mesh(new T.BoxGeometry(0.08, 1.5, 0.08), wood);
        p.position.set(s * 0.55, 0.75, 0);
        g.add(p);
      }
      const bt = cvt(512, 360, (c, W, H) => {
        c.fillStyle = '#fff4dc';
        c.fillRect(0, 0, W, H);
      });
      BOARD.tex = bt;
      const bd = new T.Mesh(new T.BoxGeometry(1.25, 0.88, 0.06), [
        wood,
        wood,
        wood,
        wood,
        new T.MeshStandardMaterial({ map: bt }),
        wood,
      ]);
      bd.position.y = 1.15;
      g.add(bd);
      const rf = new T.Mesh(new T.BoxGeometry(1.4, 0.07, 0.3), new T.MeshStandardMaterial({ color: 0xe7478f }));
      rf.position.y = 1.63;
      g.add(rf);
      g.position.set(PLAZA[0] + 3.4, hAt(...PLAZA), PLAZA[1] - 2.6);
      g.rotation.y = -0.5;
      sc.add(g);
      inkify(g, 0.012);
      BOARD.pos = [PLAZA[0] + 3.4, PLAZA[1] - 2.6];
    }
    // house: coral roof, porch, mailbox, mat, window boxes, yard fence, front bed, chimney smoke
    if (HOUSEG) {
      const fz = HOUSEX.fz,
        cx = HOUSE[0];
      jobs.push(
        put('f:rugDoormat', { w: 0.8, x: cx, z: fz + 0.45, y: 0.105, ink: false, tint: { carpet: '#e7478f' } }),
      );
      mailbox(cx + 2.4, fz + 1.5, -0.3);
      MAILBOX.push(cx + 2.4, fz + 1.5);
      for (const s of [-1, 1]) potBush(cx + s * 1.4, fz + 0.72, 0.1, 1);
      for (let i = 0; i < 6; i++) {
        const x = cx - 3.4 + i * (i < 3 ? 1.05 : 1.05) + (i >= 3 ? 2.6 : 0);
        jobs.push(
          put('n:fence_simple', {
            w: 1.05,
            sy: (SZ.fence * C_H) / 0.36,
            x,
            z: fz + 2.6,
            tint: { wood: '#fff4e8', woodDark: '#efe2d0' },
          }),
        );
      }
      for (let k = 0; k < 10; k++) {
        jobs.push(
          put(['n:flower_redA', 'n:flower_purpleA', 'n:plant_bush'][k % 3], {
            h: k % 3 === 2 ? 0.55 : SZ.flower * C_H,
            x: cx - 3.3 + k * 0.32 + (k > 4 ? 3.3 : 0),
            z: fz + 2.1 + (k % 2) * 0.25,
            ink: false,
          }),
        );
      }
    }
    // Lavi Shop: sign, goods, crates, cart
    {
      const [sx, sz] = SHOP;
      jobs.push(put('n:plant_bushLarge', { h: 0.8, x: sx - 2.7, z: sz + 0.2, ink: true }));
      potBush(sx + 2.3, sz + 1.0, null, 1.1);
    }
    // garden: dirt rows, sprouts, can, seed bags, sign, butterflies
    {
      const [GX, GZ] = GARDEN;
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < 7; c++)
          jobs.push(
            put('n:crops_dirtRow', {
              w: 1.02,
              x: GX - 3.05 + c * 1.0,
              z: GZ - 1.8 + r * 0.7,
              ink: false,
              y: hAt(GX, GZ) - 0.03,
            }),
          );

      const can = canMesh();
      can.position.set(GX + 3.2, hAt(GX, GZ) + 0.16, GZ + 2.0);
      sc.add(can);
      for (let i = 0; i < 2; i++) {
        const bag = new T.Mesh(
          new T.BoxGeometry(0.28, 0.36, 0.16),
          new T.MeshStandardMaterial({
            map: cvt(128, 160, (c, W, H) => {
              c.fillStyle = ['#ffe1ec', '#fff3c2'][i];
              c.fillRect(0, 0, W, H);
              c.font = '70px serif';
              c.textAlign = 'center';
              c.fillText(['🌷', '🌻'][i], W / 2, H * 0.62);
            }),
          }),
        );
        bag.position.set(GX + 2.6 + i * 0.32, hAt(GX, GZ) + 0.18, GZ + 2.3);
        bag.rotation.y = -0.3 + i * 0.4;
        sc.add(bag);
        inkify(bag, 0.008);
      }
      signpost(GX - 4.2, GZ + 2.9, [['Garden', 1]], 0.2);
      /* a flower border hugs the fence outside, so the garden looks lived in before anything is planted */
      {
        const fb = [
          'n:flower_redA',
          'n:flower_yellowA',
          'n:flower_purpleA',
          'n:flower_redB',
          'n:flower_purpleB',
          'n:flower_yellowB',
        ];
        for (let i = 0; i < 15; i++)
          jobs.push(
            put(fb[i % 6], { h: SZ.flower * C_H * 0.9, x: GX - 3.5 + i * 0.5, z: GZ - 2.75, ry: i * 1.3, ink: false }),
          );
        for (const sx of [-1, 1])
          for (let i = 0; i < 8; i++)
            jobs.push(
              put(fb[(i + sx + 6) % 6], {
                h: SZ.flower * C_H * 0.9,
                x: GX + sx * 4.05,
                z: GZ - 2.1 + i * 0.55,
                ry: i * 2.1,
                ink: false,
              }),
            );
      }
    }
    signpost(
      PLAZA[0] - 4.6,
      PLAZA[1] + 3.6,
      [
        ['Shop', -1],
        ['Garden', 1],
        ['Beach', 1],
      ],
      0.1,
    );
    signpost(
      9.0,
      -1.6,
      [
        ['Orchard', 1],
        ['Pond', 1],
      ],
      -0.6,
    );
    // ponds + river: lily pads, reeds, rocks
    for (const [P, R, y] of [
      [POND2, 2.8, -0.29],
      [POND, 2.3, 2 * LV - 0.29],
    ]) {
      for (let i = 0; i < 7; i++) {
        const a = rnd() * 6.28,
          r = rnd() * R * 0.7;
        jobs.push(
          put('n:lily_large', {
            w: 0.55,
            x: P[0] + Math.cos(a) * r,
            z: P[1] + Math.sin(a) * r,
            y,
            ry: rnd() * 6,
            ink: false,
          }),
        );
      }
      for (let i = 0; i < 12; i++) {
        const a = rnd() * 6.28;
        jobs.push(
          put(i % 2 ? 'n:grass_leafsLarge' : 'n:plant_flatTall', {
            h: 0.5 + rnd() * 0.25,
            x: P[0] + Math.cos(a) * (R + 0.35),
            z: P[1] + Math.sin(a) * (R + 0.35),
            ink: false,
          }),
        );
      }
    }
    for (let i = 1; i < river.length - 1; i++) {
      const [x, z] = river[i];
      for (let k = 0; k < 3; k++) {
        const ox = (rnd() - 0.5) * 2.4,
          oz = (rnd() - 0.5) * 1.4;
        if (rd(x + ox, z + oz) < 0.9) continue;
        jobs.push(
          put(k % 2 ? 'n:grass_leafsLarge' : 'n:plant_flatTall', {
            h: 0.45 + rnd() * 0.2,
            x: x + ox,
            z: z + oz,
            ink: false,
          }),
        );
      }
    }
    // forest floor: stumps, logs, mushrooms
    for (let i = 0, n = 0; i < 600 && n < 40; i++) {
      const x = (rnd() - 0.5) * IW * 1.8,
        z = -6.5 - rnd() * 14;
      if (!onGrass(x, z) || rd(x, z) < 1.6) continue;
      n++;
      const ry0 = rnd() * 6;
      if (Math.abs(x - ORCH[0]) < 8 && Math.abs(z - ORCH[1]) < 6) continue;
      /* no stumps or logs in the orchard rows */ jobs.push(
        put(['n:stump_round', 'n:mushroom_redGroup', 'n:log', 'n:mushroom_tanGroup'][n % 4], {
          h: [0.35, 0.3, 0.3, 0.28][n % 4],
          x,
          z,
          ry: ry0,
          ink: n % 4 !== 1 && n % 4 !== 3,
        }),
      );
    }
    // beach: shoreline foam, shells, starfish, driftwood, umbrella
    {
      const pts = [];
      for (let i = 0; i <= 240; i++) {
        const a = (i / 240) * 6.283;
        const c = Math.cos(a),
          s = Math.sin(a);
        const k = Math.pow(Math.pow(Math.abs(c), 2.4) + Math.pow(Math.abs(s), 2.4), -1 / 2.4) * 0.965;
        pts.push(new T.Vector3(c * IW * k, -0.285, s * ID * k));
      }
      sc.add(
        new T.Mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 400, 0.09, 5, true),
          new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }),
        ),
      );

      jobs.push(put('n:log', { w: 1.3, x: -2.5, z: 20.3, ry: 0.4 }));
      jobs.push(put('n:canoe', { w: 2.2, x: PIER[0] + 3.2, z: PIER[1] + 3.4, y: -0.27, ry: -0.4 }));
      const um = new T.Group();
      const pole = new T.Mesh(
        new T.CylinderGeometry(0.03, 0.03, 1.8, 8),
        new T.MeshStandardMaterial({ color: 0xffffff }),
      );
      pole.position.y = 0.9;
      um.add(pole);
      const top = new T.Mesh(
        canopy(T, 1.0, 0.45, 12),
        new T.MeshStandardMaterial({
          map: cvt(256, 64, (c, W, H) => {
            for (let i = 0; i < 12; i++) {
              c.fillStyle = i % 2 ? '#ffffff' : '#e7478f';
              c.fillRect((i * W) / 12, 0, W / 12, H);
            }
          }),
          side: T.DoubleSide,
        }),
      );
      top.position.y = 1.62;
      um.add(top);
      um.position.set(4.2, hAt(4.2, 19.6), 19.6);
      sc.add(um);
      inkify(um, 0.012);
      const tw = new T.Mesh(
        new T.PlaneGeometry(0.9, 1.6),
        new T.MeshStandardMaterial({
          map: cvt(64, 128, (c, W, H) => {
            for (let i = 0; i < 8; i++) {
              c.fillStyle = i % 2 ? '#fff' : '#52c6dc';
              c.fillRect(0, (i * H) / 8, W, H / 8);
            }
          }),
        }),
      );
      tw.rotation.x = -Math.PI / 2;
      tw.rotation.z = 0.3;
      tw.position.set(5.3, hAt(5.3, 19.9) + 0.02, 19.9);
      sc.add(tw);
    }
    // pier posts
    for (let i = 0; i < 7; i++)
      for (const s of [-1, 1]) {
        const x = PIER[0] + i * Math.cos(0.5) - s * 0.6 * Math.sin(0.5),
          z = PIER[1] + i * Math.sin(0.5) + s * 0.6 * Math.cos(0.5);
        const p = new T.Mesh(
          new T.CylinderGeometry(0.07, 0.07, 1.0, 8),
          new T.MeshStandardMaterial({ color: 0x8a5a3c }),
        );
        p.position.set(x, -0.25, z);
        sc.add(p);
      }
    // campfire flames
    {
      const [cx, cz] = CAMP;
      /* flames are animated in game.js */ jobs.push(
        put('t:lantern', { h: 1.2, x: cx + 3.4, z: cz - 0.5, ink: false }),
      ); /* isl-r5t moved out of the tent doorway */
    }
    // orchard: fallen fruit + basket
    {
      const bk = new T.Mesh(
        new T.CylinderGeometry(0.32, 0.24, 0.3, 16, 1, true),
        new T.MeshStandardMaterial({ color: 0xc8955e, side: T.DoubleSide }),
      );
      bk.position.set(ORCH[0] - 4, hAt(ORCH[0] - 4, ORCH[1] + 3) + 0.15, ORCH[1] + 3);
      sc.add(bk);
      inkify(bk, 0.01);
    }
    // clouds (overview sky)
    for (let i = 0; i < 7; i++) {
      const g = new T.Group();
      for (let k = 0; k < 5; k++) {
        const s = new T.Mesh(
          new T.SphereGeometry(1.2 + rnd() * 0.8, 14, 10),
          new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.92 }),
        );
        s.position.set(k * 1.4 - 2.8, rnd() * 0.5, (rnd() - 0.5) * 0.8);
        s.scale.y = 0.6;
        g.add(s);
      }
      g.position.set((rnd() - 0.5) * 90, 14 + rnd() * 4, -30 - rnd() * 25);
      sc.add(g);
    }
    await Promise.all(jobs);
  }

  /* small procedural props */
  function fishMesh(col, len) {
    const g = new T.Group();
    const m = new T.MeshStandardMaterial({ color: col, roughness: 0.35 });
    const b = new T.Mesh(new T.SphereGeometry(0.5, 24, 16), m);
    b.scale.set(1, 0.42, 0.26);
    g.add(b);
    const tl = new T.Mesh(new T.ConeGeometry(0.26, 0.38, 4), m);
    tl.rotation.z = Math.PI / 2;
    tl.scale.set(1, 1, 0.25);
    tl.position.x = -0.6;
    g.add(tl);
    const fin = new T.Mesh(
      new T.ConeGeometry(0.12, 0.3, 3),
      new T.MeshStandardMaterial({ color: new T.Color(col).multiplyScalar(0.8) }),
    );
    fin.position.set(-0.05, 0.24, 0);
    fin.scale.z = 0.2;
    g.add(fin);
    const belly = new T.Mesh(
      new T.SphereGeometry(0.5, 20, 12),
      new T.MeshStandardMaterial({ color: 0xfff6e8, roughness: 0.4 }),
    );
    belly.scale.set(0.85, 0.3, 0.24);
    belly.position.y = -0.06;
    g.add(belly);
    for (const s of [1, -1]) {
      const e = new T.Mesh(
        new T.SphereGeometry(0.07, 12, 10),
        new T.MeshStandardMaterial({ color: 0x221a2a, roughness: 0.2 }),
      );
      e.position.set(0.3, 0.06, 0.11 * s);
      g.add(e);
      const hl = new T.Mesh(new T.SphereGeometry(0.025, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }));
      hl.position.set(0.33, 0.09, 0.15 * s);
      g.add(hl);
    }
    g.scale.setScalar(len);
    inkify(g, 0.012);
    return g;
  }
  function canMesh() {
    const g = new T.Group();
    const m = new T.MeshStandardMaterial({ color: 0x7cc3ee, roughness: 0.3 });
    const b = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.26, 24), m);
    g.add(b);
    const sp = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.34, 12), m);
    sp.rotation.z = -1.0;
    sp.position.set(0.24, 0.06, 0);
    g.add(sp);
    const hd = new T.Mesh(new T.TorusGeometry(0.1, 0.025, 8, 20, Math.PI), m);
    hd.position.y = 0.13;
    g.add(hd);
    inkify(g, 0.01);
    return g;
  }

  await dressIsland();
  await detailIsland();
  SUN = await dressSunset({
    T,
    sc,
    WORLD,
    put,
    inkify,
    cvt,
    BGU,
    hAt,
    grainTex,
    signpost,
    bladeClump,
    reserved: [
      [105, 8.5, 3.4],
      [129, 10, 3.6],
      [128.4, -7.4, 2.4],
    ],
  });
  return {
    SUN,
    tick: waterTick,
    MAILBOX,
    PLOTS,
    TREES,
    BOARD,
    T,
    sc,
    WORLD,
    IW,
    ID,
    MIDZ,
    HIGHZ,
    HIGHX,
    LV,
    C_H,
    SZ,
    river,
    POND,
    POND2,
    PLAZA,
    HOUSE,
    SHOP,
    GARDEN,
    ORCH,
    PIER,
    CAMP,
    PATHS,
    hAt,
    isl,
    rd,
    lvl,
    put,
    model,
    inkify,
    cvt,
    inst,
    rnd,
    fishMesh,
    canMesh,
    mailbox,
    signBoard,
    USED,
    get HOUSEG() {
      return HOUSEG;
    },
    HOUSEX,
    houseColors,
    get DOORG() {
      return DOORG;
    },
  };
}
