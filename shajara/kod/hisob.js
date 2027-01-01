/* Sulola hisobi va ziddiyatlarni topish. Hammasi telefonning oʻzida hisoblanadi. */
import { farzandlar, juftlar, yilSoni, tirikmi } from './model.js';
import { jinsAniqla, iz } from './jins.js';

/** Har odamning avlod raqami: eng qadimgi ajdod 1. Turmush oʻrtoqlar bir avlodda. */
export function avlodlar(sh) {
  const r = new Map();
  for (const bosh of [sh.men, ...sh.tartib]) {
    if (!sh.odamlar[bosh] || r.has(bosh)) continue;
    const guruh = new Map([[bosh, 0]]), q = [bosh];
    while (q.length) {
      const x = q.shift(), n = guruh.get(x), o = sh.odamlar[x];
      for (const [y, d] of [[o.ota, -1], [o.ona, -1], ...juftlar(sh, x).map((z) => [z, 0]), ...farzandlar(sh, x).map((z) => [z, 1])]) if (y && sh.odamlar[y] && !guruh.has(y)) { guruh.set(y, n + d); q.push(y); }
    }
    const kichik = Math.min(...guruh.values()); for (const [x, n] of guruh) r.set(x, n - kichik + 1);
  }
  return r;
}
export function nasli(sh, id) {
  const q = []; let qator = [id]; const korgan = new Set([id]);
  for (;;) { const k = []; for (const x of qator) for (const f of farzandlar(sh, x)) if (!korgan.has(f)) { korgan.add(f); k.push(f); } if (!k.length) break; q.push(k.length); qator = k; }
  return { jami: korgan.size - 1, qavat: q }; // qavat[0] farzandlar, qavat[1] nabiralar …
}
export function hisob(sh) {
  const T = sh.tartib, O = sh.odamlar, av = avlodlar(sh), n = av.size ? Math.max(...av.values()) : 0, qavat = Array.from({ length: n }, (_, i) => T.filter((x) => av.get(x) === i + 1).length);
  const eng = (f) => T.reduce((e, x) => { const v = f(x); return v !== null && (!e || v > e.v) ? { id: x, v } : e; }, null);
  const sana = (f) => { const m = new Map(); for (const x of T) { const [k, v] = f(O[x]); if (k) { const e = m.get(k) || { v, n: 0 }; e.n++; m.set(k, e); } } return [...m.values()].filter((e) => e.n > 1).sort((a, b) => b.n - a.n).slice(0, 5); };
  // Oila: farzandi bor ota-ona yoki er-xotin
  const oilalar = new Set(T.filter((x) => O[x].ota || O[x].ona).map((x) => [O[x].ota, O[x].ona].filter(Boolean).sort().join('|')));
  for (const x of T) for (const y of juftlar(sh, x)) { const k = [x, y].sort().join('|'); if (![...oilalar].some((z) => z === k)) oilalar.add(k); }
  const yosh = (x) => { const t = yilSoni(O[x].t), v = yilSoni(O[x].v); return t && v && v > t ? v - t : null; };
  return {
    jami: T.length, erkak: T.filter((x) => O[x].j !== 'a').length, ayol: T.filter((x) => O[x].j === 'a').length, avlod: n, qavat, oila: oilalar.size,
    vafot: T.filter((x) => !tirikmi(O[x])).length, tirik: T.filter((x) => tirikmi(O[x])).length,
    serfarzand: eng((x) => farzandlar(sh, x).length || null), qadimgi: eng((x) => (yilSoni(O[x].t) ? -yilSoni(O[x].t) : null)), uzun: eng(yosh),
    ismlar: sana((o) => [iz(o.ism).split(' ')[0], (o.ism || '').trim().split(/\s+/)[0]]), joylar: sana((o) => [iz(o.joy), o.joy]),
  };
}

/** Yozuvdagi ziddiyatlar: [{ kalit, id, id2, tur }]. Ogʻirlari oldinda. */
export function tekshir(sh) {
  const O = sh.odamlar, r = [], q = (ogir, tur, id, id2 = '', qosh = {}) => r.push({ ogir, tur, id, id2, kalit: `${tur}:${id}:${id2}`, ...qosh });
  for (const id of sh.tartib) {
    const o = O[id], t = yilSoni(o.t), v = yilSoni(o.v);
    if (t && v && v < t) q(3, 'vafot-oldin', id);
    if (t && v && v - t > 115) q(2, 'uzun-umr', id, '', { n: v - t });
    for (const [k, j] of [['ota', 'e'], ['ona', 'a']]) {
      const p = O[o[k]]; if (!p) continue;
      if (p.j !== j) q(3, `${k}-jinsi`, p.id, id);
      const pt = yilSoni(p.t), pv = yilSoni(p.v);
      if (t && pt && t - pt < 13) q(3, 'yosh-ota', p.id, id, { n: t - pt });
      else if (t && pt && t - pt > (k === 'ona' ? 55 : 85)) q(1, 'keksa-ota', p.id, id, { n: t - pt });
      if (t && pv && t > pv + (k === 'ota' ? 1 : 0)) q(3, 'vafotdan-keyin', p.id, id);
    }
    for (const y of juftlar(sh, id)) if (id < y && O[y].j === o.j) q(3, 'juft-jinsi', id, y);
    const g = jinsAniqla(o.ism); if (g.j && g.j !== o.j && g.ishonch >= 0.95) q(2, 'ism-jinsi', id, '', { j: g.j });
  }
  // Bir ota-onaning bir xil ismli farzandlari: ikki marta yozilgan boʻlishi mumkin
  const k = new Map(); for (const id of sh.tartib) { const o = O[id]; if (!o.ism || !(o.ota || o.ona)) continue; const z = `${o.ota}|${o.ona}|${iz(o.ism)}`; if (k.has(z)) q(2, 'takror', k.get(z), id); else k.set(z, id); }
  return r.sort((a, b) => b.ogir - a.ogir);
}
