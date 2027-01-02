/* Shajara boti: @yettiota_bot. Cloudflare Worker `shajara-bot`, maxfiy oʻzgaruvchi TOKEN (BotFather bergan kalit).
 * Matnlar, tugmalar va sozlamalar kodda emas, saytda: talaba.me/shajara/bot/bot.json. Ularni oʻzgartirish uchun Worker'ga tegilmaydi.
 * Hech narsa saqlanmaydi: foydalanuvchi, yozishma va fayl hech qayerga yozilmaydi.
 *   GET  /sozla  botni bot.json boʻyicha sozlaydi (webhook, buyruqlar, tavsif). Takror chaqirilsa zarari yoʻq.
 *   POST /tg     Telegram'dan keladigan xabarlar
 *   POST /fayl   Mini App yasagan rasm yoki PDF: egasining oʻz yozishmasiga yuboriladi
 *   POST /ula    Mini App ichida xabarnomani yoqish. Boshqa joydan (sayt, Android ilovasi) t.me/yettiota_bot?start=<soʻz> orqali yoqiladi
 *   POST /xabar  shajara-server chaqiradi: bosh adminga «yangi oʻzgarish keldi» deb yozadi
 * Xabarnoma soʻzi: [c]x<shajara><kod> yoki [c]z<shajara><kod>. c — kirill, x — shajara Telegram ichida, z — boshqa joyda ochiladi.
 * Chat raqami shajara-server'ga faqat shu yerda shifrlangan holda (belgi) beriladi, kaliti TOKEN'dan olinadi: TOKEN almashsa, xabarnomani qayta yoqish kerak.
 * SERVER — shajara-server'ga ichki yoʻl (service binding). */
const SAYT = 'https://talaba.me', ENG_KATTA = 2e7;
const SOZ = /^(c?[xz])([0-9A-Za-z]{12})([\w-]{22})$/, OCHIR = /^(c?[xz])uz([0-9A-Za-z]{12})([\w-]{22})$/;
const matnUt = new TextEncoder();
const hmac = async (kalit, s) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', typeof kalit === 'string' ? matnUt.encode(kalit) : kalit, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), matnUt.encode(s)));
const b64u = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
/** Belgi: chat raqami va til. Shajara id si bilan bogʻlangan, boshqa shajaraga koʻchirib boʻlmaydi. */
const belgiKaliti = async (T) => crypto.subtle.importKey('raw', await hmac(T, 'shajara|xabar'), 'AES-GCM', false, ['encrypt', 'decrypt']);
const belgiUsul = (iv, id) => ({ name: 'AES-GCM', iv, additionalData: matnUt.encode(id) });
async function belgiYop(T, id, x) { const iv = crypto.getRandomValues(new Uint8Array(12)), s = new Uint8Array(await crypto.subtle.encrypt(belgiUsul(iv, id), await belgiKaliti(T), matnUt.encode(JSON.stringify(x)))); return b64u(new Uint8Array([...iv, ...s])); }
async function belgiOch(T, id, b) { const u = unb64u(b); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(belgiUsul(u.subarray(0, 12), id), await belgiKaliti(T), u.subarray(12)))); }
const hex = (u) => [...u].map((x) => x.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env, ctx) {
    const yol = new URL(req.url), T = env.TOKEN;
    const javob = (x, s = 200) => Response.json(x, { status: s, headers: { 'Access-Control-Allow-Origin': SAYT, 'Access-Control-Allow-Headers': 'X-Init,X-Nom,Content-Type', 'Access-Control-Max-Age': '86400' } });
    if (req.method === 'OPTIONS') return javob({});
    if (!T) return javob({ xato: 'token' }, 503);
    const api = async (usul, x) => (await fetch(`https://api.telegram.org/bot${T}/${usul}`, { method: 'POST', ...(x instanceof FormData ? { body: x } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) }) })).json();
    /** Ilova fayli havola bilan yuborilmaydi (Telegram faqat PDF, ZIP va GIF ni oladi): bot uni saytdan olib, fayl qilib joʻnatadi. Chiqmasa, `zaxira` xabari ketadi. */
    const faylli = async (x) => {
      const { document: u, zaxira, ...p } = x, r = await fetch(u, { cf: { cacheTtl: 300 } }).catch(() => null), f = new FormData();
      if (r?.ok) { for (const [k, v] of Object.entries(p)) f.set(k, typeof v === 'string' ? v : JSON.stringify(v)); f.set('document', new Blob([await r.arrayBuffer()], { type: 'application/vnd.android.package-archive' }), u.split('/').pop()); }
      const j = r?.ok ? await api('sendDocument', f).catch(() => ({})) : {}; return j.ok ? j : api('sendMessage', { chat_id: p.chat_id, ...zaxira });
    };
    const bot = async () => (await fetch(`${SAYT}/shajara/bot/bot.json`, { cf: { cacheTtl: 60 } })).json();
    const sir = hex(await hmac(T, 'shajara|webhook'));
    /** Mini App'ning imzolangan kirish maʼlumoti: kim ekanini faqat Telegram imzosi bilan biladi. */
    const kirgan = async () => {
      const p = new URLSearchParams(req.headers.get('X-Init') || ''), h = p.get('hash'); p.delete('hash');
      const s = [...p].map(([a, b]) => `${a}=${b}`).sort().join('\n');
      return h && hex(await hmac(await hmac('WebAppData', T), s)) === h && Date.now() / 1e3 - p.get('auth_date') <= 86400 ? JSON.parse(p.get('user')).id : 0;
    };
    /** Xabarnoma matni bot.json dan: xabar.<tur>.<nom>, ichida {id} va {kod} */
    const xabar = async (chat, tur, nom, id, kod) => { const [usul, p] = JSON.parse(JSON.stringify((await bot()).xabar[tur][nom]).replaceAll('{id}', id).replaceAll('{kod}', kod)); return api(usul, { chat_id: chat, ...p }); };
    const serverga = (method, id, kod, body) => env.SERVER.fetch(`https://server/v1/s/${id}/x`, { method, headers: { 'X-Kod': kod }, body });
    /** Xabarnomani yoqadi. Qaytaradi: 'ok', 'eski' (kod muddati oʻtgan) yoki 'yopiq' (bot bu odamga yoza olmaydi) */
    const ula = async (chat, soz) => {
      const [, tur, id, kod] = SOZ.exec(soz), j = await serverga('POST', id, kod, await belgiYop(T, id, { c: chat, t: tur, k: kod })).catch(() => ({}));
      if (!j.ok) return 'eski';
      if ((await xabar(chat, tur, 'yoqildi', id, kod)).ok) return 'ok';
      await serverga('DELETE', id, kod); return 'yopiq';
    };

    if (yol.pathname === '/sozla') {
      const r = [];
      for (const [usul, x] of [['setWebhook', { url: `${yol.origin}/tg`, secret_token: sir, allowed_updates: ['message', 'callback_query'] }], ...(await bot()).sozla]) if (/^set/.test(usul)) { const j = await api(usul, x); r.push([usul, j.ok, j.description || '']); }
      return javob(r);
    }
    if (yol.pathname === '/tg' && req.method === 'POST') {
      if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== sir) return javob({}, 403);
      const x = await req.json(), c = x.callback_query, m = x.message || c?.message;
      if (m?.chat?.type !== 'private') return javob({});
      ctx.waitUntil((async () => {
        if (c) await api('answerCallbackQuery', { callback_query_id: c.id });
        const soz = /^\/start (\S+)$/.exec(m.text || '')?.[1] || '', uz = c && OCHIR.exec(c.data || '');
        if (!c && SOZ.test(soz)) { if (await ula(m.chat.id, soz) === 'eski') await xabar(m.chat.id, SOZ.exec(soz)[1], 'eski', '', ''); return; }
        if (uz) { await serverga('DELETE', uz[2], uz[3]); await xabar(m.chat.id, uz[1], 'ochdi', uz[2], ''); return; }
        const b = await bot(), q = c ? b.tugma : b.buyruq, k = c ? c.data : (m.text || '').split(/[\s@]/)[0].toLowerCase();
        // t.me/yettiota_bot?start=nasab: oʻsha boʻlim, keyin pastdagi tugmalar
        const qism = !c && soz && Object.hasOwn(q, `/${soz}`) ? [...q[`/${soz}`], ...q.boshqa] : Object.hasOwn(q, k) ? q[k] : c ? [] : q.boshqa;
        for (const [usul, p] of qism) if (/^(send|edit)/.test(usul)) await (usul === 'sendDocument' ? faylli : (x) => api(usul, x))({ chat_id: m.chat.id, ...(/^edit/.test(usul) ? { message_id: m.message_id } : {}), ...p });
      })());
      return javob({});
    }
    if (yol.pathname === '/fayl' && req.method === 'POST') {
      const kim = await kirgan(); if (!kim) return javob({ xato: 'ruxsat' }, 403);
      if (+(req.headers.get('Content-Length') || 0) > ENG_KATTA) return javob({ xato: 'katta' }, 413);
      const f = new FormData();
      f.set('chat_id', String(kim));
      f.set('document', new Blob([await req.arrayBuffer()], { type: req.headers.get('Content-Type') || '' }), decodeURIComponent(req.headers.get('X-Nom') || 'shajara').slice(0, 120));
      const j = await api('sendDocument', f);
      return javob({ ok: j.ok, xato: j.ok ? '' : j.description }, j.ok ? 200 : 502);
    }
    if (yol.pathname === '/ula' && req.method === 'POST') {
      const kim = await kirgan(), soz = (await req.text()).slice(0, 64); if (!kim || !SOZ.test(soz)) return javob({ xato: 'ruxsat' }, 403);
      const r = await ula(kim, soz); return javob({ ok: r === 'ok', xato: r }, r === 'ok' ? 200 : 409);
    }
    if (yol.pathname === '/xabar' && req.method === 'POST') { // belgining oʻzi ruxsat: uni faqat shajara-server biladi
      const { id, belgi } = await req.json().catch(() => ({})); let x;
      try { x = await belgiOch(T, id, belgi); } catch { return javob({ xato: 'belgi' }, 410); }
      const j = await xabar(x.c, x.t, 'yangi', id, x.k);
      return javob({ ok: j.ok }, j.ok ? 200 : [400, 403].includes(j.error_code) ? 410 : 502);
    }
    return javob({ xato: 'topilmadi' }, 404);
  },
};
