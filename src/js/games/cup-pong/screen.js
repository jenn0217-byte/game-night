/* Cup Pong: the screen and its buttons */
function cpFit(g) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = G.cup.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  {
    const b = document.querySelector('.cpmenu'),
      s = (host.clientWidth || 340) / 100;
    if (b) {
      const _sz = Math.max(44, Math.round(7.54 * s));
      b.style.width = b.style.height = _sz + 'px';
      b.style.left = Math.round(21.35 * s - _sz / 2) + 'px';
      b.style.top = Math.round(10.0 * s - _sz / 2) + 'px';
    }
  }
  const st = CV.cur && CV.cur.st;
  if (st && st.path) {
    st.refit = true;
    return;
  }
  const w = host.clientWidth || 340,
    vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9),
    stage = host.closest('.cpstage');
  let avail;
  /* Play again floats over it when the game is over */
  if (stage) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
    avail = vh - host.getBoundingClientRect().top;
  } else {
    if (stage) stage.style.marginBottom = '';
    const oth = wrap.offsetHeight - host.offsetHeight;
    avail = vh - oth - 1;
  }
  const H = Math.max(105, Math.min(212, Math.floor((avail / w) * 100 * 100) / 100));
  const vk = innerWidth + 'x' + Math.round(vh);
  if (Math.abs(H - spec.H) <= 0.2) {
    spec._pH = null;
    spec._vk = vk;
  }
  if (Math.abs(H - spec.H) > 0.2) {
    const fresh = !(CV.cur && CV.cur.st && CV.cur.st.bgN) || spec._vk !== vk,
      now = performance.now();
    if (!fresh && !(spec._pH === H && now - spec._pT >= 350)) {
      if (spec._pH !== H) {
        spec._pH = H;
        spec._pT = now;
      }
      clearTimeout(spec._pTm);
      spec._pTm = setTimeout(() => {
        const g2 = cur();
        if (g2 && g2.type === 'cup') cpFit(g2);
      }, 380);
      return;
    }
    spec._vk = vk;
    spec._pH = null;
    spec.H = H;
    cpSetH(H);
    host.style.aspectRatio = `100 / ${H}`;
    if (CV.cur) {
      CV.cur.st.bg = null;
      cvMount(g, spec);
    }
  }
}
G.cup = {
  resQuiet: g => !practice,
  _rq: (() => {
    try {
      window.askForNewGame = Object.assign(window.askForNewGame || {}, { cup: g => !practice });
    } catch (e) {
      report(e);
    }
    return 1;
  })(),
  holdDing: nc => route.screen === 'game' && route.id === nc.id,
  _cro: (() => {
    try {
      const nv = navigator,
        v0 = nv.vibrate && nv.vibrate.bind(nv);
      if (v0 && !nv.__gnv) {
        let lt = 0;
        nv.vibrate = x => {
          const t = performance.now();
          if (Array.isArray(x) && t - lt < 80) return true;
          if (Array.isArray(x)) lt = t;
          return v0(x);
        };
        nv.__gnv = 1;
      }
    } catch (e) {
      report(e);
    }
    try {
      const B = document.body,
        f = () => B.classList.toggle('chres-on', !!B.querySelector(':scope>.chres'));
      new MutationObserver(f).observe(B, { childList: true });
      f();
    } catch (e) {
      report(e);
    }
    return 1;
  })(),
  ownSent: true,
  fastRes: true,
  resBeat: 60,
  title: 'Cup Pong',
  blurb: 'Two throws a turn. Sink all their cups first.',
  /* The tile tap starts the game; the sheet only shows a line while the table is set up. */
  modal() {
    if (!this._auto) {
      this._auto = true;
      setTimeout(async () => {
        try {
          closeModal();
          await this.start();
        } finally {
          this._auto = false;
        }
      }, 0);
    }
    return `<h2>Cup Pong</h2><p class="sub">Setting up the table…</p>`;
  },
  async start() {
    await create(
      base('cup', {
        cups: { p1: cpRack(), p2: cpRack() },
        turn: me,
        throws: 2,
        made: 0,
        tn: 1,
        redeem: null,
        replay: null,
        msg: '',
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  /* practice hand-off waits for the throw, the cup lift, the replay and the SENT capsule */
  busy() {
    const cv = CV.cur,
      st = cv && cv.st;
    return !!(
      st &&
      (st.sim ||
        st.busy ||
        st.sink ||
        st.slide ||
        st.play ||
        st.pendingSim ||
        (st.queue && st.queue.length) ||
        st.sent != null ||
        st.ban ||
        st.trans)
    );
  },
  sub(g) {
    const c = g.cups || {},
      m =
        g.status === 'active' && g.turn === me && g.msg && g.msg.indexOf(nameOf(other(me))) === 0 ? ' · ' + g.msg : '';
    return g.redeem === me && g.turn === me
      ? 'Redemption! Clear their cups'
      : `You ${cpLeft(c[me])} cups · ${nameOf(other(me))} ${cpLeft(c[other(me)])}${m}`;
  },
  /* a finished game keeps the full table; Play again fades in at the bottom once the result box is up */
  view(g) {
    return `<div class="cpstage"><div class="cvwrap cupwrap" id="cv-host"></div><button class="cpmenu" data-act="cup-menu" aria-label="Menu"><i></i></button>${g.status === 'done' ? `<div class="cpdone"><div class="row"><button class="btn" data-act="cup-again">Play again</button></div></div>` : ''}</div>`;
  },
  after(g) {
    cpFit(g);
    requestAnimationFrame(() => {
      const g2 = cur();
      if (g2 && g2.type === 'cup') cpFit(g2);
    });
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'cup') cpFit(g2);
    }, 120);
    setTimeout(() => {
      const g2 = cur();
      if (g2 && g2.type === 'cup') cpFit(g2);
    }, 450);
  },
  async resolve(g, shot, sim) {
    const opp = other(me),
      before = (g.cups || {})[opp] || cpRack();
    let after = before.slice();
    if (sim.made >= 0) after[sim.made] = 0;
    const made = (g.made || 0) + (sim.made >= 0 ? 1 : 0),
      th = (g.throws == null ? 2 : g.throws) - 1,
      tn = g.tn || 1,
      red = g.redeem || null;
    const prev = (g.replay && g.replay.by === me && g.replay.tn === tn ? g.replay.shots || [] : []).filter(
      x => x.id !== shot.id,
    );
    const left = cpLeft(after);
    if (sim.made >= 0 && left) after = cpRerack(after);
    const patch = { cups: { [opp]: after }, replay: { by: me, tn, shots: [...prev, shot].slice(-8) } };
    let ev = null;
    if (!left) {
      if (red === me) {
        patch.cups = { p1: [1, 1, 1], p2: [1, 1, 1] };
        patch.redeem = null;
        patch.turn = opp;
        patch.throws = 2;
        patch.made = 0;
        patch.tn = tn + 1;
        patch.msg = 'Redemption! Overtime, 3 cups each';
        ev = 'ot';
      } else {
        patch.redeem = opp;
        patch.turn = opp;
        patch.throws = 2;
        patch.made = 0;
        patch.tn = tn + 1;
        patch.msg = `${nameOf(opp)} gets a redemption turn`;
        ev = 'sent';
      }
    } else if (red === me && sim.made < 0) {
      patch.status = 'done';
      patch.winner = opp;
      patch.redeem = null;
      patch.msg = `${nameOf(me)} missed the redemption`;
      ev = 'done';
    } else if (th <= 0) {
      if (made >= 2) {
        patch.throws = 2;
        patch.made = 0;
        patch.msg = 'Balls back';
        ev = 'bb';
      } else if (red === me) {
        patch.status = 'done';
        patch.winner = opp;
        patch.redeem = null;
        patch.msg = `${nameOf(me)} missed the redemption`;
        ev = 'done';
      } else {
        patch.throws = 2;
        patch.made = 0;
        patch.turn = opp;
        patch.tn = tn + 1;
        patch.msg = made ? `${nameOf(me)} sank ${made === 1 ? 'a cup' : made + ' cups'}` : `${nameOf(me)} missed`;
        ev = 'sent';
      }
    } else {
      patch.throws = th;
      patch.made = made;
    }
    await cpSave(g, patch);
    return { ev, rerack: after.length !== before.length };
  },
  cv: {
    W: 100,
    H: 175,
    init(cv, g) {
      cv.stMe = me;
      cpSetH(this.H);
      cpSeenLoad(g.id);
      cv.st = {
        react: null,
        overFx: 0,
        sim: null,
        queue: [],
        play: null,
        cups: null,
        sink: null,
        ban: null,
        path: null,
        rest: 0,
        busy: false,
        gid: g.id,
        tnSeen: null,
        clock: 0,
        slide: null,
        ripple: null,
        why: '',
        trans: null,
        near: null,
        nslide: null,
        over: g.status === 'done' ? 9 : 0,
        ballT: 9,
      };
      {
        const o = this.__old || {};
        for (const k of ['bgN', 'bgW', 'bgH', 'bgR', 'bgRW', 'bgRH', 'warm', 'rC', 'rk', 'shL', 'shK'])
          if (o[k] != null) cv.st[k] = o[k];
      }
      this.__old = cv.st;
      if (!cv.cpL) {
        cv.cpL = true;
        const canvas = cv.canvas,
          self = this;
        canvas.addEventListener('pointerdown', e => {
          const st = cv.st;
          if (!st || !st.path) return;
          st.pid = e.pointerId;
          st.rect = canvas.getBoundingClientRect();
        });
        const pt = (st, e) => {
          const r = st.rect;
          return { x: (e.clientX - r.left) / cv.s, y: (e.clientY - r.top) / cv.s, t: performance.now() };
        };
        const mv = e => {
          const st = cv.st;
          if (!cv.alive || !st || !st.path || e.pointerId !== st.pid) return;
          st.path.push(pt(st, e));
        };
        const end = cancel => e => {
          const st = cv.st;
          if (!cv.alive) {
            if (!cv.alive) {
              window.removeEventListener('pointermove', mv);
              window.removeEventListener('pointerup', upH);
              window.removeEventListener('pointercancel', ccH);
            }
            return;
          }
          if (!st || !st.path || e.pointerId !== st.pid) return;
          const path = st.path;
          st.path = null;
          if (!cancel) {
            const p = pt(st, e),
              q = path[path.length - 1];
            if (Math.hypot(p.x - q.x, p.y - q.y) < 20) path.push(p);
          }
          self.finish(cv, path, cur());
          if (st.refit) {
            st.refit = false;
            const g = cur();
            if (g && g.type === 'cup') cpFit(g);
          }
        };
        const upH = end(false),
          ccH = end(true);
        window.addEventListener('pointermove', mv, { passive: true });
        window.addEventListener('pointerup', upH);
        window.addEventListener('pointercancel', ccH);
      }
    },
    target(g) {
      const c = g.cups || {};
      return (g.turn === me ? c[other(me)] : c[me]) || cpRack();
    },
    banner(cv, txt, col, ink, dur) {
      cv.st.ban = { txt, t: 0, col: col || '#FFFFFF', ink: ink || 'rgba(17,17,20,.9)', dur: dur || 1.25 };
      if (txt === 'Balls Back') gnFx('note', { pitch: 1.25, vol: 0.6 });
      else if (txt === 'OVERTIME') gnFx('boing');
      else if (txt === 'REDEMPTION') gnFx('swish', { vol: 0.55 });
    },
    sync(cv, g) {
      if (cv.stMe !== me && !cv.st.sim && !cv.st.busy) this.init(cv, g);
      const st = cv.st,
        rp = g.replay;
      cpSetH(this.H);
      if (rp && rp.by !== me && rp.shots)
        for (const s of rp.shots)
          if ((s.v || 0) < 8) cpSeen.add(s.id);
          else if (!cpSeen.has(s.id) && !st.queue.some(q => q.id === s.id) && !(st.play && st.play.id === s.id))
            st.queue.push({ ...s, by: rp.by });
      if (!st.sim && !st.busy && !st.pendingSim && !st.play && !(st.trans && !st.queue.length)) this.next(cv, g);
    },
    /* cups changed shape (re-rack): remaining cups slide into the new formation. */
    mkSlide(old, arr) {
      if (old && arr && old.length > arr.length && cpLeft(old) === arr.length && arr.length > 0) {
        const P0 = cpPos(old.length),
          P1 = cpPos(arr.length),
          from = [];
        let j = 0;
        for (let i = 0; i < old.length; i++)
          if (old[i]) {
            from[j++] = P0[i];
          }
        return { from, to: P1, t: -0.15 };
      }
      return null;
    },
    setCups(st, arr) {
      const old = st.cups;
      arr = arr.slice();
      const sl = this.mkSlide(old, arr);
      if (sl) st.slide = sl;
      else if (old && old.length !== arr.length) st.slide = null;
      st.cups = arr;
    },
    next(cv, g) {
      const st = cv.st;
      if (st.queue.length) {
        const s = st.queue.shift();
        st.play = s;
        st.keep = null;
        st.trans = null;
        st.near = null;
        cpSeenAdd(g.id, s.id);
        this.setCups(st, s.from || cpRack());
        st.rest = (st.queue.length ? 0.22 : st.play && st.playN ? 0.26 : 0.42) + (st.slide ? 0.35 : 0);
        st.playN = (st.playN || 0) + 1;
        st.pendingSim = cpSim(st.cups, s.a, s.d, s.v);
        st.seenTop = false;
        return;
      }
      const was = st.play;
      if (st.play) st.why = '';
      st.play = null;
      st.playN = 0;
      if (was && g.status === 'active' && g.turn === me) {
        const mine = ((g.cups || {})[me] || cpRack()).slice();
        st.nslide = this.mkSlide(st.cups, mine);
        st.near = mine;
        st.slide = null;
        st.cups = this.target(g).slice();
        st.trans = { t: -0.77, ban: null };
      } else {
        st.trans = null;
        st.near = null;
        if (g.turn === me || g.status !== 'active') st.keep = null;
        this.setCups(st, st.keep || this.target(g));
      }
      const key = g.tn + '/' + g.turn + '/' + g.status;
      if (st.tnSeen !== key) {
        const first = st.tnSeen == null;
        st.tnSeen = key;
        let ban = null;
        if (g.status === 'active' && g.redeem && g.redeem === g.turn && (!first || was || g.turn === me))
          ban = ['REDEMPTION', 1.6];
        else if (g.status === 'active' && g.msg && /^Redemption! Overtime/.test(g.msg) && !first)
          ban = ['OVERTIME', 1.4];
        if (ban) {
          if (st.trans) st.trans.ban = ban;
          else this.banner(cv, ban[0], null, null, ban[1]);
        }
      }
    },
    step(cv, dt) {
      const st = cv.st;
      st.clock += dt;
      if (st.rest > 0) {
        st.rest -= dt;
        if (st.rest <= 0 && st.pendingSim) {
          st.sim = st.pendingSim;
          st.pendingSim = null;
          gnFx('whoosh', { vol: 0.3 });
        }
      }
      if (st.slide) {
        st.slide.t += dt;
        if (st.slide.t > 0.2) st.slide = null;
      }
      if (st.nslide) {
        st.nslide.t += dt;
        if (st.nslide.t > 0.2) st.nslide = null;
      }
      if (st.trans) {
        const t0 = st.trans.t;
        st.trans.t += dt;
        if (t0 < 0 && st.trans.t >= 0 && !practice) {
          gnSfx('ding');
        }
        if (t0 < 0 && st.trans.t >= 0 && st.trans.ban) this.banner(cv, st.trans.ban[0], null, null, st.trans.ban[1]);
        if (st.trans.t >= 0.8) {
          st.trans = null;
          st.near = null;
        }
      }
      if (st.sink) {
        const s0 = st.sink.t;
        st.sink.t += dt;
        if (s0 < CPK.f && st.sink.t >= CPK.f) {
          gnFx('swish', { vol: 0.28 });
        }
        if (st.sink.t > CPK.end) {
          if (st.cups && st.sink.n === st.cups.length) st.cups[st.sink.i] = 0;
          st.sink = null;
        }
      }
      if (st.ban) {
        st.ban.t += dt;
        if (st.ban.t > st.ban.dur) st.ban = null;
      }
      if (st.react) {
        st.react.t += dt;
        if (st.react.t > 1.5) st.react = null;
      }
      st.ballT = (st.ballT || 0) + dt;
      if (st.sent != null) {
        st.sent += dt;
        if (st.sent > 1.45) st.sent = null;
      }
      {
        const g = cur();
        if (g && g.type === 'cup' && g.status === 'done') {
          if (!st.sim && !st.busy && !st.play && !st.queue.length && !st.pendingSim && !st.sink) {
            const o0 = st.over || 0;
            st.over = o0 + dt;
            if (o0 < 0.35 && st.over >= 0.35 && !st.overFx) {
              st.overFx = 1;
              Reactions.winBeat(g);
              if (!practice && g.winner && g.winner !== 'tie') {
                const w = g.winner === me;
                setTimeout(() => {
                  gnSfx(w ? 'win' : 'lose');
                  if (w) gnConfetti(70);
                }, 120);
              }
            }
          }
        } else {
          st.over = 0;
          st.overFx = 0;
        }
      }
      const sim = st.sim;
      if (!sim) return;
      const r0 = sim.rims || 0,
        bb0 = sim.bounces || 0;
      {
        sim._a = (sim._a || 0) + dt * 1.08;
        const n = Math.floor(sim._a * 240 + 1e-6);
        sim._a -= n / 240;
        if (n) sim.step(n / 240);
      }
      if ((sim.rims || 0) > r0) {
        gnFx('tick', { pitch: 1.3 });
        gnFx('plip', { vol: 0.5 });
      }
      if ((sim.bounces || 0) > bb0) {
        gnFx('tok', { pitch: 0.72, vol: 0.45 });
      }
      if (sim.done) {
        st.sim = null;
        const ok = sim.made >= 0;
        if (!ok) {
          gnFx('tok', { pitch: 0.55, vol: 0.3 });
          st.react = { p: st.play && st.play.by ? st.play.by : me, t: 0, miss: 1 };
        }
        if (ok) {
          try {
            if (!GN_RM && cv.canvas.animate)
              cv.canvas.animate(
                [
                  { transform: 'translate(0,0)' },
                  { transform: 'translate(-2px,1.5px) scale(1.015)' },
                  { transform: 'translate(2px,-1px) scale(1.015)' },
                  { transform: 'translate(-1px,.5px) scale(1.01)' },
                  { transform: 'translate(0,0)' },
                ],
                { duration: 180, easing: 'ease-out' },
              );
            setTimeout(() => {
              gnFx('coin', { pitch: 1.25, vol: 0.28 });
            }, 60);
          } catch (e) {
            report(e);
          }
          st.react = { p: st.play && st.play.by ? st.play.by : me, t: 0 };
          st.sink = { i: sim.made, t: 0, n: sim.cups.length };
          if (!st.play) navigator.vibrate(24);
          gnFx('splash');
        }
        /* a make: the cup is picked up and thrown off in ~1.2s, then the turn moves on */
        const wait = ok
          ? 1230
          : (() => {
              const gx = cur();
              return gx && !st.play && ((gx.throws == null ? 2 : gx.throws) <= 1 || gx.redeem === me) ? 500 : 120;
            })();
        if (ok && !st.play) {
          const gx = cur();
          if (gx && gx.id === st.gid) {
            const th = (gx.throws == null ? 2 : gx.throws) - 1,
              cs = ((gx.cups || {})[other(me)] || cpRack()).map((v, i) => (i === sim.made ? 0 : v));
            if (gx.redeem !== me && ((th <= 0 && !(gx.made || 0)) || cpLeft(cs) === 0)) {
              st.sentE = 1;
              setTimeout(() => {
                if (CV.cur === cv && st.sent == null && st.sentE) {
                  st.sent = 0;
                  gnFx('pop', { pitch: 1.15, vol: 0.35 });
                  navigator.vibrate(10);
                }
              }, 500);
            }
          }
        }
        if (st.play) {
          st.busy = true;
          let bbR = false;
          try {
            const gx = cur(),
              sh = (gx && gx.replay && gx.replay.shots) || [],
              k = sh.findIndex(x => x.id === st.play.id);
            if (ok && k > 0 && sh[k].n === 1 && sh[k].mk && sh[k - 1].mk && sh[k - 1].n === 2)
              bbR = cpLeft(st.cups.map((v, i) => (i === sim.made ? 0 : v))) > 0;
          } catch (e) {
            report(e);
          }
          setTimeout(
            () => {
              st.busy = false;
              const gg = cur();
              if (gg && gg.id === st.gid && CV.cur === cv) {
                if (st.sink) {
                  st.cups[st.sink.i] = 0;
                  st.sink = null;
                }
                this.next(cv, gg);
                if (bbR) {
                  this.banner(cv, 'Balls Back', null, null, 1.27);
                }
              }
            },
            st.queue.length ? Math.max(120, wait - 350) : wait,
          );
          return;
        }
        const g = cur();
        if (!g || g.id !== st.gid) return;
        st.busy = true;
        const shot = st.myShot;
        st.myShot = null;
        setTimeout(async () => {
          const gg = cur();
          let r = null;
          if (gg && gg.id === st.gid) r = await G.cup.resolve(gg, shot, sim);
          st.busy = false;
          if (st.sink) {
            st.cups[st.sink.i] = 0;
            st.sink = null;
          }
          st.ballT = 0;
          if (r) {
            if (r.ev === 'bb') this.banner(cv, 'Balls Back', null, null, 1.27);
            else if (r.ev === 'ot') this.banner(cv, 'OVERTIME', null, null, 1.4);
            else if (r.ev === 'sent') {
              if (st.sentE && st.sent != null) st.sentE = 0;
              else {
                st.sentE = 0;
                st.sent = 0;
                gnFx('pop', { pitch: 1.15, vol: 0.35 });
                navigator.vibrate(10);
              }
              const g3 = cur();
              st.keep = g3 && g3.cups ? g3.cups[other(me)] || null : null;
              if (!practice && g3 && g3.status === 'active' && g3.redeem && g3.redeem !== me) {
                const id = g3.id;
                setTimeout(() => {
                  const g4 = cur();
                  if (
                    g4 &&
                    g4.id === id &&
                    g4.status === 'active' &&
                    g4.redeem &&
                    g4.redeem !== me &&
                    CV.cur === cv &&
                    !st.play &&
                    !st.queue.length
                  )
                    this.banner(cv, 'REDEMPTION', null, null, 1.6);
                }, 1450);
              }
            }
          }
          const g2 = cur();
          if (g2 && g2.id === st.gid && CV.cur === cv) {
            st.tnSeen = g2.tn + '/' + g2.turn + '/' + g2.status;
            this.next(cv, g2);
          }
        }, wait);
      }
    },
    canThrow(cv, g) {
      const st = cv.st;
      return (
        g &&
        g.type === 'cup' &&
        g.status === 'active' &&
        g.turn === me &&
        !st.sim &&
        !st.busy &&
        !st.play &&
        !st.queue.length &&
        !st.pendingSim &&
        !st.sink &&
        !st.slide &&
        !st.trans &&
        st.ballT >= 0.3 &&
        !(st.ban && st.ban.txt === 'REDEMPTION' && st.ban.t < st.ban.dur - 0.15)
      );
    },
    /* the gesture lives on window listeners (see init) so a re-render or a lost capture never drops it */
    down(cv, p, g) {
      if (!this.canThrow(cv, g)) return;
      if (p.y > 0.5 * CP.H) cv.st.path = [p];
    },
    move() {},
    up() {},
    finish(cv, path, g) {
      const st = cv.st;
      if (!path || path.length < 2 || !this.canThrow(cv, g)) return;
      const r = cpAim(path);
      if (!r) return;
      const as = cpAssist(st.cups || this.target(g), r.X, r.Z);
      st.lastIn = { raw: r, as };
      cpHintDone();
      this.throwAt(cv, as.X, Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, as.Z)));
    },
    throwAt(cv, X, d) {
      const st = cv.st;
      st.lastX = +X.toFixed(1);
      X = +Math.max(-60, Math.min(60, X)).toFixed(2);
      d = +d.toFixed(1);
      st.myShot = { id: shotId(), a: X, d, v: 9, from: st.cups.slice() };
      try {
        const s2 = cpSim(st.cups, X, d, 9);
        let n = 0;
        while (!s2.done && n++ < 4000) s2.sub(1 / 240);
        st.preSk = s2.made >= 0 ? s2.made : null;
        st.myShot.mk = st.preSk != null ? 1 : 0;
        const gq = cur();
        st.myShot.n = gq && gq.throws != null ? gq.throws : 2;
      } catch (_) {
        st.preSk = null;
      }
      st.rPdone = 0;
      cpSeenAdd(st.gid, st.myShot.id);
      if (!practice && store.db) {
        const gq = cur();
        if (gq && gq.id === st.gid) {
          const tn = gq.tn || 1,
            pv = gq.replay && gq.replay.by === me && gq.replay.tn === tn ? gq.replay.shots || [] : [];
          try {
            const pr = store.update(gq.id, {
              replay: { by: me, tn, shots: [...pv.filter(x => x.id !== st.myShot.id), st.myShot].slice(-8) },
            });
            pr && pr.catch && pr.catch(() => {});
          } catch (e) {
            report(e);
          }
        }
      }
      gnFx('whoosh', { vol: 0.3 });
      navigator.vibrate(6);
      st.sim = cpSim(st.cups, X, d, 9);
    },
    /* rack positions with a re-rack slide applied (slide.t below 0 is the wait before it starts) */
    slid(n, sl) {
      return cpPos(n).map((q, i) => {
        if (sl && sl.from[i]) {
          const u = Math.max(0, Math.min(1, sl.t / 0.2)),
            e = 1 - Math.pow(1 - u, 3),
            f = sl.from[i];
          return [f[0] + (q[0] - f[0]) * e, f[1] + (q[1] - f[1]) * e];
        }
        return q;
      });
    },
    /* shadows of many cups as one layer, so overlaps do not double up */
    shadows(cv, c, list) {
      if (cv.st && cv.st.trans && cv.st.trans.t >= 0) {
        c.save();
        c.globalAlpha = 0.3;
        c.fillStyle = '#000';
        c.beginPath();
        for (const [X, Z] of list) {
          const pts = cpCupShadow(X, Z);
          c.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
          c.closePath();
        }
        c.fill('nonzero');
        c.restore();
        return;
      }
      const st = cv.st,
        L = st.shL || (st.shL = document.createElement('canvas'));
      if (L.width !== cv.canvas.width || L.height !== cv.canvas.height) {
        L.width = cv.canvas.width;
        L.height = cv.canvas.height;
        st.shK = null;
      }
      /*
       * the blurred layer is only repainted when the cups move (a rack slide or a lifted cup);
       * otherwise the cached layer is composited
       */
      const key =
        list.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(';') + '|' + CP.Dc.toFixed(2) + '|' + CP.H;
      if (st.shK !== key && st.shP !== key) {
        st.shP = key;
        c.save();
        c.globalAlpha = 0.3;
        c.fillStyle = '#000';
        c.beginPath();
        for (const [X, Z] of list) {
          const pts = cpCupShadow(X, Z);
          c.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
          c.closePath();
        }
        c.fill('nonzero');
        c.restore();
        return;
      }
      if (st.shK !== key) {
        const x = L.getContext('2d');
        if (!x) return;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, L.width, L.height);
        x.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
        x.fillStyle = '#000';
        x.shadowColor = '#000';
        x.shadowBlur = 0.7 * cv.dpr * cv.s;
        x.shadowOffsetX = 4000 * cv.dpr * cv.s;
        x.translate(-4000, 0);
        x.beginPath();
        for (const [X, Z] of list) {
          const pts = cpCupShadow(X, Z);
          x.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
          x.closePath();
        }
        x.fill('nonzero');
        x.translate(4000, 0);
        x.shadowColor = 'rgba(0,0,0,0)';
        x.shadowBlur = 0;
        x.shadowOffsetX = 0;
        st.shK = key;
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 0.32;
      c.drawImage(L, 0, 0);
      c.restore();
      c.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
    },
    /* the replay view and the glide into the throwing view: one 3D scene in your own world, both racks */
    draw3(cv, c, g, rep) {
      const st = cv.st,
        opp = other(me),
        cc = g.cups || {},
        H = this.H,
        bw = Math.round(100 * cv.s * cv.dpr);
      const io = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
        cam = rep ? CP.cams.rep : cpCamMix(CP.cams.rep, CP.cams.std, io(Math.min(1, st.trans.t / 0.8)));
      cpCam(cam);
      if (rep) {
        if (!st.bgR || st.bgRW !== bw || st.bgRH !== H) {
          const R = document.createElement('canvas');
          R.width = bw;
          R.height = Math.round(H * cv.s * cv.dpr);
          const x = R.getContext('2d');
          if (x) {
            x.scale(bw / 100, bw / 100);
            cpRoom3(x);
          }
          st.bgR = R;
          st.bgRW = bw;
          st.bgRH = H;
        }
        c.drawImage(st.bgR, 0, 0, 100, H);
      } else cpRoom3(c);
      const thrower = st.play ? st.play.by : opp,
        farArr = rep ? cc[thrower] || cpRack() : st.cups || this.target(g),
        farCol = cpCol(rep ? thrower : opp);
      const playing = rep && (st.play || st.pendingSim),
        nearArr = playing ? st.cups || cpRack() : st.near || cc[me] || cpRack(),
        nearSl = playing ? st.slide : st.nslide,
        nearCol = cpCol(me);
      const fz = 13.6 * (rep ? 1 : 1 - io(Math.min(1, st.trans.t / 0.8))),
        FP = cpPos(farArr.length).map(q => [q[0], q[1] + fz]),
        NP = this.slid(nearArr.length, nearSl).map(q => cpM(q[0], q[1]));
      const vis = (X, Z) => {
        const p = cpProj(X, CP.CH, Z);
        return p[1] < H + 12 && p[1] > -30 && p[0] > -20 && p[0] < 120;
      };
      const sink = playing && st.sink && st.sink.n === nearArr.length ? st.sink : null,
        sim = playing ? st.sim : null,
        b = sim ? sim.b : null,
        inCup = b && sim.made >= 0;
      const items = [],
        sh = [];
      farArr.forEach((v, i) => {
        if (v && vis(FP[i][0], FP[i][1])) {
          items.push({ z: FP[i][1], X: FP[i][0], col: farCol });
          sh.push(FP[i]);
        }
      });
      nearArr.forEach((v, i) => {
        if (!v || !vis(NP[i][0], NP[i][1])) return;
        const sk = sink && sink.i === i;
        items.push({ z: NP[i][1], X: NP[i][0], col: nearCol, sink: sk ? sink.t : null, made: inCup && sim.made === i });
        if (!sk) sh.push(NP[i]);
      });
      this.shadows(cv, c, sh);
      /* the thrower's ball, mirrored into your world. */
      let bx = 0,
        by = 0,
        bz = 0,
        showB = false;
      if (b) {
        const m = cpM(b.x, b.z);
        bx = m[0];
        by = b.y;
        bz = m[1];
        const p = cpProj(bx, by, bz);
        if (p[1] < -1) st.seenTop = true;
        showB = !inCup && (st.seenTop || sim.t > 0.45);
        if (showB && Math.abs(bx) <= CP.TW && bz >= CP.MZ - CP.TL && bz <= CP.TL && b.y > -1)
          cpBallShadow(c, bx, Math.max(0, by), bz, 0.5 * sim.alpha);
        if (showB) items.push({ z: bz + CP.R * 0.2, ball: 1 });
      }
      if (!rep) {
        /* your next ball waits at its spot during the glide */ cpBallShadow(c, 0, CP.br, CP.Z0, 0.5);
        items.push({ z: CP.Z0, idle: 1 });
      }
      items.sort((p, q) => q.z - p.z);
      for (const it of items) {
        if (it.ball) {
          cpBall(c, bx, by, bz, sim.alpha);
          continue;
        }
        if (it.idle) {
          cpBall(c, 0, CP.br, CP.Z0);
          continue;
        }
        if (it.sink != null) {
          cpSinkDraw(c, it.X, it.z, it.sink, it.col);
          continue;
        }
        const rim = cpCup(c, it.X, it.z, 0, null, true, it.col);
        if (it.made) {
          const m = cpM(b.x, b.z);
          c.save();
          c.beginPath();
          c.ellipse(rim.tx, rim.ty, rim.rx, rim.ry * 1.05, 0, 0, Math.PI * 2);
          c.clip();
          cpBall(c, m[0], b.y, m[1]);
          c.restore();
        }
      }
      cpCam(CP.cams.std);
    },
    draw(cv, c) {
      const st = cv.st,
        g = cur(),
        H = this.H;
      if (!g || g.type !== 'cup') return;
      if (CP.H !== H) cpSetH(H);
      cpScale(cv);
      const bw = Math.round(100 * cv.s * cv.dpr);
      if (st.warm !== CPL.key) {
        st.warm = CPL.key;
        cpWarm(cv, g);
      }
      cpCam(CP.cams.std);
      /* both room pictures are painted up front, so neither the replay nor the end of the glide pays for it mid-animation */
      if (!st.bgN || st.bgW !== bw || st.bgH !== H) {
        const hp = Math.round(H * cv.s * cv.dpr);
        st.bgN = cpBg(bw, hp);
        st.bgW = bw;
        st.bgH = H;
      }
      if (!st.bgR || st.bgRW !== bw || st.bgRH !== H) {
        cpCam(CP.cams.rep);
        const R = document.createElement('canvas');
        R.width = bw;
        R.height = Math.round(H * cv.s * cv.dpr);
        const x = R.getContext('2d');
        if (x) {
          x.scale(bw / 100, bw / 100);
          cpRoom3(x);
        }
        st.bgR = R;
        st.bgRW = bw;
        st.bgRH = H;
        cpCam(CP.cams.std);
      }
      const opp = other(me),
        tr = st.trans,
        rep = !!(st.play || st.pendingSim || st.queue.length) || !!(tr && tr.t < 0),
        glide = !rep && !!tr;
      const watching = g.status === 'active' && g.turn !== me;
      let sim = st.sim,
        myTurn = false,
        idle = false;
      if (rep || glide) this.draw3(cv, c, g, rep);
      else {
        if (!st.bgN || st.bgW !== bw || st.bgH !== H) {
          const hp = Math.round(H * cv.s * cv.dpr);
          st.bgN = cpBg(bw, hp);
          st.bgW = bw;
          st.bgH = H;
        }
        c.drawImage(st.bgN, 0, 0, 100, H);
        /* cup colours stay with each player: the rack on the table is theirs on your turn, yours while you wait */
        const owner = g.turn === me || st.keep ? opp : me,
          col = cpCol(owner);
        const cups = st.cups || this.target(g),
          b = sim ? sim.b : null,
          P = this.slid(cups.length, st.slide);
        const inCup = b && sim.made >= 0;
        /*
         * the rack is cached as one image while it is still (cheap frames); the ball is drawn on top
         * while it is in front of every cup.
         *     Live drawing is used while cups slide, while the ball is among the cups, and for the cup
         *     being picked up.
         */
        const drawRack = (ctx, skip) => {
          this.shadows(cv, ctx, cups.map((v, i) => (v && i !== skip ? P[i] : null)).filter(Boolean));
          cups
            .map((v, i) => i)
            .filter(i => cups[i] && i !== skip)
            .sort((p, q) => P[q][1] - P[p][1])
            .forEach(i => cpCup(ctx, P[i][0], P[i][1], 0, null, true, col));
        };
        const live = cups.map((v, i) => (v ? P[i][1] : 1e9)),
          minZ = Math.min(...live),
          sk = st.sink && st.sink.n === cups.length ? st.sink.i : -1;
        const fast = !st.slide && (!b || (!inCup && b.z < minZ - CP.R - CP.br - 0.5));
        if (fast) {
          const key = [
            cups.map((v, i) => (v && i !== sk ? 1 : 0)).join(''),
            col,
            cv.canvas.width,
            cv.canvas.height,
            CP.H,
          ].join('|');
          if (st.rk !== key && st.rP && st.rPk === key) {
            const t0 = st.rC;
            st.rC = st.rP;
            st.rP = t0;
            st.rPk = null;
            st.rk = key;
          }
          let liveR = false;
          if (st.rk !== key && st.rkP !== key) {
            st.rkP = key;
            liveR = true;
            drawRack(c, sk);
          } else if (st.rk !== key) {
            const R2 = st.rC || (st.rC = document.createElement('canvas'));
            R2.width = cv.canvas.width;
            R2.height = cv.canvas.height;
            const rx = R2.getContext('2d');
            if (rx) {
              rx.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
              drawRack(rx, sk);
            }
            st.rk = key;
          }
          if (!liveR) {
            c.save();
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.drawImage(st.rC, 0, 0);
            c.restore();
          }
          c.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
          if (sk < 0 && sim && st.preSk != null && st.rPdone < 99 && sim.t > 0.05 && cups[st.preSk]) {
            /* a little per frame: shadows first, then two cups a frame, far to near */ const ps = st.preSk;
            if (!st.rPdone) {
              st.rPdone = 1;
              st.rPk = null;
              const R3 = st.rP || (st.rP = document.createElement('canvas'));
              R3.width = cv.canvas.width;
              R3.height = cv.canvas.height;
              st.rJob = {
                k2: [
                  cups.map((v, i) => (v && i !== ps ? 1 : 0)).join(''),
                  col,
                  cv.canvas.width,
                  cv.canvas.height,
                  CP.H,
                ].join('|'),
                ord: cups
                  .map((v, i) => i)
                  .filter(i => cups[i] && i !== ps)
                  .sort((p, q) => P[q][1] - P[p][1]),
                i: 0,
              };
            }
            const J = st.rJob,
              rx = st.rP.getContext('2d');
            if (J && rx) {
              rx.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
              if (st.rPdone === 1) {
                this.shadows(cv, rx, cups.map((v, i) => (v && i !== ps ? P[i] : null)).filter(Boolean));
                st.rPdone = 2;
              } else {
                for (let n = 0; n < 2 && J.i < J.ord.length; n++, J.i++) {
                  const i = J.ord[J.i];
                  cpCup(rx, P[i][0], P[i][1], 0, null, true, col);
                }
                if (J.i >= J.ord.length) {
                  st.rPk = J.k2;
                  st.rPdone = 99;
                  st.rJob = null;
                }
              }
            }
          }
          if (sk >= 0) {
            cpSinkDraw(c, P[sk][0], P[sk][1], st.sink.t, col);
            /* 14. while the made cup sits and starts to rise it is behind the cups nearer the camera */ if (
              st.sink.t < CPK.b
            )
              cups
                .map((v, i) => i)
                .filter(i => cups[i] && i !== sk && P[i][1] < P[sk][1] - 0.01)
                .sort((p, q) => P[q][1] - P[p][1])
                .forEach(i => cpCup(c, P[i][0], P[i][1], 0, null, true, col));
          }
          if (b && !inCup) {
            if (Math.abs(b.x) <= CP.TW && b.z >= CP.ZN && b.z <= CP.TL && b.y > -1)
              cpBallShadow(c, b.x, Math.max(0, b.y), b.z, 0.5 * sim.alpha);
            if (!(b.z > CP.TL && b.y < 0)) cpBall(c, b.x, b.y, b.z, sim.alpha);
          }
        } else {
          this.shadows(cv, c, cups.map((v, i) => (v && i !== sk ? P[i] : null)).filter(Boolean));
          const items = [];
          cups.forEach((v, i) => {
            if (v) items.push({ z: P[i][1], cup: i });
          });
          if (b && !inCup) items.push({ z: b.z - CP.R * 0.2, ball: 1 });
          items.sort((p, q) => q.z - p.z);
          if (b && !inCup && Math.abs(b.x) <= CP.TW && b.z >= CP.ZN && b.z <= CP.TL && b.y > -1)
            cpBallShadow(c, b.x, Math.max(0, b.y), b.z, 0.5 * sim.alpha);
          for (const it of items) {
            if (it.ball) {
              if (!(b.z > CP.TL && b.y < 0)) cpBall(c, b.x, b.y, b.z, sim.alpha);
              continue;
            }
            const i = it.cup;
            if (i === sk) {
              cpSinkDraw(c, P[i][0], P[i][1], st.sink.t, col);
              continue;
            }
            const rim = cpCup(c, P[i][0], P[i][1], 0, null, true, col);
            if (inCup && sim.made === i) {
              c.save();
              c.beginPath();
              c.ellipse(rim.tx, rim.ty, rim.rx, rim.ry * 1.05, 0, 0, Math.PI * 2);
              c.clip();
              cpBall(c, b.x, b.y, b.z);
              c.restore();
            }
          }
        }
        myTurn = g.status === 'active' && g.turn === me;
        const th = g.throws == null ? 2 : g.throws;
        idle = myTurn && !sim && !st.busy && !st.sink && !st.slide;
        if (idle && st.ballT >= 0.3) {
          const k0 = Math.min(1, (st.ballT - 0.3) / 0.07),
            p = cpProj(0, CP.br, CP.Z0);
          let k = k0,
            ox = 0,
            oy = 0;
          {
            const d = st.path && st.path.length ? st.path : null,
              tg = d ? 1 : 0;
            st.grab =
              (st.grab || 0) + (tg - (st.grab || 0)) * Math.min(1, (st.clock - (st.grabT || st.clock)) * 25 + 0.35);
            st.grabT = st.clock;
            const q = st.grab;
            if (d) {
              const a = d[0],
                b = d[d.length - 1],
                dx = b.x - a.x,
                dy = b.y - a.y,
                L = Math.hypot(dx, dy) || 1,
                m = Math.min(7, L * 0.16);
              st.gox = (dx / L) * m;
              st.goy = (dy / L) * m;
            }
            ox = (st.gox || 0) * q;
            oy = (st.goy || 0) * q;
            k = k0 * (1 + 0.12 * q);
          }
          cpBallShadow(c, 0, CP.br, CP.Z0, 0.5 * k0);
          c.save();
          c.translate(p[0] + ox, p[1] + oy);
          c.scale(k, k);
          c.translate(-p[0], -p[1]);
          cpBall(c, 0, CP.br, CP.Z0);
          c.restore();
        }
        if (myTurn && th === 2 && !(sim && !st.busy)) {
          /* the spare ball waits on the table at the left edge, grey (measured: centre 4.15,171.3) */ cpBallShadow(
            c,
            -20.1,
            CP.br,
            -12.9,
            0.5,
          );
          cpBall(c, -20.1, CP.br, -12.9, null, true);
        }
      }
      const waitBox =
        watching && !rep && !glide && !sim && !st.busy && !st.ban && !(st.rest > 0) && !st.sink && st.sent == null;
      /*
       * game over: 0.35s after the last ball, the screen darkens to half over 0.5s, the result box
       * pops, the winner's picture glows
       */
      const over = g.status === 'done' && !rep && st.over > 0.35,
        ov = over ? Math.min(1, (st.over - 0.35) / 0.5) : 0;
      if (over) {
        c.fillStyle = `rgba(0,0,0,${0.5 * ov})`;
        c.fillRect(0, 0, 100, H);
      }
      /* HUD: avatars, counts, capsules (all cached layers) */
      const glow = over && g.winner && g.winner !== 'tie' ? g.winner : null,
        hk = `hud|${nameOf(me)}|${nameOf(opp)}|${g.turn}|${g.status}|${PCOL[me]}|${glow || ''}`;
      const hud = cpHud(g, hk + (waitBox ? '|w' : ''), me, opp, waitBox, glow);
      c.drawImage(hud.cv, 0, 0, hud.w, hud.h);
      cpFaces(c, st, g, me, opp, over, waitBox, cv.s * cv.dpr);
      if (!st.sim && !st.sink && !st.slide) {
        Reactions.warm(6.2, cv.s * cv.dpr);
        Reactions.warm(6.2, cv.s * cv.dpr, ['pout']);
        if (st.bw !== cv.s) {
          st.bw = cv.s;
          try {
            ['Balls Back', 'REDEMPTION', 'OVERTIME'].forEach(cpBan);
          } catch (e) {
            report(e);
          }
        }
      }
      const cap = (txt, y, bg, fg, big) => {
        const L = cpCap(txt, bg, fg, big);
        c.drawImage(L.cv, 50 - L.w / 2, y - L.h / 2, L.w, L.h);
      };
      const yW = 101.8 - CP.SH;
      if (over) {
        const w = g.winner,
          L =
            w === 'tie'
              ? cpCap('Tie game', '#010101', '#fff', 1)
              : practice
                ? cpResBox(nameOf(w) + ' won!', '#FFD60A')
                : cpResBox(w === me ? 'You won!' : 'You lost!', w === me ? '#FFD60A' : '#F23654'),
          k = Math.min(1, (st.over - 0.35) / 0.15),
          sc = 0.5 + 0.5 * (1 - Math.pow(1 - k, 3));
        c.save();
        c.translate(50, 0.52 * H);
        c.scale(sc, sc);
        c.globalAlpha = Math.min(1, k * 1.5);
        c.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        c.restore();
      } else if (false && idle && st.ballT >= 0.54 && cpHintOn())
        cap('Swipe up to throw', cpProj(0, CP.br, CP.Z0)[1] - 11, 'rgba(0,0,0,.5)', '#fff');
      else if (st.sent != null) {
        const t = st.sent;
        c.fillStyle = `rgba(0,0,0,${0.15 * Math.min(1, t / 0.1)})`;
        c.fillRect(0, 0, 100, H);
        if (t < 1.3) {
          const L = cpSentBox(),
            k = Math.min(1, t / 0.15),
            sc = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
          c.save();
          c.translate(50, yW);
          c.scale(sc, sc);
          c.drawImage(L.cv, -12.5, -3.5, 25, 7);
          const cp = Math.max(0, Math.min(1, (t - 0.15) / 0.2));
          if (cp > 0) {
            c.beginPath();
            c.moveTo(4.7, 0.1);
            const p1 = [5.6, 1.05],
              p2 = [7.5, -1.15],
              l1 = Math.hypot(p1[0] - 4.7, p1[1] - 0.1),
              l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
              d = cp * (l1 + l2);
            if (d <= l1) c.lineTo(4.7 + ((p1[0] - 4.7) * d) / l1, 0.1 + ((p1[1] - 0.1) * d) / l1);
            else {
              c.lineTo(p1[0], p1[1]);
              const e = (d - l1) / l2;
              c.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
            }
            c.strokeStyle = '#fff';
            c.lineWidth = 0.55;
            c.lineCap = 'round';
            c.lineJoin = 'round';
            c.stroke();
          }
          c.restore();
        } else {
          const u = Math.min(1, (t - 1.3) / 0.15),
            e = 1 - Math.pow(1 - u, 3),
            w = 25 + (64.2 - 25) * e,
            h = 7 + (10.6 - 7) * e;
          rrect(c, 50 - w / 2, yW - h / 2, w, h, 1.2 - 0.2 * e);
          c.fillStyle = `rgba(0,0,0,${0.92 - 0.3 * e})`;
          c.fill();
        }
      } else if (waitBox) {
        {
          const Q = cpLayer('qpill', 14, 11, x => {
            rrect(x, 0.2, 0.2, 13.1, 9.8, 4.9);
            x.fillStyle = '#D9D9D9';
            x.fill();
            x.font = '900 7.2px Nunito,"Arial Black",sans-serif';
            x.textAlign = 'center';
            x.textBaseline = 'middle';
            x.fillStyle = '#8E8E8E';
            x.fillText('?', 6.75, 5.6);
          });
          c.drawImage(Q.cv, 85.1, 4.9, Q.w, Q.h);
        }
        c.fillStyle = 'rgba(0,0,0,.15)';
        c.fillRect(0, 0, 100, H);
        const L = cpBox(practice ? nameOf(g.turn) + "'s turn" : 'Waiting for opponent...');
        c.drawImage(L.cv, 50 - L.w / 2, 101.8 - CP.SH - 5.3, L.w, L.h);
      }
      /* Balls Back / REDEMPTION / OVERTIME: pop up from 30% in 0.25s, hold, then shrink away in 0.08s */
      if (st.ban) {
        const t = st.ban.t,
          d = st.ban.dur,
          ein = Math.min(1, t / 0.25),
          eout = Math.max(0, Math.min(1, (d - t) / 0.08)),
          sc = (0.3 + 0.7 * (1 - Math.pow(1 - ein, 3))) * (0.6 + 0.4 * eout),
          L = cpBan(st.ban.txt);
        c.save();
        c.globalAlpha = Math.min(1, t / 0.06) * eout;
        c.translate(50, 0.525 * H);
        c.scale(sc, sc);
        c.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        c.restore();
      }
    },
  },
  dbg() {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g || g.type !== 'cup') return null;
    const st = cv.st,
      cups = st.cups || this.cv.target(g),
      P = cpPos(cups.length),
      b = cpProj(0, CP.br, CP.Z0);
    return {
      s: cv.s,
      H: CP.H,
      trans: st.trans ? st.trans.t : null,
      rep: !!(st.play || st.pendingSim),
      ball: b,
      can: this.cv.canThrow(cv, g),
      cups: P.map((q, i) => (cups[i] ? cpProj(q[0], CP.CH, q[1]) : null)),
      last: st.lastIn || null,
      why: st.why || null,
    };
  },
  test(a, d) {
    const cv = CV.cur,
      g = cur();
    if (cv && g && g.type === 'cup' && this.cv.canThrow(cv, g)) this.cv.throwAt(cv, a, d);
  },
  _cv() {
    return CV.cur;
  },
  _cp: { CP, cpProj, cpPos, cpAim, cpAssist, cpView },
  async act(a, t, g) {
    if (a === 'cup-start' || a === 'cup-again') return this.start();
    if (a === 'cup-menux') {
      document.querySelectorAll('.cpdim,.cpsheet').forEach(e => e.remove());
      return;
    }
    if (a === 'cup-menu') {
      const v = $('#view');
      if (!v || v.querySelector('.cpsheet')) return;
      const o = other(me);
      v.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="cup-menux"></div><div class="gp-sheet cpsheet"><h3>Cup Pong</h3>

        <div class="cpcols"><span class="cpcl">Your cups<small>what ${esc(nameOf(o))} aims at</small></span>${Object.keys(
          CPCOLS,
        )
          .map(
            k =>
              `<button class="cpcol${cpCol(me, g) === k ? ' on' : ''}" data-act="cup-col" data-col="${k}" style="background:${CPCOLS[k][1]}" aria-label="${CPCOLS[k][0]}"></button>`,
          )
          .join('')}</div>
        <button class="btn ghost" data-act="rules" onclick="setTimeout(()=>document.querySelectorAll('.cpdim,.cpsheet').forEach(e=>e.remove()),0)">How to play</button><button class="btn ghost" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(o))}</button>` : ''}<button class="btn" data-act="cup-menux">Close</button></div>`,
      );
      return;
    }
    if (a === 'cup-col') {
      const k = t && t.dataset && t.dataset.col;
      if (!CPCOLS[k] || !g) return;
      await upd(g, { col: { [me]: k } });
      const cv = CV.cur;
      if (cv && cv.st) cv.st.rk = null;
      /* the view re-renders on the update, so put the sheet back */ setTimeout(() => {
        if (!document.querySelector('.cpsheet')) {
          const g2 = cur();
          if (g2 && g2.type === 'cup') this.act('cup-menu', t, g2);
        }
      }, 0);
      return;
    }
  },
};

/*
 * save a throw without waiting for the server round trip: go on as soon as this phone's copy
 * has it (Firestore shows its own write at once)
 */
function cpSave(g, patch) {
  const pr = store.update(g.id, patch);
  if (practice || !store.db) return pr;
  const ts = patch.updatedAt || 0;
  return Promise.race([
    pr,
    new Promise(r => {
      const t0 = performance.now();
      const f = () => {
        const x = games.find(y => y.id === g.id);
        if ((x && (x.updatedAt || 0) >= ts) || performance.now() - t0 > 4000) r();
        else setTimeout(f, 16);
      };
      f();
    }),
  ]);
}
/* A make: the thrower cheers, the other is shocked. Game over: winner cheers, loser pouts. */
function cpFaces(c, st, g, me, opp, over, noOpp, ppu) {
  const done = over && g.winner && g.winner !== 'tie',
    R = st.react;
  if (!done && !R) return;
  for (const [p, x] of [
    [me, 7.92],
    [opp, 92.6],
  ]) {
    if (p === opp && noOpp) continue;
    let cc = {};
    try {
      cc = CH.get(p) || {};
    } catch (e) {
      report(e);
    }
    const mood = done
      ? g.winner === p
        ? cc.win || 'cheer'
        : cc.lose || 'cry'
      : R.miss
        ? R.p === p
          ? 'pout'
          : null
        : R.p === p
          ? 'cheer'
          : 'shocked';
    if (!mood) continue;
    Reactions.face(c, p, mood, x, 10.2, 6.2, done ? st.over - 0.35 : R.t, ppu);
  }
}
/*
 * hold the character card until the last ball, the cup pickup and the result box have played
 * (the card takes ~0.5s to build, so it lands ~1.5s after the box) (the other phone watches the
 * replay first)
 */
Reactions.hold('cup', g => {
  const cv = CV.cur,
    st = cv && cv.st;
  if (!st || st.gid !== g.id || route.screen !== 'game' || route.id !== g.id) return false;
  return (
    !!(st.sim || st.busy || st.play || st.pendingSim || st.sink || (st.queue && st.queue.length)) ||
    (st.over || 0) < 1.25
  );
});
