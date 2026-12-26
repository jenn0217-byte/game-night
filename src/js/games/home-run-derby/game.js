/* Home Run Derby v3: swing the bat with a swipe. Timing aims it, swipe speed is power, swiping up lifts it. */
(() => {
  const D = ARC.derby;
  if (!D) return;
  D.blurb = 'Hold to wind up, let go to swing. Ten pitches.';
  try {
    G.derby.blurb = D.blurb;
  } catch (e) {
    report(e);
  }
  D.newPitch = function (S) {
    const r = S.rnd,
      kind = S.n < 3 ? 's' : r() < 0.3 ? 'c' : r() < 0.45 ? 'f' : 's',
      dur = S.n < 3 ? 1.4 : kind === 'f' ? 0.95 : kind === 'c' ? 1.5 : 1.15;
    S.pitch = { t: 0, wu: 0.5, dur, kind, x: (r() - 0.5) * 5, swung: 0 };
  };
  D.swing = function (S, v, lift) {
    const P = S.pitch;
    if (!P || P.swung || P.wu > 0 || S.hit) return;
    P.swung = 1;
    S.swingT = S.t;
    const e = P.t - P.dur,
      W = S.n < 3 ? 0.27 : 0.21;
    try {
      gnFx('whoosh', { vol: 0.5 });
    } catch (e) {
      report(e);
    }
    if (Math.abs(e) < W) {
      const q = 1 - Math.abs(e) / W,
        pw = Math.max(0.45, Math.min(1, v / 230)),
        lf = lift < -0.3 ? 0.5 : lift < -0.05 ? 0.8 : 1,
        dist = Math.round((120 + q * 230 + pw * 110) * lf + S.rnd() * 12),
        ang = Math.max(-40, Math.min(40, (-e / W) * 36 + (S.rnd() - 0.5) * 6));
      S.hit = { dist, ang, t: 0, hr: dist >= 300, q };
      P.done = 1;
      arcPop(S, q > 0.8 ? 'PERFECT!' : e < 0 ? 'EARLY' : 'LATE', 50, S.H * 0.72, q > 0.8 ? '#FFD60A' : '#fff', q > 0.8);
      try {
        gnFx('clack', { pitch: 0.9 + q * 0.4 });
        gnImpact(dist >= 300 ? 'win' : 'light');
      } catch (e) {
        report(e);
      }
    } else {
      S.miss = S.t;
      arcPop(S, e < 0 ? 'TOO EARLY' : 'TOO LATE', 50, S.H * 0.72, '#fff');
    }
  };
})();
