/* Word Search: the moment a word is found, the hint and the clocks */
/* Word Search: find moment, hint ring, avatars */
(() => {
  const T = () => performance.now(),
    PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19],
    RM = () => {
      return LESS_MOTION;
    };
  const fx = (k, o) => {
      playEffect(k, o);
    },
    buzz = p => {
      navigator.vibrate(p);
    };
  const q = s => document.querySelector(s);
  const at = (an, el) => {
      attempt(() => (an.currentTime = el));
    },
    mk = an => {
      an.isFoundWord = 1;
      return an;
    };
  /*
   * a computed colour made by color-mix reads back as color(srgb r g b): turn it into plain rgb so
   * the blend from the drag yellow stays in sRGB
   */
  const toRgb = c => {
    const m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c || '');
    return m ? `rgb(${Math.round(m[1] * 255)},${Math.round(m[2] * 255)},${Math.round(m[3] * 255)})` : c;
  };
  /* the find */
  const mineCount = g => (g.mode === 'speed' ? Object.keys(wsOwn(g)).length : wsCountsView(g)[me]) || 0;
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
  wsbOnClaim = (g, p) => {
    ui.g.wsbSnd = { w: p.w, t: T() };
    findSound(mineCount(g));
  };
  function findOnce(g, p, f, mine) {
    const n = g.n;
    if (mine) {
      const sd = ui.g.wsbSnd;
      if (!(sd && sd.w === p.w && T() - sd.t < 1500)) findSound(mineCount(g) - 1);
      /* sparkle two frames after the lift: the lift frame only carries the capsule, the chip and the score */
      if (!RM())
        requestAnimationFrame(() =>
          setTimeout(() => {
            const L = p.w.length,
              mi = Math.floor((L - 1) / 2),
              mid = q(`#ws-grid .cell[data-i="${(p.r + p.dr * mi) * n + p.c + p.dc * mi}"]`),
              chip = q(`#ws-chips li[data-w="${p.w}"]`);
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
    if (g.mode !== 'speed') M[other(f)] = { m: 'shocked', t0: t, until: t + 1100 };
    setTimeout(moods, 62);
    clearTimeout(ui.g.wsbMoodT);
    ui.g.wsbMoodT = setTimeout(moods, 1195);
  }
  function geoSet(ln, a, el) {
    const k = Math.min(1, el / 100),
      e = 1 - Math.pow(1 - k, 3),
      F = a.from,
      To = a.to;
    ln.setAttribute('x1', F.x1 + (To.x1 - F.x1) * e);
    ln.setAttribute('y1', F.y1 + (To.y1 - F.y1) * e);
    ln.setAttribute('x2', F.x2 + (To.x2 - F.x2) * e);
    ln.setAttribute('y2', F.y2 + (To.y2 - F.y2) * e);
    return k >= 1;
  }
  function geoRun(w, a) {
    if (a.raf) return;
    a.raf = 1;
    const step = () => {
      const ln = q(`#ws-board .hl[data-w="${w}"]`);
      if (!ln || !a.from) {
        a.raf = 0;
        return;
      }
      if (geoSet(ln, a, T() - a.t0)) {
        a.from = null;
        a.raf = 0;
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function findAnim(g, w, a, el) {
    const ln = q(`#ws-board .hl[data-w="${w}"]`),
      chip = q(`#ws-chips li[data-w="${w}"]`),
      rm = RM();
    if (ln && ln.animate && a.mine) {
      /* drop the game's yellow -> fixed pink settle and go to the colour this capsule really has */
      if (ln.getAnimations)
        ln.getAnimations().forEach(x => {
          if (!x.isFoundWord) x.cancel();
        });
      const again = ln.lineFor === a.t0;
      ln.lineFor = a.t0;
      if (!a.col) {
        const hc = window.WordSearchJobs && WordSearchJobs.hl ? WordSearchJobs.hl(ln) : null;
        if (hc) {
          a.col = hc[0];
          a.sw = hc[1];
        } else {
          const cs = getComputedStyle(ln);
          a.col = toRgb(cs.stroke);
          a.sw = parseFloat(cs.strokeWidth) || 0.84;
        }
      }
      const col = a.col,
        sw = a.sw;
      if (!again && el < 240)
        at(
          mk(
            ln.animate(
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
        at(
          mk(
            ln.animate(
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
      if (a.from) {
        if (rm || geoSet(ln, a, el)) a.from = null;
        else geoRun(w, a);
      }
    }
    /* the chip: a quick colour change (the game's own 350 ms blend sat on an unreadable grey half way) and a pop */
    const cagain = !!chip && chip.lineFor === a.t0;
    if (chip) chip.lineFor = a.t0;
    if (chip && chip.animate && !a.prev) {
      if (chip.getAnimations)
        chip.getAnimations().forEach(x => {
          if (!x.isFoundWord) x.cancel();
        });
      if (!cagain && el < 160) {
        if (!a.cbg) {
          const kc = window.WordSearchTouch && WordSearchTouch.chip ? WordSearchTouch.chip(chip) : null;
          if (kc) {
            a.cbg = kc[0];
            a.cfg = kc[1];
          } else {
            const cc = getComputedStyle(chip);
            a.cbg = toRgb(cc.backgroundColor);
            a.cfg = toRgb(cc.color);
          }
        }
        {
          const K = window.WordSearchTimings && WordSearchTimings.chipKF('#FFF4DC', '#4A2C12', a.cbg, a.cfg);
          if (K) {
            at(mk(chip.animate(K[0], { duration: 160, easing: 'ease-out' })), el);
            at(mk(chip.animate(K[1], { duration: 160, easing: 'ease-out' })), el);
          } else
            at(
              mk(
                chip.animate(
                  [
                    { backgroundColor: '#FFF4DC', color: '#4A2C12' },
                    { backgroundColor: '#FFF4DC', color: a.cbg, offset: 0.35 },
                    { backgroundColor: a.cbg, color: a.cfg },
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
      at(
        mk(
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
    const sc = q(`.wgw.ws .wgav[data-p="${a.f}"] .sc`);
    if (sc && sc.animate && sc.lineFor !== a.t0 && el < 340) {
      sc.lineFor = a.t0;
      at(
        sc.animate(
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
      const av = q(`.wgw.ws .wgav[data-p="${p}"]`),
        fc = av && av.querySelector('.chface'),
        ring = av && av.querySelector('.ring');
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
      if (ring && ring.animate && !RM() && el < 560 && ring.ringFor !== s.t0) {
        ring.ringFor = s.t0;
        at(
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
    const h = q('#ws-hint'),
      gl = q('#wsb-glow');
    if (gl) gl.remove();
    if (h && st && !st.keep) {
      if (h.getAnimations)
        h.getAnimations().forEach(x => {
          x.onfinish = x.oncancel = null;
          x.cancel();
        });
      h.setAttribute('visibility', 'hidden');
    }
  }
  function hintApply() {
    const st = ui.g && ui.g.wsbHint;
    if (!st) return;
    const el = T() - st.t0;
    if (el >= HINT_MS) {
      hintOff();
      return;
    }
    const h = q('#ws-hint');
    if (!h) return;
    if (h.getAnimations)
      h.getAnimations().forEach(x => {
        x.onfinish = x.oncancel = null;
        x.cancel();
      });
    h.setAttribute('cx', st.cx);
    h.setAttribute('cy', st.cy);
    h.setAttribute('visibility', 'visible');
    let gl = q('#wsb-glow');
    if (!gl) {
      gl = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      gl.id = 'wsb-glow';
      gl.setAttribute('class', 'wsb-glow');
      gl.setAttribute('r', '.46');
      h.parentNode.insertBefore(gl, h);
    }
    gl.setAttribute('cx', st.cx);
    gl.setAttribute('cy', st.cy);
    if (!h.animate) return;
    const rm = RM(),
      K = [],
      GK = [],
      P = 3,
      seg = 0.92 / P;
    K.push({ opacity: 0, transform: 'scale(1.5)', offset: 0, easing: 'ease-out' });
    GK.push({ opacity: 0, transform: 'scale(1)', offset: 0, easing: 'ease-out' });
    for (let i = 0; i < P; i++) {
      const o = 0.04 + i * seg;
      K.push({ opacity: 1, transform: 'scale(1)', offset: +o.toFixed(4), easing: 'ease-in-out' });
      K.push({
        opacity: 1,
        transform: rm ? 'scale(1)' : 'scale(1.22)',
        offset: +(o + seg * 0.5).toFixed(4),
        easing: 'ease-in-out',
      });
      GK.push({ opacity: 0.1, transform: 'scale(1)', offset: +o.toFixed(4), easing: 'ease-in-out' });
      GK.push({
        opacity: 0.5,
        transform: rm ? 'scale(1)' : 'scale(1.3)',
        offset: +(o + seg * 0.5).toFixed(4),
        easing: 'ease-in-out',
      });
    }
    K.push({ opacity: 1, transform: 'scale(1)', offset: 0.96, easing: 'ease-in' });
    K.push({ opacity: st.keep ? 1 : 0, transform: 'scale(1)', offset: 1 });
    GK.push({ opacity: 0.1, transform: 'scale(1)', offset: 0.96, easing: 'ease-in' });
    GK.push({ opacity: 0, transform: 'scale(1)', offset: 1 });
    if (rm) K[0].transform = 'scale(1)';
    const an = h.animate(K, { duration: HINT_MS, easing: 'linear' });
    an.isFoundWord = 1;
    at(an, el);
    an.onfinish = () => {
      if (ui.g.wsbHint === st) hintOff();
    };
    at(gl.animate(GK, { duration: HINT_MS, easing: 'linear' }), el);
  }
  function hintNew(h) {
    const cx = h.getAttribute('cx'),
      cy = h.getAttribute('cy');
    ui.g.wsbHint = { cx, cy, t0: T(), keep: false };
    fx('pop', { pitch: 1.5, vol: 1.3 });
    setTimeout(() => fx('plip', { pitch: 1.2, vol: 1.1 }), 90);
    buzz(20);
    hintApply();
  }
  /* wrappers */
  wsOnDraw((g, fresh) => {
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
        const G0 = sn.geo,
          d1 = Math.hypot(G0.x1 - to.x1, G0.y1 - to.y1) + Math.hypot(G0.x2 - to.x2, G0.y2 - to.y2),
          d2 = Math.hypot(G0.x2 - to.x1, G0.y2 - to.y1) + Math.hypot(G0.x1 - to.x2, G0.y1 - to.y2);
        from = d1 <= d2 ? G0 : { x1: G0.x2, y1: G0.y2, x2: G0.x1, y2: G0.y1 };
        if (Math.min(d1, d2) < 0.02) from = null;
        ui.g.wsbSnap = null;
      }
      F[p.w] = { t0: t, f, mine, from, to };
      if (!prev) findOnce(g, p, f, mine);
      /* the hinted word was found: the ring goes */
      const st = ui.g.wsbHint;
      if (st && +st.cx === p.c + 0.5 && +st.cy === p.r + 0.5) hintOff();
    });
    for (const w in F) {
      const a = F[w],
        el = t - a.t0;
      if (el >= 400) {
        delete F[w];
        continue;
      }
      findAnim(g, w, a, el);
    }
    moods();
    hintApply();
  });
  const act0 = G.ws.act;
  const shown = h => !!h && h.getAttribute('visibility') === 'visible';
  G.ws.act = function (a, t, g) {
    if (a !== 'ws-hint') return act0.apply(this, arguments);
    /* my ring may still be pulsing from the last hint: hide it for the call so a ring shown by the handler is seen as new */
    const h0 = q('#ws-hint'),
      st0 = ui.g.wsbHint,
      was = !!st0 && shown(h0);
    if (was) h0.setAttribute('visibility', 'hidden');
    const r = act0.apply(this, arguments),
      h = q('#ws-hint');
    if (shown(h)) hintNew(h);
    else {
      if (was && h && ui.g.wsbHint === st0) h.setAttribute('visibility', 'visible');
      if (r && r.then)
        r.then(
          () => {
            const h2 = q('#ws-hint');
            if (
              shown(h2) &&
              (!ui.g.wsbHint ||
                ui.g.wsbHint !== st0 ||
                (h2.getAnimations && h2.getAnimations().some(x => !x.isFoundWord)))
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
  const cd = document.getElementById('ws-cd');
  if (cd) {
    const left = +cd.dataset.at - now();
    if (left <= 0) {
      if (!drag) render();
    } else {
      const k = String(Math.ceil(left / 1000));
      if (cd.textContent !== k) {
        cd.textContent = k;
        cd.classList.remove('tick');
        void cd.offsetWidth;
        cd.classList.add('tick');
      }
    }
  }
}, 150);
setInterval(() => {
  if (route.screen !== 'home') return;
  document.querySelectorAll('#view .gcard[data-id]').forEach(el => {
    const g = games.find(x => x.id === el.dataset.id);
    if (!g || g.type !== 'ws' || g.status !== 'active' || !wsTimed(g)) return;
    const sb = el.querySelector('.sb'),
      txt = G.ws.sub(g);
    if (sb && sb.textContent !== txt) sb.textContent = txt;
    el.classList.toggle('wsrun', !!g.endsAt && !wsOver(g));
    el.classList.toggle('wsready', !g.endsAt && !!(g.ready || {})[other(me)] && !(g.ready || {})[me]);
  });
}, 1000);
/* clocks tick once a second (no transitions on the ring) */
setInterval(() => {
  const el = document.getElementById('ws-timer');
  if (el && !(window.WordSearchDraw && WordSearchDraw.clock)) el.textContent = fmt(now() - +el.dataset.start);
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
  const g = cur();
  if (g && g.type === 'ws' && g.status === 'active' && wsOver(g) && me && ui.g.ending !== g.id) {
    ui.g.ending = g.id;
    if (!drag) render();
    wsFinish(g);
  }
}, 1000);
