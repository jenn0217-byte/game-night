/* Diner Rush: one picture of the shift */
/* what a server carries, each on a hand, more of them on top; new things glide from where they stood into the hand */
const thingsInHand = new WeakMap();
const serverThings = server => [
  ...server.hand.map(dish => ({ name: 'food', food: dish.f, table: dish.i + 1 })),
  ...(server.hc ? [{ name: 'highchair' }] : []),
  ...(server.dish ? [{ name: 'dirty' + Math.min(3, server.dish), kind: 'dirty' }] : []),
  ...(server.drink ? [{ name: server.drink === 2 ? 'shake' : 'cup', kind: 'drink' }] : []),
  ...(server.order && server.order.length ? [{ name: 'clip' }] : []),
];
/* where a thing was before it came into the hand, from the feet of the server */
const cameFrom = thing =>
  thing.name === 'food'
    ? { x: 0, y: 18 }
    : thing.kind === 'dirty'
      ? { x: 1, y: -5 }
      : thing.kind === 'drink'
        ? { x: 2, y: 18 }
        : thing.name === 'highchair'
          ? { x: -8, y: 0 }
          : null;
const thingsNow = (server, things, pose) => {
  const hands = handsOf(pose, things.length),
    now = performance.now(),
    before = thingsInHand.get(server) || [],
    held = things.map((thing, k) => {
      const [handX, handY] = hands[k % hands.length],
        goal = { x: handX * UNITS, y: handY * UNITS + Math.floor(k / hands.length) * 3.2 },
        known = before.find(
          old => !old.taken && old.table === thing.table && (old.kind || old.name) === (thing.kind || thing.name),
        );
      if (!known) return { ...thing, goal, from: cameFrom(thing) || goal, at: now };
      known.taken = true;
      const moved = known.goal.x !== goal.x || known.goal.y !== goal.y;
      return {
        ...known,
        ...thing,
        taken: false,
        goal,
        ...(moved ? { from: { x: known.x, y: known.y }, at: now } : {}),
      };
    });
  held.forEach(thing => {
    const part = Math.min(1, (now - thing.at) / 200),
      ease = 1 - (1 - part) ** 3;
    thing.x = thing.from.x + (thing.goal.x - thing.from.x) * ease;
    thing.y = thing.from.y + (thing.goal.y - thing.from.y) * ease;
  });
  thingsInHand.set(server, held);
  return held;
};
const carryThings = (ctx, held, x, y, side) => {
  /* the far hand first, so the near plate is in front */
  [...held]
    .sort((a, b) => b.goal.x - a.goal.x)
    .forEach(thing => {
      const thingX = x + side * thing.x,
        thingY = y - thing.y;
      if (thing.name === 'food') putFood(ctx, thing.food, thingX, thingY, 1.1);
      else
        putThing(
          ctx,
          thing.name,
          thingX,
          thingY + (thing.name === 'highchair' ? 4 : 0),
          thing.name === 'highchair' ? 0.8 : 1.15,
        );
      if (!thing.table) return;
      const badgeX = thingX + side * (thing.goal.x < 0 ? -3 : 3),
        badgeY = thingY - 2;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 1.9, 0, 7);
      ctx.fill();
      ctx.font = dnF(2.7, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = OL;
      ctx.fillText(String(thing.table), badgeX, badgeY + 0.1);
    });
};
const drawServer = (ctx, state, server, fk, t) => {
  server.high = state.H;
  const x = server.x + besideEachOther(state, server, fk),
    y = server.y * state.H,
    things = serverThings(server),
    pose = serverPose(state, server, things.length),
    held = thingsNow(server, things, pose),
    side = pose.flip ? -1 : 1;
  footShadow(ctx, x, y, 1.15);
  if (pose.act === 'mop') putThing(ctx, 'bucket', x - side * 7, y + 0.5);
  if (pose.back) carryThings(ctx, held, x, y, side);
  if (!drawServerPose(ctx, server.who, pose.name, x, y, pose.flip)) {
    const picture = DNP.flo(server.who);
    if (picture !== 'dn_flo0' || standInsNow()) spr(ctx, picture, x, y, 15, 0, pose.flip);
  }
  if (pose.act === 'mop') {
    /* the mop sweeps from side to side over the water */
    const sweep = pose.step % 2 ? 1.6 : -0.6;
    ctx.save();
    ctx.translate(x + side * (6 + sweep), y + 1);
    ctx.rotate(side * (-0.22 - sweep * 0.05));
    putThing(ctx, 'mop', 0, 0, 0.9);
    ctx.restore();
  } else if (!pose.back) carryThings(ctx, held, x, y, side);
  dinerTag(ctx, state, server, fk, x, y);
};
/* two servers waiting at the same spot are drawn next to each other; how far, in the room's units */
const SERVER_ROOM = 12;
const besideEachOther = (state, server, index) => {
  const friend = state.fl[1 - index];
  if (!friend) return 0;
  const apart = Math.abs(friend.x - server.x),
    together = !server.walk && !friend.walk && apart < SERVER_ROOM && Math.abs(friend.y - server.y) * state.H < 6,
    first = server.x < friend.x || (server.x === friend.x && !index),
    goal = together ? ((SERVER_ROOM - apart) / 2) * (first ? -1 : 1) : 0;
  server.aside = (server.aside || 0) + (goal - (server.aside || 0)) * 0.18;
  return server.aside;
};
/* the table under the finger that holds a group, and how they would sit there */
const groupOverTable = (state, layout) => {
  const { drag } = state,
    guest = drag && drag.moved && state.L[drag.i];
  if (!guest) return null;
  const point = { x: drag.px, y: drag.py },
    i = layout.tab.findIndex(([x, y], k) => {
      const T = state.tab[k],
        size = (T.ctr ? state._cs : state._ts) || 1;
      return T.st === 'free' && near(point, x, y - 12 * size, (T.ctr ? 7 : 21) * size, 19 * size);
    });
  if (i < 0) return null;
  const T = state.tab[i],
    [x, y] = layout.tab[i];
  if (guest.n > seatsOf(T)) return { i, tooBig: true };
  return { i, guest: { ...guest, cols: rotCols(guest.cols, rotOf(point, x, y, guest.n)) } };
};
/* a little sign over a table */
const tableSign = (ctx, words, x, y, color, letters) => {
  ctx.font = dnF(3.2, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const wide = ctx.measureText(words).width + 5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - wide / 2, y - 2.9, wide, 5.8, 2.9);
  ctx.fill();
  ctx.fillStyle = letters;
  ctx.fillText(words, x, y + 0.1);
};
/* the group under the finger; over a free table they already try its chairs, so they aren't drawn twice */
const drawHeldGroup = (ctx, state, layout, customer, over, t) => {
  const x = state.drag.px,
    y = state.drag.py + 6;
  if (over) {
    const T = state.tab[over.i],
      [tableX, tableY] = layout.tab[over.i],
      size = (T.ctr ? state._cs : state._ts) || 1,
      signY = tableY < 80 ? tableY + 6 : tableY - 31 * size;
    if (over.tooBig) tableSign(ctx, T.ctr ? 'SINGLES ONLY' : seatsOf(T) + ' SEATS', tableX, signY, '#E5322B', '#fff');
    else {
      over.guest.cols.forEach((color, k) => {
        if (T.sc[k] !== color) return;
        /* the color of their clothes is the color of the chair */
        const seat = seatSpot(T, k),
          px = tableX + (seat.x + seat.side * 3.5) * size,
          py = tableY + (seat.y - 17) * size;
        ctx.fillStyle = '#2FAF5B';
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - 1.2, py);
        ctx.lineTo(px - 0.3, py + 1);
        ctx.lineTo(px + 1.3, py - 1);
        ctx.stroke();
      });
      if (new Set(customer.cols).size > 1) tableSign(ctx, 'Slide around to turn them', tableX, signY, '#fff', OL);
      return;
    }
  }
  for (let k = customer.n - 1; k >= 0; k--) {
    const swing = STILL_PEOPLE.matches ? 0 : Math.sin(t / 160 + k) * 0.05;
    ctx.save();
    ctx.translate(x + (k - (customer.n - 1) / 2) * 5, y - (k % 2) * 1.1 - 18);
    ctx.rotate(swing);
    drawGuest(ctx, customer, k, 'stand', 0, 18, { flip: k % 2 === 1 });
    ctx.restore();
  }
};
D.draw = function (ctx, state, t) {
  const geometry = geo(state),
    layout = this.lay(state),
    width = layout.W;
  state._ts = dinerTableSize(state, width);
  state._cs = dinerChairSize(state, width);
  ctx.save();
  dinerFitScreen(ctx, geometry);
  if (geometry.k && geometry.k < 1) ctx.scale(geometry.k, geometry.k);
  if (geometry.rot) {
    ctx.translate(100, 0);
    ctx.rotate(Math.PI / 2);
  } else if (geometry.ox) {
    ctx.fillStyle = '#1B1420';
    ctx.fillRect(0, 0, geometry.W + 2 * geometry.ox, 100);
    ctx.translate(geometry.ox, 0);
  }
  state.exH = geometry.k && geometry.k < 1 ? 100 / geometry.k - 100 : 0;
  drawRoom(ctx, state, layout);
  const walks = guestWalks(state, layout);
  drawDoor(ctx, state, layout, walks.door);
  drawKitchen(ctx, state, layout, t);
  drawCounter(ctx, state, layout, t);
  dinerFloor(ctx, state, layout, t);
  dinerGlow(ctx, state, layout, t);
  const items = [];
  items.push([0, () => dinerSigns(ctx, state, layout, t)]);
  standingThings(state, layout, t).forEach(([y, draw]) => items.push([y, () => draw(ctx)]));
  const over = groupOverTable(state, layout);
  state.tab.forEach((T, i) => {
    const [x, y] = layout.tab[i],
      seating = guestSeating(state, T, i),
      size = T.ctr ? state._cs : state._ts,
      /* a table that is too small for them shakes its head */
      no = T.no ? (performance.now() - T.no) / 260 : 2,
      shake = no < 1 ? Math.sin(no * Math.PI * 5) * 1.3 * (1 - no) : 0;
    items.push([
      y,
      () =>
        dinerTabDraw(ctx, state, T, i, x + shake, y, t, seating && seating.walking, over && over.i === i && over.guest),
    ]);
    if (!seating) return;
    seating.people.forEach((place, k) => {
      if (seating.walking[k] !== true) return;
      const draw = () => drawWalker(ctx, T.c, k, place, seating.way, size);
      items.push([seating.dropped ? y + 1 : place.y, draw]);
    });
  });
  (state.run || []).forEach(r => items.push([r.y, () => drawThief(ctx, r, t)]));
  state.L.slice(0, 6).forEach((customer, i) => {
    const walk = walks.line.get(customer.id);
    let { x, y } = walk;
    {
      const bk = state._back;
      if (bk && bk.id === customer.id) {
        const e = Math.min(1, (performance.now() - bk.t) / 240),
          q = 1 - Math.pow(1 - e, 3);
        x = bk.x + (x - bk.x) * q;
        y = bk.y + (y - bk.y) * q;
        if (e >= 1) state._back = null;
      }
    }
    const held = state.drag && state.drag.moved && state.drag.i === i,
      shake = customer.p < 2 ? Math.sin(t / 45 + i) * 0.35 : 0;
    if (!held)
      items.push([
        y,
        () => {
          if (state.sel === i) seatHere(ctx, x, y - 0.4, 13, 4, t);
          if (walk.way < 5) ctx.globalAlpha = walk.way / 5;
          for (let k = customer.n - 1; k >= 0; k--)
            drawInLine(
              ctx,
              walk,
              customer,
              k,
              x + shake + (k - (customer.n - 1) / 2) * (customer.n > 3 ? 4.2 : 4.8),
              y - (k % 2) * 1.1,
            );
          ctx.globalAlpha = 1;
        },
      ]);
    else items.push([999, () => drawHeldGroup(ctx, state, layout, customer, over, t)]);
  });
  walks.leaving.forEach(walk => items.push([walk.y, () => drawLeaving(ctx, walk, state._ts)]));
  state.fl.forEach((server, fk) => items.push([server.y * state.H, () => drawServer(ctx, state, server, fk, t)]));
  if (state.exH > 12) items.push([100 + state.exH, () => frontCounter(ctx, state, layout)]);
  items.sort((a, b) => a[0] - b[0]).forEach(it => it[1]());
  /* the line's hearts stand beside the carpet, so they never hide a face of the group behind */
  state.L.slice(0, 6).forEach(customer => {
    const walk = walks.line.get(customer.id);
    lineHearts(ctx, walk.heartX, walk.y - 9.6, customer.p, customer.p < 2 ? t : 0);
  });
  dinerColorStreakFlags(ctx, state, layout);
  dinerTopLayer(ctx, state, layout, t);
  dinerClaims(ctx, state, layout);
  /* HUD: tip jar + score plaque, timer */
  dinerHud(ctx, state, layout, width, t);
  dinerQueue(ctx, state, layout);
  (state.hp || []).forEach(h => {
    const e = (performance.now() - h.t) / 800;
    if (e > 1) return;
    ctx.globalAlpha = 1 - e;
    heart(ctx, h.x, h.y - e * 9, true, 1.6 + e);
    ctx.globalAlpha = 1;
  });
  /* the word on the cart stays readable */
  const shown = [{ x: layout.tub[0], y: layout.tub[1] - 8.7, w: 12, sign: true }];
  (state.dp || []).forEach(f => {
    const e = (performance.now() - f.t) / 1100;
    if (e > 1) return;
    ctx.globalAlpha = e < 0.7 ? 1 : Math.max(0, (1 - e) / 0.3);
    ctx.font = dnF(f.big ? 4.8 : 4.1, 900);
    const textWidth = ctx.measureText(f.s).width + 5.4,
      hh = f.big ? 7.4 : 6.6,
      fx = Math.max(textWidth / 2 + 2, Math.min(width - textWidth / 2 - 2, f.x)),
      /* below the counter's signs and the score; a second-row table's points stay off the table above it */
      rises = Math.max(34.5, f.y - (1 - Math.pow(1 - e, 3)) * (f.y > 60 ? 3 : 10)),
      below = shown.filter(o => Math.abs(o.x - fx) < (o.w + textWidth) / 2 && Math.abs(o.y - rises) < 7.2),
      sign = below.find(o => o.sign),
      fy = sign ? sign.y + 7.4 : below.length ? Math.min(...below.map(o => o.y)) - 7.6 : rises,
      ps = e < 0.1 ? 0.55 + (e / 0.1) * 0.6 : e < 0.18 ? 1.15 - ((e - 0.1) / 0.08) * 0.15 : 1;
    shown.push({ x: fx, y: fy, w: textWidth });
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(ps, ps);
    ctx.translate(-fx, -fy);
    ctx.fillStyle = 'rgba(30,22,40,.9)';
    ctx.beginPath();
    ctx.roundRect(fx - textWidth / 2, fy - hh / 2, textWidth, hh, hh / 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = f.col || '#FFD21F';
    ctx.fillText(f.s, fx, fy + 0.2);
    ctx.restore();
    ctx.globalAlpha = 1;
  });
  if (state.hp) state.hp = state.hp.filter(h => performance.now() - h.t < 800);
  if (state.dp) state.dp = state.dp.filter(f => performance.now() - f.t < 1100);
  if (state.t < 5 && state.phase === 'play' && state.cfg.goal == null) {
    ctx.fillStyle = 'rgba(30,20,30,.78)';
    ctx.beginPath();
    ctx.roundRect(width / 2 - 34, 31, 68, 7.4, 3.7);
    ctx.fill();
    ctx.font = dnF(4, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(geometry.rot ? turnSideways() : 'Drag a group onto a table', width / 2, 34.9);
  }
  dinerOverlay(ctx, state, width, t);
  ctx.restore();
  const hud = document.getElementById('archud');
  if (hud) hud.style.display = 'none';
};
