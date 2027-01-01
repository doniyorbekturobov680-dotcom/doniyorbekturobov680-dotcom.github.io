/* Brauzer, Android ilovasi va Telegram boti orasidagi farqlar bitta joyda. Ilovada Capacitor plaginlari window.Capacitor.Plugins orqali keladi. */
import { APK, BOT_SERVER } from './sozlama.js';
import { BOT, botBoshla, botOrqaga, botUlash, faylYubor } from './bot.js';
export { BOT };

export const ILOVA = !!globalThis.Capacitor?.isNativePlatform?.();
const P = () => globalThis.Capacitor.Plugins;
const SAYT = 'https://talaba.me/shajara/daraxt/';

/** Havolalar doim saytga olib boradi, ilova ichida ham (ilova sahifani https://localhost da ochadi). */
export const manzilAsosi = (krill = false) => (ILOVA ? SAYT : location.origin + location.pathname.replace(/index\.html$/, '')) + (krill ? '?yozuv=krill' : '');
export const shuSahifa = () => manzilAsosi() + location.hash;

export const ulashaOladi = ILOVA || BOT || !!globalThis.navigator?.share;
/** Telefonning «Yuborish» oynasi. Qaytaradi: 'ok', 'bekor' yoki 'yoq'. */
export async function ulash(x) {
  if (!ulashaOladi) return 'yoq';
  if (BOT) { botUlash(x); return 'ok'; }
  try { await (ILOVA ? P().Share.share({ ...x, dialogTitle: x.title }) : navigator.share(x)); return 'ok'; } catch (e) { return e.name === 'AbortError' || /cancel/i.test(e.message || '') ? 'bekor' : 'yoq'; }
}
const base64 = (blob) => new Promise((ha, yoq) => { const r = new FileReader(); r.onload = () => ha(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => yoq(r.error); r.readAsDataURL(blob); });
/** Ilovada fayl «Hujjatlar/Shajara» ga yoziladi va darhol yuborish oynasi ochiladi. */
export async function faylChiqar(blob, nom) {
  if (BOT) { await faylYubor(BOT_SERVER, blob, nom); return 'botda'; }
  const { Filesystem, Share } = P(), data = await base64(blob);
  let saqlandi = false;
  try { await Filesystem.writeFile({ path: `Shajara/${nom}`, data, directory: 'DOCUMENTS', recursive: true }); saqlandi = true; } catch { /* eski Android yoki ruxsat berilmadi: yuborish oynasidan saqlaydi */ }
  const { uri } = await Filesystem.writeFile({ path: nom, data, directory: 'CACHE' });
  try { await Share.share({ title: nom, files: [uri], dialogTitle: nom }); } catch (e) { if (!saqlandi) { if (/cancel/i.test(e.message || '')) return 'bekor'; throw e; } }
  return saqlandi ? 'saqlandi' : 'ulashildi';
}

/** https://talaba.me/shajara/daraxt/?yozuv=krill#k=… -> /shajara/daraxt/?yozuv=krill#k=… Boshqa manzillar ochilmaydi. */
export const ichkiYol = (url) => /^https:\/\/talaba\.me(\/shajara\/daraxt\/(?:index\.html)?(?:\?[\w=&-]*)?(?:#[a-z]=[\w.-]+)?)$/.exec(url || '')?.[1] || '';
/** Telefonning «orqaga» tugmasi va ilova ochiq turganda bosilgan talaba.me havolalari. orqaga() false qaytarsa, ilova yigʻiladi. */
export function ilovaniUla(orqaga = () => { if (history.length < 2) return false; history.back(); return true; }) {
  if (BOT) { botBoshla(); return botOrqaga(orqaga); }
  if (!ILOVA) return;
  const { App } = P();
  App.addListener('backButton', () => { if (!orqaga()) App.minimizeApp(); });
  App.addListener('appUrlOpen', (e) => { const y = ichkiYol(e.url); if (y) location.href = y; });
}
/** Saytda yangiroq APK boʻlsa, uning maʼlumotini qaytaradi. */
export async function yangiVersiya() {
  if (!ILOVA) return null;
  try {
    const [bor, sayt] = await Promise.all([P().App.getInfo(), fetch('https://talaba.me/shajara/yuklash/versiya.json', { cache: 'no-store', credentials: 'omit' }).then((r) => (r.ok ? r.json() : null))]);
    return sayt && +sayt.kod > +bor.build ? { ...sayt, apk: APK } : null;
  } catch { return null; }
}
/** Saytda: oflayn ishlashi uchun. Ilovada kerak emas, hamma narsa ichida. */
export function oflayn(yol) { if (!ILOVA && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(yol).catch(() => {}); }
