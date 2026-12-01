const CACHE = 'servis-demo-network-v2';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(p => new Request(p,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(req,{cache:'no-store'});
        if (response.ok) {
          const url = new URL(req.url);
          const root = new URL('./',self.registration.scope);
          if (url.pathname === root.pathname || url.pathname === new URL('index.html',root).pathname) await cache.put(new URL('index.html',root).href,response.clone());
        }
        return response;
      } catch (_) {
        return (await cache.match(new URL('index.html',self.registration.scope).href)) || Response.error();
      }
    })());
  }
});
