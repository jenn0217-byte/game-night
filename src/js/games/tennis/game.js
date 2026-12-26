(() => {
  const T = ARC.tennis;
  if (!T) return;
  T.draw = function (c, S, t) {
    const H = S.H,
      B = WII.bg(c, H, 'bg_tennis', '#5BB0F0'),
      Y = B.Y,
      farY = Y(0.505),
      nearY = H - 2,
      g = u => ({ y: farY + (nearY - farY) * u, w: 0.42 + 0.78 * u }),
      X = (x, w) => 50 + (x - 50) * w;
    /* opponent at far baseline */
    const ox = X(S.cpu, g(0).w);
    WII.face(c, other(me), ox, farY + 1, 8, 'happy');
    const Bl = S.ball;
    if (Bl) {
      const e = Math.min(1.15, Bl.t / Bl.dur),
        u = Bl.dir === 1 ? e : 1 - e,
        gg = g(Math.max(0, Math.min(1.08, u))),
        x = X(Bl.x0 + (Bl.tx - Bl.x0) * Math.min(1, e), gg.w),
        hgt = Math.sin(Math.min(1, e) * Math.PI) * 14 * gg.w;
      c.fillStyle = 'rgba(0,0,0,.22)';
      c.beginPath();
      c.ellipse(x, gg.y, 1.3 * gg.w, 0.5 * gg.w, 0, 0, 7);
      c.fill();
      WII.ball(c, x, gg.y - hgt - 1, 1.1 * gg.w + 0.3, '#DDF53A');
    }
    /* me from behind */
    const mx = X(S.me || 50, 1),
      sw = S.swing && S.t - S.swing < 0.22 ? (S.t - S.swing) / 0.22 : 0,
      bh = Math.min(56, H * 0.32);
    const rx = mx + bh * (0.3 - sw * 0.5),
      ry = H - bh * 0.62;
    c.save();
    c.translate(rx, ry);
    c.rotate(-0.5 + sw * 1.6);
    c.strokeStyle = '#2A2A35';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -bh * 0.16);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.strokeStyle = '#E0202E';
    c.lineWidth = 1.1;
    c.beginPath();
    c.ellipse(0, -bh * 0.26, bh * 0.075, bh * 0.1, 0, 0, 7);
    c.fill();
    c.stroke();
    c.restore();
    WII.back(c, mx, H - 1, bh, me, {
      hands: [
        [0.3 - sw * 0.5, -0.04],
        [-0.2, 0.08],
      ],
      lean: sw * 0.1,
    });
    /* score panel */
    WII.panel(c, 4, 15, 40, 6.6);
    c.font = mgFont(3.2, 900);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#1E64C8';
    c.fillText('Rally ' + S.rally, 7, 18.4);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i < S.lives ? '#FF3B5C' : '#C9D3E3';
      c.beginPath();
      const hx = 31 + i * 4,
        hy = 18.4;
      c.moveTo(hx, hy + 1.3);
      c.bezierCurveTo(hx - 2, hy, hx - 1.6, hy - 1.6, hx, hy - 0.6);
      c.bezierCurveTo(hx + 1.6, hy - 1.6, hx + 2, hy, hx, hy + 1.3);
      c.fill();
    }
    if (S.rally === 0 && Bl && Bl.dir === 1 && S.t < 4) WII.bigText(c, '', 50, H * 0.42, 4.6, '#FFFFFF', '#BFD7F5');
  };
})();

(() => {
  const T = ARC.tennis;
  if (!T) return;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  T.title = 'Tennis';
  T.blurb = 'Hold to wind up, let go to swing. Three lives.';
  try {
    G.tennis.title = T.title;
    G.tennis.blurb = T.blurb;
  } catch (e) {
    report(e);
  }
  T.swingAt = function (S, aim, pw) {
    const B = S.ball;
    if (!B || B.dir !== 1 || B.hit) return;
    const e = B.t / B.dur;
    S.swing = S.t;
    if (e > 0.76 && e < 1.12) {
      B.hit = 1;
      S.rally++;
      S.score += 10;
      const q = Math.max(0, 1 - Math.abs(e - 0.94) / 0.18),
        tx = 50 + aim * 36;
      try {
        gnFx('thwip', { pitch: 1 + q * 0.3 });
        gnImpact(pw > 0.7 ? 'medium' : 'light');
      } catch (e) {
        report(e);
      }
      S.ball = {
        dir: -1,
        x0: S.me || 50,
        tx: cl(tx, 12, 88),
        t: 0,
        dur: Math.max(0.5, 1.05 - S.lvl * 0.04 - q * 0.1 - pw * 0.12),
        hit: 0,
      };
    }
  };
})();

/* Tennis rework. Swipe to swing, swipe direction aims, auto-run to the ball, real bounce. */
(() => {
  const T = ARC.tennis;
  if (!T) return;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  T.title = 'Tennis';
  T.blurb = 'Swipe to swing. Your player runs to the ball for you.';
  T.how =
    'Your player runs to the ball by themself. When the ball bounces and comes up to your racket, swipe up to swing. Swipe up and to the left to hit it left, up and to the right to hit it right. A tap hits it straight. Swipe down for a high lob, or flick up fast for topspin (faster, and it kicks up after the bounce). If he runs to the net, lob it over him. Hit it where the other player is not to win the point. Miss three and the match is over.';
  T.rules = [
    'Highest score wins',
    'You move by yourself. Just swipe to swing when the ball comes up to your racket.',
    'Swipe up-left or up-right to aim. A tap hits it straight down the middle.',
    'Swipe down for a lob (high and deep). A fast flick up is topspin (quick, kicks up high).',
    'When he rushes the net he volleys more balls back, but a lob goes over him for a winner.',
    'A green ring means swing now. Swinging a little early is fine, the swing waits for the ball.',
    'Each return is 10. A winner is 100 plus 10 per shot in the rally.',
    'Three misses and the match is over. They get faster.',
  ];
  try {
    G.tennis.title = T.title;
    G.tennis.blurb = T.blurb;
  } catch (e) {
    report(e);
  }
  /* court perspective: depth d 0 = far player, 1 = my hitting spot */
  const HOR = 0.4,
    K = 0.53,
    L = 3.6,
    zOf = d => 1 + (1 - d) * L;
  T.P = function (S) {
    let Y = f => f * S.H;
    if (S._Y) Y = S._Y;
    const yd = d => Y(HOR + K / zOf(d)),
      wd = d => 1.2 / zOf(d),
      X = (x, d) => 50 + (x - 50) * wd(d);
    return { yd, wd, X, Y };
  };
  /* ball height (world units) over flight progress e. Incoming bounces at e=.75; outgoing at e=.78 */
  const hIn = e =>
      e < 0.75 ? (s => 6 * (1 - s) + 76 * s * (1 - s))(e / 0.75) : (s => 32.8 * s * (1 - s))((e - 0.75) / 0.6),
    hOut = e =>
      e < 0.78 ? (s => 8 * (1 - s) + 76 * s * (1 - s))(e / 0.78) : (s => 24 * s * (1 - s))((e - 0.78) / 0.4);
  T.init = function (S) {
    S.lives = 3;
    S.rally = 0;
    S.cpu = 50;
    S.lvl = 0;
    S.me = 50;
    S.fs = 1;
    S.trail = [];
    T.serve(S);
  };
  T.serve = function (S) {
    S.cnet = 0;
    S.ball = { dir: 1, x0: S.cpu, tx: 30 + S.rnd() * 40, t: 0, dur: S.score > 0 ? 1.5 : 1.8, hit: 0 };
    S.cswing = S.t;
    S.rally = 0;
    S.wait = 0;
    S.buf = null;
    try {
      gnFx('thwip', { pitch: 0.85 });
    } catch (e) {
      report(e);
    }
  };
  T.hud = null; /* one score bar */
  const fsFor = tx => (tx < 30 ? -1 : 1),
    meFor = tx => cl(tx - fsFor(tx) * 12.5, 8, 92);
  T.doHit = function (S, aim, pw, q, kind) {
    const B = S.ball;
    B.hit = 1;
    S.swing = S.t;
    S.rally++;
    S.score += 10;
    const tx = cl(50 + aim * 36, 12, 88);
    try {
      gnFx('thwip', { pitch: 1 + q * 0.3 });
      gnImpact(q > 0.7 || pw > 0.75 ? 'medium' : 'light');
    } catch (e) {
      report(e);
    }
    if (q > 0.7) arcPop(S, 'PERFECT!', 50, S.H * 0.5, '#FFD60A', false);
    else if (q > 0.35) arcPop(S, 'NICE', 50, S.H * 0.5, '#fff', false);
    S.flash = { t: S.t, x: B.hx, y: B.hy };
    const kd = kind || 'flat';
    let dur = Math.max(0.55, 1.08 - S.lvl * 0.04 - q * 0.1 - pw * 0.12),
      tx2 = tx;
    if (kd === 'top') dur *= 0.84;
    if (kd === 'lob') {
      dur = 1.5;
      tx2 = cl(50 + aim * 38, 10, 90);
    }
    S.ball = { dir: -1, x0: B.tx, tx: tx2, t: 0, dur, hit: 0, kind: kd };
    if (kd !== 'flat') arcPop(S, kd === 'lob' ? 'LOB!' : 'TOPSPIN!', 50, S.H * 0.42, '#7FE3FF', false);
  };
  T.swingNow = function (S, aim, pw, kind) {
    if (S.cool && S.t < S.cool) return;
    const B = S.ball;
    S.lastAim = aim;
    if (!B || B.dir !== 1 || B.hit) {
      S.swing = S.t;
      S.cool = S.t + 0.3;
      return;
    }
    const e = B.t / B.dur;
    if (e >= 0.82 && e <= 1.16) {
      T.doHit(S, aim, pw, cl(1 - Math.abs(e - 0.99) / 0.17, 0, 1), kind);
    } else if (e >= 0.5 && e < 0.82) {
      S.buf = { aim, pw, kind };
    } else {
      S.swing = S.t;
      S.cool = S.t + 0.3;
      if (e < 0.5) arcPop(S, 'TOO EARLY', 50, S.H * 0.5, '#fff', false);
    }
  };
  /* gesture reader: velocity of the last ~100 ms decides aim and power */
  const read = S => {
    const P = S.tp;
    if (!P || P.pts.length < 1) return { aim: 0, pw: 0.5 };
    const a = P.pts[P.pts.length - 1];
    let b = P.pts[0];
    for (let k = P.pts.length - 1; k >= 0; k--) {
      if (a.t - P.pts[k].t > 0.1) {
        b = P.pts[k];
        break;
      }
      b = P.pts[k];
    }
    const dx = a.x - b.x,
      dy = a.y - b.y,
      dt = Math.max(0.016, a.t - b.t),
      sp = Math.hypot(dx, dy) / dt,
      ang = Math.atan2(dx, Math.max(2, -dy));
    const f0 = P.pts[0],
      tdy = a.y - f0.y,
      pw = cl(sp / 160, 0.25, 1),
      kind = tdy > 5 ? 'lob' : pw > 0.72 && tdy < -5 ? 'top' : 'flat',
      ang2 = kind === 'lob' ? Math.atan2(a.x - f0.x, Math.max(2, Math.abs(tdy))) : ang;
    return { aim: Math.hypot(dx, dy) < 1.5 && kind !== 'lob' ? 0 : cl(ang2 / 0.75, -1, 1), pw, kind };
  };
  T.down = function (S, p) {
    S.tp = { pts: [{ x: p.x, y: p.y, t: S.t }], x0: p.x, y0: p.y, done: 0 };
    S.trail = [{ x: p.x, y: p.y, t: S.t }];
  };
  T.move = function (S, p) {
    const P = S.tp;
    if (!P) return;
    P.pts.push({ x: p.x, y: p.y, t: S.t });
    if (P.pts.length > 30) P.pts.shift();
    S.trail.push({ x: p.x, y: p.y, t: S.t });
    if (S.trail.length > 24) S.trail.shift();
    if (!P.done && Math.hypot(p.x - P.x0, p.y - P.y0) >= 7) {
      P.done = 1;
      const r = read(S);
      T.swingNow(S, r.aim, r.pw, r.kind);
    }
  };
  T.up = function (S, p) {
    const P = S.tp;
    S.tp = null;
    if (!P || P.done) return;
    if (p) P.pts.push({ x: p.x, y: p.y, t: S.t });
    S.tp = P;
    const r = read(S);
    S.tp = null;
    T.swingNow(S, r.aim, r.pw, r.kind);
  };
  T.step = function (S, dt) {
    const B = S.ball;
    /* auto-run: go to where the ball is coming, racket side toward it */
    let tgt = 50;
    if (B && B.dir === 1 && !B.hit) {
      tgt = meFor(B.tx);
      S.fs = fsFor(B.tx);
    }
    const dv = tgt - S.me;
    S.me += Math.sign(dv) * Math.min(Math.abs(dv), Math.max(20, Math.abs(dv) * 5) * dt * (B && B.dir === 1 ? 1.6 : 1));
    S.run = Math.abs(dv) > 1.5;
    if (S.wait > 0) {
      S.wait -= dt;
      if (S.wait <= 0) {
        if (S.lives <= 0) S.over = true;
        else T.serve(S);
      }
      return;
    }
    if (!B) return;
    B.t += dt;
    const e = B.t / B.dur;
    if (B.dir === -1) {
      const reach = (26 + S.lvl * 3 + S.rally * 1.2) * (S.cnet ? (B.kind === 'lob' ? 0.15 : 1.5) : 1);
      S.cpu += Math.sign(B.tx - S.cpu) * Math.min(Math.abs(B.tx - S.cpu), reach * dt);
      if (e >= (S.cnet && B.kind !== 'lob' ? 0.8 : 1)) {
        if (Math.abs(S.cpu - B.tx) < (S.cnet ? 7 : 5) && !(B.kind === 'lob' && S.cnet)) {
          S.cswing = S.t;
          try {
            gnFx('thwip', { pitch: 0.9 });
          } catch (e) {
            report(e);
          }
          const weak = B.kind === 'lob',
            wasNet = S.cnet;
          S.ball = {
            dir: 1,
            x0: B.tx,
            tx: weak ? 36 + S.rnd() * 28 : 22 + S.rnd() * 56,
            t: 0,
            dur: Math.max(0.85, 1.45 - S.lvl * 0.05 - S.rally * 0.02) + (weak ? 0.3 : 0) - (wasNet ? 0.12 : 0),
            hit: 0,
          };
          S.cnet = !weak && !wasNet && S.rally >= 2 && S.rnd() < 0.3 ? 1 : 0;
          if (S.cnet) arcPop(S, 'HE’S AT THE NET! LOB IT', 50, S.H * 0.3, '#7FE3FF', false);
        } else {
          S.cnet = 0;
          const pts = 100 + S.rally * 10;
          S.score += pts;
          S.lvl++;
          arcPop(S, `WINNER! +${pts}`, 50, S.H * 0.35, '#FFD60A', true);
          try {
            gnFx('clunk');
            gnImpact('win');
          } catch (e) {
            report(e);
          }
          S.ball = null;
          S.wait = 1.2;
        }
      }
    } else {
      S.cpu += (50 - S.cpu) * dt * 1.5;
      if (S.buf && !B.hit && e >= 0.9) {
        const b = S.buf;
        S.buf = null;
        T.doHit(S, b.aim, b.pw, 0.5, b.kind);
        return;
      }
      if (e > 1.22 && !B.hit) {
        S.lives--;
        S.buf = null;
        arcPop(S, S.lives ? 'MISSED!' : 'GAME OVER', 50, S.H * 0.5, '#fff', true);
        try {
          gnFx('thunk', { pitch: 0.6 });
        } catch (e) {
          report(e);
        }
        S.ball = null;
        S.wait = 1.2;
      }
    }
  };
  const RK = (c, x, y, ang, len, col) => {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    c.lineCap = 'round';
    c.strokeStyle = '#2A2A35';
    c.lineWidth = len * 0.09;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(len * 0.45, 0);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.strokeStyle = col;
    c.lineWidth = len * 0.1;
    c.beginPath();
    c.ellipse(len * 0.72, 0, len * 0.3, len * 0.22, 0, 0, 7);
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)';
    c.lineWidth = len * 0.02;
    for (let k = -2; k <= 2; k++) {
      c.beginPath();
      c.moveTo(len * 0.72 + k * len * 0.1, -len * 0.2);
      c.lineTo(len * 0.72 + k * len * 0.1, len * 0.2);
      c.stroke();
    }
    c.restore();
  };
  let oppErr = 0;
  T.draw = function (c, S, t) {
    const H = S.H,
      BG = WII.bg(c, H, 'bg_tennis', '#5BB0F0');
    S._Y = BG.Y;
    window.__tnY = BG.Y;
    const { yd, wd, X } = T.P(S);
    const Bl = S.ball;
    let ball = null;
    if (Bl) {
      const e = Math.min(1.3, Bl.t / Bl.dur),
        d = Bl.dir === 1 ? Math.min(1.12, e) : 1 - Math.min(1, e),
        hw =
          Bl.dir === 1
            ? hIn(e)
            : hOut(Math.min(1, e)) * (Bl.kind === 'lob' ? 2.1 : Bl.kind === 'top' ? (e < 0.78 ? 0.7 : 1.5) : 1),
        z = zOf(d),
        gx = X(Bl.x0 + (Bl.tx - Bl.x0) * Math.min(1.25, e), d),
        gy = yd(d),
        hy = gy - (hw * 2.2) / z,
        r = Math.max(0.95, 2.3 / z);
      ball = { gx, gy, hx: gx, hy, r, e, d };
      Bl.hx = gx;
      Bl.hy = hy;
    }
    /* far player (front view, full body) */
    S.cdp = (S.cdp || 0) + ((S.cnet ? 0.24 : 0) - (S.cdp || 0)) * 0.1;
    const cd = S.cdp,
      oh = (15 * zOf(0)) / zOf(cd),
      ox = X(S.cpu, cd),
      oy = yd(cd) + 1,
      csw = S.cswing != null && S.t - S.cswing < 0.3 ? (S.t - S.cswing) / 0.3 : 0;
    const drawOpp = () => {
      try {
        if (oppErr > 3) throw 0;
        MII.draw(c, other(me), ox, oy, oh, {
          view: 'front',
          mood: 'happy',
          hands: [
            [60, 250],
            [150 - csw * 70, 200 - csw * 40],
          ],
        });
      } catch (_) {
        oppErr++;
        WII.face(c, other(me), ox, oy, 8, 'happy');
      }
      RK(
        c,
        ox + ((150 - csw * 70 - 100) * oh) / 312,
        oy + ((200 - csw * 40 - 308) * oh) / 312,
        -1.2 + csw * 2.2,
        oh * 0.42,
        '#3D7BFF',
      );
    };
    const ballFar = ball && ball.d < 0.5,
      drawBall = () => {
        if (!ball) return;
        c.fillStyle = 'rgba(0,0,0,.22)';
        c.beginPath();
        c.ellipse(ball.gx, ball.gy, ball.r * 1.1, ball.r * 0.42, 0, 0, 7);
        c.fill();
        WII.ball(c, ball.hx, ball.hy, ball.r, '#DDF53A');
      };
    drawOpp();
    if (ballFar) drawBall();
    /* bounce mark */
    if (Bl && Bl.dir === 1 && !Bl.hit) {
      const bx = X(Bl.x0 + (Bl.tx - Bl.x0) * 0.75, 0.75),
        by = yd(0.75),
        e = Bl.t / Bl.dur;
      if (e < 0.85) {
        c.save();
        c.globalAlpha = e > 0.75 ? 1 - (e - 0.75) / 0.1 : 0.35;
        c.strokeStyle = '#fff';
        c.lineWidth = 0.35;
        c.beginPath();
        c.ellipse(bx, by, 2.6, 0.9, 0, 0, 7);
        c.stroke();
        c.restore();
      }
    }
    /* me, from behind, racket on the ball side */
    const bh = Math.min(58, H * 0.25),
      mx = X(S.me, 1),
      my = yd(1) + H * 0.035,
      ms = bh / 312,
      fs = S.fs || 1,
      sw = S.swing != null && S.t - S.swing < 0.28 ? (S.t - S.swing) / 0.28 : 0,
      ready = Bl && Bl.dir === 1 && !Bl.hit ? 1 : 0;
    const hx = 100 + fs * (sw ? 65 - sw * 130 : 65),
      hy = sw ? 215 - Math.sin(sw * Math.PI) * 45 : 215,
      bob = S.run ? Math.abs(Math.sin(S.t * 14)) * 1.2 : 0;
    const hpx = mx + (hx - 100) * ms,
      hpy = my - bob + (hy - 308) * ms,
      rang = fs > 0 ? -0.9 - sw * 2.4 - (1 - ready) * 0.3 : -Math.PI + 0.9 + sw * 2.4 + (1 - ready) * 0.3;
    if (!ballFar) drawBall();
    const rBehind = sw > 0.3 && sw < 0.8;
    if (rBehind) RK(c, hpx, hpy, rang, bh * 0.36, '#E0202E');
    try {
      MII.draw(c, me, mx, my - bob, bh, {
        view: 'back',
        hands: [
          [hx, hy],
          [100 - fs * 45, 250],
        ],
        lean: sw * 0.08 * fs,
      });
    } catch (_) {
      WII.back(c, mx, my, bh, me, {});
    }
    if (!rBehind) RK(c, hpx, hpy, rang, bh * 0.36, '#E0202E');
    /* swing-now ring around the ball */
    if (ball && Bl.dir === 1 && !Bl.hit && ball.e > 0.6 && ball.e < 1.16) {
      const ok = ball.e >= 0.82;
      c.save();
      c.strokeStyle = ok ? '#3DFF7A' : 'rgba(255,255,255,.75)';
      c.lineWidth = ok ? 0.9 : 0.5;
      c.beginPath();
      c.arc(ball.hx, ball.hy, ball.r + (ok ? 3.2 : 4.5 - ball.e * 1.5), 0, 7);
      c.stroke();
      c.restore();
    }
    if (S.flash && S.t - S.flash.t < 0.18) {
      c.save();
      c.globalAlpha = 1 - (S.t - S.flash.t) / 0.18;
      c.fillStyle = '#FFF7B0';
      c.beginPath();
      c.arc(S.flash.x, S.flash.y, 6, 0, 7);
      c.fill();
      c.restore();
    }
    /* finger trail */
    const tr = (S.trail || []).filter(q => S.t - q.t < 0.25);
    if (tr.length > 1) {
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,255,255,.7)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(tr[0].x, tr[0].y);
      for (const q of tr) c.lineTo(q.x, q.y);
      c.stroke();
      c.restore();
    }
    /* score panel */
    WII.panel(c, 4, 15, 40, 6.6);
    c.font = mgFont(3.2, 900);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#1E64C8';
    c.fillText('Rally ' + S.rally, 7, 18.4);
    for (let k = 0; k < 3; k++) {
      c.fillStyle = k < S.lives ? '#FF3B5C' : '#C9D3E3';
      c.beginPath();
      const hx2 = 31 + k * 4,
        hy2 = 18.4;
      c.moveTo(hx2, hy2 + 1.3);
      c.bezierCurveTo(hx2 - 2, hy2, hx2 - 1.6, hy2 - 1.6, hx2, hy2 - 0.6);
      c.bezierCurveTo(hx2 + 1.6, hy2 - 1.6, hx2 + 2, hy2, hx2, hy2 + 1.3);
      c.fill();
    }
    /* how-to for the first few shots */
    if (S.score < 30 && S.lives === 3 && !S.wait) {
      const y = H * 0.3;
      c.save();
      c.fillStyle = 'rgba(30,34,51,.82)';
      const w = 74;
      c.beginPath();
      c.roundRect ? c.roundRect(50 - w / 2, y - 7, w, 19.5, 3) : c.rect(50 - w / 2, y - 7, w, 19.5);
      c.fill();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#FFD60A';
      c.font = mgFont(3.6, 900);
      c.fillText('Swipe up to swing', 50, y - 2.2);
      c.fillStyle = '#fff';
      c.font = mgFont(2.7, 800);
      c.fillText('up-left = left · up-right = right', 50, y + 3.6);
      c.fillText('swipe down = lob · fast flick = topspin', 50, y + 8.2);
      c.restore();
    }
  };
})();

const PR_SRC = {
  stand: 'gi/6b548c027e7b55.webp?v=1',
  standT: 'gi/69b231f36ce217.webp?v=1',
  crouch: 'gi/d0c7755c54eb49.webp?v=1',
  crouchT: 'gi/abe1d4da0147e7.webp?v=1',
};
