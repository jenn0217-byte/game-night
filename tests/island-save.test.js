/* The saved island: a phone shows it also without a connection, and nothing that was done on it gets lost */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start } = require('./helpers/app');
const { islandStore } = require('./helpers/island-store');

let app, page, store;
const DAY = 864e5;
const keep = (id, at) =>
  store.entries.set(id, {
    fields: {
      j: { stringValue: JSON.stringify({ id, k: 'catch', t: 'fish', it: 'carp', size: 9, by: 'p2', at, day: 'x' }) },
      at: { integerValue: String(at) },
      by: { stringValue: 'p2' },
    },
  });
/* the island's page opens: reads what is saved */
const open = (wait = true) =>
  page.evaluate(async wait => {
    const { makeStore } = await import('/island/store.js');
    window.waited = 0;
    window.save = makeStore({ me: 'p1', room: 'r', key: 'k', waiting: () => window.waited++ });
    window.loaded = window.save.load();
    if (wait) await window.loaded;
  }, wait);
const basket = () => page.evaluate(() => window.save.st().bag.length);
const fish = count =>
  page.evaluate(count => {
    for (let i = 0; i < count; i++) window.save.send({ k: 'catch', t: 'fish', it: 'carp', size: 20 });
  }, count);

before(async () => {
  app = await start();
  page = await app.open();
  store = islandStore();
  await page.route('https://firestore.googleapis.com/**', route => store.answer(route));
  await page.addScriptTag({ url: '/island/rules.js' });
});
after(() => app.close());

test('the second time only what is new is read', async () => {
  for (let i = 0; i < 20; i++) keep('old' + i, Date.now() - 10 * DAY + i);
  await open();
  assert.equal(await basket(), 20);
  await fish(3);
  await page.waitForTimeout(3000); // the copy is written a moment later
  store.read = 0;
  await open();
  assert.equal(await basket(), 23);
  assert.ok(store.read < 10, `read ${store.read} entries again`);
});

test('without a connection the phone shows the island it knows, and catches up later', async () => {
  store.open = false;
  await open();
  assert.equal(await basket(), 23);
  await fish(2);
  store.open = true;
  keep('from the other phone', Date.now() - 3600e3);
  await page.evaluate(() => window.save.poll());
  assert.equal(await basket(), 26);
});

test('a phone that has never seen the island waits instead of showing an empty one', async () => {
  await page.evaluate(
    () =>
      new Promise(done => {
        const ask = indexedDB.deleteDatabase('lavi-island');
        ask.onsuccess = ask.onerror = ask.onblocked = done;
      }),
  );
  await page.evaluate(() => localStorage.clear());
  store.open = false;
  await open(false);
  await page.waitForFunction(() => window.waited > 0);
  assert.equal(await basket(), 0);
  store.open = true;
  await page.evaluate(() => window.loaded);
  assert.ok((await basket()) >= 24);
});

test('the purse keeps every token after thousands of sales', async () => {
  const [expected, real] = await page.evaluate(() => {
    const R = window.IslandRules,
      state = R.fresh();
    let expected = R.tokens(state);
    for (let i = 0; i < 4000; i++) {
      state.bag = [{ u: 'f' + i, t: 'fish', id: 'carp', size: 20 }];
      const sale = { id: 's' + i, k: 'sell', us: ['f' + i], by: i % 2 ? 'p1' : 'p2', at: i + 1, day: '2026-12-23' };
      R.apply(state, sale);
      expected += sale.paid;
    }
    return [expected, R.tokens(state)];
  });
  assert.equal(real, expected);
});
