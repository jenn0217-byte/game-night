// An arcade run is still there after a refresh: same score, same time. It waits for "Keep playing".
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const RUN = () => {
  const run = window.arcadeState && window.arcadeState();
  return run && run.S && { game: run.key, time: +run.S.t.toFixed(3), score: run.S.score, waits: !!run.hold };
};

for (const game of ['snake', 'tilt', 'rock']) {
  test(`${game} goes on after a refresh`, async () => {
    const page = await app.open();
    await page.evaluate(key => window.BotGames.start(key, 'med'), game);
    await until(
      () =>
        page.evaluate(() => {
          const play = [...document.querySelectorAll('#view [data-act]')].find(b => /-play$/.test(b.dataset.act));
          if (play) play.click();
          return !!play;
        }),
      'the Play button',
    );
    const before = await until(
      async () => {
        const run = await page.evaluate(RUN);
        return run && run.time > 2 && run;
      },
      'a run',
      30000,
    );
    await page.reload();
    const back = await until(() => page.evaluate(RUN), 'the same run', 30000);
    assert.equal(back.game, before.game);
    assert.ok(back.waits, 'it waits for a tap');
    assert.ok(back.time >= before.time && back.score >= before.score, JSON.stringify([before, back]));
    await page.getByRole('button', { name: 'Keep playing' }).click();
    await until(async () => (await page.evaluate(RUN)).time > back.time + 0.3, 'the run goes on', 30000);
    assert.deepEqual(page.problems, []);
  });
}
