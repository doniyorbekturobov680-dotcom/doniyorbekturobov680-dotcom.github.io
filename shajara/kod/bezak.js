/* Sahifa bezaklari: [data-naqsh] elementlariga oʻlchamiga mos naqsh chizadi va oʻlcham oʻzgarsa qayta chizadi. */
import * as N from './naqsh.js';
import { el, svgBuyruq } from './chizma.js';
import { ILOVA, BOT, ilovaniUla, oflayn } from './ilova.js';
import { klaviaturaniUla } from './klaviatura.js';
import { bulutniUla } from './bulut.js';

const TUS = { // mehrob kartochkalari har xil koshinda
  feruza: {}, lojuvard: { fon: '#1f4470', fon2: '#173656', koshin1: '#3a6ea5', koshin2: '#0f4a50' },
  anor: { fon: '#7c3326', fon2: '#5f261c', koshin1: '#b25a42', koshin2: '#27507f', gul: '#ecd9a4', bargOch: '#d9a58f' }, barg: { fon: '#2c5c48', fon2: '#204637', koshin1: '#5f9f78', koshin2: '#0f4a50' },
};
let n = 0;
const chizuvchi = {
  peshtoq(s, W, H, e) {
    const keng = W > 480, kichik = e.dataset.kichik !== undefined, c = { ...N.NAQSH, ...TUS[e.dataset.tus] };
    const b = kichik ? 14 : keng ? 28 : 18, p = N.peshtoq(W, H + (kichik ? 30 : 0), { b, ust: kichik ? (keng ? 92 : 62) : keng ? 168 : 104, c }), id = `pk${++n}`;
    s.append(el('defs', {}, el('clipPath', { id }, el('rect', { x: b, y: b, width: W - 2 * b, height: H }))), el('rect', { width: W, height: H, fill: c.fon }), el('g', { 'clip-path': `url(#${id})` }, ...p.islimiy.map(svgBuyruq)),
      el('path', { d: p.yol, class: 'ravoq-ich', stroke: c.oltin, 'stroke-width': kichik ? 4 : 6 }), el('path', { d: p.yol, fill: 'none', stroke: c.fon2, 'stroke-width': 1.6 }), ...p.hoshiya.map(svgBuyruq));
  },
  lavha(s, W, H) {
    const c = N.OCHIQ, k = W > 600 ? 1 : 0.62, g = (q) => el('g', {}, ...q.map(svgBuyruq));
    s.append(el('rect', { x: 3, y: 3, width: W - 6, height: H - 6, fill: 'none', stroke: c.koshin2, 'stroke-width': 5 }), el('rect', { x: 9.5, y: 9.5, width: W - 19, height: H - 19, fill: 'none', stroke: c.oltin, 'stroke-width': 2 }));
    for (const [x, y, a, b] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
      const q = N.burchak(k, c);
      const u = g(q); u.setAttribute('transform', `translate(${x} ${y}) scale(${a} ${b})`); s.append(u);
      s.append(svgBuyruq({ k: 'yol', d: N.yulduz(13), tx: x + a * 7, ty: y + b * 7, fill: c.koshin1, stroke: c.oltin, sw: 1.8 }));
    }
  },
  novda(s, W) { s.setAttribute('viewBox', '0 0 390 30'); s.append(...N.novdaChiziq(390).map(svgBuyruq)); return W; },
  shamsa(s) { s.setAttribute('viewBox', '-100 -100 200 200'); s.append(...N.shamsa(98).map(svgBuyruq)); },
};
function chiz(e) {
  const r = e.getBoundingClientRect(), tur = e.dataset.naqsh, W = Math.round(r.width), H = Math.round(r.height);
  let s = e.tagName.toLowerCase() === 'svg' ? e : e.querySelector(':scope>svg.naqsh');
  if (!s) { s = el('svg', { class: 'naqsh', 'aria-hidden': 'true' }); e.prepend(s); }
  s.replaceChildren();
  if (s !== e) s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  chizuvchi[tur](s, W, H, e);
}
const kuzat = new ResizeObserver((x) => x.forEach(({ target: t }) => { const k = `${Math.round(t.offsetWidth)}x${Math.round(t.offsetHeight)}`; if (t.dataset.olcham !== k) { t.dataset.olcham = k; chiz(t); } }));
document.querySelectorAll('[data-naqsh]').forEach((e) => (e.tagName.toLowerCase() === 'svg' ? chiz(e) : kuzat.observe(e)));
document.querySelectorAll('[data-rejim]').forEach((b) => { const yoz = () => { b.textContent = document.documentElement.classList.contains('tun') ? 'Kunduzgi rangga oʻtish' : 'Tungi rangga oʻtish'; }; yoz(); b.addEventListener('click', () => { window.rejimAlmash(); yoz(); }); });
document.querySelectorAll('[data-alifbo]').forEach((b) => { const yoz = () => { b.textContent = alifbo.krill ? 'Lotin' : 'Кирилл'; b.setAttribute('aria-label', alifbo.krill ? 'Lotin yozuviga oʻtish' : 'Кирилл ёзувига ўтиш'); }; yoz(); b.addEventListener('click', () => { alifbo.almash(); yoz(); }); });
if (ILOVA) { // ilova ichida oʻrnatish boʻlimi kerak emas, talaba.me esa brauzerda ochiladi
  document.documentElement.classList.add('ilovada');
  document.querySelectorAll('a[href="/"]').forEach((a) => { a.href = 'https://talaba.me/'; });
  ilovaniUla();
}
if (BOT) { // Telegram ichida: oʻrnatish boʻlimi yashirin, saqlash joyi boshqacha yozilgan
  document.documentElement.classList.add('ilovada');
  document.querySelectorAll('[data-bot]').forEach((e) => { e.textContent = e.dataset.bot; });
  ilovaniUla(); bulutniUla();
}
klaviaturaniUla();
// Video tanlangan yozuvda: lotincha yoki kirillcha
document.querySelectorAll('video.qollanma').forEach((v) => { const asos = ILOVA ? 'https://talaba.me/shajara/' : '', src = asos + v.getAttribute('src'), muqova = asos + v.getAttribute('poster'), q = (x) => (alifbo.krill ? x.replace(/\.(?=\w+$)/, `${v.dataset.krill || ''}.`) : x), qoy = () => { v.poster = q(muqova); if (v.getAttribute('src') !== q(src)) v.src = q(src); }; qoy(); addEventListener('alifbo', qoy); });
oflayn(new URL('../sw.js', import.meta.url));
