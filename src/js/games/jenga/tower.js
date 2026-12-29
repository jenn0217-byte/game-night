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
  attempt(() => {
    const m = JSON.parse(twLS('gn2-tw-seen') || '{}');
    m[id] = v;
    const ks = Object.keys(m);
    if (ks.length > 30) delete m[ks[0]];
    twLS('gn2-tw-seen', JSON.stringify(m));
  });
}
const twSeenKey = game => game.moves + ':' + game.status;
/* the tower as it was before the last move (undo the pull and the block placed on top) */
function twPrev(game) {
  const last = game.last;
  if (!last || last.lv == null) return null;
  const t = game.tower.slice(),
    tp = t.length - 1;
  if (t[tp] === '100') t.pop();
  else {
    const lastIndex = t[tp].lastIndexOf('1');
    if (lastIndex < 0) return null;
    t[tp] = t[tp].slice(0, lastIndex) + '0' + t[tp].slice(lastIndex + 1);
  }
  if (!t[last.lv] || t[last.lv][last.i] !== '0') return null;
  t[last.lv] = t[last.lv].slice(0, last.i) + '1' + t[last.lv].slice(last.i + 1);
  return twNext(t, last.lv, last.i).nt.join() === game.tower.join() ? t : null;
}
function twState(game) {
  let tower = ui.g.tw;
  if (tower && tower.id === game.id) return tower;
  const last = game.last,
    unseen = last && last.by && last.by !== me && last.lv != null && twSeen(game.id) !== twSeenKey(game);
  if (unseen && game.status === 'active' && game.moves > 0) {
    const pv = twPrev(game);
    if (pv) {
      tower = ui.g.tw = {
        id: game.id,
        seed: twHash(game.id),
        tower: pv,
        moves: game.moves - 1,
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
      return tower;
    }
  }
  if (unseen && game.status === 'done' && game.tower[last.lv] && game.tower[last.lv][last.i] === '1') {
    tower = ui.g.tw = {
      id: game.id,
      seed: twHash(game.id),
      tower: game.tower.slice(),
      moves: game.moves,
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
    return tower;
  }
  tower = ui.g.tw = {
    id: game.id,
    seed: twHash(game.id),
    tower: game.tower.slice(),
    moves: game.moves,
    status: game.status,
    phase: 'idle',
    sel: null,
    e: 0,
    cam: { mode: 'def' },
    pan: null,
    panel: game.status === 'done',
    bodies: null,
    dirty: 3,
    remote: false,
    et: 0,
    sway: null,
  };
  if (game.status === 'done') {
    const last = game.last;
    twCollapseInit(tower, last && last.lv != null ? { lv: last.lv, i: last.i, e: 0.6 } : null);
    twSim(tower, 3);
    tower.fx = null;
    tower.phase = 'fallen';
    tower.cam = { mode: 'fall' };
  }
  return tower;
}
/* camera: big blocks (a layer is >= 40px tall on a 402-wide phone), the tower spans the stage and pans vertically */
function twS0(state) {
  const width = TWV.W,
    height = TWV.H,
    { CX, LH } = TW3,
    base = state.tower.length * LH,
    fit = Math.max(22, Math.min(46, (width * 0.58) / (6 * CX), (height * 0.84) / (3 + base)));
  return { fit, s0: Math.max(46, Math.min(70, (width * 0.94) / (6 * CX))) };
}
/* the whole tower always fits on screen (no panning); blocks shrink a little as it grows */
function twFitAll(state) {
  const width = TWV.W,
    height = TWV.H,
    { CX, LH } = TW3,
    base = (state.next ? state.next.nt.length : state.tower.length) * LH,
    S = twS0(state);
  return Math.min(S.s0, Math.max(18, Math.min((width * 0.8) / (6 * CX), (height * 0.8 - 40) / (3.2 + base))));
}
function twSpan(state) {
  return 0;
}
/* pan so level lv sits a little above the middle of the stage */
function twPanTo(state, lv) {
  const { s0 } = twS0(state),
    height = TWV.H;
  state.pan = Math.max(0, Math.min(twSpan(state), height * 0.5 + (lv + 0.5) * TW3.LH * s0 - height * 0.93 + 1.5 * s0));
}
function twCamTarget(state, mode) {
  const height = TWV.H,
    { LH } = TW3,
    S = twS0(state),
    s0 = S.s0;
  if (mode === 'top') {
    const count = state.next ? state.next.nt.length : state.tower.length;
    return { s: s0, by: height * 0.47 + count * LH * s0 };
  }
  if (mode === 'fall') {
    const s = S.fit * 0.62;
    return { s, by: height * (state.panel ? 0.4 : 0.66) };
  }
  state.panMax = 0;
  state.pan = 0;
  const sf = twFitAll(state);
  return { s: sf, by: height * 0.885 - 1.2 * sf };
}
function twCam(state, time) {
  const camera = state.cam,
    tg = twCamTarget(state, camera.mode);
  if (!camera.from) return tg;
  const k = Math.min(1, (time - camera.t0) / camera.dur);
  if (k >= 1) {
    camera.from = null;
    return tg;
  }
  const e = twEase(k);
  return { s: camera.from.s + (tg.s - camera.from.s) * e, by: camera.from.by + (tg.by - camera.from.by) * e };
}
function twCamTo(state, mode, dur) {
  const time = performance.now(),
    from = TWV.W ? twCam(state, time) : null;
  state.cam = { mode, from, t0: time, dur };
}
/* one calm sway of the whole tower: 400ms, amplitude from risk, ease-out. Direction = the way the block was pulled. */
function twSwayStart(state, r) {
  const dir = state.selU ? Math.sign(state.selU[0] || 1) : 1;
  state.sway = { t0: performance.now(), amp: (state.selS || 46) * (0.05 + 0.3 * r) * dir };
}
function twSwayAt(state, time) {
  const sway = state.sway;
  if (!sway) return 0;
  const k = (time - sway.t0) / 400;
  if (k >= 1) {
    state.sway = null;
    return 0;
  }
  return sway.amp * Math.sin(Math.PI * k) * Math.pow(1 - k, 0.6);
}
function twOut(...args) {
  return throughSteps(twOut, pullOut, args);
}
function pullOut(state) {
  const sel = state.sel;
  state.selDone = { lv: sel.lv, i: sel.i };
  state.next = twNext(state.tower, sel.lv, sel.i);
  state.phase = 'out';
  state.pt0 = performance.now();
  twSwayStart(state, sel.r || 0);
  twCamTo(state, 'top', 500);
  twRerender();
}
function twFall(...args) {
  return throughSteps(twFall, blocksFall, args);
}
function blocksFall(state, pulled) {
  state.status = 'done';
  twCollapseInit(state, pulled);
  state.phase = 'collapse';
  state.ct0 = performance.now();
  state.sel = null;
  state.sway = null;
  twCamTo(state, 'fall', 700);
  twRerender();
}
function twSnap(...args) {
  return throughSteps(twSnap, snapIn, args);
}
function snapIn(state) {
  state.phase = 'snap';
  state.pt0 = performance.now();
  twVib(8);
  twRerender();
}
function twResolve(state, ok) {
  const g = cur();
  if (!g || g.id !== state.id || !state.sel) return;
  const sel = state.sel;
  if (state.ptr) state.ptr.mode = null;
  if (ok) {
    twVib(10);
    twOut(state);
  } else {
    twVib([40, 30, 80]);
    twFall(state, { lv: sel.lv, i: sel.i, e: state.e });
    upd(g, { status: 'done', winner: other(me), last: { by: me, lv: sel.lv, i: sel.i } });
  }
}
function twCommit(...args) {
  return throughSteps(twCommit, letGo, args);
}
function letGo(state) {
  const game = cur(),
    next = state.next,
    selDone = state.selDone,
    was = state.remote;
  state.tower = next.nt.slice();
  state.moves++;
  state.phase = 'idle';
  state.sel = null;
  state.next = null;
  state.selDone = null;
  state.remote = false;
  state.e = 0;
  state.et = 0;
  state.pan = null;
  twCamTo(state, 'def', 600);
  state.dirty = 3;
  if (!was && game && game.id === state.id && game.status === 'active' && game.turn === me) {
    state.sentT = performance.now();
    upd(game, {
      tower: next.nt,
      moves: game.moves + 1,
      turn: other(me),
      last: { by: me, lv: selDone.lv, i: selDone.i },
    });
  } else twRerender();
}
function twReplay(state, last, fail) {
  const time = performance.now(),
    game = cur();
  if (game && game.id === state.id) twSeenSet(state.id, twSeenKey(game));
  state.recap = `${nameOf(last.by)} pulled from layer ${last.lv + 1}`;
  state.remote = true;
  state.rFail = fail;
  state.e = 0;
  state.et = 0;
  state.at0 = time;
  state.phase = 'rpull';
  state.sel = { lv: last.lv, i: last.i, t0: time, r: twRiskOf(state.tower, last.lv, last.i, state.moves) };
  if (TWV.H) twPanTo(state, last.lv);
  twCamTo(state, 'def', 400);
  const S0 = twS0(state),
    S = S0.s0;
  if (!fail) {
    const nx = twNext(state.tower, last.lv, last.i);
    twPrebuild(state, nx.nt, S, TWV.dpr, false, nx.slot);
    twPrebuild(state, nx.nt, S, TWV.dpr, false, null);
  } else twPrebuild(state, state.tower, S0.fit * 0.75, TWV.dpr, false, null, twFixN(state.tower.length, last.lv));
  twRerender();
}
function twSync(state, game) {
  if (['auto', 'out', 'place', 'snap', 'check', 'collapse', 'rpull'].includes(state.phase)) return;
  const last = game.last,
    has = last && last.lv != null && state.tower[last.lv] && state.tower[last.lv][last.i] === '1';
  if (game.status === 'done') {
    if (state.status !== 'done') {
      state.status = 'done';
      if (has && last.by !== me) twReplay(state, last, true);
      else twFall(state, last && last.lv != null ? { lv: last.lv, i: last.i, e: 0.6 } : null);
    }
    return;
  }
  state.status = game.status;
  if (game.moves > state.moves) {
    if (game.moves === state.moves + 1 && has && last.by !== me) twReplay(state, last, false);
    else {
      state.tower = game.tower.slice();
      state.moves = game.moves;
      state.sel = null;
      state.phase = 'idle';
    }
    return;
  }
  if (game.moves < state.moves || game.tower.join() !== state.tower.join()) {
    state.tower = game.tower.slice();
    state.moves = game.moves;
  }
  if (state.sel && !(game.turn === me && game.status === 'active')) {
    state.sel = null;
    state.phase = 'idle';
    state.e = 0;
    state.et = 0;
  }
}
/* finish a released pull on its own: out to 1 (the pull is judged there) or back to 0 (still selected, try again) */
function twAuto(state, to) {
  state.autoE0 = state.e;
  state.autoE1 = to;
  state.at0 = performance.now();
  state.autoDur = to >= 1 ? 200 + 300 * Math.max(0, 1 - state.e) : 250;
  state.phase = 'auto';
  state.et = to;
}
function twStep(state, time) {
  const dt = Math.min(0.05, Math.max(0, (time - (state.lt || time)) / 1000)),
    phase = state.phase;
  state.lt = time;
  if (phase === 'sel') {
    /* the block follows the finger, time-based (about 40ms behind), so it feels like it has weight */
    const k = 1 - Math.exp(-dt * 26);
    state.e += (state.et - state.e) * k;
    {
      const ck = Math.floor(state.e * 7);
      if (state.ck != null && ck > state.ck && state.sel) {
        const rk = twRisky(state.sel.r || 0);
        playEffect('tok', { pitch: rk ? 0.42 : 0.6, vol: 0.8 });
        if (rk) navigator.vibrate(22);
      }
      state.ck = ck;
    }
    if (Math.abs(state.et - state.e) < 0.003) state.e = state.et;
    if (state.e >= 0.999) {
      state.e = 1;
      twResolve(state, !twRoll(state.sel.r));
    }
  } else if (phase === 'auto') {
    const k = Math.min(1, (time - state.at0) / state.autoDur);
    state.e = state.autoE0 + (state.autoE1 - state.autoE0) * twEaseOut(k);
    if (k >= 1) {
      state.e = state.autoE1;
      if (state.autoE1 >= 1) twResolve(state, !twRoll(state.sel.r));
      else {
        state.phase = 'sel';
        state.et = 0;
      }
    }
  } else if (phase === 'rpull') {
    const k = Math.min(1, (time - state.at0) / 900);
    state.e = (state.rFail ? 0.72 : 1) * twEase(k);
    if (k >= 1) {
      if (state.rFail) twFall(state, { lv: state.sel.lv, i: state.sel.i, e: state.e });
      else twOut(state);
    }
  } else if (phase === 'out') {
    if (time - state.pt0 >= 500) {
      state.phase = 'place';
      state.pt0 = time;
      if (!state.remote) twRerender();
    }
  } else if (phase === 'place') {
    if (time - state.pt0 >= 260) twSnap(state);
  } else if (phase === 'snap') {
    if (time - state.pt0 >= 350) {
      state.phase = 'check';
      state.pt0 = time;
    }
  } else if (phase === 'check') {
    if (time - state.pt0 >= (state.remote ? 400 : 500)) twCommit(state);
  } else if (phase === 'collapse') {
    twSim(state, dt);
    const el = time - state.ct0;
    if (el >= 2200 && !state.panel) {
      state.panel = true;
      twRerender();
    }
    if (el >= 2400 || (el >= 1000 && state.bodies.every(body => body.fixed || body.rest))) {
      state.phase = 'fallen';
      twRerender();
    }
  }
}
