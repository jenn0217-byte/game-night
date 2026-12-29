/* Word Search: staged open + warm-up */
(() => {
  const WordSearchWarmUp = (window.WSF = {});
  function fake() {
    const o = ui.opt.ws || {},
      d = WORD_SEARCH_LEVELS[o.diff] ? o.diff : 'med',
      n = (WORD_SEARCH_LEVELS[d] && WORD_SEARCH_LEVELS[d].n) || 10;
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

  around(fitWordSearch, (next, ...args) => {
    try {
      const R = window.StagedOpen && StagedOpen.run;
      if (R && R.k === 'ws' && !R.fitNow) {
        R.fit = 1;
        return;
      }
    } catch (error) {
      report(error);
    }
    return next(...args);
  });
  /* the after-hook (faces, timers, warm-ups) and the fit run in frames of their own under the cover */
  /* Rematch (card or HUD), Open rematch, Join rematch: the same staged open from inside the game */
  document.addEventListener(
    'click',
    event => {
      const target = event.target && event.target.closest && event.target.closest('[data-act]');
      if (!target || target.disabled) return;
      const act = target.dataset.act;
      const g = cur();
      if (!g || g.type !== 'ws' || route.screen !== 'game' || !window.StagedOpen) return;
      if (
        (act === 'rematch' && target.closest('body>.chres')) ||
        (act === 'ws-again' && target.closest('#view .wgw.ws')) ||
        (act === 'open' && target.closest('#view .wgw.ws') && target.dataset.id && target.dataset.id !== g.id)
      ) {
        if (StagedOpen.begin('ws', true)) WordSearchWarmUp.inT = performance.now();
      }
    },
    true,
  );
  /* the tap on Race / Speed: the cover starts now, the grid is made in the next frame */
  const act0 = G.ws.act;
  G.ws.act = function (action, t, game) {
    if (action === 'ws-play' && window.StagedOpen && route.screen === 'home' && ui.modal === 'new-ws') {
      const o = ui.opt.ws || {};
      let ok = true;
      try {
        if (o.theme === 'custom' && wsParseCustom(o.custom || '').ok.length < 3) ok = false;
      } catch (_) {
        ok = false;
      }
      const focused = document.activeElement;
      if (focused && focused !== document.body && focused.blur) focused.blur();
      if (ok && StagedOpen.begin('ws')) {
        const self = this,
          args = arguments;
        return new Promise(res => {
          requestAnimationFrame(() =>
            setTimeout(() => {
              let r;
              attempt(() => (r = act0.apply(self, args)));
              Promise.resolve(r).then(
                () => {
                  if (StagedOpen.pre && !StagedOpen.wait && !StagedOpen.run) StagedOpen.cancel();
                },
                () => StagedOpen.cancel(),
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
      attempt(() => {
        const game = games.find(game => game.id === old);
        if (g2 && game && g2.rematchOf === old && g2.by === me && !(game.rematch && game.rematch.id))
          store.update(old, { rematch: { id: g2.id, by: me } });
      });
    },
    steps: [
      (game, R) => {
        if (R.aft) {
          R.aft = 0;
          attempt(() => {
            if (game && document.querySelector('#view>.wgw.ws')) G.ws.after(game);
          });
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
        (game, R) => {
          R.fitNow = 1;
          if (R.fit) {
            R.fit = 0;
            attempt(() => fitWordSearch());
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
  /*
   * 3. Resign beside the nudge button. In a Speed game, once my own copy is done and the other player
   * has not finished, the hosted app shows the nudge button in the bar and q72 leaves the flag out
   * (no room). Resign is then one tap away in the HUD, under WAITING FOR...: the flag button (44 px,
   * same icon) that opens the same confirm card.
   */
  const FLAG_BUTTON =
    '<button class="wsflag wsflagh" data-act="ws-flag" aria-label="Resign" aria-haspopup="dialog"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M5 2.6v15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5.6 3.6h9.2l-2.3 3.4 2.3 3.4H5.6z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button>';
  wordSearchOnHtml((html, game) => {
    if (game.type !== 'ws' || game.status !== 'active' || game.mode !== 'speed' || practice || !me) return html;
    const times = game.times || {},
      mine = times[me] || {},
      theirs = times[other(me)] || {};
    if (!mine.end || theirs.end || !nudgeButton() || html.includes('wsflagh')) return html;
    const from = html.indexOf('<div class="wgmid"><span class="wgcap">Waiting for '),
      to = html.indexOf('</div>', from);
    if (from < 0 || to < 0) return html;
    return html.slice(0, from) + '<div class="wgmid wsfh">' + html.slice(from + 19, to) + FLAG_BUTTON + html.slice(to);
  });
})();
