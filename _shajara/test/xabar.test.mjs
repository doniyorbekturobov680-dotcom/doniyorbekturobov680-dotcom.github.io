// Xabarnoma boshidan oxirigacha: shajara-server va shajara-bot birga, D1 oʻrnida node:sqlite, Telegram oʻrnida soxta javob.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import server from '../server/src/index.js';
import bot from '../bot/src/index.js';

const TOKEN = '123456:sinov-kaliti', db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../server/jadval.sql', import.meta.url), 'utf8'));
const ayt = (s, q = []) => ({ bind: (...x) => ayt(s, x.map((v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v))), first: async () => db.prepare(s).get(...q) ?? null, all: async () => ({ results: db.prepare(s).all(...q) }), run: async () => ({ meta: { changes: Number(db.prepare(s).run(...q).changes) } }) });
const kutish = [], ctx = { waitUntil: (p) => kutish.push(p) }, tugat = async () => { while (kutish.length) await kutish.shift(); };
const botEnv = { TOKEN }, serverEnv = { DB: { prepare: (s) => ayt(s), batch: async (q) => Promise.all(q.map((x) => x.run())) } };
botEnv.SERVER = { fetch: (u, o) => server.fetch(new Request(u, o), serverEnv, ctx) };
serverEnv.BOT = { fetch: (u, o) => bot.fetch(new Request(u, o), botEnv, ctx) };
const BOTJSON = readFileSync(new URL('../../shajara/bot/bot.json', import.meta.url), 'utf8');
let tg = [], tgJavob = () => ({ ok: true });
globalThis.location = { origin: 'https://talaba.me', pathname: '/shajara/daraxt/', hash: '' };
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u.endsWith('/bot.json')) return new Response(BOTJSON);
  if (u.startsWith('https://api.telegram.org/')) { const x = [u.split('/').pop(), JSON.parse(o.body)]; tg.push(x); return Response.json(tgJavob(x)); }
  if (u.startsWith('https://shajara-server.')) { const { credentials, referrerPolicy, keepalive, ...q } = o; return server.fetch(new Request(u, q), serverEnv, ctx); }
  throw new Error(`kutilmagan manzil ${u}`);
};
const S = await import('../../shajara/kod/server.js'), M = await import('../../shajara/kod/model.js'), { farq } = await import('../../shajara/kod/taklif.js');
const sir = createHmac('sha256', TOKEN).update('shajara|webhook').digest('hex');
const yoz = async (x) => { await bot.fetch(new Request('https://bot.test/tg', { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': sir }, body: JSON.stringify(x) }), botEnv, ctx); await tugat(); };
const start = (chat, soz) => yoz({ message: { chat: { id: chat, type: 'private' }, message_id: 1, text: `/start ${soz}` } });
const init = (id, t = TOKEN) => { const p = new URLSearchParams({ user: JSON.stringify({ id }), auth_date: String(Math.floor(Date.now() / 1e3)) }), k = createHmac('sha256', 'WebAppData').update(t).digest(); p.set('hash', createHmac('sha256', k).update([...p].map(([a, b]) => `${a}=${b}`).sort().join('\n')).digest('hex')); return p.toString(); };
const ula = (i, soz) => bot.fetch(new Request('https://bot.test/ula', { method: 'POST', headers: { 'X-Init': i }, body: soz }), botEnv, ctx);
const qator = (id) => db.prepare('SELECT * FROM xabar WHERE id = ?').get(id);

async function oila() {
  const sh = M.yangiShajara('Sinov'), bobo = M.odamQosh(sh, { ism: 'Bobo' }); sh.men = M.farzandQosh(sh, bobo, { ism: 'Ota' });
  sh.server = await S.yarat(sh); const n = await S.yordamchiOch(sh.server); sh.yordamchilar = [{ n, ism: 'Vali', shox: '', ochiq: 1 }]; sh.server = await S.yangila(sh, sh.server);
  const k = S.yordamchiOqi((await S.yordamchiHavolasi(sh.server, n)).split('#y=')[1]), o = (await S.ochQisqa('k', `${k.id}.${k.V}`)).sh, d = M.nusxa(o); M.farzandQosh(d, bobo, { ism: 'Gulnora', j: 'a' });
  const taklif = async () => { tg = []; await S.taklifYubor(k, { takliflar: farq(o, d), izoh: '' }); await tugat(); return tg; };
  return { sv: sh.server, k, taklif };
}

test('yoqilmaguncha hech kimga yozilmaydi va hech narsa saqlanmaydi', async () => { const f = await oila(); assert.equal(await S.xabarYoqilgan(f.sv), false); assert.equal((await f.taklif()).length, 0); assert.equal(qator(f.sv.id), undefined); });

test('Mini App ichida yoqish, xabar, takror yozmaslik, koʻrgach yana yozish, oʻchirish', async () => {
  const f = await oila(), kod = S.yangiXabarKodi(); await S.xabarKodi(f.sv, kod); assert.equal(await S.xabarYoqilgan(f.sv), false); tg = [];
  assert.equal((await ula(init(4242), `x${f.sv.id}${kod}`)).status, 200); assert.match(tg[0][1].text, /Xabarlar yoqildi/); assert.equal(tg[0][1].chat_id, 4242); assert.equal(await S.xabarYoqilgan(f.sv), true);
  assert.ok(!JSON.stringify(qator(f.sv.id)).includes('4242')); assert.ok(!JSON.stringify(qator(f.sv.id)).includes(kod));
  let x = await f.taklif(); assert.equal(x.length, 1); assert.equal(x[0][1].chat_id, 4242); assert.equal(x[0][1].reply_markup.inline_keyboard[0][0].web_app.url, `https://talaba.me/shajara/bot/?t=${f.sv.id}`); assert.ok(!JSON.stringify(x).includes('Gulnora'));
  assert.equal((await f.taklif()).length, 0); assert.equal((await S.takliflarOl(f.sv)).length, 2); x = await f.taklif(); assert.equal(x.length, 1);
  await yoz({ callback_query: { id: 'q', data: x[0][1].reply_markup.inline_keyboard[1][0].callback_data, message: { chat: { id: 4242, type: 'private' }, message_id: 9 } } });
  assert.match(tg.at(-1)[1].text, /oʻchirildi/); assert.equal(qator(f.sv.id), undefined); assert.equal(await S.xabarYoqilgan(f.sv), false); await S.takliflarOl(f.sv); assert.equal((await f.taklif()).length, 0);
});

test('saytdan yoki ilovadan: botda Start, kirillcha, ilovaga havola tugmasi yoʻq', async () => {
  const f = await oila(), kod = S.yangiXabarKodi(); await S.xabarKodi(f.sv, kod); tg = []; await start(7, `cz${f.sv.id}${kod}`); assert.match(tg[0][1].text, /Хабарлар ёқилди/); assert.equal(tg.length, 1);
  await start(7, `cz${f.sv.id}${kod}`); assert.match(tg[1][1].text, /ёқилди/); // ikki marta bosilsa ham xato chiqmaydi
  const x = await f.taklif(); assert.match(x[0][1].text, /янги ўзгариш келди/); assert.equal(x[0][1].reply_markup.inline_keyboard.length, 1);
  await S.xabarOchir(f.sv); assert.equal(qator(f.sv.id), undefined);
});

test('begona kod, muddati oʻtgan kod, soxta imzo va boshqa shajaraning belgisi oʻtmaydi', async () => {
  const f = await oila(), g = await oila(), kod = S.yangiXabarKodi(); tg = [];
  await start(7, `x${f.sv.id}${kod}`); assert.match(tg[0][1].text, /muddati oʻtgan/); assert.equal(await S.xabarYoqilgan(f.sv), false);
  await S.xabarKodi(f.sv, kod); db.prepare('UPDATE xabar SET vaqt = vaqt - 1900000 WHERE id = ?').run(f.sv.id); await start(7, `x${f.sv.id}${kod}`); assert.equal(await S.xabarYoqilgan(f.sv), false);
  await S.xabarKodi(f.sv, kod); assert.equal((await ula(init(9, 'boshqa'), `x${f.sv.id}${kod}`)).status, 403); assert.equal((await ula('', `x${f.sv.id}${kod}`)).status, 403); assert.equal(await S.xabarYoqilgan(f.sv), false);
  await assert.rejects(S.xabarKodi({ ...f.sv, A: f.k.J }, kod), { kod: 403 }); await assert.rejects(S.xabarYoqilgan({ ...f.sv, A: f.k.V }), { kod: 403 }); await assert.rejects(S.xabarOchir({ ...f.sv, A: f.k.J }), { kod: 403 });
  await start(7, `x${f.sv.id}${kod}`); const k2 = S.yangiXabarKodi(); await S.xabarKodi(g.sv, k2); db.prepare('UPDATE xabar SET belgi = (SELECT belgi FROM xabar WHERE id = ?) WHERE id = ?').run(f.sv.id, g.sv.id);
  assert.equal((await g.taklif()).length, 0); assert.equal(qator(g.sv.id), undefined);
});

test('bot toʻxtatilgan boʻlsa raqam oʻchadi, vaqtincha xatoda keyingi safar qayta urinadi, shajara bilan birga oʻchadi', async () => {
  const f = await oila(), kod = S.yangiXabarKodi(); await S.xabarKodi(f.sv, kod); await start(7, `x${f.sv.id}${kod}`);
  tgJavob = () => ({ ok: false, error_code: 429 }); assert.equal((await f.taklif()).length, 1); assert.equal(qator(f.sv.id).kutadi, 0);
  tgJavob = () => ({ ok: false, error_code: 403 }); assert.equal((await f.taklif()).length, 1); assert.equal(qator(f.sv.id), undefined);
  await S.xabarKodi(f.sv, kod); assert.equal((await ula(init(7), `x${f.sv.id}${kod}`)).status, 409); assert.equal(qator(f.sv.id), undefined); tgJavob = () => ({ ok: true });
  await S.xabarKodi(f.sv, kod); await start(7, `x${f.sv.id}${kod}`); assert.ok(qator(f.sv.id)); await S.serverdanOchir(f.sv); assert.equal(qator(f.sv.id), undefined);
});

test('oddiy /start oʻzgarmaydi', async () => { tg = []; await yoz({ message: { chat: { id: 7, type: 'private' }, message_id: 1, text: '/start' } }); assert.deepEqual(tg.map((x) => x[0]), ['sendPhoto', 'sendMessage']); });
