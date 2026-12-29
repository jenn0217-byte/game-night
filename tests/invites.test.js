// An invite is never lost: the connection drops or the app closes half way, and both players still find each other.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert'),
  fs = require('node:fs'),
  path = require('node:path');
const { start, until } = require('./helpers/app');

const FAKE_DB = fs.readFileSync(path.join(__dirname, 'helpers/fake-firestore.js'), 'utf8');
const KEY = 'linkofnico1234567890abcdef',
  LINK = `gn/${KEY}/meta/link`,
  JOINS = `gn/${KEY}/meta/joins`;

let app, link;
before(async () => {
  app = await start();
  const { publicKey } = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  link = { name: 'Ziggy', u: 'ziggy', lock: JSON.stringify(await crypto.subtle.exportKey('jwk', publicKey)) };
});
after(() => app.close());

const saved = (page, slot) => page.evaluate(at => JSON.parse(localStorage.getItem(at) || 'null'), slot);
const inDb = (page, at) => page.evaluate(at => window.__db && window.__db[at], at);

/* the phone opens this address, with these records in the shared room, or without a connection */
async function openLink(page, docs, lost) {
  const context = page.context();
  await context.unroute(/firebase-app-compat/);
  await context.route(/firebase-app-compat/, route =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `${FAKE_DB};Object.assign(window.__db,${JSON.stringify(docs)});window.connectionLost=${!!lost};`,
    }),
  );
  await page.evaluate(key => {
    window.before = true;
    location.hash = 'j=' + key; // the app starts again by itself
  }, KEY);
  await page.waitForFunction(() => !window.before);
}
const newPhone = async () => {
  const page = await app.open();
  await page.addInitScript(() => {
    if (sessionStorage.getItem('emptied')) return;
    localStorage.clear();
    sessionStorage.setItem('emptied', '1');
  });
  return page;
};

test('a player who opens an invite without a connection is added once it is back, and the sender is told', async () => {
  const page = await app.open();
  await openLink(page, { [LINK]: link }, true);
  await until(async () => (await saved(page, 'gn-link-in'))?.key === KEY, 'the invite is noted on this phone');
  assert.equal((await saved(page, 'gn-rooms')).length, 1, 'nobody was added yet');
  const { room } = await saved(page, 'gn-link-in');

  await page.evaluate(() => {
    window.connectionLost = false;
  });
  await until(async () => (await saved(page, 'gn-rooms')).some(r => r.k === room), 'the new friend is there', 25000);
  await until(async () => Object.keys((await inDb(page, JOINS)) || {}).length === 1, 'the sender has the note');
  await until(
    async () => !(await saved(page, 'gn-link-in')) && !(await saved(page, 'gn-link-notes'))?.length,
    'all is done',
  );
  assert.deepEqual(page.problems, []);
});

test('the note for the sender is kept when the app closes before it was sent', async () => {
  const page = await app.open();
  const note = { key: KEY, room: 'roomofbothplayers12345', name: 'Nico', u: 'nico' };
  await page.evaluate(n => localStorage.setItem('gn-link-notes', JSON.stringify([n])), note);
  await openLink(page, {}, true);
  await page.waitForTimeout(4000);
  assert.deepEqual(await saved(page, 'gn-link-notes'), [note]);
  await page.evaluate(
    ([at, l]) => {
      window.connectionLost = false;
      window.__db[at] = l;
    },
    [LINK, link],
  );
  await until(async () => (await inDb(page, JOINS))?.jroomofbothplayers12345?.c, 'the note arrived', 30000);
  await until(async () => !(await saved(page, 'gn-link-notes')).length, 'and is not sent again');
});

test('a new phone without a connection waits with the invite and does not call the link broken', async () => {
  const page = await newPhone();
  await openLink(page, { [LINK]: link }, true);
  const says = page.locator('#lj .lj-note');
  await says.waitFor({ timeout: 25000 });
  assert.match(await says.textContent(), /No connection right now/);
  await page.evaluate(() => {
    window.beforeReload = true;
    window.connectionLost = false;
  });
  await page.waitForFunction(() => !window.beforeReload, null, { timeout: 25000 }); // it opens again by itself
});

test('no answer about my link does not make a second link', async () => {
  const page = await app.open(),
    links = () => page.evaluate(() => Object.keys(window.__db).filter(at => at.endsWith('meta/link')).length);
  await page.evaluate(() => {
    window.noAnswers = true;
    const button = document.createElement('button');
    button.dataset.act = 'invite';
    document.querySelector('#view').append(button);
    button.click();
  });
  await page.locator('.link-qr').waitFor();
  await page.locator('.link-qr').waitFor({ state: 'hidden' });
  assert.equal(await links(), 0, 'without an answer nothing is made');
  await page.evaluate(() => {
    window.noAnswers = false;
    LaviNav.closeSheet();
  });
});

test('a link asked for right after opening belongs to the one record this player has', async () => {
  const page = await app.open();
  await page.evaluate(() => {
    const button = document.createElement('button');
    button.dataset.act = 'invite';
    document.querySelector('#view').append(button);
    button.click();
  });
  await page.locator('.link-qr svg').waitFor();
  await page.waitForTimeout(1500);
  const mine = await page.evaluate(() =>
    Object.entries(window.__db).filter(([at, doc]) => at.endsWith('meta/me') && doc.rooms),
  );
  assert.equal(mine.length, 1);
  assert.ok(mine[0][1].link, 'and the link is in it');
  assert.ok(mine[0][0].includes(await page.evaluate(() => localStorage.getItem('gn-person'))));
});
