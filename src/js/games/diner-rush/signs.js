/* Diner Rush: the signs, the clock and the cards on top of the room */
/* Diner Dash design and interface passes */
const HUD_THEME = {
  ink: '#2A2035',
  gold: '#FFD21F',
  chalk: '#2F3B36',
  chalkTx: '#EAF6EE',
  mint: '#8FE3F0',
  red: '#E5322B',
  green: '#3DB65A',
};
const formatClock = left => Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
const star5 = (ctx, x, y, r, fill, stroke, lw) => {
  ctx.beginPath();
  for (let j = 0; j < 10; j++) {
    const q = j % 2 ? r * 0.45 : r,
      a = -Math.PI / 2 + (j * Math.PI) / 5;
    ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw || 0.35;
    ctx.stroke();
  }
};
/* where a queued job points, so the player sees her plan on the room itself */
const queueSpot = (state, layout, q) =>
  q.k === 'tab'
    ? [
        layout.tab[q.i][0] - (state.tab[q.i].ctr ? 9 : seatsOf(state.tab[q.i]) < 3 ? 13 : 16.5) * (state._ts || 1),
        layout.tab[q.i][1] - 2,
      ]
    : q.k === 'clip'
      ? [layout.clip[0] - 7, layout.clip[1] - 3]
      : q.k === 'tub'
        ? [layout.tub[0] - 9, layout.tub[1] - 9]
        : q.k === 'pod'
          ? [layout.pod[0] + 5, layout.pod[1] - 13]
          : q.k === 'drink'
            ? [layout.x1 - 11, layout.K - 13]
            : q.k === 'pass'
              ? [layout.pass[q.j][0] - 4.6, layout.pass[q.j][1] - 5]
              : q.k === 'hc'
                ? [layout.W * 0.255 + 5, 57]
                : q.k === 'mop'
                  ? (() => {
                      const s = state.spill.find(s => s.id === q.i);
                      return s ? [s.x, s.y - 4] : null;
                    })()
                  : null;
window.dinerGuestQueue = (ctx, state, layout) => {
  const server = state.fl[state.meI];
  if (!server) return;
  server.q.forEach((q, k) => {
    const p = queueSpot(state, layout, q);
    if (!p) return;
    const r = k ? 2.1 : 2.5;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath();
    ctx.arc(p[0] + 0.3, p[1] + 0.5, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = k ? '#fff' : HUD_THEME.gold;
    ctx.strokeStyle = HUD_THEME.ink;
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.font = dnF(k ? 2.5 : 3, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = HUD_THEME.ink;
    ctx.fillText(String(k + 1), p[0], p[1] + 0.15);
  });
};
/* a soft pulsing ring on the thing your hands are full for */
window.dinerGlow = (ctx, state, layout, t) => {
  const server = state.fl[state.meI];
  if (!server || state.phase !== 'play') return;
  const a = 0.55 + 0.35 * Math.sin(t / 180),
    ring = (x, y, rx, ry) => {
      ctx.strokeStyle = 'rgba(255,210,31,' + a + ')';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, 7);
      ctx.stroke();
    };
  if (server.order.length && !server.q.some(q => q.k === 'clip')) ring(layout.clip[0], layout.clip[1] - 5.5, 8, 7.5);
  if (server.dish && !server.q.some(q => q.k === 'tub')) ring(layout.tub[0], layout.tub[1] - 8, 12, 10);
};
window.dinerWithCommas =
  window.dinerWithCommas ||
  (() => {
    const m = new Map();
    return n => {
      let v = m.get(n);
      if (v === undefined) {
        if (m.size > 400) m.clear();
        v = n.toLocaleString();
        m.set(n, v);
      }
      return v;
    };
  })();
/* a tip that was just picked up: its coins hop from the table into the tip jar, and the jar gives a little jump */
const tipsOnTheWay = new WeakMap(),
  TIP_FLIGHT = 560;
const tipsIntoJar = (ctx, state, layout, jarX, jarY) => {
  const now = performance.now(),
    total = state.tips.reduce((sum, tip) => sum + tip, 0),
    known = tipsOnTheWay.get(state),
    tables = state.tab.map(T => T.st);
  if (!known) {
    tipsOnTheWay.set(state, { total, tables, flying: [] });
    return 0;
  }
  if (total > known.total)
    tables.forEach((status, i) => {
      if (known.tables[i] !== 'check' || status === 'check') return;
      const [x, y] = layout.tab[i];
      for (let k = 0; k < 5; k++)
        known.flying.push({ x: x + (k - 2) * 2.2, y: y - 13 + (k % 2) * 1.4, at: now + k * 65, high: 9 + (k % 3) * 3 });
    });
  known.total = total;
  known.tables = tables;
  known.flying = known.flying.filter(coin => now < coin.at + TIP_FLIGHT + 180);
  let jump = 0;
  ctx.save();
  ctx.strokeStyle = OL;
  ctx.lineWidth = 0.35;
  known.flying.forEach(coin => {
    const part = (now - coin.at) / TIP_FLIGHT;
    if (part < 0) return;
    if (part > 1) {
      jump = Math.max(jump, Math.sin(Math.min(1, ((part - 1) * TIP_FLIGHT) / 180) * Math.PI));
      return;
    }
    const along = part * part * (3 - 2 * part),
      x = coin.x + (jarX - coin.x) * along,
      y = coin.y + (jarY - coin.y) * along - Math.sin(part * Math.PI) * coin.high,
      turn = 0.35 + 0.65 * Math.abs(Math.cos(part * 9 + coin.high));
    ctx.fillStyle = '#FFC928';
    ctx.beginPath();
    ctx.ellipse(x, y, 1.55 * turn, 1.55, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE58A';
    ctx.beginPath();
    ctx.ellipse(x - 0.2 * turn, y - 0.25, 0.8 * turn, 0.85, 0, 0, 7);
    ctx.fill();
  });
  ctx.restore();
  return jump;
};
window.dinerClockAndScore = (ctx, state, layout, width, t) => {
  const settings = state.cfg || {},
    lv = settings.goal != null,
    px = width - 45,
    score = state.score;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  /* tip jar + chalkboard */
  const jump = STILL_PEOPLE.matches ? 0 : tipsIntoJar(ctx, state, layout, px - 5.5, 7);
  spr(ctx, 'dn_jar', px - 5.5, 15, 9.5 + jump * 1.1);
  ctx.fillStyle = '#5A4634';
  ctx.strokeStyle = HUD_THEME.ink;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.roundRect(px, 1.5, 29, 15, 1.8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_THEME.chalk;
  ctx.beginPath();
  ctx.roundRect(px + 1.3, 2.8, 26.4, 12.4, 1.1);
  ctx.fill();
  if (lv) {
    const stars = starsOf(settings, score),
      nx = stars === 0 ? settings.goal : stars === 1 ? settings.g2 : stars === 2 ? settings.expert : null,
      bx = px + 3.2,
      bw = 22.6,
      by = 10,
      fr = Math.min(1, score / settings.expert);
    ctx.font = dnF(5.4, 900);
    ctx.fillStyle = '#FFE14A';
    ctx.fillText(dinerWithCommas(score), px + 14.5, 5.9);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.beginPath();
    ctx.roundRect(bx, by - 0.9, bw, 1.8, 0.9);
    ctx.fill();
    if (fr > 0) {
      ctx.fillStyle = stars >= 3 ? '#7CFF8A' : '#FFD21F';
      ctx.beginPath();
      ctx.roundRect(bx, by - 0.9, Math.max(1.8, bw * fr), 1.8, 0.9);
      ctx.fill();
    }
    [settings.goal, settings.g2, settings.expert].forEach((g, k) => {
      const x = bx + (bw * g) / settings.expert,
        on = score >= g,
        pop =
          on && state.flash && state.goalHit === k + 1 ? Math.max(0, 1 - (performance.now() - state.flash) / 500) : 0;
      star5(
        ctx,
        x,
        by,
        1.75 + pop * 1.6,
        on ? HUD_THEME.gold : '#6F8077',
        on ? HUD_THEME.ink : 'rgba(20,28,24,.55)',
        0.3,
      );
    });
    ctx.font = dnF(2.45, 900);
    ctx.fillStyle = HUD_THEME.mint;
    ctx.fillText(nx ? 'NEXT STAR ' + dinerWithCommas(nx) : 'ALL 3 STARS!', px + 14.5, 13.6);
  } else {
    ctx.font = dnF(2.5, 900);
    ctx.fillStyle = HUD_THEME.mint;
    ctx.fillText(dinerGoal(state), px + 14.5, 5.8);
    ctx.font = dnF(5, 900);
    ctx.fillStyle = '#FFE14A';
    ctx.fillText(dinerWithCommas(score), px + 14.5, 10.8);
  }
  /* strikes (walk-outs) under the board; in the match game these are the three lives */
  {
    const n = state.stars == null ? 3 : state.stars;
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.strokeStyle = HUD_THEME.ink;
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.roundRect(px - 0.6, 17, 29.4, 5.2, 2.6);
    ctx.fill();
    ctx.stroke();
    ctx.font = dnF(2.3, 900);
    ctx.textAlign = 'left';
    ctx.fillStyle = HUD_THEME.ink;
    ctx.fillText('WALK-OUTS', px + 1.2, 19.7);
    ctx.textAlign = 'center';
    for (let k = 0; k < 3; k++) {
      const x = px + 18.8 + k * 4.1,
        y = 19.6,
        lost = k < 3 - n;
      ctx.fillStyle = lost ? HUD_THEME.red : '#fff';
      ctx.strokeStyle = HUD_THEME.ink;
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.arc(x, y, 1.9, 0, 7);
      ctx.fill();
      ctx.stroke();
      if (lost) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 0.85, y - 0.85);
        ctx.lineTo(x + 0.85, y + 0.85);
        ctx.moveTo(x + 0.85, y - 0.85);
        ctx.lineTo(x - 0.85, y + 0.85);
        ctx.stroke();
      }
    }
  }
  /* level note */
  ctx.save();
  ctx.translate(8, 7.6);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#FFF2A8';
  ctx.strokeStyle = HUD_THEME.ink;
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.roundRect(-5.6, -5.6, 11.2, 11.4, 0.8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_THEME.red;
  ctx.beginPath();
  ctx.arc(0, -5.2, 0.9, 0, 7);
  ctx.fill();
  ctx.fillStyle = HUD_THEME.ink;
  ctx.font = dnF(2.35, 900);
  ctx.fillText('LEVEL', 0, -2.5);
  ctx.font = dnF(5, 900);
  ctx.fillText(String(state.lvl || 1), 0, 2.2);
  ctx.restore();
  /* round clock: fills orange as the shift runs out, time under it */
  {
    if (!state._ofT) {
      state._ofT = t - 700;
      state._of = state._of || 0;
    } else if (t - state._ofT > 1000) {
      state._ofT = t;
      try {
        const canvas = ctx.canvas,
          rect = canvas.getBoundingClientRect();
        state._of = geo(state).rot ? Math.max(0, (rect.bottom - innerHeight) / (canvas.clientWidth / 100)) : 0;
      } catch (_) {
        state._of = 0;
      }
    }
    const fr = Math.min(1, state.t / state.T),
      cx = width - 8.6 - (state._of || 0),
      cy = 8.4,
      r = 6.6,
      left = Math.max(0, Math.ceil(state.T - state.t)),
      hot = left <= 15 && left > 0,
      s = hot ? 1 + 0.06 * Math.sin(t / 90) : 1;
    /* the last ten seconds are heard as well as seen, the doors shut with a knock */
    if (state.lastTick > left && left < 10 && !state.over) {
      if (left) playEffect('tick', { vol: 0.4, pitch: left <= 3 ? 1.5 : 1.15, nohap: true });
      else playEffect('thunk', { vol: 0.4, pitch: 0.8 });
    }
    state.lastTick = Math.min(left, state.lastTick ?? left);
    /* the kitchen bell: one more dish stands on the counter, heard on both phones */
    const ready = state.pass.filter(Boolean).length;
    if (ready > state.readyBefore) playEffect('ding', { vol: 0.45, pitch: 1.6, nohap: true });
    state.readyBefore = ready;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath();
    ctx.arc(0.4, 0.8, r + 0.6, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#F7F3EA';
    ctx.strokeStyle = HUD_THEME.ink;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(0, 0, r + 0.6, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hot ? HUD_THEME.red : '#F3A93B';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r - 0.5, -Math.PI / 2, -Math.PI / 2 + fr * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = HUD_THEME.ink;
    ctx.lineWidth = 0.35;
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 0.2), Math.sin(a) * (r - 0.2));
      ctx.lineTo(Math.cos(a) * (r - 1.2), Math.sin(a) * (r - 1.2));
      ctx.stroke();
    }
    ctx.strokeStyle = HUD_THEME.ink;
    ctx.lineWidth = 0.7;
    ctx.lineCap = 'round';
    const ha = -Math.PI / 2 + fr * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ha) * (r - 1.6), Math.sin(ha) * (r - 1.6));
    ctx.stroke();
    ctx.fillStyle = HUD_THEME.ink;
    ctx.beginPath();
    ctx.arc(0, 0, 0.8, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = HUD_THEME.ink;
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.roundRect(cx - 6.4, cy + 8.2, 12.8, 5.4, 2.7);
    ctx.fill();
    ctx.stroke();
    ctx.font = dnF(3, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hot ? HUD_THEME.red : HUD_THEME.ink;
    ctx.fillText(
      left > 0
        ? formatClock(left)
        : ((ctx.font = dnF(2.5, 900)), guestsLeft(state) ? guestsLeft(state) + ' LEFT' : 'CLOSED'),
      cx,
      cy + 11,
    );
  }
  /* the stop button lives in the bottom-left corner in both phone positions */
  {
    const element = document.querySelector('.cpmenu');
    if (element && element.style.position !== 'fixed' && element.dataset.dn !== '1') {
      element.dataset.dn = '1';
      element.style.left = '6px';
      element.style.top = '6px';
      element.style.transform = 'rotate(90deg)';
    }
  }
};
/* signs on the things you tap, a ripple where you tapped */

D.tapWithRipple = function (state, p0) {
  attempt(() => {
    const point = toL(state, p0);
    (state.rip = state.rip || []).push({ x: point.x, y: point.y, t: performance.now() });
    if (state.rip.length > 6) state.rip.shift();
  });
  return D.tapFloor(state, p0);
};

const plateWidths = new Map();
const plaque = (ctx, s, x, y) => {
  ctx.font = dnF(2.75, 900);
  let w = plateWidths.get(s);
  if (w === undefined) {
    w = ctx.measureText(s).width + 3;
    plateWidths.set(s, w);
  }
  ctx.fillStyle = 'rgba(255,255,255,.96)';
  ctx.strokeStyle = HUD_THEME.ink;
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 2.45, w, 4.9, 1.3);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = HUD_THEME.ink;
  ctx.fillText(s, x, y + 0.1);
};
/* with a keyboard the sign names its key */
const withKey = (words, key) => (HAS_KEYS ? `${words} (${key})` : words);
window.dinerWallSigns = (ctx, state, L, t) => {
  const orderRailY = L.K;
  plaque(ctx, withKey('ORDERS', 'Q'), L.clip[0], orderRailY - 4.1);
  plaque(ctx, withKey('PICK UP', 'W'), (L.pass[0][0] + L.pass[2][0]) / 2, orderRailY - 4.1);
  plaque(ctx, withKey('COFFEE', 'E'), L.x1 - 6, orderRailY - 4.1);
  plaque(ctx, withKey('DISHES', 'R'), L.tub[0], L.tub[1] - 8.7);
  /* on a narrow screen it moves aside for the hearts of the guests in line */
  if (state.cfg && state.cfg.baby)
    plaque(ctx, withKey('HIGH CHAIRS', 'H'), Math.max(L.W * 0.255, L.W * 0.135 + 25.4), 68.6);
  (state.rip || []).forEach(r => {
    const e = (performance.now() - r.t) / 380;
    if (e > 1) return;
    ctx.strokeStyle = 'rgba(255,190,40,' + 0.95 * (1 - e) + ')';
    ctx.lineWidth = 1.2 * (1 - e) + 0.3;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2 + e * 6, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(42,32,53,' + 0.35 * (1 - e) + ')';
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.6 + e * 6, 0, 7);
    ctx.stroke();
  });
};
/* the level card and the end card are real panels now */
const panel = (ctx, x, y, w, h, r, fill) => {
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath();
  ctx.roundRect(x + 0.9, y + 1.6, w, h, r);
  ctx.fill();
  ctx.fillStyle = fill || '#FFF9EC';
  ctx.strokeStyle = HUD_THEME.ink;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
};
/* the main button follows the Colours setting */
const mainColor = hex => (window.LaviColors ? LaviColors.color(hex) : hex);
const dinerCardHeight = settings => (NEWS[settings.lv] ? 75 : 62) + (settings.kind ? 4 : 0);
const drawDinerCard = (ctx, state, W, t, hint, waiting) => {
  const settings = state.cfg || {},
    R = REST[settings.r || 0],
    nw = NEWS[settings.lv],
    cardWidth = Math.min(W - 20, 132),
    ch = dinerCardHeight(settings),
    cx = W / 2,
    x0 = cx - cardWidth / 2,
    y0 = (100 - ch) / 2,
    band = (R.pat === 'diamond' ? R.cf : R.stripe) || '#D7262E';
  ctx.fillStyle = 'rgba(20,14,26,.6)';
  ctx.fillRect(-60, 0, W + 120, 100);
  panel(ctx, x0, y0, cardWidth, ch, 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, y0, cardWidth, ch, 5);
  ctx.clip();
  ctx.fillStyle = band;
  ctx.fillRect(x0, y0, cardWidth, 12.5);
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  for (let x = x0; x < x0 + cardWidth; x += 6) ctx.fillRect(x, y0, 3, 12.5);
  ctx.restore();
  ctx.strokeStyle = HUD_THEME.ink;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + 12.5);
  ctx.lineTo(x0 + cardWidth, y0 + 12.5);
  ctx.stroke();
  ctx.font = dnF(3.6, 900);
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  const signName = R.name.toUpperCase() + (settings.co ? '  ·  TOGETHER' : '');
  ctx.strokeText(signName, cx, y0 + 6.5);
  ctx.fillText(signName, cx, y0 + 6.5);
  ctx.font = dnF(9.5, 900);
  ctx.fillStyle = HUD_THEME.ink;
  ctx.fillText('LEVEL ' + ((settings.k || 0) + 1), cx, y0 + 22.5);
  if (settings.kind) {
    const s =
      settings.kind === 'fin'
        ? 'FINALE  ·  THE BIGGEST SHIFT'
        : settings.kind === 'rush'
          ? 'RUSH HOUR  ·  SHORT AND BUSY'
          : 'GRAND NIGHT  ·  A LONG, BIG SHIFT';
    ctx.font = dnF(2.5, 900);
    const textWidth = ctx.measureText(s).width + 5;
    ctx.fillStyle = settings.kind === 'rush' ? '#E5322B' : '#7A3FC4';
    ctx.beginPath();
    ctx.roundRect(cx - textWidth / 2, y0 + 28.2, textWidth, 4.6, 2.3);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(s, cx, y0 + 30.6);
  }
  const gy = y0 + (settings.kind ? 35 : 31.5);
  [settings.goal, settings.g2, settings.expert].forEach((game, k) => {
    const x = cx + (k - 1) * 36;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#D9CDB0';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.roundRect(x - 16, gy, 32, 13, 3);
    ctx.fill();
    ctx.stroke();
    for (let j = 0; j < 3; j++)
      star5(
        ctx,
        x + (j - 1) * 5,
        gy + 4.2,
        2.1,
        j <= k ? HUD_THEME.gold : '#E6E0D0',
        j <= k ? HUD_THEME.ink : null,
        0.3,
      );
    ctx.font = dnF(4.2, 900);
    ctx.fillStyle = HUD_THEME.ink;
    ctx.fillText(game.toLocaleString(), x, gy + 9.6);
  });
  if (nw) {
    const ny = gy + 16;
    ctx.fillStyle = '#FFF1B8';
    ctx.strokeStyle = '#E7B84B';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.roundRect(x0 + 6, ny, cardWidth - 12, 12.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = HUD_THEME.red;
    ctx.beginPath();
    ctx.roundRect(x0 + 9, ny - 1.8, 11, 4, 2);
    ctx.fill();
    ctx.font = dnF(2.3, 900);
    ctx.fillStyle = '#fff';
    ctx.fillText('NEW', x0 + 14.5, ny + 0.3);
    ctx.font = dnF(3.4, 900);
    ctx.fillStyle = HUD_THEME.ink;
    let lines = evenLines(ctx, nw, cardWidth - 16);
    if (lines.length > 2) {
      ctx.font = dnF(2.9, 900);
      lines = evenLines(ctx, nw, cardWidth - 18);
    }
    lines
      .slice(0, 2)
      .forEach((line, i) => ctx.fillText(line, cx, ny + 6.6 + (i - (Math.min(2, lines.length) - 1) / 2) * 3.9));
  }
  const bw = Math.min(cardWidth - 14, ctx.measureText('').width + (hint.length > 16 ? 104 : 64)),
    by = y0 + ch - 11.5,
    p = 1 + 0.025 * Math.sin(t / 240);
  if (waiting) {
    /* news, not a button: flat, and with dots that keep walking while the other phone is awaited */
    const dots = hint.startsWith('WAITING') ? 1 + (Math.floor(t / 450) % 3) : 0;
    ctx.font = dnF(3.3, 900);
    const wide = ctx.measureText(hint).width;
    ctx.fillStyle = '#EFE6D2';
    ctx.beginPath();
    ctx.roundRect(cx - wide / 2 - 8, by - 0.2, wide + 16, 8.4, 4.2);
    ctx.fill();
    ctx.fillStyle = HUD_THEME.ink;
    ctx.fillText(hint, cx - (dots ? 2 : 0), by + 4.1);
    for (let k = 0; k < dots; k++) {
      ctx.beginPath();
      ctx.arc(cx + wide / 2 + k * 1.9, by + 5, 0.55, 0, 7);
      ctx.fill();
    }
    return;
  }
  ctx.save();
  ctx.translate(cx, by + 4);
  ctx.scale(p, p);
  ctx.fillStyle = mainColor('#A82862');
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -3.3, bw, 8.4, 4.2);
  ctx.fill();
  ctx.fillStyle = mainColor('#D93A80');
  ctx.strokeStyle = HUD_THEME.ink;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -4.2, bw, 8.4, 4.2);
  ctx.fill();
  ctx.stroke();
  ctx.font = dnF(3.4, 900);
  ctx.fillStyle = '#fff';
  ctx.fillText(hint, 0, 0.1);
  ctx.restore();
};
const dinerEnd = (ctx, state, W, t) => {
  const settings = state.cfg,
    stars = starsOf(settings, state.score),
    cw = 110,
    ch = 46,
    x0 = W / 2 - cw / 2,
    y0 = 27;
  ctx.fillStyle = 'rgba(20,14,26,.6)';
  ctx.fillRect(-60, 0, W + 120, 100);
  panel(ctx, x0, y0, cw, ch, 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = dnF(6.4, 900);
  ctx.fillStyle = stars ? '#1F8A3B' : HUD_THEME.red;
  ctx.fillText(
    stars === 3
      ? state.left
        ? 'THREE STARS!'
        : 'PERFECT SHIFT!'
      : stars
        ? 'LEVEL COMPLETE!'
        : state.score >= ((state.cfg && state.cfg.goal) || 0) * 0.75
          ? 'SO CLOSE!'
          : 'SHIFT OVER',
    W / 2,
    y0 + 11,
  );
  for (let k = 0; k < 3; k++)
    star5(ctx, W / 2 + (k - 1) * 15, y0 + 25, 6, k < stars ? HUD_THEME.gold : '#E6E0D0', HUD_THEME.ink, 0.5);
  ctx.font = dnF(4, 900);
  ctx.fillStyle = HUD_THEME.ink;
  ctx.fillText(state.score.toLocaleString(), W / 2, y0 + 38.5);
};
/* menus */
const UPGRADE_ICONS = {
  shoes:
    '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><path d="M3 15c3 0 5-2 6-5l3 1c1 2 3 3 6 3 2 0 3 1 3 3v1H3z" fill="#4C8DF0" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 18h18" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  oven: '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><path d="M12 3c3 4 6 6 6 11a6 6 0 01-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-2 0-5 0-7z" fill="#FF8A1F" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  tray: '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><ellipse cx="12" cy="16" rx="9" ry="3" fill="#C9D2D9" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 15a7 7 0 0114 0z" fill="#E8EDF1" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="7.5" r="1.3" fill="#2A2035"/></svg>',
  snack:
    '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><path d="M3 11h18l-2 8H5z" fill="#F5B800" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="9" r="2.4" fill="#C8752B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="13" cy="8" r="2.4" fill="#C8752B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="17" cy="9.5" r="2" fill="#C8752B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  bench:
    '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" aria-hidden="true"><rect x="3" y="8" width="18" height="6" rx="2" fill="#E0457B" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><rect x="3" y="13" width="18" height="4" rx="1.5" fill="#FF6FB0" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 17v3M19 17v3" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/></svg>',
};
const tile = (act, ico, ttl, sub, extra) =>
  `<button data-act="${act}" style="display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:2px solid #2A2035;border-radius:18px;background:#fff;padding:12px 14px;margin:0 0 8px;font:inherit;color:#2A2035;box-shadow:0 3px 0 #2A2035;cursor:pointer"><span style="font-size:1.7rem;line-height:1">${ico}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:1.05rem">${ttl}</b><small style="display:block;color:#6C6A78;font-weight:700">${sub}</small></span>${extra || ''}<span style="font-weight:900;font-size:1.2rem">›</span></button>`;
const levelFlag = n => {
  if (typeof ava !== 'function') return n > 1 ? '👯' : '🍽️';
  const o = me === 'p2' ? 'p1' : 'p2';
  return `<span class="wk5f"><i>${ava(me)}</i>${n > 1 ? `<i>${ava(o)}</i>` : ''}</span>`;
};
const smallHeading = text =>
  `<div style="font-weight:900;font-size:.72rem;letter-spacing:.08em;color:#7A7688;text-transform:uppercase;margin:8px 0 6px">${text}</div>`;
/* the restaurant you have reached, as it looks in the game: the picture on the first page of an upright phone */
const welcomeScene = restaurant =>
  `<canvas class="diner-scene" aria-hidden="true" data-restaurant="${REST.indexOf(restaurant)}"></canvas>`;
const WELCOME_GUESTS = [
  { ty: 0, n: 2, cols: ['p', 'p'], p: 5, id: 1 },
  { ty: 1, n: 2, cols: ['b', 'b'], p: 5, id: 2 },
  { ty: 2, n: 1, cols: ['y'], p: 5, id: 3 },
];
let welcomeTimer = 0;
const paintWelcome = () => {
  clearInterval(welcomeTimer);
  const since = performance.now();
  welcomeTimer = setInterval(() => {
    const canvas = document.querySelector('canvas.diner-scene'),
      t = performance.now();
    if (!canvas) return t - since > 2000 && clearInterval(welcomeTimer);
    if (!canvas.clientWidth || document.hidden) return;
    const detail = Math.min(3, devicePixelRatio || 1),
      wide = Math.round(canvas.clientWidth * detail),
      high = Math.round(canvas.clientHeight * detail),
      unit = high / 62,
      W = wide / unit,
      [couple, friends, alone] = WELCOME_GUESTS,
      state = {
        cfg: { r: +canvas.dataset.restaurant },
        phase: 'page',
        t: 1,
        T: 9,
        tab: [],
        L: [],
        fl: [],
        run: [],
        spill: [],
      },
      layout = {
        W,
        K: 30,
        x0: W * 0.36,
        x1: W * 0.95,
        clip: [W * 0.36 + 9, 21],
        pass: [0.5, 0.68, 0.8].map(at => [W * at, 21]),
      },
      ctx = canvas.getContext('2d');
    Object.assign(state, {
      kit: [{ i: 1, t: 2, whole: 4 }],
      pass: [{ i: 0, f: 0 }, null, { i: 2, f: 1 }],
      sel: -1,
      sty: '',
    });
    if (canvas.width !== wide || canvas.height !== high) Object.assign(canvas, { width: wide, height: high });
    ctx.setTransform(unit, 0, 0, unit, 0, 0);
    drawRoom(ctx, state, layout);
    drawDoor(ctx, state, layout, 0);
    drawKitchen(ctx, state, layout, t);
    drawCounter(ctx, state, layout, t);
    const table = { cap: 2, st: 'eat', t: 9, sc: ['p', 'p'], c: couple };
    state.tab = [table];
    drawTable(ctx, state, table, 0, W * 0.68, 59, t);
    [
      [alone, 0, W * 0.135 - 3, 43],
      [friends, 1, W * 0.135 + 8, 57],
      [friends, 0, W * 0.135 + 1, 58],
    ].forEach(([guest, k, x, y]) => {
      footShadow(ctx, x, y);
      drawGuest(ctx, guest, k, 'stand', x, y, { breathing: 7, flip: k === 1 });
    });
  }, 90);
};
const homeCard = scored => {
  if (!scored) paintWelcome();
  const progress = dinerProgress(),
    tot = m => Object.values((progress[m] || {}).s || {}).reduce((a, b) => a + b, 0),
    pill = n =>
      `<span style="background:#FFF5CC;border-radius:99px;padding:3px 9px;font-weight:900;font-size:.8rem;white-space:nowrap">★ ${n}</span>`;
  const reached = REST[Math.floor(Math.min(DINER_LEVELS - 1, (progress.solo || {}).u || 0) / 10)];
  return `${scored ? '' : welcomeScene(reached)}<div class="diner-ways" style="width:100%;margin:6px 0 4px">${scored ? smallHeading('More ways to play') : ''}${tile('diner-solo', levelFlag(1), 'On my own', '60 levels in 5 restaurants', pill(tot('solo') + ' / 180'))}${tile('diner-co', levelFlag(2), 'Together', 'One diner, two servers, live', pill(tot('co') + ' / 180'))}</div>${scored ? '' : `${smallHeading('Or a quick match')}<p style="margin:0 0 8px">You each play the same 2 minute shift. Higher score wins.</p>`}`;
};
const levelPicker = mode => {
  const progress = dinerProgress(),
    M = progress[mode] || { u: 0, b: {} },
    savedStars = M.s || {},
    levelIndex = Math.min(DINER_LEVELS - 1, M.u || 0),
    up = progress.up || {},
    coins = progress.coins || 0,
    tot = Object.values(savedStars).reduce((a, b) => a + b, 0),
    cr = Math.floor(levelIndex / 10),
    openRestaurant = dinerUi.open == null ? cr : dinerUi.open;
  let h = `<p style="margin:0 auto 10px;width:100%;max-width:none;text-align:center">${[
    mode === 'co' && `${stars3(3)} <b>${tot}</b> of ${DINER_LEVELS * 3}`,
    (progress.streak || 0) > 1 && `🔥 ${progress.streak} perfect in a row`,
  ]
    .filter(Boolean)
    .join(' &nbsp;·&nbsp; ')}</p>
  <button class="btn arcplay" style="width:100%" data-act="diner-go" data-l="${levelIndex}"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>${levelIndex ? 'Continue' : 'Start'} &nbsp;·&nbsp; ${esc(REST[cr].name)} ${(levelIndex % 10) + 1}</button>${mode === 'co' ? '<p style="margin:8px 0 0"><small>The level starts when you are both in.</small></p>' : ''}`;
  REST.forEach((R, r) => {
    const unl = levelIndex >= r * 10,
      rs = dinerRestaurantStars(savedStars, r),
      isOpen = unl && r === openRestaurant,
      col = R.pat === 'diamond' ? R.cf : R.stripe || '#D7262E';
    h += `<div style="width:100%;border:2px solid ${unl ? '#2A2035' : '#D8D5DF'};border-radius:16px;margin-top:10px;overflow:hidden;background:#fff"><button ${unl ? '' : 'disabled'} data-act="diner-rest" data-r="${r}" style="display:flex;align-items:center;gap:10px;width:100%;border:0;background:${unl ? col : '#F1EFF5'};color:${unl ? '#fff' : '#9A96A8'};padding:10px 12px;font:inherit;font-weight:900;text-align:left;cursor:${unl ? 'pointer' : 'default'}"><span style="flex:1">${r + 1}. ${esc(R.name)}</span><span style="background:rgba(255,255,255,${unl ? 0.92 : 0.6});color:#2A2035;border-radius:99px;padding:2px 9px;font-size:.8rem">${unl ? (rs === 36 ? '🏆 ' : '★ ') + rs + ' / 36' : '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor"/><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg> Finish ' + esc(REST[r - 1].name)}</span>${unl ? `<span>${isOpen ? '▾' : '▸'}</span>` : ''}</button>`;
    if (isOpen) {
      h += `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:7px;padding:10px">`;
      for (let k = 0; k < 12; k++) {
        const n = dinerLevelNumber(r, k),
          open = dinerIsOpen(savedStars, levelIndex, n),
          st = savedStars[n] || 0,
          cur = n === levelIndex && !st,
          sp =
            k === 11
              ? '<span aria-hidden="true">👑</span>'
              : k === 4 || k === 10
                ? '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="#F5A300" stroke="#2A2035" stroke-width="1" stroke-linejoin="round"/></svg>'
                : k === 9
                  ? '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M11 2a6 6 0 104 9A5 5 0 0111 2z" fill="#7A3FC4" stroke="#2A2035" stroke-width="1"/></svg>'
                  : '';
        h += `<button ${open ? '' : 'disabled'} data-act="diner-go" data-l="${n}" aria-label="Level ${k + 1}${st ? ', ' + st + ' stars' : open ? '' : ', locked'}" style="position:relative;aspect-ratio:1;border-radius:14px;border:2px solid ${open ? '#2A2035' : '#E4E1EA'};background:${cur ? '#FFD400' : st === 3 ? '#FFF1B8' : open ? '#fff' : '#F6F5F9'};color:${open ? '#2A2035' : '#B5B1C2'};font-weight:900;font-size:1.1rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:${open ? 'pointer' : 'default'};padding:0;${cur ? 'box-shadow:0 3px 0 #2A2035;' : ''}"><span>${open ? k + 1 : '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor"/><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>'}</span>${open ? `<small style="font-size:.62rem;line-height:1">${stars3(st)}</small>` : ''}${sp ? `<span style="position:absolute;top:-7px;right:-5px;font-size:.8rem">${sp}</span>` : ''}</button>`;
      }
      h += `</div><p style="margin:-2px 10px 10px;text-align:left"><small style="color:#7A7688"><svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="#F5A300" stroke="#2A2035" stroke-width="1" stroke-linejoin="round"/></svg> rush hour &nbsp; <svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M11 2a6 6 0 104 9A5 5 0 0111 2z" fill="#7A3FC4" stroke="#2A2035" stroke-width="1"/></svg> grand night &nbsp; 👑 finale</small></p>`;
    }
    h += '</div>';
  });
  h += `<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 8px;font-weight:900;width:100%"><span>Upgrades</span><span style="background:#FFF5CC;border-radius:99px;padding:3px 10px"><svg viewBox="0 0 24 24" width="1em" height="1em" style="vertical-align:-.15em" aria-hidden="true"><path d="M7 5h10v3l2 3v8a2 2 0 01-2 2H7a2 2 0 01-2-2v-8l2-3z" fill="#BFE6F5" stroke="#2A2035" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="15" r="2" fill="#F5B800"/><circle cx="14" cy="13" r="2" fill="#F5B800"/></svg> ${coins.toLocaleString()} tips</span></div><div style="width:100%;border:2px solid #2A2035;border-radius:16px;overflow:hidden">`;
  UPS.forEach(([k, nm, ds, mx], i) => {
    const lv = up[k] || 0,
      cost = upCost(lv, k),
      full = lv >= mx,
      can = !full && coins >= cost;
    h += `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;${i ? 'border-top:1px solid #E4E1EA;' : ''}text-align:left;background:#fff"><span style="font-size:1.3rem">${UPGRADE_ICONS[k] || '⭐'}</span><span style="flex:1;min-width:0"><b>${nm}</b> <span style="letter-spacing:1px;color:#2A2035">${'●'.repeat(lv)}<span style="color:#D8D5DF">${'●'.repeat(mx - lv)}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${ds}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${can ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${nm} for ${cost} tips" style="border:2px solid ${can ? '#2A2035' : '#D8D5DF'};border-radius:99px;background:${can ? '#FFD400' : '#F6F5F9'};color:${can ? '#2A2035' : '#9A96A8'};font:inherit;font-weight:900;padding:6px 12px;min-width:74px;cursor:${can ? 'pointer' : 'default'}">${cost.toLocaleString()}</button>`}</div>`;
  });
  return h + `</div><button class="link" data-act="diner-back" style="margin-top:16px">Back</button>`;
};
window.dinerMenu = { homeCard, picker: levelPicker };

/* both servers on the page after a shift together: they jump for the stars, or hang their shoulders */
let joyTimer = 0;
const joyPictures = () => {
  const asked = performance.now();
  let from = 0;
  clearInterval(joyTimer);
  joyTimer = setInterval(() => {
    const images = document.querySelectorAll('img[data-diner-joy]'),
      now = performance.now(),
      /* the jumping begins when the first picture is there */
      elapsed = from ? now - from : 0;
    if (!images.length && now - asked > 2000) return clearInterval(joyTimer);
    images.forEach(image => {
      const glad = image.dataset.glad === '1',
        name = DNP.joy(image.dataset.dinerJoy, glad, glad && elapsed < 6500 ? elapsed : 0);
      if (name && image.dataset.shown !== name) {
        from ||= now;
        image.dataset.shown = name;
        image.src = GameArt[name];
      }
    });
  }, 75);
};
/* result screen in the same style, with a bar to the next star */
const resultCard = () => {
  const result = dinerUi.res,
    nx = dinerNextLevel(result.lv),
    open = nx != null && dinerOpen(result.mode, nx),
    need = result.st === 0 ? result.goal : result.st === 1 ? result.g2 : result.st === 2 ? result.expert : null,
    earned = Math.max(0, result.st - (result.ws || 0)),
    fr = Math.min(1, result.score / result.expert),
    col = REST[dinerRoomOf(result.lv)],
    band = col.pat === 'diamond' ? col.cf : col.stripe || '#D7262E';
  const mark = (g, k) =>
    `<span style="position:absolute;left:${((g / result.expert) * 100).toFixed(1)}%;top:50%;transform:translate(-50%,-50%);font-size:1.7rem;line-height:1;color:${result.score >= g ? '#F5B800' : '#BDB8CC'};-webkit-text-stroke:1.5px #fff;paint-order:stroke fill">★</span>`;
  const pair = result.mode === 'co' && [me, other(me)],
    server = k =>
      pair
        ? `<img alt="" data-diner-joy="${esc(pair[k])}" data-glad="${result.st ? 1 : 0}"${k ? ' class="dnend-flip"' : ''}>`
        : '';
  if (pair) joyPictures();
  let h = `<div class="dnend"><div class="dnend-band" style="margin:-6px -6px 10px;background:${band};color:#fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;width:calc(100% + 12px)">${esc(col.name)} · Level ${dinerNumberInRoom(result.lv) + 1}</div>
  <div class="dnend-top">${server(0)}<div><h3 style="margin:4px 0 0">${result.st === 3 ? (result.left ? 'Three stars!' : 'Perfect shift!') : result.st ? 'Level complete!' : 'So close!'}</h3><div style="margin:0 0 2px">${stars3(result.st, '3.2rem')}</div>
  <div style="font-weight:900;font-size:2.6rem;line-height:1.05">${result.score.toLocaleString()}</div>${result.score > result.best && result.best ? '<div style="display:inline-block;background:#E6F8EA;color:#1F8A3B;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem;margin-top:4px">New best</div>' : ''}</div>${server(1)}</div>
  <div class="dnend-facts">
  <div style="position:relative;height:12px;border-radius:99px;background:#EFEDF4;margin:18px 6px 8px;width:calc(100% - 12px)"><div style="height:100%;width:${(fr * 100).toFixed(1)}%;border-radius:99px;background:${result.st === 3 ? '#3DB65A' : '#FFD400'}"></div>${[result.goal, result.g2, result.expert].map(mark).join('')}</div>
  <p style="margin:0 0 12px">${need ? `<b>${(need - result.score).toLocaleString()}</b> more for ${result.st ? 'the next star' : 'the first star'}` : 'All three stars. Nothing left to prove here.'}</p>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:0 0 10px;width:100%">
    <div style="background:#F1EFF5;border-radius:12px;padding:8px 4px"><small>Served</small><br><b>${result.served}</b></div>
    <div style="background:${result.left ? '#FDECEC' : '#E6F8EA'};border-radius:12px;padding:8px 4px"><small>Walked out</small><br><b>${result.left}</b></div>
    <div style="background:#FFF5CC;border-radius:12px;padding:8px 4px"><small>New stars</small><br><b>${earned ? '+' + earned : 0}</b></div></div>
  ${result.perfect ? `<p style="margin:0 0 8px;font-weight:800;color:#1F8A3B">🔥 Nobody walked out${result.streak > 1 ? ' ' + result.streak + ' shifts in a row' : ''}!</p>` : ''}${result.bonus ? `<p style="margin:0 0 8px;font-weight:800;color:#B8860B">🏆 ${esc(col.name)} finished!</p>` : ''}
  ${result.mode === 'co' ? `<p style="margin:0 0 8px"><small>${result.names.map((w, k) => esc(w === me ? 'You' : nameOf(w)) + ' ' + (result.tips[k] || 0).toLocaleString()).join(' · ')} in tips</small></p>` : ''}</div><div class="dnend-go">`;
  if (open)
    h += `<button class="btn arcplay" style="width:100%" data-act="diner-go" data-l="${nx}"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Next level</button>`;
  else if (result.st && nx == null) h += `<p style="font-weight:900">🏆 That was the last level. You run the town.</p>`;
  return (
    h +
    `<div style="display:flex;gap:8px;margin-top:10px;width:100%"><button class="btn ghost" style="flex:1" data-act="diner-go" data-l="${result.lv}">${result.st === 3 ? 'Play again' : result.st ? 'More stars' : 'Try again'}</button><button class="btn ghost" style="flex:1" data-act="diner-levels">Levels</button></div></div></div>`
  );
};
window.dinerMenu.result = resultCard;
