/*
 * Lavi Games service worker: the app opens at once from the phone's saved copy, and works offline.
 *
 * The page: the saved copy is shown, the newest one is fetched behind it for the next opening. The
 * page itself notices a new version and switches to it (src/js/app/settings-and-splash.js).
 * Files with ?v= in the address never change: once saved, they are never asked for again.
 * Other files: the server is asked first, so all files of a game belong to the same version. The
 * saved copy is used when the phone is offline or the answer takes too long.
 */
const CACHE = 'gn-v2';
const OTHER_CACHES = ['gn-nrm', 'gn-figs', 'gn-last', 'gn-dnpics', 'gn-shop']; // the app's own: pictures, figures, last games, game and shop pictures
const ANSWER_WITHIN = 2500; // milliseconds to wait for the server before the saved copy is used
const SLOW_FOR = 20000; // after a late answer: how long to go straight to the saved copies
const TRUST_FOR = 180000; // how long the time of the newest version counts as known
const SAME_VERSION = 8000; // files of one version are published within this time of each other

let newestVersion = 0, // when the newest version was published (Last-Modified), 0 = not known yet
  newestSeenAt = 0,
  slowUntil = 0;

const publishedAt = response => Date.parse(response.headers.get('last-modified') || '');

/* Every answer from the server tells which version is the newest */
function noteVersion(response) {
  const time = response?.ok && publishedAt(response);
  if (time && (Date.now() - newestSeenAt > TRUST_FOR || time >= newestVersion - SAME_VERSION)) {
    newestVersion = time;
    newestSeenAt = Date.now();
  }
  if (response) slowUntil = 0;
}

const isNewest = saved =>
  newestVersion &&
  Date.now() - newestSeenAt < TRUST_FOR &&
  Math.abs(publishedAt(saved) - newestVersion) <= SAME_VERSION;

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(cache => cache.addAll(['./icon-180.png', './alert-sign.png', './manifest.webmanifest']).catch(() => {})),
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => event.waitUntil(removeOldCaches()));

async function removeOldCaches() {
  const names = await caches.keys();
  await Promise.all(names.filter(n => n !== CACHE && !OTHER_CACHES.includes(n)).map(n => caches.delete(n)));
  await self.clients.claim();
  if (!names.includes('gn-v1')) return;
  for (const page of await self.clients.matchAll({ type: 'window' })) page.postMessage('gn-updated');
}

self.addEventListener('fetch', event => {
  const { request } = event,
    url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith(isAppPage(request, url) ? appPage(event) : file(event, url));
});

/* Only the app's own page: other folders have an index.html too */
function isAppPage(request, url) {
  const home = new URL(self.registration.scope).pathname;
  return request.mode === 'navigate' || url.pathname === home || url.pathname === home + 'index.html';
}

function appPage(event) {
  const fresh = fetchPage(event.request.url);
  event.waitUntil(fresh.catch(() => {}));
  return caches
    .open(CACHE)
    .then(cache => cache.match('./'))
    .then(saved => saved || fresh.catch(() => caches.match('./')));
}

async function fetchPage(address) {
  const cache = await caches.open(CACHE),
    response = await fetch(address, { cache: 'no-cache' });
  noteVersion(response);
  if (response.ok) await cache.put('./', response.clone());
  return response;
}

async function file(event, url) {
  const { request } = event,
    neverChanges = url.searchParams.has('v') && !/\.(css|js)$/.test(url.pathname),
    cache = await caches.open(CACHE),
    saved = await cache.match(request);
  if (saved && (neverChanges || Date.now() < slowUntil || isNewest(saved))) return saved;

  const fetchFile = async () => {
    const response = await fetch(request, neverChanges ? {} : { cache: 'no-cache' });
    if (!neverChanges) noteVersion(response);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  };
  const fresh = fetchFile();
  if (!saved) return fresh;

  event.waitUntil(fresh.catch(() => {}));
  let answered = false;
  const answer = () => (answered = true);
  fresh.then(answer, answer);
  const late = new Promise(resolve =>
    setTimeout(() => {
      if (!answered) slowUntil = Date.now() + SLOW_FOR;
      resolve(saved);
    }, ANSWER_WITHIN),
  );
  return Promise.race([fresh.catch(() => saved), late]);
}

/*
 * On the very first visit the page was loaded before this worker existed, so the page asks for its
 * own copy to be kept. It comes from the browser's cache, nothing is downloaded twice.
 */
self.addEventListener('message', event => {
  const address = event.data?.gnKeep;
  if (address && String(address).startsWith(self.registration.scope))
    event.waitUntil(keepFirstPage(address).catch(() => {}));
});

async function keepFirstPage(address) {
  const cache = await caches.open(CACHE);
  if (await cache.match('./')) return;
  const response = await fetch(address, { cache: 'force-cache' });
  if (response.ok && /html/.test(response.headers.get('content-type') || '')) await cache.put('./', response);
}

/* Alerts: show it, put the number on the app's icon, open the app when it is tapped */
self.addEventListener('push', event => event.waitUntil(showAlert(event.data)));

async function showAlert(data) {
  let alert;
  try {
    alert = data?.json() || {};
  } catch {
    alert = { body: data.text() }; // plain text, not JSON
  }
  // the one before about the same game goes first: put in its place, a phone would show the new one without a sound
  if (alert.tag) for (const old of await self.registration.getNotifications({ tag: alert.tag })) old.close();
  await self.registration.showNotification(alert.title || 'Lavi Games', {
    body: alert.body || '',
    icon: './icon-192.png',
    badge: './alert-sign.png', // only its shape shows: Android paints everything that is not see-through white
    data: { url: alert.url || './' },
    ...(alert.tag && { tag: alert.tag }),
  });
  if (typeof alert.badge !== 'number' || !navigator.setAppBadge) return;
  await (alert.badge > 0 ? navigator.setAppBadge(alert.badge) : navigator.clearAppBadge()).catch(() => {});
}

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const [, game] = /^game-([\w-]+)$/.exec(event.notification.tag) || [];
  event.waitUntil(openApp(event.notification.data?.url || './', game));
});

async function openApp(address, game) {
  for (const page of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
    try {
      await page.focus();
      if (game) page.postMessage({ openGame: game });
      return page;
    } catch {
      // this one can't come to the front: try the next
    }
  }
  return self.clients.openWindow(game ? `${address}#g=${game}` : address);
}
