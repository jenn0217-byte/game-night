/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/race-sparks.js. Do not edit here. */
// Kart Dash in 3D: sparks, flames, dust and glitter of the race
// sparks in the color of the drift
function driftSparks(race, d, dt, { st, back, right, wheelPos }) {
  if (d.drift && !race.fin) {
    const tt = d.drift.t;
    let driftLevel = null;
    for (const s of SPK) if (tt >= s[0]) driftLevel = s;
    const big = 1.6,
      n = Math.ceil(dt * (driftLevel ? 160 : 40) * big);
    st.dLv = driftLevel ? SPK.indexOf(driftLevel) + 1 : 0;
    for (let i = 0; i < n; i++)
      for (const sx of [-1, 1]) {
        const p = wheelPos(sx, 0.55);
        const v = tv3(
          back.x * 2 + (Math.random() - 0.5) * 3 + right.x * sx * 1.5,
          1 + Math.random() * 2.5,
          back.z * 2 + (Math.random() - 0.5) * 3 + right.z * sx * 1.5,
        );
        emit(
          race,
          p,
          v,
          driftLevel ? CC(Math.random() < 0.6 ? driftLevel[1] : driftLevel[2]) : CC('#C8CCD8'),
          (driftLevel ? 0.16 + Math.random() * 0.12 : 0.1) * 1.35,
          driftLevel ? 0.36 : 0.25,
          'spark',
        );
      }

    for (const sx of [-1, 1]) {
      const p = wheelPos(sx, 0.6);
      p.y += 0.05;
      emit(
        race,
        p,
        tv3(0, 0, 0),
        driftLevel ? CC(driftLevel[1]).clone().multiplyScalar(0.75) : CC('#5C6378'),
        driftLevel ? 0.34 + Math.random() * 0.1 : 0.16,
        0.05,
        'glow',
      );
    }
    if (Math.random() < dt * 26)
      for (const sx of [-1, 1]) {
        const p = wheelPos(sx, 0.8);
        p.y -= 0.05;
        emit(
          race,
          p,
          tv3(back.x * 1.2 + right.x * sx * 0.8, 0.7, back.z * 1.2 + right.z * sx * 0.8),
          0,
          0.75,
          1.0,
          'dust',
        );
      }
  } else if (st.dLv && !race.fin) {
    const lv = SPK[st.dLv - 1];
    for (let i = 0; i < 40; i++) {
      const sx = i % 2 ? 1 : -1,
        p = wheelPos(sx, 0.6),
        angle = Math.random() * TAU;
      emit(
        race,
        p,
        tv3(Math.cos(angle) * 3 + back.x * 2, 1 + Math.random() * 3, Math.sin(angle) * 3 + back.z * 2),
        CC(i % 3 ? lv[1] : lv[2]),
        0.3,
        0.45,
        'spark',
      );
    }
    st.dLv = 0;
  }
}

// flames and stars out of the back
function boostFire(G, d, dt, { back, wheelPos }) {
  if (d.boost > 0 && !G.fin && !(d.spin > 0)) {
    const fb = 1.3;
    for (let i = 0; i < Math.ceil(dt * 140 * fb); i++)
      for (const sx of [-0.2, 0.2]) {
        const p = wheelPos(sx, 0.95);
        p.y += 0.25;
        const v = tv3(back.x * (4 + Math.random() * 3), 0.4 + Math.random(), back.z * (4 + Math.random() * 3));

        if (i % 3) continue;
        p.y -= 0.12;
        emit(G, p, v, CC('#FF5F3C'), 0.1 + Math.random() * 0.07, 0.18, 'flame');
      }
  }
}

// dust behind the wheels
function wheelDust(G, dt, { back, right, wheelPos, pct, off }) {
  if (pct > 0.1 && !G.fin) {
    const n = Math.random() < dt * (off ? 40 : 10) ? 1 : 0;
    for (let i = 0; i < n; i++)
      for (const sx of [-1, 1]) {
        const p = wheelPos(sx, 0.7);
        p.y -= 0.08;
        emit(G, p, tv3(back.x * 2 + right.x * sx, 0.5, back.z * 2 + right.z * sx), off ? 1 : 0, 0.5, 0.7, 'dust');
      }
  }
}

// sparks when scraping the wall
function wallSparks(G, d, dt, { back, right, wheelPos, pct }) {
  if (Math.abs(d.x) > 1.2 && pct > 0.3 && !G.fin) {
    const sx = Math.sign(d.x);
    for (let i = 0; i < Math.ceil(dt * 90); i++) {
      const p = wheelPos(sx, 0.3 + Math.random() * 0.6);
      p.addScaledVector(right, sx * 0.25);
      emit(
        G,
        p,
        tv3(
          back.x * 5 + right.x * -sx * 1.5 + (Math.random() - 0.5),
          1 + Math.random() * 2.5,
          back.z * 5 + right.z * -sx * 1.5 + (Math.random() - 0.5),
        ),
        CC(Math.random() < 0.5 ? '#FFD45A' : '#FF8A2A'),
        0.13 + Math.random() * 0.08,
        0.32,
        'spark',
      );
    }
  }
}

// glitter around a kart with a star
function starGlitter(G, d, dt, myPos) {
  if (d.inv > 0 && Math.random() < dt * 40) {
    const p = tv3(
      myPos.x + (Math.random() - 0.5) * 1.6,
      myPos.y + 0.4 + Math.random() * 1.4,
      myPos.z + (Math.random() - 0.5) * 1.6,
    );
    emit(
      G,
      p,
      tv3(0, 1.2, 0),
      CC(['#FFE36B', '#FFFFFF', '#FF9AE0', '#9BE8FF'][Math.floor(Math.random() * 4)]),
      0.22,
      0.5,
      'glit',
    );
  }
}

// rivals throw sparks in hard corners
function rivalSparks(G, dt, SEG, { cpuL, VPRE, myPos }) {
  // rival drift sparks on hard corners
  for (const rival of cpuL) {
    if (rival.hide || rival.spinA) continue;
    const R = RIG.get(VPRE + 'c' + rival.nid + (rival.rem ? 'r' + rival.hj : ''));
    if (!R || !R.lastPos) continue;
    const segment = G.segs[Math.floor((((rival.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N];
    if (Math.abs(segment.curve) < 3 || R.lastPos.distanceTo(myPos) > 40) continue;
    if (Math.random() < dt * 30)
      emit(
        G,
        tv3(R.lastPos.x, R.lastPos.y + 0.15, R.lastPos.z),
        tv3((Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2),
        CC(rival.wob > 3 ? '#FFAE3D' : '#4FB8FF'),
        0.14,
        0.28,
        'spark',
      );
  }
}

// drift sparks (3 levels), boost flames, dust, star glitter
function sparksAndDust(view, { G, d, dt, SEG, st, cpuL, VPRE, myYaw, hopH, myPos, myH }) {
  // particles: drift sparks (3 levels), boost flames, dust, star glitter
  stepParts(G, dt);
  const back = vTmp.set(-Math.sin(myH + myYaw), 0, -Math.cos(myH + myYaw)),
    right = vTmp2.set(-Math.cos(myH + myYaw), 0, Math.sin(myH + myYaw));
  const wheelPos = (sx, bz) =>
    tv3(
      myPos.x + right.x * sx * 0.62 + back.x * bz,
      myPos.y + 0.12 + hopH * 0.9,
      myPos.z + right.z * sx * 0.62 + back.z * bz,
    );
  const pct = d.v / view.MAX,
    off = Math.abs(d.x) > 1.02;
  driftSparks(G, d, dt, { st, back, right, wheelPos });
  boostFire(G, d, dt, { back, wheelPos });
  wheelDust(G, dt, { back, right, wheelPos, pct, off });
  wallSparks(G, d, dt, { back, right, wheelPos, pct }); // sparks when scraping the wall
  starGlitter(G, d, dt, myPos);
  rivalSparks(G, dt, SEG, { cpuL, VPRE, myPos });
  return { pct, off, back, right };
}

// Kart Dash in 3D: draws one racer's view
/* glitter when I pick up a coin */
function coinGlitter(race, state, myPos) {
  const driver = race.me;
  if ((driver.coins || 0) > (state.coins0 == null ? (state.coins0 = driver.coins || 0) : state.coins0)) {
    for (let i = 0; i < 14; i++)
      emit(
        race,
        tv3(
          myPos.x + (Math.random() - 0.5) * 0.8,
          myPos.y + 0.9 + Math.random() * 0.6,
          myPos.z + (Math.random() - 0.5) * 0.8,
        ),
        tv3((Math.random() - 0.5) * 3, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 3),
        CC(i % 2 ? '#FFD24A' : '#FFF2B0'),
        0.2,
        0.5,
        'glit',
      );
  }
  state.coins0 = driver.coins || 0;
}

/* what the newer tracks add: bubbles, snow, sparks */
function trackEffects(race, { TR, SEG, t, dt, st, myPos, back, right }) {
  try {
    if (window.KartTrackKit)
      KartTrackKit.fx(race, { emit, tv3, CC, at, TR, SEG, A: A2, pos: myPos, back, right, t, dt, st });
  } catch (error) {
    if (!V.ktE) {
      V.ktE = 1;
      console.warn('ktrk fx', error);
    }
  }
}
