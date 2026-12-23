/*! Afsonalar Jangi · telefon va planshet uchun sensorli boshqaruv
 *  © Doniyorbek Turobov · https://talaba.me/toollar/
 *  O'yinning o'zidagi keys/pressed/G/K1 o'zgaruvchilari bilan ishlaydi. */
(function () {
  if (!matchMedia('(pointer:coarse)').matches) return;

  var css = document.createElement('style');
  css.textContent =
    '#sb{position:fixed;inset:0;z-index:40;pointer-events:none;display:none;touch-action:none;-webkit-user-select:none;user-select:none}' +
    '#sb.on{display:block}' +
    '#sb>*{pointer-events:auto;touch-action:none}' +
    '#sbDast{position:absolute;left:calc(14px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));width:136px;height:136px;border-radius:50%;background:rgba(12,10,20,.34);border:2px solid rgba(255,206,120,.42)}' +
    '#sbDast i{position:absolute;color:rgba(255,226,170,.75);font:700 17px/1 system-ui;font-style:normal;transform:translate(-50%,-50%)}' +
    '#sbTosh{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:rgba(255,190,90,.6);box-shadow:0 3px 12px rgba(0,0,0,.45)}' +
    '#sbTug{position:absolute;right:calc(12px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));width:158px;height:158px}' +
    '#sbTug b{position:absolute;display:flex;align-items:center;justify-content:center;width:66px;height:66px;border-radius:50%;font:800 13px/1.1 system-ui;color:#fff;border:2px solid rgba(255,255,255,.5);background:rgba(12,10,20,.42);text-shadow:0 1px 3px #000}' +
    '#sbTug b.bos{transform:scale(.92);filter:brightness(1.6)}' +
    '#sbPauza{position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.4);background:rgba(12,10,20,.5);color:#fff;font:800 15px/1 system-ui}' +
    '#sbOrqaga{position:fixed;z-index:41;display:none;top:calc(8px + env(safe-area-inset-top));left:calc(10px + env(safe-area-inset-left));min-height:44px;padding:0 16px;border-radius:12px;border:1px solid rgba(255,255,255,.4);background:rgba(12,10,20,.6);color:#fff;font:700 14px/1 system-ui}' +
    '#sbBur{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:28px;text-align:center;background:rgba(2,3,8,.94);color:#eef3ff;font:600 17px/1.5 system-ui}' +
    '#sbBur svg{width:84px;height:84px;color:#ffcf4d;animation:sbBur 2.4s ease-in-out infinite}' +
    '#sbBur button{font:700 15px/1 system-ui;color:#fff;background:none;border:1px solid rgba(255,255,255,.4);border-radius:12px;padding:15px 20px;min-height:44px}' +
    '@keyframes sbBur{0%,25%{transform:rotate(0)}60%,100%{transform:rotate(90deg)}}' +
    '@media (prefers-reduced-motion:reduce){#sbBur svg{animation:none;transform:rotate(90deg)}}' +
    // Telefonda menyu va panellar kichrayib ketmasin
    '@media (max-height:480px){#menuBox .btn{padding:calc(var(--u)*14) !important}#menuBox .chip{padding:calc(var(--u)*12) calc(var(--u)*14)}}';
  document.head.appendChild(css);

  var sb = document.createElement('div');
  sb.id = 'sb';
  sb.innerHTML =
    '<div id="sbDast" aria-label="Harakat"><i style="left:50%;top:13%">▲</i><i style="left:50%;top:87%">▼</i><i style="left:13%;top:50%">◀</i><i style="left:87%;top:50%">▶</i><span id="sbTosh"></span></div>' +
    '<div id="sbTug">' +
    '<b data-a="p" style="left:0;top:46px;border-color:#ffb347">Zarba</b>' +
    '<b data-a="k" style="left:46px;bottom:0;border-color:#7dd8ff">Tepki</b>' +
    '<b data-a="s" style="left:46px;top:0;border-color:#ff7a5c">Maxsus</b>' +
    '<b data-a="x" style="right:0;top:46px;border-color:#c79bff">Sirli</b>' +
    '</div>' +
    '<button id="sbPauza" type="button" aria-label="Pauza">❚❚</button>';
  var orqaga = document.createElement('button');
  orqaga.id = 'sbOrqaga'; orqaga.type = 'button'; orqaga.textContent = '← Menyu';
  orqaga.addEventListener('click', function () { go('menu'); });
  document.body.appendChild(orqaga);
  document.body.appendChild(sb);

  var bur = document.createElement('div');
  bur.id = 'sbBur';
  bur.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.4"/><path d="M11 18.6h2" stroke-linecap="round"/></svg>' +
    '<div>Telefonni yonlamasiga aylantiring.<br>O\'yin shunda butun ekranga sig\'adi.</div><button type="button">Shunday davom etish</button>';
  document.body.appendChild(bur);

  // ---------- Kirish: o'yin klaviaturani o'qiydigan joyga yozamiz ----------
  function bos(a) { var c = K1[a][0]; if (!keys[c]) pressed[c] = true; keys[c] = true; }
  function qoy(a) { keys[K1[a][0]] = false; }

  var dast = sb.querySelector('#sbDast'), tosh = sb.querySelector('#sbTosh'), barmoq = null, yon = {};
  function yonalish(e) {
    var q = dast.getBoundingClientRect(), dx = e.clientX - q.left - q.width / 2, dy = e.clientY - q.top - q.height / 2;
    var m = Math.hypot(dx, dy), R = q.width / 2 - 20, k = m > R ? R / m : 1;
    tosh.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
    var bor = m > 15;
    var y = { l: bor && dx < -m * .38, r: bor && dx > m * .38, u: bor && dy < -m * .55, d: bor && dy > m * .5 };
    for (var a in y) if (y[a] !== !!yon[a]) { y[a] ? bos(a) : qoy(a); }
    yon = y;
  }
  function boshat() {
    barmoq = null; tosh.style.transform = '';
    for (var a in yon) if (yon[a]) qoy(a);
    yon = {};
  }
  dast.addEventListener('pointerdown', function (e) { e.preventDefault(); barmoq = e.pointerId; try { dast.setPointerCapture(e.pointerId); } catch (_) {} yonalish(e); });
  dast.addEventListener('pointermove', function (e) { if (e.pointerId === barmoq) yonalish(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { dast.addEventListener(t, function (e) { if (e.pointerId === barmoq) boshat(); }); });

  sb.querySelectorAll('#sbTug b').forEach(function (b) {
    var a = b.dataset.a;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.classList.add('bos'); bos(a); if (navigator.vibrate) navigator.vibrate(8); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { b.addEventListener(t, function () { b.classList.remove('bos'); qoy(a); }); });
  });
  sb.querySelector('#sbPauza').addEventListener('click', function () { G.online ? go('menu') : setPause(true); });
  sb.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // Jang boshlanganda Android'da to'liq ekran va yonlama holat (iPhone Safari buni qo'llamaydi)
  var tik = false;
  bur.querySelector('button').addEventListener('click', function () { tik = true; holat(); });
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-go]');
    if (!g || g.dataset.go === 'menu') return;
    var el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().then(function () { return screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); }).catch(function () {});
    }
  }, true);

  // Bitta telefonda ikki o'yinchi sig'maydi
  var pvp = document.querySelector('[data-go=pvp]');
  if (pvp && !matchMedia('(any-pointer:fine)').matches) pvp.style.display = 'none';

  // ---------- Qachon ko'rinadi ----------
  function holat() {
    var jang = G.mode === 'fight' && !G.paused && !visibleOverlay();
    if (sb.classList.contains('on') !== jang) { sb.classList.toggle('on', jang); if (!jang) boshat(); }
    orqaga.style.display = (G.mode === 'select' || G.mode === 'stage' || G.mode === 'ladder') && !visibleOverlay() ? 'block' : 'none';
    bur.style.display = !tik && innerHeight > innerWidth ? 'flex' : 'none';
    var p = document.querySelector('[data-talaba-bar]');
    if (p) p.style.display = jang ? 'none' : '';
  }
  setInterval(holat, 200);
  addEventListener('resize', holat);
  holat();
})();
