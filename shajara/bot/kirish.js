/* Telegram ilovani shu sahifadan ochadi: kirish maʼlumotini oladi, bulutdagi shajaralarni tushiradi va kerakli sahifaga oʻtadi. */
import { BOT, MALUMOT, botBoshla, startOqi } from '../kod/bot.js';
import { bulutdanOl } from '../kod/bulut.js';
import { hammasi } from '../kod/ombor.js';
const s = startOqi(MALUMOT.start), krill = s?.krill || new URLSearchParams(location.search).get('yozuv') === 'krill', q = krill ? '?yozuv=krill' : '';
if (!BOT) location.replace(`../${q}`); // oddiy brauzerda ochilgan
else {
  botBoshla();
  if (krill && !s) try { localStorage.setItem('shajara-yozuv', 'krill'); } catch { /* */ } // botdagi kirillcha tugma: odamning oʻz tanlovi
  // Havola bilan kelgan odam kutib turmaydi, bulutni daraxt sahifasidagi roʻyxat tushiradi
  const belgi = 'shajara-bulut', olindi = (x) => { try { sessionStorage.setItem(belgi, x); } catch { /* */ } };
  if (s) olindi('0');
  const boshqa = s ? null : await Promise.race([bulutdanOl().then(() => olindi('1')).catch((e) => console.warn('bulut', e.message)), new Promise((r) => setTimeout(r, 5000))]);
  void boshqa;
  location.replace(s ? `../daraxt/${q}${s.hash}` : (await hammasi()).length ? `../daraxt/${q}` : `../${q}`);
}
