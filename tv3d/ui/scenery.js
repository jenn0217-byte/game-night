/* Made by tools/one-phone-screens.js from public/ui/scenery.js. Do not edit here. */
/*
 * Scenery shared by the sports games, so every venue looks the same quality.
 *   SceneryPainter.sky(T, scene, o)       sky dome with clouds, and soft far hills with o.hills
 *   SceneryPainter.trees(T, scene, list)  [{ x, z, h, k }], k: 0 round, 1 tall, 2 pine
 *   SceneryPainter.flora(T, scene, list)  grass tufts and small flowers, [[x, z, scale], ...]
 *   SceneryPainter.bushes(T, scene, list) round hedges, [[x, z, r], ...]
 *   SceneryPainter.fans(T, group, rows)   people in a stand; move them through the returned body matrix
 *   SceneryPainter.plate(name, cb)        a rendered room picture for the flat games (Cup Pong, Hoops, 8 Ball)
 */
(() => {
  const LOW = () => Math.min(innerWidth, innerHeight) < 500;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cvs = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const tex = (T, c, rep) => {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  };
  const hold = o => {
    o.userData.gnbNo = 1;
    return o;
  };

  /* one cumulus: flat shaded base, bright rounded top */
  function cloud(x, cx, cy, w, R, alpha, W) {
    const n = 7 + Math.floor(R() * 4),
      P = [];
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) * 2 - 1,
        r = w * (0.11 + 0.13 * (1 - u * u)) * (0.8 + R() * 0.45);
      P.push([cx + u * w * 0.42, cy - r * (0.55 + R() * 0.35) * (1 - Math.abs(u) * 0.3), r]);
    }
    for (let i = 0; i < 3; i++) {
      const r = w * (0.12 + R() * 0.06);
      P.push([cx + (R() - 0.5) * w * 0.34, cy - w * (0.2 + R() * 0.08), r]);
    }
    const c = cvs(Math.ceil(w * 1.3), Math.ceil(w * 0.72)),
      y = c.getContext('2d'),
      ox = cx - c.width / 2,
      oy = cy - c.height * 0.86;
    y.translate(-ox, -oy);
    y.save();
    y.beginPath();
    y.rect(ox, oy, c.width, cy - oy);
    y.clip();
    for (const [a, b, r] of P) {
      y.fillStyle = '#c3daf0';
      y.beginPath();
      y.arc(a, b, r, 0, 7);
      y.fill();
    }
    y.globalCompositeOperation = 'source-atop';
    for (const [a, b, r] of P) {
      const g = y.createRadialGradient(a - r * 0.22, b - r * 0.34, r * 0.1, a, b, r * 1.02);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.62, 'rgba(255,255,255,.86)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      y.fillStyle = g;
      y.beginPath();
      y.arc(a, b, r * 1.02, 0, 7);
      y.fill();
    }
    const g = y.createLinearGradient(0, cy - w * 0.2, 0, cy);
    g.addColorStop(0, 'rgba(150,186,222,0)');
    g.addColorStop(1, 'rgba(150,186,222,.6)');
    y.fillStyle = g;
    y.fillRect(ox, oy, c.width, c.height);
    y.restore();
    y.globalCompositeOperation = 'destination-out';
    const e = y.createLinearGradient(0, cy - w * 0.035, 0, cy);
    e.addColorStop(0, 'rgba(0,0,0,0)');
    e.addColorStop(1, 'rgba(0,0,0,1)');
    y.fillStyle = e;
    y.fillRect(ox, cy - w * 0.035, c.width, w * 0.04);
    x.globalAlpha = alpha;
    /* the same cloud at every place it shows: the picture goes round without a seam */
    for (const d of [-W, 0, W]) if (ox + d < W && ox + d + c.width > 0) x.drawImage(c, ox + d, oy);
    x.globalAlpha = 1;
  }

  function sky(T, scene, o) {
    o = Object.assign(
      {
        r: 170,
        top: '#2c7fdc',
        mid: '#66b4f3',
        low: '#cbe8ff',
        seed: 5,
        clouds: 9,
        hills: 1,
        far: '#8fc3b4',
        near: '#5fae57',
      },
      o || {},
    );
    const k = LOW() ? 0.5 : 1,
      W = 2048 * k,
      H = 1024 * k,
      R = rng(o.seed),
      c = cvs(W, H),
      x = c.getContext('2d'); // the picture covers 120 degrees round and 60 up, three times round the dome
    const D = W / 120,
      Y = el => H - el * D * 1;
    let g = x.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0, o.low);
    g.addColorStop(0.1, o.low);
    g.addColorStop(0.42, o.mid);
    g.addColorStop(1, o.top);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    const wrap = f => {
      for (const d of [-W, 0, W]) {
        x.save();
        x.translate(d, 0);
        f();
        x.restore();
      }
    };
    for (let i = 0; i < o.clouds; i++) {
      const far = i % 3 === 0,
        el = far ? 8 + R() * 4 : 14 + R() * 22,
        w = (far ? 9 + R() * 6 : 15 + R() * 13) * D,
        cx = ((i + 0.2 + R() * 0.6) / o.clouds) * W,
        s = Math.floor(R() * 1e6) + 7;
      cloud(x, cx, Y(el), w, rng(s), far ? 0.75 : 0.97, W);
    }
    if (o.hills) {
      const band = (base, amp, col, lum, bump, seed) => {
        const q = rng(seed),
          ph = [q() * 6, q() * 6, q() * 6],
          f = a =>
            base +
            amp *
              (0.5 * Math.sin(a * 2 * Math.PI * 2 + ph[0]) +
                0.3 * Math.sin(a * 2 * Math.PI * 5 + ph[1]) +
                0.2 * Math.sin(a * 2 * Math.PI * 9 + ph[2]));
        x.beginPath();
        x.moveTo(0, H);
        for (let i = 0; i <= 240; i++) x.lineTo((i / 240) * W, Y(f(i / 240)));
        x.lineTo(W, H);
        x.closePath();
        const g = x.createLinearGradient(0, Y(base + amp), 0, H);
        g.addColorStop(0, lum);
        g.addColorStop(1, col);
        x.fillStyle = g;
        x.fill();
        if (bump)
          for (let i = 0; i < 260; i++) {
            const a = q(),
              r = (0.35 + q() * 0.5) * D,
              y = Y(f(a) - q() * base * 0.35);
            wrap(() => {
              x.fillStyle = col;
              x.beginPath();
              x.arc(a * W, y, r, 0, 7);
              x.fill();
              x.fillStyle = lum;
              x.beginPath();
              x.arc(a * W - r * 0.2, y - r * 0.25, r * 0.66, 0, 7);
              x.fill();
            });
          }
      };
      band(4.6, 1.7, o.far, '#b9dcd6', 0, 11);
      band(2.7, 1.1, '#6fb58a', '#97cda0', 0, 23);
      band(1.4, 0.5, '#4c9a4d', '#79bd63', 1, 37);
    }
    const t = tex(T, c);
    t.wrapS = T.RepeatWrapping;
    const geo = new T.SphereGeometry(o.r, 72, 30, 0, Math.PI * 2, 0, Math.PI * 0.56),
      p = geo.attributes.position,
      uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++)
      uv.setXY(i, uv.getX(i) * 3, Math.max(0, Math.min(1, (Math.asin(p.getY(i) / o.r) * 180) / Math.PI / 60)));
    const m = hold(
      new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }),
      ),
    );
    m.name = 'scn-sky';
    m.renderOrder = -20;
    m.frustumCulled = false;
    m.userData.gfinS = 1;
    m.rotation.y = o.turn || 0;
    m.updateMatrixWorld();
    const cp = new T.Vector3();
    m.onBeforeRender = (r, s, cam) => {
      cp.setFromMatrixPosition(cam.matrixWorld);
      m.position.copy(cp);
      m.matrixWorld.setPosition(cp);
    };
    scene.add(m);
    return m;
  }

  /* small geometry helper: joins parts, each with its own per-corner colour function */
  function join(T, parts) {
    const P = [],
      N = [],
      C = [],
      U = [],
      k = new T.Color(),
      v = new T.Vector3(),
      n = new T.Vector3();
    for (const [g0, m, col] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0;
      if (m) g.applyMatrix4(m);
      const p = g.attributes.position,
        q = g.attributes.normal,
        u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        n.fromBufferAttribute(q, i);
        P.push(v.x, v.y, v.z);
        N.push(n.x, n.y, n.z);
        U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
        col(v, n, k);
        C.push(k.r, k.g, k.b);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    return g;
  }
  let leafC = null;
  function leafCv() {
    if (leafC) return leafC;
    const c = (leafC = cvs(256, 256)),
      x = c.getContext('2d'),
      R = rng(91);
    x.fillStyle = '#c9c9c9';
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const a = R() * 256,
        b = R() * 256,
        r = 6 + R() * 7,
        v = 165 + Math.floor(R() * 90),
        th = R() * 6.3;
      x.fillStyle = `rgb(${v},${v},${Math.floor(v * 0.93)})`;
      for (const dx of [-256, 0, 256])
        for (const dy of [-256, 0, 256]) {
          if (a + dx < -14 || a + dx > 270 || b + dy < -14 || b + dy > 270) continue;
          x.beginPath();
          x.ellipse(a + dx, b + dy, r, r * 0.52, th, 0, 7);
          x.fill();
        }
    }
    return c;
  }
  const lerpC = (T, stops) => {
    const S = stops.map(([t, h]) => [t, new T.Color(h)]);
    return (t, k) => {
      t = Math.max(0, Math.min(1, t));
      let i = 1;
      while (i < S.length - 1 && t > S[i][0]) i++;
      const a = S[i - 1],
        b = S[i];
      return k.copy(a[1]).lerp(b[1], Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))));
    };
  };
  function lumps(T, L, det, seed, ramp) {
    /* leafy balls that sit in each other, dark where they meet and underneath */
    const R = rng(seed),
      y0 = Math.min(...L.map(l => l[1] - l[3])),
      y1 = Math.max(...L.map(l => l[1] + l[3]));
    return L.map(([a, b, c, r], i) => {
      const g = new T.IcosahedronGeometry(r, det),
        p = g.attributes.position,
        q = g.attributes.normal,
        u = g.attributes.uv,
        s = R() * 9,
        v = new T.Vector3();
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j).normalize();
        const w = 1 + 0.055 * Math.sin(v.x * 7 + s) * Math.sin(v.y * 6 + s * 2) + 0.04 * Math.sin(v.z * 9 + s * 3);
        p.setXYZ(j, v.x * r * w, v.y * r * w * 0.93, v.z * r * w);
        q.setXYZ(j, v.x, v.y, v.z);
        u.setXY(j, u.getX(j) * 4, u.getY(j) * 2.5);
      }
      return [
        g,
        new T.Matrix4().makeTranslation(a, b, c),
        (w, n, k) => {
          let ao = 1;
          for (let j = 0; j < L.length; j++)
            if (j !== i) {
              const d = Math.hypot(w.x - L[j][0], w.y - L[j][1], w.z - L[j][2]) / L[j][3];
              ao = Math.min(ao, 0.62 + 0.38 * Math.max(0, Math.min(1, (d - 0.93) / 0.42)));
            }
          ramp((0.62 * (w.y - y0)) / (y1 - y0) + 0.38 * (n.y * 0.5 + 0.5), k).multiplyScalar(ao);
        },
      ];
    });
  }
  const TREE = (T, kind, det) => {
    const green = lerpC(T, [
        [0, '#2c7a3a'],
        [0.35, '#3fa045'],
        [0.7, '#6cc24a'],
        [1, '#b9e865'],
      ]),
      bark = lerpC(T, [
        [0, '#7a4f30'],
        [1, '#ad7a4a'],
      ]),
      trunk = (h, a, b) => [
        new T.CylinderGeometry(a, b, h, 9, 1, true),
        new T.Matrix4().makeTranslation(0, h / 2, 0),
        (v, n, k) => bark(0.5 + n.x * 0.5, k).multiplyScalar(v.y > h * 0.8 ? 0.6 : 1),
      ];
    if (kind === 2) {
      const pine = lerpC(T, [
          [0, '#1f6a45'],
          [0.55, '#2f8f5a'],
          [1, '#86d07a'],
        ]),
        out = [trunk(0.24, 0.035, 0.05)];
      for (let i = 0; i < 5; i++) {
        const f = i / 4,
          y = 0.2 + f * 0.56,
          r = 0.235 * (1 - f * 0.68),
          h = 0.27 - f * 0.05,
          seg = det > 2 ? 27 : 18,
          g = new T.ConeGeometry(r, h, seg, 3),
          p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const X = p.getX(j),
            Z = p.getZ(j),
            a = Math.atan2(Z, X),
            q = Math.hypot(X, Z) / r,
            w = 1 + 0.13 * q * Math.cos(a * 9 + i);
          p.setX(j, X * w);
          p.setZ(j, Z * w);
          p.setY(j, p.getY(j) - 0.055 * q * q * (1 + 0.5 * Math.cos(a * 9 + i)));
        }
        g.computeVertexNormals();
        const u = g.attributes.uv;
        for (let j = 0; j < u.count; j++) u.setXY(j, u.getX(j) * 4, u.getY(j) * 1.4);
        out.push([
          g,
          new T.Matrix4().makeTranslation(0, y + h / 2, 0),
          (v, n, k) => {
            const q = Math.hypot(v.x, v.z) / r;
            pine(0.25 + q * 0.6 + f * 0.15, k).multiplyScalar(n.y < -0.2 ? 0.45 : 0.72 + 0.28 * Math.min(1, q * 1.3));
          },
        ]);
      }
      return join(T, out);
    }
    const L =
      kind === 1
        ? [
            [0, 0.42, 0, 0.2],
            [0.12, 0.5, 0.06, 0.17],
            [-0.12, 0.52, -0.04, 0.17],
            [0.02, 0.66, 0.05, 0.19],
            [-0.05, 0.8, 0, 0.15],
            [0.03, 0.9, -0.02, 0.1],
          ]
        : [
            [0, 0.5, 0, 0.27],
            [0.23, 0.46, 0.06, 0.19],
            [-0.24, 0.48, -0.03, 0.2],
            [0.07, 0.47, 0.22, 0.18],
            [-0.06, 0.49, -0.22, 0.18],
            [0.1, 0.7, -0.03, 0.2],
            [-0.12, 0.73, 0.06, 0.18],
            [0, 0.85, 0, 0.14],
          ];
    return join(T, [trunk(0.42, 0.04, 0.062), ...lumps(T, L, det, 17 + kind, green)]);
  };
  const leafM = (T, o) =>
    new T.MeshStandardMaterial(
      Object.assign(
        { color: new T.Color(1.28, 1.24, 1.1), map: tex(T, leafCv(), 1), vertexColors: true, roughness: 0.92 },
        o || {},
      ),
    );
  function inst(T, scene, geo, mat, list, name, sh) {
    /* list = [x, y, z, sx, sy, turn, tint 0..1] */
    const m = hold(new T.InstancedMesh(geo, mat, list.length)),
      M = new T.Matrix4(),
      q = new T.Quaternion(),
      up = new T.Vector3(0, 1, 0),
      c = new T.Color();
    list.forEach((l, i) => {
      q.setFromAxisAngle(up, l[5]);
      m.setMatrixAt(i, M.compose(new T.Vector3(l[0], l[1], l[2]), q, new T.Vector3(l[3], l[4], l[3])));
      const t = l[6];
      m.setColorAt(i, c.setRGB(0.86 + t * 0.3, 0.9 + t * 0.14, 0.82 + (1 - t) * 0.22));
    });
    m.castShadow = sh !== 0;
    m.receiveShadow = true;
    m.name = name;
    scene.add(m);
    return m;
  }
  function trees(T, scene, list, o) {
    o = o || {};
    const R = rng(o.seed || 3),
      low = LOW(),
      out = [],
      mat = leafM(T);
    for (const k of [0, 1, 2])
      for (const nr of [1, 0]) {
        const l = list.filter(t => (t.k | 0) === k && (Math.hypot(t.x, t.z) < (o.near || 26) ? 1 : 0) === nr);
        if (!l.length) continue;
        const g = TREE(T, k, low ? 1 : nr ? 4 : 2);
        out.push(
          inst(
            T,
            scene,
            g,
            mat,
            l.map(t => [t.x, -0.02, t.z, t.h * (0.92 + R() * 0.16), t.h, R() * 6.3, R()]),
            'scn-tree' + k,
          ),
        );
      }
    return out;
  }
  function bushes(T, scene, list, o) {
    const R = rng((o && o.seed) || 8),
      g = join(
        T,
        lumps(
          T,
          [
            [0, 0.42, 0, 0.62],
            [0.52, 0.32, 0.1, 0.46],
            [-0.55, 0.34, -0.05, 0.48],
            [0.18, 0.3, 0.4, 0.4],
          ],
          LOW() ? 1 : 3,
          5,
          lerpC(T, [
            [0, '#2f7d3a'],
            [0.45, '#4aa844'],
            [1, '#aee05c'],
          ]),
        ),
      );
    return inst(
      T,
      scene,
      g,
      leafM(T),
      list.map(([x, z, r]) => [x, 0, z, r, r * (0.85 + R() * 0.3), R() * 6.3, R()]),
      'scn-bush',
    );
  }
  /* tufts of grass and small flowers; they stand still and cost one draw each */
  function flora(T, scene, list, o) {
    o = o || {};
    const R = rng(o.seed || 21),
      P = [],
      C = [],
      N = [],
      a = new T.Color(o.low || '#5fb04a'),
      b = new T.Color(o.tip || '#a5df6c');
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * 6.3,
        h = 0.085 + (i % 3) * 0.03,
        l = 0.05,
        w = 0.015,
        x = Math.cos(t) * 0.02,
        z = Math.sin(t) * 0.02,
        tx = Math.cos(t),
        tz = Math.sin(t);
      P.push(x - tz * w, 0, z + tx * w, x + tz * w, 0, z - tx * w, x + tx * l, h, z + tz * l);
      C.push(a.r, a.g, a.b, a.r, a.g, a.b, b.r, b.g, b.b);
      for (let q = 0; q < 3; q++) N.push(0, 1, 0);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
    const m = inst(
      T,
      scene,
      g,
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
      list.map(l => [l[0], 0, l[1], l[2], l[2] * (0.8 + R() * 0.5), R() * 6.3, R()]),
      'scn-tuft',
      0,
    );
    m.userData.gfinS = 1;
    const fl = list.filter(() => R() < (o.flowers == null ? 0.3 : o.flowers));
    if (!fl.length) return m;
    const cols = (o.cols || ['#ffffff', '#ff9ec7', '#ffd75e', '#c9a2ff']).map(h => new T.Color(h)),
      yel = new T.Color('#ffc93a'),
      pet = [];
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * 6.28;
      pet.push([
        new T.SphereGeometry(0.024, 6, 4),
        new T.Matrix4().makeScale(1, 0.35, 1).setPosition(Math.cos(t) * 0.03, 0.12, Math.sin(t) * 0.03),
        (v, n, k) => k.set('#ffffff'),
      ]);
    }
    const head = join(T, pet),
      f = hold(new T.InstancedMesh(head, new T.MeshLambertMaterial({ vertexColors: true }), fl.length)),
      ey = hold(
        new T.InstancedMesh(
          new T.SphereGeometry(0.02, 6, 4).translate(0, 0.127, 0),
          new T.MeshLambertMaterial({ color: yel }),
          fl.length,
        ),
      ),
      M = new T.Matrix4();
    fl.forEach((l, i) => {
      const s = l[2] * (0.8 + R() * 0.5);
      M.makeScale(s, s, s).setPosition(l[0] + 0.05, 0, l[1] + 0.03);
      f.setMatrixAt(i, M);
      ey.setMatrixAt(i, M);
      f.setColorAt(i, cols[(R() * cols.length) | 0]);
    });
    f.userData.gfinS = ey.userData.gfinS = 1;
    f.name = 'scn-flower';
    scene.add(f, ey);
    return m;
  }
  /* a crowd of little people: shirts, faces and hair share one set of positions, so the game moves only.body */
  function fans(T, host, n, o) {
    o = o || {};
    const R = rng(o.seed || 77),
      s = LOW() ? 6 : 9,
      wh = (v, n, k) => k.set('#ffffff'),
      mk = (parts, pal) => {
        const m = hold(
            new T.InstancedMesh(
              join(
                T,
                parts.map(([g, x, y, z, a]) => [g, new T.Matrix4().makeRotationZ(a || 0).setPosition(x, y, z), wh]),
              ),
              new T.MeshLambertMaterial({ vertexColors: true }),
              n,
            ),
          ),
          c = new T.Color();
        for (let i = 0; i < n; i++) m.setColorAt(i, c.set(pal[(R() * pal.length) | 0]));
        m.castShadow = false;
        m.userData.gfinS = 1;
        m.frustumCulled = false;
        host.add(m);
        return m;
      };
    const body = mk(
        [
          [new T.CapsuleGeometry(0.4, 0.5, 3, s), 0, -0.1, 0],
          [new T.CapsuleGeometry(0.12, 0.5, 2, 6), -0.5, 0.05, 0.1, -0.35],
          [new T.CapsuleGeometry(0.12, 0.5, 2, 6), 0.5, 0.05, 0.1, 0.35],
        ],
        o.shirts || ['#f2559a', '#3b8cff', '#ffd04a', '#42c99a', '#ffffff', '#ff8a3d', '#8d6bff', '#e8414b', '#2f3f73'],
      ),
      face = mk(
        [
          [new T.SphereGeometry(0.4, s + 2, s), 0, 0.86, 0],
          [new T.SphereGeometry(0.13, 6, 5), -0.6, -0.3, 0.12],
          [new T.SphereGeometry(0.13, 6, 5), 0.6, -0.3, 0.12],
        ],
        ['#f6d2b8', '#e8b48f', '#c98a62', '#8d5a3b', '#f3c7a5'],
      ),
      hair = mk(
        [
          [new T.SphereGeometry(0.445, s + 2, s, 0, Math.PI * 2, 0, Math.PI * 0.52), 0, 0.92, -0.05],
          [new T.SphereGeometry(0.4, s, s), 0, 0.82, -0.13],
        ],
        ['#2b1a12', '#5a3418', '#a0642a', '#e2c07a', '#1a1a1a', '#c8502a', '#f2559a', '#3b8cff'],
      );
    body.name = 'scn-fans';
    face.instanceMatrix = hair.instanceMatrix = body.instanceMatrix;
    return { body, face, hair };
  }
  /* fine grain for lawns and dirt: drawn over a canvas the game already paints */
  function grain(x, w, h, n, cols, len) {
    const R = rng(13);
    for (let i = 0; i < n; i++) {
      x.fillStyle = cols[(R() * cols.length) | 0];
      x.fillRect(R() * w, R() * h, 1 + R() * 1.4, len ? 2 + R() * len : 1 + R() * 1.6);
    }
  }
  /*
   * rendered rooms (art/scn/<name>.webp, in the folder above this one): gives the picture once it is
   * there, calls back when it lands
   */
  const BASE = ((document.currentScript && document.currentScript.src) || location.href).replace(/(ui\/)?[^/]*$/, ''),
    PL = {};
  function plate(name, cb) {
    let p = PL[name];
    if (!p) {
      p = PL[name] = { im: new Image(), q: [] };
      p.im.onload = () => {
        p.ok = 1;
        p.q.splice(0).forEach(f => {
          try {
            f(p.im);
          } catch (e) {
            console.warn('scn', e);
          }
        });
      };
      p.im.onerror = () => {
        p.q.length = 0;
        setTimeout(() => {
          delete PL[name];
        }, 20000);
      };
      p.im.src = BASE + 'art/scn/' + name + '.webp?v=1';
    }
    if (p.ok) return p.im;
    if (cb && p.q.length < 9) p.q.push(cb);
    return null;
  }
  window.SceneryPainter = { sky, trees, bushes, flora, fans, grain, plate, rng };
})();
