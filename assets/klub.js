/* Start-up club: ariza formasi, a'zolar uchun yopiq qism va boshqaruv sahifasi.
 *
 * Yopiq qism qanday himoyalangan:
 *  - Yopiq matn tasodifiy kalit (CK) bilan AES-GCM'da shifrlanadi va klub/yopiq.json'ga yoziladi.
 *  - Har a'zoga 80 bitlik shaxsiy kod beriladi. CK shu koddan PBKDF2 bilan olingan kalitda alohida o'raladi.
 *  - A'zolar ro'yxati, kodlar va matnning asl nusxasi bosh parol bilan shifrlanib, o'sha faylda turadi.
 *  - Ochiq repoda ham, saytda ham faqat shifrlangan ma'lumot bor. Hammasi brauzerda (WebCrypto) bajariladi.
 */
(function () {
  'use strict';
  var REPO = 'doniyorbekturobov680-dotcom/doniyorbekturobov680-dotcom.github.io';
  var FAYL = 'klub/yopiq.json';
  var enc = new TextEncoder(), dec = new TextDecoder();
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- yordamchilar ---------- */
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function utf8b64(t) { return b64(enc.encode(t)); }
  function b64utf8(s) { return dec.decode(unb64(s.replace(/\s/g, ''))); }
  function rnd(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function status(el, t, cls) { if (!el) return; el.textContent = t || ''; el.className = 'k-status' + (cls ? ' ' + cls : ''); }

  function normKod(k) { return String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^TLB/, ''); }
  function yangiKod() {
    var A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', r = rnd(16), s = '';
    for (var i = 0; i < 16; i++) s += A[r[i] & 31];
    return 'TLB-' + s.match(/.{4}/g).join('-');
  }
  function izlash(kod) { // ochiq faylda a'zo yozuvini topish uchun indeks (kodning o'zi emas)
    return crypto.subtle.digest('SHA-256', enc.encode('talaba-klub|' + normKod(kod))).then(function (h) { return hex(h).slice(0, 24); });
  }
  function derive(secret, salt, iter) {
    return crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function seal(key, text) {
    var iv = rnd(12);
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(text)).then(function (ct) { return { iv: b64(iv), ct: b64(ct) }; });
  }
  function open(key, box) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)).then(function (pt) { return dec.decode(pt); });
  }
  function rawKey(raw) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); }

  /* ---------- kichik Markdown (yopiq matn uchun) ---------- */
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function safeUrl(u) { u = u.trim(); return /^(https?:|mailto:|tg:|\/|#|\.\.?\/)/i.test(u) ? u : '#'; }
  function inline(t) {
    t = esc(t);
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, a, u) { return '<img src="' + safeUrl(u) + '" alt="' + a + '" loading="lazy">'; });
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, a, u) { return '<a href="' + safeUrl(u) + '" rel="noopener">' + a + '</a>'; });
    t = t.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" rel="noopener">$2</a>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    return t;
  }
  function md(src) {
    var out = [], list = null, para = [];
    function flushP() { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } }
    function flushL() { if (list) { out.push('<' + list.t + '>' + list.items.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</' + list.t + '>'); list = null; } }
    String(src || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var m;
      if (!line.trim()) { flushP(); flushL(); return; }
      if ((m = line.match(/^(#{1,3})\s+(.*)/))) { flushP(); flushL(); var n = m[1].length + 1; out.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>'); return; }
      if (/^(-{3,}|\*{3,})\s*$/.test(line)) { flushP(); flushL(); out.push('<hr>'); return; }
      if ((m = line.match(/^>\s?(.*)/))) { flushP(); flushL(); out.push('<blockquote><p>' + inline(m[1]) + '</p></blockquote>'); return; }
      if ((m = line.match(/^\s*[-*]\s+(.*)/)) || (m = line.match(/^\s*\d+[.)]\s+(.*)/))) {
        flushP(); var t = /^\s*\d/.test(line) ? 'ol' : 'ul';
        if (list && list.t !== t) flushL();
        if (!list) list = { t: t, items: [] };
        list.items.push(m[1]); return;
      }
      flushL(); para.push(line.trim());
    });
    flushP(); flushL();
    return out.join('\n');
  }

  /* Forma xizmati ishlamasa: ariza matnini nusxalab, Telegram'ni ochadigan tugma */
  function zaxira(d, tg) {
    var eski = $('.k-zaxira', forma); if (eski) eski.remove();
    var matn = 'Start-up club arizasi\n' + Object.keys(d).filter(function (k) { return k.charAt(0) !== '_' && d[k]; })
      .map(function (k) { return k + ': ' + d[k]; }).join('\n');
    var u = 'https://t.me/' + String(tg).replace(/^@/, '');
    var box = document.createElement('div'); box.className = 'k-zaxira';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = "Matnni nusxalash va Telegram'ni ochish";
    b.addEventListener('click', function () {
      var ochish = function () { window.open(u, '_blank', 'noopener'); };
      if (navigator.clipboard) navigator.clipboard.writeText(matn).then(function () { status($('.k-status', forma), "Matn nusxalandi. Telegram'da chatga joylang (Ctrl+V yoki uzoq bosing).", 'ok'); ochish(); }, ochish);
      else ochish();
    });
    box.appendChild(b); var st = $('.k-status', forma); st.parentNode.insertBefore(box, st.nextSibling);
  }

  /* ---------- 1. Ariza formasi ---------- */
  var forma = $('#klubForma');
  if (forma) {
    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = $('.k-status', forma), btn = $('button[type=submit]', forma);
      if (!forma.checkValidity()) { forma.reportValidity(); status(st, "Majburiy maydonlarni to'ldiring.", 'xato'); return; }
      var d = {}; new FormData(forma).forEach(function (v, k) { d[k] = v; });
      if (d._honey) { status(st, 'Rahmat!', 'ok'); return; }
      delete d._honey;
      var ep = forma.getAttribute('data-endpoint');
      d._subject = "Start-up club: yangi ariza — " + (d.Ism || '');
      d._template = 'table'; d._captcha = 'false';
      btn.disabled = true; status(st, 'Yuborilmoqda...');
      // FormSubmit ba'zan javobni juda kech qaytaradi (ariza esa yetib boradi). 25 soniyadan keyin kutishni to'xtatamiz.
      var ctl = window.AbortController ? new AbortController() : null, kech = false;
      var taymer = setTimeout(function () { kech = true; if (ctl) ctl.abort(); }, 25000);
      var tg = forma.getAttribute('data-tg') || '@Longterm_pr_CEO';
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(ep), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status); }); })
        .then(function () {
          clearTimeout(taymer);
          forma.reset();
          forma.innerHTML = '<div class="k-done"><h3>Arizangiz qabul qilindi.</h3><p>Rahmat! Arizani o\'zim o\'qiyman va Telegram yoki email orqali javob beraman.</p></div>';
        })
        .catch(function () {
          clearTimeout(taymer);
          btn.disabled = false;
          if (kech) status(st, "Server javobi kechikyapti. Ariza yetib borgan bo'lishi mumkin; ishonch uchun uni Telegram'da ham yuboring.", 'xato');
          else status(st, "Yuborib bo'lmadi. Arizani Telegram orqali yuboring: matn tayyor.", 'xato');
          zaxira(d, tg);
        });
    });
  }

  /* ---------- 2. A'zolar uchun yopiq qism ---------- */
  var kodForma = $('#kodForma');
  if (kodForma) {
    var LS = 'talaba-klub-kod';
    var kirish = function (kod, jim) {
      var st = $('.k-status', kodForma);
      status(st, jim ? '' : 'Tekshirilmoqda...');
      return Promise.all([fetch(kodForma.getAttribute('data-src') + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }), izlash(kod)])
        .then(function (res) {
          var data = res[0], yoz = data.azolar && data.azolar[res[1]];
          if (!yoz || !data.kontent) throw new Error('kod');
          return derive(normKod(kod), unb64(yoz.s), 150000)
            .then(function (k) { return open(k, yoz); })
            .then(function (w) {
              w = JSON.parse(w);
              return rawKey(unb64(w.k)).then(function (ck) { return open(ck, data.kontent); })
                .then(function (t) { return { w: w, c: JSON.parse(t) }; });
            });
        })
        .then(function (r) {
          try { localStorage.setItem(LS, kod); } catch (e) {}
          $('#kGate').hidden = true; $('#kInside').hidden = false;
          $('#kSalom').textContent = 'Xush kelibsiz, ' + (r.w.ism || "a'zo") + '!';
          $('#kMatn').innerHTML = md(r.c.matn);
          $('#kSana').textContent = r.c.sana ? 'Oxirgi yangilanish: ' + r.c.sana : '';
        })
        .catch(function () {
          if (jim) { try { localStorage.removeItem(LS); } catch (e) {} return; }
          status(st, "Kod noto'g'ri yoki endi amal qilmaydi. Muammo bo'lsa, Telegram'da yozing.", 'xato');
        });
    };
    kodForma.addEventListener('submit', function (e) { e.preventDefault(); kirish(kodForma.kod.value.trim()); });
    $('#kChiqish').addEventListener('click', function () { try { localStorage.removeItem(LS); } catch (e) {} location.reload(); });
    var saqlangan = null; try { saqlangan = localStorage.getItem(LS); } catch (e) {}
    if (saqlangan) kirish(saqlangan, true);
  }

  /* ---------- 3. Boshqaruv ---------- */
  var pf = $('#kbParolForma');
  if (pf) {
    var LT = 'talaba-klub-token';
    var S = { parol: '', token: '', sha: null, fayl: null, azolar: [], matn: '' };
    try { var eslangan = localStorage.getItem(LT); pf.token.value = eslangan || sessionStorage.getItem(LT) || ''; if (eslangan) pf.eslab.checked = true; } catch (e) {}

    var gh = function (method, body) {
      var h = { Accept: 'application/vnd.github+json' };
      if (S.token) h.Authorization = 'Bearer ' + S.token;
      return fetch('https://api.github.com/repos/' + REPO + '/contents/' + FAYL + (method === 'GET' ? '?ref=main&t=' + Date.now() : ''), {
        method: method, headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store'
      }).then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.message || r.status); e.code = r.status; throw e; } return j; }); });
    };
    var yuklash = function () {
      if (S.token) return gh('GET').then(function (j) { S.sha = j.sha; return JSON.parse(b64utf8(j.content)); });
      return fetch('../yopiq.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); });
    };
    var birinchi = false;

    yuklash().then(function (f) {
      S.fayl = f;
      if (!f.admin) {
        birinchi = true;
        $('#kbKirishMatn').textContent = "Birinchi marta ochyapsiz. Bosh parol o'ylab toping (kamida 10 belgi) va uni xavfsiz joyga yozib qo'ying: unutilsa, a'zolar ro'yxatini tiklab bo'lmaydi.";
        $('#kbParol2').hidden = false;
        $('button', pf).textContent = 'Klubni yaratish';
      }
    }).catch(function (e) { status($('.k-status', pf), e.code === 401 ? "Token noto'g'ri yoki muddati tugagan." : "Faylni o'qib bo'lmadi: " + e.message, 'xato'); });

    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = $('.k-status', pf);
      S.parol = pf.parol.value; S.token = pf.token.value.trim();
      // Token faqat so'ralsa doimiy saqlanadi; aks holda shu tab yopilguncha (sessionStorage)
      try { if (pf.eslab.checked && S.token) { localStorage.setItem(LT, S.token); sessionStorage.removeItem(LT); } else { localStorage.removeItem(LT); if (S.token) sessionStorage.setItem(LT, S.token); } } catch (x) {}
      if (birinchi && S.parol !== pf.parol2.value) { status(st, 'Parollar bir xil emas.', 'xato'); return; }
      if (S.parol.length < 10) { status(st, "Parol kamida 10 belgi bo'lsin.", 'xato'); return; }
      status(st, 'Ochilmoqda...');
      yuklash().then(function (f) {
        S.fayl = f;
        if (!f.admin) { S.azolar = []; S.matn = "# Xush kelibsiz!\n\nBu bo'limni faqat klub a'zolari ko'radi.\n\n- Yopiq Telegram guruh: [qo'shilish](https://t.me/)\n- Keyingi uchrashuv: ...\n"; return; }
        return derive(S.parol, unb64(f.admin.s), 600000).then(function (k) { return open(k, f.admin); }).then(function (t) {
          var d = JSON.parse(t); S.azolar = d.azolar || []; S.matn = d.matn || '';
        });
      }).then(function () {
        $('#kbKirish').hidden = true; $('#kbPanel').hidden = false;
        $('#kbMatn').value = S.matn; chiz();
      }).catch(function (x) {
        status(st, x && x.name === 'OperationError' ? "Parol noto'g'ri." : (x.code === 401 ? "Token noto'g'ri yoki muddati tugagan." : 'Xato: ' + x.message), 'xato');
      });
    });

    var chiz = function () {
      $('#kbSoni').textContent = '(' + S.azolar.length + ')';
      var ul = $('#kbRoyxat'); ul.innerHTML = '';
      S.azolar.forEach(function (a, i) {
        var li = document.createElement('li');
        li.innerHTML = '<div><b></b><span class="k-note"></span></div><code></code><div class="kb-btns"><button type="button" class="link" data-n="copy">Xabarni nusxalash</button><button type="button" class="link kb-del" data-n="del">O\'chirish</button></div>';
        $('b', li).textContent = a.ism; $('.k-note', li).textContent = (a.izoh ? a.izoh + ' · ' : '') + (a.sana || '');
        $('code', li).textContent = a.kod;
        li.addEventListener('click', function (ev) {
          var n = ev.target.getAttribute('data-n');
          if (n === 'copy') {
            var msg = 'Assalomu alaykum, ' + a.ism + "! Start-up club'ga qabul qilindingiz.\n\nYopiq bo'lim: https://talaba.me/klub/azo/\nShaxsiy kodingiz: " + a.kod + "\n\nKodni boshqalarga bermang, u faqat siz uchun.";
            navigator.clipboard.writeText(msg).then(function () { ev.target.textContent = 'Nusxalandi ✓'; setTimeout(function () { ev.target.textContent = 'Xabarni nusxalash'; }, 1800); });
          } else if (n === 'del' && confirm(a.ism + " o'chirilsinmi? Saqlaganingizdan keyin uning kodi ishlamaydi.")) {
            S.azolar.splice(i, 1); chiz(); status($('#kbHolat'), "O'zgarishlar hali saqlanmadi.", 'warn');
          }
        });
        ul.appendChild(li);
      });
    };
    $('#kbQosh').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target;
      S.azolar.unshift({ ism: f.ism.value.trim(), izoh: f.izoh.value.trim(), kod: yangiKod(), sana: new Date().toISOString().slice(0, 10) });
      f.reset(); chiz(); status($('#kbHolat'), "Yangi a'zo qo'shildi. Kod ishlashi uchun saqlang.", 'warn');
    });
    $('#kbMatn').addEventListener('input', function () { status($('#kbHolat'), "O'zgarishlar hali saqlanmadi.", 'warn'); });
    $('.kb-prev').addEventListener('toggle', function () { $('#kbKorinish').innerHTML = md($('#kbMatn').value); });

    $('#kbSaqla').addEventListener('click', function () {
      var st = $('#kbHolat'), btn = this;
      if (!S.token) { status(st, "Saqlash uchun GitHub token kerak. Sahifani yangilab, tokenni kiriting.", 'xato'); return; }
      S.matn = $('#kbMatn').value;
      btn.disabled = true; status(st, 'Shifrlanmoqda...');
      var bugun = new Date().toISOString().slice(0, 10);
      var ckRaw = rnd(32), out = { v: 1, yangilangan: bugun, azolar: {} };
      rawKey(ckRaw).then(function (ck) { return seal(ck, JSON.stringify({ matn: S.matn, sana: bugun })); })
        .then(function (box) {
          out.kontent = box;
          return Promise.all(S.azolar.map(function (a) {
            var s = rnd(16);
            return Promise.all([izlash(a.kod), derive(normKod(a.kod), s, 150000)]).then(function (r) {
              return seal(r[1], JSON.stringify({ k: b64(ckRaw), ism: a.ism })).then(function (b) { b.s = b64(s); out.azolar[r[0]] = b; });
            });
          }));
        })
        .then(function () {
          var s = rnd(16);
          return derive(S.parol, s, 600000).then(function (k) { return seal(k, JSON.stringify({ azolar: S.azolar, matn: S.matn })); })
            .then(function (b) { b.s = b64(s); out.admin = b; });
        })
        .then(function () { status(st, 'GitHub\'ga yozilmoqda...'); return gh('GET').then(function (j) { S.sha = j.sha; }, function () {}); })
        .then(function () {
          var body = { message: "Klub: yopiq bo'lim yangilandi (" + S.azolar.length + " a'zo)", content: utf8b64(JSON.stringify(out, null, 1) + '\n'), branch: 'main' };
          if (S.sha) body.sha = S.sha;
          return gh('PUT', body);
        })
        .then(function (j) { S.sha = j.content && j.content.sha; status(st, 'Saqlandi. Sayt 1-2 daqiqada yangilanadi.', 'ok'); })
        .catch(function (e) { status(st, 'Saqlab bo\'lmadi: ' + (e.code === 401 || e.code === 403 ? "token bu repoga yozolmaydi." : e.message), 'xato'); })
        .then(function () { btn.disabled = false; });
    });
    window.addEventListener('beforeunload', function (e) { if (/hali saqlanmadi/.test($('#kbHolat').textContent)) { e.preventDefault(); e.returnValue = ''; } });
  }
})();
