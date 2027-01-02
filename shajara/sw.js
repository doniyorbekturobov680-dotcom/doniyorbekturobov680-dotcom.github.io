/* Oflayn ishlash. Internet bor boʻlsa doim yangi nusxa olinadi, yoʻq boʻlsa saqlangani ochiladi.
 * Shajaralarning oʻzi bu yerda emas: ular IndexedDB da. */
const OMBOR = 'shajara-10';
const ASOS = ['./', 'daraxt/', 'nasab/', 'bot/', 'bot/kirish.js', 'belgi.svg', 'belgi-192.png', 'manifest.webmanifest',
  ...['koshin.svg', 'novda.svg', 'girih.svg', 'yulduz.svg', 'shajara.css', 'daraxt.css', 'rejim.js', 'alifbo.js', 'bosh.js', 'bezak.js', 'naqsh.js', 'chizma.js', 'model.js', 'ombor.js', 'namunalar.js', 'daraxt.js', 'server.js', 'sozlama.js', 'ilova.js', 'bot.js', 'bulut.js', 'klaviatura.js', 'qarindosh.js', 'jins.js', 'hisob.js', 'taklif.js', 'yozish.js', 'eksport.js', 'qrcode.mjs'].map((x) => `kod/${x}`),
  ...['shrift.css', 'alegreya-latin-500-normal.woff2', 'alegreya-latin-700-normal.woff2', 'alegreya-sans-latin-400-normal.woff2', 'alegreya-sans-latin-500-normal.woff2', 'alegreya-sans-latin-700-normal.woff2', 'alegreya-cyrillic-500-normal.woff2', 'alegreya-cyrillic-ext-500-normal.woff2', 'alegreya-cyrillic-700-normal.woff2', 'alegreya-cyrillic-ext-700-normal.woff2', 'alegreya-sans-cyrillic-400-normal.woff2', 'alegreya-sans-cyrillic-500-normal.woff2', 'alegreya-sans-cyrillic-700-normal.woff2', 'alegreya-sans-cyrillic-ext-400-normal.woff2', 'alegreya-sans-cyrillic-ext-500-normal.woff2', 'alegreya-sans-cyrillic-ext-700-normal.woff2'].map((x) => `kod/shrift/${x}`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(OMBOR).then((c) => c.addAll(ASOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('shajara-') && x !== OMBOR).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /\/yuklash\/|\.mp4$|bot\.json$/.test(u.pathname) || !/^\/(?:shajara|img\/shajara|img\/tarix)\//.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(OMBOR), kalit = u.origin + u.pathname; // ?yozuv=krill ham oʻsha sahifa
    const ozgarmas = /\.(?:woff2|webp|png)$/.test(u.pathname), bor = await c.match(kalit);
    if (ozgarmas && bor) return bor;
    const tarmoq = fetch(r).then((j) => { if (j.ok && j.type === 'basic') c.put(kalit, j.clone()); return j; });
    if (!bor) return tarmoq;
    tarmoq.catch(() => {});
    // Sekin internetda 4 soniyadan ortiq kutdirmaydi
    return Promise.race([tarmoq, new Promise((ha) => setTimeout(() => ha(bor), 4000))]).catch(() => bor);
  })());
});
