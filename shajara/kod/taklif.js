/* Kichik admin oʻzgarishlari: ikki nusxa farqini alohida-alohida takliflarga ajratadi, bosh admin tanlaganini qoʻllaydi.
 * Taklif turlari:
 *   { t: 'q', o: Odam, bog: [[id, 'ota'|'ona'|'juft']], oldin: id }   yangi odam, unga bogʻlanadigan borlar va safdagi oʻrni
 *   { t: 'o', id, m: { maydon: [eski, yangi] }, jq: [id], jx: [id] }   maydonlar va turmush oʻrtoqlik oʻzgarishi
 *   { t: 's', kim: id, saf: [id], eski: [id] }                         aka-ukalar tartibi
 *   { t: 'x', id, ism }                                               oʻchirish
 * Har qaysisida sq: [id] boʻlishi mumkin: safdagi oʻrni aniq deb belgilangan borlar (alohida taklif qilib koʻrsatilmaydi) */
import { farzandlar, juftlar, nusxa, tozala, ochir } from './model.js';

const MAYDON = ['ism', 'j', 't', 'v', 'o', 's', 'joy', 'izoh', 'rasm', 'ota', 'ona'];
export function farq(eski, yangi) {
  const E = eski.odamlar, Y = yangi.odamlar, r = [], sq = [], yangilar = yangi.tartib.filter((x) => !E[x]), ketgan = new Set(eski.tartib.filter((x) => !Y[x]));
  for (const id of yangilar) {
    const bog = [];
    for (const x of yangi.tartib) if (E[x]) { const o = Y[x]; if (o.ota === id) bog.push([x, 'ota']); if (o.ona === id) bog.push([x, 'ona']); if (o.juft.includes(id)) bog.push([x, 'juft']); }
    const keyin = yangi.tartib.slice(yangi.tartib.indexOf(id) + 1).find((x) => E[x]) || '';
    r.push({ t: 'q', o: structuredClone(Y[id]), bog, oldin: keyin });
  }
  for (const id of yangi.tartib) {
    if (!E[id]) continue;
    const a = E[id], b = Y[id], m = {};
    for (const k of MAYDON) {
      if (a[k] === b[k] || (!a[k] && !b[k])) continue;
      if ((k === 'ota' || k === 'ona') && ((!b[k] && ketgan.has(a[k])) || yangilar.includes(b[k]))) continue; // oʻchirish yoki qoʻshish ichida bor
      m[k] = [a[k] || '', b[k] || ''];
    }
    const jq = b.juft.filter((x) => !a.juft.includes(x) && E[x]), jx = a.juft.filter((x) => !b.juft.includes(x) && !ketgan.has(x));
    if (m.s && m.s[1] && Object.keys(m).length === 1 && !jq.length && !jx.length) { sq.push(id); continue; }
    if (Object.keys(m).length || jq.length || jx.length) r.push({ t: 'o', id, m, ...(jq.length ? { jq } : {}), ...(jx.length ? { jx } : {}) });
  }
  const korildi = new Set();
  for (const id of yangi.tartib) {
    const kim = Y[id].ota || Y[id].ona; if (!kim || korildi.has(kim) || !E[kim]) continue; korildi.add(kim);
    const saf = farzandlar(yangi, kim).filter((x) => E[x]), oldingi = farzandlar(eski, kim).filter((x) => Y[x] && saf.includes(x));
    if (oldingi.length === saf.length && saf.some((x, i) => x !== oldingi[i])) r.push({ t: 's', kim, saf, eski: oldingi });
  }
  for (const id of ketgan) r.push({ t: 'x', id, ism: E[id].ism });
  if (sq.length) { if (r.length) r[0].sq = sq; else for (const id of sq) r.push({ t: 'o', id, m: { s: [0, 1] } }); }
  return r;
}

/** Tanlangan takliflarni nusxaga qoʻllaydi. Qaytaradi: { sh, holat: ['ok' | 'bor' | 'yoq'] } */
export function qolla(asl, takliflar) {
  let sh = nusxa(asl); const holat = [], O = () => sh.odamlar;
  // Avval hamma yangi odamlar oʻrnini oladi, shunda ular bir-biriga bogʻlana oladi
  for (const q of takliflar) if (q.t === 'q' && !O()[q.o.id]) {
    O()[q.o.id] = structuredClone(q.o);
    const i = q.oldin ? sh.tartib.indexOf(q.oldin) : -1; if (i >= 0) sh.tartib.splice(i, 0, q.o.id); else sh.tartib.push(q.o.id);
    holat.push('ok');
  } else holat.push(q.t === 'q' ? 'bor' : 'ok');
  takliflar.forEach((q, n) => {
    for (const x of q.sq || []) if (O()[x]) O()[x].s = 1;
    if (q.t === 'q') { for (const [x, k] of q.bog || []) { const o = O()[x]; if (!o) continue; if (k === 'juft') { if (!o.juft.includes(q.o.id)) o.juft.push(q.o.id); } else if (!o[k]) o[k] = q.o.id; } return; }
    if (q.t === 'x') { if (O()[q.id]) ochir(sh, q.id); else holat[n] = 'yoq'; return; }
    if (q.t === 's') {
      const bor = q.saf.filter((x) => O()[x]), orin = bor.map((x) => sh.tartib.indexOf(x)).sort((a, b) => a - b);
      bor.forEach((x, i) => { sh.tartib[orin[i]] = x; }); return;
    }
    const o = O()[q.id]; if (!o) { holat[n] = 'yoq'; return; }
    for (const [k, [, v]] of Object.entries(q.m || {})) if (MAYDON.includes(k)) o[k] = v;
    for (const x of q.jq || []) if (O()[x] && !o.juft.includes(x)) o.juft.push(x);
    if (q.jx) o.juft = o.juft.filter((x) => !q.jx.includes(x));
  });
  const { server, yordamchilar } = asl;
  sh = tozala(sh); // begona qurilmadan kelgan maʼlumot: maydonlar, rasm va halqalar shu yerda tozalanadi
  if (server) sh.server = server; if (yordamchilar) sh.yordamchilar = yordamchilar;
  return { sh, holat };
}

/** i-taklif ishlashi uchun yana qaysilari kerak: yangi odamning yangi ota-onasi ham tasdiqlanishi shart. */
export function bogliq(takliflar, i) {
  const r = new Set(), yangi = new Map(takliflar.map((q, n) => [q.t === 'q' ? q.o.id : '', n]));
  const yur = (n) => {
    const q = takliflar[n], id = q.t === 'q' ? [q.o.ota, q.o.ona] : q.t === 'o' ? [q.m?.ota?.[1], q.m?.ona?.[1], ...(q.jq || [])] : [];
    for (const x of id) { const k = yangi.get(x); if (x && k !== undefined && k !== i && !r.has(k)) { r.add(k); yur(k); } }
  };
  yur(i); return r;
}
/** Bosh adminda shu orada boshqacha boʻlib qolgan maydonlar. */
export const ziddiyat = (sh, q) => (q.t !== 'o' || !sh.odamlar[q.id] ? [] : Object.entries(q.m || {}).filter(([k, [eski, yangi]]) => { const h = sh.odamlar[q.id][k] || ''; return h !== (eski || '') && h !== (yangi || ''); }).map(([k]) => k));

/** Kichik adminga berilgan shox: shu odam, uning nasli va ularning turmush oʻrtoqlari. shox boʻsh boʻlsa hamma joy. */
export function shoxOdamlari(sh, shox) {
  if (!shox || !sh.odamlar[shox]) return null;
  const r = new Set([shox]); let q = [shox];
  while (q.length) { const k = []; for (const x of q) for (const f of farzandlar(sh, x)) if (!r.has(f)) { r.add(f); k.push(f); } q = k; }
  for (const x of [...r]) for (const y of juftlar(sh, x)) r.add(y);
  return r;
}
/** Taklif ruxsat berilgan shox ichidami? yangi — shu takliflar qoʻllangandan keyingi shajara. */
export function doirada(yangi, shox, q) {
  const d = shoxOdamlari(yangi, shox); if (!d) return true;
  if (q.t === 'x') return true; // oʻchirilgan odam yangi nusxada yoʻq: eski nusxada tekshiriladi
  return d.has(q.t === 'q' ? q.o.id : q.t === 's' ? q.kim : q.id);
}
/** Begona qurilmadan kelgan takliflar roʻyxatini shaklan tekshiradi. */
export function takliflarniTozala(x) {
  if (!Array.isArray(x)) return [];
  const id = (v) => typeof v === 'string' && /^[\w-]{1,40}$/.test(v), idlar = (v) => (Array.isArray(v) ? v.filter(id).slice(0, 400) : []);
  return x.slice(0, 400).map((q) => { const y = bitta(q); if (y && q.sq) y.sq = idlar(q.sq); return y; }).filter(Boolean);
  function bitta(q) {
    if (q?.t === 'q' && id(q.o?.id)) { const o = tozala({ tartib: [q.o.id], odamlar: { [q.o.id]: q.o } }).odamlar[q.o.id]; for (const k of ['ota', 'ona']) o[k] = id(q.o[k]) ? q.o[k] : ''; o.juft = idlar(q.o.juft); return { t: 'q', o, bog: (Array.isArray(q.bog) ? q.bog : []).filter((b) => id(b?.[0]) && ['ota', 'ona', 'juft'].includes(b[1])).slice(0, 60), oldin: id(q.oldin) ? q.oldin : '' }; }
    if (q?.t === 'o' && id(q.id)) { const m = {}; for (const k of MAYDON) if (Array.isArray(q.m?.[k])) m[k] = q.m[k].slice(0, 2).map((v) => (typeof v === 'string' || typeof v === 'number' ? v : '')); return { t: 'o', id: q.id, m, jq: idlar(q.jq), jx: idlar(q.jx) }; }
    if (q?.t === 's' && id(q.kim)) return { t: 's', kim: q.kim, saf: idlar(q.saf), eski: idlar(q.eski) };
    if (q?.t === 'x' && id(q.id)) return { t: 'x', id: q.id, ism: String(q.ism || '').slice(0, 80) };
    return null;
  }
}
