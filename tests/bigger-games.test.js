// Mini Golf, Tennis and Lavi Island in 3D: each opens on top of the app, takes some taps without an error, and closes.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

const GAMES = [
  { name: 'Mini Golf', open: () => window.GolfOnPhone.open(), started: () => !!window.Golf3D },
  { name: 'Tennis', open: () => window.TennisOnPhone.open(), started: () => !!window.Tennis3D },
  { name: 'Lavi Island', open: () => window.IslandGame.open(), started: () => !!document.querySelector('#hud *') },
];

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* presses the buttons, except the one that leaves, and swipes up between them, as in a putt or a serve */
async function playABit(page, frame) {
  for (let i = 0; i < 10; i++) {
    await frame.evaluate(n => {
      const all = [...document.querySelectorAll('button:not(#bhome), [data-a]')].filter(
        b => b.offsetWidth && !b.disabled,
      );
      if (all.length) all[n % all.length].click();
    }, i);
    await page.mouse.move(195, 700);
    await page.mouse.down();
    await page.mouse.move(205, 500, { steps: 3 });
    await page.mouse.up();
    await page.waitForTimeout(200);
  }
}

for (const game of GAMES) {
  test(game.name, async () => {
    const page = await app.open();
    await page.evaluate(game.open);
    const frame = await until(
      async () => {
        for (const f of page.frames().slice(1)) if (await f.evaluate(game.started).catch(() => false)) return f;
      },
      game.name + ' to start',
      60000,
    );
    await page.waitForTimeout(1500);
    await playABit(page, frame);
    const reported = await Promise.all(
      page.frames().map(f => f.evaluate(() => (window.problems || []).map(String)).catch(() => [])),
    );
    assert.deepEqual([...page.problems, ...reported.flat()], []);
    await page.goBack();
    await until(() => frame.isDetached(), 'Back to close ' + game.name);
    await page.context().close();
  });
}
