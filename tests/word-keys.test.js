// The word games with a computer's keyboard, and Doodle Duo on short screens.
const test = require('node:test');
const assert = require('node:assert');
const { start } = require('./helpers/app.js');

let app;
test.before(async () => (app = await start()));
test.after(() => app.close());

const GUESS = { phase: 'guess', turn: 'p1', drawer: 'p2', word: 'snowman', tier: 2, strokes: '[]', last: null };
async function doodleDuo(page, change) {
  if (!(await page.$('#view .dgbody'))) await page.evaluate(() => BotGames.start('dg', 'easy'));
  await page.waitForSelector('#view .dgbody');
  await page.evaluate(change => {
    const saved = JSON.parse(localStorage['gn2-practice']);
    Object.assign(
      Object.values(saved.games).find(game => game.type === 'dg'),
      change,
    );
    localStorage['gn2-practice'] = JSON.stringify(saved);
  }, change);
  await page.reload();
  const shows = { pick: '.dgown', guess: '.dgt', draw: '.dgtools' }[change.phase];
  await page.waitForSelector(`#view ${shows}`);
}

test('the crossword takes letters, arrows and Backspace', async () => {
  const page = await app.open({ mouse: true, viewport: { width: 1280, height: 800 } });
  await page.evaluate(() => BotGames.start('xword', 'easy'));
  await page.waitForSelector('#view .xwc.at');
  const at = () => page.evaluate(() => [...document.querySelectorAll('.xwgrid > *')].findIndex(c => c.matches('.at')));
  const letter = i =>
    page.evaluate(i => document.querySelectorAll('.xwgrid > *')[i].lastChild?.textContent.slice(-1), i);
  const first = await at();
  await page.keyboard.press('q');
  await page.waitForFunction(i => document.querySelectorAll('.xwgrid > *')[i].textContent.endsWith('Q'), first);
  assert.strictEqual(await at(), first + 1, 'the next square is chosen');
  await page.keyboard.press('ArrowLeft');
  assert.strictEqual(await at(), first, 'an arrow goes back');
  await page.keyboard.press('Backspace');
  await page.waitForFunction(i => !document.querySelectorAll('.xwgrid > *')[i].textContent.endsWith('Q'), first);
  assert.notStrictEqual(await letter(first), 'Q');
  const clue = () => page.textContent('.xwclue span');
  const before = await clue();
  await page.keyboard.press('Enter');
  assert.notStrictEqual(await clue(), before, 'Enter goes to the next clue');
  await page.close();
});

test('Doodle Duo takes the letters of a guess', async () => {
  const page = await app.open({ mouse: true, viewport: { width: 1280, height: 720 } });
  await doodleDuo(page, GUESS);
  const typed = () => page.evaluate(() => [...document.querySelectorAll('.dgbl.on')].map(b => b.textContent).join(''));
  for (const key of ['s', 'n', 'o']) await page.keyboard.press(key);
  assert.strictEqual(await typed(), 'SNO');
  await page.keyboard.press('Backspace');
  assert.strictEqual(await typed(), 'SN');
  await page.close();
});

test('Doodle Duo fits a short screen without scrolling', async () => {
  for (const [width, height] of [
    [375, 667],
    [360, 640],
    [844, 390],
  ]) {
    const page = await app.open({ viewport: { width, height } });
    for (const phase of ['pick', 'guess', 'draw']) {
      await doodleDuo(page, {
        ...GUESS,
        phase,
        drawer: phase === 'guess' ? 'p2' : 'p1',
        ...(phase === 'pick' && { choices: ['DOOR', 'LIGHTHOUSE', 'MOVING DAY'], word: '' }),
      });
      const over = await page.evaluate(() =>
        Math.max(
          ...[...document.querySelectorAll('.dgcv, .dgrow, .dgsend, .dgown')].map(
            box => box.getBoundingClientRect().bottom - innerHeight,
          ),
        ),
      );
      assert.ok(over <= 0, `${width}x${height} ${phase}: ${Math.round(over)} px below the screen`);
    }
    await page.close();
  }
});
