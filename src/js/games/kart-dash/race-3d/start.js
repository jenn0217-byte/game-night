/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/start.js. Do not edit here. */
// Kart Dash in 3D: what is drawn how, and the lights
/*
 * Kart Dash in real 3D. The race rules, physics, items, AI, modes, tracks and HUD stay exactly as
 * they are; only the picture of the world changes. Each frame the kart engine hands its state here;
 * the road, roadside, karts, drivers, items, sky and camera are drawn by three.js into one shared
 * WebGL canvas, which the engine puts on its own 2D canvas before drawing the HUD on top. - Track:
 * the engine's road segments (curve + hill) become a real closed 3D road: the turns are the engine's
 * own curves, a gentle extra bend is spread over the straights so every lap closes, corners are
 * banked, hills are real hills. - Roadside: every scenery piece the engine places (trees, palms,
 * pines, fences, cones, signs, stands, buildings, lamps, cactus, mesas, ruins, rocks, crystals...) is
 * a real 3D model, many copies drawn at once. Unknown pieces fall back to their own picture. - Karts:
 * the shop's 3D vehicles (kart, car, truck, moto, buggy, hotdog, scooter) in each racer's colour,
 * with each racer's own 3D character driving (hands on the wheel, leaning into turns, cheering),
 * wheels that spin and steer, lean, hop, squash and spin-outs. - Camera: chases behind, swings into
 * turns and drifts, lags a little, widens on boosts, shakes on hits.
 */
'use strict';
if (window.Kart3D) return;
// the same row of random numbers every time for the same seed, so a track always looks the same
const randomFrom = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (window.Kart3D = { on: true, ok: false, err: '' });
const LOOK = (V.look = {
  // the camera: how far back, how high, how wide (the big screen, a phone upright, a phone sideways)
  camBack: 3.15,
  camUp: 1.62,
  fovBigScreen: 54,
  camBackUpright: 3.7,
  camUpUpright: 2.0,
  fovUpright: 82,
  camBackSideways: 3.15,
  camUpSideways: 1.65,
  fovSideways: 60,
  // it looks this far ahead, follows this fast, and turns this far when I look back
  camAhead: 6,
  camLag: 7,
  lookBackAngle: 70,
  // things further away than this get soft
  blurFrom: 34,
  blurFull: 95,
  // how sharp the picture is, and below which height the words get smaller
  sharpness: 1,
  smallHudBelow: 600,
  // drivers drawn in full besides mine, the rest get a simple stand-in: alone, two and more on the big screen, a phone
  fullDrivers1: 5,
  fullDrivers2: 3,
  fullDrivers3: 1,
  fullDriverNear2: 18,
  fullDriversPhone: 3,
  // the road: engine units to meters, width, banked corners, hills, jumps
  unit: 1 / 500,
  roadWidth: 0.96,
  bank: 0.045,
  bankEdge: 1.6,
  hillHeight: 0.45,
  jumpHeight: 1.7,
  // things on the road
  coinSize: 0.72,
  coinUp: 0.5,
  boxSize: 0.58,
  boxUp: 0.62,
  shellSize: 1.25,
  snowflakes: 2200,
  sunDistance: 0.5,
  // the karts, and how each ride leans and bobs
  kartSize: 0.62,
  wheelRollMax: 0.42,
  rideFeel: {
    moto: { lean: 0.34, bob: 0.012, f: 9, pit: 0.004 },
    scooter: { lean: 0.26, bob: 0.014, f: 11, pit: 0.005 },
    truck: { lean: -0.05, bob: 0.05, f: 6, pit: 0.02 },
    buggy: { lean: -0.03, bob: 0.035, f: 8, pit: 0.015 },
    hotdog: { lean: -0.04, bob: 0.02, f: 5, pit: 0.012 },
    car: { lean: -0.02, bob: 0.008, f: 10, pit: 0.004 },
  },
  // the driver in the seat: legs below the rim are cut away
  driverSize: 1.06,
  seatBack: -0.2,
  seatBackHeight: 0.5,
  rim: 0.42,
  rideRim: { hotdog: 0.5, moto: -9, scooter: -9 },
  driverShift: { moto: [-0.36, 0], scooter: [-0.41, 0], hotdog: [-0.1, 0] },
  steeringTilt: 0.55,
  // arms on the wheel
  armX: -55,
  armZ: 68,
  armsOut: 40,
  forearmX: -35,
  forearmY: 45,
  rideArms: { car: -50 },
  bikePose: {
    moto: { th: -78, tz: 22, sh: 70, ft: -20, ux: -62, uz: 22, fx: -18, fy: 8, sp: 22, ch: 8, lean: 16 },
    scooter: { th: -82, tz: 12, sh: 80, ft: -10, ux: -58, uz: 18, fx: -20, fy: 8, sp: 8, ch: 4, lean: 12 },
  },
  // the camera for the small pictures of faces
  faceCamUp: 0.22,
  faceCamBack: 1.25,
});
let T = null,
  G3 = null,
  ren = null,
  scene = null,
  cam = null,
  boot = null,
  dead = false;
const TAU = Math.PI * 2,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, p) => a + (b - a) * p;

/* boot */
V.boot = function () {
  if (boot || dead) return boot;
  boot = (async () => {
    const g = window.Models3d
      ? await window.Models3d()
      : await import((window.models3dRoot || '/') + 'games/gn3d.js').then(m => (m.canWebGL() ? m.init() : null));
    if (!g) throw new Error('no 3D');
    G3 = g;
    T = g.T;
    SCREEN.gotModels(g);
    const canvas = document.createElement('canvas');
    ren = new T.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    SCREEN.gotRenderer(ren);
    ren.outputColorSpace = T.SRGBColorSpace;
    ren.setPixelRatio(1);
    ren.toneMapping = T.ACESFilmicToneMapping;
    ren.toneMappingExposure = 1.0;
    ren.localClippingEnabled = true;
    ren.shadowMap.enabled = true;
    ren.shadowMap.type = T.PCFSoftShadowMap;
    FIN = mkFin(ren, T);
    scene = Object.assign(new T.Scene(), SCREEN.scene);
    cam = new T.PerspectiveCamera(60, 1, 0.1, 2400);
    lightsUp();
    V.ok = true;
    return true;
  })().catch(e => {
    dead = true;
    V.err = String((e && e.message) || e);
    console.warn('kv3 off:', V.err);
    return false;
  });
  return boot;
};
let HEMI = null,
  SUN = null,
  AMB = null,
  FIN = null;
function lightsUp() {
  HEMI = new T.HemisphereLight(0xffffff, 0x6a7a5a, 1.5);
  scene.add(HEMI);
  SUN = new T.DirectionalLight(0xfff0d8, 2.45);
  SUN.position.set(-40, 80, -30);
  scene.add(SUN);
  scene.add(SUN.target);
  // real sun shadows near my kart: light, airy, blue-tinted (never black), like the Mini Golf finish
  SUN.castShadow = true;
  const sc0 = SUN.shadow.camera;
  sc0.left = sc0.bottom = -13;
  sc0.right = sc0.top = 13;
  sc0.near = 1;
  sc0.far = 320;
  SUN.shadow.bias = -0.0006;
  SUN.shadow.normalBias = 0.03;
  SUN.shadow.intensity = 0.8;
  SUN.shadow.radius = 3;
  SUN.shadow.mapSize.set(1024, 1024);
  AMB = new T.AmbientLight(0xffffff, 0.12);
  scene.add(AMB);
}
