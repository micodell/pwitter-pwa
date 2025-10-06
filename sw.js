const CHACE_NAME = 'pwitter-cache-v1';
const STATIC_ASSETS = [
    './',
    './index.html',
    './login.html',
    './main.js',
    'https://cdn.tailwindcss.com'
];

self.addEventListener('install', (e) => {
    console.log("SW installing..");
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log('SW Caching static assets');
            return cache.addAll(STATIC_ASSETS);
        })
    );
    self.skipWaiting();
});
self.addEventListener('activate', (e) => {
    console.log("SW activated!");
    e.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if(cache !== CACHE_NAME) {
                        console.log('SW Clearing old cache: ', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
});

self.addEventListener('fetch', (e) => {
    const requestUrl = new URL(e.request.url);
    if(requestUrl.hostname === 'localhost' && requestUrl.port === '3000') {
        e.respondWith(
            caches.open(CACHE_NAME).then(cache => {
                return cache.match(e.request).then(cachedResponse => {
                    const fetchPromise = fetch(e.request).then(networkResponse => {
                        cache.put(e.request, networkResponse.clone());
                        return networkResponse;
                    });
                    return cachedResponse || fetchPromise;
                });
            })
        );
    } else {
        e.respondWith(
            caches.match(e.request).then(response => {
                return response || fetch(e.request);
            })
        );
    }
});
