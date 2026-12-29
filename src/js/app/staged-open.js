/* shell: staged game open + launch warm-up (opt-in: G[key].stage) */
(() => {
  const openingStages = (window.StagedOpen = { runs: 0, log: [] });
  const clock = () => performance.now();
  const nextFrame = fn => {
    let d = 0;
    const go = () => {
      if (d) return;
      d = 1;
      fn();
    };
    requestAnimationFrame(go);
    setTimeout(go, 140);
  };
  const mark = s => {
    attempt(() => {
      if (openingStages.log.length < 200) openingStages.log.push([s, Math.round(clock())]);
    });
  };
  let lastTouch = 0;
  const STAGE_CLASSES = ['gnstg', 'gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'gs6'];
  /* renders: none on Home while the new game is on its way, none under the cover except the one the open makes */

  around(render, (next, ...args) => {
    try {
      if (openingStages.wait && route.screen === 'home') return;
      const R = openingStages.run;
      if (R) {
        if (R.inGo) {
          ui.enter = false;
          ui.navDir = 0;
          ui.zoomFrom = null;
        } else {
          R.pend = 1;
          return;
        }
      }
    } catch (error) {
      report(error);
    }
    return next(...args);
  });

  /* which staged game is this go for: a start sheet of a staged game on Home, or a tap that began a staged rematch in a game */
  function want(id) {
    try {
      if (openingStages.run || openingStages.warmOn || !me) return null;
      if (route.screen === 'home' && !ui.modal) {
        const game = games.find(game => game.id === id),
          T0 = game && G[game.type];
        if (T0 && T0.stage && T0.stage.home && !T0.stage.off) return { k: game.type, T: T0, inGame: 0, home: 1 };
      }
      if (route.screen === 'home' && ui.modal && ui.modal.indexOf('new-') === 0) {
        const k = ui.modal.slice(4),
          T = G[k];
        return T && T.stage && !T.stage.off ? { k, T, inGame: 0 } : null;
      }
      const pre = openingStages.pre;
      if (pre && pre.inGame && route.screen === 'game' && route.id !== id) {
        const T = G[pre.k];
        return T && T.stage && !T.stage.off ? { k: pre.k, T, inGame: 1, from: route.id } : null;
      }
    } catch (error) {
      report(error);
    }
    return null;
  }
  const goPlain = instead(go, function (id) {
    const wanted = want(id);
    if (!wanted) return goPlain.apply(this, arguments);
    if (openingStages.wait === id) return;
    openingStages.wait = id;
    const startTime = clock(),
      self = this,
      args = arguments;
    const poll = () => {
      if (openingStages.wait !== id) return;
      let game = null;
      attempt(() => (game = games.find(game => game.id === id)));
      if (!game && clock() - startTime < 2500) {
        setTimeout(poll, 8);
        return;
      }
      openingStages.wait = null;
      let ok = false;
      attempt(
        () =>
          (ok =
            !!game &&
            game.type === wanted.k &&
            (wanted.inGame
              ? route.screen === 'game' && route.id === wanted.from
              : wanted.home
                ? route.screen === 'home' && !ui.modal
                : route.screen === 'home' && ui.modal === 'new-' + wanted.k)),
      );
      if (!ok) {
        if (openingStages.pre) openingStages.cancel();
        goPlain.apply(self, args);
        return;
      }
      try {
        run(id, game, wanted, self, args);
      } catch (error) {
        attempt(() => console.error(error));
        bail();
        goPlain.apply(self, args);
      }
    };
    setTimeout(poll, 0);
  });
  function bail() {
    const element = document.getElementById('gnstgc');
    if (element) element.remove();
    attempt(() => {
      const view = document.getElementById('view');
      if (view) view.classList.remove(...STAGE_CLASSES);
    });
    openingStages.run = null;
    openingStages.pre = null;
  }
  /*
   * the cover: the game's table slides in over everything like any screen change (compositor only);
   * Reduce Motion: a short fade
   */
  const FIN = () => (LESS_MOTION ? 100 : 250);
  function cover(state) {
    const element = document.createElement('div');
    element.id = 'gnstgc';
    element.setAttribute('aria-hidden', 'true');
    element.style.background = state.bg || 'var(--bg,#fff)';
    attempt(() => {
      if (state.scene) {
        const scene = state.scene();
        if (scene) element.innerHTML = scene;
      }
    });
    document.body.appendChild(element);
    attempt(() => {
      if (LESS_MOTION)
        element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FIN(), easing: 'ease-out', fill: 'both' });
      else
        element.animate([{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], {
          duration: FIN(),
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'both',
        });
    });
    return { c: element, t0: clock(), k: null };
  }
  /*
   * a tap that starts a staged game (a start card, or Rematch / Join rematch inside the game): the
   * cover starts in the tap frame and the game is made in the next frames. inGame: the tap was in a
   * game of that kind.
   */
  openingStages.pre = null;
  openingStages.begin = (k, inGame) => {
    try {
      const T = G[k];
      if (!T || !T.stage || T.stage.off || openingStages.run || openingStages.pre || openingStages.wait || !me)
        return false;
      if (inGame) {
        const g = cur();
        if (route.screen !== 'game' || !g || g.type !== k) return false;
      } else if (route.screen !== 'home' || ui.modal !== 'new-' + k) return false;
      if (openingStages.warmOn) warmEnd();
      const pr = cover(T.stage);
      pr.k = k;
      pr.inGame = !!inGame;
      openingStages.pre = pr;
      openingStages.log.length = 0;
      mark('pre');
      pr.to = setTimeout(() => {
        if (openingStages.pre === pr && !openingStages.wait && !openingStages.run) openingStages.cancel();
      }, 2600);
      return true;
    } catch (_) {
      return false;
    }
  };
  openingStages.cancel = () => {
    const pre = openingStages.pre;
    openingStages.pre = null;
    if (!pre) return;
    clearTimeout(pre.to);
    const element = pre.c;
    mark('cancel');
    try {
      const a = element.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 160,
        easing: 'ease-in',
        fill: 'forwards',
      });
      a.onfinish = () => element.remove();
      setTimeout(() => element.remove(), 260);
    } catch (_) {
      element.remove();
    }
  };
  /* the new game is written to the store one frame after it was made */

  const createPlain = instead(create, function (doc) {
    if (openingStages.pre && doc && doc.type === openingStages.pre.k) {
      const self = this,
        args = arguments;
      return new Promise((ok, no) =>
        nextFrame(() => {
          try {
            Promise.resolve(createPlain.apply(self, args)).then(ok, no);
          } catch (error) {
            no(error);
          }
        }),
      );
    }
    return createPlain.apply(this, arguments);
  });
  /* the bar tint reads the page: under the cover it is done in a frame of its own */

  const tintPlain = instead(tintTopBar, function () {
    const R = openingStages.run;
    if (R && R.inGo) {
      R.tint = 1;
      return;
    }
    return tintPlain.apply(this, arguments);
  });
  /*
   * the shell's bookkeeping in that render (achievements, badge, net bar, notices, presence, push
   * watch) also waits for that frame
   */
  const EXTRA = {};
  const bookkeeping = { achCheck, updateBadge, netBar, shellNotify, hereBeat, pushWatch };
  for (const n in bookkeeping) {
    EXTRA[n] = around(bookkeeping[n], next => {
      const R = openingStages.run;
      if (R && R.inGo) {
        (R.ex || (R.ex = new Set())).add(n);
        return;
      }
      return next();
    });
  }
  function run(id, game, W, self, args) {
    const T = W.T,
      stage = T.stage,
      view = document.getElementById('view'),
      n = Math.max(0, Math.min(6, stage.n | 0));
    const pr =
      openingStages.pre && openingStages.pre.k === game.type
        ? openingStages.pre
        : ((openingStages.log.length = 0), cover(stage));
    openingStages.pre = null;
    if (pr.to) clearTimeout(pr.to);
    const run = (openingStages.run = { id, k: game.type, t0: pr.t0, pend: 0, inGo: 0, from: W.inGame ? W.from : null });
    openingStages.runs++;
    mark('cover');
    const fin = FIN(),
      fout = LESS_MOTION ? 120 : 180,
      element = pr.c;
    const steps = [];
    /* Home goes, the page takes the game's chrome */
    /* the sheet (or the result card) goes, then Home, each in its own frame */
    steps.push(() => {
      mark('sheet off');
      attempt(() => closeModal());
      document.querySelectorAll('body>.chres').forEach(element => element.remove());
    });
    steps.push(() => {
      mark('home off');
      view.waitGame = null;
      view.textContent = '';
      view.classList.remove(...STAGE_CLASSES);
      view.classList.add('gnstg');
      document.body.classList.add('ingame');
      document.documentElement.classList.add('ingame');
    });
    /* the game view, heavy blocks not displayed yet */
    steps.push(() => {
      mark('go');
      attempt(() => {
        if (run.from && stage.beforeGo) stage.beforeGo(run.from, game);
      });
      run.inGo = 1;
      const startTime = clock();
      try {
        goPlain.apply(self, args);
      } finally {
        run.inGo = 0;
        run.goMs = clock() - startTime;
      }
    });
    /* work the game itself took out of that render (its after-hook), then the bar tint, one piece per frame */
    for (const step of stage.steps || [])
      steps.push(() => {
        mark('step');
        let g2 = game;
        attempt(() => (g2 = cur() || game));
        step(g2, run);
      });
    steps.push(() => {
      mark('tint');
      if (run.tint) {
        run.tint = 0;
        attempt(() => tintPlain());
      }
      if (run.ex) {
        const ex = run.ex;
        run.ex = null;
        for (const n of ex) attempt(() => EXTRA[n]());
      }
    });
    /* blocks on one per frame; st.at[i] = work that needs blocks 1..i on the page (a measured fit), run right after block i */
    const runF = f => () => {
      mark('at');
      let g2 = game;
      attempt(() => (g2 = cur() || game));
      f(g2, run);
    };
    for (let i = 1; i <= n; i++) {
      steps.push(() => {
        mark('gs' + i);
        view.classList.add('gs' + i);
      });
      for (const f of (stage.at && stage.at[i]) || []) steps.push(runF(f));
    }
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = 1;
      mark('end');
      attempt(() => element.remove());
      if (openingStages.run === run) openingStages.run = null;
      attempt(() => view.classList.remove(...STAGE_CLASSES));
      if (run.pend) {
        run.pend = 0;
        nextFrame(() => {
          attempt(() => render());
        });
      }
    };
    steps.push(() => {
      mark('uncover');
      let a = null;
      attempt(
        () =>
          (a = element.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: fout,
            easing: 'cubic-bezier(.4,0,.6,1)',
            fill: 'both',
          })),
      );
      if (a) {
        a.onfinish = end;
        a.oncancel = end;
      }
      setTimeout(end, fout + 160);
      element.style.pointerEvents = 'none';
    });
    let i = 0,
      lastT = 0,
      fast = 0;
    run.flush = () => {
      attempt(() => {
        if (openingStages.run === run) next();
      });
    };
    const one = () => {
      const step = steps[i++];
      try {
        step();
        return true;
      } catch (error) {
        attempt(() => console.error(error));
        i = steps.length;
        attempt(() => {
          if (route.screen !== 'game' || route.id !== id) {
            run.inGo = 1;
            try {
              goPlain.apply(self, args);
            } finally {
              run.inGo = 0;
            }
          }
        });
        attempt(() => view.classList.add('gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'gs6'));
        end();
        return false;
      }
    };
    const next = () => {
      if (openingStages.run !== run) return;
      const t = clock();
      /* the page went to the background (another app, another tab): no frames are drawn, so finish the open at once */
      if (document.hidden) {
        while (i < steps.length) {
          if (!one()) return;
        }
        end();
        return;
      }
      if (i === 0 && t - run.t0 < (LESS_MOTION ? fin + 8 : fin * 0.62)) {
        nextFrame(next);
        return;
      } // the cover must be (all but a few px) in place before anything under it changes
      /* a phone that keeps up (the last frames came on time) takes two steps per frame; a slow one takes one */
      /*
       * a renderer that cannot keep up (frames over 60 ms apart) gains nothing from small steps, and
       * the open must never hold the
       *     screen for long: then (or 1.1 s after the tap) the rest is done at once
       */
      if ((lastT && t - lastT > 60) || t - run.t0 > 1100) {
        mark('rest at once');
        while (i < steps.length) {
          if (!one()) return;
        }
        return;
      }
      fast = lastT && t - lastT < 21 ? fast + 1 : 0;
      lastT = t;
      if (!one()) return;
      /* two steps in one frame only on a phone that built the game view in under 6 ms (never on a slow one) */
      if (fast >= 2 && run.goMs != null && run.goMs < 6 && i < steps.length && clock() - t < 4) {
        if (!one()) return;
      }
      if (i < steps.length) nextFrame(next);
    };
    nextFrame(next);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && openingStages.run) {
      const R = openingStages.run;
      R.flush?.();
    }
  });

  /* warm-up at launch */
  const jobs = [];
  let pumpTimer = 0,
    tries = 0;
  function idle() {
    try {
      return (
        route.screen === 'home' &&
        !!me &&
        (!window.restOfApp || window.restOfApp.complete) && // the rest of the app comes first
        !ui.modal &&
        !ui.tour &&
        !ui.prof &&
        !drag &&
        !document.hidden &&
        !openingStages.run &&
        !openingStages.wait &&
        !openingStages.pre &&
        clock() - lastTouch > 260 &&
        !document.getElementById('splash')
      );
    } catch (_) {
      return false;
    }
  }
  function pump() {
    pumpTimer = 0;
    if (!jobs.length) return;
    if (openingStages.warmOn) {
      pumpTimer = setTimeout(pump, 60);
      return;
    }
    if (!idle()) {
      if (++tries < 400) pumpTimer = setTimeout(pump, 300);
      return;
    }
    const job = jobs.shift();
    attempt(() => job());
    if (jobs.length) pumpTimer = setTimeout(() => nextFrame(pump), 0);
  }
  function warmEnd(tok) {
    if (!openingStages.warmOn || (tok && openingStages.warmOn !== tok)) return;
    const k = openingStages.warmOn.k;
    openingStages.warmOn = null;
    attempt(() => {
      const modal = document.getElementById('modal');
      if (ui.modal === 'new-' + k && modal && modal.classList.contains('gnwarmm')) closeModal();
      if (modal) modal.classList.remove('gnwarmm');
    });
  }
  function sheetJob(k) {
    return () => {
      const modal = document.getElementById('modal');
      if (!modal || !G[k] || !G[k].modal) return;
      if (openingStages.pre) return;
      const tok = (openingStages.warmOn = { k });
      modal.classList.add('gnwarmm');
      ui.modal = 'new-' + k;
      try {
        renderModal();
      } catch (_) {
        warmEnd(tok);
        return;
      }
      mark('warm sheet ' + k);
      nextFrame(() => nextFrame(() => nextFrame(() => warmEnd(tok))));
    };
  }
  function sceneJobs(k) {
    const stage = G[k].stage,
      n = Math.max(0, Math.min(6, stage.n | 0));
    let element = null;
    const host = () => {
      const view = document.getElementById('view');
      if (element && !element.isConnected && view && route.screen === 'home') view.appendChild(element);
      return element && element.isConnected;
    };
    const out = [
      () => {
        let h = '';
        attempt(() => (h = stage.warm()));
        if (!h) return;
        element = document.createElement('div');
        element.id = 'gnwarmv';
        element.className = 'gnkeep gnstg';
        element.setAttribute('aria-hidden', 'true');
        element.innerHTML = h;
        element.querySelectorAll('[data-act]').forEach(e => e.removeAttribute('data-act'));
        openingStages.warmV = element;
        host();
        mark('warm scene ' + k);
      },
    ];
    for (let i = 1; i <= n; i++)
      out.push(() => {
        if (element && host()) element.classList.add('gs' + i);
      });
    out.push(() => {
      if (element) {
        const x = element;
        setTimeout(() => {
          attempt(() => x.remove());
          if (openingStages.warmV === x) openingStages.warmV = null;
          openingStages.warmed = (openingStages.warmed || 0) + 1;
          mark('warm done ' + k);
        }, 120);
      }
    });
    return out;
  }
  function warmBoot() {
    attempt(() => {
      for (const k of Object.keys(G)) {
        const stage = G[k] && G[k].stage;
        if (!stage || stage.off) continue;
        if (stage.warmSheet) jobs.push(sheetJob(k));
        if (stage.warm) for (const sceneJob of sceneJobs(k)) jobs.push(sceneJob);
      }
    });
    if (jobs.length && !pumpTimer) pumpTimer = setTimeout(pump, 20);
  }
  /* anything the player does ends a warm-up at once */
  const stop = () => {
    lastTouch = clock();
    if (openingStages.warmOn) warmEnd();
    const element = openingStages.warmV;
    if (element) {
      openingStages.warmV = null;
      element.remove();
    }
  };
  for (const ty of ['pointerdown', 'keydown', 'click']) addEventListener(ty, stop, true);
  addEventListener(
    'pointerup',
    () => {
      lastTouch = clock();
    },
    true,
  );

  around(openModal, (next, ...args) => {
    attempt(() => {
      if (openingStages.warmOn) warmEnd();
    });
    return next(...args);
  });
  openingStages.boot = () => {
    if (openingStages.booted) return;
    openingStages.booted = 1;
    const go = () => setTimeout(warmBoot, 40);
    try {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go, go);
      else go();
    } catch (_) {
      go();
    }
  };
  setTimeout(openingStages.boot, 0);
})();
