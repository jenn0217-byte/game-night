// The classic games on a tablet held upright: the board is large, and nothing of it lies below the screen.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

const BOARDS = { ttt: '.tbd', c4: '.c4frame', dots: '.dots', memory: '.mmgrid', bingo: '.bgcard' };
test('the boards of the classic games fill a tablet', { concurrency: 3 }, async t => {
  const app = await start();
  try {
    await Promise.all(
      Object.entries(BOARDS).map(([game, board]) =>
        t.test(game, async () => {
          const page = await app.open({ viewport: { width: 768, height: 1024 } });
          await page.evaluate(id => window.BotGames.start(id, 'easy'), game);
          await page.waitForTimeout(500);
          await page.evaluate(
            id => document.querySelector(`#modal :is([data-act="${id}-start"], [data-act="${id}-play"])`)?.click(),
            game,
          );
          await page.waitForSelector(`#view ${board}`);
          await page.waitForTimeout(800);
          const box = await page.evaluate(which => {
            const { width, bottom } = document.querySelector(`#view ${which}`).getBoundingClientRect();
            return { width, bottom, screen: innerHeight, page: document.documentElement.scrollHeight };
          }, board);
          assert.ok(box.width > 480, `the board is ${Math.round(box.width)} wide`);
          assert.ok(box.bottom < box.screen, `the board ends at ${Math.round(box.bottom)} of ${box.screen}`);
          assert.ok(box.page <= box.screen + 1, `the page is ${box.page} high`);
        }),
      ),
    );
  } finally {
    await app.close();
  }
});
