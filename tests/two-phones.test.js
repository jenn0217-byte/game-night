// A move is never lost: the connection drops, the app is closed or opened without internet, and it still arrives, once.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until, onServer } = require('./helpers/app');

const ROOM = 'gn/testroom1234/',
  GAME = ROOM + 'games/one';
const names = { [ROOM + 'meta/players']: { names: { p1: 'Nico', p2: 'Ziggy' } } };
const game = {
  type: 'ttt',
  by: 'p2',
  b: '....O....',
  x: 'p1',
  turn: 'p1',
  series: { n: 1, w: { p1: 0, p2: 0 } },
  status: 'active',
  createdAt: Date.now() - 6e5,
  updatedAt: Date.now() - 5e5,
};

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const inRoom = page => page.evaluate(at => (window.__db && window.__db[at]) || {}, GAME); // empty while the page still opens
const kept = page => page.evaluate(() => JSON.parse(localStorage.getItem('gn-outbox') || '{}'));
const square = (page, i) => page.locator(`#view [data-act=ttt-go][data-i="${i}"]`);

/* the app with one game of tic tac toe where it is this phone's turn */
async function openApp() {
  const page = await app.open();
  await page.evaluate(
    docs => Promise.all(Object.entries(docs).map(([at, doc]) => window.firebase.firestore().doc(at).set(doc))),
    { [GAME]: game, ...names },
  );
  await page.locator('#view [data-act=open][data-id=one]').first().waitFor();
  // the games of last time are kept a moment later
  await page.evaluate(async () => {
    for (;;) {
      const list = await (await caches.open('gn-last')).match('last-games/testroom1234');
      if (list && (await list.json()).length === 1) return;
      await new Promise(done => setTimeout(done, 100));
    }
  });
  return page;
}

async function play(page, i) {
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=one]').click());
  await page.waitForFunction(() => document.body.classList.contains('ingame'));
  await square(page, i).waitFor();
  await page.evaluate(n => document.querySelector(`#view [data-act=ttt-go][data-i="${n}"]`).click(), i);
}

/* the same phone opens the app again, with this in the shared room, or without internet.
   It opens on the menu, or right in the game that was open last. */
async function openAgain(page, room) {
  await onServer(page, room && { ...names, ...room });
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => window.LaviNav && document.querySelector('.tabbar, body.ingame'));
}

test('a move made while the connection was gone arrives when the app is opened again', async () => {
  const page = await openApp();
  await page.evaluate(() => (window.connectionLost = true));
  await play(page, 0);
  await until(async () => (await kept(page))['testroom1234/one'], 'the move is noted on this phone');
  assert.equal((await inRoom(page)).b, '....O....', 'it did not reach the room');

  await openAgain(page, { [GAME]: game });
  await until(async () => (await inRoom(page)).turn === 'p2', 'the move is in the room');
  assert.equal((await inRoom(page)).b, 'X...O....');
  await until(async () => !Object.keys(await kept(page)).length, 'nothing is left to send');
  assert.deepEqual(page.problems, []);
});

test('a move left behind goes out also when the first try to send it falls into a dead connection', async () => {
  const page = await openApp();
  await page.clock.install();
  await openAgain(page, { [GAME]: game });
  await square(page, 0).or(page.locator('#view [data-act=open][data-id=one]')).first().waitFor();
  await page.evaluate(() => {
    window.deadTries = 1;
    window.GameOutbox.forLater('one', 'up', { probe: 'x' });
  });
  for (let second = 0; second < 40; second += 2) await page.clock.fastForward(2000);
  await until(() => page.evaluate(at => window.__db[at].probe === 'x', GAME), 'the second try brings it');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('gn-outbox') || '{}')), {});
});

test('a move that did arrive is not made again over what the other player did since', async () => {
  const page = await openApp();
  await page.evaluate(() => (window.connectionLost = true));
  await play(page, 0);
  const note = await until(async () => (await kept(page))['testroom1234/one'], 'the move is noted on this phone');

  const since = { ...game, b: 'X.O.O....', turn: 'p1', sent: { p1: note.moves[note.moves.length - 1].at, p2: 1 } };
  await openAgain(page, { [GAME]: since });
  await until(async () => !Object.keys(await kept(page)).length, 'nothing is left to send');
  await page.waitForTimeout(300);
  assert.equal((await inRoom(page)).b, 'X.O.O....');
  assert.equal((await inRoom(page)).turn, 'p1');
  assert.deepEqual(page.problems, []);
});

test('opened without internet the games are there, and a move made then arrives later', async () => {
  const page = await openApp();
  await openAgain(page, null);
  await page.locator('#view [data-act=open][data-id=one]').first().waitFor();
  await until(
    async () => {
      await play(page, 0).catch(() => {});
      return (await kept(page))['testroom1234/one'];
    },
    'the move is noted on this phone',
    40000,
  );

  await openAgain(page, { [GAME]: game });
  await until(async () => (await inRoom(page)).b === 'X...O....', 'the move is in the room');
  assert.deepEqual(page.problems, []);
});

test('a live match goes on with the same score after the app was closed, and ends when the other phone is gone', async () => {
  const page = await app.open();
  const match = { ...game, type: 'hockey', ah: { in: { p1: 1, p2: 1 } } };
  await page.evaluate(() => {
    localStorage.setItem('gn-live', '{"one":{"taken":3}}');
    localStorage.setItem('gn-rules-hockey', '1');
  });
  await openAgain(page, { [GAME]: match });
  await page.locator('#view [data-act=open][data-id=one]').first().waitFor();
  // the other phone: it lost 7 points; the two clocks are 20 seconds apart
  await page.evaluate(at => {
    window.clockOffset = 20000;
    let n = 0;
    setInterval(() => {
      const state = { n: ++n, mx: 50, my: 20, pk: null, taken: 7, rd: 1, sid: 5, at: Date.now() + 20000 };
      window.firebase.firestore().doc(at).set(state);
    }, 300);
  }, ROOM + 'live/one_p2');
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=one]').click());
  const mine = await until(
    () => page.evaluate(at => window.__db[at], ROOM + 'live/one_p1'),
    'this phone tells its score',
  );
  assert.equal(mine.taken, 3);
  const end = await until(
    async () => {
      const now = await inRoom(page);
      return now.status === 'done' && now;
    },
    'the match is over',
    40000,
  );
  assert.equal(end.winner, 'p1');
  assert.deepEqual(end.ah.score, { p1: 7, p2: 3 });
  assert.deepEqual(page.problems, []);
});

test('the line of a live match: only the newest waits, the last word keeps the result, taps count again after a return', async () => {
  const page = await app.open();
  const got = await page.evaluate(async () => {
    const { LiveLink } = window,
      sent = [],
      open = [];
    const slow = how => body => {
      sent.push([how, body.n]);
      return new Promise(done => open.push(done));
    };
    const line = LiveLink.doc({ set: slow('set'), update: slow('update') });
    for (let n = 1; n <= 20; n++) line.set({ n });
    const first = sent.length;
    open[0]();
    await new Promise(done => setTimeout(done));
    line.bye({ bye: 1 });

    const net = LiveLink.start('host');
    LiveLink.meet(net, { sid: 1 }, [{ n: 4 }]); // this phone was opened again: tap 4 was already played
    const reopened = net.seen;
    LiveLink.meet(net, { sid: 1 }, [{ n: 5 }]);
    const same = net.seen;
    LiveLink.meet(net, { sid: 2 }, [{ n: 1 }]); // the other phone was opened again and starts from 1
    return { first, newest: sent[first], last: sent.at(-1)[0], reopened, same, returned: net.seen };
  });
  assert.deepEqual(got, { first: 4, newest: ['set', 20], last: 'update', reopened: 4, same: 4, returned: 0 });
  assert.deepEqual(page.problems, []);
});

/* both pressed "Play again" and this phone got no answer, so it started a game of its own */
test('two new games after "Play again" become one, unless the second is being played', async () => {
  const again = (by, more) => ({ ...game, by, b: '.........', rematchOf: 'one', ...more }),
    second = ROOM + 'games/onerp1x',
    add = (page, docs) =>
      page.evaluate(
        all => Promise.all(Object.entries(all).map(([at, doc]) => window.firebase.firestore().doc(at).set(doc))),
        docs,
      );
  const start = async twinOf => {
    const page = await openApp();
    await add(page, { [GAME]: { ...game, status: 'done', winner: 'p1' }, [second]: again('p1', { twinOf }) });
    const card = page.locator('#view [data-act=open][data-id=onerp1x]').first();
    await card.waitFor({ state: 'attached' });
    await card.evaluate(button => button.click());
    await page.waitForFunction(
      () => window.LaviNav.at().id === 'onerp1x' || document.body.classList.contains('ingame'),
    );
    await add(page, { [ROOM + 'games/oner']: again('p2') });
    return page;
  };
  const page = await start('oner');
  await until(() => page.evaluate(at => (window.__db[at].arch || {}).p2, second), 'the second game goes away');
  assert.equal(await page.evaluate(at => window.__db[at].rematchId, GAME), 'oner');
  await until(() => page.evaluate(() => window.RoomPresence.dbg().id === 'oner'), 'this phone opens the first one');
  assert.deepEqual(page.problems, []);

  const played = await start(null);
  await played.waitForTimeout(600);
  assert.equal(await played.evaluate(at => window.__db[at].arch, second), undefined);
  assert.equal(await played.evaluate(() => window.RoomPresence.dbg().id), 'onerp1x');
});

test('both start the same game at the same moment: the later one goes over, unless they have moved', async () => {
  const at = Date.now(),
    fresh = (by, when, more) => ({
      ...game,
      by,
      b: '.........',
      turn: by,
      x: by,
      createdAt: when,
      updatedAt: when,
      ...more,
    }),
    mine = ROOM + 'games/mine',
    theirs = ROOM + 'games/theirs';
  const start = async (docs, id) => {
    const page = await openApp();
    const add = all =>
      page.evaluate(
        all => Promise.all(Object.entries(all).map(([at, doc]) => window.firebase.firestore().doc(at).set(doc))),
        all,
      );
    await add({ [mine]: docs[0] });
    const card = page.locator('#view [data-act=open][data-id=mine]').first();
    await card.waitFor({ state: 'attached' });
    await card.evaluate(button => button.click());
    await page.waitForFunction(() => window.RoomPresence.dbg().id === 'mine');
    await add({ [theirs]: docs[1] });
    if (id === 'theirs')
      await until(() => page.evaluate(() => window.RoomPresence.dbg().id === 'theirs'), 'it goes over');
    else await page.waitForTimeout(700);
    assert.equal(await page.evaluate(() => window.RoomPresence.dbg().id), id);
    assert.deepEqual(page.problems, []);
    return page.evaluate(path => window.__db[path], mine);
  };
  const left = await start([fresh('p1', at), fresh('p2', at - 900)], 'theirs');
  assert.deepEqual([left.arch, left.movedTo], [{ p1: true, p2: true }, 'theirs']);
  assert.equal((await start([fresh('p1', at), fresh('p2', at + 900)], 'mine')).arch, undefined, 'the first one stays');
  assert.equal((await start([fresh('p1', at, { updatedAt: at + 50 }), fresh('p2', at - 900)], 'mine')).arch, undefined);
  assert.equal((await start([fresh('p1', at), fresh('p2', at - 60000)], 'mine')).arch, undefined, 'not a minute apart');
});

test('without an answer every try to connect again gets more time than the one before', async () => {
  const page = await openApp();
  await page.clock.install();
  await openAgain(page, { [GAME]: game });
  await square(page, 0).or(page.locator('#view [data-act=open][data-id=one]')).first().waitFor();
  await page.evaluate(() => (window.connectionLost = true));
  await play(page, 0);
  await page.evaluate(() => (window.redials = []));
  for (let second = 0; second < 150; second += 2) await page.clock.fastForward(2000);
  const redials = await page.evaluate(() => window.redials),
    gaps = redials.slice(1).map((at, i) => Math.round((at - redials[i]) / 1000));
  assert.ok(gaps.length >= 3, `it keeps trying: ${gaps}`);
  assert.ok(gaps[1] >= 22 && gaps[2] >= 45, `more time each time: ${gaps}`);
  assert.ok(Math.max(...gaps) <= 64, `never more than about a minute: ${gaps}`);
});

test('a match on two phones opens also when the room does not answer', async () => {
  const page = await openApp();
  await openAgain(page, { [GAME]: { ...game, type: 'diner', b: null } });
  const together = page.locator('#view [data-act=diner-co]').first();
  await page.locator('#view [data-act=open][data-id=one]').or(together).first().waitFor();
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=one]')?.click());
  await together.waitFor();
  await page.evaluate(() => {
    window.connectionLost = true;
    document.querySelector('#view [data-act=diner-co]').click();
  });
  await page.locator('#view [data-act=diner-go]').first().waitFor({ timeout: 8000 });
  assert.deepEqual(page.problems, []);
});

test('Diner Rush: a new phone gets its stars back from the room, and the other player keeps theirs', async () => {
  const page = await openApp(),
    stars = n => ({
      solo: { u: n, s: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, 3])), b: {} },
      coins: n,
    });
  await openAgain(page, {
    [GAME]: { ...game, type: 'diner', b: null },
    [ROOM + 'meta/diner']: { p1: stars(4), p2: stars(7) },
  });
  const alone = page.locator('#view [data-act=diner-solo]').first();
  await page.locator('#view [data-act=open][data-id=one]').or(alone).first().waitFor();
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=one]')?.click());
  await alone.waitFor();
  await page.evaluate(() => document.querySelector('#view [data-act=diner-solo]').click());
  const own = () => page.evaluate(() => JSON.parse(localStorage.getItem('gn-diner-prog') || '{}'));
  await until(async () => (await own()).solo?.u === 4, 'the stars are back on this phone');
  await page.waitForTimeout(2500);
  const room = await page.evaluate(at => window.__db[at], ROOM + 'meta/diner');
  assert.equal(room.p1.solo.u, 4);
  assert.equal(room.p2.solo.u, 7);
  assert.deepEqual(page.problems, []);
});
