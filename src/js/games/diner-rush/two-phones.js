/* Diner Rush: the shift that two phones share */
/* live link */
const netStart = (state, role) => {
  state.net = { ...LiveLink.start(role), popn: 0, pn: 0, pl: [] };
  state.phase = 'lobby';
  const gid = ARS.gid;
  LiveLink.open(state, db => {
    state.net.my = LiveLink.doc(db.doc('live/' + gid + '_' + me));
    state.net.unsub = db.doc('live/' + gid + '_' + other(me)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d && d.dn && ARS && ARS.S === state) netIn(state, d);
      },
      () => {},
    );
  });
  if (!ARS.kept) netSend(state, true); // a shift that goes on speaks once it is itself again
};
const snapOf = state =>
  JSON.stringify({
    W: D.lay(state).W,
    depth: D.lay(state).depth,
    t: +state.t.toFixed(2),
    T: state.T,
    sc: state.score,
    st: state.stars,
    lv: state.lvl,
    lf: state.left,
    sv: state.served,
    L: state.L,
    tab: state.tab,
    pass: [0, 1, 2].map(j => state.pass[j] || null),
    kit: state.kit.length,
    cooking: state.kit.map(dish => [dish.i, +dishDone(dish).toFixed(2)]),
    rule: [state.torOut ? 1 : 0, state.spot == null ? -1 : state.spot, window.dinerFlipDue(state) ? 1 : 0],
    up: state.up,
    eqs: state.eqs,
    pc: state.podCd > 0 ? 1 : 0,
    dc: state.drinkCd > 0 ? 1 : 0,
    tips: state.tips,
    run: state.run,
    sp: state.spill,
    ph: state.phase,
    go: state.net.goAt ? Math.max(0, state.net.goAt - performance.now()) : 0,
    over: state.over ? 1 : 0,
    cfg: state.cfg,
    pops: state.net.pl,
    seen: state.net.seen,
    fl: state.fl.map(F => ({
      x: +F.x.toFixed(1),
      y: +(F.y * state.H).toFixed(1),
      hand: F.hand,
      dish: F.dish,
      drink: F.drink,
      hc: F.hc ? 1 : 0,
      order: F.order,
      face: F.face || 1,
      walk: F.walk ? 1 : 0,
      does: F.does && state.t - F.does.t < 1.2 ? F.does : 0,
      who: F.who,
      q: F.q.map(q => ({ k: q.k, i: q.i == null ? -1 : q.i, j: q.j == null ? -1 : q.j, clr: q.clr ? 1 : 0 })),
    })),
  });
const netSend = (state, force) => {
  const net = state.net;
  if (!net || !net.my) return;
  const time = performance.now(),
    host = net.role === 'host';
  if (!force && time - net.last < (host ? 150 : 900)) return;
  net.last = time;
  attempt(() =>
    net.my
      .set(
        host
          ? {
              dn: 1,
              host: 1,
              on: state.phase === 'lobby' ? 0 : 1,
              over: state.over ? 1 : 0,
              lv: state.cfg.lv,
              at: now(),
              s: snapOf(state),
            }
          : {
              dn: 1,
              host: 0,
              sid: net.sid,
              at: now(),
              acts: JSON.stringify(net.out),
              up: JSON.stringify(window.dinerSharedUpgrades ? dinerSharedUpgrades() : dinerProgress().up || {}),
            },
      )
      .catch(() => {}),
  );
};
const netIn = (state, packet) => {
  const net = state.net,
    fresh = !packet.bye && Math.abs(now() - packet.at) < 8000;
  if (net.role === 'host') {
    if (packet.host) {
      // we both started one: p2 gives way and joins p1
      if (fresh && LiveLink.givesWay(state.phase === 'lobby', packet)) {
        net.role = 'guest';
        if (ARS.dn) ARS.dn.role = 'guest';
        state.meI = 1;
        state.fl[0].who = other(me);
        state.fl[1].who = me;
        state.q = state.fl[1].q;
        netSend(state, true);
      }
      return;
    }
    if (!fresh) return;
    net.ot = performance.now();
    if (packet.up && !net.gup) {
      net.gup = 1;
      attempt(() => {
        const u = JSON.parse(packet.up);
        state.fl[1].up = u;
        (window.dinerRestaurantUpgrades || ['oven', 'snack', 'coffee', 'sign', 'menu']).forEach(
          dinerRestaurantUpgrade =>
            (state.up[dinerRestaurantUpgrade] = Math.max(
              state.up[dinerRestaurantUpgrade] || 0,
              u[dinerRestaurantUpgrade] || 0,
            )),
        );
        window.dinerMergeEquipment?.(state, u);
      });
    }
    let acts = [];
    attempt(() => (acts = JSON.parse(packet.acts || '[]')));
    LiveLink.meet(net, packet, acts);
    if (state.phase !== 'play') return;
    acts.forEach(act => {
      if (act.n > net.seen) {
        net.seen = act.n;
        doAct(state, act, 1);
      }
    });
    return;
  }
  if (!packet.host || !packet.s) return;
  if (packet.bye) net.gone = 1;
  else net.gone = 0;
  net.ot = performance.now();
  let z;
  try {
    z = JSON.parse(packet.s);
  } catch (_) {
    return;
  }
  const selId = state.sel >= 0 && state.L[state.sel] ? state.L[state.sel].id : null;
  if (!state.cfg || state.cfg.lv !== z.cfg.lv || state.tab.length !== z.tab.length) state.cfg = z.cfg;
  const { W, depth } = D.lay(state),
    sx = W / z.W,
    /* the floor of a tablet is deeper than that of a phone */
    down = y => deeper(y <= COUNTER_AISLE ? y : COUNTER_AISLE + (y - COUNTER_AISLE) / (z.depth || 1), depth),
    since = (net.ot - (net.heard || 0)) / 1000;
  net.heard = net.ot;
  /* seconds between two messages: a server walks evenly to where the last one saw her */
  net.gap = since < 1 ? (net.gap || 0.17) * 0.8 + Math.max(0.1, since) * 0.2 : 0.17;
  state.t = z.t;
  state.T = z.T;
  state.score = z.sc;
  state.stars = z.st;
  state.lvl = z.lv;
  state.left = z.lf;
  state.served = z.sv;
  state.L = z.L;
  state.tab = z.tab;
  state.pass = z.pass;
  state.kit = z.cooking ? z.cooking.map(([i, done]) => ({ i, done })) : Array(z.kit).fill(0);
  /* this restaurant's own rule: torch out, table in the spotlight, food to flip */
  if (z.rule) {
    state.torOut = z.rule[0];
    state.spot = z.rule[1] < 0 ? null : z.rule[1];
    state.flipSeen = z.rule[2];
  }
  /* what the restaurant has bought, so both phones show the same room */
  if (z.up) state.up = z.up;
  if (z.eqs) state.eqs = z.eqs;
  state.podCd = z.pc;
  state.drinkCd = z.dc;
  state.tips = z.tips;
  state.run = (z.run || []).map(r => Object.assign(r, { x: r.x * sx, y: down(r.y) }));
  state.spill = (z.sp || []).map(r => Object.assign(r, { x: r.x * sx, y: down(r.y) }));
  state.phase = z.ph;
  net.go = z.go;
  z.fl.forEach((f, k) => {
    let F = state.fl[k];
    if (!F) {
      F = state.fl[k] = makeFriend(k, f.who);
      F.x = f.x * sx;
      F.y = down(f.y) / state.H;
    }
    F.tx = f.x * sx;
    F.ty = down(f.y) / state.H;
    F.vx = (F.tx - F.x) / net.gap;
    F.vy = (F.ty - F.y) / net.gap;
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
    F.does = f.does || null;
    F.who = f.who;
    F.q = f.q;
  });
  showTaps(state, z.seen);
  state.flo = state.fl[0];
  state.q = state.fl[1] ? state.fl[1].q : [];
  state.sel = selId != null ? state.L.findIndex(c => c.id === selId) : -1;
  if (state.drag) {
    if (state.sel < 0) state.drag = null;
    else state.drag.i = state.sel;
  }
  (z.pops || []).forEach(pop => {
    if (pop.n > net.popn) {
      net.popn = pop.n;
      (state.dp = state.dp || []).push({
        s: pop.s,
        x: pop.x * sx,
        y: pop.y,
        col: pop.col,
        big: pop.big,
        t: performance.now(),
      });
    }
  });
  if (z.over) state.over = true;
};
/* returns true when this phone should run the game itself */
const netStep = (state, dt) => {
  const net = state.net,
    now = performance.now();
  if (net.role === 'guest') {
    if (state.phase !== 'play') state.t = 0;
    state.fl.forEach(server => {
      if (server.tx == null) return;
      const step = (at, to, speed) => (Math.abs(to - at) <= Math.abs(speed) * dt ? to : at + speed * dt);
      server.x = step(server.x, server.tx, server.vx);
      server.y = step(server.y, server.ty, server.vy);
    });
    netSend(state);
    return false;
  }
  if (state.phase === 'lobby') {
    state.t = 0;
    if (net.ot && now - net.ot < 4000) {
      state.phase = 'count';
      net.goAt = now + 3000;
    }
    netSend(state);
    return false;
  }
  if (state.phase === 'count') {
    state.t = 0;
    if (now >= net.goAt) {
      state.phase = 'play';
      net.goAt = 0;
    }
    netSend(state);
    return false;
  }
  netSend(state);
  return true;
};
/* The phone that does not run the shift shows its own taps at once and does not wait for the other phone to answer:
   the walk that was asked for gets its number, the group sits down. The next answers have the true picture. */
const showTap = (state, tap) => {
  const server = state.fl[state.meI];
  if (tap.a === 'q') {
    const { k, i = -1, j = -1 } = tap.o;
    if (!server || server.q.length >= 8 || server.q.some(q => q.k === k && q.i === i && q.j === j)) return;
    server.q.push({ k, i, j });
  }
  if (tap.a === 'seat') {
    const at = state.L.findIndex(guest => guest.id === tap.g),
      T = state.tab[tap.i];
    if (at < 0 || !T || T.st !== 'free') return;
    const [guest] = state.L.splice(at, 1);
    Object.assign(T, { st: 'menu', c: { ...guest, cols: tap.pick || guest.cols } });
  }
};
/* the taps that the other phone has not answered yet; on a very slow line a tap is shown for 1.5 seconds */
const showTaps = (state, seen) => {
  const { net } = state,
    time = performance.now();
  net.shown = (net.shown || []).filter(tap => tap.n > (seen || 0) && time - tap.at < 1500);
  net.shown.forEach(tap => showTap(state, tap));
};
const netStop = state => {
  const net = state && state.net;
  if (!net) return;
  attempt(() => net.unsub?.());
  attempt(() => net.my && net.my.bye({ dn: 1, host: net.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {}));
  state.net = null;
};

window.dnPopForBoth = (state, s, x, y, col, big) => {
  window.dnPopOne(state, s, x, y, col, big);
  const net = state.net;
  if (net && net.role === 'host') {
    net.pl.push({ n: ++net.pn, s, x, y, col: col || null, big: big ? 1 : 0 });
    if (net.pl.length > 10) net.pl.shift();
  }
};
