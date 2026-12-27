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
    G3.Loader.loadAsync((window.models3dRoot || '/') + 'veh/' + (K.liteV ? 'lite/' : '') + k + '.glb?v=1')
      .then(g => {
        if (K.lowSeat)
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
    f = K.lowSeat,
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
    if (!V.ok || !K.mapFace || (K.noR && TC && !V.pcD)) return null;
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
      faceSc = new T.Scene();
      faceSc.add(new T.HemisphereLight(0xffffff, 0xb8a6c8, 2.5));
      const dl = new T.DirectionalLight(0xfff2e0, 1.6);
      dl.position.set(0.6, 1, 1.4);
      faceSc.add(dl, dl.target);
      faceCam = new T.PerspectiveCamera(26, 1, 0.02, 10);
    }
    const root = R.person.root,
      par = root.parent,
      vis = root.visible;
    root.visible = true;
    par.updateMatrixWorld(true);
    const hp = R.person.bones.head.getWorldPosition(new T.Vector3()),
      q = R.body.getWorldQuaternion(new T.Quaternion()),
      fw = new T.Vector3(0, 0, 1).applyQuaternion(q),
      up = new T.Vector3(0, 1, 0).applyQuaternion(q);
    const c0 = hp.clone().addScaledVector(up, K.faceUp);
    faceCam.position.copy(c0).addScaledVector(fw, K.faceD);
    faceCam.up.copy(up);
    faceCam.lookAt(c0);
    faceCam.updateMatrixWorld();
    const lc = ren.localClippingEnabled,
      tm = ren.toneMapping,
      bg = scene.background;
    ren.localClippingEnabled = false;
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
    const px = new Uint8Array(S * S * 4);
    ren.readRenderTargetPixels(faceRT, 0, 0, S, S, px);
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
V.faceClr = () => FACEI.clear();
function isUnder(o, root) {
  for (let p = o; p; p = p.parent) if (p === root) return true;
  return false;
}
// id -> {grp, veh, vk, person, ch key, col}
V.RIG = RIG;
/* drivers made on the Kart menu, handed to the race */
const KPOOL = new Map();
V.POOL = KPOOL;
V.PQ = [];
function pkey(ch) {
  return JSON.stringify(ch);
}
function liteLv(l) {
  if (V.res0 == null) {
    V.res0 = K.res;
    V.lodP0 = K.lodP;
  }
  K.lodP = l >= 3 ? 1 : l >= 2 ? Math.min(2, V.lodP0) : V.lodP0;
  K.res = V.res0 * (l >= 3 ? 0.65 : l >= 2 ? 0.8 : 1);
  V.alShd = l >= 1;
}
function autoLite(skip) {
  /* phone only: lighter when under 25 fps; colours never change */ const n = performance.now();
  let A = V.AL;
  if (!A) {
    let l0 = +(Visit.get('gn-kvlite') || 0) || 0;
    A = V.AL = { l: l0, f: [], t0: 0, p: 0, lt: 0 };
    liteLv(l0);
    if (l0 >= 1) V.shdOff = 1;
  }
  if (V.alShd && !V.shdOff && !V.shdP) {
    V.shdP = 1;
    const sw = () => {
      V.shdOff = 1;
    };
    setTimeout(sw, 6000);
    try {
      SUN.castShadow = false;
      const p = ren.compileAsync ? ren.compileAsync(scene, cam) : null;
      if (p && p.then) p.then(sw, sw);
      else sw();
    } catch (_) {
      sw();
    }
  }
  if (skip || document.hidden) {
    A.p = 0;
    A.t0 = 0;
    return;
  }
  if (!A.t0) A.t0 = n;
  if (A.p) {
    A.f.push(n - A.p);
    if (A.f.length > 90) A.f.shift();
  }
  A.p = n;
  if (A.l >= 3 || n - A.t0 < 3000 || n - A.lt < 2500 || A.f.length < 45) return;
  const q = A.f.slice(-45).sort((a, b) => a - b),
    med = q[22];
  if (med > (K.autoMs || 40)) {
    A.l++;
    A.lt = n;
    A.f = [];
    liteLv(A.l);
    Visit.set('gn-kvlite', A.l);
    console.log('[kv] lighter', A.l, Math.round(med));
  }
}
V.fillPool = function () {
  if (!G3 || !K.pool || V.poolS || RIG.size) return;
  V.poolS = 1;
  const list = pfChars();
  let i = 0;
  const step = () => {
    if (i >= list.length || RIG.size) return;
    const ch = list[i++],
      k = pkey(ch);
    if (k && !KPOOL.has(k))
      try {
        const P = G3.make(ch),
          u0 = P.update;
        P.__pool = 1;
        P.update = function (dt) {
          if (P.__pool) return;
          return u0.call(this, dt);
        };
        KPOOL.set(k, P);
      } catch (e) {
        console.warn('kv pool', e);
      }
    setTimeout(step, 250);
  };
  Promise.all(list.map(c => Promise.resolve(G3.preload(c)).catch(() => {}))).then(() => setTimeout(step, 50));
  setTimeout(() => {
    for (const P of KPOOL.values())
      try {
        P.dispose();
      } catch (e) {
        report(e);
      }
    KPOOL.clear();
  }, 180000);
};
V.takeP = function (ch) {
  const k = pkey(ch),
    P = k && KPOOL.get(k);
  if (!P) {
    V.poolMiss = (V.poolMiss || 0) + 1;
    return null;
  }
  KPOOL.delete(k);
  P.__pool = 0;
  V.poolHit = (V.poolHit || 0) + 1;
  return P;
};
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
      sc = K.kart;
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
    if (K.lite2) {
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
    }
    R.lite = lite;
    R.body.add(lite);
    if (K.cshd) {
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
      R.cshad = cs;
    }
  }
  if (!R.veh) {
    const P = vehicleProto(vk);
    if (P) {
      const v = P.clone(true);
      if (K.shine) v.userData.kshine = 1;
      v.scale.setScalar(K.kart);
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
      if (K.shine)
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
      if (vk === 'kart' && paint && K.paint)
        try {
          paintKart(R, paint);
        } catch (e) {
          console.warn('kv3 paint', e);
        }
      R.fin = '';
      if (K.wLift)
        try {
          wheelLift(R);
        } catch (e) {
          console.warn('kv3 lift', e);
        }
    }
  }
  if (R.veh && K.fin && R.fin !== (fin || 'glossy')) {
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
    if (R.helmM) R.helmM.color.set(col);
  }
  if (!R.person && ch && !R.pBusy && G3) {
    R.pBusy = 1;
    Promise.all([G3.preload(ch), emoMod()])
      .then(a => (K.pq ? new Promise(r => V.PQ.push(() => r(a))) : a))
      .then(([, em]) => {
        if (!RIG.has(id) || RIG.get(id) !== R) return;
        const P = (K.pool && V.takeP(ch)) || G3.make(ch);
        if (K.tickVis) {
          /* a driver hidden right now (another screen's racer, or a far stand-in) is not animated; the skipped time catches up when it shows again */ const up0 =
            P.update;
          P.update = function (dt) {
            if (performance.now() - (R.fullT || 0) > 250) {
              P.__acc = Math.min(0.25, (P.__acc || 0) + dt);
              return;
            }
            const a = P.__acc || 0;
            P.__acc = 0;
            return up0.call(P, dt + a);
          };
        }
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
          .set(0, K.kart * cfg.seat[0] + 0.06, K.kart * cfg.seat[1] * K.seatZ)
          .sub(new T.Vector3(hp.x, hp.y, hp.z))
          .add(P.root.position);
        R.pyH = P.root.position.y;
        R.pzH = P.root.position.z - K.kart * cfg.seat[1] * K.seatZ;
        R.pS1 = K.kart * cfg.seat[1];
        if (K.helm)
          try {
            addHelmet(R, P, col);
          } catch (e) {
            console.warn('kv3 helmet', e);
          }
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
    const va = (K.vAdj && K.vAdj[R.vk]) || [0, 0];
    pr.position.z = R.pzH + R.pS1 * K.seatZ + va[1];
    pr.position.y = R.pyH + K.pUp + va[0];
    if (pr.scale.x !== R.pSc0 * K.pSc) {
      R.pSc0 = R.pSc0 || pr.scale.x;
      pr.scale.setScalar(R.pSc0 * K.pSc);
    }
  }
  const P = R.person,
    on = K.arms && !/moto|scoot/.test(R.vk || '') && !R.moodNow;
  const s = clamp((o.lean || 0) * 1.2, -1, 1);
  const ov = Object.assign({}, R.lookOv || {});
  const rx = K.react ? 1 : 0,
    trick = o.trick >= 0 && o.trick < 1 && rx ? Math.sin(Math.PI * o.trick) : 0;
  const th = o.thr != null && o.thr < 0.5 && rx ? Math.sin((Math.PI * o.thr) / 0.5) : 0;
  if (on && th > 0.05) {
    ov.upper_armR = [
      ['x', -40 - 120 * th],
      ['z', -20],
    ];
    ov.forearmR = [['x', -30 * th]];
    ov.upper_armL = [
      ['x', K.aUx],
      ['z', K.aUz],
    ];
    ov.forearmL = [
      ['x', K.aFx],
      ['y', -K.aFy],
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
      aX = K.vArm && K.vArm[R.vk] != null ? K.vArm[R.vk] : K.aUx,
      aZ = K.w93 ? K.aUz93 : K.aUz;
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
      ['x', K.aFx + tw],
      ['y', -K.aFy],
    ];
    ov.forearmR = [
      ['x', K.aFx - tw],
      ['y', K.aFy],
    ];
    ov.spine = [
      ['x', -6 - (!rx ? (o.boost ? 8 * rx : 0) : (R.gkP || 0) * 150)],
      ['z', -s * (6 + 8 * rx)],
    ];
    if (rx) {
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
  if (K.bike && /moto|scoot/.test(R.vk || '') && !R.moodNow && !(trick > 0.25)) {
    const B = K.bikeP[R.vk] || K.bikeP.moto,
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
    if (rx) {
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
        R.wheelM.scale.setScalar(K.w93 ? clamp(((va.distanceTo(vb) * 0.5) / 0.13) * K.w93r, 0.9, 1.9) : K.wR);
        if (K.w93) R.wheelM.position.y += K.w93y;
        R.wheelM.rotation.set(K.wTilt, 0, 0);
        R.wheelM.rotateZ(-s * 0.9);
      }
    }
  }
}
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
  R.lift = isFinite(minY) ? Math.min(0.35, Math.max(0, -minY + (K.wGap || 0.005))) : 0;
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
  if (!list || !K.det) return;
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
      if (!K.spare) continue;
      p.z += 0.2;
      add(new T.TorusGeometry(0.26, 0.12, 10, 24), rubber, p);
      add(new T.CylinderGeometry(0.14, 0.14, 0.1, 18).rotateX(Math.PI / 2), chrome, p);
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
  if (!K.flame2) return;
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
      c.scale.set(1 + 0.15 * Math.sin(now * 61 + i), 1 + 0.15 * Math.sin(now * 61 + i), f * K.flameL);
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
