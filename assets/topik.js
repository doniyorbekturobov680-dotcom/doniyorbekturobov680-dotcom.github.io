/* TOPIK ball kalkulyatori (bosh sahifa va toollar/topik-kalkulyator/). Chegaralar: _tools/topik.py bilan bir xil. */
(() => {
  const el = document.getElementById('topikHisob'); if (!el) return;
  const QOIDA = {
    II: { bolim: ['t', 'y', 'o'], p: { max: 100, ch: [[3, 120], [4, 150], [5, 190], [6, 230]] }, i: { max: 200, ch: [[3, 191], [4, 291], [5, 361], [6, 431]] } },
    I: { bolim: ['t', 'o'], p: { max: 100, ch: [[1, 80], [2, 140]] }, i: { max: 200, ch: [[1, 121], [2, 236]] } }
  };
  const NOM = { t: 'tinglash', y: 'yozish', o: "o'qish" };
  const KITOB = { t: 'Tinglash kitobini bepul olish', y: 'Yozish kitobini bepul olish', o: "O'qish kitobini bepul olish" };
  const $ = id => document.getElementById(id);
  const qator = Object.fromEntries([...el.querySelectorAll('.tk-r')].map(r => [r.dataset.b, r]));
  const h = { tur: 'II', shakl: 'p', b: { t: 62, y: 40, o: 74 } };

  // Havola orqali kelgan natija: #II-p-62-40-74
  const m = location.hash.match(/^#(II|I)-(p|i)-(\d+)-(\d+)-(\d+)$/);
  if (m) { h.tur = m[1]; h.shakl = m[2]; h.b = { t: +m[3], y: +m[4], o: +m[5] }; }

  const chiz = () => {
    const q = QOIDA[h.tur], s = q[h.shakl], jamiMax = s.max * q.bolim.length;
    Object.entries(qator).forEach(([k, r]) => {
      r.hidden = !q.bolim.includes(k);
      h.b[k] = Math.max(0, Math.min(s.max, Math.round(h.b[k]) || 0));
      const [n, sl] = [r.querySelector('.tk-n'), r.querySelector('.tk-s')];
      n.max = sl.max = s.max; sl.value = h.b[k];
      if (document.activeElement !== n) n.value = h.b[k];
      r.style.setProperty('--v', h.b[k] / s.max * 100 + '%');
    });
    el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === h.tur));
    el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === h.shakl));
    const jami = q.bolim.reduce((a, k) => a + h.b[k], 0);
    const olgan = s.ch.filter(c => jami >= c[1]).pop(), keyingi = s.ch.find(c => jami < c[1]);
    $('tkDaraja').textContent = olgan ? olgan[0] : '—';
    $('tkDarajaNomi').textContent = olgan ? '-daraja' : 'hali daraja yo\'q';
    $('tkJami').textContent = jami; $('tkMax').textContent = `/ ${jamiMax} ball`;
    // zinapoya
    const n = s.ch.length;
    $('tkZina').innerHTML = s.ch.map((c, i) => `<i class="${jami >= c[1] ? 'on' : ''}${keyingi === c ? ' next' : ''}" style="--h:${30 + 70 * (i + 1) / n}%;--k:${keyingi === c ? Math.max(.04, (jami - (i ? s.ch[i - 1][1] : 0)) / (c[1] - (i ? s.ch[i - 1][1] : 0))) : jami >= c[1] ? 1 : 0}"><b>${c[0]}</b><small>${c[1]}</small></i>`).join('');
    const kuch = q.bolim.map(k => [k, s.max - h.b[k]]).sort((a, b) => b[1] - a[1])[0];
    if (keyingi) {
      const yana = keyingi[1] - jami, savol = Math.ceil(yana / 2);
      const izoh = h.tur === 'II' && h.shakl === 'p' && savol <= 25 ? ` Bu tinglash yoki o'qishda ${savol} ta to'g'ri javob.` : '';
      $('tkKeyingi').innerHTML = `${keyingi[0]}-darajaga yana <b>${yana} ball</b> kerak.${izoh}`;
    } else {
      $('tkKeyingi').innerHTML = h.tur === 'II' ? '<b>Eng yuqori daraja.</b> Tabriklayman!' : '<b>TOPIK I dan o\'tdingiz.</b> Keyingi maqsad: TOPIK II.';
    }
    $('tkMaslahat').textContent = kuch[1] > 0 ? `Eng katta zaxira ${NOM[kuch[0]]}da: ${h.b[kuch[0]]} / ${s.max}.` : 'Hamma bo\'lim to\'liq.';
    const kt = $('tkKitob');
    kt.firstChild.textContent = (h.tur === 'II' ? KITOB[kuch[0]] : 'OPUS kitoblarini ko\'rish') + ' ';
  };

  el.addEventListener('input', e => {
    const r = e.target.closest('.tk-r'); if (!r) return;
    h.b[r.dataset.b] = +e.target.value; chiz();
  });
  el.addEventListener('focusout', e => { if (e.target.classList.contains('tk-n')) setTimeout(chiz); });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-t],[data-f]'); if (!b) return;
    const eski = QOIDA[h.tur][h.shakl].max;
    if (b.dataset.t) h.tur = b.dataset.t; else h.shakl = b.dataset.f;
    const k = QOIDA[h.tur][h.shakl].max / eski;
    if (k !== 1) Object.keys(h.b).forEach(x => { h.b[x] *= k; });
    chiz();
  });
  $('tkUlash').addEventListener('click', async e => {
    const btn = e.currentTarget, d = $('tkDaraja').textContent;
    const url = `${el.dataset.sahifa}#${h.tur}-${h.shakl}-${[h.b.t, h.b.y, h.b.o].map(Math.round).join('-')}`;
    const text = `TOPIK ${h.tur} natijam: ${$('tkJami').textContent} ${$('tkMax').textContent}${d === '—' ? '' : `, ${d}-daraja`}. Sizniki-chi?`;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ text, url }).catch(() => {}); return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); btn.textContent = 'Nusxalandi ✓'; }
    catch { location.hash = url.split('#')[1]; btn.textContent = 'Havola manzil qatorida'; }
    setTimeout(() => { btn.textContent = 'Natijani ulashish'; }, 2000);
  });
  chiz();
})();
