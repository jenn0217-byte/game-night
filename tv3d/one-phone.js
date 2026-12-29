/* tells the shared screens that there is no big screen here: this phone draws everything itself */
'use strict';
L.onePhone = true;
window.models3dRoot = new URL('../c3d/', document.baseURI).href; // where the 3D characters are
L.connect = () => {};
L.fig = (seat, mood, cls) => `<div class="fig ${cls || ''} ${seat}">${L.full(seat, mood || '')}</div>`;

/* Inside the app: its Sound and Vibration settings count here too, and sound wakes up again after a call */
(() => {
  let app = null;
  attempt(() => {
    if (parent !== window && parent.followSoundSwitch) app = parent; // an older saved app does not have it yet
  });
  if (!app) return;
  app.followSoundSwitch(window);
  navigator.vibrate = pattern => app.navigator.vibrate(pattern);
  Object.defineProperty(L, 'muted', { get: () => app.SoundState.muted });

  /* a hit or a score can be felt, as in the app's other games, but not what another player did */
  const BUZZ_GAP = 300; // ms
  const me = new URLSearchParams(window.TV3DQ || window.G3DQ || window.TN3DQ).get('me') || 'p1';
  const playSound = L.sfx;
  let buzzedAt = -Infinity;
  L.sfx = (name, options = {}) => {
    playSound(name, options);
    const level = SoundKit.lv[SoundKit.name(name)],
      now = performance.now();
    if (!level || level === 'light' || (options.seat && options.seat !== me)) return;
    if (level === 'medium' && now - buzzedAt < BUZZ_GAP) return;
    buzzedAt = now;
    app.PhoneBuzz.play(level);
  };
})();
