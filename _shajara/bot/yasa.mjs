/* Bot matnlari va tugmalari -> shajara/bot/bot.json. Ishlatish: node _shajara/bot/yasa.mjs
 * Matn shu yerda lotinda yoziladi, kirillchasini saytdagi alifbo.js oʻzi yasaydi. Saytga chiqqach bot 1 daqiqada yangi matnni oladi.
 * Buyruqlar, tavsif yoki menyu tugmasi oʻzgarsa, https://shajara-bot.doniyorbekturobov680.workers.dev/sozla ni bir marta oching. */
import { readFileSync, writeFileSync } from 'node:fs';
await import('../../shajara/kod/alifbo.js');
const S = 'https://talaba.me/shajara/', { kirill } = globalThis.alifbo;
const TG = /<\/?[a-z][^>]*>/g;
/** HTML teglari va /buyruqlarga tegmay kirillga oʻgiradi */
const krill = (s) => { const t = []; return s.replace(/<\/?[a-z][^>]*>|\/[a-z]{4,}/g, (x) => { t.push(x); return `\u0001${t.length - 1}\u0001`; }).split(/(\u0001\d+\u0001)/).map((q) => (/^\u0001/.test(q) ? t[+q.slice(1, -1)] : kirill(q))).join(''); };
// Hadis va nasab matni saytdan olinadi: bot bilan sayt bir xil gapirsin. Rasmlari: rasm.py
const sahifa = (x) => readFileSync(new URL(`../../shajara/${x}`, import.meta.url), 'utf8'), toza = (s) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const top = (s, re, nom) => { const m = re.exec(s); if (!m) throw new Error(`saytda topilmadi: ${nom}`); return toza(m[1]); };
const bosh = sahifa('index.html'), HADIS_T = top(bosh, /<blockquote>\s*<p>(.*?)<\/p>/s, 'hadis'), HADIS_M = top(bosh, /<cite>(.*?)<\/cite>/s, 'manba'), DARAJA = top(bosh, /Hadisning darajasi<\/h3>\s*<p>(.*?)<\/p>/s, 'daraja');
const OTALAR = [...sahifa('nasab/index.html').split('class="silsila"')[1].split('</ol>')[0].matchAll(/<i>\d+<\/i><b>(.*?)<\/b>/g)].map((m) => m[1]);
if (OTALAR.length !== 21 || OTALAR[0] !== 'Abdulloh' || OTALAR[20] !== 'Adnon') throw new Error(`nasab: ${OTALAR.length} ota`);
const V = 2; // rasm yoki video yangilansa oshiriladi: Telegram eskisini eslab qolmasin

const START = `<b>Assalomu alaykum!</b>

Paygʻambarimiz ﷺ aytganlar:
<blockquote>${HADIS_T}
Imom Termiziy, 1979-hadis. Maʼno tarjimasi.</blockquote>

Shu niyatda oilangiz shajarasini yozing: oʻzingizdan boshlab, ota-bobolaringizgacha. Ism yetarli, bilmaganingizni kattalardan soʻraysiz.

• Qarindoshlar bilan birga toʻldirasiz, siz tasdiqlaysiz
• Kim kimga kim boʻlishini koʻrasiz
• Rasm yoki PDF qilib chop etasiz

Yozganlaringiz telefoningizda va oʻz Telegram bulutingizda turadi, ularni bot egasi koʻrmaydi.`;
const OCHISH = `<b>Boshlash uchun shu tugmani bosing.</b>

Hadis, nasab, ilova va videolar pastdagi tugmalarda.`;
const HADIS = `<b>Nega shajara yozamiz?</b>

<blockquote>${HADIS_T}</blockquote>
${HADIS_M}

<b>Hadisning darajasi</b>
${DARAJA}

<b>«Yetti ota» qayerdan?</b>
Hadisda «yetti» degan son yoʻq. Yetti otasini bilish turkiy xalqlarning qadimiy odati. Nasabni bilish qarindoshni yoʻqlash uchun kerak.`;
const NASAB = `<b>Paygʻambarimiz ﷺ nasablari</b>

Muhammad ﷺ ibn ${OTALAR.join(' ibn ')}.

Adnongacha olimlar orasida ixtilof yoʻq, undan yuqorisida ixtilof bor, shuning uchun shu yerda toʻxtaymiz.

Manba: Sahihi Buxoriy; Ibn Qayyim, Zodul maʼod.`;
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

<b>Ilovasi bormi?</b>
Androidda bor: pastdagi «Ilovani yuklab olish» ni bosing. iPhone uchun shu bot yetarli.

<b>Telefonim almashsa-chi?</b>
Yangi telefonda shu botni oching, shajara oʻzi chiqadi. Rasmlar eski telefonda qoladi.

<b>Kirill yozuvi bormi?</b>
Ha. Botda /kirill ni yuboring yoki shajara menyusidan almashtiring.

<b>Yozayotganimda oyna yopilib qolsa?</b>
Telegramni yangilang. Yozganingiz har safar oʻzi saqlanadi, qayta ochsangiz joyida turadi.`;
const ILOVA = `<b>Android ilovasi</b>

1. Shajara.apk faylini bosing.
2. Telefon soʻrasa, Telegramga ilova oʻrnatish ruxsatini bering.
3. «Oʻrnatish» ni bosing.

Internetsiz ham ishlaydi, hajmi 4 MB. Play Marketda hali yoʻq, shuning uchun telefon bir marta ogohlantiradi.

Botda boshlagan shajarangiz ilovaga oʻzi koʻchmaydi. Shajara menyusida «Kichik adminlar», keyin «Bosh admin havolasi» ni nusxalang va ilovada «Havoladan ochish» ga qoʻying.

iPhone uchun ilova shart emas, shu botning oʻzi yetarli.`;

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
  const videoT = { text: m('Video qoʻllanma'), callback_data: `video${q}` }, yordamT = { text: m('Savol-javob'), callback_data: `yordam${q}` }, ilovaT = { text: m('Ilovani yuklab olish'), callback_data: `ilova${q}` }, nasabT = { text: m('Paygʻambarimiz ﷺ nasabi'), callback_data: `nasab${q}` }, hadisT = { text: m('Hadis'), callback_data: `hadis${q}` }, batafsilT = { text: m('Batafsil video, ovozli'), callback_data: `batafsil${q}` };
  const html = { parse_mode: 'HTML' }, tug = (...inline_keyboard) => ({ reply_markup: { inline_keyboard } });
  // Doim ekran pastida turadigan tugmalar: suhbat surilib ketsa ham yoʻqolmaydi. Bosilganda matnining birinchi soʻzi buyruq boʻladi (KLAV).
  const klav = { reply_markup: { keyboard: TUGMALAR(k).map((r) => r.map(([text]) => ({ text }))), resize_keyboard: true, is_persistent: true } };
  const start = ['sendPhoto', { photo: `${S}bot/bot${q}.jpg?v=${V}`, caption: m(START), ...html, ...klav }];
  const ochish = ['sendMessage', { text: m(OCHISH), ...html, ...tug([och], [batafsilT]) }];
  const hadis = ['sendPhoto', { photo: `${S}bot/hadis${q}.jpg?v=${V}`, caption: m(HADIS), ...html, ...tug([nasabT], [och]) }];
  const nasab = ['sendPhoto', { photo: `${S}bot/nasab${q}.jpg?v=${V}`, caption: m(NASAB), ...html, ...tug([{ text: m('Onalari va farzandlari'), web_app: { url: `${S}nasab/${y}` } }], [hadisT], [och]) }];
  const video = ['sendVideo', { video: `${S}bot/qollanma${q}.mp4?v=${V}`, cover: `${S}bot/muqova${q}.jpg?v=${V}`, width: 720, height: 1280, duration: 94, supports_streaming: true, caption: m(VIDEO), ...html, ...tug([och], [batafsilT]) }];
  const batafsil = ['sendVideo', { video: `${S}bot/batafsil.mp4?v=${V}`, cover: `${S}bot/muqova-batafsil.jpg?v=${V}`, width: 720, height: 1280, duration: 339, supports_streaming: true, caption: m(BATAFSIL), ...html, ...tug([och], [yordamT]) }];
  const yordam = ['sendMessage', { text: m(YORDAM), ...html, ...tug([och], [batafsilT], [videoT, ilovaT]) }];
  // Ilova fayl boʻlib keladi. Chiqmasa (`zaxira`), saytdan yuklash havolasi
  const saytdan = { text: m('Saytdan yuklab olish'), url: `${S}yuklash/Shajara.apk` };
  const ilova = ['sendDocument', { document: `${S}yuklash/Shajara.apk`, caption: m(ILOVA), ...html, ...tug([saytdan]), zaxira: { text: m(ILOVA.replace('Shajara.apk faylini', '«Saytdan yuklab olish» ni bosing va yuklangan faylni')), ...html, link_preview_options: { is_disabled: true }, ...tug([saytdan]) } }];
  const boshqa = ['sendMessage', { text: m('Kerakli boʻlimni pastdagi tugmalardan tanlang. Shajara yozish uchun yozish joyi yonidagi «Shajara» tugmasini bosing.'), ...klav }];
  return { m, start: [start, ochish], video: [video], batafsil: [batafsil], yordam: [yordam], ilova: [ilova], hadis: [hadis], nasab: [nasab], boshqa: [boshqa] };
}
/** Pastki tugmalar: [matni, boʻlimi]. Birinchi soʻzlari takrorlanmasligi kerak. */
const TUGMALAR = (k) => { const m = k ? krill : (x) => x; return [[['Paygʻambarimiz ﷺ nasabi', 'nasab']], [['Hadis', 'hadis'], ['Savol-javob', 'yordam']], [['Ilovani yuklab olish', 'ilova'], ['Video qoʻllanma', 'video']]].map((r) => r.map(([s, b]) => [m(s), b])).concat([[[k ? 'Lotin yozuvida' : 'Кирилл ёзувида', k ? 'lotin' : 'krill']]]); };
const L = til(false), K = til(true);
const uzun = (s, n, nom) => { const t = s.replace(TG, ''); if (t.length > n) throw new Error(`${nom}: ${t.length} belgi, ${n} dan oshmasin`); return s; };
for (const t of [L, K]) for (const nom of ['start', 'video', 'batafsil', 'hadis', 'nasab', 'ilova']) uzun(t[nom][0][1].caption, 1024, nom);
const TAVSIF = `Yetti otangizni ayta olasizmi?\n\nOilangiz shajarasini shu yerda yozing: oʻzingizdan boshlab, ota-bobolaringizgacha. Qarindoshlar bilan birga toʻldiring, kim kimga kim boʻlishini koʻring, rasm yoki PDF qilib oling.\n\nBoshlash uchun «Start» ni bosing.`;
const QISQA = 'Yetti otangizni yozing va avlodingizga qoldiring. Oila shajarasi: bepul, roʻyxatsiz, lotin va kirillda.';
const buyruqlar = (m) => [['start', 'Boshlash'], ['nasab', 'Paygʻambarimiz ﷺ nasabi'], ['hadis', 'Hadis: nega shajara yozamiz'], ['ilova', 'Android ilovasini yuklab olish'], ['video', 'Video qoʻllanma'], ['batafsil', 'Batafsil video, ovozli'], ['yordam', 'Savol-javob']].map(([command, d]) => ({ command, description: m(d) })).concat({ command: 'kirill', description: 'Кирилл ёзувида' });
uzun(TAVSIF, 512, 'tavsif'); uzun(QISQA, 120, 'qisqa tavsif');
// Pastki tugma bosilganda uning matni keladi: bot birinchi soʻzini buyruq deb oladi. Qoʻlda yozilgan «nasab», «илова» ham ishlaydi
const KLAV = {}, soz1 = (s) => s.split(/[\s@]/)[0].toLowerCase(), qosh = (s, b) => { if (KLAV[s] && KLAV[s] !== b) throw new Error(`takror soʻz: ${s}`); KLAV[s] = b; };
for (const [k, t] of [[false, L], [true, K]]) { for (const [s, b] of TUGMALAR(k).flat()) qosh(soz1(s), b === 'krill' ? K.start : b === 'lotin' ? L.start : t[b]); for (const b of ['nasab', 'hadis', 'ilova', 'yordam']) qosh(t.m(b), t[b]); }
const bot = {
  sozla: [
    ['setMyCommands', { commands: buyruqlar((x) => x) }],
    ['setMyDescription', { description: TAVSIF }],
    ['setMyShortDescription', { short_description: QISQA }],
    ['setChatMenuButton', { menu_button: { type: 'web_app', text: 'Shajara', web_app: { url: `${S}bot/` } } }],
  ],
  buyruq: { '/start': L.start, '/video': L.video, '/batafsil': L.batafsil, '/yordam': L.yordam, '/help': L.yordam, '/ilova': L.ilova, '/hadis': L.hadis, '/nasab': L.nasab, '/kirill': K.start, '/krill': K.start, '/lotin': L.start, boshqa: L.boshqa, ...KLAV },
  xabar: Object.fromEntries(['x', 'z'].flatMap((j) => [xabarlar(L.m, false, j), xabarlar(K.m, true, j)])),
  tugma: { ...Object.fromEntries(['video', 'batafsil', 'yordam', 'ilova', 'hadis', 'nasab'].flatMap((x) => [[x, L[x]], [`${x}-krill`, K[x]]])), 'start-lotin': L.start, 'start-krill': K.start },
};
writeFileSync(new URL('../../shajara/bot/bot.json', import.meta.url), `${JSON.stringify(bot, null, 1)}\n`);
console.log('bot.json', JSON.stringify(bot).length, 'belgi; start', ...['start', 'hadis', 'nasab', 'ilova'].map((x) => L[x][0][1].caption.replace(TG, '').length), 'tavsif', TAVSIF.length, 'qisqa', QISQA.length);
console.log(Object.keys(KLAV).join(' | '), '\n', K.start[0][1].caption, '\n\n', K.hadis[0][1].caption, '\n\n', K.nasab[0][1].caption, '\n\n', K.ilova[0][1].caption);
