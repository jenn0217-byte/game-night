// Every game with its own screen in the app: a game against the computer opens, takes some taps and draws without an error.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

const LANES = 3;
// games whose start sheet asks for something first
const STARTS = { hang: ['hang-solo'], wordle: ['wordle-rand', 'wordle-start'], ws: ['ws-play'] };
const ONLY = (process.env.GAMES || '').split(',').filter(Boolean); // GAMES=snake,ws npm test: just these
// things a phone in a test has no answer for (no sound, no database, nobody touched the screen yet)
const EXPECTED =
  /AudioContext|play\(\)|user (gesture|activation|didn)|vibrat|wake ?lock|Failed to fetch|NetworkError|aborted|setPointerCapture|releasePointerCapture|No active pointer/i;
const CODE_FAULT =
  /is not defined|is not a function|of undefined|of null|before initialization|is not iterable|constant variable/i;

let apps;
before(async () => {
  apps = await Promise.all(Array.from({ length: LANES }, start));
});
after(() => Promise.all(apps.map(app => app.close())));

test('games in the app', { concurrency: LANES }, async t => {
  const first = await apps[0].open();
  const waiting = await first.evaluate(
    only => Object.keys(window.BotGames.B).filter(k => !only.length || only.includes(k)),
    ONLY,
  );
  await first.context().close();
  await Promise.all(
    apps.map(async app => {
      for (let key; (key = waiting.shift());) await t.test(key, () => check(app, key));
    }),
  );
});

async function check(app, key) {
  const page = await app.open();
  await page.evaluate(k => window.BotGames.start(k, 'med'), key);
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
  await page.waitForTimeout(600);
  for (let i = 0; i < 12; i++) {
    await page.evaluate(n => {
      const all = [...document.querySelectorAll('#view button, #view [data-act]')].filter(
        b => b.offsetWidth && !b.disabled && !/home|back|resign|quit|archive|menu/.test(b.dataset.act || ''),
      );
      const pick = all.find(b => /-play$/.test(b.dataset.act || '')) || all[(n * 7) % all.length];
      if (pick) pick.click();
    }, i);
    const x = 80 + ((i * 67) % 230);
    await page.mouse.move(x, 600);
    await page.mouse.down();
    await page.mouse.move(x + 20, 420, { steps: 3 });
    await page.mouse.up();
    await page.waitForTimeout(200);
  }
  const noted = await page.evaluate(() =>
    (window.problems || []).map(p => p.what + ' ' + p.stack.split('\n').slice(1, 3).join(' ')),
  );
  const broken = [...page.problems, ...noted.filter(p => CODE_FAULT.test(p) && !EXPECTED.test(p))];
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${key}.png` });
  await page.context().close();
  assert.deepEqual(broken, []);
}
