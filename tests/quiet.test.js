// tv3d/quiet.js: fewer pictures while nobody moves, all of them again at the first touch
const { test } = require('node:test'),
  assert = require('node:assert'),
  fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const script = fs.readFileSync(path.join(__dirname, '../tv3d/quiet.js'), 'utf8');

function phone(game) {
  let now = 0,
    ids = 0;
  const asked = new Map(),
    heard = {};
  const page = {
    TV3DQ: 'g=' + game,
    URLSearchParams,
    performance: { now: () => now },
    document: { baseURI: 'https://x/tv3d/' },
    requestAnimationFrame: callback => (asked.set(++ids, callback), ids),
    cancelAnimationFrame: id => asked.delete(id),
    addEventListener: (kind, act) => (heard[kind] = act),
  };
  page.window = page;
  vm.runInNewContext(script, page);
  return {
    page,
    say: (kind, e = {}) => heard[kind]?.(e),
    /* that many seconds on a 60 Hz phone */
    seconds(n) {
      for (let i = 0; i < n * 60; i++) {
        now += 1000 / 60;
        const list = [...asked.values()];
        asked.clear();
        list.forEach(callback => callback(now));
      }
    },
  };
}
function drawing({ page }, count = { n: 0 }) {
  const loop = () => {
    count.n++;
    page.requestAnimationFrame(loop);
  };
  page.requestAnimationFrame(loop);
  return count;
}
const during = (count, act) => {
  const before = count.n;
  act();
  return count.n - before;
};

test('a turn-taking game draws half as often once it is quiet, and a touch or a move brings all back', () => {
  const p = phone('tvbowl'),
    one = drawing(p),
    two = drawing(p);
  assert.ok(during(one, () => p.seconds(9)) > 530, 'full speed at first');
  p.seconds(2);
  for (const count of [one, two]) {
    const n = during(count, () => p.seconds(2));
    assert.ok(n >= 58 && n <= 62, 'thirty a second, every loop: ' + n);
  }
  p.say('touchstart', { touches: [1] });
  assert.ok(during(one, () => p.seconds(12)) > 710, 'full speed as long as a finger is down');
  p.say('touchend', { touches: [] });
  p.seconds(11);
  p.page.quiet.stir();
  assert.ok(during(one, () => p.seconds(2)) > 118, 'full speed after a move');
});

test('a picture that is called off while it waits is not drawn', () => {
  const p = phone('tvclue');
  p.seconds(11);
  drawing(p);
  let drawn = false;
  p.seconds(1 / 60);
  const id = p.page.requestAnimationFrame(() => (drawn = true));
  p.seconds(1 / 60);
  p.page.cancelAnimationFrame(id);
  p.seconds(1);
  assert.equal(drawn, false);
});

test('games where something always moves keep every picture', () => {
  for (const game of ['tvbox', 'sled', 'retrosoccer', 'tvtennis']) {
    const p = phone(game),
      count = drawing(p);
    p.seconds(20);
    assert.ok(during(count, () => p.seconds(2)) >= 119, game);
  }
});
