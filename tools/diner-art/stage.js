/*
 * The photo studio of Diner Rush: everything in the room is built from simple rounded shapes, lit by the same
 * lamps as the characters and seen from the same height, so people and furniture belong together.
 * Runs in the page while the pictures are taken, it is not part of the app.
 */
window.dinerStage = async () => {
  const kit = await Models3d(),
    T = kit.T,
    PITCH = (23 * Math.PI) / 180,
    materials = new Map();
  /* soft: cloth and wood; shiny: lacquer, plates; metal: chrome */
  const paint = (color, kind = 'soft', more = {}) => {
    const key = color + kind + JSON.stringify(more);
    if (!materials.has(key)) {
      const looks = {
        soft: { roughness: 0.78 },
        shiny: { roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25 },
        metal: { roughness: 0.3, metalness: 0.72 },
        glow: { roughness: 0.6, emissive: color, emissiveIntensity: 0.7 },
        glass: { roughness: 0.08, transparent: true, opacity: 0.34, clearcoat: 1 },
      };
      materials.set(key, new T.MeshPhysicalMaterial({ color, envMapIntensity: 0.55, ...looks[kind], ...more }));
    }
    return materials.get(key);
  };
  const mesh = (shape, material) => {
    const part = new T.Mesh(shape, typeof material === 'string' ? paint(material) : material);
    part.castShadow = part.receiveShadow = true;
    return part;
  };
  /* a box with round edges, standing on y = 0 of its place */
  const box = (w, h, d, material, x = 0, y = 0, z = 0, r = 0.012) => {
    r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    const flat = new T.Shape(),
      a = w / 2 - r,
      b = h / 2 - r,
      c = Math.min(a, b, r * 1.2);
    flat.moveTo(-a + c, -b);
    flat.lineTo(a - c, -b);
    flat.quadraticCurveTo(a, -b, a, -b + c);
    flat.lineTo(a, b - c);
    flat.quadraticCurveTo(a, b, a - c, b);
    flat.lineTo(-a + c, b);
    flat.quadraticCurveTo(-a, b, -a, b - c);
    flat.lineTo(-a, -b + c);
    flat.quadraticCurveTo(-a, -b, -a + c, -b);
    const shape = new T.ExtrudeGeometry(flat, {
      depth: Math.max(0.0001, d - 2 * r),
      bevelEnabled: true,
      bevelSize: r,
      bevelThickness: r,
      bevelSegments: 5,
      curveSegments: 6,
    });
    shape.translate(0, 0, -(d - 2 * r) / 2);
    const part = mesh(shape, material);
    part.position.set(x, y + h / 2, z);
    return part;
  };
  const rod = (from, to, r, material) => {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to),
      part = mesh(new T.CapsuleGeometry(r, a.distanceTo(b), 6, 18), material);
    part.position.copy(a).lerp(b, 0.5);
    part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
    return part;
  };
  /* a bent tube through the points */
  const tube = (points, r, material, closed = false) =>
    mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          points.map(p => new T.Vector3(...p)),
          closed,
          'centripetal',
        ),
        70,
        r,
        12,
        closed,
      ),
      material,
    );
  /* turned on a lathe: points are [radius, height] from bottom to top */
  const turned = (points, material, x = 0, y = 0, z = 0) => {
    const part = mesh(
      new T.LatheGeometry(
        points.map(([r, h]) => new T.Vector2(r, h)),
        48,
      ),
      material,
    );
    if (part.material.side !== T.DoubleSide) {
      part.material = part.material.clone();
      part.material.side = T.DoubleSide;
    }
    part.position.set(x, y, z);
    return part;
  };
  const drum = (r, h, material, x = 0, y = 0, z = 0, edge = 0.006) =>
    turned(
      [
        [0, 0],
        [r - edge, 0],
        [r, edge],
        [r, h - edge],
        [r - edge, h],
        [0, h],
      ],
      material,
      x,
      y,
      z,
    );
  const ball = (r, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const part = mesh(new T.SphereGeometry(r, 32, 22), material);
    part.position.set(x, y, z);
    part.scale.set(sx, sy, sz);
    return part;
  };
  const group = (...parts) => {
    const all = new T.Group();
    all.add(...parts.flat().filter(Boolean));
    return all;
  };
  const at = (thing, x, y, z, turn = 0) => {
    thing.position.set(x, y, z);
    thing.rotation.y = turn;
    return thing;
  };
  /* a picture painted on a canvas as the color of a surface */
  const painted = (w, h, draw, kind = 'soft', more = {}) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    const material = paint('#ffffff', kind, { ...more, n: Math.random() }).clone();
    material.map = map;
    return material;
  };
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  /* what chrome and lacquer mirror: a bright room with a window */
  const surroundings = (() => {
    const scene = new T.Scene(),
      lamp = (color, power, x, y, z, w, h) => {
        const part = new T.Mesh(
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }),
        );
        part.position.set(x, y, z);
        part.lookAt(0, 0, 0);
        scene.add(part);
      };
    scene.add(
      new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#B9A99C', side: T.BackSide })),
    );
    lamp('#ffffff', 5, 4, 8, 9, 7, 5);
    lamp('#ffffff', 2.4, -9, 4, 3, 3, 8);
    lamp('#5A4A44', 1, 0, -8, 0, 30, 30);
    const maker = new T.PMREMGenerator(renderer);
    return maker.fromScene(scene, 0.03).texture;
  })();
  const random = n => {
    const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const scene = new T.Scene(),
    key = new T.DirectionalLight('#ffffff', 2.0),
    dome = new T.DirectionalLight('#ffffff', 1.7);
  scene.environment = surroundings;
  scene.environmentIntensity = 0.32;
  scene.add(key, key.target, dome, dome.target, new T.HemisphereLight('#ffffff', '#9A8478', 0.75));
  for (const light of [key, dome]) {
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.normalBias = 0.006;
    light.shadow.radius = 3.5;
    light.shadow.bias = -0.0006;
  }
  /*
   * Takes one picture. view: the piece of the screen in metres { left, right, bottom, top } around the origin of the floor,
   * scale: pixels for a metre, passes: how soft the shadows are.
   */
  const ground = mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ color: '#4A2418', opacity: 0.42 }));
  ground.rotation.x = -Math.PI / 2;
  /* how much room a thing needs in its picture, in metres of the screen; the soft shadow on the floor gets some too */
  const frameOf = (things, air = 0.16, pitch = PITCH) => {
    const frame = { left: 9, right: -9, bottom: 9, top: -9 },
      point = new T.Vector3();
    for (const thing of [things].flat()) {
      thing.updateMatrixWorld(true);
      thing.traverse(part => {
        if (!part.isMesh || part.userData.unseen) return;
        const spots = part.geometry.attributes.position;
        for (let n = 0; n < spots.count; n += 1) {
          point.fromBufferAttribute(spots, n).applyMatrix4(part.matrixWorld);
          const up = point.y * Math.cos(pitch) - point.z * Math.sin(pitch);
          frame.left = Math.min(frame.left, point.x - air);
          frame.right = Math.max(frame.right, point.x + air);
          frame.bottom = Math.min(frame.bottom, up - air * 0.6);
          frame.top = Math.max(frame.top, up + 0.02);
        }
      });
    }
    return frame;
  };
  const shoot = (
    things,
    { left, right, bottom, top, scale, passes = 24, pitch = PITCH, smooth = 2, floor = false },
  ) => {
    const w = Math.round((right - left) * scale),
      h = Math.round((top - bottom) * scale),
      camera = new T.OrthographicCamera(left, right, top, bottom, 0.1, 30),
      size = Math.max(right - left, top - bottom) * 0.75 + 0.3;
    scene.add(...[things].flat());
    if (floor) scene.add(ground);
    scene.traverse(part => {
      if (part.isMesh) part.castShadow = part.receiveShadow = part.userData.noShadow ? false : true;
    });
    for (const light of [key, dome]) {
      Object.assign(light.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.1, far: 14 });
      light.shadow.camera.updateProjectionMatrix();
    }
    const middle = new T.Vector3((left + right) / 2, (bottom + top) / 2 / Math.cos(pitch), 0);
    camera.position.set(0, Math.sin(pitch) * 10, Math.cos(pitch) * 10);
    camera.lookAt(0, 0, 0);
    renderer.setPixelRatio(1);
    renderer.setSize(w * smooth, h * smooth, false);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    const sum = new Float32Array(w * h * 4);
    for (let n = 0; n < passes; n++) {
      const a = (n * 2.39996) % (2 * Math.PI),
        r = Math.sqrt((n + 0.5) / passes),
        up = 1 - 0.93 * ((n + random(n)) / passes),
        flat = Math.sqrt(1 - up * up),
        b = n * 2.39996 * 3.1;
      /* on the floor the lamp stands nearly overhead, so every shadow lies right under its thing */
      key.position
        .set((floor ? 0.5 : 1.9) + Math.cos(a) * r, floor ? 5 : 4.1, (floor ? 1.6 : 3.3) + Math.sin(a) * r)
        .add(middle);
      key.target.position.copy(middle);
      dome.position.set(Math.cos(b) * flat * 6, up * 6, Math.sin(b) * flat * 6).add(middle);
      dome.target.position.copy(middle);
      renderer.render(scene, camera);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
      const { data } = ctx.getImageData(0, 0, w, h);
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3] / 255;
        sum[i] += data[i] * alpha;
        sum[i + 1] += data[i + 1] * alpha;
        sum[i + 2] += data[i + 2] * alpha;
        sum[i + 3] += data[i + 3];
      }
    }
    const result = ctx.createImageData(w, h);
    for (let i = 0; i < sum.length; i += 4) {
      const alpha = sum[i + 3] / 255 || 1;
      for (let c = 0; c < 3; c++) result.data[i + c] = sum[i + c] / alpha;
      result.data[i + 3] = sum[i + 3] / passes;
    }
    /* the shadow on the floor ends softly, never at the edge of the picture */
    if (floor)
      for (let y = 0, i = 3; y < h; y++)
        for (let x = 0; x < w; x++, i += 4) {
          const edge = Math.min(
            1,
            x / (scale * 0.15),
            (w - 1 - x) / (scale * 0.15),
            (h - 1 - y) / (scale * 0.09),
            y / 2 + 0.5,
          );
          result.data[i] *= edge * edge * (3 - 2 * edge);
        }
    ctx.putImageData(result, 0, 0);
    for (const thing of [things, ground].flat()) scene.remove(thing);
    return canvas;
  };
  /* covers what is behind it without being seen: the picture of a guest leaves room for the table */
  const unseen = thing => {
    const copy = thing.clone(true);
    copy.traverse(part => {
      if (!part.isMesh) return;
      part.material = new T.MeshBasicMaterial({ colorWrite: false });
      part.renderOrder = -1;
    });
    return copy;
  };
  /* throws its shadow without being seen and hides nothing: the floor under a table also gets the shadow of the chairs */
  const shadowOnly = thing => {
    const copy = thing.clone(true);
    copy.traverse(part => {
      if (!part.isMesh) return;
      part.userData = { unseen: true };
      part.material = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    });
    return copy;
  };
  /* people lean back a little towards the camera, so their faces are seen and not the tops of their heads */
  const leaning = set => {
    const all = new T.Group();
    all.add(set);
    all.rotation.x = -0.1;
    all.position.z = set.position.z;
    set.position.z = 0;
    return all;
  };
  return {
    leaning,
    kit,
    T,
    PITCH,
    paint,
    mesh,
    box,
    rod,
    tube,
    turned,
    drum,
    ball,
    group,
    at,
    painted,
    shoot,
    frameOf,
    unseen,
    shadowOnly,
    renderer,
  };
};
