/* Game Night service worker v3 (webpush-p1, Dec 4): v2 (page from the network first, so a new version shows on the next open;
   the phone's copy is only used when the network is slow (3 s) or offline) + lock-screen alerts. */
const C='gn-v2';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./icon-180.png','./icon-192.png','./icon-512.png','./manifest.webmanifest']).catch(()=>{})));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();const had=ks.includes('gn-v1');
  await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));await self.clients.claim();
  if(had){const cl=await self.clients.matchAll({type:'window'});cl.forEach(c=>{try{c.postMessage('gn-updated')}catch(_){}})}})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  const isPage=r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
  if(isPage){e.respondWith(caches.open(C).then(c=>{const net=fetch(r,{cache:'no-store'}).then(res=>{if(res&&res.ok)c.put('./',res.clone());return res});
      const slow=new Promise(ok=>setTimeout(ok,3000)).then(()=>c.match('./'));
      return Promise.race([net.catch(()=>c.match('./')),slow.then(h=>h||net)]).then(x=>x||net)}));return}
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}))});
/* webpush-p1: show the alert, set the number on the app icon, open the app when tapped */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():''}}
  e.waitUntil((async()=>{const o={body:d.body||'',icon:'./icon-192.png',badge:'./icon-192.png',data:{url:d.url||'./'}};if(d.tag)o.tag=d.tag;
    await self.registration.showNotification(d.title||'Game Night',o);
    try{if(typeof d.badge==='number'&&self.navigator&&self.navigator.setAppBadge){d.badge>0?await self.navigator.setAppBadge(d.badge):await self.navigator.clearAppBadge()}}catch(_){}})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil((async()=>{const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of cl){if('focus' in c){try{await c.focus();return}catch(_){}}}if(self.clients.openWindow)await self.clients.openWindow(url)})())});
