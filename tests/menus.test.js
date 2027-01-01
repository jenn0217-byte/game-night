// The menus: shortcuts lead to the right place, Home opens at its top, the shop makes room while looking around.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start, until } = require('./helpers/app');

let app, page;
const tab = name =>
  page.evaluate(name => {
    const b = document.querySelector(name === 'shop' ? '[data-gnshop]' : `nav [data-act=tab][data-t=${name}]`);
    (b || document.querySelector(`[data-act=tab][data-t=${name}]`)).click();
  }, name);

before(async () => {
  app = await start();
  page = await app.open();
  await page.evaluate(async () => {
    const at = Date.now() - 6e5;
    await firebase
      .firestore()
      .collection('gn')
      .doc('testroom1234')
      .collection('games')
      .doc('menus-test')
      .set({
        type: 'c4',
        status: 'done',
        winner: 'p1',
        by: 'p1',
        turn: 'p1',
        createdAt: at,
        updatedAt: at,
        finishedAt: at,
        seen: { p1: 1, p2: 1 },
      });
  });
});
after(() => app.close());

test('Challenges on Home opens Stats at the challenges, and Home opens at its top again', async () => {
  await page.waitForSelector('[data-hcto]');
  await page.evaluate(() => document.querySelector('[data-hcto]').click());
  assert.ok(
    await until(
      () =>
        page.evaluate(() => {
          const e = document.querySelector('#view .gnw-dl');
          if (!e) return false;
          const r = e.getBoundingClientRect();
          return r.top > 0 && r.bottom < innerHeight;
        }),
      'the challenges',
    ),
    'today’s challenges are not on the screen',
  );
  await page.waitForTimeout(600);
  await tab('play');
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => Math.round(scrollY)), 0);
});

test('the shop makes the character’s stage lower while looking down the list', async () => {
  await tab('shop');
  await page.waitForSelector('.trs-body [data-ti]');
  const low = () => page.evaluate(() => document.querySelector('.trs').classList.contains('slim'));
  assert.equal(await low(), false);
  await until(async () => {
    await page.evaluate(() => (document.querySelector('.trs-body').scrollTop += 100));
    return low();
  }, 'the lower stage');
  await page.evaluate(() => document.querySelector('.trs-body [data-ti]').click());
  assert.equal(await low(), false, 'the picked thing is shown on the full stage');
  assert.deepEqual(page.problems, []);
});

test('"The Whole Collection" asks for exactly the games in the list', async () => {
  const [whole, listed] = await page.evaluate(() => [
    window.Wallet.countAchievements().list.find(q => q.id === 'whole'),
    Number(document.querySelector('.hc-all span').textContent),
  ]);
  assert.equal(whole.max, listed);
  assert.equal(whole.cur, 1, 'the finished Connect 4 counts');
});

test('"Edit list" in Settings opens the list to edit, "Add a password" shows your own character', async () => {
  const settings = async () => {
    await tab('play');
    await page.evaluate(() => document.querySelector('.gnme').click());
    await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelector('[data-act=settings]').click());
    await page.waitForSelector('[data-act=set-editlist]');
  };
  await settings();
  await page.evaluate(() => document.querySelector('[data-act=set-editlist]').click());
  await page.waitForSelector('#view [data-act=fav]');
  await page.evaluate(() => document.querySelector('#view [data-act=home-edit]').click());
  await settings();
  await page.evaluate(() => [...document.querySelectorAll('.setrow button[data-lj]')][0].click());
  await page.waitForSelector('.lj-me svg[data-ch]');
  await page.evaluate(() => document.querySelector('.lj-back').click());
  await page.evaluate(() => document.querySelector('[data-act=set-back]').click());
  assert.deepEqual(page.problems, []);
});

test('Home ends with your own games in full rows, the full list is one tap away', async () => {
  await tab('play');
  await page.waitForSelector('.hc-grid .hc-t');
  const rows = await page.evaluate(() => {
    const tops = [...document.querySelectorAll('#view .hc-grid .hc-t')].map(tile => tile.offsetTop);
    return [...new Set(tops)].map(top => tops.filter(t => t === top).length);
  });
  assert.equal(rows.length, 2);
  assert.equal(rows[0], rows[1], 'no lonely tile');
  assert.ok(await page.evaluate(() => !document.querySelector('.top > .brand').hidden));
  await page.click('#view .hc-head .link');
  await page.waitForFunction(() => document.querySelectorAll('#view .t3').length > 70);
});

test('every page but Home says its name on top', async () => {
  for (const [t, name] of [
    ['new', 'Games'],
    ['people', 'People'],
    ['stats', 'Stats'],
    ['play', ''],
  ]) {
    await tab(t);
    const seen = await page.evaluate(() => [
      document.getElementById('page-name').textContent,
      document.getElementById('page-name').checkVisibility(),
      document.querySelector('.top > .brand').checkVisibility(),
    ]);
    assert.deepEqual(seen, [name, !!name, !name]);
  }
});

test('the search finds Lavi Island', async () => {
  await tab('new');
  await page.fill('#hsearch', 'island');
  await page.waitForSelector('#view .t3[data-act=isl-open]');
  await page.fill('#hsearch', '');
  assert.deepEqual(page.problems, []);
});

test('a game for the big screen only says what it needs and offers games for this phone', async () => {
  await page.evaluate(() => {
    const tile = Object.assign(document.createElement('button'), { hidden: true });
    Object.assign(tile.dataset, { act: 'new', k: 'cats' });
    document.querySelector('#view').append(tile);
    tile.click();
    tile.remove();
  });
  const sheet = await page.evaluate(() => ({
    text: document.querySelector('.tv-first').innerText,
    needTv: [...document.querySelectorAll('.tv-first-now [data-k]')].map(b => needsTv(b.dataset.k)),
  }));
  assert.match(sheet.text, /You play this one on the TV/);
  assert.deepEqual(sheet.needTv, [false, false, false]);
  await page.evaluate(() => document.querySelector('.tv-first [data-close]').click());
  assert.equal(await page.evaluate(() => document.querySelector('.tv-first')), null);
});

test('"Surprise me" never picks a game that needs the big screen', async () => {
  const picks = await page.evaluate(() => {
    const { random } = Math,
      { click } = HTMLElement.prototype,
      keys = [];
    const button = Object.assign(document.createElement('button'), { hidden: true });
    button.dataset.act = 'surprise';
    document.querySelector('#view').append(button);
    HTMLElement.prototype.click = function () {
      if (this.dataset.act === 'new') keys.push(this.dataset.k);
      else click.call(this);
    };
    for (let i = 0; i < 400; i++) {
      Math.random = () => i / 400;
      button.click();
    }
    Object.assign(HTMLElement.prototype, { click });
    Math.random = random;
    button.remove();
    return { different: new Set(keys).size, needTv: keys.filter(key => needsTv(key)) };
  });
  assert.ok(picks.different > 30, `${picks.different} games`);
  assert.deepEqual(picks.needTv, []);
});

test('held sideways, the shop shows a whole row of things to buy beside your character', async () => {
  await tab('shop');
  await page.waitForSelector('.trs-body [data-ti]');
  const size = page.viewportSize();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(400);
  const [list, card, stage] = await page.evaluate(() =>
    ['.trs-body', '.trs-body [data-ti]', '.trs-stage'].map(q => {
      const r = document.querySelector(q).getBoundingClientRect();
      return { left: r.left, right: r.right, height: r.height };
    }),
  );
  await page.setViewportSize(size);
  assert.ok(
    list.height > card.height,
    `the list is ${Math.round(list.height)} tall, one thing ${Math.round(card.height)}`,
  );
  assert.ok(stage.right <= list.left + 1, 'the character stands beside the list');
  assert.deepEqual(page.problems, []);
});

test('held sideways on a small phone, the picked game’s Play button is above the bottom bar', async () => {
  await tab('play');
  const size = page.viewportSize();
  await page.setViewportSize({ width: 667, height: 331 });
  await page.waitForTimeout(400);
  const [bar, menu] = await page.evaluate(() => [
    document.querySelector('.hc-bar').getBoundingClientRect().bottom,
    document.querySelector('nav').getBoundingClientRect().top,
  ]);
  await page.setViewportSize(size);
  assert.ok(bar <= menu, `the name and Play end at ${Math.round(bar)}, the bottom bar starts at ${Math.round(menu)}`);
});

test('no menu page can be dragged sideways', async () => {
  for (const larger of [false, true]) {
    await page.evaluate(larger => document.documentElement.classList.toggle('gnbig', larger), larger);
    for (const name of ['play', 'new', 'people', 'stats']) {
      await tab(name);
      await page.waitForTimeout(300);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(extra <= 0, `${name}${larger ? ' with larger text' : ''} is ${extra} pixels wider than the phone`);
    }
  }
  await page.evaluate(() => document.documentElement.classList.remove('gnbig'));
});

test('held sideways, "Send my link" is on the screen as soon as Invite people opens', async () => {
  await tab('people');
  const size = page.viewportSize();
  await page.setViewportSize({ width: 667, height: 331 });
  await page.evaluate(() =>
    [...document.querySelectorAll('#view button')].find(b => /Invite people/.test(b.innerText)).click(),
  );
  await page.waitForSelector('#modal [data-act=link-share]:not([disabled])');
  await page.waitForTimeout(600);
  const below = await page.evaluate(
    () => document.querySelector('#modal [data-act=link-share]').getBoundingClientRect().bottom - innerHeight,
  );
  await page.evaluate(() => document.querySelector('#modal [data-act=close]').click());
  await page.setViewportSize(size);
  assert.ok(below <= 0, `the button ends ${Math.round(below)} pixels below the screen`);
});

test('in Edit list the star and Hide stay on their card with larger words on a small phone', async () => {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 568 });
  await tab('new');
  await page.evaluate(() => {
    document.documentElement.classList.add('gnbig');
    document.querySelector('[data-act=home-edit]').click();
  });
  await page.waitForSelector('#view .t3.edit');
  const out = await page.evaluate(() => {
    const names = [];
    for (const card of document.querySelectorAll('#view .t3.edit')) {
      const c = card.getBoundingClientRect();
      for (const b of card.querySelectorAll('.tile-ed button')) {
        const r = b.getBoundingClientRect();
        if (r.left < c.left || r.right > c.right || r.bottom > c.bottom) names.push(card.innerText.split('\n')[0]);
      }
    }
    document.querySelector('.menu-done').click();
    document.documentElement.classList.remove('gnbig');
    return names;
  });
  await page.setViewportSize(size);
  assert.deepEqual(out, []);
});

test("the phone's Back button goes back one page inside a tab", async () => {
  const back = async () => {
    await page.evaluate(() => history.back());
    await page.waitForTimeout(700);
  };
  const shows = sel => page.evaluate(s => !!document.querySelector(s)?.getClientRects().length, sel);
  await tab('stats');
  await page.waitForSelector('.trs-card');
  await page.evaluate(() => document.querySelector('.trs-card').click());
  await page.waitForTimeout(800);
  assert.ok(await shows('.trs-room'), 'the Trophy Room opens');
  await back();
  assert.ok(!(await shows('.trs-room')), 'Back closes the Trophy Room');
  assert.ok(await shows('.trs-card'), 'and stays on Stats');
  await tab('new');
  await page.evaluate(() => document.querySelector('[data-act=home-edit]').click());
  await page.waitForTimeout(800);
  await back();
  assert.ok(!(await shows('.t3.edit')) && (await shows('#hsearch')), 'Back closes Edit list and stays on Games');
});

test('a player without a character gets the welcome page, and the menu back after "Not now"', async () => {
  await page.evaluate(() => {
    window.keptChars = window.chars;
    window.chars = {};
    localStorage.removeItem('gn-welcomed-' + localStorage.getItem('gn2-me'));
    LaviNav.home();
  });
  const shows = sel => page.evaluate(s => !!document.querySelector(s)?.getClientRects().length, sel);
  assert.ok(await shows('.gnwel .gncta'), 'the welcome page');
  await page.evaluate(() => document.querySelector('[data-gnwskip]').click());
  assert.ok((await shows('.tabbar')) && (await shows('#view .hc')), 'Home with its bar');
  await page.evaluate(() => {
    window.chars = window.keptChars;
    LaviNav.home();
  });
});

test('the page for new phones takes the code that "Get code" gives, and says when it is wrong', async () => {
  const say = async () => {
    await page.click('.lj-go');
    await page.waitForFunction(() => document.querySelector('.lj-err').textContent);
    return page.evaluate(() => document.querySelector('.lj-err').textContent);
  };
  await page.evaluate(() => LaviJoin.welcome(''));
  await page.click('#lj [data-lj=login]');
  await page.click('#lj [data-lj=code]');
  await page.fill('#lj-code', '12');
  assert.match(await say(), /6 numbers/);
  await page.fill('#lj-code', '999 999');
  assert.match(await say(), /new one/);
  await page.evaluate(() => {
    document.getElementById('lj').remove();
    document.documentElement.classList.remove('lj-on');
  });
});

test('a picture that does not load leaves an empty place, and comes back with the internet', async () => {
  const becomes = how =>
    page.waitForFunction(want => getComputedStyle(document.getElementById('lost-picture')).visibility === want, how);
  let there = false;
  await page.route('**/lost-picture.svg', route =>
    there
      ? route.fulfill({
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>',
        })
      : route.abort(),
  );
  await page.evaluate(() => {
    const picture = new Image();
    picture.id = 'lost-picture';
    picture.src = 'lost-picture.svg';
    document.body.append(picture);
  });
  await becomes('hidden');
  there = true;
  await page.evaluate(() => dispatchEvent(new Event('online')));
  await becomes('visible');
  await page.evaluate(() => document.getElementById('lost-picture').remove());
});

test('the character maker on a small phone shows its choices at once, with whole words on its tabs', async () => {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => {
    document.documentElement.classList.add('gnbig');
    LaviNav.home();
  });
  await tab('people');
  await page.click('.pphead [data-act=chars]');
  await page.waitForSelector('.maker-panel button');
  const { choice, buttons, cut } = await page.evaluate(() => {
    scrollTo(0, 0);
    return {
      choice: document.querySelector('.maker-panel').getBoundingClientRect().top,
      buttons: document.querySelector('.maker-next').getBoundingClientRect().top,
      cut: [...document.querySelectorAll('.chtab span')]
        .filter(t => t.scrollWidth > t.clientWidth)
        .map(t => t.innerText),
    };
  });
  await page.evaluate(() => {
    document.documentElement.classList.remove('gnbig');
    LaviNav.home();
  });
  await page.setViewportSize(size);
  assert.ok(choice < buttons - 80, `the choices start at ${choice}, the buttons at ${buttons}`);
  assert.deepEqual(cut, []);
});

test('the character maker held sideways fits the screen, and every list opens at its top', async () => {
  const own = await app.open({ viewport: { width: 667, height: 375 } });
  await own.evaluate(() => document.querySelector('[data-act=chars]').click());
  await own.locator('#chx.m3 .maker-tabs').waitFor();
  await own.waitForFunction(
    () => document.querySelector('.maker-done')?.offsetHeight > 0 && !document.querySelector('.maker-wait'),
  );
  const found = await own.evaluate(() => {
    const panel = document.querySelector('#chx .maker-panel');
    panel.scrollTop = 9999;
    const wasDown = panel.scrollTop;
    document.querySelector('#chx .maker-next').click();
    const at = selector => document.querySelector(selector).getBoundingClientRect();
    return {
      wasDown: wasDown > 20,
      top: panel.scrollTop,
      tooTall: document.documentElement.scrollHeight - innerHeight > 2,
      apart: at('#chx .maker-next').right < at('.maker-done').left && at('.maker-done').bottom < at('.maker-tabs').top,
    };
  });
  assert.deepEqual(found, { wasDown: true, top: 0, tooTall: false, apart: true });
  await own.context().close();
});

test('without internet the note stays clear of the logo, and a game whose sign cannot load has its name in words', async () => {
  await tab('new');
  await page.route('**/gl/tvdarts.svg*', route => route.abort());
  await page.evaluate(() => dispatchEvent(new Event('offline')));
  const place = () => page.evaluate(() => document.getElementById('netbar').getBoundingClientRect().top / innerHeight);
  assert.ok((await place()) > 0.7, 'above the bar with the pages');
  await page.evaluate(() => {
    const modal = document.getElementById('modal');
    modal.innerHTML = '<div class="sheet"></div>';
    modal.hidden = false;
  });
  assert.ok((await place()) < 0.2, 'at the top while a sheet is open');
  await page.evaluate(() => {
    const sheet = document.createElement('div');
    sheet.id = 'darts-sheet';
    sheet.className = 'sheet';
    sheet.innerHTML = '<h2>Play Darts</h2>';
    document.body.append(sheet);
  });
  const signs = () => page.evaluate(() => document.querySelectorAll('#darts-sheet .sign-phone').length);
  await page.waitForTimeout(600);
  assert.equal(await signs(), 0);
  await page.unroute('**/gl/tvdarts.svg*');
  await page.evaluate(() => dispatchEvent(new Event('online')));
  await page.waitForTimeout(600);
  assert.equal(await signs(), 1);
  await page.evaluate(() => {
    document.getElementById('darts-sheet').remove();
    const modal = document.getElementById('modal');
    modal.replaceChildren();
    modal.hidden = true;
  });
});

test('larger text on a tablet: more than three games in a row, group names inside their cards', async () => {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 640, height: 960 });
  await tab('new');
  await page.waitForSelector('#view > .menu-g b');
  const seen = await page.evaluate(() => {
    document.documentElement.classList.add('gnbig');
    const columns = s => getComputedStyle(document.querySelector(s)).gridTemplateColumns.split(' ').length;
    const names = [...document.querySelectorAll('#view > .menu-g b')];
    return {
      games: columns('#view > .tiles3'),
      cut: names.filter(b => b.scrollWidth > b.parentElement.clientWidth).map(b => b.innerText),
    };
  });
  await page.evaluate(() => document.documentElement.classList.remove('gnbig'));
  await page.setViewportSize(size);
  assert.ok(seen.games > 3, `${seen.games} in a row`);
  assert.deepEqual(seen.cut, []);
});

test('larger text on a small phone: a name on People is never cut', async () => {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 360, height: 640 });
  await tab('people');
  await page.waitForSelector('.pp-who b');
  const cut = await page.evaluate(() => {
    document.documentElement.classList.add('gnbig');
    const names = [...document.querySelectorAll('.pp-who b')];
    names[0].textContent = 'Maximilian';
    const cut = names.filter(b => b.scrollWidth > b.clientWidth).map(b => b.innerText);
    document.documentElement.classList.remove('gnbig');
    return cut;
  });
  await page.setViewportSize(size);
  assert.deepEqual(cut, []);
});

test('in the dark, the words on a score card with one person stay light', async () => {
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await tab('stats');
  await page.waitForSelector('.gss-chips .gss-c:nth-child(2)');
  await page.click('.gss-chips .gss-c:nth-child(2)');
  await page.waitForSelector('.gss-riv .gss-rsub');
  const dim = await page.evaluate(() => {
    const words = [...document.querySelectorAll('.gss-rr small, .gss-rsub, .gss-l5 span, .gss-tt')];
    const light = e =>
      getComputedStyle(e)
        .color.match(/\d+/g)
        .slice(0, 3)
        .every(n => n > 215);
    const dim = words.filter(e => !light(e)).map(e => e.innerText);
    document.querySelector('.gss-chips .gss-c').click();
    return dim;
  });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  assert.deepEqual(dim, []);
});

test('on a computer the row of games on Home can be pulled with the mouse, and letting go opens nothing', async () => {
  const page = await app.open({ viewport: { width: 1440, height: 800 } });
  await page.waitForSelector('.hc-row');
  const { x, y } = await page.$eval('.hc-row', row => {
    const { left, width, top, height } = row.getBoundingClientRect();
    return { x: left + width * 0.7, y: top + height / 2 };
  });
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 350, y, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  assert.ok((await page.$eval('.hc-row', row => row.scrollLeft)) > 200, 'the row moved');
  assert.deepEqual(await page.evaluate(() => [window.LaviNav.at().screen, !!window.LaviNav.at().modal]), [
    'home',
    false,
  ]);
  await page.context().close();
});

test('the Trophy Room on a tablet is as wide as the shop', async () => {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 820, height: 1180 });
  await tab('stats');
  await page.waitForSelector('.trs-card');
  await page.click('.trs-card');
  await page.click('.trs-room [data-tr=ach]');
  await page.waitForSelector('.trs-room .trs-g');
  const seen = await page.evaluate(() => ({
    wide: document.querySelector('.trs-room > .trs').offsetWidth,
    row: getComputedStyle(document.querySelector('.trs-room .trs-g')).gridTemplateColumns.split(' ').length,
  }));
  await page.click('.trs-room [data-trx]');
  await page.setViewportSize(size);
  assert.ok(seen.wide >= 780, `${seen.wide} wide`);
  assert.ok(seen.row >= 5, `${seen.row} in a row`);
});

test('held sideways on a small phone, the level and the coins stay behind a game sheet', async () => {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 667, height: 331 });
  await tab('play');
  await page.waitForSelector('.hc-grid button');
  const at = () =>
    page.evaluate(() => {
      const chip = document.querySelector('.hc-top .gnw-chip').getBoundingClientRect();
      const top = document.elementFromPoint(chip.x + chip.width / 2, chip.y + chip.height / 2);
      return top.closest('.gnw-chip') ? 'coins' : top.closest('#modal') ? 'sheet' : top.className;
    });
  await page.evaluate(() => window.scrollTo(0, 0));
  const before = await at();
  await page.evaluate(() => document.querySelector('.hc-grid button').click());
  await page.waitForSelector('#modal:not([hidden]) .sheet');
  const after = await at();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('modal').hidden);
  await page.setViewportSize(size);
  assert.deepEqual([before, after], ['coins', 'sheet']);
});

test('with a keyboard, Tab stays on the open game sheet and Escape goes back to the game', async () => {
  await tab('new');
  await page.waitForSelector('[data-act="new"]');
  const game = await page.evaluate(() => {
    const button = [...document.querySelectorAll('[data-act="new"]')].find(item => item.offsetHeight);
    button.focus();
    return button.dataset.k;
  });
  await page.keyboard.press('Enter');
  await page.waitForSelector('#modal:not([hidden]) .sheet');
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => !!document.activeElement.closest('#modal .sheet')), `Tab ${i + 1}`);
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('modal').hidden);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.k), game);
});

test('with a keyboard, Tab stays in the shop and its bar of pages; Escape closes the menu at the top', async () => {
  await tab('play');
  await page.evaluate(() => document.querySelector('[data-gnm]').click());
  await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(() => document.querySelector('.gnmenu').hidden));
  await page.evaluate(() => document.querySelector('.hc-top .gnw-chip').click());
  await page.waitForSelector('.trs[aria-label="Shop"]');
  const places = new Set();
  for (let i = 0; i < 70; i++) {
    await page.keyboard.press('Tab');
    places.add(
      await page.evaluate(() =>
        document.activeElement.closest('.trs') ? 'shop' : document.activeElement.closest('.tabbar') ? 'bar' : 'behind',
      ),
    );
  }
  assert.deepEqual([...places].sort(), ['bar', 'shop']);
  await tab('play');
});

test("the search field: the keyboard's Search opens the only game found and puts the keyboard away", async () => {
  await tab('new');
  const find = async words => {
    await page.fill('#hsearch', words);
    await page.focus('#hsearch');
    await page.keyboard.press('Enter');
  };
  await find('e');
  assert.notEqual(await page.evaluate(() => document.activeElement.id), 'hsearch');
  await find('mini golf');
  await page.waitForSelector('#modal:not([hidden]) .sheet');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('modal').hidden);
  await page.fill('#hsearch', '');
});

test('Home holds still when it is drawn again: same rows, same pictures, only what changed is exchanged', async () => {
  await tab('play');
  await page.waitForSelector('.hc-grid .hc-t');
  const seen = await page.evaluate(async () => {
    const view = document.getElementById('view'),
      place = () =>
        [...view.querySelectorAll('.hc-t, .hc-big, .hc-dock button')]
          .map(item => [item.offsetTop, item.offsetHeight, item.querySelectorAll('.gncrown').length].join())
          .join(' '),
      again = () => [...document.querySelectorAll('.tabbar [data-t="play"]')].at(-1).click(),
      frame = () => new Promise(done => requestAnimationFrame(done));
    const before = place(),
      tiles = [...view.querySelectorAll('.hc-t, .hc-big')],
      steady = [];
    again();
    for (let i = 0; i < 8; i++) {
      steady.push(place() === before);
      await frame();
    }
    const kept = tiles.every(tile => tile.isConnected);
    const names = [...view.querySelectorAll('.hc-grid [data-k]')].map(tile => tile.dataset.k).join();
    // drawn from nothing it is the same page
    const words = view.innerText;
    document.querySelector('.tabbar [data-t="new"]').click();
    await frame();
    document.querySelector('.tabbar [data-t="play"]').click();
    await new Promise(done => setTimeout(done, 700));
    const fresh =
      view.innerText === words &&
      [...view.querySelectorAll('.hc-grid [data-k]')].map(tile => tile.dataset.k).join() === names;
    return { steady, kept, fresh };
  });
  assert.ok(seen.steady.every(Boolean), 'nothing moves: ' + seen.steady);
  assert.ok(seen.kept, 'the games are the same elements');
  assert.ok(seen.fresh);
});

test('People on a small phone: whose turn it is stays clear of the buttons', async () => {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 360, height: 640 });
  await tab('people');
  await page.waitForSelector('.pp-who .ptx');
  const seen = await page.evaluate(() => {
    const text = document.querySelector('.pp-who .ptx'),
      turn = document.createElement('em');
    turn.textContent = 'Your turn in Chutes and Ladders';
    text.append(turn);
    const right = turn.getBoundingClientRect().right,
      cut = turn.scrollWidth > turn.clientWidth;
    const button = text.closest('.pp-row').querySelector('.play-btn').getBoundingClientRect().left;
    turn.remove();
    return { clear: right <= button, cut };
  });
  await page.setViewportSize(size);
  assert.deepEqual(seen, { clear: true, cut: false });
});

test('the round button at the top: one ring with a bought frame, the level number whole, messages stand below it', async () => {
  await tab('stats');
  await page.waitForSelector('.gnme .gnlv');
  const seen = await page.evaluate(async () => {
    const message = document.querySelector('#toast');
    message.textContent = '🎉 Game Night finished! +50 coins';
    message.hidden = false;
    await Promise.all(message.getAnimations().map(a => a.finished));
    const button = document.querySelector('.gnme');
    button.dataset.gnfr = 'gold';
    const number = button.querySelector('.gnlv').getBoundingClientRect(),
      at = document.elementsFromPoint(number.x + number.width / 2, number.y + number.height / 2);
    const answer = {
      ring: getComputedStyle(button.querySelector('.gnring')).display,
      sign: getComputedStyle(button, '::before').content,
      top: at[0].closest('.gnme') === button,
      layer: getComputedStyle(button.querySelector('.gnlv')).zIndex,
      gap: message.getBoundingClientRect().top - number.bottom,
    };
    delete button.dataset.gnfr;
    message.hidden = true;
    return answer;
  });
  assert.equal(seen.ring, 'none');
  assert.equal(seen.sign, 'none');
  assert.ok(seen.top);
  assert.equal(seen.layer, '2');
  assert.ok(seen.gap >= 0, `the message lies ${-seen.gap} px over the button`);
});

test('the result of a game against the computer stays with that game, a friend’s result shows on Home', async () => {
  await tab('play');
  const cards = await page.evaluate(async () => {
    const characters = window.GNCH || window.CH,
      over = { type: 'c4', status: 'done', winner: 'p1', updatedAt: Date.now() + 9e11 },
      shown = async game => {
        characters.resultMoment(game);
        await new Promise(done => setTimeout(done, 1200));
        const card = document.querySelector('body > .chres');
        card?.remove();
        return !!card;
      };
    return [
      await shown({ ...over, id: 'left-computer', bot: { seat: 'p2', lvl: 'med' } }),
      await shown({ ...over, id: 'with-friend' }),
    ];
  });
  assert.deepEqual(cards, [false, true]);
});

test('every game in the list has a real picture, never a letter or an emoji (blank on iPhones)', async () => {
  await tab('play');
  await page.evaluate(() => document.querySelector('#view .hc-head .link').click());
  await until(() => page.evaluate(() => document.querySelectorAll('[data-act=new][data-k] .ico').length > 60));
  const wrong = await page.evaluate(async () => {
    const bad = [];
    for (const b of document.querySelectorAll('[data-act=new][data-k]')) {
      const pic = b.querySelector('.ico');
      if (!pic) bad.push(`${b.dataset.k}: none`);
      else if (/\p{Extended_Pictographic}/u.test(pic.textContent)) bad.push(`${b.dataset.k}: emoji`);
      else if (pic.tagName === 'IMG') {
        const there = await fetch(pic.src).then(
          r => r.ok,
          () => false,
        );
        if (!there) bad.push(`${b.dataset.k}: missing file`);
      }
    }
    return bad;
  });
  assert.deepEqual(wrong, []);
});

test('the result card: dark in the dark, one crown only; a message in a game stands on the title', async () => {
  const seen = await page.evaluate(() => {
    const dark = document.documentElement.classList,
      was = dark.contains('dark'),
      card = document.createElement('div');
    dark.add('dark');
    card.className = 'chres';
    card.innerHTML =
      '<div class="chrescard"><b class="chrescap win">You won!</b><div class="chrespair"><div class="crowned"><span>Nico</span></div><div><span>Ziggy</span></div></div></div>';
    document.body.append(card);
    const color = getComputedStyle(card.querySelector('.chrescard')).backgroundColor,
      crown = getComputedStyle(card.querySelector('.crowned'), '::before').content;
    card.remove();
    dark.toggle('dark', was);
    const bar = Object.assign(document.createElement('div'), { className: 'bar gbar' }),
      message = document.querySelector('#toast');
    document.querySelector('#view').append(bar);
    document.body.classList.add('ingame');
    message.textContent = 'O 67 hasn’t been called yet';
    message.hidden = false;
    message.style.animation = 'none';
    const place = message.getBoundingClientRect();
    message.hidden = true;
    message.style.animation = '';
    document.body.classList.remove('ingame');
    bar.remove();
    return { color, crown, top: place.top, bottom: place.bottom };
  });
  assert.equal(seen.color, 'rgb(27, 28, 34)');
  assert.equal(seen.crown, 'none');
  assert.ok(seen.top >= 0 && seen.bottom <= 62, `the message stands from ${seen.top} to ${seen.bottom}`);
});

test('into a game and back only the pink panel moves: the page changes behind it', async () => {
  await tab('play');
  const film = press =>
    page.evaluate(async press => {
      const frames = [],
        view = document.querySelector('#view'),
        [button] = [...document.querySelectorAll(press)].filter(b => b.offsetHeight);
      button.click();
      const start = performance.now();
      while (performance.now() - start < 1200) {
        await new Promise(requestAnimationFrame);
        const panel = document.querySelector('#coins-wipe').getBoundingClientRect(),
          covers = panel.width > 0 && Math.abs(panel.left) < 2,
          old = document.querySelector('#navsnap');
        frames.push({
          covers,
          moves: /zoomin|slidein|slideback/.test(view.className),
          game: document.body.classList.contains('ingame') && !old,
        });
      }
      const first = frames[0].game,
        change = frames.findIndex(frame => frame.game !== first);
      return {
        moves: frames.some(frame => frame.moves),
        behind: change > 0 && (frames[change].covers || frames[change - 1].covers),
        inGame: frames.at(-1).game,
      };
    }, press);
  await page.evaluate(async () => {
    await firebase
      .firestore()
      .collection('gn')
      .doc('testroom1234')
      .collection('games')
      .doc('panel-test')
      .set({
        type: 'c4',
        by: 'p1',
        turn: 'p2',
        status: 'active',
        board: '.'.repeat(30) + '12'.repeat(6),
        last: 3,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
  });
  await until(() => page.evaluate(() => !!document.querySelector('[data-act=open][data-id=panel-test]')));
  assert.deepEqual(await film('[data-act=open][data-id=panel-test]'), { moves: false, behind: true, inGame: true });
  assert.deepEqual(await film('[data-act=home]'), { moves: false, behind: true, inGame: false });
});
