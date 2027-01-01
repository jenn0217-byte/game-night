// The phone's own board brains, straight from the source: Hard beats Easy, and still loses now and then.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm');

const read = file => fs.readFileSync(path.join(__dirname, '../src/js', file), 'utf8'),
  other = seat => (seat === 'p1' ? 'p2' : 'p1'),
  pickOne = list => list[Math.floor(Math.random() * list.length)];
const page = vm.createContext({
  Math,
  console,
  botEngine: { B: {}, pickR: pickOne },
  me: 'p1',
  other,
  ui: { g: {} },
  mmPeekOn: () => false,
  report(error) {
    throw error;
  },
});
vm.runInContext(read('games/mancala/game.js').split('G.mancala')[0] + '\n' + read('bots/boards.js'), page);
const brains = page.botEngine.B;

const drop = (board, col, piece) => {
  for (let i = 35 + col; i >= 0; i -= 7) if (board[i] === '.') return board.slice(0, i) + piece + board.slice(i + 1);
  return board;
};
const four = (board, piece) => {
  const at = (r, c) => r >= 0 && r < 6 && c >= 0 && c < 7 && board[r * 7 + c] === piece;
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 7; c++)
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1],
      ])
        if ([0, 1, 2, 3].every(n => at(r + dr * n, c + dc * n))) return true;
  return false;
};
// each: a new game, the moves a seat has, and playing one (returns the winner, 'tie', or nothing yet)
const RULES = {
  c4: {
    start: () => ({ board: '.'.repeat(42) }),
    moves: game =>
      [0, 1, 2, 3, 4, 5, 6].filter(c => game.board[c] === '.').map(c => ({ a: 'c4-drop', ds: { c: String(c) } })),
    play(game, seat, move) {
      const piece = seat === 'p1' ? '1' : '2';
      game.board = drop(game.board, +move.ds.c, piece);
      game.turn = other(seat);
      if (four(game.board, piece)) return seat;
      return game.board.includes('.') ? null : 'tie';
    },
  },
  mancala: {
    start: () => ({ b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0] }),
    moves: (game, seat) =>
      [0, 1, 2, 3, 4, 5]
        .map(i => i + (seat === 'p1' ? 0 : 7))
        .filter(i => game.b[i])
        .map(i => ({ a: 'mancala-go', ds: { i: String(i) } })),
    play(game, seat, move) {
      const next = page.sowPits(game.b, +move.ds.i, seat);
      game.b = next.b;
      game.turn = next.extra ? seat : other(seat);
      if (!next.done) return null;
      return next.b[6] === next.b[13] ? 'tie' : next.b[6] > next.b[13] ? 'p1' : 'p2';
    },
  },
};

for (const key of Object.keys(RULES))
  test(`${key}: Hard beats Easy, and nobody is unbeatable`, () => {
    let hard = 0,
      easy = 0;
    const games = 120;
    for (let i = 0; i < games; i++) {
      const rules = RULES[key],
        game = Object.assign(rules.start(), { status: 'active', turn: i % 2 ? 'p1' : 'p2', bot: { lvl: 'med' } }),
        best = (i >> 1) % 2 ? 'p1' : 'p2',
        memory = { p1: {}, p2: {} };
      let winner = null;
      while (!winner) {
        const seat = (page.me = game.turn),
          move = brains[key].pick(game, rules.moves(game, seat), seat === best ? 'hard' : 'easy', memory[seat]);
        winner = rules.play(game, seat, move);
      }
      if (winner === best) hard++;
      else if (winner !== 'tie') easy++;
    }
    assert.ok(hard > easy * 2, `Hard won ${hard}, Easy won ${easy}`);
    assert.ok(easy > 0, 'Hard never lost');
  });

/* Go Fish is mostly luck, so it takes many games: Hard remembers who asked for what, and must be ahead of Easy */
test('fish: Hard remembers what was asked and wins more than Easy', () => {
  const rankOf = (page.rankOf = card => card.slice(0, -1)),
    RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const won = { hard: 0, easy: 0 };
  for (let round = 0; round < 1200; round++) {
    const deck = RANKS.flatMap(rank => ['S', 'H', 'D', 'C'].map(suit => rank + suit))
      .map(card => [Math.random(), card])
      .sort((a, b) => a[0] - b[0])
      .map(pair => pair[1]);
    const levels = round % 2 ? { p1: 'hard', p2: 'easy' } : { p1: 'easy', p2: 'hard' },
      books = { p1: 0, p2: 0 },
      game = { hands: { p1: deck.splice(0, 7), p2: deck.splice(0, 7) }, deck, log: [] };
    const layBooks = () => {
      let laid = null;
      for (const seat of ['p1', 'p2'])
        for (const rank of RANKS)
          if (game.hands[seat].filter(card => rankOf(card) === rank).length === 4) {
            game.hands[seat] = game.hands[seat].filter(card => rankOf(card) !== rank);
            books[seat]++;
            laid = rank;
          }
      return laid;
    };
    layBooks();
    let seat = round % 4 < 2 ? 'p1' : 'p2';
    for (let asks = 0; asks < 1000 && books.p1 + books.p2 < 13; asks++) {
      for (const who of ['p1', 'p2']) if (!game.hands[who].length && deck.length) game.hands[who].push(deck.shift());
      if (!game.hands[seat].length) seat = other(seat);
      page.me = seat;
      const choices = [...new Set(game.hands[seat].map(rankOf))].map(r => ({ a: 'fish-ask', ds: { r } })),
        r = brains.fish.pick(game, choices, levels[seat]).ds.r,
        got = game.hands[other(seat)].filter(card => rankOf(card) === r),
        f = got.length ? null : deck.shift() || null;
      game.hands[other(seat)] = game.hands[other(seat)].filter(card => rankOf(card) !== r);
      game.hands[seat].push(...got, ...(f ? [f] : []));
      game.log = [{ by: seat, r, got, f, book: layBooks() }, ...game.log].slice(0, 12);
      if (!got.length && (!f || rankOf(f) !== r)) seat = other(seat);
    }
    won[levels[books.p1 > books.p2 ? 'p1' : 'p2']]++;
  }
  assert.ok(won.hard > won.easy * 1.15, `Hard won ${won.hard}, Easy won ${won.easy}`);
});

/* Word Search against the clock: the computer looks for its words like a person, from the moment the race starts */
const wordRace = (level, diff, yourSeconds) => {
  const words = Array.from({ length: { easy: 6, med: 8, expert: 12 }[diff] }, (_, i) => ({
    w: 'W' + i,
    dr: i % 3 === 0 ? 1 : 0,
    dc: 1,
  }));
  const game = { status: 'active', mode: 'race', diff, words },
    memory = {},
    found = {},
    mark = {};
  Object.assign(page, { wsF: () => found, wordSearchOver: () => false, wordSearchTimed: () => false, me: 'p2' });
  Object.assign(page, {
    now: () => 0,
    games: [],
    wordSearchEndPatch: () => null,
    upd: async (g, p) => Object.assign(mark, p),
  });
  const yours = () => yourSeconds * 1000 * (0.4 + Math.random() * 1.2);
  let computerAt = 1500,
    youAt = yours(),
    first = null,
    score = { you: 0, computer: 0 };
  while (score.you + score.computer < words.length) {
    if (youAt < computerAt) {
      found[pickOne(words.filter(p => !found[p.w])).w] = 'p1';
      score.you++;
      youAt += yours();
      continue;
    }
    const move = page.botEngine.B.ws.pick(game, [], level, memory);
    mark.found = null;
    move.fn(game);
    if (mark.found) {
      Object.assign(found, mark.found);
      score.computer++;
      if (first == null) first = computerAt;
    }
    computerAt += page.botEngine.B.ws.think;
  }
  return { ...score, first };
};
test('Word Search: the computer needs time for its first word, and its level counts', () => {
  vm.runInContext(read('bots/words.js'), page);
  const wins = (level, diff, seconds) => {
    let n = 0;
    for (let i = 0; i < 400; i++) {
      const race = wordRace(level, diff, seconds);
      assert.ok(race.first == null || race.first > 5000, `first word after ${race.first} ms`);
      if (race.you > race.computer) n++;
    }
    return n / 400;
  };
  for (const [diff, seconds] of [
    ['easy', 9],
    ['med', 13],
    ['expert', 17],
  ]) {
    const [easy, medium, hard] = ['easy', 'med', 'hard'].map(level => wins(level, diff, seconds));
    if (process.env.SHOW) console.log(diff, seconds, easy, medium, hard);
    assert.ok(easy > medium && medium > hard, `${diff}: you win ${easy}, ${medium}, ${hard}`);
    assert.ok(easy < 0.995 && hard > 0.05, `${diff}: never a sure thing (${easy}, ${hard})`);
  }
});

test('arcade games: the computer only posts scores a run can really bring', async () => {
  const posts = [],
    arcade = vm.createContext({
      Math,
      Object,
      Set,
      console,
      botEngine: { B: {}, pickR: pickOne, ls: () => null },
      me: 'p2',
      other,
      ARS: null,
      attempt: run => run(),
      games: [],
      store: { remote: [], update: async (id, patch) => posts.push(patch.res.p2.score) },
      now: () => 0,
      ARC: { snake: { scoreStep: 10 }, salon: { scoreLeast: 28 }, stack: {} },
      G: { snake: {}, salon: {}, stack: {} },
    });
  vm.runInContext(read('bots/arcade.js'), arcade);
  const scores = async (key, mine, level) => {
    posts.length = 0;
    for (let i = 0; i < 200; i++) {
      const game = { id: 'g', type: key, status: 'active', res: { p1: { score: mine } } };
      await arcade.botEngine.B[key].pick(game, [], level, {}).fn(game);
    }
    return posts.slice();
  };
  for (const mine of [0, 10, 40, 130, 900])
    for (const level of ['easy', 'med', 'hard']) {
      const snake = await scores('snake', mine, level);
      assert(
        snake.every(score => score >= 0 && score % 10 === 0),
        `Snake after ${mine}: ${snake.find(s => s % 10)}`,
      );
      if (mine) assert(!snake.includes(mine), `Snake after ${mine}: no accidental ties`);
      const salon = await scores('salon', mine, level);
      assert(
        salon.every(score => score === 0 || score >= 28),
        `Pet Salon after ${mine}: ${salon.find(s => s && s < 28)}`,
      );
      if (mine > 40) assert(snake.some(s => s < mine) && snake.some(s => s > mine), 'neither side always wins');
    }
  assert((await scores('stack', 7, 'med')).every(score => Math.abs(score - 7) <= 2 && score !== 7));
});

/* Paintball against somebody who moves anywhere and mostly shoots at where the computer stands now */
test('paintball: games have a winner, Easy lets you win and Hard is hard', () => {
  const field = vm.createContext({ Math, Date, other, me: 'p1', KO: {}, G: {}, botEngine: { B: {}, pickR: pickOne } });
  const turnCanvas = read('app/turn-canvas.js'),
    at = turnCanvas.indexOf('function seededRandom');
  vm.runInContext(turnCanvas.slice(at, turnCanvas.indexOf('\n}\n', at) + 3), field);
  const rules = read('games/paintball/game.js'),
    last = rules.indexOf('function paintballNew');
  vm.runInContext(rules.slice(0, rules.indexOf('\n}\n', last) + 3), field);
  vm.runInContext(
    'globalThis.DIRS = PAINTBALL_FIELD.DIRS;' + read('bots/arcade.js').split('/*\n * bots, arcade')[0],
    field,
  );
  const person = (game, seat) => {
    const squares = field.paintballReach(game, game.pos[seat], 2).concat([game.pos[seat]]),
      [x, y] = game.pos[other(seat)],
      plans = squares.flatMap(to => [...field.DIRS].map(dir => ({ to, dir }))),
      good = plans.filter(plan =>
        field.paintballRay(game, plan.to, plan.dir).cells.some(cell => cell[0] === x && cell[1] === y),
      );
    return pickOne(good.length && Math.random() < 0.85 ? good : plans);
  };
  const play = level => {
    const games = 240,
      result = { person: 0, computer: 0, tie: 0 };
    for (let i = 0; i < games; i++) {
      const you = i % 2 ? 'p1' : 'p2',
        game = { status: 'active', ...field.paintballNew() };
      while (game.status === 'active') {
        field.me = other(you);
        let plan = null;
        field.store = { update: async (id, patch) => (plan = patch['a' + field.me]) };
        field.botEngine.B.paint.pick(game, [], level).fn(game);
        Object.assign(
          game,
          field.paintballResolve({ ...game, ['a' + you]: person(game, you), ['a' + field.me]: plan }),
        );
      }
      result[game.winner === 'tie' ? 'tie' : game.winner === you ? 'person' : 'computer'] += 1 / games;
    }
    return result;
  };
  const easy = play('easy'),
    medium = play('med'),
    hard = play('hard'),
    all = JSON.stringify({ easy, medium, hard });
  if (process.env.SHOW) console.log(all);
  assert.ok(easy.person > easy.computer && hard.computer > hard.person, all);
  assert.ok(medium.person > 0.15 && medium.computer > 0.2, all);
  assert.ok(Math.max(easy.tie, medium.tie, hard.tie) < 0.5, all);
});

test('simon: the computer never slips on the first three colors, and Easy slips sooner than Hard', async () => {
  const field = vm.createContext({ Math, other, me: 'p2', G: {}, attempt() {}, botEngine: { B: {}, pickR: pickOne } });
  vm.runInContext(read('bots/arcade.js').split('/*\n * bots, arcade')[0], field);
  const slips = async (length, level) => {
    let count = 0;
    field.store = { update: async (id, patch) => (count += patch.slip ? 1 : 0) };
    const game = { id: 'one', seq: Array(length).fill(1) };
    for (let i = 0; i < 400; i++) await field.botEngine.B.simon.pick(game, [], level).fn(game);
    return count;
  };
  assert.equal(await slips(3, 'easy'), 0);
  assert.ok((await slips(8, 'easy')) > (await slips(8, 'hard')) * 1.5);
});
