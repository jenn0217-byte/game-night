/* MINI GOLF */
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
  try {
    return localStorage.getItem('gn-golf-seen-' + id);
  } catch (_) {
    return null;
  }
};
const golfSeenSet = (id, sid) => {
  try {
    localStorage.setItem('gn-golf-seen-' + id, sid);
  } catch (e) {
    report(e);
  }
};
const golfHintSeen = () => {
    try {
      return localStorage.getItem('gn-hint-golf') === '1';
    } catch (_) {
      return true;
    }
  },
  golfHintDone = () => {
    try {
      localStorage.setItem('gn-hint-golf', '1');
    } catch (e) {
      report(e);
    }
  };
const GOLF_BOX = [
  [5, 5, 95, 5],
  [95, 5, 95, 155],
  [95, 155, 5, 155],
  [5, 155, 5, 5],
];
const GOLF_WR = 1.4,
  GOLF_BR = 2.2,
  GOLF_H = 1 / 240,
  GOLF_VMAX = 205,
  GOLF_SINK = 0.3,
  GOLF_STAMP = 1.2,
  GOLF_SENT = 0.8;
const golfN = g => (g && g.n ? g.n : 6);
/* the 100x160 course sits inside a world sized to the real free space (scene fills the screen); HUD band on top */
const GD = { dx: 0, dy: 24, W: 100, H: 184, HUD: 24 };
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
    const cv = CV.cur;
    if (cv && cv.st && cv.st.gest && cur() && cur().type === 'golf') {
      ui.needRender = true;
      return;
    }
    return next(...args);
  });
}
function golfFreeH(host) {
  const wrap = host.closest('.wrap'),
    v = host.parentNode;
  let after = 0;
  const gap = parseFloat(getComputedStyle(v).rowGap) || 0;
  for (let n = host.nextElementSibling; n; n = n.nextElementSibling) {
    if (getComputedStyle(n).position === 'fixed') continue;
    after += n.offsetHeight + gap;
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
function golfSize(w, h) {
  const k = Math.min(w / 100, h / (160 + GD.HUD + GOLF_GAP));
  GD.W = +(w / k).toFixed(3);
  GD.H = +(h / k).toFixed(3);
  GD.dx = (GD.W - 100) / 2;
  GD.dy = GD.HUD + Math.max(0, (GD.H - GD.HUD - 160 - GOLF_GAP) * 0.5);
}
const golfBig = b => b[2] > 12 && b[3] > 12;
function golfGeo(hi) {
  const H = HOLES[hi] || HOLES[0];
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
const inR = (b, r) => b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h;
/*
 * Fixed 240 steps/s accumulated from elapsed ms (clamped at 50 ms, at most 14 steps per frame);
 * positions interpolated for drawing.
 *    Rolling friction v' = -(1.2 v + 18): a soft putt stops in ~1 s, a full one in ~2.2 s, smooth to
 *    the end.
 */
function golfSim(hole, x, y, vx, vy, mp) {
  const Q = golfGeo(hole),
    H = Q.H,
    b = { x, y, vx, vy, r: GOLF_BR, m: 1 };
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
      const h = GOLF_H;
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
      const b = this.b;
      if (this.done) return [b.x, b.y];
      const k = Math.min(1, this.acc / GOLF_H);
      return [this.px + (b.x - this.px) * k, this.py + (b.y - this.py) * k];
    },
    sub(h) {
      const b = this.b;
      this.t += h;
      damp(b, 1.2, 18, h);
      for (const r of Q.rough)
        if (b.x > r[0] && b.x < r[0] + r[2] && b.y > r[1] && b.y < r[1] + r[3]) {
          damp(b, 1.6, 26, h);
          break;
        }
      for (const s of Q.slope)
        if (inR(b, s)) {
          b.vx += s.d[0] * s.k * h;
          b.vy += s.d[1] * s.k * h;
        }
      for (const s of Q.boost)
        if (inR(b, s)) {
          const al = b.vx * s.d[0] + b.vy * s.d[1];
          if (al < 170) {
            b.vx += s.d[0] * 520 * h;
            b.vy += s.d[1] * 520 * h;
          }
        }
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.r = GOLF_BR + GOLF_WR;
      for (const w of Q.segs) segHit(b, w[0], w[1], w[2], w[3], 0.72);
      if (Q.mill) {
        const [cx, cy, L, sp] = Q.mill;
        this.ma = (mp || 0) + sp * this.t;
        b.r = GOLF_BR + 1.2;
        for (let k = 0; k < 4; k++) {
          const a = this.ma + (k * Math.PI) / 2,
            ex = cx + Math.cos(a) * L,
            ey = cy + Math.sin(a) * L;
          const dx = ex - cx,
            dy = ey - cy,
            LL = dx * dx + dy * dy;
          let tt = ((b.x - cx) * dx + (b.y - cy) * dy) / LL;
          tt = Math.max(0, Math.min(1, tt));
          const px = cx + dx * tt,
            py = cy + dy * tt,
            bvx = -sp * (py - cy),
            bvy = sp * (px - cx);
          b.vx -= bvx;
          b.vy -= bvy;
          segHit(b, cx, cy, ex, ey, 0.6);
          b.vx += bvx;
          b.vy += bvy;
        }
      }
      b.r = GOLF_BR;
      for (const [cx, cy, cr] of Q.posts) ballHit({ x: cx, y: cy, r: cr, vx: 0, vy: 0, m: 1e9 }, b, 0.92);
      if (Q.mill) ballHit({ x: Q.mill[0], y: Q.mill[1], r: 3, vx: 0, vy: 0, m: 1e9 }, b, 0.8);
      Q.kicks.forEach(([cx, cy, cr], i) => {
        if (ballHit({ x: cx, y: cy, r: cr, vx: 0, vy: 0, m: 1e9 }, b, 1.25)) {
          this.kf[i] = this.t;
          const s = Math.hypot(b.vx, b.vy);
          if (s < 80 && s > 0) {
            b.vx *= 80 / s;
            b.vy *= 80 / s;
          }
        }
      });
      const d = Math.hypot(b.x - H.cup[0], b.y - H.cup[1]),
        sp = Math.hypot(b.vx, b.vy);
      if (d < this.near) this.near = d;
      if (d < 3.1 && sp < 95) {
        this.inCup = true;
        this.ent = [b.x, b.y, b.vx, b.vy];
        b.x = H.cup[0];
        b.y = H.cup[1];
        b.vx = b.vy = 0;
        this.done = true;
        return;
      }
      if (d < 4.2 && sp < 140) {
        b.vx += (H.cup[0] - b.x) * 40 * h;
        b.vy += (H.cup[1] - b.y) * 40 * h;
      }
      const onSlope = Q.slope.some(s => inR(b, s));
      if ((sp < 1.2 && this.t > 0.05 && !onSlope) || this.t > 12) {
        b.vx = b.vy = 0;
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
    L = Math.hypot(ux, uy) || 1,
    ex = end[0] - cup[0],
    ey = end[1] - cup[1],
    al = (ex * ux + ey * uy) / L,
    ac = (ex * uy - ey * ux) / L;
  return Math.abs(al) > Math.abs(ac) ? (al < 0 ? 'SHORT' : 'LONG') : ac > 0 ? 'LEFT' : 'RIGHT';
}
function golfCard(g, cls) {
  const N = golfN(g),
    HS = HOLES.slice(0, N),
    tot = p => (g.card[p] || []).reduce((a, b) => a + b, 0);
  const cell = (p, i) => {
    const v = (g.card[p] || [])[i];
    if (v == null) return '<td></td>';
    const d = v - HS[i].par,
      k = v === 1 ? 'ace' : d < 0 ? 'under' : d === 0 ? 'par' : d === 1 ? 'over' : 'over2';
    return `<td><span class="gst ${k}">${v}</span></td>`;
  };
  return `<div class="${cls}"><table><tr><th>Hole</th>${HS.map((_, i) => `<th>${i + 1}</th>`).join('')}<th>Tot</th></tr><tr class="gpar"><th>Par</th>${HS.map(h => `<td>${h.par}</td>`).join('')}<td>${HS.reduce((a, h) => a + h.par, 0)}</td></tr>${P.map(p => `<tr class="${p}"><th>${nm(p)}</th>${HS.map((_, i) => cell(p, i)).join('')}<td><b>${tot(p)}</b></td></tr>`).join('')}</table>
    <div class="gleg"><span><i class="gst ace">1</i>Ace</span><span><i class="gst under">2</i>Under</span><span><i class="gst par">3</i>Par</span><span><i class="gst over">4</i>Over</span></div></div>`;
}
function golfSurround(c, hi) {
  const W = GD.W,
    H = GD.H;
  let sd = hi * 331 + 7;
  const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#EEF0F3');
  bg.addColorStop(1, '#DADDE3');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,124,135,.16)';
  c.lineWidth = 0.25;
  for (let x = GD.dx % 10; x <= W; x += 10) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, H);
    c.stroke();
  }
  for (let y = GD.dy % 10; y <= H; y += 10) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  for (let i = 0; i < 220; i++) {
    c.fillStyle = rn() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(110,115,125,.12)';
    c.fillRect(rn() * W, rn() * H, 0.4, 0.4);
  }
  const shrub = (x, y, r) => {
    circ(c, x + 0.6, y + 1, r, 'rgba(0,0,0,.15)');
    const pal = ['#1F7A3A', '#2A9148', '#3BAA58', '#5CC172'];
    for (let i = 0; i < 14; i++) {
      const a = rn() * 6.28,
        d = rn() * r * 0.7;
      circ(
        c,
        x + Math.cos(a) * d,
        y + Math.sin(a) * d,
        r * (0.35 + rn() * 0.25),
        pal[Math.min(3, Math.floor(rn() * 4))],
      );
    }
    for (let i = 0; i < 5; i++) {
      const a = rn() * 6.28,
        d = rn() * r * 0.8;
      const fc = ['#FF5A7A', '#FFD60A', '#FFFFFF', '#FF8A3D'][Math.floor(rn() * 4)];
      circ(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.55, fc);
    }
  };
  if (GD.dx > 4) {
    for (const side of [0, 1]) {
      const x0 = side ? GD.dx + 100 + 1.5 : 1,
        w = GD.dx - 2.5;
      if (w < 3) continue;
      for (let y = GD.dy + 6; y < GD.dy + 156; y += 22 + rn() * 10) shrub(x0 + w / 2, y, Math.min(w * 0.45, 5.5));
    }
  }
  const hb = c.createLinearGradient(0, 0, 0, GD.dy);
  hb.addColorStop(0, '#2F9A4F');
  hb.addColorStop(1, '#27873F');
  c.fillStyle = hb;
  c.fillRect(0, 0, W, GD.dy - 3);
  for (let x = 0; x < W; x += 2.2) {
    circ(c, x, GD.dy - 3, 1.8 + rn() * 1.2, ['#2A8E47', '#33A353', '#24803C'][Math.floor(rn() * 3)]);
  }
  c.fillStyle = 'rgba(0,0,0,.12)';
  c.fillRect(0, GD.dy - 1.4, W, 1.2);
  for (let i = 0; i < 70; i++) {
    c.fillStyle = rn() < 0.5 ? 'rgba(190,240,170,.25)' : 'rgba(10,50,20,.2)';
    c.beginPath();
    c.ellipse(rn() * W, rn() * (GD.dy - 4), 0.8, 0.4, rn() * 3, 0, 6.28);
    c.fill();
  }
}
/*
 * course layer: surround, green, rough, slopes, tee, walls, boost tile bases, bumper bases, cup.
 * Built once per (hole, size), kept across re-mounts.
 */
function golfLayer(cv, hi) {
  const W = cv.canvas.width,
    Hh = cv.canvas.height,
    key = hi + ':' + W + 'x' + Hh + ':' + GD.dx.toFixed(2) + ':' + GD.dy.toFixed(2);
  return golfCacheGet(
    GOLF_CACHE.layer,
    key,
    () => {
      const off = document.createElement('canvas');
      off.width = W;
      off.height = Hh;
      const c = off.getContext('2d');
      if (!c) return off;
      c.scale(W / GD.W, Hh / GD.H);
      golfSurround(c, hi);
      c.translate(GD.dx, GD.dy);
      const Q = golfGeo(hi),
        H = Q.H;
      c.fillStyle = 'rgba(0,0,0,.16)';
      rrect(c, 1.2, 2.2, 100, 160, 3);
      c.fill();
      c.fillStyle = '#D9DCE2';
      rrect(c, 0, 0, 100, 160, 3);
      c.fill();
      c.strokeStyle = 'rgba(120,124,135,.13)';
      c.lineWidth = 0.25;
      for (let x = 0; x <= 100; x += 10) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 160);
        c.stroke();
      }
      for (let y = 0; y <= 160; y += 10) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(100, y);
        c.stroke();
      }
      c.fillStyle = '#1E9C4A';
      c.fillRect(4, 4, 92, 152);
      const gr = c.createLinearGradient(0, 5, 0, 155);
      gr.addColorStop(0, '#2FC25E');
      gr.addColorStop(1, '#27B253');
      c.fillStyle = gr;
      c.fillRect(5, 5, 90, 150);
      c.save();
      c.beginPath();
      c.rect(5, 5, 90, 150);
      c.clip();
      c.fillStyle = 'rgba(255,255,255,.07)';
      for (let y = 5; y < 155; y += 10) c.fillRect(5, y, 90, 5);
      let sd = hi * 977 + 13;
      const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      c.fillStyle = 'rgba(10,80,30,.10)';
      for (let i = 0; i < 520; i++) {
        c.fillRect(5 + rn() * 90, 5 + rn() * 150, 0.35, 0.9);
      }
      c.fillStyle = 'rgba(255,255,255,.10)';
      for (let i = 0; i < 260; i++) {
        c.fillRect(5 + rn() * 90, 5 + rn() * 150, 0.3, 0.7);
      }
      for (const r of Q.rough) {
        c.fillStyle = '#1C8C40';
        rrect(c, r[0], r[1], r[2], r[3], 2.5);
        c.fill();
        c.fillStyle = 'rgba(0,40,10,.22)';
        for (let i = 0; i < r[2] * r[3] * 0.5; i++) c.fillRect(r[0] + rn() * r[2], r[1] + rn() * r[3], 0.35, 1.1);
        c.fillStyle = 'rgba(120,220,140,.18)';
        for (let i = 0; i < r[2] * r[3] * 0.2; i++) c.fillRect(r[0] + rn() * r[2], r[1] + rn() * r[3], 0.3, 0.8);
      }
      for (const s of Q.slope) {
        const ang = Math.atan2(s.d[1], s.d[0]),
          cx = s.x + s.w / 2,
          cy = s.y + s.h / 2,
          ext = (Math.abs(s.d[0]) * s.w) / 2 + (Math.abs(s.d[1]) * s.h) / 2;
        const lg = c.createLinearGradient(cx - s.d[0] * ext, cy - s.d[1] * ext, cx + s.d[0] * ext, cy + s.d[1] * ext);
        lg.addColorStop(0, '#5FDB82');
        lg.addColorStop(1, '#1F9E48');
        c.fillStyle = lg;
        c.fillRect(s.x, s.y, s.w, s.h);
        c.fillStyle = 'rgba(0,0,0,.16)';
        if (Math.abs(s.d[1]) > 0.5) {
          c.fillRect(s.x, s.y + (s.d[1] > 0 ? s.h - 1 : 0), s.w, 1);
        } else c.fillRect(s.x + (s.d[0] > 0 ? s.w - 1 : 0), s.y, 1, s.h);
        c.save();
        c.translate(cx, cy);
        c.rotate(ang);
        c.strokeStyle = 'rgba(255,255,255,.35)';
        c.lineWidth = 0.7;
        c.lineCap = 'round';
        const span = Math.abs(s.d[0]) * s.h + Math.abs(s.d[1]) * s.w;
        for (let a = -span / 2 + 6; a < span / 2 - 3; a += 12)
          for (let k = -1; k <= 1; k++) {
            c.beginPath();
            c.moveTo(k * 4 - 1.4, a - 2);
            c.lineTo(k * 4 + 1.4, a);
            c.lineTo(k * 4 - 1.4, a + 2);
            c.stroke();
          }
        c.restore();
      }
      c.restore();
      const [tx, ty] = H.tee;
      c.fillStyle = 'rgba(0,0,0,.12)';
      rrect(c, tx - 8 + 0.5, ty - 5 + 0.7, 16, 10, 2);
      c.fill();
      c.fillStyle = '#5BD27E';
      rrect(c, tx - 8, ty - 5, 16, 10, 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 0.4;
      rrect(c, tx - 7, ty - 4, 14, 8, 1.5);
      c.stroke();
      circ(c, tx - 5.5, ty + 2.6, 0.8, '#fff');
      circ(c, tx + 5.5, ty + 2.6, 0.8, '#fff');
      for (const b of H.blocks || [])
        if (golfBig(b)) {
          c.fillStyle = '#E3E5EA';
          c.fillRect(b[0], b[1], b[2], b[3]);
          c.save();
          c.beginPath();
          c.rect(b[0], b[1], b[2], b[3]);
          c.clip();
          c.strokeStyle = 'rgba(120,124,135,.13)';
          c.lineWidth = 0.25;
          for (let x = 0; x <= 100; x += 10) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, 160);
            c.stroke();
          }
          for (let y = 0; y <= 160; y += 10) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(100, y);
            c.stroke();
          }
          c.restore();
        }
      /* boost tile bases (arrows animate per frame) */
      for (const s of Q.boost) {
        c.fillStyle = 'rgba(0,0,0,.18)';
        rrect(c, s.x + 0.5, s.y + 0.8, s.w, s.h, 2);
        c.fill();
        c.fillStyle = '#FFD60A';
        rrect(c, s.x, s.y, s.w, s.h, 2);
        c.fill();
        c.strokeStyle = '#E8B800';
        c.lineWidth = 0.5;
        rrect(c, s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1, 1.6);
        c.stroke();
      }
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const wl = w => {
        c.beginPath();
        c.moveTo(w[0], w[1]);
        c.lineTo(w[2], w[3]);
        c.stroke();
      };
      const shapes = cc => {
        for (const b of H.blocks || [])
          if (!golfBig(b)) {
            cc.fillRect(b[0], b[1], b[2], b[3]);
          }
        for (const t of H.wedge || []) {
          cc.beginPath();
          cc.moveTo(t[0], t[1]);
          cc.lineTo(t[2], t[3]);
          cc.lineTo(t[4], t[5]);
          cc.closePath();
          cc.fill();
        }
      };
      c.save();
      c.translate(1, 1.5);
      c.strokeStyle = 'rgba(0,30,10,.28)';
      c.fillStyle = 'rgba(0,30,10,.28)';
      c.lineWidth = GOLF_WR * 2 + 0.4;
      Q.segs.forEach(wl);
      shapes(c);
      for (const [x, y, r] of Q.posts) circ(c, x, y, r, 'rgba(0,30,10,.28)');
      c.restore();
      c.fillStyle = '#FFFFFF';
      shapes(c);
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = GOLF_WR * 2;
      Q.segs.forEach(wl);
      c.strokeStyle = 'rgba(0,0,0,.07)';
      c.lineWidth = 0.35;
      c.save();
      c.translate(0.4, 0.6);
      Q.segs.forEach(wl);
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,1)';
      c.lineWidth = GOLF_WR * 2 - 0.8;
      Q.segs.forEach(wl);
      c.save();
      c.translate(0.25, 0.45);
      c.strokeStyle = 'rgba(150,155,170,.35)';
      c.lineWidth = 0.5;
      Q.segs.forEach(wl);
      c.restore();
      c.save();
      c.translate(-0.2, -0.35);
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.lineWidth = 0.4;
      Q.segs.forEach(wl);
      c.restore();
      c.strokeStyle = 'rgba(205,210,220,.9)';
      c.lineWidth = 0.28;
      Q.segs.forEach(wl);
      for (const [x, y, r] of Q.posts) {
        const pg = c.createRadialGradient(x - r * 0.35, y - r * 0.35, 0, x, y, r);
        pg.addColorStop(0, '#FFFFFF');
        pg.addColorStop(1, '#DADDE3');
        circ(c, x, y, r, null);
        c.fillStyle = pg;
        c.fill();
        c.strokeStyle = 'rgba(0,0,0,.08)';
        c.lineWidth = 0.35;
        c.stroke();
        circ(c, x, y, r * 0.45, '#F2F3F6');
      }
      /* bumper bases */
      for (const [x, y, r] of Q.kicks) {
        circ(c, x + 0.6, y + 0.9, r, 'rgba(0,30,10,.3)');
        circ(c, x, y, r, '#E5262B');
        circ(c, x, y, r * 0.72, '#FFFFFF');
        circ(c, x, y, r * 0.46, '#E5262B');
        c.fillStyle = 'rgba(255,255,255,.45)';
        c.beginPath();
        c.ellipse(x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.18, -0.6, 0, Math.PI * 2);
        c.fill();
      }
      /* cup */
      const [cx, cy] = H.cup;
      {
        const cr = c.createRadialGradient(cx, cy, 3, cx, cy, 8);
        cr.addColorStop(0, 'rgba(120,255,160,.22)');
        cr.addColorStop(1, 'rgba(120,255,160,0)');
        c.fillStyle = cr;
        c.beginPath();
        c.arc(cx, cy, 8, 0, 6.28);
        c.fill();
      }
      circ(c, cx, cy, 3.5, '#1C8C40');
      circ(c, cx, cy, 3.35, '#E9ECEF');
      circ(c, cx, cy, 3.1, '#0A0A0B');
      const cg = c.createRadialGradient(cx + 0.8, cy + 0.9, 0, cx, cy, 3.1);
      cg.addColorStop(0, 'rgba(60,60,64,.9)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = cg;
      c.beginPath();
      c.arc(cx, cy, 3.1, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)';
      c.lineWidth = 0.35;
      c.beginPath();
      c.arc(cx, cy, 3.25, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
      c.lineCap = 'butt';
      return off;
    },
    6,
  );
}
/* windmill blades (4 arms) and hub rendered once per pixel scale */
function golfMillSprite(ml, ps) {
  return golfCacheGet(
    GOLF_CACHE.mill,
    ml + ':' + ps.toFixed(1),
    () => {
      const S = Math.ceil((ml + 2) * 2 * ps),
        cv = document.createElement('canvas');
      cv.width = S;
      cv.height = S;
      const c = cv.getContext('2d');
      c.scale(ps, ps);
      c.translate(ml + 2, ml + 2);
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2);
        c.fillStyle = '#FFFFFF';
        rrect(c, 1.5, -1.4, ml - 1, 2.8, 0.8);
        c.fill();
        c.strokeStyle = '#C7CBD3';
        c.lineWidth = 0.3;
        c.stroke();
        c.strokeStyle = 'rgba(150,155,165,.7)';
        c.lineWidth = 0.25;
        for (let q = 4; q < ml - 1; q += 2.4) {
          c.beginPath();
          c.moveTo(q, -1.1);
          c.lineTo(q, 1.1);
          c.stroke();
        }
        c.fillStyle = '#E5262B';
        c.fillRect(ml - 2.2, -1.4, 1.7, 2.8);
      }
      const hub = document.createElement('canvas');
      hub.width = hub.height = Math.ceil(8 * ps);
      const h = hub.getContext('2d');
      h.scale(ps, ps);
      h.translate(4, 4);
      circ(h, 0.6, 0.9, 3.2, 'rgba(0,30,10,.3)');
      const hg = h.createRadialGradient(-1, -1, 0, 0, 0, 3.2);
      hg.addColorStop(0, '#FF6A5E');
      hg.addColorStop(1, '#B71C1C');
      circ(h, 0, 0, 3.2, null);
      h.fillStyle = hg;
      h.fill();
      h.strokeStyle = 'rgba(90,10,10,.5)';
      h.lineWidth = 0.3;
      h.beginPath();
      h.arc(0, 0, 2.1, 0, Math.PI * 2);
      h.stroke();
      circ(h, 0, 0, 0.9, '#FFE9C2');
      const sh = document.createElement('canvas');
      sh.width = sh.height = S;
      const d = sh.getContext('2d');
      d.scale(ps, ps);
      d.translate(ml + 2, ml + 2);
      d.fillStyle = 'rgba(0,30,10,.25)';
      for (let k = 0; k < 4; k++) {
        d.rotate(Math.PI / 2);
        d.fillRect(1.5, -1.4, ml - 1, 2.8);
      }
      return { cv, hub, sh, r: ml + 2 };
    },
    3,
  );
}
function golfBall(c, x, y, p, k, a, dz) {
  k = k == null ? 1 : k;
  if (dz == null && window.GNI3P) {
    const im = GNI3P(p, 'golf', GNI3O.golf);
    if (im) {
      const r = GOLF_BR * k;
      c.save();
      if (a != null) c.globalAlpha = a;
      circ(c, x + 0.5 * k, y + 0.8 * k, r, 'rgba(0,0,0,.28)');
      const s = r * 2 * 1.16;
      c.drawImage(im, x - s / 2, y - s / 2, s, s);
      c.restore();
      return;
    }
  }
  if (dz == null) dz = window.GNGL ? GNGL(p, 'golf').slice(1) : '';
  const r = GOLF_BR * k;
  c.save();
  if (a != null) c.globalAlpha = a;
  circ(c, x + 0.5 * k, y + 0.8 * k, r, 'rgba(0,0,0,.28)');
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.7, '#F1F1F4');
  g.addColorStop(1, '#C9CBD3');
  circ(c, x, y, r, null);
  c.fillStyle = g;
  c.fill();
  if (dz) golfDesign(c, x, y, r, k, PCOL[p] || '#FF4F8B', dz);
  c.lineWidth = 0.75 * k;
  c.strokeStyle = PCOL[p];
  c.beginPath();
  c.arc(x, y, r - 0.38 * k, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}
/* golf ball designs */
function golfDesign(c, x, y, r, k, col, dz) {
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.clip();
  if (dz === 'pop' || dz === 'glow') {
    if (dz === 'glow') {
      c.restore();
      c.save();
      c.shadowColor = col;
      c.shadowBlur = r * 2.2;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.clip();
    }
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.35, col);
    g.addColorStop(1, col);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    const g2 = c.createRadialGradient(x, y, r * 0.5, x, y, r);
    g2.addColorStop(0, 'rgba(0,0,0,0)');
    g2.addColorStop(1, 'rgba(0,0,0,.3)');
    c.fillStyle = g2;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  } else if (dz === 'rainbow') {
    const cs = ['#FF5C5C', '#FFB23F', '#FFE14D', '#4CD685', '#4DB2FF', '#9C7CFF'];
    cs.forEach((q, i) => {
      c.fillStyle = q;
      c.fillRect(x - r, y - r + (i * 2 * r) / 6, 2 * r, (2 * r) / 6 + 0.1);
    });
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath();
    c.arc(x - r * 0.35, y - r * 0.4, r * 0.35, 0, 7);
    c.fill();
  } else if (dz === 'smile') {
    c.fillStyle = '#FFD93B';
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.fillStyle = '#3A2A10';
    c.beginPath();
    c.arc(x - r * 0.32, y - r * 0.2, r * 0.12, 0, 7);
    c.arc(x + r * 0.32, y - r * 0.2, r * 0.12, 0, 7);
    c.fill();
    c.strokeStyle = '#3A2A10';
    c.lineWidth = r * 0.12;
    c.beginPath();
    c.arc(x, y + r * 0.05, r * 0.42, 0.4, 2.74);
    c.stroke();
  } else if (dz === 'star') {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.28 : r * 0.7;
      c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a));
    }
    c.closePath();
    c.fill();
  } else if (dz === 'gold') {
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, '#FFF3B0');
    g.addColorStop(0.5, '#FFC93C');
    g.addColorStop(1, '#B07A00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.restore();
}
/* HUD layer: avatars, stroke pills, hole badge. Rebuilt only when its state key changes. */
function golfHudLayer(cv, g, st) {
  const W = GD.W,
    cx = W / 2,
    N = golfN(g),
    hi = Math.min(st.hole, N - 1),
    H = HOLES[hi],
    act = g.status === 'active';
  const key =
    [
      cv.canvas.width,
      cv.canvas.height,
      GD.dx.toFixed(2),
      hi,
      N,
      g.turn,
      act,
      g.strokes.p1,
      g.strokes.p2,
      !!g.holed.p1,
      !!g.holed.p2,
      me,
      nameOf('p1'),
      nameOf('p2'),
    ].join('|') + wkAv();
  if (st.hud && st.hudKey === key) return st.hud;
  let lc = st.hud;
  if (!lc || lc.width !== cv.canvas.width || lc.height !== cv.canvas.height) {
    lc = document.createElement('canvas');
    lc.width = cv.canvas.width;
    lc.height = cv.canvas.height;
  }
  const c = lc.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, lc.width, lc.height);
  const ps = cv.dpr * cv.s;
  c.setTransform(ps, 0, 0, ps, 0, 0);
  const av = (x, p, left) => {
    const on = act && g.turn === p,
      col = PCOL[p];
    if (on) {
      c.strokeStyle = '#FFD60A';
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(x, 10.5, 7.4, 0, 6.28);
      c.stroke();
    }
    circ(c, x, 11.2, 6.6, 'rgba(0,0,0,.25)');
    circ(c, x, 10.5, 6.6, '#fff');
    circ(c, x, 10.5, 5.8, col);
    const gl = c.createRadialGradient(x - 2, 8, 0, x, 10.5, 6);
    gl.addColorStop(0, 'rgba(255,255,255,.4)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gl;
    c.beginPath();
    c.arc(x, 10.5, 5.8, 0, 6.28);
    c.fill();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (!CH.drawHead(c, p, x, 10.5, 5.6)) {
      c.fillStyle = '#fff';
      c.font = '900 6px Nunito,sans-serif';
      c.fillText(nameOf(p).charAt(0).toUpperCase(), x, 10.9);
    }
    c.font = '900 2.9px Nunito,sans-serif';
    c.lineWidth = 0.6;
    c.strokeStyle = 'rgba(0,0,0,.45)';
    const lb = p === me ? 'You' : nameOf(p).slice(0, 10);
    c.strokeText(lb, x, 20.2);
    c.fillText(lb, x, 20.2);
    const px = left ? x + 9 : x - 9,
      n = String(g.strokes[p] || 0),
      pw = 12.5;
    c.fillStyle = 'rgba(0,0,0,.25)';
    rrect(c, left ? px : px - pw, 7.6, pw, 6.4, 3.2);
    c.fill();
    c.fillStyle = '#111114';
    rrect(c, left ? px : px - pw, 7, pw, 6.4, 3.2);
    c.fill();
    const ix = left ? px + 3.4 : px - pw + 3.4;
    c.strokeStyle = '#FFD60A';
    c.lineWidth = 0.8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ix + 1.4, 8.4);
    c.lineTo(ix - 0.4, 12);
    c.stroke();
    c.fillStyle = '#FFD60A';
    rrect(c, ix - 1.8, 11.4, 2.8, 1.2, 0.5);
    c.fill();
    c.lineCap = 'butt';
    c.fillStyle = '#fff';
    c.font = '900 4.2px Nunito,sans-serif';
    c.fillText(n, ix + 5.6, 10.4);
    if (g.holed[p]) {
      circ(c, left ? px + pw + 1.8 : px - pw - 1.8, 10.2, 1.7, '#2FC25E');
      c.fillStyle = '#fff';
      c.font = '900 2.6px Nunito,sans-serif';
      c.fillText('✓', left ? px + pw + 1.8 : px - pw - 1.8, 10.4);
    }
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
  };
  av(9, me, true);
  av(W - 9, other(me), false);
  c.fillStyle = 'rgba(0,0,0,.22)';
  rrect(c, cx - 10, 3.4, 20, 15, 3);
  c.fill();
  c.fillStyle = 'rgba(17,17,20,.86)';
  rrect(c, cx - 10, 2.6, 20, 15, 3);
  c.fill();
  c.strokeStyle = '#fff';
  c.lineWidth = 0.45;
  c.beginPath();
  c.moveTo(cx - 6.4, 9.8);
  c.lineTo(cx - 6.4, 4.4);
  c.stroke();
  c.fillStyle = '#FF3B30';
  c.beginPath();
  c.moveTo(cx - 6.2, 4.4);
  c.lineTo(cx - 3.2, 5.5);
  c.lineTo(cx - 6.2, 6.6);
  c.closePath();
  c.fill();
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.font = '900 4.6px Nunito,sans-serif';
  c.fillText(`${hi + 1}/${N}`, cx + 1.6, 8.6);
  c.fillStyle = '#FFD60A';
  c.font = '900 2.8px Nunito,sans-serif';
  c.fillText(`PAR ${H.par}`, cx, 14.6);
  c.textAlign = 'left';
  st.hud = lc;
  st.hudKey = key;
  return lc;
}
const golfTW = (c, font, txt) => {
  const k = font + '|' + txt;
  let v = GOLF_CACHE.tw.get(k);
  if (v == null) {
    c.font = font;
    v = c.measureText(txt).width;
    GOLF_CACHE.tw.set(k, v);
    if (GOLF_CACHE.tw.size > 80) GOLF_CACHE.tw.delete(GOLF_CACHE.tw.keys().next().value);
  }
  return v;
};
function golfCap(c, txt, cx, y, gold) {
  const font = '900 3.6px Nunito,sans-serif',
    tw = golfTW(c, font, txt) + 9;
  c.save();
  c.font = font;
  if (gold) {
    const gg = c.createLinearGradient(0, y - 3.4, 0, y + 3.4);
    gg.addColorStop(0, '#FFE680');
    gg.addColorStop(0.5, '#F5B800');
    gg.addColorStop(1, '#C98700');
    c.fillStyle = gg;
  } else c.fillStyle = 'rgba(17,17,20,.78)';
  rrect(c, cx - tw / 2, y - 3.4, tw, 6.8, 3.4);
  c.fill();
  c.fillStyle = gold ? '#5A3A00' : '#fff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(txt, cx, y + 0.2);
  c.restore();
}
const golfEaseIn = e => e * e,
  golfEaseOut = e => 1 - Math.pow(1 - e, 3);
/* glyph pre-warm off-frame so the first stamp / capsule / miss word does not stall a frame */
function golfWarm(cv) {
  try {
    const c = cv.ctx;
    if (!c) return;
    c.save();
    c.setTransform(cv.dpr * cv.s, 0, 0, cv.dpr * cv.s, 0, 0);
    c.globalAlpha = 0;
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
      c.font = f;
      c.lineWidth = 1;
      c.strokeText(t, -900, -900);
      c.fillText(t, -900, -900);
    }
    c.rotate(-0.14);
    c.scale(0.85, 0.85);
    c.font = '900 9px Nunito,system-ui,sans-serif';
    c.fillText('HOLE IN ONE!ALBATROSS EAGLE BIRDIE PAR BOGEY DOUBLE MAX STROKES+0123456789', -900, -900);
    c.restore();
  } catch (e) {
    report(e);
  }
}
const GOLF1 = {
  title: 'Mini Golf',
  blurb: 'Nine holes of putt-putt with windmills and boosts. Fewest strokes wins.',
  modal() {
    return `<h2>New Mini Golf</h2><p class="sub">Pull back from the ball and let go. Nine holes, lowest total wins.</p>${startRow('golf')}`;
  },
  async start() {
    const t = HOLES[0].tee;
    await create(
      base('golf', {
        n: 9,
        hole: 0,
        pos: { p1: t, p2: t },
        strokes: { p1: 0, p2: 0 },
        holed: { p1: 0, p2: 0 },
        card: { p1: [], p2: [] },
        turn: me,
        lastShot: null,
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub(g) {
    const ls = g.lastShot;
    let m = '';
    if (g.status === 'active' && g.turn === me && ls && ls.by !== me) {
      const who = nameOf(ls.by);
      m =
        ls.hole !== g.hole || (g.holed || {})[ls.by]
          ? ` · ${who} holed out in ${ls.n}`
          : ` · ${who} took stroke ${ls.n}`;
    }
    return `Hole ${Math.min(g.hole + 1, golfN(g))} of ${golfN(g)}${m}`;
  },
  view(g) {
    const N = golfN(g),
      tot = p => (g.card[p] || []).reduce((a, b) => a + b, 0),
      act = g.status === 'active',
      can = act && g.turn === me,
      hi = Math.min(g.hole, N - 1),
      H = HOLES[hi];
    if (!act)
      return `${head('Mini Golf')}${winBanner(g, `, ${Math.min(tot('p1'), tot('p2'))} to ${Math.max(tot('p1'), tot('p2'))}`)}${golfCard(g, 'gsum')}${doneRow(g)}`;
    const sr = `Hole ${hi + 1} of ${N}, par ${H.par}. ${can ? `Your putt, stroke ${(g.strokes[me] || 0) + 1}. Pull back and release.` : g.holed[me] ? 'You’re in. Waiting on ' + nm(other(me)) + '.' : nm(g.turn) + ' is putting.'}`;
    return `${head('Mini Golf')}<p class="sr-only" role="status">${sr}</p><div class="cvwrap gwrap bleed" id="cv-host"></div>${golfCard(g, 'scard')}`;
  },
  after(g) {
    const host = document.getElementById('cv-host');
    if (!host || !CV.cur) return;
    host.style.maxWidth = '';
    host.style.width = '';
    host.style.marginInline = '';
    const w = host.clientWidth,
      sp = this.cv;
    const fit = h => {
      golfSize(w, h);
      sp.W = GD.W;
      sp.H = GD.H;
      host.style.aspectRatio = `${sp.W} / ${sp.H}`;
      cvMount(g, sp);
    };
    const h = golfFreeH(host);
    if (w < 100 || h < 150) return;
    fit(h);
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) fit(h - over);
  },
  /* test probes */
  holes() {
    return HOLES;
  },
  trace(hole, x, y, vx, vy) {
    const s = golfSim(hole, x, y, vx, vy, 0);
    const out = [];
    let n = 0;
    while (!s.done && n++ < 600) {
      s.step(1 / 60);
      if (n % 6 === 0)
        out.push([+s.t.toFixed(2), +s.b.x.toFixed(1), +s.b.y.toFixed(1), +Math.hypot(s.b.vx, s.b.vy).toFixed(1)]);
    }
    return out;
  },
  determinism() {
    const runs = [[1 / 60], [1 / 120], [0.0137, 0.0163, 0.009], [0.05, 0.016, 0.033], [1 / 90]].map(dts => {
      const s = golfSim(1, 25, 140, 120.5, -165.3, 0);
      let i = 0,
        n = 0;
      while (!s.done && n++ < 5000) s.step(dts[i++ % dts.length]);
      return [+s.b.x.toFixed(4), +s.b.y.toFixed(4), s.inCup];
    });
    const ref = JSON.stringify(runs[0]);
    return { same: runs.every(r => JSON.stringify(r) === ref), runs };
  },
  probe(hole, x, y, vx, vy, mp) {
    const s = golfSim(hole, x, y, +vx.toFixed(3), +vy.toFixed(3), mp || 0);
    let n = 0;
    while (!s.done && n++ < 4000) s.step(1 / 60);
    return { inCup: s.inCup, x: +s.b.x.toFixed(2), y: +s.b.y.toFixed(2), t: +s.t.toFixed(2), near: +s.near.toFixed(2) };
  },
  dbg() {
    const cv = CV.cur,
      g = cur();
    if (!cv || !g || g.type !== 'golf') return null;
    const st = cv.st;
    return {
      s: cv.s,
      dx: GD.dx,
      dy: GD.dy,
      W: GD.W,
      H: GD.H,
      hole: st.hole,
      pos: st.pos,
      drag: st.drag ? { len: Math.hypot(...this.cv.vec(st)), full: st.drag.full, near: st.drag.near } : null,
      sim: st.sim
        ? {
            t: +st.sim.t.toFixed(3),
            v: +Math.hypot(st.sim.b.vx, st.sim.b.vy).toFixed(1),
            x: +st.sim.b.x.toFixed(2),
            y: +st.sim.b.y.toFixed(2),
          }
        : null,
      sink: !!st.sink,
      stamp: st.stamp && st.stamp.t,
      miss: st.miss && st.miss.w,
      sent: st.sentAt ? performance.now() >= st.sentAt && performance.now() < st.sentAt + GOLF_SENT * 1000 : false,
      gest: !!st.gest,
      intro: !!st.intro,
      tShot: st.tShot,
      tStop: st.tStop,
      turn: g.turn,
      strokes: g.strokes,
      holed: g.holed,
      ls: g.lastShot && g.lastShot.id,
    };
  },
  cv: {
    W: 100,
    H: 184,
    init(cv, g) {
      cv.stMe = me;
      const fresh = !(g.strokes.p1 || g.strokes.p2);
      const sn = golfSeenGet(g.id),
        ls0 = g.lastShot,
        seen = ls0 && (ls0.by === me || sn === ls0.id || (sn == null && g.status !== 'active')) ? ls0.id : sn;
      cv.st = {
        pos: clone(g.pos),
        hole: g.hole,
        hd: clone(g.holed || {}),
        seen,
        sim: null,
        simBy: null,
        drag: null,
        intro: fresh && g.status === 'active' ? performance.now() : 0,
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
      if (ls0 && ls0.id !== seen && ls0.by !== me) {
        const st = cv.st;
        st.intro = 0;
        if (ls0.hole !== g.hole) {
          st.hole = ls0.hole;
          P.forEach(p => {
            st.hd[p] = 1;
          });
          st.hd[ls0.by] = 0;
        }
        st.pos[ls0.by] = ls0.from.slice();
      }
      if (!cv.gfPtr) {
        cv.gfPtr = true;
        this.bind(cv);
        setTimeout(() => golfWarm(cv), 30);
      }
    },
    /*
     * Pointer handling owned by the game: capture on the canvas, rect cached at pointerdown, nothing
     * read from layout in pointermove,
     *     pointercancel / lostpointercapture finish the gesture with the last known point (a
     *     pulled-back putt is never dropped).
     */
    bind(cv) {
      const el = cv.canvas;
      el.style.touchAction = 'none';
      const toW = e => {
        const r = cv.st.rect;
        return { x: (e.clientX - r.l) / r.s - GD.dx, y: (e.clientY - r.t) / r.s - GD.dy };
      };
      el.addEventListener(
        'pointerdown',
        e => {
          const st = cv.st;
          if (!st || st.ptr != null) return;
          e.preventDefault();
          const r = el.getBoundingClientRect();
          st.rect = {
            l: r.left,
            t: r.top,
            s: cv.s,
            vh: Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
          };
          st.ptr = e.pointerId;
          st.last = toW(e);
          st.gest = true;
          try {
            el.setPointerCapture(e.pointerId);
          } catch (e) {
            report(e);
          }
          GOLF1.cv.pdown(cv, st.last, cur());
        },
        { passive: false },
      );
      el.addEventListener(
        'pointermove',
        e => {
          const st = cv.st;
          if (!st || st.ptr !== e.pointerId) return;
          e.preventDefault();
          st.last = toW(e);
          if (st.drag) {
            st.drag.x = st.last.x;
            st.drag.y = st.last.y;
          }
        },
        { passive: false },
      );
      const end = e => {
        const st = cv.st;
        if (!st || st.ptr !== e.pointerId) return;
        const p = e.type === 'pointerup' ? toW(e) : st.last;
        st.ptr = null;
        GOLF1.cv.pup(cv, p, cur());
        st.gest = false;
        if (ui.needRender) {
          ui.needRender = false;
          render();
        }
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('lostpointercapture', end);
    },
    apply(cv, g) {
      const st = cv.st;
      st.pos = clone(g.pos);
      st.hd = clone(g.holed || {});
      if (g.hole !== st.hole) {
        st.hole = g.hole;
        st.intro = performance.now();
      }
    },
    sync(cv, g) {
      if (cv.stMe !== me && !cv.st.sim && !cv.st.sink && !cv.st.gest) this.init(cv, g);
      const st = cv.st,
        ls = g.lastShot;
      if (st.sim || st.sink) return;
      if (performance.now() < st.hold) {
        st.pend = true;
        return;
      }
      if (ls && ls.id !== st.seen) {
        st.seen = ls.id;
        golfSeenSet(g.id, ls.id);
        if (ls.by !== me) {
          if (ls.hole !== st.hole) {
            st.hole = ls.hole;
          }
          st.simBy = ls.by;
          st.ma = ls.mp || 0;
          st.sim = golfSim(ls.hole, ls.from[0], ls.from[1], ls.vx, ls.vy, ls.mp || 0);
          st.shotStrokes = ls.n || null;
          st.onDone = () => {
            const gg = cur();
            if (gg && gg.id === g.id) GOLF1.cv.sync(cv, gg);
          };
          return;
        }
      }
      this.apply(cv, g);
    },
    step(cv, dt) {
      const st = cv.st,
        now = performance.now(),
        Q = golfGeo(st.hole);
      if (Q.mill) {
        if (st.sim) st.ma = st.sim.ma;
        else st.ma += Q.mill[3] * dt;
      }
      if (st.sim) {
        st.sim.step(dt);
        st.kf = st.sim.kf;
        if (st.sim.done) {
          const s = st.sim;
          st.sim = null;
          st.tStop = now;
          st.pos[st.simBy] = [s.b.x, s.b.y];
          if (s.inCup) {
            st.hd[st.simBy] = 1;
            st.sink = { p: st.simBy, x0: s.ent[0], y0: s.ent[1], cx: Q.H.cup[0], cy: Q.H.cup[1], t0: now, s };
            try {
              navigator.vibrate && navigator.vibrate(30);
            } catch (e) {
              report(e);
            }
          } else {
            if (
              st.simBy === me &&
              st.shotFrom &&
              (s.near < 16 || Math.hypot(s.b.x - Q.H.cup[0], s.b.y - Q.H.cup[1]) < 16)
            )
              st.miss = { t0: now, w: golfMissWord(st.shotFrom, Q.H.cup, [s.b.x, s.b.y]), x: s.b.x, y: s.b.y };
            const fn = st.onDone;
            st.onDone = null;
            if (fn) fn(s);
          }
        }
      }
      if (st.sink && now - st.sink.t0 > GOLF_SINK * 1000) {
        const sk = st.sink;
        st.sink = null;
        const gg = cur();
        const n = st.simBy === me ? st.myN : st.shotStrokes || (gg && gg.strokes ? gg.strokes[sk.p] : 0) || 0;
        if (n) {
          const sp = golfStampOf(n, Q.H.par, true);
          st.stamp = { ...sp, t0: now, by: sk.p };
          st.hold = now + GOLF_STAMP * 1000;
        }
        const fn = st.onDone;
        st.onDone = null;
        if (fn) {
          if (st.finalShot && sk.p === me) {
            st.finalShot = false;
            setTimeout(() => fn(sk.s), GOLF_STAMP * 1000 - 50);
          } else fn(sk.s);
        }
      }
      if (st.miss && now - st.miss.t0 > 900) st.miss = null;
      if (st.pend && now >= st.hold) {
        st.pend = false;
        const gg = cur();
        if (gg && gg.id === cv.id) GOLF1.cv.sync(cv, gg);
      }
    },
    pdown(cv, p, g) {
      const st = cv.st,
        now = performance.now();
      st.intro = 0;
      if (!g || g.turn !== me || g.status !== 'active' || st.sim || st.sink || g.holed[me] || now < st.hold) return;
      const b = st.pos[me];
      const near = Math.hypot(p.x - b[0], p.y - b[1]) < 20,
        r = st.rect,
        oy = near ? b[1] : p.y,
        room = (r.vh - (r.t + (oy + GD.dy) * cv.s)) / cv.s - 3;
      st.drag = { x: p.x, y: p.y, sx: p.x, sy: p.y, near, full: Math.max(24, Math.min(42, room)) };
    },
    vec(st) {
      const d = st.drag,
        b = st.pos[me],
        ox = d.near ? b[0] : d.sx,
        oy = d.near ? b[1] : d.sy;
      return [ox - d.x, oy - d.y];
    },
    pup(cv, p, g) {
      const st = cv.st,
        d = st.drag;
      if (!d) return;
      const [dx, dy] = this.vec(st);
      st.drag = null;
      if (!g || g.turn !== me || g.status !== 'active') return;
      const len = Math.hypot(dx, dy);
      if (len < 3) return;
      const b = st.pos[me],
        F = d.full || 42,
        pw = Math.min(len, F) / F,
        v = pw * GOLF_VMAX,
        vx = +((dx / len) * v).toFixed(3),
        vy = +((dy / len) * v).toFixed(3),
        id = shotId(),
        from = [b[0], b[1]],
        mp = +(st.ma % (Math.PI * 2)).toFixed(4),
        N = golfN(g);
      const n = (g.strokes[me] || 0) + 1;
      st.myN = n;
      st.seen = id;
      golfSeenSet(g.id, id);
      st.simBy = me;
      st.hole = g.hole;
      st.shotFrom = from;
      st.tShot = performance.now();
      st.sentAt = 0;
      st.sim = golfSim(g.hole, b[0], b[1], vx, vy, mp);
      st.finalShot = !!(g.holed[other(me)] && g.hole + 1 >= N);
      golfHintDone();
      st.onDone = s => {
        const fin = [+s.b.x.toFixed(2), +s.b.y.toFixed(2)],
          strokes = { ...g.strokes, [me]: n },
          holed = { ...g.holed };
        if (s.inCup || n >= 8) holed[me] = 1;
        const patch = {
          pos: { [me]: fin },
          strokes: { [me]: n },
          holed: { [me]: holed[me] ? 1 : 0 },
          lastShot: { id, by: me, from, vx, vy, hole: g.hole, mp, n },
        };
        if (!s.inCup && n >= 8) toast('Max 8 strokes. Picked up.');
        if (holed.p1 && holed.p2) {
          const card = { p1: [...(g.card.p1 || []), strokes.p1], p2: [...(g.card.p2 || []), strokes.p2] };
          patch.card = card;
          if (g.hole + 1 >= N) {
            const a = card.p1.reduce((x, y) => x + y, 0),
              b2 = card.p2.reduce((x, y) => x + y, 0);
            patch.status = 'done';
            patch.winner = a === b2 ? 'tie' : a < b2 ? 'p1' : 'p2';
          } else {
            const nh = g.hole + 1,
              t = HOLES[nh].tee;
            patch.hole = nh;
            patch.pos = { p1: t, p2: t };
            patch.strokes = { p1: 0, p2: 0 };
            patch.holed = { p1: 0, p2: 0 };
            patch.turn = nh % 2 ? other(g.by) : g.by;
          }
        } else patch.turn = holed[other(me)] ? me : other(me);
        if (patch.turn !== me || patch.status === 'done')
          st.sentAt = performance.now() + (s.inCup ? GOLF_STAMP * 1000 : 0);
        upd(g, patch);
      };
    },
    draw(cv, c) {
      const st = cv.st,
        g = cur();
      if (!g || g.type !== 'golf') return;
      const now = performance.now(),
        Q = golfGeo(st.hole),
        H = Q.H,
        T = now / 1000,
        ps = cv.dpr * cv.s;
      const L = golfLayer(cv, st.hole);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(L, 0, 0);
      const hl = golfHudLayer(cv, g, st);
      c.drawImage(hl, 0, 0);
      c.restore();
      c.save();
      c.translate(GD.dx, GD.dy);
      /* boost tile arrows (slow scroll) */
      for (const s of Q.boost) {
        c.save();
        c.beginPath();
        c.rect(s.x + 0.8, s.y + 0.8, s.w - 1.6, s.h - 1.6);
        c.clip();
        c.translate(s.x + s.w / 2, s.y + s.h / 2);
        c.rotate(Math.atan2(s.d[1], s.d[0]) + Math.PI / 2);
        const span = Math.abs(s.d[0]) * s.w + Math.abs(s.d[1]) * s.h,
          wid = Math.abs(s.d[0]) * s.h + Math.abs(s.d[1]) * s.w,
          off = (T * 8) % 7;
        c.fillStyle = '#111114';
        for (let a = span / 2 + 7 - off; a > -span / 2 - 7; a -= 7) {
          const aw = Math.min(wid * 0.34, 5.2);
          c.beginPath();
          c.moveTo(-aw, a + 2.4);
          c.lineTo(0, a - 1.6);
          c.lineTo(aw, a + 2.4);
          c.lineTo(aw, a + 4.2);
          c.lineTo(0, a + 0.2);
          c.lineTo(-aw, a + 4.2);
          c.closePath();
          c.fill();
        }
        c.restore();
      }
      /* bumper pulse only while hit */
      Q.kicks.forEach(([x, y, r], i) => {
        const f = st.kf && st.kf[i] != null && st.sim ? Math.max(0, 1 - (st.sim.t - st.kf[i]) / 0.25) : 0;
        if (f > 0) {
          const rr = r * (1 + 0.18 * f);
          circ(c, x, y, rr, '#E5262B');
          circ(c, x, y, rr * 0.72, '#FFFFFF');
          circ(c, x, y, rr * 0.46, '#FFD60A');
        }
      });
      const [cx, cy] = H.cup;
      // balls
      const near = st.sim && Math.hypot(st.sim.b.x - cx, st.sim.b.y - cy) < 14;
      const same =
        st.pos.p1 &&
        st.pos.p2 &&
        Math.abs(st.pos.p1[0] - st.pos.p2[0]) < 0.5 &&
        Math.abs(st.pos.p1[1] - st.pos.p2[1]) < 0.5;
      P.forEach(p => {
        if ((st.sim || st.sink) && st.simBy === p) return;
        const b = st.pos[p];
        if (!b || st.hd[p]) return;
        const off = same && !st.hd[other(p)] ? (p === 'p1' ? -2.6 : 2.6) : 0;
        golfBall(c, b[0] + off, b[1], p);
      });
      /* drop: 300 ms ease-in slide to the cup center, shrinking and fading */
      if (st.sink) {
        const k = golfEaseIn(Math.min(1, (now - st.sink.t0) / (GOLF_SINK * 1000))),
          sk = st.sink;
        golfBall(c, sk.x0 + (sk.cx - sk.x0) * k, sk.y0 + (sk.cy - sk.y0) * k, sk.p, 1 - 0.7 * k, 1 - 0.6 * k);
      }
      if (st.sim) {
        const [bx, by] = st.sim.pos();
        golfBall(c, bx, by, st.simBy);
      }
      // windmill
      if (Q.mill) {
        const [mx, my, ml] = Q.mill,
          sp = golfMillSprite(ml, ps),
          R = sp.r;
        c.save();
        c.translate(mx + 0.9, my + 1.3);
        c.rotate(st.ma);
        c.drawImage(sp.sh, -R, -R, 2 * R, 2 * R);
        c.restore();
        c.save();
        c.translate(mx, my);
        c.rotate(st.ma);
        c.drawImage(sp.cv, -R, -R, 2 * R, 2 * R);
        c.restore();
        c.drawImage(sp.hub, mx - 4, my - 4, 8, 8);
      }
      // flag
      c.save();
      c.globalAlpha = near ? 0.45 : 1;
      c.strokeStyle = 'rgba(0,30,10,.25)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx + 7, cy + 3);
      c.stroke();
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 0.8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx, cy - 15);
      c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.18)';
      c.lineWidth = 0.3;
      c.beginPath();
      c.moveTo(cx + 0.3, cy - 0.5);
      c.lineTo(cx + 0.3, cy - 15);
      c.stroke();
      const wv = Math.sin(T * 3) * 0.8;
      c.fillStyle = '#FF2D2D';
      c.beginPath();
      c.moveTo(cx + 0.3, cy - 15);
      c.quadraticCurveTo(cx + 4.5, cy - 14.2 + wv, cx + 8.6, cy - 12.4 + wv * 0.4);
      c.quadraticCurveTo(cx + 4.5, cy - 11 - wv, cx + 0.3, cy - 9.8);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(0,0,0,.15)';
      c.beginPath();
      c.moveTo(cx + 0.3, cy - 12.4);
      c.lineTo(cx + 8.6, cy - 12.4 + wv * 0.4);
      c.lineTo(cx + 0.3, cy - 9.8);
      c.closePath();
      c.fill();
      circ(c, cx, cy - 15.3, 0.6, '#FFD60A');
      c.restore();
      // aim: dotted power line forward from the ball
      if (st.drag && g && !st.sim) {
        const [dx, dy] = this.vec(st),
          len = Math.hypot(dx, dy),
          b = st.pos[me];
        if (len > 2) {
          const F = st.drag.full || 42,
            pw = Math.min(len, F) / F,
            ux = dx / len,
            uy = dy / len,
            dl = 4 + pw * 36;
          circ(c, b[0], b[1], 3.6 + pw * 1.6, 'rgba(255,255,255,.22)');
          /* power color: white, then yellow, then red near full, pulsing at max */ const pc =
              pw < 0.55 ? [255, 255, 255] : pw < 0.85 ? [255, 214, 10] : [255, 69, 58],
            pul = pw > 0.96 ? 1 + 0.18 * Math.sin(performance.now() / 60) : 1;
          for (let k = 4; k < dl; k += 2.5) {
            const a = 1 - 0.45 * (k / dl);
            c.fillStyle = `rgba(${pc[0]},${pc[1]},${pc[2]},${a.toFixed(2)})`;
            c.beginPath();
            c.arc(b[0] + ux * k, b[1] + uy * k, 0.78 * pul, 0, Math.PI * 2);
            c.fill();
          }
          const ex = b[0] + ux * (dl + 1.6),
            ey = b[1] + uy * (dl + 1.6);
          c.fillStyle = `rgb(${pc.join(',')})`;
          c.beginPath();
          c.moveTo(ex + ux * 2.2, ey + uy * 2.2);
          c.lineTo(ex - uy * 1.7, ey + ux * 1.7);
          c.lineTo(ex + uy * 1.7, ey - ux * 1.7);
          c.closePath();
          c.fill();
        }
      }
      /* near-miss word, 900 ms by the ball */
      if (st.miss) {
        const e = (now - st.miss.t0) / 900,
          sc = 0.6 + 0.4 * golfEaseOut(Math.min(1, e * 3)),
          al = e > 0.75 ? (1 - e) / 0.25 : 1;
        c.save();
        c.globalAlpha = al;
        c.translate(st.miss.x, Math.max(10, st.miss.y - 7));
        c.scale(sc, sc);
        c.font = '900 5px Nunito,sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.lineWidth = 1.1;
        c.strokeStyle = 'rgba(0,0,0,.6)';
        c.strokeText(st.miss.w, 0, 0);
        c.fillStyle = '#fff';
        c.fillText(st.miss.w, 0, 0);
        c.restore();
      }
      // stamp after sinking (one pop, 1.2 s)
      if (st.stamp) {
        const k = (now - st.stamp.t0) / (GOLF_STAMP * 1000);
        if (k > 1) st.stamp = null;
        else {
          const s = 0.7 + 0.3 * golfEaseOut(Math.min(1, k / 0.25)),
            al = k > 0.8 ? (1 - k) / 0.2 : 1;
          c.save();
          c.globalAlpha = al;
          c.translate(50, 80);
          c.rotate(-0.14);
          c.scale(s, s);
          c.font = '900 9px Nunito,system-ui,sans-serif';
          const tw = golfTW(c, '900 9px Nunito,system-ui,sans-serif', st.stamp.t) + 10;
          c.fillStyle = 'rgba(255,255,255,.94)';
          rrect(c, -tw / 2, -8, tw, 16, 3);
          c.fill();
          c.strokeStyle = st.stamp.c;
          c.lineWidth = 1.2;
          rrect(c, -tw / 2 + 1.4, -6.6, tw - 2.8, 13.2, 2.2);
          c.stroke();
          c.fillStyle = st.stamp.c;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(st.stamp.t, 0, 0.6);
          c.restore();
        }
      }
      /* in-scene turn line (bottom capsule), one at a time */
      {
        const act = g.status === 'active',
          can = act && g.turn === me && !g.holed[me],
          sent = st.sentAt && now >= st.sentAt && now < st.sentAt + GOLF_SENT * 1000;
        let txt = '',
          gold = false;
        if (st.sim && st.simBy && st.simBy !== me) txt = `${nameOf(st.simBy)}’s putt`;
        else if (sent) txt = 'Sent';
        else if (st.sim || st.sink || st.stamp || st.drag) txt = '';
        else if (can) {
          if (!golfHintSeen()) {
            txt = 'Your turn · pull back from the ball, let go';
            gold = true;
          } else txt = `Your turn · stroke ${(g.strokes[me] || 0) + 1}`;
        } else if (g.holed[me] && act) txt = `You’re in · waiting on ${nameOf(other(me))}`;
        else if (act) txt = 'Waiting for opponent...';
        if (txt) {
          const gap = GD.H - GD.dy - 160,
            yy = gap >= 8 ? 160 + gap / 2 : 150;
          golfCap(c, txt, 50, yy, gold);
        }
      }
      // hole intro card (1.2 s, any touch dismisses it)
      if (st.intro) {
        const e = (now - st.intro) / 1200;
        if (e > 1) st.intro = 0;
        else {
          const ap = e < 0.18 ? e / 0.18 : e > 0.78 ? (1 - e) / 0.22 : 1,
            sc = 0.85 + 0.15 * golfEaseOut(Math.min(1, e / 0.18));
          c.save();
          c.fillStyle = `rgba(17,17,20,${(0.28 * ap).toFixed(3)})`;
          c.fillRect(0, 0, 100, 160);
          c.globalAlpha = ap;
          c.translate(50, 74);
          c.scale(sc, sc);
          c.fillStyle = 'rgba(0,0,0,.2)';
          rrect(c, -29, -15, 58, 34, 6);
          c.fill();
          c.fillStyle = '#FFFFFF';
          rrect(c, -29, -17, 58, 34, 6);
          c.fill();
          c.strokeStyle = '#111114';
          c.lineWidth = 0.9;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-19, 8);
          c.lineTo(-19, -10);
          c.stroke();
          c.fillStyle = '#FF2D2D';
          c.beginPath();
          c.moveTo(-18.5, -10);
          c.lineTo(-10.5, -7);
          c.lineTo(-18.5, -4);
          c.closePath();
          c.fill();
          c.fillStyle = '#0A0A0B';
          c.beginPath();
          c.ellipse(-19, 8.4, 3.4, 1.2, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#111114';
          c.textAlign = 'left';
          c.textBaseline = 'middle';
          c.font = '900 9px Nunito,system-ui,sans-serif';
          c.fillText(`Hole ${st.hole + 1}/${golfN(g)}`, -7, -5);
          c.fillStyle = '#76767E';
          c.font = '800 5px Nunito,system-ui,sans-serif';
          c.fillText(`Par ${H.par}`, -7, 6);
          c.restore();
          c.textBaseline = 'alphabetic';
        }
      }
      c.restore();
    },
  },
  async act(a) {
    if (a === 'golf-start' || a === 'golf-again') return this.start();
  },
};
