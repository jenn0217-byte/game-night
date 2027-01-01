/*
 * RETRO PING PONG (live). Court is 100 x 160 in p1's frame; p1 is at the bottom. The phone the ball
 * is heading toward decides hit or miss and sends the new ball.
 */
const PING_PONG = { W: 100, H: 160, PY: 148, PW: 22, PH: 3.2, BR: 2.2, V0: 62, UP: 1.06, VMAX: 150, WIN: 7 };
let pingPongState = null;
const pongFlip = () => me === 'p2';
function pongPath(id, p) {
  return 'live/' + id + '_' + p;
}
const PONG_SOUNDS = { hit: ['tok', 0.85, 1], wall: ['tok', 0.65, 0.5], miss: ['miss', 1, 1], go: ['start', 1, 0.9] };
/* a long rally climbs: `up` raises the pitch of each hit */
function playPongSound(k, up = 1) {
  const [name, pitch, vol] = PONG_SOUNDS[k];
  playEffect(name, { pitch: pitch * up, vol, nohap: 1 });
  navigator.vibrate(k === 'miss' ? 60 : 12);
}
/* my paddle is at y=PY in my own view; in p1's frame p2's paddle is at H-PY */
const myPaddleY = () => (me === 'p1' ? PING_PONG.PY : PING_PONG.H - PING_PONG.PY);
function pongMount(game) {
  const element = document.getElementById('ppcv');
  if (!element) return;
  const host = element.parentElement,
    wrap = document.querySelector('.wrap'),
    stage = host.closest('.cpstage');
  const vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9);
  if (stage && wrap) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
  }
  const width = host.clientWidth || 360,
    h = Math.max(Math.round(width * 1.45), Math.round(vh - host.getBoundingClientRect().top)),
    dpr = Math.min(2, devicePixelRatio || 1);
  element.width = Math.round(width * dpr);
  element.height = Math.round(h * dpr);
  element.style.width = width + 'px';
  element.style.height = h + 'px';
  const live = !practice && !!store.db;
  if (!pingPongState || pingPongState.id !== game.id) {
    if (pingPongState && pingPongState.unsub) attempt(() => pingPongState.unsub());
    pingPongState = {
      id: game.id,
      live,
      mx: 50,
      ox: 50,
      otx: 50,
      ball: null,
      seq: 0,
      oseq: 0,
      taken: 0,
      otaken: 0,
      phase: 'lobby',
      goAt: 0,
      serveAt: 0,
      server: 'p1',
      ready: false,
      ohere: false,
      ot: 0,
      trail: [],
      fx: [],
      dirty: true,
      last: 0,
      ended: false,
      hits: 0,
      bot: { x: 50 },
    };
    const score = game.status === 'done' && game.pp && game.pp.score,
      kept = live && LiveScore.read(game.id);
    if (score) Object.assign(pingPongState, { otaken: score[me] || 0, taken: score[other(me)] || 0 });
    else if (kept) Object.assign(pingPongState, kept, { back: true });
    if (live) {
      pingPongState.myDoc = LiveLink.doc(store.db.doc(pongPath(game.id, me)));
      pongSend(true);
    }
    if (game.status === 'active' && !(game.pp && game.pp.in && game.pp.in[me])) upd(game, { pp: { in: { [me]: 1 } } });
  }
  if (live && !pingPongState.unsub)
    attempt(
      () =>
        (pingPongState.unsub = store.db.doc(pongPath(game.id, other(me))).onSnapshot(
          s => {
            const d = s.exists ? s.data() : null;
            if (d) pongOnOpponent(d);
          },
          () => {},
        )),
    );
  pingPongState.cv = element;
  pingPongState.k = width / PING_PONG.W;
  pingPongState.dpr = dpr;
  pingPongState.VH = h / pingPongState.k;
  if (!element._pp) {
    element._pp = 1;
    const onMove = event => {
      const rect = element.getBoundingClientRect();
      let x = ((event.clientX - rect.left) / rect.width) * PING_PONG.W;
      if (pongFlip()) x = PING_PONG.W - x;
      const nx = Math.max(PING_PONG.PW / 2, Math.min(PING_PONG.W - PING_PONG.PW / 2, x)),
        time = performance.now();
      if (pingPongState.mt) {
        const d = (time - pingPongState.mt) / 1000;
        if (d > 0) pingPongState.pv = pingPongState.pv * 0.5 + (0.5 * (nx - pingPongState.mx)) / d;
      }
      pingPongState.mt = time;
      pingPongState.mx = nx;
      pingPongState.dirty = true;
    };
    element.addEventListener('pointerdown', event => {
      event.preventDefault();
      attempt(() => element.setPointerCapture(event.pointerId));
      onMove(event);
    });
    element.addEventListener('pointermove', event => {
      // a mouse moves the paddle without holding its button
      if (event.buttons || event.pointerType !== 'pen') onMove(event);
    });
  }
  if (!pingPongState.loop) {
    pingPongState.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!document.getElementById('ppcv')) {
        pingPongState.loop = 0;
        if (pingPongState.unsub) {
          attempt(() => pingPongState.unsub());
          pingPongState.unsub = null;
        }
        return;
      }
      const dt = Math.min(0.04, (t - last) / 1000);
      last = t;
      pongStep(dt, t);
      pongDraw(t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
function pongSend(force) {
  const state = pingPongState;
  if (!state || !state.myDoc) return;
  const time = performance.now();
  if (!force && (!state.dirty || time - state.last < 80)) return;
  state.last = time;
  state.dirty = false;
  state.myDoc
    .set({ x: +state.mx.toFixed(1), ev: state.ev || null, taken: state.taken, ready: 1, at: now() })
    .catch(() => {});
}
function pongOnOpponent(d) {
  const state = pingPongState;
  state.otx = d.x;
  if (!state.ohere) {
    state.ox = d.x;
    if (state.back) state.otaken = Math.max(state.otaken, d.taken || 0);
  }
  state.ohere = true;
  state.ot = performance.now();
  if ((d.taken || 0) > state.otaken) {
    state.rally = 0;
    state.otaken = d.taken || 0;
    state.fx.push({ k: 'pt', t: performance.now(), who: me });
    state.ball = null;
    state.serveAt = performance.now() + 1700;
    state.server = other(me);
  }
  state.otaken = d.taken || 0;
  /* a new ball from them (a hit or a serve): it is now coming at me */
  if (d.ev && d.ev.s > state.oseq) {
    state.oseq = d.ev.s;
    state.ball = { x: d.ev.x, y: d.ev.y, vx: d.ev.vx, vy: d.ev.vy, mine: false };
    state.serveAt = 0;
    state.rally = (state.rally || 0) + 1;
    playPongSound('hit', Math.pow(2, Math.min(12, state.rally) / 12));
  }
}
/* I launch a ball (serve or hit): it heads away from me */
function pongLaunch(x, y, vx, vy) {
  const state = pingPongState;
  state.seq++;
  state.ev = { s: state.seq, x: +x.toFixed(2), y: +y.toFixed(2), vx: +vx.toFixed(2), vy: +vy.toFixed(2) };
  state.ball = { x, y, vx, vy, mine: true };
  state.dirty = true;
  pongKeep(false);
  pongSend(true);
}
/* the match as it is after my hit or miss; oseq: the last ball of theirs that I answered */
function pongKeep(serve) {
  const { id, live, taken, seq, oseq, ev: events } = pingPongState;
  if (live) LiveScore.keep(id, { taken, seq, oseq, ev: events, serve });
}
function pongServe() {
  const state = pingPongState,
    dir = me === 'p1' ? -1 : 1,
    ang = (Math.random() - 0.5) * 0.7,
    v = PING_PONG.V0;
  pongLaunch(state.mx, myPaddleY() + dir * 4, Math.sin(ang) * v, Math.cos(ang) * v * dir);
  playPongSound('go');
}
function pongStep(dt, THREE) {
  const state = pingPongState,
    game = cur();
  if (!state || !game || game.type !== 'pong') return;
  if (game.status === 'done') state.phase = 'over';
  else if (state.phase === 'lobby') {
    const both = state.live ? state.ohere && THREE - state.ot < 6000 : true;
    if (both) {
      state.phase = 'count';
      state.goAt = THREE + 3000;
    }
  } else if (state.phase === 'count' && THREE >= state.goAt) {
    state.phase = 'play';
    // back in a match: I serve only if I had just missed
    state.server = !state.back ? 'p1' : state.serve ? me : other(me);
    if (state.server === me || !state.live) state.serveAt = THREE + 300;
  }
  state.ox += (state.otx - state.ox) * Math.min(1, dt * 14);
  if (!state.live && state.phase === 'play') pongBot(dt);
  if (state.phase === 'play' && state.serveAt && THREE >= state.serveAt && !state.ball) {
    state.serveAt = 0;
    if (state.server === me) pongServe();
    else if (!state.live) {
      pongBotServe();
    }
  }
  const ball = state.ball;
  if (ball && state.phase === 'play') {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < PING_PONG.BR) {
      ball.x = PING_PONG.BR;
      ball.vx = Math.abs(ball.vx);
      playPongSound('wall');
      state.fx.push({ k: 'wall', t: THREE, x: ball.x, y: ball.y });
    }
    if (ball.x > PING_PONG.W - PING_PONG.BR) {
      ball.x = PING_PONG.W - PING_PONG.BR;
      ball.vx = -Math.abs(ball.vx);
      playPongSound('wall');
      state.fx.push({ k: 'wall', t: THREE, x: ball.x, y: ball.y });
    }
    state.trail.push([ball.x, ball.y, THREE]);
    if (state.trail.length > 12) state.trail.shift();
    const myY = myPaddleY(),
      toMe = me === 'p1' ? ball.vy > 0 : ball.vy < 0,
      past =
        me === 'p1' ? ball.y >= myY - PING_PONG.BR - PING_PONG.PH / 2 : ball.y <= myY + PING_PONG.BR + PING_PONG.PH / 2;
    if (toMe && past && !ball.missed) {
      if (Math.abs(ball.x - state.mx) <= PING_PONG.PW / 2 + PING_PONG.BR) {
        const off = (ball.x - state.mx) / (PING_PONG.PW / 2),
          speed = Math.min(PING_PONG.VMAX, Math.hypot(ball.vx, ball.vy) * PING_PONG.UP),
          pv = performance.now() - (state.mt || 0) < 120 ? Math.max(-1, Math.min(1, (state.pv || 0) / 120)) : 0,
          ang = Math.max(-1.1, Math.min(1.1, off * 1.0 + pv * 0.35)),
          dir = me === 'p1' ? -1 : 1;
        state.hits++;
        state.rally = (state.rally || 0) + 1;
        pongLaunch(
          ball.x,
          myY + dir * (PING_PONG.PH / 2 + PING_PONG.BR + 0.2),
          Math.sin(ang) * speed,
          Math.cos(ang) * speed * dir,
        );
        playPongSound('hit', Math.pow(2, Math.min(12, state.rally) / 12));
        state.fx.push({ k: 'hit', t: THREE, x: ball.x, y: myY });
      } else ball.missed = 1;
    }
    /* off my end: my point lost; I serve the next one */
    if (ball.missed && (me === 'p1' ? ball.y > PING_PONG.H + 6 : ball.y < -6)) {
      state.ball = null;
      state.rally = 0;
      state.taken++;
      state.dirty = true;
      state.ev = null;
      pongKeep(true);
      pongSend(true);
      playPongSound('miss');
      state.fx.push({ k: 'pt', t: THREE, who: other(me), out: 1, x: ball.x, y: me === 'p1' ? PING_PONG.H : 0 });
      if (state.taken >= PING_PONG.WIN && !state.ended) {
        state.ended = true;
        upd(game, {
          status: 'done',
          winner: other(me),
          pp: { score: { [me]: state.otaken, [other(me)]: state.taken } },
        });
      } else {
        state.server = me;
        state.serveAt = THREE + 1700;
      }
    }
    /* practice: the bot side */
    if (!state.live) {
      const oy = PING_PONG.H - myPaddleY(),
        toO = me === 'p1' ? ball.vy < 0 : ball.vy > 0,
        pastO =
          me === 'p1' ? ball.y <= oy + PING_PONG.BR + PING_PONG.PH / 2 : ball.y >= oy - PING_PONG.BR - PING_PONG.PH / 2;
      if (toO && pastO && !ball.missed && !ball.omiss) {
        if (Math.abs(ball.x - state.ox) <= PING_PONG.PW / 2 + PING_PONG.BR) {
          const off = (ball.x - state.ox) / (PING_PONG.PW / 2),
            speed = Math.min(PING_PONG.VMAX, Math.hypot(ball.vx, ball.vy) * PING_PONG.UP),
            dir = me === 'p1' ? 1 : -1;
          ball.vx = Math.sin(off) * speed;
          ball.vy = Math.cos(off) * speed * dir;
          ball.y = oy + dir * (PING_PONG.PH / 2 + PING_PONG.BR + 0.2);
          state.rally = (state.rally || 0) + 1;
          state.fx.push({ k: 'hit', t: THREE, x: ball.x, y: oy });
          playPongSound('hit', Math.pow(2, Math.min(12, state.rally) / 12));
        } else ball.omiss = 1;
      }
      if (ball.omiss && (me === 'p1' ? ball.y < -6 : ball.y > PING_PONG.H + 6)) {
        state.ball = null;
        state.otaken++;
        state.rally = 0;
        playPongSound('miss');
        state.fx.push({ k: 'pt', t: THREE, who: me, out: 1, x: ball.x, y: me === 'p1' ? 0 : PING_PONG.H });
        if (state.otaken >= PING_PONG.WIN && !state.ended) {
          state.ended = true;
          upd(game, { status: 'done', winner: me, pp: { score: { [me]: state.otaken, [other(me)]: state.taken } } });
        } else {
          state.server = other(me);
          state.serveAt = THREE + 1700;
        }
      }
    }
  }
  if (state.live && state.otaken >= PING_PONG.WIN)
    LiveScore.settle(state, game, {
      status: 'done',
      winner: me,
      pp: { score: { [me]: state.otaken, [other(me)]: state.taken } },
    });
  pongSend(false);
}
function pongBot(...args) {
  return throughSteps(pongBot, plainPaddleBot, args);
}
function plainPaddleBot(dt) {
  const state = pingPongState,
    ball = state.ball;
  const goal = ball ? ball.x + (Math.random() - 0.5) * 6 : 50;
  state.otx += (goal - state.otx) * Math.min(1, dt * 4.2);
  state.otx = Math.max(PING_PONG.PW / 2, Math.min(PING_PONG.W - PING_PONG.PW / 2, state.otx));
}
function pongBotServe() {
  const state = pingPongState,
    dir = me === 'p1' ? 1 : -1,
    ang = (Math.random() - 0.5) * 0.7,
    oy = PING_PONG.H - myPaddleY();
  state.ball = {
    x: state.ox,
    y: oy + dir * 4,
    vx: Math.sin(ang) * PING_PONG.V0,
    vy: Math.cos(ang) * PING_PONG.V0 * dir,
    mine: false,
  };
  playPongSound('go');
}
function pongDraw(THREE) {
  const state = pingPongState,
    game = cur(),
    canvas = state.cv;
  if (!canvas || !game) return;
  const ctx = canvas.getContext('2d'),
    k = state.k * state.dpr,
    viewHeight = state.VH;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  /* court sits in the middle of the screen; scale so it fits */
  const sc = Math.min(1, (viewHeight - 8) / PING_PONG.H),
    ox = (PING_PONG.W - PING_PONG.W * sc) / 2,
    oy = (viewHeight - PING_PONG.H * sc) / 2;
  ctx.setTransform(k * sc, 0, 0, k * sc, ox * k, oy * k);
  const toY = y => (pongFlip() ? PING_PONG.H - y : y),
    toScreenX = x => (pongFlip() ? PING_PONG.W - x : x);
  /* scanlines + border + dotted net */
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, PING_PONG.W, PING_PONG.H);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, PING_PONG.W, 1.4);
  ctx.fillRect(0, PING_PONG.H - 1.4, PING_PONG.W, 1.4);
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let x = 1; x < PING_PONG.W; x += 5) ctx.fillRect(x, PING_PONG.H / 2 - 0.8, 2.4, 1.6);
  /* scores: big blocky digits on each half; mine at the bottom */
  const mineS = state.otaken,
    theirS = state.taken;
  const DIGIT_PIXELS = {
    0: '111101101101111',
    1: '010110010010111',
    2: '111001111100111',
    3: '111001111001111',
    4: '101101111001001',
    5: '111100111001111',
    6: '111100111101111',
    7: '111001001001001',
    8: '111101111101111',
    9: '111101111001111',
  };
  const blk = (n, cx, cy, u) => {
    const parts = String(n).split('');
    const W = parts.length * 4 * u - u;
    parts.forEach((part, k) => {
      const m = DIGIT_PIXELS[part];
      for (let i = 0; i < 15; i++)
        if (m[i] === '1')
          ctx.fillRect(cx - W / 2 + k * 4 * u + (i % 3) * u, cy - 2.5 * u + Math.floor(i / 3) * u, u + 0.12, u + 0.12);
    });
  };
  /* a point: that score blinks black on white */
  const point = state.fx.find(f => f.k === 'pt'),
    blink = Math.floor(THREE / 160) % 2 === 0;
  for (const [who, n, y] of [
    [other(me), theirS, PING_PONG.H * 0.25],
    [me, mineS, PING_PONG.H * 0.75],
  ]) {
    ctx.fillStyle = '#fff';
    if (point && point.who === who && blink) {
      ctx.fillRect(42, y - 11, 16, 22);
      ctx.fillStyle = '#000';
    }
    blk(n, 50, y, 3.4);
    ctx.fillStyle = '#fff';
    ctx.font = '900 4.2px ui-monospace,Menlo,monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(who === me ? 'YOU' : nameOf(who).toUpperCase().slice(0, 14), 50, y + 14.5);
    if (n === PING_PONG.WIN - 1 && game.status !== 'done' && (state.ball || blink)) {
      ctx.fillRect(33, y - 20.5, 34, 6.4);
      ctx.fillStyle = '#000';
      ctx.font = '900 4px ui-monospace,Menlo,monospace';
      ctx.fillText('GAME POINT', 50, y - 17.1);
    }
  }
  /* trail + ball */
  const hot = (state.rally || 0) >= 8,
    life = hot ? 340 : 200;
  ctx.fillStyle = '#fff';
  if (state.ball)
    for (const [x, y, t] of state.trail) {
      if (THREE - t > life) continue;
      ctx.globalAlpha = (1 - (THREE - t) / life) * (hot ? 0.5 : 0.28);
      ctx.fillRect(
        toScreenX(x) - PING_PONG.BR * 0.8,
        toY(y) - PING_PONG.BR * 0.8,
        PING_PONG.BR * 1.6,
        PING_PONG.BR * 1.6,
      );
    }
  ctx.globalAlpha = 1;
  if (state.ball) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(
      toScreenX(state.ball.x) - PING_PONG.BR,
      toY(state.ball.y) - PING_PONG.BR,
      PING_PONG.BR * 2,
      PING_PONG.BR * 2,
    );
  }
  /* paddles in player colors with glow */
  const pad = (x, y, seat) => {
    const look = window.gameLook(seat, 'racket');
    if (look) return GameItems.paddle(ctx, look.d, x, y, PING_PONG.PW, PING_PONG.PH * 1.25, look.col);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - PING_PONG.PW / 2, y - PING_PONG.PH / 2, PING_PONG.PW, PING_PONG.PH);
  };
  pad(toScreenX(state.mx), toY(myPaddleY()), me);
  pad(toScreenX(state.ox), toY(PING_PONG.H - myPaddleY()), other(me));
  for (const f of state.fx) {
    const e = (THREE - f.t) / 600;
    if (e > 1) continue;
    /* square sparks, like everything else here */
    if (f.k === 'hit' || f.k === 'wall' || f.out) {
      const n = f.out ? 16 : f.k === 'hit' ? 8 : 4;
      ctx.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + f.t,
          d = (4 + ((i * 37) % 11)) * Math.sqrt(e) * (f.out ? 2.4 : 1.1),
          z = (1.5 + (i % 3) * 0.5) * (1 - e);
        ctx.fillRect(toScreenX(f.x) + Math.cos(a) * d - z / 2, toY(f.y) + Math.sin(a) * d - z / 2, z, z);
      }
    }
  }
  state.fx = state.fx.filter(f => THREE - f.t < 1000);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = 'rgba(0,0,0,.07)';
  for (let y = 0; y < viewHeight; y += 0.75) ctx.fillRect(0, y, 100, 0.22);
  const mid = viewHeight / 2,
    cap = (txt, y, f, solid) => {
      const size = f || 4;
      ctx.font = `900 ${size}px ui-monospace,Menlo,monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const wide = ctx.measureText(txt).width + size;
      ctx.fillStyle = solid ? '#fff' : '#000';
      ctx.fillRect(50 - wide / 2, y - size * 0.8, wide, size * 1.6);
      ctx.fillStyle = solid ? '#000' : '#fff';
      ctx.fillText(txt, 50, y + size * 0.05);
    };
  if (state.phase === 'lobby') cap(`WAITING FOR ${nameOf(other(me)).toUpperCase()}`, mid, 4.6);
  else if (state.phase === 'count') {
    cap(String(Math.ceil((state.goAt - THREE) / 1000)), mid, 22);
    cap('DRAG ANYWHERE TO MOVE', mid + 24, 4.4);
  } else if (state.phase === 'play' && !state.ball && state.serveAt) {
    if (point) cap(point.who === me ? 'YOUR POINT!' : 'THEIR POINT', mid, 8, true);
    else cap(state.server === me ? 'YOUR SERVE' : 'THEIR SERVE', mid, 6);
  } else if (state.ball && state.rally >= 4) cap(`RALLY ${state.rally}`, mid, hot ? 6 : 5, hot);
  if (state.live && state.phase === 'play' && state.ot && THREE - state.ot > 5000)
    cap(`${nameOf(other(me)).toUpperCase()} LOST CONNECTION`, mid + 14, 3.6, true);
  if (game.status === 'done') {
    if (!state.res0) state.res0 = THREE;
    bowlingOverlay(ctx, viewHeight - 27, {
      k: 'res',
      t: (THREE - state.res0) / 1000,
      w: game.winner === me ? 'win' : game.winner === 'tie' ? 'tie' : 'lose',
    });
  }
}
G.pong = {
  title: 'Ping Pong',
  blurb: 'Live! Classic paddles and a speeding ball. First to 7.',
  modal() {
    return `<h2>Retro Ping Pong</h2><p class="sub">A live game: open it together. Drag anywhere to slide your paddle. Hit the ball near the edge of the paddle to angle it. It speeds up every hit. First to ${PING_PONG.WIN} points wins.</p>${startRow('pong')}`;
  },
  async start() {
    await create(base('pong', { pp: { in: { [me]: 1 } } }));
  },
  myMove: game => game.status === 'active' && !(game.pp && game.pp.in && game.pp.in[me]),
  sub: game =>
    game.status !== 'active'
      ? 'Retro Ping Pong'
      : game.pp && game.pp.in && game.pp.in[other(me)] && !game.pp.in[me]
        ? `${nameOf(other(me))} is waiting for you · live`
        : 'Live game · open it together',
  view(game) {
    return `<div class="cpstage ppstage"><div class="cvwrap ppwrap" id="pphost"><canvas id="ppcv"></canvas></div><button class="cpmenu" data-act="home" aria-label="Back to Lavi Games"><i></i></button><button class="cpq" data-act="rules" aria-label="How to play">?</button>${game.status === 'done' ? `<div class="cpdone">${doneRow(game)}</div>` : ''}</div>`;
  },
  after(game) {
    pongMount(game);
  },
  async act(a, t, game) {
    if (a === 'pong-start' || a === 'pong-again') return this.start();
  },
};
/* the last point blinks on the score before the result card comes up */
let pongEnd = { id: '', at: 0 };
holdResultCard('pong', game => {
  if (route.id !== game.id || !document.getElementById('ppcv')) return false;
  if (pongEnd.id !== game.id) pongEnd = { id: game.id, at: performance.now() };
  return performance.now() - pongEnd.at < 1500;
});
