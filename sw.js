// Sprint45 offline shell. Bump VERSION after every deploy so phones pick up the new files.
const V = 'sprint45-1.0.0';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'story.js', 'data.js', 'firebase-config.js', 'manifest.json', 'about.html', 'privacy.html', 'terms.html', 'icon-192.png', 'icon-512.png'];
const HOSTS = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !(u.origin === location.origin || HOSTS.includes(u.hostname))) return;
  const fresh = caches.open(V).then(c => fetch(r).then(res => { if (res.ok && !res.redirected) c.put(r, res.clone()); return res; }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(r).then(hit => hit || fresh.catch(() => r.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
