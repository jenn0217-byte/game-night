/* QB Toss: the score, the kick meters and one picture of the game */
function box(d, s, x, y, sz, col) {
  d.font = `${sz}px PS2P`;
  const mw = ((d.canvas && d.canvas.width) || 400) * 0.9 - sz * 1.6;
  let L = [s];
  if (d.measureText(s).width > mw) {
    L = [];
    let cur = '';
    for (const wd of String(s).split(' ')) {
      const t = cur ? cur + ' ' + wd : wd;
      if (cur && d.measureText(t).width > mw) {
        L.push(cur);
        cur = wd;
      } else cur = t;
    }
    L.push(cur);
  }
  const tw = Math.max(...L.map(t => d.measureText(t).width)),
    lh = Math.round(sz * 1.5),
    w = Math.round(tw + sz * 1.6),
    h = Math.round(sz * 0.7 + lh * L.length);
  x = Math.round(x - w / 2);
  y = Math.round(
    y - h / 2 - (L.length > 1 && y > ((d.canvas && d.canvas.height) || 240) * 0.7 ? (lh * (L.length - 1)) / 2 : 0),
  );
  d.fillStyle = '#000';
  d.fillRect(x, y, w, h);
  L.forEach((t, k) => T(d, t, x + w / 2, y + Math.round(sz * 0.35) + lh * k + lh / 2 + 1, sz, col || '#fff', 'center'));
}
function band(d, W, s, sub, col) {
  const h = sub ? 40 : 30,
    y = Math.round(BH * 0.46 - h / 2);
  d.fillStyle = 'rgba(8,12,6,.78)';
  d.fillRect(0, y, W, h);
  T(d, s, W / 2, y + (sub ? 14 : h / 2 + 1), s.length > 18 ? 11 : 14, col || '#fff', 'center', '#000');
  if (sub) T(d, sub, W / 2, y + 31, 7, '#DDE8D0', 'center');
}
function blueBtn(d, B, s) {
  d.fillStyle = '#fff';
  d.fillRect(B.x - B.w / 2 - 2, B.y - B.h / 2 - 2, B.w + 4, B.h + 4);
  d.fillStyle = '#2A62E8';
  d.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
  d.fillStyle = '#1846B8';
  d.fillRect(B.x - B.w / 2, B.y + B.h / 2 - 3, B.w, 3);
  T(d, s, B.x, B.y, 7, '#fff', 'center');
}
function dialog(d, W, q, b0, b1) {
  d.fillStyle = 'rgba(255,255,255,.45)';
  d.fillRect(0, 15, W, BH - 15);
  d.font = '7px PS2P';
  const bw = Math.round(d.measureText(q).width + 20);
  d.fillStyle = '#fff';
  d.fillRect(W / 2 - bw / 2 - 2, BH * 0.42 - 14, bw + 4, 28);
  d.fillStyle = '#2A62E8';
  d.fillRect(W / 2 - bw / 2, BH * 0.42 - 12, bw, 24);
  T(d, q, W / 2, BH * 0.42, 7, '#fff', 'center');
  if (b0) blueBtn(d, BTN(W, 0), b0);
  if (b1) blueBtn(d, BTN(W, 1), b1);
}
function hud(d, S, W) {
  d.fillStyle = '#000';
  d.fillRect(0, 0, W, 15);
  if (S.live) {
    const [a, b] = hostPts(S),
      hn = S.persp ? S.M.op.name : S.M.my.name,
      gn = S.persp ? S.M.my.name : S.M.op.name;
    T(d, `${abbr(hn)} ${a}  ${abbr(gn)} ${b}`, 30, 8, 8, '#fff');
  } else T(d, `${abbr(S.M.my.name)} ${myPts(S)}  ${abbr(S.M.op.name)} ${opPts(S)}`, 30, 8, 8, '#fff');
  if (S.live && S.net && !S.final && (S.net.gone || (S.net.ot && performance.now() - S.net.ot > 8000)))
    box(d, `${String(nameOf(other(me))).toUpperCase()} LOST CONNECTION`, W / 2, 26, 7, '#FF8A8A');
  const q = qtr(S);
  T(d, `${q > 4 ? 'OT' : qn[q - 1] + ' Qtr'} ${mmss(S.clk)}`, W * 0.5 - 8, 8, 8, '#fff', 'center');
  const px = PAUSE_X(W);
  if (!S.live && !S.tv) {
    d.fillStyle = '#fff';
    d.fillRect(px - 4, 3, 3, 10);
    d.fillRect(px + 2, 3, 3, 10);
  }
  if (playLines(S))
    T(d, `${vRole(S) === 'd' ? 'D · ' : ''}${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W - 10, 8, 8, '#fff', 'right');
  if (S.ph === 'cpu' || S.ph === 'toss' || (S.cpuRes && S.res)) return;
  const nm =
    vRole(S) === 'd' && S.uD && !S.kr
      ? `${S.uD.nm} [${S.uD.r}] · YOU`
      : S.kk
        ? `${S.ros.K.n} [K]`
        : S.car
          ? `${S.car.nm} [${S.car.r}]`
          : S.kr
            ? `${S.ros.RB.n} [KR]`
            : `${S.ros.QB.n} [QB]`;
  d.fillStyle = '#F2D21B';
  d.beginPath();
  d.arc(12, BH - 9, 4.5, 0, 7);
  d.fill();
  d.fillStyle = '#111';
  d.fillRect(10, BH - 11, 1, 1);
  d.fillRect(13, BH - 11, 1, 1);
  d.fillRect(10, BH - 8, 4, 1);
  T(d, nm, 21, BH - 8, 7, '#111', 'left');
}
function kickHud(d, S, W) {
  const K = S.kk;
  if (!K || S.res || S.ph !== 'kick' || K.done) return;
  const bw = 110,
    bx = Math.round(W / 2 - bw / 2),
    by = 20,
    [g0, g1] = Q.kZone(S);
  d.fillStyle = '#000';
  d.fillRect(bx - 2, by - 2, bw + 4, 14);
  d.fillStyle = '#E02424';
  d.fillRect(bx, by, Math.round(bw * g0), 10);
  d.fillStyle = '#2BD12B';
  d.fillRect(bx + Math.round(bw * g0), by, Math.round(bw * (g1 - g0)), 10);
  d.fillStyle = '#000';
  d.fillRect(bx + Math.round(bw * g1), by, bw - Math.round(bw * g1), 10);
  if (K.st !== 'aim') {
    const p = K.st === 'pow' ? Q.kPow(S) : K.p;
    d.fillStyle = '#fff';
    d.fillRect(bx + Math.round(bw * p) - 1, by - 3, 3, 16);
  }
  const kr0 = K.kind === 'ko' ? 'd' : 'o',
    vr0 = vRole(S);
  if (vr0 !== 'tv' && vr0 !== kr0) box(d, 'Their kick', W * 0.48, BH - 30, 7);
  else if (K.st === 'aim') box(d, 'Tap to set direction', W * 0.48, BH - 30, 7);
  else if (K.st === 'pow') box(d, 'Tap to set power', W * 0.48, BH - 30, 7);
  box(
    d,
    K.kind === 'xp'
      ? 'EXTRA POINT'
      : K.kind === 'punt'
        ? K.res
          ? `PUNT ${K.res} YARDS`
          : 'PUNT'
        : K.kind === 'ko'
          ? K.res
            ? `KICKOFF ${K.res} YARDS`
            : 'KICKOFF'
          : `FIELD GOAL ${K.dist} YDS`,
    W * 0.48,
    BH * 0.3,
    7,
    '#FFE14A',
  );
}
Q.drawGame = function (c, S, t) {
  const G = geo(S),
    V = this.view(S);
  if (S.dpos) {
    CUR.o = S.M.op.pal;
    CUR.d = S.M.my.pal;
  } else {
    CUR.o = S.M.my.pal;
    CUR.d = S.M.op.pal;
  }
  const VR = vRole(S);
  if (!WB) WB = document.createElement('canvas');
  if (WB.width !== V.VW || WB.height !== V.VH) {
    WB.width = V.VW;
    WB.height = V.VH;
  }
  if (!FBUF) FBUF = document.createElement('canvas');
  if (FBUF.width !== V.W || FBUF.height !== BH) {
    FBUF.width = V.W;
    FBUF.height = BH;
  }
  const b = WB.getContext('2d');
  b.imageSmoothingEnabled = false;
  b.setTransform(1, 0, 0, 1, 0, 0);
  world(b, S, t, V);
  const d = FBUF.getContext('2d');
  d.imageSmoothingEnabled = false;
  d.setTransform(1, 0, 0, 1, 0, 0);
  d.drawImage(WB, 0, 0, V.VW, V.VH, 0, 0, V.VW * V.z, V.VH * V.z);
  wxDraw(d, S, V.W, t);
  hud(d, S, V.W);
  const W = V.W;
  kickHud(d, S, W);

  if (S.ph === 'intro') {
    d.fillStyle = '#2B63D9';
    d.fillRect(0, 0, W, BH);
    d.fillStyle = '#1E4FB8';
    d.fillRect(0, BH - 40, W, 40);
    const st = (x, y, c) => {
      d.fillStyle = c;
      d.fillRect(x - 1, y - 4, 3, 9);
      d.fillRect(x - 4, y - 1, 9, 3);
      d.fillRect(x - 3, y - 3, 7, 7);
    };
    st(W / 2 - 92, 20, '#E03A3A');
    st(W / 2 - 80, 20, '#fff');
    st(W / 2 - 68, 20, '#1A2A55');
    st(W / 2 + 68, 20, '#1A2A55');
    st(W / 2 + 80, 20, '#fff');
    st(W / 2 + 92, 20, '#E03A3A');
    T(d, 'NEXT GAME', W / 2, 21, 11, '#fff', 'center', '#123A9A');
    const big = (tm, x, flip) => {
      const o = spr('st', tm, 1, flip);
      d.fillStyle = 'rgba(10,30,90,.45)';
      d.fillRect(x - 28, 124, 56, 6);
      d.drawImage(o, x - 22, 40, 45, o.height * 5);
    };
    big('o', W * 0.27, true);
    big('d', W * 0.73, false);
    const stars = (x, y, n, col) => {
      for (let k = 0; k < 5; k++) {
        const sx = x + k * 9;
        d.fillStyle = k < n ? col : 'rgba(255,255,255,.25)';
        d.fillRect(sx + 2, y - 3, 3, 7);
        d.fillRect(sx, y - 1, 7, 3);
        d.fillRect(sx + 1, y, 5, 3);
      }
    };
    const ln = (x, a, rec, off, def) => {
      T(d, String(a).toUpperCase().slice(0, 14), x, 140, 10, '#fff', 'center', '#123A9A');
      T(d, rec || '', x, 153, 7, '#fff', 'center');
      T(d, 'OFFENSE', x - 6, 168, 6, '#fff', 'right');
      stars(x + 2, 168, off, '#7FB2FF');
      T(d, 'DEFENSE', x - 6, 181, 6, '#fff', 'right');
      stars(x + 2, 181, def, '#FF6B6B');
    };
    const opT = S.M.op,
      R0 = S.ros,
      myOff = Math.round((R0.QB.s + R0.RB.s + R0.WR1.s + R0.WR2.s + R0.TE.s) / 5);
    ln(W * 0.27, S.M.my.name, S.cfg.myRec, myOff, R0.DEF.s);
    ln(W * 0.73, opT.name, S.cfg.opRec, opT.off || 3, opT.def || 3);
    if (S.M.label) T(d, S.M.label.toUpperCase(), W / 2, 90, 8, '#fff', 'center', '#123A9A');
    const B = BTN(W, 1);
    blueBtn(d, B, 'PLAY  >');
    blueBtn(d, UB(W), 'UNIFORMS');
  }
  if (S.ph === 'toss' && S.toss) {
    const T0 = S.toss;
    if (T0.st === 'call')
      dialog(d, W, S.M.label ? `${S.M.label}: call the coin toss` : 'Coin toss: call it', 'HEADS', 'TAILS');
    else if (T0.st === 'flip') {
      band(d, W, 'COIN TOSS', `You called ${T0.call === 'H' ? 'heads' : 'tails'}...`);
    } else if (T0.st === 'won')
      dialog(d, W, `It's ${T0.res === 'H' ? 'heads' : 'tails'}! You won the toss`, 'RECEIVE', 'KICK');
    else band(d, W, `IT'S ${T0.res === 'H' ? 'HEADS' : 'TAILS'}`, `${S.M.op.name} won the toss and will receive`);
  }
  if (S.ph === 'krpre')
    band(
      d,
      W,
      S.live ? (VR === 'o' ? 'YOU RECEIVE' : 'YOU KICK OFF') : 'GET READY!',
      `${qtr(S) > 4 ? 'OVERTIME' : qn[qtr(S) - 1] + ' QUARTER'} · KICKOFF${(S.M.mode === 'h2h' || S.live) && S.M.last ? ' · ' + S.M.last : ''}`,
    );
  if (S.kr && S.knee && S.car && !S.car.go && S.t - S.knee < 1.3)
    box(d, 'Tap to take a knee', W * 0.46, BH - 30, 7, '#FFE14A');
  if (S.ph === 'cpu' && S.cpu) {
    const i = Math.min(S.cpu.msgs.length - 1, Math.floor((S.t - S.cpu.t0) / 1.5));
    box(d, S.cpu.msgs[i], W * 0.46, BH * 0.42, 7);
  }
  if (S.ph === 'pre' && VR === 'd') {
    if (S.t - S.gr < 1.4)
      band(d, W, 'DEFENSE', S.kickNote || `${S.live ? S.M.my.name : S.M.op.name} ${S.live ? 'has' : 'have'} the ball`);
    else {
      box(d, `${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W * 0.46, BH * 0.76, 7);
      box(
        d,
        S.plays < 3
          ? S.tv
            ? 'SWITCH on the phone picks your defender'
            : 'Call MAN, ZONE or BLITZ up top. Tap a defender to control him'
          : 'Defense',
        W / 2,
        BH - 30,
        8,
        '#FFE14A',
      );
    }
  } else if (S.ph === 'pre') {
    if (S.t - S.gr < 1.4) band(d, W, 'GET READY!', S.M.mode === 'h2h' && S.M.last && S.plays === 0 ? S.M.last : '');
    else if (S.dlg)
      dialog(
        d,
        W,
        S.dlg === 'fg' ? 'Kick a field goal or play 4th down?' : 'Play 4th down or punt?',
        '4TH DOWN',
        S.dlg === 'fg' ? 'FIELD GOAL' : 'PUNT',
      );
    else {
      box(d, `${qn[Math.min(3, S.down - 1)]} & ${togo(S)}`, W * 0.46, BH * 0.76, 7);
      if (S.plays < 2)
        box(
          d,
          S.tv
            ? 'Drag back on the phone to throw, or tap RUN'
            : S.pk
              ? 'Pick a play up top. Tap to snap, then tap a receiver button to throw'
              : 'Tap to snap, then tap a receiver button to throw',
          W / 2,
          BH - 30,
          8,
          '#FFE14A',
        );
    }
  }
  if (VR === 'd' && S.ph === 'live' && !S.kr && S.plays < 4)
    box(
      d,
      S.tv
        ? 'Joystick to move. Touch the runner to tackle. JUMP for passes'
        : 'Drag to move. Touch the runner to tackle. Tap to jump',
      W / 2,
      BH - 30,
      8,
      '#FFE14A',
    );
  if (VR === 'o' && S.car && S.ph === 'live' && S.plays < 4 && !(S.knee && !S.car.go))
    box(d, 'Swipe up/down to dodge, back to slow, forward to dive', W / 2, BH - 30, 8, '#FFE14A');
  if (S.res && !S.rp && S.t - S.res.t < (S.res.fin ? 3.1 : 1.85)) {
    const th = x =>
      S.live && VR === 'd' && !S.res.fin && x ? String(x).replace(/YOUR/g, 'THEIR').replace(/Your/g, 'Their') : x;
    band(d, W, th(S.res.txt), th(S.res.sub), S.res.ok ? '#FFE14A' : '#fff');
  }
  if (S.pop) {
    const x = 8,
      y = BH - 46,
      hd = S.pop.head || 'NEW RECORD!';
    d.font = '6px PS2P';
    const tw = Math.max(122, Math.round(d.measureText(S.pop.txt).width + 16));
    d.fillStyle = '#fff';
    d.fillRect(x, y, tw, 30);
    d.fillStyle = '#4E8A2C';
    d.fillRect(x + 2, y + 2, tw - 4, 26);
    d.fillStyle = '#fff';
    d.fillRect(x + tw / 2 - 40, y - 8, 80, 10);
    d.fillStyle = '#4E8A2C';
    d.fillRect(x + tw / 2 - 38, y - 6, 76, 8);
    T(d, hd, x + tw / 2, y - 1, 6, '#fff', 'center', '#000');
    T(d, S.pop.txt, x + tw / 2, y + 16, 6, '#fff', 'center');
  }
  xtraDraw(d, S, W, t);
  try {
    qbIcoDraw(d, S, W, t);
    qbFlash(d, S, W);
    qbSwDraw(d, S, W);
  } catch (e) {
    report(e);
  }
  if (S.paused) {
    d.fillStyle = 'rgba(0,0,0,.55)';
    d.fillRect(0, 15, W, BH - 15);
    band(d, W, 'PAUSED', S.tv ? 'Press START on a phone to keep playing' : 'Tap anywhere to keep playing');
  }
  c.save();
  c.imageSmoothingEnabled = false;
  if (G.rot) {
    c.translate(100, 0);
    c.rotate(Math.PI / 2);
  } else c.scale(G.k, G.k);
  c.drawImage(FBUF, 0, 0, G.W, 100);
  c.restore();
  c.imageSmoothingEnabled = true;
  const h = document.getElementById('archud');
  if (h) h.style.display = 'none';
};
