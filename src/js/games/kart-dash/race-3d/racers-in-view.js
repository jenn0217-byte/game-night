/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/racers-in-view.js. Do not edit here. */
// Kart Dash in 3D: who is in view, how full they are drawn, how they look
// cheer on a place gained or a boost, a jolt on a hit
function raceMood(G, d, t, st) {
  // mood: cheer on a place gained / boost, a jolt on a hit
  if (G.place < st.lastPl && !(G.cd > 0)) {
    st.mood = 'cheer';
    st.moodT = t;
  }
  st.lastPl = G.place;
  if (d.spin > 0 && st.mood !== 'hit') {
    st.mood = 'hit';
    st.moodT = t;
  }
  if (d.hopBig > 0 && st.mood !== 'cheer' && t - st.moodT > 1.2) {
    st.mood = 'cheer';
    st.moodT = t;
  }
  if (G.fin) {
    if (G.place <= 3) {
      st.mood = 'cheer';
      st.moodT = t;
    }
  } else if (t - st.moodT > 1.6) st.mood = '';
}

// the other karts
function drawRivals(X, { G, d, t, dt, SEG, TR, st, cpuL, VPRE, live }) {
  for (const C of cpuL) {
    if (C.hide) continue;
    const id = VPRE + 'c' + C.nid + (C.rem ? 'r' + C.hj : '');
    const R = racerRig(id, X.vehOf(C), X.charOf(C), C.col, X.charKey(C), C.hair);
    live.add(id);
    const yawC = clamp(
      (C.lean || 0) * 0.1 +
        (Math.abs(G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N].curve) >= 3
          ? Math.sign(G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N].curve) * 0.3
          : 0),
      -0.6,
      0.6,
    );
    placeRacer(
      R,
      X,
      TR,
      C.z,
      C.x,
      {
        lean: C.lean || 0,
        steer: C.lean || 0,
        yaw: yawC,
        spinA: C.spinA || 0,
        hop: 0,
        inv: C.inv > 0,
        gh: C.gh,
        shr: C.shr > 0,
        v: ((C.v || 0) / X.MAX) * 24,
        mood: C.spin > 0 ? 'hit' : '',
        face: C.spin > 0 || C.spinA ? 'hit' : C.bo > 0 ? 'boost' : '',
      },
      t,
      dt,
    );
    {
      const LEN = G.LEN,
        dz = ((((C.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2;
      if (dz < -600 && dz > -4200 && Math.abs(C.x - d.x) < 1.6 && t - (st.lookT || -9) > 5 && !(G.cd > 0) && !G.fin) {
        st.lookT = t;
        st.lookDir = C.x < d.x ? 1 : -1;
      }
    }
    R.lastPos = A1.p.clone();
    R.name = C.name;
    R.colr = C.col;
    R.named = !!(C.rem || C.toBeat);
  }
}

// a whoosh when a kart passes close by
function passingWhoosh({ G, d, t, st, cpuL }) {
  if (!SCREEN.big && !(G.cd > 0) && !G.fin) {
    const pb = (st.pb = st.pb || {}),
      LEN = G.LEN;
    for (const C of cpuL) {
      if (C.hide) continue;
      const dz = ((((C.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2,
        sg = dz > 0 ? 1 : -1,
        k = C.nid;
      if (Math.abs(dz) < 1500 && Math.abs(C.x - d.x) < 1.2 && pb[k] && pb[k] !== sg && t - (st.wT || 0) > 0.7) {
        st.wT = t;
        whoosh(sg < 0);
      }
      pb[k] = Math.abs(dz) < 2500 ? sg : 0;
    }
  }
}

/* how many TV screens are racing: each one draws at least once a second */
function screensRacing(screen, now) {
  V.vseen = V.vseen || new Map();
  V.vseen.set(screen, now);
  for (const [other, seen] of V.vseen) if (now - seen >= 1000) V.vseen.delete(other);
  return V.vseen.size;
}

// full 3D drivers for me and the closest rivals, a simple stand-in for the rest
function pickFullDrivers(X, { nowV, NV, live, myPos }) {
  // level of detail: full 3D drivers for me and the 3 closest rivals within 24 m, a simple stand-in for the rest

  const near = [];
  for (const [id, R] of RIG)
    if (live.has(id) && id !== 'me:' + X.meId && R.lastPos) near.push([R.lastPos.distanceTo(myPos), R]);
  near.sort((a, b) => a[0] - b[0]);
  near.forEach(([dd, R], k) => {
    const full =
      dd < (SCREEN.big ? (NV > 1 ? LOOK.fullDriverNear2 : 24) : 16) &&
      k <
        (SCREEN.big
          ? NV > 2
            ? LOOK.fullDrivers3
            : NV > 1
              ? LOOK.fullDrivers2
              : LOOK.fullDrivers1
          : LOOK.fullDriversPhone) &&
      !!R.person;
    // split screen: fewer full drivers per screen
    if (R.person) R.person.root.visible = full;
    if (full) R.fullT = nowV;
    if (R.lite) R.lite.visible = !full;
  });
  for (const [id, R] of RIG)
    if (/^me:/.test(id) && R.person) {
      R.person.root.visible = true;
      if (id === 'me:' + X.meId) R.fullT = nowV;
      if (R.lite) R.lite.visible = false;
    }
}

/* the face I make right now */
function myFace({ me, fin, place }) {
  if (me.spin > 0) return 'hit';
  if (fin) return place <= 3 ? 'win' : '';
  if (me.boost > 0 || me.mush > 0) return 'boost';
  return me.drift ? 'drift' : '';
}

/* I look over my shoulder when someone is right behind me */
function lookBack(me, t, st) {
  const k = t - (st.lookT || -9),
    e = k < 1.1 ? Math.sin(Math.min(1, k / 1.1) * Math.PI) : 0;
  if (e > 0.01) {
    const a = (st.lookDir || 1) * LOOK.lookBackAngle * e;
    me.lookOv = { neck: [['y', a * 0.35]], head: [['y', a * 0.65]] };
  } else me.lookOv = { neck: [['y', 0]], head: [['y', 0]] };
}

// the drivers move
function moveDrivers() {
  const nw = performance.now();
  if (nw - (V.lastTick || 0) > 6) {
    try {
      G3.tick(Math.min(0.05, (nw - (V.lastTick || nw - 16)) / 1000));
    } catch (error) {
      report(error);
    }
    V.lastTick = nw;
  }
}

// a rival right in front of the camera is hidden for that moment
function hideCloseRival(myPos) {
  // a rival right on top of the camera would fill the screen with hair: hide it for that moment

  const dMe = myPos.distanceTo(cam.position);
  for (const [id, R] of RIG) {
    if (id.startsWith('me:') || !R.grp.visible) continue;
    const dc = R.grp.position.distanceTo(cam.position);
    // also any kart sitting between the camera and my own kart (it would hide me)
    if (
      dc < 2.4 ||
      (dc < dMe + 0.6 &&
        R.grp.position.distanceTo(myPos) < dMe * 0.9 + 1.2 &&
        pv0.copy(R.grp.position).sub(cam.position).normalize().dot(pv1.copy(myPos).sub(cam.position).normalize()) >
          0.93)
    )
      R.grp.visible = false;
  }
}
