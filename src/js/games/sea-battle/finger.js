/* Sea Battle: look, fit and speed */
(() => {
  const battle = G.battle;
  if (!battle) return;
  const seaBattleSprites = {};
  around(shipSprite, (next, L, options) => {
    options = options || {};
    const k = L + '|' + (options.sunk ? 1 : 0) + (options.sil ? 1 : 0);
    return seaBattleSprites[k] || (seaBattleSprites[k] = next(L, options));
  });
  /* tall screens: the fleet strip is on unless switched off in Settings */
  window.sbTall = () => {
    return innerHeight >= innerWidth * 2;
  };
  /* the fit: bigger rows on tall screens, a 24 px gap above the pills (measured once per viewport) */
  around(fitSeaAgain, (next, sea, element, sv) => {
    const r = next(sea, element, sv);
    try {
      const seaBattleFit = window.seaBattleFit;
      if (!seaBattleFit || !sea || !element || !sv) return r;
      const vb = sv.viewBox.baseVal,
        k = vb.height / vb.width,
        style = sea.style;
      if (sbTall() && !seaBattleFit.t2) {
        seaBattleFit.t2 = 1;
        const rect = element.getBoundingClientRect(),
          spare = rect.height - rect.width * k;
        if (spare > 40) {
          const f = parseFloat(style.getPropertyValue('--sbf')) || 64,
            p = parseFloat(style.getPropertyValue('--sbph')) || 68,
            l = parseFloat(style.getPropertyValue('--sbpl')) || 52;
          const af = Math.min(Math.max(0, 120 - f), Math.round(spare * 0.3)),
            ap = Math.min(Math.max(0, 100 - p), Math.round(spare * 0.3));
          seaBattleFit.ef += af;
          seaBattleFit.ep += ap;
          seaBattleFit.pl = Math.min(68, l + Math.round(ap * 0.35));
          style.setProperty('--sbf', f + af + 'px');
          style.setProperty('--sbph', p + ap + 'px');
          style.setProperty('--sbpl', seaBattleFit.pl + 'px');
          const rect = element.getBoundingClientRect(),
            zw = Math.max(120, Math.min(rect.width, rect.height / k));
          sv.style.width = zw + 'px';
          sv.style.height = zw * k + 'px';
        }
      }
      if (seaBattleFit.pl && style.getPropertyValue('--sbpl') !== seaBattleFit.pl + 'px')
        style.setProperty('--sbpl', seaBattleFit.pl + 'px');
      if (seaBattleFit.gapD == null) {
        sv.style.marginBottom = '';
        const element = sea.querySelector('.sb-pills');
        /* held sideways the buttons stand beside the sea, not under it */
        seaBattleFit.gapD =
          element && !heldSideways()
            ? Math.max(0, Math.ceil(24 - (element.getBoundingClientRect().top - sv.getBoundingClientRect().bottom)))
            : 0;
      }
      if (seaBattleFit.gapD > 0) {
        const zh = parseFloat(sv.style.height);
        if (zh && sv.heightSet !== sv.style.height) {
          const h2 = zh - seaBattleFit.gapD;
          sv.style.height = h2 + 'px';
          sv.style.width = h2 / k + 'px';
          sv.heightSet = sv.style.height;
        }
        sv.style.marginBottom = seaBattleFit.gapD + 'px';
      }
    } catch (error) {
      report(error);
    }
    return r;
  });
  /* staged open from Home too */
  setTimeout(() => {
    if (battle.stage) battle.stage.home = true;
  }, 0);
})();
/* Sea Battle */
(() => {
  const battle = G.battle;
  if (!battle) return;
  /* where the finger is on the sea in its final place (the sea may still be sliding in) */
  window.sbFinalPt = (element, clientX, clientY) => {
    const rect = element.parentNode.getBoundingClientRect(),
      vb = element.viewBox.baseVal,
      zw = parseFloat(element.style.width) || element.clientWidth,
      zh = parseFloat(element.style.height) || element.clientHeight;
    const mb = parseFloat(element.style.marginBottom) || 0;
    let l = rect.left + (rect.width - zw) / 2,
      t = rect.top + (rect.height - zh - mb) / 2;
    if (!(element.getAnimations && element.getAnimations().length)) {
      const rect = element.getBoundingClientRect();
      l = rect.left;
      t = rect.top;
    }
    return {
      x: vb.x + ((clientX - l) / zw) * vb.width,
      y: vb.y + ((clientY - t) / zh) * vb.height,
      inside: clientX >= l && clientX <= l + zw && clientY >= t && clientY <= t + zh,
    };
  };
  window.sbDownSv = event => {
    try {
      const sea = document.querySelector('#sea-main.fog'),
        element = sea && sea.querySelector('svg.sb-svg:not(.sb-ghost)');
      if (!element) return null;
      if (event.target && element.contains(event.target)) return element;
      const p = sbFinalPt(element, event.clientX, event.clientY);
      return p.inside && sea.contains(event.target) ? element : null;
    } catch (_) {
      return null;
    }
  };
  window.sbAimUnder = (element, clientX, clientY) => {
    try {
      const p = sbFinalPt(element, clientX, clientY),
        c = Math.floor(p.x / 10),
        r = Math.floor(p.y / 10);
      if (c < 0 || r < 0 || c >= seaBattleSize || r >= seaBattleSize) return null;
      return element.querySelector('[data-act=battle-aim][data-i="' + (r * seaBattleSize + c) + '"]');
    } catch (_) {
      return null;
    }
  };

  /* Fire needs a tap of its own: a click on Fire from a touch that started on the sea is dropped */
  let pointerDown = { sea: false, t: 0 };
  window.addEventListener(
    'pointerdown',
    event => {
      pointerDown = {
        sea: !!(
          event.target &&
          event.target.closest &&
          event.target.closest('#sea-main svg.sb-svg,#sea-main .sb-gridwrap')
        ),
        t: performance.now(),
      };
    },
    { capture: true, passive: true },
  );
  window.addEventListener(
    'click',
    event => {
      const button = event.target && event.target.closest && event.target.closest('#sea-main [data-act=battle-fire]');
      if (!button) return;
      if (pointerDown.sea && performance.now() - pointerDown.t < 1200) {
        event.stopImmediatePropagation();
        event.preventDefault();
      }
    },
    true,
  );

  /*
   * only a sea switch the player asked for slides; the switch at the start of a turn fades in place
   * (squares never move under a finger)
   */

  battle.act = async function (a) {
    if (a === 'battle-tab') {
      ui.g.sbUserTab = performance.now();
    }
    return battle.onShuffle(...arguments);
  };
  /* aim turns the pick pill into Fire in place */
  around(aimFast, (next, i) => {
    attempt(() => {
      const pills = document.querySelector('#sea-main .sb-pills'),
        element = pills && pills.querySelector('.sb-pill.pick');
      if (element && !pills.querySelector('.sb-pill.fire')) {
        const lab = seaBattleSetting('coords') ? `Fire at ${seaSquareName(i)}!` : 'Fire!';
        (element.getAnimations ? element.getAnimations() : []).forEach(a => a.cancel());
        element.className = 'sb-pill fire';
        element.dataset.act = 'battle-fire';
        element.removeAttribute('aria-disabled');
        element.removeAttribute('data-t');
        element.textContent = lab;
        if (!LESS_MOTION && element.animate)
          attempt(() =>
            element.animate(
              [
                { backgroundColor: '#CC93AA', color: '#3A2030', transform: 'scale(.94)' },
                { backgroundColor: '#C10D2F', color: '#fff', transform: 'scale(1.04)', offset: 0.6 },
                { backgroundColor: '#C10D2F', color: '#fff', transform: 'scale(1)' },
              ],
              { duration: 230, easing: 'cubic-bezier(.2,.8,.3,1)' },
            ),
          );
      }
    });
    return next(i);
  });

  /* one-time wiggle instead of the text tip */
  seaBattleHint = function () {
    return 'Arrange your ships.';
  };

  /* at the impact */
  around(seaBattleEffectsLand, (next, r, shot, grid) => {
    if (shot && shot.ship && !LESS_MOTION) {
      const it = (r && r.q && r.q[r.k]) || {};
      if (!it.win) r.last = performance.now() + 70;
    }
    const pre = new Set(grid && grid.marks ? grid.marks.querySelectorAll('.sb-miss.auto') : []);
    const x = next(r, shot, grid);
    attempt(() => {
      const sea = document.getElementById('sea-main'),
        fog = !!(sea && sea.classList.contains('fog'));
      if (shot && shot.ship && shot.shipEl && fog && shot.shipEl.animate && !LESS_MOTION)
        shot.shipEl.animate([{ opacity: 1 }, { opacity: 0.42 }], {
          duration: 260,
          delay: 120,
          easing: 'ease-out',
          fill: 'backwards',
        });
      if (shot && shot.ship && grid && grid.marks) {
        const ds = [...grid.marks.querySelectorAll('.sb-miss.auto')].filter(e => !pre.has(e) && !e.cameIn);
        ds.forEach((e, k) => {
          e.cameIn = 1;
          if (e.animate)
            attempt(() =>
              e.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: LESS_MOTION ? 160 : 220,
                delay: LESS_MOTION ? 0 : 260 + k * 28,
                easing: 'ease-out',
                fill: 'backwards',
              }),
            );
        });
      }
      if (LESS_MOTION) {
        if (r && r.puffs) {
          r.puffs.forEach(puff => {
            attempt(() => puff.el.remove());
          });
          r.puffs.length = 0;
        }
        const markEl = shot && shot.markEl;
        if (markEl && markEl.animate)
          attempt(() => markEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }));
      }
    });
    return x;
  });
  /* Reduce Motion: no jet / bomb / debris / drops */
  around(seaBattleEffectsBegin, (next, r) => {
    const x = next(r);
    attempt(() => {
      if (LESS_MOTION && r && r.shot && !r.shot.rm) {
        const shot = r.shot,
          tail = shot.endAt - shot.impactAt;
        shot.rm = 1;
        shot.tA = 0;
        shot.dropAt = 0;
        shot.impactAt = 140;
        shot.endAt = 140 + tail;
        sbRmHide(shot);
      }
    });
    return x;
  });
  around(seaBattleEffectsFrame, (next, r) => {
    const x = next(r);
    attempt(() => {
      if (LESS_MOTION && r && r.shot) sbRmHide(r.shot);
    });
    return x;
  });
  window.sbRmHide = shot => {
    const players = shot && shot.P;
    if (!players) return;
    if (players.jet) players.jet.setAttribute('visibility', 'hidden');
    if (players.bomb) players.bomb.setAttribute('visibility', 'hidden');
    if (players.sh) players.sh.setAttribute('opacity', '0');
    const hideAll = B => {
      if (!B) return;
      (B.dbs || []).forEach(d => d.el.setAttribute('opacity', '0'));
      if (B.ring) B.ring.setAttribute('opacity', '0');
      (B.fbs || []).forEach(el => el.setAttribute('transform', 'scale(1)'));
    };
    hideAll(players.bx);
    (players.ch || []).forEach(hideAll);
    if (players.sp) {
      (players.sp.drops || []).forEach(drop => drop.el.setAttribute('opacity', '0'));
      (players.sp.rings || []).forEach(ring => ring.setAttribute('opacity', '0'));
      if (players.sp.col) players.sp.col.setAttribute('transform', 'scale(1)');
    }
  };

  /* the after: D1 pill reset, D20 wiggle */
  const plainAfter = battle.after;
  battle.after = function (game) {
    const r = plainAfter.apply(this, arguments);
    try {
      const sea = document.getElementById('sea-main');
      if (!sea) return r;
      sea.querySelectorAll('.sb-pills>*').forEach(element => {
        if (element.classList.contains('fired')) return;
        (element.getAnimations ? element.getAnimations() : []).forEach(a => {
          if (a.id === 'sbout') a.cancel();
        });
      });
      /*
       * while the sea is still sliding in, "Choose your target." waits for it to land (aims during
       * the slide go to the square under the finger in the sea's final place)
       */
      {
        const element = sea.querySelector('svg.sb-svg'),
          box = sea.querySelector('.sb-pills .sb-pill.pick');
        if (
          element &&
          box &&
          element.getAnimations &&
          element.getAnimations().some(animation => animation.playState === 'running')
        ) {
          box.classList.remove('pick');
          box.classList.add('sbpickw');
          setTimeout(() => {
            if (box.isConnected && box.classList.contains('sbpickw')) {
              box.classList.remove('sbpickw');
              box.classList.add('pick');
              if (!LESS_MOTION && box.animate)
                box.animate(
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
      if (game.status === 'setup' && !seaBattleStore('gn-sb-hint') && ui.g.sbWig !== game.id && !LESS_MOTION) {
        ui.g.sbWig = game.id;
        setTimeout(() => {
          const fleet = ui.g.fleet;
          if (!fleet) return;
          let k = fleet.findIndex(s => s.length === 4);
          if (k < 0) k = 0;
          const host = document.getElementById('sbship-' + k);
          if (!host || !host.animate || seaBattleDrag) return;
          const s = fleet[k],
            h = isShipLevel(s),
            cx = (s[0] % seaBattleSize) * 10 + (h ? s.length * 5 : 5),
            cy = Math.floor(s[0] / seaBattleSize) * 10 + (h ? 5 : s.length * 5);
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
          playEffect('tick', { pitch: 1.1, vol: 0.5 });
        }, 650);
      }
    } catch (error) {
      console.error(error);
    }
    return r;
  };
})();
