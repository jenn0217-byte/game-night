/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/place-racer.js. Do not edit here. */
// Kart Dash in 3D: puts a racer on the road and moves their arms, wheels and hair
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

  R.grp.rotation.order = 'YXZ';
  R.grp.rotation.y = A1.h;
  R.grp.rotation.z = -A1.b * 0.9;
  R.body.rotation.y = yaw - A1.h;
  R.body.rotation.z = -(o.lean || 0) * 0.07;
  /* bank about the ROAD's axis: drifting sideways does not tip the kart over */
  R.body.rotation.x = -hop * 0.25 - kpit(R, o, now, dt);
  if (o.trick >= 0 && o.trick < 1) {
    const e = Math.sin(Math.PI * o.trick);
    R.body.rotation.z += Math.sin(o.trick * TAU) * 0.35 * (R.trD || 1);
    R.body.rotation.x -= e * 0.25;
  } else R.trD = Math.random() < 0.5 ? -1 : 1; // a little trick off big ramps
  R.body.scale.set(1 + sq * 0.2, 1 - sq * 0.26, 1 + sq * 0.1);
  if (o.shr) R.body.scale.multiplyScalar(0.55);
  try {
    rideFeel(R, o, now);
  } catch (error) {
    report(error);
  }
  R.shadow.scale.setScalar(1 / (1 + hop * 0.8));
  R.shadow.material.opacity = (SUN.castShadow ? 0.7 : 0.9) / (1 + hop * 1.5);
  // wheels roll with speed and the front ones steer
  const roll = LOOK.wheelRollMax ? Math.min((o.v || 0) * dt * 3.2, LOOK.wheelRollMax) : (o.v || 0) * dt * 3.2;
  // at most ~24 degrees a frame, so the eye sees the wheels turn forward (faster strobes and looks still)
  for (const w of R.wheels) {
    w.rotation.x -= roll;
    if (/F[LR]$/.test(w.name)) w.rotation.y = -(o.steer || 0) * 0.45;
  }
  if (R.hairHide && R.person) R.hairHide();
  if (R.veh) {
    if (!R.blurD) addBlur(R);
    const op = clamp(((o.v || 0) - 9) / 12, 0, 1) * 0.62;
    for (const m of R.blurD) {
      m.visible = op > 0.02;
      m.material.opacity = op;
      m.rotation.x -= (o.v || 0) * dt * 1.3;
    }
  }
  if (R.person) faceE(R, o.face || '', dt, now);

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
    const hy = (R.pyH || 0.6) + 1.15 * LOOK.kartSize * 1.6;
    R.stars.children.forEach((m, i) => {
      const a = now * 7 + (i * TAU) / 4;
      m.position.set(Math.cos(a) * 0.42, hy + Math.sin(now * 9 + i) * 0.05, Math.sin(a) * 0.42);
      m.rotation.y = -a;
    });
  } else if (R.stars) R.stars.visible = false;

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
      } catch (error) {
        report(error);
      }
    }
  }
  if (R.person) {
    // drivers sit IN the kart: the body below the cockpit rim is cut away, so legs never poke through the kart
    if (!R.clipP) {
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
      R.body.localToWorld(tv3(0, LOOK.rideRim && LOOK.rideRim[R.vk] != null ? LOOK.rideRim[R.vk] : LOOK.rim, 0)),
    );
  }
  // star: rainbow; ghost: see-through
  if (R.veh)
    try {
      boostFlames(R, !!o.boost && !o.fin, now);
    } catch (error) {
      report(error);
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
      if (!m.material || !m.isMesh || m === R.shadow) return;
      for (const q of [].concat(m.material)) {
        q.transparent = R.ghNow;
        q.opacity = R.ghNow ? 0.45 : 1;
      }
    });
  }
  return A1;
}
