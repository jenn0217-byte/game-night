// Kart Dash: the rocket start, the wheel picture, ITEM and DRIFT do what the rules say.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

test('rocket start, straight ahead, items and thumb steering', async () => {
  const page = await app.open();
  await page.setViewportSize({ width: 667, height: 375 });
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
  await until(
    () => page.evaluate(() => window.arcadeState()?.S?.G && document.querySelector('.kwb.drf')),
    'the race',
    30000,
  );
  const seen = await page.evaluate(() => {
    const { S } = window.arcadeState(),
      { G } = S,
      kart = window.ArcadeGames.kart,
      hand = window.KartSteering,
      press = (place, type, y = 200) =>
        document
          .querySelector(place)
          .dispatchEvent(new PointerEvent(type, { pointerId: 5, bubbles: true, clientX: 50, clientY: y }));
    const drive = seconds => {
      for (let i = 0; i < seconds * 60; i++) {
        if (!(G.cd > 0)) G.me.x = G.me.spin = 0;
        kart.step(S, 1 / 60);
      }
      return G.me.drift ? G.me.drift.dir : 0;
    };
    const countdown = (from, to) => {
      Object.assign(G, { intro: 0, cd: 3, rk: 0, h0: null, driftFrom: null });
      G.me.boost = G.me.spin = 0;
      while (G.cd > 0) {
        if (G.cd <= from && G.cd > to) press('.kwb.drf', 'pointerdown');
        if (G.cd <= to) press('.kwb.drf', 'pointerup');
        kart.step(S, 1 / 60);
      }
      press('.kwb.drf', 'pointerup');
      return G.me.boost > 1 ? 'rocket' : G.me.spin > 0 ? 'spins' : 'normal';
    };
    const starts = {
      atTwo: countdown(1.9, 0),
      justBeforeGo: countdown(1.9, 0.15),
      tooEarly: countdown(2.9, 0),
      tooLate: countdown(0.8, 0),
      letGoAtOne: countdown(1.9, 0.9),
    };
    let levels = 0;
    hand.level = () => levels++;
    press('#kwW', 'pointerdown');
    const once = levels;
    press('#kwW', 'pointerdown');
    const throwBanana = move => {
      G.me.item = 'banana';
      G.me.roul = 0;
      press('.kwb.it', 'pointerdown');
      press('.kwb.it', 'pointerup', 200 + move);
      return G.haz.at(-1).fly > 0 ? 'ahead' : 'behind';
    };
    const bananas = [throwBanana(-70), throwBanana(0), throwBanana(70)];
    drive(3);
    const thumb = x => (S.dr = { x0: 50, lx: 50 + x, y0: 50, ly: 50, t0: performance.now(), mv: 9 });
    thumb(13);
    const alone = drive(0.5);
    press('.kwb.drf', 'pointerdown');
    const withDrift = drive(0.5);
    press('.kwb.drf', 'pointerup');
    return { starts, taps: [once, levels], bananas, alone, withDrift, letGo: drive(0.1) };
  });
  assert.deepEqual(seen, {
    starts: {
      atTwo: 'rocket',
      justBeforeGo: 'rocket',
      tooEarly: 'normal',
      tooLate: 'normal',
      letGoAtOne: 'normal',
    },
    taps: [0, 1],
    bananas: ['ahead', 'behind', 'behind'],
    alone: 0,
    withDrift: 1,
    letGo: 0,
  });
  assert.deepEqual(page.problems, []);
});
