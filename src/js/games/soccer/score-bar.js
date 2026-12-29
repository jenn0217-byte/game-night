/* Retro Soccer: the score, the banners and the hints */
function wx(ctx, state, wrap, t, under) {
  if (state.wx === 'night' && !under) {
    ctx.fillStyle = 'rgba(6,10,30,.42)';
    ctx.fillRect(0, 0, wrap, BH);
    [0.12, 0.88].forEach(x => {
      const gradient = ctx.createRadialGradient(wrap * x, 8, 2, wrap * x, 8, 150);
      gradient.addColorStop(0, 'rgba(255,250,210,.28)');
      gradient.addColorStop(1, 'rgba(255,250,210,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, wrap, BH);
    });
  }
  if (state.wx === 'rain' && !under) {
    ctx.strokeStyle = 'rgba(200,215,255,.45)';
    ctx.lineWidth = 1;
    const s = t / 1000;
    for (let i = 0; i < 80; i++) {
      const x = ((i * 53.3 + s * 90) % (wrap + 20)) - 10,
        y = (i * 29.1 + s * 260) % BH;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + 9);
      ctx.stroke();
    }
  }
  if (state.wx === 'snow' && !under) {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    const s = t / 1000;
    for (let i = 0; i < 70; i++) {
      const x = ((i * 61.7 + Math.sin(s + i) * 8 + s * 12) % (wrap + 6)) - 3,
        y = (i * 37.3 + s * 28) % BH;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3);
    }
  }
  if (state.wx === 'snow' && under) {
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.fillRect(0, 0, wrap, BH);
  }
}
function band(ctx, W, s, sub, col) {
  const h = sub ? 40 : 28,
    y = Math.round(BH * 0.46 - h / 2);
  ctx.fillStyle = 'rgba(8,10,8,.82)';
  ctx.fillRect(16, y, W - 32, h);
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(16.5, y + 0.5, W - 33, h - 1);
  T(
    ctx,
    s,
    W / 2,
    y + (sub ? 14 : h / 2 + 1),
    s.length > 22 ? 8 : s.length > 16 ? 10 : 12,
    col || '#fff',
    'center',
    '#000',
  );
  if (sub) T(ctx, sub, W / 2, y + 30, 6, '#DDE8D0', 'center');
}
function drawTeamBar(ctx, barWidth, s, yy, tip) {
  const sz = s.length > 34 ? 7 : 8;
  ctx.font = sz + 'px PS2P';
  let lines = [s];
  if (ctx.measureText(s).width > barWidth - 44) {
    const parts = s.split(' ');
    let a = '';
    const out = [];
    parts.forEach(part => {
      const tt = a ? a + ' ' + part : part;
      if (ctx.measureText(tt).width > barWidth - 44 && a) {
        out.push(a);
        a = part;
      } else a = tt;
    });
    out.push(a);
    lines = out.slice(0, 3);
  }
  const textWidth = Math.min(
      barWidth - 24,
      Math.round(Math.max(...lines.map(line => ctx.measureText(line).width)) + 30),
    ),
    h = lines.length * 12 + 8,
    y = Math.round((yy || BH * 0.42) - (lines.length - 1) * 6);
  ctx.fillStyle = tip ? 'rgba(20,60,140,.92)' : 'rgba(8,10,8,.86)';
  ctx.fillRect(Math.round(barWidth / 2 - textWidth / 2), y, textWidth, h);
  ctx.strokeStyle = tip ? '#FFE14A' : 'rgba(255,255,255,.45)';
  ctx.strokeRect(Math.round(barWidth / 2 - textWidth / 2) + 0.5, y + 0.5, textWidth - 1, h - 1);
  lines.forEach((line, i) => T(ctx, line, barWidth / 2, y + 10 + i * 12, sz, '#fff', 'center'));
}
Z.hudDraw = function (ctx, state, barWidth, t, X, Y) {
  const match = state.M,
    k0 = KITS[match.my.kit],
    k1 = KITS[match.op.kit];
  if (state.rp) {
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(70, 4, 74, 15);
    ctx.fillStyle = '#E4002B';
    ctx.fillRect(74, 9, 5, 5);
    T(ctx, 'REPLAY', 110, 12, 7, '#fff', 'center');
  } else {
    // stopwatch + score bug
    const o0 = state.tv ? 4 : 70;
    ctx.fillStyle = 'rgba(10,12,10,.85)';
    ctx.fillRect(o0, 4, 30, 15);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(o0 + 8, 11.5, 4.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(o0 + 8, 8, 1, 4);
    ctx.fillRect(o0 + 8, 11, 3, 1);
    T(ctx, `${state.min || 0}'`, o0 + 22, 12, 6, '#fff', 'center');
    const a = abbr(match.my.name),
      b = abbr(match.op.name),
      s = `${a} ${match.sc[0]} - ${match.sc[1]} ${b}`;
    ctx.font = '7px PS2P';
    const textWidth = Math.round(ctx.measureText(s).width + 26);
    const sx = o0 + 33;
    ctx.fillStyle = '#F2F2F2';
    ctx.fillRect(sx, 4, textWidth, 15);
    ctx.fillStyle = k0[0];
    ctx.fillRect(sx, 4, 5, 15);
    ctx.fillStyle = k1[0];
    ctx.fillRect(sx + textWidth - 5, 4, 5, 15);
    T(ctx, s, sx + textWidth / 2, 12, 7, '#111', 'center');
  }
  if (!state.live && !state.tv && state.ph !== 'ft') {
    const px = pauseX(barWidth);
    ctx.fillStyle = '#fff';
    ctx.fillRect(px - 4, 5, 3, 10);
    ctx.fillRect(px + 2, 5, 3, 10);
  }
  if (state.wx && state.wx !== 'clear' && !state.rp)
    T(
      ctx,
      { rain: 'RAIN', snow: 'SNOW', night: 'NIGHT' }[state.wx] || '',
      barWidth - 6,
      11,
      6,
      '#fff',
      'right',
      '#000',
    );
  /* mini-map */
  if (state.ph === 'play' || state.ph === 'pre' || state.ph === 'after') {
    const mw = 56,
      mh = 36,
      mx = 4,
      my = BH - mh - 4;
    ctx.fillStyle = 'rgba(20,70,20,.75)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);
    ctx.beginPath();
    ctx.moveTo(mx + mw / 2, my);
    ctx.lineTo(mx + mw / 2, my + mh);
    ctx.stroke();
    state.P.forEach(p => {
      if (p.off) return;
      ctx.fillStyle = KITS[p.t ? match.op.kit : match.my.kit][0];
      ctx.fillRect(mx + Math.round((p.x / L) * mw) - 1, my + Math.round((p.y / WD) * mh) - 1, 2, 2);
    });
    ctx.fillStyle = '#fff';
    ctx.fillRect(mx + Math.round((state.ball.x / L) * mw) - 1, my + Math.round((state.ball.y / WD) * mh) - 1, 3, 3);
  }
  /* player card for whoever just got the ball on a human team */
  const carrier = state.ball.o >= 0 ? state.P[state.ball.o] : null;
  if (
    carrier &&
    state.hum[carrier.t] &&
    carrier.card &&
    state.t - carrier.card < 2.2 &&
    state.ph === 'play' &&
    (!state.live || carrier.t === state.me)
  ) {
    const cx = 64,
      cy = BH - 48;
    ctx.fillStyle = 'rgba(10,12,10,.88)';
    ctx.fillRect(cx, cy, 86, 44);
    ctx.fillStyle = carrier.kit[0];
    ctx.fillRect(cx, cy, 86, 9);
    T(ctx, carrier.nm, cx + 3, cy + 5, 6, '#fff', 'left', '#000');
    [
      ['SPD', carrier.spd],
      ['DRB', carrier.drb],
      ['TCK', carrier.tck],
      ['TEC', carrier.tec],
    ].forEach(([k, v], i) => T(ctx, `${k} ${v}`, cx + 3, cy + 15 + i * 8, 6, '#fff'));
    const FI = rsImg('faces');
    if (FI) {
      const fi = [...String(carrier.nm)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 16;
      ctx.drawImage(FI, (fi % 4) * 32, Math.floor(fi / 4) * 32, 32, 32, cx + 52, cy + 10, 32, 32);
    } else {
      ctx.fillStyle = carrier.sk;
      ctx.fillRect(cx + 52, cy + 16, 16, 16);
      ctx.fillStyle = carrier.hr;
      ctx.fillRect(cx + 52, cy + 14, 16, 5);
    }
  }
  {
    const carrier = state.ball.o >= 0 ? state.P[state.ball.o] : null;
    if (
      carrier &&
      state.ph === 'play' &&
      state.hum[carrier.t] &&
      (!state.live || carrier.t === state.me || state.tv) &&
      !this.aimInfo(state, carrier.t) &&
      !state.setp
    ) {
      const gx = goalX(state, carrier.t);
      if (hyp(gx - carrier.x, MID - carrier.y) < 26 && (gx - carrier.x) * dirOf(state, carrier.t) > 4) {
        const pl = Math.floor(t / 260) % 2;
        T(ctx, 'SHOOT!', X(carrier.x), Y(carrier.y) - 32, 7, pl ? '#FFE14A' : '#fff', 'center', '#000');
      }
    }
  }
  /* power bar while aiming */
  const aim = state.tv
    ? this.aimInfo(state, 0) || this.aimInfo(state, 1)
    : state.hum[state.me] && this.aimInfo(state, state.me);
  if (aim && state.ph === 'play') {
    const bw = 60,
      bx = barWidth - bw - 8,
      by = BH - 14;
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(bx - 2, by - 2, bw + 4, 10);
    ctx.fillStyle = aim.p > 0.86 && aim.shot ? '#E4002B' : '#7CFC00';
    ctx.fillRect(bx, by, Math.round(bw * aim.p), 6);
    T(ctx, aim.shot ? 'SHOOT' : aim.loft ? 'CROSS' : 'PASS', bx + bw / 2, by - 8, 6, '#fff', 'center', '#000');
  }
  /* text */
  if (state.ph === 'pre' || (state.tk && state.t - state.tk.t < 1.8 && state.ph === 'play'))
    drawTeamBar(ctx, barWidth, state.tk ? state.tk.txt : '');
  if (state.ph === 'half') band(ctx, barWidth, state.tk ? state.tk.txt : '', state.tk && state.tk.sub);
  if (state.ph === 'intro') {
    band(
      ctx,
      barWidth,
      `${String(state.M.my.name).toUpperCase()} v ${String(state.M.op.name).toUpperCase()}`,
      state.M.label || 'Tap to kick off',
    );
  }
  if (state.cel && state.ph === 'after' && !state.rp && state.t - state.cel.t < 2.4) {
    const e = state.t - state.cel.t,
      K = KITS[state.cel.team ? match.op.kit : match.my.kit];
    if (e < 0.12) {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillRect(0, 0, barWidth, BH);
    }
    for (let i = 0; i < 60; i++) {
      const x = (i * 37.7 + e * 20 * ((i % 5) + 1)) % barWidth,
        y = ((i * 23.3) % 60) + e * 70 * (0.6 + (i % 4) * 0.2) - 20;
      ctx.fillStyle = [K[0], K[1], '#FFE14A'][i % 3];
      ctx.fillRect(Math.round(x), Math.round(y), 2, 3);
    }
  }
  if (state.res && !state.rp && (state.ph === 'after' || state.ph === 'ft')) {
    if (state.res.goal) {
      const s = 1 + Math.min(0.3, (state.t - state.res.t) * 0.6);
      ctx.save();
      ctx.translate(barWidth / 2, BH * 0.4);
      ctx.scale(s, s);
      T(ctx, 'GOAL!', 2, 2, 26, '#000', 'center');
      T(ctx, 'GOAL!', 0, 0, 26, '#FFE14A', 'center', '#7A4B00');
      ctx.restore();
      T(ctx, state.res.sub, barWidth / 2, BH * 0.4 + 26, 7, '#fff', 'center', '#000');
    } else {
      band(ctx, barWidth, state.res.txt, state.res.sub, state.res.ok ? '#FFE14A' : '#fff');
      const TI = rsImg('trophy');
      if (state.res.fin && state.cfg && state.cfg.cup && state.liveRes && state.liveRes.w === 0 && TI) {
        const bob = Math.round(Math.sin(t / 200) * 2);
        ctx.drawImage(TI, Math.round(barWidth / 2 - 24), Math.round(BH * 0.46 - 20 - 62 + bob), 48, 56);
        T(ctx, 'CUP WINNERS!', barWidth / 2, BH * 0.46 + 30, 8, '#FFE14A', 'center', '#000');
      }
    }
  }
  if (state.ph === 'pen' && state.pen) {
    const pen = state.pen,
      att = state.hum[pen.t] && (pen.t === state.me || state.tv),
      kp = state.hum[1 - pen.t] && (1 - pen.t === state.me || state.tv);
    if (!pen.kick) {
      const yb = BH - 30;
      if (state.tv) drawTeamBar(ctx, barWidth, 'PENALTY: shooter aims on the phone, keeper picks X, A or B', yb);
      else if (att) drawTeamBar(ctx, barWidth, 'Drag toward the goal and let go to shoot', yb);
      else if (kp)
        drawTeamBar(
          ctx,
          barWidth,
          pen.dv == null
            ? 'Tap above or below the keeper to dive'
            : pen.dv
              ? 'Diving ' + (pen.dv < 0 ? 'up' : 'down')
              : 'Staying in the middle',
          yb,
        );
    }
    if (state.pens)
      T(ctx, `PENS ${state.pens.k[0]}-${state.pens.k[1]}`, barWidth - 6, 24, 6, '#FFE14A', 'right', '#000');
    const pd = state.in[pen.t] && state.in[pen.t].pd,
      pc = state.in[pen.t] && state.in[pen.t].pc;
    if (att && pd && pc) {
      ctx.strokeStyle = '#FFE14A';
      ctx.beginPath();
      ctx.moveTo(pd.bx, pd.by);
      ctx.lineTo(pc.bx, pc.by);
      ctx.stroke();
    }
  }
  if (state.ph === 'play' && state.tip) {
    drawTeamBar(ctx, barWidth, state.tip.txt, BH - 84, 1);
  }
  if (state.pop && state.t - state.pop.t < 2.5) {
    ctx.fillStyle = 'rgba(30,90,30,.9)';
    ctx.fillRect(barWidth / 2 - 80, 22, 160, 16);
    T(ctx, state.pop.txt, barWidth / 2, 30, 6, '#fff', 'center');
  }
};
Z.lobbyDraw = function (ctx, state, W) {
  ctx.fillStyle = '#1F7A1F';
  ctx.fillRect(0, 0, W, BH);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? '#2A8F2A' : '#237F23';
    ctx.fillRect(0, i * 20, W, 20);
  }
  const net = state.net,
    opponent = other(me);
  band(
    ctx,
    W,
    state.ph === 'count'
      ? `KICK OFF IN ${Math.max(1, Math.ceil((net && net.goAt ? net.goAt - performance.now() : state.goN || 0) / 1000))}`
      : `Waiting for ${String(nameOf(opponent))}`,
    state.ph === 'count' ? 'Get ready' : 'Ask them to tap Play live on their phone',
  );
};
/* quit/forfeit + finish hook */

/* for the TV pads */
Z.tvSwitch = function (state, t) {
  const ball = state.ball,
    c = state.P.filter(p => p.t === t && p.r !== 'G' && !p.off && p.i !== state.sel[t]).sort(
      (a, b) => hyp(a.x - ball.x, a.y - ball.y) - hyp(b.x - ball.x, b.y - ball.y),
    );
  if (c[0]) {
    state.sel[t] = c[0].i;
    state.selT = state.t + 1.2;
    playMatchEffect('tok');
  }
};
Z.tvSlide = function (state, t) {
  const p = state.P[state.sel[t]];
  if (!p) return;
  const sk = state.stk && state.stk[t];
  let dx, dy;
  if (sk && hyp(sk.x, sk.y) > 0.2) {
    dx = sk.x;
    dy = sk.y;
  } else {
    dx = state.ball.x - p.x;
    dy = (state.ball.y - p.y) * SQ;
  }
  this.slide(state, t, dx, dy);
};
Z.tvDrib = function (state, t) {
  if (!this.hasBall(state, t)) return;
  const direction = dirOf(state, t),
    sk = state.stk && state.stk[t];
  this.dribble(state, t, direction * 1, sk ? sk.y * 0.6 : 0);
};
