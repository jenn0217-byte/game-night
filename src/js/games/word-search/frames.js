/* Word Search: drawing spread over frames, so slower phones stay smooth */
(() => {
  const WordSearchHud = (window.WordSearchHud = window.WordSearchHud || {}),
    WordSearchLayout = (window.WordSearchLayout = window.WordSearchLayout || {}),
    WordSearchFaces = (window.WordSearchFaces = window.WordSearchFaces || {});
  const clock = () => performance.now(),
    find = s => document.querySelector(s),
    reducedMotion = () => {
      return !!LESS_MOTION;
    };
  const scene = () => find('#view>.wgw.ws.wsc');
  const nextFrame = fn => {
    let d = 0;
    const go = () => {
      if (d) return;
      d = 1;
      fn();
    };
    requestAnimationFrame(go);
    setTimeout(go, 90);
  };
  WordSearchHud.n = {};
  WordSearchHud.t = [];
  const cnt = k => {
    WordSearchHud.n[k] = (WordSearchHud.n[k] || 0) + 1;
    if (k !== 'ga' && WordSearchHud.t.length < 400) WordSearchHud.t.push([k, Math.round(clock() * 10) / 10]);
  };

  /* 1. getAnimations without a style flush, for the elements whose animations are all made by element.animate */
  attempt(() => {
    const cache = new WeakMap(),
      an0 = Element.prototype.animate,
      ga0 = Element.prototype.getAnimations;
    const live = x => {
      const playState = x.playState;
      if (playState === 'idle') return false;
      if (playState === 'finished') {
        let f = 'none';
        attempt(() => (f = x.effect.getTiming().fill));
        return f === 'forwards' || f === 'both';
      }
      return true;
    };
    Element.prototype.animate = function () {
      const a = an0.apply(this, arguments);
      attempt(() => {
        let s = cache.get(this);
        if (!s) {
          s = new Set();
          cache.set(this, s);
        }
        s.add(a);
        if (s.size > 16) for (const x of s) if (x !== a && !live(x)) s.delete(x);
      });
      return a;
    };
    const fast = element => {
      try {
        const tagName = element.tagName,
          attribute = element.getAttribute('class') || '';
        if (tagName === 'line')
          return (
            attribute.indexOf('hl') === 0 &&
            !/\bnew\b/.test(attribute) &&
            !!element.parentNode &&
            /\bws-svg\b/.test(element.parentNode.getAttribute('class') || '')
          );
        if (tagName === 'LI')
          return !!element.parentNode && element.parentNode.id === 'ws-chips' && !/\bpop\b/.test(attribute);
        return attribute.indexOf('wse-ban') === 0;
      } catch (_) {
        return false;
      }
    };
    if (ga0)
      Element.prototype.getAnimations = function (o) {
        if (!o && !WordSearchHud.nativeAnims && fast(this)) {
          const s = cache.get(this),
            out = [];
          if (s)
            for (const x of s) {
              if (live(x)) out.push(x);
              else s.delete(x);
            }
          cnt('ga');
          return out;
        }
        return ga0.apply(this, arguments);
      };
    WordSearchHud.ga0 = ga0;
  });

  /* 2. GO in four frames */
  const goAt = game =>
    game && game.mode !== 'speed'
      ? game.startAt || (game.timer > 0 && game.endsAt ? game.endsAt - game.timer * 1000 : 0)
      : 0;
  /* frame -2: the HUD middle (progress, clock, Hint) is put in while the last digit is still up */
  function beforeHud(game, element) {
    if (reducedMotion() || document.hidden) return;
    const midEl = element.querySelector('.wgmid');
    if (!midEl || midEl.middleHeight != null || midEl.querySelector('#ws-mid')) return;
    if (
      Object.keys(wordSearchOwn(game)).length ||
      WordSearchLayout.colVars() !== ui.g.wscCols ||
      WordSearchLayout.head() !== ui.g.wscHead
    )
      return;
    const own = WordSearchLayout.scan(game).own,
      hud = WordSearchLayout.playHud(game, own);
    if (!hud || !hud.mid) return;
    midEl.innerHTML = hud.mid;
    midEl.middleHeight = hud.mid;
    cnt('preHud');
  }
  let countdownWatching = 0;
  function countdownWatch() {
    if (countdownWatching) return;
    countdownWatching = 1;
    const game = ui.g,
      startTime = clock();
    let boxed = 0;
    const loop = () => {
      if (ui.g !== game) {
        countdownWatching = 0;
        return;
      }
      const element = scene();
      let gameState = null;
      attempt(() => (gameState = cur()));
      if (!element || element.dataset.st !== 'cd' || !gameState || gameState.type !== 'ws') {
        countdownWatching = 0;
        return;
      }
      const at = goAt(gameState);
      if (!at) {
        countdownWatching = 0;
        return;
      }
      const left = at - now();
      /* once, on a quiet frame: where the board sits around its paper (GO! is put inside the paper, sized to the board) */
      if (!boxed && clock() - startTime > 500 && left > 400) {
        boxed = 1;
        attempt(() => {
          const element = document.getElementById('ws-bpre'),
            box = element && element.querySelector(':scope>.ws-paper');
          if (box) {
            const rect = element.getBoundingClientRect(),
              bounds = box.getBoundingClientRect(),
              rel = getComputedStyle(box).position !== 'static';
            game.hGoRel = rel;
            if (rel) {
              const bt = rect.top + element.clientTop,
                bl = rect.left + element.clientLeft,
                pt = bounds.top + box.clientTop,
                pl = bounds.left + box.clientLeft;
              game.hGoBox = [
                bt - pt,
                pl + box.clientWidth - (bl + element.clientWidth),
                pt + box.clientHeight - (bt + element.clientHeight),
                bl - pl,
              ].map(v => Math.round(v * 100) / 100 + 'px');
              const cv = element.querySelector(':scope>.wscover'),
                style = cv && getComputedStyle(cv),
                pc0 = getComputedStyle(box);
              /* the cover and the paper under it must be the same flat colour for the fade below */
              game.hCov =
                style &&
                style.backgroundImage === 'none' &&
                pc0.backgroundImage === 'none' &&
                style.backgroundColor === pc0.backgroundColor &&
                /^rgb\(/.test(style.backgroundColor)
                  ? style.backgroundColor
                  : null;
            }
          }
        });
      }
      if (left <= 44) {
        countdownWatching = 0;
        attempt(() => beforeHud(gameState, element));
        return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  /* frame 0 (called by the render in place of lift): only what the eye needs; frame +1: the lift itself */
  WordSearchHud.lift = function (game, element, lift0) {
    try {
      if (element.hintGone) return true;
      const box = document.getElementById('ws-bpre'),
        prebuilt = document.getElementById('ws-pre'),
        GO = WordSearchHud.go,
        el = GO && GO.id === game.id ? clock() - GO.t : 1e9;
      const paper = box && box.querySelector(':scope>.ws-paper');
      if (
        reducedMotion() ||
        document.hidden ||
        el > 100 ||
        !box ||
        !prebuilt ||
        !paper ||
        !element.contains(box) ||
        ui.g.hGoRel === undefined ||
        !WordSearchLayout.activeOf(game) ||
        WordSearchLayout.colVars() !== ui.g.wscCols ||
        WordSearchLayout.head() !== ui.g.wscHead ||
        Object.keys(wordSearchOwn(game)).length
      )
        return lift0(game, element);
      element.hintGone = 1;
      for (const child of box.children) if (!child.classList.contains('ws-paper')) child.style.visibility = 'hidden';
      cnt('go0');
      /* GO! and the letter fade: the same node and class the after-hook makes (it finds them and leaves them alone) */
      const layer = document.createElement('div');
      layer.className = 'wsgo';
      layer.setAttribute('aria-hidden', 'true');
      layer.innerHTML = '<b>GO!</b>';
      layer.style.animationDelay = `-${Math.round(el)}ms`;
      const B = ui.g.hGoBox;
      if (ui.g.hGoRel && B) {
        layer.style.top = B[0];
        layer.style.right = B[1];
        layer.style.bottom = B[2];
        layer.style.left = B[3];
      }
      paper.appendChild(layer);
      setTimeout(
        () => {
          layer.remove();
        },
        Math.max(0, 830 - el),
      );
      /*
       * the letters come up through a flat paper-coloured sheet fading out over them, not through the
       * grid fading in: the
       *     same picture on every frame (letters at t, paper at 1-t), but a grid of letters at part
       *     opacity, or a rounded
       *     textured cover at part opacity, cost the GPU thread 38-54 ms on its first frame (a new
       *     shader); a plain solid
       *     rectangle does not. It lies 4 px inside the paper: clear of the rounded corner and its
       *     hairline, over every letter
       */
      const C = ui.g.hCov;
      let faded = false;
      if (ui.g.hGoRel && C && paper.animate) {
        attempt(() => {
          const element = document.createElement('div');
          element.className = 'hcov';
          element.setAttribute('aria-hidden', 'true');
          element.style.cssText =
            'position:absolute;left:4px;top:4px;right:4px;bottom:4px;z-index:3;pointer-events:none;background:' + C;
          paper.appendChild(element);
          const a = element.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 360,
            easing: 'cubic-bezier(.3,.7,.3,1)',
            fill: 'forwards',
          });
          a.currentTime = el;
          const off = () => {
            attempt(() => element.remove());
          };
          a.onfinish = off;
          setTimeout(off, 460);
          prebuilt.ripples = 1;
          setTimeout(() => {
            prebuilt.ripples = 0;
          }, 620);
          faded = true;
        });
      }
      if (!faded) {
        prebuilt.classList.add('wsrip');
        prebuilt.style.animationDelay = `-${Math.round(el)}ms`;
        prebuilt.ripples = 1;
        setTimeout(() => {
          prebuilt.classList.remove('wsrip');
          prebuilt.style.animationDelay = '';
          prebuilt.ripples = 0;
        }, 540 - el);
      }
      const G0 = ui.g;
      nextFrame(() => {
        element.hintGone = 0;
        if (ui.g !== G0 || !element.isConnected) return;
        let g2 = game,
          ok = false;
        attempt(() => (g2 = cur() || game));
        WordSearchHud.split = 1;
        attempt(
          () =>
            (ok = document.getElementById('ws-bpre') === box && element.dataset.st !== 'play' && !!lift0(g2, element)),
        );
        WordSearchHud.split = 0;
        cnt('go1');
        if (!ok) {
          attempt(() => {
            if (element.dataset.st !== 'play') {
              WordSearchLayout.force = 1;
              render();
            }
          });
        }
      });
      return true;
    } catch (_) {
      try {
        element.hintGone = 0;
      } catch (__) {}
      return lift0(game, element);
    }
  };
  /* frame +2: the chips turn face up */
  WordSearchHud.chips = function (game, chips) {
    if (reducedMotion()) return false;
    const G0 = ui.g;
    G0.hFlipHold = 1;
    nextFrame(() => {
      G0.hFlipHold = 0;
      if (ui.g !== G0) return;
      attempt(() => {
        chips.classList.remove('blank');
        chips.removeAttribute('aria-hidden');
      });
      attempt(() => {
        if (G0.wseGo) {
          G0.wseGo = clock();
          if (WordSearchFaces.flip) WordSearchFaces.flip();
        }
      });
      cnt('go2');
    });
    return true;
  };

  /* 3. time's up: no extra render of the play screen; the result comes with the store's echo */
  WordSearchHud.endRender = function (c) {
    const id = c && c.id,
      game = ui.g;
    let n = 0;
    cnt('endR');
    const chk = () => {
      if (ui.g !== game) return;
      const element = scene();
      if (!element || element.dataset.gid !== id || element.dataset.st !== 'play') return;
      let gameState = null;
      attempt(() => (gameState = cur()));
      if ((gameState && gameState.status === 'done') || ++n >= 8) {
        attempt(() => {
          if (drag) ui.needRender = true;
          else render();
        });
        return;
      }
      nextFrame(chk);
    };
    nextFrame(chk);
  };
  WordSearchHud.oneEndRender = 1;

  /* 4. a Word Search render carries the screen only: the shell's bookkeeping follows one frame later */
  const BK = {};
  let bookQueue = null;
  const bookkeeping = { achCheck, updateBadge, netBar, shellNotify, hereBeat, pushWatch };
  for (const n in bookkeeping) {
    BK[n] = around(bookkeeping[n], next => {
      if (WordSearchHud.bk) {
        (bookQueue || (bookQueue = new Set())).add(n);
        return;
      }
      return next();
    });
  }

  around(render, (next, ...args) => {
    let ws = false;
    attempt(
      () =>
        (ws =
          route.screen === 'game' && !ui.navDir && !ui.enter && !!scene() && !(window.StagedOpen && StagedOpen.run)),
    );
    if (!ws) return next(...args);
    WordSearchHud.hotT = clock();
    WordSearchHud.bk = 1;
    try {
      return next(...args);
    } finally {
      WordSearchHud.bk = 0;
      if (bookQueue) {
        const Q = bookQueue;
        bookQueue = null;
        nextFrame(() => {
          for (const n of Q) attempt(() => BK[n]());
        });
      }
    }
  });
  /*
   * 5. the letter grid is a keyed range of the diff render: when its markup has not changed since the
   * last full render the 100-144 letters are neither parsed nor compared
   */
  wordSearchOnHtml(html => {
    if (!window.markPiece || WordSearchHud.noKey) return html;
    const from = html.indexOf('<div class="ws-cells" id="ws-');
    if (from < 0) return html;
    const to = html.indexOf('</div>', from) + 6,
      inner = html.indexOf('<div', from + 5);
    if (to < 6 || (inner >= 0 && inner < to)) return html;
    return html.slice(0, from) + window.markPiece('wsg', html.slice(from, to), 1) + html.slice(to);
  });
  G.ws.presheet = true;
  G.ws.prerules = true;
  /*
   * the help sheet is prebuilt while the game sits still: on the ready / Speed start screen or in
   * play, never in the countdown
   */
  G.ws.preQuiet = game => {
    try {
      const element = scene(),
        state = element && element.dataset.st;
      if (!element || !(state === 'ready' || state === 'spre' || state === 'play')) return false;
      return !WordSearchFaces.quiet || WordSearchFaces.quiet();
    } catch (_) {
      return false;
    }
  };

  /*
   * 6. HUD faces (about 45 SVG shapes each) change in frames of their own: one face per frame, and
   * not in the two frames after a render or a lift
   */
  const frameQueue = new Map();
  let faceFrame = 0,
    faceWait = 0;
  function faceTick() {
    faceFrame = 0;
    if (!frameQueue.size) return;
    const t = clock();
    if (t - (WordSearchHud.hotT || 0) < 30 && ++faceWait < 7) {
      faceFrame = 1;
      requestAnimationFrame(faceTick);
      return;
    }
    faceWait = 0;
    const it = frameQueue.entries().next();
    if (!it.done) {
      const element = it.value[0],
        html = it.value[1][0],
        m = it.value[1][1];
      frameQueue.delete(element);
      attempt(() => {
        if (element.isConnected && (element.dataset.m || '') === m) {
          element.innerHTML = html;
          WordSearchHud.faceT = clock();
        }
      });
      cnt('face');
    }
    if (frameQueue.size) {
      faceFrame = 1;
      requestAnimationFrame(faceTick);
    }
  }
  WordSearchHud.face = function (element, html, m) {
    try {
      if (document.hidden || !element || !element.isConnected) {
        element.innerHTML = html;
        return;
      }
      frameQueue.set(element, [html, m || '']);
      if (!faceFrame) {
        faceFrame = 1;
        faceWait = 0;
        requestAnimationFrame(faceTick);
      }
    } catch (_) {
      try {
        element.innerHTML = html;
      } catch (__) {}
    }
  };
  addEventListener(
    'pointerup',
    () => {
      if (route.screen === 'game' && scene()) WordSearchHud.hotT = clock();
    },
    true,
  );

  /* after every Word Search render */
  wordSearchOnDraw(game => {
    const element = scene();
    if (element && element.dataset.st === 'cd' && game && element.dataset.gid === game.id) countdownWatch();
  });
})();
