/* Tilt Maze that really tilts.
  - iPhone motion permission asked from a real click (Play button or the in-game "Turn on tilt" button).
    Old code asked on pointerdown, which iOS refuses, and then never asked again.
  - Ball physics on Planck.js (MIT, Box2D port), fixed 120 Hz step: real wall collisions, no corner clipping.
  - Tilt = rolling ball on a slope: accel = K * sin(angle), small dead zone, low-pass filter,
    calibrated to how you hold the phone when you tap Start, screen-rotation aware, Re-level button.
  - Finger fallback (drag toward where the ball should roll) when tilt is off or missing (TV, desktop).
  - Timer only starts after you tap Start. Wooden board look, ball shadow, rolling sound, soft wall knocks. */
window.tiltPhysics =
  window.tiltPhysics ||
  function () {
    if (window.planck) return window.planck;
    const element = document.getElementById('gn-planck');
    if (element) {
      const box = document.createElement('script');
      box.textContent = element.textContent || loadGameScript('lib/planck.js?v=1');
      document.head.appendChild(box);
    }
    return window.planck;
  };
(function () {
  const tilt = ARC.tilt;
  if (!tilt || tilt.TiltState) return;
  tilt.TiltState = 1;
  const toMeters = 0.1,
    K = 620,
    DEAD = 1.5,
    MAX_TILT = 32,
    MAX_ROLL_SPEED = 170;
  const needAsk = () =>
    !(tiltSeen.ev && performance.now() - tiltSeen.last < 1500) &&
    typeof window.DeviceOrientationEvent !== 'undefined' &&
    typeof DeviceOrientationEvent.requestPermission === 'function';
  const tiltSeen = { ev: 0, last: 0 };
  const tiltNow = (window.TiltState = Object.assign(tiltSeen, { b: null, g: null }));
  tiltNow.perm = needAsk() ? 'unknown' : 'na';
  function onTiltReading(e) {
    if (e.beta == null && e.gamma == null) return;
    tiltNow.ev++;
    tiltNow.last = performance.now();
    tiltNow.b = e.beta || 0;
    tiltNow.g = e.gamma || 0;
  }
  function listen() {
    window.removeEventListener('deviceorientation', onTiltReading);
    window.addEventListener('deviceorientation', onTiltReading);
  }
  listen();
  /* must run synchronously inside a click/touchend: iOS shows its Allow / Don't Allow box */
  function ask(whenAnswered) {
    if (!needAsk()) {
      tiltNow.perm = 'na';
      listen();
      whenAnswered && whenAnswered('na');
      return;
    }
    if (tiltNow.perm === 'granted') {
      whenAnswered && whenAnswered('granted');
      return;
    }
    tiltNow.perm = 'pending';
    let p;
    try {
      p = DeviceOrientationEvent.requestPermission();
    } catch (_) {
      tiltNow.perm = 'denied';
      whenAnswered && whenAnswered('denied');
      return;
    }
    Promise.resolve(p)
      .then(r => {
        tiltNow.perm = r === 'granted' ? 'granted' : 'denied';
        if (r === 'granted') listen();
        whenAnswered && whenAnswered(tiltNow.perm);
      })
      .catch(() => {
        tiltNow.perm = 'denied';
        whenAnswered && whenAnswered('denied');
      });
  }
  /* Play / Practice buttons on the Tilt Maze card are real clicks: ask right there */
  document.addEventListener(
    'click',
    event => {
      const button =
        event.target &&
        event.target.closest &&
        event.target.closest('[data-act="tilt-play"],[data-act="tilt-practice"]');
      if (button && needAsk() && tiltNow.perm !== 'granted') ask();
    },
    true,
  );

  function orient() {
    let a = 0;
    a =
      screen.orientation && typeof screen.orientation.angle === 'number'
        ? screen.orientation.angle
        : window.orientation || 0;
    return ((a % 360) + 360) % 360;
  }
  /* Level is the way the phone was held at Start, flat, slanted or upright. Gravity is measured against that:
     the same turn of the hand rolls the ball equally fast in every grip. */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function upNow() {
    const b = (tiltNow.b * Math.PI) / 180,
      g = (tiltNow.g * Math.PI) / 180;
    return [-Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g)];
  }
  function setLevel(state) {
    const up = upNow(),
      right = { 90: [0, -1, 0], 180: [-1, 0, 0], 270: [0, 1, 0] }[orient()] || [1, 0, 0],
      top = [-right[1], right[0], 0];
    /* an edge of the screen, laid flat against the way up */
    const flat = edge => {
      const lying = edge.map((v, i) => v - dot(edge, up) * up[i]),
        length = Math.hypot(...lying) || 1;
      return lying.map(v => v / length);
    };
    if (Math.abs(dot(right, up)) < 0.85) {
      state.levelRight = flat(right);
      state.levelTop = cross(up, state.levelRight);
    } else {
      state.levelTop = flat(top);
      state.levelRight = cross(state.levelTop, up);
    }
  }
  function rawTilt(state) {
    /* degrees away from level, in screen x/y */
    if (!state.levelRight) setLevel(state);
    const up = upNow(),
      degrees = v => (Math.asin(Math.max(-1, Math.min(1, v))) * 180) / Math.PI;
    return [-degrees(dot(up, state.levelRight)), degrees(dot(up, state.levelTop))];
  }
  const acc = d => {
    const s = Math.sign(d),
      m = Math.max(0, Math.abs(d) - DEAD);
    return s * K * Math.sin((Math.min(MAX_TILT, m) * Math.PI) / 180);
  };

  function build(state) {
    const physics = tiltPhysics();
    const maze = state.mz,
      cellSize = maze.cs,
      r = cellSize * 0.28;
    const world = new physics.World({ gravity: physics.Vec2(0, 0) });
    state.pw = world;
    state.acc = 0;
    state.stepFrom = null; // where the ball was one step earlier
    const walls = world.createBody({ type: 'static' }),
      T = (1.7 * toMeters) / 2;
    const box = (x1, y1, x2, y2) => {
      const cx = ((x1 + x2) / 2) * toMeters,
        cy = ((y1 + y2) / 2) * toMeters,
        hx = (Math.abs(x2 - x1) / 2) * toMeters + T,
        hy = (Math.abs(y2 - y1) / 2) * toMeters + T;
      walls.createFixture(physics.Box(hx, hy, physics.Vec2(cx, cy), 0), { friction: 0.08, restitution: 0.32 });
    };
    /* merge wall pieces on each grid line into long runs (no ghost bumps between pieces) */
    for (let r0 = 0; r0 <= maze.R; r0++) {
      let st = -1;
      for (let c = 0; c <= maze.C; c++) {
        const on =
          c < maze.C && (r0 < maze.R ? maze.cells[r0 * maze.C + c].w[0] : maze.cells[(maze.R - 1) * maze.C + c].w[2]);
        if (on && st < 0) st = c;
        if (!on && st >= 0) {
          box(st * cellSize, maze.oy + r0 * cellSize, c * cellSize, maze.oy + r0 * cellSize);
          st = -1;
        }
      }
    }
    for (let c0 = 0; c0 <= maze.C; c0++) {
      let st = -1;
      for (let rr = 0; rr <= maze.R; rr++) {
        const on =
          rr < maze.R && (c0 < maze.C ? maze.cells[rr * maze.C + c0].w[3] : maze.cells[rr * maze.C + maze.C - 1].w[1]);
        if (on && st < 0) st = rr;
        if (!on && st >= 0) {
          box(c0 * cellSize, maze.oy + st * cellSize, c0 * cellSize, maze.oy + rr * cellSize);
          st = -1;
        }
      }
    }
    const body = world.createBody({
      type: 'dynamic',
      position: physics.Vec2(state.b.x * toMeters, state.b.y * toMeters),
      bullet: true,
      linearDamping: 0.32,
      angularDamping: 0.5,
    });
    body.createFixture(physics.Circle(r * toMeters), { density: 1, friction: 0.05, restitution: 0.32 });
    state.pb = body;
    world.on('begin-contact', () => {
      const linearVelocity = body.getLinearVelocity(),
        speed = Math.hypot(linearVelocity.x, linearVelocity.y) / toMeters,
        now = performance.now();
      if (speed > 22 && now - (state.knk || 0) > 80) {
        state.knk = now;
        playEffect('tok', { vol: Math.min(1, speed / 110), pitch: 0.8 + Math.random() * 0.25 });
        if (speed > 70) {
          navigator.vibrate(8);
        }
      }
    });
  }

  /* rolling rumble: filtered noise, loudness follows speed; goes quiet by itself when the game stops drawing */
  const loop = { g: null, t: 0 };
  function roll(sp) {
    try {
      if (SoundState.muted) {
        sp = 0;
      }
      const context = SoundState.context;
      if (!context) return;
      if (!loop.g) {
        const n = context.sampleRate * 2,
          buf = context.createBuffer(1, n, context.sampleRate),
          samples = buf.getChannelData(0);
        let l = 0;
        for (let i = 0; i < n; i++) {
          l = l * 0.97 + (Math.random() * 2 - 1) * 0.03;
          samples[i] = l * 6;
        }
        const source = context.createBufferSource();
        source.buffer = buf;
        source.loop = true;
        const filter = context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 380;
        const gain = context.createGain();
        gain.gain.value = 0;
        source.connect(filter).connect(gain).connect(context.destination);
        source.start();
        loop.g = gain;
        loop.f = filter;
        setInterval(() => {
          if (loop.g && performance.now() - loop.t > 220) loop.g.gain.setTargetAtTime(0, context.currentTime, 0.05);
        }, 200);
      }
      loop.t = performance.now();
      loop.g.gain.setTargetAtTime(Math.min(0.22, sp / 500), context.currentTime, 0.06);
      loop.f.frequency.setTargetAtTime(260 + sp * 2.2, context.currentTime, 0.08);
    } catch (error) {
      report(error);
    }
  }

  tilt.how =
    'Tilt your phone to roll the ball into the hole. Hold the phone comfortably when you tap Start, and tilt from there. No tilt? Drag your finger toward where the ball should roll.';
  tilt.rules = [
    'Higher score wins',
    'Tilt the phone to roll the ball. Tap Re-level when you hold the phone in a new way.',
    'No tilt on your phone? Drag toward where the ball should roll.',
    'Reaching the flag scores 500 points, minus 10 for every second, but never less than 50.',
    'You have 60 seconds for a maze. Out of time? You go on to the next one.',
    'Stars in the dead ends are worth 50 each.',
    'Three mazes: garden, beach and starry night. Whirlpools and black holes send you back to the start.',
  ];

  tilt.init = function (state) {
    state.lv = 0;
    state.go = false;
    state.mode = null;
    state.mode0 = performance.now();
    this.maze(state);
  };
  tilt.fitMaze = function (state) {
    const height = state.H;
    state.H = height - 14;
    tilt.layMaze(state);
    state.H = height;
    state.trl = null;
    {
      const oy = state.mz.oy;
      state.mz.oy = 21;
      state.b.y += 21 - oy;
    }
    state.tx = 0;
    state.ty = 0;
    state.sx = 0;
    state.sy = 0;
    build(state);
  };
  /* after a refresh: the walls and the ball are made again where the ball was */
  tilt.again = state => {
    const { vx = 0, vy = 0 } = state.b;
    build(state);
    state.pb.setLinearVelocity(planck.Vec2(vx * toMeters, vy * toMeters));
  };
  tilt.wake = () => needAsk() && tiltNow.perm !== 'granted' && ask();
  tilt.goOn = state => {
    if (state.mode !== 'tilt') return;
    setLevel(state); // level is how the phone is held now
  };
  tilt.leaning = rawTilt;
  tilt.hud = state =>
    state.go ? `${Math.min(3, (state.thm || 0) + 1)}/3  ${Math.max(0, 60 - Math.floor(state.lt))}s` : '3 mazes';
  const isApple =
    /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const withMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function mode(state) {
    if (state.go) return state.mode;
    if (tiltNow.ev && performance.now() - tiltNow.last < 1500) return 'ready';
    if (tiltNow.perm === 'pending') return 'pending';
    if (tiltNow.perm === 'unknown') return 'ask';
    if (tiltNow.perm === 'denied') return 'nofeel';
    return performance.now() - state.mode0 > 1200 ? 'nofeel' : 'look';
  }
  function startPlay(state, m) {
    state.go = true;
    state.mode = m;
    state.lt = 0;
    if (m === 'tilt') {
      setLevel(state);
    }
    playEffect('pop');
    attempt(() => sharedAudio());
    arcPop(state, 'GO!', 50, state.H * 0.42, '#FFD60A', true);
  }
  tilt.begin = startPlay;
  tilt.shape = 1.6; // at least so high for its width, or the lowest row of the maze is cut off
  const isInBox = (p, r) => r && p.x >= r[0] && p.x <= r[0] + r[2] && p.y >= r[1] && p.y <= r[1] + r[3];
  /* in-game buttons are drawn on the canvas; a real click (not pointerdown) so iOS lets us ask */
  document.addEventListener('click', event => {
    if (!ARS || ARS.key !== 'tilt' || !ARS.S || event.target.id !== 'arccv') return;
    const state = ARS.S;
    if (state.over) return;
    const rect = event.target.getBoundingClientRect(),
      point = {
        x: ((event.clientX - rect.left) / rect.width) * 100,
        y: ((event.clientY - rect.top) / rect.height) * ARS.H,
      };
    if (state.go) {
      if (state.mode === 'tilt' && isInBox(point, state.btRe)) {
        setLevel(state);
        arcPop(state, 'LEVEL', 50, state.H * 0.42, '#fff');
        playEffect('tick');
      }
      return;
    }
    const modeNow = mode(state);
    if (modeNow === 'ask') {
      if (isInBox(point, state.btA)) {
        ask(res => {
          state.mode0 = performance.now();
        });
      } else if (isInBox(point, state.btB)) startPlay(state, 'finger');
      return;
    }
    if (modeNow === 'ready') {
      if (isInBox(point, state.btB)) startPlay(state, 'finger');
      else startPlay(state, 'tilt');
      return;
    }
    if (modeNow === 'nofeel' || modeNow === 'look') {
      if (modeNow === 'nofeel' || isInBox(point, state.btB)) startPlay(state, 'finger');
    }
  });
  tilt.down = function (state, p) {
    if (state.go && state.mode === 'finger' && !state.drag && !isInBox(p, state.btRe)) state.drag = p;
  };
  tilt.move = function (state, p) {
    if (state.drag?.id === p.id) state.drag = p; // a second finger on the picture does not pull the ball away
  };
  tilt.up = function (state, p) {
    if (state.drag?.id === p.id) state.drag = null;
  };
  tilt.stepBall = function (state, dt) {
    const maze = state.mz,
      cellSize = maze.cs,
      ball = state.b;
    if (!state.go || !state.pb) return;
    state.lt += dt;
    let ax = 0,
      ay = 0,
      tx = 0,
      ty = 0;
    if (state.mode === 'tilt' && tiltNow.b != null) {
      PhoneWheel.stayAwake(); // no finger touches the screen, so the phone would go dark
      const [x, y] = rawTilt(state);
      const follow = 1 - Math.exp(-dt * 24); // the same on slow and fast screens
      state.tx += (x - state.tx) * follow;
      state.ty += (y - state.ty) * follow;
      tx = state.tx;
      ty = state.ty;
      ax = acc(tx);
      ay = acc(ty);
    } else if (state.drag) {
      const dx = state.drag.x - ball.x,
        dy = state.drag.y - ball.y,
        distance = Math.hypot(dx, dy) || 1,
        deg = Math.min(22, distance * 0.9);
      tx = (dx / distance) * deg;
      ty = (dy / distance) * deg;
      ax = acc(tx);
      ay = acc(ty);
    }
    const lean = 1 - Math.exp(-dt * 10);
    state.sx += (tx - state.sx) * lean;
    state.sy += (ty - state.sy) * lean;
    state.pw.setGravity(planck.Vec2(ax * toMeters, ay * toMeters));
    state.pb.setAwake(true);
    state.acc = Math.min(state.acc + dt, 6 / 120); // after a hiccup the ball goes on, it does not race to catch up
    while (state.acc >= 1 / 120) {
      const at = state.pb.getPosition();
      state.stepFrom = { x: at.x, y: at.y };
      state.pw.step(1 / 120, 8, 3);
      state.acc -= 1 / 120;
    }
    const linearVelocity = state.pb.getLinearVelocity(),
      speed = Math.hypot(linearVelocity.x, linearVelocity.y) / toMeters;
    if (speed > MAX_ROLL_SPEED) {
      const k = MAX_ROLL_SPEED / speed;
      state.pb.setLinearVelocity(planck.Vec2(linearVelocity.x * k, linearVelocity.y * k));
    }
    const position = state.pb.getPosition();
    /* drawn between the last two steps of the physics, so it glides on every screen, 60 or 120 pictures a second */
    const from = state.stepFrom || position,
      part = Math.min(1, state.acc * 120);
    ball.x = (from.x + (position.x - from.x) * part) / toMeters;
    ball.y = (from.y + (position.y - from.y) * part) / toMeters;
    ball.vx = linearVelocity.x / toMeters;
    ball.vy = linearVelocity.y / toMeters;
    state.rot = (state.rot || 0) + (speed * dt) / (cellSize * 0.28);
    roll(speed);
    state.stars = state.stars.filter(([sc, sr]) => {
      const hit =
        Math.hypot(ball.x - (sc * cellSize + cellSize / 2), ball.y - (maze.oy + sr * cellSize + cellSize / 2)) <
        cellSize * 0.4;
      if (hit) {
        state.score += 50;
        arcPop(state, '+50', ball.x, ball.y - 6, '#FFD60A');
        playEffect('pop');
      }
      return !hit;
    });
    const [hc, hr] = state.hole,
      hx = hc * cellSize + cellSize / 2,
      hy = maze.oy + hr * cellSize + cellSize / 2,
      distance = Math.hypot(ball.x - hx, ball.y - hy) || 0.001;
    /* the hole pulls the ball in a little when it rolls over it slowly (like a real dip) */
    if (distance < cellSize * 0.42 && !state.sink) {
      const f = ((cellSize * 0.42 - distance) / (cellSize * 0.42)) * 160 * toMeters;
      state.pb.applyForceToCenter(
        planck.Vec2(
          ((hx - ball.x) / distance) * f * state.pb.getMass(),
          ((hy - ball.y) / distance) * f * state.pb.getMass(),
        ),
        true,
      );
    }
    if (distance < cellSize * 0.22 && speed < 95 && !state.sink) {
      state.sink = { t: 0, x: ball.x, y: ball.y };
    }
    if (state.sink) {
      state.sink.t += dt;
      const k = Math.min(1, state.sink.t / 0.28);
      ball.x = state.sink.x + (hx - state.sink.x) * k;
      ball.y = state.sink.y + (hy - state.sink.y) * k;
      state.pb.setLinearVelocity(planck.Vec2(0, 0));
      if (state.sink.t >= 0.3) {
        state.sink = null;
        state.bst = { x: hx, y: hy, t: performance.now() };
        navigator.vibrate([15, 30, 15]);
        const pts = Math.max(50, 500 - Math.round(state.lt * 10));
        state.score += pts;
        state.mazePoints = pts;
        arcPop(state, '+' + pts, 50, state.H * 0.4, '#FFD60A', true);
        playEffect('clunk');
        hitFeel('light');
        state.lv++;
        if (state.lv >= 3) {
          state.over = true;
          state.done79 = 1;
        } else state.nxt = 0.01;
      }
    }
    if (state.lt > 60 && !state.sink && !state.nxt) {
      arcPop(state, 'TIME!', 50, state.H * 0.4, '#fff', true);
      // out of time costs this maze, the next one is still played
      state.mazePoints = 0;
      state.lv++;
      if (state.lv >= 3) state.over = true;
      else state.nxt = 0.01;
    }
  };
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function btn(ctx, r, txt, main) {
    roundRectPath(ctx, r[0], r[1], r[2], r[3], r[3] / 2);
    ctx.fillStyle = main ? '#C2337A' : '#FFE3EE';
    ctx.fill();
    ctx.font = golfFont(3.6, 800);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = main ? '#fff' : '#2A2D3A';
    ctx.fillText(txt, r[0] + r[2] / 2, r[1] + r[3] / 2 + 0.2);
  }
  /*
   * Tilt Maze: garden, beach and starry night mazes with raised walls, the player inside a clear
   * ball, stars in the dead ends, holes that send you back
   */
  const TILT_THEMES = [
    {
      n: 'Garden',
      s: 'Grab the stars on the way',
      bg: ['#8FD08A', '#5FB26A'],
      fl: ['#F3E6C4', '#EBDBB2'],
      top: '#63C96F',
      side: '#2C8447',
      rim: '#2C8447',
      lit: '#7CD57F',
      deep: '#236A3A',
      dot: '#A6EBA0',
      dash: [0.1, 2.1],
      dw: 1,
      ink: '#2C6B3C',
    },
    {
      n: 'Beach',
      s: 'Whirlpools send you back',
      bg: ['#5CC6EA', '#2F93CC'],
      fl: ['#FFE9BE', '#F9DBA2'],
      top: '#FF8FB8',
      side: '#C24A80',
      rim: '#DC6A99',
      lit: '#FFAACA',
      deep: '#9C3767',
      dot: '#FFFFFF',
      dash: [1.5, 2.3],
      dw: 0.75,
      ink: '#8A2F5A',
      tr: ['#BDEBFF', '#4DB3E0', '#1C6FA6'],
    },
    {
      n: 'Starry night',
      s: 'Black holes send you back',
      bg: ['#3A2C78', '#1C1748'],
      fl: ['#41358A', '#382D7A'],
      top: '#8E7BFF',
      side: '#4B37B4',
      rim: '#6C58DA',
      lit: '#A999FF',
      deep: '#382891',
      dot: '#FFE1F0',
      dash: [0.1, 3.1],
      dw: 0.95,
      ink: '#fff',
      tr: ['#C9A2FF', '#6B3FD0', '#0D0826'],
    },
  ];
  const noiseAt = n => {
    const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const walls = M => {
    const path = new Path2D();
    M.cells.forEach((cell, i) => {
      const x = (i % M.C) * M.cs,
        y = M.oy + Math.floor(i / M.C) * M.cs,
        last = i >= M.C * (M.R - 1),
        rt = i % M.C === M.C - 1;
      if (cell.w[0]) {
        path.moveTo(x, y);
        path.lineTo(x + M.cs, y);
      }
      if (cell.w[3]) {
        path.moveTo(x, y);
        path.lineTo(x, y + M.cs);
      }
      if (last && cell.w[2]) {
        path.moveTo(x, y + M.cs);
        path.lineTo(x + M.cs, y + M.cs);
      }
      if (rt && cell.w[1]) {
        path.moveTo(x + M.cs, y);
        path.lineTo(x + M.cs, y + M.cs);
      }
    });
    return path;
  };
  /* the tops of the walls, painted once per maze: a leafy hedge in the garden, rounded rails elsewhere */
  function wallTops(state, wood) {
    const maze = state.mz,
      k = state.floorPicture.width / 100,
      canvas = document.createElement('canvas');
    canvas.width = state.floorPicture.width;
    canvas.height = state.floorPicture.height;
    const ctx = canvas.getContext('2d'),
      line = (dx, dy, col, w, dash) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.setLineDash(dash || []);
        ctx.stroke(state.wp);
        ctx.restore();
      };
    ctx.scale(k, k);
    ctx.lineCap = ctx.lineJoin = 'round';
    line(0, 0, wood.rim, 2.5);
    line(0, -0.1, wood.top, 2.1);
    if (state.thm) {
      line(-0.15, -0.35, wood.lit, 1.25);
      line(-0.2, -0.75, 'rgba(255,255,255,.6)', 0.35);
      line(0.1, 0.25, wood.rim, wood.dw * 1.15, wood.dash);
      line(0, 0.1, wood.dot, wood.dw, wood.dash);
      return canvas;
    }
    const runs = [],
      leaves = (each, wide, down, colors, size, seed) => {
        runs.forEach(([x, y, right, along], n) => {
          for (let j = 0; j < each; j++) {
            const q = n * 97 + j * 13 + seed,
              at = ((j + noiseAt(q)) / each) * maze.cs,
              off = (noiseAt(q + 1) - 0.5) * wide;
            ctx.fillStyle = colors[Math.floor(noiseAt(q + 2) * colors.length)];
            ctx.beginPath();
            ctx.ellipse(
              x + right * at + along * off,
              y + along * at + right * off + down,
              size * (0.8 + noiseAt(q + 3) * 0.5),
              size * (0.5 + noiseAt(q + 4) * 0.2),
              noiseAt(q + 5) * 3.14,
              0,
              7,
            );
            ctx.fill();
          }
        });
      };
    maze.cells.forEach((cell, i) => {
      const x = (i % maze.C) * maze.cs,
        y = maze.oy + Math.floor(i / maze.C) * maze.cs;
      if (cell.w[0]) runs.push([x, y, 1, 0]);
      if (cell.w[3]) runs.push([x, y, 0, 1]);
      if (i % maze.C === maze.C - 1 && cell.w[1]) runs.push([x + maze.cs, y, 0, 1]);
      if (i >= maze.C * (maze.R - 1) && cell.w[2]) runs.push([x, y + maze.cs, 1, 0]);
    });
    leaves(14, 2.4, 0.35, ['#3FA455', '#49B05E', '#338E4C'], 0.66, 1);
    leaves(13, 1.8, 0, ['#5CC268', '#66CB71', '#55B963'], 0.62, 5000);
    leaves(7, 1.1, -0.35, ['#8ADD8A', '#9BE696', '#7CD57F'], 0.46, 9000);
    runs.forEach(([x, y, right, along], n) => {
      if (noiseAt(n + 31) > 0.3) return;
      const at = (0.2 + noiseAt(n + 77) * 0.6) * maze.cs,
        fx = x + right * at,
        fy = y + along * at;
      ctx.fillStyle = 'rgba(20,70,35,.45)';
      ctx.beginPath();
      ctx.arc(fx + 0.15, fy + 0.3, 0.8, 0, 7);
      ctx.fill();
      ctx.fillStyle = n % 2 ? '#FFFFFF' : '#FFB3D0';
      for (let j = 0; j < 5; j++) {
        ctx.beginPath();
        ctx.arc(fx + Math.cos(j * 1.257) * 0.5, fy + Math.sin(j * 1.257) * 0.5, 0.4, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#F2559A';
      ctx.beginPath();
      ctx.arc(fx, fy, 0.3, 0, 7);
      ctx.fill();
    });
    return canvas;
  }

  addStep(tilt, 'again', (next, state) => {
    next(state);
    state.wp = walls(state.mz);
  });

  tilt.maze = function (state) {
    tilt.fitMaze(state);
    const maze = state.mz,
      hole = state.hole;
    state.thm = Math.min(2, state.lv);
    state.nxt = 0;
    state.fall = null;
    state.floorPicture = state.tops = null;
    state.trl = null;
    state.got = [];
    state.bn = performance.now();
    /* dead ends hold the stars first, then the holes: a hole is never on the only way through */
    const deadEnds = [];
    maze.cells.forEach((cell, i) => {
      const c = i % maze.C,
        r = Math.floor(i / maze.C);
      if ((c === 0 && r === maze.R - 1) || (c === hole[0] && r === hole[1])) return;
      if (cell.w[0] + cell.w[1] + cell.w[2] + cell.w[3] >= 3) deadEnds.push([c, r]);
    });
    for (let i = deadEnds.length - 1; i > 0; i--) {
      const j = Math.floor(state.rnd() * (i + 1));
      [deadEnds[i], deadEnds[j]] = [deadEnds[j], deadEnds[i]];
    }
    state.stars = deadEnds.splice(0, 3);
    let gd = 60;
    while (state.stars.length < 3 && gd--) {
      const c = Math.floor(state.rnd() * maze.C),
        r = 1 + Math.floor(state.rnd() * (maze.R - 3));
      if (!state.stars.some(star => star[0] === c && star[1] === r)) state.stars.push([c, r]);
    }
    state.trap = state.thm ? deadEnds.slice(0, state.thm + 1).map(deadEnd => [deadEnd[0], deadEnd[1]]) : [];
    state.wp = walls(maze);
  };

  tilt.step = function (state, dt) {
    const maze = state.mz,
      cellSize = maze.cs;
    if (state.nxt) {
      state.nxt += dt;
      state.sx *= 0.9;
      state.sy *= 0.9;
      if (state.nxt > 2) {
        this.maze(state);
        state.lt = 0;
        state.wait = 1.35;
        playEffect('pop');
      }
      return;
    }
    if (state.wait > 0) {
      state.wait -= dt;
      return;
    }
    if (state.fall) {
      const fall = state.fall;
      fall.t += dt;
      state.lt += dt;
      const k = Math.min(1, fall.t / 0.35);
      state.b.x = fall.x + (fall.hx - fall.x) * k;
      state.b.y = fall.y + (fall.hy - fall.y) * k;
      if (fall.t > 0.75) {
        state.fall = null;
        state.b.x = cellSize / 2;
        state.b.y = maze.oy + (maze.R - 0.5) * cellSize;
        state.b.vx = state.b.vy = 0;
        state.trl = null;
        state.pb.setTransform(planck.Vec2(state.b.x * toMeters, state.b.y * toMeters), 0);
        state.pb.setLinearVelocity(planck.Vec2(0, 0));
        state.back = performance.now();
        playEffect('pop', { pitch: 0.8 });
      }
      return;
    }
    const starCount = state.stars.length,
      s0 = state.stars.slice();
    tilt.stepBall(state, dt);
    if (state.stars.length < starCount) {
      const g = s0.find(q => !state.stars.includes(q));
      if (g) {
        state.got.push({
          x: g[0] * cellSize + cellSize / 2,
          y: maze.oy + g[1] * cellSize + cellSize / 2,
          t: performance.now(),
        });
        state.joy = performance.now();
      }
    }
    if (state.sink || state.nxt || state.over || !state.go) return;
    for (const [c, r] of state.trap) {
      const x = c * cellSize + cellSize / 2,
        y = maze.oy + r * cellSize + cellSize / 2;
      if (Math.hypot(state.b.x - x, state.b.y - y) < cellSize * 0.27) {
        state.fall = { t: 0, x: state.b.x, y: state.b.y, hx: x, hy: y };
        arcPop(state, 'Oops!', Math.max(16, Math.min(84, x)), y - 8, '#fff');
        playEffect('clunk', { pitch: 0.7 });
        navigator.vibrate(40);
        break;
      }
    }
  };
  function drawStar(ctx, x, y, r, a) {
    const GS = window.arcadePicture && arcadePicture('wk_gstar');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a || 0);
    if (GS) ctx.drawImage(GS, -r, -r, r * 2, r * 1.92);
    else {
      ctx.fillStyle = '#FFD25E';
      ctx.strokeStyle = '#E89A0C';
      ctx.lineWidth = r * 0.16;
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const q = j % 2 ? r * 0.46 : r * 0.92,
          b = -Math.PI / 2 + (j * Math.PI) / 5;
        ctx.lineTo(Math.cos(b) * q, Math.sin(b) * q);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  /* everything that does not move, painted once per maze */
  function paintFloor(state, wood) {
    const maze = state.mz,
      cellSize = maze.cs,
      by = maze.oy,
      bh = maze.R * cellSize,
      k = (ARS.k || 4) * (ARS.dpr || 1),
      canvas = document.createElement('canvas');
    canvas.width = Math.ceil(100 * k);
    canvas.height = Math.ceil(state.H * k);
    const ctx = canvas.getContext('2d');
    ctx.scale(k, k);
    let gradient = ctx.createLinearGradient(0, 0, 0, state.H);
    gradient.addColorStop(0, wood.bg[0]);
    gradient.addColorStop(1, wood.bg[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 100, state.H);
    for (let i = 0; i < 70; i++) {
      const x = noiseAt(i) * 100,
        y = noiseAt(i + 90) * state.H;
      if (state.thm === 0) {
        ctx.strokeStyle = 'rgba(30,100,50,.28)';
        ctx.lineWidth = 0.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 0.8, y - 1.4);
        ctx.lineTo(x, y);
        ctx.lineTo(x + 0.8, y - 1.6);
        ctx.stroke();
      } else if (state.thm === 1) {
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.lineWidth = 0.45;
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.quadraticCurveTo(x - 1.5, y - 1.1, x, y);
        ctx.quadraticCurveTo(x + 1.5, y + 1.1, x + 3, y);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(255,255,255,${0.3 + noiseAt(i + 7) * 0.6})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.18 + noiseAt(i + 3) * 0.3, 0, 7);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(20,20,50,.22)';
    ctx.fillRect(0, by - 2.4, 100, bh + 6.4);
    for (let r = 0; r < maze.R; r++)
      for (let column = 0; column < maze.C; column++) {
        const x = column * cellSize,
          y = by + r * cellSize;
        ctx.fillStyle = wood.fl[(column + r) % 2];
        ctx.fillRect(x - 0.05, y - 0.05, cellSize + 0.1, cellSize + 0.1);
        const noise = noiseAt(r * 13 + column + state.thm * 50),
          px = x + cellSize * (0.25 + noiseAt(r * 7 + column) * 0.5),
          py = y + cellSize * (0.25 + noiseAt(r + column * 9) * 0.5);
        if (state.thm === 0) {
          if (noise < 0.3) {
            for (let j = 0; j < 5; j++) {
              ctx.fillStyle = noise < 0.15 ? '#FF9CC4' : '#fff';
              ctx.beginPath();
              ctx.arc(px + Math.cos(j * 1.257) * 0.75, py + Math.sin(j * 1.257) * 0.75, 0.55, 0, 7);
              ctx.fill();
            }
            ctx.fillStyle = '#F2559A';
            ctx.beginPath();
            ctx.arc(px, py, 0.45, 0, 7);
            ctx.fill();
          } else if (noise > 0.6) {
            ctx.fillStyle = 'rgba(150,120,70,.22)';
            ctx.beginPath();
            ctx.ellipse(px, py, 1.3, 0.9, noise * 6, 0, 7);
            ctx.fill();
          }
        } else if (state.thm === 1) {
          ctx.fillStyle = 'rgba(190,140,70,.3)';
          for (let j = 0; j < 5; j++) {
            ctx.beginPath();
            ctx.arc(
              x + noiseAt(r * 31 + column * 3 + j) * cellSize,
              y + noiseAt(r * 17 + column * 5 + j) * cellSize,
              0.22,
              0,
              7,
            );
            ctx.fill();
          }
          if (noise < 0.16) {
            ctx.fillStyle = '#FF9E80';
            ctx.beginPath();
            for (let j = 0; j < 10; j++) {
              const a = (j * Math.PI) / 5 + noise * 9,
                z = j % 2 ? 0.75 : 1.75;
              ctx.lineTo(px + Math.cos(a) * z, py + Math.sin(a) * z);
            }
            ctx.closePath();
            ctx.fill();
          } else if (noise > 0.86) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(px, py, 1.3, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#F2A9C4';
            ctx.lineWidth = 0.25;
            for (let j = -1; j < 2; j++) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + j * 0.75, py - 1.05);
              ctx.stroke();
            }
          }
        } else if (noise < 0.5) {
          ctx.fillStyle = `rgba(255,255,255,${0.25 + noise})`;
          const z = 0.5 + noise;
          ctx.beginPath();
          ctx.moveTo(px, py - z);
          ctx.quadraticCurveTo(px, py, px + z, py);
          ctx.quadraticCurveTo(px, py, px, py + z);
          ctx.quadraticCurveTo(px, py, px - z, py);
          ctx.quadraticCurveTo(px, py, px, py - z);
          ctx.fill();
        }
      }
    // where the walls stand the ground is darker, and the light falls in from the upper left
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const [w, dark] of [
      [6.6, 0.05],
      [5.2, 0.06],
      [3.9, 0.08],
    ]) {
      ctx.strokeStyle = state.thm === 2 ? `rgba(5,3,25,${dark * 1.8})` : `rgba(80,44,22,${dark})`;
      ctx.lineWidth = w;
      ctx.save();
      ctx.translate(0.3, 0.7);
      ctx.stroke(state.wp);
      ctx.restore();
    }
    const sun = ctx.createLinearGradient(0, by, 100, by + bh);
    sun.addColorStop(0, state.thm === 2 ? 'rgba(190,170,255,.18)' : 'rgba(255,255,240,.30)');
    sun.addColorStop(0.5, 'rgba(255,255,255,0)');
    sun.addColorStop(1, state.thm === 2 ? 'rgba(10,4,40,.30)' : 'rgba(120,70,20,.17)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, by, 100, bh);
    // start mat
    const sx = cellSize / 2,
      sy = by + (maze.R - 0.5) * cellSize;
    ctx.strokeStyle = state.thm === 2 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.95)';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([1.6, 1.3]);
    ctx.beginPath();
    ctx.arc(sx, sy, cellSize * 0.36, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    return canvas;
  }
  /* the player looks out of a clear ball that rolls around them */
  function drawBall(ctx, state, x, y, r, t, mood, rot) {
    const col = (typeof PLAYER_COLORS !== 'undefined' && PLAYER_COLORS[me]) || '#FF2D87',
      ball = state.b;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.clip();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = col;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
    let im = null;
    attempt(() => (im = Reactions.img(me, mood) || Reactions.img(me, '')));
    if (im) {
      const z = r * 2.02,
        wb = Math.max(-0.3, Math.min(0.3, (ball.vx || 0) * 0.004));
      ctx.save();
      ctx.translate(x, y + r * 0.12);
      ctx.rotate(wb + (rot || 0));
      ctx.drawImage(im, -z / 2, -z / 2, z, z);
      ctx.restore();
    }
    // bands on the glass turn with the ball
    const ga = state.rot || 0,
      angle = Math.atan2(ball.vy || 0, ball.vx || 1),
      q = Math.cos(ga);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = r * 0.17;
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      Math.abs(q) * r * 0.98 + 0.01,
      r * 0.98,
      0,
      q > 0 ? -Math.PI / 2 : Math.PI / 2,
      q > 0 ? Math.PI / 2 : Math.PI * 1.5,
    );
    ctx.stroke();
    ctx.restore();
    let gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.02);
    gradient.addColorStop(0, 'rgba(255,255,255,.5)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,0)');
    gradient.addColorStop(0.8, 'rgba(60,20,90,.05)');
    gradient.addColorStop(1, 'rgba(50,15,80,.42)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
    ctx.strokeStyle = col;
    ctx.lineWidth = r * 0.13;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.96, 0, 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.5, y - r * 0.56, r * 0.24, r * 0.12, -0.75, 0, 7);
    ctx.fill();
  }
  tilt.draw = function (ctx, state, t) {
    const maze = state.mz,
      cellSize = maze.cs,
      bw = 2.5,
      wood = TILT_THEMES[state.thm || 0],
      by = maze.oy,
      bh = maze.R * cellSize,
      now = performance.now();
    if (!state.floorPicture || state.floorPicture.width !== Math.ceil(100 * (ARS.k || 4) * (ARS.dpr || 1))) {
      state.floorPicture = paintFloor(state, wood);
      state.tops = null;
    }
    if (!state.tops) state.tops = wallTops(state, wood);
    ctx.drawImage(state.floorPicture, 0, 0, 100, state.H);
    const ox = -state.sx * 0.045,
      oy = -state.sy * 0.03;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    /* holes that send you back */
    for (const [qc, qr] of state.trap) {
      const x = qc * cellSize + cellSize / 2,
        y = by + qr * cellSize + cellSize / 2,
        radius = cellSize * 0.36,
        gradient = ctx.createRadialGradient(x, y, radius * 0.1, x, y, radius);
      gradient.addColorStop(0, wood.tr[2]);
      gradient.addColorStop(0.5, wood.tr[1]);
      gradient.addColorStop(1, wood.tr[0]);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t / 420);
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.lineWidth = 0.55;
      for (let j = 0; j < 3; j++) {
        ctx.rotate(2.094);
        ctx.beginPath();
        for (let u = 0; u <= 10; u++) {
          const z = radius * (0.22 + u * 0.068),
            a = u * 0.23;
          ctx.lineTo(Math.cos(a) * z, Math.sin(a) * z);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = wood.tr[2];
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.24, 0, 7);
      ctx.fill();
    }
    /* the goal */
    const [hc, hr] = state.hole,
      hx = hc * cellSize + cellSize / 2,
      hy = by + hr * cellSize + cellSize / 2,
      pu = (t / 1400) % 1;
    ctx.strokeStyle = '#FF2D87';
    ctx.globalAlpha = (1 - pu) * 0.7;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(hx, hy, cellSize * (0.36 + pu * 0.13), 0, 7);
    ctx.stroke();
    ctx.globalAlpha = 1;
    let gradient = ctx.createRadialGradient(hx, hy + cellSize * 0.12, cellSize * 0.04, hx, hy, cellSize * 0.33);
    gradient.addColorStop(0, '#4A4E66');
    gradient.addColorStop(1, '#171923');
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(hx, hy, cellSize * 0.4, 0, 7);
    ctx.fill();
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(hx, hy, cellSize * 0.33, 0, 7);
    ctx.fill();
    const HR = window.arcadePicture && arcadePicture('wk_ring');
    if (HR) ctx.drawImage(HR, hx - cellSize * 0.45, hy - cellSize * 0.45, cellSize * 0.9, cellSize * 0.9);
    for (const [sc, sr] of state.stars) {
      const x = sc * cellSize + cellSize / 2,
        y = by + sr * cellSize + cellSize / 2,
        b = Math.sin(t / 300 + sc) * 0.5;
      ctx.fillStyle = 'rgba(50,20,60,.22)';
      ctx.beginPath();
      ctx.ellipse(x, y + cellSize * 0.31, cellSize * 0.2, cellSize * 0.07, 0, 0, 7);
      ctx.fill();
      if (state.thm === 2) {
        gradient = ctx.createRadialGradient(x, y, 1, x, y, cellSize * 0.5);
        gradient.addColorStop(0, 'rgba(255,225,140,.55)');
        gradient.addColorStop(1, 'rgba(255,225,140,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - cellSize / 2, y - cellSize / 2, cellSize, cellSize);
      }
      drawStar(ctx, x, y + b, cellSize * 0.31, Math.sin(t / 500 + sr) * 0.18);
    }
    /* raised walls: a shadow, the side, then the painted top; the top slides a little as you tilt */
    const P = state.wp,
      LF = 2,
      lay = (dx, dy, col, w) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.stroke(P);
        ctx.restore();
      };
    const walls = () => {
      for (let i = 0; i < 4; i++) lay((ox * i) / 4, (oy * i) / 4 - (LF * i) / 4, i ? wood.side : wood.deep, bw);
      ctx.drawImage(state.tops, ox, oy - LF, 100, state.H);
    };
    lay(1.1 - ox * 0.6, 1.7 - oy * 0.6, 'rgba(30,15,60,.22)', bw + 0.6);
    const ball = state.b,
      gone = state.nxt || state.done79;
    let r = cellSize * 0.31,
      mood = 'happy';
    if (state.sink) r *= 1 - Math.min(1, state.sink.t / 0.3) * 0.45;
    if (state.fall) {
      r *= Math.max(0, 1 - Math.max(0, state.fall.t - 0.12) / 0.4);
      mood = 'shocked';
    } else if (now - (state.joy || 0) < 900 || state.sink) mood = 'cheer';
    const bk = (now - (state.back || 0)) / 300;
    if (bk < 1) r *= 0.4 + 0.6 * bk + Math.sin(bk * Math.PI) * 0.18;
    const speed = Math.hypot(ball.vx || 0, ball.vy || 0),
      col = (typeof PLAYER_COLORS !== 'undefined' && PLAYER_COLORS[me]) || '#FF2D87';
    if (!gone && state.go && !state.sink && !state.fall) {
      const Q = state.trl || (state.trl = []);
      Q.push([ball.x, ball.y]);
      if (Q.length > 10) Q.shift();
      if (speed > 25)
        Q.forEach((q, i) => {
          ctx.globalAlpha = (i / Q.length) * 0.24;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(q[0], q[1], r * (0.4 + (i / Q.length) * 0.5), 0, 7);
          ctx.fill();
        });
      ctx.globalAlpha = 1;
    }
    if (!gone && r > 0.2) {
      ctx.fillStyle = 'rgba(40,20,60,.28)';
      ctx.beginPath();
      ctx.ellipse(ball.x + r * 0.28 - ox, ball.y + r * 0.5 - oy, r * 1.02, r * 0.86, 0, 0, 7);
      ctx.fill();
    }
    walls();
    if (!gone && r > 0.2) {
      drawBall(
        ctx,
        state,
        ball.x,
        ball.y - (state.sink || state.fall ? 0 : 0.5),
        r,
        t,
        mood,
        state.fall ? state.fall.t * 9 : 0,
      );
      // a wall in front of the ball covers its feet
      ctx.save();
      ctx.beginPath();
      ctx.rect(ball.x - r - 1.2, ball.y + r * 0.5, r * 2 + 2.4, r + 3);
      ctx.clip();
      walls();
      ctx.restore();
    }
    if (state.thm === 2) {
      gradient = ctx.createRadialGradient(ball.x, ball.y, cellSize * 0.9, ball.x, ball.y, cellSize * 3.6);
      gradient.addColorStop(0, 'rgba(12,6,45,0)');
      gradient.addColorStop(1, 'rgba(12,6,45,.34)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, state.H);
    }
    /* flag */
    const fx = Math.min(98.6, hx + cellSize * 0.3),
      fy = hy - cellSize * 0.05,
      wv = Math.sin(t / 260) * 0.6,
      flagHeight = cellSize * 0.92;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy - flagHeight);
    ctx.stroke();
    ctx.fillStyle = '#FF2D87';
    ctx.beginPath();
    ctx.moveTo(fx, fy - flagHeight);
    ctx.quadraticCurveTo(
      fx - cellSize * 0.3,
      fy - flagHeight + wv,
      fx - cellSize * 0.56,
      fy - flagHeight + cellSize * 0.24 + wv,
    );
    ctx.quadraticCurveTo(
      fx - cellSize * 0.24,
      fy - flagHeight + cellSize * 0.36,
      fx,
      fy - flagHeight + cellSize * 0.46,
    );
    ctx.fill();
    for (const q of state.got) {
      const e = (now - q.t) / 600;
      if (e < 1) {
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785,
            z = (1 - Math.pow(1 - e, 3)) * 11;
          ctx.globalAlpha = 1 - e;
          drawStar(ctx, q.x + Math.cos(a) * z, q.y + Math.sin(a) * z, 1.5 * (1 - e * 0.4), e * 4 + i);
        }
        ctx.globalAlpha = 1;
      }
    }
    if (state.bst) {
      const e = (now - state.bst.t) / 1300;
      if (e < 1) {
        for (let i = 0; i < 34; i++) {
          const a = i * 2.4,
            v = 16 + noiseAt(i) * 34,
            q = 1 - Math.pow(1 - e, 3),
            x = state.bst.x - (state.bst.x - 50) * q * 0.5 + Math.cos(a) * v * q,
            y = state.bst.y + 14 * q + Math.sin(a) * v * q * 0.8 + e * e * 26;
          ctx.globalAlpha = Math.min(1, (1 - e) * 2);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(e * 8 + i);
          ctx.fillStyle = ['#FF7DB0', '#fff', '#FFD25E', '#7CC8FF', '#8EE28E'][i % 5];
          ctx.fillRect(-1.1, -0.6, 2.2, 1.2);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
    }
    /* between mazes: you celebrate, with the stars you found */
    if (state.nxt && state.nxt > 0.55) {
      const zoomIn = Math.min(1, (state.nxt - 0.55) / 0.3),
        z = zoomIn < 1 ? 1 - Math.pow(1 - zoomIn, 3) * (1 - zoomIn * 0.4) : 1,
        cy = state.H * 0.44,
        count = 3 - state.stars.length;
      ctx.save();
      ctx.globalAlpha = zoomIn;
      ctx.fillStyle = 'rgba(25,12,45,.4)';
      ctx.fillRect(0, 0, 100, state.H);
      ctx.translate(50, cy);
      ctx.scale(z, z);
      roundRectPath(ctx, -36, -31, 72, 68, 7);
      ctx.fillStyle = 'rgba(30,10,50,.25)';
      ctx.save();
      ctx.translate(0, 1.4);
      ctx.fill();
      ctx.restore();
      roundRectPath(ctx, -36, -31, 72, 68, 7);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.save();
      const inTime = state.mazePoints > 0,
        hp = inTime ? Math.abs(Math.sin(state.nxt * 7)) * 3 : 0;
      drawBall(
        ctx,
        Object.assign({}, state, { b: { vx: 0, vy: 0 }, rot: 0 }),
        0,
        -12 - hp,
        13,
        t,
        inTime ? 'cheer' : 'shocked',
        0,
      );
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const x = -13 + i * 13;
        if (i < count) drawStar(ctx, x, 11, 5.6, Math.sin(t / 300 + i) * 0.12);
        else {
          ctx.globalAlpha = zoomIn * 0.18;
          drawStar(ctx, x, 11, 5.6, 0);
          ctx.globalAlpha = zoomIn;
        }
      }
      ctx.font = golfFont(6, 800);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2A2D3A';
      ctx.fillText(inTime ? state.lv + ' of 3 done' : 'Out of time', 0, 22.5);
      const points = state.mazePoints + count * 50;
      ctx.font = golfFont(5.2, 800);
      ctx.fillStyle = '#C2337A';
      ctx.fillText(points ? `+${points} points` : 'On to the next maze', 0, 30.5);
      ctx.restore();
    }
    if (state.wait > 0) {
      const u = Math.min(1, (1.35 - state.wait) / 0.25, state.wait / 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0, u);
      const y = state.H * 0.42;
      roundRectPath(ctx, 8, y - 11, 84, 22, 8);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.font = golfFont(7.4, 800);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FF2D87';
      ctx.fillText(wood.n, 50, y - 3);
      ctx.font = golfFont(4.1, 700);
      ctx.fillStyle = '#4A4E60';
      ctx.fillText(wood.s, 50, y + 5);
      ctx.restore();
    }
    /* bottom line: stars of this maze, Re-level or the finger tip */
    const yb = by + bh + 2.6;
    state.btRe = null;
    if (state.go) {
      for (let i = 0; i < 3; i++) {
        const on = i < 3 - state.stars.length;
        if (!on) ctx.globalAlpha = 0.35;
        drawStar(ctx, 7 + i * 7.4, yb + 3.2, 3.3, 0);
        ctx.globalAlpha = 1;
      }
    }
    if (state.go && 60 - state.lt < 10 && !state.over && !state.nxt) {
      const n = Math.max(0, Math.ceil(60 - state.lt));
      ctx.globalAlpha = 0.5 + 0.4 * Math.abs(Math.sin(t / 250));
      arcadeText(ctx, String(n), 50, state.H * 0.45, 16, '#FF2D87');
      ctx.globalAlpha = 1;
    }
    if (state.go && !state.nxt) {
      const left = Math.max(0, 60 - Math.floor(state.lt));
      arcadeText(ctx, `0:${String(left).padStart(2, '0')}`, 89, yb + 3.2, 6.2, left <= 10 ? '#FFD60A' : '#fff');
    }
    if (state.go && state.mode === 'tilt') {
      state.btRe = [34, yb, 32, 6.6];
      btn(ctx, state.btRe, 'Re-level', false);
    } else if (state.go && !state.thm && state.lt < 7 && !state.nxt)
      arcadeText(ctx, 'Drag where the ball should roll', 54, yb + 3.2, 3.5, '#fff');
    if (!state.go) {
      const modeNow = mode(state);
      ctx.fillStyle = 'rgba(30,16,50,.42)';
      ctx.fillRect(0, 0, 100, state.H);
      const py = state.H * 0.28,
        sheetHeight = modeNow === 'pending' ? 39 : ['ask', 'ready', 'look'].includes(modeNow) ? 55.5 : 49;
      ctx.fillStyle = 'rgba(40,20,50,.25)';
      roundRectPath(ctx, 6, py + 1.4, 88, sheetHeight, 7);
      ctx.fill();
      roundRectPath(ctx, 6, py, 88, sheetHeight, 7);
      ctx.fillStyle = '#fff';
      ctx.fill();
      const sway = Math.sin(t / 380),
        byHand = modeNow === 'nofeel'; // then a finger pulls the ball and the phone lies still
      ctx.save();
      ctx.translate(50, py + 12.5);
      ctx.rotate(byHand ? 0 : sway * 0.3);
      roundRectPath(ctx, -13, -9, 26, 18, 2.4);
      ctx.fillStyle = '#2A2D3A';
      ctx.fill();
      roundRectPath(ctx, -11.6, -7.6, 23.2, 15.2, 1.4);
      ctx.fillStyle = '#FFE3EE';
      ctx.fill();
      drawBall(
        ctx,
        Object.assign({}, state, { b: { vx: sway * 30, vy: 0 }, rot: sway * 3 }),
        sway * 6,
        1.4,
        5.2,
        t,
        'happy',
        sway * 0.5,
      );
      if (byHand && !withMouse) {
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('👆', sway * 6 + 2, 2.4);
      }
      ctx.restore();
      state.btA = null;
      state.btB = null;
      const textLine = (s, y, z, k) => {
        ctx.font = golfFont(z, k ? 800 : 600);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = k ? '#2A2D3A' : '#4A4E60';
        ctx.fillText(s, 50, py + y);
      };
      const tiltButton = [16, py + 35.5, 68, 8.8],
        fingerButton = [23, py + 45.8, 54, 6];
      if (modeNow === 'ask') {
        textLine('Tilt your phone to roll', 26.4, 4.8, 1);
        textLine('Your phone will ask first. Tap Allow.', 31.8, 3.7);
        state.btA = tiltButton;
        btn(ctx, tiltButton, 'Turn on tilt', true);
        state.btB = fingerButton;
        btn(ctx, fingerButton, 'Use my finger instead', false);
      } else if (modeNow === 'pending') {
        textLine('Tap Allow on your phone', 27.5, 4.8, 1);
        textLine('(Motion & Orientation)', 33.2, 3.7);
      } else if (modeNow === 'ready') {
        textLine('Hold the phone comfortably', 26.4, 4.8, 1);
        textLine('Tap Start, then tilt to roll the ball.', 31.8, 3.7);
        state.btA = tiltButton;
        btn(ctx, tiltButton, 'Start', true);
        state.btB = fingerButton;
        btn(ctx, fingerButton, 'Use my finger instead', false);
      } else if (modeNow === 'look') {
        textLine('Checking for tilt…', 28, 4.8, 1);
        state.btB = fingerButton;
        btn(ctx, fingerButton, 'Use my finger instead', false);
      } else {
        const off = tiltNow.perm === 'denied' && isApple;
        textLine(off ? 'Tilt is turned off' : 'Drag to roll the ball', 26.4, 4.8, 1);
        textLine(
          off
            ? 'Close the app, open it, tap Allow.'
            : withMouse
              ? 'Or roll it with the arrow keys.'
              : 'It rolls toward your finger.',
          31.8,
          3.7,
        );
        state.btA = tiltButton;
        btn(ctx, tiltButton, withMouse ? 'Start' : 'Start with finger', true);
      }
    }
  };
})();
