/*
 * Whether this phone can draw in 3D. Trying it out holds up the opening, so it is done once and remembered;
 * after a 3D picture that could not be drawn it is tried again at the next opening (app/character-pictures.js).
 */
window.canDraw3d = (() => {
  if (/[?&]no3d\b/.test(location.search)) return false;
  if (Saved.get('gn-3d') === '1') return true;
  try {
    const canvas = document.createElement('canvas'),
      gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    Saved.set('gn-3d', '1');
    return true;
  } catch (error) {
    report(error);
    return false;
  }
})();
