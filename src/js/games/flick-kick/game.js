/* Flick Kick */
arcDefine('flick', {
  title: 'Flick Kick',
  blurb: 'Flick the ball past a moving goalie. 10 kicks.',
  c1: '#2BB673',
  c2: '#166534',
});

/*
 * Flick Kick v2: Flick Kick Football look. Behind-the-ball camera, floodlit stadium with crowd and ad
 * boards, goal in perspective with a real net, keeper who dives, a wall from kick 4, wind, top-bin
 * and target bonuses.
 */
(() => {
  const FK = { n: 10 };

  function fkG(H) {
    const gT = H * 0.17,
      gB = H * 0.5;
    return { gT, gB, gL: 5, gR: 95, hor: H * 0.38, bY: H * 0.83 };
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function fkStatic(c, H, rnd) {
    const G = fkG(H);
    let g = c.createLinearGradient(0, 0, 0, H * 0.3);
    g.addColorStop(0, '#0B1630');
    g.addColorStop(1, '#1D3768');
    c.fillStyle = g;
    c.fillRect(0, 0, 100, H);
    /* floodlights */
    for (const x of [10, 90]) {
      c.fillStyle = '#2A3448';
      c.fillRect(x - 0.6, H * 0.02, 1.2, H * 0.14);
      c.fillStyle = '#E9F1FF';
      rr(c, x - 6, H * 0.015, 12, 3.4, 0.8);
      c.fill();
      const rg = c.createRadialGradient(x, H * 0.03, 1, x, H * 0.03, 28);
      rg.addColorStop(0, 'rgba(255,255,240,.45)');
      rg.addColorStop(1, 'rgba(255,255,240,0)');
      c.fillStyle = rg;
      c.fillRect(0, 0, 100, H * 0.4);
    }
    /* stands: three tiers of crowd */
    const sT = H * 0.075,
      sB = H * 0.33;
    g = c.createLinearGradient(0, sT, 0, sB);
    g.addColorStop(0, '#1E2A44');
    g.addColorStop(1, '#2C3B5E');
    c.fillStyle = g;
    c.fillRect(0, sT, 100, sB - sT);
    const CR = ['#E63946', '#F1FAEE', '#FFD60A', '#3A86FF', '#FF7AB6', '#2EC4B6', '#FB8500', '#FFFFFF', '#8338EC'];
    for (let y = sT + 1; y < sB - 1; y += 1.35) {
      for (let x = 0.6; x < 100; x += 1.35) {
        c.fillStyle = CR[Math.floor(rnd() * CR.length)];
        c.globalAlpha = 0.55 + rnd() * 0.35;
        c.beginPath();
        c.arc(x + (rnd() - 0.5) * 0.4, y, 0.45, 0, 7);
        c.fill();
      }
    }
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(0,0,0,.25)';
    for (const y of [sT + (sB - sT) * 0.33, sT + (sB - sT) * 0.66]) c.fillRect(0, y, 100, 0.5);
    /* ad boards */
    const aY = H * 0.33,
      aH = H * 0.03;
    {
      const INK = '#2A2035',
        bw = 12.5;
      const bunny = (cx, cy, r) => {
        c.lineWidth = r * 0.16;
        c.strokeStyle = INK;
        for (const s of [-1, 1]) {
          c.save();
          c.translate(cx + s * r * 0.42, cy - r * 1.05);
          c.rotate(s * 0.22);
          c.fillStyle = '#fff';
          c.beginPath();
          c.ellipse(0, 0, r * 0.3, r * 0.85, 0, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = '#FFB3CF';
          c.beginPath();
          c.ellipse(0, r * 0.08, r * 0.13, r * 0.55, 0, 0, 7);
          c.fill();
          c.restore();
        }
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(cx, cy, r * 1.02, r * 0.9, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = '#FFB3CF';
        for (const s of [-1, 1]) {
          c.beginPath();
          c.arc(cx + s * r * 0.6, cy + r * 0.25, r * 0.2, 0, 7);
          c.fill();
        }
        c.fillStyle = INK;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.arc(cx + s * r * 0.36, cy - r * 0.08, r * 0.13, 0, 7);
          c.fill();
        }
        c.fillStyle = '#FF6FA5';
        c.beginPath();
        c.ellipse(cx, cy + r * 0.2, r * 0.13, r * 0.09, 0, 0, 7);
        c.fill();
      };
      const carrot = (cx, cy, r) => {
        c.save();
        c.translate(cx, cy);
        c.rotate(-0.5);
        c.lineWidth = r * 0.16;
        c.strokeStyle = INK;
        c.fillStyle = '#3FB950';
        for (const a of [-0.45, 0, 0.45]) {
          c.beginPath();
          c.ellipse(Math.sin(a) * r * 0.5, -r * 1.05, r * 0.2, r * 0.5, a, 0, 7);
          c.fill();
          c.stroke();
        }
        c.fillStyle = '#FF8A1F';
        c.beginPath();
        c.moveTo(-r * 0.55, -r * 0.65);
        c.quadraticCurveTo(0, -r * 0.95, r * 0.55, -r * 0.65);
        c.lineTo(0, r * 1.15);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      };
      const heart = (cx, cy, r) => {
        c.lineWidth = r * 0.16;
        c.strokeStyle = INK;
        c.fillStyle = '#FF5C8A';
        c.beginPath();
        c.moveTo(cx, cy + r * 0.95);
        c.bezierCurveTo(cx - r * 1.7, cy - r * 0.2, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.45);
        c.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.7, cy - r * 0.2, cx, cy + r * 0.95);
        c.fill();
        c.stroke();
      };
      const B = [
        ['#FFD60A', 't'],
        ['#FFD1E3', 'b'],
        ['#C9F2D0', 'c'],
        ['#CFE8FF', 'b'],
        ['#FFF1C9', 'h'],
        ['#E3D5FF', 'b'],
        ['#FFE0C2', 'c'],
        ['#FFD60A', 't'],
      ];
      for (let i = 0; i < 8; i++) {
        const [bg, k] = B[i],
          x = i * bw,
          cx = x + bw / 2,
          cy = aY + aH / 2;
        c.fillStyle = bg;
        c.fillRect(x, aY, bw, aH);
        c.fillStyle = 'rgba(255,255,255,.35)';
        c.fillRect(x, aY, bw, aH * 0.14);
        c.fillStyle = 'rgba(0,0,0,.18)';
        c.fillRect(x + bw - 0.25, aY, 0.25, aH);
        if (k === 't') {
          c.fillStyle = INK;
          c.font = mgFont(aH * 0.58, 900);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('LAVI', cx, cy + 0.2);
        } else if (k === 'b') bunny(cx, cy + aH * 0.16, aH * 0.3);
        else if (k === 'c') carrot(cx, cy + aH * 0.05, aH * 0.3);
        else heart(cx, cy, aH * 0.3);
      }
    }
    /* pitch: mowed stripes in perspective */
    const top = aY + aH;
    for (let i = 0; i < 14; i++) {
      const f0 = Math.pow(i / 14, 1.7),
        f1 = Math.pow((i + 1) / 14, 1.7),
        y0 = top + (H - top) * f0,
        y1 = top + (H - top) * f1;
      c.fillStyle = i % 2 ? '#3E9E4A' : '#47AD52';
      c.fillRect(0, y0, 100, y1 - y0 + 0.2);
    }
    g = c.createLinearGradient(0, top, 0, H);
    g.addColorStop(0, 'rgba(0,30,0,.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, top, 100, H - top);
    /* lines: goal line, six-yard box, 18-yard box, penalty arc */
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 0.45;
    const P = (x, d) => {
      const y = G.gB + (H * 1.05 - G.gB) * Math.pow(d, 1.25),
        k = 1 + d * 1.6;
      return [50 + (x - 50) * k, y];
    };
    const ln = pts => {
      c.beginPath();
      pts.forEach(([x, d], i) => {
        const [X, Y] = P(x, d);
        i ? c.lineTo(X, Y) : c.moveTo(X, Y);
      });
      c.stroke();
    };
    ln([
      [-40, 0],
      [140, 0],
    ]);
    ln([
      [36, 0],
      [36, 0.08],
      [64, 0.08],
      [64, 0],
    ]);
    ln([
      [20, 0],
      [20, 0.26],
      [80, 0.26],
      [80, 0],
    ]);
    c.beginPath();
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.05) {
      const [X, Y] = P(50 + Math.cos(a) * 11, 0.26 + Math.sin(a) * 0.08);
      a === 0.25 ? c.moveTo(X, Y) : c.lineTo(X, Y);
    }
    c.stroke();
    /* goal: net back, side nets, posts and bar */
    const nb = 3,
      nT = G.gT + 2.4,
      nL = G.gL + 4.5,
      nR = G.gR - 4.5;
    c.fillStyle = 'rgba(225,232,245,.42)';
    c.beginPath();
    c.moveTo(G.gL, G.gT);
    c.lineTo(G.gR, G.gT);
    c.lineTo(nR, nT);
    c.lineTo(nR, G.gB - nb);
    c.lineTo(nL, G.gB - nb);
    c.lineTo(nL, nT);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = 0.18;
    for (let x = nL; x <= nR; x += 1.2) {
      c.beginPath();
      c.moveTo(x, nT);
      c.lineTo(x, G.gB - nb);
      c.stroke();
    }
    for (let y = nT; y <= G.gB - nb; y += 1.2) {
      c.beginPath();
      c.moveTo(nL, y);
      c.lineTo(nR, y);
      c.stroke();
    }
    for (let k = 0; k <= 1; k += 0.2) {
      c.beginPath();
      c.moveTo(G.gL + (nL - G.gL) * k, G.gT + (nT - G.gT) * k);
      c.lineTo(G.gL + (nL - G.gL) * k, G.gB - nb * k);
      c.stroke();
      c.beginPath();
      c.moveTo(G.gR + (nR - G.gR) * k, G.gT + (nT - G.gT) * k);
      c.lineTo(G.gR + (nR - G.gR) * k, G.gB - nb * k);
      c.stroke();
    }
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.fillRect(G.gL, G.gB - 0.2, G.gR - G.gL, 0.8);
    const post = (x0, y0, x1, y1) => {
      c.strokeStyle = '#C9CED8';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
      c.strokeStyle = '#fff';
      c.lineWidth = 0.55;
      c.beginPath();
      c.moveTo(x0 - 0.2, y0);
      c.lineTo(x1 - 0.2, y1);
      c.stroke();
    };
    post(G.gL, G.gB, G.gL, G.gT);
    post(G.gR, G.gB, G.gR, G.gT);
    post(G.gL, G.gT, G.gR, G.gT);
    return G;
  }
  const FKW = new Image();
  FKW.src = 'gi/7d1b188ee1fbbd.webp?v=1';
  function fkWallP(c, x, y) {
    if (FKW.complete && FKW.naturalWidth) {
      const h = 25,
        w = (h * FKW.naturalWidth) / FKW.naturalHeight;
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.beginPath();
      c.ellipse(x, y, 5.6, 1.4, 0, 0, 7);
      c.fill();
      const sm = c.imageSmoothingEnabled;
      c.imageSmoothingEnabled = false;
      c.drawImage(FKW, x - w / 2, y - h + 0.4, w, h);
      c.imageSmoothingEnabled = sm;
    } else fkPlayer(c, x, y, 1, '#E63946', 'wall');
  }
  function fkPlayer(c, x, y, s, shirt, pose, skin) {
    /* little footballer, feet at (x,y), height ~14*s */
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.ellipse(0, 0, 3.6, 0.9, 0, 0, 7);
    c.fill();
    const arm = pose === 'dive' ? -1 : 0;
    c.fillStyle = '#1B1F2B';
    c.fillRect(-1.9, -5, 1.5, 5);
    c.fillRect(0.4, -5, 1.5, 5);
    c.fillStyle = '#fff';
    c.fillRect(-2.1, -5.6, 4.2, 1.3);
    c.fillStyle = shirt;
    rr(c, -2.6, -11, 5.2, 6.2, 1.2);
    c.fill();
    c.fillRect(-4.3, -10.6 + arm * 3, 1.8, 4.6);
    c.fillRect(2.5, -10.6 + arm * 3, 1.8, 4.6);
    c.fillStyle = skin || '#E9B48A';
    c.beginPath();
    c.arc(0, -12.8, 1.9, 0, 7);
    c.fill();
    c.fillStyle = '#3A2418';
    c.beginPath();
    c.arc(0, -13.4, 1.9, Math.PI, 0);
    c.fill();
    c.restore();
  }
  function fkBall(c, x, y, r, rot) {
    const sp = window.GNSP && GNSP.keeper3;
    if (sp && sp.ok) {
      c.save();
      c.translate(x, y);
      c.rotate(rot || 0);
      c.drawImage(sp.img, -r * 1.06, -r * 1.06, r * 2.12, r * 2.12);
      c.restore();
      return;
    }
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#C7CCD6');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.fill();
    c.fillStyle = '#1E2233';
    const pent = (px, py, pr) => {
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * 1.2566;
        c.lineTo(px + Math.cos(a) * pr, py + Math.sin(a) * pr);
      }
      c.fill();
    };
    pent(0, 0, r * 0.34);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 1.2566;
      c.save();
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.clip();
      pent(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, r * 0.26);
      c.restore();
    }
    c.strokeStyle = 'rgba(0,0,0,.35)';
    c.lineWidth = r * 0.07;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.stroke();
    c.restore();
  }
  arcDefine('flick', {
    title: 'Flick Kick',
    blurb: 'Bend it past the keeper. 10 kicks.',
    c1: '#2BB673',
    c2: '#166534',
    how: 'Swipe up from the ball to shoot. Curve your swipe to bend it. Top corners and the target score more. 10 kicks.',
    rules: [
      'Most points in 10 kicks wins',
      'Swipe up from the ball toward the goal. A longer, faster swipe goes higher.',
      'Curve your swipe to bend the ball.',
      'Goal 10, top corner 30, through the gold target 50. The keeper gets quicker each kick.',
    ],
    icon: arcIco(
      '#2BB673',
      '<rect x="6" y="7" width="26" height="13" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M6 7l26 13M32 7L6 20" stroke="rgba(255,255,255,.3)" stroke-width=".6"/><circle cx="19" cy="29" r="4.2" fill="#fff"/><path d="M19 25l2 2.4-2 2.4-2-2.4z" fill="#1E2233"/>',
    ),
    /*
     * FK3+FK4: animated jointed keeper (FK4); no replay, soft sounds, kick fires mid-swipe with a
     * contact moment, keeper in front of the net and dives to the ball, target hits burst
     */
    init(S) {
      S.kick = 0;
      S.ball = null;
      S.res = [];
      this.setup(S);
    },
    setup(S) {
      const r = S.rnd;
      S.bx = 50 + (r() - 0.5) * 24;
      S.wind = 0;
      S.wall = 0;
      S.gk = { x: 50, dir: r() < 0.5 ? -1 : 1, dive: 0, dx: 0, dv: null };
      S.tg = S.kick >= 1 && r() < 0.7 ? { x: 26 + r() * 48, y: 0.3 + r() * 0.45 } : null;
    },
    hud: S => `kick ${Math.min(10, S.kick + 1)} of 10`,
    down(S, p) {
      /* the score pill sits over the canvas: a tap there explains scoring */
      if (p.y < 11 && p.x > 18 && p.x < 82) {
        try {
          toast('Goal 10 · top corner 30 · gold target 50');
        } catch (e) {
          report(e);
        }
        fkSnd('touch');
        return;
      }
      if (!S.ball && !S.wait) {
        S.sw = [{ ...p, t: performance.now() }];
        fkSnd('touch');
      }
    },
    move(S, p) {
      if (!S.sw) return;
      S.sw.push({ ...p, t: performance.now() });
      /* a long swipe kicks right away, no need to lift the finger */
      const a = S.sw[0];
      if (a.y - p.y >= 34 && S.sw.length >= 3) {
        const w = S.sw;
        S.sw = null;
        this.shoot(S, w);
      }
    },
    up(S, p) {
      const w = S.sw;
      S.sw = null;
      if (!w || S.ball || w.length < 2) return;
      this.shoot(S, w);
    },
    shoot(S, w) {
      if (S.ball || S.wait) return;
      /* time the swipe from when the finger really starts moving, so a slow start doesn't weaken the kick */
      const s0 = w[0];
      let i0 = 0;
      while (i0 < w.length - 2 && Math.hypot(w[i0 + 1].x - s0.x, w[i0 + 1].y - s0.y) < 1.5) i0++;
      const a = w[0],
        b = w[w.length - 1];
      if (a.y - b.y < 6) return;
      const G = fkG(S.H);
      const mid = w[Math.floor(w.length / 2)],
        curve = (mid.x - (a.x + b.x) / 2) * -1.1,
        len = a.y - b.y,
        dt = Math.max(30, b.t - w[i0].t),
        sp = (len / dt) * 16;
      const h = Math.max(-0.05, Math.min(1.35, (sp - 2) / 6 + (len - 15) / 110));
      const tx = S.bx + ((b.x - a.x) / Math.max(6, a.y - b.y)) * (G.bY - G.gB) * 0.9 + S.wind * 2.2 - curve * 0.4;
      S.ball = {
        t: 0,
        hold: 0.05,
        dur: Math.max(0.46, 0.92 - sp / 15),
        x0: S.bx,
        y0: G.bY,
        tx,
        ty: G.gB - h * (G.gB - G.gT),
        h,
        curve: curve + S.wind * 1.4,
        pw: Math.min(1, sp / 9),
      };
      S.kfx = { t: performance.now(), x: S.bx, y: G.bY, pw: S.ball.pw };
      fkSnd('kick', S.ball.pw);
      try {
        navigator.vibrate && navigator.vibrate(14);
      } catch (e) {
        report(e);
      }
    },
    /* keeper: decides once, dives so his glove meets the ball (save) or stretches and just misses */
    plan(S, B) {
      const G = fkG(S.H),
        g = S.gk,
        gx = B.tx,
        gy = B.ty,
        inG = gx > G.gL + 0.8 && gx < G.gR - 0.8 && gy > G.gT + 0.6 && gy < G.gB,
        dist = gx - g.x,
        reach = 19 + S.kick * 0.7;
      const save = inG && Math.abs(dist) < reach && gy > G.gT + 4.5;
      const side = dist < 0 ? -1 : 1,
        t0 = B.t;
      if (!inG && Math.abs(dist) > reach + 14) {
        g.dv = { idle: 1 };
        return;
      }
      let tx = gx,
        ty = gy;
      if (!save) {
        const sh = Math.abs(dist) >= reach ? Math.min(Math.abs(dist) - reach * 0.75, 7) + 5 : 6;
        tx = gx - side * sh;
        if (gy < G.gT + 4.5) ty = gy + 6;
      }
      const stand = Math.abs(tx - g.x) < 5;
      g.dv = {
        side,
        save,
        stand,
        t0,
        sx: g.x + side * (stand ? 2.5 : 5),
        sy: G.gB - 12,
        tx: Math.max(G.gL - 2, Math.min(G.gR + 2, tx)),
        ty: Math.min(G.gB - 2, ty),
      };
    },
    glove(S) {
      const g = S.gk,
        d = g.dv,
        B = S.ball;
      if (!d || d.idle || !B) return null;
      const u = Math.max(0, Math.min(1, (B.t - d.t0) / Math.max(0.05, 1 - d.t0))),
        e = 1 - Math.pow(1 - u, 2.2);
      let x = d.sx + (d.tx - d.sx) * e,
        y = d.sy + (d.ty - d.sy) * e - Math.sin(e * Math.PI) * 2.5;
      /* after the moment: a save holds on, then he drops to the grass */
      if (B.res && B.t > B.tr) {
        const f = Math.min(1, Math.max(0, (B.t - B.tr - 0.35) / 0.55));
        y += (fkG(S.H).gB - 3 - y) * f * f;
      }
      return { x, y, u };
    },
    step(S, dt) {
      const G = fkG(S.H),
        g = S.gk,
        spd = 14 + S.kick * 3.2;
      g.set = (g.set || 0) + ((S.sw || (S.ball && !g.dv) ? 1 : 0) - (g.set || 0)) * Math.min(1, dt * 10);
      if (!g.dv) {
        g.x += g.dir * spd * dt;
        if (g.x > G.gR - 12) g.dir = -1;
        if (g.x < G.gL + 12) g.dir = 1;
      }
      const B = S.ball;
      if (!B) return;
      if (B.hold > 0) {
        B.hold -= dt;
        return;
      }
      B.t += dt / B.dur;
      if (!g.dv && B.t > 0.5) this.plan(S, B);
      if (S.wall && !B.wallChk && B.t >= 0.55) {
        B.wallChk = 1;
        const wx = this.wallX(S),
          wl = wx - S.wall * 4.2,
          wr = wx + S.wall * 4.2,
          x = this.bx(B, 0.55);
        if (x > wl && x < wr && B.h < 0.62) {
          B.done = 1;
          this.fin(S, 0, 'BLOCKED!', x);
        }
      }
      if (B.t >= 1 && !B.done) {
        B.done = 1;
        if (!g.dv) this.plan(S, B);
        const gx = B.tx,
          gy = B.ty,
          inG = gx > G.gL + 0.8 && gx < G.gR - 0.8 && gy > G.gT + 0.6 && gy < G.gB;
        const saved = !!(g.dv && g.dv.save);
        let pts = 0,
          txt = 'MISS';
        if (saved) {
          txt = 'SAVED!';
          fkSnd('save');
        } else if (inG) {
          const corner =
            Math.hypot(gx - (G.gL + 9), gy - (G.gT + 7)) < 10 || Math.hypot(gx - (G.gR - 9), gy - (G.gT + 7)) < 10;
          const ty = S.tg && G.gB - S.tg.y * (G.gB - G.gT),
            tg = S.tg && Math.hypot(gx - S.tg.x, gy - ty) < 9;
          pts = tg ? 50 : corner ? 30 : 10;
          txt = tg ? 'BULLSEYE!' : corner ? 'TOP BINS!' : 'GOAL!';
          if (tg) S.burst = { t: performance.now(), x: S.tg.x, y: ty, c: ['#FFD60A', '#E63946'], n: '50' };
          else if (corner) {
            const cx = gx < 50 ? G.gL + 9 : G.gR - 9;
            S.burst = { t: performance.now(), x: cx, y: G.gT + 7, c: ['#F2559A', '#FFFFFF'], n: 'x3' };
          }
          fkSnd(tg ? 'bull' : corner ? 'bins' : 'goal');
          try {
            gnImpact(pts >= 30 ? 'win' : 'light');
          } catch (e) {
            report(e);
          }
        } else if (gx > G.gL - 1 && gx < G.gR + 1 && gy > G.gT - 1.5 && gy < G.gT + 1) {
          txt = 'CROSSBAR!';
          fkSnd('bar');
        } else fkSnd('miss');
        this.fin(S, pts, txt, gx);
      }
    },
    bx(B, t) {
      const e = 1 - Math.pow(1 - t, 2);
      return B.x0 + (B.tx - B.x0) * e + Math.sin(t * Math.PI) * B.curve;
    },
    wallX(S) {
      return S.bx + (50 - S.bx) * 0.45;
    },
    fin(S, pts, txt, x) {
      if (S.ball) {
        const B = S.ball;
        B.res = pts
          ? 'goal'
          : /SAVED/.test(txt)
            ? 'save'
            : /BLOCK/.test(txt)
              ? 'block'
              : /CROSSBAR/.test(txt)
                ? 'bar'
                : 'miss';
        B.tr = B.t;
        B.kx = S.gk.x;
      }
      S.score += pts;
      S.res.push(pts > 0);
      S.flash = { txt, pts, t: performance.now() };
      S.wait = 1;
      setTimeout(
        () => {
          S.ball = null;
          S.kick++;
          S.wait = 0;
          S.flash = null;
          S.burst = null;
          if (S.kick >= FK.n) S.over = true;
          else this.setup(S);
        },
        pts ? 2100 : 1500,
      );
    },
    draw(c, S) {
      const H = S.H,
        tf = c.getTransform(),
        key = tf.a + '|' + H,
        now = performance.now();
      if (!FK.bg || FK.key !== key) {
        const o = document.createElement('canvas');
        o.width = Math.round(100 * tf.a);
        o.height = Math.round(H * tf.d);
        const oc = o.getContext('2d');
        oc.setTransform(tf.a, 0, 0, tf.d, 0, 0);
        FK.G = fkStatic(oc, H, arcRng(7));
        FK.bg = o;
        FK.key = key;
      }
      const G = FK.G;
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(FK.bg, 0, 0);
      c.restore();
      /* bullseyes: top corners x3, gold target 50 */
      const eye = (x, y, R0, cA, cB, lab, sc) => {
        c.save();
        c.translate(x, y);
        c.scale(sc || 1, sc || 1);
        for (let k = 3; k >= 1; k--) {
          c.fillStyle = k % 2 ? cA : cB;
          c.globalAlpha = 0.85;
          c.beginPath();
          c.arc(0, 0, (R0 * k) / 3, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
        c.strokeStyle = '#fff';
        c.lineWidth = 0.5;
        c.beginPath();
        c.arc(0, 0, R0, 0, 7);
        c.stroke();
        c.font = mgFont(R0 * 0.55, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 0.8;
        c.strokeStyle = '#1E2233';
        c.strokeText(lab, 0, 0.2);
        c.fillStyle = '#fff';
        c.fillText(lab, 0, 0.2);
        c.restore();
      };
      const B = S.ball;
      if (!(B && B.res)) {
        const pl = 1 + Math.sin(now / 300) * 0.04;
        eye(G.gL + 9, G.gT + 7, 7.5, '#F2559A', '#FFFFFF', 'x3');
        eye(G.gR - 9, G.gT + 7, 7.5, '#F2559A', '#FFFFFF', 'x3');
        if (S.tg) {
          const x = S.tg.x,
            y = G.gB - S.tg.y * (G.gB - G.gT);
          eye(x, y, 6.5, '#FFD60A', '#E63946', '50', pl);
        }
      }
      /* ball position */
      const ballAt = t => {
        const e = 1 - Math.pow(1 - t, 2),
          x = this.bx(B, t),
          gy = B.y0 + (B.ty - B.y0) * e,
          lift = Math.sin(Math.min(1, t) * Math.PI) * 6 * (0.4 + B.h);
        return [x, gy - lift * (1 - e * 0.3), 7 - 3.4 * e, B.y0 + (G.gB - B.y0) * e];
      };
      const gl = this.glove(S),
        K = kPose(S, G, B, gl, now),
        KH = kHands(K.P),
        hand = [K.hx + KH[0], K.hy + KH[1]];
      let bp = null,
        net = null,
        inNet = false;
      if (B) {
        let t = Math.min(1, B.t),
          [x, y, r, gy] = ballAt(B.res ? Math.min(t, B.tr) : t),
          al = 1;
        if (B.res && B.t > B.tr) {
          const u = Math.min(1, (B.t - B.tr) / 1.1),
            e = 1 - Math.pow(1 - u, 2);
          if (B.res === 'goal') {
            inNet = true;
            const dep = Math.min(1, u * 3);
            y =
              y -
              1.5 * dep +
              (u > 0.33 ? (G.gB - 1 - y) * Math.min(1, (u - 0.33) * 2.2) * Math.min(1, (u - 0.33) * 2.2) : 0);
            r = r * (1 - 0.25 * dep);
            net = { x, y, a: Math.sin(Math.min(1, u * 3) * Math.PI) * (1 - u) };
          } else if (B.res === 'save' && S.gk.dv && S.gk.dv.stand) {
            x = hand[0];
            y = hand[1] + 0.6;
            gy = G.gB;
          } else if (B.res === 'save' || B.res === 'bar' || B.res === 'block') {
            const d = S.gk.dv,
              dir = B.res === 'save' && d && !d.idle ? d.side : x < 50 ? -1 : 1;
            x += dir * e * 14;
            y += e * (B.res === 'block' ? 20 : 28) - Math.sin(u * Math.PI) * 8;
            r = r * (1 + e * 0.8);
            gy = y + r * 0.6;
          } else {
            const dx2 = ((B.tx - B.x0) / Math.max(1, Math.abs(B.tx - B.x0))) * e * 16;
            x += dx2;
            y -= e * 5;
            r *= 1 - e * 0.4;
            al = 1 - u;
          }
        }
        if (!B.res || B.t <= B.tr + 0.15) {
          (B.trail = B.trail || []).push([x, y, r]);
          if (B.trail.length > 9) B.trail.shift();
        }
        bp = { x, y, r, gy, al };
      }
      const drawBall = () => {
        if (!bp) return;
        const { x, y, r, gy, al } = bp;
        /* the trail fades out once the shot is decided (no ghost ball left in the net) */
        const tf2 = B.res ? Math.max(0, 1 - (B.t - B.tr) * 4) : 1;
        if (tf2 > 0 && B.trail)
          B.trail.forEach(([tx, ty, tr], i) => {
            c.fillStyle = `rgba(255,255,255,${(0.06 + i * 0.035) * tf2})`;
            c.beginPath();
            c.arc(tx, ty, tr * (0.4 + i * 0.06), 0, 7);
            c.fill();
          });
        c.globalAlpha = al;
        c.fillStyle = 'rgba(0,0,0,.22)';
        c.beginPath();
        c.ellipse(x, gy + r * 0.5, r * 0.9, r * 0.3, 0, 0, 7);
        c.fill();
        /* contact: squash on the boot, stretch as it leaves */
        const kt = (now - (S.kfx ? S.kfx.t : -1e9)) / 1000;
        let sx = 1,
          sy = 1;
        if (kt < 0.05) {
          sx = 1.22;
          sy = 0.8;
        } else if (kt < 0.16) {
          const q = (kt - 0.05) / 0.11;
          sx = 0.88 + 0.12 * q;
          sy = 1.14 - 0.14 * q;
        }
        c.save();
        c.translate(x, y);
        c.scale(sx, sy);
        fkBall(c, 0, 0, r, (B.res ? Math.min(B.t, B.tr + 1) : Math.min(1, B.t)) * 14);
        c.restore();
        c.globalAlpha = 1;
      };
      /* net ripple and the ball in the net sit BEHIND the keeper */
      if (net) {
        const sh = Math.sin(now / 40) * net.a * 1.2;
        c.save();
        c.strokeStyle = 'rgba(255,255,255,.8)';
        c.lineWidth = 0.3;
        for (let x = G.gL + 5; x < G.gR - 4; x += 2.4) {
          c.beginPath();
          c.moveTo(x, G.gT + 2.4);
          c.lineTo(x + sh * Math.sin(x), G.gB - 3);
          c.stroke();
        }
        c.restore();
      }
      if (net && net.a > 0) {
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = 0.35;
        for (let i = -3; i <= 3; i++) {
          c.beginPath();
          c.ellipse(net.x, net.y, 2.2 + Math.abs(i) * 0.9, 1.6 + Math.abs(i) * 0.7, 0, 0, 7);
          c.globalAlpha = net.a * (1 - Math.abs(i) / 4);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
      if (inNet) drawBall();
      /* keeper (FK4: jointed, animated) */
      {
        const air = Math.max(0, G.gB - 2 - K.hy - 8);
        c.fillStyle = 'rgba(0,0,0,.24)';
        c.beginPath();
        c.ellipse(
          K.hx,
          G.gB,
          Math.max(3, 6 - air * 0.25) + (S.gk.dv && !S.gk.dv.stand && !S.gk.dv.idle ? 4 : 0),
          1.1,
          0,
          0,
          7,
        );
        c.fill();
        kDraw(c, K.P, K.hx, K.hy, K.mood, K.look, now);
      }
      /* wall */
      const wy = G.bY - (G.bY - G.gB) * 0.55;
      const drawWall = () => {
        if (!S.wall) return;
        const wx = this.wallX(S);
        c.save();
        c.globalAlpha = 0.5;
        for (let i = 0; i < S.wall; i++) fkWallP(c, wx + (i - (S.wall - 1) / 2) * 8, wy);
        c.restore();
      };
      const behind = B && B.t > 0.55;
      if (behind) drawWall();
      if (!inNet) drawBall();
      if (!behind) drawWall();
      /* kick contact: a quick white ring and a few grass flecks at the boot */
      if (S.kfx) {
        const k = (now - S.kfx.t) / 260;
        if (k < 1) {
          const e = 1 - Math.pow(1 - k, 3),
            K = S.kfx;
          c.save();
          c.globalAlpha = (1 - k) * 0.9;
          c.strokeStyle = '#fff';
          c.lineWidth = 1.4 * (1 - k) + 0.3;
          c.beginPath();
          c.ellipse(K.x, K.y + 2, 4 + e * (9 + K.pw * 5), 2 + e * (3.5 + K.pw * 2), 0, 0, 7);
          c.stroke();
          c.fillStyle = '#7BD389';
          for (let i = 0; i < 6; i++) {
            const a = Math.PI * (0.15 + i * 0.14),
              dd = e * (6 + (i % 3) * 2);
            c.beginPath();
            c.arc(K.x + Math.cos(a) * dd * (i % 2 ? 1 : -1), K.y + 5 - Math.sin(a) * dd * 0.8 + k * k * 4, 0.7, 0, 7);
            c.fill();
          }
          c.restore();
        }
      }
      /* target / top-corner hit: it pops and bursts */
      if (S.burst) {
        const q = (now - S.burst.t) / 900,
          Bu = S.burst;
        if (q < 1) {
          const e = 1 - Math.pow(1 - q, 3);
          c.save();
          if (q < 0.35) {
            const s = 1 + Math.sin((q / 0.35) * Math.PI) * 0.45;
            eye(Bu.x, Bu.y, 6.5, Bu.c[0], Bu.c[1], Bu.n, s);
          }
          c.globalAlpha = 1 - q;
          for (let k = 0; k < 3; k++) {
            c.strokeStyle = Bu.c[k % 2];
            c.lineWidth = 1.2 - k * 0.3;
            c.beginPath();
            c.arc(Bu.x, Bu.y, 4 + e * (10 + k * 6), 0, 7);
            c.stroke();
          }
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 + 0.3,
              dd = 4 + e * 16;
            c.fillStyle = i % 2 ? Bu.c[0] : '#fff';
            c.save();
            c.translate(Bu.x + Math.cos(a) * dd, Bu.y + Math.sin(a) * dd);
            c.rotate(a + q * 4);
            c.fillRect(-0.8, -0.8, 1.6, 1.6);
            c.restore();
          }
          c.restore();
        }
      }
      if (S.flash) {
        const F = S.flash,
          a = (now - F.t) / 1000,
          big = F.txt.length < 9 ? 11 : 9,
          end = F.pts ? 1.7 : 1.1,
          pop = a < 0.18 ? 0.7 + (a / 0.18) * 0.4 : a < 0.3 ? 1.1 - ((a - 0.18) / 0.12) * 0.1 : 1;
        c.save();
        c.globalAlpha = Math.min(1, a * 6) * (a > end ? Math.max(0, 1 - (a - end) * 4) : 1);
        c.translate(50, H * 0.6);
        c.scale(pop, pop);
        WII.bigText(c, F.txt, 0, 0, big, F.pts ? '#FFD60A' : '#FFFFFF', F.pts ? '#F08A12' : '#9BB4D6');
        if (F.pts) WII.bigText(c, '+' + F.pts, 0, 10, 6, '#FFFFFF', '#9BB4D6');
        c.restore();
      }
      if (!B && !S.over && !S.wait) {
        const on = !!S.sw,
          r0 = on ? 7.7 : 7;
        c.fillStyle = 'rgba(0,0,0,.3)';
        c.beginPath();
        c.ellipse(S.bx + 0.8, G.bY + 6, 6.2, 1.8, 0, 0, 7);
        c.fill();
        if (on) {
          c.save();
          c.globalAlpha = 0.35 + 0.15 * Math.sin(now / 90);
          c.strokeStyle = '#fff';
          c.lineWidth = 0.8;
          c.beginPath();
          c.arc(S.bx, G.bY, r0 + 2, 0, 7);
          c.stroke();
          c.restore();
        }
        fkBall(c, S.bx, G.bY, r0, 0);
        if (!S.kick) WII.bigText(c, 'Swipe up from the ball', 50, H * 0.66, 5, '#FFFFFF', '#9BB4D6');
      }
      /* kick pips */
      S.res.forEach((ok, i) => {
        c.fillStyle = ok ? '#FFD60A' : 'rgba(255,255,255,.35)';
        c.beginPath();
        c.arc(8 + i * 4.2, H - 4, 1.4, 0, 7);
        c.fill();
      });
      for (let i = S.res.length; i < FK.n; i++) {
        c.strokeStyle = 'rgba(255,255,255,.45)';
        c.lineWidth = 0.3;
        c.beginPath();
        c.arc(8 + i * 4.2, H - 4, 1.4, 0, 7);
        c.stroke();
      }
      if (S.sw && S.sw.length > 1) {
        c.strokeStyle = 'rgba(255,255,255,.65)';
        c.lineWidth = 0.9;
        c.lineCap = 'round';
        c.beginPath();
        S.sw.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
        c.stroke();
      }
    },
  });
  /*
   * FK4: a jointed keeper drawn in our flat sticker style. Body frame: hip at (0,0), up is -y. Limb
   * angle a points along (sin a, cos a): 0 = down, PI = up, + = toward +x.
   */
  const KC = {
    ink: '#2A2035',
    shirt: '#FF7A00',
    shirtL: '#FFA040',
    shorts: '#1E2233',
    sock: '#FF7A00',
    boot: '#1B1F2B',
    glove: '#FFD60A',
    gloveL: '#FFF1A0',
    skin: '#F2C29B',
    cheek: '#F59AA0',
    hair: '#6B3A1E',
  };
  const KL = { T: 7, UA: 3.8, FA: 3.5, TH: 4.5, SH: 4.4, SHW: 2.6, HW: 1.35, HR: 3.2 };
  const kD = a => [Math.sin(a), Math.cos(a)];
  const KP = {
    ready: { rot: 0, aL: [-0.95, -0.35], aR: [0.95, 0.35], lL: [-0.42, -0.05], lR: [0.42, 0.05] },
    set: { rot: 0, aL: [-1.2, -0.62], aR: [1.2, 0.62], lL: [-0.62, 0.08], lR: [0.62, -0.08] },
    dive: { rot: 0, aL: [3.02, 3.06], aR: [3.26, 3.22], lL: [-0.08, -0.02], lR: [0.55, -0.45] },
    lie: { rot: 0, aL: [2.75, 2.9], aR: [3.3, 3.2], lL: [-0.05, 0], lR: [0.4, -0.3] },
    celeb: { rot: 0, aL: [-2.55, -2.75], aR: [2.55, 2.75], lL: [-0.22, 0], lR: [0.3, 0.05] },
    hold: { rot: 0, aL: [-2.85, -2.95], aR: [2.85, 2.95], lL: [-0.2, 0], lR: [0.2, 0] },
    slump: { rot: 0, aL: [-0.12, -0.02], aR: [0.12, 0.02], lL: [-0.18, 0.05], lR: [0.18, -0.05] },
    phew: { rot: 0, aL: [-1.4, -2.6], aR: [1.4, 2.6], lL: [-0.25, 0], lR: [0.25, 0] },
  };
  const kMir = P => ({
    rot: -P.rot,
    aL: [-P.aR[0], -P.aR[1]],
    aR: [-P.aL[0], -P.aL[1]],
    lL: [-P.lR[0], -P.lR[1]],
    lR: [-P.lL[0], -P.lL[1]],
  });
  const kLerp = (A, B, e) => {
    const l = (a, b) => a + (b - a) * e,
      v = (a, b) => [l(a[0], b[0]), l(a[1], b[1])];
    return { rot: l(A.rot, B.rot), aL: v(A.aL, B.aL), aR: v(A.aR, B.aR), lL: v(A.lL, B.lL), lR: v(A.lR, B.lR) };
  };
  const KZ = 1.22; /* keeper size */
  function kRig(P) {
    const J = kRig0(P),
      m = q => [q[0] * KZ, q[1] * KZ];
    for (const k in J) J[k] = J[k].map(m);
    return J;
  }
  function kRig0(P) {
    const T = KL.T,
      J = {};
    const limb = (o, a1, a2, l1, l2) => {
      const d1 = kD(a1),
        m = [o[0] + d1[0] * l1, o[1] + d1[1] * l1],
        d2 = kD(a2);
      return [o, m, [m[0] + d2[0] * l2, m[1] + d2[1] * l2]];
    };
    J.armL = limb([-KL.SHW, -T + 1], P.aL[0], P.aL[1], KL.UA, KL.FA);
    J.armR = limb([KL.SHW, -T + 1], P.aR[0], P.aR[1], KL.UA, KL.FA);
    J.legL = limb([-KL.HW, 0], P.lL[0], P.lL[1], KL.TH, KL.SH);
    J.legR = limb([KL.HW, 0], P.lR[0], P.lR[1], KL.TH, KL.SH);
    return J;
  }
  const kW = (P, p) => {
    const c = Math.cos(P.rot),
      s = Math.sin(P.rot);
    return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
  };
  /* hip y that puts the lower boot on the grass */
  function kStandHip(P, gy) {
    const J = kRig(P);
    const f = Math.max(kW(P, J.legL[2])[1], kW(P, J.legR[2])[1]);
    return gy - f - 1;
  }
  function kHands(P) {
    const J = kRig(P),
      a = kW(P, J.armL[2]),
      b = kW(P, J.armR[2]);
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }
  /* draw: two passes (ink outline, then fills) so the whole figure reads as one sticker */
  function kDraw(c, P, hx, hy, mood, look, t) {
    const J = kRig0(P),
      T = KL.T;
    c.save();
    c.translate(hx, hy);
    c.rotate(P.rot);
    c.scale(KZ, KZ);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const seg = (L, w1, w2, col, o) => {
      c.strokeStyle = o ? KC.ink : col;
      c.lineWidth = (o ? 0.9 : 0) + w1;
      c.beginPath();
      c.moveTo(L[0][0], L[0][1]);
      c.lineTo(L[1][0], L[1][1]);
      c.stroke();
      c.lineWidth = (o ? 0.9 : 0) + w2;
      c.beginPath();
      c.moveTo(L[1][0], L[1][1]);
      c.lineTo(L[2][0], L[2][1]);
      c.stroke();
    };
    const boot = (L, o) => {
      const e = L[2],
        d = [L[2][0] - L[1][0], L[2][1] - L[1][1]],
        a = Math.atan2(d[1], d[0]);
      c.save();
      c.translate(e[0], e[1]);
      c.rotate(a - Math.PI / 2);
      c.fillStyle = o ? KC.ink : KC.boot;
      c.beginPath();
      c.ellipse((L === J.legL ? -1 : 1) * 0.35, 0.3, (o ? 0.45 : 0) + 1.5, (o ? 0.45 : 0) + 1.05, 0, 0, 7);
      c.fill();
      c.restore();
    };
    const glove = (L, o) => {
      const e = L[2];
      c.fillStyle = o ? KC.ink : KC.glove;
      c.beginPath();
      c.arc(e[0], e[1], (o ? 0.45 : 0) + 1.55, 0, 7);
      c.fill();
      if (!o) {
        c.fillStyle = KC.gloveL;
        c.beginPath();
        c.arc(e[0] - 0.4, e[1] - 0.45, 0.55, 0, 7);
        c.fill();
      }
    };
    const torso = o => {
      const g = o ? 0.45 : 0;
      c.fillStyle = o ? KC.ink : KC.shirt;
      rrK(c, -3.1 - g, -T - 0.6 - g, 6.2 + 2 * g, T + 1.6 + 2 * g, 1.8 + g);
      c.fill();
      if (!o) {
        c.fillStyle = KC.shirtL;
        rrK(c, -2.4, -T + 0.4, 1.4, T - 1.6, 0.7);
        c.fill();
        c.fillStyle = 'rgba(42,32,53,.25)';
        c.fillRect(-3.1, -T * 0.45, 6.2, 0.55);
        c.fillStyle = '#fff';
        c.font = mgFont(2.6, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('1', 0.4, -T * 0.62);
      }
    };
    const shorts = o => {
      const g = o ? 0.45 : 0;
      c.fillStyle = o ? KC.ink : KC.shorts;
      rrK(c, -3 - g, -0.9 - g, 6 + 2 * g, 2.9 + 2 * g, 1 + g);
      c.fill();
    };
    const head = o => {
      const hy2 = -T - KL.HR * 0.92;
      if (o) {
        c.fillStyle = KC.ink;
        c.beginPath();
        c.arc(0, hy2, KL.HR + 0.45, 0, 7);
        c.fill();
        return;
      }
      c.fillStyle = KC.skin;
      c.beginPath();
      c.arc(0, hy2, KL.HR, 0, 7);
      c.fill();
      c.fillStyle = KC.hair;
      c.beginPath();
      c.arc(0, hy2 - 0.2, KL.HR + 0.05, Math.PI * 1.02, Math.PI * 1.98);
      c.lineTo(KL.HR * 0.75, hy2 - 0.9);
      c.quadraticCurveTo(0.6, hy2 - 1.6, -0.2, hy2 - 1.05);
      c.quadraticCurveTo(-1.4, hy2 - 1.6, -KL.HR * 0.85, hy2 - 0.6);
      c.closePath();
      c.fill();
      const lx = Math.max(-1, Math.min(1, look || 0)) * 0.55,
        ey = hy2 + 0.35;
      c.fillStyle = KC.cheek;
      c.globalAlpha = 0.55;
      c.beginPath();
      c.arc(-1.9, ey + 1, 0.6, 0, 7);
      c.arc(1.9, ey + 1, 0.6, 0, 7);
      c.fill();
      c.globalAlpha = 1;
      c.strokeStyle = KC.ink;
      c.fillStyle = KC.ink;
      c.lineWidth = 0.42;
      if (mood === 'happy') {
        for (const s of [-1, 1]) {
          c.beginPath();
          c.arc(s * 1.1, ey + 0.25, 0.55, Math.PI * 1.1, Math.PI * 1.9);
          c.stroke();
        }
      } else if (mood === 'strain') {
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(s * 0.6, ey - 0.4);
          c.lineTo(s * 1.6, ey);
          c.lineTo(s * 0.6, ey + 0.35);
          c.stroke();
        }
      } else {
        for (const s of [-1, 1]) {
          c.beginPath();
          c.arc(s * 1.1 + lx, ey + (mood === 'sad' ? 0.25 : 0), 0.48, 0, 7);
          c.fill();
        }
        c.lineWidth = 0.38;
        for (const s of [-1, 1]) {
          c.beginPath();
          if (mood === 'sad') {
            c.moveTo(s * 0.5, ey - 0.75);
            c.lineTo(s * 1.7, ey - 1.05);
          } else if (mood === 'focus') {
            c.moveTo(s * 0.5, ey - 0.95);
            c.lineTo(s * 1.7, ey - 0.75);
          } else {
            c.moveTo(s * 0.5, ey - 1);
            c.lineTo(s * 1.7, ey - 1.05);
          }
          c.stroke();
        }
      }
      const my = hy2 + 1.75;
      c.lineWidth = 0.42;
      c.beginPath();
      if (mood === 'happy') {
        c.fillStyle = '#8A2A3A';
        c.arc(0, my - 0.2, 1, 0, Math.PI);
        c.closePath();
        c.fill();
        c.stroke();
      } else if (mood === 'strain') {
        c.fillStyle = '#8A2A3A';
        c.ellipse(0, my, 0.75, 0.6 + 0.15 * Math.sin(t / 40), 0, 0, 7);
        c.fill();
        c.stroke();
      } else if (mood === 'sad') {
        c.arc(0, my + 0.7, 0.8, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      } else if (mood === 'phew') {
        c.ellipse(0, my, 0.45, 0.35, 0, 0, 7);
        c.stroke();
      } else {
        c.moveTo(-0.6, my);
        c.lineTo(0.6, my);
        c.stroke();
      }
    };
    for (const o of [1, 0]) {
      seg(J.legL, 2.3, 2.1, KC.sock, o);
      seg(J.legR, 2.3, 2.1, KC.sock, o);
      boot(J.legL, o);
      boot(J.legR, o);
      if (!o) {
        c.strokeStyle = KC.skin;
        c.lineWidth = 2.1;
        for (const L of [J.legL, J.legR]) {
          c.beginPath();
          c.moveTo(L[0][0], L[0][1]);
          c.lineTo(L[1][0], L[1][1]);
          c.stroke();
        }
      }
      shorts(o);
      torso(o);
      seg(J.armL, 2.1, 2, KC.shirt, o);
      seg(J.armR, 2.1, 2, KC.shirt, o);
      glove(J.armL, o);
      glove(J.armR, o);
      head(o);
    }
    c.restore();
  }
  function rrK(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  /* the keeper's pose this frame: shuffle, set, dive/catch to the planned glove point, land, react */
  function kPose(S, G, B, gl, now) {
    const g = S.gk,
      d = g.dv,
      gy = G.gB,
      ee = x => 1 - Math.pow(1 - x, 2.2);
    const ph = g.x * 0.6,
      sL = Math.max(0, Math.sin(ph)),
      sR = Math.max(0, -Math.sin(ph)),
      moving = !d,
      set = g.set || 0;
    let base = kLerp(KP.ready, KP.set, set);
    if (moving) {
      base = {
        ...base,
        lL: [base.lL[0] - 0.35 * sL, base.lL[1] + 0.55 * sL],
        lR: [base.lR[0] + 0.35 * sR, base.lR[1] - 0.55 * sR],
      };
    }
    const bxw = B ? B.x0 + (B.tx - B.x0) * Math.min(1, B.t || 0) : S.bx,
      look = (bxw - g.x) / 18;
    if (!d || d.idle) {
      let P = base,
        mood = set > 0.5 || B ? 'focus' : 'normal',
        x = g.x;
      if (d && d.idle) {
        x = g.x + (B ? Math.max(-2, Math.min(2, (B.tx - g.x) * 0.08)) : 0);
        if (B && B.res && B.t > B.tr + 0.25) {
          P = kLerp(base, KP.phew, Math.min(1, (B.t - B.tr - 0.25) * 3));
          mood = 'phew';
        }
      }
      return { P, hx: x, hy: kStandHip(P, gy), mood, look };
    }
    const s = d.side,
      u = gl ? gl.u : 0,
      res = B && B.res,
      after = res && B.t > B.tr ? B.t - B.tr : 0;
    if (d.stand) {
      /* catch / block without diving: step in, aim both hands at the ball, hop if it's high */
      const e = ee(Math.min(1, u * 1.15)),
        hx = g.x + (gl.x - g.x) * e * 0.8;
      let hy = kStandHip(base, gy);
      const shy = hy - (KL.T - 1) * KZ,
        hop = Math.min(7, Math.max(0, shy - gl.y - 5.5)) * Math.sin(Math.min(1, u) * Math.PI * 0.5);
      hy -= hop;
      const aL = Math.atan2(gl.x - (hx - KL.SHW * KZ), gl.y - (hy - (KL.T - 1) * KZ)),
        aR = Math.atan2(gl.x - (hx + KL.SHW * KZ), gl.y - (hy - (KL.T - 1) * KZ));
      const reachP = kLerp(base, { rot: 0, aL: [aL, aL], aR: [aR, aR], lL: [-0.3, 0.05], lR: [0.3, -0.05] }, e);
      let P = reachP,
        mood = u > 0.1 ? 'strain' : 'focus';
      if (after) {
        const back = Math.min(1, after * 2.5);
        hy += (kStandHip(base, gy) - hy) * back;
        if (d.save) {
          P = kLerp(reachP, KP.hold, Math.min(1, Math.max(0, (after - 0.2) * 3)));
          mood = 'happy';
          hy = kStandHip(P, gy);
          if (after > 0.6) hy -= Math.abs(Math.sin((after - 0.6) * 9)) * 1.6;
        } else {
          P = kLerp(reachP, KP.slump, Math.min(1, after * 2));
          hy = kStandHip(P, gy);
          mood = 'sad';
        }
      }
      return { P, hx, hy, mood, look: look * 0.5, stand: 1 };
    }
    /* dive: tilt so the arms point at the glove spot, launch after a quick crouch */
    const sx = g.x,
      sy = kStandHip(KP.set, gy) - KL.T * KZ;
    const th = Math.max(0.4, Math.min(1.5, Math.atan2(Math.abs(d.tx - sx), sy - d.ty)));
    const D0 = s > 0 ? KP.dive : kMir(KP.dive),
      Dv = { ...D0, rot: s * th },
      hd = kHands(Dv);
    const tgt = [gl.x - hd[0], Math.min(gy - 2.2, gl.y - hd[1])];
    const pre = Math.min(1, u / 0.16),
      go = Math.max(0, (u - 0.16) / 0.84),
      e = ee(go);
    const crouch = { ...kLerp(base, KP.set, pre), rot: s * 0.18 * pre },
      stand = [g.x + s * 0.6 * pre, kStandHip(KP.set, gy) + 0.8 * pre];
    let P = kLerp(crouch, Dv, e),
      hx = stand[0] + (tgt[0] - stand[0]) * e,
      hy = stand[1] + (tgt[1] - stand[1]) * e - Math.sin(e * Math.PI) * 1.5,
      mood = go > 0 ? 'strain' : 'focus';
    if (after) {
      /* land on the grass, then react */
      const f = Math.min(1, Math.max(0, (after - 0.3) / 0.45)),
        fe = f * f;
      const L0 = s > 0 ? KP.lie : kMir(KP.lie),
        L = { ...L0, rot: s * 1.52 };
      P = kLerp(P, L, fe);
      hy += (gy - 2.3 - hy) * fe;
      if (f >= 1) {
        const k = after - 0.75;
        if (d.save) {
          mood = 'happy';
          const pump = Math.abs(Math.sin(k * 10)) * Math.min(1, k * 3); /* top arm punches the air */
          if (s > 0) P = { ...P, aL: [P.aL[0] - pump * 1.1, P.aL[1] - pump * 1.6] };
          else P = { ...P, aR: [P.aR[0] + pump * 1.1, P.aR[1] + pump * 1.6] };
        } else if (res === 'goal') {
          mood = 'sad';
          const th2 = Math.max(0, Math.sin(k * 11)) * Math.min(1, k * 3) * (k < 0.9 ? 1 : 0); /* thumps the grass */
          if (s > 0) P = { ...P, aR: [P.aR[0] - th2 * 0.7, P.aR[1] - th2 * 1.2] };
          else P = { ...P, aL: [P.aL[0] + th2 * 0.7, P.aL[1] + th2 * 1.2] };
        } else mood = 'phew';
      } else mood = d.save ? 'strain' : 'sad';
    }
    return { P, hx, hy, mood, look: s };
  }
  /* FK3 sounds: the soft bubble / wood / chime family (voices), no samples */
  function fkSnd(k, pw) {
    try {
      if (window.GN_SND && GN_SND.muted) return;
      const MT = window.GN_MT;
      if (!MT || !MT.V) return;
      const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
      if (A.state === 'suspended') A.resume();
      const go = (v, p, big, vol, dl) => {
        const out = A.createGain();
        out.gain.value = vol;
        out.connect(A.destination);
        MT.V[v](A, out, A.currentTime + 0.002 + (dl || 0), p, big);
        window.__gnSndT = performance.now();
      };
      if (k === 'touch') go('bubble', 1.05, 0, 0.12);
      else if (k === 'kick') {
        const p = pw || 0.5;
        go('wood', 0.72 - p * 0.08, 1, 0.42 + p * 0.12);
        go('bubble', 0.8 + p * 0.15, 0, 0.1, 0.012);
      } else if (k === 'goal') {
        go('wood', 0.62, 1, 0.3);
        go('glass', 1, 1, 0.32, 0.05);
      } else if (k === 'bins') {
        go('wood', 0.62, 1, 0.3);
        go('glass', 1, 1, 0.34, 0.04);
        go('glass', 1.19, 1, 0.3, 0.16);
      } else if (k === 'bull') {
        go('wood', 0.62, 1, 0.3);
        go('glass', 1, 1, 0.34, 0.03);
        go('glass', 1.19, 1, 0.32, 0.13);
        go('glass', 1.26, 1, 0.3, 0.24);
      } else if (k === 'save') go('wood', 0.92, 1, 0.4);
      else if (k === 'bar') {
        go('glass', 0.8, 0, 0.3);
        go('wood', 1.1, 0, 0.25);
      } else if (k === 'miss') go('bubble', 0.78, 1, 0.2);
    } catch (e) {
      report(e);
    }
  }
})();
