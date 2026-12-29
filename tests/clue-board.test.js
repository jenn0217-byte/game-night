// Clue on a phone that never opened it: the first picture of the board has a real height already.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

test('the first board of Clue is drawn in the right height', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } }),
      errors = [];
    page.on('console', message => /NaN/.test(message.text()) && errors.push(message.text()));
    await page.evaluate(() => window.BotGames.start('clue', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="clue-start"]')?.click());
    await page.waitForFunction(() => document.querySelector('#clue-svg'));
    await page.waitForTimeout(500);
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});
