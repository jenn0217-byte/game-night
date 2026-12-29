/* Connect 4: clouds behind the board, names and titles that fit */
window.connectFourClouds = function () {
  /* shared: shrink a game-bar title until it fits (min 14 px) instead of cutting it to "Connec..." */
  const fitTitle = () => {
    const element = document.querySelector('#view .bar.gbar h1, #view .bar h1');
    if (!element) return;
    element.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(element).fontSize) || 18;
    for (let i = 0; i < 8 && element.scrollWidth > element.clientWidth + 1 && fs > 14; i++) {
      fs = Math.max(14, fs - 1.5);
      element.style.fontSize = fs + 'px';
    }
  };
  const hueOf = c => {
    const match = String(c)
      .trim()
      .match(/^#?([0-9a-f]{6})$/i);
    if (!match) return null;
    const n = parseInt(match[1], 16),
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
  attempt(() => {
    if (navigator.vibrate && !navigator.vibrate.patternsSoftened) {
      const v0 = navigator.vibrate.bind(navigator);
      let last = -1e9;
      const v = function (p) {
        const now = performance.now(),
          on = Array.isArray(p) ? p.some(x => x > 0) : p > 0;
        if (on && now - last < 40) return true;
        if (on) last = now;
        return v0(p);
      };
      v.patternsSoftened = 1;
      navigator.vibrate = v;
    }
  });
  const boardState = G.c4;
  if (boardState) {
    boardState.ownSent = true;
    /* its own SENT pill in the HUD; no second white "Sent" pill on top */
    attempt(() => (LAYOUT.c4 = {})); // the game fits itself; the shared fitter only forced an extra layout
    const wonAt = {};

    boardState.afterFit = function (game) {
      const r = boardState.afterView(...arguments);
      requestAnimationFrame(fitTitle);
      const element = document.querySelector('#view .c4rig');
      if (element)
        document.documentElement.style.setProperty(
          '--c4Top',
          Math.round(element.getBoundingClientRect().top + 6) + 'px',
        );
      attempt(() => {
        const rig = document.querySelector('#view .c4rig');
        if (rig) {
          const style = getComputedStyle(document.documentElement),
            blue = ['--p1c', '--p2c'].some(v => {
              const hue = hueOf(style.getPropertyValue(v) || getComputedStyle(rig).getPropertyValue(v));
              return hue != null && hue >= 195 && hue <= 255;
            });
          rig.classList.toggle('c4alt', blue);
          const element = rig.closest('.c4scene');
          if (element) element.classList.toggle('c4altbg', blue);
        }
      });
      if (game && game.status === 'done' && !wonAt[game.id]) wonAt[game.id] = performance.now();
      return r;
    };
    /* (r3 #1, #4) the result pill waits for the winning disc to land; the landing frame gets its own "connect" sting and buzz */

    boardState.afterWin = function (game) {
      const r = boardState.afterFit(...arguments);
      if (game && game.status === 'done' && ui.g.c4anim) {
        const element = document.querySelector('#view .c4-cap');
        if (element) element.classList.add('c4wait');
      }
      return r;
    };
    window.connectFourHit = () => {
      const element = document.querySelector('#view .c4-cap.c4wait');
      if (element) {
        element.classList.remove('c4wait');
        element.classList.add('c4show');
      }
      const game = cur();
      if (!game || game.type !== 'c4' || game.status !== 'done') return;
      const won = game.winner === me,
        tie = game.winner === 'tie';
      if (tie) {
        playEffect('tok', { vol: 0.5 });
      } else {
        [0, 90, 180].forEach((d, i) =>
          setTimeout(() => {
            playEffect('plip', { vol: 0.55, pitch: won ? [1.2, 1.5, 1.8][i] : [1.1, 0.95, 0.8][i] });
          }, d),
        );
      }
      navigator.vibrate(tie ? [15] : won ? [30, 40, 30] : [40]);
    };
    /* the character card waits until the last disc has landed and the winning four has been on screen ~1.4 s */
    attempt(() => {
      holdResultCard('c4', game => {
        if (!game || game.status !== 'done' || route.screen !== 'game' || route.id !== game.id) return false;
        if (ui.g.c4anim) return true;
        const t = wonAt[game.id];
        return !t || performance.now() - t < 1400;
      });
      const tick = () => {
        attempt(() => {
          const game = cur();
          if (
            game &&
            game.type === 'c4' &&
            game.status === 'done' &&
            wonAt[game.id] &&
            performance.now() - wonAt[game.id] < 2600
          )
            setTimeout(() => {
              window.syncCharacterRow?.();
            }, 1450);
        });
      };

      boardState.after = function (game) {
        const r = boardState.afterWin(...arguments);
        if (game && game.status === 'done' && !boardState['_t' + game.id]) {
          boardState['_t' + game.id] = 1;
          tick();
        }
        return r;
      };
    });
  }
};
setTimeout(() => {
  try {
    window.connectFourClouds();
  } catch (error) {
    console.error('c4dom', error);
  }
}, 0);

/* scene classes for the CSS (instead of:has, which re-checks on every DOM change) */
window.connectFourClasses = function () {
  const view = document.getElementById('view');
  if (!view || view.classesAdded) return;
  view.classesAdded = 1;
  const body = document.body;
  const sync = () => {
    const element = view.querySelector('.c4scene');
    body.classList.toggle('gn-c4', !!element);
    if (element) {
      element.classList.toggle('norow', !element.querySelector(':scope>.row'));
      element.classList.toggle('c4altbg', !!element.querySelector('.c4rig.c4alt'));
    }
  };
  new MutationObserver(sync).observe(view, { childList: true });
  sync();
  const cs = () => {
    body.classList.toggle('gn-chres', !!body.querySelector(':scope>.chres'));
  };
  new MutationObserver(cs).observe(body, { childList: true });
  cs();
  /* give the card a way to show once a hold ends */
  if (!window.syncCharacterRow)
    window.syncCharacterRow = () => {
      attempt(() => {
        const g = cur();
        if (g && route.screen === 'game' && route.id === g.id) CH.resultMoment(g);
      });
    };
};
setTimeout(() => {
  try {
    window.connectFourClasses();
  } catch (error) {
    console.error('c4cls', error);
  }
}, 0);
