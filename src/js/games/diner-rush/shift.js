/* Diner Rush: taps, the walk of the servers and the clock of the shift */
/* the one place a tap changes the game. pi = which waitress did it */
const doAct = (S, a, pi) => {
  const L = D.lay(S),
    F = S.fl[pi];
  if (!F || S.over) return;
  if (a.a === 'seat') {
    const li = S.L.findIndex(c => c.id === a.g),
      T = S.tab[a.i];
    if (li < 0 || !T || T.st !== 'free' || S.L[li].n > (T.cap || 4)) return;
    const mine = pi === S.meI,
      keep = !mine && S.sel >= 0 && S.L[S.sel] ? S.L[S.sel].id : null,
      kd = S.drag;
    S.sel = li;
    S.ch = S.chs[pi];
    seatAt(S, a.i, L.tab[a.i][0], L.tab[a.i][1], a.pick && a.pick.length === S.L[li].n ? a.pick : undefined);
    S.chs[pi] = S.ch;
    if (T.c && T.c.baby && !T.hc) T.st = 'baby';
    if (keep != null) {
      S.sel = S.L.findIndex(c => c.id === keep);
      S.drag = S.sel >= 0 ? kd : null;
      if (S.drag) S.drag.i = S.sel;
    }
    return;
  }
  if (a.a === 'catch') {
    const k = S.run.findIndex(r => r.id === a.g);
    if (k < 0) return;
    const r = S.run.splice(k, 1)[0],
      pts = Math.round(r.tip * 2 * (S.cfg.pay || 1));
    S.score += pts;
    S.tips[pi] += pts;
    dnPop(S, 'CAUGHT! +' + pts, r.x, r.y - 24, '#7CFF8A', true);
    playEffect('coin');
    return;
  }
  if (a.a === 'clr') {
    F.q.length = 0;
    F.walk = false;
    return;
  }
  if (a.a === 'q') {
    const o = a.o;
    if (window.dinerDoubleTap && dinerDoubleTap(S, F, o, pi)) return;
    if (F.q.length >= 8) return;
    if (F.q.some(q => q.k === o.k && q.i === o.i && q.j === o.j)) return;
    const taken = f => S.fl.some(G => G !== F && G.q.some(f));
    if (o.k === 'tab') {
      const T = S.tab[o.i];
      if (!T) return;
      if (taken(q => q.k === 'tab' && q.i === o.i)) {
        if (pi === S.meI) dnPop(S, 'TAKEN', L.tab[o.i][0], L.tab[o.i][1] - 30, '#fff');
        return;
      }
    }
    if (o.k === 'pass') {
      if (!S.pass[o.j] || taken(q => q.k === 'pass' && q.j === o.j)) return;
    }
    F.q.push({ k: o.k, i: o.i, j: o.j });
  }
};
const sendAct = (S, a) => {
  if (S.net && S.net.role === 'guest') {
    S.net.out.push(Object.assign({ n: ++S.net.seq }, a));
    if (S.net.out.length > 14) S.net.out.shift();
    netSend(S, true);
  } else doAct(S, a, S.meI);
};
D.tapFloor = function (S, p0) {
  if (S.phase === 'intro') {
    S.phase = 'play';
    S.t = 0;
    playEffect('pop');
    return;
  }
  if (S.phase !== 'play') return;
  const p = toL(S, p0),
    L = this.lay(S),
    F = S.fl[S.meI],
    q = o => {
      sendAct(S, { a: 'q', o });
      playEffect('tick', { vol: 0.4 });
    };
  for (let i = 0; i < S.L.length && i < 6; i++) {
    const [x, y] = L.line[i];
    if (near(p, x, y - 8.5, 12, i < 5 ? 5.8 : 10)) {
      S.drag = { i, x: p.x, y: p.y, was: S.sel === i, moved: false };
      S.sel = i;
      playEffect('tick');
      return;
    }
  }
  for (const r of S.run)
    if (near(p, r.x, r.y - 8, 10, 11)) {
      sendAct(S, { a: 'catch', g: r.id });
      return;
    }
  for (const sp of S.spill)
    if (near(p, sp.x, sp.y, 8, 5)) {
      q({ k: 'mop', i: sp.id });
      return;
    }
  if (S.cfg.baby && near(p, L.W * 0.255, 61, 6, 8)) {
    q({ k: 'hc' });
    return;
  }
  for (let i = 0; i < S.tab.length; i++) {
    const [x, y] = L.tab[i],
      T = S.tab[i],
      ts = S._ts || 1;
    if (
      !(T.ctr
        ? near(p, x, y - 11 * (S._cs || 1), 7 * (S._cs || 1), 14 * (S._cs || 1))
        : near(p, x, y - 11 * ts, 18 * ts, 14 * ts))
    )
      continue;
    if (S.sel >= 0 && S.L[S.sel] && T.st === 'free' && !dnFits(S, T)) {
      dnTooBig(S, T, i, x, y);
      return;
    }
    if (S.sel >= 0 && S.L[S.sel] && T.st === 'free') {
      sendAct(S, { a: 'seat', g: S.L[S.sel].id, i });
      S.sel = -1;
      S.drag = null;
      return;
    }
    if (
      canTab(T) ||
      ((T.st === 'kitchen' || T.st === 'kitchen0') &&
        (F.hand.some(h => h.i === i) || F.q.some(q => q.k === 'pass' && S.pass[q.j] && S.pass[q.j].i === i))) ||
      (T.st === 'baby' && (F.hc || F.q.some(q => q.k === 'hc'))) ||
      (T.c && T.st !== 'baby' && (F.drink || F.q.some(q => q.k === 'drink')))
    )
      q({ k: 'tab', i });
    else q({ k: 'tab', i });
    return;
  }
  if (near(p, L.pod[0], L.pod[1] - 6, 8, 9)) {
    q({ k: 'pod' });
    return;
  }
  if (near(p, L.x1 - 6, L.K - 15, 6, 8)) {
    q({ k: 'drink' });
    return;
  }
  if (near(p, L.clip[0], L.clip[1] - 3, 8, 10)) {
    q({ k: 'clip' });
    return;
  }
  if (near(p, L.tub[0], L.tub[1] - 6, 10, 10)) {
    q({ k: 'tub' });
    return;
  }
  for (let j = 0; j < 3; j++) {
    const [x, y] = L.pass[j];
    if (S.pass[j] && near(p, x, y - 3, 7, 9)) {
      q({ k: 'pass', j });
      return;
    }
  }
  playEffect('tok', { vol: 0.22, pitch: 0.7 });
  S.sel = -1;
};
D.move = function (S, p0) {
  const d = S.drag;
  if (!d) return;
  const p = toL(S, p0);
  if (Math.hypot(p.x - d.x, p.y - d.y) > 3) d.moved = true;
  d.px = p.x;
  d.py = p.y;
};
D.up = function (S, p0) {
  const d = S.drag;
  if (!d) return;
  S.drag = null;
  if (!d.moved) {
    if (d.was) S.sel = -1;
    return;
  }
  const p = toL(S, p0),
    L = this.lay(S),
    c = S.L[S.sel];
  S._drop = { x: p.x, y: p.y + 6, t: performance.now() };
  if (!c) {
    S.sel = -1;
    return;
  }
  for (let i = 0; i < S.tab.length; i++) {
    const [x, y] = L.tab[i],
      ts = S._ts || 1;
    if (
      S.tab[i].st === 'free' &&
      (S.tab[i].ctr
        ? near(p, x, y - 12 * (S._cs || 1), 7 * (S._cs || 1), 19 * (S._cs || 1))
        : near(p, x, y - 12 * ts, 21 * ts, 19 * ts))
    ) {
      if (c.n > (S.tab[i].cap || 4)) {
        dnTooBig(S, S.tab[i], i, x, y);
        S._sd = 2;
        break;
      }
      sendAct(S, { a: 'seat', g: c.id, i, pick: rotCols(c.cols, rotOf(p, x, y, c.n)) });
      S._sd = 1;
      break;
    }
  }
  if (S._sd !== 1) {
    S._back = { id: c.id, x: p.x, y: p.y + 6, t: performance.now() };
    if (!S._sd) {
      playEffect('thunk', { vol: 0.3, pitch: 1.4 });
    }
  }
  S._sd = 0;
  S.sel = -1;
};
const waitStep = (S, L, F, pi, dt) => {
  if (F.busy > 0) {
    F.busy -= dt;
    return;
  }
  const task = F.q[0];
  if (!task) {
    F.walk = false;
    return;
  }
  const tgt =
    task.k === 'hc'
      ? [L.W * 0.255 + 9, 66]
      : task.k === 'mop'
        ? dnSpot(S, task.i, F)
        : task.k === 'tab'
          ? [
              L.tab[task.i][0] + (S.fl.length > 1 ? (pi ? 5 : -5) : 0),
              L.tab[task.i][1] - (S.tab[task.i].ctr ? -2.5 : behind(L.tab[task.i][1])),
            ]
          : task.k === 'clip'
            ? [L.clip[0] + 2, L.clip[1] + 17]
            : task.k === 'tub'
              ? [L.tub[0] - 13, L.tub[1] + 3]
              : task.k === 'pod'
                ? [L.pod[0] + 11, L.pod[1] - 1]
                : task.k === 'drink'
                  ? [L.x1 - 8, L.K + 8]
                  : [L.pass[task.j][0], L.pass[task.j][1] + 17];
  const dT = Math.hypot(tgt[0] - F.x, tgt[1] - F.y * S.H);
  F.vs = Math.min(1, (F.vs || 0.6) + dt * 9);
  const v =
      dt *
      100 *
      F.vs *
      Math.max(0.55, Math.min(1, dT / 2.2)) *
      (1 + 0.08 * ((F.up || S.up).shoes || 0)) *
      (F.hand && F.hand.length ? 1 + 0.1 * ((F.up || S.up).skill || 0) : 1) *
      (S.spill.some(sp => Math.hypot(sp.x - F.x, sp.y - F.y * S.H) < 8) ? 0.4 : 1),
    cy = F.y * S.H;
  F.walk = true;
  if (!task.path) task.path = planPath(S, L, F, tgt);
  F.ph = (F.ph || 0) + (v / 4.6) * Math.PI;
  if (task.path.length > 1 && Math.hypot(task.path[0][0] - F.x, task.path[0][1] - cy) < 3.6) task.path.shift();
  const wp = task.path[0],
    dx = wp[0] - F.x,
    dy = wp[1] - cy,
    d = Math.hypot(dx, dy);
  if (Math.abs(dx) > 1.2) F.face = dx < 0 ? -1 : 1;
  if (d > v) {
    const hx = F.hx == null ? dx / d : F.hx,
      hy = F.hy == null ? dy / d : F.hy,
      k = d < 5 ? 1 : Math.min(1, dt * 16);
    let ux = hx + (dx / d - hx) * k,
      uy = hy + (dy / d - hy) * k;
    const n = Math.hypot(ux, uy) || 1;
    ux /= n;
    uy /= n;
    F.hx = ux;
    F.hy = uy;
    F.x += ux * v;
    F.y += (uy * v) / S.H;
    return;
  }
  if (task.path.length > 1) {
    F.x = wp[0];
    F.y = wp[1] / S.H;
    task.path.shift();
    return;
  }
  F.hx = F.hy = null;
  F.x = tgt[0];
  F.y = tgt[1] / S.H;
  F.walk = false;
  F.q.shift();
  F.busy = 0.18;
  F.vs = F.q.length ? 1 : 0.6;
  if (task.k === 'tab') {
    const T = S.tab[task.i],
      x = L.tab[task.i][0],
      y = L.tab[task.i][1];
    if (T.st === 'baby') {
      if (F.hc) {
        F.hc = 0;
        T.hc = 1;
        T.st = 'menu';
        T.t = tyOf(T.c).menu + S.rnd() * 1.2;
        love(S, T.c, 1, x, y - 22);
        dnPop(S, 'THANK YOU!', x, y - 30, '#7CFF8A');
        playEffect('pop');
      }
    } else if (T.st === 'order' && window.dinerLoad(F) >= window.dinerTrayRoom(S, F)) {
      window.dinerHandsFull(S, F);
    } else if (T.st === 'order') {
      F.order.push({ i: task.i, f: T.c.f });
      T.st = 'kitchen0';
      love(S, T.c, 0.5, x, y - 22);
      act(S, 'order', 20, x, y - 30);
      playEffect('tick');
    } else if ((T.st === 'wait' || T.st === 'kitchen0' || T.st === 'kitchen') && F.hand.some(h => h.i === task.i)) {
      F.hand.splice(
        F.hand.findIndex(h => h.i === task.i),
        1,
      );
      T.st = 'eat';
      T.t = tyOf(T.c).eat + S.rnd() * 1.5;
      love(S, T.c, 0.8 + dinerServeBonus(S, T), x, y - 22);
      act(S, 'serve', 30, x, y - 30);
      playEffect('clunk');
      dnImpact('light');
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
            (1 + 0.05 * ((S.up && S.up.menu) || 0)) *
            dinerBonus(S, 'tip', T.c),
        );
      S.served += T.c.n;
      S.tips[pi] += act(S, 'check', tip, x, y - 30, '#7CFF8A');
      dnReview(S, T.c, x, y);
      T.st = 'dirty';
      T.c = null;
      T.hc = 0;
      playEffect('coin');
    } else if (T.st === 'dirty' && window.dinerLoad(F) >= window.dinerTrayRoom(S, F)) {
      window.dinerHandsFull(S, F);
    } else if (T.st === 'dirty') {
      if (F.dish < dinerDishRoom(S, F)) {
        F.dish++;
        T.st = 'free';
        act(S, 'clear', 20, x, y - 24);
        playEffect('clank', { vol: 0.35 });
      }
    }
    if (T.c && F.drink && T.st !== 'baby') {
      dinerCoffee(S, F, T, x, y);
    }
    if (task.clr) dinerClearTable(S, F, T, task.i, x, y);
  } else if (task.k === 'clip') {
    window.dinerFlipAll?.(S, F);
    if (F.order.length) {
      F.order.forEach(o => {
        const T = S.tab[o.i];
        if (T.c && T.st === 'kitchen0') {
          S.kit.push({
            i: o.i,
            f: o.f,
            t: (tyOf(T.c).k === 'biz' ? 3.2 : 4.5) * S.cfg.cook * (1 - 0.09 * (S.up.oven || 0)),
          });
          T.st = 'kitchen';
        }
      });
      F.order = [];
      playEffect('note', { pitch: 1.4 });
    }
  } else if (task.k === 'tub') {
    if (F.dish) {
      F.dish = 0;
      playEffect('clank', { vol: 0.4 });
    }
  } else if (task.k === 'pod') {
    window.dinerRelightTorch?.(S, F);
    if (!(S.podCd > 0) && S.L.length) {
      S.podCd = 10 * dinerBonus(S, 'pod');
      S.L.forEach((c, i) => love(S, c, 1.5, L.line[Math.min(i, 5)][0], L.line[Math.min(i, 5)][1] - 20));
      dnPop(S, 'WELCOME!', L.pod[0], L.pod[1] - 16, '#FF8FB8');
      playEffect('pop');
    }
  } else if (task.k === 'hc') {
    if (!F.hc && window.dinerLoad(F) >= window.dinerTrayRoom(S, F)) {
      window.dinerHandsFull(S, F);
    } else if (!F.hc) {
      F.hc = 1;
      playEffect('pop');
    }
  } else if (task.k === 'mop') {
    const k = S.spill.findIndex(sp => sp.id === task.i);
    if (k >= 0) {
      S.spill.splice(k, 1);
      F.busy = 1;
      const b = Math.round(15 * (S.cfg.pay || 1));
      S.score += b;
      dnPop(S, 'MOPPED +' + b, F.x, F.y * S.H - 22, '#9BD8FF');
      playEffect('pop');
    }
  } else if (task.k === 'drink') {
    if (!(S.drinkCd > 0) && !F.drink && window.dinerLoad(F) >= window.dinerTrayRoom(S, F)) {
      window.dinerHandsFull(S, F);
    } else if (!(S.drinkCd > 0) && !F.drink) {
      F.drink = 1;
      playEffect('pop');
    }
  } else if (task.k === 'pass') {
    const o = S.pass[task.j];
    if (o && window.dinerLoad(F) >= window.dinerTrayRoom(S, F)) {
      window.dinerHandsFull(S, F);
    } else if (o) {
      F.hand.push(o);
      S.pass[task.j] = null;
      const T = S.tab[o.i];
      if (T.c && T.st === 'kitchen') T.st = 'wait';
      playEffect('pop');
    }
  }
};
const sim = (S, dt) => {
  const cf = S.cfg,
    L = D.lay(S);
  if (S.stars <= 0 && S.t < S.T) {
    S.T = S.t;
    dnPop(S, '3 STRIKES. DOORS SHUT!', L.W / 2, 50, '#FF5A5A', true);
  }
  const closed = S.t >= S.T;
  if (closed) {
    if (S.stars <= 0 && S.t >= S.T + 40 && S.L.length) {
      S.L = [];
      S.sel = -1;
      S.drag = null;
      S._home = S.t;
      attempt(() => dnPop(S, 'THE LINE WENT HOME', D.lay(S).W / 2, 50, '#fff', true));
    }
    if (
      (!S.tab.some(T => T.c) &&
        !S.L.length &&
        !(S.run || []).length &&
        !(S._home && S.t >= S._home && S.t < S._home + 1.8)) ||
      S.t >= S.T + (S.stars <= 0 ? 42 : 240)
    ) {
      S.over = true;
      return;
    }
  }
  const sp = (1 + S.t / 150) * cf.rate * (1 + 0.06 * ((S.up && S.up.sign) || 0));
  if (cf.goal == null)
    while (S.score >= GOAL + 750 * (S.lvl - 1)) {
      S.lvl++;
      dnPop(S, 'LEVEL ' + S.lvl + '!', L.W / 2, 52, '#FFE14A', true);
      playEffect('coin');
    }
  S.podCd -= dt;
  S.drinkCd -= dt;
  S.nextC -= dt * sp * (S.L.length >= 2 && !S.tab.some(T => T.st === 'free') ? 0.35 : 1);
  if (S.nextC <= 0 && !closed) {
    if (S.L.length < 6) {
      const r = S.rnd(),
        late = S.t > 35,
        ty = cf.kinds
          ? cf.kinds[Math.floor(r * cf.kinds.length)]
          : r < (late ? 0.3 : 0.45)
            ? 0
            : r < (late ? 0.55 : 0.75)
              ? 1
              : r < (late ? 0.75 : 0.92)
                ? 2
                : 3;
      const n = cf.ctr && S.rnd() < 0.22 ? 1 : dinerSize(S, cf),
        pal = COLS.slice(0, cf.colors),
        c1 = pal[Math.floor(S.rnd() * pal.length)],
        mix = false && pal.length > 1 && S.t > cf.mixAt && S.rnd() < 0.6,
        c2 = mix ? pal[(pal.indexOf(c1) + 1 + Math.floor(S.rnd() * (pal.length - 1))) % pal.length] : c1,
        cols = [];
      for (let k = 0; k < n; k++) cols.push(mix && k >= Math.ceil(n / 2) ? c2 : c1);
      S.L.push(dnFlags(S, { id: ++S.gid, p: 5, n, cols, ty, sd: Math.floor(S.rnd() * 2), f: Math.floor(S.rnd() * 6) }));
    }
    S.nextC = (S.t < 8 ? 2.5 : 6.5) + S.rnd() * 3;
  }
  S.L.forEach(
    c =>
      (c.p -=
        dt *
        tyOf(c).line *
        (cf.calm || 1) *
        (1 - 0.08 * (S.up.bench || 0)) *
        (window.dinerPatienceDrain ? dinerPatienceDrain(S) : 1) *
        dinerBonus(S, 'line', c)),
  );
  for (let i = S.L.length - 1; i >= 0; i--)
    if (S.L[i].p <= 0) {
      const gh = S.t >= S.T;
      S.L.splice(i, 1);
      if (!gh) {
        S.left++;
        S.stars = Math.max(0, S.stars - 1);
        S.score = Math.max(0, S.score - 50);
      }
      if (S.sel === i) {
        S.sel = -1;
        S.drag = null;
      } else if (S.sel > i) {
        S.sel--;
        if (S.drag) S.drag.i = S.sel;
      }
      dnPop(
        S,
        gh ? 'WENT HOME' : 'WALKED OUT  -50',
        L.line[0][0] + 24,
        L.line[Math.min(i, 5)][1] - (Math.abs(L.line[Math.min(i, 5)][1] - 12 - 68.6) < 6 ? 20 : 12),
        gh ? '#fff' : '#FF5A5A',
      );
      playEffect('thunk', { pitch: 0.7 });
    }
  S.tab.forEach((T, i) => {
    if (!T.c) return;
    const c = T.c,
      ty = tyOf(c);
    if (T.st === 'menu') {
      T.t -= dt * dinerBonus(S, 'menu');
      if (T.t <= 0) T.st = 'order';
    } else if (T.st === 'eat') {
      T.t -= dt * dinerBonus(S, 'eat');
      if (T.t <= 0) {
        dnAte(S, T, i, L);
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
      c.p -=
        dt *
        ty.tab *
        (S.cfg.calm || 1) *
        (T.st === 'kitchen' || T.st === 'kitchen0' ? 0.55 : 1) *
        (c.critic ? 1.6 : 1) *
        (c.vip ? 1.7 : 1) *
        (1 - 0.07 * (S.up.snack || 0)) *
        dinerBonus(S, 'pat', T) *
        (window.dinerPatienceDrain ? dinerPatienceDrain(S) : 1);
    c.p -= dt * dnNoise(S, i);
    if (c.p <= 0) {
      S.left++;
      S.stars = Math.max(0, S.stars - 1);
      S.score = Math.max(0, S.score - 50);
      dnPop(S, 'WALKED OUT  -50', L.tab[i][0], L.tab[i][1] - 30, '#FF5A5A');
      S.kit = S.kit.filter(k => k.i !== i);
      S.pass = S.pass.map(x => (x && x.i === i ? null : x));
      S.fl.forEach(F => {
        F.hand = F.hand.filter(h => h.i !== i);
        F.order = F.order.filter(o => o.i !== i);
      });
      T.c = null;
      T.st = 'free';
      T.hc = 0;
      S.chs = [null, null];
      playEffect('thunk', { pitch: 0.7 });
    }
  });
  dnWorld(S, L, dt, closed);
  window.dinerTick?.(S, L, dt);
  S.kit.forEach(k => (k.t -= dt * dinerBonus(S, 'kit', k)));
  for (let n = S.kit.length - 1; n >= 0; n--) {
    const k = S.kit[n];
    if (k.t <= 0) {
      const j = [0, 1, 2].find(j => !S.pass[j]);
      if (j !== undefined) {
        S.pass[j] = { i: k.i, f: k.f };
        window.dinerPassed?.(S, k);
        S.kit.splice(n, 1);
        playEffect('beep', { vol: 0.4 });
      }
    }
  }
  S.fl.forEach((F, pi) => {
    S.ch = S.chs[pi];
    waitStep(S, L, F, pi, dt);
    S.chs[pi] = S.ch;
  });
};
D.stepShift = function (S, dt) {
  if (S.phase === 'intro') {
    S.t = 0;
    return;
  }
  if (S.net && !netStep(S, dt)) return;
  sim(S, dt);
  dnAfter(S);
  if (S.over && S.net) netSend(S, true);
};
