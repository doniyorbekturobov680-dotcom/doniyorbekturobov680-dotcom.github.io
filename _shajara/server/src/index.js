/* Shajara qisqa havola serveri (Cloudflare Worker + D1).
 * Server faqat shifrlangan baytlarni saqlaydi. Kalit havolaning # qismida, bu yerga hech qachon kelmaydi.
 * Ism, telefon, pochta, IP yoki brauzer maʼlumoti yozilmaydi.
 *   POST   /v1/s      yangi yozuv         Authorization: Bearer <token>  -> { id, ver }
 *   GET    /v1/s/:id  shifrlangan baytlar  ETag: "ver"
 *   PUT    /v1/s/:id  yangilash            Authorization + If-Match: "ver" yoki *
 *   DELETE /v1/s/:id  oʻchirish            Authorization
 */
const ENG_KATTA = 1_800_000; // D1 bitta qatori 2 MB dan oshmaydi
const MANZILLAR = 'https://talaba.me,https://localhost'; // sayt va Android ilovasi
const ALIFBO = '0123456789ABCDEFGHJKMNPQRSTVWXYZabcdefghjkmnpqrstvwxyz';

const izla = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join('');
function yangiId() {
  let s = '';
  while (s.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < 212 && s.length < 12) s += ALIFBO[x % 53];
  return s;
}
function teng(a, b) { let f = a.length ^ b.length; for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return f === 0; }

export default {
  async fetch(req, env) {
    const kelgan = req.headers.get('Origin') || '';
    const ruxsat = (env.MANZILLAR || MANZILLAR).split(',').map((x) => x.trim()).includes(kelgan);
    const bosh = { 'Access-Control-Allow-Origin': ruxsat ? kelgan : 'https://talaba.me', Vary: 'Origin', 'Access-Control-Expose-Headers': 'ETag', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    const json = (x, s = 200) => Response.json(x, { status: s, headers: bosh });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...bosh, 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE', 'Access-Control-Allow-Headers': 'Authorization,If-Match,Content-Type', 'Access-Control-Max-Age': '86400' } });
    if (kelgan && !ruxsat) return json({ xato: 'manzil' }, 403);

    const m = /^\/v1\/s(?:\/([0-9A-Za-z]{12}))?$/.exec(new URL(req.url).pathname);
    if (!m) return json({ xato: 'topilmadi' }, 404);
    const id = m[1], yozish = req.method !== 'GET';

    if (env.CHEKLOV) { // IP faqat hisoblagich kaliti, hech qayerga yozilmaydi
      const ip = req.headers.get('CF-Connecting-IP') || 'nomalum';
      const { success } = await env.CHEKLOV.limit({ key: `${yozish ? 'y' : 'o'}:${ip}` });
      if (!success) return json({ xato: 'kop' }, 429);
    }

    if (req.method === 'GET' && id) {
      const r = await env.DB.prepare('SELECT ver, jism FROM shajara WHERE id = ?').bind(id).first();
      if (!r) return json({ xato: 'topilmadi' }, 404);
      return new Response(new Uint8Array(r.jism), { headers: { ...bosh, 'Content-Type': 'application/octet-stream', ETag: `"${r.ver}"` } });
    }

    const token = /^Bearer ([\w-]{43})$/.exec(req.headers.get('Authorization') || '')?.[1];
    if (!token) return json({ xato: 'ruxsat' }, 403);
    const iz = await izla(token);

    if (req.method === 'DELETE' && id) {
      const r = await env.DB.prepare('SELECT iz FROM shajara WHERE id = ?').bind(id).first();
      if (!r) return json({ xato: 'topilmadi' }, 404);
      if (!teng(r.iz, iz)) return json({ xato: 'ruxsat' }, 403);
      await env.DB.prepare('DELETE FROM shajara WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }

    if (!(req.method === 'POST' && !id) && !(req.method === 'PUT' && id)) return json({ xato: 'usul' }, 405);
    if (+(req.headers.get('Content-Length') || 0) > ENG_KATTA) return json({ xato: 'katta' }, 413);
    const jism = await req.arrayBuffer();
    if (jism.byteLength > ENG_KATTA) return json({ xato: 'katta' }, 413);
    if (jism.byteLength < 60) return json({ xato: 'bosh' }, 400);
    const hozir = Date.now();

    if (req.method === 'POST') {
      const yangi = yangiId();
      await env.DB.prepare('INSERT INTO shajara (id, iz, ver, jism, yaratildi, yangilandi) VALUES (?, ?, 1, ?, ?, ?)').bind(yangi, iz, jism, hozir, hozir).run();
      return json({ id: yangi, ver: 1 }, 201);
    }
    const r = await env.DB.prepare('SELECT iz, ver FROM shajara WHERE id = ?').bind(id).first();
    if (!r) return json({ xato: 'topilmadi' }, 404);
    if (!teng(r.iz, iz)) return json({ xato: 'ruxsat' }, 403);
    const kut = req.headers.get('If-Match') || '';
    if (kut !== '*' && kut.replace(/\D/g, '') !== String(r.ver)) return json({ xato: 'eski', ver: r.ver }, 409);
    // ver shartda ham bor: ikki admin bir vaqtda yozsa, faqat bittasi oʻtadi
    const y = await env.DB.prepare('UPDATE shajara SET jism = ?, ver = ver + 1, yangilandi = ? WHERE id = ? AND ver = ?').bind(jism, hozir, id, r.ver).run();
    if (!y.meta.changes) return json({ xato: 'eski' }, 409);
    return json({ ver: r.ver + 1 });
  },
};
