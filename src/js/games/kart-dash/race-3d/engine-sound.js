/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/engine-sound.js. Do not edit here. */
// Kart Dash in 3D: engine and wind
// engine note with gears: pitch climbs through 3 gears, dips on each shift, whines higher on a boost
V.eng = function (G, d, pct, off, dt) {
  const s = (G.engineShake = G.engineShake || { g: 0, sh: 0 }),
    GE = [0, 0.34, 0.64, 1.02];
  let g = 0;
  while (g < 2 && pct >= GE[g + 1]) g++;
  if (g > s.g && !off) s.sh = 0.16;
  s.g = g;
  s.sh = Math.max(0, s.sh - dt);
  const loc = clamp((pct - GE[g]) / (GE[g + 1] - GE[g]), 0, 1);
  let f = 50 + g * 15 + loc * (64 - g * 10);
  if (s.sh > 0) f *= 1 - 0.2 * (s.sh / 0.16);
  if (d.boost > 0) f += 30;
  if (off) f -= 10;
  if (d.spin > 0) f -= 20;
  return [f, 560 + pct * 1300 + (d.boost > 0 ? 650 : 0) + (s.sh > 0 ? -250 : 0)];
};
// a soft whoosh when a kart passes close by (or I pass it)
function whoosh(up) {
  try {
    const A = SCREEN.sound();
    if (!A || A.state !== 'running') return;
    const t = A.currentTime,
      n = (A.sampleRate * 0.6) | 0,
      b = A.createBuffer(1, n, A.sampleRate),
      ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const src = A.createBufferSource();
    src.buffer = b;
    const f = A.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(up ? 500 : 1500, t);
    f.frequency.exponentialRampToValueAtTime(up ? 1500 : 450, t + 0.5);
    const g = A.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);
    src.connect(f).connect(g).connect(A.destination);
    src.start(t);
    src.stop(t + 0.6);
  } catch (error) {
    report(error);
  }
}
// HUD scale for a short, wide race view (phone landscape): keep the HUD as if the view were ~620 tall
V.hudK = function (VW, VH, S) {
  if (!V.ok || dead || SCREEN.big) return 1;
  return VH < LOOK.smallHudBelow ? Math.max(0.45, VH / LOOK.smallHudBelow) : 1;
};
// warm up early: the 3D module + this track while the intro plays
V.warm = function () {
  V.boot();
};
// words off the race screen while the 3D view runs
window.kartWordsHidden = () => !!(V.ok && !dead);
