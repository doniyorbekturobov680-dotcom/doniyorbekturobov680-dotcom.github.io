/*! talaba.me toollari · © Doniyorbek Turobov · https://talaba.me/toollar/
 *  Shaxsiy va o'quv maqsadida bepul foydalanish mumkin. Qayta nashr qilish,
 *  sotish yoki o'zgartirib tarqatish faqat muallif ruxsati bilan. */
(function () {
  if (window.__tlBar) return; window.__tlBar = 1;
  var YIL = new Date().getFullYear();
  var url = location.origin + location.pathname;
  var nomi = (document.title || 'talaba.me tooli').split(/ [|—·–-] /)[0];
  var matn = nomi + ' · brauzerda bepul ishlaydi. talaba.me';
  var host = document.createElement('div');
  host.setAttribute('data-talaba-bar', '');
  host.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000';
  var r = host.attachShadow({ mode: 'open' });
  r.innerHTML =
    '<style>' +
    ':host{all:initial}*{box-sizing:border-box;font:600 13px/1.2 system-ui,-apple-system,Segoe UI,sans-serif}' +
    '.bar{display:flex;align-items:center;gap:2px;background:#261608;color:#fbf6ec;border-radius:12px;padding:3px;box-shadow:0 4px 16px rgba(0,0,0,.25);opacity:.93}' +
    'a,button{all:unset;cursor:pointer;color:inherit;padding:8px 10px;border-radius:9px;min-height:20px;display:inline-flex;align-items:center;gap:6px;font:inherit;white-space:nowrap}' +
    'a:hover,button:hover,a:focus-visible,button:focus-visible{background:rgba(255,255,255,.12)}' +
    '.c{font-weight:500;opacity:.75;font-size:12px}' +
    '.pop{position:absolute;left:0;bottom:calc(100% + 8px);width:280px;background:#fbf6ec;color:#261608;border-radius:14px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);display:none}' +
    '.pop.on{display:block}.pop h4{margin:0 0 4px;font-size:14px;font-weight:800}' +
    '.pop p{margin:0 0 10px;font-weight:500;font-size:12px;line-height:1.45;opacity:.85}' +
    '.g{display:grid;grid-template-columns:1fr 1fr;gap:6px}' +
    '.g a,.g button{background:#ede3cf;justify-content:center;padding:9px 6px;font-size:12.5px}' +
    '.g a:hover,.g button:hover{background:#e2d4b8}' +
    '.min .x{display:none}' +
    '@media (max-width:560px){.c{display:none}}' +
    '</style>' +
    '<div class="pop" role="dialog" aria-label="Ulashish">' +
    '<h4>Do\'stlaringizga ulashing</h4>' +
    '<p>Bu tool bepul. Foydali bo\'lsa, havolasini yuboring: shunda boshqalar ham talaba.me\'dan topadi.</p>' +
    '<div class="g">' +
    '<a data-s="tg" target="_blank" rel="noopener">Telegram</a>' +
    '<a data-s="wa" target="_blank" rel="noopener">WhatsApp</a>' +
    '<a data-s="x" target="_blank" rel="noopener">X</a>' +
    '<button data-s="nusxa" type="button">Havolani olish</button>' +
    '</div>' +
    '<p style="margin:12px 0 0;font-size:11px">© ' + YIL + ' Doniyorbek Turobov. Shaxsiy va o\'quv maqsadida bepul foydalaning. Qayta nashr qilish, sotish yoki o\'zgartirib tarqatish faqat muallif ruxsati bilan.</p>' +
    '</div>' +
    '<div class="bar">' +
    '<a href="/toollar/" title="Barcha toollar">← talaba.me</a>' +
    '<span class="c x">© ' + YIL + ' D. Turobov</span>' +
    '<button type="button" class="sh" aria-expanded="false">Ulashish</button>' +
    '</div>';
  var pop = r.querySelector('.pop'), sh = r.querySelector('.sh');
  var enc = encodeURIComponent;
  r.querySelector('[data-s=tg]').href = 'https://t.me/share/url?url=' + enc(url) + '&text=' + enc(matn);
  r.querySelector('[data-s=wa]').href = 'https://wa.me/?text=' + enc(matn + ' ' + url);
  r.querySelector('[data-s=x]').href = 'https://x.com/intent/post?url=' + enc(url) + '&text=' + enc(matn);
  function yop() { pop.classList.remove('on'); sh.setAttribute('aria-expanded', 'false'); }
  sh.addEventListener('click', function (e) {
    e.stopPropagation();
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      navigator.share({ title: nomi, text: matn, url: url }).catch(function () {});
      return;
    }
    var on = pop.classList.toggle('on');
    sh.setAttribute('aria-expanded', on ? 'true' : 'false');
  });
  r.querySelector('[data-s=nusxa]').addEventListener('click', function () {
    var b = this;
    var ok = function () { b.textContent = 'Nusxalandi ✓'; setTimeout(function () { b.textContent = 'Havolani olish'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt('Havola:', url); });
    else prompt('Havola:', url);
  });
  document.addEventListener('click', function (e) { if (!e.composedPath().includes(host)) yop(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') yop(); });
  // tool ichidagi klaviatura boshqaruvi panelni yopib qo'ymasligi uchun
  ['keydown', 'keyup', 'pointerdown', 'mousedown', 'touchstart', 'wheel'].forEach(function (t) {
    host.addEventListener(t, function (e) { e.stopPropagation(); });
  });
  (document.body || document.documentElement).appendChild(host);
})();
