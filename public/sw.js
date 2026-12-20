const PAGE_CACHE = 'pages-v1';
const STATIC_CACHE = 'static-v1';
const OFFLINE_CACHE = 'offline-v1';
const CACHE_LIST = new Set([PAGE_CACHE, STATIC_CACHE, OFFLINE_CACHE]);
const OFFLINE_URL = '/offline';
const MAX_PAGE_COUNT = 50;
const MAX_STATIC_COUNT = 300;

self.addEventListener('install', (event) => {
  event.waitUntil(cacheOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keyList) =>
        Promise.all(keyList.filter((key) => !CACHE_LIST.has(key)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'CACHE_STATIC') {
    return;
  }

  event.waitUntil(
    Promise.all([cacheStatic(event.data.urlList), cacheOfflinePage()]).catch(() => {}),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(event));

    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(event));
  }
});

async function networkFirst(event) {
  const { request } = event;

  try {
    const response = await fetch(request);

    if (response.ok) {
      event.waitUntil(put(PAGE_CACHE, request, response.clone(), MAX_PAGE_COUNT));
    }

    return response;
  } catch {
    return (
      (await caches.match(request, {
        cacheName: PAGE_CACHE,
      })) ??
      (await caches.match(OFFLINE_URL, {
        cacheName: OFFLINE_CACHE,
      })) ??
      Response.error()
    );
  }
}

async function cacheFirst(event) {
  const { request } = event;

  const cached = await caches.match(request, {
    cacheName: STATIC_CACHE,
  });

  if (cached) {
    return cached;
  }

  const response = await fetch(request);

  if (response.ok) {
    event.waitUntil(put(STATIC_CACHE, request, response.clone(), MAX_STATIC_COUNT));
  }

  return response;
}

async function cacheOfflinePage() {
  const cache = await caches.open(OFFLINE_CACHE);

  await cache.add(OFFLINE_URL);
}

async function cacheStatic(urlList) {
  const cache = await caches.open(STATIC_CACHE);
  const cachedList = await Promise.all(urlList.map((url) => cache.match(url)));
  const missingUrlList = urlList.filter((_, index) => !cachedList[index]);

  if (missingUrlList.length > 0) {
    await cache.addAll(missingUrlList);
    await trim(cache, MAX_STATIC_COUNT);
  }
}

async function put(cacheName, request, response, maxCount) {
  const cache = await caches.open(cacheName);

  await cache.put(request, response);
  await trim(cache, maxCount);
}

async function trim(cache, maxCount) {
  const keyList = await cache.keys();
  const overflowList = keyList.slice(0, Math.max(0, keyList.length - maxCount));

  await Promise.all(overflowList.map((key) => cache.delete(key)));
}
