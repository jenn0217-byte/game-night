// Tilt Maze on one phone: the ball follows the hand the same way however the phone is held.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* beta and gamma of a phone held at a slant, then leaned to the side or toward you by so many degrees */
function reading(slant, side, toward) {
  const rad = Math.PI / 180,
    s = slant * rad,
    level = [0, Math.sin(s), Math.cos(s)],
    top = [0, Math.cos(s), -Math.sin(s)];
  const a = Math.sin(side * rad),
    b = Math.sin(toward * rad),
    c = Math.sqrt(1 - a * a - b * b);
  const up = [-a, level[1] * c + top[1] * b, level[2] * c + top[2] * b];
  return { beta: Math.atan2(up[1], Math.hypot(up[0], up[2])) / rad, gamma: Math.atan2(-up[0], up[2]) / rad };
}

test('the same lean gives the same push in every grip', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('tilt', 'med'));
  await page.waitForSelector('[data-act="tilt-play"]');
  const lean = async (slant, side, toward) =>
    page.evaluate(
      ([level, leaned]) => {
        const feel = r => window.dispatchEvent(Object.assign(new Event('deviceorientation'), r));
        const tilt = window.ArcadeGames.tilt,
          state = { b: {}, mode: 'tilt' };
        feel(level);
        tilt.goOn(state);
        feel(leaned);
        return tilt.leaning(state);
      },
      [reading(slant, 0, 0), reading(slant, side, toward)],
    );
  for (const slant of [0, 30, 60, 80]) {
    const [x] = await lean(slant, 12, 0),
      [, y] = await lean(slant, 0, 12);
    assert.ok(Math.abs(x - 12) < 0.5, `held at ${slant} degrees, 12 to the right feels like ${x}`);
    assert.ok(Math.abs(y - 12) < 0.5, `held at ${slant} degrees, 12 toward you feels like ${y}`);
  }
});
