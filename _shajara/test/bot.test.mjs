import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import bot from '../bot/src/index.js';
const TOKEN = '123456:sinov-kaliti', S = 'https://shajara-bot.test', env = { TOKEN };
const B = { sozla: [['setMyCommands', { commands: [] }], ['deleteWebhook', {}]], buyruq: { '/start': [['sendPhoto', { photo: 'x' }], ['sendVideo', { video: 'y' }]], boshqa: [['sendMessage', { text: 'yordam' }]] }, tugma: { krill: [['editMessageCaption', { caption: 'салом' }]], yomon: [['banChatMember', {}]] } };
let ketgan;
globalThis.fetch = async (u, o) => { u = String(u); if (u.endsWith('/bot.json')) return Response.json(B); ketgan.push([u.split('/').pop(), o.body instanceof FormData ? Object.fromEntries(o.body) : JSON.parse(o.body)]); return Response.json({ ok: true }); };
const yubor = async (yol, o = {}) => { ketgan = []; const k = []; const r = await bot.fetch(new Request(S + yol, o), env, { waitUntil: (p) => k.push(p) }); await Promise.all(k); return r; };
const sir = createHmac('sha256', TOKEN).update('shajara|webhook').digest('hex');
const tg = (x, s = sir) => yubor('/tg', { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': s }, body: JSON.stringify(x) });
const chat = { id: 7, type: 'private' };

test('sozla faqat set… usullarini chaqiradi', async () => { const r = await (await yubor('/sozla')).json(); assert.deepEqual(r.map((x) => x[0]), ['setWebhook', 'setMyCommands']); assert.equal(ketgan[0][1].url, `${S}/tg`); assert.equal(ketgan[0][1].secret_token, sir); });
test('begona webhook soʻrovi rad etiladi', async () => { assert.equal((await tg({ message: { chat, text: '/start' } }, 'x')).status, 403); assert.equal(ketgan.length, 0); });
test('/start rasm va video yuboradi, havola qoʻshimchasi xalaqit bermaydi', async () => { for (const text of ['/start', '/start abc', '/start@yettiota_bot']) { await tg({ message: { chat, message_id: 1, text } }); assert.deepEqual(ketgan.map((x) => x[0]), ['sendPhoto', 'sendVideo']); assert.equal(ketgan[0][1].chat_id, 7); } });
test('boshqa matn, rasm va obyekt xossalari nomi: yordam xabari', async () => { for (const m of [{ text: 'salom' }, {}, { text: 'constructor' }, { text: '__proto__' }]) { await tg({ message: { chat, ...m } }); assert.deepEqual(ketgan.map((x) => x[0]), ['sendMessage']); } });
test('tugma: javob beradi va xabarni tahrirlaydi; begona usul bajarilmaydi', async () => { await tg({ callback_query: { id: 'q', data: 'krill', message: { chat, message_id: 5 } } }); assert.deepEqual(ketgan.map((x) => x[0]), ['answerCallbackQuery', 'editMessageCaption']); assert.equal(ketgan[1][1].message_id, 5); await tg({ callback_query: { id: 'q', data: 'yomon', message: { chat } } }); assert.deepEqual(ketgan.map((x) => x[0]), ['answerCallbackQuery']); });
test('guruhda jim turadi', async () => { await tg({ message: { chat: { id: 1, type: 'group' }, text: '/start' } }); assert.equal(ketgan.length, 0); });
const init = (x, t = TOKEN) => { const p = new URLSearchParams(x), k = createHmac('sha256', 'WebAppData').update(t).digest(); p.set('hash', createHmac('sha256', k).update([...p].map(([a, b]) => `${a}=${b}`).sort().join('\n')).digest('hex')); return p.toString(); };
const fayl = (i) => yubor('/fayl', { method: 'POST', headers: { 'X-Init': i, 'X-Nom': encodeURIComponent('Oila shajarasi.png'), 'Content-Type': 'image/png' }, body: new Uint8Array(50) });
test('fayl faqat oʻz egasiga ketadi, imzo va muddat tekshiriladi', async () => {
  const x = { user: JSON.stringify({ id: 42, first_name: 'Дониёр' }), auth_date: String(Math.floor(Date.now() / 1e3)), query_id: 'A', signature: 'z' };
  assert.equal((await fayl(init(x))).status, 200); assert.equal(ketgan[0][0], 'sendDocument'); assert.equal(ketgan[0][1].chat_id, '42'); assert.equal(ketgan[0][1].document.name, 'Oila shajarasi.png');
  assert.equal((await fayl(init(x, 'boshqa'))).status, 403); assert.equal((await fayl(init(x).replace('42', '43'))).status, 403); assert.equal((await fayl('')).status, 403); assert.equal((await fayl(init({ ...x, auth_date: '1700000000' }))).status, 403); assert.equal(ketgan.length, 0);
});
test('token boʻlmasa ishlamaydi', async () => assert.equal((await bot.fetch(new Request(`${S}/sozla`), {}, {})).status, 503));
