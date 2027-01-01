/* Kunduzgi / tungi rang. Sahifa chizilishidan oldin ishlaydi, shunda koʻzga chaqnamaydi. */
(function () {
  var KEY = 'shajara-rejim', s = null;
  try { s = localStorage.getItem(KEY); } catch (e) { /* yopiq rejim */ }
  if (!s) try { s = JSON.parse(sessionStorage.getItem('shajara-bot')).rang; } catch (e) { /* Telegram ichida emas */ }
  var tun = s ? s === 'tun' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('tun', tun);
  window.rejimAlmash = function () {
    var t = document.documentElement.classList.toggle('tun');
    try { localStorage.setItem(KEY, t ? 'tun' : 'kun'); } catch (e) { /* saqlanmasa ham ishlaydi */ }
    dispatchEvent(new Event('rejim'));
    return t;
  };
})();
