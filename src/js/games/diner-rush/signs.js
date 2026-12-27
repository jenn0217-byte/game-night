/* Diner Rush: the signs, the clock and the cards on top of the room */
/* Diner Dash design and interface passes */
const HUDT = {
  ink: '#2A2035',
  gold: '#FFD21F',
  chalk: '#2F3B36',
  chalkTx: '#EAF6EE',
  mint: '#8FE3F0',
  red: '#E5322B',
  green: '#3DB65A',
};
const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const star5 = (c, x, y, r, fill, stroke, lw) => {
  c.beginPath();
  for (let j = 0; j < 10; j++) {
    const q = j % 2 ? r * 0.45 : r,
      a = -Math.PI / 2 + (j * Math.PI) / 5;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw || 0.35;
    c.stroke();
  }
};
/* where a queued job points, so the player sees her plan on the room itself */
const qSpot = (S, L, q) =>
  q.k === 'tab'
    ? [L.tab[q.i][0] - 9.5, L.tab[q.i][1] - 21]
    : q.k === 'clip'
      ? [L.clip[0] + 6, L.clip[1] - 13]
      : q.k === 'tub'
        ? [L.tub[0] + 8, L.tub[1] - 17]
        : q.k === 'pod'
          ? [L.pod[0] + 5, L.pod[1] - 13]
          : q.k === 'drink'
            ? [L.x1 - 1.5, L.K - 20]
            : q.k === 'pass'
              ? [L.pass[q.j][0] - 5, L.pass[q.j][1] - 6]
              : q.k === 'hc'
                ? [L.W * 0.255 + 5, 57]
                : q.k === 'mop'
                  ? (() => {
                      const s = S.spill.find(s => s.id === q.i);
                      return s ? [s.x, s.y - 4] : null;
                    })()
                  : null;
window.dinerQueue = (c, S, L) => {
  try {
    S.fl.forEach(F => {
      if (F.walk) return;
      const fy = F.y * S.H;
      L.tab.forEach(([tx, ty], i) => {
        if (Math.abs(F.x - tx) < 8 && Math.abs(fy - (ty + 2.5)) < 4) {
          const bx = F.x + 8.5,
            by = fy - 21;
          c.save();
          c.translate(bx, by);
          c.rotate(0.12);
          c.fillStyle = 'rgba(0,0,0,.25)';
          c.beginPath();
          c.roundRect(-2.9, -3.1, 6.4, 7, 0.8);
          c.fill();
          c.fillStyle = '#FFE14A';
          c.strokeStyle = '#2A2035';
          c.lineWidth = 0.45;
          c.beginPath();
          c.roundRect(-3.2, -3.5, 6.4, 7, 0.8);
          c.fill();
          c.stroke();
          c.font = dnF(4.8, 900);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#2A2035';
          c.fillText(String(i + 1), 0, 0.1);
          c.restore();
        }
      });
    });
  } catch (e) {
    report(e);
  }
  const F = S.fl[S.meI];
  if (!F) return;
  F.q.forEach((q, k) => {
    const p = qSpot(S, L, q);
    if (!p) return;
    const r = k ? 2.1 : 2.5;
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.arc(p[0] + 0.3, p[1] + 0.5, r, 0, 7);
    c.fill();
    c.fillStyle = k ? '#fff' : HUDT.gold;
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.45;
    c.beginPath();
    c.arc(p[0], p[1], r, 0, 7);
    c.fill();
    c.stroke();
    c.font = dnF(k ? 2.5 : 3, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = HUDT.ink;
    c.fillText(String(k + 1), p[0], p[1] + 0.15);
  });
};
/* a soft pulsing ring on the thing your hands are full for */
window.dinerGlow = (c, S, L, t) => {
  const F = S.fl[S.meI];
  if (!F || S.phase !== 'play') return;
  const a = 0.55 + 0.35 * Math.sin(t / 180),
    ring = (x, y, rx, ry) => {
      c.strokeStyle = 'rgba(255,210,31,' + a + ')';
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, 7);
      c.stroke();
    };
  if (F.order.length && !F.q.some(q => q.k === 'clip')) ring(L.clip[0], L.clip[1] - 6, 8, 9);
  if (F.dish && !F.q.some(q => q.k === 'tub')) ring(L.tub[0], L.tub[1] - 8, 12, 10);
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
window.dinerHud = (c, S, L, W, t) => {
  const cf = S.cfg || {},
    lv = cf.goal != null,
    px = W - 45,
    sc = S.score;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  /* tip jar + chalkboard */
  spr(c, 'dn_jar', px - 5.5, 15, 9.5);
  c.fillStyle = '#5A4634';
  c.strokeStyle = HUDT.ink;
  c.lineWidth = 0.5;
  c.beginPath();
  c.roundRect(px, 1.5, 29, 15, 1.8);
  c.fill();
  c.stroke();
  c.fillStyle = HUDT.chalk;
  c.beginPath();
  c.roundRect(px + 1.3, 2.8, 26.4, 12.4, 1.1);
  c.fill();
  if (lv) {
    const st = starsOf(cf, sc),
      nx = st === 0 ? cf.goal : st === 1 ? cf.g2 : st === 2 ? cf.expert : null,
      bx = px + 3.2,
      bw = 22.6,
      by = 11.2,
      fr = Math.min(1, sc / cf.expert);
    c.font = dnF(5.4, 900);
    c.fillStyle = '#FFE14A';
    c.fillText(dinerWithCommas(sc), px + 14.5, 6.4);
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.beginPath();
    c.roundRect(bx, by - 0.9, bw, 1.8, 0.9);
    c.fill();
    if (fr > 0) {
      c.fillStyle = st >= 3 ? '#7CFF8A' : '#FFD21F';
      c.beginPath();
      c.roundRect(bx, by - 0.9, Math.max(1.8, bw * fr), 1.8, 0.9);
      c.fill();
    }
    [cf.goal, cf.g2, cf.expert].forEach((g, k) => {
      const x = bx + (bw * g) / cf.expert,
        on = sc >= g,
        pop = on && S.flash && S.goalHit === k + 1 ? Math.max(0, 1 - (performance.now() - S.flash) / 500) : 0;
      star5(c, x, by, 1.9 + pop * 1.6, on ? HUDT.gold : '#56645C', on ? HUDT.ink : 'rgba(255,255,255,.35)', 0.3);
    });
    c.font = dnF(2.45, 900);
    c.fillStyle = HUDT.mint;
    c.fillText(nx ? 'NEXT STAR ' + dinerWithCommas(nx) : 'ALL 3 STARS!', px + 14.5, 14);
  } else {
    c.font = dnF(2.5, 900);
    c.fillStyle = HUDT.mint;
    c.fillText(dinerGoal(S), px + 14.5, 5.8);
    c.font = dnF(5, 900);
    c.fillStyle = '#FFE14A';
    c.fillText(String(sc), px + 14.5, 10.8);
  }
  /* strikes (walk-outs) under the board; in the match game these are the three lives */
  {
    const n = S.stars == null ? 3 : S.stars;
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.3;
    c.beginPath();
    c.roundRect(px - 0.6, 17, 29.4, 5.2, 2.6);
    c.fill();
    c.stroke();
    c.font = dnF(2.3, 900);
    c.textAlign = 'left';
    c.fillStyle = HUDT.ink;
    c.fillText('WALK-OUTS', px + 1.2, 19.7);
    c.textAlign = 'center';
    for (let k = 0; k < 3; k++) {
      const x = px + 18.8 + k * 4.1,
        y = 19.6,
        lost = k < 3 - n;
      c.fillStyle = lost ? HUDT.red : '#fff';
      c.strokeStyle = HUDT.ink;
      c.lineWidth = 0.4;
      c.beginPath();
      c.arc(x, y, 1.9, 0, 7);
      c.fill();
      c.stroke();
      if (lost) {
        c.strokeStyle = '#fff';
        c.lineWidth = 0.6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x - 0.85, y - 0.85);
        c.lineTo(x + 0.85, y + 0.85);
        c.moveTo(x + 0.85, y - 0.85);
        c.lineTo(x - 0.85, y + 0.85);
        c.stroke();
      }
    }
  }
  /* level note */
  c.save();
  c.translate(8, 7.6);
  c.rotate(-0.06);
  c.fillStyle = '#FFF2A8';
  c.strokeStyle = HUDT.ink;
  c.lineWidth = 0.4;
  c.beginPath();
  c.roundRect(-5.6, -5.6, 11.2, 11.4, 0.8);
  c.fill();
  c.stroke();
  c.fillStyle = HUDT.red;
  c.beginPath();
  c.arc(0, -5.2, 0.9, 0, 7);
  c.fill();
  c.fillStyle = HUDT.ink;
  c.font = dnF(2.35, 900);
  c.fillText('LEVEL', 0, -2.5);
  c.font = dnF(5, 900);
  c.fillText(String(S.lvl || 1), 0, 2.2);
  c.restore();
  /* round clock: fills orange as the shift runs out, time under it */
  {
    if (!S._ofT) {
      S._ofT = t - 700;
      S._of = S._of || 0;
    } else if (t - S._ofT > 1000) {
      S._ofT = t;
      try {
        const cv = c.canvas,
          r = cv.getBoundingClientRect();
        S._of = geo(S).rot ? Math.max(0, (r.bottom - innerHeight) / (cv.clientWidth / 100)) : 0;
      } catch (_) {
        S._of = 0;
      }
    }
    const fr = Math.min(1, S.t / S.T),
      cx = W - 8.6 - (S._of || 0),
      cy = 8.4,
      r = 6.6,
      left = Math.max(0, Math.ceil(S.T - S.t)),
      hot = left <= 15 && left > 0,
      s = hot ? 1 + 0.06 * Math.sin(t / 90) : 1;
    c.save();
    c.translate(cx, cy);
    c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.arc(0.4, 0.8, r + 0.6, 0, 7);
    c.fill();
    c.fillStyle = '#F7F3EA';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.6;
    c.beginPath();
    c.arc(0, 0, r + 0.6, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = hot ? HUDT.red : '#F3A93B';
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r - 0.5, -Math.PI / 2, -Math.PI / 2 + fr * Math.PI * 2);
    c.closePath();
    c.fill();
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.35;
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      c.beginPath();
      c.moveTo(Math.cos(a) * (r - 0.2), Math.sin(a) * (r - 0.2));
      c.lineTo(Math.cos(a) * (r - 1.2), Math.sin(a) * (r - 1.2));
      c.stroke();
    }
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.7;
    c.lineCap = 'round';
    const ha = -Math.PI / 2 + fr * Math.PI * 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.cos(ha) * (r - 1.6), Math.sin(ha) * (r - 1.6));
    c.stroke();
    c.fillStyle = HUDT.ink;
    c.beginPath();
    c.arc(0, 0, 0.8, 0, 7);
    c.fill();
    c.restore();
    c.fillStyle = '#fff';
    c.strokeStyle = HUDT.ink;
    c.lineWidth = 0.4;
    c.beginPath();
    c.roundRect(cx - 6.4, cy + 8.2, 12.8, 5.4, 2.7);
    c.fill();
    c.stroke();
    c.font = dnF(3, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = hot ? HUDT.red : HUDT.ink;
    c.fillText(left > 0 ? fmtT(left) : ((c.font = dnF(2.5, 900)), 'CLOSED'), cx, cy + 11);
  }
  /* the stop button lives in the bottom-left corner in both phone positions */
  {
    const b = document.querySelector('.cpmenu');
    if (b && b.style.position !== 'fixed' && b.dataset.dn !== '1') {
      b.dataset.dn = '1';
      b.style.left = '6px';
      b.style.top = '6px';
      b.style.transform = 'rotate(90deg)';
    }
  }
};
/* signs on the things you tap, a ripple where you tapped */
{
  const od = D.down;
  D.down = function (S, p0) {
    try {
      const p = toL(S, p0);
      (S.rip = S.rip || []).push({ x: p.x, y: p.y, t: performance.now() });
      if (S.rip.length > 6) S.rip.shift();
    } catch (e) {
      report(e);
    }
    return od.call(this, S, p0);
  };
}
const __plW = new Map();
const plaque = (c, s, x, y) => {
  c.font = dnF(2.75, 900);
  let w = __plW.get(s);
  if (w === undefined) {
    w = c.measureText(s).width + 3;
    __plW.set(s, w);
  }
  c.fillStyle = 'rgba(255,255,255,.96)';
  c.strokeStyle = HUDT.ink;
  c.lineWidth = 0.35;
  c.beginPath();
  c.roundRect(x - w / 2, y - 2.45, w, 4.9, 1.3);
  c.fill();
  c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = HUDT.ink;
  c.fillText(s, x, y + 0.1);
};
window.dinerSigns = (c, S, L, t) => {
  const K = L.K;
  plaque(c, 'ORDERS', L.clip[0], K - 4.1);
  plaque(c, 'PICK UP', (L.pass[0][0] + L.pass[2][0]) / 2, K - 4.1);
  plaque(c, 'COFFEE', L.x1 - 6, K - 4.1);
  plaque(c, 'DISHES', L.tub[0], L.tub[1] - 8.7);
  if (S.cfg && S.cfg.baby) plaque(c, 'HIGH CHAIRS', L.W * 0.255, 68.6);
  (S.rip || []).forEach(r => {
    const e = (performance.now() - r.t) / 380;
    if (e > 1) return;
    c.strokeStyle = 'rgba(255,190,40,' + 0.95 * (1 - e) + ')';
    c.lineWidth = 1.2 * (1 - e) + 0.3;
    c.beginPath();
    c.arc(r.x, r.y, 2 + e * 6, 0, 7);
    c.stroke();
    c.strokeStyle = 'rgba(42,32,53,' + 0.35 * (1 - e) + ')';
    c.lineWidth = 0.3;
    c.beginPath();
    c.arc(r.x, r.y, 2.6 + e * 6, 0, 7);
    c.stroke();
  });
};
/* the level card and the end card are real panels now */
const panel = (c, x, y, w, h, r, fill) => {
  c.fillStyle = 'rgba(0,0,0,.28)';
  c.beginPath();
  c.roundRect(x + 0.9, y + 1.6, w, h, r);
  c.fill();
  c.fillStyle = fill || '#FFF9EC';
  c.strokeStyle = HUDT.ink;
  c.lineWidth = 0.7;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
  c.stroke();
};
const dnCard = (c, S, W, t, hint) => {
  const cf = S.cfg || {},
    R = REST[cf.r || 0],
    nw = NEWS[cf.lv],
    cw = Math.min(W - 20, 132),
    ch = nw ? 80 : cf.kind ? 66 : 58,
    cx = W / 2,
    x0 = cx - cw / 2,
    y0 = (100 - ch) / 2,
    band = R.stripe || '#D7262E';
  c.fillStyle = 'rgba(20,14,26,.6)';
  c.fillRect(-60, 0, W + 120, 100);
  panel(c, x0, y0, cw, ch, 5);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.save();
  c.beginPath();
  c.roundRect(x0, y0, cw, ch, 5);
  c.clip();
  c.fillStyle = band;
  c.fillRect(x0, y0, cw, 12.5);
  c.fillStyle = 'rgba(255,255,255,.14)';
  for (let x = x0; x < x0 + cw; x += 6) c.fillRect(x, y0, 3, 12.5);
  c.restore();
  c.strokeStyle = HUDT.ink;
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(x0, y0 + 12.5);
  c.lineTo(x0 + cw, y0 + 12.5);
  c.stroke();
  c.font = dnF(3.6, 900);
  c.fillStyle = '#fff';
  c.lineWidth = 0.9;
  c.strokeStyle = 'rgba(0,0,0,.35)';
  const nm = R.name.toUpperCase() + (cf.co ? '  ·  TOGETHER' : '');
  c.strokeText(nm, cx, y0 + 6.5);
  c.fillText(nm, cx, y0 + 6.5);
  c.font = dnF(9.5, 900);
  c.fillStyle = HUDT.ink;
  c.fillText('LEVEL ' + ((cf.k || 0) + 1), cx, y0 + 22.5);
  if (cf.kind) {
    const s =
      cf.kind === 'fin'
        ? 'FINALE  ·  THE BIGGEST SHIFT'
        : cf.kind === 'rush'
          ? 'RUSH HOUR  ·  SHORT AND BUSY'
          : 'GRAND NIGHT  ·  A LONG, BIG SHIFT';
    c.font = dnF(2.5, 900);
    const w = c.measureText(s).width + 5;
    c.fillStyle = cf.kind === 'rush' ? '#E5322B' : '#7A3FC4';
    c.beginPath();
    c.roundRect(cx - w / 2, y0 + 28.2, w, 4.6, 2.3);
    c.fill();
    c.fillStyle = '#fff';
    c.fillText(s, cx, y0 + 30.6);
  }
  const gy = y0 + (cf.kind ? 35 : 31.5);
  [cf.goal, cf.g2, cf.expert].forEach((g, k) => {
    const x = cx + (k - 1) * 36;
    c.fillStyle = '#fff';
    c.strokeStyle = '#D9CDB0';
    c.lineWidth = 0.5;
    c.beginPath();
    c.roundRect(x - 16, gy, 32, 13, 3);
    c.fill();
    c.stroke();
    for (let j = 0; j < 3; j++)
      star5(c, x + (j - 1) * 5, gy + 4.2, 2.1, j <= k ? HUDT.gold : '#E6E0D0', j <= k ? HUDT.ink : null, 0.3);
    c.font = dnF(4.2, 900);
    c.fillStyle = HUDT.ink;
    c.fillText(g.toLocaleString(), x, gy + 9.6);
  });
  if (nw) {
    const ny = gy + 16;
    c.fillStyle = '#FFF1B8';
    c.strokeStyle = '#E7B84B';
    c.lineWidth = 0.5;
    c.beginPath();
    c.roundRect(x0 + 6, ny, cw - 12, 12.5, 3);
    c.fill();
    c.stroke();
    c.fillStyle = HUDT.red;
    c.beginPath();
    c.roundRect(x0 + 9, ny - 1.8, 11, 4, 2);
    c.fill();
    c.font = dnF(2.3, 900);
    c.fillStyle = '#fff';
    c.fillText('NEW', x0 + 14.5, ny + 0.3);
    c.font = dnF(2.9, 900);
    c.fillStyle = HUDT.ink;
    const lines = [];
    {
      const ws = nw.split(' ');
      let ln = '';
      ws.forEach(w => {
        const q = ln ? ln + ' ' + w : w;
        if (c.measureText(q).width > cw - 22 && ln) {
          lines.push(ln);
          ln = w;
        } else ln = q;
      });
      if (ln) lines.push(ln);
    }
    lines
      .slice(0, 2)
      .forEach((ln, i) => c.fillText(ln, cx, ny + 6.6 + (i - (Math.min(2, lines.length) - 1) / 2) * 3.9));
  }
  const bw = Math.min(cw - 14, c.measureText('').width + (hint.length > 16 ? 104 : 64)),
    by = y0 + ch - 11.5,
    p = 1 + 0.025 * Math.sin(t / 240);
  c.save();
  c.translate(cx, by + 4);
  c.scale(p, p);
  /* dnstart: Lavi Ink, no yellow buttons */ c.fillStyle = '#15171F';
  c.beginPath();
  c.roundRect(-bw / 2, -3.3, bw, 8.4, 4.2);
  c.fill();
  c.fillStyle = '#2A2D3A';
  c.beginPath();
  c.roundRect(-bw / 2, -4.2, bw, 8.4, 4.2);
  c.fill();
  c.font = dnF(hint.length > 26 ? 2.7 : 3.4, 900);
  c.fillStyle = '#fff';
  c.fillText(hint, 0, 0.1);
  c.restore();
};
const dnEnd = (c, S, W, t) => {
  const cf = S.cfg,
    st = starsOf(cf, S.score),
    cw = 110,
    ch = 46,
    x0 = W / 2 - cw / 2,
    y0 = 27;
  c.fillStyle = 'rgba(20,14,26,.6)';
  c.fillRect(-60, 0, W + 120, 100);
  panel(c, x0, y0, cw, ch, 5);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = dnF(6.4, 900);
  c.fillStyle = st ? '#1F8A3B' : HUDT.red;
  c.fillText(
    st === 3
      ? S.left
        ? 'THREE STARS!'
        : 'PERFECT SHIFT!'
      : st
        ? 'LEVEL COMPLETE!'
        : S.score >= ((S.cfg && S.cfg.goal) || 0) * 0.75
          ? 'SO CLOSE!'
          : 'SHIFT OVER',
    W / 2,
    y0 + 11,
  );
  for (let k = 0; k < 3; k++) star5(c, W / 2 + (k - 1) * 15, y0 + 25, 6, k < st ? HUDT.gold : '#E6E0D0', HUDT.ink, 0.5);
  c.font = dnF(4, 900);
  c.fillStyle = HUDT.ink;
  c.fillText(S.score.toLocaleString(), W / 2, y0 + 38.5);
};
/* menus */
const UPICO = {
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
const wkF5 = n => {
  if (typeof ava !== 'function') return n > 1 ? '👯' : '🍽️';
  const o = me === 'p2' ? 'p1' : 'p2';
  return `<span class="wk5f"><i>${ava(me)}</i>${n > 1 ? `<i>${ava(o)}</i>` : ''}</span>`;
};
const homeCard = () => {
  const P = dnProg(),
    tot = m => Object.values((P[m] || {}).s || {}).reduce((a, b) => a + b, 0),
    pill = n =>
      `<span style="background:#FFF5CC;border-radius:99px;padding:3px 9px;font-weight:900;font-size:.8rem;white-space:nowrap">★ ${n}</span>`;
  return `<div style="width:100%;margin:6px 0 4px">${tile('diner-solo', wkF5(1), 'On my own', '60 levels in 5 restaurants', pill(tot('solo') + ' / 180'))}${tile('diner-co', wkF5(2), 'Together', 'One diner, two waitresses, live', pill(tot('co') + ' / 180'))}</div><div style="font-weight:900;font-size:.72rem;letter-spacing:.08em;color:#7A7688;text-transform:uppercase;margin:8px 0 6px">Or a quick match</div><p style="margin:0 0 8px">You each play the same 2 minute shift. Higher score wins.</p>`;
};
const picker2 = mode => {
  const P = dnProg(),
    M = P[mode] || { u: 0, b: {} },
    S_ = M.s || {},
    u = Math.min(NLV - 1, M.u || 0),
    up = P.up || {},
    coins = P.coins || 0,
    tot = Object.values(S_).reduce((a, b) => a + b, 0),
    cr = Math.floor(u / 10),
    openR = DNUI.open == null ? cr : DNUI.open;
  let h = `<h3 style="margin-bottom:2px">${mode === 'co' ? 'Play together' : 'Play on my own'}</h3><p style="margin:0 0 10px">${stars3(3)} <b>${tot}</b> of ${NLV * 3}${(P.streak || 0) > 1 ? ` &nbsp;·&nbsp; 🔥 ${P.streak} perfect in a row` : ''}</p>
  <button class="btn arcplay" style="width:100%" data-act="diner-go" data-l="${u}"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>${u ? 'Continue' : 'Start'} &nbsp;·&nbsp; ${esc(REST[cr].name)} ${(u % 10) + 1}</button>${mode === 'co' ? '<p style="margin:8px 0 0"><small>The level starts when you are both in.</small></p>' : ''}`;
  REST.forEach((R, r) => {
    const unl = u >= r * 10,
      rs = dinerRestaurantStars(S_, r),
      isOpen = unl && r === openR,
      col = R.pat === 'diamond' ? R.cf : R.stripe || '#D7262E';
    h += `<div style="width:100%;border:2px solid ${unl ? '#2A2035' : '#D8D5DF'};border-radius:16px;margin-top:10px;overflow:hidden;background:#fff"><button ${unl ? '' : 'disabled'} data-act="diner-rest" data-r="${r}" style="display:flex;align-items:center;gap:10px;width:100%;border:0;background:${unl ? col : '#F1EFF5'};color:${unl ? '#fff' : '#9A96A8'};padding:10px 12px;font:inherit;font-weight:900;text-align:left;cursor:${unl ? 'pointer' : 'default'}"><span style="flex:1">${r + 1}. ${esc(R.name)}</span><span style="background:rgba(255,255,255,${unl ? 0.92 : 0.6});color:#2A2035;border-radius:99px;padding:2px 9px;font-size:.8rem">${unl ? (rs === 36 ? '🏆 ' : '★ ') + rs + ' / 36' : '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor"/><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg> Finish ' + esc(REST[r - 1].name)}</span>${unl ? `<span>${isOpen ? '▾' : '▸'}</span>` : ''}</button>`;
    if (isOpen) {
      h += `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:7px;padding:10px">`;
      for (let k = 0; k < 12; k++) {
        const n = dinerLevelNumber(r, k),
          open = dinerIsOpen(S_, u, n),
          st = S_[n] || 0,
          cur = n === u && !st,
          sp =
            k === 11
              ? '<span aria-hidden="true">👑</span>'
              : k === 4 || k === 10
                ? '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="#F5A300" stroke="#2A2035" stroke-width="1" stroke-linejoin="round"/></svg>'
                : k === 9
                  ? '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><path d="M11 2a6 6 0 104 9A5 5 0 0111 2z" fill="#7A3FC4" stroke="#2A2035" stroke-width="1"/></svg>'
                  : '';
        h += `<button ${open ? '' : 'disabled'} data-act="diner-go" data-l="${n}" aria-label="Level ${k + 1}${st ? ', ' + st + ' stars' : open ? '' : ', locked'}" style="position:relative;aspect-ratio:1;border-radius:14px;border:2px solid ${open ? '#2A2035' : '#E4E1EA'};background:${cur ? '#FFD400' : st === 3 ? '#FFF1B8' : open ? '#fff' : '#F6F5F9'};color:${open ? '#2A2035' : '#B5B1C2'};font-weight:900;font-size:1.1rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:${open ? 'pointer' : 'default'};padding:0;${cur ? 'box-shadow:0 3px 0 #2A2035;' : ''}"><span>${open ? k + 1 : '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor"/><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>'}</span>${open ? `<small style="font-size:.62rem;line-height:1">${stars3(st)}</small>` : ''}${sp && open ? `<span style="position:absolute;top:-7px;right:-5px;font-size:.8rem">${sp}</span>` : ''}</button>`;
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
    h += `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;${i ? 'border-top:1px solid #E4E1EA;' : ''}text-align:left;background:#fff"><span style="font-size:1.3rem">${UPICO[k] || '⭐'}</span><span style="flex:1;min-width:0"><b>${nm}</b> <span style="letter-spacing:1px;color:#2A2035">${'●'.repeat(lv)}<span style="color:#D8D5DF">${'●'.repeat(mx - lv)}</span></span><small style="display:block;color:#6C6A78;font-weight:700">${ds}</small></span>${full ? '<span style="font-weight:900;color:#1F8A3B">Max</span>' : `<button ${can ? '' : 'disabled'} data-act="diner-buy" data-u="${k}" aria-label="Buy ${nm} for ${cost} tips" style="border:2px solid ${can ? '#2A2035' : '#D8D5DF'};border-radius:99px;background:${can ? '#FFD400' : '#F6F5F9'};color:${can ? '#2A2035' : '#9A96A8'};font:inherit;font-weight:900;padding:6px 12px;min-width:74px;cursor:${can ? 'pointer' : 'default'}">${cost.toLocaleString()}</button>`}</div>`;
  });
  return h + `</div><button class="link" data-act="diner-back" style="margin-top:16px">Back</button>`;
};
window.dinerMenu = { homeCard, picker: picker2 };

/* result screen in the same style, with a bar to the next star */
const resultCard2 = () => {
  const R = DNUI.res,
    nx = dinerNextLevel(R.lv),
    open = nx != null && dinerOpen(R.mode, nx),
    need = R.st === 0 ? R.goal : R.st === 1 ? R.g2 : R.st === 2 ? R.expert : null,
    fr = Math.min(1, R.score / R.expert),
    col = REST[dinerRoomOf(R.lv)],
    band = col.pat === 'diamond' ? col.cf : col.stripe || '#D7262E';
  const mark = (g, k) =>
    `<span style="position:absolute;left:${((g / R.expert) * 100).toFixed(1)}%;top:50%;transform:translate(-50%,-50%);font-size:1.7rem;line-height:1;color:${R.score >= g ? '#F5B800' : '#BDB8CC'};-webkit-text-stroke:1.5px #fff;paint-order:stroke fill">★</span>`;
  let h = `<div style="margin:-6px -6px 10px;background:${band};color:#fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;width:calc(100% + 12px)">${esc(col.name)} · Level ${dinerNumberInRoom(R.lv) + 1}</div>
  <h3 style="margin:4px 0 0">${R.st === 3 ? (R.left ? 'Three stars!' : 'Perfect shift!') : R.st ? 'Level complete!' : 'So close!'}</h3><div style="margin:0 0 2px">${stars3(R.st, '3.2rem')}</div>
  <div style="font-weight:900;font-size:2.6rem;line-height:1.05">${R.score.toLocaleString()}</div>${R.score > R.best && R.best ? '<div style="display:inline-block;background:#E6F8EA;color:#1F8A3B;border-radius:99px;padding:2px 10px;font-weight:900;font-size:.8rem;margin-top:4px">New best</div>' : ''}
  <div style="position:relative;height:12px;border-radius:99px;background:#EFEDF4;margin:18px 6px 8px;width:calc(100% - 12px)"><div style="height:100%;width:${(fr * 100).toFixed(1)}%;border-radius:99px;background:${R.st === 3 ? '#3DB65A' : '#FFD400'}"></div>${[R.goal, R.g2, R.expert].map(mark).join('')}</div>
  <p style="margin:0 0 12px">${need ? `<b>${(need - R.score).toLocaleString()}</b> more for ${R.st ? 'the next star' : 'the first star'}` : 'All three stars. Nothing left to prove here.'}</p>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:0 0 10px;width:100%">
    <div style="background:#F1EFF5;border-radius:12px;padding:8px 4px"><small>Served</small><br><b>${R.served}</b></div>
    <div style="background:${R.left ? '#FDECEC' : '#E6F8EA'};border-radius:12px;padding:8px 4px"><small>Walked out</small><br><b>${R.left}</b></div>
    <div style="background:#FFF5CC;border-radius:12px;padding:8px 4px"><small>Tip jar</small><br><b>+${R.coins.toLocaleString()}</b></div></div>
  ${R.perfect ? `<p style="margin:0 0 8px;font-weight:800;color:#1F8A3B">🔥 Nobody walked out${R.streak > 1 ? ' ' + R.streak + ' shifts in a row' : ''}: tips +${Math.min(5, R.streak) * 5}%</p>` : ''}${R.bonus ? `<p style="margin:0 0 8px;font-weight:800;color:#B8860B">🏆 ${esc(col.name)} finished! +${R.bonus.toLocaleString()} tips</p>` : ''}
  ${R.mode === 'co' ? `<p style="margin:0 0 8px"><small>${R.names.map((w, k) => esc(w === me ? 'You' : nameOf(w)) + ' ' + (R.tips[k] || 0).toLocaleString()).join(' · ')} in tips</small></p>` : ''}`;
  if (open)
    h += `<button class="btn arcplay" style="width:100%" data-act="diner-go" data-l="${nx}"><svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px;margin-right:6px" aria-hidden="true"><path d="M1 1.2v9.6c0 .7.8 1.1 1.4.7l7.3-4.8c.5-.3.5-1.1 0-1.4L2.4.5C1.8.1 1 .5 1 1.2z" fill="currentColor"/></svg>Next level</button>`;
  else if (R.st && nx == null) h += `<p style="font-weight:900">🏆 That was the last level. You run the town.</p>`;
  return (
    h +
    `<div style="display:flex;gap:8px;margin-top:10px;width:100%"><button class="btn ghost" style="flex:1" data-act="diner-go" data-l="${R.lv}">${R.st === 3 ? 'Play again' : R.st ? 'More stars' : 'Try again'}</button><button class="btn ghost" style="flex:1" data-act="diner-levels">Levels</button></div>`
  );
};
window.dinerMenu.result = resultCard2;
