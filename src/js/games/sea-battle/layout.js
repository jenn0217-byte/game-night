/* Sea Battle: how the screen fits, and what moves on it */
/* Sea Battle */
function seaBattleSound(k) {
  const m = {
    turn: ['tick', { pitch: 1.1 }],
    drop: ['clack', { vol: 0.7 }],
    no: ['tok', {}],
    tap1: ['tick', { pitch: 0.9, vol: 0.7 }],
    shuffle: ['whoosh', { vol: 0.8 }],
    sea: ['swish', { vol: 0.75 }],
    gear: ['thwip', { vol: 0.7 }],
    tog: ['tick', {}],
    done: ['tick', { pitch: 0.8 }],
    skip: ['swish', { vol: 0.6, pitch: 1.2 }],
  }[k];
  if (m) playEffect(m[0], m[1]);
}
function seaBattleNudge(el, px) {
  if (!el || !el.animate || LESS_MOTION) return;
  const a = px || 3;
  attempt(() =>
    el.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: `translate(${-a}px,0)` },
        { transform: `translate(${a * 0.6}px,0)` },
        { transform: `translate(${-a * 0.3}px,0)` },
        { transform: 'translate(0,0)' },
      ],
      { duration: 300, easing: 'ease-out' },
    ),
  );
}
let seaBattleHint; // see games/sea-battle/game.js
function sayAtSea(msg) {
  ui.g.sbSay = { msg, until: performance.now() + 1300 };
}
function showSeaMessage() {
  const s = ui.g.sbSay,
    element = document.querySelector('#sea-main .sb-title');
  if (!s || !element) return;
  if (s.until <= performance.now()) {
    ui.g.sbSay = null;
    return;
  }
  element.textContent = s.msg;
  element.classList.add('warn');
  seaBattleNudge(element, 4);
  clearTimeout(window.seaBattleSayTimer);
  window.seaBattleSayTimer = setTimeout(
    () => {
      ui.g.sbSay = null;
      const element = document.querySelector('#sea-main .sb-title');
      if (element && element.classList.contains('warn')) {
        element.classList.remove('warn');
        element.textContent = seaBattleHint();
      }
    },
    Math.max(50, s.until - performance.now()),
  );
}
function resultCardSpace(game) {
  return game && game.status === 'done' ? 120 : 350;
}
/* the result card is up, or still coming: then the grid shows no result of its own */
function seaBattleCardPending(game) {
  try {
    if (document.querySelector('body>.chres')) return true;
    if ((game.updatedAt || 0) < 1793386000000) return false;
    if (!(game.winner === 'p1' || game.winner === 'p2')) return false;
    if (ui.g.sbEndShow) return false;
    if (ui.g.sbEnd0 === game.id) return false;
    if (ui.g.sbEnd1 !== game.id) {
      ui.g.sbEnd1 = game.id;
      if (
        (Saved.get('gn-chres-' + game.id) || Saved.get('gn-chres-' + me + game.id)) &&
        !SEA_BATTLE_EFFECTS.run &&
        !ui.g.rp
      ) {
        ui.g.sbEnd0 = game.id;
        return false;
      }
    }
    return true;
  } catch (_) {
    return false;
  }
}
function seaBattleEndBox(game) {
  if (seaBattleCardPending(game)) return '';
  return game.winner === me ? 'You won!' : esc(nameOf(game.winner)) + ' won!';
}
function seaBattleEndPill(game) {
  if (seaBattleCardPending(game)) return '';
  return `<button class="sb-pill go sb-again" data-act="battle-again">Play again</button>`;
}
/* lay the screen out to its height: the face and the pill row grow with spare height, the grid stays centred */
function fitSeaAgain(...args) {
  return throughSteps(fitSeaAgain, fitSea, args);
}
function fitSea(sea, element, sv) {
  if (!sea || !element || !sv) return;
  const small = matchMedia('(max-height:600px)').matches,
    f0 = small ? 46 : 64,
    p0 = small ? 50 : 68,
    l0 = small ? 44 : 52;
  const vb = sv.viewBox.baseVal;
  if (!vb || !vb.width) return;
  const k = vb.height / vb.width,
    style = sea.style,
    fc = parseFloat(style.getPropertyValue('--sbf')) || f0,
    pendingChange = parseFloat(style.getPropertyValue('--sbph')) || p0;
  /* worked out once per viewport and sea size (both seas get the same rows, so a sea switch changes no layout) */
  const key = innerWidth + 'x' + innerHeight + 'x' + seaBattleSize + (small ? 's' : '');
  let seaBattleFit = window.seaBattleFit;
  if (!seaBattleFit || seaBattleFit.key !== key) {
    const rect = element.getBoundingClientRect(),
      base = rect.height + (fc - f0) + (pendingChange - p0),
      spare = base - rect.width * k;
    seaBattleFit = window.seaBattleFit = {
      key,
      ef: spare > 0 ? Math.min(small ? 8 : 32, Math.round(spare * 0.24)) : 0,
      ep: spare > 0 ? Math.min(small ? 6 : 24, Math.round(spare * 0.15)) : 0,
    };
  }
  const ef = seaBattleFit.ef,
    ep = seaBattleFit.ep;
  if (ef !== fc - f0 || ep !== pendingChange - p0 || !style.getPropertyValue('--sbf')) {
    style.setProperty('--sbf', f0 + ef + 'px');
    style.setProperty('--sbph', p0 + ep + 'px');
    style.setProperty('--sbpl', l0 + Math.round(ep * 0.5) + 'px');
    const rect = element.getBoundingClientRect(),
      zw = Math.max(120, Math.min(rect.width, rect.height / k));
    sv.style.width = zw + 'px';
    sv.style.height = zw * k + 'px';
  }
  const box = sea.querySelector('.sb-top');
  if (box) {
    const v = Math.round(box.getBoundingClientRect().bottom + 4) + 'px';
    if (window.seaBattleToast !== v) {
      window.seaBattleToast = v;
      document.documentElement.style.setProperty('--sbtoast', v);
    }
  }
}
/* the fleet strip follows a sinking at once */
function seaBattleTrackNow(r) {
  const element = document.querySelector('#sea-main .sb-track');
  if (!element) return;
  const g = cur();
  if (!g || !g.fleet) return;
  const by = r.o.by,
    opp = other(me),
    en = by === me;
  const F = en ? g.fleet[opp] || [] : g.fleet[me] || [],
    sh = { ...((g.shots && g.shots[by]) || {}) };
  r.q.slice(r.k + 1).forEach(x => {
    delete sh[x.i];
  });
  const sk = sunkShips(F, sh),
    left = sk.filter(v => !v).length;
  const box = document.createElement('div');
  box.innerHTML = seaBattleTrack(
    F,
    sk,
    en,
    en ? `${nameHtml(opp)}’s fleet · ${left} afloat` : `Your fleet · ${left} afloat`,
  );
  const child = box.firstElementChild;
  if (child) element.replaceWith(child);
}
function seaBattleMarkWin(game, q, options) {
  if (!q || !q.length || !game || !game.fleet) return;
  const last = q[q.length - 1];
  if (!last.ship) return;
  if (options.by === me) {
    const F = game.fleet[other(me)] || [],
      sh = { ...((game.shots && game.shots[me]) || {}) };
    q.forEach(x => {
      sh[x.i] = x.hit ? 1 : 0;
    });
    if (F.length && sunkShips(F, sh).every(Boolean)) last.win = true;
  } else {
    const F = game.fleet[me] || [],
      sh = { ...((game.shots && game.shots[options.by]) || {}) };
    if (game.status === 'done' && F.length && sunkShips(F, sh).every(Boolean)) last.win = true;
  }
}
/* placement: ships glide / turn into their new spots */
function seaBattleFlipRun(Q) {
  const fleet = ui.g.fleet;
  if (!Q || !Q.old || !fleet) return;
  const bb = c => {
    const h = isShipLevel(c),
      r = Math.floor(c[0] / seaBattleSize),
      cc = c[0] % seaBattleSize;
    return { h, cx: cc * 10 + (h ? c.length * 5 : 5), cy: r * 10 + (h ? 5 : c.length * 5) };
  };
  fleet.forEach((s, k) => {
    const o = Q.old[k],
      element = document.getElementById('sbship-' + k);
    if (!o || !element) return;
    if (Q.nope === k) {
      seaBattleNudge(element, 1.6);
      return;
    }
    if (LESS_MOTION) return;
    const A = bb(o),
      box = bb(s);
    let dx = A.cx - box.cx,
      dy = A.cy - box.cy;
    const dr = Q.drop && Q.drop.k === k;
    if (dr) {
      dx += Q.drop.dx;
      dy += Q.drop.dy;
    }
    const rot = A.h !== box.h ? (A.h ? 90 : -90) : 0;
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && !rot) return;
    attempt(() => {
      element.style.transformOrigin = `${box.cx}px ${box.cy}px`;
      element.animate(
        [
          { transform: `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) rotate(${rot}deg)` },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ],
        {
          duration: dr ? 170 : rot ? 210 : 260,
          easing: dr ? 'cubic-bezier(.2,.9,.3,1.2)' : 'cubic-bezier(.25,.85,.3,1.08)',
        },
      );
    });
  });
}
(() => {
  const battle = G.battle;
  if (!battle) return;
  battle.morph = true;
  battle.resume = true;
  battle.ownSent = true;
  battle.fastRes = true;
  battle.resBeat = 60;
  battle.holdDing = game => {
    try {
      return (
        route.screen === 'game' &&
        route.id === game.id &&
        (!!ui.g.rp || !!(SEA_BATTLE_EFFECTS.run && SEA_BATTLE_EFFECTS.run.gid === game.id))
      );
    } catch (_) {
      return false;
    }
  };
  battle.resQuiet = game => {
    try {
      return game.winner === me && ui.g.sbWinFx === game.id;
    } catch (_) {
      return false;
    }
  };
  /* shot start: mark the winning shot; a replay that hands me the turn dings when it ends (not when the move arrives) */
  around(startSeaEffects, (next, game, q, options) => {
    options = options || {};
    attempt(() => seaBattleMarkWin(game, q, options));
    if (options.by && options.by !== me) {
      const onDone = options.onDone;
      options.onDone = function () {
        const r = onDone ? onDone.apply(this, arguments) : undefined;
        attempt(() => {
          const currentGame = cur();
          if (currentGame && currentGame.id === game.id && currentGame.status === 'active' && currentGame.turn === me)
            setTimeout(() => {
              playSound('ding');
            }, 60);
        });
        return r;
      };
    }
    return next(game, q, options);
  });
  /* impact: fleet strip now; the winning bomb gets the reward in its own frame */
  around(seaBattleEffectsLand, (next, r, shot, grid) => {
    const it = (r && r.q && r.q[r.k]) || {},
      win = !!it.win;
    if (win && !LESS_MOTION) r.last = performance.now() + 110;
    if (win)
      attempt(() => {
        const b = shot.P && shot.P.bx;
        if (b && b.g)
          b.g.setAttribute('transform', (b.g.getAttribute('transform') || '').replace(/scale\([^)]*\)/, 'scale(1.45)'));
      });
    const x = next(r, shot, grid);
    if (shot && shot.ship) attempt(() => seaBattleTrackNow(r));
    if (win) {
      attempt(() => {
        const g = cur();
        ui.g.sbWinFx = g && g.id;
      });
      if (r.o.by === me) {
        attempt(() => {
          const element = grid && grid.fx;
          if (element && !LESS_MOTION) {
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            c.setAttribute('cx', shot.tx);
            c.setAttribute('cy', shot.ty);
            c.setAttribute('r', '26');
            c.setAttribute('fill', 'url(#sbFlash)');
            c.setAttribute('opacity', '0');
            c.style.transformBox = 'fill-box';
            c.style.transformOrigin = 'center';
            element.appendChild(c);
            attempt(() =>
              c.animate(
                [
                  { opacity: 0, transform: 'scale(.35)' },
                  { opacity: 0.95, transform: 'scale(.85)', offset: 0.3 },
                  { opacity: 0, transform: 'scale(1.2)' },
                ],
                { duration: 380, easing: 'ease-out' },
              ),
            );
            setTimeout(() => c.remove(), 400);
          }
        });
        setTimeout(() => {
          playSound('win');
          throwConfetti();
          const elements = document.querySelectorAll('body>canvas.gnconf');
          const element = elements[elements.length - 1];
          if (element) element.style.zIndex = '9980';
        }, 150);
      }
    }
    return x;
  });
  /* the view: remember what was on screen so a change of sea can slide */
  const view = battle.view;
  battle.view = function (game) {
    const sea = document.getElementById('sea-main'),
      wasFog = sea ? sea.classList.contains('fog') : null,
      same = sea && ui.g.sbVid === game.id && ui.g.sbVst !== 'setup';
    const h = view.apply(this, arguments);
    attempt(() => {
      if (same && game.status !== 'setup' && !LESS_MOTION) {
        const willFog = h.indexOf('class="sb-sea gp16 fog"') >= 0;
        if (willFog !== wasFog) ui.g.sbSlide = { dir: willFog ? 1 : -1, fog: wasFog };
      }
    });
    ui.g.sbVid = game.id;
    ui.g.sbVst = game.status;
    return h;
  };
  const after = battle.after;
  battle.after = function (game) {
    const r = after.apply(this, arguments);
    const sea = document.getElementById('sea-main');
    if (!sea) return r;
    try {
      const element = sea.querySelector('.sb-gridwrap'),
        box = element && element.querySelector('svg.sb-svg');
      fitSeaAgain(sea, element, box);
      /* slide between the seas */
      const sl = ui.g.sbSlide;
      ui.g.sbSlide = null;
      if (sl && element && box && box.animate) {
        /* the new sea swims in from the side of the button */
        const D = 250,
          E = 'cubic-bezier(.22,.8,.3,1)',
          W = Math.max(200, element.clientWidth);
        const sbDX = performance.now() - (ui.g.sbUserTab || 0) < 600 ? -sl.dir * W * 0.3 : 0;
        box.animate(
          [
            { transform: `translateX(${sbDX.toFixed(0)}px)`, opacity: 0.55 },
            { transform: 'translateX(0)', opacity: 1 },
          ],
          { duration: D, easing: E },
        );
        const fog = sea.querySelector('.sb-fog');
        if (fog) fog.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: D, easing: 'ease-out' });
        else if (sl.fog) {
          const element = document.createElement('div');
          element.className = 'sb-fog';
          element.setAttribute('aria-hidden', 'true');
          sea.insertBefore(element, sea.firstChild);
          const a2 = element.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: D,
            easing: 'ease-in',
            fill: 'forwards',
          });
          a2.onfinish = () => element.remove();
          setTimeout(() => {
            if (element.isConnected) element.remove();
          }, D + 250);
        }
        const fc = sea.querySelector('.sb-big');
        if (fc)
          fc.animate(
            [
              { transform: 'scale(.8)', opacity: 0.25 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1.25)' },
          );
        const hd = sea.querySelector('.sb-top .sb-handle');
        if (hd)
          hd.animate(
            [
              { opacity: 0, transform: `translateX(${-sl.dir * 14}px)` },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 240, easing: 'ease-out' },
          );
      }
      /* pills ease in when what they say changes */
      const pr = sea.querySelector('.sb-pills');
      if (pr) {
        const key = [...pr.children]
          .map(child => (child.dataset.act || child.className) + ':' + child.textContent)
          .join('|');
        if (ui.g.sbPK != null && key !== ui.g.sbPK && key && !LESS_MOTION && !pr.querySelector('.sb-pill.fire.in'))
          [...pr.children].forEach(child => {
            if (child.classList.contains('fire')) return;
            attempt(() =>
              child.animate(
                [
                  { opacity: 0, transform: 'translateY(8px) scale(.94)' },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' },
              ),
            );
          });
        ui.g.sbPK = key;
      }
      /* placement */
      if (game.status === 'setup') {
        const Q = ui.g.sbFlipQ;
        ui.g.sbFlipQ = null;
        if (Q) seaBattleFlipRun(Q);
        showSeaMessage();
      }
      /* the game goes live */
      const st = ui.g.sbSt;
      ui.g.sbSt = game.id + ':' + game.status;
      if (st === game.id + ':setup' && game.status === 'active') {
        if (game.turn === me) {
          playSound('ding');
          const element = sea.querySelector('.sb-pill.pick');
          if (element && element.animate && !LESS_MOTION)
            element.animate(
              [
                { transform: 'scale(.6)', opacity: 0 },
                { transform: 'scale(1.08)', opacity: 1, offset: 0.6 },
                { transform: 'scale(1)', opacity: 1 },
              ],
              { duration: 420, easing: 'ease-out' },
            );
        } else {
          playEffect('pop', { vol: 0.7 });
        }
      }
      /* the end: the card first, then the box + Rematch */
      if (game.status === 'done' && !ui.g.sbEndW && seaBattleCardPending(game)) {
        const id = game.id,
          startTime = performance.now();
        let seen = 0;
        ui.g.sbEndW = setInterval(() => {
          const c = cur();
          if (!c || c.id !== id || route.screen !== 'game') {
            clearInterval(ui.g.sbEndW);
            ui.g.sbEndW = 0;
            return;
          }
          const up = !!document.querySelector('body>.chres');
          if (up) seen = 1;
          if (battle.busy() || ui.g.rp) return;
          if ((!up && seen) || ui.g.sbEnd0 === c.id || (!seen && performance.now() - startTime > 9000)) {
            clearInterval(ui.g.sbEndW);
            ui.g.sbEndW = 0;
            ui.g.sbEndShow = 1;
            if (!drag) render();
          }
        }, 200);
      }
      /* reload or re-entry: the aimed square comes back */
      if (!ui.g.sbAimR && game.status === 'active') {
        ui.g.sbAimR = 1;
        attempt(() => {
          const v = JSON.parse(Visit.get('gn-sb-aim') || 'null');
          if (
            v &&
            v.id === game.id &&
            ui.g.aim == null &&
            game.turn === me &&
            !battle.busy() &&
            !ui.g.rp &&
            !((game.shots[me] || {})[v.i] != null)
          ) {
            const el = sea.querySelector('[data-act=battle-aim][data-i="' + v.i + '"]');
            if (el) {
              ui.g.aim = v.i;
              if (!aimFast(v.i)) setTimeout(render, 0);
            }
          }
        });
      }
    } catch (error) {
      console.error(error);
    }
    return r;
  };

  battle.onShuffle = async function (action, element, game) {
    const busy = battle.busy();
    if (action === 'battle-shuffle') {
      ui.g.sbFlipQ = { old: ui.g.fleet && ui.g.fleet.map(s => s.slice()) };
      seaBattleSound('shuffle');
    } else if (action === 'battle-skip') seaBattleSound('skip');
    else if (action === 'battle-gear') seaBattleSound('gear');
    else if (action === 'battle-pref') seaBattleSound('tog');
    else if (action === 'battle-tab') {
      if (busy) {
        attempt(() => window.seaBattleToken?.());
        return;
      }
      if (
        element &&
        element.dataset.t &&
        !document.querySelector('#sea-main' + (element.dataset.t === 'them' ? '.fog' : ':not(.fog)'))
      )
        seaBattleSound('sea');
    } else if (action === 'battle-ready') ui.g.sbReadyT = performance.now();
    else if (action === 'battle-fire' && busy) {
      attempt(() => window.seaBattleToken?.());
      seaBattleNudge(element && element.closest ? element.closest('.sb-pill') : null, 5);
      return;
    }
    if ((action === 'battle-helpx' || action === 'battle-gearx') && !LESS_MOTION) {
      const element = document.querySelector('#view .sb-helpsh'),
        box = document.querySelector('#view .sb-dim');
      if (element && !element.isLeaving) {
        element.isLeaving = 1;
        if (action === 'battle-gearx') seaBattleSound('done');
        attempt(() => {
          const movedUp = element.movedUp || 0;
          element.animate([{ transform: `translateY(${movedUp}px)` }, { transform: 'translateY(105%)' }], {
            duration: 190,
            easing: 'cubic-bezier(.4,0,1,1)',
            fill: 'forwards',
          });
          if (box) box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, fill: 'forwards' });
        });
        await new Promise(res => setTimeout(res, 185));
      }
    } else if (action === 'battle-gearx') seaBattleSound('done');
    const fire = action === 'battle-fire' && ui.g.aim != null && game && game.turn === me;
    const res = battle.onAim(...[action, element, game]);
    if (action === 'battle-aim' && ui.g.aim != null && game)
      Visit.set('gn-sb-aim', JSON.stringify({ id: game.id, i: ui.g.aim }));
    if (fire) {
      Visit.remove('gn-sb-aim');
      const element = document.querySelector('#view .sb-pill.fire.fired');
      if (element && element.animate && !LESS_MOTION)
        attempt(() => {
          {
            const an = element.animate(
              [
                { opacity: 1, transform: 'scale(1)' },
                { opacity: 0, transform: 'scale(.6)' },
              ],
              { duration: 200, delay: 210, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' },
            );
            an.id = 'sbout';
          }
        });
    }
    return res;
  };
  /* every other tap on the sea that does nothing gets an answer */
  let dn = null;
  document.addEventListener(
    'pointerdown',
    event => {
      const element =
        event.target && event.target.closest && event.target.closest('#sea-main svg.sb-svg:not(.sb-ghost)');
      dn = element
        ? {
            x: event.clientX,
            y: event.clientY,
            sv: element,
            fog: !!element.closest('#sea-main.fog'),
            aim: !!event.target.closest('[data-act=battle-aim]'),
            ship: !!event.target.closest('[data-sbship]'),
          }
        : null;
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointerup',
    event => {
      const d = dn;
      dn = null;
      if (!d || Math.hypot(event.clientX - d.x, event.clientY - d.y) > 10) return;
      const game = cur();
      if (!game || game.type !== 'battle' || route.screen !== 'game' || game.status === 'done') return;
      if (game.status === 'setup') {
        if (!d.ship && !seaBattleDrag && d.sv.classList.contains('sb-place')) {
          playEffect('tok', { vol: 0.6 });
        }
        return;
      }
      const mine = game.status === 'active' && game.turn === me && !battle.busy() && !ui.g.rp;
      if (d.aim) return;
      if (mine && d.fog) return;
      if (battle.busy() && game.turn === me && d.fog && !ui.g.rp) return;
      attempt(() => window.seaBattleToken?.());
      seaBattleNudge(d.sv, 2.5);
      if (mine && !d.fog) {
        const element = document.querySelector('#sea-main .sb-pill.pick');
        if (element && element.animate && !LESS_MOTION)
          element.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], {
            duration: 260,
            easing: 'ease-out',
          });
      }
    },
    { capture: true, passive: true },
  );
  /* help / settings sheets: swipe down to close (from the top strip), like the X */
  let swipe = null;
  document.addEventListener(
    'pointerdown',
    event => {
      const element = event.target && event.target.closest && event.target.closest('#view .sb-helpsh');
      if (!element || event.target.closest('button,[data-act]')) return;
      const rect = element.getBoundingClientRect();
      if (event.clientY - rect.top > 60 || element.scrollTop > 0) return;
      swipe = { sh: element, y: event.clientY, id: event.pointerId, t: performance.now(), dy: 0 };
      element.setPointerCapture(event.pointerId);
    },
    { capture: true },
  );
  document.addEventListener(
    'pointermove',
    event => {
      if (!swipe || event.pointerId !== swipe.id) return;
      swipe.dy = Math.max(0, event.clientY - swipe.y);
      swipe.sh.style.transform = `translateY(${swipe.dy}px)`;
      swipe.sh.movedUp = swipe.dy;
    },
    { passive: true },
  );
  const endSwipe = event => {
    if (!swipe || (event && event.pointerId !== swipe.id)) return;
    const s = swipe;
    swipe = null;
    const v = s.dy / Math.max(1, performance.now() - s.t);
    if (s.dy > 70 || (s.dy > 24 && v > 0.45)) {
      const element = s.sh.querySelector('[data-act=battle-helpx],[data-act=battle-gearx]');
      const g = cur();
      if (element && g) battle.act(element.dataset.act, element, g);
    } else {
      const y = s.dy;
      s.sh.style.transform = '';
      s.sh.movedUp = 0;
      attempt(() =>
        s.sh.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0)' }], {
          duration: 180,
          easing: 'cubic-bezier(.2,.9,.3,1.2)',
        }),
      );
    }
  };
  document.addEventListener('pointerup', endSwipe);
  document.addEventListener('pointercancel', endSwipe);
  /*
   * Rematch / Join / Open rematch use the shell's staged open: a sea-blue cover slides in on the tap
   * frame and the new placement screen is built under it a piece per frame
   */
  setTimeout(() => {
    if (window.StagedOpen) {
      battle.stage = {
        n: 2,
        bg: 'linear-gradient(90deg,#1A6EB1 0,#2380CC 11%,#2B89DC 50%,#2380CC 89%,#1A6EB1 100%) #2380CC',
        steps: [
          (game, R) => {
            if (R.aft) {
              R.aft = 0;
              try {
                if (game && game.type === 'battle' && document.getElementById('sea-main')) battle.after(game);
              } catch (error) {
                console.error(error);
              }
            }
          },
        ],
      };
      const afS = battle.after;
      battle.after = function (game) {
        try {
          const R = StagedOpen.run;
          if (R && R.inGo && R.k === 'battle') {
            R.aft = 1;
            return;
          }
        } catch (error) {
          report(error);
        }
        return afS.apply(this, arguments);
      };
      document.addEventListener(
        'click',
        event => {
          const target = event.target && event.target.closest && event.target.closest('[data-act]');
          if (!target || target.disabled) return;
          const act = target.dataset.act;
          const g = cur();
          if (!g || g.type !== 'battle' || route.screen !== 'game') return;
          if (
            (act === 'rematch' && target.closest('body>.chres')) ||
            (act === 'battle-again' && target.closest('#view')) ||
            (act === 'open' && target.closest('#view') && target.dataset.id && target.dataset.id !== g.id)
          )
            StagedOpen.begin('battle', true);
        },
        true,
      );
    }
  }, 0);
})();
