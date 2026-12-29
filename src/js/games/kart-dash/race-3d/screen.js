// Kart Dash in 3D: what only the phone does. The big screen has its own file with the same names
const SCREEN = {
  big: false,
  scene: {},
  font: 'ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif',
  // lighter models: the same look, about half the download
  vehicles: 'veh/lite/',
  fadeNear: false,
  bannerW: 1.28,
  finishW: 1.32,
  turnSignY: 1.15,
  turnPostH: 0.9,
  turnSignX: x => x * 1.05,
  gotModels: useLightHair,
  gotRenderer(renderer) {
    renderer.debug.checkShaderErrors = false;
  },
  // true: the card that asks to turn the phone covers the race, nothing to draw yet
  beforeFrame({ G }) {
    if (!kartReady) V.prefetch();
    lastRaceFrame = performance.now();
    if (!G || G.hasStarted) return false;
    if (!(G.intro > 0 && turnCard(G))) {
      G.hasStarted = 1;
      closeTurn();
      return false;
    }
    G.intro = Math.max(G.intro, 2.5);
    if (!V.ok) V.boot();
    // the card shows at once, the 3D world is built behind it from the third frame on
    return !!CARD && (!V.ok || ++CARD.frames < 3);
  },
  frameStarts({ G }) {
    waitingDrivers.shift()?.();
    if (G?.hasStarted) window.race3dShownAt = performance.now();
  },
  keepFast: drawLighterWhenSlow,
  // the card is up and the race is not ready behind it: draw nothing
  waiting: () => !!CARD && !raceReady.done,
  sunShadow: () => !lighter.noShadow,
  sound: () => (SoundState.muted ? null : SoundState.context),
  makeDriver: ch => takeReadyDriver(ch) || G3.make(ch),
  // one driver a frame is put in its kart, so the picture never stands still
  myTurn: ready => new Promise(go => waitingDrivers.push(() => go(ready))),
  faceTarget() {},
  throwsShadow: () => true,
  lookDone() {},
  joinRacers() {},
  beforeRender() {},
  hud() {},
};
const waitingDrivers = [];
