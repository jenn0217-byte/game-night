// On a computer the quick arcade games are played with the keyboard as well.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* key pressed, what must have changed in the run (told from the run before and after) */
const GAMES = {
  snake: ['ArrowUp', s => !!s.go, 0],
  roadhop: ['Space', s => s.score + '/' + JSON.stringify(s.p), 0],
  stack: ['Space', s => s.b.length + '/' + s.over, 0],
  hopper: ['ArrowRight', s => s.tx > 50, 200],
  bubble: ['ArrowLeft', s => !!s.aim && s.aim.x < 49.9, 300],
  pinball: ['Space', s => !s.wait, 700],
  rock: ['KeyA', s => JSON.stringify([s.held, s.down, s.press]), 150],
  dance: ['Enter', s => s.pick, 0],
  paintrush: ['KeyD', s => s.me.x > 52, 500],
  tilt: ['ArrowRight', s => !!s.go && !!s.drag && s.drag.x > s.b.x, 300],
  kart: ['ArrowLeft', s => !!s.G && window.KartSteering.keys < 0, 300],
};
for (const [key, [code, told, ms]] of Object.entries(GAMES)) {
  test(`${key}: ${code} plays`, async () => {
    const page = await app.open();
    await page.evaluate(game => window.BotGames.start(game, 'med'), key);
    await page.locator(`#view [data-act=${key}-play]`).waitFor();
    await page.locator('body').press('Enter');
    await until(
      () =>
        page.evaluate(() => {
          const now = window.arcadeState && window.arcadeState();
          return !!(now && now.S && now.S.t > (now.S.pick ? -9 : 0) && !now.hold && now.hasPictures);
        }),
      'the run',
      30000,
    );
    const look = () => page.evaluate(`(${told})(window.arcadeState().S)`);
    const earlier = await look();
    await page.keyboard.down(code);
    if (ms) await page.waitForTimeout(ms);
    const held = await look();
    await page.keyboard.up(code);
    const later = held !== earlier ? held : await until(async () => (await look()) !== earlier, 'an answer', 4000);
    assert.notEqual(later, earlier);
    assert.deepEqual(page.problems, []);
  });
}

test('piano: D, F, J and K are the four lanes', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('piano', 'med'));
  await page.locator('#view [data-act=piano-play]').waitFor();
  await page.locator('body').press('Enter');
  const lane = () =>
    page.evaluate(() => {
      const now = window.arcadeState && window.arcadeState();
      return now && now.S && now.hasPictures && !now.hold ? now.S.rows[now.S.next] : null;
    });
  await until(async () => (await lane()) !== null, 'the tiles', 30000);
  const played = () => page.evaluate(() => window.arcadeState().S.next);
  // a tile that is still under the scores waits for the next try
  await until(async () => {
    await page.keyboard.press(['d', 'f', 'j', 'k'][await lane()]);
    return (await played()) >= 3;
  }, 'three tiles');
});

test('bubble: Space sends the bubble, the arrow down swaps it; simon: 1 to 4 are its colors', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('bubble', 'med'));
  await page.locator('#view [data-act=bubble-play]').waitFor();
  await page.locator('body').press('Enter');
  const run = () =>
    page.evaluate(() => {
      const now = window.arcadeState && window.arcadeState();
      return now && now.S && now.hasPictures ? [now.S.cur, now.S.nxt, now.S.shots] : null;
    });
  const [first, second, shots] = await until(run, 'the run', 30000);
  await page.keyboard.press('ArrowDown');
  assert.deepEqual((await run()).slice(0, 2), [second, first]);
  await page.keyboard.press('Space');
  assert.equal((await run())[2], shots - 1);
  await page.evaluate(() => window.BotGames.start('simon', 'med'));
  await page.locator('#view .smb').waitFor();
  const pattern = () =>
    page.evaluate(
      () => Object.values(JSON.parse(localStorage.getItem('gn2-practice')).games).find(g => g.type === 'simon').seq,
    );
  const myColor = page.locator('#view [data-act="simon-pad"]').first();
  const showMe = page.locator('#view [data-act="simon-watch"]');
  // whoever starts: a pattern that waits to be repeated
  await until(async () => {
    if (await showMe.count()) return true;
    if (!(await pattern()).length && (await myColor.count())) await page.keyboard.press('3');
    return false;
  }, 'a pattern');
  const colors = await pattern();
  await page.keyboard.press('Space');
  await myColor.waitFor();
  for (const k of colors) await page.keyboard.press(String(k + 1));
  await page.keyboard.press('1');
  await until(async () => (await pattern()).length > colors.length, 'a longer pattern');
  assert.deepEqual((await pattern()).slice(0, colors.length + 1), [...colors, 0]);
  assert.deepEqual(page.problems, []);
});

test('tanks: the arrows turn the cannon and change the power, space fires', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('tanks', 'med'));
  const aim = () =>
    page.evaluate(() => {
      const state = window.turnCanvasState?.();
      return state?.g ? [Math.round(state.ang), state.pow] : null;
    });
  await until(async () => (await aim()) !== null, 'the field', 20000);
  const [angle, power] = await aim();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  const [turned, stronger] = await aim();
  assert.equal(Math.abs(turned - angle), 1);
  assert.equal(stronger, power + 1);
  await page.keyboard.press('Space');
  await until(() => page.evaluate(() => !!window.turnCanvasState().play), 'the shot', 6000);
  assert.deepEqual(page.problems, []);
});

test('kart on a computer: a wide race with the keys on its buttons, all gone after leaving', async () => {
  const page = await app.open({ mouse: true, viewport: { width: 1280, height: 760 } });
  await page.evaluate(() => window.BotGames.start('kart', 'easy'));
  await page.locator('#view .arcplay').waitFor();
  await page.locator('body').press('Enter');
  await page.locator('#kwL').waitFor({ timeout: 30000 });
  const wholeRace = () => {
    const race = document.getElementById('arccv').getBoundingClientRect();
    return race.width > 1000 && Math.round(race.top) === 0 && Math.round(race.bottom) === innerHeight;
  };
  await until(() => page.evaluate(wholeRace), 'the wide race, down to the lap line', 15000);
  assert.equal(await page.evaluate(() => document.querySelector('#kwR .go').hidden), true, 'no wheel to start');
  await page.locator('#gnx').click();
  await page.getByRole('button', { name: 'Leave game' }).click();
  await until(
    () => page.evaluate(() => !document.querySelector('#kwL, #kwR, #kwsty')),
    'no buttons of the race left',
    8000,
  );

  assert.deepEqual(page.problems, []);
});

test('sled race on a computer: the arrow keys turn, space uses the item', async () => {
  const page = await app.game('sled', { mouse: true, viewport: { width: 900, height: 560 } });
  const start = page.locator('#t3qs');
  await until(
    async () => {
      if (await start.isVisible()) await start.click().catch(() => {});
      return page.locator('.sledpad [data-xhold]').first().isVisible();
    },
    'the race',
    30000,
  );
  await page.evaluate(() => {
    const send = window.L.g;
    window.sent = [];
    window.L.g = (...what) => {
      window.sent.push(what[0] + (what[1] ? what[1].v : ''));
      return send(...what);
    };
  });
  await page.keyboard.down('ArrowLeft');
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.press('Space');
  assert.deepEqual(await page.evaluate(() => window.sent), ['steer-1', 'steer0', 'item']);

  assert.deepEqual(page.problems, []);
});

test('the start page names the keys on a computer and the finger on a phone', async () => {
  for (const [mouse, words] of [
    [true, 'Turn with the arrow keys'],
    [false, 'Swipe to turn'],
  ]) {
    const page = await app.open({ mouse });
    await page.evaluate(() => window.BotGames.start('snake', 'med'));
    await page.locator('#view .arcplay').waitFor();
    assert.ok((await page.locator('#view .wksteps').innerText()).includes(words));
    assert.deepEqual(page.problems, []);
  }
});

for (const key of ['chimney', 'snowman'])
  test(`${key} on a computer: space drops`, async () => {
    const page = await app.game(key, { mouse: true, viewport: { width: 900, height: 560 } });
    const start = page.locator('#t3qs'),
      pad = page.locator('[data-xpad="drop"]');
    await until(
      async () => {
        if (await start.isVisible()) await start.click().catch(() => {});
        return pad.isVisible();
      },
      'the button',
      30000,
    );
    assert.match(await pad.innerText(), /Press space to drop/i);
    await page.evaluate(() => {
      const send = window.L.g;
      window.sent = [];
      window.L.g = (...what) => {
        window.sent.push(what[0]);
        return send(...what);
      };
    });
    await page.keyboard.press('Space');
    assert.ok((await page.evaluate(() => window.sent)).includes('drop'));
    assert.deepEqual(page.problems, []);
  });

test('pinball: the arrow up bumps the table, and the rules name the keys', async () => {
  const page = await app.open({ mouse: true });
  await page.evaluate(() => window.BotGames.start('pinball', 'med'));
  await page.locator('#view .arcplay').waitFor();
  await page.locator('.hq').first().click();
  assert.match(await page.locator('.rules').innerText(), /Keyboard: hold space/);
  await page.locator('.rules [data-act=close]').click();
  await page.locator('.rules').waitFor({ state: 'detached' });
  await page.evaluate(() => document.activeElement.blur());
  await page.locator('body').press('Enter');
  const run = () =>
    page.evaluate(() => {
      const now = window.arcadeState && window.arcadeState();
      return now && now.S && now.hasPictures ? { waits: now.S.wait, bumped: now.S.nudgeT > 0 } : null;
    });
  await until(run, 'the run', 30000);
  await until(async () => {
    if ((await run()).waits) await page.keyboard.press('Space', { delay: 500 });
    await page.keyboard.press('ArrowUp');
    return (await run()).bumped;
  }, 'the bump');
  assert.deepEqual(page.problems, []);
});

test('diner: space picks the guests, a number seats them', async () => {
  const page = await app.open({ mouse: true, viewport: { width: 1280, height: 720 } });
  await page.evaluate(() => window.BotGames.start('diner', 'med'));
  await page.locator('#view [data-act=diner-solo]').first().click();
  await page.locator('#view [data-act=diner-go]').first().click();
  const shift = () =>
    page.evaluate(() => {
      const now = window.arcadeState && window.arcadeState();
      return now && now.S && now.S.tab && now.hasPictures && !now.hold
        ? { phase: now.S.phase, waiting: now.S.L.length, picked: now.S.sel, first: now.S.tab[0].st }
        : null;
    });
  await until(shift, 'the level card', 30000);
  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('Space');
  await until(async () => (await shift()).phase === 'play' && (await shift()).waiting > 0, 'the first guests', 20000);
  await page.keyboard.press('Space');
  assert.equal((await shift()).picked, 0);
  await page.keyboard.press('1');
  await until(async () => (await shift()).first !== 'free', 'guests at the first table');
  await page.keyboard.press('p');
  assert.equal((await shift()).phase, 'pause');
  await page.keyboard.press('Enter');
  assert.equal((await shift()).phase, 'play');
  assert.deepEqual(page.problems, []);
});
