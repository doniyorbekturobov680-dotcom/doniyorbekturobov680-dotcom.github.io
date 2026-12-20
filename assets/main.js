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
  const copy = $('#heroCopy'), panel = $('#heroPanel'), mission = $('#mission'), hint = $('#hint'), video = $('#heroVideo'), still = $('#still');
  let target = 0, shown = 0, ready = false, ticking = false, auto = 0;
  // Videoni to'liq yuklab, blob qilib beramiz: shunda istalgan kadrga tez sakraydi
  // Tik ekranda (telefon, planshet) o'rtadan kesilgan yengil nusxa; trafik tejash rejimida video umuman yuklanmaydi
  const tall = innerWidth / innerHeight <= .75, src = (tall && video.dataset.srcM) || video.dataset.src;
  const tejash = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  const load = () => tejash ? 0 : fetch(src).then(r => r.ok ? r.blob() : Promise.reject())
    .then(b => { video.src = URL.createObjectURL(b); }).catch(() => { video.src = src; });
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
    // Kirishda bir lahza faqat rasm, keyin karta o'zi chiqadi (aylantirmasa ham). Pastda karta ketadi, oxirida shior.
    const cin = Math.max(clamp((p - .04) / .14), auto), cout = innerWidth > 900 ? clamp((p - .46) / .12) : clamp((p - .30) / .08);
    const c = cin * (1 - cout);
    copy.style.opacity = c;
    copy.style.transform = `translate(var(--hx, -50%), ${(1 - cin) * 36 - cout * 40}px)`;
    copy.style.pointerEvents = c < .5 ? 'none' : '';
    copy.style.visibility = c < .01 ? 'hidden' : '';
    if (panel) {
      // Kompyuterda panel karta bilan birga chiqadi, telefonda karta ketgandan keyin
      const wide = innerWidth > 900;
      const pin = wide ? Math.max(clamp((p - .07) / .14), auto) : clamp((p - .40) / .1), pout = wide ? cout : clamp((p - .66) / .08);
      const q = pin * (1 - pout);
      panel.style.opacity = q; panel.style.transform = `translateY(${(1 - pin) * 36 - pout * 40}px)`;
      panel.style.pointerEvents = q < .5 ? 'none' : ''; panel.style.visibility = q < .01 ? 'hidden' : 'visible';
    }
    const m = innerWidth > 900 ? clamp((p - .64) / .18) : clamp((p - .76) / .16);
    mission.style.opacity = m; mission.style.transform = `translateY(${(1 - m) * 24}px)`;
    hint.style.opacity = 1 - clamp(p / .05);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, {passive: true});
  addEventListener('resize', frame);
  // 1,2 soniyadan keyin karta 0,7 soniyada o'zi paydo bo'ladi
  const t0 = performance.now() + 1200;
  const grow = now => { auto = clamp((now - t0) / 700); frame(); if (auto < 1) requestAnimationFrame(grow); };
  requestAnimationFrame(grow);
  frame();
}
setTop();

/* Telefonda pastki "Telegram'da yozish" tugmasi: hero'dan keyin chiqadi, oxirgi bo'limda yashirinadi */
const mCta = $('#mCta'), finalSec = $('#aloqa');
if (mCta) {
  const upd = () => {
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - innerHeight * .4 : innerHeight;
    const nearEnd = finalSec && finalSec.getBoundingClientRect().top < innerHeight;
    const on = scrollY > heroEnd && !nearEnd;
    mCta.classList.toggle('on', on);
    mCta.setAttribute('aria-hidden', on ? 'false' : 'true'); mCta.tabIndex = on ? 0 : -1;
  };
  addEventListener('scroll', upd, {passive: true}); upd();
}

/* Bo'limlar bir marta, sekin paydo bo'ladi */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
document.querySelectorAll('.rv').forEach(el => io.observe(el));
}
