/* Bowling: how the ball rolls and the pins fall */
/*
 * BOWLING (iPhone feel. Drag the ball to aim, swipe up to bowl. The physics runs to the end at
 * release; the screen plays it back time-based: 1.6s roll, one calm 0.4s tumble per pin, no shake.
 * Pre-rendered lane, pin and ball sprites, dirty-rect drawing, cached score strip.)
 */
const PINS = (() => {
  const p = [],
    rows = [[30], [24.4, 35.6], [18.8, 30, 41.2], [13.2, 24.4, 35.6, 46.8]];
  rows.forEach((r, k) => r.forEach(x => p.push([x, 42 - k * 9.5])));
  return p;
})();
/* pins slide less and bounce off each other less, so a head-on hit leaves pins; strikes need the pocket */
const BWK = { pd: 1.5, pc: 12, pp: 0.75, bp: 0.8, wall: 0.55 };
function bowlSim(up, x, vx, vy, spin) {
  const K = BWK,
    ball = { x, y: 186, vx, vy, r: 4.2, m: 7 },
    pins = PINS.map((p, i) => ({ i, x: p[0], y: p[1], vx: 0, vy: 0, r: 2.3, m: 1.5, up: !!up[i], moved: false }));
  return {
    ball,
    pins,
    gutter: false,
    t: 0,
    done: false,
    acc: 0,
    step(dt) {
      const h = 1 / 240;
      this.acc += dt;
      while (this.acc >= h && !this.done) {
        this.acc -= h;
        this.sub(h);
      }
    },
    sub(h) {
      const b = this.ball;
      this.t += h;
      if (!this.gutter) {
        if (b.y < 135) b.vx += spin * 55 * h;
        if (b.x - b.r < 10 || b.x + b.r > 50) {
          this.gutter = true;
          b.vx = 0;
          b.x = b.x < 30 ? 6.5 : 53.5;
        }
      }
      b.x += b.vx * h;
      b.y += b.vy * h;
      damp(b, 0, 2, h);
      let moving = b.y > -12;
      for (const q of this.pins) {
        if (!q.up) continue;
        damp(q, K.pd, K.pc, h);
        q.x += q.vx * h;
        q.y += q.vy * h;
        if (q.x < 3 + q.r) {
          q.x = 3 + q.r;
          q.vx = Math.abs(q.vx) * K.wall;
        }
        if (q.x > 57 - q.r) {
          q.x = 57 - q.r;
          q.vx = -Math.abs(q.vx) * K.wall;
        }
        if (!q.moved && (Math.hypot(q.x - PINS[q.i][0], q.y - PINS[q.i][1]) > 1.3 || q.x < 10 || q.x > 50 || q.y < -3))
          q.moved = true;
        if (b.y < -12) damp(q, 3, 30, h);
        if (Math.hypot(q.vx, q.vy) > 1.5) moving = true;
      }
      if (!this.gutter) for (const q of this.pins) if (q.up) ballHit(b, q, K.bp);
      for (let i = 0; i < 10; i++)
        for (let j = i + 1; j < 10; j++) {
          const a = this.pins[i],
            c = this.pins[j];
          if (a.up && c.up) ballHit(a, c, K.pp);
        }
      if (!moving || this.t > 3.6) {
        this.done = true;
      }
    },
  };
}
/*
 * run a shot to the end right away (deterministic: both phones see the same roll). Returns the ball
 * trace, the contact time and each pin's hit.
 */
function bowlRun(up, x, vx, vy, spin) {
  const sim = bowlSim(up, x, vx, vy, spin),
    tr = [],
    hit = {};
  let tc = null,
    n = 0;
  while (!sim.done) {
    sim.sub(1 / 240);
    n++;
    const b = sim.ball;
    if (tc == null && b.y <= 46) tc = sim.t;
    if (n % 3 === 0) tr.push([sim.t, b.x, b.y]);
    for (const q of sim.pins) if (q.up && q.moved && !hit[q.i]) hit[q.i] = { t: sim.t, vx: q.vx, vy: q.vy };
  }
  if (tc == null) tc = sim.t;
  tr.push([sim.t + 0.01, sim.ball.x, sim.ball.y]);
  return {
    tr,
    tc,
    hit,
    pins: sim.pins.map(q => ({ i: q.i, x: q.x, y: q.y, up: q.up, moved: q.moved })),
    gutter: sim.gutter,
    t: sim.t,
  };
}
function bowlPos(rolls, N) {
  let i = 0;
  for (let f = 0; f < N; f++) {
    const last = f === N - 1,
      a = rolls[i];
    if (a == null) return { f, ball: 1, fresh: true };
    if (!last) {
      if (a === 10) {
        i++;
        continue;
      }
      const b = rolls[i + 1];
      if (b == null) return { f, ball: 2, fresh: false };
      i += 2;
      continue;
    }
    const b = rolls[i + 1];
    if (b == null) return { f, ball: 2, fresh: a === 10 };
    if (a !== 10 && a + b < 10) return { done: true };
    const c = rolls[i + 2];
    if (c == null) return { f, ball: 3, fresh: (a === 10 && b === 10) || (a !== 10 && a + b === 10) };
    return { done: true };
  }
  return { done: true };
}
