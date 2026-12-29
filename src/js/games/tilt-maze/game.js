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
    const el = document.getElementById('gn-planck');
    if (el) {
      const s = document.createElement('script');
      s.textContent = el.textContent || loadGameScript('lib/planck.js?v=1');
      document.head.appendChild(s);
    }
    return window.planck;
  };
(function () {
  const D = ARC.tilt;
  if (!D || D.TiltState) return;
  D.TiltState = 1;
  const SC = 0.1,
    K = 620,
    DEAD = 1.5,
    MAXD = 32,
    VMAX = 170;
  const needAsk = () =>
    !(TM0.ev && performance.now() - TM0.last < 1500) &&
    typeof window.DeviceOrientationEvent !== 'undefined' &&
    typeof DeviceOrientationEvent.requestPermission === 'function';
  const TM0 = { ev: 0, last: 0 };
  const TM = (window.TiltState = Object.assign(TM0, { b: null, g: null }));
  TM.perm = needAsk() ? 'unknown' : 'na';
  function onOri(e) {
    if (e.beta == null && e.gamma == null) return;
    TM.ev++;
    TM.last = performance.now();
    TM.b = e.beta || 0;
    TM.g = e.gamma || 0;
  }
  function listen() {
    window.removeEventListener('deviceorientation', onOri);
    window.addEventListener('deviceorientation', onOri);
  }
  listen();
  /* must run synchronously inside a click/touchend: iOS shows its Allow / Don't Allow box */
  function ask(cb) {
    if (!needAsk()) {
      TM.perm = 'na';
      listen();
      cb && cb('na');
      return;
    }
    if (TM.perm === 'granted') {
      cb && cb('granted');
      return;
    }
    TM.perm = 'pending';
    let p;
    try {
      p = DeviceOrientationEvent.requestPermission();
    } catch (_) {
      TM.perm = 'denied';
      cb && cb('denied');
      return;
    }
    Promise.resolve(p)
      .then(r => {
        TM.perm = r === 'granted' ? 'granted' : 'denied';
        if (r === 'granted') listen();
        cb && cb(TM.perm);
      })
      .catch(() => {
        TM.perm = 'denied';
        cb && cb('denied');
      });
  }
  /* Play / Practice buttons on the Tilt Maze card are real clicks: ask right there */
  document.addEventListener(
    'click',
    e => {
      const b = e.target && e.target.closest && e.target.closest('[data-act="tilt-play"],[data-act="tilt-practice"]');
      if (b && needAsk() && TM.perm !== 'granted') ask();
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
  function rawTilt(S) {
    /* degrees, relative to the Start pose, in screen x/y */
    const db = TM.b - S.cb,
      dg = TM.g - S.cg,
      a = orient();
    let x = dg,
      y = db;
    if (a === 90) {
      x = db;
      y = -dg;
    } else if (a === 270) {
      x = -db;
      y = dg;
    } else if (a === 180) {
      x = -dg;
      y = -db;
    }
    return [x, y];
  }
  const acc = d => {
    const s = Math.sign(d),
      m = Math.max(0, Math.abs(d) - DEAD);
    return s * K * Math.sin((Math.min(MAXD, m) * Math.PI) / 180);
  };

  function build(S) {
    const P = tiltPhysics();
    const M = S.mz,
      cs = M.cs,
      r = cs * 0.28;
    const w = new P.World({ gravity: P.Vec2(0, 0) });
    S.pw = w;
    S.acc = 0;
    const walls = w.createBody({ type: 'static' }),
      T = (1.7 * SC) / 2;
    const box = (x1, y1, x2, y2) => {
      const cx = ((x1 + x2) / 2) * SC,
        cy = ((y1 + y2) / 2) * SC,
        hx = (Math.abs(x2 - x1) / 2) * SC + T,
        hy = (Math.abs(y2 - y1) / 2) * SC + T;
      walls.createFixture(P.Box(hx, hy, P.Vec2(cx, cy), 0), { friction: 0.08, restitution: 0.32 });
    };
    /* merge wall pieces on each grid line into long runs (no ghost bumps between pieces) */
    for (let r0 = 0; r0 <= M.R; r0++) {
      let st = -1;
      for (let c = 0; c <= M.C; c++) {
        const on = c < M.C && (r0 < M.R ? M.cells[r0 * M.C + c].w[0] : M.cells[(M.R - 1) * M.C + c].w[2]);
        if (on && st < 0) st = c;
        if (!on && st >= 0) {
          box(st * cs, M.oy + r0 * cs, c * cs, M.oy + r0 * cs);
          st = -1;
        }
      }
    }
    for (let c0 = 0; c0 <= M.C; c0++) {
      let st = -1;
      for (let rr = 0; rr <= M.R; rr++) {
        const on = rr < M.R && (c0 < M.C ? M.cells[rr * M.C + c0].w[3] : M.cells[rr * M.C + M.C - 1].w[1]);
        if (on && st < 0) st = rr;
        if (!on && st >= 0) {
          box(c0 * cs, M.oy + st * cs, c0 * cs, M.oy + rr * cs);
          st = -1;
        }
      }
    }
    const b = w.createBody({
      type: 'dynamic',
      position: P.Vec2(S.b.x * SC, S.b.y * SC),
      bullet: true,
      linearDamping: 0.32,
      angularDamping: 0.5,
    });
    b.createFixture(P.Circle(r * SC), { density: 1, friction: 0.05, restitution: 0.32 });
    S.pb = b;
    w.on('begin-contact', () => {
      const v = b.getLinearVelocity(),
        sp = Math.hypot(v.x, v.y) / SC,
        n = performance.now();
      if (sp > 22 && n - (S.knk || 0) > 80) {
        S.knk = n;
        playEffect('tok', { vol: Math.min(1, sp / 110), pitch: 0.8 + Math.random() * 0.25 });
        if (sp > 70) {
          navigator.vibrate(8);
        }
      }
    });
  }

  /* rolling rumble: filtered noise, loudness follows speed; goes quiet by itself when the game stops drawing */
  const RL = { g: null, t: 0 };
  function roll(sp) {
    try {
      if (SoundState.muted) {
        sp = 0;
      }
      const A = SoundState.context;
      if (!A) return;
      if (!RL.g) {
        const n = A.sampleRate * 2,
          buf = A.createBuffer(1, n, A.sampleRate),
          ch = buf.getChannelData(0);
        let l = 0;
        for (let i = 0; i < n; i++) {
          l = l * 0.97 + (Math.random() * 2 - 1) * 0.03;
          ch[i] = l * 6;
        }
        const s = A.createBufferSource();
        s.buffer = buf;
        s.loop = true;
        const f = A.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 380;
        const g = A.createGain();
        g.gain.value = 0;
        s.connect(f).connect(g).connect(A.destination);
        s.start();
        RL.g = g;
        RL.f = f;
        setInterval(() => {
          if (RL.g && performance.now() - RL.t > 220) RL.g.gain.setTargetAtTime(0, A.currentTime, 0.05);
        }, 200);
      }
      RL.t = performance.now();
      RL.g.gain.setTargetAtTime(Math.min(0.22, sp / 500), A.currentTime, 0.06);
      RL.f.frequency.setTargetAtTime(260 + sp * 2.2, A.currentTime, 0.08);
    } catch (e) {
      report(e);
    }
  }

  D.how =
    'Tilt your phone to roll the ball into the hole. Tap Start while holding the phone the way you like, that is "flat". No tilt? Drag your finger toward where the ball should roll.';
  D.rules = [
    'Higher score wins',
    'Tilt the phone to roll the ball. Tap Re-level any time to reset "flat".',
    'No tilt on your phone? Drag toward where the ball should roll.',
    'Reaching the flag scores 500 minus time.',
    'Stars in the dead ends are worth 50 each.',
    'Three mazes: garden, beach and starry night. Whirlpools and black holes send you back to the start.',
  ];

  D.init = function (S) {
    S.lv = 0;
    S.go = false;
    S.mode = null;
    S.mode0 = performance.now();
    this.maze(S);
  };
  D.fitMaze = function (S) {
    const H0 = S.H;
    S.H = H0 - 14;
    D.layMaze(S);
    S.H = H0;
    S.trl = null;
    {
      const oy = S.mz.oy;
      S.mz.oy = 21;
      S.b.y += 21 - oy;
    }
    S.tx = 0;
    S.ty = 0;
    S.sx = 0;
    S.sy = 0;
    build(S);
  };
  /* after a refresh: the walls and the ball are made again where the ball was */
  D.again = S => {
    const { vx = 0, vy = 0 } = S.b;
    build(S);
    S.pb.setLinearVelocity(planck.Vec2(vx * SC, vy * SC));
  };
  D.wake = () => needAsk() && TM.perm !== 'granted' && ask();
  D.goOn = S => {
    if (S.mode !== 'tilt') return;
    S.cb = TM.b; // level is how the phone is held now
    S.cg = TM.g;
  };
  D.hud = S => (S.go ? `${Math.min(3, (S.thm || 0) + 1)}/3  ${Math.max(0, 60 - Math.floor(S.lt))}s` : '3 mazes');
  const iOS =
    /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function mode(S) {
    if (S.go) return S.mode;
    if (TM.ev && performance.now() - TM.last < 1500) return 'ready';
    if (TM.perm === 'pending') return 'pending';
    if (TM.perm === 'unknown') return 'ask';
    if (TM.perm === 'denied') return 'nofeel';
    return performance.now() - S.mode0 > 1200 ? 'nofeel' : 'look';
  }
  function startPlay(S, m) {
    S.go = true;
    S.mode = m;
    S.lt = 0;
    if (m === 'tilt') {
      S.cb = TM.b;
      S.cg = TM.g;
    }
    playEffect('pop');
    attempt(() => sharedAudio());
    arcPop(S, 'GO!', 50, S.H * 0.42, '#FFD60A', true);
  }
  const inR = (p, r) => r && p.x >= r[0] && p.x <= r[0] + r[2] && p.y >= r[1] && p.y <= r[1] + r[3];
  /* in-game buttons are drawn on the canvas; a real click (not pointerdown) so iOS lets us ask */
  document.addEventListener('click', e => {
    if (!ARS || ARS.key !== 'tilt' || !ARS.S || e.target.id !== 'arccv') return;
    const S = ARS.S;
    if (S.over) return;
    const r = e.target.getBoundingClientRect(),
      p = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * ARS.H };
    if (S.go) {
      if (S.mode === 'tilt' && inR(p, S.btRe)) {
        S.cb = TM.b;
        S.cg = TM.g;
        arcPop(S, 'LEVEL', 50, S.H * 0.42, '#fff');
        playEffect('tick');
      }
      return;
    }
    const m = mode(S);
    if (m === 'ask') {
      if (inR(p, S.btA)) {
        ask(res => {
          S.mode0 = performance.now();
        });
      } else if (inR(p, S.btB)) startPlay(S, 'finger');
      return;
    }
    if (m === 'ready') {
      if (inR(p, S.btB)) startPlay(S, 'finger');
      else startPlay(S, 'tilt');
      return;
    }
    if (m === 'nofeel' || m === 'look') {
      if (m === 'nofeel' || inR(p, S.btB)) startPlay(S, 'finger');
    }
  });
  D.down = function (S, p) {
    if (S.go && S.mode === 'finger' && !inR(p, S.btRe)) S.drag = p;
  };
  D.move = function (S, p) {
    if (S.drag) S.drag = p;
  };
  D.up = function (S) {
    S.drag = null;
  };
  D.stepBall = function (S, dt) {
    const M = S.mz,
      cs = M.cs,
      b = S.b;
    if (!S.go || !S.pb) return;
    S.lt += dt;
    let ax = 0,
      ay = 0,
      tx = 0,
      ty = 0;
    if (S.mode === 'tilt' && TM.b != null) {
      PhoneWheel.stayAwake(); // no finger touches the screen, so the phone would go dark
      const [x, y] = rawTilt(S);
      S.tx += (x - S.tx) * 0.3;
      S.ty += (y - S.ty) * 0.3;
      tx = S.tx;
      ty = S.ty;
      ax = acc(tx);
      ay = acc(ty);
    } else if (S.drag) {
      const dx = S.drag.x - b.x,
        dy = S.drag.y - b.y,
        d = Math.hypot(dx, dy) || 1,
        deg = Math.min(22, d * 0.9);
      tx = (dx / d) * deg;
      ty = (dy / d) * deg;
      ax = acc(tx);
      ay = acc(ty);
    }
    S.sx += (tx - S.sx) * 0.15;
    S.sy += (ty - S.sy) * 0.15;
    S.pw.setGravity(planck.Vec2(ax * SC, ay * SC));
    S.pb.setAwake(true);
    S.acc += dt;
    let n = 0;
    while (S.acc >= 1 / 120 && n < 6) {
      S.pw.step(1 / 120, 8, 3);
      S.acc -= 1 / 120;
      n++;
    }
    const v = S.pb.getLinearVelocity(),
      sp = Math.hypot(v.x, v.y) / SC;
    if (sp > VMAX) {
      const k = VMAX / sp;
      S.pb.setLinearVelocity(planck.Vec2(v.x * k, v.y * k));
    }
    const ps = S.pb.getPosition();
    b.x = ps.x / SC;
    b.y = ps.y / SC;
    b.vx = v.x / SC;
    b.vy = v.y / SC;
    S.rot = (S.rot || 0) + (sp * dt) / (cs * 0.28);
    roll(sp);
    S.stars = S.stars.filter(([sc, sr]) => {
      const hit = Math.hypot(b.x - (sc * cs + cs / 2), b.y - (M.oy + sr * cs + cs / 2)) < cs * 0.4;
      if (hit) {
        S.score += 50;
        arcPop(S, '+50', b.x, b.y - 6, '#FFD60A');
        playEffect('pop');
      }
      return !hit;
    });
    const [hc, hr] = S.hole,
      hx = hc * cs + cs / 2,
      hy = M.oy + hr * cs + cs / 2,
      hd = Math.hypot(b.x - hx, b.y - hy) || 0.001;
    /* the hole pulls the ball in a little when it rolls over it slowly (like a real dip) */
    if (hd < cs * 0.42 && !S.sink) {
      const f = ((cs * 0.42 - hd) / (cs * 0.42)) * 160 * SC;
      S.pb.applyForceToCenter(
        planck.Vec2(((hx - b.x) / hd) * f * S.pb.getMass(), ((hy - b.y) / hd) * f * S.pb.getMass()),
        true,
      );
    }
    if (hd < cs * 0.22 && sp < 95 && !S.sink) {
      S.sink = { t: 0, x: b.x, y: b.y };
    }
    if (S.sink) {
      S.sink.t += dt;
      const k = Math.min(1, S.sink.t / 0.28);
      b.x = S.sink.x + (hx - S.sink.x) * k;
      b.y = S.sink.y + (hy - S.sink.y) * k;
      S.pb.setLinearVelocity(planck.Vec2(0, 0));
      if (S.sink.t >= 0.3) {
        S.sink = null;
        S.bst = { x: hx, y: hy, t: performance.now() };
        navigator.vibrate([15, 30, 15]);
        const pts = Math.max(50, 500 - Math.round(S.lt * 10));
        S.score += pts;
        arcPop(S, '+' + pts, 50, S.H * 0.4, '#FFD60A', true);
        playEffect('clunk');
        hitFeel('light');
        S.lv++;
        if (S.lv >= 3) {
          S.over = true;
          S.done79 = 1;
        } else S.nxt = 0.01;
      }
    }
    if (S.lt > 60) {
      S.over = true;
      arcPop(S, 'TIME!', 50, S.H * 0.4, '#fff', true);
    }
  };
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function btn(c, r, txt, main) {
    rr(c, r[0], r[1], r[2], r[3], r[3] / 2);
    c.fillStyle = main ? '#2A2D3A' : '#FFE3EE';
    c.fill();
    c.font = mgFont(3.6, 800);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = main ? '#fff' : '#2A2D3A';
    c.fillText(txt, r[0] + r[2] / 2, r[1] + r[3] / 2 + 0.2);
  }
  /*
   * Tilt Maze: garden, beach and starry night mazes with raised walls, the player inside a clear
   * ball, stars in the dead ends, holes that send you back
   */
  const T79 = [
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
  const rh = n => {
    const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const walls = M => {
    const P = new Path2D();
    M.cells.forEach((q, i) => {
      const x = (i % M.C) * M.cs,
        y = M.oy + Math.floor(i / M.C) * M.cs,
        last = i >= M.C * (M.R - 1),
        rt = i % M.C === M.C - 1;
      if (q.w[0]) {
        P.moveTo(x, y);
        P.lineTo(x + M.cs, y);
      }
      if (q.w[3]) {
        P.moveTo(x, y);
        P.lineTo(x, y + M.cs);
      }
      if (last && q.w[2]) {
        P.moveTo(x, y + M.cs);
        P.lineTo(x + M.cs, y + M.cs);
      }
      if (rt && q.w[1]) {
        P.moveTo(x + M.cs, y);
        P.lineTo(x + M.cs, y + M.cs);
      }
    });
    return P;
  };
  /* the tops of the walls, painted once per maze: a leafy hedge in the garden, rounded rails elsewhere */
  function wallTops(S, W) {
    const M = S.mz,
      k = S.fl79.width / 100,
      L = document.createElement('canvas');
    L.width = S.fl79.width;
    L.height = S.fl79.height;
    const c = L.getContext('2d'),
      line = (dx, dy, col, w, dash) => {
        c.save();
        c.translate(dx, dy);
        c.strokeStyle = col;
        c.lineWidth = w;
        c.setLineDash(dash || []);
        c.stroke(S.wp);
        c.restore();
      };
    c.scale(k, k);
    c.lineCap = c.lineJoin = 'round';
    line(0, 0, W.rim, 2.5);
    line(0, -0.1, W.top, 2.1);
    if (S.thm) {
      line(-0.15, -0.35, W.lit, 1.25);
      line(-0.2, -0.75, 'rgba(255,255,255,.6)', 0.35);
      line(0.1, 0.25, W.rim, W.dw * 1.15, W.dash);
      line(0, 0.1, W.dot, W.dw, W.dash);
      return L;
    }
    const runs = [],
      leaves = (each, wide, down, colors, size, seed) => {
        runs.forEach(([x, y, right, along], n) => {
          for (let j = 0; j < each; j++) {
            const q = n * 97 + j * 13 + seed,
              at = ((j + rh(q)) / each) * M.cs,
              off = (rh(q + 1) - 0.5) * wide;
            c.fillStyle = colors[Math.floor(rh(q + 2) * colors.length)];
            c.beginPath();
            c.ellipse(
              x + right * at + along * off,
              y + along * at + right * off + down,
              size * (0.8 + rh(q + 3) * 0.5),
              size * (0.5 + rh(q + 4) * 0.2),
              rh(q + 5) * 3.14,
              0,
              7,
            );
            c.fill();
          }
        });
      };
    M.cells.forEach((q, i) => {
      const x = (i % M.C) * M.cs,
        y = M.oy + Math.floor(i / M.C) * M.cs;
      if (q.w[0]) runs.push([x, y, 1, 0]);
      if (q.w[3]) runs.push([x, y, 0, 1]);
      if (i % M.C === M.C - 1 && q.w[1]) runs.push([x + M.cs, y, 0, 1]);
      if (i >= M.C * (M.R - 1) && q.w[2]) runs.push([x, y + M.cs, 1, 0]);
    });
    leaves(14, 2.4, 0.35, ['#3FA455', '#49B05E', '#338E4C'], 0.66, 1);
    leaves(13, 1.8, 0, ['#5CC268', '#66CB71', '#55B963'], 0.62, 5000);
    leaves(7, 1.1, -0.35, ['#8ADD8A', '#9BE696', '#7CD57F'], 0.46, 9000);
    runs.forEach(([x, y, right, along], n) => {
      if (rh(n + 31) > 0.3) return;
      const at = (0.2 + rh(n + 77) * 0.6) * M.cs,
        fx = x + right * at,
        fy = y + along * at;
      c.fillStyle = 'rgba(20,70,35,.45)';
      c.beginPath();
      c.arc(fx + 0.15, fy + 0.3, 0.8, 0, 7);
      c.fill();
      c.fillStyle = n % 2 ? '#FFFFFF' : '#FFB3D0';
      for (let j = 0; j < 5; j++) {
        c.beginPath();
        c.arc(fx + Math.cos(j * 1.257) * 0.5, fy + Math.sin(j * 1.257) * 0.5, 0.4, 0, 7);
        c.fill();
      }
      c.fillStyle = '#F2559A';
      c.beginPath();
      c.arc(fx, fy, 0.3, 0, 7);
      c.fill();
    });
    return L;
  }
  const again0 = D.again;
  D.again = S => {
    again0(S);
    S.wp = walls(S.mz);
  };

  D.maze = function (S) {
    D.fitMaze(S);
    const M = S.mz,
      G = S.hole;
    S.thm = Math.min(2, S.lv);
    S.nxt = 0;
    S.fall = null;
    S.fl79 = S.tops = null;
    S.trl = null;
    S.got = [];
    S.bn = performance.now();
    /* dead ends hold the stars first, then the holes: a hole is never on the only way through */
    const de = [];
    M.cells.forEach((q, i) => {
      const c = i % M.C,
        r = Math.floor(i / M.C);
      if ((c === 0 && r === M.R - 1) || (c === G[0] && r === G[1])) return;
      if (q.w[0] + q.w[1] + q.w[2] + q.w[3] >= 3) de.push([c, r]);
    });
    for (let i = de.length - 1; i > 0; i--) {
      const j = Math.floor(S.rnd() * (i + 1));
      [de[i], de[j]] = [de[j], de[i]];
    }
    S.stars = de.splice(0, 3);
    let gd = 60;
    while (S.stars.length < 3 && gd--) {
      const c = Math.floor(S.rnd() * M.C),
        r = 1 + Math.floor(S.rnd() * (M.R - 3));
      if (!S.stars.some(q => q[0] === c && q[1] === r)) S.stars.push([c, r]);
    }
    S.trap = S.thm ? de.slice(0, S.thm + 1).map(q => [q[0], q[1]]) : [];
    S.wp = walls(M);
  };

  D.step = function (S, dt) {
    const M = S.mz,
      cs = M.cs;
    if (S.nxt) {
      S.nxt += dt;
      S.sx *= 0.9;
      S.sy *= 0.9;
      if (S.nxt > 2) {
        this.maze(S);
        S.lt = 0;
        S.wait = 1.35;
        playEffect('pop');
      }
      return;
    }
    if (S.wait > 0) {
      S.wait -= dt;
      return;
    }
    if (S.fall) {
      const F = S.fall;
      F.t += dt;
      S.lt += dt;
      const k = Math.min(1, F.t / 0.35);
      S.b.x = F.x + (F.hx - F.x) * k;
      S.b.y = F.y + (F.hy - F.y) * k;
      if (F.t > 0.75) {
        S.fall = null;
        S.b.x = cs / 2;
        S.b.y = M.oy + (M.R - 0.5) * cs;
        S.b.vx = S.b.vy = 0;
        S.trl = null;
        S.pb.setTransform(planck.Vec2(S.b.x * SC, S.b.y * SC), 0);
        S.pb.setLinearVelocity(planck.Vec2(0, 0));
        S.back = performance.now();
        playEffect('pop', { pitch: 0.8 });
      }
      return;
    }
    const n0 = S.stars.length,
      s0 = S.stars.slice();
    D.stepBall(S, dt);
    if (S.stars.length < n0) {
      const g = s0.find(q => !S.stars.includes(q));
      if (g) {
        S.got.push({ x: g[0] * cs + cs / 2, y: M.oy + g[1] * cs + cs / 2, t: performance.now() });
        S.joy = performance.now();
      }
    }
    if (S.sink || S.nxt || S.over || !S.go) return;
    for (const [c, r] of S.trap) {
      const x = c * cs + cs / 2,
        y = M.oy + r * cs + cs / 2;
      if (Math.hypot(S.b.x - x, S.b.y - y) < cs * 0.27) {
        S.fall = { t: 0, x: S.b.x, y: S.b.y, hx: x, hy: y };
        arcPop(S, 'Oops!', Math.max(16, Math.min(84, x)), y - 8, '#fff');
        playEffect('clunk', { pitch: 0.7 });
        navigator.vibrate(40);
        break;
      }
    }
  };
  function star79(c, x, y, r, a) {
    const GS = window.arcadePicture && arcadePicture('wk_gstar');
    c.save();
    c.translate(x, y);
    c.rotate(a || 0);
    if (GS) c.drawImage(GS, -r, -r, r * 2, r * 1.92);
    else {
      c.fillStyle = '#FFD25E';
      c.strokeStyle = '#E89A0C';
      c.lineWidth = r * 0.16;
      c.beginPath();
      for (let j = 0; j < 10; j++) {
        const q = j % 2 ? r * 0.46 : r * 0.92,
          b = -Math.PI / 2 + (j * Math.PI) / 5;
        c.lineTo(Math.cos(b) * q, Math.sin(b) * q);
      }
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.restore();
  }
  /* everything that does not move, painted once per maze */
  function floor79(S, W) {
    const M = S.mz,
      cs = M.cs,
      by = M.oy,
      bh = M.R * cs,
      k = (ARS.k || 4) * (ARS.dpr || 1),
      L = document.createElement('canvas');
    L.width = Math.ceil(100 * k);
    L.height = Math.ceil(S.H * k);
    const c = L.getContext('2d');
    c.scale(k, k);
    let g = c.createLinearGradient(0, 0, 0, S.H);
    g.addColorStop(0, W.bg[0]);
    g.addColorStop(1, W.bg[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, 100, S.H);
    for (let i = 0; i < 70; i++) {
      const x = rh(i) * 100,
        y = rh(i + 90) * S.H;
      if (S.thm === 0) {
        c.strokeStyle = 'rgba(30,100,50,.28)';
        c.lineWidth = 0.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x - 0.8, y - 1.4);
        c.lineTo(x, y);
        c.lineTo(x + 0.8, y - 1.6);
        c.stroke();
      } else if (S.thm === 1) {
        c.strokeStyle = 'rgba(255,255,255,.35)';
        c.lineWidth = 0.45;
        c.beginPath();
        c.moveTo(x - 3, y);
        c.quadraticCurveTo(x - 1.5, y - 1.1, x, y);
        c.quadraticCurveTo(x + 1.5, y + 1.1, x + 3, y);
        c.stroke();
      } else {
        c.fillStyle = `rgba(255,255,255,${0.3 + rh(i + 7) * 0.6})`;
        c.beginPath();
        c.arc(x, y, 0.18 + rh(i + 3) * 0.3, 0, 7);
        c.fill();
      }
    }
    c.fillStyle = 'rgba(20,20,50,.22)';
    c.fillRect(0, by - 2.4, 100, bh + 6.4);
    for (let r = 0; r < M.R; r++)
      for (let q = 0; q < M.C; q++) {
        const x = q * cs,
          y = by + r * cs;
        c.fillStyle = W.fl[(q + r) % 2];
        c.fillRect(x - 0.05, y - 0.05, cs + 0.1, cs + 0.1);
        const h = rh(r * 13 + q + S.thm * 50),
          px = x + cs * (0.25 + rh(r * 7 + q) * 0.5),
          py = y + cs * (0.25 + rh(r + q * 9) * 0.5);
        if (S.thm === 0) {
          if (h < 0.3) {
            for (let j = 0; j < 5; j++) {
              c.fillStyle = h < 0.15 ? '#FF9CC4' : '#fff';
              c.beginPath();
              c.arc(px + Math.cos(j * 1.257) * 0.75, py + Math.sin(j * 1.257) * 0.75, 0.55, 0, 7);
              c.fill();
            }
            c.fillStyle = '#F2559A';
            c.beginPath();
            c.arc(px, py, 0.45, 0, 7);
            c.fill();
          } else if (h > 0.6) {
            c.fillStyle = 'rgba(150,120,70,.22)';
            c.beginPath();
            c.ellipse(px, py, 1.3, 0.9, h * 6, 0, 7);
            c.fill();
          }
        } else if (S.thm === 1) {
          c.fillStyle = 'rgba(190,140,70,.3)';
          for (let j = 0; j < 5; j++) {
            c.beginPath();
            c.arc(x + rh(r * 31 + q * 3 + j) * cs, y + rh(r * 17 + q * 5 + j) * cs, 0.22, 0, 7);
            c.fill();
          }
          if (h < 0.16) {
            c.fillStyle = '#FF9E80';
            c.beginPath();
            for (let j = 0; j < 10; j++) {
              const a = (j * Math.PI) / 5 + h * 9,
                z = j % 2 ? 0.75 : 1.75;
              c.lineTo(px + Math.cos(a) * z, py + Math.sin(a) * z);
            }
            c.closePath();
            c.fill();
          } else if (h > 0.86) {
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(px, py, 1.3, Math.PI, 0);
            c.closePath();
            c.fill();
            c.strokeStyle = '#F2A9C4';
            c.lineWidth = 0.25;
            for (let j = -1; j < 2; j++) {
              c.beginPath();
              c.moveTo(px, py);
              c.lineTo(px + j * 0.75, py - 1.05);
              c.stroke();
            }
          }
        } else if (h < 0.5) {
          c.fillStyle = `rgba(255,255,255,${0.25 + h})`;
          const z = 0.5 + h;
          c.beginPath();
          c.moveTo(px, py - z);
          c.quadraticCurveTo(px, py, px + z, py);
          c.quadraticCurveTo(px, py, px, py + z);
          c.quadraticCurveTo(px, py, px - z, py);
          c.quadraticCurveTo(px, py, px, py - z);
          c.fill();
        }
      }
    // where the walls stand the ground is darker, and the light falls in from the upper left
    c.lineCap = c.lineJoin = 'round';
    for (const [w, dark] of [
      [6.6, 0.05],
      [5.2, 0.06],
      [3.9, 0.08],
    ]) {
      c.strokeStyle = S.thm === 2 ? `rgba(5,3,25,${dark * 1.8})` : `rgba(80,44,22,${dark})`;
      c.lineWidth = w;
      c.save();
      c.translate(0.3, 0.7);
      c.stroke(S.wp);
      c.restore();
    }
    const sun = c.createLinearGradient(0, by, 100, by + bh);
    sun.addColorStop(0, S.thm === 2 ? 'rgba(190,170,255,.18)' : 'rgba(255,255,240,.30)');
    sun.addColorStop(0.5, 'rgba(255,255,255,0)');
    sun.addColorStop(1, S.thm === 2 ? 'rgba(10,4,40,.30)' : 'rgba(120,70,20,.17)');
    c.fillStyle = sun;
    c.fillRect(0, by, 100, bh);
    // start mat
    const sx = cs / 2,
      sy = by + (M.R - 0.5) * cs;
    c.strokeStyle = S.thm === 2 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.95)';
    c.lineWidth = 0.8;
    c.setLineDash([1.6, 1.3]);
    c.beginPath();
    c.arc(sx, sy, cs * 0.36, 0, 7);
    c.stroke();
    c.setLineDash([]);
    return L;
  }
  /* the player looks out of a clear ball that rolls around them */
  function ball79(c, S, x, y, r, t, mood, rot) {
    const col = (typeof PCOL !== 'undefined' && PCOL[me]) || '#FF2D87',
      b = S.b;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.clip();
    c.fillStyle = '#fff';
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 0.3;
    c.fillStyle = col;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
    let im = null;
    attempt(() => (im = Reactions.img(me, mood) || Reactions.img(me, '')));
    if (im) {
      const z = r * 2.02,
        wb = Math.max(-0.3, Math.min(0.3, (b.vx || 0) * 0.004));
      c.save();
      c.translate(x, y + r * 0.12);
      c.rotate(wb + (rot || 0));
      c.drawImage(im, -z / 2, -z / 2, z, z);
      c.restore();
    }
    // bands on the glass turn with the ball
    const ga = S.rot || 0,
      hd = Math.atan2(b.vy || 0, b.vx || 1),
      q = Math.cos(ga);
    c.save();
    c.translate(x, y);
    c.rotate(hd);
    c.strokeStyle = col;
    c.globalAlpha = 0.55;
    c.lineWidth = r * 0.17;
    c.beginPath();
    c.ellipse(
      0,
      0,
      Math.abs(q) * r * 0.98 + 0.01,
      r * 0.98,
      0,
      q > 0 ? -Math.PI / 2 : Math.PI / 2,
      q > 0 ? Math.PI / 2 : Math.PI * 1.5,
    );
    c.stroke();
    c.restore();
    let g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.02);
    g.addColorStop(0, 'rgba(255,255,255,.5)');
    g.addColorStop(0.4, 'rgba(255,255,255,0)');
    g.addColorStop(0.8, 'rgba(60,20,90,.05)');
    g.addColorStop(1, 'rgba(50,15,80,.42)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
    c.strokeStyle = col;
    c.lineWidth = r * 0.13;
    c.beginPath();
    c.arc(x, y, r * 0.96, 0, 7);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.beginPath();
    c.ellipse(x - r * 0.5, y - r * 0.56, r * 0.24, r * 0.12, -0.75, 0, 7);
    c.fill();
  }
  D.draw = function (c, S, t) {
    const M = S.mz,
      cs = M.cs,
      bw = 2.5,
      W = T79[S.thm || 0],
      by = M.oy,
      bh = M.R * cs,
      now = performance.now();
    if (!S.fl79 || S.fl79.width !== Math.ceil(100 * (ARS.k || 4) * (ARS.dpr || 1))) {
      S.fl79 = floor79(S, W);
      S.tops = null;
    }
    if (!S.tops) S.tops = wallTops(S, W);
    c.drawImage(S.fl79, 0, 0, 100, S.H);
    const ox = -S.sx * 0.045,
      oy = -S.sy * 0.03;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    /* holes that send you back */
    for (const [qc, qr] of S.trap) {
      const x = qc * cs + cs / 2,
        y = by + qr * cs + cs / 2,
        R = cs * 0.36,
        g = c.createRadialGradient(x, y, R * 0.1, x, y, R);
      g.addColorStop(0, W.tr[2]);
      g.addColorStop(0.5, W.tr[1]);
      g.addColorStop(1, W.tr[0]);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, R, 0, 7);
      c.fill();
      c.save();
      c.translate(x, y);
      c.rotate(t / 420);
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.lineWidth = 0.55;
      for (let j = 0; j < 3; j++) {
        c.rotate(2.094);
        c.beginPath();
        for (let u = 0; u <= 10; u++) {
          const z = R * (0.22 + u * 0.068),
            a = u * 0.23;
          c.lineTo(Math.cos(a) * z, Math.sin(a) * z);
        }
        c.stroke();
      }
      c.restore();
      c.fillStyle = W.tr[2];
      c.beginPath();
      c.arc(x, y, R * 0.24, 0, 7);
      c.fill();
    }
    /* the goal */
    const [hc, hr] = S.hole,
      hx = hc * cs + cs / 2,
      hy = by + hr * cs + cs / 2,
      pu = (t / 1400) % 1;
    c.strokeStyle = '#FF2D87';
    c.globalAlpha = (1 - pu) * 0.7;
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(hx, hy, cs * (0.36 + pu * 0.13), 0, 7);
    c.stroke();
    c.globalAlpha = 1;
    let g = c.createRadialGradient(hx, hy + cs * 0.12, cs * 0.04, hx, hy, cs * 0.33);
    g.addColorStop(0, '#4A4E66');
    g.addColorStop(1, '#171923');
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(hx, hy, cs * 0.4, 0, 7);
    c.fill();
    c.fillStyle = g;
    c.beginPath();
    c.arc(hx, hy, cs * 0.33, 0, 7);
    c.fill();
    const HR = window.arcadePicture && arcadePicture('wk_ring');
    if (HR) c.drawImage(HR, hx - cs * 0.45, hy - cs * 0.45, cs * 0.9, cs * 0.9);
    for (const [sc, sr] of S.stars) {
      const x = sc * cs + cs / 2,
        y = by + sr * cs + cs / 2,
        b = Math.sin(t / 300 + sc) * 0.5;
      c.fillStyle = 'rgba(50,20,60,.22)';
      c.beginPath();
      c.ellipse(x, y + cs * 0.31, cs * 0.2, cs * 0.07, 0, 0, 7);
      c.fill();
      if (S.thm === 2) {
        g = c.createRadialGradient(x, y, 1, x, y, cs * 0.5);
        g.addColorStop(0, 'rgba(255,225,140,.55)');
        g.addColorStop(1, 'rgba(255,225,140,0)');
        c.fillStyle = g;
        c.fillRect(x - cs / 2, y - cs / 2, cs, cs);
      }
      star79(c, x, y + b, cs * 0.31, Math.sin(t / 500 + sr) * 0.18);
    }
    /* raised walls: a shadow, the side, then the painted top; the top slides a little as you tilt */
    const P = S.wp,
      LF = 2,
      lay = (dx, dy, col, w) => {
        c.save();
        c.translate(dx, dy);
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke(P);
        c.restore();
      };
    const walls = () => {
      for (let i = 0; i < 4; i++) lay((ox * i) / 4, (oy * i) / 4 - (LF * i) / 4, i ? W.side : W.deep, bw);
      c.drawImage(S.tops, ox, oy - LF, 100, S.H);
    };
    lay(1.1 - ox * 0.6, 1.7 - oy * 0.6, 'rgba(30,15,60,.22)', bw + 0.6);
    const b = S.b,
      gone = S.nxt || S.done79;
    let r = cs * 0.31,
      mood = 'happy';
    if (S.sink) r *= 1 - Math.min(1, S.sink.t / 0.3) * 0.45;
    if (S.fall) {
      r *= Math.max(0, 1 - Math.max(0, S.fall.t - 0.12) / 0.4);
      mood = 'shocked';
    } else if (now - (S.joy || 0) < 900 || S.sink) mood = 'cheer';
    const bk = (now - (S.back || 0)) / 300;
    if (bk < 1) r *= 0.4 + 0.6 * bk + Math.sin(bk * Math.PI) * 0.18;
    const sp = Math.hypot(b.vx || 0, b.vy || 0),
      col = (typeof PCOL !== 'undefined' && PCOL[me]) || '#FF2D87';
    if (!gone && S.go && !S.sink && !S.fall) {
      const Q = S.trl || (S.trl = []);
      Q.push([b.x, b.y]);
      if (Q.length > 10) Q.shift();
      if (sp > 25)
        Q.forEach((q, i) => {
          c.globalAlpha = (i / Q.length) * 0.24;
          c.fillStyle = col;
          c.beginPath();
          c.arc(q[0], q[1], r * (0.4 + (i / Q.length) * 0.5), 0, 7);
          c.fill();
        });
      c.globalAlpha = 1;
    }
    if (!gone && r > 0.2) {
      c.fillStyle = 'rgba(40,20,60,.28)';
      c.beginPath();
      c.ellipse(b.x + r * 0.28 - ox, b.y + r * 0.5 - oy, r * 1.02, r * 0.86, 0, 0, 7);
      c.fill();
    }
    walls();
    if (!gone && r > 0.2) {
      ball79(c, S, b.x, b.y - (S.sink || S.fall ? 0 : 0.5), r, t, mood, S.fall ? S.fall.t * 9 : 0);
      // a wall in front of the ball covers its feet
      c.save();
      c.beginPath();
      c.rect(b.x - r - 1.2, b.y + r * 0.5, r * 2 + 2.4, r + 3);
      c.clip();
      walls();
      c.restore();
    }
    if (S.thm === 2) {
      g = c.createRadialGradient(b.x, b.y, cs * 0.9, b.x, b.y, cs * 3.6);
      g.addColorStop(0, 'rgba(12,6,45,0)');
      g.addColorStop(1, 'rgba(12,6,45,.34)');
      c.fillStyle = g;
      c.fillRect(0, 0, 100, S.H);
    }
    /* flag */
    const fx = Math.min(98.6, hx + cs * 0.3),
      fy = hy - cs * 0.05,
      wv = Math.sin(t / 260) * 0.6,
      fh = cs * 0.92;
    c.strokeStyle = '#fff';
    c.lineWidth = 0.95;
    c.beginPath();
    c.moveTo(fx, fy);
    c.lineTo(fx, fy - fh);
    c.stroke();
    c.fillStyle = '#FF2D87';
    c.beginPath();
    c.moveTo(fx, fy - fh);
    c.quadraticCurveTo(fx - cs * 0.3, fy - fh + wv, fx - cs * 0.56, fy - fh + cs * 0.24 + wv);
    c.quadraticCurveTo(fx - cs * 0.24, fy - fh + cs * 0.36, fx, fy - fh + cs * 0.46);
    c.fill();
    for (const q of S.got) {
      const e = (now - q.t) / 600;
      if (e < 1) {
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785,
            z = (1 - Math.pow(1 - e, 3)) * 11;
          c.globalAlpha = 1 - e;
          star79(c, q.x + Math.cos(a) * z, q.y + Math.sin(a) * z, 1.5 * (1 - e * 0.4), e * 4 + i);
        }
        c.globalAlpha = 1;
      }
    }
    if (S.bst) {
      const e = (now - S.bst.t) / 1300;
      if (e < 1) {
        for (let i = 0; i < 34; i++) {
          const a = i * 2.4,
            v = 16 + rh(i) * 34,
            q = 1 - Math.pow(1 - e, 3),
            x = S.bst.x - (S.bst.x - 50) * q * 0.5 + Math.cos(a) * v * q,
            y = S.bst.y + 14 * q + Math.sin(a) * v * q * 0.8 + e * e * 26;
          c.globalAlpha = Math.min(1, (1 - e) * 2);
          c.save();
          c.translate(x, y);
          c.rotate(e * 8 + i);
          c.fillStyle = ['#FF7DB0', '#fff', '#FFD25E', '#7CC8FF', '#8EE28E'][i % 5];
          c.fillRect(-1.1, -0.6, 2.2, 1.2);
          c.restore();
        }
        c.globalAlpha = 1;
      }
    }
    /* between mazes: you celebrate, with the stars you found */
    if (S.nxt && S.nxt > 0.55) {
      const u = Math.min(1, (S.nxt - 0.55) / 0.3),
        z = u < 1 ? 1 - Math.pow(1 - u, 3) * (1 - u * 0.4) : 1,
        cy = S.H * 0.44,
        n = 3 - S.stars.length;
      c.save();
      c.globalAlpha = u;
      c.fillStyle = 'rgba(25,12,45,.4)';
      c.fillRect(0, 0, 100, S.H);
      c.translate(50, cy);
      c.scale(z, z);
      rr(c, -36, -31, 72, 62, 7);
      c.fillStyle = 'rgba(30,10,50,.25)';
      c.save();
      c.translate(0, 1.4);
      c.fill();
      c.restore();
      rr(c, -36, -31, 72, 62, 7);
      c.fillStyle = '#fff';
      c.fill();
      c.save();
      const hp = Math.abs(Math.sin(S.nxt * 7)) * 3;
      ball79(c, Object.assign({}, S, { b: { vx: 0, vy: 0 }, rot: 0 }), 0, -12 - hp, 13, t, 'cheer', 0);
      c.restore();
      for (let i = 0; i < 3; i++) {
        const x = -13 + i * 13;
        if (i < n) star79(c, x, 11, 5.6, Math.sin(t / 300 + i) * 0.12);
        else {
          c.globalAlpha = u * 0.18;
          star79(c, x, 11, 5.6, 0);
          c.globalAlpha = u;
        }
      }
      c.font = mgFont(6, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#2A2D3A';
      c.fillText(S.lv + ' of 3 done', 0, 23.5);
      c.restore();
    }
    if (S.wait > 0) {
      const u = Math.min(1, (1.35 - S.wait) / 0.25, S.wait / 0.25);
      c.save();
      c.globalAlpha = Math.max(0, u);
      const y = S.H * 0.42;
      rr(c, 8, y - 11, 84, 22, 8);
      c.fillStyle = '#fff';
      c.fill();
      c.font = mgFont(7.4, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#FF2D87';
      c.fillText(W.n, 50, y - 3);
      c.font = mgFont(4.1, 700);
      c.fillStyle = '#4A4E60';
      c.fillText(W.s, 50, y + 5);
      c.restore();
    }
    /* bottom line: stars of this maze, Re-level or the finger tip */
    const yb = by + bh + 2.6;
    S.btRe = null;
    if (S.go) {
      for (let i = 0; i < 3; i++) {
        const on = i < 3 - S.stars.length;
        if (!on) c.globalAlpha = 0.35;
        star79(c, 7 + i * 7.4, yb + 3.2, 3.3, 0);
        c.globalAlpha = 1;
      }
    }
    if (S.go && 60 - S.lt < 10 && !S.over && !S.nxt) {
      const n = Math.max(0, Math.ceil(60 - S.lt));
      c.globalAlpha = 0.5 + 0.4 * Math.abs(Math.sin(t / 250));
      arcTxt(c, String(n), 50, S.H * 0.45, 16, '#FF2D87');
      c.globalAlpha = 1;
    }
    if (S.go && S.mode === 'tilt') {
      S.btRe = [34, yb, 32, 6.6];
      btn(c, S.btRe, 'Re-level', false);
    } else if (S.go && !S.thm && S.lt < 7 && !S.nxt)
      arcTxt(c, 'Drag where the ball should roll', 62, yb + 3.2, 4, '#fff');
    if (!S.go) {
      const m = mode(S);
      c.fillStyle = 'rgba(30,16,50,.42)';
      c.fillRect(0, 0, 100, S.H);
      const py = S.H * 0.28;
      c.fillStyle = 'rgba(40,20,50,.25)';
      rr(c, 6, py + 1.4, 88, 54, 7);
      c.fill();
      rr(c, 6, py, 88, 54, 7);
      c.fillStyle = '#fff';
      c.fill();
      const a = Math.sin(t / 380);
      c.save();
      c.translate(50, py + 12.5);
      c.rotate(a * 0.3);
      rr(c, -13, -9, 26, 18, 2.4);
      c.fillStyle = '#2A2D3A';
      c.fill();
      rr(c, -11.6, -7.6, 23.2, 15.2, 1.4);
      c.fillStyle = '#FFE3EE';
      c.fill();
      ball79(c, Object.assign({}, S, { b: { vx: a * 30, vy: 0 }, rot: a * 3 }), a * 6, 1.4, 5.2, t, 'happy', a * 0.5);
      c.restore();
      S.btA = null;
      S.btB = null;
      const L = (s, y, z, k) => {
        c.font = mgFont(z, k ? 800 : 600);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = k ? '#2A2D3A' : '#4A4E60';
        c.fillText(s, 50, py + y);
      };
      const A = [16, py + 35.5, 68, 8.8],
        B = [23, py + 45.8, 54, 6];
      if (m === 'ask') {
        L('Tilt your phone to roll', 26.4, 4.8, 1);
        L('Your phone will ask first. Tap Allow.', 31.8, 3.7);
        S.btA = A;
        btn(c, A, 'Turn on tilt', true);
        S.btB = B;
        btn(c, B, 'Use my finger instead', false);
      } else if (m === 'pending') {
        L('Tap Allow on your phone', 27.5, 4.8, 1);
        L('(Motion & Orientation)', 33.2, 3.7);
      } else if (m === 'ready') {
        L('Hold it how you like', 26.4, 4.8, 1);
        L('That is flat. Then tap Start.', 31.8, 3.7);
        S.btA = A;
        btn(c, A, 'Start', true);
        S.btB = B;
        btn(c, B, 'Use my finger instead', false);
      } else if (m === 'look') {
        L('Checking for tilt…', 28, 4.8, 1);
        S.btB = B;
        btn(c, B, 'Use my finger instead', false);
      } else {
        const off = TM.perm === 'denied' && iOS;
        L(off ? 'Tilt is turned off' : 'Drag to roll the ball', 26.4, 4.8, 1);
        L(off ? 'Close the app, open it, tap Allow.' : 'It rolls toward your finger.', 31.8, 3.7);
        S.btA = A;
        btn(c, A, 'Start with finger', true);
      }
    }
  };
})();
