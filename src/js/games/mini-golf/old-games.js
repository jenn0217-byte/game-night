/* Mini Golf games that were started before the tile courses existed. They can still be opened, played and looked back at;
   a new game is always the one in game.js. */
/*
 * fixed-step physics accumulated from elapsed ms (deterministic at 60/120Hz), game-owned pointer
 * capture, cached course layer + HUD layer, calm 300 ms drop, in-scene turn line, auto "Sent". Data
 * shape unchanged. Holes 1-6 keep their original tee, cup, walls and posts (old saved games stay
 * playable).: holes 4 and 5 are par 4 (measured: hole 4 needs a 27% second putt for a 2-putt, hole 5
 * is a 3-leg zigzag); par only labels the stamp and card, totals decide the winner. Optional per-hole
 * extras: blocks [x,y,w,h] (big = floor cut-out, small = white block), wedge [x1,y1,x2,y2,x3,y3],
 * boost [x,y,w,h,deg] (yellow push tile), slope [x,y,w,h,deg] (ramp, rolls toward deg), rough
 * [x,y,w,h] (slow grass), kick [x,y,r] (springy bumper), mill [cx,cy,len,rad/s] (spinning windmill).
 */
const HOLES = [
  {
    par: 2,
    tee: [50, 140],
    cup: [50, 24],
    walls: [],
    bump: [],
    rough: [
      [6.4, 40, 12, 110],
      [81.6, 40, 12, 110],
    ],
  },
  {
    par: 3,
    tee: [25, 140],
    cup: [25, 24],
    walls: [[5, 82, 68, 82]],
    bump: [],
    boost: [[74, 94, 16, 20, -90]],
    rough: [[72, 8, 21, 14]],
  },
  {
    par: 3,
    tee: [50, 140],
    cup: [50, 22],
    walls: [
      [5, 85, 38, 85],
      [62, 85, 95, 85],
    ],
    bump: [[50, 52, 5]],
    rough: [
      [7, 98, 22, 42],
      [71, 98, 22, 42],
    ],
  },
  {
    par: 4,
    tee: [25, 28],
    cup: [75, 28],
    walls: [[50, 5, 50, 112]],
    bump: [
      [25, 128, 5],
      [75, 128, 5],
    ],
    wedge: [
      [5, 136, 5, 155, 24, 155],
      [95, 136, 95, 155, 76, 155],
    ],
    boost: [[62, 64, 26, 16, -90]],
  },
  {
    par: 4,
    tee: [80, 142],
    cup: [20, 22],
    walls: [
      [5, 58, 70, 58],
      [30, 104, 95, 104],
    ],
    bump: [],
    boost: [[34, 73, 18, 16, 0]],
    rough: [[64, 112, 28, 10]],
  },
  {
    par: 3,
    tee: [50, 142],
    cup: [50, 22],
    walls: [
      [5, 45, 38, 70],
      [95, 45, 62, 70],
    ],
    bump: [
      [30, 108, 5],
      [70, 108, 5],
      [50, 92, 3.2],
    ],
    rough: [
      [7, 7, 20, 16],
      [73, 7, 20, 16],
    ],
  },
  {
    par: 3,
    tee: [50, 142],
    cup: [50, 24],
    walls: [
      [5, 80, 36, 80],
      [64, 80, 95, 80],
    ],
    bump: [],
    mill: [50, 80, 15, 1.7],
    slope: [[30, 92, 40, 22, -90]],
    wedge: [
      [5, 5, 22, 5, 5, 22],
      [95, 5, 78, 5, 95, 22],
    ],
    rough: [
      [8, 122, 16, 30],
      [76, 122, 16, 30],
    ],
  },
  {
    par: 3,
    tee: [80, 142],
    cup: [20, 28],
    walls: [],
    bump: [],
    blocks: [[5, 52, 58, 103]],
    wedge: [[95, 5, 74, 5, 95, 26]],
    boost: [
      [68, 86, 22, 22, -90],
      [36, 20, 16, 16, 180],
    ],
    kick: [[52, 44, 3.4]],
  },
  {
    par: 4,
    tee: [50, 146],
    cup: [50, 18],
    walls: [
      [38, 14, 38, 5],
      [62, 14, 62, 5],
    ],
    bump: [],
    blocks: [],
    slope: [[6.4, 104, 87.2, 14, 90, 30]],
    kick: [
      [29, 64, 4],
      [71, 64, 4],
    ],
    wedge: [
      [5, 56, 18, 70, 5, 84],
      [95, 56, 82, 70, 95, 84],
    ],
    rough: [
      [7, 7, 22, 20],
      [71, 7, 22, 20],
    ],
  },
];
/* last replayed/own shot per game, kept on this phone so a fresh open replays the opponent's unseen shot once */
const golfSeenGet = id => {
  return Saved.get('gn-golf-seen-' + id);
};
const golfSeenSet = (id, sid) => {
  Saved.set('gn-golf-seen-' + id, sid);
};
const golfHintSeen = () => {
    return Saved.get('gn-hint-golf') === '1';
  },
  golfHintDone = () => {
    Saved.set('gn-hint-golf', '1');
  };
const GOLF_BOX = [
  [5, 5, 95, 5],
  [95, 5, 95, 155],
  [95, 155, 5, 155],
  [5, 155, 5, 5],
];
const GOLF_WALL_RADIUS = 1.4,
  GOLF_BALL_RADIUS = 2.2,
  GOLF_STEP = 1 / 240,
  GOLF_MAX_SPEED = 205,
  GOLF_SINK = 0.3,
  GOLF_STAMP = 1.2,
  GOLF_SENT = 0.8;
const golfHoleCount = game => (game && game.n ? game.n : 6);
/* the 100x160 course sits inside a world sized to the real free space (scene fills the screen); HUD band on top */
const GOLF_DESIGN = { dx: 0, dy: 24, W: 100, H: 184, HUD: 24 };
const GOLF_CACHE = { layer: new Map(), tw: new Map(), mill: new Map() };
function golfCacheGet(m, key, make, max) {
  let v = m.get(key);
  if (v) return v;
  v = make();
  m.set(key, v);
  if (m.size > (max || 4)) {
    m.delete(m.keys().next().value);
  }
  return v;
}
/*
 * iOS: a store update or relayout must not rebuild the view (and detach the canvas) while a finger is
 * on the course. Deferred renders run when the gesture ends.
 */
{
  around(render, (next, ...args) => {
    const current = canvasGame.cur;
    if (current && current.st && current.st.gest && cur() && cur().type === 'golf') {
      ui.needRender = true;
      return;
    }
    return next(...args);
  });
}
function golfFreeHeight(host) {
  const wrap = host.closest('.wrap'),
    v = host.parentNode;
  let after = 0;
  const gap = parseFloat(getComputedStyle(v).rowGap) || 0;
  for (let sibling = host.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
    if (getComputedStyle(sibling).position === 'fixed') continue;
    after += sibling.offsetHeight + gap;
  }
  const pb =
    (wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0) +
    (parseFloat(getComputedStyle(host).marginBottom) || 0);
  const vh = Math.min(
    window.innerHeight,
    window.visualViewport ? Math.round(window.visualViewport.height) : window.innerHeight,
  );
  return Math.floor(vh - host.getBoundingClientRect().top - after - pb - 1);
}
const GOLF_GAP = 14;
function golfSize(width, h) {
  const k = Math.min(width / 100, h / (160 + GOLF_DESIGN.HUD + GOLF_GAP));
  GOLF_DESIGN.W = +(width / k).toFixed(3);
  GOLF_DESIGN.H = +(h / k).toFixed(3);
  GOLF_DESIGN.dx = (GOLF_DESIGN.W - 100) / 2;
  GOLF_DESIGN.dy = GOLF_DESIGN.HUD + Math.max(0, (GOLF_DESIGN.H - GOLF_DESIGN.HUD - 160 - GOLF_GAP) * 0.5);
}
const golfBig = block => block[2] > 12 && block[3] > 12;
function golfGeo(hole) {
  const H = HOLES[hole] || HOLES[0];
  if (H._geo) return H._geo;
  const segs = [...GOLF_BOX, ...(H.walls || [])];
  (H.blocks || []).forEach(([x, y, w, h]) =>
    segs.push([x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]),
  );
  (H.wedge || []).forEach(t => segs.push([t[0], t[1], t[2], t[3]], [t[2], t[3], t[4], t[5]], [t[4], t[5], t[0], t[1]]));
  const dir = d => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
  return (H._geo = {
    H,
    segs,
    posts: H.bump || [],
    kicks: H.kick || [],
    boost: (H.boost || []).map(b => ({ x: b[0], y: b[1], w: b[2], h: b[3], d: dir(b[4]) })),
    slope: (H.slope || []).map(b => ({ x: b[0], y: b[1], w: b[2], h: b[3], d: dir(b[4]), k: b[5] || 75 })),
    rough: H.rough || [],
    mill: H.mill || null,
  });
}
const isInBox = (b, r) => b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h;
/*
 * Fixed 240 steps/s accumulated from elapsed ms (clamped at 50 ms, at most 14 steps per frame);
 * positions interpolated for drawing.
 *    Rolling friction v' = -(1.2 v + 18): a soft putt stops in ~1 s, a full one in ~2.2 s, smooth to
 *    the end.
 */
function golfSim(hole, x, y, vx, vy, mp) {
  const geometry = golfGeo(hole),
    height = geometry.H,
    b = { x, y, vx, vy, r: GOLF_BALL_RADIUS, m: 1 };
  return {
    b,
    px: x,
    py: y,
    hole,
    inCup: false,
    ent: null,
    t: 0,
    acc: 0,
    ma: mp || 0,
    kf: {},
    done: false,
    near: 1e9,
    step(dt) {
      const h = GOLF_STEP;
      this.acc += Math.min(0.05, Math.max(0, dt));
      let n = 0;
      while (this.acc >= h && !this.done && n < 14) {
        this.px = this.b.x;
        this.py = this.b.y;
        this.sub(h);
        this.acc -= h;
        n++;
      }
      if (this.done) this.acc = 0;
    },
    pos() {
      const ball = this.b;
      if (this.done) return [ball.x, ball.y];
      const k = Math.min(1, this.acc / GOLF_STEP);
      return [this.px + (ball.x - this.px) * k, this.py + (ball.y - this.py) * k];
    },
    sub(h) {
      const ball = this.b;
      this.t += h;
      damp(ball, 1.2, 18, h);
      for (const r of geometry.rough)
        if (ball.x > r[0] && ball.x < r[0] + r[2] && ball.y > r[1] && ball.y < r[1] + r[3]) {
          damp(ball, 1.6, 26, h);
          break;
        }
      for (const slope of geometry.slope)
        if (isInBox(ball, slope)) {
          ball.vx += slope.d[0] * slope.k * h;
          ball.vy += slope.d[1] * slope.k * h;
        }
      for (const s of geometry.boost)
        if (isInBox(ball, s)) {
          const al = ball.vx * s.d[0] + ball.vy * s.d[1];
          if (al < 170) {
            ball.vx += s.d[0] * 520 * h;
            ball.vy += s.d[1] * 520 * h;
          }
        }
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      ball.r = GOLF_BALL_RADIUS + GOLF_WALL_RADIUS;
      for (const w of geometry.segs) segHit(ball, w[0], w[1], w[2], w[3], 0.72);
      if (geometry.mill) {
        const [cx, cy, L, sp] = geometry.mill;
        this.ma = (mp || 0) + sp * this.t;
        ball.r = GOLF_BALL_RADIUS + 1.2;
        for (let k = 0; k < 4; k++) {
          const a = this.ma + (k * Math.PI) / 2,
            ex = cx + Math.cos(a) * L,
            ey = cy + Math.sin(a) * L;
          const dx = ex - cx,
            dy = ey - cy,
            LL = dx * dx + dy * dy;
          let tt = ((ball.x - cx) * dx + (ball.y - cy) * dy) / LL;
          tt = Math.max(0, Math.min(1, tt));
          const px = cx + dx * tt,
            py = cy + dy * tt,
            bvx = -sp * (py - cy),
            bvy = sp * (px - cx);
          ball.vx -= bvx;
          ball.vy -= bvy;
          segHit(ball, cx, cy, ex, ey, 0.6);
          ball.vx += bvx;
          ball.vy += bvy;
        }
      }
      ball.r = GOLF_BALL_RADIUS;
      for (const [cx, cy, cr] of geometry.posts) ballHit({ x: cx, y: cy, r: cr, vx: 0, vy: 0, m: 1e9 }, ball, 0.92);
      if (geometry.mill) ballHit({ x: geometry.mill[0], y: geometry.mill[1], r: 3, vx: 0, vy: 0, m: 1e9 }, ball, 0.8);
      geometry.kicks.forEach(([cx, cy, cr], i) => {
        if (ballHit({ x: cx, y: cy, r: cr, vx: 0, vy: 0, m: 1e9 }, ball, 1.25)) {
          this.kf[i] = this.t;
          const distance = Math.hypot(ball.vx, ball.vy);
          if (distance < 80 && distance > 0) {
            ball.vx *= 80 / distance;
            ball.vy *= 80 / distance;
          }
        }
      });
      const distance = Math.hypot(ball.x - height.cup[0], ball.y - height.cup[1]),
        speed = Math.hypot(ball.vx, ball.vy);
      if (distance < this.near) this.near = distance;
      if (distance < 3.1 && speed < 95) {
        this.inCup = true;
        this.ent = [ball.x, ball.y, ball.vx, ball.vy];
        ball.x = height.cup[0];
        ball.y = height.cup[1];
        ball.vx = ball.vy = 0;
        this.done = true;
        return;
      }
      if (distance < 4.2 && speed < 140) {
        ball.vx += (height.cup[0] - ball.x) * 40 * h;
        ball.vy += (height.cup[1] - ball.y) * 40 * h;
      }
      const onSlope = geometry.slope.some(s => isInBox(ball, s));
      if ((speed < 1.2 && this.t > 0.05 && !onSlope) || this.t > 12) {
        ball.vx = ball.vy = 0;
        this.done = true;
      }
    },
  };
}
function golfStampOf(st, par, sunk) {
  if (!sunk) return { t: 'MAX STROKES', c: '#76767E' };
  if (st === 1) return { t: 'HOLE IN ONE!', c: '#E0A800' };
  const d = st - par;
  return d <= -3
    ? { t: 'ALBATROSS!', c: '#00B36B' }
    : d === -2
      ? { t: 'EAGLE!', c: '#00B36B' }
      : d === -1
        ? { t: 'BIRDIE!', c: '#00B36B' }
        : d === 0
          ? { t: 'PAR', c: '#1F6BFF' }
          : d === 1
            ? { t: 'BOGEY', c: '#FF7A00' }
            : d === 2
              ? { t: 'DOUBLE BOGEY', c: '#FF3B30' }
              : { t: `+${d}`, c: '#FF3B30' };
}
/* one-word reason for a near miss, relative to the line from where the putt started to the cup */
function golfMissWord(from, cup, end) {
  const ux = cup[0] - from[0],
    uy = cup[1] - from[1],
    distance = Math.hypot(ux, uy) || 1,
    ex = end[0] - cup[0],
    ey = end[1] - cup[1],
    al = (ex * ux + ey * uy) / distance,
    ac = (ex * uy - ey * ux) / distance;
  return Math.abs(al) > Math.abs(ac) ? (al < 0 ? 'SHORT' : 'LONG') : ac > 0 ? 'LEFT' : 'RIGHT';
}
function golfCard(game, cls) {
  const N = golfHoleCount(game),
    HS = HOLES.slice(0, N),
    tot = p => (game.card[p] || []).reduce((a, b) => a + b, 0);
  const cell = (p, i) => {
    const v = (game.card[p] || [])[i];
    if (v == null) return '<td></td>';
    const d = v - HS[i].par,
      k = v === 1 ? 'ace' : d < 0 ? 'under' : d === 0 ? 'par' : d === 1 ? 'over' : 'over2';
    return `<td><span class="gst ${k}">${v}</span></td>`;
  };
  return `<div class="${cls}"><table><tr><th>Hole</th>${HS.map((_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr><tr class="gpar"><th>Par</th>${HS.map(h => `<td>${h.par}</td>`).join('')}<td>${HS.reduce((a, h) => a + h.par, 0)}</td></tr>${P.map(p => `<tr class="${p}"><th>${nameHtml(p)}</th>${HS.map((_, i) => cell(p, i)).join('')}<td><b>${tot(p)}</b></td></tr>`).join('')}</table>
    <div class="gleg"><span><i class="gst ace">1</i>Ace</span><span><i class="gst under">2</i>Under</span><span><i class="gst par">3</i>Par</span><span><i class="gst over">4</i>Over</span></div></div>`;
}
function golfSurround(ctx, hole) {
  const width = GOLF_DESIGN.W,
    height = GOLF_DESIGN.H;
  let sd = hole * 331 + 7;
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#EEF0F3');
  gradient.addColorStop(1, '#DADDE3');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(120,124,135,.16)';
  ctx.lineWidth = 0.25;
  for (let x = GOLF_DESIGN.dx % 10; x <= width; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = GOLF_DESIGN.dy % 10; y <= height; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = random() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(110,115,125,.12)';
    ctx.fillRect(random() * width, random() * height, 0.4, 0.4);
  }
  const shrub = (x, y, r) => {
    circ(ctx, x + 0.6, y + 1, r, 'rgba(0,0,0,.15)');
    const pal = ['#1F7A3A', '#2A9148', '#3BAA58', '#5CC172'];
    for (let i = 0; i < 14; i++) {
      const a = random() * 6.28,
        d = random() * r * 0.7;
      circ(
        ctx,
        x + Math.cos(a) * d,
        y + Math.sin(a) * d,
        r * (0.35 + random() * 0.25),
        pal[Math.min(3, Math.floor(random() * 4))],
      );
    }
    for (let i = 0; i < 5; i++) {
      const a = random() * 6.28,
        d = random() * r * 0.8;
      const fc = ['#FF5A7A', '#FFD60A', '#FFFFFF', '#FF8A3D'][Math.floor(random() * 4)];
      circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.55, fc);
    }
  };
  if (GOLF_DESIGN.dx > 4) {
    for (const side of [0, 1]) {
      const x0 = side ? GOLF_DESIGN.dx + 100 + 1.5 : 1,
        w = GOLF_DESIGN.dx - 2.5;
      if (w < 3) continue;
      for (let y = GOLF_DESIGN.dy + 6; y < GOLF_DESIGN.dy + 156; y += 22 + random() * 10)
        shrub(x0 + w / 2, y, Math.min(w * 0.45, 5.5));
    }
  }
  const hb = ctx.createLinearGradient(0, 0, 0, GOLF_DESIGN.dy);
  hb.addColorStop(0, '#2F9A4F');
  hb.addColorStop(1, '#27873F');
  ctx.fillStyle = hb;
  ctx.fillRect(0, 0, width, GOLF_DESIGN.dy - 3);
  for (let x = 0; x < width; x += 2.2) {
    circ(ctx, x, GOLF_DESIGN.dy - 3, 1.8 + random() * 1.2, ['#2A8E47', '#33A353', '#24803C'][Math.floor(random() * 3)]);
  }
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  ctx.fillRect(0, GOLF_DESIGN.dy - 1.4, width, 1.2);
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = random() < 0.5 ? 'rgba(190,240,170,.25)' : 'rgba(10,50,20,.2)';
    ctx.beginPath();
    ctx.ellipse(random() * width, random() * (GOLF_DESIGN.dy - 4), 0.8, 0.4, random() * 3, 0, 6.28);
    ctx.fill();
  }
}
/*
 * course layer: surround, green, rough, slopes, tee, walls, boost tile bases, bumper bases, cup.
 * Built once per (hole, size), kept across re-mounts.
 */
function golfLayer(view, hole) {
  const width = view.canvas.width,
    height = view.canvas.height,
    key = hole + ':' + width + 'x' + height + ':' + GOLF_DESIGN.dx.toFixed(2) + ':' + GOLF_DESIGN.dy.toFixed(2);
  return golfCacheGet(
    GOLF_CACHE.layer,
    key,
    () => {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const ctx = off.getContext('2d');
      if (!ctx) return off;
      ctx.scale(width / GOLF_DESIGN.W, height / GOLF_DESIGN.H);
      golfSurround(ctx, hole);
      ctx.translate(GOLF_DESIGN.dx, GOLF_DESIGN.dy);
      const geometry = golfGeo(hole),
        holeNow = geometry.H;
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      roundedRect(ctx, 1.2, 2.2, 100, 160, 3);
      ctx.fill();
      ctx.fillStyle = '#D9DCE2';
      roundedRect(ctx, 0, 0, 100, 160, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,124,135,.13)';
      ctx.lineWidth = 0.25;
      for (let x = 0; x <= 100; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 160);
        ctx.stroke();
      }
      for (let y = 0; y <= 160; y += 10) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(100, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#1E9C4A';
      ctx.fillRect(4, 4, 92, 152);
      const gradient = ctx.createLinearGradient(0, 5, 0, 155);
      gradient.addColorStop(0, '#2FC25E');
      gradient.addColorStop(1, '#27B253');
      ctx.fillStyle = gradient;
      ctx.fillRect(5, 5, 90, 150);
      ctx.save();
      ctx.beginPath();
      ctx.rect(5, 5, 90, 150);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      for (let y = 5; y < 155; y += 10) ctx.fillRect(5, y, 90, 5);
      let sd = hole * 977 + 13;
      const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      ctx.fillStyle = 'rgba(10,80,30,.10)';
      for (let i = 0; i < 520; i++) {
        ctx.fillRect(5 + random() * 90, 5 + random() * 150, 0.35, 0.9);
      }
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      for (let i = 0; i < 260; i++) {
        ctx.fillRect(5 + random() * 90, 5 + random() * 150, 0.3, 0.7);
      }
      for (const r of geometry.rough) {
        ctx.fillStyle = '#1C8C40';
        roundedRect(ctx, r[0], r[1], r[2], r[3], 2.5);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,40,10,.22)';
        for (let i = 0; i < r[2] * r[3] * 0.5; i++)
          ctx.fillRect(r[0] + random() * r[2], r[1] + random() * r[3], 0.35, 1.1);
        ctx.fillStyle = 'rgba(120,220,140,.18)';
        for (let i = 0; i < r[2] * r[3] * 0.2; i++)
          ctx.fillRect(r[0] + random() * r[2], r[1] + random() * r[3], 0.3, 0.8);
      }
      for (const slope of geometry.slope) {
        const ang = Math.atan2(slope.d[1], slope.d[0]),
          cx = slope.x + slope.w / 2,
          cy = slope.y + slope.h / 2,
          ext = (Math.abs(slope.d[0]) * slope.w) / 2 + (Math.abs(slope.d[1]) * slope.h) / 2;
        const gradient = ctx.createLinearGradient(
          cx - slope.d[0] * ext,
          cy - slope.d[1] * ext,
          cx + slope.d[0] * ext,
          cy + slope.d[1] * ext,
        );
        gradient.addColorStop(0, '#5FDB82');
        gradient.addColorStop(1, '#1F9E48');
        ctx.fillStyle = gradient;
        ctx.fillRect(slope.x, slope.y, slope.w, slope.h);
        ctx.fillStyle = 'rgba(0,0,0,.16)';
        if (Math.abs(slope.d[1]) > 0.5) {
          ctx.fillRect(slope.x, slope.y + (slope.d[1] > 0 ? slope.h - 1 : 0), slope.w, 1);
        } else ctx.fillRect(slope.x + (slope.d[0] > 0 ? slope.w - 1 : 0), slope.y, 1, slope.h);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.lineWidth = 0.7;
        ctx.lineCap = 'round';
        const span = Math.abs(slope.d[0]) * slope.h + Math.abs(slope.d[1]) * slope.w;
        for (let a = -span / 2 + 6; a < span / 2 - 3; a += 12)
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath();
            ctx.moveTo(k * 4 - 1.4, a - 2);
            ctx.lineTo(k * 4 + 1.4, a);
            ctx.lineTo(k * 4 - 1.4, a + 2);
            ctx.stroke();
          }
        ctx.restore();
      }
      ctx.restore();
      const [tx, ty] = holeNow.tee;
      ctx.fillStyle = 'rgba(0,0,0,.12)';
      roundedRect(ctx, tx - 8 + 0.5, ty - 5 + 0.7, 16, 10, 2);
      ctx.fill();
      ctx.fillStyle = '#5BD27E';
      roundedRect(ctx, tx - 8, ty - 5, 16, 10, 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 0.4;
      roundedRect(ctx, tx - 7, ty - 4, 14, 8, 1.5);
      ctx.stroke();
      circ(ctx, tx - 5.5, ty + 2.6, 0.8, '#fff');
      circ(ctx, tx + 5.5, ty + 2.6, 0.8, '#fff');
      for (const block of holeNow.blocks || [])
        if (golfBig(block)) {
          ctx.fillStyle = '#E3E5EA';
          ctx.fillRect(block[0], block[1], block[2], block[3]);
          ctx.save();
          ctx.beginPath();
          ctx.rect(block[0], block[1], block[2], block[3]);
          ctx.clip();
          ctx.strokeStyle = 'rgba(120,124,135,.13)';
          ctx.lineWidth = 0.25;
          for (let x = 0; x <= 100; x += 10) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 160);
            ctx.stroke();
          }
          for (let y = 0; y <= 160; y += 10) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(100, y);
            ctx.stroke();
          }
          ctx.restore();
        }
      /* boost tile bases (arrows animate per frame) */
      for (const s of geometry.boost) {
        ctx.fillStyle = 'rgba(0,0,0,.18)';
        roundedRect(ctx, s.x + 0.5, s.y + 0.8, s.w, s.h, 2);
        ctx.fill();
        ctx.fillStyle = '#FFD60A';
        roundedRect(ctx, s.x, s.y, s.w, s.h, 2);
        ctx.fill();
        ctx.strokeStyle = '#E8B800';
        ctx.lineWidth = 0.5;
        roundedRect(ctx, s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1, 1.6);
        ctx.stroke();
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const drawWall = w => {
        ctx.beginPath();
        ctx.moveTo(w[0], w[1]);
        ctx.lineTo(w[2], w[3]);
        ctx.stroke();
      };
      const shapes = ctx => {
        for (const block of holeNow.blocks || [])
          if (!golfBig(block)) {
            ctx.fillRect(block[0], block[1], block[2], block[3]);
          }
        for (const t of holeNow.wedge || []) {
          ctx.beginPath();
          ctx.moveTo(t[0], t[1]);
          ctx.lineTo(t[2], t[3]);
          ctx.lineTo(t[4], t[5]);
          ctx.closePath();
          ctx.fill();
        }
      };
      ctx.save();
      ctx.translate(1, 1.5);
      ctx.strokeStyle = 'rgba(0,30,10,.28)';
      ctx.fillStyle = 'rgba(0,30,10,.28)';
      ctx.lineWidth = GOLF_WALL_RADIUS * 2 + 0.4;
      geometry.segs.forEach(drawWall);
      shapes(ctx);
      for (const [x, y, r] of geometry.posts) circ(ctx, x, y, r, 'rgba(0,30,10,.28)');
      ctx.restore();
      ctx.fillStyle = '#FFFFFF';
      shapes(ctx);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = GOLF_WALL_RADIUS * 2;
      geometry.segs.forEach(drawWall);
      ctx.strokeStyle = 'rgba(0,0,0,.07)';
      ctx.lineWidth = 0.35;
      ctx.save();
      ctx.translate(0.4, 0.6);
      geometry.segs.forEach(drawWall);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,1)';
      ctx.lineWidth = GOLF_WALL_RADIUS * 2 - 0.8;
      geometry.segs.forEach(drawWall);
      ctx.save();
      ctx.translate(0.25, 0.45);
      ctx.strokeStyle = 'rgba(150,155,170,.35)';
      ctx.lineWidth = 0.5;
      geometry.segs.forEach(drawWall);
      ctx.restore();
      ctx.save();
      ctx.translate(-0.2, -0.35);
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 0.4;
      geometry.segs.forEach(drawWall);
      ctx.restore();
      ctx.strokeStyle = 'rgba(205,210,220,.9)';
      ctx.lineWidth = 0.28;
      geometry.segs.forEach(drawWall);
      for (const [x, y, r] of geometry.posts) {
        const gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 0, x, y, r);
        gradient.addColorStop(0, '#FFFFFF');
        gradient.addColorStop(1, '#DADDE3');
        circ(ctx, x, y, r, null);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.08)';
        ctx.lineWidth = 0.35;
        ctx.stroke();
        circ(ctx, x, y, r * 0.45, '#F2F3F6');
      }
      /* bumper bases */
      for (const [x, y, r] of geometry.kicks) {
        circ(ctx, x + 0.6, y + 0.9, r, 'rgba(0,30,10,.3)');
        circ(ctx, x, y, r, '#E5262B');
        circ(ctx, x, y, r * 0.72, '#FFFFFF');
        circ(ctx, x, y, r * 0.46, '#E5262B');
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.beginPath();
        ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.18, -0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      /* cup */
      const [cx, cy] = holeNow.cup;
      {
        const gradient = ctx.createRadialGradient(cx, cy, 3, cx, cy, 8);
        gradient.addColorStop(0, 'rgba(120,255,160,.22)');
        gradient.addColorStop(1, 'rgba(120,255,160,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, 6.28);
        ctx.fill();
      }
      circ(ctx, cx, cy, 3.5, '#1C8C40');
      circ(ctx, cx, cy, 3.35, '#E9ECEF');
      circ(ctx, cx, cy, 3.1, '#0A0A0B');
      const cg = ctx.createRadialGradient(cx + 0.8, cy + 0.9, 0, cx, cy, 3.1);
      cg.addColorStop(0, 'rgba(60,60,64,.9)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.25, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.lineCap = 'butt';
      return off;
    },
    6,
  );
}
/* windmill blades (4 arms) and hub rendered once per pixel scale */
function golfMillSprite(millLength, pixelScale) {
  return golfCacheGet(
    GOLF_CACHE.mill,
    millLength + ':' + pixelScale.toFixed(1),
    () => {
      const S = Math.ceil((millLength + 2) * 2 * pixelScale),
        canvas = document.createElement('canvas');
      canvas.width = S;
      canvas.height = S;
      const ctx = canvas.getContext('2d');
      ctx.scale(pixelScale, pixelScale);
      ctx.translate(millLength + 2, millLength + 2);
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#FFFFFF';
        roundedRect(ctx, 1.5, -1.4, millLength - 1, 2.8, 0.8);
        ctx.fill();
        ctx.strokeStyle = '#C7CBD3';
        ctx.lineWidth = 0.3;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(150,155,165,.7)';
        ctx.lineWidth = 0.25;
        for (let q = 4; q < millLength - 1; q += 2.4) {
          ctx.beginPath();
          ctx.moveTo(q, -1.1);
          ctx.lineTo(q, 1.1);
          ctx.stroke();
        }
        ctx.fillStyle = '#E5262B';
        ctx.fillRect(millLength - 2.2, -1.4, 1.7, 2.8);
      }
      const hub = document.createElement('canvas');
      hub.width = hub.height = Math.ceil(8 * pixelScale);
      const h = hub.getContext('2d');
      h.scale(pixelScale, pixelScale);
      h.translate(4, 4);
      circ(h, 0.6, 0.9, 3.2, 'rgba(0,30,10,.3)');
      const gradient = h.createRadialGradient(-1, -1, 0, 0, 0, 3.2);
      gradient.addColorStop(0, '#FF6A5E');
      gradient.addColorStop(1, '#B71C1C');
      circ(h, 0, 0, 3.2, null);
      h.fillStyle = gradient;
      h.fill();
      h.strokeStyle = 'rgba(90,10,10,.5)';
      h.lineWidth = 0.3;
      h.beginPath();
      h.arc(0, 0, 2.1, 0, Math.PI * 2);
      h.stroke();
      circ(h, 0, 0, 0.9, '#FFE9C2');
      const sh = document.createElement('canvas');
      sh.width = sh.height = S;
      const context = sh.getContext('2d');
      context.scale(pixelScale, pixelScale);
      context.translate(millLength + 2, millLength + 2);
      context.fillStyle = 'rgba(0,30,10,.25)';
      for (let k = 0; k < 4; k++) {
        context.rotate(Math.PI / 2);
        context.fillRect(1.5, -1.4, millLength - 1, 2.8);
      }
      return { cv: canvas, hub, sh, r: millLength + 2 };
    },
    3,
  );
}
function golfBall(ctx, x, y, p, k, a, dz) {
  k = k == null ? 1 : k;
  if (dz == null && window.playerItemPicture) {
    const im = playerItemPicture(p, 'golf', itemSpin.golf);
    if (im) {
      const r = GOLF_BALL_RADIUS * k;
      ctx.save();
      if (a != null) ctx.globalAlpha = a;
      circ(ctx, x + 0.5 * k, y + 0.8 * k, r, 'rgba(0,0,0,.28)');
      const s = r * 2 * 1.16;
      ctx.drawImage(im, x - s / 2, y - s / 2, s, s);
      ctx.restore();
      return;
    }
  }
  if (dz == null) dz = window.wornGlove ? wornGlove(p, 'golf').slice(1) : '';
  const r = GOLF_BALL_RADIUS * k;
  ctx.save();
  if (a != null) ctx.globalAlpha = a;
  circ(ctx, x + 0.5 * k, y + 0.8 * k, r, 'rgba(0,0,0,.28)');
  const gradient = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
  gradient.addColorStop(0, '#FFFFFF');
  gradient.addColorStop(0.7, '#F1F1F4');
  gradient.addColorStop(1, '#C9CBD3');
  circ(ctx, x, y, r, null);
  ctx.fillStyle = gradient;
  ctx.fill();
  if (dz) golfDesign(ctx, x, y, r, k, PLAYER_COLORS[p] || '#FF4F8B', dz);
  ctx.lineWidth = 0.75 * k;
  ctx.strokeStyle = PLAYER_COLORS[p];
  ctx.beginPath();
  ctx.arc(x, y, r - 0.38 * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
/* golf ball designs */
function golfDesign(ctx, x, y, r, k, col, dz) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.clip();
  if (dz === 'pop' || dz === 'glow') {
    if (dz === 'glow') {
      ctx.restore();
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = r * 2.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.clip();
    }
    const gradient = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(0.35, col);
    gradient.addColorStop(1, col);
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    const g2 = ctx.createRadialGradient(x, y, r * 0.5, x, y, r);
    g2.addColorStop(0, 'rgba(0,0,0,0)');
    g2.addColorStop(1, 'rgba(0,0,0,.3)');
    ctx.fillStyle = g2;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  } else if (dz === 'rainbow') {
    const cs = ['#FF5C5C', '#FFB23F', '#FFE14D', '#4CD685', '#4DB2FF', '#9C7CFF'];
    cs.forEach((q, i) => {
      ctx.fillStyle = q;
      ctx.fillRect(x - r, y - r + (i * 2 * r) / 6, 2 * r, (2 * r) / 6 + 0.1);
    });
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.35, 0, 7);
    ctx.fill();
  } else if (dz === 'smile') {
    ctx.fillStyle = '#FFD93B';
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.fillStyle = '#3A2A10';
    ctx.beginPath();
    ctx.arc(x - r * 0.32, y - r * 0.2, r * 0.12, 0, 7);
    ctx.arc(x + r * 0.32, y - r * 0.2, r * 0.12, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#3A2A10';
    ctx.lineWidth = r * 0.12;
    ctx.beginPath();
    ctx.arc(x, y + r * 0.05, r * 0.42, 0.4, 2.74);
    ctx.stroke();
  } else if (dz === 'star') {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.28 : r * 0.7;
      ctx.lineTo(x + q * Math.cos(a), y + q * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
  } else if (dz === 'gold') {
    const gradient = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    gradient.addColorStop(0, '#FFF3B0');
    gradient.addColorStop(0.5, '#FFC93C');
    gradient.addColorStop(1, '#B07A00');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  ctx.restore();
}
/* HUD layer: avatars, stroke pills, hole badge. Rebuilt only when its state key changes. */
function drawGolfHudLayer(view, game, state) {
  const width = GOLF_DESIGN.W,
    cx = width / 2,
    N = golfHoleCount(game),
    hi = Math.min(state.hole, N - 1),
    H = HOLES[hi],
    act = game.status === 'active';
  const key =
    [
      view.canvas.width,
      view.canvas.height,
      GOLF_DESIGN.dx.toFixed(2),
      hi,
      N,
      game.turn,
      act,
      game.strokes.p1,
      game.strokes.p2,
      !!game.holed.p1,
      !!game.holed.p2,
      me,
      nameOf('p1'),
      nameOf('p2'),
    ].join('|') + avatarKey();
  if (state.hud && state.hudKey === key) return state.hud;
  let hud = state.hud;
  if (!hud || hud.width !== view.canvas.width || hud.height !== view.canvas.height) {
    hud = document.createElement('canvas');
    hud.width = view.canvas.width;
    hud.height = view.canvas.height;
  }
  const ctx = hud.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, hud.width, hud.height);
  const ps = view.dpr * view.s;
  ctx.setTransform(ps, 0, 0, ps, 0, 0);
  const av = (x, seat, left) => {
    const on = act && game.turn === seat,
      col = PLAYER_COLORS[seat];
    if (on) {
      ctx.strokeStyle = '#FFD60A';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, 10.5, 7.4, 0, 6.28);
      ctx.stroke();
    }
    circ(ctx, x, 11.2, 6.6, 'rgba(0,0,0,.25)');
    circ(ctx, x, 10.5, 6.6, '#fff');
    circ(ctx, x, 10.5, 5.8, col);
    const gradient = ctx.createRadialGradient(x - 2, 8, 0, x, 10.5, 6);
    gradient.addColorStop(0, 'rgba(255,255,255,.4)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, 10.5, 5.8, 0, 6.28);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!CH.drawHead(ctx, seat, x, 10.5, 5.6)) {
      ctx.fillStyle = '#fff';
      ctx.font = '900 6px Nunito,sans-serif';
      ctx.fillText(nameOf(seat).charAt(0).toUpperCase(), x, 10.9);
    }
    ctx.font = '900 2.9px Nunito,sans-serif';
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = 'rgba(0,0,0,.45)';
    const lb = seat === me ? 'You' : nameOf(seat).slice(0, 10);
    ctx.strokeText(lb, x, 20.2);
    ctx.fillText(lb, x, 20.2);
    const px = left ? x + 9 : x - 9,
      n = String(game.strokes[seat] || 0),
      pillWidth = 12.5;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    roundedRect(ctx, left ? px : px - pillWidth, 7.6, pillWidth, 6.4, 3.2);
    ctx.fill();
    ctx.fillStyle = '#111114';
    roundedRect(ctx, left ? px : px - pillWidth, 7, pillWidth, 6.4, 3.2);
    ctx.fill();
    const ix = left ? px + 3.4 : px - pillWidth + 3.4;
    ctx.strokeStyle = '#FFD60A';
    ctx.lineWidth = 0.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ix + 1.4, 8.4);
    ctx.lineTo(ix - 0.4, 12);
    ctx.stroke();
    ctx.fillStyle = '#FFD60A';
    roundedRect(ctx, ix - 1.8, 11.4, 2.8, 1.2, 0.5);
    ctx.fill();
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#fff';
    ctx.font = '900 4.2px Nunito,sans-serif';
    ctx.fillText(n, ix + 5.6, 10.4);
    if (game.holed[seat]) {
      circ(ctx, left ? px + pillWidth + 1.8 : px - pillWidth - 1.8, 10.2, 1.7, '#2FC25E');
      ctx.fillStyle = '#fff';
      ctx.font = '900 2.6px Nunito,sans-serif';
      ctx.fillText('✓', left ? px + pillWidth + 1.8 : px - pillWidth - 1.8, 10.4);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  };
  av(9, me, true);
  av(width - 9, other(me), false);
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  roundedRect(ctx, cx - 10, 3.4, 20, 15, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(17,17,20,.86)';
  roundedRect(ctx, cx - 10, 2.6, 20, 15, 3);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(cx - 6.4, 9.8);
  ctx.lineTo(cx - 6.4, 4.4);
  ctx.stroke();
  ctx.fillStyle = '#FF3B30';
  ctx.beginPath();
  ctx.moveTo(cx - 6.2, 4.4);
  ctx.lineTo(cx - 3.2, 5.5);
  ctx.lineTo(cx - 6.2, 6.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '900 4.6px Nunito,sans-serif';
  ctx.fillText(`${hi + 1}/${N}`, cx + 1.6, 8.6);
  ctx.fillStyle = '#FFD60A';
  ctx.font = '900 2.8px Nunito,sans-serif';
  ctx.fillText(`PAR ${H.par}`, cx, 14.6);
  ctx.textAlign = 'left';
  state.hud = hud;
  state.hudKey = key;
  return hud;
}
const golfTextWidth = (ctx, font, txt) => {
  const k = font + '|' + txt;
  let v = GOLF_CACHE.tw.get(k);
  if (v == null) {
    ctx.font = font;
    v = ctx.measureText(txt).width;
    GOLF_CACHE.tw.set(k, v);
    if (GOLF_CACHE.tw.size > 80) GOLF_CACHE.tw.delete(GOLF_CACHE.tw.keys().next().value);
  }
  return v;
};
function golfCap(ctx, txt, cx, y, gold) {
  const font = '900 3.6px Nunito,sans-serif',
    tw = golfTextWidth(ctx, font, txt) + 9;
  ctx.save();
  ctx.font = font;
  if (gold) {
    const gradient = ctx.createLinearGradient(0, y - 3.4, 0, y + 3.4);
    gradient.addColorStop(0, '#FFE680');
    gradient.addColorStop(0.5, '#F5B800');
    gradient.addColorStop(1, '#C98700');
    ctx.fillStyle = gradient;
  } else ctx.fillStyle = 'rgba(17,17,20,.78)';
  roundedRect(ctx, cx - tw / 2, y - 3.4, tw, 6.8, 3.4);
  ctx.fill();
  ctx.fillStyle = gold ? '#5A3A00' : '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, cx, y + 0.2);
  ctx.restore();
}
const golfEaseIn = e => e * e,
  golfEaseOut = e => 1 - Math.pow(1 - e, 3);
/* glyph pre-warm off-frame so the first stamp / capsule / miss word does not stall a frame */
function golfWarm(view) {
  try {
    const ctx = view.ctx;
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, 0, 0);
    ctx.globalAlpha = 0;
    for (const [f, t] of [
      [
        '900 9px Nunito,system-ui,sans-serif',
        'HOLE IN ONE!ALBATROSS EAGLE BIRDIE PAR BOGEY DOUBLE MAX STROKES+0123456789',
      ],
      ['900 5px Nunito,sans-serif', 'SHORT LONG LEFT RIGHT'],
      [
        '900 3.6px Nunito,sans-serif',
        'YOUR TURN · STROKE 0123456789 WAITING FOR OPPONENT... SENT PULL BACK FROM THE BALL, LET GO',
      ],
      ['900 4.2px Nunito,sans-serif', '0123456789'],
    ]) {
      ctx.font = f;
      ctx.lineWidth = 1;
      ctx.strokeText(t, -900, -900);
      ctx.fillText(t, -900, -900);
    }
    ctx.rotate(-0.14);
    ctx.scale(0.85, 0.85);
    ctx.font = '900 9px Nunito,system-ui,sans-serif';
    ctx.fillText('HOLE IN ONE!ALBATROSS EAGLE BIRDIE PAR BOGEY DOUBLE MAX STROKES+0123456789', -900, -900);
    ctx.restore();
  } catch (error) {
    report(error);
  }
}
const GOLF1 = {
  title: 'Mini Golf',
  blurb: 'Nine holes of putt-putt with windmills and boosts. Fewest strokes wins.',
  modal() {
    return `<h2>New Mini Golf</h2><p class="sub">Pull back from the ball and let go. Nine holes, lowest total wins.</p>${startRow('golf')}`;
  },
  async start() {
    const tee = HOLES[0].tee;
    await create(
      base('golf', {
        n: 9,
        hole: 0,
        pos: { p1: tee, p2: tee },
        strokes: { p1: 0, p2: 0 },
        holed: { p1: 0, p2: 0 },
        card: { p1: [], p2: [] },
        turn: me,
        lastShot: null,
      }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub(game) {
    const lastShot = game.lastShot;
    let m = '';
    if (game.status === 'active' && game.turn === me && lastShot && lastShot.by !== me) {
      const who = nameOf(lastShot.by);
      m =
        lastShot.hole !== game.hole || (game.holed || {})[lastShot.by]
          ? ` · ${who} holed out in ${lastShot.n}`
          : ` · ${who} took stroke ${lastShot.n}`;
    }
    return `Hole ${Math.min(game.hole + 1, golfHoleCount(game))} of ${golfHoleCount(game)}${m}`;
  },
  view(game) {
    const N = golfHoleCount(game),
      tot = p => (game.card[p] || []).reduce((a, b) => a + b, 0),
      act = game.status === 'active',
      can = act && game.turn === me,
      hi = Math.min(game.hole, N - 1),
      H = HOLES[hi];
    if (!act)
      return `${head('Mini Golf')}${winBanner(game, ` ${Math.min(tot('p1'), tot('p2'))} to ${Math.max(tot('p1'), tot('p2'))}`)}${golfCard(game, 'gsum')}${doneRow(game)}`;
    const sr = `Hole ${hi + 1} of ${N}, par ${H.par}. ${can ? `Your putt, stroke ${(game.strokes[me] || 0) + 1}. Pull back and release.` : game.holed[me] ? 'You’re in. Waiting on ' + nameHtml(other(me)) + '.' : nameHtml(game.turn) + ' is putting.'}`;
    return `${head('Mini Golf')}<p class="sr-only" role="status">${sr}</p><div class="cvwrap gwrap bleed" id="cv-host"></div>${golfCard(game, 'scard')}`;
  },
  after(game) {
    const host = document.getElementById('cv-host');
    if (!host || !canvasGame.cur) return;
    host.style.maxWidth = '';
    host.style.width = '';
    host.style.marginInline = '';
    const width = host.clientWidth,
      canvas = this.cv;
    const fit = h => {
      golfSize(width, h);
      canvas.W = GOLF_DESIGN.W;
      canvas.H = GOLF_DESIGN.H;
      host.style.aspectRatio = `${canvas.W} / ${canvas.H}`;
      mountCanvas(game, canvas);
    };
    const h = golfFreeHeight(host);
    if (width < 100 || h < 150) return;
    fit(h);
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) fit(h - over);
  },
  /* test probes */
  holes() {
    return HOLES;
  },

  probe(hole, x, y, vx, vy, mp) {
    const s = golfSim(hole, x, y, +vx.toFixed(3), +vy.toFixed(3), mp || 0);
    let n = 0;
    while (!s.done && n++ < 4000) s.step(1 / 60);
    return { inCup: s.inCup, x: +s.b.x.toFixed(2), y: +s.b.y.toFixed(2), t: +s.t.toFixed(2), near: +s.near.toFixed(2) };
  },
  dbg() {
    const current = canvasGame.cur,
      game = cur();
    if (!current || !game || game.type !== 'golf') return null;
    const state = current.st;
    return {
      s: current.s,
      dx: GOLF_DESIGN.dx,
      dy: GOLF_DESIGN.dy,
      W: GOLF_DESIGN.W,
      H: GOLF_DESIGN.H,
      hole: state.hole,
      pos: state.pos,
      drag: state.drag
        ? { len: Math.hypot(...this.cv.vec(state)), full: state.drag.full, near: state.drag.near }
        : null,
      sim: state.sim
        ? {
            t: +state.sim.t.toFixed(3),
            v: +Math.hypot(state.sim.b.vx, state.sim.b.vy).toFixed(1),
            x: +state.sim.b.x.toFixed(2),
            y: +state.sim.b.y.toFixed(2),
          }
        : null,
      sink: !!state.sink,
      stamp: state.stamp && state.stamp.t,
      miss: state.miss && state.miss.w,
      sent: state.sentAt
        ? performance.now() >= state.sentAt && performance.now() < state.sentAt + GOLF_SENT * 1000
        : false,
      gest: !!state.gest,
      intro: !!state.intro,
      tShot: state.tShot,
      tStop: state.tStop,
      turn: game.turn,
      strokes: game.strokes,
      holed: game.holed,
      ls: game.lastShot && game.lastShot.id,
    };
  },
  cv: {
    W: 100,
    H: 184,
    init(view, game) {
      view.stMe = me;
      const fresh = !(game.strokes.p1 || game.strokes.p2);
      const sn = golfSeenGet(game.id),
        shotBefore = game.lastShot,
        seen =
          shotBefore && (shotBefore.by === me || sn === shotBefore.id || (sn == null && game.status !== 'active'))
            ? shotBefore.id
            : sn;
      view.st = {
        pos: clone(game.pos),
        hole: game.hole,
        hd: clone(game.holed || {}),
        seen,
        sim: null,
        simBy: null,
        drag: null,
        intro: fresh && game.status === 'active' ? performance.now() : 0,
        ma: 0,
        sink: null,
        stamp: null,
        hold: 0,
        pend: false,
        kf: {},
        miss: null,
        sentAt: 0,
        gest: false,
        ptr: null,
        last: null,
        rect: null,
        hud: null,
        hudKey: null,
      };
      if (shotBefore && shotBefore.id !== seen && shotBefore.by !== me) {
        const state = view.st;
        state.intro = 0;
        if (shotBefore.hole !== game.hole) {
          state.hole = shotBefore.hole;
          P.forEach(p => {
            state.hd[p] = 1;
          });
          state.hd[shotBefore.by] = 0;
        }
        state.pos[shotBefore.by] = shotBefore.from.slice();
      }
      if (!view.gfPtr) {
        view.gfPtr = true;
        this.bind(view);
        setTimeout(() => golfWarm(view), 30);
      }
    },
    /*
     * Pointer handling owned by the game: capture on the canvas, rect cached at pointerdown, nothing
     * read from layout in pointermove,
     *     pointercancel / lostpointercapture finish the gesture with the last known point (a
     *     pulled-back putt is never dropped).
     */
    bind(view) {
      const canvas = view.canvas;
      canvas.style.touchAction = 'none';
      const toW = event => {
        const rect = view.st.rect;
        return {
          x: (event.clientX - rect.l) / rect.s - GOLF_DESIGN.dx,
          y: (event.clientY - rect.t) / rect.s - GOLF_DESIGN.dy,
        };
      };
      canvas.addEventListener(
        'pointerdown',
        event => {
          const state = view.st;
          if (!state || state.ptr != null) return;
          event.preventDefault();
          const rect = canvas.getBoundingClientRect();
          state.rect = {
            l: rect.left,
            t: rect.top,
            s: view.s,
            vh: Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
          };
          state.ptr = event.pointerId;
          state.last = toW(event);
          state.gest = true;
          attempt(() => canvas.setPointerCapture(event.pointerId));
          GOLF1.cv.pdown(view, state.last, cur());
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
          if (state.drag) {
            state.drag.x = state.last.x;
            state.drag.y = state.last.y;
          }
        },
        { passive: false },
      );
      const end = event => {
        const state = view.st;
        if (!state || state.ptr !== event.pointerId) return;
        const p = event.type === 'pointerup' ? toW(event) : state.last;
        state.ptr = null;
        GOLF1.cv.pup(view, p, cur());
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
    apply(view, game) {
      const state = view.st;
      state.pos = clone(game.pos);
      state.hd = clone(game.holed || {});
      if (game.hole !== state.hole) {
        state.hole = game.hole;
        state.intro = performance.now();
      }
    },
    sync(view, game) {
      if (view.stMe !== me && !view.st.sim && !view.st.sink && !view.st.gest) this.init(view, game);
      const state = view.st,
        lastShot = game.lastShot;
      if (state.sim || state.sink) return;
      if (performance.now() < state.hold) {
        state.pend = true;
        return;
      }
      if (lastShot && lastShot.id !== state.seen) {
        state.seen = lastShot.id;
        golfSeenSet(game.id, lastShot.id);
        if (lastShot.by !== me) {
          if (lastShot.hole !== state.hole) {
            state.hole = lastShot.hole;
          }
          state.simBy = lastShot.by;
          state.ma = lastShot.mp || 0;
          state.sim = golfSim(
            lastShot.hole,
            lastShot.from[0],
            lastShot.from[1],
            lastShot.vx,
            lastShot.vy,
            lastShot.mp || 0,
          );
          state.shotStrokes = lastShot.n || null;
          state.onDone = () => {
            const currentGame = cur();
            if (currentGame && currentGame.id === game.id) GOLF1.cv.sync(view, currentGame);
          };
          return;
        }
      }
      this.apply(view, game);
    },
    step(view, dt) {
      const state = view.st,
        now = performance.now(),
        geometry = golfGeo(state.hole);
      if (geometry.mill) {
        if (state.sim) state.ma = state.sim.ma;
        else state.ma += geometry.mill[3] * dt;
      }
      if (state.sim) {
        state.sim.step(dt);
        state.kf = state.sim.kf;
        if (state.sim.done) {
          const sim = state.sim;
          state.sim = null;
          state.tStop = now;
          state.pos[state.simBy] = [sim.b.x, sim.b.y];
          if (sim.inCup) {
            state.hd[state.simBy] = 1;
            state.sink = {
              p: state.simBy,
              x0: sim.ent[0],
              y0: sim.ent[1],
              cx: geometry.H.cup[0],
              cy: geometry.H.cup[1],
              t0: now,
              s: sim,
            };
            navigator.vibrate(30);
          } else {
            if (
              state.simBy === me &&
              state.shotFrom &&
              (sim.near < 16 || Math.hypot(sim.b.x - geometry.H.cup[0], sim.b.y - geometry.H.cup[1]) < 16)
            )
              state.miss = {
                t0: now,
                w: golfMissWord(state.shotFrom, geometry.H.cup, [sim.b.x, sim.b.y]),
                x: sim.b.x,
                y: sim.b.y,
              };
            const onDone = state.onDone;
            state.onDone = null;
            if (onDone) onDone(sim);
          }
        }
      }
      if (state.sink && now - state.sink.t0 > GOLF_SINK * 1000) {
        const sink = state.sink;
        state.sink = null;
        const game = cur();
        const n =
          state.simBy === me ? state.myN : state.shotStrokes || (game && game.strokes ? game.strokes[sink.p] : 0) || 0;
        if (n) {
          const golfStamp = golfStampOf(n, geometry.H.par, true);
          state.stamp = { ...golfStamp, t0: now, by: sink.p };
          state.hold = now + GOLF_STAMP * 1000;
        }
        const onDone = state.onDone;
        state.onDone = null;
        if (onDone) {
          if (state.finalShot && sink.p === me) {
            state.finalShot = false;
            setTimeout(() => onDone(sink.s), GOLF_STAMP * 1000 - 50);
          } else onDone(sink.s);
        }
      }
      if (state.miss && now - state.miss.t0 > 900) state.miss = null;
      if (state.pend && now >= state.hold) {
        state.pend = false;
        const game = cur();
        if (game && game.id === view.id) GOLF1.cv.sync(view, game);
      }
    },
    pdown(view, p, game) {
      const state = view.st,
        now = performance.now();
      state.intro = 0;
      if (
        !game ||
        game.turn !== me ||
        game.status !== 'active' ||
        state.sim ||
        state.sink ||
        game.holed[me] ||
        now < state.hold
      )
        return;
      const myBall = state.pos[me];
      const near = Math.hypot(p.x - myBall[0], p.y - myBall[1]) < 20,
        rect = state.rect,
        oy = near ? myBall[1] : p.y,
        room = (rect.vh - (rect.t + (oy + GOLF_DESIGN.dy) * view.s)) / view.s - 3;
      state.drag = { x: p.x, y: p.y, sx: p.x, sy: p.y, near, full: Math.max(24, Math.min(42, room)) };
    },
    vec(state) {
      const drag = state.drag,
        myBall = state.pos[me],
        ox = drag.near ? myBall[0] : drag.sx,
        oy = drag.near ? myBall[1] : drag.sy;
      return [ox - drag.x, oy - drag.y];
    },
    pup(view, p, game) {
      const state = view.st,
        drag = state.drag;
      if (!drag) return;
      const [dx, dy] = this.vec(state);
      state.drag = null;
      if (!game || game.turn !== me || game.status !== 'active') return;
      const len = Math.hypot(dx, dy);
      if (len < 3) return;
      const myBall = state.pos[me],
        full = drag.full || 42,
        pw = Math.min(len, full) / full,
        v = pw * GOLF_MAX_SPEED,
        vx = +((dx / len) * v).toFixed(3),
        vy = +((dy / len) * v).toFixed(3),
        id = shotId(),
        from = [myBall[0], myBall[1]],
        mp = +(state.ma % (Math.PI * 2)).toFixed(4),
        N = golfHoleCount(game);
      const n = (game.strokes[me] || 0) + 1;
      state.myN = n;
      state.seen = id;
      golfSeenSet(game.id, id);
      state.simBy = me;
      state.hole = game.hole;
      state.shotFrom = from;
      state.tShot = performance.now();
      state.sentAt = 0;
      state.sim = golfSim(game.hole, myBall[0], myBall[1], vx, vy, mp);
      state.finalShot = !!(game.holed[other(me)] && game.hole + 1 >= N);
      golfHintDone();
      state.onDone = rolled => {
        const fin = [+rolled.b.x.toFixed(2), +rolled.b.y.toFixed(2)],
          strokes = { ...game.strokes, [me]: n },
          holed = { ...game.holed };
        if (rolled.inCup || n >= 8) holed[me] = 1;
        const patch = {
          pos: { [me]: fin },
          strokes: { [me]: n },
          holed: { [me]: holed[me] ? 1 : 0 },
          lastShot: { id, by: me, from, vx, vy, hole: game.hole, mp, n },
        };
        if (!rolled.inCup && n >= 8) toast('Max 8 strokes. Picked up.');
        if (holed.p1 && holed.p2) {
          const card = { p1: [...(game.card.p1 || []), strokes.p1], p2: [...(game.card.p2 || []), strokes.p2] };
          patch.card = card;
          if (game.hole + 1 >= N) {
            const a = card.p1.reduce((x, y) => x + y, 0),
              b2 = card.p2.reduce((x, y) => x + y, 0);
            patch.status = 'done';
            patch.winner = a === b2 ? 'tie' : a < b2 ? 'p1' : 'p2';
          } else {
            const nh = game.hole + 1,
              tee = HOLES[nh].tee;
            patch.hole = nh;
            patch.pos = { p1: tee, p2: tee };
            patch.strokes = { p1: 0, p2: 0 };
            patch.holed = { p1: 0, p2: 0 };
            patch.turn = nh % 2 ? other(game.by) : game.by;
          }
        } else patch.turn = holed[other(me)] ? me : other(me);
        if (patch.turn !== me || patch.status === 'done')
          state.sentAt = performance.now() + (rolled.inCup ? GOLF_STAMP * 1000 : 0);
        upd(game, patch);
      };
    },
    draw(view, ctx) {
      const state = view.st,
        game = cur();
      if (!game || game.type !== 'golf') return;
      const now = performance.now(),
        geometry = golfGeo(state.hole),
        height = geometry.H,
        T = now / 1000,
        ps = view.dpr * view.s;
      const L = golfLayer(view, state.hole);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(L, 0, 0);
      const hl = drawGolfHudLayer(view, game, state);
      ctx.drawImage(hl, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(GOLF_DESIGN.dx, GOLF_DESIGN.dy);
      /* boost tile arrows (slow scroll) */
      for (const s of geometry.boost) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(s.x + 0.8, s.y + 0.8, s.w - 1.6, s.h - 1.6);
        ctx.clip();
        ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
        ctx.rotate(Math.atan2(s.d[1], s.d[0]) + Math.PI / 2);
        const span = Math.abs(s.d[0]) * s.w + Math.abs(s.d[1]) * s.h,
          wid = Math.abs(s.d[0]) * s.h + Math.abs(s.d[1]) * s.w,
          off = (T * 8) % 7;
        ctx.fillStyle = '#111114';
        for (let a = span / 2 + 7 - off; a > -span / 2 - 7; a -= 7) {
          const aw = Math.min(wid * 0.34, 5.2);
          ctx.beginPath();
          ctx.moveTo(-aw, a + 2.4);
          ctx.lineTo(0, a - 1.6);
          ctx.lineTo(aw, a + 2.4);
          ctx.lineTo(aw, a + 4.2);
          ctx.lineTo(0, a + 0.2);
          ctx.lineTo(-aw, a + 4.2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      /* bumper pulse only while hit */
      geometry.kicks.forEach(([x, y, r], i) => {
        const f =
          state.kf && state.kf[i] != null && state.sim ? Math.max(0, 1 - (state.sim.t - state.kf[i]) / 0.25) : 0;
        if (f > 0) {
          const rr = r * (1 + 0.18 * f);
          circ(ctx, x, y, rr, '#E5262B');
          circ(ctx, x, y, rr * 0.72, '#FFFFFF');
          circ(ctx, x, y, rr * 0.46, '#FFD60A');
        }
      });
      const [cx, cy] = height.cup;
      // balls
      const near = state.sim && Math.hypot(state.sim.b.x - cx, state.sim.b.y - cy) < 14;
      const same =
        state.pos.p1 &&
        state.pos.p2 &&
        Math.abs(state.pos.p1[0] - state.pos.p2[0]) < 0.5 &&
        Math.abs(state.pos.p1[1] - state.pos.p2[1]) < 0.5;
      P.forEach(p => {
        if ((state.sim || state.sink) && state.simBy === p) return;
        const b = state.pos[p];
        if (!b || state.hd[p]) return;
        const off = same && !state.hd[other(p)] ? (p === 'p1' ? -2.6 : 2.6) : 0;
        golfBall(ctx, b[0] + off, b[1], p);
      });
      /* drop: 300 ms ease-in slide to the cup center, shrinking and fading */
      if (state.sink) {
        const k = golfEaseIn(Math.min(1, (now - state.sink.t0) / (GOLF_SINK * 1000))),
          sink = state.sink;
        golfBall(
          ctx,
          sink.x0 + (sink.cx - sink.x0) * k,
          sink.y0 + (sink.cy - sink.y0) * k,
          sink.p,
          1 - 0.7 * k,
          1 - 0.6 * k,
        );
      }
      if (state.sim) {
        const [bx, by] = state.sim.pos();
        golfBall(ctx, bx, by, state.simBy);
      }
      // windmill
      if (geometry.mill) {
        const [mx, my, ml] = geometry.mill,
          sp = golfMillSprite(ml, ps),
          R = sp.r;
        ctx.save();
        ctx.translate(mx + 0.9, my + 1.3);
        ctx.rotate(state.ma);
        ctx.drawImage(sp.sh, -R, -R, 2 * R, 2 * R);
        ctx.restore();
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(state.ma);
        ctx.drawImage(sp.cv, -R, -R, 2 * R, 2 * R);
        ctx.restore();
        ctx.drawImage(sp.hub, mx - 4, my - 4, 8, 8);
      }
      // flag
      ctx.save();
      ctx.globalAlpha = near ? 0.45 : 1;
      ctx.strokeStyle = 'rgba(0,30,10,.25)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 7, cy + 3);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 0.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - 15);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.18)';
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.moveTo(cx + 0.3, cy - 0.5);
      ctx.lineTo(cx + 0.3, cy - 15);
      ctx.stroke();
      const wv = Math.sin(T * 3) * 0.8;
      ctx.fillStyle = '#FF2D2D';
      ctx.beginPath();
      ctx.moveTo(cx + 0.3, cy - 15);
      ctx.quadraticCurveTo(cx + 4.5, cy - 14.2 + wv, cx + 8.6, cy - 12.4 + wv * 0.4);
      ctx.quadraticCurveTo(cx + 4.5, cy - 11 - wv, cx + 0.3, cy - 9.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.15)';
      ctx.beginPath();
      ctx.moveTo(cx + 0.3, cy - 12.4);
      ctx.lineTo(cx + 8.6, cy - 12.4 + wv * 0.4);
      ctx.lineTo(cx + 0.3, cy - 9.8);
      ctx.closePath();
      ctx.fill();
      circ(ctx, cx, cy - 15.3, 0.6, '#FFD60A');
      ctx.restore();
      // aim: dotted power line forward from the ball
      if (state.drag && game && !state.sim) {
        const [dx, dy] = this.vec(state),
          len = Math.hypot(dx, dy),
          myBall = state.pos[me];
        if (len > 2) {
          const full = state.drag.full || 42,
            pw = Math.min(len, full) / full,
            ux = dx / len,
            uy = dy / len,
            dl = 4 + pw * 36;
          circ(ctx, myBall[0], myBall[1], 3.6 + pw * 1.6, 'rgba(255,255,255,.22)');
          // power color: white, then yellow, then red near full, pulsing at max
          const pc = pw < 0.55 ? [255, 255, 255] : pw < 0.85 ? [255, 214, 10] : [255, 69, 58],
            pul = pw > 0.96 ? 1 + 0.18 * Math.sin(performance.now() / 60) : 1;
          for (let k = 4; k < dl; k += 2.5) {
            const a = 1 - 0.45 * (k / dl);
            ctx.fillStyle = `rgba(${pc[0]},${pc[1]},${pc[2]},${a.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(myBall[0] + ux * k, myBall[1] + uy * k, 0.78 * pul, 0, Math.PI * 2);
            ctx.fill();
          }
          const ex = myBall[0] + ux * (dl + 1.6),
            ey = myBall[1] + uy * (dl + 1.6);
          ctx.fillStyle = `rgb(${pc.join(',')})`;
          ctx.beginPath();
          ctx.moveTo(ex + ux * 2.2, ey + uy * 2.2);
          ctx.lineTo(ex - uy * 1.7, ey + ux * 1.7);
          ctx.lineTo(ex + uy * 1.7, ey - ux * 1.7);
          ctx.closePath();
          ctx.fill();
        }
      }
      /* near-miss word, 900 ms by the ball */
      if (state.miss) {
        const e = (now - state.miss.t0) / 900,
          sc = 0.6 + 0.4 * golfEaseOut(Math.min(1, e * 3)),
          al = e > 0.75 ? (1 - e) / 0.25 : 1;
        ctx.save();
        ctx.globalAlpha = al;
        ctx.translate(state.miss.x, Math.max(10, state.miss.y - 7));
        ctx.scale(sc, sc);
        ctx.font = '900 5px Nunito,sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = 'rgba(0,0,0,.6)';
        ctx.strokeText(state.miss.w, 0, 0);
        ctx.fillStyle = '#fff';
        ctx.fillText(state.miss.w, 0, 0);
        ctx.restore();
      }
      // stamp after sinking (one pop, 1.2 s)
      if (state.stamp) {
        const k = (now - state.stamp.t0) / (GOLF_STAMP * 1000);
        if (k > 1) state.stamp = null;
        else {
          const s = 0.7 + 0.3 * golfEaseOut(Math.min(1, k / 0.25)),
            al = k > 0.8 ? (1 - k) / 0.2 : 1;
          ctx.save();
          ctx.globalAlpha = al;
          ctx.translate(50, 80);
          ctx.rotate(-0.14);
          ctx.scale(s, s);
          ctx.font = '900 9px Nunito,system-ui,sans-serif';
          const tw = golfTextWidth(ctx, '900 9px Nunito,system-ui,sans-serif', state.stamp.t) + 10;
          ctx.fillStyle = 'rgba(255,255,255,.94)';
          roundedRect(ctx, -tw / 2, -8, tw, 16, 3);
          ctx.fill();
          ctx.strokeStyle = state.stamp.c;
          ctx.lineWidth = 1.2;
          roundedRect(ctx, -tw / 2 + 1.4, -6.6, tw - 2.8, 13.2, 2.2);
          ctx.stroke();
          ctx.fillStyle = state.stamp.c;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(state.stamp.t, 0, 0.6);
          ctx.restore();
        }
      }
      /* in-scene turn line (bottom capsule), one at a time */
      {
        const act = game.status === 'active',
          can = act && game.turn === me && !game.holed[me],
          sent = !game.bot && state.sentAt && now >= state.sentAt && now < state.sentAt + GOLF_SENT * 1000;
        let txt = '',
          gold = false;
        if (state.sim && state.simBy && state.simBy !== me) txt = `${nameOf(state.simBy)}’s putt`;
        else if (sent) txt = 'Sent';
        else if (state.sim || state.sink || state.stamp || state.drag) txt = '';
        else if (can) {
          if (!golfHintSeen()) {
            txt = 'Your turn · pull back from the ball, let go';
            gold = true;
          } else txt = `Your turn · stroke ${(game.strokes[me] || 0) + 1}`;
        } else if (game.holed[me] && act) txt = `You’re in · waiting on ${nameOf(other(me))}`;
        else if (act) txt = 'Waiting for opponent...';
        if (txt) {
          const gap = GOLF_DESIGN.H - GOLF_DESIGN.dy - 160,
            yy = gap >= 8 ? 160 + gap / 2 : 150;
          golfCap(ctx, txt, 50, yy, gold);
        }
      }
      // hole intro card (1.2 s, any touch dismisses it)
      if (state.intro) {
        const intro = (now - state.intro) / 1200;
        if (intro > 1) state.intro = 0;
        else {
          const ap = intro < 0.18 ? intro / 0.18 : intro > 0.78 ? (1 - intro) / 0.22 : 1,
            sc = 0.85 + 0.15 * golfEaseOut(Math.min(1, intro / 0.18));
          ctx.save();
          ctx.fillStyle = `rgba(17,17,20,${(0.28 * ap).toFixed(3)})`;
          ctx.fillRect(0, 0, 100, 160);
          ctx.globalAlpha = ap;
          ctx.translate(50, 74);
          ctx.scale(sc, sc);
          ctx.fillStyle = 'rgba(0,0,0,.2)';
          roundedRect(ctx, -29, -15, 58, 34, 6);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          roundedRect(ctx, -29, -17, 58, 34, 6);
          ctx.fill();
          ctx.strokeStyle = '#111114';
          ctx.lineWidth = 0.9;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-19, 8);
          ctx.lineTo(-19, -10);
          ctx.stroke();
          ctx.fillStyle = '#FF2D2D';
          ctx.beginPath();
          ctx.moveTo(-18.5, -10);
          ctx.lineTo(-10.5, -7);
          ctx.lineTo(-18.5, -4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#0A0A0B';
          ctx.beginPath();
          ctx.ellipse(-19, 8.4, 3.4, 1.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#111114';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '900 9px Nunito,system-ui,sans-serif';
          ctx.fillText(`Hole ${state.hole + 1}/${golfHoleCount(game)}`, -7, -5);
          ctx.fillStyle = '#76767E';
          ctx.font = '800 5px Nunito,system-ui,sans-serif';
          ctx.fillText(`Par ${height.par}`, -7, 6);
          ctx.restore();
          ctx.textBaseline = 'alphabetic';
        }
      }
      ctx.restore();
    },
  },
  async act(a) {
    if (a === 'golf-start' || a === 'golf-again') return this.start();
  },
};
