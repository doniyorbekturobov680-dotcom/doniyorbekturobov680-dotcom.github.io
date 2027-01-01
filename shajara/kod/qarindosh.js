/* Kim kimga kim? Ikki odam orasidagi qarindoshlikni oʻzbekcha atama bilan topadi.
 *   qarindosh(sh, a, b) -> b odam a ga kim boʻladi: { zanjir: ['bobo', 'aka'], ajdod: id, izoh, yana: [boshqa yoʻllar] } yoki null
 *   ['amaki'] — amakisi, ['bobo', 'aka'] — bobosining akasi. Kim kattaligi bilinmasa taxmin qilmaydi: "aka yoki uka". */
import { juftlar, kattami } from './model.js';

const ayol = (sh, id) => sh.odamlar[id].j === 'a';

/** Ajdodlar: id -> { n: necha avlod yuqorida, yol: [oʻzi, …, ajdod] } */
function ajdodlar(sh, id) {
  const r = new Map([[id, { n: 0, yol: [id] }]]); let q = [id];
  while (q.length) {
    const keyin = [];
    for (const x of q) for (const k of ['ota', 'ona']) {
      const y = sh.odamlar[x]?.[k];
      if (y && sh.odamlar[y] && !r.has(y)) { const z = r.get(x); r.set(y, { n: z.n + 1, yol: [...z.yol, y] }); keyin.push(y); }
    }
    q = keyin;
  }
  return r;
}
const YUQORI = [['oʻzi', 'oʻzi'], ['ota', 'ona'], ['bobo', 'buvi'], ['katta bobo', 'katta buvi']];
const yuqori = (sh, id, n) => YUQORI[n]?.[ayol(sh, id) ? 1 : 0] || (ayol(sh, id) ? `${n}-avlod buvi` : `${n}-ota`);
// Nabiradan keyingi nomlar turli viloyatda turlicha (evara, chevara), shuning uchun izohi ham beriladi
const PASTKI = ['', '', 'nabira', 'evara', 'chevara'];
const pastki = (sh, id, n) => (n === 1 ? (ayol(sh, id) ? 'qiz' : 'oʻgʻil') : PASTKI[n] || `${n}-avlod nasl`);
const PASTKI_IZOH = { 3: 'nabiraning farzandi', 4: 'nabiraning nabirasi' };
/** b odam a ning tugʻishgani: kim kattaligiga qarab aka, uka, opa, singil. Bilinmasa taxmin qilinmaydi. */
function tugishgan(sh, a, b) {
  const k = kattami(sh, a, b);
  if (ayol(sh, b)) return k > 0 ? 'opa' : k < 0 ? 'singil' : 'opa yoki singil';
  return k > 0 ? 'aka' : k < 0 ? 'uka' : 'aka yoki uka';
}
/** Otasi yoki onasi boshqa-boshqa boʻlgan tugʻishganlar. */
function yarim(sh, a, b) {
  const x = sh.odamlar[a], y = sh.odamlar[b];
  if (x.ota && x.ota === y.ota && x.ona && y.ona && x.ona !== y.ona) return 'otasi bir, onasi boshqa';
  if (x.ona && x.ona === y.ona && x.ota && y.ota && x.ota !== y.ota) return 'onasi bir, otasi boshqa';
  return '';
}
function zanjirTuz(sh, a, b, id, x, y) {
  const u = x.n, d = y.n, ajdod = id, tomon = u > 1 && sh.odamlar[a].ona === x.yol[1] ? 'ona tomondan' : '';
  if (!d) return { zanjir: [yuqori(sh, b, u)], ajdod, izoh: tomon };
  if (!u) return { zanjir: [pastki(sh, b, d)], ajdod, izoh: PASTKI_IZOH[d] || '' };
  const meniki = x.yol[u - 1], uniki = y.yol[d - 1]; // umumiy ajdodning ikki farzandi
  const yz = yarim(sh, meniki, uniki);
  if (u === 1) {
    if (d === 1) return { zanjir: [tugishgan(sh, a, b)], ajdod, izoh: yz };
    return { zanjir: d === 2 ? ['jiyan'] : [tugishgan(sh, a, uniki), pastki(sh, b, d - 1)], ajdod, izoh: d === 2 ? `${egalik(tugishgan(sh, a, uniki))}ning farzandi` : '' };
  }
  if (u === 2) {
    const k = ayol(sh, meniki) ? (ayol(sh, uniki) ? 'xola' : 'togʻa') : ayol(sh, uniki) ? 'amma' : 'amaki';
    if (d === 1) return { zanjir: [k], ajdod, izoh: `${ayol(sh, meniki) ? 'onasining' : 'otasining'} ${egalik(tugishgan(sh, meniki, uniki))}` };
    return { zanjir: d === 2 ? [k === 'xola' ? 'xolavachcha (boʻla)' : `${k}vachcha`] : [k, pastki(sh, b, d - 1)], ajdod, izoh: '' };
  }
  const t = [yuqori(sh, meniki, u - 1), tugishgan(sh, meniki, uniki)];
  return { zanjir: d > 1 ? [...t, pastki(sh, b, d - 1)] : t, ajdod, izoh: tomon };
}
/** Hamma qon-qarindoshlik yoʻllari, eng yaqinidan boshlab. Ikki tomondan qarindosh boʻlsa ikkalasi ham chiqadi. */
function qonlar(sh, a, b) {
  if (a === b) return [];
  const A = ajdodlar(sh, a), B = ajdodlar(sh, b), q = [], korgan = new Set();
  for (const [id, x] of A) {
    const y = B.get(id); if (!y) continue;
    const mx = x.yol[x.n - 1], my = y.yol[y.n - 1];
    if (x.n && y.n && mx === my) continue; // bundan yaqinroq umumiy ajdod bor
    const r = zanjirTuz(sh, a, b, id, x, y), kalit = x.n && y.n ? `${mx}|${my}` : r.zanjir.join('|');
    if (korgan.has(kalit)) continue; korgan.add(kalit);
    q.push({ ...r, uzoq: x.n + y.n });
  }
  q.sort((m, n) => m.uzoq - n.uzoq);
  const nom = new Set(); return q.filter((r) => { const k = r.zanjir.join('|'); return !nom.has(k) && nom.add(k); });
}
const qon = (sh, a, b) => qonlar(sh, a, b)[0] || null;
const JUFT = 'turmush oʻrtoq';
export function qarindosh(sh, a, b) {
  if (a === b || !sh.odamlar[a] || !sh.odamlar[b]) return null;
  const aj = juftlar(sh, a), bj = juftlar(sh, b);
  const hammasi = qonlar(sh, a, b), er = ayol(sh, b) ? 'xotini' : 'eri';
  if (aj.includes(b)) return { zanjir: [JUFT], izoh: er, yana: hammasi }; // amakivachchaga uylangan boʻlishi ham mumkin
  if (hammasi.length) return { ...hammasi[0], yana: hammasi.slice(1) };
  // b — qarindoshimning turmush oʻrtogʻi
  for (const x of bj) {
    const r = qon(sh, a, x); if (!r) continue;
    const z = r.zanjir, t = z[0];
    if (z.length === 1) {
      if (t === 'oʻgʻil' || t === 'nabira' && ayol(sh, b)) return { zanjir: [t === 'nabira' ? 'nabira kelin' : 'kelin'], ajdod: r.ajdod };
      if (t === 'qiz') return { zanjir: ['kuyov'], ajdod: r.ajdod };
      if (t === 'aka') return { zanjir: ['yanga'], ajdod: r.ajdod };
      if (t === 'uka') return { zanjir: ['kelin'], ajdod: r.ajdod };
      if (t === 'opa') return { zanjir: ['pochcha'], ajdod: r.ajdod };
      if (t === 'singil') return { zanjir: ['kuyov'], ajdod: r.ajdod };
    }
    return { zanjir: [...z, JUFT], ajdod: r.ajdod };
  }
  // b — turmush oʻrtogʻimning qarindoshi
  for (const x of aj) {
    const r = qon(sh, x, b); if (!r) continue;
    const z = r.zanjir, t = z[0], m = { ota: 'qaynota', ona: 'qaynona', aka: 'qaynogʻa', uka: 'qayni', opa: 'qaynopa', singil: 'qaynsingil' }[t];
    return { zanjir: z.length === 1 && m ? [m] : [JUFT, ...z], ajdod: r.ajdod };
  }
  // quda, boja, ovsin
  for (const f of sh.tartib) {
    const o = sh.odamlar[f]; if (o.ota !== a && o.ona !== a) continue;
    for (const j of juftlar(sh, f)) { const k = sh.odamlar[j]; if (k.ota === b || k.ona === b) return { zanjir: ['quda'] }; }
  }
  for (const x of aj) for (const y of bj) {
    const r = qon(sh, x, y); if (r?.zanjir.length !== 1) continue;
    if (/^(opa|singil)/.test(r.zanjir[0]) && !ayol(sh, a)) return { zanjir: ['boja'] };
    if (/^(aka|uka)/.test(r.zanjir[0]) && ayol(sh, a)) return { zanjir: ['ovsin'] };
    return { zanjir: [JUFT, r.zanjir[0], JUFT] };
  }
  return null;
}

/* ---------- egalik qoʻshimchalari ---------- */
const MAXSUS = { 'oʻgʻil': 'oʻgʻl', singil: 'singl', [JUFT]: 'turmush oʻrtogʻ' };
/** shaxs: 'u' — bobosi, 'siz' — bobongiz */
export function egalik(t, shaxs = 'u') {
  if (t.includes(' yoki ')) return t.split(' yoki ').map((x) => egalik(x, shaxs)).join(' yoki ');
  const q = / \(boʻla\)$/.exec(t); if (q) return `${egalik(t.slice(0, q.index), shaxs)}${q[0]}`;
  const s = MAXSUS[t] || t, unli = /[aeiou]ʻ?$/.test(s) && !/gʻ$/.test(s);
  return s + (shaxs === 'siz' ? (unli ? 'ngiz' : 'ingiz') : unli ? 'si' : 'i');
}
/** ['bobo','aka'] -> "bobongizning akasi" yoki "bobosining akasi" */
export const zanjirMatn = (z, shaxs = 'u') => z.map((t, i) => egalik(t, i ? 'u' : shaxs) + (i < z.length - 1 ? 'ning' : '')).join(' ');
/** Bitta soʻzli boʻlsa "amaki", zanjir boʻlsa "bobosining akasi". */
export const nomi = (z, shaxs = 'u') => (z.length === 1 ? z[0] : zanjirMatn(z, shaxs));
