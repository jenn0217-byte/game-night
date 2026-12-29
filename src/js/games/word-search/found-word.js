/* Word Search: the moment a word is found, the hint and the clocks */
/* Word Search: find moment, hint ring, avatars */
(() => {
  const T = () => performance.now(),
    PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19],
    reducedMotion = () => {
      return LESS_MOTION;
    };
  const fx = (k, o) => {
      playEffect(k, o);
    },
    buzz = p => {
      navigator.vibrate(p);
    };
  const find = s => document.querySelector(s);
  const seekTo = (an, el) => {
      attempt(() => (an.currentTime = el));
    },
    markOurs = an => {
      an.isFoundWord = 1;
      return an;
    };
  /*
   * a computed colour made by color-mix reads back as color(srgb r g b): turn it into plain rgb so
   * the blend from the drag yellow stays in sRGB
   */
  const toRgb = c => {
    const match = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c || '');
    return match ? `rgb(${Math.round(match[1] * 255)},${Math.round(match[2] * 255)},${Math.round(match[3] * 255)})` : c;
  };
  /* the find */
  const mineCount = game =>
    (game.mode === 'speed' ? Object.keys(wordSearchOwn(game)).length : wordSearchCountsView(game)[me]) || 0;
  /* pluck, pluck a fifth up, glass plip: the root climbs one pentatonic step with every word I have found */
  function findSound(i) {
    const k = Math.max(0, Math.min(PENT.length - 1, i)),
      r = 0.8 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 12][k] / 12),
      r5 = r * 1.5 > 1.6 ? r * 0.75 : r * 1.5;
    fx('pop', { pitch: r, vol: 1.6 });
    setTimeout(() => fx('pop', { pitch: r5, vol: 1.35 }), 70);
    setTimeout(() => fx('plip', { pitch: Math.min(2, 1 + k * 0.07), vol: 1.3 }), 140);
    buzz([25, 40, 25]);
  }
  /* calls this in the lift itself, before the claim is written and the screen re-rendered */
  wordDragOnClaim = (game, p) => {
    ui.g.wsbSnd = { w: p.w, t: T() };
    findSound(mineCount(game));
  };
  function findOnce(game, p, f, mine) {
    const n = game.n;
    if (mine) {
      const sd = ui.g.wsbSnd;
      if (!(sd && sd.w === p.w && T() - sd.t < 1500)) findSound(mineCount(game) - 1);
      /* sparkle two frames after the lift: the lift frame only carries the capsule, the chip and the score */
      if (!reducedMotion())
        requestAnimationFrame(() =>
          setTimeout(() => {
            const count = p.w.length,
              mi = Math.floor((count - 1) / 2),
              mid = find(`#ws-grid .cell[data-i="${(p.r + p.dr * mi) * n + p.c + p.dc * mi}"]`),
              chip = find(`#ws-chips li[data-w="${p.w}"]`);
            sparkleOver(mid, 8);
            sparkleOver(chip, 5);
          }, 0),
        );
    }
    /* faces: the finder cheers, the other player is shocked (race: both are on the same grid) */
    /* the faces change 60 ms after the lift, in a frame of their own (two character heads are the heaviest thing here) */
    const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
      t = T() + 60;
    M[f] = { m: 'cheer', t0: t, until: t + 1100 };
    if (game.mode !== 'speed') M[other(f)] = { m: 'shocked', t0: t, until: t + 1100 };
    setTimeout(moods, 62);
    clearTimeout(ui.g.wsbMoodT);
    ui.g.wsbMoodT = setTimeout(moods, 1195);
  }
  function geoSet(line, found, el) {
    const k = Math.min(1, el / 100),
      eased = 1 - Math.pow(1 - k, 3),
      from = found.from,
      To = found.to;
    line.setAttribute('x1', from.x1 + (To.x1 - from.x1) * eased);
    line.setAttribute('y1', from.y1 + (To.y1 - from.y1) * eased);
    line.setAttribute('x2', from.x2 + (To.x2 - from.x2) * eased);
    line.setAttribute('y2', from.y2 + (To.y2 - from.y2) * eased);
    return k >= 1;
  }
  function geoRun(w, found) {
    if (found.raf) return;
    found.raf = 1;
    const step = () => {
      const line = find(`#ws-board .hl[data-w="${w}"]`);
      if (!line || !found.from) {
        found.raf = 0;
        return;
      }
      if (geoSet(line, found, T() - found.t0)) {
        found.from = null;
        found.raf = 0;
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function findAnimation(game, w, found, el) {
    const line = find(`#ws-board .hl[data-w="${w}"]`),
      chip = find(`#ws-chips li[data-w="${w}"]`),
      rm = reducedMotion();
    if (line && line.animate && found.mine) {
      /* drop the game's yellow -> fixed pink settle and go to the colour this capsule really has */
      if (line.getAnimations)
        line.getAnimations().forEach(animation => {
          if (!animation.isFoundWord) animation.cancel();
        });
      const again = line.lineFor === found.t0;
      line.lineFor = found.t0;
      if (!found.col) {
        const hc = window.WordSearchJobs && WordSearchJobs.hl ? WordSearchJobs.hl(line) : null;
        if (hc) {
          found.col = hc[0];
          found.sw = hc[1];
        } else {
          const style = getComputedStyle(line);
          found.col = toRgb(style.stroke);
          found.sw = parseFloat(style.strokeWidth) || 0.84;
        }
      }
      const col = found.col,
        sw = found.sw;
      if (!again && el < 240)
        seekTo(
          markOurs(
            line.animate(
              (window.WordSearchTimings && WordSearchTimings.ramp('rgb(255,224,112)', col, 'stroke')) || [
                { stroke: 'rgb(255,224,112)' },
                { stroke: col },
              ],
              { duration: 240, easing: 'ease-out' },
            ),
          ),
          el,
        );
      if (!again && !rm && el < 240)
        seekTo(
          markOurs(
            line.animate(
              [
                { strokeWidth: sw },
                { strokeWidth: sw * 1.14, offset: 0.4, easing: 'ease-in-out' },
                { strokeWidth: sw },
              ],
              { duration: 240, easing: 'ease-out' },
            ),
          ),
          el,
        );
      if (found.from) {
        if (rm || geoSet(line, found, el)) found.from = null;
        else geoRun(w, found);
      }
    }
    /* the chip: a quick colour change (the game's own 350 ms blend sat on an unreadable grey half way) and a pop */
    const cagain = !!chip && chip.lineFor === found.t0;
    if (chip) chip.lineFor = found.t0;
    if (chip && chip.animate && !found.prev) {
      if (chip.getAnimations)
        chip.getAnimations().forEach(animation => {
          if (!animation.isFoundWord) animation.cancel();
        });
      if (!cagain && el < 160) {
        if (!found.cbg) {
          const kc = window.WordSearchTouch && WordSearchTouch.chip ? WordSearchTouch.chip(chip) : null;
          if (kc) {
            found.cbg = kc[0];
            found.cfg = kc[1];
          } else {
            const style = getComputedStyle(chip);
            found.cbg = toRgb(style.backgroundColor);
            found.cfg = toRgb(style.color);
          }
        }
        {
          const K = window.WordSearchTimings && WordSearchTimings.chipKF('#FFF4DC', '#4A2C12', found.cbg, found.cfg);
          if (K) {
            seekTo(markOurs(chip.animate(K[0], { duration: 160, easing: 'ease-out' })), el);
            seekTo(markOurs(chip.animate(K[1], { duration: 160, easing: 'ease-out' })), el);
          } else
            seekTo(
              markOurs(
                chip.animate(
                  [
                    { backgroundColor: '#FFF4DC', color: '#4A2C12' },
                    { backgroundColor: '#FFF4DC', color: found.cbg, offset: 0.35 },
                    { backgroundColor: found.cbg, color: found.cfg },
                  ],
                  { duration: 160, easing: 'ease-out' },
                ),
              ),
              el,
            );
        }
      }
    }
    if (rm) return;
    if (chip && chip.animate && !cagain && el < 300)
      seekTo(
        markOurs(
          chip.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.22)', offset: 0.35, easing: 'ease-in-out' },
              { transform: 'scale(1)' },
            ],
            { duration: 300, easing: 'ease-out' },
          ),
        ),
        el,
      );
    const scoreEl = find(`.wgw.ws .wgav[data-p="${found.f}"] .sc`);
    if (scoreEl && scoreEl.animate && scoreEl.lineFor !== found.t0 && el < 340) {
      scoreEl.lineFor = found.t0;
      seekTo(
        scoreEl.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.4)', offset: 0.3, easing: 'ease-in-out' },
            { transform: 'scale(.94)', offset: 0.65, easing: 'ease-in-out' },
            { transform: 'scale(1)' },
          ],
          { duration: 340, easing: 'ease-out' },
        ),
        el,
      );
    }
  }
  /* faces */
  function face(p, m) {
    const C = ui.g.wsbFace || (ui.g.wsbFace = {}),
      k = p + '|' + (m || '');
    return C[k] || (C[k] = CH.mini(p, m || ''));
  }
  function moods() {
    const M = ui.g && ui.g.wsbMood;
    if (!M) return;
    const t = T();
    for (const p in M) {
      const s = M[p];
      if (t < s.t0) continue;
      const element = find(`.wgw.ws .wgav[data-p="${p}"]`),
        fc = element && element.querySelector('.chface'),
        ring = element && element.querySelector('.ring');
      if (t >= s.until) {
        delete M[p];
        if (fc && fc.dataset.m) {
          if (window.WordSearchHud && WordSearchHud.face) WordSearchHud.face(fc, face(p), '');
          else fc.innerHTML = face(p);
          delete fc.dataset.m;
        }
        continue;
      }
      if (!fc) continue;
      if (fc.dataset.m !== s.m) {
        if (window.WordSearchHud && WordSearchHud.face) WordSearchHud.face(fc, face(p, s.m), s.m);
        else fc.innerHTML = face(p, s.m);
        fc.dataset.m = s.m;
      }
      const el = t - s.t0;
      if (ring && ring.animate && !reducedMotion() && el < 560 && ring.ringFor !== s.t0) {
        ring.ringFor = s.t0;
        seekTo(
          ring.animate(
            s.m === 'cheer'
              ? [
                  { transform: 'translateY(0)' },
                  { transform: 'translateY(-8px)', offset: 0.25, easing: 'ease-in' },
                  { transform: 'translateY(0)', offset: 0.5, easing: 'ease-out' },
                  { transform: 'translateY(-4px)', offset: 0.72, easing: 'ease-in' },
                  { transform: 'translateY(0)' },
                ]
              : [
                  { transform: 'scale(1)' },
                  { transform: 'scale(.88)', offset: 0.25, easing: 'ease-out' },
                  { transform: 'scale(1.04)', offset: 0.6, easing: 'ease-in-out' },
                  { transform: 'scale(1)' },
                ],
            { duration: 560, easing: 'ease-out' },
          ),
          el,
        );
      }
    }
  }
  /* hint ring: three pulses with a glow, 2.5 s */
  const HINT_MS = 2500;
  function hintOff() {
    const st = ui.g.wsbHint;
    ui.g.wsbHint = null;
    const h = find('#ws-hint'),
      element = find('#wsb-glow');
    if (element) element.remove();
    if (h && st && !st.keep) {
      if (h.getAnimations)
        h.getAnimations().forEach(animation => {
          animation.onfinish = animation.oncancel = null;
          animation.cancel();
        });
      h.setAttribute('visibility', 'hidden');
    }
  }
  function hintApply() {
    const state = ui.g && ui.g.wsbHint;
    if (!state) return;
    const el = T() - state.t0;
    if (el >= HINT_MS) {
      hintOff();
      return;
    }
    const element = find('#ws-hint');
    if (!element) return;
    if (element.getAnimations)
      element.getAnimations().forEach(animation => {
        animation.onfinish = animation.oncancel = null;
        animation.cancel();
      });
    element.setAttribute('cx', state.cx);
    element.setAttribute('cy', state.cy);
    element.setAttribute('visibility', 'visible');
    let glow = find('#wsb-glow');
    if (!glow) {
      glow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      glow.id = 'wsb-glow';
      glow.setAttribute('class', 'wsb-glow');
      glow.setAttribute('r', '.46');
      element.parentNode.insertBefore(glow, element);
    }
    glow.setAttribute('cx', state.cx);
    glow.setAttribute('cy', state.cy);
    if (!element.animate) return;
    const rm = reducedMotion(),
      frames = [],
      glowFrames = [],
      P = 3,
      seg = 0.92 / P;
    frames.push({ opacity: 0, transform: 'scale(1.5)', offset: 0, easing: 'ease-out' });
    glowFrames.push({ opacity: 0, transform: 'scale(1)', offset: 0, easing: 'ease-out' });
    for (let i = 0; i < P; i++) {
      const o = 0.04 + i * seg;
      frames.push({ opacity: 1, transform: 'scale(1)', offset: +o.toFixed(4), easing: 'ease-in-out' });
      frames.push({
        opacity: 1,
        transform: rm ? 'scale(1)' : 'scale(1.22)',
        offset: +(o + seg * 0.5).toFixed(4),
        easing: 'ease-in-out',
      });
      glowFrames.push({ opacity: 0.1, transform: 'scale(1)', offset: +o.toFixed(4), easing: 'ease-in-out' });
      glowFrames.push({
        opacity: 0.5,
        transform: rm ? 'scale(1)' : 'scale(1.3)',
        offset: +(o + seg * 0.5).toFixed(4),
        easing: 'ease-in-out',
      });
    }
    frames.push({ opacity: 1, transform: 'scale(1)', offset: 0.96, easing: 'ease-in' });
    frames.push({ opacity: state.keep ? 1 : 0, transform: 'scale(1)', offset: 1 });
    glowFrames.push({ opacity: 0.1, transform: 'scale(1)', offset: 0.96, easing: 'ease-in' });
    glowFrames.push({ opacity: 0, transform: 'scale(1)', offset: 1 });
    if (rm) frames[0].transform = 'scale(1)';
    const an = element.animate(frames, { duration: HINT_MS, easing: 'linear' });
    an.isFoundWord = 1;
    seekTo(an, el);
    an.onfinish = () => {
      if (ui.g.wsbHint === state) hintOff();
    };
    seekTo(glow.animate(glowFrames, { duration: HINT_MS, easing: 'linear' }), el);
  }
  function hintNew(h) {
    const attribute = h.getAttribute('cx'),
      cy = h.getAttribute('cy');
    ui.g.wsbHint = { cx: attribute, cy, t0: T(), keep: false };
    fx('pop', { pitch: 1.5, vol: 1.3 });
    setTimeout(() => fx('plip', { pitch: 1.2, vol: 1.1 }), 90);
    buzz(20);
    hintApply();
  }
  /* wrappers */
  wordSearchOnDraw((game, fresh) => {
    const F = ui.g.wsbF || (ui.g.wsbF = {}),
      t = T();
    fresh.forEach(({ p, f, prev }) => {
      const mine = f === me && !prev,
        sn = ui.g.wsbSnap;
      let from = null,
        to = null;
      if (mine && sn && sn.w === p.w && t - sn.t < 500) {
        const L = p.w.length - 1;
        to = { x1: p.c + 0.5, y1: p.r + 0.5, x2: p.c + p.dc * L + 0.5, y2: p.r + p.dr * L + 0.5 };
        const geometry = sn.geo,
          d1 =
            Math.hypot(geometry.x1 - to.x1, geometry.y1 - to.y1) + Math.hypot(geometry.x2 - to.x2, geometry.y2 - to.y2),
          d2 =
            Math.hypot(geometry.x2 - to.x1, geometry.y2 - to.y1) + Math.hypot(geometry.x1 - to.x2, geometry.y1 - to.y2);
        from = d1 <= d2 ? geometry : { x1: geometry.x2, y1: geometry.y2, x2: geometry.x1, y2: geometry.y1 };
        if (Math.min(d1, d2) < 0.02) from = null;
        ui.g.wsbSnap = null;
      }
      F[p.w] = { t0: t, f, mine, from, to };
      if (!prev) findOnce(game, p, f, mine);
      /* the hinted word was found: the ring goes */
      const state = ui.g.wsbHint;
      if (state && +state.cx === p.c + 0.5 && +state.cy === p.r + 0.5) hintOff();
    });
    for (const w in F) {
      const a = F[w],
        el = t - a.t0;
      if (el >= 400) {
        delete F[w];
        continue;
      }
      findAnimation(game, w, a, el);
    }
    moods();
    hintApply();
  });
  const act0 = G.ws.act;
  const shown = h => !!h && h.getAttribute('visibility') === 'visible';
  G.ws.act = function (action, t, game) {
    if (action !== 'ws-hint') return act0.apply(this, arguments);
    /* my ring may still be pulsing from the last hint: hide it for the call so a ring shown by the handler is seen as new */
    const h0 = find('#ws-hint'),
      st0 = ui.g.wsbHint,
      was = !!st0 && shown(h0);
    if (was) h0.setAttribute('visibility', 'hidden');
    const r = act0.apply(this, arguments),
      h = find('#ws-hint');
    if (shown(h)) hintNew(h);
    else {
      if (was && h && ui.g.wsbHint === st0) h.setAttribute('visibility', 'visible');
      if (r && r.then)
        r.then(
          () => {
            const h2 = find('#ws-hint');
            if (
              shown(h2) &&
              (!ui.g.wsbHint ||
                ui.g.wsbHint !== st0 ||
                (h2.getAnimations && h2.getAnimations().some(animation => !animation.isFoundWord)))
            )
              hintNew(h2);
          },
          () => {},
        );
    }
    return r;
  };
})();
/* 3-2-1 on both phones, and the list card ticks while a race runs */
setInterval(() => {
  const element = document.getElementById('ws-cd');
  if (element) {
    const left = +element.dataset.at - now();
    if (left <= 0) {
      if (!drag) render();
    } else {
      const k = String(Math.ceil(left / 1000));
      if (element.textContent !== k) {
        element.textContent = k;
        element.classList.remove('tick');
        void element.offsetWidth;
        element.classList.add('tick');
      }
    }
  }
}, 150);
setInterval(() => {
  if (route.screen !== 'home') return;
  document.querySelectorAll('#view .gcard[data-id]').forEach(element => {
    const game = games.find(game => game.id === element.dataset.id);
    if (!game || game.type !== 'ws' || game.status !== 'active' || !wordSearchTimed(game)) return;
    const box = element.querySelector('.sb'),
      txt = G.ws.sub(game);
    if (box && box.textContent !== txt) box.textContent = txt;
    element.classList.toggle('wsrun', !!game.endsAt && !wordSearchOver(game));
    element.classList.toggle('wsready', !game.endsAt && !!(game.ready || {})[other(me)] && !(game.ready || {})[me]);
  });
}, 1000);
/* clocks tick once a second (no transitions on the ring) */
setInterval(() => {
  const element = document.getElementById('ws-timer');
  if (element && !(window.WordSearchDraw && WordSearchDraw.clock))
    element.textContent = formatTime(now() - +element.dataset.start);
  const ring = document.getElementById('ws-ring');
  if (ring && ring.dataset.end && !(window.WordSearchDraw && WordSearchDraw.clock)) {
    const T = +ring.dataset.total,
      left = Math.max(0, +ring.dataset.end - now()),
      C = 2 * Math.PI * 16,
      s = Math.ceil(left / 1000);
    ring.querySelector('.arc').setAttribute('stroke-dashoffset', (C * (1 - left / T)).toFixed(2));
    ring.querySelector('b').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    ring.classList.toggle('low', left <= 30000);
  }
  const game = cur();
  if (game && game.type === 'ws' && game.status === 'active' && wordSearchOver(game) && me && ui.g.ending !== game.id) {
    ui.g.ending = game.id;
    if (!drag) render();
    finishWordSearch(game);
  }
}, 1000);
