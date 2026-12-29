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
function kpit(rider, options, now, dt) {
  const v = options.v || 0,
    sp = !!options.spinA;
  if (rider.gkV == null || !(dt > 0) || now - rider.gkT > 0.5) {
    if (rider.gkV == null || now - rider.gkT > 0.5) {
      rider.gkP = rider.gkW = rider.gkA = rider.gkS = 0;
    }
    rider.gkV = v;
    rider.gkT = now;
    return rider.gkP || 0;
  }
  const h = Math.min(dt, 0.05),
    a = clamp((v - rider.gkV) / dt, -60, 60);
  rider.gkV = v;
  rider.gkT = now;
  rider.gkA += (a - rider.gkA) * (1 - Math.exp(-h * 14));
  rider.gkS += (rider.gkA - rider.gkS) * (1 - Math.exp(-h * 1.6));
  const w = sp ? 0 : clamp((rider.gkA - rider.gkS * 0.75) * 0.015, -0.08, 0.08) + (options.boost ? 0.045 : 0);
  for (let i = 0; i < 2; i++) {
    rider.gkW += (((w - rider.gkP) * 130 - rider.gkW * 13) * h) / 2;
    rider.gkP += (rider.gkW * h) / 2;
  }
  rider.gkP = clamp(rider.gkP, -0.12, 0.11);
  const progress = clamp(1 - v / 5, 0, 1);
  if (progress > 0 && !(options.hop > 0))
    rider.body.position.y += 0.007 * progress * Math.sin(now * 46 + (rider.ph || 0));
  return rider.gkP;
}
function placeRacer(rider, X, track, z, myX, options, now, dt, view) {
  const SEG = X.SEG;
  at(track, SEG, z, myX, A1, 0);
  const p = A1.p,
    hop = options.hop || 0,
    sq = options.sq || 0;
  rider.grp.visible = true;
  rider.grp.position.copy(p);
  rider.grp.rotation.set(0, 0, 0);
  // face along the road + a little yaw from steering / drifting; spin-outs turn the whole kart
  const yaw = A1.h + (options.yaw || 0) + (options.spinA || 0);
  rider.grp.rotation.y = yaw;
  rider.grp.rotation.z = 0;
  rider.body.position.y = hop * 0.9 + (rider.lift || 0);
  rider.body.rotation.set(0, 0, 0);
  rider.body.rotation.z = -(options.lean || 0) * 0.07 - A1.b * 0.9; // lean out of the turn + the bank

  rider.grp.rotation.order = 'YXZ';
  rider.grp.rotation.y = A1.h;
  rider.grp.rotation.z = -A1.b * 0.9;
  rider.body.rotation.y = yaw - A1.h;
  rider.body.rotation.z = -(options.lean || 0) * 0.07;
  /* bank about the ROAD's axis: drifting sideways does not tip the kart over */
  rider.body.rotation.x = -hop * 0.25 - kpit(rider, options, now, dt);
  if (options.trick >= 0 && options.trick < 1) {
    const e = Math.sin(Math.PI * options.trick);
    rider.body.rotation.z += Math.sin(options.trick * TAU) * 0.35 * (rider.trD || 1);
    rider.body.rotation.x -= e * 0.25;
  } else rider.trD = Math.random() < 0.5 ? -1 : 1; // a little trick off big ramps
  rider.body.scale.set(1 + sq * 0.2, 1 - sq * 0.26, 1 + sq * 0.1);
  if (options.shr) rider.body.scale.multiplyScalar(0.55);
  attempt(() => rideFeel(rider, options, now));
  rider.shadow.scale.setScalar(1 / (1 + hop * 0.8));
  rider.shadow.material.opacity = (SUN.castShadow ? 0.7 : 0.9) / (1 + hop * 1.5);
  // wheels roll with speed and the front ones steer
  const roll = LOOK.wheelRollMax
    ? Math.min((options.v || 0) * dt * 3.2, LOOK.wheelRollMax)
    : (options.v || 0) * dt * 3.2;
  // at most ~24 degrees a frame, so the eye sees the wheels turn forward (faster strobes and looks still)
  for (const wheel of rider.wheels) {
    wheel.rotation.x -= roll;
    if (/F[LR]$/.test(wheel.name)) wheel.rotation.y = -(options.steer || 0) * 0.45;
  }
  if (rider.hairHide && rider.person) rider.hairHide();
  if (rider.veh) {
    if (!rider.blurD) addBlur(rider);
    const op = clamp(((options.v || 0) - 9) / 12, 0, 1) * 0.62;
    for (const m of rider.blurD) {
      m.visible = op > 0.02;
      m.material.opacity = op;
      m.rotation.x -= (options.v || 0) * dt * 1.3;
    }
  }
  if (rider.person) faceE(rider, options.face || '', dt, now);

  const sp = !!options.spinA;
  if (sp && !rider.spinOn) rider.hitT = now;
  rider.spinOn = sp;
  const k = (now - (rider.hitT || -9)) / 0.75;
  if (k >= 0 && k < 1) {
    const e = Math.sin(Math.PI * k);
    rider.body.position.y += e * 0.85;
    rider.body.rotation.x += -k * TAU * (options.flip === false ? 0 : 1);
  }
  const sk = (now - (rider.hitT || -9)) / 1.6;
  if (sk >= 0 && sk < 1) {
    if (!rider.stars) {
      rider.stars = new T.Group();
      const shape = new T.Shape();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          rr = i % 2 ? 0.05 : 0.12;
        i ? shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      const geometry = new T.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
      const material = new T.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xffaa00, emissiveIntensity: 0.8 });
      for (let i = 0; i < 4; i++) rider.stars.add(new T.Mesh(geometry, material));
      rider.body.add(rider.stars);
    }
    rider.stars.visible = true;
    const hy = (rider.pyH || 0.6) + 1.15 * LOOK.kartSize * 1.6;
    rider.stars.children.forEach((child, i) => {
      const a = now * 7 + (i * TAU) / 4;
      child.position.set(Math.cos(a) * 0.42, hy + Math.sin(now * 9 + i) * 0.05, Math.sin(a) * 0.42);
      child.rotation.y = -a;
    });
  } else if (rider.stars) rider.stars.visible = false;

  if (rider.person) armsPose(rider, Object.assign(options, { thr: now - (rider.throwT || -9) }));
  if (rider.person) {
    rider.person.steer = clamp((options.lean || 0) * 1.2, -1, 1);
    const want = options.mood || '';
    if (want !== rider.moodNow) {
      rider.moodNow = want;
      attempt(() => {
        if (want === 'cheer')
          rider.person.play('sitcheer', {
            fade: 0.15,
            done: p2 => {
              p2.play('drive_kart', { fade: 0.25 });
              rider.moodNow = '';
            },
          });
        else if (want === 'hit')
          rider.person.play('hit', {
            fade: 0.08,
            done: p2 => {
              p2.play('drive_kart', { fade: 0.25 });
              rider.moodNow = '';
            },
          });
      });
    }
  }
  if (rider.person) {
    // drivers sit IN the kart: the body below the cockpit rim is cut away, so legs never poke through the kart
    if (!rider.clipP) {
      rider.clipP = new T.Plane();
      rider.person.root.traverse(m => {
        if (!m.isMesh || !m.material) return;
        const cl = q => {
          if (!q || !q.isMaterial) return q;
          const c = q.clone();
          c.onBeforeCompile = q.onBeforeCompile;
          c.customProgramCacheKey = q.customProgramCacheKey;
          c.userData = Object.assign({}, q.userData);
          c.clippingPlanes = [rider.clipP];
          c.clipShadows = true;
          return c;
        };
        m.material = Array.isArray(m.material) ? m.material.map(cl) : cl(m.material);
      });
    }
    rider.body.updateMatrixWorld(true);
    const cq = rider.body.getWorldQuaternion(new T.Quaternion());
    rider.clipP.setFromNormalAndCoplanarPoint(
      tv3(0, 1, 0).applyQuaternion(cq),
      rider.body.localToWorld(
        tv3(0, LOOK.rideRim && LOOK.rideRim[rider.vk] != null ? LOOK.rideRim[rider.vk] : LOOK.rim, 0),
      ),
    );
  }
  // star: rainbow; ghost: see-through
  if (rider.veh) attempt(() => boostFlames(rider, !!options.boost && !options.fin, now));
  if (rider.mats && rider.mats.length) {
    if (options.inv) {
      for (const mat of rider.mats) {
        mat.color.setHSL((now * 1.6) % 1, 0.9, 0.6);
        mat.emissive?.setHSL((now * 1.6 + 0.5) % 1, 1, 0.35);
      }
      rider.col = '';
    } else if (rider.emOn) {
      for (const mat of rider.mats)
        mat.emissive && (rider.fin === 'glow' ? mat.emissive.set(rider.col || 0) : mat.emissive.set(0));
      rider.col = '';
    }
    rider.emOn = !!options.inv;
  }
  if (!!options.gh !== !!rider.ghNow) {
    rider.ghNow = !!options.gh;
    rider.grp.traverse(m => {
      if (!m.material || !m.isMesh || m === rider.shadow) return;
      for (const q of [].concat(m.material)) {
        q.transparent = rider.ghNow;
        q.opacity = rider.ghNow ? 0.45 : 1;
      }
    });
  }
  return A1;
}
