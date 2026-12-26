// Finds out which functions and style rules the menu uses: node tools/measure-menu.js
// It opens the app with everything in place, walks through the menu, and writes all that was never used
// to tools/build/used-later.json. Run it after larger changes; the app works with an old list too, it only
// starts a little slower.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { build } = require('./build');
const { functionsIn, SMALLEST } = require('./build/later');
const { fingerprint, rules } = require('./build/css-rules');
const { start } = require('../tests/helpers/app');

const LIST = path.join(__dirname, 'build/used-later.json');

/* selectors as the page can look them up: without :hover, ::before and the like */
const lookups = rule => rule.slice(0, rule.indexOf('{')).replace(/::?(before|after|hover|active|focus|focus-visible|focus-within|disabled|checked|placeholder|selection|-webkit-[\w-]+|-moz-[\w-]+|first-letter|marker|backdrop)(\([^)]*\))?/g, '') || '*';

function styleRules(page) {
  const all = [];
  for (const [, css] of page.matchAll(/<style[^>]*>([^]*?)<\/style>/g))
    for (const rule of rules(css)) {
      if (/^@(media|supports)/.test(rule)) rules(rule.slice(rule.indexOf('{') + 1, -1)).forEach(inner => all.push(inner));
      else if (rule[0] !== '@') all.push(rule);
    }
  return [...new Set(all)];
}

async function walkTheMenu(page, look) {
  const tap = async selector => { await page.locator(selector).last().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900); await look() };
  const close = async () => { await page.evaluate(() => { const b = document.querySelector('#modal [data-act=close]'); if (b) b.click() }); await page.waitForTimeout(400) };
  await page.waitForTimeout(2500); await look();
  for (const tab of ['new', 'stats', 'play']) await tap(`[data-act=tab][data-t=${tab}]:visible`);
  await tap('[data-act=tab][data-t=new]:visible');
  await tap('.t3:visible'); await close();
  await page.fill('#hsearch', 'bow').catch(() => {}); await look();
  await tap('[data-act=tab][data-t=play]:visible');
  await tap('[data-act=settings]:visible'); await close();
}

async function measure() {
  const whole = await build({ split: false });
  const copy = path.join(os.tmpdir(), 'lavi-whole.html'); fs.writeFileSync(copy, whole);
  const app = await start(), wanted = styleRules(whole), seen = new Set(), ran = new Set();
  try {
    const page = await app.open({
      file: copy,
      ready: async page => page.coverage.startJSCoverage({ resetOnNavigation: false, reportAnonymousScripts: false }),
    });
    const selectors = wanted.map(lookups);
    await walkTheMenu(page, async () => {
      const found = await page.evaluate(list => list.map(s => { try { return !!document.querySelector(s) } catch (e) { return true } }), selectors);
      found.forEach((hit, i) => { if (hit) seen.add(wanted[i]) });
    });
    for (const script of await page.coverage.stopJSCoverage())
      for (const fn of script.functions || []) {
        const range = fn.ranges[0];
        if (range.count) ran.add(script.source.slice(range.startOffset, range.endOffset));
      }
  } finally { await app.close(); fs.unlinkSync(copy) }
  const js = new Set(), keep = new Set();
  for (const [, code] of whole.matchAll(/<script>([^]*?)<\/script>/g))
    for (const { text, print } of functionsIn(code)) if (text.length >= SMALLEST) (ran.has(text) ? keep : js).add(print);
  const css = wanted.filter(rule => !seen.has(rule)).map(fingerprint);
  return { js: [...js].filter(print => !keep.has(print)).sort(), css: [...new Set(css)].sort() };
}

measure().then(list => {
  fs.writeFileSync(LIST, JSON.stringify(list, null, 1) + '\n');
  console.log(`${list.js.length} functions and ${list.css.length} style rules can wait`);
}, error => { console.error(error); process.exit(1) });
