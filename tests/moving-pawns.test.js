// Chutes and Ladders and Sorry!: what stands under a name waits for the pawn.
// Chutes and Ladders: the square under a name changes when the pawn arrives, not while the spinner still turns.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

test('the square under your name waits for the pawn', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('slides', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="slides-start"]')?.click());
    await page.waitForFunction(() => document.querySelector('[data-act="slides-spin"]'));
    await page.evaluate(() => {
      window.seen = [];
      setInterval(() => {
        const sign = document.querySelector('.gp-sl .gp-pill'),
          mine = document.querySelector('.gp-sl .gp-av small');
        if (sign && mine) window.seen.push([sign.textContent, mine.textContent]);
      }, 30);
      document.querySelector('[data-act="slides-spin"]').click();
    });
    await page.waitForFunction(() => window.seen.some(([, square]) => square !== 'Start'));
    const spinning = await page.evaluate(() => window.seen.filter(([sign]) => /^Spinning/.test(sign)));
    assert.ok(spinning.length > 3, 'the spinner was seen turning');
    assert.deepEqual([...new Set(spinning.map(([, square]) => square))], ['Start']);
  } finally {
    await app.close();
  }
});

test('the home dot in Sorry! fills when the pawn is home', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('race', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="race-start"]')?.click());
    await page.waitForFunction(() => document.querySelector('.rhdots') && window.BotGames.cur());
    await page.waitForTimeout(500);
    /* one pawn is home, another one stands one step before it, and the card in play is a 1 */
    await page.evaluate(() => {
      const kept = JSON.parse(localStorage['gn2-practice']),
        game = Object.values(kept.games).find(g => g.type === 'race' && g.status === 'active');
      Object.assign(game, { card: 1, turn: 'p1' });
      game.pawns.p1 = [104, 105, -1, -1];
      localStorage['gn2-practice'] = JSON.stringify(kept);
    });
    await page.reload();
    const pawn = '#view [data-act="race-move"][data-i="0"], #view [data-act="race-pawn"][data-i="0"]';
    await page.waitForSelector(pawn, { state: 'attached' });
    await page.waitForTimeout(3000);
    await page.evaluate(which => {
      window.seen = [];
      setInterval(() => {
        const row = document.querySelector('#view .rhav.me .rhdots');
        if (row) window.seen.push(row.querySelectorAll('.in').length);
      }, 10);
      document.querySelector(which).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }, pawn);
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelector('#rhgo')?.click());
    await page.waitForFunction(() => window.seen.at(-1) === 2);
    const before = await page.evaluate(() => window.seen.filter(n => n === 1).length);
    await page.waitForTimeout(1500);
    const seen = await page.evaluate(() => window.seen);
    assert.ok(before > 5, `one pawn stays shown at home while the other one walks (${before})`);
    assert.deepEqual([...new Set(seen)], [1, 2], 'the count only goes up');
  } finally {
    await app.close();
  }
});
