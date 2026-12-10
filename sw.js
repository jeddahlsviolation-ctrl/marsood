// يحفظ ملفات الموقع في الجوال ليفتح بدون إنترنت.
// عند أي تحديث للموقع غيّر رقم الإصدار هنا.
const VERSION = 'marsood-v1';
const FILES = [
  './', './index.html', './config.js', './fonts.css', './manifest.webmanifest',
  './vendor/html2canvas.min.js', './vendor/jspdf.umd.min.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/icon-maskable-512.png',
  './fonts/tajawal-arabic-400-normal.woff2', './fonts/tajawal-arabic-500-normal.woff2',
  './fonts/tajawal-arabic-700-normal.woff2', './fonts/tajawal-arabic-800-normal.woff2',
  './fonts/tajawal-latin-400-normal.woff2', './fonts/tajawal-latin-500-normal.woff2',
  './fonts/tajawal-latin-700-normal.woff2', './fonts/tajawal-latin-800-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // طلبات Google لا تمر هنا
  // الصفحة: من الإنترنت أولًا (لتصل التحديثات) ثم من الجوال عند عدم الاتصال
  const isConfig = new URL(req.url).pathname.endsWith('/config.js');
  if (req.mode === 'navigate' || isConfig) {
    const key = isConfig ? './config.js' : './index.html';
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(key, copy)); }
      return res;
    }).catch(() => caches.match(key)));
    return;
  }
  // باقي الملفات: من الجوال أولًا
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
