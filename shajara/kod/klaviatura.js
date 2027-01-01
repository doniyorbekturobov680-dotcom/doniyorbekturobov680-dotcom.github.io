/* Telefon klaviaturasi chiqqanda yozuv joyi uning ostida qolmasin. iPhone'da sahifa oʻlchami oʻzgarmaydi, Android'da kichrayadi:
 * ikkalasida ham koʻrinib turgan joy visualViewport dan olinadi va <html class="klav" style="--bal;--ust"> ga yoziladi. Joylashuvi daraxt.css da. */
const YOZUV = 'input:not([type=checkbox]):not([type=radio]):not([type=file]):not([readonly]),textarea';
let ochiq = false, toliq = 0, en = 0;
export const klaviaturaOchiq = () => ochiq;
export const klaviaturaYop = () => document.activeElement?.blur?.();
/** Yozilayotgan qatorni koʻrinadigan joyga suradi. */
function korsat() {
  const e = document.activeElement; if (!e?.matches?.(YOZUV)) return;
  const vv = visualViewport, q = e.closest('.panel,.oyna,.uy,.yetti') || document.scrollingElement, r = e.getBoundingClientRect();
  const boshi = q.querySelector?.('.p-bosh,.o-bosh')?.offsetHeight || 0, oxiri = q.querySelector?.('.p-amal')?.offsetHeight || 0;
  const tepa = vv.offsetTop + boshi + 30, past = vv.offsetTop + vv.height - oxiri - 14;
  if (r.bottom > past) q.scrollTop += r.bottom - past; else if (r.top < tepa) q.scrollTop -= tepa - r.top;
}
export function klaviaturaniUla() {
  const vv = globalThis.visualViewport, h = document.documentElement; if (!vv) return;
  const qoy = () => {
    if (vv.scale > 1.05) return; // barmoq bilan kattalashtirilgan
    const yozuv = document.activeElement?.matches?.(YOZUV);
    if (en !== innerWidth) { en = innerWidth; toliq = 0; }
    if (!yozuv && !ochiq) toliq = vv.height; else toliq = Math.max(toliq, vv.height);
    const endi = (yozuv || ochiq) && toliq - vv.height > 110; // tugma bosilib fokus ketsa ham, klaviatura tushmaguncha joylashuv sakramaydi
    h.style.setProperty('--bal', `${Math.round(vv.height)}px`); h.style.setProperty('--ust', `${Math.round(vv.offsetTop)}px`);
    if (endi !== ochiq) { ochiq = endi; h.classList.toggle('klav', ochiq); if (ochiq && document.body.classList.contains('ilova')) scrollTo(0, 0); }
    if (ochiq) requestAnimationFrame(korsat);
  };
  vv.addEventListener('resize', qoy); vv.addEventListener('scroll', qoy);
  document.addEventListener('focusin', () => { qoy(); setTimeout(qoy, 120); setTimeout(() => { qoy(); if (ochiq) korsat(); }, 420); });
  document.addEventListener('focusout', () => setTimeout(qoy, 60));
  qoy();
}
