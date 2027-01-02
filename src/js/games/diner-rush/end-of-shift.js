/* Diner Rush: the chalkboard, the pop-ups and the end of the shift */
/* Diner Dash: chalkboard level card, thieves use the aisles, calmer pop-ups, stop button by the level tag */

window.dinerCard = (ctx, state, width, t, hint, waiting) => {
  const gameArt = window.GameArt || {};
  if (!gameArt.dn_board) return window.dinerPlainCard(ctx, state, width, t, hint, waiting);
  const settings = state.cfg || {},
    R = REST[settings.r || 0],
    nw = NEWS[settings.lv],
    cx = width / 2 + 7,
    bw = 80,
    bh = (bw * 507) / 432,
    top = 99 - bh;
  ctx.fillStyle = 'rgba(20,14,26,.62)';
  ctx.fillRect(-60, 0, width + 120, 100);
  spr(ctx, 'dn_board', cx, 99, bw);
  ctx.save();
  ctx.translate(cx - 2.2, top + bh * 0.455);
  ctx.transform(1, 0.05, -0.1, 1, 0, 0);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = dnF(2.5, 900);
  ctx.fillStyle = '#F6D98A';
  ctx.fillText(R.name.toUpperCase() + (settings.co ? ' · TOGETHER' : ''), 0, -25.5);
  ctx.font = dnF(7.4, 900);
  ctx.fillStyle = '#fff';
  ctx.fillText('LEVEL ' + ((settings.k || 0) + 1), 0, -18);
  ctx.strokeStyle = 'rgba(255,255,255,.45)';
  ctx.lineWidth = 0.35;
  ctx.setLineDash([1.4, 1]);
  ctx.beginPath();
  ctx.moveTo(-17, -12.6);
  ctx.lineTo(17, -12.6);
  ctx.stroke();
  ctx.setLineDash([]);
  let y = -8.4;
  if (settings.kind) {
    ctx.font = dnF(2.3, 900);
    ctx.fillStyle = settings.kind === 'rush' ? '#FF8A7A' : '#C9A6FF';
    ctx.fillText(
      settings.kind === 'fin'
        ? 'FINALE · THE BIGGEST SHIFT'
        : settings.kind === 'rush'
          ? 'RUSH HOUR · SHORT AND BUSY'
          : 'GRAND NIGHT · A LONG SHIFT',
      0,
      y,
    );
    y += 4.6;
  }
  [settings.goal, settings.g2, settings.expert].forEach((game, k) => {
    for (let j = 0; j < 3; j++)
      star5(ctx, -13 + (j - 1) * 4.4, y, 1.9, j <= k ? HUD_THEME.gold : 'rgba(255,255,255,.16)');
    ctx.font = dnF(4, 900);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'right';
    ctx.fillText(game.toLocaleString(), 17, y + 0.2);
    ctx.textAlign = 'center';
    y += 6.3;
  });
  if (nw) {
    y += 0.6;
    ctx.font = dnF(2, 900);
    ctx.fillStyle = '#FFD21F';
    ctx.fillText('NEW', 0, y);
    y += 3.6;
    ctx.font = dnF(2.5, 900);
    ctx.fillStyle = '#FFF1B8';
    const lines = evenLines(ctx, nw, 35);
    lines.slice(0, 4).forEach((line, i) => ctx.fillText(line, 0, y + i * 3.4));
  }
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = dnF(hint.length > 26 ? 2.7 : 3.4, 900);
  const textWidth = Math.min(width - 30, ctx.measureText(hint).width + 12),
    p = 1 + 0.025 * Math.sin(t / 240);
  ctx.save();
  ctx.translate(cx - 3, 91.5);
  ctx.scale(p, p);
  ctx.fillStyle = mainColor('#A82862');
  ctx.beginPath();
  ctx.roundRect(-textWidth / 2, -3.3, textWidth, 8.4, 4.2);
  ctx.fill();
  ctx.fillStyle = mainColor('#D93A80');
  ctx.beginPath();
  ctx.roundRect(-textWidth / 2, -4.2, textWidth, 8.4, 4.2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(hint, 0, 0.1);
  ctx.restore();
  hostAt(ctx, 'wave', cx - bw / 2 - 9, 99, 30);
};

/* pop-ups: ones that would land on top of each other stack upward */
window.dnPop = (state, s, x, y, col, big) => {
  const now = performance.now();
  (state.dp || []).forEach(f => {
    if (now - f.t < 700 && Math.abs(f.x - x) < 30 && Math.abs(f.y - y) < 6) y = Math.min(y, f.y - 7);
  });
  /* never on a server: beside the spot instead, on the side where nobody stands */
  const reach = Math.max(11, 5 + s.length * 1.1);
  const covers = at =>
    (state.fl || []).some(server => {
      const up = server.y * state.H - Math.max(34.5, y);
      return Math.abs(server.x - at) < reach && up > 1 && up < 32;
    });
  const width = D.lay(state).W,
    places = (x > width * 0.75 ? [0, -1, -1.6] : [0, 1, -1, 1.6]).map(away => x + away * (reach + 5));
  x = places.find(at => at > 10 && at < width - 8 && !covers(at)) ?? x;
  window.dnPopForBoth(state, s, x, y, col, big);
};

/* stop button sits under the level tag, clear of the line */

window.dinerHudByPause = (ctx, state, layout, width, t) => {
  window.dinerClockAndScore(ctx, state, layout, width, t);
  const element = document.querySelector('.cpmenu');
  if (!element) return;
  const geometry = geo(state),
    canvas = ctx.canvas;
  if (geometry.full) {
    const u = innerHeight / 100,
      k = 'f' + Math.round(u * 10) + '_' + Math.round(geometry.ox);
    if (element.dataset.dish !== k) {
      element.dataset.dish = k;
      element.style.position = 'fixed';
      element.style.zIndex = '60';
      element.style.transform = 'none';
      element.style.right = 'auto';
      element.style.left = ((geometry.ox || 0) + 2.4) * u + 'px';
      element.style.top = 15 * u + 'px';
    }
  } else {
    const u = canvas.clientWidth / 100,
      k = 'r' + Math.round(u * 10);
    if (element.dataset.dish !== k) {
      element.dataset.dish = k;
      element.style.transform = 'rotate(90deg)';
      element.style.left = 'auto';
      element.style.right = 15 * u + 'px';
      element.style.top = 2.6 * u + 'px';
    }
  }
};

/* Diner Dash: an end-of-shift card you act on, eased pop-ups, a walking waitress */
{
  const AEND = 1100;
  const easeB = e => {
      e = Math.max(0, Math.min(1, e));
      const k = 1.70158;
      return 1 + (k + 1) * Math.pow(e - 1, 3) + k * Math.pow(e - 1, 2);
    },
    easeO = e => 1 - Math.pow(1 - Math.max(0, Math.min(1, e)), 3);
  /* a solo level that just finished: save it now, then show the card with real buttons instead of jumping to a menu */
  D.step = function (state, dt) {
    if (state.phase === 'end' || state.phase === 'pause') {
      state.t -= dt;
      return;
    }
    D.stepShift(state, dt);
    if (
      state.over &&
      !state.net &&
      state.cfg &&
      state.cfg.goal != null &&
      ARS &&
      ARS.dn &&
      ARS.S === state &&
      !ARS.done &&
      ARS.dn.mode !== 'co'
    ) {
      const dn = ARS.dn,
        g = cur();
      if (!g) return;
      state.endBest = ((dinerProgress()[dn.mode] || {}).b || {})[state.cfg.lv] || 0;
      state.dp = [];
      state.over = false;
      state.finQ = 1;
      state.phase = 'end';
      state.endAt = performance.now();
      state.endFx = {};
      state.endSt = starsOf(state.cfg, state.score);
      state.endG = g;
      try {
        dnDone(g, dn, state);
      } catch (error) {
        console.warn(error);
      }
      state.endRes = dinerUi.res;
    }
  };
  const upx = state => {
      try {
        const geometry = geo(state),
          canvas = document.getElementById('arccv');
        return geometry.rot ? (canvas ? canvas.clientWidth / 100 : 4) : (innerHeight / 100) * (geometry.k || 1);
      } catch (_) {
        return 4;
      }
    },
    buttonHeight = state => Math.max(11.5, 48 / upx(state)),
    fz = (state, f) => Math.max(f, 12.5 / upx(state));
  const btns = (state, width) => {
    const endRes = state.endRes,
      cw = Math.min(width - 16, 128),
      cx = width / 2,
      h = buttonHeight(state),
      y = 6 + 79 + (h - 11.5) / 2;
    if (!endRes) return [];
    const nx = dinerNextLevel(endRes.lv) != null && dinerOpen(endRes.mode, dinerNextLevel(endRes.lv));
    if (nx && !endRes.st)
      return [
        { k: 'levels', s: 'LEVELS', x: cx - cw / 2 + 16, y, w: 26, h },
        { k: 'retry', s: 'TRY AGAIN', x: cx, y, w: cw - 72, h, big: 1 },
        { k: 'next', s: 'NEXT', x: cx + cw / 2 - 16, y, w: 26, h },
      ];
    return nx
      ? [
          { k: 'retry', s: 'RETRY', x: cx - cw / 2 + 16, y, w: 26, h },
          { k: 'next', s: endRes.rw ? 'GET REWARD' : 'NEXT LEVEL', x: cx, y, w: cw - 72, h, big: 1 },
          { k: 'levels', s: 'LEVELS', x: cx + cw / 2 - 16, y, w: 26, h },
        ]
      : [
          { k: 'retry', s: endRes.st ? 'PLAY AGAIN' : 'TRY AGAIN', x: cx - 14, y, w: cw - 44, h, big: 1 },
          { k: 'levels', s: 'LEVELS', x: cx + cw / 2 - 17, y, w: 28, h },
        ];
  };
  const go = (state, k, R0, g0) => {
    const R = R0 || state.endRes,
      g = g0 || state.endG;
    if (!R || !g || !ARS || ARS.S !== state) return;
    playEffect('pop', { pitch: k === 'next' ? 1.15 : 1 });
    ARS.done = 1;
    state.over = true;
    ARS = null;
    const canvas = document.getElementById('arccv');
    if (canvas) canvas.id = 'arccv_old';
    /* let the old frame loop see the canvas is gone before the next level mounts */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        dinerUi.res = null;
        dinerUi.pick = R.mode;
        if (k === 'levels') {
          render();
          return;
        }
        k === 'next' && window.dinerShopWants && dinerShopWants()
          ? ((dinerUi.shop = { lv: dinerNextLevel(R.lv), mode: R.mode, from: R.lv, at: performance.now() }), render())
          : startRun({ mode: R.mode, role: 'host', lv: k === 'next' ? dinerNextLevel(R.lv) : R.lv, g });
      }),
    );
  };
  D.down = function (state, p0) {
    if (state.phase === 'pause') {
      const point = toL(state, p0),
        width = D.lay(state).W,
        b = pbtns(state, width).find(
          b => Math.abs(point.x - b.x) < b.w / 2 + 1.5 && Math.abs(point.y - b.y) < b.h / 2 + 1.5,
        );
      if (!b) return;
      state.endHit = { k: b.k, t: performance.now() };
      if (b.k === 'resume') {
        state.phase = 'play';
        playEffect('pop');
        return;
      }
      const g = cur(),
        dn = ARS && ARS.dn;
      if (!g) return;
      if (!dn) {
        document.getElementById('gnx').click();
        return;
      }
      if (b.k === 'restart') {
        go(state, 'retry', { lv: dn.lv, mode: dn.mode }, g);
        return;
      }
      playEffect('pop', { pitch: 0.8 });
      state.phase = 'play';
      const button = document.createElement('button');
      button.dataset.force = '1';
      G.diner.act('diner-quit', button, g);
      return;
    }
    if (state.phase !== 'end') return D.tapWithRipple(state, p0);
    const e = performance.now() - state.endAt;
    if (e < AEND) {
      state.endAt = performance.now() - AEND;
      return;
    }
    const point = toL(state, p0),
      width = D.lay(state).W,
      b = btns(state, width).find(
        b => Math.abs(point.x - b.x) < b.w / 2 + 1.5 && Math.abs(point.y - b.y) < b.h / 2 + 1.5,
      );
    if (b) {
      state.endHit = { k: b.k, t: performance.now() };
      go(state, b.k);
    }
  };
  /* keys for the page after a level and the pause page: space or Enter is the big button, P pauses and goes on */
  window.dinerPageKey = (state, code) => {
    const yes = code === 'Space' || code === 'Enter';
    if (state.phase === 'play' && code === 'KeyP') {
      if (state.net) return false;
      state.phase = 'pause';
      state.pauseAt = performance.now();
      state.drag = null;
      playEffect('pop', { pitch: 0.8 });
      return true;
    }
    if (state.phase === 'pause' && (yes || code === 'KeyP')) {
      state.phase = 'play';
      playEffect('pop');
      return true;
    }
    if (state.phase !== 'end' || !yes) return false;
    /* a key meant for the last guests does not press the button before the stars are seen */
    const shown = performance.now() - state.endAt - AEND,
      main = btns(state, D.lay(state).W).find(button => button.big);
    if (shown > 500 && main) {
      state.endHit = { k: main.k, t: performance.now() };
      go(state, main.k);
    }
    return true;
  };
  /* who worked the shift stands on the left; on the right the other server, or a guest who had a good meal */
  const crew = (ctx, state, elapsed, stars, x0, y0, cardWidth) => {
    const glad = stars && elapsed > dinerStarAt(state, stars - 1),
      sad = !stars && elapsed > 700,
      joyful = glad ? elapsed - dinerStarAt(state, stars - 1) : 0;
    const stand = (side, draw) => {
      const come = easeB((elapsed - 200 - (side > 0 ? 160 : 0)) / 380);
      if (come <= 0) return;
      const x = side < 0 ? x0 + 19 : x0 + cardWidth - 19;
      softShadow(ctx, x, y0 + 65.5, 11 * come, 3, 0.3);
      ctx.save();
      ctx.translate(x, y0 + 65.5);
      ctx.scale(come, come);
      draw(side);
      ctx.restore();
      if (glad) {
        /* hearts float up beside the head, one after the other */
        for (let k = 0; k < 3; k++) {
          const age = (((joyful / 1500 + k / 3) % 1) + 1) % 1;
          ctx.save();
          ctx.globalAlpha *= Math.sin(age * Math.PI);
          heart(ctx, x + side * (9 + k * 1.6) + Math.sin(age * 5 + k) * 1.2, y0 + 40 - age * 17, true, 1.7 + k * 0.35);
          ctx.restore();
        }
      }
    };
    /* jumping for the stars and then a smile, or hanging shoulders */
    const server = F => side => {
      const picture = sad || glad ? DNP.joy(F.who, glad, joyful < 4800 ? joyful : 0) : null;
      if (picture) return spr(ctx, picture, 0, 3.1, 37.3, 0, side > 0);
      ctx.scale(1.72, 1.72);
      if (!drawServerPose(ctx, F.who, 'empty-stand', 0, 0, side > 0))
        drawWaitingServer(ctx, F.who, 0, 0, 0.97, side > 0);
    };
    stand(-1, server(state.fl[0]));
    if (state.fl[1]) stand(1, server(state.fl[1]));
    else if (stars)
      stand(1, () => {
        const hop = glad ? Math.abs(Math.sin(elapsed / 190)) * Math.max(0, 1 - joyful / 4200) * 2.6 : 0;
        drawGuest(ctx, HAPPY_GUEST, 0, 'stand', 0, -hop, { size: 1.95, flip: true, breathing: 7 });
      });
  };
  const HAPPY_GUEST = { id: 1, n: 1, ty: 0, cols: ['p'], p: 5 };
  /* every star that lands throws a handful of coins into the air */
  const coinBurst = (ctx, x, y, age, seed) => {
    if (age < 0 || age > 1300 || STILL_PEOPLE.matches) return;
    const time = age / 1000;
    for (let k = 0; k < 11; k++) {
      const spread = Math.sin(seed * 7 + k * 2.4),
        px = x + spread * (17 + (k % 4) * 6) * time,
        py = y - (34 + ((k * 5) % 7) * 4) * time + 62 * time * time,
        turn = 0.3 + 0.7 * Math.abs(Math.cos(time * 9 + k));
      ctx.globalAlpha = Math.min(1, (1300 - age) / 300);
      ctx.fillStyle = '#F2A20C';
      ctx.beginPath();
      ctx.ellipse(px, py + 0.35, 1.7 * turn, 1.7, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FFD84A';
      ctx.beginPath();
      ctx.ellipse(px, py, 1.7 * turn, 1.7, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FFF0B0';
      ctx.beginPath();
      ctx.ellipse(px - 0.3 * turn, py - 0.35, 0.75 * turn, 0.8, 0, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  const card = (ctx, state, viewWidth, t) => {
    const endRes = state.endRes || {},
      settings = state.cfg,
      endSt = state.endSt,
      now = performance.now(),
      elapsed = now - state.endAt,
      cardWidth = Math.min(viewWidth - 16, 128),
      ch = 88 + (buttonHeight(state) - 11.5),
      cx = viewWidth / 2,
      x0 = cx - cardWidth / 2,
      y0 = 6 - (buttonHeight(state) - 11.5) / 2,
      TH = REST[settings.r || 0],
      band = TH.pat === 'diamond' ? TH.cf : TH.stripe || '#D7262E',
      FX = state.endFx;
    ctx.fillStyle = 'rgba(20,14,26,' + 0.62 * easeO(elapsed / 250) + ')';
    ctx.fillRect(-60, 0, viewWidth + 120, 100);
    const ce = easeB(elapsed / 380);
    ctx.save();
    ctx.translate(cx, y0 + ch / 2);
    ctx.scale(0.86 + 0.14 * ce, 0.86 + 0.14 * ce);
    ctx.globalAlpha = Math.min(1, elapsed / 160);
    ctx.translate(-cx, -(y0 + ch / 2));
    if (endSt === 3) {
      const ce0 = elapsed - (340 + 2 * 220 + 120);
      if (ce0 > 0) {
        if (!state.cf) {
          let sd = 7;
          const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
          state.cf = Array.from({ length: 90 }, () => ({
            x: r() * (viewWidth + 40) - 20,
            v: 14 + r() * 22,
            d: r() * 1.2,
            w: 1.4 + r() * 1.4,
            a: r() * 6,
            s: (r() - 0.5) * 8,
            col: ['#FF2D87', '#1F6BFF', '#FFD60A', '#2BB673', '#FF9F1C', '#9B5CFF'][Math.floor(r() * 6)],
          }));
        }
        const T = ce0 / 1000;
        state.cf.forEach(p => {
          const tt = T - p.d;
          if (tt < 0) return;
          const y = -6 + p.v * tt + 4 * tt * tt;
          if (y > 106) return;
          ctx.save();
          ctx.translate(p.x + Math.sin(tt * 3 + p.a) * 3, y);
          ctx.rotate(p.a + p.s * tt);
          ctx.scale(1, Math.cos(tt * 6 + p.a));
          ctx.fillStyle = p.col;
          ctx.fillRect(-p.w / 2, -p.w * 0.35, p.w, p.w * 0.7);
          ctx.restore();
        });
        if (!FX.conf) {
          FX.conf = 1;
          playEffect('win');
        }
      }
    }
    panel(ctx, x0, y0, cardWidth, ch, 5);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x0, y0, cardWidth, ch, 5);
    ctx.clip();
    ctx.fillStyle = band;
    ctx.fillRect(x0, y0, cardWidth, 10.5);
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    for (let x = x0; x < x0 + cardWidth; x += 6) ctx.fillRect(x, y0, 3, 10.5);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = dnF(3.2, 900);
    ctx.fillStyle = '#fff';
    ctx.fillText(TH.name.toUpperCase() + '  ·  LEVEL ' + ((settings.k || 0) + 1), cx, y0 + 5.5);
    const ttl =
        endSt === 3
          ? state.left
            ? 'THREE STARS!'
            : 'PERFECT SHIFT!'
          : endSt
            ? 'LEVEL COMPLETE!'
            : state.score >= ((state.cfg && state.cfg.goal) || 0) * 0.75
              ? 'SO CLOSE!'
              : 'SHIFT OVER',
      te = easeB((elapsed - (endSt ? dinerStarAt(state, endSt - 1) + 240 : 420)) / 360);
    ctx.save();
    ctx.translate(cx, y0 + 18.5);
    ctx.scale(Math.max(0.01, te), Math.max(0.01, te));
    ctx.font = dnF(7, 900);
    ctx.fillStyle = endSt ? '#1F8A3B' : HUD_THEME.red;
    ctx.fillText(ttl, 0, 0);
    ctx.restore();
    for (let k = 0; k < 3; k++) {
      const sx = cx + (k - 1) * 17,
        sy = y0 + 31,
        at = dinerStarAt(state, k),
        on = k < endSt && elapsed >= at,
        se = on ? easeB((elapsed - at) / 320) : 0;
      star5(ctx, sx, sy, 6.3, '#E6E0D0');
      if (on) {
        if (!FX['s' + k]) {
          FX['s' + k] = 1;
          playEffect('ding', { pitch: 1 + k * 0.14 });
          navigator.vibrate(18);
        }
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(se * 1.0, se * 1.0);
        star5(ctx, 0, 0, 6.3, HUD_THEME.gold);
        ctx.restore();
        const pe = (elapsed - at) / 520;
        if (pe < 1) {
          ctx.strokeStyle = 'rgba(255,210,31,' + (1 - pe) + ')';
          ctx.lineWidth = 0.8;
          for (let j = 0; j < 8; j++) {
            const a = (j * Math.PI) / 4,
              r0 = 7 + pe * 6,
              r1 = 8.5 + pe * 8;
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0);
            ctx.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
            ctx.stroke();
          }
        }
      }
    }

    const ce2 = easeO((elapsed - 250) / 650),
      shown = Math.round(state.score * ce2);
    if (elapsed > 250 && elapsed < 900 && (!FX.tk || now - FX.tk > 90)) {
      FX.tk = now;
      playEffect('tick', { vol: 0.25, pitch: 1.2 + ce2 * 0.5 });
    }
    /* the number grows with every star and lands with a little bounce */
    const landed = Math.max(0, 1 - Math.abs(elapsed - 1000) / 220);
    ctx.save();
    ctx.translate(cx, y0 + 45.5);
    ctx.scale(1 + 0.22 * landed, 1 + 0.22 * landed);
    ctx.font = dnF(8.6, 900);
    ctx.fillStyle = HUD_THEME.ink;
    ctx.fillText(shown.toLocaleString(), 0, 0);
    ctx.restore();
    if (endRes.best && state.score > endRes.best && elapsed > 1100) {
      const s = 'NEW BEST';
      ctx.font = dnF(2.4, 900);
      const textWidth = ctx.measureText(s).width + 4;
      ctx.fillStyle = '#E6F8EA';
      ctx.beginPath();
      ctx.roundRect(cx + 20, y0 + 42.6, textWidth, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#1F8A3B';
      ctx.fillText(s, cx + 20 + textWidth / 2, y0 + 45.2);
    }
    ctx.font = dnF(fz(state, 2.9), 900);
    ctx.fillStyle = '#4A4658';
    const tips = ((state.tips || [0])[0] + ((state.tips || [0, 0])[1] || 0)).toLocaleString();
    ctx.fillText(
      'Served ' + (state.served || 0) + '   ·   Walked out ' + (state.left || 0) + '   ·   Tips ' + tips,
      cx,
      y0 + 53.2,
    );
    const need = endSt === 0 ? settings.goal : endSt === 1 ? settings.g2 : endSt === 2 ? settings.expert : null;
    ctx.font = dnF(fz(state, 2.6), 800);
    ctx.fillStyle = '#7A7688';
    if (elapsed > (endSt ? dinerStarAt(state, endSt - 1) + 260 : 900))
      ctx.fillText(
        need
          ? (need - state.score).toLocaleString() + ' more for ' + (endSt ? 'the next star' : 'the first star')
          : 'All three stars!',
        cx,
        y0 + 59.2,
      );
    const earned = Math.max(0, (endRes.st || 0) - (endRes.ws || 0));
    const tip =
      !endSt &&
      'TIP: ' + ((state.left || 0) > 1 ? 'SERVE THE FEWEST HEARTS FIRST' : 'SEAT GUESTS ON CHAIRS OF THEIR COLOR');
    if (elapsed > 700 && (earned || endRes.perfect || tip)) {
      const pe = easeB((elapsed - 700) / 300),
        s =
          tip ||
          (endRes.perfect ? 'NO WALK-OUTS!' : '') +
            (endRes.perfect && earned ? '   ' : '') +
            (earned ? '+' + earned + (earned > 1 ? ' STARS' : ' STAR') + ' TO SPEND' : '');
      ctx.save();
      ctx.translate(cx, y0 + 66.4);
      ctx.scale(pe, pe);
      ctx.font = dnF(fz(state, 2.8), 900);
      const textWidth = ctx.measureText(s).width + 6,
        hh = fz(state, 2.8) + 2.4;
      ctx.fillStyle = endRes.perfect ? '#E6F8EA' : '#FFF5CC';
      ctx.beginPath();
      ctx.roundRect(-textWidth / 2, -hh / 2, textWidth, hh, hh / 2);
      ctx.fill();
      ctx.fillStyle = endRes.perfect ? '#1F8A3B' : '#8A6400';
      ctx.fillText(s, 0, 0.2);
      ctx.restore();
    }
    const be = easeB((elapsed - AEND + 250) / 300);
    if (be > 0) {
      btns(state, viewWidth).forEach(b => {
        const hit = state.endHit && state.endHit.k === b.k && now - state.endHit.t < 200,
          sq = hit ? 0.94 : 1,
          yy = b.y + (1 - Math.min(1, be)) * 6;
        ctx.save();
        ctx.translate(b.x, yy);
        ctx.scale(sq, sq * Math.min(1.05, be));
        ctx.fillStyle = b.big ? mainColor('#A82862') : '#CDC2E0';
        ctx.beginPath();
        ctx.roundRect(-b.w / 2, -b.h / 2 + 1, b.w, b.h, b.h / 2);
        ctx.fill();
        ctx.fillStyle = b.big ? mainColor('#D93A80') : '#EFE9F7';
        ctx.beginPath();
        ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, b.h / 2);
        ctx.fill();
        ctx.font = dnF(b.big ? 3.8 : 2.9, 900);
        ctx.fillStyle = b.big ? '#fff' : HUD_THEME.ink;
        ctx.fillText(b.s + (b.k === 'next' ? '  ▶' : ''), 0, 0.2);
        ctx.restore();
      });
    }
    crew(ctx, state, elapsed, endSt, x0, y0, cardWidth);
    for (let k = 0; k < endSt; k++)
      coinBurst(ctx, cx + (k - 1) * 17, y0 + 31, elapsed - dinerStarAt(state, k) - 60, k + 1);
    ctx.restore();
  };
  /* a quick match ends with its score; the app's page with both scores follows by itself */
  D.endMs = 900;
  window.dinerQuickEnd = (ctx, state, viewWidth) => {
    state.endAt ||= performance.now();
    D.endMs = 2800;
    const elapsed = performance.now() - state.endAt,
      cardWidth = Math.min(viewWidth - 16, 128),
      x0 = viewWidth / 2 - cardWidth / 2,
      y0 = 14,
      come = easeB(elapsed / 320);
    ctx.fillStyle = 'rgba(20,14,26,' + 0.6 * easeO(elapsed / 250) + ')';
    ctx.fillRect(-60, 0, viewWidth + 120, 100);
    ctx.save();
    ctx.translate(viewWidth / 2, 50);
    ctx.scale(0.85 + 0.15 * come, 0.85 + 0.15 * come);
    ctx.translate(-viewWidth / 2, -50);
    panel(ctx, x0, y0, cardWidth, 72, 5);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = dnF(8, 900);
    ctx.fillStyle = '#1F8A3B';
    ctx.fillText('SHIFT DONE!', viewWidth / 2, y0 + 17);
    ctx.font = dnF(14, 900);
    ctx.fillStyle = HUD_THEME.ink;
    ctx.fillText(Math.round(state.score * easeO((elapsed - 250) / 700)).toLocaleString(), viewWidth / 2, y0 + 35);
    ctx.font = dnF(fz(state, 3), 900);
    ctx.fillStyle = '#4A4658';
    ctx.fillText('Served ' + (state.served || 0) + '   ·   Walked out ' + (state.left || 0), viewWidth / 2, y0 + 50);
    crew(ctx, state, elapsed, 1, x0, y0 - 1, cardWidth);
    ctx.restore();
  };
  const pbtns = (state, width) => {
    const cx = width / 2,
      h = buttonHeight(state),
      g = h - 11.5;
    return [
      { k: 'resume', s: 'RESUME', x: cx, y: 43, w: 60, h, big: 1 },
      ...(ARS && !ARS.dn ? [] : [{ k: 'restart', s: 'RESTART', x: cx - 17, y: 59 + g, w: 30, h }]),
      { k: 'quit', s: 'QUIT', x: ARS && !ARS.dn ? cx : cx + 17, y: 59 + g, w: 30, h },
    ];
  };
  const pcard = (ctx, state, width, t) => {
    const e = performance.now() - state.pauseAt,
      now = performance.now();
    ctx.fillStyle = 'rgba(20,14,26,' + 0.6 * easeO(e / 200) + ')';
    ctx.fillRect(-60, 0, width + 120, 100);
    const ce = easeB(e / 300);
    ctx.save();
    ctx.translate(width / 2, 48);
    ctx.scale(0.85 + 0.15 * ce, 0.85 + 0.15 * ce);
    ctx.translate(-width / 2, -48);
    panel(ctx, width / 2 - 40, 18, 80, 52 + (buttonHeight(state) - 11.5) * 1.6, 5);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = dnF(6, 900);
    ctx.fillStyle = HUD_THEME.ink;
    ctx.fillText('PAUSED', width / 2, 28);
    pbtns(state, width).forEach(b => {
      const hit = state.endHit && state.endHit.k === b.k && now - state.endHit.t < 200,
        sq = hit ? 0.94 : 1;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(sq, sq);
      ctx.fillStyle = b.big ? mainColor('#A82862') : '#CDC2E0';
      ctx.beginPath();
      ctx.roundRect(-b.w / 2, -b.h / 2 + 1, b.w, b.h, b.h / 2);
      ctx.fill();
      ctx.fillStyle = b.big ? mainColor('#D93A80') : '#EFE9F7';
      ctx.beginPath();
      ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, b.h / 2);
      ctx.fill();
      ctx.font = dnF(b.big ? 3.8 : 3, 900);
      ctx.fillStyle = b.big ? '#fff' : HUD_THEME.ink;
      ctx.fillText(b.s, 0, 0.2);
      ctx.restore();
    });
    ctx.restore();
  };
  window.dinerOverlay = (ctx, state, width, t) => {
    if (state.exH && (state.phase !== 'play' || state.over)) {
      ctx.fillStyle = 'rgba(20,14,26,.6)';
      ctx.fillRect(-60, 100, width + 120, state.exH + 1);
    }
    const element = document.querySelector('.cpmenu');
    if (element) {
      const hide = state.phase === 'end' || state.phase === 'pause' || state.phase === 'intro';
      if (element.style.visibility !== (hide ? 'hidden' : '')) element.style.visibility = hide ? 'hidden' : '';
    }
    if (state.phase === 'end') return card(ctx, state, width, t);
    if (state.phase === 'pause') return pcard(ctx, state, width, t);
    if (state.phase === 'intro') {
      state.cardAt = state.cardAt || performance.now();
      const e = performance.now() - state.cardAt;
      if (e < 420) {
        const k = 0.9 + 0.1 * easeB(e / 380);
        ctx.save();
        ctx.globalAlpha = Math.min(1, 0.3 + e / 150);
        ctx.translate(width / 2, 50);
        ctx.scale(k, k);
        ctx.translate(-width / 2, -50);
        window.dinerRushSigns(ctx, state, width, t);
        ctx.restore();
        return;
      }
    }
    return window.dinerRushSigns(ctx, state, width, t);
  };
  /* the menu button pauses the shift instead of throwing it away */
  {
    const diner = G.diner;
    addStep(diner, 'act', async (next, action, element, game) => {
      const state = ARS && action.startsWith('diner-') && ARS.S;
      if (/^diner-(go|lvl|rest|levels|back|solo|co|buy)$/.test(action)) {
        playEffect('tick', { pitch: action === 'diner-go' ? 1.2 : 1 });
      }
      if ((action === 'diner-solo' || action === 'diner-co') && !window.dinerWarmed) {
        window.dinerWarmed = 1;
        const wf = () => {
          try {
            if (ARS && ARS.S) return;
            const w = innerWidth,
              h = innerHeight,
              k = w / 100,
              canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d'),
              S0 = { W: 100, H: h / k, rnd: () => 0.5, score: 0, t: 0, over: false, fx: [] };
            D.init(S0, 1, { mode: 'solo', role: 'host', lv: 0 });
            S0.t0 = performance.now();
            for (let i = 0; i < 2; i++) {
              ctx.setTransform(k, 0, 0, k, 0, 0);
              D.draw(ctx, S0, performance.now());
            }
          } catch (error) {
            report(error);
          }
        };
        (window.requestIdleCallback || (f => setTimeout(f, 300)))(wf, { timeout: 900 });
      }
      if (
        action === 'diner-quit' &&
        state &&
        !ARS.quitAsk &&
        state.phase === 'play' &&
        !state.over &&
        !state.net &&
        !(element && element.dataset && element.dataset.force)
      ) {
        state.phase = 'pause';
        state.pauseAt = performance.now();
        state.drag = null;
        playEffect('tick');
        return;
      }
      return next(action, element, game);
    });
  }
  /* a bigger menu button (44 px) */

  window.dinerHud = (ctx, state, layout, width, t) => {
    window.dinerHudByPause(ctx, state, layout, width, t);
    const element = document.querySelector('.cpmenu');
    if (!element) return;
    if (element.style.width !== '44px') {
      element.style.width = '44px';
      element.style.height = '44px';
    }
    /* alone, this button pauses and its card has the way out. Together, the X is the way out */
    const alone = !state.net,
      pauses = alone && state.phase !== 'intro';
    if (element.classList.contains('own-way-out') !== pauses) element.classList.toggle('own-way-out', pauses);
    if (state.net && !element.classList.contains('x-only')) element.classList.add('x-only');
    if (alone && element.getAttribute('aria-label') !== 'Pause') element.setAttribute('aria-label', 'Pause');
  };
}
/* screen shake: shake the game itself when it fills the screen, so the picture never jumps to the side */
const dinerImpact = k => {
  const canvas = document.getElementById('arccv');
  hitFeel(k, canvas && canvas.style.position === 'fixed' ? canvas : undefined);
};
/* level select: every control at least 44 px tall */
(() => {
  if (document.getElementById('dn44')) return;
  const style = document.createElement('style');
  style.id = 'dn44';
  style.textContent = `
      #view [data-act="diner-back"],
      #view [data-act="diner-buy"],
      #view [data-act="diner-rest"],
      #view [data-act="diner-levels"] {
        min-height: 44px;
        min-width: 44px;
      }
      @keyframes dnNo {
        0%,
        100% {
          transform: translateX(0);
        }
        25% {
          transform: translateX(-4px);
        }
        75% {
          transform: translateX(4px);
        }
      }
      #view .dnno {
        animation: dnNo 0.18s ease-out 2;
      }
    `;
  (document.head || document.documentElement).appendChild(style);
  document.addEventListener(
    'pointerdown',
    event => {
      const button =
        event.target && event.target.closest && event.target.closest('#view button[disabled][data-act^="diner-"]');
      if (!button) return;
      playEffect('tok', { vol: 0.3, pitch: 0.6 });
      button.classList.remove('dnno');
      void button.offsetWidth;
      button.classList.add('dnno');
      setTimeout(() => button.classList.remove('dnno'), 400);
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    const state = ARS && ARS.dn && ARS.S;
    if (state && state.phase === 'play' && !state.over && !state.net) {
      state.phase = 'pause';
      state.pauseAt = performance.now();
      state.drag = null;
    }
  });
})();

/*
 * Diner Dash: double-tap a table to take the tip and clear it, a coffee maker instead of
 * milkshakes, upgrades and styles between levels
 */
