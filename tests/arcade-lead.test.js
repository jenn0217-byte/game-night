// The other player's score is there to beat: the moment you pass it the game says so, once.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

for (const key of ['bubble', 'salon', 'piano', 'pinball', 'hopper']) {
  test(`${key}: passing the other player's score is a moment of its own`, async () => {
    const page = await app.open();
    await page.evaluate(game => window.BotGames.start(game, 'med'), key);
    await page.locator(`#view [data-act=${key}-play]`).waitFor();
    // the other player had their run already
    await page.evaluate(() => {
      const kept = JSON.parse(localStorage.getItem('gn2-practice'));
      for (const game of Object.values(kept.games)) game.res = { p2: { score: 60, at: Date.now() } };
      localStorage.setItem('gn2-practice', JSON.stringify(kept));
    });
    await page.reload();
    await page.locator(`#view [data-act=${key}-play]`).dispatchEvent('click');
    const run = score =>
      page.evaluate(points => {
        const now = window.arcadeState && window.arcadeState(),
          card = document.querySelector('.score-panel-card.r small');
        if (!now || !now.S || !(now.S.t > 0) || !card) return null;
        if (points) now.S.score = points;
        if (now.key === 'hopper') now.S.p.vy = -60; // nobody steers here: it must not fall
        return {
          sign: now.S.sign && now.S.sign.word,
          card: card.textContent,
        };
      }, score);
    await until(() => run(), 'the run', 30000);
    const level = await until(() => run(60), 'a level score'); // the panel can be between two drawings
    assert.notEqual(level.sign, 'In the lead!', 'level is not ahead');
    const ahead = await until(async () => {
      const seen = await run(64);
      return seen && seen.sign === 'In the lead!' && seen.card === 'Passed!' && seen;
    }, 'the sign');
    assert.ok(ahead);
    assert.deepEqual(page.problems, []);
  });
}
