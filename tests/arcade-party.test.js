// Arcade Party: the big screen opens one arcade game by itself on every player's phone. Each one must start and draw.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

const GAMES = 'stack snake hopper roadhop piano bubble pinball salon paintrush diner dance'.split(' ');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* how many different colours stand in the game's picture: an empty page has one or none */
const colours = () => {
  const canvas = [...document.querySelectorAll('canvas')].find(c => c.offsetWidth > 200);
  if (!canvas) return 0;
  const small = document.createElement('canvas');
  small.width = small.height = 24;
  const ctx = small.getContext('2d');
  ctx.drawImage(canvas, 0, 0, 24, 24);
  const seen = new Set(),
    data = ctx.getImageData(0, 0, 24, 24).data;
  for (let i = 0; i < data.length; i += 4) seen.add(data.slice(i, i + 4).join());
  return seen.size;
};

test('every game of Arcade Party starts on a phone', { concurrency: 3 }, async t => {
  await Promise.all(
    GAMES.map(key =>
      t.test(key, async () => {
        const page = await app.party(key);
        await until(() => page.evaluate(colours).then(n => n > 8), `${key} is drawn`);
        assert.deepEqual(page.problems, []);
        await page.context().close();
      }),
    ),
  );
});
