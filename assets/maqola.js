/* Maqolalar: ulashish, havolani nusxalash, o'qish chizig'i, mundarija, mavzu filtri, YouTube */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const toast = $('#toast');
const say = t => { if (!toast) return; toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 2200); };

/* Ulashish: ochiq havola (canonical) ishlatiladi, shunda Telegram'da preview chiqadi */
$$('.share').forEach(box => {
  const url = box.dataset.url || location.href.split('#')[0], title = box.dataset.title || document.title;
  const nat = $('.sh-native', box);
  if (nat && navigator.share) {
    nat.hidden = false;
    nat.addEventListener('click', () => navigator.share({title, text: title, url}).catch(() => {}));
  }
  $('.sh-copy', box)?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); }
    catch { const t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    say('Havola nusxalandi ✓');
  });
});

/* O'qish chizig'i */
const bar = $('#readBar'), prose = $('.prose');
if (bar && prose) {
  let tick = false;
  const upd = () => { tick = false; const r = prose.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .35 - r.top) / r.height)); bar.style.transform = `scaleX(${p})`; };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, {passive: true});
  upd();
}

/* Mundarija: hozir o'qilayotgan bo'lim belgilanadi */
const tocLinks = $$('.toc a');
if (tocLinks.length) {
  const map = new Map(tocLinks.map(a => [decodeURIComponent(a.hash.slice(1)), a]));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { tocLinks.forEach(a => a.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); }
  }), {rootMargin: '-20% 0px -70% 0px'});
  map.forEach((_, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
}

/* Ro'yxat sahifasi: mavzu bo'yicha saralash (#teg havolasi bilan ham ochiladi) */
const chips = $$('.chip'), cards = $$('#aList .a-card');
if (chips.length) {
  const pick = tag => {
    chips.forEach(c => c.classList.toggle('on', c.dataset.tag === tag));
    cards.forEach(c => { c.hidden = !!tag && !c.dataset.tags.split('|').includes(tag); });
  };
  chips.forEach(c => c.addEventListener('click', () => { pick(c.dataset.tag); history.replaceState(null, '', c.dataset.tag ? '#' + c.id : location.pathname); }));
  const h = decodeURIComponent(location.hash.slice(1));
  const start = chips.find(c => c.id && c.id === h);
  if (start) pick(start.dataset.tag);
}

/* YouTube: bosilganda pleer yuklanadi (sahifa tez ochiladi) */
$$('.yt-play').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`;
  f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  f.title = a.querySelector('img')?.alt || 'YouTube video';
  a.replaceWith(f);
}));
}
