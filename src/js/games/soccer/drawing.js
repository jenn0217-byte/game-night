/* Retro Soccer: draws the match */
Z.drawMatch = function (c, S, t) {
  const G = geo(S);
  this.view(S);
  const shk = S.cel && S.t - S.cel.t < 0.45 && S.ph === 'after' ? Math.round(Math.sin(S.t * 90) * 2) : 0;
  const W = S.FBW,
    PPM = S.PPM;
  if (!FBUF) FBUF = document.createElement('canvas');
  if (FBUF.width !== W || FBUF.height !== BH) {
    FBUF.width = W;
    FBUF.height = BH;
  }
  const d = FBUF.getContext('2d');
  d.imageSmoothingEnabled = false;
  d.setTransform(1, 0, 0, 1, 0, 0);
  d.globalAlpha = 1;
  if (S.ph === 'lobby' || S.ph === 'count') {
    this.lobbyDraw(d, S, W);
  } else {
    const X = x => Math.round((x - S.cam.x) * PPM + W / 2) + shk,
      Y = y => Math.round((y - S.cam.y) * PPM * SQ + BH * 0.55),
      ZS = PPM * 0.8;
    const pc = pitch(PPM);
    d.fillStyle = '#2E8F1E';
    d.fillRect(0, 0, W, BH);
    d.drawImage(pc, Math.round(X(-MX)), Math.round(Y(-MY)));
    /* goals (back net first) */
    const goalD = (gx, s, front) => {
      // a goal with depth: posts lean back a little so the frame reads in 3D
      const k = GH * ZS,
        lean = -s * Math.round(k * 0.32),
        xf = X(gx),
        xb = X(gx - s * 2.2),
        P = (x, y, z, l) => [x + (l ? Math.round(lean * z) : 0), Y(y) - Math.round(k * z)];
      if (!front) {
        const T0 = P(xf, G0, 1, 1),
          T1 = P(xf, G1, 1, 1),
          B0 = P(xb, G0, 0.82, 1),
          B1 = P(xb, G1, 0.82, 1);
        d.fillStyle = 'rgba(255,255,255,.14)';
        d.beginPath();
        d.moveTo(T0[0], T0[1]);
        d.lineTo(T1[0], T1[1]);
        d.lineTo(B1[0], B1[1]);
        d.lineTo(B0[0], B0[1]);
        d.fill();
        d.beginPath();
        d.moveTo(xb, Y(G0));
        d.lineTo(xb, Y(G1));
        d.lineTo(B1[0], B1[1]);
        d.lineTo(B0[0], B0[1]);
        d.fill();
        d.strokeStyle = 'rgba(255,255,255,.5)';
        d.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
          const y = G0 + (GW * i) / 10,
            a = P(xf, y, 1, 1),
            b = P(xb, y, 0.82, 1);
          d.beginPath();
          d.moveTo(a[0], a[1]);
          d.lineTo(b[0], b[1]);
          d.lineTo(xb, Y(y));
          d.stroke();
        }
        for (let j = 1; j <= 4; j++) {
          const z = (0.82 * j) / 5,
            a = P(xb, G0, z, 1),
            b = P(xb, G1, z, 1);
          d.beginPath();
          d.moveTo(a[0], a[1]);
          d.lineTo(b[0], b[1]);
          d.stroke();
        }
        return;
      }
      const T0 = P(xf, G0, 1, 1),
        T1 = P(xf, G1, 1, 1);
      d.strokeStyle = '#000';
      d.lineWidth = 4;
      d.lineCap = 'round';
      d.beginPath();
      d.moveTo(xf, Y(G0));
      d.lineTo(T0[0], T0[1]);
      d.lineTo(T1[0], T1[1]);
      d.lineTo(xf, Y(G1));
      d.globalAlpha = 0.25;
      d.stroke();
      d.globalAlpha = 1;
      d.strokeStyle = '#fff';
      d.lineWidth = 2;
      d.stroke();
      d.lineCap = 'butt';
      d.lineWidth = 1;
    };
    goalD(0, 1, 0);
    goalD(L, -1, 0);
    if (S.wx === 'rain' || S.wx === 'snow' || S.wx === 'night') wx(d, S, W, t, 1);
    /* aim line */
    [0, 1].forEach(tm => {
      if (!S.hum[tm] || (S.live && tm !== S.me && !S.tv)) return;
      const A = this.aimInfo(S, tm) || (S.aimN && S.aimN[tm]);
      if (!A || S.ph !== 'play') return;
      const c = S.P[S.ball.o];
      if (!c) return;
      d.fillStyle = 'rgba(255,255,255,.9)';
      const n = Math.round(A.dist / 1.6);
      for (let i = 1; i <= n; i++) {
        const f = i / n,
          x = c.x + A.ux * A.dist * f,
          y = c.y + A.uy * A.dist * f,
          z = A.loft ? 4 * f * (1 - f) * Math.min(9, A.dist * 0.35) : 0;
        if (i % 2) d.fillRect(X(x) - 1, Y(y) - Math.round(z * ZS) - 1, 2, 2);
      }
      if (A.mate >= 0 && S.P[A.mate]) {
        const q = S.P[A.mate],
          qx = X(q.x),
          qy = Y(q.y) - 22;
        d.font = '6px PS2P';
        const tw = Math.round(d.measureText('HAVE IT!').width + 8);
        d.fillStyle = '#fff';
        d.fillRect(qx - tw / 2, qy - 7, tw, 11);
        d.fillRect(qx - 1, qy + 4, 3, 3);
        T(d, 'HAVE IT!', qx, qy - 1, 6, '#111', 'center');
      }
      if (!A.shot) {
        d.strokeStyle = '#FFE14A';
        d.lineWidth = 1;
        d.beginPath();
        d.ellipse(X(A.tx), Y(A.ty), 5, 3, 0, 0, 7);
        d.stroke();
      } else {
        d.fillStyle = '#FFE14A';
        d.fillRect(X(goalX(S, tm)) - 2, Y(clamp(A.cy, G0 - 5, G1 + 5)) - Math.round(ZS * 1.2) - 2, 4, 4);
      }
    });
    /* players + ball, sorted by depth */
    const B = S.ball,
      list = S.P.filter(p => !p.off)
        .map(p => ({ y: p.y, p }))
        .concat([{ y: B.y + 0.01, b: 1 }])
        .sort((a, b) => a.y - b.y);
    list.forEach(o => {
      if (o.b) {
        const bx = X(B.x),
          by = Y(B.y);
        d.fillStyle = 'rgba(0,0,0,.3)';
        d.fillRect(bx - 2, by, 4, 2);
        const bz = by - Math.round(B.z * ZS) - 3;
        d.fillStyle = '#111';
        d.fillRect(bx - 2, bz - 1, 4, 4);
        d.fillStyle = '#fff';
        d.fillRect(bx - 1, bz, 2, 2);
        return;
      }
      const p = o.p,
        x = X(p.x),
        y = Y(p.y);
      if (x < -10 || x > W + 10) return;
      const ctl = S.hum[p.t] && S.sel[p.t] === p.i && S.ph === 'play' && (!S.live || p.t === S.me || S.tv);
      d.fillStyle = 'rgba(0,0,0,.28)';
      d.fillRect(x - 4, y, 8, 2);
      if (ctl) {
        const cc = S.tv ? (p.t ? '#FF7AB6' : '#FFE14A') : '#FFE14A';
        d.strokeStyle = cc;
        d.lineWidth = 2;
        d.beginPath();
        d.ellipse(x, y + 1, 7, 3, 0, 0, 7);
        d.stroke();
        d.lineWidth = 1;
        if (B.o !== p.i) {
          const ay = y - 28 - Math.round(Math.abs(Math.sin(t / 180)) * 3);
          d.fillStyle = cc;
          d.beginPath();
          d.moveTo(x - 4, ay);
          d.lineTo(x + 4, ay);
          d.lineTo(x, ay + 5);
          d.fill();
        }
      }
      const mv = hyp(p.vx, p.vy) > 0.6,
        fr = mv ? (Math.floor(t / 110 + p.i) % 2 ? 1 : 2) : 0,
        sl = p.sl > 0 || p.rsl,
        dn = p.dn > 0 && !sl;
      const o2 = spr(p.kit, p.sk, p.hr, fr, p.fa < 0, p.r === 'G');
      if (sl || dn) {
        d.save();
        d.translate(x, y - 3);
        d.rotate((((p.fa > 0 ? 1 : -1) * Math.PI) / 2) * (sl ? 1 : 0.9));
        d.drawImage(o2, -4, -7);
        d.restore();
      } else if (p.dvT && S.t - p.dvT < 0.7 && p.r === 'G') {
        d.save();
        d.translate(x, y - 6);
        d.rotate(((p.dive || 1) * Math.PI) / 2.6);
        d.drawImage(o2, -4, -7);
        d.restore();
      } else d.drawImage(o2, x - 4, y - 13);
      if (ctl || B.o === p.i) {
        d.font = '6px PS2P';
        const nm = ctl && S.live && !S.tv ? 'YOU' : p.nm;
        T(d, nm, x, y - 19, 6, ctl ? '#FFE14A' : '#fff', 'center', '#000');
      }
    });
    goalD(0, 1, 1);
    goalD(L, -1, 1);
    if (S.wx === 'night' || S.wx === 'rain' || S.wx === 'snow') wx(d, S, W, t, 0);
    this.hudDraw(d, S, W, t, X, Y);
  }
  if (S.paused) {
    d.fillStyle = 'rgba(0,0,0,.55)';
    d.fillRect(0, 0, W, BH);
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
