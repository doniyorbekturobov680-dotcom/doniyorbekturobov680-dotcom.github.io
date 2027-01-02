/* Telegram ichidagi ilova (Mini App, @yettiota_bot).
 * telegram.org skripti ataylab ulanmaydi: bu sahifalarda oila shajarasi va kalitlar ochiq turadi, begona kod kirmasin.
 * Telegram bilan faqat kerakli xabarlar almashiladi: https://core.telegram.org/api/web-events */
export const BOT_NOMI = 'yettiota_bot';
const WEB = 'https://web.telegram.org', KALIT = 'shajara-bot', G = globalThis;

/** Manzildagi #tgWebAppData=… ni oʻqiydi. Telegram uni faqat birinchi sahifaga beradi, keyingilariga sessionStorage orqali oʻtadi. */
export function boshlangichOqi(hash, qidiruv = '') {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  if (!p.has('tgWebAppVersion') && !p.has('tgWebAppData')) return null;
  const init = p.get('tgWebAppData') || '';
  let rang = '';
  try { const q = JSON.parse(p.get('tgWebAppThemeParams')).bg_color.match(/[\da-f]{2}/gi).map((x) => parseInt(x, 16)); rang = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11 < 128 ? 'tun' : 'kun'; } catch { /* rang kelmagan */ }
  return { init, ver: p.get('tgWebAppVersion') || '6.0', platforma: p.get('tgWebAppPlatform') || '', start: new URLSearchParams(init).get('start_param') || new URLSearchParams(qidiruv).get('tgWebAppStartParam') || '', rang };
}
let M = null;
if (G.document) {
  M = boshlangichOqi(location.hash, location.search);
  if (M) { try { sessionStorage.setItem(KALIT, JSON.stringify(M)); } catch { /* yopiq rejim: faqat shu sahifada ishlaydi */ } history.replaceState(null, '', location.pathname + location.search); } else try { M = JSON.parse(sessionStorage.getItem(KALIT)); } catch { /* */ }
}
export const BOT = !!M, MALUMOT = M || {};
export const yetadi = (v) => { const a = (MALUMOT.ver || '0').split('.').map(Number), b = v.split('.').map(Number); return a[0] > b[0] || (a[0] === b[0] && (a[1] || 0) >= (b[1] || 0)); };

export function post(tur, x = {}) {
  if (!BOT) return;
  try {
    if (G.TelegramWebviewProxy?.postEvent) G.TelegramWebviewProxy.postEvent(tur, JSON.stringify(x));
    else if (G.external && 'notify' in G.external) G.external.notify(JSON.stringify({ eventType: tur, eventData: x }));
    else if (G.parent !== G) G.parent.postMessage(JSON.stringify({ eventType: tur, eventData: x }), WEB); // faqat Telegram Web'ga
  } catch { /* eski Telegram bu xabarni bilmaydi */ }
}
const eshituvchi = new Map();
export function eshit(tur, f) { const q = eshituvchi.get(tur) || new Set(); eshituvchi.set(tur, q); q.add(f); return () => q.delete(f); }
export const keldi = (tur, x) => { let q = x; if (typeof x === 'string') try { q = JSON.parse(x); } catch { /* matn */ } for (const f of [...(eshituvchi.get(tur) || [])]) f(q || {}); };
if (BOT) {
  G.Telegram = { WebView: { receiveEvent: keldi } }; G.TelegramGameProxy = { receiveEvent: keldi }; G.TelegramGameProxy_receiveEvent = keldi;
  if (G.parent !== G) {
    addEventListener('message', (e) => { if (e.source !== parent || e.origin !== WEB) return; let x; try { x = JSON.parse(e.data); } catch { return; } if (x?.eventType === 'reload_iframe') { post('iframe_will_reload'); location.reload(); } else if (x?.eventType) keldi(x.eventType, x.eventData); });
    post('iframe_ready', { reload_supported: true });
  }
}
let tartib = 0;
/** Telegram bulutiga murojaat (CloudStorage): saveStorageValue, getStorageValues, getStorageKeys, deleteStorageValues */
export const sora = (method, params = {}, ms = 12000) => new Promise((ha, yoq) => {
  const req_id = `s${Date.now().toString(36)}${++tartib}`;
  const vaqt = setTimeout(() => { toxta(); yoq(new Error('Telegram javob bermadi')); }, ms);
  const toxta = eshit('custom_method_invoked', (x) => { if (x.req_id !== req_id) return; clearTimeout(vaqt); toxta(); if (x.error) yoq(new Error(x.error)); else ha(x.result); });
  post('web_app_invoke_custom_method', { req_id, method, params });
});

/* ---------- havolalar: talaba.me/shajara/daraxt/#k=… <-> t.me/yettiota_bot?startapp=… ---------- */
/** Bosh adminning oʻz havolasi (#t=) va ichiga shajara joylangan uzun havola (#d=) botga aylantirilmaydi. #b= — bosh adminlikni topshirish. */
export function botHavola(url) {
  const m = /^https:\/\/talaba\.me\/shajara\/daraxt\/(\?yozuv=krill)?#(?:([kb])=(\w{12})\.([\w-]{22})|(y)=(\w{12})\.([\w-]{22})\.(\d{1,6})\.([\w-]{22})|(n)=([a-z]+))$/.exec(url || '');
  if (!m) return '';
  return `https://t.me/${BOT_NOMI}?startapp=${m[1] ? 'c' : ''}${m[2] ? `${m[2]}${m[3]}${m[4]}` : m[5] ? `y${m[6]}${m[7]}${m[9]}${m[8]}` : `n${m[11]}`}`;
}
export function startOqi(s) {
  const m = /^(c?)(?:([kb])(\w{12})([\w-]{22})|y(\w{12})([\w-]{22})([\w-]{22})(\d{1,6})|n([a-z]+))$/.exec(s || '');
  if (!m) return null;
  return { krill: !!m[1], hash: m[2] ? `#${m[2]}=${m[3]}.${m[4]}` : m[5] ? `#y=${m[5]}.${m[6]}.${m[8]}.${m[7]}` : `#n=${m[9]}` };
}
export const ochTg = (url) => post('web_app_open_tg_link', { path_full: new URL(url).pathname + new URL(url).search });
export const ochTashqi = (url) => post('web_app_open_link', { url });
export function botUlash({ text = '', url = '' }) {
  const u = botHavola(url) || url;
  const p = new URLSearchParams(u ? { url: u, ...(text ? { text } : {}) } : { url: text }); // faqat matn boʻlsa, Telegram uni xabar qilib qoʻyadi
  post('web_app_open_tg_link', { path_full: `/share/url?${p.toString().replace(/\+/g, '%20')}` });
}
export const titra = (tur = 'light') => { if (yetadi('6.1')) post('web_app_trigger_haptic_feedback', tur === 'ok' ? { type: 'notification', notification_type: 'success' } : { type: 'impact', impact_style: tur }); };

/** Har sahifada: oynani toʻliq ochadi, pastga surilganda yopilib ketmaydigan qiladi, ranglarni moslaydi. */
export function botBoshla() {
  if (!BOT) return;
  document.documentElement.classList.add('botda'); if (/ios|macos/.test(MALUMOT.platforma)) document.documentElement.classList.add('botda-ios');
  post('web_app_ready'); post('web_app_expand');
  if (yetadi('7.7')) post('web_app_setup_swipe_behavior', { allow_vertical_swipe: false });
  const rang = () => { const c = getComputedStyle(document.documentElement), q = (n) => c.getPropertyValue(n).trim(); if (yetadi('6.9')) post('web_app_set_header_color', { color: '#0b3a42' }); if (yetadi('6.1')) post('web_app_set_background_color', { color: q('--qogoz') || '#f1f0e3' }); if (yetadi('7.10')) post('web_app_set_bottom_bar_color', { color: q('--oq') || '#fbfaf2' }); };
  rang(); addEventListener('rejim', rang);
  if (yetadi('8.0')) { eshit('safe_area_changed', (x) => document.documentElement.style.setProperty('--tg-past', `${+x.bottom || 0}px`)); post('web_app_request_safe_area'); }
  // Shajaradan tashqaridagi havolalar Telegram ichida emas, brauzerda ochiladi
  addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented) return;
    const u = new URL(a.href, location.href);
    if (u.origin === location.origin && u.pathname.startsWith('/shajara/') && !/\.apk$/.test(u.pathname)) return;
    e.preventDefault(); (u.hostname === 't.me' ? ochTg : ochTashqi)(u.href);
  });
}
export function botOrqaga(orqaga) {
  post('web_app_setup_back_button', { is_visible: true });
  eshit('back_button_pressed', () => { if (!orqaga()) post('web_app_close'); });
}
/** Saqlanmagan ish boʻlsa, Telegram yopishdan oldin soʻraydi. */
export const yopishdaSora = (ha) => { if (yetadi('6.2')) post('web_app_setup_closing_behavior', { need_confirmation: !!ha }); };

/* ---------- rasm va PDF: bot orqali oʻz yozishmasiga ---------- */
/** Havola bilan kirilgan boʻlsa, kirish maʼlumotida shajara kaliti bor: u serverga yuborilmaydi. */
export const faylMumkin = () => !!MALUMOT.init && !/^c?[bky]/.test(MALUMOT.start);
/** Xabarnomani shu yerning oʻzida yoqadi. false: bot bu odamga hali yoza olmaydi, botda «Start» ni bosishi kerak. */
export async function xabarUla(server, soz) {
  const j = await fetch(`${server}/ula`, { method: 'POST', headers: { 'X-Init': MALUMOT.init, 'Content-Type': 'text/plain' }, body: soz, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => null);
  return !!j?.ok;
}
export const startHavola = (soz) => `https://t.me/${BOT_NOMI}?start=${soz}`;
export async function faylYubor(server, blob, nom) {
  let j;
  try { j = await fetch(`${server}/fayl`, { method: 'POST', headers: { 'X-Init': MALUMOT.init, 'X-Nom': encodeURIComponent(nom), 'Content-Type': blob.type || 'application/octet-stream' }, body: blob, credentials: 'omit', referrerPolicy: 'no-referrer' }); } catch { throw new Error('Faylni yuborib boʻlmadi. Internetni tekshirib, qayta urinib koʻring.'); }
  if (j.status === 403) throw new Error('Botni yopib, qayta oching va yana urinib koʻring.');
  if (!j.ok) throw new Error('Bot faylni yubora olmadi. Botda «Start» tugmasini bosib, qayta urinib koʻring.');
  titra('ok');
}
