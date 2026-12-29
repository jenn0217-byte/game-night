/* wide screens: the space beside an arcade game glows softly in the game's own colours (it was blank white or black) */
window.arcadeGlow = (cv, t) => {
  try {
    const h = cv.parentElement,
      st = h && h.closest('.cpstage');
    if (!st || cv.turnedBy) return;
    let a = st.querySelector('#wkamb');
    const r = h.getBoundingClientRect();
    if (r.width >= innerWidth - 16 || r.height < innerHeight * 0.6) {
      if (a) {
        a.remove();
        h.style.boxShadow = '';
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
      st.insertBefore(a, st.firstChild);
      if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
      h.style.zIndex = 1;
      h.style.boxShadow = '0 0 0 3px rgba(255,255,255,.5),0 0 44px rgba(20,10,50,.4)';
    }
    if (a.drawnAt && t - a.drawnAt < 450) return;
    const c = a.getContext('2d');
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.globalAlpha = a.drawnAt ? 0.45 : 1;
    a.drawnAt = t;
    c.drawImage(cv, -1, -1, 16, 24);
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.05)';
    c.fillRect(0, 0, 14, 22);
  } catch (e) {
    report(e);
  }
};
