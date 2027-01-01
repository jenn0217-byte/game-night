/* Tennis: Swipe to swing, swipe direction aims, auto-run to the ball, real bounce. */
(() => {
  const tennis = ARC.tennis;
  if (!tennis) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  tennis.how =
    'Your player runs to the ball by themself. When the ball bounces and comes up to your racket, swipe up to swing. Swipe up and to the left to hit it left, up and to the right to hit it right. A tap hits it straight. Swipe down for a high lob, or flick up fast for topspin (faster, and it kicks up after the bounce). If he runs to the net, lob it over him. Hit it where the other player is not to win the point. Miss three and the match is over.';
  tennis.rules = [
    'Highest score wins',
    'You move by yourself. Just swipe to swing when the ball comes up to your racket.',
    'Swipe up-left or up-right to aim. A tap hits it straight down the middle.',
    'Swipe down for a lob (high and deep). A fast flick up is topspin (quick, kicks up high).',
    'When he rushes the net he volleys more balls back, but a lob goes over him for a winner.',
    'A green ring means swing now. Swinging a little early is fine, the swing waits for the ball.',
    'Each return is 10. A winner is 100 plus 10 per shot in the rally.',
    'Three misses and the match is over. They get faster.',
  ];
  /* court perspective: depth d 0 = far player, 1 = my hitting spot */
  const HORIZON = 0.4,
    K = 0.53,
    L = 3.6,
    courtDepth = d => 1 + (1 - d) * L;
  tennis.P = function (state) {
    let Y = f => f * state.H;
    if (state._Y) Y = state._Y;
    const yd = d => Y(HORIZON + K / courtDepth(d)),
      wd = d => 1.2 / courtDepth(d),
      X = (x, d) => 50 + (x - 50) * wd(d);
    return { yd, wd, X, Y };
  };
  /* ball height (world units) over flight progress e. Incoming bounces at e=.75; outgoing at e=.78 */
  const hIn = e =>
      e < 0.75 ? (s => 6 * (1 - s) + 76 * s * (1 - s))(e / 0.75) : (s => 32.8 * s * (1 - s))((e - 0.75) / 0.6),
    ballHeightOut = e =>
      e < 0.78 ? (s => 8 * (1 - s) + 76 * s * (1 - s))(e / 0.78) : (s => 24 * s * (1 - s))((e - 0.78) / 0.4);
  tennis.init = function (state) {
    state.lives = 3;
    state.rally = 0;
    state.cpu = 50;
    state.lvl = 0;
    state.me = 50;
    state.fs = 1;
    state.trail = [];
    tennis.serve(state);
  };
  tennis.serve = function (state) {
    state.cnet = 0;
    state.ball = { dir: 1, x0: state.cpu, tx: 30 + state.rnd() * 40, t: 0, dur: state.score > 0 ? 1.5 : 1.8, hit: 0 };
    state.cswing = state.t;
    state.rally = 0;
    state.wait = 0;
    state.buf = null;
    playEffect('thwip', { pitch: 0.85 });
  };
  tennis.hud = null; // one score bar
  const swingSide = tx => (tx < 30 ? -1 : 1),
    meFor = tx => clamp(tx - swingSide(tx) * 12.5, 8, 92);
  tennis.doHit = function (state, aim, pw, q, kind) {
    const ball = state.ball;
    ball.hit = 1;
    state.swing = state.t;
    state.rally++;
    state.score += 10;
    const tx = clamp(50 + aim * 36, 12, 88);
    playEffect('thwip', { pitch: 1 + q * 0.3 });
    hitFeel(q > 0.7 || pw > 0.75 ? 'medium' : 'light');
    if (q > 0.7) arcPop(state, 'PERFECT!', 50, state.H * 0.5, '#FFD60A', false);
    else if (q > 0.35) arcPop(state, 'NICE', 50, state.H * 0.5, '#fff', false);
    state.flash = { t: state.t, x: ball.hx, y: ball.hy };
    const kd = kind || 'flat';
    let dur = Math.max(0.55, 1.08 - state.lvl * 0.04 - q * 0.1 - pw * 0.12),
      tx2 = tx;
    if (kd === 'top') dur *= 0.84;
    if (kd === 'lob') {
      dur = 1.5;
      tx2 = clamp(50 + aim * 38, 10, 90);
    }
    state.ball = { dir: -1, x0: ball.tx, tx: tx2, t: 0, dur, hit: 0, kind: kd };
    if (kd !== 'flat') arcPop(state, kd === 'lob' ? 'LOB!' : 'TOPSPIN!', 50, state.H * 0.42, '#7FE3FF', false);
  };
  tennis.swingNow = function (state, aim, pw, kind) {
    if (state.cool && state.t < state.cool) return;
    const ball = state.ball;

    if (!ball || ball.dir !== 1 || ball.hit) {
      state.swing = state.t;
      state.cool = state.t + 0.3;
      return;
    }
    const e = ball.t / ball.dur;
    if (e >= 0.82 && e <= 1.16) {
      tennis.doHit(state, aim, pw, clamp(1 - Math.abs(e - 0.99) / 0.17, 0, 1), kind);
    } else if (e >= 0.5 && e < 0.82) {
      state.buf = { aim, pw, kind };
    } else {
      state.swing = state.t;
      state.cool = state.t + 0.3;
      if (e < 0.5) arcPop(state, 'TOO EARLY', 50, state.H * 0.5, '#fff', false);
    }
  };
  /* gesture reader: velocity of the last ~100 ms decides aim and power */
  const read = state => {
    const P = state.tp;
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
      speed = Math.hypot(dx, dy) / dt,
      ang = Math.atan2(dx, Math.max(2, -dy));
    const f0 = P.pts[0],
      tdy = a.y - f0.y,
      pw = clamp(speed / 160, 0.25, 1),
      kind = tdy > 5 ? 'lob' : pw > 0.72 && tdy < -5 ? 'top' : 'flat',
      ang2 = kind === 'lob' ? Math.atan2(a.x - f0.x, Math.max(2, Math.abs(tdy))) : ang;
    return { aim: Math.hypot(dx, dy) < 1.5 && kind !== 'lob' ? 0 : clamp(ang2 / 0.75, -1, 1), pw, kind };
  };
  tennis.down = function (state, p) {
    state.tp = { pts: [{ x: p.x, y: p.y, t: state.t }], x0: p.x, y0: p.y, done: 0 };
    state.trail = [{ x: p.x, y: p.y, t: state.t }];
  };
  tennis.move = function (state, p) {
    const P = state.tp;
    if (!P) return;
    P.pts.push({ x: p.x, y: p.y, t: state.t });
    if (P.pts.length > 30) P.pts.shift();
    state.trail.push({ x: p.x, y: p.y, t: state.t });
    if (state.trail.length > 24) state.trail.shift();
    if (!P.done && Math.hypot(p.x - P.x0, p.y - P.y0) >= 7) {
      P.done = 1;
      const r = read(state);
      tennis.swingNow(state, r.aim, r.pw, r.kind);
    }
  };
  tennis.up = function (state, p) {
    const P = state.tp;
    state.tp = null;
    if (!P || P.done) return;
    if (p) P.pts.push({ x: p.x, y: p.y, t: state.t });
    state.tp = P;
    const r = read(state);
    state.tp = null;
    tennis.swingNow(state, r.aim, r.pw, r.kind);
  };
  tennis.step = function (state, dt) {
    const ball = state.ball;
    /* auto-run: go to where the ball is coming, racket side toward it */
    let tgt = 50;
    if (ball && ball.dir === 1 && !ball.hit) {
      tgt = meFor(ball.tx);
      state.fs = swingSide(ball.tx);
    }
    const dv = tgt - state.me;
    state.me +=
      Math.sign(dv) * Math.min(Math.abs(dv), Math.max(20, Math.abs(dv) * 5) * dt * (ball && ball.dir === 1 ? 1.6 : 1));
    state.run = Math.abs(dv) > 1.5;
    if (state.wait > 0) {
      state.wait -= dt;
      if (state.wait <= 0) {
        if (state.lives <= 0) state.over = true;
        else tennis.serve(state);
      }
      return;
    }
    if (!ball) return;
    ball.t += dt;
    const e = ball.t / ball.dur;
    if (ball.dir === -1) {
      const reach = (26 + state.lvl * 3 + state.rally * 1.2) * (state.cnet ? (ball.kind === 'lob' ? 0.15 : 1.5) : 1);
      state.cpu += Math.sign(ball.tx - state.cpu) * Math.min(Math.abs(ball.tx - state.cpu), reach * dt);
      if (e >= (state.cnet && ball.kind !== 'lob' ? 0.8 : 1)) {
        if (Math.abs(state.cpu - ball.tx) < (state.cnet ? 7 : 5) && !(ball.kind === 'lob' && state.cnet)) {
          state.cswing = state.t;
          playEffect('thwip', { pitch: 0.9 });
          const weak = ball.kind === 'lob',
            wasNet = state.cnet;
          state.ball = {
            dir: 1,
            x0: ball.tx,
            tx: weak ? 36 + state.rnd() * 28 : 22 + state.rnd() * 56,
            t: 0,
            dur: Math.max(0.85, 1.45 - state.lvl * 0.05 - state.rally * 0.02) + (weak ? 0.3 : 0) - (wasNet ? 0.12 : 0),
            hit: 0,
          };
          state.cnet = !weak && !wasNet && state.rally >= 2 && state.rnd() < 0.3 ? 1 : 0;
          if (state.cnet) arcPop(state, 'HE’S AT THE NET! LOB IT', 50, state.H * 0.3, '#7FE3FF', false);
        } else {
          state.cnet = 0;
          const pts = 100 + state.rally * 10;
          state.score += pts;
          state.lvl++;
          arcPop(state, `WINNER! +${pts}`, 50, state.H * 0.35, '#FFD60A', true);
          playEffect('clunk');
          hitFeel('win');
          state.ball = null;
          state.wait = 1.2;
        }
      }
    } else {
      state.cpu += (50 - state.cpu) * dt * 1.5;
      if (state.buf && !ball.hit && e >= 0.9) {
        const b = state.buf;
        state.buf = null;
        tennis.doHit(state, b.aim, b.pw, 0.5, b.kind);
        return;
      }
      if (e > 1.22 && !ball.hit) {
        state.lives--;
        state.buf = null;
        arcPop(state, state.lives ? 'MISSED!' : 'GAME OVER', 50, state.H * 0.5, '#fff', true);
        playEffect('thunk', { pitch: 0.6 });
        state.ball = null;
        state.wait = 1.2;
      }
    }
  };
  const drawRacket = (ctx, x, y, ang, len, col, seat) => {
    const look = window.gameLook(seat, 'racket');
    if (look) col = look.col;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2A2A35';
    ctx.lineWidth = len * 0.09;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len * 0.45, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.strokeStyle = col;
    ctx.lineWidth = len * 0.1;
    ctx.beginPath();
    ctx.ellipse(len * 0.72, 0, len * 0.3, len * 0.22, 0, 0, 7);
    ctx.fill();
    if (look) GameItems.racketPrint(ctx, look.d, len * 0.72, 0, len * 0.3, len * 0.22, col);
    ctx.beginPath();
    ctx.ellipse(len * 0.72, 0, len * 0.3, len * 0.22, 0, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = look ? 'rgba(120,110,150,.35)' : 'rgba(255,255,255,.8)';
    ctx.lineWidth = len * 0.02;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(len * 0.72 + k * len * 0.1, -len * 0.2);
      ctx.lineTo(len * 0.72 + k * len * 0.1, len * 0.2);
      ctx.stroke();
    }
    ctx.restore();
  };
  let opponentError = 0;
  tennis.draw = function (ctx, state, t) {
    const height = state.H,
      BG = sportsFigures.bg(ctx, height, 'bg_tennis', '#5BB0F0');
    state._Y = BG.Y;

    const { yd, X } = tennis.P(state);
    const ballNow = state.ball;
    let ball = null;
    if (ballNow) {
      const e = Math.min(1.3, ballNow.t / ballNow.dur),
        d = ballNow.dir === 1 ? Math.min(1.12, e) : 1 - Math.min(1, e),
        hw =
          ballNow.dir === 1
            ? hIn(e)
            : ballHeightOut(Math.min(1, e)) *
              (ballNow.kind === 'lob' ? 2.1 : ballNow.kind === 'top' ? (e < 0.78 ? 0.7 : 1.5) : 1),
        z = courtDepth(d),
        gx = X(ballNow.x0 + (ballNow.tx - ballNow.x0) * Math.min(1.25, e), d),
        gy = yd(d),
        hy = gy - (hw * 2.2) / z,
        r = Math.max(0.95, 2.3 / z);
      ball = { gx, gy, hx: gx, hy, r, e, d };
      ballNow.hx = gx;
      ballNow.hy = hy;
    }
    /* far player (front view, full body) */
    state.cdp = (state.cdp || 0) + ((state.cnet ? 0.24 : 0) - (state.cdp || 0)) * 0.1;
    const cd = state.cdp,
      oh = (15 * courtDepth(0)) / courtDepth(cd),
      ox = X(state.cpu, cd),
      oy = yd(cd) + 1,
      csw = state.cswing != null && state.t - state.cswing < 0.3 ? (state.t - state.cswing) / 0.3 : 0;
    const drawOpp = () => {
      try {
        if (opponentError > 3) throw 0;
        Figures.draw(ctx, other(me), ox, oy, oh, {
          view: 'front',
          mood: 'happy',
          hands: [
            [60, 250],
            [150 - csw * 70, 200 - csw * 40],
          ],
        });
      } catch (_) {
        opponentError++;
        sportsFigures.face(ctx, other(me), ox, oy, 8, 'happy');
      }
      drawRacket(
        ctx,
        ox + ((150 - csw * 70 - 100) * oh) / 312,
        oy + ((200 - csw * 40 - 308) * oh) / 312,
        -1.2 + csw * 2.2,
        oh * 0.42,
        '#3D7BFF',
        other(me),
      );
    };
    const ballFar = ball && ball.d < 0.5,
      drawBall = () => {
        if (!ball) return;
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.beginPath();
        ctx.ellipse(ball.gx, ball.gy, ball.r * 1.1, ball.r * 0.42, 0, 0, 7);
        ctx.fill();
        sportsFigures.ball(ctx, ball.hx, ball.hy, ball.r, '#DDF53A');
      };
    drawOpp();
    if (ballFar) drawBall();
    /* bounce mark */
    if (ballNow && ballNow.dir === 1 && !ballNow.hit) {
      const bx = X(ballNow.x0 + (ballNow.tx - ballNow.x0) * 0.75, 0.75),
        by = yd(0.75),
        e = ballNow.t / ballNow.dur;
      if (e < 0.85) {
        ctx.save();
        ctx.globalAlpha = e > 0.75 ? 1 - (e - 0.75) / 0.1 : 0.35;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.35;
        ctx.beginPath();
        ctx.ellipse(bx, by, 2.6, 0.9, 0, 0, 7);
        ctx.stroke();
        ctx.restore();
      }
    }
    /* me, from behind, racket on the ball side */
    const bodyHeight = Math.min(58, height * 0.25),
      mx = X(state.me, 1),
      my = yd(1) + height * 0.035,
      ms = bodyHeight / 312,
      fs = state.fs || 1,
      swing = state.swing != null && state.t - state.swing < 0.28 ? (state.t - state.swing) / 0.28 : 0,
      ready = ballNow && ballNow.dir === 1 && !ballNow.hit ? 1 : 0;
    const hx = 100 + fs * (swing ? 65 - swing * 130 : 65),
      hy = swing ? 215 - Math.sin(swing * Math.PI) * 45 : 215,
      bob = state.run ? Math.abs(Math.sin(state.t * 14)) * 1.2 : 0;
    const hpx = mx + (hx - 100) * ms,
      hpy = my - bob + (hy - 308) * ms,
      rang = fs > 0 ? -0.9 - swing * 2.4 - (1 - ready) * 0.3 : -Math.PI + 0.9 + swing * 2.4 + (1 - ready) * 0.3;
    if (!ballFar) drawBall();
    const rBehind = swing > 0.3 && swing < 0.8;
    if (rBehind) drawRacket(ctx, hpx, hpy, rang, bodyHeight * 0.36, '#E0202E', me);
    try {
      Figures.draw(ctx, me, mx, my - bob, bodyHeight, {
        view: 'back',
        hands: [
          [hx, hy],
          [100 - fs * 45, 250],
        ],
        lean: swing * 0.08 * fs,
      });
    } catch (_) {
      sportsFigures.back(ctx, mx, my, bodyHeight, me, {});
    }
    if (!rBehind) drawRacket(ctx, hpx, hpy, rang, bodyHeight * 0.36, '#E0202E', me);
    /* swing-now ring around the ball */
    if (ball && ballNow.dir === 1 && !ballNow.hit && ball.e > 0.6 && ball.e < 1.16) {
      const ok = ball.e >= 0.82;
      ctx.save();
      ctx.strokeStyle = ok ? '#3DFF7A' : 'rgba(255,255,255,.75)';
      ctx.lineWidth = ok ? 0.9 : 0.5;
      ctx.beginPath();
      ctx.arc(ball.hx, ball.hy, ball.r + (ok ? 3.2 : 4.5 - ball.e * 1.5), 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    if (state.flash && state.t - state.flash.t < 0.18) {
      ctx.save();
      ctx.globalAlpha = 1 - (state.t - state.flash.t) / 0.18;
      ctx.fillStyle = '#FFF7B0';
      ctx.beginPath();
      ctx.arc(state.flash.x, state.flash.y, 6, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    /* finger trail */
    const tr = (state.trail || []).filter(q => state.t - q.t < 0.25);
    if (tr.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.7)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tr[0].x, tr[0].y);
      for (const q of tr) ctx.lineTo(q.x, q.y);
      ctx.stroke();
      ctx.restore();
    }
    /* score panel */
    sportsFigures.panel(ctx, 4, 15, 40, 6.6);
    ctx.font = golfFont(3.2, 900);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1E64C8';
    ctx.fillText('Rally ' + state.rally, 7, 18.4);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k < state.lives ? '#FF3B5C' : '#C9D3E3';
      ctx.beginPath();
      const hx2 = 31 + k * 4,
        hy2 = 18.4;
      ctx.moveTo(hx2, hy2 + 1.3);
      ctx.bezierCurveTo(hx2 - 2, hy2, hx2 - 1.6, hy2 - 1.6, hx2, hy2 - 0.6);
      ctx.bezierCurveTo(hx2 + 1.6, hy2 - 1.6, hx2 + 2, hy2, hx2, hy2 + 1.3);
      ctx.fill();
    }
    /* how-to for the first few shots */
    if (state.score < 30 && state.lives === 3 && !state.wait) {
      const y = height * 0.3;
      ctx.save();
      ctx.fillStyle = 'rgba(30,34,51,.82)';
      const w = 74;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(50 - w / 2, y - 7, w, 19.5, 3) : ctx.rect(50 - w / 2, y - 7, w, 19.5);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFD60A';
      ctx.font = golfFont(3.6, 900);
      ctx.fillText('Swipe up to swing', 50, y - 2.2);
      ctx.fillStyle = '#fff';
      ctx.font = golfFont(2.7, 800);
      ctx.fillText('up-left = left · up-right = right', 50, y + 3.6);
      ctx.fillText('swipe down = lob · fast flick = topspin', 50, y + 8.2);
      ctx.restore();
    }
  };
})();
