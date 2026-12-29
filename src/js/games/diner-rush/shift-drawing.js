/* Diner Rush: one picture of the shift */
D.draw = function (c, S, t) {
  const G = geo(S),
    L = this.lay(S),
    W = L.W;
  S._ts = dnTS(S, W);
  S._cs = dnCS(S, W);
  c.save();
  dinerFitScreen(c, G);
  if (G.k && G.k < 1) c.scale(G.k, G.k);
  if (G.rot) {
    c.translate(100, 0);
    c.rotate(Math.PI / 2);
  } else if (G.ox) {
    c.fillStyle = '#1B1420';
    c.fillRect(0, 0, G.W + 2 * G.ox, 100);
    c.translate(G.ox, 0);
  }
  if (G.k && G.k < 1) {
    const ex = 100 / G.k - 100;
    c.save();
    c.beginPath();
    c.rect(-5, 100, W + 10, ex + 1);
    c.clip();
    c.translate(0, ex);
    room(c, S, Object.assign({}, L, { pod: [-99, 0] }), t);
    c.restore();
    S.exH = ex;
  } else S.exH = 0;
  room(c, S, L, t);
  dinerFloor(c, S, L, t);
  dinerGlow(c, S, L, t);
  const items = [];
  items.push([0, () => dinerSigns(c, S, L, t)]);
  S.tab.forEach((T, i) => {
    const [x, y] = L.tab[i];
    items.push([
      y,
      () =>
        window.dinerWalkIn
          ? dinerWalkIn(c, S, T, i, x, y, t, T2 => dnTabDraw(c, S, T2, i, x, y, t))
          : dnTabDraw(c, S, T, i, x, y, t),
    ]);
  });
  S.L.slice(0, 6).forEach((cu, i) => {
    let [x, y] = L.line[i];
    {
      const bk = S._back;
      if (bk && bk.id === cu.id) {
        const e = Math.min(1, (performance.now() - bk.t) / 240),
          q = 1 - Math.pow(1 - e, 3);
        x = bk.x + (x - bk.x) * q;
        y = bk.y + (y - bk.y) * q;
        if (e >= 1) S._back = null;
      }
    }
    const ty = tyOf(cu),
      mad = cu.p < 2,
      jx = mad ? Math.sin(t / 45 + i) * 0.35 : 0;
    items.push([
      y,
      () => {
        c.fillStyle = 'rgba(60,10,15,.28)';
        c.beginPath();
        c.ellipse(x, y - 0.4, 10.5, 2.3, 0, 0, 7);
        c.fill();
        if (S.sel === i) {
          c.strokeStyle = '#FFD21F';
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(x, y - 0.4, 12, 3, 0, 0, 7);
          c.stroke();
        }
        const dg = S.drag && S.drag.moved && S.drag.i === i;
        if (dg) c.globalAlpha = 0.3;
        for (let k = cu.n - 1; k >= 0; k--)
          spr(
            c,
            'dn_t' + ty.stand + cu.cols[k],
            x + jx + (k - (cu.n - 1) / 2) * 4.4,
            y - (k % 2) * 1.1,
            6.6,
            0,
            k % 2 === 1,
          );
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.strokeStyle = 'rgba(42,32,53,.55)';
        c.lineWidth = 0.25;
        c.beginPath();
        c.roundRect(x - 7.6, y - 24.6, 15.2, 4.3, 2.15);
        c.fill();
        c.stroke();
        hearts(c, x, y - 22.45, cu.p, 0.88);
        c.globalAlpha = 1;
      },
    ]);
    if (S.drag && S.drag.moved && S.drag.i === i)
      items.push([
        999,
        () => {
          const dx = S.drag.px,
            dy = S.drag.py + 6;
          let over = false;
          L.tab.forEach(([tx, tyy], k) => {
            const ts = S._ts || 1;
            {
              const T0 = S.tab[k],
                kk = T0.ctr ? S._cs || 1 : ts;
              if (
                T0.st === 'free' &&
                cu.n > (T0.cap || 4) &&
                near({ x: dx, y: dy - 6 }, tx, tyy - 12 * kk, (T0.ctr ? 7 : 21) * kk, 19 * kk)
              ) {
                c.strokeStyle = '#FF5A5A';
                c.lineWidth = 1.2;
                c.setLineDash([2, 1.5]);
                c.beginPath();
                c.roundRect(tx - (T0.ctr ? 8 : 21) * kk, tyy - 30 * kk, (T0.ctr ? 16 : 42) * kk, 32 * kk, 5);
                c.stroke();
                c.setLineDash([]);
                const s0 = T0.ctr ? 'SINGLES ONLY' : (T0.cap || 4) + ' SEATS';
                c.font = dnF(3.2, 900);
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                const w0 = c.measureText(s0).width + 4,
                  y0 = T0.ctr ? tyy + 3 : tyy - 30 * kk - 6.5;
                c.fillStyle = '#E5322B';
                c.beginPath();
                c.roundRect(tx - w0 / 2, y0, w0, 5.2, 2.6);
                c.fill();
                c.fillStyle = '#fff';
                c.fillText(s0, tx, y0 + 2.7);
              }
            }
            if (
              S.tab[k].st === 'free' &&
              cu.n <= (S.tab[k].cap || 4) &&
              (S.tab[k].ctr
                ? near({ x: dx, y: dy - 6 }, tx, tyy - 12 * (S._cs || 1), 7 * (S._cs || 1), 19 * (S._cs || 1))
                : near({ x: dx, y: dy - 6 }, tx, tyy - 12 * ts, 21 * ts, 19 * ts))
            ) {
              over = true;
              c.strokeStyle = '#FFD21F';
              c.lineWidth = 1.4;
              c.beginPath();
              S.tab[k].ctr
                ? c.roundRect(tx - 8 * (S._cs || 1), tyy - 30 * (S._cs || 1), 16 * (S._cs || 1), 32 * (S._cs || 1), 5)
                : c.roundRect(tx - 21 * ts, tyy - 30 * ts, 42 * ts, 32 * ts, 5);
              c.stroke();
              const arr = rotCols(cu.cols, rotOf({ x: dx, y: dy - 6 }, tx, tyy, cu.n)),
                SP = [
                  [-15.6, -13],
                  [15.6, -13],
                  [-14.4, -21],
                  [14.4, -21],
                ];
              arr.forEach((cl, j) => {
                const px = tx + (S.tab[k].ctr ? -2.6 * (S._cs || 1) : SP[j][0] * ts),
                  py = tyy + SP[j][1] * (S.tab[k].ctr ? S._cs || 1 : ts),
                  hitc = S.tab[k].sc[j] === cl;
                c.fillStyle = CHEX[cl];
                c.strokeStyle = hitc ? '#fff' : OL;
                c.lineWidth = hitc ? 1.1 : 0.45;
                c.beginPath();
                c.arc(px, py, hitc ? 4 : 3.2, 0, 7);
                c.fill();
                c.stroke();
                if (hitc) {
                  c.strokeStyle = '#fff';
                  c.lineWidth = 0.9;
                  c.lineCap = 'round';
                  c.beginPath();
                  c.moveTo(px - 1.6, py);
                  c.lineTo(px - 0.4, py + 1.3);
                  c.lineTo(px + 1.8, py - 1.3);
                  c.stroke();
                }
              });
              if (((S.cfg && S.cfg.lv) || 0) < 5) {
                c.font = dnF(3.1, 900);
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillStyle = 'rgba(30,22,40,.92)';
                c.beginPath();
                const hy = tyy < 80 ? tyy + 7.5 : tyy - 35.3;
                c.roundRect(tx - 24, hy - 3.3, 48, 6.4, 3.2);
                c.fill();
                c.fillStyle = '#FFD21F';
                c.fillText('Slide around to turn them', tx, hy);
              }
            }
          });
          if (over) c.globalAlpha = 0.55;
          for (let k = cu.n - 1; k >= 0; k--)
            spr(
              c,
              'dn_t' + ty.stand + cu.cols[k],
              dx + (k - (cu.n - 1) / 2) * 4.4,
              dy - (k % 2) * 1.1,
              7.4,
              0,
              k % 2 === 1,
            );
          c.globalAlpha = 1;
        },
      ]);
  });
  S.fl.forEach((F, fk) =>
    items.push([
      F.y * S.H,
      () => {
        const fx = F.x,
          fy = F.y * S.H,
          bob = F.walk ? Math.abs(Math.sin(F.ph || t / 90)) * 1.1 : 0;
        c.fillStyle = 'rgba(90,50,10,.25)';
        c.beginPath();
        c.ellipse(fx, fy, 6, 1.6, 0, 0, 7);
        c.fill();
        {
          const k2 = DNP.flo2(F, t),
            wa = k2 ? 0 : F.walk ? (F.face || 1) * 0.07 + Math.sin(F.ph || t / 90) * 0.035 : 0,
            dp = F.busy > 0 ? Math.sin(Math.min(1, F.busy / 0.18) * Math.PI) * 0.06 : 0;
          c.save();
          c.translate(fx, fy - (k2 ? bob * 0.5 : bob));
          c.rotate(wa);
          c.scale(1 + dp, 1 - dp);
          spr(c, k2 || DNP.flo(F.who), 0, 0, 15, 0, F.face < 0);
          c.restore();
        }
        {
          // Diner Dash: Flo walks empty-handed
          const mv2 = !!DNP.flo2(F, t),
            tx = fx + (F.face < 0 ? -4.3 : 4.3) * (mv2 ? 1.15 : 1),
            ty = fy - bob - (mv2 ? 7.2 : 10),
            dr = F.face < 0 ? 1 : -1;
          let k = 0;
          const tg = [];
          F.hand.forEach(h => {
            const hx = tx - dr * k * 1.4,
              hy = ty - k * 3.6;
            spr(c, 'dn_' + FOOD[h.f], hx, hy, 5.2);
            tg.push([hx + dr * (k ? -3.4 : 3.4), hy - 3, h.i]);
            k++;
          });
          if (F.dish) spr(c, 'dn_dirty', tx - dr * k * 1.4, ty - k * 3.6 + 0.6, 5.6);
          tg.forEach(([x, y, i]) => {
            c.fillStyle = OL;
            c.beginPath();
            c.arc(x, y, 1.6, 0, 7);
            c.fill();
            c.font = dnF(2.3, 900);
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = '#fff';
            c.fillText(String(i + 1), x, y + 0.1);
          });
        }
        if (F.drink) spr(c, 'dn_cup', fx + (F.face < 0 ? 4.6 : -4.6), fy - 10.5 - bob, 5.4, 'c');
        if (F.order && F.order.length) spr(c, 'dn_clip', fx + 6, fy - 11, 5, 'c');
        dinerTag(c, S, F, fk, fx, fy);
      },
    ]),
  );
  items.sort((a, b) => a[0] - b[0]).forEach(it => it[1]());
  dinerColorStreakFlags(c, S, L);
  dinerTopLayer(c, S, L, t);
  dinerClaims(c, S, L);
  /* HUD: tip jar + score plaque, timer */
  dinerHud(c, S, L, W, t);
  dinerQueue(c, S, L);
  (S.dp || []).forEach(f => {
    const e = (performance.now() - f.t) / 1100;
    if (e > 1) return;
    c.globalAlpha = e < 0.7 ? 1 : Math.max(0, (1 - e) / 0.3);
    c.font = dnF(f.big ? 4.8 : 4.1, 900);
    const tw = c.measureText(f.s).width + 5.4,
      hh = f.big ? 7.4 : 6.6,
      fx = Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, f.x)),
      /* below the clock and score on the right; and a second-row table's points stay off the table above it */
      top = fx + tw / 2 > W * 0.76 ? 32 : 22,
      fy = Math.max(top, f.y - (1 - Math.pow(1 - e, 3)) * (f.y > 60 ? 3 : 10)),
      ps = e < 0.1 ? 0.55 + (e / 0.1) * 0.6 : e < 0.18 ? 1.15 - ((e - 0.1) / 0.08) * 0.15 : 1;
    c.save();
    c.translate(fx, fy);
    c.scale(ps, ps);
    c.translate(-fx, -fy);
    c.fillStyle = 'rgba(30,22,40,.9)';
    c.beginPath();
    c.roundRect(fx - tw / 2, fy - hh / 2, tw, hh, hh / 2);
    c.fill();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = f.col || '#FFD21F';
    c.fillText(f.s, fx, fy + 0.2);
    c.restore();
    c.globalAlpha = 1;
  });
  (S.hp || []).forEach(h => {
    const e = (performance.now() - h.t) / 800;
    if (e > 1) return;
    c.globalAlpha = 1 - e;
    heart(c, h.x, h.y - e * 9, true, 1.6 + e);
    c.globalAlpha = 1;
  });
  if (S.hp) S.hp = S.hp.filter(h => performance.now() - h.t < 800);
  if (S.dp) S.dp = S.dp.filter(f => performance.now() - f.t < 1100);
  if (S.t < 5 && S.phase === 'play' && S.cfg.goal == null) {
    c.fillStyle = 'rgba(30,20,30,.78)';
    c.beginPath();
    c.roundRect(W / 2 - 34, 31, 68, 7.4, 3.7);
    c.fill();
    c.font = dnF(4, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText(G.rot ? 'Turn your phone sideways' : 'Drag a group onto a table', W / 2, 34.9);
  }
  dinerOverlay(c, S, W, t);
  c.restore();
  const hud = document.getElementById('archud');
  if (hud) hud.style.display = 'none';
};
