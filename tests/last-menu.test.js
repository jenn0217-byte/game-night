// The menu of last time stands there while the app is still starting, and gives way to the real one.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* notes at every picture the phone draws whether the menu of last time stands there, and whether the app is here yet */
const watch = () => {
  window.stood = [];
  (function look() {
    const last = document.getElementById('last-menu');
    if (last)
      window.stood.push({
        games: last.querySelectorAll('.hc-t').length,
        tabs: last.querySelectorAll('.tabb').length,
        app: !!window.LaviNav,
      });
    requestAnimationFrame(look);
  })();
};
const menuIsHere = () => window.restOfApp?.complete && document.querySelector('body > .wrap .hc-t');

/* the app was open once and is closed on its menu */
async function visited() {
  const page = await app.open();
  await page.waitForFunction(menuIsHere);
  await until(
    () => page.evaluate(async () => !!(await (await caches.open('gn-last')).match('last-menu'))),
    'the menu to be kept',
  );
  await page.context().addInitScript(watch);
  return page;
}
const again = async page => {
  await page.reload();
  await page.waitForFunction(menuIsHere);
  await page.waitForFunction(() => !document.querySelector('#last-menu,#splash'));
};

test('the menu of last time stands there before the app has started, then the real one', async () => {
  const page = await visited();
  await again(page);
  const [first] = await page.evaluate(() => window.stood);
  assert.ok(first, 'the menu of last time was shown');
  assert.ok(first.games > 5 && first.tabs >= 4, 'with its games and its tabs');
  assert.equal(first.app, false, 'while the app was still starting');
  assert.equal(
    await page.evaluate(() => document.querySelectorAll('#view,#gntab').length),
    2,
    'nothing is there twice',
  );
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('a tap on it opens the page once the app is here', async () => {
  const page = await visited();
  await page.context().addInitScript(() => {
    const wait = setInterval(() => {
      const games = document.querySelector('#last-menu [data-act="tab"][data-t="new"]');
      if (!games) return;
      clearInterval(wait);
      games.click();
    }, 1);
  });
  await page.reload();
  await page.waitForFunction(() => document.querySelector('.tabb.on')?.dataset.t === 'new');
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('it is not shown to another player, nor after leaving from a game', async () => {
  const page = await visited();
  await page.evaluate(() => window.OnePhoneGames.open('tvdarts'));
  await page.waitForSelector('#tv3d');
  await page.reload();
  await page.waitForFunction(() => window.LaviNav);
  assert.deepEqual(await page.evaluate(() => window.stood), [], 'a game was open');

  await page.evaluate(() => {
    localStorage.setItem('gn-left-at-menu', '1');
    localStorage.setItem('gn2-me', 'p2');
    addEventListener('pagehide', e => e.stopImmediatePropagation(), true);
  });
  await page.reload();
  await page.waitForFunction(() => window.LaviNav);
  assert.deepEqual(await page.evaluate(() => window.stood), [], 'someone else plays now');
  await page.context().close();
});
