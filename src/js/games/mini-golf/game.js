/* Mini Golf: the game */
/* camera: s = screen units per tile; (cx,cy) = world point drawn at (50, yc) */
function golfOver(grid, height) {
  return Math.min(GOLF_PHYSICS.SMAXO, 93 / (grid.cols + 0.2), (0.6 * height) / (grid.rows + 0.2));
}
function golfCameraTarget(state, grid, height) {
  const mode = state.cam.mode;
  if (mode === 'over') return { s: golfOver(grid, height), cx: grid.cols / 2, cy: grid.rows / 2, yc: 0.47 * height };
  const camBall = state.camBall || state.pos || [grid.cols / 2, grid.rows / 2];
  if (mode === 'start') return { s: GOLF_PHYSICS.SSTART, cx: camBall[0], cy: camBall[1], yc: 0.65 * height };
  /* rolling: x on the ball; y halfway between the ball and the middle of the course, at half height */
  return { s: GOLF_PHYSICS.SCLOSE, cx: camBall[0], cy: (camBall[1] + grid.rows / 2) / 2, yc: 0.5 * height };
}
/* the canvas spec */
const golfCanvas = {
  W: 100,
  H: 186,
  init(view, game) {
    view.stMe = me;
    view.st = {
      cam: { mode: 'over', s: 12, cx: 0, cy: 0, yc: 90, snap: true },
      queue: [],
      hole: game.hole || 0,
      pos: null,
      camBall: null,
      sim: null,
      simBy: null,
      aim: null,
      ptr: null,
      intro: null,
      ring: false,
      sink: null,
      sent: null,
      wait: false,
      dim: 0,
      dimTo: 0,
      dispTot: null,
      flag: 1,
      res: null,
      busy: false,
      mills: null,
      keep: null,
      t: 0,
      expand: false,
      jr: null,
      jrLast: null,
      planO: 0,
    };
    this.plan(view, game, true);
    if (!view.mgPtr) {
      view.mgPtr = true;
      this.bind(view);
    }
  },
  /*
   * decide what this phone shows: a finished hole you have not watched (card + both balls), then your
   * next hole, else waiting / the result
   */
  plan(view, game, first) {
    const state = view.st;
    state.queue = [];
    const opponent = other(me),
      holeCount = golfHolesIn(game),
      doneNow = golfHolesDone(game, me),
      O = golfHolesDone(game, opponent),
      J = Math.min(doneNow, O),
      sj = golfSeenHole(game);
    state.planO = O;
    if (game.status === 'active' && doneNow >= holeCount && O >= holeCount) {
      const a = golfTotal(game, 'p1'),
        b = golfTotal(game, 'p2');
      upd(game, { status: 'done', winner: a === b ? 'tie' : a < b ? 'p1' : 'p2' });
    }
    const done = game.status === 'done' || (doneNow >= holeCount && O >= holeCount);
    state.dispTot = golfShown(game);
    for (let j = sj + 1; j < J; j++) state.queue.push({ k: 'intro', hole: j }, { k: 'jrep', hole: j });
    const unseen = state.queue.length > 0;
    if (done) state.queue.push({ k: 'result' });
    else if (canPutt(game, me)) state.queue.push({ k: 'intro', hole: doneNow, play: true }, { k: 'play' });
    else state.queue.push({ k: 'wait' });
    if (first && !unseen && doneNow > 0 && !(canPutt(game, me) && !done)) {
      // waiting or finished: the hole you just played, ball in the cup
      const h = Math.min(doneNow, holeCount) - 1;
      state.hole = h;
      state.pos = golfHole(game.holes[h]).cup.slice();
      state.sunkMe = true;
      state.flag = 0;
      state.cam.mode = 'over';
    }
    state.ph = null;
    this.next(view, game);
  },
  next(view, game) {
    const state = view.st,
      job = state.queue.shift();
    state.ph = job || null;
    if (!job) return;
    const now = performance.now();
    if (job.k === 'intro') {
      state.prebuild = job.hole;
      state.hole = job.hole;
      state.intro = { t0: now, play: !!job.play };
      state.pos = null;
      state.sunkMe = false;
      state.flag = 1;
      state.dim = 0;
      state.dimTo = 0;
      state.mills = golfWindmills(game, job.hole);
      state.res = null;
      state.jrLast = null;
    } else if (job.k === 'jrep') {
      const hole = job.hole,
        hid = game.holes[hole],
        tee = golfHole(hid).tee;
      state.hole = hole;
      state.pos = null;
      state.sim = null;
      state.sunkMe = false;
      state.flag = 1;
      state.mills = null;
      state.dimTo = 0;
      state.dispTot = { [me]: golfSum(game, me, hole), [other(me)]: golfSum(game, other(me), hole) };
      state.jr = {
        hole: hole,
        hid,
        t0: now,
        L: [me, other(me)].map(p => {
          const pl = golfLog(game, p, hole);
          return { p, pl, i: 0, tn: now, pos: tee.slice(), sim: null, done: !pl, gone: !pl, cup: false };
        }),
      };
      state.camBall = tee.slice();
      state.cam.mode = 'start';
    } else if (job.k === 'play') {
      state.jr = null;
      state.jrLast = null;
      state.dimTo = 0;
      const done = golfHolesDone(game, me),
        run = currentGolfRun(game, me);
      state.hole = done;
      state.pos = run ? run.pos.slice() : golfHole(game.holes[done]).tee.slice();
      state.camBall = state.pos;
      state.mills = golfWindmills(game, done);
      state.ring = !run || !run.n;
      state.ring0 = now;
      state.cam.mode = state.ring ? 'start' : 'over';
      state.flag = 1;
      state.sunkMe = false;
    } else if (job.k === 'wait') {
      state.wait = true;
      state.dimTo = 0;
    } else if (job.k === 'result') {
      state.res = { t0: now };
    }
  },
  /* end the joint replay (skip button or both balls finished) */
  jrEnd(view, game) {
    const state = view.st,
      jury = state.jr;
    if (!jury) return;
    setGolfSeenHole(game, jury.hole);
    jury.L.forEach(L => {
      if (L.sim) {
        L.sim = null;
      }
      const shots = (L.pl && L.pl.shots) || [];
      if ((L.pl && L.i < shots.length) || !L.done) {
        L.cup = !!(L.pl && !L.pl.pick);
        L.gone = !!(L.pl && L.pl.pick) || !L.pl;
        L.done = true;
      }
    });
    state.flag = jury.L.some(L => L.cup) ? 0 : state.flag;
    state.jrLast = jury;
    state.jr = null;
    state.dispTot = golfShown(game);
    this.next(view, game);
  },
  bind(view) {
    const canvas = view.canvas;
    canvas.style.touchAction = 'none';
    const toU = event => {
      const rect = view.st.rect;
      return { x: (event.clientX - rect.l) / rect.s, y: (event.clientY - rect.t) / rect.s };
    };
    canvas.addEventListener(
      'pointerdown',
      event => {
        const state = view.st,
          game = cur();
        if (!state || state.ptr != null || !game) return;
        event.preventDefault();
        const rect = canvas.getBoundingClientRect();
        state.rect = { l: rect.left, t: rect.top, s: view.s };
        const point = toU(event),
          height = golfCanvas.H;
        if (Math.hypot(point.x - 92.9, point.y - (height - 9.3)) < 7) {
          state.expand = !state.expand;
          return;
        }
        if (Math.hypot(point.x - 7.1, point.y - (height - 9.3)) < 7) {
          G.golf.act('golf-menu', null, game);
          return;
        }
        if (
          state.jr &&
          !state.intro &&
          performance.now() - state.jr.t0 > 900 &&
          Math.hypot(point.x - 50, point.y - (height - 36.9)) < 8
        ) {
          golfCanvas.jrEnd(view, game);
          return;
        }
        if (
          !state.ph ||
          state.ph.k !== 'play' ||
          state.sim ||
          state.sink ||
          state.sent != null ||
          !canPutt(game, me) ||
          state.hole !== golfHolesDone(game, me)
        )
          return;
        state.ptr = event.pointerId;
        state.gest = true;
        attempt(() => canvas.setPointerCapture(event.pointerId));
        state.aim = { x0: point.x, y0: point.y, x: point.x, y: point.y };
        state.ring = false;
        state.expand = false;
        state.cam.mode = 'over';
      },
      { passive: false },
    );
    canvas.addEventListener(
      'pointermove',
      event => {
        const state = view.st;
        if (!state || state.ptr !== event.pointerId || !state.aim) return;
        event.preventDefault();
        const point = toU(event);
        state.aim.x = point.x;
        state.aim.y = point.y;
      },
      { passive: false },
    );
    const end = event => {
      const state = view.st;
      if (!state || state.ptr !== event.pointerId) return;
      state.ptr = null;
      const aim = state.aim;
      state.aim = null;
      if (aim) {
        if (event.type === 'pointerup') {
          const point = toU(event);
          aim.x = point.x;
          aim.y = point.y;
        }
        golfCanvas.shoot(view, aim, cur());
      }
      state.gest = false;
      if (ui.needRender) {
        ui.needRender = false;
        render();
      }
      if (state.refit) {
        state.refit = false;
        const game = cur();
        if (game && game.type === 'golf' && game.gv) golfFit(game);
      }
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('lostpointercapture', end);
  },
  aimVec(view, aim) {
    const state = view.st,
      grid = golfHoleGeometry(golfHole(cur().holes[state.hole]));
    let dx = aim.x0 - aim.x,
      dy = aim.y0 - aim.y,
      distance = Math.hypot(dx, dy);
    if (distance > GOLF_PHYSICS.DRAGMAX) {
      dx *= GOLF_PHYSICS.DRAGMAX / distance;
      dy *= GOLF_PHYSICS.DRAGMAX / distance;
      distance = GOLF_PHYSICS.DRAGMAX;
    }
    const so = golfOver(grid, golfCanvas.H);
    return { dx: dx / so, dy: dy / so, L: distance / so, Ls: distance };
  },
  shoot(view, a, game) {
    const state = view.st;
    if (
      !game ||
      !canPutt(game, me) ||
      state.hole !== golfHolesDone(game, me) ||
      !state.ph ||
      state.ph.k !== 'play' ||
      state.sim
    )
      return;
    const aimed = this.aimVec(view, a);
    if (aimed.Ls < 2.2) return;
    const sp = Math.min(GOLF_PHYSICS.MAXV, GOLF_PHYSICS.VK * aimed.L),
      ux = aimed.dx / aimed.L,
      uy = aimed.dy / aimed.L,
      vx = +(ux * sp).toFixed(4),
      vy = +(uy * sp).toFixed(4),
      from = [+state.pos[0].toFixed(4), +state.pos[1].toFixed(4)],
      ma = (state.mills || []).map(mill => +(+mill).toFixed(4));
    const id = shotId(),
      hole = state.hole,
      run = currentGolfRun(game, me) || { n: 0, shots: [] },
      n = (run.n || 0) + 1,
      rk = 'r_' + me;
    const ph = +((state.wc || 0) % 1000).toFixed(3);
    state.sim = stepGolfBall(game.holes[hole], from, vx, vy, ma, ph);
    state.simBy = me;
    state.cam.mode = 'follow';
    state.dispTot[me] += 1;
    state.busy = true;
    state.onDone = async rolled => {
      const pos = [+rolled.b.x.toFixed(4), +rolled.b.y.toFixed(4)],
        mills = rolled.mills.map(mill => +(((mill.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).toFixed(4)),
        shot = { id, from, vx, vy, ma, ph, v: 2 };
      const shots = [...(run.shots || []), shot],
        round = cur() || game,
        opponent = other(me),
        N = golfHolesIn(round);
      if (rolled.inCup || n >= GOLF_PHYSICS.MAXN) {
        const mine = [...((round.card || {})[me] || []), n],
          pl = { n, shots, pick: rolled.inCup ? 0 : 1 },
          D2 = hole + 1,
          O = golfHolesDone(round, opponent);
        const patch = {
          card: { [me]: mine },
          log: { [me]: { [hole]: pl } },
          [rk]: null,
          hole: Math.min(D2, O),
          turn: D2 <= O ? me : opponent,
        };
        if (round.run && round.run.by === me) patch.run = null;
        if (D2 >= N && O >= N) {
          const t = { card: { ...round.card, [me]: mine } },
            x = golfTotal(t, 'p1'),
            y = golfTotal(t, 'p2');
          patch.status = 'done';
          patch.winner = x === y ? 'tie' : x < y ? 'p1' : 'p2';
        }
        state.endT = performance.now();
        if (rolled.inCup) state.sentPending = true;
        else {
          state.busy = false;
          state.sent = 0;
        }
        await upd(round, replaceFields(round, patch, [rk, 'run']));
      } else {
        await upd(round, replaceFields(round, { [rk]: { hole, n, pos, ma: mills, shots } }, [rk]));
        state.busy = false;
      }
    };
  },
  /* test hook: aim with a world vector (tiles) */
  fire(dx, dy) {
    const current = canvasGame.cur,
      game = cur();
    if (!current || !game) return false;
    const state = current.st,
      grid = golfHoleGeometry(golfHole(game.holes[state.hole])),
      so = golfOver(grid, golfCanvas.H);
    if (!state.ph || state.ph.k !== 'play' || state.sim || state.sink || state.sent != null || state.intro)
      return false;
    state.ring = false;
    this.shoot(current, { x0: 0, y0: 0, x: -dx * so, y: -dy * so }, game);
    return true;
  },
  dbg() {
    const current = canvasGame.cur;
    if (!current) return null;
    const state = current.st,
      game = cur();
    return {
      hid: game && game.holes && game.holes[state.hole],
      mills: state.mills,
      busy: G.golf.busy(),
      ph: state.ph && state.ph.k,
      pos: state.pos,
      hole: state.hole,
      sim: !!state.sim,
      sink: !!state.sink,
      sent: state.sent,
      intro: !!state.intro,
      rp: !!state.rp,
      jr: !!state.jr,
      res: !!state.res,
      queue: (state.queue || []).map(q => q.k),
      wait: state.wait,
      disp: state.dispTot,
      ball: state.sim ? state.sim.pos() : state.pos,
      cam: state.cam,
      dim: state.dim,
      H: golfCanvas.H,
      s: current.s,
    };
  },
  apply(cv, game) {
    /* a store update while nothing is animating: keep in step */
  },
  sync(view, game) {
    const state = view.st;
    if (view.stMe !== me && !state.sim && !state.sink && state.ptr == null) {
      this.init(view, game);
      return;
    }
    if (
      state.sim ||
      state.sink ||
      state.intro ||
      state.sent != null ||
      state.jr ||
      state.sentPending ||
      state.queue.length
    )
      return;
    /* the other phone finished a hole (or the game) while you wait: replan */
    if (state.ph && (state.ph.k === 'wait' || state.ph.k === 'result')) {
      const O = golfHolesDone(game, other(me));
      if (O !== state.planO || (state.ph.k === 'wait' && (canPutt(game, me) || game.status === 'done'))) {
        state.wait = false;
        this.plan(view, game, false);
      }
    }
  },
  step(view, dt) {
    const state = view.st,
      game = cur();
    if (!game || game.type !== 'golf' || !game.gv) return;
    const now = performance.now(),
      grid = golfHoleGeometry(golfHole(game.holes[state.hole]));
    state.t += dt;
    {
      const Ls = state.jr && state.jr.L.find(L => L.sim);
      if (state.sim) state.wc = state.sim.t0 + state.sim.t;
      else if (Ls) state.wc = Ls.sim.t0 + Ls.sim.t;
      else state.wc = (state.wc || 0) + dt;
    }
    state.dim += (state.dimTo - state.dim) * Math.min(1, dt / 0.12);
    if (state.intro) {
      const e = (now - state.intro.t0) / 1000;
      if (e > GOLF_PHYSICS.INTRO + GOLF_PHYSICS.XFADE) {
        state.intro = null;
        this.next(view, game);
      }
    }
    if (state.sim) {
      state.sim.step(dt);
      state.camBall = state.sim.pos();
      state.mills = state.sim.mills.map(mill => mill.a);
      if (state.sim.splash && !state.fx) {
        state.fx = { t0: now, at: state.sim.splash };
      }
      if (state.sim.done) {
        const sim = state.sim;
        state.sim = null;
        state.pos = [sim.b.x, sim.b.y];
        state.camBall = state.pos;
        if (sim.inCup) {
          state.sink = { t0: now, by: state.simBy };
          state.pos = grid && golfHole(game.holes[state.hole]).cup.slice();
          state.camBall = state.pos;
          navigator.vibrate(25);
          playEffect('clunk');
          if (state.simBy === me) {
            hitFeel('light');
            throwConfetti(36);
          }
        } else state.cam.mode = state.rp ? 'follow' : 'over';
        const onDone = state.onDone;
        state.onDone = null;
        if (onDone) onDone(sim);
      }
    }
    if (state.sink) {
      const e = (now - state.sink.t0) / 1000;
      state.flag = Math.max(0, 1 - e / GOLF_PHYSICS.SINKF);
      if (e > GOLF_PHYSICS.SENTAT) {
        const by = state.sink.by;
        state.sink = null;
        state.sunkMe = by === me;
        if (state.rp) ((state.rp.t0 = now), (state.rp.after = true));
        else if (by === me) {
          state.busy = false;
          if (state.sentPending) {
            state.sentPending = false;
            state.sent = 0;
          }
        }
      }
    }
    /* SENT; if they have already played this hole, go straight on to the hole card and both balls */
    if (state.sent != null) {
      state.sent += dt;
      const game = cur(),
        cont =
          game &&
          golfHolesDone(game, me) > state.hole &&
          (game.status === 'done' || golfHolesDone(game, other(me)) > state.hole);
      if (cont && state.sent > 0.8) {
        state.sent = null;
        state.wait = false;
        this.plan(view, game, false);
      } else if (!cont && state.sent > 1.45) {
        state.sent = null;
        state.wait = true;
        state.ph = { k: 'wait' };
      }
    }
    /* both balls replayed together, each player's strokes in order */
    if (state.jr && !state.intro) {
      const jury = state.jr;
      let all = true;
      for (const lane of jury.L) {
        if (lane.done) continue;
        all = false;
        if (lane.sim) {
          lane.sim.step(dt);
          if (lane.sim.done) {
            const sim = lane.sim;
            lane.sim = null;
            if (sim.splash) state.fx = { t0: now, at: sim.splash };
            lane.pos = [sim.b.x, sim.b.y];
            lane.tn = now;
            if (sim.inCup) {
              lane.cup = true;
              lane.done = true;
              if (!jury.sunk) jury.sunk = now;
            }
          }
        } else {
          const shots = lane.pl.shots || [];
          if (lane.i < shots.length) {
            if ((now - lane.tn) / 1000 > (lane.i ? GOLF_PHYSICS.GAP : 0.3)) {
              const shot = shots[lane.i++];
              lane.pos = shot.from.slice();
              lane.sim = stepGolfBall(jury.hid, shot.from, shot.vx, shot.vy, shot.ma, shot.ph);
              state.dispTot[lane.p] += 1;
              state.cam.mode = 'follow';
            }
          } else {
            if (lane.pl.pick) {
              state.dispTot[lane.p] += 1;
              lane.gone = true;
            }
            lane.done = true;
          }
        }
      }
      if (jury.sunk) state.flag = Math.max(0, 1 - (now - jury.sunk) / 1000 / GOLF_PHYSICS.SINKF);
      const mv = jury.L.filter(L => L.sim).map(L => L.sim.pos()),
        pts = mv.length ? mv : jury.L.filter(L => !L.gone && !L.cup).map(L => L.pos);
      if (pts.length)
        state.camBall = [
          pts.reduce((a, p) => a + p[0], 0) / pts.length,
          pts.reduce((a, p) => a + p[1], 0) / pts.length,
        ];
      const Lm = jury.L.find(L => L.p === me && L.sim) || jury.L.find(L => L.sim);
      if (Lm) state.mills = Lm.sim.mills.map(mill => mill.a);
      if (all) {
        if (!jury.endT) jury.endT = now;
        if ((now - jury.endT) / 1000 > 0.6) this.jrEnd(view, game);
      }
    }
    /* camera follows its target with a short lag (0.11 s) */
    {
      const height = golfCanvas.H,
        tg = golfCameraTarget(state, grid, height),
        camera = state.cam;
      if (state.expand && !state.aim && !state.sim)
        Object.assign(
          tg,
          camera.mode === 'over'
            ? {
                s: GOLF_PHYSICS.SCLOSE,
                cx: (state.pos || tg)[0] || tg.cx,
                cy: (state.pos || [0, tg.cy])[1],
                yc: 0.47 * height,
              }
            : { s: golfOver(grid, height), cx: grid.cols / 2, cy: grid.rows / 2, yc: 0.47 * height },
        );
      if (camera.snap) {
        camera.s = tg.s;
        camera.cx = tg.cx;
        camera.cy = tg.cy;
        camera.yc = tg.yc;
        camera.snap = false;
      } else {
        const k = 1 - Math.exp(-dt / 0.11);
        camera.s += (tg.s - camera.s) * k;
        camera.cx += (tg.cx - camera.cx) * k;
        camera.cy += (tg.cy - camera.cy) * k;
        camera.yc += (tg.yc - camera.yc) * k;
      }
    }
  },
  draw(view, ctx) {
    const state = view.st,
      game = cur();
    if (!game || game.type !== 'golf' || !game.gv) return;
    const now = performance.now(),
      height = golfCanvas.H,
      h = golfHole(game.holes[state.hole]),
      grid = golfHoleGeometry(h),
      cam = state.cam,
      pixelScale = view.s * view.dpr;
    golfDrawCache.s = pixelScale;
    const uk = pixelScale.toFixed(3);
    if (golfDrawCache.uiKey !== uk) {
      golfDrawCache.uiKey = uk;
      golfDrawCache.ui.clear();
    }
    /* floor: the hole's colour, a touch darker at the edges */
    const th = golfThemeOf(game),
      TT = GOLF_THEMES[th],
      toScreenX = x => 50 + (x - cam.cx) * cam.s,
      toY = y => cam.yc + (y - cam.cy) * cam.s,
      scale = cam.s;
    if (!golfFloorTheme(ctx, th, height, toScreenX, toY, scale)) {
      const k = 'floor|' + h.id + '|' + height.toFixed(1),
        distance = golfUi(k, 100, height, ctx => {
          const [r, gg, b] = h.floor,
            gradient = ctx.createRadialGradient(
              50,
              height * 0.47,
              10,
              50,
              height * 0.47,
              Math.hypot(50, height * 0.55),
            );
          gradient.addColorStop(0, `rgb(${r + 2},${gg + 2},${b + 2})`);
          gradient.addColorStop(1, `rgb(${r - 9},${gg - 11},${b - 12})`);
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, 100, height);
        });
      ctx.drawImage(distance.cv, 0, 0, 100, height);
    }
    /* course image at the right density for the close camera */
    /* two course images: one at the close camera's density, one at the overview's; only the visible part is copied */
    {
      const hi = Math.min(220, Math.max(60, Math.round((GOLF_PHYSICS.SCLOSE * pixelScale) / 20) * 20)),
        so = golfOver(grid, height),
        lo = Math.max(40, Math.round((so * pixelScale * 1.15) / 10) * 10),
        ppt = scale <= so * 1.2 ? lo : hi,
        Ly = golfCourseLayer(h, ppt, th);
      const x0 = toScreenX(-Ly.M),
        y0 = toY(-Ly.M),
        k = scale / ppt,
        sx = Math.max(0, -x0 / k),
        sy = Math.max(0, -y0 / k),
        ex = Math.min(Ly.cv.width, (100 - x0) / k),
        ey = Math.min(Ly.cv.height, (height - y0) / k);
      if (ex > sx + 1 && ey > sy + 1)
        ctx.drawImage(Ly.cv, sx, sy, ex - sx, ey - sy, x0 + sx * k, y0 + sy * k, (ex - sx) * k, (ey - sy) * k);
    }
    golfDrawMoving(ctx, h, grid, state.wc || 0, toScreenX, toY, scale, th, state, now);
    /* turnstiles */
    const mills = state.mills || grid.mills.map(mill => mill.a0);
    grid.mills.forEach((mill, i) => {
      const a = mills[i] || 0,
        x = toScreenX(mill.x),
        y = toY(mill.y),
        TM = TT.mill,
        RB = ['#E8141B', '#FFD23F', '#2F6BD8', '#1FB35A'];
      for (const pass of [0, 1]) {
        ctx.save();
        ctx.translate(x + (pass ? 0 : 0.015 * scale), y + (pass ? 0 : 0.035 * scale));
        ctx.rotate(a);
        ctx.fillStyle = pass ? (TM && TM.arm) || '#fff' : 'rgba(0,0,0,.2)';
        for (let k = 0; k < 4; k++) {
          if (pass && TM && !TM.arm) ctx.fillStyle = RB[k];
          ctx.fillRect(
            GOLF_PHYSICS.HUB * 0.6 * scale,
            (-GOLF_PHYSICS.ARMW / 2) * scale,
            (GOLF_PHYSICS.ARM - GOLF_PHYSICS.HUB * 0.6) * scale,
            GOLF_PHYSICS.ARMW * scale,
          );
          ctx.rotate(Math.PI / 2);
        }
        ctx.fillStyle = pass ? (TM && TM.hub) || '#fff' : 'rgba(0,0,0,.2)';
        ctx.beginPath();
        ctx.arc(0, 0, GOLF_PHYSICS.HUB * scale, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      circ(ctx, x, y, 0.057 * scale, TM ? TM.mid : GOLF_PHYSICS.GREEN);
    });
    /* balls: yours white, theirs grey */
    const ball = (x, y, p, a) => {
      const r = GOLF_PHYSICS.R * scale,
        grey = p !== me;
      ctx.save();
      if (a != null) ctx.globalAlpha = a;
      circ(ctx, x + 0.012 * scale, y + 0.026 * scale, r * 1.05, 'rgba(0,0,0,.26)');
      const gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      if (grey) {
        gradient.addColorStop(0, '#B3B3B8');
        gradient.addColorStop(0.75, '#8E8E94');
        gradient.addColorStop(1, '#6E6E74');
      } else {
        gradient.addColorStop(0, '#FFFFFF');
        gradient.addColorStop(0.75, '#F2F2F4');
        gradient.addColorStop(1, '#CDCED3');
      }
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.restore();
    };
    const sinking = state.sink;
    let ballPoint = null,
      ballFromY = null;
    if (state.sim) {
      ballPoint = state.sim.pos();
      ballFromY = state.simBy;
    } else if (state.pos) {
      ballPoint = state.pos;
      ballFromY = state.rp ? state.rp.pl.by : me;
    }
    /* the replay: both balls (or where they ended) */
    {
      const jr = state.jr || (state.jrLast && state.jrLast.hole === state.hole ? state.jrLast : null);
      if (jr && !(state.intro && !jr.done && state.jr)) {
        let cupBy = null;
        jr.L.forEach(L => {
          if (L.gone) return;
          if (L.cup) {
            if (!cupBy || L.p === me) cupBy = L.p;
            return;
          }
          const p = L.sim ? L.sim.pos() : L.pos;
          if (p) ball(toScreenX(p[0]), toY(p[1]), L.p);
        });
        if (cupBy)
          circ(
            ctx,
            toScreenX(h.cup[0]),
            toY(h.cup[1]),
            GOLF_PHYSICS.R * 0.9 * scale,
            cupBy === me ? '#E9E9EC' : '#8E8E94',
          );
      }
    }
    if (ballPoint && !state.jr && !(state.intro && !state.intro.play)) {
      const inCup = sinking || state.sunkMe || Math.hypot(ballPoint[0] - h.cup[0], ballPoint[1] - h.cup[1]) < 0.01;
      if (inCup) {
        circ(
          ctx,
          toScreenX(h.cup[0]),
          toY(h.cup[1]),
          GOLF_PHYSICS.R * 0.9 * scale,
          ballFromY === me ? '#E9E9EC' : '#8E8E94',
        );
      } else ball(toScreenX(ballPoint[0]), toY(ballPoint[1]), ballFromY || me);
    }
    /* the flag: white pole, red pennant; it lifts out and fades when the ball drops */
    {
      const flag = state.flag;
      if (flag > 0.01) {
        const x = toScreenX(h.cup[0]),
          y = toY(h.cup[1]) - (1 - flag) * 0.08 * scale,
          pl = 0.46 * scale;
        ctx.save();
        ctx.globalAlpha = flag;
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,.25)';
        ctx.lineWidth = 0.03 * scale;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - pl);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 0.022 * scale;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - pl);
        ctx.stroke();
        ctx.fillStyle = TT.flag || '#E8141B';
        ctx.beginPath();
        ctx.moveTo(x + 0.01 * scale, y - pl);
        ctx.lineTo(x + 0.21 * scale, y - pl + 0.055 * scale);
        ctx.lineTo(x + 0.01 * scale, y - pl + 0.11 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    /* start ring around your ball until you touch */
    if (state.ring && state.pos && !state.intro && !state.jr) {
      const ph = Math.sin((((now - (state.ring0 || 0)) / 1000) * 2 * Math.PI) / 0.65 - Math.PI / 2);
      ctx.save();
      ctx.globalAlpha = 0.19 + 0.03 * ph;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.025 * scale;
      ctx.beginPath();
      ctx.arc(toScreenX(state.pos[0]), toY(state.pos[1]), (0.307 + 0.037 * ph) * scale, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    /* aim: a dotted white line ahead of the ball, as long as your pull */
    if (state.aim && state.pos) {
      const v = this.aimVec(view, state.aim);
      if (v.Ls > 1) {
        const bx = toScreenX(state.pos[0]),
          by = toY(state.pos[1]),
          ux = v.dx / v.L,
          uy = v.dy / v.L;
        ctx.fillStyle = '#FFFFFF';
        for (let k = 1; k <= 12; k++) {
          const d = ((v.L * k) / 12) * scale;
          ctx.beginPath();
          ctx.arc(bx + ux * d, by + uy * d, 0.3, 0, 7);
          ctx.fill();
        }
      }
    }
    /* replay: the whole scene a little darker while you watch their hole */
    if (state.dim > 0.01) {
      ctx.fillStyle = `rgba(0,0,0,${(0.15 * state.dim).toFixed(3)})`;
      ctx.fillRect(0, 0, 100, height);
    }
    /* SENT, then the waiting box (both dim 15%) */
    const pillY = 0.5 * height;
    if (state.sent != null && !game.bot) {
      const sent = state.sent;
      ctx.fillStyle = `rgba(0,0,0,${0.15 * Math.min(1, sent / 0.1)})`;
      ctx.fillRect(0, 0, 100, height);
      if (sent < 1.3) {
        const L = golfSentBox(),
          k = Math.min(1, sent / 0.15),
          sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
        ctx.save();
        ctx.translate(50, pillY);
        ctx.scale(sc, sc);
        ctx.drawImage(L.cv, -13.7, -5.15, 27.4, 10.3);
        const cp = Math.max(0, Math.min(1, (sent - 0.15) / 0.2));
        if (cp > 0) {
          ctx.beginPath();
          ctx.moveTo(3.9, 0.15);
          const p1 = [5.0, 1.25],
            p2 = [7.2, -1.3],
            distance = Math.hypot(p1[0] - 3.9, p1[1] - 0.15),
            l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
            d = cp * (distance + l2);
          if (d <= distance) ctx.lineTo(3.9 + ((p1[0] - 3.9) * d) / distance, 0.15 + ((p1[1] - 0.15) * d) / distance);
          else {
            ctx.lineTo(p1[0], p1[1]);
            const e = (d - distance) / l2;
            ctx.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
          }
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 0.75;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.restore();
      } else {
        const u = Math.min(1, (sent - 1.3) / 0.15),
          eased = 1 - Math.pow(1 - u, 3),
          w = 27.4 + (68.6 - 27.4) * eased,
          hh = 10.3 + 0.1 * eased;
        roundedRect(ctx, 50 - w / 2, pillY - hh / 2, w, hh, 1.3);
        ctx.fillStyle = `rgba(0,0,0,${0.95 - 0.29 * eased})`;
        ctx.fill();
      }
    } else if (state.wait && game.status === 'active') {
      ctx.fillStyle = 'rgba(0,0,0,.15)';
      ctx.fillRect(0, 0, 100, height);
      const L = golfBox('Waiting for opponent..');
      ctx.drawImage(L.cv, 50 - L.w / 2, pillY - L.h / 2, L.w, L.h);
    }
    /* result: dim, then the box; the winner's avatar glows */
    let glow = null;
    if (state.res && game.status === 'done') {
      const e = (now - state.res.t0) / 1000,
        a = Math.min(1, e / 0.5);
      if (game.winner !== 'tie') glow = game.winner;
      const win = game.winner === me,
        resultBox =
          game.winner === 'tie'
            ? golfResultBox('It’s a tie!', '#2A2D3A', '#FFFFFF')
            : win
              ? golfResultBox('You won!', '#C93A80', '#FFFFFF')
              : golfResultBox(nameOf(game.winner) + ' won!', '#2A2D3A', '#FFFFFF');
      if (win) {
        // pink glow along every edge: ~27% at the edge, 11% 13 units in, gone by 36
        [
          [0, 0, 36, 0],
          [100, 0, 64, 0],
          [0, 0, 0, 36],
          [0, height, 0, height - 36],
        ].forEach(([x0, y0, x1, y1]) => {
          const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
          gradient.addColorStop(0, `rgba(242,85,154,${(0.27 * a).toFixed(3)})`);
          gradient.addColorStop(0.36, `rgba(242,85,154,${(0.11 * a).toFixed(3)})`);
          gradient.addColorStop(1, 'rgba(242,85,154,0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(
            Math.min(x0, x1),
            Math.min(y0, y1),
            Math.max(36, Math.abs(x1 - x0) || 100),
            Math.max(36, Math.abs(y1 - y0) || height),
          );
        });
      }
      if (e > 0.35) {
        const k = Math.min(1, (e - 0.35) / 0.25),
          sc = 0.3 + 0.7 * (1 - Math.pow(1 - k, 3));
        ctx.save();
        ctx.translate(50, pillY);
        ctx.scale(sc, sc);
        ctx.drawImage(resultBox.cv, -resultBox.w / 2, -resultBox.h / 2, resultBox.w, resultBox.h);
        ctx.restore();
      }
    }
    {
      if (
        state.pos &&
        state.ph &&
        state.ph.k === 'play' &&
        !state.sim &&
        !state.sink &&
        !state.aim &&
        !state.intro &&
        !state.jr &&
        state.sent == null &&
        canPutt(game, me) &&
        game.status === 'active'
      ) {
        const bx = toScreenX(state.pos[0]),
          by = toY(state.pos[1]) - GOLF_PHYSICS.R * scale - 2.2 - Math.abs(Math.sin(now / 280)) * 1.8;
        ctx.save();
        ctx.fillStyle = PLAYER_COLORS[me] || '#E875A5';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 2.2, by - 3);
        ctx.lineTo(bx + 2.2, by - 3);
        ctx.lineTo(bx, by);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      golfPlate(ctx, game, state);
    }
    golfHud(ctx, game, state, glow);
    /* bottom: the prompt when you can putt, the zoom button, the menu */
    if (state.jr && !state.intro) {
      const e = (now - state.jr.t0) / 1000;
      if (e > 0.9) {
        const L = golfSkipButton();
        ctx.save();
        ctx.globalAlpha = 0.42 * Math.min(1, (e - 0.9) / 0.2);
        ctx.drawImage(L.cv, 50 - 6.5, height - 36.9 - 6.5, 13, 13);
        ctx.restore();
      }
    }
    if (
      state.ph &&
      state.ph.k === 'play' &&
      !state.sim &&
      !state.sink &&
      state.sent == null &&
      !state.aim &&
      !state.intro &&
      canPutt(game, me) &&
      game.status === 'active' &&
      !state.busy
    ) {
      const L = golfPrompt();
      ctx.drawImage(L.cv, 50 - 22, height - 8.8 - 3, 44, 6);
    }
    if (!state.intro) {
      golfButton(ctx, 92.9, height - 9.3, 'exp');
      golfButton(ctx, 7.1, height - 9.3, 'menu');
    }
    if (state.prebuild != null && state.intro && now - state.intro.t0 > 120) {
      const hh = golfHole(game.holes[state.prebuild]),
        QQ = golfHoleGeometry(hh);
      state.prebuild = null;
      golfCourseLayer(
        hh,
        Math.min(220, Math.max(60, Math.round((GOLF_PHYSICS.SCLOSE * pixelScale) / 20) * 20)),
        golfThemeOf(game),
      );
      golfCourseLayer(
        hh,
        Math.max(40, Math.round((golfOver(QQ, height) * pixelScale * 1.15) / 10) * 10),
        golfThemeOf(game),
      );
    }
    /* hole card: white screen with the flag and "Hole n/N", then it fades into the course */
    if (state.intro) {
      const e = (now - state.intro.t0) / 1000,
        a = e < GOLF_PHYSICS.INTRO ? 1 : Math.max(0, 1 - (e - GOLF_PHYSICS.INTRO) / GOLF_PHYSICS.XFADE);
      if (a > 0) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 100, height);
        const L = golfIntroArt(state.hole + 1, golfHolesIn(game));
        ctx.drawImage(L.cv, 34.8, 0.5 * height - 7.9, 40, 16);
        {
          const hn = golfHole(game.holes[state.hole]).name;
          if (hn) {
            ctx.font = golfFont(3.4, 700);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#555';
            ctx.fillText(hn, 50, 0.5 * height + 12);
          }
        }
        ctx.restore();
      }
    }
  },
};
G.golf = {
  title: 'Mini Golf',
  blurb: 'Putt out each hole, fewest strokes wins.',
  modal() {
    const n = ui.opt.golfN || 5;
    return `<h2>Mini Golf</h2><div class="mgmodes">${[3, 5].map(k => `<button class="mgmode${n === k ? ' on' : ''}" data-act="golf-n" data-n="${k}"><svg viewBox="0 0 40 30" aria-hidden="true"><ellipse cx="20" cy="23" rx="13" ry="5" fill="#6CA82E"/><ellipse cx="20" cy="22.6" rx="2.8" ry="1.3" fill="#111"/><path d="M20 22.5V5" stroke="#111" stroke-width="1"/><path d="M20.4 5l7.5 2.7-7.5 2.7z" fill="#E8141B"/></svg><b>${k} Holes</b></button>`).join('')}</div><div class="mgths" role="group" aria-label="Theme">${[
      'classic',
      'halloween',
      'space',
      'jungle',
      'circus',
    ]
      .map(k => {
        const T = GOLF_THEMES[k],
          on = (ui.opt.golfTh || 'classic') === k,
          sw = {
            classic: ['#AABCBE', '#029327', '#FFFFFF'],
            halloween: ['#2E1D45', '#2F7A2B', '#FF7A1A'],
            space: ['#0B0F26', '#4537A0', '#29D3FF'],
            jungle: ['#2A8E9C', '#3A8F2A', '#9B6B35'],
            circus: ['#C8202F', '#1F9A4B', '#FFD23F'],
          }[k];
        return `<button class="mgth${on ? ' on' : ''}" data-act="golf-th" data-th="${k}"><svg viewBox="0 0 40 26" aria-hidden="true"><rect width="40" height="26" rx="5" fill="${sw[0]}"/><rect x="8" y="5" width="24" height="16" rx="1.5" fill="${sw[1]}" stroke="${sw[2]}" stroke-width="1.6"/><circle cx="25" cy="10" r="1.6" fill="#111"/><circle cx="14" cy="16" r="1.4" fill="#fff"/></svg><b>${esc(T.name)}</b></button>`;
      })
      .join('')}</div>${startRow('golf')}`;
  },
  async start() {
    const n = ui.opt.golfN || 5,
      th = GOLF_THEMES[ui.opt.golfTh] ? ui.opt.golfTh : 'classic',
      holes = shuffle(golfPool(th).map(h => h.id)).slice(0, n);
    await create(
      base('golf', {
        gv: 3,
        n,
        th,
        holes,
        hole: 0,
        turn: me,
        card: { p1: [], p2: [] },
        log: { p1: {}, p2: {} },
        r_p1: null,
        r_p2: null,
        run: null,
        prev: null,
      }),
    );
  },
  myMove: game => (game.gv ? canPutt(game, me) : game.status === 'active' && game.turn === me),
  busy() {
    const current = canvasGame.cur,
      state = current && current.st;
    return !!(
      state &&
      (state.sim ||
        state.sink ||
        state.busy ||
        state.intro ||
        state.sent != null ||
        state.jr ||
        state.sentPending ||
        (state.queue && state.queue.length))
    );
  },
  sub(game) {
    if (!game.gv) return GOLF1.sub(game);
    const holeCount = golfHolesIn(game),
      d = golfShown(game);
    return `Hole ${Math.min(golfHolesDone(game, me) + 1, holeCount)} of ${holeCount} · You ${d[me]} · ${nameOf(other(me))} ${d[other(me)]}`;
  },
  view(game) {
    if (!game.gv) return GOLF1.view(game);
    return `<div class="cpstage mgstage"><div class="cvwrap mgwrap" id="cv-host"></div><p class="sr-only" role="status">${esc(this.sr(game))}</p>${game.status === 'done' ? `<div class="cpdone">${doneRow(game)}</div>` : ''}</div>`;
  },
  sr(game) {
    const holeCount = golfHolesIn(game);
    if (game.status === 'done')
      return game.winner === 'tie' ? 'It’s a tie!' : game.winner === me ? 'You won!' : nameOf(game.winner) + ' won!';
    return `Hole ${Math.min(golfHolesDone(game, me) + 1, holeCount)} of ${holeCount}. ${canPutt(game, me) ? 'Your turn. Pull back and release.' : 'Waiting for ' + nameOf(other(me)) + '.'}`;
  },
  after(game) {
    if (!game.gv) return GOLF1.after(game);
    golfFit(game);
    requestAnimationFrame(() => {
      const game = cur();
      if (game && game.type === 'golf' && game.gv) golfFit(game);
    });
    setTimeout(() => {
      const game = cur();
      if (game && game.type === 'golf' && game.gv) golfFit(game);
    }, 120);
    setTimeout(() => {
      const game = cur();
      if (game && game.type === 'golf' && game.gv) golfFit(game);
    }, 450);
  },
  async act(a, element, game) {
    if (a === 'golf-start' || a === 'golf-again') return this.start();
    if (a === 'golf-n') {
      ui.opt.golfN = +(element && element.dataset.n) || 5;
      renderModal && renderModal();
      return;
    }
    if (a === 'golf-th') {
      ui.opt.golfTh = (element && element.dataset.th) || 'classic';
      renderModal && renderModal();
      return;
    }
    if (a === 'golf-menux') {
      document.querySelectorAll('.cpdim,.mgsheet').forEach(element => element.remove());
      return;
    }
    if (a === 'golf-menu') {
      const element = $('#view');
      if (!element || element.querySelector('.mgsheet')) return;
      const opponent = other(me);
      element.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="golf-menux"></div><div class="gp-sheet mgsheet"><h3>Mini Golf</h3><p class="sub">Pull back from anywhere and let go. Play each hole until the ball drops. When you have both finished a hole you watch both balls, then play the next one. You can be one hole ahead of ${esc(nameOf(opponent))}. Lowest total wins.</p>
        ${game && game.gv ? golfCardHtml(game) : ''}<button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(opponent))}</button>` : ''}<button class="btn ghost" data-act="golf-menux">Close</button></div>`,
      );
      return;
    }
    return GOLF1.act && GOLF1.act(a, element, game);
  },
};
Object.defineProperty(G.golf, 'cv', {
  get() {
    const game = cur();
    return game && game.type === 'golf' && !game.gv ? GOLF1.cv : golfCanvas;
  },
  configurable: true,
});
function golfCardHtml(game) {
  const holeCount = golfHolesIn(game),
    card = game.card || {};
  return `<div class="mgcard"><table><tr><th>Hole</th>${Array.from({ length: holeCount }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr>${[
    me,
    other(me),
  ]
    .map(p => {
      const k = p === me || game.status === 'done' ? holeCount : golfSeenHole(game) + 1,
        d = game.status === 'done' ? { [p]: golfTotal(game, p) } : golfShown(game);
      return `<tr class="${p}"><th>${p === me ? 'You' : nameHtml(p)}</th>${Array.from({ length: holeCount }, (_, i) => `<td>${i < k ? ((card[p] || [])[i] ?? '') : ''}</td>`).join('')}<td><b>${d[p]}</b></td></tr>`;
    })
    .join('')}</table></div>`;
}
/* height in 100-wide units */
function golfFit(game) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap');
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.width = '';
  host.style.marginInline = '';
  const state = canvasGame.cur && canvasGame.cur.st;
  if (state && state.ptr != null) {
    state.refit = true;
    return;
  }
  const width = host.clientWidth || 340,
    vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9),
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const avail = vh - host.getBoundingClientRect().top,
    H = Math.max(120, Math.min(230, Math.floor((avail / width) * 100 * 4) / 4));
  if (Math.abs(H - golfCanvas.H) > 0.2 || !canvasGame.cur || canvasGame.cur.canvas.parentNode !== host) {
    golfCanvas.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (canvasGame.cur) mountCanvas(game, golfCanvas);
  }
}
