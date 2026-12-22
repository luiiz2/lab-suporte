const prefix = 'lab-suporte-' + self.registration.scope + '-'
const shellCacheName = prefix + 'shell-v6-' + '__HASH__'
const mediaCacheName = prefix + 'media-v6'

const shellAssets = /*SHELL_ASSETS*/ []
const iconAssets = /*ICON_ASSETS*/ []
const chunkAssets = /*CHUNK_ASSETS*/ []
const mediaAssets = /*MEDIA_ASSETS*/ []
const offlineTransferBytes = __OFFLINE_BYTES__

const toAbs = (path) => new URL(path, self.registration.scope).href
const swAbsUrl = toAbs('./sw.js')
const mediaUrlSet = new Set(mediaAssets.map(toAbs))
const iconUrlSet = new Set(iconAssets.map(toAbs))
const chunkUrlSet = new Set(chunkAssets.map(toAbs))

const stripQueryHash = (rawUrl) => {
  const u = new URL(rawUrl)
  u.search = ''
  u.hash = ''
  return u.href
}

const isMediaUrl = (rawUrl) => {
  const clean = stripQueryHash(rawUrl)
  if (mediaUrlSet.has(clean)) return true
  return /\/assets\/[^/]+\.(?:webp|png|jpe?g)$/i.test(new URL(clean).pathname)
}

const buildCacheRequest = (url) =>
  url === './' || url === './index.html' || url === './manifest.webmanifest'
    ? new Request(url, { cache: 'no-cache' })
    : url

async function fetchAndStore(cache, url) {
  const req = buildCacheRequest(url)
  const res = await fetch(req)
  if (!res.ok || res.type !== 'basic') {
    throw new Error(`HTTP ${res.status} em ${url}`)
  }
  await cache.put(url, res)
}

async function cacheWithRetry(cache, url) {
  try {
    await fetchAndStore(cache, url)
    return true
  } catch {
    try {
      await fetchAndStore(cache, url)
      return true
    } catch {
      return false
    }
  }
}

async function getOfflineStatus() {
  const [shellCache, mediaCache] = await Promise.all([
    caches.open(shellCacheName),
    caches.open(mediaCacheName),
  ])
  const [shellKeys, mediaKeys] = await Promise.all([shellCache.keys(), mediaCache.keys()])
  const shellHit = new Set(shellKeys.map((req) => stripQueryHash(req.url)))
  const mediaHit = new Set(mediaKeys.map((req) => stripQueryHash(req.url)))

  let iconsCached = 0
  for (const url of iconUrlSet) if (shellHit.has(url)) iconsCached++

  let chunksCached = 0
  for (const url of chunkUrlSet) if (shellHit.has(url)) chunksCached++

  let mediaCached = 0
  for (const url of mediaUrlSet) if (mediaHit.has(url)) mediaCached++

  const total = iconUrlSet.size + chunkUrlSet.size + mediaUrlSet.size
  const cached = iconsCached + chunksCached + mediaCached
  return {
    type: 'OFFLINE_STATUS',
    cached,
    total,
    iconsCached,
    iconsTotal: iconUrlSet.size,
    chunksCached,
    chunksTotal: chunkUrlSet.size,
    mediaCached,
    mediaTotal: mediaUrlSet.size,
    transferBytes: offlineTransferBytes,
    done: cached >= total,
  }
}

async function broadcast(payload) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true })
  for (const client of clients) client.postMessage(payload)
}

let fullOfflineTask = null

async function downloadFullOffline() {
  if (fullOfflineTask) return fullOfflineTask
  fullOfflineTask = (async () => {
    const [shellCache, mediaCache] = await Promise.all([
      caches.open(shellCacheName),
      caches.open(mediaCacheName),
    ])
    const [shellKeys, mediaKeys] = await Promise.all([shellCache.keys(), mediaCache.keys()])
    const shellHit = new Set(shellKeys.map((req) => stripQueryHash(req.url)))
    const mediaHit = new Set(mediaKeys.map((req) => stripQueryHash(req.url)))

    const queue = []
    for (const url of iconAssets) {
      if (!shellHit.has(toAbs(url))) queue.push({ cache: shellCache, url })
    }
    for (const url of chunkAssets) {
      if (!shellHit.has(toAbs(url))) queue.push({ cache: shellCache, url })
    }
    for (const url of mediaAssets) {
      if (!mediaHit.has(toAbs(url))) queue.push({ cache: mediaCache, url })
    }

    const total = iconAssets.length + chunkAssets.length + mediaAssets.length
    let cached = total - queue.length
    let failed = 0

    await broadcast({
      type: 'OFFLINE_PROGRESS',
      cached,
      total,
      failed,
      transferBytes: offlineTransferBytes,
      done: queue.length === 0,
      running: queue.length > 0,
    })

    const batchSize = 6
    for (let i = 0; i < queue.length; i += batchSize) {
      const batch = queue.slice(i, i + batchSize)
      const results = await Promise.allSettled(
        batch.map((item) => cacheWithRetry(item.cache, item.url)),
      )
      for (const result of results) {
        if (result.status === 'fulfilled' && result.value) cached++
        else failed++
      }
      await broadcast({
        type: 'OFFLINE_PROGRESS',
        cached,
        total,
        failed,
        transferBytes: offlineTransferBytes,
        done: cached >= total && failed === 0,
        running: i + batchSize < queue.length,
      })
    }

    const finalStatus = await getOfflineStatus()
    await broadcast({
      type: 'OFFLINE_PROGRESS',
      ...finalStatus,
      failed,
      running: false,
    })
    return finalStatus
  })().finally(() => {
    fullOfflineTask = null
  })
  return fullOfflineTask
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(shellCacheName)
      await cache.addAll(shellAssets.map(buildCacheRequest))
      // Ícones são secundários: falha parcial não impede a instalação do App Shell.
      await Promise.allSettled(iconAssets.map((url) => cacheWithRetry(cache, url)))
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== shellCacheName && key !== mediaCacheName) {
          await caches.delete(key)
        }
      }
      // Mantém imagens inalteradas entre versões e remove apenas URLs antigas.
      const mediaCache = await caches.open(mediaCacheName)
      for (const req of await mediaCache.keys()) {
        if (!mediaUrlSet.has(stripQueryHash(req.url))) {
          await mediaCache.delete(req)
        }
      }
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  const data = event.data
  if (data === 'SKIP_WAITING') {
    self.skipWaiting()
    return
  }
  if (!data || typeof data !== 'object') return

  if (data.type === 'GET_OFFLINE_STATUS') {
    const port = event.ports && event.ports[0]
    event.waitUntil(
      getOfflineStatus()
        .then((status) => {
          if (port) port.postMessage(status)
          else if (event.source && 'postMessage' in event.source) event.source.postMessage(status)
        })
        .catch(() => {
          if (port) port.postMessage({ type: 'OFFLINE_STATUS', error: true })
        }),
    )
    return
  }

  if (data.type === 'CACHE_FULL_OFFLINE') {
    event.waitUntil(
      downloadFullOffline().catch(() =>
        broadcast({
          type: 'OFFLINE_PROGRESS',
          running: false,
          error: true,
        }),
      ),
    )
  }
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  if (stripQueryHash(req.url) === swAbsUrl) return

  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const shellCache = await caches.open(shellCacheName)
        const cached = await shellCache.match('./index.html', { ignoreSearch: true })
        if (cached) return cached
        try {
          return await fetch(req)
        } catch {
          return Response.error()
        }
      })(),
    )
    return
  }

  const targetCacheName = isMediaUrl(req.url) ? mediaCacheName : shellCacheName
  event.respondWith(
    (async () => {
      const cache = await caches.open(targetCacheName)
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
        return Response.error()
      }
    })(),
  )
})
