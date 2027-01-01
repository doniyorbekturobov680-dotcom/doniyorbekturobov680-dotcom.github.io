import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../shajara/kod/model.js';
import { namunaOl, NAMUNALAR } from '../../shajara/kod/namunalar.js';

const oila = () => {
  const sh = M.yangiShajara('Sinov');
  const men = sh.men = M.odamQosh(sh, { ism: 'Men', t: '1990', izoh: 'sir' });
  const ota = M.otaOnaQosh(sh, men, 'ota', { ism: 'Ota' });
  const ona = M.otaOnaQosh(sh, men, 'ona', { ism: 'Ona' });
  const bobo = M.otaOnaQosh(sh, ota, 'ota', { ism: 'Bobo', t: '1870' });
  return { sh, men, ota, ona, bobo };
};
test('ota va ona bir-biriga juft boʻladi, farzand ikkalasiga bogʻlanadi', () => {
  const { sh, men, ota, ona } = oila();
  assert.deepEqual(M.juftlar(sh, ota), [ona]);
  assert.deepEqual(M.farzandlar(sh, ona), [men]);
});
test('yetti ota: ota va ona tomon', () => {
  const { sh, men, ota, ona, bobo } = oila();
  assert.deepEqual(M.yettiOta(sh, men).slice(0, 4), [men, ota, bobo, '']);
  assert.equal(M.yettiOta(sh, men, 'ona')[1], ona);
  assert.equal(M.yettiOta(sh, men).length, 8);
});
test('yili yozilgan farzand yoshiga qarab joylashadi', () => {
  const { sh, men, ota } = oila(); const k = M.farzandQosh(sh, ota, { ism: 'Kichik', t: '1995' }), a = M.birodarQosh(sh, men, { ism: 'Akam', t: '1985' });
  assert.deepEqual(M.farzandlar(sh, ota), [a, men, k]);
});
test('opa-singil ota-onasini oladi, oʻchirilgan odamga havola qolmaydi', () => {
  const { sh, men, ota, ona } = oila();
  const s = M.birodarQosh(sh, men, { ism: 'Singil', j: 'a' });
  assert.equal(sh.odamlar[s].ona, ona);
  M.ochir(sh, ota);
  assert.ok(!JSON.stringify(sh).includes(`"${ota}"`));
});
test('tirik insonning yili va izohi tarqatilmaydi, 110 yildan oldin tugʻilganniki qoladi', () => {
  const { sh, men, bobo } = oila();
  const n = M.ulashishNusxasi(sh);
  assert.equal(n.odamlar[men].t + n.odamlar[men].izoh, '');
  assert.equal(n.odamlar[bobo].t, '1870');
  assert.equal(sh.odamlar[men].izoh, 'sir');
});
test('havola kodi: yozilgani qaytib oʻqiladi', async () => {
  const { sh } = oila();
  const q = await M.ochKod(await M.kodla(sh));
  assert.deepEqual(q.tartib.map((i) => q.odamlar[i].ism), sh.tartib.map((i) => sh.odamlar[i].ism));
  assert.equal(q.odamlar[q.men].ism, 'Men');
});
test('begona fayl: halqa uziladi, notoʻgʻri rasm va maydonlar tashlanadi', () => {
  const x = M.tozala({ nom: 'x', tartib: ['a', 'b', 'yoq', '__proto__'], odamlar: { a: { ism: 'A', ota: 'b', rasm: 'https://yomon.example/x.png' }, b: { ism: '<img onerror=1>', ota: 'a', ona: 'zzz' } } });
  assert.equal(x.tartib.length, 2);
  assert.ok(!(x.odamlar.a.ota && x.odamlar.b.ota));
  assert.equal(x.odamlar.a.rasm + x.odamlar.b.ona, '');
  assert.throws(() => M.tozala({}));
});
test('namunalar: hamma bogʻ joyida, otasi farzandidan oldin tugʻilgan', () => {
  for (const n of NAMUNALAR) {
    const sh = namunaOl(n.id);
    const top = M.engTepa(sh, sh.men);
    assert.ok(M.avlodlarSoni(sh, top) > 15, n.id);
    for (const i of sh.tartib) {
      const o = sh.odamlar[i], a = sh.odamlar[o.ota], b = sh.odamlar[o.ona];
      for (const k of [a, b]) if (k) { if (k.t && o.t) assert.ok(+o.t - +k.t >= 14, `${k.ism} -> ${o.ism}`); if (k.v && o.t) assert.ok(+o.t <= +k.v + 1, `${k.ism} vafot -> ${o.ism}`); }
      if (o.t && o.v) assert.ok(+o.v > +o.t, o.ism);
    }
  }
  assert.equal(M.yettiOta(namunaOl('boburiylar'), namunaOl('boburiylar').men).filter(Boolean).length, 8);
});
test('bosh adminlik belgilari saqlanadi, koʻrish nusxasiga kirmaydi', () => {
  const { sh } = oila(); sh.bosh = { kod: 'abc123def', ism: 'Akam', n: 7, yot: 1 }; sh.topshir = { kod: 'kod0kod0', kimga: 'Ukam', kimdan: 'Akam', n: 9, v: 5 }; sh.tarix = [{ v: 5, ism: 'Vali', yoq: 1, ish: [['q', 'Malika']] }];
  const t = M.tozala(JSON.parse(JSON.stringify(sh))); assert.deepEqual(t.bosh, { kod: 'abc123def', ism: 'Akam', n: 7 }); assert.deepEqual(t.topshir, sh.topshir); assert.deepEqual(t.tarix, sh.tarix);
  const k = M.ulashishNusxasi(sh); for (const x of ['bosh', 'topshir', 'tarix', 'server']) assert.equal(k[x], undefined);
  assert.equal(M.tozala({ ...sh, bosh: { kod: '<script>' }, topshir: 5, tarix: 'x' }).bosh, undefined);
});
test('Telegramdan nusxalangan roʻyxat: raqam, chiziqcha va qavsdagi izoh ismga qoʻshilmaydi', async () => {
  await import('../../shajara/kod/alifbo.js'); const { odamlarniOqi } = await import('../../shajara/kod/yozish.js');
  assert.deepEqual(odamlarniOqi('1. Dilshod – 1985\n2) Karima (qizi)\n• Anvar 1930-2005\nBobur (oʻgʻli) 1996').map((x) => [x.ism, x.j, x.t, x.v]), [['Dilshod', 'e', '1985', ''], ['Karima', 'a', '', ''], ['Anvar', 'e', '1930', '2005'], ['Bobur', 'e', '1996', '']]);
});
