/* Jenga: the finger and the game */
function towerPoint(event) {
  const rect = towerView.rect || towerView.el.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}
function towerIn(q, point) {
  let ins = false;
  for (let a = 0, b = q.length - 1; a < q.length; b = a++) {
    const xi = q[a][0],
      yi = q[a][1],
      xj = q[b][0],
      yj = q[b][1];
    if (yi > point.y !== yj > point.y && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function towerEdge(q, point) {
  let d = 1e9;
  for (let a = 0, b = q.length - 1; a < q.length; b = a++) {
    const ax = q[b][0],
      ay = q[b][1],
      ex = q[a][0] - ax,
      ey = q[a][1] - ay,
      l = ex * ex + ey * ey || 1,
      progress = Math.max(0, Math.min(1, ((point.x - ax) * ex + (point.y - ay) * ey) / l));
    d = Math.min(d, Math.hypot(ax + ex * progress - point.x, ay + ey * progress - point.y));
  }
  return d;
}
const towerCenter = q => [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
function towerHit(state, point) {
  const hits = state.hits || [];
  let inn = null,
    iq = null;
  for (let k = hits.length - 1; k >= 0 && !inn; k--)
    for (const q of hits[k].polys)
      if (towerIn(q, point)) {
        inn = hits[k];
        iq = q;
        break;
      }
  if (inn && towerEdge(iq, point) >= 6) return inn;
  let best = inn,
    bestDistance = inn ? Math.hypot(towerCenter(iq)[0] - point.x, towerCenter(iq)[1] - point.y) : 1e9;
  for (const hit of hits)
    for (const q of hit.polys) {
      if (!towerIn(q, point) && towerEdge(q, point) > 6) continue;
      const c = towerCenter(q),
        distance = Math.hypot(c[0] - point.x, c[1] - point.y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = hit;
      }
    }
  if (best) return best;
  bestDistance = 26;
  for (const hit of hits) {
    const distance = Math.hypot(hit.c[0] - point.x, hit.c[1] - point.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = hit;
    }
  }
  return best;
}
/*
 * a finger lands: pick the block under it right away (the bracket answers the touch), so the same
 * gesture can carry on into the pull
 */
function towerDown(state, game, p) {
  if (
    !(game.status === 'active' && game.turn === me) ||
    !(state.phase === 'idle' || state.phase === 'sel') ||
    state.remote
  )
    return false;
  const h = towerHit(state, p);
  if (!h) return false;
  if (state.sel && state.sel.lv === h.lv && state.sel.i === h.i) return true;
  if (!canPullBlock(state.tower, h.lv, h.i)) {
    state.ptr.bad = towerLocked(state.tower, h.lv)
      ? 'The top layers are locked'
      : 'That would tip the layer. Pick another';
    return false;
  }
  state.recap = null;
  state.sel = { lv: h.lv, i: h.i, t0: performance.now(), r: towerRiskOf(state.tower, h.lv, h.i, state.moves) };
  state.e = 0;
  state.et = 0;
  state.phase = 'sel';
  state.selPolys = null;
  towerVibrate(8);
  const nx = towerNext(state.tower, h.lv, h.i),
    S0 = towerBaseScale(state),
    S = S0.s0;
  towerPrebuild(state, nx.nt, S, towerView.dpr, false, nx.slot);
  towerPrebuild(state, nx.nt, S, towerView.dpr, false, null);
  towerPrebuild(
    state,
    state.tower,
    S0.fit * 0.75,
    towerView.dpr,
    false,
    null,
    fixedTowerLevels(state.tower.length, h.lv),
  );
  return true;
}
function towerBind(element) {
  element.addEventListener('pointerdown', event => {
    const tower = ui.g.tw,
      g = cur();
    if (!tower || !g || g.id !== tower.id || tower.ptr) return;
    event.preventDefault();
    towerView.rect = element.getBoundingClientRect();
    const p = towerPoint(event);
    tower.ptr = {
      id: event.pointerId,
      x0: p.x,
      y0: p.y,
      lx: p.x,
      ly: p.y,
      moved: false,
      mode: null,
      pan0: tower.pan || 0,
      e0: tower.e,
      lastT: event.timeStamp || performance.now(),
    };
    attempt(() => element.setPointerCapture(event.pointerId));
    drag = { tw: 1 };
    const had = tower.sel ? tower.sel.lv + ',' + tower.sel.i : '',
      picked = towerDown(tower, g, p);
    if (tower.phase === 'sel' && tower.sel) tower.ptr.cand = true;
    tower.ptr.picked = picked;
    tower.ptr.newPick = picked && had !== tower.sel.lv + ',' + tower.sel.i;
    tower.dirty = 2;
  });
  element.addEventListener('pointermove', event => {
    const tower = ui.g.tw,
      g = cur(),
      P = tower && tower.ptr;
    if (!P || !g || (P.id != null && event.pointerId !== P.id)) return;
    event.preventDefault();
    const p = towerPoint(event),
      dx = p.x - P.x0,
      dy = p.y - P.y0;
    P.lx = p.x;
    P.ly = p.y;
    if (!P.moved && Math.hypot(dx, dy) > 6) {
      P.moved = true;
      /*
       * forgiving pull: once a block is picked, any drag roughly along its arrows (within ~45
       * degrees, from anywhere on screen) slides it
       */
      if (P.cand && tower.selU) {
        const selU = tower.selU,
          distance = Math.hypot(selU[0], selU[1]),
          cs = (dx * selU[0] + dy * selU[1]) / distance / Math.hypot(dx, dy);
        P.mode = cs > 0.7 ? 'pull' : 'pan';
      }
      if (!P.mode) P.mode = 'pan';
      if (P.mode === 'pan' && P.newPick && tower.phase === 'sel') {
        tower.sel = null;
        tower.phase = 'idle';
        tower.e = 0;
        tower.et = 0;
      }
    }
    if (!P.moved) return;
    if (P.mode === 'pull' && tower.phase === 'sel' && tower.selU) {
      const selU = tower.selU,
        distance = Math.hypot(selU[0], selU[1]),
        L = 2.2 * (tower.selS || 46),
        ne = Math.max(0, Math.min(1, P.e0 + (dx * selU[0] + dy * selU[1]) / distance / L));
      if (Math.floor(ne * 8) !== Math.floor(tower.et * 8)) towerVibrate(4);
      tower.et = ne;
      if (ne > 0.35 && !towerDragged()) towerStore('gn2-tw-drag', '1');
      tower.dirty = 2;
    } else if (
      P.mode === 'pan' &&
      tower.cam.mode === 'def' &&
      (tower.phase === 'idle' || tower.phase === 'sel' || tower.phase === 'fallen')
    ) {
      tower.pan = Math.max(0, Math.min(tower.panMax || 0, P.pan0 + dy));
      tower.dirty = 2;
    }
  });
  /*
   * release or cancel: the pull finishes from the last point (out past halfway, else back in); a
   * plain tap on empty space clears the pick
   */
  const onRelease = event => {
    const tower = ui.g.tw,
      game = cur(),
      P = tower && tower.ptr;
    if (!P || (P.id != null && event.pointerId !== P.id)) return;
    tower.ptr = null;
    if (drag && drag.tw) drag = null;
    tower.dirty = 2;
    if (!game || game.id !== tower.id) return;
    if (P.mode === 'pull' && tower.phase === 'sel' && tower.sel && game.turn === me && game.status === 'active') {
      towerAuto(tower, tower.et >= 0.5 ? 1 : 0);
      return;
    }
    if (P.moved || event.type !== 'pointerup') return;
    if (tower.phase === 'place' && !tower.remote) {
      towerSnapshot(tower);
      return;
    }
    if (P.bad) {
      towerVibrate(20);
      toast(P.bad);
      return;
    }
    if (!P.picked && tower.sel && tower.phase === 'sel' && !tower.remote) {
      tower.sel = null;
      tower.phase = 'idle';
      tower.e = 0;
      tower.et = 0;
    }
  };
  element.addEventListener('pointerup', onRelease);
  element.addEventListener('pointercancel', onRelease);
  element.addEventListener('lostpointercapture', event => {
    const tower = ui.g.tw;
    if (tower && tower.ptr && tower.ptr.id === event.pointerId) onRelease(event);
  });
}
function towerLoop() {
  const view = towerView,
    g = cur(),
    tower = ui.g.tw;
  if (!view.el || !view.el.isConnected || !g || g.type !== 'tower' || !tower || tower.id !== g.id) {
    view.run = false;
    return;
  }
  const time = performance.now(),
    busy =
      (tower.phase !== 'idle' && tower.phase !== 'fallen') ||
      tower.dirty > 0 ||
      tower.cam.from ||
      tower.ptr ||
      tower.sway ||
      (tower.sentT && time - tower.sentT < 900);
  if (busy) {
    if (tower.dirty > 0) tower.dirty--;
    const startTime = performance.now();
    try {
      towerFrame(tower, g);
    } catch (err) {
      console.error(err);
    }
    const ft = performance.now() - startTime;
    (view.ft || (view.ft = [])).push(ft);
    if (view.ft.length > 900) view.ft.shift();
    view.lastFt = ft;
  } else {
    tower.lt = time;
    view.lastFt = 0;
  }
  try {
    towerJobs(tower, Math.max(1.5, 7 - (view.lastFt || 0)));
  } catch (err) {
    console.error(err);
  }
  requestAnimationFrame(towerLoop);
}
function towerMount(game) {
  const host = document.getElementById('tw-stage');
  if (!host) return;
  const st = towerState(game),
    view = towerView;
  const wrap = host.closest('.wrap'),
    height = host.getBoundingClientRect().height,
    bot = wrap ? wrap.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
  const h = Math.max(200, Math.floor(height + (innerHeight - bot) - 1));
  host.style.height = h + 'px';
  if (!view.el) {
    view.el = document.createElement('canvas');
    view.el.className = 'twcv';
    view.el.setAttribute('aria-label', 'Block tower');
    view.ctx = view.el.getContext('2d');
    towerBind(view.el);
  }
  if (view.el.parentNode !== host) host.insertBefore(view.el, host.firstChild);
  view.rect = null;
  const width = host.clientWidth,
    dpr = Math.min(2, window.devicePixelRatio || 1);
  if (view.W !== width || view.H !== h || view.dpr !== dpr) {
    view.W = width;
    view.H = h;
    view.dpr = dpr;
    view.el.width = Math.round(width * dpr);
    view.el.height = Math.round(h * dpr);
    view.comps = null;
    view.jobs = null;
  }
  towerSync(st, game);
  st.dirty = 3;
  if (!view.run) {
    view.run = true;
    requestAnimationFrame(towerLoop);
  }
}
/* Jenga: both players on screen, how wobbly the tower is, and a word when a block comes out. */
const shortName = p => (p === me ? 'You' : String(nameOf(p)).replace(/^Bot (?=\S)/, ''));
function towerWobble(state) {
  const tower = state.tower,
    top = Math.max(1, towerTop(tower));
  let gaps = 0;
  for (let k = 0; k < top; k++) if (tower[k] !== '111') gaps++;
  return Math.max(
    0,
    Math.min(
      1,
      (0.45 * gaps) / top +
        0.2 * Math.min(1, Math.max(0, tower.length - 18) / 10) +
        0.35 * Math.min(1, state.moves / 22),
    ),
  );
}
function drawTowerHud(game, state) {
  state = state || { tower: game.tower, moves: game.moves, phase: 'idle' };
  const done = game.status === 'done' || state.status === 'done',
    turn = state.remote ? other(me) : game.turn,
    w = towerWobble(state),
    count = (state.next ? state.next.nt : state.tower).length;
  const plate = p => {
    const on = !done && turn === p;
    return `<div class="jenga-p ${p}${on ? ' on' : ''}" style="--pc:${PLAYER_COLORS[p]}"><span class="jenga-f">${ava(p)}</span><span class="jenga-n"><b>${esc(shortName(p))}</b><i>${done ? (game.winner === p ? 'Winner' : game.winner ? 'Next time' : '') : on ? (p === me ? 'Your turn' : 'Pulling') : 'Waiting'}</i></span></div>`;
  };
  return `<div class="jenga-turn${state.phase === 'collapse' ? ' fall' : ''}"><div class="jenga-r">${plate(me)}<div class="jenga-c"><b>${count}</b><i>layers</i></div>${plate(other(me))}</div><div class="jenga-w"${done ? ' hidden' : ''} role="img" aria-label="Tower: ${w < 0.34 ? 'steady' : w < 0.67 ? 'wobbly' : 'very wobbly'}"><span>${w < 0.34 ? 'Steady' : w < 0.67 ? 'Wobbly' : 'Very wobbly'}</span><u><s style="transform:scaleX(${(0.06 + 0.94 * w).toFixed(3)});background:${w < 0.34 ? '#2FBF71' : w < 0.67 ? '#FF9F43' : '#F0436A'}"></s></u></div></div>`;
}
function showPop(t, k) {
  try {
    document.querySelectorAll('.jenga-pop').forEach(element => element.remove());
    const element = document.getElementById('tw-stage');
    if (!element) return;
    const rect = element.getBoundingClientRect(),
      box = document.createElement('div');
    box.className = 'jenga-pop ' + (k || '');
    box.setAttribute('aria-hidden', 'true');
    box.textContent = t;
    box.style.top =
      Math.round(rect.top + (k === 'fall' ? rect.height * 0.14 : Math.min(rect.height * 0.3, 230))) + 'px';
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 1500);
  } catch (error) {
    report(error);
  }
}
{
  around(towerCommit, (next, state) => {
    const was = state.remote,
      r = state.r89 || 0;
    next(state);
    if (!was) {
      showPop(
        r >= 0.4 ? 'Phew!' : ['Smooth!', 'Nice pull!', 'Steady hands!'][state.moves % 3],
        r >= 0.4 ? 'risk' : 'ok',
      );
      playEffect('pop', { vol: 0.55 });
    }
  });
  around(towerOut, (next, state) => {
    state.r89 = (state.sel && state.sel.r) || 0;
    next(state);
  });
  around(towerSnapshot, (next, st) => {
    next(st);

    let reducedMotion = LESS_MOTION;
    if (!reducedMotion) towerSwayStart(st, Math.min(1, towerWobble(st) * 1.1));
  });
  around(towerFall, (next, st, pulled) => {
    next(st, pulled);

    window.tiltSpinGame = st && st.id;
    document.querySelectorAll('.jenga-turn').forEach(element => element.classList.add('fall'));
    playEffect('clunk', { vol: 0.9 });
    setTimeout(() => playEffect('clunk', { vol: 0.7, pitch: 0.8 }), 260);
    setTimeout(() => playEffect('clunk', { vol: 0.5, pitch: 1.2 }), 520);
    showPop('Timber!', 'fall');
  });
}
/* the winner card waits until the blocks have landed */
setTimeout(() => {
  attempt(() =>
    Reactions.hold('tower', game => {
      const tower = ui.g.tw;
      if (!tower || tower.id !== game.id || route.screen !== 'game' || route.id !== game.id) return false;
      if (tower.phase === 'fallen') return !!tower.ct0 && performance.now() - tower.ct0 < 2300;
      return tower.phase === 'collapse'
        ? performance.now() - tower.ct0 < 3200
        : ['sel', 'auto', 'rpull', 'out', 'place', 'snap', 'check'].includes(tower.phase);
    }),
  );
}, 0);
G.tower = {
  title: 'Jenga',
  blurb: 'Pull a block without toppling the tower.',
  modal() {
    return `<h2>New Jenga</h2><p class="sub">Drag blocks out. Topple the tower and you lose. You go first.</p>${startRow('tower')}`;
  },
  async start() {
    await create(base('tower', { tower: Array(18).fill('111'), moves: 0, turn: me, last: null }));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `${game.tower.length} levels · ${game.moves} pulls`,
  view(game) {
    const state = ui.g.tw && ui.g.tw.id === game.id ? ui.g.tw : null,
      ph = state ? state.phase : 'idle',
      fallen = game.status === 'done',
      remote = !!(state && state.remote && ph !== 'idle'),
      my = game.status === 'active' && game.turn === me && !remote;
    let hint = '';
    if (fallen || window.tiltSpinGame === game.id) hint = '';
    else if (remote) hint = `${nameOf(other(me))} is pulling a block`;
    else if (my)
      hint =
        ph === 'sel' || ph === 'auto'
          ? 'Slide it out along the arrows'
          : ph === 'idle'
            ? 'Your turn: drag a block out'
            : '';
    else hint = `Waiting for ${nameOf(game.turn)} to pull`;
    towerView.hint = hint;
    const showPanel = fallen && (!state || state.panel);
    const panel = showPanel
      ? `<div class="panel twend"><div class="twcap ${game.winner === me ? 'win' : 'lose'}">${game.winner === me ? 'You won!' : nameHtml(game.winner) + ' won!'}</div><span class="lbl">The tower fell at</span><div class="twh"><b>${game.tower.length}</b><span>levels</span><em>${game.moves} clean pull${game.moves === 1 ? '' : 's'}</em></div><p class="sub">${game.last && game.last.by ? `${nameHtml(game.last.by)} pulled the last block.` : ''}</p>${doneRow(game)}</div>`
      : '';
    return `${head('Jenga')}<div class="twstage" id="tw-stage">${drawTowerHud(game, state)}${panel}</div>`;
  },
  after(game) {
    towerMount(game);
  },
  async act(a, t, game) {
    if (a === 'tower-start') return this.start();
    if (!game) return;
    if (a === 'tower-again') return this.start();
  },
};
