// The app opens from the phone's saved copy, also without internet (sw.js)
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const worker = fs.readFileSync(path.join(__dirname, '../sw.js'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };

let browser, site;

/* A small site with the real sw.js. `asked` lists every file the phone asked for. */
async function openSite(t) {
  const files = {
    '/app/': '<title>one</title>',
    '/app/rules.js': '1',
    '/app/logo.txt': 'logo',
    '/app/new.js': 'new',
    '/app/sw.js': worker,
  };
  const state = { files, asked: [], published: new Date(), waitFor: 0, isDown: false };
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://phone');
    if (state.isDown) return request.socket.destroy();
    state.asked.push(request.url.replace('/app/', ''));
    const body = files[pathname];
    const send = () =>
      response
        .writeHead(body === undefined ? 404 : 200, {
          'content-type': TYPES[path.extname(pathname)] || 'text/html',
          'last-modified': state.published.toUTCString(),
        })
        .end(body);
    if (state.waitFor && pathname !== '/app/') setTimeout(send, state.waitFor);
    else send();
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const context = await browser.newContext(),
    page = await context.newPage(),
    address = `http://localhost:${server.address().port}/app/`;
  await page.goto(address);
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('sw.js');
    if (!navigator.serviceWorker.controller)
      await new Promise(done => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }));
    (await navigator.serviceWorker.ready).active.postMessage({ gnKeep: location.href });
    while (!(await (await caches.open('gn-v2')).match('./'))) await new Promise(done => setTimeout(done, 20));
  });
  state.asked.length = 0;
  const read = file => page.evaluate(f => fetch(f).then(r => r.text()), file);
  t.after(async () => {
    await context.close();
    server.closeAllConnections();
    server.close();
  });
  return { state, page, read };
}

before(async () => (browser = await chromium.launch()));
after(() => browser.close());

test('the app and its files open without internet', async t => {
  const { state, page, read } = await openSite(t);
  await read('rules.js');
  state.isDown = true;
  await page.reload();
  assert.equal(await page.title(), 'one');
  assert.equal(await read('rules.js'), '1');
});

test('the saved page opens at once and the new one is there the next time', async t => {
  const { state, page } = await openSite(t);
  state.files['/app/'] = '<title>two</title>';
  await page.reload();
  assert.equal(await page.title(), 'one');
  await page.waitForFunction(async () => (await (await caches.match('./')).text()).includes('two'));
  await page.reload();
  assert.equal(await page.title(), 'two');
});

test('a file with ?v= is downloaded once, a script is checked for a newer version', async t => {
  const { state, read } = await openSite(t);
  for (let i = 0; i < 3; i++) await read('logo.txt?v=3');
  assert.deepEqual(state.asked, ['logo.txt?v=3']);

  await read('rules.js?v=2');
  state.files['/app/rules.js'] = '2';
  state.published = new Date(Date.now() + 60000);
  await read('new.js'); // any file of the new version tells that there is one
  assert.equal(await read('rules.js?v=2'), '2');
});

test('a slow answer is not waited for', async t => {
  const { state, read } = await openSite(t);
  await read('rules.js');
  state.published = new Date(Date.now() + 60000);
  await read('new.js');
  state.waitFor = 6000;
  const start = Date.now();
  assert.equal(await read('rules.js'), '1');
  assert.ok(Date.now() - start < 5000, 'the saved copy came after 2.5 seconds');
});

test('another folder with its own index.html does not get the app', async t => {
  const { state, read } = await openSite(t);
  state.files['/app/island/index.html'] = 'island';
  assert.equal(await read('island/index.html'), 'island');
});

test('the small sign of an alert is see-through around its shape: Android shows a full picture as a white square', async () => {
  const [, sign] = /badge: '\.\/([\w-]+\.png)'/.exec(String(worker));
  const picture = fs.readFileSync(path.join(__dirname, '..', sign));
  assert.equal(picture[25], 6, 'a PNG with see-through parts');
});

test('a newer alert about a game takes the place of the older one, and a tap opens that game', async t => {
  const { page } = await openSite(t);
  const [phone] = page.context().serviceWorkers();
  await page.evaluate(() => navigator.serviceWorker.addEventListener('message', e => (window.asked = e.data)));
  // the lock screen of a test phone is a list
  const shown = await phone.evaluate(async () => {
    const notes = (self.notes = []);
    self.registration.getNotifications = async ({ tag } = {}) => notes.filter(note => !tag || note.tag === tag);
    self.registration.showNotification = async (title, { body, tag }) =>
      notes.push({ title, body, tag, close: () => notes.splice(0, 1) });
    for (const body of ['one', 'two']) await showAlert({ json: () => ({ title: 'Your turn', body, tag: 'game-abc' }) });
    return notes.map(note => note.body);
  });
  assert.deepEqual(shown, ['two']);
  await phone.evaluate(async () => {
    WindowClient.prototype.focus = async function () {
      return this;
    };
    const event = new ExtendableEvent('notificationclick');
    event.notification = self.notes[0];
    self.dispatchEvent(event);
  });
  await page.waitForFunction(() => window.asked);
  assert.deepEqual(await page.evaluate(() => window.asked), { openGame: 'abc' });
});
