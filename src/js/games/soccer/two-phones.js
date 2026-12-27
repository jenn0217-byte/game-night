/* Retro Soccer: one match on two phones */
/* LIVE: both phones at once */
const SNK = [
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
Z.liveInit = function (S) {
  const role = S.cfg.role;
  S.net = { role, seq: 0, out: [], seen: 0, last: 0, ot: 0, goAt: 0 };
  const db = store.db,
    gid = ARS && ARS.gid;
  if (!db || !gid) return;
  try {
    S.net.my = db.doc('live/' + gid + '_rs_' + me);
    S.net.unsub = db.doc('live/' + gid + '_rs_' + other(me)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (ARS && ARS.S === S && S.net) rsIn(S, d);
      },
      () => {},
    );
  } catch (e) {
    report(e);
  }
  rsSend(S, true);
};
function rsSend(S, force) {
  const N = S.net;
  if (!N || !N.my) return;
  const n = performance.now(),
    host = N.role === 'host';
  if (!force) {
    if (host) {
      if (n - N.last < 110) return;
    } else if (!(N.dirty && n - N.last >= 60) && n - N.last < 1000) {
      if (N.dirty && !N.tm)
        N.tm = setTimeout(() => {
          N.tm = 0;
          rsSend(S);
        }, 65);
      return;
    }
  }
  N.last = n;
  N.dirty = 0;
  let body;
  if (host) {
    S.aimN = [0, 1].map(t => {
      const A = Z.aimInfo(S, t);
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
    SNK.forEach(k => (Zs[k] = S[k]));
    Zs.go = N.goAt ? Math.max(0, N.goAt - n) : 0;
    Zs.cam = S.cam;
    body = {
      rs: 1,
      host: 1,
      at: Date.now(),
      kit: S.M.my.kit,
      s: JSON.stringify(Zs, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)),
    };
  } else body = { rs: 1, host: 0, at: Date.now(), kit: KITK.get().k, acts: JSON.stringify(N.out) };
  try {
    N.my.set(body).catch(() => {});
  } catch (e) {
    report(e);
  }
}
function rsIn(S, d) {
  const N = S.net;
  if (!d || !d.rs) return;
  const fresh = !d.bye && Math.abs(Date.now() - d.at) < 8000;
  if (N.role === 'host') {
    if (d.host) {
      if (fresh && S.ph === 'lobby' && me === 'p2') {
        N.role = 'guest';
        S.cfg.role = 'guest';
        S.me = 1;
        S.wx = null;
        N.last = 0;
        rsSend(S, true);
        try {
          rsApply(S, JSON.parse(d.s));
        } catch (e) {
          report(e);
        }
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
    if (S.ph === 'lobby' && d.kit != null) {
      let k = d.kit;
      if (k === S.M.my.kit) k = (k + 1) % KITS.length;
      S.M.op.kit = k;
      S.P.forEach(p => {
        if (p.t === 1) p.kit = KITS[k];
      });
    }
    let acts = [];
    try {
      acts = JSON.parse(d.acts || '[]');
    } catch (e) {
      report(e);
    }
    if (S.ph === 'lobby' || S.ph === 'count') {
      acts.forEach(a => {
        if (a.n > N.seen) N.seen = a.n;
      });
      return;
    }
    acts.forEach(a => {
      if (a.n <= N.seen) return;
      N.seen = a.n;
      if (S.over) return;
      const b = { bx: a.x, by: a.y };
      if (S.ph === 'pen' && a.k === 'u' && S.pen && S.pen.t === 1) return Z.penUp(S, 1, b);
      if (S.ph === 'pen' && a.k === 'm' && S.in[1].pd) {
        S.in[1].pc = b;
        return;
      }
      if (S.ph === 'pen' && a.k === 'd' && S.pen && S.pen.t !== 1 && a.Y != null) {
        if (S.pen.dv == null) {
          S.pen.dv = a.Y < MID - 1.2 ? -1 : a.Y > MID + 1.2 ? 1 : 0;
        }
        return;
      }
      Z.hIn(S, 1, a.k, b, a.rt, { X: a.X, Y: a.Y });
    });
    return;
  }
  if (!d.host) return;
  if (d.bye) {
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
  rsApply(S, z);
}
function rsApply(S, z) {
  const N = S.net,
    old = S.P || [];
  N.go = z.go;
  S.camT = z.cam;
  const ov = z.over;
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
  const ob = S.ball;
  Object.assign(S, z);
  S.me = 1;
  S.hum = [1, 1];
  if (ob && S.ball && hyp(ob.x - S.ball.x, ob.y - S.ball.y) < 5) {
    S.ball._tx = S.ball.x;
    S.ball._ty = S.ball.y;
    S.ball.x = ob.x;
    S.ball.y = ob.y;
  }
  if (!S.cam || Math.abs(S.cam.x - S.camT.x) > 30) S.cam = Object.assign({}, S.camT);
  if (ov && S.final)
    setTimeout(() => {
      if (ARS && ARS.S === S) S.over = true;
    }, 800);
}
Z.gEv = function (S, k, b) {
  const N = S.net;
  if (!N) return;
  if (S.ph === 'lobby' || S.ph === 'count') return;
  const w = this.toW(S, b),
    e = {
      n: ++N.seq,
      k,
      x: +b.bx.toFixed(1),
      y: +b.by.toFixed(1),
      X: +w.X.toFixed(2),
      Y: +w.Y.toFixed(2),
      rt: +(performance.now() / 1000).toFixed(3),
    };
  const Ls = N.out[N.out.length - 1];
  if (k === 'm' && Ls && Ls.k === 'm' && !N.sentM) N.out[N.out.length - 1] = e;
  else N.out.push(e);
  N.sentM = 0;
  if (N.out.length > 40) N.out.splice(0, N.out.length - 40);
  N.dirty = 1;
  /* draw our own aim right away */ if (k === 'd') N.dn = b;
  if (k === 'm' && N.dn) N.cur = b;
  if (k === 'u') {
    N.dn = null;
    N.cur = null;
  }
  rsSend(S);
};
function gStep(S, dt) {
  const k = Math.min(1, dt * 14);
  (S.P || []).forEach(p => {
    if (p._tx == null) return;
    p.x += (p._tx - p.x) * k;
    p.y += (p._ty - p.y) * k;
  });
  const B = S.ball;
  if (B && B._tx != null) {
    B.x += (B._tx - B.x) * k;
    B.y += (B._ty - B.y) * k;
  }
  if (S.camT && S.cam) {
    S.cam.x += (S.camT.x - S.cam.x) * k;
    S.cam.y += (S.camT.y - S.cam.y) * k;
  }
}
{
  const st0 = Z.step,
    in0 = Z.hIn;
  Z.step = function (S, dt) {
    if (!S.live) return st0.call(this, S, dt);
    const N = S.net;
    if (!N) {
      return st0.call(this, S, dt);
    }
    if (N.role === 'guest') {
      gStep(S, dt);
      rsSend(S);
      return;
    }
    const n = performance.now();
    if (S.ph === 'lobby') {
      if (N.ot && n - N.ot < 4000 && !N.gone) {
        S.ph = 'count';
        N.goAt = n + 3000;
      }
      rsSend(S);
      return;
    }
    if (S.ph === 'count') {
      if (n >= N.goAt) {
        N.goAt = 0;
        this.nextChance(S);
      }
      rsSend(S);
      return;
    }
    if (N.gone && !S.final) {
      rsSend(S);
      return;
    }
    st0.call(this, S, dt);
    rsSend(S, !!S.over || !!S.final);
  };
  /* penalties: the kicker's drag is read on up */
  Z.hIn = function (S, t, k, b, rt, wp) {
    if (S.ph === 'pen' && S.pen) {
      if (k === 'u' && S.pen.t === t) return this.penUp(S, t, b);
      if (k === 'm' && S.in[t].pd) {
        S.in[t].pc = b;
        return;
      }
    }
    return in0.call(this, S, t, k, b, rt, wp);
  };
}
/* the guest draws its own drag right away (the host's copy arrives a moment later) */
{
  const ai0 = Z.aimInfo;
  Z.aimInfo = function (S, t) {
    if (S.net && S.net.role === 'guest') {
      if (t !== S.me) return null;
      const N = S.net;
      if (!N.dn || !N.cur || !this.hasBall(S, t)) return null;
      const I = { d: N.dn, c: N.cur };
      const sv = S.in[t];
      S.in[t] = I;
      const r = ai0.call(this, S, t);
      S.in[t] = sv;
      return r;
    }
    return ai0.call(this, S, t);
  };
}
function rsStop(S) {
  const N = S && S.net;
  if (!N) return;
  try {
    N.unsub && N.unsub();
  } catch (e) {
    report(e);
  }
  try {
    N.my && N.my.set({ rs: 1, host: N.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {});
  } catch (e) {
    report(e);
  }
  S.net = null;
}
/* lost connection */
{
  const dr0 = Z.draw;
  Z.draw = function (c, S, t) {
    dr0.call(this, c, S, t);
    const N = S.net;
    if (!S.live || !N || S.final) return;
    const n = performance.now();
    if ((N.gone || (N.ot && n - N.ot > 6000)) && S.ph !== 'lobby') {
      const G = geo(S);
      c.save();
      if (G.rot) {
        c.translate(100, 0);
        c.rotate(Math.PI / 2);
      } else c.scale(G.k, G.k);
      c.fillStyle = 'rgba(0,0,0,.6)';
      c.fillRect(0, 40, G.W, 20);
      c.fillStyle = '#fff';
      c.font = '4px PS2P';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(N.gone ? 'SHE LEFT THE GAME' : 'LOST CONNECTION...', G.W / 2, 48);
      c.font = '2.6px PS2P';
      c.fillText(N.gone ? 'Tap the menu button to leave' : 'Waiting for their phone', G.W / 2, 54.5);
      c.restore();
    }
  };
}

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
