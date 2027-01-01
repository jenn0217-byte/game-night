// Small Android phones, folding phones and tablets: nothing a player needs lies past the edge of the screen.
'use strict';
const { test, before, after } = require('node:test'),
  assert = require('node:assert');
const { start } = require('./helpers/app');

const LANES = 3;
const SHORT = { width: 360, height: 570 }, // Android's own bars and the browser's take the rest
  SMALL = { width: 320, height: 540 },
  SIDEWAYS = { width: 740, height: 290 },
  FOLD = { width: 690, height: 720 },
  TABLET = { width: 800, height: 1130 };

const APP = [
  ...['bingo', 'gin', 'xword'].flatMap(key => [
    [key, SHORT],
    [key, SMALL],
  ]),
  ...['bingo', 'gin', 'archery', 'cornhole', 'tennis', 'kart'].map(key => [key, SIDEWAYS]),
];
const ONE_PHONE = [
  ...[SHORT, FOLD, TABLET, SIDEWAYS].map(size => ['tvbingo', size]),
  ...[SHORT, FOLD].map(size => ['tvmanc', size]),
  ['tvhang', SIDEWAYS],
];

let apps;
before(async () => {
  apps = await Promise.all(Array.from({ length: LANES }, start));
});
after(() => Promise.all(apps.map(app => app.close())));

/* what sticks out at the bottom or the sides; parts nobody can see don't count */
function sticksOut(root) {
  const parts = document.querySelectorAll(
    `${root} button, ${root} input, ${root} .grc, ${root} .wksteps > li, ${root} .hs`,
  );
  return [...parts]
    .filter(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
    .map(e => [e, e.getBoundingClientRect()])
    .filter(([, r]) => r.width > 8 && r.height > 8)
    .filter(([, r]) => r.left < -6 || r.right > innerWidth + 6 || r.top < -6 || r.bottom > innerHeight + 6)
    .map(
      ([e, r]) => `${e.className || e.tagName} "${e.textContent.trim().slice(0, 20)}" ends at ${Math.round(r.bottom)}`,
    );
}

async function side(jobs, t, check) {
  const waiting = [...jobs];
  await Promise.all(
    apps.map(async app => {
      for (let job; (job = waiting.shift());) {
        const [key, viewport] = job;
        await t.test(`${key} at ${viewport.width}x${viewport.height}`, () => check(app, key, viewport));
      }
    }),
  );
}

async function openOnePhone(app, key, viewport) {
  const page = await app.game(key, { viewport });
  await page.waitForFunction(() => window.tvGame && window.tvGame.st());
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const go = [...document.querySelectorAll('#gm [data-a], #t3qs')].find(b => /go$/.test(b.dataset.a || ''));
    if (go) go.click();
  });
  await page.waitForTimeout(2500);
  return page;
}

test('games on a small Android phone', { concurrency: LANES }, t =>
  side(APP, t, async (app, key, viewport) => {
    const page = await app.open({ viewport });
    await page.evaluate(k => window.BotGames.start(k, 'easy'), key);
    await page.waitForTimeout(500);
    await page.evaluate(k => document.querySelector(`#modal [data-act="${k}-start"]`)?.click(), key);
    await page.waitForFunction(() => window.LaviNav.at().screen === 'game');
    await page.waitForTimeout(2200);
    assert.deepStrictEqual(await page.evaluate(sticksOut, '#view'), []);
    await page.context().close();
  }),
);

test('held sideways, the button that texts your friend is whole and clear of every face', { concurrency: LANES }, t =>
  side(
    ['c4', 'gin', 'mancala', 'race', 'fish'].map(key => [key, { width: 667, height: 375 }]),
    t,
    async (app, key, viewport) => {
      const page = await app.open({ viewport });
      await page.evaluate(k => window.BotGames.start(k, 'easy'), key);
      await page.waitForTimeout(500);
      await page.evaluate(k => document.querySelector(`#modal [data-act="${k}-start"]`)?.click(), key);
      await page.waitForFunction(() => window.LaviNav.at().screen === 'game');
      await page.waitForTimeout(1500);
      const found = await page.evaluate(() => {
        document.body.classList.remove('vbon'); // a friend's game has the button, one against the computer hides it
        document.querySelectorAll('.gbar .nudge').forEach(old => old.remove());
        const text = Object.assign(document.createElement('button'), { className: 'nudge', textContent: 'Text' });
        document.querySelector('.gbar .hq').after(text);
        const box = text.getBoundingClientRect(),
          faces = [...document.querySelectorAll('#view :is(.chmini, .tav, .c4-side) :is(img, svg)')]
            .map(face => face.getBoundingClientRect())
            .filter(face => face.width > 20);
        return {
          whole: box.width > 30 && box.top >= 0 && box.left >= 0 && box.right <= innerWidth,
          faces: faces.length,
          covered: faces.filter(
            face =>
              Math.min(face.right, box.right) - Math.max(face.left, box.left) > 6 &&
              Math.min(face.bottom, box.bottom) - Math.max(face.top, box.top) > 6,
          ).length,
        };
      });
      assert.equal(found.whole, true);
      assert.equal(found.covered, 0);
      t.diagnostic(`${key}: ${found.faces} faces`);
      await page.context().close();
    },
  ),
);

test('one-phone games on folding phones, tablets and sideways', { concurrency: LANES }, t =>
  side(ONE_PHONE, t, async (app, key, viewport) => {
    const page = await openOnePhone(app, key, viewport);
    assert.deepStrictEqual(await page.evaluate(sticksOut, '#gm'), []);
    await page.context().close();
  }),
);

test('Guess Who: the last face can be scrolled clear of the buttons', async () => {
  const page = await openOnePhone(apps[0], 'tvwho', SIDEWAYS);
  const { face, dock } = await page.evaluate(() => {
    const pad = document.getElementById('gm');
    pad.scrollTop = pad.scrollHeight;
    const bottomOf = e => e.getBoundingClientRect().bottom;
    return {
      face: bottomOf([...document.querySelectorAll('.gwfaces .gwf')].pop()),
      dock: document.querySelector('.gwdock')?.getBoundingClientRect().top ?? innerHeight,
    };
  });
  assert.ok(face <= dock + 2, `the last face ends at ${face}, the buttons start at ${dock}`);
  await page.context().close();
});

test('a screen with room for half a game only: the page scrolls', async () => {
  const page = await apps[0].open({ viewport: { width: 320, height: 430 } });
  await page.evaluate(() => window.BotGames.start('bingo', 'easy'));
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('#modal [data-act="bingo-start"]').click());
  await page.waitForFunction(() => document.documentElement.classList.contains('tall-game'));
  const end = await page.evaluate(() => {
    scrollTo(0, 9999);
    return document.querySelector('.bgshout').getBoundingClientRect().bottom;
  });
  assert.ok(end <= 436, `the Bingo button ends at ${end}`);
});

test('Tennis: the round X covers no words on a short phone', async () => {
  const page = await apps[0].open({ viewport: { width: 360, height: 570 } });
  await page.evaluate(() => window.TennisOnPhone.open());
  await page.waitForSelector('#tn3d[data-ph="setup"]', { state: 'attached', timeout: 60000 });
  const { button, words } = await page.evaluate(() => {
    const card = document.querySelector('#tn3d iframe').contentDocument.querySelector('.tnsub');
    return {
      button: document.getElementById('gnx').getBoundingClientRect().bottom,
      words: card.getBoundingClientRect().top,
    };
  });
  assert.ok(button <= words + 2, `the X ends at ${button}, the words start at ${words}`);
  await page.context().close();
});

test('the phone takes the 3D picture away while a game loads: the game goes on without an error', async () => {
  const page = await apps[0].open({ viewport: { width: 360, height: 660 } });
  const end = await page.evaluate(async () => {
    const T = await import('./c3d/vendor/three.module.min.js');
    const canvas = document.createElement('canvas'),
      context = canvas.getContext('webgl2');
    // a slow graphics card: its shaders are never done
    const COMPLETION_STATUS_KHR = 0x91b1,
      { getExtension, getProgramParameter } = WebGL2RenderingContext.prototype;
    context.getExtension = name =>
      name === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR } : getExtension.call(context, name);
    context.getProgramParameter = (program, what) =>
      what === COMPLETION_STATUS_KHR ? false : getProgramParameter.call(context, program, what);
    const renderer = new T.WebGLRenderer({ canvas, context }),
      scene = new T.Scene().add(new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial()));
    const ready = renderer.compileAsync(scene, new T.PerspectiveCamera());
    renderer.forceContextLoss();
    await new Promise(done => setTimeout(done, 100));
    renderer.forceContextRestore();
    const late = new Promise(done => setTimeout(done, 5000, 'still waiting'));
    return Promise.race([ready.then(() => 'ready'), late]);
  });
  assert.equal(end, 'ready');
  await page.context().close();
});

test('the shop on a tablet and an open folding phone: the things to try on beside the character are whole', async () => {
  for (const viewport of [FOLD, TABLET]) {
    const page = await apps[0].open({ viewport });
    await page.evaluate(() => document.querySelector('[data-gnshop]').click());
    await page.waitForSelector('.trs-worn button');
    const [things, stage] = await page.evaluate(() =>
      ['.trs-worn', '.trs-stage'].map(part => document.querySelector(part).getBoundingClientRect().bottom),
    );
    assert.ok(things <= stage, `at ${viewport.width} wide they end ${things - stage} px below the stage`);
    await page.context().close();
  }
});

test('the character maker held sideways: every button shows and the choices have room', async () => {
  const page = await apps[0].open({ viewport: SIDEWAYS });
  await page.evaluate(() => document.querySelector('[data-act=tab][data-t=people]').click());
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('.pphead [data-act=chars]').click());
  await page.waitForSelector('.maker-panel .maker-skins button');
  await page.waitForTimeout(800);
  const { covered, room } = await page.evaluate(() => {
    const onTop = button => {
      const { x, y, width, height } = button.getBoundingClientRect();
      return button.contains(document.elementFromPoint(x + width / 2, y + height - 6));
    };
    const buttons = document.querySelectorAll(
      '.maker-done, .maker-stage .chbtns button:enabled, .maker-back, .maker-tabs button',
    );
    const skins = document.querySelector('.maker-skins').getBoundingClientRect();
    return {
      covered: [...buttons].filter(b => b.offsetWidth && !onTop(b)).map(b => b.textContent.trim() || b.className),
      room: innerHeight - skins.bottom,
    };
  });
  assert.deepEqual(covered, []);
  assert.ok(room >= 0, `the skins end ${-room} px below the screen`);
  await page.context().close();
});

/* starts a game against the computer in the app */
async function playing(viewport, key, start = `${key}-start`) {
  const page = await apps[0].open({ viewport });
  await page.evaluate(k => window.BotGames.start(k, 'easy'), key);
  await page.waitForTimeout(500);
  for (const act of [start].flat())
    await page.evaluate(act => document.querySelector(`#modal [data-act="${act}"]`)?.click(), act);
  await page.waitForFunction(() => window.LaviNav.at().screen === 'game');
  await page.waitForTimeout(2200);
  return page;
}

test('Guess Who held sideways: the faces are tall enough to know them', async () => {
  const page = await playing(SIDEWAYS, 'who');
  const height = await page.evaluate(() => document.querySelector('.wi-tray .wi-pic').getBoundingClientRect().height);
  assert.ok(height >= 26, `a face is ${height} px tall`);
  await page.context().close();
});

test('Dominos held sideways: the tiles in the middle use the height of the table', async () => {
  const page = await playing(SIDEWAYS, 'mtrain');
  const share = await page.evaluate(() => {
    const height = part => document.querySelector(part).getBoundingClientRect().height;
    return height('.mttable .mtg.eng') / height('.mttable');
  });
  assert.ok(share > 0.12, `the first tile is ${share.toFixed(2)} of the table's height`);
  await page.context().close();
});

test('Rock Paper Scissors held sideways: the round stands above the three throws', async () => {
  const page = await playing(SIDEWAYS, 'rps');
  const { note, throws } = await page.evaluate(() => ({
    note: document.querySelector('.rpssc .tnote').getBoundingClientRect().bottom,
    throws: document.querySelector('.rpsb').getBoundingClientRect().top,
  }));
  assert.ok(note <= throws, `the words end at ${note}, the throws start at ${throws}`);
  await page.context().close();
});

test('a finger resting on a picture opens no menu, a text field keeps its own', async () => {
  const page = await apps[0].open({ viewport: SHORT });
  const stopped = await page.evaluate(() =>
    ['img', 'input'].map(kind => {
      const part = document.body.appendChild(document.createElement(kind));
      return !part.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    }),
  );
  assert.deepEqual(stopped, [true, false]);
  await page.context().close();
});

test('Super Tic Tac Toe and Sea Battle: boards big enough for a finger on a low screen', async () => {
  const board = async (key, viewport, part) => {
    const page = await apps[0].game(key, { viewport });
    await page.waitForFunction(() => window.tvGame?.st());
    await page.evaluate(() => document.querySelector('#gm [data-a$="go"], #t3qs')?.click());
    const { width, bottom } = await (
      await page.waitForSelector(part)
    ).evaluate(e => {
      const { width, height, bottom } = e.getBoundingClientRect();
      return { width: Math.min(width, height), bottom };
    });
    await page.context().close();
    assert.ok(bottom <= viewport.height, `${key} ends at ${bottom}`);
    return width;
  };
  assert.ok((await board('tvuttt', SHORT, '.uttray.zoom, .uttray:not(.mini)')) > 200);
  assert.ok((await board('tvsea', SIDEWAYS, '.sep .se-sea')) > 200);
});

test('the small map in Super Tic Tac Toe ends before the edge of the phone', async () => {
  const page = await apps[0].game('tvuttt', { viewport: { width: 390, height: 664 } });
  await page.waitForFunction(() => window.tvGame?.st());
  await page.evaluate(() => document.querySelector('#gm [data-a$="go"], #t3qs')?.click());
  const right = await page.evaluate(async () => {
    for (let i = 0; i < 100; i++) {
      const map = document.querySelector('.uttray.mini');
      if (map) return map.getBoundingClientRect().right;
      document.querySelector('.uttray button[data-a]')?.click();
      await new Promise(done => setTimeout(done, 150));
    }
    return null;
  });
  assert.ok(right && right <= 390, `it ends at ${right}`);
  await page.context().close();
});

test('the notebook of Who Stole Christmas can be read on a short phone', async () => {
  const page = await apps[0].game('mystery', { viewport: SHORT });
  await page.waitForFunction(() => window.tvGame?.st());
  await page.evaluate(() => document.querySelector('#gm [data-a$="go"], #t3qs')?.click());
  await page.getByRole('button', { name: 'Notebook' }).click();
  await page.waitForSelector('.mynb span');
  await page.waitForTimeout(600);
  const size = await page.evaluate(() => {
    const word = document.querySelector('.mynb span');
    return parseFloat(getComputedStyle(word).fontSize) * (word.currentCSSZoom || 1);
  });
  assert.ok(size > 10, `the words are ${size.toFixed(1)} pixels`);
  await page.getByRole('button', { name: 'My cards' }).click();
  await page.waitForTimeout(600);
  const cut = await page.evaluate(() =>
    [...document.querySelectorAll('.my3 button')]
      .filter(b => b.scrollHeight > b.clientHeight + 1)
      .map(b => b.textContent),
  );
  assert.deepEqual(cut, [], 'a tab whose words do not fit');
  await page.context().close();
});

test('Guess Who with larger text on a small phone: the button and every name are written out', async () => {
  const page = await playing(SMALL, 'who');
  await page.evaluate(() => document.documentElement.classList.add('gnbig'));
  const cut = await page.evaluate(() => {
    const own = document.querySelector('.wi-mini .wi-front b'),
      tooLong = e => e.scrollWidth > e.clientWidth + 1,
      found = [...document.querySelectorAll('.wi-main, .wi-front b')].filter(tooLong).map(e => e.textContent);
    // your own person is picked at random: each of the long names takes a turn on that card
    for (const name of ['Jasmine', 'Charlie', 'Marcus', 'Gloria']) {
      own.textContent = name;
      if (tooLong(own)) found.push('own card: ' + name);
    }
    return found;
  });
  assert.deepEqual(cut, []);
  await page.context().close();
});

test('on a computer: every block of ice and the last row of keys in Crossword are in the window', async () => {
  const COMPUTER = { width: 1366, height: 680 };
  for (const [key, parts] of [
    ['ice', '.icest .ihit'],
    ['xword', '.xwkb .key'],
  ]) {
    const page = await playing(COMPUTER, key);
    const boxes = await page.$$eval(parts, all =>
      all.map(e => e.getBoundingClientRect()).map(({ width, bottom }) => ({ width, bottom })),
    );
    for (const { width, bottom } of boxes)
      assert.ok(bottom <= COMPUTER.height + 2 && width < 600, `${key}: ${width} wide, ends at ${bottom}`);
    await page.context().close();
  }
});

test('Arrow Dance and Rhythm Rock held sideways: the whole Play button shows', async () => {
  for (const key of ['dance', 'rock']) {
    const page = await playing(SIDEWAYS, key);
    const bottom = await page.$eval('.arcplay', button => button.getBoundingClientRect().bottom);
    assert.ok(bottom <= SIDEWAYS.height, `${key}: Play ends at ${bottom}`);
    await page.context().close();
  }
});

test('held sideways: the points of a Gin Rummy hand stand above the cards', async () => {
  const page = await playing(SIDEWAYS, 'gin');
  const [points, hand] = await page.evaluate(() => [
    document.querySelector('.grdw').getBoundingClientRect().bottom,
    document.querySelector('.grhand').getBoundingClientRect().top,
  ]);
  assert.ok(points <= hand, `the points end at ${points}, the cards start at ${hand}`);
  await page.context().close();
});

test('held sideways: Play on Home stands above the tabs', async () => {
  const page = await apps[0].open({ viewport: SIDEWAYS });
  await page.waitForSelector('.hc-bar button');
  await page.waitForTimeout(600);
  const [play, tabs] = await page.evaluate(() => [
    document.querySelector('.hc-bar button:last-child').getBoundingClientRect().bottom,
    document.querySelector('.tabbar').getBoundingClientRect().top,
  ]);
  assert.ok(play <= tabs, `Play ends at ${play}, the tabs start at ${tabs}`);
  await page.context().close();
});

test('a browser that measures shrunken pages the old way gets the right places', async () => {
  const page = await apps[0].game('tvdarts', { viewport: SHORT });
  await page.waitForFunction(() => window.tvGame?.st());
  const [asked, right] = await page.evaluate(async () => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;top:0;zoom:0.5';
    box.innerHTML = '<i style="position:absolute;left:100px;top:200px;width:80px;height:60px"></i>';
    document.body.append(box);
    const part = box.firstChild,
      measure = Element.prototype.getBoundingClientRect,
      places = r => [r.x, r.y, r.width, r.height].map(Math.round);
    const right = places(part.getBoundingClientRect());
    Element.prototype.getBoundingClientRect = function () {
      const r = measure.call(this);
      let zoom = 1;
      for (let e = this; e; e = e.parentElement) zoom *= +getComputedStyle(e).zoom || 1;
      return new DOMRect(r.x / zoom, r.y / zoom, r.width / zoom, r.height / zoom);
    };
    const script = document.createElement('script');
    script.src = 'shrunk-pages.js?again';
    await new Promise((done, failed) => {
      script.onload = done;
      script.onerror = failed;
      document.head.append(script);
    });
    return [places(part.getBoundingClientRect()), right];
  });
  assert.deepEqual(right, [50, 100, 40, 30]);
  assert.deepEqual(asked, right);
  await page.context().close();
});

test('on a tablet the table of a game reaches both sides, without a strip down the middle', async () => {
  for (const key of ['ttt', 'c4', 'fish']) {
    const page = await playing(TABLET, key);
    const [table, room] = await page.evaluate(() => {
      const paint = e => [getComputedStyle(e).backgroundImage, getComputedStyle(e).backgroundColor];
      return [paint(document.querySelector('#view > :is(.tsc, .c4scene, .fsc)')), paint(document.body)];
    });
    assert.deepEqual(table, ['none', 'rgba(0, 0, 0, 0)'], key);
    assert.match(room[0], /gradient/, key);
    await page.context().close();
  }
});

test('on a tablet the board of Hangman and the room of Word Duel reach both sides too', async () => {
  for (const [key, scene, start] of [
    ['hang', '.wgw.hang', 'hang-solo'],
    ['wordle', '.wgw.wd', ['wordle-rand', 'wordle-start']],
  ]) {
    const page = await playing(TABLET, key, start);
    const [table, room, wider] = await page.evaluate(
      scene => [
        getComputedStyle(document.querySelector(scene)).backgroundImage,
        getComputedStyle(document.body).backgroundImage,
        document.scrollingElement.scrollWidth - innerWidth,
      ],
      scene,
    );
    assert.equal(table, 'none', key);
    assert.match(room, /radial-gradient/, key);
    assert.ok(wider <= 0, `${key}: the page cannot be pulled sideways`);
    await page.context().close();
  }
});

test('text size Larger: shop, Trophy Room and character maker grow too, and their tabs stay whole', async () => {
  const page = await apps[0].open({ viewport: SMALL });
  const height = part => page.evaluate(s => document.querySelector(s).getBoundingClientRect().height, part);
  const small = await height('.tabb span');
  await page.evaluate(() => document.documentElement.classList.add('gnbig'));
  assert.ok((await height('.tabb span')) > small, 'the words on the bar below grow');
  await page.evaluate(() => window.TrophyRoom.room('ach'));
  await page.waitForSelector('.trs-seg button.on');
  const wide = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.trs-seg button, .maker-subt')]
        .filter(b => b.offsetWidth && b.scrollWidth > b.clientWidth + 1)
        .map(b => b.textContent),
    );
  assert.deepEqual(await wide(), []);
  await page.evaluate(() => document.querySelector('.trs-x').click());
  await page.evaluate(() => document.querySelector('[data-act=tab][data-t=people]').click());
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('.pphead [data-act=chars]').click());
  await page.waitForSelector('#chx [data-maker-g=face]');
  await page.evaluate(() => document.querySelector('#chx [data-maker-g=face]').click());
  await page.waitForSelector('.maker-subt');
  assert.deepEqual(await wide(), []);
  await page.context().close();
});

test('no round X over a panel the game opened itself', async () => {
  const page = await apps[0].open({ viewport: SHORT });
  await page.evaluate(() => window.BotGames.start('life', 'easy'));
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('#modal [data-act="life-start"]')?.click());
  await page.waitForFunction(() => window.LaviNav.at().screen === 'game');
  await page.waitForTimeout(1500);
  const shown = panel =>
    page.evaluate(async panel => {
      document.querySelectorAll('#view .test-panel').forEach(e => e.remove());
      if (panel) {
        const ground = document.createElement('button');
        ground.className = 'wi-dim test-panel';
        ground.dataset.act = 'life-tiles-x';
        document.querySelector('#view').append(ground);
      }
      document.querySelectorAll('#view [data-act=home]').forEach(e => (e.style.visibility = 'hidden'));
      await new Promise(done => setTimeout(done, 1000));
      return !document.getElementById('gnx').hidden;
    }, panel);
  assert.equal(await shown(false), true, 'without a panel the X shows');
  assert.equal(await shown(true), false, 'with a panel it is gone');
  await page.context().close();
});
