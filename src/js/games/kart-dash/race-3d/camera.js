/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/camera.js. Do not edit here. */
// Kart Dash in 3D: the camera, and what follows it
// the camera: behind the kart, swings into drifts and turns, lags, widens on a boost
function followKart(X, { G, d, VW, VH, t, dt, SEG, TR, pz, myX, st, hopH, myPos, myH, myB, pct, off }) {
  // camera: behind, swings into drifts and turns, lags, widens on boost
  const camN = X.camH ? X.camH() : 1000,
    camK = X.camK ? X.camK() : 1,
    far = camN / 1000;
  const ahead = tmpAt();
  at(TR, SEG, pz + SEG * 18, myX * 0.6, ahead, 0);
  let wantH = myH + st.drift * 0.22 + (d.steer || 0) * 0.05;
  if (st.h == null || Math.abs(wantH - st.h) > 2) st.h = wantH;
  {
    const mi = Math.floor((((d.z % G.LEN) + G.LEN) % G.LEN) / SEG);
    let inT = 0;
    for (let k = 0; k <= 12; k += 3) if (G.segs[(mi - k + G.N) % G.N].tun) inT = 1;
    st.inT = lerp(st.inT || 0, inT, 1 - Math.exp(-dt * 4));
  }
  st.h += (wantH - st.h) * (1 - Math.exp(-dt * LOOK.camLag * (1 + (st.inT || 0) * 3))); // in a tunnel the camera follows tighter + closer so it never swings outside the tube
  const boostOn = d.boost > 0 || d.inv > 0 || d.mush > 0;
  st.fov = lerp(
    st.fov,
    boostOn ? 1 : pct > 0.75 ? 0.35 + (pct - 0.75) * 0.8 : 0,
    1 - Math.exp(-dt * (boostOn ? 7 : 2.5)),
  );
  const intro = G.intro > 0,
    FZ = X.FZ || 0,
    FH = X.FH || 0;
  const pl = !SCREEN.big && VW > VH * 1.05;
  let dist =
      (((SCREEN.big ? LOOK.camBack : pl ? LOOK.camBackSideways : LOOK.camBackUpright) *
        (1 - (st.inT || 0) * 0.25) *
        far *
        (1 + st.fov * 0.12)) /
        (camK || 1)) *
      (X.tvHud ? 1.06 : 1),
    hgt = (SCREEN.big ? LOOK.camUp : pl ? LOOK.camUpSideways : LOOK.camUpUpright) * far * (1 + (FH || 0) / 1000);
  if (intro) {
    dist += Math.max(0, -FZ * LOOK.unit) * 1.0;
    hgt += (FH || 0) * LOOK.unit;
  }
  const ch = st.h,
    cbx = -Math.sin(ch),
    cbz = -Math.cos(ch);
  cam.position.set(myPos.x + cbx * dist, myPos.y + hgt, myPos.z + cbz * dist);
  // never under the road on a crest
  {
    at(TR, SEG, pz - dist / LOOK.unit, myX, A3, 0);
    if (cam.position.y < A3.p.y + 1.0) cam.position.y = A3.p.y + 1.0;
  }
  const look = tv3(myPos.x - cbx * LOOK.camAhead * 0.5, myPos.y + 0.9, myPos.z - cbz * LOOK.camAhead * 0.5);
  look.lerp(ahead.p, 0.25);
  look.y = lerp(look.y, ahead.p.y + 0.9, 0.4);
  cam.up.set(0, 1, 0);
  cam.lookAt(look);
  cam.rotateZ(-myB * 0.35 - st.drift * 0.02);
  if (W && W.snowP)
    try {
      updSnow(W.snowP, cam, Math.min(dt, 0.1), t);
    } catch (error) {
      report(error);
    }
  // landing from a hop / ramp dips the camera; off-road rumbles it
  if ((st.hopB || 0) > 0.25 && hopH < 0.05) st.bump = Math.min(1, st.hopB * 1.4);
  st.hopB = hopH;
  st.bump = (st.bump || 0) * Math.exp(-dt * 6);
  cam.position.y -= st.bump * 0.35 * far;
  if (off && pct > 0.2 && !G.fin) {
    cam.position.y += Math.sin(t * 43) * 0.035;
    cam.position.x += Math.cos(t * 51) * 0.025;
  }
  if (d.shake > 0) {
    cam.position.x += Math.sin(t * 70) * d.shake * 0.35;
    cam.position.y += Math.cos(t * 57) * d.shake * 0.25;
  }
  return intro;
}

// the size of the picture and how wide the camera looks
function fitPicture(VW, VH, Z, st) {
  // size + field of view
  const pr = LOOK.sharpness * Math.min(2, Z || 1),
    w = Math.max(64, Math.round(VW * pr)),
    h = Math.max(64, Math.round(VH * pr));
  if (ren.domElement.width !== w || ren.domElement.height !== h) ren.setSize(w, h, false);
  cam.aspect = w / h;
  const baseF = cam.aspect < 1 ? LOOK.fovUpright : SCREEN.big ? LOOK.fovBigScreen : LOOK.fovSideways;
  cam.fov = baseF + st.fov * 12;
  cam.updateProjectionMatrix();
}

// sky and far hills follow the camera, the sun follows my kart
function moveSkyAndSun(myPos) {
  // sky + backdrop follow the camera
  W.sky.position.copy(cam.position);
  W.pano.position.set(cam.position.x, cam.position.y + W.panoH * 0.5 - (W.panoD || 70), cam.position.z);
  {
    const fx = myPos.x - cam.position.x,
      fz = myPos.z - cam.position.z,
      fl = Math.hypot(fx, fz) || 1,
      ux = fx / fl,
      uz = fz / fl;
    // sun a little behind + to the right: the kart's shadow falls beside it where you see it
    SUN.position.set(
      myPos.x - uz * 55 * LOOK.sunDistance - ux * 25 * LOOK.sunDistance,
      myPos.y + 95,
      myPos.z + ux * 55 * LOOK.sunDistance - uz * 25 * LOOK.sunDistance,
    );
  }
  SUN.target.position.copy(myPos);
}

// the hill around a tunnel mouth is hidden from inside
function hideTunnelHill(G, d, SEG, myPos) {
  // the hillside face round a tunnel mouth is hidden while the camera is inside that tunnel (it filled the view on curves)
  if (W.root && W.root.userData.portals) {
    const mi = Math.floor((((d.z % G.LEN) + G.LEN) % G.LEN) / SEG);
    for (const P of W.root.userData.portals) {
      let hide = false;
      for (let k = 3; k <= 14 && !hide; k++) {
        const ci = (mi - k + P.N) % P.N,
          rel = (ci - P.i0 + P.N) % P.N;
        if (rel >= 1 && rel <= P.i1 - P.i0 - 1) hide = true;
      }
      if (!hide && P.face.parent) {
        P.face.parent.getWorldPosition(pv0);
        if (pv0.distanceTo(cam.position) < 18 || pv0.distanceTo(myPos) < 18) hide = true;
      }
      // near a tunnel mouth the hill face is never drawn: seen up close it cut through the karts as a green wall
      P.face.visible = !hide;
    }
  }
}

/* the big screen gets shadows twice as sharp */
function sharperShadows() {
  if (SUN.shadow.mapSize.x >= 2048) return;
  SUN.shadow.mapSize.set(2048, 2048);
  SUN.shadow.map?.dispose();
  SUN.shadow.map = null;
}

// the finish depends on the screen: light on the phone, full for 1 or 2 racers
function renderRace() {
  const night = !!(scene.fog && scene.fog.color && scene.fog.color.getHSL({}).l < 0.3),
    lv = SCREEN.big ? (V.cvs.size > 2 ? 1 : 2) : 1;
  SCREEN.joinRacers();
  SCREEN.beforeRender();
  if (!SCREEN.waiting()) {
    if (FIN && lv) FIN.render(scene, cam, lv, night);
    else ren.render(scene, cam);
  }
}
