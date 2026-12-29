/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/things-in-view.js. Do not edit here. */
// Kart Dash in 3D: items on the road, boxes and coins
// items on the road, shells in the air and the one behind my kart
function roadItems(view, { G, d: driver, t, SEG, TR, pz, myX }) {
  // items on the road
  poolHideAll();
  const cnt = {};
  const put = (k, z, x, fy, spin) => {
    const n = (cnt[k] = cnt[k] || 0);
    cnt[k]++;
    const o = poolGet(k, n);
    at(TR, SEG, z, x, A2, (fy || 0) * 2.4);
    o.position.copy(A2.p);
    o.rotation.set(0, A2.h + (spin || 0), 0);
    o.scale.setScalar(1);
    o.visible = true;
    return o;
  };
  for (const h of G.haz)
    put(h.k === 'mush' ? 'mush' : 'banana', h.z, h.x, h.fly > 0 ? Math.sin(Math.PI * (1 - h.fly / h.fly0)) : 0, 0);
  for (const shell of G.shells) put(shell.k === 'red' ? 'red' : 'shell', shell.z, shell.x, 0, t * 9);
  // trailing item behind my kart
  if (driver.item && driver.roul <= 0 && view.trail(driver.item) && !G.fin) {
    const k = /^mush/.test(driver.item)
      ? 'mush'
      : driver.item === 'red'
        ? 'red'
        : driver.item === 'banana'
          ? 'banana'
          : driver.item === 'shell'
            ? 'shell'
            : 'star';
    const o = put(k, pz - SEG * 3.0, myX, 0, 0);
    o.position.y += 0.02;
    o.scale.setScalar(0.48);
    o.userData.trail = 1;
  }
}

// item boxes and coins turn, and pop when taken
function boxesAndCoins({ G: race, d, t, dt, myPos, myH }) {
  // boxes + coins

  const matrix = new T.Matrix4(),
    quaternion = new T.Quaternion(),
    euler = new T.Euler(),
    s = new T.Vector3(),
    vector = new T.Vector3();
  const fx = Math.sin(myH),
    fz = Math.cos(myH),
    behind = P => {
      const dx = P.x - myPos.x,
        dz = P.z - myPos.z;
      return dx * fx + dz * fz < -1.2 && dx * dx + dz * dz < 64;
    };
  if (W.boxM) W.boxM.emissiveIntensity = 0.45 + Math.sin(t * 3) * 0.08;
  W.boxL.forEach((box, n) => {
    const on = race.t > box.b.gone && !behind(box.p);

    const gone = !(race.t > box.b.gone);
    if (gone && box.was === 0 && box.p.distanceToSquared(myPos) < 400) {
      const RB = ['#FF5F8F', '#FFD24A', '#3DD68C', '#3FA9FF', '#A66BFF', '#FFFFFF'];
      for (let j = 0; j < 36; j++) {
        const angle = Math.random() * TAU,
          u = 0.5 + Math.random();
        emit(
          race,
          tv3(box.p.x, box.p.y, box.p.z),
          tv3(Math.cos(angle) * 4 * u, 1 + Math.random() * 4, Math.sin(angle) * 4 * u),
          CC(RB[j % RB.length]),
          0.18 + Math.random() * 0.12,
          0.6,
          'spark',
        );
      }
      emit(
        race,
        tv3(box.p.x, box.p.y, box.p.z),
        tv3(0, 0, 0),
        CC('#FFFFFF').clone().multiplyScalar(0.6),
        1.1,
        0.15,
        'glow',
      );
    }
    box.was = gone ? 1 : 0;

    euler.set(0.5 + Math.sin(t * 1.3 + n) * 0.2, t * 1.6 + n, 0.3);
    quaternion.setFromEuler(euler);
    const k = on ? 1 + Math.sin(t * 4 + n) * 0.04 : 0;
    s.set(k, k, k);
    if (W.boxQ) {
      const q2 = new T.Quaternion().setFromEuler(new T.Euler(0, -t * 2.2 - n, 0));
      const p2 = box.p.clone();
      p2.y += Math.sin(t * 2.4 + n) * 0.12;
      W.boxQ.setMatrixAt(n, new T.Matrix4().compose(p2, q2, new T.Vector3(k, k, k)));
      if (n === W.boxL.length - 1) W.boxQ.instanceMatrix.needsUpdate = true;
    }
    vector.copy(box.p);
    vector.y += Math.sin(t * 2.4 + n) * 0.12;
    matrix.compose(vector, quaternion, s);
    W.boxes.setMatrixAt(n, matrix);
  });
  W.boxes.instanceMatrix.needsUpdate = true;
  W.coinL.forEach((coin, n) => {
    const on = !d.got.has(coin.c.id) && !behind(coin.p);

    const got = d.got.has(coin.c.id);
    if (got && coin.was === 0) {
      for (let j = 0; j < 22; j++) {
        const angle = Math.random() * TAU,
          u = Math.random();
        emit(
          race,
          tv3(coin.p.x, coin.p.y, coin.p.z),
          tv3(Math.cos(angle) * 3 * u, 1.5 + Math.random() * 3, Math.sin(angle) * 3 * u),
          CC(j % 3 ? '#FFD84A' : '#FFFFFF'),
          0.14 + Math.random() * 0.1,
          0.45,
          'glit',
        );
      }
      emit(
        race,
        tv3(coin.p.x, coin.p.y, coin.p.z),
        tv3(0, 0.5, 0),
        CC('#FFC83A').clone().multiplyScalar(0.7),
        0.9,
        0.18,
        'glow',
      );
    }
    coin.was = got ? 1 : 0;
    if (on && Math.random() < dt * 1.2 && coin.p.distanceToSquared(myPos) < 900)
      emit(
        race,
        tv3(coin.p.x + (Math.random() - 0.5) * 0.3, coin.p.y + 0.15, coin.p.z),
        tv3(0, 0.3, 0),
        CC('#FFFFFF'),
        0.16,
        0.35,
        'glit',
      );

    euler.set(0, t * 4 + n * 1.1, 0);
    quaternion.setFromEuler(euler);
    const k = on ? LOOK.coinSize : 0;
    s.set(k, k, k);
    matrix.compose(coin.p, quaternion, s);
    W.coins.setMatrixAt(n, matrix);
  });
  W.coins.instanceMatrix.needsUpdate = true;
}
