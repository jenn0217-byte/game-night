/* opponent-shot replay (per phone) */
const sbKey = g => 'gn-sb-' + g.id + '-' + me;
function sbSeenGet(g) {
  try {
    const v = Saved.get(sbKey(g));
    return v ? JSON.parse(v) : null;
  } catch (_) {
    return null;
  }
}
function sbSeenSet(g, arr) {
  try {
    Saved.set(sbKey(g), JSON.stringify(arr));
  } catch (e) {
    report(e);
  }
}
/* shot animation: time-based (elapsed ms, dt clamped to 50), one jet per shot, back to back */
const SB_FX = { run: null };
function sbFxStart(...args) {
  return throughSteps(sbFxStart, startSeaShot, args);
}
function startSeaShot(g, q, o = {}) {
  /* q: [{i,hit,ship:cells|null}]; o.by: who fired; o.onLand(shot); o.onDone */
  sbFxStop(false);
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
    s.markEl = mk(s.hit ? (s.ship ? sbDeadMark(s.i) : sbHitMark(s.i, true)) : sbMissMark(s.i));
    s.shipEl = s.ship ? mk('<g class="sb-dead">' + sbShip(s.ship, { sunk: true }) + '</g>') : null;
    s.puffEls = s.hit
      ? [0, 1, 2, 3].map(k => {
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          el.setAttribute('r', String(2.8 + (k % 2) * 0.9));
          el.setAttribute('fill', k % 2 ? 'url(#sbSmoke2)' : 'url(#sbSmoke)');
          el.setAttribute('opacity', '0');
          return el;
        })
      : null;
  });
  const run = {
    gid: g.id,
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
  SB_FX.run = run;
  drag = { sb: 1 };
  const tick = now => {
    const r = SB_FX.run;
    if (r !== run || r.done) return;
    const gg = cur();
    if (!gg || gg.id !== r.gid || route.screen !== 'game') {
      sbFxStop(true);
      return;
    }
    const dt = Math.min(50, Math.max(0, now - r.last));
    r.last = now;
    r.t += dt;
    r.tAbs += dt;

    try {
      sbFxFrame(r);
    } catch (e) {
      console.error(e);
      sbFxStop(true);
      return;
    }

    if (!r.done) r.raf = requestAnimationFrame(tick);
  };
  sbFxBegin(run);
  run.raf = requestAnimationFrame(tick);
}
function sbFxLayer() {
  const s = document.querySelector('#sea-main svg.sb-svg');
  return s
    ? {
        svg: s,
        fx: s.querySelector('.sb-fx'),
        marks: s.querySelector('.sb-marks'),
        ships: s.querySelector('.sb-ships'),
      }
    : null;
}
/* bomb drop, explosion / splash, sounds, faces */
const SBE = {
  out: u => 1 - (1 - u) * (1 - u),
  out3: u => 1 - Math.pow(1 - u, 3),
  back: u => {
    const c = 1.7;
    return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  },
};
function sbJetSound() {
  if (SoundState.muted || Recordings.play('jet', { vol: 0.9 })) return;
  gnFx('whoosh', { vol: 0.9 });
}
function sbFaceHtml(p, m) {
  try {
    return CH.mini(p, m || '');
  } catch (_) {
    return '';
  }
}
function sbReact(p, m, ms) {
  setTimeout(() => {
    const f = document.querySelector('#sea-main .sb-big[data-p="' + p + '"] .sb-face');
    if (!f) return;
    f.innerHTML = sbFaceHtml(p, m);
    clearTimeout(f.__t);
    f.__t = setTimeout(() => {
      const f2 = document.querySelector('#sea-main .sb-big[data-p="' + p + '"] .sb-face');
      if (f2 && !(cur() && cur().status === 'done')) f2.innerHTML = sbFaceHtml(p, '');
    }, ms || 1300);
  }, 70);
}
function sbShake(big) {
  if (GN_RM) return;
  const w = document.querySelector('#sea-main .sb-gridwrap');
  if (!w || !w.animate) return;
  const A = big ? 6 : 3.5;
  try {
    w.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: `translate(${-A}px,${(A * 0.4).toFixed(1)}px)` },
        { transform: `translate(${(A * 0.6).toFixed(1)}px,${(-A * 0.3).toFixed(1)}px)` },
        { transform: `translate(${(-A * 0.3).toFixed(1)}px,${(A * 0.15).toFixed(1)}px)` },
        { transform: 'translate(0,0)' },
      ],
      { duration: big ? 380 : 320, easing: 'ease-out' },
    );
  } catch (e) {
    report(e);
  }
}
const sbXhair = i =>
  `<g transform="translate(${sbXY(i).join(' ')})" class="xhair"><g class="xh-in"><circle r="3.7" fill="rgba(255,255,255,.28)" stroke="#D8416E" stroke-width=".62"/><path d="M-2.3 0h4.6M0 -2.3v4.6" stroke="#D8416E" stroke-width=".5" stroke-linecap="round"/></g></g>`;
/* aim without a re-render: the reticle pops onto the square, Fire pops in and pulses */
function sbAimFast(...args) {
  return throughSteps(sbAimFast, aimAtSquare, args);
}
function aimAtSquare(i) {
  const sea = document.getElementById('sea-main'),
    svg = sea && sea.querySelector('svg.sb-svg'),
    pills = sea && sea.querySelector('.sb-pills');
  if (!svg || !pills) return false;
  let xh = svg.querySelector('.xhair');
  const [x, y] = sbXY(i);
  if (!xh) {
    const m = svg.querySelector('.sb-marks');
    if (!m) return false;
    m.insertAdjacentHTML('afterend', sbXhair(i));
    xh = svg.querySelector('.xhair');
  } else xh.setAttribute('transform', `translate(${x} ${y})`);
  const inn = xh.firstElementChild;
  try {
    if (xh.__a) xh.__a.cancel();
    if (!GN_RM && inn.animate)
      xh.__a = inn.animate(
        [
          { transform: 'scale(2.1)', opacity: 0 },
          { transform: 'scale(.86)', opacity: 1, offset: 0.62 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 250, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
  } catch (e) {
    report(e);
  }
  if (sbPref('coords')) {
    const ac = i % SB_N,
      ar = Math.floor(i / SB_N),
      ts = svg.querySelectorAll('.sb-lab text');
    ts.forEach((t, k) => {
      const on = k % 2 === 0 ? Math.floor(k / 2) === ac : Math.floor(k / 2) === ar;
      t.classList.toggle('on', on);
    });
  }
  const lab = sbPref('coords') ? `Fire at ${sbCoord(i)}!` : 'Fire!';
  let fb = pills.querySelector('.sb-pill.fire');
  if (!fb) {
    pills.innerHTML = `<button class="sb-pill fire in" data-act="battle-fire">${lab}</button>`;
  } else {
    fb.textContent = lab;
    try {
      if (!GN_RM && fb.animate)
        fb.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 180, easing: 'ease-out' });
    } catch (e) {
      report(e);
    }
  }
  gnFx('pop', { pitch: 1.2, vol: 0.85 });
  return true;
}
function sbBurstSvg(s) {
  const j = (a, b) => ((s.i * 37 + a * 53 + b * 17) % 97) / 97;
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
  if (s.hit) {
    h += boom('sb-bx', 1, 8, s.tx, s.ty);
    if (s.ship)
      s.ship
        .filter(c => c !== s.i)
        .forEach(c => {
          const [x, y] = sbXY(c);
          h += boom('sb-bx2', 0.72, 4, x, y);
        });
  } else {
    h += `<g class="sb-sp" transform="translate(${s.tx} ${s.ty})" visibility="hidden"><circle class="sf" r="2.4" fill="#fff" opacity="0"/><circle class="sr" r="2.4" fill="none" stroke="#fff" stroke-width=".5" opacity="0"/><circle class="sr" r="2.4" fill="none" stroke="#fff" stroke-width=".4" opacity="0"/><ellipse class="sc" rx="1.9" ry="1.6" fill="#fff" opacity="0"/>`;
    for (let i = 0; i < 9; i++)
      h += `<circle class="sd" r="${(0.5 + j(i, 1) * 0.45).toFixed(2)}" fill="#fff" opacity="0"/>`;
    h += '</g>';
  }
  return h;
}
function sbBurstParts(g, s, k) {
  const sub = c => [...g.querySelectorAll(c)];
  const dbs = sub('.bd').map((el, i) => {
    const n = sub('.bd').length,
      a = (i / n) * 6.283 + (((s.i * 31 + i * 19) % 13) / 13 - 0.5) * 0.7;
    return {
      el,
      a,
      d: 5.5 + (((s.i * 7 + i * 29) % 11) / 11) * 4.5,
      T: 560 + ((i * 41) % 7) * 25,
      r0: (i * 67) % 360,
      spin: (i % 2 ? 1 : -1) * (240 + ((i * 53) % 5) * 60),
    };
  });
  return { g, fl: g.querySelector('.bf'), ring: g.querySelector('.br'), fbs: sub('.bb'), dbs, t0: k || 0, on: false };
}
function sbSplashParts(g, s) {
  const sub = c => [...g.querySelectorAll(c)];
  const drops = sub('.sd').map((el, i) => ({
    el,
    a: (i / 9) * 6.283 + (((s.i * 13 + i * 7) % 9) / 9 - 0.5) * 0.5,
    d: 4.2 + (((s.i * 5 + i * 23) % 10) / 10) * 2.6,
    T: 500 + i * 14,
  }));
  return { g, foam: g.querySelector('.sf'), rings: sub('.sr'), col: g.querySelector('.sc'), drops, on: false };
}
function sbBoom(B, te) {
  if (!B || te < 0) return;
  const g = B.g;
  if (te > 1300) {
    if (B.on) {
      g.setAttribute('visibility', 'hidden');
      B.on = false;
    }
    return;
  }
  if (!B.on) {
    g.setAttribute('visibility', 'visible');
    B.on = true;
  }
  {
    const u = te / 180;
    if (u < 1) {
      B.fl.setAttribute('transform', `scale(${(0.5 + 1.25 * SBE.out(u)).toFixed(3)})`);
      B.fl.setAttribute('opacity', (1 - u * u).toFixed(3));
    } else B.fl.setAttribute('opacity', '0');
  }
  {
    const u = te / 380;
    if (u < 1) {
      B.ring.setAttribute('transform', `scale(${(1 + 2.5 * SBE.out3(u)).toFixed(3)})`);
      B.ring.setAttribute('opacity', (0.95 * (1 - u)).toFixed(3));
    } else B.ring.setAttribute('opacity', '0');
  }
  B.fbs.forEach((el, k) => {
    const g1 = 100 + k * 20;
    let sc,
      op = 1;
    if (te < g1) sc = 1.12 * SBE.back(te / g1);
    else {
      const u = Math.min(1, (te - g1) / (480 - k * 70));
      sc = 1.12 * (1 - 0.82 * u);
      op = 1 - u * u;
    }
    el.setAttribute(
      'transform',
      `translate(0 ${(-1.3 * Math.min(1, te / 700)).toFixed(2)}) scale(${Math.max(0, sc).toFixed(3)})`,
    );
    el.setAttribute('opacity', op.toFixed(3));
  });
  B.dbs.forEach(d => {
    const u = Math.min(1, te / d.T),
      e = SBE.out(u),
      l = Math.sin(Math.PI * u);
    d.el.setAttribute(
      'transform',
      `translate(${(Math.cos(d.a) * d.d * e).toFixed(2)} ${(Math.sin(d.a) * d.d * e - l * 2.4).toFixed(2)}) rotate(${(d.r0 + u * d.spin).toFixed(0)}) scale(${(0.7 + 0.9 * l).toFixed(3)})`,
    );
    d.el.setAttribute('opacity', (u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3)).toFixed(3));
  });
}
function sbSplash(B, te) {
  if (!B || te < 0) return;
  const g = B.g;
  if (te > 1000) {
    if (B.on) {
      g.setAttribute('visibility', 'hidden');
      B.on = false;
    }
    return;
  }
  if (!B.on) {
    g.setAttribute('visibility', 'visible');
    B.on = true;
  }
  {
    let sc, op;
    if (te < 130) {
      sc = 1.2 * SBE.back(te / 130);
      op = 1;
    } else {
      const u = Math.min(1, (te - 130) / 360);
      sc = 1.2 + 0.5 * u;
      op = 1 - u;
    }
    B.col.setAttribute('transform', `scale(${Math.max(0, sc).toFixed(3)})`);
    B.col.setAttribute('opacity', op.toFixed(3));
  }
  B.rings.forEach((el, k) => {
    const u = (te - k * 170) / 700;
    if (u < 0 || u >= 1) {
      el.setAttribute('opacity', '0');
      return;
    }
    el.setAttribute('transform', `scale(${(0.5 + 2.3 * SBE.out(u)).toFixed(3)})`);
    el.setAttribute('opacity', (0.9 * (1 - u)).toFixed(3));
  });
  {
    const u = Math.min(1, te / 900);
    B.foam.setAttribute('transform', `scale(${(0.6 + 0.9 * SBE.out(u)).toFixed(3)})`);
    B.foam.setAttribute('opacity', (0.5 * (1 - u)).toFixed(3));
  }
  B.drops.forEach(d => {
    const u = Math.min(1, te / d.T),
      e = SBE.out(u),
      l = Math.sin(Math.PI * u);
    d.el.setAttribute(
      'transform',
      `translate(${(Math.cos(d.a) * d.d * e).toFixed(2)} ${(Math.sin(d.a) * d.d * e * 0.85 - l * 3).toFixed(2)}) scale(${(0.6 + 0.8 * l).toFixed(3)})`,
    );
    d.el.setAttribute('opacity', (u < 0.75 ? 1 : Math.max(0, 1 - (u - 0.75) / 0.25)).toFixed(3));
  });
}
/*
 * first-use GPU warm-up: the same shapes the shot draws (jet, bomb, shadow, explosion at 150 ms,
 * splash at 200 ms, marks), drawn once
 *    for 3 frames behind the header character while the game sits still, so the first real impact does
 *    not pay the shader compiles
 */
function sbWarm() {
  if (window.seaBattleWarmed || document.hidden) return;
  const top = document.querySelector('#sea-main .sb-top'),
    big = top && top.querySelector('.sb-big');
  if (!big || !document.querySelector('#sea-main svg.sb-svg #sbJet')) return;
  try {
    if (G.battle.busy()) return;
  } catch (e) {
    report(e);
  }
  window.seaBattleWarmed = 1;
  const sh = { i: 0, hit: true, ship: null, tx: 0, ty: 0 },
    sp = { i: 0, hit: false, tx: 0, ty: 0 },
    w = document.createElement('div');
  w.className = 'sb-warm';
  w.setAttribute('aria-hidden', 'true');
  w.innerHTML = `<svg viewBox="-9 -9 18 18" width="32" height="32"><defs><radialGradient id="sbFlashW"><stop offset="0" stop-color="#FFFBD0" stop-opacity="1"/><stop offset=".4" stop-color="#FFE14A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB400" stop-opacity="0"/></radialGradient></defs>${sbBurstSvg(sh)}${sbBurstSvg(sp)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity=".3"/><g transform="scale(.7)"><use href="#sbBomb"/></g><g transform="scale(.35)"><ellipse cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><use href="#sbJet"/></g>${sbHitMark(0)}${sbMissMark(0)}${sbMissMark(0, true)}${sbDeadMark(0)}<circle r="2" fill="url(#sbSmoke)" opacity=".5"/><circle r="2" fill="url(#sbSmoke2)" opacity=".5"/><circle r="4" fill="url(#sbFlash)" opacity=".5"/></svg>`;
  const v = w.firstElementChild;
  v.querySelectorAll('[transform^="translate"]').forEach(e => {
    if (e.matches('.sb-bx,.sb-sp')) e.setAttribute('transform', 'translate(0 0)');
  });
  big.insertBefore(w, big.firstChild);
  try {
    const B = sbBurstParts(v.querySelector('.sb-bx'), sh, 0);
    sbBoom(B, 150);
    const S2 = sbSplashParts(v.querySelector('.sb-sp'), sp);
    sbSplash(S2, 200);
  } catch (e) {
    report(e);
  }
  let n = 0;
  const f = () => {
    if (++n < 4) requestAnimationFrame(f);
    else w.remove();
  };
  requestAnimationFrame(f);
}
function sbFxBegin(...args) {
  return throughSteps(sbFxBegin, beginSeaShot, args);
}
function beginSeaShot(r) {
  /* set up the current shot: the jet is on screen in the first frame, the bomb is released 1.3 cells before the square */
  const s = r.q[r.k],
    [tx, ty] = sbXY(s.i),
    W = SB_N * 10;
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
  const endAt = impactAt + (s.win ? 600 : (s.hit ? (s.ship ? 1150 : 760) : 620) + (last ? 300 : 0));
  r.shot = {
    i: s.i,
    hit: !!s.hit,
    ship: s.ship || null,
    markEl: s.markEl,
    shipEl: s.shipEl,
    puffEls: s.puffEls,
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
  const L = sbFxLayer();
  if (!L) return;
  L.fx.innerHTML = `${sbBurstSvg(r.shot)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity="0"/><g class="sb-bombg" visibility="hidden"><use href="#sbBomb"/></g><g class="sb-jetg" visibility="hidden"><ellipse class="sb-jets" cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><g class="sb-jet"><use href="#sbJet"/></g></g>`;
  r.shot.P = sbFxParts(L, r.shot);
  sbFxFrame(r);
  /* no frames (app in the background, a hidden tab): a timer moves the shot on by real time, so the turn still lands */
  if (!r.wd)
    r.wd = setInterval(() => {
      if (SB_FX.run !== r || r.done) {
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
        sbFxFrame(r);
      } catch (e) {
        console.error(e);
        sbFxStop(true);
      }
    }, 150);
  sbJetSound();
  const cap = document.getElementById('sb-cap');
  if (cap && r.o.capText) {
    cap.textContent = r.o.capText(r.k, r.q.length);
    cap.className = 'sb-cap ' + (r.o.capCls || '');
  }
}
function sbFxParts(L, s) {
  const f = L.fx,
    P = {
      jet: f.querySelector('.sb-jetg'),
      bomb: f.querySelector('.sb-bombg'),
      sh: f.querySelector('.sb-bsh'),
      bx: null,
      ch: [],
      sp: null,
    };
  const b = f.querySelector('.sb-bx');
  if (b) P.bx = sbBurstParts(b, s, 0);
  if (s.ship) {
    const cs = s.ship.filter(c => c !== s.i),
      gs = [...f.querySelectorAll('.sb-bx2')];
    cs.map((c, k) => k)
      .sort((a, b2) => Math.abs(cs[a] - s.i) - Math.abs(cs[b2] - s.i))
      .forEach((k, n) => {
        if (gs[k]) P.ch.push(sbBurstParts(gs[k], s, 110 + n * 120));
      });
  }
  const sp = f.querySelector('.sb-sp');
  if (sp) P.sp = sbSplashParts(sp, s);
  return P;
}
function sbFxFrame(...args) {
  return throughSteps(sbFxFrame, drawSeaShot, args);
}
function drawSeaShot(r) {
  const s = r.shot,
    t = r.t;
  if (!s) return;
  let P = s.P;
  if (!P || !P.jet || !P.jet.isConnected) {
    const L = sbFxLayer();
    if (!L) return;
    if (!L.fx.querySelector('.sb-jetg'))
      L.fx.insertAdjacentHTML(
        'beforeend',
        `${sbBurstSvg(s)}<ellipse class="sb-bsh" rx="1.7" ry="1.15" fill="#001A40" opacity="0"/><g class="sb-bombg" visibility="hidden"><use href="#sbBomb"/></g><g class="sb-jetg" visibility="hidden"><ellipse class="sb-jets" cx="1.5" cy="3.4" rx="8.5" ry="1.9" fill="rgba(0,20,60,.2)"/><g class="sb-jet"><use href="#sbJet"/></g></g>`,
      );
    P = s.P = sbFxParts(L, s);
  }
  /* jet: fast in from the edge, easing toward the release point, then away and up (bigger) */
  let jx,
    jy,
    jsc = 1;
  if (t < s.tA) {
    const u = t / s.tA;
    jx = s.x0 - s.dir * s.D * (u * (1.5 - 0.5 * u));
    jy = s.ty - 7;
  } else {
    const t2 = t - s.tA;
    jx = s.xr - s.dir * (s.v1 * t2 + 0.00042 * t2 * t2);
    jy = s.ty - 7 - t2 * 0.004;
    jsc = 1 + Math.min(0.3, t2 * 0.00045);
  }
  if (Math.abs(jx - s.W / 2) > s.W / 2 + 30) {
    if (P.jet.getAttribute('visibility') !== 'hidden') P.jet.setAttribute('visibility', 'hidden');
  } else {
    P.jet.setAttribute('visibility', 'visible');
    P.jet.setAttribute(
      'transform',
      `translate(${jx.toFixed(2)} ${jy.toFixed(2)}) scale(${((s.dir > 0 ? 1 : -1) * jsc * 1.5).toFixed(3)} ${(jsc * 1.5).toFixed(3)}) rotate(4)`,
    );
  }
  /*
   * bomb: under the jet's belly, then dropped: forward with an ease-out, down under gravity, smaller
   * and nose-down; its shadow grows to meet it
   */
  if (t < s.tA) {
    P.bomb.setAttribute('visibility', 'visible');
    P.bomb.setAttribute(
      'transform',
      `translate(${(jx + s.dir * 0.8).toFixed(2)} ${(jy + 0.5).toFixed(2)}) scale(${(-s.dir * 1.02).toFixed(3)} 1.02)`,
    );
  } else if (t < s.impactAt) {
    const u = (t - s.tA) / s.tF,
      e = SBE.out(u),
      hN = 1 - u * u,
      bx = s.xr - s.dir * s.R * e,
      by = s.ty - 7 * hN,
      sc = 0.42 + 0.6 * hN,
      sx = sc * (0.55 + 0.45 * hN);
    P.bomb.setAttribute('visibility', 'visible');
    P.bomb.setAttribute(
      'transform',
      `translate(${bx.toFixed(2)} ${by.toFixed(2)}) scale(${(-s.dir * sx).toFixed(3)} ${sc.toFixed(3)})`,
    );
    P.sh.setAttribute(
      'transform',
      `translate(${bx.toFixed(2)} ${(s.ty + 0.9 * hN).toFixed(2)}) scale(${(0.4 + 0.8 * (1 - hN)).toFixed(3)})`,
    );
    P.sh.setAttribute('opacity', (0.12 + 0.36 * (1 - hN)).toFixed(3));
  } else if (P.bomb.getAttribute('visibility') !== 'hidden') {
    P.bomb.setAttribute('visibility', 'hidden');
    P.sh.setAttribute('opacity', '0');
  }
  /* impact */
  if (t >= s.impactAt && !s.landed) {
    s.landed = true;
    sbFxLand(r, s, sbFxLayer());
  }
  if (s.landed) {
    const te = t - s.impactAt;
    if (s.hit) {
      sbBoom(P.bx, te);
      P.ch.forEach(c => sbBoom(c, te - c.t0));
    } else sbSplash(P.sp, te);
  }
  /* lingering smoke puffs (shared across shots) */
  for (let k = r.puffs.length - 1; k >= 0; k--) {
    const p = r.puffs[k],
      u = (r.tAbs - p.t0) / p.d;
    if (u < 0) continue;
    if (u >= 1) {
      p.el.remove();
      r.puffs.splice(k, 1);
      continue;
    }
    const e = SBE.out(u);
    p.el.setAttribute(
      'transform',
      `translate(${(p.x + p.dx * e).toFixed(2)} ${(p.y - 9 * e).toFixed(2)}) scale(${(1 + 2.2 * e).toFixed(3)})`,
    );
    p.el.setAttribute('opacity', (u < 0.15 ? (u / 0.15) * 0.7 : 0.7 * (1 - (u - 0.15) / 0.85)).toFixed(3));
  }
  if (t >= s.endAt) {
    r.k++;
    if (r.k >= r.q.length) {
      sbFxStop(true, true);
      return;
    }
    sbFxBegin(r);
  }
}
function sbFxLand(...args) {
  return throughSteps(sbFxLand, landSeaShot, args);
}
function landSeaShot(r, s, L) {
  /* boom / splash in the impact frame; persistent mark; haptics exactly as before */
  SoftVoices.shoot(s.ship ? 'sunk' : s.hit ? 'hit' : 'miss');
  if (s.hit) sbShake(!!s.ship);
  const xh = document.querySelector('#sea-main .xhair');
  if (xh) xh.remove();
  if (L) {
    if (s.markEl) L.marks.appendChild(s.markEl);
    else
      L.marks.insertAdjacentHTML(
        'beforeend',
        s.hit ? (s.ship ? sbDeadMark(s.i) : sbHitMark(s.i, true)) : sbMissMark(s.i),
      );
    if (s.hit) {
      if (s.ship) {
        if (s.shipEl) L.ships.appendChild(s.shipEl);
        else L.ships.insertAdjacentHTML('beforeend', sbShip(s.ship, { sunk: true }));
        s.ship.forEach(c => {
          const m = L.marks.querySelector(`[data-m="${c}"]`);
          if (m) m.remove();
          L.marks.insertAdjacentHTML('beforeend', sbDeadMark(c));
        });
        if (r.o.autoDots)
          sbAround(s.ship).forEach(c => {
            if (!L.marks.querySelector(`[data-m="${c}"]`)) L.marks.insertAdjacentHTML('beforeend', sbMissMark(c, true));
          });
      }
      for (let k = 0; k < 4; k++) {
        const el = s.puffEls
          ? s.puffEls[k]
          : (() => {
              const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
              e.setAttribute('r', String(2.8 + (k % 2) * 0.9));
              e.setAttribute('fill', k % 2 ? 'url(#sbSmoke2)' : 'url(#sbSmoke)');
              e.setAttribute('opacity', '0');
              return e;
            })();
        L.fx.insertBefore(el, L.fx.firstChild);
        r.puffs.push({
          el,
          kind: 'smoke',
          t0: r.tAbs + 90 + k * 45,
          d: 500 + k * 35,
          x: s.tx + (k - 1.5) * 1.1,
          y: s.ty - 1 - (k % 2) * 1.2,
          dx: s.dir * 1.5 + (k - 1.5) * 1.6,
        });
      }
    }
  }
  try {
    const owner = r.o.by === me ? other(me) : me;
    if (s.hit) sbReact(owner, s.ship ? 'pout' : 'shocked', s.ship ? 1600 : 1100);
  } catch (e) {
    report(e);
  }
  navigator.vibrate(s.hit ? (s.ship ? [30, 40, 70] : 25) : 8);
  if (r.o.onLand)
    try {
      r.o.onLand(s, r.k);
    } catch (e) {
      console.error(e);
    }
}
function sbFxStop(finish, natural) {
  const r = SB_FX.run;
  if (!r) return;
  r.done = true;
  SB_FX.run = null;
  cancelAnimationFrame(r.raf);
  if (finish) {
    /* land anything still in the air so the store and the seen-list agree */
    for (let k = r.k; k < r.q.length; k++) {
      const s =
        k === r.k && r.shot ? r.shot : { i: r.q[k].i, hit: !!r.q[k].hit, ship: r.q[k].ship || null, landed: false };
      if (!s.landed) {
        s.landed = true;
        if (r.o.onLand)
          try {
            r.o.onLand(s, k);
          } catch (e) {
            report(e);
          }
      }
    }
    if (r.o.onDone)
      try {
        r.o.onDone(natural);
      } catch (e) {
        console.error(e);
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
