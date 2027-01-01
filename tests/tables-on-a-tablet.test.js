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

test('Don’t Break the Ice: the count of blocks stands above an iPhone’s home line', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 797 } });
    const tools = await page.context().newCDPSession(page);
    await tools.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, right: 0, bottom: 34, left: 0 } });
    await page.evaluate(() => window.BotGames.start('ice', 'easy'));
    await page.waitForSelector('#view .ichip.n');
    await page.waitForTimeout(800);
    const low = await page.evaluate(() => document.querySelector('#view .ichip.n').getBoundingClientRect().bottom);
    assert.ok(low <= 797 - 34, `the count ends at ${Math.round(low)}`);
  } finally {
    await app.close();
  }
});
