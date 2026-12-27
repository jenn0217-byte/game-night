(() => {
  const R = ARC.rock;
  if (!R) return;
  const BG = new Image();
  if ((window.GameArt || {}).bg_rock) BG.src = GameArt.bg_rock;
  R.rules = [
    'Highest score wins',
    'Tap the colored fret when its note reaches the line.',
    'PERFECT 300, GREAT 150, GOOD 50, times your multiplier.',
    'Every 10 notes in a row adds 1x, up to 4x. A miss drops it back.',
    'Miss too many and the crowd boos you off stage.',
  ];
  R.geo = function (S, u, l) {
    const H = S.H,
      top = H * 0.36,
      st = H - 22,
      p = 1 - u,
      y = top + (st - top) * p * p,
      w = 0.28 + 0.72 * p * p,
      x = 50 + (l - 2) * 17.5 * w;
    return [x, y, w];
  };
  R.mult = S => Math.min(4, 1 + Math.floor(S.combo / 10));
  R.hud = S => `${R.mult(S)}x${S.combo > 2 ? ' · ' + S.combo + ' streak' : ''}`;
})();
