// The board games on a tablet: the board uses the width of the screen, and a zoomed board stays in its frame.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

for (const [game, board] of [
  ['trail', '.cdl-bw'],
  ['slides', '.slbw'],
])
  test(`${game}: large on a tablet, and in its frame when zoomed`, async () => {
    const app = await start();
    try {
      const page = await app.open({ viewport: { width: 820, height: 1180 } });
      await page.evaluate(id => window.BotGames.start(id, 'easy'), game);
      await page.waitForTimeout(500);
      await page.evaluate(id => document.querySelector(`#modal [data-act="${id}-start"]`)?.click(), game);
      await page.waitForSelector('.bzbtns button', { state: 'attached' });
      await page.waitForTimeout(600);
      const width = await page.evaluate(which => document.querySelector(which).getBoundingClientRect().width, board);
      assert.ok(width > 700, `the board is ${width} wide`);
      await page.setViewportSize({ width: 1180, height: 820 });
      await page.waitForTimeout(600);
      await page.evaluate(() => document.querySelector('.bzbtns button').click());
      await page.waitForTimeout(700);
      const gaps = await page.evaluate(which => {
        const element = document.querySelector(which),
          inner = element.getBoundingClientRect(),
          frame = element.parentElement.getBoundingClientRect();
        return [
          inner.left - frame.left,
          frame.right - inner.right,
          inner.top - frame.top,
          frame.bottom - inner.bottom,
        ].map(Math.round);
      }, board);
      if (gaps[0] + gaps[1] < 0) assert.ok(gaps[0] <= 1 && gaps[1] <= 1, `beside the board: ${gaps}`);
      else assert.ok(Math.abs(gaps[0] - gaps[1]) <= 2, `not in the middle: ${gaps}`);
      assert.ok(gaps[2] <= 1 && gaps[3] <= 1, `above or below the board: ${gaps}`);
    } finally {
      await app.close();
    }
  });
