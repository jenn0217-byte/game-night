/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/racer.js. Do not edit here. */
// Kart Dash in 3D: a racer in their kart
/* vehicles + drivers */
const VEH = {
  kart: { seat: [0.4, -0.5] },
  car: { seat: [0.45, -0.2] },
  truck: { seat: [0.63, -0.05] },
  moto: { seat: [1.08, -0.15], clip: 'drive_moto' },
  buggy: { seat: [0.51, -0.3] },
  hotdog: { seat: [0.65, -0.42] },
  scooter: { seat: [1.0, -0.2], clip: 'drive_scooter' },
};
const vglb = {};
function vehicleProto(k) {
  if (!vglb[k]) {
    vglb[k] = { o: null };
    G3.Loader.loadAsync((window.models3dRoot || '/') + SCREEN.vehicles + k + '.glb?v=1')
      .then(g => {
        if (LOOK.seatBackHeight)
          try {
            lowSeat(k, g.scene);
          } catch (e) {
            console.warn('kv3 lowseat', e);
          }
        vglb[k].o = g.scene;
      })
      .catch(e => {
        console.warn('kv3 veh', k, e && e.message);
        vglb[k].bad = 1;
      });
  }
  return vglb[k].o;
}

/* the tall dark seat back hid the driver from the chase camera (only hair showed above it). */
function lowSeat(k, sc) {
  if (k === 'moto' || k === 'scooter') return;
  const near = (c, r, g, b) => c && Math.abs(c.r - r) < 0.02 && Math.abs(c.g - g) < 0.02 && Math.abs(c.b - b) < 0.03;
  let back = null,
    rims = [];
  sc.traverse(m => {
    if (!m.isMesh || !m.material || Array.isArray(m.material)) return;
    const c = m.material.color;
    if (!c) return;
    const L = new T.Color().copy(c).convertLinearToSRGB();
    if (near(L, 0.03, 0.03, 0.07) || near(c, 0.03, 0.03, 0.07)) back = back || m;
    if (near(L, 1, 0.11, 0.36) || near(c, 1, 0.11, 0.36)) rims.push(m);
  });
  if (!back) return;
  const g = (back.geometry = back.geometry.clone());
  g.computeBoundingBox();
  const bb = g.boundingBox,
    y0 = bb.min.y,
    h = bb.max.y - y0,
    f = LOOK.seatBackHeight,
    drop = h * (1 - f);
  const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, y0 + (pa.getY(i) - y0) * f);
  pa.needsUpdate = true;
  const na = g.attributes.normal;
  if (na) {
    const v = new T.Vector3();
    for (let i = 0; i < na.count; i++) {
      v.set(na.getX(i), na.getY(i) / f, na.getZ(i)).normalize();
      na.setXYZ(i, v.x, v.y, v.z);
    }
    na.needsUpdate = true;
  }
  g.computeBoundingBox();
  g.computeBoundingSphere();
  for (const r of rims) {
    const rg = r.geometry;
    rg.computeBoundingBox();
    const rb = rg.boundingBox;
    if (rb.min.y < y0 + h * 0.6 || rb.max.z < bb.min.z - 0.05 || rb.min.z > bb.max.z + 0.05) continue;
    const ng = (r.geometry = rg.clone());
    ng.translate(0, -drop, 0);
    ng.computeBoundingBox();
    ng.computeBoundingSphere();
  }
}
const RIG = new Map();
/* Each racer's own 3D head is drawn once into a small picture (own lights, no clipping), cached per rig */
const FACEI = new Map();
let faceRT = null,
  faceSc = null,
  faceCam = null;
V.face = C => {
  try {
    if (!V.ok || SCREEN.waiting()) return null;
    const id = C === 'me' ? V._meKey : (V._pre || '') + 'c' + C.nid + (C.rem ? 'r' + C.hj : '');
    if (!id) return null;
    const R = RIG.get(id);
    if (!R || !R.person || !R.person.bones || !R.person.bones.head) return FACEI.get(id) || null;
    const key = id + '|' + (R.want || '');
    if (FACEI.has(key)) return FACEI.get(key);
    if ((V._faceT || 0) > performance.now() - 120) return null;
    V._faceT = performance.now();
    const S = 96;
    if (!faceRT) {
      faceRT = new T.WebGLRenderTarget(S, S, { samples: 4 });
      faceRT.texture.colorSpace = T.SRGBColorSpace;
      SCREEN.faceTarget(faceRT);
      faceSc = new T.Scene();
      faceSc.add(new T.HemisphereLight(0xffffff, 0xb8a6c8, 2.5));
      const dl = new T.DirectionalLight(0xfff2e0, 1.6);
      dl.position.set(0.6, 1, 1.4);
      faceSc.add(dl, dl.target);
      faceCam = new T.PerspectiveCamera(26, 1, 0.02, 10);
    }
    const root = R.person.root,
      par = root.parent,
      vis = root.visible,
      gv = R.grp.visible;
    root.visible = R.grp.visible = true;
    par.updateMatrixWorld(true);
    const hp = R.person.bones.head.getWorldPosition(new T.Vector3()),
      q = R.body.getWorldQuaternion(new T.Quaternion()),
      fw = new T.Vector3(0, 0, 1).applyQuaternion(q),
      up = new T.Vector3(0, 1, 0).applyQuaternion(q);
    const c0 = hp.clone().addScaledVector(up, LOOK.faceCamUp);
    faceCam.position.copy(c0).addScaledVector(fw, LOOK.faceCamBack);
    faceCam.up.copy(up);
    faceCam.lookAt(c0);
    faceCam.updateMatrixWorld();
    const lc = ren.localClippingEnabled,
      tm = ren.toneMapping,
      bg = scene.background,
      skipped = scene.skipUnready;
    ren.localClippingEnabled = false;
    scene.skipUnready = false;
    const kids = scene.children.slice();
    const hidden = [];
    for (const k of kids)
      if (k !== R.grp && k.visible && !k.isLight) {
        k.visible = false;
        hidden.push(k);
      }
    const others = [];
    R.grp.traverse(o => {
      if (o.isMesh && o.visible && !isUnder(o, root)) {
        o.visible = false;
        others.push(o);
      }
    });
    scene.background = null;
    const cc = new T.Color();
    ren.getClearColor(cc);
    const ca = ren.getClearAlpha();
    ren.setClearColor(0x000000, 0);
    ren.setRenderTarget(faceRT);
    ren.clear();
    ren.render(scene, faceCam);
    ren.setRenderTarget(null);
    ren.setClearColor(cc, ca);
    scene.background = bg;
    for (const k of hidden) k.visible = true;
    for (const o of others) o.visible = true;
    ren.localClippingEnabled = lc;
    ren.toneMapping = tm;
    root.visible = vis;
    scene.skipUnready = skipped;
    R.grp.visible = gv;
    const px = new Uint8Array(S * S * 4);
    ren.readRenderTargetPixels(faceRT, 0, 0, S, S, px);
    // an empty picture is not kept: tried again a little later
    let drawn = 0;
    for (let i = 3; i < px.length; i += 16) if (px[i] > 40) drawn++;
    if (drawn < 200) {
      V._faceT += 700;
      return FACEI.get(id) || null;
    }
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const cx = cv.getContext('2d'),
      im = cx.createImageData(S, S);
    for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
    cx.putImageData(im, 0, 0);
    FACEI.set(key, cv);
    FACEI.set(id, cv);
    return cv;
  } catch (e) {
    console.warn('kv3 face', e);
    return null;
  }
};
function isUnder(o, root) {
  for (let p = o; p; p = p.parent) if (p === root) return true;
  return false;
}
// id -> {grp, veh, vk, person, ch key, col}
V.RIG = RIG;
function racerRig(id, vk, ch, col, chKey, hair, fin, paint) {
  let R = RIG.get(id);
  if (R && (R.vk !== vk || R.chKey !== chKey || (R.paint || '') !== (paint || ''))) {
    disposeRig(R);
    RIG.delete(id);
    R = null;
  }
  if (!R) {
    R = {
      key: id,
      grp: new T.Group(),
      vk,
      chKey,
      paint: paint || '',
      col: '',
      person: null,
      veh: null,
      wheels: [],
      want: ch,
    };
    RIG.set(id, R);
    scene.add(R.grp);
    const sh = new T.Mesh(
      new T.PlaneGeometry(1.7, 2.5),
      new T.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    R.grp.add(sh);
    R.shadow = sh;
    R.body = new T.Group();
    R.grp.add(R.body);
    const lite = new T.Group(),
      sc = LOOK.kartSize;
    const tor = new T.Mesh(
      new T.CapsuleGeometry(0.36 * sc, 0.5 * sc, 4, 8),
      std(C3(col || '#888'), { roughness: 0.6 }),
    );
    tor.position.set(0, 1.05 * sc, -0.3 * sc);
    lite.add(tor);
    const hd = new T.Mesh(new T.SphereGeometry(0.42 * sc, 12, 9), std(C3('#F2C3A0'), { roughness: 0.7 }));
    hd.position.set(0, 1.75 * sc, -0.32 * sc);
    lite.add(hd);
    const hr = new T.Mesh(
      new T.SphereGeometry(0.47 * sc, 12, 9, 0, TAU, 0, Math.PI * 0.62),
      std(C3(hair || '#3A2418'), { roughness: 0.8 }),
    );
    hr.position.copy(hd.position);
    hr.position.y += 0.03;
    hr.rotation.x = -0.35;
    lite.add(hr);

    /*
     * far rivals: a little racer (shoulders, arms on a wheel, smaller head, full hair with a
     * ponytail) instead of a ball-on-a-tube doll
     */
    lite.clear();
    const shirt = std(C3(col || '#888'), { roughness: 0.55 }),
      skin = std(C3('#F2C3A0'), { roughness: 0.7 }),
      hm = std(C3(hair || '#3A2418'), { roughness: 0.75 });
    const t2 = new T.Mesh(new T.CapsuleGeometry(0.3 * sc, 0.34 * sc, 4, 10).scale(1.18, 1, 0.85), shirt);
    t2.position.set(0, 0.98 * sc, -0.32 * sc);
    t2.rotation.x = 0.18;
    lite.add(t2);
    for (const sx of [-1, 1]) {
      const a = new T.Mesh(new T.CapsuleGeometry(0.085 * sc, 0.42 * sc, 3, 8), shirt);
      a.position.set(sx * 0.3 * sc, 1.08 * sc, -0.08 * sc);
      a.rotation.set(1.15, 0, -sx * 0.25);
      lite.add(a);
      const h = new T.Mesh(new T.SphereGeometry(0.08 * sc, 8, 6), skin);
      h.position.set(sx * 0.2 * sc, 1.0 * sc, 0.18 * sc);
      lite.add(h);
    }
    const wh = new T.Mesh(new T.TorusGeometry(0.2 * sc, 0.035 * sc, 6, 16), std(C3('#2B2B35')));
    wh.position.set(0, 1.0 * sc, 0.2 * sc);
    wh.rotation.x = -0.9;
    lite.add(wh);
    const nk = new T.Mesh(new T.CylinderGeometry(0.09 * sc, 0.1 * sc, 0.14 * sc, 8), skin);
    nk.position.set(0, 1.36 * sc, -0.33 * sc);
    lite.add(nk);
    const h2 = new T.Mesh(new T.SphereGeometry(0.32 * sc, 14, 10), skin);
    h2.position.set(0, 1.62 * sc, -0.3 * sc);
    lite.add(h2);
    const hr2 = new T.Mesh(new T.SphereGeometry(0.355 * sc, 14, 10, 0, TAU, 0, Math.PI * 0.7), hm);
    hr2.position.copy(h2.position);
    hr2.position.y += 0.02 * sc;
    hr2.rotation.x = -0.5;
    lite.add(hr2);
    const pt = new T.Mesh(new T.CapsuleGeometry(0.11 * sc, 0.3 * sc, 3, 8), hm);
    pt.position.set(0, 1.45 * sc, -0.66 * sc);
    pt.rotation.x = 0.5;
    lite.add(pt);
    for (const sx of [-1, 1]) {
      const e = new T.Mesh(new T.SphereGeometry(0.04 * sc, 6, 5), std(C3('#1C1B2A')));
      e.position.set(sx * 0.11 * sc, 1.65 * sc, -0.01 * sc);
      lite.add(e);
    }

    R.lite = lite;
    R.body.add(lite);

    const cs = new T.Mesh(
      new T.PlaneGeometry(1.5, 2.1),
      new T.MeshBasicMaterial({
        map: wheelShTex(),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    cs.rotation.x = -Math.PI / 2;
    cs.position.y = 0.025;
    R.grp.add(cs);
  }
  if (!R.veh) {
    const P = vehicleProto(vk);
    if (P) {
      const v = P.clone(true);
      v.userData.kshine = 1;
      v.scale.setScalar(LOOK.kartSize);
      v.rotation.y = Math.PI;
      R.mats = [];
      v.traverse(m => {
        if (!m.isMesh) return;
        m.material = Array.isArray(m.material) ? m.material.map(q => q.clone()) : m.material.clone();
        const ms = Array.isArray(m.material) ? m.material : [m.material];
        for (const q of ms) {
          if (q.name === (TINT[vk] || 'p15')) R.mats.push(q);
        }
        if (/^tyre/.test(m.name) || /^tyre/.test((m.parent && m.parent.name) || '')) R.wheels.push(m);
      });
      v.traverse(n => {
        if (/^tyre/.test(n.name) && !R.wheels.includes(n)) R.wheels.push(n);
      });
      R.body.add(v);
      R.veh = v;
      R.col = '';
      try {
        shineKart(R, vk);
      } catch (e) {
        console.warn('kv3 shine', e);
      }
      try {
        detailVeh(R, vk, P);
      } catch (e) {
        console.warn('kv3 det', e);
      }
      if (vk === 'kart' && paint)
        try {
          paintKart(R, paint);
        } catch (e) {
          console.warn('kv3 paint', e);
        }
      R.fin = '';
      try {
        wheelLift(R);
      } catch (e) {
        console.warn('kv3 lift', e);
      }
    }
  }
  if (R.veh && R.fin !== (fin || 'glossy')) {
    R.fin = fin || 'glossy';
    try {
      finKart(R, R.fin);
    } catch (e) {
      console.warn('kv3 fin', e);
    }
  }
  if (R.veh && R.fixCol) R.col = col;
  if (R.veh && R.col !== col) {
    for (const q of R.mats) {
      q.color.set(col);
      if (R.fin === 'glow' && q.emissive) q.emissive.set(col);
    }
    R.col = col;
  }
  if (!R.person && ch && !R.pBusy && G3) {
    R.pBusy = 1;
    Promise.all([G3.preload(ch), emoMod()])
      .then(SCREEN.myTurn)
      .then(([, em]) => {
        if (!RIG.has(id) || RIG.get(id) !== R) return;
        const P = SCREEN.makeDriver(ch);

        // a driver hidden right now (another screen's racer, or a far stand-in) is not animated; the skipped time catches up when it shows again
        const up0 = P.update;
        P.update = function (dt) {
          if (performance.now() - (R.fullT || 0) > 250) {
            P.timeLeft = Math.min(0.25, (P.timeLeft || 0) + dt);
            return;
          }
          const a = P.timeLeft || 0;
          P.timeLeft = 0;
          return up0.call(P, dt + a);
        };

        if (em && !V.emoOk) {
          try {
            em.install(G3, P);
            V.emoOk = 1;
          } catch (e) {
            console.warn('kv3 emotes', e);
          }
        }
        if (P.shadow) P.shadow.visible = false;
        const cfg = VEH[vk] || VEH.kart;
        P.play(cfg.clip || 'drive_kart', { fade: 0 });
        P.update(0.4);
        R.body.add(P.root);
        R.body.updateMatrixWorld(true);
        P.root.updateMatrixWorld(true);
        const hp = P.bones.hips.getWorldPosition(new T.Vector3());
        R.body.worldToLocal(hp);
        P.root.position
          .set(0, LOOK.kartSize * cfg.seat[0] + 0.06, LOOK.kartSize * cfg.seat[1] * LOOK.seatBack)
          .sub(new T.Vector3(hp.x, hp.y, hp.z))
          .add(P.root.position);
        R.pyH = P.root.position.y;
        R.pzH = P.root.position.z - LOOK.kartSize * cfg.seat[1] * LOOK.seatBack;
        R.pS1 = LOOK.kartSize * cfg.seat[1];
        R.person = P;
      })
      .catch(e => {
        console.warn('kv3 rider', e && e.message);
      })
      .finally(() => {
        R.pBusy = 0;
      });
  }
  return R;
}
const wheelGeo = () => {
  if (TX.wg) return TX.wg;
  const L = [];
  const M = new T.Matrix4();
  L.push([new T.TorusGeometry(0.13, 0.022, 8, 24), new T.Matrix4(), '#2B2B35']);
  for (const a of [0, 2.2, -2.2])
    L.push([new T.BoxGeometry(0.02, 0.12, 0.02).translate(0, 0.06, 0), new T.Matrix4().makeRotationZ(a), '#3A3A48']);
  L.push([new T.CylinderGeometry(0.04, 0.04, 0.03, 12).rotateX(Math.PI / 2), new T.Matrix4(), '#E8E8EE']);
  L.push([new T.CylinderGeometry(0.018, 0.018, 0.22, 8).translate(0, -0.11, 0).rotateX(Math.PI / 2), M, '#2B2B35']);
  return (TX.wg = mergeGeos(L));
};
function armsPose(R, o) {
  if (R.pzH != null) {
    const pr = R.person.root;
    const va = (LOOK.driverShift && LOOK.driverShift[R.vk]) || [0, 0];
    pr.position.z = R.pzH + R.pS1 * LOOK.seatBack + va[1];
    pr.position.y = R.pyH + va[0];
    if (pr.scale.x !== R.pSc0 * LOOK.driverSize) {
      R.pSc0 = R.pSc0 || pr.scale.x;
      pr.scale.setScalar(R.pSc0 * LOOK.driverSize);
    }
  }
  const P = R.person,
    on = !/moto|scoot/.test(R.vk || '') && !R.moodNow;
  const s = clamp((o.lean || 0) * 1.2, -1, 1);
  const ov = Object.assign({}, R.lookOv || {});
  const trick = o.trick >= 0 && o.trick < 1 ? Math.sin(Math.PI * o.trick) : 0;
  const th = o.thr != null && o.thr < 0.5 ? Math.sin((Math.PI * o.thr) / 0.5) : 0;
  if (on && th > 0.05) {
    ov.upper_armR = [
      ['x', -40 - 120 * th],
      ['z', -20],
    ];
    ov.forearmR = [['x', -30 * th]];
    ov.upper_armL = [
      ['x', LOOK.armX],
      ['z', LOOK.armZ],
    ];
    ov.forearmL = [
      ['x', LOOK.forearmX],
      ['y', -LOOK.forearmY],
    ];
    ov.spine = [['y', -18 * th]];
  } else if (on && trick > 0.25) {
    ov.upper_armL = [
      ['x', -150],
      ['z', 25],
    ];
    ov.upper_armR = [
      ['x', -150],
      ['z', -25],
    ];
    ov.forearmL = [['x', -20]];
    ov.forearmR = [['x', -20]];
    ov.spine = [['x', 10]];
  } else if (on) {
    const tw = s * 22,
      aX = LOOK.rideArms && LOOK.rideArms[R.vk] != null ? LOOK.rideArms[R.vk] : LOOK.armX,
      aZ = LOOK.armsOut;
    ov.upper_armL = [
      ['x', aX],
      ['z', aZ],
      ['y', -tw * 0.3],
    ];
    ov.upper_armR = [
      ['x', aX],
      ['z', -aZ],
      ['y', -tw * 0.3],
    ];
    ov.forearmL = [
      ['x', LOOK.forearmX + tw],
      ['y', -LOOK.forearmY],
    ];
    ov.forearmR = [
      ['x', LOOK.forearmX - tw],
      ['y', LOOK.forearmY],
    ];
    ov.spine = [
      ['x', -6 - (R.gkP || 0) * 150],
      ['z', -s * 14],
    ];
    {
      ov.neck = [
        ['z', -s * 8],
        ['y', s * 10],
      ].concat((R.lookOv && R.lookOv.neck) || []);
      ov.head = [
        ['z', -s * 8],
        ['y', s * 24],
      ].concat((R.lookOv && R.lookOv.head) || []);
    }
  }
  /* riders sit astride the Motorcycle / Scooter, hands on the grips, feet on the rests, lean into turns */
  if (/moto|scoot/.test(R.vk || '') && !R.moodNow && !(trick > 0.25)) {
    const B = LOOK.bikePose[R.vk] || LOOK.bikePose.moto,
      ln = s * B.lean;
    ov.thighL = [
      ['x', B.th],
      ['z', B.tz],
    ];
    ov.thighR = [
      ['x', B.th],
      ['z', -B.tz],
    ];
    ov.shinL = [['x', B.sh]];
    ov.shinR = [['x', B.sh]];
    ov.footL = [['x', B.ft]];
    ov.footR = [['x', B.ft]];
    ov.upper_armL = [
      ['x', B.ux],
      ['z', B.uz],
    ];
    ov.upper_armR = [
      ['x', B.ux],
      ['z', -B.uz],
    ];
    ov.forearmL = [
      ['x', B.fx],
      ['y', -B.fy],
    ];
    ov.forearmR = [
      ['x', B.fx],
      ['y', B.fy],
    ];
    ov.spine = [
      ['x', B.sp],
      ['z', -ln],
    ];
    ov.chest = [['x', B.ch]];
    {
      ov.neck = [
        ['x', -B.sp * 0.6],
        ['z', -s * 6],
      ];
      ov.head = [
        ['x', -B.sp * 0.5],
        ['y', s * 20],
      ];
    }
  }
  P.over = Object.keys(ov).length ? ov : null;
  if (!R.wheelM && on) {
    R.wheelM = new T.Mesh(wheelGeo(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
    R.body.add(R.wheelM);
  }
  if (R.wheelM) {
    R.wheelM.visible = !!on && P.root.visible && !(trick > 0.25);
    if (on) {
      const a = P.bones.handL,
        b = P.bones.handR;
      if (a && b) {
        R.body.updateMatrixWorld(true);
        const va = a.getWorldPosition(tv3()),
          vb = b.getWorldPosition(tv3());
        R.body.worldToLocal(va);
        R.body.worldToLocal(vb);
        R.wheelM.position.copy(va).add(vb).multiplyScalar(0.5);
        R.wheelM.scale.setScalar(clamp((va.distanceTo(vb) * 0.5) / 0.13, 0.9, 1.9));
        R.wheelM.rotation.set(LOOK.steeringTilt, 0, 0);
        R.wheelM.rotateZ(-s * 0.9);
      }
    }
  }
}
