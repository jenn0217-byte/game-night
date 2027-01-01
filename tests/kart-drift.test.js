// Kart Dash: DRIFT starts on a gentle turn of the phone, and turning the other way turns the drift over.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

test('a drift follows the hand', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('kart', 'easy'));
  await until(
    () =>
      page.evaluate(() => {
        const play = [...document.querySelectorAll('#view [data-act]')].find(b => /-play$/.test(b.dataset.act));
        if (play) play.click();
        return !!play;
      }),
    'the Play button',
  );
  await until(() => page.evaluate(() => window.arcadeState()?.S?.G), 'the race', 30000);
  const seen = await page.evaluate(() => {
    const { S } = window.arcadeState(),
      { G } = S,
      kart = window.ArcadeGames.kart,
      hand = window.KartSteering;
    let turn = 0,
      held = false;
    Object.assign(hand, { dm: () => true, db: () => held, steer: () => turn });
    const drive = seconds => {
      for (let i = 0; i < seconds * 60; i++) {
        G.me.x = 0;
        G.me.spin = 0;
        kart.step(S, 1 / 60);
      }
      return G.me.drift ? G.me.drift.dir : 0;
    };
    while (G.cd > 0 || G.intro > 0) drive(0.1);
    drive(3);
    held = true;
    const straight = drive(0.4);
    turn = 0.2;
    const gentle = drive(0.3);
    turn = -0.3;
    const other = drive(0.5);
    turn = -0.8;
    drive(1);
    turn = 0.3; // a little the other way holds a wide line, it stays the same drift
    const wide = drive(0.5);
    turn = 0.8;
    const over = drive(0.5);
    held = false;
    return { straight, gentle, other, wide, over, end: drive(0.1) };
  });
  assert.deepEqual(seen, { straight: 0, gentle: 1, other: -1, wide: -1, over: 1, end: 0 });
  assert.deepEqual(page.problems, []);
});
