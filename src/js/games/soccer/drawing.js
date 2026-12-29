/* Retro Soccer: draws the match */
Z.drawMatch = function (context, state, t) {
  const geometry = geo(state);
  this.view(state);
  const shk =
    state.cel && state.t - state.cel.t < 0.45 && state.ph === 'after' ? Math.round(Math.sin(state.t * 90) * 2) : 0;
  const wrap = state.FBW,
    PPM = state.PPM;
  if (!fieldBuffer) fieldBuffer = document.createElement('canvas');
  if (fieldBuffer.width !== wrap || fieldBuffer.height !== BH) {
    fieldBuffer.width = wrap;
    fieldBuffer.height = BH;
  }
  const ctx = fieldBuffer.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  if (state.ph === 'lobby' || state.ph === 'count') {
    this.lobbyDraw(ctx, state, wrap);
  } else {
    const X = x => Math.round((x - state.cam.x) * PPM + wrap / 2) + shk,
      toY = y => Math.round((y - state.cam.y) * PPM * SQ + BH * 0.55),
      ZS = PPM * 0.8;
    const pc = pitch(PPM);
    ctx.fillStyle = '#2E8F1E';
    ctx.fillRect(0, 0, wrap, BH);
    ctx.drawImage(pc, Math.round(X(-MX)), Math.round(toY(-MY)));
    /* goals (back net first) */
    const goalD = (gx, s, front) => {
      // a goal with depth: posts lean back a little so the frame reads in 3D
      const k = GOAL_HEIGHT * ZS,
        lean = -s * Math.round(k * 0.32),
        frontX = X(gx),
        backX = X(gx - s * 2.2),
        project = (cam, y, z, l) => [cam + (l ? Math.round(lean * z) : 0), toY(y) - Math.round(k * z)];
      if (!front) {
        const T0 = project(frontX, G0, 1, 1),
          T1 = project(frontX, G1, 1, 1),
          B0 = project(backX, G0, 0.82, 1),
          B1 = project(backX, G1, 0.82, 1);
        ctx.fillStyle = 'rgba(255,255,255,.14)';
        ctx.beginPath();
        ctx.moveTo(T0[0], T0[1]);
        ctx.lineTo(T1[0], T1[1]);
        ctx.lineTo(B1[0], B1[1]);
        ctx.lineTo(B0[0], B0[1]);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(backX, toY(G0));
        ctx.lineTo(backX, toY(G1));
        ctx.lineTo(B1[0], B1[1]);
        ctx.lineTo(B0[0], B0[1]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
          const y = G0 + (GW * i) / 10,
            a = project(frontX, y, 1, 1),
            b = project(backX, y, 0.82, 1);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.lineTo(backX, toY(y));
          ctx.stroke();
        }
        for (let j = 1; j <= 4; j++) {
          const z = (0.82 * j) / 5,
            a = project(backX, G0, z, 1),
            b = project(backX, G1, z, 1);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        return;
      }
      const T0 = project(frontX, G0, 1, 1),
        T1 = project(frontX, G1, 1, 1);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(frontX, toY(G0));
      ctx.lineTo(T0[0], T0[1]);
      ctx.lineTo(T1[0], T1[1]);
      ctx.lineTo(frontX, toY(G1));
      ctx.globalAlpha = 0.25;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.lineWidth = 1;
    };
    goalD(0, 1, 0);
    goalD(L, -1, 0);
    if (state.wx === 'rain' || state.wx === 'snow' || state.wx === 'night') wx(ctx, state, wrap, t, 1);
    /* aim line */
    [0, 1].forEach(tm => {
      if (!state.hum[tm] || (state.live && tm !== state.me && !state.tv)) return;
      const aim = this.aimInfo(state, tm) || (state.aimN && state.aimN[tm]);
      if (!aim || state.ph !== 'play') return;
      const carrier = state.P[state.ball.o];
      if (!carrier) return;
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      const n = Math.round(aim.dist / 1.6);
      for (let i = 1; i <= n; i++) {
        const f = i / n,
          x = carrier.x + aim.ux * aim.dist * f,
          y = carrier.y + aim.uy * aim.dist * f,
          z = aim.loft ? 4 * f * (1 - f) * Math.min(9, aim.dist * 0.35) : 0;
        if (i % 2) ctx.fillRect(X(x) - 1, toY(y) - Math.round(z * ZS) - 1, 2, 2);
      }
      if (aim.mate >= 0 && state.P[aim.mate]) {
        const q = state.P[aim.mate],
          qx = X(q.x),
          qy = toY(q.y) - 22;
        ctx.font = '6px PS2P';
        const textWidth = Math.round(ctx.measureText('HAVE IT!').width + 8);
        ctx.fillStyle = '#fff';
        ctx.fillRect(qx - textWidth / 2, qy - 7, textWidth, 11);
        ctx.fillRect(qx - 1, qy + 4, 3, 3);
        T(ctx, 'HAVE IT!', qx, qy - 1, 6, '#111', 'center');
      }
      if (!aim.shot) {
        ctx.strokeStyle = '#FFE14A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(X(aim.tx), toY(aim.ty), 5, 3, 0, 0, 7);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFE14A';
        ctx.fillRect(X(goalX(state, tm)) - 2, toY(clamp(aim.cy, G0 - 5, G1 + 5)) - Math.round(ZS * 1.2) - 2, 4, 4);
      }
    });
    /* players + ball, sorted by depth */
    const ball = state.ball,
      list = state.P.filter(p => !p.off)
        .map(p => ({ y: p.y, p }))
        .concat([{ y: ball.y + 0.01, b: 1 }])
        .sort((a, b) => a.y - b.y);
    list.forEach(options => {
      if (options.b) {
        const bx = X(ball.x),
          by = toY(ball.y);
        ctx.fillStyle = 'rgba(0,0,0,.3)';
        ctx.fillRect(bx - 2, by, 4, 2);
        const bz = by - Math.round(ball.z * ZS) - 3;
        ctx.fillStyle = '#111';
        ctx.fillRect(bx - 2, bz - 1, 4, 4);
        ctx.fillStyle = '#fff';
        ctx.fillRect(bx - 1, bz, 2, 2);
        return;
      }
      const player = options.p,
        x = X(player.x),
        y = toY(player.y);
      if (x < -10 || x > wrap + 10) return;
      const ctl =
        state.hum[player.t] &&
        state.sel[player.t] === player.i &&
        state.ph === 'play' &&
        (!state.live || player.t === state.me || state.tv);
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(x - 4, y, 8, 2);
      if (ctl) {
        const cc = state.tv ? (player.t ? '#FF7AB6' : '#FFE14A') : '#FFE14A';
        ctx.strokeStyle = cc;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y + 1, 7, 3, 0, 0, 7);
        ctx.stroke();
        ctx.lineWidth = 1;
        if (ball.o !== player.i) {
          const ay = y - 28 - Math.round(Math.abs(Math.sin(t / 180)) * 3);
          ctx.fillStyle = cc;
          ctx.beginPath();
          ctx.moveTo(x - 4, ay);
          ctx.lineTo(x + 4, ay);
          ctx.lineTo(x, ay + 5);
          ctx.fill();
        }
      }
      const mv = hyp(player.vx, player.vy) > 0.6,
        fr = mv ? (Math.floor(t / 110 + player.i) % 2 ? 1 : 2) : 0,
        sl = player.sl > 0 || player.rsl,
        dn = player.dn > 0 && !sl;
      const o2 = spr(player.kit, player.sk, player.hr, fr, player.fa < 0, player.r === 'G');
      if (sl || dn) {
        ctx.save();
        ctx.translate(x, y - 3);
        ctx.rotate((((player.fa > 0 ? 1 : -1) * Math.PI) / 2) * (sl ? 1 : 0.9));
        ctx.drawImage(o2, -4, -7);
        ctx.restore();
      } else if (player.dvT && state.t - player.dvT < 0.7 && player.r === 'G') {
        ctx.save();
        ctx.translate(x, y - 6);
        ctx.rotate(((player.dive || 1) * Math.PI) / 2.6);
        ctx.drawImage(o2, -4, -7);
        ctx.restore();
      } else ctx.drawImage(o2, x - 4, y - 13);
      if (ctl || ball.o === player.i) {
        ctx.font = '6px PS2P';
        const nm = ctl && state.live && !state.tv ? 'YOU' : player.nm;
        T(ctx, nm, x, y - 19, 6, ctl ? '#FFE14A' : '#fff', 'center', '#000');
      }
    });
    goalD(0, 1, 1);
    goalD(L, -1, 1);
    if (state.wx === 'night' || state.wx === 'rain' || state.wx === 'snow') wx(ctx, state, wrap, t, 0);
    this.hudDraw(ctx, state, wrap, t, X, toY);
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(0, 0, wrap, BH);
    band(ctx, wrap, 'PAUSED', state.tv ? 'Press START on a phone to keep playing' : 'Tap anywhere to keep playing');
  }
  context.save();
  context.imageSmoothingEnabled = false;
  if (geometry.rot) {
    context.translate(100, 0);
    context.rotate(Math.PI / 2);
  } else context.scale(geometry.k, geometry.k);
  context.drawImage(fieldBuffer, 0, 0, geometry.W, 100);
  context.restore();
  context.imageSmoothingEnabled = true;
  const hud = document.getElementById('archud');
  if (hud) hud.style.display = 'none';
};
