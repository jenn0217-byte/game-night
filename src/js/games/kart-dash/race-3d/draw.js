/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/draw.js. Do not edit here. */
// Kart Dash in 3D: draws one racer's view
V.draw = function (c, state, view) {
  if (dead) return false;
  if (SCREEN.beforeFrame(view)) return true;
  if (!V.ok) {
    V.boot();
    return false;
  }
  SCREEN.frameStarts(view);
  if (!A1) setupTmp();
  const race = view.G,
    driver = race.me,
    viewWidth = view.VW,
    viewHeight = view.VH,
    Z = view.Z,
    t = view.t,
    dt = view.dt,
    SEG = view.SEG;
  try {
    if (!W || W.key !== trackKey(race)) buildWorld(race, view);
    const track = W.TR;
    // my kart
    const pz = driver.z + view.PZ,
      myX = driver.x;
    const state = (race.viewState = race.viewState || {
      h: null,
      sx: 0,
      fov: 0,
      bump: 0,
      drift: 0,
      lastPl: race.place,
      mood: '',
      moodT: 0,
      hopB: 0,
    });
    raceMood(race, driver, t, state);
    // rivals
    const cpuL = race.cpu;
    /*
     * each TV screen runs its own race with its own rivals: give each screen its own rival rigs
     * (one shared set was rebuilt every frame with 2+ screens = 10 fps)
     */
    const VPRE = SCREEN.big ? (view.meId || '') + ':' : '';
    V._pre = VPRE;
    const nowV = performance.now(),
      NV = screensRacing(VPRE, nowV);
    const live = new Set();
    const myCh = view.charOf(null),
      myVeh = view.vehOf(null);
    const myVc = view.vcol ? view.vcol() : null;
    const myPaint = view.paintOf ? view.paintOf() : '';
    const rider = racerRig(
      'me:' + view.meId,
      myVeh,
      myCh,
      (myVc && myVc.c) || view.myCol,
      view.charKey(null),
      '#5A3A22',
      myVc && myVc.f,
      myPaint,
    );
    live.add('me:' + view.meId);
    V._meKey = 'me:' + view.meId;
    if (rider.person) {
      rider.person.root.visible = true;
      rider.lite.visible = false;
    } else rider.lite.visible = true;
    const driftDir = driver.drift ? driver.drift.dir : 0;
    state.drift = lerp(state.drift, driftDir, 1 - Math.exp(-dt * 6));
    const myYaw = clamp((driver.steer || 0) * 0.12 + state.drift * 0.42, -0.6, 0.6);
    const hopH = view.hopH(driver) * (driver.hopBig ? LOOK.jumpHeight : 1);
    placeRacer(
      rider,
      view,
      track,
      pz,
      myX,
      {
        lean: driver.lean || 0,
        steer: driver.steer || 0,
        yaw: myYaw,
        spinA: driver.spin > 0 ? driver.spinA || 0 : 0,
        hop: hopH,
        sq: driver.sq,
        inv: driver.inv > 0,
        v: (driver.v / view.MAX) * 24,
        mood: state.mood,
        face: myFace(race),
        boost: driver.boost > 0,
        trick: driver.hopBig && driver.hop > 0 && driver.hop0 ? 1 - driver.hop / driver.hop0 : -1,
      },
      t,
      dt,
    );
    if (state.itPrev && !driver.item && !(driver.roul > 0) && !race.fin) rider.throwT = t;
    state.itPrev = driver.item && !(driver.roul > 0) ? driver.item : null;
    const myPos = A1.p.clone(),
      myH = A1.h,
      myB = A1.b;
    rider.grp.visible = true;
    drawRivals(view, { G: race, d: driver, t, dt, SEG, TR: track, st: state, cpuL, VPRE, live });
    for (const [id, R] of RIG) if (!live.has(id)) R.grp.visible = false;
    passingWhoosh({ G: race, d: driver, t, st: state, cpuL });
    pickFullDrivers(view, { nowV, NV, live, myPos });
    roadItems(view, { G: race, d: driver, t, SEG, TR: track, pz, myX });
    boxesAndCoins({ G: race, d: driver, t, dt, myPos, myH });
    const { pct, off, back, right } = sparksAndDust(view, {
      G: race,
      d: driver,
      dt,
      SEG,
      st: state,
      cpuL,
      VPRE,
      myYaw,
      hopH,
      myPos,
      myH,
    });
    coinGlitter(race, state, myPos);
    trackEffects(race, { TR: track, SEG, t, dt, st: state, myPos, back, right });
    drawParts(race);
    startLights(race, state);
    const intro = followKart(view, {
      G: race,
      d: driver,
      VW: viewWidth,
      VH: viewHeight,
      t,
      dt,
      SEG,
      TR: track,
      pz,
      myX,
      st: state,
      hopH,
      myPos,
      myH,
      myB,
      pct,
      off,
    });
    fitPicture(viewWidth, viewHeight, Z, state);
    moveSkyAndSun(myPos);
    if (rider.person) lookBack(rider, t, state);
    moveDrivers();
    hideCloseRival(myPos);
    hideTunnelHill(race, driver, SEG, myPos);
    if (SCREEN.big) sharperShadows();
    if (V.crowdT) V.crowdT.value = t;
    if (V.crowdP && myPos) V.crowdP.value.copy(myPos);
    flyBirds(t);
    driveTrain(t);
    SCREEN.keepFast(intro || race.fin);
    SUN.castShadow = SCREEN.sunShadow();
    if (!(performance.now() - (V.lookT || 0) < 1500)) {
      V.lookT = performance.now();
      toyLook();
    }
    (V.cvs = V.cvs || new Set()).add(c.canvas);
    if (V.cvs.size > 8) V.cvs.clear();
    renderRace();
    c.drawImage(ren.domElement, 0, 0, viewWidth, viewHeight);
    SCREEN.hud(race);
    speedStreaks(c, { G: race, VW: viewWidth, VH: viewHeight, t, st: state });
    rivalNames(c, { G: race, VW: viewWidth, VH: viewHeight, myPos });
    // where my kart sits on screen: the engine's own particles and words use it
    const pv = myPos.clone().project(cam);
    race.myY = ((1 - pv.y) / 2) * viewHeight;
    race.myX = ((pv.x + 1) / 2) * viewWidth;
    return true;
  } catch (error) {
    console.error('kv3 draw', error);
    V.err = String((error && error.stack) || error);
    dead = true;
    return false;
  }
};
