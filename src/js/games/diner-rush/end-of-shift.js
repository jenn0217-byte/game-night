/* Diner Rush: the chalkboard, the pop-ups and the end of the shift */
/* Diner Dash: chalkboard level card, thieves use the aisles, calmer pop-ups, stop button by the level tag */
{
  const c0 = window.dinerCard;
  window.dinerCard = (c, S, W, t, hint) => {
    const G = window.GameArt || {};
    if (!G.dn_board) return c0(c, S, W, t, hint);
    const cf = S.cfg || {},
      R = REST[cf.r || 0],
      nw = NEWS[cf.lv],
      cx = W / 2 + 7,
      bw = 80,
      bh = (bw * 507) / 432,
      top = 99 - bh;
    c.fillStyle = 'rgba(20,14,26,.62)';
    c.fillRect(-60, 0, W + 120, 100);
    spr(c, 'dn_board', cx, 99, bw);
    c.save();
    c.translate(cx - 2.2, top + bh * 0.455);
    c.transform(1, 0.05, -0.1, 1, 0, 0);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = dnF(2.5, 900);
    c.fillStyle = '#F6D98A';
    c.fillText(R.name.toUpperCase() + (cf.co ? ' · TOGETHER' : ''), 0, -25.5);
    c.font = dnF(7.4, 900);
    c.fillStyle = '#fff';
    c.fillText('LEVEL ' + ((cf.k || 0) + 1), 0, -18);
    c.strokeStyle = 'rgba(255,255,255,.45)';
    c.lineWidth = 0.35;
    c.setLineDash([1.4, 1]);
    c.beginPath();
    c.moveTo(-17, -12.6);
    c.lineTo(17, -12.6);
    c.stroke();
    c.setLineDash([]);
    let y = -8.4;
    if (cf.kind) {
      c.font = dnF(2.3, 900);
      c.fillStyle = cf.kind === 'rush' ? '#FF8A7A' : '#C9A6FF';
      c.fillText(
        cf.kind === 'fin'
          ? 'FINALE · THE BIGGEST SHIFT'
          : cf.kind === 'rush'
            ? 'RUSH HOUR · SHORT AND BUSY'
            : 'GRAND NIGHT · A LONG SHIFT',
        0,
        y,
      );
      y += 4.6;
    }
    [cf.goal, cf.g2, cf.expert].forEach((g, k) => {
      for (let j = 0; j < 3; j++)
        star5(c, -13 + (j - 1) * 4.4, y, 1.9, j <= k ? HUDT.gold : 'rgba(255,255,255,.16)', null, 0);
      c.font = dnF(4, 900);
      c.fillStyle = '#fff';
      c.textAlign = 'right';
      c.fillText(g.toLocaleString(), 17, y + 0.2);
      c.textAlign = 'center';
      y += 6.3;
    });
    if (nw) {
      y += 0.6;
      c.font = dnF(2, 900);
      c.fillStyle = '#FFD21F';
      c.fillText('NEW', 0, y);
      y += 3.6;
      c.font = dnF(2.5, 900);
      c.fillStyle = '#FFF1B8';
      const ws = nw.split(' '),
        lines = [];
      let ln = '';
      ws.forEach(w => {
        const q = ln ? ln + ' ' + w : w;
        if (c.measureText(q).width > 35 && ln) {
          lines.push(ln);
          ln = w;
        } else ln = q;
      });
      if (ln) lines.push(ln);
      lines.slice(0, 4).forEach((l, i) => c.fillText(l, 0, y + i * 3.4));
    }
    c.restore();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = dnF(hint.length > 26 ? 2.7 : 3.4, 900);
    const w = Math.min(W - 30, c.measureText(hint).width + 12),
      p = 1 + 0.025 * Math.sin(t / 240);
    c.save();
    c.translate(cx - 3, 91.5);
    c.scale(p, p);
    c.fillStyle = '#C99A00';
    c.beginPath();
    c.roundRect(-w / 2, -3.3, w, 8.4, 4.2);
    c.fill();
    c.fillStyle = '#FFD400';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.6;
    c.beginPath();
    c.roundRect(-w / 2, -4.2, w, 8.4, 4.2);
    c.fill();
    c.stroke();
    c.fillStyle = HUDT.ink;
    c.fillText(hint, 0, 0.1);
    c.restore();
    hostAt(c, 'wave', cx - bw / 2 - 9, 99, 30);
  };
}
/* pop-ups: ones that would land on top of each other stack upward */
{
  const p0 = window.dnPop;
  window.dnPop = (S, s, x, y, col, big) => {
    const n = performance.now();
    (S.dp || []).forEach(f => {
      if (n - f.t < 700 && Math.abs(f.x - x) < 30 && Math.abs(f.y - y) < 6) y = Math.min(y, f.y - 7);
    });
    p0(S, s, x, y, col, big);
  };
}
/* stop button sits under the level tag, clear of the line */
{
  const h0 = window.dinerHud;
  window.dinerHud = (c, S, L, W, t) => {
    h0(c, S, L, W, t);
    const b = document.querySelector('.cpmenu');
    if (!b) return;
    const G = geo(S),
      cv = c.canvas;
    if (G.full) {
      const u = innerHeight / 100,
        k = 'f' + Math.round(u * 10) + '_' + Math.round(G.ox);
      if (b.dataset.dish !== k) {
        b.dataset.dish = k;
        b.style.position = 'fixed';
        b.style.zIndex = '60';
        b.style.transform = 'none';
        b.style.right = 'auto';
        b.style.left = ((G.ox || 0) + 2.4) * u + 'px';
        b.style.top = 15 * u + 'px';
      }
    } else {
      const u = cv.clientWidth / 100,
        k = 'r' + Math.round(u * 10);
      if (b.dataset.dish !== k) {
        b.dataset.dish = k;
        b.style.transform = 'rotate(90deg)';
        b.style.left = 'auto';
        b.style.right = 15 * u + 'px';
        b.style.top = 2.6 * u + 'px';
      }
    }
  };
}

/* Diner Dash: an end-of-shift card you act on, eased pop-ups, a walking waitress */
{
  const st0 = D.step,
    dn0 = D.down,
    ov0 = window.dinerOverlay,
    AEND = 1100;
  const easeB = e => {
      e = Math.max(0, Math.min(1, e));
      const k = 1.70158;
      return 1 + (k + 1) * Math.pow(e - 1, 3) + k * Math.pow(e - 1, 2);
    },
    easeO = e => 1 - Math.pow(1 - Math.max(0, Math.min(1, e)), 3);
  /* a solo level that just finished: save it now, then show the card with real buttons instead of jumping to a menu */
  D.step = function (S, dt) {
    if (S.phase === 'end' || S.phase === 'pause') {
      S.t -= dt;
      return;
    }
    st0.call(this, S, dt);
    if (
      S.over &&
      !S.net &&
      S.cfg &&
      S.cfg.goal != null &&
      ARS &&
      ARS.dn &&
      ARS.S === S &&
      !ARS.done &&
      ARS.dn.mode !== 'co'
    ) {
      const dn = ARS.dn,
        g = cur();
      if (!g) return;
      S.endBest = ((dnProg()[dn.mode] || {}).b || {})[S.cfg.lv] || 0;
      S.dp = [];
      S.over = false;
      S.finQ = 1;
      S.phase = 'end';
      S.endAt = performance.now();
      S.endFx = {};
      S.endSt = starsOf(S.cfg, S.score);
      S.endG = g;
      try {
        dnDone(g, dn, S);
      } catch (e) {
        console.warn(e);
      }
      S.endRes = DNUI.res;
    }
  };
  const upx = S => {
      try {
        const G = geo(S),
          cv = document.getElementById('arccv');
        return G.rot ? (cv ? cv.clientWidth / 100 : 4) : (innerHeight / 100) * (G.k || 1);
      } catch (_) {
        return 4;
      }
    },
    bh = S => Math.max(11.5, 48 / upx(S)),
    fz = (S, f) => Math.max(f, 10 / upx(S));
  /* the main button follows the Colours setting */
  const mainColor = hex => (window.LaviColors ? LaviColors.color(hex) : hex);
  const btns = (S, W) => {
    const R = S.endRes,
      cw = Math.min(W - 16, 128),
      cx = W / 2,
      h = bh(S),
      y = 6 + 79 + (h - 11.5) / 2;
    if (!R) return [];
    const nx = dinerNextLevel(R.lv) != null && dinerOpen(R.mode, dinerNextLevel(R.lv));
    return nx
      ? [
          { k: 'retry', s: 'RETRY', x: cx - cw / 2 + 16, y, w: 26, h },
          { k: 'next', s: R.rw ? 'GET REWARD' : 'NEXT LEVEL', x: cx, y, w: cw - 72, h, big: 1 },
          { k: 'levels', s: 'LEVELS', x: cx + cw / 2 - 16, y, w: 26, h },
        ]
      : [
          { k: 'retry', s: R.st ? 'PLAY AGAIN' : 'TRY AGAIN', x: cx - 14, y, w: cw - 44, h, big: 1 },
          { k: 'levels', s: 'LEVELS', x: cx + cw / 2 - 17, y, w: 28, h },
        ];
  };
  const go = (S, k, R0, g0) => {
    const R = R0 || S.endRes,
      g = g0 || S.endG;
    if (!R || !g || !ARS || ARS.S !== S) return;
    gnFx('pop', { pitch: k === 'next' ? 1.15 : 1 });
    ARS.done = 1;
    S.over = true;
    ARS = null;
    const cv = document.getElementById('arccv');
    if (cv) cv.id = 'arccv_old';
    /* let the old frame loop see the canvas is gone before the next level mounts */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        DNUI.res = null;
        DNUI.pick = R.mode;
        if (k === 'levels') {
          render();
          return;
        }
        k === 'next' && window.dinerShopWants && dinerShopWants()
          ? ((DNUI.shop = { lv: dinerNextLevel(R.lv), mode: R.mode, from: R.lv, at: performance.now() }), render())
          : startRun({ mode: R.mode, role: 'host', lv: k === 'next' ? dinerNextLevel(R.lv) : R.lv, g });
      }),
    );
  };
  D.down = function (S, p0) {
    if (S.phase === 'pause') {
      const p = toL(S, p0),
        W = D.lay(S).W,
        b = pbtns(S, W).find(b => Math.abs(p.x - b.x) < b.w / 2 + 1.5 && Math.abs(p.y - b.y) < b.h / 2 + 1.5);
      if (!b) return;
      S.endHit = { k: b.k, t: performance.now() };
      if (b.k === 'resume') {
        S.phase = 'play';
        gnFx('pop');
        return;
      }
      const g = cur(),
        dn = ARS && ARS.dn;
      if (!g || !dn) return;
      if (b.k === 'restart') {
        go(S, 'retry', { lv: dn.lv, mode: dn.mode }, g);
        return;
      }
      gnFx('pop', { pitch: 0.8 });
      S.phase = 'play';
      const t = document.createElement('button');
      t.dataset.force = '1';
      G.diner.act('diner-quit', t, g);
      return;
    }
    if (S.phase !== 'end') return dn0.call(this, S, p0);
    const e = performance.now() - S.endAt;
    if (e < AEND) {
      S.endAt = performance.now() - AEND;
      return;
    }
    const p = toL(S, p0),
      W = D.lay(S).W,
      b = btns(S, W).find(b => Math.abs(p.x - b.x) < b.w / 2 + 1.5 && Math.abs(p.y - b.y) < b.h / 2 + 1.5);
    if (b) {
      S.endHit = { k: b.k, t: performance.now() };
      go(S, b.k);
    }
  };
  const card = (c, S, W, t) => {
    const R = S.endRes || {},
      cf = S.cfg,
      st = S.endSt,
      now = performance.now(),
      e = now - S.endAt,
      cw = Math.min(W - 16, 128),
      ch = 88 + (bh(S) - 11.5),
      cx = W / 2,
      x0 = cx - cw / 2,
      y0 = 6 - (bh(S) - 11.5) / 2,
      TH = REST[cf.r || 0],
      band = TH.pat === 'diamond' ? TH.cf : TH.stripe || '#D7262E',
      FX = S.endFx;
    c.fillStyle = 'rgba(20,14,26,' + 0.62 * easeO(e / 250) + ')';
    c.fillRect(-60, 0, W + 120, 100);
    const ce = easeB(e / 380);
    c.save();
    c.translate(cx, y0 + ch / 2);
    c.scale(0.86 + 0.14 * ce, 0.86 + 0.14 * ce);
    c.globalAlpha = Math.min(1, e / 160);
    c.translate(-cx, -(y0 + ch / 2));
    if (st === 3) {
      const ce0 = e - (340 + 2 * 220 + 120);
      if (ce0 > 0) {
        if (!S.cf) {
          let sd = 7;
          const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
          S.cf = Array.from({ length: 90 }, () => ({
            x: r() * (W + 40) - 20,
            v: 14 + r() * 22,
            d: r() * 1.2,
            w: 1.4 + r() * 1.4,
            a: r() * 6,
            s: (r() - 0.5) * 8,
            col: ['#FF2D87', '#1F6BFF', '#FFD60A', '#2BB673', '#FF9F1C', '#9B5CFF'][Math.floor(r() * 6)],
          }));
        }
        const T = ce0 / 1000;
        S.cf.forEach(p => {
          const tt = T - p.d;
          if (tt < 0) return;
          const y = -6 + p.v * tt + 4 * tt * tt;
          if (y > 106) return;
          c.save();
          c.translate(p.x + Math.sin(tt * 3 + p.a) * 3, y);
          c.rotate(p.a + p.s * tt);
          c.scale(1, Math.cos(tt * 6 + p.a));
          c.fillStyle = p.col;
          c.fillRect(-p.w / 2, -p.w * 0.35, p.w, p.w * 0.7);
          c.restore();
        });
        if (!FX.conf) {
          FX.conf = 1;
          gnFx('win');
        }
      }
    }
    panel(c, x0, y0, cw, ch, 5);
    c.save();
    c.beginPath();
    c.roundRect(x0, y0, cw, ch, 5);
    c.clip();
    c.fillStyle = band;
    c.fillRect(x0, y0, cw, 10.5);
    c.fillStyle = 'rgba(255,255,255,.14)';
    for (let x = x0; x < x0 + cw; x += 6) c.fillRect(x, y0, 3, 10.5);
    c.restore();
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(x0, y0 + 10.5);
    c.lineTo(x0 + cw, y0 + 10.5);
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = dnF(3.2, 900);
    c.fillStyle = '#fff';
    c.fillText(TH.name.toUpperCase() + '  ·  LEVEL ' + ((cf.k || 0) + 1), cx, y0 + 5.5);
    const ttl =
        st === 3
          ? S.left
            ? 'THREE STARS!'
            : 'PERFECT SHIFT!'
          : st
            ? 'LEVEL COMPLETE!'
            : S.score >= ((S.cfg && S.cfg.goal) || 0) * 0.75
              ? 'SO CLOSE!'
              : 'SHIFT OVER',
      te = easeB((e - (st ? dnStarAt(S, st - 1) + 240 : 420)) / 360);
    c.save();
    c.translate(cx, y0 + 18.5);
    c.scale(Math.max(0.01, te), Math.max(0.01, te));
    c.font = dnF(7, 900);
    c.fillStyle = st ? '#1F8A3B' : HUDT.red;
    c.fillText(ttl, 0, 0);
    c.restore();
    for (let k = 0; k < 3; k++) {
      const sx = cx + (k - 1) * 17,
        sy = y0 + 31,
        at = dnStarAt(S, k),
        on = k < st && e >= at,
        se = on ? easeB((e - at) / 320) : 0;
      star5(c, sx, sy, 6.3, '#E6E0D0', HUDT.ink, 0.45);
      if (on) {
        if (!FX['s' + k]) {
          FX['s' + k] = 1;
          gnFx('ding', { pitch: 1 + k * 0.14 });
          navigator.vibrate(18);
        }
        c.save();
        c.translate(sx, sy);
        c.scale(se * 1.0, se * 1.0);
        star5(c, 0, 0, 6.3, HUDT.gold, HUDT.ink, 0.5);
        c.restore();
        const pe = (e - at) / 520;
        if (pe < 1) {
          c.strokeStyle = 'rgba(255,210,31,' + (1 - pe) + ')';
          c.lineWidth = 0.8;
          for (let j = 0; j < 8; j++) {
            const a = (j * Math.PI) / 4,
              r0 = 7 + pe * 6,
              r1 = 8.5 + pe * 8;
            c.beginPath();
            c.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0);
            c.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
            c.stroke();
          }
        }
      }
    }

    const ce2 = easeO((e - 250) / 650),
      shown = Math.round(S.score * ce2);
    if (e > 250 && e < 900 && (!FX.tk || now - FX.tk > 90)) {
      FX.tk = now;
      gnFx('tick', { vol: 0.25, pitch: 1.2 + ce2 * 0.5 });
    }
    c.font = dnF(8, 900);
    c.fillStyle = HUDT.ink;
    c.fillText(shown.toLocaleString(), cx, y0 + 45.5);
    if (R.best && S.score > R.best && e > 1100) {
      const s = 'NEW BEST';
      c.font = dnF(2.4, 900);
      const w = c.measureText(s).width + 4;
      c.fillStyle = '#E6F8EA';
      c.beginPath();
      c.roundRect(cx + 20, y0 + 42.6, w, 5, 2.5);
      c.fill();
      c.fillStyle = '#1F8A3B';
      c.fillText(s, cx + 20 + w / 2, y0 + 45.2);
    }
    c.font = dnF(fz(S, 2.9), 900);
    c.fillStyle = '#4A4658';
    const tips = ((S.tips || [0])[0] + ((S.tips || [0, 0])[1] || 0)).toLocaleString();
    c.fillText('Served ' + (S.served || 0) + '   ·   Walked out ' + (S.left || 0) + '   ·   Tips ' + tips, cx, y0 + 53);
    const need = st === 0 ? cf.goal : st === 1 ? cf.g2 : st === 2 ? cf.expert : null;
    c.font = dnF(fz(S, 2.6), 800);
    c.fillStyle = '#7A7688';
    if (e > (st ? dnStarAt(S, st - 1) + 260 : 900))
      c.fillText(
        need
          ? (need - S.score).toLocaleString() + ' more for ' + (st ? 'the next star' : 'the first star')
          : 'All three stars!',
        cx,
        y0 + 58.6,
      );
    if (e > 700 && (R.coins || R.perfect)) {
      const pe = easeB((e - 700) / 300),
        s = (R.perfect ? 'NO WALK-OUTS!   ' : '') + '+' + (R.coins || 0).toLocaleString() + ' TO YOUR TIP JAR';
      c.save();
      c.translate(cx, y0 + 65);
      c.scale(pe, pe);
      c.font = dnF(fz(S, 2.8), 900);
      const w = c.measureText(s).width + 6,
        hh = fz(S, 2.8) + 2.4;
      c.fillStyle = R.perfect ? '#E6F8EA' : '#FFF5CC';
      c.beginPath();
      c.roundRect(-w / 2, -hh / 2, w, hh, hh / 2);
      c.fill();
      c.fillStyle = R.perfect ? '#1F8A3B' : '#8A6400';
      c.fillText(s, 0, 0.2);
      c.restore();
    }
    const be = easeB((e - AEND + 250) / 300);
    if (be > 0) {
      btns(S, W).forEach(b => {
        const hit = S.endHit && S.endHit.k === b.k && now - S.endHit.t < 200,
          sq = hit ? 0.94 : 1,
          yy = b.y + (1 - Math.min(1, be)) * 6;
        c.save();
        c.translate(b.x, yy);
        c.scale(sq, sq * Math.min(1.05, be));
        c.fillStyle = b.big ? mainColor('#A82862') : '#CFC8B8';
        c.beginPath();
        c.roundRect(-b.w / 2, -b.h / 2 + 1, b.w, b.h, b.h / 2);
        c.fill();
        c.fillStyle = b.big ? mainColor('#D93A80') : '#fff';
        c.strokeStyle = HUDT.ink;
        c.lineWidth = 0.6;
        c.beginPath();
        c.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, b.h / 2);
        c.fill();
        c.stroke();
        c.font = dnF(b.big ? 3.8 : 2.9, 900);
        c.fillStyle = b.big ? '#fff' : HUDT.ink;
        c.fillText(b.s + (b.k === 'next' ? '  ▶' : ''), 0, 0.2);
        c.restore();
      });
    }
    c.restore();
    if (window.GameArt && GameArt.dn_host_wave && W - cw > 60)
      hostAt(c, st ? 'cash' : 'worry', x0 - 14, 98, st ? 30 : 24);
  };
  const pbtns = (S, W) => {
    const cx = W / 2,
      h = bh(S),
      g = h - 11.5;
    return [
      { k: 'resume', s: 'RESUME', x: cx, y: 43, w: 60, h, big: 1 },
      { k: 'restart', s: 'RESTART', x: cx - 17, y: 59 + g, w: 30, h },
      { k: 'quit', s: 'QUIT', x: cx + 17, y: 59 + g, w: 30, h },
    ];
  };
  const pcard = (c, S, W, t) => {
    const e = performance.now() - S.pauseAt,
      now = performance.now();
    c.fillStyle = 'rgba(20,14,26,' + 0.6 * easeO(e / 200) + ')';
    c.fillRect(-60, 0, W + 120, 100);
    const ce = easeB(e / 300);
    c.save();
    c.translate(W / 2, 48);
    c.scale(0.85 + 0.15 * ce, 0.85 + 0.15 * ce);
    c.translate(-W / 2, -48);
    panel(c, W / 2 - 40, 18, 80, 52 + (bh(S) - 11.5) * 1.6, 5);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = dnF(6, 900);
    c.fillStyle = HUDT.ink;
    c.fillText('PAUSED', W / 2, 28);
    pbtns(S, W).forEach(b => {
      const hit = S.endHit && S.endHit.k === b.k && now - S.endHit.t < 200,
        sq = hit ? 0.94 : 1;
      c.save();
      c.translate(b.x, b.y);
      c.scale(sq, sq);
      c.fillStyle = b.big ? mainColor('#A82862') : '#CFC8B8';
      c.beginPath();
      c.roundRect(-b.w / 2, -b.h / 2 + 1, b.w, b.h, b.h / 2);
      c.fill();
      c.fillStyle = b.big ? mainColor('#D93A80') : '#fff';
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.6;
      c.beginPath();
      c.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, b.h / 2);
      c.fill();
      c.stroke();
      c.font = dnF(b.big ? 3.8 : 3, 900);
      c.fillStyle = b.big ? '#fff' : HUDT.ink;
      c.fillText(b.s, 0, 0.2);
      c.restore();
    });
    c.restore();
  };
  window.dinerOverlay = (c, S, W, t) => {
    if (S.exH && (S.phase !== 'play' || S.over)) {
      c.fillStyle = 'rgba(20,14,26,.6)';
      c.fillRect(-60, 100, W + 120, S.exH + 1);
    }
    const mb = document.querySelector('.cpmenu');
    if (mb) {
      const hide = S.phase === 'end' || S.phase === 'pause' || S.phase === 'intro';
      if (mb.style.visibility !== (hide ? 'hidden' : '')) mb.style.visibility = hide ? 'hidden' : '';
    }
    if (S.phase === 'end') return card(c, S, W, t);
    if (S.phase === 'pause') return pcard(c, S, W, t);
    if (S.phase === 'intro') {
      S.cardAt = S.cardAt || performance.now();
      const e = performance.now() - S.cardAt;
      if (e < 420) {
        const k = 0.9 + 0.1 * easeB(e / 380);
        c.save();
        c.globalAlpha = Math.min(1, 0.3 + e / 150);
        c.translate(W / 2, 50);
        c.scale(k, k);
        c.translate(-W / 2, -50);
        ov0(c, S, W, t);
        c.restore();
        return;
      }
    }
    return ov0(c, S, W, t);
  };
  /* the menu button pauses the shift instead of throwing it away */
  {
    const GD = G.diner,
      a0 = GD.act;
    GD.act = async function (a, t, g) {
      const S = ARS && ARS.dn && ARS.S;
      if (/^diner-(go|lvl|rest|levels|back|solo|co|buy)$/.test(a)) {
        gnFx('tick', { pitch: a === 'diner-go' ? 1.2 : 1 });
      }
      if ((a === 'diner-solo' || a === 'diner-co') && !window.dinerWarmed) {
        window.dinerWarmed = 1;
        const wf = () => {
          try {
            if (ARS && ARS.S) return;
            const w = innerWidth,
              h = innerHeight,
              k = w / 100,
              cv = document.createElement('canvas');
            cv.width = w;
            cv.height = h;
            const c = cv.getContext('2d'),
              S0 = { W: 100, H: h / k, rnd: () => 0.5, score: 0, t: 0, over: false, fx: [] };
            D.init(S0, 1, { mode: 'solo', role: 'host', lv: 0 });
            S0.t0 = performance.now();
            for (let i = 0; i < 2; i++) {
              c.setTransform(k, 0, 0, k, 0, 0);
              D.draw(c, S0, performance.now());
            }
          } catch (e) {
            report(e);
          }
        };
        (window.requestIdleCallback || (f => setTimeout(f, 300)))(wf, { timeout: 900 });
      }
      if (a === 'diner-quit' && S && S.phase === 'play' && !S.over && !S.net && !(t && t.dataset && t.dataset.force)) {
        S.phase = 'pause';
        S.pauseAt = performance.now();
        S.drag = null;
        gnFx('tick');
        return;
      }
      return a0.call(this, a, t, g);
    };
  }
  /* a bigger menu button (44 px) */
  {
    const h0 = window.dinerHud;
    window.dinerHud = (c, S, L, W, t) => {
      h0(c, S, L, W, t);
      const b = document.querySelector('.cpmenu');
      if (b && b.style.width !== '44px') {
        b.style.width = '44px';
        b.style.height = '44px';
      }
    };
  }
  /* groups walk from the line to their table instead of popping into the chairs */
  window.dinerWalkIn = (c, S, T, i, x, y, t, draw0) => {
    const ne = T.no ? (performance.now() - T.no) / 260 : 2,
      draw =
        ne < 1
          ? T2 => {
              c.save();
              c.translate(Math.sin(ne * Math.PI * 5) * 1.3 * (1 - ne), 0);
              draw0(T2);
              c.restore();
            }
          : draw0;
    const w = T.wi,
      e = w ? (performance.now() - w.t) / 420 : 2;
    if (e >= 1 || !T.c) {
      if (w && e >= 1) T.wi = null;
      return draw(T);
    }
    draw(Object.assign({}, T, { c: null, st: 'free' }));
    const cu = T.c,
      ty = tyOf(cu),
      k = easeO(e),
      px = w.x + (x - w.x) * k,
      py = w.y + (y + 3.5 - w.y) * k,
      bob = Math.abs(Math.sin(e * Math.PI * 3)) * 1.2;
    for (let j = cu.n - 1; j >= 0; j--)
      spr(
        c,
        'dn_t' + ty.stand + cu.cols[j],
        px + (j - (cu.n - 1) / 2) * 4.4 * (1 - k * 0.4),
        py - bob - (j % 2) * 1.1,
        6.6,
        0,
        j % 2 === 1,
      );
  };
}
/* screen shake: shake the game itself when it fills the screen, so the picture never jumps to the side */
const dnImpact = k => {
  const cv = document.getElementById('arccv');
  gnImpact(k, cv && cv.style.position === 'fixed' ? cv : undefined);
};
/* level select: every control at least 44 px tall */
(() => {
  if (document.getElementById('dn44')) return;
  const st = document.createElement('style');
  st.id = 'dn44';
  st.textContent =
    '#view [data-act="diner-back"],#view [data-act="diner-buy"],#view [data-act="diner-rest"],#view [data-act="diner-levels"]{min-height:44px;min-width:44px}@keyframes dnNo{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}#view .dnno{animation:dnNo .18s ease-out 2}';
  (document.head || document.documentElement).appendChild(st);
  document.addEventListener(
    'pointerdown',
    e => {
      const b = e.target && e.target.closest && e.target.closest('#view button[disabled][data-act^="diner-"]');
      if (!b) return;
      gnFx('tok', { vol: 0.3, pitch: 0.6 });
      b.classList.remove('dnno');
      void b.offsetWidth;
      b.classList.add('dnno');
      setTimeout(() => b.classList.remove('dnno'), 400);
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    const S = ARS && ARS.dn && ARS.S;
    if (S && S.phase === 'play' && !S.over && !S.net) {
      S.phase = 'pause';
      S.pauseAt = performance.now();
      S.drag = null;
    }
  });
})();

/*
 * Diner Dash: double-tap a table to take the tip and clear it, a coffee maker instead of
 * milkshakes, upgrades and styles between levels
 */
