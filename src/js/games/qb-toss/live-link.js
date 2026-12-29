/* QB Toss: what the two phones of a live game tell each other */
function gStep(S, dt) {
  const N = S.net,
    k = Math.min(1, dt * 14),
    ex = performance.now() - (N.zat || 0) < 300 ? dt : 0;
  [].concat(S.O || [], S.D || [], S.qb ? [S.qb] : []).forEach(p => {
    if (p._tx == null) return;
    p._tx += (p._vx || 0) * ex;
    p._ty += (p._vy || 0) * ex;
    p.x += (p._tx - p.x) * k;
    p.y += (p._ty - p.y) * k;
  });
  if (S.ball && S.ph === 'live') S.ball.t = Math.min(S.ball.dur, S.ball.t + dt);
  if (S.camT) {
    S.cam.x += (S.camT.x - S.cam.x) * k;
    S.cam.y += (S.camT.y - S.cam.y) * k;
    S.cam.z += (S.camT.z - S.cam.z) * k;
  }
}
const SNK = [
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
function qbSnap(S) {
  const Z = {};
  S.O.forEach((q, i) => (q.liveId = 'O' + i));
  S.D.forEach((q, i) => (q.liveId = 'D' + i));
  if (S.qb) S.qb.liveId = 'Q';
  SNK.forEach(k => (Z[k] = S[k]));
  Z.go = S.net.goAt ? Math.max(0, S.net.goAt - performance.now()) : 0;
  return JSON.stringify(Z, function (k, v) {
    if (v && typeof v === 'object' && v.liveId && !(this === S.O || this === S.D || (this === Z && k === 'qb')))
      return { $r: v.liveId };
    if (typeof v === 'number') return Math.round(v * 100) / 100;
    return v;
  });
}
function qbApply(S, z) {
  const N = S.net,
    old = {};
  [].concat(S.O || [], S.D || [], S.qb ? [S.qb] : []).forEach(q => {
    if (q.liveId) old[q.liveId] = q;
  });
  const mp = {};
  (z.O || []).forEach(q => (mp[q.liveId] = q));
  (z.D || []).forEach(q => (mp[q.liveId] = q));
  if (z.qb && z.qb.liveId) mp[z.qb.liveId] = z.qb;
  const fix = v => {
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i++) v[i] = fix(v[i]);
      return v;
    }
    if (v && typeof v === 'object') {
      if (v.$r) return mp[v.$r] || null;
      for (const k in v) v[k] = fix(v[k]);
      return v;
    }
    return v;
  };
  const keep = S.cam || { x: 40, y: 0, z: 1 };
  fix(z);
  const sdt = Math.max(0.05, z.t - (N.zt || z.t - 0.12));
  N.zt = z.t;
  N.zat = performance.now();
  Object.keys(mp).forEach(id => {
    const q = mp[id],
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
  if (S.ball && z.ball && S.ball.x0 === z.ball.x0 && S.ball.tx === z.ball.tx) z.ball.t = Math.max(z.ball.t, S.ball.t);
  N.go = z.go;
  S.camT = z.cam;
  delete z.cam;
  delete z.go;
  const ov = z.over;
  delete z.over;
  Object.assign(S, z);
  S.cam = keep;
  if (Math.abs(S.cam.x - S.camT.x) > 30) S.cam = Object.assign({}, S.camT);
  if (ov && S.final)
    setTimeout(() => {
      if (ARS && ARS.S === S) S.over = true;
    }, 600);
}
/* link */
function qbNet(S, role) {
  S.net = { ...LiveLink.start(role), pal: S.cfg.myPal || 0 };
  const gid = ARS && ARS.gid;
  if (!gid) return;
  LiveLink.open(S, db => {
    S.net.my = LiveLink.doc(db.doc('live/' + gid + '_' + me));
    S.net.unsub = db.doc('live/' + gid + '_' + other(me)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (ARS && ARS.S === S && S.net) qbIn(S, d);
      },
      () => {},
    );
  });
  if (!ARS.kept) qbSend(S, true); // a match that goes on speaks once it is itself again
}
function qbSend(S, force) {
  const N = S.net;
  if (!N || !N.my) return;
  const n = performance.now(),
    host = N.role === 'host';
  if (!force) {
    if (host) {
      if (n - N.last < 110) return;
    } else if (!(N.dirty && n - N.last >= 70) && n - N.last < 1000) {
      if (N.dirty && !N.tm)
        N.tm = setTimeout(() => {
          N.tm = 0;
          qbSend(S);
        }, 75);
      return;
    }
  }
  N.last = n;
  N.dirty = 0;
  if (!host) N.sentM = 1;
  attempt(() =>
    N.my
      .set(
        host
          ? { qb: 1, host: 1, on: S.ph === 'lobby' ? 0 : 1, at: now(), pal: N.pal, s: qbSnap(S) }
          : { qb: 1, host: 0, sid: N.sid, at: now(), pal: N.pal, acts: JSON.stringify(N.out) },
      )
      .catch(() => {}),
  );
}
function qbIn(S, d) {
  const N = S.net;
  if (!d || !d.qb) return;
  const fresh = !d.bye && Math.abs(now() - d.at) < 8000;
  if (N.role === 'host') {
    if (d.host) {
      if (fresh && LiveLink.givesWay(S.ph === 'lobby', d)) {
        N.role = 'guest';
        if (ARS && ARS.qbm) ARS.qbm.role = 'guest';
        const o = other(me);
        S.M.my = { name: nameOf(o), pal: d.pal || 0 };
        S.M.op = { name: nameOf(me), pal: N.pal, off: 3, def: 3 };
        N.last = 0;
        qbSend(S, true);
        attempt(() => qbApply(S, JSON.parse(d.s)));
      }
      return;
    }
    if (d.bye) {
      N.gone = 1;
      return;
    }
    if (!fresh) return;
    N.ot = performance.now();
    N.gone = 0;
    if (S.ph === 'lobby' && d.pal != null) {
      let gp = d.pal;
      const hp = S.M.my.pal;
      if (gp === hp) gp = (hp + 1) % PAL.length;
      S.M.op.pal = gp;
    }
    let acts = [];
    attempt(() => (acts = JSON.parse(d.acts || '[]')));
    LiveLink.meet(N, d, acts);
    if (S.ph === 'lobby' || S.ph === 'count') {
      acts.forEach(a => {
        if (a.n > N.seen) N.seen = a.n;
      });
      return;
    }
    const role = S.persp === 1 ? 'o' : 'd',
      V = Q.view(S);
    acts.forEach(a => {
      if (a.n <= N.seen) return;
      N.seen = a.n;
      const w = { X: a.X, Y: a.Y, bx: a.fx * V.W, by: a.by };
      if (S.over) return;
      if (a.k === 'd') Q.dW(S, w, role, a);
      else if (a.k === 'm') Q.mW(S, w, role);
      else Q.uW(S, w, role);
    });
    return;
  }
  if (!d.host) return;
  if (d.bye) {
    if (d.s && !S.final) attempt(() => qbApply(S, JSON.parse(d.s)));
    LiveLink.finish(S);
    N.gone = 1;
    return;
  }
  if (!fresh || !d.s) return;
  N.ot = performance.now();
  N.gone = 0;
  let z;
  try {
    z = JSON.parse(d.s);
  } catch (_) {
    return;
  }
  qbApply(S, z);
}
function qbStop(S) {
  const N = S && S.net;
  if (!N) return;
  attempt(() => N.unsub?.());
  attempt(() => N.my && N.my.bye({ qb: 1, host: N.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {}));
  S.net = null;
}
