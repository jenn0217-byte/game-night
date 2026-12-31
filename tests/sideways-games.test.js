// A small phone held sideways: every button of a game is on the screen and can be reached by a finger.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

const LANES = 3;
const STARTS = { hang: ['hang-solo'], wordle: ['wordle-rand', 'wordle-start'], ws: ['ws-play'] };
const ONLY = (process.env.GAMES || '').split(',').filter(Boolean);
const GAMES =
  'c4 ttt uttt dots memory mancala race slides simon rps bingo knock paint clue trail battle hang wordle ws xword who fish gin mtrain life'
    .split(' ')
    .filter(key => !ONLY.length || ONLY.includes(key));
const UPRIGHT = 'pool golf cup hockey tanks pong hoops'.split(' ').filter(key => !ONLY.length || ONLY.includes(key));

let apps;
before(async () => {
  apps = await Promise.all(Array.from({ length: LANES }, start));
});
after(() => Promise.all(apps.map(app => app.close())));

async function open(app, key, viewport = { width: 667, height: 375 }) {
  const page = await app.open({ viewport });
  await page.evaluate(k => window.BotGames.start(k, 'easy'), key);
  await page.waitForTimeout(500);
  await page.evaluate(
    names =>
      names.forEach(name => {
        const button = document.querySelector(`#modal [data-act="${name}"]`);
        if (button) button.click();
      }),
    STARTS[key] || [key + '-start'],
  );
  await page.waitForFunction(() => window.LaviNav.at().screen === 'game');
  await page.waitForTimeout(2200);
  return page;
}

/* the buttons a finger can't reach: past the edge of the screen, or under something else */
function outOfReach() {
  const bad = [];
  const scrolls = e => {
    for (let p = e.parentElement; p; p = p.parentElement)
      if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return true;
    return false;
  };
  const sheet = document.querySelector('#view .gp-sheet, #modal .modal');
  for (const b of document.querySelectorAll('#view button')) {
    if (!b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || scrolls(b)) continue;
    const r = b.getBoundingClientRect(),
      x = r.x + r.width / 2,
      y = r.y + r.height / 2;
    if (r.width < 8 || r.height < 8) continue;
    if (b.matches('.c4col')) continue; // Connect 4 listens on the whole board
    const name = `${b.className || b.dataset.act} "${b.textContent.trim().slice(0, 20)}" ${[r.x, r.y, r.right, r.bottom].map(Math.round)}`;
    if (r.x < -6 || r.y < -6 || r.right > innerWidth + 6 || r.bottom > innerHeight + 6)
      bad.push('off the screen: ' + name);
    else if (!sheet) {
      const top = document.elementFromPoint(x, y);
      // two Queens lie close together in Go Fish: tapping either asks for Queens
      const same = top && b.dataset.r && top.closest('button')?.dataset.r === b.dataset.r;
      if (top && !same && !b.contains(top) && !top.contains(b))
        bad.push(`under ${top.tagName}.${top.getAttribute('class')}: ${name}`);
    }
  }
  return bad;
}

test('games held sideways in Safari, under its address bar', { concurrency: LANES }, async t => {
  const waiting = [...GAMES];
  await Promise.all(
    apps.map(async app => {
      for (let key; (key = waiting.shift());)
        await t.test(key, async () => {
          const page = await open(app, key, { width: 667, height: 331 });
          assert.deepStrictEqual(await page.evaluate(outOfReach), []);
          await page.context().close();
        });
    }),
  );
});

test('games held sideways', { concurrency: LANES }, async t => {
  const waiting = [...GAMES];
  await Promise.all(
    apps.map(async app => {
      for (let key; (key = waiting.shift());)
        await t.test(key, async () => {
          const page = await open(app, key);
          const bad = await page.evaluate(outOfReach);
          const asks = await page.evaluate(() => !!document.getElementById('wkside2'));
          await page.context().close();
          assert.equal(asks, false, 'it has a sideways layout, so it must not ask to turn the phone');
          assert.deepEqual(bad, []);
        });
    }),
  );
});

test('games that only work upright ask for it', { concurrency: LANES }, async t => {
  const waiting = [...UPRIGHT];
  await Promise.all(
    apps.map(async app => {
      for (let key; (key = waiting.shift());)
        await t.test(key, async () => {
          const page = await open(app, key);
          const asks = await page.evaluate(() => !!document.getElementById('wkside2'));
          await page.context().close();
          assert.equal(asks, true);
        });
    }),
  );
});

/* games drawn as a big picture with a page beside it: the board you tap is the only board, and it is big */
const BOARDS = { tvc4: '.c4p', tvmanc: '.mcb', tvws: '.wsp', tvttt: '.tttray', draw: '.ypad' };
const offScreen = () =>
  [...document.querySelectorAll('#gm button')]
    .filter(b => b.offsetWidth)
    .map(b => ({ text: b.textContent.trim(), r: b.getBoundingClientRect() }))
    .filter(({ r }) => r.x < -2 || r.y < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2)
    .map(({ text }) => text);

async function onePhone(app, key, viewport = { width: 667, height: 375 }) {
  const page = await app.game(key, { viewport });
  await page.waitForFunction(() => window.tvGame && window.tvGame.st());
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const go = [...document.querySelectorAll('#gm [data-a], #t3qs')].find(b => /go$/.test(b.dataset.a || ''));
    if (go) go.click();
  });
  return page;
}

test('one big board in one-phone games', { concurrency: LANES }, async t => {
  const waiting = Object.keys(BOARDS).filter(key => !ONLY.length || ONLY.includes(key));
  await Promise.all(
    apps.map(async app => {
      for (let key; (key = waiting.shift());)
        await t.test(key, async () => {
          const page = await onePhone(app, key);
          await page.waitForSelector('#gm ' + BOARDS[key]);
          if (key === 'draw')
            await page.evaluate(() => {
              // the longest thing the game can ask for
              document.querySelector('#gm .ypt > b').textContent =
                "a monster under a toddler's bed who is scared of the dark";
            });
          const board = await page.evaluate(q => {
            const r = document.querySelector('#gm ' + q).getBoundingClientRect();
            return { height: r.height, bottom: r.bottom, right: r.right };
          }, BOARDS[key]);
          const off = await page.evaluate(offScreen);
          await page.context().close();
          assert.ok(board.height > 240 && board.bottom <= 375 && board.right <= 667, JSON.stringify(board));
          assert.deepEqual(off, []);
        });
    }),
  );
});

test(
  'a letter picked in Word Search does not move the others',
  { skip: !!ONLY.length && !ONLY.includes('tvws') },
  async () => {
    const page = await onePhone(apps[0], 'tvws');
    await page.waitForSelector('#gm .wsp');
    const moved = await page.evaluate(() => {
      const letters = [...document.querySelectorAll('#gm .wsp i')],
        at = () =>
          letters.map(e => {
            const r = e.getBoundingClientRect();
            return [r.x + r.width / 2, r.y + r.height / 2];
          });
      const before = at();
      letters.filter((e, i) => i % 12 === 3).forEach(e => e.classList.add('sel'));
      const after = at();
      return Math.max(...before.map((p, i) => Math.hypot(p[0] - after[i][0], p[1] - after[i][1])));
    });
    await page.context().close();
    assert.ok(moved < 1, `moved ${moved} pixels`);
  },
);

test('Hangman on one phone, under the address bar', { skip: !!ONLY.length && !ONLY.includes('tvhang') }, async () => {
  const page = await onePhone(apps[0], 'tvhang', { width: 667, height: 331 });
  await page.waitForSelector('#gm form.dgform');
  const off = await page.evaluate(offScreen);
  await page.context().close();
  assert.deepEqual(off, []);
});

test('the end card of a one-phone game', { skip: !!ONLY.length && !ONLY.includes('tvc4') }, async () => {
  const page = await onePhone(apps[0], 'tvc4');
  await page.waitForFunction(
    () => {
      // loses quickly: only plays the first two columns
      if (document.querySelector('.tvover')) return true;
      const open = [...document.querySelectorAll('#gm .c4c button')].filter(b => !b.disabled);
      if (open.length) open[Math.floor(Math.random() * 2) % open.length].click();
      return false;
    },
    null,
    { polling: 300, timeout: 60000 },
  );
  await page.waitForTimeout(500);
  const off = await page.evaluate(offScreen);
  await page.context().close();
  assert.deepEqual(off, []);
});

/* Clue's pages over the board: the way on is on the screen, and closing "My cards" never takes the next page with it */
test('the pages of Clue', { concurrency: LANES, skip: ONLY.length > 0 && !ONLY.includes('clue') }, async t => {
  const tap = (page, act) => page.evaluate(a => document.querySelector(`#view [data-act="${a}"]`).click(), act);
  const seen = (page, act) =>
    page.waitForFunction(
      a => {
        const b = document.querySelector(`#view [data-act="${a}"]`);
        if (!b) return false;
        const r = b.getBoundingClientRect(),
          top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return r.top >= 0 && r.bottom <= innerHeight && !!top && b.contains(top);
      },
      act,
      { timeout: 20000 },
    );
  const seated = async (app, viewport) => {
    const page = await open(app, 'clue', viewport);
    await page.evaluate(() => {
      for (const b of document.querySelectorAll('button')) if (/^Got it$/i.test(b.textContent.trim())) b.click();
    });
    await seen(page, 'clue-pickpawn');
    /* the computer may have taken the first person already */
    await page.evaluate(() =>
      document.querySelector('#view [data-act="clue-pickpawn"]:not([aria-disabled="true"], [disabled], .dim)').click(),
    );
    await seen(page, 'clue-dealok');
    /* both have picked: from here on the computer sits still */
    await page.evaluate(() => (window.BotGames.step = async () => {}));
    await tap(page, 'clue-dealok');
    await seen(page, 'clue-cards');
    return page;
  };
  const lookAtCards = async page => {
    await tap(page, 'clue-cards');
    await seen(page, 'clue-cardsx');
    await tap(page, 'clue-cardsx');
  };
  const now = (page, what) =>
    page.evaluate(w => {
      const g = window.BotGames.cur();
      if (w === 'show') Object.assign(g, { turn: 'p2', pending: { by: 'p2', ask: g.hands.p1.slice(0, 3) } });
      else {
        Object.assign(g, { phase: 'suggest', turn: 'p1' });
        g.tok[g.who.p1] = 'r1';
      }
    }, what);
  const cases = [
    ['show a card, held sideways', 'show', 'clue-show', { width: 667, height: 375 }],
    ['show a card, held upright', 'show', 'clue-show', { width: 390, height: 844 }],
    ['suggest, held sideways', 'suggest', 'clue-ask', { width: 667, height: 375 }],
  ];
  await Promise.all(
    cases.map(([name, what, act, viewport], i) =>
      t.test(name, async () => {
        const page = await seated(apps[i % apps.length], viewport);
        await now(page, what);
        await lookAtCards(page);
        await seen(page, act);
        if (process.env.SHOTS)
          await page.screenshot({ path: `${process.env.SHOTS}/clue-${what}-${viewport.width}.png` });
        await page.context().close();
      }),
    ),
  );
});

/* the end of each game, with its result card closed, and Gin Rummy's points after a hand */
test('the end of a game held sideways', { concurrency: LANES }, async t => {
  const waiting = GAMES.filter(key => !['ws', 'xword', 'wordle'].includes(key)).concat(
    GAMES.includes('gin') ? 'gin after a hand' : [],
  );
  await Promise.all(
    apps.map(async app => {
      for (let name; (name = waiting.shift());)
        await t.test(name, async () => {
          const page = await open(app, name.split(' ')[0]);
          await page.evaluate(async over => {
            window.BotGames.step = async () => {};
            await window.BotGames.doAs(window.BotGames.cur(), {
              fn: g => {
                if (g.type === 'gin') {
                  const cards = (hand, dw) => ({ melds: [hand.slice(0, 7)], dead: hand.slice(7, 10), dw, laid: [] });
                  g.res = { by: 'p1', win: 'p1', pts: 38, h: { p1: cards(g.hp1, 6), p2: cards(g.hp2, 44) } };
                }
                if (over) Object.assign(g, { status: 'done', winner: 'p1' });
              },
            });
          }, !name.includes('hand'));
          if (!name.includes('hand')) {
            const close = await page.waitForSelector('body > .chres button:text-is("Close")');
            await close.evaluate(button => button.click());
            await page.waitForFunction(() => !document.querySelector('body > .chres'));
          }
          /* Guess Who? shows their person first, until you tap */
          await page.evaluate(() => document.querySelector('#view .wi-res')?.click());
          await page.waitForTimeout(600);
          const bad = await page.evaluate(outOfReach),
            wide = await page.evaluate(() =>
              [...document.querySelectorAll('#view :is(.btn, .gp-btn, .gp-x)')]
                .filter(b => b.offsetWidth && b.scrollWidth > b.clientWidth + 2)
                .map(b => 'words cut: ' + b.textContent.trim()),
            );
          if (process.env.SHOTS)
            await page.screenshot({ path: `${process.env.SHOTS}/end-${name.split(' ').pop()}.png` });
          await page.context().close();
          assert.deepEqual([...bad, ...wide], []);
        });
    }),
  );
});
