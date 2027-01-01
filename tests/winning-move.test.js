/* The winning move is seen first: the result card comes up once the last pawn stands on its last square. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { start } = require('./helpers/app.js');

const ENDS = {
  slides: { move: 'slides-spin', sign: '#sl-cap', near: { quick: 1, pos: { p1: 99, p2: 40 } } },
  trail: {
    move: 'trail-draw',
    sign: '#cdl-cap',
    near: { status: 'active', pawn: { p1: 1, p2: 4 }, pos: { p1: 132, p2: 40 } },
  },
};
for (const [type, { move, sign, near }] of Object.entries(ENDS))
  test(`${type}: the result card waits for the winning move`, async () => {
    const app = await start();
    try {
      const page = await app.open({ viewport: { width: 390, height: 844 } });
      await page.evaluate(type => window.BotGames.start(type, 'easy'), type);
      await page.waitForTimeout(500);
      await page.evaluate(type => document.querySelector(`#modal [data-act="${type}-start"]`)?.click(), type);
      await page.waitForFunction(() => document.querySelector('#view .gp') && window.BotGames.cur());
      await page.waitForTimeout(500);
      await page.evaluate(
        ([type, near]) => {
          const kept = JSON.parse(localStorage['gn2-practice']);
          Object.assign(
            Object.values(kept.games).find(g => g.type === type),
            near,
            { turn: 'p1' },
          );
          localStorage['gn2-practice'] = JSON.stringify(kept);
        },
        [type, near],
      );
      await page.reload();
      await page.waitForSelector(`#view [data-act="${move}"]:not([disabled])`, { state: 'attached' });
      await page.waitForTimeout(3000);
      await page.evaluate(
        ([move, sign]) => {
          window.seen = [];
          setInterval(() => {
            const card = !!document.querySelector('body > .chres'),
              landed = !!document.querySelector(sign + '.show'),
              told = !!document.querySelector('#view .gp-pill:is(.won, .lost), #view .gp-res');
            const now = `${landed ? 'landed' : 'moving'}${told ? ' told' : ''}${card ? ' card' : ''}`;
            if (window.seen.at(-1) !== now) window.seen.push(now);
          }, 10);
          document.querySelector(`#view [data-act="${move}"]`).click();
        },
        [move, sign],
      );
      await page.waitForFunction(() => window.seen.at(-1).includes('card'), null, { timeout: 20000 });
      const seen = await page.evaluate(() => window.seen);
      assert.deepEqual(seen, ['moving', 'landed told', 'landed told card']);
    } finally {
      await app.close();
    }
  });

test('who: the face turns over before the result card comes up', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('who', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="who-start"]')?.click());
    await page.waitForSelector('#view [data-act="who-guessmode"]');
    await page.click('#view [data-act="who-guessmode"]');
    await page.waitForTimeout(900);
    await page.click('#view [data-act="who-guess"]');
    await page.click('#view [data-act="who-confirm"]');
    await page.waitForSelector('#view .wi-rcard');
    const shown = Date.now();
    await page.waitForSelector('body > .chres');
    assert.ok(Date.now() - shown > 1800, `the turned card could be read (${Date.now() - shown} ms)`);
  } finally {
    await app.close();
  }
});
