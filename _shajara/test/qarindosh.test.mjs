import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../shajara/kod/model.js';
import { qarindosh, nomi, zanjirMatn, egalik } from '../../shajara/kod/qarindosh.js';
import { jinsTop, odamlarniOqi, keyingiSavol, izKalit } from '../../shajara/kod/yozish.js';
import { namunaOl } from '../../shajara/kod/namunalar.js';

// Katta oila: men, ota-onam, bobom, amakim va h.k.
const sh = M.yangiShajara('Sinov'), I = {};
const q = (k, ism, j, t, ota = '', ona = '', juft = '') => { I[k] = M.odamQosh(sh, { ism, j, t, ota: I[ota] || '', ona: I[ona] || '' }); if (juft) { sh.odamlar[I[k]].juft.push(I[juft]); sh.odamlar[I[juft]].juft.push(I[k]); } };
q('bbobo', 'Bobokalon', 'e', '1900'); q('bobo', 'Bobo', 'e', '1925', 'bbobo'); q('boboaka', 'Bobo akasi', 'e', '1920', 'bbobo'); q('bnabira', 'Uzoq', 'e', '1975'); q('bfar', 'Oʻrta', 'e', '1950', 'boboaka'); sh.odamlar[I.bnabira].ota = I.bfar;
q('buvi', 'Buvi', 'a', '1930', '', '', 'bobo');
q('ota', 'Ota', 'e', '1955', 'bobo', 'buvi'); q('amaki', 'Amaki', 'e', '1950', 'bobo', 'buvi'); q('amma', 'Amma', 'a', '1960', 'bobo', 'buvi');
q('obobo', 'Ona bobo', 'e', '1928'); q('ona', 'Ona', 'a', '1958', 'obobo', '', 'ota'); q('toga', 'Togʻa', 'e', '1962', 'obobo'); q('xola', 'Xola', 'a', '1965', 'obobo');
q('aka', 'Aka', 'e', '1980', 'ota', 'ona'); q('men', 'Men', 'e', '1985', 'ota', 'ona'); q('singil', 'Singil', 'a', '1990', 'ota', 'ona'); q('nomalum', 'Yili yoʻq', 'e', '', 'ota', 'ona');
q('avach', 'Amakivachcha', 'a', '1982', 'amaki'); q('xvach', 'Boʻla', 'e', '1991', '', 'xola'); q('avachf', 'AF', 'a', '2005', '', 'avach');
q('jiyan', 'Jiyan', 'e', '2006', 'aka'); q('jnabira', 'JN', 'e', '2030', 'jiyan');
q('qaynota', 'Qaynota', 'e', '1960'); q('xotin', 'Xotin', 'a', '1988', 'qaynota', '', 'men'); q('baldiz', 'Baldiz', 'a', '1994', 'qaynota'); q('boja', 'Boja', 'e', '1990', '', '', 'baldiz');
q('ogil', 'Oʻgʻil', 'e', '2010', 'men', 'xotin'); q('kquda', 'Quda', 'e', '1984'); q('kelin', 'Kelin', 'a', '2011', 'kquda', '', 'ogil'); q('nabira', 'Nabira', 'a', '2032', 'ogil', 'kelin'); q('evara', 'Evara', 'e', '2055', '', 'nabira');
q('yanga', 'Yanga', 'a', '1983', '', '', 'aka'); q('kuyov', 'Kuyov', 'e', '1988', '', '', 'singil'); q('amakix', 'Amaki xotini', 'a', '1955', '', '', 'amaki'); q('begona', 'Begona', 'e', '1990');
const kim = (b, a = 'men') => { const r = qarindosh(sh, I[a], I[b]); return r && nomi(r.zanjir); };

test('oʻzbekcha qarindoshlik atamalari', () => {
  const kutilgan = { ota: 'ota', ona: 'ona', bobo: 'bobo', buvi: 'buvi', bbobo: 'katta bobo', aka: 'aka', singil: 'singil', nomalum: 'aka yoki uka', amaki: 'amaki', amma: 'amma', toga: 'togʻa', xola: 'xola', avach: 'amakivachcha', xvach: 'xolavachcha (boʻla)', avachf: 'amakisining nabirasi', jiyan: 'jiyan', jnabira: 'akasining nabirasi',
    xotin: 'turmush oʻrtoq', qaynota: 'qaynota', baldiz: 'qaynsingil', boja: 'boja', ogil: 'oʻgʻil', kelin: 'kelin', nabira: 'nabira', evara: 'evara', kquda: 'quda', yanga: 'yanga', kuyov: 'kuyov', amakix: 'amakisining turmush oʻrtogʻi', boboaka: 'bobosining akasi', bnabira: 'bobosining akasining nabirasi', begona: null };
  for (const [k, v] of Object.entries(kutilgan)) assert.equal(kim(k), v, k);
});
test('teskari tomondan ham toʻgʻri', () => { assert.equal(kim('men', 'amaki'), 'jiyan'); assert.equal(kim('men', 'singil'), 'aka'); assert.equal(kim('men', 'qaynota'), 'kuyov'); assert.equal(kim('men', 'evara'), 'katta bobo'); assert.equal(kim('men', 'boboaka'), 'ukasining nabirasi'); });
test('egalik qoʻshimchalari', () => {
  assert.equal(egalik('ota', 'siz'), 'otangiz'); assert.equal(egalik('oʻgʻil'), 'oʻgʻli'); assert.equal(egalik('singil', 'siz'), 'singlingiz'); assert.equal(egalik('turmush oʻrtoq'), 'turmush oʻrtogʻi'); assert.equal(egalik('qaynogʻa'), 'qaynogʻasi');
  assert.equal(zanjirMatn(['bobo', 'aka yoki uka'], 'siz'), 'bobongizning akasi yoki ukasi'); assert.equal(egalik('xolavachcha (boʻla)'), 'xolavachchasi (boʻla)');
});
test('tarixiy namunada: Ulugʻbek va Bobur', () => {
  const t = namunaOl('temuriylar'); assert.equal(nomi(qarindosh(t, 'bobur', 'temur').zanjir), '5-ota'); assert.equal(nomi(qarindosh(t, 'ulugbek', 'temur').zanjir), 'bobo'); assert.equal(nomi(qarindosh(t, 'ulugbek', 'mironshoh').zanjir), 'amaki');
});
test('ismdan jinsni taxmin qilish', () => {
  for (const x of ['Dilnoza', 'Oygul', 'Zulfiya', 'Nilufar', 'Hamida begim', 'Barno', 'Малика', 'Turobova Lola', 'Zaynab']) assert.equal(jinsTop(x), 'a', x);
  for (const x of ['Shavkat', 'Abdulla', 'Doniyorbek', 'Mustafo', 'Шавкат', 'Turobov Ali', 'Hamza', 'Ziyodulla', 'Oybek', 'Toʻra', "G'ayrat"]) assert.equal(jinsTop(x), 'e', x);
});
test('bir nechta odamni birdan yozish', () => {
  assert.deepEqual(odamlarniOqi('1) Ali 1950\n2) Vali (1953-2010)\nOygul Nodir qizi, Sardor oʻgʻil\n\n- Xolida qiz 1960 yil').map((x) => [x.ism, x.j, x.t, x.v]), [['Ali', 'e', '1950', ''], ['Vali', 'e', '1953', '2010'], ['Oygul Nodir qizi', 'a', '', ''], ['Sardor', 'e', '', ''], ['Xolida', 'a', '1960', '']]);
});
test('keyingi savol: avval ota, keyin ona va aka-uka; oʻtkazib yuborilgani qaytmaydi', () => {
  const s = M.yangiShajara('x'), men = s.men = M.odamQosh(s, { ism: 'Men' }); const o = new Set();
  const k = () => { const r = keyingiSavol(s, men, o); return r && `${s.odamlar[r.id].ism}:${r.tur}`; };
  assert.equal(k(), 'Men:ota'); M.otaOnaQosh(s, men, 'ota', { ism: 'Ota' }); assert.equal(k(), 'Ota:ota'); o.add(keyingiSavol(s, men, o).kalit); assert.equal(k(), 'Men:ona');
});
test('qidiruv krill va lotinni birdek topadi', () => { assert.equal(izKalit('Ғайрат'), izKalit("G'ayrat")); assert.equal(izKalit('Xolida'), izKalit('Holida')); });
