/* Jenga: the finger and the game */
function twPt(e) {
  const r = TWV.rect || TWV.el.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function twIn(q, p) {
  let ins = false;
  for (let a = 0, b = q.length - 1; a < q.length; b = a++) {
    const xi = q[a][0],
      yi = q[a][1],
      xj = q[b][0],
      yj = q[b][1];
    if (yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function twEdge(q, p) {
  let d = 1e9;
  for (let a = 0, b = q.length - 1; a < q.length; b = a++) {
    const ax = q[b][0],
      ay = q[b][1],
      ex = q[a][0] - ax,
      ey = q[a][1] - ay,
      l = ex * ex + ey * ey || 1,
      t = Math.max(0, Math.min(1, ((p.x - ax) * ex + (p.y - ay) * ey) / l));
    d = Math.min(d, Math.hypot(ax + ex * t - p.x, ay + ey * t - p.y));
  }
  return d;
}
const twCen = q => [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
function twHit(st, p) {
  const hs = st.hits || [];
  let inn = null,
    iq = null;
  for (let k = hs.length - 1; k >= 0 && !inn; k--)
    for (const q of hs[k].polys)
      if (twIn(q, p)) {
        inn = hs[k];
        iq = q;
        break;
      }
  if (inn && twEdge(iq, p) >= 6) return inn;
  let best = inn,
    bd = inn ? Math.hypot(twCen(iq)[0] - p.x, twCen(iq)[1] - p.y) : 1e9;
  for (const h of hs)
    for (const q of h.polys) {
      if (!twIn(q, p) && twEdge(q, p) > 6) continue;
      const c = twCen(q),
        d = Math.hypot(c[0] - p.x, c[1] - p.y);
      if (d < bd) {
        bd = d;
        best = h;
      }
    }
  if (best) return best;
  bd = 26;
  for (const h of hs) {
    const d = Math.hypot(h.c[0] - p.x, h.c[1] - p.y);
    if (d < bd) {
      bd = d;
      best = h;
    }
  }
  return best;
}
/*
 * a finger lands: pick the block under it right away (the bracket answers the touch), so the same
 * gesture can carry on into the pull
 */
function twDown(st, g, p) {
  if (!(g.status === 'active' && g.turn === me) || !(st.phase === 'idle' || st.phase === 'sel') || st.remote)
    return false;
  const h = twHit(st, p);
  if (!h) return false;
  if (st.sel && st.sel.lv === h.lv && st.sel.i === h.i) return true;
  if (!twCan(st.tower, h.lv, h.i)) {
    st.ptr.bad = twLocked(st.tower, h.lv) ? 'The top layers are locked' : 'That would tip the layer. Pick another';
    return false;
  }
  st.recap = null;
  st.sel = { lv: h.lv, i: h.i, t0: performance.now(), r: twRiskOf(st.tower, h.lv, h.i, st.moves) };
  st.e = 0;
  st.et = 0;
  st.phase = 'sel';
  st.selPolys = null;
  twVib(8);
  const nx = twNext(st.tower, h.lv, h.i),
    S0 = twS0(st),
    S = S0.s0;
  twPrebuild(st, nx.nt, S, TWV.dpr, false, nx.slot);
  twPrebuild(st, nx.nt, S, TWV.dpr, false, null);
  twPrebuild(st, st.tower, S0.fit * 0.75, TWV.dpr, false, null, twFixN(st.tower.length, h.lv));
  return true;
}
function twBind(cv) {
  cv.addEventListener('pointerdown', e => {
    const st = ui.g.tw,
      g = cur();
    if (!st || !g || g.id !== st.id || st.ptr) return;
    e.preventDefault();
    TWV.rect = cv.getBoundingClientRect();
    const p = twPt(e);
    st.ptr = {
      id: e.pointerId,
      x0: p.x,
      y0: p.y,
      lx: p.x,
      ly: p.y,
      moved: false,
      mode: null,
      pan0: st.pan || 0,
      e0: st.e,
      lastT: e.timeStamp || performance.now(),
    };
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (e) {
      report(e);
    }
    drag = { tw: 1 };
    const had = st.sel ? st.sel.lv + ',' + st.sel.i : '',
      picked = twDown(st, g, p);
    if (st.phase === 'sel' && st.sel) st.ptr.cand = true;
    st.ptr.picked = picked;
    st.ptr.newPick = picked && had !== st.sel.lv + ',' + st.sel.i;
    st.dirty = 2;
  });
  cv.addEventListener('pointermove', e => {
    const st = ui.g.tw,
      g = cur(),
      P = st && st.ptr;
    if (!P || !g || (P.id != null && e.pointerId !== P.id)) return;
    e.preventDefault();
    const p = twPt(e),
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
      if (P.cand && st.selU) {
        const u = st.selU,
          ul = Math.hypot(u[0], u[1]),
          cs = (dx * u[0] + dy * u[1]) / ul / Math.hypot(dx, dy);
        P.mode = cs > 0.7 ? 'pull' : 'pan';
      }
      if (!P.mode) P.mode = 'pan';
      if (P.mode === 'pan' && P.newPick && st.phase === 'sel') {
        st.sel = null;
        st.phase = 'idle';
        st.e = 0;
        st.et = 0;
      }
    }
    if (!P.moved) return;
    if (P.mode === 'pull' && st.phase === 'sel' && st.selU) {
      const u = st.selU,
        ul = Math.hypot(u[0], u[1]),
        L = 2.2 * (st.selS || 46),
        ne = Math.max(0, Math.min(1, P.e0 + (dx * u[0] + dy * u[1]) / ul / L));
      if (Math.floor(ne * 8) !== Math.floor(st.et * 8)) twVib(4);
      st.et = ne;
      if (ne > 0.35 && !twDragged()) twLS('gn2-tw-drag', '1');
      st.dirty = 2;
    } else if (
      P.mode === 'pan' &&
      st.cam.mode === 'def' &&
      (st.phase === 'idle' || st.phase === 'sel' || st.phase === 'fallen')
    ) {
      st.pan = Math.max(0, Math.min(st.panMax || 0, P.pan0 + dy));
      st.dirty = 2;
    }
  });
  /*
   * release or cancel: the pull finishes from the last point (out past halfway, else back in); a
   * plain tap on empty space clears the pick
   */
  const up = e => {
    const st = ui.g.tw,
      g = cur(),
      P = st && st.ptr;
    if (!P || (P.id != null && e.pointerId !== P.id)) return;
    st.ptr = null;
    if (drag && drag.tw) drag = null;
    st.dirty = 2;
    if (!g || g.id !== st.id) return;
    if (P.mode === 'pull' && st.phase === 'sel' && st.sel && g.turn === me && g.status === 'active') {
      twAuto(st, st.et >= 0.5 ? 1 : 0);
      return;
    }
    if (P.moved || e.type !== 'pointerup') return;
    if (st.phase === 'place' && !st.remote) {
      twSnap(st);
      return;
    }
    if (P.bad) {
      twVib(20);
      toast(P.bad);
      return;
    }
    if (!P.picked && st.sel && st.phase === 'sel' && !st.remote) {
      st.sel = null;
      st.phase = 'idle';
      st.e = 0;
      st.et = 0;
    }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', e => {
    const st = ui.g.tw;
    if (st && st.ptr && st.ptr.id === e.pointerId) up(e);
  });
}
function twLoop() {
  const V = TWV,
    g = cur(),
    st = ui.g.tw;
  if (!V.el || !V.el.isConnected || !g || g.type !== 'tower' || !st || st.id !== g.id) {
    V.run = false;
    return;
  }
  const tn = performance.now(),
    busy =
      (st.phase !== 'idle' && st.phase !== 'fallen') ||
      st.dirty > 0 ||
      st.cam.from ||
      st.ptr ||
      st.sway ||
      (st.sentT && tn - st.sentT < 900);
  if (busy) {
    if (st.dirty > 0) st.dirty--;
    const t0 = performance.now();
    try {
      twFrame(st, g);
    } catch (err) {
      console.error(err);
    }
    const ft = performance.now() - t0;
    (V.ft || (V.ft = [])).push(ft);
    if (V.ft.length > 900) V.ft.shift();
    V.lastFt = ft;
  } else {
    st.lt = tn;
    V.lastFt = 0;
  }
  try {
    twJobs(st, Math.max(1.5, 7 - (V.lastFt || 0)));
  } catch (err) {
    console.error(err);
  }
  requestAnimationFrame(twLoop);
}
function twMount(g) {
  const host = document.getElementById('tw-stage');
  if (!host) return;
  const st = twState(g),
    V = TWV;
  const wrap = host.closest('.wrap'),
    h0 = host.getBoundingClientRect().height,
    bot = wrap ? wrap.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
  const h = Math.max(200, Math.floor(h0 + (innerHeight - bot) - 1));
  host.style.height = h + 'px';
  if (!V.el) {
    V.el = document.createElement('canvas');
    V.el.className = 'twcv';
    V.el.setAttribute('aria-label', 'Block tower');
    V.ctx = V.el.getContext('2d');
    twBind(V.el);
  }
  if (V.el.parentNode !== host) host.insertBefore(V.el, host.firstChild);
  V.rect = null;
  const W = host.clientWidth,
    dpr = Math.min(2, window.devicePixelRatio || 1);
  if (V.W !== W || V.H !== h || V.dpr !== dpr) {
    V.W = W;
    V.H = h;
    V.dpr = dpr;
    V.el.width = Math.round(W * dpr);
    V.el.height = Math.round(h * dpr);
    V.comps = null;
    V.jobs = null;
  }
  twSync(st, g);
  st.dirty = 3;
  if (!V.run) {
    V.run = true;
    requestAnimationFrame(twLoop);
  }
}
/* Jenga: both players on screen, how wobbly the tower is, and a word when a block comes out. */
const wk89N = p => (p === me ? 'You' : String(nameOf(p)).replace(/^Bot (?=\S)/, ''));
function wk89W(st) {
  const t = st.tower,
    top = Math.max(1, twTop(t));
  let gaps = 0;
  for (let k = 0; k < top; k++) if (t[k] !== '111') gaps++;
  return Math.max(
    0,
    Math.min(
      1,
      (0.45 * gaps) / top + 0.2 * Math.min(1, Math.max(0, t.length - 18) / 10) + 0.35 * Math.min(1, st.moves / 22),
    ),
  );
}
function wk89Hud(g, st) {
  st = st || { tower: g.tower, moves: g.moves, phase: 'idle' };
  const done = g.status === 'done' || st.status === 'done',
    turn = st.remote ? other(me) : g.turn,
    w = wk89W(st),
    n = (st.next ? st.next.nt : st.tower).length;
  const plate = p => {
    const on = !done && turn === p;
    return `<div class="jenga-p ${p}${on ? ' on' : ''}" style="--pc:${PCOL[p]}"><span class="jenga-f">${ava(p)}</span><span class="jenga-n"><b>${esc(wk89N(p))}</b><i>${done ? (g.winner === p ? 'Winner' : g.winner ? 'Next time' : '') : on ? (p === me ? 'Your turn' : 'Pulling') : 'Waiting'}</i></span></div>`;
  };
  return `<div class="jenga-turn${st.phase === 'collapse' ? ' fall' : ''}"><div class="jenga-r">${plate(me)}<div class="jenga-c"><b>${n}</b><i>layers</i></div>${plate(other(me))}</div><div class="jenga-w"${done ? ' hidden' : ''} role="img" aria-label="Tower: ${w < 0.34 ? 'steady' : w < 0.67 ? 'wobbly' : 'very wobbly'}"><span>${w < 0.34 ? 'Steady' : w < 0.67 ? 'Wobbly' : 'Very wobbly'}</span><u><s style="transform:scaleX(${(0.06 + 0.94 * w).toFixed(3)});background:${w < 0.34 ? '#2FBF71' : w < 0.67 ? '#FF9F43' : '#F0436A'}"></s></u></div></div>`;
}
function wk89Pop(t, k) {
  try {
    document.querySelectorAll('.jenga-pop').forEach(e => e.remove());
    const h = document.getElementById('tw-stage');
    if (!h) return;
    const r = h.getBoundingClientRect(),
      e = document.createElement('div');
    e.className = 'jenga-pop ' + (k || '');
    e.setAttribute('aria-hidden', 'true');
    e.textContent = t;
    e.style.top = Math.round(r.top + (k === 'fall' ? r.height * 0.14 : Math.min(r.height * 0.3, 230))) + 'px';
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 1500);
  } catch (e) {
    report(e);
  }
}
{
  around(twCommit, (next, st) => {
    const was = st.remote,
      r = st.r89 || 0;
    next(st);
    if (!was) {
      wk89Pop(r >= 0.4 ? 'Phew!' : ['Smooth!', 'Nice pull!', 'Steady hands!'][st.moves % 3], r >= 0.4 ? 'risk' : 'ok');
      gnFx('pop', { vol: 0.55 });
    }
  });
  around(twOut, (next, st) => {
    st.r89 = (st.sel && st.sel.r) || 0;
    next(st);
  });
  around(twSnap, (next, st) => {
    next(st);

    let rm = GN_RM;
    if (!rm) twSwayStart(st, Math.min(1, wk89W(st) * 1.1));
  });
  around(twFall, (next, st, pulled) => {
    next(st, pulled);

    window.tiltSpinGame = st && st.id;
    document.querySelectorAll('.jenga-turn').forEach(e => e.classList.add('fall'));
    gnFx('clunk', { vol: 0.9 });
    setTimeout(() => gnFx('clunk', { vol: 0.7, pitch: 0.8 }), 260);
    setTimeout(() => gnFx('clunk', { vol: 0.5, pitch: 1.2 }), 520);
    wk89Pop('Timber!', 'fall');
  });
}
/* the winner card waits until the blocks have landed */
setTimeout(() => {
  try {
    Reactions.hold('tower', g => {
      const st = ui.g.tw;
      if (!st || st.id !== g.id || route.screen !== 'game' || route.id !== g.id) return false;
      if (st.phase === 'fallen') return !!st.ct0 && performance.now() - st.ct0 < 2300;
      return st.phase === 'collapse'
        ? performance.now() - st.ct0 < 3200
        : ['sel', 'auto', 'rpull', 'out', 'place', 'snap', 'check'].includes(st.phase);
    });
  } catch (e) {
    console.error('wk89', e);
  }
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
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${g.tower.length} levels · ${g.moves} pulls`,
  view(g) {
    const st = ui.g.tw && ui.g.tw.id === g.id ? ui.g.tw : null,
      ph = st ? st.phase : 'idle',
      fallen = g.status === 'done',
      remote = !!(st && st.remote && ph !== 'idle'),
      my = g.status === 'active' && g.turn === me && !remote;
    let hint = '';
    if (fallen || window.tiltSpinGame === g.id) hint = '';
    else if (remote) hint = `${nameOf(other(me))} is pulling a block`;
    else if (my)
      hint =
        ph === 'sel' || ph === 'auto'
          ? 'Slide it out along the arrows'
          : ph === 'idle'
            ? 'Your turn: drag a block out'
            : '';
    else hint = `Waiting for ${nameOf(g.turn)} to pull`;
    TWV.hint = hint;
    const showPanel = fallen && (!st || st.panel);
    const panel = showPanel
      ? `<div class="panel twend"><div class="twcap ${g.winner === me ? 'win' : 'lose'}">${g.winner === me ? 'You won!' : nm(g.winner) + ' won!'}</div><span class="lbl">The tower fell at</span><div class="twh"><b>${g.tower.length}</b><span>levels</span><em>${g.moves} clean pull${g.moves === 1 ? '' : 's'}</em></div><p class="sub">${g.last && g.last.by ? `${nm(g.last.by)} pulled the last block. ` : ''}${nm(g.winner)} wins.</p>${doneRow(g)}</div>`
      : '';
    return `${head('Jenga')}<div class="twstage" id="tw-stage">${wk89Hud(g, st)}${panel}</div>`;
  },
  after(g) {
    twMount(g);
  },
  async act(a, t, g) {
    if (a === 'tower-start') return this.start();
    if (!g) return;
    if (a === 'tower-again') return this.start();
  },
};
