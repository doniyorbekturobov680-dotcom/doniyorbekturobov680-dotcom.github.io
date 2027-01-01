/* Kim kimga kim? Ikki odam orasidagi qarindoshlikni oʻzbekcha atama bilan topadi.
 *   qarindosh(sh, a, b) -> b odam a ga kim boʻladi: { zanjir: ['bobo', 'aka'], ajdod: id }  yoki null
 *   ['amaki'] — amakisi, ['bobo', 'aka'] — bobosining akasi. Tartib va yoshi nomaʼlum boʻlsa "aka yoki uka". */
import { juftlar } from './model.js';

const yil = (o) => { const m = /\d{3,4}/.exec(o?.t || ''); return m ? +m[0] : 0; };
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
const PASTKI = ['', '', 'nabira', 'evara', 'chevara', 'duvara'];
const pastki = (sh, id, n) => (n === 1 ? (ayol(sh, id) ? 'qiz' : 'oʻgʻil') : PASTKI[n] || `${n}-avlod nasl`);
/** b odam a ning tugʻishgani: yoshiga qarab aka, uka, opa, singil. */
function tugishgan(sh, a, b) {
  const x = yil(sh.odamlar[a]), y = yil(sh.odamlar[b]), farq = x && y ? y - x : 0;
  if (ayol(sh, b)) return farq < 0 ? 'opa' : farq > 0 ? 'singil' : 'opa yoki singil';
  return farq < 0 ? 'aka' : farq > 0 ? 'uka' : 'aka yoki uka';
}
function qon(sh, a, b) {
  if (a === b) return null;
  const A = ajdodlar(sh, a), B = ajdodlar(sh, b);
  let eng = null;
  for (const [id, x] of A) { const y = B.get(id); if (y && (!eng || x.n + y.n < eng.x.n + eng.y.n)) eng = { id, x, y }; }
  if (!eng) return null;
  const { x, y, id } = eng, u = x.n, d = y.n, ajdod = id;
  if (!d) return { zanjir: [yuqori(sh, b, u)], ajdod };
  if (!u) return { zanjir: [pastki(sh, b, d)], ajdod };
  const meniki = x.yol[u - 1], uniki = y.yol[d - 1]; // umumiy ajdodning ikki farzandi
  if (u === 1) {
    if (d === 1) return { zanjir: [tugishgan(sh, a, b)], ajdod };
    return { zanjir: d === 2 ? ['jiyan'] : [tugishgan(sh, a, uniki), pastki(sh, b, d - 1)], ajdod };
  }
  if (u === 2) {
    const k = ayol(sh, meniki) ? (ayol(sh, uniki) ? 'xola' : 'togʻa') : ayol(sh, uniki) ? 'amma' : 'amaki';
    if (d === 1) return { zanjir: [k], ajdod };
    return { zanjir: d === 2 ? [k === 'xola' ? 'xolavachcha (boʻla)' : `${k}vachcha`] : [k, pastki(sh, b, d - 1)], ajdod };
  }
  const t = [yuqori(sh, meniki, u - 1), tugishgan(sh, meniki, uniki)];
  return { zanjir: d > 1 ? [...t, pastki(sh, b, d - 1)] : t, ajdod };
}
const JUFT = 'turmush oʻrtoq';
export function qarindosh(sh, a, b) {
  if (a === b || !sh.odamlar[a] || !sh.odamlar[b]) return null;
  const aj = juftlar(sh, a), bj = juftlar(sh, b);
  if (aj.includes(b)) return { zanjir: [JUFT] };
  const q = qon(sh, a, b);
  if (q) return q;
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
