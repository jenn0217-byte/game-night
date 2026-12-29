/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/items-and-sparks.js. Do not edit here. */
// Kart Dash in 3D: items on the road, sparks and dust
/* items on the road */
let ITEM = null;
function itemProtos() {
  if (ITEM) return ITEM;
  ITEM = {};
  const shell = top => {
    const group = new T.Group(),
      shellSize = LOOK.shellSize || 1,
      env = kartEnv();
    const tc = C3(top),
      lt = tc.clone().lerp(new T.Color(1, 1, 1), 0.35);
    const material = new T.MeshPhysicalMaterial({
        color: tc,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMap: env,
        envMapIntensity: 0.8,
      }),
      pm = new T.MeshPhysicalMaterial({
        color: lt,
        roughness: 0.25,
        clearcoat: 1,
        envMap: env,
        envMapIntensity: 0.8,
      });
    material.userData.kfToy = pm.userData.kfToy = 1;
    const mesh = new T.Mesh(new T.SphereGeometry(0.34, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.82, 1), material);
    mesh.position.y = 0.14;
    group.add(mesh);
    /* hexagon plates on the dome, a thick white rim and a cream belly: reads as a shell, not a red button */
    const geometry = new T.CylinderGeometry(0.1, 0.1, 0.05, 6);
    const plates = [[0, Math.PI / 2]];
    for (let k = 0; k < 6; k++) plates.push([(k * Math.PI) / 3, Math.PI * 0.2]);
    for (const [a, el] of plates) {
      const mesh = new T.Mesh(geometry, pm);
      const vector = new T.Vector3(
        Math.cos(el) * Math.cos(a),
        Math.sin(el) * 0.82,
        Math.cos(el) * Math.sin(a),
      ).normalize();
      mesh.position.set(
        Math.cos(el) * Math.cos(a) * 0.33,
        0.14 + Math.sin(el) * 0.82 * 0.33,
        Math.cos(el) * Math.sin(a) * 0.33,
      );
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vector);
      if (el > 1.5) mesh.scale.setScalar(1.15);
      group.add(mesh);
    }
    const r = new T.Mesh(new T.TorusGeometry(0.34, 0.085, 10, 24), std(C3('#ffffff'), { roughness: 0.3 }));
    r.rotation.x = Math.PI / 2;
    r.position.y = 0.13;
    group.add(r);
    const b = new T.Mesh(new T.CylinderGeometry(0.31, 0.24, 0.13, 20), std(C3('#FFF0C8'), { roughness: 0.5 }));
    b.position.y = 0.06;
    group.add(b);
    group.scale.setScalar(shellSize);
    return group;
  };
  ITEM.shell = () => shell('#2EBE5A');
  ITEM.red = () => shell('#E83A3A');
  ITEM.banana = () => {
    const group = new T.Group();
    const geometry = new T.TorusGeometry(0.28, 0.085, 8, 16, Math.PI * 0.9);
    const mesh = new T.Mesh(geometry, std(C3('#FFD24A'), { roughness: 0.5 }));
    mesh.rotation.z = Math.PI * 1.05;
    mesh.position.y = 0.32;
    group.add(mesh);
    const t = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.1, 6), std(C3('#5A3A1A')));
    t.position.set(-0.28, 0.38, 0);
    group.add(t);
    return group;
  };
  ITEM.mush = () => {
    const group = new T.Group();
    const mesh = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.24, 12), std(C3('#F5E6C8')));
    mesh.position.y = 0.12;
    group.add(mesh);
    const c = new T.Mesh(
      new T.SphereGeometry(0.3, 16, 10, 0, TAU, 0, Math.PI / 2),
      std(C3('#E23B4A'), { roughness: 0.35 }),
    );
    c.position.y = 0.22;
    group.add(c);
    return group;
  };
  ITEM.star = () => {
    const shape = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        R = i % 2 ? 0.14 : 0.32;
      i ? shape.lineTo(Math.cos(a) * R, Math.sin(a) * R) : shape.moveTo(Math.cos(a) * R, Math.sin(a) * R);
    }
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 2,
    });
    const mesh = new T.Mesh(
      geometry,
      std(C3('#FFD24A'), { emissive: 0xffaa00, emissiveIntensity: 0.5, roughness: 0.2 }),
    );
    const group = new T.Group();
    mesh.position.y = 0.4;
    group.add(mesh);
    return group;
  };
  return ITEM;
}
const POOL = {};
function poolGet(k, n) {
  const P = (POOL[k] = POOL[k] || []);
  while (P.length <= n) {
    const f = itemProtos()[k] || itemProtos().shell;
    const o = f();
    o.visible = false;
    scene.add(o);
    P.push(o);
  }
  return P[n];
}
function poolHideAll() {
  for (const k in POOL) for (const o of POOL[k]) o.visible = false;
}

/* particles (sparks, dust, flames, star glitter) */
let PT = null;
function particles() {
  if (PT) return PT;
  const n = 900,
    geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geometry.setAttribute('size', new T.BufferAttribute(new Float32Array(n), 1));
  const material = new T.ShaderMaterial({
    uniforms: { map: { value: glowTex() }, k: { value: 400 } },
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      'attribute float size;varying vec3 vC;uniform float k;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*k/-mv.z,2.,90.);gl_Position=projectionMatrix*mv;}',
    fragmentShader:
      'uniform sampler2D map;varying vec3 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC*t.a,t.a);}',
  });
  const points = new T.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 5;
  scene.add(points);
  PT = { p: points, g: geometry, n, list: [], dust: [] };
  // dust is a normal (not glowing) puff
  const geometryNow = new T.BufferGeometry();
  geometryNow.setAttribute('position', new T.BufferAttribute(new Float32Array(400 * 3), 3));
  geometryNow.setAttribute('size', new T.BufferAttribute(new Float32Array(400), 1));
  geometryNow.setAttribute('alpha', new T.BufferAttribute(new Float32Array(400), 1));
  const m2 = new T.ShaderMaterial({
    uniforms: { map: { value: glowTex() }, k: { value: 400 }, col: { value: new T.Color(0xe8ecf4) } },
    transparent: true,
    depthWrite: false,
    vertexShader:
      'attribute float size;attribute float alpha;varying float vA;uniform float k;void main(){vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*k/-mv.z,2.,44.);gl_Position=projectionMatrix*mv;}',
    fragmentShader:
      'uniform sampler2D map;uniform vec3 col;varying float vA;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(col,t.a*vA);}',
  });
  const p2 = new T.Points(geometryNow, m2);
  p2.frustumCulled = false;
  p2.renderOrder = 4;
  scene.add(p2);
  PT.p2 = p2;
  PT.g2 = geometryNow;
  PT.m2 = m2;
  return PT;
}
// particles live per view (each racer's view has its own sparks), stored on the race state
function emit(G, p, v, col, size, life, kind) {
  const L = kind === 'dust' ? (G.dustSpots = G.dustSpots || []) : (G.puffSpots = G.puffSpots || []);
  if (L.length > (kind === 'dust' ? 380 : 850)) L.shift();
  L.push({
    x: p.x,
    y: p.y,
    z: p.z,
    vx: v.x,
    vy: v.y,
    vz: v.z,
    c: col,
    s: size,
    t: 0,
    l: life,
    g: kind === 'spark' ? -9 : kind === 'dust' ? 0.6 : kind === 'glow' ? 0 : 1.5,
  });
}
function stepParts(G, dt) {
  for (const key of ['puffSpots', 'dustSpots']) {
    const L = G[key];
    if (!L) continue;
    for (const q of L) {
      q.t += dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      q.vy += q.g * dt;
      q.vx *= 0.96;
      q.vz *= 0.96;
    }
    G[key] = L.filter(q => q.t < q.l);
  }
}
function drawParts(G) {
  const dust = particles(),
    puffSpots = G.puffSpots || [],
    pos = dust.g.attributes.position.array,
    array = dust.g.attributes.color.array,
    sz = dust.g.attributes.size.array;
  let n = 0;
  for (const puffSpot of puffSpots) {
    if (n >= dust.n) break;
    const u = puffSpot.t / puffSpot.l,
      a = 1 - u;
    pos[n * 3] = puffSpot.x;
    pos[n * 3 + 1] = puffSpot.y;
    pos[n * 3 + 2] = puffSpot.z;
    array[n * 3] = puffSpot.c.r * a;
    array[n * 3 + 1] = puffSpot.c.g * a;
    array[n * 3 + 2] = puffSpot.c.b * a;
    sz[n] = puffSpot.s * (1 - u * 0.5);
    n++;
  }
  dust.g.setDrawRange(0, n);
  dust.g.attributes.position.needsUpdate =
    dust.g.attributes.color.needsUpdate =
    dust.g.attributes.size.needsUpdate =
      true;
  const dustSpots = G.dustSpots || [],
    p2 = dust.g2.attributes.position.array,
    s2 = dust.g2.attributes.size.array,
    a2 = dust.g2.attributes.alpha.array;
  let count = 0;
  for (const dustSpot of dustSpots) {
    if (count >= 400) break;
    const u = dustSpot.t / dustSpot.l;
    p2[count * 3] = dustSpot.x;
    p2[count * 3 + 1] = dustSpot.y;
    p2[count * 3 + 2] = dustSpot.z;
    s2[count] = dustSpot.s * (1 + u * 2.2);
    a2[count] = (1 - u) * (dustSpot.c === 1 ? 0.5 : 0.34);
    count++;
  }
  dust.g2.setDrawRange(0, count);
  dust.g2.attributes.position.needsUpdate =
    dust.g2.attributes.size.needsUpdate =
    dust.g2.attributes.alpha.needsUpdate =
      true;
}
