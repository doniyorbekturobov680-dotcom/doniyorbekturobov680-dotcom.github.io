import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../shajara/kod/alifbo.js';
const { kirill: k, lotin: l } = globalThis.alifbo;
const juft = {
  'Oʻzbekiston': 'Ўзбекистон', 'Gʻafur Gʻulom': 'Ғафур Ғулом', 'Shavkat': 'Шавкат', 'Doniyorbek': 'Дониёрбек', 'Ulugʻbek': 'Улуғбек', 'Yoʻldosh': 'Йўлдош',
  'Yetti ota': 'Етти ота', 'Ergash': 'Эргаш', 'Yusuf': 'Юсуф', 'Yahyo': 'Яҳё', 'Ilyos': 'Илёс', 'maʼlumot': 'маълумот', 'Isʼhoq': 'Исҳоқ', 'yoʻq': 'йўқ', 'Xonzoda begim': 'Хонзода бегим',
  'Choʻlpon': 'Чўлпон', 'Saʼdulla': 'Саъдулла', 'Ziyodulla': 'Зиёдулла', 'daryo': 'дарё', 'tayyor': 'тайёр', 'Shujoʼ': 'Шужоъ', 'iyun': 'июнь',
};
test('lotindan krillga va orqaga', () => { for (const [a, b] of Object.entries(juft)) { assert.equal(k(a), b); if (a !== 'iyun') assert.equal(l(b), a); } });
test('oddiy klaviaturadagi tutuq va tirnoqlar', () => { assert.equal(k("O'g'il"), 'Ўғил'); assert.equal(k('To`xta'), 'Тўхта'); assert.equal(k('G’ani'), 'Ғани'); });
test('rim raqami, qisqartma va manzil oʻgirilmaydi', () => {
  assert.equal(k('VIII asrda, Nasr I'), 'VIII асрда, Наср I'); assert.equal(k('PDFga tushadi'), 'PDFга тушади'); assert.equal(k('talaba.me sayti'), 'talaba.me сайти');
  assert.equal(k('https://talaba.me/shajara/'), 'https://talaba.me/shajara/'); assert.equal(k('Androidda'), 'Androidда');
});
test('aralash matn: krillcha ismga lotincha qoʻshimcha', () => { assert.equal(k('Шавкатning otasi'), 'Шавкатнинг отаси'); assert.equal(k('4-ota, 1-sentabrda'), '4-ота, 1-сентябрда'); assert.equal(k('shoira, poema'), 'шоира, поэма'); });
test('ikki marta oʻgirish hech narsani buzmaydi', () => { const s = 'Oʻgʻli Eshmat, maʼno, «Boburnoma» — 1483'; assert.equal(k(k(s)), k(s)); assert.equal(l(l(s)), s); });
test('@nom va Start oʻgirilmaydi', () => { assert.equal(globalThis.alifbo.kirill('@yettiota_bot ni oching, «Start» ni bosing'), '@yettiota_bot ни очинг, «Start» ни босинг'); });
