/*
 * one win sound: a won game's result card plays the Lavi Games win tune (the same tune as the TV's
 * win, its big finish) instead of the small synth chord. Runs in the app's main scope so it can wrap
 * gnSfx itself.
 */
(() => {
  let AC = null,
    BUF = null,
    last = 0,
    hushUntil = 0,
    pass = 0;
  const B64 = 'data:audio/mpeg;base64,@s8';
  const ac = () => {
    if (!AC)
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        report(e);
      }
    if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
    return AC;
  };
  document.addEventListener(
    'pointerdown',
    () => {
      const a = ac();
      if (a && !BUF) {
        try {
          const b = Uint8Array.from(__gatob(B64.slice(B64.indexOf(',') + 1)), c => c.charCodeAt(0)).buffer;
          a.decodeAudioData(
            b,
            x => {
              BUF = x;
            },
            () => {},
          );
        } catch (e) {
          report(e);
        }
      }
    },
    { passive: true },
  );
  const muted = () => {
    try {
      if (window.GN_SND && GN_SND.muted) return !!(typeof GN_SND.muted === 'function' ? GN_SND.muted() : GN_SND.muted);
    } catch (e) {
      report(e);
    }
    try {
      return localStorage.getItem('gn-mute') === '1';
    } catch (_) {
      return false;
    }
  };
  const sting = () => {
    const a = ac(),
      n = performance.now();
    if (!a || !BUF || n - last < 4000 || muted()) return false;
    last = n;
    hushUntil = n + 2500;
    const s = a.createBufferSource(),
      g = a.createGain();
    g.gain.value = 0.85;
    s.buffer = BUF;
    s.connect(g).connect(a.destination);
    s.start();
    return true;
  };
  const card = n => {
    if (n.nodeType !== 1 || !n.classList || !n.classList.contains('chres') || n.winTuneOn) return;
    n.winTuneOn = 1;
    const cap = n.querySelector('.chrescap');
    if (cap && cap.classList.contains('win')) sting();
  };
  const wrapS = () => {
    try {
      if (typeof gnSfx === 'function' && !gnSfx.winTuneOn) {
        const f = gnSfx,
          w = function (k) {
            if (k === 'win' && !pass) {
              if (performance.now() < hushUntil) return;
              const a = arguments,
                t = this;
              setTimeout(() => {
                if (performance.now() < hushUntil) return;
                pass = 1;
                try {
                  f.apply(t, a);
                } finally {
                  pass = 0;
                }
              }, 350);
              return;
            }
            return f.apply(this, arguments);
          };
        w.winTuneOn = 1;
        gnSfx = w;
        window.gnSfx = w;
      }
    } catch (e) {
      report(e);
    }
  };
  const go = () => {
    wrapS();
    setTimeout(wrapS, 1500);
    setTimeout(wrapS, 5000);
    try {
      new MutationObserver(ms => {
        for (const m of ms) m.addedNodes.forEach(card);
      }).observe(document.body, { childList: true });
    } catch (e) {
      report(e);
    }
  };
  if (document.readyState === 'complete') go();
  else addEventListener('load', go);
  window.UNI4P = { sting, v: 1 };
})();
