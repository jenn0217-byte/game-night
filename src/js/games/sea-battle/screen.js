/* Sea Battle: the screen and its buttons */
G.battle = {
  title: 'Sea Battle',
  busy: () => !!SB_FX.run,
  blurb: 'Hide your fleet and hunt theirs.',
  modal() {
    const o = ui.opt.battle || (ui.opt.battle = { n: 10 });
    sbSet(o.n);
    return `<h2>New Sea Battle</h2><div class="field"><span class="lbl">Sea</span>${optChips(
      'battle',
      'n',
      [
        [10, '10×10'],
        [9, '9×9'],
        [8, '8×8'],
      ],
      o.n,
      true,
    )}</div><p class="sub">Hide your ${SB_SIZES.length} ships, then take turns firing at each other’s sea. A hit fires again. First to sink the whole fleet wins.</p><div class="sb-mfleet">${sbTrack(
      SB_SIZES.map(L => sbCells(0, 0, L, true)),
      SB_SIZES.map(() => false),
      false,
      'Your fleet',
    )}</div>${startRow('battle')}`;
  },
  async start(n) {
    const N = +(n || (ui.opt.battle && ui.opt.battle.n) || 10);
    await create(
      base('battle', {
        v2: true,
        n: N,
        status: 'setup',
        fleet: { p1: null, p2: null },
        shots: { p1: {}, p2: {} },
        turn: me,
        last: null,
      }),
    );
  },
  myMove(g) {
    if (g.status === 'setup') return !(g.fleet && g.fleet[me]);
    return g.status === 'active' && g.turn === me;
  },
  sub(g) {
    if (g.status === 'setup') return 'Placing fleets';
    const of = g.fleet[other(me)] || [],
      s = sbSunk(of, g.shots[me] || {}).filter(Boolean).length;
    return `You’ve sunk ${s} of ${of.length}`;
  },
  view(g) {
    const opp = other(me);
    sbSet(g.n || 10);
    if (ui.g.fleet && ui.g.fleetN !== SB_N) ui.g.fleet = null;
    if (!g.v2)
      return `${head('Sea Battle')}<div class="panel"><p class="sub" style="margin:0">This game was started before the update.</p><div class="row"><button class="btn" data-act="battle-again">Play again</button></div></div>`;
    const helpS = ui.g.help ? sbHelp() : ui.g.gear ? sbGear() : '';
    if (g.status === 'setup') {
      if (!sbSeenGet(g))
        sbSeenSet(g, []); /* a phone that saw the setup replays every shot of the first turn, not only the last one */
      if (g.fleet && g.fleet[me]) {
        const mf = g.fleet[me];
        return `${head('Sea Battle')}${sbSea(sbOcean({ ships: mf }), {
          box: 'Waiting for opponent...',
          track: sbTrack(
            mf,
            mf.map(() => false),
            false,
            'Your fleet is ready',
          ),
        })}${helpS}`;
      }
      const f = ui.g.fleet || ((ui.g.fleet = sbFleet()), (ui.g.fleetN = SB_N), ui.g.fleet);

      return `${head('Sea Battle')}${sbSea(sbOcean({ ships: f, place: true }), {
        title: sbHint(),
        track: sbTrack(
          f,
          f.map(() => false),
          false,
          'Your fleet',
        ),
        pills: `<button class="sb-shuf" data-act="battle-shuffle" aria-label="Shuffle">${SB_SHUF}</button><button class="sb-pill go" data-act="battle-ready">START</button>`,
      })}${helpS}`;
    }
    const myShots = g.shots[me] || {},
      theirShots = g.shots[opp] || {},
      oppF = g.fleet[opp] || [],
      myF = g.fleet[me] || [];
    /* replay any of their shots this phone hasn't shown yet (queued here, played by after) */
    const theirKeys = Object.keys(theirShots).map(Number);
    let seen = sbSeenGet(g);
    if (!seen) {
      seen = theirKeys.filter(i => !(g.last && g.last.by === opp && g.last.i === i));
      sbSeenSet(g, seen);
    }
    if (!ui.g.rp && !SB_FX.run) {
      const ss = new Set(seen),
        q = theirKeys.filter(i => !ss.has(i));
      if (q.length) {
        const li = g.last && g.last.by === opp ? g.last.i : -1;
        q.sort((a, b) => (a === li) - (b === li) || a - b);
        ui.g.rp = { q, start: true };
        ui.g.aim = null;
      }
    }
    const rp = ui.g.rp,
      fx = SB_FX.run && SB_FX.run.gid === g.id ? SB_FX.run : null;
    const can = g.status === 'active' && g.turn === me && !rp && !fx;
    const tab =
      rp || (fx && fx.o.by === opp) ? 'mine' : fx ? 'them' : ui.g.tab || (can || g.status === 'done' ? 'them' : 'mine');
    let ocean;
    const hideQ = rp ? new Set(rp.q) : fx ? new Set(fx.q.slice(fx.k).map(s => s.i)) : null;
    const seenT = { ...theirShots },
      seenM = { ...myShots };
    if (hideQ) {
      const by = rp || (fx && fx.o.by === opp) ? seenT : seenM;
      hideQ.forEach(i => delete by[i]);
    }
    const mLeft = sbSunk(myF, seenT).filter(v => !v).length,
      oLeft = sbSunk(oppF, seenM).filter(v => !v).length;
    const left = s => s.filter(v => !v).length;
    let track = '';
    if (tab === 'them') {
      const vis = { ...myShots };
      if (hideQ) hideQ.forEach(i => delete vis[i]);
      const sk = sbSunk(oppF, vis),
        over = g.status === 'done';
      const shown = oppF.filter((_, k) => sk[k] || over);
      const ssk = shown.map(s => s.every(c => vis[c] === 1));
      ocean = sbOcean({
        ships: shown,
        sunk: ssk,
        fade: over ? ssk.map(v => !v) : null,
        autoDots: true,
        shots: vis,
        aim: can ? (ui.g.aim ?? -1) : -1,
        act: can ? 'battle-aim' : null,
      });
      track = sbTrack(oppF, sk, true, `${nm(opp)}’s fleet · ${left(sk)} afloat`);
    } else {
      const vis = { ...theirShots };
      if (hideQ) hideQ.forEach(i => delete vis[i]);
      const sk = sbSunk(myF, vis);
      ocean = sbOcean({ ships: myF, sunk: sk, shots: vis });
      track = sbTrack(myF, sk, false, `Your fleet · ${left(sk)} afloat`);
    }
    const done = g.status === 'done' && !rp && !fx;
    const sent = ui.g.sbSent && Date.now() - ui.g.sbSent < 900 && !can;
    const cap = done
      ? g.winner === me
        ? 'You won!'
        : 'You lost'
      : rp || fx
        ? tab === 'mine'
          ? `${esc(nameOf(opp).toUpperCase())} FIRES AT YOU`
          : 'Firing…'
        : can
          ? tab === 'them'
            ? ui.g.aim != null
              ? 'Your turn: tap Fire'
              : 'Your turn: pick a square'
            : 'Your turn: go to ' + esc(nameOf(opp)) + '’s sea'
          : sent
            ? 'Sent'
            : `${esc(nameOf(opp))}’s turn`;
    const capCls = done ? (g.winner === me ? 'won' : 'lost') : can ? 'go' : sent ? 'sent' : '';

    const bar = '';
    const pills = done
      ? sbEndPill(g)
      : rp || fx
        ? rp || fx.o.by === opp
          ? `<button class="sb-pill ghost" data-act="battle-skip">Skip</button>`
          : ''
        : can && tab === 'them'
          ? ui.g.aim != null
            ? `<button class="sb-pill fire" data-act="battle-fire">${sbPref('coords') ? `Fire at ${sbCoord(ui.g.aim)}!` : 'Fire!'}</button>`
            : `<button class="sb-pill pick" data-act="battle-fire" aria-disabled="true">Choose your target.</button>`
          : can
            ? `<button class="sb-pill pick" data-act="battle-tab" data-t="them">Choose your target.</button>`
            : '';

    let msg = '';
    const owner = tab === 'them' ? opp : me,
      sw = rp || fx ? null : tab === 'them' ? 'mine' : 'them',
      swl = tab === 'them' ? `Show your fleet (${mLeft} left)` : `Show ${nm(opp)}’s sea (${oLeft} left)`;
    const box = done
      ? sbEndBox(g)
      : sent
        ? 'DONE ✓'
        : !can && !rp && !fx && g.status === 'active'
          ? 'Waiting for opponent...'
          : '';
    const capS = done ? '' : rp || fx ? cap : '';
    return `${head('Sea Battle')}${sbSea(ocean, { owner, fog: tab === 'them', on: !done && g.turn === owner, switchTo: sw, switchLabel: swl, cap: capS, capCls, box, boxCls: done ? (g.winner === me ? 'won' : 'lost') : sent ? 'sent' : '', duo: true, msg, track, pills })}${bar}${helpS}`;
  },
  after(g) {
    const v = document.getElementById('view'),
      sea = document.getElementById('sea-main');
    if (!sea) return;
    sbSet(g.n || 10);
    if (!window.seaBattleWarmed && g.status === 'active') {
      const gw = () => {
        try {
          sbWarm();
        } catch (e) {
          report(e);
        }
      };
      setTimeout(() => {
        if (window.requestIdleCallback) requestIdleCallback(gw, { timeout: 1200 });
        else gw();
      }, 400);
    }
    /* fit by measurement: never 100vh; re-measured on every render (viewport changes re-render through relayout) */
    if (scrollY) scrollTo(0, 0);
    const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
      top = v.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    let h = Math.max(300, Math.floor(vh - top - pb - 8));
    v.style.height = h + 'px';
    let low = 0;
    for (const el of v.children) {
      if (getComputedStyle(el).position === 'fixed') continue;
      low = Math.max(low, el.getBoundingClientRect().bottom);
    }
    const spill = Math.ceil(low - (vh - pb - 4));
    if (spill > 0) {
      h = Math.max(260, h - spill);
      v.style.height = h + 'px';
    }
    const w = sea.querySelector('.sb-gridwrap'),
      sv = w && w.querySelector('svg.sb-svg');
    if (w && sv) {
      const vb = sv.viewBox.baseVal,
        k = vb.height / vb.width,
        r = w.getBoundingClientRect(),
        zw = Math.max(120, Math.min(r.width, r.height / k));
      sv.style.width = zw + 'px';
      sv.style.height = zw * k + 'px';
    }
    if (g.status !== 'active' && g.status !== 'done') return;
    const rp = ui.g.rp;
    if (rp && rp.start && !SB_FX.run) {
      rp.start = false;
      const opp = other(me),
        ts = g.shots[opp] || {},
        myF = g.fleet[me] || [];
      const seenNow = { ...ts };
      rp.q.forEach(i => delete seenNow[i]);
      const sunkBefore = sbSunk(myF, seenNow);
      const q = rp.q.map(i => {
        seenNow[i] = ts[i];
        const sk = sbSunk(myF, seenNow);
        const j = sk.findIndex((x, k) => x && !sunkBefore[k]);
        if (j >= 0) sunkBefore[j] = true;
        return { i, hit: ts[i] === 1, ship: ts[i] === 1 && j >= 0 ? myF[j] : null };
      });
      const gid = g.id;
      sbFxStart(g, q, {
        by: opp,
        sunkText: L => `${nameOf(opp)} sank your ${L}-deck`,
        capText: (k, n) => `${nameOf(opp).toUpperCase()} FIRES AT YOU${n > 1 ? ` · ${k + 1}/${n}` : ''}`,
        onLand: s => {
          const gg = cur();
          if (!gg || gg.id !== gid) return;
          const sv = sbSeenGet(gg) || [];
          if (!sv.includes(s.i)) {
            sv.push(s.i);
            sbSeenSet(gg, sv);
          }
        },
        onDone: () => {
          const h = q.filter(s => s.hit).length,
            m = q.length - h;
          ui.g.rpSum =
            q.length > 1
              ? `${nameOf(opp)} fired ${q.length} shots: ${h} hit${h === 1 ? '' : 's'}, ${m} miss${m === 1 ? '' : 'es'}`
              : '';
          ui.g.rp = null;
          ui.g.tab = undefined;
        },
      });
    }
  },
  async act(a, t, g) {
    if (a === 'battle-start') return this.start();
    if (a === 'battle-again') return this.start(g && g.n);
    if (g) sbSet(g.n || 10);
    if (!g) return;
    if (a === 'battle-shuffle') {
      ui.g.fleet = sbFleet();
      ui.g.fleetN = SB_N;
      render();
      return;
    }
    if (a === 'battle-skip') {
      sbFxStop(true);
      return;
    }
    if (a === 'battle-help') {
      ui.g.help = 1;
      render();
      return;
    }
    if (a === 'battle-helpx') {
      ui.g.help = 0;
      render();
      return;
    }
    if (a === 'battle-gear') {
      ui.g.gear = 1;
      ui.g.help = 0;
      render();
      return;
    }
    if (a === 'battle-gearx') {
      ui.g.gear = 0;
      render();
      return;
    }
    if (a === 'battle-pref') {
      const k = t.dataset.k;
      sbLS('gn-sb-' + k, sbPref(k) ? '0' : '1');
      render();
      return;
    }
    if (a === 'battle-tab') {
      if (SB_FX.run) return;
      ui.g.tab = t.dataset.t;
      render();
      return;
    }
    if (a === 'battle-ready') {
      const f = ui.g.fleet && ui.g.fleetN === SB_N ? ui.g.fleet : sbFleet();
      sbLS('gn-sb-hint', '1');
      const patch = { fleet: { [me]: f } };
      if (g.fleet && g.fleet[other(me)]) patch.status = 'active';
      await upd(g, patch);
      return;
    }
    if (SB_FX.run) return;
    if (a === 'battle-aim') {
      ui.g.aim = +t.dataset.i;
      ui.g.rpSum = '';
      navigator.vibrate(8);
      if (!sbAimFast(ui.g.aim)) render();
      return;
    }
    if (a === 'battle-fire' && ui.g.aim == null) return;
    if (a === 'battle-fire' && g.turn === me && g.status === 'active' && ui.g.aim != null) {
      const i = ui.g.aim,
        opp = other(me),
        oppF = g.fleet[opp];
      ui.g.aim = null;
      if ((g.shots[me] || {})[i] != null) return;
      const hit = oppF.some(s => s.includes(i)),
        shots = { ...(g.shots[me] || {}), [i]: hit ? 1 : 0 },
        sunk = sbSunk(oppF, shots),
        wasSunk = sbSunk(oppF, g.shots[me] || {});
      const k = sunk.findIndex((v, j) => v && !wasSunk[j]),
        coord = sbCoord(i);
      const msg = hit
        ? k >= 0
          ? `${nameOf(me)} sank a ${oppF[k].length}-deck ship at ${coord}!`
          : `${nameOf(me)}: ${coord} hit! Fire again`
        : `${nameOf(me)}: ${coord} miss`;
      const patch = { shots: { [me]: { [i]: hit ? 1 : 0 } }, turn: hit ? me : opp, last: { by: me, i, msg } };
      if (sunk.every(Boolean)) {
        patch.status = 'done';
        patch.winner = me;
      }
      /* the jet flies now; the store updates underneath (render is deferred until the bomb lands) */
      const xh = document.querySelector('#sea-main .xhair');
      if (xh) xh.classList.add('lock');
      const fb = document.querySelector('#view .sb-pill.fire');
      if (fb) {
        fb.setAttribute('aria-disabled', 'true');
        fb.classList.remove('in');
        fb.classList.add('busy', 'fired');
      }
      sbFxStart(g, [{ i, hit, ship: k >= 0 ? oppF[k] : null }], {
        by: me,
        autoDots: true,
        sunkText: L => `You sank a ${L}-deck ship`,
        capText: () => `FIRING AT ${coord}`,
        onDone: () => {
          if (!hit) ui.g.sbSent = Date.now();
          ui.g.tab = hit ? 'them' : undefined;
          if (!hit)
            setTimeout(() => {
              if (cur() && cur().id === g.id && !drag) render();
            }, 950);
        },
      });
      await upd(g, patch);
    }
  },
};
/* Sea Battle: buffered aim during your own shot, answers for blocked taps */
(() => {
  const T = G.battle;
  if (!T) return;
  const shake = (el, amp, px) => {
    if (!el || !el.animate || GN_RM) return;
    const u = px ? 'px' : '';
    try {
      el.animate(
        [
          { transform: 'translate(0,0)' },
          { transform: `translate(${-amp}${u},0)` },
          { transform: `translate(${amp * 0.6}${u},0)` },
          { transform: `translate(${-amp * 0.3}${u},0)` },
          { transform: 'translate(0,0)' },
        ],
        { duration: 360, easing: 'ease-out' },
      );
    } catch (e) {
      report(e);
    }
  };
  const tok = () => {
    gnFx('tok');
    navigator.vibrate(8);
  };
  window.seaBattleToken = tok;
  const a0 = T.act;
  let fromUp = false,
    upT = 0;
  T.act = async function (a, t, g) {
    if (a === 'battle-aim' && !fromUp && performance.now() - upT < 700) return;
    try {
      if (g && g.type === 'battle' && T.busy() && a === 'battle-aim' && g.turn === me && g.status === 'active') {
        ui.g.aimQ = +t.dataset.i;
        gnFx('tick');
        return;
      }
    } catch (e) {
      report(e);
    }
    try {
      if (g && g.type === 'battle' && T.busy() && a === 'battle-aim') {
        tok();
        return;
      }
    } catch (e) {
      report(e);
    }
    if (a === 'battle-fire' && ui.g.aim == null && !T.busy()) {
      tok();
      shake(t && t.closest ? t.closest('.sb-pill') : null, 6, true);
      return;
    }
    return a0.apply(this, arguments);
  };
  const af = T.after;
  T.after = function (g) {
    const r = af.apply(this, arguments);
    try {
      if (g.status === 'setup' && g.fleet && g.fleet.p1 && g.fleet.p2 && ui.g.sbGo !== g.id) {
        ui.g.sbGo = g.id;
        store.update(g.id, { status: 'active' });
      }
    } catch (e) {
      report(e);
    }
    try {
      const q = ui.g.aimQ;
      if (q != null && !T.busy() && !ui.g.rp && g.status === 'active' && g.turn === me) {
        ui.g.aimQ = null;
        const sh = (g.shots && g.shots[me]) || {};
        if (sh[q] == null && document.querySelector('#sea-main [data-act=battle-aim][data-i="' + q + '"]')) {
          ui.g.aim = q;
          if (!sbAimFast(q)) render();
        }
      } else if (q != null && (g.status !== 'active' || g.turn !== me)) ui.g.aimQ = null;
    } catch (e) {
      report(e);
    }
    return r;
  };
  /* d: the result card waits for the last bomb (yours, or theirs in the replay) to land and the sinking to play out */
  let lastBusy = 0;
  setTimeout(() => {
    const prev = window.holdResultCard;
    window.holdResultCard = g => {
      if (g && g.type === 'battle') {
        try {
          if (route.screen === 'game' && route.id === g.id) {
            if (T.busy() || ui.g.rp) {
              lastBusy = performance.now();
              return true;
            }
            return performance.now() - lastBusy < sbTail(g);
          }
        } catch (e) {
          report(e);
        }
        return false;
      }
      return prev ? prev(g) : false;
    };
  }, 0);
  let down = null;
  const aimAt = el => {
    try {
      const g = cur();
      if (g && g.type === 'battle') {
        fromUp = true;
        upT = performance.now();
        T.act('battle-aim', el, g);
      }
    } catch (_) {
    } finally {
      fromUp = false;
    }
  };
  document.addEventListener(
    'pointerdown',
    e => {
      const sv = sbDownSv(e);
      down = sv
        ? {
            x: e.clientX,
            y: e.clientY,
            sv,
            id: e.pointerId,
            aim: sbAimUnder(sv, e.clientX, e.clientY),
            m: null,
            cur: -1,
          }
        : null;
      if (down && down.aim) {
        const d = down;
        d.cur = +d.aim.dataset.i;
        try {
          const m = sv.getScreenCTM();
          d.m = m && m.inverse();
        } catch (e) {
          report(e);
        }
        aimAt(d.aim);
      }
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointermove',
    e => {
      const d = down;
      if (!d || !d.aim || !d.m || e.pointerId !== d.id) return;
      const p = sbFinalPt(d.sv, e.clientX, e.clientY);
      const c = Math.floor(p.x / 10),
        r = Math.floor(p.y / 10);
      if (c < 0 || r < 0 || c >= SB_N || r >= SB_N) return;
      const i = r * SB_N + c;
      if (i === d.cur) return;
      const el = d.sv.querySelector('[data-act=battle-aim][data-i="' + i + '"]');
      if (!el) return;
      d.cur = i;
      aimAt(el);
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointerup',
    e => {
      const d = down;
      down = null;
      if (d && d.aim) {
        upT = performance.now();
        return;
      }
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      const g = cur();
      if (!g || g.type !== 'battle' || g.status !== 'active' || g.turn !== me || T.busy() || ui.g.rp) return;
      const m = d.sv.getScreenCTM();
      if (!m) return;
      const pt = d.sv.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(m.inverse());
      const c = Math.floor(p.x / 10),
        r = Math.floor(p.y / 10);
      if (c < 0 || r < 0 || c >= SB_N || r >= SB_N) return;
      const i = r * SB_N + c;
      if (d.sv.querySelector('[data-act=battle-aim][data-i="' + i + '"]')) return;
      tok();
      shake(d.sv.querySelector('.sb-marks [data-m="' + i + '"]'), 1.2, false);
    },
    { capture: true, passive: true },
  );
})();
