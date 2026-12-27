/* Sea Battle: how the screen fits, and what moves on it */
/* Sea Battle CG1 */
function sbSfx(k) {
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
  if (m) gnFx(m[0], m[1]);
}
function sbNudge(el, px) {
  if (!el || !el.animate || GN_RM) return;
  const a = px || 3;
  try {
    el.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: `translate(${-a}px,0)` },
        { transform: `translate(${a * 0.6}px,0)` },
        { transform: `translate(${-a * 0.3}px,0)` },
        { transform: 'translate(0,0)' },
      ],
      { duration: 300, easing: 'ease-out' },
    );
  } catch (e) {
    report(e);
  }
}
let sbHint; // see games/sea-battle/game.js
function sbSay(msg) {
  ui.g.sbSay = { msg, until: performance.now() + 1300 };
}
function sbSayApply() {
  const s = ui.g.sbSay,
    t = document.querySelector('#sea-main .sb-title');
  if (!s || !t) return;
  if (s.until <= performance.now()) {
    ui.g.sbSay = null;
    return;
  }
  t.textContent = s.msg;
  t.classList.add('warn');
  sbNudge(t, 4);
  clearTimeout(window.seaBattleSayTimer);
  window.seaBattleSayTimer = setTimeout(
    () => {
      ui.g.sbSay = null;
      const t2 = document.querySelector('#sea-main .sb-title');
      if (t2 && t2.classList.contains('warn')) {
        t2.classList.remove('warn');
        t2.textContent = sbHint();
      }
    },
    Math.max(50, s.until - performance.now()),
  );
}
function sbTail(g) {
  return g && g.status === 'done' ? 120 : 350;
}
/* the result card is up, or still coming: then the grid shows no result of its own */
function sbCardPending(g) {
  try {
    if (document.querySelector('body>.chres')) return true;
    if ((g.updatedAt || 0) < 1793386000000) return false;
    if (!(g.winner === 'p1' || g.winner === 'p2')) return false;
    if (ui.g.sbEndShow) return false;
    if (ui.g.sbEnd0 === g.id) return false;
    if (ui.g.sbEnd1 !== g.id) {
      ui.g.sbEnd1 = g.id;
      if ((Saved.get('gn-chres-' + g.id) || Saved.get('gn-chres-' + me + g.id)) && !SB_FX.run && !ui.g.rp) {
        ui.g.sbEnd0 = g.id;
        return false;
      }
    }
    return true;
  } catch (_) {
    return false;
  }
}
function sbEndBox(g) {
  if (sbCardPending(g)) return '';
  return g.winner === me ? 'You won!' : esc(nameOf(g.winner)) + ' won!';
}
function sbEndPill(g) {
  if (sbCardPending(g)) return '';
  return `<button class="sb-pill go sb-again" data-act="battle-again">Play again</button>`;
}
/* lay the screen out to its height: the face and the pill row grow with spare height, the grid stays centred */
function sbFit2(...args) {
  return throughSteps(sbFit2, fitSea, args);
}
function fitSea(sea, w, sv) {
  if (!sea || !w || !sv) return;
  const small = matchMedia('(max-height:600px)').matches,
    f0 = small ? 46 : 64,
    p0 = small ? 50 : 68,
    l0 = small ? 44 : 52;
  const vb = sv.viewBox.baseVal;
  if (!vb || !vb.width) return;
  const k = vb.height / vb.width,
    cs = sea.style,
    fc = parseFloat(cs.getPropertyValue('--sbf')) || f0,
    pc = parseFloat(cs.getPropertyValue('--sbph')) || p0;
  /* worked out once per viewport and sea size (both seas get the same rows, so a sea switch changes no layout) */
  const key = innerWidth + 'x' + innerHeight + 'x' + SB_N + (small ? 's' : '');
  let M = window.seaBattleFit;
  if (!M || M.key !== key) {
    const r = w.getBoundingClientRect(),
      base = r.height + (fc - f0) + (pc - p0),
      spare = base - r.width * k;
    M = window.seaBattleFit = {
      key,
      ef: spare > 0 ? Math.min(small ? 8 : 32, Math.round(spare * 0.24)) : 0,
      ep: spare > 0 ? Math.min(small ? 6 : 24, Math.round(spare * 0.15)) : 0,
    };
  }
  const ef = M.ef,
    ep = M.ep;
  if (ef !== fc - f0 || ep !== pc - p0 || !cs.getPropertyValue('--sbf')) {
    cs.setProperty('--sbf', f0 + ef + 'px');
    cs.setProperty('--sbph', p0 + ep + 'px');
    cs.setProperty('--sbpl', l0 + Math.round(ep * 0.5) + 'px');
    const r2 = w.getBoundingClientRect(),
      zw = Math.max(120, Math.min(r2.width, r2.height / k));
    sv.style.width = zw + 'px';
    sv.style.height = zw * k + 'px';
  }
  const tp = sea.querySelector('.sb-top');
  if (tp) {
    const v = Math.round(tp.getBoundingClientRect().bottom + 4) + 'px';
    if (window.seaBattleToast !== v) {
      window.seaBattleToast = v;
      document.documentElement.style.setProperty('--sbtoast', v);
    }
  }
}
/* the fleet strip follows a sinking at once */
function sbTrackNow(r) {
  const tr = document.querySelector('#sea-main .sb-track');
  if (!tr) return;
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
  const sk = sbSunk(F, sh),
    left = sk.filter(v => !v).length;
  const t = document.createElement('div');
  t.innerHTML = sbTrack(F, sk, en, en ? `${nm(opp)}’s fleet · ${left} afloat` : `Your fleet · ${left} afloat`);
  const n = t.firstElementChild;
  if (n) tr.replaceWith(n);
}
function sbMarkWin(g, q, o) {
  if (!q || !q.length || !g || !g.fleet) return;
  const last = q[q.length - 1];
  if (!last.ship) return;
  if (o.by === me) {
    const F = g.fleet[other(me)] || [],
      sh = { ...((g.shots && g.shots[me]) || {}) };
    q.forEach(x => {
      sh[x.i] = x.hit ? 1 : 0;
    });
    if (F.length && sbSunk(F, sh).every(Boolean)) last.win = true;
  } else {
    const F = g.fleet[me] || [],
      sh = { ...((g.shots && g.shots[o.by]) || {}) };
    if (g.status === 'done' && F.length && sbSunk(F, sh).every(Boolean)) last.win = true;
  }
}
/* placement: ships glide / turn into their new spots */
function sbFlipRun(Q) {
  const f = ui.g.fleet;
  if (!Q || !Q.old || !f) return;
  const bb = c => {
    const h = sbHoriz(c),
      r = Math.floor(c[0] / SB_N),
      cc = c[0] % SB_N;
    return { h, cx: cc * 10 + (h ? c.length * 5 : 5), cy: r * 10 + (h ? 5 : c.length * 5) };
  };
  f.forEach((s, k) => {
    const o = Q.old[k],
      el = document.getElementById('sbship-' + k);
    if (!o || !el) return;
    if (Q.nope === k) {
      sbNudge(el, 1.6);
      return;
    }
    if (GN_RM) return;
    const A = bb(o),
      B = bb(s);
    let dx = A.cx - B.cx,
      dy = A.cy - B.cy;
    const dr = Q.drop && Q.drop.k === k;
    if (dr) {
      dx += Q.drop.dx;
      dy += Q.drop.dy;
    }
    const rot = A.h !== B.h ? (A.h ? 90 : -90) : 0;
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && !rot) return;
    try {
      el.style.transformOrigin = `${B.cx}px ${B.cy}px`;
      el.animate(
        [
          { transform: `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) rotate(${rot}deg)` },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ],
        {
          duration: dr ? 170 : rot ? 210 : 260,
          easing: dr ? 'cubic-bezier(.2,.9,.3,1.2)' : 'cubic-bezier(.25,.85,.3,1.08)',
        },
      );
    } catch (e) {
      report(e);
    }
  });
}
(() => {
  const T = G.battle;
  if (!T) return;
  T.morph = true;
  T.resume = true;
  T.ownSent = true;
  T.fastRes = true;
  T.resBeat = 60;
  T.holdDing = g => {
    try {
      return route.screen === 'game' && route.id === g.id && (!!ui.g.rp || !!(SB_FX.run && SB_FX.run.gid === g.id));
    } catch (_) {
      return false;
    }
  };
  T.resQuiet = g => {
    try {
      return g.winner === me && ui.g.sbWinFx === g.id;
    } catch (_) {
      return false;
    }
  };
  /* shot start: mark the winning shot; a replay that hands me the turn dings when it ends (not when the move arrives) */
  around(sbFxStart, (next, g, q, o) => {
    o = o || {};
    try {
      sbMarkWin(g, q, o);
    } catch (e) {
      report(e);
    }
    if (o.by && o.by !== me) {
      const od = o.onDone;
      o.onDone = function () {
        const r = od ? od.apply(this, arguments) : undefined;
        try {
          const gg = cur();
          if (gg && gg.id === g.id && gg.status === 'active' && gg.turn === me)
            setTimeout(() => {
              gnSfx('ding');
            }, 60);
        } catch (e) {
          report(e);
        }
        return r;
      };
    }
    return next(g, q, o);
  });
  /* impact: fleet strip now; the winning bomb gets the reward in its own frame */
  around(sbFxLand, (next, r, s, L) => {
    const it = (r && r.q && r.q[r.k]) || {},
      win = !!it.win;
    if (win && !GN_RM) r.last = performance.now() + 110;
    if (win)
      try {
        const b = s.P && s.P.bx;
        if (b && b.g)
          b.g.setAttribute('transform', (b.g.getAttribute('transform') || '').replace(/scale\([^)]*\)/, 'scale(1.45)'));
      } catch (e) {
        report(e);
      }
    const x = next(r, s, L);
    if (s && s.ship)
      try {
        sbTrackNow(r);
      } catch (e) {
        report(e);
      }
    if (win) {
      try {
        const g = cur();
        ui.g.sbWinFx = g && g.id;
      } catch (e) {
        report(e);
      }
      if (r.o.by === me) {
        try {
          const fx = L && L.fx;
          if (fx && !GN_RM) {
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            c.setAttribute('cx', s.tx);
            c.setAttribute('cy', s.ty);
            c.setAttribute('r', '26');
            c.setAttribute('fill', 'url(#sbFlash)');
            c.setAttribute('opacity', '0');
            c.style.transformBox = 'fill-box';
            c.style.transformOrigin = 'center';
            fx.appendChild(c);
            try {
              c.animate(
                [
                  { opacity: 0, transform: 'scale(.35)' },
                  { opacity: 0.95, transform: 'scale(.85)', offset: 0.3 },
                  { opacity: 0, transform: 'scale(1.2)' },
                ],
                { duration: 380, easing: 'ease-out' },
              );
            } catch (e) {
              report(e);
            }
            setTimeout(() => c.remove(), 400);
          }
        } catch (e) {
          report(e);
        }
        setTimeout(() => {
          gnSfx('win');
          gnConfetti();
          const cs = document.querySelectorAll('body>canvas.gnconf');
          const c = cs[cs.length - 1];
          if (c) c.style.zIndex = '9980';
        }, 150);
      }
    }
    return x;
  });
  /* the view: remember what was on screen so a change of sea can slide */
  const v0 = T.view;
  T.view = function (g) {
    const sea = document.getElementById('sea-main'),
      wasFog = sea ? sea.classList.contains('fog') : null,
      same = sea && ui.g.sbVid === g.id && ui.g.sbVst !== 'setup';
    const h = v0.apply(this, arguments);
    try {
      if (same && g.status !== 'setup' && !GN_RM) {
        const willFog = h.indexOf('class="sb-sea gp16 fog"') >= 0;
        if (willFog !== wasFog) ui.g.sbSlide = { dir: willFog ? 1 : -1, fog: wasFog };
      }
    } catch (e) {
      report(e);
    }
    ui.g.sbVid = g.id;
    ui.g.sbVst = g.status;
    return h;
  };
  const af = T.after;
  T.after = function (g) {
    const r = af.apply(this, arguments);
    const sea = document.getElementById('sea-main');
    if (!sea) return r;
    try {
      const w = sea.querySelector('.sb-gridwrap'),
        sv = w && w.querySelector('svg.sb-svg');
      sbFit2(sea, w, sv);
      /* slide between the seas */
      const sl = ui.g.sbSlide;
      ui.g.sbSlide = null;
      if (sl && w && sv && sv.animate) {
        /* the new sea swims in from the side of the button */
        const D = 250,
          E = 'cubic-bezier(.22,.8,.3,1)',
          W = Math.max(200, w.clientWidth);
        const sbDX = performance.now() - (ui.g.sbUserTab || 0) < 600 ? -sl.dir * W * 0.3 : 0;
        sv.animate(
          [
            { transform: `translateX(${sbDX.toFixed(0)}px)`, opacity: 0.55 },
            { transform: 'translateX(0)', opacity: 1 },
          ],
          { duration: D, easing: E },
        );
        const fog = sea.querySelector('.sb-fog');
        if (fog) fog.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: D, easing: 'ease-out' });
        else if (sl.fog) {
          const f2 = document.createElement('div');
          f2.className = 'sb-fog';
          f2.setAttribute('aria-hidden', 'true');
          sea.insertBefore(f2, sea.firstChild);
          const a2 = f2.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D, easing: 'ease-in', fill: 'forwards' });
          a2.onfinish = () => f2.remove();
          setTimeout(() => {
            if (f2.isConnected) f2.remove();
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
        const key = [...pr.children].map(b => (b.dataset.act || b.className) + ':' + b.textContent).join('|');
        if (ui.g.sbPK != null && key !== ui.g.sbPK && key && !GN_RM && !pr.querySelector('.sb-pill.fire.in'))
          [...pr.children].forEach(b => {
            if (b.classList.contains('fire')) return;
            try {
              b.animate(
                [
                  { opacity: 0, transform: 'translateY(8px) scale(.94)' },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' },
              );
            } catch (e) {
              report(e);
            }
          });
        ui.g.sbPK = key;
      }
      /* placement */
      if (g.status === 'setup') {
        const Q = ui.g.sbFlipQ;
        ui.g.sbFlipQ = null;
        if (Q) sbFlipRun(Q);
        sbSayApply();
      }
      /* the game goes live */
      const st = ui.g.sbSt;
      ui.g.sbSt = g.id + ':' + g.status;
      if (st === g.id + ':setup' && g.status === 'active') {
        if (g.turn === me) {
          gnSfx('ding');
          const p = sea.querySelector('.sb-pill.pick');
          if (p && p.animate && !GN_RM)
            p.animate(
              [
                { transform: 'scale(.6)', opacity: 0 },
                { transform: 'scale(1.08)', opacity: 1, offset: 0.6 },
                { transform: 'scale(1)', opacity: 1 },
              ],
              { duration: 420, easing: 'ease-out' },
            );
        } else {
          gnFx('pop', { vol: 0.7 });
        }
      }
      /* the end: the card first, then the box + Rematch */
      if (g.status === 'done' && !ui.g.sbEndW && sbCardPending(g)) {
        const id = g.id,
          t0 = performance.now();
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
          if (T.busy() || ui.g.rp) return;
          if ((!up && seen) || ui.g.sbEnd0 === c.id || (!seen && performance.now() - t0 > 9000)) {
            clearInterval(ui.g.sbEndW);
            ui.g.sbEndW = 0;
            ui.g.sbEndShow = 1;
            if (!drag) render();
          }
        }, 200);
      }
      /* reload or re-entry: the aimed square comes back */
      if (!ui.g.sbAimR && g.status === 'active') {
        ui.g.sbAimR = 1;
        try {
          const v = JSON.parse(Visit.get('gn-sb-aim') || 'null');
          if (
            v &&
            v.id === g.id &&
            ui.g.aim == null &&
            g.turn === me &&
            !T.busy() &&
            !ui.g.rp &&
            !((g.shots[me] || {})[v.i] != null)
          ) {
            const el = sea.querySelector('[data-act=battle-aim][data-i="' + v.i + '"]');
            if (el) {
              ui.g.aim = v.i;
              if (!sbAimFast(v.i)) setTimeout(render, 0);
            }
          }
        } catch (e) {
          report(e);
        }
      }
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  const a0 = T.act;
  T.act = async function (a, t, g) {
    const busy = T.busy();
    if (a === 'battle-shuffle') {
      ui.g.sbFlipQ = { old: ui.g.fleet && ui.g.fleet.map(s => s.slice()) };
      sbSfx('shuffle');
    } else if (a === 'battle-skip') sbSfx('skip');
    else if (a === 'battle-gear') sbSfx('gear');
    else if (a === 'battle-pref') sbSfx('tog');
    else if (a === 'battle-tab') {
      if (busy) {
        try {
          window.seaBattleToken && seaBattleToken();
        } catch (e) {
          report(e);
        }
        return;
      }
      if (t && t.dataset.t && !document.querySelector('#sea-main' + (t.dataset.t === 'them' ? '.fog' : ':not(.fog)')))
        sbSfx('sea');
    } else if (a === 'battle-ready') ui.g.sbReadyT = performance.now();
    else if (a === 'battle-fire' && busy) {
      try {
        window.seaBattleToken && seaBattleToken();
      } catch (e) {
        report(e);
      }
      sbNudge(t && t.closest ? t.closest('.sb-pill') : null, 5);
      return;
    }
    if ((a === 'battle-helpx' || a === 'battle-gearx') && !GN_RM) {
      const sh = document.querySelector('#view .sb-helpsh'),
        dm = document.querySelector('#view .sb-dim');
      if (sh && !sh.__out) {
        sh.__out = 1;
        if (a === 'battle-gearx') sbSfx('done');
        try {
          const y = sh.__dy || 0;
          sh.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(105%)' }], {
            duration: 190,
            easing: 'cubic-bezier(.4,0,1,1)',
            fill: 'forwards',
          });
          if (dm) dm.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, fill: 'forwards' });
        } catch (e) {
          report(e);
        }
        await new Promise(res => setTimeout(res, 185));
      }
    } else if (a === 'battle-gearx') sbSfx('done');
    const fire = a === 'battle-fire' && ui.g.aim != null && g && g.turn === me;
    const res = a0.apply(this, [a, t, g]);
    if (a === 'battle-aim' && ui.g.aim != null && g) Visit.set('gn-sb-aim', JSON.stringify({ id: g.id, i: ui.g.aim }));
    if (fire) {
      Visit.remove('gn-sb-aim');
      const fb = document.querySelector('#view .sb-pill.fire.fired');
      if (fb && fb.animate && !GN_RM)
        try {
          {
            const an = fb.animate(
              [
                { opacity: 1, transform: 'scale(1)' },
                { opacity: 0, transform: 'scale(.6)' },
              ],
              { duration: 200, delay: 210, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' },
            );
            an.id = 'sbout';
          }
        } catch (e) {
          report(e);
        }
    }
    return res;
  };
  /* every other tap on the sea that does nothing gets an answer */
  let dn = null;
  document.addEventListener(
    'pointerdown',
    e => {
      const sv = e.target && e.target.closest && e.target.closest('#sea-main svg.sb-svg:not(.sb-ghost)');
      dn = sv
        ? {
            x: e.clientX,
            y: e.clientY,
            sv,
            fog: !!sv.closest('#sea-main.fog'),
            aim: !!e.target.closest('[data-act=battle-aim]'),
            ship: !!e.target.closest('[data-sbship]'),
          }
        : null;
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointerup',
    e => {
      const d = dn;
      dn = null;
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      const g = cur();
      if (!g || g.type !== 'battle' || route.screen !== 'game' || g.status === 'done') return;
      if (g.status === 'setup') {
        if (!d.ship && !sbDrag && d.sv.classList.contains('sb-place')) {
          gnFx('tok', { vol: 0.6 });
        }
        return;
      }
      const mine = g.status === 'active' && g.turn === me && !T.busy() && !ui.g.rp;
      if (d.aim) return;
      if (mine && d.fog) return;
      if (T.busy() && g.turn === me && d.fog && !ui.g.rp) return;
      try {
        window.seaBattleToken && seaBattleToken();
      } catch (e) {
        report(e);
      }
      sbNudge(d.sv, 2.5);
      if (mine && !d.fog) {
        const p = document.querySelector('#sea-main .sb-pill.pick');
        if (p && p.animate && !GN_RM)
          p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], {
            duration: 260,
            easing: 'ease-out',
          });
      }
    },
    { capture: true, passive: true },
  );
  /* help / settings sheets: swipe down to close (from the top strip), like the X */
  let sw = null;
  document.addEventListener(
    'pointerdown',
    e => {
      const sh = e.target && e.target.closest && e.target.closest('#view .sb-helpsh');
      if (!sh || e.target.closest('button,[data-act]')) return;
      const r = sh.getBoundingClientRect();
      if (e.clientY - r.top > 60 || sh.scrollTop > 0) return;
      sw = { sh, y: e.clientY, id: e.pointerId, t: performance.now(), dy: 0 };
      sh.setPointerCapture(e.pointerId);
    },
    { capture: true },
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!sw || e.pointerId !== sw.id) return;
      sw.dy = Math.max(0, e.clientY - sw.y);
      sw.sh.style.transform = `translateY(${sw.dy}px)`;
      sw.sh.__dy = sw.dy;
    },
    { passive: true },
  );
  const swEnd = e => {
    if (!sw || (e && e.pointerId !== sw.id)) return;
    const s = sw;
    sw = null;
    const v = s.dy / Math.max(1, performance.now() - s.t);
    if (s.dy > 70 || (s.dy > 24 && v > 0.45)) {
      const x = s.sh.querySelector('[data-act=battle-helpx],[data-act=battle-gearx]');
      const g = cur();
      if (x && g) T.act(x.dataset.act, x, g);
    } else {
      const y = s.dy;
      s.sh.style.transform = '';
      s.sh.__dy = 0;
      try {
        s.sh.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0)' }], {
          duration: 180,
          easing: 'cubic-bezier(.2,.9,.3,1.2)',
        });
      } catch (e) {
        report(e);
      }
    }
  };
  document.addEventListener('pointerup', swEnd);
  document.addEventListener('pointercancel', swEnd);
  /*
   * Rematch / Join / Open rematch use the shell's staged open: a sea-blue cover slides in on the tap
   * frame and the new placement screen is built under it a piece per frame (it was one 176-217 ms
   * task at 4x CPU)
   */
  setTimeout(() => {
    if (window.StagedOpen) {
      T.stage = {
        n: 2,
        bg: 'linear-gradient(90deg,#1A6EB1 0,#2380CC 11%,#2B89DC 50%,#2380CC 89%,#1A6EB1 100%) #2380CC',
        steps: [
          (g, R) => {
            if (R.aft) {
              R.aft = 0;
              try {
                if (g && g.type === 'battle' && document.getElementById('sea-main')) T.after(g);
              } catch (e) {
                console.error(e);
              }
            }
          },
        ],
      };
      const afS = T.after;
      T.after = function (g) {
        try {
          const R = StagedOpen.run;
          if (R && R.inGo && R.k === 'battle') {
            R.aft = 1;
            return;
          }
        } catch (e) {
          report(e);
        }
        return afS.apply(this, arguments);
      };
      document.addEventListener(
        'click',
        e => {
          const t = e.target && e.target.closest && e.target.closest('[data-act]');
          if (!t || t.disabled) return;
          const a = t.dataset.act;
          const g = cur();
          if (!g || g.type !== 'battle' || route.screen !== 'game') return;
          if (
            (a === 'rematch' && t.closest('body>.chres')) ||
            (a === 'battle-again' && t.closest('#view')) ||
            (a === 'open' && t.closest('#view') && t.dataset.id && t.dataset.id !== g.id)
          )
            StagedOpen.begin('battle', true);
        },
        true,
      );
    }
  }, 0);
})();
