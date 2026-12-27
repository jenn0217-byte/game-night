/* Dominos rework. Runs inside the app main closure; installs after load. */
window.dominoTable = function () {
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
  const TM = G.mtrain;
  if (TM) {
    TM.ownSent = true; /* the table already says SENT */
    /*
     * remember the table's shape per screen size, so opening a game doesn't render twice (first
     * render measured, then re-rendered)
     */
    const K = () => {
      try {
        return 'gn-mt-ar-' + vpKey();
      } catch (_) {
        return 'gn-mt-ar';
      }
    };
    let FH = null;
    try {
      FH = JSON.parse(localStorage.getItem('gn-mt-fh') || 'null');
    } catch (e) {
      report(e);
    } /* last fitted height + bottom padding of the table area, per screen size */
    const v0 = TM.view;
    TM.view = function (g) {
      if (!ui.g.mtAR) {
        try {
          const v = +localStorage.getItem(K());
          if (v > 0.2 && v < 5) ui.g.mtAR = v;
        } catch (e) {
          report(e);
        }
      }
      let h = v0.apply(this, arguments);
      /*
       * write the size the game's own fit is about to set straight into the markup, so after finds
       * nothing to change and the page is laid out once, not three times
       */
      try {
        if (!FH || FH.k !== K()) {
          /* first open on this screen: work the size out from the page as it is now (already laid out, so no extra layout) */
          const v = document.getElementById('view'),
            vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
            pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
          if (v) {
            const bar = v.querySelector('.bar');
            const top =
              v.getBoundingClientRect().top +
              (bar && document.body.classList.contains('ingame')
                ? bar.getBoundingClientRect().height
                : +(localStorage.getItem('gn-mt-bar') || 54));
            FH = { k: K(), h: Math.max(380, Math.floor(vh - top)) + 'px', pb: pb + 'px', guess: 1 };
            window.__mtGuess = FH.h;
          }
        }
      } catch (e) {
        report(e);
      }
      try {
        if (FH && FH.k === K())
          h = h
            .replace('<div class="mtwrap">', `<div class="mtwrap" style="height: ${FH.h}; --pb: ${FH.pb};">`)
            .replace('<div class="mttable">', '<div class="mttable" style="touch-action: none;">');
      } catch (e) {
        report(e);
      }
      return h;
    };
    const a0 = TM.after;
    TM.after = function (g) {
      const r = a0.apply(this, arguments);
      requestAnimationFrame(fitTitle);
      try {
        if (ui.g.mtAR) localStorage.setItem(K(), String(ui.g.mtAR.toFixed(4)));
        const w = document.querySelector('#view .mtwrap');
        if (w && w.style.height && (!FH || FH.k !== K() || FH.h !== w.style.height)) {
          FH = { k: K(), h: w.style.height, pb: w.style.getPropertyValue('--pb') };
          localStorage.setItem('gn-mt-fh', JSON.stringify(FH));
          const b2 = document.querySelector('#view .bar');
          if (b2)
            localStorage.setItem(
              'gn-mt-bar',
              String(
                Math.round(w.getBoundingClientRect().top - document.getElementById('view').getBoundingClientRect().top),
              ),
            );
        }
      } catch (e) {
        report(e);
      }
      return r;
    };
  }
};
setTimeout(() => {
  try {
    window.dominoTable();
  } catch (e) {
    console.error('dom28a', e);
  }
}, 0);
window.mexicanTrainRails = function () {
  if (window.mexicanTrainRailsReady) return;
  window.mexicanTrainRailsReady = 1;
  const TM = G.mtrain;
  if (!TM) return;
  const RM = () => {
    try {
      return matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  };
  const fx = (k, o) => {
    try {
      gnFx(k, o);
    } catch (e) {
      report(e);
    }
  };
  const tot = (g, p) => ((g.scores && g.scores[p]) || []).reduce((a, b) => a + b, 0);
  /* #14 final totals on the result card */
  TM.resLine = g => {
    const o = other(me);
    if (g.resigned) return g.resigned === me ? 'You resigned' : `${nameOf(g.resigned)} resigned`;
    return `You ${tot(g, me)} · ${nameOf(o)} ${tot(g, o)} (lowest wins)`;
  };
  /* #8 hold the board that ended the round ~1.2 s (last tile highlighted) before the round sheet */
  const HOLD = 1200,
    held = {};
  const holdG = g => {
    const R = g && g.rend;
    if (!R || !R.fin) return null;
    try {
      if (mtSeen(g.id + '-r') === String(R.round)) return null;
    } catch (_) {
      return null;
    }
    const k = g.id + '-' + R.round;
    if (!held[k]) held[k] = performance.now();
    const left = HOLD - (performance.now() - held[k]),
      beat = left > 0;
    if (beat && !held[k + 't']) {
      held[k + 't'] = 1;
      setTimeout(() => {
        const c = cur();
        if (c && c.id === g.id && route.screen === 'game') render();
      }, left + 20);
    }
    let F;
    try {
      F = JSON.parse(R.fin);
    } catch (_) {
      return null;
    }
    return {
      ...g,
      trains: F.trains,
      hands: F.hands,
      last: F.last,
      bone: new Array(F.nb || 0).fill('0-0'),
      pend: null,
      rend: beat ? null : R,
      round: R.round,
      status: beat ? 'active' : g.status,
      turn: '_',
      drew: 0,
      __fin: R,
    };
  };
  const v1 = TM.view;
  TM.view = function (g) {
    try {
      return vw.apply(this, arguments);
    } finally {
    }
  };
  const vw = function (g) {
    /* #2 remember where the camera was, so the new view can ease from there */
    try {
      const el = document.querySelector('#view .mtzw');
      {
        const rw = document.querySelector('#view .mtrow');
        Z.rsl = rw && Z.id === g.id ? rw.scrollLeft : 0;
      }
      Z.prev =
        el && Z.id === g.id
          ? el.getAnimations && el.getAnimations().length
            ? getComputedStyle(el).transform
            : el.style.transform
          : null;
      Z.id = g.id;
    } catch (_) {
      Z.prev = null;
    }
    const h0 = holdG(g);
    let h = v1.call(this, h0 || g, ...[].slice.call(arguments, 1));
    if (h0) {
      try {
        const tt = document.getElementById('toast');
        if (tt && !tt.hidden && !held['x' + g.id + h0.__fin.round]) {
          held['x' + g.id + h0.__fin.round] = 1;
          tt.hidden = true;
        }
      } catch (e) {
        report(e);
      }
      const R = h0.__fin,
        cap = R.out ? (R.out === me ? 'You went out!' : esc(nameOf(R.out)) + ' went out!') : 'BLOCKED!';
      h = h
        .replace(/<span class="mtcap[^"]*">[^<]*<\/span>/, `<span class="mtcap go mtfin">${cap}</span>`)
        .replace('<div class="mtwrap"', '<div class="mtwrap mtholding"');
    }
    if (g.status === 'done' && g.resigned) {
      const t = g.resigned === me ? 'You resigned' : esc(nameOf(g.resigned)) + ' resigned';
      h = h.replace(/(<div class="mtmid">[\s\S]*?<small>)[\s\S]*?(<\/small><\/div>)/, '$1' + t + '$2');
    }
    return h;
  };
  const Z = { id: null, prev: null };
  /* #10 sounds on taps that were silent */
  document.addEventListener(
    'click',
    e => {
      const t = e.target.closest && e.target.closest('[data-act]');
      if (!t) return;
      const a = t.dataset.act;
      if (a === 'mtrain-zin' || a === 'mtrain-zout' || a === 'mtrain-z0')
        fx('tick', { vol: 0.5, pitch: a === 'mtrain-zout' ? 0.85 : 1.1 });
      else if (a === 'mtrain-rok') fx('tick', { vol: 0.5 });
      else if (a === 'mtrain-pick' || a === 'mtrain-play') {
        if (a === 'mtrain-play' || document.querySelectorAll('#view .mtspoke').length) {
          const ts = document.getElementById('toast');
          if (
            ts &&
            !ts.hidden &&
            /picked up|fit|cover the double|pick up a tile|PASS|Waiting|glowing/i.test(ts.textContent)
          )
            ts.hidden = true;
        } /* #3 remember the rack tile so it can fly to the train */
        const b = a === 'mtrain-pick' ? t : document.querySelector('#view .mth.sel');
        if (b) {
          const sv = b.querySelector('svg');
          FLY = {
            s: b.dataset.s || (ui.g.mtSel && ui.g.mtSel.s),
            r: (sv || b).getBoundingClientRect(),
            html: sv ? sv.outerHTML : '',
            t: performance.now(),
          };
        }
      }
    },
    true,
  );
  let FLY = null,
    MYF = null;
  const doneNew = {},
    OPP = {};
  document.addEventListener(
    'click',
    e => {
      try {
        const w = document.querySelector('#view .mtwrap');
        if (!w || !ui.g.mtSel) return;
        const g = cur();
        if (!g || g.type !== 'mtrain') return;
        const pk = e.target.closest && e.target.closest('[data-act=mtrain-pick]');
        const onTable = e.target.closest && e.target.closest('.mttable') && !e.target.closest('[data-act]');
        if ((pk && pk.classList.contains('sel')) || onTable) {
          e.stopPropagation();
          e.preventDefault();
          ui.g.mtSel = null;
          fx('tick', { vol: 0.35, pitch: 0.8 });
          render();
        }
      } catch (e) {
        report(e);
      }
    },
    true,
  );
  const a1 = TM.after;
  TM.after = function (g) {
    const r = a1.apply(this, arguments);

    try {
      post(g);
    } catch (e) {
      console.error('mtR1', e);
    }

    return r;
  };
  function post(g) {
    const w = document.querySelector('#view .mtwrap');
    if (!w) return;
    /* rows too wide for the screen scroll sideways (class set first, so the scroll-into-view below works) */ w.querySelectorAll(
      '.mtrow',
    ).forEach(r => {
      r.classList.remove('mtscroll');
      if (r.scrollWidth > r.clientWidth + 2) r.classList.add('mtscroll');
    });
    const tb = w.querySelector('.mttable'),
      sv = tb && tb.querySelector('svg.mtsvg'),
      zw = tb && tb.querySelector('.mtzw');
    /*
     * live: its floating zoom buttons sit on the table; while you pick a train they step aside so
     * they never cover a glowing end
     */
    if (tb) tb.classList.toggle('mtsel', !!tb.querySelector('.mtspoke.can'));
    /* #9 toasts sit on the top edge of the table, clear of the title and header buttons */
    {
      /* (r7 #2) toasts sit over the status line between the two players, never on the board */ const md =
          w.querySelector('.mthud .mtmid'),
        tr = (md || tb) && (md || tb).getBoundingClientRect();
      if (tr) {
        const ds = document.documentElement.style;
        ds.setProperty('--mtTop', Math.round(md ? tr.top : tr.top + 6) + 'px');
        if (md) {
          ds.setProperty('--mtW', Math.round(tr.width + 4) + 'px');
          ds.setProperty('--mtH', Math.round(tr.height) + 'px');
        }
      }
    }
    /* #5 labels never under 11 px on screen however small the table gets */
    if (sv) {
      const vb = (sv.getAttribute('viewBox') || '').split(/\s+/).map(Number),
        br = sv.getBoundingClientRect(),
        z = mtZ(g).s || 1,
        k = Math.min(br.width / z / vb[2], br.height / z / vb[3]) * z;
      if (k > 0) {
        const need = 12 / k;
        {
          /* (r4 #2) smallest board tile: about 24 px long on screen at the table's base scale; older tiles fold into +N */ const k0 =
              k / z,
            lm = Math.min(62, Math.max(40, Math.ceil(30 / k0 / 2) * 2));
          if (window.__mtLmin !== lm) {
            window.__mtLmin = lm;
            if (!post.rr) {
              post.rr = 1;
              setTimeout(() => {
                post.rr = 0;
                const c = cur();
                if (c && c.id === g.id && route.screen === 'game') render();
              }, 0);
            }
          }
        }
        sv.querySelectorAll('.mtbonel,.mtmore,.mtbonen').forEach(t => {
          const base = parseFloat(getComputedStyle(t).fontSize) || 8;
          if (t.classList.contains('mtbonel') && need > base * 1.35) {
            t.style.display = 'none';
            return;
          }
          if (base < need * (t.classList.contains('mtbonen') ? 1.3 : 1))
            t.style.setProperty(
              'font-size',
              (need * (t.classList.contains('mtbonen') ? 1.3 : 1)).toFixed(1) + 'px',
              'important',
            );
        });
        /* (r2 #3) every glowing open end gets an invisible tap circle of 48 px on screen */
        sv.querySelectorAll('.mtspoke[data-act]').forEach(sp => {
          const rc = sp.querySelector('.mtslot rect');
          if (!rc || sp.querySelector('.mthitc')) return;
          const cx = +rc.getAttribute('x') + +rc.getAttribute('width') / 2,
            cy = +rc.getAttribute('y') + +rc.getAttribute('height') / 2;
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('class', 'mthitc');
          c.setAttribute('cx', cx.toFixed(1));
          c.setAttribute('cy', cy.toFixed(1));
          c.setAttribute('r', (24 / k).toFixed(1));
          c.setAttribute('fill', 'transparent');
          sp.appendChild(c);
        });
        sv.querySelectorAll('.mtslot').forEach(s => {
          const t = s.querySelector('.mtslotn'),
            rc = s.querySelector('rect');
          if (!t || !rc) return;
          const base = parseFloat(t.style.fontSize) || 8;
          if (base >= need) return;
          const f = Math.min(2.6, need / base),
            cx = +rc.getAttribute('x') + +rc.getAttribute('width') / 2,
            cy = +rc.getAttribute('y') + +rc.getAttribute('height') / 2;
          s.setAttribute(
            'transform',
            `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${f.toFixed(2)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`,
          );
        });
      }
    }
    if (sv)
      sv.querySelectorAll('.mtmore').forEach(t => {
        if (t.previousSibling && t.previousSibling.classList && t.previousSibling.classList.contains('mtmorebg'))
          return;
        let b;
        try {
          b = t.getBBox();
        } catch (_) {
          return;
        }
        if (!b || !b.width) return;
        const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'),
          p = b.height * 0.25;
        r.setAttribute('class', 'mtmorebg');
        r.setAttribute('x', (b.x - p * 1.4).toFixed(1));
        r.setAttribute('y', (b.y - p * 0.6).toFixed(1));
        r.setAttribute('width', (b.width + p * 2.8).toFixed(1));
        r.setAttribute('height', (b.height + p * 1.2).toFixed(1));
        r.setAttribute('rx', ((b.height + p * 1.2) / 2).toFixed(1));
        r.setAttribute('fill', 'rgba(20,12,6,.82)');
        t.parentNode.insertBefore(r, t);
        t.parentNode.appendChild(r);
        t.parentNode.appendChild(t);
      });
    if (sv && !sv.querySelector('.mtslottop')) {
      const top = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      top.setAttribute('class', 'mtslottop');
      top.setAttribute('aria-hidden', 'true');
      sv.querySelectorAll('.mtslot').forEach(s => top.appendChild(s.cloneNode(true)));
      sv.appendChild(top);
    }
    /* #2 the camera eases to its new framing instead of jumping */
    /*
     * short phones: the auto view keeps the board's tiles and end numbers clear of the floating Sort
     * and zoom buttons (shrinks a little only when they would meet)
     */
    if (tb && zw && sv && w.classList.contains('mtshort') && !mtZ(g).user) {
      const fl = [...tb.querySelectorAll('.mtfloat button')].map(b => b.getBoundingClientRect()).filter(f => f.width);
      if (fl.length) {
        const z = mtZ(g);
        for (let i = 0; i < 6; i++) {
          const hitb = [...sv.querySelectorAll('.mtpiece,.mtslot rect,.mtloco')].some(e => {
            const r = e.getBoundingClientRect();
            return fl.some(
              f => r.left < f.right + 3 && r.right > f.left - 3 && r.top < f.bottom + 3 && r.bottom > f.top - 3,
            );
          });
          if (!hitb) break;
          z.s *= 0.93;
          z.y = (z.y || 0) - 10;
          zw.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.s})`;
        }
      }
    }
    if (zw && Z.prev && !RM()) {
      const to = zw.style.transform;
      if (to && Z.prev !== to && Z.prev !== 'none') {
        try {
          zw.animate([{ transform: Z.prev }, { transform: to }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
        } catch (e) {
          report(e);
        }
      }
    }
    Z.prev = null;
    /*
     * #3 + r7 #4/#5: played tiles fly in (mine from the rack, theirs from their picture). Both
     * survive a re-render mid-flight,
     *     land at the board's final size (measured at the camera's end framing), and the open-end
     *     number changes when the tile lands.
     */
    const L = g.last,
      pc = w.querySelector('.mtpiece.new');
    if (L && L.kind === 'play' && sv) {
      const key = g.id + L.id,
        now = performance.now();
      const spk = sv.querySelector('.mtspoke.' + (L.tr === 'mx' ? 'mx' : L.tr === me ? 'mine' : 'theirs'));
      const last = spk && [...spk.querySelectorAll('.mtpiece')].pop();
      const slots = () => {
        const sp = [...sv.querySelectorAll('.mtspoke')],
          i = sp.indexOf(spk),
          tp = sv.querySelector('.mtslottop');
        return [spk && spk.querySelector('.mtslot'), tp && i >= 0 ? tp.children[i] : null].filter(Boolean);
      };
      const hideChip = rem => {
        /* (r9 #1/#2) only the number hides; the pill stays put, then pulses in place when the tile lands */ slots().forEach(
          e => {
            const t = e.querySelector('.mtslotn');
            if (t) t.style.opacity = '0';
            e.classList.add('mtwait');
          },
        );
        clearTimeout(post.chipT);
        post.chipT = setTimeout(
          () => {
            const s2 = document.querySelector('#view svg.mtsvg');
            if (!s2) return;
            s2.querySelectorAll('.mtslot.mtwait').forEach(e => {
              e.classList.remove('mtwait');
              const t = e.querySelector('.mtslotn');
              if (t) t.style.opacity = '';
              [...e.children].forEach(c => {
                try {
                  c.style.transformBox = 'fill-box';
                  c.style.transformOrigin = 'center';
                  c.animate(
                    [{ transform: 'scale(.75)' }, { transform: 'scale(1.15)', offset: 0.6 }, { transform: 'none' }],
                    { duration: 180, easing: 'ease-out' },
                  );
                } catch (e) {
                  report(e);
                }
              });
            });
          },
          Math.max(0, rem),
        );
      };
      const endCam = () => {
        const an = zw && zw.getAnimations ? zw.getAnimations() : [];
        const cur0 = an.map(a => a.currentTime);
        an.forEach(a => {
          try {
            a.pause();
            a.currentTime = a.effect.getTiming().duration;
          } catch (e) {
            report(e);
          }
        });
        return () =>
          an.forEach((a, i) => {
            try {
              a.currentTime = cur0[i];
              a.play();
            } catch (e) {
              report(e);
            }
          });
      };
      if (!doneNew[key]) {
        doneNew[key] = now;
        if (L.by === me && FLY && L.s === FLY.s && now - FLY.t < 2500 && FLY.html && !RM() && last) {
          const src = FLY.r,
            fh = FLY.html.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ');
          FLY = null;
          const back = endCam();
          const dst = last.getBoundingClientRect();
          back();
          if (dst.width > 2 && src.width > 2) {
            const vert = src.height > src.width,
              dv = dst.height > dst.width,
              rot = vert !== dv,
              dl = Math.max(dst.width, dst.height),
              sl = Math.max(src.width, src.height),
              sc = dl / sl;
            const c = document.createElement('div');
            c.className = 'mtfly';
            c.style.cssText = `position:fixed;left:${src.left}px;top:${src.top}px;width:${src.width}px;height:${src.height}px;z-index:40;pointer-events:none`;
            c.innerHTML = fh;
            document.body.appendChild(c);
            const dx = dst.left + dst.width / 2 - (src.left + src.width / 2),
              dy = dst.top + dst.height / 2 - (src.top + src.height / 2);
            const an = c.animate(
              [
                { transform: 'translate(0,-4px) scale(1.06)' },
                {
                  transform: `translate(${dx * 0.55}px,${dy * 0.55 - 18}px) rotate(${rot ? (dx < 0 ? -60 : 60) : 0}deg) scale(${(1 + sc) / 2})`,
                  offset: 0.55,
                },
                { transform: `translate(${dx}px,${dy}px) rotate(${rot ? (dx < 0 ? -90 : 90) : 0}deg) scale(${sc})` },
              ],
              { duration: 300, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' },
            );
            MYF = { key, c, t0: now };
            const land = () => {
              if (!c.isConnected) return;
              c.remove();
              MYF = null;
              const s2 = document.querySelector('#view svg.mtsvg');
              const sp2 =
                s2 && s2.querySelector('.mtspoke.' + (L.tr === 'mx' ? 'mx' : L.tr === me ? 'mine' : 'theirs'));
              const p2 = sp2 && [...sp2.querySelectorAll('.mtpiece')].pop();
              if (p2) {
                p2.style.opacity = '';
                p2.classList.remove('new');
                p2.style.transformBox = 'fill-box';
                p2.style.transformOrigin = 'center';
                try {
                  p2.animate(
                    [
                      { transform: 'scale(1.14,.88)' },
                      { transform: 'scale(.97,1.03)', offset: 0.6 },
                      { transform: 'none' },
                    ],
                    { duration: 180, easing: 'ease-out' },
                  );
                } catch (e) {
                  report(e);
                }
              }
            };
            an.onfinish = land;
            setTimeout(land, 700);
          }
        } else if (L.by !== me && !RM()) OPP[key] = now;
        else FLY = null;
      }
      if (MYF && MYF.key === key && MYF.c.isConnected && last) {
        last.classList.remove('new');
        last.style.opacity = '0';
        hideChip(300 - (now - MYF.t0));
      } else if (OPP[key] != null && last) {
        const el = now - OPP[key];
        last.classList.remove('new');
        if (el < 280) {
          try {
            const av =
              document.querySelector('#view .mtside.' + L.by + ' .mtav') ||
              document.querySelector('#view .mthud .mtside:last-child .mtav');
            const back = endCam();
            const pr = last.getBoundingClientRect(),
              kk = sv.getBoundingClientRect().width / sv.viewBox.baseVal.width;
            back();
            const ar = av && av.getBoundingClientRect();
            if (ar && pr.width > 1) {
              const dx = (ar.left + ar.width / 2 - pr.left - pr.width / 2) / kk,
                dy = (ar.top + ar.height / 2 - pr.top - pr.height / 2) / kk;
              last.style.transformBox = 'fill-box';
              last.style.transformOrigin = 'center';
              const a = last.animate(
                [
                  { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(.7)`, opacity: 0.2 },
                  { transform: 'translate(0,0) scale(1.12)', opacity: 1, offset: 0.8 },
                  { transform: 'none' },
                ],
                { duration: 280, easing: 'cubic-bezier(.25,.8,.3,1)' },
              );
              a.currentTime = el;
              hideChip(280 - el);
            }
          } catch (e) {
            report(e);
          }
        }
      } else if (pc) pc.addEventListener('animationend', () => pc.classList.remove('new'), { once: true });
    }
    /* short phones: PICK UP A TILE / PASS must never sit below the screen; it takes the tools row's place */
    {
      const ac = w.querySelector('.mtact');
      if (
        ac &&
        ac.getBoundingClientRect().bottom >
          Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight) - 2
      ) {
        const tl = w.querySelector('.mttools'),
          rk = w.querySelector('.mtrack');
        ac.classList.add('mtact-up');
        if (tl) tl.replaceWith(ac);
        else if (rk) rk.before(ac);
        /* (r4 #3) the table changed size: refit the auto view so the pile label isn't cut */ try {
          if (!mtZ(g).user) mtZAuto(g);
        } catch (e) {
          report(e);
        }
      }
    }
    /* one-row rack on short phones: the tile you just picked up (or, on your turn, a playable tile) is scrolled into view */
    {
      const row0 = w.querySelector('.mtrow');
      if (row0 && Z.rsl && row0.scrollWidth > row0.clientWidth + 2) row0.scrollLeft = Z.rsl;
      const tg = w.querySelector('.mth.newt') || (w.querySelector('.mtrack.can') && w.querySelector('.mth.ok'));
      const row = tg && tg.parentNode;
      if (row && row.scrollWidth > row.clientWidth + 2) {
        const rr = row.getBoundingClientRect(),
          tr = tg.getBoundingClientRect();
        if (tr.left < rr.left || tr.right > rr.right) {
          const vis = [...row.querySelectorAll('.mth.ok')].some(e => {
            const q = e.getBoundingClientRect();
            return q.left >= rr.left && q.right <= rr.right;
          });
          if (tg.classList.contains('newt') || !vis)
            row.scrollBy({
              left: tr.left < rr.left ? tr.left - rr.left - 12 : tr.right - rr.right + 12,
              behavior: RM() ? 'auto' : 'smooth',
            });
        }
      }
    }
    /* #3 a tile I just picked up slides in from the pick up pile */
    const nt = w.querySelector('.mth.newt');
    if (nt && ui.g.mtNew && !doneNew['d' + g.id + ui.g.mtNew.s]) {
      doneNew['d' + g.id + ui.g.mtNew.s] = 1;
      const pile = w.querySelector('.mtbonepile') || w.querySelector('.mttable');
      if (pile && !RM()) {
        const a = pile.getBoundingClientRect(),
          b = nt.getBoundingClientRect();
        try {
          nt.animate(
            [
              {
                transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(.55)`,
                opacity: 0.4,
              },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' },
          );
        } catch (e) {
          report(e);
        }
      }
      fx('swish', { vol: 0.35 });
    }
    w.classList.toggle('mtplanning', !!w.querySelector('.mtplan'));
    {
      const pr = w.querySelector('.mtprow');
      if (pr) pr.classList.toggle('mtfade', pr.scrollWidth > pr.clientWidth + 4);
    }
    /* #10 a tile that fits two trains: a tick when it lifts */
    const sel = w.querySelector('.mth.sel');
    const sk = sel ? g.id + sel.dataset.s : '';
    if (sk && post.sel !== sk) fx('tick', { vol: 0.45, pitch: 1.2 });
    post.sel = sk;
    /* #10 round end: a short sting when the round sheet comes up */
    const rs = w.parentNode && document.querySelector('#view .mtrs');
    const rk = rs && g.rend ? g.id + '-' + g.rend.round : '';
    if (rk && !doneNew['s' + rk]) {
      doneNew['s' + rk] = 1;
      const up = g.rend.out === me || (!g.rend.out && g.rend.pips[me] <= g.rend.pips[other(me)]);
      [0, 110, 220].forEach((d, i) =>
        setTimeout(() => fx('plip', { vol: 0.5, pitch: up ? [1, 1.26, 1.5][i] : [1.2, 1, 0.84][i] }), d),
      );
      try {
        navigator.vibrate && navigator.vibrate([14, 40, 14]);
      } catch (e) {
        report(e);
      }
    }
    try {
      post28(g, w);
    } catch (e) {
      console.error('dom28', e);
    }
  }
  /* rework */
  const ordK = g => 'gn-mt-ord-' + g.id + '-' + me + '-' + (g.round || 0);
  const ordGet = g => {
    try {
      const a = JSON.parse(localStorage.getItem(ordK(g)) || 'null');
      return Array.isArray(a) ? a : null;
    } catch (_) {
      return null;
    }
  };
  const ordSet = (g, a) => {
    try {
      if (a) localStorage.setItem(ordK(g), JSON.stringify(a));
      else localStorage.removeItem(ordK(g));
    } catch (e) {
      report(e);
    }
  };
  /* the hand in your own order: tiles you placed stay put, anything new (a tile you picked up) goes on the end */
  window.__mtOrd = (g, sorted) => {
    const a = g && g.id ? ordGet(g) : null;
    if (!a || !a.length) return sorted;
    const inH = new Set(sorted),
      seen = new Set(),
      out = [];
    for (const s of a)
      if (inH.has(s) && !seen.has(s)) {
        out.push(s);
        seen.add(s);
      }
    for (const s of sorted) if (!seen.has(s)) out.push(s);
    return out;
  };
  /*
   * the tools row: "Plan my train" is gone (the hand itself is the plan), the sort button can put
   * your own order back to sorted
   */
  const v2 = TM.view;
  TM.view = function (g) {
    let h = v2.apply(this, arguments);
    try {
      h = h.replace(/ nextp(?=[ "])/g, '');
      h = h.replace(/<i class="mtpn">\d+<\/i>/g, '').replace(/ inplan(?=[ "])/g, '');
      if (g.status === 'active' && !g.__fin)
        h = h.replace(
          /<button class="mtplanbtn"[\s\S]*?<\/button>/,
          '<span class="mthint" aria-live="polite">Drag tiles to plan</span>',
        );
      else h = h.replace(/<button class="mtplanbtn"[\s\S]*?<\/button>/, '');
      {
        const md = ui.g.mtSort === 'num' ? 'number' : 'total',
          oth = md === 'number' ? 'total' : 'number';
        h = h.replace(
          /(<button class="mtsortbtn"[^>]*>)[^<]*(<\/button>)/,
          '$1' + (ordGet(g) ? 'Sort by ' + md : 'Sort by ' + oth) + '$2',
        );
      }
      /* (r7 #6) PICK UP A TILE / PASS takes the tools row's place, so the board keeps its size when you have no play */
      if (g.status === 'active' && !g.__fin) {
        const tm = h.match(/<div class="mttools">[\s\S]*?<\/div>/),
          am = h.match(/<div class="mtact">[\s\S]*?<\/div>/);
        let row = tm && tm[0];
        if (tm && am) {
          h = h.replace(am[0], '');
          row = am[0].replace('class="mtact"', 'class="mtact mtact-up"');
          h = h.replace(tm[0], row);
        }
        /* (r7 #1) short phones: that row floats on the bottom edge of the table instead of taking a band of its own */
        if (row && innerHeight < 620) {
          h = h.replace(row, '');
          const fl = row.replace(/^<div class="(mttools|mtact mtact-up)"/, '<div class="$1 mtfloat"');
          h = h
            .replace(/(<div class="mttable"[^>]*>)/, '$1' + fl)
            .replace('<div class="mtwrap', '<div class="mtwrap mtshort');
        }
      }
    } catch (e) {
      report(e);
    }
    return h;
  };
  let NOCLK = 0;
  document.addEventListener(
    'click',
    e => {
      const t = e.target.closest && e.target.closest('#view .mtwrap .mth, #view .mtwrap [data-act=mtrain-sort]');
      if (!t) return;
      if (performance.now() - NOCLK < 450) {
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      const g = cur();
      if (!g || g.type !== 'mtrain') return;
      if (t.dataset.act === 'mtrain-sort') {
        if (ordGet(g)) {
          e.stopPropagation();
          e.preventDefault();
          ordSet(g, null);
          fx('tick', { vol: 0.45, pitch: 1.05 });
          render();
          toast('Sorted by ' + (ui.g.mtSort === 'num' ? 'number' : 'total'));
        }
        return;
      }
      /* a tile that can't go anywhere right now: a small shake and why */
      if (t.getAttribute('aria-disabled') === 'true') {
        e.stopPropagation();
        e.preventDefault();
        try {
          t.animate(
            [
              { transform: 'translateX(0)' },
              { transform: 'translateX(-4px)' },
              { transform: 'translateX(4px)' },
              { transform: 'translateX(-2px)' },
              { transform: 'none' },
            ],
            { duration: 180 },
          );
        } catch (e) {
          report(e);
        }
        fx('tick', { vol: 0.3, pitch: 0.6 });
        const now = Date.now();
        if (post.wt && now - post.wt < 2500) return;
        post.wt = now;
        if (g.status !== 'active') return;
        if (g.turn !== me) {
          toast('Waiting for ' + nameOf(other(me)));
          return;
        }
        const lg = mtLegal(g, me);
        toast(
          lg.length
            ? g.pend
              ? 'Cover the double first'
              : 'That one doesn’t fit an open train'
            : g.bone.length && !g.drew
              ? 'No tile fits. Pick up a tile'
              : 'No tile fits. Tap PASS',
        );
      }
    },
    true,
  );

  /* drag: move a tile anywhere in your hand, or drop it on a glowing train to play it */
  let DR = null;
  const rackTiles = () => [...document.querySelectorAll('#view .mtrack .mth')];
  const dropTr = (x, y) => {
    const sp = [...document.querySelectorAll('#view .mtspoke.can')];
    let best = null,
      bd = 1e9;
    for (const s of sp) {
      const rc = s.querySelector('.mtslot rect');
      if (!rc) continue;
      const b = rc.getBoundingClientRect(),
        cx = b.left + b.width / 2,
        cy = b.top + b.height / 2,
        d = Math.hypot(x - cx, y - cy);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    const tb = document.querySelector('#view .mttable');
    const r = tb && tb.getBoundingClientRect();
    const onTb = r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    if (best && (bd < 64 || (onTb && sp.length === 1))) return best;
    return null;
  };
  const insAt = (x, y) => {
    const rk = document.querySelector('#view .mtrack');
    if (!rk) return null;
    const R = rk.getBoundingClientRect();
    if (y < R.top - 36 || y > R.bottom + 30) return null;
    const rows = [...rk.querySelectorAll('.mtrow')]
      .map(rw => ({
        rw,
        b: rw.getBoundingClientRect(),
        t: [...rw.querySelectorAll('.mth')].filter(b => b.dataset.s !== DR.s),
      }))
      .filter(r => r.t.length || r.rw.querySelector('.mth'));
    if (!rows.length) return null;
    let row = rows[0],
      bd = 1e9;
    for (const r of rows) {
      const c = (r.b.top + r.b.bottom) / 2,
        d = Math.abs(y - c);
      if (d < bd) {
        bd = d;
        row = r;
      }
    }
    const flat = rackTiles().filter(b => b.dataset.s !== DR.s);
    let k = row.t.length,
      bar;
    for (let i = 0; i < row.t.length; i++) {
      const b = row.t[i].getBoundingClientRect();
      if (x < b.left + b.width / 2) {
        k = i;
        break;
      }
    }
    const tiles = row.t.map(b => b.getBoundingClientRect());
    if (!tiles.length) {
      bar = { x: row.b.left + row.b.width / 2, t: row.b.top, h: row.b.height };
    } else if (k === 0) bar = { x: tiles[0].left - 3, t: tiles[0].top, h: tiles[0].height };
    else if (k >= tiles.length)
      bar = { x: tiles[tiles.length - 1].right + 3, t: tiles[tiles.length - 1].top, h: tiles[tiles.length - 1].height };
    else bar = { x: (tiles[k - 1].right + tiles[k].left) / 2, t: tiles[k].top, h: tiles[k].height };
    const gi = row.t.length
      ? k < row.t.length
        ? flat.indexOf(row.t[k])
        : flat.indexOf(row.t[row.t.length - 1]) + 1
      : 0;
    return { i: gi, bar };
  };
  const dragOff = () => {
    if (!DR) return;
    if (DR.c) DR.c.remove();
    if (DR.bar) DR.bar.remove();
    document.querySelectorAll('#view .mtdragsrc').forEach(b => b.classList.remove('mtdragsrc'));
    document.querySelectorAll('#view .mtspoke.mtdrop').forEach(s => s.classList.remove('mtdrop'));
    document.body.classList.remove('mtdragging');
  };
  document.addEventListener(
    'pointerdown',
    e => {
      try {
        if (DR && DR.on) return;
        const b = e.target.closest && e.target.closest('#view .mtrack .mth');
        if (!b || (e.button || 0) > 0 || !b.dataset.s) return;
        const g = cur();
        if (!g || g.type !== 'mtrain' || g.status !== 'active' || document.querySelector('#view .mtwrap.mtholding'))
          return;
        DR = { s: b.dataset.s, x0: e.clientX, y0: e.clientY, pid: e.pointerId, on: false, b, id: g.id };
      } catch (_) {
        DR = null;
      }
    },
    true,
  );
  const start = e => {
    const g = cur();
    if (!g || g.id !== DR.id) {
      DR = null;
      return;
    }
    const sv = DR.b.querySelector('svg'),
      r = (sv || DR.b).getBoundingClientRect();
    DR.on = true;
    DR.off = [e.clientX - r.left, e.clientY - r.top + 30];
    const c = document.createElement('div');
    c.className = 'mtdrag';
    c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    c.innerHTML = sv ? sv.outerHTML.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ') : '';
    document.body.appendChild(c);
    DR.c = c;
    const bar = document.createElement('div');
    bar.className = 'mtins';
    bar.style.display = 'none';
    document.body.appendChild(bar);
    DR.bar = bar;
    document.body.classList.add('mtdragging');
    DR.sel0 = ui.g.mtSel;
    const can = g.turn === me && mtLegal(g, me).some(m => m.s === DR.s);
    DR.can = can;
    try {
      navigator.vibrate && navigator.vibrate(8);
    } catch (e) {
      report(e);
    }
    fx('tick', { vol: 0.35, pitch: 1.15 });
    if (can && !(ui.g.mtSel && ui.g.mtSel.id === g.id && ui.g.mtSel.s === DR.s)) {
      ui.g.mtSel = { id: g.id, s: DR.s };
      render();
    }
    srcMark();
  };
  const srcMark = () => {
    if (!DR || !DR.on) return;
    rackTiles().forEach(b => b.classList.toggle('mtdragsrc', b.dataset.s === DR.s));
  };
  const move = e => {
    const x = e.clientX,
      y = e.clientY;
    DR.c.style.transform = `translate(${(x - DR.off[0] - parseFloat(DR.c.style.left)).toFixed(1)}px,${(y - DR.off[1] - parseFloat(DR.c.style.top)).toFixed(1)}px) scale(1.1)`;
    const sp = DR.can ? dropTr(x, y) : null;
    DR.c.classList.toggle('snap', !!sp);
    document.querySelectorAll('#view .mtspoke.mtdrop').forEach(s => {
      if (s !== sp) s.classList.remove('mtdrop');
    });
    if (sp) {
      if (!sp.classList.contains('mtdrop')) {
        sp.classList.add('mtdrop');
        fx('tick', { vol: 0.3, pitch: 1.3 });
        try {
          navigator.vibrate && navigator.vibrate(6);
        } catch (e) {
          report(e);
        }
      }
      {
        /* the tile snaps toward the open end it will land on, so you can see where it goes */ const rc =
          sp.querySelector('.mtslot rect');
        if (rc) {
          const q = rc.getBoundingClientRect(),
            cw = parseFloat(DR.c.style.width),
            ch = parseFloat(DR.c.style.height),
            tx = q.left + q.width / 2 - cw / 2 - parseFloat(DR.c.style.left),
            ty = q.top + q.height / 2 - ch / 2 - parseFloat(DR.c.style.top) - ch * 0.35;
          DR.c.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(.9)`;
        }
      }
      DR.tr = sp.dataset.tr;
      DR.ins = null;
      DR.bar.style.display = 'none';
      return;
    }
    DR.tr = null;
    const ia = insAt(x, y);
    DR.ins = ia;
    if (ia) {
      const B = DR.bar;
      B.style.display = 'block';
      B.style.left = (ia.bar.x - 2).toFixed(1) + 'px';
      B.style.top = ia.bar.t.toFixed(1) + 'px';
      B.style.height = ia.bar.h.toFixed(1) + 'px';
      if (DR.lastI !== ia.i) {
        DR.lastI = ia.i;
        fx('tick', { vol: 0.18, pitch: 1.5 });
      }
    } else DR.bar.style.display = 'none';
  };
  const settle = (from, s) => {
    if (RM()) return;
    const b = document.querySelector(`#view .mtrack .mth[data-s="${s}"]`);
    const sv = b && b.querySelector('svg');
    if (!sv || !from) return;
    const to = sv.getBoundingClientRect();
    try {
      sv.animate(
        [
          {
            transform: `translate(${(from.left - to.left).toFixed(1)}px,${(from.top - to.top).toFixed(1)}px) scale(1.1)`,
          },
          { transform: 'none' },
        ],
        { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    } catch (e) {
      report(e);
    }
  };
  const end = e => {
    const d = DR;
    DR = null;
    NOCLK = performance.now();
    const g = cur();
    const from = d.c ? d.c.getBoundingClientRect() : null,
      html = d.c ? d.c.innerHTML : '';
    const off = () => {
      const D0 = DR;
      DR = d;
      dragOff();
      DR = D0;
    };
    if (!g || g.id !== d.id || g.status !== 'active') {
      off();
      render();
      return;
    }
    if (d.tr && d.can && g.turn === me) {
      const m = mtLegal(g, me).find(x => x.s === d.s && x.tr === d.tr);
      off();
      if (m) {
        ui.g.mtSel = { id: g.id, s: d.s };
        FLY = { s: d.s, r: from, html, t: performance.now() };
        const tt = document.getElementById('toast');
        if (tt && !tt.hidden && /picked up/i.test(tt.textContent)) tt.hidden = true;
        return TM.act.call(TM, 'mtrain-play', { dataset: { tr: d.tr } }, g);
      }
      render();
      return;
    }
    if (d.ins) {
      const ord = rackTiles()
        .map(b => b.dataset.s)
        .filter(s => s && s !== d.s);
      ord.splice(Math.max(0, Math.min(ord.length, d.ins.i)), 0, d.s);
      const was = rackTiles()
        .map(b => b.dataset.s)
        .join();
      off();
      ui.g.mtSel = d.sel0 && d.sel0.id === g.id ? d.sel0 : null;
      if (ord.join() !== was) {
        ordSet(g, ord);
        fx('tok', { vol: 0.4, pitch: 1.1 });
        try {
          navigator.vibrate && navigator.vibrate(6);
        } catch (e) {
          report(e);
        }
        if (!post.hint) {
          post.hint = 1;
        }
      }
      render();
      settle(from, d.s);
      return;
    }
    /* dropped somewhere else: back to the hand */
    off();
    ui.g.mtSel = d.sel0 && d.sel0.id === g.id ? d.sel0 : null;
    render();
    settle(from, d.s);
  };
  window.addEventListener(
    'pointermove',
    e => {
      if (!DR || e.pointerId !== DR.pid) return;
      if (!DR.on) {
        if (Math.hypot(e.clientX - DR.x0, e.clientY - DR.y0) < 8) return;
        if (scrollSwipe(e)) {
          DR = null;
          return;
        }
        start(e);
        if (!DR) return;
      }
      move(e);
      if (e.cancelable) e.preventDefault();
    },
    { passive: false, capture: true },
  );
  window.addEventListener(
    'pointerup',
    e => {
      if (!DR || e.pointerId !== DR.pid) return;
      if (DR.on) end(e);
      else DR = null;
    },
    true,
  );
  window.addEventListener(
    'pointercancel',
    e => {
      if (!DR || e.pointerId !== DR.pid) return;
      if (DR.on) {
        const d = DR;
        DR = null;
        const D0 = DR;
        DR = d;
        dragOff();
        DR = D0;
        NOCLK = performance.now();
        ui.g.mtSel = d.sel0 || null;
        render();
      } else DR = null;
    },
    true,
  );
  /* the rack's own touch-action decides scrolling; the app's page-wide touchmove blocker stays out of a tile drag */
  window.addEventListener(
    'touchmove',
    e => {
      const t = e.target;
      if (!(t && t.closest && t.closest('#view .mtrack .mth'))) return;
      e.stopPropagation();
      if (DR && DR.on && e.cancelable) e.preventDefault();
    },
    { passive: false, capture: true },
  );
  /* a sideways swipe on a rack row that scrolls is a scroll, not a drag */
  const scrollSwipe = e => {
    const rw = DR && DR.b && DR.b.closest('.mtrow.mtscroll');
    return rw && Math.abs(e.clientX - DR.x0) > Math.abs(e.clientY - DR.y0);
  };
  /* no long-press menu or text pick on tiles while dragging */
  document.addEventListener(
    'contextmenu',
    e => {
      if (e.target.closest && e.target.closest('#view .mtrack .mth')) e.preventDefault();
    },
    true,
  );

  /* your train goes up: when a train opens, its marker rises out of the hub with a little toot */
  const openSeen = {},
    LOCO = {},
    SINK = {};
  function post28(g, w) {
    if (DR && DR.on) srcMark();
    /* rows that scroll sideways keep sideways swipes for scrolling; you lift a tile up to move it */
    /* the plan: tiles at the start of your hand that link up from your train's open end get numbered (1, 2, 3...) */
    const hint = w.querySelector('.mthint');
    if (g.status === 'active' && !g.__fin && !(g.pend && g.pend.tr && g.pend.tr !== me)) {
      const tl = rackTiles();
      let e = mtEnd(g, me),
        n = 0;
      for (const b of tl) {
        const s = b.dataset.s;
        if (!s) break;
        const [x, y] = mtT(s);
        if (x !== e && y !== e) break;
        b.classList.toggle('mtflip', x !== e);
        e = x === e ? y : x;
        n++;
        b.classList.add('mtch');
        const i = document.createElement('i');
        i.className = 'mtpn mtchn';
        i.textContent = n;
        b.appendChild(i);
      }
      if (hint) {
        hint.textContent = n ? `Your plan: ${n} in a row` : 'Drag tiles to plan';
        hint.classList.toggle('on', n > 0);
      }
    }
    const o = other(me);
    for (const tr of [me, o]) {
      const k = g.id + '-' + (g.round || 0) + '-' + tr,
        op = !!(g.trains && g.trains[tr] && g.trains[tr].open);
      if (openSeen[k] === false && op && !g.__fin) {
        LOCO[k] = performance.now();
        [0, 190].forEach(d =>
          setTimeout(() => {
            fx('note', { vol: 0.26, pitch: 1.19 });
            fx('note', { vol: 0.22, pitch: 1.5 });
          }, d + 300),
        );
        if (tr === me) {
          const tt = document.getElementById('toast');
          if (!(tt && !tt.hidden && /train is open/.test(tt.textContent)))
            toast('Your train is open. Play on it to close it');
        } else if (g.status === 'active') toast(nameOf(tr) + '’s train is open. You can play on it');
      }
      /* (r7 #3) the marker rises after the camera settles (280 ms), and keeps rising through any re-render */
      const el = LOCO[k] != null ? performance.now() - LOCO[k] : 1e9;
      if (el < 900 && op && !RM()) {
        const sp = w.querySelector('.mtspoke.' + (tr === me ? 'mine' : 'theirs'));
        const lc = sp && sp.querySelector('.mtloco');
        if (lc) {
          const wr = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          wr.setAttribute('class', 'mtlocoup');
          lc.parentNode.insertBefore(wr, lc);
          wr.appendChild(lc);
          try {
            const a = wr.animate(
              [
                { transform: 'translateY(18px) scale(.15)', opacity: 0 },
                { transform: 'translateY(-12px) scale(1.25)', opacity: 1, offset: 0.55 },
                { transform: 'translateY(2px) scale(.95)', offset: 0.8 },
                { transform: 'none' },
              ],
              { duration: 600, delay: 280, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'backwards' },
            );
            a.currentTime = el;
          } catch (e) {
            report(e);
          }
        }
      }
      /* (r9 #4) playing on your own train again: its marker sinks back into the hub (kept going through re-renders) */
      if (openSeen[k] === true && !op && !g.__fin && !RM()) {
        SINK[k] = performance.now();
        fx('note', { vol: 0.2, pitch: 0.9 });
      }
      const se = SINK[k] != null ? performance.now() - SINK[k] : 1e9;
      if (se < 520 && !op) {
        const sp = w.querySelector('.mtspoke.' + (tr === me ? 'mine' : 'theirs'));
        if (sp && !sp.querySelector('.mtlocodown')) {
          try {
            const [HX, HY] = MT_H,
              col = PCOL[tr];
            const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            tmp.setAttribute('class', 'mtlocodown');
            tmp.innerHTML = tr === me ? mtLocoG(col, HX - 27, HY + 30, 1.05, 1) : mtLocoG(col, HX, HY - 15, 1.25, 1);
            sp.appendChild(tmp);
            const a = tmp.animate(
              [
                { transform: 'none', opacity: 1 },
                { transform: 'translateY(-6px) scale(1.08)', opacity: 1, offset: 0.3 },
                { transform: 'translateY(14px) scale(.2)', opacity: 0 },
              ],
              { duration: 320, delay: 200, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' },
            );
            a.currentTime = se;
            a.onfinish = () => tmp.remove();
          } catch (e) {
            report(e);
          }
        }
      }
      openSeen[k] = op;
    }
  }
  /*
   * Play vs Bot: since a tap only lifts a tile now, the bot taps a glowing train when it has one
   * lifted, else picks up / passes, else lifts a tile
   */
  const vbHook = () => {
    try {
      const V = window.GNVB;
      if (!V || !V.B || !V.B.mtrain || V.B.mtrain.trainPolished) return;
      V.B.mtrain.trainPolished = 1;
      const r = a => a[Math.floor(Math.random() * a.length)];
      V.B.mtrain.pick = (g, c) => {
        const ok = c.find(m => m.a === 'mtrain-rok');
        if (ok) return ok;
        /* close its own round sheet first */ const pl = c.filter(m => m.a === 'mtrain-play');
        if (pl.length) return r(pl);
        const dp = c.find(m => m.a === 'mtrain-draw' || m.a === 'mtrain-pass');
        if (dp) return dp;
        const pk = c.filter(m => m.a === 'mtrain-pick');
        return pk.length ? r(pk) : null;
      };
    } catch (e) {
      report(e);
    }
  };
  vbHook();
  setTimeout(vbHook, 800);
};
setTimeout(() => {
  try {
    window.mexicanTrainRails();
  } catch (e) {
    console.error('mtR1', e);
  }
}, 0);
/* scene class for the CSS (no:has), the loser sting, and the character card waits for the last round sheet */
window.dominoScores = function () {
  const v = document.getElementById('view');
  if (!v || v.dominoScores) return;
  v.dominoScores = 1;
  const B = document.body;
  const sync = () => B.classList.toggle('gn-mt', !!v.querySelector('.mtwrap'));
  new MutationObserver(sync).observe(v, { childList: true });
  sync();
  let cOn = false;
  new MutationObserver(() => {
    const on = !!B.querySelector(':scope>.chres');
    if (on && !cOn) {
      try {
        const g = cur();
        if (g && g.type === 'mtrain' && g.status === 'done' && g.winner !== me && g.winner !== 'tie') {
          gnFx('tok', { vol: 0.5, pitch: 0.8 });
          setTimeout(() => {
            try {
              gnFx('tok', { vol: 0.45, pitch: 0.62 });
            } catch (e) {
              report(e);
            }
          }, 160);
          navigator.vibrate && navigator.vibrate(40);
        }
      } catch (e) {
        report(e);
      }
    }
    cOn = on;
  }).observe(B, { childList: true });
  try {
    GNR.hold('mtrain', g => !!(g && g.rend && mtSeen(g.id + '-r') !== String(g.rend.round)));
  } catch (e) {
    report(e);
  }
};
setTimeout(() => {
  try {
    window.dominoScores();
  } catch (e) {
    console.error('dom28c', e);
  }
}, 0);
