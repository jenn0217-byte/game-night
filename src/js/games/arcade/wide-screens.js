/* wide screens: the space beside an arcade game glows softly in the game's own colours (it was blank white or black) */
window.arcadeGlow = (canvas, t) => {
  try {
    const element = canvas.parentElement,
      state = element && element.closest('.cpstage');
    if (!state || canvas.turnedBy) return;
    let a = state.querySelector('#wkamb');
    const rect = element.getBoundingClientRect();
    if (rect.width >= innerWidth - 16 || rect.height < innerHeight * 0.6) {
      if (a) {
        a.remove();
        element.style.boxShadow = '';
      }
      return;
    }
    if (!a) {
      a = document.createElement('canvas');
      a.id = 'wkamb';
      a.width = 14;
      a.height = 22;
      a.setAttribute('aria-hidden', 'true');
      a.style.cssText =
        'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:0;pointer-events:none;image-rendering:auto';
      state.insertBefore(a, state.firstChild);
      if (getComputedStyle(element).position === 'static') element.style.position = 'relative';
      element.style.zIndex = 1;
      element.style.boxShadow = '0 0 0 3px rgba(255,255,255,.5),0 0 44px rgba(20,10,50,.4)';
    }
    if (a.drawnAt && t - a.drawnAt < 450) return;
    const ctx = a.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = a.drawnAt ? 0.45 : 1;
    a.drawnAt = t;
    ctx.drawImage(canvas, -1, -1, 16, 24);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.fillRect(0, 0, 14, 22);
  } catch (error) {
    report(error);
  }
};
