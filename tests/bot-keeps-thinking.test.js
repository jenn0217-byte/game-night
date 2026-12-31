// Guess Who: the computer answers in its usual time, also while you flip faces.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

test('flipping faces does not hold up the answer', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('who', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="who-start"]')?.click());
    await page.waitForFunction(() => document.querySelector('#view [data-act="who-sheet"]'), null, { timeout: 20000 });
    await page.evaluate(() => document.querySelector('#view [data-act="who-sheet"]').click());
    await page.waitForFunction(() => document.querySelector('[data-act="who-ask"]'));
    await page.evaluate(() => {
      document.querySelector('[data-act="who-ask"]').click();
      const asked = performance.now();
      let face = 0;
      const flips = setInterval(() => {
        if (window.BotGames.cur().pend?.by === 'p1' || performance.now() - asked < 400)
          document.querySelectorAll('[data-act="who-flip"]')[face++ % 24]?.click();
        else {
          clearInterval(flips);
          window.answeredAfter = performance.now() - asked;
        }
      }, 300);
    });
    await page.waitForFunction(() => window.answeredAfter, null, { timeout: 8000 });
    const flipped = await page.evaluate(() => Object.keys(window.BotGames.cur().down?.p1 || {}).length);
    assert.ok(flipped >= 3, 'faces were flipped while it was thinking');
  } finally {
    await app.close();
  }
});
