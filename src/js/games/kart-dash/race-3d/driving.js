/*
 * each ride feels a little different (looks only, same speed and handling): bikes lean into turns,
 * the truck and buggy bounce
 */
function rideFeel(R, o, now) {
  const F = K.feel && K.vFeel[R.vk];
  if (!F) return;
  R.ph = R.ph || Math.random() * 9;
  R.body.rotation.z += (o.lean || 0) * F.lean;
  const b = Math.sin(now * F.f + R.ph);
  R.body.position.y += F.bob * (b * 0.5 + 0.5);
  R.body.rotation.x += F.pit * Math.sin(now * F.f * 0.63 + R.ph);
}
function shineKart(R, vk) {
  const env = kartEnv(),
    swap = new Map();
  R.veh.traverse(m => {
    if (!m.isMesh) return;
    const ms = [].concat(m.material).map(q => {
      if (!q || !q.isMeshStandardMaterial) return q;
      if (swap.has(q)) return swap.get(q);
      let n = q;
      const hsl = q.color.getHSL({});
      const paint = R.mats.includes(q);
      if (paint) {
        n = new T.MeshPhysicalMaterial({
          color: q.color.clone(),
          map: q.map,
          roughness: 0.26,
          metalness: 0.12,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          envMap: env,
          envMapIntensity: 1.0,
        });
        R.mats[R.mats.indexOf(q)] = n;
      } else if (hsl.s < 0.2 && hsl.l > 0.32) {
        q.metalness = 0.92;
        q.roughness = 0.16;
        q.envMap = env;
        q.envMapIntensity = 1.1;
        q.color.multiplyScalar(1.15);
      } else {
        q.envMap = env;
        q.envMapIntensity = hsl.l < 0.08 ? 0.25 : 0.55;
        q.roughness = Math.min(q.roughness, hsl.l < 0.08 ? 0.55 : 0.35);
      }
      n.userData.kfToy = 1;
      swap.set(q, n);
      return n;
    });
    m.material = Array.isArray(m.material) ? ms : ms[0];
  });
  const chrome = new T.MeshStandardMaterial({
    color: 0xeef2f8,
    metalness: 1,
    roughness: 0.14,
    envMap: env,
    envMapIntensity: 1.2,
  });
  chrome.userData.kfToy = 1;
  const paintM = R.mats[0] || chrome,
    dark = new T.MeshStandardMaterial({ color: 0x15151c, roughness: 0.6 });
  // hubcaps: both faces of every tyre mesh (they roll with it)
  R.veh.traverse(n => {
    if (!/^tyre/.test(n.name) || !n.isMesh || !n.geometry) return;
    const g = n.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const sz = new T.Vector3();
    g.boundingBox.getSize(sz);
    const ctr = new T.Vector3();
    g.boundingBox.getCenter(ctr);
    const ax = sz.x <= sz.y && sz.x <= sz.z ? 'x' : sz.y <= sz.z ? 'y' : 'z',
      rad = Math.min(...['x', 'y', 'z'].filter(k => k !== ax).map(k => sz[k])) / 2,
      half = sz[ax] / 2;
    for (const sd of [-1, 1]) {
      for (const [rr, th, mat, off] of [
        [rad * 0.56, 0.03 * rad, chrome, 0.01],
        [rad * 0.22, 0.05 * rad, paintM, 0.03 * rad],
      ]) {
        const c = new T.Mesh(new T.CylinderGeometry(rr, rr, th, 20), mat);
        if (ax === 'x') c.rotation.z = Math.PI / 2;
        else if (ax === 'z') c.rotation.x = Math.PI / 2;
        c.position.copy(ctr);
        c.position[ax] += sd * (half + off);
        n.add(c);
      }
    }
  });
  // twin exhausts at the back: off (K.exh) - the kart models already have chrome pipes
  if (K.exh && /^(kart|buggy)$/.test(vk))
    for (const sx of [-1, 1]) {
      const g = new T.Group();
      const pipe = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.34, 14).rotateX(Math.PI / 2), chrome);
      g.add(pipe);
      const hole = new T.Mesh(new T.CircleGeometry(0.045, 14), dark);
      hole.position.z = -0.171;
      hole.rotation.y = Math.PI;
      g.add(hole);
      g.position.set(sx * 0.13, 0.37, -0.84);
      R.body.add(g);
      (R.exh = R.exh || []).push(g);
    }
}
// a racing helmet in the racer's colour: glossy shell, white stripe, dark visor brim; hair hidden while racing
function addHelmet(R, P, col) {
  const hb = P.bones && P.bones.head;
  if (!hb) return;
  P.root.updateMatrixWorld(true);
  const hp = hb.getWorldPosition(new T.Vector3()),
    qr = P.root.getWorldQuaternion(new T.Quaternion()),
    up = new T.Vector3(0, 1, 0).applyQuaternion(qr),
    fw = new T.Vector3(0, 0, 1).applyQuaternion(qr);
  const qb = hb.getWorldQuaternion(new T.Quaternion()).invert(),
    ul = up.clone().applyQuaternion(qb).normalize(),
    fl = fw.clone().applyQuaternion(qb).normalize(),
    xl = new T.Vector3().crossVectors(ul, fl).normalize();
  fl.crossVectors(xl, ul).normalize();
  const g = new T.Group();
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xl, ul, fl));
  const ws = hb.getWorldScale(new T.Vector3());
  g.scale.setScalar(K.hR / ws.x);
  const c = hp.clone().addScaledVector(up, K.hUp).addScaledVector(fw, K.hFw);
  hb.add(g);
  g.position.copy(hb.worldToLocal(c));
  const shellM = new T.MeshPhysicalMaterial({
    color: C3(col || '#E8394B'),
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMap: kartEnv(),
    envMapIntensity: 1,
  });
  shellM.userData.kfToy = 1;
  R.helmM = shellM;
  const PI = Math.PI,
    fwPhi = PI / 2; // three's sphere: phi = PI/2 points along +z (forward)
  /*
   * open-face helmet: no dark visor band, the shell stops above the brows, sides + back come down
   * over the ears, a white rim frames the face
   */
  const E0 = PI * K.hEdge,
    E1 = PI * 0.74,
    OW = K.hOpen,
    SC = [1, 1.02, 1.08];
  g.add(new T.Mesh(new T.SphereGeometry(1, 32, 14, 0, TAU, 0, E0).scale(...SC), shellM));
  g.add(new T.Mesh(new T.SphereGeometry(1, 32, 8, fwPhi + OW, TAU - 2 * OW, E0, E1 - E0).scale(...SC), shellM));
  const wM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  wM.userData.kfToy = 1;
  g.add(new T.Mesh(new T.SphereGeometry(1.012, 4, 14, fwPhi - 0.13, 0.26, 0, E0).scale(...SC), wM));
  g.add(new T.Mesh(new T.SphereGeometry(1.012, 4, 16, fwPhi + PI - 0.13, 0.26, 0, E1).scale(...SC), wM));
  const sp = (az, th) =>
    new T.Vector3(
      -Math.cos(az) * Math.sin(th) * SC[0],
      Math.cos(th) * SC[1],
      Math.sin(az) * Math.sin(th) * SC[2],
    ).multiplyScalar(1.01);
  const pts = [];
  for (let k = 0; k <= 6; k++) pts.push(sp(fwPhi - OW, E1 - ((E1 - E0) * k) / 6));
  for (let k = 1; k < 16; k++) pts.push(sp(fwPhi - OW + (2 * OW * k) / 16, E0));
  for (let k = 0; k <= 6; k++) pts.push(sp(fwPhi + OW, E0 + ((E1 - E0) * k) / 6));
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 64, 0.075, 8, false), wM));
  R.helm = g;
  R.hairHide = () => {
    try {
      for (const m of P.hairM || []) m.visible = false;
      const cap = P.meshes && P.meshes['mk_hair_short'];
      if (cap) cap.visible = false;
      for (const o of P.outl || [])
        if (o.userData && o.userData.src && /hair/i.test(o.userData.src.name || '')) o.visible = false;
    } catch (e) {
      report(e);
    }
  };
  R.hairHide();
}
// the seated driving clips live in gnemote.js: without it the driver played 'idle' (standing in front of the seat, only hair showed)
let emoP = null;
const emoMod = () =>
  emoP ||
  (emoP = import((window.models3dRoot || '/') + 'games/gnemote.js?v=1').catch(e => {
    console.warn('kv3 gnemote', e && e.message);
    return null;
  }));
function disposeRig(R) {
  scene.remove(R.grp);
  try {
    R.person && R.person.dispose();
  } catch (e) {
    report(e);
  }
  R.grp.traverse(o => {
    if (o.isMesh && o !== R.shadow && o.material && !o.isSkinnedMesh) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) m.dispose();
    }
  });
}

/* items on the road */
let ITEM = null;
function itemProtos() {
  if (ITEM) return ITEM;
  ITEM = {};
  const shell = top => {
    const g = new T.Group(),
      S = K.shellS || 1,
      env = kartEnv();
    const tc = C3(top),
      lt = tc.clone().lerp(new T.Color(1, 1, 1), 0.35);
    const sm = new T.MeshPhysicalMaterial({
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
    sm.userData.kfToy = pm.userData.kfToy = 1;
    const d = new T.Mesh(new T.SphereGeometry(0.34, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.82, 1), sm);
    d.position.y = 0.14;
    g.add(d);
    /* hexagon plates on the dome, a thick white rim and a cream belly: reads as a shell, not a red button */
    const hx = new T.CylinderGeometry(0.1, 0.1, 0.05, 6);
    const plates = [[0, Math.PI / 2]];
    for (let k = 0; k < 6; k++) plates.push([(k * Math.PI) / 3, Math.PI * 0.2]);
    for (const [a, el] of plates) {
      const m = new T.Mesh(hx, pm);
      const v = new T.Vector3(Math.cos(el) * Math.cos(a), Math.sin(el) * 0.82, Math.cos(el) * Math.sin(a)).normalize();
      m.position.set(
        Math.cos(el) * Math.cos(a) * 0.33,
        0.14 + Math.sin(el) * 0.82 * 0.33,
        Math.cos(el) * Math.sin(a) * 0.33,
      );
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v);
      if (el > 1.5) m.scale.setScalar(1.15);
      g.add(m);
    }
    const r = new T.Mesh(new T.TorusGeometry(0.34, 0.085, 10, 24), std(C3('#ffffff'), { roughness: 0.3 }));
    r.rotation.x = Math.PI / 2;
    r.position.y = 0.13;
    g.add(r);
    const b = new T.Mesh(new T.CylinderGeometry(0.31, 0.24, 0.13, 20), std(C3('#FFF0C8'), { roughness: 0.5 }));
    b.position.y = 0.06;
    g.add(b);
    g.scale.setScalar(S);
    return g;
  };
  ITEM.shell = () => shell('#2EBE5A');
  ITEM.red = () => shell('#E83A3A');
  ITEM.banana = () => {
    const g = new T.Group();
    const c = new T.TorusGeometry(0.28, 0.085, 8, 16, Math.PI * 0.9);
    const m = new T.Mesh(c, std(C3('#FFD24A'), { roughness: 0.5 }));
    m.rotation.z = Math.PI * 1.05;
    m.position.y = 0.32;
    g.add(m);
    const t = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.1, 6), std(C3('#5A3A1A')));
    t.position.set(-0.28, 0.38, 0);
    g.add(t);
    return g;
  };
  ITEM.mush = () => {
    const g = new T.Group();
    const s = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.24, 12), std(C3('#F5E6C8')));
    s.position.y = 0.12;
    g.add(s);
    const c = new T.Mesh(
      new T.SphereGeometry(0.3, 16, 10, 0, TAU, 0, Math.PI / 2),
      std(C3('#E23B4A'), { roughness: 0.35 }),
    );
    c.position.y = 0.22;
    g.add(c);
    return g;
  };
  ITEM.star = () => {
    const sh = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        R = i % 2 ? 0.14 : 0.32;
      i ? sh.lineTo(Math.cos(a) * R, Math.sin(a) * R) : sh.moveTo(Math.cos(a) * R, Math.sin(a) * R);
    }
    const g = new T.ExtrudeGeometry(sh, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 2,
    });
    const m = new T.Mesh(g, std(C3('#FFD24A'), { emissive: 0xffaa00, emissiveIntensity: 0.5, roughness: 0.2 }));
    const o = new T.Group();
    m.position.y = 0.4;
    o.add(m);
    return o;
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
    g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('size', new T.BufferAttribute(new Float32Array(n), 1));
  const m = new T.ShaderMaterial({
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
  const p = new T.Points(g, m);
  p.frustumCulled = false;
  p.renderOrder = 5;
  scene.add(p);
  PT = { p, g, n, list: [], dust: [] };
  // dust is a normal (not glowing) puff
  const g2 = new T.BufferGeometry();
  g2.setAttribute('position', new T.BufferAttribute(new Float32Array(400 * 3), 3));
  g2.setAttribute('size', new T.BufferAttribute(new Float32Array(400), 1));
  g2.setAttribute('alpha', new T.BufferAttribute(new Float32Array(400), 1));
  const m2 = new T.ShaderMaterial({
    uniforms: { map: { value: glowTex() }, k: { value: 400 }, col: { value: new T.Color(0xe8ecf4) } },
    transparent: true,
    depthWrite: false,
    vertexShader:
      'attribute float size;attribute float alpha;varying float vA;uniform float k;void main(){vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*k/-mv.z,2.,44.);gl_Position=projectionMatrix*mv;}',
    fragmentShader:
      'uniform sampler2D map;uniform vec3 col;varying float vA;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(col,t.a*vA);}',
  });
  const p2 = new T.Points(g2, m2);
  p2.frustumCulled = false;
  p2.renderOrder = 4;
  scene.add(p2);
  PT.p2 = p2;
  PT.g2 = g2;
  PT.m2 = m2;
  return PT;
}
// particles live per view (each racer's view has its own sparks), stored on the race state
function emit(G, p, v, col, size, life, kind) {
  const L = kind === 'dust' ? (G.__kvD = G.__kvD || []) : (G.__kvP = G.__kvP || []);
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
  for (const key of ['__kvP', '__kvD']) {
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
  const P = particles(),
    L = G.__kvP || [],
    pos = P.g.attributes.position.array,
    cl = P.g.attributes.color.array,
    sz = P.g.attributes.size.array;
  let n = 0;
  for (const q of L) {
    if (n >= P.n) break;
    const u = q.t / q.l,
      a = 1 - u;
    pos[n * 3] = q.x;
    pos[n * 3 + 1] = q.y;
    pos[n * 3 + 2] = q.z;
    cl[n * 3] = q.c.r * a;
    cl[n * 3 + 1] = q.c.g * a;
    cl[n * 3 + 2] = q.c.b * a;
    sz[n] = q.s * (1 - u * 0.5);
    n++;
  }
  P.g.setDrawRange(0, n);
  P.g.attributes.position.needsUpdate = P.g.attributes.color.needsUpdate = P.g.attributes.size.needsUpdate = true;
  const D = G.__kvD || [],
    p2 = P.g2.attributes.position.array,
    s2 = P.g2.attributes.size.array,
    a2 = P.g2.attributes.alpha.array;
  let m = 0;
  for (const q of D) {
    if (m >= 400) break;
    const u = q.t / q.l;
    p2[m * 3] = q.x;
    p2[m * 3 + 1] = q.y;
    p2[m * 3 + 2] = q.z;
    s2[m] = q.s * (1 + u * 2.2);
    a2[m] = (1 - u) * (q.c === 1 ? 0.5 : 0.34);
    m++;
  }
  P.g2.setDrawRange(0, m);
  P.g2.attributes.position.needsUpdate = P.g2.attributes.size.needsUpdate = P.g2.attributes.alpha.needsUpdate = true;
}

/* the frame */
const tv3 = (x, y, z) => new T.Vector3(x, y, z);
let A1, A2, A3, vTmp, vTmp2, pv0, pv1;
function setupTmp() {
  A1 = tmpAt();
  A2 = tmpAt();
  A3 = tmpAt();
  vTmp = new T.Vector3();
  vTmp2 = new T.Vector3();
  pv0 = new T.Vector3();
  pv1 = new T.Vector3();
}
const SPK = [
  [0.8, '#4FB8FF', '#D2F0FF'],
  [1.5, '#FFAE3D', '#FFE3A0'],
  [2.4, '#FF5FB8', '#FFD1F0'],
];
const colC = {};
const CC = h => colC[h] || (colC[h] = C3(h));

/*
 * a soft spring under every kart: nose up when it speeds up, nose down when it slows, then it
 * settles; a light engine hum while it stands
 */
function kpit(R, o, now, dt) {
  const v = o.v || 0,
    sp = !!o.spinA;
  if (R.gkV == null || !(dt > 0) || now - R.gkT > 0.5) {
    if (R.gkV == null || now - R.gkT > 0.5) {
      R.gkP = R.gkW = R.gkA = R.gkS = 0;
    }
    R.gkV = v;
    R.gkT = now;
    return R.gkP || 0;
  }
  const h = Math.min(dt, 0.05),
    a = clamp((v - R.gkV) / dt, -60, 60);
  R.gkV = v;
  R.gkT = now;
  R.gkA += (a - R.gkA) * (1 - Math.exp(-h * 14));
  R.gkS += (R.gkA - R.gkS) * (1 - Math.exp(-h * 1.6));
  const w = sp ? 0 : clamp((R.gkA - R.gkS * 0.75) * 0.015, -0.08, 0.08) + (o.boost ? 0.045 : 0);
  for (let i = 0; i < 2; i++) {
    R.gkW += (((w - R.gkP) * 130 - R.gkW * 13) * h) / 2;
    R.gkP += (R.gkW * h) / 2;
  }
  R.gkP = clamp(R.gkP, -0.12, 0.11);
  const q = clamp(1 - v / 5, 0, 1);
  if (q > 0 && !(o.hop > 0)) R.body.position.y += 0.007 * q * Math.sin(now * 46 + (R.ph || 0));
  return R.gkP;
}
function placeRacer(R, X, TR, z, x, o, now, dt, view) {
  const SEG = X.SEG;
  at(TR, SEG, z, x, A1, 0);
  const p = A1.p,
    hop = o.hop || 0,
    sq = o.sq || 0;
  R.grp.visible = true;
  R.grp.position.copy(p);
  R.grp.rotation.set(0, 0, 0);
  // face along the road + a little yaw from steering / drifting; spin-outs turn the whole kart
  const yaw = A1.h + (o.yaw || 0) + (o.spinA || 0);
  R.grp.rotation.y = yaw;
  R.grp.rotation.z = 0;
  R.body.position.y = hop * 0.9 + (R.lift || 0);
  R.body.rotation.set(0, 0, 0);
  R.body.rotation.z = -(o.lean || 0) * 0.07 - A1.b * 0.9; // lean out of the turn + the bank
  if (K.react) {
    R.grp.rotation.order = 'YXZ';
    R.grp.rotation.y = A1.h;
    R.grp.rotation.z = -A1.b * 0.9;
    R.body.rotation.y = yaw - A1.h;
    R.body.rotation.z = -(o.lean || 0) * 0.07;
  } /* bank about the ROAD's axis: drifting sideways does not tip the kart over */
  R.body.rotation.x = -hop * 0.25 - kpit(R, o, now, dt);
  if (K.react && o.trick >= 0 && o.trick < 1) {
    const e = Math.sin(Math.PI * o.trick);
    R.body.rotation.z += Math.sin(o.trick * TAU) * 0.35 * (R.trD || 1);
    R.body.rotation.x -= e * 0.25;
  } else R.trD = Math.random() < 0.5 ? -1 : 1; /* a little trick off big ramps */
  R.body.scale.set(1 + sq * 0.2, 1 - sq * 0.26, 1 + sq * 0.1);
  if (o.shr) R.body.scale.multiplyScalar(0.55);
  try {
    rideFeel(R, o, now);
  } catch (e) {
    report(e);
  }
  R.shadow.scale.setScalar(1 / (1 + hop * 0.8));
  R.shadow.material.opacity = (SUN.castShadow ? 0.7 : 0.9) / (1 + hop * 1.5);
  // wheels roll with speed and the front ones steer
  const roll = K.rollMax ? Math.min((o.v || 0) * dt * 3.2, K.rollMax) : (o.v || 0) * dt * 3.2;
  /* at most ~24 degrees a frame, so the eye sees the wheels turn forward (faster strobes and looks still) */ for (const w of R.wheels) {
    w.rotation.x -= roll;
    if (/F[LR]$/.test(w.name)) w.rotation.y = -(o.steer || 0) * 0.45;
  }
  if (R.hairHide && R.person) R.hairHide();
  if (K.wblur && R.veh) {
    if (!R.blurD) addBlur(R);
    const op = clamp(((o.v || 0) - 9) / 12, 0, 1) * 0.62;
    for (const m of R.blurD) {
      m.visible = op > 0.02;
      m.material.opacity = op;
      m.rotation.x -= (o.v || 0) * dt * 1.3;
    }
  }
  if (K.faces && R.person) faceE(R, K.faceDbg || o.face || '', dt, now);
  if (K.hits) {
    const sp = !!o.spinA;
    if (sp && !R.spinOn) R.hitT = now;
    R.spinOn = sp;
    const k = (now - (R.hitT || -9)) / 0.75;
    if (k >= 0 && k < 1) {
      const e = Math.sin(Math.PI * k);
      R.body.position.y += e * 0.85;
      R.body.rotation.x += -k * TAU * (o.flip === false ? 0 : 1);
    }
    const sk = (now - (R.hitT || -9)) / 1.6;
    if (sk >= 0 && sk < 1) {
      if (!R.stars) {
        R.stars = new T.Group();
        const sh = new T.Shape();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            rr = i % 2 ? 0.05 : 0.12;
          i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        const sg = new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false });
        const sm = new T.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xffaa00, emissiveIntensity: 0.8 });
        for (let i = 0; i < 4; i++) R.stars.add(new T.Mesh(sg, sm));
        R.body.add(R.stars);
      }
      R.stars.visible = true;
      const hy = (R.pyH || 0.6) + 1.15 * K.kart * 1.6;
      R.stars.children.forEach((m, i) => {
        const a = now * 7 + (i * TAU) / 4;
        m.position.set(Math.cos(a) * 0.42, hy + Math.sin(now * 9 + i) * 0.05, Math.sin(a) * 0.42);
        m.rotation.y = -a;
      });
    } else if (R.stars) R.stars.visible = false;
  }
  if (R.person) armsPose(R, Object.assign(o, { thr: now - (R.throwT || -9) }));
  if (R.person) {
    R.person.steer = clamp((o.lean || 0) * 1.2, -1, 1);
    const want = o.mood || '';
    if (want !== R.moodNow) {
      R.moodNow = want;
      try {
        if (want === 'cheer')
          R.person.play('sitcheer', {
            fade: 0.15,
            done: p2 => {
              p2.play('drive_kart', { fade: 0.25 });
              R.moodNow = '';
            },
          });
        else if (want === 'hit')
          R.person.play('hit', {
            fade: 0.08,
            done: p2 => {
              p2.play('drive_kart', { fade: 0.25 });
              R.moodNow = '';
            },
          });
      } catch (e) {
        report(e);
      }
    }
  }
  if (K.clipLegs && R.person) {
    /* drivers sit IN the kart: the body below the cockpit rim is cut away, so legs never poke through the kart */ if (
      !R.clipP
    ) {
      R.clipP = new T.Plane();
      R.person.root.traverse(m => {
        if (!m.isMesh || !m.material) return;
        const cl = q => {
          if (!q || !q.isMaterial) return q;
          const c = q.clone();
          c.onBeforeCompile = q.onBeforeCompile;
          c.customProgramCacheKey = q.customProgramCacheKey;
          c.userData = Object.assign({}, q.userData);
          c.clippingPlanes = [R.clipP];
          c.clipShadows = true;
          return c;
        };
        m.material = Array.isArray(m.material) ? m.material.map(cl) : cl(m.material);
      });
    }
    R.body.updateMatrixWorld(true);
    const cq = R.body.getWorldQuaternion(new T.Quaternion());
    R.clipP.setFromNormalAndCoplanarPoint(
      tv3(0, 1, 0).applyQuaternion(cq),
      R.body.localToWorld(tv3(0, K.vClip && K.vClip[R.vk] != null ? K.vClip[R.vk] : K.clipY, 0)),
    );
  }
  // star: rainbow; ghost: see-through
  if (R.veh)
    try {
      boostFlames(R, !!o.boost && !o.fin, now);
    } catch (e) {
      report(e);
    }
  if (R.mats && R.mats.length) {
    if (o.inv) {
      for (const q of R.mats) {
        q.color.setHSL((now * 1.6) % 1, 0.9, 0.6);
        q.emissive && q.emissive.setHSL((now * 1.6 + 0.5) % 1, 1, 0.35);
      }
      R.col = '';
    } else if (R.emOn) {
      for (const q of R.mats) q.emissive && (R.fin === 'glow' ? q.emissive.set(R.col || 0) : q.emissive.set(0));
      R.col = '';
    }
    R.emOn = !!o.inv;
  }
  if (!!o.gh !== !!R.ghNow) {
    R.ghNow = !!o.gh;
    R.grp.traverse(m => {
      if (m.material && m.isMesh && m !== R.shadow) {
        const ms = Array.isArray(m.material) ? m.material : [m.material];
        for (const q of ms) {
          const want = o.gh ? 0.45 : 1;
          q.transparent = want < 1;
          q.opacity = want;
        }
      }
    });
  }
  return A1;
}

// karts read as shiny toys, drivers + karts get the soft rim, karts/drivers/boxes cast the sun shadow
function toyLook() {
  for (const [, R] of RIG) {
    R.grp.traverse(o => {
      if (!o.isMesh || o === R.shadow) return;
      o.castShadow = true;
      let inP = false,
        f = o;
      while (f && f !== R.grp) {
        if (R.person && f === R.person.root) {
          inP = true;
          break;
        }
        f = f.parent;
      }
      [].concat(o.material).forEach(m => {
        if (!m) return;
        if (!inP && m.isMeshStandardMaterial && !m.userData.kfToy && !m.transparent) {
          m.userData.kfToy = 1;
          const hsl = m.color ? m.color.getHSL({}) : { l: 0.5 };
          if (hsl.l < 0.8) {
            m.roughness = Math.min(m.roughness, 0.38);
            m.envMapIntensity = 0.6;
          }
        }
        if (FIN && !/hair|brow|lash|liner|eye/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || '')))
          FIN.rim(m);
      });
    });
  }
  if (W && W.boxes) W.boxes.castShadow = true;
  if (W && W.coins) W.coins.castShadow = true;
}
/*
 * before the start lights the phone shows a card that asks to turn the phone sideways and holds the
 * race until the phone is sideways (or Ready is tapped, for a phone with rotation lock) AND the 3D
 * world, karts and drivers have loaded (max K.holdMax s), so nothing pops in after the start.
 */
V.busy = function () {
  if (!V.ok || !W) return true;
  for (const R of RIG.values()) if (R.pBusy) return true;
  for (const k in vglb) if (!vglb[k].o && !vglb[k].bad) return true;
  return false;
};
let TC = null;
function turnCard(G) {
  const land = innerWidth > innerHeight,
    busy = V.busy();
  if (!TC) {
    if (!document.getElementById('kvturnCss')) {
      const st = document.createElement('style');
      st.id = 'kvturnCss';
      st.textContent = `#kvturn{position:fixed;inset:0;z-index:2147483000;background:#FFF0F5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:Fredoka,system-ui,sans-serif;color:#2A2D3A;text-align:center;padding:24px;touch-action:none}
#kvturn .ph{width:74px;height:128px;border:7px solid #2A2D3A;border-radius:18px;background:#fff;position:relative;animation:kvtr 2.4s ease-in-out infinite;box-sizing:border-box}
#kvturn .ph:after{content:'';position:absolute;left:50%;bottom:6px;width:18px;height:4px;margin-left:-9px;border-radius:3px;background:#2A2D3A}
#kvturn .ph i{position:absolute;inset:12px 8px 20px;border-radius:6px;background:linear-gradient(#7CC8FF,#5BBE6A)}
@keyframes kvtr{0%,25%{transform:rotate(0)}55%,100%{transform:rotate(-90deg)}}
#kvturn h2{margin:10px 0 0;font-size:28px;font-weight:700;line-height:1.15}
#kvturn p{margin:0;font-size:17px;opacity:.75}
#kvturn .bar{width:min(240px,60vw);height:10px;border-radius:6px;background:#F6CFDD;overflow:hidden}
#kvturn .bar b{display:block;height:100%;width:0;background:#DE4288;border-radius:6px;transition:width .3s}
#kvturn .bar{position:relative}#kvturn .bar:after{content:'';position:absolute;top:0;bottom:0;left:0;width:38%;border-radius:6px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.7),rgba(255,255,255,0));animation:kvsh 1.2s linear infinite;will-change:transform}@keyframes kvsh{from{transform:translateX(-100%)}to{transform:translateX(265%)}}
#kvturn button{font:700 20px Fredoka,system-ui,sans-serif;color:#fff;background:#2A2D3A;border:0;border-radius:999px;padding:14px 44px;margin-top:4px}
#kvturn.land .ph,#kvturn.land h2.t,#kvturn.land p.t,#kvturn.land button{display:none}
#kvturn .tk{position:relative;width:min(400px,82vw);height:96px;border-radius:20px;background:#9FD6FF center 42%/cover no-repeat;box-shadow:0 6px 0 rgba(42,45,58,.12);margin-bottom:12px}
#kvturn .tk b{position:absolute;left:50%;bottom:-15px;transform:translateX(-50%);background:#2A2D3A;color:#fff;border-radius:999px;padding:6px 18px;font-size:17px;font-weight:700;white-space:nowrap;letter-spacing:.02em}
#kvturn .mp{width:92px;height:92px;border-radius:50%;background:#fff;border:5px solid #DE4288;object-fit:cover;box-sizing:border-box;display:none}#kvturn .mp.on{display:block}
#kvturn p.s{font-size:15px;opacity:.7;display:none}#kvturn p.s.on{display:block}
#kvturn.land{gap:10px;padding:14px}#kvturn.land .tk{height:84px}#kvturn.land .mp{width:84px;height:84px}`;
      document.head.appendChild(st);
    }
    const el = document.createElement('div');
    el.id = 'kvturn';
    el.innerHTML =
      (K.card2 ? '<div class="tk"><b></b></div><img class="mp" alt="">' : '') +
      '<div class="ph"><i></i></div><h2 class="t">Turn your phone sideways</h2><p class="t">Hold it like a steering wheel</p><h2 class="l" style="display:none">Getting the karts ready</h2><p class="s">Slow internet: still loading your kart</p><div class="bar"><b></b></div><button type="button">Ready</button>';
    if (K.card2)
      try {
        const cur = window.KartTracks && KartTracks.cur,
          P = cur && window.KartPictureKit && KartPictureKit.panos && KartPictureKit.panos[cur.id];
        const tk = el.querySelector('.tk');
        if (P) {
          tk.style.backgroundImage = 'url("' + P + '")';
          tk.style.backgroundColor =
            { star: '#1B1748', city: '#2B2766', volcano: '#D9532F', beach: '#FFCF94' }[cur.id] || '';
        }
        tk.querySelector('b').textContent = cur && cur.n ? cur.n : 'Kart Dash';
      } catch (e) {
        report(e);
      }
    const stop = e => {
      e.stopPropagation();
    };
    for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'])
      el.addEventListener(ev, stop, { passive: true });
    el.querySelector('button').addEventListener('click', e => {
      e.stopPropagation();
      TC.ack = 1;
      if (TC.G) TC.G.__kvAck = 1;
      el.querySelector('button').textContent = 'Loading…';
    });
    document.body.appendChild(el);
    TC = { el, ack: 0, t0: performance.now(), seen: 0, n0: 0 };
    TC.iv = setInterval(() => {
      if (TC && performance.now() - TC.seen > 3000) closeTurn();
    }, 300);
  }
  TC.seen = performance.now();
  TC.G = G;
  if (G.__kvAck) TC.ack = 1;
  if (K.card2 && !TC.mpT && V.ok && G3) {
    TC.mpT = 1;
    try {
      const CHg = window.GNCH,
        id = Saved.get('gn2-me'),
        ch = CHg && id && CHg.get(id);
      if (ch) {
        const el = TC.el,
          mp = el.querySelector('.mp');
        try {
          mp.style.borderColor = '#DE4288';
        } catch (e) {
          report(e);
        }
        Promise.resolve(G3.portrait(ch, 184))
          .then(u => {
            if (u && mp.isConnected) {
              mp.src = u;
              mp.classList.add('on');
            }
          })
          .catch(() => {});
      }
    } catch (e) {
      report(e);
    }
  }
  TC.el.classList.toggle('land', land);
  TC.el.querySelector('h2.l').style.display = land ? '' : 'none';
  let tot = 0,
    done = 0;
  for (const R of RIG.values()) {
    tot++;
    if (!R.pBusy) done++;
  }
  for (const k in vglb) {
    tot++;
    if (vglb[k].o || vglb[k].bad) done++;
  }
  const pct = !V.ok ? 8 : !W ? 20 : Math.round(25 + 75 * (tot ? done / tot : 0));
  TC.el.querySelector('.bar b').style.width = Math.min(100, pct) + '%';
  const waited = (performance.now() - TC.t0) / 1000;
  let meOk = false;
  try {
    const R = RIG.get(V._meKey);
    meOk = !!(R && R.person);
  } catch (e) {
    report(e);
  }
  let ready = !busy || (waited > (K.holdMax || 14) && meOk) || waited > (K.hold2 || 45);
  TC.el.querySelector('p.s') && TC.el.querySelector('p.s').classList.toggle('on', busy && waited > 8);
  let side = false;
  try {
    side = window.PhoneWheel && (PhoneWheel.grip === 'L' || PhoneWheel.grip === 'R');
  } catch (e) {
    report(e);
  }
  if (ready && K.pc && !busy && scene && cam) {
    /* compile the race with its drivers behind the card, then draw it twice */ if (!V.pcS) {
      V.pcS = 1;
      V.pcN = 0;
      V.pcD = 0;
      const fin = () => {
        V.pcD = 1;
      };
      setTimeout(fin, 8000);
      try {
        const p = ren.compileAsync ? ren.compileAsync(scene, cam) : null;
        if (p && p.then) p.then(fin, fin);
        else fin();
      } catch (_) {
        fin();
      }
    }
    if (!V.pcD || (V.pcN = V.pcN + 1) < 3) ready = false;
  }
  if ((land || side || TC.ack) && ready) {
    closeTurn();
    return false;
  }
  return true;
}
function closeTurn() {
  if (!TC) return;
  clearInterval(TC.iv);
  try {
    TC.el.remove();
  } catch (e) {
    report(e);
  }
  TC = null;
}
V.turnOff = closeTurn;
