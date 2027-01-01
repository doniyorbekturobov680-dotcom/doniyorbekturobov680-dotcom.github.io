/* Shajara boti: @yettiota_bot. Cloudflare Worker `shajara-bot`, maxfiy oʻzgaruvchi TOKEN (BotFather bergan kalit).
 * Matnlar, tugmalar va sozlamalar kodda emas, saytda: talaba.me/shajara/bot/bot.json. Ularni oʻzgartirish uchun Worker'ga tegilmaydi.
 * Hech narsa saqlanmaydi: foydalanuvchi, yozishma va fayl hech qayerga yozilmaydi.
 *   GET  /sozla  botni bot.json boʻyicha sozlaydi (webhook, buyruqlar, tavsif). Takror chaqirilsa zarari yoʻq.
 *   POST /tg     Telegram'dan keladigan xabarlar
 *   POST /fayl   Mini App yasagan rasm yoki PDF: egasining oʻz yozishmasiga yuboriladi */
const SAYT = 'https://talaba.me', ENG_KATTA = 2e7;
const matnUt = new TextEncoder();
const hmac = async (kalit, s) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', typeof kalit === 'string' ? matnUt.encode(kalit) : kalit, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), matnUt.encode(s)));
const hex = (u) => [...u].map((x) => x.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env, ctx) {
    const yol = new URL(req.url), T = env.TOKEN;
    const javob = (x, s = 200) => Response.json(x, { status: s, headers: { 'Access-Control-Allow-Origin': SAYT, 'Access-Control-Allow-Headers': 'X-Init,X-Nom,Content-Type', 'Access-Control-Max-Age': '86400' } });
    if (req.method === 'OPTIONS') return javob({});
    if (!T) return javob({ xato: 'token' }, 503);
    const api = async (usul, x) => (await fetch(`https://api.telegram.org/bot${T}/${usul}`, { method: 'POST', ...(x instanceof FormData ? { body: x } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) }) })).json();
    const bot = async () => (await fetch(`${SAYT}/shajara/bot/bot.json`, { cf: { cacheTtl: 60 } })).json();
    const sir = hex(await hmac(T, 'shajara|webhook'));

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
        const b = await bot(), q = c ? b.tugma : b.buyruq, k = c ? c.data : (m.text || '').split(/[\s@]/)[0].toLowerCase();
        for (const [usul, p] of Object.hasOwn(q, k) ? q[k] : c ? [] : q.boshqa) if (/^(send|edit)/.test(usul)) await api(usul, { chat_id: m.chat.id, message_id: m.message_id, ...p });
      })());
      return javob({});
    }
    if (yol.pathname === '/fayl' && req.method === 'POST') {
      const p = new URLSearchParams(req.headers.get('X-Init') || ''), h = p.get('hash');
      p.delete('hash');
      const s = [...p].map(([a, b]) => `${a}=${b}`).sort().join('\n');
      if (!h || hex(await hmac(await hmac('WebAppData', T), s)) !== h || Date.now() / 1e3 - p.get('auth_date') > 86400) return javob({ xato: 'ruxsat' }, 403);
      if (+(req.headers.get('Content-Length') || 0) > ENG_KATTA) return javob({ xato: 'katta' }, 413);
      const f = new FormData();
      f.set('chat_id', String(JSON.parse(p.get('user')).id));
      f.set('document', new Blob([await req.arrayBuffer()], { type: req.headers.get('Content-Type') || '' }), decodeURIComponent(req.headers.get('X-Nom') || 'shajara').slice(0, 120));
      const j = await api('sendDocument', f);
      return javob({ ok: j.ok, xato: j.ok ? '' : j.description }, j.ok ? 200 : 502);
    }
    return javob({ xato: 'topilmadi' }, 404);
  },
};
