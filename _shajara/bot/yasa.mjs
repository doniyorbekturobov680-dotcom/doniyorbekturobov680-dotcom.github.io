/* Bot matnlari va tugmalari -> shajara/bot/bot.json. Ishlatish: node _shajara/bot/yasa.mjs
 * Matn shu yerda lotinda yoziladi, kirillchasini saytdagi alifbo.js oʻzi yasaydi. Saytga chiqqach bot 1 daqiqada yangi matnni oladi.
 * Buyruqlar, tavsif yoki menyu tugmasi oʻzgarsa, https://shajara-bot.doniyorbekturobov680.workers.dev/sozla ni bir marta oching. */
import { writeFileSync } from 'node:fs';
await import('../../shajara/kod/alifbo.js');
const S = 'https://talaba.me/shajara/', { kirill } = globalThis.alifbo;
const TG = /<\/?[a-z][^>]*>/g;
/** HTML teglari va /buyruqlarga tegmay kirillga oʻgiradi */
const krill = (s) => { const t = []; return s.replace(/<\/?[a-z][^>]*>|\/[a-z]{4,}/g, (x) => { t.push(x); return `\u0001${t.length - 1}\u0001`; }).split(/(\u0001\d+\u0001)/).map((q) => (/^\u0001/.test(q) ? t[+q.slice(1, -1)] : kirill(q))).join(''); };
const V = 2; // rasm yoki video yangilansa oshiriladi: Telegram eskisini eslab qolmasin

const START = `<b>Assalomu alaykum!</b>

Yetti otangizni ayta olasizmi?

Bu yerda oilangiz shajarasini yozasiz: oʻzingizdan boshlab, ota-bobolaringizgacha. Ism yetarli, bilmaganingizni kattalardan soʻraysiz.

• Qarindoshlar bilan birga toʻldirasiz, siz tasdiqlaysiz
• Kim kimga kim boʻlishini koʻrasiz
• Rasm yoki PDF qilib chop etasiz

Yozganlaringiz telefoningizda va oʻz Telegram bulutingizda turadi, ularni bot egasi koʻrmaydi.`;
const VIDEO = `<b>Shajara qanday yoziladi</b>

Bir yarim daqiqada: boshlash, birdan koʻp odam qoʻshish, qarindoshni taklif qilish, tasdiqlash, rasm qilib olish.`;
const BATAFSIL = `<b>Batafsil qoʻllanma, ovozli</b>

Robot Proksima hammasini bosqichma-bosqich tushuntiradi. Vaqtini bossangiz, oʻsha joyidan boshlanadi:

0:00 Boshlash
1:00 Shajarani tez tuzish
2:28 Kichik adminlar
4:17 Bosh adminlikni topshirish
4:44 Rasm, kirill, ilova`;
const YORDAM = `<b>Savol-javob</b>

<b>Qanday boshlayman?</b>
«Shajaramni ochish» ni bosing va ismingizni yozing.

<b>Qarindoshim ham yozsinmi?</b>
Shajarada «Ulashish», keyin «Kichik admin qoʻshish». Uning yozgani siz tasdiqlagandan keyin kiradi.

<b>Uning yozgani qayerda koʻrinadi?</b>
Shajarangiz ostida «2 ta oʻzgarish tasdiq kutmoqda» deb chiqadi. Ichida tepadagi qoʻngʻiroqcha ham shu. Chiqmasa, u hali «Bosh adminga yuborish» ni bosmagan.

<b>Yangi oʻzgarish kelsa, xabar berasizmi?</b>
Oʻzingiz yoqsangiz, ha. Shajarada qoʻngʻiroqchani bosing va «Telegramda xabar olish» ni yoqing. Istagan payti oʻchirasiz.

<b>Shajarani akam yuritsin desam-chi?</b>
Menyuda «Bosh adminlikni topshirish» ni bosing va havolani unga yuboring. U qabul qilgach, bosh admin u boʻladi, siz kichik admin boʻlib qolasiz.

<b>Telefonim almashsa-chi?</b>
Yangi telefonda shu botni oching, shajara oʻzi chiqadi. Rasmlar eski telefonda qoladi.

<b>Kirill yozuvi bormi?</b>
Ha. Botda /kirill ni yuboring yoki shajara menyusidan almashtiring.

<b>Yozayotganimda oyna yopilib qolsa?</b>
Telegramni yangilang. Yozganingiz har safar oʻzi saqlanadi, qayta ochsangiz joyida turadi.`;
const ILOVA = `<b>Android ilovasi</b>

Internetsiz ham ishlaydi, hajmi 4 MB. Play Marketda hali yoʻq, shuning uchun telefon oʻrnatishda bir marta ogohlantiradi.

iPhone uchun shu botning oʻzi yetarli.`;

/* Xabarnoma: x — shajara Telegram ichida, z — saytda yoki Android ilovasida ochiladi. {id} va {kod} ni bot oʻzi qoʻyadi. */
function xabarlar(m, k, joy) {
  const html = { parse_mode: 'HTML' }, tur = `${k ? 'c' : ''}${joy}`, uz = [{ text: m('Xabarlarni oʻchirish'), callback_data: `${tur}uz{id}{kod}` }], tug = (...inline_keyboard) => ({ reply_markup: { inline_keyboard } });
  const kor = [{ text: m('Koʻrib chiqish'), web_app: { url: `${S}bot/?t={id}${k ? '&yozuv=krill' : ''}` }, style: 'success' }];
  return [tur, {
    yoqildi: ['sendMessage', { text: m(`<b>Xabarlar yoqildi</b>\n\nKichik admin shajarangizga oʻzgarish yuborsa, shu yerga yozaman. Siz koʻrib chiqmaguningizcha takror yozmayman.`), ...html, ...tug(uz) }],
    yangi: ['sendMessage', { text: m(`<b>Shajarangizga yangi oʻzgarish keldi</b>\n\n${joy === 'x' ? 'Koʻrib chiqing.' : 'Shajarani oʻzingiz ochadigan joyda (ilovada yoki brauzerda) oching: tepadagi qoʻngʻiroqchada turibdi.'} Siz tasdiqlamaguncha shajarada hech narsa oʻzgarmaydi.`), ...html, ...tug(...(joy === 'x' ? [kor] : []), uz) }],
    ochdi: ['sendMessage', { text: m(`<b>Xabarlar oʻchirildi</b>\n\nTelegram ID raqamingiz ham serverdan oʻchdi. Qayta yoqish uchun shajarada qoʻngʻiroqchani bosing.`), ...html }],
    eski: ['sendMessage', { text: m('Bu havolaning muddati oʻtgan. Shajarani ochib, qoʻngʻiroqchadan xabarlarni qaytadan yoqing.') }],
  }];
}
function til(k) {
  const m = k ? krill : (x) => x, y = k ? '?yozuv=krill' : '', q = k ? '-krill' : '';
  const och = { text: m('Shajaramni ochish'), web_app: { url: `${S}bot/${y}` }, style: 'success' };
  const videoT = { text: m('Video qoʻllanma'), callback_data: `video${q}` }, yordamT = { text: m('Savol-javob'), callback_data: `yordam${q}` }, ilovaT = { text: m('Android ilovasi'), callback_data: `ilova${q}` }, batafsilT = { text: m('Batafsil video, ovozli'), callback_data: `batafsil${q}` }, almash = { text: k ? 'Lotin yozuvida' : 'Кирилл ёзувида', callback_data: k ? 'start-lotin' : 'start-krill' };
  const html = { parse_mode: 'HTML' }, tug = (...inline_keyboard) => ({ reply_markup: { inline_keyboard } });
  const startTug = tug([och], [batafsilT], [videoT, yordamT], [ilovaT, almash]);
  const start = ['sendPhoto', { photo: `${S}bot/bot${q}.jpg?v=${V}`, caption: m(START), ...html, ...startTug }];
  const video = ['sendVideo', { video: `${S}bot/qollanma${q}.mp4?v=${V}`, cover: `${S}bot/muqova${q}.jpg?v=${V}`, width: 720, height: 1280, duration: 94, supports_streaming: true, caption: m(VIDEO), ...html, ...tug([och], [batafsilT]) }];
  const batafsil = ['sendVideo', { video: `${S}bot/batafsil.mp4?v=${V}`, cover: `${S}bot/muqova-batafsil.jpg?v=${V}`, width: 720, height: 1280, duration: 339, supports_streaming: true, caption: m(BATAFSIL), ...html, ...tug([och], [yordamT]) }];
  const yordam = ['sendMessage', { text: m(YORDAM), ...html, ...tug([och], [batafsilT], [videoT, ilovaT]) }];
  const ilova = ['sendMessage', { text: m(ILOVA), ...html, link_preview_options: { is_disabled: true }, ...tug([{ text: m('Yuklab olish'), url: `${S}yuklash/Shajara.apk` }], [och]) }];
  return { m, start, video, batafsil, yordam, ilova, tahrir: ['editMessageMedia', { media: { type: 'photo', media: `${S}bot/bot${q}.jpg?v=${V}`, caption: m(START), ...html }, ...startTug }], boshqa: ['sendMessage', { text: m('Shajara ilova ichida yoziladi. Pastdagi tugmani bosing.'), ...tug([och], [videoT, yordamT]) }] };
}
const L = til(false), K = til(true);
const uzun = (s, n, nom) => { const t = s.replace(TG, ''); if (t.length > n) throw new Error(`${nom}: ${t.length} belgi, ${n} dan oshmasin`); return s; };
for (const t of [L, K]) { uzun(t.start[1].caption, 1024, 'start'); uzun(t.video[1].caption, 1024, 'video'); uzun(t.batafsil[1].caption, 1024, 'batafsil'); }
const TAVSIF = `Yetti otangizni ayta olasizmi?\n\nOilangiz shajarasini shu yerda yozing: oʻzingizdan boshlab, ota-bobolaringizgacha. Qarindoshlar bilan birga toʻldiring, kim kimga kim boʻlishini koʻring, rasm yoki PDF qilib oling.\n\nBoshlash uchun «Start» ni bosing.`;
const QISQA = 'Yetti otangizni yozing va avlodingizga qoldiring. Oila shajarasi: bepul, roʻyxatsiz, lotin va kirillda.';
const buyruqlar = (m) => [['start', 'Boshlash'], ['video', 'Video qoʻllanma'], ['batafsil', 'Batafsil video, ovozli'], ['yordam', 'Savol-javob'], ['ilova', 'Android ilovasi']].map(([command, d]) => ({ command, description: m(d) })).concat({ command: 'kirill', description: 'Кирилл ёзувида' });
uzun(TAVSIF, 512, 'tavsif'); uzun(QISQA, 120, 'qisqa tavsif');
const bot = {
  sozla: [
    ['setMyCommands', { commands: buyruqlar((x) => x) }],
    ['setMyDescription', { description: TAVSIF }],
    ['setMyShortDescription', { short_description: QISQA }],
    ['setChatMenuButton', { menu_button: { type: 'web_app', text: 'Shajara', web_app: { url: `${S}bot/` } } }],
  ],
  buyruq: { '/start': [L.start, L.video], '/video': [L.video], '/batafsil': [L.batafsil], '/yordam': [L.yordam], '/help': [L.yordam], '/ilova': [L.ilova], '/kirill': [K.start, K.video], '/krill': [K.start, K.video], '/lotin': [L.start, L.video], boshqa: [L.boshqa] },
  xabar: Object.fromEntries(['x', 'z'].flatMap((j) => [xabarlar(L.m, false, j), xabarlar(K.m, true, j)])),
  tugma: { video: [L.video], batafsil: [L.batafsil], 'batafsil-krill': [K.batafsil], yordam: [L.yordam], ilova: [L.ilova], 'start-lotin': [L.tahrir], 'video-krill': [K.video], 'yordam-krill': [K.yordam], 'ilova-krill': [K.ilova], 'start-krill': [K.tahrir] },
};
writeFileSync(new URL('../../shajara/bot/bot.json', import.meta.url), `${JSON.stringify(bot, null, 1)}\n`);
console.log('bot.json', JSON.stringify(bot).length, 'belgi; start', L.start[1].caption.replace(TG, '').length, K.start[1].caption.replace(TG, '').length, 'tavsif', TAVSIF.length, 'qisqa', QISQA.length);
console.log(K.start[1].caption, '\n', K.yordam[1].text);
