// Friends: what a new friend gets from an invite link, the game that waits for you, and a tap on an alert. No real alert is sent.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert'),
  fs = require('node:fs'),
  path = require('node:path');
const { start, until } = require('./helpers/app');

const FAKE_DB = fs.readFileSync(path.join(__dirname, 'helpers/fake-firestore.js'), 'utf8');
const KEY = 'friendslinkfriendslink12',
  HOME = 'gn/testroom1234/',
  FAR = 'gn/otherroom1234/';
const ADDRESS = { endpoint: 'https://push.test/nico', keys: { p256dh: 'x', auth: 'y' } };
const game = (id, more) => ({
  type: 'ttt',
  by: 'p2',
  b: '....X....',
  x: 'p2',
  turn: 'p1',
  series: { n: 1, w: { p1: 0, p2: 0 } },
  status: 'active',
  createdAt: Date.now() - 6e5,
  updatedAt: Date.now() - 5e5,
  ...more,
});

let app;
before(async () => (app = await start()));
after(() => app.close());

/* a phone with these records on the server; `kept` is what the phone itself knows */
async function openWith(docs, { hash, kept } = {}) {
  const page = await app.open({
    ready: async page => {
      await page.context().route(/firebase-app-compat/, route =>
        route.fulfill({
          contentType: 'text/javascript',
          body: `${FAKE_DB};Object.assign(window.__db,${JSON.stringify(docs)})`,
        }),
      );
      if (kept) await page.addInitScript(all => Object.assign(localStorage, all), kept);
    },
  });
  if (hash) {
    await page.evaluate(hash => (location.hash = hash), hash);
    await page.reload({ waitUntil: 'commit' });
  }
  return page;
}
const TWO_ROOMS = {
  'gn-rooms': JSON.stringify([
    { k: 'testroom1234', seat: 'p1' },
    { k: 'otherroom1234', seat: 'p1' },
  ]),
};
const two = {
  [HOME + 'meta/players']: { names: { p1: 'Nico', p2: 'Ziggy' } },
  [FAR + 'meta/players']: { names: { p1: 'Nico', p2: 'Robin' } },
  [FAR + 'games/far']: game('far'),
};
const inGame = id => page =>
  page.waitForFunction(id => document.body.classList.contains('ingame') && RoomPresence.dbg().id === id, id);

test('a link gives the new friend the sender’s character and where alerts go, and the sender hears about it', async () => {
  const link = {
    name: 'Nico',
    u: 'nico',
    look: JSON.stringify({ c3: { hair: 'black' } }),
    alerts: JSON.stringify({ s1: ADDRESS }),
    lock: '',
  };
  const page = await app.open({
    ready: async page => {
      await page.addInitScript(() => {
        window.sentAlerts = [];
        const get = window.fetch;
        window.fetch = (address, how) => {
          if (!String(address).includes('/api/push')) return get(address, how);
          window.sentAlerts.push(JSON.parse(how.body));
          return Promise.resolve(new Response('{"ok":true}'));
        };
      });
    },
  });
  link.lock = await page.evaluate(async () => {
    const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
    return JSON.stringify(await crypto.subtle.exportKey('jwk', pair.publicKey));
  });
  await page.context().route(/firebase-app-compat/, route =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `${FAKE_DB};Object.assign(window.__db,${JSON.stringify({ ...two, [`gn/${KEY}/meta/link`]: link })})`,
    }),
  );
  await page.evaluate(key => {
    localStorage.setItem('gn-rooms', JSON.stringify([{ k: 'testroom1234', seat: 'p1' }]));
    window.before = true;
    location.hash = 'j=' + key; // the app starts again by itself
  }, KEY);
  await page.waitForFunction(() => !window.before);
  const made = await until(
    () =>
      page.evaluate(() => {
        const at = Object.keys(window.__db || {}).find(at => /webpush$/.test(at) && window.__db[at].p1);
        const room = at && at.replace('meta/webpush', '');
        return at && window.sentAlerts.length && { chars: window.__db[room + 'meta/chars'], push: window.__db[at] };
      }),
    'the new room is there',
  );
  const sent = await page.evaluate(() => window.sentAlerts);
  assert.equal(made.chars.p1.c3.hair, 'black');
  assert.equal(made.push.p1.s1.endpoint, ADDRESS.endpoint);
  assert.match(sent[0].title, /joined with your link/);
  assert.equal(sent[0].subs[0].endpoint, ADDRESS.endpoint);
  assert.deepEqual(page.problems, []);
});

test('Play beside a friend opens the game that waits for you', async () => {
  const page = await openWith(
    { ...two, [HOME + 'games/near']: game('near') },
    { kept: { 'gn-rooms': JSON.stringify([{ k: 'testroom1234', seat: 'p1' }]) } },
  );
  await page.locator('#view [data-id=near]').first().waitFor();
  await page.evaluate(() => document.querySelector('body > #gntab [data-t=people], .tabbar [data-t=people]').click());
  await page.locator('#view .pp-row em', { hasText: 'Your turn in Tic Tac Toe' }).waitFor();
  await page.evaluate(() => document.querySelector('#view .pp-row .play-btn').click());
  await inGame('near')(page);
  assert.deepEqual(page.problems, []);
});

test('a tap on an alert opens its game, also one with someone else', async () => {
  const page = await openWith(two, { hash: '#g=far', kept: TWO_ROOMS });
  await inGame('far')(page);
  assert.equal(await page.evaluate(() => window.FAMILY_ROOM), 'otherroom1234');
  assert.doesNotMatch(page.url(), /g=far/, 'a refresh does not open it again');
  assert.deepEqual(page.problems, []);
});

test('a game from another friend slides down while I play, and counts on the app’s icon', async () => {
  const page = await openWith(
    { ...two, [FAR + 'games/far']: game('far', { turn: 'p2' }), [HOME + 'games/near']: game('near') },
    { kept: TWO_ROOMS },
  );
  await page.evaluate(() => (navigator.setAppBadge = async count => (window.badge = count)));
  await page.locator('#view [data-id=near]').first().waitFor();
  await page.locator('#view [data-id=far]').first().waitFor({ state: 'attached' });
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=near]').click());
  await inGame('near')(page);
  assert.equal(await page.locator('.alert-pop').count(), 0, 'games that were there before say nothing');
  await page.evaluate(
    ([at, game]) => firebase.firestore().doc(at).set(game),
    [FAR + 'games/newone', game('newone', { updatedAt: Date.now() })],
  );
  await page.locator('.alert-pop b', { hasText: 'Robin sent you Tic Tac Toe!' }).waitFor();
  await until(() => page.evaluate(() => window.badge === 2), 'both games are counted');
  await page.evaluate(() => document.querySelector('.alert-pop [data-act=open]').click());
  await page.waitForFunction(() => window.FAMILY_ROOM === 'otherroom1234'); // the pretend server forgets the game here
  assert.deepEqual(page.problems, []);
});

test('games with every friend stand in the menu before the server has answered', async () => {
  const page = await openWith(two, { kept: TWO_ROOMS });
  await page.locator('#view [data-id=far]').first().waitFor();
  await until(
    () => page.evaluate(async () => !!(await (await caches.open('gn-last')).match('last-games/otherroom1234'))),
    'the game is kept on the phone',
  );
  await until(
    () => page.evaluate(async () => !!(await (await caches.open('gn-last')).match('last-games/testroom1234'))),
    'the other room too',
  );
  await page.context().route(/firebase-firestore-compat/, () => {}); // no answer
  await page.reload({ waitUntil: 'commit' });
  await page.locator('#view [data-id=far]').first().waitFor();
  assert.deepEqual(page.problems, []);
});

test('an invite opened where the app is open already is taken up at once', async () => {
  const page = await app.open();
  await page.evaluate(() => (location.hash = 'j=linkofsomeone123456789012345'));
  await until(
    () => page.evaluate(() => localStorage.getItem('gn-link-in')).catch(() => null),
    'the invite is taken up',
  );
});
