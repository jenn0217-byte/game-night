/*
 * Kart Dash in 3D: when a phone draws fewer than 25 pictures a second the race gets lighter, step by
 * step: no sun shadows, fewer full drivers, a less sharp picture. Colors never change.
 * The step is remembered for this visit.
 */
const TOO_SLOW = 40;
const lighter = { step: -1, times: [], since: 0, last: 0, changed: 0, noShadow: false, removing: false, full: null };
function setLighter(step) {
  if (!lighter.full) lighter.full = { sharp: LOOK.sharpness, drivers: LOOK.fullDriversPhone };
  lighter.step = step;
  LOOK.fullDriversPhone = step >= 3 ? 1 : step >= 2 ? Math.min(2, lighter.full.drivers) : lighter.full.drivers;
  LOOK.sharpness = lighter.full.sharp * (step >= 3 ? 0.65 : step >= 2 ? 0.8 : 1);
}
// the race without shadows is made ready first, so the picture does not stop when they go
function removeShadows() {
  lighter.removing = true;
  const gone = () => {
    lighter.noShadow = true;
  };
  setTimeout(gone, 6000);
  SUN.castShadow = false;
  compileRace().then(gone);
}
function compileRace() {
  try {
    return Promise.resolve(ren.compileAsync?.(scene, cam)).catch(() => {});
  } catch (error) {
    return Promise.resolve();
  }
}
function drawLighterWhenSlow(notNow) {
  const now = performance.now(),
    { times } = lighter;
  if (lighter.step < 0) {
    setLighter(+(Visit.get('gn-kvlite') || 0) || 0);
    lighter.noShadow = lighter.step >= 1;
  }
  if (lighter.step >= 1 && !lighter.noShadow && !lighter.removing) removeShadows();
  if (notNow || document.hidden) {
    lighter.last = lighter.since = 0;
    return;
  }
  if (!lighter.since) lighter.since = now;
  if (lighter.last) times.push(now - lighter.last);
  if (times.length > 90) times.shift();
  lighter.last = now;
  if (lighter.step >= 3 || now - lighter.since < 3000 || now - lighter.changed < 2500 || times.length < 45) return;
  const middle = times.slice(-45).sort((a, b) => a - b)[22];
  if (middle <= TOO_SLOW) return;
  lighter.changed = now;
  times.length = 0;
  setLighter(lighter.step + 1);
  Visit.set('gn-kvlite', lighter.step);
}
