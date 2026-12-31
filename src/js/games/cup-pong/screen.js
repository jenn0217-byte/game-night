/* Cup Pong: the screen and its buttons */
function fitCupScreen(game) {
  const host = document.getElementById('cv-host'),
    wrap = document.querySelector('.wrap'),
    spec = G.cup.cv;
  if (!host || !wrap) return;
  host.style.maxWidth = '';
  {
    const element = document.querySelector('.cpmenu'),
      s = (host.clientWidth || 340) / 100;
    if (element) {
      const _sz = Math.max(44, Math.round(7.54 * s));
      element.style.width = element.style.height = _sz + 'px';
      element.style.left = Math.round(21.35 * s - _sz / 2) + 'px';
      element.style.top = Math.round(10.0 * s - _sz / 2) + 'px';
    }
  }
  const state = canvasGame.cur && canvasGame.cur.st;
  if (state && state.path) {
    state.refit = true;
    return;
  }
  const width = host.clientWidth || 340,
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
  const sceneHeight = Math.max(105, Math.min(232, Math.floor((avail / width) * 100 * 100) / 100));
  const vk = innerWidth + 'x' + Math.round(vh);
  if (Math.abs(sceneHeight - spec.H) <= 0.2) {
    spec._pH = null;
    spec._vk = vk;
  }
  if (Math.abs(sceneHeight - spec.H) > 0.2) {
    const fresh = !(canvasGame.cur && canvasGame.cur.st && canvasGame.cur.st.bgN) || spec._vk !== vk,
      now = performance.now();
    if (!fresh && !(spec._pH === sceneHeight && now - spec._pT >= 350)) {
      if (spec._pH !== sceneHeight) {
        spec._pH = sceneHeight;
        spec._pT = now;
      }
      clearTimeout(spec._pTm);
      spec._pTm = setTimeout(() => {
        const game = cur();
        if (game && game.type === 'cup') fitCupScreen(game);
      }, 380);
      return;
    }
    spec._vk = vk;
    spec._pH = null;
    spec.H = sceneHeight;
    cupSetHeight(sceneHeight);
    host.style.aspectRatio = `100 / ${sceneHeight}`;
    if (canvasGame.cur) {
      canvasGame.cur.st.bg = null;
      mountCanvas(game, spec);
    }
  }
}
G.cup = {
  resQuiet: game => !practice,
  _rq: (() => {
    attempt(() => (window.askForNewGame = Object.assign(window.askForNewGame || {}, { cup: game => !practice })));
    return 1;
  })(),
  holdDing: nc => route.screen === 'game' && route.id === nc.id,
  _cro: (() => {
    attempt(() => {
      const nv = navigator,
        v0 = nv.vibrate && nv.vibrate.bind(nv);
      if (v0 && !nv.isNewView) {
        let lt = 0;
        nv.vibrate = x => {
          const now = performance.now();
          if (Array.isArray(x) && now - lt < 80) return true;
          if (Array.isArray(x)) lt = now;
          return v0(x);
        };
        nv.isNewView = 1;
      }
    });
    attempt(() => {
      const body = document.body,
        f = () => body.classList.toggle('chres-on', !!body.querySelector(':scope>.chres'));
      new MutationObserver(f).observe(body, { childList: true });
      f();
    });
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
        cups: { p1: cupRack(), p2: cupRack() },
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
  myMove: game => game.status === 'active' && game.turn === me,
  /* practice hand-off waits for the throw, the cup lift, the replay and the SENT capsule */
  busy() {
    const current = canvasGame.cur,
      state = current && current.st;
    return !!(
      state &&
      (state.sim ||
        state.busy ||
        state.sink ||
        state.slide ||
        state.play ||
        state.pendingSim ||
        (state.queue && state.queue.length) ||
        state.sent != null ||
        state.ban ||
        state.trans)
    );
  },
  sub(game) {
    const cups = game.cups || {},
      m =
        game.status === 'active' && game.turn === me && game.msg && game.msg.indexOf(nameOf(other(me))) === 0
          ? ' · ' + game.msg
          : '';
    return game.redeem === me && game.turn === me
      ? 'Redemption! Clear their cups'
      : `You ${cupLeft(cups[me])} cups · ${nameOf(other(me))} ${cupLeft(cups[other(me)])}${m}`;
  },
  /* a finished game keeps the full table; Play again fades in at the bottom once the result box is up */
  view(game) {
    return `<div class="cpstage"><div class="cvwrap cupwrap" id="cv-host"></div><button class="cpmenu" data-act="cup-menu" aria-label="Menu"><i></i></button>${game.status === 'done' ? `<div class="cpdone">${doneRow(game)}</div>` : ''}</div>`;
  },
  after(game) {
    fitCupScreen(game);
    requestAnimationFrame(() => {
      const game = cur();
      if (game && game.type === 'cup') fitCupScreen(game);
    });
    setTimeout(() => {
      const game = cur();
      if (game && game.type === 'cup') fitCupScreen(game);
    }, 120);
    setTimeout(() => {
      const game = cur();
      if (game && game.type === 'cup') fitCupScreen(game);
    }, 450);
  },
  async resolve(game, shot, sim) {
    const opp = other(me),
      before = (game.cups || {})[opp] || cupRack();
    let after = before.slice();
    if (sim.made >= 0) after[sim.made] = 0;
    const made = (game.made || 0) + (sim.made >= 0 ? 1 : 0),
      th = (game.throws == null ? 2 : game.throws) - 1,
      turnNumber = game.tn || 1,
      red = game.redeem || null;
    const prev = (
      game.replay && game.replay.by === me && game.replay.tn === turnNumber ? game.replay.shots || [] : []
    ).filter(x => x.id !== shot.id);
    const left = cupLeft(after);
    if (sim.made >= 0 && left) after = cupRerack(after);
    const patch = { cups: { [opp]: after }, replay: { by: me, tn: turnNumber, shots: [...prev, shot].slice(-8) } };
    let event = null;
    if (!left) {
      if (red === me) {
        patch.cups = { p1: [1, 1, 1], p2: [1, 1, 1] };
        patch.redeem = null;
        patch.turn = opp;
        patch.throws = 2;
        patch.made = 0;
        patch.tn = turnNumber + 1;
        patch.msg = 'Redemption! Overtime, 3 cups each';
        event = 'ot';
      } else {
        patch.redeem = opp;
        patch.turn = opp;
        patch.throws = 2;
        patch.made = 0;
        patch.tn = turnNumber + 1;
        patch.msg = `${nameOf(opp)} gets a redemption turn`;
        event = 'sent';
      }
    } else if (red === me && sim.made < 0) {
      patch.status = 'done';
      patch.winner = opp;
      patch.redeem = null;
      patch.msg = `${nameOf(me)} missed the redemption`;
      event = 'done';
    } else if (th <= 0) {
      if (made >= 2) {
        patch.throws = 2;
        patch.made = 0;
        patch.msg = 'Balls back';
        event = 'bb';
      } else if (red === me) {
        patch.status = 'done';
        patch.winner = opp;
        patch.redeem = null;
        patch.msg = `${nameOf(me)} missed the redemption`;
        event = 'done';
      } else {
        patch.throws = 2;
        patch.made = 0;
        patch.turn = opp;
        patch.tn = turnNumber + 1;
        patch.msg = made ? `${nameOf(me)} sank ${made === 1 ? 'a cup' : made + ' cups'}` : `${nameOf(me)} missed`;
        event = 'sent';
      }
    } else {
      patch.throws = th;
      patch.made = made;
    }
    await cupSave(game, patch);
    return { ev: event, rerack: after.length !== before.length };
  },
  cv: {
    W: 100,
    H: 175,
    init(view, game) {
      view.stMe = me;
      cupSetHeight(this.H);
      cupSeenLoad(game.id);
      view.st = {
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
        gid: game.id,
        tnSeen: null,
        clock: 0,
        slide: null,
        ripple: null,
        why: '',
        trans: null,
        near: null,
        nslide: null,
        over: game.status === 'done' ? 9 : 0,
        ballT: 9,
      };
      {
        const lastState = this.lastState || {};
        for (const k of ['bgN', 'bgW', 'bgH', 'bgR', 'bgRW', 'bgRH', 'warm', 'rC', 'rk', 'shL', 'shK'])
          if (lastState[k] != null) view.st[k] = lastState[k];
      }
      this.lastState = view.st;
      if (!view.cpL) {
        view.cpL = true;
        const canvas = view.canvas,
          self = this;
        canvas.addEventListener('pointerdown', event => {
          const state = view.st;
          if (!state || !state.path) return;
          state.pid = event.pointerId;
          state.rect = canvas.getBoundingClientRect();
        });
        const pt = (st, event) => {
          const rect = st.rect;
          return {
            x: (event.clientX - rect.left) / view.s,
            y: (event.clientY - rect.top) / view.s,
            t: performance.now(),
          };
        };
        const onMove = event => {
          const state = view.st;
          if (!view.alive || !state || !state.path || event.pointerId !== state.pid) return;
          state.path.push(pt(state, event));
        };
        const end = cancel => event => {
          const state = view.st;
          if (!view.alive) {
            if (!view.alive) {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', upH);
              window.removeEventListener('pointercancel', ccH);
            }
            return;
          }
          if (!state || !state.path || event.pointerId !== state.pid) return;
          const path = state.path;
          state.path = null;
          if (!cancel) {
            const p = pt(state, event),
              q = path[path.length - 1];
            if (Math.hypot(p.x - q.x, p.y - q.y) < 20) path.push(p);
          }
          self.finish(view, path, cur());
          if (state.refit) {
            state.refit = false;
            const g = cur();
            if (g && g.type === 'cup') fitCupScreen(g);
          }
        };
        const upH = end(false),
          ccH = end(true);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerup', upH);
        window.addEventListener('pointercancel', ccH);
      }
    },
    target(game) {
      const cups = game.cups || {};
      return (game.turn === me ? cups[other(me)] : cups[me]) || cupRack();
    },
    banner(view, txt, col, ink, dur) {
      view.st.ban = { txt, t: 0, col: col || '#FFFFFF', ink: ink || 'rgba(17,17,20,.9)', dur: dur || 1.25 };
      if (txt === 'Balls Back') playEffect('note', { pitch: 1.25, vol: 0.6 });
      else if (txt === 'OVERTIME') playEffect('boing');
      else if (txt === 'REDEMPTION') playEffect('swish', { vol: 0.55 });
    },
    sync(view, game) {
      if (view.stMe !== me && !view.st.sim && !view.st.busy) this.init(view, game);
      const state = view.st,
        replay = game.replay;
      cupSetHeight(this.H);
      if (replay && replay.by !== me && replay.shots)
        for (const shot of replay.shots)
          if ((shot.v || 0) < 8) cupSeen.add(shot.id);
          else if (
            !cupSeen.has(shot.id) &&
            !state.queue.some(q => q.id === shot.id) &&
            !(state.play && state.play.id === shot.id)
          )
            state.queue.push({ ...shot, by: replay.by });
      if (!state.sim && !state.busy && !state.pendingSim && !state.play && !(state.trans && !state.queue.length))
        this.next(view, game);
    },
    /* cups changed shape (re-rack): remaining cups slide into the new formation. */
    mkSlide(old, arr) {
      if (old && arr && old.length > arr.length && cupLeft(old) === arr.length && arr.length > 0) {
        const P0 = cupRackPositions(old.length),
          P1 = cupRackPositions(arr.length),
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
    setCups(state, arr) {
      const old = state.cups;
      arr = arr.slice();
      const sl = this.mkSlide(old, arr);
      if (sl) state.slide = sl;
      else if (old && old.length !== arr.length) state.slide = null;
      state.cups = arr;
    },
    next(view, game) {
      const state = view.st;
      if (state.queue.length) {
        const s = state.queue.shift();
        state.play = s;
        state.keep = null;
        state.trans = null;
        state.near = null;
        cupSeenAdd(game.id, s.id);
        this.setCups(state, s.from || cupRack());
        state.rest = (state.queue.length ? 0.22 : state.play && state.playN ? 0.26 : 0.42) + (state.slide ? 0.35 : 0);
        state.playN = (state.playN || 0) + 1;
        state.pendingSim = simulateCupThrow(state.cups, s.a, s.d, s.v);
        state.seenTop = false;
        return;
      }
      const was = state.play;
      if (state.play) state.why = '';
      state.play = null;
      state.playN = 0;
      if (was && game.status === 'active' && game.turn === me) {
        const mine = ((game.cups || {})[me] || cupRack()).slice();
        state.nslide = this.mkSlide(state.cups, mine);
        state.near = mine;
        state.slide = null;
        state.cups = this.target(game).slice();
        state.trans = { t: -0.77, ban: null };
      } else {
        state.trans = null;
        state.near = null;
        if (game.turn === me || game.status !== 'active') state.keep = null;
        this.setCups(state, state.keep || this.target(game));
      }
      const key = game.tn + '/' + game.turn + '/' + game.status;
      if (state.tnSeen !== key) {
        const first = state.tnSeen == null;
        state.tnSeen = key;
        let ban = null;
        if (game.status === 'active' && game.redeem && game.redeem === game.turn && (!first || was || game.turn === me))
          ban = ['REDEMPTION', 1.6];
        else if (game.status === 'active' && game.msg && /^Redemption! Overtime/.test(game.msg) && !first)
          ban = ['OVERTIME', 1.4];
        if (ban) {
          if (state.trans) state.trans.ban = ban;
          else this.banner(view, ban[0], null, null, ban[1]);
        }
      }
    },
    step(view, dt) {
      const state = view.st;
      state.clock += dt;
      if (state.rest > 0) {
        state.rest -= dt;
        if (state.rest <= 0 && state.pendingSim) {
          state.sim = state.pendingSim;
          state.pendingSim = null;
          playEffect('whoosh', { vol: 0.3 });
        }
      }
      if (state.slide) {
        state.slide.t += dt;
        if (state.slide.t > 0.2) state.slide = null;
      }
      if (state.nslide) {
        state.nslide.t += dt;
        if (state.nslide.t > 0.2) state.nslide = null;
      }
      if (state.trans) {
        const startTime = state.trans.t;
        state.trans.t += dt;
        if (startTime < 0 && state.trans.t >= 0 && !practice) {
          playSound('ding');
        }
        if (startTime < 0 && state.trans.t >= 0 && state.trans.ban)
          this.banner(view, state.trans.ban[0], null, null, state.trans.ban[1]);
        if (state.trans.t >= 0.8) {
          state.trans = null;
          state.near = null;
        }
      }
      if (state.sink) {
        const s0 = state.sink.t;
        state.sink.t += dt;
        if (s0 < CPK.f && state.sink.t >= CPK.f) {
          playEffect('swish', { vol: 0.28 });
        }
        if (state.sink.t > CPK.end) {
          if (state.cups && state.sink.n === state.cups.length) state.cups[state.sink.i] = 0;
          state.sink = null;
        }
      }
      if (state.ban) {
        state.ban.t += dt;
        if (state.ban.t > state.ban.dur) state.ban = null;
      }
      if (state.react) {
        state.react.t += dt;
        if (state.react.t > 1.5) state.react = null;
      }
      state.ballT = (state.ballT || 0) + dt;
      if (state.sent != null) {
        state.sent += dt;
        if (state.sent > 1.45) state.sent = null;
      }
      {
        const game = cur();
        if (game && game.type === 'cup' && game.status === 'done') {
          if (!state.sim && !state.busy && !state.play && !state.queue.length && !state.pendingSim && !state.sink) {
            const over = state.over || 0;
            state.over = over + dt;
            if (over < 0.35 && state.over >= 0.35 && !state.overFx) {
              state.overFx = 1;
              Reactions.winBeat(game);
              if (!practice && game.winner && game.winner !== 'tie') {
                const w = game.winner === me;
                setTimeout(() => {
                  playSound(w ? 'win' : 'lose');
                  if (w) throwConfetti(70);
                }, 120);
              }
            }
          }
        } else {
          state.over = 0;
          state.overFx = 0;
        }
      }
      const sim = state.sim;
      if (!sim) return;
      const rims = sim.rims || 0,
        bouncesBefore = sim.bounces || 0;
      {
        sim._a = (sim._a || 0) + dt * 1.08;
        const n = Math.floor(sim._a * 240 + 1e-6);
        sim._a -= n / 240;
        if (n) sim.step(n / 240);
      }
      if ((sim.rims || 0) > rims) {
        playEffect('tick', { pitch: 1.3 });
        playEffect('plip', { vol: 0.5 });
      }
      if ((sim.bounces || 0) > bouncesBefore) {
        playEffect('tok', { pitch: 0.72, vol: 0.45 });
      }
      if (sim.done) {
        state.sim = null;
        const ok = sim.made >= 0;
        if (!ok) {
          playEffect('tok', { pitch: 0.55, vol: 0.3 });
          state.react = { p: state.play && state.play.by ? state.play.by : me, t: 0, miss: 1 };
        }
        if (ok) {
          attempt(() => {
            if (!LESS_MOTION && view.canvas.animate)
              view.canvas.animate(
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
              playEffect('coin', { pitch: 1.25, vol: 0.28 });
            }, 60);
          });
          state.react = { p: state.play && state.play.by ? state.play.by : me, t: 0 };
          state.sink = { i: sim.made, t: 0, n: sim.cups.length };
          if (!state.play) navigator.vibrate(24);
          playEffect('splash');
        }
        /* a make: the cup is picked up and thrown off in ~1.2s, then the turn moves on */
        const wait = ok
          ? 1230
          : (() => {
              const gx = cur();
              return gx && !state.play && ((gx.throws == null ? 2 : gx.throws) <= 1 || gx.redeem === me) ? 500 : 120;
            })();
        if (ok && !state.play) {
          const gx = cur();
          if (gx && gx.id === state.gid) {
            const th = (gx.throws == null ? 2 : gx.throws) - 1,
              cs = ((gx.cups || {})[other(me)] || cupRack()).map((v, i) => (i === sim.made ? 0 : v));
            if (gx.redeem !== me && ((th <= 0 && !(gx.made || 0)) || cupLeft(cs) === 0)) {
              state.sentE = 1;
              setTimeout(() => {
                if (canvasGame.cur === view && state.sent == null && state.sentE) {
                  state.sent = 0;
                  playEffect('pop', { pitch: 1.15, vol: 0.35 });
                  navigator.vibrate(10);
                }
              }, 500);
            }
          }
        }
        if (state.play) {
          state.busy = true;
          let bbR = false;
          attempt(() => {
            const gx = cur(),
              shots = (gx && gx.replay && gx.replay.shots) || [],
              k = shots.findIndex(shot => shot.id === state.play.id);
            if (ok && k > 0 && shots[k].n === 1 && shots[k].mk && shots[k - 1].mk && shots[k - 1].n === 2)
              bbR = cupLeft(state.cups.map((cup, i) => (i === sim.made ? 0 : cup))) > 0;
          });
          setTimeout(
            () => {
              state.busy = false;
              const game = cur();
              if (game && game.id === state.gid && canvasGame.cur === view) {
                if (state.sink) {
                  state.cups[state.sink.i] = 0;
                  state.sink = null;
                }
                this.next(view, game);
                if (bbR) {
                  this.banner(view, 'Balls Back', null, null, 1.27);
                }
              }
            },
            state.queue.length ? Math.max(120, wait - 350) : wait,
          );
          return;
        }
        const g = cur();
        if (!g || g.id !== state.gid) return;
        state.busy = true;
        const shot = state.myShot;
        state.myShot = null;
        setTimeout(async () => {
          const game = cur();
          let r = null;
          if (game && game.id === state.gid) r = await G.cup.resolve(game, shot, sim);
          state.busy = false;
          if (state.sink) {
            state.cups[state.sink.i] = 0;
            state.sink = null;
          }
          state.ballT = 0;
          if (r) {
            if (r.ev === 'bb') this.banner(view, 'Balls Back', null, null, 1.27);
            else if (r.ev === 'ot') this.banner(view, 'OVERTIME', null, null, 1.4);
            else if (r.ev === 'sent') {
              if (state.sentE && state.sent != null) state.sentE = 0;
              else {
                state.sentE = 0;
                state.sent = 0;
                playEffect('pop', { pitch: 1.15, vol: 0.35 });
                navigator.vibrate(10);
              }
              const game = cur();
              state.keep = game && game.cups ? game.cups[other(me)] || null : null;
              if (!practice && game && game.status === 'active' && game.redeem && game.redeem !== me) {
                const id = game.id;
                setTimeout(() => {
                  const game = cur();
                  if (
                    game &&
                    game.id === id &&
                    game.status === 'active' &&
                    game.redeem &&
                    game.redeem !== me &&
                    canvasGame.cur === view &&
                    !state.play &&
                    !state.queue.length
                  )
                    this.banner(view, 'REDEMPTION', null, null, 1.6);
                }, 1450);
              }
            }
          }
          const currentGame = cur();
          if (currentGame && currentGame.id === state.gid && canvasGame.cur === view) {
            state.tnSeen = currentGame.tn + '/' + currentGame.turn + '/' + currentGame.status;
            this.next(view, currentGame);
          }
        }, wait);
      }
    },
    canThrow(view, game) {
      const state = view.st;
      return (
        game &&
        game.type === 'cup' &&
        game.status === 'active' &&
        game.turn === me &&
        !state.sim &&
        !state.busy &&
        !state.play &&
        !state.queue.length &&
        !state.pendingSim &&
        !state.sink &&
        !state.slide &&
        !state.trans &&
        state.ballT >= 0.3 &&
        !(state.ban && state.ban.txt === 'REDEMPTION' && state.ban.t < state.ban.dur - 0.15)
      );
    },
    /* the gesture lives on window listeners (see init) so a re-render or a lost capture never drops it */
    down(view, p, game) {
      if (!this.canThrow(view, game)) return;
      if (p.y > 0.5 * CP.H) view.st.path = [p];
    },
    move() {},
    up() {},
    finish(view, path, game) {
      const state = view.st;
      if (!path || path.length < 2 || !this.canThrow(view, game)) return;
      const r = cupAim(path);
      if (!r) return;
      const as = assistCupThrow(state.cups || this.target(game), r.X, r.Z);
      state.lastIn = { raw: r, as };
      cupHintDone();
      this.throwAt(view, as.X, Math.max(CP.Z0 + 12, Math.min(CP.TL + 16, as.Z)));
    },
    throwAt(view, throwX, d) {
      const state = view.st;
      state.lastX = +throwX.toFixed(1);
      throwX = +Math.max(-60, Math.min(60, throwX)).toFixed(2);
      d = +d.toFixed(1);
      state.myShot = { id: shotId(), a: throwX, d, v: 9, from: state.cups.slice() };
      try {
        const s2 = simulateCupThrow(state.cups, throwX, d, 9);
        let n = 0;
        while (!s2.done && n++ < 4000) s2.sub(1 / 240);
        state.preSk = s2.made >= 0 ? s2.made : null;
        state.myShot.mk = state.preSk != null ? 1 : 0;
        const gq = cur();
        state.myShot.n = gq && gq.throws != null ? gq.throws : 2;
      } catch (_) {
        state.preSk = null;
      }
      state.rPdone = 0;
      cupSeenAdd(state.gid, state.myShot.id);
      if (!practice && store.db) {
        const gq = cur();
        if (gq && gq.id === state.gid) {
          const tn = gq.tn || 1,
            pv = gq.replay && gq.replay.by === me && gq.replay.tn === tn ? gq.replay.shots || [] : [];
          attempt(() => {
            const pr = store.update(gq.id, {
              replay: { by: me, tn, shots: [...pv.filter(x => x.id !== state.myShot.id), state.myShot].slice(-8) },
            });
            pr?.catch?.(() => {});
          });
        }
      }
      playEffect('whoosh', { vol: 0.3 });
      navigator.vibrate(6);
      state.sim = simulateCupThrow(state.cups, throwX, d, 9);
    },
    /* rack positions with a re-rack slide applied (slide.t below 0 is the wait before it starts) */
    slid(n, sl) {
      return cupRackPositions(n).map((q, i) => {
        if (sl && sl.from[i]) {
          const progress = Math.max(0, Math.min(1, sl.t / 0.2)),
            eased = 1 - Math.pow(1 - progress, 3),
            f = sl.from[i];
          return [f[0] + (q[0] - f[0]) * eased, f[1] + (q[1] - f[1]) * eased];
        }
        return q;
      });
    },
    /* shadows of many cups as one layer, so overlaps do not double up */
    shadows(view, ctx, list) {
      if (view.st && view.st.trans && view.st.trans.t >= 0) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        for (const [X, Z] of list) {
          const pts = cupShadow(X, Z);
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.closePath();
        }
        ctx.fill('nonzero');
        ctx.restore();
        return;
      }
      const state = view.st,
        canvas = state.shL || (state.shL = document.createElement('canvas'));
      if (canvas.width !== view.canvas.width || canvas.height !== view.canvas.height) {
        canvas.width = view.canvas.width;
        canvas.height = view.canvas.height;
        state.shK = null;
      }
      /*
       * the blurred layer is only repainted when the cups move (a rack slide or a lifted cup);
       * otherwise the cached layer is composited
       */
      const key =
        list.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(';') + '|' + CP.Dc.toFixed(2) + '|' + CP.H;
      if (state.shK !== key && state.shP !== key) {
        state.shP = key;
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        for (const [X, Z] of list) {
          const pts = cupShadow(X, Z);
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.closePath();
        }
        ctx.fill('nonzero');
        ctx.restore();
        return;
      }
      if (state.shK !== key) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, 0, 0);
        ctx.fillStyle = '#000';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 0.7 * view.dpr * view.s;
        ctx.shadowOffsetX = 4000 * view.dpr * view.s;
        ctx.translate(-4000, 0);
        ctx.beginPath();
        for (const [X, Z] of list) {
          const pts = cupShadow(X, Z);
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.closePath();
        }
        ctx.fill('nonzero');
        ctx.translate(4000, 0);
        ctx.shadowColor = 'rgba(0,0,0,0)';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        state.shK = key;
      }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 0.32;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, 0, 0);
    },
    /* the replay view and the glide into the throwing view: one 3D scene in your own world, both racks */
    draw3(view, ctx, game, rep) {
      const state = view.st,
        opp = other(me),
        cups = game.cups || {},
        height = this.H,
        bufferWidth = Math.round(100 * view.s * view.dpr);
      const io = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
        cam = rep ? CP.cams.rep : cupCameraMix(CP.cams.rep, CP.cams.std, io(Math.min(1, state.trans.t / 0.8)));
      cupCamera(cam);
      if (rep) {
        if (!state.bgR || state.bgRW !== bufferWidth || state.bgRH !== height) {
          const canvas = document.createElement('canvas');
          canvas.width = bufferWidth;
          canvas.height = Math.round(height * view.s * view.dpr);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.scale(bufferWidth / 100, bufferWidth / 100);
            cupRoomDraw(ctx);
          }
          state.bgR = canvas;
          state.bgRW = bufferWidth;
          state.bgRH = height;
        }
        ctx.drawImage(state.bgR, 0, 0, 100, height);
      } else cupRoomDraw(ctx);
      const thrower = state.play ? state.play.by : opp,
        farCups = rep ? cups[thrower] || cupRack() : state.cups || this.target(game),
        farCol = cupColor(rep ? thrower : opp);
      const playing = rep && (state.play || state.pendingSim),
        nearCups = playing ? state.cups || cupRack() : state.near || cups[me] || cupRack(),
        nearSlide = playing ? state.slide : state.nslide,
        nearCol = cupColor(me);
      const fz = 13.6 * (rep ? 1 : 1 - io(Math.min(1, state.trans.t / 0.8))),
        farPoints = cupRackPositions(farCups.length).map(q => [q[0], q[1] + fz]),
        nearPoints = this.slid(nearCups.length, nearSlide).map(q => cpM(q[0], q[1]));
      const vis = (X, Z) => {
        const p = cupProject(X, CP.CH, Z);
        return p[1] < height + 12 && p[1] > -30 && p[0] > -20 && p[0] < 120;
      };
      const sink = playing && state.sink && state.sink.n === nearCups.length ? state.sink : null,
        sim = playing ? state.sim : null,
        ball = sim ? sim.b : null,
        inCup = ball && sim.made >= 0;
      const items = [],
        sh = [];
      farCups.forEach((v, i) => {
        if (v && vis(farPoints[i][0], farPoints[i][1])) {
          items.push({ z: farPoints[i][1], X: farPoints[i][0], col: farCol });
          sh.push(farPoints[i]);
        }
      });
      nearCups.forEach((v, i) => {
        if (!v || !vis(nearPoints[i][0], nearPoints[i][1])) return;
        const sk = sink && sink.i === i;
        items.push({
          z: nearPoints[i][1],
          X: nearPoints[i][0],
          col: nearCol,
          sink: sk ? sink.t : null,
          made: inCup && sim.made === i,
        });
        if (!sk) sh.push(nearPoints[i]);
      });
      this.shadows(view, ctx, sh);
      /* the thrower's ball, mirrored into your world. */
      let bx = 0,
        by = 0,
        bz = 0,
        isBallShown = false;
      if (ball) {
        const m = cpM(ball.x, ball.z);
        bx = m[0];
        by = ball.y;
        bz = m[1];
        const p = cupProject(bx, by, bz);
        if (p[1] < -1) state.seenTop = true;
        isBallShown = !inCup && (state.seenTop || sim.t > 0.45);
        if (isBallShown && Math.abs(bx) <= CP.TW && bz >= CP.MZ - CP.TL && bz <= CP.TL && ball.y > -1)
          cupBallShadow(ctx, bx, Math.max(0, by), bz, 0.5 * sim.alpha);
        if (isBallShown) items.push({ z: bz + CP.R * 0.2, ball: 1 });
      }
      if (!rep) {
        // your next ball waits at its spot during the glide
        cupBallShadow(ctx, 0, CP.br, CP.Z0, 0.5);
        items.push({ z: CP.Z0, idle: 1 });
      }
      items.sort((p, q) => q.z - p.z);
      for (const item of items) {
        if (item.ball) {
          cupBall(ctx, bx, by, bz, sim.alpha);
          continue;
        }
        if (item.idle) {
          cupBall(ctx, 0, CP.br, CP.Z0);
          continue;
        }
        if (item.sink != null) {
          cupSinkDraw(ctx, item.X, item.z, item.sink, item.col);
          continue;
        }
        const rim = drawPartyCup(ctx, item.X, item.z, 0, null, true, item.col);
        if (item.made) {
          const m = cpM(ball.x, ball.z);
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(rim.tx, rim.ty, rim.rx, rim.ry * 1.05, 0, 0, Math.PI * 2);
          ctx.clip();
          cupBall(ctx, m[0], ball.y, m[1]);
          ctx.restore();
        }
      }
      cupCamera(CP.cams.std);
    },
    draw(view, ctx) {
      const state = view.st,
        game = cur(),
        height = this.H;
      if (!game || game.type !== 'cup') return;
      if (CP.H !== height) cupSetHeight(height);
      cupScale(view);
      const bufferWidth = Math.round(100 * view.s * view.dpr);
      if (state.warm !== cupLayers.key) {
        state.warm = cupLayers.key;
        cupWarm(view, game);
      }
      cupCamera(CP.cams.std);
      /* both room pictures are painted up front, so neither the replay nor the end of the glide pays for it mid-animation */
      if (!state.bgN || state.bgW !== bufferWidth || state.bgH !== height) {
        const hp = Math.round(height * view.s * view.dpr);
        state.bgN = cupBackground(bufferWidth, hp);
        state.bgW = bufferWidth;
        state.bgH = height;
      }
      if (!state.bgR || state.bgRW !== bufferWidth || state.bgRH !== height) {
        cupCamera(CP.cams.rep);
        const canvas = document.createElement('canvas');
        canvas.width = bufferWidth;
        canvas.height = Math.round(height * view.s * view.dpr);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(bufferWidth / 100, bufferWidth / 100);
          cupRoomDraw(ctx);
        }
        state.bgR = canvas;
        state.bgRW = bufferWidth;
        state.bgRH = height;
        cupCamera(CP.cams.std);
      }
      const opp = other(me),
        trans = state.trans,
        rep = !!(state.play || state.pendingSim || state.queue.length) || !!(trans && trans.t < 0),
        glide = !rep && !!trans;
      const watching = game.status === 'active' && game.turn !== me;
      let sim = state.sim,
        myTurn = false,
        idle = false;
      if (rep || glide) this.draw3(view, ctx, game, rep);
      else {
        if (!state.bgN || state.bgW !== bufferWidth || state.bgH !== height) {
          const hp = Math.round(height * view.s * view.dpr);
          state.bgN = cupBackground(bufferWidth, hp);
          state.bgW = bufferWidth;
          state.bgH = height;
        }
        ctx.drawImage(state.bgN, 0, 0, 100, height);
        /* cup colours stay with each player: the rack on the table is theirs on your turn, yours while you wait */
        const owner = game.turn === me || state.keep ? opp : me,
          col = cupColor(owner);
        const cups = state.cups || this.target(game),
          ball = sim ? sim.b : null,
          points = this.slid(cups.length, state.slide);
        const inCup = ball && sim.made >= 0;
        /*
         * the rack is cached as one image while it is still (cheap frames); the ball is drawn on top
         * while it is in front of every cup.
         *     Live drawing is used while cups slide, while the ball is among the cups, and for the cup
         *     being picked up.
         */
        const drawRack = (ctx, skip) => {
          this.shadows(view, ctx, cups.map((cup, i) => (cup && i !== skip ? points[i] : null)).filter(Boolean));
          cups
            .map((cup, i) => i)
            .filter(i => cups[i] && i !== skip)
            .sort((p, q) => points[q][1] - points[p][1])
            .forEach(i => drawPartyCup(ctx, points[i][0], points[i][1], 0, null, true, col));
        };
        const live = cups.map((cup, i) => (cup ? points[i][1] : 1e9)),
          minZ = Math.min(...live),
          sinking = state.sink && state.sink.n === cups.length ? state.sink.i : -1;
        const fast = !state.slide && (!ball || (!inCup && ball.z < minZ - CP.R - CP.br - 0.5));
        if (fast) {
          const key = [
            cups.map((cup, i) => (cup && i !== sinking ? 1 : 0)).join(''),
            col,
            view.canvas.width,
            view.canvas.height,
            CP.H,
          ].join('|');
          if (state.rk !== key && state.rP && state.rPk === key) {
            const startTime = state.rC;
            state.rC = state.rP;
            state.rP = startTime;
            state.rPk = null;
            state.rk = key;
          }
          let liveR = false;
          if (state.rk !== key && state.rkP !== key) {
            state.rkP = key;
            liveR = true;
            drawRack(ctx, sinking);
          } else if (state.rk !== key) {
            const canvas = state.rC || (state.rC = document.createElement('canvas'));
            canvas.width = view.canvas.width;
            canvas.height = view.canvas.height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, 0, 0);
              drawRack(ctx, sinking);
            }
            state.rk = key;
          }
          if (!liveR) {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(state.rC, 0, 0);
            ctx.restore();
          }
          ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, 0, 0);
          if (sinking < 0 && sim && state.preSk != null && state.rPdone < 99 && sim.t > 0.05 && cups[state.preSk]) {
            // a little per frame: shadows first, then two cups a frame, far to near
            const ps = state.preSk;
            if (!state.rPdone) {
              state.rPdone = 1;
              state.rPk = null;
              const R3 = state.rP || (state.rP = document.createElement('canvas'));
              R3.width = view.canvas.width;
              R3.height = view.canvas.height;
              state.rJob = {
                k2: [
                  cups.map((cup, i) => (cup && i !== ps ? 1 : 0)).join(''),
                  col,
                  view.canvas.width,
                  view.canvas.height,
                  CP.H,
                ].join('|'),
                ord: cups
                  .map((cup, i) => i)
                  .filter(i => cups[i] && i !== ps)
                  .sort((p, q) => points[q][1] - points[p][1]),
                i: 0,
              };
            }
            const J = state.rJob,
              ctx = state.rP.getContext('2d');
            if (J && ctx) {
              ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, 0, 0);
              if (state.rPdone === 1) {
                this.shadows(view, ctx, cups.map((cup, i) => (cup && i !== ps ? points[i] : null)).filter(Boolean));
                state.rPdone = 2;
              } else {
                for (let n = 0; n < 2 && J.i < J.ord.length; n++, J.i++) {
                  const i = J.ord[J.i];
                  drawPartyCup(ctx, points[i][0], points[i][1], 0, null, true, col);
                }
                if (J.i >= J.ord.length) {
                  state.rPk = J.k2;
                  state.rPdone = 99;
                  state.rJob = null;
                }
              }
            }
          }
          if (sinking >= 0) {
            cupSinkDraw(ctx, points[sinking][0], points[sinking][1], state.sink.t, col);
            // 14. while the made cup sits and starts to rise it is behind the cups nearer the camera
            if (state.sink.t < CPK.b)
              cups
                .map((cup, i) => i)
                .filter(i => cups[i] && i !== sinking && points[i][1] < points[sinking][1] - 0.01)
                .sort((p, q) => points[q][1] - points[p][1])
                .forEach(i => drawPartyCup(ctx, points[i][0], points[i][1], 0, null, true, col));
          }
          if (ball && !inCup) {
            if (Math.abs(ball.x) <= CP.TW && ball.z >= CP.ZN && ball.z <= CP.TL && ball.y > -1)
              cupBallShadow(ctx, ball.x, Math.max(0, ball.y), ball.z, 0.5 * sim.alpha);
            if (!(ball.z > CP.TL && ball.y < 0)) cupBall(ctx, ball.x, ball.y, ball.z, sim.alpha);
          }
        } else {
          this.shadows(view, ctx, cups.map((cup, i) => (cup && i !== sinking ? points[i] : null)).filter(Boolean));
          const items = [];
          cups.forEach((cup, i) => {
            if (cup) items.push({ z: points[i][1], cup: i });
          });
          if (ball && !inCup) items.push({ z: ball.z - CP.R * 0.2, ball: 1 });
          items.sort((p, q) => q.z - p.z);
          if (ball && !inCup && Math.abs(ball.x) <= CP.TW && ball.z >= CP.ZN && ball.z <= CP.TL && ball.y > -1)
            cupBallShadow(ctx, ball.x, Math.max(0, ball.y), ball.z, 0.5 * sim.alpha);
          for (const item of items) {
            if (item.ball) {
              if (!(ball.z > CP.TL && ball.y < 0)) cupBall(ctx, ball.x, ball.y, ball.z, sim.alpha);
              continue;
            }
            const cup = item.cup;
            if (cup === sinking) {
              cupSinkDraw(ctx, points[cup][0], points[cup][1], state.sink.t, col);
              continue;
            }
            const rim = drawPartyCup(ctx, points[cup][0], points[cup][1], 0, null, true, col);
            if (inCup && sim.made === cup) {
              ctx.save();
              ctx.beginPath();
              ctx.ellipse(rim.tx, rim.ty, rim.rx, rim.ry * 1.05, 0, 0, Math.PI * 2);
              ctx.clip();
              cupBall(ctx, ball.x, ball.y, ball.z);
              ctx.restore();
            }
          }
        }
        myTurn = game.status === 'active' && game.turn === me;
        const th = game.throws == null ? 2 : game.throws;
        idle = myTurn && !sim && !state.busy && !state.sink && !state.slide;
        if (idle && state.ballT >= 0.3) {
          const k0 = Math.min(1, (state.ballT - 0.3) / 0.07),
            p = cupProject(0, CP.br, CP.Z0);
          let k = k0,
            ox = 0,
            oy = 0;
          {
            const d = state.path && state.path.length ? state.path : null,
              tg = d ? 1 : 0;
            state.grab =
              (state.grab || 0) +
              (tg - (state.grab || 0)) * Math.min(1, (state.clock - (state.grabT || state.clock)) * 25 + 0.35);
            state.grabT = state.clock;
            const grab = state.grab;
            if (d) {
              const a = d[0],
                b = d[d.length - 1],
                dx = b.x - a.x,
                dy = b.y - a.y,
                distance = Math.hypot(dx, dy) || 1,
                m = Math.min(7, distance * 0.16);
              state.gox = (dx / distance) * m;
              state.goy = (dy / distance) * m;
            }
            ox = (state.gox || 0) * grab;
            oy = (state.goy || 0) * grab;
            k = k0 * (1 + 0.12 * grab);
          }
          cupBallShadow(ctx, 0, CP.br, CP.Z0, 0.5 * k0);
          ctx.save();
          ctx.translate(p[0] + ox, p[1] + oy);
          ctx.scale(k, k);
          ctx.translate(-p[0], -p[1]);
          cupBall(ctx, 0, CP.br, CP.Z0);
          ctx.restore();
        }
        if (myTurn && th === 2 && !(sim && !state.busy)) {
          // the spare ball waits on the table at the left edge, grey (measured: centre 4.15,171.3)
          cupBallShadow(ctx, -20.1, CP.br, -12.9, 0.5);
          cupBall(ctx, -20.1, CP.br, -12.9, null, true);
        }
      }
      const waitBox =
        watching &&
        !rep &&
        !glide &&
        !sim &&
        !state.busy &&
        !state.ban &&
        !(state.rest > 0) &&
        !state.sink &&
        state.sent == null;
      /*
       * game over: 0.35s after the last ball, the screen darkens to half over 0.5s, the result box
       * pops, the winner's picture glows
       */
      const over = game.status === 'done' && !rep && state.over > 0.35,
        ov = over ? Math.min(1, (state.over - 0.35) / 0.5) : 0;
      if (over) {
        ctx.fillStyle = `rgba(0,0,0,${0.5 * ov})`;
        ctx.fillRect(0, 0, 100, height);
      }
      /* HUD: avatars, counts, capsules (all cached layers) */
      const glow = over && game.winner && game.winner !== 'tie' ? game.winner : null,
        hk = `hud|${nameOf(me)}|${nameOf(opp)}|${game.turn}|${game.status}|${PLAYER_COLORS[me]}|${glow || ''}`;
      const hud = cupHud(game, hk + (waitBox ? '|w' : ''), me, opp, waitBox, glow);
      ctx.drawImage(hud.cv, 0, 0, hud.w, hud.h);
      cupFaces(ctx, state, game, me, opp, over, waitBox, view.s * view.dpr);
      if (!state.sim && !state.sink && !state.slide) {
        Reactions.warm(6.2, view.s * view.dpr);
        Reactions.warm(6.2, view.s * view.dpr, ['pout']);
        if (state.bw !== view.s) {
          state.bw = view.s;
          attempt(() => ['Balls Back', 'REDEMPTION', 'OVERTIME'].forEach(cupBanner));
        }
      }
      const cap = (txt, y, bg, fg, big) => {
        const L = cupCapsule(txt, bg, fg, big);
        ctx.drawImage(L.cv, 50 - L.w / 2, y - L.h / 2, L.w, L.h);
      };
      const wallTop = 101.8 - CP.SH;
      if (over) {
        const winner = game.winner,
          L =
            winner === 'tie'
              ? cupCapsule('It’s a tie!', '#2A2D3A', '#fff', 1)
              : cupResultBox(
                  winner === me ? 'You won!' : nameOf(winner) + ' won!',
                  winner === me ? '#C93A80' : '#2A2D3A',
                ),
          k = Math.min(1, (state.over - 0.35) / 0.15),
          sc = 0.5 + 0.5 * (1 - Math.pow(1 - k, 3));
        ctx.save();
        ctx.translate(50, 0.52 * height);
        ctx.scale(sc, sc);
        ctx.globalAlpha = Math.min(1, k * 1.5);
        ctx.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        ctx.restore();
      } else if (false && idle && state.ballT >= 0.54 && cupHintOn())
        cap('Swipe up to throw', cupProject(0, CP.br, CP.Z0)[1] - 11, 'rgba(0,0,0,.5)', '#fff');
      else if (state.sent != null) {
        const sent = state.sent;
        ctx.fillStyle = `rgba(0,0,0,${0.15 * Math.min(1, sent / 0.1)})`;
        ctx.fillRect(0, 0, 100, height);
        if (sent < 1.3) {
          const L = cupSentBox(),
            k = Math.min(1, sent / 0.15),
            sc = 1.7 * (0.55 + 0.45 * (1 - Math.pow(1 - k, 3)));
          ctx.save();
          ctx.translate(50, wallTop);
          ctx.scale(sc, sc);
          ctx.drawImage(L.cv, -12.5, -3.5, 25, 7);
          const cp = Math.max(0, Math.min(1, (sent - 0.15) / 0.2));
          if (cp > 0) {
            ctx.beginPath();
            ctx.moveTo(4.7, 0.1);
            const p1 = [5.6, 1.05],
              p2 = [7.5, -1.15],
              distance = Math.hypot(p1[0] - 4.7, p1[1] - 0.1),
              l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
              d = cp * (distance + l2);
            if (d <= distance) ctx.lineTo(4.7 + ((p1[0] - 4.7) * d) / distance, 0.1 + ((p1[1] - 0.1) * d) / distance);
            else {
              ctx.lineTo(p1[0], p1[1]);
              const e = (d - distance) / l2;
              ctx.lineTo(p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e);
            }
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 0.55;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
          ctx.restore();
        } else {
          const u = Math.min(1, (sent - 1.3) / 0.15),
            eased = 1 - Math.pow(1 - u, 3),
            w = 25 + (64.2 - 25) * eased,
            h = 7 + (10.6 - 7) * eased;
          roundedRect(ctx, 50 - w / 2, wallTop - h / 2, w, h, 1.2 - 0.2 * eased);
          ctx.fillStyle = `rgba(0,0,0,${0.92 - 0.3 * eased})`;
          ctx.fill();
        }
      } else if (waitBox) {
        {
          const Q = cupLayer('qpill', 14, 11, ctx => {
            roundedRect(ctx, 0.2, 0.2, 13.1, 9.8, 4.9);
            ctx.fillStyle = '#D9D9D9';
            ctx.fill();
            ctx.font = '900 7.2px Nunito,"Arial Black",sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#8E8E8E';
            ctx.fillText('?', 6.75, 5.6);
          });
          ctx.drawImage(Q.cv, 85.1, 4.9, Q.w, Q.h);
        }
        ctx.fillStyle = 'rgba(0,0,0,.15)';
        ctx.fillRect(0, 0, 100, height);
        const L = cupBox(practice ? nameOf(game.turn) + "'s turn" : 'Waiting for opponent...');
        ctx.drawImage(L.cv, 50 - L.w / 2, 101.8 - CP.SH - 5.3, L.w, L.h);
      }
      /* Balls Back / REDEMPTION / OVERTIME: pop up from 30% in 0.25s, hold, then shrink away in 0.08s */
      if (state.ban) {
        const t = state.ban.t,
          d = state.ban.dur,
          ein = Math.min(1, t / 0.25),
          eout = Math.max(0, Math.min(1, (d - t) / 0.08)),
          sc = (0.3 + 0.7 * (1 - Math.pow(1 - ein, 3))) * (0.6 + 0.4 * eout),
          L = cupBanner(state.ban.txt);
        ctx.save();
        ctx.globalAlpha = Math.min(1, t / 0.06) * eout;
        ctx.translate(50, 0.525 * height);
        ctx.scale(sc, sc);
        ctx.drawImage(L.cv, -L.w / 2, -L.h / 2, L.w, L.h);
        ctx.restore();
      }
    },
  },
  dbg() {
    const current = canvasGame.cur,
      g = cur();
    if (!current || !g || g.type !== 'cup') return null;
    const state = current.st,
      cups = state.cups || this.cv.target(g),
      P = cupRackPositions(cups.length),
      b = cupProject(0, CP.br, CP.Z0);
    return {
      s: current.s,
      H: CP.H,
      trans: state.trans ? state.trans.t : null,
      rep: !!(state.play || state.pendingSim),
      ball: b,
      can: this.cv.canThrow(current, g),
      cups: P.map((q, i) => (cups[i] ? cupProject(q[0], CP.CH, q[1]) : null)),
      last: state.lastIn || null,
      why: state.why || null,
    };
  },
  test(a, d) {
    const current = canvasGame.cur,
      g = cur();
    if (current && g && g.type === 'cup' && this.cv.canThrow(current, g)) this.cv.throwAt(current, a, d);
  },
  _cv() {
    return canvasGame.cur;
  },
  _cp: {
    CP,
    cpProj: cupProject,
    cpPos: cupRackPositions,
    cpAim: cupAim,
    cpAssist: assistCupThrow,
    cpView: cupGameView,
  },
  async act(a, element, game) {
    if (a === 'cup-start' || a === 'cup-again') return this.start();
    if (a === 'cup-menux') {
      document.querySelectorAll('.cpdim,.cpsheet').forEach(element => element.remove());
      return;
    }
    if (a === 'cup-menu') {
      const element = $('#view');
      if (!element || element.querySelector('.cpsheet')) return;
      const opponent = other(me);
      element.insertAdjacentHTML(
        'beforeend',
        `<div class="cpdim" data-act="cup-menux"></div><div class="gp-sheet cpsheet"><h3>Cup Pong</h3>

        <div class="cpcols"><span class="cpcl">Your cups<small>what ${esc(nameOf(opponent))} aims at</small></span>${Object.keys(
          CUP_COLORS,
        )
          .map(
            k =>
              `<button class="cpcol${cupColor(me, game) === k ? ' on' : ''}" data-act="cup-col" data-col="${k}" style="background:${CUP_COLORS[k][1]}" aria-label="${CUP_COLORS[k][0]}"></button>`,
          )
          .join('')}</div>
        <button class="btn ghost" data-act="rules" onclick="setTimeout(()=>document.querySelectorAll('.cpdim,.cpsheet').forEach(e=>e.remove()),0)">How to play</button><button class="btn ghost" data-act="home">Back to Lavi Games</button>${practice ? `<button class="btn ghost" data-act="switch">Play as ${esc(nameOf(opponent))}</button>` : ''}<button class="btn" data-act="cup-menux">Close</button></div>`,
      );
      return;
    }
    if (a === 'cup-col') {
      const color = element && element.dataset && element.dataset.col;
      if (!CUP_COLORS[color] || !game) return;
      await upd(game, { col: { [me]: color } });
      const current = canvasGame.cur;
      if (current && current.st) current.st.rk = null;
      // the view re-renders on the update, so put the sheet back
      setTimeout(() => {
        if (!document.querySelector('.cpsheet')) {
          const game = cur();
          if (game && game.type === 'cup') this.act('cup-menu', element, game);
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
function cupSave(game, patch) {
  const pr = store.update(game.id, patch);
  if (practice || !store.db) return pr;
  const updatedAt = patch.updatedAt || 0;
  return Promise.race([
    pr,
    new Promise(r => {
      const startTime = performance.now();
      const f = () => {
        const x = games.find(y => y.id === game.id);
        if ((x && (x.updatedAt || 0) >= updatedAt) || performance.now() - startTime > 4000) r();
        else setTimeout(f, 16);
      };
      f();
    }),
  ]);
}
/* A make: the thrower cheers, the other is shocked. Game over: winner cheers, loser pouts. */
function cupFaces(ctx, state, game, me, opp, over, noOpp, ppu) {
  const done = over && game.winner && game.winner !== 'tie',
    react = state.react;
  if (!done && !react) return;
  for (const [p, x] of [
    [me, 7.92],
    [opp, 92.6],
  ]) {
    if (p === opp && noOpp) continue;
    let cc = {};
    attempt(() => (cc = CH.get(p) || {}));
    const mood = done
      ? game.winner === p
        ? cc.win || 'cheer'
        : cc.lose || 'cry'
      : react.miss
        ? react.p === p
          ? 'pout'
          : null
        : react.p === p
          ? 'cheer'
          : 'shocked';
    if (!mood) continue;
    Reactions.face(ctx, p, mood, x, 10.2, 6.2, done ? state.over - 0.35 : react.t, ppu);
  }
}
/*
 * hold the character card until the last ball, the cup pickup and the result box have played
 * (the card takes ~0.5s to build, so it lands ~1.5s after the box) (the other phone watches the
 * replay first)
 */
holdResultCard('cup', game => {
  const current = canvasGame.cur,
    state = current && current.st;
  if (!state || state.gid !== game.id || route.screen !== 'game' || route.id !== game.id) return false;
  return (
    !!(
      state.sim ||
      state.busy ||
      state.play ||
      state.pendingSim ||
      state.sink ||
      (state.queue && state.queue.length)
    ) || (state.over || 0) < 1.25
  );
});
