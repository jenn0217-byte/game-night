// The rare cases of the rules in the phone's own games. The rules are taken out of the game's file and run without the app.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');

/* these functions and constants of a game, as they stand in its file */
function rules(file, names, around = {}) {
  const code = fs.readFileSync(path.join(__dirname, '../src/js/games', file), 'utf8'),
    parts = names.map(name => {
      const at = code.search(new RegExp(`^(async )?(function|const) ${name}\\b`, 'm'));
      assert.ok(at >= 0, `${name} is not in ${file}`);
      const rest = code.slice(at),
        end = rest.startsWith('const') ? rest.search(/;\n(?=\S|$)/) + 1 : rest.search(/\n}\n/) + 2;
      return rest.slice(0, end);
    });
  const box = vm.createContext({ ...around });
  vm.runInContext(`${parts.join('\n')}\nthis.out = { ${names.join(', ')} };`, box);
  return box.out;
}
const plain = x => JSON.parse(JSON.stringify(x));

test('Gin Rummy: leftovers go where they save the most points', () => {
  const { ginLayoff, ginAnswer } = rules('gin-rummy/game.js', ['cardPoints', 'ginMelds', 'ginLayoff', 'ginAnswer'], {
    RANKS: ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],
    rankOf: c => c.slice(0, -1),
    suitOf: c => c.slice(-1),
  });
  const table = [
    ['8S', '8D', '8C'],
    ['5H', '6H', '7H'],
  ];
  // on the run, the 8 of hearts lets the 9 and 10 follow
  assert.deepEqual(plain(ginLayoff(table, ['8H', '9H', '10H']).rest), []);
  // three kings stay a group and the 7 goes on the knocker's sevens
  const answer = ginAnswer([['7S', '7D', '7C']], ['KS', 'KD', 'KC', '7H']);
  assert.equal(answer.dw, 0);
});

test('8 Ball: the break and the last ball', () => {
  const { poolResolve } = rules('pool/game.js', ['PL', 'ballKind', 'spotEight', 'poolResolve'], {
    me: 'p1',
    other: p => (p === 'p1' ? 'p2' : 'p1'),
    nameOf: p => p,
  });
  const balls = down => Array.from({ length: 16 }, (_, n) => ({ n, x: 12 + n * 5, y: 120, in: down.includes(n) }));
  const shot = (g, pk, first, before = []) =>
    poolResolve({ groups: {}, ...g }, { pk, first, b: balls([...before, ...pk]) }, balls(before));
  const solids = { groups: { p1: 'solid', p2: 'stripe' }, lastShot: { id: 1 } },
    low = [1, 2, 3, 4, 5, 6, 7];

  const eightOnBreak = shot({}, [8], 1);
  assert.equal(eightOnBreak.status, undefined);
  assert.equal(eightOnBreak.balls[8].in, 0);
  assert.equal(eightOnBreak.turn, 'p1');
  const withCue = shot({}, [8, 0], 1);
  assert.deepEqual([withCue.status, withCue.turn, withCue.hand], [undefined, 'p2', true]);

  const oneOnBreak = shot({}, [3], 1);
  assert.deepEqual([oneOnBreak.groups.p1, oneOnBreak.turn], [null, 'p1']);
  assert.equal(shot({ lastShot: { id: 1 } }, [3], 3).groups.p1, 'solid');

  assert.equal(shot(solids, [8], 8, low).winner, 'p1');
  assert.equal(shot(solids, [8], 12, low).winner, 'p2'); // hit the other player's ball first
  assert.equal(shot(solids, [8, 0], 8, low).winner, 'p2');
  assert.equal(shot(solids, [8], 1, low.slice(1)).winner, 'p2');
});

test('Jenga: there is always a block to pull', () => {
  const names = [
    ...fs
      .readFileSync(path.join(__dirname, '../src/js/games/jenga/rules.js'), 'utf8')
      .matchAll(/^(?:const|function) (\w+)/gm),
  ];
  const { canPullBlock, towerRiskOf, towerFail } = rules(
    'jenga/rules.js',
    names.map(m => m[1]),
  );
  const can = tower => tower.flatMap((row, lv) => [0, 1, 2].filter(i => canPullBlock(tower, lv, i)).map(i => [lv, i]));
  const worn = ['101', '010', '101', '010', '101', '111'];
  assert.ok(can(worn).length > 0);
  for (const [lv, i] of can(worn)) assert.ok(towerFail(towerRiskOf(worn, lv, i, 5)) > 1); // and that one makes it fall
  const fresh = Array(8).fill('111');
  for (const [lv, i] of can(fresh)) assert.ok(towerFail(towerRiskOf(fresh, lv, i, 5)) < 0.2);
});

test('Candy Land: a color with no squares left leads to the castle', () => {
  const colors = [0, 1, 2, 0, 1, 2, 3];
  const { candyMove } = rules('candy-land/game.js', ['candyNext', 'candyMove'], {
    CANDY_COLORS: colors,
    CANDY_SQUARES: colors.length,
  });
  assert.equal(candyMove(0, 's0'), 3);
  assert.equal(candyMove(3, 's0'), 6);
  assert.equal(candyMove(0, 'd0'), 6);
  assert.equal(candyMove(5, 'p2'), 2);
});

test('Mexican Train: the round goes on while a pass opens a train somebody can use', async () => {
  let ended = false,
    saved = null;
  const { trainPass } = rules('dominos/game.js', ['trainPass'], {
    me: 'p1',
    other: () => 'p2',
    // a train can be used by its owner, or by anybody once it is open
    trainLegal: (g, p) =>
      g.hands[p].flatMap(s =>
        Object.keys(g.trains).filter(t => s.includes(g.trains[t].end) && (t === p || g.trains[t].open)),
      ),
    trainRoundEnd: () => (ended = true),
    shotId: () => 1,
    ui: { g: {} },
    setTimeout: () => 0,
    upd: (_, patch) => (saved = patch),
    replaceFields: (_, patch) => patch,
  });
  const game = mine => ({
    bone: [],
    hands: { p1: [mine], p2: ['3-4'] },
    trains: { p1: { end: 9, open: false }, p2: { end: 1, open: false } },
  });
  await trainPass(game('1-2'), {});
  assert.deepEqual([ended, saved.turn], [false, 'p2']);
  await trainPass(game('5-6'), {});
  assert.equal(ended, true);
});

test('Bowling: known games, and random ones counted a second way', () => {
  const { bowlScore } = rules('bowling/score.js', ['bowlScore']);
  const total = (rolls, frames = 10) => bowlScore(rolls, frames).tot;
  // the plain way: ten pins in a frame earn the next one or two rolls as well
  const count = (rolls, frames) => {
    let sum = 0,
      at = 0;
    for (let f = 0; f < frames; f++) {
      const [a, b, c = 0] = rolls.slice(at);
      sum += a + b + (a === 10 || a + b === 10 ? c : 0);
      at += a === 10 ? 1 : 2;
    }
    return sum;
  };
  assert.equal(total(Array(12).fill(10)), 300);
  assert.equal(total(Array(21).fill(5)), 150);
  assert.equal(total([...Array(18).fill(0), 10, 0, 10]), 20);
  for (let game = 0; game < 2000; game++) {
    const rolls = [],
      frames = 1 + (game % 10),
      hit = pins => (Math.random() < 0.4 ? pins : Math.floor(Math.random() * (pins + 1)));
    for (let f = 0; f < frames; f++) {
      const a = hit(10);
      rolls.push(a);
      if (f < frames - 1) {
        if (a < 10) rolls.push(hit(10 - a));
        continue;
      }
      const b = hit(a === 10 ? 10 : 10 - a);
      rolls.push(b);
      if (a === 10 || a + b === 10) rolls.push(hit(a === 10 && b < 10 ? 10 - b : 10));
    }
    assert.equal(total(rolls, frames), count(rolls, frames), rolls.join(' '));
  }
});

test('Mancala: no seed is lost, a lap skips the other store, the last seeds go to their owner', () => {
  const { sowPits } = rules('mancala/game.js', ['sowPits']);
  for (let game = 0; game < 500; game++) {
    let b = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0],
      who = 'p1',
      over = false;
    for (let move = 0; move < 500 && !over; move++) {
      const pits = [0, 1, 2, 3, 4, 5].map(i => i + (who === 'p1' ? 0 : 7)).filter(i => b[i]);
      assert.ok(pits.length, 'the player on turn always has a move');
      const r = sowPits(b, pits[Math.floor(Math.random() * pits.length)], who);
      assert.equal(
        r.b.reduce((x, y) => x + y),
        48,
      );
      b = r.b;
      over = r.done;
      if (!r.extra) who = who === 'p1' ? 'p2' : 'p1';
    }
    assert.ok(over);
    assert.equal(b[6] + b[13], 48);
  }
  const lap = sowPits([0, 1, 0, 0, 0, 8, 0, 1, 1, 1, 1, 1, 1, 0], 5, 'p1');
  assert.equal(lap.b[13], 0);
});

test('Word Duel: a letter is marked only as often as the word has it', () => {
  const { wordFeedback } = rules('word-duel/game.js', ['wordFeedback']);
  assert.equal(wordFeedback('LLAMA', 'HELLO').join(''), 'ppaaa');
  assert.equal(wordFeedback('ALLEY', 'HELLO').join(''), 'apcpa');
  assert.equal(wordFeedback('HELLO', 'HELLO').join(''), 'ccccc');
});
