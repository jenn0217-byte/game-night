// Every finished game counts once, for the right person, and every page and both phones say the same about it.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

const MINUTE = 60000,
  DAY = 24 * 60 * MINUTE,
  NOON = Date.UTC(2026, 11, 30, 17); // after the day every way to play started to count
let app;
before(async () => {
  app = await start();
});
after(() => app.close());

/* the app with these finished games in the shared room, on the phone of p1 or p2 */
async function phone(games, { me = 'p1', kept = {}, chars } = {}) {
  const page = await app.open({
    ready: p =>
      p.addInitScript(
        ([list, seat, saved, looks]) => {
          if (window.top !== window || localStorage.getItem('test-ready')) {
            if (window.top !== window) return;
          } else {
            localStorage.setItem('test-ready', '1');
            localStorage.setItem('gn2-me', seat);
            localStorage.setItem('gn-welcomed-' + seat, '1');
            for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v);
          }
          const put = setInterval(() => {
            if (!window.__db) return;
            clearInterval(put);
            for (const [id, game] of Object.entries(list)) window.__db[`gn/testroom1234/games/${id}`] = game;
            if (looks) window.__db['gn/testroom1234/meta/chars'] = looks;
          }, 1);
        },
        [games, me, kept, chars],
      ),
  });
  const count = Object.values(games).filter(g => !g.pl || g.pl.includes(me)).length;
  await until(() => page.evaluate(n => window.PlayerStats.compute().ev.length >= n, count), 'the games');
  return page;
}
let n = 0;
const game = (type, winner, more) => {
  const end = NOON + n++ * MINUTE;
  return { type, status: 'done', winner, by: 'p1', createdAt: end - MINUTE, finishedAt: end, updatedAt: end, ...more };
};
const tv = (type, winner, more) => game('tv-' + type, winner, { tv: true, title: type, pl: ['p1', 'p2'], ...more });
const alone = (type, seat, won) =>
  game('tv-vb-' + type, won ? seat : 'other', { tv: true, vb: true, title: type, pl: [seat] });
const saved = page =>
  page.evaluate(() =>
    Object.entries(window.__db)
      .filter(([path]) => /\/games\//.test(path))
      .map(([path, g]) => ({ id: path.split('/').pop(), ...g })),
  );

/* 3 to 2 for p1 against p2, a tie, and a lot that is not between the two of them */
const MIXED = () => ({
  a: game('c4', 'p1'),
  b: game('c4', 'p2'),
  c: game('ttt', 'p1'),
  d: tv('tvbowl', 'p1'),
  e: tv('tvbowl', 'p2'),
  f: game('dots', 'tie'),
  g: alone('c4', 'p1', false),
  h: alone('c4', 'p1', false),
  i: alone('c4', 'p2', true),
  j: tv('tvhang', 'other'), // a friend won
  k: tv('tvadv', 'tie', { coop: 'win' }),
  l: tv('tvadv', 'tie', { coop: 'lose' }),
  m: tv('tvbowl', 'p1', { pl: ['p1'] }), // against friends, p2 was not there
});
test('both phones agree on who leads, and games against the computer are nobody else’s wins', async () => {
  const see = page =>
    page.evaluate(() => {
      const S = window.PlayerStats,
        room = S.rooms()[0].k,
        c = S.compute();
      const { w, l, t } = S.rivalry(room);
      const each = Object.values(c.per).reduce(
        (sum, p) => {
          for (const x of Object.values(p.opp)) for (const k of 'wlt') sum[k] += x[k];
          return sum;
        },
        { w: 0, l: 0, t: 0 },
      );
      return { room: { w, l, t }, each, games: c.games, wins: c.wins, crown: S.crowns()['tv-vb-c4'] };
    });
  const list = MIXED(),
    one = await phone(list),
    two = await phone(list, { me: 'p2' }),
    [a, b] = [await see(one), await see(two)];
  assert.deepEqual(a.room, { w: 3, l: 2, t: 1 });
  assert.deepEqual(a.each, a.room);
  assert.deepEqual(b.room, { w: 2, l: 3, t: 1 });
  assert.deepEqual(b.each, b.room);
  assert.deepEqual([a.games, a.wins, b.games, b.wins], [12, 5, 10, 4]);
  assert.equal(a.crown.name, 'The computer');
  // People and the profile card
  await one.evaluate(() => document.querySelector('.tabbar button[data-t="people"], .tabbar [data-t="ppl"]')?.click());
  const people = await until(
    () => one.evaluate(() => (document.body.innerText.match(/You lead \d+ to \d+/) || [])[0]),
    'the score on People',
  );
  assert.equal(people, 'You lead 3 to 2');
  for (const page of [one, two]) {
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
});

test('this week is the same on both phones', async () => {
  const now = Date.now(),
    list = MIXED();
  for (const g of Object.values(list)) g.finishedAt = g.updatedAt = now - 1000;
  const wins = async me => {
    const page = await phone(list, { me }),
      rows = await page.evaluate(() => window.PlayerStats.week().list.map(x => [x.who === 'me', x.w]));
    await page.context().close();
    return Object.fromEntries(rows);
  };
  assert.deepEqual(await wins('p1'), { true: 5, false: 4 });
  assert.deepEqual(await wins('p2'), { true: 4, false: 5 });
});

test('Mini Golf and Tennis on one phone are saved and paid once', async () => {
  const page = await phone({});
  const results = [
    { g3d: 'over', win: true, tie: false, players: 2, course: 'pirate', ms: 6 * MINUTE },
    { g3d: 'over', win: false, tie: true, players: 3, ms: 6 * MINUTE },
    { tn3d: 'over', win: false, games: 1, lost: 2, level: 'normal', ms: 5 * MINUTE },
  ];
  for (const r of results) await page.evaluate(m => window.postMessage(m, '*'), r);
  const list = await until(async () => {
    const all = await saved(page);
    return all.length >= 3 && all;
  }, 'the saved games');
  assert.deepEqual(
    list.map(g => [g.type, g.winner, g.pl.join(), Math.round((g.finishedAt - g.createdAt) / MINUTE)]).sort(),
    [
      ['tv-vb-golf', 'p1', 'p1', 6],
      ['tv-vb-golf', 'tie', 'p1', 6],
      ['tv-vb-tennis', 'other', 'p1', 5],
    ],
  );
  await until(() => page.evaluate(() => window.PlayerStats.compute().games === 3), 'the games in Stats');
  // the end page of the game says what it paid
  await page.evaluate(() => {
    const overlay = Object.assign(document.createElement('div'), { id: 'tn3d' });
    overlay.innerHTML = `<iframe srcdoc='<div class="tnover"><button class="btn big">Play again</button></div>'></iframe>`;
    document.body.append(overlay);
    window.postMessage({ tn3d: 'over', win: true, ms: 5 * 60000 }, '*');
  });
  await page.frameLocator('#tn3d iframe').locator('.paid').waitFor();
  assert.match(await page.frameLocator('#tn3d iframe').locator('.paid').innerText(), /\+\d+ coins[^]*Bronze cup!/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('a game against the computer counts once, also when the app was closed right after it', async () => {
  const over = { ...game('c4', 'p1'), bot: { seat: 'p2', lvl: 'med' } },
    before = { ...over, finishedAt: Date.UTC(2026, 11, 20), updatedAt: Date.UTC(2026, 11, 20) },
    open = { ...over, status: 'active', winner: null };
  const page = await phone({}, { kept: { 'gn2-practice': JSON.stringify({ games: { over, before, open } }) } });
  await until(async () => (await saved(page)).length, 'the game from last time');
  await page.waitForTimeout(3500);
  const list = await saved(page);
  assert.deepEqual(
    list.map(g => [g.id, g.type, g.winner]),
    [['vb-over', 'tv-vb-c4', 'p1']],
  );
  // opened again: the same game is not saved a second time
  await page.reload();
  await page.waitForFunction(() => window.PlayerStats && document.querySelector('.tabbar'));
  await page.waitForTimeout(7000);
  assert.deepEqual(await saved(page), []);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('the card after a win against the computer shows the coins and the cup it brought', async () => {
  const page = await phone({});
  await page.evaluate(() => window.BotGames.start('gin', 'easy'));
  await page.waitForFunction(() => window.BotGames.cur());
  await page.evaluate(async () => {
    window.BotGames.step = async () => {};
    await window.BotGames.doAs(window.BotGames.cur(), {
      fn: g => {
        const cards = (hand, dw) => ({ melds: [hand.slice(0, 7)], dead: hand.slice(7, 10), dw, laid: [] });
        g.res = { by: 'p1', win: 'p1', pts: 38, h: { p1: cards(g.hp1, 6), p2: cards(g.hp2, 44) } };
        Object.assign(g, { status: 'done', winner: 'p1' });
      },
    });
  });
  const news = page.locator('body > .chres .gss-pills');
  await news.getByText('Counting your coins').waitFor();
  await news.getByText('Bronze cup!').waitFor();
  assert.match(await news.innerText(), /\+\d+ · \d+/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

const TV_ONLY = 'tvparty headsup witty bluff trivia judges madlibs codenames tvdance tvlaser cats tvadv jigsaw spooky';
const ALL =
  'clue race life trail slides battle who mtrain tanks knock paint paintrush simon dg bb pong hockey rps bubble ice surgeon bingo pinball diner dance rock stack snake hopper roadhop piano flick skee tilt gin memory fish derby qb soccer kart tennis boxing cornhole pool golf bowl hoops cup archery ws xword hang wordle mancala ttt uttt dots c4 tvdarts retrobowl mystery ornament chimney snowman sled ' +
  TV_ONLY;
test('every achievement, badge and trophy can be earned', async () => {
  const list = {};
  let end = Date.UTC(2027, 0, 1, 17);
  const add = (type, winner, more) => {
    end += 3 * MINUTE;
    list['g' + String(Object.keys(list).length).padStart(4, '0')] = {
      ...game(type, winner, more),
      createdAt: end - 2 * MINUTE,
      finishedAt: end,
      updatedAt: end,
    };
  };
  const scores = (a, b) => ({ res: { p1: { score: a }, p2: { score: b } } });
  // losing first, then every game once, some against the computer, some on the big screen
  for (let i = 0; i < 50; i++) add('rps', 'p2', scores(99, 100));
  for (const k of ALL.split(' ')) {
    if (TV_ONLY.split(' ').includes(k)) add('tv-' + k, 'p1', { tv: true, title: k, pl: ['p1', 'p2'] });
    else if (/^(golf|clue|life|race|tvdarts|retrobowl|mystery|ornament|chimney|snowman|sled)$/.test(k))
      add('tv-vb-' + k, 'p1', { tv: true, vb: true, title: k, pl: ['p1'] });
    else add(k, 'p1', scores(100, 99));
  }
  // an evening a day for a month, one of them late at night
  for (let d = 0; d < 32; d++) {
    end = +new Date(2027, 0, 5 + d, d === 9 ? 1 : 12);
    for (let i = 0; i < 21; i++) add(i % 2 ? 'c4' : 'kart', 'p1', scores(200 + d, 100));
  }
  const page = await phone(list);
  await page.clock?.setFixedTime?.(end + 5 * DAY);
  const got = await page.evaluate(() => {
    const c = window.PlayerStats.compute();
    delete c.memo.a2;
    const t = window.Wallet.trophies(),
      a = window.Wallet.countAchievements();
    return {
      missing: a.list.filter(x => !x.ok).map(x => [x.id, x.cur, x.max]),
      badges: a.coins - a.list.reduce((sum, x) => sum + (x.ok ? x.coins : 0), 0),
      medals: t.arc.filter(x => !x.n).map(x => x.id),
      c4: t.games.find(g => g.type === 'c4').got,
    };
  });
  assert.deepEqual(got, { missing: [], badges: 16 * 25, medals: [], c4: [true, true, true, true] });
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('a Diamond stays after a run of losses', async () => {
  const list = {};
  for (let i = 0; i < 40; i++) list['w' + i] = game('c4', 'p1');
  for (let i = 0; i < 60; i++) list['x' + i] = game('c4', 'p2');
  const page = await phone(list);
  const got = await page.evaluate(() => [
    window.PlayerStats.skillOf('c4') < 1000,
    window.Wallet.trophies().games.find(g => g.type === 'c4').got[3],
  ]);
  assert.deepEqual(got, [true, true]);
  await page.context().close();
});

test('coins, trophies and what was bought are the same on a new phone', async () => {
  const list = {};
  for (let i = 0; i < 30; i++) list['w' + i] = game(i % 2 ? 'c4' : 'ttt', 'p1');
  const see = page =>
    page.evaluate(() => ({
      coins: window.Wallet.coins(),
      left: window.Wallet.S.left(),
      own: window.Wallet.S.load().own,
      trophies: window.Wallet.trophies().n,
      level: window.PlayerStats.level().L,
    }));
  const page = await phone(list, { chars: { p1: { skin: 1, shop: { own: ['w-cape'], wear: {}, gcol: {} } } } }),
    first = await until(async () => {
      const s = await see(page);
      return s.own.length && s;
    }, 'what was bought');
  assert.ok(first.left < first.coins);
  const room = await page.evaluate(() => JSON.parse(JSON.stringify(window.__db)));
  await page.context().close();
  const next = await phone(list, { chars: room['gn/testroom1234/meta/chars'] });
  await until(async () => (await see(next)).own.length, 'what was bought');
  assert.deepEqual(await see(next), first);
  await next.context().close();
});
test('coins given as a gift can be spent, stay after a purchase and leave the history alone', async () => {
  const list = { w0: game('c4', 'p1'), w1: game('ttt', 'p1') },
    look = gift => ({ p1: { skin: 1, shop: { own: ['w-cape'], wear: {}, gcol: {}, ...gift } } }),
    see = page =>
      page.evaluate(() => ({
        left: window.Wallet.S.left(),
        off: window.Wallet.off(),
        played: window.Wallet.coins(),
        trophies: window.Wallet.trophies().n,
        xp: window.PlayerStats.level().xp,
      }));
  const seen = [];
  for (const gift of [{}, { gift: 5000 }]) {
    const page = await phone(list, { chars: look(gift) });
    await until(() => page.evaluate(() => window.Wallet.S.load().own.length), 'what was bought');
    seen.push(await see(page));
    if (gift.gift) {
      // buying something, and an old copy of the character without the gift, both keep it
      const kept = await page.evaluate(async () => {
        const shop = window.Wallet.S.load(),
          soon = () => new Promise(done => setTimeout(done, 400));
        window.Wallet.S.save({ ...shop, own: [...shop.own, 'h-party'] });
        await soon();
        window.Wallet.S.save({ own: ['w-cape'], wear: {}, gcol: {} });
        await soon();
        return window.__db['gn/testroom1234/meta/chars'].p1.shop;
      });
      assert.equal(kept.gift, 5000);
      assert.deepEqual(kept.own.sort(), ['h-party', 'w-cape']);
    }
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
  const [before, after] = seen;
  assert.equal(after.off - before.off, 5000);
  assert.ok(after.left > 4000 && after.left <= 5000 + before.played);
  for (const same of ['played', 'trophies', 'xp']) assert.equal(after[same], before[same]);
});

test('two others tie for first place: a loss for the last one, on both phones', async () => {
  const games = {
    a: tv('tvbowl', 'tie', { first: ['p2'], with: ['Ann'], n: 3 }), // p2 and Ann, p1 came last
    b: tv('tvbowl', 'tie', { first: ['p1', 'p2'], with: ['Ann'], n: 3 }),
    c: tv('tvbowl', 'tie', { n: 3 }), // all three
  };
  const see = page =>
    page.evaluate(() => {
      const S = window.PlayerStats,
        stats = S.compute(),
        { w, l, t } = S.rivalry(S.rooms()[0].k);
      return { how: stats.ev.map(e => e.S), duel: [w, l, t], coins: Wallet.forEv(stats.ev[0]).n };
    });
  const one = await phone(games),
    two = await phone(games, { me: 'p2' });
  assert.deepEqual(await see(one), { how: [0, 0.5, 0.5], duel: [0, 1, 2], coins: 10 });
  assert.deepEqual(await see(two), { how: [0.5, 0.5, 0.5], duel: [1, 0, 2], coins: 10 });
});
test('Stats and the Trophy Room show every game once, and no cup is lost', async () => {
  const games = {
    a: game('c4', 'p1'),
    b: tv('tvc4', 'p1'),
    c: alone('c4', 'p1', true),
    d: tv('tvbowl', 'p2', { points: { p1: 140, p2: 180 } }),
    e: tv('tvbowl', 'p1', { points: { p1: 165, p2: 90 } }),
    f: game('tv-vb-golf', 'p1', { tv: true, vb: true, title: 'golf', pl: ['p1'], points: { p1: 31 }, low: true }),
    g: game('tv-vb-golf', 'p1', { tv: true, vb: true, title: 'golf', pl: ['p1'], points: { p1: 28 }, low: true }),
  };
  const page = await phone(games);
  await page.evaluate(() => document.querySelector('.tabbar [data-t=stats]').click());
  await page.waitForSelector('.gss-t');
  const rows = await page.evaluate(() => [...document.querySelectorAll('.gss-t')].map(e => e.dataset.k));
  assert.deepEqual(rows, ['c4', 'bowl', 'golf']);
  const add = await page.evaluate(() => {
    const row = PlayerStats.byGame(),
      { n, arc } = Wallet.trophies(),
      gameCups = n - arc.reduce((sum, cup) => sum + cup.n, 0); // whether that evening's Game Night is over depends on the day of the test
    return [row.c4.w, row.c4.best, row.bowl.record.points, row.golf.record, gameCups];
  });
  assert.deepEqual(add, [3, 3, 165, null, 5]);
  await page.evaluate(() => document.querySelector('.gss-t[data-k=bowl]').click());
  await page.waitForSelector('.gss-gp');
  const text = await page.locator('.gss-gp').innerText();
  for (const words of ['165', 'best score', 'Won with 165', '1 win', '9 more wins for Silver'])
    assert.ok(text.includes(words), words);
  await page.evaluate(() => TrophyRoom.room('tro'));
  await page.waitForSelector('.trs-tg');
  const shelf = await page.evaluate(() => [
    [...document.querySelectorAll('.trs-room .trs-tg')].map(e => e.querySelector('b').textContent),
    document.querySelector('.trs-room .trs-tg .trs-cup em').textContent,
  ]);
  assert.deepEqual(shelf, [['Connect 4', 'Mini Golf', 'Bowling'], '×3']);
  // a tap on a game there opens its page
  await page.evaluate(() => document.querySelector('.trs-tg[data-tgame=golf]').click());
  await until(
    () => page.evaluate(() => /Mini Golf/.test((document.querySelector('.gss-gp') || {}).innerText)),
    'the page',
  );
  assert.equal(await page.evaluate(() => document.querySelector('.trs-room')), null);
  assert.deepEqual(page.problems, []);
});
test('the result card says which cup was won, or that one is close', async () => {
  const card = async wins => {
    const page = await phone(
      Object.fromEntries(
        Array.from({ length: wins }, (_, i) => [
          'w' + i,
          game('hoops', 'p1', {
            createdAt: Date.now() - (wins - i) * DAY,
            finishedAt: Date.now() - 2 * MINUTE - (wins - 1 - i) * DAY,
          }),
        ]),
      ),
    );
    await page.evaluate(() => document.querySelector('.tabbar [data-t=stats]').click());
    await page.waitForSelector('.rmain');
    await page.evaluate(() => document.querySelector('.rmain').click());
    await page.waitForSelector('body > .chres .gss-pills');
    const text = await page.locator('body > .chres .gss-pills').innerText();
    assert.deepEqual(page.problems, []);
    return text;
  };
  assert.match(await card(10), /Silver cup!/);
  assert.match(await card(7), /Silver in 3 wins/);
  assert.doesNotMatch(await card(4), /Silver/);
});
test('Darts on one phone and on the big screen share their cups from now on, never with less than before', async () => {
  const wins = (type, more, from) =>
    Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [
        type + i,
        { ...(more ? alone('tvdarts', 'p1', true) : tv('tvdarts', 'p1')), finishedAt: from + i * MINUTE },
      ]),
    );
  const cups = async from => {
    const page = await phone({ ...wins('x', true, from), ...wins('y', false, from) });
    return page.evaluate(() => Wallet.trophies().games.reduce((n, g) => n + g.got.filter(Boolean).length, 0));
  };
  assert.equal(await cups(NOON - 5 * DAY), 2); // as it always was: a bronze cup each
  assert.equal(await cups(NOON), 3); // twelve wins: silver too
});
test('cups won since the last look are said one after the other, and only once', async () => {
  const at = ago => ({ createdAt: Date.now() - ago - MINUTE, finishedAt: Date.now() - ago }),
    nine = Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['w' + i, game('c4', 'p1', at((9 - i) * DAY))]));
  const page = await phone(nine, { kept: { 'gn-cups-p1': '["c4:0"]' } });
  await page.evaluate(() => {
    window.said = [];
    new MutationObserver(() => {
      const text = (document.querySelector('#toast:not([hidden])') || {}).textContent;
      if (text && text !== said.at(-1)) said.push(text);
    }).observe(document.body, { childList: true, subtree: true, attributes: true });
  });
  const cups = () => page.evaluate(() => said.filter(text => / cup in /.test(text)));
  // the tenth win here and a first one on the big screen; the one of last week is no news
  await page.evaluate(
    list => {
      for (const [id, game] of Object.entries(list))
        firebase
          .firestore()
          .doc('gn/testroom1234/games/' + id)
          .set(game);
    },
    { tenth: game('c4', 'p1', at(0)), other: tv('tvbowl', 'p1', at(0)), old: game('hoops', 'p1', at(7 * DAY)) },
  );
  await until(() => page.evaluate(() => PlayerStats.compute().ev.length === 12), 'the games');
  await page.evaluate(() => document.body.append(document.createElement('i'))); // a result card comes or goes
  await until(async () => (await cups()).length === 2, 'both cups');
  assert.deepEqual(
    (await cups()).sort(),
    [
      '🥈 Silver cup in Connect 4! See it in your Trophy Room',
      '🥉 Bronze cup in Bowling! See it in your Trophy Room',
    ].sort(),
  );
  await page.evaluate(() => document.body.append(document.createElement('i')));
  await page.waitForTimeout(6000);
  assert.equal((await cups()).length, 2);
  // a tap on such a message opens the Trophy Room
  await page.evaluate(() => sayAchievement('Gold cup in Clue!', 'tro'));
  await until(() => page.evaluate(() => said.at(-1) === 'Gold cup in Clue!'), 'the message');
  await page.click('#toast');
  await until(() => page.evaluate(() => !!document.querySelector('.trs-room')), 'the Trophy Room');
  assert.deepEqual(page.problems, []);
});
