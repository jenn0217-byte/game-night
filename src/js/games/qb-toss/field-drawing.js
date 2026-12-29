/* QB Toss: draws the field and the crowd */
function logo(ctx, lineX, y, flip) {
  ctx.save();
  ctx.translate(Math.round(lineX), Math.round(y));
  if (flip) ctx.rotate(Math.PI);
  ctx.font = '12px PS2P';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1E4FB0';
  for (const [ox, oy] of [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
  ])
    ctx.fillText('LGN', ox, oy);
  ctx.fillStyle = '#E9F0E4';
  ctx.fillText('LGN', 0, 0);
  ctx.fillStyle = '#8F969E';
  ctx.beginPath();
  ctx.arc(-1, -2, 5, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#B9BEC5';
  ctx.fillRect(-4, -5, 4, 2);
  ctx.restore();
}
function tgtR(state) {
  const Tg = Q.tgt(state);
  if (!Tg) return (state.ball && state.ball.who) || null;
  let best = null,
    bd = 8;
  state.E.forEach(R => {
    const distance = Math.hypot(R.x - Tg[0], R.y - Tg[1]);
    if (distance < bd) {
      bd = distance;
      best = R;
    }
  });
  return best;
}
const playLines = state =>
  !state.kr &&
  state.ph !== 'krpre' &&
  state.ph !== 'cpu' &&
  state.ph !== 'toss' &&
  state.ph !== 'kick' &&
  !state.cpuRes &&
  !(state.kk && state.kk.kind === 'xp') &&
  !state.final;
function world(ctx, state, t, view) {
  const cx = Math.round(state.cam.x * XP),
    cy = Math.round(state.cam.y),
    toScreenX = x => Math.round(x * XP) - cx,
    toY = y => Math.round(FT + y * YP) - cy,
    viewWidth = view.VW,
    H = view.VH;
  ctx.fillStyle = C.side;
  ctx.fillRect(0, 0, viewWidth, H);
  ctx.drawImage(crowd(), -100 - cx, -cy);
  for (let k = 0; k < 44; k++) {
    const x = 28 * XP + k * 13.5 + (k % 3) * 3,
      sx = Math.round(x) - cx,
      sy = 52 - (k % 2) * 2 - cy;
    if (sx < -10 || sx > viewWidth + 10) continue;
    const tm = k % 11 === 5 ? 'coach' : k % 13 === 7 ? 'ref' : 'o';
    drawP(ctx, k % 4 === 1 ? 'cr' : 'st', tm, k, k % 2 === 0, sx, sy);
  }
  for (const tx of [36, 60, 84]) {
    const sx = Math.round(tx * XP) - cx,
      sy = 44 - cy;
    ctx.fillStyle = '#F07D12';
    ctx.fillRect(sx, sy, 18, 5);
    ctx.fillStyle = '#FFB04A';
    ctx.fillRect(sx, sy, 18, 1);
    ctx.fillStyle = '#fff';
    ctx.fillRect(sx + 3, sy + 2, 12, 1);
    ctx.fillStyle = '#F07D12';
    ctx.fillRect(sx + 2, sy - 5, 3, 5);
    ctx.fillRect(sx + 13, sy - 5, 3, 5);
  }
  for (let x = 10; x < 110; x += 5) {
    const lineX = toScreenX(x);
    if (lineX > viewWidth || lineX + 50 < 0) continue;
    ctx.fillStyle = ((x - 10) / 5) % 2 ? C.g2 : C.g1;
    ctx.fillRect(lineX, toY(0), toScreenX(x + 5) - lineX, toY(FH) - toY(0));
  }
  for (const [x0, pl, nm] of [
    [0, CUR.d, state.dpos ? state.M.my.name : state.M.op.name],
    [110, CUR.o, state.dpos ? state.M.op.name : state.M.my.name],
  ]) {
    const u = toScreenX(x0),
      w = toScreenX(x0 + 10) - u;
    if (u > viewWidth || u + w < 0) continue;
    ctx.fillStyle = PAL[pl].J;
    ctx.fillRect(u, toY(0), w, toY(FH) - toY(0));
    ctx.save();
    ctx.translate(u + w / 2, toY(MID));
    ctx.rotate(x0 ? Math.PI / 2 : -Math.PI / 2);
    T(ctx, String(nm).toUpperCase().slice(0, 12), 0, 0, 11, '#F2F2F2', 'center', 'rgba(0,0,0,.35)');
    ctx.restore();
  }
  ctx.fillStyle = C.line;
  ctx.fillRect(toScreenX(0), toY(0) - 2, toScreenX(120) - toScreenX(0), 2);
  ctx.fillRect(toScreenX(0), toY(FH), toScreenX(120) - toScreenX(0), 2);
  ctx.fillRect(toScreenX(0) - 1, toY(0), 2, toY(FH) - toY(0));
  ctx.fillRect(toScreenX(120) - 1, toY(0), 2, toY(FH) - toY(0));
  for (let x = 10; x <= 110; x += 5) {
    const lineX = toScreenX(x);
    if (lineX < -2 || lineX > viewWidth + 2) continue;
    ctx.fillRect(lineX, toY(0), 1, toY(FH) - toY(0) + 1);
  }
  for (let x = 11; x < 110; x++) {
    if (x % 5 === 0) continue;
    const lineX = toScreenX(x);
    if (lineX < -2 || lineX > viewWidth + 2) continue;
    ctx.fillRect(lineX, toY(0) + 1, 1, 3);
    ctx.fillRect(lineX, toY(FH) - 3, 1, 3);
    ctx.fillRect(lineX, toY(FH * 0.41), 1, 3);
    ctx.fillRect(lineX, toY(FH * 0.59) - 1, 1, 3);
  }
  ctx.font = '25px Georgia,"Times New Roman",serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let x = 20; x <= 100; x += 10) {
    const lineX = toScreenX(x);
    if (lineX < -40 || lineX > viewWidth + 40) continue;
    const s = lab(x),
      m = x - 10,
      ar = m < 50 ? -1 : m > 50 ? 1 : 0;
    for (const [yy, fl] of [
      [FH * 0.17, 1],
      [FH * 0.83, 0],
    ]) {
      const v = toY(yy);
      ctx.fillStyle = C.line;
      ctx.save();
      ctx.translate(lineX, v);
      if (fl) ctx.rotate(Math.PI);
      ctx.fillText(s, 0, 1);
      ctx.restore();
      if (ar) {
        const ax = lineX + ar * 21;
        ctx.beginPath();
        ctx.moveTo(ax + ar * 3, v);
        ctx.lineTo(ax, v - 2);
        ctx.lineTo(ax, v + 2);
        ctx.fill();
        ctx.fillRect(lineX - ar * 21 - 1, v - 1, 2, 2);
      } else {
        ctx.fillRect(lineX - 23, v - 1, 2, 2);
        ctx.fillRect(lineX + 21, v - 1, 2, 2);
      }
    }
  }
  for (const x of [35, 85]) {
    const lineX = toScreenX(x);
    if (lineX < -50 || lineX > viewWidth + 50) continue;
    logo(ctx, lineX, toY(FH * 0.11), 1);
    logo(ctx, lineX, toY(FH * 0.89), 0);
  }
  if (playLines(state)) {
    ctx.fillStyle = '#2F5FE0';
    ctx.fillRect(toScreenX(state.los), toY(0), 1, toY(FH) - toY(0));
    if (state.fd > 10) {
      ctx.fillStyle = '#F2E21B';
      ctx.fillRect(toScreenX(state.fd), toY(0), 1, toY(FH) - toY(0));
    }
  }
  for (let x = -(cx % 12); x < viewWidth; x += 12) {
    ctx.fillStyle = '#F2F2E0';
    ctx.fillRect(x, toY(FH) + 9, 7, 1);
    ctx.fillStyle = '#E0C21B';
    ctx.fillRect(x + 3, toY(FH) + 12, 7, 1);
  }
  if (playLines(state))
    for (const x of [state.los, state.fd]) {
      if (x <= 10) continue;
      const lineX = toScreenX(x),
        v = toY(FH) + 10;
      ctx.fillStyle = '#E8701A';
      ctx.fillRect(lineX - 2, v - 3, 5, 5);
      ctx.fillStyle = '#5A2A08';
      ctx.fillRect(lineX - 1, v - 2, 3, 1);
    }
  if (
    state.kk &&
    state.kk.kind !== 'punt' &&
    state.kk.kind !== 'ko' &&
    (state.ph === 'kick' || (state.ph === 'res' && !state.cpuRes && !state.afterKR))
  ) {
    worldKick(ctx, state, t, toScreenX, toY);
    postsDraw(ctx, toScreenX, toY, viewWidth);
    return;
  }
  if (state.ph === 'pre' && viewRole(state) === 'o') {
    state.E.forEach(R => {
      const pts = pathOf(R),
        col = R.r === 'RB' ? '#5B8CFF' : '#4CDB5A';
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        const u = toScreenX(x) + 0.5,
          v = toY(y) - 4;
        i ? ctx.lineTo(u, v) : ctx.moveTo(u, v);
      });
      ctx.stroke();
      const count = pts.length,
        [x1, y1] = pts[count - 1],
        [x0, y0] = pts[count - 2],
        angle = Math.atan2((y1 - y0) * YP, (x1 - x0) * XP),
        ex = toScreenX(x1) + 0.5,
        ey = toY(y1) - 4;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(angle) * 4, ey + Math.sin(angle) * 4);
      ctx.lineTo(ex + Math.cos(angle + 2.3) * 4, ey + Math.sin(angle + 2.3) * 4);
      ctx.lineTo(ex + Math.cos(angle - 2.3) * 4, ey + Math.sin(angle - 2.3) * 4);
      ctx.fill();
    });
  }
  if (
    state.RB &&
    !state.kr &&
    viewRole(state) === 'o' &&
    (state.ph === 'pre' || (state.ph === 'live' && state.hoff && !state.car))
  ) {
    const u = toScreenX(state.RB.x),
      v = toY(state.RB.y) - 8,
      pul = 1 + Math.sin(t / 160) * 0.08;
    ctx.strokeStyle = '#5B8CFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(u + 0.5, v, 11 * pul, 0, 7);
    ctx.stroke();
  }
  const fr = Math.floor(t / 120) % 2 ? 'ra' : 'rb',
    list = [],
    moving = p => Math.abs(p.vx || 0) > 0.1,
    lv = state.ph === 'live';
  const put = (p, tm, flip, pose) =>
    list.push([p.y, () => drawP(ctx, pose, tm, p.sk || 0, flip, toScreenX(p.x), toY(p.y))]);
  state.O.forEach(p =>
    put(
      p,
      'o',
      (p.vx || 0) > 0.1,
      p.fell
        ? 'dn'
        : p.r === 'OL' && !state.kr
          ? 'cr'
          : state.ph === 'pre'
            ? 'st'
            : lv && (moving(p) || p === state.car)
              ? fr
              : 'st',
    ),
  );
  state.D.forEach(p =>
    put(
      p,
      'd',
      !((p.vx || 0) < -0.1),
      p.fell ? 'dn' : state.ph === 'pre' ? (p.r === 'DL' ? 'cr' : 'st') : lv && moving(p) ? fr : 'st',
    ),
  );
  if (!state.qb.hide)
    list.push([
      state.qb.y,
      () => {
        const u = toScreenX(state.qb.x),
          v = toY(state.qb.y);
        drawP(ctx, state.qb.fell ? 'dn' : moving(state.qb) && !state.aim && lv ? fr : 'st', 'o', 0, false, u, v);
        if (state.aim) {
          ctx.fillStyle = SKIN[0];
          ctx.fillRect(u + 2, v - 19, 2, 4);
          ctx.fillStyle = '#7A3E14';
          ctx.fillRect(u + 1, v - 22, 4, 3);
        }
      },
    ]);
  list.sort((a, c) => a[0] - c[0]).forEach(f => f[1]());
  const TG = tgtR(state);
  state.E.forEach(R => {
    const u = toScreenX(R.x),
      v = toY(R.y);
    if (state.ph === 'pre' && R.r === 'WR' && viewRole(state) === 'o') T(ctx, R.tg, u + 6, v - 11, 6, '#111', 'left');
    if (viewRole(state) === 'o' && ((state.ph === 'pre' && R.star) || TG === R)) {
      ctx.fillStyle = '#FFE14A';
      ctx.fillRect(u - 1, v - 25, 3, 3);
      ctx.fillRect(u - 3, v - 24, 7, 1);
      ctx.fillRect(u - 2, v - 22, 2, 1);
      ctx.fillRect(u + 1, v - 22, 2, 1);
    }
  });
  if ((state.dpos || state.live) && state.uD && !state.res && !state.kr && state.D.includes(state.uD)) {
    const D = state.uD,
      u = toScreenX(D.x),
      v = toY(D.y),
      bob = Math.round(Math.sin(t / 140));
    ctx.strokeStyle = '#FFE14A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(u + 0.5, v, 9, 3.5, 0, 0, 7);
    ctx.stroke();
    ctx.fillStyle = '#FFE14A';
    ctx.beginPath();
    ctx.moveTo(u - 3, v - 27 + bob);
    ctx.lineTo(u + 4, v - 27 + bob);
    ctx.lineTo(u + 0.5, v - 22 + bob);
    ctx.fill();
    if (state.ufing) {
      ctx.fillStyle = 'rgba(255,225,74,.5)';
      ctx.fillRect(toScreenX(state.ufing.X) - 2, toY(state.ufing.Y) - 1, 5, 3);
    }
  }
  if (state.car && lv) {
    const car = state.car,
      u = toScreenX(car.x),
      v = toY(car.y);
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(u + 0.5, v, 8, 3, 0, 0, 7);
    ctx.stroke();
    if (!state.kr) {
      const g = Math.round(state.los - car.x);
      T(ctx, `${g}y`, u, v - 26, 7, '#111', 'center');
    }
  }
  const ball = state.ball;
  if (ball) {
    const e = Math.min(1, ball.t / ball.dur),
      x = ball.x0 + (ball.tx - ball.x0) * e,
      y = ball.y0 + (ball.ty - ball.y0) * e,
      zz =
        Math.sin(e * Math.PI) *
        (ball.kr ? 70 : (10 + Math.hypot(ball.tx - ball.x0, ball.ty - ball.y0) * 0.9) * (ball.lob || 1)),
      lineX = toScreenX(x),
      v = toY(y);
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.fillRect(lineX - 2, v - 1, 4, 2);
    ctx.fillStyle = '#7A3E14';
    ctx.fillRect(lineX - 2, Math.round(v - 12 - zz), 5, 3);
    ctx.fillStyle = '#fff';
    ctx.fillRect(lineX, Math.round(v - 11 - zz), 1, 1);
  }
  if (state.aim) {
    const z = state.cam.z,
      passerX = toScreenX(state.qb.x),
      passerY = toY(state.qb.y) - 9,
      ddx = (state.aim.b.bx - state.aim.a.bx) / z,
      ddy = (state.aim.b.by - state.aim.a.by) / z,
      distance = Math.hypot(ddx, ddy),
      cap = distance > 34 ? 34 / distance : 1,
      dx = Math.round(ddx * cap),
      dy = Math.round(ddy * cap);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(passerX, passerY);
    ctx.lineTo(passerX + dx, passerY + dy);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.fillRect(passerX + dx - 2, passerY + dy - 2, 5, 5);
    const Tg = Q.tgt(state);
    if (Tg) {
      const tu = toScreenX(Tg[0]),
        tv = toY(Tg[1]),
        distance = Math.hypot(tu - passerX, tv - passerY),
        n = Math.max(6, Math.round(distance / 7));
      for (let i = 1; i < n; i++) {
        const e = i / n,
          u = passerX + (tu - passerX) * e,
          v = passerY + (tv - passerY) * e - Math.sin(e * Math.PI) * Math.min(30, distance * 0.18);
        ctx.fillRect(Math.round(u) - 1, Math.round(v) - 1, 2, 2);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(tu + 0.5, tv, 8, 3.5, 0, 0, 7);
      ctx.stroke();
    }
  }
  postsDraw(ctx, toScreenX, toY, viewWidth);
}
function postsDraw(ctx, toX, toY, viewWidth) {
  for (const x0 of [0, 120]) {
    const u = toX(x0) + (x0 ? 3 : -4),
      v = toY(MID);
    if (u < -20 || u > viewWidth + 20) continue;
    ctx.fillStyle = '#1E4FB0';
    ctx.fillRect(u - 1, v + 2, 3, 10);
    ctx.fillStyle = '#F2D21B';
    ctx.fillRect(u, v - 34, 2, 36);
    ctx.fillRect(u - 1, toY(MID - POST) - 30, 4, 2);
    ctx.fillRect(u - 1, toY(MID + POST) - 30, 4, 2);
    ctx.fillRect(u, toY(MID - POST) - 30, 2, toY(MID + POST) - toY(MID - POST));
  }
}
function worldKick(ctx, state, t, toX, toY) {
  const kick = state.kk,
    sx = toX(kick.x),
    sy = toY(MID);
  ctx.fillStyle = 'rgba(255,255,255,.10)';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(toX(0), toY(MID - POST));
  ctx.lineTo(toX(0), toY(MID + POST));
  ctx.fill();
  if (kick.st === 'aim' || kick.st === 'pow') {
    const off = kick.st === 'aim' ? Q.kOff(state) : kick.off,
      ex = toX(0);
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy);
    ctx.lineTo(ex, toY(MID + off - 1.2));
    ctx.lineTo(ex, toY(MID + off + 1.2));
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(ex - 3, toY(MID + off) - 1, 6, 3);
  }
  drawP(ctx, 'cr', 'o', 2, false, sx - 2, sy + 2);
  drawP(ctx, kick.st === 'fly' ? 'ra' : 'st', 'o', 4, false, sx + 9 + (kick.st === 'fly' ? -6 : 0), sy + 1);
  if (kick.st !== 'fly') {
    ctx.fillStyle = '#7A3E14';
    ctx.fillRect(sx - 3, sy - 8, 4, 3);
  } else {
    const e = Math.min(1, (state.t - kick.t2) / 1.4),
      reach = kick.short ? 0.72 : 1.05,
      x = kick.x - kick.x * reach * e,
      y = MID + kick.fin * e,
      zz = Math.sin(Math.min(1, e / reach) * Math.PI * (kick.short ? 1 : 0.62)) * (30 + kick.dist * 0.6),
      lineX = toX(x),
      v = toY(y);
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.fillRect(lineX - 2, v - 1, 4, 2);
    ctx.fillStyle = '#7A3E14';
    ctx.fillRect(lineX - 2, Math.round(v - 6 - zz), 5, 3);
  }
}
const qn = ['1st', '2nd', '3rd', '4th'],
  minutesText = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const yardsToGo = state => (state.fd <= 10 ? 'Goal' : Math.max(1, Math.round(state.los - state.fd)));
