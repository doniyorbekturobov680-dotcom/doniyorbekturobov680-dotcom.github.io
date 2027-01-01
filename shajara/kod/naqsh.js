/* Sharqona naqshlar, hammasi kod bilan chiziladi (rasm fayli yoʻq):
 *   koshin   — "yulduz va xoch" koshini (Samarqand, Shahrisabz devorlaridagi eng keng tarqalgan girih)
 *   islimiy  — burama novda, yaproq va gul
 *   peshtoq  — madrasa ravogʻi
 *   shamsa   — qoʻlyozma bezagidagi quyosh-medalyon
 * Har funksiya chizish buyruqlari roʻyxatini qaytaradi, shuning uchun ekranda (SVG) ham, PNG/PDF da (kanvas) ham bir xil chiqadi.
 */
const P = (n) => Math.round(n * 100) / 100;
const { PI, sin, cos, atan2, hypot, min, max } = Math;

export const NAQSH = { koshin1: '#2f8f8c', koshin2: '#27507f', fon: '#0f4a50', fon2: '#0b3a42', oltin: '#c79a45', oltinOch: '#ecd9a4', barg: '#5f9f78', bargOch: '#9cc7a3', gul: '#c4604a', qogoz: '#f8f5ea' };

/* ---------- yulduz ---------- */
/** n qirrali yulduz. ich — ichki radius nisbati. */
export function yulduz(R, { n = 8, ich = 0.7654, a0 = 0, x = 0, y = 0 } = {}) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? R * ich : R, a = a0 + (i * PI) / n; d += `${i ? 'L' : 'M'}${P(x + r * cos(a))} ${P(y + r * sin(a))}`; }
  return d + 'Z';
}
export const doira = (r, x = 0, y = 0) => `M${P(x - r)} ${P(y)}A${P(r)} ${P(r)} 0 1 1 ${P(x + r)} ${P(y)}A${P(r)} ${P(r)} 0 1 1 ${P(x - r)} ${P(y)}Z`;
/** Uchli yaproqlar halqasi (shamsa nurlari). */
export function yaproqHalqa(r0, r1, n, { a0 = 0, en = 0.92, x = 0, y = 0 } = {}) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * 2 * PI) / n, w = (PI / n) * en, N = (r, b) => `${P(x + r * cos(b))} ${P(y + r * sin(b))}`, m = r0 + (r1 - r0) * 0.62;
    d += `M${N(r0, a - w)}Q${N(m, a - w * 0.95)} ${N(r1, a)}Q${N(m, a + w * 0.95)} ${N(r0, a + w)}Z`;
  }
  return d;
}

/* ---------- koshin ---------- */
/** Bitta katak (n×n), markazi (x,y). Takrorlansa yulduzlar uchi tutashadi, orasida xochlar paydo boʻladi. */
export function koshinKatak(n, x = 0, y = 0, c = NAQSH) {
  const R = n / 2, o = { tx: x, ty: y };
  return [{ k: 'yol', d: yulduz(R), fill: c.koshin1, stroke: c.oltin, sw: n * 0.032, ...o }, { k: 'yol', d: yulduz(R * 0.5), fill: c.fon2, stroke: c.oltinOch, sw: n * 0.02, ...o }, { k: 'yol', d: yulduz(R * 0.24), fill: c.oltin, ...o }];
}
/** Toʻrtburchak chetlari boʻylab koshin hoshiya: butun katak sigʻishi uchun oʻlchami moslanadi. */
export function koshinHoshiya(W, H, b, c = NAQSH) {
  const q = [{ k: 'yol', d: `M0 0H${P(W)}V${P(H)}H0ZM${b} ${b}V${P(H - b)}H${P(W - b)}V${b}Z`, fill: c.koshin2, qoida: 'evenodd' }];
  const nx = max(2, Math.round(W / b)), ny = max(2, Math.round(H / b)), sx = W / nx, sy = H / ny;
  for (let i = 0; i < nx; i++) for (const y of [b / 2, H - b / 2]) q.push(...koshinKatak(b, (i + 0.5) * sx, y, c));
  for (let i = 1; i < ny - 1; i++) for (const x of [b / 2, W - b / 2]) q.push(...koshinKatak(b, x, (i + 0.5) * sy, c));
  q.push({ k: 'yol', d: `M1 1H${P(W - 1)}V${P(H - 1)}H1ZM${b} ${b}H${P(W - b)}V${P(H - b)}H${b}Z`, stroke: c.oltin, sw: max(1.2, b * 0.07) });
  return q;
}

/* ---------- islimiy ---------- */
/** Yaproq: oʻq boʻylab uzunligi l, uchi biroz bukilgan. */
export function yaproq(x, y, a, l, yon = 1) {
  const ca = cos(a), sa = sin(a), N = (u, v) => `${P(x + u * l * ca - v * yon * l * sa)} ${P(y + u * l * sa + v * yon * l * ca)}`;
  return `M${N(0, 0)}C${N(0.12, 0.34)} ${N(0.58, 0.46)} ${N(1, 0.1)}C${N(0.72, 0.02)} ${N(0.36, -0.16)} ${N(0, 0)}Z`;
}
/** Kichik gul: n bargli. */
export function gul(x, y, r, n = 6, a0 = 0) {
  let d = '';
  for (let i = 0; i < n; i++) { const a = a0 + (i * 2 * PI) / n; d += doira(r * 0.42, x + r * 0.58 * cos(a), y + r * 0.58 * sin(a)); }
  return d;
}
/** Burama novda. Qaytaradi: novda, yaproqlar va markazdagi gul. */
export function burama({ x, y, R, a0 = 0, yon = 1, aylana = 1.45, q = 1, c = NAQSH }) {
  const M = 64, pt = [];
  for (let i = 0; i <= M; i++) { const t = i / M, r = R * (1 - 0.8 * t ** 0.9), a = a0 + yon * t * 2 * PI * aylana; pt.push([x + r * cos(a), y + r * sin(a)]); }
  let novda = `M${pt.map((p) => `${P(p[0])} ${P(p[1])}`).join('L')}`, b1 = '', b2 = '', yol = 0, k = 0;
  const qadam = R * 0.36;
  for (let i = 1; i < M; i++) {
    yol += hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1]);
    if (yol < qadam * (1 - (0.45 * i) / M)) continue;
    yol = 0; k++;
    const a = atan2(pt[i + 1][1] - pt[i][1], pt[i + 1][0] - pt[i][0]), s = k % 2 ? 1 : -1, l = R * (0.42 - (0.2 * i) / M);
    const y1 = yaproq(pt[i][0], pt[i][1], a + s * 0.72, l, -s);
    if (k % 3) b1 += y1; else b2 += y1;
  }
  const g = R * 0.27;
  return [{ k: 'yol', d: novda, stroke: c.oltin, sw: 1.7 * q }, { k: 'yol', d: b1, fill: c.bargOch }, { k: 'yol', d: b2, fill: c.oltinOch }, { k: 'yol', d: gul(x, y, g, 6), fill: c.gul }, { k: 'yol', d: doira(g * 0.34, x, y), fill: c.oltinOch }];
}

/** Novda chizigʻi: toʻlqinsimon sap, yaproq va gʻunchalar. pt — nuqtalar [x,y], uzun oraliqda teng joylanadi. */
export function yaproqla(pt, { oraliq = 21, l = 11, boshlash = 12, oxir = 10, tashla = [], urug = 0 } = {}) {
  let yol = 0, jami = 0, k = urug, bir = '', ikki = '', gunch = '';
  const uz = pt.slice(1).reduce((s, p, i) => s + hypot(p[0] - pt[i][0], p[1] - pt[i][1]), 0);
  for (let i = 1; i < pt.length; i++) {
    const d = hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1]); yol += d; jami += d;
    if (jami < boshlash || uz - jami < oxir || yol < oraliq) continue;
    if (tashla.some(([x, y]) => hypot(x - pt[i][0], y - pt[i][1]) < 13)) continue;
    yol = 0; k++;
    const a = atan2(pt[i][1] - pt[i - 1][1], pt[i][0] - pt[i - 1][0]), s = k % 2 ? 1 : -1;
    if (k % 7 === 3) { const gx = pt[i][0] - s * 9 * sin(a), gy = pt[i][1] + s * 9 * cos(a); gunch += `M${P(pt[i][0])} ${P(pt[i][1])}L${P(gx)} ${P(gy)}` + gul(gx, gy, 4.6, 5, a); } else if (k % 2) bir += yaproq(pt[i][0], pt[i][1], a + s * 0.85, l, -s); else ikki += yaproq(pt[i][0], pt[i][1], a + s * 0.85, l, -s);
  }
  return { bir, ikki, gunch };
}

/* ---------- peshtoq ---------- */
/** Ravoq yoʻli: eni w, balandligi h; yelkasi ys, uchi yt balandlikda. */
export function ravoq(x0, x1, yt, ys, yp) {
  const m = (x0 + x1) / 2, w = x1 - x0, h = ys - yt;
  return `M${P(x0)} ${P(yp)}V${P(ys)}C${P(x0)} ${P(ys - h * 0.62)} ${P(m - w * 0.2)} ${P(yt + h * 0.2)} ${P(m)} ${P(yt)}C${P(m + w * 0.2)} ${P(yt + h * 0.2)} ${P(x1)} ${P(ys - h * 0.62)} ${P(x1)} ${P(ys)}V${P(yp)}Z`;
}
/** Peshtoq bezagi: hoshiya, ravoq ustidagi islimiy bilan toʻldirilgan "toʻpgʻoza"lar. {fon, islimiy, hoshiya, ravoq} */
export function peshtoq(W, H, { b = 18, ust = 150, c = NAQSH } = {}) {
  const ich = b + max(7, b * 0.42), yt = b + max(12, b * 0.7), ys = b + ust;
  const yol = ravoq(ich, W - ich, yt, ys, H);
  const isl = [], R = min(ust * 0.36, W * 0.13);
  // Burchaklardan ravoq uchiga qarab kichrayib boradigan buramalar, oʻrtaga nisbatan simmetrik
  const joy = [[0.1, 0.27, 1], [0.255, 0.16, 0.72], [0.365, 0.1, 0.5], [0.065, 0.66, 0.66], [0.44, 0.07, 0.34]];
  for (const [fx, fy, k] of joy) for (const s of [1, -1]) {
    const x = s > 0 ? b + fx * (W - 2 * b) : W - b - fx * (W - 2 * b);
    isl.push(...burama({ x, y: b + fy * ust, R: R * k, a0: s > 0 ? PI * 0.75 : PI * 0.25, yon: s, c, q: max(0.8, R / 60) }));
  }
  return { yol, ich, ys, islimiy: isl, hoshiya: koshinHoshiya(W, H, b, c) };
}

/* ---------- boʻlim ajratkichi: gorizontal islimiy novda ---------- */
export function novdaChiziq(W, { h = 30, c = NAQSH } = {}) {
  const m = h / 2, pt = [], q = [];
  for (let x = 0; x <= W; x += 3) pt.push([x, m + sin((x - W / 2) / 15) * h * 0.2 * min(1, x / 40, (W - x) / 40)]);
  const y = yaproqla(pt, { oraliq: 15, l: h * 0.38, tashla: [[W / 2, m]] });
  q.push({ k: 'yol', d: `M${pt.map((p) => `${P(p[0])} ${P(p[1])}`).join('L')}`, stroke: c.oltin, sw: 1.6 }, { k: 'yol', d: y.bir, fill: c.barg }, { k: 'yol', d: y.ikki, fill: c.koshin1 }, { k: 'yol', d: y.gunch, fill: c.gul, stroke: c.gul, sw: 0.8 });
  q.push({ k: 'yol', d: yulduz(h * 0.44), tx: W / 2, ty: m, fill: c.koshin2, stroke: c.oltin, sw: 1.4 }, { k: 'yol', d: yulduz(h * 0.18), tx: W / 2, ty: m, fill: c.oltin });
  return q;
}

/* ---------- shamsa: katta dumaloq bezak ---------- */
export function shamsa(R, c = NAQSH) {
  const q = [{ k: 'yol', d: yaproqHalqa(R * 0.86, R, 32, { en: 1 }), fill: c.oltin }, { k: 'yol', d: doira(R * 0.88), fill: c.koshin2, stroke: c.oltin, sw: R * 0.012 }];
  q.push({ k: 'yol', d: yaproqHalqa(R * 0.58, R * 0.84, 16), fill: c.koshin1, stroke: c.oltin, sw: R * 0.008 }, { k: 'yol', d: yaproqHalqa(R * 0.58, R * 0.76, 16, { en: 0.5 }), fill: c.oltinOch });
  q.push({ k: 'yol', d: doira(R * 0.58), fill: c.fon, stroke: c.oltin, sw: R * 0.014 });
  for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; q.push(...burama({ x: R * 0.4 * cos(a), y: R * 0.4 * sin(a), R: R * 0.14, a0: a + PI, yon: i % 2 ? 1 : -1, aylana: 1, q: R / 190, c })); }
  q.push({ k: 'yol', d: yulduz(R * 0.25), fill: c.qogoz, stroke: c.oltin, sw: R * 0.014 }, { k: 'yol', d: gul(0, 0, R * 0.14, 8), fill: c.gul }, { k: 'yol', d: doira(R * 0.05), fill: c.oltin });
  return q;
}

/* ---------- unvon: qoʻlyozma sarlavhasi uchun uchli karnay ---------- */
export function unvon(w, h) {
  const e = h * 0.95, x = w / 2, y = h / 2, n = (a, b) => `${P(a)} ${P(b)}`;
  return `M${n(-x + e, -y)}H${P(x - e)}C${n(x - e * 0.5, -y)} ${n(x - e * 0.5, -y * 0.42)} ${n(x, 0)}C${n(x - e * 0.5, y * 0.42)} ${n(x - e * 0.5, y)} ${n(x - e, y)}H${P(-x + e)}C${n(-x + e * 0.5, y)} ${n(-x + e * 0.5, y * 0.42)} ${n(-x, 0)}C${n(-x + e * 0.5, -y * 0.42)} ${n(-x + e * 0.5, -y)} ${n(-x + e, -y)}Z`;
}
/** Burchak bezagi: uchta burama. Burchak (0,0) da, oʻngga va pastga oʻsadi. */
export function burchak(k = 1, c = NAQSH) {
  return [...burama({ x: 52 * k, y: 50 * k, R: 36 * k, a0: PI * 0.05, yon: -1, c, q: k }), ...burama({ x: 110 * k, y: 30 * k, R: 21 * k, a0: PI, yon: 1, c, q: k }), ...burama({ x: 30 * k, y: 108 * k, R: 21 * k, a0: -PI / 2, yon: -1, c, q: k })];
}
/** Och fonda islimiy ranglari. */
export const OCHIQ = { ...NAQSH, oltin: '#b98b38', bargOch: '#5f9f78', oltinOch: '#2f8f8c' };
