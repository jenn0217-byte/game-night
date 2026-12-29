/* Knockout: a closer camera and a jolt when they crash, SPLASH, and the ones that fell in float in rubber rings */
(() => {
  const knock = turnCanvasGames.knock;
  if (!knock) return;
  const reducedMotion = () => {
      return LESS_MOTION;
    },
    now = () => performance.now();
  const draw = knock.draw;
  knock.draw = function (ctx, state, t) {
    const play = state.play,
      height = state.H,
      n = now();
    if (play && !reducedMotion()) {
      const frames = play.r.frames,
        ff = Math.max(0, (n - play.t0) / 1000 / (KO.DT * 2)),
        end = frames.length + 24,
        e = Math.max(0, Math.min(1, ff / 22, (end - ff) / 16)),
        k = e * e * (3 - 2 * e),
        z = 1 + 0.16 * k,
        frame = frames[Math.min(frames.length - 1, Math.floor(ff))];
      let sx = 0,
        sy = 0,
        count = 0;
      frame.forEach(q => {
        if (!q[2]) {
          const [X, Y] = this.m(state, q[0], q[1]);
          sx += X;
          sy += Y;
          count++;
        }
      });
      const tx = count ? sx / count : 50,
        ty = count ? sy / count : height / 2,
        camera = state.kc && state.kc.p === play ? state.kc : (state.kc = { p: play, x: 50, y: height / 2 });
      camera.x += (tx - camera.x) * 0.05;
      camera.y += (ty - camera.y) * 0.05;
      const cx = Math.max(38, Math.min(62, camera.x)),
        cy = Math.max(height * 0.4, Math.min(height * 0.6, camera.y));
      state.ka = cy - cy / z;
      state.kb = cy + (height - cy) / z;
      const K = state.kk && n - state.kk.t < 260 ? state.kk : null,
        a = K ? K.p * (1 - (n - K.t) / 260) : 0;
      ctx.save();
      ctx.translate(cx + Math.sin(n * 0.09) * a, cy + Math.cos(n * 0.11) * a);
      ctx.scale(z, z);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = '#08305F';
      ctx.fillRect(-12, -12, 124, height + 24);
      try {
        draw.call(this, ctx, state, t);
      } finally {
        ctx.restore();
      }
      return;
    }
    state.ka = 0;
    state.kb = height;
    return draw.call(this, ctx, state, t);
  };
  const koPink = seat => {
    let kr = seat === 'p1';
    attempt(() => {
      const c = q => parseInt(PLAYER_COLORS[q].slice(1, 3), 16),
        a = c('p1'),
        b = c('p2');
      if (a !== b) kr = (seat === 'p1') === a > b;
    });
    return kr;
  };
  knock.pink = koPink;
  /*
   * who is in the water: standing in a ring, bobbing. Mine in front, theirs behind. The ones falling
   * right now wait for their splash
   */
  window.knockoutWater = (ctx, state, t, puck) => {
    const g = state.g,
      height = state.H,
      play = state.play,
      fl = play ? Math.max(0, (now() - play.t0) / 1000 / (KO.DT * 2)) : 0,
      busy = play
        ? new Set(
            play.r.order.filter((o, k) => !(play.sp && play.sp[k] && fl > play.sp[k].o + 34)).map(o => o[0] + o[1]),
          )
        : null,
      ks = play ? play.r.order.map(o => o[0] + o[1]) : [];
    for (const seat of ['p1', 'p2'])
      (g.pk[seat] || []).forEach((q, i) => {
        if (q || (busy && busy.has(seat + i))) return;
        const mine = seat === me,
          x = height < 128 ? [10, 27, 90][i] || 50 : 50 + (i - 1) * 24,
          k = t / 700 + i * 1.9 + (mine ? 0 : 2),
          y = (mine ? state.kb - 15 : state.ka + 13) + (reducedMotion() ? 0 : Math.sin(k) * 0.9),
          r = reducedMotion() ? 0 : Math.sin(k * 0.7) * 0.07,
          col = koPink(seat) ? '#FF2D87' : '#1F6BFF',
          w = knock.w(state, { x, y }),
          ki = ks.indexOf(seat + i),
          al = ki < 0 ? 1 : Math.min(1, (fl - play.sp[ki].o - 34) / 14);
        ctx.save();
        ctx.globalAlpha = al;
        ctx.strokeStyle = 'rgba(200,235,255,.4)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.ellipse(x, y + 4.6, 9.5 + Math.sin(k * 1.3) * 0.6, 3.2, 0, 0, 7);
        ctx.stroke();
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 14, y - 22, 28, 24.4);
        ctx.clip();
        puck(w.x, w.y, seat, al, 0.92, { r, k: 0, hop: 0 });
        ctx.restore();
        ctx.globalAlpha = al;
        IceFloe.rubberRing(ctx, x, y + 2.6, 5.3, col, r);
        ctx.fillStyle = 'rgba(120,195,245,.35)';
        ctx.beginPath();
        ctx.ellipse(x, y + 5.4, 7.6, 1.3, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      });
  };
  /* a crash: rays and a ring where they met, and a jolt of the camera */
  window.knockoutCrash = (state, P, frame, fp) => {
    let b = null,
      nearest = 99;
    for (let i = 0; i < frame.length; i++)
      for (let j = i + 1; j < frame.length; j++) {
        if (frame[i][2] || frame[j][2]) continue;
        const distance = Math.hypot(frame[i][0] - frame[j][0], frame[i][1] - frame[j][1]);
        if (distance < nearest) {
          nearest = distance;
          b = [i, j];
        }
      }
    if (!b || nearest > KO.PR * 3) return;
    const speed = k => (fp ? Math.hypot(frame[k][0] - fp[k][0], frame[k][1] - fp[k][1]) : 0),
      pw = Math.min(1, Math.max(speed(b[0]), speed(b[1])) / 1.7);
    if (pw < 0.12) return;
    const w = knock.m(state, (frame[b[0]][0] + frame[b[1]][0]) / 2, (frame[b[0]][1] + frame[b[1]][1]) / 2);
    (P.hx = P.hx || []).push({ t: now(), x: w[0], y: w[1] - 3, p: pw });
    state.kk = { t: now(), p: 0.35 + pw * 1.5 };
    if (pw > 0.45) {
      navigator.vibrate(14 + pw * 22);
    }
  };
  window.knockoutTopLayer = (ctx, state, P, framePosition) => {
    for (const h of P.hx || []) {
      const k = (now() - h.t) / 330;
      if (k >= 1) continue;
      const burstRadius = (4 + h.p * 7) * (0.35 + 0.65 * Math.sqrt(k));
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.globalAlpha = 1 - k * k;
      ctx.strokeStyle = '#14233F';
      ctx.lineCap = 'round';
      for (let q = 0; q < 2; q++) {
        ctx.strokeStyle = q ? '#fff' : 'rgba(20,35,63,.55)';
        ctx.lineWidth = (q ? 1 : 1.9) * (1 - k * 0.6);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + 0.3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * burstRadius * 0.62, Math.sin(a) * burstRadius * 0.62);
          ctx.lineTo(Math.cos(a) * burstRadius, Math.sin(a) * burstRadius);
          ctx.stroke();
        }
      }
      if (h.p > 0.5)
        for (let i = 0; i < 4; i++) {
          const a = i * 1.57 + 0.8,
            r = burstRadius * 1.12;
          ctx.fillStyle = '#FFD25E';
          ctx.strokeStyle = '#8A4B00';
          ctx.lineWidth = 0.35;
          ctx.beginPath();
          for (let j = 0; j < 10; j++) {
            const z = (j * Math.PI) / 5 + k * 3,
              q = (j % 2 ? 0.75 : 1.7) * (1 - k * 0.4);
            ctx.lineTo(Math.cos(a) * r + Math.cos(z) * q, Math.sin(a) * r + Math.sin(z) * q);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      ctx.restore();
    }
    P.sp.forEach((z, k) => {
      if (!z || z.said || framePosition < z.o + 8) return;
      z.said = 1;
      const [X, Y] = knock.m(state, z.x + z.vx * 6.4, z.y + z.vy * 6.4);
      popText(
        state,
        'SPLASH!',
        Math.max(16, Math.min(84, X)),
        Math.max(12, Y - 7),
        P.r.order[k][0] === me ? '#FF9CC8' : '#BDEBFF',
        true,
      );
      state.kk = { t: now(), p: 0.7 };
      playEffect('splash', { vol: 0.6 });
    });
  };
  /* nothing gives the ending away while it still plays: the sign says CRASH! and the end buttons wait */
  {
    const style = document.createElement('style');
    style.textContent = `
        #view .tsc.wkwait .tcap.tcap {
          font-size: 0 !important;
          background: rgba(20, 20, 28, 0.72) !important;
          color: #fff !important;
        }
        #view .tsc.wkwait .tcap.tcap::after {
          content: "CRASH!";
          font-size: 0.8rem;
        }
        #view .tsc.wkwait.wkpb .tcap.tcap::after {
          content: "SPLAT!";
        }
        #view .tsc.wkwait .tcvfoot {
          opacity: 0;
          pointer-events: none;
        }
        .tcvfoot {
          transition: opacity 0.25s;
        }
      `;
    document.head.appendChild(style);
    for (const [k, cl] of [
      ['knock', ''],
      ['paint', 'wkpb'],
    ]) {
      const T = turnCanvasGames[k];
      if (!T) continue;
      const f = state => {
          attempt(() => {
            if (state.play) state.wkL = now();
            const element = document.querySelector('#view .tcvsc');
            if (element && turnCanvas.S === state) {
              const on = !!(
                state.g &&
                state.g.status === 'done' &&
                (state.play || (state.wkL && now() - state.wkL < 450))
              );
              if (cl) element.classList.toggle(cl, true);
              if (element.classList.contains('wkwait') !== on) element.classList.toggle('wkwait', on);
            }
          });
        },
        sync = T.sync,
        draw = T.draw;
      T.sync = function (state, game) {
        const r = sync.call(this, state, game);
        f(state);
        return r;
      };
      T.draw = function (c, state, t) {
        f(state);
        return draw.call(this, c, state, t);
      };
    }
  }
  /* the winner card waits until the last slide (or the last paint shots) has played out */
  for (const k of ['knock', 'paint'])
    attempt(() => {
      let id = null,
        startTime = 0,
        busy = 0;
      Reactions.hold(k, game => {
        const state = turnCanvas.S;
        if (route.screen !== 'game' || route.id !== game.id || !state || turnCanvas.id !== game.id) return false;
        const n = now();
        if (id !== game.id) {
          id = game.id;
          startTime = n;
          busy = 0;
        }
        if (n - startTime > 14000) return false;
        if (state.play || (game.last && game.last.k !== state.seenK)) {
          busy = n;
          return true;
        }
        return !!busy && n - busy < 900;
      });
    });
})();
