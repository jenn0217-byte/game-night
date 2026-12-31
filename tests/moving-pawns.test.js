// Chutes and Ladders: the square under a name changes when the pawn arrives, not while the spinner still turns.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

test('the square under your name waits for the pawn', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('slides', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="slides-start"]')?.click());
    await page.waitForFunction(() => document.querySelector('[data-act="slides-spin"]'));
    await page.evaluate(() => {
      window.seen = [];
      setInterval(() => {
        const sign = document.querySelector('.gp-sl .gp-pill'),
          mine = document.querySelector('.gp-sl .gp-av small');
        if (sign && mine) window.seen.push([sign.textContent, mine.textContent]);
      }, 30);
      document.querySelector('[data-act="slides-spin"]').click();
    });
    await page.waitForFunction(() => window.seen.some(([, square]) => square !== 'Start'));
    const spinning = await page.evaluate(() => window.seen.filter(([sign]) => /^Spinning/.test(sign)));
    assert.ok(spinning.length > 3, 'the spinner was seen turning');
    assert.deepEqual([...new Set(spinning.map(([, square]) => square))], ['Start']);
  } finally {
    await app.close();
  }
});
