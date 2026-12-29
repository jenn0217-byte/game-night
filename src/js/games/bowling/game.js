/* Bowling: the game */
/* trailing strikes for DOUBLE / TURKEY */
function bowlRunX(rolls, N) {
  const s = bowlScore(rolls, N),
    flat = [].concat(...s.mk);
  let k = 0;
  for (let i = flat.length - 1; i >= 0 && flat[i] === 'X'; i--) k++;
  return k;
}
/* swipe -> speed/aim. Speed from the length plus the speed over the LAST ~80ms (a slow wind-up never weakens the roll). */
function bowlSwipeOf(pts, H) {
  if (!pts || pts.length < 2) return null;
  const a = pts[0],
    z = pts[pts.length - 1],
    dy = a.y - z.y;
  if (dy < 0.07 * H) return null;
  const t0 = z.t - 80;
  let j = pts.length - 1;
  while (j > 0 && pts[j].t > t0) j--;
  let p0 = pts[j];
  if (pts[j].t < t0 && j < pts.length - 1) {
    const q = pts[j + 1],
      f = (t0 - p0.t) / Math.max(1, q.t - p0.t);
    p0 = { x: p0.x + (q.x - p0.x) * f, y: p0.y + (q.y - p0.y) * f, t: t0 };
  }
  const dt = Math.max(0.016, (z.t - p0.t) / 1000),
    vf = Math.max(0, (p0.y - z.y) / dt) / H,
    L = dy / H,
    p = 0.5 * (L / 0.36) + 0.5 * (vf / 2.4);
  const sdx = z.x - a.x,
    sdy = z.y - a.y,
    sl = Math.hypot(sdx, sdy);
  let dev = 0;
  for (const q of pts) {
    const cr = (sdx * (q.y - a.y) - sdy * (q.x - a.x)) / sl;
    if (Math.abs(cr) > Math.abs(dev)) dev = cr;
  }
  const curve = dev / sl,
    spin = Math.abs(curve) < 0.05 ? 0 : Math.max(-1, Math.min(1, -curve * 4));
  return { p, L, v: vf, dur: (z.t - a.t) / 1000, spin, end: z };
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
  myMove: g => g.status === 'active' && g.turn === me,
  sub(g) {
    const p = bowlPos(g.rolls[me] || [], g.n),
      m = g.status === 'active' && g.turn === me && g.msg && g.lastShot && g.lastShot.by !== me ? ' · ' + g.msg : '';
    return (p.done ? 'You’re finished' : `Your frame ${p.f + 1} of ${g.n}`) + m;
  },
  view(g) {
    const N = g.n;
    const sheet = `<div class="scard"><table><tr><th></th>${Array.from({ length: N }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr>${P.map(
      p => {
        const s = bowlScore(g.rolls[p] || [], N);
        return `<tr class="${p}"><th>${nm(p)}</th>${Array.from({ length: N }, (_, i) => `<td><span class="mk">${(s.mk[i] || []).join(' ')}</span><br>${s.fr[i] ?? ''}</td>`).join('')}<td><b>${s.tot}</b></td></tr>`;
      },
    ).join('')}</table></div>`;
    G.bowl._sheet = sheet;
    return `<div class="cpstage bwstage"><div class="cvwrap bowlwrap" id="cv-host"></div><button class="cpmenu bwmenu" data-act="bowl-menu" aria-label="Menu"><i></i></button>${g.status === 'done' ? `<div class="cpdone">${doneRow(g)}</div>` : ''}</div>`;
  },
  after(g) {
    bowlFit(g);
  },
  cv: {
    W: 100,
    H: 175,
    init(cv, g) {
      this._cv = cv;
      cv.stMe = me;
      BW.H = this.H;
      const sn = bowlSeenGet(g.id),
        ls = g.lastShot,
        seen = ls && (ls.by === me || sn === ls.id || (sn == null && g.status !== 'active')) ? ls.id : sn;
      cv.st = {
        pins: g.pins.slice(),
        ballX: 30,
        seen,
        play: null,
        gest: null,
        queue: [],
        rest: 0,
        rot: 0,
        gid: g.id,
        pop: null,
        clock: 0,
        aim: 0,
        sent: null,
        resT: null,
        fitT: 0,
        prevR: [],
      };
      this.bind(cv);
    },
    /*
     * own pointer handling: capture on the canvas, no layout reads in the move, pointercancel
     * finishes with the last point, capture re-taken after a re-render
     */
    bind(cv) {
      if (cv.bwBound) return;
      cv.bwBound = true;
      const el = cv.canvas,
        self = this;
      let rect = null;
      const pt = (e, t) => ({
        x: (e.clientX - rect.left) / cv.s,
        y: (e.clientY - rect.top) / cv.s,
        t: t || e.timeStamp || performance.now(),
      });
      el.addEventListener(
        'pointerdown',
        e => {
          if (!e.isPrimary && cv.st.gest) return;
          e.preventDefault();
          rect = el.getBoundingClientRect();
          try {
            el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          self.onDown(cv, pt(e), cur(), e.pointerId);
        },
        { passive: false },
      );
      el.addEventListener(
        'pointermove',
        e => {
          const gs = cv.st.gest;
          if (!gs || e.pointerId !== gs.id) return;
          e.preventDefault();
          try {
            if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          let list = null;
          try {
            if (e.getCoalescedEvents) {
              list = e.getCoalescedEvents();
              if (!list || !list.length) list = null;
            }
          } catch (e) {
            report(e);
          }
          if (list) for (const q of list) self.onMove(cv, pt(q, q.timeStamp || e.timeStamp));
          else self.onMove(cv, pt(e));
        },
        { passive: false },
      );
      const end = e => {
        const gs = cv.st.gest;
        if (!gs || e.pointerId !== gs.id) return;
        if (e.type === 'pointerup' && rect && e.clientX + e.clientY > 0) self.onMove(cv, pt(e));
        self.onUp(cv, cur());
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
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
    sync(cv, g) {
      BW.H = this.H;
      if (cv.stMe !== me && !cv.st.play && !(cv.st.rest > 0)) this.init(cv, g);
      const st = cv.st,
        ls = g.lastShot;
      if (st.play || st.queue.length || st.rest > 0) return;
      if (ls && ls.id !== st.seen) {
        const prevSeen = st.seen;
        st.seen = ls.id;
        bowlSeenSet(g.id, ls.id);
        if (ls.by !== me) {
          if (ls.prev && ls.prev.id !== prevSeen) st.queue.push({ ...ls.prev, by: ls.by });
          st.queue.push(ls);
          this.next(cv);
          return;
        }
      }
      st.pins = g.pins.slice();
    },
    /* start playing a shot back: the physics is run to the end now, the screen follows a clock */
    begin(st, s, by) {
      const run = bowlRun(s.pins, s.x, s.vx, s.vy, s.spin),
        TR = 2.05;
      try {
        bwSnd.roll(TR, Math.hypot(s.vx, s.vy));
      } catch (e) {
        report(e);
      }
      const falls = {};
      let lastT = TR;
      for (const i in run.hit) {
        const h = run.hit[i],
          q = run.pins[i],
          t0 = TR + Math.max(0, h.t - run.tc) * 1.1;
        let ex = q.x,
          ey = q.y;
        const dx = ex - PINS[i][0],
          dy = ey - PINS[i][1],
          d = Math.hypot(dx, dy);
        if (d > 14) {
          ex = PINS[i][0] + (dx / d) * 14;
          ey = PINS[i][1] + (dy / d) * 14;
        }
        ex = Math.max(4, Math.min(56, ex));
        const out = ey < -2;
        ey = Math.max(out ? -7 : -2, Math.min(49, ey));
        const dir = Math.abs(h.vx) > 0.6 ? Math.sign(h.vx) : i % 2 ? 1 : -1;
        falls[i] = { t0, ex, ey, dir, out, sp: Math.hypot(h.vx, h.vy) };
        lastT = Math.max(lastT, t0 + (Math.hypot(h.vx, h.vy) > 170 ? 1.1 : 0.82));
      }
      st.play = {
        byP: by,
        run,
        t: 0,
        TR,
        falls,
        bx: s.x,
        by: 186,
        up: s.pins.slice(),
        popAt: Math.max(TR + 0.35, lastT + 0.05),
        ix: 0,
      };
      st.lying = null;
      st.simUp = s.pins.reduce((a, b) => a + b, 0);
      st.ballX = s.x;
      st.rot = 0;
    },
    next(cv) {
      const st = cv.st,
        s = st.queue.shift();
      if (!s) return;
      this.begin(st, s, s.by);
      st.onDone = run => {
        const left = run.pins.filter(q => q.up && !q.moved).length,
          k = st.simUp - left;
        st.pop = this.popFor(k, st.simUp === 10, left === 0, run.gutter, 0);
        if (st.queue.length) {
          st.rest = 1.1;
          st.pins = run.pins.map(q => (q.up && !q.moved ? 1 : 0));
          return;
        }
        st.rest = 0.9;
        st.restDone = () => {
          const gg = cur();
          if (gg && gg.id === st.gid) st.pins = gg.pins.slice();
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
        gnImpact('heavy');
        navigator.vibrate([30, 40, 60]);
      } else if (kind === 'spare') gnImpact('light');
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
    step(cv, dt) {
      const st = cv.st;
      st.clock += dt;
      if (st.pop) {
        st.pop.t += dt;
        if (st.pop.t > (st.pop.dur || 1.15)) st.pop = null;
      }
      if (st.sent != null) {
        st.sent += dt;
        if (st.sent > 1.45) st.sent = null;
      }
      st.fitT += dt;
      if (st.fitT > 0.5 && !st.gest) {
        st.fitT = 0;
        const vh = bwVH(),
          host = cv.canvas.parentNode,
          g = cur();
        if (host && g && g.type === 'bowl' && (st.vh !== vh || st.vw !== host.clientWidth)) {
          st.vh = vh;
          st.vw = host.clientWidth;
          bowlFit(g);
        }
      }
      if (st.rest > 0) {
        st.rest -= dt;
        if (st.rest <= 0) {
          st.rest = 0;
          st.lying = null;
          if (st.queue.length) this.next(cv);
          else {
            const f = st.restDone;
            st.restDone = null;
            if (f) f();
            const gg = cur();
            if (gg && gg.id === st.gid) this.sync(cv, gg);
          }
        }
      }
      const pl = st.play;
      if (pl) {
        if (pl.strk == null) {
          try {
            pl.strk = st.simUp === 10 && pl.run.pins.every(q => !q.up || q.moved);
          } catch (_) {
            pl.strk = false;
          }
        }
        // a strike: the moment the ball meets the pins plays in slow motion
        const slow = pl.strk && pl.t > pl.TR - 0.05 && pl.t < pl.TR + 0.35 ? 0.32 : 1;
        const t0 = pl.t;
        pl.t += dt * slow;
        try {
          bwSnd.tick(pl, t0, pl.t);
        } catch (e) {
          report(e);
        }
        const [bx, by, gone] = this.ballAt(pl, pl.t);
        if (pl.lastY != null) st.rot += Math.max(0, pl.lastY - by) * 0.2;
        pl.lastY = by;
        pl.bx = bx;
        pl.by = by;
        pl.gone = gone;
        if (pl.t >= pl.popAt) {
          st.lying = this.pinList(st)
            .filter(q => q.k > 0)
            .map(q => ({ ...q, moving: false }));
          st.play = null;
          if (st.onDone) st.onDone(pl.run);
        }
      }
    },
    live(cv, g) {
      const st = cv.st;
      return g && g.turn === me && g.status === 'active' && !st.play && !st.queue.length && !(st.rest > 0);
    },
    onDown(cv, p, g, id) {
      const st = cv.st;
      st.gest = null;
      if (!this.live(cv, g)) return;
      if (p.y < 0.42 * BW.H) return;
      st.gest = { id, pts: [p], mode: null, bx0: st.ballX };
    },
    onMove(cv, p) {
      const st = cv.st,
        gs = st.gest;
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
        const s = bwS(BW.BY);
        st.ballX = Math.max(14, Math.min(46, gs.bx0 + dx / (BW.A * s)));
        return;
      }
      const e = bwInv(p.x, Math.min(p.y, bwP(30, 150)[1]));
      st.aim = Math.atan2((e[0] - st.ballX) * 0.5, BW.BY - e[1]);
    },
    onUp(cv, g) {
      const st = cv.st,
        gs = st.gest;
      st.gest = null;
      if (!gs || !g || !this.live(cv, g)) return;
      if (gs.mode !== 'swipe') {
        st.aim = 0;
        return;
      }
      const sw = bowlSwipeOf(gs.pts, BW.H);
      if (!sw) {
        st.aim = 0;
        return;
      }
      const z = sw.end,
        e = bwInv(z.x, Math.min(z.y, bwP(30, 150)[1])),
        bx = st.ballX,
        dxl = (e[0] - bx) * 0.5,
        dyl = e[1] - BW.BY,
        dl = Math.hypot(dxl, dyl) || 1;
      const sp = Math.max(95, Math.min(230, 70 + 95 * sw.p)),
        wob =
          (((0.4 + (0.8 * (sp - 95)) / 135) * Math.PI) / 180) *
          Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) *
          Math.cos(2 * Math.PI * Math.random()),
        // release wobble: a fast throw is a little less accurate
        ca = Math.cos(wob),
        sa = Math.sin(wob),
        vx = ((dxl * ca - dyl * sa) / dl) * sp,
        vy = ((dxl * sa + dyl * ca) / dl) * sp,
        spin = sw.spin,
        x = bx,
        id = shotId(),
        before = g.pins.slice();
      st.aim = Math.atan2(vx, -vy);
      bowlHintDone();
      st.seen = id;
      bowlSeenSet(g.id, id);
      this.begin(st, { pins: before, x, vx, vy, spin }, me);
      st.lastIn = { p: sw.p, sp, spin, L: sw.L, v: sw.v, dur: sw.dur };

      st.onDone = run => {
        const after = run.pins.map(q => (q.up && !q.moved ? 1 : 0)),
          k = before.reduce((a2, b) => a2 + b, 0) - after.reduce((a2, b) => a2 + b, 0);
        const rolls = [...(g.rolls[me] || []), k],
          pos = bowlPos(rolls, g.n),
          prev = bowlPos(g.rolls[me] || [], g.n);
        const fm = bowlScore(rolls, g.n).mk[prev.f] || [],
          fresh = before.every(v => v),
          strike = k === 10 && fresh && fm[fm.length - 1] === 'X',
          clear = after.every(v => !v);
        st.pop = this.popFor(k, strike, clear, run.gutter, strike ? bowlRunX(rolls, g.n) : 0);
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
        const ls0 = g.lastShot,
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
          const oDone = bowlPos(g.rolls[other(me)] || [], g.n).done;
          if (pos.done && oDone) {
            const a2 = bowlScore(rolls, g.n).tot,
              b2 = bowlScore(g.rolls[other(me)] || [], g.n).tot;
            patch.status = 'done';
            patch.winner = a2 === b2 ? 'tie' : a2 > b2 ? me : other(me);
          } else {
            patch.turn = oDone ? me : other(me);
            handoff = patch.turn !== me;
          }
        } else patch.pins = pos.fresh ? Array(10).fill(1) : after;
        st.rest = 1;
        st.pins = run.pins.map(q => (q.up && !q.moved ? 1 : 0));
        const np = patch.pins.slice();
        st.restDone = () => {
          st.pins = np;
          if (handoff) st.sent = 0;
        };
        upd(g, patch);
      };
    },
    /* score strip, cached by content */
    strip(cv, g, st) {
      const N = g.n,
        key = [N, g.turn, g.status, JSON.stringify(g.rolls), me, Math.round(100 * cv.s * cv.dpr)].join('|');
      if (st.stripKey === key) return false;
      st.stripKey = key;
      const rowH = 5.8,
        wp = Math.round(100 * cv.s * cv.dpr),
        [cvS, c] = bwLayer(wp, Math.round(12.4 * cv.s * cv.dpr), 100);
      st.strip = cvS;
      if (!c) return true;
      const curP = g.turn,
        pos = bowlPos(g.rolls[curP] || [], N),
        y0 = 0.3,
        nameW = 11,
        totW = 8,
        cw = (100 - nameW - totW - 1) / N;
      c.fillStyle = '#0D0B12';
      c.fillRect(0, 0, 100, rowH * 2 + 0.9);
      c.fillStyle = 'rgba(255,255,255,.12)';
      c.fillRect(0, rowH * 2 + 0.6, 100, 0.3);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      P.forEach((p, ri) => {
        const y = y0 + ri * rowH,
          s = bowlScore(g.rolls[p] || [], N),
          on = g.status === 'active' && g.turn === p;
        circ(c, 5.5, y + rowH / 2, 2.4, PCOL[p]);
        if (on) {
          c.strokeStyle = '#FFD60A';
          c.lineWidth = 0.45;
          c.beginPath();
          c.arc(5.5, y + rowH / 2, 2.85, 0, 7);
          c.stroke();
        }
        if (!CH.drawHead(c, p, 5.5, y + rowH / 2, 2.25)) {
          c.fillStyle = '#fff';
          c.font = `900 ${p === me ? 1.7 : 2.6}px Nunito,"Arial Black",sans-serif`;
          c.fillText(p === me ? 'YOU' : nameOf(p).charAt(0).toUpperCase(), 5.5, y + rowH / 2 + 0.1);
        }
        for (let f = 0; f < N; f++) {
          const x = nameW + f * cw,
            act = on && !pos.done && pos.f === f;
          c.fillStyle = act ? '#3A3216' : '#1C1924';
          c.fillRect(x + 0.2, y + 0.25, cw - 0.4, rowH - 0.5);
          if (act) {
            c.strokeStyle = '#FFD60A';
            c.lineWidth = 0.3;
            c.strokeRect(x + 0.35, y + 0.4, cw - 0.7, rowH - 0.8);
          }
          const mk = s.mk[f] || [],
            bw2 = Math.min(2.6, (cw - 0.6) / 3);
          c.font = `900 ${N > 5 ? 2.1 : 2.4}px Nunito,"Arial Black",sans-serif`;
          mk.forEach((m, j) => {
            const mx = x + cw - 0.4 - (mk.length - j) * bw2 + bw2 / 2;
            c.fillStyle = m === 'X' ? '#FF4D5E' : m === '/' ? '#4CD964' : '#fff';
            c.fillText(m, mx, y + 1.7);
          });
          if (ri === 0) {
            c.fillStyle = 'rgba(255,255,255,.35)';
            c.font = '800 1.5px Nunito,sans-serif';
            c.fillText(String(f + 1), x + 1.1, y + 1.2);
          }
          if (s.fr[f] != null) {
            c.fillStyle = '#fff';
            c.font = `900 ${N > 5 ? 2.3 : 2.6}px Nunito,"Arial Black",sans-serif`;
            c.fillText(String(s.fr[f]), x + cw / 2, y + 4.1);
          }
        }
        const tx = 100 - totW - 0.5;
        c.fillStyle = '#2A2340';
        c.fillRect(tx, y + 0.25, totW, rowH - 0.5);
        c.fillStyle = on ? '#FFD60A' : '#fff';
        c.font = '900 2.7px Nunito,"Arial Black",sans-serif';
        c.fillText(String(s.tot), tx + totW / 2, y + rowH / 2 + 0.15);
      });
      return true;
    },
    /*
     * the pins as drawn this frame: standing, tumbling (one 0.4s ease-in tilt plus a short slide),
     * lying, or gone into the pit
     */
    pinList(st) {
      const list = [],
        pl = st.play;
      if (pl) {
        for (const q of pl.run.pins) {
          if (!q.up) continue;
          const f = pl.falls[q.i];
          if (!f) {
            let wb = 0,
              mvw = false;
            for (const j in pl.falls) {
              const f2 = pl.falls[j],
                T2 = pl.t - f2.t0 - 0.05,
                d = Math.hypot(PINS[q.i][0] - PINS[j][0], PINS[q.i][1] - PINS[j][1]);
              if (d < 11 && T2 > 0 && T2 < 1) {
                wb +=
                  0.13 *
                  (1 - d / 11) *
                  Math.sin(T2 * 19) *
                  Math.exp(-T2 * 4.5) *
                  (Math.sign(PINS[q.i][0] - PINS[j][0]) || 1);
                mvw = true;
              }
            }
            list.push({ x: PINS[q.i][0], y: PINS[q.i][1], tilt: wb, a: 1, k: 0, moving: mvw });
            continue;
          }
          const T = pl.t - f.t0,
            sp = f.sp || 100,
            fly = sp > 170,
            soft = sp <= 60,
            LY = 1.42;
          if (T < 0) {
            list.push({ x: PINS[q.i][0], y: PINS[q.i][1], tilt: 0, a: 1, k: 0, moving: true });
            continue;
          }
          const dur = fly ? 0.75 : soft ? 0.62 : 0.42,
            us = Math.max(0, Math.min(1, T / (fly ? 0.75 : 0.6))),
            e = fly ? us : bwEase(us),
            x = PINS[q.i][0] + (f.ex - PINS[q.i][0]) * e,
            y = PINS[q.i][1] + (f.ey - PINS[q.i][1]) * e;
          let tilt,
            h = 0,
            k;
          const Tb = T - dur,
            bo = Tb > 0 && Tb < 0.32 ? Math.sin((Tb / 0.32) * Math.PI) * (1 - Tb / 0.32) : 0;
          if (fly) {
            const u = Math.min(1, T / dur),
              turns = (sp > 235 ? 2 : 1) * Math.PI * 2;
            tilt = f.dir * (LY + turns) * bwEase(u) + f.dir * 0.18 * bo;
            h = Math.sin(Math.PI * u) * (7 + Math.min(10, (sp - 170) * 0.1)) + Math.abs(bo) * 2.4;
            k = u < 1 ? 0.3 + 0.7 * u * u : 1;
          } else if (soft) {
            const tw = 0.2,
              u = Math.max(0, Math.min(1, (T - tw) / (dur - tw)));
            tilt = T < tw ? f.dir * 0.13 * Math.sin((T / tw) * Math.PI * 1.5) : f.dir * LY * u * u;
            tilt -= f.dir * 0.16 * bo;
            h = Math.abs(bo) * 0.8;
            k = u;
          } else {
            const u = Math.min(1, T / dur);
            tilt = f.dir * LY * u * u - f.dir * 0.2 * bo + f.dir * 0.55 * bwEase(Math.max(0, Math.min(1, Tb / 0.5)));
            h = Math.abs(bo) * 1.6;
            k = u;
          }
          const a = f.out ? Math.max(0, 1 - Math.max(0, us - 0.5) * 2) : 1;
          if (a <= 0) continue;
          list.push({ x, y: Math.max(-7, y), tilt, h, a, k, moving: T < dur + 0.55 || us < 1 });
        }
      } else {
        PINS.forEach((p, i) => {
          if (st.pins[i]) list.push({ x: p[0], y: p[1], tilt: 0, a: 1, k: 0, moving: false });
        });
        if (st.lying) for (const q of st.lying) list.push(q);
      }
      return list;
    },
    pinRect(q) {
      const p = bwP(q.x, q.y),
        sc = BW.A * p[2],
        w = (q.tilt ? 17 : 4) * sc,
        up = (20 + (q.h || 0)) * sc;
      return [p[0] - w, p[1] - up, 2 * w, up + 12 * sc];
    },
    draw(cv, c) {
      const st = cv.st,
        g = cur(),
        H = this.H;
      if (!g || g.type !== 'bowl') return;
      BW.H = H;
      const wp = Math.round(100 * cv.s * cv.dpr),
        A = BW.A,
        k = wp / 100;
      let full = false;
      if (!st.bg || st.bgW !== wp || st.bgH !== H) {
        st.bg = bowlScene(wp, Math.round(H * cv.s * cv.dpr));
        st.bgW = wp;
        st.bgH = H;
        full = true;
      }
      if (st.cw !== cv.canvas.width || st.ch !== cv.canvas.height) {
        st.cw = cv.canvas.width;
        st.ch = cv.canvas.height;
        full = true;
      }
      const live = this.live(cv, g),
        pl = st.play,
        list = this.pinList(st);
      const bx = pl ? pl.bx : st.ballX,
        by = pl ? pl.by : BW.BY,
        showBall = (pl && !pl.gone && by > -8) || live,
        gut = pl && pl.run.gutter && by < 170;
      const _bp = pl ? pl.byP : me,
        _b3 = window.wornGlove3d && wornGlove3d(_bp, 'bowl');
      const ballCol =
        _b3 && playerItemPicture(_bp, 'bowl', itemSpin.bowl)
          ? ['3d', _b3.id, _b3.c, _b3.f].join('|')
          : (PCOL[_bp] || '#333') + (window.wornGlove ? wornGlove(_bp, 'bowl') : '');
      const bp = bwP(bx, by, 0),
        br = 4.2 * A * bp[2],
        bcy = bp[1] - br * (gut ? 0.55 : 1);
      /* 1. dirty boxes */
      const RS = [],
        add = (x, y, w, h) => {
          RS.push([x, y, x + w, y + h]);
        };
      const ballBox = [bp[0] - br * 1.3, bcy - br * 1.1, br * 2.6, br * 2.1 + (bp[1] - bcy) + br * 1.6];
      const bkey = showBall ? [bx.toFixed(2), by.toFixed(1), st.rot.toFixed(2)].join() : 'off';
      if (bkey !== st.bkey) {
        st.bkey = bkey;
        add(...ballBox);
      }
      const pinsKey = pl ? 'play' : st.pins.join('') + (st.lying ? 'L' + st.lying.length : '');
      if (pinsKey !== 'play' && pinsKey !== st.pinsKey) {
        const a = bwP(2, 52),
          b = bwP(58, -8, 17);
        add(a[0], b[1], b[0] - a[0], a[1] - b[1] + 2);
      }
      st.pinsKey = pinsKey;
      for (const q of list) if (q.moving) add(...this.pinRect(q));
      let arrowR = null;
      if (live) {
        const ang = st.aim || 0,
          pts = [
            [0, -1.1],
            [46, -1.1],
            [46, -3.2],
            [56, 0],
            [46, 3.2],
            [46, 1.1],
            [0, 1.1],
          ].map(([u, w]) =>
            bwP(bx + Math.sin(ang) * (u + 8) + Math.cos(ang) * w, BW.BY - Math.cos(ang) * (u + 8) + Math.sin(ang) * w),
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
        st.arrowPts = pts;
        const akey = [bx.toFixed(2), ang.toFixed(3)].join();
        if (akey !== st.akey) {
          st.akey = akey;
          if (st.arrowR) add(...st.arrowR);
          add(...arrowR);
        }
      } else if (st.arrowR) {
        add(...st.arrowR);
        st.akey = '';
      }
      st.arrowR = arrowR;
      if (st.pop || st.hadPop) {
        st.hadPop = !!st.pop;
        add(8, 0.3 * H, 84, 0.3 * H);
      }
      if (this.strip(cv, g, st)) add(0, 0, 100, 12.6);
      const caps = [];
      let ov = null;
      if (g.status === 'done' && !pl && !st.pop && !(st.rest > 0) && !st.queue.length) {
        if (st.resT == null) st.resT = st.clock;
        ov = { k: 'res', t: st.clock - st.resT, w: g.winner === me ? 'win' : g.winner === 'tie' ? 'tie' : 'lose' };
      } else if (st.sent != null) ov = { k: 'sent', t: st.sent };
      else if (g.status === 'active' && g.turn !== me && !pl && !st.queue.length && !(st.rest > 0)) ov = { k: 'wait' };
      const anim = ov && (ov.k === 'sent' || (ov.k === 'res' && ov.t < 0.7));
      const ovKey = ov ? ov.k : '';
      if (anim || ovKey !== st.ovKey) {
        st.ovKey = ovKey;
        full = true;
      }
      if (st.ovKey && RS.length) full = true;
      if ((st.pop && st.pop.kind) || st.hadKind) {
        full = true;
        st.hadKind = !!(st.pop && st.pop.kind);
      }
      const prev = st.prevR || [];
      st.prevR = RS.map(r => r.slice());
      let boxes = full
        ? [[0, 0, 100, H]]
        : RS.concat(prev)
            .map(r => [
              Math.max(0, r[0] - 0.6),
              Math.max(0, r[1] - 0.6),
              Math.min(100, r[2] + 0.6),
              Math.min(H, r[3] + 0.6),
            ])
            .filter(r => r[2] > r[0] && r[3] > r[1]);
      for (let merged = true; merged && boxes.length > 1;) {
        merged = false;
        outer: for (let i = 0; i < boxes.length; i++)
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i],
              b = boxes[j];
            if (a[0] < b[2] + 1 && b[0] < a[2] + 1 && a[1] < b[3] + 1 && b[1] < a[3] + 1) {
              boxes[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
              boxes.splice(j, 1);
              merged = true;
              break outer;
            }
          }
      }
      if (!boxes.length) return;
      /* 2. redraw inside each box */
      const L0 = bwP(10, -2),
        L1 = bwP(50, -2),
        R0 = bwP(10, 200),
        R1 = bwP(50, 200);
      for (const D of boxes) {
        c.save();
        c.beginPath();
        c.rect(D[0], D[1], D[2] - D[0], D[3] - D[1]);
        c.clip();
        c.drawImage(
          st.bg,
          D[0] * k,
          D[1] * k,
          (D[2] - D[0]) * k,
          (D[3] - D[1]) * k,
          D[0],
          D[1],
          D[2] - D[0],
          D[3] - D[1],
        );
        /* reflections on the lane */
        c.save();
        c.beginPath();
        c.moveTo(L0[0], L0[1]);
        c.lineTo(L1[0], L1[1]);
        c.lineTo(R1[0], R1[1]);
        c.lineTo(R0[0], R0[1]);
        c.closePath();
        c.clip();
        for (const q of list) {
          const p = bwP(q.x, q.y);
          if (p[1] + 14 * A * p[2] < D[1] || p[1] > D[3]) continue;
          bowlPinRefl(c, p[0], p[1], A * p[2], q.tilt, q.a, q.k);
        }
        if (showBall && !gut && bp[1] < D[3]) {
          c.save();
          c.translate(bp[0], 2 * bp[1] - bcy);
          c.rotate(-st.rot);
          c.drawImage(bowlBallSprite(ballCol, true), -br, -br, 2 * br, 2 * br);
          c.restore();
        }
        /* aim arrow */
        if (live && st.arrowPts && arrowR && arrowR[1] < D[3] && arrowR[1] + arrowR[3] > D[1]) {
          const pts = st.arrowPts;
          c.beginPath();
          pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.closePath();
          c.fillStyle = 'rgba(235,30,40,.72)';
          c.fill();
          c.strokeStyle = 'rgba(255,255,255,.8)';
          c.lineWidth = 0.4;
          c.stroke();
        }
        c.restore();
        if (showBall) {
          c.fillStyle = 'rgba(0,0,0,.35)';
          c.beginPath();
          c.ellipse(bp[0], bp[1], br * 0.95, br * 0.28, 0, 0, 7);
          c.fill();
        }
        list.sort((a, b) => a.y - b.y);
        let drawn = !showBall;
        for (const q of list) {
          if (!drawn && q.y > by) {
            bowlBallS(c, bp[0], bcy, br, ballCol, st.rot);
            drawn = true;
          }
          const p = bwP(q.x, q.y);
          if (p[1] + 2 < D[1] || p[1] - 18 * A * p[2] > D[3]) continue;
          c.fillStyle = `rgba(0,0,0,${0.3 * q.a})`;
          c.beginPath();
          c.ellipse(p[0] + 0.2, p[1], 2.2 * A * p[2], 0.6 * A * p[2], 0, 0, 7);
          c.fill();
          bowlPinS(c, p[0], p[1] - (q.h || 0) * A * p[2], A * p[2], q.tilt, q.a, q.k);
        }
        if (!drawn) bowlBallS(c, bp[0], bcy, br, ballCol, st.rot);
        if (D[1] < 12.6 && st.strip) c.drawImage(st.strip, 0, 0, 100, 12.4);
        /* capsules */
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const cap = (txt, y, bg, fg, big) => {
          c.font = `900 ${big ? 5.4 : 3.2}px Nunito,"Arial Black",sans-serif`;
          const w = c.measureText(txt).width + (big ? 10 : 7),
            hh = big ? 9.5 : 6;
          c.fillStyle = 'rgba(0,0,0,.25)';
          rrect(c, 50 - w / 2, y - hh / 2 + 0.7, w, hh, hh / 2);
          c.fill();
          rrect(c, 50 - w / 2, y - hh / 2, w, hh, hh / 2);
          c.fillStyle = bg;
          c.fill();
          c.fillStyle = fg;
          c.fillText(txt, 50, y + 0.3);
        };
        for (const x of caps) cap(...x);
        /* comic popup: scales in 0.25s, holds, fades */
        if (st.pop && st.pop.kind) bowlCelebrate(c, H, st.pop);
        else if (st.pop) {
          const t = st.pop.t,
            ein = Math.min(1, t / 0.25),
            sc = 0.5 + 0.5 * bwEase(ein),
            a = Math.min(1, (1.15 - t) / 0.3);
          c.save();
          c.globalAlpha = Math.max(0, a);
          c.translate(50, 0.45 * H);
          c.rotate(-0.08);
          c.scale(sc, sc);
          const big = st.pop.big || /GUTTER/.test(st.pop.txt);
          let fs = big ? 11 : 8;
          c.font = `900 ${fs}px Nunito,"Arial Black",sans-serif`;
          let tw = c.measureText(st.pop.txt).width;
          if (tw > 62) {
            fs *= 62 / tw;
            c.font = `900 ${fs}px Nunito,"Arial Black",sans-serif`;
            tw = 62;
          }
          if (big) {
            c.beginPath();
            const R = tw * 0.6 + 5,
              n = 18;
            for (let i = 0; i < n * 2; i++) {
              const r = i % 2 ? R * 0.78 : R,
                an = (i * Math.PI) / n;
              c.lineTo(Math.cos(an) * r, Math.sin(an) * r * 0.48);
            }
            c.closePath();
            c.fillStyle = 'rgba(255,255,255,.92)';
            c.fill();
            c.lineWidth = 0.6;
            c.strokeStyle = '#111';
            c.stroke();
          }
          c.lineJoin = 'round';
          c.lineWidth = big ? 2.6 : 2;
          c.strokeStyle = '#14081E';
          c.strokeText(st.pop.txt, 0, 0.6);
          c.fillStyle = st.pop.col;
          c.fillText(st.pop.txt, 0, 0);
          c.restore();
        }
        bwOverlay(c, H, ov);
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        c.restore();
      }
    },
  },
  _fn: { bowlRun, bowlSwipeOf },
  async act(a, t, g) {
    if (a === 'bowl-start') return this.start();
    if (a === 'bowl-again' && g) return this.start(g.n);
    if (a === 'bowl-menux') {
      document.querySelectorAll('.cpdim,.bwsheet').forEach(e => e.remove());
      return;
    }
    if (a === 'bowl-menu') {
      const v = $('#view');
      if (!v || v.querySelector('.bwsheet')) return;
      const o = other(me);
      v.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="bowl-menux"></div><div class="gp-sheet bwsheet"><h3>Bowling</h3><p class="sub">Drag the ball sideways to line it up, then swipe up to bowl. Curve your swipe for spin. You bowl a whole frame, then it is ${esc(nameOf(o))}’s turn.</p>
        ${G.bowl._sheet || ''}<button class="btn ghost" data-act="rules">How to play</button><button class="btn" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(o))}</button>` : ''}<button class="btn ghost" data-act="bowl-menux">Close</button></div>`,
      );
      return;
    }
  },
};
