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
function vehicleProto(vehicle) {
  if (!vglb[vehicle]) {
    vglb[vehicle] = { o: null };
    G3.Loader.loadAsync((window.models3dRoot || '/') + SCREEN.vehicles + vehicle + '.glb?v=1')
      .then(g => {
        if (LOOK.seatBackHeight)
          try {
            lowSeat(vehicle, g.scene);
          } catch (error) {
            console.warn('kv3 lowseat', error);
          }
        vglb[vehicle].o = g.scene;
      })
      .catch(e => {
        console.warn('kv3 veh', vehicle, e && e.message);
        vglb[vehicle].bad = 1;
      });
  }
  return vglb[vehicle].o;
}

/* the tall dark seat back hid the driver from the chase camera (only hair showed above it). */
function lowSeat(k, scene) {
  if (k === 'moto' || k === 'scooter') return;
  const near = (c, r, g, b) => c && Math.abs(c.r - r) < 0.02 && Math.abs(c.g - g) < 0.02 && Math.abs(c.b - b) < 0.03;
  let back = null,
    rims = [];
  scene.traverse(m => {
    if (!m.isMesh || !m.material || Array.isArray(m.material)) return;
    const color = m.material.color;
    if (!color) return;
    const L = new T.Color().copy(color).convertLinearToSRGB();
    if (near(L, 0.03, 0.03, 0.07) || near(color, 0.03, 0.03, 0.07)) back = back || m;
    if (near(L, 1, 0.11, 0.36) || near(color, 1, 0.11, 0.36)) rims.push(m);
  });
  if (!back) return;
  const geometry = (back.geometry = back.geometry.clone());
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox,
    y0 = bounds.min.y,
    h = bounds.max.y - y0,
    seatBackHeight = LOOK.seatBackHeight,
    drop = h * (1 - seatBackHeight);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) position.setY(i, y0 + (position.getY(i) - y0) * seatBackHeight);
  position.needsUpdate = true;
  const normal = geometry.attributes.normal;
  if (normal) {
    const vector = new T.Vector3();
    for (let i = 0; i < normal.count; i++) {
      vector.set(normal.getX(i), normal.getY(i) / seatBackHeight, normal.getZ(i)).normalize();
      normal.setXYZ(i, vector.x, vector.y, vector.z);
    }
    normal.needsUpdate = true;
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  for (const rim of rims) {
    const geometry = rim.geometry;
    geometry.computeBoundingBox();
    const rb = geometry.boundingBox;
    if (rb.min.y < y0 + h * 0.6 || rb.max.z < bounds.min.z - 0.05 || rb.min.z > bounds.max.z + 0.05) continue;
    const ng = (rim.geometry = geometry.clone());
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
    const rider = RIG.get(id);
    if (!rider || !rider.person || !rider.person.bones || !rider.person.bones.head) return FACEI.get(id) || null;
    const key = id + '|' + (rider.want || '');
    if (FACEI.has(key)) return FACEI.get(key);
    if ((V._faceT || 0) > performance.now() - 120) return null;
    V._faceT = performance.now();
    const size = 96;
    if (!faceRT) {
      faceRT = new T.WebGLRenderTarget(size, size, { samples: 4 });
      faceRT.texture.colorSpace = T.SRGBColorSpace;
      SCREEN.faceTarget(faceRT);
      faceSc = new T.Scene();
      faceSc.add(new T.HemisphereLight(0xffffff, 0xb8a6c8, 2.5));
      const light = new T.DirectionalLight(0xfff2e0, 1.6);
      light.position.set(0.6, 1, 1.4);
      faceSc.add(light, light.target);
      faceCam = new T.PerspectiveCamera(26, 1, 0.02, 10);
    }
    const root = rider.person.root,
      par = root.parent,
      vis = root.visible,
      visible = rider.grp.visible;
    root.visible = rider.grp.visible = true;
    par.updateMatrixWorld(true);
    const position = rider.person.bones.head.getWorldPosition(new T.Vector3()),
      q = rider.body.getWorldQuaternion(new T.Quaternion()),
      fw = new T.Vector3(0, 0, 1).applyQuaternion(q),
      up = new T.Vector3(0, 1, 0).applyQuaternion(q);
    const scaledVector = position.clone().addScaledVector(up, LOOK.faceCamUp);
    faceCam.position.copy(scaledVector).addScaledVector(fw, LOOK.faceCamBack);
    faceCam.up.copy(up);
    faceCam.lookAt(scaledVector);
    faceCam.updateMatrixWorld();
    const localClippingEnabled = ren.localClippingEnabled,
      toneMapping = ren.toneMapping,
      background = scene.background,
      skipped = scene.skipUnready;
    ren.localClippingEnabled = false;
    scene.skipUnready = false;
    const kids = scene.children.slice();
    const hidden = [];
    for (const kid of kids)
      if (kid !== rider.grp && kid.visible && !kid.isLight) {
        kid.visible = false;
        hidden.push(kid);
      }
    const others = [];
    rider.grp.traverse(options => {
      if (options.isMesh && options.visible && !isUnder(options, root)) {
        options.visible = false;
        others.push(options);
      }
    });
    scene.background = null;
    const color = new T.Color();
    ren.getClearColor(color);
    const clearAlpha = ren.getClearAlpha();
    ren.setClearColor(0x000000, 0);
    ren.setRenderTarget(faceRT);
    ren.clear();
    ren.render(scene, faceCam);
    ren.setRenderTarget(null);
    ren.setClearColor(color, clearAlpha);
    scene.background = background;
    for (const k of hidden) k.visible = true;
    for (const other of others) other.visible = true;
    ren.localClippingEnabled = localClippingEnabled;
    ren.toneMapping = toneMapping;
    root.visible = vis;
    scene.skipUnready = skipped;
    rider.grp.visible = visible;
    const px = new Uint8Array(size * size * 4);
    ren.readRenderTargetPixels(faceRT, 0, 0, size, size, px);
    // an empty picture is not kept: tried again a little later
    let drawn = 0;
    for (let i = 3; i < px.length; i += 16) if (px[i] > 40) drawn++;
    if (drawn < 200) {
      V._faceT += 700;
      return FACEI.get(id) || null;
    }
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d'),
      imageData = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++)
      imageData.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
    ctx.putImageData(imageData, 0, 0);
    FACEI.set(key, canvas);
    FACEI.set(id, canvas);
    return canvas;
  } catch (error) {
    console.warn('kv3 face', error);
    return null;
  }
};
function isUnder(options, root) {
  for (let p = options; p; p = p.parent) if (p === root) return true;
  return false;
}
// id -> {grp, veh, vk, person, ch key, col}
V.RIG = RIG;
function racerRig(id, vehicle, ch, col, chKey, hair, fin, paint) {
  let rider = RIG.get(id);
  if (rider && (rider.vk !== vehicle || rider.chKey !== chKey || (rider.paint || '') !== (paint || ''))) {
    disposeRig(rider);
    RIG.delete(id);
    rider = null;
  }
  if (!rider) {
    rider = {
      key: id,
      grp: new T.Group(),
      vk: vehicle,
      chKey,
      paint: paint || '',
      col: '',
      person: null,
      veh: null,
      wheels: [],
      want: ch,
    };
    RIG.set(id, rider);
    scene.add(rider.grp);
    const mesh = new T.Mesh(
      new T.PlaneGeometry(1.7, 2.5),
      new T.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.02;
    rider.grp.add(mesh);
    rider.shadow = mesh;
    rider.body = new T.Group();
    rider.grp.add(rider.body);
    const lite = new T.Group(),
      kartSize = LOOK.kartSize;
    const tor = new T.Mesh(
      new T.CapsuleGeometry(0.36 * kartSize, 0.5 * kartSize, 4, 8),
      std(C3(col || '#888'), { roughness: 0.6 }),
    );
    tor.position.set(0, 1.05 * kartSize, -0.3 * kartSize);
    lite.add(tor);
    const hd = new T.Mesh(new T.SphereGeometry(0.42 * kartSize, 12, 9), std(C3('#F2C3A0'), { roughness: 0.7 }));
    hd.position.set(0, 1.75 * kartSize, -0.32 * kartSize);
    lite.add(hd);
    const hr = new T.Mesh(
      new T.SphereGeometry(0.47 * kartSize, 12, 9, 0, TAU, 0, Math.PI * 0.62),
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
    const t2 = new T.Mesh(new T.CapsuleGeometry(0.3 * kartSize, 0.34 * kartSize, 4, 10).scale(1.18, 1, 0.85), shirt);
    t2.position.set(0, 0.98 * kartSize, -0.32 * kartSize);
    t2.rotation.x = 0.18;
    lite.add(t2);
    for (const sx of [-1, 1]) {
      const mesh = new T.Mesh(new T.CapsuleGeometry(0.085 * kartSize, 0.42 * kartSize, 3, 8), shirt);
      mesh.position.set(sx * 0.3 * kartSize, 1.08 * kartSize, -0.08 * kartSize);
      mesh.rotation.set(1.15, 0, -sx * 0.25);
      lite.add(mesh);
      const h = new T.Mesh(new T.SphereGeometry(0.08 * kartSize, 8, 6), skin);
      h.position.set(sx * 0.2 * kartSize, 1.0 * kartSize, 0.18 * kartSize);
      lite.add(h);
    }
    const wh = new T.Mesh(new T.TorusGeometry(0.2 * kartSize, 0.035 * kartSize, 6, 16), std(C3('#2B2B35')));
    wh.position.set(0, 1.0 * kartSize, 0.2 * kartSize);
    wh.rotation.x = -0.9;
    lite.add(wh);
    const nk = new T.Mesh(new T.CylinderGeometry(0.09 * kartSize, 0.1 * kartSize, 0.14 * kartSize, 8), skin);
    nk.position.set(0, 1.36 * kartSize, -0.33 * kartSize);
    lite.add(nk);
    const h2 = new T.Mesh(new T.SphereGeometry(0.32 * kartSize, 14, 10), skin);
    h2.position.set(0, 1.62 * kartSize, -0.3 * kartSize);
    lite.add(h2);
    const hr2 = new T.Mesh(new T.SphereGeometry(0.355 * kartSize, 14, 10, 0, TAU, 0, Math.PI * 0.7), hm);
    hr2.position.copy(h2.position);
    hr2.position.y += 0.02 * kartSize;
    hr2.rotation.x = -0.5;
    lite.add(hr2);
    const pt = new T.Mesh(new T.CapsuleGeometry(0.11 * kartSize, 0.3 * kartSize, 3, 8), hm);
    pt.position.set(0, 1.45 * kartSize, -0.66 * kartSize);
    pt.rotation.x = 0.5;
    lite.add(pt);
    for (const sx of [-1, 1]) {
      const mesh = new T.Mesh(new T.SphereGeometry(0.04 * kartSize, 6, 5), std(C3('#1C1B2A')));
      mesh.position.set(sx * 0.11 * kartSize, 1.65 * kartSize, -0.01 * kartSize);
      lite.add(mesh);
    }

    rider.lite = lite;
    rider.body.add(lite);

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
    rider.grp.add(cs);
  }
  if (!rider.veh) {
    const P = vehicleProto(vehicle);
    if (P) {
      const vehicleModel = P.clone(true);
      vehicleModel.userData.kshine = 1;
      vehicleModel.scale.setScalar(LOOK.kartSize);
      vehicleModel.rotation.y = Math.PI;
      rider.mats = [];
      vehicleModel.traverse(m => {
        if (!m.isMesh) return;
        m.material = Array.isArray(m.material) ? m.material.map(q => q.clone()) : m.material.clone();
        const ms = Array.isArray(m.material) ? m.material : [m.material];
        for (const q of ms) {
          if (q.name === (TINT[vehicle] || 'p15')) rider.mats.push(q);
        }
        if (/^tyre/.test(m.name) || /^tyre/.test((m.parent && m.parent.name) || '')) rider.wheels.push(m);
      });
      vehicleModel.traverse(n => {
        if (/^tyre/.test(n.name) && !rider.wheels.includes(n)) rider.wheels.push(n);
      });
      rider.body.add(vehicleModel);
      rider.veh = vehicleModel;
      rider.col = '';
      try {
        shineKart(rider, vehicle);
      } catch (error) {
        console.warn('kv3 shine', error);
      }
      try {
        detailVeh(rider, vehicle, P);
      } catch (error) {
        console.warn('kv3 det', error);
      }
      if (vehicle === 'kart' && paint)
        try {
          paintKart(rider, paint);
        } catch (error) {
          console.warn('kv3 paint', error);
        }
      rider.fin = '';
      try {
        wheelLift(rider);
      } catch (error) {
        console.warn('kv3 lift', error);
      }
    }
  }
  if (rider.veh && rider.fin !== (fin || 'glossy')) {
    rider.fin = fin || 'glossy';
    try {
      finKart(rider, rider.fin);
    } catch (error) {
      console.warn('kv3 fin', error);
    }
  }
  if (rider.veh && rider.fixCol) rider.col = col;
  if (rider.veh && rider.col !== col) {
    for (const mat of rider.mats) {
      mat.color.set(col);
      if (rider.fin === 'glow' && mat.emissive) mat.emissive.set(col);
    }
    rider.col = col;
  }
  if (!rider.person && ch && !rider.pBusy && G3) {
    rider.pBusy = 1;
    Promise.all([G3.preload(ch), emoMod()])
      .then(SCREEN.myTurn)
      .then(([, em]) => {
        if (!RIG.has(id) || RIG.get(id) !== rider) return;
        const driver = SCREEN.makeDriver(ch);

        // a driver hidden right now (another screen's racer, or a far stand-in) is not animated; the skipped time catches up when it shows again
        const up0 = driver.update;
        driver.update = function (dt) {
          if (performance.now() - (rider.fullT || 0) > 250) {
            driver.timeLeft = Math.min(0.25, (driver.timeLeft || 0) + dt);
            return;
          }
          const timeLeft = driver.timeLeft || 0;
          driver.timeLeft = 0;
          return up0.call(driver, dt + timeLeft);
        };

        if (em && !V.emoOk) {
          try {
            em.install(G3, driver);
            V.emoOk = 1;
          } catch (error) {
            console.warn('kv3 emotes', error);
          }
        }
        if (driver.shadow) driver.shadow.visible = false;
        const cfg = VEH[vehicle] || VEH.kart;
        driver.play(cfg.clip || 'drive_kart', { fade: 0 });
        driver.update(0.4);
        rider.body.add(driver.root);
        rider.body.updateMatrixWorld(true);
        driver.root.updateMatrixWorld(true);
        const position = driver.bones.hips.getWorldPosition(new T.Vector3());
        rider.body.worldToLocal(position);
        driver.root.position
          .set(0, LOOK.kartSize * cfg.seat[0] + 0.06, LOOK.kartSize * cfg.seat[1] * LOOK.seatBack)
          .sub(new T.Vector3(position.x, position.y, position.z))
          .add(driver.root.position);
        rider.pyH = driver.root.position.y;
        rider.pzH = driver.root.position.z - LOOK.kartSize * cfg.seat[1] * LOOK.seatBack;
        rider.pS1 = LOOK.kartSize * cfg.seat[1];
        rider.person = driver;
      })
      .catch(e => {
        console.warn('kv3 rider', e && e.message);
      })
      .finally(() => {
        rider.pBusy = 0;
      });
  }
  return rider;
}
const wheelGeo = () => {
  if (TX.wg) return TX.wg;
  const list = [];
  const matrix = new T.Matrix4();
  list.push([new T.TorusGeometry(0.13, 0.022, 8, 24), new T.Matrix4(), '#2B2B35']);
  for (const a of [0, 2.2, -2.2])
    list.push([new T.BoxGeometry(0.02, 0.12, 0.02).translate(0, 0.06, 0), new T.Matrix4().makeRotationZ(a), '#3A3A48']);
  list.push([new T.CylinderGeometry(0.04, 0.04, 0.03, 12).rotateX(Math.PI / 2), new T.Matrix4(), '#E8E8EE']);
  list.push([
    new T.CylinderGeometry(0.018, 0.018, 0.22, 8).translate(0, -0.11, 0).rotateX(Math.PI / 2),
    matrix,
    '#2B2B35',
  ]);
  return (TX.wg = mergeGeos(list));
};
function armsPose(rider, options) {
  if (rider.pzH != null) {
    const root = rider.person.root;
    const va = (LOOK.driverShift && LOOK.driverShift[rider.vk]) || [0, 0];
    root.position.z = rider.pzH + rider.pS1 * LOOK.seatBack + va[1];
    root.position.y = rider.pyH + va[0];
    if (root.scale.x !== rider.pSc0 * LOOK.driverSize) {
      rider.pSc0 = rider.pSc0 || root.scale.x;
      root.scale.setScalar(rider.pSc0 * LOOK.driverSize);
    }
  }
  const person = rider.person,
    on = !/moto|scoot/.test(rider.vk || '') && !rider.moodNow;
  const steer = clamp((options.lean || 0) * 1.2, -1, 1);
  const poses = Object.assign({}, rider.lookOv || {});
  const trick = options.trick >= 0 && options.trick < 1 ? Math.sin(Math.PI * options.trick) : 0;
  const th = options.thr != null && options.thr < 0.5 ? Math.sin((Math.PI * options.thr) / 0.5) : 0;
  if (on && th > 0.05) {
    poses.upper_armR = [
      ['x', -40 - 120 * th],
      ['z', -20],
    ];
    poses.forearmR = [['x', -30 * th]];
    poses.upper_armL = [
      ['x', LOOK.armX],
      ['z', LOOK.armZ],
    ];
    poses.forearmL = [
      ['x', LOOK.forearmX],
      ['y', -LOOK.forearmY],
    ];
    poses.spine = [['y', -18 * th]];
  } else if (on && trick > 0.25) {
    poses.upper_armL = [
      ['x', -150],
      ['z', 25],
    ];
    poses.upper_armR = [
      ['x', -150],
      ['z', -25],
    ];
    poses.forearmL = [['x', -20]];
    poses.forearmR = [['x', -20]];
    poses.spine = [['x', 10]];
  } else if (on) {
    const tw = steer * 22,
      aX = LOOK.rideArms && LOOK.rideArms[rider.vk] != null ? LOOK.rideArms[rider.vk] : LOOK.armX,
      armsOut = LOOK.armsOut;
    poses.upper_armL = [
      ['x', aX],
      ['z', armsOut],
      ['y', -tw * 0.3],
    ];
    poses.upper_armR = [
      ['x', aX],
      ['z', -armsOut],
      ['y', -tw * 0.3],
    ];
    poses.forearmL = [
      ['x', LOOK.forearmX + tw],
      ['y', -LOOK.forearmY],
    ];
    poses.forearmR = [
      ['x', LOOK.forearmX - tw],
      ['y', LOOK.forearmY],
    ];
    poses.spine = [
      ['x', -6 - (rider.gkP || 0) * 150],
      ['z', -steer * 14],
    ];
    {
      poses.neck = [
        ['z', -steer * 8],
        ['y', steer * 10],
      ].concat((rider.lookOv && rider.lookOv.neck) || []);
      poses.head = [
        ['z', -steer * 8],
        ['y', steer * 24],
      ].concat((rider.lookOv && rider.lookOv.head) || []);
    }
  }
  /* riders sit astride the Motorcycle / Scooter, hands on the grips, feet on the rests, lean into turns */
  if (/moto|scoot/.test(rider.vk || '') && !rider.moodNow && !(trick > 0.25)) {
    const bikePose = LOOK.bikePose[rider.vk] || LOOK.bikePose.moto,
      ln = steer * bikePose.lean;
    poses.thighL = [
      ['x', bikePose.th],
      ['z', bikePose.tz],
    ];
    poses.thighR = [
      ['x', bikePose.th],
      ['z', -bikePose.tz],
    ];
    poses.shinL = [['x', bikePose.sh]];
    poses.shinR = [['x', bikePose.sh]];
    poses.footL = [['x', bikePose.ft]];
    poses.footR = [['x', bikePose.ft]];
    poses.upper_armL = [
      ['x', bikePose.ux],
      ['z', bikePose.uz],
    ];
    poses.upper_armR = [
      ['x', bikePose.ux],
      ['z', -bikePose.uz],
    ];
    poses.forearmL = [
      ['x', bikePose.fx],
      ['y', -bikePose.fy],
    ];
    poses.forearmR = [
      ['x', bikePose.fx],
      ['y', bikePose.fy],
    ];
    poses.spine = [
      ['x', bikePose.sp],
      ['z', -ln],
    ];
    poses.chest = [['x', bikePose.ch]];
    {
      poses.neck = [
        ['x', -bikePose.sp * 0.6],
        ['z', -steer * 6],
      ];
      poses.head = [
        ['x', -bikePose.sp * 0.5],
        ['y', steer * 20],
      ];
    }
  }
  person.over = Object.keys(poses).length ? poses : null;
  if (!rider.wheelM && on) {
    rider.wheelM = new T.Mesh(wheelGeo(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
    rider.body.add(rider.wheelM);
  }
  if (rider.wheelM) {
    rider.wheelM.visible = !!on && person.root.visible && !(trick > 0.25);
    if (on) {
      const a = person.bones.handL,
        b = person.bones.handR;
      if (a && b) {
        rider.body.updateMatrixWorld(true);
        const position = a.getWorldPosition(tv3()),
          vb = b.getWorldPosition(tv3());
        rider.body.worldToLocal(position);
        rider.body.worldToLocal(vb);
        rider.wheelM.position.copy(position).add(vb).multiplyScalar(0.5);
        rider.wheelM.scale.setScalar(clamp((position.distanceTo(vb) * 0.5) / 0.13, 0.9, 1.9));
        rider.wheelM.rotation.set(LOOK.steeringTilt, 0, 0);
        rider.wheelM.rotateZ(-steer * 0.9);
      }
    }
  }
}
