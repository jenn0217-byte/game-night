/* Made by tools/one-phone-screens.js from public/ui/slow-screen.js. Do not edit here. */
/*
 * Counts pictures a second and draws a little less when a screen can't keep up: first without the
 * corner shadows, then with shadows every other picture, then smaller, and at last without the finish.
 * It remembers the step for this game. Call eachFrame() before every picture.
 * ownShadows: this scene redraws its shadows every picture, or every third one when pictures come slowly.
 */
'use strict';
function watchSpeed(R, { ownShadows = false } = {}) {
  const KEY = 'gfw-' + ((window.L && L.state && L.state.key) || location.search.slice(0, 24)),
    upright = innerWidth < 900 && innerHeight > innerWidth;
  let step = Math.max(upright ? 1 : 0, +(Visit.get(KEY) || 0)),
    tick = 0,
    drawn = -1,
    count = 0,
    since = 0,
    began = 0,
    fullRatio = 0,
    hasShadows = false,
    usual = 16, // ms between pictures
    last = 0;
  (function next() {
    if (R.isDisposed) return;
    tick++;
    requestAnimationFrame(next);
  })();

  function measure() {
    const now = performance.now();
    if (!began) began = now;
    if (now - began < 7000 || document.hidden) {
      since = now;
      count = 0;
    } else if (now - since > 3000) {
      const perSecond = (count * 1000) / (now - since);
      if (now - since < 5000 && perSecond < 40 && (step < 3 || (step < 4 && perSecond < 24))) {
        step++;
        began = now - 5500;
        Visit.set(KEY, step);
      }
      since = now;
      count = 0;
    }
  }

  return {
    /* the most a scene may show now: see look.level in shine.js */
    level: most => (step >= 4 ? 0 : step >= 1 ? Math.min(1, most) : most),
    eachFrame() {
      if (drawn === tick) return; // a scene can be drawn more than once for one picture
      drawn = tick;
      count++;
      measure();
      if (step >= 3 && !fullRatio) {
        fullRatio = R.getPixelRatio();
        R.setPixelRatio(Math.max(0.5, fullRatio * 0.82));
      }
      if (ownShadows) {
        const now = performance.now();
        usual = usual * 0.95 + Math.min(120, now - (last || now)) * 0.05;
        last = now;
        R.shadowMap.autoUpdate = false;
        R.shadowMap.needsUpdate = usual < 21 || tick % 3 === 1;
        return;
      }
      R.shadowMap.autoUpdate = step < 2;
      if (step >= 2) R.shadowMap.needsUpdate = !(tick & 1) || !hasShadows;
      hasShadows = true;
    },
  };
}

/* the finish for the toy-like games: softer corner shadows, no sharpening. See shine.js. */
function addToyShine(R, T, scene, { far, ownShadows }) {
  const speed = watchSpeed(R, { ownShadows });
  return addShine(R, T, scene, {
    far,
    glow: 0.12,
    sharp: 0,
    cornerSize: 0.16,
    cornerDepth: 1,
    matchLights: true,
    level: () => speed.level(2),
    eachFrame: speed.eachFrame,
  });
}
