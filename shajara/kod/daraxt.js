/* Shajara quruvchi: daraxt, yetti ota, tahrirlash va ulashish. */
import * as M from './model.js';
import { joylash, svgChiz, medalyonSvg as medSvg, siluet, YORUG, TUN } from './chizma.js';
import * as O from './ombor.js';
import * as S from './server.js';
import { NAMUNALAR, namunaOl } from './namunalar.js';
import { qarindosh, zanjirMatn } from './qarindosh.js';
import { odamlarniOqi, keyingiSavol, izKalit } from './yozish.js';
import { jinsAniqla } from './jins.js';
import { hisob, nasli, tekshir } from './hisob.js';
import { farq, qolla, bogliq, ziddiyat, doirada, shoxOdamlari } from './taklif.js';
import { ILOVA, BOT, manzilAsosi, shuSahifa, ulashaOladi, ulash, ilovaniUla, yangiVersiya, oflayn } from './ilova.js';
import { botHavola, startOqi, faylMumkin, ochTashqi, ochTg, post, titra, yetadi, xabarUla, startHavola, MALUMOT } from './bot.js';
import { BOT_SERVER } from './sozlama.js';
import { bulutniUla, bulutdanOl } from './bulut.js';
import { klaviaturaniUla, klaviaturaOchiq, klaviaturaYop } from './klaviatura.js';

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
  e.append(...bola.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}

/** replaceChildren kabi, lekin ichma-ich roʻyxat va boʻsh (null) qiymatlarni ham tushunadi: aks holda ekranga "[object …]" yoki "null" yozilib qoladi. */
const toldir = (e, ...bola) => e.replaceChildren(...bola.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false && x !== ''));

/* ---------- holat ---------- */
const st = { sh: null, tahrir: false, korinish: 'daraxt', ildiz: '', tanlangan: '', yetti: '', tomon: 'ota', yigiq: new Set(), orqaga: [], jl: null, manba: '', siz: '', otkaz: 0, rol: '', takliflar: [], ozg: 0, qabul: null }; // rol: 'bosh' | 'kichik' | '' (koʻruvchi)
const gaplar = { ega: (ism) => `${ism}ning` };
const ismi = (id) => A(st.sh.odamlar[id]?.ism) || 'Ismi nomaʼlum';

/* Shu qurilmaning oʻzida turadigan kichik yozuvlar: kim ekaningiz, oʻtkazib yuborilgan savollar, zaxira. */
const esla = (nom) => { try { return JSON.parse(localStorage.getItem(`shajara-${nom}`) || '{}'); } catch { return {}; } };
const yodla = (nom, v) => { try { const x = esla(nom); x[shKalit()] = v; localStorage.setItem(`shajara-${nom}`, JSON.stringify(x)); } catch { /* yopiq rejim */ } };
const shKalit = () => st.sh.server?.id || (st.manba === 'mahalliy' ? st.sh.id : location.hash.slice(0, 48));
/** Ekranga qarab turgan odam kim? Havola orqali kirgan kishi «Bu men» deb oʻzini belgilaydi. */
/** Shajarani boshqa odam boshlagan: «siz» deb belgilangan kishi u, bu qurilmadagi odam oʻzini alohida belgilaydi. */
/** Shajarani tasdiqsiz yozadigan odam. Topshirgan odamda ham kalit bor (zaxira), lekin u endi kichik admin. */
const egasi = () => st.rol === 'bosh' && !!st.sh.server?.A;
const mehmon = () => !!st.sh.server?.hamkor || (st.rol === 'kichik' && !st.sh.server.zaxira);
const siz = () => (st.sh.odamlar[st.siz] ? st.siz : st.tahrir && !mehmon() ? st.sh.men : '');
const boshHarf = (x) => x[0].toUpperCase() + x.slice(1);
/** "Amakingiz", "Bobongizning akasi" */
function sizgaKim(id) {
  const m = siz(); if (!m) return '';
  if (m === id) return 'Siz';
  const q = qarindosh(st.sh, m, id);
  return q ? boshHarf(zanjirMatn(q.zanjir, 'siz')) + (q.izoh === 'ona tomondan' ? ' (ona tomondan)' : '') : '';
}
/** Kichik admin faqat oʻziga berilgan shoxni oʻzgartiradi. */
let ruxsatXotira = [null, null];
function mumkin(id) {
  if (!st.tahrir) return false;
  const shox = st.rol === 'kichik' ? st.sh.server.shox : ''; if (!shox) return true;
  if (ruxsatXotira[0] !== st.sh.tartib.length || ruxsatXotira[2] !== st.sh) ruxsatXotira = [st.sh.tartib.length, shoxOdamlari(st.sh, shox), st.sh];
  return !ruxsatXotira[1] || ruxsatXotira[1].has(id);
}

let xabarVaqti; const xabarE = $('#xabar');
function xabar(matn, tugma, f) {
  const x = xabarE, joy = $('#oyna').open ? $('#oyna') : document.body; // oyna ochiq boʻlsa, xabar uning ustida chiqadi
  if (x.parentNode !== joy) joy.append(x);
  toldir(x, h('span', matn), tugma ? h('button', { type: 'button', onclick: () => { x.classList.remove('ochiq'); f(); } }, tugma) : '');
  x.classList.add('ochiq'); if (BOT) titra();
  clearTimeout(xabarVaqti); xabarVaqti = setTimeout(() => x.classList.remove('ochiq'), tugma ? 7000 : 3200);
}
const xatoKorsat = (e) => { console.error(e); xabar(e.message || 'Kutilmagan xato yuz berdi.'); };

/* ---------- saqlash ---------- */
let saqlashVaqti, serverVaqti;
function ozgar({ chiz = true } = {}) {
  clearTimeout(saqlashVaqti);
  $('#holat').textContent = 'Saqlanmoqda…';
  st.ozg++; if (egasi()) st.sh.server.ozgargan = true;
  saqlashVaqti = setTimeout(async () => {
    await O.saqla(st.sh);
    $('#holat').textContent = BOT && !O.vaqtincha ? 'Telefonda va Telegram bulutingizda saqlandi' : O.vaqtincha ? 'Vaqtincha: nusxasini yuklab oling' : 'Shu qurilmada saqlandi';
  }, 250);
  if (egasi()) { clearTimeout(serverVaqti); serverVaqti = setTimeout(havolaniYangila, 3500); }
  if (chiz) chizHammasi(); else xatTugma();
}
const orqagaTugma = () => { $('#orqaga').hidden = !st.tahrir || !st.orqaga.length; };
const YON = ['server', 'asos', 'yuborilgan', 'yordamchilar', 'korildi', 'bosh', 'topshir', 'tarix']; // qaytarish bularga tegmaydi, nusxaga kirmaydi
const toza = (sh) => { const n = { ...sh }; for (const k of YON) delete n[k]; return n; };
function belgila() { st.orqaga.push(M.nusxa(toza(st.sh))); if (st.orqaga.length > 60) st.orqaga.shift(); orqagaTugma(); }
function qaytar() {
  const n = st.orqaga.pop();
  if (!n) return xabar('Qaytariladigan oʻzgarish yoʻq');
  for (const k of YON) if (st.sh[k] !== undefined) n[k] = st.sh[k]; st.sh = n; orqagaTugma();
  if (!n.odamlar[st.tanlangan]) yopPanel(); else panelChiz();
  ozgar(); xabar('Qaytarildi');
}
async function havolaniYangila(opt) {
  const sh = st.sh; if (!egasi()) return false;
  try { const oz = st.ozg, sv = await S.yangila(sh, sh.server, opt); sh.server = { ...sv, ozgargan: st.ozg !== oz }; await O.saqla(sh); if (st.sh === sh) $('#holat').textContent = 'Havolada ham yangilandi'; return true; } catch (e) {
    if (e.kod !== 409) { xatoKorsat(e); return false; }
    const r = await S.ochQisqa('t', `${sh.server.id}.${sh.server.A}`).catch(() => null);
    if (r && boshqaniki(r.sh, sh.server)) { if (st.sh === sh) await kichikBol(r); return false; }
    oynaOch('Boshqa admin yangilagan', h('p', 'Siz tahrirlayotganda bu shajarani boshqa odam ham oʻzgartirgan. Qaysi nusxa qolsin?'),
      h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: async () => { oynaYop(); await yoL(`#t=${sh.server.id}.${sh.server.A}`); } }, 'Yangisini ochish'),
        h('button.tugma', { type: 'button', onclick: () => { oynaYop(); havolaniYangila({ majbur: true }); } }, 'Meniki qolsin')));
  }
}

/* ---------- bosh va kichik adminlar ---------- */
const adminIsmi = (n) => st.sh.yordamchilar?.find((y) => y.n === n)?.ism || 'Kichik admin';
/** Kichik admin: hali yuborilmagan oʻzgarishlar. Natija oʻzgarish boʻlguncha eslab qolinadi. */
let yubXotira = {};
function yuborilmagan() {
  const sh = st.sh; if (st.rol !== 'kichik') return [];
  if (yubXotira.sh !== sh || yubXotira.ozg !== st.ozg) yubXotira = { sh, ozg: st.ozg, r: farq(qolla(sh.asos, sh.yuborilgan.flatMap((t) => t.takliflar)).sh, sh) };
  return yubXotira.r;
}
/** Kichik admin: bosh admin yangilaganini oladi, oʻzining yuborilmagan ishini ustiga qoʻyadi. */
async function kichikYangila() {
  const sh = st.sh, sv = sh.server; if (st.rol !== 'kichik') return;
  let r, holat;
  try { r = await S.ochQisqa(sv.A ? 't' : 'k', `${sv.id}.${sv.A || sv.V}`); holat = await S.taklifHolati(sv); } catch (e) {
    if (e.kod === 403 || e.kod === 404) { sv.bekor = true; await O.saqla(sh); if (st.sh === sh) { await yonalt(); xabar(e.kod === 403 ? 'Bosh admin tahrirlash ruxsatini olib qoʻygan.' : 'Bosh admin bu shajara havolasini oʻchirgan.'); } } else if (st.sh === sh) $('#holat').textContent = 'Internet yoʻq, shu qurilmada davom etadi';
    return;
  }
  if (st.sh !== sh) return;
  const kutadi = sh.yuborilgan.filter((t) => holat.find((x) => x.tid === t.tid)?.kutmoqda), korilgan = sh.yuborilgan.filter((t) => !kutadi.includes(t));
  if (r.server.ver === sv.ver && !korilgan.length) return;
  const meniki = yuborilmagan(), y = qolla(qolla(r.sh, kutadi.flatMap((t) => t.takliflar)).sh, meniki).sh;
  for (const k of YON) delete y[k];
  if (sv.zaxira) y.men = sh.men;
  Object.assign(y, { id: sh.id, server: { ...sv, ver: r.server.ver, ...(r.sh.bosh ? { bosh: r.sh.bosh.ism } : {}), shox: r.sh.yordamchilar?.find((x) => x.n === sv.n)?.shox || '' }, asos: r.sh, yuborilgan: kutadi });
  st.sh = y; st.orqaga = []; st.ozg++; await O.saqla(y);
  if (!y.odamlar[st.tanlangan]) yopPanel(); else panelChiz();
  chizHammasi();
  const ha = korilgan.reduce((a, t) => a + (holat.find((x) => x.tid === t.tid)?.javob?.ha?.length || 0), 0), yoq = korilgan.reduce((a, t) => a + (holat.find((x) => x.tid === t.tid)?.javob?.yoq?.length || 0), 0);
  if (ha || yoq) xabar(`Bosh admin ${[ha && `${ha} ta oʻzgarishni tasdiqladi`, yoq && `${yoq} tasini qabul qilmadi`].filter(Boolean).join(', ')}.`);
}
/** Bosh admin: boshqa telefonda oʻzgartirgan boʻlsa yangisini oladi, soʻng takliflarni tekshiradi. */
async function boshYangila() {
  const sh = st.sh, sv = sh.server; if (st.rol !== 'bosh' || !sv?.A) return;
  try {
    if (!sv.ozgargan) {
      const r = await S.ochQisqa('t', `${sv.id}.${sv.A}`);
      if (boshqaniki(r.sh, sv) && st.sh === sh) return await kichikBol(r);
      if (r.server.ver > sv.ver && st.sh === sh && !sh.server.ozgargan) { r.sh.id = sh.id; r.sh.server = { ...sv, ver: r.server.ver }; st.sh = r.sh; st.orqaga = []; await O.saqla(r.sh); if (!r.sh.odamlar[st.tanlangan]) yopPanel(); else panelChiz(); chizHammasi(); }
    }
    await takliflarniOl();
  } catch { /* internet yoʻq: keyingi safar */ }
}
const taklifSoni = () => st.takliflar.reduce((a, t) => a + t.takliflar.length, 0);
async function takliflarniOl() {
  const sh = st.sh; if (st.rol !== 'bosh' || !sh.server?.A || !sh.yordamchilar?.length) return;
  const t = await S.takliflarOl(sh.server); if (st.sh?.id !== sh.id) return;
  const yangi = t.length !== st.takliflar.length; st.takliflar = t; if (yangi && st.korinish === 'daraxt') daraxtChiz();
  xatTugma();
}
/** Tepadagi qoʻngʻiroqcha: bosh adminga kelgan takliflar, kichik adminga hali yuborilmagan ishi. */
function xatTugma() {
  const b = $('#xat'), kichik = st.rol === 'kichik', n = !st.sh ? 0 : kichik ? yuborilmagan().length : taklifSoni();
  b.hidden = !st.sh || !(kichik || (st.rol === 'bosh' && (n || st.sh.yordamchilar?.length)));
  toldir(b.querySelector('i'), n ? String(n) : ''); b.querySelector('i').hidden = !n;
  b.setAttribute('aria-label', kichik ? `Oʻzgarishlarim${n ? `: ${n} tasi yuborilmagan` : ''}` : `Takliflar${n ? `: ${n} ta yangi` : ''}`);
}
setInterval(() => { if (!document.hidden && st.sh) (st.rol === 'kichik' ? kichikYangila() : st.sh.topshir ? boshYangila() : takliflarniOl().catch(() => {})); }, 90000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && st.sh) (st.rol === 'kichik' ? kichikYangila() : boshYangila()); });

const OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], kunOy = (v) => { const d = new Date(v); return `${d.getDate()}-${OY[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const MAYDON_NOMI = { ism: 'ismi', j: 'jinsi', t: 'tugʻilgan yili', v: 'vafot yili', o: 'vafot etgani', joy: 'yashagan joyi', izoh: 'izohi', rasm: 'rasmi', ota: 'otasi', ona: 'onasi' };
/** Taklifni oddiy gap qilib yozadi. yangi — takliflar qoʻllangan nusxa: yangi odamlarning ismi shundan olinadi. */
function taklifMatni(yangi, q) {
  const O2 = { ...st.sh.odamlar, ...yangi.odamlar }, nom = (id) => A(O2[id]?.ism) || 'nomaʼlum', qiymat = (k, v) => (k === 'ota' || k === 'ona' ? (v ? nom(v) : 'yoʻq') : k === 'j' ? (v === 'a' ? 'ayol' : 'erkak') : k === 'o' ? (v ? 'ha' : 'yoʻq') : k === 't' || k === 'v' ? String(v || 'boʻsh') : v ? `«${A(String(v)).slice(0, 90)}»` : 'boʻsh');
  if (q.t === 'x') return [h('b', A(q.ism) || 'Nomsiz odam'), ' shajaradan oʻchiriladi'];
  if (q.t === 's') return [h('b', gaplar.ega(nom(q.kim))), ` farzandlari tartibi: ${q.saf.map(nom).join(', ')}`];
  if (q.t === 'q') {
    const o = q.o, b = q.bog?.find((x) => x[1] !== 'juft'), j = q.bog?.find((x) => x[1] === 'juft')?.[0] || o.juft[0], kimi = o.ota || o.ona ? `${gaplar.ega(nom(o.ota || o.ona))} ${o.j === 'a' ? 'qizi' : 'oʻgʻli'}` : b ? `${gaplar.ega(nom(b[0]))} ${b[1] === 'ota' ? 'otasi' : 'onasi'}` : j ? `${gaplar.ega(nom(j))} turmush oʻrtogʻi` : '';
    return ['Yangi odam: ', h('b', A(o.ism) || 'Nomsiz'), [kimi, M.yillar(o), A(o.joy), A(o.izoh).slice(0, 90)].filter(Boolean).map((x) => `, ${x}`).join('')];
  }
  const m = Object.entries(q.m || {}).filter(([k]) => MAYDON_NOMI[k]).map(([k, [a, b]]) => (k === 'rasm' ? (b ? 'rasmi yangilanadi' : 'rasmi olib tashlanadi') : a ? `${MAYDON_NOMI[k]} ${qiymat(k, a)} oʻrniga ${qiymat(k, b)}` : `${MAYDON_NOMI[k]} ${qiymat(k, b)}`));
  for (const x of q.jq || []) m.push(`turmush oʻrtogʻi ${nom(x)}`); for (const x of q.jx || []) m.push(`${nom(x)} bilan turmush bogʻi olib tashlanadi`);
  return [h('b', nom(q.id)), `: ${m.join('; ') || 'aka-ukalari orasidagi oʻrni aniqlandi'}`];
}
/** Bosh admin takliflarni koʻrib chiqadi: har birini alohida belgilaydi yoki hammasini birdan. */
function takliflarOyna() {
  const qism = st.takliflar.map((t) => {
    const yangi = qolla(st.sh, t.takliflar).sh, shox = st.sh.yordamchilar?.find((y) => y.n === t.n)?.shox, tan = new Set();
    const qator = t.takliflar.map((q, i) => {
      const ichida = doirada(yangi, shox, q) && (q.t !== 'x' || doirada(st.sh, shox, { t: 'o', id: q.id })), z = ziddiyat(st.sh, q); if (ichida) tan.add(i);
      const b = h('input', { type: 'checkbox', checked: ichida, onchange: () => { if (b.checked) { tan.add(i); for (const k of bogliq(t.takliflar, i)) { tan.add(k); belgi[k].checked = true; } } else { tan.delete(i); t.takliflar.forEach((_, k) => { if (bogliq(t.takliflar, k).has(i)) { tan.delete(k); belgi[k].checked = false; } }); } son(); } });
      const o = q.t === 'q' ? q.o : st.sh.odamlar[q.id || q.kim];
      return { b, e: h(`label.taklif${q.t === 'x' ? '.ochirish' : ''}`, b, o ? medalyonSvg(q.m?.rasm?.[1] ? { ...o, rasm: q.m.rasm[1] } : o, { olcham: 46 }) : null, h('span', h('span', taklifMatni(yangi, q)), z.length ? h('small.ogoh', `Siz ham oʻzgartirgansiz. Hozir: ${z.map((k) => `${MAYDON_NOMI[k] || ''} ${k === 'ota' || k === 'ona' ? ismi(st.sh.odamlar[q.id][k]) : A(String(st.sh.odamlar[q.id][k] || 'boʻsh'))}`).join(', ')}`) : null, ichida ? null : h('small.ogoh', 'Unga berilgan shoxdan tashqarida'))) };
    });
    const belgi = qator.map((x) => x.b), ha = h('button.tugma.asosiy', { type: 'button' }), yoq = h('button.tugma', { type: 'button' }, 'Hammasini rad etish');
    const son = () => { ha.disabled = !tan.size; ha.textContent = tan.size === t.takliflar.length ? `Hammasini tasdiqlash (${tan.size})` : `Belgilanganini tasdiqlash (${tan.size})`; };
    const hal = async (tanlangan) => {
      ha.disabled = yoq.disabled = true;
      try {
        const ish = tanlangan.map((i) => { const q = t.takliflar[i]; return [q.t === 'o' ? 'm' : q.t, (q.t === 'q' ? q.o.ism : q.t === 'x' ? q.ism : yangi.odamlar[q.id || q.kim]?.ism) || 'Nomsiz odam']; });
        if (tanlangan.length) { belgila(); st.sh = qolla(st.sh, tanlangan.map((i) => t.takliflar[i])).sh; }
        tarixQosh(st.sh, { ism: adminIsmi(t.n), ish, yoq: t.takliflar.length - tanlangan.length }); ozgar({ chiz: !!tanlangan.length });
        if (tanlangan.length) { clearTimeout(serverVaqti); if (!await havolaniYangila()) { st.sh.tarix?.pop(); ha.disabled = yoq.disabled = false; return; } }
        await S.taklifJavob(st.sh.server, t, { ha: tanlangan, yoq: t.takliflar.map((_, i) => i).filter((i) => !tanlangan.includes(i)) });
        st.takliflar = st.takliflar.filter((x) => x !== t); daraxtChiz(); xatTugma();
        if (st.takliflar.length) takliflarOyna(); else oynaYop();
        xabar(tanlangan.length ? `${tanlangan.length} ta oʻzgarish shajaraga kirdi` : 'Taklif rad etildi', tanlangan.length ? 'Qaytarish' : '', qaytar);
      } catch (e) { ha.disabled = yoq.disabled = false; xatoKorsat(e); }
    };
    ha.addEventListener('click', () => hal([...tan].sort((a, b) => a - b))); yoq.addEventListener('click', () => hal([])); son();
    return h('section.taklif-t', h('h3', A(adminIsmi(t.n))), h('small', `${kunOy(t.vaqt)}${shox && st.sh.odamlar[shox] ? ` · ${gaplar.ega(ismi(shox))} avlodi` : ''}`), t.izoh ? h('p.izoh', `«${A(t.izoh)}»`) : null, h('div', qator.map((x) => x.e)), h('div.qator', ha, yoq));
  });
  const tek = h('button.tugma.asosiy', { type: 'button', onclick: async () => { tek.disabled = true; tek.textContent = 'Tekshirilmoqda…'; try { await takliflarniOl(); } catch (e) { xatoKorsat(e); } if (oyna.open) { const n = st.takliflar.length; takliflarOyna(); if (!n) xabar('Hozircha yangi taklif yoʻq'); } } }, 'Hozir tekshirish');
  oynaOch('Takliflar', qism.length ? qism : [h('p', 'Yangi taklif yoʻq. Kelsa, shu yerda chiqadi: tepadagi qoʻngʻiroqchada soni koʻrinib turadi.'),
    st.sh.yordamchilar?.length ? h('p.maslahat', h('b', 'Qarindoshingiz yozgan, lekin bu yerda yoʻqmi? '), 'U oʻz telefonida daraxt tepasidagi «Bosh adminga yuborish» tugmasini bosishi kerak. Bosmaguncha oʻzgarish faqat oʻzida turadi.') : h('p', 'Hali kichik admin yoʻq. Qarindoshingizni qoʻshsangiz, u ham shajarani toʻldiradi.'),
    h('div.qator', st.sh.yordamchilar?.length ? tek : null, h('button.tugma', { type: 'button', onclick: () => adminlarOyna() }, 'Kichik adminlar'))], xabarQism(), tarixQism());
}
/** Yangi oʻzgarish kelganda bot bosh adminga yozadi. Faqat oʻzi yoqsa: shunda Telegram raqami shifrlangan holda serverga tushadi. */
function xabarQism() {
  const sv = st.sh.server; if (!egasi() || !st.sh.yordamchilar?.length) return null;
  const q = h('div.topshir.xabar-q', { hidden: true }), togri = BOT && faylMumkin(); let kutadi = 0;
  const chiz = (yoq) => {
    q.hidden = false;
    if (yoq) {
      const b = h('button.soz.xavf', { type: 'button', onclick: async () => { b.disabled = true; try { await S.xabarOchir(sv); chiz(false); xabar('Xabarlar oʻchirildi, raqamingiz serverdan oʻchdi'); } catch (e) { b.disabled = false; xatoKorsat(e); } } }, 'Oʻchirish');
      return toldir(q, h('b', 'Telegramda xabar yoqilgan'), h('p', 'Kichik admin oʻzgarish yuborsa, bot sizga yozadi.'), h('div.qator', b));
    }
    const kod = S.yangiXabarKodi(), soz = `${alifbo.krill ? 'c' : ''}${BOT ? 'x' : 'z'}${sv.id}${kod}`, url = startHavola(soz);
    const botda = () => { // botda «Start» bosiladi: sayt, Android ilovasi yoki bot hali bu odamga yoza olmasa
      kutadi = Date.now(); S.xabarKodi(sv, kod).catch((e) => { kutadi = 0; xatoKorsat(e); });
      toldir(holat, 'Botda «Start» ni bosing, keyin shu yerga qayting.'); tekshir();
    };
    const holat = h('p', 'Kichik admin oʻzgarish yuborsa, bot sizga yozadi.'), tashqi = () => h('a.tugma', { href: url, target: '_blank', rel: 'noopener', onclick: (e) => { botda(); if (BOT) { e.preventDefault(); ochTg(url); } } }, togri ? 'Botni ochish' : 'Yoqish');
    const joy = h('div.qator', togri ? h('button.tugma', { type: 'button', onclick: async (e) => {
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Yoqilmoqda…';
      try { await S.xabarKodi(sv, kod); if (await xabarUla(BOT_SERVER, soz)) { chiz(true); titra('ok'); return; } toldir(joy, tashqi()); toldir(holat, 'Bot sizga hali yoza olmaydi. Uni ochib, «Start» ni bosing.'); } catch (x) { b.disabled = false; b.textContent = 'Yoqish'; xatoKorsat(x); }
    } }, 'Yoqish') : tashqi());
    toldir(q, h('b', 'Telegramda xabar olish'), holat, h('small', 'Buning uchun Telegram ID raqamingiz (telefon raqamingiz emas) serverda shifrlangan holda turadi. Ismlar va shajara botga yuborilmaydi. Oʻchirsangiz, raqam ham oʻchadi.'), joy);
  };
  /** Botdan qaytganda yoqilganini oʻzi koʻradi. */
  const tekshir = () => setTimeout(async () => { if (!q.isConnected || !kutadi || Date.now() - kutadi > 3e5) return; if (!document.hidden && await S.xabarYoqilgan(sv).catch(() => false)) { kutadi = 0; chiz(true); xabar('Xabarlar yoqildi'); } else tekshir(); }, 2500);
  S.xabarYoqilgan(sv).then(chiz, () => {}); // internet yoʻq: koʻrsatilmaydi
  return q;
}
const ISH = { q: 'qoʻshildi', m: 'maʼlumoti oʻzgardi', s: 'farzandlari tartibi oʻzgardi', x: 'oʻchirildi' };
function tarixQosh(sh, x) { (sh.tarix ||= []).push({ v: Date.now(), yoq: 0, ...x }); if (sh.tarix.length > 60) sh.tarix.shift(); }
/** Kim qachon nimani oʻzgartirgani: tasdiqlangan takliflar. Faqat adminlarning nusxasida turadi. */
function tarixQism() {
  const q = (st.sh.tarix || []).slice(-30).reverse(); if (!q.length) return null;
  return h('section.taklif-t', h('h3', 'Avvalgi oʻzgarishlar'), q.map((x) => h('div.tarix', h('b', A(x.ism)), h('small', kunOy(x.v)), h('p', [...x.ish.slice(0, 8).map(([t, ism]) => (t === 'b' ? `yangi bosh admin: ${A(ism)}` : `${A(ism)} ${ISH[t] || ISH.m}`)), x.ish.length > 8 ? `yana ${x.ish.length - 8} ta` : '', x.yoq ? `${x.yoq} tasi rad etildi` : ''].filter(Boolean).join(', ')))));
}
/** Kichik admin oʻzgarishlarini koʻrib, bosh adminga yuboradi. */
function taklifYuborOyna() {
  const sh = st.sh, y = yuborilmagan(), izoh = h('input', { id: 'taklif-izoh', type: 'text', maxlength: 300, placeholder: 'Ixtiyoriy. Masalan: buvimdan soʻradim', autocomplete: 'off' });
  const yub = h('button.tugma.asosiy', { type: 'button', onclick: async () => { yub.disabled = true; try { const tid = await S.taklifYubor(sh.server, { takliflar: y, izoh: izoh.value.trim() }); sh.yuborilgan.push({ tid, takliflar: y }); st.ozg++; delete sh.korildi; await O.saqla(sh); oynaYop(); daraxtChiz(); xabar('Yuborildi. Bosh admin tasdiqlasa, shajaraga kiradi.'); } catch (e) { yub.disabled = false; xatoKorsat(e); } } }, `${y.length} ta oʻzgarishni yuborish`);
  const qaytarib = (t) => h('button.soz.xavf', { type: 'button', onclick: async () => { try { await S.taklifOl(sh.server, t.tid); sh.yuborilgan = sh.yuborilgan.filter((x) => x !== t); st.ozg++; await O.saqla(sh); daraxtChiz(); taklifYuborOyna(); } catch (e) { xatoKorsat(e); } } }, 'Qaytarib olish');
  oynaOch('Oʻzgarishlarim', y.length ? [h('ul.ozg', y.map((q) => h('li', taklifMatni(sh, q)))), h('label.maydoncha', { for: 'taklif-izoh' }, h('span', 'Bosh adminga izoh'), izoh), h('div.qator', yub)] : h('p', 'Yangi oʻzgarish yoʻq. Odamni bosib, maʼlumot qoʻshing.'),
    sh.yuborilgan.length ? h('section.taklif-t', h('h3', 'Tasdiq kutmoqda'), sh.yuborilgan.map((t) => h('div', h('ul.ozg', t.takliflar.map((q) => h('li', taklifMatni(sh, q)))), qaytarib(t)))) : null);
}
/** Kichik adminlar: qoʻshish, havolasini yuborish, bekor qilish. */
async function adminlarOyna(ochiqN = 0) {
  const sh = st.sh;
  if (!sh.server) return oynaOch('Adminlar', h('p', 'Qarindoshlaringiz ham shajarani toʻldirsin. Ular oʻzgartirgan narsa siz tasdiqlagandan keyin kiradi. Buning uchun avval qisqa havola yaratiladi: shajara shifrlangan holda serverda turadi.'), h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: async (e) => { e.target.disabled = true; try { sh.server = await S.yarat(sh, { yashir: true }); await O.saqla(sh); adminlarOyna(); } catch (x) { e.target.disabled = false; xatoKorsat(x); } } }, 'Boshlash')));
  sh.yordamchilar ||= [];
  const shoxNomi = (y) => (y.shox && sh.odamlar[y.shox] ? `Faqat ${gaplar.ega(ismi(y.shox))} avlodi` : 'Butun shajara');
  const royxat = await Promise.all(sh.yordamchilar.map(async (y) => {
    const sayt = await S.yordamchiHavolasi(sh.server, y.n, alifbo.krill), m = (BOT && botHavola(sayt)) || sayt, i = h('input', { type: 'text', readonly: true, value: m, 'aria-label': `${A(y.ism)} uchun havola`, onfocus: (e) => e.target.select() });
    return h(`div.admin-q${y.n === ochiqN ? '.yangi' : ''}`, h('b', A(y.ism)), h('small', shoxNomi(y)), y.n === ochiqN ? i : null, h('div.qator.kichik', ulashaOladi ? h('button.soz', { type: 'button', onclick: () => ulash({ title: A(sh.nom), text: A(`${y.ism}, oilamiz shajarasini birga toʻldiraylik. Havola faqat siz uchun:`), url: m }) }, 'Havolasini yuborish') : null, h('button.soz', { type: 'button', onclick: () => nusxaMatn(m, 'Havola nusxalandi') }, 'Nusxalash'), m !== sayt ? h('button.soz', { type: 'button', onclick: () => nusxaMatn(sayt, 'Brauzerda ochiladigan havola nusxalandi') }, 'Telegramsiz odam uchun') : null,
      h('button.soz.xavf', { type: 'button', onclick: async (e) => { const b = e.currentTarget; if (b.dataset.aniq !== '1') { b.dataset.aniq = '1'; b.textContent = 'Aniq bekor qilinsinmi?'; return; } try { await S.yordamchiYop(sh.server, y.n); sh.yordamchilar = sh.yordamchilar.filter((x) => x !== y); st.takliflar = st.takliflar.filter((t) => t.n !== y.n); ozgar(); adminlarOyna(); } catch (x) { xatoKorsat(x); } } }, 'Bekor qilish')));
  }));
  const ism = h('input', { id: 'admin-ism', type: 'text', maxlength: M.CHEK.ism, placeholder: 'Masalan: Vali amaki', autocomplete: 'off' });
  const shox = h('select', { id: 'admin-shox' }, h('option', { value: '' }, 'Butun shajarani'), [...sh.tartib].sort((a, b) => ismi(a).localeCompare(ismi(b))).map((x) => h('option', { value: x }, `Faqat ${gaplar.ega(ismi(x))} avlodini`)));
  const q = h('button.tugma.asosiy', 'Qoʻshish');
  oynaOch('Adminlar', h('p', 'Kichik admin shajarani toʻldiradi, siz tasdiqlaysiz. Siz tasdiqlamaguncha shajarada hech narsa oʻzgarmaydi.'), royxat,
    h('form.admin-f', { onsubmit: async (e) => { e.preventDefault(); if (!ism.value.trim()) return ism.focus(); q.disabled = true; try { const n = await S.yordamchiOch(sh.server); sh.yordamchilar.push({ n, ism: ism.value.trim(), shox: shox.value, ochiq: 1 }); ozgar({ chiz: false }); clearTimeout(serverVaqti); await havolaniYangila(); adminlarOyna(n); } catch (x) { q.disabled = false; xatoKorsat(x); } } },
      h('b', 'Kichik admin qoʻshish'), h('label.maydoncha', { for: 'admin-ism' }, h('span', 'Kim'), ism), h('label.maydoncha', { for: 'admin-shox' }, h('span', 'Nimani oʻzgartira oladi'), shox), h('div.qator', q)), xabarQism(),
    h('div.topshir', h('b', 'Bosh adminlik'), h('p', sh.topshir ? `${A(sh.topshir.kimga)} hali qabul qilmagan.` : 'Shajarani akangiz yoki boshqa qarindoshingiz yuritsa, unga topshiring.'), h('div.qator', h('button.tugma', { type: 'button', onclick: topshirOyna }, sh.topshir ? 'Havolasini koʻrish' : 'Boshqa odamga topshirish'))),
    h('details', h('summary', 'Bosh admin havolasi'), h('p', 'Tasdiqsiz oʻzgartiradi. Faqat oʻzingizning boshqa telefoningiz uchun, hech kimga bermang. Telefon yoʻqolsa, shajarani shu havola qaytaradi: uni oʻzingizga yuborib qoʻying.'), h('div.qator', h('button.tugma', { type: 'button', onclick: () => nusxaMatn(S.tahrirHavolasi(sh.server, alifbo.krill), 'Bosh admin havolasi nusxalandi') }, 'Nusxalash'))));
}

/* ---------- bosh adminlikni topshirish ----------
 * 1) Bosh admin kimga topshirishini yozadi, shajaraga «topshir» belgisi tushadi va #b= havola chiqadi.
 * 2) U odam ochib qabul qiladi: shajara endi uniki («bosh»), yuborgan odam esa kichik admin boʻlib yoziladi.
 * 3) Yuborgan odamning telefoni buni keyingi ochilishda koʻradi va oʻzi kichik adminga oʻtadi. Kaliti zaxira boʻlib qoladi:
 *    yangi egasi telefonini yoʻqotsa, shajarani shu kalit qaytaradi. */
const boshqaniki = (sh, sv) => !!sh.bosh && sh.bosh.kod !== sv.kod;
const yangiKod = () => M.yangiId() + M.yangiId();
const adminHavola = (sayt, { matn, gap }) => { // yuborish, nusxalash, telegramsiz odam uchun
  const m = (BOT && botHavola(sayt)) || sayt;
  return { m, tugmalar: [ulashaOladi ? h('button.soz', { type: 'button', onclick: () => ulash({ title: A(st.sh.nom), text: matn, url: m }) }, 'Havolasini yuborish') : null, h('button.soz', { type: 'button', onclick: () => nusxaMatn(m, gap) }, 'Nusxalash'), m !== sayt ? h('button.soz', { type: 'button', onclick: () => nusxaMatn(sayt, 'Brauzerda ochiladigan havola nusxalandi') }, 'Telegramsiz odam uchun') : null] };
};
function topshirOyna() {
  const sh = st.sh, t = sh.topshir;
  if (t) {
    const { m, tugmalar } = adminHavola(S.topshirHavolasi(sh.server, alifbo.krill), { matn: A(`${t.kimga}, «${sh.nom}» shajarasini endi siz yuriting. Havola faqat siz uchun:`), gap: 'Topshirish havolasi nusxalandi' });
    return oynaOch('Bosh adminlikni topshirish', h('div.admin-q.yangi', h('b', `${A(t.kimga)} qabul qilishi kutilmoqda`), h('small', 'Havolani faqat unga yuboring. U ochib, «Qabul qilaman» ni bossa, bosh admin boʻladi. Ungacha hammasi sizda.'),
      h('input', { type: 'text', readonly: true, value: m, 'aria-label': `${A(t.kimga)} uchun topshirish havolasi`, onfocus: (e) => e.target.select() }), h('div.qator.kichik', tugmalar,
        h('button.soz.xavf', { type: 'button', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { await S.yordamchiYop(sh.server, t.n).catch(() => {}); delete sh.topshir; delete sh.server.topshirdi; ozgar(); clearTimeout(serverVaqti); await havolaniYangila(); if (st.sh === sh) { oynaYop(); xabar('Topshirish bekor qilindi'); } } catch (x) { b.disabled = false; xatoKorsat(x); } } }, 'Bekor qilish'))));
  }
  const kim = h('input', { id: 'top-kim', type: 'text', maxlength: M.CHEK.ism, placeholder: 'Masalan: Jasur akam', autocomplete: 'off' }), men = h('input', { id: 'top-men', type: 'text', maxlength: M.CHEK.ism, value: A(sh.bosh?.ism || (siz() ? sh.odamlar[siz()].ism : '')), placeholder: 'Ismingiz', autocomplete: 'off' });
  const b = h('button.tugma.asosiy', 'Havola tayyorlash');
  oynaOch('Bosh adminlikni topshirish', h('p', 'Shajarani endi boshqa odam yuritadi: oʻzgarishlarni u tasdiqlaydi, kichik adminlar ham unga oʻtadi. Siz kichik admin boʻlib qolasiz, yozganlaringiz joyida turadi.'),
    h('form.admin-f', { onsubmit: async (e) => {
      e.preventDefault(); if (!kim.value.trim()) return kim.focus(); if (!men.value.trim()) return men.focus(); b.disabled = true;
      try {
        sh.server ||= await S.yarat(sh, { yashir: true });
        const n = await S.yordamchiOch(sh.server); sh.topshir = { kod: yangiKod(), kimga: kim.value.trim(), kimdan: men.value.trim(), n, v: Date.now() }; sh.server.topshirdi = sh.topshir.kod;
        ozgar(); clearTimeout(serverVaqti); if (await havolaniYangila()) topshirOyna(); else { delete sh.topshir; b.disabled = false; }
      } catch (x) { b.disabled = false; xatoKorsat(x); }
    } }, h('label.maydoncha', { for: 'top-kim' }, h('span', 'Kimga topshirasiz'), kim), h('label.maydoncha', { for: 'top-men' }, h('span', 'Sizning ismingiz, unga koʻrinadi'), men), h('div.qator', b)));
}
/** Bosh adminlik boshqaga oʻtgan: shu telefondagi shajara kichik admin nusxasiga aylanadi. */
async function kichikBol(r) {
  const sh = st.sh, sv = sh.server, b = r.sh.bosh; clearTimeout(serverVaqti); clearTimeout(saqlashVaqti);
  const y = M.nusxa(toza(sv.ozgargan ? sh : r.sh)); // yuborilmay qolgan oʻzgarishi boʻlsa, u taklifga aylanadi
  Object.assign(y, { id: sh.id, men: sh.men, asos: toza(r.sh), yuborilgan: [], server: { id: sv.id, A: sv.A, V: sv.V, ver: r.server.ver, yashir: sv.yashir, hamkor: sv.hamkor, rol: 'kichik', n: b.n, J: await S.yordamchiKaliti(sv, b.n), shox: '', zaxira: 1, bosh: b.ism } });
  await O.saqla(y); if (st.sh !== sh) return;
  await yonalt();
  oynaOch('Bosh admin almashdi', h('p', h('b', A(b.ism)), ' bosh adminlikni qabul qildi. Endi siz kichik adminsiz: shajarani toʻldirasiz va «Bosh adminga yuborish» ni bosasiz, u tasdiqlaydi.'), h('p.eslatma', 'U telefonini yoʻqotsa, menyudagi «Bosh adminlikni qaytarish» orqali shajarani oʻzingizga olasiz.'), h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: oynaYop }, 'Tushunarli')));
}
function qabulOyna() {
  const { r } = st.qabul, t = r.sh.topshir, b = h('button.tugma.asosiy', { type: 'button', onclick: async () => { b.disabled = true; b.textContent = 'Qabul qilinmoqda…'; try { await qabulQil(st.qabul); } catch (e) { b.disabled = false; b.textContent = 'Qabul qilaman'; xatoKorsat(e); } } }, 'Qabul qilaman');
  oynaOch('Sizga bosh adminlik topshirilyapti', h('p', h('b', A(t.kimdan)), ` «${A(r.sh.nom)}» ni yuritishni sizga topshirmoqda. Unda ${r.sh.tartib.length} kishi bor.`),
    h('ul.ozg', h('li', 'Shajarani siz toʻldirasiz va tuzatasiz'), h('li', 'Kichik adminlar yuborgan oʻzgarishlarni siz tasdiqlaysiz'), h('li', `${A(t.kimdan)} kichik admin boʻlib qoladi`)),
    h('p.eslatma', 'Zaxira kaliti unda turadi: telefoningiz yoʻqolsa, shajarani qaytarib beradi.'), h('div.qator', b, h('button.tugma', { type: 'button', onclick: oynaYop }, 'Keyinroq')));
}
async function qabulQil({ r, eski }) {
  const eskiN = eski?.server.rol === 'kichik' ? eski.server.n : 0, kod = r.sh.topshir.kod; let y;
  for (let i = 0; ; i++) {
    const t = r.sh.topshir; if (t?.kod !== kod) throw new Error('Topshirish bekor qilingan. Yangi havola soʻrang.');
    y = eski?.asos ? qolla(r.sh, farq(eski.asos, eski)).sh : M.nusxa(r.sh); // oldin kichik admin boʻlgan: yuborilmagan ishi ham kiradi
    y.bosh = { kod, ism: t.kimga, n: t.n }; delete y.topshir;
    y.yordamchilar = [...(r.sh.yordamchilar || []).filter((x) => x.n !== t.n && x.n !== eskiN), { n: t.n, ism: t.kimdan, shox: '', ochiq: 1 }];
    y.tarix = r.sh.tarix || []; tarixQosh(y, { ism: t.kimdan, ish: [['b', t.kimga]] });
    try { y.server = await S.yangila(y, { ...r.server, kod, hamkor: true, yashir: eski?.server.yashir ?? true }); break; } catch (e) { if (e.kod !== 409 || i > 2) throw e; r = await S.ochQisqa('t', `${r.server.id}.${r.server.A}`); }
  }
  if (eskiN) await S.yordamchiYop(y.server, eskiN).catch(() => {});
  await S.xabarOchir(y.server).catch(() => {}); // xabarlar oldingi bosh adminga borardi, yangisi oʻzi yoqadi
  y.id = eski?.id || yangiKod(); await O.saqla(y); O.mustahkamla(); history.replaceState(null, '', `#s=${y.id}`); await yonalt();
  if (!siz()) odamlarOyna({ sarlavha: 'Siz kimsiz?', f: buMen });
  xabar('Endi bu shajaraning bosh admini siz');
}
/** Topshirgan odam shajarani qaytarib oladi: yangi egasi telefonini yoʻqotgan yoki yurita olmayapti. */
function qaytarOyna() {
  const sh = st.sh, sv = sh.server, kim = A(sv.bosh || 'Bosh admin');
  const b = h('button.tugma.asosiy', { type: 'button', onclick: async () => {
    b.disabled = true;
    try {
      const meniki = yuborilmagan(), kutgan = sh.yuborilgan.flatMap((t) => t.takliflar), r = await S.ochQisqa('t', `${sv.id}.${sv.A}`), n = await S.yordamchiOch(r.server), men = r.sh.yordamchilar?.find((x) => x.n === sv.n), kod = yangiKod();
      const y = qolla(qolla(r.sh, kutgan).sh, meniki).sh, ism = men?.ism || 'Oldingi bosh admin'; delete y.topshir;
      y.bosh = { kod, ism, n }; y.yordamchilar = [...(r.sh.yordamchilar || []).filter((x) => x.n !== sv.n), { n, ism: r.sh.bosh?.ism || 'Kichik admin', shox: '', ochiq: 1 }];
      y.tarix = r.sh.tarix || []; tarixQosh(y, { ism: r.sh.bosh?.ism || 'Bosh admin', ish: [['b', ism]] });
      y.server = await S.yangila(y, { ...r.server, kod, hamkor: sv.hamkor, yashir: sv.yashir ?? true }); await S.yordamchiYop(y.server, sv.n).catch(() => {}); await S.xabarOchir(y.server).catch(() => {});
      Object.assign(y, { id: sh.id, men: sh.men }); await O.saqla(y); await yonalt(); xabar('Bosh admin yana siz');
    } catch (e) { b.disabled = false; xatoKorsat(e); }
  } }, 'Qaytarib olish');
  oynaOch('Bosh adminlikni qaytarish', h('p', `Hozir bosh admin: ${kim}. U telefonini yoʻqotgan yoki shajarani yurita olmayotgan boʻlsa, bosh adminlikni oʻzingizga oling. ${kim} kichik admin boʻlib qoladi.`), h('div.qator', b, h('button.tugma', { type: 'button', onclick: oynaYop }, 'Bekor')));
}
/** Kichik admin birinchi marta kirdi: nima qilishini aytamiz, oʻzini belgilab oladi. */
function kichikKirish() {
  if (!st.sh) return;
  const x = st.sh.server.shox;
  oynaOch('Siz kichik adminsiz', h('ol.ozg', h('li', x && st.sh.odamlar[x] ? `Odamni bosing va bilganingizni yozing. Sizga ${gaplar.ega(ismi(x))} avlodi berilgan.` : 'Odamni bosing va bilganingizni yozing.'), h('li', 'Tepada chiqadigan «Bosh adminga yuborish» tugmasini bosing.'), h('li', 'Bosh admin tasdiqlasa, yozganingiz hammada koʻrinadi.')),
    h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: () => { oynaYop(); if (!siz()) odamlarOyna({ sarlavha: 'Siz kimsiz?', f: buMen }); } }, 'Boshlash')));
}
/** Roʻyxatga qaytish. Kichik adminning ishi yuborilmay qolib ketmasin: bir marta soʻraymiz. */
let chiqishSoraldi = '';
function royxatga() {
  const k = st.sh && `${st.sh.id}-${st.ozg}`, n = st.sh ? yuborilmagan().length : 0; if (!n || chiqishSoraldi === k) return yoL('#');
  chiqishSoraldi = k;
  oynaOch('Yuborib qoʻyasizmi?', h('p', `${n} ta oʻzgarish hali faqat shu telefonda. Yuborsangiz, bosh admin koʻradi va tasdiqlaydi.`), h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: taklifYuborOyna }, 'Koʻrib yuborish'), h('button.tugma', { type: 'button', onclick: () => { oynaYop(); yoL('#'); } }, 'Keyinroq')));
}

/* ---------- sulola hisobi va tekshiruv ---------- */
const XATO_MATNI = {
  'vafot-oldin': (x) => `${ismi(x.id)}: vafot yili tugʻilgan yilidan oldin`, 'uzun-umr': (x) => `${ismi(x.id)}: umri ${x.n} yil chiqyapti`, 'ota-jinsi': (x) => `${ismi(x.id)} ota, lekin ayol deb belgilangan`, 'ona-jinsi': (x) => `${ismi(x.id)} ona, lekin erkak deb belgilangan`,
  'yosh-ota': (x) => (x.n < 0 ? `${ismi(x.id)} farzandi ${ismi(x.id2)}dan keyin tugʻilgan` : `${ismi(x.id)} farzandi ${ismi(x.id2)} tugʻilganda ${x.n} yoshda`), 'keksa-ota': (x) => `${ismi(x.id)} farzandi ${ismi(x.id2)} tugʻilganda ${x.n} yoshda`, 'vafotdan-keyin': (x) => `${ismi(x.id2)} ${gaplar.ega(ismi(x.id))} vafotidan keyin tugʻilgan`,
  'juft-jinsi': (x) => `${ismi(x.id)} va ${ismi(x.id2)}: er-xotin, lekin jinsi bir xil`, 'ism-jinsi': (x) => `${ismi(x.id)}: ismi ${x.j === 'a' ? 'ayollarniki' : 'erkaklarniki'}ga oʻxshaydi, jinsini tekshiring`, takror: (x) => `${ismi(x.id)} ikki marta yozilgan boʻlishi mumkin`,
};
function hisobOyna() {
  const sh = st.sh, x = hisob(sh), tan = (id, matn) => h('button.odamcha', { type: 'button', onclick: () => { oynaYop(); if (st.korinish !== 'daraxt') korinishga('daraxt'); tanla(id); } }, matn || ismi(id));
  const otkazilgan = new Set(esla('togri')[shKalit()] || []), xatolar = st.tahrir ? tekshir(sh).filter((z) => !otkazilgan.has(z.kalit)) : [], eng = Math.max(...x.qavat, 1);
  const son = (n, nom) => h('div', h('b', String(n)), h('span', nom)), qator = (nom, e) => (e ? [h('dt', nom), h('dd', e)] : []);
  oynaOch(A(sh.nom) || 'Sulola hisobi',
    h('div.sonlar', son(x.jami, 'kishi'), son(x.avlod, 'avlod'), son(x.oila, 'oila'), son(x.erkak, 'erkak'), son(x.ayol, 'ayol'), son(x.vafot, 'vafot etgan')),
    xatolar.length ? h('section.tekshiruv', h('h3', `Tekshirib chiqing: ${xatolar.length}`), xatolar.slice(0, 30).map((z) => h('div', h('button.soz', { type: 'button', onclick: () => { oynaYop(); if (st.korinish !== 'daraxt') korinishga('daraxt'); tanla(z.id); } }, XATO_MATNI[z.tur](z)), h('button.yop', { type: 'button', 'aria-label': 'Toʻgʻri, qayta koʻrsatma', title: 'Toʻgʻri, qayta koʻrsatma', onclick: () => { yodla('togri', [...otkazilgan, z.kalit]); hisobOyna(); } }, '×')))) : st.tahrir && x.jami > 3 ? h('p.yaxshi', 'Yozuvlarda ziddiyat topilmadi.') : null,
    x.avlod > 1 ? h('section', h('h3', 'Avlodlar boʻyicha'), h('ol.qavatlar', x.qavat.map((n, i) => h('li', h('span', `${i + 1}-avlod`), h('i', { style: `width:${Math.max(3, (n / eng) * 100)}%` }), h('b', String(n)))))) : null,
    h('dl.faktlar', qator('Eng koʻp farzandli', x.serfarzand && x.serfarzand.v > 1 ? [tan(x.serfarzand.id), ` ${x.serfarzand.v} farzand`] : null), qator('Eng qadimgi yil', x.qadimgi ? [tan(x.qadimgi.id), ` ${-x.qadimgi.v}`] : null), qator('Eng uzoq umr', x.uzun ? [tan(x.uzun.id), ` ${x.uzun.v} yil`] : null),
      qator('Koʻp qoʻyilgan ismlar', x.ismlar.length ? x.ismlar.map((e) => `${A(e.v)} (${e.n})`).join(', ') : null), qator('Koʻp uchragan joylar', x.joylar.length ? x.joylar.map((e) => `${A(e.v)} (${e.n})`).join(', ') : null)),
    st.rol === 'bosh' ? h('div.qator', h('button.tugma', { type: 'button', onclick: nomOyna }, 'Nomini oʻzgartirish')) : null, h('p.eslatma', 'Hisob faqat shu telefonda qilinadi.'));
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
function hammasiga(tez, chet = 34) {
  const b = bosh(), j = st.jl;
  const k = Math.min(1.15, (b.w - 68) / j.kenglik, (b.h - b.ust - chet * 2) / j.balandlik);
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
  if (st.jl.xarita.size <= 12 && Math.min((b.w - 68) / j.kenglik, (b.h - b.ust - 36) / j.balandlik) > 0.58) return hammasiga(tez, 18); // past ekran: kichik oila oxirigacha koʻrinsin
  bor(b.w / 2 - j.ildiz.x * 0.76, b.ust + 30, 0.76, tez);
}
function odamga(id, { majbur = false, tepa = 50 } = {}) {
  const t = st.jl?.xarita.get(id); if (!t) return;
  const b = bosh(), x = t.x * kor.k + kor.x, y = t.y * kor.k + kor.y, c = 70;
  if (!majbur && x > c && x < b.w - c && y > b.ust + tepa && y < b.h - 100) return;
  const k = Math.max(kor.k, 0.6);
  bor(b.w / 2 - t.x * k, b.ust + (b.h - b.ust) * 0.45 - t.y * k, k); // tepadagi savol kartasi ostida qolmasin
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
  try { svg.setPointerCapture(e.pointerId); } catch { /* barmoq allaqachon koʻtarilgan */ }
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
  if (j) tanla(j.dataset.juft); else if (o) tanla(o.dataset.id); else if (klaviaturaOchiq()) klaviaturaYop(); else yopPanel(); // yozayotganda tashqariga tegib ketilsa, panel yopilmaydi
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
  toldir(tx);
  if (st.manba === 'namuna') tx.append(h('div.koruvchi', h('span', 'Namuna shajara. Insonni bosing: u haqda oʻqiysiz.'), h('button', { type: 'button', onclick: nusxaOl }, 'Oʻzimnikini boshlash')));
  else if (st.qabul) tx.append(h('div.yordam.muhim', h('b', 'Bu shajaraning bosh adminligi sizga topshirilyapti'), h('div', h('button.tugma.asosiy', { type: 'button', onclick: qabulOyna }, 'Koʻrish'))));
  else if (!st.tahrir) tx.append(siz() ? h('div.koruvchi', h('span', `Siz: ${ismi(siz())}. Insonni bosing, u sizga kim boʻlishi chiqadi.`), h('button', { type: 'button', onclick: nusxaOl }, 'Nusxa olib davom ettirish'))
    : h('div.koruvchi', h('span', 'Oʻzingizni toping: kim sizga kim boʻlishini aytamiz.'), h('button', { type: 'button', onclick: () => odamlarOyna({ sarlavha: 'Siz kimsiz?', f: buMen }) }, 'Men kimman?')));
  else { const k = yordamKarta(); if (k) tx.append(k); }
  if (st.yigiq.size > 1) tx.append(h('button.chip', { type: 'button', onclick: () => { st.yigiq = new Set(); st.ochiq = true; daraxtChiz(); hammasiga(); } }, 'Hamma shoxlarni ochish'));
  if (toliq !== st.ildiz) tx.append(h('button.chip', { type: 'button', onclick: () => { st.ildiz = toliq; daraxtChiz(); boshiga(); } }, `↑ ${ismi(toliq)}gacha koʻrsatish`));
}
function chizHammasi() {
  const av = Math.max(1, hisob(st.sh).avlod);
  toldir($('#nom'), h('b', A(st.sh.nom) || 'Nomsiz shajara'), h('small', `${st.sh.tartib.length} kishi · ${av} avlod`)); orqagaTugma();
  document.title = `${A(st.sh.nom) || 'Shajara'} · talaba.me`;
  if (st.korinish === 'daraxt') daraxtChiz(); else yettiChiz();
  xatTugma();
}
/** Daraxt ustidagi bitta yoʻl-yoʻriq: zaxira eslatmasi yoki shajarani toʻldiradigan keyingi savol. */
function yordamKarta() {
  const sh = st.sh, n = sh.tartib.length, x = (gap, f) => h('button.yop', { type: 'button', 'aria-label': gap, title: gap, onclick: f }, '×');
  if (st.takliflar.length) {
    const bir = st.takliflar.length === 1 ? st.takliflar[0] : null, jami = taklifSoni();
    return h('div.yordam.muhim', h('b', bir ? `${A(adminIsmi(bir.n))}: ${jami} ta oʻzgarish taklif qildi` : `${jami} ta oʻzgarish tasdiq kutmoqda`), h('div', h('button.tugma.asosiy', { type: 'button', onclick: takliflarOyna }, 'Koʻrib chiqish')));
  }
  if (st.rol === 'kichik') {
    const y = yuborilmagan().length;
    if (y) return h('div.yordam.muhim', h('b', `${y} ta oʻzgarish hali yuborilmagan`), h('div', h('button.tugma.asosiy', { type: 'button', onclick: taklifYuborOyna }, 'Bosh adminga yuborish')));
    const k = sh.yuborilgan.reduce((a, t) => a + t.takliflar.length, 0);
    if (k && !st.sh.korildi) return h('div.yordam', h('b', `${k} ta oʻzgarish bosh admin tasdigʻini kutmoqda`), x('Yopish', () => { st.sh.korildi = true; daraxtChiz(); }));
  }
  if (sh.topshir && st.topYop !== sh.topshir.kod) return h('div.yordam', h('b', `${A(sh.topshir.kimga)} bosh adminlikni hali qabul qilmagan`), x('Yopish', () => { st.topYop = sh.topshir.kod; daraxtChiz(); }), h('div', h('button.tugma.asosiy', { type: 'button', onclick: topshirOyna }, 'Havolasini yuborish')));
  if (!BOT && !sh.server && n - (esla('zaxira')[shKalit()] || 0) >= 12) return h('div.yordam', h('b', `${n} kishi yozildi. Telefon yoʻqolsa ham shajara qolsin.`), x('Keyinroq', () => { yodla('zaxira', n); daraxtChiz(); }), h('div', h('button.tugma.asosiy', { type: 'button', onclick: ulashOyna }, 'Zaxira olish')));
  if (st.otkaz > 2) return null;
  const kim = siz() || sh.men || sh.tartib[0], otkazilgan = new Set(esla('otkaz')[shKalit()] || []), s = keyingiSavol(sh, kim, otkazilgan, mumkin);
  if (!s) return null;
  return h('div.yordam', h('b', savolMatni(s)), x('Oʻtkazib yuborish', () => { yodla('otkaz', [...otkazilgan, s.kalit]); st.otkaz++; daraxtChiz(); }),
    h('div', h('button.tugma.asosiy', { type: 'button', onclick: () => { tanla(s.id); panelRejim = { tur: s.tur }; panelChiz(); } }, 'Yozish'), h('button.tugma', { type: 'button', onclick: () => sora(s.id, s.tur) }, 'Kattalardan soʻrash')));
}
const savolMatni = ({ id, tur }) => `${id === siz() ? 'Sizning' : gaplar.ega(ismi(id))} ${{ ota: id === siz() ? 'otangiz kim?' : 'otasi kim?', ona: id === siz() ? 'onangiz kim?' : 'onasi kim?', birodar: id === siz() ? 'aka-uka, opa-singillaringiz bormi?' : 'aka-uka, opa-singillari bormi?', farzand: id === siz() ? 'farzandlaringiz bormi?' : 'farzandlari bormi?', juft: id === siz() ? 'turmush oʻrtogʻingiz kim?' : 'turmush oʻrtogʻi kim?' }[tur]}`;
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
  toldir($('#yetti'), h('div.yetti-ich', h('header', h('h1', bormi === 7 ? 'Yetti ota toʻliq' : `Yettidan ${bormi} tasi maʼlum`),
    h('p', !st.tahrir ? 'Ismni bosing: u haqda oʻqiysiz.' : bormi === 7 ? 'Endi aka-uka, amaki va ammalarni ham daraxtga qoʻshsangiz, qarindoshlik toʻliq koʻrinadi.' : 'Oʻzingizdan boshlab bittalab yozing. Bilmaganingizni yoshi katta qarindoshingizdan soʻrang.'),
    h('div.yetti-tanlov', h('label', { for: 'yetti-kim' }, 'Kimning otalari'), tanlov, h('div.tanla', { role: 'group', 'aria-label': 'Tomon' }, [['ota', 'Ota tomon'], ['ona', 'Ona tomon']].map(([k, s]) => h('button', { type: 'button', 'aria-pressed': String(st.tomon === k), onclick: () => { st.tomon = k; yettiChiz(); } }, s))))), royxat));
}
async function sora(kim, tur) {
  const ega = gaplar.ega(ismi(kim));
  const savol = { ota: `${ega} otasining ismi nima boʻlgan? Bilsangiz, tugʻilgan yili va qayerdan boʻlganini ham yozib yuboring.`, ona: `${ega} onasining ismi nima boʻlgan? Bilsangiz, tugʻilgan yili va qayerdan boʻlganini ham yozib yuboring.`,
    birodar: `${ega} aka-uka va opa-singillari kimlar boʻlgan? Har birini alohida qatorga, kattasidan boshlab yozib yuboring. Masalan: Ali 1950`, juft: `${ega} turmush oʻrtogʻining ismi nima? Bilsangiz, tugʻilgan yilini ham yozib yuboring.`, farzand: `${ega} farzandlari kimlar? Har birini alohida qatorga, kattasidan boshlab yozib yuboring. Masalan: Ali 1975` }[tur];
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
  const id = st.tanlangan;
  $('#panel').hidden = true; document.body.classList.remove('panelda'); $('#panel').classList.remove('baland'); st.tanlangan = ''; panelRejim = null;
  if (st.korinish !== 'daraxt' || !st.sh) return;
  daraxtChiz();
  if (telefon.matches) odamga(id, { tepa: 190 }); // panel ochiqligida tepaga taqalgan odam ota-onasi bilan koʻrinsin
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
  if (!mumkin(o.id)) toldir(p, boshi, korPanel(o)); else if (panelRejim) toldir(p, boshi, qoshPanel(o)); else toldir(p, boshi, tahrirPanel(o));
  p.scrollTop = 0;
}
/** Telefonda panelni sarlavhasidan ushlab pastga tortsa yopiladi, yuqoriga tortsa kattalashadi. */
function sudra(e) {
  if (!telefon.matches || klaviaturaOchiq() || e.target.closest('button')) return;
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
function naslMatn(o) {
  const n = nasli(st.sh, o.id); if (n.jami < 2) return null;
  const nom = ['farzand', 'nabira', 'evara', 'chevara'];
  return h('p.nasl', h('b', `Nasli ${n.jami} kishi`), `: ${n.qavat.map((x, i) => `${x} ${nom[i] || `${i + 1}-avlod`}`).join(', ')}`);
}
/** Ism bilan belgilangan jins mos kelmasa, xotirjam eslatadi. */
function jinsOgoh(o) {
  const g = jinsAniqla(o.ism); if (!g.j || g.j === o.j || g.ishonch < 0.93) return null;
  return h('p.ogoh', `«${A(o.ism)}» odatda ${g.j === 'a' ? 'ayollar' : 'erkaklar'} ismi. Jinsi toʻgʻri belgilanganini tekshiring.`);
}
function korPanel(o) {
  const mal = [M.yillar(o), A(o.joy)].filter(Boolean).join(' · ');
  return h('div.p-ich', mal ? h('p.mal', mal) : null, o.izoh ? h('p.izoh', A(o.izoh)) : null, o.rasm && st.manba === 'namuna' ? h('p.eslatma', 'Portret rassom tasavvuri, sunʼiy intellekt yordamida chizilgan.') : null, naslMatn(o), qarindoshlar(o), koruvTugma(o), st.tahrir ? h('p.eslatma', 'Bu odam sizga berilgan shoxdan tashqarida. Oʻzgartirish kerak boʻlsa, bosh adminga ayting.') : null, st.manba !== 'namuna' && o.id !== siz() ? h('button.tugma', { type: 'button', onclick: () => buMen(o.id) }, 'Bu men') : null);
}
/** Oʻzini belgilash: tuzuvchi shajaraning oʻzida, boshqalar faqat shu qurilmada. */
function buMen(id) {
  if (st.tahrir && !mehmon()) { belgila(); st.sh.men = id; st.siz = ''; ozgar(); } else { st.siz = id; yodla('men', id); chizHammasi(); }
  if (!$('#panel').hidden) panelChiz(); else if (st.korinish === 'daraxt') odamga(id, { majbur: true });
}

const QOSH = { farzand: 'Farzand', juft: 'Turmush oʻrtogʻi', ota: 'Otasi', ona: 'Onasi', birodar: 'Aka-uka, opa-singil' };
function jinsTanla(qiymat, f, nomlar = ['Erkak', 'Ayol']) {
  const n = 'j' + Math.random().toString(36).slice(2);
  return h('div.segment', { role: 'radiogroup', 'aria-label': 'Jinsi' }, ['e', 'a'].map((j, i) => h('label', h('input', { type: 'radio', name: n, value: j, checked: qiymat === j, onchange: () => f(j) }), h('span', nomlar[i]))));
}
/** Ism yozilganda jinsini oʻzi belgilaydi. Ishonchi yetmasa belgilamaydi va soʻraydi. Odam oʻzi bossa, aralashmaydi. */
function jinsQul(inp, seg, f) {
  let qol = false, hozir = seg.querySelector(':checked')?.value || '';
  const gap = h('p.jins-gap', { role: 'status' });
  const qoy = (j) => { hozir = j; for (const x of seg.querySelectorAll('input')) x.checked = x.value === j; f(j); };
  seg.addEventListener('change', (e) => { qol = true; hozir = e.target.value; gap.textContent = ''; gap.classList.remove('ogoh'); const g = jinsAniqla(inp.value); if (g.j && g.j !== hozir && g.ishonch >= 0.93) { gap.textContent = `«${A(inp.value.trim())}» odatda ${g.j === 'a' ? 'ayollar' : 'erkaklar'} ismi.`; gap.classList.add('ogoh'); } });
  const yur = () => { if (qol) return; const g = inp.value.trim().length < 2 ? { j: '' } : jinsAniqla(inp.value); if (g.j !== hozir) qoy(g.j); gap.textContent = ''; gap.classList.remove('ogoh'); };
  inp.addEventListener('input', yur);
  return { gap, tozala: () => { qol = false; qoy(''); }, tekshir: () => { if (hozir) return true; gap.textContent = 'Ismidan bilib boʻlmadi. Jinsini tanlang.'; gap.classList.add('ogoh'); seg.classList.add('kerak'); setTimeout(() => seg.classList.remove('kerak'), 900); return false; } };
}
/** Bir nechta farzand yoki aka-ukani birdan yozish. Kattalar yuborgan roʻyxatni shu yerga qoʻyish ham mumkin. */
function birdanPanel(o) {
  const sh = st.sh, tur = panelRejim.tur, juft = M.juftlar(sh, o.id), ozgargan = new Map(); let q = [];
  const ikkinchi = tur === 'farzand' && juft.length ? h('select', { id: 'birdan-juft' }, juft.map((x) => h('option', { value: x }, ismi(x))), h('option', { value: '' }, 'Koʻrsatilmagan')) : null;
  const koz = h('div.birdan-koz'), tugma = h('button.tugma.asosiy', { disabled: true }, 'Qoʻshish');
  const chiz = () => {
    q = odamlarniOqi(t.value).slice(0, 60); q.forEach((x) => { if (ozgargan.has(x.ism)) x.j = ozgargan.get(x.ism); });
    const nom = (j) => (j === 'a' ? 'qiz' : j === 'e' ? 'oʻgʻil' : 'qizmi, oʻgʻil?');
    toldir(koz, ...q.map((x) => h(`button.birdan-q${x.j === 'a' ? '.ayol' : x.j ? '' : '.nomalum'}`, { type: 'button', 'aria-label': `${A(x.ism)}, ${nom(x.j)}. Almashtirish uchun bosing`, onclick: () => { ozgargan.set(x.ism, x.j === 'e' ? 'a' : 'e'); chiz(); } }, h('b', A(x.ism)), h('span', [nom(x.j), M.yillar(x)].filter(Boolean).join(' · ')))));
    const n = q.filter((x) => !x.j).length;
    tugma.disabled = !q.length || n > 0; tugma.textContent = n ? `${n} kishining jinsini belgilang` : q.length ? `${q.length} kishini qoʻshish` : 'Qoʻshish';
  };
  const t = h('textarea', { id: 'birdan-matn', rows: 5, maxlength: 6000, placeholder: A('Ali 1950\nVali 1953–2010\nOygul'), autocomplete: 'off', oninput: chiz });
  queueMicrotask(() => { if (t.isConnected) t.focus({ preventScroll: true }); });
  $('#panel').classList.add('baland');
  return h('form.p-ich', { onsubmit: (e) => {
    e.preventDefault(); if (!q.length) return;
    belgila();
    // «Kattasidan boshlab» yozilgani uchun tartib aniq. Yillari teskari boʻlsa, tartibga ishonmaymiz
    const y = q.map((x) => M.yilSoni(x.t)).filter(Boolean), aniq = y.every((x, i) => !i || x >= y[i - 1]) ? 1 : 0;
    for (const { ism, j, t: yil, v } of q) { const m = { ism, j, t: yil, v, s: aniq }; if (tur === 'farzand') M.farzandQosh(sh, o.id, m, ikkinchi?.value || ''); else M.birodarQosh(sh, o.id, m); }
    st.yigiq.delete(o.id); $('#panel').classList.remove('baland'); panelRejim = null; ozgar(); tanla(o.id); xabar(`${q.length} kishi qoʻshildi`, 'Qaytarish', qaytar);
  } }, rejimTanla(), h('label.maydoncha', { for: 'birdan-matn' }, h('span', 'Har qatorga bitta ism, kattasidan boshlab. Yilini ham yozsa boʻladi.'), t), koz, q.length ? null : h('p.eslatma', 'Jinsi notoʻgʻri chiqsa, ismning ustiga bosing.'),
  ikkinchi ? h('label.maydoncha', { for: 'birdan-juft' }, h('span', o.j === 'a' ? 'Otasi' : 'Onasi'), ikkinchi) : null,
  h('div.qator.p-amal', tugma, h('button.tugma', { type: 'button', onclick: () => { $('#panel').classList.remove('baland'); panelRejim = null; panelChiz(); } }, 'Bekor')));
}
const rejimTanla = () => h('div.tanla', { role: 'group', 'aria-label': 'Qanday yozasiz' }, [[false, 'Bittalab'], [true, 'Birdan koʻp']].map(([b, s]) => h('button', { type: 'button', 'aria-pressed': String(!!panelRejim.birdan === b), onclick: () => { panelRejim.birdan = b; panelChiz(); } }, s)));
function qoshPanel(o) {
  if (panelRejim.birdan) return birdanPanel(o);
  const sh = st.sh, tur = panelRejim.tur, juft = M.juftlar(sh, o.id);
  let j = tur === 'juft' ? (o.j === 'a' ? 'e' : 'a') : tur === 'ona' ? 'a' : tur === 'ota' ? 'e' : '', yosh = '';
  const inp = h('input', { id: 'yangi-ism', type: 'text', maxlength: M.CHEK.ism, placeholder: 'Ismi', autocomplete: 'off', enterkeyhint: 'done' });
  const yil = h('input', { id: 'yangi-yil', type: 'text', maxlength: M.CHEK.yil, placeholder: 'Ixtiyoriy', inputmode: 'numeric', autocomplete: 'off' });
  const ikkinchi = tur === 'farzand' && juft.length ? h('select', { id: 'yangi-juft' }, juft.map((x) => h('option', { value: x }, ismi(x))), h('option', { value: '' }, 'Koʻrsatilmagan')) : null;
  const kop = tur === 'farzand' || tur === 'birodar';
  const seg = tur === 'farzand' ? jinsTanla(j, (x) => { j = x; }, ['Oʻgʻil', 'Qiz']) : null, qul = seg && jinsQul(inp, seg, (x) => { j = x; });
  // Aka, uka, opa yoki singil: bitta bosishda ham jinsi, ham kattaligi aniq boʻladi
  const tort = tur === 'birodar' ? h('div.tort', { role: 'radiogroup', 'aria-label': 'Kimi boʻladi' }, [['e', 'k', 'Akasi'], ['e', 'y', 'Ukasi'], ['a', 'k', 'Opasi'], ['a', 'y', 'Singlisi']].map(([jj, yy, nom]) => h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', 'data-j': jj, 'data-y': yy, onclick: () => { j = jj; yosh = yy; tortChiz(); } }, nom))) : null;
  const gap = h('p.jins-gap', { role: 'status' });
  const tortChiz = () => {
    const g = jinsAniqla(inp.value), a = M.yilSoni(yil.value), b = M.yilSoni(o.t), yy = yosh || (a && b && a !== b ? (a < b ? 'k' : 'y') : ''), jj = yosh ? j : g.j;
    for (const x of tort.children) { x.setAttribute('aria-checked', String(x.dataset.j === jj && x.dataset.y === yy)); x.classList.toggle('mos', !yosh && ((!!jj && x.dataset.j === jj) || (!jj && !!yy && x.dataset.y === yy))); }
    gap.textContent = yosh && g.j && g.j !== j && g.ishonch >= 0.93 ? `«${A(inp.value.trim())}» odatda ${g.j === 'a' ? 'ayollar' : 'erkaklar'} ismi.` : ''; gap.classList.toggle('ogoh', !!gap.textContent);
    return { jj, yy };
  };
  if (tort) for (const x of [inp, yil]) x.addEventListener('input', tortChiz);
  const f = h('form.p-ich', { onsubmit: (e) => {
    e.preventDefault();
    const ism = inp.value.trim(); if (!ism) return inp.focus();
    if (qul && !qul.tekshir()) return;
    if (tort) { const { jj, yy } = tortChiz(); if (!jj || !yy) { gap.textContent = 'Kimi boʻlishini tanlang: shunda qarindoshlik aniq chiqadi.'; gap.classList.add('ogoh'); return; } j = jj; yosh = yy; }
    if (tur === 'juft' || tur === 'ota' || tur === 'ona') { const g = jinsAniqla(ism); if (g.j && g.j !== j && g.ishonch >= 0.93 && gap.dataset.ism !== ism) { gap.dataset.ism = ism; gap.textContent = `«${A(ism)}» odatda ${g.j === 'a' ? 'ayollar' : 'erkaklar'} ismi. Toʻgʻri boʻlsa, yana bir marta bosing.`; gap.classList.add('ogoh'); return; } }
    belgila();
    const m = { ism, j, t: yil.value.trim() };
    const id = tur === 'farzand' ? M.farzandQosh(sh, o.id, m, ikkinchi?.value || '') : tur === 'juft' ? M.juftQosh(sh, o.id, m) : tur === 'birodar' ? M.birodarQosh(sh, o.id, m, yosh) : M.otaOnaQosh(sh, o.id, tur, m);
    st.yigiq.delete(o.id);
    const ekranda = (x) => !!st.jl?.xarita.has(x); // kuyovga yozilgan farzand qizning yonida koʻrinadi: shajara oʻz joyida qoladi
    st.ildiz = M.engTepa(sh, !st.ildiz || ekranda(o.id) || ekranda(sh.odamlar[id]?.ota) || ekranda(sh.odamlar[id]?.ona) ? st.ildiz || id : o.id);
    ozgar(); odamga(st.jl.xarita.has(id) ? id : o.id);
    if (kop) { inp.value = ''; yil.value = ''; qul?.tozala(); if (tort) { yosh = ''; j = ''; tortChiz(); } inp.focus(); xabar(`${A(ism)} qoʻshildi`, 'Qaytarish', qaytar); qoshilgan.append(h('li', A(ism))); } else { tanla(id); xabar(`${A(ism)} qoʻshildi`, 'Qaytarish', qaytar); }
  } }, kop ? rejimTanla() : null,
  h('label.maydoncha', { for: 'yangi-ism' }, h('span', 'Ismi'), inp),
  seg, qul?.gap, tort, gap,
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
    jinsTanla(o.j, (j) => { yoz('j', j); panelChiz(); }), jinsOgoh(o),
    h('div.ikki', maydon('t', 'Tugʻilgan yili', { inputmode: 'numeric' }), maydon('v', 'Vafot yili', { inputmode: 'numeric' })),
    h('label.belgi-q', h('input', { type: 'checkbox', checked: !!(o.o || o.v), disabled: !!o.v, onchange: (e) => yoz('o', e.target.checked ? 1 : 0) }), h('span', 'Vafot etgan (yili nomaʼlum boʻlsa ham belgilang)')),
    maydon('joy', 'Yashagan joyi', { placeholder: 'Qishloq, tuman yoki shahar' }),
    h('label.maydoncha', h('span', 'Izoh'), h('textarea', { rows: 3, maxlength: M.CHEK.izoh, placeholder: 'Kasbi, fazilati, oilada aytiladigan bir voqea', oninput: (e) => yoz('izoh', e.target.value, false) }, A(o.izoh))),
    h('div.qator.kichik', h('button.soz', { type: 'button', onclick: () => fayl.click() }, o.rasm ? 'Rasmni almashtirish' : 'Rasm qoʻyish'), o.rasm ? h('button.soz', { type: 'button', onclick: () => { yoz('rasm', ''); panelChiz(); } }, 'Rasmni olib tashlash') : null, fayl),
    naslMatn(o), qarindoshlar(o), koruvTugma(o),
    h('div.qator.kichik', o.id !== siz() ? h('button.soz', { type: 'button', onclick: () => buMen(o.id) }, 'Bu men') : null,
      aka ? [h('button.soz', { type: 'button', onclick: () => { belgila(); if (M.sur(sh, o.id, -1)) ozgar(); } }, '← Oldinga'), h('button.soz', { type: 'button', onclick: () => { belgila(); if (M.sur(sh, o.id, 1)) ozgar(); } }, 'Keyinga →')] : null,
      h('button.soz.xavf', { type: 'button', onclick: () => ochirOdam(o) }, 'Oʻchirish')));
}
function ochirOdam(o) {
  if (st.sh.tartib.length === 1) return xabar('Shajarada kamida bitta odam qoladi');
  belgila(); M.ochir(st.sh, o.id); yopPanel(); st.ildiz = st.sh.odamlar[st.ildiz] ? st.ildiz : '';
  ozgar(); xabar(`${A(o.ism) || "Odam"} oʻchirildi`, 'Qaytarish', qaytar);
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
  toldir(oyna, h('div.o-bosh', h('h2', sarlavha), h('button.yop', { type: 'button', 'aria-label': 'Yopish', onclick: oynaYop }, '×')), h('div.o-ich', ich));
  if (!oyna.open) oyna.showModal();
}
const oynaYop = () => oyna.close();
oyna.addEventListener('click', (e) => { if (e.target !== oyna) return; if (klaviaturaOchiq()) klaviaturaYop(); else oynaYop(); });

/** Pastdagi yulduzcha: avval kimga, keyin kim qoʻshilishini tanlaydi. */
function qoshOyna(kim = st.tanlangan || siz() || st.sh.men || st.sh.tartib[0]) {
  const sh = st.sh, ruxsat = sh.tartib.filter(mumkin); if (!mumkin(kim)) kim = sh.server?.shox || ruxsat[0];
  const o = sh.odamlar[kim];
  const tanlov = h('select', { id: 'qosh-kim', onchange: (e) => qoshOyna(e.target.value) }, ruxsat.sort((a, b) => ismi(a).localeCompare(ismi(b))).map((x) => h('option', { value: x, selected: x === kim }, ismi(x))));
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
    toldir(royxat, ...c.map(({ id, ism }) => { const o = sh.odamlar[id]; return h('button.odam-q', { type: 'button', onclick: () => { oynaYop(); f(id); } }, medalyonSvg(o, { olcham: 50, men: id === siz() }), h('span', h('b', ism), h('small', [sizgaKim(id) || kimligi(o), M.yillar(o)].filter(Boolean).join(' · ')))); }),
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
    if (x === y) return toldir(javob, h('p', 'Ikki xil odamni tanlang.'));
    const r = qarindosh(sh, y, x), t = qarindosh(sh, x, y);
    if (!r || !t) return toldir(javob, h('p', 'Shajarada bu ikki odamni bogʻlaydigan yoʻl hali yoʻq. Ota-onalari yozilsa, javob chiqadi.'));
    const oraliq = r.ajdod && r.ajdod !== x && r.ajdod !== y ? r.ajdod : '';
    toldir(javob, h('div.kim-rasm', med(x), oraliq ? med(oraliq) : null, med(y)), gap(y, x, r), gap(x, y, t), [r, ...(r.yana || [])].map((q, i) => (i ? h('p.eslatma', `Yana bir yoʻldan: ${gaplar.ega(ismi(y))} ${zanjirMatn(q.zanjir)}${q.izoh ? ` (${q.izoh})` : ''}.`) : q.izoh ? h('p.eslatma', boshHarf(q.izoh)) : null)), oraliq ? h('p.eslatma', `Ularni ${ismi(oraliq)} bogʻlab turadi.`) : null);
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
  const manzil = (sayt, { gap, izoh, tur }) => {
    const m = (BOT && botHavola(sayt)) || sayt; // bot ichida havola ham botda ochiladi
    const i = h('input', { type: 'text', readonly: true, value: m, 'aria-label': tur, onfocus: (e) => e.target.select() });
    return h('div.havola-q', h('b', tur), h('div', i, h('button.tugma', { type: 'button', onclick: () => nusxaMatn(m, gap) }, 'Nusxalash'), ulashaOladi ? h('button.tugma.asosiy', { type: 'button', onclick: () => ulash({ title: A(sh.nom), text: BOT ? A(sh.nom) : undefined, url: m }) }, 'Yuborish') : null), izoh ? h('p', izoh) : null, m !== sayt ? h('button.soz', { type: 'button', onclick: () => nusxaMatn(sayt, 'Brauzerda ochiladigan havola nusxalandi') }, 'Telegramsiz odam uchun havola') : null);
  };
  const havolaChiz = async () => {
    toldir(havolaJoyi, h('p', 'Havola tayyorlanmoqda…'));
    try {
      if (st.manba === 'namuna') return toldir(havolaJoyi, manzil(manzilAsosi(krill) + location.hash, { tur: 'Havola', gap: 'Havola nusxalandi' }));
      if (sh.server) return toldir(havolaJoyi, manzil(S.korishHavolasi(sh.server, krill), { tur: 'Koʻrish havolasi', gap: 'Koʻrish havolasi nusxalandi', izoh: 'Ochgan odam koʻradi va kim unga kim boʻlishini biladi, lekin oʻzgartira olmaydi.' }),
        egasi() ? h('div.havola-q', h('b', 'Birga toʻldirish'), h('div', h('button.tugma', { type: 'button', onclick: () => adminlarOyna() }, sh.yordamchilar?.length ? `Kichik adminlar (${sh.yordamchilar.length})` : 'Kichik admin qoʻshish')), h('p', 'Qarindoshingiz oʻzgartiradi, siz tasdiqlaysiz.')) : '',
        egasi() ? h('button.soz.xavf', { type: 'button', onclick: async (e) => { if (e.target.dataset.aniq !== '1') { e.target.dataset.aniq = '1'; e.target.textContent = 'Aniq oʻchirilsinmi? Havolalar ishlamay qoladi'; return; } try { await S.serverdanOchir(sh.server); for (const k of YON) delete sh[k]; st.takliflar = []; daraxtChiz(); xatTugma(); await O.saqla(sh); havolaChiz(); xabar('Havola oʻchirildi'); } catch (x) { xatoKorsat(x); } } }, 'Havolani oʻchirish') : '');
      const uzun = `${manzilAsosi(krill)}#d=${await M.kodla(nusxa({ rasmsiz: true }))}`;
      const uzunQ = manzil(uzun, { tur: 'Havola', gap: 'Havola nusxalandi', izoh: [uzun.length > 4000 ? 'Shajara katta, shuning uchun havola Telegram xabariga sigʻmaydi. Faylini yuboring.' : 'Shajara havolaning ichida ketadi, serverga hech narsa yozilmaydi.', rasm ? 'Rasmlar havolaga kirmaydi.' : '', 'Keyin oʻzgartirsangiz, yangi havola yuborasiz.'].filter(Boolean).join(' ') });
      if (!S.serverBor || !st.tahrir) return toldir(havolaJoyi, uzunQ);
      toldir(havolaJoyi, h('button.tugma.asosiy', { type: 'button', onclick: async (e) => { e.target.disabled = true; try { sh.server = await S.yarat(sh, { yashir }); await O.saqla(sh); } catch (x) { xatoKorsat(x); } havolaChiz(); } }, 'Qisqa havola yaratish'),
        h('p', 'Shajara shu qurilmada shifrlanadi, serverga faqat shifr yoziladi. Kaliti havolaning oʻzida boʻladi.'), h('details', h('summary', 'Serversiz uzun havola'), uzunQ));
    } catch (e) { toldir(havolaJoyi, h('p', e.message)); }
  };
  const eksport = (tur) => async (e) => {
    if (BOT && !faylMumkin()) return sh.server ? ochTashqi(S.korishHavolasi(sh.server, krill)) : xabar('Botni oʻzingiz ochib kirsangiz, fayl yozishmangizga keladi.');
    const b = e.currentTarget, eski = b.textContent; b.disabled = true; b.textContent = 'Tayyorlanmoqda…';
    try {
      const E = await import('./eksport.js'), n = nusxa();
      const opt = { men: sh.men, ostki: A(`${sh.tartib.length} kishi · ${hisob(sh).avlod} avlod · talaba.me/shajara`), qr: sh.server ? S.korishHavolasi(sh.server) : st.manba === 'namuna' ? shuSahifa() : '' };
      const ild = st.ildiz || M.engTepa(sh, sh.men || sh.tartib[0]);
      const r = tur === 'png' ? await E.png(n, ild, opt) : await E.pdf(n, ild, opt);
      const q = await E.ber(r.blob, E.faylNomi(sh, tur), { ulash: telefon.matches });
      if (q === 'botda') xabar(tur === 'png' ? 'Rasm bot yozishmasiga keldi' : 'PDF bot yozishmasiga keldi', 'Koʻrish', () => post('web_app_close'));
      else if (q !== 'bekor') xabar(q === 'saqlandi' ? 'Hujjatlar ichidagi Shajara papkasiga saqlandi' : tur === 'png' ? `Rasm tayyor: ${r.en}×${r.boy}` : `PDF tayyor: ${r.varaq} varaq`);
    } catch (x) { xatoKorsat(x); }
    b.disabled = false; b.textContent = eski;
  };
  oynaOch('Ulashish',
    tirik && st.manba !== 'namuna' && (st.tahrir || !sh.server) ? h('label.belgi-q.himoya', h('input', { type: 'checkbox', checked: yashir, onchange: (e) => { yashir = e.target.checked; if (egasi()) { sh.server.yashir = yashir; havolaniYangila(); } havolaChiz(); } }), h('span', h('b', 'Tiriklarni himoya qilish'), ` Vafoti belgilanmagan ${tirik} kishining faqat ismi koʻrinadi. Yili, joyi, izohi va rasmi yashiriladi.`)) : null,
    havolaJoyi,
    h('label.belgi-q', h('input', { type: 'checkbox', checked: krill, onchange: (e) => { krill = e.target.checked; havolaChiz(); } }), h('span', h('b', 'Kirill yozuvida ochilsin'), ' Bobo va buvilarga yuborsangiz, belgilang.')),
    h('div.fayllar', h('b', 'Chop etish va saqlash'), h('div.qator', h('button.tugma', { type: 'button', onclick: eksport('png') }, 'PNG rasm'), h('button.tugma', { type: 'button', onclick: eksport('pdf') }, 'PDF varaq'), st.tahrir ? h('button.tugma', { type: 'button', onclick: faylSaqla }, 'Shajara fayli') : null),
      h('p', BOT ? (faylMumkin() ? 'Tayyor fayl shu botdagi yozishmangizga keladi. U shifrlanmagan: rasmni kimga yuborishni oʻzingiz tanlaysiz.' : 'Shajara brauzerda ochiladi, rasm va PDFni oʻsha yerda yuklab olasiz.') : st.tahrir ? 'Rasm va PDFga daraxt toʻliq tushadi. Shajara fayli zaxira uchun: uni boshqa telefonda ochib davom ettirasiz.' : 'Rasm va PDFga daraxt toʻliq tushadi.')));
  havolaChiz();
}
async function faylSaqla() {
  const E = await import('./eksport.js'), n = M.nusxa(st.sh); for (const k of YON) delete n[k];
  const q = await E.ber(new Blob([JSON.stringify(n)], { type: 'application/json' }), E.faylNomi(st.sh, 'json'), { ulash: telefon.matches });
  if (q !== 'bekor') { yodla('zaxira', st.sh.tartib.length); daraxtChiz(); xabar(q === 'botda' ? 'Zaxira fayli bot yozishmasiga keldi' : 'Zaxira nusxasi saqlandi'); }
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
  let j = '';
  const i = h('input', { id: 'yangi-men', type: 'text', maxlength: M.CHEK.ism, placeholder: 'Ismingiz', autocomplete: 'off' }), n = h('input', { id: 'yangi-nom', type: 'text', maxlength: M.CHEK.nom, placeholder: 'Ixtiyoriy', autocomplete: 'off' });
  const seg = jinsTanla(j, (x) => { j = x; }); const qul = jinsQul(i, seg, (x) => { j = x; });
  oynaOch('Yangi shajara', h('form', { onsubmit: async (e) => { e.preventDefault(); const ism = i.value.trim(); if (!ism) return i.focus(); if (!qul.tekshir()) return; const sh = M.yangiShajara(n.value.trim() || `${ism} shajarasi`); sh.men = M.odamQosh(sh, { ism, j }); await O.saqla(sh); O.mustahkamla(); oynaYop(); yoL(`#s=${sh.id}`); } },
    h('p', 'Oʻzingizdan boshlang, keyin ota-onangizni va ularning ota-onasini qoʻshasiz.'), h('label.maydoncha', { for: 'yangi-men' }, h('span', 'Ismingiz'), i), seg, qul.gap, h('label.maydoncha', { for: 'yangi-nom' }, h('span', 'Shajara nomi'), n), h('div.qator', h('button.tugma.asosiy', 'Boshlash'))));
  i.focus();
}
async function nusxaOl() {
  if (st.manba === 'namuna') return yangiOyna();
  const sh = M.nusxa(st.sh); sh.id = M.yangiId() + M.yangiId(); for (const k of YON) delete sh[k]; if (siz()) sh.men = siz();
  await O.saqla(sh); O.mustahkamla(); yoL(`#s=${sh.id}`); xabar('Nusxa sizning qurilmangizda. Endi davom ettirishingiz mumkin.');
}
function menyuOyna() {
  const b = (matn, f, kl = '') => h(`button.menyu-q${kl}`, { type: 'button', onclick: () => { oynaYop(); f(); } }, matn);
  const bor = !!st.sh, tuz = bor && st.tahrir, saytga = (yol) => (ILOVA ? `https://talaba.me${yol}` : yol);
  oynaOch('Menyu', h('div.menyu', bor ? [b('Kim kimga kim?', () => kimOyna()), b('Sulola hisobi', hisobOyna), b('Odamni qidirish', () => odamlarOyna())] : null,
    st.rol === 'bosh' && tuz ? [st.takliflar.length || st.sh.yordamchilar?.length || st.sh.tarix?.length ? b(st.takliflar.length ? `Takliflar (${taklifSoni()})` : 'Takliflar', takliflarOyna) : null, b('Kichik adminlar', () => adminlarOyna()), b('Bosh adminlikni topshirish', topshirOyna)] : null, st.rol === 'kichik' ? [b('Oʻzgarishlarim', taklifYuborOyna), st.sh.server.zaxira ? b('Bosh adminlikni qaytarish', qaytarOyna) : null] : null,
    tuz ? [st.rol === 'bosh' ? b('Nomini oʻzgartirish', nomOyna) : null, !BOT || faylMumkin() ? b('Zaxira nusxasini saqlash', faylSaqla) : null] : null,
    h('button.menyu-q', { type: 'button', 'data-asl': '', onclick: () => { oynaYop(); alifbo.almash(); } }, alifbo.krill ? 'Lotin yozuviga oʻtish' : 'Кирилл ёзувига ўтиш'),
    b(document.documentElement.classList.contains('tun') ? 'Kunduzgi rang' : 'Tungi rang', () => window.rejimAlmash()),
    BOT && yetadi('8.0') && /android|ios/.test(MALUMOT.platforma) ? b('Telefon ekraniga qoʻyish', () => post('web_app_add_to_home_screen')) : null,
    b('Mening shajaralarim', royxatga), b('Yangi shajara', yangiOyna), b('Havoladan ochish', havolaOyna), b('Fayldan ochish', faylTanla),
    h('a.menyu-q', { href: ILOVA ? 'https://talaba.me/shajara/#qollanma' : '../#qollanma' }, 'Video qoʻllanma'), h('a.menyu-q', { href: '../nasab/' }, 'Paygʻambarimiz ﷺ nasabi'), h('a.menyu-q', { href: '../#maqsad' }, 'Hadis: nega shajara yozamiz'), BOT && !/ios|macos/.test(MALUMOT.platforma) ? h('a.menyu-q', { href: '../#ilova' }, 'Android ilovasi') : null, h('a.menyu-q', { href: '../' }, 'Shajara haqida'), h('a.menyu-q', { href: saytga('/') }, 'talaba.me')));
}

/** Telegramdan kelgan havolani qoʻyib ochish. */
function havolaOyna() {
  const i = h('input', { id: 'havola-i', type: 'text', placeholder: 'https://talaba.me/shajara/…', autocomplete: 'off', inputmode: 'url' });
  oynaOch('Havoladan ochish', h('form', { onsubmit: (e) => { e.preventDefault(); const s = startOqi(/[?&]startapp=([\w-]+)/.exec(i.value)?.[1]), m = /#([bdktny])=([\w.-]+)/.exec(s ? s.hash : i.value); if (!m) { i.focus(); return xabar('Bu shajara havolasi emas. Havolani toʻliq nusxalang.'); } oynaYop(); yoL(`#${m[1]}=${m[2]}`); } },
    h('label.maydoncha', { for: 'havola-i' }, h('span', 'Sizga yuborilgan havolani shu yerga qoʻying'), i), h('div.qator', h('button.tugma.asosiy', 'Ochish'))));
  i.focus();
}

/* ---------- uy: mening shajaralarim ---------- */
/** Bot havola bilan ochilgan boʻlsa, bulutdagi shajaralar roʻyxat ochilganda tushadi. */
let bulutSoraldi = !BOT; try { bulutSoraldi ||= sessionStorage.getItem('shajara-bulut') === '1'; } catch { /* yopiq rejim */ }
function bulutniSora() {
  if (bulutSoraldi) return; bulutSoraldi = true;
  bulutdanOl().then((q) => { if (q.length && !st.sh) uyChiz(); }).catch((e) => console.warn('bulut', e.message));
}
/** Roʻyxatdagi shajara ostida: kelgan takliflar yoki hali yuborilmagan oʻzgarishlar soni. Bosilsa, oʻsha oyna ochiladi. */
let keyinOch = ''; try { keyinOch = sessionStorage.getItem('shajara-och') || ''; sessionStorage.removeItem('shajara-och'); } catch { /* yopiq rejim */ }
function belgicha(sh) {
  const b = h('button.tugma.asosiy.belgicha', { type: 'button', hidden: true, onclick: () => { keyinOch = sh.id; yoL(`#s=${sh.id}`); } }), qoy = (n, gap) => { if (n) { b.textContent = gap; b.hidden = false; } };
  if (sh.server?.rol === 'kichik') { if (sh.asos && !sh.server.bekor) { const n = farq(qolla(sh.asos, (sh.yuborilgan || []).flatMap((t) => t.takliflar)).sh, sh).length; qoy(n, `${n} ta oʻzgarish yuborilmagan`); } }
  else if (sh.server?.A && sh.yordamchilar?.length) S.takliflarOl(sh.server).then((t) => { const n = t.reduce((a, x) => a + x.takliflar.length, 0); qoy(n, `${n} ta oʻzgarish tasdiq kutmoqda`); }).catch(() => { /* internet yoʻq yoki adminlik boshqada: shajara ochilganda aniqlanadi */ });
  return b;
}
const HADIS = '«Nasablaringizdan qarindoshlik rishtalarini bogʻlab turishga yetadiganini oʻrganinglar. Chunki silai rahm oilada muhabbat, molda ziyodalik, umrda uzoqlikdir».'; // bosh sahifadagi matn bilan bir xil (sinovda tekshiriladi)
async function uyChiz() {
  bulutniSora();
  const q = await O.hammasi();
  const karta = (sh, a) => h('a.karta', a, h('span.karta-rasm', siluet(sh, M.engTepa(sh, sh.men || sh.tartib[0]), rang())), h('b', A(sh.nom) || 'Nomsiz shajara'), h('small', `${sh.tartib.length} kishi${sh.server?.rol === 'kichik' ? ' · siz kichik adminsiz' : ''}`));
  const namunalar = await Promise.all(NAMUNALAR.map(async (n) => karta(await namunaOl(n.id), { href: `#n=${n.id}` })));
  toldir($('#uy'), h('div.uy-ich', h('div.uy-bosh', h('h1', 'Mening shajaralarim'), h('div.qator', h('button.tugma.asosiy', { type: 'button', onclick: yangiOyna }, 'Yangi shajara'), h('button.tugma', { type: 'button', onclick: havolaOyna }, 'Havoladan ochish'))),
    h('nav.yonlar', { 'aria-label': 'Asosiy boʻlimlar' }, h('a', { href: '../nasab/' }, 'Paygʻambarimiz ﷺ nasabi'), h('a', { href: '../#maqsad' }, 'Hadis'), h('a', { href: '../#ilova', 'data-saytda': '' }, 'Ilova')),
    h('div', { id: 'yangilash' }),
    q.length ? h('div.kartalar', q.map((sh) => h('div.karta-orov', karta(sh, { href: `#s=${sh.id}` }), belgicha(sh), h('button.soz.xavf', { type: 'button', onclick: async (e) => { const b = e.currentTarget; if (b.dataset.aniq !== '1') { b.dataset.aniq = '1'; b.textContent = 'Aniq oʻchirilsinmi?'; return; } await O.ochirDaraxt(sh.id); uyChiz(); xabar(`${A(sh.nom) || 'Shajara'} oʻchirildi`, 'Qaytarish', async () => { await O.saqla(sh); uyChiz(); }); } }, 'Oʻchirish'))))
      : h('p.bosh-uy', 'Hali shajara yoʻq. Ismingizni yozib boshlang: birinchi yetti otangizga bir necha daqiqa yetadi.'),
    q.length ? h('p.eslatma', BOT ? 'Shajaralar shu telefonda va oʻz Telegram bulutingizda turadi: botni boshqa telefoningizda ochsangiz ham chiqadi. Rasmlar bulutga koʻchmaydi.' : 'Shajaralar faqat shu qurilmada turadi. Yoʻqotmaslik uchun vaqti-vaqti bilan zaxira nusxasini saqlang.') : null,
    h('blockquote.uy-hadis', h('p', HADIS), h('cite', 'Imom Termiziy, 1979-hadis. Maʼno tarjimasi. '), h('a', { href: '../#maqsad' }, 'Hadis haqida')),
    h('h2', 'Namunalar'), h('div.kartalar', h('a.karta', { href: '../nasab/' }, h('span.karta-rasm.nasab-r', h('b', { lang: 'ar', dir: 'rtl', 'data-asl': '' }, 'مُحَمَّد ﷺ')), h('b', 'Paygʻambarimiz ﷺ nasablari'), h('small', 'Adnongacha yigirma bir ota')), namunalar)));
  const y = await yangiVersiya();
  if (y && $('#yangilash')) toldir($('#yangilash'), h('div.yordam', h('b', `Ilovaning yangi versiyasi bor (${y.nom}). Shajaralaringiz joyida qoladi.`), h('div', h('a.tugma.asosiy', { href: y.apk, target: '_blank', rel: 'noopener' }, 'Yangilash'))));
}

/* ---------- yoʻnalish ---------- */
function yoL(hash) { if (location.hash === hash || (hash === '#' && !location.hash)) return yonalt(); location.hash = hash; }
async function yonalt() {
  clearTimeout(serverVaqti);
  const m = /^#([a-z])=(.+)$/.exec(location.hash) || [];
  const [, tur, qiymat] = m;
  Object.assign(st, { sh: null, tahrir: false, ildiz: '', tanlangan: '', yetti: '', tomon: 'ota', yigiq: new Set(), ochiq: false, orqaga: [], manba: '', korinish: 'daraxt', siz: '', otkaz: 0, rol: '', takliflar: [], qabul: null });
  $('#panel').hidden = true; document.body.classList.remove('panelda'); $('#holat').textContent = ''; if (oyna.open) oynaYop();
  try {
    if (tur === 's') { const x = await O.ol(qiymat); if (!x) throw new Error('Bu shajara shu qurilmada topilmadi.'); st.sh = M.tozala(x); if (x.server) st.sh.server = x.server; st.tahrir = !x.server?.bekor; st.manba = 'mahalliy'; st.rol = x.server?.rol === 'kichik' ? (st.tahrir ? 'kichik' : '') : 'bosh'; if (x.asos) { st.sh.asos = x.asos; st.sh.yuborilgan = x.yuborilgan || []; } }
    else if (tur === 'n') { st.sh = M.nusxa(await namunaOl(qiymat)); st.manba = 'namuna'; }
    else if (tur === 'd') { st.sh = await M.ochKod(qiymat); st.manba = 'havola'; }
    else if (tur === 'k') { const r = await S.ochQisqa('k', qiymat); st.sh = r.sh; st.sh.server = r.server; st.manba = 'havola'; }
    else if (tur === 'y') { // kichik admin havolasi: shajaraning oʻz nusxasi ochiladi, oʻzgarishlar taklif boʻlib ketadi
      const k = S.yordamchiOqi(qiymat), eski = (await O.hammasi()).find((x) => x.server?.rol === 'kichik' && x.server.id === k.id && x.server.n === k.n);
      if (eski) { delete eski.server.bekor; await O.saqla(eski); history.replaceState(null, '', `#s=${eski.id}`); return yonalt(); }
      const { sh, server } = await S.ochQisqa('k', `${k.id}.${k.V}`), men = sh.yordamchilar?.find((y) => y.n === k.n); if (!men) throw new Error('Bu kichik admin havolasi bekor qilingan.');
      const y = M.nusxa(sh); delete y.yordamchilar; Object.assign(y, { id: M.yangiId() + M.yangiId(), asos: sh, yuborilgan: [], server: { ...k, ver: server.ver, rol: 'kichik', shox: men.shox } });
      await O.saqla(y); O.mustahkamla(); history.replaceState(null, '', `#s=${y.id}`); await yonalt(); return kichikKirish();
    }
    else if (tur === 'b') { // bosh adminlik topshirilyapti
      const r = await S.ochQisqa('t', qiymat), t = r.sh.topshir, q = (await O.hammasi()).filter((x) => x.server?.id === r.server.id), eski = q.find((x) => x.server.rol !== 'kichik') || q[0], uyga = (gap) => { history.replaceState(null, '', `#s=${eski.id}`); return yonalt().then(() => xabar(gap)); };
      if (t && eski?.server.topshirdi === t.kod) return uyga(`Bu havola ${A(t.kimga)} uchun. Uni unga yuboring.`);
      if (!t && eski && r.sh.bosh?.kod === eski.server.kod) return uyga('Bosh admin allaqachon siz');
      if (!t) throw new Error('Topshirish havolasi endi ishlamaydi: bekor qilingan yoki allaqachon qabul qilingan.');
      st.sh = M.nusxa(toza(r.sh)); st.sh.server = { id: r.server.id, V: r.server.V, ver: r.server.ver }; st.manba = 'havola'; st.qabul = { r, eski };
    }
    else if (tur === 't') {
      const r = await S.ochQisqa('t', qiymat), eski = (await O.hammasi()).find((x) => x.server?.id === r.server.id);
      if (!eski) r.server.hamkor = true;
      if (eski) { r.server.hamkor = eski.server.hamkor; r.sh.id = eski.id; r.server.yashir = eski.server.yashir ?? true; }
      if (!eski) r.sh.id = M.yangiId() + M.yangiId();
      if (r.sh.bosh) r.server.kod = r.sh.bosh.kod;
      r.sh.server = r.server; await O.saqla(r.sh); history.replaceState(null, '', `#s=${r.sh.id}`); return yonalt();
    }
    if (st.sh && st.manba !== 'namuna') st.siz = esla('men')[shKalit()] || '';
    if (st.sh && !st.sh.tartib.length) throw new Error('Bu shajarada hali hech kim yoʻq.');
  } catch (e) { st.sh = null; xatoKorsat(e); }
  const bormi = !!st.sh;
  document.body.classList.toggle('uyda', !bormi);
  $('#uy').hidden = bormi; $('#maydon').hidden = !bormi; $('#yetti').hidden = true; $('#boshqaruv').hidden = !bormi;
  document.querySelector('.olcham').hidden = !bormi; $('#qosh').hidden = !st.tahrir; $('#nom').hidden = $('#ulash').hidden = $('#qidir').hidden = !bormi; orqagaTugma(); xatTugma(); $('#nom').disabled = false;
  if (!bormi) { document.title = 'Mening shajaralarim · talaba.me'; return uyChiz(); }
  st.ildiz = M.engTepa(st.sh, st.sh.men || st.sh.tartib[0]);
  await Promise.race([Promise.all([document.fonts.load('700 18px Alegreya', 'Aʻ'), document.fonts.load('500 14px "Alegreya Sans"', 'Aʻ')]), new Promise((r) => setTimeout(r, 1500))]);
  korinishga('daraxt');
  if (st.rol === 'kichik') { const x = st.sh.server.shox; if (x && st.sh.odamlar[x]) odamga(x, { majbur: true }); kichikYangila(); } else if (st.manba === 'mahalliy') { const sh = st.sh.id; boshYangila().then(() => { if (keyinOch === sh && st.sh?.id === sh) { keyinOch = ''; takliflarOyna(); } }); }
  if (st.rol === 'kichik' && keyinOch === st.sh?.id) { keyinOch = ''; taklifYuborOyna(); }
  if (st.qabul) qabulOyna();
  if (st.tahrir && st.sh.tartib.length === 1) tanla(st.sh.tartib[0]);
}

/* ---------- ulash ---------- */
document.querySelectorAll('[data-kor]').forEach((b) => b.addEventListener('click', () => korinishga(b.dataset.kor)));
document.querySelectorAll('[data-zum]').forEach((b) => b.addEventListener('click', () => (b.dataset.zum === '0' ? hammasiga() : bor(...zum(b.dataset.zum === '+' ? 1.35 : 1 / 1.35)))));
$('#ulash').addEventListener('click', ulashOyna); $('#ulash2').addEventListener('click', ulashOyna); $('#qosh').addEventListener('click', () => qoshOyna());
$('#qidir').addEventListener('click', () => odamlarOyna()); $('#orqaga').addEventListener('click', qaytar);
addEventListener('alifbo', () => { if (oyna.open) oynaYop(); if (!st.sh) return uyChiz(); chizHammasi(); if (!$('#panel').hidden) panelChiz(); });
addEventListener('rejim', () => { if (!st.sh) return uyChiz(); chizHammasi(); if (!$('#panel').hidden) panelChiz(); });
$('#menyu').addEventListener('click', menyuOyna); $('#xat').addEventListener('click', () => (st.rol === 'kichik' ? taklifYuborOyna() : takliflarOyna()));
$('#nom').addEventListener('click', hisobOyna);
addEventListener('hashchange', yonalt);
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && st.tahrir && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { e.preventDefault(); qaytar(); }
  if (e.key === 'Escape' && !oyna.open) yopPanel();
});
let oEn = innerWidth;
addEventListener('resize', () => { if (innerWidth !== oEn) { oEn = innerWidth; if (st.sh && st.korinish === 'daraxt') boshiga(true); } });
document.fonts.addEventListener?.('loadingdone', () => { if (st.sh && st.korinish === 'daraxt') daraxtChiz(); });
yonalt();
ilovaniUla(() => { // avval ochiq narsani yopadi
  if (oyna.open) oynaYop(); else if (!$('#panel').hidden) { if (panelRejim) { panelRejim = null; panelChiz(); } else yopPanel(); } else if (st.korinish === 'yetti' && st.sh) korinishga('daraxt'); else if (st.sh) royxatga(); else return false;
  return true;
});
bulutniUla(); klaviaturaniUla();
oflayn('../sw.js');
