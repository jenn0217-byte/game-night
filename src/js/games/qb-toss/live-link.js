/* QB Toss: what the two phones of a live game tell each other */
function guestStep(state, dt) {
  const net = state.net,
    k = Math.min(1, dt * 14),
    ex = performance.now() - (net.zat || 0) < 300 ? dt : 0;
  [].concat(state.O || [], state.D || [], state.qb ? [state.qb] : []).forEach(p => {
    if (p._tx == null) return;
    p._tx += (p._vx || 0) * ex;
    p._ty += (p._vy || 0) * ex;
    p.x += (p._tx - p.x) * k;
    p.y += (p._ty - p.y) * k;
  });
  if (state.ball && state.ph === 'live') state.ball.t = Math.min(state.ball.dur, state.ball.t + dt);
  if (state.camT) {
    state.cam.x += (state.camT.x - state.cam.x) * k;
    state.cam.y += (state.camT.y - state.cam.y) * k;
    state.cam.z += (state.camT.z - state.cam.z) * k;
  }
}
const SNAPSHOT_KEYS = [
  'wx',
  'pk',
  'gs',
  'cov',
  'rp',
  'readT',
  't',
  'ph',
  'los',
  'fd',
  'down',
  'clk',
  'plays',
  'res',
  'pop',
  'dlg',
  'knee',
  'kr',
  'hoff',
  'snap',
  'run',
  'thrown',
  'final',
  'over',
  'persp',
  'score',
  'M',
  'cam',
  'O',
  'D',
  'qb',
  'ball',
  'car',
  'uD',
  'RB',
  'E',
  'aim',
  'kk',
  'lastF',
  'gr',
  'ufing',
  'ujump',
  'ros',
  'tds',
  'afterKR',
  'xpNext',
  'yds',
  'liveRes',
];
function sendSnapshot(state) {
  const Z = {};
  state.O.forEach((q, i) => (q.liveId = 'O' + i));
  state.D.forEach((q, i) => (q.liveId = 'D' + i));
  if (state.qb) state.qb.liveId = 'Q';
  SNAPSHOT_KEYS.forEach(k => (Z[k] = state[k]));
  Z.go = state.net.goAt ? Math.max(0, state.net.goAt - performance.now()) : 0;
  return JSON.stringify(Z, function (k, v) {
    if (v && typeof v === 'object' && v.liveId && !(this === state.O || this === state.D || (this === Z && k === 'qb')))
      return { $r: v.liveId };
    if (typeof v === 'number') return Math.round(v * 100) / 100;
    return v;
  });
}
function qbApply(state, z) {
  const net = state.net,
    old = {};
  [].concat(state.O || [], state.D || [], state.qb ? [state.qb] : []).forEach(q => {
    if (q.liveId) old[q.liveId] = q;
  });
  const byLiveId = {};
  (z.O || []).forEach(q => (byLiveId[q.liveId] = q));
  (z.D || []).forEach(q => (byLiveId[q.liveId] = q));
  if (z.qb && z.qb.liveId) byLiveId[z.qb.liveId] = z.qb;
  const fix = v => {
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i++) v[i] = fix(v[i]);
      return v;
    }
    if (v && typeof v === 'object') {
      if (v.$r) return byLiveId[v.$r] || null;
      for (const k in v) v[k] = fix(v[k]);
      return v;
    }
    return v;
  };
  const keep = state.cam || { x: 40, y: 0, z: 1 };
  fix(z);
  const sdt = Math.max(0.05, z.t - (net.zt || z.t - 0.12));
  net.zt = z.t;
  net.zat = performance.now();
  Object.keys(byLiveId).forEach(id => {
    const q = byLiveId[id],
      o = old[id];
    q._tx = q.x;
    q._ty = q.y;
    q._vx = 0;
    q._vy = 0;
    if (o && o._tx != null && Math.hypot(o.x - q.x, o.y - q.y) < 6) {
      q._vx = clamp((q.x - o._tx) / sdt, -12, 12);
      q._vy = clamp((q.y - o._ty) / sdt, -12, 12);
      q.x = o.x;
      q.y = o.y;
    }
  });
  if (state.ball && z.ball && state.ball.x0 === z.ball.x0 && state.ball.tx === z.ball.tx)
    z.ball.t = Math.max(z.ball.t, state.ball.t);
  net.go = z.go;
  state.camT = z.cam;
  delete z.cam;
  delete z.go;
  const over = z.over;
  delete z.over;
  Object.assign(state, z);
  state.cam = keep;
  if (Math.abs(state.cam.x - state.camT.x) > 30) state.cam = Object.assign({}, state.camT);
  if (over && state.final)
    setTimeout(() => {
      if (ARS && ARS.S === state) state.over = true;
    }, 600);
}
/* link */
function qbNet(state, role) {
  state.net = { ...LiveLink.start(role), pal: state.cfg.myPal || 0 };
  const gid = ARS && ARS.gid;
  if (!gid) return;
  LiveLink.open(state, db => {
    state.net.my = LiveLink.doc(db.doc('live/' + gid + '_' + me));
    state.net.unsub = db.doc('live/' + gid + '_' + other(me)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (ARS && ARS.S === state && state.net) qbIn(state, d);
      },
      () => {},
    );
  });
  if (!ARS.kept) qbSend(state, true); // a match that goes on speaks once it is itself again
}
function qbSend(state, force) {
  const net = state.net;
  if (!net || !net.my) return;
  const time = performance.now(),
    host = net.role === 'host';
  if (!force) {
    if (host) {
      if (time - net.last < 110) return;
    } else if (!(net.dirty && time - net.last >= 70) && time - net.last < 1000) {
      if (net.dirty && !net.tm)
        net.tm = setTimeout(() => {
          net.tm = 0;
          qbSend(state);
        }, 75);
      return;
    }
  }
  net.last = time;
  net.dirty = 0;
  if (!host) net.sentM = 1;
  attempt(() =>
    net.my
      .set(
        host
          ? { qb: 1, host: 1, on: state.ph === 'lobby' ? 0 : 1, at: now(), pal: net.pal, s: sendSnapshot(state) }
          : { qb: 1, host: 0, sid: net.sid, at: now(), pal: net.pal, acts: JSON.stringify(net.out) },
      )
      .catch(() => {}),
  );
}
function qbIn(state, packet) {
  const net = state.net;
  if (!packet || !packet.qb) return;
  const fresh = !packet.bye && Math.abs(now() - packet.at) < 8000;
  if (net.role === 'host') {
    if (packet.host) {
      if (fresh && LiveLink.givesWay(state.ph === 'lobby', packet)) {
        net.role = 'guest';
        if (ARS && ARS.qbm) ARS.qbm.role = 'guest';
        const opponent = other(me);
        state.M.my = { name: nameOf(opponent), pal: packet.pal || 0 };
        state.M.op = { name: nameOf(me), pal: net.pal, off: 3, def: 3 };
        net.last = 0;
        qbSend(state, true);
        attempt(() => qbApply(state, JSON.parse(packet.s)));
      }
      return;
    }
    if (packet.bye) {
      net.gone = 1;
      return;
    }
    if (!fresh) return;
    net.ot = performance.now();
    net.gone = 0;
    if (state.ph === 'lobby' && packet.pal != null) {
      let pal = packet.pal;
      const hp = state.M.my.pal;
      if (pal === hp) pal = (hp + 1) % PAL.length;
      state.M.op.pal = pal;
    }
    let acts = [];
    attempt(() => (acts = JSON.parse(packet.acts || '[]')));
    LiveLink.meet(net, packet, acts);
    if (state.ph === 'lobby' || state.ph === 'count') {
      acts.forEach(act => {
        if (act.n > net.seen) net.seen = act.n;
      });
      return;
    }
    const role = state.persp === 1 ? 'o' : 'd',
      V = Q.view(state);
    acts.forEach(act => {
      if (act.n <= net.seen) return;
      net.seen = act.n;
      const w = { X: act.X, Y: act.Y, bx: act.fx * V.W, by: act.by };
      if (state.over) return;
      if (act.k === 'd') Q.dW(state, w, role, act);
      else if (act.k === 'm') Q.mW(state, w, role);
      else Q.uW(state, w, role);
    });
    return;
  }
  if (!packet.host) return;
  if (packet.bye) {
    if (packet.s && !state.final) attempt(() => qbApply(state, JSON.parse(packet.s)));
    LiveLink.finish(state);
    net.gone = 1;
    return;
  }
  if (!fresh || !packet.s) return;
  net.ot = performance.now();
  net.gone = 0;
  let z;
  try {
    z = JSON.parse(packet.s);
  } catch (_) {
    return;
  }
  qbApply(state, z);
}
function qbStop(state) {
  const net = state && state.net;
  if (!net) return;
  attempt(() => net.unsub?.());
  attempt(() => net.my && net.my.bye({ qb: 1, host: net.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {}));
  state.net = null;
}
