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
  bubble: ['ArrowLeft', s => !!s.aim && s.aim.x < 49.9, 300],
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

test('bubble: Space sends the bubble, the arrow down swaps it; simon: 1 to 4 are its colors', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('bubble', 'med'));
  await page.locator('#view [data-act=bubble-play]').waitFor();
  await page.locator('body').press('Enter');
  const run = () =>
    page.evaluate(() => {
      const now = window.arcadeState && window.arcadeState();
      return now && now.S && now.hasPictures ? [now.S.cur, now.S.nxt, now.S.shots] : null;
    });
  const [first, second, shots] = await until(run, 'the run', 30000);
  await page.keyboard.press('ArrowDown');
  assert.deepEqual((await run()).slice(0, 2), [second, first]);
  await page.keyboard.press('Space');
  assert.equal((await run())[2], shots - 1);
  await page.evaluate(() => window.BotGames.start('simon', 'med'));
  await page.locator('#view .smb').waitFor();
  const pattern = () =>
    page.evaluate(
      () => Object.values(JSON.parse(localStorage.getItem('gn2-practice')).games).find(g => g.type === 'simon').seq,
    );
  const myColor = page.locator('#view [data-act="simon-pad"]').first();
  const showMe = page.locator('#view [data-act="simon-watch"]');
  // whoever starts: a pattern that waits to be repeated
  await until(async () => {
    if (await showMe.count()) return true;
    if (!(await pattern()).length && (await myColor.count())) await page.keyboard.press('3');
    return false;
  }, 'a pattern');
  const colors = await pattern();
  await page.keyboard.press('Space');
  await myColor.waitFor();
  for (const k of colors) await page.keyboard.press(String(k + 1));
  await page.keyboard.press('1');
  await until(async () => (await pattern()).length > colors.length, 'a longer pattern');
  assert.deepEqual((await pattern()).slice(0, colors.length + 1), [...colors, 0]);
  assert.deepEqual(page.problems, []);
});
