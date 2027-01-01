// The page after your run while the other person has not played yet: a text to them, or back to the games.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

const ROOM = 'gn/testroom1234/';
let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const buttons = page => page.locator('#view .arcsc .tfoot .btn').allInnerTexts();

async function waiting(extra) {
  const page = await app.open();
  await page.evaluate(
    docs => Promise.all(Object.entries(docs).map(([at, doc]) => window.firebase.firestore().doc(at).set(doc))),
    {
      [ROOM + 'meta/players']: { names: { p1: 'Nico', p2: 'Ziggy' } },
      [ROOM + 'games/one']: {
        type: 'snake',
        by: 'p1',
        turn: 'p2',
        seed: 5,
        res: { p1: { score: 37 } },
        status: 'active',
        createdAt: Date.now() - 6e5,
        updatedAt: Date.now() - 5e5,
        ...extra,
      },
    },
  );
  await page.locator('#view [data-act=open][data-id=one]').first().waitFor();
  await page.evaluate(() => document.querySelector('#view [data-act=open][data-id=one]').click());
  await page.locator('#view .arcsc.waiting').waitFor();
  return page;
}

test('waiting for a person: text them, or go back to the games', async () => {
  const page = await waiting();
  assert.deepEqual(await buttons(page), ['Text Ziggy', 'Back to games']);
  await page.evaluate(() => document.querySelector('#view .tfoot [data-act=home]').click());
  await page.locator('.tabbar').waitFor();
});

test('waiting for the computer: nobody to text', async () => {
  assert.deepEqual(await buttons(await waiting({ bot: { seat: 'p2', lvl: 'med' } })), []);
});
