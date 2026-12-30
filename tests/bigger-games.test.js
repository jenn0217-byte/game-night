// Mini Golf, Tennis and Lavi Island in 3D: each opens on top of the app, takes some taps without an error, and closes.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

const GAMES = [
  { name: 'Mini Golf', open: () => window.GolfOnPhone.open(), started: () => !!window.Golf3D },
  { name: 'Tennis', open: () => window.TennisOnPhone.open(), started: () => !!window.Tennis3D },
  { name: 'Lavi Island', open: () => window.IslandGame.open(), started: () => !!document.querySelector('#hud *') },
];

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* presses the buttons, except the one that leaves, and swipes up between them, as in a putt or a serve */
async function playABit(page, frame) {
  for (let i = 0; i < 10; i++) {
    await frame.evaluate(n => {
      const all = [...document.querySelectorAll('button:not(#bhome), [data-a]')].filter(
        b => b.offsetWidth && !b.disabled,
      );
      if (all.length) all[n % all.length].click();
    }, i);
    await page.mouse.move(195, 700);
    await page.mouse.down();
    await page.mouse.move(205, 500, { steps: 3 });
    await page.mouse.up();
    await page.waitForTimeout(200);
  }
}

for (const game of GAMES) {
  test(game.name, async () => {
    const page = await app.open();
    await page.evaluate(game.open);
    const frame = await until(
      async () => {
        for (const f of page.frames().slice(1)) if (await f.evaluate(game.started).catch(() => false)) return f;
      },
      game.name + ' to start',
      60000,
    );
    await page.waitForTimeout(1500);
    await playABit(page, frame);
    const reported = await Promise.all(
      page.frames().map(f => f.evaluate(() => (window.problems || []).map(String)).catch(() => [])),
    );
    assert.deepEqual([...page.problems, ...reported.flat()], []);
    await page.goBack();
    await until(() => frame.isDetached(), 'Back to close ' + game.name);
    await page.context().close();
  });
}

test('the loading page goes as soon as the game shows something, also when a file is still on its way', async () => {
  const page = await app.open();
  await page.route('**/tv3d/look/set-up-pictures/**', () => {}); // never answers, so the page never finishes loading
  await page.route('**/c3d/char/**', () => {});
  await page.evaluate(() => window.OnePhoneGames.open('cornhole'));
  await until(() => page.evaluate(() => !document.querySelector('#tv3d .g3dload')), 'the loading page to go', 20000);
  const frame = page.frames().find(f => f.url() === 'about:srcdoc');
  assert.ok(await frame.evaluate(() => document.querySelector('#gm').childElementCount), 'the game is there');
  await page.context().close();
});

test('a game loads behind its sheet, starts when it is picked, and is thrown away with the sheet', async () => {
  const page = await app.open(),
    game = () => page.frames().find(f => f.url() === 'about:srcdoc'),
    phase = async () => {
      const read = () => window.tvGame && String(document.body.dataset.ph || 'none');
      return game()
        ?.evaluate(read)
        .catch(() => '');
    };
  await page.evaluate(() => window.openOneList('tvdarts'));
  await until(async () => (await phase()) === 'none', 'the game to stand ready', 30000);
  assert.equal(await page.evaluate(() => !!document.querySelector('#tv3d')), false, 'nothing covers the sheet');
  await page.click('.bothsh [data-where="x"]');
  await until(() => page.evaluate(() => !document.querySelector('#early-game')), 'the unused game to go');

  await page.evaluate(() => window.openOneList('tvdarts'));
  await until(async () => (await phase()) === 'none', 'the game to stand ready again', 30000);
  await page.click('.bothsh [data-tile-lv="hard"]');
  await page.click('.bothsh [data-where="ph"]');
  await until(async () => (await phase()) !== 'none', 'the game to start', 5000);
  assert.equal(await page.evaluate(() => document.querySelectorAll('iframe').length), 1);
  const level = () => {
    dispatchEvent(new Event('pagehide')); // the game is written down now
    return JSON.parse(localStorage.getItem('lavi-keep')).head.lv;
  };
  assert.equal(await game().evaluate(level), 'hard');
  await page.goBack();
  await until(() => page.evaluate(() => !document.querySelector('#tv3d')), 'Back to close it');
  await page.context().close();
});

for (const { name, sheet, button, id } of [
  { name: 'Mini Golf', sheet: 'golf', button: '[data-act="g3d-open"]', id: 'g3d' },
  { name: 'Tennis', sheet: 'tennis', button: '[data-act="tn3d-open"]', id: 'tn3d' },
  { name: 'Candy Land', sheet: 'trail', button: '[data-act="tv3d-open"]', id: 'tv3d' },
]) {
  test(name + ' loads behind its sheet and starts when it is picked', async () => {
    const page = await app.open(),
      game = () => page.frames().find(f => f.url() === 'about:srcdoc'),
      ask = fn =>
        game()
          ?.evaluate(fn)
          .catch(() => null);
    await page.evaluate(key => {
      const tile = document.createElement('button');
      Object.assign(tile.dataset, { act: 'new', k: key });
      document.querySelector('#view').append(tile);
      tile.click();
    }, sheet);
    await page.waitForSelector(button);
    await until(
      () => ask(() => !!(window.Golf3D || window.Tennis3D || window.tvGame)),
      name + ' to stand ready',
      60000,
    );
    assert.equal(await ask(() => localStorage.getItem('lavi-keep')), null, 'nothing has started yet');
    await page.click(button);
    await until(() => page.evaluate(i => !!document.querySelector(`#${i} iframe`), id), name + ' to have the screen');
    await until(() => ask(() => !!document.querySelector('#gm button')), 'its start page', 5000);
    assert.equal(await page.evaluate(() => document.querySelectorAll('iframe').length), 1);
    await page.goBack();
    await until(() => page.evaluate(() => !document.querySelector('iframe')), 'Back to close it');
    await page.context().close();
  });
}

test('the menu under a game that opens is drawn again only once the game shows its first page', async () => {
  const page = await app.open(),
    ready = () => page.frames().find(f => f.url() === 'about:srcdoc');
  await page.evaluate(() => window.openOneList('tvdarts'));
  await until(
    () =>
      ready()
        ?.evaluate(() => !!window.tvGame)
        .catch(() => false),
    'the game to stand ready',
    30000,
  );
  await page.evaluate(() => {
    window.order = [];
    addEventListener('message', e => e.data?.gameShown && window.order.push('game'));
    // a drawing puts something in; the hidden page that warms the menu up is only taken away now and then
    const drawn = changes => changes.some(change => change.addedNodes.length) && window.order.push('menu');
    new MutationObserver(drawn).observe(document.querySelector('#view'), { childList: true });
    // the other player starts a game at the same moment: the menu wants to be drawn
    firebase.firestore().doc(`gn/${window.FAMILY_ROOM}/here/p2`).set({ at: Date.now(), gid: 'another' });
    document.querySelector('.bothsh [data-where="ph"]').click();
  });
  await until(() => page.evaluate(() => window.order.includes('menu')), 'the menu to be drawn after all');
  assert.equal((await page.evaluate(() => window.order))[0], 'game');
  await page.context().close();
});

// Safari's engine on a computer doesn't know this style, only the one on an iPhone
const noTextSize = process.env.BROWSER === 'webkit';
test('"Text size: Larger" reaches the words in every game, not the picture on top', { skip: noTextSize }, async () => {
  const page = await app.open();
  const sizes = await page.evaluate(async () => {
    Saved.set('gn-bigtext', '1');
    document.documentElement.classList.add('gnbig');
    document.body.classList.add('ingame');
    const grow = element => getComputedStyle(element).textSizeAdjust;
    const here = grow(document.querySelector('#view'));
    window.GolfOnPhone.open();
    for (let i = 0; i < 100; i++) {
      const golf = document.querySelector('#g3d iframe')?.contentDocument;
      if (golf?.querySelector('#gm'))
        return [here, grow(golf.querySelector('#gm')), grow(golf.querySelector('#tvwrap'))];
      await new Promise(done => setTimeout(done, 100));
    }
    return [here];
  });
  assert.deepEqual(sizes, ['114%', '114%', '100%']);
  await page.context().close();
});

test(
  'Crossword with larger text: the last row of keys is on the screen of small phones',
  { skip: noTextSize },
  async () => {
    for (const [width, height] of [
      [375, 667],
      [375, 553],
      [360, 640],
    ]) {
      const page = await app.open({ viewport: { width, height } });
      await page.evaluate(() => {
        Saved.set('gn-bigtext', '1');
        document.documentElement.classList.add('gnbig');
        window.BotGames.start('xword', 'med');
      });
      await page.waitForTimeout(500);
      await page.evaluate(() => document.querySelector('#modal [data-act="xword-start"]')?.click());
      const key = await page.waitForSelector('[data-act="xword-check"]');
      await page.waitForTimeout(600);
      const box = await key.boundingBox();
      assert.ok(box.y + box.height <= height, `${width} x ${height}: the keys end at ${box.y + box.height}`);
      await page.context().close();
    }
  },
);
