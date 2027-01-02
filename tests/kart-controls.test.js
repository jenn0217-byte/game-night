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
    // steering by thumb: the middle comes along past the sharpest turn, and a short touch leaves the item alone
    kart.down(S, { x: 40, y: 50 });
    kart.move(S, { x: 80, y: 50 });
    kart.move(S, { x: 66, y: 50 });
    const back = Math.round(S.dr.lx - S.dr.x0);
    kart.up(S);
    G.me.item = 'banana';
    kart.down(S, { x: 50, y: 50 });
    kart.up(S);
    const item = G.me.item;
    const thumb = x => (S.dr = { x0: 50, lx: 50 + x, y0: 50, ly: 50, t0: performance.now(), mv: 9 });
    thumb(13);
    const alone = drive(0.5);
    press('.kwb.drf', 'pointerdown');
    const withDrift = drive(0.5);
    press('.kwb.drf', 'pointerup');
    return { starts, taps: [once, levels], bananas, alone, withDrift, letGo: drive(0.1), back, item };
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
    back: 0,
    item: 'banana',
  });
  assert.deepEqual(page.problems, []);
});

test('tracks, cups and Time Trial start from their own page', async () => {
  const page = await app.open();
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => window.BotGames.start('kart', 'easy'));
  await page.locator('[data-kart-race="open"]').waitFor();
  const start = (kind, tile) =>
    page.evaluate(
      ([k, t]) => {
        for (const at of ['="open"]', `="kind"][data-v="${k}"]`, t])
          document.querySelector(`[data-kart-race${at}`).click();
      },
      [kind, tile],
    );
  const race = async () => {
    await until(() => page.evaluate(() => window.arcadeState()?.S?.G), 'the race', 30000);
    return page.evaluate(() => {
      const run = window.arcadeState(),
        seen = [run.counts, run.S.trkId, run.S.gp?.cup || '', run.S.G.tt ? 1 : 0];
      document.querySelector('[data-act="kart-quit"]').click();
      return seen;
    });
  };
  await start('cup', '="cup"][data-v="cup5"]');
  assert.deepEqual(await race(), [false, 'candy', 'cup5', 0]);
  await page.locator('[data-kart-race="open"]').waitFor();
  await start('tt', '="race"][data-v="reef"]');
  assert.deepEqual(await race(), [false, 'reef', '', 1]);
  assert.deepEqual(page.problems, []);
});

test('races beside the score match pay coins once, when they were driven to the end', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('kart', 'easy'));
  await page.locator('[data-kart-race="open"]').waitFor();
  const drive = async (kind, tile, finish) => {
    await page.evaluate(
      ([k, t]) => {
        for (const at of ['="open"]', `="kind"][data-v="${k}"]`, t])
          document.querySelector(`[data-kart-race${at}`).click();
      },
      [kind, tile],
    );
    await until(() => page.evaluate(() => window.arcadeState()?.S?.G), 'the race', 30000);
    await page.evaluate(toTheEnd => {
      const { S } = window.arcadeState(),
        step = () => window.ArcadeGames.kart.step(S, 1 / 60);
      if (!toTheEnd) return document.querySelector('[data-act="kart-quit"]').click();
      for (let races = S.gp ? 3 : 1; races--;) {
        const { G } = S;
        G.intro = 0;
        for (let i = 0; i < 240; i++) step();
        Object.assign(G.me, { wraps: 2, z: G.LEN * 0.99, v: 9000 });
        G.lap = 2;
        for (let i = 0; i < 2400 && S.G === G && !S.over; i++) step();
      }
    }, finish);
    await until(() => page.evaluate(() => !window.arcadeState()), 'the end', 15000);
    await page.locator('[data-kart-race="open"]').waitFor();
  };
  const paid = () =>
    page.evaluate(() =>
      window.PlayerStats.compute()
        .ev.filter(e => e.type === 'tv-vb-kart')
        .map(e => window.Wallet.forEv(e).n > 0),
    );
  await drive('race', '="race"][data-v="city"]', false);
  await drive('race', '="race"][data-v="city"]', true);
  await until(async () => (await paid()).length === 1, 'the coins of the race');
  await drive('cup', '="cup"][data-v="cup5"]', true);
  await until(async () => (await paid()).length === 2, 'the coins of the cup');
  await drive('tt', '="race"][data-v="city"]', true);
  await until(async () => (await paid()).length === 3, 'the coins of the Time Trial');
  assert.deepEqual(await paid(), [true, true, true]);
  assert.deepEqual(page.problems, []);
});
