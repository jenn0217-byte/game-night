// Kart Dash on two phones: the first one picks the track, the other joins it; a friend who finished and left stays finished.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

const ROOM = 'gn/testroom1234/',
  GAME = ROOM + 'games/race',
  LIVE = ['p1', 'p2'].flatMap(p => [0, 1, 2].map(i => `${ROOM}live/race_k_${p}_${i}`));
let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const write = (page, at, doc) =>
  page.evaluate(([path, body]) => window.firebase.firestore().doc(path).set(body), [at, doc]);

/* both phones with the same new race on the screen; what one writes is carried to the other */
async function twoPhones(slow = 0) {
  const phones = [];
  for (const me of ['p1', 'p2'])
    phones.push(
      await app.open({
        ready: page =>
          page.addInitScript(player => {
            if (window.top !== window || location.protocol === 'about:') return;
            localStorage.setItem('gn2-me', player);
            localStorage.setItem('gn-welcomed-' + player, '1');
            delete window.RTCPeerConnection;
          }, me),
      }),
    );
  for (const [i, page] of phones.entries())
    await page.exposeFunction('carry', async (at, text) => {
      await new Promise(done => setTimeout(done, slow));
      return phones[1 - i]
        .evaluate(
          ([path, body]) => {
            (window.carried = window.carried || {})[path] = body;
            return window.firebase.firestore().doc(path).set(JSON.parse(body));
          },
          [at, text],
        )
        .catch(() => {});
    });
  const now = Date.now(),
    game = {
      type: 'kart',
      seed: 9,
      res: {},
      turn: 'p1',
      status: 'active',
      winner: null,
      by: 'p1',
      createdAt: now,
      updatedAt: now,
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
            if (text && (window.carried || {})[at] !== text) window.carry(at, text);
          });
    }, LIVE);
    await until(
      () =>
        page.evaluate(() => {
          const live = document.querySelector('[data-act="kart-live"]');
          if (!live) document.querySelector('[data-act="open"][data-id="race"]')?.click();
          return !!live;
        }),
      'the start page',
    );
  }
  return phones;
}
/* the track, who hosts, and if both are off together */
const race = page =>
  page.evaluate(() => {
    const { S } = window.arcadeState() || {},
      net = S?.G?.kl;
    return net && [S.trkId, net.role, net.seed, !!net.goAt];
  });
const tap = (page, place) => page.evaluate(at => document.querySelector(at).click(), place);

test('race live: pick a track, both race on it, finished stays finished', async () => {
  const [one, two] = await twoPhones();
  await tap(one, '[data-act="kart-live"]');
  await one.locator('#kart-races').waitFor();
  await tap(two, '[data-act="kart-live"]'); // both are looking at the tracks
  await two.locator('#kart-races').waitFor();
  await tap(one, '[data-kart-race="live"][data-v="reef"]');
  await until(() => one.evaluate(() => window.arcadeState()?.S?.G?.kl), 'the first phone waits');
  await until(() => two.evaluate(at => window.carried?.[at], LIVE[0]), 'the second phone hears of it');
  await tap(two, '[data-kart-race="live"][data-v="snow"]');
  await until(() => two.evaluate(() => window.arcadeState()?.S?.G?.kl), 'the second phone is in');
  const seen = page =>
    page.evaluate(() => {
      const { S } = window.arcadeState();
      return [S.trkId, S.G.kl.role];
    });
  assert.deepEqual(
    [await seen(one), await seen(two)],
    [
      ['reef', 'host'],
      ['reef', 'guest'],
    ],
  );
  const gone = finished =>
    one.evaluate(fin => {
      const { S } = window.arcadeState(),
        { G } = S,
        friend = G.cpu[6];
      window.requestAnimationFrame = () => 0;
      const news = { kl: 1, seq: 1e6, tot: fin ? G.LEN * 3 + 400 : 9000, v: 0, x: 0, fin, goAt: 1, ev: [] };
      Object.assign(G, { intro: 0, cd: 0 });
      Object.assign(G.kl, { wait: 0, lost: 0, home: 0, goAt: 1, other: {} });
      window.KartLive.inc(S, G, news);
      for (let i = 0; i < 120; i++) window.KartLive.step(S, G, 1 / 60);
      G.pops.length = 0;
      window.KartLive.inc(S, G, { kl: 1, bye: 1, seq: 1e6 + 1 });
      const from = friend.wraps * G.LEN + friend.z;
      for (let i = 0; i < 240; i++) window.ArcadeGames.kart.step(S, 1 / 60);
      return {
        said: JSON.stringify(G.pops).includes('dropped out'),
        drove: friend.wraps * G.LEN + friend.z - from > 2000,
      };
    }, finished);
  assert.deepEqual(await gone({ place: 1, time: 60 }), { said: false, drove: false }, 'finished, then left');
  assert.deepEqual([...one.problems, ...two.problems], []);
});

test('race live: both tap a track before they hear from each other, and still meet in one race', async () => {
  const [one, two] = await twoPhones(1500);
  for (const page of [one, two]) {
    await tap(page, '[data-act="kart-live"]');
    await page.locator('#kart-races').waitFor();
  }
  await Promise.all([
    tap(one, '[data-kart-race="live"][data-v="reef"]'),
    tap(two, '[data-kart-race="live"][data-v="snow"]'),
  ]);
  await until(async () => (await race(one))?.[3] && (await race(two))?.[3], 'both are off', 25000);
  const [host, guest] = [await race(one), await race(two)];
  assert.deepEqual(
    [host.slice(0, 2), guest.slice(0, 2)],
    [
      ['reef', 'host'],
      ['reef', 'guest'],
    ],
  );
  assert.equal(host[2], guest[2], 'the same race');
  assert.deepEqual([...one.problems, ...two.problems], []);
});
