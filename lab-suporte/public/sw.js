const prefix = 'lab-suporte-' + self.registration.scope + '-'
const cacheName = prefix + '__HASH__'
const assets = /*ASSETS*/ []
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets)))
})
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true })
      if (hit) return hit
      try {
        return await fetch(req)
      } catch {
        if (req.mode === 'navigate') return await cache.match('./index.html')
        return Response.error()
      }
    })(),
  )
})
