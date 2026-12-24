// Cache only the app shell. Animal records stay in localStorage.
const CACHE = "herp-dex-v3"
const ASSETS = [
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/images/world-map.svg",
  "/images/beetle-sprite.png",
]

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const page = await fetch("/", { cache: "reload" })
    if (!page.ok) throw new Error("Unable to load the collection page")
    const markup = await page.clone().text()
    const chunks = new Set()
    for (const match of markup.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:css|js)(?:\?[^"]*)?)"/g)) {
      chunks.add(match[1].replaceAll("&amp;", "&"))
    }
    await cache.addAll([...ASSETS, ...chunks])
    await cache.put("/", page)
    await self.skipWaiting()
  })())
})

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener("fetch", event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== self.location.origin) return
  const home = request.mode === "navigate" && (url.pathname === "/" || url.pathname === "/index.html")
  if (!home && !ASSETS.includes(url.pathname) && !url.pathname.startsWith("/_next/static/")) return
  const key = home ? "/" : request
  event.respondWith((async () => {
    let response
    try {
      response = await fetch(request)
    } catch (error) {
      const cached = await caches.match(key, { cacheName: CACHE })
      if (cached) return cached
      throw error
    }
    if (response.status >= 500) return (await caches.match(key, { cacheName: CACHE })) || response
    if (response.ok && response.status === 200) {
      try {
        const cache = await caches.open(CACHE)
        await cache.put(key, response.clone())
      } catch {
        // If storage is full, the online response still works.
      }
    }
    return response
  })())
})
