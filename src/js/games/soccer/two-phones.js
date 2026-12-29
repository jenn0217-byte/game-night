/* Retro Soccer: one match on two phones */
/* LIVE: both phones at once */
const SNAPSHOT_KEYS = [
  't',
  'ph',
  'half',
  'min',
  'ci',
  'ch',
  'M',
  'P',
  'ball',
  'tk',
  'res',
  'sel',
  'shot',
  'tg',
  'rp',
  'final',
  'liveRes',
  'pen',
  'pens',
  'setp',
  'wx',
  'chT',
  'hint',
  'pop',
  'gr',
  'aimN',
  'stat',
  'cards',
  'over',
];
Z.liveInit = function (state) {
  const role = state.cfg.role;
  state.net = LiveLink.start(role);
  const gid = ARS && ARS.gid;
  if (!gid) return;
  LiveLink.open(state, db => {
    state.net.my = LiveLink.doc(db.doc('live/' + gid + '_rs_' + me));
    state.net.unsub = db.doc('live/' + gid + '_rs_' + other(me)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (ARS && ARS.S === state && state.net) soccerIn(state, d);
      },
      () => {},
    );
  });
  if (!ARS.kept) soccerSend(state, true); // a match that goes on speaks once it is itself again
};
function soccerSend(state, force) {
  const net = state.net;
  if (!net || !net.my) return;
  const time = performance.now(),
    host = net.role === 'host';
  if (!force) {
    if (host) {
      if (time - net.last < 110) return;
    } else if (!(net.dirty && time - net.last >= 60) && time - net.last < 1000) {
      if (net.dirty && !net.tm)
        net.tm = setTimeout(() => {
          net.tm = 0;
          soccerSend(state);
        }, 65);
      return;
    }
  }
  net.last = time;
  net.dirty = 0;
  let body;
  if (host) {
    state.aimN = [0, 1].map(t => {
      const A = Z.aimInfo(state, t);
      return A
        ? {
            ux: +A.ux.toFixed(3),
            uy: +A.uy.toFixed(3),
            p: +A.p.toFixed(2),
            shot: A.shot,
            dist: +A.dist.toFixed(1),
            loft: A.loft,
            tx: +A.tx.toFixed(1),
            ty: +A.ty.toFixed(1),
            cy: A.cy,
          }
        : null;
    });
    const Zs = {};
    SNAPSHOT_KEYS.forEach(k => (Zs[k] = state[k]));
    Zs.go = net.goAt ? Math.max(0, net.goAt - time) : 0;
    Zs.cam = state.cam;
    body = {
      rs: 1,
      host: 1,
      on: state.ph === 'lobby' ? 0 : 1,
      at: now(),
      kit: state.M.my.kit,
      s: JSON.stringify(Zs, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)),
    };
  } else body = { rs: 1, host: 0, sid: net.sid, at: now(), kit: KITK.get().k, acts: JSON.stringify(net.out) };
  attempt(() => net.my.set(body).catch(() => {}));
}
function soccerIn(state, packet) {
  const net = state.net;
  if (!packet || !packet.rs) return;
  const fresh = !packet.bye && Math.abs(now() - packet.at) < 8000;
  if (net.role === 'host') {
    if (packet.host) {
      if (fresh && LiveLink.givesWay(state.ph === 'lobby', packet)) {
        net.role = 'guest';
        state.cfg.role = 'guest';
        state.me = 1;
        state.wx = null;
        net.last = 0;
        soccerSend(state, true);
        attempt(() => soccerApply(state, JSON.parse(packet.s)));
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
    if (state.ph === 'lobby' && packet.kit != null) {
      let kit = packet.kit;
      if (kit === state.M.my.kit) kit = (kit + 1) % KITS.length;
      state.M.op.kit = kit;
      state.P.forEach(p => {
        if (p.t === 1) p.kit = KITS[kit];
      });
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
    acts.forEach(act => {
      if (act.n <= net.seen) return;
      net.seen = act.n;
      if (state.over) return;
      const b = { bx: act.x, by: act.y };
      if (state.ph === 'pen' && act.k === 'u' && state.pen && state.pen.t === 1) return Z.penUp(state, 1, b);
      if (state.ph === 'pen' && act.k === 'm' && state.in[1].pd) {
        state.in[1].pc = b;
        return;
      }
      if (state.ph === 'pen' && act.k === 'd' && state.pen && state.pen.t !== 1 && act.Y != null) {
        if (state.pen.dv == null) {
          state.pen.dv = act.Y < MID - 1.2 ? -1 : act.Y > MID + 1.2 ? 1 : 0;
        }
        return;
      }
      Z.hIn(state, 1, act.k, b, act.rt, { X: act.X, Y: act.Y });
    });
    return;
  }
  if (!packet.host) return;
  if (packet.bye) {
    if (packet.s && !state.final) attempt(() => soccerApply(state, JSON.parse(packet.s)));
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
  soccerApply(state, z);
}
function soccerApply(state, z) {
  const net = state.net,
    old = state.P || [];
  net.go = z.go;
  state.camT = z.cam;
  const over = z.over;
  delete z.cam;
  delete z.go;
  delete z.over;
  (z.P || []).forEach((q, i) => {
    const o = old[i];
    q._tx = q.x;
    q._ty = q.y;
    if (o && hyp(o.x - q.x, o.y - q.y) < 6) {
      q.x = o.x;
      q.y = o.y;
    }
  });
  const ball = state.ball;
  Object.assign(state, z);
  state.me = 1;
  state.hum = [1, 1];
  if (ball && state.ball && hyp(ball.x - state.ball.x, ball.y - state.ball.y) < 5) {
    state.ball._tx = state.ball.x;
    state.ball._ty = state.ball.y;
    state.ball.x = ball.x;
    state.ball.y = ball.y;
  }
  if (!state.cam || Math.abs(state.cam.x - state.camT.x) > 30) state.cam = Object.assign({}, state.camT);
  if (over && state.final)
    setTimeout(() => {
      if (ARS && ARS.S === state) state.over = true;
    }, 800);
}
Z.gEv = function (state, k, b) {
  const net = state.net;
  if (!net) return;
  if (state.ph === 'lobby' || state.ph === 'count') return;
  const w = this.toW(state, b),
    e = {
      n: ++net.seq,
      k,
      x: +b.bx.toFixed(1),
      y: +b.by.toFixed(1),
      X: +w.X.toFixed(2),
      Y: +w.Y.toFixed(2),
      rt: +(performance.now() / 1000).toFixed(3),
    };
  const Ls = net.out[net.out.length - 1];
  if (k === 'm' && Ls && Ls.k === 'm' && !net.sentM) net.out[net.out.length - 1] = e;
  else net.out.push(e);
  net.sentM = 0;
  if (net.out.length > 40) net.out.splice(0, net.out.length - 40);
  net.dirty = 1;
  // draw our own aim right away
  if (k === 'd') net.dn = b;
  if (k === 'm' && net.dn) net.cur = b;
  if (k === 'u') {
    net.dn = null;
    net.cur = null;
  }
  soccerSend(state);
};
function guestStep(state, dt) {
  const k = Math.min(1, dt * 14);
  (state.P || []).forEach(p => {
    if (p._tx == null) return;
    p.x += (p._tx - p.x) * k;
    p.y += (p._ty - p.y) * k;
  });
  const ball = state.ball;
  if (ball && ball._tx != null) {
    ball.x += (ball._tx - ball.x) * k;
    ball.y += (ball._ty - ball.y) * k;
  }
  if (state.camT && state.cam) {
    state.cam.x += (state.camT.x - state.cam.x) * k;
    state.cam.y += (state.camT.y - state.cam.y) * k;
  }
}

Z.step = function (state, dt) {
  if (!state.live) return Z.stepMatch(state, dt);
  const net = state.net;
  if (!net) {
    return Z.stepMatch(state, dt);
  }
  if (net.role === 'guest') {
    guestStep(state, dt);
    soccerSend(state);
    return;
  }
  const now = performance.now();
  if (state.ph === 'lobby') {
    if (net.ot && now - net.ot < 4000 && !net.gone) {
      state.ph = 'count';
      net.goAt = now + 3000;
    }
    soccerSend(state);
    return;
  }
  if (state.ph === 'count') {
    if (now >= net.goAt) {
      net.goAt = 0;
      this.nextChance(state);
    }
    soccerSend(state);
    return;
  }
  if (LiveLink.silent(net) && !state.final) {
    soccerSend(state);
    return;
  }
  Z.stepMatch(state, dt);
  soccerSend(state, !!state.over || !!state.final);
};
/* penalties: the kicker's drag is read on up */
Z.hIn = function (state, t, k, b, rt, wp) {
  if (state.ph === 'pen' && state.pen) {
    if (k === 'u' && state.pen.t === t) return this.penUp(state, t, b);
    if (k === 'm' && state.in[t].pd) {
      state.in[t].pc = b;
      return;
    }
  }
  return Z.fingerIn(state, t, k, b, rt, wp);
};

/* the guest draws its own drag right away (the host's copy arrives a moment later) */

Z.aimInfo = function (state, t) {
  if (state.net && state.net.role === 'guest') {
    if (t !== state.me) return null;
    const net = state.net;
    if (!net.dn || !net.cur || !this.hasBall(state, t)) return null;
    const I = { d: net.dn, c: net.cur };
    const sv = state.in[t];
    state.in[t] = I;
    const r = Z.aimHere(state, t);
    state.in[t] = sv;
    return r;
  }
  return Z.aimHere(state, t);
};

function soccerStop(state) {
  const net = state && state.net;
  if (!net) return;
  attempt(() => net.unsub?.());
  attempt(() => net.my && net.my.bye({ rs: 1, host: net.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {}));
  state.net = null;
}
/* lost connection */

Z.draw = function (ctx, state, t) {
  Z.drawMatch(ctx, state, t);
  const net = state.net;
  if (!state.live || !net || state.final) return;
  const now = performance.now();
  if ((net.gone || (net.ot && now - net.ot > LiveLink.SILENT_MS)) && state.ph !== 'lobby') {
    const geometry = geo(state);
    ctx.save();
    if (geometry.rot) {
      ctx.translate(100, 0);
      ctx.rotate(Math.PI / 2);
    } else ctx.scale(geometry.k, geometry.k);
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(0, 40, geometry.W, 20);
    ctx.fillStyle = '#fff';
    ctx.font = '4px PS2P';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      net.gone ? `${String(nameOf(other(me))).toUpperCase()} LEFT THE GAME` : 'LOST CONNECTION...',
      geometry.W / 2,
      48,
    );
    ctx.font = '2.6px PS2P';
    ctx.fillText(net.gone ? 'Tap the menu button to leave' : 'Waiting for their phone', geometry.W / 2, 54.5);
    ctx.restore();
  }
};

/* season vs the computer + the game card */
const TEAMS = [
  ['Harbor Town', 1, 3],
  ['Pine Hill', 4, 2],
  ['Red Rock', 6, 3],
  ['Kingsport', 3, 4],
  ['Westfield', 8, 2],
  ['Northgate', 2, 3],
  ['Riverside', 5, 4],
  ['Ashford', 9, 2],
  ['Lakeview', 7, 5],
];
