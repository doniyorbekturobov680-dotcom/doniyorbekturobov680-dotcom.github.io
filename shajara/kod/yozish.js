/* Tuzuvchiga yordam: bir nechta odamni birdan yozish, ismdan jinsini taxmin qilish va keyingi savolni topish. */
import { birodarlar, farzandlar } from './model.js';
import './alifbo.js';

const AYOL_QOSH = /(oy|gul|bibi|begim|bonu|niso|xonim|poshsha|nur?xon|ova|yeva|eva|noz|ona|ora|a)$/;
const AYOL = new Set('nilufar barno shahlo zebo raʼno rano gulnor dilbar mohinur muattar anor munavvar zulayho surayyo sanobar saodat muhabbat farogʻat muqaddas marhabo sabohat zaynab kumush xosiyat inobat karomat malohat nafosat rahbar intizor yulduz charos nargiz dilorom parizod maryam hojar anzirat iqbol shohsanam oysuluv zamira tursunoy shirin nozanin oygul husnobod latofat mohidil xadicha oisha oysha fotima sadoqat adolat hikoyat tabassum gavhar durdona'.split(' '));
const ERKAK = new Set('mustafo mustafa hamza musa muso iso mirza mirzo ota boʻta yahya yahyo zakariyo abdulla xoʻja hoja toʻra bobo murtazo rizo said qora boboqora tangriqora ergasha toʻxta tohta safa juma'.split(' '));
export function jinsTop(ism) {
  const s = globalThis.alifbo.lotin(ism).toLowerCase().replace(/[ʻ'’‘`´]/g, 'ʻ').trim(), soz = s.split(/\s+/);
  if (soz.some((x) => /(ovna|evna|qizi|ova|yeva)$/.test(x))) return 'a';
  if (soz.some((x) => /(ovich|evich|oʻgʻli|ov|yev)$/.test(x))) return 'e';
  const b = soz[0] || '';
  if (AYOL.has(b)) return 'a';
  if (ERKAK.has(b) || /(ulla|illa|mirza|xoʻja|toʻra|bek|jon|boy)$/.test(b)) return soz[1] && /^(begim|xonim|oy|bibi)$/.test(soz[1]) ? 'a' : 'e';
  return AYOL_QOSH.test(b) || /^(begim|xonim|bibi)$/.test(soz[1] || '') ? 'a' : 'e';
}

/** "Ali 1950, Vali (1953-2010)\nOygul qizi" -> [{ism, j, t, v, aniq}]. Har qatorda yoki vergul orasida bitta odam. */
export function odamlarniOqi(matn) {
  return String(matn).split(/[\n,;]+/).map((q) => {
    let s = q.replace(/^\s*(?:\d{1,2}[.)]|[-–•*])\s*/, ' '), j = '', t = '', v = '';
    s = s.replace(/(\d{3,4})(?:\s*[-–—]\s*(\d{3,4})?)?/, (_, a, b) => { t = a; v = b || ''; return ' '; });
    s = s.replace(/(^|[\s(])(qiz|ayol|opa|singil|қиз|аёл|опа)(?=[\s).]|$)/iu, (m, a) => { j = 'a'; return a; })
      .replace(/(^|[\s(])(oʻgʻil|o['’‘ʻ`]g['’‘ʻ`]il|ogil|erkak|aka|uka|ўғил|эркак|ака|ука)(?=[\s).]|$)/iu, (m, a) => { j = 'e'; return a; });
    const ism = s.replace(/[()]/g, ' ').replace(/\byil\w*/gi, ' ').replace(/\s+/g, ' ').trim();
    return ism && { ism: ism.slice(0, 80), j: j || jinsTop(ism), t, v };
  }).filter(Boolean);
}

/** Yozilmagan eng yaqin qarindoshni topadi: avval yetti ota, keyin onalar, keyin aka-ukalar. */
export function keyingiSavol(sh, kim, otkazilgan = new Set()) {
  if (!sh.odamlar[kim]) return null;
  const navbat = [], q = (id, tur, og) => { const kalit = `${id}:${tur}`; if (!otkazilgan.has(kalit)) navbat.push({ id, tur, kalit, og }); };
  let qator = [[kim, 0, 0]]; const korgan = new Set(); // [id, avlod, onalar soni]
  while (qator.length) {
    const keyin = [];
    for (const [id, n, on] of qator) {
      if (korgan.has(id)) continue; korgan.add(id);
      const o = sh.odamlar[id];
      if (o.ota) keyin.push([o.ota, n + 1, on]); else if (n < 7) q(id, 'ota', n * 10 + on * 25);
      if (o.ona) keyin.push([o.ona, n + 1, on + 1]); else if (n < 3) q(id, 'ona', n * 10 + on * 25 + 14);
      if (n < 3 && (o.ota || o.ona) && !birodarlar(sh, id).length) q(id, 'birodar', n * 10 + on * 25 + 32);
    }
    qator = keyin;
  }
  if (farzandlar(sh, kim).length === 0 && sh.odamlar[kim].juft.length) q(kim, 'farzand', 45);
  return navbat.sort((a, b) => a.og - b.og)[0] || null;
}

/** Qidirish uchun: krill yoki lotin, katta-kichik va tutuq belgisi farq qilmaydi. */
export const izKalit = (s) => globalThis.alifbo.lotin(s).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/h/g, 'x');
