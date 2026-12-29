/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/kart-details.js. Do not edit here. */
// Kart Dash in 3D: faces, wheels, paint and flames
let KENV = null;
function kartEnv() {
  if (KENV) return KENV;
  const cv = mkCanvas(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9FCBFF');
    g.addColorStop(0.46, '#F4FAFF');
    g.addColorStop(0.52, '#8EA27A');
    g.addColorStop(1, '#3E4A36');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.95)';
    for (const [x, y, ww, hh] of [
      [60, 40, 90, 26],
      [260, 30, 140, 22],
      [420, 70, 60, 30],
    ])
      c.fillRect(x, y, ww, hh);
    const sg = c.createRadialGradient(330, 60, 2, 330, 60, 40);
    sg.addColorStop(0, 'rgba(255,250,230,1)');
    sg.addColorStop(1, 'rgba(255,250,230,0)');
    c.fillStyle = sg;
    c.fillRect(280, 10, 100, 100);
  });
  const t = new T.CanvasTexture(cv);
  t.mapping = T.EquirectangularReflectionMapping;
  t.colorSpace = T.SRGBColorSpace;
  const pm = new T.PMREMGenerator(ren);
  KENV = pm.fromEquirectangular(t).texture;
  pm.dispose();
  t.dispose();
  return KENV;
}
// driver faces react: grin on boost, gritted in a drift, shocked when hit, happy at the finish
const FACE = { boost: ['grin', 'wide'], drift: ['straight', 'sleepy'], hit: ['oh', 'wide'], win: ['happy', ''] };
function faceE(R, e, dt, now) {
  const P = R.person,
    h = P && P.head;
  if (!h || !h.geometry || !h.morphTargetDictionary) return;
  if (!R.fB) {
    const g = h.geometry,
      A = {};
    for (const k of ['mk_lips', 'mk_line', 'mk_fill', 'mk_teeth']) A[k] = g.attributes[k];
    const eyes = [];
    for (const s2 of ['L', 'R'])
      for (const q of ['jen_eye', 'jen_liner', 'jen_lashes']) {
        const m = P.meshes && P.meshes[q + s2];
        if (m && m.morphTargetInfluences) eyes.push([m, m.morphTargetInfluences.slice()]);
      }
    R.fB = { A, inf: h.morphTargetInfluences.slice(), eyes };
    R.fCur = '';
    R.fT = -9;
  }
  if (!FACE[e]) e = '';
  if (e === R.fCur || (now - R.fT < 0.45 && e === '')) return;
  R.fCur = e;
  R.fT = now;
  const g = h.geometry,
    B = R.fB,
    d = h.morphTargetDictionary,
    inf = h.morphTargetInfluences;
  for (const k in d) if (/^(MOUTH|EYES)_/.test(k)) inf[d[k]] = B.inf[d[k]];
  for (const [m, b] of B.eyes) for (let i = 0; i < b.length; i++) m.morphTargetInfluences[i] = b[i];
  for (const k in B.A) if (B.A[k]) g.setAttribute(k, B.A[k]);
  if (!e) return;
  const [mt, ey] = FACE[e];
  if (d['MOUTH_' + mt] != null) {
    for (const k in d) if (/^MOUTH_/.test(k)) inf[d[k]] = 0;
    inf[d['MOUTH_' + mt]] = 1;
    for (const [dst, src] of [
      ['mk_lips', '_lips_'],
      ['mk_line', '_mline_'],
      ['mk_fill', '_mfill_'],
      ['mk_teeth', '_teeth_'],
    ]) {
      const a = g.attributes[src + mt];
      if (a) g.setAttribute(dst, a);
    }
  }
  if (ey) {
    for (const [m] of B.eyes) {
      const dd = m.morphTargetDictionary;
      if (!dd || dd['EYE_' + ey] == null) continue;
      for (const k in dd) if (/^EYE_/.test(k)) m.morphTargetInfluences[dd[k]] = 0;
      m.morphTargetInfluences[dd['EYE_' + ey]] = 1;
    }
    if (d['EYES_' + ey] != null) {
      for (const k in d) if (/^EYES_/.test(k)) inf[d[k]] = 0;
      inf[d['EYES_' + ey]] = 1;
    }
  }
}
// wheel blur: a soft streaky disc on the outside of each tyre that shows at speed
function blurTex() {
  if (TX.wbl) return TX.wbl;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.translate(64, 64);
  for (let r = 20; r < 62; r += 3) {
    g.strokeStyle = `rgba(${r > 46 ? '30,30,38' : '150,150,160'},${0.35 + Math.random() * 0.4})`;
    g.lineWidth = 2.2;
    const a = Math.random() * TAU;
    g.beginPath();
    g.arc(0, 0, r, a, a + 1.4 + Math.random() * 2.2);
    g.stroke();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return (TX.wbl = t);
}
/* lift the kart (and its driver) so the lowest tyre point sits on the road */
function wheelLift(R) {
  R.body.position.y = 0;
  R.body.rotation.set(0, 0, 0);
  R.body.scale.set(1, 1, 1);
  R.grp.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(R.body.matrixWorld).invert(),
    M = new T.Matrix4(),
    p = new T.Vector3();
  let minY = Infinity;
  const scan = o =>
    o.traverse(m => {
      if (!m.isMesh || !m.geometry || /blur|shadow/i.test(m.name)) return;
      const g = m.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const b = g.boundingBox;
      M.multiplyMatrices(inv, m.matrixWorld);
      for (let i = 0; i < 8; i++) {
        p.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(M);
        if (p.y < minY) minY = p.y;
      }
    });
  if (R.wheels.length) for (const w of R.wheels) scan(w);
  else scan(R.veh);
  R.lift = isFinite(minY) ? Math.min(0.35, Math.max(0, -minY + 0.005)) : 0;
}
function addBlur(R) {
  R.blurD = [];
  if (!R.wheels.length) return;
  R.body.updateMatrixWorld(true);
  const bx = new T.Box3();
  for (const w of R.wheels) {
    if (!w.isMesh && !w.children.length) continue;
    let up = w.parent,
      dup = 0;
    while (up) {
      if (R.wheels.includes(up)) dup = 1;
      up = up.parent;
    }
    if (dup) continue;
    bx.setFromObject(w);
    if (bx.isEmpty()) continue;
    const c = bx.getCenter(tv3()),
      sz = bx.getSize(tv3());
    R.body.worldToLocal(c);
    const sc = R.body.getWorldScale(tv3()).x || 1,
      rad = Math.max(sz.y, sz.z) / 2 / sc,
      wid = sz.x / 2 / sc;
    if (!(rad > 0.02)) continue;
    const m = new T.Mesh(
      new T.CircleGeometry(rad * 1.02, 28).rotateY(Math.PI / 2),
      new T.MeshBasicMaterial({
        map: blurTex(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    const sd = Math.sign(c.x) || 1;
    m.position.set(c.x + sd * (wid + 0.004), c.y, c.z);
    m.renderOrder = 3;
    R.body.add(m);
    R.blurD.push(m);
  }
}
/* every ride is white and takes the colour picked in the shop; the tint part of each model */
const TINT = { kart: 'p15', car: 'p16', truck: 'p16', buggy: 'p16', hotdog: 'p18', moto: 'p14', scooter: 'p14' };
let glitTex = null;
const glitterTex = () => {
  if (glitTex) return glitTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#c9c9c9';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = (150 + Math.random() * 105) | 0;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = '#fff';
    g.fillRect(Math.random() * 256, Math.random() * 256, 2.2, 2.2);
  }
  glitTex = new T.CanvasTexture(c);
  glitTex.wrapS = glitTex.wrapT = T.RepeatWrapping;
  glitTex.repeat.set(3, 3);
  glitTex.colorSpace = T.SRGBColorSpace;
  return glitTex;
};
// the finish picked in the shop: glossy (toy shine, as before), matte, metallic, glitter, glow
function finKart(R, f) {
  for (const q of R.mats) {
    if (!q) continue;
    if (!q.userData.fin0)
      q.userData.fin0 = {
        r: q.roughness,
        m: q.metalness,
        cc: q.clearcoat || 0,
        e: q.envMapIntensity == null ? 1 : q.envMapIntensity,
        map: q.map || null,
      };
    const b = q.userData.fin0;
    q.roughness = b.r;
    q.metalness = b.m;
    if ('clearcoat' in q) q.clearcoat = b.cc;
    q.envMapIntensity = b.e;
    q.map = b.map;
    if (q.emissive) q.emissive.set(0);
    q.emissiveIntensity = 1;
    if (f === 'matte') {
      q.roughness = 0.82;
      q.metalness = 0;
      if ('clearcoat' in q) q.clearcoat = 0;
      q.envMapIntensity = 0.25;
    } else if (f === 'metallic') {
      q.roughness = 0.24;
      q.metalness = 0.85;
      if ('clearcoat' in q) q.clearcoat = 0.6;
      q.envMapIntensity = 1.3;
    } else if (f === 'glitter') {
      q.roughness = 0.3;
      q.metalness = 0.6;
      if ('clearcoat' in q) q.clearcoat = 1;
      q.envMapIntensity = 1.3;
      q.map = glitterTex();
    } else if (f === 'glow') {
      if (q.emissive) q.emissive.copy(q.color);
      q.emissiveIntensity = 0.55;
    }
    q.needsUpdate = true;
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
function detailVeh(R, vk, P) {
  const list = DETS[vk];
  if (!list) return;
  if (!DETC[vk]) {
    P.updateMatrixWorld(true);
    const ms = [];
    P.traverse(m => {
      if (m.isMesh) ms.push(m);
    });
    const rc = new T.Raycaster(),
      box = new T.Box3().setFromObject(P),
      out = [];
    for (const [k, x, y, dz] of list) {
      let hit = null;
      if (dz) {
        rc.set(tv3(x, y, dz * 6), tv3(0, 0, -dz));
        const h = rc.intersectObjects(ms, false)[0];
        if (h) hit = h.point.clone();
      } else if (k === 'roof') {
        rc.set(tv3(0, 6, -0.2), tv3(0, -1, 0));
        const h = rc.intersectObjects(ms, false)[0];
        if (h) hit = h.point.clone();
      } else if (k === 'stack') {
        rc.set(tv3(x * 3, y, 0.55), tv3(-Math.sign(x), 0, 0));
        const h = rc.intersectObjects(ms, false)[0];
        if (h) hit = h.point.clone();
      }
      if (hit) out.push([k, hit, dz, x]);
    }
    DETC[vk] = { out, box };
  }
  const env = kartEnv(),
    D = DETC[vk],
    g = new T.Group();
  g.name = 'kdet';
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
  const paint = R.mats[0] || chrome,
    add = (geo, mat, pos, rot) => {
      const m = new T.Mesh(geo, mat);
      m.position.copy(pos);
      if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
      m.castShadow = true;
      g.add(m);
      return m;
    };
  for (const [k, h, dz, x0] of D.out) {
    const p = h.clone();
    if (k === 'pipe' || k === 'pipeS') {
      const r = k === 'pipeS' ? 0.07 : 0.075,
        L = k === 'pipeS' ? 0.5 : 0.32;
      const c = p.clone();
      c.z += dz * (L / 2 - 0.1);
      if (k === 'pipeS') c.x += 0.06;
      add(new T.CylinderGeometry(r, r * 1.1, L, 16).rotateX(Math.PI / 2), chrome, c);
      const e = p.clone();
      e.z += dz * (L - 0.1) + dz * 0.002;
      if (k === 'pipeS') e.x += 0.06;
      add(new T.CircleGeometry(r * 0.7, 16), dark, e, [0, dz > 0 ? 0 : Math.PI, 0]);
      (g.userData.ex = g.userData.ex || []).push(e.clone());
    } else if (k === 'tail') {
      p.z += dz * 0.03;
      add(new T.BoxGeometry(0.22, 0.1, 0.06, 1, 1, 1), red, p);
    } else if (k === 'head') {
      p.z += dz * 0.04;
      add(new T.CylinderGeometry(0.11, 0.12, 0.08, 20).rotateX(Math.PI / 2), chrome, p);
      add(new T.CircleGeometry(0.09, 20), lamp, p.clone().add(tv3(0, 0, dz * 0.041)), [0, Math.PI, 0]);
    } else if (k === 'headB') {
      p.z += dz * 0.05;
      add(new T.SphereGeometry(0.13, 18, 12, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2), chrome, p);
      add(new T.CircleGeometry(0.1, 20), lamp, p.clone().add(tv3(0, 0, -0.135)), [0, Math.PI, 0]);
    } else if (k === 'wing') {
      p.z += 0.05;
      const y = D.box.max.y * 0.0 + p.y + 0.22;
      for (const sx of [-0.45, 0.45]) add(new T.BoxGeometry(0.06, 0.26, 0.08), dark, tv3(sx, p.y + 0.1, p.z));
      add(new T.BoxGeometry(1.35, 0.06, 0.32), paint, tv3(0, y, p.z + 0.02));
      for (const sx of [-0.69, 0.69]) add(new T.BoxGeometry(0.04, 0.18, 0.36), paint, tv3(sx, y + 0.05, p.z + 0.02));
    } else if (k === 'mirror') {
      const sx = Math.sign(x0);
      add(
        new T.CylinderGeometry(0.015, 0.015, 0.18, 8).rotateZ(sx * 0.9),
        dark,
        p.clone().add(tv3(sx * 0.06, 0.05, 0)),
      );
      add(new T.BoxGeometry(0.16, 0.1, 0.04), paint, p.clone().add(tv3(sx * 0.14, 0.11, 0)));
      add(new T.PlaneGeometry(0.13, 0.07), chrome, p.clone().add(tv3(sx * 0.14, 0.11, 0.022)));
    } else if (k === 'roof') {
      const y = p.y + 0.06;
      add(new T.BoxGeometry(1.15, 0.07, 0.14), dark, tv3(0, y, p.z));
      for (let i = 0; i < 4; i++) {
        const lx = -0.42 + i * 0.28;
        add(new T.CylinderGeometry(0.065, 0.07, 0.09, 14).rotateX(Math.PI / 2), chrome, tv3(lx, y + 0.08, p.z - 0.02));
        add(new T.CircleGeometry(0.052, 14), i % 3 ? lamp : amber, tv3(lx, y + 0.08, p.z - 0.068), [0, Math.PI, 0]);
      }
    } else if (k === 'stack') {
      const sx = Math.sign(x0);
      const base = tv3(p.x + sx * 0.07, p.y - 0.15, p.z);
      add(new T.CylinderGeometry(0.055, 0.055, 0.5, 14), chrome, base.clone().add(tv3(0, 0.2, 0)));
      add(new T.CylinderGeometry(0.07, 0.055, 0.08, 14), chrome, base.clone().add(tv3(0, 0.48, 0)));
    } else if (k === 'flap') {
      p.z += 0.05;
      add(new T.BoxGeometry(0.36, 0.34, 0.03), rubber, p.clone().add(tv3(0, -0.24, 0)));
      add(new T.BoxGeometry(0.2, 0.05, 0.032), chrome, p.clone().add(tv3(0, -0.12, 0.002)));
    } else if (k === 'spare') {
      continue;
    }
  }
  R.veh.add(g);
  R.det = g;
  R.exM = g.userData.ex || null;
}
/* boost flames: short orange flame cones out of each exhaust, not big white balls between the camera and the kart */
let flameTx = null;
const flameTex = () =>
  flameTx ||
  (flameTx = tex(
    mkCanvas(32, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(1, 'rgba(255,250,210,1)');
      g.addColorStop(0.75, 'rgba(255,190,60,1)');
      g.addColorStop(0.4, 'rgba(255,90,30,.85)');
      g.addColorStop(0, 'rgba(255,40,20,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
  ));
function exhaustPts(R) {
  if (R.exP) return R.exP;
  const v = R.veh,
    out = [];
  R.body.updateMatrixWorld(true);
  if (R.exM && R.exM.length)
    for (const e of R.exM) {
      const w = v.localToWorld(e.clone());
      out.push(R.body.worldToLocal(w));
    }
  else
    v.traverse(n => {
      if (/^tip/.test(n.name)) {
        const w = n.getWorldPosition(tv3());
        const l = R.body.worldToLocal(w);
        l.z -= 0.06;
        out.push(l);
      }
    });
  if (!out.length) out.push(tv3(-0.12, 0.37, -0.8), tv3(0.12, 0.37, -0.8));
  return (R.exP = out);
}
function boostFlames(R, on, now) {
  if (!R.flm && !on) return;
  if (!R.flm) {
    R.flm = [];
    const m = new T.MeshBasicMaterial({
      map: flameTex(),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      toneMapped: false,
    });
    for (const p of exhaustPts(R)) {
      const c = new T.Mesh(new T.ConeGeometry(0.075, 0.5, 12, 1, true).translate(0, 0.25, 0).rotateX(-Math.PI / 2), m);
      c.position.copy(p);
      c.renderOrder = 3;
      const inner = new T.Mesh(
        new T.ConeGeometry(0.04, 0.3, 10, 1, true).translate(0, 0.15, 0).rotateX(-Math.PI / 2),
        m,
      );
      c.add(inner);
      R.body.add(c);
      R.flm.push(c);
    }
  }
  for (let i = 0; i < R.flm.length; i++) {
    const c = R.flm[i];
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
function paintKart(R, pn) {
  const m = PMODE[pn];
  if (!m || !R.mats.length) return;
  const A = m === 1 ? paintTex('flame_side') : m === 4 ? paintTex('star_side') : m === 5 ? paintTex('gold_side') : null,
    B = m === 1 ? paintTex('flame_top') : m === 4 ? paintTex('star_top') : null;
  for (const q of R.mats) {
    const prev = q.onBeforeCompile,
      pk = q.customProgramCacheKey;
    if (m === 5) {
      q.color.setRGB(0.8, 0.5, 0.1, T.LinearSRGBColorSpace);
      q.metalness = 1;
      q.roughness = 0.24;
      R.fixCol = 1;
    }
    q.onBeforeCompile = (sh, rr) => {
      if (prev) prev.call(q, sh, rr);
      sh.uniforms.kpA = { value: A };
      sh.uniforms.kpB = { value: B };
      sh.vertexShader =
        'varying vec3 kpP; varying vec3 kpN;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkpP = position; kpN = normal;');
      sh.fragmentShader =
        `varying vec3 kpP; varying vec3 kpN; uniform sampler2D kpA; uniform sampler2D kpB;
float kmr(float v, float a, float b, float c, float d) { return c + (d - c) * clamp((v - a) / (b - a), 0., 1.); }
float kmu(float v, float a, float b, float c, float d) { return c + (d - c) * (v - a) / (b - a); }
vec4 kclip(sampler2D t, vec2 u) { if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec4(0.); return texture2D(t, u); }
` +
        sh.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
{ vec3 N = normalize(kpN); float X = kpP.x, Y = -kpP.z, Z = kpP.y, nx = N.x, nY = -N.z, nZ = N.y, ax = abs(X), anx = abs(nx);
  float side = kmr(anx, .3, .55, 0., 1.), top = kmr(nZ, .35, .6, 0., 1.), rear = kmr(nY, -.35, -.6, 0., 1.);
  float u1 = kmr(Y, -1.02, 1.48, 0., 1.), z1 = kmr(Z, .142, .709, 0., 1.), x1 = kmr(ax, 0., .84, 0., 1.), xr = kmr(X, -.84, .84, 0., 1.);
  vec3 c = diffuseColor.rgb;
  #if ${m} == 1
  vec4 a = kclip(kpA, vec2(u1, z1)), b = kclip(kpB, vec2(u1, x1)); c = mix(c, a.rgb, a.a * side); c = mix(c, b.rgb, b.a * top);
  #elif ${m} == 2
  float axs = ax * kmr(Y, .15, .55, 1., 2.1), ck = kmr(Y, -.62, -.56, 0., 1.) * kmr(Y, .12, .18, 1., 0.);
  float band = kmr(axs, .075, .085, 0., 1.) * kmr(axs, .215, .205, 0., 1.) * (1. - ck);
  float pin = kmr(Z, .36, .375, 0., 1.) * kmr(Z, .43, .415, 0., 1.) * kmr(anx, .75, .9, 0., 1.) * kmr(ax, .72, .76, 0., 1.);
  c = mix(c, vec3(1.), max(band * max(max(top, rear), kmr(nY, .35, .6, 0., 1.)), pin));
  #elif ${m} == 3
  vec3 cp = vec3(X, Y, Z) / .095; float par = mod(floor(cp.x) + floor(cp.y) + floor(cp.z), 2.);
  vec3 cc = par < .5 ? vec3(1.) : vec3(.0242, .0203, .0331);
  float zone = kmr(Y, -.30, -.40, 0., 1.), strip = kmr(Z, .285, .295, 0., 1.) * kmr(Z, .48, .47, 0., 1.) * side;
  c = mix(c, cc, max(zone * max(max(top, rear), side), strip));
  #elif ${m} == 4
  vec4 a = kclip(kpA, vec2(u1, z1)), b = kclip(kpB, vec2(u1, x1)), r2 = kclip(kpA, vec2(xr, z1)); c = mix(c, a.rgb, a.a * side); c = mix(c, b.rgb, b.a * top); c = mix(c, r2.rgb, r2.a * rear);
  #elif ${m} == 5
  float u = kmu(Y, -1.02, 1.48, .103, .935), vz = kmu(Z, .142, .709, .227, .882), vx = kmu(ax, 0., .84, .227, .882);
  vec4 a = kclip(kpA, vec2(u, vz)), b = kclip(kpA, vec2(u, vx)); c = mix(c, vec3(1., .9, .6), max(a.a * side, b.a * top));
  #endif
  diffuseColor.rgb = c; }`,
        );
    };
    q.customProgramCacheKey = () => (pk ? pk.call(q) : '') + '|kpaint' + m;
    q.needsUpdate = true;
  }
}
/*
 * each ride feels a little different (looks only, same speed and handling): bikes lean into turns,
 * the truck and buggy bounce
 */
function rideFeel(R, o, now) {
  const F = LOOK.rideFeel[R.vk];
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
  const paintM = R.mats[0] || chrome;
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
  try {
    R.person && R.person.dispose();
  } catch (error) {
    report(error);
  }
  R.grp.traverse(o => {
    if (o.isMesh && o !== R.shadow && o.material && !o.isSkinnedMesh) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) m.dispose();
    }
  });
}
