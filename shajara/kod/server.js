/* Qisqa havola: shajara brauzerda AES-GCM bilan shifrlanadi, serverga faqat shifr ketadi.
 * Kalit havolaning # dan keyingi qismida turadi, brauzer uni serverga hech qachon yubormaydi.
 *   Tahrir havolasi:  #t=<id>.<A>   A — bosh kalit. Kimda shu havola boʻlsa, oʻsha admin.
 *   Koʻrish havolasi: #k=<id>.<V>   V — A dan olingan, orqaga qaytarib boʻlmaydigan kalit.
 *   Topshirish:       #b=<id>.<A>   bosh adminlikni boshqa odamga oʻtkazish: u qabul qilgach, yuborgan odam kichik admin boʻlib qoladi.
 *   Kichik admin:     #y=<id>.<V>.<n>.<J>   J — A dan olingan alohida kalit. Koʻradi va taklif yuboradi, tasdiqlash bosh adminda.
 * Serverdagi yozuv: [4 bayt: n][n bayt: V bilan shifrlangan ommaviy nusxa][A bilan shifrlangan toʻliq nusxa]
 * Ommaviy nusxada tirik odamlarning yili, joyi, izohi va rasmi yoʻq (egasi boshqacha tanlamasa).
 */
import { SERVER } from './sozlama.js';
import { manzilAsosi } from './ilova.js';
import { b64u, unb64u, siq, yoy, tozala, ulashishNusxasi } from './model.js';
import { takliflarniTozala } from './taklif.js';

export const serverBor = !!SERVER;
const izla = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const korishKaliti = async (A) => b64u((await izla(`shajara|korish|${A}`)).subarray(0, 16));
const tokenOl = async (A) => b64u(await izla(`shajara|token|${A}`));
const qisqa = async (s) => b64u((await izla(s)).subarray(0, 16));
const yKalit = (A, n) => qisqa(`shajara|yordamchi|${n}|${A}`); // J
const yToken = async (J) => b64u(await izla(`shajara|ytoken|${J}`));
const yShifr = (J) => qisqa(`shajara|taklif|${J}`);
const hex = (u) => [...u].map((x) => x.toString(16).padStart(2, '0')).join('');
const kalitOl = (k) => crypto.subtle.importKey('raw', unb64u(k), 'AES-GCM', false, ['encrypt', 'decrypt']);

async function yop(x, kalit) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const s = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await kalitOl(kalit), await siq(JSON.stringify(x))));
  const r = new Uint8Array(12 + s.length); r.set(iv); r.set(s, 12);
  return r;
}
async function och(u8, kalit) {
  const o = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.subarray(0, 12) }, await kalitOl(kalit), u8.subarray(12));
  return JSON.parse(await yoy(new Uint8Array(o)));
}
const shifrla = ({ server, asos, yuborilgan, ...toza }, kalit) => yop(toza, kalit); // kalitlar hech qachon ichiga tushmaydi
const oqi = async (u8, kalit) => tozala(await och(u8, kalit));
async function jism(sh, A, yashir) {
  const v = await shifrla(ulashishNusxasi(sh, { tiriklarniYashir: yashir }), await korishKaliti(A)), a = await shifrla(sh, A);
  const r = new Uint8Array(4 + v.length + a.length);
  new DataView(r.buffer).setUint32(0, v.length); r.set(v, 4); r.set(a, 4 + v.length);
  return r;
}
async function sorov(yol, opt = {}) {
  let j;
  try { j = await fetch(SERVER + yol, { ...opt, credentials: 'omit', referrerPolicy: 'no-referrer' }); } catch { throw new Error('Serverga ulanib boʻlmadi. Internetni tekshirib, qayta urinib koʻring.'); }
  if (j.ok) return j;
  const xato = new Error({ 404: 'Bu shajara topilmadi. Havola toʻliq koʻchirilmagan yoki egasi uni oʻchirgan.', 403: 'Bu havola bilan tahrirlab boʻlmaydi.', 409: 'Boshqa admin shajarani yangilagan.', 413: 'Shajara juda katta: rasmlarni kamaytiring.', 429: 'Juda koʻp soʻrov yoki koʻrilmagan taklif. Birozdan keyin urinib koʻring.' }[j.status] || `Server xatosi (${j.status}).`);
  xato.kod = j.status;
  throw xato;
}

export async function yarat(sh, { yashir = true } = {}) {
  const A = b64u(crypto.getRandomValues(new Uint8Array(16)));
  const j = await sorov('/v1/s', { method: 'POST', headers: { Authorization: `Bearer ${await tokenOl(A)}` }, body: await jism(sh, A, yashir) });
  const { id, ver } = await j.json();
  return { id, A, V: await korishKaliti(A), ver, yashir };
}
export async function yangila(sh, s, { majbur = false } = {}) {
  const j = await sorov(`/v1/s/${s.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${await tokenOl(s.A)}`, 'If-Match': majbur ? '*' : `"${s.ver}"` }, body: await jism(sh, s.A, s.yashir) });
  return { ...s, ver: (await j.json()).ver };
}
export const serverdanOchir = async (s) => sorov(`/v1/s/${s.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${await tokenOl(s.A)}` } });

/** Havola ichidagi #k=… yoki #t=… ni ochadi. */
export async function ochQisqa(tur, qiymat) {
  const [id, kalit] = qiymat.split('.');
  if (!serverBor) throw new Error('Qisqa havola serveri hali ulanmagan.');
  if (!/^\w{8,24}$/.test(id || '') || !/^[\w-]{22}$/.test(kalit || '')) throw new Error('Havola toʻliq koʻchirilmagan.');
  const j = await sorov(`/v1/s/${id}`);
  const ver = +(j.headers.get('ETag') || '').replace(/\D/g, '') || 1;
  const u = new Uint8Array(await j.arrayBuffer()), n = new DataView(u.buffer).getUint32(0);
  try {
    const sh = await oqi(tur === 't' ? u.subarray(4 + n) : u.subarray(4, 4 + n), kalit);
    return { sh, server: tur === 't' ? { id, A: kalit, V: await korishKaliti(kalit), ver, yashir: true } : { id, V: kalit, ver } };
  } catch { throw new Error('Havolaning oxiri notoʻgʻri koʻchirilgan, shuning uchun shajara ochilmadi.'); }
}
/** krill: true boʻlsa, havola ilk bor ochgan odamga krill yozuvida chiqadi. */
export const korishHavolasi = (s, krill) => `${manzilAsosi(krill)}#k=${s.id}.${s.V}`;
export const tahrirHavolasi = (s, krill) => `${manzilAsosi(krill)}#t=${s.id}.${s.A}`;
export const topshirHavolasi = (s, krill) => `${manzilAsosi(krill)}#b=${s.id}.${s.A}`;

/* ---------- kichik adminlar va takliflar ---------- */
const bosh = async (s, qosh = {}) => ({ Authorization: `Bearer ${await tokenOl(s.A)}`, ...qosh });
const kichik = async (s) => ({ Authorization: `Bearer ${await yToken(s.J)}`, 'X-Yordamchi': String(s.n) });
const baytlar = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
/** Yangi kichik admin uchun joy ochadi va uning raqamini qaytaradi. */
export async function yordamchiOch(s) {
  const n = 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 999998);
  await sorov(`/v1/s/${s.id}/y/${n}`, { method: 'PUT', headers: await bosh(s, { 'X-Iz': hex(await izla(await yToken(await yKalit(s.A, n)))) }) });
  return n;
}
/** Bosh admin kaliti bor odam istalgan kichik admin kalitini ola oladi: topshirgan odam oʻz joyini shundan biladi. */
export const yordamchiKaliti = (s, n) => yKalit(s.A, n);
export const yordamchiYop = async (s, n) => sorov(`/v1/s/${s.id}/y/${n}`, { method: 'DELETE', headers: await bosh(s) });
export const yordamchiHavolasi = async (s, n, krill) => `${manzilAsosi(krill)}#y=${s.id}.${s.V}.${n}.${await yKalit(s.A, n)}`;
/** Bosh admin: kutayotgan takliflar. Ochilmagani (buzilgan) tashlab ketiladi. */
export async function takliflarOl(s) {
  const q = await (await sorov(`/v1/s/${s.id}/t`, { headers: await bosh(s) })).json(), r = [];
  for (const x of q) try { const t = await och(baytlar(x.jism), await yShifr(await yKalit(s.A, x.n))); r.push({ tid: x.tid, n: x.n, vaqt: x.vaqt, takliflar: takliflarniTozala(t.takliflar), izoh: String(t.izoh || '').slice(0, 500) }); } catch { /* boshqa kalit */ }
  return r.filter((x) => x.takliflar.length);
}
export const taklifJavob = async (s, { tid, n }, javob) => sorov(`/v1/s/${s.id}/t/${tid}`, { method: 'PUT', headers: await bosh(s), body: await yop(javob, await yShifr(await yKalit(s.A, n))) });
/** Kichik admin: yuborish, oʻz takliflarining holati, qaytarib olish. */
export const taklifYubor = async (s, x) => (await (await sorov(`/v1/s/${s.id}/t`, { method: 'POST', headers: await kichik(s), body: await yop(x, await yShifr(s.J)) })).json()).tid;
export async function taklifHolati(s) {
  const q = await (await sorov(`/v1/s/${s.id}/t/meniki`, { headers: await kichik(s) })).json(), k = await yShifr(s.J);
  return Promise.all(q.map(async (x) => ({ tid: x.tid, kutmoqda: !x.holat, javob: x.javob ? await och(baytlar(x.javob), k).catch(() => null) : null })));
}
export const taklifOl = async (s, tid) => sorov(`/v1/s/${s.id}/t/${tid}`, { method: 'DELETE', headers: await kichik(s) });
/* ---------- Telegram xabarnomasi: bosh admin oʻzi yoqadi ----------
 * Kod bir martalik, 30 daqiqa yashaydi va odamning oʻz Telegramidan botga boradi: bot uning chat raqamini shifrlab serverga beradi.
 * Shajara kaliti (A) bunga aralashmaydi, serverda faqat kodning izi va shifrlangan raqam turadi. */
export const xabarYoqilgan = async (s) => !!(await (await sorov(`/v1/s/${s.id}/x`, { headers: await bosh(s) })).json()).yoq;
export const yangiXabarKodi = () => b64u(crypto.getRandomValues(new Uint8Array(16)));
export const xabarKodi = async (s, kod) => sorov(`/v1/s/${s.id}/x`, { method: 'PUT', keepalive: true, headers: await bosh(s, { 'X-Iz': hex(await izla(kod)) }) });
export const xabarOchir = async (s) => sorov(`/v1/s/${s.id}/x`, { method: 'DELETE', headers: await bosh(s) });
/** #y=id.V.n.J -> { id, V, n, J } */
export function yordamchiOqi(qiymat) {
  const [id, V, n, J] = qiymat.split('.');
  if (!/^\w{8,24}$/.test(id || '') || !/^[\w-]{22}$/.test(V || '') || !/^\d{1,6}$/.test(n || '') || !/^[\w-]{22}$/.test(J || '')) throw new Error('Havola toʻliq koʻchirilmagan.');
  return { id, V, n: +n, J };
}
