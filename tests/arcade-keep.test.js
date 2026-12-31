// An arcade run is still there after a refresh: same score, same time. It waits for "Keep playing".
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, until } = require('./helpers/app');

let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* half a minute of drums, as a sound file */
function drums() {
  const rate = 8000,
    seconds = 30,
    data = Buffer.alloc(rate * seconds * 2);
  for (let i = 0; i < rate * seconds; i++) {
    const t = (i / rate) % 0.5,
      hit = Math.exp(-t * 30) * (Math.floor(i / rate / 0.5) % 2 ? Math.sin(i * 1.9) : Math.sin(t * 700));
    data.writeInt16LE(Math.round(hit * 26000), i * 2);
  }
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return { name: 'Our drums.wav', mimeType: 'audio/wav', buffer: Buffer.concat([head, data]) };
}

const RUN = () => {
  const run = window.arcadeState && window.arcadeState();
  return (
    run &&
    run.S && {
      game: run.key,
      time: +run.S.t.toFixed(3),
      score: run.S.score,
      waits: !!run.hold,
      own: !!run.S.own,
      sound: !!(run.S.X && run.S.X.src),
    }
  );
};

for (const [game, own] of [['snake'], ['tilt'], ['rock'], ['rock', true], ['dance', true]]) {
  test(`${game} goes on after a refresh${own ? ' with a song of your own' : ''}`, async () => {
    const page = await app.open();
    await page.evaluate(key => window.BotGames.start(key, 'med'), game);
    if (own) {
      await page.locator('[data-act=rk-mine]').first().dispatchEvent('click'); // the page may still be sliding in
      await page.locator('#rksheet input[data-rkown]').setInputFiles(drums());
      await page.locator('.rkownline').waitFor({ timeout: 60000 });
    }
    await until(
      () =>
        page.evaluate(() => {
          const play = [...document.querySelectorAll('#view [data-act]')].find(b => /-play$/.test(b.dataset.act));
          if (play) play.click();
          return !!play;
        }),
      'the Play button',
    );
    const before = await until(
      async () => {
        if (game === 'dance') await page.mouse.click(195, 420); // how hard: only asked at the start
        const run = await page.evaluate(RUN);
        return run && run.time > 2 && run;
      },
      'a run',
      30000,
    );
    await page.reload();
    const back = await until(() => page.evaluate(RUN), 'the same run', 30000);
    assert.equal(back.game, before.game);
    assert.ok(back.waits, 'it waits for a tap');
    assert.ok(back.time >= before.time && back.score >= before.score, JSON.stringify([before, back]));
    await page.getByRole('button', { name: 'Keep playing' }).click();
    await until(async () => (await page.evaluate(RUN)).time > back.time + 0.3, 'the run goes on', 30000);
    if (own) {
      await page.evaluate(() => {
        for (const end = performance.now() + 900; performance.now() < end;); // the game stands still, the sound does not
      });
      const apart = () =>
        page.evaluate(() => {
          const { S } = window.arcadeState();
          return S.X.src && Math.abs(S.X.startedFor - S.A0);
        });
      await until(async () => {
        const seconds = await apart();
        return seconds != null && seconds < 0.1;
      }, 'the song and the notes together again');
      const on = await until(async () => {
        const run = await page.evaluate(RUN);
        return run.sound && run;
      }, 'the song playing');
      assert.ok(on.own && before.own, 'still our own song');
    }
    assert.deepEqual(page.problems, []);
  });
}

/* what the page is told when another app comes to the front, and when it is left again */
const showPage = (page, shown) =>
  page.evaluate(shown => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => !shown });
    document.dispatchEvent(new Event('visibilitychange'));
  }, shown);

test('a run waits while another app is in front, then counts down', async () => {
  const page = await app.open();
  await page.evaluate(() => window.BotGames.start('stack', 'med'));
  await until(
    () =>
      page.evaluate(() => {
        const play = [...document.querySelectorAll('#view [data-act]')].find(b => /-play$/.test(b.dataset.act));
        if (play) play.click();
        return !!play;
      }),
    'the Play button',
  );
  await until(async () => ((await page.evaluate(RUN)) || {}).time > 0.5, 'a run', 30000);

  await showPage(page, false);
  const left = await page.evaluate(RUN);
  await page.waitForTimeout(300);
  await showPage(page, true); // only a glance: it goes straight on
  assert.equal(await page.locator('.arcback').count(), 0);
  await until(async () => (await page.evaluate(RUN)).time > left.time + 0.2, 'the run after a glance');

  await showPage(page, false);
  const away = await page.evaluate(RUN);
  await page.waitForTimeout(1300);
  await showPage(page, true);
  assert.equal((await page.evaluate(RUN)).time, away.time, 'it stood still');
  await page.locator('.arcback .btn').click();
  await page.waitForTimeout(700);
  assert.equal((await page.evaluate(RUN)).time, away.time, 'and it still does while it counts');
  await until(async () => (await page.evaluate(RUN)).time > away.time + 0.2, 'the run after the count', 8000);
  assert.equal(await page.locator('.arcback').count(), 0);
});
