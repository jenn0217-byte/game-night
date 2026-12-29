/* Game Night service worker v4: the app opens at once from the phone's saved copy, and the newest copy is fetched in the background (a quick "has it changed?" check, so an unchanged app is not downloaded again). The page's own update check then switches to the new version by itself on the home screen, or shows "New version ready". Files with ?v= in the address never change, so they come straight from the saved copy; other files (small) are checked with the server first so all of a game's files stay the same version, with the saved copy used when offline or slow (2.5 s). Keeps v3's lock-screen alerts. */
/* files of one publish share one Last-Modified (within a second or two). DEP = the newest publish seen in the last 3 minutes; SLOW = no waiting until then */
const C = 'gn-v2';
let DEP = 0,
  DEPT = 0,
  SLOW = 0;
const seen = res => {
  try {
    const m = res && res.ok && Date.parse(res.headers.get('last-modified') || '');
    if (m && (Date.now() - DEPT > 18e4 || m >= DEP - 8e3)) {
      DEP = m;
      DEPT = Date.now();
    }
    if (res) SLOW = 0;
  } catch (_) {}
  return res;
};
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./icon-180.png', './manifest.webmanifest']).catch(() => {})));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(
    (async () => {
      const ks = await caches.keys();
      const had = ks.includes('gn-v1');
      await Promise.all(ks.filter(k => k !== C && !['gn-nrm', 'gn-figs', 'gn-last'].includes(k)).map(k => caches.delete(k)));
      await self.clients.claim();
      if (had) {
        const cl = await self.clients.matchAll({ type: 'window' });
        cl.forEach(c => {
          try {
            c.postMessage('gn-updated');
          } catch (_) {}
        });
      }
    })(),
  );
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  /* the app's own page only: Lavi Island's page is called index.html too, and got the app instead */
  const home = new URL(self.registration.scope).pathname,
    isPage = r.mode === 'navigate' || u.pathname === home || u.pathname === home + 'index.html';
  if (isPage) {
    const net = caches.open(C).then(c =>
      fetch(r.url, { cache: 'no-cache' }).then(res => {
        seen(res);
        if (res && res.ok) return c.put('./', res.clone()).then(() => res);
        return res;
      }),
    );
    e.waitUntil(net.catch(() => {}));
    e.respondWith(
      caches
        .open(C)
        .then(c => c.match('./'))
        .then(h => h || net.catch(() => caches.match('./'))),
    );
    return;
  }
  const fixed = u.searchParams.has('v') && !/[.](css|js)$/.test(u.pathname);
  e.respondWith(
    caches.open(C).then(async c => {
      const hit = await c.match(r);
      if (hit && fixed) return hit;
      if (
        hit &&
        (Date.now() < SLOW ||
          (DEP &&
            Date.now() - DEPT < 18e4 &&
            Math.abs(Date.parse(hit.headers.get('last-modified') || '') - DEP) <= 8e3))
      )
        return hit;
      const net = fetch(r, fixed ? {} : { cache: 'no-cache' }).then(res => {
        if (!fixed) seen(res);
        if (res && res.ok) return c.put(r, res.clone()).then(() => res);
        return res || hit;
      });
      if (!hit) return net;
      let done = 0;
      net.then(
        () => {
          done = 1;
        },
        () => {
          done = 1;
        },
      );
      e.waitUntil(net.catch(() => {}));
      return Promise.race([
        net.catch(() => hit),
        new Promise(ok =>
          setTimeout(() => {
            if (!done) SLOW = Date.now() + 2e4;
            ok(hit);
          }, 2500),
        ),
      ]);
    }),
  );
});
/* on the very first visit the page was loaded before this worker existed, so the page asks for its own copy to be kept (taken from the browser's cache, not downloaded again); the next open is then instant */
self.addEventListener('message', e => {
  const k = e.data && e.data.gnKeep;
  if (!k || !String(k).startsWith(self.registration.scope)) return;
  e.waitUntil(
    caches
      .open(C)
      .then(async c => {
        if (await c.match('./')) return;
        const r = await fetch(k, { cache: 'force-cache' });
        if (r.ok && /html/.test(r.headers.get('content-type') || '')) await c.put('./', r);
      })
      .catch(() => {}),
  );
});
/* show the alert, set the number on the app icon, open the app when tapped */
self.addEventListener('push', e => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch (_) {
    d = { body: e.data ? e.data.text() : '' };
  }
  e.waitUntil(
    (async () => {
      const o = { body: d.body || '', icon: './icon-192.png', badge: './icon-192.png', data: { url: d.url || './' } };
      if (d.tag) o.tag = d.tag;
      await self.registration.showNotification(d.title || 'Game Night', o);
      try {
        if (typeof d.badge === 'number' && self.navigator && self.navigator.setAppBadge) {
          d.badge > 0 ? await self.navigator.setAppBadge(d.badge) : await self.navigator.clearAppBadge();
        }
      } catch (_) {}
    })(),
  );
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    (async () => {
      const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of cl) {
        if ('focus' in c) {
          try {
            await c.focus();
            return;
          } catch (_) {}
        }
      }
      if (self.clients.openWindow) await self.clients.openWindow(url);
    })(),
  );
});
