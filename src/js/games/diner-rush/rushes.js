/* Diner Rush: big groups, critics and other extras */
/* Diner Dash extras */
const UPS = [
  ['shoes', 'Fast shoes', 'Walk faster', 3],
  ['oven', 'Better oven', 'Food cooks faster', 3],
  ['tray', 'Big tray', 'Carry one more plate', 1],
  ['snack', 'Snack bowls', 'Tables stay patient longer', 3],
  ['bench', 'Comfy bench', 'The line stays patient longer', 3],
];
const dinerFlags = (state, game) => {
  const settings = state.cfg,
    random = state.rnd;
  if (settings.critic && !state.crit && state.t > state.T * 0.35) {
    state.crit = 1;
    game.critic = 1;
    game.n = 1;
    game.cols = [game.cols[0]];
    game.ty = 2;
    game.sd = 0;
    return game;
  }
  if (settings.baby && game.ty === 0 && game.n > 1 && game.n < 4 && random() < 0.35) game.baby = 1;
  else if (settings.noise && game.ty === 3 && random() < 0.45) game.loud = 1;
  else if (settings.noise && game.ty === 2 && random() < 0.5) game.book = 1;
  else if (settings.big && game.ty === 1 && random() < 0.35) game.big = 1;
  if (settings.vip && !game.baby && !game.loud && !game.book && !game.big && random() < 0.12) game.vip = 1;
  if (settings.party && game.n === 4 && !game.vip && !game.baby && random() < 0.3) game.party = 1;
  if (settings.thief && !game.baby && !game.vip && random() < 0.13) game.thief = 1;
  return window.dinerGuestExtras ? window.dinerGuestExtras(state, game) : game;
};
const dinerNoise = (state, i) => {
  const T = state.tab[i],
    cols = state.tab.length <= 4 ? 2 : state.tab.length <= 6 ? 3 : 4;
  let n = 0;
  state.tab.forEach((U, j) => {
    if (j === i || !U.c || U.ctr || T.ctr) return;
    const adj = (Math.abs(i - j) === 1 && Math.floor(i / cols) === Math.floor(j / cols)) || Math.abs(i - j) === cols;
    if (adj && (U.c.loud || (U.c.baby && U.c.p < 2.5))) n++;
  });
  return n && T.c.p > 1 ? n * 0.035 * (T.c.book ? 3 : 1) : 0;
};
const onDinerAte = (state, T, i, layout) => {
  const customer = T.c,
    [x, y] = layout.tab[i];
  if (customer.big && !customer.b2) {
    customer.b2 = 1;
    T.st = 'order';
    dnPop(state, 'SECONDS, PLEASE!', x, y - 30, '#FFD21F');
    return;
  }
  if (
    state.cfg.dessert &&
    !customer.des &&
    !customer.thief &&
    !customer.critic &&
    (customer.p >= 4 || customer.party)
  ) {
    customer.des = 1;
    customer.f = state.rnd() < 0.5 ? 2 : 6;
    T.st = 'order';
    dnPop(state, 'DESSERT!', x, y - 30, '#FF9BD0');
    return;
  }
  if (customer.thief) {
    state.run.push({
      id: ++state.gid,
      x,
      y: y + 3,
      n: customer.n,
      cols: customer.cols,
      ty: customer.ty,
      tip: Math.round(Math.max(1, customer.p) * 7 * customer.n * tyOf(customer).tip),
    });
    T.c = null;
    T.st = 'dirty';
    T.hc = 0;
    dnPop(state, 'THIEF! TAP THEM!', x, y - 30, '#FF5A5A', true);
    playEffect('thunk', { pitch: 1.3 });
    return;
  }
  T.st = 'check';
};
const dinerReview = (state, c, x, y) => {
  if (!c.critic) return;
  const pay = state.cfg.pay || 1;
  if (c.p >= 3.5) {
    if (state.stars < 3) {
      state.stars++;
      dnPop(state, 'GREAT REVIEW! STRIKE CLEARED', x, y - 40, '#FFE14A', true);
    } else {
      const b = Math.round(150 * pay);
      state.score += b;
      dnPop(state, 'GREAT REVIEW! +' + b, x, y - 40, '#FFE14A', true);
    }
  } else if (c.p < 2) {
    state.stars = Math.max(0, state.stars - 1);
    dnPop(state, 'BAD REVIEW. THAT IS A STRIKE', x, y - 40, '#FF5A5A', true);
  }
};
const dinerSpot = (state, id, server) => {
  const s = state.spill.find(s => s.id === id);
  return s ? [s.x - 6, s.y] : [server.x, server.y * state.H];
};
const dinerWorld = (state, layout, dt, closed) => {
  const settings = state.cfg;
  for (let k = state.run.length - 1; k >= 0; k--) {
    const r = state.run[k];
    if (r.ph == null) {
      r.ph = 0;
      r.ay = [layout.A1, layout.A2, 98.5].reduce((a, b) => (Math.abs(b - r.y) < Math.abs(a - r.y) ? b : a));
    }
    const ex = layout.line[3][0] + 9,
      tx = r.ph === 0 ? r.x : r.ph === 1 ? ex : layout.W * 0.135,
      ty = r.ph === 2 ? 30 : r.ay;
    if (r.ph < 2 && Math.hypot(tx - r.x, ty - r.y) < 1.2) r.ph++;
    const dx = (r.ph === 0 ? r.x : r.ph === 1 ? ex : layout.W * 0.135) - r.x,
      dy = (r.ph === 2 ? 30 : r.ay) - r.y,
      distance = Math.hypot(dx, dy) || 0.001,
      v = dt * 15;
    if (r.ph === 2 && distance <= v + 1) {
      state.run.splice(k, 1);
      dnPop(state, 'GOT AWAY!', layout.W * 0.135 + 8, 34, '#FF5A5A');
      state.chs = [null, null];
    } else {
      r.x += (dx / distance) * v;
      r.y += (dy / distance) * v;
    }
  }
  if (settings.spill && !closed) {
    state.spT -= dt;
    if (state.spT <= 0) {
      state.spT = 22 + state.rnd() * 16;
      if (state.spill.length < 2) {
        const s = {
          id: ++state.gid,
          x: layout.x0 + state.rnd() * (layout.W * 0.9 - layout.x0),
          y: state.rnd() < 0.5 ? layout.A1 : layout.A2,
        };
        state.spill.push(s);
        dnPop(state, 'SPILL!', s.x, s.y + 4, '#9BD8FF');
      }
    }
  }
};
const pill = (ctx, s, x, y, bg, fg, size = 1) => {
  ctx.font = dnF(2.1 * size, 900);
  const textWidth = ctx.measureText(s).width + 3 * size;
  ctx.fillStyle = bg;
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.roundRect(x - textWidth / 2, y - 2 * size, textWidth, 4 * size, 2 * size);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg || '#fff';
  ctx.fillText(s, x, y + 0.1);
};
const tagOf = (game, st) =>
  game.shake && !game.shook
    ? ['MILKSHAKE', '#E0457B']
    : game.exec
      ? ['EXECUTIVE', '#1F4FA8']
      : game.gen
        ? ['BIG TIPPER', '#1F8A3B']
        : game.spec
          ? ['SPECIAL ORDER', '#D97F08']
          : game.fam && !game.baby
            ? ['FAMILY', '#2E9E5B']
            : game.critic
              ? ['CRITIC', '#2A2035']
              : game.loud
                ? ['PHONE', '#7A3FC4']
                : game.book
                  ? ['BOOKWORM', '#8A5A2E']
                  : game.baby
                    ? [st === 'baby' ? 'NEEDS HIGH CHAIR' : 'BABY', st === 'baby' ? '#E5322B' : '#2E9E5B']
                    : game.big
                      ? ['BIG EATER', '#D97F08']
                      : game.vip
                        ? ['VIP', '#B8860B']
                        : game.party
                          ? ['BIRTHDAY', '#E0457B']
                          : null;
/* with two servers, a table somebody is on the way to stands on a carpet of light in their colour */
const claimedTables = (ctx, state, layout, t) => {
  if (state.fl.length < 2) return;
  state.fl.forEach((server, fk) =>
    server.q.forEach(({ k, i }) => {
      if (k !== 'tab' || !layout.tab[i]) return;
      const [x, y] = layout.tab[i],
        scale = state.tab[i].ctr ? 0.45 : state._ts || 1,
        glow = 0.3 + 0.08 * Math.sin(t / 220);
      ctx.beginPath();
      ctx.ellipse(x, y - 4 * scale, 23 * scale, 7.5 * scale, 0, 0, 7);
      ctx.fillStyle = FCOL[fk];
      ctx.globalAlpha = glow;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = FCOL[fk];
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }),
  );
};
window.dinerFloor = (ctx, state, layout, t) => {
  claimedTables(ctx, state, layout, t);
  (state.spill || []).forEach(s => {
    ctx.fillStyle = 'rgba(110,190,240,.85)';
    ctx.strokeStyle = 'rgba(40,110,170,.7)';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, 6.5, 2.6, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(s.x + 5, s.y + 1.6, 2.2, 1, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath();
    ctx.ellipse(s.x - 2, s.y - 0.8, 2, 0.6, -0.3, 0, 7);
    ctx.fill();
  });
  if (state.cfg && state.cfg.baby) {
    const hx = layout.W * 0.255,
      ready = state.tab.some(T => T.st === 'baby') && !state.fl.some(F => F.hc);
    if (ready) {
      ctx.fillStyle = 'rgba(255,210,31,' + (0.45 + 0.3 * Math.sin(t / 200)) + ')';
      ctx.beginPath();
      ctx.ellipse(hx, 60, 6, 7.5, 0, 0, 7);
      ctx.fill();
    }
    spr(ctx, 'df_highchair', hx, 66, 7);
  }
};
/* guests who run without paying: drawn between the tables, so the hearts in front of them stay readable */
const thiefBob = t => Math.abs(Math.sin(t / 70)) * 1.2;
const drawThief = (ctx, r, t) => {
  for (let k = r.n - 1; k >= 0; k--)
    spr(
      ctx,
      guestPicture(r, k, 'walk' + ((Math.floor(t / 70) + k) % GUEST_STEPS)),
      r.x + (k - (r.n - 1) / 2) * 4,
      r.y - thiefBob(t),
      6.6,
      0,
      true,
    );
};
window.dinerTopLayer = (ctx, state, layout, t) => {
  /* the sign of the high chairs keeps its place, a tag next to it moves aside */
  const tagPlaces =
    state.cfg && state.cfg.baby
      ? [{ x: Math.max(layout.W * 0.255, layout.W * 0.135 + 25.4), y: 68.6, half: HAS_KEYS ? 12.4 : 9.7 }]
      : [];
  state.tab.forEach((T, i) => {
    const [x, y] = layout.tab[i];
    if (T.hc) spr(ctx, 'df_highchair', x - 20 * (state._ts || 1) - 3, y - 3, 5.6);
    if (T.c) {
      const tag = tagOf(T.c, T.st),
        M = (state._tg = state._tg || {}),
        kk = 'T' + T.c.id;
      if (M[kk] == null) M[kk] = state.t;
      const ag = state.t - M[kk],
        /* a wish stays up until it is granted */
        waits = T.st === 'baby' || (T.c.shake && !T.c.shook);
      if (tag && (waits || ag < 4)) {
        ctx.globalAlpha = waits ? 1 : Math.max(0, Math.min(1, (4 - ag) / 0.5));
        /* below the hearts, or above the number at the edge of the screen; food and money stay in view */
        const edge = state.exH > 6 ? 102 : 95.4;
        const tagY = y + 2.4 > edge ? y - (T.ctr ? 6.7 : 27 * (state._ts || 1)) : y + 2.4;
        ctx.font = dnF(2.1, 900);
        const half = (ctx.measureText(tag[0]).width + 3) / 2,
          under = tagPlaces.find(p => Math.abs(p.y - tagY) < 4.4 && Math.abs(p.x - x) < p.half + half);
        /* two rows close together: the second tag moves beside the first */
        const tagX = under ? under.x + under.half + half + 0.8 : x;
        tagPlaces.push({ x: tagX, y: tagY, half });
        pill(ctx, tag[0], tagX, tagY, tag[1]);
        ctx.globalAlpha = 1;
      }
    }
  });
  (state.run || []).forEach(r => pill(ctx, 'THIEF! TAP!', r.x, r.y - 19 - thiefBob(t), '#E5322B'));
  state.fl.forEach(server => {
    if (server.hc) spr(ctx, 'df_highchair', server.x + 7, server.y * state.H - 3, 5.4);
  });
};
/* drawing extras */
window.dinerTag = (ctx, state, server, fk, fx, fy) => {
  if (state.fl.length < 2) return;
  ctx.strokeStyle = FCOL[fk];
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(fx, fy, 7, 2, 0, 0, 7);
  ctx.stroke();
  const visitorName = fk === state.meI ? 'YOU' : String(nameOf(server.who)).toUpperCase();
  ctx.font = dnF(2.2, 900);
  const textWidth = ctx.measureText(visitorName).width + 3;
  ctx.fillStyle = FCOL[fk];
  ctx.beginPath();
  ctx.roundRect(fx - textWidth / 2, fy - 27.6, textWidth, 3.8, 1.9);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(visitorName, fx, fy - 25.6);
};
window.dinerClaims = (ctx, state, layout) => {
  if (state.fl.length < 2) return;
  state.fl.forEach((server, fk) =>
    server.q.forEach(q => {
      if (q.k === 'pass' && layout.pass[q.j]) {
        const [x, y] = layout.pass[q.j];
        ctx.strokeStyle = FCOL[fk];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y - 3, 5.4, 0, 7);
        ctx.stroke();
      }
    }),
  );
  tipSign(ctx, state, layout.W * 0.135);
};
/* who earned which tips: a sign above the door */
const tipSign = (ctx, state, middle) => {
  const half = 9;
  ctx.fillStyle = 'rgba(255,255,255,.96)';
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.roundRect(middle - half - 0.6, 0.8, half * 2 + 1.2, 4.8, 1.6);
  ctx.fill();
  ctx.stroke();
  ctx.font = dnF(2.5, 900);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  state.fl.forEach((server, fk) => {
    const text = String(state.tips[fk] || 0),
      left = middle + (fk - 0.5) * half - (ctx.measureText(text).width + 3) / 2;
    ctx.fillStyle = FCOL[fk];
    ctx.beginPath();
    ctx.arc(left + 1.1, 3.2, 1.1, 0, 7);
    ctx.fill();
    ctx.fillStyle = OL;
    ctx.fillText(text, left + 3, 3.4);
  });
};
window.dinerGoal = state =>
  state.cfg && state.cfg.goal != null
    ? state.score >= state.cfg.goal
      ? 'EXPERT: ' + state.cfg.expert
      : 'GOAL: ' + state.cfg.goal
    : 'GOAL: ' + (GOAL + 750 * ((state.lvl || 1) - 1));
const dinerAfter = state => {
  const settings = state.cfg;
  if (!settings || settings.goal == null) return;
  const stars = starsOf(settings, state.score);
  if (stars > (state.goalHit || 0)) {
    state.goalHit = stars;
    const width = D.lay(state).W;
    dnPop(state, stars === 1 ? 'GOAL REACHED!' : stars === 2 ? '2 STARS!' : '3 STARS!', width / 2, 46, '#FFE14A', true);
    state.flash = performance.now();
    playEffect('ding', { pitch: 1 + stars * 0.14 });
  }
};
/* first two levels: tell a new player what to tap next */
/* a finger that takes the guests to their table, over and over */
const showDrag = (ctx, guests, table, size, t) => {
  const from = { x: guests.x, y: guests.y - 8 },
    to = { x: table[0], y: table[1] - 11 * size },
    time = (t % 2200) / 2200,
    way = Math.min(1, Math.max(0, (time - 0.12) / 0.6)),
    eased = way * way * (3 - 2 * way),
    x = from.x + (to.x - from.x) * eased,
    y = from.y + (to.y - from.y) * eased - Math.sin(eased * Math.PI) * 6;
  ctx.save();
  ctx.strokeStyle = '#FFD21F';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 2]);
  ctx.lineDashOffset = -t / 90;
  ctx.beginPath();
  ctx.roundRect(table[0] - 21 * size, table[1] - 27 * size, 42 * size, 30 * size, 5);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = time < 0.06 ? time / 0.06 : time > 0.88 ? (1 - time) / 0.12 : 1;
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath();
  ctx.arc(x, y, way > 0 && way < 1 ? 5 : 6.5, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#2A2035';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(x - 1.6, y + 7);
  ctx.lineTo(x - 1.6, y);
  ctx.arc(x, y, 1.6, Math.PI, 0);
  ctx.lineTo(x + 1.6, y + 4.2);
  ctx.lineTo(x + 5, y + 5);
  ctx.quadraticCurveTo(x + 6.6, y + 5.6, x + 6.2, y + 7.6);
  ctx.lineTo(x + 5, y + 12);
  ctx.lineTo(x - 1.6, y + 12);
  ctx.lineTo(x - 4.6, y + 7.8);
  ctx.quadraticCurveTo(x - 4.6, y + 5.8, x - 1.6, y + 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};
const dinerTutorial = (ctx, state, layout, width, t) => {
  const server = state.fl[state.meI];
  let hint = null,
    spot = null;
  const T = st => state.tab.findIndex((x, i) => x.st === st && !(server.q || []).some(q => q.k === 'tab' && q.i === i));
  if (state.drag && state.drag.moved) {
    hint = 'Drop them on a table';
    const i = T('free');
    if (i >= 0) spot = [layout.tab[i][0], layout.tab[i][1] - 22];
  } else if (server.hand.length) {
    const i = server.hand[0].i;
    hint = 'Tap table ' + (i + 1) + ' to serve';
    spot = [layout.tab[i][0], layout.tab[i][1] - 24];
  } else if (server.order.length && T('order') < 0) {
    hint = 'Tap ORDERS to send it in';
    spot = [layout.clip[0], layout.clip[1] - 16];
  } else if (T('order') >= 0) {
    const i = T('order');
    hint = 'Tap the yellow card';
    spot = [layout.tab[i][0], layout.tab[i][1] - 26];
  } else if (state.pass.some(x => x)) {
    const j = state.pass.findIndex(x => x);
    hint = 'Food is up! Tap it';
    spot = [layout.pass[j][0], layout.pass[j][1] - 14];
  } else if (T('check') >= 0) {
    const i = T('check');
    hint = 'Tap the table to collect the tip';
    spot = [layout.tab[i][0], layout.tab[i][1] - 24];
  } else if (server.dish >= 2 || (server.dish && T('dirty') < 0)) {
    hint = 'Tap DISHES to drop the plates';
    spot = [layout.tub[0], layout.tub[1] - 18];
  } else if (T('dirty') >= 0) {
    const i = T('dirty');
    hint = 'Tap the dirty table to clear it';
    spot = [layout.tab[i][0], layout.tab[i][1] - 24];
  } else if (state.L.length && T('free') >= 0) {
    hint = 'Drag the guests to a table';
    const walks = walksOf.get(state),
      guests = (walks && walks.line.get(state.L[0].id)) || { x: layout.line[0][0], y: layout.line[0][1] };
    showDrag(ctx, guests, layout.tab[T('free')], state._ts || 1, t);
  } else if (state.kit.length) hint = 'The ticket turns green while it cooks';
  if (!hint || server.q.length) return;
  ctx.font = dnF(3.5, 900);
  const textWidth = ctx.measureText(hint).width + 7;
  const xr = Math.min(width - 2, layout.tub[0] - 13);
  /* the free place nearest to the middle: beside the arrow and beside the server, never on top of them */
  const taken = [
      ...(spot && spot[1] < 47 ? [spot[0]] : []),
      ...state.fl.filter(one => one.y * state.H > 34 && one.y * state.H < 64).map(one => one.x),
    ],
    hidden = x => taken.reduce((sum, one) => sum + Math.max(0, textWidth / 2 + 6.5 - Math.abs(one - x)), 0);
  let bx = width * 0.6,
    least = Infinity;
  for (let x = width * 0.18 + textWidth / 2; x <= xr - textWidth / 2; x += 2) {
    const cost = hidden(x) * 100 + Math.abs(x - width * 0.6);
    if (cost < least) {
      least = cost;
      bx = x;
    }
  }
  ctx.fillStyle = 'rgba(30,22,40,.92)';
  ctx.beginPath();
  ctx.roundRect(bx - textWidth / 2, 32.4, textWidth, 7.4, 3.7);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFE14A';
  ctx.fillText(hint, bx, 36.1);
  if (spot) {
    const b = Math.abs(Math.sin(t / 220)) * 2.4,
      x = spot[0],
      y = Math.max(spot[1], 11.4) - b;
    ctx.fillStyle = '#FFD21F';
    ctx.strokeStyle = '#2A2035';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 5);
    ctx.lineTo(x + 3, y - 5);
    ctx.lineTo(x + 3, y - 1.5);
    ctx.lineTo(x + 5.2, y - 1.5);
    ctx.lineTo(x, y + 4);
    ctx.lineTo(x - 5.2, y - 1.5);
    ctx.lineTo(x - 3, y - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
};
D.rules = [
  'Most points wins. Each level is a short shift.',
  'Drag a group from the line onto a free table.',
  'A yellow card on the table means they are ready. Tap the table to take the order, then tap ORDERS.',
  'The ticket turns green while it cooks. Tap the food at PICK UP, then their table.',
  'When they finish, tap the table for the tip, tap it again to clear it, and take the plates to DISHES. Double-tap to do both in one trip.',
  'Hearts are patience. Tap the podium to cheer up the line, or bring a table some COFFEE. Out of hearts and they walk out. Three walk-outs shut the doors.',
  'Bonus: do the same job table after table, and seat people on chairs that match their clothes.',
  'Stars on the chalkboard light up as you pass each goal. One star opens the next level. New kinds of guests show up in later levels.',
  'Together: you both serve the same diner at the same time for one shared score.',
];

window.dinerRushSigns = (ctx, state, width, t) => {
  const settings = state.cfg || {},
    net = state.net,
    o = state.fl[1] ? nameOf(state.fl[state.meI ? 0 : 1].who) : '';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const dim = a => {
    ctx.fillStyle = 'rgba(20,14,26,' + a + ')';
    ctx.fillRect(-60, 0, width + 120, 100);
  };
  const card = (words, waiting) => dinerCard(ctx, state, width, t, words, waiting);
  if (state.phase === 'intro') card(innerWidth > innerHeight ? 'Tap to start' : turnSideways() + ', then tap');
  else if (net && state.phase === 'lobby') {
    if (!store.db) {
      dim(0.74);
      ctx.font = dnF(7, 900);
      ctx.fillStyle = '#FFD21F';
      ctx.fillText('NO CONNECTION', width / 2, 46);
    } else card('WAITING FOR ' + String(o).toUpperCase() + ' TO TAP TOGETHER', true);
  } else if (net && state.phase === 'count')
    card(
      'STARTING IN ' +
        Math.max(1, Math.ceil((net.role === 'host' ? net.goAt - performance.now() : net.go || 0) / 1000)),
      true,
    );
  else if (state.over && settings.goal != null) dinerGuestCheck(ctx, state, width, t);
  else if (state.over && !net) dinerQuickEnd(ctx, state, width);
  else {
    if (state.flash && performance.now() - state.flash < 500) {
      ctx.fillStyle = 'rgba(255,225,74,' + 0.28 * (1 - (performance.now() - state.flash) / 500) + ')';
      ctx.fillRect(-60, 0, width + 120, 100);
    }
    if (settings.goal != null && !net && settings.lv < 1 && state.phase === 'play')
      dinerTutorial(ctx, state, D.lay(state), width, t);
    if (net && state.phase === 'play' && (net.gone || (net.ot && performance.now() - net.ot > 8000))) {
      ctx.fillStyle = 'rgba(30,22,40,.9)';
      ctx.beginPath();
      ctx.roundRect(width / 2 - 34, 2, 68, 6, 3);
      ctx.fill();
      ctx.font = dnF(2.6, 900);
      ctx.fillStyle = '#FF8A8A';
      ctx.fillText(String(o).toUpperCase() + ' LOST CONNECTION', width / 2, 5.1);
    }
  }
};
