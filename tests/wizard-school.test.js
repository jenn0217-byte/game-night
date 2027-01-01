// The Game of Life, Wizard school: the hat gives two players two different houses, and a game against the computer starts well.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

let app;
before(async () => (app = await start()));
after(() => app.close());

test('the hat, the wand, and a house of your own', async t => {
  const page = await app.open();
  await page.evaluate(() => {
    localStorage.setItem('gn-life-board', JSON.stringify({ theme: 'wizard', long: 0 }));
    window.BotGames.start('life', 'easy');
  });
  await page.waitForTimeout(500);
  const isOpen = await page.evaluate(() => {
    const button = document.querySelector('#modal [data-act="life-start"]');
    const hasSchool = !!document.querySelector('#modal [data-act="life-board"][data-v="wizard"]');
    if (button) button.click();
    return hasSchool;
  });
  if (!isOpen) return t.skip('Wizard school is switched off');
  const game = () => page.evaluate(() => JSON.parse(JSON.stringify(window.BotGames.cur())));
  const until = Date.now() + 45000;
  let now;
  do {
    assert.ok(Date.now() < until, 'nobody can go on: ' + JSON.stringify(now && [now.turn, now.offer, now.msg]));
    await page.evaluate(() => {
      const scene = document.querySelector('.school-scene:not(.out), .lpev:not(.out)');
      if (scene) scene.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
      else document.querySelector('#view .lpsheet:not(.hold) [data-act="life-pick"]')?.click();
    });
    await page.waitForTimeout(250);
    now = await game();
  } while (!(now.pl.p1.wand && now.pl.p2.wand));
  assert.equal(now.theme, 'wizard');
  assert.notEqual(now.pl.p1.order, now.pl.p2.order, 'both are in the same house');
  assert.notEqual(now.pl.p1.wand, now.pl.p2.wand, 'both have the same lucky number');
  assert.deepEqual(page.problems, []);
  await page.context().close();
});
