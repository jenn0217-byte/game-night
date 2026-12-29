/* Dominos: the table, the rack and how a round plays */
window.dominoTable = function () {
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
  const trainGame = G.mtrain;
  if (trainGame) {
    trainGame.ownSent = true; // the table already says SENT
    /*
     * remember the table's shape per screen size, so opening a game doesn't render twice (first
     * render measured, then re-rendered)
     */
    const savedKey = () => {
      try {
        return 'gn-mt-ar-' + viewportKey();
      } catch (_) {
        return 'gn-mt-ar';
      }
    };
    let fitHeight = Saved.json('gn-mt-fh', null); // last fitted height + bottom padding of the table area, per screen size
    const view = trainGame.view;
    trainGame.view = function (game) {
      if (!ui.g.mtAR) {
        attempt(() => {
          const v = +Saved.get(savedKey());
          if (v > 0.2 && v < 12) ui.g.mtAR = v;
        });
      }
      let h = view.apply(this, arguments);
      /*
       * write the size the game's own fit is about to set straight into the markup, so after finds
       * nothing to change and the page is laid out once, not three times
       */
      attempt(() => {
        if (!fitHeight || fitHeight.k !== savedKey()) {
          /* first open on this screen: work the size out from the page as it is now (already laid out, so no extra layout) */
          const view = document.getElementById('view'),
            vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
            pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
          if (view) {
            const bar = view.querySelector('.bar');
            const top =
              view.getBoundingClientRect().top +
              (bar && document.body.classList.contains('ingame')
                ? bar.getBoundingClientRect().height
                : +(Saved.get('gn-mt-bar') || 54));
            fitHeight = { k: savedKey(), h: Math.max(380, Math.floor(vh - top)) + 'px', pb: pb + 'px', guess: 1 };
          }
        }
      });
      attempt(() => {
        if (fitHeight && fitHeight.k === savedKey())
          h = h
            .replace(
              '<div class="mtwrap">',
              `<div class="mtwrap" style="height: ${fitHeight.h}; --pb: ${fitHeight.pb};">`,
            )
            .replace('<div class="mttable">', '<div class="mttable" style="touch-action: none;">');
      });
      return h;
    };
    const after = trainGame.after;
    trainGame.after = function (game) {
      const r = after.apply(this, arguments);
      requestAnimationFrame(fitTitle);
      attempt(() => {
        if (ui.g.mtAR) Saved.set(savedKey(), String(ui.g.mtAR.toFixed(4)));
        const element = document.querySelector('#view .mtwrap');
        if (
          element &&
          element.style.height &&
          (!fitHeight || fitHeight.k !== savedKey() || fitHeight.h !== element.style.height)
        ) {
          fitHeight = { k: savedKey(), h: element.style.height, pb: element.style.getPropertyValue('--pb') };
          Saved.set('gn-mt-fh', JSON.stringify(fitHeight));
          const box = document.querySelector('#view .bar');
          if (box)
            Saved.set(
              'gn-mt-bar',
              String(
                Math.round(
                  element.getBoundingClientRect().top - document.getElementById('view').getBoundingClientRect().top,
                ),
              ),
            );
        }
      });
      return r;
    };
  }
};
setTimeout(() => {
  try {
    window.dominoTable();
  } catch (error) {
    console.error('dom28a', error);
  }
}, 0);
window.mexicanTrainRails = function () {
  if (window.mexicanTrainRailsReady) return;
  window.mexicanTrainRailsReady = 1;
  const trainGame = G.mtrain;
  if (!trainGame) return;
  const reducedMotion = () => {
    return LESS_MOTION;
  };
  const fx = (k, o) => {
    playEffect(k, o);
  };
  const tot = (game, p) => ((game.scores && game.scores[p]) || []).reduce((a, b) => a + b, 0);
  /* final totals on the result card */
  trainGame.resLine = game => {
    const opponent = other(me);
    if (game.resigned) return game.resigned === me ? 'You resigned' : `${nameOf(game.resigned)} resigned`;
    return `You ${tot(game, me)} · ${nameOf(opponent)} ${tot(game, opponent)} (lowest wins)`;
  };
  /* hold the board that ended the round ~1.2 s (last tile highlighted) before the round sheet */
  const HOLD = 1200,
    held = {};
  const heldGame = game => {
    const renderer = game && game.rend;
    if (!renderer || !renderer.fin) return null;
    try {
      if (trainSeen(game.id + '-r') === String(renderer.round)) return null;
    } catch (_) {
      return null;
    }
    const k = game.id + '-' + renderer.round;
    if (!held[k]) held[k] = performance.now();
    const left = HOLD - (performance.now() - held[k]),
      beat = left > 0;
    if (beat && !held[k + 't']) {
      held[k + 't'] = 1;
      setTimeout(() => {
        const c = cur();
        if (c && c.id === game.id && route.screen === 'game') render();
      }, left + 20);
    }
    let F;
    try {
      F = JSON.parse(renderer.fin);
    } catch (_) {
      return null;
    }
    return {
      ...game,
      trains: F.trains,
      hands: F.hands,
      last: F.last,
      bone: new Array(F.nb || 0).fill('0-0'),
      pend: null,
      rend: beat ? null : renderer,
      round: renderer.round,
      status: beat ? 'active' : game.status,
      turn: '_',
      drew: 0,
      lastRound: renderer,
    };
  };
  const view = trainGame.view;
  trainGame.view = function (game) {
    try {
      return vw.apply(this, arguments);
    } finally {
    }
  };
  const vw = function (game) {
    /* remember where the camera was, so the new view can ease from there */
    try {
      const element = document.querySelector('#view .mtzw');
      {
        const element = document.querySelector('#view .mtrow');
        zoom.rsl = element && zoom.id === game.id ? element.scrollLeft : 0;
      }
      zoom.prev =
        element && zoom.id === game.id
          ? element.getAnimations && element.getAnimations().length
            ? getComputedStyle(element).transform
            : element.style.transform
          : null;
      zoom.id = game.id;
    } catch (_) {
      zoom.prev = null;
    }
    const heldNow = heldGame(game);
    let h = view.call(this, heldNow || game, ...[].slice.call(arguments, 1));
    if (heldNow) {
      attempt(() => {
        const toast = document.getElementById('toast');
        if (toast && !toast.hidden && !held['x' + game.id + heldNow.lastRound.round]) {
          held['x' + game.id + heldNow.lastRound.round] = 1;
          toast.hidden = true;
        }
      });
      const lastRound = heldNow.lastRound,
        cap = lastRound.out
          ? lastRound.out === me
            ? 'You went out!'
            : esc(nameOf(lastRound.out)) + ' went out!'
          : 'BLOCKED!';
      h = h
        .replace(/<span class="mtcap[^"]*">[^<]*<\/span>/, `<span class="mtcap go mtfin">${cap}</span>`)
        .replace('<div class="mtwrap"', '<div class="mtwrap mtholding"');
    }
    if (game.status === 'done' && game.resigned) {
      const t = game.resigned === me ? 'You resigned' : esc(nameOf(game.resigned)) + ' resigned';
      h = h.replace(/(<div class="mtmid">[\s\S]*?<small>)[\s\S]*?(<\/small><\/div>)/, '$1' + t + '$2');
    }
    return h;
  };
  const zoom = { id: null, prev: null };
  /* sounds on taps that were silent */
  document.addEventListener(
    'click',
    event => {
      const target = event.target.closest && event.target.closest('[data-act]');
      if (!target) return;
      const act = target.dataset.act;
      if (act === 'mtrain-zin' || act === 'mtrain-zout' || act === 'mtrain-z0')
        fx('tick', { vol: 0.5, pitch: act === 'mtrain-zout' ? 0.85 : 1.1 });
      else if (act === 'mtrain-rok') fx('tick', { vol: 0.5 });
      else if (act === 'mtrain-pick' || act === 'mtrain-play') {
        if (act === 'mtrain-play' || document.querySelectorAll('#view .mtspoke').length) {
          const toast = document.getElementById('toast');
          if (
            toast &&
            !toast.hidden &&
            /picked up|fit|cover the double|pick up a tile|PASS|Waiting|glowing/i.test(toast.textContent)
          )
            toast.hidden = true;
        } // remember the rack tile so it can fly to the train
        const element = act === 'mtrain-pick' ? target : document.querySelector('#view .mth.sel');
        if (element) {
          const svg = element.querySelector('svg');
          FLY = {
            s: element.dataset.s || (ui.g.mtSel && ui.g.mtSel.s),
            r: (svg || element).getBoundingClientRect(),
            html: svg ? svg.outerHTML : '',
            t: performance.now(),
          };
        }
      }
    },
    true,
  );
  let FLY = null,
    myFaces = null;
  const doneNew = {},
    opponentFaces = {};
  document.addEventListener(
    'click',
    event => {
      const element = document.querySelector('#view .mtwrap');
      if (!element || !ui.g.mtSel) return;
      const game = cur();
      if (!game || game.type !== 'mtrain') return;
      const pk = event.target.closest && event.target.closest('[data-act=mtrain-pick]');
      const onTable = event.target.closest && event.target.closest('.mttable') && !event.target.closest('[data-act]');
      if ((pk && pk.classList.contains('sel')) || onTable) {
        event.stopPropagation();
        event.preventDefault();
        ui.g.mtSel = null;
        fx('tick', { vol: 0.35, pitch: 0.8 });
        render();
      }
    },
    true,
  );
  const after = trainGame.after;
  trainGame.after = function (game) {
    const r = after.apply(this, arguments);

    try {
      post(game);
    } catch (error) {
      console.error('mtR1', error);
    }

    return r;
  };
  function post(game) {
    const element = document.querySelector('#view .mtwrap');
    if (!element) return;
    // rows too wide for the screen scroll sideways (class set first, so the scroll-into-view below works)
    element.querySelectorAll('.mtrow').forEach(element => {
      element.classList.remove('mtscroll');
      if (element.scrollWidth > element.clientWidth + 2) element.classList.add('mtscroll');
    });
    const tb = element.querySelector('.mttable'),
      box = tb && tb.querySelector('svg.mtsvg'),
      zw = tb && tb.querySelector('.mtzw');
    /*
     * live: its floating zoom buttons sit on the table; while you pick a train they step aside so
     * they never cover a glowing end
     */
    if (tb) tb.classList.toggle('mtsel', !!tb.querySelector('.mtspoke.can'));
    /* toasts sit on the top edge of the table, clear of the title and header buttons */
    {
      // toasts sit over the status line between the two players, never on the board
      const box = element.querySelector('.mthud .mtmid'),
        rect = (box || tb) && (box || tb).getBoundingClientRect();
      if (rect) {
        const style = document.documentElement.style;
        style.setProperty('--mtTop', Math.round(box ? rect.top : rect.top + 6) + 'px');
        if (box) {
          style.setProperty('--mtW', Math.round(rect.width + 4) + 'px');
          style.setProperty('--mtH', Math.round(rect.height) + 'px');
        }
      }
    }
    /* labels never under 11 px on screen however small the table gets */
    if (box) {
      const vb = (box.getAttribute('viewBox') || '').split(/\s+/).map(Number),
        rect = box.getBoundingClientRect(),
        z = trainZoomOf(game).s || 1,
        k = Math.min(rect.width / z / vb[2], rect.height / z / vb[3]) * z;
      if (k > 0) {
        const need = 12 / k;
        {
          // smallest board tile: about 24 px long on screen at the table's base scale; older tiles fold into +N
          const k0 = k / z,
            lm = Math.min(62, Math.max(40, Math.ceil(30 / k0 / 2) * 2));
          if (window.dominoSmallestTile !== lm) {
            window.dominoSmallestTile = lm;
            if (!post.rr) {
              post.rr = 1;
              setTimeout(() => {
                post.rr = 0;
                const c = cur();
                if (c && c.id === game.id && route.screen === 'game') render();
              }, 0);
            }
          }
        }
        box.querySelectorAll('.mtbonel,.mtmore,.mtbonen').forEach(element => {
          const base = parseFloat(getComputedStyle(element).fontSize) || 8;
          if (element.classList.contains('mtbonel') && need > base * 1.35) {
            element.style.display = 'none';
            return;
          }
          if (base < need * (element.classList.contains('mtbonen') ? 1.3 : 1))
            element.style.setProperty(
              'font-size',
              (need * (element.classList.contains('mtbonen') ? 1.3 : 1)).toFixed(1) + 'px',
              'important',
            );
        });
        /* every glowing open end gets an invisible tap circle of 48 px on screen */
        box.querySelectorAll('.mtspoke[data-act]').forEach(element => {
          const box = element.querySelector('.mtslot rect');
          if (!box || element.querySelector('.mthitc')) return;
          const cx = +box.getAttribute('x') + +box.getAttribute('width') / 2,
            cy = +box.getAttribute('y') + +box.getAttribute('height') / 2;
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('class', 'mthitc');
          c.setAttribute('cx', cx.toFixed(1));
          c.setAttribute('cy', cy.toFixed(1));
          c.setAttribute('r', (24 / k).toFixed(1));
          c.setAttribute('fill', 'transparent');
          element.appendChild(c);
        });
        box.querySelectorAll('.mtslot').forEach(element => {
          const t = element.querySelector('.mtslotn'),
            rect = element.querySelector('rect');
          if (!t || !rect) return;
          const base = parseFloat(t.style.fontSize) || 8;
          if (base >= need) return;
          const f = Math.min(2.6, need / base),
            cx = +rect.getAttribute('x') + +rect.getAttribute('width') / 2,
            cy = +rect.getAttribute('y') + +rect.getAttribute('height') / 2;
          element.setAttribute(
            'transform',
            `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${f.toFixed(2)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`,
          );
        });
      }
    }
    if (box)
      box.querySelectorAll('.mtmore').forEach(t => {
        if (t.previousSibling && t.previousSibling.classList && t.previousSibling.classList.contains('mtmorebg'))
          return;
        let b;
        try {
          b = t.getBBox();
        } catch (_) {
          return;
        }
        if (!b || !b.width) return;
        const element = document.createElementNS('http://www.w3.org/2000/svg', 'rect'),
          p = b.height * 0.25;
        element.setAttribute('class', 'mtmorebg');
        element.setAttribute('x', (b.x - p * 1.4).toFixed(1));
        element.setAttribute('y', (b.y - p * 0.6).toFixed(1));
        element.setAttribute('width', (b.width + p * 2.8).toFixed(1));
        element.setAttribute('height', (b.height + p * 1.2).toFixed(1));
        element.setAttribute('rx', ((b.height + p * 1.2) / 2).toFixed(1));
        element.setAttribute('fill', 'rgba(20,12,6,.82)');
        t.parentNode.insertBefore(element, t);
        t.parentNode.appendChild(element);
        t.parentNode.appendChild(t);
      });
    if (box && !box.querySelector('.mtslottop')) {
      const top = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      top.setAttribute('class', 'mtslottop');
      top.setAttribute('aria-hidden', 'true');
      box.querySelectorAll('.mtslot').forEach(s => top.appendChild(s.cloneNode(true)));
      box.appendChild(top);
    }
    /* the camera eases to its new framing instead of jumping */
    /*
     * short phones: the auto view keeps the board's tiles and end numbers clear of the floating Sort
     * and zoom buttons (shrinks a little only when they would meet)
     */
    if (tb && zw && box && element.classList.contains('mtshort') && !trainZoomOf(game).user) {
      const fl = [...tb.querySelectorAll('.mtfloat button')]
        .map(element => element.getBoundingClientRect())
        .filter(f => f.width);
      if (fl.length) {
        const z = trainZoomOf(game);
        for (let i = 0; i < 6; i++) {
          const hitb = [...box.querySelectorAll('.mtpiece,.mtslot rect,.mtloco')].some(element => {
            const rect = element.getBoundingClientRect();
            return fl.some(
              f =>
                rect.left < f.right + 3 &&
                rect.right > f.left - 3 &&
                rect.top < f.bottom + 3 &&
                rect.bottom > f.top - 3,
            );
          });
          if (!hitb) break;
          z.s *= 0.93;
          z.y = (z.y || 0) - 10;
          zw.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.s})`;
        }
      }
    }
    if (zw && zoom.prev && !reducedMotion()) {
      const transform = zw.style.transform;
      if (transform && zoom.prev !== transform && zoom.prev !== 'none') {
        attempt(() =>
          zw.animate([{ transform: zoom.prev }, { transform: transform }], {
            duration: 260,
            easing: 'cubic-bezier(.2,.8,.2,1)',
          }),
        );
      }
    }
    zoom.prev = null;
    /*
     * played tiles fly in (mine from the rack, theirs from their picture). Both
     * survive a re-render mid-flight,
     *     land at the board's final size (measured at the camera's end framing), and the open-end
     *     number changes when the tile lands.
     */
    const lastMove = game.last,
      pc = element.querySelector('.mtpiece.new');
    if (lastMove && lastMove.kind === 'play' && box) {
      const key = game.id + lastMove.id,
        now = performance.now();
      const spk = box.querySelector(
        '.mtspoke.' + (lastMove.tr === 'mx' ? 'mx' : lastMove.tr === me ? 'mine' : 'theirs'),
      );
      const last = spk && [...spk.querySelectorAll('.mtpiece')].pop();
      const slots = () => {
        const sp = [...box.querySelectorAll('.mtspoke')],
          i = sp.indexOf(spk),
          element = box.querySelector('.mtslottop');
        return [spk && spk.querySelector('.mtslot'), element && i >= 0 ? element.children[i] : null].filter(Boolean);
      };
      const hideChip = rem => {
        // only the number hides; the pill stays put, then pulses in place when the tile lands
        slots().forEach(slot => {
          const element = slot.querySelector('.mtslotn');
          if (element) element.style.opacity = '0';
          slot.classList.add('mtwait');
        });
        clearTimeout(post.chipT);
        post.chipT = setTimeout(
          () => {
            const element = document.querySelector('#view svg.mtsvg');
            if (!element) return;
            element.querySelectorAll('.mtslot.mtwait').forEach(element => {
              element.classList.remove('mtwait');
              const t = element.querySelector('.mtslotn');
              if (t) t.style.opacity = '';
              [...element.children].forEach(child => {
                attempt(() => {
                  child.style.transformBox = 'fill-box';
                  child.style.transformOrigin = 'center';
                  child.animate(
                    [{ transform: 'scale(.75)' }, { transform: 'scale(1.15)', offset: 0.6 }, { transform: 'none' }],
                    { duration: 180, easing: 'ease-out' },
                  );
                });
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
          attempt(() => {
            a.pause();
            a.currentTime = a.effect.getTiming().duration;
          });
        });
        return () =>
          an.forEach((a, i) => {
            attempt(() => {
              a.currentTime = cur0[i];
              a.play();
            });
          });
      };
      if (!doneNew[key]) {
        doneNew[key] = now;
        if (
          lastMove.by === me &&
          FLY &&
          lastMove.s === FLY.s &&
          now - FLY.t < 2500 &&
          FLY.html &&
          !reducedMotion() &&
          last
        ) {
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
            const element = document.createElement('div');
            element.className = 'mtfly';
            element.style.cssText = `position:fixed;left:${src.left}px;top:${src.top}px;width:${src.width}px;height:${src.height}px;z-index:40;pointer-events:none`;
            element.innerHTML = fh;
            document.body.appendChild(element);
            const dx = dst.left + dst.width / 2 - (src.left + src.width / 2),
              dy = dst.top + dst.height / 2 - (src.top + src.height / 2);
            const an = element.animate(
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
            myFaces = { key, c: element, t0: now };
            const land = () => {
              if (!element.isConnected) return;
              element.remove();
              myFaces = null;
              const box = document.querySelector('#view svg.mtsvg');
              const sp2 =
                box &&
                box.querySelector('.mtspoke.' + (lastMove.tr === 'mx' ? 'mx' : lastMove.tr === me ? 'mine' : 'theirs'));
              const p2 = sp2 && [...sp2.querySelectorAll('.mtpiece')].pop();
              if (p2) {
                p2.style.opacity = '';
                p2.classList.remove('new');
                p2.style.transformBox = 'fill-box';
                p2.style.transformOrigin = 'center';
                attempt(() =>
                  p2.animate(
                    [
                      { transform: 'scale(1.14,.88)' },
                      { transform: 'scale(.97,1.03)', offset: 0.6 },
                      { transform: 'none' },
                    ],
                    { duration: 180, easing: 'ease-out' },
                  ),
                );
              }
            };
            an.onfinish = land;
            setTimeout(land, 700);
          }
        } else if (lastMove.by !== me && !reducedMotion()) opponentFaces[key] = now;
        else FLY = null;
      }
      if (myFaces && myFaces.key === key && myFaces.c.isConnected && last) {
        last.classList.remove('new');
        last.style.opacity = '0';
        hideChip(300 - (now - myFaces.t0));
      } else if (opponentFaces[key] != null && last) {
        const el = now - opponentFaces[key];
        last.classList.remove('new');
        if (el < 280) {
          attempt(() => {
            const element =
              document.querySelector('#view .mtside.' + lastMove.by + ' .mtav') ||
              document.querySelector('#view .mthud .mtside:last-child .mtav');
            const back = endCam();
            const rect = last.getBoundingClientRect(),
              kk = box.getBoundingClientRect().width / box.viewBox.baseVal.width;
            back();
            const bounds = element && element.getBoundingClientRect();
            if (bounds && rect.width > 1) {
              const dx = (bounds.left + bounds.width / 2 - rect.left - rect.width / 2) / kk,
                dy = (bounds.top + bounds.height / 2 - rect.top - rect.height / 2) / kk;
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
          });
        }
      } else if (pc) pc.addEventListener('animationend', () => pc.classList.remove('new'), { once: true });
    }
    /* short phones: PICK UP A TILE / PASS must never sit below the screen; it takes the tools row's place */
    {
      const ac = element.querySelector('.mtact');
      if (
        ac &&
        ac.getBoundingClientRect().bottom >
          Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight) - 2
      ) {
        const tl = element.querySelector('.mttools'),
          rk = element.querySelector('.mtrack');
        ac.classList.add('mtact-up');
        if (tl) tl.replaceWith(ac);
        else if (rk) rk.before(ac);
        // the table changed size: refit the auto view so the pile label isn't cut
        attempt(() => {
          if (!trainZoomOf(game).user) autoTrainZoom(game);
        });
      }
    }
    /* one-row rack on short phones: the tile you just picked up (or, on your turn, a playable tile) is scrolled into view */
    {
      const row0 = element.querySelector('.mtrow');
      if (row0 && zoom.rsl && row0.scrollWidth > row0.clientWidth + 2) row0.scrollLeft = zoom.rsl;
      const box =
        element.querySelector('.mth.newt') ||
        (element.querySelector('.mtrack.can') && element.querySelector('.mth.ok'));
      const row = box && box.parentNode;
      if (row && row.scrollWidth > row.clientWidth + 2) {
        const rect = row.getBoundingClientRect(),
          bounds = box.getBoundingClientRect();
        if (bounds.left < rect.left || bounds.right > rect.right) {
          const vis = [...row.querySelectorAll('.mth.ok')].some(element => {
            const bounds = element.getBoundingClientRect();
            return bounds.left >= rect.left && bounds.right <= rect.right;
          });
          if (box.classList.contains('newt') || !vis)
            row.scrollBy({
              left: bounds.left < rect.left ? bounds.left - rect.left - 12 : bounds.right - rect.right + 12,
              behavior: reducedMotion() ? 'auto' : 'smooth',
            });
        }
      }
    }
    /* a tile I just picked up slides in from the pick up pile */
    const nt = element.querySelector('.mth.newt');
    if (nt && ui.g.mtNew && !doneNew['d' + game.id + ui.g.mtNew.s]) {
      doneNew['d' + game.id + ui.g.mtNew.s] = 1;
      const pile = element.querySelector('.mtbonepile') || element.querySelector('.mttable');
      if (pile && !reducedMotion()) {
        const rect = pile.getBoundingClientRect(),
          box = nt.getBoundingClientRect();
        attempt(() =>
          nt.animate(
            [
              {
                transform: `translate(${rect.left + rect.width / 2 - box.left - box.width / 2}px,${rect.top + rect.height / 2 - box.top - box.height / 2}px) scale(.55)`,
                opacity: 0.4,
              },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' },
          ),
        );
      }
      fx('swish', { vol: 0.35 });
    }
    element.classList.toggle('mtplanning', !!element.querySelector('.mtplan'));
    {
      const pr = element.querySelector('.mtprow');
      if (pr) pr.classList.toggle('mtfade', pr.scrollWidth > pr.clientWidth + 4);
    }
    /* a tile that fits two trains: a tick when it lifts */
    const sel = element.querySelector('.mth.sel');
    const sk = sel ? game.id + sel.dataset.s : '';
    if (sk && post.sel !== sk) fx('tick', { vol: 0.45, pitch: 1.2 });
    post.sel = sk;
    /* round end: a short sting when the round sheet comes up */
    const rs = element.parentNode && document.querySelector('#view .mtrs');
    const rk = rs && game.rend ? game.id + '-' + game.rend.round : '';
    if (rk && !doneNew['s' + rk]) {
      doneNew['s' + rk] = 1;
      const up = game.rend.out === me || (!game.rend.out && game.rend.pips[me] <= game.rend.pips[other(me)]);
      [0, 110, 220].forEach((d, i) =>
        setTimeout(() => fx('plip', { vol: 0.5, pitch: up ? [1, 1.26, 1.5][i] : [1.2, 1, 0.84][i] }), d),
      );
      navigator.vibrate([14, 40, 14]);
    }
    try {
      post28(game, element);
    } catch (error) {
      console.error('dom28', error);
    }
  }
  const orderKey = game => 'gn-mt-ord-' + game.id + '-' + me + '-' + (game.round || 0);
  const ordGet = game => {
    try {
      const a = JSON.parse(Saved.get(orderKey(game)) || 'null');
      return Array.isArray(a) ? a : null;
    } catch (_) {
      return null;
    }
  };
  const ordSet = (game, a) => {
    attempt(() => {
      if (a) Saved.set(orderKey(game), JSON.stringify(a));
      else Saved.remove(orderKey(game));
    });
  };
  /* the hand in your own order: tiles you placed stay put, anything new (a tile you picked up) goes on the end */
  window.dominoHandOrder = (game, sorted) => {
    const a = game && game.id ? ordGet(game) : null;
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
  const v2 = trainGame.view;
  trainGame.view = function (game) {
    let h = v2.apply(this, arguments);
    attempt(() => {
      h = h.replace(/ nextp(?=[ "])/g, '');
      h = h.replace(/<i class="mtpn">\d+<\/i>/g, '').replace(/ inplan(?=[ "])/g, '');
      if (game.status === 'active' && !game.lastRound)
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
          '$1' + (ordGet(game) ? 'Sort by ' + md : 'Sort by ' + oth) + '$2',
        );
      }
      /* PICK UP A TILE / PASS takes the tools row's place, so the board keeps its size when you have no play */
      if (game.status === 'active' && !game.lastRound) {
        const match = h.match(/<div class="mttools">[\s\S]*?<\/div>/),
          found = h.match(/<div class="mtact">[\s\S]*?<\/div>/);
        let row = match && match[0];
        if (match && found) {
          h = h.replace(found[0], '');
          row = found[0].replace('class="mtact"', 'class="mtact mtact-up"');
          h = h.replace(match[0], row);
        }
        /* short phones: that row floats on the bottom edge of the table instead of taking a band of its own */
        if (row && innerHeight < 620) {
          h = h.replace(row, '');
          const fl = row.replace(/^<div class="(mttools|mtact mtact-up)"/, '<div class="$1 mtfloat"');
          h = h
            .replace(/(<div class="mttable"[^>]*>)/, '$1' + fl)
            .replace('<div class="mtwrap', '<div class="mtwrap mtshort');
        }
      }
    });
    return h;
  };
  let ignoreClicksUntil = 0;
  document.addEventListener(
    'click',
    event => {
      const target =
        event.target.closest && event.target.closest('#view .mtwrap .mth, #view .mtwrap [data-act=mtrain-sort]');
      if (!target) return;
      if (performance.now() - ignoreClicksUntil < 450) {
        event.stopPropagation();
        event.preventDefault();
        return;
      }
      const game = cur();
      if (!game || game.type !== 'mtrain') return;
      if (target.dataset.act === 'mtrain-sort') {
        if (ordGet(game)) {
          event.stopPropagation();
          event.preventDefault();
          ordSet(game, null);
          fx('tick', { vol: 0.45, pitch: 1.05 });
          render();
          toast('Sorted by ' + (ui.g.mtSort === 'num' ? 'number' : 'total'));
        }
        return;
      }
      /* a tile that can't go anywhere right now: a small shake and why */
      if (target.getAttribute('aria-disabled') === 'true') {
        event.stopPropagation();
        event.preventDefault();
        attempt(() =>
          target.animate(
            [
              { transform: 'translateX(0)' },
              { transform: 'translateX(-4px)' },
              { transform: 'translateX(4px)' },
              { transform: 'translateX(-2px)' },
              { transform: 'none' },
            ],
            { duration: 180 },
          ),
        );
        fx('tick', { vol: 0.3, pitch: 0.6 });
        const now = Date.now();
        if (post.wt && now - post.wt < 2500) return;
        post.wt = now;
        if (game.status !== 'active') return;
        if (game.turn !== me) {
          toast('Waiting for ' + nameOf(other(me)));
          return;
        }
        const lg = trainLegal(game, me);
        toast(
          lg.length
            ? game.pend
              ? 'Cover the double first'
              : 'That one doesn’t fit an open train'
            : game.bone.length && !game.drew
              ? 'No tile fits. Pick up a tile'
              : 'No tile fits. Tap PASS',
        );
      }
    },
    true,
  );

  /* drag: move a tile anywhere in your hand, or drop it on a glowing train to play it */
  let drag = null;
  const rackTiles = () => [...document.querySelectorAll('#view .mtrack .mth')];
  const trainUnder = (clientX, clientY) => {
    const sp = [...document.querySelectorAll('#view .mtspoke.can')];
    let best = null,
      nearest = 1e9;
    for (const element of sp) {
      const box = element.querySelector('.mtslot rect');
      if (!box) continue;
      const rect = box.getBoundingClientRect(),
        cx = rect.left + rect.width / 2,
        cy = rect.top + rect.height / 2,
        distance = Math.hypot(clientX - cx, clientY - cy);
      if (distance < nearest) {
        nearest = distance;
        best = element;
      }
    }
    const element = document.querySelector('#view .mttable');
    const rect = element && element.getBoundingClientRect();
    const onTb = rect && clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    if (best && (nearest < 64 || (onTb && sp.length === 1))) return best;
    return null;
  };
  const insAt = (clientX, clientY) => {
    const element = document.querySelector('#view .mtrack');
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    if (clientY < rect.top - 36 || clientY > rect.bottom + 30) return null;
    const rows = [...element.querySelectorAll('.mtrow')]
      .map(element => ({
        rw: element,
        b: element.getBoundingClientRect(),
        t: [...element.querySelectorAll('.mth')].filter(element => element.dataset.s !== drag.s),
      }))
      .filter(r => r.t.length || r.rw.querySelector('.mth'));
    if (!rows.length) return null;
    let row = rows[0],
      nearest = 1e9;
    for (const r of rows) {
      const c = (r.b.top + r.b.bottom) / 2,
        d = Math.abs(clientY - c);
      if (d < nearest) {
        nearest = d;
        row = r;
      }
    }
    const flat = rackTiles().filter(rackTile => rackTile.dataset.s !== drag.s);
    let count = row.t.length,
      bar;
    for (let i = 0; i < row.t.length; i++) {
      const box = row.t[i].getBoundingClientRect();
      if (clientX < box.left + box.width / 2) {
        count = i;
        break;
      }
    }
    const tiles = row.t.map(element => element.getBoundingClientRect());
    if (!tiles.length) {
      bar = { x: row.b.left + row.b.width / 2, t: row.b.top, h: row.b.height };
    } else if (count === 0) bar = { x: tiles[0].left - 3, t: tiles[0].top, h: tiles[0].height };
    else if (count >= tiles.length)
      bar = { x: tiles[tiles.length - 1].right + 3, t: tiles[tiles.length - 1].top, h: tiles[tiles.length - 1].height };
    else bar = { x: (tiles[count - 1].right + tiles[count].left) / 2, t: tiles[count].top, h: tiles[count].height };
    const gi = row.t.length
      ? count < row.t.length
        ? flat.indexOf(row.t[count])
        : flat.indexOf(row.t[row.t.length - 1]) + 1
      : 0;
    return { i: gi, bar };
  };
  const dragOff = () => {
    if (!drag) return;
    if (drag.c) drag.c.remove();
    if (drag.bar) drag.bar.remove();
    document.querySelectorAll('#view .mtdragsrc').forEach(element => element.classList.remove('mtdragsrc'));
    document.querySelectorAll('#view .mtspoke.mtdrop').forEach(element => element.classList.remove('mtdrop'));
    document.body.classList.remove('mtdragging');
  };
  document.addEventListener(
    'pointerdown',
    event => {
      try {
        if (drag && drag.on) return;
        const button = event.target.closest && event.target.closest('#view .mtrack .mth');
        if (!button || (event.button || 0) > 0 || !button.dataset.s) return;
        const game = cur();
        if (
          !game ||
          game.type !== 'mtrain' ||
          game.status !== 'active' ||
          document.querySelector('#view .mtwrap.mtholding')
        )
          return;
        drag = {
          s: button.dataset.s,
          x0: event.clientX,
          y0: event.clientY,
          pid: event.pointerId,
          on: false,
          b: button,
          id: game.id,
        };
      } catch (_) {
        drag = null;
      }
    },
    true,
  );
  const start = event => {
    const game = cur();
    if (!game || game.id !== drag.id) {
      drag = null;
      return;
    }
    const svg = drag.b.querySelector('svg'),
      rect = (svg || drag.b).getBoundingClientRect();
    drag.on = true;
    drag.off = [event.clientX - rect.left, event.clientY - rect.top + 30];
    const element = document.createElement('div');
    element.className = 'mtdrag';
    element.style.cssText = `left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px`;
    element.innerHTML = svg ? svg.outerHTML.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ') : '';
    document.body.appendChild(element);
    drag.c = element;
    const bar = document.createElement('div');
    bar.className = 'mtins';
    bar.style.display = 'none';
    document.body.appendChild(bar);
    drag.bar = bar;
    document.body.classList.add('mtdragging');
    drag.sel0 = ui.g.mtSel;
    const can = game.turn === me && trainLegal(game, me).some(m => m.s === drag.s);
    drag.can = can;
    navigator.vibrate(8);
    fx('tick', { vol: 0.35, pitch: 1.15 });
    if (can && !(ui.g.mtSel && ui.g.mtSel.id === game.id && ui.g.mtSel.s === drag.s)) {
      ui.g.mtSel = { id: game.id, s: drag.s };
      render();
    }
    markDragged();
  };
  const markDragged = () => {
    if (!drag || !drag.on) return;
    rackTiles().forEach(rackTile => rackTile.classList.toggle('mtdragsrc', rackTile.dataset.s === drag.s));
  };
  const move = event => {
    const clientX = event.clientX,
      clientY = event.clientY;
    drag.c.style.transform = `translate(${(clientX - drag.off[0] - parseFloat(drag.c.style.left)).toFixed(1)}px,${(clientY - drag.off[1] - parseFloat(drag.c.style.top)).toFixed(1)}px) scale(1.1)`;
    const element = drag.can ? trainUnder(clientX, clientY) : null;
    drag.c.classList.toggle('snap', !!element);
    document.querySelectorAll('#view .mtspoke.mtdrop').forEach(s => {
      if (s !== element) s.classList.remove('mtdrop');
    });
    if (element) {
      if (!element.classList.contains('mtdrop')) {
        element.classList.add('mtdrop');
        fx('tick', { vol: 0.3, pitch: 1.3 });
        navigator.vibrate(6);
      }
      {
        // the tile snaps toward the open end it will land on, so you can see where it goes
        const box = element.querySelector('.mtslot rect');
        if (box) {
          const rect = box.getBoundingClientRect(),
            cw = parseFloat(drag.c.style.width),
            ch = parseFloat(drag.c.style.height),
            tx = rect.left + rect.width / 2 - cw / 2 - parseFloat(drag.c.style.left),
            ty = rect.top + rect.height / 2 - ch / 2 - parseFloat(drag.c.style.top) - ch * 0.35;
          drag.c.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(.9)`;
        }
      }
      drag.tr = element.dataset.tr;
      drag.ins = null;
      drag.bar.style.display = 'none';
      return;
    }
    drag.tr = null;
    const ins = insAt(clientX, clientY);
    drag.ins = ins;
    if (ins) {
      const bar = drag.bar;
      bar.style.display = 'block';
      bar.style.left = (ins.bar.x - 2).toFixed(1) + 'px';
      bar.style.top = ins.bar.t.toFixed(1) + 'px';
      bar.style.height = ins.bar.h.toFixed(1) + 'px';
      if (drag.lastI !== ins.i) {
        drag.lastI = ins.i;
        fx('tick', { vol: 0.18, pitch: 1.5 });
      }
    } else drag.bar.style.display = 'none';
  };
  const settle = (from, s) => {
    if (reducedMotion()) return;
    const element = document.querySelector(`#view .mtrack .mth[data-s="${s}"]`);
    const svg = element && element.querySelector('svg');
    if (!svg || !from) return;
    const rect = svg.getBoundingClientRect();
    attempt(() =>
      svg.animate(
        [
          {
            transform: `translate(${(from.left - rect.left).toFixed(1)}px,${(from.top - rect.top).toFixed(1)}px) scale(1.1)`,
          },
          { transform: 'none' },
        ],
        { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' },
      ),
    );
  };
  const end = e => {
    const dragNow = drag;
    drag = null;
    ignoreClicksUntil = performance.now();
    const game = cur();
    const from = dragNow.c ? dragNow.c.getBoundingClientRect() : null,
      html = dragNow.c ? dragNow.c.innerHTML : '';
    const off = () => {
      const D0 = drag;
      drag = dragNow;
      dragOff();
      drag = D0;
    };
    if (!game || game.id !== dragNow.id || game.status !== 'active') {
      off();
      render();
      return;
    }
    if (dragNow.tr && dragNow.can && game.turn === me) {
      const m = trainLegal(game, me).find(x => x.s === dragNow.s && x.tr === dragNow.tr);
      off();
      if (m) {
        ui.g.mtSel = { id: game.id, s: dragNow.s };
        FLY = { s: dragNow.s, r: from, html, t: performance.now() };
        const toast = document.getElementById('toast');
        if (toast && !toast.hidden && /picked up/i.test(toast.textContent)) toast.hidden = true;
        return trainGame.act.call(trainGame, 'mtrain-play', { dataset: { tr: dragNow.tr } }, game);
      }
      render();
      return;
    }
    if (dragNow.ins) {
      const ord = rackTiles()
        .map(rackTile => rackTile.dataset.s)
        .filter(s => s && s !== dragNow.s);
      ord.splice(Math.max(0, Math.min(ord.length, dragNow.ins.i)), 0, dragNow.s);
      const was = rackTiles()
        .map(rackTile => rackTile.dataset.s)
        .join();
      off();
      ui.g.mtSel = dragNow.sel0 && dragNow.sel0.id === game.id ? dragNow.sel0 : null;
      if (ord.join() !== was) {
        ordSet(game, ord);
        fx('tok', { vol: 0.4, pitch: 1.1 });
        navigator.vibrate(6);
        if (!post.hint) {
          post.hint = 1;
        }
      }
      render();
      settle(from, dragNow.s);
      return;
    }
    /* dropped somewhere else: back to the hand */
    off();
    ui.g.mtSel = dragNow.sel0 && dragNow.sel0.id === game.id ? dragNow.sel0 : null;
    render();
    settle(from, dragNow.s);
  };
  window.addEventListener(
    'pointermove',
    event => {
      if (!drag || event.pointerId !== drag.pid) return;
      if (!drag.on) {
        if (Math.hypot(event.clientX - drag.x0, event.clientY - drag.y0) < 8) return;
        if (scrollSwipe(event)) {
          drag = null;
          return;
        }
        start(event);
        if (!drag) return;
      }
      move(event);
      if (event.cancelable) event.preventDefault();
    },
    { passive: false, capture: true },
  );
  window.addEventListener(
    'pointerup',
    event => {
      if (!drag || event.pointerId !== drag.pid) return;
      if (drag.on) end(event);
      else drag = null;
    },
    true,
  );
  window.addEventListener(
    'pointercancel',
    event => {
      if (!drag || event.pointerId !== drag.pid) return;
      if (drag.on) {
        const dragNow = drag;
        drag = null;
        const D0 = drag;
        drag = dragNow;
        dragOff();
        drag = D0;
        ignoreClicksUntil = performance.now();
        ui.g.mtSel = dragNow.sel0 || null;
        render();
      } else drag = null;
    },
    true,
  );
  /* the rack's own touch-action decides scrolling; the app's page-wide touchmove blocker stays out of a tile drag */
  window.addEventListener(
    'touchmove',
    event => {
      const target = event.target;
      if (!(target && target.closest && target.closest('#view .mtrack .mth'))) return;
      event.stopPropagation();
      if (drag && drag.on && event.cancelable) event.preventDefault();
    },
    { passive: false, capture: true },
  );
  /* a sideways swipe on a rack row that scrolls is a scroll, not a drag */
  const scrollSwipe = event => {
    const rw = drag && drag.b && drag.b.closest('.mtrow.mtscroll');
    return rw && Math.abs(event.clientX - drag.x0) > Math.abs(event.clientY - drag.y0);
  };
  /* no long-press menu or text pick on tiles while dragging */
  document.addEventListener(
    'contextmenu',
    event => {
      if (event.target.closest && event.target.closest('#view .mtrack .mth')) event.preventDefault();
    },
    true,
  );

  /* your train goes up: when a train opens, its marker rises out of the hub with a little toot */
  const openSeen = {},
    LOCO = {},
    SINK = {};
  function post28(game, element) {
    if (drag && drag.on) markDragged();
    /* rows that scroll sideways keep sideways swipes for scrolling; you lift a tile up to move it */
    /* the plan: tiles at the start of your hand that link up from your train's open end get numbered (1, 2, 3...) */
    const hint = element.querySelector('.mthint');
    if (game.status === 'active' && !game.lastRound && !(game.pend && game.pend.tr && game.pend.tr !== me)) {
      const tile = rackTiles();
      let e = trainEnd(game, me),
        n = 0;
      for (const element of tile) {
        const s = element.dataset.s;
        if (!s) break;
        const [x, y] = tileEnds(s);
        if (x !== e && y !== e) break;
        element.classList.toggle('mtflip', x !== e);
        e = x === e ? y : x;
        n++;
        element.classList.add('mtch');
        const box = document.createElement('i');
        box.className = 'mtpn mtchn';
        box.textContent = n;
        element.appendChild(box);
      }
      if (hint) {
        hint.textContent = n ? `Your plan: ${n} in a row` : 'Drag tiles to plan';
        hint.classList.toggle('on', n > 0);
      }
    }
    const opponent = other(me);
    for (const owner of [me, opponent]) {
      const k = game.id + '-' + (game.round || 0) + '-' + owner,
        isOpen = !!(game.trains && game.trains[owner] && game.trains[owner].open);
      if (openSeen[k] === false && isOpen && !game.lastRound) {
        LOCO[k] = performance.now();
        [0, 190].forEach(d =>
          setTimeout(() => {
            fx('note', { vol: 0.26, pitch: 1.19 });
            fx('note', { vol: 0.22, pitch: 1.5 });
          }, d + 300),
        );
        if (owner === me) {
          const toastBox = document.getElementById('toast');
          if (!(toastBox && !toastBox.hidden && /train is open/.test(toastBox.textContent)))
            toast('Your train is open. Play on it to close it');
        } else if (game.status === 'active') toast(nameOf(owner) + '’s train is open. You can play on it');
      }
      /* the marker rises after the camera settles (280 ms), and keeps rising through any re-render */
      const el = LOCO[k] != null ? performance.now() - LOCO[k] : 1e9;
      if (el < 900 && isOpen && !reducedMotion()) {
        const sp = element.querySelector('.mtspoke.' + (owner === me ? 'mine' : 'theirs'));
        const lc = sp && sp.querySelector('.mtloco');
        if (lc) {
          const element = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          element.setAttribute('class', 'mtlocoup');
          lc.parentNode.insertBefore(element, lc);
          element.appendChild(lc);
          attempt(() => {
            const a = element.animate(
              [
                { transform: 'translateY(18px) scale(.15)', opacity: 0 },
                { transform: 'translateY(-12px) scale(1.25)', opacity: 1, offset: 0.55 },
                { transform: 'translateY(2px) scale(.95)', offset: 0.8 },
                { transform: 'none' },
              ],
              { duration: 600, delay: 280, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'backwards' },
            );
            a.currentTime = el;
          });
        }
      }
      /* playing on your own train again: its marker sinks back into the hub (kept going through re-renders) */
      if (openSeen[k] === true && !isOpen && !game.lastRound && !reducedMotion()) {
        SINK[k] = performance.now();
        fx('note', { vol: 0.2, pitch: 0.9 });
      }
      const se = SINK[k] != null ? performance.now() - SINK[k] : 1e9;
      if (se < 520 && !isOpen) {
        const sp = element.querySelector('.mtspoke.' + (owner === me ? 'mine' : 'theirs'));
        if (sp && !sp.querySelector('.mtlocodown')) {
          attempt(() => {
            const [hubX, hubY] = trainCenter,
              col = PLAYER_COLORS[owner];
            const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            tmp.setAttribute('class', 'mtlocodown');
            tmp.innerHTML =
              owner === me
                ? trainEngineArt(col, hubX - 27, hubY + 30, 1.05, 1)
                : trainEngineArt(col, hubX, hubY - 15, 1.25, 1);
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
          });
        }
      }
      openSeen[k] = isOpen;
    }
  }
  /*
   * Play vs Bot: since a tap only lifts a tile now, the bot taps a glowing train when it has one
   * lifted, else picks up / passes, else lifts a tile
   */
  const hookBotGames = () => {
    try {
      const botGames = window.BotGames;
      if (!botGames || !botGames.B || !botGames.B.mtrain || botGames.B.mtrain.trainPolished) return;
      botGames.B.mtrain.trainPolished = 1;
      const r = a => a[Math.floor(Math.random() * a.length)];
      botGames.B.mtrain.pick = (game, choices) => {
        const choice = choices.find(choice => choice.a === 'mtrain-rok');
        if (choice) return choice;
        // close its own round sheet first
        const pl = choices.filter(choice => choice.a === 'mtrain-play');
        if (pl.length) return r(pl);
        const dp = choices.find(choice => choice.a === 'mtrain-draw' || choice.a === 'mtrain-pass');
        if (dp) return dp;
        const pk = choices.filter(choice => choice.a === 'mtrain-pick');
        return pk.length ? r(pk) : null;
      };
    } catch (error) {
      report(error);
    }
  };
  hookBotGames();
  setTimeout(hookBotGames, 800);
};
setTimeout(() => {
  try {
    window.mexicanTrainRails();
  } catch (error) {
    console.error('mtR1', error);
  }
}, 0);
/* scene class for the CSS (no:has), the loser sting, and the character card waits for the last round sheet */
window.dominoScores = function () {
  const view = document.getElementById('view');
  if (!view || view.dominoScores) return;
  view.dominoScores = 1;
  const body = document.body;
  const sync = () => body.classList.toggle('gn-mt', !!view.querySelector('.mtwrap'));
  new MutationObserver(sync).observe(view, { childList: true });
  sync();
  let cardOpen = false;
  new MutationObserver(() => {
    const on = !!body.querySelector(':scope>.chres');
    if (on && !cardOpen) {
      attempt(() => {
        const game = cur();
        if (game && game.type === 'mtrain' && game.status === 'done' && game.winner !== me && game.winner !== 'tie') {
          playEffect('tok', { vol: 0.5, pitch: 0.8 });
          setTimeout(() => {
            playEffect('tok', { vol: 0.45, pitch: 0.62 });
          }, 160);
          navigator.vibrate(40);
        }
      });
    }
    cardOpen = on;
  }).observe(body, { childList: true });
  attempt(() =>
    Reactions.hold('mtrain', game => !!(game && game.rend && trainSeen(game.id + '-r') !== String(game.rend.round))),
  );
};
setTimeout(() => {
  try {
    window.dominoScores();
  } catch (error) {
    console.error('dom28c', error);
  }
}, 0);
