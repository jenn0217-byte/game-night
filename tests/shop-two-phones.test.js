// What a player bought shows on both phones when two people play together.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

const ROOM = 'gn/testroom1234/';
let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const wears = (slot, id, color) => ({
  shop: { own: [id], wear: { [slot]: id }, gcol: color ? { [id]: { c: color } } : {} },
});

/* the app with one game of this kind open; p1 is this phone */
async function openGame(game, p1, p2, options) {
  const page = await app.open(options);
  await page.evaluate(
    docs => Promise.all(Object.entries(docs).map(([at, doc]) => window.firebase.firestore().doc(at).set(doc))),
    {
      [ROOM + 'meta/players']: { names: { p1: 'Nico', p2: 'Ziggy' } },
      [ROOM + 'meta/chars']: { p1, p2 },
      [ROOM + 'games/one']: {
        by: 'p2',
        status: 'active',
        turn: 'p1',
        series: { n: 1, w: { p1: 0, p2: 0 } },
        createdAt: Date.now() - 6e5,
        updatedAt: Date.now() - 5e5,
        ...game,
      },
    },
  );
  await page.locator('#view [data-act=open][data-id=one]').first().waitFor({ state: 'attached' });
  await page.evaluate(() => {
    window.drawn = {};
    const { mallet, bagPaint } = window.GameItems;
    window.GameItems.mallet = (...a) => ((window.drawn[a[5]] = a[4]), mallet(...a));
    window.GameItems.bagPaint = (...a) => ((window.drawn[a[4]] = a[3]), bagPaint(...a));
    document.querySelector('#view [data-act=open][data-id=one]').click();
  });
  return page;
}
const drawn = (page, looks) =>
  until(
    () => page.evaluate(names => names.every(n => window.drawn[n]) && window.drawn, looks),
    'both looks: ' + looks.join(' and '),
  );

test('Sorry! shows the pawns both players bought', async () => {
  const page = await openGame(
    { type: 'race', pawns: { p1: [3, 20, -1, 105], p2: [8, 35, -1, -1] }, card: null },
    wears('g-pawn', 'gi-crown'),
    wears('g-pawn', 'gi-bunny'),
  );
  await until(() => page.evaluate(() => document.querySelectorAll('#view .rpw image').length === 8), 'eight bought pawns');
  assert.deepEqual(page.problems, []);
});

test('Cornhole and Air Hockey show the bags and mallets both players bought', async () => {
  const bags = [
    { k: 'a', p: 'p2', land: [30, 2], rest: [31, 2], res: 'board' },
    { k: 'b', p: 'p1', land: [30, -3], rest: [33, -3], res: 'board' },
  ];
  const corn = await openGame(
    { type: 'cornhole', sc: { p1: 3, p2: 5 }, rd: 2, first: 'p2', lastRd: null, bags },
    wears('g-corn', 'gi-daisy'),
    wears('g-corn', 'gi-heart'),
  );
  await drawn(corn, ['daisy', 'heart']);
  const hockey = await openGame({ type: 'hockey' }, wears('g-mallet', 'gi-neon'), wears('g-mallet', 'gi-donut'));
  await drawn(hockey, ['neon', 'donut']);
  assert.deepEqual([...corn.problems, ...hockey.problems], []);
});

/* games built from page elements: what each of the two bought, and where it has to show */
const TABLES = {
  'Tic Tac Toe': [
    { type: 'ttt', b: 'XO..X...O', x: 'p1', last: 8 },
    ['g-xo', 'gi-xoneon', 'gi-xodots'],
    () => document.querySelectorAll('#view .tm.p1 .xoa').length === 2 && document.querySelectorAll('#view .tm.p2 .xoa').length === 2,
  ],
  Bingo: [
    {
      type: 'bingo',
      pat: 'line',
      cards: { p1: [...Array(25).keys()].map(i => (i === 12 ? 0 : i + 1)), p2: [...Array(25).keys()] },
      deck: [1, 2, 3, 30],
      balls: [1, 2, 3],
      dp1: '0,1,12',
      dp2: '',
    },
    ['g-stamp', 'gi-stpaw', 'gi-stheart'],
    () => document.querySelectorAll('#view .bgsq i.dab.stmp-paw').length > 0,
  ],
  'Slides and Ladders': [
    { type: 'slides', pos: { p1: 12, p2: 45 }, lay: 1 },
    ['g-board', 'gi-bdcat', 'gi-bdrobot'],
    () => [...document.querySelectorAll('#view .slpw .lookpawn')].filter(i => i.src.startsWith('data:image/png')).length === 2,
  ],
  'Go Fish': [
    {
      type: 'fish',
      hands: { p1: ['2S', '3H'], p2: ['4S', '5H'] },
      deck: ['6S', '7S', '8S'],
      books: { p1: [], p2: [] },
      last: null,
    },
    ['g-card', 'gi-cdpaw', 'gi-cdgalaxy'],
    () => {
      const back = at => getComputedStyle(document.querySelector('#view ' + at)).backgroundImage.slice(0, 30);
      const all = ['.fpond .fback', '.ofan .fback'].map(at => getComputedStyle(document.querySelector('#view ' + at)).backgroundImage);
      return back('.fpond .fback').includes('data:image/png') && all[0] !== all[1];
    },
  ],
};
for (const [name, [game, [slot, mine, theirs], shows]] of Object.entries(TABLES))
  test(`${name} shows what both players bought`, async () => {
    const page = await openGame(game, wears(slot, mine), wears(slot, theirs));
    await until(() => page.evaluate(shows).catch(() => false), 'the bought looks in ' + name);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  });

test('two players who pick the same color can still be told apart', async () => {
  const page = await openGame(
    { type: 'hockey' },
    wears('g-mallet', 'gi-neon', '#9B6BFF'),
    wears('g-mallet', 'gi-donut', '#9B6BFF'),
  );
  const colors = await drawn(page, ['neon', 'donut']);
  assert.notEqual(colors.neon, colors.donut);
});

test('in a live Kart race your friend drives the ride they bought, as their own character', async () => {
  const page = await openGame({ type: 'kart' }, wears('g-kart', 'gk-car'), {
    c3: { hair: 'brown' },
    ...wears('g-kart', 'gk-hotdog', '#2DBE7E'),
  });
  await page.locator('#view [data-act=kart-live]').first().waitFor({ state: 'attached' });
  await page.evaluate(
    at => {
      // the other phone: joins, then drives just ahead of this one
      const db = window.firebase.firestore();
      let seq = 0;
      setInterval(() => {
        const mine = [0, 1, 2].map(i => window.__db[`${at}live/one_k_p1_${i}`]).filter(Boolean);
        const last = mine.sort((a, b) => b.seq - a.seq)[0];
        if (!last) return;
        const packet = { ...last, host: 0, cpu: [], seq: ++seq, at: Date.now(), tot: last.tot + 900, x: 0.3, ev: [] };
        db.doc(`${at}live/one_k_p2_${seq % 3}`).set(packet);
      }, 250);
      document.querySelector('#view [data-act=kart-live]').click();
    },
    ROOM,
  );
  await page.locator('[data-kart-race=live][data-v=sunny]').waitFor({ state: 'attached' });
  await page.evaluate(() => document.querySelector('[data-kart-race=live][data-v=sunny]').click());
  const friend = await until(
    () =>
      page.evaluate(() => {
        const rig = [...(window.Kart3D?.RIG || [])].find(([id]) => /^c\d+r/.test(id))?.[1];
        return rig && rig.veh && { ride: rig.vk, color: rig.col, looks: rig.want };
      }),
    'the kart of the friend',
    40000,
  );
  assert.equal(friend.ride, 'hotdog');
  assert.equal(friend.color, '#2DBE7E');
  assert.equal(friend.looks.shop.wear['g-kart'], 'gk-hotdog');
  assert.deepEqual(page.problems, []);
});
