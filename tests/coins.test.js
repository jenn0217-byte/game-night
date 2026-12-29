// Coins follow how long a game took, and coins from before the longer games paid more never change.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

const SINCE = Date.UTC(2026, 11, 30, 5),
  MINUTE = 60000;
let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* opens the app with these finished games in its history; gives the coins each one paid, without the daily challenges */
async function paid(games) {
  const page = await app.open({
    ready: p =>
      p.addInitScript(list => {
        const put = setInterval(() => {
          if (!window.__db) return;
          clearInterval(put);
          for (const [id, game] of Object.entries(list)) window.__db[`gn/testroom1234/games/${id}`] = game;
        }, 1);
      }, games),
  });
  const count = Object.keys(games).length;
  await until(() => page.evaluate(n => window.PlayerStats.compute().ev.length >= n, count), 'the games');
  const coins = await page.evaluate(() =>
    Object.fromEntries(
      window.PlayerStats.compute().ev.map(e => [
        e.id,
        window.Wallet.forEv(e)
          .parts.filter(([what]) => /Played|Win|Party|Adventure/.test(what))
          .reduce((sum, [, n]) => sum + n, 0),
      ]),
    ),
  );
  assert.deepEqual(page.problems, []);
  await page.context().close();
  return coins;
}
let n = 0;
const game = (type, minutes, winner, more) => {
  const end = SINCE + 12 * 60 * MINUTE + n++ * 1000;
  return {
    type,
    status: 'done',
    winner,
    by: 'p1',
    createdAt: end - minutes * MINUTE,
    finishedAt: end,
    updatedAt: end,
    ...more,
  };
};
const old = (type, minutes, winner, more) => {
  const g = game(type, minutes, winner, more);
  return { ...g, createdAt: g.createdAt - 864e5, finishedAt: g.finishedAt - 864e5 };
};

test('longer games pay more, quick ones as before', async () => {
  const solo = { tv: true, vb: true, pl: ['p1'] };
  assert.deepEqual(
    await paid({
      quick: game('rps', 0.5, 'p1'),
      lost: game('rps', 0.5, 'p2'),
      short: game('hang', 3.5, 'p1'),
      sorry: game('race', 12, 'p1'),
      clue: game('clue', 22, 'p2'),
      waited: game('ttt', 3000, 'p1'),
      computer: game('tv-vb-life', 9, 'p1', { ...solo, title: 'Life' }),
      detective: game('tv-vb-mystery', 16, 'p1', { ...solo, title: 'Who Stole Christmas' }),
      party: game('tv-headsup', 9, 'p1', { tv: true, hu1: true, pl: ['p1'], title: 'Heads Up' }),
      gaveUp: game('race', 12, 'p2', { resigned: 'p1' }),
      theyGaveUp: game('race', 12, 'p1', { resigned: 'p2' }),
    }),
    {
      quick: 15,
      lost: 10,
      short: 20,
      sorry: 35,
      clue: 40,
      waited: 15,
      computer: 35,
      detective: 55,
      party: 35,
      gaveUp: 10,
      theyGaveUp: 35,
    },
  );
});
test('the big screen says what it paid', async () => {
  const tv = { tv: true, pl: ['p1', 'p2'], title: 'Clue' };
  assert.deepEqual(
    await paid({
      told: game('tv-tvclue', 40, 'p1', { ...tv, coins: { p1: 80, p2: 60 } }),
      silent: game('tv-tvclue', 40, 'p1', tv),
      party: game('tv-tvparty', 32, 'p1', { ...tv, coins: { p1: 125, p2: 95 }, lpPay: { p1: 125, p2: 95 } }),
    }),
    { told: 80, silent: 15, party: 125 },
  );
});
test('games from before keep their coins', async () => {
  assert.deepEqual(await paid({ clue: old('clue', 25, 'p1'), life: old('life', 12, 'p2') }), { clue: 15, life: 10 });
});
test('the same quick game over and over pays half after ten rounds, other games do not', async () => {
  const games = {};
  for (let i = 0; i < 12; i++) games['r' + String(i).padStart(2, '0')] = game('rps', 0.5, 'p1');
  games.other = game('ttt', 1, 'p1');
  games.long = game('race', 12, 'p1');
  const coins = await paid(games);
  assert.deepEqual([coins.r00, coins.r09, coins.r10, coins.r11, coins.other, coins.long], [15, 15, 8, 8, 15, 35]);
});
test('the coin page says how it works', async () => {
  const page = await app.open();
  await page.locator('.tabbar button, .tabbar a').filter({ hasText: 'Shop' }).first().click();
  await page.locator('[data-tk]').first().click();
  const text = await page.locator('.trs-cs').innerText();
  assert.match(text, /Longer games pay more\s*\+10 to 60/);
  assert.match(text, /\+5 to 20/);
});
