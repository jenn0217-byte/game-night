/* Pinball */
/* Pinball */
function flipperHit(ball, s, r) {
  const [x1, y1, x2, y2] = s,
    dx = x2 - x1,
    dy = y2 - y1,
    L2 = dx * dx + dy * dy;
  let t = ((ball.x - x1) * dx + (ball.y - y1) * dy) / L2;
  t = Math.max(0, Math.min(1, t));
  const px = x1 + dx * t,
    py = y1 + dy * t,
    ox = ball.x - px,
    oy = ball.y - py,
    distance = Math.hypot(ox, oy);
  if (distance >= r || distance === 0) return null;
  return { nx: ox / distance, ny: oy / distance, pen: r - distance, px, py, t };
}
arcDefine('pinball', {
  title: 'Pinball',
  endMs: 1500,
  scoreStep: 10,
  leadSignAt: 0.62,
  blurb: 'Flip, finish goals, light the 4 stars for 2 balls at once.',
  c1: '#7B2CBF',
  c2: '#240046',
  icon: arcadeIcon(
    '#5A189A',
    '<circle cx="13" cy="12" r="4" fill="#FF7DB8"/><circle cx="25" cy="12" r="4" fill="#7FE3FF"/><circle cx="19" cy="20" r="4" fill="#FFD60A"/><path d="M8 31l8-3M30 31l-8-3" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="19" cy="27" r="2.2" fill="#E5E7EB"/>',
  ),
});

/* Pinball: real playfield art */
(() => {
  const pinball = ARC.pinball;
  if (!pinball || !(window.GameArt || {}).bg_pinball) return;
  const tablePicture = new Image();
  tablePicture.src = GameArt.bg_pinball;
})();

/*
 * Pinball: bright big ball, dimmed art with only real targets lit, missions on a centre target,
 * plunger with skill shot, visible ball save, swipe-up nudge, star multiball, big messages.
 */
(() => {
  const pinball = ARC.pinball;
  if (!pinball) return;
  const tablePicture = new Image();
  if ((window.GameArt || {}).bg_pinball) tablePicture.src = GameArt.bg_pinball;
  const gloveColor = p => {
      try {
        return wantsPink(p) ? '#FF2D87' : '#1F6BFF';
      } catch (_) {
        return '#1F6BFF';
      }
    },
    radius = 3,
    SAVE = 10;
  const missions = [
    { t: 'Hit the round bumpers 3 times', k: 'bump', n: 3, b: 2000 },
    { t: 'Hit the round target 2 times', k: 'ctr', n: 2, b: 3000 },
    { t: 'Light 2 stars', k: 'star', n: 2, b: 2500 },
    { t: 'Hit the pink side bars 4 times', k: 'sling', n: 4, b: 2000 },
    { t: 'Roll through both side lanes', k: 'lane', n: 2, b: 2500 },
    { t: 'Sink the ball in the hole', k: 'sauc', n: 1, b: 3000 },
    { t: 'Loop the ball over the top', k: 'orbit', n: 1, b: 4000 },
    { t: 'Shoot the ball up a green arrow', k: 'ramp', n: 1, b: 3000 },
  ];
  pinball.how =
    'Pull down on the plunger and let go to launch (a quick tap launches too). Hold the left or right side to raise a flipper. Swipe up to nudge. The round target in the middle shows your goal, and the pieces to hit glow white. Light all 4 stars for 2-ball multiball. Shoot the green arrows to ride a ramp.';
  pinball.rules = [
    'Highest score wins',
    'Pull down and let go to launch. Land in the green for a skill shot.',
    'Hold the left or right half to raise that flipper. Swipe up to nudge (it can never tilt).',
    'Each goal you finish gives bonus points and makes every hit worth more (points x2, x3, up to x5).',
    'Light all 4 stars for 2-ball multiball. Three balls.',
  ];

  pinball.init = function (state) {
    state.balls = 3;
    state.bs = [];
    state.ball = null;
    state.fl = { L: 0, R: 0, l: 0, r: 0 };
    state.fingers = {};
    state.stars = [0, 0, 0, 0];
    state.wait = 1;
    state.mult = 1;
    state.mi = 0;
    state.mc = 0;
    state.msg = null;
    state.pull = 0;
    state._pc = 0;
    state.saveT = -99;
    state.nudgeT = -9;
    state.ballN = 1;
    state.lane = [0, 0];
    state.ll = null;
  };
  pinball.geo = function (state) {
    const height = state.H,
      toY = f => f * height,
      seg = [],
      add = (a, b, c, d, k) => seg.push([a, b, c, d, k || 0]);
    add(7, toY(0.13), 7, toY(0.8));
    add(89.5, toY(0.13), 89.5, toY(0.8));
    for (let i = 0; i < 12; i++) {
      const a0 = Math.PI + (i * Math.PI) / 12,
        a1 = Math.PI + ((i + 1) * Math.PI) / 12;
      add(
        48.2 + 41.3 * Math.cos(a0),
        toY(0.13) + toY(0.1) * Math.sin(a0),
        48.2 + 41.3 * Math.cos(a1),
        toY(0.13) + toY(0.1) * Math.sin(a1),
      );
    }
    add(7, toY(0.8), 29, toY(0.885));
    add(89.5, toY(0.8), 71, toY(0.885));
    add(13, toY(0.585), 25, toY(0.765), 75);
    add(87, toY(0.585), 75, toY(0.765), 75);
    return {
      seg,
      fy: toY(0.885),
      bump: [
        [35, toY(0.175), 8.4],
        [65, toY(0.175), 8.4],
        [50, toY(0.268), 8.4],
      ],
      stars: [
        [19.2, toY(0.402)],
        [80.6, toY(0.402)],
        [31.5, toY(0.743)],
        [68.6, toY(0.743)],
      ],
      ctr: [50, toY(0.5), 6.5],
    };
  };
  pinball.flipSeg = function (state, side, geometry) {
    const up = side === 'L' ? state.fl.l : state.fl.r,
      px = side === 'L' ? 29 : 71,
      py = geometry.fy,
      len = 18,
      ang = 0.5 - up * 1.0,
      dir = side === 'L' ? 1 : -1;
    return [px, py, px + Math.cos(ang) * len * dir, py + Math.sin(ang) * len];
  };
  pinball.hud = state => `ball ${Math.min(3, state.ballN)} of 3`;
  const say = (state, txt, sub, col) => {
    state.msg = { txt, sub: sub || '', t: state.t, col: col || '#FFD400' };
  };
  const mis = (state, k, G0) => {
    const mission = missions[state.mi % missions.length];
    if (mission.k !== k) return;
    state.mc++;
    if (state.mc >= mission.n) {
      const b = mission.b * state.mult;
      state.score += b;
      state.mult = Math.min(5, state.mult + 1);
      say(state, 'Goal done!', `+${b.toLocaleString()} · points now x${state.mult}`);
      state.mi++;
      state.mc = 0;
      state.mT = state._pc;
      hitFeel('win');
      playEffect('note', { pitch: 1.6 });
    }
  };
  const launch = (state, pw) => {
    const height = state.H;
    state.wait = 0;
    state.postT = state._pc;
    state.saveT = state.saveUsed ? -99 : state._pc;
    const skill = pw >= 0.68 && pw <= 0.86;
    state.bs.push({ x: 80, y: height * 0.095, vx: -(70 + pw * 80), vy: 12, tr: [] });
    if (skill) {
      state.score += 5000 * state.mult;
      say(state, 'Skill shot!', '+' + (5000 * state.mult).toLocaleString());
    }
    playEffect('boing');
  };
  // each flipper stays up while a finger holds its side
  const raise = state => {
    const held = Object.values(state.fingers).filter(finger => !finger.n);
    for (const side of ['L', 'R']) state.fl[side] = held.some(finger => finger.side === side) ? 1 : 0;
  };
  pinball.down = function (state, p) {
    if (state.wait) {
      // a tap meant for the flippers as the ball goes out does not launch the next one
      if (!state.pull && state._pc - (state.outT ?? -9) > 0.4) state.pull = { y0: p.y, k: 0, id: p.id };
      return;
    }
    state.fingers[p.id] = { x: p.x, y: p.y, t: state.t, n: 0, side: p.x < 50 ? 'L' : 'R' };
    raise(state);
    playEffect('clack', { vol: 0.5 });
  };
  pinball.move = function (state, p) {
    if (state.pull) {
      if (state.pull.id === p.id) state.pull.k = Math.max(0, Math.min(1, (p.y - state.pull.y0) / (state.H * 0.22)));
      return;
    }
    const T = state.fingers[p.id];
    if (T && !T.n && T.y - p.y > state.H * 0.07 && state.t - T.t < 0.35 && state.t - state.nudgeT > 0.8) {
      T.n = 1;
      state.nudgeT = state.t;
      raise(state);
      for (const ball of state.bs)
        if (ball.y > state.H * 0.55) {
          ball.vy -= 60;
          ball.vx += (state.rnd() - 0.5) * 24;
        }
      arcPop(state, 'Nudge!', 50, state.H * 0.9, '#FFFFFF');
      hitFeel('light');
    }
  };
  pinball.up = function (state, p) {
    delete state.fingers[p.id];
    raise(state);
    if (state.pull && state.pull.id === p.id) {
      const k = state.pull.k;
      state.pull = 0;
      if (state.wait) launch(state, k < 0.08 ? 0.55 : k);
    }
  };
  pinball.step = function (state, dt) {
    state._pc += dt;
    // a goal never blocks the table: after 45 s of play it swaps for the next one
    if (!state.wait && state.bs.length) {
      if (state.mT == null) state.mT = state._pc;
      if (state._pc - state.mT > 45) {
        state.mi++;
        state.mc = 0;
        state.mT = state._pc;
        say(state, 'New goal', missions[state.mi % missions.length].t, '#7FE3FF');
      }
    }
    const geometry = this.geo(state),
      height = state.H;
    for (const k of ['L', 'R']) {
      const key = k === 'L' ? 'l' : 'r',
        tgt = state.fl[k] ? 1 : 0,
        prev = state.fl[key];
      state.fl[key] = tgt > prev ? Math.min(1, prev + dt * 14) : Math.max(0, prev - dt * 8);
      state.fl['w' + k] = (state.fl[key] - prev) / dt;
    }
    const n = 8,
      h = dt / n;
    for (const ball of state.bs) {
      if (ball.ramp > 0) {
        ball.ramp -= dt;
        if (ball.ramp <= 0) {
          ball.x = ball.rk ? 87 : 12;
          ball.y = height * 0.16;
          ball.vx = 0;
          ball.vy = 55;
          ball.cool = 0.6;
          ball.tr = [];
          playEffect('note', { pitch: 1.5 });
        }
        continue;
      }
      if (ball.hold > 0) {
        ball.hold -= dt;
        ball.x = 50;
        ball.y = height * 0.36;
        ball.vx = 0;
        ball.vy = 0;
        if (ball.hold <= 0) {
          ball.vx = (state.rnd() - 0.5) * 70;
          ball.vy = 75;
          ball.cool = 0.9;
          playEffect('boing', { pitch: 0.8 });
        }
        continue;
      }
      if (ball.cool > 0) ball.cool -= dt;
      for (let i = 0; i < n; i++) {
        ball.vy += 110 * h;
        ball.x += ball.vx * h;
        ball.y += ball.vy * h;
        for (const s of geometry.seg) {
          const c = flipperHit(ball, s, radius);
          if (!c) continue;
          ball.x += c.nx * c.pen;
          ball.y += c.ny * c.pen;
          const vn = ball.vx * c.nx + ball.vy * c.ny;
          if (vn < 0) {
            ball.vx -= 1.7 * vn * c.nx;
            ball.vy -= 1.7 * vn * c.ny;
            if (s[4]) {
              ball.vx += c.nx * s[4];
              ball.vy += c.ny * s[4];
              state.score += 10 * state.mult;
              state.hitS = { s, t: state.t };
              mis(state, 'sling');
              playEffect('boing', { pitch: 1.4, vol: 0.4 });
            }
          }
        }
        for (const k of ['L', 'R']) {
          const s = this.flipSeg(state, k, geometry),
            c = flipperHit(ball, s, radius + 0.8);
          if (!c) continue;
          ball.x += c.nx * c.pen;
          ball.y += c.ny * c.pen;
          const w = state.fl['w' + k] || 0,
            arm = c.t * 18,
            surf = w > 0 ? w * arm * 0.55 : 0;
          const vn = ball.vx * c.nx + ball.vy * c.ny;
          if (vn < surf) {
            const add = surf - vn;
            ball.vx += c.nx * add * 1.15;
            ball.vy += c.ny * add * 1.15;
          }
        }
        for (const [x, y, r] of geometry.bump) {
          const dx = ball.x - x,
            dy = ball.y - y,
            distance = Math.hypot(dx, dy);
          if (distance < r + radius) {
            const nx = dx / distance,
              ny = dy / distance;
            ball.x = x + nx * (r + radius);
            ball.y = y + ny * (r + radius);
            const speed = Math.max(85, Math.hypot(ball.vx, ball.vy));
            ball.vx = nx * speed;
            ball.vy = ny * speed;
            if (!state.hitB || state.hitB.x !== x || state.t - state.hitB.t > 0.1) {
              state.score += 100 * state.mult;
              mis(state, 'bump');
              playEffect('boing', { pitch: 1.1 });
              hitFeel('light');
            }
            state.hitB = { x, y, t: state.t };
          }
        }
        {
          const [x, y, r] = geometry.ctr,
            dx = ball.x - x,
            dy = ball.y - y,
            distance = Math.hypot(dx, dy);
          if (distance < r + radius) {
            const nx = dx / distance,
              ny = dy / distance;
            ball.x = x + nx * (r + radius);
            ball.y = y + ny * (r + radius);
            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              ball.vx -= 1.8 * vn * nx;
              ball.vy -= 1.8 * vn * ny;
            }
            if (state.t - (state.hitC || -9) > 0.25) {
              state.hitC = state.t;
              state.score += 500 * state.mult;
              mis(state, 'ctr');
              playEffect('note', { pitch: 1.3 });
              hitFeel('light');
            }
          }
        }
        geometry.stars.forEach(([x, y], k) => {
          if (!state.stars[k] && Math.hypot(ball.x - x, ball.y - y) < 5.5) {
            state.stars[k] = 1;
            state.score += 250 * state.mult;
            mis(state, 'star');
            playEffect('note', { pitch: 1 + k * 0.25 });
            if (state.stars.every(Boolean)) {
              state.score += 1000 * state.mult;
              state.stars = [0, 0, 0, 0];
              if (state.bs.length < 2) {
                state.bs.push({ x: 50, y: height * 0.08, vx: (state.rnd() - 0.5) * 40, vy: 20, tr: [] });
                state.saveT = state._pc;
                say(state, 'Multiball!', '2 balls · +' + (1000 * state.mult).toLocaleString());
              } else say(state, 'All stars!', '+' + (1000 * state.mult).toLocaleString());
              hitFeel('win');
            }
          }
        });
        /* side lanes from the art: roll through to light the lamp, both lamps = bonus; left then right over the top = orbit */
        for (const k of [0, 1]) {
          const inz = (k ? ball.x > 81 : ball.x < 17) && ball.y > height * 0.17 && ball.y < height * 0.33;
          if (inz && !ball['in' + k]) {
            if (!state.lane[k]) {
              state.lane[k] = 1;
              state.score += 300 * state.mult;
              mis(state, 'lane');
              playEffect('note', { pitch: 1.2 + k * 0.2 });
            }
            if (state.ll && state.ll.k !== k && state.ll.top && state._pc - state.ll.t < 3) {
              state.score += 1500 * state.mult;
              say(state, 'Orbit!', '+' + (1500 * state.mult).toLocaleString());
              mis(state, 'orbit');
              state.ll = null;
              hitFeel('win');
            } else state.ll = { k, t: state._pc, top: 0 };
            if (state.lane[0] && state.lane[1]) {
              state.lane = [0, 0];
              state.score += 1000 * state.mult;
              say(state, 'Both lanes!', '+' + (1000 * state.mult).toLocaleString());
            }
          }
          ball['in' + k] = inz;
        }
        if (state.ll && ball.y < height * 0.16) state.ll.top = 1;
        /* center post: rises between the flippers for 8 s after each launch so a launch can't drain straight down the middle */
        if (state._pc - (state.postT == null ? -99 : state.postT) < 8) {
          const px = 50,
            py = geometry.fy + 8.6,
            dx = ball.x - px,
            dy = ball.y - py,
            distance = Math.hypot(dx, dy);
          if (distance < 1.8 + radius) {
            const nx = dx / distance,
              ny = dy / distance;
            ball.x = px + nx * (1.8 + radius);
            ball.y = py + ny * (1.8 + radius);
            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              ball.vx -= 1.6 * vn * nx;
              ball.vy -= 1.6 * vn * ny;
            }
          }
        }
        /* metal ramps from the art: shoot a ball up into a rail mouth */
        if (!(ball.cool > 0) && ball.vy < -25)
          for (const k of [0, 1]) {
            const mx = k ? 76 : 24;
            if (Math.hypot(ball.x - mx, ball.y - height * 0.37) < 3.6) {
              ball.ramp = 0.8;
              ball.rk = k;
              state.score += 1200 * state.mult;
              say(state, 'Ramp!', '+' + (1200 * state.mult).toLocaleString(), '#9DFF7A');
              mis(state, 'ramp');
              playEffect('whoosh', { vol: 0.5 });
              hitFeel('light');
              break;
            }
          }
        if (ball.ramp > 0) break;
        if (!(ball.cool > 0) && Math.hypot(ball.x - 50, ball.y - height * 0.36) < 3.4) {
          ball.hold = 0.75;
          state.score += 750 * state.mult;
          say(state, 'In the hole!', '+' + (750 * state.mult).toLocaleString(), '#FF8A7A');
          mis(state, 'sauc');
          playEffect('thunk', { pitch: 1.1 });
          hitFeel('light');
          break;
        }
        const speed = Math.hypot(ball.vx, ball.vy);
        if (speed > 230) {
          ball.vx *= 230 / speed;
          ball.vy *= 230 / speed;
        }
      }
      ball.tr.push([ball.x, ball.y]);
      if (ball.tr.length > 7) ball.tr.shift();
    }
    const gone = state.bs.filter(b => b.y > height + 6);
    if (gone.length) {
      state.bs = state.bs.filter(b => b.y <= height + 6);
      if (!state.bs.length) {
        state.outT = state._pc;
        if (state._pc - state.saveT < SAVE) {
          state.wait = 1;
          state.saveUsed = 1;
          say(state, 'Ball saved', 'Launch again', '#7FE3FF');
          playEffect('note', { pitch: 1.4 });
        } else {
          state.balls--;
          state.mult = 1;
          state.saveUsed = 0;
          playEffect('thunk', { pitch: 0.6 });
          if (state.balls <= 0) {
            state.over = true;
            arcSign(state, 'Last ball gone!', `${state.score.toLocaleString()} points`, { rank: 4, ms: 2000, y: 0.62 });
          } else {
            state.ballN++;
            state.wait = 1;
            say(state, 'Ball lost', state.balls + ' left', '#FFFFFF');
          }
        }
      }
    }
    state.ball = state.bs[0] || null;
  };
  const glow = (ctx, x, y, r, col, a) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, col);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const starPath = (ctx, x, y, r) => {
    ctx.beginPath();
    for (let j = 0; j < 10; j++) {
      const rr = j % 2 ? r * 0.45 : r,
        a = -Math.PI / 2 + (j * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  };
  const spr = (q, d, w) => (q < 0 || q > d * 6 ? 0 : Math.exp(-q / d) * Math.cos(q * w));

  /*
   * Pinball: a drawn space table whose walls, bars and ramps are where the ball really hits them;
   * tubes you can see the ball ride. Same rules.
   */
  {
    let B84 = null,
      bk = '';
    const PK = '#F2559A';
    const tube = k => {
        const m = k ? x => 98.5 - x : x => x;
        return [
          [m(24), 0.37],
          [m(27), 0.27],
          [m(13), 0.27],
          [m(12), 0.165],
        ];
      },
      tpt = (k, u, height) => {
        const q = tube(k),
          v = 1 - u,
          a = v * v * v,
          b = 3 * v * v * u,
          c = 3 * v * u * u,
          d = u * u * u;
        return [
          q[0][0] * a + q[1][0] * b + q[2][0] * c + q[3][0] * d,
          (q[0][1] * a + q[1][1] * b + q[2][1] * c + q[3][1] * d) * height,
        ];
      };
    const field = (ctx, H, o) => {
      o = o || 0;
      ctx.beginPath();
      ctx.moveTo(7 - o, H * 0.8 + o * 0.5);
      ctx.lineTo(7 - o, H * 0.13);
      ctx.ellipse(48.25, H * 0.13, 41.25 + o, H * 0.1 + o, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(89.5 + o, H * 0.8 + o * 0.5);
      ctx.lineTo(71 + o * 0.3, H * 0.885 + o);
      ctx.lineTo(71 + o * 0.3, H + 4);
      ctx.lineTo(29 - o * 0.3, H + 4);
      ctx.lineTo(29 - o * 0.3, H * 0.885 + o);
      ctx.closePath();
    };
    const orb = (ctx, x, y, r, A, Bc) => {
      const gradient = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
      gradient.addColorStop(0, A);
      gradient.addColorStop(1, Bc);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    };
    const table = tableHeight => {
      const k = ARS.k * ARS.dpr,
        id = tableHeight.toFixed(1) + '|' + k.toFixed(2);
      if (B84 && bk === id) return B84;
      bk = id;
      B84 = document.createElement('canvas');
      B84.width = Math.ceil(100 * k);
      B84.height = Math.ceil(tableHeight * k);
      const ctx = B84.getContext('2d');
      ctx.setTransform(k, 0, 0, k, 0, 0);
      let gradient = ctx.createLinearGradient(0, 0, 100, tableHeight);
      gradient.addColorStop(0, '#FFB3D2');
      gradient.addColorStop(0.5, '#F47BAE');
      gradient.addColorStop(1, '#D9508F');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, tableHeight);
      // the launch lane on the right
      ctx.fillStyle = '#8E2F68';
      ctx.beginPath();
      ctx.roundRect(91, tableHeight * 0.06, 7.2, tableHeight * 0.92, 3.6);
      ctx.fill();
      ctx.fillStyle = '#4A2C84';
      ctx.beginPath();
      ctx.roundRect(91.7, tableHeight * 0.064, 5.8, tableHeight * 0.912, 2.9);
      ctx.fill();
      ctx.save();
      ctx.shadowColor = 'rgba(90,10,60,.55)';
      ctx.shadowBlur = 3 * k;
      field(ctx, tableHeight, 1.6);
      ctx.fillStyle = '#FFE3EF';
      ctx.fill();
      ctx.restore();
      field(ctx, tableHeight);
      ctx.save();
      ctx.clip();
      gradient = ctx.createLinearGradient(0, 0, 0, tableHeight);
      gradient.addColorStop(0, '#2B2A7A');
      gradient.addColorStop(0.45, '#4B3AA6');
      gradient.addColorStop(0.78, '#7A4BC0');
      gradient.addColorStop(1, '#B45FC0');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, tableHeight);
      for (const [x, y, r, q] of [
        [22, 0.52, 26, 'rgba(255,120,190,.20)'],
        [78, 0.3, 24, 'rgba(90,190,255,.20)'],
        [60, 0.68, 30, 'rgba(255,150,120,.16)'],
        [30, 0.2, 20, 'rgba(160,110,255,.25)'],
      ]) {
        gradient = ctx.createRadialGradient(x, y * tableHeight, 0, x, y * tableHeight, r);
        gradient.addColorStop(0, q);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 100, tableHeight);
      }
      for (let i = 0; i < 70; i++) {
        ctx.globalAlpha = 0.25 + ((i * 37) % 60) / 100;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc((i * 47.3) % 100, (((i * 83.7) % 100) / 100) * tableHeight, 0.22 + (i % 4) * 0.13, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      /* planets: one with a ring, a big one at the bottom that the ball rolls over */
      orb(ctx, 50, tableHeight * 1.02, 30, '#FFC7A3', '#E3719F');
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      for (const [x, y, r] of [
        [38, 0.955, 3.2],
        [59, 0.94, 4],
        [49, 0.985, 2.4],
        [67, 0.985, 2.6],
      ]) {
        ctx.beginPath();
        ctx.arc(x, y * tableHeight, r, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 0.42;
      ctx.save();
      ctx.translate(73, tableHeight * 0.655);
      ctx.rotate(-0.4);
      const ring = (a, b) => {
        ctx.strokeStyle = '#FFD3E6';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10.4, 3, 0, a, b);
        ctx.stroke();
      };
      ring(Math.PI, Math.PI * 2);
      orb(ctx, 0, 0, 6, '#BFE9FF', '#4C8BE6');
      ring(0, Math.PI);
      ctx.restore();
      orb(ctx, 27, tableHeight * 0.485, 4, '#E2D2FF', '#8C67DA');
      orb(ctx, 38.5, tableHeight * 0.62, 2.4, '#C6FFE4', '#3FB08A');
      ctx.globalAlpha = 1;
      // rays from the centre target
      ctx.save();
      ctx.translate(50, tableHeight * 0.5);
      for (let i = 0; i < 16; i++) {
        ctx.rotate(Math.PI / 8);
        ctx.fillStyle = 'rgba(255,255,255,.05)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-3.4, -26);
        ctx.lineTo(3.4, -26);
        ctx.fill();
      }
      ctx.restore();
      /* side lanes and the glass tubes above them */
      for (const q of [0, 1]) {
        const x = q ? 86.5 : 12;
        ctx.fillStyle = 'rgba(255,255,255,.10)';
        ctx.beginPath();
        ctx.roundRect(x - 3.6, tableHeight * 0.175, 7.2, tableHeight * 0.155, 3.6);
        ctx.fill();
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = 'rgba(255,255,255,.3)';
          ctx.beginPath();
          const y = tableHeight * (0.235 + i * 0.028);
          ctx.moveTo(x - 1.8, y + 1.2);
          ctx.lineTo(x, y - 1.2);
          ctx.lineTo(x + 1.8, y + 1.2);
          ctx.lineTo(x, y + 0.3);
          ctx.fill();
        }
      }
      /* painted wedges behind the side bars */
      for (const q of [0, 1]) {
        const m = x => (q ? 100 - x : x);
        gradient = ctx.createLinearGradient(m(7), 0, m(26), 0);
        gradient.addColorStop(0, 'rgba(255,111,168,.12)');
        gradient.addColorStop(1, 'rgba(255,111,168,.75)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(m(13), tableHeight * 0.585);
        ctx.lineTo(m(25), tableHeight * 0.765);
        ctx.lineTo(m(14.6), tableHeight * 0.728);
        ctx.quadraticCurveTo(m(12.6), tableHeight * 0.72, m(12.6), tableHeight * 0.7);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      /* rails */
      const rail = f => {
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#A8326F';
        ctx.lineWidth = 2.6;
        f();
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        f();
        ctx.stroke();
        ctx.strokeStyle = '#FFC1DA';
        ctx.lineWidth = 0.5;
        f();
        ctx.stroke();
      };
      rail(() => {
        ctx.beginPath();
        ctx.moveTo(29, tableHeight * 0.885 + 1.2);
        ctx.lineTo(6.2, tableHeight * 0.8 + 1);
        ctx.lineTo(6.2, tableHeight * 0.13);
        ctx.ellipse(48.25, tableHeight * 0.13, 42, tableHeight * 0.1 + 0.8, 0, Math.PI, Math.PI * 2);
        ctx.lineTo(90.3, tableHeight * 0.8 + 1);
        ctx.lineTo(71, tableHeight * 0.885 + 1.2);
      });
      /* apron under the flippers */
      for (const q of [0, 1]) {
        const m = x => (q ? 100 - x : x);
        ctx.fillStyle = '#FF8FBE';
        ctx.beginPath();
        ctx.moveTo(m(q ? 10.6 : 5.4), tableHeight * 0.81);
        ctx.lineTo(m(28.6), tableHeight * 0.885 + 2.4);
        ctx.lineTo(m(28.6), tableHeight + 2);
        ctx.lineTo(m(q ? 10.6 : 5.4), tableHeight + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        starPath(ctx, m(q ? 20 : 17), tableHeight * 0.945, 5);
        ctx.fill();
      }
      return B84;
    };
    const say84 = (ctx, t, x, y, s, col, bg) => {
      ctx.save();
      ctx.font = golfFont(s, 600);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const textWidth = Math.min(92, ctx.measureText(t).width + s * 1.5);
      ctx.fillStyle = bg || '#fff';
      ctx.beginPath();
      ctx.roundRect(x - textWidth / 2, y - s * 0.95, textWidth, s * 1.9, s * 0.95);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.fillText(t, x, y + s * 0.08, 86);
      ctx.restore();
    };
    const post = (ctx, x, y) => {
      ctx.fillStyle = 'rgba(30,10,70,.4)';
      ctx.beginPath();
      ctx.arc(x + 0.5, y + 0.9, 2.1, 0, 7);
      ctx.fill();
      orb(ctx, x, y, 1.9, '#fff', '#F7A5C8');
    };
    const D84 = (ctx, state, t) => {
      const geometry = pinball.geo(state),
        height = state.H,
        T = state.t,
        reducedMotion = LESS_MOTION,
        col = gloveColor(me),
        mission = missions[state.mi % missions.length],
        pulse = reducedMotion ? 0.6 : 0.5 + 0.5 * Math.sin(t / 180);
      ctx.drawImage(table(height), 0, 0, 100, height);
      const L = state.msg && T - state.msg.t < 1.6;
      /* little lamps run round the arch, faster when something good happens */
      for (let i = 0; i < 17; i++) {
        const a = Math.PI + ((i + 0.5) * Math.PI) / 17,
          x = 48.25 + 38.4 * Math.cos(a),
          y = height * 0.13 + (height * 0.1 - 2.4) * Math.sin(a),
          on = reducedMotion ? i % 2 : Math.floor(T * (L ? 14 : 3.4)) % 3 === i % 3;
        ctx.fillStyle = on ? '#FFF1B8' : 'rgba(255,255,255,.25)';
        if (on) glow(ctx, x, y, 2.4, 'rgba(255,230,150,1)', 0.6);
        ctx.beginPath();
        ctx.arc(x, y, 0.75, 0, 7);
        ctx.fill();
      }
      /* white halo on what the goal asks for */
      ctx.save();
      ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.6 * pulse})`;
      ctx.lineWidth = 1 + pulse * 0.8;
      ctx.lineCap = 'round';
      const halo = (x, y, r) => {
        ctx.beginPath();
        ctx.arc(x, y, r + pulse * 1.2, 0, 7);
        ctx.stroke();
      };
      if (mission.k === 'bump') geometry.bump.forEach(q => halo(q[0], q[1], q[2] + 1.6));
      if (mission.k === 'ctr') halo(geometry.ctr[0], geometry.ctr[1], geometry.ctr[2] + 1.6);
      if (mission.k === 'star')
        geometry.stars.forEach(([x, y], k) => {
          if (!state.stars[k]) halo(x, y, 5.6);
        });
      if (mission.k === 'ramp') [24, 74.5].forEach(x => halo(x, height * 0.37, 4.4));
      if (mission.k === 'sauc') halo(50, height * 0.36, 4.6);
      if (mission.k === 'lane')
        [12, 86.5].forEach((x, k) => {
          if (!state.lane[k]) {
            ctx.beginPath();
            ctx.roundRect(x - 4, height * 0.17, 8, height * 0.165, 4);
            ctx.stroke();
          }
        });
      if (mission.k === 'orbit') {
        ctx.beginPath();
        ctx.ellipse(48.25, height * 0.13, 34.5, height * 0.1 - 6, 0, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
      }
      ctx.restore();
      // saucer
      {
        const hold = state.bs.some(b => b.hold > 0);
        glow(ctx, 50, height * 0.36, 6.5, 'rgba(255,111,168,1)', hold ? 1 : 0.45);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(50, height * 0.36, 3.9, 0, 7);
        ctx.fill();
        const gradient = ctx.createRadialGradient(50, height * 0.36 + 1, 0.3, 50, height * 0.36, 3.1);
        gradient.addColorStop(0, '#6B2B7E');
        gradient.addColorStop(1, '#2A1550');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(50, height * 0.36, 3.1, 0, 7);
        ctx.fill();
      }
      // ramp mouths
      [0, 1].forEach(k => {
        const [x, y] = tpt(k, 0, height),
          on = state.bs.some(b => b.ramp > 0 && !!b.rk === !!k);
        glow(ctx, x, y, 6, 'rgba(120,255,170,1)', on ? 1 : 0.3 + 0.2 * pulse);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y + 0.2, 3.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#22A866';
        ctx.beginPath();
        ctx.moveTo(x, y - 2.4);
        ctx.lineTo(x + 2.1, y + 0.2);
        ctx.lineTo(x + 0.8, y + 0.2);
        ctx.lineTo(x + 0.8, y + 2.3);
        ctx.lineTo(x - 0.8, y + 2.3);
        ctx.lineTo(x - 0.8, y + 0.2);
        ctx.lineTo(x - 2.1, y + 0.2);
        ctx.closePath();
        ctx.fill();
      });
      // lane lamps
      [
        [12, height * 0.19],
        [86.5, height * 0.19],
      ].forEach(([x, y], k) => {
        const on = state.lane[k];
        if (on) glow(ctx, x, y, 7, 'rgba(255,220,120,1)', 0.9);
        orb(ctx, x, y, 2.3, on ? '#fff' : '#8E7CCB', on ? '#FFC93C' : '#55429C');
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });
      // stars
      geometry.stars.forEach(([x, y], k) => {
        const star = state.stars[k];
        if (star) glow(ctx, x, y, 8.5, 'rgba(255,220,110,1)', 0.9);
        ctx.save();
        ctx.lineJoin = 'round';
        starPath(ctx, x, y + 0.5, 4.1);
        ctx.fillStyle = 'rgba(30,10,70,.35)';
        ctx.fill();
        starPath(ctx, x, y, 4.1);
        ctx.fillStyle = star ? '#FFCF3F' : '#6A55B4';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
        ctx.restore();
      });
      // bumpers
      geometry.bump.forEach(([x, y, r0], k) => {
        const bq = state.hitB && state.hitB.x === x && state.hitB.y === y ? T - state.hitB.t : 9,
          hit = bq < 0.18,
          r = r0 * (1 + 0.17 * spr(bq, 0.1, 34)),
          C = [
            ['#FF9CC5', '#E0317D'],
            ['#8FDBFF', '#2C86E8'],
            ['#C9A8FF', '#7A48DC'],
          ][k];
        if (bq < 0.36) {
          const u = bq / 0.36,
            eased = 1 - (1 - u) * (1 - u);
          ctx.save();
          ctx.globalAlpha = 1 - u;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.6 * (1 - u) + 0.3;
          ctx.beginPath();
          ctx.arc(x, y, r0 + 1 + eased * 7, 0, 7);
          ctx.stroke();
          ctx.fillStyle = '#FFF1B8';
          for (let a = 0; a < 7; a++) {
            const an = a * 0.898 + x;
            ctx.beginPath();
            ctx.arc(
              x + Math.cos(an) * (r0 + 2 + eased * 9),
              y + Math.sin(an) * (r0 + 2 + eased * 9),
              0.95 * (1 - u) + 0.2,
              0,
              7,
            );
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(20,8,60,.4)';
        ctx.beginPath();
        ctx.arc(x + 0.8, y + 2, r, 0, 7);
        ctx.fill();
        if (hit) glow(ctx, x, y, r * 1.8, 'rgba(255,255,255,1)', 0.8);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
        orb(ctx, x, y - 0.5, r * 0.8, hit ? '#fff' : C[0], C[1]);
        ctx.fillStyle = '#fff';
        ctx.save();
        ctx.lineJoin = 'round';
        starPath(ctx, x, y - 0.4, r * 0.42);
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath();
        ctx.ellipse(x - r * 0.34, y - r * 0.5, r * 0.24, r * 0.11, -0.6, 0, 7);
        ctx.fill();
      });
      // side bars
      geometry.seg.forEach(s => {
        if (!s[4]) return;
        const me1 = state.hitS && state.hitS.s[0] === s[0],
          hit = me1 && T - state.hitS.t < 0.15,
          bd = me1 ? spr(T - state.hitS.t, 0.09, 36) * 4.2 : 0,
          sx = s[0] < 50 ? 1 : -1,
          goal = mission.k === 'sling';
        ctx.lineCap = 'round';
        for (const [w, q] of [
          [goal ? 4.6 + pulse * 1.6 : 3.6, goal ? '#fff' : '#A8326F'],
          [2.4, hit ? '#fff' : '#FF6FA8'],
        ]) {
          ctx.strokeStyle = q;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(s[0], s[1]);
          ctx.quadraticCurveTo((s[0] + s[2]) / 2 + bd * sx, (s[1] + s[3]) / 2 - Math.abs(bd) * 0.4, s[2], s[3]);
          ctx.stroke();
        }
        post(ctx, s[0], s[1]);
        post(ctx, s[2], s[3]);
      });
      // centre target and goal
      {
        const [x, y, r0] = geometry.ctr,
          cq = T - (state.hitC == null ? -9 : state.hitC),
          hit = cq < 0.2,
          r = r0 * (1 + 0.14 * spr(cq, 0.11, 30));
        glow(ctx, x, y, r * 2.1, 'rgba(140,220,255,1)', hit ? 1 : 0.4);
        ctx.fillStyle = 'rgba(20,8,60,.4)';
        ctx.beginPath();
        ctx.arc(x + 0.6, y + 1.5, r, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#E3E5F4';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(x, y, r - 1.3, 0, 7);
        ctx.stroke();
        ctx.strokeStyle = '#2C86E8';
        ctx.lineCap = 'round';
        if (state.mc) {
          ctx.beginPath();
          ctx.arc(x, y, r - 1.3, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * state.mc) / mission.n);
          ctx.stroke();
        }
        ctx.font = golfFont(3.7, 600);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#2A2D3A';
        ctx.fillText(`${state.mc}/${mission.n}`, x, y + 0.3);
        say84(ctx, mission.t, 50, y + r0 + 4.8, 3.1, '#2A2D3A', 'rgba(255,255,255,.94)');
      }
      // post between the flippers
      if (state._pc - (state.postT == null ? -99 : state.postT) < 8 && !state.wait) {
        const py = geometry.fy + 8.6;
        ctx.save();
        ctx.globalAlpha = Math.min(1, (8 - (state._pc - state.postT)) * 2);
        glow(ctx, 50, py, 4, 'rgba(127,227,255,1)', 0.7);
        post(ctx, 50, py);
        ctx.restore();
      }
      // flippers
      for (const k of ['L', 'R']) {
        const flipper = pinball.flipSeg(state, k, geometry),
          dx = flipper[2] - flipper[0],
          dy = flipper[3] - flipper[1],
          distance = Math.hypot(dx, dy),
          shape = (o, e) => {
            ctx.beginPath();
            ctx.moveTo(0, -3.3 + e + o);
            ctx.lineTo(distance, -1.7 + e * 0.6 + o);
            ctx.arc(distance, o, 1.7 - e * 0.6, -Math.PI / 2, Math.PI / 2);
            ctx.lineTo(0, 3.3 - e + o);
            ctx.arc(0, o, 3.3 - e, Math.PI / 2, -Math.PI / 2);
            ctx.closePath();
          };
        ctx.save();
        ctx.translate(flipper[0], flipper[1] + 1.5);
        ctx.rotate(Math.atan2(dy, dx));
        shape(0, 0);
        ctx.fillStyle = 'rgba(20,8,60,.4)';
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(flipper[0], flipper[1]);
        ctx.rotate(Math.atan2(dy, dx));
        shape(0, 0);
        ctx.fillStyle = '#fff';
        ctx.fill();
        shape(0, 0.95);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath();
        ctx.roundRect(1, k === 'L' ? -1.6 : 0.6, distance - 3, 1, 0.5);
        ctx.fill();
        orb(ctx, 0, 0, 1.5, '#fff', '#D9DDEE');
        ctx.restore();
      }
      // plunger
      {
        const k = state.wait && state.pull ? state.pull.k : 0,
          lx = 94.6,
          top = height * 0.53,
          bot = height * 0.93,
          py = top + 4 + (bot - top) * 0.3 * k;
        if (state.wait) {
          ctx.fillStyle = 'rgba(255,255,255,.2)';
          ctx.beginPath();
          ctx.roundRect(lx - 1.6, height * 0.7, 3.2, bot - height * 0.7, 1.6);
          ctx.fill();
          ctx.fillStyle = '#43D08A';
          ctx.beginPath();
          ctx.roundRect(lx - 1.6, height * 0.7 + (bot - height * 0.7) * 0.14, 3.2, (bot - height * 0.7) * 0.18, 1.2);
          ctx.fill();
          const f = (bot - height * 0.7) * k;
          if (f > 1.5) {
            ctx.fillStyle = 'rgba(255,111,168,.95)';
            ctx.beginPath();
            ctx.roundRect(lx - 0.9, bot - f, 1.8, f, 0.9);
            ctx.fill();
          }
          ctx.strokeStyle = '#E9ECF8';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          const y1 = height * 0.69;
          for (let i = 0; i <= 16; i++) {
            const y = py + 1 + ((y1 - py - 1) * i) / 16;
            ctx.lineTo(lx + (i % 2 ? 1.5 : -1.5), y);
          }
          ctx.stroke();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.roundRect(lx - 2.3, py - 0.4, 4.6, 1.7, 0.8);
          ctx.fill();
          const bx = lx + (k > 0.05 ? Math.sin(t / 17) * k * 0.35 : 0);
          orb(ctx, bx, py - 3.5, radius * 0.95, '#fff', '#A7AFC8');
          const show = !state.pull;
          if (show) {
            const y = height * 0.64;
            say84(ctx, handWords('Pull down, let go', 'Hold space, let go'), 46, y, 3.9, '#fff', PK);
            if (state.ballN === 1 && !state.score)
              say84(
                ctx,
                handWords('Then tap left or right to flip', 'Then flip with ← and →'),
                46,
                y + 7.8,
                3.1,
                '#2A2D3A',
              );
            const q = reducedMotion ? 0 : (t / 900) % 1;
            ctx.save();
            ctx.globalAlpha = 1 - q * q;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            const ay = height * 0.575 + q * 11;
            ctx.beginPath();
            ctx.moveTo(lx, ay);
            ctx.lineTo(lx, ay + 8);
            ctx.moveTo(lx - 2.3, ay + 5.4);
            ctx.lineTo(lx, ay + 8);
            ctx.lineTo(lx + 2.3, ay + 5.4);
            for (const [width, color] of [
              [2.6, '#C22A72'],
              [1.2, '#fff'],
            ]) {
              ctx.lineWidth = width;
              ctx.strokeStyle = color;
              ctx.stroke();
            }
            ctx.restore();
          } else
            say84(
              ctx,
              k >= 0.68 && k <= 0.86
                ? 'Perfect, let go!'
                : k > 0.86
                  ? 'Too far'
                  : handWords('Pull to the green', 'Hold until the green'),
              46,
              height * 0.64,
              3.9,
              k >= 0.68 && k <= 0.86 ? '#fff' : '#2A2D3A',
              k >= 0.68 && k <= 0.86 ? '#22A866' : '#fff',
            );
        }
        const lq = state._pc - (state.postT == null ? -9 : state.postT);
        if (!state.wait && lq >= 0 && lq < 0.24) {
          const u = lq / 0.24,
            y1 = height * 0.5 - height * 0.4 * u;
          ctx.save();
          ctx.globalAlpha = 1 - u * 0.8;
          const gradient = ctx.createLinearGradient(0, y1, 0, y1 + height * 0.24);
          gradient.addColorStop(0, 'rgba(255,255,255,.95)');
          gradient.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(lx - radius * 0.8, y1, radius * 1.6, height * 0.24, radius * 0.8);
          ctx.fill();
          ctx.restore();
        }
      }
      // balls
      for (const ballNow of state.bs) {
        if (ballNow.ramp > 0) continue;
        ballNow.tr.forEach(([x, y], i) => {
          ctx.fillStyle = `rgba(255,255,255,${((i + 1) / ballNow.tr.length) * 0.26})`;
          ctx.beginPath();
          ctx.arc(x, y, radius * (0.5 + (i / ballNow.tr.length) * 0.5), 0, 7);
          ctx.fill();
        });
        ctx.fillStyle = 'rgba(20,8,60,.45)';
        ctx.beginPath();
        ctx.ellipse(ballNow.x + 1, ballNow.y + 1.6, radius * 1.02, radius * 0.85, 0, 0, 7);
        ctx.fill();
        ball(ctx, ballNow.x, ballNow.y, radius);
      }
      /* glass tubes over the lanes, with the ball inside when it rides one */
      [0, 1].forEach(k => {
        const p = () => {
          ctx.beginPath();
          for (let i = 1; i <= 14; i++) {
            const q = tpt(k, (i / 14) * 0.96 + 0.02, height);
            i === 1 ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]);
          }
        };
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const on = state.bs.find(b => b.ramp > 0 && !!b.rk === !!k);
        p();
        ctx.strokeStyle = 'rgba(190,240,255,.24)';
        ctx.lineWidth = 6.4;
        ctx.stroke();
        if (on) {
          const q = tpt(k, 1 - on.ramp / 0.8, height);
          glow(ctx, q[0], q[1], 7, 'rgba(160,255,200,1)', 0.9);
          ball(ctx, q[0], q[1], radius * 0.92);
        }
        ctx.translate(-1.9, -0.2);
        p();
        ctx.strokeStyle = 'rgba(255,255,255,.6)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.translate(4.2, 0.4);
        p();
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.lineWidth = 0.45;
        ctx.stroke();
        ctx.restore();
      });
      for (let i = 0; i < state.balls - 1; i++) ball(ctx, 11 + i * 6.4, height - 4.4, 2.1);
      if (!state.wait && state._pc - state.saveT < SAVE)
        say84(
          ctx,
          'Ball save ' + Math.ceil(SAVE - (state._pc - state.saveT)),
          50,
          height * 0.968,
          3,
          '#1C6FB8',
          'rgba(255,255,255,.94)',
        );
      if (state.mult > 1) say84(ctx, 'x' + state.mult, 81.5, height - 4.6, 3.8, '#fff', PK);
      if (L || (state.msg && T - state.msg.t < 1.8)) {
        const message = state.msg,
          a = T - message.t,
          k = reducedMotion ? 1 : 1 - 0.45 * Math.exp(-a / 0.07) * Math.cos(a * 22);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, a * 12, (1.8 - a) * 3));
        ctx.translate(50, height * 0.385);
        ctx.scale(k, k);
        say84(ctx, message.txt, 0, 0, 6.6, '#fff', /lost/.test(message.txt) ? '#2A2D3A' : PK);
        if (message.sub) say84(ctx, message.sub, 0, 9.4, 3.6, '#2A2D3A');
        ctx.restore();
      }
    };
    const ball = (ctx, x, y, r) => {
      const gradient = ctx.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.06, x, y, r);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(0.5, '#E9EDF7');
      gradient.addColorStop(1, '#8F98B5');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.35;
      ctx.stroke();
    };
    pinball.draw = function (c, state, t) {
      const nq = state.t - state.nudgeT;
      c.save();
      if (nq >= 0 && nq < 0.4) c.translate(0, -2.2 * Math.exp(-nq / 0.09) * Math.sin(nq * 30 + 0.6));
      try {
        D84(c, state, t);
      } catch (error) {
        console.error('pin84', error);
        c.restore();
        return;
      }
      c.restore();
    };
  }
})();

/* chalk texture filter, added once */
(() => {
  const add = () => {
    if (document.getElementById('gnchalkdefs')) return;
    const element = document.createElement('div');
    element.id = 'gnchalkdefs';
    element.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    element.innerHTML =
      '<svg width="0" height="0"><filter id="gnchalk" filterUnits="userSpaceOnUse" x="-500" y="-500" width="2000" height="2000"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.7" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>';
    document.body.appendChild(element);
  };
  if (document.body) add();
  else addEventListener('DOMContentLoaded', add);
})();
