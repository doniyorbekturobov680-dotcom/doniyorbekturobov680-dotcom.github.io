/* PNG va PDF: bir xil chizma, chop etishga tayyor ramka, sarlavha va (qisqa havola boʻlsa) QR kod bilan. */
import { kanvasBuyruq, kanvasChiz, rasmlarniYukla, joylash, YORUG } from './chizma.js';
import { koshinHoshiya, burchak, unvon, yulduz, OCHIQ, NAQSH } from './naqsh.js';
import qrcode from './qrcode.mjs';
import { ILOVA, faylChiqar, BOT } from './ilova.js';

const A = (x) => globalThis.alifbo.yoz(x);

const CHET = 96, BOSH = 190, OYOQ = 118;

async function shriftlar() {
  await Promise.all(['700 18px Alegreya', '500 30px Alegreya', '500 14px "Alegreya Sans"', '400 14px "Alegreya Sans"'].map((f) => document.fonts.load(f, 'AaОоʻўқ'))).catch(() => {});
}

function varaq(c, W, H, sh, jl, { men, rasmlar, qr, ostki }) {
  const b = Math.min(54, Math.max(24, Math.min(W, H) * 0.024)), k = Math.min(2.2, Math.max(0.85, b / 26));
  c.fillStyle = YORUG.qogoz; c.fillRect(0, 0, W, H);
  // koshin hoshiya, ichki zarhal chiziqlar va burchaklarda islimiy
  koshinHoshiya(W, H, b).forEach((x) => kanvasBuyruq(c, x));
  c.strokeStyle = YORUG.oltin; c.lineWidth = 1.6; c.strokeRect(b + 9, b + 9, W - 2 * b - 18, H - 2 * b - 18);
  for (const [x, y, sx, sy] of [[b + 9, b + 9, 1, 1], [W - b - 9, b + 9, -1, 1], [b + 9, H - b - 9, 1, -1], [W - b - 9, H - b - 9, -1, -1]]) {
    if (qr && sx < 0 && sy < 0) continue; // bu burchakda QR kod turadi
    c.save(); c.translate(x, y); c.scale(sx, sy); burchak(k * 0.8, OCHIQ).forEach((z) => kanvasBuyruq(c, z)); c.restore();
  }
  // unvon: sarlavha karnay ichida
  const nom = A(sh.nom || 'Oila shajarasi'), uh = 74 * Math.min(1.5, k), uy = b + 30 + uh / 2, eng = W - 2 * b - 250 * k * 0.8;
  let f = 38 * Math.min(1.5, k); const shr = () => { c.font = `700 ${f}px Alegreya, Amiri, Georgia, serif`; return c.measureText(nom).width; };
  while (shr() + uh * 2.3 > eng && f > 15) f -= 1;
  const uw = Math.max(260, shr() + uh * 2.3);
  kanvasBuyruq(c, { k: 'yol', d: unvon(uw + 14, uh + 10), tx: W / 2, ty: uy, fill: YORUG.oltin });
  kanvasBuyruq(c, { k: 'yol', d: unvon(uw, uh), tx: W / 2, ty: uy, fill: NAQSH.fon, stroke: NAQSH.oltinOch, sw: 1.4 });
  for (const s of [-1, 1]) kanvasBuyruq(c, { k: 'yol', d: yulduz(uh * 0.13), tx: W / 2 + s * (uw / 2 - uh * 0.62), ty: uy, fill: NAQSH.gul, stroke: NAQSH.oltinOch, sw: 1.2 });
  shr(); c.fillStyle = NAQSH.qogoz; c.textAlign = 'center'; c.fillText(nom, W / 2, uy + f * 0.33);

  const tepa = uy + uh / 2 + 34, past = H - b - 84;
  c.save();
  c.translate((W - jl.kenglik) / 2 - jl.x0, tepa + Math.max(0, (past - tepa - jl.balandlik) / 2));
  kanvasChiz(c, jl, { men, rasmlar });
  c.restore();
  const y = H - b - 30;
  c.font = '500 17px "Alegreya Sans", sans-serif'; c.fillStyle = YORUG.kulrang; c.textAlign = 'center'; c.fillText(ostki, W / 2, y);
  if (qr) {
    const q = qrcode(0, 'M'); q.addData(qr); q.make();
    const n = q.getModuleCount(), o = 112 * Math.min(1.6, k), t = o / (n + 4), x0 = W - b - 24 - o, y0 = H - b - 24 - o;
    c.fillStyle = '#fff'; c.fillRect(x0, y0, o, o); c.strokeStyle = YORUG.oltin; c.lineWidth = 1.6; c.strokeRect(x0, y0, o, o); c.fillStyle = YORUG.siyoh;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) c.fillRect(x0 + (j + 2) * t, y0 + (i + 2) * t, t + 0.15, t + 0.15);
  }
}

/** Kanvas tayyorlaydi. Qurilma katta rasmni koʻtara olmasa, oʻlchamni pasaytirib qayta chizadi. */
async function kanvas(sh, ildiz, opt) {
  await shriftlar();
  const jl = joylash(sh, ildiz, { yigiq: opt.yigiq });
  const rasmlar = await rasmlarniYukla(jl);
  let W = Math.max(jl.kenglik + CHET * 2, 660), H = jl.balandlik + BOSH + OYOQ + (opt.qr ? 40 : 0);
  W += Math.min(W, H) * 0.03; H += Math.min(W, H) * 0.06;
  if (opt.nisbat) { // PDF varagʻi: A-oʻlcham nisbatiga toʻldiramiz
    const n = Math.SQRT2;
    if (W >= H) { if (W / H > n) H = W / n; else W = H * n; } else if (H / W > n) W = H / n; else H = W * n;
  }
  const enKatta = opt.tomon || 9000;
  for (let k = Math.min(4, enKatta / Math.max(W, H)); k > 0.15; k *= 0.7) {
    if (W * k * H * k > 1.2e8) continue;
    const c = document.createElement('canvas');
    c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext('2d');
    if (!x) continue;
    x.scale(k, k);
    varaq(x, W, H, sh, jl, { ...opt, rasmlar });
    try { const p = x.getImageData(4, 4, 1, 1).data; if (p[3] !== 255) throw 0; } catch { c.width = c.height = 0; continue; }
    return { c, W, H, odam: jl.tugun.length };
  }
  throw new Error('Bu qurilma shuncha katta rasm chiza olmadi. Bitta shoxni «Faqat shu kishining avlodi» bilan ochib, qayta urinib koʻring.');
}
const blobga = (c, tur, sifat) => new Promise((ha, yoq) => c.toBlob((b) => (b ? ha(b) : yoq(new Error('Rasm tayyorlanmadi.'))), tur, sifat));

export async function png(sh, ildiz, opt) {
  const { c } = await kanvas(sh, ildiz, opt);
  const b = await blobga(c, 'image/png');
  const r = { blob: b, en: c.width, boy: c.height };
  c.width = c.height = 0;
  return r;
}

/** Bitta sahifali PDF. Varaq odamlar soniga qarab: A4, A3, A2 yoki A1. */
export async function pdf(sh, ildiz, opt) {
  const { c, W, H, odam } = await kanvas(sh, ildiz, { ...opt, nisbat: true, tomon: 8000 });
  const j = new Uint8Array(await (await blobga(c, 'image/jpeg', 0.93)).arrayBuffer());
  const en = c.width, boy = c.height; c.width = c.height = 0;
  const [nom, a, b] = odam <= 18 ? ['A4', 595.28, 841.89] : odam <= 45 ? ['A3', 841.89, 1190.55] : odam <= 110 ? ['A2', 1190.55, 1683.78] : ['A1', 1683.78, 2383.94];
  const [pw, ph] = W >= H ? [b, a] : [a, b];
  const E = new TextEncoder(), qism = [], orin = []; let n = 0;
  const yoz = (x) => { const u = typeof x === 'string' ? E.encode(x) : x; qism.push(u); n += u.length; };
  const obj = (i, f) => { orin[i] = n; yoz(`${i} 0 obj\n`); f(); yoz('\nendobj\n'); };
  const hex = (s) => '<FEFF' + Array.from({ length: s.length }, (_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
  const chiz = `q ${pw} 0 0 ${ph} 0 0 cm /R Do Q`;
  yoz('%PDF-1.4\n'); yoz(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, () => yoz('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2, () => yoz('<</Type/Pages/Kids[3 0 R]/Count 1>>'));
  obj(3, () => yoz(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</R 4 0 R>>>>/Contents 5 0 R>>`));
  obj(4, () => { yoz(`<</Type/XObject/Subtype/Image/Width ${en}/Height ${boy}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); yoz(j); yoz('\nendstream'); });
  obj(5, () => yoz(`<</Length ${chiz.length}>>\nstream\n${chiz}\nendstream`));
  obj(6, () => yoz(`<</Title${hex(A(sh.nom || 'Oila shajarasi'))}/Producer(talaba.me/shajara)>>`));
  const x = n;
  yoz(`xref\n0 7\n0000000000 65535 f \n${orin.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size 7/Root 1 0 R/Info 6 0 R>>\nstartxref\n${x}\n%%EOF\n`);
  return { blob: new Blob(qism, { type: 'application/pdf' }), varaq: nom };
}

export const faylNomi = (sh, kengaytma) => `${(sh.nom || 'Oila shajarasi').replace(/[ʻʼ‘’'`]/g, '').replace(/[^\p{L}\p{N} _-]+/gu, ' ').trim().slice(0, 60) || 'Shajara'}.${kengaytma}`;

/** Telefonda ulashish oynasi, kompyuterda yuklab olish. */
export async function ber(blob, nom, { ulash = false } = {}) {
  if (ILOVA || BOT) return faylChiqar(blob, nom);
  const f = new File([blob], nom, { type: blob.type });
  if (ulash && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f], title: nom }); return 'ulashildi'; } catch (e) { if (e.name === 'AbortError') return 'bekor'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nom; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return 'yuklandi';
}
