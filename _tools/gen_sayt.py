#!/usr/bin/env python3
"""Bosh sahifa (index.html), loyiha sahifalari (loyihalar/*.html), video darslar (darslar/) va
oddiy sahifalar (_sahifalar/*.md -> /<nom>/) generatori.

Manba: _data/*.json va _loyihalar/*.json (admin paneldan tahrirlanadi).
index.html'dagi MY HISTORY va MAQOLALAR bloklarini gen_tarix.py va gen_maqolalar.py yozadi,
bu skript ularni saqlab qoladi.
Ishga tushirish: python3 _tools/gen_sayt.py .
"""
import os, re, glob, json, datetime
from umumiy import *

A = load('_data/aloqa.json')
TG = DEFAULT_TG  # build.py oxirida aloqa.json'dagi haqiqiy havolaga almashtiriladi


# ------------------------------------------------------------------ loyihalar
def projects():
    out = []
    for f in sorted(glob.glob(path('_loyihalar', '*.json'))):
        name = os.path.basename(f)
        if name.startswith(('_', '.')):
            continue
        d = json.load(open(f, encoding='utf-8'))
        if str(d.get('qoralama', '')).lower() in ('true', 'ha', '1'):
            continue
        d['slug'] = re.sub(r'\.json$', '', name)
        d.setdefault('tartib', 99)
        out.append(d)
    out.sort(key=lambda d: (float(d.get('tartib') or 99), d.get('nomi', '')))
    return out


def project_url(d):
    if d.get('havola'):
        return d['havola']
    return f'loyihalar/{d["slug"]}.html' if d.get('sahifa_bor', True) else '#loyihalar'


def pics(images, p, phone_cls='phone'):
    out = []
    for r in images or []:
        rel = optimize(norm(r.get('rasm')))
        if not rel:
            continue
        out.append(img(rel, r.get('alt', ''), p, phone_cls if is_tall(rel) else ''))
    return ''.join(out)


def tile(d):
    size_cls = 't-big' if d.get('kartochka_olchami') == 'katta' else 't-half'
    label = d.get('kartochka_belgisi') or ' · '.join(x for x in [d.get('turi', ''), str(d.get('yil', ''))] if x)
    metric = ''
    if d.get('korsatkichlar'):
        metric = '<div class="metric">' + ''.join(f'<div><b>{E(str(m.get("qiymat", "")))}</b><span>{E(m.get("izoh", ""))}</span></div>' for m in d['korsatkichlar']) + '</div>'
    note = f'<span class="hand note">{E(d["kartochka_eslatma"])}</span>' if d.get('kartochka_eslatma') else ''
    return f'''
      <a class="tile {size_cls} bg-{E(d.get("rang") or "sg")} rv" href="{E(href(project_url(d)))}">
        <div class="txt"><span class="label">{E(label)}</span>
          <h3>{E(d.get("nomi", ""))}</h3>
          <p>{E(d.get("kartochka_matni", ""))}</p>
          {metric}
          <span class="go">Loyihani ochish →</span></div>
        <div class="pic">{note}{pics(d.get("kartochka_rasmlari"), "")}</div>
      </a>'''


def ul(items):
    return '<ul>' + ''.join(f'<li>{E(x)}</li>' for x in items if str(x).strip()) + '</ul>'


def project_page(d, nxt):
    p = '../'
    color = f'var(--{E(d.get("rang") or "sg")})'
    meta = ''.join(f'<span>{E(str(x))}</span>' for x in [d.get('turi'), d.get('yil')] + list(d.get('texnologiyalar') or []) if x)
    shot = pics(d.get('sahifa_rasmlari') or d.get('kartochka_rasmlari'), p, '')
    arts = []
    if d.get('muammo'):
        arts.append(f'<article><span class="label">Muammo</span><h2>Nima uchun qildim</h2><p>{E(d["muammo"])}</p></article>')
    if d.get('yechim'):
        arts.append(f'<article><span class="label">Yechim</span><h2>Nima qildim</h2>{ul(d["yechim"])}</article>')
    if d.get('natija'):
        arts.append(f'<article><span class="label">Natija</span><h2>Nima chiqdi</h2>{ul(d["natija"])}</article>')
    extra = ''
    for i, s in enumerate(d.get('qoshimcha_bolimlar') or []):
        sid = E(s.get('id') or f'bolim-{i + 1}')
        txt = f'<p class="lead">{E(s["matn"])}</p>' if s.get('matn') else ''
        sh = pics(s.get('rasmlar'), p, '')
        extra += (f'\n<section id="{sid}" style="margin-top:64px"><span class="label">Yana</span>'
                  f'<h2 class="claim" style="font-size:clamp(1.8rem,3vw,2.4rem)">{E(s.get("sarlavha", ""))}</h2>{txt}'
                  + (f'<div class="shot" style="background:{color}">{sh}</div>' if sh else '') + '</section>')
    left = ''
    th = d.get('tashqi_havola') or {}
    if th.get('havola'):
        left = f'<a class="btn" href="{E(th["havola"])}">{E(th.get("matn") or "Ochish ↗")}</a>'
    elif d.get('pastki_izoh'):
        left = f'<span class="lead" style="margin:0;font-size:16px">{E(d["pastki_izoh"])}</span>'
    nx = f'<a class="link" href="{nxt["slug"]}.html">Keyingi loyiha: {E(nxt["nomi"])} →</a>' if nxt else ''
    url = f'{SITE_URL}/loyihalar/{d["slug"]}.html'
    og = d.get('ulashish_rasmi')
    og = f'{SITE_URL}/{norm(og)}' if og else None
    head = page_head(f'{d["nomi"]} · Doniyorbek Turobov', d.get('sahifa_matni') or d.get('kartochka_matni', ''), url, p, og)
    return f'''{head}
<body class="page-top">
{header(p, [('index.html#loyihalar', 'Barcha loyihalar'), ('maqolalar/index.html', 'Maqolalar'), ('index.html#xizmatlar', 'Xizmatlar')])}
<main class="wrap">
<section class="p-hero">
<p class="crumbs"><a href="../index.html#loyihalar">← Barcha loyihalar</a></p>
<h1>{E(d["nomi"])}</h1>
<p class="lead">{E(d.get("sahifa_matni", ""))}</p>
<div class="meta">{meta}</div>
{f'<div class="shot" style="background:{color}">{shot}</div>' if shot else ''}
</section>
{f'<section class="prs">{"".join(arts)}</section>' if arts else ''}{extra}
<div class="next">{left}{nx}</div>
</main>
{footer(p)}
<script src="../assets/main.js"></script>
</body>
</html>
'''


# ------------------------------------------------------------------ darslar
def lesson_card(l, p, i):
    vid = youtube_id(l.get('youtube'))
    if not vid:
        return ''
    thumb = f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg'
    tag = f'<div class="a-tags"><span>{E(l["mavzu"])}</span></div>' if l.get('mavzu') else ''
    return (f'<a class="a-card rv" href="{p}darslar/#dars-{vid}"><div class="a-pic yt-pic"><img src="{thumb}" width="480" height="360" alt="" loading="lazy" decoding="async"><span class="yt-btn" aria-hidden="true"></span></div>'
            f'<div class="a-txt">{tag}<h3>{E(l.get("sarlavha", ""))}</h3><p>{E(l.get("tavsif", ""))}</p><span class="a-meta">YouTube · video dars</span></div></a>')


def lessons_section(D):
    ls = [l for l in D.get('darslar') or [] if youtube_id(l.get('youtube'))]
    if not D.get('korsatilsin', True) or not ls:
        return ''
    cards = ''.join(lesson_card(l, '', i) for i, l in enumerate(ls[:3]))
    return f'''
<section class="band a-teaser" id="darslar" aria-labelledby="darslar-h">
  <div class="wrap">
    <div class="rv a-teaser-head"><div><span class="label">{E(D.get("belgi", "Video darslar"))}</span>
      <h2 class="claim" id="darslar-h">{E(D.get("sarlavha", ""))}</h2>
      <p class="lead">{E(D.get("matn", ""))}</p></div>
      <a class="btn ghost" href="darslar/">Barcha darslar →</a></div>
    <div class="a-list a-three">{cards}</div>
  </div>
</section>
'''


def reviews_section(F):
    fs = [f for f in F.get('fikrlar') or [] if f.get('matn') and f.get('ruxsat_bor', False)]
    if not F.get('korsatilsin', True) or not fs:
        return ''
    cards = ''
    for f in fs:
        who = E(f.get('ism', ''))
        res = f'<span class="f-res">{E(f["natija"])}</span>' if f.get('natija') else ''
        photo = img(f.get('rasm'), f.get('ism', ''), '', 'f-ava') if f.get('rasm') else ''
        cards += f'<figure class="fikr rv"><blockquote>«{E(f["matn"])}»</blockquote><figcaption>{photo}<span><b>{who}</b>{res}</span></figcaption></figure>'
    return f'''
<section class="band" id="fikrlar" aria-labelledby="fikrlar-h">
  <div class="wrap">
    <div class="rv"><span class="label">{E(F.get("belgi", "O'quvchilar fikri"))}</span>
      <h2 class="claim" id="fikrlar-h">{E(F.get("sarlavha", ""))}</h2></div>
    <div class="fikrlar">{cards}</div>
  </div>
</section>
'''


def lessons_page(D):
    p = '../'
    ls = [l for l in D.get('darslar') or [] if youtube_id(l.get('youtube'))]
    items = ''
    for l in ls:
        vid = youtube_id(l['youtube'])
        tag = f'<div class="a-tags"><span>{E(l["mavzu"])}</span></div>' if l.get('mavzu') else ''
        items += (f'<article class="dars rv" id="dars-{vid}"><div class="yt-wrap"><iframe src="https://www.youtube-nocookie.com/embed/{vid}" title="{E(l.get("sarlavha", ""))}" '
                  f'loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>'
                  f'<div class="a-txt">{tag}<h2>{E(l.get("sarlavha", ""))}</h2><p>{E(l.get("tavsif", ""))}</p></div></article>')
    if not items:
        items = '<p class="lead">Birinchi darslar tez orada.</p>'
    k = D.get('kanal') or {}
    kanal = f'<a class="btn" href="{E(k["havola"])}">{E(k.get("matn") or "YouTube kanal")}</a>' if k.get('havola') else ''
    return f'''{page_head("Video darslar · Doniyorbek Turobov · talaba.me", D.get("matn", ""), SITE_URL + "/darslar/", p)}
<body class="page-top">
{header(p)}
<main>
<section class="wrap p-hero">
<p class="crumbs"><a href="{p}index.html">← Bosh sahifa</a></p>
<span class="label">{E(D.get("belgi", "Video darslar"))}</span>
<h1>{E(D.get("sarlavha", ""))}</h1>
<p class="lead">{E(D.get("matn", ""))}</p>
{kanal}
</section>
<section class="band grid-paper torn" style="--tc:var(--paper)"><div class="wrap darslar">{items}</div></section>
</main>
{footer(p)}
<script src="{p}assets/main.js"></script>
</body>
</html>
'''


# ------------------------------------------------------------------ oddiy sahifalar (_sahifalar/*.md)
def simple_pages():
    """_sahifalar/<nom>.md -> /<nom>/index.html. Markdown gen_maqolalar.py'dagi bilan bir xil (rasm, jadval, YouTube...)."""
    src = path('_sahifalar')
    out = []
    if not os.path.isdir(src):
        return out
    import gen_maqolalar as G
    for fn in sorted(os.listdir(src)):
        if not fn.endswith('.md') or fn.startswith(('_', '.')):
            continue
        meta, body = G.parse_front(open(os.path.join(src, fn), encoding='utf-8').read())
        if str(meta.get('qoralama', '')).lower() in ('ha', 'true', 'yes', '1'):
            continue
        slug = G.slugify(meta.get('manzil') or meta.get('slug') or fn[:-3])
        if slug in ('maqolalar', 'loyihalar', 'darslar', 'img', 'assets', 'admin', 'tarix', 'klub', 'toollar'):
            print(f'  ! sahifa nomi band: {slug}'); continue
        p = '../'
        ctx = G.Ctx(slug, p)
        body_html = G.md(ctx, body)
        title = meta.get('sarlavha') or slug
        desc = meta.get('tavsif', '')
        mer = '\n<script type="module" src="../assets/maqola-chizma.js"></script>' if ctx.mermaid else ''
        page = f'''{page_head(f"{title} · talaba.me", desc, f"{SITE_URL}/{slug}/", p)}
<body class="page-top maqola">
{header(p)}
<main>
<article class="wrap a-wrap" style="padding-top:120px">
<p class="crumbs"><a href="{p}index.html">← Bosh sahifa</a></p>
<h1>{E(title)}</h1>
{f'<p class="lead">{E(desc)}</p>' if desc else ''}
<div class="a-body">{body_html}</div>
</article>
</main>
{footer(p)}
<script src="{p}assets/main.js"></script>{mer}
</body>
</html>
'''
        save_text(f'{slug}/index.html', page)
        out.append(dict(slug=slug, sarlavha=title, footerda=str(meta.get('footerda', '')).lower() in ('true', 'ha', '1')))
        print(f'  ✓ /{slug}/')
    return out


# ------------------------------------------------------------------ bosh sahifa
def keep_block(old, name):
    m = re.search(rf'<!-- {name}:START.*?<!-- {name}:END -->', old, flags=re.S)
    return m.group(0) if m else f'<!-- {name}:START -->\n<!-- {name}:END -->'


def hero_panel(t):
    """Kirishdagi o'ng panel: saytda nimalar bor (bosh.json -> hero.topasiz)."""
    if not t or not t.get('bandlar'):
        return ''
    rows = ''.join(f'<li><a href="{E(href(x.get("havola", "")))}"><span class="n">{i:02d}</span><span><b>{E(x.get("nomi", ""))}</b>'
                   f'<small>{E(x.get("izoh", ""))}</small></span><i aria-hidden="true">→</i></a></li>'
                   for i, x in enumerate(t['bandlar'], 1))
    return f'<nav class="hero-panel" id="heroPanel" aria-label="{E(t.get("sarlavha", "Saytda nimalar bor"))}"><p class="who">{E(t.get("sarlavha", ""))}</p><ul>{rows}</ul></nav>'


def btn(b, cls='btn'):
    if not b or not b.get('matn'):
        return ''
    return f'<a class="{cls}" href="{E(href(b.get("havola") or TG))}">{E(b["matn"])}</a>'


def ochiq_section(B):
    """Bosh sahifadagi 'Ochiq loyihalar' bloki: toollar va Start-up club (ma'lumot _data/toollar.json, _data/klub.json)."""
    O = B.get('ochiq_bolimi') or {}
    if O.get('korsatilsin') is False:
        return ''
    T = load('_data/toollar.json') if os.path.exists(os.path.join(SITE, '_data/toollar.json')) else {}
    K = load('_data/klub.json') if os.path.exists(os.path.join(SITE, '_data/klub.json')) else {}
    cards = ''
    tl = T.get('toollar', [])
    if tl:
        thumbs = ''.join(img(t.get('rasm'), '', '', 'oc-th') for t in tl[:3] if t.get('rasm'))
        names = ' · '.join(E(t.get('nomi', '').split(':')[0]) for t in tl[:4])
        cards += (f'<a class="oc-card oc-tl rv" href="toollar/"><div class="oc-thumbs" aria-hidden="true">{thumbs}</div>'
                  f'<span class="label">{E(T.get("belgi", "Ochiq toollar"))} · {len(tl)} ta</span>'
                  f'<h3>{E(T.get("sarlavha", ""))}</h3><p>{E(T.get("matn", ""))}</p><p class="oc-small">{names} va boshqalar</p>'
                  f'<span class="btn">Toollarni ochish <span class="ar" aria-hidden="true">→</span></span></a>')
    if K.get('yoqilgan', True) and K:
        chips = ''.join(f'<li>{E(x.get("sarlavha", ""))}</li>' for x in K.get('nima_beradi', [])[:4])
        cards += (f'<a class="oc-card oc-kl rv" href="klub/"><span class="label">{E(K.get("belgi", "Start-up club"))} · ariza ochiq</span>'
                  f'<h3>{E(K.get("sarlavha", ""))}</h3><p>{E(K.get("matn", ""))}</p><ul class="oc-chips">{chips}</ul>'
                  f'<span class="btn light">Ariza qoldirish <span class="ar" aria-hidden="true">→</span></span></a>')
    if not cards:
        return ''
    return f'''
<section class="band" id="ochiq">
  <div class="wrap">
    <div class="rv"><span class="label">{E(O.get("belgi", "Ochiq loyihalar"))}</span>
      <h2 class="claim">{E(O.get("sarlavha", "Hamma uchun ochiq: toollar va jamoa."))}</h2>
      <p class="lead">{E(O.get("matn", ""))}</p></div>
    <div class="oc-grid">{cards}</div>
  </div>
</section>'''

def words(t):
    """Shior so'zma-so'z ochiladi (Aristotle uslubi): har so'z alohida span."""
    return ' '.join(f'<span style="--i:{i}">{E(w)}</span>' for i, w in enumerate(str(t or '').split()))


def h_tile(d):
    """Bosh sahifadagi pastel loyiha kartasi: tepada rasm, pastda sarlavha va matn."""
    label = d.get('kartochka_belgisi') or ' · '.join(x for x in [d.get('turi', ''), str(d.get('yil', ''))] if x)
    rs = [r for r in (d.get('kartochka_rasmlari') or []) if r.get('rasm')]
    imgs = ''
    for r in rs[:2]:
        rel = optimize(norm(r['rasm']))
        imgs += img(rel, r.get('alt', ''), '', 'phone' if is_tall(rel) else '')
    return f'''
      <a class="h-tile bg-{E(d.get("rang") or "sg")} rv" href="{E(href(project_url(d)))}">
        <div class="h-pic">{imgs}</div>
        <div class="h-txt"><span class="label">{E(label)}</span><h3>{E(d.get("nomi", ""))}</h3><p>{E(d.get("kartochka_matni", ""))}</p></div>
      </a>'''


def md_inline(t):
    """Javob matni: [matn](havola) va **qalin** — qolgani HTML-escape."""
    t = E(t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    def a(m):
        u = m.group(2)
        ext = u.startswith('http')
        return f'<a href="{u}"' + (' target="_blank" rel="noopener"' if ext else '') + f'>{m.group(1)}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', a, t)


def md_plain(t):
    t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', r'\1', t)


def faq_slug(t):
    t = t.lower().replace("'", '').replace('ʻ', '').replace('’', '')
    return 'savol-' + (re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:48].rstrip('-') or 'x')


def faq_html(S):
    qs = S.get('savollar', [])
    if not qs:
        return '', None
    bol = [b for b in S.get('bolimlar', []) if any(q.get('bolim') == b.get('id') for q in qs)]
    nomi = {b['id']: b['nomi'] for b in bol}
    chips = ''
    if len(bol) > 1:
        chips = ('\n    <div class="h-fq-chips" role="group" aria-label="Savollar mavzusi">'
                 f'<button type="button" class="on" data-b="" aria-pressed="true">Hammasi <i>{len(qs)}</i></button>'
                 + ''.join(f'<button type="button" data-b="{E(b["id"])}" aria-pressed="false">{E(b["nomi"])} '
                           f'<i>{sum(q.get("bolim") == b["id"] for q in qs)}</i></button>' for b in bol)
                 + '</div>')
    tools = ('\n    <div class="h-fq-bar rv">' + chips +
             '\n    <label class="h-fq-q"><span class="sr">Savollardan qidirish</span>'
             '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
             '<input type="search" id="fqQidir" placeholder="Savolni qidiring..." autocomplete="off"></label></div>')
    seen, items = set(), []
    for i, q in enumerate(qs):
        sid = faq_slug(q.get('savol', ''))
        while sid in seen:
            sid += '-2'
        seen.add(sid)
        b = q.get('bolim', '')
        tag = f'<em>{E(nomi[b])}</em>' if b in nomi else ''
        items.append(f'\n      <details id="{sid}" data-b="{E(b)}" style="--i:{i}"><summary><span class="h-fq-n">{i+1:02d}</span>'
                     f'<span class="h-fq-t">{E(q.get("savol", ""))}</span></summary>'
                     f'<div class="h-fq-a"><p>{md_inline(q.get("javob", ""))}</p>{tag}</div></details>')
    tg = 'https://t.me/Longterm_pr_CEO'
    html = (tools + '\n    <div class="faq h-faq rv" id="fqRoyxat">' + ''.join(items) +
            '\n      <p class="h-fq-none" hidden>Bunday savol topilmadi. Pastdagi tugma orqali to\'g\'ridan-to\'g\'ri so\'rang.</p>\n    </div>'
            '\n    <div class="h-fq-cta rv"><div><strong>Savolingiz ro\'yxatda yo\'qmi?</strong>'
            '<span>Telegram\'da yozing, javob shu ro\'yxatga ham qo\'shilishi mumkin.</span></div>'
            f'<a class="btn h-dark" href="{tg}" target="_blank" rel="noopener">Savol berish</a></div>')
    ld = {"@type": "FAQPage", "@id": SITE_URL + '/#savollar', "inLanguage": "uz",
          "mainEntity": [{"@type": "Question", "name": q.get('savol', ''),
                          "acceptedAnswer": {"@type": "Answer", "text": md_plain(q.get('javob', ''))}} for q in qs]}
    return html, ld


def index_page(old, prj, pages):
    B = load('_data/bosh.json'); K = load('_data/kitoblar.json')
    S = load('_data/savollar.json'); M = load('_data/men.json'); D = load('_data/darslar.json')
    T = load('_data/toollar.json') if os.path.exists(os.path.join(SITE, '_data/toollar.json')) else {}
    KL = load('_data/klub.json') if os.path.exists(os.path.join(SITE, '_data/klub.json')) else {}
    seo, h = B.get('seo', {}), B.get('hero', {})
    has_lessons = bool(lessons_section(D))
    hero_m = ' data-src-m="img/hero-m.mp4"' if os.path.exists(os.path.join(SITE, 'img/hero-m.mp4')) else ''
    has_books = K.get('korsatilsin', True) and K.get('kitoblar')
    tl = T.get('toollar', [])
    n_maq = len(glob.glob(os.path.join(SITE, '_maqolalar', '[!_]*.md')))

    nav = [('maqolalar/index.html', 'Maqolalar'), ('#loyihalar', 'Loyihalar'), ('toollar/', 'Toollar'), ('klub/', 'Start-up club')]
    sheet = nav + ([('#kitoblar', 'OPUS kitoblari')] if has_books else []) + ([('darslar/', 'Video darslar')] if has_lessons else []) + [('#savollar', 'Savollar')]
    nav_html = ''.join(f'\n      <a href="{u}">{t}</a>' for u, t in nav)
    sheet_html = ''.join(f'<a href="{u}">{t}</a>' for u, t in sheet)

    def qiymat(v):
        return str(v).replace('{toollar}', str(len(tl))).replace('{maqolalar}', str(n_maq))
    proof = ''.join(f'\n      <li><b>{E(qiymat(r.get("qiymat", "")))}</b><span>{E(r.get("izoh", ""))}</span></li>' for r in B.get('raqamlar', []))

    feature_books = ''
    if has_books:
        covers = ''.join(f'<span class="c{i}">{img(b.get("muqova"), "")}</span>' for i, b in enumerate(K['kitoblar'][:4]))
        if K.get('kollaj'):
            covers = (f'<span class="h-art" data-par="-0.06">{img(K["kollaj"], "")}</span>'
                      + ''.join(f'<span class="h-cov c{i}" data-par="0.05">{img(b.get("muqova"), "")}</span>' for i, b in enumerate(K['kitoblar'][:2])))
        qh = K.get('qoshimcha_havola') or {}
        extra = f'<a class="h-link" href="{E(qh["havola"])}">{E(qh.get("matn", "").rstrip(" →"))} <span aria-hidden="true">→</span></a>' if qh.get('havola') else ''
        feature_books = f'''
<section class="h-sec" id="kitoblar">
  <div class="wrap h-row">
    <div class="h-rtxt rv"><span class="label">{E(K.get("belgi", ""))}</span>
      <h2>{E(K.get("sarlavha", ""))}</h2>
      <p>{E(K.get("matn", ""))}</p>
      <div class="h-acts">{btn(K.get("tugma"), "btn h-dark")}{extra}</div></div>
    <div class="h-books rv{" has-art" if K.get("kollaj") else ""}" aria-hidden="true">{covers}</div>
  </div>
</section>'''

    feature_klub = ''
    if KL and KL.get('yoqilgan', True):
        pills = ''.join(f'<li class="p{i % 4}">{E(x.get("sarlavha", ""))}</li>' for i, x in enumerate(KL.get('nima_beradi', [])[:5]))
        if KL.get('kollaj'):
            art_klub = f'<div class="h-collage rv" aria-hidden="true"><span class="h-art" data-par="-0.05">{img(KL["kollaj"], "")}</span><span class="h-note hand">jamoa bilan tezroq</span></div>'
        else:
            art_klub = f'<div class="h-mock rv" aria-hidden="true"><div class="h-card"><span class="label">Klub · ariza ochiq</span><b>Nima beradi</b><ul>{pills}</ul></div><span class="h-note hand">jamoa bilan tezroq</span></div>'
        feature_klub = f'''
<section class="h-sec h-sage h-torn" id="klub">
  <div class="wrap h-row">
    <div class="h-rtxt rv"><span class="label">{E(KL.get("belgi", "Start-up club"))}</span>
      <h2>{E(KL.get("sarlavha", ""))}</h2>
      <p>{E(KL.get("matn", ""))}</p>
      <div class="h-acts"><a class="btn h-dark" href="klub/">Ariza qoldirish <span aria-hidden="true">→</span></a></div></div>
    {art_klub}
  </div>
</section>'''

    lb = B.get('loyihalar_bolimi', {})
    tiles = ''.join(h_tile(d) for d in prj if d.get('bosh_sahifada', True))

    tools_sec = ''
    if tl:
        tc = ''
        for t in tl[:3]:
            tc += (f'<a class="h-post rv" href="{E(t.get("havola") or "toollar/")}"><div class="h-ppic">{img(t.get("rasm"), "")}</div>'
                   f'<span class="label">Ochiq tool</span><h3>{E(t.get("nomi", ""))}</h3></a>')
        tools_sec = f'''
<section class="h-sec h-cream h-torn" id="toollar">
  <div class="wrap">
    <div class="h-head rv"><span class="label">{E(T.get("belgi", "Ochiq toollar"))} · {len(tl)} ta</span>
      <h2>{E(T.get("sarlavha", ""))}</h2>
      <p>{E(T.get("matn", ""))}</p></div>
    <div class="h-posts">{tc}</div>
    <div class="h-more rv"><a class="btn h-dark" href="toollar/">Barcha {len(tl)} ta toolni ochish <span aria-hidden="true">→</span></a></div>
  </div>
</section>'''

    ku = B.get('kim_uchun', {})
    cards = ''
    for c in ku.get('kartalar', []):
        lis = ''.join(f'<li>{E(x)}</li>' for x in c.get('bandlar', []))
        tg = c.get('tugma') or {}
        link = f'<a class="h-link" href="{E(href(tg.get("havola") or TG))}">{E(tg.get("matn", ""))} <span aria-hidden="true">→</span></a>' if tg.get('matn') else ''
        cards += f'''
      <article class="h-acard bg-{E(c.get("rang", "tq"))} rv">
        {f'<span class="h-obj">{img(c["rasm"], "")}</span>' if c.get("rasm") else ""}
        <span class="hand">{E(c.get("qolyozma", ""))}</span>
        <h3>{E(c.get("sarlavha", ""))}</h3>
        <ul>{lis}</ul>
        {link}
      </article>'''

    faq, faq_ld = faq_html(S)
    yk = M.get('yakun', {})
    chan_li = ''.join(f'<li><a href="{E(c.get("url", ""))}">{E(c.get("nomi", ""))}</a></li>' for c in A.get('kanallar', []))
    foot_prj = ''.join(f'<li><a href="loyihalar/{d["slug"]}.html">{E(d["nomi"])}</a></li>' for d in prj if d.get('sahifa_bor', True))
    foot_pages = ''.join(f'<li><a href="{x["slug"]}/">{E(x["sarlavha"])}</a></li>' for x in pages if x['footerda'])
    email = A.get('email', '')
    sahifa = ('<li><a href="maqolalar/index.html">Maqolalar</a></li><li><a href="toollar/">Toollar</a></li><li><a href="klub/">Start-up club</a></li>'
              + ('<li><a href="#kitoblar">OPUS kitoblari</a></li>' if has_books else '')
              + ('<li><a href="darslar/">Video darslar</a></li>' if has_lessons else '')
              + '<li><a href="#savollar">Savollar</a></li>' + foot_pages)
    # Google uchun tuzilgan ma'lumot: sayt + shaxs (ism qidirilganda bilim paneli va to'g'ri sarlavha chiqishiga yordam beradi)
    same = [c['url'] for c in A.get('kanallar', []) if c.get('url')]
    if A.get('telegram') and A['telegram'] not in same:
        same.append(A['telegram'])
    same += ['https://github.com/doniyorbekturobov680-dotcom']
    person = {"@type": "Person", "@id": SITE_URL + '/#men', "name": A.get('ism', 'Doniyorbek Turobov'),
              "url": SITE_URL + '/', "image": SITE_URL + '/img/og.jpg', "description": seo.get("tavsif", ""),
              "jobTitle": "Koreys tili o'qituvchisi, dasturchi",
              "affiliation": [{"@type": "CollegeOrUniversity", "name": "Sejong University", "url": "https://www.sejong.ac.kr"},
                              {"@type": "EducationalOrganization", "name": "OPUS Korean School", "url": "https://opuskoreanschool.xyz"}],
              "knowsLanguage": ["uz", "ko"],
              "knowsAbout": ["TOPIK", "Koreys tili", "Koreyada o'qish", "Computer Engineering", "Android ilovalar", "Sun'iy intellekt"],
              "sameAs": same}
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebSite", "@id": SITE_URL + '/#sayt', "url": SITE_URL + '/', "name": "talaba.me",
         "alternateName": "Doniyorbek Turobov", "inLanguage": "uz", "publisher": {"@id": SITE_URL + '/#men'}},
        person] + ([faq_ld] if faq_ld else [])}

    return f'''<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(seo.get("sarlavha", ""))}</title>
<meta name="description" content="{E(seo.get("tavsif", ""))}">
<link rel="canonical" href="https://talaba.me/">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="talaba.me">
<meta property="og:locale" content="uz_UZ">
<meta property="og:url" content="https://talaba.me/">
<meta property="og:title" content="Doniyorbek Turobov · talaba.me">
<meta property="og:description" content="{E(seo.get("ulashish_tavsifi", ""))}">
<meta property="og:image" content="https://talaba.me/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Doniyorbek Turobov · talaba.me">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fbfaf6">
<link rel="alternate" type="application/rss+xml" title="talaba.me maqolalar" href="https://talaba.me/maqolalar/rss.xml">
{FONTS}
<link rel="stylesheet" href="assets/style.css">
<link rel="stylesheet" href="assets/bosh.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body class="home">
<a class="skip" href="#bosh">Asosiy mazmunga o'tish</a>
<!-- DIQQAT: bu fayl avtomatik yasaladi (_tools/gen_sayt.py). Matnlarni /admin panelidan yoki _data/*.json'dan o'zgartiring. -->

<header class="top h-top" id="top">
  <div class="wrap">
    <a class="brand" href="#bosh">{LOGO}Doniyorbek Turobov</a>
    <nav class="nav" aria-label="Asosiy menyu">{nav_html}
    </nav>
    <a class="btn h-out" href="{TG}">Telegram'da yozish</a>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="sheet">Menyu</button>
  </div>
</header>
<nav class="sheet" id="sheet" aria-label="Mobil menyu">
  {sheet_html}
  <a class="btn" href="{TG}">Telegram'da yozish</a>
</nav>

<main id="bosh">
<section class="hero h-hero" id="hero" aria-label="Kirish">
  <div class="stage">
    <picture>
      <source media="(max-aspect-ratio: 3/4)" srcset="img/hero-m-poster.webp" width="540" height="720">
      <img class="layer still" id="still" src="img/hero-poster.webp" width="1280" height="720" alt="Ulug'bek madrasasi peshtoqi ostida ustoz va shogird, ark ortida ertalabki Samarqand" fetchpriority="high">
    </picture>
    <video class="layer" id="heroVideo" muted playsinline preload="none" aria-hidden="true" data-src="img/hero.mp4"{hero_m}></video>
    <div class="veil" aria-hidden="true"></div>
    <div class="h-fade" id="heroFade" aria-hidden="true"></div>
    <div class="h-copy" id="heroCopy">
      <h1>{E(h.get("sarlavha", ""))}</h1>
      <p>{E(h.get("matn", ""))}</p>
      {btn(h.get("tugma1"), "btn h-dark")}
    </div>
    <div class="h-mission" id="mission">
      <p>{words(h.get("shior", ""))}</p>
      <span class="hand">{E(h.get("shior_izohi", ""))}</span>
    </div>
  </div>
</section>

<section class="h-intro" aria-label="Raqamlarda">
  <div class="wrap">
    <ul class="h-stats rv">{proof}
    </ul>
  </div>
</section>
{feature_books}
{feature_klub}

<section class="h-sec h-torn" id="loyihalar">
  <div class="wrap">
    <div class="h-head rv"><span class="label">{E(lb.get("belgi", ""))}</span>
      <h2>{E(lb.get("sarlavha", ""))}</h2>
      <p>{E(lb.get("matn", ""))}</p></div>
    <div class="h-bento">{tiles}
    </div>
  </div>
</section>
{tools_sec}
<section class="h-sec h-torn" id="kim-uchun">
  <div class="wrap">
    <div class="h-head rv"><span class="label">Kim uchun</span>
      <h2>{E(ku.get("sarlavha", ""))}</h2></div>
    <div class="h-aud">{cards}
    </div>
  </div>
</section>

<section class="h-sec grid-paper h-torn" id="savollar">
  <div class="wrap">
    <div class="h-head rv"><span class="label">Savollar</span>
      <h2>{E(S.get("sarlavha", ""))}</h2>{f'<p>{E(S["izoh"])}</p>' if S.get("izoh") else ""}</div>
{faq}
  </div>
</section>
{keep_block(old, "MAQOLALAR")}
</main>

<footer class="h-foot" id="aloqa">
  <div class="wrap h-fcols">
    <div class="h-fbrand">
      <a class="brand" href="#bosh">{LOGO}Doniyorbek Turobov</a>
      <p>{E(yk.get("sarlavha", ""))} {E(yk.get("matn", ""))}</p>
      <a class="btn h-dark" href="{TG}">{E(yk.get("tugma") or "Telegram'da yozish")}</a>
    </div>
    <div><span class="h-fh">Sahifalar</span><ul>{sahifa}</ul></div>
    <div><span class="h-fh">Loyihalar</span><ul>{foot_prj}</ul></div>
    <div><span class="h-fh">Kanallar</span><ul>{chan_li}<li><a href="{TG}">Telegram: {DEFAULT_TG_NAME}</a></li>{f'<li><a href="mailto:{E(email)}">Email</a></li>' if email else ''}</ul></div>
  </div>
  <div class="h-land">
    <img src="img/footer.webp" width="1920" height="1080" alt="" loading="lazy">
    <span class="h-sign hand" aria-hidden="true">bugun kechagi o'zingdan o'tib ket</span>
    <div class="h-giant" aria-hidden="true">talaba.me</div>
    <div class="wrap h-legal"><span>© {datetime.date.today().year} Doniyorbek Turobov · talaba.me</span><a href="#bosh">Yuqoriga ↑</a></div>
  </div>
</footer>
<a class="m-cta" id="mCta" href="{TG}" aria-hidden="true" tabindex="-1">Telegram'da yozish</a>

<script src="assets/main.js"></script>
</body>
</html>
'''


def main():
    prj = projects()
    with_page = [d for d in prj if d.get('sahifa_bor', True)]
    for i, d in enumerate(with_page):
        nxt = with_page[(i + 1) % len(with_page)] if len(with_page) > 1 else None
        save_text(f'loyihalar/{d["slug"]}.html', project_page(d, nxt))
        print(f'  ✓ loyihalar/{d["slug"]}.html')
    keep = {f'{d["slug"]}.html' for d in with_page}
    for f in glob.glob(path('loyihalar', '*.html')):
        if os.path.basename(f) not in keep:  # admin paneldan o'chirilgan loyiha sahifasi
            os.remove(f); print(f'  - o\'chirildi: loyihalar/{os.path.basename(f)}')
    D = load('_data/darslar.json')
    save_text('darslar/index.html', lessons_page(D))
    pages = simple_pages()
    old = open(path('index.html'), encoding='utf-8').read() if os.path.exists(path('index.html')) else ''
    save_text('index.html', index_page(old, prj, pages))
    print(f'Tayyor: bosh sahifa, {len(with_page)} ta loyiha sahifasi, {len(D.get("darslar") or [])} ta dars.')


if __name__ == '__main__':
    main()
