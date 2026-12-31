// Every game that runs on one phone: it opens, takes some taps without an error, and is still there after a refresh.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert'),
  fs = require('fs'),
  path = require('path');
const { start } = require('./helpers/app');

const RULES = path.join(__dirname, '../tv3d/srv');
const ONLY = (process.env.GAMES || '').split(',').filter(Boolean); // GAMES=tvbowl,tvgin npm test: just these
const GAMES = fs
  .readdirSync(RULES)
  .map(f => f.replace('.js', ''))
  .filter(k => !/bots$/i.test(k) && (!ONLY.length || ONLY.includes(k)));

const LANES = 3; // browsers side by side
let apps;
before(async () => {
  apps = await Promise.all(Array.from({ length: LANES }, start));
});
after(() => Promise.all(apps.map(app => app.close())));

/* taps whatever can be tapped, Start first, and drags up as in the throwing games */
async function playABit(page, taps) {
  for (let i = 0; i < taps; i++) {
    await page.evaluate(n => {
      const all = [...document.querySelectorAll('#gm button, #gm [data-a], #t3qs')].filter(
        b => b.offsetWidth && !b.disabled,
      );
      const pick = all.find(b => /go$/.test(b.dataset.a || '')) || all[(n * 7) % all.length];
      if (pick) pick.click();
    }, i);
    await page.mouse.move(195, 740);
    await page.mouse.down();
    await page.mouse.move(205, 560, { steps: 3 });
    await page.mouse.up();
    await page.waitForTimeout(150);
  }
}
const ready = page => page.waitForFunction(() => window.tvGame && window.tvGame.st());

test('one-phone games', { concurrency: LANES }, async t => {
  const waiting = [...GAMES];
  await Promise.all(
    apps.map(async app => {
      for (let key; (key = waiting.shift());) await t.test(key, () => check(app, key));
    }),
  );
});

test('a tap where a swipe is needed says what to do', { skip: ONLY.length && !ONLY.includes('tvbowl') }, async () => {
  const page = await apps[0].game('tvbowl');
  await ready(page);
  await page.click('[data-a="go"], #gm button.pink');
  const pad = page.locator('.bwpad');
  await pad.waitFor();
  await pad.click();
  await page.waitForSelector('body > .toast:has-text("swipe up")');
  await page.context().close();
});

test('a gentle and a quick thumb both throw well', { skip: ONLY.length && !ONLY.includes('tvskee') }, async () => {
  const page = await apps[0].game('tvskee');
  await ready(page);
  const speeds = await page.evaluate(() => {
    /* a flick of `way` px in `ms`, then the thumb rests before it lets go */
    const flick = (way, ms) => {
        const points = Array.from({ length: 11 }, (_, i) => ({ x: 200, y: 700 - (way * i) / 10, t: (ms * i) / 10 }));
        return SwingKit.readFlick([...points, { x: 200, y: 701 - way, t: ms + 120 }]).speed;
      },
      person = (way, ms) => {
        localStorage.removeItem('gn-flicks');
        return Array.from({ length: 8 }, () => flick(way, ms)).pop();
      };
    return { gentle: person(110, 120), quick: person(260, 90), tooShort: SwingKit.readFlick([{ x: 0, y: 9, t: 0 }, { x: 0, y: 1, t: 50 }]) };
  });
  for (const who of ['gentle', 'quick'])
    assert.ok(speeds[who] > 0.42 && speeds[who] < 0.8, `${who} thumb: ${speeds[who]} should be a medium throw`);
  assert.equal(speeds.tooShort, null);
  await page.context().close();
});

test(
  'Super Tic Tac Toe: the map of all nine boards stays on the page',
  { skip: ONLY.length && !ONLY.includes('tvuttt') },
  async () => {
    const page = await apps[0].game('tvuttt');
    for (const [width, height] of [
      [375, 553],
      [375, 667],
      [430, 745],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto('about:blank');
      await page.goto(apps[0].gameUrl('tvuttt'));
      await ready(page);
      while (!(await page.$('#gm .uttray.mini'))) {
        await page.evaluate(() => document.querySelector('#gm .uttray button[data-a]')?.click());
        await page.waitForTimeout(300);
      }
      const [right, bottom] = await page.evaluate(() => {
        const map = document.querySelector('#gm .uttray.mini').getBoundingClientRect();
        return [map.right, map.bottom];
      });
      assert.ok(right <= width && bottom <= height, `${width}x${height}: the map ends at ${right}, ${bottom}`);
    }
    await page.context().close();
  },
);

test(
  'a picture drawn between two moves does not send anyone to "your phone"',
  { skip: ONLY.length && !ONLY.includes('tvsorry') },
  async () => {
    const page = await apps[0].game('tvsorry');
    await ready(page);
    const words = await page.evaluate(async () => {
      const line = document.createElement('p');
      line.textContent = 'Draw a card on your phone';
      document.getElementById('tvstage').append(line);
      await Promise.resolve();
      return line.textContent;
    });
    assert.equal(words, 'Draw a card');
    await page.context().close();
  },
);

async function check(app, key) {
  const page = await app.game(key);
  await ready(page);
  await playABit(page, 10);
  const over = await page.evaluate(() => !!window.tvGame.st().over);
  if (!over) {
    await page.evaluate(() => document.getElementById('t3x').click());
    assert.ok(await page.evaluate(() => !!document.querySelector('#t3xs [data-t3x="how"]')), 'no rules behind the X');
    await page.evaluate(() => document.querySelector('#t3xs [data-t3x="stay"]').click());
  }
  await page.goto('about:blank');
  await page.goto(app.gameUrl(key, true));
  await ready(page);
  if (!over) assert.ok(await page.evaluate(() => window.tvGame.kept), 'the game was lost in the refresh');
  assert.deepEqual(page.problems, []);
  await page.context().close();
}

test('Clue has a picture for every person and weapon', { skip: ONLY.length && !ONLY.includes('tvclue') }, () => {
  const cards = path.join(__dirname, '../tv3d/art/clue3d/cards');
  for (const kind of 'sw') for (let i = 0; i < 6; i++) assert.ok(fs.existsSync(path.join(cards, `${kind}${i}.jpg`)), `${kind}${i}.jpg`);
});
