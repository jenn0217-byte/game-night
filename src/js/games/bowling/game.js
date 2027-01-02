/* Bowling: the game */
/* trailing strikes for DOUBLE / TURKEY */
function bowlingRunFrame(rolls, N) {
  const s = bowlScore(rolls, N),
    flat = [].concat(...s.mk);
  let k = 0;
  for (let i = flat.length - 1; i >= 0 && flat[i] === 'X'; i--) k++;
  return k;
}
/* swipe -> speed/aim. Speed from the length plus the speed over the LAST ~80ms (a slow wind-up never weakens the roll). */
function bowlSwipeOf(pts, height) {
  if (!pts || pts.length < 2) return null;
  const first = pts[0],
    z = pts[pts.length - 1],
    dy = first.y - z.y;
  if (dy < 0.07 * height) return null;
  const startTime = z.t - 80;
  let j = pts.length - 1;
  while (j > 0 && pts[j].t > startTime) j--;
  let earlier = pts[j];
  if (pts[j].t < startTime && j < pts.length - 1) {
    const q = pts[j + 1],
      f = (startTime - earlier.t) / Math.max(1, q.t - earlier.t);
    earlier = { x: earlier.x + (q.x - earlier.x) * f, y: earlier.y + (q.y - earlier.y) * f, t: startTime };
  }
  const dt = Math.max(0.016, (z.t - earlier.t) / 1000),
    vf = Math.max(0, (earlier.y - z.y) / dt) / height,
    L = dy / height,
    p = 0.5 * (L / 0.36) + 0.5 * (vf / 2.4);
  const sdx = z.x - first.x,
    sdy = z.y - first.y,
    distance = Math.hypot(sdx, sdy);
  let dev = 0;
  for (const q of pts) {
    const cr = (sdx * (q.y - first.y) - sdy * (q.x - first.x)) / distance;
    if (Math.abs(cr) > Math.abs(dev)) dev = cr;
  }
  const curve = dev / distance,
    spin = Math.abs(curve) < 0.05 ? 0 : Math.max(-1, Math.min(1, -curve * 4));
  return { p, L, v: vf, dur: (z.t - first.t) / 1000, spin, end: z };
}
/* ux: five frames by default (ten is in the data model, a saved 10-frame game still works) */
if (ui.opt.bowl && ui.opt.bowl.n === 10 && !ui.opt.bowl.set5) {
  ui.opt.bowl.n = 5;
  ui.opt.bowl.set5 = 1;
}
G.bowl = {
  title: 'Bowling',
  blurb: 'Swipe to bowl. Curve your swipe for spin.',
  modal() {
    return `<h2>New Bowling</h2><p class="sub">Five frames each. Drag the ball to aim, swipe up to bowl.</p>${startRow('bowl')}`;
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub(game) {
    const p = bowlPos(game.rolls[me] || [], game.n),
      m =
        game.status === 'active' && game.turn === me && game.msg && game.lastShot && game.lastShot.by !== me
          ? ' · ' + game.msg
          : '';
    return (p.done ? 'You’re finished' : `Your frame ${p.f + 1} of ${game.n}`) + m;
  },
  view(game) {
    const frames = game.n;
    const sheet = `<div class="scard"><table><tr><th></th>${Array.from({ length: frames }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr>${P.map(
      p => {
        const s = bowlScore(game.rolls[p] || [], frames);
        return `<tr class="${p}"><th>${nameHtml(p)}</th>${Array.from({ length: frames }, (_, i) => `<td><span class="mk">${(s.mk[i] || []).join(' ')}</span><br>${s.fr[i] ?? ''}</td>`).join('')}<td><b>${s.tot}</b></td></tr>`;
      },
    ).join('')}</table></div>`;
    G.bowl._sheet = sheet;
    return `<div class="cpstage bwstage"><div class="cvwrap bowlwrap" id="cv-host"></div><button class="cpmenu bwmenu" data-act="bowl-menu" aria-label="Menu"><i></i></button>${game.status === 'done' ? `<div class="cpdone">${doneRow(game)}</div>` : ''}</div>`;
  },
  after(game) {
    bowlFit(game);
  },
  cv: {
    W: 100,
    H: 175,
    init(view, game) {
      this._cv = view;
      view.stMe = me;
      bowlingLane.H = this.H;
      const sn = bowlSeenGet(game.id),
        lastShot = game.lastShot,
        seen =
          lastShot && (lastShot.by === me || sn === lastShot.id || (sn == null && game.status !== 'active'))
            ? lastShot.id
            : sn;
      view.st = {
        pins: game.pins.slice(),
        ballX: 30,
        seen,
        play: null,
        gest: null,
        queue: [],
        rest: 0,
        rot: 0,
        gid: game.id,
        pop: null,
        clock: 0,
        aim: 0,
        sent: null,
        resT: null,
        fitT: 0,
        prevR: [],
      };
      this.bind(view);
    },
    /*
     * own pointer handling: capture on the canvas, no layout reads in the move, pointercancel
     * finishes with the last point, capture re-taken after a re-render
     */
    bind(view) {
      if (view.bwBound) return;
      view.bwBound = true;
      const canvas = view.canvas,
        self = this;
      let rect = null;
      const pt = (event, t) => ({
        x: (event.clientX - rect.left) / view.s,
        y: (event.clientY - rect.top) / view.s,
        t: t || event.timeStamp || performance.now(),
      });
      canvas.addEventListener(
        'pointerdown',
        event => {
          if (!event.isPrimary && view.st.gest) return;
          event.preventDefault();
          rect = canvas.getBoundingClientRect();
          attempt(() => canvas.setPointerCapture(event.pointerId));
          self.onDown(view, pt(event), cur(), event.pointerId);
        },
        { passive: false },
      );
      canvas.addEventListener(
        'pointermove',
        event => {
          const gs = view.st.gest;
          if (!gs || event.pointerId !== gs.id) return;
          event.preventDefault();
          attempt(() => {
            if (!canvas.hasPointerCapture(event.pointerId)) canvas.setPointerCapture(event.pointerId);
          });
          let list = null;
          attempt(() => {
            if (event.getCoalescedEvents) {
              list = event.getCoalescedEvents();
              if (!list || !list.length) list = null;
            }
          });
          if (list) for (const q of list) self.onMove(view, pt(q, q.timeStamp || event.timeStamp));
          else self.onMove(view, pt(event));
        },
        { passive: false },
      );
      const end = event => {
        const gs = view.st.gest;
        if (!gs || event.pointerId !== gs.id) return;
        if (event.type === 'pointerup' && rect && event.clientX + event.clientY > 0) self.onMove(view, pt(event));
        self.onUp(view, cur());
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      if (!G.bowl.docEnd) {
        G.bowl.docEnd = true;
        const dend = e => {
          const c2 = G.bowl.cv._cv;
          if (c2 && c2.alive && c2.st && c2.st.gest) end(e);
        };
        document.addEventListener('pointerup', dend);
        document.addEventListener('pointercancel', dend);
      }
    },
    sync(view, game) {
      bowlingLane.H = this.H;
      if (view.stMe !== me && !view.st.play && !(view.st.rest > 0)) this.init(view, game);
      const state = view.st,
        lastShot = game.lastShot;
      if (state.play || state.queue.length || state.rest > 0) return;
      if (lastShot && lastShot.id !== state.seen) {
        const prevSeen = state.seen;
        state.seen = lastShot.id;
        bowlSeenSet(game.id, lastShot.id);
        if (lastShot.by !== me) {
          if (lastShot.prev && lastShot.prev.id !== prevSeen) state.queue.push({ ...lastShot.prev, by: lastShot.by });
          state.queue.push(lastShot);
          this.next(view);
          return;
        }
      }
      state.pins = game.pins.slice();
    },
    /* start playing a shot back: the physics is run to the end now, the screen follows a clock */
    begin(state, ball, by) {
      const run = bowlRun(ball.pins, ball.x, ball.vx, ball.vy, ball.spin),
        rollTime = 2.05;
      attempt(() => playBowlingSound.roll(rollTime, Math.hypot(ball.vx, ball.vy)));
      const falls = {};
      let lastT = rollTime;
      for (const i in run.hit) {
        const h = run.hit[i],
          pin = run.pins[i],
          startTime = rollTime + Math.max(0, h.t - run.tc) * 1.1;
        let ex = pin.x,
          ey = pin.y;
        const dx = ex - PINS[i][0],
          dy = ey - PINS[i][1],
          distance = Math.hypot(dx, dy);
        if (distance > 14) {
          ex = PINS[i][0] + (dx / distance) * 14;
          ey = PINS[i][1] + (dy / distance) * 14;
        }
        ex = Math.max(4, Math.min(56, ex));
        const out = ey < -2;
        ey = Math.max(out ? -7 : -2, Math.min(49, ey));
        const dir = Math.abs(h.vx) > 0.6 ? Math.sign(h.vx) : i % 2 ? 1 : -1;
        falls[i] = { t0: startTime, ex, ey, dir, out, sp: Math.hypot(h.vx, h.vy) };
        lastT = Math.max(lastT, startTime + (Math.hypot(h.vx, h.vy) > 170 ? 1.1 : 0.82));
      }
      state.play = {
        byP: by,
        run,
        t: 0,
        TR: rollTime,
        falls,
        bx: ball.x,
        by: 186,
        up: ball.pins.slice(),
        popAt: Math.max(rollTime + 0.35, lastT + 0.05),
        ix: 0,
      };
      state.lying = null;
      state.simUp = ball.pins.reduce((a, b) => a + b, 0);
      state.ballX = ball.x;
      state.rot = 0;
    },
    next(view) {
      const state = view.st,
        s = state.queue.shift();
      if (!s) return;
      this.begin(state, s, s.by);
      state.onDone = run => {
        const left = run.pins.filter(pin => pin.up && !pin.moved).length,
          k = state.simUp - left;
        state.pop = this.popFor(k, state.simUp === 10, left === 0, run.gutter, 0);
        if (state.queue.length) {
          state.rest = 1.1;
          state.pins = run.pins.map(pin => (pin.up && !pin.moved ? 1 : 0));
          return;
        }
        state.rest = 0.9;
        state.restDone = () => {
          const game = cur();
          if (game && game.id === state.gid) state.pins = game.pins.slice();
        };
      };
    },
    popFor(k, fresh, clear, gutter, run) {
      let t,
        col = '#FFD60A',
        kind = null;
      if (clear && fresh) {
        t = run >= 3 ? 'TURKEY!' : run === 2 ? 'DOUBLE!' : 'STRIKE!';
        col = run >= 2 ? '#FF8A1A' : '#FFD60A';
        kind = run >= 3 ? 'turkey' : run === 2 ? 'double' : 'strike';
      } else if (clear) {
        t = 'SPARE!';
        col = '#4CD964';
        kind = 'spare';
      } else if (gutter && k === 0) {
        t = 'GUTTER BALL!';
        col = '#FF5A4E';
        kind = 'gutter';
      } else if (k === 0) t = '0 PINS';
      else t = `${k} PIN${k === 1 ? '' : 'S'}!`;
      if (kind === 'strike' || kind === 'double' || kind === 'turkey') {
        hitFeel('heavy');
        navigator.vibrate([30, 40, 60]);
      } else if (kind === 'spare') hitFeel('light');
      return {
        txt: t,
        col,
        t: 0,
        big: clear,
        kind,
        dur: kind === 'strike' || kind === 'double' || kind === 'turkey' ? 2.3 : kind ? 1.8 : 1.15,
      };
    },
    /* where the ball is on the lane at playback time t (sim trace, piecewise clock: 1.6s to the pins, then real time) */
    ballAt(pl, t) {
      const run = pl.run,
        simT = t <= pl.TR ? (t * run.tc) / pl.TR : run.tc + (t - pl.TR);
      const tr = run.tr;
      let i = pl.ix;
      while (i < tr.length - 1 && tr[i + 1][0] <= simT) i++;
      pl.ix = i;
      const a = tr[i],
        b = tr[Math.min(tr.length - 1, i + 1)];
      const f = b[0] > a[0] ? Math.min(1, (simT - a[0]) / (b[0] - a[0])) : 0;
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, simT >= run.t];
    },
    step(view, dt) {
      const state = view.st;
      state.clock += dt;
      if (state.pop) {
        state.pop.t += dt;
        if (state.pop.t > (state.pop.dur || 1.15)) state.pop = null;
      }
      if (state.sent != null) {
        state.sent += dt;
        if (state.sent > 1.45) state.sent = null;
      }
      state.fitT += dt;
      if (state.fitT > 0.5 && !state.gest) {
        state.fitT = 0;
        const vh = bowlingViewHeight(),
          host = view.canvas.parentNode,
          g = cur();
        if (host && g && g.type === 'bowl' && (state.vh !== vh || state.vw !== host.clientWidth)) {
          state.vh = vh;
          state.vw = host.clientWidth;
          bowlFit(g);
        }
      }
      if (state.rest > 0) {
        state.rest -= dt;
        if (state.rest <= 0) {
          state.rest = 0;
          state.lying = null;
          if (state.queue.length) this.next(view);
          else {
            const restDone = state.restDone;
            state.restDone = null;
            if (restDone) restDone();
            const game = cur();
            if (game && game.id === state.gid) this.sync(view, game);
          }
        }
      }
      const run = state.play;
      if (run) {
        if (run.strk == null) {
          try {
            run.strk = state.simUp === 10 && run.run.pins.every(pin => !pin.up || pin.moved);
          } catch (_) {
            run.strk = false;
          }
        }
        // a strike: the moment the ball meets the pins plays in slow motion
        const slow = run.strk && run.t > run.TR - 0.05 && run.t < run.TR + 0.35 ? 0.32 : 1;
        const startTime = run.t;
        run.t += dt * slow;
        attempt(() => playBowlingSound.tick(run, startTime, run.t));
        const [bx, by, gone] = this.ballAt(run, run.t);
        if (run.lastY != null) state.rot += Math.max(0, run.lastY - by) * 0.2;
        run.lastY = by;
        run.bx = bx;
        run.by = by;
        run.gone = gone;
        if (run.t >= run.popAt) {
          state.lying = this.pinList(state)
            .filter(q => q.k > 0)
            .map(q => ({ ...q, moving: false }));
          state.play = null;
          if (state.onDone) state.onDone(run.run);
        }
      }
    },
    live(view, game) {
      const state = view.st;
      return (
        game && game.turn === me && game.status === 'active' && !state.play && !state.queue.length && !(state.rest > 0)
      );
    },
    onDown(view, p, game, id) {
      const state = view.st;
      state.gest = null;
      if (!this.live(view, game)) return;
      if (p.y < 0.42 * bowlingLane.H) return;
      state.gest = { id, pts: [p], mode: null, bx0: state.ballX };
    },
    onMove(view, p) {
      const state = view.st,
        gs = state.gest;
      if (!gs) return;
      gs.pts.push(p);
      if (gs.pts.length > 400) gs.pts.splice(0, gs.pts.length - 200);
      const a = gs.pts[0],
        dx = p.x - a.x,
        dy = a.y - p.y;
      if (!gs.mode) {
        if (Math.hypot(dx, dy) < 3.5) return;
        gs.mode = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'drag' : 'swipe';
      }
      if (gs.mode === 'drag') {
        const s = laneScale(bowlingLane.BY);
        state.ballX = Math.max(14, Math.min(46, gs.bx0 + dx / (bowlingLane.A * s)));
        return;
      }
      const e = laneUnproject(p.x, Math.min(p.y, lanePoint(30, 150)[1]));
      state.aim = Math.atan2((e[0] - state.ballX) * 0.5, bowlingLane.BY - e[1]);
    },
    onUp(view, game) {
      const state = view.st,
        gs = state.gest;
      state.gest = null;
      if (!gs || !game || !this.live(view, game)) return;
      if (gs.mode !== 'swipe') {
        state.aim = 0;
        return;
      }
      const bowlSwipe = bowlSwipeOf(gs.pts, bowlingLane.H);
      if (!bowlSwipe) {
        state.aim = 0;
        return;
      }
      const end = bowlSwipe.end,
        e = laneUnproject(end.x, Math.min(end.y, lanePoint(30, 150)[1])),
        ballX = state.ballX,
        dxl = (e[0] - ballX) * 0.5,
        dyl = e[1] - bowlingLane.BY,
        distance = Math.hypot(dxl, dyl) || 1;
      const sp = Math.max(95, Math.min(230, 70 + 95 * bowlSwipe.p)),
        wob =
          (((0.4 + (0.8 * (sp - 95)) / 135) * Math.PI) / 180) *
          Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) *
          Math.cos(2 * Math.PI * Math.random()),
        // release wobble: a fast throw is a little less accurate
        ca = Math.cos(wob),
        sa = Math.sin(wob),
        vx = ((dxl * ca - dyl * sa) / distance) * sp,
        vy = ((dxl * sa + dyl * ca) / distance) * sp,
        spin = bowlSwipe.spin,
        x = ballX,
        id = shotId(),
        before = game.pins.slice();
      state.aim = Math.atan2(vx, -vy);
      bowlHintDone();
      state.seen = id;
      bowlSeenSet(game.id, id);
      this.begin(state, { pins: before, x, vx, vy, spin }, me);
      state.lastIn = { p: bowlSwipe.p, sp, spin, L: bowlSwipe.L, v: bowlSwipe.v, dur: bowlSwipe.dur };

      state.onDone = run => {
        const after = run.pins.map(pin => (pin.up && !pin.moved ? 1 : 0)),
          k = before.reduce((a2, b) => a2 + b, 0) - after.reduce((a2, b) => a2 + b, 0);
        const rolls = [...(game.rolls[me] || []), k],
          pos = bowlPos(rolls, game.n),
          prev = bowlPos(game.rolls[me] || [], game.n);
        const fm = bowlScore(rolls, game.n).mk[prev.f] || [],
          fresh = before.every(v => v),
          strike = k === 10 && fresh && fm[fm.length - 1] === 'X',
          clear = after.every(v => !v);
        state.pop = this.popFor(k, strike, clear, run.gutter, strike ? bowlingRunFrame(rolls, game.n) : 0);
        const msg = strike
          ? 'Strike!'
          : clear
            ? 'Spare!'
            : k === 0
              ? run.gutter
                ? 'Gutter ball'
                : 'Miss'
              : `${k} pin${k === 1 ? '' : 's'}`;
        if (strike) {
          navigator.vibrate([20, 40, 20]);
        }
        const ls0 = game.lastShot,
          prevShot =
            prev.ball > 1 && ls0 && ls0.by === me
              ? { id: ls0.id, x: ls0.x, vx: ls0.vx, vy: ls0.vy, spin: ls0.spin, pins: ls0.pins }
              : null;
        const patch = {
          rolls: { [me]: rolls },
          lastShot: {
            id,
            by: me,
            x: +x.toFixed(2),
            vx: +vx.toFixed(3),
            vy: +vy.toFixed(3),
            spin: +spin.toFixed(3),
            pins: before,
            ...(prevShot ? { prev: prevShot } : {}),
          },
          msg: `${nameOf(me)}: ${msg}`,
        };
        let handoff = false;
        if (pos.done || pos.ball === 1) {
          patch.pins = Array(10).fill(1);
          const oDone = bowlPos(game.rolls[other(me)] || [], game.n).done;
          if (pos.done && oDone) {
            const a2 = bowlScore(rolls, game.n).tot,
              b2 = bowlScore(game.rolls[other(me)] || [], game.n).tot;
            patch.status = 'done';
            patch.winner = a2 === b2 ? 'tie' : a2 > b2 ? me : other(me);
          } else {
            patch.turn = oDone ? me : other(me);
            handoff = patch.turn !== me;
          }
        } else patch.pins = pos.fresh ? Array(10).fill(1) : after;
        state.rest = 1;
        state.pins = run.pins.map(pin => (pin.up && !pin.moved ? 1 : 0));
        const np = patch.pins.slice();
        state.restDone = () => {
          state.pins = np;
          if (handoff) state.sent = 0;
        };
        upd(game, patch);
      };
    },
    /* score strip, cached by content */
    strip(view, game, state) {
      const frames = game.n,
        key = [
          frames,
          game.turn,
          game.status,
          JSON.stringify(game.rolls),
          me,
          Math.round(100 * view.s * view.dpr),
        ].join('|');
      if (state.stripKey === key) return false;
      state.stripKey = key;
      const rowHeight = 5.8,
        wp = Math.round(100 * view.s * view.dpr),
        [canvasScore, ctx] = makeLayer(wp, Math.round(12.4 * view.s * view.dpr), 100);
      state.strip = canvasScore;
      if (!ctx) return true;
      const currentPlayer = game.turn,
        pos = bowlPos(game.rolls[currentPlayer] || [], frames),
        y0 = 0.3,
        nameWidth = 11,
        totalWidth = 8,
        cellWidth = (100 - nameWidth - totalWidth - 1) / frames;
      ctx.fillStyle = '#0D0B12';
      ctx.fillRect(0, 0, 100, rowHeight * 2 + 0.9);
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.fillRect(0, rowHeight * 2 + 0.6, 100, 0.3);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      P.forEach((seat, ri) => {
        const y = y0 + ri * rowHeight,
          s = bowlScore(game.rolls[seat] || [], frames),
          on = game.status === 'active' && game.turn === seat;
        circ(ctx, 5.5, y + rowHeight / 2, 2.4, PLAYER_COLORS[seat]);
        if (on) {
          ctx.strokeStyle = '#FFD60A';
          ctx.lineWidth = 0.45;
          ctx.beginPath();
          ctx.arc(5.5, y + rowHeight / 2, 2.85, 0, 7);
          ctx.stroke();
        }
        if (!CH.drawHead(ctx, seat, 5.5, y + rowHeight / 2, 2.25)) {
          ctx.fillStyle = '#fff';
          ctx.font = `900 ${seat === me ? 1.7 : 2.6}px Nunito,"Arial Black",sans-serif`;
          ctx.fillText(seat === me ? 'YOU' : nameOf(seat).charAt(0).toUpperCase(), 5.5, y + rowHeight / 2 + 0.1);
        }
        for (let f = 0; f < frames; f++) {
          const x = nameWidth + f * cellWidth,
            act = on && !pos.done && pos.f === f;
          ctx.fillStyle = act ? '#3A3216' : '#1C1924';
          ctx.fillRect(x + 0.2, y + 0.25, cellWidth - 0.4, rowHeight - 0.5);
          if (act) {
            ctx.strokeStyle = '#FFD60A';
            ctx.lineWidth = 0.3;
            ctx.strokeRect(x + 0.35, y + 0.4, cellWidth - 0.7, rowHeight - 0.8);
          }
          const mk = s.mk[f] || [],
            bw2 = Math.min(2.6, (cellWidth - 0.6) / 3);
          ctx.font = `900 ${frames > 5 ? 2.1 : 2.4}px Nunito,"Arial Black",sans-serif`;
          mk.forEach((m, j) => {
            const mx = x + cellWidth - 0.4 - (mk.length - j) * bw2 + bw2 / 2;
            ctx.fillStyle = m === 'X' ? '#FF4D5E' : m === '/' ? '#4CD964' : '#fff';
            ctx.fillText(m, mx, y + 1.7);
          });
          if (ri === 0) {
            ctx.fillStyle = 'rgba(255,255,255,.35)';
            ctx.font = '800 1.5px Nunito,sans-serif';
            ctx.fillText(String(f + 1), x + 1.1, y + 1.2);
          }
          if (s.fr[f] != null) {
            ctx.fillStyle = '#fff';
            ctx.font = `900 ${frames > 5 ? 2.3 : 2.6}px Nunito,"Arial Black",sans-serif`;
            ctx.fillText(String(s.fr[f]), x + cellWidth / 2, y + 4.1);
          }
        }
        const tx = 100 - totalWidth - 0.5;
        ctx.fillStyle = '#2A2340';
        ctx.fillRect(tx, y + 0.25, totalWidth, rowHeight - 0.5);
        ctx.fillStyle = on ? '#FFD60A' : '#fff';
        ctx.font = '900 2.7px Nunito,"Arial Black",sans-serif';
        ctx.fillText(String(s.tot), tx + totalWidth / 2, y + rowHeight / 2 + 0.15);
      });
      return true;
    },
    /*
     * the pins as drawn this frame: standing, tumbling (one 0.4s ease-in tilt plus a short slide),
     * lying, or gone into the pit
     */
    pinList(state) {
      const list = [],
        run = state.play;
      if (run) {
        for (const pin of run.run.pins) {
          if (!pin.up) continue;
          const fall = run.falls[pin.i];
          if (!fall) {
            let wb = 0,
              mvw = false;
            for (const j in run.falls) {
              const fall = run.falls[j],
                T2 = run.t - fall.t0 - 0.05,
                distance = Math.hypot(PINS[pin.i][0] - PINS[j][0], PINS[pin.i][1] - PINS[j][1]);
              if (distance < 11 && T2 > 0 && T2 < 1) {
                wb +=
                  0.13 *
                  (1 - distance / 11) *
                  Math.sin(T2 * 19) *
                  Math.exp(-T2 * 4.5) *
                  (Math.sign(PINS[pin.i][0] - PINS[j][0]) || 1);
                mvw = true;
              }
            }
            list.push({ x: PINS[pin.i][0], y: PINS[pin.i][1], tilt: wb, a: 1, k: 0, moving: mvw });
            continue;
          }
          const T = run.t - fall.t0,
            sp = fall.sp || 100,
            fly = sp > 170,
            soft = sp <= 60,
            LY = 1.42;
          if (T < 0) {
            list.push({ x: PINS[pin.i][0], y: PINS[pin.i][1], tilt: 0, a: 1, k: 0, moving: true });
            continue;
          }
          const dur = fly ? 0.75 : soft ? 0.62 : 0.42,
            us = Math.max(0, Math.min(1, T / (fly ? 0.75 : 0.6))),
            e = fly ? us : laneEase(us),
            x = PINS[pin.i][0] + (fall.ex - PINS[pin.i][0]) * e,
            y = PINS[pin.i][1] + (fall.ey - PINS[pin.i][1]) * e;
          let tilt,
            h = 0,
            k;
          const sinceImpact = T - dur,
            bounce =
              sinceImpact > 0 && sinceImpact < 0.32
                ? Math.sin((sinceImpact / 0.32) * Math.PI) * (1 - sinceImpact / 0.32)
                : 0;
          if (fly) {
            const u = Math.min(1, T / dur),
              turns = (sp > 235 ? 2 : 1) * Math.PI * 2;
            tilt = fall.dir * (LY + turns) * laneEase(u) + fall.dir * 0.18 * bounce;
            h = Math.sin(Math.PI * u) * (7 + Math.min(10, (sp - 170) * 0.1)) + Math.abs(bounce) * 2.4;
            k = u < 1 ? 0.3 + 0.7 * u * u : 1;
          } else if (soft) {
            const tw = 0.2,
              progress = Math.max(0, Math.min(1, (T - tw) / (dur - tw)));
            tilt = T < tw ? fall.dir * 0.13 * Math.sin((T / tw) * Math.PI * 1.5) : fall.dir * LY * progress * progress;
            tilt -= fall.dir * 0.16 * bounce;
            h = Math.abs(bounce) * 0.8;
            k = progress;
          } else {
            const u = Math.min(1, T / dur);
            tilt =
              fall.dir * LY * u * u -
              fall.dir * 0.2 * bounce +
              fall.dir * 0.55 * laneEase(Math.max(0, Math.min(1, sinceImpact / 0.5)));
            h = Math.abs(bounce) * 1.6;
            k = u;
          }
          const a = fall.out ? Math.max(0, 1 - Math.max(0, us - 0.5) * 2) : 1;
          if (a <= 0) continue;
          list.push({ x, y: Math.max(-7, y), tilt, h, a, k, moving: T < dur + 0.55 || us < 1 });
        }
      } else {
        PINS.forEach((p, i) => {
          if (state.pins[i]) list.push({ x: p[0], y: p[1], tilt: 0, a: 1, k: 0, moving: false });
        });
        if (state.lying) for (const q of state.lying) list.push(q);
      }
      return list;
    },
    pinRect(q) {
      const p = lanePoint(q.x, q.y),
        sc = bowlingLane.A * p[2],
        w = (q.tilt ? 17 : 4) * sc,
        up = (20 + (q.h || 0)) * sc;
      return [p[0] - w, p[1] - up, 2 * w, up + 12 * sc];
    },
    draw(view, ctx) {
      const state = view.st,
        game = cur(),
        height = this.H;
      if (!game || game.type !== 'bowl') return;
      bowlingLane.H = height;
      const wp = Math.round(100 * view.s * view.dpr),
        aspect = bowlingLane.A,
        k = wp / 100;
      let full = false;
      if (!state.bg || state.bgW !== wp || state.bgH !== height) {
        state.bg = bowlScene(wp, Math.round(height * view.s * view.dpr));
        state.bgW = wp;
        state.bgH = height;
        full = true;
      }
      if (state.cw !== view.canvas.width || state.ch !== view.canvas.height) {
        state.cw = view.canvas.width;
        state.ch = view.canvas.height;
        full = true;
      }
      const live = this.live(view, game),
        run = state.play,
        list = this.pinList(state);
      const bx = run ? run.bx : state.ballX,
        by = run ? run.by : bowlingLane.BY,
        showBall = (run && !run.gone && by > -8) || live,
        gut = run && run.run.gutter && by < 170;
      const ballOwner = run ? run.byP : me,
        ballGlove = window.wornGlove3d && wornGlove3d(ballOwner, 'bowl');
      const ballCol =
        ballGlove && playerItemPicture(ballOwner, 'bowl', itemSpin.bowl)
          ? ['3d', ballGlove.id, ballGlove.c, ballGlove.f].join('|')
          : (PLAYER_COLORS[ballOwner] || '#333') + (window.wornGlove ? wornGlove(ballOwner, 'bowl') : '');
      const ballPoint = lanePoint(bx, by, 0),
        ballRadius = 4.2 * aspect * ballPoint[2],
        ballCenterY = ballPoint[1] - ballRadius * (gut ? 0.55 : 1);
      /* 1. dirty boxes */
      const RS = [],
        add = (x, y, w, h) => {
          RS.push([x, y, x + w, y + h]);
        };
      const ballBox = [
        ballPoint[0] - ballRadius * 1.3,
        ballCenterY - ballRadius * 1.1,
        ballRadius * 2.6,
        ballRadius * 2.1 + (ballPoint[1] - ballCenterY) + ballRadius * 1.6,
      ];
      const bkey = showBall ? [bx.toFixed(2), by.toFixed(1), state.rot.toFixed(2)].join() : 'off';
      if (bkey !== state.bkey) {
        state.bkey = bkey;
        add(...ballBox);
      }
      const pinsKey = run ? 'play' : state.pins.join('') + (state.lying ? 'L' + state.lying.length : '');
      if (pinsKey !== 'play' && pinsKey !== state.pinsKey) {
        const a = lanePoint(2, 52),
          b = lanePoint(58, -8, 17);
        add(a[0], b[1], b[0] - a[0], a[1] - b[1] + 2);
      }
      state.pinsKey = pinsKey;
      for (const q of list) if (q.moving) add(...this.pinRect(q));
      let arrowR = null;
      if (live) {
        const ang = state.aim || 0,
          pts = [
            [0, -1.1],
            [46, -1.1],
            [46, -3.2],
            [56, 0],
            [46, 3.2],
            [46, 1.1],
            [0, 1.1],
          ].map(([u, w]) =>
            lanePoint(
              bx + Math.sin(ang) * (u + 8) + Math.cos(ang) * w,
              bowlingLane.BY - Math.cos(ang) * (u + 8) + Math.sin(ang) * w,
            ),
          );
        let x0 = 1e9,
          y0 = 1e9,
          x1 = -1e9,
          y1 = -1e9;
        for (const p of pts) {
          x0 = Math.min(x0, p[0]);
          y0 = Math.min(y0, p[1]);
          x1 = Math.max(x1, p[0]);
          y1 = Math.max(y1, p[1]);
        }
        arrowR = [x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2];
        state.arrowPts = pts;
        const akey = [bx.toFixed(2), ang.toFixed(3)].join();
        if (akey !== state.akey) {
          state.akey = akey;
          if (state.arrowR) add(...state.arrowR);
          add(...arrowR);
        }
      } else if (state.arrowR) {
        add(...state.arrowR);
        state.akey = '';
      }
      state.arrowR = arrowR;
      if (state.pop || state.hadPop) {
        state.hadPop = !!state.pop;
        add(8, 0.3 * height, 84, 0.3 * height);
      }
      if (this.strip(view, game, state)) add(0, 0, 100, 12.6);
      const caps = [];
      let overlay = null;
      if (game.status === 'done' && !run && !state.pop && !(state.rest > 0) && !state.queue.length) {
        if (state.resT == null) state.resT = state.clock;
        overlay = {
          k: 'res',
          t: state.clock - state.resT,
          w: game.winner === me ? 'win' : game.winner === 'tie' ? 'tie' : 'lose',
        };
      } else if (state.sent != null && !game.bot) overlay = { k: 'sent', t: state.sent };
      else if (game.status === 'active' && game.turn !== me && !run && !state.queue.length && !(state.rest > 0))
        overlay = { k: 'wait' };
      const anim = overlay && (overlay.k === 'sent' || (overlay.k === 'res' && overlay.t < 0.7));
      const ovKey = overlay ? overlay.k : '';
      if (anim || ovKey !== state.ovKey) {
        state.ovKey = ovKey;
        full = true;
      }
      if (state.ovKey && RS.length) full = true;
      if ((state.pop && state.pop.kind) || state.hadKind) {
        full = true;
        state.hadKind = !!(state.pop && state.pop.kind);
      }
      const prev = state.prevR || [];
      state.prevR = RS.map(r => r.slice());
      let boxes = full
        ? [[0, 0, 100, height]]
        : RS.concat(prev)
            .map(r => [
              Math.max(0, r[0] - 0.6),
              Math.max(0, r[1] - 0.6),
              Math.min(100, r[2] + 0.6),
              Math.min(height, r[3] + 0.6),
            ])
            .filter(r => r[2] > r[0] && r[3] > r[1]);
      for (let merged = true; merged && boxes.length > 1;) {
        merged = false;
        outer: for (let i = 0; i < boxes.length; i++)
          for (let j = i + 1; j < boxes.length; j++) {
            const box = boxes[i],
              b = boxes[j];
            if (box[0] < b[2] + 1 && b[0] < box[2] + 1 && box[1] < b[3] + 1 && b[1] < box[3] + 1) {
              boxes[i] = [
                Math.min(box[0], b[0]),
                Math.min(box[1], b[1]),
                Math.max(box[2], b[2]),
                Math.max(box[3], b[3]),
              ];
              boxes.splice(j, 1);
              merged = true;
              break outer;
            }
          }
      }
      if (!boxes.length) return;
      /* 2. redraw inside each box */
      const L0 = lanePoint(10, -2),
        L1 = lanePoint(50, -2),
        R0 = lanePoint(10, 200),
        R1 = lanePoint(50, 200);
      for (const box of boxes) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
        ctx.clip();
        ctx.drawImage(
          state.bg,
          box[0] * k,
          box[1] * k,
          (box[2] - box[0]) * k,
          (box[3] - box[1]) * k,
          box[0],
          box[1],
          box[2] - box[0],
          box[3] - box[1],
        );
        /* reflections on the lane */
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(L0[0], L0[1]);
        ctx.lineTo(L1[0], L1[1]);
        ctx.lineTo(R1[0], R1[1]);
        ctx.lineTo(R0[0], R0[1]);
        ctx.closePath();
        ctx.clip();
        for (const q of list) {
          const p = lanePoint(q.x, q.y);
          if (p[1] + 14 * aspect * p[2] < box[1] || p[1] > box[3]) continue;
          bowlPinReflection(ctx, p[0], p[1], aspect * p[2], q.tilt, q.a, q.k);
        }
        if (showBall && !gut && ballPoint[1] < box[3]) {
          ctx.save();
          ctx.translate(ballPoint[0], 2 * ballPoint[1] - ballCenterY);
          ctx.rotate(-state.rot);
          ctx.drawImage(bowlBallSprite(ballCol, true), -ballRadius, -ballRadius, 2 * ballRadius, 2 * ballRadius);
          ctx.restore();
        }
        /* aim arrow */
        if (live && state.arrowPts && arrowR && arrowR[1] < box[3] && arrowR[1] + arrowR[3] > box[1]) {
          const pts = state.arrowPts;
          ctx.beginPath();
          pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
          ctx.closePath();
          ctx.fillStyle = 'rgba(235,30,40,.72)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.8)';
          ctx.lineWidth = 0.4;
          ctx.stroke();
        }
        ctx.restore();
        if (showBall) {
          ctx.fillStyle = 'rgba(0,0,0,.35)';
          ctx.beginPath();
          ctx.ellipse(ballPoint[0], ballPoint[1], ballRadius * 0.95, ballRadius * 0.28, 0, 0, 7);
          ctx.fill();
        }
        list.sort((a, b) => a.y - b.y);
        let drawn = !showBall;
        for (const q of list) {
          if (!drawn && q.y > by) {
            drawBowlBall(ctx, ballPoint[0], ballCenterY, ballRadius, ballCol, state.rot);
            drawn = true;
          }
          const p = lanePoint(q.x, q.y);
          if (p[1] + 2 < box[1] || p[1] - 18 * aspect * p[2] > box[3]) continue;
          ctx.fillStyle = `rgba(0,0,0,${0.3 * q.a})`;
          ctx.beginPath();
          ctx.ellipse(p[0] + 0.2, p[1], 2.2 * aspect * p[2], 0.6 * aspect * p[2], 0, 0, 7);
          ctx.fill();
          drawBowlPin(ctx, p[0], p[1] - (q.h || 0) * aspect * p[2], aspect * p[2], q.tilt, q.a, q.k);
        }
        if (!drawn) drawBowlBall(ctx, ballPoint[0], ballCenterY, ballRadius, ballCol, state.rot);
        if (box[1] < 12.6 && state.strip) ctx.drawImage(state.strip, 0, 0, 100, 12.4);
        /* capsules */
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const cap = (txt, y, bg, fg, big) => {
          ctx.font = `900 ${big ? 5.4 : 3.2}px Nunito,"Arial Black",sans-serif`;
          const textWidth = ctx.measureText(txt).width + (big ? 10 : 7),
            hh = big ? 9.5 : 6;
          ctx.fillStyle = 'rgba(0,0,0,.25)';
          roundedRect(ctx, 50 - textWidth / 2, y - hh / 2 + 0.7, textWidth, hh, hh / 2);
          ctx.fill();
          roundedRect(ctx, 50 - textWidth / 2, y - hh / 2, textWidth, hh, hh / 2);
          ctx.fillStyle = bg;
          ctx.fill();
          ctx.fillStyle = fg;
          ctx.fillText(txt, 50, y + 0.3);
        };
        for (const x of caps) cap(...x);
        /* comic popup: scales in 0.25s, holds, fades */
        if (state.pop && state.pop.kind) bowlCelebrate(ctx, height, state.pop);
        else if (state.pop) {
          const t = state.pop.t,
            ein = Math.min(1, t / 0.25),
            sc = 0.5 + 0.5 * laneEase(ein),
            a = Math.min(1, (1.15 - t) / 0.3);
          ctx.save();
          ctx.globalAlpha = Math.max(0, a);
          ctx.translate(50, 0.45 * height);
          ctx.rotate(-0.08);
          ctx.scale(sc, sc);
          const big = state.pop.big || /GUTTER/.test(state.pop.txt);
          let fs = big ? 11 : 8;
          ctx.font = `900 ${fs}px Nunito,"Arial Black",sans-serif`;
          let textWidth = ctx.measureText(state.pop.txt).width;
          if (textWidth > 62) {
            fs *= 62 / textWidth;
            ctx.font = `900 ${fs}px Nunito,"Arial Black",sans-serif`;
            textWidth = 62;
          }
          if (big) {
            ctx.beginPath();
            const R = textWidth * 0.6 + 5,
              n = 18;
            for (let i = 0; i < n * 2; i++) {
              const r = i % 2 ? R * 0.78 : R,
                an = (i * Math.PI) / n;
              ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r * 0.48);
            }
            ctx.closePath();
            ctx.fillStyle = 'rgba(255,255,255,.92)';
            ctx.fill();
            ctx.lineWidth = 0.6;
            ctx.strokeStyle = '#111';
            ctx.stroke();
          }
          ctx.lineJoin = 'round';
          ctx.lineWidth = big ? 2.6 : 2;
          ctx.strokeStyle = '#14081E';
          ctx.strokeText(state.pop.txt, 0, 0.6);
          ctx.fillStyle = state.pop.col;
          ctx.fillText(state.pop.txt, 0, 0);
          ctx.restore();
        }
        bowlingOverlay(ctx, height, overlay);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.restore();
      }
    },
  },
  _fn: { bowlRun, bowlSwipeOf },
  async act(a, t, game) {
    if (a === 'bowl-start') return this.start();
    if (a === 'bowl-again' && game) return this.start(game.n);
    if (a === 'bowl-menux') {
      document.querySelectorAll('.cpdim,.bwsheet').forEach(element => element.remove());
      return;
    }
    if (a === 'bowl-menu') {
      const element = $('#view');
      if (!element || element.querySelector('.bwsheet')) return;
      const opponent = other(me);
      element.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="bowl-menux"></div><div class="gp-sheet bwsheet"><h3>Bowling</h3><p class="sub">Drag the ball sideways to line it up, then swipe up to bowl. Curve your swipe for spin. You bowl a whole frame, then it is ${esc(nameOf(opponent))}’s turn.</p>
        ${G.bowl._sheet || ''}<button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(opponent))}</button>` : ''}<button class="btn ghost" data-act="bowl-menux">Close</button></div>`,
      );
      return;
    }
  },
};
