/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/living-track.js. Do not edit here. */
// Kart Dash in 3D: start lights, birds and the little train
// the lamps over the start line
function startLights(G, st) {
  if (W.lights) {
    const cd = G.cd || 0,
      go = !(cd > 0) && G.t - (st.goT == null ? (st.goT = cd > 0 ? null : G.t) : st.goT) < 1.6;
    if (cd > 0) st.goT = null;
    const n = G.intro > 0 ? 0 : cd > 2 ? 1 : cd > 1 ? 2 : cd > 0 ? 3 : 0;
    W.lights.forEach((light, k) => {
      const on = go || k < n;
      light.color.set(on ? (go ? 0x1fcf55 : 0xff3b3b) : 0x3a2a30);
      light.emissive.set(on ? (go ? 0x0fbf40 : 0xff2222) : 0x000000);
      light.emissiveIntensity = on ? (go ? 1.1 : 1.6) : 0;
    });
  }
}

// birds circle over the course
function flyBirds(t) {
  if (W.birds && W.life) {
    const birds = W.birds,
      life = W.life,
      matrix = new T.Matrix4(),
      quaternion = new T.Quaternion(),
      euler = new T.Euler(),
      sv = new T.Vector3(),
      pv = new T.Vector3();
    for (let k = 0; k < birds.n; k++) {
      const a = t * 0.07 + k * 0.21 + Math.sin(k * 3.1) * 0.08,
        rr = life.ext * (0.32 + (k % 3) * 0.02),
        h = life.y1 + 26 + Math.sin(t * 0.5 + k) * 1.5 + (k % 4) * 1.2;
      pv.set(life.cx + Math.cos(a) * rr + Math.sin(k * 7.3) * 3, h, life.cz + Math.sin(a) * rr + Math.cos(k * 5.1) * 3);
      euler.set(0, -a, 0);
      quaternion.setFromEuler(euler);
      const f = 0.6 + 0.4 * Math.sin(t * 10 + k * 1.7);
      sv.set(1.3, f * 1.3, 1.3);
      matrix.compose(pv, quaternion, sv);
      birds.m.setMatrixAt(k, matrix);
    }
    birds.m.instanceMatrix.needsUpdate = true;
  }
}

// the little train goes round
function driveTrain(t) {
  if (W.train) {
    const train = W.train,
      w = train.x1 - train.x0,
      hh = train.z1 - train.z0,
      per = 2 * (w + hh);
    train.cars.children.forEach((child, k) => {
      let dd = (((t * 16 - k * 6) % per) + per) % per,
        px,
        pz,
        yaw;
      if (dd < w) {
        px = train.x0 + dd;
        pz = train.z0;
        yaw = Math.PI / 2;
      } else if ((dd -= w) < hh) {
        px = train.x1;
        pz = train.z0 + dd;
        yaw = 0;
      } else if ((dd -= hh) < w) {
        px = train.x1 - dd;
        pz = train.z1;
        yaw = -Math.PI / 2;
      } else {
        dd -= w;
        px = train.x0;
        pz = train.z1 - dd;
        yaw = Math.PI;
      }
      child.position.set(px, train.y, pz);
      child.rotation.y = yaw;
    });
  }
}
