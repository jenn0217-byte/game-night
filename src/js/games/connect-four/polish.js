/* Connect 4 + Dominos cloud pass. Runs inside the app's main closure, installs after load. */
window.connectFourClouds = function () {
  /* shared: shrink a game-bar title until it fits (min 14 px) instead of cutting it to "Connec..." */
  const fitTitle = () => {
    const h = document.querySelector('#view .bar.gbar h1, #view .bar h1');
    if (!h) return;
    h.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(h).fontSize) || 18;
    for (let i = 0; i < 8 && h.scrollWidth > h.clientWidth + 1 && fs > 14; i++) {
      fs = Math.max(14, fs - 1.5);
      h.style.fontSize = fs + 'px';
    }
  };
  const hueOf = c => {
    const m = String(c)
      .trim()
      .match(/^#?([0-9a-f]{6})$/i);
    if (!m) return null;
    const n = parseInt(m[1], 16),
      r = ((n >> 16) & 255) / 255,
      g = ((n >> 8) & 255) / 255,
      b = (n & 255) / 255,
      mx = Math.max(r, g, b),
      mn = Math.min(r, g, b),
      d = mx - mn;
    if (d < 0.15) return null;
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
    return h;
  };
  /* one buzz per moment: a second vibrate call within 40 ms cancels the first on Android, so drop it */
  try {
    if (navigator.vibrate && !navigator.vibrate.patternsSoftened) {
      const v0 = navigator.vibrate.bind(navigator);
      let last = -1e9;
      const v = function (p) {
        const n = performance.now(),
          on = Array.isArray(p) ? p.some(x => x > 0) : p > 0;
        if (on && n - last < 40) return true;
        if (on) last = n;
        return v0(p);
      };
      v.patternsSoftened = 1;
      navigator.vibrate = v;
    }
  } catch (e) {
    report(e);
  }
  const T4 = G.c4;
  if (T4) {
    T4.ownSent = true;
    T4.tieCard = true; /* a draw gets the character card too */ /* its own SENT pill in the HUD; no second white "Sent" pill on top */
    try {
      LAYOUT.c4 = {};
    } catch (e) {
      report(e);
    } /* the game fits itself; the shared fitter only forced an extra layout */
    const win0 = {};
    const a0 = T4.after;
    T4.after = function (g) {
      const r = a0.apply(this, arguments);
      requestAnimationFrame(fitTitle);
      try {
        const rg = document.querySelector('#view .c4rig');
        if (rg)
          document.documentElement.style.setProperty('--c4Top', Math.round(rg.getBoundingClientRect().top + 6) + 'px');
      } catch (e) {
        report(e);
      }
      try {
        const rig = document.querySelector('#view .c4rig');
        if (rig) {
          const cs = getComputedStyle(document.documentElement),
            blue = ['--p1c', '--p2c'].some(v => {
              const h = hueOf(cs.getPropertyValue(v) || getComputedStyle(rig).getPropertyValue(v));
              return h != null && h >= 195 && h <= 255;
            });
          rig.classList.toggle('c4alt', blue);
          const sc = rig.closest('.c4scene');
          if (sc) sc.classList.toggle('c4altbg', blue);
        }
      } catch (e) {
        report(e);
      }
      if (g && g.status === 'done' && !win0[g.id]) win0[g.id] = performance.now();
      return r;
    };
    /* (r3 #1, #4) the result pill waits for the winning disc to land; the landing frame gets its own "connect" sting and buzz */
    const a2 = T4.after;
    T4.after = function (g) {
      const r = a2.apply(this, arguments);
      try {
        if (g && g.status === 'done' && ui.g.c4anim) {
          const c = document.querySelector('#view .c4-cap');
          if (c) c.classList.add('c4wait');
        }
      } catch (e) {
        report(e);
      }
      return r;
    };
    window.connectFourHit = () => {
      const c = document.querySelector('#view .c4-cap.c4wait');
      if (c) {
        c.classList.remove('c4wait');
        c.classList.add('c4show');
      }
      const g = cur();
      if (!g || g.type !== 'c4' || g.status !== 'done') return;
      const won = g.winner === me,
        tie = g.winner === 'tie';
      try {
        if (tie) {
          gnFx('tok', { vol: 0.5 });
        } else {
          [0, 90, 180].forEach((d, i) =>
            setTimeout(() => {
              try {
                gnFx('plip', { vol: 0.55, pitch: won ? [1.2, 1.5, 1.8][i] : [1.1, 0.95, 0.8][i] });
              } catch (e) {
                report(e);
              }
            }, d),
          );
        }
      } catch (e) {
        report(e);
      }
      try {
        navigator.vibrate && navigator.vibrate(tie ? [15] : won ? [30, 40, 30] : [40]);
      } catch (e) {
        report(e);
      }
    };
    /* the character card waits until the last disc has landed and the winning four has been on screen ~1.4 s */
    try {
      GNR.hold('c4', g => {
        if (!g || g.status !== 'done' || route.screen !== 'game' || route.id !== g.id) return false;
        if (ui.g.c4anim) return true;
        const t = win0[g.id];
        return !t || performance.now() - t < 1400;
      });
      const tick = () => {
        try {
          const g = cur();
          if (g && g.type === 'c4' && g.status === 'done' && win0[g.id] && performance.now() - win0[g.id] < 2600)
            setTimeout(() => {
              try {
                window.__chresSync && window.__chresSync();
              } catch (e) {
                report(e);
              }
            }, 1450);
        } catch (e) {
          report(e);
        }
      };
      const a1 = T4.after;
      T4.after = function (g) {
        const r = a1.apply(this, arguments);
        if (g && g.status === 'done' && !T4['_t' + g.id]) {
          T4['_t' + g.id] = 1;
          tick();
        }
        return r;
      };
    } catch (e) {
      report(e);
    }
  }
};
setTimeout(() => {
  try {
    window.connectFourClouds();
  } catch (e) {
    console.error('c4dom', e);
  }
}, 0);

/* scene classes for the CSS (instead of:has, which re-checks on every DOM change) */
window.connectFourClasses = function () {
  const v = document.getElementById('view');
  if (!v || v.classesAdded) return;
  v.classesAdded = 1;
  const B = document.body;
  const sync = () => {
    const c4 = v.querySelector('.c4scene');
    B.classList.toggle('gn-c4', !!c4);
    if (c4) {
      c4.classList.toggle('norow', !c4.querySelector(':scope>.row'));
      c4.classList.toggle('c4altbg', !!c4.querySelector('.c4rig.c4alt'));
    }
  };
  new MutationObserver(sync).observe(v, { childList: true });
  sync();
  let cOn = false;
  const cs = () => {
    const on = !!B.querySelector(':scope>.chres');
    B.classList.toggle('gn-chres', on);
    cOn = on;
  };
  new MutationObserver(cs).observe(B, { childList: true });
  cs();
  /* older shells (live v108): no card re-check hook; give the card a way to show once a hold ends */
  if (!window.__chresSync)
    window.__chresSync = () => {
      try {
        const g = cur();
        if (g && route.screen === 'game' && route.id === g.id) CH.resultMoment(g);
      } catch (e) {
        report(e);
      }
    };
};
setTimeout(() => {
  try {
    window.connectFourClasses();
  } catch (e) {
    console.error('c4cls', e);
  }
}, 0);
