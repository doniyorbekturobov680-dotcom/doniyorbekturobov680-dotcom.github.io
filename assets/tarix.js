/* MY HISTORY: har bir bob o'z videosini scroll bilan kadrma-kadr o'ynaydi (uzoqdan yaqinga),
   yozuvlar uch bosqichda chiqadi. Video faqat bob yaqinlashganda yuklanadi. */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const chs = [...document.querySelectorAll('.ch')];
if (reduce) chs.forEach(c => c.classList.add('v1', 'v2', 'v3'));
else {
  const st = chs.map(el => ({el, v: el.querySelector('.ch-vid'), end: el.querySelector('.ch-end'), loading: false, ready: false, target: 0, shown: 0, raf: 0}));
  // Tik ekranda kesilgan yengil nusxa (-m.mp4); trafik tejash rejimida videolar o'rniga rasmlar qoladi
  const tall = innerWidth / innerHeight <= .75;
  const tejash = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (tejash) document.documentElement.classList.add('tejash');
  const pick = v => (tall && v.dataset.srcM) || v.dataset.src;
  const load = s => {
    if (s.loading || tejash) return; s.loading = true;
    s.v.addEventListener('loadeddata', () => { s.ready = true; s.v.pause(); s.v.classList.add('on'); seek(s); }, {once: true});
    fetch(pick(s.v)).then(r => r.ok ? r.blob() : Promise.reject())
      .then(b => { s.v.src = URL.createObjectURL(b); }).catch(() => { s.v.src = pick(s.v); });
  };
  const seek = s => {
    s.raf = 0;
    if (!s.ready) return;
    s.shown += (s.target - s.shown) * .22;
    if (Math.abs(s.target - s.shown) < .002) s.shown = s.target;
    const t = s.shown * (s.v.duration - .05);
    if (Math.abs(s.v.currentTime - t) > .01) s.v.currentTime = t;
    if (s.shown !== s.target) s.raf = requestAnimationFrame(() => seek(s));
  };
  // Bob ekranga 1.5 ekran qolganda video yuklanadi
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) load(st[chs.indexOf(e.target)]); }), {rootMargin: '150% 0px'});
  chs.forEach(c => io.observe(c));
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight;
    for (const s of st) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const p = clamp(-r.top / (r.height - vh));
      s.target = clamp(p / .78);              // video oxirgi 22% da yaqin portretda to'xtaydi
      s.el.classList.toggle('v1', p > .06);
      s.el.classList.toggle('v2', p > .34);
      s.el.classList.toggle('v3', p > .58);
      s.el.style.setProperty('--shade', clamp((p - .02) / .2).toFixed(3));
      if (!s.ready) s.end.style.opacity = clamp((p - .3) / .4).toFixed(3); // video kelmaguncha rasmlar almashadi
      if (s.ready && !s.raf) s.raf = requestAnimationFrame(() => seek(s));
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, {passive: true});
  addEventListener('resize', frame);
  frame();
}
// Bosh sahifadan kelgan eshik videosi (00-eshik) bo'lsa, sekin o'ynaydi
const door = document.querySelector('.th-vid');
if (door && !reduce) { door.src = (innerWidth / innerHeight <= .75 && door.dataset.srcM) || door.dataset.src; door.loop = false; door.play().catch(() => {}); }
}
