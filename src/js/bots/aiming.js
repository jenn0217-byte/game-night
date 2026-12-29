/*
 * bots, Mini Golf, Bowling, 8 Ball. The bot tries shots with each game's own physics (the same maths
 * that replays on your screen), picks a good one, then its hand wobbles: Easy a lot, Medium some,
 * Hard a little.
 */
(() => {
  const B = VB.B,
    gauss = () => {
      let u = 0,
        v = 0;
      while (!u) u = Math.random();
      while (!v) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  const WOB = { easy: 1, med: 0.5, hard: 0.22 };

  /* Mini Golf (v3 courses) */
  const GEO = {};
  const golfDist = hid => {
    if (GEO[hid]) return GEO[hid];
    const h = mgHole(hid),
      Q = mgGeo(h),
      S = 4,
      W = Q.cols * S,
      Hh = Q.rows * S,
      D = new Float32Array(W * Hh).fill(1e9),
      bad = new Set(['.', 'x', 'W']);
    const ok = new Uint8Array(W * Hh);
    for (let j = 0; j < Hh; j++)
      for (let i = 0; i < W; i++) ok[j * W + i] = bad.has(mgTile(Q, (i + 0.5) / S, (j + 0.5) / S)) ? 0 : 1;
    const ci = Math.min(W - 1, Math.floor(h.cup[0] * S)),
      cj = Math.min(Hh - 1, Math.floor(h.cup[1] * S)),
      q = [cj * W + ci];
    D[q[0]] = 0;
    while (q.length) {
      const k = q.shift(),
        i = k % W,
        j = (k / W) | 0;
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
        if (ii < 0 || jj < 0 || ii >= W || jj >= Hh) continue;
        const kk = jj * W + ii;
        if (!ok[kk]) continue;
        const nd = D[k] + c / S;
        if (nd < D[kk]) {
          D[kk] = nd;
          q.push(kk);
        }
      }
    }
    return (GEO[hid] = (x, y) => {
      const i = Math.floor(x * S),
        j = Math.floor(y * S),
        v = i >= 0 && j >= 0 && i < W && j < Hh ? D[j * W + i] : 1e9;
      return v < 1e8 ? v : Math.hypot(x - h.cup[0], y - h.cup[1]) * 2.5;
    });
  };
  const golfRun = (hid, from, vx, vy, ma, ph) => {
    const s = mgSim(hid, from, vx, vy, ma, ph);
    let k = 0;
    while (!s.done && k < 4000) {
      s.step(0.05);
      k++;
    }
    return s;
  };
  const golfState = g => {
    const D = mgDone(g, me),
      hid = g.holes[D],
      h = mgHole(hid),
      Q = mgGeo(h),
      run = mgRun(g, me);
    return {
      D,
      hid,
      run,
      from: run && run.pos ? run.pos.slice() : h.tee.slice(),
      ma: run && run.ma ? run.ma.slice() : Q.mills.map(m => +(+m.a0 || 0).toFixed(4)),
    };
  };
  const golfPlan = (g, lv) => {
    const S0 = golfState(g),
      dist = golfDist(S0.hid),
      ph = +((Date.now() / 1000) % 1000).toFixed(3);
    let best = null,
      bv = 1e9;
    const tryShot = (a, sp) => {
      const s = golfRun(S0.hid, S0.from, Math.cos(a) * sp, Math.sin(a) * sp, S0.ma, ph);
      const val = s.inCup ? -1 : s.splash ? 500 : dist(s.b.x, s.b.y);
      if (val < bv) {
        bv = val;
        best = { a, sp };
      }
    };
    for (let i = 0; i < 64; i++)
      for (const f of [0.13, 0.22, 0.34, 0.5, 0.7, 0.92]) tryShot((i / 64) * Math.PI * 2, f * MG.MAXV);
    if (best && bv > -1) {
      const a0 = best.a,
        p0 = best.sp;
      for (let da = -5; da <= 5; da++)
        for (const dp of [0.88, 0.94, 1, 1.06, 1.12]) tryShot(a0 + (da * Math.PI) / 192, Math.min(MG.MAXV, p0 * dp));
    }
    const w = WOB[lv] || 0.5;
    return {
      a: best.a + gauss() * 0.06 * w,
      sp: Math.max(0.3, Math.min(MG.MAXV, best.sp * (1 + gauss() * 0.13 * w))),
      ph,
    };
  };
  const golfPlanA = async (g, lv) => {
    const S0 = golfState(g),
      dist = golfDist(S0.hid),
      ph = +((Date.now() / 1000) % 1000).toFixed(3);
    let best = null,
      bv = 1e9,
      t = performance.now();
    const tryShot = async (a, sp) => {
      if (bv <= -1) return;
      const s = golfRun(S0.hid, S0.from, Math.cos(a) * sp, Math.sin(a) * sp, S0.ma, ph);
      const val = s.inCup ? -1 : s.splash ? 500 : dist(s.b.x, s.b.y);
      if (val < bv) {
        bv = val;
        best = { a, sp };
      }
      if (performance.now() - t > 14) {
        await new Promise(r => setTimeout(r, 0));
        t = performance.now();
      }
    };
    for (let i = 0; i < 48 && bv > -1; i++)
      for (const f of [0.13, 0.22, 0.34, 0.5, 0.7, 0.92]) await tryShot((i / 48) * Math.PI * 2, f * MG.MAXV);
    if (best && bv > -1) {
      const a0 = best.a,
        p0 = best.sp;
      for (let da = -5; da <= 5; da++)
        for (const dp of [0.88, 0.94, 1, 1.06, 1.12])
          await tryShot(a0 + (da * Math.PI) / 192, Math.min(MG.MAXV, p0 * dp));
    }
    const w = WOB[lv] || 0.5;
    return {
      a: best.a + gauss() * 0.06 * w,
      sp: Math.max(0.3, Math.min(MG.MAXV, best.sp * (1 + gauss() * 0.13 * w))),
      ph,
    };
  };
  B.golf = {
    think: 1600,
    noCands: true,
    pick(g, c, lv) {
      if (!g.gv || !mgCan(g, me)) return null;
      const PP = golfPlanA(g, lv);
      return {
        fn: async gg => {
          const P = await PP;
          if (!mgCan(gg, me)) return;
          const S0 = golfState(gg),
            vx = +(Math.cos(P.a) * P.sp).toFixed(4),
            vy = +(Math.sin(P.a) * P.sp).toFixed(4),
            from = S0.from.map(v => +(+v).toFixed(4)),
            ma = S0.ma,
            ph = P.ph,
            id = shotId(),
            hole = S0.D,
            run = S0.run || { n: 0, shots: [] },
            n = (run.n || 0) + 1,
            rk = 'r_' + me,
            s = golfRun(S0.hid, from, vx, vy, ma, ph);
          const pos = [+s.b.x.toFixed(4), +s.b.y.toFixed(4)],
            mills = s.mills.map(M => +(((M.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).toFixed(4)),
            shot = { id, from, vx, vy, ma, ph, v: 2 },
            shots = [...(run.shots || []), shot],
            o = other(me),
            N = mgN(gg);
          if (s.inCup || n >= MG.MAXN) {
            const mine = [...((gg.card || {})[me] || []), n],
              pl = { n, shots, pick: s.inCup ? 0 : 1 },
              D2 = hole + 1,
              O = mgDone(gg, o);
            const patch = {
              card: { [me]: mine },
              log: { [me]: { [hole]: pl } },
              [rk]: null,
              hole: Math.min(D2, O),
              turn: D2 <= O ? me : o,
            };
            if (gg.run && gg.run.by === me) patch.run = null;
            if (D2 >= N && O >= N) {
              const t = { card: { ...gg.card, [me]: mine } },
                x = mgTot(t, 'p1'),
                y = mgTot(t, 'p2');
              patch.status = 'done';
              patch.winner = x === y ? 'tie' : x < y ? 'p1' : 'p2';
            }
            await upd(gg, rplc(gg, patch, [rk, 'run']));
          } else await upd(gg, rplc(gg, { [rk]: { hole, n, pos, ma: mills, shots } }, [rk]));
        },
      };
    },
  };
  B.golf.plan = golfPlan;

  /* Bowling */
  const bowlKnock = (up, x, vx, vy, spin) => {
    const r = bowlRun(up, x, vx, vy, spin);
    return {
      r,
      k: up.reduce((a, b) => a + b, 0) - r.pins.map(q => (q.up && !q.moved ? 1 : 0)).reduce((a, b) => a + b, 0),
    };
  };
  const bowlPlan = (g, lv) => {
    const up = g.pins,
      key = (up || []).join('');
    const M = bowlPlan.m || (bowlPlan.m = {});
    if (M[key]) return M[key];
    const C = [];
    for (let x = 16; x <= 44; x += 4)
      for (const sp of [170, 200, 228])
        for (const spin of [-0.6, 0, 0.6])
          for (let tx = 22; tx <= 38; tx += 2) {
            const dx = (tx - x) * 0.5,
              dy = PINS[0][1] - 186,
              dl = Math.hypot(dx, dy),
              vx = (dx / dl) * sp,
              vy = (dy / dl) * sp;
            C.push({ x, vx, vy, spin, sp, v: bowlKnock(up, x, vx, vy, spin).k });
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
        v += bowlKnock(up, c.x, c.vx * ca - c.vy * sa, c.vx * sa + c.vy * ca, c.spin).k;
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
  B.bowl = {
    think: 1700,
    noCands: true,
    wait: g => {
      const cv = CV && CV.cur,
        st = cv && cv.st;
      return !!(st && (st.play || (st.queue && st.queue.length) || st.rest > 0));
    },
    pick(g, c, lv) {
      if (!g.pins) return null; // the 3D lane has players of its own
      const P = bowlPlan(g, lv);
      if (!P) return null;
      const w = WOB[lv] || 0.5,
        sp = Math.max(95, Math.min(230, P.sp + gauss() * 10 * w)),
        wob = (((0.4 + (0.8 * (sp - 95)) / 135) * Math.PI) / 180) * gauss() + gauss() * 0.03 * w,
        a0 = Math.atan2(P.vx, -P.vy) + wob,
        vx = Math.sin(a0) * sp,
        vy = -Math.cos(a0) * sp,
        x = Math.max(14, Math.min(46, P.x + gauss() * 2.5 * w)),
        spin = Math.max(-1, Math.min(1, P.spin + gauss() * 0.25 * w));
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          const before = gg.pins.slice(),
            id = shotId(),
            run = bowlRun(before, x, vx, vy, spin),
            after = run.pins.map(q => (q.up && !q.moved ? 1 : 0)),
            k = before.reduce((a, b) => a + b, 0) - after.reduce((a, b) => a + b, 0);
          const rolls = [...(gg.rolls[me] || []), k],
            pos = bowlPos(rolls, gg.n),
            prev = bowlPos(gg.rolls[me] || [], gg.n);
          const fm = bowlScore(rolls, gg.n).mk[prev.f] || [],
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
          const ls0 = gg.lastShot,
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
            const oDone = bowlPos(gg.rolls[other(me)] || [], gg.n).done;
            if (pos.done && oDone) {
              const a2 = bowlScore(rolls, gg.n).tot,
                b2 = bowlScore(gg.rolls[other(me)] || [], gg.n).tot;
              patch.status = 'done';
              patch.winner = a2 === b2 ? 'tie' : a2 > b2 ? me : other(me);
            } else patch.turn = oDone ? me : other(me);
          } else patch.pins = pos.fresh ? Array(10).fill(1) : after;
          await upd(gg, patch);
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
  const poolTargets = g => {
    const myG = (g.groups || {})[me],
      live = g.balls.filter(o => o.n && !o.in);
    const mine = myG ? live.filter(o => o.n !== 8 && ptype(o.n) === myG) : live.filter(o => o.n !== 8);
    return mine.length ? mine : live.filter(o => o.n === 8);
  };
  const poolPlan = (g, lv) => {
    const cue = g.balls.find(o => o.n === 0);
    if (!cue || cue.in) return null;
    const R = PL.r,
      C = [];
    for (const o of poolTargets(g))
      for (const [px, py] of POCKETS) {
        const ux = px - o.x,
          uy = py - o.y,
          ul = Math.hypot(ux, uy) || 1,
          gx = o.x - (ux / ul) * 2 * R,
          gy = o.y - (uy / ul) * 2 * R,
          cx = gx - cue.x,
          cy = gy - cue.y,
          cl = Math.hypot(cx, cy) || 1;
        const cut = (cx * ux + cy * uy) / (cl * ul);
        if (cut < 0.25) continue;
        C.push({ a: Math.atan2(cy, cx), e: cut * 2 - ul / 120 - cl / 200 });
      }
    C.sort((a, b) => b.e - a.e);
    const tries = C.slice(0, lv === 'easy' ? 4 : lv === 'med' ? 8 : 12);
    if (!tries.length) {
      const t = VB.pickR(poolTargets(g)) || g.balls.find(o => o.n && !o.in);
      if (!t) return null;
      tries.push({ a: Math.atan2(t.y - cue.y, t.x - cue.x) });
    }
    let best = null,
      bv = -1e9;
    for (const t of tries)
      for (const p of [0.38, 0.6]) {
        const s = poolRun(g.balls, t.a, p),
          P = poolResolve(g, s, g.balls);
        const v =
          P.status === 'done'
            ? P.winner === me
              ? 100
              : -100
            : (P.turn === me ? 10 + s.pk.length : P.hand ? -6 : 0) + Math.random() * 0.1;
        if (v > bv) {
          bv = v;
          best = { a: t.a, p };
        }
      }
    return best;
  };
  B.pool = {
    think: 1800,
    noCands: true,
    wait: g => {
      const cv = CV && CV.cur,
        st = cv && cv.st;
      return !!(st && (st.sim || st.pending));
    },
    pick(g, c, lv) {
      const P = poolPlan(g, lv);
      if (!P) return null;
      const w = WOB[lv] || 0.5,
        a = +(P.a + gauss() * 0.035 * w).toFixed(4),
        p = +Math.max(0.1, Math.min(1, P.p * (1 + gauss() * 0.1 * w))).toFixed(3);
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          const from = clone(gg.balls),
            id = shotId(),
            s = poolRun(from, a, p),
            patch = poolResolve(gg, s, from);
          patch.lastShot = { id, by: me, from, a, p };
          await upd(gg, patch);
        },
      };
    },
  };
})();

/* bots, Archery, Cup Pong, Hoops */
(() => {
  const B = VB.B,
    gauss = () => {
      let u = 0,
        v = 0;
      while (!u) u = Math.random();
      while (!v) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  const busyCV = () => {
    try {
      const cv = CV.cur,
        st = cv && cv.st;
      return !!(
        st &&
        (st.fly || st.land || st.rp || st.sim || st.play || st.busy || st.sink || (st.queue && st.queue.length))
      );
    } catch (_) {
      return false;
    }
  };

  /*
   * Archery: aims at the middle and reads the wind (Easy reads half of it, Medium most, Hard nearly
   * all), with a steady-hand spread per level
   */
  const ARL = { easy: { sd: 0.3, wind: 0.5 }, med: { sd: 0.19, wind: 0.8 }, hard: { sd: 0.115, wind: 0.94 } };
  B.archery = {
    think: 1500,
    noCands: true,
    wait: () => busyCV(),
    pick(g, c, lv) {
      const L = ARL[lv] || ARL.med;
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          const sets = clone(gg.sets || []),
            k = sets.length - 1,
            set = sets[k],
            i = (set[me] || []).length;
          if (i >= 3) return;
          const di = arDi(set.n),
            w = (set.w || [])[i] || { v: 0, a: 0 },
            drift = arDrift(w, di),
            left = 1 - L.wind;
          const x = +(gauss() * L.sd + Math.cos(w.a) * drift * left * (Math.random() < 0.5 ? 1 : 0.6)).toFixed(3),
            y = +(gauss() * L.sd + Math.sin(w.a) * drift * left * (Math.random() < 0.5 ? 1 : 0.6)).toFixed(3),
            sc = arScore(x, y);
          const shot = { id: shotId(), by: me, k, i, x, y, s: sc, w };
          set[me] = [...(set[me] || []), { x, y, s: sc }];
          const opp = other(me),
            pts = { ...(gg.pts || { p1: 0, p2: 0 }) };
          const patch = {
            sets,
            lastShot: shot,
            msg: `${nameOf(me)} shot ${sc === 10 ? 'a perfect 10' : sc ? 'a ' + sc : 'a miss'}`,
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
          await upd(gg, patch);
        },
      };
    },
  };

  /* Cup Pong: finds throws that sink a cup with the game's own ball flight, then its arm wobbles (Easy a lot, Hard a little) */
  const cpFind = cups => {
    const hits = [];
    for (let X = -44; X <= 44; X += 2)
      for (let d = CP.Z0 + 12; d <= CP.TL + 16; d += 1.5) {
        let s;
        try {
          s = cpSim(cups, X, d, 9);
        } catch (_) {
          continue;
        }
        let n = 0;
        while (!s.done && n++ < 4000) s.sub(1 / 240);
        if (s.made >= 0) hits.push({ X, d });
      }
    return hits;
  };
  const CPL = { easy: [7, 6], med: [3.6, 3], hard: [1.8, 1.5] };
  B.cup = {
    think: 1700,
    noCands: true,
    wait: g => {
      try {
        return !!G.cup.busy(g);
      } catch (_) {
        return false;
      }
    },
    pick(g, c, lv) {
      const cups = (g.cups || {})[other(me)] || cpRack(),
        H = cpFind(cups),
        L = CPL[lv] || CPL.med;
      const t = H.length ? H[Math.floor(Math.random() * H.length)] : { X: gauss() * 15, d: CP.Z0 + 40 };
      const X = +Math.max(-60, Math.min(60, t.X + gauss() * L[0])).toFixed(2),
        d = +Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, t.d + gauss() * L[1])).toFixed(1);
      return {
        fn: async gg => {
          if (gg.status !== 'active' || gg.turn !== me) return;
          const cups2 = (gg.cups || {})[other(me)] || cpRack(),
            shot = { id: shotId(), a: X, d, v: 9, from: cups2.slice() };
          const s = cpSim(cups2, X, d, 9);
          let n = 0;
          while (!s.done && n++ < 4000) s.sub(1 / 240);
          shot.mk = s.made >= 0 ? 1 : 0;
          shot.n = gg.throws != null ? gg.throws : 2;
          await G.cup.resolve(gg, shot, s);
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
  const hbMakes = (g, sh) => {
    try {
      const b = hbBall(sh, sh.t / 1000, me);
      for (let i = 0; i < 960; i++) {
        const ev = hbStep(b, 1 / 240, hbHX(g, sh.t / 1000 + b.t));
        if (ev === 'make' || b.made) return true;
        if (b.Y < -40) break;
      }
    } catch (e) {
      report(e);
    }
    return false;
  };
  const hbRound = (g, want) => {
    const sh = [];
    let t = 900,
      made = 0;
    const n = Math.max(want + 3, Math.round(26 + Math.random() * 6)),
      gap = Math.min(1700, (HB.T * 1000 - 1500) / n);
    while (t < HB.T * 1000 - 1200) {
      const x = Math.round((12 + Math.random() * 76 - 50) * 10) / 10,
        need = want - made,
        left = Math.max(1, Math.floor((HB.T * 1000 - 1200 - t) / gap)),
        go = Math.random() < need / left;
      let s = null;
      for (let k = 0; k < 14 && !s; k++) {
        const a =
            Math.round(
              (hbHX(g, (t + 1000) / 1000) +
                (go ? (Math.random() - 0.5) * 6 : (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 30))) *
                10,
            ) / 10,
          d = Math.round((HB.Dr + (go ? (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 40)) * 10) / 10;
        const c = { t: Math.round(t), x, a, d, T: 1 };
        if (hbMakes(g, c) === go) s = c;
      }
      if (!s) s = { t: Math.round(t), x, a: x + 40, d: HB.Dr - 60, T: 1 };
      if (hbMakes(g, s)) made++;
      sh.push(s);
      t += gap * (0.8 + Math.random() * 0.4);
    }
    return { sh, s: made };
  };
  B.hoops = {
    think: 1500,
    noCands: true,
    also: g => !!g.hv && hbCan(g, me),
    pick(g, c, lv, S) {
      if (!g.hv || !hbCan(g, me)) return null;
      const o = other(me),
        k = hbDone(g, me),
        theirs = (hbR(g)[o] || [])[k];
      if (!theirs) return null;
      S.day = S.day || VB.next(lv);
      const x = theirs.s * S.day * (0.96 + Math.random() * 0.08),
        want = Math.max(0, S.day < 1 ? Math.floor(x) : Math.ceil(x)),
        R = hbRound(g, want);
      return {
        fn: async gg => {
          if (!hbCan(gg, me)) return;
          const mine = (hbR(gg)[me] || []).concat([{ s: R.s, sh: R.sh }]),
            R2 = { ...hbR(gg), [me]: mine },
            patch = { r: { [me]: mine }, live: { [me]: null } };
          if (R2.p1.length >= (gg.nr || HB.NR) && R2.p2.length >= (gg.nr || HB.NR)) {
            const a = hbTot({ r: R2 }, 'p1'),
              b = hbTot({ r: R2 }, 'p2');
            patch.status = 'done';
            patch.winner = a === b ? 'tie' : a > b ? 'p1' : 'p2';
          } else patch.turn = o;
          await upd(gg, patch);
        },
      };
    },
  };
})();
