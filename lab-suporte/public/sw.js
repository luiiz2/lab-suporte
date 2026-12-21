const prefix = 'lab-suporte-' + self.registration.scope + '-'
const cacheName = prefix + 'v6-' + '__HASH__'
const assets = /*ASSETS*/ []

const isCriticalAsset = (url) =>
  url === './' ||
  url === './index.html' ||
  url === './manifest.webmanifest' ||
  /\.(?:js|css)$/i.test(url)

async function cacheWithRetry(cache, url) {
  try {
    await cache.add(url)
    return true
  } catch {
    try {
      await cache.add(url)
      return true
    } catch (err) {
      console.warn('[sw] Falha ao pré-carregar ativo secundário:', url, err)
      return false
    }
  }
}

async function cacheSecondaryAssets(cache, list) {
  const batchSize = 8
  for (let i = 0; i < list.length; i += batchSize) {
    const batch = list.slice(i, i + batchSize)
    await Promise.allSettled(batch.map((url) => cacheWithRetry(cache, url)))
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      const critical = assets.filter(isCriticalAsset)
      const secondary = assets.filter((u) => !isCriticalAsset(u))
      await cache.addAll(critical)
      await cacheSecondaryAssets(cache, secondary)
    })(),
  )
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
        const res = await fetch(req)
        if (res.ok && res.type === 'basic') {
          try {
            await cache.put(req, res.clone())
          } catch {
            /* Limite de armazenamento: mantém resposta da rede */
          }
        }
        return res
      } catch {
        if (req.mode === 'navigate') return await cache.match('./index.html')
        return Response.error()
      }
    })(),
  )
})
