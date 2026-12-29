/*
 * bots, Mini Golf, Bowling, 8 Ball. The bot tries shots with each game's own physics (the same maths
 * that replays on your screen), picks a good one, then its hand wobbles: Easy a lot, Medium some,
 * Hard a little.
 */
(() => {
  const bots = botEngine.B,
    gauss = () => {
      let u = 0,
        v = 0;
      while (!u) u = Math.random();
      while (!v) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  const AIM_WOBBLE = { easy: 1, med: 0.5, hard: 0.22 };

  /* Mini Golf (v3 courses) */
  const GEO = {};
  const golfDistanceTo = hid => {
    if (GEO[hid]) return GEO[hid];
    const h = golfHole(hid),
      grid = golfHoleGeometry(h),
      scale = 4,
      gridWidth = grid.cols * scale,
      gridHeight = grid.rows * scale,
      distances = new Float32Array(gridWidth * gridHeight).fill(1e9),
      bad = new Set(['.', 'x', 'W']);
    const ok = new Uint8Array(gridWidth * gridHeight);
    for (let j = 0; j < gridHeight; j++)
      for (let i = 0; i < gridWidth; i++)
        ok[j * gridWidth + i] = bad.has(golfTile(grid, (i + 0.5) / scale, (j + 0.5) / scale)) ? 0 : 1;
    const ci = Math.min(gridWidth - 1, Math.floor(h.cup[0] * scale)),
      cj = Math.min(gridHeight - 1, Math.floor(h.cup[1] * scale)),
      q = [cj * gridWidth + ci];
    distances[q[0]] = 0;
    while (q.length) {
      const k = q.shift(),
        i = k % gridWidth,
        j = (k / gridWidth) | 0;
      for (const [a, b, c] of [
        [1, 0, 1],
        [-1, 0, 1],
        [0, 1, 1],
        [0, -1, 1],
        [1, 1, 1.41],
        [1, -1, 1.41],
        [-1, 1, 1.41],
        [-1, -1, 1.41],
      ]) {
        const ii = i + a,
          jj = j + b;
        if (ii < 0 || jj < 0 || ii >= gridWidth || jj >= gridHeight) continue;
        const kk = jj * gridWidth + ii;
        if (!ok[kk]) continue;
        const nd = distances[k] + c / scale;
        if (nd < distances[kk]) {
          distances[kk] = nd;
          q.push(kk);
        }
      }
    }
    return (GEO[hid] = (x, y) => {
      const i = Math.floor(x * scale),
        j = Math.floor(y * scale),
        v = i >= 0 && j >= 0 && i < gridWidth && j < gridHeight ? distances[j * gridWidth + i] : 1e9;
      return v < 1e8 ? v : Math.hypot(x - h.cup[0], y - h.cup[1]) * 2.5;
    });
  };
  const golfRun = (hid, from, vx, vy, ma, phase) => {
    const s = stepGolfBall(hid, from, vx, vy, ma, phase);
    let k = 0;
    while (!s.done && k < 4000) {
      s.step(0.05);
      k++;
    }
    return s;
  };
  const golfState = game => {
    const D = golfHolesDone(game, me),
      hid = game.holes[D],
      h = golfHole(hid),
      grid = golfHoleGeometry(h),
      run = currentGolfRun(game, me);
    return {
      D,
      hid,
      run,
      from: run && run.pos ? run.pos.slice() : h.tee.slice(),
      ma: run && run.ma ? run.ma.slice() : grid.mills.map(mill => +(+mill.a0 || 0).toFixed(4)),
    };
  };
  const golfPlan = (game, lv) => {
    const S0 = golfState(game),
      dist = golfDistanceTo(S0.hid),
      ph = +((Date.now() / 1000) % 1000).toFixed(3);
    let best = null,
      bestScore = 1e9;
    const tryShot = (a, sp) => {
      const s = golfRun(S0.hid, S0.from, Math.cos(a) * sp, Math.sin(a) * sp, S0.ma, ph);
      const val = s.inCup ? -1 : s.splash ? 500 : dist(s.b.x, s.b.y);
      if (val < bestScore) {
        bestScore = val;
        best = { a, sp };
      }
    };
    for (let i = 0; i < 64; i++)
      for (const f of [0.13, 0.22, 0.34, 0.5, 0.7, 0.92]) tryShot((i / 64) * Math.PI * 2, f * GOLF_PHYSICS.MAXV);
    if (best && bestScore > -1) {
      const a0 = best.a,
        p0 = best.sp;
      for (let da = -5; da <= 5; da++)
        for (const dp of [0.88, 0.94, 1, 1.06, 1.12])
          tryShot(a0 + (da * Math.PI) / 192, Math.min(GOLF_PHYSICS.MAXV, p0 * dp));
    }
    const w = AIM_WOBBLE[lv] || 0.5;
    return {
      a: best.a + gauss() * 0.06 * w,
      sp: Math.max(0.3, Math.min(GOLF_PHYSICS.MAXV, best.sp * (1 + gauss() * 0.13 * w))),
      ph,
    };
  };
  const golfPlanAsync = async (game, level) => {
    const S0 = golfState(game),
      dist = golfDistanceTo(S0.hid),
      ph = +((Date.now() / 1000) % 1000).toFixed(3);
    let best = null,
      bestScore = 1e9,
      now = performance.now();
    const tryShot = async (a, sp) => {
      if (bestScore <= -1) return;
      const s = golfRun(S0.hid, S0.from, Math.cos(a) * sp, Math.sin(a) * sp, S0.ma, ph);
      const val = s.inCup ? -1 : s.splash ? 500 : dist(s.b.x, s.b.y);
      if (val < bestScore) {
        bestScore = val;
        best = { a, sp };
      }
      if (performance.now() - now > 14) {
        await new Promise(r => setTimeout(r, 0));
        now = performance.now();
      }
    };
    for (let i = 0; i < 48 && bestScore > -1; i++)
      for (const f of [0.13, 0.22, 0.34, 0.5, 0.7, 0.92]) await tryShot((i / 48) * Math.PI * 2, f * GOLF_PHYSICS.MAXV);
    if (best && bestScore > -1) {
      const a0 = best.a,
        p0 = best.sp;
      for (let da = -5; da <= 5; da++)
        for (const dp of [0.88, 0.94, 1, 1.06, 1.12])
          await tryShot(a0 + (da * Math.PI) / 192, Math.min(GOLF_PHYSICS.MAXV, p0 * dp));
    }
    const w = AIM_WOBBLE[level] || 0.5;
    return {
      a: best.a + gauss() * 0.06 * w,
      sp: Math.max(0.3, Math.min(GOLF_PHYSICS.MAXV, best.sp * (1 + gauss() * 0.13 * w))),
      ph,
    };
  };
  bots.golf = {
    think: 1600,
    noCands: true,
    pick(game, choices, level) {
      if (!game.gv || !canPutt(game, me)) return null;
      const PP = golfPlanAsync(game, level);
      return {
        fn: async round => {
          const plan = await PP;
          if (!canPutt(round, me)) return;
          const golf = golfState(round),
            vx = +(Math.cos(plan.a) * plan.sp).toFixed(4),
            vy = +(Math.sin(plan.a) * plan.sp).toFixed(4),
            from = golf.from.map(v => +(+v).toFixed(4)),
            ma = golf.ma,
            phase = plan.ph,
            id = shotId(),
            hole = golf.D,
            run = golf.run || { n: 0, shots: [] },
            n = (run.n || 0) + 1,
            rk = 'r_' + me,
            rolled = golfRun(golf.hid, from, vx, vy, ma, phase);
          const pos = [+rolled.b.x.toFixed(4), +rolled.b.y.toFixed(4)],
            mills = rolled.mills.map(mill => +(((mill.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).toFixed(4)),
            shot = { id, from, vx, vy, ma, ph: phase, v: 2 },
            shots = [...(run.shots || []), shot],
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
            await upd(round, replaceFields(round, patch, [rk, 'run']));
          } else await upd(round, replaceFields(round, { [rk]: { hole, n, pos, ma: mills, shots } }, [rk]));
        },
      };
    },
  };
  bots.golf.plan = golfPlan;

  /* Bowling */
  const bowlKnock = (pins, x, vx, vy, spin) => {
    const r = bowlRun(pins, x, vx, vy, spin);
    return {
      r,
      k: pins.reduce((a, b) => a + b, 0) - r.pins.map(pin => (pin.up && !pin.moved ? 1 : 0)).reduce((a, b) => a + b, 0),
    };
  };
  const bowlPlan = (game, level) => {
    const pins = game.pins,
      key = (pins || []).join('');
    const M = bowlPlan.m || (bowlPlan.m = {});
    if (M[key]) return M[key];
    const C = [];
    for (let x = 16; x <= 44; x += 4)
      for (const sp of [170, 200, 228])
        for (const spin of [-0.6, 0, 0.6])
          for (let tx = 22; tx <= 38; tx += 2) {
            const dx = (tx - x) * 0.5,
              dy = PINS[0][1] - 186,
              distance = Math.hypot(dx, dy),
              vx = (dx / distance) * sp,
              vy = (dy / distance) * sp;
            C.push({ x, vx, vy, spin, sp, v: bowlKnock(pins, x, vx, vy, spin).k });
          }
    C.sort((p, q) => q.v - p.v);
    let best = null,
      bv = -1;
    for (const c of C.slice(0, 6)) {
      let v = 0;
      for (const j of [-1, 0, 1]) {
        const a = j * 0.004,
          ca = Math.cos(a),
          sa = Math.sin(a);
        v += bowlKnock(pins, c.x, c.vx * ca - c.vy * sa, c.vx * sa + c.vy * ca, c.spin).k;
      }
      if (v > bv) {
        bv = v;
        best = { x: c.x, vx: c.vx, vy: c.vy, spin: c.spin, sp: c.sp };
      }
    }
    if (Object.keys(M).length > 40) bowlPlan.m = {};
    (bowlPlan.m || M)[key] = best;
    return best;
  };
  bots.bowl = {
    think: 1700,
    noCands: true,
    wait: game => {
      const current = canvasGame && canvasGame.cur,
        state = current && current.st;
      return !!(state && (state.play || (state.queue && state.queue.length) || state.rest > 0));
    },
    pick(game, choices, level) {
      if (!game.pins) return null; // the 3D lane has players of its own
      const plan = bowlPlan(game, level);
      if (!plan) return null;
      const w = AIM_WOBBLE[level] || 0.5,
        sp = Math.max(95, Math.min(230, plan.sp + gauss() * 10 * w)),
        wob = (((0.4 + (0.8 * (sp - 95)) / 135) * Math.PI) / 180) * gauss() + gauss() * 0.03 * w,
        a0 = Math.atan2(plan.vx, -plan.vy) + wob,
        vx = Math.sin(a0) * sp,
        vy = -Math.cos(a0) * sp,
        x = Math.max(14, Math.min(46, plan.x + gauss() * 2.5 * w)),
        spin = Math.max(-1, Math.min(1, plan.spin + gauss() * 0.25 * w));
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          const before = game.pins.slice(),
            id = shotId(),
            run = bowlRun(before, x, vx, vy, spin),
            after = run.pins.map(pin => (pin.up && !pin.moved ? 1 : 0)),
            k = before.reduce((a, b) => a + b, 0) - after.reduce((a, b) => a + b, 0);
          const rolls = [...(game.rolls[me] || []), k],
            pos = bowlPos(rolls, game.n),
            prev = bowlPos(game.rolls[me] || [], game.n);
          const fm = bowlScore(rolls, game.n).mk[prev.f] || [],
            fresh = before.every(v => v),
            strike = k === 10 && fresh && fm[fm.length - 1] === 'X',
            clear = after.every(v => !v);
          const msg = strike
            ? 'Strike!'
            : clear
              ? 'Spare!'
              : k === 0
                ? run.gutter
                  ? 'Gutter ball'
                  : 'Miss'
                : `${k} pin${k === 1 ? '' : 's'}`;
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
          if (pos.done || pos.ball === 1) {
            patch.pins = Array(10).fill(1);
            const oDone = bowlPos(game.rolls[other(me)] || [], game.n).done;
            if (pos.done && oDone) {
              const a2 = bowlScore(rolls, game.n).tot,
                b2 = bowlScore(game.rolls[other(me)] || [], game.n).tot;
              patch.status = 'done';
              patch.winner = a2 === b2 ? 'tie' : a2 > b2 ? me : other(me);
            } else patch.turn = oDone ? me : other(me);
          } else patch.pins = pos.fresh ? Array(10).fill(1) : after;
          await upd(game, patch);
        },
      };
    },
  };

  /* 8 Ball */
  const poolRun = (balls, a, p) => {
    const s = poolSim(balls, a, p, null);
    let k = 0;
    while (!s.done && k < 3000) {
      s.step(1);
      k++;
    }
    return s;
  };
  const poolTargets = game => {
    const myG = (game.groups || {})[me],
      live = game.balls.filter(options => options.n && !options.in);
    const mine = myG ? live.filter(o => o.n !== 8 && ballKind(o.n) === myG) : live.filter(o => o.n !== 8);
    return mine.length ? mine : live.filter(o => o.n === 8);
  };
  const poolPlan = (game, level) => {
    const cue = game.balls.find(ball => ball.n === 0);
    if (!cue || cue.in) return null;
    const R = PL.r,
      C = [];
    for (const poolTarget of poolTargets(game))
      for (const [px, py] of POCKETS) {
        const ux = px - poolTarget.x,
          uy = py - poolTarget.y,
          distance = Math.hypot(ux, uy) || 1,
          gx = poolTarget.x - (ux / distance) * 2 * R,
          gy = poolTarget.y - (uy / distance) * 2 * R,
          cx = gx - cue.x,
          cy = gy - cue.y,
          cl = Math.hypot(cx, cy) || 1;
        const cut = (cx * ux + cy * uy) / (cl * distance);
        if (cut < 0.25) continue;
        C.push({ a: Math.atan2(cy, cx), e: cut * 2 - distance / 120 - cl / 200 });
      }
    C.sort((a, b) => b.e - a.e);
    const tries = C.slice(0, level === 'easy' ? 4 : level === 'med' ? 8 : 12);
    if (!tries.length) {
      const t = botEngine.pickR(poolTargets(game)) || game.balls.find(options => options.n && !options.in);
      if (!t) return null;
      tries.push({ a: Math.atan2(t.y - cue.y, t.x - cue.x) });
    }
    let best = null,
      bestScore = -1e9;
    for (const t of tries)
      for (const p of [0.38, 0.6]) {
        const s = poolRun(game.balls, t.a, p),
          P = poolResolve(game, s, game.balls);
        const v =
          P.status === 'done'
            ? P.winner === me
              ? 100
              : -100
            : (P.turn === me ? 10 + s.pk.length : P.hand ? -6 : 0) + Math.random() * 0.1;
        if (v > bestScore) {
          bestScore = v;
          best = { a: t.a, p };
        }
      }
    return best;
  };
  bots.pool = {
    think: 1800,
    noCands: true,
    wait: game => {
      const current = canvasGame && canvasGame.cur,
        state = current && current.st;
      return !!(state && (state.sim || state.pending));
    },
    pick(game, choices, level) {
      const P = poolPlan(game, level);
      if (!P) return null;
      const w = AIM_WOBBLE[level] || 0.5,
        a = +(P.a + gauss() * 0.035 * w).toFixed(4),
        p = +Math.max(0.1, Math.min(1, P.p * (1 + gauss() * 0.1 * w))).toFixed(3);
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          const from = clone(game.balls),
            id = shotId(),
            s = poolRun(from, a, p),
            patch = poolResolve(game, s, from);
          patch.lastShot = { id, by: me, from, a, p };
          await upd(game, patch);
        },
      };
    },
  };
})();

/* bots, Archery, Cup Pong, Hoops */
(() => {
  const bots = botEngine.B,
    gauss = () => {
      let u = 0,
        v = 0;
      while (!u) u = Math.random();
      while (!v) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  const isCanvasBusy = () => {
    try {
      const current = canvasGame.cur,
        state = current && current.st;
      return !!(
        state &&
        (state.fly ||
          state.land ||
          state.rp ||
          state.sim ||
          state.play ||
          state.busy ||
          state.sink ||
          (state.queue && state.queue.length))
      );
    } catch (_) {
      return false;
    }
  };

  /*
   * Archery: aims at the middle and reads the wind (Easy reads half of it, Medium most, Hard nearly
   * all), with a steady-hand spread per level
   */
  const ARCHERY_LEVELS = {
    easy: { sd: 0.3, wind: 0.5 },
    med: { sd: 0.19, wind: 0.8 },
    hard: { sd: 0.115, wind: 0.94 },
  };
  bots.archery = {
    think: 1500,
    noCands: true,
    wait: () => isCanvasBusy(),
    pick(game, choices, level) {
      const L = ARCHERY_LEVELS[level] || ARCHERY_LEVELS.med;
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          const sets = clone(game.sets || []),
            k = sets.length - 1,
            set = sets[k],
            count = (set[me] || []).length;
          if (count >= 3) return;
          const di = arDi(set.n),
            w = (set.w || [])[count] || { v: 0, a: 0 },
            drift = arDrift(w, di),
            left = 1 - L.wind;
          const x = +(gauss() * L.sd + Math.cos(w.a) * drift * left * (Math.random() < 0.5 ? 1 : 0.6)).toFixed(3),
            y = +(gauss() * L.sd + Math.sin(w.a) * drift * left * (Math.random() < 0.5 ? 1 : 0.6)).toFixed(3),
            points = arScore(x, y);
          const shot = { id: shotId(), by: me, k, i: count, x, y, s: points, w };
          set[me] = [...(set[me] || []), { x, y, s: points }];
          const opp = other(me),
            pts = { ...(game.pts || { p1: 0, p2: 0 }) };
          const patch = {
            sets,
            lastShot: shot,
            msg: `${nameOf(me)} shot ${points === 10 ? 'a perfect 10' : points ? 'a ' + points : 'a miss'}`,
          };
          if (set[me].length < 3) patch.turn = me;
          else if ((set[opp] || []).length < 3) patch.turn = opp;
          else {
            const a = arSum(set[me]),
              b = arSum(set[opp]);
            if (a > b) pts[me] += 2;
            else if (b > a) pts[opp] += 2;
            else {
              pts[me]++;
              pts[opp]++;
            }
            patch.pts = pts;
            patch.msg = `Set ${set.n}: ${nameOf(me)} ${a}, ${nameOf(opp)} ${b}. ${a === b ? 'Split 1 each' : (a > b ? nameOf(me) : nameOf(opp)) + ' takes 2'}`;
            const hi = Math.max(pts.p1, pts.p2);
            if (hi >= 6 && pts.p1 !== pts.p2) {
              patch.status = 'done';
              patch.winner = pts.p1 > pts.p2 ? 'p1' : 'p2';
            } else {
              sets.push(arNewSet(set.n + 1, me));
              patch.turn = me;
            }
          }
          await upd(game, patch);
        },
      };
    },
  };

  /* Cup Pong: finds throws that sink a cup with the game's own ball flight, then its arm wobbles (Easy a lot, Hard a little) */
  const findCupShot = cups => {
    const hits = [];
    for (let X = -44; X <= 44; X += 2)
      for (let d = CP.Z0 + 12; d <= CP.TL + 16; d += 1.5) {
        let s;
        try {
          s = simulateCupThrow(cups, X, d, 9);
        } catch (_) {
          continue;
        }
        let n = 0;
        while (!s.done && n++ < 4000) s.sub(1 / 240);
        if (s.made >= 0) hits.push({ X, d });
      }
    return hits;
  };
  const CUP_AIM_LEVELS = { easy: [7, 6], med: [3.6, 3], hard: [1.8, 1.5] };
  bots.cup = {
    think: 1700,
    noCands: true,
    wait: game => {
      try {
        return !!G.cup.busy(game);
      } catch (_) {
        return false;
      }
    },
    pick(game, choices, level) {
      const cups = (game.cups || {})[other(me)] || cupRack(),
        H = findCupShot(cups),
        L = CUP_AIM_LEVELS[level] || CUP_AIM_LEVELS.med;
      const t = H.length ? H[Math.floor(Math.random() * H.length)] : { X: gauss() * 15, d: CP.Z0 + 40 };
      const X = +Math.max(-60, Math.min(60, t.X + gauss() * L[0])).toFixed(2),
        d = +Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, t.d + gauss() * L[1])).toFixed(1);
      return {
        fn: async game => {
          if (game.status !== 'active' || game.turn !== me) return;
          const cups2 = (game.cups || {})[other(me)] || cupRack(),
            shot = { id: shotId(), a: X, d, v: 9, from: cups2.slice() };
          const s = simulateCupThrow(cups2, X, d, 9);
          let n = 0;
          while (!s.done && n++ < 4000) s.sub(1 / 240);
          shot.mk = s.made >= 0 ? 1 : 0;
          shot.n = game.throws != null ? game.throws : 2;
          await G.cup.resolve(game, shot, s);
        },
      };
    },
  };

  /*
   * Hoops: the bot plays its rounds after yours. It has a good or a bad day (VB.next): you win about 3
   * of 4 games on Easy, half on Medium and 1 of 3 on Hard. Its shots are real
   *    shots with the game's ball physics, so the side-by-side replay shows it shooting and the score
   *    matches the swishes.
   */
  const hoopShotGoesIn = (game, sh) => {
    try {
      const b = hoopBall(sh, sh.t / 1000, me);
      for (let i = 0; i < 960; i++) {
        const ev = hoopStep(b, 1 / 240, hoopX(game, sh.t / 1000 + b.t));
        if (ev === 'make' || b.made) return true;
        if (b.Y < -40) break;
      }
    } catch (error) {
      report(error);
    }
    return false;
  };
  const hoopBotRound = (game, want) => {
    const sh = [];
    let t = 900,
      made = 0;
    const n = Math.max(want + 3, Math.round(26 + Math.random() * 6)),
      gap = Math.min(1700, (HOOP_VIEW.T * 1000 - 1500) / n);
    while (t < HOOP_VIEW.T * 1000 - 1200) {
      const x = Math.round((12 + Math.random() * 76 - 50) * 10) / 10,
        need = want - made,
        left = Math.max(1, Math.floor((HOOP_VIEW.T * 1000 - 1200 - t) / gap)),
        go = Math.random() < need / left;
      let s = null;
      for (let k = 0; k < 14 && !s; k++) {
        const a =
            Math.round(
              (hoopX(game, (t + 1000) / 1000) +
                (go ? (Math.random() - 0.5) * 6 : (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 30))) *
                10,
            ) / 10,
          d = Math.round((HOOP_VIEW.Dr + (go ? (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 40)) * 10) / 10;
        const c = { t: Math.round(t), x, a, d, T: 1 };
        if (hoopShotGoesIn(game, c) === go) s = c;
      }
      if (!s) s = { t: Math.round(t), x, a: x + 40, d: HOOP_VIEW.Dr - 60, T: 1 };
      if (hoopShotGoesIn(game, s)) made++;
      sh.push(s);
      t += gap * (0.8 + Math.random() * 0.4);
    }
    return { sh, s: made };
  };
  bots.hoops = {
    think: 1500,
    noCands: true,
    also: game => !!game.hv && canShootHoops(game, me),
    pick(game, choices, level, state) {
      if (!game.hv || !canShootHoops(game, me)) return null;
      const opponent = other(me),
        k = hoopRoundsDone(game, me),
        theirs = (hoopResults(game)[opponent] || [])[k];
      if (!theirs) return null;
      state.day = state.day || botEngine.next(level);
      const x = theirs.s * state.day * (0.96 + Math.random() * 0.08),
        want = Math.max(0, state.day < 1 ? Math.floor(x) : Math.ceil(x)),
        R = hoopBotRound(game, want);
      return {
        fn: async round => {
          if (!canShootHoops(round, me)) return;
          const mine = (hoopResults(round)[me] || []).concat([{ s: R.s, sh: R.sh }]),
            R2 = { ...hoopResults(round), [me]: mine },
            patch = { r: { [me]: mine }, live: { [me]: null } };
          if (R2.p1.length >= (round.nr || HOOP_VIEW.NR) && R2.p2.length >= (round.nr || HOOP_VIEW.NR)) {
            const a = hoopTotal({ r: R2 }, 'p1'),
              b = hoopTotal({ r: R2 }, 'p2');
            patch.status = 'done';
            patch.winner = a === b ? 'tie' : a > b ? 'p1' : 'p2';
          } else patch.turn = opponent;
          await upd(round, patch);
        },
      };
    },
  };
})();
