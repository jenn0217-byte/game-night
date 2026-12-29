// Opens the app on a pretend phone, with a pretend database and no way out to the internet.
'use strict';
const fs = require('fs'),
  path = require('path');
const { chromium } = require('playwright');
const { serve } = require('./serve');

const FAKE_DB = fs.readFileSync(path.join(__dirname, 'fake-firestore.js'), 'utf8');
// drawn at half size: test machines have no graphics card
const PHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 0.5,
  hasTouch: true,
  isMobile: true,
  serviceWorkers: 'block',
};
const LOCAL_ONLY = /^https?:\/\/(?!127\.0\.0\.1)/;

/* 3D scenes are set up and run as usual, only the painting itself is left out: without a graphics card it takes minutes */
function skipPainting() {
  for (const kind of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    for (const paint of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'])
      if (kind && kind.prototype[paint]) kind.prototype[paint] = () => {};
  }
}

async function start() {
  const server = await serve();
  const browser = await chromium.launch({
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  async function phone(url, { file, ready, paint, viewport } = {}) {
    const context = await browser.newContext({ ...PHONE, viewport: viewport || PHONE.viewport }),
      page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.problems = []; // anything the page reports as broken
    page.on('pageerror', e => page.problems.push(e.message));
    await context.route(LOCAL_ONLY, route => {
      const address = route.request().url();
      if (address.includes('firebase-app-compat'))
        return route.fulfill({ contentType: 'text/javascript', body: FAKE_DB });
      if (address.includes('firebase-firestore-compat'))
        return route.fulfill({ contentType: 'text/javascript', body: '' });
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
    /* one game by itself; keep: as after a refresh */
    gameUrl: (key, keep) => `${base}/tv3d/page.html?g=${key}&me=p1&name=Nico${keep ? '&keep=1' : ''}`,
    game: (key, options) => phone(`/tv3d/page.html?g=${key}&me=p1&name=Nico`, options),
    async close() {
      await browser.close();
      server.close();
    },
  };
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
module.exports = { start, until };
