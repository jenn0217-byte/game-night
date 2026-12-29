'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

const where = page =>
  page.evaluate(() => {
    const a = window.LaviNav.at();
    return document.body.classList.contains('menu-shop')
      ? 'shop'
      : a.modal
        ? 'sheet'
        : a.screen === 'home'
          ? a.tab
          : a.screen;
  });
const reach = (page, place) => until(async () => (await where(page)) === place, place);
const tab = (page, name) => page.locator(`[data-act=tab][data-t=${name}]:visible`).last().click();
const settled = page => page.waitForTimeout(700); // the history follows a tap after a moment
const back = async page => {
  await settled(page);
  await page.evaluate(() => history.back());
};

test('Back closes one step at a time and never leaves the app from inside', async () => {
  const page = await app.open();
  await tab(page, 'new');
  await reach(page, 'new');
  await page.locator('.t3:visible').first().click();
  await reach(page, 'sheet');
  await back(page);
  await reach(page, 'new');
  await back(page);
  await reach(page, 'play');
  await page.locator('[data-gnshop]:visible').first().click();
  await reach(page, 'shop');
  await back(page);
  await reach(page, 'play');
  assert.deepEqual(page.problems, []);
});

test('Back leaves a full screen game', async () => {
  const page = await app.open();
  await page.evaluate(() => window.OnePhoneGames.open('ttt'));
  await page.waitForSelector('#tv3d iframe');
  await settled(page);
  await page.evaluate(() => history.back());
  await page.waitForSelector('#tv3d', { state: 'detached' });
  await reach(page, 'play');
});

test('search finds a game in spite of a typing mistake', async () => {
  const page = await app.open();
  await tab(page, 'new');
  for (const [typed, title] of [
    ['conect 4', 'Connect 4'],
    ['bowlng', 'Bowling'],
    ['manacala', 'Mancala'],
    ['hangmna', 'Hangman'],
    ['wordsearch', 'Word Search'],
  ]) {
    await page.fill('#hsearch', typed);
    await until(
      async () =>
        (await page
          .locator('.t3 b:visible')
          .first()
          .textContent()
          .catch(() => '')) === title,
      `${typed} finds ${title}`,
    );
  }
  await page.fill('#hsearch', 'zzzzzz');
  await until(async () => (await page.locator('.t3:visible').count()) === 0, 'nothing for zzzzzz');
});

test('a beard can be picked and is saved', async () => {
  const page = await app.open();
  await page.locator('[data-act=chars]:visible').last().click();
  await page.getByRole('tab', { name: 'Face' }).click();
  await page.getByRole('tab', { name: 'Beard' }).click();
  await page.locator('[data-maker-k=beard][data-maker-v=full]').click();
  await page.locator('button:has-text("All done!"):visible').last().click();
  await until(
    () =>
      page.evaluate(() =>
        Object.entries(window.__db).some(
          ([path, d]) => path.endsWith('meta/chars') && d.p1 && d.p1.c3 && d.p1.c3.beard === 'full',
        ),
      ),
    'the saved beard',
  );
  assert.deepEqual(page.problems, []);
});

test('a one-phone game is still there after a refresh, and forgotten after leaving it', async () => {
  const page = await app.open();
  const running = () =>
    page
      .locator('#tv3d iframe')
      .first()
      .contentFrame()
      .locator('body')
      .evaluate(() => window.tvGame && window.tvGame.st() && { id: window.tvGame.st().gid, kept: !!window.tvGame.kept })
      .catch(() => null);
  await page.evaluate(() => window.OnePhoneGames.open('ttt'));
  const first = await until(running, 'the game');
  await page.waitForTimeout(1500);
  await page.reload();
  const again = await until(running, 'the same game', 25000);
  assert.deepEqual(again, { id: first.id, kept: true });
  await page.evaluate(() => window.OnePhoneGames.close());
  await until(() => page.evaluate(() => !localStorage.getItem('lavi-keep')), 'the game is forgotten');
});

test('the small Shop tag beside the coins follows the Colours setting', async () => {
  const page = await app.open();
  const [pink, blue, right] = await page.evaluate(() => {
    const element = document.createElement('span');
    element.className = 'gnw-chip';
    element.dataset.gnshop = '1';
    document.body.append(element);
    const tag = () => getComputedStyle(element, '::after').backgroundColor.replace(/ /g, '');
    const { LaviColors } = window;
    LaviColors.set('pink');
    const before = tag();
    LaviColors.set('blue');
    const after = tag();
    LaviColors.set('pink');
    element.remove();
    return [before, after, LaviColors.color(before, 'blue').replace(/ /g, '')];
  });
  assert.equal(pink, 'rgb(255,122,182)');
  assert.equal(blue, right);
  assert.notEqual(blue, pink);
});

test('the Colours setting reaches the whole Lavi Games look, and dark pages stay dark', async () => {
  const page = await app.open();
  const seen = await page.evaluate(() => {
    const element = document.createElement('div');
    element.className = 'trs-stage';
    document.body.append(element);
    const look = () => getComputedStyle(element).backgroundImage;
    const root = document.documentElement,
      { LaviColors } = window;
    root.classList.remove('dark');
    const pink = look();
    LaviColors.set('blue');
    const blue = look();
    root.classList.add('dark');
    const darkBlue = look();
    LaviColors.set('pink');
    const darkPink = look();
    root.classList.remove('dark');
    const back = look();
    element.remove();
    return {
      turned: blue !== pink,
      right: blue.replace(/ /g, '') === LaviColors.color(pink, 'blue').replace(/ /g, ''),
      back: back === pink,
      darkBlue,
      darkPink,
    };
  });
  assert.deepEqual([seen.turned, seen.right, seen.back], [true, true, true]);
  assert.equal(seen.darkBlue, seen.darkPink, 'the dark stage keeps its dark colours');
  await page.context().close();
});

test('the win card fits a phone held sideways, and a late picture never doubles the winner', async () => {
  const page = await app.open();
  await page.setViewportSize({ width: 667, height: 320 });
  const seen = await page.evaluate(() => {
    const card = document.createElement('div');
    card.className = 'chres';
    const person = '<div class="wkdn"><svg viewBox="0 0 100 200"></svg><span>Nico</span></div>';
    card.innerHTML = `<div class="chrescard"><b class="chrescap win">You won!</b><small class="chresline">You 8,448 · Biscuit 8,120</small><div class="chrespair">${person}${person}</div><div class="chresbtns"><button class="btn">Play again</button><button class="btn ghost">Close</button></div></div>`;
    document.body.append(card);
    const inside = [...card.querySelectorAll('b, small, button, span')].every(e => {
      const box = e.getBoundingClientRect();
      return box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth;
    });
    const still = getComputedStyle(card.querySelector('svg')).visibility;
    card.remove();
    return { inside, still };
  });
  assert.deepEqual(seen, { inside: true, still: 'hidden' });
  await page.context().close();
});

test('a tennis match and a sled race wait for a tap after a refresh', async () => {
  const page = await app.open();
  for (const [open, host] of [
    ['TennisOnPhone.open()', '#tn3d'],
    ["OnePhoneGames.open('sled')", '#tv3d'],
  ]) {
    const inside = work =>
      page
        .locator(`${host} iframe`)
        .first()
        .contentFrame()
        .locator('body')
        .evaluate(work)
        .catch(() => null);
    const seen = () =>
      inside(() => {
        const s = (window.Tennis3D || window.tvGame).st();
        return s && !/setup|ready|intro/.test(s.phase) && { id: s.gid, phase: s.phase };
      });
    await page.evaluate(open);
    await until(
      () =>
        inside(() => {
          const go = document.querySelector('[data-t3=go]');
          if (go) go.click();
          return !!(window.Tennis3D || window.tvGame).st();
        }),
      'the game',
    );
    const first = await until(seen, 'play', 25000);
    await page.reload();
    const again = await until(seen, 'the same game', 25000);
    assert.equal(again.id, first.id);
    const time = () => inside(() => Date.now());
    const [a] = [await until(time, 'its clock'), await page.waitForTimeout(600)];
    assert.equal(await time(), a, 'the clock stands still behind the card');
    await inside(() => document.querySelector('#t3xh button').click());
    await until(async () => (await time()) > a, 'the clock goes on');
    await page.evaluate(() => {
      window.TennisOnPhone.close();
      window.OnePhoneGames.close();
    });
  }
});

test('the winner does the win move they picked in the shop', async () => {
  for (const [picked, clip] of [
    ['gm-moon', 'moonwalk'],
    ['gm-spin', 'spin'],
    ['', undefined],
  ]) {
    const page = await app.open({ paint: true });
    // the 3D characters load first: that can take a busy test machine longer than any card stays open
    await page.evaluate(async () => {
      const G = await window.Models3d();
      await G.preload({ c3: G.look(window.CupPongLink.CH.get('p1') || {}) });
    });
    // timed inside the page, because a slow test machine answers late
    const dance = await page.evaluate(
      id =>
        new Promise((done, fail) => {
          let from, move;
          new MutationObserver((changes, watch) => {
            const c = document.querySelector('.chres canvas.wkwd');
            if (c && !from) [from, move] = [performance.now(), c.dataset.move];
            if (!c && from) {
              watch.disconnect();
              done({ move, ms: performance.now() - from });
            }
          }).observe(document.body, { childList: true, subtree: true });
          setTimeout(() => fail(new Error(from ? 'the card never closed' : 'no dance on the card')), 90000);
          const { CH } = window.CupPongLink;
          window.chars = { p1: { ...CH.get('p1'), shop: { wear: { 'g-win': id } } } };
          CH.resultMoment({
            id: 'win-' + id,
            type: 'kart',
            status: 'done',
            winner: 'p1',
            updatedAt: Date.now(),
            res: { p1: { score: 9 }, p2: { score: 5 } },
          });
        }),
      picked,
    );
    assert.equal(dance.move, clip);
    assert.ok(dance.ms > 3500, 'the card stays open long enough to see the dance: ' + dance.ms);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
});

test('a picture that a game wants to draw does not wait for the pictures of the other games', async () => {
  const page = await app.open();
  const names = ['bg_tennis', 'bg_boxing'];
  assert.ok(await page.evaluate(names => names.every(name => gamePicture(name).waitingAddress), names));
  assert.equal(await page.evaluate(() => picturesReady('tennis')), false);
  await page.waitForFunction(() => gamePicture('bg_tennis').naturalWidth > 0);
  assert.ok(await page.evaluate(() => picturesReady('tennis')));
  assert.ok(await page.evaluate(() => gamePicture('bg_boxing').waitingAddress), 'the others still wait');
});
