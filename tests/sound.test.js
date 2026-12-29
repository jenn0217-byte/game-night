'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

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

/* opens a game that runs in its own page inside the app */
const openGame = async (page, open) => {
  await page.evaluate(open);
  return until(
    async () => {
      for (const f of page.frames().slice(1))
        if (
          await f
            .evaluate(() => !!(window.tvGame || window.Golf3D || document.querySelector('#hud *')))
            .catch(() => false)
        )
          return f;
    },
    'the game to open',
    60000,
  );
};
const IN_OWN_PAGE = {
  Bowling: () => window.OnePhoneGames.open('bowl'),
  'Mini Golf': () => window.GolfOnPhone.open(),
  'Lavi Island': () => window.IslandGame.open(),
};
for (const [name, open] of Object.entries(IN_OWN_PAGE))
  test(`${name}: Sound and Vibration in Settings count here too`, async () => {
    const page = await app.open();
    await page.evaluate(() => {
      navigator.vibrate(0);
      setMuted(true);
      setBuzz(false);
    });
    const game = await openGame(page, open);
    const states = () =>
      game.evaluate(async () => {
        const context = (window.myContext ||= new AudioContext());
        context.resume();
        await new Promise(r => setTimeout(r, 300));
        return [context.state, navigator.vibrate(30)];
      });
    assert.deepEqual(await states(), ['suspended', false]);
    if (name !== 'Lavi Island') assert.equal(await game.evaluate(() => L.muted), true);
    await page.mouse.click(5, 5);
    await page.evaluate(() => setMuted(false));
    assert.equal((await states())[0], 'running');
    if (name !== 'Lavi Island') assert.equal(await game.evaluate(() => L.muted), false);
    const noted = await page.evaluate(() => SoundState.acs.length);
    await page.goBack();
    await until(() => page.evaluate(n => SoundState.acs.length < n, noted), 'the closed game to be forgotten');
    await page.context().close();
  });

test('a sound that comes back all the time gets softer, and is itself again after a while', async () => {
  const page = await app.open();
  await page.mouse.click(5, 5);
  const loud = await page.evaluate(() => {
    let time = 1000;
    performance.now = () => time;
    const levels = [],
      make = BaseAudioContext.prototype.createGain;
    const play = wait => {
      time += wait;
      let first = null;
      BaseAudioContext.prototype.createGain = function () {
        const gain = make.call(this);
        first ||= gain;
        return gain;
      };
      SoundKit.play('hit');
      BaseAudioContext.prototype.createGain = make;
      levels.push(first.gain.value);
    };
    play(0);
    for (let i = 0; i < 40; i++) play(400);
    play(60000);
    return [levels[0], levels[40], levels[41]];
  });
  assert.ok(loud[1] < loud[0] * 0.65 && loud[1] >= loud[0] * 0.49, String(loud));
  assert.equal(loud[2], loud[0]);
});
