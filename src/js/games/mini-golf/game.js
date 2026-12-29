/* Mini Golf: the game */
/* camera: s = screen units per tile; (cx,cy) = world point drawn at (50, yc) */
function mgOver(Q, H) {
  return Math.min(MG.SMAXO, 93 / (Q.cols + 0.2), (0.6 * H) / (Q.rows + 0.2));
}
function mgCamTarget(st, Q, H) {
  const m = st.cam.mode;
  if (m === 'over') return { s: mgOver(Q, H), cx: Q.cols / 2, cy: Q.rows / 2, yc: 0.47 * H };
  const p = st.camBall || st.pos || [Q.cols / 2, Q.rows / 2];
  if (m === 'start') return { s: MG.SSTART, cx: p[0], cy: p[1], yc: 0.65 * H };
  /* rolling: x on the ball; y halfway between the ball and the middle of the course, at half height */
  return { s: MG.SCLOSE, cx: p[0], cy: (p[1] + Q.rows / 2) / 2, yc: 0.5 * H };
}
/* the canvas spec */
const MGCV = {
  W: 100,
  H: 186,
  init(cv, g) {
    cv.stMe = me;
    cv.st = {
      cam: { mode: 'over', s: 12, cx: 0, cy: 0, yc: 90, snap: true },
      queue: [],
      hole: g.hole || 0,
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
    this.plan(cv, g, true);
    if (!cv.mgPtr) {
      cv.mgPtr = true;
      this.bind(cv);
    }
  },
  /*
   * decide what this phone shows: a finished hole you have not watched (card + both balls), then your
   * next hole, else waiting / the result
   */
  plan(cv, g, first) {
    const st = cv.st;
    st.queue = [];
    const o = other(me),
      N = mgN(g),
      D = mgDone(g, me),
      O = mgDone(g, o),
      J = Math.min(D, O),
      sj = mgSeenJ(g);
    st.planO = O;
    if (g.status === 'active' && D >= N && O >= N) {
      const a = mgTot(g, 'p1'),
        b = mgTot(g, 'p2');
      upd(g, { status: 'done', winner: a === b ? 'tie' : a < b ? 'p1' : 'p2' });
    }
    const done = g.status === 'done' || (D >= N && O >= N);
    st.dispTot = mgDisp(g);
    for (let j = sj + 1; j < J; j++) st.queue.push({ k: 'intro', hole: j }, { k: 'jrep', hole: j });
    const unseen = st.queue.length > 0;
    if (done) st.queue.push({ k: 'result' });
    else if (mgCan(g, me)) st.queue.push({ k: 'intro', hole: D, play: true }, { k: 'play' });
    else st.queue.push({ k: 'wait' });
    if (first && !unseen && D > 0 && !(mgCan(g, me) && !done)) {
      // waiting or finished: the hole you just played, ball in the cup
      const h = Math.min(D, N) - 1;
      st.hole = h;
      st.pos = mgHole(g.holes[h]).cup.slice();
      st.sunkMe = true;
      st.flag = 0;
      st.cam.mode = 'over';
    }
    st.ph = null;
    this.next(cv, g);
  },
  next(cv, g) {
    const st = cv.st,
      it = st.queue.shift();
    st.ph = it || null;
    if (!it) return;
    const T = performance.now();
    if (it.k === 'intro') {
      st.prebuild = it.hole;
      st.hole = it.hole;
      st.intro = { t0: T, play: !!it.play };
      st.pos = null;
      st.sunkMe = false;
      st.flag = 1;
      st.dim = 0;
      st.dimTo = 0;
      st.mills = mgMills(g, it.hole);
      st.res = null;
      st.jrLast = null;
    } else if (it.k === 'jrep') {
      const j = it.hole,
        hid = g.holes[j],
        tee = mgHole(hid).tee;
      st.hole = j;
      st.pos = null;
      st.sim = null;
      st.sunkMe = false;
      st.flag = 1;
      st.mills = null;
      st.dimTo = 0;
      st.dispTot = { [me]: mgSum(g, me, j), [other(me)]: mgSum(g, other(me), j) };
      st.jr = {
        hole: j,
        hid,
        t0: T,
        L: [me, other(me)].map(p => {
          const pl = mgLog(g, p, j);
          return { p, pl, i: 0, tn: T, pos: tee.slice(), sim: null, done: !pl, gone: !pl, cup: false };
        }),
      };
      st.camBall = tee.slice();
      st.cam.mode = 'start';
    } else if (it.k === 'play') {
      st.jr = null;
      st.jrLast = null;
      st.dimTo = 0;
      const D = mgDone(g, me),
        run = mgRun(g, me);
      st.hole = D;
      st.pos = run ? run.pos.slice() : mgHole(g.holes[D]).tee.slice();
      st.camBall = st.pos;
      st.mills = mgMills(g, D);
      st.ring = !run || !run.n;
      st.ring0 = T;
      st.cam.mode = st.ring ? 'start' : 'over';
      st.flag = 1;
      st.sunkMe = false;
    } else if (it.k === 'wait') {
      st.wait = true;
      st.dimTo = 0;
    } else if (it.k === 'result') {
      st.res = { t0: T };
    }
  },
  /* end the joint replay (skip button or both balls finished) */
  jrEnd(cv, g) {
    const st = cv.st,
      jr = st.jr;
    if (!jr) return;
    mgSeenJSet(g, jr.hole);
    jr.L.forEach(L => {
      if (L.sim) {
        L.sim = null;
      }
      const sh = (L.pl && L.pl.shots) || [];
      if ((L.pl && L.i < sh.length) || !L.done) {
        L.cup = !!(L.pl && !L.pl.pick);
        L.gone = !!(L.pl && L.pl.pick) || !L.pl;
        L.done = true;
      }
    });
    st.flag = jr.L.some(L => L.cup) ? 0 : st.flag;
    st.jrLast = jr;
    st.jr = null;
    st.dispTot = mgDisp(g);
    this.next(cv, g);
  },
  bind(cv) {
    const el = cv.canvas;
    el.style.touchAction = 'none';
    const toU = e => {
      const r = cv.st.rect;
      return { x: (e.clientX - r.l) / r.s, y: (e.clientY - r.t) / r.s };
    };
    el.addEventListener(
      'pointerdown',
      e => {
        const st = cv.st,
          g = cur();
        if (!st || st.ptr != null || !g) return;
        e.preventDefault();
        const r = el.getBoundingClientRect();
        st.rect = { l: r.left, t: r.top, s: cv.s };
        const p = toU(e),
          H = MGCV.H;
        if (Math.hypot(p.x - 92.9, p.y - (H - 9.3)) < 7) {
          st.expand = !st.expand;
          return;
        }
        if (Math.hypot(p.x - 7.1, p.y - (H - 9.3)) < 7) {
          G.golf.act('golf-menu', null, g);
          return;
        }
        if (st.jr && !st.intro && performance.now() - st.jr.t0 > 900 && Math.hypot(p.x - 50, p.y - (H - 36.9)) < 8) {
          MGCV.jrEnd(cv, g);
          return;
        }
        if (
          !st.ph ||
          st.ph.k !== 'play' ||
          st.sim ||
          st.sink ||
          st.sent != null ||
          !mgCan(g, me) ||
          st.hole !== mgDone(g, me)
        )
          return;
        st.ptr = e.pointerId;
        st.gest = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch (e) {
          report(e);
        }
        st.aim = { x0: p.x, y0: p.y, x: p.x, y: p.y };
        st.ring = false;
        st.expand = false;
        st.cam.mode = 'over';
      },
      { passive: false },
    );
    el.addEventListener(
      'pointermove',
      e => {
        const st = cv.st;
        if (!st || st.ptr !== e.pointerId || !st.aim) return;
        e.preventDefault();
        const p = toU(e);
        st.aim.x = p.x;
        st.aim.y = p.y;
      },
      { passive: false },
    );
    const end = e => {
      const st = cv.st;
      if (!st || st.ptr !== e.pointerId) return;
      st.ptr = null;
      const a = st.aim;
      st.aim = null;
      if (a) {
        if (e.type === 'pointerup') {
          const p = toU(e);
          a.x = p.x;
          a.y = p.y;
        }
        MGCV.shoot(cv, a, cur());
      }
      st.gest = false;
      if (ui.needRender) {
        ui.needRender = false;
        render();
      }
      if (st.refit) {
        st.refit = false;
        const g2 = cur();
        if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  },
  aimVec(cv, a) {
    const st = cv.st,
      Q = mgGeo(mgHole(cur().holes[st.hole]));
    let dx = a.x0 - a.x,
      dy = a.y0 - a.y,
      L = Math.hypot(dx, dy);
    if (L > MG.DRAGMAX) {
      dx *= MG.DRAGMAX / L;
      dy *= MG.DRAGMAX / L;
      L = MG.DRAGMAX;
    }
    const so = mgOver(Q, MGCV.H);
    return { dx: dx / so, dy: dy / so, L: L / so, Ls: L };
  },
  shoot(cv, a, g) {
    const st = cv.st;
    if (!g || !mgCan(g, me) || st.hole !== mgDone(g, me) || !st.ph || st.ph.k !== 'play' || st.sim) return;
    const v = this.aimVec(cv, a);
    if (v.Ls < 2.2) return;
    const sp = Math.min(MG.MAXV, MG.VK * v.L),
      ux = v.dx / v.L,
      uy = v.dy / v.L,
      vx = +(ux * sp).toFixed(4),
      vy = +(uy * sp).toFixed(4),
      from = [+st.pos[0].toFixed(4), +st.pos[1].toFixed(4)],
      ma = (st.mills || []).map(x => +(+x).toFixed(4));
    const id = shotId(),
      hole = st.hole,
      run = mgRun(g, me) || { n: 0, shots: [] },
      n = (run.n || 0) + 1,
      rk = 'r_' + me;
    const ph = +((st.wc || 0) % 1000).toFixed(3);
    st.sim = mgSim(g.holes[hole], from, vx, vy, ma, ph);
    st.simBy = me;
    st.cam.mode = 'follow';
    st.dispTot[me] += 1;
    st.busy = true;
    st.onDone = async s => {
      const pos = [+s.b.x.toFixed(4), +s.b.y.toFixed(4)],
        mills = s.mills.map(M => +(((M.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).toFixed(4)),
        shot = { id, from, vx, vy, ma, ph, v: 2 };
      const shots = [...(run.shots || []), shot],
        gg = cur() || g,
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
        st.endT = performance.now();
        if (s.inCup) st.sentPending = true;
        else {
          st.busy = false;
          st.sent = 0;
        }
        await upd(gg, rplc(gg, patch, [rk, 'run']));
      } else {
        await upd(gg, rplc(gg, { [rk]: { hole, n, pos, ma: mills, shots } }, [rk]));
        st.busy = false;
      }
    };
  },
  /* test hook: aim with a world vector (tiles) */
  fire(dx, dy) {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g) return false;
    const st = cv.st,
      Q = mgGeo(mgHole(g.holes[st.hole])),
      so = mgOver(Q, MGCV.H);
    if (!st.ph || st.ph.k !== 'play' || st.sim || st.sink || st.sent != null || st.intro) return false;
    st.ring = false;
    this.shoot(cv, { x0: 0, y0: 0, x: -dx * so, y: -dy * so }, g);
    return true;
  },
  dbg() {
    const cv = CV.cur;
    if (!cv) return null;
    const st = cv.st,
      g = cur();
    return {
      hid: g && g.holes && g.holes[st.hole],
      mills: st.mills,
      busy: G.golf.busy(),
      ph: st.ph && st.ph.k,
      pos: st.pos,
      hole: st.hole,
      sim: !!st.sim,
      sink: !!st.sink,
      sent: st.sent,
      intro: !!st.intro,
      rp: !!st.rp,
      jr: !!st.jr,
      res: !!st.res,
      queue: (st.queue || []).map(q => q.k),
      wait: st.wait,
      disp: st.dispTot,
      ball: st.sim ? st.sim.pos() : st.pos,
      cam: st.cam,
      dim: st.dim,
      H: MGCV.H,
      s: cv.s,
    };
  },
  apply(cv, g) {
    /* a store update while nothing is animating: keep in step */
  },
  sync(cv, g) {
    const st = cv.st;
    if (cv.stMe !== me && !st.sim && !st.sink && st.ptr == null) {
      this.init(cv, g);
      return;
    }
    if (st.sim || st.sink || st.intro || st.sent != null || st.jr || st.sentPending || st.queue.length) return;
    /* the other phone finished a hole (or the game) while you wait: replan */
    if (st.ph && (st.ph.k === 'wait' || st.ph.k === 'result')) {
      const O = mgDone(g, other(me));
      if (O !== st.planO || (st.ph.k === 'wait' && (mgCan(g, me) || g.status === 'done'))) {
        st.wait = false;
        this.plan(cv, g, false);
      }
    }
  },
  step(cv, dt) {
    const st = cv.st,
      g = cur();
    if (!g || g.type !== 'golf' || !g.gv) return;
    const T = performance.now(),
      Q = mgGeo(mgHole(g.holes[st.hole]));
    st.t += dt;
    {
      const Ls = st.jr && st.jr.L.find(L => L.sim);
      if (st.sim) st.wc = st.sim.t0 + st.sim.t;
      else if (Ls) st.wc = Ls.sim.t0 + Ls.sim.t;
      else st.wc = (st.wc || 0) + dt;
    }
    st.dim += (st.dimTo - st.dim) * Math.min(1, dt / 0.12);
    if (st.intro) {
      const e = (T - st.intro.t0) / 1000;
      if (e > MG.INTRO + MG.XFADE) {
        st.intro = null;
        this.next(cv, g);
      }
    }
    if (st.sim) {
      st.sim.step(dt);
      st.camBall = st.sim.pos();
      st.mills = st.sim.mills.map(M => M.a);
      if (st.sim.splash && !st.fx) {
        st.fx = { t0: T, at: st.sim.splash };
      }
      if (st.sim.done) {
        const s = st.sim;
        st.sim = null;
        st.pos = [s.b.x, s.b.y];
        st.camBall = st.pos;
        if (s.inCup) {
          st.sink = { t0: T, by: st.simBy };
          st.pos = Q && mgHole(g.holes[st.hole]).cup.slice();
          st.camBall = st.pos;
          navigator.vibrate(25);
          gnFx('clunk');
          if (st.simBy === me) {
            gnImpact('light');
            gnConfetti(36);
          }
        } else st.cam.mode = st.rp ? 'follow' : 'over';
        const fn = st.onDone;
        st.onDone = null;
        if (fn) fn(s);
      }
    }
    if (st.sink) {
      const e = (T - st.sink.t0) / 1000;
      st.flag = Math.max(0, 1 - e / MG.SINKF);
      if (e > MG.SENTAT) {
        const by = st.sink.by;
        st.sink = null;
        st.sunkMe = by === me;
        if (st.rp) ((st.rp.t0 = T), (st.rp.after = true));
        else if (by === me) {
          st.busy = false;
          if (st.sentPending) {
            st.sentPending = false;
            st.sent = 0;
          }
        }
      }
    }
    /* SENT; if they have already played this hole, go straight on to the hole card and both balls */
    if (st.sent != null) {
      st.sent += dt;
      const gg = cur(),
        cont = gg && mgDone(gg, me) > st.hole && (gg.status === 'done' || mgDone(gg, other(me)) > st.hole);
      if (cont && st.sent > 0.8) {
        st.sent = null;
        st.wait = false;
        this.plan(cv, gg, false);
      } else if (!cont && st.sent > 1.45) {
        st.sent = null;
        st.wait = true;
        st.ph = { k: 'wait' };
      }
    }
    /* both balls replayed together, each player's strokes in order */
    if (st.jr && !st.intro) {
      const jr = st.jr;
      let all = true;
      for (const L of jr.L) {
        if (L.done) continue;
        all = false;
        if (L.sim) {
          L.sim.step(dt);
          if (L.sim.done) {
            const sm = L.sim;
            L.sim = null;
            if (sm.splash) st.fx = { t0: T, at: sm.splash };
            L.pos = [sm.b.x, sm.b.y];
            L.tn = T;
            if (sm.inCup) {
              L.cup = true;
              L.done = true;
              if (!jr.sunk) jr.sunk = T;
            }
          }
        } else {
          const sh = L.pl.shots || [];
          if (L.i < sh.length) {
            if ((T - L.tn) / 1000 > (L.i ? MG.GAP : 0.3)) {
              const x = sh[L.i++];
              L.pos = x.from.slice();
              L.sim = mgSim(jr.hid, x.from, x.vx, x.vy, x.ma, x.ph);
              st.dispTot[L.p] += 1;
              st.cam.mode = 'follow';
            }
          } else {
            if (L.pl.pick) {
              st.dispTot[L.p] += 1;
              L.gone = true;
            }
            L.done = true;
          }
        }
      }
      if (jr.sunk) st.flag = Math.max(0, 1 - (T - jr.sunk) / 1000 / MG.SINKF);
      const mv = jr.L.filter(L => L.sim).map(L => L.sim.pos()),
        pts = mv.length ? mv : jr.L.filter(L => !L.gone && !L.cup).map(L => L.pos);
      if (pts.length)
        st.camBall = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
      const Lm = jr.L.find(L => L.p === me && L.sim) || jr.L.find(L => L.sim);
      if (Lm) st.mills = Lm.sim.mills.map(M => M.a);
      if (all) {
        if (!jr.endT) jr.endT = T;
        if ((T - jr.endT) / 1000 > 0.6) this.jrEnd(cv, g);
      }
    }
    /* camera follows its target with a short lag (0.11 s) */
    {
      const H = MGCV.H,
        tg = mgCamTarget(st, Q, H),
        c = st.cam;
      if (st.expand && !st.aim && !st.sim)
        Object.assign(
          tg,
          c.mode === 'over'
            ? { s: MG.SCLOSE, cx: (st.pos || tg)[0] || tg.cx, cy: (st.pos || [0, tg.cy])[1], yc: 0.47 * H }
            : { s: mgOver(Q, H), cx: Q.cols / 2, cy: Q.rows / 2, yc: 0.47 * H },
        );
      if (c.snap) {
        c.s = tg.s;
        c.cx = tg.cx;
        c.cy = tg.cy;
        c.yc = tg.yc;
        c.snap = false;
      } else {
        const k = 1 - Math.exp(-dt / 0.11);
        c.s += (tg.s - c.s) * k;
        c.cx += (tg.cx - c.cx) * k;
        c.cy += (tg.cy - c.cy) * k;
        c.yc += (tg.yc - c.yc) * k;
      }
    }
  },
  draw(cv, c) {
    const st = cv.st,
      g = cur();
    if (!g || g.type !== 'golf' || !g.gv) return;
    const T = performance.now(),
      H = MGCV.H,
      h = mgHole(g.holes[st.hole]),
      Q = mgGeo(h),
      cam = st.cam,
      ps = cv.s * cv.dpr;
    MGC.s = ps;
    const uk = ps.toFixed(3);
    if (MGC.uiKey !== uk) {
      MGC.uiKey = uk;
      MGC.ui.clear();
    }
    /* floor: the hole's colour, a touch darker at the edges */
    const th = mgThOf(g),
      TT = MGTH[th],
      X = x => 50 + (x - cam.cx) * cam.s,
      Y = y => cam.yc + (y - cam.cy) * cam.s,
      s = cam.s;
    if (!mgFloorTheme(c, th, H, X, Y, s)) {
      const k = 'floor|' + h.id + '|' + H.toFixed(1),
        L = mgUi(k, 100, H, x => {
          const [r, gg, b] = h.floor,
            gr = x.createRadialGradient(50, H * 0.47, 10, 50, H * 0.47, Math.hypot(50, H * 0.55));
          gr.addColorStop(0, `rgb(${r + 2},${gg + 2},${b + 2})`);
          gr.addColorStop(1, `rgb(${r - 9},${gg - 11},${b - 12})`);
          x.fillStyle = gr;
          x.fillRect(0, 0, 100, H);
        });
      c.drawImage(L.cv, 0, 0, 100, H);
    }
    /* course image at the right density for the close camera */
    /* two course images: one at the close camera's density, one at the overview's; only the visible part is copied */
    {
      const hi = Math.min(220, Math.max(60, Math.round((MG.SCLOSE * ps) / 20) * 20)),
        so = mgOver(Q, H),
        lo = Math.max(40, Math.round((so * ps * 1.15) / 10) * 10),
        ppt = s <= so * 1.2 ? lo : hi,
        Ly = mgLayer(h, ppt, th);
      const x0 = X(-Ly.M),
        y0 = Y(-Ly.M),
        k = s / ppt,
        sx = Math.max(0, -x0 / k),
        sy = Math.max(0, -y0 / k),
        ex = Math.min(Ly.cv.width, (100 - x0) / k),
        ey = Math.min(Ly.cv.height, (H - y0) / k);
      if (ex > sx + 1 && ey > sy + 1)
        c.drawImage(Ly.cv, sx, sy, ex - sx, ey - sy, x0 + sx * k, y0 + sy * k, (ex - sx) * k, (ey - sy) * k);
    }
    mgDrawDyn(c, h, Q, st.wc || 0, X, Y, s, th, st, T);
    /* turnstiles */
    const mills = st.mills || Q.mills.map(m => m.a0);
    Q.mills.forEach((m, i) => {
      const a = mills[i] || 0,
        x = X(m.x),
        y = Y(m.y),
        TM = TT.mill,
        RB = ['#E8141B', '#FFD23F', '#2F6BD8', '#1FB35A'];
      for (const pass of [0, 1]) {
        c.save();
        c.translate(x + (pass ? 0 : 0.015 * s), y + (pass ? 0 : 0.035 * s));
        c.rotate(a);
        c.fillStyle = pass ? (TM && TM.arm) || '#fff' : 'rgba(0,0,0,.2)';
        for (let k = 0; k < 4; k++) {
          if (pass && TM && !TM.arm) c.fillStyle = RB[k];
          c.fillRect(MG.HUB * 0.6 * s, (-MG.ARMW / 2) * s, (MG.ARM - MG.HUB * 0.6) * s, MG.ARMW * s);
          c.rotate(Math.PI / 2);
        }
        c.fillStyle = pass ? (TM && TM.hub) || '#fff' : 'rgba(0,0,0,.2)';
        c.beginPath();
        c.arc(0, 0, MG.HUB * s, 0, 7);
        c.fill();
        c.restore();
      }
      circ(c, x, y, 0.057 * s, TM ? TM.mid : MG.GREEN);
    });
    /* balls: yours white, theirs grey */
    const ball = (x, y, p, a) => {
      const r = MG.R * s,
        grey = p !== me;
      c.save();
      if (a != null) c.globalAlpha = a;
      circ(c, x + 0.012 * s, y + 0.026 * s, r * 1.05, 'rgba(0,0,0,.26)');
      const gg = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      if (grey) {
        gg.addColorStop(0, '#B3B3B8');
        gg.addColorStop(0.75, '#8E8E94');
        gg.addColorStop(1, '#6E6E74');
      } else {
        gg.addColorStop(0, '#FFFFFF');
        gg.addColorStop(0.75, '#F2F2F4');
        gg.addColorStop(1, '#CDCED3');
      }
      c.fillStyle = gg;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.restore();
    };
    const sinking = st.sink;
    let bp = null,
      bby = null;
    if (st.sim) {
      bp = st.sim.pos();
      bby = st.simBy;
    } else if (st.pos) {
      bp = st.pos;
      bby = st.rp ? st.rp.pl.by : me;
    }
    /* the replay: both balls (or where they ended) */
    {
      const jr = st.jr || (st.jrLast && st.jrLast.hole === st.hole ? st.jrLast : null);
      if (jr && !(st.intro && !jr.done && st.jr)) {
        let cupBy = null;
        jr.L.forEach(L => {
          if (L.gone) return;
          if (L.cup) {
            if (!cupBy || L.p === me) cupBy = L.p;
            return;
          }
          const p = L.sim ? L.sim.pos() : L.pos;
          if (p) ball(X(p[0]), Y(p[1]), L.p);
        });
        if (cupBy) circ(c, X(h.cup[0]), Y(h.cup[1]), MG.R * 0.9 * s, cupBy === me ? '#E9E9EC' : '#8E8E94');
      }
    }
    if (bp && !st.jr && !(st.intro && !st.intro.play)) {
      const inCup = sinking || st.sunkMe || Math.hypot(bp[0] - h.cup[0], bp[1] - h.cup[1]) < 0.01;
      if (inCup) {
        circ(c, X(h.cup[0]), Y(h.cup[1]), MG.R * 0.9 * s, bby === me ? '#E9E9EC' : '#8E8E94');
      } else ball(X(bp[0]), Y(bp[1]), bby || me);
    }
    /* the flag: white pole, red pennant; it lifts out and fades when the ball drops */
    {
      const f = st.flag;
      if (f > 0.01) {
        const x = X(h.cup[0]),
          y = Y(h.cup[1]) - (1 - f) * 0.08 * s,
          pl = 0.46 * s;
        c.save();
        c.globalAlpha = f;
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(0,0,0,.25)';
        c.lineWidth = 0.03 * s;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y - pl);
        c.stroke();
        c.strokeStyle = '#FFFFFF';
        c.lineWidth = 0.022 * s;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y - pl);
        c.stroke();
        c.fillStyle = TT.flag || '#E8141B';
        c.beginPath();
        c.moveTo(x + 0.01 * s, y - pl);
        c.lineTo(x + 0.21 * s, y - pl + 0.055 * s);
        c.lineTo(x + 0.01 * s, y - pl + 0.11 * s);
        c.closePath();
        c.fill();
        c.restore();
      }
    }
    /* start ring around your ball until you touch */
    if (st.ring && st.pos && !st.intro && !st.jr) {
      const ph = Math.sin((((T - (st.ring0 || 0)) / 1000) * 2 * Math.PI) / 0.65 - Math.PI / 2);
      c.save();
      c.globalAlpha = 0.19 + 0.03 * ph;
      c.strokeStyle = '#fff';
      c.lineWidth = 0.025 * s;
      c.beginPath();
      c.arc(X(st.pos[0]), Y(st.pos[1]), (0.307 + 0.037 * ph) * s, 0, 7);
      c.stroke();
      c.restore();
    }
    /* aim: a dotted white line ahead of the ball, as long as your pull */
    if (st.aim && st.pos) {
      const v = this.aimVec(cv, st.aim);
      if (v.Ls > 1) {
        const bx = X(st.pos[0]),
          by = Y(st.pos[1]),
          ux = v.dx / v.L,
          uy = v.dy / v.L;
        c.fillStyle = '#FFFFFF';
        for (let k = 1; k <= 12; k++) {
          const d = ((v.L * k) / 12) * s;
          c.beginPath();
          c.arc(bx + ux * d, by + uy * d, 0.3, 0, 7);
          c.fill();
        }
      }
    }
    /* replay: the whole scene a little darker while you watch their hole */
    if (st.dim > 0.01) {
      c.fillStyle = `rgba(0,0,0,${(0.15 * st.dim).toFixed(3)})`;
      c.fillRect(0, 0, 100, H);
    }
    /* SENT, then the waiting box (both dim 15%) */
    const yW = 0.5 * H;
    if (st.sent != null) {
      const t = st.sent;
      c.fillStyle = `rgba(0,0,0,${0.15 * Math.min(1, t / 0.1)})`;
      c.fillRect(0, 0, 100, H);
      if (t < 1.3) {
        const L = mgSentBox(),
          k = Math.min(1, t / 0.15),
          sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
        c.save();
        c.translate(50, yW);
        c.scale(sc, sc);
        c.drawImage(L.cv, -13.7, -5.15, 27.4, 10.3);
        const cp = Math.max(0, Math.min(1, (t - 0.15) / 0.2));
        if (cp > 0) {
          c.beginPath();
          c.moveTo(3.9, 0.15);
          const p1 = [5.0, 1.25],
            p2 = [7.2, -1.3],
            l1 = Math.hypot(p1[0] - 3.9, p1[1] - 0.15),
            l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
            d = cp * (l1 + l2);
          if (d <= l1) c.lineTo(3.9 + ((p1[0] - 3.9) * d) / l1, 0.15 + ((p1[1] - 0.15) * d) / l1);
          else {
            c.lineTo(p1[0], p1[1]);
            const e = (d - l1) / l2;
            c.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
          }
          c.strokeStyle = '#fff';
          c.lineWidth = 0.75;
          c.lineCap = 'round';
          c.lineJoin = 'round';
          c.stroke();
        }
        c.restore();
      } else {
        const u = Math.min(1, (t - 1.3) / 0.15),
          e = 1 - Math.pow(1 - u, 3),
          w = 27.4 + (68.6 - 27.4) * e,
          hh = 10.3 + 0.1 * e;
        rrect(c, 50 - w / 2, yW - hh / 2, w, hh, 1.3);
        c.fillStyle = `rgba(0,0,0,${0.95 - 0.29 * e})`;
        c.fill();
      }
    } else if (st.wait && g.status === 'active') {
      c.fillStyle = 'rgba(0,0,0,.15)';
      c.fillRect(0, 0, 100, H);
      const L = mgBox('Waiting for opponent..');
      c.drawImage(L.cv, 50 - L.w / 2, yW - L.h / 2, L.w, L.h);
    }
    /* result: dim, then the box; the winner's avatar glows */
    let glow = null;
    if (st.res && g.status === 'done') {
      const e = (T - st.res.t0) / 1000,
        a = Math.min(1, e / 0.5);
      if (g.winner !== 'tie') glow = g.winner;
      const win = g.winner === me,
        L =
          g.winner === 'tie'
            ? mgResBox('It’s a tie!', '#010101', '#FFFFFF')
            : win
              ? mgResBox('You won!', '#FFD60A', '#111114')
              : mgResBox(nameOf(g.winner) + ' won!', '#010101', '#F23654');
      if (win) {
        // yellow glow along every edge: ~27% at the edge, 11% 13 units in, gone by 36
        [
          [0, 0, 36, 0],
          [100, 0, 64, 0],
          [0, 0, 0, 36],
          [0, H, 0, H - 36],
        ].forEach(([x0, y0, x1, y1]) => {
          const vg = c.createLinearGradient(x0, y0, x1, y1);
          vg.addColorStop(0, `rgba(255,214,10,${(0.27 * a).toFixed(3)})`);
          vg.addColorStop(0.36, `rgba(255,214,10,${(0.11 * a).toFixed(3)})`);
          vg.addColorStop(1, 'rgba(255,214,10,0)');
          c.fillStyle = vg;
          c.fillRect(
            Math.min(x0, x1),
            Math.min(y0, y1),
            Math.max(36, Math.abs(x1 - x0) || 100),
            Math.max(36, Math.abs(y1 - y0) || H),
          );
        });
      }
      if (e > 0.35) {
        const k = Math.min(1, (e - 0.35) / 0.25),
          sc = 0.3 + 0.7 * (1 - Math.pow(1 - k, 3));
        c.save();
        c.translate(50, yW);
        c.scale(sc, sc);
        c.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        c.restore();
      }
    }
    {
      if (
        st.pos &&
        st.ph &&
        st.ph.k === 'play' &&
        !st.sim &&
        !st.sink &&
        !st.aim &&
        !st.intro &&
        !st.jr &&
        st.sent == null &&
        mgCan(g, me) &&
        g.status === 'active'
      ) {
        const bx = X(st.pos[0]),
          by = Y(st.pos[1]) - MG.R * s - 2.2 - Math.abs(Math.sin(T / 280)) * 1.8;
        c.save();
        c.fillStyle = PCOL[me] || '#E875A5';
        c.strokeStyle = '#fff';
        c.lineWidth = 0.6;
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(bx - 2.2, by - 3);
        c.lineTo(bx + 2.2, by - 3);
        c.lineTo(bx, by);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
      mgPlate(c, g, st);
    }
    mgHud(c, g, st, glow);
    /* bottom: the prompt when you can putt, the zoom button, the menu */
    if (st.jr && !st.intro) {
      const e = (T - st.jr.t0) / 1000;
      if (e > 0.9) {
        const L = mgSkipBtn();
        c.save();
        c.globalAlpha = 0.42 * Math.min(1, (e - 0.9) / 0.2);
        c.drawImage(L.cv, 50 - 6.5, H - 36.9 - 6.5, 13, 13);
        c.restore();
      }
    }
    if (
      st.ph &&
      st.ph.k === 'play' &&
      !st.sim &&
      !st.sink &&
      st.sent == null &&
      !st.aim &&
      !st.intro &&
      mgCan(g, me) &&
      g.status === 'active' &&
      !st.busy
    ) {
      const L = mgPrompt();
      c.drawImage(L.cv, 50 - 22, H - 8.8 - 3, 44, 6);
    }
    if (!st.intro) {
      mgBtn(c, 92.9, H - 9.3, 'exp');
      mgBtn(c, 7.1, H - 9.3, 'menu');
    }
    if (st.prebuild != null && st.intro && T - st.intro.t0 > 120) {
      const hh = mgHole(g.holes[st.prebuild]),
        QQ = mgGeo(hh);
      st.prebuild = null;
      mgLayer(hh, Math.min(220, Math.max(60, Math.round((MG.SCLOSE * ps) / 20) * 20)), mgThOf(g));
      mgLayer(hh, Math.max(40, Math.round((mgOver(QQ, H) * ps * 1.15) / 10) * 10), mgThOf(g));
    }
    /* hole card: white screen with the flag and "Hole n/N", then it fades into the course */
    if (st.intro) {
      const e = (T - st.intro.t0) / 1000,
        a = e < MG.INTRO ? 1 : Math.max(0, 1 - (e - MG.INTRO) / MG.XFADE);
      if (a > 0) {
        c.save();
        c.globalAlpha = a;
        c.fillStyle = '#FFFFFF';
        c.fillRect(0, 0, 100, H);
        const L = mgIntroArt(st.hole + 1, mgN(g));
        c.drawImage(L.cv, 34.8, 0.5 * H - 7.9, 40, 16);
        {
          const hn = mgHole(g.holes[st.hole]).name;
          if (hn) {
            c.font = mgFont(3.4, 700);
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = '#555';
            c.fillText(hn, 50, 0.5 * H + 12);
          }
        }
        c.restore();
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
        const T = MGTH[k],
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
      th = MGTH[ui.opt.golfTh] ? ui.opt.golfTh : 'classic',
      holes = shuffle(mgPool(th).map(h => h.id)).slice(0, n);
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
  myMove: g => (g.gv ? mgCan(g, me) : g.status === 'active' && g.turn === me),
  busy() {
    const cv = CV.cur,
      st = cv && cv.st;
    return !!(
      st &&
      (st.sim ||
        st.sink ||
        st.busy ||
        st.intro ||
        st.sent != null ||
        st.jr ||
        st.sentPending ||
        (st.queue && st.queue.length))
    );
  },
  sub(g) {
    if (!g.gv) return GOLF1.sub(g);
    const N = mgN(g),
      d = mgDisp(g);
    return `Hole ${Math.min(mgDone(g, me) + 1, N)} of ${N} · You ${d[me]} · ${nameOf(other(me))} ${d[other(me)]}`;
  },
  view(g) {
    if (!g.gv) return GOLF1.view(g);
    return `<div class="cpstage mgstage"><div class="cvwrap mgwrap" id="cv-host"></div><p class="sr-only" role="status">${esc(this.sr(g))}</p>${g.status === 'done' ? `<div class="cpdone">${doneRow(g)}</div>` : ''}</div>`;
  },
  sr(g) {
    const N = mgN(g);
    if (g.status === 'done')
      return g.winner === 'tie' ? 'It’s a tie!' : g.winner === me ? 'You won!' : nameOf(g.winner) + ' won!';
    return `Hole ${Math.min(mgDone(g, me) + 1, N)} of ${N}. ${mgCan(g, me) ? 'Your turn. Pull back and release.' : 'Waiting for ' + nameOf(other(me)) + '.'}`;
  },
  after(g) {
    if (!g.gv) return GOLF1.after(g);
    mgFit(g);
    requestAnimationFrame(() => {
      const g2 = cur();
      if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
    });
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
    }, 120);
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'golf' && g2.gv) mgFit(g2);
    }, 450);
  },
  async act(a, t, g) {
    if (a === 'golf-start' || a === 'golf-again') return this.start();
    if (a === 'golf-n') {
      ui.opt.golfN = +(t && t.dataset.n) || 5;
      renderModal && renderModal();
      return;
    }
    if (a === 'golf-th') {
      ui.opt.golfTh = (t && t.dataset.th) || 'classic';
      renderModal && renderModal();
      return;
    }
    if (a === 'golf-menux') {
      document.querySelectorAll('.cpdim,.mgsheet').forEach(e => e.remove());
      return;
    }
    if (a === 'golf-menu') {
      const v = $('#view');
      if (!v || v.querySelector('.mgsheet')) return;
      const o = other(me);
      v.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="golf-menux"></div><div class="gp-sheet mgsheet"><h3>Mini Golf</h3><p class="sub">Pull back from anywhere and let go. Play each hole until the ball drops. When you have both finished a hole you watch both balls, then play the next one. You can be one hole ahead of ${esc(nameOf(o))}. Lowest total wins.</p>
        ${g && g.gv ? mgCardHtml(g) : ''}<button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(o))}</button>` : ''}<button class="btn ghost" data-act="golf-menux">Close</button></div>`,
      );
      return;
    }
    return GOLF1.act && GOLF1.act(a, t, g);
  },
};
Object.defineProperty(G.golf, 'cv', {
  get() {
    const g = cur();
    return g && g.type === 'golf' && !g.gv ? GOLF1.cv : MGCV;
  },
  configurable: true,
});
function mgCardHtml(g) {
  const N = mgN(g),
    c = g.card || {};
  return `<div class="mgcard"><table><tr><th>Hole</th>${Array.from({ length: N }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr>${[
    me,
    other(me),
  ]
    .map(p => {
      const k = p === me || g.status === 'done' ? N : mgSeenJ(g) + 1,
        d = g.status === 'done' ? { [p]: mgTot(g, p) } : mgDisp(g);
      return `<tr class="${p}"><th>${p === me ? 'You' : nm(p)}</th>${Array.from({ length: N }, (_, i) => `<td>${i < k ? ((c[p] || [])[i] ?? '') : ''}</td>`).join('')}<td><b>${d[p]}</b></td></tr>`;
    })
    .join('')}</table></div>`;
}
/* height in 100-wide units */
function mgFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap');
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  host.style.width = '';
  host.style.marginInline = '';
  const st = CV.cur && CV.cur.st;
  if (st && st.ptr != null) {
    st.refit = true;
    return;
  }
  const w = host.clientWidth || 340,
    vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9),
    stage = host.closest('.cpstage');
  const pad =
    (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
    (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
  if (stage) stage.style.marginBottom = -pad + 'px';
  const avail = vh - host.getBoundingClientRect().top,
    H = Math.max(120, Math.min(230, Math.floor((avail / w) * 100 * 4) / 4));
  if (Math.abs(H - MGCV.H) > 0.2 || !CV.cur || CV.cur.canvas.parentNode !== host) {
    MGCV.H = H;
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) cvMount(g, MGCV);
  }
}
