/* Word Search: frames that fit at 4x CPU */
(() => {
  const WSH = (window.WSH = window.WSH || {}),
    WSC = (window.WSC = window.WSC || {}),
    WSE = (window.WSE = window.WSE || {});
  const P = () => performance.now(),
    q = s => document.querySelector(s),
    RM = () => {
      try {
        return !!GN_RM;
      } catch (_) {
        return false;
      }
    };
  const scene = () => q('#view>.wgw.ws.wsc');
  const nf = fn => {
    let d = 0;
    const go = () => {
      if (d) return;
      d = 1;
      fn();
    };
    requestAnimationFrame(go);
    setTimeout(go, 90);
  };
  WSH.n = {};
  WSH.t = [];
  const cnt = k => {
    WSH.n[k] = (WSH.n[k] || 0) + 1;
    if (k !== 'ga' && WSH.t.length < 400) WSH.t.push([k, Math.round(P() * 10) / 10]);
  };

  /* 1. getAnimations without a style flush, for the elements whose animations are all made by element.animate */
  try {
    const AN = new WeakMap(),
      an0 = Element.prototype.animate,
      ga0 = Element.prototype.getAnimations;
    const live = x => {
      const ps = x.playState;
      if (ps === 'idle') return false;
      if (ps === 'finished') {
        let f = 'none';
        try {
          f = x.effect.getTiming().fill;
        } catch (e) {
          report(e);
        }
        return f === 'forwards' || f === 'both';
      }
      return true;
    };
    Element.prototype.animate = function () {
      const a = an0.apply(this, arguments);
      try {
        let s = AN.get(this);
        if (!s) {
          s = new Set();
          AN.set(this, s);
        }
        s.add(a);
        if (s.size > 16) for (const x of s) if (x !== a && !live(x)) s.delete(x);
      } catch (e) {
        report(e);
      }
      return a;
    };
    const fast = el => {
      try {
        const t = el.tagName,
          c = el.getAttribute('class') || '';
        if (t === 'line')
          return (
            c.indexOf('hl') === 0 &&
            !/\bnew\b/.test(c) &&
            !!el.parentNode &&
            /\bws-svg\b/.test(el.parentNode.getAttribute('class') || '')
          );
        if (t === 'LI') return !!el.parentNode && el.parentNode.id === 'ws-chips' && !/\bpop\b/.test(c);
        return c.indexOf('wse-ban') === 0;
      } catch (_) {
        return false;
      }
    };
    if (ga0)
      Element.prototype.getAnimations = function (o) {
        if (!o && !WSH.nativeAnims && fast(this)) {
          const s = AN.get(this),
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
    WSH.ga0 = ga0;
  } catch (e) {
    report(e);
  }

  /* 2. GO in four frames */
  const goAt = g =>
    g && g.mode !== 'speed' ? g.startAt || (g.timer > 0 && g.endsAt ? g.endsAt - g.timer * 1000 : 0) : 0;
  /* frame -2: the HUD middle (progress, clock, Hint) is put in while the last digit is still up */
  function preHud(g, w) {
    if (RM() || document.hidden) return;
    const midEl = w.querySelector('.wgmid');
    if (!midEl || midEl.__hMid != null || midEl.querySelector('#ws-mid')) return;
    if (Object.keys(wsOwn(g)).length || WSC.colVars() !== ui.g.wscCols || WSC.head() !== ui.g.wscHead) return;
    const own = WSC.scan(g).own,
      H = WSC.playHud(g, own);
    if (!H || !H.mid) return;
    midEl.innerHTML = H.mid;
    midEl.__hMid = H.mid;
    cnt('preHud');
  }
  let cdW = 0;
  function cdWatch() {
    if (cdW) return;
    cdW = 1;
    const G0 = ui.g,
      t0 = P();
    let boxed = 0;
    const loop = () => {
      if (ui.g !== G0) {
        cdW = 0;
        return;
      }
      const w = scene();
      let g = null;
      try {
        g = cur();
      } catch (e) {
        report(e);
      }
      if (!w || w.dataset.st !== 'cd' || !g || g.type !== 'ws') {
        cdW = 0;
        return;
      }
      const at = goAt(g);
      if (!at) {
        cdW = 0;
        return;
      }
      const left = at - now();
      /* once, on a quiet frame: where the board sits around its paper (GO! is put inside the paper, sized to the board) */
      if (!boxed && P() - t0 > 500 && left > 400) {
        boxed = 1;
        try {
          const pb = document.getElementById('ws-bpre'),
            pp = pb && pb.querySelector(':scope>.ws-paper');
          if (pp) {
            const a = pb.getBoundingClientRect(),
              b = pp.getBoundingClientRect(),
              rel = getComputedStyle(pp).position !== 'static';
            G0.hGoRel = rel;
            if (rel) {
              const bt = a.top + pb.clientTop,
                bl = a.left + pb.clientLeft,
                pt = b.top + pp.clientTop,
                pl = b.left + pp.clientLeft;
              G0.hGoBox = [
                bt - pt,
                pl + pp.clientWidth - (bl + pb.clientWidth),
                pt + pp.clientHeight - (bt + pb.clientHeight),
                bl - pl,
              ].map(v => Math.round(v * 100) / 100 + 'px');
              const cv = pb.querySelector(':scope>.wscover'),
                cc = cv && getComputedStyle(cv),
                pc0 = getComputedStyle(pp);
              /* the cover and the paper under it must be the same flat colour for the fade below */
              G0.hCov =
                cc &&
                cc.backgroundImage === 'none' &&
                pc0.backgroundImage === 'none' &&
                cc.backgroundColor === pc0.backgroundColor &&
                /^rgb\(/.test(cc.backgroundColor)
                  ? cc.backgroundColor
                  : null;
            }
          }
        } catch (e) {
          report(e);
        }
      }
      if (left <= 44) {
        cdW = 0;
        try {
          preHud(g, w);
        } catch (e) {
          report(e);
        }
        return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  /* frame 0 (called by the render in place of lift): only what the eye needs; frame +1: the lift itself */
  WSH.lift = function (g, w, lift0) {
    try {
      if (w.__hgo) return true;
      const pb = document.getElementById('ws-bpre'),
        pc = document.getElementById('ws-pre'),
        GO = WSH.go,
        el = GO && GO.id === g.id ? P() - GO.t : 1e9;
      const paper = pb && pb.querySelector(':scope>.ws-paper');
      if (
        RM() ||
        document.hidden ||
        el > 100 ||
        !pb ||
        !pc ||
        !paper ||
        !w.contains(pb) ||
        ui.g.hGoRel === undefined ||
        !WSC.activeOf(g) ||
        WSC.colVars() !== ui.g.wscCols ||
        WSC.head() !== ui.g.wscHead ||
        Object.keys(wsOwn(g)).length
      )
        return lift0(g, w);
      w.__hgo = 1;
      for (const e of pb.children) if (!e.classList.contains('ws-paper')) e.style.visibility = 'hidden';
      cnt('go0');
      /* GO! and the letter fade: the same node and class the after-hook makes (it finds them and leaves them alone) */
      const d = document.createElement('div');
      d.className = 'wsgo';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<b>GO!</b>';
      d.style.animationDelay = `-${Math.round(el)}ms`;
      const B = ui.g.hGoBox;
      if (ui.g.hGoRel && B) {
        d.style.top = B[0];
        d.style.right = B[1];
        d.style.bottom = B[2];
        d.style.left = B[3];
      }
      paper.appendChild(d);
      setTimeout(
        () => {
          try {
            d.remove();
          } catch (e) {
            report(e);
          }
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
        try {
          const c2 = document.createElement('div');
          c2.className = 'hcov';
          c2.setAttribute('aria-hidden', 'true');
          c2.style.cssText =
            'position:absolute;left:4px;top:4px;right:4px;bottom:4px;z-index:3;pointer-events:none;background:' + C;
          paper.appendChild(c2);
          const a = c2.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 360,
            easing: 'cubic-bezier(.3,.7,.3,1)',
            fill: 'forwards',
          });
          a.currentTime = el;
          const off = () => {
            try {
              c2.remove();
            } catch (e) {
              report(e);
            }
          };
          a.onfinish = off;
          setTimeout(off, 460);
          pc.__hrip = 1;
          setTimeout(() => {
            pc.__hrip = 0;
          }, 620);
          faded = true;
        } catch (e) {
          report(e);
        }
      }
      if (!faded) {
        pc.classList.add('wsrip');
        pc.style.animationDelay = `-${Math.round(el)}ms`;
        pc.__hrip = 1;
        setTimeout(() => {
          try {
            pc.classList.remove('wsrip');
            pc.style.animationDelay = '';
            pc.__hrip = 0;
          } catch (e) {
            report(e);
          }
        }, 540 - el);
      }
      const G0 = ui.g;
      nf(() => {
        w.__hgo = 0;
        if (ui.g !== G0 || !w.isConnected) return;
        let g2 = g,
          ok = false;
        try {
          g2 = cur() || g;
        } catch (e) {
          report(e);
        }
        WSH.split = 1;
        try {
          ok = document.getElementById('ws-bpre') === pb && w.dataset.st !== 'play' && !!lift0(g2, w);
        } catch (e) {
          report(e);
        }
        WSH.split = 0;
        cnt('go1');
        if (!ok) {
          try {
            if (w.dataset.st !== 'play') {
              WSC.force = 1;
              render();
            }
          } catch (e) {
            report(e);
          }
        }
      });
      return true;
    } catch (_) {
      try {
        w.__hgo = 0;
      } catch (__) {}
      return lift0(g, w);
    }
  };
  /* frame +2: the chips turn face up */
  WSH.chips = function (g, chips) {
    if (RM()) return false;
    const G0 = ui.g;
    G0.hFlipHold = 1;
    nf(() => {
      G0.hFlipHold = 0;
      if (ui.g !== G0) return;
      try {
        chips.classList.remove('blank');
        chips.removeAttribute('aria-hidden');
      } catch (e) {
        report(e);
      }
      try {
        if (G0.wseGo) {
          G0.wseGo = P();
          if (WSE.flip) WSE.flip();
        }
      } catch (e) {
        report(e);
      }
      cnt('go2');
    });
    return true;
  };

  /* 3. time's up: no extra render of the play screen; the result comes with the store's echo */
  WSH.endRender = function (c) {
    const id = c && c.id,
      G0 = ui.g;
    let n = 0;
    cnt('endR');
    const chk = () => {
      if (ui.g !== G0) return;
      const w = scene();
      if (!w || w.dataset.gid !== id || w.dataset.st !== 'play') return;
      let g = null;
      try {
        g = cur();
      } catch (e) {
        report(e);
      }
      if ((g && g.status === 'done') || ++n >= 8) {
        try {
          if (drag) ui.needRender = true;
          else render();
        } catch (e) {
          report(e);
        }
        return;
      }
      nf(chk);
    };
    nf(chk);
  };
  WSH.oneEndRender = 1;

  /* 4. a Word Search render carries the screen only: the shell's bookkeeping follows one frame later */
  const BK = {};
  let bkQ = null;
  const bookkeeping = { achCheck, gnBadge, netBar, shellNotify, hereBeat, pushWatch };
  for (const n in bookkeeping) {
    BK[n] = around(bookkeeping[n], next => {
      if (WSH.bk) {
        (bkQ || (bkQ = new Set())).add(n);
        return;
      }
      return next();
    });
  }

  around(render, (next, ...args) => {
    let ws = false;
    try {
      ws = route.screen === 'game' && !ui.navDir && !ui.enter && !!scene() && !(window.GNSTG && GNSTG.run);
    } catch (e) {
      report(e);
    }
    if (!ws) return next(...args);
    WSH.hotT = P();
    WSH.bk = 1;
    try {
      return next(...args);
    } finally {
      WSH.bk = 0;
      if (bkQ) {
        const Q = bkQ;
        bkQ = null;
        nf(() => {
          for (const n of Q)
            try {
              BK[n]();
            } catch (e) {
              report(e);
            }
        });
      }
    }
  });
  /*
   * 5. the letter grid is a keyed range of the diff render: when its markup has not changed since the
   * last full render the 100-144 letters are neither parsed nor compared
   */
  const view0 = G.ws.view;
  G.ws.view = function (g) {
    let h = view0.apply(this, arguments);
    try {
      if (window.gnMkX && typeof h === 'string' && !WSH.noKey) {
        const a = h.indexOf('<div class="ws-cells" id="ws-');
        if (a >= 0) {
          const e = h.indexOf('</div>', a),
            d = h.indexOf('<div', a + 5);
          if (e > a && (d < 0 || d > e)) {
            const seg = h.slice(a, e + 6),
              k = window.gnMkX('wsg', seg, 1);
            if (k !== seg) h = h.slice(0, a) + k + h.slice(e + 6);
          }
        }
      }
    } catch (e) {
      report(e);
    }
    return h;
  };
  G.ws.presheet = true;
  G.ws.prerules = true;
  /*
   * the help sheet is prebuilt while the game sits still: on the ready / Speed start screen or in
   * play, never in the countdown
   */
  G.ws.preQuiet = g => {
    try {
      const w = scene(),
        st = w && w.dataset.st;
      if (!w || !(st === 'ready' || st === 'spre' || st === 'play')) return false;
      return !WSE.quiet || WSE.quiet();
    } catch (_) {
      return false;
    }
  };

  /*
   * 6. HUD faces (about 45 SVG shapes each) change in frames of their own: one face per frame, and
   * not in the two frames after a render or a lift (they used to land in the same frame as the
   * end-of-game render by chance)
   */
  const FQ = new Map();
  let fraf = 0,
    fwait = 0;
  function faceTick() {
    fraf = 0;
    if (!FQ.size) return;
    const t = P();
    if (t - (WSH.hotT || 0) < 30 && ++fwait < 7) {
      fraf = 1;
      requestAnimationFrame(faceTick);
      return;
    }
    fwait = 0;
    const it = FQ.entries().next();
    if (!it.done) {
      const fc = it.value[0],
        html = it.value[1][0],
        m = it.value[1][1];
      FQ.delete(fc);
      try {
        if (fc.isConnected && (fc.dataset.m || '') === m) {
          fc.innerHTML = html;
          WSH.faceT = P();
        }
      } catch (e) {
        report(e);
      }
      cnt('face');
    }
    if (FQ.size) {
      fraf = 1;
      requestAnimationFrame(faceTick);
    }
  }
  WSH.face = function (fc, html, m) {
    try {
      if (document.hidden || !fc || !fc.isConnected) {
        fc.innerHTML = html;
        return;
      }
      FQ.set(fc, [html, m || '']);
      if (!fraf) {
        fraf = 1;
        fwait = 0;
        requestAnimationFrame(faceTick);
      }
    } catch (_) {
      try {
        fc.innerHTML = html;
      } catch (__) {}
    }
  };
  addEventListener(
    'pointerup',
    () => {
      try {
        if (route.screen === 'game' && scene()) WSH.hotT = P();
      } catch (e) {
        report(e);
      }
    },
    true,
  );

  /* after every Word Search render */
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    const r = after0.apply(this, arguments);
    try {
      const w = scene();
      if (w && w.dataset.st === 'cd' && g && w.dataset.gid === g.id) cdWatch();
    } catch (e) {
      report(e);
    }
    return r;
  };
})();
