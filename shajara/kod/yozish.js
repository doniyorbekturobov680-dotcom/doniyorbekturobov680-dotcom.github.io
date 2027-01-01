/* Tuzuvchiga yordam: bir nechta odamni birdan yozish va keyingi savolni topish. */
import { birodarlar, farzandlar, juftlar, yilSoni } from './model.js';
import { jinsAniqla } from './jins.js';

/** "Ali 1950, Vali (1953-2010)\nOygul qizi" -> [{ism, j, t, v}]. Har qatorda yoki vergul orasida bitta odam. Jinsi aniq boʻlmasa j boʻsh. */
export function odamlarniOqi(matn) {
  return String(matn).split(/[\n,;]+/).map((q) => {
    let s = q.replace(/^\s*(?:\d{1,2}[.)]|[-–•*])\s*/, ' '), j = '', t = '', v = '';
    s = s.replace(/(\d{3,4})(?:\s*[-–—]\s*(\d{3,4})?)?/, (_, a, b) => { t = a; v = b || ''; return ' '; });
    s = s.replace(/\(\s*(qizi|қизи)\s*\)/iu, () => { j = 'a'; return ' '; }).replace(/\(\s*(o[ʻ'’‘`]?g[ʻ'’‘`]?li|ўғли)\s*\)/iu, () => { j = 'e'; return ' '; }); // «Karima (qizi)»: ism emas, izoh
    s = s.replace(/(^|[\s(])(qiz|ayol|opa|singil|қиз|аёл|опа)(?=[\s).]|$)/iu, (m, a) => { j = 'a'; return a; })
      .replace(/(^|[\s(])(oʻgʻil|o['’‘ʻ`]g['’‘ʻ`]il|ogil|erkak|aka|uka|ўғил|эркак|ака|ука)(?=[\s).]|$)/iu, (m, a) => { j = 'e'; return a; });
    const ism = s.replace(/[()]/g, ' ').replace(/\byil\w*/gi, ' ').replace(/\s+/g, ' ').trim().replace(/\s*[-–—:.]+$/, '');
    return ism && { ism: ism.slice(0, 80), j: j || jinsAniqla(ism).j, t, v };
  }).filter(Boolean);
}

/** Yozilmagan eng yaqin qarindoshni topadi: avval yetti ota, keyin onalar, aka-ukalar, soʻng yon shoxlarning davomi.
 * mumkin(id) false boʻlgan odam haqida soʻralmaydi (kichik adminning shoxidan tashqari). */
export function keyingiSavol(sh, kim, otkazilgan = new Set(), mumkin = () => true) {
  if (!sh.odamlar[kim]) return null;
  const navbat = [], q = (id, tur, og) => { const kalit = `${id}:${tur}`; if (!otkazilgan.has(kalit) && mumkin(id) && !navbat.some((x) => x.kalit === kalit)) navbat.push({ id, tur, kalit, og }); };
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
  // Yon shoxlar: kattalarning turmush oʻrtogʻi va farzandlari. 20 yoshga toʻlmaganlar haqida soʻralmaydi
  const yil = new Date().getFullYear();
  sh.tartib.forEach((id, i) => {
    const o = sh.odamlar[id], t = yilSoni(o.t), f = farzandlar(sh, id).length, j = juftlar(sh, id).length; if (id === kim || (t && yil - t < 20 && !o.v)) return;
    if (f && !j) q(id, 'juft', 60 + i * 0.01); else if (!f && (o.ota || o.ona) && (j || t || sh.tartib.length > 6)) q(id, 'farzand', 70 + i * 0.01);
  });
  return navbat.sort((a, b) => a.og - b.og)[0] || null;
}

/** Qidirish uchun: krill yoki lotin, katta-kichik va tutuq belgisi farq qilmaydi. */
export const izKalit = (s) => globalThis.alifbo.lotin(s).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/h/g, 'x');
