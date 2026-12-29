/*
 * A phone gets warm when a 3D game draws sixty pictures a second while everybody is thinking.
 * After some quiet seconds (no finger, no new move, nothing that changes in the game) it draws thirty,
 * and the first touch or move brings back all sixty at once.
 * The game page says quiet.stir() when something happens. Loaded before every other script that draws.
 */
(function () {
  'use strict';
  const QUIET_AFTER = 10000, // the longest throw, roll or camera flight takes less
    HALF_RATE = 30; // ms: every second picture of a 60 Hz phone, every fourth of a 120 Hz one
  /* games where the players take turns; in the others something always moves */
  const TAKES_TURNS =
    /^(tvbowl|tvcorn|tvskee|tvarch|tvdarts|tvgolf|tvclue|mystery|tvlife|tvcandy|tvsorry|tvc4|tvttt|tvuttt|tvrps|tvmanc|once|tvws|tvwho|tvbingo|tvfish|tvdom|tvhang|tvsea|tvdg|draw|tvcup)$/;
  const game =
    new URLSearchParams(window.TV3DQ || location.search).get('g') ||
    (/golf3d/.test(document.baseURI) ? 'tvgolf' : /tennis3d/.test(document.baseURI) ? 'tvtennis' : 'tvbowl');
  const clock = performance.now.bind(performance),
    draw = window.requestAnimationFrame.bind(window),
    stop = window.cancelAnimationFrame.bind(window),
    waiting = new Map();
  let stirred = clock(),
    drawn = 0,
    fingers = 0,
    next = 0;

  const isQuiet = () => !fingers && clock() - stirred > QUIET_AFTER;
  const stir = () => {
    stirred = clock();
  };

  if (TAKES_TURNS.test(game)) {
    window.requestAnimationFrame = callback => {
      const id = --next;
      const run = time => {
        if (time !== drawn && time - drawn < HALF_RATE && isQuiet()) return waiting.set(id, draw(run));
        drawn = time;
        waiting.delete(id);
        callback(time);
      };
      waiting.set(id, draw(run));
      return id;
    };
    window.cancelAnimationFrame = id => {
      stop(waiting.get(id) ?? id);
      waiting.delete(id);
    };
    const touch = change => e => {
      fingers = e.touches ? e.touches.length : Math.max(0, fingers + change);
      stir();
    };
    const listen = (kind, act) => addEventListener(kind, act, { capture: true, passive: true });
    listen('touchstart', touch(0));
    listen('touchend', touch(0));
    listen('touchcancel', touch(0));
    listen('pointerdown', stir);
    listen('pointermove', stir);
    listen('keydown', stir);
  }
  window.quiet = { stir, isQuiet };
})();
