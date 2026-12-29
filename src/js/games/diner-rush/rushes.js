/* Diner Rush: big groups, critics and other extras */
/* Diner Dash extras */
const UPS = [
  ['shoes', 'Fast shoes', 'Walk faster', 3],
  ['oven', 'Better oven', 'Food cooks faster', 3],
  ['tray', 'Big tray', 'Carry one more plate', 1],
  ['snack', 'Snack bowls', 'Tables stay patient longer', 3],
  ['bench', 'Comfy bench', 'The line stays patient longer', 3],
];
const dnFlags = (S, g) => {
  const cf = S.cfg,
    r = S.rnd;
  if (cf.critic && !S.crit && S.t > S.T * 0.35) {
    S.crit = 1;
    g.critic = 1;
    g.n = 1;
    g.cols = [g.cols[0]];
    g.ty = 2;
    g.sd = 0;
    return g;
  }
  if (cf.baby && g.ty === 0 && g.n > 1 && g.n < 4 && r() < 0.35) g.baby = 1;
  else if (cf.noise && g.ty === 3 && r() < 0.45) g.loud = 1;
  else if (cf.noise && g.ty === 2 && r() < 0.5) g.book = 1;
  else if (cf.big && g.ty === 1 && r() < 0.35) g.big = 1;
  if (cf.vip && !g.baby && !g.loud && !g.book && !g.big && r() < 0.12) g.vip = 1;
  if (cf.party && g.n === 4 && !g.vip && !g.baby && r() < 0.3) g.party = 1;
  if (cf.thief && !g.baby && !g.vip && r() < 0.13) g.thief = 1;
  return window.dinerGuestExtras ? window.dinerGuestExtras(S, g) : g;
};
const dnNoise = (S, i) => {
  const T = S.tab[i],
    cols = S.tab.length <= 4 ? 2 : S.tab.length <= 6 ? 3 : 4;
  let n = 0;
  S.tab.forEach((U, j) => {
    if (j === i || !U.c || U.ctr || T.ctr) return;
    const adj = (Math.abs(i - j) === 1 && Math.floor(i / cols) === Math.floor(j / cols)) || Math.abs(i - j) === cols;
    if (adj && (U.c.loud || (U.c.baby && U.c.p < 2.5))) n++;
  });
  return n && T.c.p > 1 ? n * 0.035 * (T.c.book ? 3 : 1) : 0;
};
const dnAte = (S, T, i, L) => {
  const c = T.c,
    [x, y] = L.tab[i];
  if (c.big && !c.b2) {
    c.b2 = 1;
    T.st = 'order';
    dnPop(S, 'SECONDS, PLEASE!', x, y - 30, '#FFD21F');
    return;
  }
  if (S.cfg.dessert && !c.des && !c.thief && !c.critic && (c.p >= 4 || c.party)) {
    c.des = 1;
    c.f = S.rnd() < 0.5 ? 2 : 6;
    T.st = 'order';
    dnPop(S, 'DESSERT!', x, y - 30, '#FF9BD0');
    return;
  }
  if (c.thief) {
    S.run.push({
      id: ++S.gid,
      x,
      y: y + 3,
      n: c.n,
      cols: c.cols,
      ty: c.ty,
      tip: Math.round(Math.max(1, c.p) * 7 * c.n * tyOf(c).tip),
    });
    T.c = null;
    T.st = 'dirty';
    T.hc = 0;
    dnPop(S, 'THIEF! TAP THEM!', x, y - 30, '#FF5A5A', true);
    playEffect('thunk', { pitch: 1.3 });
    return;
  }
  T.st = 'check';
};
const dnReview = (S, c, x, y) => {
  if (!c.critic) return;
  const pay = S.cfg.pay || 1;
  if (c.p >= 3.5) {
    if (S.stars < 3) {
      S.stars++;
      dnPop(S, 'GREAT REVIEW! STRIKE CLEARED', x, y - 40, '#FFE14A', true);
    } else {
      const b = Math.round(150 * pay);
      S.score += b;
      dnPop(S, 'GREAT REVIEW! +' + b, x, y - 40, '#FFE14A', true);
    }
  } else if (c.p < 2) {
    S.stars = Math.max(0, S.stars - 1);
    dnPop(S, 'BAD REVIEW. THAT IS A STRIKE', x, y - 40, '#FF5A5A', true);
  }
};
const dnSpot = (S, id, F) => {
  const s = S.spill.find(s => s.id === id);
  return s ? [s.x - 6, s.y] : [F.x, F.y * S.H];
};
const dnWorld = (S, L, dt, closed) => {
  const cf = S.cfg;
  for (let k = S.run.length - 1; k >= 0; k--) {
    const r = S.run[k];
    if (r.ph == null) {
      r.ph = 0;
      r.ay = [L.A1, L.A2, 98.5].reduce((a, b) => (Math.abs(b - r.y) < Math.abs(a - r.y) ? b : a));
    }
    const ex = L.line[3][0] + 9,
      tx = r.ph === 0 ? r.x : r.ph === 1 ? ex : L.W * 0.135,
      ty = r.ph === 2 ? 30 : r.ay;
    if (r.ph < 2 && Math.hypot(tx - r.x, ty - r.y) < 1.2) r.ph++;
    const dx = (r.ph === 0 ? r.x : r.ph === 1 ? ex : L.W * 0.135) - r.x,
      dy = (r.ph === 2 ? 30 : r.ay) - r.y,
      d = Math.hypot(dx, dy) || 0.001,
      v = dt * 15;
    if (r.ph === 2 && d <= v + 1) {
      S.run.splice(k, 1);
      dnPop(S, 'GOT AWAY!', L.W * 0.135 + 8, 34, '#FF5A5A');
      S.chs = [null, null];
    } else {
      r.x += (dx / d) * v;
      r.y += (dy / d) * v;
    }
  }
  if (cf.spill && !closed) {
    S.spT -= dt;
    if (S.spT <= 0) {
      S.spT = 22 + S.rnd() * 16;
      if (S.spill.length < 2) {
        const s = { id: ++S.gid, x: L.x0 + S.rnd() * (L.W * 0.9 - L.x0), y: S.rnd() < 0.5 ? L.A1 : L.A2 };
        S.spill.push(s);
        dnPop(S, 'SPILL!', s.x, s.y - 6, '#9BD8FF');
      }
    }
  }
};
const pill = (c, s, x, y, bg, fg) => {
  c.font = dnF(2.1, 900);
  const w = c.measureText(s).width + 3;
  c.fillStyle = bg;
  c.strokeStyle = OL;
  c.lineWidth = 0.3;
  c.beginPath();
  c.roundRect(x - w / 2, y - 2, w, 4, 2);
  c.fill();
  c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = fg || '#fff';
  c.fillText(s, x, y + 0.1);
};
const tagOf = (g, st) =>
  g.shake && !g.shook
    ? ['MILKSHAKE', '#E0457B']
    : g.exec
      ? ['EXECUTIVE', '#1F4FA8']
      : g.gen
        ? ['BIG TIPPER', '#1F8A3B']
        : g.spec
          ? ['SPECIAL ORDER', '#D97F08']
          : g.fam && !g.baby
            ? ['FAMILY', '#2E9E5B']
            : g.critic
              ? ['CRITIC', '#2A2035']
              : g.loud
                ? ['PHONE', '#7A3FC4']
                : g.book
                  ? ['BOOKWORM', '#8A5A2E']
                  : g.baby
                    ? [st === 'baby' ? 'NEEDS HIGH CHAIR' : 'BABY', st === 'baby' ? '#E5322B' : '#2E9E5B']
                    : g.big
                      ? ['BIG EATER', '#D97F08']
                      : g.vip
                        ? ['VIP', '#B8860B']
                        : g.party
                          ? ['BIRTHDAY', '#E0457B']
                          : null;
window.dinerFloor = (c, S, L, t) => {
  (S.spill || []).forEach(s => {
    c.fillStyle = 'rgba(110,190,240,.85)';
    c.strokeStyle = 'rgba(40,110,170,.7)';
    c.lineWidth = 0.4;
    c.beginPath();
    c.ellipse(s.x, s.y, 6.5, 2.6, 0, 0, 7);
    c.fill();
    c.stroke();
    c.beginPath();
    c.ellipse(s.x + 5, s.y + 1.6, 2.2, 1, 0, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath();
    c.ellipse(s.x - 2, s.y - 0.8, 2, 0.6, -0.3, 0, 7);
    c.fill();
  });
  if (S.cfg && S.cfg.baby) {
    const hx = L.W * 0.255,
      ready = S.tab.some(T => T.st === 'baby') && !S.fl.some(F => F.hc);
    if (ready) {
      c.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
      c.beginPath();
      c.ellipse(hx, 60, 6, 7.5, 0, 0, 7);
      c.fill();
    }
    spr(c, 'df_highchair', hx, 66, 7);
  }
};
window.dinerTopLayer = (c, S, L, t) => {
  S.tab.forEach((T, i) => {
    const [x, y] = L.tab[i];
    if (T.hc) spr(c, 'df_highchair', x - 22.5, y - 9, 5.6);
    if (T.c) {
      const tg = tagOf(T.c, T.st),
        M = (S._tg = S._tg || {}),
        kk = 'T' + T.c.id;
      if (M[kk] == null) M[kk] = S.t;
      const ag = S.t - M[kk];
      if (tg && (T.st === 'baby' || ag < 4)) {
        c.globalAlpha = T.st === 'baby' ? 1 : Math.max(0, Math.min(1, (4 - ag) / 0.5));
        pill(c, tg[0], x, Math.min(y + 2.4, 95.4), tg[1]);
        c.globalAlpha = 1;
      }
    }
  });
  S.L.slice(0, 6).forEach((g, i) => {
    const tg = tagOf(g, ''),
      M = (S._tg = S._tg || {}),
      kk = 'L' + g.id;
    if (M[kk] == null) M[kk] = S.t;
    const ag = S.t - M[kk];
    if (false) {
      c.globalAlpha = Math.max(0, Math.min(1, (3.5 - ag) / 0.5));
      pill(c, tg[0], L.line[i][0], Math.min(L.line[i][1] - 1.2, 95.4), tg[1]);
      c.globalAlpha = 1;
    }
  });
  (S.run || []).forEach(r => {
    const bob = Math.abs(Math.sin(t / 70)) * 1.2;
    for (let k = r.n - 1; k >= 0; k--)
      spr(c, 'dn_t' + TY[r.ty].stand + r.cols[k], r.x + (k - (r.n - 1) / 2) * 4, r.y - bob, 6.6, 0, true);
    pill(c, 'THIEF! TAP!', r.x, r.y - 19 - bob, '#E5322B');
  });
  S.fl.forEach(F => {
    if (F.hc) spr(c, 'df_highchair', F.x + 7, F.y * S.H - 3, 5.4);
  });
};
/* drawing extras */
window.dinerTag = (c, S, F, fk, fx, fy) => {
  if (S.fl.length < 2) return;
  c.strokeStyle = FCOL[fk];
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(fx, fy, 7, 2, 0, 0, 7);
  c.stroke();
  const nm = fk === S.meI ? 'YOU' : String(nameOf(F.who)).toUpperCase();
  c.font = dnF(2.2, 900);
  const w = c.measureText(nm).width + 3;
  c.fillStyle = FCOL[fk];
  c.beginPath();
  c.roundRect(fx - w / 2, fy - 27.6, w, 3.8, 1.9);
  c.fill();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#fff';
  c.fillText(nm, fx, fy - 25.6);
};
window.dinerClaims = (c, S, L) => {
  if (S.fl.length < 2) return;
  S.fl.forEach((F, fk) =>
    F.q.forEach(q => {
      if (q.k === 'tab' && L.tab[q.i]) {
        const [x, y] = L.tab[q.i];
        c.strokeStyle = FCOL[fk];
        c.lineWidth = 1.1;
        c.setLineDash([2.4, 1.6]);
        c.beginPath();
        c.roundRect(x - 20, y - 29, 40, 31, 5);
        c.stroke();
        c.setLineDash([]);
      } else if (q.k === 'pass' && L.pass[q.j]) {
        const [x, y] = L.pass[q.j];
        c.strokeStyle = FCOL[fk];
        c.lineWidth = 1;
        c.beginPath();
        c.arc(x, y - 3, 5.4, 0, 7);
        c.stroke();
      }
    }),
  );
  c.fillStyle = 'rgba(255,255,255,.92)';
  c.strokeStyle = OL;
  c.lineWidth = 0.3;
  c.beginPath();
  c.roundRect(1.2, 14.8, W_(S, L), 9.4, 2);
  c.fill();
  c.stroke();
  S.fl.forEach((F, fk) => {
    c.fillStyle = FCOL[fk];
    c.beginPath();
    c.arc(3.4, 17.4 + fk * 4, 1.1, 0, 7);
    c.fill();
    c.font = dnF(2, 900);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = OL;
    c.fillText(String(S.tips[fk] || 0), 5.2, 17.5 + fk * 4);
  });
};
const W_ = (S, L) => 10.6;
window.dinerGoal = S =>
  S.cfg && S.cfg.goal != null
    ? S.score >= S.cfg.goal
      ? 'EXPERT: ' + S.cfg.expert
      : 'GOAL: ' + S.cfg.goal
    : 'GOAL: ' + (GOAL + 750 * ((S.lvl || 1) - 1));
const dnAfter = S => {
  const cf = S.cfg;
  if (!cf || cf.goal == null) return;
  const st = starsOf(cf, S.score);
  if (st > (S.goalHit || 0)) {
    S.goalHit = st;
    const W = D.lay(S).W;
    dnPop(S, st === 1 ? 'GOAL REACHED!' : st === 2 ? '2 STARS!' : '3 STARS!', W / 2, 46, '#FFE14A', true);
    S.flash = performance.now();
    playEffect('coin');
  }
};
/* first two levels: tell a new player what to tap next */
const dnTut = (c, S, L, W, t) => {
  const F = S.fl[S.meI];
  let m = null,
    at = null;
  const T = st => S.tab.findIndex((x, i) => x.st === st && !(F.q || []).some(q => q.k === 'tab' && q.i === i));
  if (S.drag && S.drag.moved) {
    m = 'Drop them on a table';
    const i = T('free');
    if (i >= 0) at = [L.tab[i][0], L.tab[i][1] - 22];
  } else if (F.hand.length) {
    const i = F.hand[0].i;
    m = 'Tap table ' + (i + 1) + ' to serve';
    at = [L.tab[i][0], L.tab[i][1] - 24];
  } else if (F.order.length && T('order') < 0) {
    m = 'Tap the green ticket wheel';
    at = [L.clip[0], L.clip[1] - 16];
  } else if (T('order') >= 0) {
    const i = T('order');
    m = 'Tap the yellow card to take the order';
    at = [L.tab[i][0], L.tab[i][1] - 26];
  } else if (S.pass.some(x => x)) {
    const j = S.pass.findIndex(x => x);
    m = 'Food is up! Tap the dome';
    at = [L.pass[j][0], L.pass[j][1] - 14];
  } else if (T('check') >= 0) {
    const i = T('check');
    m = 'Tap the table to collect the tip';
    at = [L.tab[i][0], L.tab[i][1] - 24];
  } else if (F.dish >= 2 || (F.dish && T('dirty') < 0)) {
    m = 'Drop the dishes in the cart';
    at = [L.tub[0], L.tub[1] - 18];
  } else if (T('dirty') >= 0) {
    const i = T('dirty');
    m = 'Tap the dirty table to clear it';
    at = [L.tab[i][0], L.tab[i][1] - 24];
  } else if (S.L.length && T('free') >= 0) {
    m = 'Drag the customers to a table';
    at = [L.line[0][0], L.line[0][1] - 22];
  }
  if (!m || F.q.length) return;
  c.font = dnF(3.5, 900);
  const w = c.measureText(m).width + 7;
  const xr = Math.min(W - 2, L.tub[0] - 13);
  let bx = Math.max(L.x0 + w / 2, Math.min(xr - w / 2, W * 0.6));
  if (at && at[1] < 47 && Math.abs(at[0] - bx) < w / 2 + 6)
    bx = at[0] + 6.5 + w <= xr ? at[0] + 6.5 + w / 2 : at[0] - 6.5 - w / 2;
  bx = Math.max(w / 2 + 1, Math.min(W - w / 2 - 1, bx));
  c.fillStyle = 'rgba(30,22,40,.92)';
  c.beginPath();
  c.roundRect(bx - w / 2, 32.4, w, 7.4, 3.7);
  c.fill();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#FFE14A';
  c.fillText(m, bx, 36.1);
  if (at) {
    const b = Math.abs(Math.sin(t / 220)) * 2.4,
      x = at[0],
      y = at[1] - b;
    c.fillStyle = '#FFD21F';
    c.strokeStyle = '#2A2035';
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(x - 3, y - 5);
    c.lineTo(x + 3, y - 5);
    c.lineTo(x + 3, y - 1.5);
    c.lineTo(x + 5.2, y - 1.5);
    c.lineTo(x, y + 4);
    c.lineTo(x - 5.2, y - 1.5);
    c.lineTo(x - 3, y - 1.5);
    c.closePath();
    c.fill();
    c.stroke();
  }
};
D.rules = [
  'Most points wins. Each level is a short shift.',
  'Drag a group from the line onto a free table.',
  'When they wave, tap their table to take the order, then tap the ticket wheel.',
  'When their dome is up on the counter, tap it, then tap their table.',
  'When they finish, tap the table for the tip, then tap again to clear the dishes. Double-tap to do both in one trip.',
  'Hearts are patience. Tap the podium or the coffee maker to cheer people up. Out of hearts and they walk out. Three walk-outs shut the doors.',
  'Bonus: do the same job table after table, and seat people on chairs that match their clothes.',
  'Stars on the chalkboard light up as you pass each goal. One star opens the next level. New kinds of customers show up in later levels.',
  'Together: you both serve the same diner at the same time for one shared score.',
];

window.dinerRushSigns = (c, S, W, t) => {
  const cf = S.cfg || {},
    N = S.net,
    o = S.fl[1] ? nameOf(S.fl[S.meI ? 0 : 1].who) : '';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const dim = a => {
    c.fillStyle = 'rgba(20,14,26,' + a + ')';
    c.fillRect(0, 0, W, 100);
  };
  const card = h => dinerCard(c, S, W, t, h);
  if (S.phase === 'intro') card(innerWidth > innerHeight ? 'Tap to start' : 'Turn your phone sideways, then tap');
  else if (N && S.phase === 'lobby') {
    if (!store.db) {
      dim(0.74);
      c.font = dnF(7, 900);
      c.fillStyle = '#FFD21F';
      c.fillText('NO CONNECTION', W / 2, 46);
    } else card('WAITING FOR ' + String(o).toUpperCase() + ' TO TAP TOGETHER');
  } else if (N && S.phase === 'count')
    card('STARTING IN ' + Math.max(1, Math.ceil((N.role === 'host' ? N.goAt - performance.now() : N.go || 0) / 1000)));
  else if (S.over && cf.goal != null) dinerGuestCheck(c, S, W, t);
  else {
    if (S.flash && performance.now() - S.flash < 500) {
      c.fillStyle = 'rgba(255,225,74,' + 0.28 * (1 - (performance.now() - S.flash) / 500) + ')';
      c.fillRect(0, 0, W, 100);
    }
    if (cf.goal != null && !N && cf.lv < 1 && S.phase === 'play') dnTut(c, S, D.lay(S), W, t);
    if (N && S.phase === 'play' && (N.gone || (N.ot && performance.now() - N.ot > 8000))) {
      c.fillStyle = 'rgba(30,22,40,.9)';
      c.beginPath();
      c.roundRect(W / 2 - 34, 2, 68, 6, 3);
      c.fill();
      c.font = dnF(2.6, 900);
      c.fillStyle = '#FF8A8A';
      c.fillText(String(o).toUpperCase() + ' LOST CONNECTION', W / 2, 5.1);
    }
  }
};
