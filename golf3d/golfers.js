/* the 3D golfers come in once the course is on the screen, so the course shows sooner */
'use strict';
setTimeout(() => {
  const script = document.createElement('script');
  script.src = '../tv3d/gn3dgames.js';
  document.body.appendChild(script);
}, 1500);
