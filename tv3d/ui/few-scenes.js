/* Made by tools/one-phone-screens.js from public/ui/few-scenes.js. Do not edit here. */
/*
 * A browser keeps only a few 3D pictures at once. Each game that makes one says so here; when there
 * are three or more, the one that has been off the screen longest (20 s at least) is let go.
 * canvas() gives its canvas; forget() clears the game's own variables and returns the renderer.
 */
'use strict';
function keepFewScenes(canvas, forget) {
  window.lookQueue = window.lookQueue || [];
  window.lookQueue.push({ canvas, forget, seen: 0 });
  window.lookTimer =
    window.lookTimer ||
    setInterval(() => {
      const now = performance.now(),
        open = [];
      for (const scene of window.lookQueue) {
        const cv = scene.canvas();
        if (!cv) {
          scene.seen = 0;
          continue;
        }
        if (cv.isConnected || !scene.seen) scene.seen = now;
        open.push(scene);
      }
      if (open.length < 3) return;
      const oldest = open.sort((a, b) => a.seen - b.seen)[0];
      if (now - oldest.seen < 20000 || oldest.canvas().isConnected) return;
      oldest.seen = 0;
      const renderer = oldest.forget();
      renderer.dispose();
      renderer.forceContextLoss();
    }, 3000);
}
