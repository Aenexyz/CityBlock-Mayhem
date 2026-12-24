// CityBlock Mayhem service worker: keeps the game on the device so solo mode works offline.
// Bump CACHE when releasing so players pick up the new version.
const CACHE = 'cbm-v113';
const CORE = ['./', './index.html', './three.min.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-192.png', './icon-maskable-512.png', './favicon-32.png',
  './icons/pu-arrow.png', './icons/pu-shadow.png', './icons/pu-dragon.png', './icons/pu-sparkballs.png', './icons/pu-blackhole.png', './icons/pu-eball.png', './icons/pu-laser.png', './icons/pu-meteor.png', './icons/pu-firestorm.png', './icons/pu-mega.png', './icons/pu-sticky.png', './icons/pu-drone.png', './icons/pu-freeze.png', './icons/pu-slow.png', './icons/pu-antigrav.png', './icons/pu-lightning.png', './icons/pu-nova.png', './icons/pu-giant.png', './icons/pu-bomb.png', './icons/pu-poison.png', './icons/pu-magma.png', './icons/pu-nocd.png', './icons/pu-shield.png', './icons/pu-heal.png', './icons/pu-stealth.png',
  './art/mode-super.jpg', './art/mode-normal.jpg', './art/mode-zombie.jpg', './art/map-city.jpg', './art/map-tunnels.jpg', './art/map-dm.jpg', './art/map-col.jpg', './art/map-dm2.jpg', './art/map-zm.jpg',
  './icons/n-bomb.png', './icons/n-slash.png', './icons/n-drone.png', './icons/n-mega.png', './icons/n-shield.png', './icons/n-heal.png', './icons/n-stealth.png', './icons/n-compass.png', './icons/n-mine.png', './icons/n-frag.png', './icons/n-molotov.png', './icons/n-vest.png', './icons/n-helmet.png', './icons/n-flash.png', './icons/n-smoke.png', './icons/headshot.png', './icons/kill-skull.png',
  './characters.js', './art/char-soldier.jpg', './art/char-knight.jpg', './art/char-fighter.jpg', './art/char-panda.jpg', './art/char-hooded.jpg', './art/char-agent.jpg', './art/char-orc.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // online play talks to Firebase live; never cache that traffic
  if (/firebaseio\.com|firebasedatabase\.app|googleapis\.com\/identitytoolkit/.test(url.host + url.pathname)) return;
  // the game page: try the network first so updates arrive, fall back to the saved copy offline
  if (req.mode === 'navigate' || (url.origin === location.origin && url.pathname.endsWith('/index.html'))) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; })
      .catch(() => caches.match('./index.html').then(r => r || caches.match('./'))));
    return;
  }
  // everything else (Three.js, icons, the font, Firebase scripts): saved copy first, then the network
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => hit)));
});
