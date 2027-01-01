/* Draw & Guess: a line under the finger looks just like the finished one, so nothing jumps when the finger lifts. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { start } = require('./helpers/app.js');

test('a line looks the same while it is drawn and once the finger lifts', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('dg', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="dg-start"]')?.click());
    await page.waitForFunction(() => window.BotGames.cur());
    await page.evaluate(() => {
      const kept = JSON.parse(localStorage['gn2-practice']);
      Object.assign(
        Object.values(kept.games).find(g => g.type === 'dg'),
        { phase: 'draw', word: 'cat', tier: 1, turn: 'p1', drawer: 'p1' },
      );
      localStorage['gn2-practice'] = JSON.stringify(kept);
    });
    await page.reload();
    const pad = page.locator('#dgcv');
    await pad.waitFor();
    await page.waitForTimeout(500);
    let box = null; // the page may still be drawing itself again on a busy computer
    while (!(box = await pad.boundingBox())) await page.waitForTimeout(50);
    const { x, y, width } = box,
      picture = () =>
        page.evaluate(
          () => new Promise(done => requestAnimationFrame(() => done(document.querySelector('#dgcv').toDataURL()))),
        );
    const empty = await picture();
    await page.mouse.move(x + width * 0.1, y + width * 0.5);
    await page.mouse.down();
    for (let i = 1; i < 20; i++) {
      await page.mouse.move(x + width * (0.1 + i * 0.04), y + width * (0.5 + Math.sin(i) * 0.2));
      if (i === 10) await page.setViewportSize({ width: 390, height: 800 }); // Safari's address bar comes back: the page draws itself again
    }
    await page.waitForTimeout(100);
    const drawing = await picture();
    await page.mouse.up();
    await page.waitForTimeout(100);
    assert.notEqual(drawing, empty);
    assert.equal(drawing === (await picture()), true, 'the same line before and after');
    const lines = await page.evaluate(() =>
      Object.keys(localStorage)
        .filter(key => key.startsWith('gn-dg-'))
        .flatMap(key => JSON.parse(localStorage[key])),
    );
    assert.equal(lines.length, 1, 'one whole line');
    assert.ok(lines[0].length > 30, 'from start to end');
  } finally {
    await app.close();
  }
});
