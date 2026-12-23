{
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);

/* Header: bosh sahifada hero ustida shaffof, pastga tushganda qog'oz fonga o'tadi */
const top = $('#top');
const setTop = () => {
  if (!top) return;
  if (!top.classList.contains('h-top')) { top.classList.add('solid'); return; }
  const hh = document.getElementById('hero');
  top.classList.toggle('solid', scrollY > (hh ? hh.offsetHeight - innerHeight * .5 : innerHeight * .6));
};
addEventListener('scroll', setTop, {passive: true});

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
  const copy = $('#heroCopy'), mission = $('#mission'), video = $('#heroVideo'), fade = $('#heroFade');
  const words = [...mission.querySelectorAll('p span')], sign = mission.querySelector('.hand');
  let target = 0, shown = 0, ready = false, ticking = false;
  // Videoni to'liq yuklab, blob qilib beramiz: shunda istalgan kadrga tez sakraydi
  // Tik ekranda (telefon, planshet) o'rtadan kesilgan yengil nusxa; trafik tejash rejimida video umuman yuklanmaydi
  const tall = innerWidth / innerHeight <= .75, src = (tall && video.dataset.srcM) || video.dataset.src;
  const tejash = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  const load = () => tejash ? 0 : fetch(src).then(r => r.ok ? r.blob() : Promise.reject())
    .then(b => yukla(URL.createObjectURL(b))).catch(() => yukla(src));
  video.addEventListener('loadeddata', () => { ready = true; video.pause(); frame(); });
  const yukla = u => { video.preload = 'auto'; video.src = u; video.load(); };  // iPhone: preload=none bo'lsa kadr chizilmaydi
  if ('requestIdleCallback' in window) requestIdleCallback(load, {timeout: 1200}); else setTimeout(load, 300);
  const seek = () => {
    if (!ready) return;
    shown += (target - shown) * .3;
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
    if (ready) { video.classList.add('on'); requestAnimationFrame(seek); }
    if (fade) fade.style.opacity = clamp((p - .86) / .14);
    // Sarlavha boshidan ko'rinadi, aylantirganda ketadi; keyin shior so'zma-so'z ochiladi
    const out = clamp((p - .12) / .2);
    copy.style.opacity = 1 - out;
    copy.style.transform = `translateY(${-out * 60}px)`;
    copy.style.visibility = out > .99 ? 'hidden' : '';
    const m = clamp((p - .42) / .4);
    words.forEach((w, i) => { const k = clamp(m * (words.length + 2) - i); w.style.opacity = .12 + .88 * k; w.style.filter = `blur(${(1 - k) * 4}px)`; });
    mission.style.opacity = clamp((p - .36) / .08);
    if (sign) sign.style.opacity = clamp((m - .9) / .1);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, {passive: true});
  addEventListener('resize', frame);
  frame();
}
setTop();

/* Telefonda pastki menyu: pastga aylantirganda yashirinadi, tepaga qaytganda chiqadi. Bosh sahifada hero ustida turmaydi */
const dock = $('#dock');
if (dock) {
  let last = scrollY, acc = 0;
  const upd = () => {
    const y = scrollY, d = y - last; last = y;
    if (hero && y < hero.offsetHeight - innerHeight) { dock.classList.add('yashir'); acc = 0; return; }
    acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
    if (acc > 36) dock.classList.add('yashir');
    else if (acc < -14 || y < 40 || (hero && y < hero.offsetHeight)) dock.classList.remove('yashir');
  };
  if (hero) dock.classList.add('yashir');
  addEventListener('scroll', upd, {passive: true}); upd();
  dock.addEventListener('focusin', () => dock.classList.remove('yashir'));
}

/* Sayt ichida qidiruv: header'dagi belgi yoki "/" tugmasi. Ro'yxat (qidiruv.json) faqat ochilganda yuklanadi */
const qBtns = [...document.querySelectorAll('[data-qidir]')];
if (qBtns.length && window.HTMLDialogElement) {
  let dlg, list, inp, data = null, on = 0;
  const root = qBtns[0].dataset.ildiz || '';
  const norm = t => (t || '').toLowerCase().replace(/[ʻʼ‘’`']/g, '');
  const esc = t => t.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const mark = (t, ws) => { // qidirilgan so'z ajratib ko'rsatiladi (apostrofsiz yozilsa ham)
    const w = ws.filter(x => x.length > 1).map(x => [...x].map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join("[ʻʼ‘’`']?"));
    return w.length ? esc(t).replace(new RegExp(`(${w.join('|')})`, 'gi'), '<mark>$1</mark>') : esc(t);
  };
  const draw = () => {
    const ws = norm(inp.value).split(/\s+/).filter(Boolean);
    let r;
    if (!data) { list.innerHTML = '<li class="qd-0">Yuklanyapti...</li>'; return; }
    if (!ws.length) r = data.filter(x => x.top).concat(data.filter(x => x.k === 'Maqola').slice(0, 3));
    else r = data.map(x => {
      const t = norm(x.t), rest = norm(`${x.k} ${x.s || ''} ${x.d || ''}`);
      let sc = 0;
      for (const w of ws) { if (t.startsWith(w)) sc += 6; else if (t.includes(' ' + w)) sc += 5; else if (t.includes(w)) sc += 3; else if (rest.includes(w)) sc += 1; else return null; }
      return [sc + (x.top ? 2 : 0) - (x.k === 'Savol' ? .5 : 0), x];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 12).map(x => x[1]);
    on = 0;
    list.innerHTML = r.length ? r.map((x, i) => `<li><a href="${root}${esc(x.u)}"${i ? '' : ' class="on"'}><b>${mark(x.t, ws)}</b><i>${esc(x.k)}</i>${x.d ? `<span>${mark(x.d, ws)}</span>` : ''}</a></li>`).join('')
      : '<li class="qd-0">Hech narsa topilmadi. Boshqa so\'z bilan urinib ko\'ring yoki <a href="https://t.me/Longterm_pr_CEO">Telegram\'da so\'rang</a>.</li>';
    list.scrollTop = 0;
  };
  const move = k => {
    const a = [...list.querySelectorAll('a')]; if (!a.length) return;
    a[on]?.classList.remove('on'); on = (on + k + a.length) % a.length;
    a[on].classList.add('on'); a[on].scrollIntoView({block: 'nearest'});
  };
  const open = () => {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'qd'; dlg.setAttribute('aria-label', 'Saytdan qidirish');
      dlg.innerHTML = '<div class="qd-h"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><input type="search" placeholder="TOPIK, AI, kitob, loyiha..." aria-label="Qidiruv so\'zi" autocomplete="off" spellcheck="false" enterkeyhint="go"><button type="button">Yopish</button></div><ul class="qd-l"></ul>';
      document.body.append(dlg); inp = dlg.querySelector('input'); list = dlg.querySelector('ul');
      inp.addEventListener('input', draw);
      dlg.querySelector('button').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('a')) dlg.close(); });
      dlg.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
        else if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); list.querySelectorAll('a')[on]?.click(); }
      });
      fetch(qBtns[0].dataset.qidir, {cache: 'no-cache'}).then(r => r.json()).then(d => { data = d; draw(); })
        .catch(() => { list.innerHTML = '<li class="qd-0">Qidiruv yuklanmadi. Internetni tekshirib, qayta oching.</li>'; });
    }
    draw(); dlg.showModal(); inp.select();
  };
  qBtns.forEach(b => b.addEventListener('click', open));
  addEventListener('keydown', e => {
    if (dlg?.open) return;
    const yozyapti = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((e.key === '/' && !yozyapti) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); open(); }
  });
}

/* Toollar: qurilma bo'yicha saralash */
const tlc = $('#tlChips');
if (tlc) tlc.addEventListener('click', e => {
  const c = e.target.closest('button'); if (!c) return;
  tlc.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === c); b.setAttribute('aria-pressed', b === c); });
  document.querySelectorAll('#tlGrid .tl-card').forEach(k => { k.hidden = !!c.dataset.q && k.dataset.q !== c.dataset.q; k.classList.add('in'); });
});

/* Kollajlar scroll'da sekin suzadi (parallax) va raqamlar sanaladi */
if (!reduce) {
  const par = [...document.querySelectorAll('[data-par]')].map(el => { const i = el.querySelector('img'); if (i && el.classList.contains('h-art')) i.dataset.par = el.dataset.par; return el.classList.contains('h-art') && i ? i : el; });
  if (par.length) {
    let tk = false;
    const run = () => { tk = false; const vh = innerHeight;
      par.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
        const d = (r.top + r.height / 2 - vh / 2); el.style.translate = `0 ${(d * parseFloat(el.dataset.par)).toFixed(1)}px`; }); };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(run); } }, {passive: true}); run();
  }
  const nums = [...document.querySelectorAll('.h-stats b')];
  const so = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; so.unobserve(e.target);
    const el = e.target, m = el.textContent.match(/^(\D*)(\d[\d\s]*\d|\d)(.*)$/); if (!m) return;
    const end = parseInt(m[2].replace(/\s/g, ''), 10), t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 1100); el.textContent = m[1] + Math.round(end * ease(k)) + m[3]; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); }), {threshold: .6});
  nums.forEach(n => so.observe(n));
}

// Savollar: mavzu bo'yicha filtr, qidiruv, silliq ochilish, havola orqali ochish
(() => {
  const box = document.getElementById('fqRoyxat'); if (!box) return;
  const items = [...box.querySelectorAll('details')], none = box.querySelector('.h-fq-none');
  const chips = [...document.querySelectorAll('.h-fq-chips button')], q = document.getElementById('fqQidir');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = t => t.toLowerCase().replace(/[ʻʼ’`']/g, '');
  let bolim = '';
  // Telefonda avval 6 ta savol, qolgani tugma bilan ochiladi
  const yana = document.createElement('button');
  yana.type = 'button'; yana.className = 'h-fq-yana'; yana.textContent = `Yana ${items.length - 6} ta savol`;
  const ochiq = () => { box.classList.remove('qisqa'); yana.hidden = true; };
  if (items.length > 7) { box.classList.add('qisqa'); box.after(yana); yana.addEventListener('click', ochiq); }
  const apply = () => {
    ochiq();
    const s = norm(q ? q.value.trim() : ''); let k = 0;
    items.forEach(d => {
      const ok = (!bolim || d.dataset.b === bolim) && (!s || norm(d.textContent).includes(s));
      const was = !d.classList.contains('yoq');
      d.classList.toggle('yoq', !ok);
      if (ok && !calm) { d.classList.remove('fq-in'); void d.offsetWidth; d.style.setProperty('--k', k++); d.classList.add('fq-in'); }
      if (!ok && was && d.open) d.open = false;
    });
    if (none) none.hidden = items.some(d => !d.classList.contains('yoq'));
  };
  chips.forEach(c => c.addEventListener('click', () => {
    bolim = c.dataset.b;
    chips.forEach(x => { const on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    apply();
  }));
  if (q) q.addEventListener('input', apply);
  // Silliq ochilish/yopilish (balandlik animatsiyasi)
  items.forEach(d => {
    const sm = d.querySelector('summary'), a = d.querySelector('.h-fq-a'); if (!a) return;
    sm.addEventListener('click', e => {
      if (calm || !a.animate) return;
      e.preventDefault();
      if (d.open) {
        const an = a.animate([{height: a.offsetHeight + 'px', opacity: 1}, {height: '0px', opacity: 0}], {duration: 260, easing: 'cubic-bezier(.4,0,.2,1)'});
        an.onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = a.offsetHeight;
        a.animate([{height: '0px', opacity: 0}, {height: h + 'px', opacity: 1}], {duration: 380, easing: 'cubic-bezier(.22,1,.36,1)'});
        if (location.hash !== '#' + d.id) history.replaceState(null, '', '#' + d.id);
      }
    });
  });
  // #savol-... havolasi bilan kelsa: o'sha savolni ochib ko'rsatish
  const fromHash = () => {
    const d = location.hash.startsWith('#savol-') && document.getElementById(location.hash.slice(1));
    if (!d || !box.contains(d)) return;
    ochiq(); d.open = true; d.classList.add('fq-hl');
    setTimeout(() => d.scrollIntoView({block: 'center', behavior: calm ? 'auto' : 'smooth'}), 60);
    setTimeout(() => d.classList.remove('fq-hl'), 2600);
  };
  addEventListener('hashchange', fromHash); fromHash();
})();
/* Bo'limlar bir marta, sekin paydo bo'ladi */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
document.querySelectorAll('.rv').forEach(el => io.observe(el));
}
