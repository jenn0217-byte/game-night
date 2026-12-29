// A tap on something that can't be used right now is answered: the sign that says whose turn it is bounces.
'use strict';
const { test, before, after } = require('node:test');
const { start } = require('./helpers/app');

let app;
before(async () => (app = await start()));
after(() => app.close());

test('a card that has no use yet makes the sign bounce', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('gin', 'med'));
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('#modal [data-act="gin-start"]')?.click());
  await page.waitForSelector('#view .tcap');
  await page.waitForSelector('#view button:disabled');
  await page.waitForTimeout(1500);
  await page.evaluate(() =>
    document.querySelector('#view button:disabled').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })),
  );
  await page.waitForFunction(() => document.querySelector('#view .tcap').getAnimations().length);
  await page.context().close();
});
