/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/things-in-view.js. Do not edit here. */
// Kart Dash in 3D: items on the road, boxes and coins
// items on the road, shells in the air and the one behind my kart
function roadItems(X, { G, d, t, SEG, TR, pz, myX }) {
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
  for (const p of G.shells) put(p.k === 'red' ? 'red' : 'shell', p.z, p.x, 0, t * 9);
  // trailing item behind my kart
  if (d.item && d.roul <= 0 && X.trail(d.item) && !G.fin) {
    const k = /^mush/.test(d.item)
      ? 'mush'
      : d.item === 'red'
        ? 'red'
        : d.item === 'banana'
          ? 'banana'
          : d.item === 'shell'
            ? 'shell'
            : 'star';
    const o = put(k, pz - SEG * 3.0, myX, 0, 0);
    o.position.y += 0.02;
    o.scale.setScalar(0.48);
    o.userData.trail = 1;
  }
}

// item boxes and coins turn, and pop when taken
function boxesAndCoins({ G, d, t, dt, myPos, myH }) {
  // boxes + coins

  const M = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    s = new T.Vector3(),
    p = new T.Vector3();
  const fx = Math.sin(myH),
    fz = Math.cos(myH),
    behind = P => {
      const dx = P.x - myPos.x,
        dz = P.z - myPos.z;
      return dx * fx + dz * fz < -1.2 && dx * dx + dz * dz < 64;
    };
  if (W.boxM) W.boxM.emissiveIntensity = 0.45 + Math.sin(t * 3) * 0.08;
  W.boxL.forEach((B, n) => {
    const on = G.t > B.b.gone && !behind(B.p);

    const gone = !(G.t > B.b.gone);
    if (gone && B.was === 0 && B.p.distanceToSquared(myPos) < 400) {
      const RB = ['#FF5F8F', '#FFD24A', '#3DD68C', '#3FA9FF', '#A66BFF', '#FFFFFF'];
      for (let j = 0; j < 36; j++) {
        const a = Math.random() * TAU,
          u = 0.5 + Math.random();
        emit(
          G,
          tv3(B.p.x, B.p.y, B.p.z),
          tv3(Math.cos(a) * 4 * u, 1 + Math.random() * 4, Math.sin(a) * 4 * u),
          CC(RB[j % RB.length]),
          0.18 + Math.random() * 0.12,
          0.6,
          'spark',
        );
      }
      emit(G, tv3(B.p.x, B.p.y, B.p.z), tv3(0, 0, 0), CC('#FFFFFF').clone().multiplyScalar(0.6), 1.1, 0.15, 'glow');
    }
    B.was = gone ? 1 : 0;

    e.set(0.5 + Math.sin(t * 1.3 + n) * 0.2, t * 1.6 + n, 0.3);
    q.setFromEuler(e);
    const k = on ? 1 + Math.sin(t * 4 + n) * 0.04 : 0;
    s.set(k, k, k);
    if (W.boxQ) {
      const q2 = new T.Quaternion().setFromEuler(new T.Euler(0, -t * 2.2 - n, 0));
      const p2 = B.p.clone();
      p2.y += Math.sin(t * 2.4 + n) * 0.12;
      W.boxQ.setMatrixAt(n, new T.Matrix4().compose(p2, q2, new T.Vector3(k, k, k)));
      if (n === W.boxL.length - 1) W.boxQ.instanceMatrix.needsUpdate = true;
    }
    p.copy(B.p);
    p.y += Math.sin(t * 2.4 + n) * 0.12;
    M.compose(p, q, s);
    W.boxes.setMatrixAt(n, M);
  });
  W.boxes.instanceMatrix.needsUpdate = true;
  W.coinL.forEach((C, n) => {
    const on = !d.got.has(C.c.id) && !behind(C.p);

    const got = d.got.has(C.c.id);
    if (got && C.was === 0) {
      for (let j = 0; j < 22; j++) {
        const a = Math.random() * TAU,
          u = Math.random();
        emit(
          G,
          tv3(C.p.x, C.p.y, C.p.z),
          tv3(Math.cos(a) * 3 * u, 1.5 + Math.random() * 3, Math.sin(a) * 3 * u),
          CC(j % 3 ? '#FFD84A' : '#FFFFFF'),
          0.14 + Math.random() * 0.1,
          0.45,
          'glit',
        );
      }
      emit(G, tv3(C.p.x, C.p.y, C.p.z), tv3(0, 0.5, 0), CC('#FFC83A').clone().multiplyScalar(0.7), 0.9, 0.18, 'glow');
    }
    C.was = got ? 1 : 0;
    if (on && Math.random() < dt * 1.2 && C.p.distanceToSquared(myPos) < 900)
      emit(
        G,
        tv3(C.p.x + (Math.random() - 0.5) * 0.3, C.p.y + 0.15, C.p.z),
        tv3(0, 0.3, 0),
        CC('#FFFFFF'),
        0.16,
        0.35,
        'glit',
      );

    e.set(0, t * 4 + n * 1.1, 0);
    q.setFromEuler(e);
    const k = on ? LOOK.coinSize : 0;
    s.set(k, k, k);
    M.compose(C.p, q, s);
    W.coins.setMatrixAt(n, M);
  });
  W.coins.instanceMatrix.needsUpdate = true;
}
