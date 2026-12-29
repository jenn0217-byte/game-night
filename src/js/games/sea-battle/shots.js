/* opponent-shot replay (per phone) */
const seaBattleKey = game => 'gn-sb-' + game.id + '-' + me;
function seaBattleSeenGet(game) {
  try {
    const v = Saved.get(seaBattleKey(game));
    return v ? JSON.parse(v) : null;
  } catch (_) {
    return null;
  }
}
function seaBattleSeenSet(game, arr) {
  attempt(() => Saved.set(seaBattleKey(game), JSON.stringify(arr)));
}
/* shot animation: time-based (elapsed ms, dt clamped to 50), one jet per shot, back to back */
const SEA_BATTLE_EFFECTS = { run: null };
function startSeaEffects(...args) {
  return throughSteps(startSeaEffects, startSeaShot, args);
}
function startSeaShot(game, q, o = {}) {
  /* q: [{i,hit,ship:cells|null}]; o.by: who fired; o.onLand(shot); o.onDone */
  stopSeaEffects(false);
  if (!q.length) {
    if (o.onDone) o.onDone();
    return;
  }
  /* parse the landing art now (detached nodes), so a landing frame only appends */
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const mk = h => {
    tmp.innerHTML = h;
    return tmp.firstElementChild;
  };
  q.forEach(s => {
    s.markEl = mk(s.hit ? (s.ship ? seaBattleDeadMark(s.i) : seaBattleHitMark(s.i, true)) : seaBattleMissMark(s.i));
    s.shipEl = s.ship ? mk('<g class="sb-dead">' + seaBattleShip(s.ship, { sunk: true }) + '</g>') : null;
    s.puffEls = s.hit
      ? [0, 1, 2, 3].map(k => {
          const element = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          element.setAttribute('r', String(2.8 + (k % 2) * 0.9));
          element.setAttribute('fill', k % 2 ? 'url(#sbSmoke2)' : 'url(#sbSmoke)');
          element.setAttribute('opacity', '0');
          return element;
        })
      : null;
  });
  const run = {
    gid: game.id,
    q,
    k: 0,
    t: 0,
    tAbs: 0,
    last: performance.now(),
    dir: 1,
    o,
    puffs: [],
    shot: null,
    done: false,
  };
  SEA_BATTLE_EFFECTS.run = run;
  drag = { sb: 1 };
  const tick = now => {
    const r = SEA_BATTLE_EFFECTS.run;
    if (r !== run || r.done) return;
    const game = cur();
    if (!game || game.id !== r.gid || route.screen !== 'game') {
      stopSeaEffects(true);
      return;
    }
    const dt = Math.min(50, Math.max(0, now - r.last));
    r.last = now;
    r.t += dt;
    r.tAbs += dt;

    try {
      seaBattleEffectsFrame(r);
    } catch (error) {
      console.error(error);
      stopSeaEffects(true);
      return;
    }

    if (!r.done) r.raf = requestAnimationFrame(tick);
  };
  seaBattleEffectsBegin(run);
  run.raf = requestAnimationFrame(tick);
}
function seaBattleEffectsLayer() {
  const element = document.querySelector('#sea-main svg.sb-svg');
  return element
    ? {
        svg: element,
        fx: element.querySelector('.sb-fx'),
        marks: element.querySelector('.sb-marks'),
        ships: element.querySelector('.sb-ships'),
      }
    : null;
}
/* bomb drop, explosion / splash, sounds, faces */
const SEA_EASING = {
  out: u => 1 - (1 - u) * (1 - u),
  out3: u => 1 - Math.pow(1 - u, 3),
  back: u => {
    const c = 1.7;
    return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  },
};
function seaBattleJetSound() {
  if (SoundState.muted || Recordings.play('jet', { vol: 0.9 })) return;
  playEffect('whoosh', { vol: 0.9 });
}
function seaBattleFaceHtml(owner, m) {
  try {
    return CH.mini(owner, m || '');
  } catch (_) {
    return '';
  }
}
function seaBattleReact(owner, m, ms) {
  setTimeout(() => {
    const element = document.querySelector('#sea-main .sb-big[data-p="' + owner + '"] .sb-face');
    if (!element) return;
    element.innerHTML = seaBattleFaceHtml(owner, m);
    clearTimeout(element.hideTimer);
    element.hideTimer = setTimeout(() => {
      const element = document.querySelector('#sea-main .sb-big[data-p="' + owner + '"] .sb-face');
      if (element && !(cur() && cur().status === 'done')) element.innerHTML = seaBattleFaceHtml(owner, '');
    }, ms || 1300);
  }, 70);
}
function seaBattleShake(big) {
  if (LESS_MOTION) return;
  const element = document.querySelector('#sea-main .sb-gridwrap');
  if (!element || !element.animate) return;
  const A = big ? 6 : 3.5;
  attempt(() =>
    element.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: `translate(${-A}px,${(A * 0.4).toFixed(1)}px)` },
        { transform: `translate(${(A * 0.6).toFixed(1)}px,${(-A * 0.3).toFixed(1)}px)` },
        { transform: `translate(${(-A * 0.3).toFixed(1)}px,${(A * 0.15).toFixed(1)}px)` },
        { transform: 'translate(0,0)' },
      ],
      { duration: big ? 380 : 320, easing: 'ease-out' },
    ),
  );
}
const seaBattleCrosshair = aim =>
  `<g transform="translate(${seaBattlePosition(aim).join(' ')})" class="xhair"><g class="xh-in"><circle r="3.7" fill="rgba(255,255,255,.28)" stroke="#D8416E" stroke-width=".62"/><path d="M-2.3 0h4.6M0 -2.3v4.6" stroke="#D8416E" stroke-width=".5" stroke-linecap="round"/></g></g>`;
/* aim without a re-render: the reticle pops onto the square, Fire pops in and pulses */
function aimFast(...args) {
  return throughSteps(aimFast, aimAtSquare, args);
}
function aimAtSquare(i) {
  const sea = document.getElementById('sea-main'),
    svg = sea && sea.querySelector('svg.sb-svg'),
    pills = sea && sea.querySelector('.sb-pills');
  if (!svg || !pills) return false;
  let element = svg.querySelector('.xhair');
  const [x, y] = seaBattlePosition(i);
  if (!element) {
    const box = svg.querySelector('.sb-marks');
    if (!box) return false;
    box.insertAdjacentHTML('afterend', seaBattleCrosshair(i));
    element = svg.querySelector('.xhair');
  } else element.setAttribute('transform', `translate(${x} ${y})`);
  const inn = element.firstElementChild;
  attempt(() => {
    if (element.moving) element.moving.cancel();
    if (!LESS_MOTION && inn.animate)
      element.moving = inn.animate(
        [
          { transform: 'scale(2.1)', opacity: 0 },
          { transform: 'scale(.86)', opacity: 1, offset: 0.62 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 250, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
  });
  if (seaBattleSetting('coords')) {
    const ac = i % seaBattleSize,
      ar = Math.floor(i / seaBattleSize),
      elements = svg.querySelectorAll('.sb-lab text');
    elements.forEach((element, k) => {
      const on = k % 2 === 0 ? Math.floor(k / 2) === ac : Math.floor(k / 2) === ar;
      element.classList.toggle('on', on);
    });
  }
  const lab = seaBattleSetting('coords') ? `Fire at ${seaSquareName(i)}!` : 'Fire!';
  let box = pills.querySelector('.sb-pill.fire');
  if (!box) {
    pills.innerHTML = `<button class="sb-pill fire in" data-act="battle-fire">${lab}</button>`;
  } else {
    box.textContent = lab;
    attempt(() => {
      if (!LESS_MOTION && box.animate)
        box.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 180, easing: 'ease-out' });
    });
  }
  playEffect('pop', { pitch: 1.2, vol: 0.85 });
  return true;
}
function seaBattleBurstSvg(shot) {
  const j = (a, b) => ((shot.i * 37 + a * 53 + b * 17) % 97) / 97;
  let h = '';
  const boom = (cls, k, n, x, y) => {
    let o = `<g class="${cls}" transform="translate(${x} ${y}) scale(${k})" visibility="hidden"><circle class="bf" r="8.5" fill="url(#sbFlash)" opacity="0"/><circle class="br" r="3" fill="none" stroke="#FFF1B8" stroke-width=".7" opacity="0"/><circle class="bb" r="3.6" fill="#FF5A1F"/><circle class="bb" r="2.6" fill="#FFB21A"/><circle class="bb" r="1.5" fill="#FFF6C8"/>`;
    for (let i = 0; i < n; i++)
      o +=
        i % 2
          ? `<circle class="bd" r=".45" fill="#FFC23A"/>`
          : `<rect class="bd" x="-.65" y="-.38" width="1.3" height=".76" rx=".15" fill="#2B2F35"/>`;
    return o + '</g>';
  };
  if (shot.hit) {
    h += boom('sb-bx', 1, 8, shot.tx, shot.ty);
    if (shot.ship)
      shot.ship
        .filter(c => c !== shot.i)
        .forEach(c => {
          const [x, y] = seaBattlePosition(c);
          h += boom('sb-bx2', 0.72, 4, x, y);
        });
  } else {
    h += `<g class="sb-sp" transform="translate(${shot.tx} ${shot.ty})" visibility="hidden"><circle class="sf" r="2.4" fill="#fff" opacity="0"/><circle class="sr" r="2.4" fill="none" stroke="#fff" stroke-width=".5" opacity="0"/><circle class="sr" r="2.4" fill="none" stroke="#fff" stroke-width=".4" opacity="0"/><ellipse class="sc" rx="1.9" ry="1.6" fill="#fff" opacity="0"/>`;
    for (let i = 0; i < 9; i++)
      h += `<circle class="sd" r="${(0.5 + j(i, 1) * 0.45).toFixed(2)}" fill="#fff" opacity="0"/>`;
    h += '</g>';
  }
  return h;
}
function seaBattleBurstParts(game, shot, k) {
  const sub = c => [...game.querySelectorAll(c)];
  const dbs = sub('.bd').map((el, i) => {
    const count = sub('.bd').length,
      a = (i / count) * 6.283 + (((shot.i * 31 + i * 19) % 13) / 13 - 0.5) * 0.7;
    return {
      el,
      a,
      d: 5.5 + (((shot.i * 7 + i * 29) % 11) / 11) * 4.5,
      T: 560 + ((i * 41) % 7) * 25,
      r0: (i * 67) % 360,
      spin: (i % 2 ? 1 : -1) * (240 + ((i * 53) % 5) * 60),
    };
  });
  return {
    g: game,
    fl: game.querySelector('.bf'),
    ring: game.querySelector('.br'),
    fbs: sub('.bb'),
    dbs,
    t0: k || 0,
    on: false,
  };
}
function seaBattleSplashParts(game, shot) {
  const sub = c => [...game.querySelectorAll(c)];
  const drops = sub('.sd').map((el, i) => ({
    el,
    a: (i / 9) * 6.283 + (((shot.i * 13 + i * 7) % 9) / 9 - 0.5) * 0.5,
    d: 4.2 + (((shot.i * 5 + i * 23) % 10) / 10) * 2.6,
    T: 500 + i * 14,
  }));
  return {
    g: game,
    foam: game.querySelector('.sf'),
    rings: sub('.sr'),
    col: game.querySelector('.sc'),
    drops,
    on: false,
  };
}
function seaBattleBoom(burst, elapsed) {
  if (!burst || elapsed < 0) return;
  const g = burst.g;
  if (elapsed > 1300) {
    if (burst.on) {
      g.setAttribute('visibility', 'hidden');
      burst.on = false;
    }
    return;
  }
  if (!burst.on) {
    g.setAttribute('visibility', 'visible');
    burst.on = true;
  }
  {
    const u = elapsed / 180;
    if (u < 1) {
      burst.fl.setAttribute('transform', `scale(${(0.5 + 1.25 * SEA_EASING.out(u)).toFixed(3)})`);
      burst.fl.setAttribute('opacity', (1 - u * u).toFixed(3));
    } else burst.fl.setAttribute('opacity', '0');
  }
  {
    const u = elapsed / 380;
    if (u < 1) {
      burst.ring.setAttribute('transform', `scale(${(1 + 2.5 * SEA_EASING.out3(u)).toFixed(3)})`);
      burst.ring.setAttribute('opacity', (0.95 * (1 - u)).toFixed(3));
    } else burst.ring.setAttribute('opacity', '0');
  }
  burst.fbs.forEach((el, k) => {
    const g1 = 100 + k * 20;
    let sc,
      op = 1;
    if (elapsed < g1) sc = 1.12 * SEA_EASING.back(elapsed / g1);
    else {
      const u = Math.min(1, (elapsed - g1) / (480 - k * 70));
      sc = 1.12 * (1 - 0.82 * u);
      op = 1 - u * u;
    }
    el.setAttribute(
      'transform',
      `translate(0 ${(-1.3 * Math.min(1, elapsed / 700)).toFixed(2)}) scale(${Math.max(0, sc).toFixed(3)})`,
    );
    el.setAttribute('opacity', op.toFixed(3));
  });
  burst.dbs.forEach(d => {
    const u = Math.min(1, elapsed / d.T),
      e = SEA_EASING.out(u),
      l = Math.sin(Math.PI * u);
    d.el.setAttribute(
      'transform',
      `translate(${(Math.cos(d.a) * d.d * e).toFixed(2)} ${(Math.sin(d.a) * d.d * e - l * 2.4).toFixed(2)}) rotate(${(d.r0 + u * d.spin).toFixed(0)}) scale(${(0.7 + 0.9 * l).toFixed(3)})`,
    );
    d.el.setAttribute('opacity', (u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3)).toFixed(3));
  });
}
function seaBattleSplash(splash, elapsed) {
  if (!splash || elapsed < 0) return;
  const g = splash.g;
  if (elapsed > 1000) {
    if (splash.on) {
      g.setAttribute('visibility', 'hidden');
      splash.on = false;
    }
    return;
  }
  if (!splash.on) {
    g.setAttribute('visibility', 'visible');
    splash.on = true;
  }
  {
    let sc, op;
    if (elapsed < 130) {
      sc = 1.2 * SEA_EASING.back(elapsed / 130);
      op = 1;
    } else {
      const u = Math.min(1, (elapsed - 130) / 360);
      sc = 1.2 + 0.5 * u;
      op = 1 - u;
    }
    splash.col.setAttribute('transform', `scale(${Math.max(0, sc).toFixed(3)})`);
    splash.col.setAttribute('opacity', op.toFixed(3));
  }
  splash.rings.forEach((ring, k) => {
    const u = (elapsed - k * 170) / 700;
    if (u < 0 || u >= 1) {
      ring.setAttribute('opacity', '0');
      return;
    }
    ring.setAttribute('transform', `scale(${(0.5 + 2.3 * SEA_EASING.out(u)).toFixed(3)})`);
    ring.setAttribute('opacity', (0.9 * (1 - u)).toFixed(3));
  });
  {
    const u = Math.min(1, elapsed / 900);
    splash.foam.setAttribute('transform', `scale(${(0.6 + 0.9 * SEA_EASING.out(u)).toFixed(3)})`);
    splash.foam.setAttribute('opacity', (0.5 * (1 - u)).toFixed(3));
  }
  splash.drops.forEach(drop => {
    const u = Math.min(1, elapsed / drop.T),
      e = SEA_EASING.out(u),
      l = Math.sin(Math.PI * u);
    drop.el.setAttribute(
      'transform',
      `translate(${(Math.cos(drop.a) * drop.d * e).toFixed(2)} ${(Math.sin(drop.a) * drop.d * e * 0.85 - l * 3).toFixed(2)}) scale(${(0.6 + 0.8 * l).toFixed(3)})`,
    );
    drop.el.setAttribute('opacity', (u < 0.75 ? 1 : Math.max(0, 1 - (u - 0.75) / 0.25)).toFixed(3));
  });
}
/*
 * first-use GPU warm-up: the same shapes the shot draws (jet, bomb, shadow, explosion at 150 ms,
 * splash at 200 ms, marks), drawn once
 *    for 3 frames behind the header character while the game sits still, so the first real impact does
 *    not pay the shader compiles
 */
function seaBattleWarm() {
  if (window.seaBattleWarmed || document.hidden) return;
  const top = document.querySelector('#sea-main .sb-top'),
    big = top && top.querySelector('.sb-big');
  if (!big || !document.querySelector('#sea-main svg.sb-svg #sbJet')) return;
  try {
    if (G.battle.busy()) return;
  } catch (error) {
    report(error);
  }
  window.seaBattleWarmed = 1;
  const sh = { i: 0, hit: true, ship: null, tx: 0, ty: 0 },
    sp = { i: 0, hit: false, tx: 0, ty: 0 },
    element = document.createElement('div');
  element.className = 'sb-warm';
  element.setAttribute('aria-hidden', 'true');
  element.innerHTML = `<svg viewBox="-9 -9 18 18" width="32" height="32"><defs><radialGradient id="sbFlashW"><stop offset="0" stop-color="#FFFBD0" stop-opacity="1"/><stop offset=".4" stop-color="#FFE14A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB400" stop-opacity="0"/></radialGradient></defs>${seaBattleBurstSvg(sh)}${seaBattleBurstSvg(sp)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity=".3"/><g transform="scale(.7)"><use href="#sbBomb"/></g><g transform="scale(.35)"><ellipse cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><use href="#sbJet"/></g>${seaBattleHitMark(0)}${seaBattleMissMark(0)}${seaBattleMissMark(0, true)}${seaBattleDeadMark(0)}<circle r="2" fill="url(#sbSmoke)" opacity=".5"/><circle r="2" fill="url(#sbSmoke2)" opacity=".5"/><circle r="4" fill="url(#sbFlash)" opacity=".5"/></svg>`;
  const child = element.firstElementChild;
  child.querySelectorAll('[transform^="translate"]').forEach(e => {
    if (e.matches('.sb-bx,.sb-sp')) e.setAttribute('transform', 'translate(0 0)');
  });
  big.insertBefore(element, big.firstChild);
  attempt(() => {
    const B = seaBattleBurstParts(child.querySelector('.sb-bx'), sh, 0);
    seaBattleBoom(B, 150);
    const S2 = seaBattleSplashParts(child.querySelector('.sb-sp'), sp);
    seaBattleSplash(S2, 200);
  });
  let n = 0;
  const f = () => {
    if (++n < 4) requestAnimationFrame(f);
    else element.remove();
  };
  requestAnimationFrame(f);
}
function seaBattleEffectsBegin(...args) {
  return throughSteps(seaBattleEffectsBegin, beginSeaShot, args);
}
function beginSeaShot(r) {
  /* set up the current shot: the jet is on screen in the first frame, the bomb is released 1.3 cells before the square */
  const shot = r.q[r.k],
    [tx, ty] = seaBattlePosition(shot.i),
    W = seaBattleSize * 10;
  let dir = r.dir;
  let x0 = dir > 0 ? W + 13 : -13;
  if (Math.abs(x0 - tx) < 40) {
    dir = -dir;
    x0 = dir > 0 ? W + 13 : -13;
  }
  r.dir = -dir;
  const R = 13,
    xr = tx + dir * R,
    D = Math.abs(x0 - xr),
    tA = Math.max(160, Math.min(420, D / 0.34)),
    v1 = (0.5 * D) / tA,
    tF = 640,
    impactAt = tA + tF,
    last = r.k === r.q.length - 1;
  const endAt = impactAt + (shot.win ? 600 : (shot.hit ? (shot.ship ? 1150 : 760) : 620) + (last ? 300 : 0));
  r.shot = {
    i: shot.i,
    hit: !!shot.hit,
    ship: shot.ship || null,
    markEl: shot.markEl,
    shipEl: shot.shipEl,
    puffEls: shot.puffEls,
    tx,
    ty,
    x0,
    xr,
    R,
    D,
    tA,
    tF,
    v1,
    W,
    dir,
    dropAt: tA,
    impactAt,
    endAt,
    landed: false,
    P: null,
  };
  r.t = 0;
  const L = seaBattleEffectsLayer();
  if (!L) return;
  L.fx.innerHTML = `${seaBattleBurstSvg(r.shot)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity="0"/><g class="sb-bombg" visibility="hidden"><use href="#sbBomb"/></g><g class="sb-jetg" visibility="hidden"><ellipse class="sb-jets" cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><g class="sb-jet"><use href="#sbJet"/></g></g>`;
  r.shot.P = seaBattleEffectsParts(L, r.shot);
  seaBattleEffectsFrame(r);
  /* no frames (app in the background, a hidden tab): a timer moves the shot on by real time, so the turn still lands */
  if (!r.wd)
    r.wd = setInterval(() => {
      if (SEA_BATTLE_EFFECTS.run !== r || r.done) {
        clearInterval(r.wd);
        return;
      }
      const now = performance.now(),
        el = now - r.last;
      if (el < 250) return;
      r.last = now;
      const st = Math.min(el, 400);
      r.t += st;
      r.tAbs += st;
      try {
        seaBattleEffectsFrame(r);
      } catch (error) {
        console.error(error);
        stopSeaEffects(true);
      }
    }, 150);
  seaBattleJetSound();
  const cap = document.getElementById('sb-cap');
  if (cap && r.o.capText) {
    cap.textContent = r.o.capText(r.k, r.q.length);
    cap.className = 'sb-cap ' + (r.o.capCls || '');
  }
}
function seaBattleEffectsParts(L, shot) {
  const element = L.fx,
    P = {
      jet: element.querySelector('.sb-jetg'),
      bomb: element.querySelector('.sb-bombg'),
      sh: element.querySelector('.sb-bsh'),
      bx: null,
      ch: [],
      sp: null,
    };
  const box = element.querySelector('.sb-bx');
  if (box) P.bx = seaBattleBurstParts(box, shot, 0);
  if (shot.ship) {
    const cs = shot.ship.filter(c => c !== shot.i),
      gs = [...element.querySelectorAll('.sb-bx2')];
    cs.map((c, k) => k)
      .sort((a, b2) => Math.abs(cs[a] - shot.i) - Math.abs(cs[b2] - shot.i))
      .forEach((k, n) => {
        if (gs[k]) P.ch.push(seaBattleBurstParts(gs[k], shot, 110 + n * 120));
      });
  }
  const sp = element.querySelector('.sb-sp');
  if (sp) P.sp = seaBattleSplashParts(sp, shot);
  return P;
}
function seaBattleEffectsFrame(...args) {
  return throughSteps(seaBattleEffectsFrame, drawSeaShot, args);
}
function drawSeaShot(r) {
  const shot = r.shot,
    t = r.t;
  if (!shot) return;
  let players = shot.P;
  if (!players || !players.jet || !players.jet.isConnected) {
    const L = seaBattleEffectsLayer();
    if (!L) return;
    if (!L.fx.querySelector('.sb-jetg'))
      L.fx.insertAdjacentHTML(
        'beforeend',
        `${seaBattleBurstSvg(shot)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity="0"/><g class="sb-bombg" visibility="hidden"><use href="#sbBomb"/></g><g class="sb-jetg" visibility="hidden"><ellipse class="sb-jets" cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><g class="sb-jet"><use href="#sbJet"/></g></g>`,
      );
    players = shot.P = seaBattleEffectsParts(L, shot);
  }
  /* jet: fast in from the edge, easing toward the release point, then away and up (bigger) */
  let jx,
    jy,
    jsc = 1;
  if (t < shot.tA) {
    const u = t / shot.tA;
    jx = shot.x0 - shot.dir * shot.D * (u * (1.5 - 0.5 * u));
    jy = shot.ty - 7;
  } else {
    const t2 = t - shot.tA;
    jx = shot.xr - shot.dir * (shot.v1 * t2 + 0.00042 * t2 * t2);
    jy = shot.ty - 7 - t2 * 0.004;
    jsc = 1 + Math.min(0.3, t2 * 0.00045);
  }
  if (Math.abs(jx - shot.W / 2) > shot.W / 2 + 30) {
    if (players.jet.getAttribute('visibility') !== 'hidden') players.jet.setAttribute('visibility', 'hidden');
  } else {
    players.jet.setAttribute('visibility', 'visible');
    players.jet.setAttribute(
      'transform',
      `translate(${jx.toFixed(2)} ${jy.toFixed(2)}) scale(${((shot.dir > 0 ? 1 : -1) * jsc * 1.5).toFixed(3)} ${(jsc * 1.5).toFixed(3)}) rotate(4)`,
    );
  }
  /*
   * bomb: under the jet's belly, then dropped: forward with an ease-out, down under gravity, smaller
   * and nose-down; its shadow grows to meet it
   */
  if (t < shot.tA) {
    players.bomb.setAttribute('visibility', 'visible');
    players.bomb.setAttribute(
      'transform',
      `translate(${(jx + shot.dir * 0.8).toFixed(2)} ${(jy + 0.5).toFixed(2)}) scale(${(-shot.dir * 1.02).toFixed(3)} 1.02)`,
    );
  } else if (t < shot.impactAt) {
    const u = (t - shot.tA) / shot.tF,
      e = SEA_EASING.out(u),
      hN = 1 - u * u,
      bx = shot.xr - shot.dir * shot.R * e,
      by = shot.ty - 7 * hN,
      sc = 0.42 + 0.6 * hN,
      sx = sc * (0.55 + 0.45 * hN);
    players.bomb.setAttribute('visibility', 'visible');
    players.bomb.setAttribute(
      'transform',
      `translate(${bx.toFixed(2)} ${by.toFixed(2)}) scale(${(-shot.dir * sx).toFixed(3)} ${sc.toFixed(3)})`,
    );
    players.sh.setAttribute(
      'transform',
      `translate(${bx.toFixed(2)} ${(shot.ty + 0.9 * hN).toFixed(2)}) scale(${(0.4 + 0.8 * (1 - hN)).toFixed(3)})`,
    );
    players.sh.setAttribute('opacity', (0.12 + 0.36 * (1 - hN)).toFixed(3));
  } else if (players.bomb.getAttribute('visibility') !== 'hidden') {
    players.bomb.setAttribute('visibility', 'hidden');
    players.sh.setAttribute('opacity', '0');
  }
  /* impact */
  if (t >= shot.impactAt && !shot.landed) {
    shot.landed = true;
    seaBattleEffectsLand(r, shot, seaBattleEffectsLayer());
  }
  if (shot.landed) {
    const te = t - shot.impactAt;
    if (shot.hit) {
      seaBattleBoom(players.bx, te);
      players.ch.forEach(c => seaBattleBoom(c, te - c.t0));
    } else seaBattleSplash(players.sp, te);
  }
  /* lingering smoke puffs (shared across shots) */
  for (let k = r.puffs.length - 1; k >= 0; k--) {
    const puff = r.puffs[k],
      u = (r.tAbs - puff.t0) / puff.d;
    if (u < 0) continue;
    if (u >= 1) {
      puff.el.remove();
      r.puffs.splice(k, 1);
      continue;
    }
    const e = SEA_EASING.out(u);
    puff.el.setAttribute(
      'transform',
      `translate(${(puff.x + puff.dx * e).toFixed(2)} ${(puff.y - 9 * e).toFixed(2)}) scale(${(1 + 2.2 * e).toFixed(3)})`,
    );
    puff.el.setAttribute('opacity', (u < 0.15 ? (u / 0.15) * 0.7 : 0.7 * (1 - (u - 0.15) / 0.85)).toFixed(3));
  }
  if (t >= shot.endAt) {
    r.k++;
    if (r.k >= r.q.length) {
      stopSeaEffects(true, true);
      return;
    }
    seaBattleEffectsBegin(r);
  }
}
function seaBattleEffectsLand(...args) {
  return throughSteps(seaBattleEffectsLand, landSeaShot, args);
}
function landSeaShot(r, shot, layers) {
  /* boom or splash in the impact frame, then the mark that stays, with the matching vibration */
  SoftVoices.shoot(shot.ship ? 'sunk' : shot.hit ? 'hit' : 'miss');
  if (shot.hit) seaBattleShake(!!shot.ship);
  const element = document.querySelector('#sea-main .xhair');
  if (element) element.remove();
  if (layers) {
    if (shot.markEl) layers.marks.appendChild(shot.markEl);
    else
      layers.marks.insertAdjacentHTML(
        'beforeend',
        shot.hit ? (shot.ship ? seaBattleDeadMark(shot.i) : seaBattleHitMark(shot.i, true)) : seaBattleMissMark(shot.i),
      );
    if (shot.hit) {
      if (shot.ship) {
        if (shot.shipEl) layers.ships.appendChild(shot.shipEl);
        else layers.ships.insertAdjacentHTML('beforeend', seaBattleShip(shot.ship, { sunk: true }));
        shot.ship.forEach(c => {
          const element = layers.marks.querySelector(`[data-m="${c}"]`);
          if (element) element.remove();
          layers.marks.insertAdjacentHTML('beforeend', seaBattleDeadMark(c));
        });
        if (r.o.autoDots)
          cellsAround(shot.ship).forEach(c => {
            if (!layers.marks.querySelector(`[data-m="${c}"]`))
              layers.marks.insertAdjacentHTML('beforeend', seaBattleMissMark(c, true));
          });
      }
      for (let k = 0; k < 4; k++) {
        const el = shot.puffEls
          ? shot.puffEls[k]
          : (() => {
              const element = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
              element.setAttribute('r', String(2.8 + (k % 2) * 0.9));
              element.setAttribute('fill', k % 2 ? 'url(#sbSmoke2)' : 'url(#sbSmoke)');
              element.setAttribute('opacity', '0');
              return element;
            })();
        layers.fx.insertBefore(el, layers.fx.firstChild);
        r.puffs.push({
          el,
          kind: 'smoke',
          t0: r.tAbs + 90 + k * 45,
          d: 500 + k * 35,
          x: shot.tx + (k - 1.5) * 1.1,
          y: shot.ty - 1 - (k % 2) * 1.2,
          dx: shot.dir * 1.5 + (k - 1.5) * 1.6,
        });
      }
    }
  }
  attempt(() => {
    const owner = r.o.by === me ? other(me) : me;
    if (shot.hit) seaBattleReact(owner, shot.ship ? 'pout' : 'shocked', shot.ship ? 1600 : 1100);
  });
  navigator.vibrate(shot.hit ? (shot.ship ? [30, 40, 70] : 25) : 8);
  if (r.o.onLand)
    try {
      r.o.onLand(shot, r.k);
    } catch (error) {
      console.error(error);
    }
}
function stopSeaEffects(finish, natural) {
  const r = SEA_BATTLE_EFFECTS.run;
  if (!r) return;
  r.done = true;
  SEA_BATTLE_EFFECTS.run = null;
  cancelAnimationFrame(r.raf);
  if (finish) {
    /* land anything still in the air so the store and the seen-list agree */
    for (let k = r.k; k < r.q.length; k++) {
      const s =
        k === r.k && r.shot ? r.shot : { i: r.q[k].i, hit: !!r.q[k].hit, ship: r.q[k].ship || null, landed: false };
      if (!s.landed) {
        s.landed = true;
        if (r.o.onLand) attempt(() => r.o.onLand(s, k));
      }
    }
    if (r.o.onDone)
      try {
        r.o.onDone(natural);
      } catch (error) {
        console.error(error);
      }
  }
  if (drag && drag.sb)
    setTimeout(() => {
      if (drag && drag.sb) {
        drag = null;
        ui.needRender = false;
        render();
      }
    }, 0);
}
