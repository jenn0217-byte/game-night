/* Word Search: staged open + warm-up */
(() => {
  const WSF = (window.WSF = {});
  function fake() {
    const o = ui.opt.ws || {},
      d = WS_DIFF[o.diff] ? o.diff : 'med',
      n = (WS_DIFF[d] && WS_DIFF[d].n) || 10;
    const A = 'ETAOINSHRDLUCMWFGYPBVK';
    let L = '';
    for (let i = 0; i < n * n; i++) L += A[(i * 7 + ((i / n) | 0) * 3) % A.length];
    const words = ['HEDGEHOG', 'PENGUIN', 'TURTLE', 'KITTEN', 'PUPPY', 'LLAMA', 'BUNNY', 'FOX'].map((w, i) => ({
      w: w.slice(0, n),
      r: i % n,
      c: 0,
      dr: 0,
      dc: 1,
    }));
    return {
      id: 'gnwarm0',
      type: 'ws',
      status: 'active',
      winner: null,
      by: me,
      createdAt: now(),
      updatedAt: now(),
      theme: 'zoo',
      auto: false,
      size: d,
      diff: d,
      mode: 'race',
      timer: 0,
      gate: 1,
      startAt: null,
      endsAt: null,
      ready: {},
      hints: {},
      custom: '',
      n,
      letters: L,
      words,
      found: {},
      ft: {},
      sf: { p1: {}, p2: {} },
      times: { p1: {}, p2: {} },
    };
  }
  /* the measured fit (first game at a screen size) waits until the HUD and the chips are on the page (stage.at[2]) */

  around(wsFit, (next, ...args) => {
    try {
      const R = window.GNSTG && GNSTG.run;
      if (R && R.k === 'ws' && !R.fitNow) {
        R.fit = 1;
        return;
      }
    } catch (e) {
      report(e);
    }
    return next(...args);
  });
  /* the after-hook (faces, timers, warm-ups) and the fit run in frames of their own under the cover */
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    try {
      const R = window.GNSTG && GNSTG.run;
      if (R && R.inGo && R.k === 'ws') {
        R.aft = 1;
        return;
      }
    } catch (e) {
      report(e);
    }
    return after0.apply(this, arguments);
  };
  /* Rematch (card or HUD), Open rematch, Join rematch: the same staged open from inside the game */
  document.addEventListener(
    'click',
    e => {
      try {
        const t = e.target && e.target.closest && e.target.closest('[data-act]');
        if (!t || t.disabled) return;
        const a = t.dataset.act;
        const g = cur();
        if (!g || g.type !== 'ws' || route.screen !== 'game' || !window.GNSTG) return;
        if (
          (a === 'rematch' && t.closest('body>.chres')) ||
          (a === 'ws-again' && t.closest('#view .wgw.ws')) ||
          (a === 'open' && t.closest('#view .wgw.ws') && t.dataset.id && t.dataset.id !== g.id)
        ) {
          if (GNSTG.begin('ws', true)) WSF.inT = performance.now();
        }
      } catch (e) {
        report(e);
      }
    },
    true,
  );
  /* the tap on Race / Speed: the cover starts now, the grid is made in the next frame */
  const act0 = G.ws.act;
  G.ws.act = function (a, t, g) {
    if (a === 'ws-play' && window.GNSTG && route.screen === 'home' && ui.modal === 'new-ws') {
      const o = ui.opt.ws || {};
      let ok = true;
      try {
        if (o.theme === 'custom' && wsParseCustom(o.custom || '').ok.length < 3) ok = false;
      } catch (_) {
        ok = false;
      }
      try {
        const b = document.activeElement;
        if (b && b !== document.body && b.blur) b.blur();
      } catch (e) {
        report(e);
      }
      if (ok && GNSTG.begin('ws')) {
        const self = this,
          args = arguments;
        return new Promise(res => {
          requestAnimationFrame(() =>
            setTimeout(() => {
              let r;
              try {
                r = act0.apply(self, args);
              } catch (e) {
                report(e);
              }
              Promise.resolve(r).then(
                () => {
                  if (GNSTG.pre && !GNSTG.wait && !GNSTG.run) GNSTG.cancel();
                },
                () => GNSTG.cancel(),
              );
              Promise.resolve(r).then(res, res);
            }, 0),
          );
        });
      }
    }
    return act0.apply(this, arguments);
  };
  G.ws.stage = {
    n: 4,
    bg: 'linear-gradient(180deg,#1A7F62,#0F5E49) #1A7F62',
    warmSheet: true,
    /* the rematch link on the old game */
    beforeGo(old, g2) {
      try {
        const og = games.find(x => x.id === old);
        if (g2 && og && g2.rematchOf === old && g2.by === me && !(og.rematch && og.rematch.id))
          store.update(old, { rematch: { id: g2.id, by: me } });
      } catch (e) {
        report(e);
      }
    },
    steps: [
      (g, R) => {
        if (R.aft) {
          R.aft = 0;
          try {
            if (g && document.querySelector('#view>.wgw.ws')) G.ws.after(g);
          } catch (e) {
            report(e);
          }
        }
      },
    ],
    /*
     * the fit measures the HUD and the chips: only once both are on the page (measured while they
     * were display:none, the first
     *     board of a session came out 217 px at 375x560 instead of 319, and that wrong number is kept
     *     per screen size). It runs before
     *     the board's letters and card are switched on, so they are laid out once, at the fitted size
     */
    at: {
      2: [
        (g, R) => {
          R.fitNow = 1;
          if (R.fit) {
            R.fit = 0;
            try {
              wsFit();
            } catch (e) {
              report(e);
            }
          }
        },
      ],
    },
    warm() {
      const keep = ui.g;
      ui.g = {};
      try {
        return G.ws.view(fake());
      } finally {
        ui.g = keep;
      }
    },
  };
})();

/* Word Search leftovers */
(() => {
  const WSG = (window.WSG = window.WSG || {});
  /*
   * 3. Resign beside the nudge button. In a Speed game, once my own copy is done and the other player
   * has not finished, the hosted app shows the nudge button in the bar and q72 leaves the flag out
   * (no room). Resign is then one tap away in the HUD, under WAITING FOR...: the flag button (44 px,
   * same icon) that opens the same confirm card.
   */
  const flagHud =
    '<button class="wsflag wsflagh" data-act="ws-flag" aria-label="Resign" aria-haspopup="dialog"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M5 2.6v15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5.6 3.6h9.2l-2.3 3.4 2.3 3.4H5.6z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button>';
  const view0 = G.ws.view;
  G.ws.view = function (g) {
    let h = view0.apply(this, arguments);
    try {
      if (g && g.type === 'ws' && g.status === 'active' && g.mode === 'speed' && !practice && me) {
        const t = g.times || {},
          mt = t[me] || {},
          ot = t[other(me)] || {};
        if (mt.end && !ot.end && nudgeBtn() && h.indexOf('wsflagh') < 0) {
          const a = '<div class="wgmid"><span class="wgcap">Waiting for ';
          const k = h.indexOf(a);
          if (k >= 0) {
            const e = h.indexOf('</div>', k);
            if (e > k) {
              h = h.slice(0, k) + '<div class="wgmid wsfh">' + h.slice(k + 19, e) + flagHud + h.slice(e);
            }
          }
        }
      }
    } catch (e) {
      report(e);
    }
    return h;
  };
})();
