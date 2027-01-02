// On a computer the board and card games are played with the arrow keys and Enter as well.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* game: the keys of one move */
const GAMES = {
  ttt: ['ArrowRight', 'ArrowLeft', 'Enter'],
  uttt: ['ArrowDown', 'ArrowLeft', 'Enter'],
  c4: ['ArrowLeft', 'ArrowLeft', 'Space'],
  mancala: ['ArrowLeft', 'ArrowLeft', 'Enter'],
  dots: ['ArrowUp', 'ArrowRight', 'Enter'],
  memory: ['ArrowUp', 'ArrowLeft', 'Enter'],
  bingo: ['ArrowDown', 'Enter'],
  gin: ['ArrowLeft', 'Enter'],
  fish: ['ArrowLeft', 'ArrowLeft', 'Enter'],
  ice: ['ArrowRight', 'ArrowRight', 'Enter'],
  race: ['Enter'],
  trail: ['Enter'],
  slides: ['Space'],
};
for (const [key, keys] of Object.entries(GAMES)) {
  test(`${key}: a move with the keyboard`, async () => {
    const page = await app.open({ mouse: true, viewport: { width: 1280, height: 720 } });
    await page.evaluate(game => window.BotGames.start(game, 'med'), key);
    await page.waitForTimeout(500);
    await page.evaluate(game => document.querySelector(`#modal [data-act="${game}-start"]`)?.click(), key);
    await page.locator(`#view [data-act^="${key}-"]:not(:disabled)`).first().waitFor();
    await page.waitForTimeout(key === 'memory' ? 4000 : 700); // the first look at the cards, the page slides in
    const state = () =>
      page.evaluate(() => {
        const { updated, ...game } = window.BotGames.cur();
        return JSON.stringify(game) + document.querySelectorAll('#view .up, #view .flip').length;
      });
    const earlier = await state();
    // Candy Land: who starts is drawn by lot; where there is a color to pick, the first press only shows the ring
    if (await page.locator('.cdl-pick').isVisible()) await page.keyboard.press('Enter');
    for (const pressed of keys) {
      await page.keyboard.press(pressed);
      await page.waitForTimeout(60);
      if (pressed !== keys.at(-1)) assert.equal(await page.locator('.keyring').isVisible(), true, 'the ring shows');
    }
    await until(async () => (await state()) !== earlier, 'the move', 4000);
    await page.mouse.click(4, 400);
    assert.equal(await page.locator('.keyring').count(), 0, 'the mouse takes over');
    assert.deepEqual(page.problems, []);
    await page.context().close();
  });
}
test('Guess Who and Candy Land: Enter alone plays my turn, the help button stays out of the way', async () => {
  for (const [key, asked] of [
    ['who', () => !!document.querySelector('.wi-log') || /You asked/i.test(document.querySelector('#view').innerText)],
    ['trail', () => /You (draw|drew)/i.test(document.querySelector('#view').innerText)],
  ]) {
    const page = await app.open({ mouse: true, viewport: { width: 1280, height: 720 } });
    await page.evaluate(game => window.BotGames.start(game, 'easy'), key);
    await page.waitForTimeout(500);
    await page.evaluate(game => document.querySelector(`#modal [data-act="${game}-start"]`)?.click(), key);
    let played = false;
    for (let press = 0; press < 80 && !played; press++) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
      assert.equal(await page.locator('[data-act="trail-helpx"]').count(), 0, 'no rules over the board');
      played = await page.evaluate(asked);
    }
    assert.equal(played, true, `${key}: my turn was played`);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
});
test('the card at the end: Enter plays again, Escape closes it', async () => {
  for (const key of ['Enter', 'Escape']) {
    const page = await app.open({ mouse: true, viewport: { width: 1280, height: 720 } });
    await page.evaluate(() => window.BotGames.start('ttt', 'easy'));
    await page.locator('#view [data-act="ttt-go"]:not(:disabled)').first().waitFor();
    await page.evaluate(async () => {
      const games = window.BotGames;
      for (let move = 0; move < 60 && games.cur()?.status !== 'done'; move++) {
        const mine = document.querySelector('#view [data-act="ttt-go"]:not(:disabled), #view [data-act="ttt-again"]');
        mine?.click();
        await new Promise(next => setTimeout(next, 250));
      }
    });
    const card = page.locator('body > .chres');
    await card.waitFor({ timeout: 20000 });
    await page.keyboard.press(key);
    assert.equal(await card.count(), 1, 'the result stays long enough to be read');
    await page.waitForTimeout(1000);
    await page.keyboard.press(key);
    await until(async () => (await card.count()) === 0, 'the card to go', 4000);
    const done = () => page.evaluate(() => window.BotGames.cur()?.status === 'done');
    if (key === 'Enter') await until(async () => !(await done()), 'a new game', 6000);
    else assert.equal(await done(), true);
    await page.context().close();
  }
});
test('a laptop with a low window: nothing needs scrolling', async () => {
  const ENDS = {
    c4: '.c4rig',
    bingo: '.bgauto',
    gin: '.grhand',
    fish: '.fcard:last-child',
    memory: '.mmsc button:last-child',
  };
  for (const [key, last] of Object.entries(ENDS)) {
    const page = await app.open({ mouse: true, viewport: { width: 1366, height: 620 } });
    await page.evaluate(game => window.BotGames.start(game, 'med'), key);
    await page.waitForTimeout(500);
    await page.evaluate(game => document.querySelector(`#modal [data-act="${game}-start"]`)?.click(), key);
    const element = page.locator(`#view ${last}`).last();
    await element.waitFor();
    const box = await element.boundingBox();
    assert.ok(box.y + box.height <= 626, `${key} ends at ${box.y + box.height} of 620`);
    await page.context().close();
  }
});
test('the ring passes over a button that is not shown yet', async () => {
  const page = await app.open({ mouse: true, viewport: { width: 1280, height: 720 } });
  await page.evaluate(() => window.BotGames.start('mancala', 'easy'));
  await page.locator('#view [data-act="mancala-go"]:not(:disabled)').first().waitFor();
  const unseen = await page.evaluate(() => {
    const again = document.createElement('button');
    again.dataset.act = 'mancala-again';
    again.textContent = 'Play again';
    again.style.cssText = 'visibility:hidden;min-height:44px';
    document.querySelector('#view .mxfoot').append(again);
    return again.getBoundingClientRect().top;
  });
  for (let k = 0; k < 9; k++) await page.keyboard.press('ArrowDown');
  const ring = await page.locator('.keyring').boundingBox();
  assert.ok(ring.y + ring.height < unseen + 10, 'the ring stays on the board');
  await page.context().close();
});
