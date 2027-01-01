// Boxing live: two phones in one ring. They only share the room's records, which are carried from one page to the other here.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

const ROOM = 'gn/testroom1234/',
  GAME = ROOM + 'games/fight',
  SHARED = [GAME, ROOM + 'live/fight_b_p1', ROOM + 'live/fight_b_p2'];
let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const write = (page, at, doc) =>
  page.evaluate(([path, body]) => window.firebase.firestore().doc(path).set(body), [at, doc]);

/*
 * both phones with the same new game of Boxing on the screen; straight: may they talk without the room?
 * slow: what they tell each other takes up to 0.6 seconds
 */
async function twoPhones({ straight, paint, slow } = {}) {
  const phones = [];
  for (const me of ['p1', 'p2'])
    phones.push(
      await app.open({
        paint,
        ready: page =>
          page.addInitScript(
            ([player, direct]) => {
              if (window.top !== window || location.protocol === 'about:') return;
              localStorage.setItem('gn2-me', player);
              localStorage.setItem('gn-welcomed-' + player, '1');
              if (!direct) delete window.RTCPeerConnection;
            },
            [me, straight],
          ),
      }),
    );
  for (const [i, page] of phones.entries()) {
    const other = phones[1 - i];
    await page.exposeFunction('carry', async (at, text) => {
      if (slow && at.includes('/live/')) await new Promise(done => setTimeout(done, 250 + Math.random() * 350));
      await other
        .evaluate(
          ([path, body]) => {
            (window.carried = window.carried || {})[path] = body;
            return window.firebase.firestore().doc(path).set(JSON.parse(body));
          },
          [at, text],
        )
        .catch(() => {});
    });
  }
  const game = {
    type: 'boxing',
    t3: 1,
    res: {},
    turn: 'p1',
    status: 'active',
    winner: null,
    by: 'p1',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  for (const page of phones) {
    await write(page, ROOM + 'meta/players', { names: { p1: 'Nico', p2: 'Ziggy' } });
    await write(page, GAME, game);
    await page.evaluate(paths => {
      for (const at of paths)
        window.firebase
          .firestore()
          .doc(at)
          .onSnapshot(s => {
            const text = s.exists ? JSON.stringify(s.data()) : '';
            if (!text || (window.carried || {})[at] === text) return;
            (window.carried = window.carried || {})[at] = text;
            window.carry(at, text);
          });
    }, SHARED);
    await page.locator('#view [data-act=open][data-id=fight]').first().waitFor();
    await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=fight]').click());
    await page.locator('[data-act=box-live]').waitFor();
  }
  return phones;
}
const inGame = (page, fn, arg) =>
  page.evaluate(
    ([code, value]) => {
      const frame = document.querySelector('#tv3d iframe')?.contentWindow;
      return frame?.tvGame ? frame.eval(`(${code})`)(value) : null;
    },
    [String(fn), arg],
  );
const fightNow = page => inGame(page, () => window.tvGame.st()?.f && JSON.parse(JSON.stringify(window.tvGame.st())));
const boxLive = page => page.evaluate(() => document.querySelector('[data-act=box-live]').click());

for (const straight of [false, true])
  test(`two phones box each other ${straight ? 'straight from phone to phone' : 'over the shared room'}`, async () => {
    const [one, two] = await twoPhones({ straight });
    await boxLive(two);
    await until(
      () => inGame(two, () => /Waiting for Nico/.test(document.getElementById('livewait')?.textContent)),
      'the first one in the ring waits for the other',
    );
    await until(() => one.evaluate(() => /is in the ring/.test(document.querySelector('#view').textContent)), 'told');
    await boxLive(one);
    for (const page of [one, two])
      await until(async () => (await fightNow(page))?.phase === 'fight', 'the fight is on', 40000);
    for (const page of [one, two])
      assert.equal(await inGame(page, () => !!document.getElementById('livewait')), false, 'nothing covers the ring');
    if (straight)
      await until(() => two.evaluate(() => window.LiveMatch.now.channel?.readyState === 'open'), 'a straight line');

    await inGame(two, () => L.g('punch', { h: 'L', type: 'jab' }));
    for (const page of [one, two])
      await until(async () => (await fightNow(page)).f.hp.p1 === 95, "player 2's punch hurts player 1 on both phones");
    await inGame(one, () => L.g('punch', { h: 'R', type: 'hook' }));
    for (const page of [one, two])
      await until(async () => (await fightNow(page)).f.hp.p2 === 91, "player 1's punch hurts player 2 on both phones");
    await two.waitForTimeout(1500);
    assert.equal((await fightNow(one)).f.thrown.p2, 1, 'no computer boxes for anybody');

    await inGame(one, () => window.tvGame.finishNow('p2'));
    await until(
      () => inGame(two, () => /You won!/.test(document.getElementById('gm').textContent)),
      'the winner knows',
    );
    await until(
      () => inGame(one, () => /Ziggy won!/.test(document.getElementById('gm').textContent)),
      'so does the other',
    );
    for (const page of [one, two])
      await until(
        () => page.evaluate(at => window.__db[at].status === 'done' && window.__db[at].winner === 'p2', GAME),
        'the match is written down',
      );
    assert.deepEqual([...one.problems, ...two.problems], []);
    await one.context().close();
    await two.context().close();
  });

test('a boxer who leaves and comes back gets a new fight', async () => {
  const [one, two] = await twoPhones();
  await boxLive(one);
  await boxLive(two);
  await until(async () => (await fightNow(two))?.phase === 'fight', 'the fight is on', 40000);
  await two.evaluate(() => window.OnePhoneGames.close());
  await until(
    () => inGame(one, () => /Ziggy left the ring/.test(document.getElementById('livewait')?.textContent)),
    'the other one is told',
  );
  await boxLive(two);
  for (const page of [one, two])
    await until(async () => (await fightNow(page))?.phase === 'fight', 'a new fight', 40000);
  assert.equal(await inGame(one, () => !!document.getElementById('livewait')), false);
  assert.deepEqual([...one.problems, ...two.problems], []);
});

test('on a slow line your own punch shows at once, and every punch counts once', async () => {
  const [one, two] = await twoPhones({ slow: true });
  await boxLive(one);
  await boxLive(two);
  for (const page of [one, two])
    await until(async () => (await fightNow(page))?.phase === 'fight', 'the fight is on', 40000);
  const seen = await inGame(two, () => {
    L.g('punch', { h: 'L', type: 'jab' });
    L.g('dodge', { d: 'L' });
    const { f } = window.tvGame.st();
    return { punches: f.acts.filter(act => act.s === 'p2' && act.type === 'jab').length, dodge: f.dodge.p2?.d };
  });
  assert.deepEqual(seen, { punches: 1, dodge: 'L' });
  await two.waitForTimeout(1500);
  const before = (await fightNow(one)).f.thrown.p2;
  for (let i = 0; i < 8; i++) {
    await inGame(two, n => L.g('punch', { h: n % 2 ? 'L' : 'R', type: 'jab' }), i);
    await two.waitForTimeout(260);
  }
  await two.waitForTimeout(2000);
  const host = (await fightNow(one)).f,
    guest = (await fightNow(two)).f,
    jabs = fight => fight.acts.filter(act => act.s === 'p2' && act.type === 'jab').length;
  assert.equal(host.thrown.p2 - before, 8);
  assert.equal(jabs(guest), jabs(host), 'no punch is drawn twice');
  assert.ok(
    guest.acts.every(act => act.type !== 'jab' || act.res),
    'each one got its answer',
  );
  assert.deepEqual([...one.problems, ...two.problems], []);
});

test('the files of a fight that waits for you are fetched ahead, every one of them', async () => {
  const [one] = await twoPhones(),
    fetched = await one.evaluate(async () => {
      window.GamesAhead.fetched.clear();
      await window.GamesAhead.look();
      await window.GamesAhead.hair(); // finds the list of hair styles
      return [...window.GamesAhead.fetched].map(file => new URL(file, location.href).pathname);
    });
  await boxLive(one);
  await until(() => inGame(one, () => !!window.GamePlayers3d?.ready), 'the boxers stand there', 30000);
  const asked = await inGame(one, () =>
    performance.getEntriesByType('resource').map(({ name }) => new URL(name).pathname),
  );
  assert.ok(fetched.length > 60, `${fetched.length} files`);
  const late = asked.filter(
    file => /\.(js|css|glb|json)$/.test(file) && !/\/hair\/|\/wear\//.test(file) && !fetched.includes(file),
  );
  assert.deepEqual([...new Set(late)], []);
});
