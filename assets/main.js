{
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);

/* Header: hero'dan keyin qog'oz fonga o'tadi */
const top = $('#top');
const setTop = () => top && top.classList.add('solid');

/* Mobil menyu */
const sheet = $('#sheet'), mb = $('#menuBtn');
if (mb) {
  const set = o => { sheet.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Yopish' : 'Menyu'; };
  mb.addEventListener('click', () => set(!sheet.classList.contains('open')));
  sheet.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

/* Hero: Google Flow videosi scroll'ga bog'lanadi (yagona katta harakat) */
const hero = $('#hero');
if (hero && !reduce) {
  const copy = $('#heroCopy'), mission = $('#mission'), hint = $('#hint'), video = $('#heroVideo'), still = $('#still');
  let target = 0, shown = 0, ready = false, ticking = false;
  // Videoni to'liq yuklab, blob qilib beramiz: shunda istalgan kadrga tez sakraydi
  const load = () => fetch(video.dataset.src).then(r => r.ok ? r.blob() : Promise.reject())
    .then(b => { video.src = URL.createObjectURL(b); }).catch(() => { video.src = video.dataset.src; });
  video.addEventListener('loadeddata', () => { ready = true; video.pause(); frame(); });
  if ('requestIdleCallback' in window) requestIdleCallback(load, {timeout: 1200}); else setTimeout(load, 300);
  const seek = () => {
    if (!ready) return;
    shown += (target - shown) * .25;
    if (Math.abs(target - shown) < .002) shown = target;
    const t = shown * (video.duration - .05);
    if (Math.abs(video.currentTime - t) > .01) video.currentTime = t;
    if (shown !== target) requestAnimationFrame(seek);
  };
  const frame = () => {
    ticking = false;
    const total = hero.offsetHeight - innerHeight;
    const p = clamp(scrollY / total);
    target = p;
    if (ready) { video.classList.toggle('on', p > .01 || innerWidth > 700); requestAnimationFrame(seek); }
    const c = clamp(p / .22);
    copy.style.opacity = 1 - c; copy.style.transform = `translate(var(--hx, -50%), ${-c * 50}px)`;
    copy.style.pointerEvents = c > .5 ? 'none' : '';
    const m = clamp((p - .62) / .2);
    mission.style.opacity = m; mission.style.transform = `translateY(${(1 - m) * 24}px)`;
    hint.style.opacity = 1 - clamp(p / .08);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, {passive: true});
  addEventListener('resize', frame);
  frame();
}
setTop();

/* Bo'limlar bir marta, sekin paydo bo'ladi */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
document.querySelectorAll('.rv').forEach(el => io.observe(el));
}
