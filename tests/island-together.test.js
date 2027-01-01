// Lavi Island on two phones of one room: each sees the other player, and no longer once they left
const test = require('node:test');
const assert = require('node:assert');
const { start } = require('./helpers/app');

const LINE = 'gn/testroom1234/live/island_';

test('on Lavi Island two phones see each other', { timeout: 90000 }, async t => {
  const app = await start();
  t.after(() => app.close());
  const phone = who =>
    app.open({
      paint: true,
      viewport: { width: 420, height: 200 },
      ready: page =>
        page.addInitScript(id => {
          try {
            for (const [key, value] of [
              ['gn2-me', id],
              ['gn-welcomed-' + id, '1'],
              ['gn-tour-done', '1'],
            ])
              localStorage.setItem(key, value);
          } catch {}
        }, who),
    });
  const phones = await Promise.all([phone('p1'), phone('p2')]);

  /* each test page has a store of its own: carry the line's two documents from one to the other */
  const carried = {};
  let running = true;
  (async () => {
    while (running) {
      for (const [from, to, who] of [
        [0, 1, 'p1'],
        [1, 0, 'p2'],
      ]) {
        const text = await phones[from]
          .evaluate(key => JSON.stringify(window.__db?.[key] || null), LINE + who)
          .catch(() => 'null');
        if (text === 'null' || text === carried[who]) continue;
        carried[who] = text;
        await phones[to]
          .evaluate(([key, value]) => firebase.firestore().doc(key).set(value), [LINE + who, JSON.parse(text)])
          .catch(() => {});
      }
      await new Promise(done => setTimeout(done, 60));
    }
  })();
  t.after(() => (running = false));

  for (const page of phones)
    await page.evaluate(() => {
      const button = document.createElement('button');
      button.dataset.act = 'isl-open';
      document.body.append(button);
      button.click();
      button.remove();
    });
  const island = async page => {
    for (;;) {
      const frame = page.frames().find(one => one !== page.mainFrame() && one.parentFrame() === page.mainFrame());
      if (frame && (await frame.evaluate(() => !!window.DONE).catch(() => false))) return frame;
      await page.waitForTimeout(200);
    }
  };
  const [one, two] = await Promise.all(phones.map(island));
  const sees = (frame, name, x, z) =>
    frame.waitForFunction(
      ([name, x, z]) => {
        const friend = islandState.isl.friend.here();
        return friend && friend.name === name && Math.hypot(friend.x - x, friend.z - z) < 0.5;
      },
      [name, x, z],
      { timeout: 30000, polling: 200 },
    );
  const walkTo = (frame, x, z) =>
    frame.evaluate(([x, z]) => islandState.isl.teleport([...islandState.isl.players.keys()][0], x, z), [x, z]);

  await walkTo(one, 2, 11);
  await walkTo(two, 4, 18);
  await Promise.all([sees(one, 'Krystal', 4, 18), sees(two, 'Jen', 2, 11)]);
  assert.equal(
    await one.evaluate(() => islandState.isl.players.size),
    1,
    'the other player is no second player of this phone',
  );

  await phones[1].evaluate(() => postMessage({ isl: 'close' }, '*'));
  await one.waitForFunction(() => !islandState.isl.friend.here(), null, { timeout: 15000, polling: 200 });
  for (const page of phones) assert.deepEqual(page.problems, []);
});
