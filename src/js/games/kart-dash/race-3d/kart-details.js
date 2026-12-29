/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/kart-details.js. Do not edit here. */
// Kart Dash in 3D: faces, wheels, paint and flames
let KENV = null;
function kartEnv() {
  if (KENV) return KENV;
  const cv = mkCanvas(512, 256, (ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#9FCBFF');
    gradient.addColorStop(0.46, '#F4FAFF');
    gradient.addColorStop(0.52, '#8EA27A');
    gradient.addColorStop(1, '#3E4A36');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    for (const [x, y, ww, hh] of [
      [60, 40, 90, 26],
      [260, 30, 140, 22],
      [420, 70, 60, 30],
    ])
      ctx.fillRect(x, y, ww, hh);
    const sg = ctx.createRadialGradient(330, 60, 2, 330, 60, 40);
    sg.addColorStop(0, 'rgba(255,250,230,1)');
    sg.addColorStop(1, 'rgba(255,250,230,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(280, 10, 100, 100);
  });
  const texture = new T.CanvasTexture(cv);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.colorSpace = T.SRGBColorSpace;
  const generator = new T.PMREMGenerator(ren);
  KENV = generator.fromEquirectangular(texture).texture;
  generator.dispose();
  texture.dispose();
  return KENV;
}
// driver faces react: grin on boost, gritted in a drift, shocked when hit, happy at the finish
const FACE = { boost: ['grin', 'wide'], drift: ['straight', 'sleepy'], hit: ['oh', 'wide'], win: ['happy', ''] };
function faceE(rider, face, dt, now) {
  const person = rider.person,
    head = person && person.head;
  if (!head || !head.geometry || !head.morphTargetDictionary) return;
  if (!rider.fB) {
    const geometry = head.geometry,
      A = {};
    for (const k of ['mk_lips', 'mk_line', 'mk_fill', 'mk_teeth']) A[k] = geometry.attributes[k];
    const eyes = [];
    for (const s2 of ['L', 'R'])
      for (const q of ['jen_eye', 'jen_liner', 'jen_lashes']) {
        const mesh = person.meshes && person.meshes[q + s2];
        if (mesh && mesh.morphTargetInfluences) eyes.push([mesh, mesh.morphTargetInfluences.slice()]);
      }
    rider.fB = { A, inf: head.morphTargetInfluences.slice(), eyes };
    rider.fCur = '';
    rider.fT = -9;
  }
  if (!FACE[face]) face = '';
  if (face === rider.fCur || (now - rider.fT < 0.45 && face === '')) return;
  rider.fCur = face;
  rider.fT = now;
  const geometry = head.geometry,
    faceParts = rider.fB,
    morphs = head.morphTargetDictionary,
    inf = head.morphTargetInfluences;
  for (const k in morphs) if (/^(MOUTH|EYES)_/.test(k)) inf[morphs[k]] = faceParts.inf[morphs[k]];
  for (const [m, b] of faceParts.eyes) for (let i = 0; i < b.length; i++) m.morphTargetInfluences[i] = b[i];
  for (const k in faceParts.A) if (faceParts.A[k]) geometry.setAttribute(k, faceParts.A[k]);
  if (!face) return;
  const [mt, ey] = FACE[face];
  if (morphs['MOUTH_' + mt] != null) {
    for (const k in morphs) if (/^MOUTH_/.test(k)) inf[morphs[k]] = 0;
    inf[morphs['MOUTH_' + mt]] = 1;
    for (const [dst, src] of [
      ['mk_lips', '_lips_'],
      ['mk_line', '_mline_'],
      ['mk_fill', '_mfill_'],
      ['mk_teeth', '_teeth_'],
    ]) {
      const attribute = geometry.attributes[src + mt];
      if (attribute) geometry.setAttribute(dst, attribute);
    }
  }
  if (ey) {
    for (const [m] of faceParts.eyes) {
      const morphs = m.morphTargetDictionary;
      if (!morphs || morphs['EYE_' + ey] == null) continue;
      for (const k in morphs) if (/^EYE_/.test(k)) m.morphTargetInfluences[morphs[k]] = 0;
      m.morphTargetInfluences[morphs['EYE_' + ey]] = 1;
    }
    if (morphs['EYES_' + ey] != null) {
      for (const k in morphs) if (/^EYES_/.test(k)) inf[morphs[k]] = 0;
      inf[morphs['EYES_' + ey]] = 1;
    }
  }
}
// wheel blur: a soft streaky disc on the outside of each tyre that shows at speed
function blurTex() {
  if (TX.wbl) return TX.wbl;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.translate(64, 64);
  for (let r = 20; r < 62; r += 3) {
    ctx.strokeStyle = `rgba(${r > 46 ? '30,30,38' : '150,150,160'},${0.35 + Math.random() * 0.4})`;
    ctx.lineWidth = 2.2;
    const angle = Math.random() * TAU;
    ctx.beginPath();
    ctx.arc(0, 0, r, angle, angle + 1.4 + Math.random() * 2.2);
    ctx.stroke();
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return (TX.wbl = texture);
}
/* lift the kart (and its driver) so the lowest tyre point sits on the road */
function wheelLift(rider) {
  rider.body.position.y = 0;
  rider.body.rotation.set(0, 0, 0);
  rider.body.scale.set(1, 1, 1);
  rider.grp.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(rider.body.matrixWorld).invert(),
    matrix = new T.Matrix4(),
    vector = new T.Vector3();
  let minY = Infinity;
  const scan = o =>
    o.traverse(m => {
      if (!m.isMesh || !m.geometry || /blur|shadow/i.test(m.name)) return;
      const geometry = m.geometry;
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      const bounds = geometry.boundingBox;
      matrix.multiplyMatrices(inv, m.matrixWorld);
      for (let i = 0; i < 8; i++) {
        vector
          .set(
            i & 1 ? bounds.max.x : bounds.min.x,
            i & 2 ? bounds.max.y : bounds.min.y,
            i & 4 ? bounds.max.z : bounds.min.z,
          )
          .applyMatrix4(matrix);
        if (vector.y < minY) minY = vector.y;
      }
    });
  if (rider.wheels.length) for (const wheel of rider.wheels) scan(wheel);
  else scan(rider.veh);
  rider.lift = isFinite(minY) ? Math.min(0.35, Math.max(0, -minY + 0.005)) : 0;
}
function addBlur(rider) {
  rider.blurD = [];
  if (!rider.wheels.length) return;
  rider.body.updateMatrixWorld(true);
  const bx = new T.Box3();
  for (const wheel of rider.wheels) {
    if (!wheel.isMesh && !wheel.children.length) continue;
    let up = wheel.parent,
      dup = 0;
    while (up) {
      if (rider.wheels.includes(up)) dup = 1;
      up = up.parent;
    }
    if (dup) continue;
    bx.setFromObject(wheel);
    if (bx.isEmpty()) continue;
    const center = bx.getCenter(tv3()),
      size = bx.getSize(tv3());
    rider.body.worldToLocal(center);
    const sc = rider.body.getWorldScale(tv3()).x || 1,
      rad = Math.max(size.y, size.z) / 2 / sc,
      wid = size.x / 2 / sc;
    if (!(rad > 0.02)) continue;
    const mesh = new T.Mesh(
      new T.CircleGeometry(rad * 1.02, 28).rotateY(Math.PI / 2),
      new T.MeshBasicMaterial({
        map: blurTex(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    const sd = Math.sign(center.x) || 1;
    mesh.position.set(center.x + sd * (wid + 0.004), center.y, center.z);
    mesh.renderOrder = 3;
    rider.body.add(mesh);
    rider.blurD.push(mesh);
  }
}
/* every ride is white and takes the colour picked in the shop; the tint part of each model */
const TINT = { kart: 'p15', car: 'p16', truck: 'p16', buggy: 'p16', hotdog: 'p18', moto: 'p14', scooter: 'p14' };
let glitTex = null;
const glitterTex = () => {
  if (glitTex) return glitTex;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = (150 + Math.random() * 105) | 0;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2.2, 2.2);
  }
  glitTex = new T.CanvasTexture(canvas);
  glitTex.wrapS = glitTex.wrapT = T.RepeatWrapping;
  glitTex.repeat.set(3, 3);
  glitTex.colorSpace = T.SRGBColorSpace;
  return glitTex;
};
// the finish picked in the shop: glossy (toy shine, as before), matte, metallic, glitter, glow
function finKart(rider, fin) {
  for (const mat of rider.mats) {
    if (!mat) continue;
    if (!mat.userData.fin0)
      mat.userData.fin0 = {
        r: mat.roughness,
        m: mat.metalness,
        cc: mat.clearcoat || 0,
        e: mat.envMapIntensity == null ? 1 : mat.envMapIntensity,
        map: mat.map || null,
      };
    const finishStart = mat.userData.fin0;
    mat.roughness = finishStart.r;
    mat.metalness = finishStart.m;
    if ('clearcoat' in mat) mat.clearcoat = finishStart.cc;
    mat.envMapIntensity = finishStart.e;
    mat.map = finishStart.map;
    if (mat.emissive) mat.emissive.set(0);
    mat.emissiveIntensity = 1;
    if (fin === 'matte') {
      mat.roughness = 0.82;
      mat.metalness = 0;
      if ('clearcoat' in mat) mat.clearcoat = 0;
      mat.envMapIntensity = 0.25;
    } else if (fin === 'metallic') {
      mat.roughness = 0.24;
      mat.metalness = 0.85;
      if ('clearcoat' in mat) mat.clearcoat = 0.6;
      mat.envMapIntensity = 1.3;
    } else if (fin === 'glitter') {
      mat.roughness = 0.3;
      mat.metalness = 0.6;
      if ('clearcoat' in mat) mat.clearcoat = 1;
      mat.envMapIntensity = 1.3;
      mat.map = glitterTex();
    } else if (fin === 'glow') {
      if (mat.emissive) mat.emissive.copy(mat.color);
      mat.emissiveIntensity = 0.55;
    }
    mat.needsUpdate = true;
  }
}
/*
 * every shop ride gets the main kart's kind of detail: chrome exhausts, red tail lights, glowing
 * headlights, plus a few parts of its own (car spoiler + mirrors, truck roof lights + mud flaps,
 * buggy spare tyre, bike mirrors). Placed by casting rays onto the model, so each part sits on the
 * body. Model front = -z.
 */
const DETC = {};
const DETS = {
  car: [
    ['pipe', -0.24, 0.42, 1],
    ['pipe', 0.24, 0.42, 1],
    ['tail', -0.68, 0.62, 1],
    ['tail', 0.68, 0.62, 1],
    ['wing', 0, 0.95, 1],
    ['mirror', -0.86, 0.85, -1],
    ['mirror', 0.86, 0.85, -1],
  ],
  truck: [
    ['stack', -0.62, 1.1, 0],
    ['stack', 0.62, 1.1, 0],
    ['tail', -0.7, 0.95, 1],
    ['tail', 0.7, 0.95, 1],
    ['head', -0.55, 0.95, -1],
    ['head', 0.55, 0.95, -1],
    ['roof', 0, 0, 0],
    ['flap', -0.82, 0.62, 1],
    ['flap', 0.82, 0.62, 1],
  ],
  buggy: [
    ['pipe', -0.26, 0.62, 1],
    ['pipe', 0.26, 0.62, 1],
    ['tail', -0.62, 0.7, 1],
    ['tail', 0.62, 0.7, 1],
    ['head', -0.5, 0.52, -1],
    ['head', 0.5, 0.52, -1],
    ['spare', 0, 0.95, 1],
  ],
  hotdog: [
    ['pipe', -0.24, 0.36, 1],
    ['pipe', 0.24, 0.36, 1],
    ['tail', -0.6, 0.42, 1],
    ['tail', 0.6, 0.42, 1],
    ['head', -0.52, 0.38, -1],
    ['head', 0.52, 0.38, -1],
  ],
  moto: [
    ['pipeS', 0.3, 0.45, 1],
    ['tail', 0, 0.9, 1],
    ['headB', 0, 1.0, -1],
    ['mirror', -0.34, 1.42, -1],
    ['mirror', 0.34, 1.42, -1],
  ],
  scooter: [
    ['pipeS', 0.3, 0.3, 1],
    ['tail', 0, 0.85, 1],
    ['headB', 0, 1.15, -1],
    ['mirror', -0.3, 1.55, -1],
    ['mirror', 0.3, 1.55, -1],
  ],
};
function detailVeh(rider, vehicle, P) {
  const list = DETS[vehicle];
  if (!list) return;
  if (!DETC[vehicle]) {
    P.updateMatrixWorld(true);
    const ms = [];
    P.traverse(m => {
      if (m.isMesh) ms.push(m);
    });
    const raycaster = new T.Raycaster(),
      box = new T.Box3().setFromObject(P),
      out = [];
    for (const [k, x, y, dz] of list) {
      let hit = null;
      if (dz) {
        raycaster.set(tv3(x, y, dz * 6), tv3(0, 0, -dz));
        const intersectObject = raycaster.intersectObjects(ms, false)[0];
        if (intersectObject) hit = intersectObject.point.clone();
      } else if (k === 'roof') {
        raycaster.set(tv3(0, 6, -0.2), tv3(0, -1, 0));
        const intersectObject = raycaster.intersectObjects(ms, false)[0];
        if (intersectObject) hit = intersectObject.point.clone();
      } else if (k === 'stack') {
        raycaster.set(tv3(x * 3, y, 0.55), tv3(-Math.sign(x), 0, 0));
        const intersectObject = raycaster.intersectObjects(ms, false)[0];
        if (intersectObject) hit = intersectObject.point.clone();
      }
      if (hit) out.push([k, hit, dz, x]);
    }
    DETC[vehicle] = { out, box };
  }
  const env = kartEnv(),
    D = DETC[vehicle],
    group = new T.Group();
  group.name = 'kdet';
  const chrome = new T.MeshStandardMaterial({
      color: 0xeef2f8,
      metalness: 1,
      roughness: 0.14,
      envMap: env,
      envMapIntensity: 1.2,
    }),
    dark = new T.MeshStandardMaterial({ color: 0x15151c, roughness: 0.6 }),
    red = new T.MeshStandardMaterial({
      color: 0xff2a3a,
      emissive: 0xff1a2a,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    }),
    lamp = new T.MeshStandardMaterial({
      color: 0xfffbe8,
      emissive: 0xfff1c4,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
    amber = new T.MeshStandardMaterial({
      color: 0xffb02a,
      emissive: 0xff9a10,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    }),
    rubber = new T.MeshStandardMaterial({ color: 0x1c1c22, roughness: 0.85 });
  for (const m of [chrome, dark, red, lamp, amber, rubber]) m.userData.kfToy = 1;
  const paint = rider.mats[0] || chrome,
    add = (geo, mat, pos, rot) => {
      const mesh = new T.Mesh(geo, mat);
      mesh.position.copy(pos);
      if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
      mesh.castShadow = true;
      group.add(mesh);
      return mesh;
    };
  for (const [k, h, dz, x0] of D.out) {
    const handle = h.clone();
    if (k === 'pipe' || k === 'pipeS') {
      const r = k === 'pipeS' ? 0.07 : 0.075,
        L = k === 'pipeS' ? 0.5 : 0.32;
      const c = handle.clone();
      c.z += dz * (L / 2 - 0.1);
      if (k === 'pipeS') c.x += 0.06;
      add(new T.CylinderGeometry(r, r * 1.1, L, 16).rotateX(Math.PI / 2), chrome, c);
      const e = handle.clone();
      e.z += dz * (L - 0.1) + dz * 0.002;
      if (k === 'pipeS') e.x += 0.06;
      add(new T.CircleGeometry(r * 0.7, 16), dark, e, [0, dz > 0 ? 0 : Math.PI, 0]);
      (group.userData.ex = group.userData.ex || []).push(e.clone());
    } else if (k === 'tail') {
      handle.z += dz * 0.03;
      add(new T.BoxGeometry(0.22, 0.1, 0.06, 1, 1, 1), red, handle);
    } else if (k === 'head') {
      handle.z += dz * 0.04;
      add(new T.CylinderGeometry(0.11, 0.12, 0.08, 20).rotateX(Math.PI / 2), chrome, handle);
      add(new T.CircleGeometry(0.09, 20), lamp, handle.clone().add(tv3(0, 0, dz * 0.041)), [0, Math.PI, 0]);
    } else if (k === 'headB') {
      handle.z += dz * 0.05;
      add(new T.SphereGeometry(0.13, 18, 12, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2), chrome, handle);
      add(new T.CircleGeometry(0.1, 20), lamp, handle.clone().add(tv3(0, 0, -0.135)), [0, Math.PI, 0]);
    } else if (k === 'wing') {
      handle.z += 0.05;
      const y = D.box.max.y * 0.0 + handle.y + 0.22;
      for (const sx of [-0.45, 0.45]) add(new T.BoxGeometry(0.06, 0.26, 0.08), dark, tv3(sx, handle.y + 0.1, handle.z));
      add(new T.BoxGeometry(1.35, 0.06, 0.32), paint, tv3(0, y, handle.z + 0.02));
      for (const sx of [-0.69, 0.69])
        add(new T.BoxGeometry(0.04, 0.18, 0.36), paint, tv3(sx, y + 0.05, handle.z + 0.02));
    } else if (k === 'mirror') {
      const sx = Math.sign(x0);
      add(
        new T.CylinderGeometry(0.015, 0.015, 0.18, 8).rotateZ(sx * 0.9),
        dark,
        handle.clone().add(tv3(sx * 0.06, 0.05, 0)),
      );
      add(new T.BoxGeometry(0.16, 0.1, 0.04), paint, handle.clone().add(tv3(sx * 0.14, 0.11, 0)));
      add(new T.PlaneGeometry(0.13, 0.07), chrome, handle.clone().add(tv3(sx * 0.14, 0.11, 0.022)));
    } else if (k === 'roof') {
      const y = handle.y + 0.06;
      add(new T.BoxGeometry(1.15, 0.07, 0.14), dark, tv3(0, y, handle.z));
      for (let i = 0; i < 4; i++) {
        const lx = -0.42 + i * 0.28;
        add(
          new T.CylinderGeometry(0.065, 0.07, 0.09, 14).rotateX(Math.PI / 2),
          chrome,
          tv3(lx, y + 0.08, handle.z - 0.02),
        );
        add(new T.CircleGeometry(0.052, 14), i % 3 ? lamp : amber, tv3(lx, y + 0.08, handle.z - 0.068), [
          0,
          Math.PI,
          0,
        ]);
      }
    } else if (k === 'stack') {
      const sx = Math.sign(x0);
      const base = tv3(handle.x + sx * 0.07, handle.y - 0.15, handle.z);
      add(new T.CylinderGeometry(0.055, 0.055, 0.5, 14), chrome, base.clone().add(tv3(0, 0.2, 0)));
      add(new T.CylinderGeometry(0.07, 0.055, 0.08, 14), chrome, base.clone().add(tv3(0, 0.48, 0)));
    } else if (k === 'flap') {
      handle.z += 0.05;
      add(new T.BoxGeometry(0.36, 0.34, 0.03), rubber, handle.clone().add(tv3(0, -0.24, 0)));
      add(new T.BoxGeometry(0.2, 0.05, 0.032), chrome, handle.clone().add(tv3(0, -0.12, 0.002)));
    } else if (k === 'spare') {
      continue;
    }
  }
  rider.veh.add(group);
  rider.det = group;
  rider.exM = group.userData.ex || null;
}
/* boost flames: short orange flame cones out of each exhaust, not big white balls between the camera and the kart */
let flameTx = null;
const flameTex = () =>
  flameTx ||
  (flameTx = tex(
    mkCanvas(32, 128, (ctx, w, h) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(1, 'rgba(255,250,210,1)');
      gradient.addColorStop(0.75, 'rgba(255,190,60,1)');
      gradient.addColorStop(0.4, 'rgba(255,90,30,.85)');
      gradient.addColorStop(0, 'rgba(255,40,20,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }),
  ));
function exhaustPts(rider) {
  if (rider.exP) return rider.exP;
  const v = rider.veh,
    out = [];
  rider.body.updateMatrixWorld(true);
  if (rider.exM && rider.exM.length)
    for (const e of rider.exM) {
      const w = v.localToWorld(e.clone());
      out.push(rider.body.worldToLocal(w));
    }
  else
    v.traverse(n => {
      if (/^tip/.test(n.name)) {
        const position = n.getWorldPosition(tv3());
        const l = rider.body.worldToLocal(position);
        l.z -= 0.06;
        out.push(l);
      }
    });
  if (!out.length) out.push(tv3(-0.12, 0.37, -0.8), tv3(0.12, 0.37, -0.8));
  return (rider.exP = out);
}
function boostFlames(rider, on, now) {
  if (!rider.flm && !on) return;
  if (!rider.flm) {
    rider.flm = [];
    const material = new T.MeshBasicMaterial({
      map: flameTex(),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      toneMapped: false,
    });
    for (const p of exhaustPts(rider)) {
      const mesh = new T.Mesh(
        new T.ConeGeometry(0.075, 0.5, 12, 1, true).translate(0, 0.25, 0).rotateX(-Math.PI / 2),
        material,
      );
      mesh.position.copy(p);
      mesh.renderOrder = 3;
      const inner = new T.Mesh(
        new T.ConeGeometry(0.04, 0.3, 10, 1, true).translate(0, 0.15, 0).rotateX(-Math.PI / 2),
        material,
      );
      mesh.add(inner);
      rider.body.add(mesh);
      rider.flm.push(mesh);
    }
  }
  for (let i = 0; i < rider.flm.length; i++) {
    const c = rider.flm[i];
    c.visible = on;
    if (on) {
      const f = 0.85 + 0.3 * Math.sin(now * 47 + i * 2.1) + 0.15 * Math.sin(now * 83 + i);
      c.scale.set(1 + 0.15 * Math.sin(now * 61 + i), 1 + 0.15 * Math.sin(now * 61 + i), f);
    }
  }
}
/*
 * shop kart paints in the 3D race (Flames, Racing Stripes, Checkers, Stars, Gold): the same
 * projections the shop pictures were rendered with in Blender (body object coords: X width, Y = -z
 * length, Z = y height), done in the paint material's shader
 */
const PTX = {};
const paintTex = n =>
  PTX[n] ||
  (PTX[n] = (() => {
    const t = new T.TextureLoader().load((window.models3dRoot || '/') + 'veh/paint/' + n + '.png?v=1');
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  })());
const PMODE = { flame: 1, stripe: 2, check: 3, star: 4, gold: 5 };
function paintKart(rider, paint) {
  const paintMode = PMODE[paint];
  if (!paintMode || !rider.mats.length) return;
  const A =
      paintMode === 1
        ? paintTex('flame_side')
        : paintMode === 4
          ? paintTex('star_side')
          : paintMode === 5
            ? paintTex('gold_side')
            : null,
    B = paintMode === 1 ? paintTex('flame_top') : paintMode === 4 ? paintTex('star_top') : null;
  for (const mat of rider.mats) {
    const prev = mat.onBeforeCompile,
      cacheKey = mat.customProgramCacheKey;
    if (paintMode === 5) {
      mat.color.setRGB(0.8, 0.5, 0.1, T.LinearSRGBColorSpace);
      mat.metalness = 1;
      mat.roughness = 0.24;
      rider.fixCol = 1;
    }
    mat.onBeforeCompile = (shader, rr) => {
      if (prev) prev.call(mat, shader, rr);
      shader.uniforms.kpA = { value: A };
      shader.uniforms.kpB = { value: B };
      shader.vertexShader =
        'varying vec3 kpP; varying vec3 kpN;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nkpP = position; kpN = normal;',
        );
      shader.fragmentShader =
        `varying vec3 kpP; varying vec3 kpN; uniform sampler2D kpA; uniform sampler2D kpB;
float kmr(float v, float a, float b, float c, float d) { return c + (d - c) * clamp((v - a) / (b - a), 0., 1.); }
float kmu(float v, float a, float b, float c, float d) { return c + (d - c) * (v - a) / (b - a); }
vec4 kclip(sampler2D t, vec2 u) { if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec4(0.); return texture2D(t, u); }
` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
{ vec3 N = normalize(kpN); float X = kpP.x, Y = -kpP.z, Z = kpP.y, nx = N.x, nY = -N.z, nZ = N.y, ax = abs(X), anx = abs(nx);
  float side = kmr(anx, .3, .55, 0., 1.), top = kmr(nZ, .35, .6, 0., 1.), rear = kmr(nY, -.35, -.6, 0., 1.);
  float u1 = kmr(Y, -1.02, 1.48, 0., 1.), z1 = kmr(Z, .142, .709, 0., 1.), x1 = kmr(ax, 0., .84, 0., 1.), xr = kmr(X, -.84, .84, 0., 1.);
  vec3 c = diffuseColor.rgb;
  #if ${paintMode} == 1
  vec4 a = kclip(kpA, vec2(u1, z1)), b = kclip(kpB, vec2(u1, x1)); c = mix(c, a.rgb, a.a * side); c = mix(c, b.rgb, b.a * top);
  #elif ${paintMode} == 2
  float axs = ax * kmr(Y, .15, .55, 1., 2.1), ck = kmr(Y, -.62, -.56, 0., 1.) * kmr(Y, .12, .18, 1., 0.);
  float band = kmr(axs, .075, .085, 0., 1.) * kmr(axs, .215, .205, 0., 1.) * (1. - ck);
  float pin = kmr(Z, .36, .375, 0., 1.) * kmr(Z, .43, .415, 0., 1.) * kmr(anx, .75, .9, 0., 1.) * kmr(ax, .72, .76, 0., 1.);
  c = mix(c, vec3(1.), max(band * max(max(top, rear), kmr(nY, .35, .6, 0., 1.)), pin));
  #elif ${paintMode} == 3
  vec3 cp = vec3(X, Y, Z) / .095; float par = mod(floor(cp.x) + floor(cp.y) + floor(cp.z), 2.);
  vec3 cc = par < .5 ? vec3(1.) : vec3(.0242, .0203, .0331);
  float zone = kmr(Y, -.30, -.40, 0., 1.), strip = kmr(Z, .285, .295, 0., 1.) * kmr(Z, .48, .47, 0., 1.) * side;
  c = mix(c, cc, max(zone * max(max(top, rear), side), strip));
  #elif ${paintMode} == 4
  vec4 a = kclip(kpA, vec2(u1, z1)), b = kclip(kpB, vec2(u1, x1)), r2 = kclip(kpA, vec2(xr, z1)); c = mix(c, a.rgb, a.a * side); c = mix(c, b.rgb, b.a * top); c = mix(c, r2.rgb, r2.a * rear);
  #elif ${paintMode} == 5
  float u = kmu(Y, -1.02, 1.48, .103, .935), vz = kmu(Z, .142, .709, .227, .882), vx = kmu(ax, 0., .84, .227, .882);
  vec4 a = kclip(kpA, vec2(u, vz)), b = kclip(kpA, vec2(u, vx)); c = mix(c, vec3(1., .9, .6), max(a.a * side, b.a * top));
  #endif
  diffuseColor.rgb = c; }`,
        );
    };
    mat.customProgramCacheKey = () => (cacheKey ? cacheKey.call(mat) : '') + '|kpaint' + paintMode;
    mat.needsUpdate = true;
  }
}
/*
 * each ride feels a little different (looks only, same speed and handling): bikes lean into turns,
 * the truck and buggy bounce
 */
function rideFeel(rider, options, now) {
  const F = LOOK.rideFeel[rider.vk];
  if (!F) return;
  rider.ph = rider.ph || Math.random() * 9;
  rider.body.rotation.z += (options.lean || 0) * F.lean;
  const b = Math.sin(now * F.f + rider.ph);
  rider.body.position.y += F.bob * (b * 0.5 + 0.5);
  rider.body.rotation.x += F.pit * Math.sin(now * F.f * 0.63 + rider.ph);
}
function shineKart(rider, vehicle) {
  const env = kartEnv(),
    swap = new Map();
  rider.veh.traverse(m => {
    if (!m.isMesh) return;
    const ms = [].concat(m.material).map(material => {
      if (!material || !material.isMeshStandardMaterial) return material;
      if (swap.has(material)) return swap.get(material);
      let n = material;
      const hsl = material.color.getHSL({});
      const paint = rider.mats.includes(material);
      if (paint) {
        n = new T.MeshPhysicalMaterial({
          color: material.color.clone(),
          map: material.map,
          roughness: 0.26,
          metalness: 0.12,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          envMap: env,
          envMapIntensity: 1.0,
        });
        rider.mats[rider.mats.indexOf(material)] = n;
      } else if (hsl.s < 0.2 && hsl.l > 0.32) {
        material.metalness = 0.92;
        material.roughness = 0.16;
        material.envMap = env;
        material.envMapIntensity = 1.1;
        material.color.multiplyScalar(1.15);
      } else {
        material.envMap = env;
        material.envMapIntensity = hsl.l < 0.08 ? 0.25 : 0.55;
        material.roughness = Math.min(material.roughness, hsl.l < 0.08 ? 0.55 : 0.35);
      }
      n.userData.kfToy = 1;
      swap.set(material, n);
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
  const paintM = rider.mats[0] || chrome;
  // hubcaps: both faces of every tyre mesh (they roll with it)
  rider.veh.traverse(n => {
    if (!/^tyre/.test(n.name) || !n.isMesh || !n.geometry) return;
    const geometry = n.geometry;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const sz = new T.Vector3();
    geometry.boundingBox.getSize(sz);
    const ctr = new T.Vector3();
    geometry.boundingBox.getCenter(ctr);
    const ax = sz.x <= sz.y && sz.x <= sz.z ? 'x' : sz.y <= sz.z ? 'y' : 'z',
      rad = Math.min(...['x', 'y', 'z'].filter(k => k !== ax).map(k => sz[k])) / 2,
      half = sz[ax] / 2;
    for (const side of [-1, 1]) {
      for (const [rr, th, mat, off] of [
        [rad * 0.56, 0.03 * rad, chrome, 0.01],
        [rad * 0.22, 0.05 * rad, paintM, 0.03 * rad],
      ]) {
        const mesh = new T.Mesh(new T.CylinderGeometry(rr, rr, th, 20), mat);
        if (ax === 'x') mesh.rotation.z = Math.PI / 2;
        else if (ax === 'z') mesh.rotation.x = Math.PI / 2;
        mesh.position.copy(ctr);
        mesh.position[ax] += side * (half + off);
        n.add(mesh);
      }
    }
  });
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
  if (R.kjG) for (const g of R.kjG) g.dispose();
  attempt(() => R.person?.dispose());
  R.grp.traverse(options => {
    if (options.isMesh && options !== R.shadow && options.material && !options.isSkinnedMesh) {
      const ms = Array.isArray(options.material) ? options.material : [options.material];
      for (const m of ms) m.dispose();
    }
  });
}
