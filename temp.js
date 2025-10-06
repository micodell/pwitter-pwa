// self.addEventListener('install', (e) => {
//     console.log("SW installing..");
// });
// self.addEventListener('activate', (e) => {
//     console.log("SW activated!");
// });
const CACHE_NAME = 'pwitter-cache-v1';
const STATIC_ASSETS = [
    './',
    './index.html',
    './login.html',
    './main.js',
    'https://cdn.tailwindcss.com' 
];

// INSTALL: Cache the static assets of the application shell
self.addEventListener('install', event => {
    console.log('[SW] Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log('[SW] Caching static assets');
            return cache.addAll(STATIC_ASSETS);
        })
    );
    self.skipWaiting();
});

// ACTIVATE: Clean up old caches
self.addEventListener('activate', event => {
    console.log('[SW] Activating...');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        console.log('[SW] Clearing old cache:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
});

// FETCH: Serve from cache first, then network (Cache-First strategy for API calls)
self.addEventListener('fetch', event => {
    const requestUrl = new URL(event.request.url);

    // Only apply cache-first for API calls to our json-server
    if (requestUrl.hostname === 'localhost' && requestUrl.port === '3000') {
        event.respondWith(
            caches.open(CACHE_NAME).then(cache => {
                return cache.match(event.request).then(cachedResponse => {
                    const fetchPromise = fetch(event.request).then(networkResponse => {
                        // If we get a valid response, update the cache
                        cache.put(event.request, networkResponse.clone());
                        return networkResponse;
                    });
                    // Return cached response if available, otherwise wait for the network
                    return cachedResponse || fetchPromise;
                });
            })
        );
    } else {
        // For all other requests (like CSS from CDN), use a standard cache-first strategy
        event.respondWith(
            caches.match(event.request).then(response => {
                return response || fetch(event.request);
            })
        );
    }
});
