// On a computer the quick arcade games are played with the keyboard as well.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* key pressed, what must have changed in the run (told from the run before and after) */
const GAMES = {
  snake: ['ArrowUp', s => !!s.go, 0],
  roadhop: ['Space', s => s.score + '/' + JSON.stringify(s.p), 0],
  stack: ['Space', s => s.b.length + '/' + s.over, 0],
  hopper: ['ArrowRight', s => s.tx > 50, 200],
  pinball: ['Space', s => !s.wait, 700],
  rock: ['KeyA', s => JSON.stringify([s.held, s.down, s.press]), 150],
  dance: ['Enter', s => s.pick, 0],
  paintrush: ['KeyD', s => s.me.x > 52, 500],
};
for (const [key, [code, told, ms]] of Object.entries(GAMES)) {
  test(`${key}: ${code} plays`, async () => {
    const page = await app.open();
    await page.evaluate(game => window.BotGames.start(game, 'med'), key);
    await page.locator(`#view [data-act=${key}-play]`).waitFor();
    await page.locator('body').press('Enter');
    await until(
      () =>
        page.evaluate(() => {
          const now = window.arcadeState && window.arcadeState();
          return !!(now && now.S && now.S.t > (now.S.pick ? -9 : 0) && !now.hold && now.hasPictures);
        }),
      'the run',
      30000,
    );
    const look = () => page.evaluate(`(${told})(window.arcadeState().S)`);
    const earlier = await look();
    await page.keyboard.down(code);
    if (ms) await page.waitForTimeout(ms);
    const held = await look();
    await page.keyboard.up(code);
    const later = held !== earlier ? held : await until(async () => (await look()) !== earlier, 'an answer', 4000);
    assert.notEqual(later, earlier);
    assert.deepEqual(page.problems, []);
  });
}

test('piano: D, F, J and K are the four lanes', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('piano', 'med'));
  await page.locator('#view [data-act=piano-play]').waitFor();
  await page.locator('body').press('Enter');
  const lane = () =>
    page.evaluate(() => {
      const now = window.arcadeState && window.arcadeState();
      return now && now.S && now.hasPictures && !now.hold ? now.S.rows[now.S.next] : null;
    });
  await until(async () => (await lane()) !== null, 'the tiles', 30000);
  const played = () => page.evaluate(() => window.arcadeState().S.next);
  // a tile that is still under the scores waits for the next try
  await until(async () => {
    await page.keyboard.press(['d', 'f', 'j', 'k'][await lane()]);
    return (await played()) >= 3;
  }, 'three tiles');
});
