// Everyone keeps their own character: while the database is slow, in every kind of game, and after a game against the computer.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const CHARS = 'gn/testroom1234/meta/chars';
const save = (page, chars) =>
  page.evaluate(([path, c]) => window.firebase.firestore().doc(path).set(c), [CHARS, chars]);
const beard = (page, seat) =>
  page.evaluate(s => {
    const c = window.GNCH.get(s);
    return c.c3 && c.c3.beard;
  }, seat);
const MINE = { p1: { c3: { beard: 'full' } }, p2: { c3: { beard: 'goatee' } } };

/* the app opened again on the same phone, with a database that has not sent any character */
async function comeBack() {
  const page = await app.open();
  await save(page, MINE);
  await until(async () => (await beard(page, 'p1')) === 'full', 'the saved character');
  await page.reload();
  await page.waitForFunction(() => window.GolfOnPhone && window.OnePhoneGames && document.querySelector('.tabbar'));
  return page;
}

test('characters are there at once the next time', async () => {
  const page = await comeBack();
  assert.equal(await beard(page, 'p1'), 'full');
  assert.equal(await beard(page, 'p2'), 'goatee');
  assert.deepEqual(page.problems, []);
});

for (const [name, frame, open] of [
  ['Mini Golf', '#g3d iframe', () => window.GolfOnPhone.open()],
  ['Tennis', '#tn3d iframe', () => window.TennisOnPhone.open()],
  ['Tic Tac Toe', '#tv3d iframe', () => window.OnePhoneGames.open('ttt')],
  ['Bowling', '#tv3d iframe', () => window.OnePhoneGames.open('bowl')],
])
  test(name + ' uses my character', async () => {
    const page = await comeBack();
    await page.evaluate(open);
    const inGame = () =>
      page
        .locator(frame)
        .first()
        .contentFrame()
        .locator('body')
        .evaluate(() => window.chars && window.chars.p1 && window.chars.p1.c3 && window.chars.p1.c3.beard)
        .catch(() => null);
    assert.equal(await until(inGame, 'the character in ' + name), 'full');
    // ch3d.js turns the drawn faces into the real character: without it a stranger's face shows
    assert.equal(
      await page
        .locator(frame)
        .first()
        .contentFrame()
        .locator('body')
        .evaluate(() => !!window.C3D),
      true,
    );
  });

test('a game opened before the characters arrive waits for them', async () => {
  const page = await app.open();
  await page.evaluate(() => {
    window.charactersLoaded = 0;
    window.chars = null;
    window.GolfOnPhone.open();
  });
  await page.waitForTimeout(600);
  await save(page, MINE);
  const inGame = () =>
    page
      .locator('#g3d iframe')
      .first()
      .contentFrame()
      .locator('body')
      .evaluate(() => window.chars && window.chars.p1 && window.chars.p1.c3 && window.chars.p1.c3.beard)
      .catch(() => null);
  assert.equal(await until(inGame, 'the character in Mini Golf'), 'full');
});

test('a character that arrives during a game against the computer is not lost', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('ttt', 'med'));
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const b = document.querySelector('#modal [data-act="ttt-start"]');
    if (b) b.click();
  });
  await page.waitForFunction(() => window.LaviNav.at().screen === 'game');
  await save(page, MINE);
  await until(async () => (await beard(page, 'p1')) === 'full', 'the character that arrived');
  assert.notEqual(await beard(page, 'p2'), 'goatee'); // the computer sits there now
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('[data-act=home]')].pop();
    b.click();
  });
  await until(async () => (await beard(page, 'p2')) === 'goatee', 'the other player back in their seat');
});

test('a character whose hair did not load is not kept as a picture, it is drawn when the hair comes', async () => {
  let offline = true,
    asked = 0;
  const page = await app.open({
    ready: page =>
      page.route(/char\/hair\/[^/]*\.glb/, route => {
        asked++;
        return offline ? route.abort() : route.continue();
      }),
  });
  const kept = () => page.evaluate(() => Object.keys(localStorage).filter(key => /^c3d\d+:/.test(key)).length);
  await until(async () => asked > 3, 'the hair asked for more than once');
  assert.equal(await kept(), 0);
  offline = false;
  await until(async () => (await kept()) > 0, 'the pictures, once the hair is there', 40000);
});

test('a team shirt changes the clothes, not what I wear on my head and face', async () => {
  const page = await app.open(),
    worn = { 'w-head': 'w-cap', 'w-face': 'w-glr', 'w-ears': 'w-hoops', 'w-back': 'w-pack', 'w-body': 'w-vars' };
  await save(page, { p1: { c3: { beard: 'full' }, shop: { wear: worn } } });
  await until(async () => (await beard(page, 'p1')) === 'full', 'the saved character');
  await page.evaluate(() => window.OnePhoneGames.open('bowl'));
  const body = page.locator('#tv3d iframe').first().contentFrame().locator('body');
  await until(() => body.evaluate(() => window.GamePlayers3d && !!window.chars?.p1).catch(() => false), 'the game');
  const wearing = kit =>
    body.evaluate(async (_, k) => {
      const G = await window.GamePlayers3d.load(),
        scene = { scene: new G.T.Scene() };
      window.GamePlayers3d.fig(scene, 'p1', 'idle', { kit: k });
      const { L } = window.GamePlayers3d.rec(scene, 'p1').p;
      window.GamePlayers3d.stop?.(scene);
      return [L.top, ...L.wear.map(w => w.id)];
    }, kit);
  assert.deepEqual(await wearing({ shirt: '#2A62E8' }), ['tshirt', 'cap', 'glasses_round', 'hoops']);
  assert.deepEqual(await wearing({ shirt: '#2A62E8', helmet: '#2A62E8' }), ['tshirt', 'glasses_round']);
});

test('a new hair color for the same hair style shows at once', async () => {
  const page = await app.open();
  const colors = await page.evaluate(async () => {
    const G = await window.Models3d(),
      look = hair => ({ c3: { hairstyle: 'midD2', hair } });
    await G.preload(look('copper'));
    const person = G.make(look('copper')),
      color = () => '#' + person.mats['MAT-hair'].color.getHexString(),
      first = color();
    person.setLook(G.look(look('burgundy')));
    const second = color(),
      fresh = G.make(look('burgundy'));
    return { first, second, wanted: '#' + fresh.mats['MAT-hair'].color.getHexString() };
  });
  assert.notEqual(colors.first, colors.second);
  assert.equal(colors.second, colors.wanted);
});

test('from the character maker to the shop: the new look is kept and nothing stands in front', async () => {
  const page = await app.open();
  await save(page, MINE);
  await until(async () => (await beard(page, 'p1')) === 'full', 'the saved character');
  await page.evaluate(() => document.querySelector('[data-act=chars]').click());
  await page.locator('#chx.m3 [data-maker-g=extras]').waitFor();
  await page.evaluate(() => {
    document.querySelector('#chx [data-maker-rand]').click();
    document.querySelector('#chx [data-maker-g=extras]').click();
  });
  await page.evaluate(() => document.querySelector('#chx [data-maker-shop]').click());
  await until(() => page.evaluate(() => !!document.querySelector('.trs-tab')), 'the shop');
  assert.equal(await page.evaluate(() => !!document.querySelector('#chkeep, #chx')), false);
  assert.ok(await page.evaluate(() => window.GNCH.get('p1').c3.hairstyle), 'the new look is saved');
});
