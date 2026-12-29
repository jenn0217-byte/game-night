/* Jenga: the tower on the screen, the camera and the pull */
const twLS = (k, v) => {
  if (v === undefined) return Saved.get(k);
  Saved.set(k, v);
  return null;
};
const twDragged = () => twLS('gn2-tw-drag') === '1';
function twSeen(id) {
  try {
    return JSON.parse(twLS('gn2-tw-seen') || '{}')[id] || '';
  } catch (_) {
    return '';
  }
}
function twSeenSet(id, v) {
  try {
    const m = JSON.parse(twLS('gn2-tw-seen') || '{}');
    m[id] = v;
    const ks = Object.keys(m);
    if (ks.length > 30) delete m[ks[0]];
    twLS('gn2-tw-seen', JSON.stringify(m));
  } catch (e) {
    report(e);
  }
}
const twSeenKey = g => g.moves + ':' + g.status;
/* the tower as it was before the last move (undo the pull and the block placed on top) */
function twPrev(g) {
  const L = g.last;
  if (!L || L.lv == null) return null;
  const t = g.tower.slice(),
    tp = t.length - 1;
  if (t[tp] === '100') t.pop();
  else {
    const j = t[tp].lastIndexOf('1');
    if (j < 0) return null;
    t[tp] = t[tp].slice(0, j) + '0' + t[tp].slice(j + 1);
  }
  if (!t[L.lv] || t[L.lv][L.i] !== '0') return null;
  t[L.lv] = t[L.lv].slice(0, L.i) + '1' + t[L.lv].slice(L.i + 1);
  return twNext(t, L.lv, L.i).nt.join() === g.tower.join() ? t : null;
}
function twState(g) {
  let st = ui.g.tw;
  if (st && st.id === g.id) return st;
  const L = g.last,
    unseen = L && L.by && L.by !== me && L.lv != null && twSeen(g.id) !== twSeenKey(g);
  if (unseen && g.status === 'active' && g.moves > 0) {
    const pv = twPrev(g);
    if (pv) {
      st = ui.g.tw = {
        id: g.id,
        seed: twHash(g.id),
        tower: pv,
        moves: g.moves - 1,
        status: 'active',
        phase: 'idle',
        sel: null,
        e: 0,
        cam: { mode: 'def' },
        pan: null,
        panel: false,
        bodies: null,
        dirty: 3,
        remote: false,
        et: 0,
        sway: null,
      };
      return st;
    }
  }
  if (unseen && g.status === 'done' && g.tower[L.lv] && g.tower[L.lv][L.i] === '1') {
    st = ui.g.tw = {
      id: g.id,
      seed: twHash(g.id),
      tower: g.tower.slice(),
      moves: g.moves,
      status: 'active',
      phase: 'idle',
      sel: null,
      e: 0,
      cam: { mode: 'def' },
      pan: null,
      panel: false,
      bodies: null,
      dirty: 3,
      remote: false,
      et: 0,
      sway: null,
    };
    return st;
  }
  st = ui.g.tw = {
    id: g.id,
    seed: twHash(g.id),
    tower: g.tower.slice(),
    moves: g.moves,
    status: g.status,
    phase: 'idle',
    sel: null,
    e: 0,
    cam: { mode: 'def' },
    pan: null,
    panel: g.status === 'done',
    bodies: null,
    dirty: 3,
    remote: false,
    et: 0,
    sway: null,
  };
  if (g.status === 'done') {
    const L = g.last;
    twCollapseInit(st, L && L.lv != null ? { lv: L.lv, i: L.i, e: 0.6 } : null);
    twSim(st, 3);
    st.fx = null;
    st.phase = 'fallen';
    st.cam = { mode: 'fall' };
  }
  return st;
}
/* camera: big blocks (a layer is >= 40px tall on a 402-wide phone), the tower spans the stage and pans vertically */
function twS0(st) {
  const W = TWV.W,
    H = TWV.H,
    { CX, LH } = TW3,
    base = st.tower.length * LH,
    fit = Math.max(22, Math.min(46, (W * 0.58) / (6 * CX), (H * 0.84) / (3 + base)));
  return { fit, s0: Math.max(46, Math.min(70, (W * 0.94) / (6 * CX))) };
}
/* the whole tower always fits on screen (no panning); blocks shrink a little as it grows */
function twFitAll(st) {
  const W = TWV.W,
    H = TWV.H,
    { CX, LH } = TW3,
    base = (st.next ? st.next.nt.length : st.tower.length) * LH,
    S = twS0(st);
  return Math.min(S.s0, Math.max(18, Math.min((W * 0.8) / (6 * CX), (H * 0.8 - 40) / (3.2 + base))));
}
function twSpan(st) {
  return 0;
}
/* pan so level lv sits a little above the middle of the stage */
function twPanTo(st, lv) {
  const { s0 } = twS0(st),
    H = TWV.H;
  st.pan = Math.max(0, Math.min(twSpan(st), H * 0.5 + (lv + 0.5) * TW3.LH * s0 - H * 0.93 + 1.5 * s0));
}
function twCamTarget(st, mode) {
  const H = TWV.H,
    { LH } = TW3,
    S = twS0(st),
    s0 = S.s0;
  if (mode === 'top') {
    const n = st.next ? st.next.nt.length : st.tower.length;
    return { s: s0, by: H * 0.47 + n * LH * s0 };
  }
  if (mode === 'fall') {
    const s = S.fit * 0.62;
    return { s, by: H * (st.panel ? 0.4 : 0.66) };
  }
  st.panMax = 0;
  st.pan = 0;
  const sf = twFitAll(st);
  return { s: sf, by: H * 0.885 - 1.2 * sf };
}
function twCam(st, tn) {
  const c = st.cam,
    tg = twCamTarget(st, c.mode);
  if (!c.from) return tg;
  const k = Math.min(1, (tn - c.t0) / c.dur);
  if (k >= 1) {
    c.from = null;
    return tg;
  }
  const e = twEase(k);
  return { s: c.from.s + (tg.s - c.from.s) * e, by: c.from.by + (tg.by - c.from.by) * e };
}
function twCamTo(st, mode, dur) {
  const tn = performance.now(),
    from = TWV.W ? twCam(st, tn) : null;
  st.cam = { mode, from, t0: tn, dur };
}
/* one calm sway of the whole tower: 400ms, amplitude from risk, ease-out. Direction = the way the block was pulled. */
function twSwayStart(st, r) {
  const dir = st.selU ? Math.sign(st.selU[0] || 1) : 1;
  st.sway = { t0: performance.now(), amp: (st.selS || 46) * (0.05 + 0.3 * r) * dir };
}
function twSwayAt(st, tn) {
  const s = st.sway;
  if (!s) return 0;
  const k = (tn - s.t0) / 400;
  if (k >= 1) {
    st.sway = null;
    return 0;
  }
  return s.amp * Math.sin(Math.PI * k) * Math.pow(1 - k, 0.6);
}
function twOut(...args) {
  return throughSteps(twOut, pullOut, args);
}
function pullOut(st) {
  const s = st.sel;
  st.selDone = { lv: s.lv, i: s.i };
  st.next = twNext(st.tower, s.lv, s.i);
  st.phase = 'out';
  st.pt0 = performance.now();
  twSwayStart(st, s.r || 0);
  twCamTo(st, 'top', 500);
  twRerender();
}
function twFall(...args) {
  return throughSteps(twFall, blocksFall, args);
}
function blocksFall(st, pulled) {
  st.status = 'done';
  twCollapseInit(st, pulled);
  st.phase = 'collapse';
  st.ct0 = performance.now();
  st.sel = null;
  st.sway = null;
  twCamTo(st, 'fall', 700);
  twRerender();
}
function twSnap(...args) {
  return throughSteps(twSnap, snapIn, args);
}
function snapIn(st) {
  st.phase = 'snap';
  st.pt0 = performance.now();
  twVib(8);
  twRerender();
}
function twResolve(st, ok) {
  const g = cur();
  if (!g || g.id !== st.id || !st.sel) return;
  const s = st.sel;
  if (st.ptr) st.ptr.mode = null;
  if (ok) {
    twVib(10);
    twOut(st);
  } else {
    twVib([40, 30, 80]);
    twFall(st, { lv: s.lv, i: s.i, e: st.e });
    upd(g, { status: 'done', winner: other(me), last: { by: me, lv: s.lv, i: s.i } });
  }
}
function twCommit(...args) {
  return throughSteps(twCommit, letGo, args);
}
function letGo(st) {
  const g = cur(),
    nx = st.next,
    sd = st.selDone,
    was = st.remote;
  st.tower = nx.nt.slice();
  st.moves++;
  st.phase = 'idle';
  st.sel = null;
  st.next = null;
  st.selDone = null;
  st.remote = false;
  st.e = 0;
  st.et = 0;
  st.pan = null;
  twCamTo(st, 'def', 600);
  st.dirty = 3;
  if (!was && g && g.id === st.id && g.status === 'active' && g.turn === me) {
    st.sentT = performance.now();
    upd(g, { tower: nx.nt, moves: g.moves + 1, turn: other(me), last: { by: me, lv: sd.lv, i: sd.i } });
  } else twRerender();
}
function twReplay(st, L, fail) {
  const tn = performance.now(),
    g0 = cur();
  if (g0 && g0.id === st.id) twSeenSet(st.id, twSeenKey(g0));
  st.recap = `${nameOf(L.by)} pulled from layer ${L.lv + 1}`;
  st.remote = true;
  st.rFail = fail;
  st.e = 0;
  st.et = 0;
  st.at0 = tn;
  st.phase = 'rpull';
  st.sel = { lv: L.lv, i: L.i, t0: tn, r: twRiskOf(st.tower, L.lv, L.i, st.moves) };
  if (TWV.H) twPanTo(st, L.lv);
  twCamTo(st, 'def', 400);
  const S0 = twS0(st),
    S = S0.s0;
  if (!fail) {
    const nx = twNext(st.tower, L.lv, L.i);
    twPrebuild(st, nx.nt, S, TWV.dpr, false, nx.slot);
    twPrebuild(st, nx.nt, S, TWV.dpr, false, null);
  } else twPrebuild(st, st.tower, S0.fit * 0.75, TWV.dpr, false, null, twFixN(st.tower.length, L.lv));
  twRerender();
}
function twSync(st, g) {
  if (['auto', 'out', 'place', 'snap', 'check', 'collapse', 'rpull'].includes(st.phase)) return;
  const L = g.last,
    has = L && L.lv != null && st.tower[L.lv] && st.tower[L.lv][L.i] === '1';
  if (g.status === 'done') {
    if (st.status !== 'done') {
      st.status = 'done';
      if (has && L.by !== me) twReplay(st, L, true);
      else twFall(st, L && L.lv != null ? { lv: L.lv, i: L.i, e: 0.6 } : null);
    }
    return;
  }
  st.status = g.status;
  if (g.moves > st.moves) {
    if (g.moves === st.moves + 1 && has && L.by !== me) twReplay(st, L, false);
    else {
      st.tower = g.tower.slice();
      st.moves = g.moves;
      st.sel = null;
      st.phase = 'idle';
    }
    return;
  }
  if (g.moves < st.moves || g.tower.join() !== st.tower.join()) {
    st.tower = g.tower.slice();
    st.moves = g.moves;
  }
  if (st.sel && !(g.turn === me && g.status === 'active')) {
    st.sel = null;
    st.phase = 'idle';
    st.e = 0;
    st.et = 0;
  }
}
/* finish a released pull on its own: out to 1 (the pull is judged there) or back to 0 (still selected, try again) */
function twAuto(st, to) {
  st.autoE0 = st.e;
  st.autoE1 = to;
  st.at0 = performance.now();
  st.autoDur = to >= 1 ? 200 + 300 * Math.max(0, 1 - st.e) : 250;
  st.phase = 'auto';
  st.et = to;
}
function twStep(st, tn) {
  const dt = Math.min(0.05, Math.max(0, (tn - (st.lt || tn)) / 1000)),
    ph = st.phase;
  st.lt = tn;
  if (ph === 'sel') {
    /* the block follows the finger, time-based (about 40ms behind), so it feels like it has weight */
    const k = 1 - Math.exp(-dt * 26);
    st.e += (st.et - st.e) * k;
    {
      const ck = Math.floor(st.e * 7);
      if (st.ck != null && ck > st.ck && st.sel) {
        const rk = twRisky(st.sel.r || 0);
        gnFx('tok', { pitch: rk ? 0.42 : 0.6, vol: 0.8 });
        if (rk) navigator.vibrate(22);
      }
      st.ck = ck;
    }
    if (Math.abs(st.et - st.e) < 0.003) st.e = st.et;
    if (st.e >= 0.999) {
      st.e = 1;
      twResolve(st, !twRoll(st.sel.r));
    }
  } else if (ph === 'auto') {
    const k = Math.min(1, (tn - st.at0) / st.autoDur);
    st.e = st.autoE0 + (st.autoE1 - st.autoE0) * twEaseOut(k);
    if (k >= 1) {
      st.e = st.autoE1;
      if (st.autoE1 >= 1) twResolve(st, !twRoll(st.sel.r));
      else {
        st.phase = 'sel';
        st.et = 0;
      }
    }
  } else if (ph === 'rpull') {
    const k = Math.min(1, (tn - st.at0) / 900);
    st.e = (st.rFail ? 0.72 : 1) * twEase(k);
    if (k >= 1) {
      if (st.rFail) twFall(st, { lv: st.sel.lv, i: st.sel.i, e: st.e });
      else twOut(st);
    }
  } else if (ph === 'out') {
    if (tn - st.pt0 >= 500) {
      st.phase = 'place';
      st.pt0 = tn;
      if (!st.remote) twRerender();
    }
  } else if (ph === 'place') {
    if (tn - st.pt0 >= 260) twSnap(st);
  } else if (ph === 'snap') {
    if (tn - st.pt0 >= 350) {
      st.phase = 'check';
      st.pt0 = tn;
    }
  } else if (ph === 'check') {
    if (tn - st.pt0 >= (st.remote ? 400 : 500)) twCommit(st);
  } else if (ph === 'collapse') {
    twSim(st, dt);
    const el = tn - st.ct0;
    if (el >= 2200 && !st.panel) {
      st.panel = true;
      twRerender();
    }
    if (el >= 2400 || (el >= 1000 && st.bodies.every(b => b.fixed || b.rest))) {
      st.phase = 'fallen';
      twRerender();
    }
  }
}
