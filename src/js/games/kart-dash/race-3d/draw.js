/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/draw.js. Do not edit here. */
// Kart Dash in 3D: draws one racer's view
V.draw = function (c, S, X) {
  if (dead) return false;
  if (SCREEN.beforeFrame(X)) return true;
  if (!V.ok) {
    V.boot();
    return false;
  }
  SCREEN.frameStarts(X);
  if (!A1) setupTmp();
  const G = X.G,
    d = G.me,
    VW = X.VW,
    VH = X.VH,
    Z = X.Z,
    t = X.t,
    dt = X.dt,
    SEG = X.SEG;
  try {
    if (!W || W.key !== trackKey(G)) buildWorld(G, X);
    const TR = W.TR;
    // my kart
    const pz = d.z + X.PZ,
      myX = d.x;
    const st = (G.viewState = G.viewState || {
      h: null,
      sx: 0,
      fov: 0,
      bump: 0,
      drift: 0,
      lastPl: G.place,
      mood: '',
      moodT: 0,
      hopB: 0,
    });
    raceMood(G, d, t, st);
    // rivals
    const cpuL = G.cpu;
    /*
     * each TV screen runs its own race with its own rivals: give each screen its own rival rigs
     * (one shared set was rebuilt every frame with 2+ screens = 10 fps)
     */
    const VPRE = SCREEN.big ? (X.meId || '') + ':' : '';
    V._pre = VPRE;
    const nowV = performance.now(),
      NV = screensRacing(VPRE, nowV);
    const live = new Set();
    const myCh = X.charOf(null),
      myVeh = X.vehOf(null);
    const myVc = X.vcol ? X.vcol() : null;
    const myPaint = X.paintOf ? X.paintOf() : '';
    const me = racerRig(
      'me:' + X.meId,
      myVeh,
      myCh,
      (myVc && myVc.c) || X.myCol,
      X.charKey(null),
      '#5A3A22',
      myVc && myVc.f,
      myPaint,
    );
    live.add('me:' + X.meId);
    V._meKey = 'me:' + X.meId;
    if (me.person) {
      me.person.root.visible = true;
      me.lite.visible = false;
    } else me.lite.visible = true;
    const driftDir = d.drift ? d.drift.dir : 0;
    st.drift = lerp(st.drift, driftDir, 1 - Math.exp(-dt * 6));
    const myYaw = clamp((d.steer || 0) * 0.12 + st.drift * 0.42, -0.6, 0.6);
    const hopH = X.hopH(d) * (d.hopBig ? LOOK.jumpHeight : 1);
    placeRacer(
      me,
      X,
      TR,
      pz,
      myX,
      {
        lean: d.lean || 0,
        steer: d.steer || 0,
        yaw: myYaw,
        spinA: d.spin > 0 ? d.spinA || 0 : 0,
        hop: hopH,
        sq: d.sq,
        inv: d.inv > 0,
        v: (d.v / X.MAX) * 24,
        mood: st.mood,
        face: myFace(G),
        boost: d.boost > 0,
        trick: d.hopBig && d.hop > 0 && d.hop0 ? 1 - d.hop / d.hop0 : -1,
      },
      t,
      dt,
    );
    if (st.itPrev && !d.item && !(d.roul > 0) && !G.fin) me.throwT = t;
    st.itPrev = d.item && !(d.roul > 0) ? d.item : null;
    const myPos = A1.p.clone(),
      myH = A1.h,
      myB = A1.b;
    me.grp.visible = true;
    drawRivals(X, { G, d, t, dt, SEG, TR, st, cpuL, VPRE, live });
    for (const [id, R] of RIG) if (!live.has(id)) R.grp.visible = false;
    passingWhoosh({ G, d, t, st, cpuL });
    pickFullDrivers(X, { nowV, NV, live, myPos });
    roadItems(X, { G, d, t, SEG, TR, pz, myX });
    boxesAndCoins({ G, d, t, dt, myPos, myH });
    const { pct, off, back, right } = sparksAndDust(X, { G, d, dt, SEG, st, cpuL, VPRE, myYaw, hopH, myPos, myH });
    coinGlitter(G, st, myPos);
    trackEffects(G, { TR, SEG, t, dt, st, myPos, back, right });
    drawParts(G);
    startLights(G, st);
    const intro = followKart(X, { G, d, VW, VH, t, dt, SEG, TR, pz, myX, st, hopH, myPos, myH, myB, pct, off });
    fitPicture(VW, VH, Z, st);
    moveSkyAndSun(myPos);
    if (me.person) lookBack(me, t, st);
    moveDrivers();
    hideCloseRival(myPos);
    hideTunnelHill(G, d, SEG, myPos);
    if (SCREEN.big) sharperShadows();
    if (V.crowdT) V.crowdT.value = t;
    if (V.crowdP && myPos) V.crowdP.value.copy(myPos);
    flyBirds(t);
    driveTrain(t);
    SCREEN.keepFast(intro || G.fin);
    SUN.castShadow = SCREEN.sunShadow();
    if (!(performance.now() - (V.lookT || 0) < 1500)) {
      V.lookT = performance.now();
      toyLook();
    }
    (V.cvs = V.cvs || new Set()).add(c.canvas);
    if (V.cvs.size > 8) V.cvs.clear();
    renderRace();
    c.drawImage(ren.domElement, 0, 0, VW, VH);
    SCREEN.hud(G);
    speedStreaks(c, { G, VW, VH, t, st });
    rivalNames(c, { G, VW, VH, myPos });
    // where my kart sits on screen: the engine's own particles and words use it
    const pv = myPos.clone().project(cam);
    G.myY = ((1 - pv.y) / 2) * VH;
    G.myX = ((pv.x + 1) / 2) * VW;
    return true;
  } catch (e) {
    console.error('kv3 draw', e);
    V.err = String((e && e.stack) || e);
    dead = true;
    return false;
  }
};
