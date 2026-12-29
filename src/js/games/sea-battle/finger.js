/* Sea Battle: look, fit and speed */
(() => {
  const T = G.battle;
  if (!T) return;
  const sbSprM = {};
  around(sbSprite, (next, L, o) => {
    o = o || {};
    const k = L + '|' + (o.sunk ? 1 : 0) + (o.sil ? 1 : 0);
    return sbSprM[k] || (sbSprM[k] = next(L, o));
  });
  /* tall screens: the fleet strip is on unless switched off in Settings */
  window.sbTall = () => {
    return innerHeight >= innerWidth * 2;
  };
  /* the fit: bigger rows on tall screens, a 24 px gap above the pills (measured once per viewport) */
  around(sbFit2, (next, sea, w, sv) => {
    const r = next(sea, w, sv);
    try {
      const M = window.seaBattleFit;
      if (!M || !sea || !w || !sv) return r;
      const vb = sv.viewBox.baseVal,
        k = vb.height / vb.width,
        cs = sea.style;
      if (sbTall() && !M.t2) {
        M.t2 = 1;
        const r2 = w.getBoundingClientRect(),
          spare = r2.height - r2.width * k;
        if (spare > 40) {
          const f = parseFloat(cs.getPropertyValue('--sbf')) || 64,
            p = parseFloat(cs.getPropertyValue('--sbph')) || 68,
            l = parseFloat(cs.getPropertyValue('--sbpl')) || 52;
          const af = Math.min(Math.max(0, 120 - f), Math.round(spare * 0.3)),
            ap = Math.min(Math.max(0, 100 - p), Math.round(spare * 0.3));
          M.ef += af;
          M.ep += ap;
          M.pl = Math.min(68, l + Math.round(ap * 0.35));
          cs.setProperty('--sbf', f + af + 'px');
          cs.setProperty('--sbph', p + ap + 'px');
          cs.setProperty('--sbpl', M.pl + 'px');
          const r3 = w.getBoundingClientRect(),
            zw = Math.max(120, Math.min(r3.width, r3.height / k));
          sv.style.width = zw + 'px';
          sv.style.height = zw * k + 'px';
        }
      }
      if (M.pl && cs.getPropertyValue('--sbpl') !== M.pl + 'px') cs.setProperty('--sbpl', M.pl + 'px');
      if (M.gapD == null) {
        sv.style.marginBottom = '';
        const pr = sea.querySelector('.sb-pills');
        /* held sideways the buttons stand beside the sea, not under it */
        M.gapD =
          pr && !heldSideways()
            ? Math.max(0, Math.ceil(24 - (pr.getBoundingClientRect().top - sv.getBoundingClientRect().bottom)))
            : 0;
      }
      if (M.gapD > 0) {
        const zh = parseFloat(sv.style.height);
        if (zh && sv.__gh !== sv.style.height) {
          const h2 = zh - M.gapD;
          sv.style.height = h2 + 'px';
          sv.style.width = h2 / k + 'px';
          sv.__gh = sv.style.height;
        }
        sv.style.marginBottom = M.gapD + 'px';
      }
    } catch (e) {
      report(e);
    }
    return r;
  });
  /* staged open from Home too */
  setTimeout(() => {
    if (T.stage) T.stage.home = true;
  }, 0);
})();
/* Sea Battle */
(() => {
  const T = G.battle;
  if (!T) return;
  /* where the finger is on the sea in its final place (the sea may still be sliding in) */
  window.sbFinalPt = (sv, x, y) => {
    const w = sv.parentNode.getBoundingClientRect(),
      vb = sv.viewBox.baseVal,
      zw = parseFloat(sv.style.width) || sv.clientWidth,
      zh = parseFloat(sv.style.height) || sv.clientHeight;
    const mb = parseFloat(sv.style.marginBottom) || 0;
    let l = w.left + (w.width - zw) / 2,
      t = w.top + (w.height - zh - mb) / 2;
    if (!(sv.getAnimations && sv.getAnimations().length)) {
      const q = sv.getBoundingClientRect();
      l = q.left;
      t = q.top;
    }
    return {
      x: vb.x + ((x - l) / zw) * vb.width,
      y: vb.y + ((y - t) / zh) * vb.height,
      inside: x >= l && x <= l + zw && y >= t && y <= t + zh,
    };
  };
  window.sbDownSv = e => {
    try {
      const sea = document.querySelector('#sea-main.fog'),
        sv = sea && sea.querySelector('svg.sb-svg:not(.sb-ghost)');
      if (!sv) return null;
      if (e.target && sv.contains(e.target)) return sv;
      const p = sbFinalPt(sv, e.clientX, e.clientY);
      return p.inside && sea.contains(e.target) ? sv : null;
    } catch (_) {
      return null;
    }
  };
  window.sbAimUnder = (sv, x, y) => {
    try {
      const p = sbFinalPt(sv, x, y),
        c = Math.floor(p.x / 10),
        r = Math.floor(p.y / 10);
      if (c < 0 || r < 0 || c >= SB_N || r >= SB_N) return null;
      return sv.querySelector('[data-act=battle-aim][data-i="' + (r * SB_N + c) + '"]');
    } catch (_) {
      return null;
    }
  };

  /* Fire needs a tap of its own: a click on Fire from a touch that started on the sea is dropped */
  let dn0 = { sea: false, t: 0 };
  window.addEventListener(
    'pointerdown',
    e => {
      dn0 = {
        sea: !!(e.target && e.target.closest && e.target.closest('#sea-main svg.sb-svg,#sea-main .sb-gridwrap')),
        t: performance.now(),
      };
    },
    { capture: true, passive: true },
  );
  window.addEventListener(
    'click',
    e => {
      const b = e.target && e.target.closest && e.target.closest('#sea-main [data-act=battle-fire]');
      if (!b) return;
      if (dn0.sea && performance.now() - dn0.t < 1200) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );

  /*
   * only a sea switch the player asked for slides; the switch at the start of a turn fades in place
   * (squares never move under a finger)
   */

  T.act = async function (a) {
    if (a === 'battle-tab') {
      ui.g.sbUserTab = performance.now();
    }
    return T.onShuffle(...arguments);
  };
  /* aim turns the pick pill into Fire in place */
  around(sbAimFast, (next, i) => {
    try {
      const pills = document.querySelector('#sea-main .sb-pills'),
        p = pills && pills.querySelector('.sb-pill.pick');
      if (p && !pills.querySelector('.sb-pill.fire')) {
        const lab = sbPref('coords') ? `Fire at ${sbCoord(i)}!` : 'Fire!';
        (p.getAnimations ? p.getAnimations() : []).forEach(a => a.cancel());
        p.className = 'sb-pill fire';
        p.dataset.act = 'battle-fire';
        p.removeAttribute('aria-disabled');
        p.removeAttribute('data-t');
        p.textContent = lab;
        if (!GN_RM && p.animate)
          try {
            p.animate(
              [
                { backgroundColor: '#CC93AA', color: '#3A2030', transform: 'scale(.94)' },
                { backgroundColor: '#C10D2F', color: '#fff', transform: 'scale(1.04)', offset: 0.6 },
                { backgroundColor: '#C10D2F', color: '#fff', transform: 'scale(1)' },
              ],
              { duration: 230, easing: 'cubic-bezier(.2,.8,.3,1)' },
            );
          } catch (e) {
            report(e);
          }
      }
    } catch (e) {
      report(e);
    }
    return next(i);
  });

  /* one-time wiggle instead of the text tip */
  sbHint = function () {
    return 'Arrange your ships.';
  };

  /* at the impact */
  around(sbFxLand, (next, r, s, L) => {
    if (s && s.ship && !GN_RM) {
      const it = (r && r.q && r.q[r.k]) || {};
      if (!it.win) r.last = performance.now() + 70;
    }
    const pre = new Set(L && L.marks ? L.marks.querySelectorAll('.sb-miss.auto') : []);
    const x = next(r, s, L);
    try {
      const sea = document.getElementById('sea-main'),
        fog = !!(sea && sea.classList.contains('fog'));
      if (s && s.ship && s.shipEl && fog && s.shipEl.animate && !GN_RM)
        s.shipEl.animate([{ opacity: 1 }, { opacity: 0.42 }], {
          duration: 260,
          delay: 120,
          easing: 'ease-out',
          fill: 'backwards',
        });
      if (s && s.ship && L && L.marks) {
        const ds = [...L.marks.querySelectorAll('.sb-miss.auto')].filter(e => !pre.has(e) && !e.__in);
        ds.forEach((e, k) => {
          e.__in = 1;
          if (e.animate)
            try {
              e.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: GN_RM ? 160 : 220,
                delay: GN_RM ? 0 : 260 + k * 28,
                easing: 'ease-out',
                fill: 'backwards',
              });
            } catch (e) {
              report(e);
            }
        });
      }
      if (GN_RM) {
        if (r && r.puffs) {
          r.puffs.forEach(p => {
            try {
              p.el.remove();
            } catch (e) {
              report(e);
            }
          });
          r.puffs.length = 0;
        }
        const m = s && s.markEl;
        if (m && m.animate)
          try {
            m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
          } catch (e) {
            report(e);
          }
      }
    } catch (e) {
      report(e);
    }
    return x;
  });
  /* Reduce Motion: no jet / bomb / debris / drops */
  around(sbFxBegin, (next, r) => {
    const x = next(r);
    try {
      if (GN_RM && r && r.shot && !r.shot.rm) {
        const s = r.shot,
          tail = s.endAt - s.impactAt;
        s.rm = 1;
        s.tA = 0;
        s.dropAt = 0;
        s.impactAt = 140;
        s.endAt = 140 + tail;
        sbRmHide(s);
      }
    } catch (e) {
      report(e);
    }
    return x;
  });
  around(sbFxFrame, (next, r) => {
    const x = next(r);
    try {
      if (GN_RM && r && r.shot) sbRmHide(r.shot);
    } catch (e) {
      report(e);
    }
    return x;
  });
  window.sbRmHide = s => {
    const P = s && s.P;
    if (!P) return;
    if (P.jet) P.jet.setAttribute('visibility', 'hidden');
    if (P.bomb) P.bomb.setAttribute('visibility', 'hidden');
    if (P.sh) P.sh.setAttribute('opacity', '0');
    const hideAll = B => {
      if (!B) return;
      (B.dbs || []).forEach(d => d.el.setAttribute('opacity', '0'));
      if (B.ring) B.ring.setAttribute('opacity', '0');
      (B.fbs || []).forEach(el => el.setAttribute('transform', 'scale(1)'));
    };
    hideAll(P.bx);
    (P.ch || []).forEach(hideAll);
    if (P.sp) {
      (P.sp.drops || []).forEach(d => d.el.setAttribute('opacity', '0'));
      (P.sp.rings || []).forEach(el => el.setAttribute('opacity', '0'));
      if (P.sp.col) P.sp.col.setAttribute('transform', 'scale(1)');
    }
  };

  /* the after: D1 pill reset, D20 wiggle */
  const af1 = T.after;
  T.after = function (g) {
    const r = af1.apply(this, arguments);
    try {
      const sea = document.getElementById('sea-main');
      if (!sea) return r;
      sea.querySelectorAll('.sb-pills>*').forEach(b => {
        if (b.classList.contains('fired')) return;
        (b.getAnimations ? b.getAnimations() : []).forEach(a => {
          if (a.id === 'sbout') a.cancel();
        });
      });
      /*
       * while the sea is still sliding in, "Choose your target." waits for it to land (aims during
       * the slide go to the square under the finger in the sea's final place)
       */
      {
        const sv = sea.querySelector('svg.sb-svg'),
          p = sea.querySelector('.sb-pills .sb-pill.pick');
        if (sv && p && sv.getAnimations && sv.getAnimations().some(a => a.playState === 'running')) {
          p.classList.remove('pick');
          p.classList.add('sbpickw');
          setTimeout(() => {
            if (p.isConnected && p.classList.contains('sbpickw')) {
              p.classList.remove('sbpickw');
              p.classList.add('pick');
              if (!GN_RM && p.animate)
                p.animate(
                  [
                    { opacity: 0, transform: 'translateY(8px) scale(.94)' },
                    { opacity: 1, transform: 'none' },
                  ],
                  { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' },
                );
            }
          }, 250);
        }
      }
      if (g.status === 'setup' && !sbLS('gn-sb-hint') && ui.g.sbWig !== g.id && !GN_RM) {
        ui.g.sbWig = g.id;
        setTimeout(() => {
          const f = ui.g.fleet;
          if (!f) return;
          let k = f.findIndex(s => s.length === 4);
          if (k < 0) k = 0;
          const host = document.getElementById('sbship-' + k);
          if (!host || !host.animate || sbDrag) return;
          const s = f[k],
            h = sbHoriz(s),
            cx = (s[0] % SB_N) * 10 + (h ? s.length * 5 : 5),
            cy = Math.floor(s[0] / SB_N) * 10 + (h ? 5 : s.length * 5);
          host.style.transformOrigin = cx + 'px ' + cy + 'px';
          host.animate(
            [
              { transform: 'rotate(0deg)' },
              { transform: 'rotate(-9deg)' },
              { transform: 'rotate(7deg)' },
              { transform: 'rotate(-4deg)' },
              { transform: 'rotate(0deg)' },
            ],
            { duration: 760, delay: 0, easing: 'ease-in-out' },
          );
          gnFx('tick', { pitch: 1.1, vol: 0.5 });
        }, 650);
      }
    } catch (e) {
      console.error(e);
    }
    return r;
  };
})();
