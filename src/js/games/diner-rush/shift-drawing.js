/* Diner Rush: one picture of the shift */
/* where the open hands of the server are, from their feet: the near one in front, the far one up at the shoulder */
const HANDS = {
    one: [[2.6, 8.4]],
    more: [
      [1.7, 7.5],
      [5.7, 10.8],
    ],
  },
  thingsInHand = new WeakMap();
/* every plate stands on a hand, more of them on top; a new one glides up from the counter into the hand */
const carryThings = (ctx, server, things, x, y, side) => {
  const hands = things.length > 1 ? HANDS.more : HANDS.one,
    now = performance.now(),
    before = thingsInHand.get(server) || [],
    held = things.map((thing, k) => {
      const [handX, handY] = hands[k % hands.length],
        level = Math.floor(k / hands.length),
        goal = { x: handX, y: handY + level * 3.4 },
        known = before.find(old => old.picture === thing.picture && old.table === thing.table && !old.taken);
      if (!known) return { ...thing, ...goal, from: { x: goal.x + 2.4, y: goal.y - 2.6 }, at: now };
      known.taken = true;
      const moved = known.goal.x !== goal.x || known.goal.y !== goal.y;
      return {
        ...known,
        ...thing,
        taken: false,
        ...(moved ? { from: { x: known.x, y: known.y }, at: now } : {}),
        goal,
      };
    });
  held.forEach(thing => {
    if (!thing.goal) thing.goal = { x: thing.x, y: thing.y };
    const part = Math.min(1, (now - thing.at) / 170),
      ease = 1 - (1 - part) ** 3;
    thing.x = thing.from.x + (thing.goal.x - thing.from.x) * ease;
    thing.y = thing.from.y + (thing.goal.y - thing.from.y) * ease;
  });
  thingsInHand.set(server, held);
  /* the far hand first, so the near plate is in front */
  [...held]
    .sort((a, b) => b.goal.x - a.goal.x)
    .forEach(thing => {
      const thingX = x + side * thing.x,
        thingY = y - thing.y;
      spr(ctx, thing.picture, thingX, thingY + 0.9, thing.size, 0);
      if (!thing.table) return;
      const badgeX = thingX + side * 2.9,
        badgeY = thingY - 1.6;
      ctx.fillStyle = OL;
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 1.6, 0, 7);
      ctx.fill();
      ctx.font = dnF(2.3, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(String(thing.table), badgeX, badgeY + 0.1);
    });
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
/* a tall screen shows more floor: a low wall with plants and a cake counter closes the room at the front */
const frontWall = (ctx, state, layout) => {
  const room = 12;
  if (!(state.exH > room)) return;
  const theme = dinerRestaurant(state),
    bottom = 100 + state.exH,
    top = bottom - 8.5,
    left = layout.x0 - 6,
    right = layout.W + 3,
    middle = (left + layout.W) / 2;
  for (let n = 0; n < 4; n++) {
    const along = (n < 2 ? 0.12 : 0.24) + n * 0.213;
    spr(ctx, 'df_plant', left + (layout.W - left) * along, top + 3, 9.5);
  }
  spr(ctx, 'df_cakes', middle, top + 2.2, 15);
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.45;
  ctx.fillStyle = theme.cf || '#B51C24';
  ctx.fillRect(left, top + 1, right - left, 9);
  ctx.strokeRect(left, top + 1, right - left, 9);
  ctx.fillStyle = theme.cs || '#E0343C';
  for (let x = left + 1.6; x < right; x += 4.2) ctx.fillRect(x, top + 3, 2.6, 7);
  ctx.fillStyle = '#FBF4E4';
  ctx.beginPath();
  ctx.roundRect(left - 1, top - 0.6, right - left + 2, 3, 1.2);
  ctx.fill();
  ctx.stroke();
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
  if (geometry.k && geometry.k < 1) {
    const ex = 100 / geometry.k - 100;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-5, 100, width + 10, ex + 1);
    ctx.clip();
    /* more floor on a tall screen: the floor mirrored at its edge, so no seam shows */
    ctx.translate(0, 200);
    ctx.scale(1, -1);
    room(ctx, state, Object.assign({}, layout, { pod: [-99, 0] }), t);
    ctx.restore();
    state.exH = ex;
  } else state.exH = 0;
  room(ctx, state, layout, t);
  const walks = guestWalks(state, layout);
  drawOpenDoor(ctx, state, layout, walks);
  frontWall(ctx, state, layout);
  dinerFloor(ctx, state, layout, t);
  dinerGlow(ctx, state, layout, t);
  const items = [];
  items.push([0, () => dinerSigns(ctx, state, layout, t)]);
  state.tab.forEach((THREE, i) => {
    const [x, y] = layout.tab[i];
    items.push([
      y,
      () =>
        window.dinerWalkIn
          ? dinerWalkIn(ctx, state, THREE, i, x, y, t, T2 => dinerTabDraw(ctx, state, T2, i, x, y, t))
          : dinerTabDraw(ctx, state, THREE, i, x, y, t),
    ]);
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
    const mad = customer.p < 2,
      jx = mad ? Math.sin(t / 45 + i) * 0.35 : 0,
      gap = customer.n > 3 ? 3.7 : 4.4,
      step = walk.moving ? k => Math.abs(Math.sin(walk.way / 3.2 + k * 0.9)) * 1.1 : () => 0;
    items.push([
      y,
      () => {
        ctx.fillStyle = 'rgba(60,10,15,.28)';
        ctx.beginPath();
        ctx.ellipse(x, y - 0.4, 3.4 + customer.n * 1.9, 2.1, 0, 0, 7);
        ctx.fill();
        if (state.sel === i) {
          ctx.strokeStyle = '#FFD21F';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(x, y - 0.4, 12, 3, 0, 0, 7);
          ctx.stroke();
        }
        const dg = state.drag && state.drag.moved && state.drag.i === i;
        if (dg) ctx.globalAlpha = 0.3;
        else if (walk.way < 5) ctx.globalAlpha = walk.way / 5;
        for (let k = customer.n - 1; k >= 0; k--) {
          ctx.save();
          ctx.translate(x + jx + (k - (customer.n - 1) / 2) * gap, y - (k % 2) * 1.1 - step(k));
          if (!walk.moving) ctx.scale(1, breath(customer.id + k * 1.3));
          spr(ctx, linePose(walk, customer, k), 0, 0, 6.6, 0, !walk.moving && k % 2 === 1);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      },
    ]);
    if (state.drag && state.drag.moved && state.drag.i === i)
      items.push([
        999,
        () => {
          const dx = state.drag.px,
            dy = state.drag.py + 6;
          let over = false;
          layout.tab.forEach(([tx, tyy], k) => {
            const textScale = state._ts || 1;
            {
              const T0 = state.tab[k],
                kk = T0.ctr ? state._cs || 1 : textScale;
              if (
                T0.st === 'free' &&
                customer.n > (T0.cap || 4) &&
                near({ x: dx, y: dy - 6 }, tx, tyy - 12 * kk, (T0.ctr ? 7 : 21) * kk, 19 * kk)
              ) {
                ctx.strokeStyle = '#FF5A5A';
                ctx.lineWidth = 1.2;
                ctx.setLineDash([2, 1.5]);
                ctx.beginPath();
                ctx.roundRect(tx - (T0.ctr ? 8 : 21) * kk, tyy - 30 * kk, (T0.ctr ? 16 : 42) * kk, 32 * kk, 5);
                ctx.stroke();
                ctx.setLineDash([]);
                const s0 = T0.ctr ? 'SINGLES ONLY' : (T0.cap || 4) + ' SEATS';
                ctx.font = dnF(3.2, 900);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const w0 = ctx.measureText(s0).width + 4,
                  y0 = T0.ctr ? tyy + 3 : tyy - 30 * kk - 6.5;
                ctx.fillStyle = '#E5322B';
                ctx.beginPath();
                ctx.roundRect(tx - w0 / 2, y0, w0, 5.2, 2.6);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.fillText(s0, tx, y0 + 2.7);
              }
            }
            if (
              state.tab[k].st === 'free' &&
              customer.n <= (state.tab[k].cap || 4) &&
              (state.tab[k].ctr
                ? near(
                    { x: dx, y: dy - 6 },
                    tx,
                    tyy - 12 * (state._cs || 1),
                    7 * (state._cs || 1),
                    19 * (state._cs || 1),
                  )
                : near({ x: dx, y: dy - 6 }, tx, tyy - 12 * textScale, 21 * textScale, 19 * textScale))
            ) {
              over = true;
              ctx.strokeStyle = '#FFD21F';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              state.tab[k].ctr
                ? ctx.roundRect(
                    tx - 8 * (state._cs || 1),
                    tyy - 30 * (state._cs || 1),
                    16 * (state._cs || 1),
                    32 * (state._cs || 1),
                    5,
                  )
                : ctx.roundRect(tx - 21 * textScale, tyy - 30 * textScale, 42 * textScale, 32 * textScale, 5);
              ctx.stroke();
              const arr = rotCols(customer.cols, rotOf({ x: dx, y: dy - 6 }, tx, tyy, customer.n)),
                SP = [
                  [-15.6, -13],
                  [15.6, -13],
                  [-14.4, -21],
                  [14.4, -21],
                ];
              arr.forEach((cl, j) => {
                const px = tx + (state.tab[k].ctr ? -2.6 * (state._cs || 1) : SP[j][0] * textScale),
                  py = tyy + SP[j][1] * (state.tab[k].ctr ? state._cs || 1 : textScale),
                  hitc = state.tab[k].sc[j] === cl;
                ctx.fillStyle = CHEX[cl];
                ctx.strokeStyle = hitc ? '#fff' : OL;
                ctx.lineWidth = hitc ? 1.1 : 0.45;
                ctx.beginPath();
                ctx.arc(px, py, hitc ? 4 : 3.2, 0, 7);
                ctx.fill();
                ctx.stroke();
                if (hitc) {
                  ctx.strokeStyle = '#fff';
                  ctx.lineWidth = 0.9;
                  ctx.lineCap = 'round';
                  ctx.beginPath();
                  ctx.moveTo(px - 1.6, py);
                  ctx.lineTo(px - 0.4, py + 1.3);
                  ctx.lineTo(px + 1.8, py - 1.3);
                  ctx.stroke();
                }
              });
              if (((state.cfg && state.cfg.lv) || 0) < 5) {
                ctx.font = dnF(3.1, 900);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'rgba(30,22,40,.92)';
                ctx.beginPath();
                const hy = tyy < 80 ? tyy + 7.5 : tyy - 35.3;
                ctx.roundRect(tx - 24, hy - 3.3, 48, 6.4, 3.2);
                ctx.fill();
                ctx.fillStyle = '#FFD21F';
                ctx.fillText('Slide around to turn them', tx, hy);
              }
            }
          });
          if (over) ctx.globalAlpha = 0.55;
          for (let k = customer.n - 1; k >= 0; k--)
            spr(
              ctx,
              guestPicture(customer, k, 'stand'),
              dx + (k - (customer.n - 1) / 2) * 4.4,
              dy - (k % 2) * 1.1,
              7.4,
              0,
              k % 2 === 1,
            );
          ctx.globalAlpha = 1;
        },
      ]);
  });
  walks.leaving.forEach(guest => items.push([guest.y, () => drawLeaving(ctx, guest)]));
  state.fl.forEach((server, fk) =>
    items.push([
      server.y * state.H,
      () => {
        const fx = server.x + besideEachOther(state, server, fk),
          fy = server.y * state.H,
          bob = server.walk ? Math.abs(Math.sin(server.ph || t / 90)) * 1.1 : 0;
        ctx.fillStyle = 'rgba(90,50,10,.25)';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 6, 1.6, 0, 0, 7);
        ctx.fill();
        const things = [
            ...server.hand.map(h => ({ picture: 'dn_' + FOOD[h.f], size: 5.2, table: h.i + 1 })),
            ...(server.dish ? [{ picture: 'dn_dirty', size: 5.6 }] : []),
            ...(server.drink ? [{ picture: 'dn_cup', size: 4.6 }] : []),
            ...(server.order && server.order.length ? [{ picture: 'dn_clip', size: 4.6 }] : []),
          ],
          picture = DNP.flo2(server, t, things.length),
          side = server.face < 0 ? -1 : 1,
          lean = picture ? 0 : server.walk ? side * 0.07 + Math.sin(server.ph || t / 90) * 0.035 : 0,
          dip = server.busy > 0 ? Math.sin(Math.min(1, server.busy / 0.18) * Math.PI) * 0.06 : 0,
          lift = picture ? bob * 0.5 : bob;
        ctx.save();
        ctx.translate(fx, fy - lift);
        ctx.rotate(lean);
        ctx.scale(1 + dip, (1 - dip) * (server.walk ? 1 : breath(fk * 2)));
        spr(ctx, picture || DNP.flo(server.who), 0, 0, 15, 0, side < 0);
        ctx.restore();
        carryThings(ctx, server, things, fx, fy - lift, side);
        dinerTag(ctx, state, server, fk, fx, fy);
      },
    ]),
  );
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
    ctx.fillText(geometry.rot ? 'Turn your phone sideways' : 'Drag a group onto a table', width / 2, 34.9);
  }
  dinerOverlay(ctx, state, width, t);
  ctx.restore();
  const hud = document.getElementById('archud');
  if (hud) hud.style.display = 'none';
};
