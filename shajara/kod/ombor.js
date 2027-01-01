/* Shajaralar faqat shu qurilmada, brauzerning IndexedDB omborida turadi. */
const NOM = 'shajara', JADVAL = 'daraxtlar';
let baza;
const xotira = new Map(); // IndexedDB yopiq boʻlsa (baʼzi maxfiy rejimlar) — vaqtincha xotira
export let vaqtincha = false;

function och() {
  baza ||= new Promise((ha, yoq) => {
    const s = indexedDB.open(NOM, 1);
    s.onupgradeneeded = () => s.result.createObjectStore(JADVAL, { keyPath: 'id' });
    s.onsuccess = () => ha(s.result);
    s.onerror = () => yoq(s.error);
  }).catch((e) => { vaqtincha = true; throw e; });
  return baza;
}
async function amal(rejim, f) {
  const b = await och();
  return new Promise((ha, yoq) => {
    const t = b.transaction(JADVAL, rejim), s = f(t.objectStore(JADVAL));
    t.oncomplete = () => ha(s.result);
    t.onerror = t.onabort = () => yoq(t.error);
  });
}
const xabarBer = (id) => globalThis.dispatchEvent?.(new CustomEvent('ombor', { detail: { id } })); // bulut.js eshitadi
export async function saqla(sh) {
  sh.yangilandi = Date.now();
  xabarBer(sh.id);
  return qoy(sh);
}
/** Vaqtiga tegmay yozadi (boshqa telefondan kelgan nusxa). */
export async function qoy(sh) {
  try { await amal('readwrite', (j) => j.put(structuredClone(sh))); } catch { xotira.set(sh.id, structuredClone(sh)); vaqtincha = true; }
}
export async function ol(id) {
  try { return await amal('readonly', (j) => j.get(id)); } catch { return xotira.get(id); }
}
export async function hammasi() {
  let r;
  try { r = await amal('readonly', (j) => j.getAll()); } catch { r = [...xotira.values()]; }
  return r.sort((a, b) => b.yangilandi - a.yangilandi);
}
export async function ochirDaraxt(id) {
  xabarBer(id);
  return olibTashla(id);
}
/** Bulutga xabar bermay oʻchiradi: boshqa telefonda oʻchirilgan shajara. */
export async function olibTashla(id) {
  try { await amal('readwrite', (j) => j.delete(id)); } catch { xotira.delete(id); }
}
/** Brauzer joy yetmaganda oʻchirib yubormasin. */
export const mustahkamla = () => navigator.storage?.persist?.().catch(() => false);
