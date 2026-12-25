// Wave service worker: keeps the app working offline once it has been opened over http(s).
// Installing skips the browser's own cache ('reload'), so a new version is never a mix of old and new files.
// '?theme=dark' and the like don't matter for our files; for anyone else's address (fonts, tiles) every part does.
// App files: cache first, refreshed in the background. Fonts and map tiles: cached as they're used.
const CACHE = 'wave-7262d012b9'; // set by stamp_sw.py from the files below: don't edit by hand
const APP = ['wave.html', 'css/wave.css', 'css/trains.css', 'css/la2016.css', 'js/wave.js', 'js/icons.js', 'js/saved.js', 'assets/fonts/manrope.woff2', 'assets/fonts/bricolage.woff2',
  'map.html', 'js/tubemap.js', 'js/tubemap-config.js', 'data/tubemap-data.js', 'css/site.css', 'css/dark.css', 'js/theme.js', 'js/lang.js', 'js/es.js', 'js/places.js', 'js/places-data.js', 'js/core.js', 'js/door.js', 'js/trains.js', 'js/sunny.js', 'js/choose.js', 'data/data.js', 'data/settings.js', 'data/shapes.js', 'data/access.js', 'js/access.js', 'js/planner.js', 'js/fares.js',
  'js/tickets.js', 'js/pages.js', 'js/live.js', 'js/board.js', 'js/northpole.js', 'js/la2016.js', 'js/thanks.js', 'vendor/gsap/gsap.min.js', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css',
  'vendor/leaflet/images/layers.png', 'vendor/leaflet/images/layers-2x.png', 'vendor/leaflet/images/marker-icon.png', 'vendor/leaflet/images/marker-shadow.png',
  'manifest.webmanifest', 'assets/icons/wave.svg', 'assets/logos/grid.svg', 'assets/logos/coastline.png', 'assets/logos/alta.png', 'assets/logos/cr.svg', 'assets/logos/tram.svg',
  'assets/logos/tsd.svg', 'assets/logos/tps.svg', 'assets/logos/tsf.svg', 'assets/logos/tsc.svg', 'assets/logos/mtn.svg', 'assets/icons/wave-192.png', 'assets/icons/wave-512.png', 'assets/icons/wave-180.png', 'assets/photos/lax.jpg'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // distances, buses and addresses (door.js) are asked for fresh every time, and nobody's address belongs in a cache
  if (/(^|\.)(openstreetmap\.de|transitous\.org|komoot\.io)$/.test(new URL(e.request.url).hostname)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: e.request.url.startsWith(self.location.origin) });
    const fresh = fetch(e.request).then(res => { if (res.ok || res.type === 'opaque') cache.put(e.request, res.clone()); return res; }).catch(() => hit);
    return hit || fresh;
  }));
});
