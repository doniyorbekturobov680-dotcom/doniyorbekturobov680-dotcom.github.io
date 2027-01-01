/* Lotin va krill yozuvi. Oddiy skript: <head> da turadi, shunda sahifa birinchi chizilishidayoq toʻgʻri yozuvda chiqadi.
 * Krill yoqilsa, sahifadagi har bir matn (keyin qoʻshilganlari ham) krillga oʻgiriladi. Kiritish maydonlariga tegilmaydi.
 *   alifbo.yoz(ism)  -> ismni hozir tanlangan yozuvda qaytaradi (krillcha yozilgan ism lotinda ham toʻgʻri chiqadi)
 *   alifbo.almash()  -> yozuvni almashtiradi va "alifbo" hodisasini yuboradi
 * Havolaga ?yozuv=krill qoʻshilsa, ilk bor ochgan odamga krillda chiqadi. */
(function (G) {
  if (G.alifbo) return; // sahifa boshida <script> bilan yuklangan, modullar ham chaqiradi: ikkinchi marta ishlamasin
  var TAQIQ = /^(?:PDF|PNG|JPG|JPEG|QR|APK|ZIP|JSON|JavaScript|Google|Flow|Android|iPhone|iPad|Safari|Chrome|Play|Cloudflare|GitHub|IP|OK|Start(?![a-z]))/; // oʻgirilmaydigan nomlar
  var RIM = /^[IVXL]+$/;
  // Ruschadan kirgan soʻzlarda ь, ц va boshqa farqlar
  var ISTISNO = { yanvar: 'январь', fevral: 'февраль', aprel: 'апрель', iyun: 'июнь', iyul: 'июль', sentabr: 'сентябрь', oktabr: 'октябрь', noyabr: 'ноябрь', dekabr: 'декабрь', parol: 'пароль', albom: 'альбом', rol: 'роль', obyekt: 'объект', hujjat: 'ҳужжат', litsenziya: 'лицензия' };
  var IKKI = { sh: 'ш', ch: 'ч', yo: 'ё', yu: 'ю', ya: 'я', ye: 'е', 'oʻ': 'ў', 'gʻ': 'ғ', ts: 'тс' };
  var BIR = { a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'х', y: 'й', z: 'з', c: 'с' };
  var UNLI = /[aeiouаеёиоуэюяў]$/i;
  var TUTUQ = /[ʼʻ'’‘`´]/, TIRNOQ = /[ʻ'’‘`´]/; // oʻ va gʻ da ʻ, tutuq belgisida ʼ

  function katta(s, na) { // na: asl harflar
    if (na === na.toLowerCase()) return s;
    return na.length > 1 && na === na.toUpperCase() && /[a-z].*[a-z]/i.test(na) ? s.toUpperCase() : s[0].toUpperCase() + s.slice(1);
  }
  function soz(w, oldin) {
    var t = TAQIQ.exec(w);
    if (t) { var q = w.slice(t[0].length); return /^[A-Z]/.test(q) ? w : t[0] + (q ? soz(q, 'т') : ''); }
    if (RIM.test(w)) return w;
    var kichik = w.toLowerCase();
    for (var k in ISTISNO) if (kichik.indexOf(k) === 0 && (kichik.length === k.length || /^(?:da|dan|ga|ni|ning|lar|i|ini|ingiz|si|gacha)/.test(kichik.slice(k.length)))) { var qosh = w.slice(k.length); return katta(qosh ? ISTISNO[k].replace(/ь$/, '') : ISTISNO[k], w[0]) + (qosh ? soz(qosh, 'т') : ''); }
    var r = '';
    for (var i = 0; i < w.length;) {
      var c = w[i], d = w[i + 1] || '';
      if (/[oOgG]/.test(c) && TIRNOQ.test(d)) { r += katta(IKKI[c.toLowerCase() + 'ʻ'], c); i += 2; continue; }
      if (/[yY]/.test(c) && /[oO]/.test(d) && TIRNOQ.test(w[i + 2] || '')) { r += katta('й', c); i += 1; continue; } // yoʻl -> йўл
      var ik = IKKI[(c + d).toLowerCase()];
      if (ik && /[a-z]/i.test(d)) { r += katta(ik, c); i += 2; continue; }
      if (TUTUQ.test(c)) { if (!(/[sS]/.test(w[i - 1] || '') && /[hH]/.test(d))) r += /[a-zа-яўқғҳё]/i.test(w[i - 1] || oldin) ? 'ъ' : c; i++; continue; }
      if (/[eE]/.test(c)) { var b = r || oldin; r += katta(!/[\p{L}ъ]$/u.test(b) || UNLI.test(b) ? 'э' : 'е', c); i++; continue; }
      r += BIR[c.toLowerCase()] ? katta(BIR[c.toLowerCase()], c) : c; i++;
    }
    return r;
  }
  function kirill(s) {
    s = String(s == null ? '' : s);
    if (!/[a-z]/i.test(s)) return s;
    // manzillar (talaba.me, https://…) butunligicha qoladi
    return s.replace(/(?:https?:\/\/\S+|@\w+|[\w-]+(?:\.[a-z]{2,})+[\w/#?=.-]*)|(?:[oOgG][ʻ'’‘`´]|[a-zA-Z])(?:[oOgG][ʻ'’‘`´]|[a-zA-Z]|[ʼʻ'’‘`´](?=[a-zA-Z])|ʼ)*/g, function (w, joy, hammasi) {
      return /^https?:|^@|\.[a-z]{2,}/.test(w) ? w : soz(w, joy ? hammasi[joy - 1] : '');
    });
  }
  var ORQA = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: 'ʼ', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'oʻ', қ: 'q', ғ: 'gʻ', ҳ: 'h' };
  function lotin(s) {
    s = String(s == null ? '' : s);
    if (!/[а-яёўқғҳ]/i.test(s)) return s;
    return s.replace(/[а-яёўқғҳ]/gi, function (c, i) {
      var k = c.toLowerCase(), old = s[i - 1] || '', t = k === 'е' ? (!/\p{L}/u.test(old) || /[аеёиоуэюяўъь]/i.test(old) ? 'ye' : 'e') : k === 'с' && /ҳ/i.test(s[i + 1] || '') ? 'sʼ' : ORQA[k];
      if (c === k || !t) return t;
      return t.length > 1 && /[А-ЯЁЎҚҒҲ]/.test(s[i + 1] || '') ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1);
    });
  }
  /** Oddiy klaviaturadagi tirnoqni toʻgʻri belgiga almashtiradi: G'ani -> Gʻani, ma'no -> maʼno */
  function imlo(s) { return s.replace(/([oOgG])['’‘`´]/g, '$1ʻ').replace(/([a-zA-Z])['’‘`´](?=[a-zA-Z])/g, '$1ʼ'); }
  var A = { kirill: kirill, lotin: lotin, krill: false, yoz: function (s) { return A.krill ? kirill(s) : imlo(lotin(s)); } };
  G.alifbo = A;
  if (typeof document === 'undefined') return;

  var KEY = 'shajara-yozuv', saqlangan = null, asl = new WeakMap(), BEL = ['placeholder', 'aria-label', 'title', 'alt'];
  try { saqlangan = localStorage.getItem(KEY); } catch (e) { /* yopiq rejim */ }
  // Havoladagi ?yozuv=krill keyingi sahifalarga ham oʻtsin (bosh sahifadan daraxtga), lekin odamning oʻz tanlovi ustun
  var havola = /[?&]yozuv=krill\b/.test(location.search);
  try { if (havola) sessionStorage.setItem(KEY, 'krill'); else havola = sessionStorage.getItem(KEY) === 'krill'; } catch (e) { /* yopiq rejim */ }
  A.krill = saqlangan ? saqlangan === 'krill' : havola;
  function otkaz(e) { return !e || /^(SCRIPT|STYLE|TEXTAREA)$/i.test(e.nodeName) || (e.closest && e.closest('[data-asl],[lang=ar]')); }
  function matn(n) {
    if (!/[a-z]/i.test(n.data) || otkaz(n.parentNode)) return;
    var y = kirill(n.data); if (y !== n.data) { asl.set(n, [n.data, y]); n.data = y; }
  }
  function belgilar(e) {
    for (var i = 0; i < BEL.length; i++) { var v = e.getAttribute(BEL[i]); if (v && /[a-z]/i.test(v)) { var y = kirill(v); if (y !== v) { e.setAttribute('data-l-' + BEL[i], v); e.setAttribute(BEL[i], y); } } }
  }
  function yur(ildiz, f, g) {
    if (ildiz.nodeType === 3) return f(ildiz);
    if (ildiz.nodeType !== 1 && ildiz.nodeType !== 9) return;
    if (ildiz.nodeType === 1) g(ildiz);
    var w = document.createTreeWalker(ildiz, 5), n;
    while ((n = w.nextNode())) n.nodeType === 3 ? f(n) : g(n);
  }
  var kuzat = new MutationObserver(function (q) {
    for (var i = 0; i < q.length; i++) {
      var m = q[i];
      if (m.type === 'childList') for (var j = 0; j < m.addedNodes.length; j++) yur(m.addedNodes[j], matn, belgilar);
      else if (m.type === 'characterData') matn(m.target); else belgilar(m.target);
    }
    kuzat.takeRecords();
  });
  function yoq() { document.documentElement.lang = 'uz-Cyrl'; yur(document, matn, belgilar); kuzat.observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: BEL }); }
  function ochir() {
    kuzat.disconnect(); document.documentElement.lang = 'uz';
    yur(document, function (n) { var a = asl.get(n); if (a && a[1] === n.data) n.data = a[0]; }, function (e) { for (var i = 0; i < BEL.length; i++) { var v = e.getAttribute('data-l-' + BEL[i]); if (v) { e.setAttribute(BEL[i], v); e.removeAttribute('data-l-' + BEL[i]); } } });
  }
  A.almash = function (k) {
    k = k === undefined ? !A.krill : !!k;
    if (k === A.krill) return k;
    A.krill = k;
    try { localStorage.setItem(KEY, k ? 'krill' : 'lotin'); } catch (e) { /* saqlanmasa ham ishlaydi */ }
    k ? yoq() : ochir();
    dispatchEvent(new Event('alifbo'));
    return k;
  };
  if (A.krill) yoq();
})(globalThis);
