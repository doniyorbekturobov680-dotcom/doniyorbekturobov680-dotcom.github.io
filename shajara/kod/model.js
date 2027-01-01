/* Shajara modeli: odamlar va ular orasidagi bogʻlanishlar. Hech qanday tarmoq soʻrovi yoʻq.
 *
 * Shajara: { v, id, nom, izoh, men, tartib:[id], odamlar:{id:Odam}, yangilandi }
 * Odam:    { id, ism, j:'e'|'a', t, v, o, joy, izoh, rasm, ota, ona, juft:[id] }
 *   j = jins (e - erkak, a - ayol), t = tugʻilgan yili, v = vafot yili, o = 1 boʻlsa vafot etgan
 *   s = 1 boʻlsa aka-ukalari orasidagi oʻrni aniq: tartib kattasidan kichigiga
 */
export const VERSIYA = 1;
export const CHEK = { odam: 2000, ism: 80, yil: 24, joy: 120, izoh: 1200, nom: 90, rasm: 400000 };

export function yangiId() {
  const a = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(a, (x) => (x % 36).toString(36)).join('');
}

export function yangiShajara(nom = '') {
  return { v: VERSIYA, id: yangiId() + yangiId(), nom, izoh: '', men: '', tartib: [], odamlar: {}, yangilandi: Date.now() };
}

export function odamQosh(sh, maydon = {}) {
  let id = yangiId();
  while (sh.odamlar[id]) id = yangiId();
  sh.odamlar[id] = { id, ism: '', j: 'e', t: '', v: '', o: 0, s: 0, joy: '', izoh: '', rasm: '', ota: '', ona: '', juft: [], ...maydon };
  sh.odamlar[id].id = id;
  sh.tartib.push(id);
  return id;
}

/* ---------- qarindoshlar ---------- */
export const odam = (sh, id) => sh.odamlar[id];
export const farzandlar = (sh, id) => sh.tartib.filter((x) => sh.odamlar[x].ota === id || sh.odamlar[x].ona === id);

export function juftlar(sh, id) {
  const r = new Set(sh.odamlar[id].juft);
  for (const x of sh.tartib) {
    const o = sh.odamlar[x];
    if (o.ota === id && o.ona) r.add(o.ona);
    if (o.ona === id && o.ota) r.add(o.ota);
    if (o.juft.includes(id)) r.add(x);
  }
  r.delete(id);
  return sh.tartib.filter((x) => r.has(x));
}

export function birodarlar(sh, id) {
  const o = sh.odamlar[id];
  return sh.tartib.filter((x) => x !== id && ((o.ota && sh.odamlar[x].ota === o.ota) || (o.ona && sh.odamlar[x].ona === o.ona)));
}

/** Ota tomondan (boʻlmasa ona tomondan) eng yuqori maʼlum ajdod. */
export function engTepa(sh, id) {
  const korgan = new Set();
  while (sh.odamlar[id] && !korgan.has(id)) {
    korgan.add(id);
    const o = sh.odamlar[id];
    const yuqori = o.ota || o.ona;
    if (!yuqori) return id;
    id = yuqori;
  }
  return id;
}

/** Yetti ota qatori: [oʻzi, 1-ota, ... 7-ota]. tomon='ona' boʻlsa birinchi qadam ona, keyin uning otalari. */
export function yettiOta(sh, id, tomon = 'ota') {
  const r = [id];
  let h = id;
  for (let i = 1; i <= 7; i++) {
    const o = sh.odamlar[h];
    h = o ? (i === 1 && tomon === 'ona' ? o.ona : o.ota) : '';
    r.push(h || '');
  }
  return r;
}

export function avlodlarSoni(sh, id, korgan = new Set()) {
  if (korgan.has(id)) return 0;
  korgan.add(id);
  return farzandlar(sh, id).reduce((n, f) => n + (korgan.has(f) ? 0 : 1 + avlodlarSoni(sh, f, korgan)), 0);
}

/* ---------- qoʻshish va oʻchirish ---------- */
/** Yili yozilgan yangi odamni aka-ukalari orasida yoshiga mos joyga qoʻyadi. */
function yoshiga(sh, id) {
  const o = sh.odamlar[id], t = yilSoni(o.t); if (!t) return id;
  const keyingi = farzandlar(sh, o.ota || o.ona).find((x) => x !== id && yilSoni(sh.odamlar[x].t) > t);
  if (keyingi) { sh.tartib.splice(sh.tartib.indexOf(id), 1); sh.tartib.splice(sh.tartib.indexOf(keyingi), 0, id); }
  return id;
}
export function farzandQosh(sh, kim, maydon, ikkinchi = '') {
  const o = sh.odamlar[kim];
  const ota = o.j === 'a' ? ikkinchi : kim;
  const ona = o.j === 'a' ? kim : ikkinchi;
  return yoshiga(sh, odamQosh(sh, { ...maydon, ota, ona }));
}

export function juftQosh(sh, kim, maydon) {
  const o = sh.odamlar[kim];
  const id = odamQosh(sh, { j: o.j === 'a' ? 'e' : 'a', ...maydon, juft: [kim] });
  o.juft.push(id);
  // Ikkinchi ota-onasi yozilmagan farzandlarni birinchi juftga bogʻlaymiz.
  if (juftlar(sh, kim).length === 1) {
    for (const f of farzandlar(sh, kim)) {
      const x = sh.odamlar[f];
      if (o.j === 'a' && !x.ota) x.ota = id;
      if (o.j !== 'a' && !x.ona) x.ona = id;
    }
  }
  return id;
}

export function otaOnaQosh(sh, kim, qaysi, maydon) {
  const o = sh.odamlar[kim];
  if (o[qaysi]) return o[qaysi];
  const boshqasi = qaysi === 'ota' ? 'ona' : 'ota';
  const id = odamQosh(sh, { ...maydon, j: qaysi === 'ota' ? 'e' : 'a' });
  const birga = o[boshqasi] ? sh.tartib.filter((x) => x !== id && sh.odamlar[x][boshqasi] === o[boshqasi] && !sh.odamlar[x][qaysi]) : [kim];
  for (const x of birga) sh.odamlar[x][qaysi] = id;
  if (o[boshqasi]) { sh.odamlar[id].juft.push(o[boshqasi]); sh.odamlar[o[boshqasi]].juft.push(id); }
  return id;
}

/** yosh: 'k' — kim dan kattasi (aka, opa), 'y' — kichigi (uka, singil). Berilmasa yiliga qarab joylashadi. */
export function birodarQosh(sh, kim, maydon, yosh = '') {
  const o = sh.odamlar[kim], id = odamQosh(sh, { ...maydon, ota: o.ota, ona: o.ona });
  if (!yosh) return yoshiga(sh, id);
  sh.odamlar[id].s = o.s = 1;
  sh.tartib.splice(sh.tartib.indexOf(id), 1);
  if (yosh === 'k') sh.tartib.splice(sh.tartib.indexOf(kim), 0, id);
  else { // kim dan keyin, yili katta boʻlgan birinchi ukasidan oldin
    const saf = farzandlar(sh, o.ota || o.ona).filter((x) => x !== id), i = saf.indexOf(kim), t = yilSoni(sh.odamlar[id].t);
    const keyingi = t ? saf.slice(i + 1).find((x) => yilSoni(sh.odamlar[x].t) > t) : '';
    sh.tartib.splice(keyingi ? sh.tartib.indexOf(keyingi) : sh.tartib.indexOf(saf[saf.length - 1]) + 1, 0, id);
  }
  return id;
}
/** Ikki tugʻishgandan qaysi biri katta: a dan b katta boʻlsa 1, kichik boʻlsa -1, nomaʼlum boʻlsa 0. */
export function kattami(sh, a, b) {
  const x = sh.odamlar[a], y = sh.odamlar[b], tx = yilSoni(x.t), ty = yilSoni(y.t);
  if (tx && ty && tx !== ty) return ty < tx ? 1 : -1;
  return x.s && y.s ? (sh.tartib.indexOf(b) < sh.tartib.indexOf(a) ? 1 : -1) : 0;
}

export function ochir(sh, id) {
  delete sh.odamlar[id];
  sh.tartib = sh.tartib.filter((x) => x !== id);
  for (const x of sh.tartib) {
    const o = sh.odamlar[x];
    if (o.ota === id) o.ota = '';
    if (o.ona === id) o.ona = '';
    o.juft = o.juft.filter((y) => y !== id);
  }
  if (sh.men === id) sh.men = '';
}

/** Birodarlari orasida oldinga (-1) yoki keyinga (+1) suradi. */
export function sur(sh, id, yon) {
  const o = sh.odamlar[id];
  const safda = farzandlar(sh, o.ota || o.ona);
  const k = safda.indexOf(id), b = safda[k + yon];
  if (!b) return false;
  const a = sh.tartib.indexOf(id), c = sh.tartib.indexOf(b);
  [sh.tartib[a], sh.tartib[c]] = [sh.tartib[c], sh.tartib[a]];
  sh.odamlar[id].s = sh.odamlar[b].s = 1;
  return true;
}

/* ---------- sana va holat ---------- */
export const yilSoni = (s) => { const m = /\d{3,4}/.exec(s || ''); return m ? +m[0] : 0; };
/** Tirik boʻlishi mumkin: vafoti belgilanmagan va 110 yildan oldin tugʻilmagan. */
export function tirikmi(o, bugun = new Date().getFullYear()) {
  if (o.o || o.v) return false;
  const t = yilSoni(o.t);
  return !(t && bugun - t > 110);
}
export function yillar(o) {
  const t = (o.t || '').trim(), v = (o.v || '').trim();
  if (t && v) return `${t}–${v}`;
  if (v) return `vaf. ${v}`;
  if (t) return o.o ? `${t}–?` : `${t}`;
  return '';
}

/* ---------- tozalash: fayl yoki havoladan kelgan narsaga ishonmaymiz ---------- */
const RASM = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const satr = (x, n) => (typeof x === 'string' || typeof x === 'number' ? String(x) : '').replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n);

export function tozala(x, { ichki = false } = {}) {
  if (!x || typeof x !== 'object' || !x.odamlar || typeof x.odamlar !== 'object') throw new Error('Bu shajara fayli emas.');
  const sh = yangiShajara(satr(x.nom, CHEK.nom));
  if (typeof x.id === 'string' && /^[a-z0-9]{6,24}$/.test(x.id)) sh.id = x.id;
  sh.izoh = satr(x.izoh, CHEK.izoh);
  if (Array.isArray(x.yordamchilar)) sh.yordamchilar = x.yordamchilar.slice(0, 50).map((y) => ({ n: +y?.n || 0, ism: satr(y?.ism, CHEK.ism), shox: satr(y?.shox, 40), ochiq: y?.ochiq ? 1 : 0 })).filter((y) => y.n);
  const kod = (v) => (typeof v === 'string' && /^[a-z0-9]{6,40}$/.test(v) ? v : ''), son = (v) => (Number.isFinite(+v) ? Math.max(0, +v) : 0);
  if (kod(x.bosh?.kod)) sh.bosh = { kod: kod(x.bosh.kod), ism: satr(x.bosh.ism, CHEK.ism), n: son(x.bosh.n) }; // bosh adminlik oʻtkazilgan: hozirgi egasi, oldingisining kichik admin raqami
  if (kod(x.topshir?.kod)) sh.topshir = { kod: kod(x.topshir.kod), kimga: satr(x.topshir.kimga, CHEK.ism), kimdan: satr(x.topshir.kimdan, CHEK.ism), n: son(x.topshir.n), v: son(x.topshir.v) };
  if (Array.isArray(x.tarix)) sh.tarix = x.tarix.slice(-60).map((y) => ({ v: son(y?.v), ism: satr(y?.ism, CHEK.ism), yoq: son(y?.yoq), ish: (Array.isArray(y?.ish) ? y.ish : []).slice(0, 60).map((z) => [satr(z?.[0], 1), satr(z?.[1], CHEK.ism)]) }));
  if (ichki && Array.isArray(x.manbalar)) sh.manbalar = x.manbalar;
  const idlar = (Array.isArray(x.tartib) ? x.tartib : Object.keys(x.odamlar)).filter((i) => typeof i === 'string' && /^[\w-]{1,40}$/.test(i) && Object.hasOwn(x.odamlar, i));
  const nodir = [...new Set(idlar)];
  if (nodir.length > CHEK.odam) throw new Error(`Shajarada ${CHEK.odam} tadan koʻp odam boʻlishi mumkin emas.`);
  const bor = new Set(nodir);
  for (const id of nodir) {
    const o = x.odamlar[id] || {};
    let rasm = typeof o.rasm === 'string' ? o.rasm : '';
    if (!(rasm.length <= CHEK.rasm && RASM.test(rasm)) && !(ichki && /^\.\.\/\.\.\/img\/[\w/.-]+\.webp$/.test(rasm))) rasm = '';
    sh.tartib.push(id);
    sh.odamlar[id] = {
      id, ism: satr(o.ism, CHEK.ism), j: o.j === 'a' ? 'a' : 'e', t: satr(o.t, CHEK.yil), v: satr(o.v, CHEK.yil), o: o.o ? 1 : 0, s: o.s ? 1 : 0,
      joy: satr(o.joy, CHEK.joy), izoh: satr(o.izoh, CHEK.izoh), rasm,
      ota: bor.has(o.ota) && o.ota !== id ? o.ota : '', ona: bor.has(o.ona) && o.ona !== id ? o.ona : '',
      juft: Array.isArray(o.juft) ? [...new Set(o.juft)].filter((y) => bor.has(y) && y !== id) : [],
    };
  }
  sh.men = bor.has(x.men) ? x.men : '';
  // Halqa (odam oʻziga ajdod boʻlib qolishi) boʻlsa, oʻsha bogʻni uzamiz.
  const holat = {};
  const yur = (id) => {
    holat[id] = 1;
    for (const q of ['ota', 'ona']) {
      const y = sh.odamlar[id][q];
      if (!y) continue;
      if (holat[y] === 1) sh.odamlar[id][q] = '';
      else if (!holat[y]) yur(y);
    }
    holat[id] = 2;
  };
  for (const id of sh.tartib) if (!holat[id]) yur(id);
  return sh;
}

export const nusxa = (sh) => structuredClone(sh);

/** Yillar yashirilishidan oldin kim katta ekani tartibda qoladi, shunda koʻruvchiga ham «aka» yoki «uka» aniq chiqadi. */
function yoshTartibi(sh) {
  const korildi = new Set();
  for (const id of sh.tartib.slice()) {
    const o = sh.odamlar[id], kalit = o.ota || o.ona; if (!kalit || korildi.has(kalit)) continue; korildi.add(kalit);
    const saf = farzandlar(sh, kalit); if (saf.length < 2 || !saf.every((x) => yilSoni(sh.odamlar[x].t))) continue;
    const orin = saf.map((x) => sh.tartib.indexOf(x)), yangi = saf.slice().sort((a, b) => yilSoni(sh.odamlar[a].t) - yilSoni(sh.odamlar[b].t));
    yangi.forEach((x, i) => { sh.tartib[orin[i]] = x; });
    if (new Set(saf.map((x) => yilSoni(sh.odamlar[x].t))).size === saf.length) saf.forEach((x) => { sh.odamlar[x].s = 1; });
  }
}
/** Tarqatish uchun nusxa: tirik odamlarning yili, joyi, izohi va rasmi olib tashlanadi. */
export function ulashishNusxasi(sh, { tiriklarniYashir = true, rasmsiz = false } = {}) {
  const n = nusxa(sh);
  for (const k of ['server', 'bosh', 'topshir', 'tarix']) delete n[k];
  // Kichik admin oʻz shoxini ochiq nusxadan biladi, lekin ismlari koʻrinmaydi
  if (n.yordamchilar) n.yordamchilar = n.yordamchilar.map((y) => ({ n: y.n, shox: y.shox }));
  if (tiriklarniYashir) yoshTartibi(n);
  for (const id of n.tartib) {
    const o = n.odamlar[id];
    if (rasmsiz) o.rasm = '';
    if (tiriklarniYashir && tirikmi(o)) Object.assign(o, { t: '', joy: '', izoh: '', rasm: '' });
  }
  return n;
}

/* ---------- havola kodi: JSON -> deflate -> base64url ---------- */
const b64u = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export { b64u, unb64u };

async function oqim(u8, Cls, chek = 12e6) {
  const o = new Blob([u8]).stream().pipeThrough(new Cls('deflate-raw')).getReader();
  const qism = []; let n = 0;
  for (;;) {
    const { done, value } = await o.read();
    if (done) break;
    n += value.length;
    if (n > chek) { o.cancel(); throw new Error('Havoladagi maʼlumot juda katta.'); }
    qism.push(value);
  }
  const r = new Uint8Array(n); let k = 0;
  for (const q of qism) { r.set(q, k); k += q.length; }
  return r;
}
export const siq = (matn) => oqim(new TextEncoder().encode(matn), CompressionStream);
export const yoy = async (u8) => new TextDecoder().decode(await oqim(u8, DecompressionStream));

/** Rasmsiz, ixcham shakl. Odamlar raqam bilan bogʻlanadi, boʻsh oxirgi maydonlar tashlanadi. */
export async function kodla(sh) {
  const r = Object.fromEntries(sh.tartib.map((id, i) => [id, i + 1]));
  const o = sh.tartib.map((id) => {
    const x = sh.odamlar[id];
    const q = [x.ism, r[x.ota] || 0, r[x.ona] || 0, x.j === 'a' ? 1 : 0, x.t, x.v, x.o ? 1 : 0, x.juft.map((y) => r[y]), x.joy, x.izoh, x.s ? 1 : 0];
    while (q.length > 1) { const s = q[q.length - 1]; if (s === '' || s === 0 || (Array.isArray(s) && !s.length)) q.pop(); else break; }
    return q;
  });
  return b64u(await siq(JSON.stringify([VERSIYA, sh.nom, r[sh.men] || 0, sh.izoh, o])));
}
export async function ochKod(kod) {
  if (!/^[\w-]{4,2000000}$/.test(kod)) throw new Error('Havola toʻliq emas.');
  const [, nom, men, izoh, o] = JSON.parse(await yoy(unb64u(kod)));
  if (!Array.isArray(o)) throw new Error('Havola buzilgan.');
  const id = (i) => (i ? `o${i}` : '');
  const odamlar = {};
  o.forEach((q, i) => {
    const [ism, ota, ona, j, t, v, ol, juft, joy, iz, s] = q;
    odamlar[id(i + 1)] = { ism, ota: id(ota), ona: id(ona), j: j ? 'a' : 'e', t, v, o: ol, juft: (juft || []).map(id), joy, izoh: iz, s };
  });
  return tozala({ nom, izoh, men: id(men), tartib: o.map((_, i) => id(i + 1)), odamlar });
}
