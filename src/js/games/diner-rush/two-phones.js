/* Diner Rush: the shift that two phones share */
/* live link */
const netStart = (S, role) => {
  S.net = { role, seq: 0, out: [], seen: 0, ot: 0, popn: 0, pn: 0, pl: [], last: 0, goAt: 0 };
  S.phase = 'lobby';
  const db = store.db,
    gid = ARS.gid;
  if (!db) return;
  try {
    S.net.my = db.doc('live/' + gid + '_' + me);
    S.net.unsub = db.doc('live/' + gid + '_' + other(me)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d && d.dn && ARS && ARS.S === S) netIn(S, d);
      },
      () => {},
    );
  } catch (e) {
    report(e);
  }
  netSend(S, true);
};
const snapOf = S =>
  JSON.stringify({
    W: D.lay(S).W,
    t: +S.t.toFixed(2),
    T: S.T,
    sc: S.score,
    st: S.stars,
    lv: S.lvl,
    lf: S.left,
    sv: S.served,
    L: S.L,
    tab: S.tab,
    pass: [0, 1, 2].map(j => S.pass[j] || null),
    kit: S.kit.length,
    pc: S.podCd > 0 ? 1 : 0,
    dc: S.drinkCd > 0 ? 1 : 0,
    tips: S.tips,
    run: S.run,
    sp: S.spill,
    ph: S.phase,
    go: S.net.goAt ? Math.max(0, S.net.goAt - performance.now()) : 0,
    over: S.over ? 1 : 0,
    cfg: S.cfg,
    pops: S.net.pl,
    fl: S.fl.map(F => ({
      x: +F.x.toFixed(1),
      y: +(F.y * S.H).toFixed(1),
      hand: F.hand,
      dish: F.dish,
      drink: F.drink,
      hc: F.hc ? 1 : 0,
      order: F.order,
      face: F.face || 1,
      walk: F.walk ? 1 : 0,
      who: F.who,
      q: F.q.map(q => ({ k: q.k, i: q.i == null ? -1 : q.i, j: q.j == null ? -1 : q.j, clr: q.clr ? 1 : 0 })),
    })),
  });
const netSend = (S, force) => {
  const N = S.net;
  if (!N || !N.my) return;
  const n = performance.now(),
    host = N.role === 'host';
  if (!force && n - N.last < (host ? 150 : 900)) return;
  N.last = n;
  try {
    N.my
      .set(
        host
          ? { dn: 1, host: 1, lv: S.cfg.lv, at: Date.now(), s: snapOf(S) }
          : {
              dn: 1,
              host: 0,
              at: Date.now(),
              acts: JSON.stringify(N.out),
              up: JSON.stringify(window.dinerSharedUpgrades ? dinerSharedUpgrades() : dnProg().up || {}),
            },
      )
      .catch(() => {});
  } catch (e) {
    report(e);
  }
};
const netIn = (S, d) => {
  const N = S.net,
    fresh = !d.bye && Math.abs(Date.now() - d.at) < 8000;
  if (N.role === 'host') {
    if (d.host) {
      /* we both started one: p2 gives way and joins p1 */ if (fresh && S.phase === 'lobby' && me === 'p2') {
        N.role = 'guest';
        if (ARS.dn) ARS.dn.role = 'guest';
        S.meI = 1;
        S.fl[0].who = other(me);
        S.fl[1].who = me;
        S.q = S.fl[1].q;
        netSend(S, true);
      }
      return;
    }
    if (!fresh) return;
    N.ot = performance.now();
    if (d.up && !N.gup) {
      N.gup = 1;
      try {
        const u = JSON.parse(d.up);
        S.fl[1].up = u;
        (window.dinerRestaurantUpgrades || ['oven', 'snack', 'coffee', 'sign', 'menu']).forEach(
          k => (S.up[k] = Math.max(S.up[k] || 0, u[k] || 0)),
        );
        window.dinerMergeEquipment && dinerMergeEquipment(S, u);
      } catch (e) {
        report(e);
      }
    }
    if (S.phase !== 'play') return;
    let acts = [];
    try {
      acts = JSON.parse(d.acts || '[]');
    } catch (e) {
      report(e);
    }
    acts.forEach(a => {
      if (a.n > N.seen) {
        N.seen = a.n;
        doAct(S, a, 1);
      }
    });
    return;
  }
  if (!d.host || !d.s) return;
  if (d.bye) {
    N.gone = 1;
    return;
  }
  N.ot = performance.now();
  let z;
  try {
    z = JSON.parse(d.s);
  } catch (_) {
    return;
  }
  const selId = S.sel >= 0 && S.L[S.sel] ? S.L[S.sel].id : null;
  if (!S.cfg || S.cfg.lv !== z.cfg.lv || S.tab.length !== z.tab.length) S.cfg = z.cfg;
  const sx = D.lay(S).W / z.W;
  S.t = z.t;
  S.T = z.T;
  S.score = z.sc;
  S.stars = z.st;
  S.lvl = z.lv;
  S.left = z.lf;
  S.served = z.sv;
  S.L = z.L;
  S.tab = z.tab;
  S.pass = z.pass;
  S.kit = Array(z.kit).fill(0);
  S.podCd = z.pc;
  S.drinkCd = z.dc;
  S.tips = z.tips;
  S.run = (z.run || []).map(r => Object.assign(r, { x: r.x * sx }));
  S.spill = (z.sp || []).map(r => Object.assign(r, { x: r.x * sx }));
  S.phase = z.ph;
  N.go = z.go;
  z.fl.forEach((f, k) => {
    let F = S.fl[k];
    if (!F) {
      F = S.fl[k] = mkF(k, f.who);
      F.x = f.x * sx;
      F.y = f.y / S.H;
    }
    F.tx = f.x * sx;
    F.ty = f.y / S.H;
    if (Math.abs(F.tx - F.x) > 40) {
      F.x = F.tx;
      F.y = F.ty;
    }
    F.hand = f.hand;
    F.dish = f.dish;
    F.drink = f.drink;
    F.hc = f.hc;
    F.order = f.order;
    F.face = f.face;
    F.walk = f.walk;
    F.who = f.who;
    F.q = f.q;
  });
  S.flo = S.fl[0];
  S.q = S.fl[1] ? S.fl[1].q : [];
  S.sel = selId != null ? S.L.findIndex(c => c.id === selId) : -1;
  if (S.drag) {
    if (S.sel < 0) S.drag = null;
    else S.drag.i = S.sel;
  }
  (z.pops || []).forEach(p => {
    if (p.n > N.popn) {
      N.popn = p.n;
      (S.dp = S.dp || []).push({ s: p.s, x: p.x * sx, y: p.y, col: p.col, big: p.big, t: performance.now() });
    }
  });
  if (z.over) S.over = true;
};
/* returns true when this phone should run the game itself */
const netStep = (S, dt) => {
  const N = S.net,
    n = performance.now();
  if (N.role === 'guest') {
    if (S.phase !== 'play') S.t = 0;
    S.fl.forEach(F => {
      if (F.tx == null) return;
      const k = Math.min(1, dt * 12);
      F.x += (F.tx - F.x) * k;
      F.y += (F.ty - F.y) * k;
    });
    netSend(S);
    return false;
  }
  if (S.phase === 'lobby') {
    S.t = 0;
    if (N.ot && n - N.ot < 4000) {
      S.phase = 'count';
      N.goAt = n + 3000;
    }
    netSend(S);
    return false;
  }
  if (S.phase === 'count') {
    S.t = 0;
    if (n >= N.goAt) {
      S.phase = 'play';
      N.goAt = 0;
    }
    netSend(S);
    return false;
  }
  netSend(S);
  return true;
};
const netStop = S => {
  const N = S && S.net;
  if (!N) return;
  try {
    N.unsub && N.unsub();
  } catch (e) {
    report(e);
  }
  try {
    N.my && N.my.set({ dn: 1, host: N.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {});
  } catch (e) {
    report(e);
  }
  S.net = null;
};
{
  const dp0 = window.dnPop;
  window.dnPop = (S, s, x, y, col, big) => {
    dp0(S, s, x, y, col, big);
    const N = S.net;
    if (N && N.role === 'host') {
      N.pl.push({ n: ++N.pn, s, x, y, col: col || null, big: big ? 1 : 0 });
      if (N.pl.length > 10) N.pl.shift();
    }
  };
}
