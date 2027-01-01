// The menu of last time stands there while the app is still starting, and gives way to the real one.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');
const version = require('node:fs').readFileSync(`${__dirname}/../src/version.txt`, 'utf8').trim();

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

test('its faces and its logo are inside it: nothing of it has an address that is gone', async () => {
  const page = await visited();
  const kept = await page.evaluate(async () => {
    const face = document.querySelector('.gnme image, .gnme img'),
      drawn = await (await fetch('data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==')).blob();
    face.setAttribute(face.tagName === 'IMG' ? 'src' : 'href', URL.createObjectURL(drawn));
    await LastMenu.keep(true);
    return (await (await caches.open('gn-last')).match('last-menu')).text();
  });
  assert.ok(!kept.includes('blob:'));
  assert.ok(kept.includes('data:image/gif;base64,R0lGOD'));
  const games = JSON.parse(kept).html.match(/<img [^>]*game-picture[^>]*>/g);
  assert.ok(games.length > 15);
  assert.ok(
    games.slice(0, 2).every(game => /src="data:image\/webp/.test(game) && !/lazy/.test(game)),
    'the games on the screen have their pictures with them',
  );
  assert.ok(
    games.some(game => !/src="data:/.test(game)),
    'the ones off the screen do not',
  );
  assert.match(
    await page.evaluate(() => getComputedStyle(document.querySelector('.brand'), '::before').backgroundImage),
    /^url\("data:/,
  );
  await page.context().close();
});

test('an update shows it too: the app opens again by itself then', async () => {
  const page = await visited();
  await page.route(/index\.html|\/(#.*)?$/, async route => {
    const answer = await route.fetch(),
      text = await answer.text();
    await route.fulfill({ response: answer, body: text.replaceAll(`'${version}'`, "'9999'") });
  });
  await again(page);
  assert.ok((await page.evaluate(() => window.stood)).length, 'the menu of the version before was shown');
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

test('every page of the menu opens with the code that comes first', async () => {
  const page = await visited();
  await page.context().addInitScript(() => {
    localStorage.setItem('gn-left-at-menu', '1');
    localStorage.setItem('gn2-tab', 'play');
    const tab = sessionStorage.getItem('tap');
    const wait = setInterval(() => {
      const button = document.querySelector(`#last-menu .tabb[data-act="tab"][data-t="${tab}"]`);
      if (!button) return;
      clearInterval(wait);
      button.click();
    }, 1);
  });
  for (const tab of ['new', 'people', 'stats', 'play']) {
    await page.evaluate(t => sessionStorage.setItem('tap', t), tab);
    await page.reload();
    await page.waitForFunction(
      t => window.restOfApp?.complete && document.querySelector('body > #gntab .tabb.on')?.dataset.t === t,
      tab,
    );
    assert.equal(await page.evaluate(() => window.restOfApp.miss), 0, `${tab} did not load the app a second time`);
  }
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
