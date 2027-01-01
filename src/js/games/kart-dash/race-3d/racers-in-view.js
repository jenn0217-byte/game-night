/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/racers-in-view.js. Do not edit here. */
// Kart Dash in 3D: who is in view, how full they are drawn, how they look
// cheer on a place gained or a boost, a jolt on a hit
function raceMood(race, driver, t, state) {
  // mood: cheer on a place gained / boost, a jolt on a hit
  if (race.place < state.lastPl && !(race.cd > 0)) {
    state.mood = 'cheer';
    state.moodT = t;
  }
  state.lastPl = race.place;
  if (driver.spin > 0 && state.mood !== 'hit') {
    state.mood = 'hit';
    state.moodT = t;
  }
  if (driver.hopBig > 0 && state.mood !== 'cheer' && t - state.moodT > 1.2) {
    state.mood = 'cheer';
    state.moodT = t;
  }
  if (race.fin) {
    if (race.place <= 3) {
      state.mood = 'cheer';
      state.moodT = t;
    }
  } else if (t - state.moodT > 1.6) state.mood = '';
}

// the other karts
function drawRivals(view, { G: race, d, t, dt, SEG, TR, st: state, cpuL, VPRE, live }) {
  for (const rival of cpuL) {
    if (rival.hide) continue;
    const id = VPRE + 'c' + rival.nid + (rival.rem ? 'r' + rival.hj : '');
    // your friend in a live race: their own character, ride, color and paint
    const pick = rival.rem && view.vcol(rival),
      rider = racerRig(
        id,
        view.vehOf(rival),
        view.charOf(rival),
        (pick && pick.c) || rival.col,
        view.charKey(rival),
        rival.hair,
        pick && pick.f,
        rival.rem && view.paintOf(rival),
      );
    live.add(id);
    const yawC = clamp(
      (rival.lean || 0) * 0.1 +
        (Math.abs(race.segs[Math.floor((((rival.z % race.LEN) + race.LEN) % race.LEN) / SEG) % race.N].curve) >= 3
          ? Math.sign(race.segs[Math.floor((((rival.z % race.LEN) + race.LEN) % race.LEN) / SEG) % race.N].curve) * 0.3
          : 0),
      -0.6,
      0.6,
    );
    placeRacer(
      rider,
      view,
      TR,
      rival.z,
      rival.x,
      {
        lean: rival.lean || 0,
        steer: rival.lean || 0,
        yaw: yawC,
        spinA: rival.spinA || 0,
        hop: 0,
        inv: rival.inv > 0,
        gh: rival.gh,
        shr: rival.shr > 0,
        v: ((rival.v || 0) / view.MAX) * 24,
        mood: rival.spin > 0 ? 'hit' : '',
        face: rival.spin > 0 || rival.spinA ? 'hit' : rival.bo > 0 ? 'boost' : '',
      },
      t,
      dt,
    );
    {
      const LEN = race.LEN,
        dz = ((((rival.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2;
      if (
        dz < -600 &&
        dz > -4200 &&
        Math.abs(rival.x - d.x) < 1.6 &&
        t - (state.lookT || -9) > 5 &&
        !(race.cd > 0) &&
        !race.fin
      ) {
        state.lookT = t;
        state.lookDir = rival.x < d.x ? 1 : -1;
      }
    }
    rider.lastPos = A1.p.clone();
    rider.name = rival.name;
    rider.colr = rival.col;
    rider.rem = !!rival.rem;
  }
}

// a whoosh when a kart passes close by
function passingWhoosh({ G, d, t, st: state, cpuL }) {
  if (!SCREEN.big && !(G.cd > 0) && !G.fin) {
    const pb = (state.pb = state.pb || {}),
      LEN = G.LEN;
    for (const rival of cpuL) {
      if (rival.hide) continue;
      const dz = ((((rival.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2,
        sg = dz > 0 ? 1 : -1,
        nid = rival.nid;
      if (
        Math.abs(dz) < 1500 &&
        Math.abs(rival.x - d.x) < 1.2 &&
        pb[nid] &&
        pb[nid] !== sg &&
        t - (state.wT || 0) > 0.7
      ) {
        state.wT = t;
        whoosh(sg < 0);
      }
      pb[nid] = Math.abs(dz) < 2500 ? sg : 0;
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
function pickFullDrivers(view, { nowV, NV, live, myPos }) {
  // level of detail: full 3D drivers for me and the 3 closest rivals within 24 m, a simple stand-in for the rest

  const near = [];
  for (const [id, R] of RIG)
    if (live.has(id) && id !== 'me:' + view.meId && R.lastPos) near.push([R.lastPos.distanceTo(myPos), R]);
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
      if (id === 'me:' + view.meId) R.fullT = nowV;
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
function lookBack(rider, t, state) {
  const k = t - (state.lookT || -9),
    e = k < 1.1 ? Math.sin(Math.min(1, k / 1.1) * Math.PI) : 0;
  if (e > 0.01) {
    const a = (state.lookDir || 1) * LOOK.lookBackAngle * e;
    rider.lookOv = { neck: [['y', a * 0.35]], head: [['y', a * 0.65]] };
  } else rider.lookOv = { neck: [['y', 0]], head: [['y', 0]] };
}

// the drivers move
function moveDrivers() {
  const now = performance.now();
  if (now - (V.lastTick || 0) > 6) {
    attempt(() => G3.tick(Math.min(0.05, (now - (V.lastTick || now - 16)) / 1000)));
    V.lastTick = now;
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
