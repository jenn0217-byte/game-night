// The shop: every item has its picture and model, and a bought item is paid for once and worn.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert'),
  fs = require('fs'),
  path = require('path');
const { start, until } = require('./helpers/app');
const FOLDER = path.join(__dirname, '..');

let app, page;
before(async () => {
  app = await start();
  page = await app.open();
  await page.evaluate(() => {
    window.Wallet.coins = () => 1000;
  });
});
after(() => app.close());

test('every item in the shop has what it needs', async () => {
  const items = await page.evaluate(() =>
    window.Wallet.S.IT.map(i => ({
      id: i.id,
      kind: i.kind,
      look: i.look,
      inGames: !!window.GameItems.IDS[i.id],
      move: window.GameItems.MOVES[i.id] || '',
    })),
  );
  assert.equal(new Set(items.map(i => i.id)).size, items.length, 'the same id twice');
  const missing = [],
    need = file => {
      if (!fs.existsSync(path.join(FOLDER, file))) missing.push(file);
    };
  for (const i of items.filter(i => /^gm-/.test(i.id))) {
    assert.equal(i.move, i.look.d, i.id);
    need(`items3d/moves/${i.look.d}.webp`);
  }
  for (const i of items.filter(i => /^gi-/.test(i.id))) {
    assert.ok(i.inGames, i.id);
    if (/^(dart|pawn)$/.test(i.look.g)) for (const layer of 'WK') need(`items3d/r3/${i.id}_${layer}.webp`);
  }
  assert.deepEqual(missing, []);
});

test('win moves can be played and game looks can be drawn', async () => {
  const wrong = await page.evaluate(async () => {
    const G = await window.Models3d(),
      moves = await import(window.models3dRoot + 'games/gnemote.js'),
      bad = [];
    await G.preload({});
    const person = G.make({});
    moves.install(G, person);
    for (const name of Object.values(window.GameItems.MOVES)) {
      if (!G.clip(name)) moves.install(G, person, name);
      if (!G.clip(name)) bad.push(name);
    }
    for (const id of Object.keys(window.GameItems.IDS))
      await window.GameItems.card(id, '#FF5FA2').catch(e => bad.push(id + ' ' + e.message));
    const ch = {
      shop: {
        wear: Object.fromEntries(window.Wallet.S.IT.filter(i => i.kind === 'wear').map(i => ['w-' + i.id, i.id])),
      },
    };
    await G.preload(ch);
    person.dispose();
    return bad;
  });
  assert.deepEqual(wrong, []);
  assert.deepEqual(page.problems, []);
});

test('a bought win dance and cape are paid for once and worn', async () => {
  await page.evaluate(() => window.Wallet.shopOpen());
  await until(() => page.evaluate(() => !!document.querySelector('.trs-tab')), 'the shop');
  const press = q =>
    page.evaluate(q => {
      const b = [...document.querySelectorAll(q)].find(e => e.offsetParent);
      if (b) b.click();
      return !!b;
    }, q);
  const now = () =>
    page.evaluate(() => {
      const s = window.Wallet.S.load();
      return { own: s.own, wear: s.wear, left: window.Wallet.S.left() };
    });
  const before = (await now()).left;
  for (const [tab, id] of [
    ['win', 'gm-disco'],
    ['top', 'w-cape'],
  ]) {
    assert.ok(await press(`[data-tt="${tab}"]`));
    assert.ok(await press(`[data-ti="${id}"]`), id);
    assert.ok(await press('.trs-inf [data-tb]'));
    assert.ok(!(await now()).own.includes(id), 'bought with one tap');
    assert.ok(await press('.trs-inf [data-tb]'));
    assert.ok((await now()).own.includes(id));
    await press('[data-tz]');
  }
  const after = await now();
  assert.equal(before - after.left, 200);
  assert.equal(after.wear['g-win'], 'gm-disco');
  assert.equal(after.wear['w-back'], 'w-cape');
  assert.deepEqual(page.problems, []);
});

test('the shop shows things of the page you are on and goes to a game in one tap', async () => {
  await page.evaluate(() => window.Wallet.shopOpen());
  const press = q => page.evaluate(q => document.querySelector(q).click(), q);
  const shown = () => page.evaluate(() => [...document.querySelectorAll('.trs-worn [data-ti]')].map(b => b.dataset.ti));
  await until(() => page.evaluate(() => !!document.querySelector('.trs-tab')), 'the shop');
  await press('[data-tt="top"]');
  await page.evaluate(() => document.querySelector('.trs-c[aria-pressed="true"]')?.click()); // nothing picked any more
  for (const [tab, start] of [
    ['kart', 'gk-'],
    ['word', 'bp-'],
    ['shoe', ''],
  ]) {
    await press(`[data-tt="${tab}"]`);
    const ids = await shown();
    assert.ok(ids.length, tab);
    assert.ok(
      ids.every(id => id.startsWith(start)),
      ids.join(),
    );
    assert.ok(await page.evaluate(() => document.querySelector('.trs-body h4')), 'a heading on ' + tab);
  }
  await press('[data-tt="game"]');
  const games = await page.evaluate(() => document.querySelectorAll('.trs-body h4').length);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-tj]').length), games);
  await press('[data-tj="stamp"]');
  const under = () =>
    page.evaluate(() => {
      const box = q => document.querySelector(q).getBoundingClientRect();
      return box('h4[data-g="stamp"]').top - box('.trs-jump').bottom;
    });
  await until(async () => Math.abs(await under()) < 20, 'the Bingo stamps');
  assert.deepEqual(page.problems, []);
});

test('the winner on the result card does the win dance they bought', async () => {
  await page.evaluate(() =>
    window.firebase
      .firestore()
      .doc('gn/testroom1234/meta/chars')
      .set({ p1: { c3: { hair: 'brown' }, shop: window.Wallet.S.load() } }),
  );
  await until(
    () => page.evaluate(() => window.GameItems.move(window.GNCH.get('p1')) === 'disco'),
    'the bought move on the character',
  );
  const name = await page.evaluate(async () => {
    const stage = await window.WinMoves.stage(window.GNCH.get('p1'), 160, 200, 1);
    stage.view(150, 8);
    stage.draw(0.03);
    const at = stage.crown();
    stage.off();
    return at.y > 0 && at.y < 200 && stage.name;
  });
  assert.equal(name, 'disco');
  assert.deepEqual(page.problems, []);
});

test('bought game looks show in the games played on one phone', async () => {
  const wear = {
    'g-corn': 'gi-daisy',
    'g-dart': 'gi-butterfly',
    'g-pawn': 'gi-bunny',
    'g-mallet': 'gi-donut',
    'g-c4': 'gc-heart',
    'g-bowl': 'gb-galaxy',
  };
  const looks = { tvcorn: 'corn', tvdarts: 'dart', tvsorry: 'pawn', tvhockey: 'mallet', tvc4: 'c4', tvbowl: 'bowl' };
  const shown = {};
  for (const [key, game] of Object.entries(looks)) {
    const one = await app.game(key);
    await one.waitForFunction(() => window.tvGame && window.tvGame.st());
    shown[game] = await one.evaluate(
      ([game, wear]) => {
        window.chars.p1 = { shop: { own: ['gb-galaxy'], wear } };
        return game === 'bowl'
          ? window.BallMaker.style('p1', game)
          : game === 'c4'
            ? window.GameItems.disc('p1')
            : window.GameItems.forSeat(null, 'p1', game, '#fff').st;
      },
      [game, wear],
    );
    assert.deepEqual(one.problems, []);
    await one.context().close();
  }
  assert.deepEqual(shown, {
    corn: 'daisy',
    dart: 'butterfly',
    pawn: 'bunny',
    mallet: 'donut',
    c4: 'disc-heart',
    bowl: 'galaxy',
  });
});

test('the newer looks show in the games played on one phone', async () => {
  const look = async (key, slot, id, check) => {
    const one = await app.game(key);
    await one.waitForFunction(() => window.tvGame && window.tvGame.st());
    const shown = await one.evaluate(
      ([slot, id]) => {
        window.chars.p1 = { shop: { own: [id], wear: { ['g-' + slot]: id } } };
        const look = window.ShopLook.seat('p1', slot);
        return look && look.st;
      },
      [slot, id],
    );
    const drawn = await one.evaluate(check);
    assert.deepEqual(one.problems, []);
    await one.context().close();
    return [shown, drawn];
  };
  assert.deepEqual(
    await look('tvttt', 'xo', 'gi-xoneon', () =>
      window.ShopLook.xo('<svg class="a"></svg>', 'p1', 'X').includes('xoa'),
    ),
    ['neon', true],
  );
  assert.deepEqual(await look('tvbingo', 'stamp', 'gi-stpaw', () => window.ShopLook.stamp('p1').cls), [
    'paw',
    ' stmp stmp-paw',
  ]);
  assert.deepEqual(
    await look('tvfish', 'card', 'gi-cdheart', () => {
      window.ShopLook.backs();
      return getComputedStyle(document.querySelector('.gqback') || document.body).backgroundImage.startsWith(
        'url("data:',
      );
    }),
    ['heart', true],
  );
  assert.deepEqual(
    await look('tvws', 'mark', 'gi-mkstar', () => window.ShopLook.marker('p1', 'red').startsWith('url(#')),
    ['star', true],
  );
  // the pawn's picture comes from the shop's folder, one level above the game's
  assert.deepEqual(
    await look('tvcandy', 'board', 'gi-bdcat', () =>
      window.GameItems.tint('gi-cat', '#4FA3FF').then(canvas => canvas.width > 0),
    ),
    ['cat', true],
  );
});

test('Mini Golf on a phone asks for models that are there', () => {
  // the app lives in a folder of its website, so an address that starts at the top of the site finds nothing
  const code = fs.readFileSync(path.join(FOLDER, 'golf3d/tvgolf.js'), 'utf8');
  assert.deepEqual(code.match(/loadAsync\(\s*['"`]\/[^)]*/g), null);
  assert.ok(code.includes('../c3d/wear/putter_blade.glb'));
  assert.ok(fs.existsSync(path.join(FOLDER, 'c3d/wear/putter_blade.glb')));
});

test('a shop picture is drawn once and kept for the next visit', async () => {
  const drawn = await page.evaluate(async () => {
    const asked = [];
    const real = window.Models3d;
    window.Models3d = async () => ({
      portrait: async look => (
        asked.push(Object.values(look.shop.wear)[0]),
        'data:image/gif;base64,R0lGODlhAQABAAAAACw='
      ),
      preload: () => new Promise(() => {}),
    });
    const kept = async () => (await (await caches.open('gn-shop')).keys()).length,
      visit = async () => {
        document.querySelector('[data-gnshop]').click();
        for (let quiet = 0, last = -1, tries = 0; quiet < 8 && tries < 200; tries++) {
          await new Promise(next => setTimeout(next, 100));
          const now = document.querySelector('.trs [data-dn]') && (await kept()) >= asked.length ? asked.length : -1;
          quiet = now >= 0 && now === last ? quiet + 1 : 0;
          last = now;
        }
      };
    await visit();
    const first = asked.length,
      saved = await kept();
    document.querySelector('[data-act=tab][data-t=play]').click();
    await visit();
    window.Models3d = real;
    return { first, saved, twice: asked.length - new Set(asked).size };
  });
  assert.ok(drawn.saved > 0 && drawn.saved >= drawn.first, JSON.stringify(drawn));
  assert.equal(drawn.twice, 0, JSON.stringify(drawn));
});

test("a game's own page offers the looks you own for it", async () => {
  const offered = await page.evaluate(async () => {
    const shop = window.Wallet.S,
      saved = shop.load(),
      before = saved.own.slice(),
      out = {};
    saved.own = shop.IT.filter(i => i.kind === 'game').map(i => i.id);
    shop.save(saved);
    for (const k of ['cornhole', 'tvdarts', 'race', 'hockey', 'golf']) {
      const button = Object.assign(document.createElement('button'), { type: 'button' });
      Object.assign(button.dataset, { act: 'new', k });
      document.getElementById('view').append(button);
      button.click();
      button.remove();
      const page = () => document.querySelector('.bothsh') || document.querySelector('#modal .sheet');
      for (let tries = 0; tries < 40 && !page()?.querySelector('.gearbox'); tries++)
        await new Promise(next => setTimeout(next, 50));
      out[k] = [...(page()?.querySelectorAll('.gear') || [])].map(row => row.dataset.gearg).join(' ');
      document.querySelector('.bothsh')?.remove();
      document.querySelector('#modal [data-act=close]')?.click();
      await new Promise(next => setTimeout(next, 400));
    }
    saved.own = before;
    shop.save(saved);
    return out;
  });
  assert.deepEqual(offered, { cornhole: 'corn', tvdarts: 'dart', race: 'pawn', hockey: 'mallet', golf: 'golf putt' });
});
