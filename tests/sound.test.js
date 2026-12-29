'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* pretends the phone put the sound in this state, and counts how often the page asks for it again */
const putInState = state => {
  const context = window.SoundState?.context || window.soundContext;
  context.hasPlayed = true;
  window.asked = 0;
  Object.defineProperty(context, 'state', { configurable: true, get: () => state });
  context.resume = async () => void window.asked++;
};
const lift = () => document.body.dispatchEvent(new Event('touchend', { bubbles: true }));

test('sound comes back with the next tap after a call or a locked iPhone', async () => {
  const page = await app.open();
  await page.mouse.click(5, 5);
  await page.evaluate(putInState, 'interrupted');
  await page.evaluate(lift);
  assert.ok(await page.evaluate(() => window.asked > 0));
});

test('a game that paused its own sound stays silent', async () => {
  const page = await app.open();
  await page.evaluate(() => {
    const context = new AudioContext(); // the game's own
    context.hasPlayed = true;
    window.asked = 0;
    Object.defineProperty(context, 'state', { get: () => 'suspended' });
    context.resume = async () => void window.asked++;
  });
  await page.evaluate(lift);
  assert.equal(await page.evaluate(() => window.asked), 0);
});

test('one-phone games: sound comes back too', async () => {
  const page = await app.game('tvbowl');
  await page.waitForFunction(() => window.tvGame);
  await page.evaluate(() => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })));
  await page.waitForFunction(() => window.soundContext);
  await page.evaluate(putInState, 'interrupted');
  await page.evaluate(lift);
  assert.ok(await page.evaluate(() => window.asked > 0));
});
