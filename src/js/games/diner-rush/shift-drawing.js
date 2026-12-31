/* Diner Rush: one picture of the shift */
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
    ctx.translate(0, ex);
    room(ctx, state, Object.assign({}, layout, { pod: [-99, 0] }), t);
    ctx.restore();
    state.exH = ex;
  } else state.exH = 0;
  room(ctx, state, layout, t);
  const walks = guestWalks(state, layout);
  drawOpenDoor(ctx, state, layout, walks);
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
    const ty = tyOf(customer),
      mad = customer.p < 2,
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
        for (let k = customer.n - 1; k >= 0; k--)
          spr(
            ctx,
            'dn_t' + ty.stand + customer.cols[k],
            x + jx + (k - (customer.n - 1) / 2) * gap,
            y - (k % 2) * 1.1 - step(k),
            6.6,
            0,
            k % 2 === 1,
          );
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
              'dn_t' + ty.stand + customer.cols[k],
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
        const fx = server.x,
          fy = server.y * state.H,
          bob = server.walk ? Math.abs(Math.sin(server.ph || t / 90)) * 1.1 : 0;
        ctx.fillStyle = 'rgba(90,50,10,.25)';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 6, 1.6, 0, 0, 7);
        ctx.fill();
        {
          const k2 = DNP.flo2(server, t),
            wa = k2 ? 0 : server.walk ? (server.face || 1) * 0.07 + Math.sin(server.ph || t / 90) * 0.035 : 0,
            dp = server.busy > 0 ? Math.sin(Math.min(1, server.busy / 0.18) * Math.PI) * 0.06 : 0;
          ctx.save();
          ctx.translate(fx, fy - (k2 ? bob * 0.5 : bob));
          ctx.rotate(wa);
          ctx.scale(1 + dp, 1 - dp);
          spr(ctx, k2 || DNP.flo(server.who), 0, 0, 15, 0, server.face < 0);
          ctx.restore();
        }
        {
          // Diner Dash: Flo walks empty-handed
          const mv2 = !!DNP.flo2(server, t),
            tx = fx + (server.face < 0 ? -4.3 : 4.3) * (mv2 ? 1.15 : 1),
            ty = fy - bob - (mv2 ? 7.2 : 10),
            dr = server.face < 0 ? 1 : -1;
          let k = 0;
          const tg = [];
          server.hand.forEach(h => {
            const hx = tx - dr * k * 1.4,
              hy = ty - k * 3.6;
            spr(ctx, 'dn_' + FOOD[h.f], hx, hy, 5.2);
            tg.push([hx + dr * (k ? -3.4 : 3.4), hy - 3, h.i]);
            k++;
          });
          if (server.dish) spr(ctx, 'dn_dirty', tx - dr * k * 1.4, ty - k * 3.6 + 0.6, 5.6);
          tg.forEach(([x, y, i]) => {
            ctx.fillStyle = OL;
            ctx.beginPath();
            ctx.arc(x, y, 1.6, 0, 7);
            ctx.fill();
            ctx.font = dnF(2.3, 900);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fff';
            ctx.fillText(String(i + 1), x, y + 0.1);
          });
        }
        if (server.drink) spr(ctx, 'dn_cup', fx + (server.face < 0 ? 4.6 : -4.6), fy - 10.5 - bob, 5.4, 'c');
        if (server.order && server.order.length) spr(ctx, 'dn_clip', fx + 6, fy - 11, 5, 'c');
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
  const shown = [];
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
      fy = below.length ? Math.min(...below.map(o => o.y)) - 7.6 : rises,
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
  (state.hp || []).forEach(h => {
    const e = (performance.now() - h.t) / 800;
    if (e > 1) return;
    ctx.globalAlpha = 1 - e;
    heart(ctx, h.x, h.y - e * 9, true, 1.6 + e);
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
