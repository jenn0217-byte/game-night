// Finds out which functions and style rules the menu uses: node tools/measure-menu.js
// It opens the app with everything in place, walks through the menu, and writes all that was never used
// to tools/build/used-later.json. Run it after larger changes; the app works with an old list too, it only
// starts a little slower.
'use strict';
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const { build } = require('./build');
const { functionsIn, SMALLEST } = require('./build/later');
const { fingerprint, rules } = require('./build/css-rules');
const { start } = require('../tests/helpers/app');

const LIST = path.join(__dirname, 'build/used-later.json');

/* selectors as the page can look them up: without :hover, ::before and the like */
const lookups = rule =>
  rule
    .slice(0, rule.indexOf('{'))
    .replace(
      /::?(before|after|hover|active|focus|focus-visible|focus-within|disabled|checked|placeholder|selection|-webkit-[\w-]+|-moz-[\w-]+|first-letter|marker|backdrop)(\([^)]*\))?/g,
      '',
    ) || '*';

function styleRules(page) {
  const all = [];
  for (const [, css] of page.matchAll(/<style[^>]*>([^]*?)<\/style>/g))
    for (const rule of rules(css)) {
      if (/^@(media|supports)/.test(rule))
        rules(rule.slice(rule.indexOf('{') + 1, -1)).forEach(inner => all.push(inner));
      else if (rule[0] !== '@') all.push(rule);
    }
  return [...new Set(all)];
}

/* a room where two people have played for months: open games, finished ones, names, characters and bought things */
const fullRoom = page =>
  page.evaluate(() => {
    const day = 864e5,
      now = Date.now(),
      games = {
        ttt: { b: '.........', x: 'p1', series: { n: 1, w: { p1: 0, p2: 0 } } },
        simon: { seq: [1, 2], best: 4 },
        ice: { sq: 1, ice: [], taps: 3, fell: [] },
        mancala: { b: [0, 0, 1, 0, 2, 0, 24, 0, 0, 1, 0, 0, 0, 20], mv: null },
        c4: { board: '.'.repeat(30) + '121212121212', last: 3 },
        rps: { pkp1: '', pkp2: '', sc: { p1: 2, p2: 3 }, hist: [], rn: 5 },
        hang: { setter: 'p2', word: 'LAVI', hint: '', guesses: 'A', chm: 0 },
      },
      save = (path, value) => window.firebase.firestore().doc('gn/testroom1234/' + path).set(value),
      list = Object.entries(games).flatMap(([type, state]) =>
        ['p1', 'p2', 'p1', 'p2', 'tie'].map((who, i) => [type, state, who, i]),
      );
    return Promise.all([
      save('meta/players', { names: { p1: 'Nico', p2: 'Ziggy' } }),
      save('meta/chars', {
        p1: { hair: 'bob', top: 'hoodie', shop: { own: ['hat_crown'] } },
        p2: { top: 'tshirt' },
      }),
      ...list.map(([type, state, who, i], n) =>
        save('games/' + type + i, {
          type,
          by: n % 2 ? 'p1' : 'p2',
          createdAt: now - n * day - 6e5,
          updatedAt: now - n * day,
          ...state,
          ...(i < 2 ? { status: 'active', winner: null, turn: who } : { status: 'done', winner: who, turn: 'p1' }),
        }),
      ),
    ]);
  });

async function walkTheMenu(page, look) {
  const tap = async selector => {
    await page
      .locator(selector)
      .last()
      .click({ timeout: 3000 })
      .catch(() => {});
    await page.waitForTimeout(900);
    await look();
  };
  const close = async () => {
    await page.evaluate(() => {
      const b = document.querySelector('#modal [data-act=close]');
      if (b) b.click();
    });
    await page.waitForTimeout(400);
  };
  await look();
  await page.waitForTimeout(2500);
  await look(); // first while the pictures of the characters are still being drawn
  await fullRoom(page);
  await page.waitForTimeout(4500); // long enough for the phone to keep the games
  await look();
  for (const tab of ['new', 'people', 'shop', 'stats', 'play']) await tap(`[data-act=tab][data-t=${tab}]:visible`);
  await tap('[data-act=tab][data-t=new]:visible');
  await tap('.t3:visible');
  await close();
  await page.fill('#hsearch', 'bow').catch(() => {});
  await look();
  await tap('[data-act=tab][data-t=play]:visible');
  await tap('[data-act=settings]:visible');
  await close();
}

/* what a phone says before the app starts: alerts could be asked for; on a new phone nobody has played yet */
const askable = () => {
  Object.defineProperty(window.Notification, 'permission', { get: () => 'default' });
};
/* on holidays the menu puts up a few extras; today counts as New Year's Eve */
const onHoliday = () => {
  const Real = Date,
    ahead = new Real(new Real().getFullYear(), 11, 31, 15) - Real.now();
  window.Date = class extends Real {
    constructor(...when) {
      if (when.length) super(...when);
      else super(Real.now() + ahead);
    }
    static now() {
      return Real.now() + ahead;
    }
  };
};
const newPhone = () => {
  if (window.top === window && location.protocol !== 'about:') localStorage.clear();
};
/* the app is opened anew in the same room: the kept games show at once, the newest come later */
const comeBack = async (page, look) => {
  await fullRoom(page);
  await page.waitForTimeout(4500);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('.tabbar'));
  await page.waitForTimeout(1500);
  await fullRoom(page);
  await walkTheMenu(page, look);
};
const VISITS = [
  { before: [askable], walk: walkTheMenu },
  { before: [askable, onHoliday], walk: walkTheMenu },
  { before: [askable], walk: comeBack },
  {
    before: [askable, newPhone],
    walk: async (page, look) => {
      for (let i = 0; i < 3; i++) {
        await page.waitForTimeout(1200);
        await look();
      }
    },
  },
];

/* runs in the page: which of these rules' selectors find something, in the light, in the dark and with larger words */
function findAll(selectors) {
  const root = document.documentElement.classList,
    was = root.value,
    hits = selectors.map(() => false);
  for (const kind of ['', 'dark', 'gnbig']) {
    root.value = was;
    if (kind) root.add(kind);
    selectors.forEach((s, i) => {
      try {
        if (!hits[i]) hits[i] = !!document.querySelector(s);
      } catch (e) {
        hits[i] = true;
      }
    });
  }
  root.value = was;
  return hits;
}

async function measure() {
  const whole = await build({ split: false });
  const copy = path.join(os.tmpdir(), 'lavi-whole.html');
  fs.writeFileSync(copy, whole);
  const app = await start(),
    wanted = styleRules(whole),
    selectors = wanted.map(lookups),
    seen = new Set(),
    ran = new Set();
  const visit = async ({ before, walk }) => {
    const page = await app.open({
      file: copy,
      ready: async page => {
        for (const script of before) await page.addInitScript(script);
        await page.coverage.startJSCoverage({ resetOnNavigation: false, reportAnonymousScripts: false });
      },
    });
    await walk(page, async () => {
      (await page.evaluate(findAll, selectors)).forEach((hit, i) => {
        if (hit) seen.add(wanted[i]);
      });
    });
    for (const script of await page.coverage.stopJSCoverage())
      for (const fn of script.functions || []) {
        const range = fn.ranges[0];
        if (!range.count) continue;
        const text = script.source.slice(range.startOffset, range.endOffset);
        ran.add(text).add(text.slice(text.indexOf('('))); // for a method the browser counts its name too, functionsIn does not
      }
  };
  try {
    await Promise.all(VISITS.map(visit));
  } finally {
    await app.close();
    fs.unlinkSync(copy);
  }
  const js = new Set(),
    keep = new Set();
  for (const [, code] of whole.matchAll(/<script>([^]*?)<\/script>/g))
    for (const { text, print } of functionsIn(code))
      if (text.length >= SMALLEST) (ran.has(text) ? keep : js).add(print);
  const css = wanted.filter(rule => !seen.has(rule)).map(fingerprint);
  return { js: [...js].filter(print => !keep.has(print)).sort(), css: [...new Set(css)].sort() };
}

measure().then(
  list => {
    fs.writeFileSync(LIST, JSON.stringify(list, null, 1) + '\n');
    console.log(`${list.js.length} functions and ${list.css.length} style rules can wait`);
  },
  error => {
    console.error(error);
    process.exit(1);
  },
);
