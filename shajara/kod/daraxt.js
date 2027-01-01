/* Shajara quruvchi: daraxt, yetti ota, tahrirlash va ulashish. */
import * as M from './model.js';
import { joylash, svgChiz, medalyonSvg as medSvg, siluet, YORUG, TUN } from './chizma.js';
import * as O from './ombor.js';
import * as S from './server.js';
import { NAMUNALAR, namunaOl } from './namunalar.js';
import { qarindosh, zanjirMatn } from './qarindosh.js';
import { jinsTop, odamlarniOqi, keyingiSavol, izKalit } from './yozish.js';
import { ILOVA, manzilAsosi, shuSahifa, ulashaOladi, ulash, ilovaniUla, yangiVersiya, oflayn } from './ilova.js';

const A = (x) => alifbo.yoz(x);
const $ = (s) => document.querySelector(s);
const kam = matchMedia('(prefers-reduced-motion: reduce)');
const telefon = matchMedia('(max-width: 760px)');
const rang = () => (document.documentElement.classList.contains('tun') ? TUN : YORUG);
const medalyonSvg = (o, a) => medSvg(o, { ...a, rang: rang() });

/** h('button.tugma', {onclick}, 'matn') */
function h(teg, a, ...bola) {
  const [nom, ...kl] = teg.split('.');
  const e = document.createElement(nom);
  if (kl.length) e.className = kl.join(' ');
  if (a && (typeof a !== 'object' || a instanceof Node || Array.isArray(a))) { bola.unshift(a); a = null; }
  for (const [k, v] of Object.entries(a || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...bola.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}

/* ---------- holat ---------- */
const st = { sh: null, tahrir: false, korinish: 'daraxt', ildiz: '', tanlangan: '', yetti: '', tomon: 'ota', yigiq: new Set(), orqaga: [], jl: null, manba: '', siz: '', otkaz: 0 };
const gaplar = { ega: (ism) => `${ism}ning` };
const ismi = (id) => A(st.sh.odamlar[id]?.ism) || 'Ismi nomaʼlum';

/* Shu qurilmaning oʻzida turadigan kichik yozuvlar: kim ekaningiz, oʻtkazib yuborilgan savollar, zaxira. */
const esla = (nom) => { try { return JSON.parse(localStorage.getItem(`shajara-${nom}`) || '{}'); } catch { return {}; } };
const yodla = (nom, v) => { try { const x = esla(nom); x[shKalit()] = v; localStorage.setItem(`shajara-${nom}`, JSON.stringify(x)); } catch { /* yopiq rejim */ } };
const shKalit = () => st.sh.server?.id || (st.manba === 'mahalliy' ? st.sh.id : location.hash.slice(0, 48));
/** Ekranga qarab turgan odam kim? Havola orqali kirgan kishi «Bu men» deb oʻzini belgilaydi. */
const siz = () => (st.sh.odamlar[st.siz] ? st.siz : st.tahrir && !st.sh.server?.hamkor ? st.sh.men : '');
const boshHarf = (x) => x[0].toUpperCase() + x.slice(1);
/** "Amakingiz", "Bobongizning akasi" */
function sizgaKim(id) {
  const m = siz(); if (!m) return '';
  if (m === id) return 'Siz';
  const q = qarindosh(st.sh, m, id);
  return q ? boshHarf(zanjirMatn(q.zanjir, 'siz')) : '';
}

let xabarVaqti; const xabarE = $('#xabar');
function xabar(matn, tugma, f) {
  const x = xabarE, joy = $('#oyna').open ? $('#oyna') : document.body; // oyna ochiq boʻlsa, xabar uning ustida chiqadi
  if (x.parentNode !== joy) joy.append(x);
  x.replaceChildren(h('span', matn), tugma ? h('button', { type: 'button', onclick: () => { x.classList.remove('ochiq'); f(); } }, tugma) : '');
  x.classList.add('ochiq');
  clearTimeout(xabarVaqti); xabarVaqti = setTimeout(() => x.classList.remove('ochiq'), tugma ? 7000 : 3200);
}
const xatoKorsat = (e) => { console.error(e); xabar(e.message || 'Kutilmagan xato yuz berdi.'); };

/* ---------- saqlash ---------- */
let saqlashVaqti, serverVaqti;
function ozgar({ chiz = true } = {}) {
  clearTimeout(saqlashVaqti);
  $('#holat').textContent = 'Saqlanmoqda…';
  saqlashVaqti = setTimeout(async () => {
    await O.saqla(st.sh);
    $('#holat').textContent = O.vaqtincha ? 'Vaqtincha: nusxasini yuklab oling' : 'Shu qurilmada saqlandi';
  }, 250);
  if (st.sh.server?.A) { clearTimeout(serverVaqti); serverVaqti = setTimeout(havolaniYangila, 3500); }
  if (chiz) chizHammasi();
}
const orqagaTugma = () => { $('#orqaga').hidden = !st.tahrir || !st.orqaga.length; };
function belgila() { st.orqaga.push(M.nusxa(st.sh)); if (st.orqaga.length > 60) st.orqaga.shift(); orqagaTugma(); }
function qaytar() {
  const n = st.orqaga.pop();
  if (!n) return xabar('Qaytariladigan oʻzgarish yoʻq');
  n.server = st.sh.server; st.sh = n; orqagaTugma();
  if (!n.odamlar[st.tanlangan]) yopPanel(); else panelChiz();
  ozgar(); xabar('Qaytarildi');
}
async function havolaniYangila(opt) {
  const sh = st.sh;
  try { sh.server = await S.yangila(sh, sh.server, opt); await O.saqla(sh); if (st.sh === sh) $('#holat').textContent = 'Havolada ham yangilandi'; } catch (e) {
    if (e.kod !== 409) return xatoKorsat(e);
    oynaOch('Boshqa admin yangilagan', h('p', 'Siz tahrirlayotganda bu shajarani boshqa odam ham oʻzgartirgan. Qaysi nusxa qolsin?'),
      h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: async () => { oynaYop(); await yoL(`#t=${sh.server.id}.${sh.server.A}`); } }, 'Yangisini ochish'),
        h('button.tugma', { type: 'button', onclick: () => { oynaYop(); havolaniYangila({ majbur: true }); } }, 'Meniki qolsin')));
  }
}

/* ---------- koʻrinish (surish, kattalashtirish) ---------- */
const kor = { x: 0, y: 0, k: 1 };
const svg = $('#chizma'), qatlam = $('#qatlam');
let raf;
const qoy = () => qatlam.setAttribute('transform', `translate(${kor.x} ${kor.y}) scale(${kor.k})`);
function bor(x, y, k, tez) {
  cancelAnimationFrame(raf);
  if (tez || kam.matches) { Object.assign(kor, { x, y, k }); return qoy(); }
  const a = { ...kor }, t0 = performance.now();
  const q = (t) => { const p = Math.min(1, (t - t0) / 380), e = 1 - (1 - p) ** 3; kor.x = a.x + (x - a.x) * e; kor.y = a.y + (y - a.y) * e; kor.k = a.k + (k - a.k) * e; qoy(); if (p < 1) raf = requestAnimationFrame(q); };
  raf = requestAnimationFrame(q);
}
/** Panel yopmagan boʻsh joy. */
function bosh() {
  const r = svg.getBoundingClientRect(), p = $('#panel');
  const o = { w: r.width, h: r.height, ust: Math.max(0, $('#tepa-xabar').offsetHeight - 2) };
  if (!p.hidden) { const q = p.getBoundingClientRect(); if (telefon.matches) o.h = Math.max(140, q.top - r.top); else o.w = Math.max(200, q.left - r.left); }
  return o;
}
function hammasiga(tez) {
  const b = bosh(), j = st.jl, chet = 34;
  const k = Math.min(1.15, (b.w - chet * 2) / j.kenglik, (b.h - b.ust - chet * 2) / j.balandlik);
  bor(b.w / 2 - (j.x0 + j.kenglik / 2) * k, b.ust + chet + Math.max(0, (b.h - b.ust - chet * 2 - j.balandlik * k) / 2), k, tez);
}
/** Ekranga sigʻmaydigan keng daraxt: oʻz nasab yoʻlingiz ochiq qoladi, yon shoxlar yigʻiladi (+son bosilsa ochiladi). */
function ixcham() {
  const sh = st.sh, yol = new Set(), yur = (id) => { if (!id || yol.has(id)) return; yol.add(id); yur(sh.odamlar[id].ota); yur(sh.odamlar[id].ona); };
  yur(sh.men || sh.tartib[0]);
  st.yigiq = new Set(sh.tartib.filter((x) => !yol.has(x) && M.farzandlar(sh, x).length));
  daraxtChiz();
}
/** Boshlanish: sigʻsa hammasi, sigʻmasa oʻqiladigan oʻlchamda ildizdan. */
function boshiga(tez) {
  const b = bosh(), j = st.jl;
  if (!st.yigiq.size && !st.ochiq && (b.w - 68) / j.kenglik < (telefon.matches ? 0.4 : 0.6)) { ixcham(); return boshiga(tez); }
  const k = Math.min((b.w - 68) / j.kenglik, (b.h - b.ust - 68) / j.balandlik);
  if (k > 0.68) return hammasiga(tez);
  bor(b.w / 2 - j.ildiz.x * 0.76, b.ust + 30, 0.76, tez);
}
function odamga(id, { majbur = false } = {}) {
  const t = st.jl?.xarita.get(id); if (!t) return;
  const b = bosh(), x = t.x * kor.k + kor.x, y = t.y * kor.k + kor.y, c = 70;
  if (!majbur && x > c && x < b.w - c && y > 60 && y < b.h - 100) return;
  const k = Math.max(kor.k, 0.6);
  bor(b.w / 2 - t.x * k, b.h * 0.42 - t.y * k, k);
}
function zum(kf, cx, cy) {
  const b = bosh(); cx ??= b.w / 2; cy ??= b.h / 2;
  const k = Math.min(2.6, Math.max(0.06, kor.k * kf)), r = k / kor.k;
  return [cx - (cx - kor.x) * r, cy - (cy - kor.y) * r, k];
}
const barmoq = new Map(); let bosildi = null;
svg.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  cancelAnimationFrame(raf);
  barmoq.set(e.pointerId, [e.clientX, e.clientY]);
  if (barmoq.size === 1) bosildi = { t: e.target, x: e.clientX, y: e.clientY, surildi: false }; else if (bosildi) bosildi.surildi = true;
  svg.setPointerCapture(e.pointerId);
});
svg.addEventListener('pointermove', (e) => {
  const a = barmoq.get(e.pointerId); if (!a) return;
  const b = [e.clientX, e.clientY];
  if (barmoq.size === 1) {
    if (!bosildi.surildi && Math.hypot(b[0] - bosildi.x, b[1] - bosildi.y) < 7) return;
    if (!bosildi.surildi) { bosildi.surildi = true; svg.classList.add('ushlandi'); }
    kor.x += b[0] - a[0]; kor.y += b[1] - a[1];
  } else if (barmoq.size === 2) {
    const c = [...barmoq].find(([i]) => i !== e.pointerId)[1], r = svg.getBoundingClientRect();
    const d0 = Math.hypot(a[0] - c[0], a[1] - c[1]), d1 = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const [x, y, k] = zum(d1 / (d0 || 1), (b[0] + c[0]) / 2 - r.left, (b[1] + c[1]) / 2 - r.top);
    Object.assign(kor, { x: x + (b[0] - a[0]) / 2, y: y + (b[1] - a[1]) / 2, k });
  }
  barmoq.set(e.pointerId, b); qoy();
});
const qoyib = (e) => {
  if (!barmoq.delete(e.pointerId)) return;
  svg.classList.remove('ushlandi');
  if (!barmoq.size && bosildi) { const b = bosildi; bosildi = null; if (!b.surildi && e.type === 'pointerup') tegildi(b.t); }
};
svg.addEventListener('pointerup', qoyib); svg.addEventListener('pointercancel', qoyib);
svg.addEventListener('wheel', (e) => {
  e.preventDefault(); cancelAnimationFrame(raf);
  const r = svg.getBoundingClientRect();
  if (e.ctrlKey || !e.deltaX) { const [x, y, k] = zum(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top); Object.assign(kor, { x, y, k }); } else { kor.x -= e.deltaX; kor.y -= e.deltaY; }
  qoy();
}, { passive: false });
function tegildi(t) {
  const y = t.closest?.('[data-yig]');
  if (y) { const id = y.dataset.yig; st.yigiq.has(id) ? st.yigiq.delete(id) : st.yigiq.add(id); daraxtChiz(); return odamga(id); }
  const j = t.closest?.('[data-juft]'), o = t.closest?.('[data-id]');
  if (j) tanla(j.dataset.juft); else if (o) tanla(o.dataset.id); else yopPanel();
}
qatlam.addEventListener('keydown', (e) => {
  const g = e.target.closest('[data-id],[data-yig]'); if (!g) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return tegildi(g); }
  const t = st.jl.xarita.get(g.dataset.id); if (!t) return;
  const ota = st.jl.tugun.find((x) => x.f.includes(t)), i = ota?.f.indexOf(t);
  const b = { ArrowUp: ota, ArrowDown: t.f[0], ArrowLeft: ota?.f[i - 1], ArrowRight: ota?.f[i + 1] }[e.key];
  if (b) { e.preventDefault(); qatlam.querySelector(`[data-id="${CSS.escape(b.id)}"]`)?.focus({ preventScroll: true }); odamga(b.id); }
});

/* ---------- chizish ---------- */
function daraxtChiz() {
  if (!st.sh.odamlar[st.ildiz]) st.ildiz = M.engTepa(st.sh, st.sh.men || st.sh.tartib[0]);
  st.jl = joylash(st.sh, st.ildiz, { yigiq: st.yigiq });
  const fok = document.activeElement?.closest?.('#qatlam [data-id]')?.dataset.id;
  svgChiz(qatlam, st.jl, { men: siz() || st.sh.men, tanlangan: st.tanlangan, rang: rang(), yozuv: (o) => [ismi(o.id), sizgaKim(o.id), M.yillar(o)].filter(Boolean).join(', ') });
  if (fok) qatlam.querySelector(`[data-id="${CSS.escape(fok)}"]`)?.focus({ preventScroll: true });
  const tx = $('#tepa-xabar'), toliq = M.engTepa(st.sh, st.ildiz);
  tx.replaceChildren();
  if (st.manba === 'namuna') tx.append(h('div.koruvchi', h('span', 'Namuna shajara. Insonni bosing: u haqda oʻqiysiz.'), h('button', { type: 'button', onclick: nusxaOl }, 'Oʻzimnikini boshlash')));
  else if (!st.tahrir) tx.append(siz() ? h('div.koruvchi', h('span', `Siz: ${ismi(siz())}. Insonni bosing, u sizga kim boʻlishi chiqadi.`), h('button', { type: 'button', onclick: nusxaOl }, 'Nusxa olib davom ettirish'))
    : h('div.koruvchi', h('span', 'Oʻzingizni toping: kim sizga kim boʻlishini aytamiz.'), h('button', { type: 'button', onclick: () => odamlarOyna({ sarlavha: 'Siz kimsiz?', f: buMen }) }, 'Men kimman?')));
  else { const k = yordamKarta(); if (k) tx.append(k); }
  if (st.yigiq.size > 1) tx.append(h('button.chip', { type: 'button', onclick: () => { st.yigiq = new Set(); st.ochiq = true; daraxtChiz(); hammasiga(); } }, 'Hamma shoxlarni ochish'));
  if (toliq !== st.ildiz) tx.append(h('button.chip', { type: 'button', onclick: () => { st.ildiz = toliq; daraxtChiz(); boshiga(); } }, `↑ ${ismi(toliq)}gacha koʻrsatish`));
}
function chizHammasi() {
  $('#nom').textContent = A(st.sh.nom) || 'Nomsiz shajara'; orqagaTugma();
  document.title = `${A(st.sh.nom) || 'Shajara'} · talaba.me`;
  if (st.korinish === 'daraxt') daraxtChiz(); else yettiChiz();
}
/** Daraxt ustidagi bitta yoʻl-yoʻriq: zaxira eslatmasi yoki shajarani toʻldiradigan keyingi savol. */
function yordamKarta() {
  const sh = st.sh, n = sh.tartib.length, x = (gap, f) => h('button.yop', { type: 'button', 'aria-label': gap, title: gap, onclick: f }, '×');
  if (!sh.server && n - (esla('zaxira')[shKalit()] || 0) >= 12) return h('div.yordam', h('b', `${n} kishi yozildi. Telefon yoʻqolsa ham shajara qolsin.`), x('Keyinroq', () => { yodla('zaxira', n); daraxtChiz(); }), h('div', h('button.tugma.asosiy', { type: 'button', onclick: ulashOyna }, 'Zaxira olish')));
  if (st.otkaz > 2) return null;
  const kim = siz() || sh.men || sh.tartib[0], otkazilgan = new Set(esla('otkaz')[shKalit()] || []), s = keyingiSavol(sh, kim, otkazilgan);
  if (!s) return null;
  return h('div.yordam', h('b', savolMatni(s)), x('Oʻtkazib yuborish', () => { yodla('otkaz', [...otkazilgan, s.kalit]); st.otkaz++; daraxtChiz(); }),
    h('div', h('button.tugma.asosiy', { type: 'button', onclick: () => { tanla(s.id); panelRejim = { tur: s.tur }; panelChiz(); } }, 'Yozish'), h('button.tugma', { type: 'button', onclick: () => sora(s.id, s.tur) }, 'Kattalardan soʻrash')));
}
const savolMatni = ({ id, tur }) => `${id === siz() ? 'Sizning' : gaplar.ega(ismi(id))} ${{ ota: id === siz() ? 'otangiz kim?' : 'otasi kim?', ona: id === siz() ? 'onangiz kim?' : 'onasi kim?', birodar: id === siz() ? 'aka-uka, opa-singillaringiz bormi?' : 'aka-uka, opa-singillari bormi?', farzand: id === siz() ? 'farzandlaringiz bormi?' : 'farzandlari bormi?' }[tur]}`;
function korinishga(k) {
  xabarE.classList.remove('ochiq');
  st.korinish = k;
  $('#maydon').hidden = k !== 'daraxt'; $('#yetti').hidden = k !== 'yetti';
  document.querySelector('.olcham').hidden = k !== 'daraxt';
  document.querySelectorAll('[data-kor]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kor === k)));
  if (k === 'yetti') { st.yetti = st.tanlangan || st.yetti; yopPanel(); }
  chizHammasi();
  if (k === 'daraxt') { if (st.tanlangan) odamga(st.tanlangan, { majbur: true }); else boshiga(true); } else $('#yetti').scrollTop = 0;
}

/* ---------- yetti ota ---------- */
const DARAJA = ['Oʻzi', 'Ota', 'Bobo', 'Katta bobo', '4-ota', '5-ota', '6-ota', '7-ota'];
function yettiChiz() {
  const sh = st.sh, kim = sh.odamlar[st.yetti] ? st.yetti : sh.men || sh.tartib[sh.tartib.length - 1];
  st.yetti = kim;
  const q = M.yettiOta(sh, kim, st.tomon), bormi = q.slice(1).filter(Boolean).length;
  const birinchiBosh = q.findIndex((x) => !x);
  const tanlov = h('select', { id: 'yetti-kim', onchange: (e) => { st.yetti = e.target.value; yettiChiz(); } }, [...sh.tartib].sort((a, b) => ismi(a).localeCompare(ismi(b))).map((x) => h('option', { value: x, selected: x === kim }, ismi(x))));
  const royxat = h('ol.zanjir', q.map((id, i) => {
    const o = sh.odamlar[id], daraja = i === 1 && st.tomon === 'ona' ? 'Ona' : i === 2 && st.tomon === 'ona' ? 'Onaning otasi' : DARAJA[i];
    if (o) return h('li', h('button.halqa', { type: 'button', onclick: () => tanla(id) }, medalyonSvg(o, { olcham: 84, men: id === (siz() || sh.men) }), h('span', h('small', daraja), h('b', ismi(id)), h('i', [M.yillar(o), A(o.joy)].filter(Boolean).join(' · ')))));
    const bosh = h('span.boshHalqa', { 'aria-hidden': 'true' }, String(i));
    if (i !== birinchiBosh || !st.tahrir) return h('li.yoq', h('div.halqa', bosh, h('span', h('small', daraja), h('b', 'hali yozilmagan'))));
    const oldin = q[i - 1], onami = i === 1 && st.tomon === 'ona';
    const inp = h('input', { type: 'text', maxlength: M.CHEK.ism, 'aria-label': `${daraja} ismi`, placeholder: 'Ismi', autocomplete: 'off', enterkeyhint: 'done' });
    return h('li.yoq.navbat', h('div.halqa', bosh, h('span', h('small', daraja), h('label', `${gaplar.ega(ismi(oldin))} ${onami ? 'onasi' : 'otasi'} kim boʻlgan?`),
      h('form', { onsubmit: (e) => { e.preventDefault(); const ism = inp.value.trim(); if (!ism) return inp.focus(); belgila(); M.otaOnaQosh(sh, oldin, onami ? 'ona' : 'ota', { ism }); st.ildiz = M.engTepa(sh, st.ildiz); ozgar(); $('#yetti .navbat input')?.focus(); } }, inp, h('button.tugma.asosiy', 'Yozish')),
      h('button.soz', { type: 'button', onclick: () => sora(oldin, onami ? 'ona' : 'ota') }, 'Kattalardan soʻrash'))));
  }));
  $('#yetti').replaceChildren(h('div.yetti-ich', h('header', h('h1', bormi === 7 ? 'Yetti ota toʻliq' : `Yettidan ${bormi} tasi maʼlum`),
    h('p', !st.tahrir ? 'Ismni bosing: u haqda oʻqiysiz.' : bormi === 7 ? 'Endi aka-uka, amaki va ammalarni ham daraxtga qoʻshsangiz, qarindoshlik toʻliq koʻrinadi.' : 'Oʻzingizdan boshlab bittalab yozing. Bilmaganingizni yoshi katta qarindoshingizdan soʻrang.'),
    h('div.yetti-tanlov', h('label', { for: 'yetti-kim' }, 'Kimning otalari'), tanlov, h('div.tanla', { role: 'group', 'aria-label': 'Tomon' }, [['ota', 'Ota tomon'], ['ona', 'Ona tomon']].map(([k, s]) => h('button', { type: 'button', 'aria-pressed': String(st.tomon === k), onclick: () => { st.tomon = k; yettiChiz(); } }, s))))), royxat));
}
async function sora(kim, tur) {
  const ega = gaplar.ega(ismi(kim));
  const savol = { ota: `${ega} otasining ismi nima boʻlgan? Bilsangiz, tugʻilgan yili va qayerdan boʻlganini ham yozib yuboring.`, ona: `${ega} onasining ismi nima boʻlgan? Bilsangiz, tugʻilgan yili va qayerdan boʻlganini ham yozib yuboring.`,
    birodar: `${ega} aka-uka va opa-singillari kimlar boʻlgan? Har birini alohida qatorga, kattasidan boshlab yozib yuboring. Masalan: Ali 1950`, farzand: `${ega} farzandlari kimlar? Har birini alohida qatorga, kattasidan boshlab yozib yuboring. Masalan: Ali 1975` }[tur];
  const matn = A(`Assalomu alaykum! Oilamiz shajarasini yozyapman. ${savol}`);
  if (await ulash({ text: matn }) === 'yoq') await nusxaMatn(matn, 'Savol matni nusxalandi. Qarindoshingizga yuboring.');
}
async function nusxaMatn(m, gap) {
  try { await navigator.clipboard.writeText(m); } catch { const t = h('textarea', { value: m }); ($('#oyna').open ? $('#oyna') : document.body).append(t); t.select(); document.execCommand('copy'); t.remove(); }
  xabar(gap);
}

/* ---------- panel ---------- */
let panelRejim = null; // null yoki {tur:'farzand'|'juft'|'ota'|'ona'|'birodar'}
function tanla(id) {
  st.tanlangan = id; panelRejim = null;
  $('#panel').hidden = false; document.body.classList.add('panelda'); panelChiz();
  if (st.korinish === 'daraxt') { daraxtChiz(); odamga(id); }
}
function yopPanel() {
  if ($('#panel').hidden) return;
  $('#panel').hidden = true; document.body.classList.remove('panelda'); $('#panel').classList.remove('baland'); st.tanlangan = ''; panelRejim = null;
  if (st.korinish === 'daraxt' && st.sh) daraxtChiz();
}
function kimligi(o) {
  const sh = st.sh, a = sh.odamlar[o.ota] || sh.odamlar[o.ona];
  if (a) return `${gaplar.ega(ismi(a.id))} ${o.j === 'a' ? 'qizi' : 'oʻgʻli'}`;
  const j = M.juftlar(sh, o.id)[0];
  return j ? `${gaplar.ega(ismi(j))} turmush oʻrtogʻi` : 'Shajaraning eng yuqori ajdodi';
}
function panelChiz() {
  const p = $('#panel'), sh = st.sh, o = sh.odamlar[st.tanlangan];
  if (!o) return yopPanel();
  const boshi = h('div.p-bosh', { onpointerdown: sudra }, medalyonSvg(o, { olcham: 64, men: o.id === (siz() || sh.men) }), h('div', h('h2', panelRejim ? { farzand: 'Farzand qoʻshish', juft: 'Turmush oʻrtogʻini qoʻshish', ota: 'Otasini qoʻshish', ona: 'Onasini qoʻshish', birodar: 'Aka-uka, opa-singil qoʻshish' }[panelRejim.tur] : ismi(o.id)), h('p', panelRejim ? `${gaplar.ega(ismi(o.id))} ${{ farzand: 'oʻgʻli yoki qizi', juft: 'turmush oʻrtogʻi', ota: 'otasi', ona: 'onasi', birodar: 'tugʻishgani' }[panelRejim.tur]}` : sizgaKim(o.id) ? [h('b.kimga', sizgaKim(o.id)), ` · ${kimligi(o)}`] : kimligi(o))), h('button.yop', { type: 'button', 'aria-label': 'Yopish', onclick: yopPanel }, '×'));
  if (!st.tahrir) p.replaceChildren(boshi, korPanel(o)); else if (panelRejim) p.replaceChildren(boshi, qoshPanel(o)); else p.replaceChildren(boshi, tahrirPanel(o));
  p.scrollTop = 0;
}
/** Telefonda panelni sarlavhasidan ushlab pastga tortsa yopiladi, yuqoriga tortsa kattalashadi. */
function sudra(e) {
  if (!telefon.matches || e.target.closest('button')) return;
  const p = $('#panel'), y0 = e.clientY; let d = 0;
  const yur = (x) => { d = x.clientY - y0; p.style.transition = 'none'; p.style.transform = `translateY(${Math.max(0, d)}px)`; };
  const qoy = () => { removeEventListener('pointermove', yur); p.style.transition = p.style.transform = ''; if (d > 80) { if (p.classList.contains('baland')) p.classList.remove('baland'); else yopPanel(); } else if (d < -40) p.classList.add('baland'); };
  addEventListener('pointermove', yur); addEventListener('pointerup', qoy, { once: true }); addEventListener('pointercancel', qoy, { once: true });
}
function qarindoshlar(o) {
  const sh = st.sh, qator = (nom, idlar) => idlar.length ? [h('dt', nom), h('dd', idlar.map((x) => h('button.odamcha', { type: 'button', onclick: () => tanla(x) }, ismi(x))))] : [];
  const f = M.farzandlar(sh, o.id);
  const q = [...qator('Otasi', [o.ota].filter(Boolean)), ...qator('Onasi', [o.ona].filter(Boolean)), ...qator('Turmush oʻrtogʻi', M.juftlar(sh, o.id)), ...qator(f.length > 1 ? `Farzandlari (${f.length})` : 'Farzandi', f)];
  return q.length ? h('dl.qarindosh', q) : null;
}
const koruvTugma = (o) => h('div.qator.kichik', h('button.soz', { type: 'button', onclick: () => { st.yetti = o.id; korinishga('yetti'); } }, 'Yetti otasi'), st.sh.tartib.length > 2 ? h('button.soz', { type: 'button', onclick: () => kimOyna(o.id) }, 'Kimga kim boʻladi?') : null,
  M.farzandlar(st.sh, o.id).length || o.ota || o.ona ? h('button.soz', { type: 'button', onclick: () => { st.ildiz = M.farzandlar(st.sh, o.id).length && st.jl?.xarita.has(o.id) ? o.id : M.engTepa(st.sh, o.id); if (st.korinish !== 'daraxt') korinishga('daraxt'); else { daraxtChiz(); boshiga(); } } }, st.jl?.xarita.has(o.id) ? 'Faqat shu kishining avlodi' : 'Uning oʻz shajarasi') : null);
function korPanel(o) {
  const mal = [M.yillar(o), A(o.joy)].filter(Boolean).join(' · ');
  return h('div.p-ich', mal ? h('p.mal', mal) : null, o.izoh ? h('p.izoh', A(o.izoh)) : null, o.rasm && st.manba === 'namuna' ? h('p.eslatma', 'Portret rassom tasavvuri, sunʼiy intellekt yordamida chizilgan.') : null, qarindoshlar(o), koruvTugma(o), st.manba !== 'namuna' && o.id !== siz() ? h('button.tugma', { type: 'button', onclick: () => buMen(o.id) }, 'Bu men') : null);
}
/** Oʻzini belgilash: tuzuvchi shajaraning oʻzida, boshqalar faqat shu qurilmada. */
function buMen(id) {
  if (st.tahrir && !st.sh.server?.hamkor) { belgila(); st.sh.men = id; st.siz = ''; ozgar(); } else { st.siz = id; yodla('men', id); chizHammasi(); }
  if (!$('#panel').hidden) panelChiz(); else if (st.korinish === 'daraxt') odamga(id, { majbur: true });
}

const QOSH = { farzand: 'Farzand', juft: 'Turmush oʻrtogʻi', ota: 'Otasi', ona: 'Onasi', birodar: 'Aka-uka, opa-singil' };
function jinsTanla(qiymat, f, nomlar = ['Erkak', 'Ayol']) {
  const n = 'j' + Math.random().toString(36).slice(2);
  return h('div.segment', { role: 'radiogroup', 'aria-label': 'Jinsi' }, ['e', 'a'].map((j, i) => h('label', h('input', { type: 'radio', name: n, value: j, checked: qiymat === j, onchange: () => f(j) }), h('span', nomlar[i]))));
}
/** Ism yozilganda jinsini oʻzi belgilaydi. Odam tugmani bir marta bossa, aralashmaydi. */
function jinsQul(inp, seg, f) {
  let qol = false;
  seg.addEventListener('change', () => { qol = true; });
  const yur = () => { if (qol || inp.value.trim().length < 3) return; const j = jinsTop(inp.value); seg.querySelector(`[value=${j}]`).checked = true; f(j); };
  inp.addEventListener('input', yur);
  return { tozala: () => { qol = false; } };
}
/** Bir nechta farzand yoki aka-ukani birdan yozish. Kattalar yuborgan roʻyxatni shu yerga qoʻyish ham mumkin. */
function birdanPanel(o) {
  const sh = st.sh, tur = panelRejim.tur, juft = M.juftlar(sh, o.id), ozgargan = new Map(); let q = [];
  const ikkinchi = tur === 'farzand' && juft.length ? h('select', { id: 'birdan-juft' }, juft.map((x) => h('option', { value: x }, ismi(x))), h('option', { value: '' }, 'Koʻrsatilmagan')) : null;
  const koz = h('div.birdan-koz'), tugma = h('button.tugma.asosiy', { disabled: true }, 'Qoʻshish');
  const chiz = () => {
    q = odamlarniOqi(t.value).slice(0, 60); q.forEach((x) => { if (ozgargan.has(x.ism)) x.j = ozgargan.get(x.ism); });
    koz.replaceChildren(...q.map((x) => h(`button.birdan-q${x.j === 'a' ? '.ayol' : ''}`, { type: 'button', 'aria-label': `${A(x.ism)}, ${x.j === 'a' ? 'qiz' : 'oʻgʻil'}. Almashtirish uchun bosing`, onclick: () => { ozgargan.set(x.ism, x.j === 'a' ? 'e' : 'a'); chiz(); } }, h('b', A(x.ism)), h('span', [x.j === 'a' ? 'qiz' : 'oʻgʻil', M.yillar(x)].filter(Boolean).join(' · ')))));
    tugma.disabled = !q.length; tugma.textContent = q.length ? `${q.length} kishini qoʻshish` : 'Qoʻshish';
  };
  const t = h('textarea', { id: 'birdan-matn', rows: 5, maxlength: 6000, placeholder: A('Ali 1950\nVali 1953–2010\nOygul'), autocomplete: 'off', oninput: chiz });
  queueMicrotask(() => { if (t.isConnected) t.focus({ preventScroll: true }); });
  $('#panel').classList.add('baland');
  return h('form.p-ich', { onsubmit: (e) => {
    e.preventDefault(); if (!q.length) return;
    belgila();
    for (const { ism, j, t: yil, v } of q) { const m = { ism, j, t: yil, v }; if (tur === 'farzand') M.farzandQosh(sh, o.id, m, ikkinchi?.value || ''); else M.birodarQosh(sh, o.id, m); }
    st.yigiq.delete(o.id); $('#panel').classList.remove('baland'); panelRejim = null; ozgar(); tanla(o.id); xabar(`${q.length} kishi qoʻshildi`, 'Qaytarish', qaytar);
  } }, rejimTanla(), h('label.maydoncha', { for: 'birdan-matn' }, h('span', 'Har qatorga bitta ism, kattasidan boshlab. Yilini ham yozsa boʻladi.'), t), koz, q.length ? null : h('p.eslatma', 'Jinsi notoʻgʻri chiqsa, ismning ustiga bosing.'),
  ikkinchi ? h('label.maydoncha', { for: 'birdan-juft' }, h('span', o.j === 'a' ? 'Otasi' : 'Onasi'), ikkinchi) : null,
  h('div.qator.p-amal', tugma, h('button.tugma', { type: 'button', onclick: () => { $('#panel').classList.remove('baland'); panelRejim = null; panelChiz(); } }, 'Bekor')));
}
const rejimTanla = () => h('div.tanla', { role: 'group', 'aria-label': 'Qanday yozasiz' }, [[false, 'Bittalab'], [true, 'Birdan koʻp']].map(([b, s]) => h('button', { type: 'button', 'aria-pressed': String(!!panelRejim.birdan === b), onclick: () => { panelRejim.birdan = b; panelChiz(); } }, s)));
function qoshPanel(o) {
  if (panelRejim.birdan) return birdanPanel(o);
  const sh = st.sh, tur = panelRejim.tur, juft = M.juftlar(sh, o.id);
  let j = tur === 'juft' ? (o.j === 'a' ? 'e' : 'a') : tur === 'ona' ? 'a' : 'e';
  const inp = h('input', { id: 'yangi-ism', type: 'text', maxlength: M.CHEK.ism, placeholder: 'Ismi', autocomplete: 'off', enterkeyhint: 'done' });
  const yil = h('input', { id: 'yangi-yil', type: 'text', maxlength: M.CHEK.yil, placeholder: 'Ixtiyoriy', inputmode: 'numeric', autocomplete: 'off' });
  const ikkinchi = tur === 'farzand' && juft.length ? h('select', { id: 'yangi-juft' }, juft.map((x) => h('option', { value: x }, ismi(x))), h('option', { value: '' }, 'Koʻrsatilmagan')) : null;
  const kop = tur === 'farzand' || tur === 'birodar';
  const seg = kop ? jinsTanla(j, (x) => { j = x; }, tur === 'farzand' ? ['Oʻgʻil', 'Qiz'] : ['Aka-uka', 'Opa-singil']) : null, qul = seg && jinsQul(inp, seg, (x) => { j = x; });
  const f = h('form.p-ich', { onsubmit: (e) => {
    e.preventDefault();
    const ism = inp.value.trim(); if (!ism) return inp.focus();
    belgila();
    const m = { ism, j, t: yil.value.trim() };
    const id = tur === 'farzand' ? M.farzandQosh(sh, o.id, m, ikkinchi?.value || '') : tur === 'juft' ? M.juftQosh(sh, o.id, m) : tur === 'birodar' ? M.birodarQosh(sh, o.id, m) : M.otaOnaQosh(sh, o.id, tur, m);
    st.yigiq.delete(o.id);
    st.ildiz = M.engTepa(sh, st.jl?.xarita.has(o.id) || !st.ildiz ? st.ildiz || id : o.id);
    ozgar(); odamga(st.jl.xarita.has(id) ? id : o.id);
    if (kop) { inp.value = ''; yil.value = ''; qul.tozala(); inp.focus(); xabar(`${ism} qoʻshildi`, 'Qaytarish', qaytar); qoshilgan.append(h('li', A(ism))); } else { tanla(id); xabar(`${ism} qoʻshildi`, 'Qaytarish', qaytar); }
  } }, kop ? rejimTanla() : null,
  h('label.maydoncha', { for: 'yangi-ism' }, h('span', 'Ismi'), inp),
  seg,
  h('label.maydoncha', { for: 'yangi-yil' }, h('span', 'Tugʻilgan yili'), yil),
  ikkinchi ? h('label.maydoncha', { for: 'yangi-juft' }, h('span', o.j === 'a' ? 'Otasi' : 'Onasi'), ikkinchi) : null);
  const qoshilgan = h('ul.qoshilgan');
  f.append(qoshilgan, h('div.qator.p-amal', h('button.tugma.asosiy', 'Qoʻshish'), h('button.tugma', { type: 'button', onclick: () => { panelRejim = null; panelChiz(); } }, kop ? 'Tayyor' : 'Bekor')));
  queueMicrotask(() => { if (inp.isConnected) inp.focus({ preventScroll: true }); });
  return f;
}
function tahrirPanel(o) {
  const sh = st.sh; let belgilandi = false;
  const yoz = (k, v, chiz = true) => { if (!belgilandi) { belgila(); belgilandi = true; } o[k] = v; ozgar({ chiz }); };
  const maydon = (k, nom, a = {}) => h('label.maydoncha', h('span', nom), h('input', { type: 'text', value: A(o[k]), maxlength: M.CHEK[k] || M.CHEK.yil, autocomplete: 'off', ...a, oninput: (e) => { yoz(k, e.target.value); if (k === 'ism') $('#panel h2').textContent = e.target.value || 'Ismi nomaʼlum'; } }));
  const qosh = Object.keys(QOSH).filter((t) => !(t === 'ota' && o.ota) && !(t === 'ona' && o.ona) && !(t === 'birodar' && !o.ota && !o.ona));
  const fayl = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => { const f = e.target.files[0]; if (!f) return; try { const r = await rasmKichrayt(f); yoz('rasm', r); panelChiz(); } catch (x) { xatoKorsat(new Error('Bu rasm ochilmadi. JPG yoki PNG tanlang.')); } } });
  const aka = M.birodarlar(sh, o.id).length;
  return h('div.p-ich',
    h('div.qosh', qosh.map((t) => h('button', { type: 'button', onclick: () => { panelRejim = { tur: t }; panelChiz(); } }, h('i', { 'aria-hidden': 'true' }, '+'), QOSH[t]))),
    maydon('ism', 'Ismi', { placeholder: 'Masalan: Shavkat' }),
    jinsTanla(o.j, (j) => { yoz('j', j); panelChiz(); }),
    h('div.ikki', maydon('t', 'Tugʻilgan yili', { inputmode: 'numeric' }), maydon('v', 'Vafot yili', { inputmode: 'numeric' })),
    h('label.belgi-q', h('input', { type: 'checkbox', checked: !!(o.o || o.v), disabled: !!o.v, onchange: (e) => yoz('o', e.target.checked ? 1 : 0) }), h('span', 'Vafot etgan (yili nomaʼlum boʻlsa ham belgilang)')),
    maydon('joy', 'Yashagan joyi', { placeholder: 'Qishloq, tuman yoki shahar' }),
    h('label.maydoncha', h('span', 'Izoh'), h('textarea', { rows: 3, maxlength: M.CHEK.izoh, placeholder: 'Kasbi, fazilati, oilada aytiladigan bir voqea', oninput: (e) => yoz('izoh', e.target.value, false) }, A(o.izoh))),
    h('div.qator.kichik', h('button.soz', { type: 'button', onclick: () => fayl.click() }, o.rasm ? 'Rasmni almashtirish' : 'Rasm qoʻyish'), o.rasm ? h('button.soz', { type: 'button', onclick: () => { yoz('rasm', ''); panelChiz(); } }, 'Rasmni olib tashlash') : null, fayl),
    qarindoshlar(o), koruvTugma(o),
    h('div.qator.kichik', o.id !== siz() ? h('button.soz', { type: 'button', onclick: () => buMen(o.id) }, 'Bu men') : null,
      aka ? [h('button.soz', { type: 'button', onclick: () => { belgila(); if (M.sur(sh, o.id, -1)) ozgar(); } }, '← Oldinga'), h('button.soz', { type: 'button', onclick: () => { belgila(); if (M.sur(sh, o.id, 1)) ozgar(); } }, 'Keyinga →')] : null,
      h('button.soz.xavf', { type: 'button', onclick: () => ochirOdam(o) }, 'Oʻchirish')));
}
function ochirOdam(o) {
  if (st.sh.tartib.length === 1) return xabar('Shajarada kamida bitta odam qoladi');
  belgila(); M.ochir(st.sh, o.id); yopPanel(); st.ildiz = st.sh.odamlar[st.ildiz] ? st.ildiz : '';
  ozgar(); xabar(`${o.ism || 'Odam'} oʻchirildi`, 'Qaytarish', qaytar);
}
async function rasmKichrayt(f) {
  const b = await createImageBitmap(f), n = 320, k = Math.max(n / b.width, n / b.height);
  const c = h('canvas', { width: n, height: n }), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, n, n);
  // Portretlarda yuz odatda tepa qismda boʻladi
  x.drawImage(b, (n - b.width * k) / 2, Math.min(0, (n - b.height * k) * 0.3), b.width * k, b.height * k);
  return c.toDataURL('image/jpeg', 0.84);
}

/* ---------- oyna ---------- */
const oyna = $('#oyna');
function oynaOch(sarlavha, ...ich) {
  oyna.replaceChildren(h('div.o-bosh', h('h2', sarlavha), h('button.yop', { type: 'button', 'aria-label': 'Yopish', onclick: oynaYop }, '×')), h('div.o-ich', ich));
  if (!oyna.open) oyna.showModal();
}
const oynaYop = () => oyna.close();
oyna.addEventListener('click', (e) => { if (e.target === oyna) oynaYop(); });

/** Pastdagi yulduzcha: avval kimga, keyin kim qoʻshilishini tanlaydi. */
function qoshOyna(kim = st.tanlangan || st.sh.men || st.sh.tartib[0]) {
  const sh = st.sh, o = sh.odamlar[kim];
  const tanlov = h('select', { id: 'qosh-kim', onchange: (e) => qoshOyna(e.target.value) }, [...sh.tartib].sort((a, b) => ismi(a).localeCompare(ismi(b))).map((x) => h('option', { value: x, selected: x === kim }, ismi(x))));
  const turlar = Object.keys(QOSH).filter((t) => !(t === 'ota' && o.ota) && !(t === 'ona' && o.ona) && !(t === 'birodar' && !o.ota && !o.ona));
  const namuna = { ota: 'e', ona: 'a', juft: o.j === 'a' ? 'e' : 'a', farzand: 'e', birodar: 'a' };
  oynaOch('Kimni qoʻshamiz?', h('label.maydoncha', { for: 'qosh-kim' }, h('span', 'Kimning qarindoshi'), tanlov),
    h('div.qosh-tor', turlar.map((t) => h('button', { type: 'button', onclick: () => { oynaYop(); if (st.korinish !== 'daraxt') korinishga('daraxt'); tanla(kim); panelRejim = { tur: t }; panelChiz(); } }, medalyonSvg({ ism: '+', j: namuna[t], rasm: '' }, { olcham: 62 }), h('span', QOSH[t])))));
}

/** Hamma odamlar: qidirish va topish. f berilsa, tanlangan odam oʻshanga uzatiladi. */
function odamlarOyna({ sarlavha = 'Odamlar', f = (id) => { if (st.korinish === 'yetti') { st.yetti = id; yettiChiz(); } tanla(id); } } = {}) {
  const sh = st.sh, hammasi = sh.tartib.map((id) => ({ id, ism: ismi(id), k: izKalit(sh.odamlar[id].ism) })).sort((a, b) => a.ism.localeCompare(b.ism));
  const royxat = h('div.odamlar');
  const chiz = () => {
    const k = izKalit(i.value), q = hammasi.filter((x) => x.k.includes(k)), c = q.slice(0, 120);
    royxat.replaceChildren(...c.map(({ id, ism }) => { const o = sh.odamlar[id]; return h('button.odam-q', { type: 'button', onclick: () => { oynaYop(); f(id); } }, medalyonSvg(o, { olcham: 50, men: id === siz() }), h('span', h('b', ism), h('small', [sizgaKim(id) || kimligi(o), M.yillar(o)].filter(Boolean).join(' · ')))); }),
      q.length > c.length ? h('p', `Yana ${q.length - c.length} kishi bor. Ismni toʻliqroq yozing.`) : '', q.length ? '' : h('p', 'Bunday ism topilmadi.'));
  };
  const i = h('input', { id: 'odam-qidir', type: 'text', placeholder: `${hammasi.length} kishi ichidan qidirish`, autocomplete: 'off', enterkeyhint: 'search', oninput: chiz });
  chiz();
  oynaOch(sarlavha, h('label.qidiruv', { for: 'odam-qidir' }, h('span.yashirin', 'Ism boʻyicha qidirish'), i), royxat);
}
/** Kim kimga kim boʻladi? */
function kimOyna(bu = st.tanlangan) {
  const sh = st.sh, saf = [...sh.tartib].sort((a, b) => ismi(a).localeCompare(ismi(b)));
  let x = sh.odamlar[bu] ? bu : saf[0], y = siz() && siz() !== x ? siz() : saf.find((z) => z !== x);
  const javob = h('div.kim-javob', { role: 'status' });
  const tan = (id, f) => h('select', { id, onchange: (e) => { f(e.target.value); chiz(); } }, saf.map((z) => h('option', { value: z }, ismi(z))));
  const sx = tan('kim-x', (v) => { x = v; }), sy = tan('kim-y', (v) => { y = v; });
  const med = (id) => h('span', medalyonSvg(sh.odamlar[id], { olcham: 74, men: id === siz() }), h('small', ismi(id)));
  const gap = (a, b, r) => h('p', h('span', `${ismi(b)} — `), h('b', `${gaplar.ega(ismi(a))} ${zanjirMatn(r.zanjir)}`));
  function chiz() {
    sx.value = x; sy.value = y;
    if (x === y) return javob.replaceChildren(h('p', 'Ikki xil odamni tanlang.'));
    const r = qarindosh(sh, y, x), t = qarindosh(sh, x, y);
    if (!r || !t) return javob.replaceChildren(h('p', 'Shajarada bu ikki odamni bogʻlaydigan yoʻl hali yoʻq. Ota-onalari yozilsa, javob chiqadi.'));
    const oraliq = r.ajdod && r.ajdod !== x && r.ajdod !== y ? r.ajdod : '';
    javob.replaceChildren(h('div.kim-rasm', med(x), oraliq ? med(oraliq) : null, med(y)), gap(y, x, r), gap(x, y, t), oraliq ? h('p.eslatma', `Ularni ${ismi(oraliq)} bogʻlab turadi.`) : null);
  }
  chiz();
  oynaOch('Kim kimga kim?', h('div.kim-tanlov', h('label.maydoncha', { for: 'kim-x' }, h('span', 'Bu odam'), sx), h('label.maydoncha', { for: 'kim-y' }, h('span', 'kimga nisbatan'), sy)), javob);
}

async function ulashOyna() {
  xabarE.classList.remove('ochiq');
  const sh = st.sh;
  let yashir = sh.server?.yashir ?? true, krill = alifbo.krill;
  const tirik = sh.tartib.filter((x) => M.tirikmi(sh.odamlar[x])).length, rasm = sh.tartib.some((x) => sh.odamlar[x].rasm);
  const nusxa = (o) => (st.manba === 'namuna' ? sh : M.ulashishNusxasi(sh, { tiriklarniYashir: yashir, ...o }));
  const havolaJoyi = h('div.havola');
  const manzil = (m, { gap, izoh, tur }) => {
    const i = h('input', { type: 'text', readonly: true, value: m, 'aria-label': tur, onfocus: (e) => e.target.select() });
    return h('div.havola-q', h('b', tur), h('div', i, h('button.tugma', { type: 'button', onclick: () => nusxaMatn(m, gap) }, 'Nusxalash'), ulashaOladi ? h('button.tugma.asosiy', { type: 'button', onclick: () => ulash({ title: A(sh.nom), url: m }) }, 'Yuborish') : null), izoh ? h('p', izoh) : null);
  };
  const havolaChiz = async () => {
    havolaJoyi.replaceChildren(h('p', 'Havola tayyorlanmoqda…'));
    try {
      if (st.manba === 'namuna') return havolaJoyi.replaceChildren(manzil(manzilAsosi(krill) + location.hash, { tur: 'Havola', gap: 'Havola nusxalandi' }));
      if (sh.server) return havolaJoyi.replaceChildren(manzil(S.korishHavolasi(sh.server, krill), { tur: 'Koʻrish havolasi', gap: 'Koʻrish havolasi nusxalandi', izoh: 'Ochgan odam koʻradi va kim unga kim boʻlishini biladi, lekin oʻzgartira olmaydi.' }),
        sh.server.A ? manzil(S.tahrirHavolasi(sh.server, krill), { tur: 'Admin havolasi', gap: 'Admin havolasi nusxalandi', izoh: 'Kimda shu havola boʻlsa, shajarani tahrirlay oladi. Faqat ishongan qarindoshingizga bering va oʻzingizda ham saqlang: yoʻqolsa, tiklab boʻlmaydi.' }) : '',
        sh.server.A ? h('button.soz.xavf', { type: 'button', onclick: async (e) => { if (e.target.dataset.aniq !== '1') { e.target.dataset.aniq = '1'; e.target.textContent = 'Aniq oʻchirilsinmi? Havolalar ishlamay qoladi'; return; } try { await S.serverdanOchir(sh.server); delete sh.server; await O.saqla(sh); havolaChiz(); xabar('Havola oʻchirildi'); } catch (x) { xatoKorsat(x); } } }, 'Havolani oʻchirish') : '');
      const uzun = `${manzilAsosi(krill)}#d=${await M.kodla(nusxa({ rasmsiz: true }))}`;
      const uzunQ = manzil(uzun, { tur: 'Havola', gap: 'Havola nusxalandi', izoh: [uzun.length > 4000 ? 'Shajara katta, shuning uchun havola Telegram xabariga sigʻmaydi. Faylini yuboring.' : 'Shajara havolaning ichida ketadi, serverga hech narsa yozilmaydi.', rasm ? 'Rasmlar havolaga kirmaydi.' : '', 'Keyin oʻzgartirsangiz, yangi havola yuborasiz.'].filter(Boolean).join(' ') });
      if (!S.serverBor || !st.tahrir) return havolaJoyi.replaceChildren(uzunQ);
      havolaJoyi.replaceChildren(h('button.tugma.asosiy', { type: 'button', onclick: async (e) => { e.target.disabled = true; try { sh.server = await S.yarat(sh, { yashir }); await O.saqla(sh); } catch (x) { xatoKorsat(x); } havolaChiz(); } }, 'Qisqa havola yaratish'),
        h('p', 'Shajara shu qurilmada shifrlanadi, serverga faqat shifr yoziladi. Kaliti havolaning oʻzida boʻladi.'), h('details', h('summary', 'Serversiz uzun havola'), uzunQ));
    } catch (e) { havolaJoyi.replaceChildren(h('p', e.message)); }
  };
  const eksport = (tur) => async (e) => {
    const b = e.currentTarget, eski = b.textContent; b.disabled = true; b.textContent = 'Tayyorlanmoqda…';
    try {
      const E = await import('./eksport.js'), n = nusxa();
      const opt = { men: sh.men, ostki: 'talaba.me/shajara', qr: sh.server ? S.korishHavolasi(sh.server) : st.manba === 'namuna' ? shuSahifa() : '' };
      const ild = st.ildiz || M.engTepa(sh, sh.men || sh.tartib[0]);
      const r = tur === 'png' ? await E.png(n, ild, opt) : await E.pdf(n, ild, opt);
      const q = await E.ber(r.blob, E.faylNomi(sh, tur), { ulash: telefon.matches });
      if (q !== 'bekor') xabar(q === 'saqlandi' ? 'Hujjatlar ichidagi Shajara papkasiga saqlandi' : tur === 'png' ? `Rasm tayyor: ${r.en}×${r.boy}` : `PDF tayyor: ${r.varaq} varaq`);
    } catch (x) { xatoKorsat(x); }
    b.disabled = false; b.textContent = eski;
  };
  oynaOch('Ulashish',
    tirik && st.manba !== 'namuna' && (st.tahrir || !sh.server) ? h('label.belgi-q.himoya', h('input', { type: 'checkbox', checked: yashir, onchange: (e) => { yashir = e.target.checked; if (sh.server?.A) { sh.server.yashir = yashir; havolaniYangila(); } havolaChiz(); } }), h('span', h('b', 'Tiriklarni himoya qilish'), ` Vafoti belgilanmagan ${tirik} kishining faqat ismi koʻrinadi. Yili, joyi, izohi va rasmi yashiriladi.`)) : null,
    havolaJoyi,
    h('label.belgi-q', h('input', { type: 'checkbox', checked: krill, onchange: (e) => { krill = e.target.checked; havolaChiz(); } }), h('span', h('b', 'Kirill yozuvida ochilsin'), ' Bobo va buvilarga yuborsangiz, belgilang.')),
    h('div.fayllar', h('b', 'Chop etish va saqlash'), h('div.qator', h('button.tugma', { type: 'button', onclick: eksport('png') }, 'PNG rasm'), h('button.tugma', { type: 'button', onclick: eksport('pdf') }, 'PDF varaq'), st.tahrir ? h('button.tugma', { type: 'button', onclick: faylSaqla }, 'Shajara fayli') : null),
      h('p', st.tahrir ? 'Rasm va PDFga daraxt toʻliq tushadi. Shajara fayli zaxira uchun: uni boshqa telefonda ochib davom ettirasiz.' : 'Rasm va PDFga daraxt toʻliq tushadi.')));
  havolaChiz();
}
async function faylSaqla() {
  const E = await import('./eksport.js'), n = M.nusxa(st.sh); delete n.server;
  const q = await E.ber(new Blob([JSON.stringify(n)], { type: 'application/json' }), E.faylNomi(st.sh, 'json'), { ulash: telefon.matches });
  if (q !== 'bekor') { yodla('zaxira', st.sh.tartib.length); daraxtChiz(); xabar('Zaxira nusxasi saqlandi'); }
}
function faylTanla() {
  const f = h('input', { type: 'file', accept: ILOVA ? null : '.json,application/json', onchange: async () => { try { const sh = M.tozala(JSON.parse(await f.files[0].text())); if (await O.ol(sh.id)) sh.id = M.yangiId() + M.yangiId(); await O.saqla(sh); yoL(`#s=${sh.id}`); xabar('Shajara ochildi'); } catch (e) { xatoKorsat(new Error(e instanceof SyntaxError ? 'Bu shajara fayli emas.' : e.message)); } } });
  f.click();
}
function nomOyna() {
  const i = h('input', { id: 'sh-nom', type: 'text', value: A(st.sh.nom), maxlength: M.CHEK.nom, placeholder: 'Masalan: Turobovlar shajarasi' });
  oynaOch('Shajara nomi', h('form', { onsubmit: (e) => { e.preventDefault(); belgila(); st.sh.nom = i.value.trim(); ozgar(); oynaYop(); } }, h('label.maydoncha', { for: 'sh-nom' }, h('span', 'Nomi'), i), h('div.qator', h('button.tugma.asosiy', 'Saqlash'))));
  i.select();
}
function yangiOyna() {
  let j = 'e';
  const i = h('input', { id: 'yangi-men', type: 'text', maxlength: M.CHEK.ism, placeholder: 'Ismingiz', autocomplete: 'off' }), n = h('input', { id: 'yangi-nom', type: 'text', maxlength: M.CHEK.nom, placeholder: 'Ixtiyoriy', autocomplete: 'off' });
  const seg = jinsTanla(j, (x) => { j = x; }); jinsQul(i, seg, (x) => { j = x; });
  oynaOch('Yangi shajara', h('form', { onsubmit: async (e) => { e.preventDefault(); const ism = i.value.trim(); if (!ism) return i.focus(); const sh = M.yangiShajara(n.value.trim() || `${ism} shajarasi`); sh.men = M.odamQosh(sh, { ism, j }); await O.saqla(sh); O.mustahkamla(); oynaYop(); yoL(`#s=${sh.id}`); } },
    h('p', 'Oʻzingizdan boshlang, keyin ota-onangizni va ularning ota-onasini qoʻshasiz.'), h('label.maydoncha', { for: 'yangi-men' }, h('span', 'Ismingiz'), i), seg, h('label.maydoncha', { for: 'yangi-nom' }, h('span', 'Shajara nomi'), n), h('div.qator', h('button.tugma.asosiy', 'Boshlash'))));
  i.focus();
}
async function nusxaOl() {
  if (st.manba === 'namuna') return yangiOyna();
  const sh = M.nusxa(st.sh); sh.id = M.yangiId() + M.yangiId(); delete sh.server; if (siz()) sh.men = siz();
  await O.saqla(sh); O.mustahkamla(); yoL(`#s=${sh.id}`); xabar('Nusxa sizning qurilmangizda. Endi davom ettirishingiz mumkin.');
}
function menyuOyna() {
  const b = (matn, f, kl = '') => h(`button.menyu-q${kl}`, { type: 'button', onclick: () => { oynaYop(); f(); } }, matn);
  const bor = !!st.sh, tuz = bor && st.tahrir, saytga = (yol) => (ILOVA ? `https://talaba.me${yol}` : yol);
  oynaOch('Menyu', h('div.menyu', bor ? [b('Kim kimga kim?', () => kimOyna()), b('Odamni qidirish', () => odamlarOyna())] : null,
    tuz ? [b('Nomini oʻzgartirish', nomOyna), b('Zaxira nusxasini saqlash', faylSaqla)] : null,
    h('button.menyu-q', { type: 'button', 'data-asl': '', onclick: () => { oynaYop(); alifbo.almash(); } }, alifbo.krill ? 'Lotin yozuviga oʻtish' : 'Кирилл ёзувига ўтиш'),
    b(document.documentElement.classList.contains('tun') ? 'Kunduzgi rang' : 'Tungi rang', () => window.rejimAlmash()),
    b('Mening shajaralarim', () => yoL('#')), b('Yangi shajara', yangiOyna), b('Havoladan ochish', havolaOyna), b('Fayldan ochish', faylTanla),
    h('a.menyu-q', { href: '../' }, 'Shajara haqida'), h('a.menyu-q', { href: saytga('/') }, 'talaba.me')));
}

/** Telegramdan kelgan havolani qoʻyib ochish. */
function havolaOyna() {
  const i = h('input', { id: 'havola-i', type: 'text', placeholder: 'https://talaba.me/shajara/…', autocomplete: 'off', inputmode: 'url' });
  oynaOch('Havoladan ochish', h('form', { onsubmit: (e) => { e.preventDefault(); const m = /#([dktn])=([\w.-]+)/.exec(i.value); if (!m) { i.focus(); return xabar('Bu shajara havolasi emas. Havolani toʻliq nusxalang.'); } oynaYop(); yoL(`#${m[1]}=${m[2]}`); } },
    h('label.maydoncha', { for: 'havola-i' }, h('span', 'Sizga yuborilgan havolani shu yerga qoʻying'), i), h('div.qator', h('button.tugma.asosiy', 'Ochish'))));
  i.focus();
}

/* ---------- uy: mening shajaralarim ---------- */
async function uyChiz() {
  const q = await O.hammasi();
  const karta = (sh, a) => h('a.karta', a, h('span.karta-rasm', siluet(sh, M.engTepa(sh, sh.men || sh.tartib[0]), rang())), h('b', A(sh.nom) || 'Nomsiz shajara'), h('small', `${sh.tartib.length} kishi`));
  const namunalar = await Promise.all(NAMUNALAR.map(async (n) => karta(await namunaOl(n.id), { href: `#n=${n.id}` })));
  $('#uy').replaceChildren(h('div.uy-ich', h('div.uy-bosh', h('h1', 'Mening shajaralarim'), h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: yangiOyna }, 'Yangi shajara'), h('button.tugma', { type: 'button', onclick: havolaOyna }, 'Havoladan ochish'))),
    h('div', { id: 'yangilash' }),
    q.length ? h('div.kartalar', q.map((sh) => h('div.karta-orov', karta(sh, { href: `#s=${sh.id}` }), h('button.soz.xavf', { type: 'button', onclick: async (e) => { const b = e.currentTarget; if (b.dataset.aniq !== '1') { b.dataset.aniq = '1'; b.textContent = 'Aniq oʻchirilsinmi?'; return; } await O.ochirDaraxt(sh.id); uyChiz(); xabar(`${A(sh.nom) || 'Shajara'} oʻchirildi`, 'Qaytarish', async () => { await O.saqla(sh); uyChiz(); }); } }, 'Oʻchirish'))))
      : h('p.bosh-uy', 'Hali shajara yoʻq. Ismingizni yozib boshlang: birinchi yetti otangizga bir necha daqiqa yetadi.'),
    q.length ? h('p.eslatma', 'Shajaralar faqat shu qurilmada turadi. Yoʻqotmaslik uchun vaqti-vaqti bilan zaxira nusxasini saqlang.') : null,
    h('h2', 'Namunalar'), h('div.kartalar', namunalar)));
  const y = await yangiVersiya();
  if (y && $('#yangilash')) $('#yangilash').replaceChildren(h('div.yordam', h('b', `Ilovaning yangi versiyasi bor (${y.nom}). Shajaralaringiz joyida qoladi.`), h('div', h('a.tugma.asosiy', { href: y.apk, target: '_blank', rel: 'noopener' }, 'Yangilash'))));
}

/* ---------- yoʻnalish ---------- */
function yoL(hash) { if (location.hash === hash || (hash === '#' && !location.hash)) return yonalt(); location.hash = hash; }
async function yonalt() {
  clearTimeout(serverVaqti);
  const m = /^#([a-z])=(.+)$/.exec(location.hash) || [];
  const [, tur, qiymat] = m;
  Object.assign(st, { sh: null, tahrir: false, ildiz: '', tanlangan: '', yetti: '', tomon: 'ota', yigiq: new Set(), ochiq: false, orqaga: [], manba: '', korinish: 'daraxt', siz: '', otkaz: 0 });
  $('#panel').hidden = true; document.body.classList.remove('panelda'); $('#holat').textContent = ''; if (oyna.open) oynaYop();
  try {
    if (tur === 's') { const x = await O.ol(qiymat); if (!x) throw new Error('Bu shajara shu qurilmada topilmadi.'); st.sh = M.tozala(x); if (x.server) st.sh.server = x.server; st.tahrir = true; st.manba = 'mahalliy'; }
    else if (tur === 'n') { st.sh = M.nusxa(await namunaOl(qiymat)); st.manba = 'namuna'; }
    else if (tur === 'd') { st.sh = await M.ochKod(qiymat); st.manba = 'havola'; }
    else if (tur === 'k') { const r = await S.ochQisqa('k', qiymat); st.sh = r.sh; st.sh.server = r.server; st.manba = 'havola'; }
    else if (tur === 't') {
      const r = await S.ochQisqa('t', qiymat), eski = (await O.hammasi()).find((x) => x.server?.id === r.server.id);
      if (!eski) r.server.hamkor = true;
      if (eski) { r.server.hamkor = eski.server.hamkor; r.sh.id = eski.id; r.server.yashir = eski.server.yashir ?? true; }
      r.sh.server = r.server; await O.saqla(r.sh); history.replaceState(null, '', `#s=${r.sh.id}`); return yonalt();
    }
    if (st.sh && st.manba !== 'namuna') st.siz = esla('men')[shKalit()] || '';
    if (st.sh && !st.sh.tartib.length) throw new Error('Bu shajarada hali hech kim yoʻq.');
  } catch (e) { st.sh = null; xatoKorsat(e); }
  const bormi = !!st.sh;
  document.body.classList.toggle('uyda', !bormi);
  $('#uy').hidden = bormi; $('#maydon').hidden = !bormi; $('#yetti').hidden = true; $('#boshqaruv').hidden = !bormi;
  document.querySelector('.olcham').hidden = !bormi; $('#qosh').hidden = !st.tahrir; $('#nom').hidden = $('#ulash').hidden = $('#qidir').hidden = !bormi; orqagaTugma(); $('#nom').disabled = !st.tahrir;
  if (!bormi) { document.title = 'Mening shajaralarim · talaba.me'; return uyChiz(); }
  st.ildiz = M.engTepa(st.sh, st.sh.men || st.sh.tartib[0]);
  await Promise.race([Promise.all([document.fonts.load('700 18px Alegreya', 'Aʻ'), document.fonts.load('500 14px "Alegreya Sans"', 'Aʻ')]), new Promise((r) => setTimeout(r, 1500))]);
  korinishga('daraxt');
  if (st.tahrir && st.sh.tartib.length === 1) tanla(st.sh.tartib[0]);
}

/* ---------- ulash ---------- */
document.querySelectorAll('[data-kor]').forEach((b) => b.addEventListener('click', () => korinishga(b.dataset.kor)));
document.querySelectorAll('[data-zum]').forEach((b) => b.addEventListener('click', () => (b.dataset.zum === '0' ? hammasiga() : bor(...zum(b.dataset.zum === '+' ? 1.35 : 1 / 1.35)))));
$('#ulash').addEventListener('click', ulashOyna); $('#ulash2').addEventListener('click', ulashOyna); $('#qosh').addEventListener('click', () => qoshOyna());
$('#qidir').addEventListener('click', () => odamlarOyna()); $('#orqaga').addEventListener('click', qaytar);
addEventListener('alifbo', () => { if (oyna.open) oynaYop(); if (!st.sh) return uyChiz(); chizHammasi(); if (!$('#panel').hidden) panelChiz(); });
addEventListener('rejim', () => { if (!st.sh) return uyChiz(); chizHammasi(); if (!$('#panel').hidden) panelChiz(); });
$('#menyu').addEventListener('click', menyuOyna);
$('#nom').addEventListener('click', nomOyna);
addEventListener('hashchange', yonalt);
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && st.tahrir && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { e.preventDefault(); qaytar(); }
  if (e.key === 'Escape' && !oyna.open) yopPanel();
});
let oEn = innerWidth;
addEventListener('resize', () => { if (innerWidth !== oEn) { oEn = innerWidth; if (st.sh && st.korinish === 'daraxt') boshiga(true); } });
document.fonts.addEventListener?.('loadingdone', () => { if (st.sh && st.korinish === 'daraxt') daraxtChiz(); });
yonalt();
ilovaniUla({
  havola: (x) => yoL(x),
  orqaga: () => { // telefonning «orqaga» tugmasi: avval ochiq narsani yopadi
    if (oyna.open) oynaYop(); else if (!$('#panel').hidden) { if (panelRejim) { panelRejim = null; panelChiz(); } else yopPanel(); } else if (st.korinish === 'yetti') korinishga('daraxt'); else if (st.sh) yoL('#'); else return false;
    return true;
  },
});
oflayn('../sw.js');
