// Kart Dash against the computer: the player to beat is in the race, and its result is where it finished.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

test('the computer player races you, and the race decides who won', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('kart', 'hard'));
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
  // nobody steers: the other karts drive home first
  const race = await page.evaluate(() => {
    const { S } = window.arcadeState(),
      { G } = S,
      kart = window.ArcadeGames.kart;
    const far = C => C.wraps * G.LEN + C.z;
    for (let i = 0; i < 60 * 240 && !G.fin; i++) kart.step(S, 1 / 60);
    const rival = G.cpu.find(C => C.toBeat);
    const ahead = G.cpu.filter(C => far(C) > far(rival)).length,
      place = ahead + 1 + (ahead + 1 >= G.fin.place ? 1 : 0);
    return { name: rival.name, yours: G.fin.place, place, score: kart.rival(S), you: S.score };
  });
  assert.ok(race.name && !/^(Pip|Zee|Bo|Kit|Rue|Mo|Vi)$/.test(race.name), race.name);
  assert.equal(race.score > race.you, race.place < race.yours, JSON.stringify(race));
  assert.equal(9 - Math.floor(race.score / 1000), race.place, JSON.stringify(race));
  await page.evaluate(() => {
    window.arcadeState().S.over = true;
  });
  const done = await until(
    () =>
      page.evaluate(() => {
        const g = window.BotGames.cur();
        return g && g.status === 'done' && { winner: g.winner, computer: g.bot.seat, score: g.res[g.bot.seat].score };
      }),
    'the result',
    30000,
  );
  assert.equal(done.score, race.score, 'its score is the one from the race');
  assert.equal(done.winner === done.computer, race.place < race.yours);
  assert.deepEqual(page.problems, []);
});
