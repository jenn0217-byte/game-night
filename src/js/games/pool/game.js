/* POOL */
const PL = { W: 100, H: 190, L: 6, R: 94, T: 6, B: 184, r: 2.6 };
const POCKETS = [
  [6, 6, 5],
  [94, 6, 5],
  [4.8, 95, 4.4],
  [95.2, 95, 4.4],
  [6, 184, 5],
  [94, 184, 5],
];
const BALL_COLORS = {
  1: '#F2C200',
  2: '#1F4FD8',
  3: '#E02A2A',
  4: '#6A2BC4',
  5: '#FF7A00',
  6: '#0E9F4E',
  7: '#8A1C1C',
  8: '#111114',
};
const ballColor = n => BALL_COLORS[n > 8 ? n - 8 : n];
const ballKind = n => (n < 8 ? 'solid' : 'stripe');
let PTX = 14,
  POOL_MARGIN_Y = 7;
const POOL_KITCHEN = 145;
const CLOTH_FONT = 'Fredoka,"Baloo 2",Nunito,sans-serif'; // the words beside the table
/*
 * The 128x204 design (table + side gutters) is centered in a world sized to the real free space, so
 * the scene fills the screen edge to edge.
 */
const poolDim = { W: 128, H: 204, dx: 0, dy: 0 };
function poolSize(width, ah) {
  poolDim.big = false;
  poolDim.sx = 121;
  poolDim.sy = 104;
  poolDim.sr = 5.6;
  if ((ah * 118) / width >= 234) {
    const k = width / 118;
    poolDim.big = true;
    poolDim.W = 118;
    poolDim.H = +(ah / k).toFixed(3);
    poolDim.dx = 0;
    poolDim.pl = true;
    poolDim.dy = 22 + Math.min(10, (poolDim.H - 234) * 0.4);
    poolDim.sx = 105;
    poolDim.sy = 207;
    poolDim.sr = 7;
    return;
  }
  const k = Math.min(width / 128, ah / 204);
  poolDim.W = +(width / k).toFixed(3);
  poolDim.H = +(ah / k).toFixed(3);
  poolDim.dx = (poolDim.W - 128) / 2;
  const sl = poolDim.H - 204;
  poolDim.pl = sl >= 32;
  poolDim.dy = poolDim.pl ? Math.max(24, sl * 0.62) : sl / 2;
}
function poolFreeHeight(host) {
  const wrap = host.closest('.wrap'),
    v = host.parentNode;
  let after = 0,
    gap = parseFloat(getComputedStyle(v).rowGap) || 0;
  for (let sibling = host.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
    if (getComputedStyle(sibling).position === 'fixed') continue;
    after += sibling.offsetHeight + gap;
  }
  const pb =
    (wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0) +
    (parseFloat(getComputedStyle(host).marginBottom) || 0);
  const vh = Math.min(
    window.innerHeight,
    (window.visualViewport && window.visualViewport.height) || window.innerHeight,
  );
  return Math.floor(vh - host.getBoundingClientRect().top - after - pb - 1);
}
function poolRack() {
  const r = PL.r,
    slots = [];
  for (let k = 0; k < 5; k++) for (let i = 0; i <= k; i++) slots.push([50 + (i - k / 2) * 2.04 * r, 55 - k * 1.78 * r]);
  const sol = shuffle([1, 2, 3, 4, 5, 6, 7]),
    str = shuffle([9, 10, 11, 12, 13, 14, 15]),
    ord = Array(15);
  ord[4] = 8;
  ord[10] = sol.pop();
  ord[14] = str.pop();
  const rest = shuffle([...sol, ...str]);
  for (let i = 0; i < 15; i++) if (ord[i] == null) ord[i] = rest.pop();
  return [
    { n: 0, x: 50, y: 145, in: 0 },
    ...ord.map((n, i) => ({ n, x: +slots[i][0].toFixed(2), y: +slots[i][1].toFixed(2), in: 0 })),
  ];
}
/*
 * physics: fixed 120 steps/s (4 micro steps each), accumulated from elapsed time, interpolated
 * drawing. Deterministic: no Math.random, no hypot, same step order everywhere, so a replay follows
 * the same path.
 */
const PH = { h: 1 / 120, n: 4, K: 1.75, C: 10, E: 0.93, W: 0.76, STOP: 0.3 };
PH.hs = PH.h / PH.n;
PH.F = Math.exp(-PH.K * PH.hs);
/* The opening break. All 15 balls still touch, so the push of the cue ball has to spread through
   the whole rack: for a moment they spring apart, and they roll a little longer on the way out. */
const breakShot = { K: 1.1, C: 10, E: 1.35, spread: 0.1 };
breakShot.F = Math.exp(-breakShot.K * PH.hs);
const stillRacked = ball => !ball.in && ball.y < 58 && Math.abs(ball.x - 50) < 13;
const isBreak = balls => balls.length === 16 && balls.every(ball => ball.n === 0 || stillRacked(ball));
/* sp=[x,y] english from the spin disc (x side, y<0 follow, y>0 draw). Missing sp = no spin, same as old shots. */
function poolSim(balls, ang, pow, sp) {
  const moved = balls.map(ball => ({
    n: ball.n,
    x: ball.x,
    y: ball.y,
    px: ball.x,
    py: ball.y,
    vx: 0,
    vy: 0,
    in: !!ball.in,
  }));
  const cue = moved.find(o => o.n === 0),
    sp0 = 35 + pow * 385;
  cue.vx = Math.cos(ang) * sp0;
  cue.vy = Math.sin(ang) * sp0;
  const sx = (sp && +sp[0]) || 0,
    sy = (sp && +sp[1]) || 0,
    dx0 = Math.cos(ang),
    dy0 = Math.sin(ang),
    D = 2 * PL.r,
    D2 = D * D;
  const roll = isBreak(moved) ? breakShot : PH;
  let eng = sx,
    cush = 0;
  const S = {
    b: moved,
    first: null,
    hitAt: Infinity, // when the cue ball first touched another ball
    pk: [],
    drops: [],
    t: 0,
    acc: 0,
    alpha: 1,
    done: false,
    steps: 0,
    step(dt) {
      if (this.done) return;
      this.acc += dt;
      let n = 0;
      while (this.acc >= PH.h && !this.done && n < 8) {
        this.acc -= PH.h;
        this.sub();
        n++;
      }
      if (this.acc > PH.h) this.acc = PH.h;
      this.alpha = this.done ? 1 : this.acc / PH.h;
    },
    sub() {
      for (const ball of moved) {
        ball.px = ball.x;
        ball.py = ball.y;
      }
      let moving = false;
      for (let k = 0; k < PH.n; k++) moving = this.micro();
      this.steps++;
      this.t += PH.h;
      if (!moving || this.steps > 1440) {
        this.done = true;
        this.alpha = 1;
        for (const ball of moved) {
          ball.vx = ball.vy = 0;
          ball.px = ball.x;
          ball.py = ball.y;
        }
      }
    },
    micro() {
      const hs = PH.hs;
      let moving = false;
      for (const ball of moved) {
        if (ball.in) continue;
        ball.x += ball.vx * hs;
        ball.y += ball.vy * hs;
        let speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        if (speed > 0) {
          const nv = Math.max(0, speed * roll.F - roll.C * hs);
          const k = nv / speed;
          ball.vx *= k;
          ball.vy *= k;
          speed = nv;
        }
        let got = false,
          jaw = false;
        for (const [px, py, pocketRadius] of POCKETS) {
          const ddx = ball.x - px,
            ddy = ball.y - py,
            q = ddx * ddx + ddy * ddy;
          if (q < pocketRadius * pocketRadius) {
            this.drops.push({ n: ball.n, x: ball.x, y: ball.y, px, py });
            ball.in = true;
            ball.vx = ball.vy = 0;
            this.pk.push(ball.n);
            got = true;
            break;
          }
          const z = pocketRadius + 3.4;
          if (q < z * z) jaw = true;
        }
        if (got) continue;
        if (!jaw) {
          let hx = 0,
            hy = 0;
          if (ball.x < PL.L + PL.r) {
            ball.x = PL.L + PL.r;
            if (ball.vx < 0) ball.vx = -ball.vx * PH.W;
            hx = 1;
          } else if (ball.x > PL.R - PL.r) {
            ball.x = PL.R - PL.r;
            if (ball.vx > 0) ball.vx = -ball.vx * PH.W;
            hx = -1;
          }
          if (ball.y < PL.T + PL.r) {
            ball.y = PL.T + PL.r;
            if (ball.vy < 0) ball.vy = -ball.vy * PH.W;
            hy = 1;
          } else if (ball.y > PL.B - PL.r) {
            ball.y = PL.B - PL.r;
            if (ball.vy > 0) ball.vy = -ball.vy * PH.W;
            hy = -1;
          }
          if (ball.n === 0 && eng && (hx || hy) && cush < 3) {
            cush++;
            const k = eng * 0.32 * speed;
            if (hx) ball.vy += k * hx;
            else ball.vx -= k * hy;
            eng *= 0.55;
          }
        } else if (
          ball.x < 1.5 ||
          ball.x > 98.5 ||
          ball.y < 1.5 ||
          ball.y > 188.5 ||
          // it came to rest in the mouth of a pocket, past the cushion: it falls in
          (speed <= PH.STOP && (ball.x < PL.L || ball.x > PL.R || ball.y < PL.T || ball.y > PL.B))
        ) {
          this.drops.push({ n: ball.n, x: ball.x, y: ball.y, px: ball.x, py: ball.y });
          ball.in = true;
          ball.vx = ball.vy = 0;
          this.pk.push(ball.n);
          continue;
        }
        if (speed <= PH.STOP) {
          ball.vx = ball.vy = 0;
        }
      }
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < moved.length; i++) {
          const first = moved[i];
          if (first.in) continue;
          for (let j = i + 1; j < moved.length; j++) {
            const second = moved[j];
            if (second.in) continue;
            let dx = second.x - first.x,
              dy = second.y - first.y,
              d2 = dx * dx + dy * dy;
            if (d2 >= D2) continue;
            let gap = Math.sqrt(d2);
            if (gap < 1e-6) {
              dx = 1;
              dy = 0;
              gap = 1;
            }
            const nx = dx / gap,
              ny = dy / gap,
              ov = (D - gap) / 2 + 0.001;
            first.x -= nx * ov;
            first.y -= ny * ov;
            second.x += nx * ov;
            second.y += ny * ov;
            const rv = (second.vx - first.vx) * nx + (second.vy - first.vy) * ny;
            if (rv < 0) {
              const isCue = first.n === 0 || second.n === 0,
                pre = isCue && this.first == null ? Math.sqrt(cue.vx * cue.vx + cue.vy * cue.vy) : 0;
              const spreading = roll === breakShot && this.t < this.hitAt + breakShot.spread;
                const jn = (-(1 + (spreading ? breakShot.E : PH.E)) * rv) / 2;
              first.vx -= jn * nx;
              first.vy -= jn * ny;
              second.vx += jn * nx;
              second.vy += jn * ny;
              if (this.first == null && isCue) {
                this.hitAt = this.t;
                this.first = first.n === 0 ? second.n : first.n;
                if (sy) {
                  const k = -sy * 0.6 * pre;
                  cue.vx += dx0 * k;
                  cue.vy += dy0 * k;
                }
              }
            }
          }
        }
      for (const ball of moved)
        if (!ball.in && (ball.vx !== 0 || ball.vy !== 0)) {
          moving = true;
          break;
        }
      return moving;
    },
  };
  return S;
}
/* The 8 went in on the break: it goes back on its spot, or as close behind it as there is room. */
function spotEight(balls) {
  const r = PL.r,
    eight = balls.find(ball => ball.n === 8),
    free = y => balls.every(ball => ball === eight || ball.in || Math.hypot(ball.x - 50, ball.y - y) >= 2 * r + 0.1);
  let y = 55 - 3.56 * r;
  while (y > PL.T + r && !free(y)) y -= 0.5;
  while (y < PL.B - r && !free(y)) y += 0.5;
  eight.in = 0;
  eight.x = 50;
  eight.y = +y.toFixed(2);
}
function poolResolve(game, shot, from) {
  const G0 = { p1: null, p2: null, ...(game.groups || {}) },
    myG = G0[me];
  const leftOf = (grp, arr) =>
    arr.filter(options => options.n && options.n !== 8 && !options.in && ballKind(options.n) === grp).length;
  const pk = shot.pk,
    onBreak = !game.lastShot, // the break never sets the groups, and the 8 falling on it is no loss
    scratch = pk.includes(0),
    eight = pk.includes(8),
    objs = pk.filter(n => n && n !== 8);
  let foul = scratch || shot.first == null;
  if (!foul && myG) {
    if (shot.first === 8) {
      if (leftOf(myG, from) > 0) foul = true;
    } else if (ballKind(shot.first) !== myG) foul = true;
  }
  if (!foul && !myG && shot.first === 8) foul = true;
  const groups = { ...G0 };
  if (!myG && objs.length && !foul && !onBreak) {
    groups[me] = ballKind(objs[0]);
    groups[other(me)] = groups[me] === 'solid' ? 'stripe' : 'solid';
  }
  const balls = shot.b.map(o => ({ n: o.n, x: +o.x.toFixed(2), y: +o.y.toFixed(2), in: o.in ? 1 : 0 }));
  if (eight && onBreak) spotEight(balls);
  if (scratch && (!eight || onBreak)) {
    const cue = balls.find(ball => ball.n === 0);
    cue.in = 0;
    cue.x = 50;
    let y = 145;
    while (
      y < PL.B - PL.r &&
      balls.some(ball => ball.n && !ball.in && Math.hypot(ball.x - 50, ball.y - y) < 2 * PL.r + 0.3)
    )
      y += 2 * PL.r + 0.6;
    cue.y = Math.min(y, PL.B - PL.r);
  }
  const patch = { balls, groups, hand: false };
  if (eight && !onBreak) {
    const last = myG && leftOf(myG, from) === 0,
      ok = last && !foul;
    patch.status = 'done';
    patch.winner = ok ? me : other(me);
    patch.msg = `${nameOf(me)} sank the 8 ball${ok ? '' : last ? ' with a foul' : ' too early'}`;
    return patch;
  }
  const mine = groups[me] ? objs.some(n => ballKind(n) === groups[me]) : objs.length > 0 || eight,
    keep = !foul && mine;
  patch.turn = keep ? me : other(me);
  patch.hand = foul;
  patch.msg = scratch
    ? `${nameOf(me)} scratched. Ball in hand`
    : foul
      ? `Foul by ${nameOf(me)}. Ball in hand`
      : eight
        ? 'The 8 went in on the break and is back on the table'
        : keep
          ? `${nameOf(me)} sank one and shoots again`
          : objs.length
            ? `${nameOf(me)} sank the wrong ball`
            : `${nameOf(me)} missed`;
  return patch;
}
function noteBallIn(state, drop, game, now) {
  if (!game) return;
  const turn = game.turn,
    mine = turn === me,
    grp = game.groups && game.groups[turn],
    sim = state.sim;
  let t = '',
    ok = false;
  if (drop.n === 0) t = 'Cue ball in!';
  else if (drop.n === 8) {
    const left = grp
      ? state.balls.filter(options => options.n && options.n !== 8 && !options.in && ballKind(options.n) === grp).length
      : 9;
    ok = !!grp && !left;
    t = sim.onBreak ? 'The 8 comes back' : ok ? 'The 8 is in!' : 'Too early!';
  } else {
    ok = !grp || ballKind(drop.n) === grp;
    if (ok) {
      sim.ballsInOne = (sim.ballsInOne || 0) + 1;
      t =
        sim.ballsInOne === 1
          ? mine
            ? 'Nice shot!'
            : 'It’s in!'
          : sim.ballsInOne === 2
            ? 'Two in one!'
            : sim.ballsInOne + ' in one!';
    } else t = 'Wrong ball';
  }
  state.ballNote = {
    t,
    ok,
    x: Math.max(26, Math.min(74, drop.px)),
    y: Math.max(20, Math.min(168, drop.py + (drop.py < 95 ? 14 : -12))),
    px: drop.px,
    py: drop.py,
    t0: now,
    c: ballColor(drop.n) || '#fff',
  };
  if (ok && mine) attempt(() => playEffect('pop', { vol: 0.6, pitch: 1 + 0.12 * (sim.ballsInOne || 1) }));
}
function drawBallNote(ctx, state, now) {
  const ballNote = state.ballNote;
  if (!ballNote) return;
  const noteTime = (now - ballNote.t0) / 1000;
  if (noteTime > 1.7) {
    state.ballNote = null;
    return;
  }
  let reducedMotion = LESS_MOTION;
  ctx.save();
  if (ballNote.ok && noteTime < 0.75 && !reducedMotion) {
    const eased = 1 - (1 - noteTime / 0.75) * (1 - noteTime / 0.75);
    ctx.globalAlpha = 1 - noteTime / 0.75;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(ballNote.px, ballNote.py, 5 + eased * 7, 0, 7);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const q = i * 0.5236 + 0.2,
        R = 5 + eased * (12 + (i % 3) * 4);
      ctx.fillStyle = i % 3 ? (i % 3 > 1 ? '#FFB3D3' : '#fff') : ballNote.c;
      ctx.beginPath();
      ctx.arc(
        ballNote.px + Math.cos(q) * R,
        ballNote.py + Math.sin(q) * R + eased * eased * 3,
        1.25 * (1 - eased * 0.6),
        0,
        7,
      );
      ctx.fill();
    }
  }
  const p = Math.min(1, noteTime / 0.22),
    s = reducedMotion ? 1 : p < 1 ? 0.5 + 0.5 * p + Math.sin(p * Math.PI) * 0.25 : 1;
  ctx.globalAlpha = Math.min(1, (1.7 - noteTime) / 0.35);
  ctx.translate(ballNote.x, ballNote.y - (reducedMotion ? 0 : Math.min(3, noteTime * 3)));
  ctx.scale(s, s);
  ctx.font = '700 9px Fredoka,"Baloo 2",Nunito,sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ballNote.ok ? '#B3165F' : '#2A2D3A';
  ctx.lineWidth = 2.4;
  ctx.strokeText(ballNote.t, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillText(ballNote.t, 0, 0);
  ctx.restore();
}
function drawPoolBall(ctx, x, y, n, r, shadow) {
  r = r || PL.r;
  if (shadow !== false) {
    const gradient = ctx.createRadialGradient(x + r * 0.45, y + r * 0.6, 0, x + r * 0.45, y + r * 0.6, r * 1.25);
    gradient.addColorStop(0, 'rgba(0,0,0,.42)');
    gradient.addColorStop(0.7, 'rgba(0,0,0,.18)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x + r * 0.45, y + r * 0.6, r * 1.25, 0, Math.PI * 2);
    ctx.fill();
  }
  if (n > 8) {
    circ(ctx, x, y, r, '#FBF7EE');
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = ballColor(n);
    ctx.beginPath();
    ctx.moveTo(x - r, y - r * 0.52);
    ctx.quadraticCurveTo(x, y - r * 0.66, x + r, y - r * 0.52);
    ctx.lineTo(x + r, y + r * 0.52);
    ctx.quadraticCurveTo(x, y + r * 0.66, x - r, y + r * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else circ(ctx, x, y, r, n === 0 ? '#FBF7EE' : ballColor(n));
  if (n > 0) {
    circ(ctx, x, y, r * 0.58, '#FFFFFF');
    ctx.fillStyle = '#111';
    ctx.font = `900 ${(r * 0.8).toFixed(2)}px Nunito,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), x, y + r * 0.04);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }
  const gradient = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, 0, x, y, r);
  gradient.addColorStop(0, 'rgba(255,255,255,.75)');
  gradient.addColorStop(0.22, 'rgba(255,255,255,.12)');
  gradient.addColorStop(0.6, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,.34)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  circ(ctx, x - r * 0.36, y - r * 0.42, r * 0.16, 'rgba(255,255,255,.9)');
}
/*
 * Ball sprites (with cast shadow) drawn once per scale; per frame each ball is one drawImage. Cell =
 * 4r x 4r around the ball center.
 */
function poolBallSprites(scale) {
  const r = PL.r,
    cell = 4 * r,
    canvas = document.createElement('canvas');
  canvas.width = Math.ceil(16 * cell * scale);
  canvas.height = Math.ceil(cell * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  for (let n = 0; n < 16; n++) drawPoolBall(ctx, n * cell + cell / 2, cell / 2, n, r, true);
  return { cv: canvas, cell };
}
/* Table art (rails, felt, plates, pockets) is drawn once into an offscreen canvas. */
function poolTableArt(scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(100 * scale);
  canvas.height = Math.ceil(190 * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wood = ctx.createLinearGradient(0, 0, 100, 0);
  wood.addColorStop(0, '#4A1E10');
  wood.addColorStop(0.04, '#7B3520');
  wood.addColorStop(0.5, '#8A3F25');
  wood.addColorStop(0.96, '#7B3520');
  wood.addColorStop(1, '#4A1E10');
  ctx.fillStyle = wood;
  roundedRect(ctx, 0, 0, 100, 190, 5.5);
  ctx.fill();
  ctx.save();
  roundedRect(ctx, 0, 0, 100, 190, 5.5);
  ctx.clip();
  for (let i = 0; i < 140; i++) {
    const vert = i % 2 === 0,
      a = 0.05 + random() * 0.1;
    ctx.strokeStyle = random() < 0.5 ? `rgba(40,10,4,${a})` : `rgba(190,110,70,${a * 0.8})`;
    ctx.lineWidth = 0.12 + random() * 0.35;
    ctx.beginPath();
    if (vert) {
      const x = random() * 100,
        w = random() * 1.4;
      ctx.moveTo(x, 0);
      for (let y = 0; y <= 190; y += 10) ctx.lineTo(x + Math.sin(y * 0.05 + i) * w, y);
    } else {
      const y = random() * 190,
        w = random() * 1.1;
      ctx.moveTo(0, y);
      for (let x = 0; x <= 100; x += 10) ctx.lineTo(x, y + Math.sin(x * 0.08 + i) * w);
    }
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(0, 0, 0, 190);
  sheen.addColorStop(0, 'rgba(255,255,255,.08)');
  sheen.addColorStop(0.5, 'rgba(0,0,0,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 100, 190);
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,.5)';
  ctx.lineWidth = 0.5;
  roundedRect(ctx, 0.25, 0.25, 99.5, 189.5, 5.4);
  ctx.stroke();
  /* cushions */
  ctx.fillStyle = '#14706F';
  ctx.fillRect(PL.L - 2.4, PL.T - 2.4, PL.R - PL.L + 4.8, PL.B - PL.T + 4.8);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(PL.L - 2.4, PL.T - 2.4, PL.R - PL.L + 4.8, 0.5);
  ctx.fillRect(PL.L - 2.4, PL.T - 2.4, 0.5, PL.B - PL.T + 4.8);
  const felt = ctx.createRadialGradient(50, 95, 8, 50, 95, 112);
  felt.addColorStop(0, '#2CA5A2');
  felt.addColorStop(0.6, '#1F8A88');
  felt.addColorStop(1, '#0F5F5E');
  ctx.fillStyle = felt;
  ctx.fillRect(PL.L, PL.T, PL.R - PL.L, PL.B - PL.T);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = random() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.04)';
    ctx.fillRect(PL.L + random() * (PL.R - PL.L), PL.T + random() * (PL.B - PL.T), 0.35, 0.35);
  }
  // the cushions stand over the cloth: a soft shadow along each, deeper on the side away from the lamps
  for (const [x, y, toX, toY, strength] of [
    [PL.L, PL.T, 0, 5, 0.34],
    [PL.L, PL.T, 5, 0, 0.3],
    [PL.L, PL.B, 0, -3.5, 0.2],
    [PL.R, PL.T, -3.5, 0, 0.2],
  ]) {
    const shade = ctx.createLinearGradient(x, y, x + toX, y + toY);
    shade.addColorStop(0, `rgba(0,30,34,${strength})`);
    shade.addColorStop(0.4, `rgba(0,30,34,${strength * 0.35})`);
    shade.addColorStop(1, 'rgba(0,30,34,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(PL.L, PL.T, PL.R - PL.L, PL.B - PL.T);
  }
  ctx.fillStyle = 'rgba(255,255,255,.08)';
  ctx.fillRect(PL.L, PL.B - 0.6, PL.R - PL.L, 0.6);
  ctx.fillRect(PL.R - 0.6, PL.T, 0.6, PL.B - PL.T);
  ctx.strokeStyle = 'rgba(255,255,255,.16)';
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(PL.L, POOL_KITCHEN);
  ctx.lineTo(PL.R, POOL_KITCHEN);
  ctx.stroke();
  circ(ctx, 50, 55, 0.45, 'rgba(255,255,255,.22)');
  circ(ctx, 50, POOL_KITCHEN, 0.45, 'rgba(255,255,255,.22)');
  /* beveled cushions between pockets, cut at the jaws like a real table */
  const cush = (pts, ax, ay, bx, by) => {
    const gradient = ctx.createLinearGradient(ax, ay, bx, by);
    gradient.addColorStop(0, '#0F5E5C');
    gradient.addColorStop(0.55, '#1F8C89');
    gradient.addColorStop(1, '#2FB1AD');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,255,250,.35)';
    ctx.lineWidth = 0.25;
    ctx.beginPath();
    ctx.moveTo(pts[6], pts[7]);
    ctx.lineTo(pts[4], pts[5]);
    ctx.stroke();
  };
  {
    const o = 2.4,
      L = PL.L,
      Rr = PL.R,
      THREE = PL.T,
      B = PL.B;
    cush([10.5, THREE - o, 89.5, THREE - o, 87.5, THREE, 12.5, THREE], 0, THREE - o, 0, THREE);
    cush([10.5, B + o, 89.5, B + o, 87.5, B, 12.5, B], 0, B + o, 0, B);
    cush([L - o, 10.5, L - o, 89.5, L, 88, L, 12.5], L - o, 0, L, 0);
    cush([L - o, 100.5, L - o, 179.5, L, 177.5, L, 102], L - o, 0, L, 0);
    cush([Rr + o, 10.5, Rr + o, 89.5, Rr, 88, Rr, 12.5], Rr + o, 0, Rr, 0);
    cush([Rr + o, 100.5, Rr + o, 179.5, Rr, 177.5, Rr, 102], Rr + o, 0, Rr, 0);
    ctx.strokeStyle = 'rgba(255,210,170,.22)';
    ctx.lineWidth = 0.35;
    roundedRect(ctx, 1.2, 1.2, 97.6, 187.6, 4.6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 0.4;
    ctx.strokeRect(L - o - 0.2, THREE - o - 0.2, Rr - L + 2 * o + 0.4, B - THREE + 2 * o + 0.4);
    [
      [50, 48],
      [50, 142],
    ].forEach(([lx, ly]) => {
      // two lamps hang over the table
      const gradient = ctx.createRadialGradient(lx, ly, 0, lx, ly, 52);
      gradient.addColorStop(0, 'rgba(226,255,240,.2)');
      gradient.addColorStop(0.45, 'rgba(226,255,240,.1)');
      gradient.addColorStop(1, 'rgba(226,255,240,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(L, THREE, Rr - L, B - THREE);
    });
  }
  /* diamond sights */
  const dia = (x, y) => {
    ctx.fillStyle = '#F5ECD6';
    ctx.beginPath();
    ctx.moveTo(x, y - 0.75);
    ctx.lineTo(x + 0.5, y);
    ctx.lineTo(x, y + 0.75);
    ctx.lineTo(x - 0.5, y);
    ctx.closePath();
    ctx.fill();
  };
  [25, 37.5, 50, 62.5, 75].forEach(x => {
    if (x === 37.5 || x === 62.5) return;
    dia(x, 2.4);
    dia(x, 187.6);
  });
  [26, 48, 70, 120, 142, 164].forEach(y => {
    dia(2.3, y);
    dia(97.7, y);
  });
  /* metal plates + pockets */
  for (const [px, py, pocketRadius] of POCKETS) {
    const side = py === 95,
      w = side ? 2 * pocketRadius + 2.4 : 2 * pocketRadius + 4,
      h = side ? 2 * pocketRadius + 4.6 : 2 * pocketRadius + 4,
      x = px - w / 2 + (side ? (px < 50 ? -1.2 : 1.2) : px < 50 ? -1 : 1),
      y = py - h / 2 + (side ? 0 : py < 95 ? -1 : 1);
    const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
    gradient.addColorStop(0, '#FBF3DF');
    gradient.addColorStop(0.45, '#E3D3AE');
    gradient.addColorStop(0.55, '#F4E8CB');
    gradient.addColorStop(1, '#B9A57A');
    ctx.fillStyle = gradient;
    roundedRect(ctx, x, y, w, h, side ? 1.6 : 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,60,30,.45)';
    ctx.lineWidth = 0.3;
    ctx.stroke();
    [
      [x + 1, y + 1],
      [x + w - 1, y + 1],
      [x + 1, y + h - 1],
      [x + w - 1, y + h - 1],
    ].forEach(([sx, sy]) => circ(ctx, sx, sy, 0.32, 'rgba(90,70,40,.55)'));
    const pg = ctx.createRadialGradient(px - 0.6, py - 0.6, 0, px, py, pocketRadius);
    pg.addColorStop(0, '#000');
    pg.addColorStop(0.75, '#0B0B0B');
    pg.addColorStop(1, '#2A2A2A');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, pocketRadius - 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}
/* Wooden cue: tip, ferrule, maple shaft, joint, inlaid forearm, wrap, butt. Drawn along +x from 0 (tip) to CUE_LENGTH (butt). */
const CUE_LENGTH = 82;
function drawPoolCueArt(ctx, shadow) {
  const cueLength = CUE_LENGTH;
  const halfWidthAt = t => 0.42 + 0.55 * (t / cueLength);
  const seg = (a, b, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(a, -halfWidthAt(a));
    ctx.lineTo(b, -halfWidthAt(b));
    ctx.lineTo(b, halfWidthAt(b));
    ctx.lineTo(a, halfWidthAt(a));
    ctx.closePath();
    ctx.fill();
  };
  if (shadow) {
    seg(0, cueLength, '#000');
    return;
  }
  const maple = ctx.createLinearGradient(0, 0, cueLength, 0);
  maple.addColorStop(0, '#F3DDAF');
  maple.addColorStop(1, '#D9B37A');
  seg(0, 0.8, '#4C78A8');
  seg(0.8, 2.4, '#F7F2E6');
  seg(2.4, 48, maple);
  seg(48, 49.2, '#C9CDD3');
  seg(49.2, 64, '#6A2F17');
  ctx.fillStyle = '#EED9AE';
  for (let i = 0; i < 4; i++) {
    const a = 49.2,
      b = a + (i % 2 ? 9 : 12),
      s = i < 2 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(a, s * halfWidthAt(a) * 0.15);
    ctx.lineTo(b, s * 0.0);
    ctx.lineTo(a, s * halfWidthAt(a) * 0.85);
    ctx.closePath();
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  seg(64, 75, '#1E1E22');
  ctx.strokeStyle = 'rgba(255,255,255,.12)';
  ctx.lineWidth = 0.12;
  for (let t = 64.6; t < 75; t += 0.8) {
    ctx.beginPath();
    ctx.moveTo(t, -halfWidthAt(t));
    ctx.lineTo(t + 0.4, halfWidthAt(t));
    ctx.stroke();
  }
  seg(75, 80.6, '#4A200E');
  seg(80.6, cueLength, '#111');
  const gradient = ctx.createLinearGradient(0, -1, 0, 1);
  gradient.addColorStop(0, 'rgba(0,0,0,.25)');
  gradient.addColorStop(0.3, 'rgba(255,255,255,.32)');
  gradient.addColorStop(0.55, 'rgba(255,255,255,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,.32)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, -halfWidthAt(0));
  ctx.lineTo(cueLength, -halfWidthAt(cueLength));
  ctx.lineTo(cueLength, halfWidthAt(cueLength));
  ctx.lineTo(0, halfWidthAt(0));
  ctx.closePath();
  ctx.fill();
}
function poolCueSprite(scale) {
  const mk = sh => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((CUE_LENGTH + 1) * scale);
    canvas.height = Math.ceil(2.4 * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.translate(0.5, 1.2);
    drawPoolCueArt(ctx, sh);
    return canvas;
  };
  return { cue: mk(false), sh: mk(true) };
}
/* Draw the cue sprite with its tip at (x,y) pointing along ang, pulled back by `back`. */
function drawPoolCue(ctx, state, x, y, ang, back) {
  const sp = state.cueSp;
  if (!sp) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang + Math.PI);
  ctx.globalAlpha = 0.25;
  ctx.drawImage(sp.sh, back - 0.5 + 1, -1.2 + 1.3, CUE_LENGTH + 1, 2.4);
  ctx.globalAlpha = 1;
  ctx.drawImage(sp.cue, back - 0.5, -1.2, CUE_LENGTH + 1, 2.4);
  ctx.restore();
}
const poolTextWidths = new Map();
function poolCapsule(ctx, x, y, txt, won) {
  ctx.font = '900 4px Nunito,sans-serif';
  let w = poolTextWidths.get(txt);
  if (w == null) {
    w = ctx.measureText(txt).width + 9;
    poolTextWidths.set(txt, w);
  }
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  roundedRect(ctx, x - w / 2 + 0.3, y - 4.3 + 0.6, w, 8.6, 4.3);
  ctx.fill();
  ctx.fillStyle = won ? '#C93A80' : 'rgba(17,17,20,.72)';
  roundedRect(ctx, x - w / 2, y - 4.3, w, 8.6, 4.3);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y + 0.2);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}
/* what they did and that it is your turn, as long as both fit on the table */
function withYourShot(ctx, news) {
  const both = news + '. Your shot';
  ctx.font = '900 4px Nunito,sans-serif';
  return ctx.measureText(both).width < 84 ? both : news;
}
const poolSeenGet = id => {
  return Saved.get('gn-pool-seen-' + id);
};
const poolSeenSet = (id, sid) => {
  Saved.set('gn-pool-seen-' + id, sid);
};
function poolAimSetting() {
  return Saved.get('gn2-pool-aim') || 'long';
}
let poolHintState = null;
const poolHintOn = () => {
  if (poolHintState == null) {
    poolHintState = Saved.get('gn-hint-pool') !== '1';
  }
  return poolHintState;
};
const poolHintDone = () => {
  if (poolHintState === false) return;
  poolHintState = false;
  Saved.set('gn-hint-pool', '1');
};
/* ux: is a table point on the cue stick (behind the cue ball along the aim line)? */
function poolOnStick(cue, aim, tx, ty) {
  const dx = Math.cos(aim),
    dy = Math.sin(aim),
    rx = tx - cue.x,
    ry = ty - cue.y,
    back = -(rx * dx + ry * dy),
    side = Math.abs(rx * dy - ry * dx);
  return back > PL.r + 0.6 && back < 70 && side < 5.5;
}
function poolSheet(h) {
  ui.modal = 'pool-info';
  const element = $('#modal');
  element.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${h}</div>`;
  element.hidden = false;
}
const poolWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/*
 * iOS: a store update or relayout must not rebuild the view (and detach the canvas) while a finger is
 * on the table. Deferred renders run when the gesture ends.
 */
{
  around(render, (next, ...args) => {
    const current = canvasGame.cur;
    if (current && current.st && current.st.gest && cur() && cur().type === 'pool') {
      ui.needRender = true;
      return;
    }
    return next(...args);
  });
}
/*
 * The static scene (gray gutters, avatars, trays, meter track, gear/?, table) is rendered once per
 * state into a layer; per frame it is one drawImage.
 */
function poolSceneLayer(view, game, artScale) {
  const width = poolDim.W,
    height = poolDim.H,
    pw = Math.ceil(width * artScale),
    ph = Math.ceil(height * artScale);
  let scene = view.st.scene;
  if (!scene || scene.width !== pw || scene.height !== ph) {
    scene = document.createElement('canvas');
    scene.width = pw;
    scene.height = ph;
  }
  const ctx = scene.getContext('2d');
  ctx.setTransform(artScale, 0, 0, artScale, 0, 0);
  // games-room carpet, warm in the middle
  const bgG = ctx.createRadialGradient(width / 2, height * 0.42, 10, width / 2, height * 0.5, height * 0.62);
  bgG.addColorStop(0, '#D9548F');
  bgG.addColorStop(0.55, '#B23A74');
  bgG.addColorStop(1, '#7C2352');
  ctx.fillStyle = bgG;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(255,255,255,.055)';
  for (let j = 0; j * 13 < height + 13; j++)
    for (let i = 0; i * 16 < width + 16; i++) {
      const px = i * 16 + (j % 2 ? 8 : 0),
        py = j * 13 + 4;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(j % 2 ? 0.35 : -0.35);
      ctx.beginPath();
      ctx.ellipse(0, 1, 1.75, 1.4, 0, 0, 7);
      ctx.fill();
      for (const q of [
        [-2.1, -0.7],
        [-0.75, -1.8],
        [0.75, -1.8],
        [2.1, -0.7],
      ]) {
        ctx.beginPath();
        ctx.ellipse(q[0], q[1], 0.62, 0.8, 0, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }
  ctx.save();
  ctx.translate(poolDim.dx, poolDim.dy);
  const opp = other(me),
    active = game.status === 'active';
  const gut = (x0, seat) => {
    const col = PLAYER_COLORS[seat],
      x = x0 + 7,
      on = active && game.turn === seat;
    if (on) {
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.95;
      roundedRect(ctx, x - 6.4, -1.2, 12.8, 24, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (seat === me) {
      ctx.fillStyle = '#8C8C94';
      roundedRect(ctx, x - 5, 0.2, 10, 5, 1.6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `700 4px ${CLOTH_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('You', x, 4.1);
    }
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath();
    ctx.arc(x, 12.8, 6, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, 12.2, 6, 0, 7);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, 12.2, 5.6, 0, 7);
    ctx.fill();
    if (!CH.drawHead(ctx, seat, x, 12.2, 5.3)) {
      ctx.fillStyle = '#fff';
      ctx.font = '900 5.6px Nunito,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(nameOf(seat).charAt(0).toUpperCase(), x, 14.4);
    }
    ctx.textAlign = 'center';
    if (on) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(x - 1.8, 19.4);
      ctx.lineTo(x + 1.8, 19.4);
      ctx.lineTo(x, 21.6);
      ctx.fill();
    }
    const grp = game.groups && game.groups[seat],
      sunk = grp
        ? game.balls
            .filter(options => options.in && options.n && options.n !== 8 && ballKind(options.n) === grp)
            .map(ball => ball.n)
        : [];
    if (grp) {
      const t = grp === 'solid' ? 'Solids' : 'Stripes';
      ctx.font = `600 3.7px ${CLOTH_FONT}`;
      const textWidth = Math.min(13.6, ctx.measureText(t).width + 2.4);
      ctx.fillStyle = 'rgba(17,17,20,.8)';
      roundedRect(ctx, x - textWidth / 2, 22.4, textWidth, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(t, x, 26.1);
    }
    for (let i = 0; i < 7; i++) {
      const y = 31 + i * 7.6;
      if (sunk[i]) drawPoolBall(ctx, x, y, sunk[i], 2.7, false);
      else {
        ctx.setLineDash([0.7, 0.7]);
        ctx.strokeStyle = 'rgba(255,255,255,.7)';
        ctx.lineWidth = 0.35;
        ctx.beginPath();
        ctx.arc(x, y, 2.7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.textAlign = 'left';
  };
  const plate = (x, seat, w) => {
    w = w || 60;
    const y = -poolDim.dy / 2 - 9.5 + 1.5,
      h = 19,
      col = PLAYER_COLORS[seat],
      on = active && game.turn === seat,
      grp = game.groups && game.groups[seat],
      ids = grp ? (grp === 'solid' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15]) : [],
      isIn = n => game.balls.some(options => options.n === n && options.in);
    ctx.fillStyle = 'rgba(50,8,32,.35)';
    roundedRect(ctx, x + 0.2, y + 1.2, w, h, 5.5);
    ctx.fill();
    ctx.fillStyle = on ? '#fff' : '#F9E9F1';
    roundedRect(ctx, x, y, w, h, 5.5);
    ctx.fill();
    if (on) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.1;
      roundedRect(ctx, x + 0.55, y + 0.55, w - 1.1, h - 1.1, 5);
      ctx.stroke();
    }
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x + 9.6, y + 9.5, 7, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 9.6, y + 9.5, 6.3, 0, 7);
    ctx.fill();
    if (!CH.drawHead(ctx, seat, x + 9.6, y + 9.5, 6)) {
      ctx.fillStyle = col;
      ctx.font = '900 6px Nunito,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(nameOf(seat).charAt(0).toUpperCase(), x + 9.6, y + 11.7);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2A2D3A';
    ctx.font = '800 4.6px "Fredoka","Baloo 2",Nunito,sans-serif';
    let shortName = seat === me ? 'You' : String(nameOf(seat)).replace(/^Bot (?=\S)/, '');
    const tag = grp ? (grp === 'solid' ? 'Solids' : 'Stripes') : on ? (seat === me ? 'Your shot' : 'Shooting') : '';
    ctx.font = '800 3.2px "Fredoka","Baloo 2",Nunito,sans-serif';
    const textWidth = tag ? ctx.measureText(tag).width + 4 : 0;
    ctx.font = '800 4.6px "Fredoka","Baloo 2",Nunito,sans-serif';
    if (ctx.measureText(shortName).width > w - 22 - textWidth - 2) shortName = shortName.replace(/^Bot /, '');
    while (shortName.length > 2 && ctx.measureText(shortName).width > w - 22 - textWidth - 2)
      shortName = shortName.slice(0, -1);
    ctx.fillText(shortName, x + 19, y + 7.2);
    if (tag) {
      ctx.fillStyle = on ? col : '#EBD3DF';
      roundedRect(ctx, x + w - 3 - textWidth, y + 3, textWidth, 5.4, 2.7);
      ctx.fill();
      ctx.fillStyle = on ? '#fff' : '#5B4552';
      ctx.font = '800 3.2px "Fredoka","Baloo 2",Nunito,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tag, x + w - 3 - textWidth / 2, y + 6.8);
      ctx.textAlign = 'left';
    }
    for (let i = 0; i < 7; i++) {
      const bx = x + 21.4 + i * (w < 60 ? 5.1 : 5.7),
        by = y + 13.6;
      if (grp) {
        ctx.globalAlpha = isIn(ids[i]) ? 1 : 0.34;
        drawPoolBall(ctx, bx, by, ids[i], 2.35, false);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = '#EBD3DF';
        ctx.beginPath();
        ctx.arc(bx, by, 2.2, 0, 7);
        ctx.fill();
      }
    }
  };
  if (poolDim.big) {
    plate(2, me, 56);
    plate(60, opp, 56);
  } else if (poolDim.pl) {
    plate(2.5, me);
    plate(65.5, opp);
  } else {
    ctx.save();
    ctx.translate(-poolDim.dx / 2, 0);
    gut(0, me);
    ctx.restore();
    ctx.save();
    ctx.translate(poolDim.dx / 2, 0);
    gut(114, opp);
    ctx.restore();
  }
  // the table stands on the carpet
  ctx.save();
  ctx.shadowColor = 'rgba(46,4,32,.6)';
  ctx.shadowBlur = 7 * artScale;
  ctx.shadowOffsetX = 1.2 * artScale;
  ctx.shadowOffsetY = 2.4 * artScale;
  ctx.fillStyle = '#4A1E10';
  roundedRect(ctx, PTX, POOL_MARGIN_Y, 100, 190, 5.5);
  ctx.fill();
  ctx.restore();
  ctx.drawImage(view.st.art, PTX, POOL_MARGIN_Y, 100, 190);
  /* left: power meter track */
  const mine = active && game.turn === me;
  ctx.save();
  ctx.translate(-poolDim.dx / 2, 0);
  ctx.globalAlpha = mine ? 1 : 0.4;
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  roundedRect(ctx, 3.3, 88.6, 8, 94, 4);
  ctx.fill();
  ctx.fillStyle = '#C9C9D1';
  roundedRect(ctx, 3, 88, 8, 94, 4);
  ctx.fill();
  ctx.fillStyle = '#9D9DA6';
  roundedRect(ctx, 4, 89, 6, 92, 3);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  /* right: spin label */
  ctx.save();
  ctx.translate(poolDim.dx / 2, 0);
  ctx.globalAlpha = mine ? 1 : 0.4;
  ctx.fillStyle = '#fff';
  ctx.font = '900 2.7px Nunito,sans-serif';
  ctx.textAlign = 'center';
  if (poolDim.big) {
    ctx.font = '800 3.6px Fredoka,"Baloo 2",Nunito,sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Spin', poolDim.sx - 9, poolDim.sy + 1.3);
  } else {
    ctx.font = `700 4.6px ${CLOTH_FONT}`;
    ctx.fillText('Spin', 121, 114.2);
  }
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
  ctx.restore();
  /* gear + help */
  const rb = (x, y) => {
    circ(ctx, x + 0.2, y + 0.5, 5.2, 'rgba(0,0,0,.15)');
    circ(ctx, x, y, 5.2, '#FFFFFF');
  };
  ctx.save();
  ctx.translate(-poolDim.dx / 2, 0);
  rb(7, 194);
  ctx.fillStyle = '#c93a80';
  ctx.save();
  ctx.translate(7, 194);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-0.55, -3.2, 1.1, 1.4);
  }
  circ(ctx, 0, 0, 2.3, '#c93a80');
  circ(ctx, 0, 0, 1, '#fff');
  ctx.restore();
  ctx.restore();
  if (!poolDim.big) {
    ctx.save();
    ctx.translate(poolDim.dx / 2, 0);
    rb(121, 194);
    ctx.fillStyle = '#c93a80';
    ctx.font = '900 6px Nunito,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 121, 196.2);
    ctx.textAlign = 'left';
    ctx.restore();
  }
  ctx.restore();
  return scene;
}
G.pool = {
  title: '8 Ball',
  blurb: 'Classic pool. Sink your group, then the 8.',
  /* ease of play: no setup sheet. The shell opens a 'new-pool' modal; we close it before paint and start the game. */
  modal() {
    Promise.resolve().then(() => {
      closeModal();
      this.start();
    });
    return '';
  },
  async start() {
    await create(
      base('pool', {
        balls: poolRack(),
        groups: { p1: null, p2: null },
        turn: me,
        lastShot: null,
        msg: '',
        hand: false,
      }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub(game) {
    const group = game.groups && game.groups[me],
      m =
        game.status === 'active' && game.turn === me && game.msg && game.lastShot && game.lastShot.by !== me
          ? ' · ' + game.msg
          : '';
    return (group ? `You have ${group}s` : 'Open table') + m;
  },
  canPlace(game) {
    return game.status === 'active' && game.turn === me && (!!game.hand || !game.lastShot);
  },
  view(game) {
    const can = game.status === 'active' && game.turn === me;
    const sr =
      game.status === 'done'
        ? game.winner === 'tie'
          ? 'It’s a tie!'
          : game.winner === me
            ? 'You won!'
            : `${nameHtml(game.winner)} won!`
        : can
          ? this.canPlace(game) && game.lastShot
            ? 'Ball in hand: drag the cue ball'
            : 'Your shot'
          : `${nameHtml(game.turn)} is shooting`;
    return `${head('8 Ball')}<p class="sr-only" role="status">${sr}${game.msg ? '. ' + esc(game.msg) : ''}</p><div class="cvwrap felt poolwrap bleed" id="cv-host"></div>${game.status === 'done' ? doneRow(game) : ''}`;
  },
  /* size the world to the free space after mount: table + gutters fill the screen. Measured every render, never cached. */
  after(game) {
    const host = document.getElementById('cv-host');
    if (!host || !canvasGame.cur) return;
    host.style.maxWidth = '';
    host.style.width = '';
    host.style.height = '';
    host.style.marginInline = '';
    const width = host.clientWidth,
      h = poolFreeHeight(host);
    if (width < 100 || h < 150) return;
    poolSize(width, h);
    const canvas = this.cv;
    if (Math.abs(canvas.W - poolDim.W) > 0.01 || Math.abs(canvas.H - poolDim.H) > 0.01) {
      canvas.W = poolDim.W;
      canvas.H = poolDim.H;
    }
    // Safari takes the height for a narrower box when only the shape is given, and cuts off the end of the table
    const fit = () => {
      host.style.aspectRatio = `${canvas.W} / ${canvas.H}`;
      host.style.height = (width * canvas.H) / canvas.W + 'px';
    };
    fit();
    mountCanvas(game, canvas);
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) {
      poolSize(width, h - over);
      canvas.W = poolDim.W;
      canvas.H = poolDim.H;
      fit();
      mountCanvas(game, canvas);
    }
    if (canvasGame.cur && canvasGame.cur.st) canvasGame.cur.st.sceneKey = null;
  },
  fire(pow) {
    const current = canvasGame.cur,
      game = cur();
    if (
      !current ||
      !game ||
      game.type !== 'pool' ||
      current.st.sim ||
      current.st.pending ||
      game.turn !== me ||
      game.status !== 'active' ||
      pow < 0.04
    )
      return;
    const state = current.st;
    poolHintDone();
    const id = shotId(),
      from = clone(state.balls),
      ang = +state.aim.toFixed(4),
      sp = [+state.spin.x.toFixed(3), +state.spin.y.toFixed(3)],
      spin = sp[0] || sp[1];
    pow = +pow.toFixed(3);
    state.seen = id;
    poolSeenSet(game.id, id);
    state.power = 0;
    state.place = null;
    state.aimV = state.aim;
    state.sim = poolSim(from, ang, pow, spin ? sp : null);
    state.sim.onBreak = !game.lastShot;
    state.onDone = s => {
      const patch = poolResolve(game, s, from);
      state.balls = patch.balls;
      patch.lastShot = { id, by: me, from, a: ang, p: pow };
      if (spin) patch.lastShot.sp = sp;
      state.pending = true;
      setTimeout(() => {
        state.pending = false;
        state.spin = { x: 0, y: 0 };
        upd(game, patch);
      }, 800);
    };
  },
  simulation: poolSim,
  currentState() {
    return canvasGame.cur ? canvasGame.cur.st : null;
  },

  dbg() {
    const current = canvasGame.cur,
      game = cur();
    if (!current || !game || game.type !== 'pool') return null;
    const state = current.st,
      cue = state.balls.find(ball => ball.n === 0);
    return {
      s: current.s,
      cue: cue && [cue.x + PTX + poolDim.dx, cue.y + POOL_MARGIN_Y + poolDim.dy],
      aim: state.aim,
      power: state.power,
      mode: state.mode,
      sim: !!state.sim,
      strike: !!state.strike,
      pending: !!state.pending,
      ls: game.lastShot && game.lastShot.id,
      turn: game.turn,
      hand: game.hand,
      gest: !!state.gest,
      simT: state.sim ? state.sim.t : null,
    };
  },
  cv: {
    W: 128,
    H: 204,
    init(view, game) {
      view.stMe = me;
      const sn = poolSeenGet(game.id),
        lastShot = game.lastShot,
        seen =
          lastShot && (lastShot.by === me || sn === lastShot.id || (sn == null && game.status !== 'active'))
            ? lastShot.id
            : sn;
      view.st = {
        balls: clone(game.balls),
        aim: -Math.PI / 2,
        aimV: -Math.PI / 2,
        power: 0,
        seen,
        sim: null,
        mode: null,
        spin: { x: 0, y: 0 },
        drops: [],
        strike: null,
        pending: false,
        place: null,
        art: null,
        artS: 0,
        sprites: null,
        cueSp: null,
        scene: null,
        sceneKey: null,
        gest: false,
        ptr: null,
        last: null,
        rect: null,
      };
      if (!view.poolPtr) {
        view.poolPtr = true;
        this.bind(view);
      }
    },
    /*
     * Pointer handling owned by the game: capture on the canvas, cached rect (no layout reads in
     * pointermove), pointercancel finishes the gesture with the last point.
     */
    bind(view) {
      const canvas = view.canvas;
      canvas.style.touchAction = 'none';
      const toW = event => {
        const rect = view.st.rect;
        return { x: (event.clientX - rect.l) / rect.s, y: (event.clientY - rect.t) / rect.s };
      };
      canvas.addEventListener(
        'pointerdown',
        event => {
          const state = view.st;
          if (!state || state.ptr != null) return;
          event.preventDefault();
          const rect = canvas.getBoundingClientRect();
          state.rect = { l: rect.left, t: rect.top, s: view.s };
          state.ptr = event.pointerId;
          state.last = toW(event);
          state.gest = true;
          attempt(() => canvas.setPointerCapture(event.pointerId));
          G.pool.cv.down(view, state.last, cur());
        },
        { passive: false },
      );
      canvas.addEventListener(
        'pointermove',
        event => {
          const state = view.st;
          if (!state || state.ptr !== event.pointerId) return;
          event.preventDefault();
          state.last = toW(event);
          if (state.mode) G.pool.cv.move(view, state.last, cur());
        },
        { passive: false },
      );
      const end = event => {
        const state = view.st;
        if (!state || state.ptr !== event.pointerId) return;
        const p = event.type === 'pointerup' ? toW(event) : state.last;
        state.ptr = null;
        G.pool.cv.up(view, p, cur());
        state.gest = false;
        if (ui.needRender) {
          ui.needRender = false;
          render();
        }
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.addEventListener('lostpointercapture', end);
    },
    sync(view, game) {
      if (view.stMe !== me && !view.st.sim && !view.st.pending && !view.st.strike) {
        const state = view.st,
          keep = { art: state.art, artS: state.artS, sprites: state.sprites, cueSp: state.cueSp };
        this.init(view, game);
        Object.assign(view.st, keep);
      }
      const state = view.st,
        lastShot = game.lastShot;
      state.sceneKey = null;
      if (state.sim || state.pending || state.strike) return;
      if (lastShot && lastShot.id !== state.seen) {
        state.seen = lastShot.id;
        poolSeenSet(game.id, lastShot.id);
        if (lastShot.by !== me) {
          state.sim = poolSim(lastShot.from, lastShot.a, lastShot.p, lastShot.sp);
          state.sim.onBreak = !game.balls.some(options => options.n === 8 && options.in);
          state.onDone = () => {
            const currentGame = cur();
            state.balls = clone(currentGame && currentGame.id === game.id ? currentGame.balls : game.balls);
          };
          return;
        }
      }
      state.balls = clone(game.balls);
      const key = (lastShot && lastShot.id) || 'start';
      if (state.place && state.place.k === key && G.pool.canPlace(game)) {
        const cue = state.balls.find(ball => ball.n === 0);
        if (cue && !cue.in) {
          cue.x = state.place.x;
          cue.y = state.place.y;
        }
      } else state.place = null;
    },
    step(view, dt) {
      const state = view.st,
        now = performance.now();
      if (state.strike && now - state.strike.t0 >= 100) {
        const pow = state.strike.pow;
        state.strike = null;
        G.pool.fire(pow);
      }
      if (state.sim) {
        state.sim.step(dt);
        while (state.sim.drops.length) {
          const drop = state.sim.drops.shift();
          drop.t0 = now;
          state.drops.push(drop);
          noteBallIn(state, drop, cur(), now);
          setTimeout(() => playEffect('clunk', { vol: 0.9 }), 150);
          navigator.vibrate(drop.n === 8 ? 40 : 22);
        }
        if (state.sim.done) {
          const sim = state.sim;
          state.sim = null;
          state.balls = sim.b.map(o => ({ n: o.n, x: o.x, y: o.y, in: o.in ? 1 : 0 }));
          if (state.onDone) state.onDone(sim);
        }
      }
      if (state.drops.length) state.drops = state.drops.filter(drop => now - drop.t0 < 360);
      /* aim view follows the aim with a 25ms time constant: removes touch sampling jitter without a visible lag */
      const d = poolWrap(state.aim - state.aimV);
      state.aimV = Math.abs(d) < 1e-4 ? state.aim : state.aimV + d * (1 - Math.exp(-dt / 0.025));
    },
    down(view, point, game) {
      const state = view.st;
      if (!game) return;
      point = { x: point.x - poolDim.dx, y: point.y - poolDim.dy };
      const gx = poolDim.dx / 2,
        pocketLeft = point.x + gx,
        pocketRight = point.x - gx;
      if (point.y > 184 && pocketLeft < 16) {
        state.mode = 'gear';
        return;
      }
      if (!poolDim.big && point.y > 184 && pocketRight > 112) {
        state.mode = 'help';
        return;
      }
      const can = game.turn === me && game.status === 'active' && !state.sim && !state.pending && !state.strike;
      if (!can) return;
      const tx = point.x - PTX,
        ty = point.y - POOL_MARGIN_Y;
      if (
        poolDim.big
          ? Math.hypot(pocketRight - poolDim.sx, point.y - poolDim.sy) < 9.5
          : pocketRight > 114.5 && Math.abs(point.y - 104) < 8
      ) {
        state.mode = 'spin';
        this.setSpin(view, pocketRight, point.y);
        return;
      }
      if (pocketLeft < 18 && point.y > 78 && point.y <= 184) {
        state.mode = 'power';
        state.py = point.y;
        state.power = 0;
        return;
      }
      const cue = state.balls.find(ball => ball.n === 0);
      const place = cue && !cue.in && G.pool.canPlace(game),
        dc = cue ? Math.hypot(tx - cue.x, ty - cue.y) : 99;
      if (place && dc < PL.r + 1.6) {
        state.mode = 'place';
        state.pdx = cue.x - tx;
        state.pdy = cue.y - ty;
        return;
      }
      if (cue && !cue.in && (poolOnStick(cue, state.aim, tx, ty) || (!place && dc < PL.r + 2.4))) {
        state.mode = 'pull';
        state.px0 = tx;
        state.py0 = ty;
        state.power = 0;
        return;
      }
      if (place && dc < 7) {
        state.mode = 'place';
        state.pdx = cue.x - tx;
        state.pdy = cue.y - ty;
        return;
      }
      if (cue && !cue.in) {
        state.mode = 'aim';
        state.a0 = Math.atan2(ty - cue.y, tx - cue.x);
      }
    },
    setSpin(view, px, py) {
      let x = (px - poolDim.sx) / poolDim.sr,
        y = (py - poolDim.sy) / poolDim.sr;
      const distance = Math.hypot(x, y);
      if (distance > 0.8) {
        x *= 0.8 / distance;
        y *= 0.8 / distance;
      }
      view.st.spin = { x, y };
    },
    move(view, point, game) {
      const state = view.st;
      if (!state.mode || !game) return;
      point = { x: point.x - poolDim.dx, y: point.y - poolDim.dy };
      const tx = point.x - PTX,
        ty = point.y - POOL_MARGIN_Y;
      if (state.mode === 'aim') {
        const cue = state.balls.find(ball => ball.n === 0);
        if (!cue) return;
        const angle = Math.atan2(ty - cue.y, tx - cue.x),
          far = Math.hypot(tx - cue.x, ty - cue.y);
        /*
         * rotate by the finger's angle change about the cue ball; close to the ball the change is
         * scaled down so it never jumps
         */
        const d = poolWrap(angle - state.a0) * Math.min(1, Math.max(0.12, far / 12));
        state.aim = poolWrap(state.aim + d);
        state.a0 = angle;
      } else if (state.mode === 'power') state.power = Math.max(0, Math.min(1, (point.y - state.py) / 62));
      else if (state.mode === 'pull') {
        const dx = Math.cos(state.aim),
          dy = Math.sin(state.aim),
          mx = tx - state.px0,
          my = ty - state.py0,
          back = -(mx * dx + my * dy),
          side = mx * dy - my * dx;
        if (state.power < 0.03 && Math.abs(side) > 6 && back < 3) {
          const cue = state.balls.find(ball => ball.n === 0);
          state.mode = 'aim';
          state.a0 = Math.atan2(ty - cue.y, tx - cue.x);

          state.power = 0;
          return;
        }
        state.power = Math.max(0, Math.min(1, back / 40));
      } else if (state.mode === 'spin') this.setSpin(view, point.x - poolDim.dx / 2, point.y);
      else if (state.mode === 'place') {
        const cue = state.balls.find(ball => ball.n === 0);
        if (!cue) return;
        const r = PL.r,
          first = !game.lastShot;
        const x = Math.max(PL.L + r, Math.min(PL.R - r, tx + state.pdx)),
          y = Math.max(first ? POOL_KITCHEN : PL.T + r, Math.min(PL.B - r, ty + state.pdy));
        const pocketOk = POCKETS.every(([px, py, pr]) => Math.hypot(x - px, y - py) > pr + r);
        if (
          pocketOk &&
          !state.balls.some(ball => ball.n && !ball.in && Math.hypot(ball.x - x, ball.y - y) < 2 * r + 0.1)
        ) {
          cue.x = +x.toFixed(2);
          cue.y = +y.toFixed(2);
          state.place = { k: (game.lastShot && game.lastShot.id) || 'start', x: cue.x, y: cue.y };
        }
      }
    },
    up(view, p, game) {
      const state = view.st,
        mode = state.mode;
      state.mode = null;
      if (mode === 'power' || mode === 'pull') {
        const power = state.power;
        if (power > 0.04) {
          state.strike = { t0: performance.now(), pow: power, from: power };
          playEffect('clack', { pitch: 0.8 + power * 0.4, vol: 0.5 + power * 0.6 });
          if (power > 0.8) setTimeout(() => hitFeel('light'), 110);
        } else state.power = 0;
      } else if (mode === 'gear') {
        const al = poolAimSetting();
        poolSheet(
          `<h2>Table settings</h2><p class="sub">Aim guide length</p><div class="opts"><button class="opt" aria-pressed="${al === 'long'}" data-act="pool-aim" data-v="long">Long</button><button class="opt" aria-pressed="${al === 'short'}" data-act="pool-aim" data-v="short">Short</button></div><div class="row"><button class="btn ghost" data-act="pool-spin0">Reset spin</button><button class="btn" data-act="close">Done</button></div>`,
        );
      } else if (mode === 'help')
        poolSheet(
          `<h2>How to play 8 Ball</h2><p class="sub"><b>Aim:</b> drag anywhere on the table to turn the cue around the cue ball. Drag far from the ball for finer control.</p><p class="sub"><b>Shoot:</b> pull the cue stick back from the cue ball and let go, or pull the cue on the left edge down. Further back hits harder.</p><p class="sub"><b>Spin:</b> drag the red dot on the small cue ball at the right edge. Top follows, bottom draws back, sides bend off the rails.</p><p class="sub"><b>Rules:</b> first ball sunk after the break sets your group. Hit your own group first. A foul gives the other player ball in hand: drag the cue ball anywhere. Clear your group, then sink the 8.</p><div class="row"><button class="btn" data-act="close">Got it</button></div>`,
        );
    },
    draw(view, ctx) {
      const state = view.st,
        game = cur();
      if (!game || game.type !== 'pool') return;
      const now = performance.now();
      const artScale = view.s * view.dpr;
      if (!state.art || Math.abs(state.artS - artScale) > 0.01) {
        state.art = poolTableArt(artScale);
        state.sprites = poolBallSprites(artScale);
        state.cueSp = poolCueSprite(artScale);
        state.artS = artScale;
        state.sceneKey = null;
      }
      const active = game.status === 'active',
        opp = other(me);
      const key = [
        artScale,
        poolDim.W,
        poolDim.H,
        game.turn,
        game.status,
        me,
        nameOf(me),
        nameOf(opp),
        game.groups && game.groups.p1,
        game.groups && game.groups.p2,
        game.balls
          .filter(ball => ball.in)
          .map(ball => ball.n)
          .join('.'),
      ].join('|');
      {
        const k2 = key + avatarKey();
        if (state.sceneKey !== k2) {
          state.scene = poolSceneLayer(view, game, artScale);
          state.sceneKey = k2;
        }
      }
      ctx.drawImage(state.scene, 0, 0, poolDim.W, poolDim.H);
      ctx.save();
      ctx.translate(poolDim.dx + PTX, poolDim.dy + POOL_MARGIN_Y);
      /* pocket drops: the ball slides into the pocket and shrinks, 360ms ease-out */
      for (const drop of state.drops) {
        const t = Math.min(1, (now - drop.t0) / 360),
          k = 1 - (1 - t) * (1 - t);
        const x = drop.x + (drop.px - drop.x) * k,
          y = drop.y + (drop.py - drop.y) * k;
        ctx.save();
        ctx.beginPath();
        ctx.arc(drop.px, drop.py, 5, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalAlpha = 1 - k * 0.7;
        drawPoolBall(ctx, x, y, drop.n, PL.r * (1 - k * 0.6), false);
        ctx.restore();
      }
      const sim = state.sim,
        balls = sim ? sim.b : state.balls,
        al = sim ? sim.alpha : 1,
        spr = state.sprites,
        cell = spr.cell,
        cs = cell * artScale;
      for (const ball of balls) {
        if (ball.in) continue;
        const x = al < 1 ? ball.px + (ball.x - ball.px) * al : ball.x,
          y = al < 1 ? ball.py + (ball.y - ball.py) * al : ball.y;
        ctx.drawImage(spr.cv, ball.n * cs, 0, cs, cs, x - cell / 2, y - cell / 2, cell, cell);
      }
      const myShot = !sim && !state.pending && game.turn === me && active;
      const cue = balls.find(ball => ball.n === 0);
      if (myShot && cue && !cue.in) {
        const dx = Math.cos(state.aimV),
          dy = Math.sin(state.aimV),
          long = poolAimSetting() !== 'short';
        if (G.pool.canPlace(game) && !state.strike) {
          const pul = 0.5 + 0.5 * Math.sin(now / 300);
          ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.35 * pul})`;
          ctx.lineWidth = 0.45;
          ctx.setLineDash([1.2, 1]);
          ctx.beginPath();
          ctx.arc(cue.x, cue.y, PL.r + 1.8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          if (!game.lastShot) {
            ctx.fillStyle = 'rgba(255,255,255,.05)';
            ctx.fillRect(PL.L, POOL_KITCHEN, PL.R - PL.L, PL.B - POOL_KITCHEN);
          }
        }
        if (!state.strike) {
          let best = null;
          for (const ball of balls) {
            if (ball.in || ball.n === 0) continue;
            const fx = ball.x - cue.x,
              fy = ball.y - cue.y,
              t = fx * dx + fy * dy;
            if (t <= 0) continue;
            const pd = Math.abs(fx * dy - fy * dx),
              R2 = 2 * PL.r;
            if (pd >= R2) continue;
            const tt = t - Math.sqrt(R2 * R2 - pd * pd);
            if (!best || tt < best.t) best = { t: tt, o: ball };
          }
          let len = best ? best.t : 300;
          const tx = dx > 0 ? (PL.R - PL.r - cue.x) / dx : dx < 0 ? (PL.L + PL.r - cue.x) / dx : 1e9,
            ty = dy > 0 ? (PL.B - PL.r - cue.y) / dy : dy < 0 ? (PL.T + PL.r - cue.y) / dy : 1e9;
          if (Math.min(tx, ty) < len) {
            len = Math.min(tx, ty);
            best = null;
          }
          const gx = cue.x + dx * len,
            gy = cue.y + dy * len;
          ctx.strokeStyle = 'rgba(255,255,255,.92)';
          ctx.lineWidth = 0.36;
          ctx.beginPath();
          ctx.moveTo(cue.x + dx * PL.r, cue.y + dy * PL.r);
          ctx.lineTo(gx - dx * PL.r, gy - dy * PL.r);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.22)';
          ctx.beginPath();
          ctx.arc(gx, gy, PL.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 0.4;
          ctx.stroke();
          if (best) {
            const nx = (best.o.x - gx) / (2 * PL.r),
              ny = (best.o.y - gy) / (2 * PL.r),
              dot = dx * nx + dy * ny,
              L1 = long ? 22 : 11;
            ctx.strokeStyle = 'rgba(255,255,255,.95)';
            ctx.lineWidth = 0.4;
            ctx.beginPath();
            ctx.moveTo(best.o.x + nx * PL.r, best.o.y + ny * PL.r);
            ctx.lineTo(best.o.x + nx * (PL.r + L1 * dot + 2), best.o.y + ny * (PL.r + L1 * dot + 2));
            ctx.stroke();
            const tx2 = dx - dot * nx,
              ty2 = dy - dot * ny,
              distance = Math.hypot(tx2, ty2);
            if (distance > 0.02) {
              ctx.strokeStyle = 'rgba(255,255,255,.7)';
              ctx.lineWidth = 0.36;
              ctx.beginPath();
              ctx.moveTo(gx, gy);
              ctx.lineTo(gx + tx2 * (long ? 12 : 6), gy + ty2 * (long ? 12 : 6));
              ctx.stroke();
            }
          }
        }
        let back = 2 + state.power * 18;
        if (state.strike) {
          const k = Math.min(1, (now - state.strike.t0) / 100);
          back = (2 + state.strike.from * 18) * (1 - k) + 0.1;
        }
        drawPoolCue(ctx, state, cue.x - dx * PL.r, cue.y - dy * PL.r, state.aimV, back);
      }
      if (game.status === 'done' && !sim)
        poolCapsule(ctx, 50, 95, game.winner === me ? 'You won!' : `${nameOf(game.winner)} won!`, game.winner === me);
      else if (active && game.turn !== me && !sim)
        poolCapsule(ctx, 50, 28, String(nameOf(game.turn)).replace(/^Bot (?=\S)/, '') + ' is aiming', false);
      else if (
        state.pending &&
        !state.ballNote &&
        !(typeof botEngine !== 'undefined' && botEngine.BOTN && botEngine.BOTN.includes(nameOf(opp)))
      )
        poolCapsule(ctx, 50, 28, 'Sent', false);
      else if (active && game.turn === me && !sim) {
        const hand = G.pool.canPlace(game) && game.lastShot;
        if (state.msgK !== (game.lastShot && game.lastShot.id)) {
          state.msgK = game.lastShot && game.lastShot.id;
          state.msgT = now;
        }
        const age = (now - (state.msgT || now)) / 1000;
        if (hand) poolCapsule(ctx, 50, 118, 'Ball in hand', false);
        else if (age < 3.2) {
          ctx.globalAlpha = Math.min(1, (3.2 - age) / 0.4);
          poolCapsule(
            ctx,
            50,
            118,
            game.msg && game.lastShot && game.lastShot.by !== me ? withYourShot(ctx, game.msg) : 'Your shot',
            false,
          );
          ctx.globalAlpha = 1;
        } else if (!state.mode && poolHintOn() && age < 7.5 && Math.abs(poolWrap(state.aim + Math.PI / 2)) <= 0.004)
          poolCapsule(ctx, 50, 118, 'Drag on the table to aim', false);
      }
      ctx.restore();
      if (state.ballNote) {
        ctx.save();
        ctx.translate(poolDim.dx + PTX, poolDim.dy + POOL_MARGIN_Y);
        drawBallNote(ctx, state, now);
        ctx.restore();
      }
      /* left: power meter fill (blue, bottom-up) + the cue inside it */
      ctx.save();
      ctx.translate(poolDim.dx / 2, poolDim.dy);
      const mine = myShot;
      ctx.globalAlpha = mine ? 1 : 0.4;
      const pull = state.strike ? state.strike.from * (1 - Math.min(1, (now - state.strike.t0) / 100)) : state.power;
      if (pull > 0) {
        const hh = Math.max(2, 92 * pull);
        const gradient = ctx.createLinearGradient(0, 181 - hh, 0, 181);
        gradient.addColorStop(0, '#8FD0FF');
        gradient.addColorStop(1, '#2F8BEA');
        ctx.fillStyle = gradient;
        roundedRect(ctx, 4, 181 - hh, 6, hh, 3);
        ctx.fill();
      }
      ctx.save();
      roundedRect(ctx, 4, 89, 6, 92, 3);
      ctx.clip();
      drawPoolCue(ctx, state, 7, 89 + pull * 60, -Math.PI / 2, 0);
      ctx.restore();
      if (mine && !pull) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(5, 84);
        ctx.lineTo(9, 84);
        ctx.lineTo(7, 86.4);
        ctx.fill();
      }
      if (
        mine &&
        !pull &&
        !state.strike &&
        poolHintOn() &&
        !state.mode &&
        (Math.abs(poolWrap(state.aim + Math.PI / 2)) > 0.004 || now - (state.msgT || now) > 7500)
      ) {
        const pulse = 0.5 + 0.5 * Math.sin(now / 320),
          yy = 148 + pulse * 4;
        ctx.save();
        ctx.globalAlpha = 0.8 + 0.2 * pulse;
        ctx.font = `600 4.2px ${CLOTH_FONT}`;
        const t1 = 'Pull the cue',
          t2 = 'down to shoot',
          textWidth = Math.max(ctx.measureText(t1).width, ctx.measureText(t2 + ' ↓').width) + 6,
          x0 = 13.5;
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        roundedRect(ctx, x0 + 0.3, yy - 6.4, textWidth, 12.4, 3);
        ctx.fill();
        ctx.fillStyle = '#2A2D3A';
        roundedRect(ctx, x0, yy - 7, textWidth, 12.4, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x0 + 0.2, yy - 3);
        ctx.lineTo(x0 - 2.6, yy - 0.8);
        ctx.lineTo(x0 + 0.2, yy + 1.4);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText(t1, x0 + 3, yy - 2.4);
        ctx.fillText(t2 + ' ↓', x0 + 3, yy + 2.4);
        ctx.restore();
        ctx.fillStyle = `rgba(242,85,154,${0.5 + 0.5 * pulse})`;
        ctx.beginPath();
        ctx.moveTo(4.2, 96 + pulse * 10);
        ctx.lineTo(9.8, 96 + pulse * 10);
        ctx.lineTo(7, 100 + pulse * 10);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      /* right: spin disc */
      ctx.save();
      ctx.translate(poolDim.dx + poolDim.dx / 2, poolDim.dy);
      ctx.globalAlpha = mine ? 1 : 0.4;
      {
        const X = poolDim.sx,
          Y = poolDim.sy,
          Q = poolDim.sr;
        if (poolDim.big) circ(ctx, X + 0.2, Y + 0.9, Q, 'rgba(50,8,32,.35)');
        circ(ctx, X, Y, Q, '#fff');
        ctx.strokeStyle = '#A8A8B0';
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.arc(X, Y, Q, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,.12)';
        ctx.lineWidth = 0.25;
        ctx.beginPath();
        ctx.moveTo(X - Q * 0.8, Y);
        ctx.lineTo(X + Q * 0.8, Y);
        ctx.moveTo(X, Y - Q * 0.8);
        ctx.lineTo(X, Y + Q * 0.8);
        ctx.stroke();
        circ(ctx, X + state.spin.x * Q, Y + state.spin.y * Q, Q * 0.24, '#E5262B');
        circ(ctx, X + state.spin.x * Q - Q * 0.06, Y + state.spin.y * Q - Q * 0.07, Q * 0.06, 'rgba(255,255,255,.6)');
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    },
  },
  async act(a, element, game) {
    if (a === 'pool-start' || a === 'pool-again') return this.start();
    if (a === 'pool-aim') {
      attempt(() => Saved.set('gn2-pool-aim', element.dataset.v));
      closeModal();
      return;
    }
    if (a === 'pool-spin0') {
      if (canvasGame.cur && canvasGame.cur.st.spin) canvasGame.cur.st.spin = { x: 0, y: 0 };
      closeModal();
      return;
    }
  },
};
/* the last shot rolls out and the words on the cloth are read before the result card comes up */
holdResultCard('pool', game => {
  const state = route.id === game.id && document.getElementById('cv-host') && G.pool.currentState();
  if (!state || !state.balls) return false;
  const shot = game.lastShot,
    now = performance.now();
  if (state.sim || state.strike || (shot && shot.id !== state.seen)) {
    state.restedAt = 0;
    return true;
  }
  state.restedAt ||= now;
  return now - state.restedAt < 1300;
});
