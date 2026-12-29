/* Sea Battle: the screen and its buttons */
G.battle = {
  title: 'Sea Battle',
  busy: () => !!SB_FX.run,
  blurb: 'Hide your fleet and hunt theirs.',
  modal() {
    const battle = ui.opt.battle || (ui.opt.battle = { n: 10 });
    sbSet(battle.n);
    return `<h2>New Sea Battle</h2><div class="field"><span class="lbl">Sea</span>${optChips(
      'battle',
      'n',
      [
        [10, '10×10'],
        [9, '9×9'],
        [8, '8×8'],
      ],
      battle.n,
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
  myMove(game) {
    if (game.status === 'setup') return !(game.fleet && game.fleet[me]);
    return game.status === 'active' && game.turn === me;
  },
  sub(game) {
    if (game.status === 'setup') return 'Placing fleets';
    const of = game.fleet[other(me)] || [],
      count = sbSunk(of, game.shots[me] || {}).filter(Boolean).length;
    return `You’ve sunk ${count} of ${of.length}`;
  },
  view(game) {
    const opp = other(me);
    sbSet(game.n || 10);
    if (ui.g.fleet && ui.g.fleetN !== SB_N) ui.g.fleet = null;
    if (!game.v2)
      return `${head('Sea Battle')}<div class="panel"><p class="sub" style="margin:0">This game was started before the update.</p><div class="row"><button class="btn" data-act="battle-again">Play again</button></div></div>`;
    const helpS = ui.g.help ? sbHelp() : ui.g.gear ? sbGear() : '';
    if (game.status === 'setup') {
      if (!sbSeenGet(game)) sbSeenSet(game, []); // a phone that saw the setup replays every shot of the first turn, not only the last one
      if (game.fleet && game.fleet[me]) {
        const mf = game.fleet[me];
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
      const fleet = ui.g.fleet || ((ui.g.fleet = sbFleet()), (ui.g.fleetN = SB_N), ui.g.fleet);

      return `${head('Sea Battle')}${sbSea(sbOcean({ ships: fleet, place: true }), {
        title: sbHint(),
        track: sbTrack(
          fleet,
          fleet.map(() => false),
          false,
          'Your fleet',
        ),
        pills: `<button class="sb-shuf" data-act="battle-shuffle" aria-label="Shuffle">${SB_SHUF}</button><button class="sb-pill go" data-act="battle-ready">START</button>`,
      })}${helpS}`;
    }
    const myShots = game.shots[me] || {},
      theirShots = game.shots[opp] || {},
      oppF = game.fleet[opp] || [],
      myF = game.fleet[me] || [];
    /* replay any of their shots this phone hasn't shown yet (queued here, played by after) */
    const theirKeys = Object.keys(theirShots).map(Number);
    let seen = sbSeenGet(game);
    if (!seen) {
      seen = theirKeys.filter(theirKey => !(game.last && game.last.by === opp && game.last.i === theirKey));
      sbSeenSet(game, seen);
    }
    if (!ui.g.rp && !SB_FX.run) {
      const ss = new Set(seen),
        q = theirKeys.filter(theirKey => !ss.has(theirKey));
      if (q.length) {
        const li = game.last && game.last.by === opp ? game.last.i : -1;
        q.sort((a, b) => (a === li) - (b === li) || a - b);
        ui.g.rp = { q, start: true };
        ui.g.aim = null;
      }
    }
    const replay = ui.g.rp,
      fx = SB_FX.run && SB_FX.run.gid === game.id ? SB_FX.run : null;
    const can = game.status === 'active' && game.turn === me && !replay && !fx;
    const tab =
      replay || (fx && fx.o.by === opp)
        ? 'mine'
        : fx
          ? 'them'
          : ui.g.tab || (can || game.status === 'done' ? 'them' : 'mine');
    let ocean;
    const hideQ = replay ? new Set(replay.q) : fx ? new Set(fx.q.slice(fx.k).map(s => s.i)) : null;
    const seenT = { ...theirShots },
      seenM = { ...myShots };
    if (hideQ) {
      const by = replay || (fx && fx.o.by === opp) ? seenT : seenM;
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
        over = game.status === 'done';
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
    const done = game.status === 'done' && !replay && !fx;
    const sent = ui.g.sbSent && Date.now() - ui.g.sbSent < 900 && !can;
    const cap = done
      ? game.winner === me
        ? 'You won!'
        : esc(nameOf(game.winner)) + ' won!'
      : replay || fx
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
    const capCls = done ? (game.winner === me ? 'won' : 'lost') : can ? 'go' : sent ? 'sent' : '';

    const bar = '';
    const pills = done
      ? sbEndPill(game)
      : replay || fx
        ? replay || fx.o.by === opp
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
      sw = replay || fx ? null : tab === 'them' ? 'mine' : 'them',
      swl = tab === 'them' ? `Show your fleet (${mLeft} left)` : `Show ${nm(opp)}’s sea (${oLeft} left)`;
    const box = done
      ? sbEndBox(game)
      : sent
        ? 'DONE ✓'
        : !can && !replay && !fx && game.status === 'active'
          ? 'Waiting for opponent...'
          : '';
    const capS = done ? '' : replay || fx ? cap : '';
    return `${head('Sea Battle')}${sbSea(ocean, { owner, fog: tab === 'them', on: !done && game.turn === owner, switchTo: sw, switchLabel: swl, cap: capS, capCls, box, boxCls: done ? (game.winner === me ? 'won' : 'lost') : sent ? 'sent' : '', duo: true, msg, track, pills })}${bar}${helpS}`;
  },
  after(game) {
    const view = document.getElementById('view'),
      sea = document.getElementById('sea-main');
    if (!sea) return;
    sbSet(game.n || 10);
    if (!window.seaBattleWarmed && game.status === 'active') {
      const gw = () => {
        attempt(() => sbWarm());
      };
      setTimeout(() => {
        if (window.requestIdleCallback) requestIdleCallback(gw, { timeout: 1200 });
        else gw();
      }, 400);
    }
    /* fit by measurement: never 100vh; re-measured on every render (viewport changes re-render through relayout) */
    if (scrollY) scrollTo(0, 0);
    const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
      top = view.getBoundingClientRect().top,
      pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
    let h = Math.max(300, Math.floor(vh - top - pb - 8));
    view.style.height = h + 'px';
    let low = 0;
    for (const child of view.children) {
      if (getComputedStyle(child).position === 'fixed') continue;
      low = Math.max(low, child.getBoundingClientRect().bottom);
    }
    const spill = Math.ceil(low - (vh - pb - 4));
    if (spill > 0) {
      h = Math.max(260, h - spill);
      view.style.height = h + 'px';
    }
    const element = sea.querySelector('.sb-gridwrap'),
      box = element && element.querySelector('svg.sb-svg');
    if (element && box) {
      const vb = box.viewBox.baseVal,
        k = vb.height / vb.width,
        rect = element.getBoundingClientRect(),
        zw = Math.max(120, Math.min(rect.width, rect.height / k));
      box.style.width = zw + 'px';
      box.style.height = zw * k + 'px';
    }
    if (game.status !== 'active' && game.status !== 'done') return;
    const replay = ui.g.rp;
    if (replay && replay.start && !SB_FX.run) {
      replay.start = false;
      const opp = other(me),
        shot = game.shots[opp] || {},
        myF = game.fleet[me] || [];
      const seenNow = { ...shot };
      replay.q.forEach(i => delete seenNow[i]);
      const sunkBefore = sbSunk(myF, seenNow);
      const queue = replay.q.map(i => {
        seenNow[i] = shot[i];
        const sk = sbSunk(myF, seenNow);
        const j = sk.findIndex((x, k) => x && !sunkBefore[k]);
        if (j >= 0) sunkBefore[j] = true;
        return { i, hit: shot[i] === 1, ship: shot[i] === 1 && j >= 0 ? myF[j] : null };
      });
      const gid = game.id;
      sbFxStart(game, queue, {
        by: opp,

        capText: (k, n) => `${nameOf(opp).toUpperCase()} FIRES AT YOU${n > 1 ? ` · ${k + 1}/${n}` : ''}`,
        onLand: s => {
          const game = cur();
          if (!game || game.id !== gid) return;
          const sv = sbSeenGet(game) || [];
          if (!sv.includes(s.i)) {
            sv.push(s.i);
            sbSeenSet(game, sv);
          }
        },
        onDone: () => {
          const count = queue.filter(s => s.hit).length,
            m = queue.length - count;
          ui.g.rpSum =
            queue.length > 1
              ? `${nameOf(opp)} fired ${queue.length} shots: ${count} hit${count === 1 ? '' : 's'}, ${m} miss${m === 1 ? '' : 'es'}`
              : '';
          ui.g.rp = null;
          ui.g.tab = undefined;
        },
      });
    }
  },
  async onTap(action, element, game) {
    if (action === 'battle-start') return this.start();
    if (action === 'battle-again') return this.start(game && game.n);
    if (game) sbSet(game.n || 10);
    if (!game) return;
    if (action === 'battle-shuffle') {
      ui.g.fleet = sbFleet();
      ui.g.fleetN = SB_N;
      render();
      return;
    }
    if (action === 'battle-skip') {
      sbFxStop(true);
      return;
    }
    if (action === 'battle-help') {
      ui.g.help = 1;
      render();
      return;
    }
    if (action === 'battle-helpx') {
      ui.g.help = 0;
      render();
      return;
    }
    if (action === 'battle-gear') {
      ui.g.gear = 1;
      ui.g.help = 0;
      render();
      return;
    }
    if (action === 'battle-gearx') {
      ui.g.gear = 0;
      render();
      return;
    }
    if (action === 'battle-pref') {
      const k = element.dataset.k;
      sbLS('gn-sb-' + k, sbPref(k) ? '0' : '1');
      render();
      return;
    }
    if (action === 'battle-tab') {
      if (SB_FX.run) return;
      ui.g.tab = element.dataset.t;
      render();
      return;
    }
    if (action === 'battle-ready') {
      const f = ui.g.fleet && ui.g.fleetN === SB_N ? ui.g.fleet : sbFleet();
      sbLS('gn-sb-hint', '1');
      const patch = { fleet: { [me]: f } };
      if (game.fleet && game.fleet[other(me)]) patch.status = 'active';
      await upd(game, patch);
      return;
    }
    if (SB_FX.run) return;
    if (action === 'battle-aim') {
      ui.g.aim = +element.dataset.i;

      navigator.vibrate(8);
      if (!sbAimFast(ui.g.aim)) render();
      return;
    }
    if (action === 'battle-fire' && ui.g.aim == null) return;
    if (action === 'battle-fire' && game.turn === me && game.status === 'active' && ui.g.aim != null) {
      const aim = ui.g.aim,
        opp = other(me),
        oppF = game.fleet[opp];
      ui.g.aim = null;
      if ((game.shots[me] || {})[aim] != null) return;
      const hit = oppF.some(s => s.includes(aim)),
        shots = { ...(game.shots[me] || {}), [aim]: hit ? 1 : 0 },
        sunk = sbSunk(oppF, shots),
        wasSunk = sbSunk(oppF, game.shots[me] || {});
      const k = sunk.findIndex((v, j) => v && !wasSunk[j]),
        coord = sbCoord(aim);
      const msg = hit
        ? k >= 0
          ? `${nameOf(me)} sank a ${oppF[k].length}-deck ship at ${coord}!`
          : `${nameOf(me)}: ${coord} hit! Fire again`
        : `${nameOf(me)}: ${coord} miss`;
      const patch = { shots: { [me]: { [aim]: hit ? 1 : 0 } }, turn: hit ? me : opp, last: { by: me, i: aim, msg } };
      if (sunk.every(Boolean)) {
        patch.status = 'done';
        patch.winner = me;
      }
      /* the jet flies now; the store updates underneath (render is deferred until the bomb lands) */
      const element = document.querySelector('#sea-main .xhair');
      if (element) element.classList.add('lock');
      const box = document.querySelector('#view .sb-pill.fire');
      if (box) {
        box.setAttribute('aria-disabled', 'true');
        box.classList.remove('in');
        box.classList.add('busy', 'fired');
      }
      sbFxStart(game, [{ i: aim, hit, ship: k >= 0 ? oppF[k] : null }], {
        by: me,
        autoDots: true,

        capText: () => `FIRING AT ${coord}`,
        onDone: () => {
          if (!hit) ui.g.sbSent = Date.now();
          ui.g.tab = hit ? 'them' : undefined;
          if (!hit)
            setTimeout(() => {
              if (cur() && cur().id === game.id && !drag) render();
            }, 950);
        },
      });
      await upd(game, patch);
    }
  },
};
/* Sea Battle: buffered aim during your own shot, answers for blocked taps */
(() => {
  const battle = G.battle;
  if (!battle) return;
  const shake = (el, amp, px) => {
    if (!el || !el.animate || LESS_MOTION) return;
    const u = px ? 'px' : '';
    attempt(() =>
      el.animate(
        [
          { transform: 'translate(0,0)' },
          { transform: `translate(${-amp}${u},0)` },
          { transform: `translate(${amp * 0.6}${u},0)` },
          { transform: `translate(${-amp * 0.3}${u},0)` },
          { transform: 'translate(0,0)' },
        ],
        { duration: 360, easing: 'ease-out' },
      ),
    );
  };
  const tok = () => {
    playEffect('tok');
    navigator.vibrate(8);
  };
  window.seaBattleToken = tok;

  let fromUp = false,
    upT = 0;
  battle.onAim = async function (a, element, game) {
    if (a === 'battle-aim' && !fromUp && performance.now() - upT < 700) return;
    try {
      if (
        game &&
        game.type === 'battle' &&
        battle.busy() &&
        a === 'battle-aim' &&
        game.turn === me &&
        game.status === 'active'
      ) {
        ui.g.aimQ = +element.dataset.i;
        playEffect('tick');
        return;
      }
    } catch (error) {
      report(error);
    }
    try {
      if (game && game.type === 'battle' && battle.busy() && a === 'battle-aim') {
        tok();
        return;
      }
    } catch (error) {
      report(error);
    }
    if (a === 'battle-fire' && ui.g.aim == null && !battle.busy()) {
      tok();
      shake(element && element.closest ? element.closest('.sb-pill') : null, 6, true);
      return;
    }
    return battle.onTap(...arguments);
  };
  const after = battle.after;
  battle.after = function (game) {
    const r = after.apply(this, arguments);
    attempt(() => {
      if (game.status === 'setup' && game.fleet && game.fleet.p1 && game.fleet.p2 && ui.g.sbGo !== game.id) {
        ui.g.sbGo = game.id;
        store.update(game.id, { status: 'active' });
      }
    });
    attempt(() => {
      const q = ui.g.aimQ;
      if (q != null && !battle.busy() && !ui.g.rp && game.status === 'active' && game.turn === me) {
        ui.g.aimQ = null;
        const shot = (game.shots && game.shots[me]) || {};
        if (shot[q] == null && document.querySelector('#sea-main [data-act=battle-aim][data-i="' + q + '"]')) {
          ui.g.aim = q;
          if (!sbAimFast(q)) render();
        }
      } else if (q != null && (game.status !== 'active' || game.turn !== me)) ui.g.aimQ = null;
    });
    return r;
  };
  /* d: the result card waits for the last bomb (yours, or theirs in the replay) to land and the sinking to play out */
  let lastBusy = 0;
  setTimeout(() => {
    const prev = window.holdResultCard;
    window.holdResultCard = game => {
      if (game && game.type === 'battle') {
        try {
          if (route.screen === 'game' && route.id === game.id) {
            if (battle.busy() || ui.g.rp) {
              lastBusy = performance.now();
              return true;
            }
            return performance.now() - lastBusy < sbTail(game);
          }
        } catch (error) {
          report(error);
        }
        return false;
      }
      return prev ? prev(game) : false;
    };
  }, 0);
  let down = null;
  const aimAt = aim => {
    try {
      const g = cur();
      if (g && g.type === 'battle') {
        fromUp = true;
        upT = performance.now();
        battle.act('battle-aim', aim, g);
      }
    } catch (_) {
    } finally {
      fromUp = false;
    }
  };
  document.addEventListener(
    'pointerdown',
    event => {
      const sv = sbDownSv(event);
      down = sv
        ? {
            x: event.clientX,
            y: event.clientY,
            sv,
            id: event.pointerId,
            aim: sbAimUnder(sv, event.clientX, event.clientY),
            m: null,
            cur: -1,
          }
        : null;
      if (down && down.aim) {
        const d = down;
        d.cur = +d.aim.dataset.i;
        attempt(() => {
          const matrix = sv.getScreenCTM();
          d.m = matrix && matrix.inverse();
        });
        aimAt(d.aim);
      }
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'pointermove',
    event => {
      const d = down;
      if (!d || !d.aim || !d.m || event.pointerId !== d.id) return;
      const p = sbFinalPt(d.sv, event.clientX, event.clientY);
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
    event => {
      const d = down;
      down = null;
      if (d && d.aim) {
        upT = performance.now();
        return;
      }
      if (!d || Math.hypot(event.clientX - d.x, event.clientY - d.y) > 10) return;
      const game = cur();
      if (!game || game.type !== 'battle' || game.status !== 'active' || game.turn !== me || battle.busy() || ui.g.rp)
        return;
      const matrix = d.sv.getScreenCTM();
      if (!matrix) return;
      const point = d.sv.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const p = point.matrixTransform(matrix.inverse());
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
