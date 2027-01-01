/* Telegram bulutidagi nusxa (CloudStorage): bot boshqa telefonda ochilsa ham shajaralar chiqadi.
 * Yozuv: s_<id> = "<vaqt36>.<boʻlaklar soni>", boʻlaklar s_<id>_<vaqt36>_<i>. Avval boʻlaklar, oxirida bosh yozuv: uzilib qolsa, eski nusxa butun turadi.
 * Oʻchirilgani x_<id> = "<vaqt36>" boʻlib qoladi: boshqa telefon uni qayta tiriltirib yubormaydi.
 * Rasmlar sigʻmaydi, ular faqat telefonda qoladi. Bot egasi bu xotirani oʻqiy olmaydi, u foydalanuvchining oʻz Telegramida. */
import { BOT, sora, yopishdaSora } from './bot.js';
import * as O from './ombor.js';
import { b64u, unb64u, siq, yoy } from './model.js';

const BOLAK = 4000, ENG_KOP = 90;
export const rasmsiz = (sh) => { const n = structuredClone(sh); for (const q of [n.odamlar, n.asos?.odamlar]) for (const o of Object.values(q || {})) delete o.rasm; return n; };
/** Bulutdan kelgan nusxaga shu telefondagi rasmlarni qaytaradi. */
export function rasmQoy(yangi, eski) { for (const [id, o] of Object.entries(yangi.odamlar || {})) { const r = eski?.odamlar?.[id]?.rasm; if (r && !o.rasm) o.rasm = r; } return yangi; }
const bosh = (v) => { const m = /^([0-9a-z]+)\.(\d{1,2})$/.exec(v || ''); return m ? { v: m[1], vaqt: parseInt(m[1], 36), n: +m[2] } : null; };
const kalitlar = (id, b) => Array.from({ length: b.n }, (_, i) => `s_${id}_${b.v}_${i}`);
const ol = async (q) => { const r = {}; for (let i = 0; i < q.length; i += 12) Object.assign(r, await sora('getStorageValues', { keys: q.slice(i, i + 12) })); return r; };
const ochir = (q) => (q.length ? sora('deleteStorageValues', { keys: q }) : null);

export async function bulutgaYoz(sh) {
  const s = b64u(await siq(JSON.stringify(rasmsiz(sh)))), b = { v: (sh.yangilandi || Date.now()).toString(36), n: Math.ceil(s.length / BOLAK) };
  if (b.n > ENG_KOP) throw new Error('Shajara bulutga sigʻmaydi');
  const nom = `s_${sh.id}`, eski = bosh((await ol([nom]))[nom]), q = kalitlar(sh.id, b);
  for (let i = 0; i < q.length; i += 4) await Promise.all(q.slice(i, i + 4).map((key, k) => sora('saveStorageValue', { key, value: s.slice((i + k) * BOLAK, (i + k + 1) * BOLAK) })));
  await sora('saveStorageValue', { key: nom, value: `${b.v}.${b.n}` });
  if (eski && eski.v !== b.v) await ochir(kalitlar(sh.id, eski));
}
export async function bulutdanOchir(id) { const nom = `s_${id}`, b = bosh((await ol([nom]))[nom]); await sora('saveStorageValue', { key: `x_${id}`, value: Date.now().toString(36) }); await ochir([nom, ...(b ? kalitlar(id, b) : [])]); }
/** Bulut va telefonni tenglashtiradi: yangirogʻi qoladi. Telefonda nima oʻzgargan boʻlsa, id larini qaytaradi. */
export async function bulutdanOl() {
  if (qarz().size) await yubor(); // avval telefonda qilingani (masalan, oʻchirish) yuboriladi
  const hamma = await sora('getStorageKeys'), ochgan = hamma.filter((k) => k.startsWith('x_')), ochganVaqt = ochgan.length ? await ol(ochgan) : {};
  const nomlar = hamma.filter((k) => /^s_[0-9A-Za-z]+$/.test(k)), boshlar = nomlar.length ? await ol(nomlar) : {}, ozgargan = [], bor = new Set();
  for (const k of nomlar) {
    const id = k.slice(2), b = bosh(boshlar[k]), shu = await O.ol(id); if (!b) continue;
    bor.add(id);
    if (shu && shu.yangilandi > b.vaqt) { await bulutgaYoz(shu); continue; }
    if (shu && shu.yangilandi === b.vaqt) continue;
    const r = await ol(kalitlar(id, b)), s = kalitlar(id, b).map((x) => r[x] || '').join('');
    try { const sh = JSON.parse(await yoy(unb64u(s))); if (sh.id !== id || !sh.odamlar) continue; sh.yangilandi = b.vaqt; await O.qoy(rasmQoy(sh, shu)); ozgargan.push(id); } catch { /* boʻlagi yetib kelmagan: telefondagi nusxaga tegilmaydi */ }
  }
  for (const sh of await O.hammasi()) if (!bor.has(sh.id)) { if (parseInt(ochganVaqt[`x_${sh.id}`] || '0', 36) > sh.yangilandi) { await O.olibTashla(sh.id); ozgargan.push(sh.id); } else await bulutgaYoz(sh); }
  return ozgargan;
}
/* Yozilmagani sahifa almashsa yoki ilova yopilsa ham yoʻqolmasin: id lari telefonda turadi, keyingi ochilishda yuboriladi. */
const KUT = 'shajara-bulut-kut';
const qarz = () => { try { return new Set(JSON.parse(localStorage.getItem(KUT) || '[]')); } catch { return new Set(); } };
const qarzYoz = (f) => { const q = qarz(); f(q); try { localStorage.setItem(KUT, JSON.stringify([...q])); } catch { /* yopiq rejim */ } };
let vaqt, ishda = Promise.resolve(), ozgarish = 0;
const yubor = () => { clearTimeout(vaqt); ishda = ishda.then(async () => {
  const boshi = ozgarish; let xato = false;
  for (const id of qarz()) try { const sh = await O.ol(id); await (sh ? bulutgaYoz(sh) : bulutdanOchir(id)); if (boshi === ozgarish) qarzYoz((q) => q.delete(id)); } catch (e) { xato = true; console.warn('bulut', e.message); }
  if (xato || boshi === ozgarish) yopishdaSora(false); // xato boʻlsa ham telefonda saqlangan, keyingi safar yuboriladi
}); return ishda; };
const rejala = () => { clearTimeout(vaqt); vaqt = setTimeout(yubor, 2000); };
/** Telefonga har saqlanganda 2 soniyadan keyin bulutga ham yozadi. */
export function bulutniUla() {
  if (!BOT) return;
  addEventListener('ombor', (e) => { ozgarish++; qarzYoz((q) => q.add(e.detail.id)); yopishdaSora(true); rejala(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && qarz().size) yubor(); });
  if (qarz().size) rejala();
}
