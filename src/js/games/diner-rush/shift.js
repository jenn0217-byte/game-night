/* Diner Rush: taps, the walk of the servers and the clock of the shift */
/* the one place a tap changes the game. pi = which waitress did it */
const TAP_AGAIN = 0.45; // seconds
const doAct = (state, act, playerIndex) => {
  const layout = D.lay(state),
    server = state.fl[playerIndex];
  if (!server || state.over) return;
  if (act.a === 'seat') {
    const li = state.L.findIndex(c => c.id === act.g),
      T = state.tab[act.i];
    if (li < 0 || !T || T.st !== 'free' || state.L[li].n > (T.cap || 4)) return;
    const mine = playerIndex === state.meI,
      keep = !mine && state.sel >= 0 && state.L[state.sel] ? state.L[state.sel].id : null,
      drag = state.drag;
    state.sel = li;
    state.ch = state.chs[playerIndex];
    seatAt(
      state,
      act.i,
      layout.tab[act.i][0],
      layout.tab[act.i][1],
      act.pick && act.pick.length === state.L[li].n ? act.pick : undefined,
      act.pick ? 0 : walkingTime(state, layout, act.i, state.L[li], li),
    );
    state.chs[playerIndex] = state.ch;
    if (T.c && T.c.baby && !T.hc) T.st = 'baby';
    if (keep != null) {
      state.sel = state.L.findIndex(c => c.id === keep);
      state.drag = state.sel >= 0 ? drag : null;
      if (state.drag) state.drag.i = state.sel;
    }
    return;
  }
  if (act.a === 'catch') {
    const k = state.run.findIndex(r => r.id === act.g);
    if (k < 0) return;
    const r = state.run.splice(k, 1)[0],
      pts = Math.round(r.tip * 2 * (state.cfg.pay || 1));
    state.score += pts;
    state.tips[playerIndex] += pts;
    dnPop(state, 'CAUGHT! +' + pts, r.x, r.y - 24, '#7CFF8A', true);
    playEffect('coin');
    return;
  }
  if (act.a === 'clr') {
    server.q.length = 0;
    server.walk = false;
    return;
  }
  if (act.a === 'q') {
    const o = act.o;
    if (window.dinerDoubleTap && dinerDoubleTap(state, server, o, playerIndex)) return;
    if (server.q.length >= 8) return;
    const planned = server.q.findIndex(q => q.k === o.k && q.i === o.i && q.j === o.j);
    if (planned >= 0) {
      /* a second tap a moment later takes the plan back; two taps in a row are only a quick finger */
      if (state.t - server.q[planned].at < TAP_AGAIN) return;
      server.q.splice(planned, 1);
      if (!planned) server.walk = false;
      if (playerIndex === state.meI) playEffect('tok', { vol: 0.3, pitch: 0.8 });
      return;
    }
    const taken = f => state.fl.some(G => G !== server && G.q.some(f));
    if (o.k === 'tab') {
      const T = state.tab[o.i];
      if (!T) return;
      if (taken(q => q.k === 'tab' && q.i === o.i)) {
        /* one sign is enough, however often the table is tapped */
        if (playerIndex === state.meI && !(state.t - T.takenSign < 1.2)) {
          T.takenSign = state.t;
          dnPop(state, 'TAKEN', layout.tab[o.i][0], layout.tab[o.i][1] - 30, '#fff');
        }
        return;
      }
    }
    if (o.k === 'pass') {
      if (!state.pass[o.j] || taken(q => q.k === 'pass' && q.j === o.j)) return;
    }
    server.q.push({ k: o.k, i: o.i, j: o.j, at: state.t });
  }
};
const sendAct = (state, a) => {
  if (state.net && state.net.role === 'guest') {
    const tap = Object.assign({ n: ++state.net.seq }, a);
    state.net.out.push(tap);
    (state.net.shown = state.net.shown || []).push({ ...tap, at: performance.now() });
    showTap(state, tap);
    if (state.net.out.length > 14) state.net.out.shift();
    netSend(state, true);
  } else doAct(state, a, state.meI);
};
/* what is at this point of the room gets its tap; false when nothing is there */
const tapAt = (state, layout, point) => {
  const enqueue = o => {
    sendAct(state, { a: 'q', o });
    playEffect('tick', { vol: 0.4 });
  };
  const group = guestAt(state, layout, point);
  if (group >= 0) {
    state.drag = { i: group, x: point.x, y: point.y, was: state.sel === group, moved: false };
    state.sel = group;
    playEffect('tick');
    return true;
  }
  for (const r of state.run)
    if (near(point, r.x, r.y - 8, 10, 11)) {
      sendAct(state, { a: 'catch', g: r.id });
      return true;
    }
  for (const sp of state.spill)
    if (near(point, sp.x, sp.y, 8, 5)) {
      enqueue({ k: 'mop', i: sp.id });
      return true;
    }
  if (state.cfg.baby && near(point, layout.W * 0.255, 61, 6, 8)) {
    enqueue({ k: 'hc' });
    return true;
  }
  for (let i = 0; i < state.tab.length; i++) {
    const [x, y] = layout.tab[i],
      T = state.tab[i],
      textScale = state._ts || 1;
    if (
      !(T.ctr
        ? near(point, x, y - 11 * (state._cs || 1), 7 * (state._cs || 1), 14 * (state._cs || 1))
        : near(point, x, y - 11 * textScale, 18 * textScale, 14 * textScale))
    )
      continue;
    if (state.sel >= 0 && state.L[state.sel] && T.st === 'free' && !dinerFits(state, T)) {
      dinerTooBig(state, T, i, x, y);
      return true;
    }
    if (state.sel >= 0 && state.L[state.sel] && T.st === 'free') {
      sendAct(state, { a: 'seat', g: state.L[state.sel].id, i });
      state.sel = -1;
      state.drag = null;
      return true;
    }
    enqueue({ k: 'tab', i });
    return true;
  }
  if (near(point, layout.pod[0], layout.pod[1] - 6, 8, 9)) {
    enqueue({ k: 'pod' });
    return true;
  }
  if (near(point, layout.x1 - 6, layout.K - 15, 6, 8)) {
    enqueue({ k: 'drink' });
    return true;
  }
  if (near(point, layout.clip[0], layout.clip[1] - 3, 8, 10)) {
    enqueue({ k: 'clip' });
    return true;
  }
  if (window.dinerFlipDue(state) && point.y < layout.K - 13 && point.x > layout.x0 && point.x < layout.x1 - 12) {
    enqueue({ k: 'clip' });
    return true;
  }
  if (near(point, layout.tub[0], layout.tub[1] - 6, 10, 10)) {
    enqueue({ k: 'tub' });
    return true;
  }
  for (let j = 0; j < 3; j++) {
    const [x, y] = layout.pass[j];
    if (state.pass[j] && near(point, x, y - 3, 7, 9)) {
      enqueue({ k: 'pass', j });
      return true;
    }
  }
  return false;
};
/*
 * A finger that lands just beside something means it: the middle of the nearest thing with a job to do,
 * at most a finger's width away. Ready plates stand on a counter with nothing else around, so they reach further.
 */
const nearestThing = (state, layout, point) => {
  const size = state._ts || 1,
    choosing = state.sel >= 0 && !!state.L[state.sel],
    things = [
      [...layout.pod, -6, 8, 9, 5],
      [layout.x1 - 6, layout.K, -15, 6, 8, 9],
      [...layout.clip, -3, 8, 10, 7],
      [...layout.tub, -6, 10, 10, 5],
      ...layout.pass.filter((place, j) => state.pass[j]).map(place => [...place, -3, 7, 9, 12]),
      ...layout.tab.flatMap((place, i) => {
        const table = state.tab[i];
        if (!table || table.ctr || (table.st === 'free' && !choosing)) return [];
        return [[...place, -11 * size, 18 * size, 14 * size, choosing ? 3 : 5]];
      }),
    ];
  let best = null,
    least = Infinity;
  for (const [x, y, up, wide, high, reach] of things) {
    const away = Math.hypot(Math.max(0, Math.abs(point.x - x) - wide), Math.max(0, Math.abs(point.y - y - up) - high));
    if (away < reach && away < least) {
      least = away;
      best = { x, y: y + up };
    }
  }
  return best;
};
/*
 * On a computer a key is a tap on the same place: the numbers are the tables, Space picks the next group in the line,
 * Q is the order rail, W the next dish that is ready, E the coffee, R the dishes, H the high chairs, T the podium.
 */
window.dinerKey = (state, code) => {
  if (window.dinerPageKey(state, code)) return true;
  const table = /^(?:Digit|Numpad)([1-9])$/.exec(code);
  if (!table && !/^(?:Space|Enter|Key[QWERHT])$/.test(code)) return false;
  if (state.phase === 'intro') {
    if (!table) D.down(state, { x: 50, y: 50 });
    return true;
  }
  if (state.phase !== 'play') return true;
  const layout = D.lay(state),
    mine = state.fl[state.meI].q;
  let place = null;
  if (table) {
    const i = +table[1] - 1,
      at = layout.tab[i];
    if (at) place = { x: at[0], y: at[1] - 11 * ((state.tab[i].ctr ? state._cs : state._ts) || 1) };
  } else if (code === 'Space' || code === 'Enter') {
    const waiting = Math.min(6, state.L.length);
    state.drag = null;
    if (waiting) {
      state.sel = (state.sel + 1) % waiting;
      playEffect('tick');
    }
  } else if (code === 'KeyW') {
    const ready = layout.pass.findIndex((_, j) => state.pass[j] && !mine.some(job => job.k === 'pass' && job.j === j));
    if (ready >= 0) place = { x: layout.pass[ready][0], y: layout.pass[ready][1] - 3 };
  } else {
    const [x, y] = {
      KeyQ: [layout.clip[0], layout.clip[1] - 3],
      KeyE: [layout.x1 - 6, layout.K - 15],
      KeyR: [layout.tub[0], layout.tub[1] - 6],
      KeyH: [layout.W * 0.255, 61],
      KeyT: [layout.pod[0], layout.pod[1] - 6],
    }[code];
    place = { x, y };
  }
  if (place) tapAt(state, layout, place);
  return true;
};
D.tapFloor = function (state, p0) {
  if (state.phase === 'intro') {
    state.phase = 'play';
    state.t = 0;
    playEffect('pop');
    return;
  }
  if (state.phase !== 'play') return;
  const layout = this.lay(state),
    point = toL(state, p0);
  if (tapAt(state, layout, point)) return;
  const thing = nearestThing(state, layout, point);
  if (thing && tapAt(state, layout, thing)) return;
  playEffect('tok', { vol: 0.22, pitch: 0.7 });
  state.sel = -1;
};
D.move = function (state, p0) {
  const drag = state.drag;
  if (!drag) return;
  const point = toL(state, p0);
  if (Math.hypot(point.x - drag.x, point.y - drag.y) > 3) drag.moved = true;
  drag.px = point.x;
  drag.py = point.y;
};
D.up = function (state, p0) {
  const drag = state.drag;
  if (!drag) return;
  state.drag = null;
  if (!drag.moved) {
    if (drag.was) state.sel = -1;
    return;
  }
  const point = toL(state, p0),
    layout = this.lay(state),
    customer = state.L[state.sel];
  state._drop = { x: point.x, y: point.y + 6, t: performance.now() };
  if (!customer) {
    state.sel = -1;
    return;
  }
  for (let i = 0; i < state.tab.length; i++) {
    const [x, y] = layout.tab[i],
      textScale = state._ts || 1;
    if (
      state.tab[i].st === 'free' &&
      (state.tab[i].ctr
        ? near(point, x, y - 12 * (state._cs || 1), 7 * (state._cs || 1), 19 * (state._cs || 1))
        : near(point, x, y - 12 * textScale, 21 * textScale, 19 * textScale))
    ) {
      if (customer.n > (state.tab[i].cap || 4)) {
        dinerTooBig(state, state.tab[i], i, x, y);
        state._sd = 2;
        break;
      }
      sendAct(state, { a: 'seat', g: customer.id, i, pick: rotCols(customer.cols, rotOf(point, x, y, customer.n)) });
      state._sd = 1;
      break;
    }
  }
  if (state._sd !== 1) {
    state._back = { id: customer.id, x: point.x, y: point.y + 6, t: performance.now() };
    if (!state._sd) {
      playEffect('thunk', { vol: 0.3, pitch: 1.4 });
    }
  }
  state._sd = 0;
  state.sel = -1;
};
const waitStep = (state, layout, server, pi, dt) => {
  if (server.busy > 0) {
    server.busy -= dt;
    return;
  }
  const task = server.q[0];
  if (!task) {
    server.walk = false;
    return;
  }
  const tgt =
    task.k === 'hc'
      ? [layout.W * 0.255 + 9, 67]
      : task.k === 'mop'
        ? dinerSpot(state, task.i, server)
        : task.k === 'tab'
          ? [
              layout.tab[task.i][0] + (state.fl.length > 1 ? (pi ? 5 : -5) : 0),
              layout.tab[task.i][1] - (state.tab[task.i].ctr ? -2.5 : behind(layout.tab[task.i][1])),
            ]
          : task.k === 'clip'
            ? [layout.clip[0] + 11, layout.clip[1] + 17]
            : task.k === 'tub'
              ? [layout.tub[0] - 13, layout.tub[1] + 6.5]
              : task.k === 'pod'
                ? [layout.pod[0] + 11, layout.pod[1] - 1]
                : task.k === 'drink'
                  ? [layout.x1 - 8, layout.K + 8]
                  : [layout.pass[task.j][0], layout.pass[task.j][1] + 17];
  const distance = Math.hypot(tgt[0] - server.x, tgt[1] - server.y * state.H);
  server.vs = Math.min(1, (server.vs || 0.6) + dt * 9);
  const speed =
      dt *
      109 *
      server.vs *
      Math.max(0.55, Math.min(1, distance / 2.2)) *
      (1 + 0.08 * ((server.up || state.up).shoes || 0)) *
      (server.hand && server.hand.length ? 1 + 0.1 * ((server.up || state.up).skill || 0) : 1) *
      (state.spill.some(sp => Math.hypot(sp.x - server.x, sp.y - server.y * state.H) < 8) ? 0.4 : 1),
    cy = server.y * state.H;
  server.walk = true;
  if (!task.path) task.path = planPath(state, layout, server, tgt);
  server.ph = (server.ph || 0) + (speed / 4.6) * Math.PI;
  if (task.path.length > 1 && Math.hypot(task.path[0][0] - server.x, task.path[0][1] - cy) < 3.6) task.path.shift();
  const wp = task.path[0],
    dx = wp[0] - server.x,
    dy = wp[1] - cy,
    distanceNow = Math.hypot(dx, dy);
  if (Math.abs(dx) > 1.2) server.face = dx < 0 ? -1 : 1;
  if (distanceNow > speed) {
    const hx = server.hx == null ? dx / distanceNow : server.hx,
      hy = server.hy == null ? dy / distanceNow : server.hy,
      k = distanceNow < 5 ? 1 : Math.min(1, dt * 16);
    let ux = hx + (dx / distanceNow - hx) * k,
      uy = hy + (dy / distanceNow - hy) * k;
    const distance = Math.hypot(ux, uy) || 1;
    ux /= distance;
    uy /= distance;
    server.hx = ux;
    server.hy = uy;
    server.x += ux * speed;
    server.y += (uy * speed) / state.H;
    return;
  }
  if (task.path.length > 1) {
    server.x = wp[0];
    server.y = wp[1] / state.H;
    task.path.shift();
    return;
  }
  server.hx = server.hy = null;
  server.x = tgt[0];
  server.y = tgt[1] / state.H;
  server.walk = false;
  server.q.shift();
  server.busy = 0.18;
  server.busyWith = '';
  server.vs = server.q.length ? 1 : 0.6;
  /* every job takes a moment that can be seen */
  const does = act => {
    serverDoes(state, server, act);
    server.busy = { lower: 0.4, drop: 0.4, write: 0.36, reach: 0.34 }[act] || 0.26;
    server.busyWith = act;
  };
  if (task.k === 'tab') {
    const T = state.tab[task.i],
      x = layout.tab[task.i][0],
      y = layout.tab[task.i][1];
    if (T.st === 'baby') {
      if (server.hc) {
        does('lower');
        server.hc = 0;
        T.hc = 1;
        T.st = 'menu';
        T.t = tyOf(T.c).menu + state.rnd() * 1.2;
        love(state, T.c, 1, x, y - 22);
        dnPop(state, 'THANK YOU!', x, y - 30, '#7CFF8A');
        playEffect('pop');
      }
    } else if (T.st === 'order' && window.dinerLoad(server) >= window.dinerTrayRoom(state, server)) {
      window.dinerHandsFull(state, server);
    } else if (T.st === 'order') {
      does('write');
      server.order.push({ i: task.i, f: T.c.f });
      T.st = 'kitchen0';
      love(state, T.c, 0.5, x, y - 22);
      act(state, 'order', 20, x, y - 30);
      playEffect('tick');
    } else if (
      (T.st === 'wait' || T.st === 'kitchen0' || T.st === 'kitchen') &&
      server.hand.some(h => h.i === task.i)
    ) {
      server.hand.splice(
        server.hand.findIndex(h => h.i === task.i),
        1,
      );
      does('lower');
      T.st = 'eat';
      T.t = tyOf(T.c).eat + state.rnd() * 1.5;
      love(state, T.c, 0.8 + dinerServeBonus(state, T), x, y - 22);
      act(state, 'serve', 30, x, y - 30);
      playEffect('clunk');
      dinerImpact('light');
    } else if (T.st === 'check') {
      const ty = tyOf(T.c),
        tip = Math.round(
          Math.max(1, T.c.p) *
            7 *
            T.c.n *
            ty.tip *
            (T.c.des ? 1.4 : 1) *
            (T.c.b2 ? 1.6 : 1) *
            (T.c.vip ? 3 : 1) *
            (T.c.party ? 1.3 : 1) *
            (1 + 0.05 * ((state.up && state.up.menu) || 0)) *
            dinerBonus(state, 'tip', T.c),
        );
      does('lower');
      state.served += T.c.n;
      state.tips[pi] += act(state, 'check', tip, x, y - 30, '#7CFF8A');
      dinerReview(state, T.c, x, y);
      T.st = 'dirty';
      T.c = null;
      T.hc = 0;
      playEffect('coin');
    } else if (T.st === 'dirty' && window.dinerLoad(server) >= window.dinerTrayRoom(state, server)) {
      window.dinerHandsFull(state, server);
    } else if (T.st === 'dirty') {
      if (server.dish < dinerDishRoom(state, server)) {
        does('lower');
        server.dish++;
        T.st = 'free';
        act(state, 'clear', 20, x, y - 24);
        playEffect('clank', { vol: 0.35 });
      }
    }
    if (T.c && server.drink && T.st !== 'baby') {
      dinerCoffee(state, server, T, x, y);
    }
    if (task.clr) dinerClearTable(state, server, T, task.i, x, y);
  } else if (task.k === 'clip') {
    window.dinerFlipAll?.(state, server);
    if (server.order.length) {
      does('reach');
      server.order.forEach(options => {
        const T = state.tab[options.i];
        if (T.c && T.st === 'kitchen0') {
          const t = (tyOf(T.c).k === 'biz' ? 3.2 : 4.5) * state.cfg.cook * (1 - 0.09 * (state.up.oven || 0));
          state.kit.push({ i: options.i, f: options.f, t, whole: t });
          T.st = 'kitchen';
        }
      });
      server.order = [];
      playEffect('note', { pitch: 1.4 });
    }
  } else if (task.k === 'tub') {
    if (server.dish) {
      does('drop');
      server.dish = 0;
      playEffect('clank', { vol: 0.4 });
    }
  } else if (task.k === 'pod') {
    window.dinerRelightTorch?.(state, server);
    if (!(state.podCd > 0) && state.L.length) {
      does('wave');
      state.podCd = 10 * dinerBonus(state, 'pod');
      state.L.forEach((c, i) =>
        love(state, c, 1.5, layout.line[Math.min(i, 5)][0], layout.line[Math.min(i, 5)][1] - 20),
      );
      dnPop(state, 'WELCOME!', layout.pod[0], layout.pod[1] - 16, '#FF8FB8');
      playEffect('pop');
    }
  } else if (task.k === 'hc') {
    if (!server.hc && window.dinerLoad(server) >= window.dinerTrayRoom(state, server)) {
      window.dinerHandsFull(state, server);
    } else if (!server.hc) {
      does('reach');
      server.hc = 1;
      playEffect('pop');
    }
  } else if (task.k === 'mop') {
    const k = state.spill.findIndex(sp => sp.id === task.i);
    if (k >= 0) {
      state.spill.splice(k, 1);
      does('mop');
      server.busy = 1;
      const b = Math.round(15 * (state.cfg.pay || 1));
      state.score += b;
      dnPop(state, 'MOPPED +' + b, server.x, server.y * state.H - 22, '#9BD8FF');
      playEffect('pop');
    }
  } else if (task.k === 'drink') {
    if (!(state.drinkCd > 0) && !server.drink && window.dinerLoad(server) >= window.dinerTrayRoom(state, server)) {
      window.dinerHandsFull(state, server);
    } else if (!(state.drinkCd > 0) && !server.drink) {
      does('reach');
      /* a milkshake when somebody is waiting for one */
      server.drink = state.tab.some(T => T.c && T.c.shake && !T.c.shook) ? 2 : 1;
      playEffect('pop');
    }
  } else if (task.k === 'pass') {
    const o = state.pass[task.j];
    if (o && window.dinerLoad(server) >= window.dinerTrayRoom(state, server)) {
      window.dinerHandsFull(state, server);
    } else if (o) {
      does('reach');
      server.hand.push(o);
      state.pass[task.j] = null;
      const T = state.tab[o.i];
      if (T.c && T.st === 'kitchen') T.st = 'wait';
      playEffect('pop');
    }
  }
};
/* groups who are still in the line or at a table */
const guestsLeft = state => state.L.length + state.tab.filter(T => T.c).length;
const sim = (state, dt) => {
  const settings = state.cfg,
    layout = D.lay(state);
  if (state.stars <= 0 && state.t < state.T) {
    state.T = state.t;
    dnPop(state, '3 STRIKES. DOORS SHUT!', layout.W / 2, 50, '#FF5A5A', true);
  }
  const closed = state.t >= state.T;
  if (closed) {
    if (!state.shut) {
      state.shut = true;
      if (state.stars > 0 && guestsLeft(state))
        dnPop(state, 'DOORS CLOSED. FINISH THE LAST GUESTS!', layout.W / 2, 50, '#FFD21F', true);
    }
    if (state.stars <= 0 && state.t >= state.T + 40 && state.L.length) {
      state.L = [];
      state.sel = -1;
      state.drag = null;
      state._home = state.t;
      attempt(() => dnPop(state, 'THE LINE WENT HOME', D.lay(state).W / 2, 50, '#fff', true));
    }
    if (
      (!state.tab.some(T => T.c) &&
        !state.L.length &&
        !(state.run || []).length &&
        !(state._home && state.t >= state._home && state.t < state._home + 1.8)) ||
      state.t >= state.T + (state.stars <= 0 ? 42 : 240)
    ) {
      state.over = true;
      return;
    }
  }
  const sp = (1 + state.t / 150) * settings.rate * (1 + 0.06 * ((state.up && state.up.sign) || 0));
  if (settings.goal == null)
    while (state.score >= GOAL + 750 * (state.lvl - 1)) {
      state.lvl++;
      dnPop(state, 'LEVEL ' + state.lvl + '!', layout.W / 2, 52, '#FFE14A', true);
      playEffect('coin');
    }
  state.podCd -= dt;
  state.drinkCd -= dt;
  state.nextC -= dt * sp * (state.L.length >= 2 && !state.tab.some(T => T.st === 'free') ? 0.35 : 1);
  if (state.nextC <= 0 && !closed) {
    if (state.L.length < 6) {
      const r = state.rnd(),
        late = state.t > 35,
        ty = settings.kinds
          ? /* two kinds of guests: they take turns */
            settings.kinds[settings.kinds.length === 2 ? state.gid % 2 : Math.floor(r * settings.kinds.length)]
          : r < (late ? 0.3 : 0.45)
            ? 0
            : r < (late ? 0.55 : 0.75)
              ? 1
              : r < (late ? 0.75 : 0.92)
                ? 2
                : 3;
      const n = settings.ctr && state.rnd() < 0.22 ? 1 : dinerSize(state, settings),
        pal = COLS.slice(0, settings.colors),
        c1 = pal[Math.floor(state.rnd() * pal.length)],
        mix = false && pal.length > 1 && state.t > settings.mixAt && state.rnd() < 0.6,
        c2 = mix ? pal[(pal.indexOf(c1) + 1 + Math.floor(state.rnd() * (pal.length - 1))) % pal.length] : c1,
        cols = [];
      for (let k = 0; k < n; k++) cols.push(mix && k >= Math.ceil(n / 2) ? c2 : c1);
      state.L.push(
        dinerFlags(state, {
          id: ++state.gid,
          p: 5,
          n,
          cols,
          ty,
          sd: Math.floor(state.rnd() * 2),
          f: Math.floor(state.rnd() * 6),
        }),
      );
    }
    state.nextC = (state.t < 8 ? 2.5 : 6.5) + state.rnd() * 3;
  }
  state.L.forEach(
    c =>
      (c.p -=
        dt *
        tyOf(c).line *
        (settings.calm || 1) *
        (1 - 0.08 * (state.up.bench || 0)) *
        (window.dinerPatienceDrain ? dinerPatienceDrain(state) : 1) *
        dinerBonus(state, 'line', c)),
  );
  for (let i = state.L.length - 1; i >= 0; i--)
    if (state.L[i].p <= 0) {
      const gh = state.t >= state.T;
      state.L.splice(i, 1);
      if (!gh) {
        state.left++;
        state.stars = Math.max(0, state.stars - 1);
        state.score = Math.max(0, state.score - 50);
      }
      if (state.sel === i) {
        state.sel = -1;
        state.drag = null;
      } else if (state.sel > i) {
        state.sel--;
        if (state.drag) state.drag.i = state.sel;
      }
      dnPop(
        state,
        gh ? 'WENT HOME' : 'WALKED OUT  -50',
        layout.line[0][0] + 24,
        layout.line[Math.min(i, 5)][1] - (Math.abs(layout.line[Math.min(i, 5)][1] - 12 - 68.6) < 6 ? 20 : 12),
        gh ? '#fff' : '#FF5A5A',
      );
      playEffect('thunk', { pitch: 0.7 });
    }
  state.tab.forEach((T, i) => {
    if (!T.c) return;
    const customer = T.c,
      ty = tyOf(customer);
    if (T.st === 'menu') {
      T.t -= dt * dinerBonus(state, 'menu');
      if (T.t <= 0) T.st = 'order';
    } else if (T.st === 'eat') {
      T.t -= dt * dinerBonus(state, 'eat');
      if (T.t <= 0) {
        onDinerAte(state, T, i, layout);
        if (!T.c) return;
      }
    }
    if (
      T.st === 'order' ||
      T.st === 'wait' ||
      T.st === 'check' ||
      T.st === 'kitchen' ||
      T.st === 'kitchen0' ||
      T.st === 'baby'
    )
      customer.p -=
        dt *
        ty.tab *
        (state.cfg.calm || 1) *
        (T.st === 'kitchen' || T.st === 'kitchen0' ? 0.55 : 1) *
        (customer.critic ? 1.6 : 1) *
        (customer.vip ? 1.7 : 1) *
        (1 - 0.07 * (state.up.snack || 0)) *
        dinerBonus(state, 'pat', T) *
        (window.dinerPatienceDrain ? dinerPatienceDrain(state) : 1);
    customer.p -= dt * dinerNoise(state, i);
    if (customer.p <= 0) {
      state.left++;
      state.stars = Math.max(0, state.stars - 1);
      state.score = Math.max(0, state.score - 50);
      dnPop(state, 'WALKED OUT  -50', layout.tab[i][0], layout.tab[i][1] - 30, '#FF5A5A');
      state.kit = state.kit.filter(k => k.i !== i);
      state.pass = state.pass.map(x => (x && x.i === i ? null : x));
      state.fl.forEach(server => {
        server.hand = server.hand.filter(h => h.i !== i);
        server.order = server.order.filter(o => o.i !== i);
      });
      T.c = null;
      T.st = 'free';
      T.hc = 0;
      state.chs = [null, null];
      playEffect('thunk', { pitch: 0.7 });
    }
  });
  dinerWorld(state, layout, dt, closed);
  window.dinerTick?.(state, layout, dt);
  state.kit.forEach(k => (k.t -= dt * dinerBonus(state, 'kit', k)));
  for (let n = state.kit.length - 1; n >= 0; n--) {
    const k = state.kit[n];
    if (k.t <= 0) {
      const j = [0, 1, 2].find(j => !state.pass[j]);
      if (j !== undefined) {
        state.pass[j] = { i: k.i, f: k.f };
        window.dinerPassed?.(state, k);
        state.kit.splice(n, 1);
      }
    }
  }
  state.fl.forEach((server, pi) => {
    state.ch = state.chs[pi];
    waitStep(state, layout, server, pi, dt);
    state.chs[pi] = state.ch;
  });
};
D.stepShift = function (state, dt) {
  if (state.phase === 'intro') {
    state.t = 0;
    return;
  }
  if (state.net && !netStep(state, dt)) return;
  sim(state, dt);
  dinerAfter(state);
  if (state.over && state.net) netSend(state, true);
};
