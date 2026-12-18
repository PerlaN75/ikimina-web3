const CACHE = 'ikimina-v403';
const FILES = [
  'index.html',
  'create-join.html',
  'injira.html',
  'umuyobozi.html',
  'home.html',
  'manifest.json',
  'ikimina.jpg',
  'icon-192.png',
  'icon-512.png',
  'agaseke.jpg',
  'owapc/owapc.html',
  'owapc/owapc-manifest.json',
  'owapc/OwAPC-icon-192.jpg',
  'owapc/OwAPC-icon-512.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(async c => {
      for (const f of FILES) { try { await c.add(f); } catch(err){} }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (!e.request.url.startsWith('http')) return;
  // NEVER intercept Firebase / Google - let browser fetch it fresh, never return HTML as JS
  if (e.request.url.includes('gstatic.com') || e.request.url.includes('googleapis.com') || e.request.url.includes('firebase') || e.request.url.includes('firestore') || e.request.url.includes('google.com')) {
    return;
  }
  // Only handle same-origin files, not cross-origin
  if (!e.request.url.startsWith(self.location.origin)) {
    return;
  }
  if (e.request.url.includes('.html') || e.request.url.endsWith('/') || e.request.url.endsWith('.web.app') || e.request.url.includes('manifest.json')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request)))
  );
});
