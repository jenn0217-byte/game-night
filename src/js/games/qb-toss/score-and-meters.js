/* QB Toss: the score, the kick meters and one picture of the game */
function box(ctx, s, x, y, sz, col) {
  ctx.font = `${sz}px PS2P`;
  const mw = ((ctx.canvas && ctx.canvas.width) || 400) * 0.9 - sz * 1.6;
  let L = [s];
  if (ctx.measureText(s).width > mw) {
    L = [];
    let cur = '';
    for (const wd of String(s).split(' ')) {
      const t = cur ? cur + ' ' + wd : wd;
      if (cur && ctx.measureText(t).width > mw) {
        L.push(cur);
        cur = wd;
      } else cur = t;
    }
    L.push(cur);
  }
  const textWidth = Math.max(...L.map(t => ctx.measureText(t).width)),
    lh = Math.round(sz * 1.5),
    w = Math.round(textWidth + sz * 1.6),
    h = Math.round(sz * 0.7 + lh * L.length);
  x = Math.round(x - w / 2);
  y = Math.round(
    y - h / 2 - (L.length > 1 && y > ((ctx.canvas && ctx.canvas.height) || 240) * 0.7 ? (lh * (L.length - 1)) / 2 : 0),
  );
  ctx.fillStyle = '#000';
  ctx.fillRect(x, y, w, h);
  L.forEach((t, k) =>
    T(ctx, t, x + w / 2, y + Math.round(sz * 0.35) + lh * k + lh / 2 + 1, sz, col || '#fff', 'center'),
  );
}
function band(ctx, W, s, sub, col) {
  const h = sub ? 40 : 30,
    y = Math.round(BH * 0.46 - h / 2);
  ctx.fillStyle = 'rgba(8,12,6,.78)';
  ctx.fillRect(0, y, W, h);
  T(ctx, s, W / 2, y + (sub ? 14 : h / 2 + 1), s.length > 18 ? 11 : 14, col || '#fff', 'center', '#000');
  if (sub) T(ctx, sub, W / 2, y + 31, 7, '#DDE8D0', 'center');
}
function blueButton(ctx, B, s) {
  ctx.fillStyle = '#fff';
  ctx.fillRect(B.x - B.w / 2 - 2, B.y - B.h / 2 - 2, B.w + 4, B.h + 4);
  ctx.fillStyle = '#2A62E8';
  ctx.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
  ctx.fillStyle = '#1846B8';
  ctx.fillRect(B.x - B.w / 2, B.y + B.h / 2 - 3, B.w, 3);
  T(ctx, s, B.x, B.y, 7, '#fff', 'center');
}
function dialog(ctx, width, q, b0, b1) {
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  ctx.fillRect(0, 15, width, BH - 15);
  ctx.font = '7px PS2P';
  const bw = Math.round(ctx.measureText(q).width + 20);
  ctx.fillStyle = '#fff';
  ctx.fillRect(width / 2 - bw / 2 - 2, BH * 0.42 - 14, bw + 4, 28);
  ctx.fillStyle = '#2A62E8';
  ctx.fillRect(width / 2 - bw / 2, BH * 0.42 - 12, bw, 24);
  T(ctx, q, width / 2, BH * 0.42, 7, '#fff', 'center');
  if (b0) blueButton(ctx, qbButtonBox(width, 0), b0);
  if (b1) blueButton(ctx, qbButtonBox(width, 1), b1);
}
function hud(ctx, state, W) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, 15);
  if (state.live) {
    const [a, b] = hostPoints(state),
      hn = state.persp ? state.M.op.name : state.M.my.name,
      gn = state.persp ? state.M.my.name : state.M.op.name;
    T(ctx, `${abbr(hn)} ${a}  ${abbr(gn)} ${b}`, 30, 8, 8, '#fff');
  } else
    T(
      ctx,
      `${abbr(state.M.my.name)} ${myPoints(state)}  ${abbr(state.M.op.name)} ${opPoints(state)}`,
      30,
      8,
      8,
      '#fff',
    );
  if (
    state.live &&
    state.net &&
    !state.final &&
    (state.net.gone || (state.net.ot && performance.now() - state.net.ot > LiveLink.SILENT_MS))
  )
    box(ctx, `${String(nameOf(other(me))).toUpperCase()} LOST CONNECTION`, W / 2, 26, 7, '#FF8A8A');
  const q = quarterOf(state);
  T(ctx, `${q > 4 ? 'OT' : qn[q - 1] + ' Qtr'} ${minutesText(state.clk)}`, W * 0.5 - 8, 8, 8, '#fff', 'center');
  const px = pauseX(W);
  if (!state.live && !state.tv) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(px - 4, 3, 3, 10);
    ctx.fillRect(px + 2, 3, 3, 10);
  }
  if (playLines(state))
    T(
      ctx,
      `${viewRole(state) === 'd' ? 'D · ' : ''}${qn[Math.min(3, state.down - 1)]} & ${yardsToGo(state)}`,
      W - 10,
      8,
      8,
      '#fff',
      'right',
    );
  if (state.ph === 'cpu' || state.ph === 'toss' || (state.cpuRes && state.res)) return;
  const playerLabel =
    viewRole(state) === 'd' && state.uD && !state.kr
      ? `${state.uD.nm} [${state.uD.r}] · YOU`
      : state.kk
        ? `${state.ros.K.n} [K]`
        : state.car
          ? `${state.car.nm} [${state.car.r}]`
          : state.kr
            ? `${state.ros.RB.n} [KR]`
            : `${state.ros.QB.n} [QB]`;
  ctx.fillStyle = '#F2D21B';
  ctx.beginPath();
  ctx.arc(12, BH - 9, 4.5, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.fillRect(10, BH - 11, 1, 1);
  ctx.fillRect(13, BH - 11, 1, 1);
  ctx.fillRect(10, BH - 8, 4, 1);
  T(ctx, playerLabel, 21, BH - 8, 7, '#111', 'left');
}
function drawKickMeter(ctx, state, width) {
  const kick = state.kk;
  if (!kick || state.res || state.ph !== 'kick' || kick.done) return;
  const meterWidth = 110,
    bx = Math.round(width / 2 - meterWidth / 2),
    by = 20,
    [g0, g1] = Q.kZone(state);
  ctx.fillStyle = '#000';
  ctx.fillRect(bx - 2, by - 2, meterWidth + 4, 14);
  ctx.fillStyle = '#E02424';
  ctx.fillRect(bx, by, Math.round(meterWidth * g0), 10);
  ctx.fillStyle = '#2BD12B';
  ctx.fillRect(bx + Math.round(meterWidth * g0), by, Math.round(meterWidth * (g1 - g0)), 10);
  ctx.fillStyle = '#000';
  ctx.fillRect(bx + Math.round(meterWidth * g1), by, meterWidth - Math.round(meterWidth * g1), 10);
  if (kick.st !== 'aim') {
    const p = kick.st === 'pow' ? Q.kPow(state) : kick.p;
    ctx.fillStyle = '#fff';
    ctx.fillRect(bx + Math.round(meterWidth * p) - 1, by - 3, 3, 16);
  }
  const kr0 = kick.kind === 'ko' ? 'd' : 'o',
    vr0 = viewRole(state);
  if (vr0 !== 'tv' && vr0 !== kr0) box(ctx, 'Their kick', width * 0.48, BH - 30, 7);
  else if (kick.st === 'aim') box(ctx, 'Tap to set direction', width * 0.48, BH - 30, 7);
  else if (kick.st === 'pow') box(ctx, 'Tap to set power', width * 0.48, BH - 30, 7);
  box(
    ctx,
    kick.kind === 'xp'
      ? 'EXTRA POINT'
      : kick.kind === 'punt'
        ? kick.res
          ? `PUNT ${kick.res} YARDS`
          : 'PUNT'
        : kick.kind === 'ko'
          ? kick.res
            ? `KICKOFF ${kick.res} YARDS`
            : 'KICKOFF'
          : `FIELD GOAL ${kick.dist} YDS`,
    width * 0.48,
    BH * 0.3,
    7,
    '#FFE14A',
  );
}
Q.drawGame = function (context, state, t) {
  const geometry = geo(state),
    view = this.view(state);
  if (state.dpos) {
    CUR.o = state.M.op.pal;
    CUR.d = state.M.my.pal;
  } else {
    CUR.o = state.M.my.pal;
    CUR.d = state.M.op.pal;
  }
  const role = viewRole(state);
  if (!windowBuffer) windowBuffer = document.createElement('canvas');
  if (windowBuffer.width !== view.VW || windowBuffer.height !== view.VH) {
    windowBuffer.width = view.VW;
    windowBuffer.height = view.VH;
  }
  if (!fieldBuffer) fieldBuffer = document.createElement('canvas');
  if (fieldBuffer.width !== view.W || fieldBuffer.height !== BH) {
    fieldBuffer.width = view.W;
    fieldBuffer.height = BH;
  }
  const ctx = windowBuffer.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  world(ctx, state, t, view);
  const pen = fieldBuffer.getContext('2d');
  pen.imageSmoothingEnabled = false;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.drawImage(windowBuffer, 0, 0, view.VW, view.VH, 0, 0, view.VW * view.z, view.VH * view.z);
  drawWeather(pen, state, view.W, t);
  hud(pen, state, view.W);
  const width = view.W;
  drawKickMeter(pen, state, width);

  if (state.ph === 'intro') {
    pen.fillStyle = '#2B63D9';
    pen.fillRect(0, 0, width, BH);
    pen.fillStyle = '#1E4FB8';
    pen.fillRect(0, BH - 40, width, 40);
    const rect = (x, y, c) => {
      pen.fillStyle = c;
      pen.fillRect(x - 1, y - 4, 3, 9);
      pen.fillRect(x - 4, y - 1, 9, 3);
      pen.fillRect(x - 3, y - 3, 7, 7);
    };
    rect(width / 2 - 92, 20, '#E03A3A');
    rect(width / 2 - 80, 20, '#fff');
    rect(width / 2 - 68, 20, '#1A2A55');
    rect(width / 2 + 68, 20, '#1A2A55');
    rect(width / 2 + 80, 20, '#fff');
    rect(width / 2 + 92, 20, '#E03A3A');
    T(pen, 'NEXT GAME', width / 2, 21, 11, '#fff', 'center', '#123A9A');
    const big = (tm, x, flip) => {
      const o = spr('st', tm, 1, flip);
      pen.fillStyle = 'rgba(10,30,90,.45)';
      pen.fillRect(x - 28, 124, 56, 6);
      pen.drawImage(o, x - 22, 40, 45, o.height * 5);
    };
    big('o', width * 0.27, true);
    big('d', width * 0.73, false);
    const stars = (x, y, n, col) => {
      for (let k = 0; k < 5; k++) {
        const sx = x + k * 9;
        pen.fillStyle = k < n ? col : 'rgba(255,255,255,.25)';
        pen.fillRect(sx + 2, y - 3, 3, 7);
        pen.fillRect(sx, y - 1, 7, 3);
        pen.fillRect(sx + 1, y, 5, 3);
      }
    };
    const ln = (x, a, rec, off, def) => {
      T(pen, String(a).toUpperCase().slice(0, 14), x, 140, 10, '#fff', 'center', '#123A9A');
      T(pen, rec || '', x, 153, 7, '#fff', 'center');
      T(pen, 'OFFENSE', x - 6, 168, 6, '#fff', 'right');
      stars(x + 2, 168, off, '#7FB2FF');
      T(pen, 'DEFENSE', x - 6, 181, 6, '#fff', 'right');
      stars(x + 2, 181, def, '#FF6B6B');
    };
    const opT = state.M.op,
      R0 = state.ros,
      myOff = Math.round((R0.QB.s + R0.RB.s + R0.WR1.s + R0.WR2.s + R0.TE.s) / 5);
    ln(width * 0.27, state.M.my.name, state.cfg.myRec, myOff, R0.DEF.s);
    ln(width * 0.73, opT.name, state.cfg.opRec, opT.off || 3, opT.def || 3);
    if (state.M.label) T(pen, state.M.label.toUpperCase(), width / 2, 90, 8, '#fff', 'center', '#123A9A');
    const B = qbButtonBox(width, 1);
    blueButton(pen, B, 'PLAY  >');
    blueButton(pen, undoBadge(width), 'UNIFORMS');
  }
  if (state.ph === 'toss' && state.toss) {
    const toss = state.toss;
    if (toss.st === 'call')
      dialog(
        pen,
        width,
        state.M.label ? `${state.M.label}: call the coin toss` : 'Coin toss: call it',
        'HEADS',
        'TAILS',
      );
    else if (toss.st === 'flip') {
      band(pen, width, 'COIN TOSS', `You called ${toss.call === 'H' ? 'heads' : 'tails'}...`);
    } else if (toss.st === 'won')
      dialog(pen, width, `It's ${toss.res === 'H' ? 'heads' : 'tails'}! You won the toss`, 'RECEIVE', 'KICK');
    else
      band(
        pen,
        width,
        `IT'S ${toss.res === 'H' ? 'HEADS' : 'TAILS'}`,
        `${state.M.op.name} won the toss and will receive`,
      );
  }
  if (state.ph === 'krpre')
    band(
      pen,
      width,
      state.live ? (role === 'o' ? 'YOU RECEIVE' : 'YOU KICK OFF') : 'GET READY!',
      `${quarterOf(state) > 4 ? 'OVERTIME' : qn[quarterOf(state) - 1] + ' QUARTER'} · KICKOFF${(state.M.mode === 'h2h' || state.live) && state.M.last ? ' · ' + state.M.last : ''}`,
    );
  if (state.kr && state.knee && state.car && !state.car.go && state.t - state.knee < 1.3)
    box(pen, 'Tap to take a knee', width * 0.46, BH - 30, 7, '#FFE14A');
  if (state.ph === 'cpu' && state.cpu) {
    const i = Math.min(state.cpu.msgs.length - 1, Math.floor((state.t - state.cpu.t0) / 1.5));
    box(pen, state.cpu.msgs[i], width * 0.46, BH * 0.42, 7);
  }
  if (state.ph === 'pre' && role === 'd') {
    if (state.t - state.gr < 1.4)
      band(
        pen,
        width,
        'DEFENSE',
        state.kickNote || `${state.live ? state.M.my.name : state.M.op.name} ${state.live ? 'has' : 'have'} the ball`,
      );
    else {
      box(pen, `${qn[Math.min(3, state.down - 1)]} & ${yardsToGo(state)}`, width * 0.46, BH * 0.76, 7);
      box(
        pen,
        state.plays < 3
          ? state.tv
            ? 'SWITCH on the phone picks your defender'
            : 'Call MAN, ZONE or BLITZ up top. Tap a defender to control him'
          : 'Defense',
        width / 2,
        BH - 30,
        8,
        '#FFE14A',
      );
    }
  } else if (state.ph === 'pre') {
    if (state.t - state.gr < 1.4)
      band(pen, width, 'GET READY!', state.M.mode === 'h2h' && state.M.last && state.plays === 0 ? state.M.last : '');
    else if (state.dlg)
      dialog(
        pen,
        width,
        state.dlg === 'fg' ? 'Kick a field goal or play 4th down?' : 'Play 4th down or punt?',
        '4TH DOWN',
        state.dlg === 'fg' ? 'FIELD GOAL' : 'PUNT',
      );
    else {
      box(pen, `${qn[Math.min(3, state.down - 1)]} & ${yardsToGo(state)}`, width * 0.46, BH * 0.76, 7);
      if (state.plays < 2)
        box(
          pen,
          state.tv
            ? 'Drag back on the phone to throw, or tap RUN'
            : state.pk
              ? 'Pick a play up top. Tap to snap, then tap a receiver button to throw'
              : 'Tap to snap, then tap a receiver button to throw',
          width / 2,
          BH - 30,
          8,
          '#FFE14A',
        );
    }
  }
  if (role === 'd' && state.ph === 'live' && !state.kr && state.plays < 4)
    box(
      pen,
      state.tv
        ? 'Joystick to move. Touch the runner to tackle. JUMP for passes'
        : 'Drag to move. Touch the runner to tackle. Tap to jump',
      width / 2,
      BH - 30,
      8,
      '#FFE14A',
    );
  if (role === 'o' && state.car && state.ph === 'live' && state.plays < 4 && !(state.knee && !state.car.go))
    box(pen, 'Swipe up/down to dodge, back to slow, forward to dive', width / 2, BH - 30, 8, '#FFE14A');
  if (state.res && !state.rp && state.t - state.res.t < (state.res.fin ? 3.1 : 1.85)) {
    const th = x =>
      state.live && role === 'd' && !state.res.fin && x
        ? String(x).replace(/YOUR/g, 'THEIR').replace(/Your/g, 'Their')
        : x;
    band(pen, width, th(state.res.txt), th(state.res.sub), state.res.ok ? '#FFE14A' : '#fff');
  }
  if (state.pop) {
    const x = 8,
      y = BH - 46,
      head = state.pop.head || 'NEW RECORD!';
    pen.font = '6px PS2P';
    const textWidth = Math.max(122, Math.round(pen.measureText(state.pop.txt).width + 16));
    pen.fillStyle = '#fff';
    pen.fillRect(x, y, textWidth, 30);
    pen.fillStyle = '#4E8A2C';
    pen.fillRect(x + 2, y + 2, textWidth - 4, 26);
    pen.fillStyle = '#fff';
    pen.fillRect(x + textWidth / 2 - 40, y - 8, 80, 10);
    pen.fillStyle = '#4E8A2C';
    pen.fillRect(x + textWidth / 2 - 38, y - 6, 76, 8);
    T(pen, head, x + textWidth / 2, y - 1, 6, '#fff', 'center', '#000');
    T(pen, state.pop.txt, x + textWidth / 2, y + 16, 6, '#fff', 'center');
  }
  drawPlayExtras(pen, state, width, t);
  attempt(() => {
    drawQbIcons(pen, state, width, t);
    qbFlash(pen, state, width);
    drawQbSwitch(pen, state, width);
  });
  if (state.paused) {
    pen.fillStyle = 'rgba(0,0,0,.55)';
    pen.fillRect(0, 15, width, BH - 15);
    band(pen, width, 'PAUSED', state.tv ? 'Press START on a phone to keep playing' : 'Tap anywhere to keep playing');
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
  const element = document.getElementById('archud');
  if (element) element.style.display = 'none';
};
