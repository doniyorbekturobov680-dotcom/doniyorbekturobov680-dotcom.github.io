/* Bosh sahifa: yetti ota savoli, jonli zanjir va namuna siluetlari. */
import * as M from './model.js';
import { el, medalyonSvg, siluet, svgBuyruq } from './chizma.js';
import { yaproqla } from './naqsh.js';
import * as O from './ombor.js';
import { namunaOl } from './namunalar.js';
import { jinsAniqla } from './jins.js';
import './bezak.js';

const A = (x) => alifbo.yoz(x);

const ismlar = []; // [oʻzi, 1-ota, … 7-ota]
const DARAJA = ['Siz', 'Ota', 'Bobo', 'Katta bobo', '4-ota', '5-ota', '6-ota', '7-ota'];
const savol = document.querySelector('#savol'), keng = document.querySelector('#zanjir'), torJoy = document.querySelector('#zanjir-tor');
const tor = matchMedia('(max-width: 979px)');
let tugadi = false, jins = '';

function zanjir(yangi = -1) {
  const t = tor.matches, W = t ? 360 : 520, H = t ? 262 : 720, r = t ? 31 : 37;
  // Keng ekranda pastdan yuqoriga egri novda; telefonda ikki qator, siz birinchi qatordasiz
  const o = (i) => (t ? [i < 4 ? 42 + i * 92 : 42 + (7 - i) * 92, i < 4 ? 42 : 178] : [190 + 92 * Math.sin(i * 0.8 - 0.9), H - 50 - i * 88]);
  const s = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'zanjir-rasm', role: 'img', 'aria-label': `Yetti ota zanjiri: ${ismlar.length ? ismlar.join(', ') : 'hali boʻsh'}` });
  for (let i = 1; i < 8; i++) {
    const [x0, y0] = o(i - 1), [x1, y1] = o(i), pt = [];
    for (let k = 0; k <= 40; k++) { const u = k / 40, w = 5 * Math.sin(u * 2 * Math.PI), e = t ? u : u * u * (3 - 2 * u); pt.push(Math.abs(x1 - x0) > Math.abs(y1 - y0) ? [x0 + (x1 - x0) * u, y0 + (y1 - y0) * e + w] : [x0 + (x1 - x0) * e + w, y0 + (y1 - y0) * u]); }
    const d = `M${pt.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;
    if (i >= ismlar.length) { s.append(el('path', { d, fill: 'none', stroke: '#b98b38', 'stroke-width': 2, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' })); continue; }
    const y = yaproqla(pt, { oraliq: 11, l: 13, boshlash: r + 3, oxir: r + 1, urug: i });
    s.append(...[{ k: 'yol', d, stroke: '#5f9f78', sw: 3.4 }, { k: 'yol', d: y.bir, fill: '#6fb08b' }, { k: 'yol', d: y.ikki, fill: '#2f8f8c' }, { k: 'yol', d: y.gunch, fill: '#c4604a', stroke: '#c4604a', sw: 1 }].map(svgBuyruq));
  }
  for (let i = 0; i < 8; i++) {
    const [x, y] = o(i), ism = A(ismlar[i]), g = el('g', { transform: `translate(${x} ${y})` });
    const yoz = (matn, a) => { const e = el('text', a); e.textContent = matn; g.append(e); };
    if (ism) { const m = medalyonSvg({ ism, j: i ? 'e' : jins || jinsAniqla(ism).j || 'e', rasm: '' }, { olcham: r * 2.35 }); m.setAttribute('x', -r * 1.175); m.setAttribute('y', -r * 1.175); if (i === yangi) m.classList.add('yangi'); g.append(m); } else {
      g.append(el('circle', { r: r - 2, class: 'bosh', stroke: '#b98b38', 'stroke-width': 2, 'stroke-dasharray': '4 6' }));
      yoz(i || '?', { y: 8, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, class: 'raqam' });
    }
    if (t) yoz(ism ? (ism.length > 10 ? ism.slice(0, 9) + '…' : ism) : A(DARAJA[i]), { y: r + 25, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': ism ? 700 : 500, class: ism ? 'ism' : 'xira' }); else {
      yoz(A(DARAJA[i]), { x: r + 19, y: ism ? -7 : 7, 'font-size': ism ? 17 : 19, 'font-weight': 500, class: 'xira' });
      if (ism) yoz(ism.length > 20 ? ism.slice(0, 19) + '…' : ism, { x: r + 19, y: 19, 'font-size': 26, 'font-weight': 700, class: 'ism' });
    }
    s.append(g);
  }
  keng.replaceChildren(); torJoy.replaceChildren();
  (t ? torJoy : keng).append(s);
}

const tugma = (matn, f, kl = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = kl; b.textContent = matn; b.addEventListener('click', f); return b; };
async function och() {
  const sh = M.yangiShajara(`${ismlar[0]} shajarasi`);
  let h = sh.men = M.odamQosh(sh, { ism: ismlar[0], j: jins || jinsAniqla(ismlar[0]).j });
  for (const ism of ismlar.slice(1)) h = M.otaOnaQosh(sh, h, 'ota', { ism });
  await O.saqla(sh); O.mustahkamla();
  location.href = `daraxt/#s=${sh.id}`;
}
function savolChiz(fokus) {
  const n = ismlar.length;
  savol.replaceChildren();
  if (tugadi || n === 8) {
    const p = document.createElement('p'); p.className = 'natija';
    const b = n - 1;
    p.textContent = b === 7 ? `Barakalla! ${A(ismlar[7])}dan sizgacha yetti ota zanjiri toʻliq.` : b ? `Yettidan ${b} tasini bilasiz. Qolganini kattalardan soʻraysiz: shajarangizda savol tayyor turadi.` : 'Hechqisi yoʻq. Shajarani oching va birinchi savolni kattalarga yuboring.';
    const yon = document.createElement('div'); yon.className = 'yon';
    if (n < 8) yon.append(tugma('Yana bittasi esimga tushdi', () => { tugadi = false; savolChiz(true); }));
    yon.append(tugma('Boshidan yozish', () => { ismlar.length = 0; tugadi = false; jins = ''; zanjir(); savolChiz(true); }));
    savol.append(p);
    const ochish = tugma('Shajaramni ochish', och, 'tugma asosiy');
    if (!jinsAniqla(ismlar[0]).j) { // ismdan bilinmasa soʻraymiz: aka yoki opa, amaki yoki amma shunga bogʻliq
      const q = document.createElement('div'); q.className = 'jins-sor'; const sorov = document.createElement('p'); sorov.textContent = 'Ismingizdan bilib boʻlmadi. Siz kimsiz?'; q.append(sorov);
      for (const [j, nom] of [['e', 'Oʻgʻil bola'], ['a', 'Qiz bola']]) { const b = tugma(nom, () => { jins = j; savolChiz(); }); b.setAttribute('aria-pressed', String(jins === j)); q.append(b); }
      ochish.disabled = !jins; savol.append(q);
    }
    savol.append(ochish, yon);
    return;
  }
  const f = document.createElement('form');
  const l = document.createElement('label'); l.htmlFor = 'ism'; if (n) { const s = document.createElement('small'); s.textContent = `Yettidan ${n}-ota`; l.append(s); }
  l.append(n ? `${A(ismlar[n - 1])}ning otasi kim?` : 'Ismingiz nima?');
  const q = document.createElement('div'); q.className = 'qut';
  const i = Object.assign(document.createElement('input'), { id: 'ism', type: 'text', maxLength: M.CHEK.ism, autocomplete: 'off', placeholder: n ? 'Otasining ismi' : 'Ismingiz' });
  i.setAttribute('enterkeyhint', 'next');
  const b = document.createElement('button'); b.className = 'tugma asosiy'; b.textContent = n ? 'Qoʻshish' : 'Boshlash';
  q.append(i, b); f.append(l, q);
  f.addEventListener('submit', (e) => { e.preventDefault(); const v = i.value.trim(); if (!v) return i.focus(); ismlar.push(v); zanjir(ismlar.length - 1); savolChiz(true); });
  savol.append(f);
  if (n) { const y = document.createElement('div'); y.className = 'yon'; y.append(tugma('Bilmayman', () => { tugadi = true; savolChiz(); }), tugma('Oxirgisini oʻchirish', () => { ismlar.pop(); zanjir(); savolChiz(true); })); savol.append(y); }
  if (fokus) i.focus({ preventScroll: true });
}
zanjir(); savolChiz();
tor.addEventListener('change', () => zanjir()); addEventListener('alifbo', () => { zanjir(); savolChiz(); });
document.querySelectorAll('[data-namuna]').forEach((e) => { const sh = namunaOl(e.dataset.namuna); e.append(siluet(sh, M.engTepa(sh, sh.men))); });
