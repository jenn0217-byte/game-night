/* QB Toss: draws the field and the crowd */
function logo(b, x, y, flip) {
  b.save();
  b.translate(Math.round(x), Math.round(y));
  if (flip) b.rotate(Math.PI);
  b.font = '12px PS2P';
  b.textAlign = 'center';
  b.textBaseline = 'middle';
  b.fillStyle = '#1E4FB0';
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
    b.fillText('LGN', ox, oy);
  b.fillStyle = '#E9F0E4';
  b.fillText('LGN', 0, 0);
  b.fillStyle = '#8F969E';
  b.beginPath();
  b.arc(-1, -2, 5, 0, 7);
  b.fill();
  b.fillStyle = '#B9BEC5';
  b.fillRect(-4, -5, 4, 2);
  b.restore();
}
function tgtR(S) {
  const Tg = Q.tgt(S);
  if (!Tg) return (S.ball && S.ball.who) || null;
  let best = null,
    bd = 8;
  S.E.forEach(R => {
    const d = Math.hypot(R.x - Tg[0], R.y - Tg[1]);
    if (d < bd) {
      bd = d;
      best = R;
    }
  });
  return best;
}
const playLines = S =>
  !S.kr &&
  S.ph !== 'krpre' &&
  S.ph !== 'cpu' &&
  S.ph !== 'toss' &&
  S.ph !== 'kick' &&
  !S.cpuRes &&
  !(S.kk && S.kk.kind === 'xp') &&
  !S.final;
function world(b, S, t, V) {
  const cx = Math.round(S.cam.x * XP),
    cy = Math.round(S.cam.y),
    X = x => Math.round(x * XP) - cx,
    Y = y => Math.round(FT + y * YP) - cy,
    W = V.VW,
    H = V.VH;
  b.fillStyle = C.side;
  b.fillRect(0, 0, W, H);
  b.drawImage(crowd(), -100 - cx, -cy);
  for (let k = 0; k < 44; k++) {
    const x = 28 * XP + k * 13.5 + (k % 3) * 3,
      sx = Math.round(x) - cx,
      sy = 52 - (k % 2) * 2 - cy;
    if (sx < -10 || sx > W + 10) continue;
    const tm = k % 11 === 5 ? 'coach' : k % 13 === 7 ? 'ref' : 'o';
    drawP(b, k % 4 === 1 ? 'cr' : 'st', tm, k, k % 2 === 0, sx, sy);
  }
  for (const tx of [36, 60, 84]) {
    const sx = Math.round(tx * XP) - cx,
      sy = 44 - cy;
    b.fillStyle = '#F07D12';
    b.fillRect(sx, sy, 18, 5);
    b.fillStyle = '#FFB04A';
    b.fillRect(sx, sy, 18, 1);
    b.fillStyle = '#fff';
    b.fillRect(sx + 3, sy + 2, 12, 1);
    b.fillStyle = '#F07D12';
    b.fillRect(sx + 2, sy - 5, 3, 5);
    b.fillRect(sx + 13, sy - 5, 3, 5);
  }
  for (let x = 10; x < 110; x += 5) {
    const u = X(x);
    if (u > W || u + 50 < 0) continue;
    b.fillStyle = ((x - 10) / 5) % 2 ? C.g2 : C.g1;
    b.fillRect(u, Y(0), X(x + 5) - u, Y(FH) - Y(0));
  }
  for (const [x0, pl, nm] of [
    [0, CUR.d, S.dpos ? S.M.my.name : S.M.op.name],
    [110, CUR.o, S.dpos ? S.M.op.name : S.M.my.name],
  ]) {
    const u = X(x0),
      w = X(x0 + 10) - u;
    if (u > W || u + w < 0) continue;
    b.fillStyle = PAL[pl].J;
    b.fillRect(u, Y(0), w, Y(FH) - Y(0));
    b.save();
    b.translate(u + w / 2, Y(MID));
    b.rotate(x0 ? Math.PI / 2 : -Math.PI / 2);
    T(b, String(nm).toUpperCase().slice(0, 12), 0, 0, 11, '#F2F2F2', 'center', 'rgba(0,0,0,.35)');
    b.restore();
  }
  b.fillStyle = C.line;
  b.fillRect(X(0), Y(0) - 2, X(120) - X(0), 2);
  b.fillRect(X(0), Y(FH), X(120) - X(0), 2);
  b.fillRect(X(0) - 1, Y(0), 2, Y(FH) - Y(0));
  b.fillRect(X(120) - 1, Y(0), 2, Y(FH) - Y(0));
  for (let x = 10; x <= 110; x += 5) {
    const u = X(x);
    if (u < -2 || u > W + 2) continue;
    b.fillRect(u, Y(0), 1, Y(FH) - Y(0) + 1);
  }
  for (let x = 11; x < 110; x++) {
    if (x % 5 === 0) continue;
    const u = X(x);
    if (u < -2 || u > W + 2) continue;
    b.fillRect(u, Y(0) + 1, 1, 3);
    b.fillRect(u, Y(FH) - 3, 1, 3);
    b.fillRect(u, Y(FH * 0.41), 1, 3);
    b.fillRect(u, Y(FH * 0.59) - 1, 1, 3);
  }
  b.font = '25px Georgia,"Times New Roman",serif';
  b.textAlign = 'center';
  b.textBaseline = 'middle';
  for (let x = 20; x <= 100; x += 10) {
    const u = X(x);
    if (u < -40 || u > W + 40) continue;
    const s = lab(x),
      m = x - 10,
      ar = m < 50 ? -1 : m > 50 ? 1 : 0;
    for (const [yy, fl] of [
      [FH * 0.17, 1],
      [FH * 0.83, 0],
    ]) {
      const v = Y(yy);
      b.fillStyle = C.line;
      b.save();
      b.translate(u, v);
      if (fl) b.rotate(Math.PI);
      b.fillText(s, 0, 1);
      b.restore();
      if (ar) {
        const ax = u + ar * 21;
        b.beginPath();
        b.moveTo(ax + ar * 3, v);
        b.lineTo(ax, v - 2);
        b.lineTo(ax, v + 2);
        b.fill();
        b.fillRect(u - ar * 21 - 1, v - 1, 2, 2);
      } else {
        b.fillRect(u - 23, v - 1, 2, 2);
        b.fillRect(u + 21, v - 1, 2, 2);
      }
    }
  }
  for (const x of [35, 85]) {
    const u = X(x);
    if (u < -50 || u > W + 50) continue;
    logo(b, u, Y(FH * 0.11), 1);
    logo(b, u, Y(FH * 0.89), 0);
  }
  if (playLines(S)) {
    b.fillStyle = '#2F5FE0';
    b.fillRect(X(S.los), Y(0), 1, Y(FH) - Y(0));
    if (S.fd > 10) {
      b.fillStyle = '#F2E21B';
      b.fillRect(X(S.fd), Y(0), 1, Y(FH) - Y(0));
    }
  }
  for (let x = -(cx % 12); x < W; x += 12) {
    b.fillStyle = '#F2F2E0';
    b.fillRect(x, Y(FH) + 9, 7, 1);
    b.fillStyle = '#E0C21B';
    b.fillRect(x + 3, Y(FH) + 12, 7, 1);
  }
  if (playLines(S))
    for (const x of [S.los, S.fd]) {
      if (x <= 10) continue;
      const u = X(x),
        v = Y(FH) + 10;
      b.fillStyle = '#E8701A';
      b.fillRect(u - 2, v - 3, 5, 5);
      b.fillStyle = '#5A2A08';
      b.fillRect(u - 1, v - 2, 3, 1);
    }
  if (
    S.kk &&
    S.kk.kind !== 'punt' &&
    S.kk.kind !== 'ko' &&
    (S.ph === 'kick' || (S.ph === 'res' && !S.cpuRes && !S.afterKR))
  ) {
    worldKick(b, S, t, X, Y);
    postsDraw(b, X, Y, W);
    return;
  }
  if (S.ph === 'pre' && vRole(S) === 'o') {
    S.E.forEach(R => {
      const pts = pathOf(R),
        col = R.r === 'RB' ? '#5B8CFF' : '#4CDB5A';
      b.strokeStyle = col;
      b.fillStyle = col;
      b.lineWidth = 2;
      b.beginPath();
      pts.forEach(([x, y], i) => {
        const u = X(x) + 0.5,
          v = Y(y) - 4;
        i ? b.lineTo(u, v) : b.moveTo(u, v);
      });
      b.stroke();
      const n = pts.length,
        [x1, y1] = pts[n - 1],
        [x0, y0] = pts[n - 2],
        a = Math.atan2((y1 - y0) * YP, (x1 - x0) * XP),
        ex = X(x1) + 0.5,
        ey = Y(y1) - 4;
      b.beginPath();
      b.moveTo(ex + Math.cos(a) * 4, ey + Math.sin(a) * 4);
      b.lineTo(ex + Math.cos(a + 2.3) * 4, ey + Math.sin(a + 2.3) * 4);
      b.lineTo(ex + Math.cos(a - 2.3) * 4, ey + Math.sin(a - 2.3) * 4);
      b.fill();
    });
  }
  if (S.RB && !S.kr && vRole(S) === 'o' && (S.ph === 'pre' || (S.ph === 'live' && S.hoff && !S.car))) {
    const u = X(S.RB.x),
      v = Y(S.RB.y) - 8,
      pul = 1 + Math.sin(t / 160) * 0.08;
    b.strokeStyle = '#5B8CFF';
    b.lineWidth = 2;
    b.beginPath();
    b.arc(u + 0.5, v, 11 * pul, 0, 7);
    b.stroke();
  }
  const fr = Math.floor(t / 120) % 2 ? 'ra' : 'rb',
    L = [],
    moving = p => Math.abs(p.vx || 0) > 0.1,
    lv = S.ph === 'live';
  const put = (p, tm, flip, pose) => L.push([p.y, () => drawP(b, pose, tm, p.sk || 0, flip, X(p.x), Y(p.y))]);
  S.O.forEach(p =>
    put(
      p,
      'o',
      (p.vx || 0) > 0.1,
      p.fell
        ? 'dn'
        : p.r === 'OL' && !S.kr
          ? 'cr'
          : S.ph === 'pre'
            ? 'st'
            : lv && (moving(p) || p === S.car)
              ? fr
              : 'st',
    ),
  );
  S.D.forEach(p =>
    put(
      p,
      'd',
      !((p.vx || 0) < -0.1),
      p.fell ? 'dn' : S.ph === 'pre' ? (p.r === 'DL' ? 'cr' : 'st') : lv && moving(p) ? fr : 'st',
    ),
  );
  if (!S.qb.hide)
    L.push([
      S.qb.y,
      () => {
        const u = X(S.qb.x),
          v = Y(S.qb.y);
        drawP(b, S.qb.fell ? 'dn' : moving(S.qb) && !S.aim && lv ? fr : 'st', 'o', 0, false, u, v);
        if (S.aim) {
          b.fillStyle = SKIN[0];
          b.fillRect(u + 2, v - 19, 2, 4);
          b.fillStyle = '#7A3E14';
          b.fillRect(u + 1, v - 22, 4, 3);
        }
      },
    ]);
  L.sort((a, c) => a[0] - c[0]).forEach(f => f[1]());
  const TG = tgtR(S);
  S.E.forEach(R => {
    const u = X(R.x),
      v = Y(R.y);
    if (S.ph === 'pre' && R.r === 'WR' && vRole(S) === 'o') T(b, R.tg, u + 6, v - 11, 6, '#111', 'left');
    if (vRole(S) === 'o' && ((S.ph === 'pre' && R.star) || TG === R)) {
      b.fillStyle = '#FFE14A';
      b.fillRect(u - 1, v - 25, 3, 3);
      b.fillRect(u - 3, v - 24, 7, 1);
      b.fillRect(u - 2, v - 22, 2, 1);
      b.fillRect(u + 1, v - 22, 2, 1);
    }
  });
  if ((S.dpos || S.live) && S.uD && !S.res && !S.kr && S.D.includes(S.uD)) {
    const D = S.uD,
      u = X(D.x),
      v = Y(D.y),
      bob = Math.round(Math.sin(t / 140));
    b.strokeStyle = '#FFE14A';
    b.lineWidth = 1;
    b.beginPath();
    b.ellipse(u + 0.5, v, 9, 3.5, 0, 0, 7);
    b.stroke();
    b.fillStyle = '#FFE14A';
    b.beginPath();
    b.moveTo(u - 3, v - 27 + bob);
    b.lineTo(u + 4, v - 27 + bob);
    b.lineTo(u + 0.5, v - 22 + bob);
    b.fill();
    if (S.ufing) {
      b.fillStyle = 'rgba(255,225,74,.5)';
      b.fillRect(X(S.ufing.X) - 2, Y(S.ufing.Y) - 1, 5, 3);
    }
  }
  if (S.car && lv) {
    const R = S.car,
      u = X(R.x),
      v = Y(R.y);
    b.strokeStyle = 'rgba(255,255,255,.85)';
    b.lineWidth = 1;
    b.beginPath();
    b.ellipse(u + 0.5, v, 8, 3, 0, 0, 7);
    b.stroke();
    if (!S.kr) {
      const g = Math.round(S.los - R.x);
      T(b, `${g}y`, u, v - 26, 7, '#111', 'center');
    }
  }
  const B = S.ball;
  if (B) {
    const e = Math.min(1, B.t / B.dur),
      x = B.x0 + (B.tx - B.x0) * e,
      y = B.y0 + (B.ty - B.y0) * e,
      zz = Math.sin(e * Math.PI) * (B.kr ? 70 : (10 + Math.hypot(B.tx - B.x0, B.ty - B.y0) * 0.9) * (B.lob || 1)),
      u = X(x),
      v = Y(y);
    b.fillStyle = 'rgba(0,0,0,.3)';
    b.fillRect(u - 2, v - 1, 4, 2);
    b.fillStyle = '#7A3E14';
    b.fillRect(u - 2, Math.round(v - 12 - zz), 5, 3);
    b.fillStyle = '#fff';
    b.fillRect(u, Math.round(v - 11 - zz), 1, 1);
  }
  if (S.aim) {
    const z = S.cam.z,
      qu = X(S.qb.x),
      qv = Y(S.qb.y) - 9,
      ddx = (S.aim.b.bx - S.aim.a.bx) / z,
      ddy = (S.aim.b.by - S.aim.a.by) / z,
      dl = Math.hypot(ddx, ddy),
      cap = dl > 34 ? 34 / dl : 1,
      dx = Math.round(ddx * cap),
      dy = Math.round(ddy * cap);
    b.strokeStyle = '#fff';
    b.lineWidth = 2;
    b.beginPath();
    b.moveTo(qu, qv);
    b.lineTo(qu + dx, qv + dy);
    b.stroke();
    b.fillStyle = '#fff';
    b.fillRect(qu + dx - 2, qv + dy - 2, 5, 5);
    const Tg = Q.tgt(S);
    if (Tg) {
      const tu = X(Tg[0]),
        tv = Y(Tg[1]),
        D = Math.hypot(tu - qu, tv - qv),
        n = Math.max(6, Math.round(D / 7));
      for (let i = 1; i < n; i++) {
        const e = i / n,
          u = qu + (tu - qu) * e,
          v = qv + (tv - qv) * e - Math.sin(e * Math.PI) * Math.min(30, D * 0.18);
        b.fillRect(Math.round(u) - 1, Math.round(v) - 1, 2, 2);
      }
      b.strokeStyle = 'rgba(255,255,255,.9)';
      b.lineWidth = 1;
      b.beginPath();
      b.ellipse(tu + 0.5, tv, 8, 3.5, 0, 0, 7);
      b.stroke();
    }
  }
  postsDraw(b, X, Y, W);
}
function postsDraw(b, X, Y, W) {
  for (const x0 of [0, 120]) {
    const u = X(x0) + (x0 ? 3 : -4),
      v = Y(MID);
    if (u < -20 || u > W + 20) continue;
    b.fillStyle = '#1E4FB0';
    b.fillRect(u - 1, v + 2, 3, 10);
    b.fillStyle = '#F2D21B';
    b.fillRect(u, v - 34, 2, 36);
    b.fillRect(u - 1, Y(MID - POST) - 30, 4, 2);
    b.fillRect(u - 1, Y(MID + POST) - 30, 4, 2);
    b.fillRect(u, Y(MID - POST) - 30, 2, Y(MID + POST) - Y(MID - POST));
  }
}
function worldKick(b, S, t, X, Y) {
  const K = S.kk,
    sx = X(K.x),
    sy = Y(MID);
  b.fillStyle = 'rgba(255,255,255,.10)';
  b.beginPath();
  b.moveTo(sx, sy);
  b.lineTo(X(0), Y(MID - POST));
  b.lineTo(X(0), Y(MID + POST));
  b.fill();
  if (K.st === 'aim' || K.st === 'pow') {
    const off = K.st === 'aim' ? Q.kOff(S) : K.off,
      ex = X(0);
    b.fillStyle = 'rgba(255,255,255,.45)';
    b.beginPath();
    b.moveTo(sx - 4, sy);
    b.lineTo(ex, Y(MID + off - 1.2));
    b.lineTo(ex, Y(MID + off + 1.2));
    b.fill();
    b.fillStyle = '#fff';
    b.fillRect(ex - 3, Y(MID + off) - 1, 6, 3);
  }
  drawP(b, 'cr', 'o', 2, false, sx - 2, sy + 2);
  drawP(b, K.st === 'fly' ? 'ra' : 'st', 'o', 4, false, sx + 9 + (K.st === 'fly' ? -6 : 0), sy + 1);
  if (K.st !== 'fly') {
    b.fillStyle = '#7A3E14';
    b.fillRect(sx - 3, sy - 8, 4, 3);
  } else {
    const e = Math.min(1, (S.t - K.t2) / 1.4),
      reach = K.short ? 0.72 : 1.05,
      x = K.x - K.x * reach * e,
      y = MID + K.fin * e,
      zz = Math.sin(Math.min(1, e / reach) * Math.PI * (K.short ? 1 : 0.62)) * (30 + K.dist * 0.6),
      u = X(x),
      v = Y(y);
    b.fillStyle = 'rgba(0,0,0,.3)';
    b.fillRect(u - 2, v - 1, 4, 2);
    b.fillStyle = '#7A3E14';
    b.fillRect(u - 2, Math.round(v - 6 - zz), 5, 3);
  }
}
const qn = ['1st', '2nd', '3rd', '4th'],
  mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const togo = S => (S.fd <= 10 ? 'Goal' : Math.max(1, Math.round(S.los - S.fd)));
