// Haqiqiy bot.json bilan: /start, pastki tugmalar, hadis, nasab va ilova fayli. Telegram oʻrnida soxta javob.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import bot from '../bot/src/index.js';
const oqi = (x) => readFileSync(new URL(`../../shajara/${x}`, import.meta.url), 'utf8'), B = JSON.parse(oqi('bot/bot.json')), TOKEN = '123456:sinov-kaliti', sir = createHmac('sha256', TOKEN).update('shajara|webhook').digest('hex');
let tg = [], apk = true, faylOk = true;
globalThis.fetch = async (u, o) => {
  u = String(u); if (u.endsWith('/bot.json')) return Response.json(B);
  if (u.endsWith('.apk')) return apk ? new Response(new Uint8Array(500)) : new Response('', { status: 404 });
  const f = o.body instanceof FormData, x = f ? Object.fromEntries(o.body) : JSON.parse(o.body); tg.push([u.split('/').pop(), x]); return Response.json(f && !faylOk ? { ok: false, error_code: 400 } : { ok: true });
};
const yoz = async (x) => { tg = []; const k = []; await bot.fetch(new Request('https://bot.test/tg', { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': sir }, body: JSON.stringify(x) }), { TOKEN }, { waitUntil: (p) => k.push(p) }); await Promise.all(k); return tg; };
const matn = (text) => yoz({ message: { chat: { id: 7, type: 'private' }, message_id: 1, text } }), bos = (data) => yoz({ callback_query: { id: 'q', data, message: { chat: { id: 7, type: 'private' }, message_id: 5 } } });
const tugmalar = (x) => x[1].reply_markup.keyboard.flat().map((t) => t.text);

test('/start: salom pastki tugmalar bilan, oxirgi xabarda shajara tugmasi', async () => {
  const [a, b, ...q] = await matn('/start'); assert.equal(q.length, 0); assert.equal(a[0], 'sendPhoto'); assert.match(a[1].caption, /Nasablaringizdan qarindoshlik.*1979-hadis/s); assert.equal(a[1].reply_markup.is_persistent, true);
  assert.deepEqual(tugmalar(a), ['Paygʻambarimiz ﷺ nasabi', 'Hadis', 'Savol-javob', 'Ilovani yuklab olish', 'Video qoʻllanma', 'Кирилл ёзувида']);
  assert.equal(b[1].reply_markup.inline_keyboard[0][0].web_app.url, 'https://talaba.me/shajara/bot/');
});
test('har bir pastki tugma oʻz boʻlimini ochadi, lotin va kirill', async () => {
  for (const [boshi, kut] of [['/start', [['sendPhoto', /nasab\.jpg/], ['sendPhoto', /hadis\.jpg/], ['sendMessage', /Savol-javob/], ['sendDocument', /Android ilovasi/], ['sendVideo', /qollanma\.mp4/], ['sendPhoto', /bot-krill\.jpg/]]], ['/kirill', [['sendPhoto', /nasab-krill\.jpg/], ['sendPhoto', /hadis-krill\.jpg/], ['sendMessage', /Савол-жавоб/], ['sendDocument', /Android иловаси/], ['sendVideo', /qollanma-krill\.mp4/], ['sendPhoto', /bot\.jpg/]]]]) {
    const t = tugmalar((await matn(boshi))[0]); assert.equal(t.length, kut.length);
    for (const [i, x] of t.entries()) { const [[usul, p]] = await matn(x); assert.equal(usul, kut[i][0], x); assert.match(JSON.stringify(p), kut[i][1], x); }
  }
});
test('ilova fayl boʻlib boradi, chiqmasa saytdan yuklash havolasi keladi', async () => {
  let [x, ...q] = await matn('/ilova'); assert.equal(q.length, 0); assert.equal(x[0], 'sendDocument'); assert.equal(x[1].document.name, 'Shajara.apk'); assert.equal(x[1].document.size, 500); assert.equal(x[1].chat_id, '7'); assert.ok(!('zaxira' in x[1]) && !('message_id' in x[1])); assert.match(JSON.parse(x[1].reply_markup).inline_keyboard[0][0].url, /Shajara\.apk$/);
  apk = false; [x, ...q] = await matn('apk'); [x] = await matn('/ilova'); assert.equal(x[0], 'sendMessage'); assert.match(x[1].text, /Saytdan yuklab olish/); apk = true;
  faylOk = false; x = await matn('/ilova'); assert.deepEqual(x.map((y) => y[0]), ['sendDocument', 'sendMessage']); assert.equal(x[1][1].chat_id, 7); faylOk = true;
});
test('boʻlim havolasi (?start=nasab) va qoʻlda yozilgan soʻz', async () => { let x = await matn('/start nasab'); assert.deepEqual(x.map((y) => y[0]), ['sendPhoto', 'sendMessage']); assert.ok(x[1][1].reply_markup.keyboard); x = await matn('/start boshqa-narsa'); assert.match(x[0][1].photo, /bot\.jpg/); x = await matn('Насаб'); assert.match(x[0][1].photo, /nasab-krill/); });
test('xabar ostidagi hamma tugma ishlaydi, rasmlar bor', async () => {
  const hammasi = [...Object.values(B.buyruq), ...Object.values(B.tugma)].flat(), data = new Set(hammasi.flatMap(([, p]) => p.reply_markup?.inline_keyboard?.flat() || []).map((t) => t.callback_data).filter(Boolean)); assert.ok(data.size >= 8);
  for (const d of data) assert.ok((await bos(d)).filter((x) => x[0] !== 'answerCallbackQuery').length, d);
  for (const d of ['start-krill', 'start-lotin', 'ilova', 'yordam-krill']) assert.ok((await bos(d)).length > 1, `eski xabardagi tugma: ${d}`);
  for (const [, p] of hammasi) for (const u of [p.photo, p.video, p.cover, p.document]) if (u) { const f = new URL(`../..${new URL(u).pathname}`, import.meta.url); assert.ok(existsSync(f), u); if (p.photo) assert.ok(statSync(f).size < 5e6); }
});
test('hadis va nasab matni saytda, botda va roʻyxatda bir xil', () => {
  const t = /<blockquote>\s*<p>(.*?)<\/p>/s.exec(oqi('index.html'))[1]; assert.ok(oqi('kod/daraxt.js').includes(`'${t}'`)); assert.ok(B.buyruq['/hadis'][0][1].caption.includes(t)); assert.ok(B.buyruq['/start'][0][1].caption.includes(t));
  const o = [...oqi('nasab/index.html').split('class="silsila"')[1].split('</ol>')[0].matchAll(/<i>\d+<\/i><b>(.*?)<\/b>/g)].map((m) => m[1]); assert.equal(o.length, 21); assert.ok(B.buyruq['/nasab'][0][1].caption.includes(`Muhammad ﷺ ibn ${o.join(' ibn ')}.`));
});
