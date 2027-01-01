/* Shajara chizmasi. Uslub: qoʻlyozma "silsilanoma"lar. Har inson shamsa-medalyonda, avlodlar yaproqli islimiy novda bilan bogʻlanadi.
 * joylash()  -> har odamning oʻrni
 * royxat()   -> chizish buyruqlari roʻyxati (ekran ham, PNG/PDF ham aynan shuni chizadi)
 * svgChiz()  -> ekran uchun SVG,  kanvasChiz() -> eksport uchun kanvas
 */
import { farzandlar, juftlar, yillar, avlodlarSoni } from './model.js';
import './alifbo.js';
import { doira, yaproqHalqa, yaproqla, yaproq, yulduz } from './naqsh.js';

/** Kunduzgi va tungi ranglar. Ikkalasida ham matn kontrasti oʻqishga yetarli, toʻyingan oq va qora yoʻq. */
export const YORUG = {
  qogoz: '#f1f0e3', oq: '#fbfaf2', siyoh: '#20312f', kulrang: '#586865', lojuvard: '#27507f', feruza: '#23807d', anor: '#a8432f',
  oltin: '#b98b38', oltinOch: '#e8d3a0', novda: '#4d8465', barg: '#5f9f78', barg2: '#2f8f8c', gul: '#c4604a', harf: '#fdf8e8', juft: '#1f716e',
};
export const TUN = {
  qogoz: '#10292d', oq: '#183a3f', siyoh: '#f0ead6', kulrang: '#a9bab3', lojuvard: '#33639a', feruza: '#2a8582', anor: '#e0836b',
  oltin: '#cfa655', oltinOch: '#e8d3a0', novda: '#5f9a7c', barg: '#6fb08b', barg2: '#3b9c98', gul: '#d4775f', harf: '#fdf8e8', juft: '#8fd0c8',
};
const A = (x) => globalThis.alifbo.yoz(x);
const R = 40, KENG = 152, ORA = 12, ORA2 = 34, PASTKI = 78;
const ISM = '700 18px Alegreya, Amiri, Georgia, serif', YIL = '500 15px "Alegreya Sans", sans-serif', JUFT = '500 15px "Alegreya Sans", sans-serif';

/* ---------- shakllar (markazi 0,0) ---------- */
const P = (n) => Math.round(n * 100) / 100;
/** Ayollar medalyoni: sakkiz yaproqli gul. */
function gulShakl(r) {
  const n = 8, ich = r * 0.915, d = [], k = P(ich * Math.sin(Math.PI / n) * 1.12);
  for (let i = 0; i <= n; i++) {
    const a = ((i - 0.5) / n) * 2 * Math.PI - Math.PI / 2, x = P(ich * Math.cos(a)), y = P(ich * Math.sin(a));
    d.push(i ? `A${k} ${k} 0 0 1 ${x} ${y}` : `M${x} ${y}`);
  }
  return d.join('') + 'Z';
}
export const shakl = (j, r) => (j === 'a' ? gulShakl(r) : doira(r));

/* ---------- matn oʻlchash ---------- */
let oCtx;
function kenglik(font, s) {
  oCtx ||= document.createElement('canvas').getContext('2d');
  oCtx.font = font;
  return oCtx.measureText(s).width;
}
function bol(font, s, max, qator) {
  const r = []; let h = '';
  for (const soz of s.split(/\s+/).filter(Boolean)) {
    const y = h ? `${h} ${soz}` : soz;
    if (!h || kenglik(font, y) <= max) h = y; else { r.push(h); h = soz; }
  }
  if (h) r.push(h);
  if (r.length > qator) { r.length = qator; r[qator - 1] += '…'; }
  return r.map((x) => { let y = x; while (kenglik(font, y) > max && y.length > 3) y = y.replace(/…$/, '').slice(0, -1) + '…'; return y; });
}
export function bosh(ism) {
  const s = ism.trim().replace(/^(Amir|Mirzo|Sulton|Амир|Мирзо|Султон)\s+(?=\S)/i, '');
  const m = /^(?:[OoGg][ʻ'‘’`]|[SsCc]h|\p{L})/u.exec(s || ism.trim());
  return m ? m[0][0].toUpperCase() + m[0].slice(1) : (ism.trim()[0] || '?');
}

/* ---------- joylashtirish ---------- */
export function joylash(sh, ildiz, { yigiq = new Set() } = {}) {
  const korgan = new Set(), qavat = [];
  const qur = (id, ch) => {
    korgan.add(id);
    const o = sh.odamlar[id];
    const ism = bol(ISM, A(o.ism || 'Ismi nomaʼlum'), KENG - 6, 3);
    const yil = A(yillar(o));
    const juft = juftlar(sh, id);
    const jq = juft.slice(0, 3).map((x) => ({ id: x, s: bol(JUFT, A(sh.odamlar[x].ism) || '?', KENG - 26, 1)[0] }));
    if (juft.length > 3) jq.push({ id, s: A(`yana ${juft.length - 3} kishi`), izoh: true });
    const h = R * 2 + 14 + ism.length * 20 + (yil ? 19 : 0) + (jq.length ? jq.length * 19 + 3 : 0);
    const t = { id, o, ch, ism, yil, juft: jq, h, f: [], yigiq: 0, dx: 0 };
    qavat[ch] = Math.max(qavat[ch] || 0, h);
    const bolalar = farzandlar(sh, id).filter((x) => !korgan.has(x));
    if (yigiq.has(id) && bolalar.length) t.yigiq = avlodlarSoni(sh, id);
    else { bolalar.forEach((x) => korgan.add(x)); t.f = bolalar.map((x) => qur(x, ch + 1)); }
    return t;
  };
  const tepa = qur(ildiz, 0);

  const sur = (n) => {
    const w = KENG / 2;
    if (!n.f.length) { n.L = [-w]; n.Rr = [w]; return; }
    n.f.forEach(sur);
    const joy = [0]; let L = n.f[0].L.slice(), Q = n.f[0].Rr.slice();
    for (let i = 1; i < n.f.length; i++) {
      const c = n.f[i]; let s = -Infinity;
      const aka = n.f[i - 1].f.length || c.f.length ? ORA2 : ORA;
      for (let d = 0; d < Math.min(Q.length, c.L.length); d++) s = Math.max(s, Q[d] - c.L[d] + (d ? ORA2 : aka));
      joy.push(s);
      c.Rr.forEach((x, d) => { Q[d] = x + s; });
      for (let d = L.length; d < c.L.length; d++) L[d] = c.L[d] + s;
    }
    const orta = (joy[0] + joy[joy.length - 1]) / 2;
    n.f.forEach((c, i) => { c.dx = joy[i] - orta; });
    n.L = [-w, ...L.map((x) => x - orta)]; n.Rr = [w, ...Q.map((x) => x - orta)];
  };
  sur(tepa);

  const yY = []; let y = R + 12;
  qavat.forEach((h, i) => { yY[i] = y; y += h + PASTKI; });
  const tugun = [];
  const yoy = (n, x) => { n.x = x; n.y = yY[n.ch]; tugun.push(n); n.f.forEach((c) => yoy(c, x + c.dx)); };
  yoy(tepa, 0);
  const x0 = Math.min(...tugun.map((t) => t.x)) - KENG / 2, x1 = Math.max(...tugun.map((t) => t.x)) + KENG / 2;
  return { ildiz: tepa, tugun, xarita: new Map(tugun.map((t) => [t.id, t])), x0, y0: 0, kenglik: x1 - x0, balandlik: y - PASTKI + (tepa.yigiq ? 20 : 0), qavatlar: qavat.length };
}

/* ---------- chizish buyruqlari ---------- */
/** Bitta medalyon: markazi (0,0), radiusi r. Erkaklar lojuvard shamsa, ayollar feruza gul. */
export function medalyon(o, { r = R, men = false, rang = YORUG } = {}) {
  const q = [], j = o.j, ich = r * 0.84;
  if (j === 'a') q.push({ k: 'yol', d: gulShakl(r * 1.12), fill: men ? rang.anor : rang.oltinOch, stroke: rang.oltin, sw: r * 0.03 });
  else q.push({ k: 'yol', d: yaproqHalqa(r * 0.9, r * 1.16, 24), fill: men ? rang.anor : rang.oltin });
  q.push({ k: 'yol', d: shakl(j, r * 0.97), fill: rang.oq, stroke: men ? rang.anor : rang.oltin, sw: r * 0.045 });
  if (o.rasm) q.push({ k: 'rasm', src: o.rasm, d: shakl(j, ich * 1.04), r: ich * 1.04 });
  else {
    q.push({ k: 'yol', d: shakl(j, ich), fill: j === 'a' ? rang.feruza : rang.lojuvard });
    q.push({ k: 'yol', d: yaproqHalqa(r * 0.47, r * 0.76, j === 'a' ? 8 : 12, { a0: Math.PI / 8 }), stroke: rang.oltinOch, sw: r * 0.022, op: 0.5 });
    q.push({ k: 'matn', s: o.ism ? bosh(A(o.ism)) : '?', x: 0, y: r * 0.235, font: `700 ${P(r * 0.7)}px Alegreya, Georgia, serif`, fill: rang.harf });
  }
  q.push({ k: 'yol', d: shakl(j, ich * (o.rasm ? 1.04 : 1)), stroke: rang.oltin, sw: r * 0.03 });
  return q;
}

/** Ota-onadan farzandlarga tushadigan islimiy novda. */
function novda(t, q, rang) {
  const past = t.y - R + t.h + 4, ust = t.f[0].y - R - 8, m = past + (ust - past) * 0.5, sw = Math.max(2, 3.8 - t.ch * 0.35);
  let d = '', b1 = '', b2 = '', gul = '';
  const qosh = (x) => { b1 += x.bir; b2 += x.ikki; gul += x.gunch; };
  if (t.f.length === 1 && Math.abs(t.f[0].x - t.x) < 2) {
    d = `M${P(t.x)} ${P(past)}C${P(t.x + 7)} ${P(past + 24)} ${P(t.x - 7)} ${P(ust - 24)} ${P(t.x)} ${P(ust)}`;
    b1 += yaproq(t.x + 1.6, m - 7, 0.55, 12, -1); b2 += yaproq(t.x - 1.6, m + 10, Math.PI - 0.55, 12, 1);
  } else {
    const xs = t.f.map((c) => c.x), L = Math.min(...xs), Q = Math.max(...xs), e = 18;
    const yy = (x) => m + 4.6 * Math.sin((x - t.x) / 13.5) * Math.min(1, Math.max(0, (x - L - e) / 34), Math.max(0, (Q - e - x) / 34));
    const pt = []; for (let x = L + e; x < Q - e; x += 4) pt.push([x, yy(x)]); pt.push([Q - e, m]);
    d = `M${P(L)} ${P(ust)}V${P(m + e)}Q${P(L)} ${P(m)} ${P(L + e)} ${P(m)}L${pt.map((p) => `${P(p[0])} ${P(p[1])}`).join('L')}Q${P(Q)} ${P(m)} ${P(Q)} ${P(m + e)}V${P(ust)}M${P(t.x)} ${P(past)}V${P(m)}`;
    const ich = xs.filter((x) => x !== L && x !== Q);
    for (const x of ich) d += `M${P(x)} ${P(yy(x))}V${P(ust)}`;
    qosh(yaproqla(pt, { oraliq: 19, l: 11.5, boshlash: 8, oxir: 8, tashla: [[t.x, m], ...ich.map((x) => [x, yy(x)])] }));
    t.f.forEach((c, i) => { const s = i % 2 ? 1 : -1; b2 += yaproq(c.x, m + 24, s > 0 ? 0.6 : Math.PI - 0.6, 10.5, -s); });
  }
  q.push({ k: 'yol', d, stroke: rang.novda, sw }, { k: 'yol', d: b1, fill: rang.barg }, { k: 'yol', d: b2, fill: rang.barg2 }, { k: 'yol', d: gul, fill: rang.gul, stroke: rang.gul, sw: 0.9 });
  if (t.f.length > 1) q.push({ k: 'yol', d: yulduz(6.5), tx: t.x, ty: m, fill: rang.oltin, stroke: rang.qogoz, sw: 1.4 });
}

export function royxat(jl, { men = '', rang = YORUG } = {}) {
  const chiziqlar = [], odamlar = [];
  for (const t of jl.tugun) {
    const past = t.y - R + t.h + 6;
    if (t.f.length) novda(t, chiziqlar, rang);
    const q = medalyon(t.o, { men: t.id === men, rang }).map((b) => ({ ...b, tx: t.x, ty: t.y }));
    let y = t.y + R + 24;
    for (const s of t.ism) { q.push({ k: 'matn', s, x: t.x, y, font: ISM, fill: rang.siyoh }); y += 20; }
    if (t.yil) { q.push({ k: 'matn', s: t.yil, x: t.x, y: y - 1, font: YIL, fill: rang.kulrang }); y += 19; }
    t.juft.forEach((x, i) => {
      if (!i) y += 2;
      const w = kenglik(JUFT, x.s), cx = t.x + (x.izoh ? 0 : 9);
      if (!x.izoh) {
        const ux = cx - w / 2 - 15;
        q.push({ k: 'yol', d: doira(4.1), tx: ux, ty: y - 5, stroke: rang.oltin, sw: 1.6 }, { k: 'yol', d: doira(4.1), tx: ux + 5.4, ty: y - 5, stroke: rang.oltin, sw: 1.6 });
      }
      q.push({ k: 'matn', s: x.s, x: cx, y, font: JUFT, fill: rang.juft, juft: x.izoh ? '' : x.id });
      y += 19;
    });
    odamlar.push({ t, q, past });
  }
  return { chiziqlar, odamlar };
}

/* ---------- SVG ---------- */
const NS = 'http://www.w3.org/2000/svg';
export function el(nom, a = {}, ...bola) {
  const e = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(a)) if (v !== undefined && v !== '') e.setAttribute(k, v);
  e.append(...bola);
  return e;
}
let klip = 0;
export function svgBuyruq(b) {
  const tr = b.tx !== undefined ? `translate(${P(b.tx)} ${P(b.ty)})` : undefined;
  if (b.k === 'yol') return el('path', { d: b.d, transform: tr, fill: b.fill || 'none', 'fill-rule': b.qoida, stroke: b.stroke, 'stroke-width': b.sw && P(b.sw), opacity: b.op });
  if (b.k === 'matn') {
    const m = /^(\d+) ([\d.]+)px (.+)$/.exec(b.font);
    const e = el('text', { x: P(b.x), y: P(b.y), transform: tr, 'text-anchor': 'middle', fill: b.fill, 'font-weight': m[1], 'font-size': m[2], 'font-family': m[3] });
    e.textContent = b.s;
    if (b.juft) { e.dataset.juft = b.juft; e.classList.add('sh-juft'); }
    return e;
  }
  const id = `shk${++klip}`;
  const g = el('g', { transform: tr }, el('clipPath', { id }, el('path', { d: b.d })));
  g.append(el('image', { href: b.src, x: -b.r, y: -b.r, width: b.r * 2, height: b.r * 2, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#${id})` }));
  return g;
}
export function medalyonSvg(o, { olcham = 88, men = false, rang = YORUG } = {}) {
  const r = 40;
  const s = el('svg', { viewBox: '-47 -47 94 94', width: olcham, height: olcham, 'aria-hidden': 'true', class: 'medalyon' });
  s.append(...medalyon(o, { r, men, rang }).map(svgBuyruq));
  return s;
}

/** Ekran uchun: <g> ichiga chizadi. Har odam tugma boʻladi (klaviatura va ekran oʻqigich uchun ham). */
export function svgChiz(g, jl, { men, tanlangan, rang = YORUG, yozuv = (o) => o.ism } = {}) {
  const { chiziqlar, odamlar } = royxat(jl, { men, rang });
  const q1 = el('g', { class: 'sh-chiziqlar' }), q2 = el('g');
  for (const c of chiziqlar) q1.append(svgBuyruq(c));
  for (const { t, q } of odamlar) {
    const u = el('g', { class: 'sh-odam' + (t.id === tanlangan ? ' tanlangan' : ''), 'data-id': t.id, role: 'button', tabindex: '0', 'aria-label': yozuv(t.o) });
    u.append(el('rect', { x: P(t.x - KENG / 2), y: P(t.y - R - 10), width: KENG, height: P(t.h + 14), rx: 18, class: 'sh-maydon' }));
    u.append(...q.map(svgBuyruq));
    q2.append(u);
    if (t.f.length || t.yigiq) {
      const y = t.y - R + t.h + 12;
      const tg = el('g', { class: 'sh-yig' + (t.yigiq ? ' yopiq' : ''), 'data-yig': t.id, role: 'button', tabindex: '0', transform: `translate(${P(t.x)} ${P(y)})`, 'aria-label': t.yigiq ? `${t.o.ism}: ${t.yigiq} avlodni ochish` : `${t.o.ism}: avlodlarini yigʻish` });
      const w = t.yigiq ? 20 + String(t.yigiq).length * 8 : 18;
      tg.append(el('rect', { x: -22, y: -16, width: 44, height: 32, fill: 'transparent' }), el('rect', { x: -w / 2, y: -9, width: w, height: 18, rx: 9, class: 'sh-yig-fon' }));
      const m = el('text', { y: 4.5, 'text-anchor': 'middle', class: 'sh-yig-matn' });
      m.textContent = t.yigiq ? `+${t.yigiq}` : '−';
      tg.append(m); q2.append(tg);
    }
  }
  g.replaceChildren(q1, q2);
}

/** Namuna kartochkasi uchun kichkina siluet: gul va novdalar. */
export function siluet(sh, ildiz, rang = YORUG) {
  const jl = joylash(sh, ildiz), m = 70;
  const s = el('svg', { viewBox: `${P(jl.x0 - m)} ${-m} ${P(jl.kenglik + 2 * m)} ${P(jl.balandlik + 2 * m - 60)}`, 'aria-hidden': 'true', class: 'siluet', preserveAspectRatio: 'xMidYMid meet' });
  for (const t of jl.tugun) for (const c of t.f) s.append(el('path', { d: `M${P(t.x)} ${P(t.y)}C${P(t.x)} ${P(t.y + 130)} ${P(c.x)} ${P(c.y - 130)} ${P(c.x)} ${P(c.y)}`, fill: 'none', stroke: rang.novda, 'stroke-width': Math.max(6, 13 - t.ch) }));
  for (const t of jl.tugun) s.append(el('path', { d: yaproqHalqa(48, 74, 12), transform: `translate(${P(t.x)} ${P(t.y)})`, fill: rang.oltin }), el('path', { d: shakl(t.o.j, 50), transform: `translate(${P(t.x)} ${P(t.y)})`, fill: t.o.j === 'a' ? rang.feruza : rang.lojuvard, stroke: rang.oq, 'stroke-width': 6 }));
  return s;
}

/* ---------- kanvas ---------- */
export async function rasmlarniYukla(jl) {
  const r = new Map();
  await Promise.all([...new Set(jl.tugun.map((t) => t.o.rasm).filter(Boolean))].map(async (src) => {
    const i = new Image(); i.src = src;
    try { await i.decode(); r.set(src, i); } catch { /* ochilmagan rasm oʻrni boʻsh qoladi */ }
  }));
  return r;
}
export function kanvasBuyruq(c, b, rasmlar) {
  c.save();
  if (b.tx !== undefined) c.translate(b.tx, b.ty);
  if (b.op) c.globalAlpha = b.op;
  if (b.k === 'yol') {
    const p = new Path2D(b.d);
    if (b.fill) { c.fillStyle = b.fill; c.fill(p, b.qoida || 'nonzero'); }
    if (b.stroke) { c.strokeStyle = b.stroke; c.lineWidth = b.sw; c.lineCap = 'round'; c.stroke(p); }
  } else if (b.k === 'matn') {
    c.font = b.font; c.fillStyle = b.fill; c.textAlign = b.anchor || 'center'; c.fillText(b.s, b.x, b.y);
  } else {
    const i = rasmlar?.get(b.src);
    if (i) { c.clip(new Path2D(b.d)); const k = Math.max((2 * b.r) / i.naturalWidth, (2 * b.r) / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k; c.drawImage(i, -w / 2, -h / 2, w, h); }
  }
  c.restore();
}
export function kanvasChiz(c, jl, { men, rasmlar } = {}) {
  const { chiziqlar, odamlar } = royxat(jl, { men });
  chiziqlar.forEach((b) => kanvasBuyruq(c, b));
  odamlar.forEach(({ t, q }) => {
    q.forEach((b) => kanvasBuyruq(c, b, rasmlar));
    if (t.yigiq) kanvasBuyruq(c, { k: 'matn', s: A(`+${t.yigiq} avlod`), x: t.x, y: t.y - R + t.h + 14, font: YIL, fill: YORUG.anor });
  });
}
