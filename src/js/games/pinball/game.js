/* ARCADE BATCH C */
/* Pinball */
function pbSegHit(b, s, r) {
  const [x1, y1, x2, y2] = s,
    dx = x2 - x1,
    dy = y2 - y1,
    L2 = dx * dx + dy * dy;
  let t = ((b.x - x1) * dx + (b.y - y1) * dy) / L2;
  t = Math.max(0, Math.min(1, t));
  const px = x1 + dx * t,
    py = y1 + dy * t,
    ox = b.x - px,
    oy = b.y - py,
    d = Math.hypot(ox, oy);
  if (d >= r || d === 0) return null;
  return { nx: ox / d, ny: oy / d, pen: r - d, px, py, t };
}
arcDefine('pinball', {
  title: 'Pinball',
  blurb: 'Flip, bump and light the stars. Three balls.',
  c1: '#7B2CBF',
  c2: '#240046',
  icon: arcIco(
    '#5A189A',
    '<circle cx="13" cy="12" r="4" fill="#FF7DB8"/><circle cx="25" cy="12" r="4" fill="#7FE3FF"/><circle cx="19" cy="20" r="4" fill="#FFD60A"/><path d="M8 31l8-3M30 31l-8-3" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="19" cy="27" r="2.2" fill="#E5E7EB"/>',
  ),
  step(S, dt) {
    const G0 = this.geo(S);
    for (const k of ['L', 'R']) {
      const key = k === 'L' ? 'l' : 'r',
        tgt = S.fl[k] ? 1 : 0,
        prev = S.fl[key];
      S.fl[key] = tgt > prev ? Math.min(1, prev + dt * 14) : Math.max(0, prev - dt * 8);
      S.fl['w' + k] = (S.fl[key] - prev) / dt;
    }
    const b = S.ball;
    if (!b) return;
    const n = 8,
      h = dt / n,
      R = 2.4;
    for (let i = 0; i < n; i++) {
      b.vy += 110 * h;
      b.x += b.vx * h;
      b.y += b.vy * h;
      for (const s of G0.seg) {
        const c = pbSegHit(b, s, R);
        if (!c) continue;
        b.x += c.nx * c.pen;
        b.y += c.ny * c.pen;
        const vn = b.vx * c.nx + b.vy * c.ny;
        if (vn < 0) {
          b.vx -= 1.7 * vn * c.nx;
          b.vy -= 1.7 * vn * c.ny;
          if (s[4]) {
            b.vx += c.nx * s[4];
            b.vy += c.ny * s[4];
            S.score += 10 * S.mult;
            try {
              gnFx('boing', { pitch: 1.4, vol: 0.4 });
            } catch (e) {
              report(e);
            }
          }
        }
      }
      for (const k of ['L', 'R']) {
        const s = this.flipSeg(S, k, G0),
          c = pbSegHit(b, s, R + 0.8);
        if (!c) continue;
        b.x += c.nx * c.pen;
        b.y += c.ny * c.pen;
        const w = S.fl['w' + k] || 0,
          arm = c.t * 17,
          surf = w > 0 ? w * arm * 0.55 : 0;
        const vn = b.vx * c.nx + b.vy * c.ny;
        if (vn < surf) {
          const add = surf - vn;
          b.vx += c.nx * add * 1.15;
          b.vy += c.ny * add * 1.15;
        }
      }
      for (const [x, y, r] of G0.bump) {
        const dx = b.x - x,
          dy = b.y - y,
          d = Math.hypot(dx, dy);
        if (d < r + R) {
          const nx = dx / d,
            ny = dy / d;
          b.x = x + nx * (r + R);
          b.y = y + ny * (r + R);
          const sp = Math.max(85, Math.hypot(b.vx, b.vy));
          b.vx = nx * sp;
          b.vy = ny * sp;
          S.score += 100 * S.mult;
          S.hitB = { x, y, t: S.t };
          arcPop(S, '+' + 100 * S.mult, x, y - 8, '#FFD60A');
          try {
            gnFx('boing', { pitch: 1.1 });
            gnImpact('light');
          } catch (e) {
            report(e);
          }
        }
      }
      G0.stars.forEach(([x, y], k) => {
        if (!S.stars[k] && Math.hypot(b.x - x, b.y - y) < 4.5) {
          S.stars[k] = 1;
          S.score += 250 * S.mult;
          arcPop(S, '★ +' + 250 * S.mult, x, y + 6, '#FFD60A');
          try {
            gnFx('note', { pitch: 1 + k * 0.25 });
          } catch (e) {
            report(e);
          }
          if (S.stars.every(Boolean)) {
            S.score += 1000 * S.mult;
            S.mult = Math.min(5, S.mult + 1);
            arcPop(S, `ALL STARS! +${1000 * (S.mult - 1)} · x${S.mult}`, 50, S.H * 0.5, '#FFD60A', true);
            S.stars = [0, 0, 0, 0];
            try {
              gnImpact('win');
            } catch (e) {
              report(e);
            }
          }
        }
      });
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 230) {
        b.vx *= 230 / sp;
        b.vy *= 230 / sp;
      }
    }
    if (b.y > S.H + 6 && (S._pc || 0) - (b._t0 || 0) < 8 && S._svN !== S.balls) {
      S._svN = S.balls;
      S.ball = null;
      S.wait = 1;
      arcPop(S, 'BALL SAVED', 50, S.H * 0.5, '#7FE3FF', true);
      try {
        gnFx('note', { pitch: 1.4 });
      } catch (e) {
        report(e);
      }
    } else if (b.y > S.H + 6) {
      S.ball = null;
      S.balls--;
      S.mult = 1;
      try {
        gnFx('thunk', { pitch: 0.6 });
      } catch (e) {
        report(e);
      }
      if (S.balls <= 0) S.over = true;
      else {
        S.wait = 1;
        arcPop(S, 'BALL LOST', 50, S.H * 0.5, '#fff', true);
      }
    }
  },
});

/* Pinball: real playfield art */
(() => {
  const P = ARC.pinball;
  if (!P || !(window.GNART || {}).bg_pinball) return;
  const IMG = new Image();
  IMG.src = GNART.bg_pinball;
  P.rules = [
    'Highest score wins',
    'Tap the left half for the left flipper, the right half for the right one.',
    'Pop bumpers are 100. Slingshots are 10.',
    'Each light is 250. Light all four for 1,000 and a bigger multiplier.',
    'You get three balls.',
  ];
})();

/*
 * Pinball v3: bright big ball, dimmed art with only real targets lit, missions on a centre target,
 * plunger with skill shot, visible ball save, swipe-up nudge, star multiball, big messages.
 */
(() => {
  const P = ARC.pinball;
  if (!P) return;
  const IMG = new Image();
  if ((window.GNART || {}).bg_pinball) IMG.src = GNART.bg_pinball;
  const PCx = p => {
      try {
        return wantsPink(p) ? '#FF2D87' : '#1F6BFF';
      } catch (_) {
        return '#1F6BFF';
      }
    },
    R = 3,
    SAVE = 10;
  const MI = [
    { t: 'Hit the round bumpers 3 times', k: 'bump', n: 3, b: 2000 },
    { t: 'Hit the round target 2 times', k: 'ctr', n: 2, b: 3000 },
    { t: 'Light 2 stars', k: 'star', n: 2, b: 2500 },
    { t: 'Hit the pink side bars 4 times', k: 'sling', n: 4, b: 2000 },
    { t: 'Roll through both side lanes', k: 'lane', n: 2, b: 2500 },
    { t: 'Sink the ball in the hole', k: 'sauc', n: 1, b: 3000 },
    { t: 'Loop the ball over the top', k: 'orbit', n: 1, b: 4000 },
    { t: 'Shoot the ball up a green arrow', k: 'ramp', n: 1, b: 3000 },
  ];
  P.blurb = 'Flip, finish goals, light the 4 stars for 2 balls at once.';
  try {
    G.pinball.blurb = P.blurb;
  } catch (e) {
    report(e);
  }
  P.how =
    'Pull down on the plunger and let go to launch (a quick tap launches too). Hold the left or right side to raise a flipper. Swipe up to nudge. The round target in the middle shows your goal, and the pieces to hit glow white. Light all 4 stars for 2-ball multiball. Shoot the green arrows to ride a ramp.';
  P.rules = [
    'Highest score wins',
    'Pull down and let go to launch. Land in the green for a skill shot.',
    'Hold the left or right half to raise that flipper. Swipe up to nudge (it can never tilt).',
    'Each goal you finish gives bonus points and makes every hit worth more (points x2, x3, up to x5).',
    'Light all 4 stars for 2-ball multiball. Three balls.',
  ];
  try {
  } catch (e) {
    report(e);
  }
  P.init = function (S) {
    S.balls = 3;
    S.bs = [];
    S.ball = null;
    S.fl = { L: 0, R: 0, l: 0, r: 0 };
    S.stars = [0, 0, 0, 0];
    S.wait = 1;
    S.mult = 1;
    S.mi = 0;
    S.mc = 0;
    S.msg = null;
    S.pull = 0;
    S._pc = 0;
    S.saveT = -99;
    S.nudgeT = -9;
    S.ballN = 1;
    S.lane = [0, 0];
    S.ll = null;
  };
  P.geo = function (S) {
    const H = S.H,
      Y = f => f * H,
      seg = [],
      add = (a, b, c, d, k) => seg.push([a, b, c, d, k || 0]);
    add(7, Y(0.13), 7, Y(0.8));
    add(89.5, Y(0.13), 89.5, Y(0.8));
    for (let i = 0; i < 12; i++) {
      const a0 = Math.PI + (i * Math.PI) / 12,
        a1 = Math.PI + ((i + 1) * Math.PI) / 12;
      add(
        48.2 + 41.3 * Math.cos(a0),
        Y(0.13) + Y(0.1) * Math.sin(a0),
        48.2 + 41.3 * Math.cos(a1),
        Y(0.13) + Y(0.1) * Math.sin(a1),
      );
    }
    add(7, Y(0.8), 29, Y(0.885));
    add(89.5, Y(0.8), 71, Y(0.885));
    add(13, Y(0.585), 25, Y(0.765), 75);
    add(87, Y(0.585), 75, Y(0.765), 75);
    return {
      seg,
      fy: Y(0.885),
      bump: [
        [35, Y(0.175), 8.4],
        [65, Y(0.175), 8.4],
        [50, Y(0.268), 8.4],
      ],
      stars: [
        [19.2, Y(0.402)],
        [80.6, Y(0.402)],
        [31.5, Y(0.743)],
        [68.6, Y(0.743)],
      ],
      ctr: [50, Y(0.5), 6.5],
    };
  };
  P.flipSeg = function (S, side, G0) {
    const up = side === 'L' ? S.fl.l : S.fl.r,
      px = side === 'L' ? 29 : 71,
      py = G0.fy,
      len = 18,
      ang = 0.5 - up * 1.0,
      dir = side === 'L' ? 1 : -1;
    return [px, py, px + Math.cos(ang) * len * dir, py + Math.sin(ang) * len];
  };
  P.hud = S => `ball ${Math.min(3, S.ballN)} of 3${S.mult > 1 ? ' · points x' + S.mult : ''}`;
  const say = (S, txt, sub, col) => {
    S.msg = { txt, sub: sub || '', t: S.t, col: col || '#FFD400' };
  };
  const mis = (S, k, G0) => {
    const M = MI[S.mi % MI.length];
    if (M.k !== k) return;
    S.mc++;
    if (S.mc >= M.n) {
      const b = M.b * S.mult;
      S.score += b;
      S.mult = Math.min(5, S.mult + 1);
      say(S, 'Goal done!', `+${b.toLocaleString()} · points now x${S.mult}`);
      S.mi++;
      S.mc = 0;
      S.mT = S._pc;
      try {
        gnImpact('win');
        gnFx('note', { pitch: 1.6 });
      } catch (e) {
        report(e);
      }
    }
  };
  const launch = (S, pw) => {
    const H = S.H;
    S.wait = 0;
    S.postT = S._pc;
    S.saveT = S.saveUsed ? -99 : S._pc;
    const skill = pw >= 0.68 && pw <= 0.86;
    S.bs.push({ x: 80, y: H * 0.095, vx: -(70 + pw * 80), vy: 12, tr: [] });
    if (skill) {
      S.score += 5000 * S.mult;
      say(S, 'Skill shot!', '+' + (5000 * S.mult).toLocaleString());
    }
    try {
      gnFx('boing');
    } catch (e) {
      report(e);
    }
  };
  P.down = function (S, p) {
    S.tp = { x: p.x, y: p.y, t: S.t, n: 0 };
    if (S.wait) {
      S.pull = { y0: p.y, k: 0 };
      return;
    }
    if (p.x < 50) S.fl.L = 1;
    else S.fl.R = 1;
    try {
      gnFx('clack', { vol: 0.5 });
    } catch (e) {
      report(e);
    }
  };
  P.move = function (S, p) {
    if (S.pull) {
      S.pull.k = Math.max(0, Math.min(1, (p.y - S.pull.y0) / (S.H * 0.22)));
      return;
    }
    const T = S.tp;
    if (T && !T.n && T.y - p.y > S.H * 0.07 && S.t - T.t < 0.35 && S.t - S.nudgeT > 0.8) {
      T.n = 1;
      S.nudgeT = S.t;
      S.fl.L = 0;
      S.fl.R = 0;
      for (const b of S.bs)
        if (b.y > S.H * 0.55) {
          b.vy -= 60;
          b.vx += (S.rnd() - 0.5) * 24;
        }
      arcPop(S, 'Nudge!', 50, S.H * 0.9, '#FFFFFF');
      try {
        gnImpact('light');
      } catch (e) {
        report(e);
      }
    }
  };
  P.up = function (S, p) {
    if (S.pull) {
      const k = S.pull.k;
      S.pull = 0;
      if (S.wait) launch(S, k < 0.08 ? 0.55 : k);
      return;
    }
    S.fl.L = 0;
    S.fl.R = 0;
  };
  P.step = function (S, dt) {
    S._pc += dt;
    /* a goal never blocks the table: after 45 s of play it swaps for the next one */ if (!S.wait && S.bs.length) {
      if (S.mT == null) S.mT = S._pc;
      if (S._pc - S.mT > 45) {
        S.mi++;
        S.mc = 0;
        S.mT = S._pc;
        say(S, 'New goal', MI[S.mi % MI.length].t, '#7FE3FF');
      }
    }
    const G0 = this.geo(S),
      H = S.H;
    for (const k of ['L', 'R']) {
      const key = k === 'L' ? 'l' : 'r',
        tgt = S.fl[k] ? 1 : 0,
        prev = S.fl[key];
      S.fl[key] = tgt > prev ? Math.min(1, prev + dt * 14) : Math.max(0, prev - dt * 8);
      S.fl['w' + k] = (S.fl[key] - prev) / dt;
    }
    const n = 8,
      h = dt / n;
    for (const b of S.bs) {
      if (b.ramp > 0) {
        b.ramp -= dt;
        if (b.ramp <= 0) {
          b.x = b.rk ? 87 : 12;
          b.y = H * 0.16;
          b.vx = 0;
          b.vy = 55;
          b.cool = 0.6;
          b.tr = [];
          try {
            gnFx('note', { pitch: 1.5 });
          } catch (e) {
            report(e);
          }
        }
        continue;
      }
      if (b.hold > 0) {
        b.hold -= dt;
        b.x = 50;
        b.y = H * 0.36;
        b.vx = 0;
        b.vy = 0;
        if (b.hold <= 0) {
          b.vx = (S.rnd() - 0.5) * 70;
          b.vy = 75;
          b.cool = 0.9;
          try {
            gnFx('boing', { pitch: 0.8 });
          } catch (e) {
            report(e);
          }
        }
        continue;
      }
      if (b.cool > 0) b.cool -= dt;
      for (let i = 0; i < n; i++) {
        b.vy += 110 * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
        for (const s of G0.seg) {
          const c = pbSegHit(b, s, R);
          if (!c) continue;
          b.x += c.nx * c.pen;
          b.y += c.ny * c.pen;
          const vn = b.vx * c.nx + b.vy * c.ny;
          if (vn < 0) {
            b.vx -= 1.7 * vn * c.nx;
            b.vy -= 1.7 * vn * c.ny;
            if (s[4]) {
              b.vx += c.nx * s[4];
              b.vy += c.ny * s[4];
              S.score += 10 * S.mult;
              S.hitS = { s, t: S.t };
              mis(S, 'sling');
              try {
                gnFx('boing', { pitch: 1.4, vol: 0.4 });
              } catch (e) {
                report(e);
              }
            }
          }
        }
        for (const k of ['L', 'R']) {
          const s = this.flipSeg(S, k, G0),
            c = pbSegHit(b, s, R + 0.8);
          if (!c) continue;
          b.x += c.nx * c.pen;
          b.y += c.ny * c.pen;
          const w = S.fl['w' + k] || 0,
            arm = c.t * 18,
            surf = w > 0 ? w * arm * 0.55 : 0;
          const vn = b.vx * c.nx + b.vy * c.ny;
          if (vn < surf) {
            const add = surf - vn;
            b.vx += c.nx * add * 1.15;
            b.vy += c.ny * add * 1.15;
          }
        }
        for (const [x, y, r] of G0.bump) {
          const dx = b.x - x,
            dy = b.y - y,
            d = Math.hypot(dx, dy);
          if (d < r + R) {
            const nx = dx / d,
              ny = dy / d;
            b.x = x + nx * (r + R);
            b.y = y + ny * (r + R);
            const sp = Math.max(85, Math.hypot(b.vx, b.vy));
            b.vx = nx * sp;
            b.vy = ny * sp;
            if (!S.hitB || S.hitB.x !== x || S.t - S.hitB.t > 0.1) {
              S.score += 100 * S.mult;
              mis(S, 'bump');
              try {
                gnFx('boing', { pitch: 1.1 });
                gnImpact('light');
              } catch (e) {
                report(e);
              }
            }
            S.hitB = { x, y, t: S.t };
          }
        }
        {
          const [x, y, r] = G0.ctr,
            dx = b.x - x,
            dy = b.y - y,
            d = Math.hypot(dx, dy);
          if (d < r + R) {
            const nx = dx / d,
              ny = dy / d;
            b.x = x + nx * (r + R);
            b.y = y + ny * (r + R);
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) {
              b.vx -= 1.8 * vn * nx;
              b.vy -= 1.8 * vn * ny;
            }
            if (S.t - (S.hitC || -9) > 0.25) {
              S.hitC = S.t;
              S.score += 500 * S.mult;
              mis(S, 'ctr');
              try {
                gnFx('note', { pitch: 1.3 });
                gnImpact('light');
              } catch (e) {
                report(e);
              }
            }
          }
        }
        G0.stars.forEach(([x, y], k) => {
          if (!S.stars[k] && Math.hypot(b.x - x, b.y - y) < 5.5) {
            S.stars[k] = 1;
            S.score += 250 * S.mult;
            mis(S, 'star');
            try {
              gnFx('note', { pitch: 1 + k * 0.25 });
            } catch (e) {
              report(e);
            }
            if (S.stars.every(Boolean)) {
              S.score += 1000 * S.mult;
              S.stars = [0, 0, 0, 0];
              if (S.bs.length < 2) {
                S.bs.push({ x: 50, y: H * 0.08, vx: (S.rnd() - 0.5) * 40, vy: 20, tr: [] });
                S.saveT = S._pc;
                say(S, 'Multiball!', '2 balls · +' + (1000 * S.mult).toLocaleString());
              } else say(S, 'All stars!', '+' + (1000 * S.mult).toLocaleString());
              try {
                gnImpact('win');
              } catch (e) {
                report(e);
              }
            }
          }
        });
        /* side lanes from the art: roll through to light the lamp, both lamps = bonus; left then right over the top = orbit */
        for (const k of [0, 1]) {
          const inz = (k ? b.x > 81 : b.x < 17) && b.y > H * 0.17 && b.y < H * 0.33;
          if (inz && !b['in' + k]) {
            if (!S.lane[k]) {
              S.lane[k] = 1;
              S.score += 300 * S.mult;
              mis(S, 'lane');
              try {
                gnFx('note', { pitch: 1.2 + k * 0.2 });
              } catch (e) {
                report(e);
              }
            }
            if (S.ll && S.ll.k !== k && S.ll.top && S._pc - S.ll.t < 3) {
              S.score += 1500 * S.mult;
              say(S, 'Orbit!', '+' + (1500 * S.mult).toLocaleString());
              mis(S, 'orbit');
              S.ll = null;
              try {
                gnImpact('win');
              } catch (e) {
                report(e);
              }
            } else S.ll = { k, t: S._pc, top: 0 };
            if (S.lane[0] && S.lane[1]) {
              S.lane = [0, 0];
              S.score += 1000 * S.mult;
              say(S, 'Both lanes!', '+' + (1000 * S.mult).toLocaleString());
            }
          }
          b['in' + k] = inz;
        }
        if (S.ll && b.y < H * 0.16) S.ll.top = 1;
        /* center post: rises between the flippers for 8 s after each launch so a launch can't drain straight down the middle */
        if (S._pc - (S.postT == null ? -99 : S.postT) < 8) {
          const px = 50,
            py = G0.fy + 8.6,
            dx = b.x - px,
            dy = b.y - py,
            d = Math.hypot(dx, dy);
          if (d < 1.8 + R) {
            const nx = dx / d,
              ny = dy / d;
            b.x = px + nx * (1.8 + R);
            b.y = py + ny * (1.8 + R);
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) {
              b.vx -= 1.6 * vn * nx;
              b.vy -= 1.6 * vn * ny;
            }
          }
        }
        /* metal ramps from the art: shoot a ball up into a rail mouth */
        if (!(b.cool > 0) && b.vy < -25)
          for (const k of [0, 1]) {
            const mx = k ? 76 : 24;
            if (Math.hypot(b.x - mx, b.y - H * 0.37) < 3.6) {
              b.ramp = 0.8;
              b.rk = k;
              S.score += 1200 * S.mult;
              say(S, 'Ramp!', '+' + (1200 * S.mult).toLocaleString(), '#9DFF7A');
              mis(S, 'ramp');
              try {
                gnFx('whoosh', { vol: 0.5 });
                gnImpact('light');
              } catch (e) {
                report(e);
              }
              break;
            }
          }
        if (b.ramp > 0) break;
        if (!(b.cool > 0) && Math.hypot(b.x - 50, b.y - H * 0.36) < 3.4) {
          b.hold = 0.75;
          S.score += 750 * S.mult;
          say(S, 'In the hole!', '+' + (750 * S.mult).toLocaleString(), '#FF8A7A');
          mis(S, 'sauc');
          try {
            gnFx('thunk', { pitch: 1.1 });
            gnImpact('light');
          } catch (e) {
            report(e);
          }
          break;
        }
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 230) {
          b.vx *= 230 / sp;
          b.vy *= 230 / sp;
        }
      }
      b.tr.push([b.x, b.y]);
      if (b.tr.length > 7) b.tr.shift();
    }
    const gone = S.bs.filter(b => b.y > H + 6);
    if (gone.length) {
      S.bs = S.bs.filter(b => b.y <= H + 6);
      if (!S.bs.length) {
        if (S._pc - S.saveT < SAVE) {
          S.wait = 1;
          S.saveUsed = 1;
          say(S, 'Ball saved', 'Launch again', '#7FE3FF');
          try {
            gnFx('note', { pitch: 1.4 });
          } catch (e) {
            report(e);
          }
        } else {
          S.balls--;
          S.mult = 1;
          S.saveUsed = 0;
          try {
            gnFx('thunk', { pitch: 0.6 });
          } catch (e) {
            report(e);
          }
          if (S.balls <= 0) S.over = true;
          else {
            S.ballN++;
            S.wait = 1;
            say(S, 'Ball lost', S.balls + ' left', '#FFFFFF');
          }
        }
      }
    }
    S.ball = S.bs[0] || null;
  };
  const glow = (c, x, y, r, col, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = a;
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  };
  const big = (c, t, x, y, s, col) => {
    c.save();
    c.font = mgFont(s, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(t).width + s * 1.4;
    c.fillStyle = 'rgba(12,8,30,.82)';
    c.beginPath();
    c.roundRect(x - w / 2, y - s * 0.95, w, s * 1.9, s * 0.95);
    c.fill();
    c.fillStyle = col;
    c.fillText(t, x, y + s * 0.06);
    c.restore();
  };
  const starP = (c, x, y, r) => {
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const rr = j % 2 ? r * 0.45 : r,
        a = -Math.PI / 2 + (j * Math.PI) / 5;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  };
  const spr = (q, d, w) => (q < 0 || q > d * 6 ? 0 : Math.exp(-q / d) * Math.cos(q * w));
  P.draw = function (c, S, t) {
    const nq = S.t - S.nudgeT;
    c.save();
    if (nq >= 0 && nq < 0.4) c.translate(0, -2.2 * Math.exp(-nq / 0.09) * Math.sin(nq * 30 + 0.6));
    gnpin(c, S, t);
    c.restore();
  };
  const gnpin = (c, S, t) => {
    const G0 = P.geo(S),
      H = S.H,
      me_ = PCx(me);
    if (IMG.complete && IMG.naturalWidth) c.drawImage(IMG, 0, 0, 100, H);
    c.fillStyle = 'rgba(8,6,24,.3)';
    c.fillRect(0, 0, 100, H);
    /* the current goal's pieces pulse white so it is obvious what to hit */
    {
      const M = MI[S.mi % MI.length],
        pu = 0.5 + 0.5 * Math.sin(t / 180);
      c.save();
      c.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.6 * pu) + ')';
      c.lineWidth = 1.2 + pu;
      c.lineCap = 'round';
      if (M.k === 'bump')
        G0.bump.forEach(([x, y, r]) => {
          c.beginPath();
          c.arc(x, y, r + 1.8 + pu * 1.2, 0, 7);
          c.stroke();
        });
      if (M.k === 'ctr') {
        const [x, y, r] = G0.ctr;
        c.beginPath();
        c.arc(x, y, r + 1.8 + pu * 1.2, 0, 7);
        c.stroke();
      }
      if (M.k === 'star')
        G0.stars.forEach(([x, y], k) => {
          if (!S.stars[k]) {
            c.beginPath();
            c.arc(x, y, 6 + pu * 1.2, 0, 7);
            c.stroke();
          }
        });
      if (M.k === 'lane')
        [
          [12, H * 0.25],
          [86.5, H * 0.25],
        ].forEach(([x, y], k) => {
          if (!S.lane[k]) {
            c.beginPath();
            c.ellipse(x, y, 5 + pu, 12 + pu * 1.5, 0, 0, 7);
            c.stroke();
          }
        });
      if (M.k === 'ramp')
        [24, 76].forEach(x => {
          c.beginPath();
          c.arc(x, H * 0.37, 4.5 + pu * 1.2, 0, 7);
          c.stroke();
        });
      if (M.k === 'sauc') {
        c.beginPath();
        c.arc(50, H * 0.36, 4.5 + pu * 1.2, 0, 7);
        c.stroke();
      }
      if (M.k === 'orbit') {
        c.beginPath();
        c.arc(48.2, H * 0.2, 40, Math.PI * 1.08, Math.PI * 1.92);
        c.stroke();
      }
      if (M.k === 'sling') {
        c.lineWidth = 4 + pu * 2;
        c.strokeStyle = 'rgba(255,255,255,' + (0.25 + 0.45 * pu) + ')';
        G0.seg.forEach(s => {
          if (!s[4]) return;
          c.beginPath();
          c.moveTo(s[0], s[1]);
          c.lineTo(s[2], s[3]);
          c.stroke();
        });
      }
      c.restore();
    }
    /* real targets, bright */
    G0.bump.forEach(([x, y, r0]) => {
      const bq = S.hitB && S.hitB.x === x ? S.t - S.hitB.t : 9,
        hit = bq < 0.18,
        r = r0 * (1 + 0.17 * spr(bq, 0.1, 34));
      if (bq < 0.36) {
        const u = bq / 0.36,
          e = 1 - (1 - u) * (1 - u);
        c.save();
        c.globalAlpha = 1 - u;
        c.strokeStyle = '#FFF3B0';
        c.lineWidth = 1.6 * (1 - u) + 0.3;
        c.beginPath();
        c.arc(x, y, r0 + 1 + e * 7, 0, 7);
        c.stroke();
        c.fillStyle = '#FFE08A';
        for (let a = 0; a < 7; a++) {
          const an = a * 0.898 + x;
          c.beginPath();
          c.arc(x + Math.cos(an) * (r0 + 2 + e * 9), y + Math.sin(an) * (r0 + 2 + e * 9), 0.95 * (1 - u) + 0.2, 0, 7);
          c.fill();
        }
        c.restore();
      }
      glow(c, x, y, r * 1.7, 'rgba(255,200,90,1)', hit ? 0.95 : 0.35);
      c.fillStyle = hit ? '#FFF3B0' : '#FF4D3D';
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.fillStyle = '#FFE08A';
      c.beginPath();
      c.arc(x, y, r * 0.62, 0, 7);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 0.7;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.stroke();
      starP(c, x, y, r * 0.5);
      c.fillStyle = '#FF8A00';
      c.fill();
    });
    G0.seg.forEach(s => {
      if (!s[4]) return;
      const hit = S.hitS && S.hitS.s[0] === s[0] && S.t - S.hitS.t < 0.15;
      c.strokeStyle = hit ? '#FFFFFF' : '#FF9F1C';
      c.lineWidth = hit ? 2.4 : 1.6;
      c.lineCap = 'round';
      const bd = S.hitS && S.hitS.s[0] === s[0] ? spr(S.t - S.hitS.t, 0.09, 36) * 4.2 : 0,
        sx = s[0] < 50 ? -1 : 1;
      c.beginPath();
      c.moveTo(s[0], s[1]);
      c.quadraticCurveTo((s[0] + s[2]) / 2 - bd * sx * -1, (s[1] + s[3]) / 2 + Math.abs(bd) * 0.4, s[2], s[3]);
      c.stroke();
    });
    /* lane lamps sit on the art's lane lights; the saucer sits on the art's red light */
    [
      [12, H * 0.19],
      [87.5, H * 0.19],
    ].forEach(([x, y], k) => {
      const on = S.lane[k];
      if (on) glow(c, x, y, 7, 'rgba(255,220,90,1)', 0.9);
      c.fillStyle = on ? '#FFE14A' : 'rgba(255,255,255,.15)';
      c.beginPath();
      c.arc(x, y, 2.4, 0, 7);
      c.fill();
      c.strokeStyle = on ? '#fff' : '#FFD400';
      c.lineWidth = 0.5;
      c.stroke();
    });
    /* ramp mouths: green arrows on the art's metal rails */
    [24, 76].forEach(x => {
      const y = H * 0.37,
        on = S.bs.some(b => b.ramp > 0 && (b.rk ? 76 : 24) === x);
      glow(c, x, y, 6, 'rgba(120,255,120,1)', on ? 0.95 : 0.35);
      c.fillStyle = on ? '#E9FFE0' : '#5BE07A';
      c.strokeStyle = '#123A1A';
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(x, y - 3.2);
      c.lineTo(x + 2.6, y + 0.6);
      c.lineTo(x + 1, y + 0.6);
      c.lineTo(x + 1, y + 2.8);
      c.lineTo(x - 1, y + 2.8);
      c.lineTo(x - 1, y + 0.6);
      c.lineTo(x - 2.6, y + 0.6);
      c.closePath();
      c.fill();
      c.stroke();
    });
    /* center post while it is up */
    if (S._pc - (S.postT == null ? -99 : S.postT) < 8 && !S.wait) {
      const G1 = P.geo(S),
        py = G1.fy + 8.6,
        fade = Math.min(1, (8 - (S._pc - S.postT)) * 2);
      c.save();
      c.globalAlpha = fade;
      glow(c, 50, py, 4, 'rgba(127,227,255,1)', 0.6);
      c.fillStyle = '#DDE6F2';
      c.strokeStyle = '#1A1430';
      c.lineWidth = 0.5;
      c.beginPath();
      c.arc(50, py, 1.8, 0, 7);
      c.fill();
      c.stroke();
      c.restore();
    }
    {
      const hold = S.bs.some(b => b.hold > 0);
      glow(c, 50, H * 0.36, 6.5, 'rgba(255,80,60,1)', hold ? 0.95 : 0.45);
      c.fillStyle = '#2A0A10';
      c.beginPath();
      c.arc(50, H * 0.36, 2.9, 0, 7);
      c.fill();
      c.strokeStyle = hold ? '#fff' : '#FF5A3D';
      c.lineWidth = 0.8;
      c.stroke();
    }
    G0.stars.forEach(([x, y], k) => {
      const on = S.stars[k];
      if (on) glow(c, x, y, 8, 'rgba(255,230,90,1)', 0.85);
      starP(c, x, y, 4.2);
      c.fillStyle = on ? '#FFD400' : 'rgba(255,255,255,.08)';
      c.fill();
      c.strokeStyle = on ? '#fff' : '#FFD400';
      c.lineWidth = 0.6;
      c.stroke();
    });
    {
      const [x, y, r0] = G0.ctr,
        M = MI[S.mi % MI.length],
        cq = S.t - (S.hitC == null ? -9 : S.hitC),
        hit = cq < 0.2,
        r = r0 * (1 + 0.14 * spr(cq, 0.11, 30));
      glow(c, x, y, r * 2.2, 'rgba(120,220,255,1)', hit ? 0.95 : 0.45);
      c.fillStyle = hit ? '#FFFFFF' : '#18C8FF';
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.fillStyle = '#0B2A48';
      c.beginPath();
      c.arc(x, y, r * 0.7, 0, 7);
      c.fill();
      c.save();
      c.font = mgFont(3.2, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText(`${S.mc}/${M.n}`, x, y + 0.2);
      c.restore();
      c.save();
      c.font = mgFont(2.9, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const tt = 'GOAL: ' + M.t.toUpperCase(),
        w = c.measureText(tt).width + 4;
      c.fillStyle = 'rgba(12,8,30,.85)';
      c.beginPath();
      c.roundRect(50 - w / 2, y + r0 + 2, w, 5.4, 2.7);
      c.fill();
      c.fillStyle = '#7FE3FF';
      c.fillText(tt, 50, y + r0 + 4.8);
      c.restore();
    }
    /* flippers in the player's colour */
    for (const k of ['L', 'R']) {
      const s = P.flipSeg(S, k, G0),
        dx = s[2] - s[0],
        dy = s[3] - s[1],
        L = Math.hypot(dx, dy),
        a = Math.atan2(dy, dx);
      c.save();
      c.translate(s[0], s[1]);
      c.rotate(a);
      c.fillStyle = 'rgba(0,0,0,.4)';
      c.beginPath();
      c.moveTo(0, -3.2 + 1);
      c.lineTo(L, -1.4 + 1);
      c.arc(L, 1, 1.4, -Math.PI / 2, Math.PI / 2);
      c.lineTo(0, 3.2 + 1);
      c.arc(0, 1, 3.2, Math.PI / 2, -Math.PI / 2);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = '#1A1430';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(0, -3.2);
      c.lineTo(L, -1.4);
      c.arc(L, 0, 1.4, -Math.PI / 2, Math.PI / 2);
      c.lineTo(0, 3.2);
      c.arc(0, 0, 3.2, Math.PI / 2, -Math.PI / 2);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = me_;
      c.fillRect(3, -1.1, L - 5, 2.2);
      c.fillStyle = '#FFD400';
      c.beginPath();
      c.arc(0, 0, 1.4, 0, 7);
      c.fill();
      c.restore();
    }
    /* plunger lane */
    if (S.wait) {
      const lx = 94.5,
        k = S.pull ? S.pull.k : 0;
      c.fillStyle = 'rgba(12,8,30,.85)';
      c.beginPath();
      c.roundRect(lx - 3.6, H * 0.5, 7.2, H * 0.46, 3.6);
      c.fill();
      const top = H * 0.53,
        bot = H * 0.93,
        hy = v => bot - (bot - top) * v;
      c.fillStyle = 'rgba(43,182,115,.75)';
      c.fillRect(lx - 2.6, hy(0.86), 5.2, hy(0.68) - hy(0.86));
      c.fillStyle = '#FFD400';
      c.fillRect(lx - 2.6, hy(k), 5.2, bot - hy(k));
      c.strokeStyle = '#fff';
      c.lineWidth = 0.4;
      c.strokeRect(lx - 2.6, top, 5.2, bot - top);
      const bx = lx + (k > 0.05 ? Math.sin(t / 17) * k * 0.35 : 0),
        g = c.createRadialGradient(bx - 1, top - 5.1, 0.2, bx, top - 4, R);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, '#B8BED0');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx, top - 4, R, 0, 7);
      c.fill();
      big(c, 'Pull down, let go', 46, H * 0.62, 3.8, '#FFD400');
      if (S.ballN === 1 && !S.score) big(c, 'Then tap left or right to flip', 46, H * 0.62 + 6.5, 3.1, '#FFFFFF');
    }
    {
      const lq = S._pc - (S.postT == null ? -9 : S.postT);
      if (!S.wait && lq >= 0 && lq < 0.24) {
        const u = lq / 0.24,
          y1 = H * 0.5 - H * 0.4 * u;
        c.save();
        c.globalAlpha = 1 - u * 0.8;
        const g = c.createLinearGradient(0, y1, 0, y1 + H * 0.24);
        g.addColorStop(0, 'rgba(255,255,255,.95)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(94.5 - R * 0.8, y1, R * 1.6, H * 0.24, R * 0.8);
        c.fill();
        c.restore();
      }
    }
    /* balls: big, bright, with a trail and shadow */
    for (const b of S.bs) {
      if (b.ramp > 0) continue;
      b.tr.forEach(([x, y], i) => {
        c.fillStyle = `rgba(255,255,255,${((i + 1) / b.tr.length) * 0.28})`;
        c.beginPath();
        c.arc(x, y, R * (0.5 + (i / b.tr.length) * 0.5), 0, 7);
        c.fill();
      });
      c.fillStyle = 'rgba(0,0,0,.45)';
      c.beginPath();
      c.ellipse(b.x + 1.1, b.y + 1.5, R * 1.05, R * 0.85, 0, 0, 7);
      c.fill();
      glow(c, b.x, b.y, R * 2.4, me_, 0.55);
      const g = c.createRadialGradient(b.x - 1.1, b.y - 1.2, 0.2, b.x, b.y, R);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.45, '#F1F3F8');
      g.addColorStop(1, '#9AA2B8');
      c.fillStyle = g;
      c.beginPath();
      c.arc(b.x, b.y, R, 0, 7);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 0.4;
      c.stroke();
    }
    for (let i = 0; i < S.balls - 1; i++) {
      const x = 10 + i * 6,
        y = H - 4;
      c.fillStyle = '#E8EAF2';
      c.beginPath();
      c.arc(x, y, 2, 0, 7);
      c.fill();
    }
    if (!S.wait && S._pc - S.saveT < SAVE) {
      const left = Math.ceil(SAVE - (S._pc - S.saveT));
      big(c, 'BALL SAVE ' + left, 50, H * 0.965, 2.8, '#7FE3FF');
    }
    if (S.mult > 1) big(c, 'x' + S.mult, 88, H - 4.5, 3.4, '#FFD400');
    const M = S.msg;
    if (M && S.t - M.t < 1.8) {
      const a = S.t - M.t;
      c.save();
      c.globalAlpha = Math.min(1, a * 12, (1.8 - a) * 3);
      {
        const k = 1 - 0.45 * Math.exp(-a / 0.07) * Math.cos(a * 22);
        c.translate(50, H * 0.38);
        c.scale(k, k);
        c.translate(-50, -H * 0.38);
      }
      big(c, M.txt, 50, H * 0.38, 6.4, M.col);
      if (M.sub) big(c, M.sub, 50, H * 0.38 + 10, 3.6, '#FFFFFF');
      c.restore();
    }
  };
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
      tpt = (k, u, H) => {
        const q = tube(k),
          v = 1 - u,
          a = v * v * v,
          b = 3 * v * v * u,
          c = 3 * v * u * u,
          d = u * u * u;
        return [
          q[0][0] * a + q[1][0] * b + q[2][0] * c + q[3][0] * d,
          (q[0][1] * a + q[1][1] * b + q[2][1] * c + q[3][1] * d) * H,
        ];
      };
    const field = (c, H, o) => {
      o = o || 0;
      c.beginPath();
      c.moveTo(7 - o, H * 0.8 + o * 0.5);
      c.lineTo(7 - o, H * 0.13);
      c.ellipse(48.25, H * 0.13, 41.25 + o, H * 0.1 + o, 0, Math.PI, Math.PI * 2);
      c.lineTo(89.5 + o, H * 0.8 + o * 0.5);
      c.lineTo(71 + o * 0.3, H * 0.885 + o);
      c.lineTo(71 + o * 0.3, H + 4);
      c.lineTo(29 - o * 0.3, H + 4);
      c.lineTo(29 - o * 0.3, H * 0.885 + o);
      c.closePath();
    };
    const orb = (c, x, y, r, A, Bc) => {
      const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
      g.addColorStop(0, A);
      g.addColorStop(1, Bc);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    };
    const table = H => {
      const k = ARS.k * ARS.dpr,
        id = H.toFixed(1) + '|' + k.toFixed(2);
      if (B84 && bk === id) return B84;
      bk = id;
      B84 = document.createElement('canvas');
      B84.width = Math.ceil(100 * k);
      B84.height = Math.ceil(H * k);
      const c = B84.getContext('2d');
      c.setTransform(k, 0, 0, k, 0, 0);
      let g = c.createLinearGradient(0, 0, 100, H);
      g.addColorStop(0, '#FFB3D2');
      g.addColorStop(0.5, '#F47BAE');
      g.addColorStop(1, '#D9508F');
      c.fillStyle = g;
      c.fillRect(0, 0, 100, H);
      /* the launch lane on the right */ c.fillStyle = '#8E2F68';
      c.beginPath();
      c.roundRect(91, H * 0.06, 7.2, H * 0.92, 3.6);
      c.fill();
      c.fillStyle = '#4A2C84';
      c.beginPath();
      c.roundRect(91.7, H * 0.064, 5.8, H * 0.912, 2.9);
      c.fill();
      c.save();
      c.shadowColor = 'rgba(90,10,60,.55)';
      c.shadowBlur = 3 * k;
      field(c, H, 1.6);
      c.fillStyle = '#FFE3EF';
      c.fill();
      c.restore();
      field(c, H);
      c.save();
      c.clip();
      g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#2B2A7A');
      g.addColorStop(0.45, '#4B3AA6');
      g.addColorStop(0.78, '#7A4BC0');
      g.addColorStop(1, '#B45FC0');
      c.fillStyle = g;
      c.fillRect(0, 0, 100, H);
      for (const [x, y, r, q] of [
        [22, 0.52, 26, 'rgba(255,120,190,.20)'],
        [78, 0.3, 24, 'rgba(90,190,255,.20)'],
        [60, 0.68, 30, 'rgba(255,150,120,.16)'],
        [30, 0.2, 20, 'rgba(160,110,255,.25)'],
      ]) {
        g = c.createRadialGradient(x, y * H, 0, x, y * H, r);
        g.addColorStop(0, q);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 100, H);
      }
      for (let i = 0; i < 70; i++) {
        c.globalAlpha = 0.25 + ((i * 37) % 60) / 100;
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc((i * 47.3) % 100, (((i * 83.7) % 100) / 100) * H, 0.22 + (i % 4) * 0.13, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      /* planets: one with a ring, a big one at the bottom that the ball rolls over */
      orb(c, 50, H * 1.02, 30, '#FFC7A3', '#E3719F');
      c.fillStyle = 'rgba(255,255,255,.16)';
      for (const [x, y, r] of [
        [38, 0.955, 3.2],
        [59, 0.94, 4],
        [49, 0.985, 2.4],
        [67, 0.985, 2.6],
      ]) {
        c.beginPath();
        c.arc(x, y * H, r, 0, 7);
        c.fill();
      }
      c.globalAlpha = 0.42;
      c.save();
      c.translate(73, H * 0.655);
      c.rotate(-0.4);
      const ring = (a, b) => {
        c.strokeStyle = '#FFD3E6';
        c.lineWidth = 1.3;
        c.beginPath();
        c.ellipse(0, 0, 10.4, 3, 0, a, b);
        c.stroke();
      };
      ring(Math.PI, Math.PI * 2);
      orb(c, 0, 0, 6, '#BFE9FF', '#4C8BE6');
      ring(0, Math.PI);
      c.restore();
      orb(c, 27, H * 0.485, 4, '#E2D2FF', '#8C67DA');
      orb(c, 38.5, H * 0.62, 2.4, '#C6FFE4', '#3FB08A');
      c.globalAlpha = 1;
      /* rays from the centre target */ c.save();
      c.translate(50, H * 0.5);
      for (let i = 0; i < 16; i++) {
        c.rotate(Math.PI / 8);
        c.fillStyle = 'rgba(255,255,255,.05)';
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-3.4, -26);
        c.lineTo(3.4, -26);
        c.fill();
      }
      c.restore();
      /* side lanes and the glass tubes above them */
      for (const q of [0, 1]) {
        const x = q ? 86.5 : 12;
        c.fillStyle = 'rgba(255,255,255,.10)';
        c.beginPath();
        c.roundRect(x - 3.6, H * 0.175, 7.2, H * 0.155, 3.6);
        c.fill();
        for (let i = 0; i < 3; i++) {
          c.fillStyle = 'rgba(255,255,255,.3)';
          c.beginPath();
          const y = H * (0.235 + i * 0.028);
          c.moveTo(x - 1.8, y + 1.2);
          c.lineTo(x, y - 1.2);
          c.lineTo(x + 1.8, y + 1.2);
          c.lineTo(x, y + 0.3);
          c.fill();
        }
      }
      /* painted wedges behind the side bars */
      for (const q of [0, 1]) {
        const m = x => (q ? 100 - x : x);
        g = c.createLinearGradient(m(7), 0, m(26), 0);
        g.addColorStop(0, 'rgba(255,111,168,.12)');
        g.addColorStop(1, 'rgba(255,111,168,.75)');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(m(13), H * 0.585);
        c.lineTo(m(25), H * 0.765);
        c.lineTo(m(14.6), H * 0.728);
        c.quadraticCurveTo(m(12.6), H * 0.72, m(12.6), H * 0.7);
        c.closePath();
        c.fill();
      }
      c.restore();
      /* rails */
      const rail = f => {
        c.lineJoin = 'round';
        c.lineCap = 'round';
        c.strokeStyle = '#A8326F';
        c.lineWidth = 2.6;
        f();
        c.stroke();
        c.strokeStyle = '#FFFFFF';
        c.lineWidth = 1.5;
        f();
        c.stroke();
        c.strokeStyle = '#FFC1DA';
        c.lineWidth = 0.5;
        f();
        c.stroke();
      };
      rail(() => {
        c.beginPath();
        c.moveTo(29, H * 0.885 + 1.2);
        c.lineTo(6.2, H * 0.8 + 1);
        c.lineTo(6.2, H * 0.13);
        c.ellipse(48.25, H * 0.13, 42, H * 0.1 + 0.8, 0, Math.PI, Math.PI * 2);
        c.lineTo(90.3, H * 0.8 + 1);
        c.lineTo(71, H * 0.885 + 1.2);
      });
      /* apron under the flippers */
      for (const q of [0, 1]) {
        const m = x => (q ? 100 - x : x);
        c.fillStyle = '#FF8FBE';
        c.beginPath();
        c.moveTo(m(q ? 10.6 : 5.4), H * 0.81);
        c.lineTo(m(28.6), H * 0.885 + 2.4);
        c.lineTo(m(28.6), H + 2);
        c.lineTo(m(q ? 10.6 : 5.4), H + 2);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.3)';
        starP(c, m(q ? 20 : 17), H * 0.945, 5);
        c.fill();
      }
      return B84;
    };
    const say84 = (c, t, x, y, s, col, bg) => {
      c.save();
      c.font = mgFont(s, 600);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const w = Math.min(92, c.measureText(t).width + s * 1.5);
      c.fillStyle = bg || '#fff';
      c.beginPath();
      c.roundRect(x - w / 2, y - s * 0.95, w, s * 1.9, s * 0.95);
      c.fill();
      c.fillStyle = col;
      c.fillText(t, x, y + s * 0.08, 86);
      c.restore();
    };
    const post = (c, x, y) => {
      c.fillStyle = 'rgba(30,10,70,.4)';
      c.beginPath();
      c.arc(x + 0.5, y + 0.9, 2.1, 0, 7);
      c.fill();
      orb(c, x, y, 1.9, '#fff', '#F7A5C8');
    };
    const D84 = (c, S, t) => {
      const G0 = P.geo(S),
        H = S.H,
        T = S.t,
        rm = window.__wkRm,
        col = PCx(me),
        M = MI[S.mi % MI.length],
        pu = rm ? 0.6 : 0.5 + 0.5 * Math.sin(t / 180);
      c.drawImage(table(H), 0, 0, 100, H);
      const L = S.msg && T - S.msg.t < 1.6;
      /* little lamps run round the arch, faster when something good happens */
      for (let i = 0; i < 17; i++) {
        const a = Math.PI + ((i + 0.5) * Math.PI) / 17,
          x = 48.25 + 38.4 * Math.cos(a),
          y = H * 0.13 + (H * 0.1 - 2.4) * Math.sin(a),
          on = rm ? i % 2 : Math.floor(T * (L ? 14 : 3.4)) % 3 === i % 3;
        c.fillStyle = on ? '#FFF1B8' : 'rgba(255,255,255,.25)';
        if (on) glow(c, x, y, 2.4, 'rgba(255,230,150,1)', 0.6);
        c.beginPath();
        c.arc(x, y, 0.75, 0, 7);
        c.fill();
      }
      /* white halo on what the goal asks for */
      c.save();
      c.strokeStyle = `rgba(255,255,255,${0.4 + 0.6 * pu})`;
      c.lineWidth = 1 + pu * 0.8;
      c.lineCap = 'round';
      const halo = (x, y, r) => {
        c.beginPath();
        c.arc(x, y, r + pu * 1.2, 0, 7);
        c.stroke();
      };
      if (M.k === 'bump') G0.bump.forEach(q => halo(q[0], q[1], q[2] + 1.6));
      if (M.k === 'ctr') halo(G0.ctr[0], G0.ctr[1], G0.ctr[2] + 1.6);
      if (M.k === 'star')
        G0.stars.forEach(([x, y], k) => {
          if (!S.stars[k]) halo(x, y, 5.6);
        });
      if (M.k === 'ramp') [24, 74.5].forEach(x => halo(x, H * 0.37, 4.4));
      if (M.k === 'sauc') halo(50, H * 0.36, 4.6);
      if (M.k === 'lane')
        [12, 86.5].forEach((x, k) => {
          if (!S.lane[k]) {
            c.beginPath();
            c.roundRect(x - 4, H * 0.17, 8, H * 0.165, 4);
            c.stroke();
          }
        });
      if (M.k === 'orbit') {
        c.beginPath();
        c.ellipse(48.25, H * 0.13, 34.5, H * 0.1 - 6, 0, Math.PI * 1.05, Math.PI * 1.95);
        c.stroke();
      }
      c.restore();
      /* saucer */ {
        const hold = S.bs.some(b => b.hold > 0);
        glow(c, 50, H * 0.36, 6.5, 'rgba(255,111,168,1)', hold ? 1 : 0.45);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(50, H * 0.36, 3.9, 0, 7);
        c.fill();
        const g = c.createRadialGradient(50, H * 0.36 + 1, 0.3, 50, H * 0.36, 3.1);
        g.addColorStop(0, '#6B2B7E');
        g.addColorStop(1, '#2A1550');
        c.fillStyle = g;
        c.beginPath();
        c.arc(50, H * 0.36, 3.1, 0, 7);
        c.fill();
      }
      /* ramp mouths */ [0, 1].forEach(k => {
        const [x, y] = tpt(k, 0, H),
          on = S.bs.some(b => b.ramp > 0 && !!b.rk === !!k);
        glow(c, x, y, 6, 'rgba(120,255,170,1)', on ? 1 : 0.3 + 0.2 * pu);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x, y + 0.2, 3.5, 0, 7);
        c.fill();
        c.fillStyle = '#22A866';
        c.beginPath();
        c.moveTo(x, y - 2.4);
        c.lineTo(x + 2.1, y + 0.2);
        c.lineTo(x + 0.8, y + 0.2);
        c.lineTo(x + 0.8, y + 2.3);
        c.lineTo(x - 0.8, y + 2.3);
        c.lineTo(x - 0.8, y + 0.2);
        c.lineTo(x - 2.1, y + 0.2);
        c.closePath();
        c.fill();
      });
      /* lane lamps */ [
        [12, H * 0.19],
        [86.5, H * 0.19],
      ].forEach(([x, y], k) => {
        const on = S.lane[k];
        if (on) glow(c, x, y, 7, 'rgba(255,220,120,1)', 0.9);
        orb(c, x, y, 2.3, on ? '#fff' : '#8E7CCB', on ? '#FFC93C' : '#55429C');
        c.strokeStyle = '#fff';
        c.lineWidth = 0.5;
        c.stroke();
      });
      /* stars */ G0.stars.forEach(([x, y], k) => {
        const on = S.stars[k];
        if (on) glow(c, x, y, 8.5, 'rgba(255,220,110,1)', 0.9);
        c.save();
        c.lineJoin = 'round';
        starP(c, x, y + 0.5, 4.1);
        c.fillStyle = 'rgba(30,10,70,.35)';
        c.fill();
        starP(c, x, y, 4.1);
        c.fillStyle = on ? '#FFCF3F' : '#6A55B4';
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = '#fff';
        c.stroke();
        c.restore();
      });
      /* bumpers */ G0.bump.forEach(([x, y, r0], k) => {
        const bq = S.hitB && S.hitB.x === x && S.hitB.y === y ? T - S.hitB.t : 9,
          hit = bq < 0.18,
          r = r0 * (1 + 0.17 * spr(bq, 0.1, 34)),
          C = [
            ['#FF9CC5', '#E0317D'],
            ['#8FDBFF', '#2C86E8'],
            ['#C9A8FF', '#7A48DC'],
          ][k];
        if (bq < 0.36) {
          const u = bq / 0.36,
            e = 1 - (1 - u) * (1 - u);
          c.save();
          c.globalAlpha = 1 - u;
          c.strokeStyle = '#fff';
          c.lineWidth = 1.6 * (1 - u) + 0.3;
          c.beginPath();
          c.arc(x, y, r0 + 1 + e * 7, 0, 7);
          c.stroke();
          c.fillStyle = '#FFF1B8';
          for (let a = 0; a < 7; a++) {
            const an = a * 0.898 + x;
            c.beginPath();
            c.arc(x + Math.cos(an) * (r0 + 2 + e * 9), y + Math.sin(an) * (r0 + 2 + e * 9), 0.95 * (1 - u) + 0.2, 0, 7);
            c.fill();
          }
          c.restore();
        }
        c.fillStyle = 'rgba(20,8,60,.4)';
        c.beginPath();
        c.arc(x + 0.8, y + 2, r, 0, 7);
        c.fill();
        if (hit) glow(c, x, y, r * 1.8, 'rgba(255,255,255,1)', 0.8);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        orb(c, x, y - 0.5, r * 0.8, hit ? '#fff' : C[0], C[1]);
        c.fillStyle = '#fff';
        c.save();
        c.lineJoin = 'round';
        starP(c, x, y - 0.4, r * 0.42);
        c.lineWidth = 0.9;
        c.strokeStyle = '#fff';
        c.stroke();
        c.fill();
        c.restore();
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.beginPath();
        c.ellipse(x - r * 0.34, y - r * 0.5, r * 0.24, r * 0.11, -0.6, 0, 7);
        c.fill();
      });
      /* side bars */ G0.seg.forEach(s => {
        if (!s[4]) return;
        const me1 = S.hitS && S.hitS.s[0] === s[0],
          hit = me1 && T - S.hitS.t < 0.15,
          bd = me1 ? spr(T - S.hitS.t, 0.09, 36) * 4.2 : 0,
          sx = s[0] < 50 ? 1 : -1,
          goal = M.k === 'sling';
        c.lineCap = 'round';
        for (const [w, q] of [
          [goal ? 4.6 + pu * 1.6 : 3.6, goal ? '#fff' : '#A8326F'],
          [2.4, hit ? '#fff' : '#FF6FA8'],
        ]) {
          c.strokeStyle = q;
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(s[0], s[1]);
          c.quadraticCurveTo((s[0] + s[2]) / 2 + bd * sx, (s[1] + s[3]) / 2 - Math.abs(bd) * 0.4, s[2], s[3]);
          c.stroke();
        }
        post(c, s[0], s[1]);
        post(c, s[2], s[3]);
      });
      /* centre target and goal */ {
        const [x, y, r0] = G0.ctr,
          cq = T - (S.hitC == null ? -9 : S.hitC),
          hit = cq < 0.2,
          r = r0 * (1 + 0.14 * spr(cq, 0.11, 30));
        glow(c, x, y, r * 2.1, 'rgba(140,220,255,1)', hit ? 1 : 0.4);
        c.fillStyle = 'rgba(20,8,60,.4)';
        c.beginPath();
        c.arc(x + 0.6, y + 1.5, r, 0, 7);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        c.strokeStyle = '#E3E5F4';
        c.lineWidth = 1.3;
        c.beginPath();
        c.arc(x, y, r - 1.3, 0, 7);
        c.stroke();
        c.strokeStyle = '#2C86E8';
        c.lineCap = 'round';
        if (S.mc) {
          c.beginPath();
          c.arc(x, y, r - 1.3, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * S.mc) / M.n);
          c.stroke();
        }
        c.font = mgFont(3.7, 600);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#2A2D3A';
        c.fillText(`${S.mc}/${M.n}`, x, y + 0.3);
        say84(c, M.t, 50, y + r0 + 4.8, 3.1, '#2A2D3A', 'rgba(255,255,255,.94)');
      }
      /* post between the flippers */ if (S._pc - (S.postT == null ? -99 : S.postT) < 8 && !S.wait) {
        const py = G0.fy + 8.6;
        c.save();
        c.globalAlpha = Math.min(1, (8 - (S._pc - S.postT)) * 2);
        glow(c, 50, py, 4, 'rgba(127,227,255,1)', 0.7);
        post(c, 50, py);
        c.restore();
      }
      /* flippers */ for (const k of ['L', 'R']) {
        const s = P.flipSeg(S, k, G0),
          dx = s[2] - s[0],
          dy = s[3] - s[1],
          Ln = Math.hypot(dx, dy),
          shape = (o, e) => {
            c.beginPath();
            c.moveTo(0, -3.3 + e + o);
            c.lineTo(Ln, -1.7 + e * 0.6 + o);
            c.arc(Ln, o, 1.7 - e * 0.6, -Math.PI / 2, Math.PI / 2);
            c.lineTo(0, 3.3 - e + o);
            c.arc(0, o, 3.3 - e, Math.PI / 2, -Math.PI / 2);
            c.closePath();
          };
        c.save();
        c.translate(s[0], s[1] + 1.5);
        c.rotate(Math.atan2(dy, dx));
        shape(0, 0);
        c.fillStyle = 'rgba(20,8,60,.4)';
        c.fill();
        c.restore();
        c.save();
        c.translate(s[0], s[1]);
        c.rotate(Math.atan2(dy, dx));
        shape(0, 0);
        c.fillStyle = '#fff';
        c.fill();
        shape(0, 0.95);
        c.fillStyle = col;
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)';
        c.beginPath();
        c.roundRect(1, k === 'L' ? -1.6 : 0.6, Ln - 3, 1, 0.5);
        c.fill();
        orb(c, 0, 0, 1.5, '#fff', '#D9DDEE');
        c.restore();
      }
      /* plunger */ {
        const k = S.wait && S.pull ? S.pull.k : 0,
          lx = 94.6,
          top = H * 0.53,
          bot = H * 0.93,
          py = top + 4 + (bot - top) * 0.3 * k;
        if (S.wait) {
          c.fillStyle = 'rgba(255,255,255,.2)';
          c.beginPath();
          c.roundRect(lx - 1.6, H * 0.7, 3.2, bot - H * 0.7, 1.6);
          c.fill();
          c.fillStyle = '#43D08A';
          c.beginPath();
          c.roundRect(lx - 1.6, H * 0.7 + (bot - H * 0.7) * 0.14, 3.2, (bot - H * 0.7) * 0.18, 1.2);
          c.fill();
          const f = (bot - H * 0.7) * k;
          if (f > 1.5) {
            c.fillStyle = 'rgba(255,111,168,.95)';
            c.beginPath();
            c.roundRect(lx - 0.9, bot - f, 1.8, f, 0.9);
            c.fill();
          }
          c.strokeStyle = '#E9ECF8';
          c.lineWidth = 0.7;
          c.beginPath();
          const y1 = H * 0.69;
          for (let i = 0; i <= 16; i++) {
            const y = py + 1 + ((y1 - py - 1) * i) / 16;
            c.lineTo(lx + (i % 2 ? 1.5 : -1.5), y);
          }
          c.stroke();
          c.fillStyle = '#fff';
          c.beginPath();
          c.roundRect(lx - 2.3, py - 0.4, 4.6, 1.7, 0.8);
          c.fill();
          const bx = lx + (k > 0.05 ? Math.sin(t / 17) * k * 0.35 : 0);
          orb(c, bx, py - 3.5, R * 0.95, '#fff', '#A7AFC8');
          const show = !S.pull;
          if (show) {
            const y = H * 0.655;
            say84(c, 'Pull down, let go', 46, y, 3.9, '#fff', PK);
            if (S.ballN === 1 && !S.score) say84(c, 'Then tap left or right to flip', 46, y + 8.4, 3.1, '#2A2D3A');
            const q = rm ? 0 : (t / 900) % 1;
            c.save();
            c.globalAlpha = 1 - q * q;
            c.strokeStyle = '#fff';
            c.lineWidth = 1.1;
            c.lineCap = 'round';
            c.lineJoin = 'round';
            const ay = H * 0.56 + q * 9;
            c.beginPath();
            c.moveTo(86, ay);
            c.lineTo(86, ay + 7);
            c.moveTo(83.6, ay + 4.6);
            c.lineTo(86, ay + 7);
            c.lineTo(88.4, ay + 4.6);
            c.stroke();
            c.restore();
          } else
            say84(
              c,
              k >= 0.68 && k <= 0.86 ? 'Perfect, let go!' : k > 0.86 ? 'Too far' : 'Pull to the green',
              46,
              H * 0.655,
              3.9,
              k >= 0.68 && k <= 0.86 ? '#fff' : '#2A2D3A',
              k >= 0.68 && k <= 0.86 ? '#22A866' : '#fff',
            );
        }
        const lq = S._pc - (S.postT == null ? -9 : S.postT);
        if (!S.wait && lq >= 0 && lq < 0.24) {
          const u = lq / 0.24,
            y1 = H * 0.5 - H * 0.4 * u;
          c.save();
          c.globalAlpha = 1 - u * 0.8;
          const g = c.createLinearGradient(0, y1, 0, y1 + H * 0.24);
          g.addColorStop(0, 'rgba(255,255,255,.95)');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = g;
          c.beginPath();
          c.roundRect(lx - R * 0.8, y1, R * 1.6, H * 0.24, R * 0.8);
          c.fill();
          c.restore();
        }
      }
      /* balls */ for (const b of S.bs) {
        if (b.ramp > 0) continue;
        b.tr.forEach(([x, y], i) => {
          c.fillStyle = `rgba(255,255,255,${((i + 1) / b.tr.length) * 0.26})`;
          c.beginPath();
          c.arc(x, y, R * (0.5 + (i / b.tr.length) * 0.5), 0, 7);
          c.fill();
        });
        c.fillStyle = 'rgba(20,8,60,.45)';
        c.beginPath();
        c.ellipse(b.x + 1, b.y + 1.6, R * 1.02, R * 0.85, 0, 0, 7);
        c.fill();
        ball(c, b.x, b.y, R);
      }
      /* glass tubes over the lanes, with the ball inside when it rides one */
      [0, 1].forEach(k => {
        const p = () => {
          c.beginPath();
          for (let i = 1; i <= 14; i++) {
            const q = tpt(k, (i / 14) * 0.96 + 0.02, H);
            i === 1 ? c.moveTo(q[0], q[1]) : c.lineTo(q[0], q[1]);
          }
        };
        c.save();
        c.lineCap = 'round';
        c.lineJoin = 'round';
        const on = S.bs.find(b => b.ramp > 0 && !!b.rk === !!k);
        p();
        c.strokeStyle = 'rgba(190,240,255,.24)';
        c.lineWidth = 6.4;
        c.stroke();
        if (on) {
          const q = tpt(k, 1 - on.ramp / 0.8, H);
          glow(c, q[0], q[1], 7, 'rgba(160,255,200,1)', 0.9);
          ball(c, q[0], q[1], R * 0.92);
        }
        c.translate(-1.9, -0.2);
        p();
        c.strokeStyle = 'rgba(255,255,255,.6)';
        c.lineWidth = 0.6;
        c.stroke();
        c.translate(4.2, 0.4);
        p();
        c.strokeStyle = 'rgba(255,255,255,.35)';
        c.lineWidth = 0.45;
        c.stroke();
        c.restore();
      });
      for (let i = 0; i < S.balls - 1; i++) ball(c, 11 + i * 6.4, H - 4.4, 2.1);
      if (!S.wait && S._pc - S.saveT < SAVE)
        say84(
          c,
          'Ball save ' + Math.ceil(SAVE - (S._pc - S.saveT)),
          50,
          H * 0.968,
          3,
          '#1C6FB8',
          'rgba(255,255,255,.94)',
        );
      if (S.mult > 1) say84(c, 'x' + S.mult, 81.5, H - 4.6, 3.8, '#fff', PK);
      if (L || (S.msg && T - S.msg.t < 1.8)) {
        const Q = S.msg,
          a = T - Q.t,
          k = rm ? 1 : 1 - 0.45 * Math.exp(-a / 0.07) * Math.cos(a * 22);
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, a * 12, (1.8 - a) * 3));
        c.translate(50, H * 0.385);
        c.scale(k, k);
        say84(c, Q.txt, 0, 0, 6.6, '#fff', /lost/.test(Q.txt) ? '#2A2D3A' : PK);
        if (Q.sub) say84(c, Q.sub, 0, 9.4, 3.6, '#2A2D3A');
        c.restore();
      }
    };
    const ball = (c, x, y, r) => {
      const g = c.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.06, x, y, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.5, '#E9EDF7');
      g.addColorStop(1, '#8F98B5');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 0.35;
      c.stroke();
    };
    P.draw = function (c, S, t) {
      const nq = S.t - S.nudgeT;
      c.save();
      if (nq >= 0 && nq < 0.4) c.translate(0, -2.2 * Math.exp(-nq / 0.09) * Math.sin(nq * 30 + 0.6));
      try {
        D84(c, S, t);
      } catch (e) {
        console.error('pin84', e);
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
    const d = document.createElement('div');
    d.id = 'gnchalkdefs';
    d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML =
      '<svg width="0" height="0"><filter id="gnchalk" filterUnits="userSpaceOnUse" x="-500" y="-500" width="2000" height="2000"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.7" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>';
    document.body.appendChild(d);
  };
  if (document.body) add();
  else addEventListener('DOMContentLoaded', add);
})();
