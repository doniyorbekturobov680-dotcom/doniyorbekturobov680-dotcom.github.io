/* Telegram ilovani shu sahifadan ochadi: kirish maʼlumotini oladi, bulutdagi shajaralarni tushiradi va kerakli sahifaga oʻtadi. */
import { BOT, MALUMOT, botBoshla, startOqi } from '../kod/bot.js';
import { bulutdanOl } from '../kod/bulut.js';
import { hammasi } from '../kod/ombor.js';
const p = new URLSearchParams(location.search), s = startOqi(MALUMOT.start), krill = s?.krill || p.get('yozuv') === 'krill', q = krill ? '?yozuv=krill' : '';
if (!BOT) location.replace(`../${q}`); // oddiy brauzerda ochilgan
else {
  botBoshla();
  if (krill && !s) try { localStorage.setItem('shajara-yozuv', 'krill'); } catch { /* */ } // botdagi kirillcha tugma: odamning oʻz tanlovi
  // Havola bilan kelgan odam kutib turmaydi, bulutni daraxt sahifasidagi roʻyxat tushiradi
  const belgi = 'shajara-bulut', olindi = (x) => { try { sessionStorage.setItem(belgi, x); } catch { /* */ } };
  if (s) olindi('0');
  const boshqa = s ? null : await Promise.race([bulutdanOl().then(() => olindi('1')).catch((e) => console.warn('bulut', e.message)), new Promise((r) => setTimeout(r, 5000))]);
  void boshqa;
  // Xabarnomadagi «Koʻrib chiqish»: oʻsha shajara ochiladi va takliflar oynasi chiqadi
  const bor = await hammasi(), t = p.get('t') && bor.find((x) => x.server?.id === p.get('t') && x.server.rol !== 'kichik');
  if (t) try { sessionStorage.setItem('shajara-och', t.id); } catch { /* */ }
  location.replace(s ? `../daraxt/${q}${s.hash}` : t ? `../daraxt/${q}#s=${t.id}` : bor.length ? `../daraxt/${q}` : `../${q}`);
}
