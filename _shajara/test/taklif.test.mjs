import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../shajara/kod/model.js';
import { farq, qolla, bogliq, ziddiyat, doirada, shoxOdamlari, takliflarniTozala } from '../../shajara/kod/taklif.js';

const oila = () => {
  const sh = M.yangiShajara('Sinov'), bobo = M.odamQosh(sh, { ism: 'Bobo' }), ota = M.farzandQosh(sh, bobo, { ism: 'Ota', t: '1960' }), amaki = M.farzandQosh(sh, bobo, { ism: 'Amaki', t: '1965' }), men = sh.men = M.farzandQosh(sh, ota, { ism: 'Men' });
  return { sh, bobo, ota, amaki, men };
};
const bir = (x) => JSON.stringify([x.tartib.map((i) => { const o = x.odamlar[i]; return [i, o.ism, o.ota, o.ona, o.t, o.v, o.j, [...o.juft].sort(), o.izoh]; })]);
test('farq va qoʻllash: hamma turdagi oʻzgarishdan keyin aynan bir xil shajara chiqadi', () => {
  const { sh, bobo, ota, amaki, men } = oila(), y = M.nusxa(sh);
  const buvi = M.juftQosh(y, bobo, { ism: 'Buvi' }), ona = M.otaOnaQosh(y, men, 'ona', { ism: 'Ona' }); M.birodarQosh(y, men, { ism: 'Singil', j: 'a' }, 'y');
  const f = M.farzandQosh(y, amaki, { ism: 'Vali' }); M.farzandQosh(y, f, { ism: 'Nabira' }); y.odamlar[ota].izoh = 'duradgor'; M.sur(y, amaki, -1);
  const t = farq(sh, y); assert.equal(bir(qolla(sh, t).sh), bir(y)); assert.deepEqual(farq(y, y), []);
  assert.equal(t.filter((q) => q.t === 'q').length, 5); assert.deepEqual(t.find((q) => q.t === 'q' && q.o.id === ona).bog.map((b) => b[1]).sort(), ['juft', 'ona']); assert.ok(buvi);
});
test('oʻchirish bitta taklif boʻladi, bogʻlari alohida chiqmaydi', () => { const { sh, ota } = oila(), y = M.nusxa(sh); M.ochir(y, ota); const t = farq(sh, y); assert.deepEqual(t, [{ t: 'x', id: ota, ism: 'Ota' }]); assert.equal(bir(qolla(sh, t).sh), bir(y)); });
test('yangi odamning yangi otasi ham kerakligi maʼlum', () => { const { sh, amaki } = oila(), y = M.nusxa(sh), f = M.farzandQosh(y, amaki, { ism: 'F' }); M.farzandQosh(y, f, { ism: 'N' }); const t = farq(sh, y); assert.deepEqual([...bogliq(t, 1)], [0]); assert.deepEqual([...bogliq(t, 0)], []); });
test('faqat bittasi tasdiqlansa, qolgani kirmaydi va osilib qolmaydi', () => {
  const { sh, amaki } = oila(), y = M.nusxa(sh), f = M.farzandQosh(y, amaki, { ism: 'F' }); M.farzandQosh(y, f, { ism: 'N' }); const t = farq(sh, y), q = qolla(sh, [t[0]]).sh;
  assert.equal(q.tartib.length, 5); assert.ok(!JSON.stringify(q).includes('"N"')); const yolgiz = qolla(sh, [t[1]]).sh; assert.equal(yolgiz.odamlar[t[1].o.id].ota, '');
});
test('bosh admin shu orada oʻzgartirgan boʻlsa ziddiyat koʻrinadi, yangi ishi yoʻqolmaydi', () => {
  const { sh, ota, bobo } = oila(), y = M.nusxa(sh); y.odamlar[ota].t = '1959'; const t = farq(sh, y); sh.odamlar[ota].t = '1961'; M.farzandQosh(sh, bobo, { ism: 'Yangi amma', j: 'a' });
  assert.deepEqual(ziddiyat(sh, t[0]), ['t']); const q = qolla(sh, t).sh; assert.equal(q.odamlar[ota].t, '1959'); assert.equal(q.tartib.length, 5);
});
test('ruxsat faqat berilgan shoxga', () => {
  const { sh, amaki, ota } = oila(); assert.deepEqual([...shoxOdamlari(sh, amaki)], [amaki]);
  const y = M.nusxa(sh); M.farzandQosh(y, amaki, { ism: 'Ichkarida' }); M.farzandQosh(y, ota, { ism: 'Tashqarida' }); y.odamlar[ota].joy = 'X'; const t = farq(sh, y), q = qolla(sh, t).sh;
  assert.deepEqual(t.map((z) => doirada(q, amaki, z)), [true, false, false]); assert.ok(t.every((z) => doirada(q, '', z)));
});
test('begona taklif: zararli maʼlumot kirmaydi', () => {
  const { sh, ota } = oila(), t = takliflarniTozala([{ t: 'o', id: ota, m: { rasm: ['', 'https://yomon.uz/x.png'], ism: ['', { a: 1 }], __proto__: ['', 'x'] } }, { t: 'q', o: { id: 'yomon', ism: 'X', ota: ota, rasm: 'javascript:1' } }, { t: 'zzz' }, null, { t: 'o', id: '../x' }]);
  assert.equal(t.length, 2); const q = qolla(sh, t).sh; assert.equal(q.odamlar[ota].rasm, ''); assert.equal(q.odamlar.yomon.rasm, ''); assert.equal(q.odamlar.yomon.ota, ota);
  assert.ok(qolla(sh, [{ t: 'o', id: q.tartib[0], m: { ota: ['', ota] } }]).sh); // halqa boʻlsa ham qotib qolmaydi
});
test('ochiq nusxada kichik adminlarning ismi yoʻq, toʻliq nusxada bor', () => { const { sh, ota } = oila(); sh.yordamchilar = [{ n: 5, ism: 'Ali aka', shox: ota, ochiq: 1 }]; assert.ok(!JSON.stringify(M.ulashishNusxasi(sh)).includes('Ali aka')); assert.equal(M.tozala(JSON.parse(JSON.stringify(sh))).yordamchilar[0].ism, 'Ali aka'); assert.equal(M.tozala(M.ulashishNusxasi(sh)).yordamchilar[0].shox, ota); });
