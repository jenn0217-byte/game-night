// Opens the app on a pretend phone, with a pretend database and no way out to the internet.
// BROWSER=webkit node --test tests/... plays in Safari's engine, as on an iPhone, instead of Chrome's.
'use strict';
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const { chromium, webkit } = require('playwright');
const { serve } = require('./serve');

const { islandStore } = require('./island-store');
const FAKE_DB = fs.readFileSync(path.join(__dirname, 'fake-firestore.js'), 'utf8');
// drawn at half size: test machines have no graphics card
const PHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 0.5,
  hasTouch: true,
  isMobile: true,
  serviceWorkers: 'block',
};
const SAFARI = process.env.BROWSER === 'webkit';
const FRESH = { 'cache-control': 'no-store' };
const LOCAL_ONLY = /^https?:\/\/(?!127\.0\.0\.1)/;

/* 3D scenes are set up and run as usual, only the painting itself is left out: without a graphics card it takes minutes */
function skipPainting() {
  for (const kind of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    for (const paint of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'])
      if (kind && kind.prototype[paint]) kind.prototype[paint] = () => {};
  }
}

/* Safari's engine only keeps files and music over a refresh in a browser with a folder of its own */
async function startSafari() {
  const open = [];
  return {
    async newContext(options) {
      const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'safari-')),
        context = await webkit.launchPersistentContext(folder, options);
      // its Linux build stops when a picture is dragged, a phone never drags one
      await context.addInitScript(() => addEventListener('dragstart', e => e.preventDefault(), true));
      open.push({ context, folder });
      return context;
    },
    async close() {
      for (const { context, folder } of open) {
        await context.close();
        fs.rmSync(folder, { recursive: true, force: true });
      }
    },
  };
}

const startChrome = () =>
  chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function start() {
  const server = await serve();
  const browser = await (SAFARI ? startSafari() : startChrome());
  const base = `http://127.0.0.1:${server.address().port}`;
  const island = islandStore();

  async function phone(url, { file, ready, paint, viewport, mouse } = {}) {
    const computer = mouse ? { hasTouch: false, isMobile: false } : {}; // no fingers, a mouse and a keyboard
    const context = await browser.newContext({ ...PHONE, ...computer, viewport: viewport || PHONE.viewport }),
      page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.problems = []; // anything the page reports as broken
    page.on('pageerror', e => page.problems.push(e.message));
    // a mistake in the code that the game caught by itself, as when a 3D picture stays black
    page.on(
      'console',
      m =>
        /(Type|Reference)Error: (?!Failed to fetch|Load failed)|\bNaN\b/.test(m.text()) && page.problems.push(m.text()),
    );
    await context.route(LOCAL_ONLY, route => {
      const address = route.request().url();
      if (address.includes('firebase-app-compat'))
        return route.fulfill({ contentType: 'text/javascript', headers: FRESH, body: FAKE_DB });
      if (address.includes('firebase-firestore-compat'))
        return route.fulfill({ contentType: 'text/javascript', headers: FRESH, body: '' });
      if (/\/islops\?|:runQuery\?/.test(address)) return island.answer(route);
      return route.abort();
    });
    await context.addInitScript(() => {
      // someone who already plays here
      if (window.top !== window || location.protocol === 'about:' || localStorage.getItem('gn2-me')) return;
      localStorage.setItem('gn2-me', 'p1');
      localStorage.setItem('gn-welcomed-p1', '1');
      localStorage.setItem('gn-tour-done', '1');
    });
    if (!paint) await context.addInitScript(skipPainting);
    if (file) await page.route(/index\.html/, route => route.fulfill({ path: file, contentType: 'text/html' }));
    if (ready) await ready(page);
    await page.goto(base + url);
    return page;
  }

  return {
    /* the app itself, on its Home page */
    async open(options) {
      const page = await phone('/index.html#k=testroom1234', options);
      await page.waitForFunction(
        () =>
          window.LaviNav &&
          window.LaviFind &&
          window.OnePhoneGames &&
          window.GolfOnPhone &&
          document.querySelector('.tabbar'),
      );
      return page;
    },
    /* one game by itself; keep: as after a refresh. In the app its page has no address of its own: with /tv in it some
       games would show their big screen page, so here it stands under /one-phone/ */
    gameUrl: (key, keep) => `${base}/one-phone/page.html?g=${key}&me=p1&name=Nico${keep ? '&keep=1' : ''}`,
    game: (key, options) => phone(`/one-phone/page.html?g=${key}&me=p1&name=Nico`, options),
    /* one arcade game as Arcade Party on the big screen puts it on a player's phone */
    party: key =>
      phone(`/index.html?arcparty=${key}&seed=1`, {
        ready: page => page.addInitScript(() => (window.L = { state: {}, seat: 'p1' })), // the page of the big screen around it
      }),
    async close() {
      await browser.close();
      server.close();
    },
  };
}

/* From the next opening on, the server has these records; none: no way to reach it; lost: nothing gets through.
   They travel with the page: Safari's engine keeps the first answer it got from an address, a second one is never asked for. */
async function onServer(page, docs, { lost = false } = {}) {
  await page.addInitScript(has => (window.serverHas = has), { docs, lost, gone: !docs });
}

/* tries again until check() gives something true */
async function until(check, what, ms = 15000) {
  const end = Date.now() + ms;
  for (;;) {
    const got = await check();
    if (got) return got;
    if (Date.now() > end) throw new Error('Waited too long: ' + what);
    await new Promise(r => setTimeout(r, 150));
  }
}
module.exports = { start, until, onServer };
