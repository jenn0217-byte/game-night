/* Bowling: how the ball rolls and the pins fall */
/*
 * BOWLING (iPhone feel. Drag the ball to aim, swipe up to bowl. The physics runs to the end at
 * release; the screen plays it back time-based: 1.6s roll, one calm 0.4s tumble per pin, no shake.
 * Pre-rendered lane, pin and ball sprites, dirty-rect drawing, cached score strip.)
 */
const PINS = (() => {
  const p = [],
    rows = [[30], [24.4, 35.6], [18.8, 30, 41.2], [13.2, 24.4, 35.6, 46.8]];
  rows.forEach((row, k) => row.forEach(x => p.push([x, 42 - k * 9.5])));
  return p;
})();
/* pins slide less and bounce off each other less, so a head-on hit leaves pins; strikes need the pocket */
const PIN_PHYSICS = { pd: 1.5, pc: 12, pp: 0.75, bp: 0.8, wall: 0.55 };
function bowlSim(up, x, vx, vy, spin) {
  const assets = PIN_PHYSICS,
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
      const ball = this.ball;
      this.t += h;
      if (!this.gutter) {
        if (ball.y < 135) ball.vx += spin * 55 * h;
        if (ball.x - ball.r < 10 || ball.x + ball.r > 50) {
          this.gutter = true;
          ball.vx = 0;
          ball.x = ball.x < 30 ? 6.5 : 53.5;
        }
      }
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      damp(ball, 0, 2, h);
      let moving = ball.y > -12;
      for (const pin of this.pins) {
        if (!pin.up) continue;
        damp(pin, assets.pd, assets.pc, h);
        pin.x += pin.vx * h;
        pin.y += pin.vy * h;
        if (pin.x < 3 + pin.r) {
          pin.x = 3 + pin.r;
          pin.vx = Math.abs(pin.vx) * assets.wall;
        }
        if (pin.x > 57 - pin.r) {
          pin.x = 57 - pin.r;
          pin.vx = -Math.abs(pin.vx) * assets.wall;
        }
        if (
          !pin.moved &&
          (Math.hypot(pin.x - PINS[pin.i][0], pin.y - PINS[pin.i][1]) > 1.3 || pin.x < 10 || pin.x > 50 || pin.y < -3)
        )
          pin.moved = true;
        if (ball.y < -12) damp(pin, 3, 30, h);
        if (Math.hypot(pin.vx, pin.vy) > 1.5) moving = true;
      }
      if (!this.gutter) for (const pin of this.pins) if (pin.up) ballHit(ball, pin, assets.bp);
      for (let i = 0; i < 10; i++)
        for (let j = i + 1; j < 10; j++) {
          const pin = this.pins[i],
            c = this.pins[j];
          if (pin.up && c.up) ballHit(pin, c, assets.pp);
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
    const ball = sim.ball;
    if (tc == null && ball.y <= 46) tc = sim.t;
    if (n % 3 === 0) tr.push([sim.t, ball.x, ball.y]);
    for (const pin of sim.pins)
      if (pin.up && pin.moved && !hit[pin.i]) hit[pin.i] = { t: sim.t, vx: pin.vx, vy: pin.vy };
  }
  if (tc == null) tc = sim.t;
  tr.push([sim.t + 0.01, sim.ball.x, sim.ball.y]);
  return {
    tr,
    tc,
    hit,
    pins: sim.pins.map(pin => ({ i: pin.i, x: pin.x, y: pin.y, up: pin.up, moved: pin.moved })),
    gutter: sim.gutter,
    t: sim.t,
  };
}
function bowlPos(rolls, frames) {
  let i = 0;
  for (let f = 0; f < frames; f++) {
    const last = f === frames - 1,
      roll = rolls[i];
    if (roll == null) return { f, ball: 1, fresh: true };
    if (!last) {
      if (roll === 10) {
        i++;
        continue;
      }
      const next = rolls[i + 1];
      if (next == null) return { f, ball: 2, fresh: false };
      i += 2;
      continue;
    }
    const next = rolls[i + 1];
    if (next == null) return { f, ball: 2, fresh: roll === 10 };
    if (roll !== 10 && roll + next < 10) return { done: true };
    const c = rolls[i + 2];
    if (c == null) return { f, ball: 3, fresh: (roll === 10 && next === 10) || (roll !== 10 && roll + next === 10) };
    return { done: true };
  }
  return { done: true };
}
