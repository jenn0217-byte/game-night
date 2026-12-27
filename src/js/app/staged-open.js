/* shell: staged game open + launch warm-up (opt-in: G[key].stage) */
(() => {
  const STG = (window.GNSTG = { runs: 0, log: [] });
  const P = () => performance.now();
  const nf = fn => {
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
    try {
      if (STG.log.length < 200) STG.log.push([s, Math.round(P())]);
    } catch (e) {
      report(e);
    }
  };
  let touchT = 0;
  const NCLS = ['gnstg', 'gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'gs6'];
  /* renders: none on Home while the new game is on its way, none under the cover except the one the open makes */

  around(render, (next, ...args) => {
    try {
      if (STG.wait && route.screen === 'home') return;
      const R = STG.run;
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
    } catch (e) {
      report(e);
    }
    return next(...args);
  });

  /* which staged game is this go for: a start sheet of a staged game on Home, or a tap that began a staged rematch in a game */
  function want(id) {
    try {
      if (STG.run || STG.warmOn || !me) return null;
      if (route.screen === 'home' && !ui.modal) {
        const g0 = games.find(x => x.id === id),
          T0 = g0 && G[g0.type];
        if (T0 && T0.stage && T0.stage.home && !T0.stage.off) return { k: g0.type, T: T0, inGame: 0, home: 1 };
      }
      if (route.screen === 'home' && ui.modal && ui.modal.indexOf('new-') === 0) {
        const k = ui.modal.slice(4),
          T = G[k];
        return T && T.stage && !T.stage.off ? { k, T, inGame: 0 } : null;
      }
      const pr = STG.pre;
      if (pr && pr.inGame && route.screen === 'game' && route.id !== id) {
        const T = G[pr.k];
        return T && T.stage && !T.stage.off ? { k: pr.k, T, inGame: 1, from: route.id } : null;
      }
    } catch (e) {
      report(e);
    }
    return null;
  }
  const goP = instead(go, function (id) {
    const W = want(id);
    if (!W) return goP.apply(this, arguments);
    if (STG.wait === id) return;
    STG.wait = id;
    const t0 = P(),
      self = this,
      args = arguments;
    const poll = () => {
      if (STG.wait !== id) return;
      let g = null;
      try {
        g = games.find(x => x.id === id);
      } catch (e) {
        report(e);
      }
      if (!g && P() - t0 < 2500) {
        setTimeout(poll, 8);
        return;
      }
      STG.wait = null;
      let ok = false;
      try {
        ok =
          !!g &&
          g.type === W.k &&
          (W.inGame
            ? route.screen === 'game' && route.id === W.from
            : W.home
              ? route.screen === 'home' && !ui.modal
              : route.screen === 'home' && ui.modal === 'new-' + W.k);
      } catch (e) {
        report(e);
      }
      if (!ok) {
        if (STG.pre) STG.cancel();
        goP.apply(self, args);
        return;
      }
      try {
        run(id, g, W, self, args);
      } catch (e) {
        try {
          console.error(e);
        } catch (e) {
          report(e);
        }
        bail();
        goP.apply(self, args);
      }
    };
    setTimeout(poll, 0);
  });
  function bail() {
    try {
      const c = document.getElementById('gnstgc');
      if (c) c.remove();
    } catch (e) {
      report(e);
    }
    try {
      const v = document.getElementById('view');
      if (v) v.classList.remove(...NCLS);
    } catch (e) {
      report(e);
    }
    STG.run = null;
    STG.pre = null;
  }
  /*
   * the cover: the game's table slides in over everything like any screen change (compositor only);
   * Reduce Motion: a short fade
   */
  const FIN = () => (GN_RM ? 100 : 250);
  function cover(st) {
    const c = document.createElement('div');
    c.id = 'gnstgc';
    c.setAttribute('aria-hidden', 'true');
    c.style.background = st.bg || 'var(--bg,#fff)';
    try {
      if (st.scene) {
        const h = st.scene();
        if (h) c.innerHTML = h;
      }
    } catch (e) {
      report(e);
    }
    document.body.appendChild(c);
    try {
      if (GN_RM) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FIN(), easing: 'ease-out', fill: 'both' });
      else
        c.animate([{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], {
          duration: FIN(),
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'both',
        });
    } catch (e) {
      report(e);
    }
    return { c, t0: P(), k: null };
  }
  /*
   * a tap that starts a staged game (a start card, or Rematch / Join rematch inside the game): the
   * cover starts in the tap frame and the game is made in the next frames. inGame: the tap was in a
   * game of that kind.
   */
  STG.pre = null;
  STG.begin = (k, inGame) => {
    try {
      const T = G[k];
      if (!T || !T.stage || T.stage.off || STG.run || STG.pre || STG.wait || !me) return false;
      if (inGame) {
        const g = cur();
        if (route.screen !== 'game' || !g || g.type !== k) return false;
      } else if (route.screen !== 'home' || ui.modal !== 'new-' + k) return false;
      if (STG.warmOn) warmEnd();
      const pr = cover(T.stage);
      pr.k = k;
      pr.inGame = !!inGame;
      STG.pre = pr;
      STG.log.length = 0;
      mark('pre');
      pr.to = setTimeout(() => {
        if (STG.pre === pr && !STG.wait && !STG.run) STG.cancel();
      }, 2600);
      return true;
    } catch (_) {
      return false;
    }
  };
  STG.cancel = () => {
    const pr = STG.pre;
    STG.pre = null;
    if (!pr) return;
    clearTimeout(pr.to);
    const c = pr.c;
    mark('cancel');
    try {
      const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
      a.onfinish = () => c.remove();
      setTimeout(() => c.remove(), 260);
    } catch (_) {
      c.remove();
    }
  };
  /* the new game is written to the store one frame after it was made */

  const crP = instead(create, function (doc) {
    if (STG.pre && doc && doc.type === STG.pre.k) {
      const self = this,
        args = arguments;
      return new Promise((ok, no) =>
        nf(() => {
          try {
            Promise.resolve(crP.apply(self, args)).then(ok, no);
          } catch (e) {
            no(e);
          }
        }),
      );
    }
    return crP.apply(this, arguments);
  });
  /* the bar tint reads the page: under the cover it is done in a frame of its own */

  const tintP = instead(gbarTint, function () {
    const R = STG.run;
    if (R && R.inGo) {
      R.tint = 1;
      return;
    }
    return tintP.apply(this, arguments);
  });
  /*
   * the shell's bookkeeping in that render (achievements, badge, net bar, notices, presence, push
   * watch) also waits for that frame
   */
  const EXTRA = {};
  const bookkeeping = { achCheck, gnBadge, netBar, shellNotify, hereBeat, pushWatch };
  for (const n in bookkeeping) {
    EXTRA[n] = around(bookkeeping[n], next => {
      const R = STG.run;
      if (R && R.inGo) {
        (R.ex || (R.ex = new Set())).add(n);
        return;
      }
      return next();
    });
  }
  function run(id, g, W, self, args) {
    const T = W.T,
      st = T.stage,
      v = document.getElementById('view'),
      n = Math.max(0, Math.min(6, st.n | 0));
    const pr = STG.pre && STG.pre.k === g.type ? STG.pre : ((STG.log.length = 0), cover(st));
    STG.pre = null;
    if (pr.to) clearTimeout(pr.to);
    const R = (STG.run = { id, k: g.type, t0: pr.t0, pend: 0, inGo: 0, from: W.inGame ? W.from : null });
    STG.runs++;
    mark('cover');
    const fin = FIN(),
      fout = GN_RM ? 120 : 180,
      c = pr.c;
    const steps = [];
    /* Home goes, the page takes the game's chrome */
    /* the sheet (or the result card) goes, then Home, each in its own frame */
    steps.push(() => {
      mark('sheet off');
      try {
        closeModal();
      } catch (e) {
        report(e);
      }
      try {
        document.querySelectorAll('body>.chres').forEach(e => e.remove());
      } catch (e) {
        report(e);
      }
    });
    steps.push(() => {
      mark('home off');
      v.__mg = null;
      v.textContent = '';
      v.classList.remove(...NCLS);
      v.classList.add('gnstg');
      document.body.classList.add('ingame');
      document.documentElement.classList.add('ingame');
    });
    /* the game view, heavy blocks not displayed yet */
    steps.push(() => {
      mark('go');
      try {
        if (R.from && st.beforeGo) st.beforeGo(R.from, g);
      } catch (e) {
        report(e);
      }
      R.inGo = 1;
      const t0 = P();
      try {
        goP.apply(self, args);
      } finally {
        R.inGo = 0;
        R.goMs = P() - t0;
      }
    });
    /* work the game itself took out of that render (its after-hook), then the bar tint, one piece per frame */
    for (const f of st.steps || [])
      steps.push(() => {
        mark('step');
        let g2 = g;
        try {
          g2 = cur() || g;
        } catch (e) {
          report(e);
        }
        f(g2, R);
      });
    steps.push(() => {
      mark('tint');
      if (R.tint) {
        R.tint = 0;
        try {
          tintP();
        } catch (e) {
          report(e);
        }
      }
      if (R.ex) {
        const ex = R.ex;
        R.ex = null;
        for (const n of ex)
          try {
            EXTRA[n]();
          } catch (e) {
            report(e);
          }
      }
    });
    /* blocks on one per frame; st.at[i] = work that needs blocks 1..i on the page (a measured fit), run right after block i */
    const runF = f => () => {
      mark('at');
      let g2 = g;
      try {
        g2 = cur() || g;
      } catch (e) {
        report(e);
      }
      f(g2, R);
    };
    for (let i = 1; i <= n; i++) {
      steps.push(() => {
        mark('gs' + i);
        v.classList.add('gs' + i);
      });
      for (const f of (st.at && st.at[i]) || []) steps.push(runF(f));
    }
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = 1;
      mark('end');
      try {
        c.remove();
      } catch (e) {
        report(e);
      }
      if (STG.run === R) STG.run = null;
      try {
        v.classList.remove(...NCLS);
      } catch (e) {
        report(e);
      }
      if (R.pend) {
        R.pend = 0;
        nf(() => {
          try {
            render();
          } catch (e) {
            report(e);
          }
        });
      }
    };
    steps.push(() => {
      mark('uncover');
      let a = null;
      try {
        a = c.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: fout,
          easing: 'cubic-bezier(.4,0,.6,1)',
          fill: 'both',
        });
      } catch (e) {
        report(e);
      }
      if (a) {
        a.onfinish = end;
        a.oncancel = end;
      }
      setTimeout(end, fout + 160);
      c.style.pointerEvents = 'none';
    });
    let i = 0,
      lastT = 0,
      fast = 0;
    R.flush = () => {
      try {
        if (STG.run === R) next();
      } catch (e) {
        report(e);
      }
    };
    const one = () => {
      const f = steps[i++];
      try {
        f();
        return true;
      } catch (e) {
        try {
          console.error(e);
        } catch (e) {
          report(e);
        }
        i = steps.length;
        try {
          if (route.screen !== 'game' || route.id !== id) {
            R.inGo = 1;
            try {
              goP.apply(self, args);
            } finally {
              R.inGo = 0;
            }
          }
        } catch (e) {
          report(e);
        }
        try {
          v.classList.add('gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'gs6');
        } catch (e) {
          report(e);
        }
        end();
        return false;
      }
    };
    const next = () => {
      if (STG.run !== R) return;
      const t = P();
      /* the page went to the background (another app, another tab): no frames are drawn, so finish the open at once */
      if (document.hidden) {
        while (i < steps.length) {
          if (!one()) return;
        }
        end();
        return;
      }
      if (i === 0 && t - R.t0 < (GN_RM ? fin + 8 : fin * 0.62)) {
        nf(next);
        return;
      } /* the cover must be (all but a few px) in place before anything under it changes */
      /* a phone that keeps up (the last frames came on time) takes two steps per frame; a slow one takes one */
      /*
       * a renderer that cannot keep up (frames over 60 ms apart) gains nothing from small steps, and
       * the open must never hold the
       *     screen for long: then (or 1.1 s after the tap) the rest is done at once
       */
      if ((lastT && t - lastT > 60) || t - R.t0 > 1100) {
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
      if (fast >= 2 && R.goMs != null && R.goMs < 6 && i < steps.length && P() - t < 4) {
        if (!one()) return;
      }
      if (i < steps.length) nf(next);
    };
    nf(next);
  }
  document.addEventListener('visibilitychange', () => {
    try {
      if (document.hidden && STG.run) {
        const R = STG.run;
        R.flush && R.flush();
      }
    } catch (e) {
      report(e);
    }
  });

  /* warm-up at launch */
  const jobs = [];
  let pumpT = 0,
    tries = 0;
  function idle() {
    try {
      return (
        route.screen === 'home' &&
        !!me &&
        !ui.modal &&
        !ui.tour &&
        !ui.prof &&
        !drag &&
        !document.hidden &&
        !STG.run &&
        !STG.wait &&
        !STG.pre &&
        P() - touchT > 260 &&
        !document.getElementById('splash')
      );
    } catch (_) {
      return false;
    }
  }
  function pump() {
    pumpT = 0;
    if (!jobs.length) return;
    if (STG.warmOn) {
      pumpT = setTimeout(pump, 60);
      return;
    }
    if (!idle()) {
      if (++tries < 400) pumpT = setTimeout(pump, 300);
      return;
    }
    const j = jobs.shift();
    try {
      j();
    } catch (e) {
      report(e);
    }
    if (jobs.length) pumpT = setTimeout(() => nf(pump), 0);
  }
  function warmEnd(tok) {
    if (!STG.warmOn || (tok && STG.warmOn !== tok)) return;
    const k = STG.warmOn.k;
    STG.warmOn = null;
    try {
      const m = document.getElementById('modal');
      if (ui.modal === 'new-' + k && m && m.classList.contains('gnwarmm')) closeModal();
      if (m) m.classList.remove('gnwarmm');
    } catch (e) {
      report(e);
    }
  }
  function sheetJob(k) {
    return () => {
      const m = document.getElementById('modal');
      if (!m || !G[k] || !G[k].modal) return;
      if (STG.pre) return;
      const tok = (STG.warmOn = { k });
      m.classList.add('gnwarmm');
      ui.modal = 'new-' + k;
      try {
        renderModal();
      } catch (_) {
        warmEnd(tok);
        return;
      }
      mark('warm sheet ' + k);
      nf(() => nf(() => nf(() => warmEnd(tok))));
    };
  }
  function sceneJobs(k) {
    const st = G[k].stage,
      n = Math.max(0, Math.min(6, st.n | 0));
    let d = null;
    const host = () => {
      const v = document.getElementById('view');
      if (d && !d.isConnected && v && route.screen === 'home') v.appendChild(d);
      return d && d.isConnected;
    };
    const out = [
      () => {
        let h = '';
        try {
          h = st.warm();
        } catch (e) {
          report(e);
        }
        if (!h) return;
        d = document.createElement('div');
        d.id = 'gnwarmv';
        d.className = 'gnkeep gnstg';
        d.setAttribute('aria-hidden', 'true');
        d.innerHTML = h;
        d.querySelectorAll('[data-act]').forEach(e => e.removeAttribute('data-act'));
        STG.warmV = d;
        host();
        mark('warm scene ' + k);
      },
    ];
    for (let i = 1; i <= n; i++)
      out.push(() => {
        if (d && host()) d.classList.add('gs' + i);
      });
    out.push(() => {
      if (d) {
        const x = d;
        setTimeout(() => {
          try {
            x.remove();
          } catch (e) {
            report(e);
          }
          if (STG.warmV === x) STG.warmV = null;
          STG.warmed = (STG.warmed || 0) + 1;
          mark('warm done ' + k);
        }, 120);
      }
    });
    return out;
  }
  function warmBoot() {
    try {
      for (const k of Object.keys(G)) {
        const st = G[k] && G[k].stage;
        if (!st || st.off) continue;
        if (st.warmSheet) jobs.push(sheetJob(k));
        if (st.warm) for (const j of sceneJobs(k)) jobs.push(j);
      }
    } catch (e) {
      report(e);
    }
    if (jobs.length && !pumpT) pumpT = setTimeout(pump, 20);
  }
  /* anything the player does ends a warm-up at once */
  const stop = () => {
    touchT = P();
    if (STG.warmOn) warmEnd();
    const d = STG.warmV;
    if (d) {
      STG.warmV = null;
      try {
        d.remove();
      } catch (e) {
        report(e);
      }
    }
  };
  for (const ty of ['pointerdown', 'keydown', 'click']) addEventListener(ty, stop, true);
  addEventListener(
    'pointerup',
    () => {
      touchT = P();
    },
    true,
  );

  around(openModal, (next, ...args) => {
    try {
      if (STG.warmOn) warmEnd();
    } catch (e) {
      report(e);
    }
    return next(...args);
  });
  STG.boot = () => {
    if (STG.booted) return;
    STG.booted = 1;
    const go = () => setTimeout(warmBoot, 40);
    try {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go, go);
      else go();
    } catch (_) {
      go();
    }
  };
  setTimeout(STG.boot, 0);
})();
