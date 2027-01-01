/* Board games: the finished board stands for a good second before the result card covers it. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { start } = require('./helpers/app.js');

test('Tic Tac Toe: the finished board is seen before the result card', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('ttt', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal :is([data-act="ttt-start"], [data-act="ttt-play"])')?.click());
    await page.waitForFunction(() => window.BotGames.cur());
    const waited = await page.evaluate(async () => {
      const pause = ms => new Promise(done => setTimeout(done, ms)),
        bots = window.BotGames;
      let over = 0;
      for (const until = Date.now() + 40000; Date.now() < until; await pause(20)) {
        const game = bots.cur();
        if (game?.status === 'done') {
          over ||= performance.now();
          if (document.querySelector('body > .chres')) return performance.now() - over;
        } else if (game && !bots.busy) {
          let moved = false;
          bots.busy = true;
          try {
            moved = await bots.run(game, game.bot.seat === 'p1' ? 'p2' : 'p1', 'easy');
          } finally {
            bots.busy = false;
          }
          if (moved) bots.tick();
        }
      }
      return 0;
    });
    assert.ok(waited > 1200 && waited < 4000, `the board stood for ${Math.round(waited)} ms`);
  } finally {
    await app.close();
  }
});
