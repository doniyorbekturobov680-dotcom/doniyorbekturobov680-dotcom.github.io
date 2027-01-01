/* Shajara serveri (Cloudflare Worker + D1). Faqat shifrlangan baytlarni saqlaydi: ism ham, oʻzgarish ham serverga ochiq kelmaydi.
 * Kalitlar havolaning # qismida yashaydi. Telefon, pochta, IP yoki brauzer maʼlumoti yozilmaydi.
 * Bosh admin (Authorization: Bearer <token>):
 *   POST   /v1/s                 yangi shajara                 -> { id, ver }
 *   PUT    /v1/s/:id             yangilash, If-Match: "ver"    -> { ver }
 *   DELETE /v1/s/:id             oʻchirish (kichik adminlar, takliflar va xabarnoma bilan birga)
 *   PUT    /v1/s/:id/y/:n        kichik admin qoʻshish: sarlavha X-Iz = uning tokenining izi
 *   DELETE /v1/s/:id/y/:n        uni bekor qilish
 *   GET    /v1/s/:id/t           kutayotgan takliflar          -> [{ tid, n, vaqt, jism }]
 *   PUT    /v1/s/:id/t/:tid      javob berish: jism = shifrlangan javob. Taklifning oʻzi oʻchadi, javobi qoladi
 * Hamma (havolasi bor odam):
 *   GET    /v1/s/:id             shifrlangan shajara, ETag: "ver"
 * Kichik admin (oʻz tokeni va X-Yordamchi: n bilan):
 *   POST   /v1/s/:id/t           taklif yuborish               -> { tid }
 *   GET    /v1/s/:id/t/meniki    oʻz takliflari va javoblari   -> [{ tid, holat, javob }]
 *   DELETE /v1/s/:id/t/:tid      kutayotgan taklifini qaytarib olish
 * Telegram xabarnomasi: faqat bosh admin oʻzi yoqsa. Chat raqami bu yerga ochiq kelmaydi, uni bot oʻz kaliti bilan shifrlab beradi (belgi).
 *   PUT    /v1/s/:id/x           bosh admin: bir martalik kod ochadi, X-Iz = kodning izi
 *   GET    /v1/s/:id/x           bosh admin: yoqilganmi          -> { yoq: 0 | 1 }
 *   DELETE /v1/s/:id/x           oʻchirish: bosh admin yoki X-Kod bilan bot. Belgi ham oʻchadi
 *   POST   /v1/s/:id/x           bot: X-Kod bilan belgini yozadi (kod 30 daqiqa yashaydi) */
const ENG_KATTA = 1_800_000, TAKLIF_KATTA = 900_000; // D1 bitta qatori 2 MB dan oshmaydi
const ENG_KOP = { yordamchi: 50, taklif: 40 }; // bitta shajarada kichik adminlar, bitta kichik adminda kutayotgan takliflar
const XABAR = { kod: 30 * 6e4, kut: 6 * 36e5 }; // kod muddati; bosh admin koʻrmagan xabar ustiga yangisi shuncha vaqt yuborilmaydi
const MANZILLAR = 'https://talaba.me,https://localhost'; // sayt va Android ilovasi
const ALIFBO = '0123456789ABCDEFGHJKMNPQRSTVWXYZabcdefghjkmnpqrstvwxyz';

const izla = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join('');
function yangiId() {
  let s = '';
  while (s.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < 212 && s.length < 12) s += ALIFBO[x % 53];
  return s;
}
function teng(a, b) { let f = a.length ^ b.length; for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return f === 0; }
function b64(x) { const u = new Uint8Array(x); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }

/** Bosh admin yoqqan boʻlsa, bot unga «yangi oʻzgarish keldi» deb yozadi. Nima oʻzgargani yuborilmaydi: server uni oʻqiy olmaydi. */
async function xabarBer(env, id, hozir) {
  const DB = env.DB, r = await DB.prepare('UPDATE xabar SET kutadi = ? WHERE id = ? AND belgi IS NOT NULL AND kutadi < ? RETURNING belgi').bind(hozir, id, hozir - XABAR.kut).first();
  if (!r || !env.BOT) return;
  const s = await env.BOT.fetch('https://bot/xabar', { method: 'POST', body: JSON.stringify({ id, belgi: r.belgi }) }).then((j) => j.status, () => 0);
  if (s === 410) await DB.prepare('DELETE FROM xabar WHERE id = ? AND belgi = ?').bind(id, r.belgi).run(); // botni toʻxtatgan: raqami ham kerak emas
  else if (s !== 200) await DB.prepare('UPDATE xabar SET kutadi = 0 WHERE id = ? AND belgi = ?').bind(id, r.belgi).run(); // keyingi oʻzgarishda qayta urinadi
}

export default {
  async fetch(req, env, ctx) {
    const H = req.headers, kelgan = H.get('Origin') || '', usul = req.method;
    const ruxsat = (env.MANZILLAR || MANZILLAR).split(',').map((x) => x.trim()).includes(kelgan);
    const bosh = { 'Access-Control-Allow-Origin': ruxsat ? kelgan : 'https://talaba.me', Vary: 'Origin', 'Access-Control-Expose-Headers': 'ETag', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    const json = (x, s = 200) => Response.json(x, { status: s, headers: bosh }), xato = (k, s) => json({ xato: k }, s);
    if (usul === 'OPTIONS') return new Response(null, { status: 204, headers: { ...bosh, 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE', 'Access-Control-Allow-Headers': 'Authorization,If-Match,Content-Type,X-Iz,X-Yordamchi', 'Access-Control-Max-Age': '86400' } });
    if (kelgan && !ruxsat) return xato('manzil', 403);
    const m = /^\/v1\/s(?:\/([0-9A-Za-z]{12})(?:\/(y|t|x)(?:\/(\w{1,12}))?)?)?$/.exec(new URL(req.url).pathname);
    if (!m) return xato('topilmadi', 404);
    const [, id, bolim, oxiri] = m, DB = env.DB, hozir = Date.now();
    const bir = (s, ...x) => DB.prepare(s).bind(...x).first(), hammasi = async (s, ...x) => (await DB.prepare(s).bind(...x).all()).results, yur = (s, ...x) => DB.prepare(s).bind(...x).run();

    if (env.CHEKLOV) { // IP faqat hisoblagich kaliti, hech qayerga yozilmaydi
      const { success } = await env.CHEKLOV.limit({ key: `${usul === 'GET' ? 'o' : 'y'}:${H.get('CF-Connecting-IP') || id}` });
      if (!success) return xato('kop', 429);
    }
    if (usul === 'GET' && id && !bolim) {
      const r = await bir('SELECT ver, jism FROM shajara WHERE id = ?', id);
      return r ? new Response(new Uint8Array(r.jism), { headers: { ...bosh, 'Content-Type': 'application/octet-stream', ETag: `"${r.ver}"` } }) : xato('topilmadi', 404);
    }
    const kod = bolim === 'x' ? H.get('X-Kod') || '' : ''; // bot: odam botda «Start» yoki «Oʻchirish» ni bosdi
    if (kod) {
      if (!/^[\w-]{22}$/.test(kod)) return xato('ruxsat', 403);
      const ki = await izla(kod);
      if (usul === 'DELETE') return json({ ok: !!(await yur('DELETE FROM xabar WHERE id = ? AND iz = ?', id, ki)).meta.changes });
      const belgi = usul === 'POST' ? await req.text() : ''; if (!/^[\w-]{40,400}$/.test(belgi)) return xato('usul', 405);
      return (await yur('UPDATE xabar SET belgi = ?, kutadi = 0 WHERE id = ? AND iz = ? AND vaqt > ?', belgi, id, ki, hozir - XABAR.kod)).meta.changes ? json({ ok: true }) : xato('eski', 404);
    }
    const token = /^Bearer ([\w-]{43})$/.exec(H.get('Authorization') || '')?.[1];
    if (!token) return xato('ruxsat', 403);
    const iz = await izla(token);
    const ol = async (eng) => { // tanani oʻlchamini tekshirib oʻqiydi
      if (+(H.get('Content-Length') || 0) > eng) return null;
      const j = await req.arrayBuffer(); return j.byteLength > eng ? null : j;
    };

    if (usul === 'POST' && !id) {
      const jism = await ol(ENG_KATTA); if (!jism) return xato('katta', 413); if (jism.byteLength < 60) return xato('bosh', 400);
      const yangi = yangiId();
      await yur('INSERT INTO shajara (id, iz, ver, jism, yaratildi, yangilandi) VALUES (?, ?, 1, ?, ?, ?)', yangi, iz, jism, hozir, hozir);
      return json({ id: yangi, ver: 1 }, 201);
    }
    if (!id) return xato('usul', 405);
    const r = await bir('SELECT iz, ver FROM shajara WHERE id = ?', id);
    if (!r) return xato('topilmadi', 404);
    const admin = teng(r.iz, iz);

    // ---------- kichik admin
    const n = +(H.get('X-Yordamchi') || 0);
    if (bolim === 't' && n && !admin) {
      const y = await bir('SELECT iz FROM yordamchi WHERE id = ? AND n = ?', id, n);
      if (!y || !teng(y.iz, iz)) return xato('ruxsat', 403);
      if (usul === 'GET' && oxiri === 'meniki') return json((await hammasi('SELECT tid, holat, javob FROM taklif WHERE id = ? AND n = ? ORDER BY vaqt', id, n)).map((x) => ({ tid: x.tid, holat: x.holat, javob: x.javob ? b64(x.javob) : '' })));
      if (usul === 'DELETE' && oxiri) { await yur('DELETE FROM taklif WHERE tid = ? AND id = ? AND n = ?', oxiri, id, n); return json({ ok: true }); }
      if (usul !== 'POST' || oxiri) return xato('usul', 405);
      const jism = await ol(TAKLIF_KATTA); if (!jism) return xato('katta', 413); if (jism.byteLength < 30) return xato('bosh', 400);
      if ((await bir('SELECT COUNT(*) AS s FROM taklif WHERE id = ? AND n = ? AND holat = 0', id, n)).s >= ENG_KOP.taklif) return xato('navbat', 429);
      const tid = yangiId();
      await yur('INSERT INTO taklif (tid, id, n, holat, jism, vaqt) VALUES (?, ?, ?, 0, ?, ?)', tid, id, n, jism, hozir);
      ctx.waitUntil(xabarBer(env, id, hozir).catch(() => {}));
      return json({ tid }, 201);
    }
    if (!admin) return xato('ruxsat', 403);

    // ---------- bosh admin
    if (bolim === 'y') {
      const k = +oxiri; if (!(k > 0 && k < 1e6)) return xato('usul', 405);
      if (usul === 'DELETE') { await DB.batch([DB.prepare('DELETE FROM yordamchi WHERE id = ? AND n = ?').bind(id, k), DB.prepare('DELETE FROM taklif WHERE id = ? AND n = ?').bind(id, k)]); return json({ ok: true }); }
      const yi = H.get('X-Iz') || ''; if (usul !== 'PUT' || !/^[0-9a-f]{64}$/.test(yi)) return xato('usul', 405);
      if ((await bir('SELECT COUNT(*) AS s FROM yordamchi WHERE id = ?', id)).s >= ENG_KOP.yordamchi) return xato('kop', 429);
      await yur('INSERT INTO yordamchi (id, n, iz) VALUES (?, ?, ?) ON CONFLICT (id, n) DO UPDATE SET iz = excluded.iz', id, k, yi);
      return json({ ok: true }, 201);
    }
    if (bolim === 'x') {
      if (usul === 'GET') return json({ yoq: (await bir('SELECT belgi IS NOT NULL AS y FROM xabar WHERE id = ?', id))?.y || 0 });
      if (usul === 'DELETE') { await yur('DELETE FROM xabar WHERE id = ?', id); return json({ ok: true }); }
      const xi = H.get('X-Iz') || ''; if (usul !== 'PUT' || !/^[0-9a-f]{64}$/.test(xi)) return xato('usul', 405);
      await DB.batch([DB.prepare('DELETE FROM xabar WHERE belgi IS NULL AND vaqt < ?').bind(hozir - XABAR.kod), DB.prepare('INSERT OR REPLACE INTO xabar (id, iz, belgi, vaqt, kutadi) VALUES (?, ?, NULL, ?, 0)').bind(id, xi, hozir)]);
      return json({ ok: true }, 201);
    }
    if (bolim === 't') {
      if (usul === 'GET' && !oxiri) { // javob 6 MB dan oshmasin: eng eskisidan boshlab
        await yur('UPDATE xabar SET kutadi = 0 WHERE id = ? AND kutadi > 0', id); // koʻrdi: keyingi oʻzgarishda yana xabar boradi
        const q = []; let hajm = 0;
        for (const x of await hammasi('SELECT tid, n, vaqt, length(jism) AS h FROM taklif WHERE id = ? AND holat = 0 ORDER BY vaqt LIMIT 60', id)) {
          if (q.length && hajm + x.h > 6e6) break; hajm += x.h;
          q.push({ tid: x.tid, n: x.n, vaqt: x.vaqt, jism: b64((await bir('SELECT jism FROM taklif WHERE tid = ?', x.tid)).jism) });
        }
        return json(q);
      }
      if (usul !== 'PUT' || !oxiri) return xato('usul', 405);
      const javob = await ol(20000); if (!javob) return xato('katta', 413);
      const y = await yur('UPDATE taklif SET holat = 1, javob = ?, jism = NULL WHERE tid = ? AND id = ? AND holat = 0', javob, oxiri, id);
      await yur('DELETE FROM taklif WHERE id = ? AND holat = 1 AND vaqt < ?', id, hozir - 60 * 864e5); // eski javoblar tozalanadi
      return y.meta.changes ? json({ ok: true }) : xato('topilmadi', 404);
    }
    if (usul === 'DELETE') {
      await DB.batch(['shajara', 'yordamchi', 'taklif', 'xabar'].map((j) => DB.prepare(`DELETE FROM ${j} WHERE id = ?`).bind(id)));
      return json({ ok: true });
    }
    if (usul !== 'PUT') return xato('usul', 405);
    const jism = await ol(ENG_KATTA); if (!jism) return xato('katta', 413); if (jism.byteLength < 60) return xato('bosh', 400);
    const kut = H.get('If-Match') || '';
    if (kut !== '*' && kut.replace(/\D/g, '') !== String(r.ver)) return json({ xato: 'eski', ver: r.ver }, 409);
    // ver shartda ham bor: ikki admin bir vaqtda yozsa, faqat bittasi oʻtadi
    const y = await yur('UPDATE shajara SET jism = ?, ver = ver + 1, yangilandi = ? WHERE id = ? AND ver = ?', jism, hozir, id, r.ver);
    return y.meta.changes ? json({ ver: r.ver + 1 }) : xato('eski', 409);
  },
};
