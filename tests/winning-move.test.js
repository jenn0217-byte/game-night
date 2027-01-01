/* The winning move is seen first: the result card comes up once the last pawn stands on its last square. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { start } = require('./helpers/app.js');

const ENDS = {
  slides: { move: 'slides-spin', sign: '#sl-cap', near: { quick: 1, pos: { p1: 99, p2: 40 } } },
  trail: {
    move: 'trail-draw',
    sign: '#cdl-cap',
    near: { status: 'active', pawn: { p1: 1, p2: 4 }, pos: { p1: 132, p2: 40 } },
  },
};
for (const [type, { move, sign, near }] of Object.entries(ENDS))
  test(`${type}: the result card waits for the winning move`, async () => {
    const app = await start();
    try {
      const page = await app.open({ viewport: { width: 390, height: 844 } });
      await page.evaluate(type => window.BotGames.start(type, 'easy'), type);
      await page.waitForTimeout(500);
      await page.evaluate(type => document.querySelector(`#modal [data-act="${type}-start"]`)?.click(), type);
      await page.waitForFunction(() => document.querySelector('#view .gp') && window.BotGames.cur());
      await page.waitForTimeout(500);
      await page.evaluate(
        ([type, near]) => {
          const kept = JSON.parse(localStorage['gn2-practice']);
          Object.assign(
            Object.values(kept.games).find(g => g.type === type),
            near,
            { turn: 'p1' },
          );
          localStorage['gn2-practice'] = JSON.stringify(kept);
        },
        [type, near],
      );
      await page.reload();
      await page.waitForSelector(`#view [data-act="${move}"]:not([disabled])`, { state: 'attached' });
      await page.waitForTimeout(3000);
      await page.evaluate(
        ([move, sign]) => {
          window.seen = [];
          setInterval(() => {
            const card = !!document.querySelector('body > .chres'),
              landed = !!document.querySelector(sign + '.show'),
              told = !!document.querySelector('#view .gp-pill:is(.won, .lost), #view .gp-res');
            const now = `${landed ? 'landed' : 'moving'}${told ? ' told' : ''}${card ? ' card' : ''}`;
            if (window.seen.at(-1) !== now) window.seen.push(now);
          }, 10);
          document.querySelector(`#view [data-act="${move}"]`).click();
        },
        [move, sign],
      );
      await page.waitForFunction(() => window.seen.at(-1).includes('card'), null, { timeout: 20000 });
      const seen = await page.evaluate(() => window.seen);
      assert.deepEqual(seen, ['moving', 'landed told', 'landed told card']);
    } finally {
      await app.close();
    }
  });

test('who: the face turns over before the result card comes up', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('who', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="who-start"]')?.click());
    await page.waitForSelector('#view [data-act="who-guessmode"]');
    await page.click('#view [data-act="who-guessmode"]');
    await page.waitForTimeout(900);
    await page.click('#view [data-act="who-guess"]');
    await page.click('#view [data-act="who-confirm"]');
    await page.waitForSelector('#view .wi-rcard');
    const shown = Date.now();
    await page.waitForSelector('body > .chres');
    assert.ok(Date.now() - shown > 1800, `the turned card could be read (${Date.now() - shown} ms)`);
  } finally {
    await app.close();
  }
});

test('simon: the right pad lights up before the result card comes up', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('simon', 'easy'));
    await page.waitForSelector('#view .smsc');
    await page.evaluate(() => {
      const kept = JSON.parse(localStorage['gn2-practice']);
      Object.assign(
        Object.values(kept.games).find(g => g.type === 'simon'),
        { seq: [2], turn: 'p1' },
      );
      localStorage['gn2-practice'] = JSON.stringify(kept);
    });
    await page.reload();
    await page.locator('#view [data-act="simon-watch"]').dispatchEvent('click');
    await page.waitForSelector('#view .smb.live', { timeout: 10000 });
    await page.evaluate(() => {
      window.seen = [];
      setInterval(() => {
        const now = document.querySelector('body > .chres')
          ? 'card'
          : document.querySelector('#view .smp2.lit')
            ? 'right pad'
            : '';
        if (now && window.seen.at(-1) !== now) window.seen.push(now);
      }, 10);
    });
    await page.locator('#view .smp0').dispatchEvent('pointerdown');
    await page.waitForSelector('body > .chres', { timeout: 10000 });
    await page.waitForTimeout(50);
    assert.deepEqual(await page.evaluate(() => window.seen), ['right pad', 'card']);
  } finally {
    await app.close();
  }
});

test('paint: the last shots land before the result card comes up', async () => {
  const app = await start();
  try {
    const page = await app.open({ paint: true, viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('paint', 'easy'));
    await page.waitForSelector('#view .pbsc canvas');
    await page.evaluate(() => {
      const kept = JSON.parse(localStorage['gn2-practice']);
      Object.assign(
        Object.values(kept.games).find(g => g.type === 'paint'),
        { rd: 20, cr: [], hp: { p1: 3, p2: 1 } },
      );
      localStorage['gn2-practice'] = JSON.stringify(kept);
    });
    await page.reload();
    await page.waitForSelector('#view .pbsc canvas');
    await page.waitForTimeout(1500);
    const box = await page.locator('#view .pbsc canvas').boundingBox(),
      unit = box.width / 100,
      cell = Math.min(100 / 7, (box.height / unit - 4) / 9) * unit,
      middle = box.x + box.width / 2,
      bottom = box.y + (box.height + cell * 9) / 2;
    await page.mouse.click(middle, bottom - cell / 2); // stays put
    await page.waitForTimeout(200);
    await page.mouse.click(middle, bottom - cell * 2.5); // aims ahead
    await page.waitForSelector('#view [data-act="paint-go"]:not([disabled])');
    await page.locator('#view [data-act="paint-go"]').dispatchEvent('click');
    await page.waitForFunction(() => window.BotGames.cur().status === 'done', null, { timeout: 15000, polling: 20 });
    const ended = Date.now();
    await page.waitForSelector('body > .chres', { timeout: 10000 });
    assert.ok(Date.now() - ended > 2000, `the last shots could be seen (${Date.now() - ended} ms)`);
  } finally {
    await app.close();
  }
});

test('Word Duel: the last guess turns over before the words, the keys or the card tell who won', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('wordle', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      for (const act of ['wordle-rand', 'wordle-start'])
        document.querySelector(`#modal [data-act="${act}"]`)?.click();
    });
    await page.waitForFunction(() => window.BotGames.cur());
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const kept = JSON.parse(localStorage['gn2-practice']);
      Object.assign(
        Object.values(kept.games).find(g => g.type === 'wordle'),
        {
          status: 'active',
          secret: { p1: 'CRANE', p2: 'PLANT' },
          guesses: { p1: ['STORM'], p2: ['HOUSE', 'TRAIN', 'BRAIN', 'CHAIN', 'PLAIN', 'GRAIN'] },
        },
      );
      localStorage['gn2-practice'] = JSON.stringify(kept);
    });
    await page.reload();
    await page.waitForSelector('#view .wgw.wd .kb');
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      window.seen = [];
      setInterval(() => {
        const row = document.querySelectorAll('.wboard .wrow')[1],
          turned = row.querySelectorAll('.wt.c').length === 5,
          told = /won/.test(document.querySelector('#view .wgcap').textContent),
          card = !!document.querySelector('body > .chres');
        const now = `${turned ? 'turned' : 'turning'}${told ? ' told' : ''}${card ? ' card' : ''}`;
        if (window.seen.at(-1) !== now) window.seen.push(now);
      }, 10);
    });
    await page.keyboard.type('PLANT', { delay: 30 });
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.seen.at(-1).includes('card'), null, { timeout: 20000 });
    assert.deepEqual(await page.evaluate(() => window.seen), ['turning', 'turned', 'turned told', 'turned told card']);
  } finally {
    await app.close();
  }
});

test('pool: the 8 ball drops and the words on the cloth are read before the result card comes up', async () => {
  const app = await start();
  try {
    const page = await app.open({ viewport: { width: 390, height: 844 } });
    await page.evaluate(() => window.BotGames.start('pool', 'easy'));
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#modal [data-act="pool-start"]')?.click());
    await page.waitForSelector('#cv-host canvas');
    await page.evaluate(() => {
      const kept = JSON.parse(localStorage['gn2-practice']);
      const game = Object.values(kept.games).find(g => g.type === 'pool');
      // the 8 stands in front of the corner pocket, the cue ball right below it
      const places = { 0: [91, 80], 8: [91, 30], 14: [20, 20] };
      for (const ball of game.balls) {
        if (places[ball.n]) [ball.x, ball.y] = places[ball.n];
        else ball.in = 1;
      }
      Object.assign(game, {
        groups: { p1: 'solid', p2: 'stripe' },
        turn: 'p1',
        lastShot: { id: 'before', by: 'p1', from: game.balls, a: 0, p: 0.1 },
      });
      localStorage['gn2-practice'] = JSON.stringify(kept);
    });
    await page.reload();
    await page.waitForSelector('#cv-host canvas');
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      window.seen = {};
      setInterval(() => {
        const game = Object.values(JSON.parse(localStorage['gn2-practice']).games).find(g => g.type === 'pool');
        if (game.status === 'done') window.seen.won ||= performance.now();
        if (document.querySelector('body > .chres')) window.seen.card ||= performance.now();
      }, 10);
    });
    await page.mouse.move(390 * 0.055, 844 * 0.6);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) {
      await page.mouse.move(390 * 0.055, 844 * (0.6 + 0.02 * i));
      await page.waitForTimeout(25);
    }
    await page.mouse.up();
    await page.waitForSelector('body > .chres', { timeout: 20000 });
    await page.waitForTimeout(50);
    const { won, card } = await page.evaluate(() => window.seen);
    assert.ok(card - won > 1200, `the words could be read (${Math.round(card - won)} ms)`);
  } finally {
    await app.close();
  }
});
