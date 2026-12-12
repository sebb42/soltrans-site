// Wave service worker: keeps the app working offline once it has been opened over http(s).
// App files: cache first, refreshed in the background. Fonts, Leaflet and map tiles: cached as they're used.
const CACHE = 'wave-v1';
const APP = ['wave.html', 'wave.css', 'wave.js', 'site.css', 'core.js', 'data.js', 'shapes.js', 'planner.js', 'fares.js',
  'tickets.js', 'pages.js', 'live.js', 'manifest.webmanifest', 'icons/wave.svg', 'icons/wave-192.png', 'icons/wave-512.png', 'icons/wave-180.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => { if (res.ok || res.type === 'opaque') cache.put(e.request, res.clone()); return res; }).catch(() => hit);
    return hit || fresh;
  }));
});
