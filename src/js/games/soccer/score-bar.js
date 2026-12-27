/* Retro Soccer: the score, the banners and the hints */
function wx(d, S, W, t, under) {
  if (S.wx === 'night' && !under) {
    d.fillStyle = 'rgba(6,10,30,.42)';
    d.fillRect(0, 0, W, BH);
    [0.12, 0.88].forEach(x => {
      const g = d.createRadialGradient(W * x, 8, 2, W * x, 8, 150);
      g.addColorStop(0, 'rgba(255,250,210,.28)');
      g.addColorStop(1, 'rgba(255,250,210,0)');
      d.fillStyle = g;
      d.fillRect(0, 0, W, BH);
    });
  }
  if (S.wx === 'rain' && !under) {
    d.strokeStyle = 'rgba(200,215,255,.45)';
    d.lineWidth = 1;
    const s = t / 1000;
    for (let i = 0; i < 80; i++) {
      const x = ((i * 53.3 + s * 90) % (W + 20)) - 10,
        y = (i * 29.1 + s * 260) % BH;
      d.beginPath();
      d.moveTo(x, y);
      d.lineTo(x - 3, y + 9);
      d.stroke();
    }
  }
  if (S.wx === 'snow' && !under) {
    d.fillStyle = 'rgba(255,255,255,.9)';
    const s = t / 1000;
    for (let i = 0; i < 70; i++) {
      const x = ((i * 61.7 + Math.sin(s + i) * 8 + s * 12) % (W + 6)) - 3,
        y = (i * 37.3 + s * 28) % BH;
      d.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3);
    }
  }
  if (S.wx === 'snow' && under) {
    d.fillStyle = 'rgba(255,255,255,.12)';
    d.fillRect(0, 0, W, BH);
  }
}
function band(d, W, s, sub, col) {
  const h = sub ? 40 : 28,
    y = Math.round(BH * 0.46 - h / 2);
  d.fillStyle = 'rgba(8,10,8,.82)';
  d.fillRect(16, y, W - 32, h);
  d.strokeStyle = 'rgba(255,255,255,.5)';
  d.lineWidth = 1;
  d.strokeRect(16.5, y + 0.5, W - 33, h - 1);
  T(
    d,
    s,
    W / 2,
    y + (sub ? 14 : h / 2 + 1),
    s.length > 22 ? 8 : s.length > 16 ? 10 : 12,
    col || '#fff',
    'center',
    '#000',
  );
  if (sub) T(d, sub, W / 2, y + 30, 6, '#DDE8D0', 'center');
}
function tbar(d, W, s, yy, tip) {
  const sz = s.length > 34 ? 7 : 8;
  d.font = sz + 'px PS2P';
  let lines = [s];
  if (d.measureText(s).width > W - 44) {
    const ws = s.split(' ');
    let a = '';
    const out = [];
    ws.forEach(x => {
      const tt = a ? a + ' ' + x : x;
      if (d.measureText(tt).width > W - 44 && a) {
        out.push(a);
        a = x;
      } else a = tt;
    });
    out.push(a);
    lines = out.slice(0, 3);
  }
  const w = Math.min(W - 24, Math.round(Math.max(...lines.map(l => d.measureText(l).width)) + 30)),
    h = lines.length * 12 + 8,
    y = Math.round((yy || BH * 0.42) - (lines.length - 1) * 6);
  d.fillStyle = tip ? 'rgba(20,60,140,.92)' : 'rgba(8,10,8,.86)';
  d.fillRect(Math.round(W / 2 - w / 2), y, w, h);
  d.strokeStyle = tip ? '#FFE14A' : 'rgba(255,255,255,.45)';
  d.strokeRect(Math.round(W / 2 - w / 2) + 0.5, y + 0.5, w - 1, h - 1);
  lines.forEach((l, i) => T(d, l, W / 2, y + 10 + i * 12, sz, '#fff', 'center'));
}
Z.hudDraw = function (d, S, W, t, X, Y) {
  const M = S.M,
    k0 = KITS[M.my.kit],
    k1 = KITS[M.op.kit];
  if (S.rp) {
    d.fillStyle = 'rgba(0,0,0,.6)';
    d.fillRect(70, 4, 74, 15);
    d.fillStyle = '#E4002B';
    d.fillRect(74, 9, 5, 5);
    T(d, 'REPLAY', 110, 12, 7, '#fff', 'center');
  } else {
    /* stopwatch + score bug */ const o0 = S.tv ? 4 : 70;
    d.fillStyle = 'rgba(10,12,10,.85)';
    d.fillRect(o0, 4, 30, 15);
    d.fillStyle = '#fff';
    d.beginPath();
    d.arc(o0 + 8, 11.5, 4.5, 0, 7);
    d.fill();
    d.fillStyle = '#111';
    d.fillRect(o0 + 8, 8, 1, 4);
    d.fillRect(o0 + 8, 11, 3, 1);
    T(d, `${S.min || 0}'`, o0 + 22, 12, 6, '#fff', 'center');
    const a = abbr(M.my.name),
      b = abbr(M.op.name),
      s = `${a} ${M.sc[0]} - ${M.sc[1]} ${b}`;
    d.font = '7px PS2P';
    const w = Math.round(d.measureText(s).width + 26);
    const sx = o0 + 33;
    d.fillStyle = '#F2F2F2';
    d.fillRect(sx, 4, w, 15);
    d.fillStyle = k0[0];
    d.fillRect(sx, 4, 5, 15);
    d.fillStyle = k1[0];
    d.fillRect(sx + w - 5, 4, 5, 15);
    T(d, s, sx + w / 2, 12, 7, '#111', 'center');
  }
  if (!S.live && !S.tv && S.ph !== 'ft') {
    const px = PAUSE_X(W);
    d.fillStyle = '#fff';
    d.fillRect(px - 4, 5, 3, 10);
    d.fillRect(px + 2, 5, 3, 10);
  }
  if (S.wx && S.wx !== 'clear' && !S.rp)
    T(d, { rain: 'RAIN', snow: 'SNOW', night: 'NIGHT' }[S.wx] || '', W - 6, 11, 6, '#fff', 'right', '#000');
  /* mini-map */
  if (S.ph === 'play' || S.ph === 'pre' || S.ph === 'after') {
    const mw = 56,
      mh = 36,
      mx = 4,
      my = BH - mh - 4;
    d.fillStyle = 'rgba(20,70,20,.75)';
    d.fillRect(mx, my, mw, mh);
    d.strokeStyle = 'rgba(255,255,255,.7)';
    d.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);
    d.beginPath();
    d.moveTo(mx + mw / 2, my);
    d.lineTo(mx + mw / 2, my + mh);
    d.stroke();
    S.P.forEach(p => {
      if (p.off) return;
      d.fillStyle = KITS[p.t ? M.op.kit : M.my.kit][0];
      d.fillRect(mx + Math.round((p.x / L) * mw) - 1, my + Math.round((p.y / WD) * mh) - 1, 2, 2);
    });
    d.fillStyle = '#fff';
    d.fillRect(mx + Math.round((S.ball.x / L) * mw) - 1, my + Math.round((S.ball.y / WD) * mh) - 1, 3, 3);
  }
  /* player card for whoever just got the ball on a human team */
  const o = S.ball.o >= 0 ? S.P[S.ball.o] : null;
  if (o && S.hum[o.t] && o.card && S.t - o.card < 2.2 && S.ph === 'play' && (!S.live || o.t === S.me)) {
    const cx = 64,
      cy = BH - 48;
    d.fillStyle = 'rgba(10,12,10,.88)';
    d.fillRect(cx, cy, 86, 44);
    d.fillStyle = o.kit[0];
    d.fillRect(cx, cy, 86, 9);
    T(d, o.nm, cx + 3, cy + 5, 6, '#fff', 'left', '#000');
    [
      ['SPD', o.spd],
      ['DRB', o.drb],
      ['TCK', o.tck],
      ['TEC', o.tec],
    ].forEach(([k, v], i) => T(d, `${k} ${v}`, cx + 3, cy + 15 + i * 8, 6, '#fff'));
    const FI = rsImg('faces');
    if (FI) {
      const fi = [...String(o.nm)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 16;
      d.drawImage(FI, (fi % 4) * 32, Math.floor(fi / 4) * 32, 32, 32, cx + 52, cy + 10, 32, 32);
    } else {
      d.fillStyle = o.sk;
      d.fillRect(cx + 52, cy + 16, 16, 16);
      d.fillStyle = o.hr;
      d.fillRect(cx + 52, cy + 14, 16, 5);
    }
  }
  {
    const o = S.ball.o >= 0 ? S.P[S.ball.o] : null;
    if (o && S.ph === 'play' && S.hum[o.t] && (!S.live || o.t === S.me || S.tv) && !this.aimInfo(S, o.t) && !S.setp) {
      const gx = goalX(S, o.t);
      if (hyp(gx - o.x, MID - o.y) < 26 && (gx - o.x) * dirOf(S, o.t) > 4) {
        const pl = Math.floor(t / 260) % 2;
        T(d, 'SHOOT!', X(o.x), Y(o.y) - 32, 7, pl ? '#FFE14A' : '#fff', 'center', '#000');
      }
    }
  }
  /* power bar while aiming */
  const A = S.tv ? this.aimInfo(S, 0) || this.aimInfo(S, 1) : S.hum[S.me] && this.aimInfo(S, S.me);
  if (A && S.ph === 'play') {
    const bw = 60,
      bx = W - bw - 8,
      by = BH - 14;
    d.fillStyle = 'rgba(0,0,0,.6)';
    d.fillRect(bx - 2, by - 2, bw + 4, 10);
    d.fillStyle = A.p > 0.86 && A.shot ? '#E4002B' : '#7CFC00';
    d.fillRect(bx, by, Math.round(bw * A.p), 6);
    T(d, A.shot ? 'SHOOT' : A.loft ? 'CROSS' : 'PASS', bx + bw / 2, by - 8, 6, '#fff', 'center', '#000');
  }
  /* text */
  if (S.ph === 'pre' || (S.tk && S.t - S.tk.t < 1.8 && S.ph === 'play')) tbar(d, W, S.tk ? S.tk.txt : '');
  if (S.ph === 'half') band(d, W, S.tk ? S.tk.txt : '', S.tk && S.tk.sub);
  if (S.ph === 'intro') {
    band(
      d,
      W,
      `${String(S.M.my.name).toUpperCase()} v ${String(S.M.op.name).toUpperCase()}`,
      S.M.label || 'Tap to kick off',
    );
  }
  if (S.cel && S.ph === 'after' && !S.rp && S.t - S.cel.t < 2.4) {
    const e = S.t - S.cel.t,
      K = KITS[S.cel.team ? M.op.kit : M.my.kit];
    if (e < 0.12) {
      d.fillStyle = 'rgba(255,255,255,.55)';
      d.fillRect(0, 0, W, BH);
    }
    for (let i = 0; i < 60; i++) {
      const x = (i * 37.7 + e * 20 * ((i % 5) + 1)) % W,
        y = ((i * 23.3) % 60) + e * 70 * (0.6 + (i % 4) * 0.2) - 20;
      d.fillStyle = [K[0], K[1], '#FFE14A'][i % 3];
      d.fillRect(Math.round(x), Math.round(y), 2, 3);
    }
  }
  if (S.res && !S.rp && (S.ph === 'after' || S.ph === 'ft')) {
    if (S.res.goal) {
      const s = 1 + Math.min(0.3, (S.t - S.res.t) * 0.6);
      d.save();
      d.translate(W / 2, BH * 0.4);
      d.scale(s, s);
      T(d, 'GOAL!', 2, 2, 26, '#000', 'center');
      T(d, 'GOAL!', 0, 0, 26, '#FFE14A', 'center', '#7A4B00');
      d.restore();
      T(d, S.res.sub, W / 2, BH * 0.4 + 26, 7, '#fff', 'center', '#000');
    } else {
      band(d, W, S.res.txt, S.res.sub, S.res.ok ? '#FFE14A' : '#fff');
      const TI = rsImg('trophy');
      if (S.res.fin && S.cfg && S.cfg.cup && S.liveRes && S.liveRes.w === 0 && TI) {
        const bob = Math.round(Math.sin(t / 200) * 2);
        d.drawImage(TI, Math.round(W / 2 - 24), Math.round(BH * 0.46 - 20 - 62 + bob), 48, 56);
        T(d, 'CUP WINNERS!', W / 2, BH * 0.46 + 30, 8, '#FFE14A', 'center', '#000');
      }
    }
  }
  if (S.ph === 'pen' && S.pen) {
    const P = S.pen,
      att = S.hum[P.t] && (P.t === S.me || S.tv),
      kp = S.hum[1 - P.t] && (1 - P.t === S.me || S.tv);
    if (!P.kick) {
      const yb = BH - 30;
      if (S.tv) tbar(d, W, 'PENALTY: shooter aims on the phone, keeper picks X, A or B', yb);
      else if (att) tbar(d, W, 'Drag toward the goal and let go to shoot', yb);
      else if (kp)
        tbar(
          d,
          W,
          P.dv == null
            ? 'Tap above or below the keeper to dive'
            : P.dv
              ? 'Diving ' + (P.dv < 0 ? 'up' : 'down')
              : 'Staying in the middle',
          yb,
        );
    }
    if (S.pens) T(d, `PENS ${S.pens.k[0]}-${S.pens.k[1]}`, W - 6, 24, 6, '#FFE14A', 'right', '#000');
    const pd = S.in[P.t] && S.in[P.t].pd,
      pc = S.in[P.t] && S.in[P.t].pc;
    if (att && pd && pc) {
      d.strokeStyle = '#FFE14A';
      d.beginPath();
      d.moveTo(pd.bx, pd.by);
      d.lineTo(pc.bx, pc.by);
      d.stroke();
    }
  }
  if (S.ph === 'play' && S.tip) {
    tbar(d, W, S.tip.txt, BH - 84, 1);
  }
  if (S.pop && S.t - S.pop.t < 2.5) {
    d.fillStyle = 'rgba(30,90,30,.9)';
    d.fillRect(W / 2 - 80, 22, 160, 16);
    T(d, S.pop.txt, W / 2, 30, 6, '#fff', 'center');
  }
};
Z.lobbyDraw = function (d, S, W) {
  d.fillStyle = '#1F7A1F';
  d.fillRect(0, 0, W, BH);
  for (let i = 0; i < 12; i++) {
    d.fillStyle = i % 2 ? '#2A8F2A' : '#237F23';
    d.fillRect(0, i * 20, W, 20);
  }
  const N = S.net,
    o = other(me);
  band(
    d,
    W,
    S.ph === 'count'
      ? `KICK OFF IN ${Math.max(1, Math.ceil((N && N.goAt ? N.goAt - performance.now() : S.goN || 0) / 1000))}`
      : `Waiting for ${String(nameOf(o))}`,
    S.ph === 'count' ? 'Get ready' : 'Ask them to tap Play live on their phone',
  );
};
/* quit/forfeit + finish hook */

Z.goalXp = (S, t) => goalX(S, t);
/* for the TV pads */
Z.tvSwitch = function (S, t) {
  const B = S.ball,
    c = S.P.filter(p => p.t === t && p.r !== 'G' && !p.off && p.i !== S.sel[t]).sort(
      (a, b) => hyp(a.x - B.x, a.y - B.y) - hyp(b.x - B.x, b.y - B.y),
    );
  if (c[0]) {
    S.sel[t] = c[0].i;
    S.selT = S.t + 1.2;
    gnFxS('tok');
  }
};
Z.tvSlide = function (S, t) {
  const p = S.P[S.sel[t]];
  if (!p) return;
  const sk = S.stk && S.stk[t];
  let dx, dy;
  if (sk && hyp(sk.x, sk.y) > 0.2) {
    dx = sk.x;
    dy = sk.y;
  } else {
    dx = S.ball.x - p.x;
    dy = (S.ball.y - p.y) * SQ;
  }
  this.slide(S, t, dx, dy);
};
Z.tvDrib = function (S, t) {
  if (!this.hasBall(S, t)) return;
  const d = dirOf(S, t),
    sk = S.stk && S.stk[t];
  this.dribble(S, t, d * 1, sk ? sk.y * 0.6 : 0);
};
