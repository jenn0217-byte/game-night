// The menu shows the games of last time at once, without waiting for the server; a tap on one waits for the newest.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert'),
  fs = require('node:fs'),
  path = require('node:path');
const { start } = require('./helpers/app');

const FAKE_DB = fs.readFileSync(path.join(__dirname, 'helpers/fake-firestore.js'), 'utf8');
const ROOM = 'gn/testroom1234/';
const game = {
  type: 'simon',
  by: 'p2',
  seq: [1, 2],
  best: 4,
  turn: 'p1',
  status: 'active',
  createdAt: Date.now() - 6e5,
  updatedAt: Date.now() - 5e5,
};

// Safari's engine keeps the first answer of the stand-in server for the whole visit, so a second one can't be given
const skip = process.env.BROWSER === 'webkit';

const NAMES = { [ROOM + 'meta/players']: { names: { p1: 'Nico', p2: 'Ziggy' } } };

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* the app is opened once and keeps a game, then opened again with this on the server, which answers when told to */
async function comeBack(server) {
  const page = await app.open();
  await page.evaluate(
    docs => Promise.all(Object.entries(docs).map(([at, doc]) => window.firebase.firestore().doc(at).set(doc))),
    { [ROOM + 'games/one']: game, ...NAMES },
  );
  await page.evaluate(async () => {
    for (;;) {
      const list = await (await caches.open('gn-last')).match('last-games/testroom1234');
      if (list && (await list.json()).length === 1 && localStorage.getItem('gn-person')) return;
      await new Promise(done => setTimeout(done, 100));
    }
  });
  const docs = server(await page.evaluate(() => localStorage.getItem('gn-person')));
  let answer;
  const slow = new Promise(done => (answer = done));
  const context = page.context();
  await context.route(/firebase-app-compat/, route =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `${FAKE_DB};Object.assign(window.__db,${JSON.stringify({ ...NAMES, ...docs })})`,
    }),
  );
  await context.route(/firebase-firestore-compat/, async route => {
    await slow;
    await route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  await page.reload({ waitUntil: 'commit' });
  await page.locator('#view [data-act=open][data-id=one]').first().waitFor();
  return { page, answer };
}

test('the kept games show before the server answers, and a tap on one waits for it', { skip }, async () => {
  const { page, answer } = await comeBack(() => ({ [ROOM + 'games/one']: { ...game, best: 5 } }));
  assert.equal(await page.locator('#splash').count(), 0, 'the opening picture is gone');
  await page.waitForFunction(() => window.restOfApp.complete);
  const inGame = () => page.evaluate(() => document.body.classList.contains('ingame'));
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=one]').click());
  await page.waitForTimeout(500);
  assert.equal(await inGame(), false, 'the tap waits');
  answer();
  await page.waitForFunction(() => document.body.classList.contains('ingame'));
  assert.deepEqual(page.problems, []);
});

test('a game that is over on the server does not stay on the menu', { skip }, async () => {
  const { page, answer } = await comeBack(() => ({}));
  answer();
  await page.waitForFunction(() => !document.querySelector('#view [data-act=open][data-id=one]'));
  assert.deepEqual(page.problems, []);
});

test('a friend added on another phone still arrives when the app is opened with its own link', { skip }, async () => {
  const { page, answer } = await comeBack(person => ({
    [ROOM + 'games/one']: game,
    [`gn/${person}/meta/me`]: {
      name: 'Player 1',
      acct: 1,
      rooms: [
        { k: 'testroom1234', seat: 'p1' },
        { k: 'otherroom1234', seat: 'p2' },
      ],
    },
  }));
  answer();
  await page.waitForFunction(() => (localStorage.getItem('gn-rooms') || '').includes('otherroom1234'));
  assert.deepEqual(page.problems, []);
});

test('the app opens and connects also when the phone’s own store never answers', async () => {
  const page = await app.open({
    ready: async page => {
      await page.context().route(/firebase-app-compat/, route =>
        route.fulfill({
          contentType: 'text/javascript',
          body: `${FAKE_DB};Object.assign(window.__db,${JSON.stringify({ ...NAMES, [ROOM + 'games/one']: game })})`,
        }),
      );
      await page.addInitScript(() => (CacheStorage.prototype.open = () => new Promise(() => {})));
    },
  });
  await page.locator('#view [data-act=open][data-id=one]').first().waitFor();
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=one]').click());
  await page.waitForFunction(() => document.body.classList.contains('ingame'));
  assert.deepEqual(page.problems, []);
});
