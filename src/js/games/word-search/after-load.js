/* Word Search: the parts that wait until the app has finished setting itself up */
function wsAfterLoad() {
  (() => {
    /*
     * one big moment at a time. When the result card arrives, the ALL FOUND! / TIME'S UP banner hands
     * over at once (a quick 120 ms fade) instead of fading slowly through the card.
     */
    try {
      new MutationObserver(ms => {
        for (const m of ms)
          for (const n of m.addedNodes) {
            if (
              n &&
              n.nodeType === 1 &&
              n.classList &&
              n.classList.contains('chres') &&
              n.parentNode === document.body
            ) {
              const el = document.querySelector('#view .wse-ban.on');
              if (!el) continue;
              try {
                el.getAnimations().forEach(a => a.cancel());
              } catch (e) {
                report(e);
              }
              try {
                const a = el.animate([{ opacity: 1 }, { opacity: 0 }], {
                  duration: 120,
                  easing: 'ease-in',
                  fill: 'forwards',
                });
                a.onfinish = () => {
                  el.className = 'wse-ban';
                  try {
                    a.cancel();
                  } catch (e) {
                    report(e);
                  }
                };
              } catch (_) {
                el.className = 'wse-ban';
              }
              if (ui.g && ui.g.wseBan) ui.g.wseBan.ms = 0;
            }
          }
      }).observe(document.body, { childList: true });
    } catch (e) {
      report(e);
    }
  })();
  (() => {
    /* the Word Search result card lands with a short spring (the dim still fades), instead of dissolving over the letters */
    try {
      new MutationObserver(ms => {
        for (const m of ms)
          for (const n of m.addedNodes) {
            if (
              n &&
              n.nodeType === 1 &&
              n.classList &&
              n.classList.contains('chres') &&
              n.parentNode === document.body
            ) {
              try {
                const c = cur && cur();
                if (c && c.type === 'ws' && n.dataset.gid === c.id) {
                  n.classList.add('wsres');
                  /* the two figures are drawn one per frame; hold the solid card until both are in, then spring it */
                  const card = n.querySelector('.chrescard');
                  if (card) {
                    n.classList.add('wsrhold');
                    let k = 0;
                    const chk = () => {
                      if (!n.isConnected) return;
                      const pend = card.querySelector('.chrespair svg > [style*="display: none"]');
                      if (pend && ++k < 12) {
                        requestAnimationFrame(chk);
                        return;
                      }
                      n.classList.remove('wsrhold');
                      card.style.animation = 'none';
                      void card.offsetWidth;
                      card.style.animation = '';
                    };
                    requestAnimationFrame(chk);
                  }
                }
              } catch (e) {
                report(e);
              }
            }
          }
      }).observe(document.body, { childList: true });
    } catch (e) {
      report(e);
    }
  })();
  (() => {
    /*
     * Speed round, my copy done, waiting for the other player: no Resign flag in the HUD. The bar
     * keeps Back, Nudge and How to play.
     */
    wsOnHtml((html, g) => {
      if (g.mode !== 'speed' || !html.includes('wsflagh')) return html;
      return html
        .replace(/<button class="wsflag wsflagh"[\s\S]*?<\/button>/, '')
        .replace('<div class="wgmid wsfh">', '<div class="wgmid">');
    });
  })();
  (() => {
    /*
     * the very first open at a screen size used a plain green cover for ~300 ms (the table silhouette
     * only came from a geometry measured on an earlier open). Now that first open gets an estimated
     * table (fit to 375x560, 390x690, 402x746, 430x790, 402x874 within a few px), so the board frame
     * and tray slide in from the first frame. The stage's scene is set later by D17, so the fallback
     * sits behind a property that keeps whatever D17 sets.
     */
    const fb = () => {
      const W = innerWidth,
        H = innerHeight,
        sm = H < 600,
        B = Math.round(Math.min(W - 20, H - 224)),
        top = sm ? 144 : 156,
        l = Math.round((W - B) / 2),
        tt = top + B + 8,
        T = Math.max(40, H - (sm ? 6 : 10) - tt);
      /* measured: board right under the HUD (156, or 144 on short screens), tray from 8 px under it to the bottom */
      return `<div style="position:absolute;left:${l}px;top:${top}px;width:${B}px;height:${B}px;border-radius:18px;background:#A8723C"><div style="position:absolute;left:8px;top:8px;right:8px;bottom:8px;border-radius:11px;background:#FFF8E8"></div></div><div style="position:absolute;left:10px;top:${tt}px;width:${W - 20}px;height:${T}px;border-radius:16px;background:rgba(0,0,0,.2)"></div>`;
    };
    /* the bar and HUD as plain shapes too (measured: buttons at 16 / W-210 / W-160 / W-60, avatars 10 and W-78, the cap pill
   143 wide at the centre), so the cover never reads as a blank screen, on first open or on Rematch */
    const chrome = () => {
      const W = innerWidth,
        c = (x, y, d, bg) =>
          `<div style="position:absolute;left:${x}px;top:${y}px;width:${d}px;height:${d}px;border-radius:50%;background:${bg}"></div>`;
      return (
        c(16, 10, 44, 'rgba(0,0,0,.22)') +
        c(W - 210, 10, 44, 'rgba(0,0,0,.22)') +
        c(W - 160, 10, 44, 'rgba(0,0,0,.22)') +
        c(W - 60, 10, 44, 'rgba(255,255,255,.22)') +
        c(22, innerHeight < 600 ? 66 : 70, 44, 'rgba(255,255,255,.2)') +
        c(W - 66, innerHeight < 600 ? 66 : 70, 44, 'rgba(255,255,255,.2)') +
        `<div style="position:absolute;left:${Math.round(W / 2 - 72)}px;top:${innerHeight < 600 ? 66 : 70}px;width:143px;height:${innerHeight < 600 ? 28 : 32}px;border-radius:99px;background:rgba(255,214,10,.55)"></div>`
      );
    };
    /*
     * the cover carries a copy of the REAL ready card (faces, "8 hidden words", I'm ready), recorded
     * from the last real lobby at this screen size, in the same place, so the cross-fade has nothing
     * to ghost. Buttons in the copy have no data-act or id. The word pills are left out (the real
     * ones depend on the new words), so the tray fades in alone.
     */
    const LK = 'gn-ws-lobcard4';
    let LOB = Saved.json(LK, {});
    let OPENMODE = null;
    const om = e => {
      try {
        const b = e.target && e.target.closest && e.target.closest('[data-act=ws-play]');
        if (b) OPENMODE = b.dataset.v === 'speed' ? 'speed' : 'race';
      } catch (e) {
        report(e);
      }
    };
    document.addEventListener('pointerdown', om, { capture: true, passive: true });
    document.addEventListener('click', om, { capture: true, passive: true });
    const lobRec = () => {
      try {
        const w = document.querySelector('#view>.wgw.ws.wsc');
        if (
          !w ||
          !(w.dataset.st === 'ready' || w.dataset.st === 'spre') ||
          (window.StagedOpen && (StagedOpen.run || StagedOpen.pre))
        )
          return;
        const ov = w.querySelector('.wsover'),
          b = w.querySelector('.ws-board');
        if (!ov || !b || ov.querySelector('.wsrd.on') || !ov.querySelector('[data-act=ws-ready],[data-act=ws-go]'))
          return;
        const k = innerWidth + 'x' + innerHeight + (w.dataset.st === 'spre' ? 's' : 'r');
        if (LOB[k] && LOB[k].t > Date.now() - 6e4) return;
        const r = b.getBoundingClientRect();
        const html = ov.outerHTML.replace(/\sdata-[a-z-]+="[^"]*"/g, '');
        /* keep ids: the faces' gradients are url(#id) inside the same svg */ if (html.length > 20000) return;
        LOB[k] = {
          t: Date.now(),
          B: Math.round(r.width),
          ws: (w.getAttribute('style') || '').replace(/height:[^;]*;?/, ''),
          bs: b.getAttribute('style') || '',
          html,
        };
        Saved.set(LK, JSON.stringify(LOB));
      } catch (e) {
        report(e);
      }
    };
    wsOnDraw(g => {
      if (g && g.status === 'active') {
        const go = () => lobRec();
        if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 });
        else setTimeout(go, 600);
      }
    });
    /*
     * before the round starts, the cover also carries the ready card (card, two faces, the yellow I'm
     * ready bar) and the row of word pills, placed from the board and tray shapes, so the slide lands
     * on the real scene with no blank board.
     */
    /* the staged open only runs for a new game (from the sheet) or a Rematch, so the scene under it is always the ready card */
    const lobby = h => {
      try {
        let g = null;
        try {
          g = cur();
        } catch (e) {
          report(e);
        }
        if (!g || g.type !== 'ws') g = {};
        const m = h.match(/left:(\d+)px;top:(\d+)px;width:(\d+)px;height:\d+px;border-radius:18px/),
          u = h.match(/left:(\d+)px;top:(\d+)px;width:(\d+)px;height:(\d+)px;border-radius:16px/);
        if (!m) return '';
        const [l, t, B] = [m[1], m[2], m[3]].map(Number),
          cw = Math.round(B * 0.864),
          ch = 246,
          cx = Math.round(l + (B - cw) / 2),
          cy = Math.round(t + (B - ch) / 2),
          mid = cx + cw / 2;
        const box = (x, y, w, hh, r, bg, ex) =>
          `<div style="position:absolute;left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(w)}px;height:${Math.round(hh)}px;border-radius:${r};background:${bg};${ex || ''}"></div>`;
        let mode = 'race';
        try {
          const c = cur();
          if (OPENMODE && route.screen !== 'game') mode = OPENMODE;
          else if (c && c.type === 'ws') mode = c.mode === 'speed' ? 'speed' : 'race';
          else if (OPENMODE) mode = OPENMODE;
        } catch (e) {
          report(e);
        }
        let C = LOB[innerWidth + 'x' + innerHeight + (mode === 'speed' ? 's' : 'r')];
        /* no recorded card at this size yet (a phone's very first game): the same markup the game writes, built here */
        if (!C || C.B !== B) {
          try {
            const op = other(me),
              one = p =>
                `<span class="wsrd ${p}"><i class="chface">${CH.mini(p, '')}</i><em>${p === me ? 'You' : esc(nm(p))}</em><b>${mode === 'speed' ? 'Not started' : 'Not yet'}</b></span>`;
            let cv = '';
            try {
              cv = WordSearchLayout.colVars();
            } catch (e) {
              report(e);
            }
            C = {
              B,
              ws: `--B:${B}px;${cv}`,
              bs: '',
              html:
                mode === 'speed'
                  ? `<div class="wsover"><h3>Speed round</h3><div class="wsrdrow">${one(me)}<u aria-hidden="true">VS</u>${one(op)}</div><button class="btn wgbtn">Start my clock</button></div>`
                  : `<div class="wsover"><h3>${(g.words || []).length || 8} hidden words</h3><div class="wsrdrow">${one(me)}<u aria-hidden="true">VS</u>${one(op)}</div><button class="btn wgbtn">I’m ready</button></div>`,
            };
          } catch (_) {
            C = null;
          }
        }
        if (C && C.B === B) {
          let html = C.html;
          const nw = (g.words || []).length;
          if (nw) html = html.replace(/<h3>\d+ hidden words<\/h3>/, `<h3>${nw} hidden words</h3>`);
          return `<div class="navclone" style="position:absolute;inset:0;pointer-events:none"><div class="wgw ws wsc" data-st="ready" style="${C.ws};position:absolute;left:0;top:0;width:100%;height:100%;margin:0;padding:0;background:none"><div class="ws-board pre" style="${C.bs};position:absolute;left:${l}px;top:${t}px;width:${B}px;height:${B}px;margin:0;background:none;box-shadow:none">${html}</div></div></div>`;
        }
        let o =
          box(
            cx,
            cy,
            cw,
            ch,
            '20px',
            '#FFFAEE',
            'border:3px solid #3A2410;box-sizing:border-box;box-shadow:0 10px 30px rgba(0,0,0,.35)',
          ) +
          `<div style="position:absolute;left:${cx}px;top:${cy + 15}px;width:${cw}px;text-align:center;font:800 1.35rem var(--display,system-ui);color:#3A2410">${(g.words || []).length || 8} hidden words</div>` +
          box(mid - 98, cy + 55, 60, 60, '50%', '#F1E6D0') +
          box(mid + 38, cy + 55, 60, 60, '50%', '#F1E6D0') +
          box(cx + 17, cy + 178, cw - 34, 49, '99px', '#FFD60A') +
          `<div style="position:absolute;left:${cx}px;top:${cy + 193}px;width:${cw}px;text-align:center;font:900 15px/19px var(--body,system-ui);color:#3A2E00">I’m ready</div>`;
        try {
          const lab = (x, tx) =>
            `<div style="position:absolute;left:${Math.round(x - 48)}px;top:${cy + 121}px;width:96px;text-align:center;font:800 12px system-ui;color:#3A2410">${esc(tx)}</div>`;
          o += lab(mid - 68, 'You') + lab(mid + 68, nm(other(me)));
        } catch (e) {
          report(e);
        }
        if (0 && u) {
          const [ul, ut, uw, uh] = [u[1], u[2], u[3], u[4]].map(Number),
            ph = uh < 100 ? 26 : 40,
            gap = ph < 30 ? 4 : 7,
            rows = Math.max(1, Math.min(3, Math.floor((uh - 8 + gap) / (ph + gap)))),
            n = (g.words || []).length || 8,
            per = Math.ceil(n / rows),
            pw = Math.min(ph < 30 ? 62 : 110, (uw - 20) / per - 12),
            ev = (uh - rows * ph) / (rows + 1);
          for (let r = 0, k = 0; r < rows; r++) {
            const c = Math.min(per, n - k);
            k += c;
            const x0 = ul + (uw - (c * pw + (c - 1) * 12)) / 2;
            for (let i = 0; i < c; i++)
              o += box(x0 + i * (pw + 12), ut + ev * (r + 1) + r * ph, pw, ph, '99px', 'rgb(15,95,73)');
          }
        }
        return o;
      } catch (_) {
        return '';
      }
    };
    try {
      const S = G.ws.stage;
      if (S) {
        let inner = S.scene;
        Object.defineProperty(S, 'scene', {
          configurable: true,
          enumerable: true,
          set(f) {
            inner = f;
          },
          get() {
            return function () {
              let h = '';
              try {
                h = inner ? inner.apply(this, arguments) : '';
              } catch (e) {
                report(e);
              }
              h = h || fb();
              return h + lobby(h) + chrome();
            };
          },
        });
      }
    } catch (e) {
      report(e);
    }
  })();

  (() => {
    /*
     * Speed round: "Start my clock" runs the same 3-2-1 as the race (same big digit, punch, tok/tick
     * notes and buzz) on the blank paper, and the clock starts at GO, not on the tap. A render during
     * the count keeps it (re-attached).
     */
    let CD = null;
    const vib = p => {
      navigator.vibrate(p);
    };
    const punch = el => {
      try {
        if (GN_RM || !el.animate) return;
        el.animate(
          [
            { transform: 'scale(1.75)', opacity: 0.35 },
            { transform: 'scale(.93)', opacity: 1, offset: 0.6 },
            { transform: 'scale(1)', opacity: 1 },
          ],
          { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' },
        );
      } catch (e) {
        report(e);
      }
    };
    function attach() {
      if (!CD) return null;
      const c = cur();
      if (!c || c.id !== CD.id || route.screen !== 'game') {
        CD = null;
        return null;
      }
      let el = document.getElementById('ws-cd3');
      if (el) return el;
      const ov = document.querySelector('#view .wgw.ws .wsover');
      if (!ov) return null;
      const d = document.createElement('div');
      d.className = 'wscd wscd2';
      d.innerHTML = `<b id="ws-cd3"></b><span>${(c.words || []).length} words · your clock</span>`;
      ov.replaceWith(d);
      return document.getElementById('ws-cd3');
    }
    function loop() {
      if (!CD) return;
      const el = attach();
      const left = CD.at - performance.now();
      if (left <= 0) {
        const c = CD;
        CD = null;
        gnFx('coin', { pitch: 1.25 });
        gnFx('whoosh', { vol: 0.5 });
        vib([30, 40, 60]);
        try {
          c.go();
        } catch (e) {
          report(e);
        }
        return;
      }
      const k = String(Math.ceil(left / 1000));
      if (el && el.dataset.k !== k) {
        el.dataset.k = k;
        el.textContent = k;
        punch(el);
        const pt = k === '3' ? 1 : k === '2' ? 1.12 : 1.26;
        gnFx('tok', { pitch: pt });
        gnFx('tick', { pitch: pt });
        vib(20);
      }
      requestAnimationFrame(loop);
    }
    const act0 = G.ws.act;
    G.ws.act = function (a, t, g) {
      if (a === 'ws-go' && g && g.mode === 'speed' && !practice && !((g.times || {})[me] || {}).start) {
        if (CD) return;
        const self = this,
          args = arguments;
        CD = { id: g.id, at: performance.now() + 3000, go: () => act0.apply(self, args) };
        requestAnimationFrame(loop);
        gnFx('tap');
        vib(20);
        return;
      }
      /* a double tap on I'm ready must not land on "Start without" (same spot) and start the game alone */
      if (a === 'ws-clock' && g) {
        const r = (g.ready || {})[me] || 0;
        if (r && Date.now() + (window.clockOffset || 0) - r < 1600) return;
      }
      return act0.apply(this, arguments);
    };
    wsOnDraw(() => {
      if (CD) attach();
    });
  })();

  (() => {
    /*
     * P23b: a lone first tap does not wait forever. After 3.5 s with no second tap the start dot, the
     * guide beams and the letter in the capsule fade away (soft tick), so a stray tap costs nothing.
     */
    let last = null,
      at = 0;
    setInterval(() => {
      const s = ui.g ? ui.g.wsStart : null,
        t = performance.now();
      if (s == null || drag) {
        last = s;
        at = t;
        return;
      }
      if (s !== last) {
        last = s;
        at = t;
        return;
      }
      if (t - at > 3500) {
        const g = cur();
        if (!g || g.type !== 'ws' || route.screen !== 'game') return;
        ui.g.wsStart = null;
        last = null;
        try {
          wsDot(null);
        } catch (e) {
          report(e);
        }
        wsbPvOff();
        gnFx('tick', { vol: 0.45, pitch: 0.8 });
      }
    }, 250);
  })();

  (() => {
    /*
     * P6b / P30b: no:has selectors (they made the browser re-check styles on every change: style time
     * +50%). The bar gets a plain class while Word Search is on screen, and the live ready card is
     * tagged while the open cover is up so it never plays its own fade-in after the cover hands over.
     */
    const tagBar = () => {
      const b = document.querySelector('.bar.gbar');
      if (!b) return;
      const on = !!document.querySelector('#view>.wgw.ws');
      if (b.classList.contains('wsbar') !== on) b.classList.toggle('wsbar', on);
    };
    around(render, (next, ...args) => {
      const r = next(...args);
      tagBar();
      return r;
    });
    wsOnDraw(() => {
      tagBar();
    });
    let coverOn = false,
      offAt = -1e9;
    const tagCard = () => {
      document.querySelectorAll('#view .wsover:not(.wsnoin)').forEach(e => e.classList.add('wsnoin'));
    };
    const loop = () => {
      if (!coverOn) return;
      tagCard();
      requestAnimationFrame(loop);
    };
    try {
      new MutationObserver(ms => {
        for (const m of ms) {
          for (const n of m.addedNodes)
            if (n && n.id === 'gnstgc') {
              coverOn = true;
              tagCard();
              requestAnimationFrame(loop);
            }
          for (const n of m.removedNodes)
            if (n && n.id === 'gnstgc') {
              tagCard();
              coverOn = false;
              offAt = performance.now();
            }
        }
      }).observe(document.body, { childList: true });
    } catch (e) {
      report(e);
    }
    /* a card first drawn just after the cover left (the open builds it a piece per frame) does not fade in either */
    wsOnDraw(() => {
      if (coverOn || performance.now() - offAt < 900) tagCard();
    });
    tagBar();
  })();

  (() => {
    /* when the other player takes your hinted word and the hint comes back, say so (capsule + soft ding) */
    const HS = {};
    wsOnDraw(g => {
      if (g && g.type === 'ws' && g.status === 'active' && g.mode !== 'speed') {
        const st = WordSearchStart.hintState(g),
          pv = HS[g.id];
        HS[g.id] = st;
        if (pv && pv !== 'new' && st === 'new') {
          wsMsg('Your hint is back', 'say', 2000);
          gnFx('ding', { vol: 0.7, pitch: 1.2 });
        }
      }
    });
  })();
}
if (document.readyState === 'complete') setTimeout(wsAfterLoad, 60);
else addEventListener('load', () => setTimeout(wsAfterLoad, 60));
