"""Barcha generatorlar uchun umumiy yordamchilar: sayt papkasi, JSON o'qish, rasm o'lchami, sarlavha/menyu."""
import os, sys, json, re, html

try:
    from PIL import Image
except Exception:  # Pillow bo'lmasa ham ishlayveradi (faqat rasm o'lchami yozilmaydi)
    Image = None

SITE_URL = 'https://talaba.me'
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def E(s):
    """HTML escape. Apostrof (o'zbekcha o', g') o'zgarmaydi: atributlar doim qo'sh qo'shtirnoqda."""
    return html.escape(str(s), quote=True).replace('&#x27;', "'")

FONTS = ('<link rel="preload" href="/assets/shrift/mulish-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/shrift/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin>\n'
         '<link rel="stylesheet" href="/assets/shrift/shrift.css">')  # shriftlar saytning o'zida: assets/shrift/
LOGO = '<svg aria-hidden="true" viewBox="-14 -12 128 128"><defs><linearGradient id="bori-oltin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6440"/><stop offset=".4" stop-color="#f1e4cf"/><stop offset=".65" stop-color="#d8bf9c"/><stop offset="1" stop-color="#6f4b2c"/></linearGradient></defs><rect x="-14" y="-12" width="128" height="128" rx="22" fill="#021a44"/><rect x="-8" y="-6" width="116" height="116" rx="17" fill="none" stroke="url(#bori-oltin)" stroke-width="2"/><path fill="url(#bori-oltin)" fill-rule="evenodd" d="M50 31 L40 26 L27 3 L19 32 L6 42 L12 49 L3 58 L15 62 L11 71 L27 74 L37 84 L42 93 L50 98 L58 93 L63 84 L73 74 L89 71 L85 62 L97 58 L88 49 L94 42 L81 32 L73 3 L60 26 Z M27.5 12 L36 26 L24 30 Z M76 30 L64 26 L72.5 12 Z M26 43 L44 51 L31 52 Z M69 52 L56 51 L74 43 Z M17 56 L27 60 L20 64 Z M80 64 L73 60 L83 56 Z M30 70 L38 76 L36 80 Z M64 80 L62 76 L70 70 Z M50 35 L53.5 43 L50 51 L46.5 43 Z M44 86 L56 86 L50 94 Z M45.5 57 L47.5 57 L48.8 81 L47 81 Z M53 81 L51.2 81 L52.5 57 L54.5 57 Z"/></svg>'  # Ko'k bo'ri timsoli (img/favicon.svg bilan bir xil)

# Generatorlar ichida "standart" sifatida yoziladigan havolalar. build.py oxirida ularni
# _data/aloqa.json'dagi hozirgi qiymatlarga almashtiradi (admin paneldan o'zgartirilsa, hamma sahifada o'zgaradi).
DEFAULT_TG = 'https://t.me/Longterm_pr_CEO'
DEFAULT_TG_NAME = '@Longterm_pr_CEO'
DEFAULT_CHANNEL = 'https://t.me/koreantopik2preparition'


def path(*p):
    return os.path.join(SITE, *p)


def load(rel, default=None):
    p = path(rel)
    if not os.path.exists(p):
        return {} if default is None else default
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def save_text(rel, text):
    p = path(rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text)


def norm(src):
    """Admin panel rasm yo'lini '/img/yuklangan/x.jpg' ko'rinishida yozadi. Saytda nisbiy yo'l kerak: 'img/yuklangan/x.jpg'."""
    if not src:
        return ''
    src = str(src).strip()
    if re.match(r'^(https?:)?//', src) or src.startswith('data:'):
        return src
    return src.lstrip('/')


def size(rel):
    """Rasmning width/height atributlari (layout siljimasligi uchun)."""
    if not rel or re.match(r'^(https?:)?//', rel):
        return ''
    p = path(rel)
    if not os.path.exists(p):
        print(f'  ! rasm topilmadi: {rel}')
        return ''
    if rel.lower().endswith('.svg'):
        m = re.search(r'viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"', open(p, encoding='utf-8', errors='ignore').read(3000))
        return f' width="{round(float(m.group(1)))}" height="{round(float(m.group(2)))}"' if m else ''
    if Image:
        try:
            with Image.open(p) as im:
                return f' width="{im.width}" height="{im.height}"'
        except Exception:
            pass
    return ''


def is_tall(rel):
    """Telefon skrinshoti (bo'yi enidan katta) bo'lsa True."""
    m = re.search(r'width="(\d+)" height="(\d+)"', size(rel))
    return bool(m) and int(m.group(2)) > int(m.group(1))


def optimize(rel, max_w=1800):
    """Katta JPG/PNG yonida WebP yasaydi va WebP yo'lini qaytaradi (admin paneldan yuklangan rasmlar uchun)."""
    p = path(rel)
    if not Image or not rel or not os.path.exists(p) or not re.search(r'\.(jpe?g|png)$', rel, re.I):
        return rel
    if os.path.getsize(p) < 250_000:
        return rel
    w = re.sub(r'\.(jpe?g|png)$', '.webp', rel, flags=re.I)
    wp = path(w)
    if not os.path.exists(wp) or os.path.getmtime(wp) < os.path.getmtime(p):
        im = Image.open(p)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
        im.save(wp, 'WEBP', quality=82, method=6)
    return w


def img(rel, alt, p='', cls='', lazy=True, extra=''):
    rel = optimize(norm(rel))
    if not rel:
        return ''
    src = rel if re.match(r'^(https?:)?//', rel) else p + rel
    c = f' class="{cls}"' if cls else ''
    lz = ' loading="lazy"' if lazy else ''
    return f'<img{c} src="{E(src)}"{size(rel)} alt="{E(alt or "")}"{lz}{extra}>'


def href(u, p=''):
    """Ichki havolalar ('loyihalar/x.html', '#bo'lim') sahifa chuqurligiga moslanadi."""
    u = (u or '').strip()
    if not u or re.match(r'^([a-z]+:|//|#)', u):
        return u
    return p + u.lstrip('/')


def youtube_id(v):
    v = (v or '').strip()
    m = re.search(r'(?:youtu\.be/|v=|embed/|shorts/|live/)([\w-]{11})', v)
    if m:
        return m.group(1)
    return v if re.fullmatch(r'[\w-]{11}', v) else ''


def page_head(title, desc, canonical, p, og_image=None, theme='#fdfdfc', extra=''):
    og_image = og_image or f'{SITE_URL}/img/og.jpg'
    return f'''<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{canonical}">
<link rel="icon" href="{p}img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="talaba.me">
<meta property="og:url" content="{canonical}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{og_image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="{theme}">
{FONTS}
<link rel="stylesheet" href="{p}assets/style.css">{extra}
</head>'''


# ------------------------------------------------------------------ umumiy qobiq: menyu, pastki panel (telefon), footer
def ik(d, extra=''):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true"{extra}>{d}</svg>'


IKON = {
    'uy': ik('<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V14h5v6.5"/>'),
    'maqola': ik('<path d="M5 4.5h9.5L19 9v10.5H5z"/><path d="M14 4.5V9.5h5M8.5 13h7M8.5 16.5h5"/>'),
    'tool': ik('<path d="M4.5 4.5h6v6h-6zM13.5 13.5h6v6h-6zM4.5 13.5h6v6h-6z"/><path d="M16.5 4v7M13 7.5h7"/>'),
    'klub': ik('<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.4-3.4 2.6-5.3 5.5-5.3s5.100 1.900 5.500 5.300"/><path d="M15.500 5.700a3 3 0 0 1 0 5.700M17.300 14.700c1.900.7 3 2.400 3.200 4.800"/>'),
    'xat': ik('<path d="M20.500 4.200 3.300 10.900l5.500 2 2 6 3.200-3.600 4.300 3.200z"/><path d="m8.800 12.900 8-5.700"/>'),
    'qidir': ik('<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.200-4.200"/>'),
}
MENYU = [('maqolalar/', 'Maqolalar', 'maqola'), ('toollar/', 'Toollar', 'tool'), ('klub/', 'Start-up club', 'klub'), ('#loyihalar', 'Loyihalar', 'loyiha')]


def _u(p, u, home):
    """Bosh sahifada '#x', ichki sahifada '../index.html#x'."""
    return u if (home and u.startswith('#')) else (f'{p}index.html{u}' if u.startswith('#') else p + u)


def header(p, links=None, joriy='', home=False):
    """joriy: 'maqola' | 'tool' | 'klub' | 'loyiha' | 'dars' - menyuda belgilanadi."""
    def a(u, t, k):
        cur = ' aria-current="page"' if k and k == joriy else ''
        return f'<a href="{_u(p, u, home)}"{cur}>{t}</a>'
    nav = ''.join(a(*x) for x in MENYU)
    dars = bool([1 for l in load('_data/darslar.json').get('darslar') or [] if youtube_id(l.get('youtube'))])
    sheet = nav + a('#kitoblar', 'OPUS kitoblari', '') + a('toollar/topik-kalkulyator/', 'TOPIK kalkulyatori', '') + \
        (a('darslar/', 'Video darslar', 'dars') if dars else '') + a('#savollar', 'Savollar', '')
    uy = '#bosh' if home else f'{p}index.html'
    return f'''<header class="top {'h-top' if home else 'solid'}" id="top"><div class="wrap">
<a class="brand" href="{uy}">{LOGO}<span>Doniyorbek Turobov</span></a>
<nav class="nav" aria-label="Asosiy menyu">{nav}</nav>
<button class="q-btn" type="button" data-qidir="{p}qidiruv.json" data-ildiz="{p}" aria-label="Saytdan qidirish" title="Qidirish ( / )">{IKON['qidir']}</button>
<a class="btn{' h-out' if home else ''}" href="{DEFAULT_TG}">Telegram'da yozish</a>
<button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="sheet">Menyu</button></div></header>
<nav class="sheet" id="sheet" aria-label="Mobil menyu">{sheet}<a class="btn" href="{DEFAULT_TG}">Telegram'da yozish</a></nav>'''


def dock(p, joriy='', home=False):
    """Telefonda pastki menyu (ilovalardagidek). Pastga aylantirganda yashirinadi, tepaga qaytganda chiqadi."""
    items = [('', 'Bosh', 'uy'), ('maqolalar/', 'Maqolalar', 'maqola'), ('toollar/', 'Toollar', 'tool'), ('klub/', 'Klub', 'klub')]
    joriy = 'uy' if home else joriy
    a = ''.join(f'<a href="{"#bosh" if home and k == "uy" else (p + u or "./")}"{" aria-current=" + chr(34) + "page" + chr(34) if k == joriy else ""}>{IKON[k]}<span>{t}</span></a>' for u, t, k in items)
    return f'<nav class="dock" id="dock" aria-label="Tezkor menyu">{a}<a class="d-cta" href="{DEFAULT_TG}">{IKON["xat"]}<span>Yozish</span></a></nav>'


def footer(p, joriy='', home=False, mini=False):
    """Hamma sahifada bir xil pastki qism. mini=True: yopiq (boshqaruv) sahifalar uchun faqat bir qator."""
    import datetime, glob
    yil = datetime.date.today().year
    if mini:
        return (f'<footer class="p-foot"><div class="wrap" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px">'
                f'<span>© {yil} Doniyorbek Turobov · talaba.me</span><a class="link" href="{DEFAULT_TG}">{DEFAULT_TG_NAME}</a></div></footer>')
    A, M = load('_data/aloqa.json'), load('_data/men.json')
    yk = M.get('yakun', {})
    prj = []
    for f in glob.glob(path('_loyihalar', '*.json')):
        d = json.load(open(f, encoding='utf-8'))
        if d.get('sahifa_bor', True) and not d.get('qoralama') and d.get('nomi'):
            prj.append((d.get('tartib', 99), d.get('slug') or os.path.basename(f)[:-5], d['nomi']))
    li = lambda u, t: f'<li><a href="{E(u)}">{E(t)}</a></li>'
    dars = bool([1 for l in load('_data/darslar.json').get('darslar') or [] if youtube_id(l.get('youtube'))])
    sah = (li(p + 'maqolalar/', 'Maqolalar') + li(p + 'toollar/', 'Toollar') + li(p + 'toollar/topik-kalkulyator/', 'TOPIK kalkulyatori')
           + li(p + 'klub/', 'Start-up club') + li(_u(p, '#kitoblar', home), 'OPUS kitoblari')
           + (li(p + 'darslar/', 'Video darslar') if dars else '') + li(_u(p, '#savollar', home), 'Savollar')
           + ''.join(li(f'{p}{u}/', t) for u, t in FOOTER_SAHIFALAR))
    kan = ''.join(li(c.get('url', ''), c.get('nomi', '')) for c in A.get('kanallar', [])) + li(DEFAULT_TG, f'Telegram: {DEFAULT_TG_NAME}')
    if A.get('email'):
        kan += li('mailto:' + A['email'], 'Email')
    lo = ''.join(li(f'{p}loyihalar/{s}.html', n) for _, s, n in sorted(prj))
    return f'''<footer class="h-foot" id="aloqa">
<div class="wrap h-fcols">
<div class="h-fbrand"><a class="brand" href="{'#bosh' if home else p + 'index.html'}">{LOGO}<span>Doniyorbek Turobov</span></a>
<p>{E(yk.get("sarlavha", ""))} {E(yk.get("matn", ""))}</p>
<a class="btn h-dark" href="{DEFAULT_TG}">{E(yk.get("tugma") or "Telegram'da yozish")}</a></div>
<div><span class="h-fh">Sahifalar</span><ul>{sah}</ul></div>
<div><span class="h-fh">Loyihalar</span><ul>{lo}</ul></div>
<div class="h-fkan"><span class="h-fh">Kanallar</span><ul>{kan}</ul></div>
</div>
<div class="h-land"><img src="{p}img/footer.webp" width="1920" height="1080" alt="" loading="lazy">
<span class="h-sign hand" aria-hidden="true">bugun kechagi o'zingdan o'tib ket</span>
<div class="h-giant" aria-hidden="true">talaba.me</div>
<div class="wrap h-legal"><span>© {yil} Doniyorbek Turobov · talaba.me</span><a href="#top">Yuqoriga ↑</a></div></div>
</footer>
{dock(p, joriy, home)}'''


FOOTER_SAHIFALAR = []  # gen_sayt.py to'ldiradi: _sahifalar/*.md ichida "footerda: ha" bo'lganlar


def kollaj(nom, p='', izoh='', cls=''):
    """Google Flow'da yasalgan kollaj (img/kollaj/<nom>.webp). Oq fon 'multiply' bilan sahifaga singib ketadi."""
    rel = f'img/kollaj/{nom}.webp'
    if not os.path.exists(path(rel)):
        return ''
    note = f'<span class="h-note hand">{E(izoh)}</span>' if izoh else ''
    return f'<div class="p-art{" " + cls if cls else ""}" aria-hidden="true"><span class="h-art">{img(rel, "", p, lazy=False)}</span>{note}</div>'


def p_hero(p, belgi, sarlavha, matn, rasm='', izoh='', orqaga=None, qoshimcha=''):
    """Ichki sahifalar boshi: chapda matn, o'ngda kollaj."""
    o = orqaga or (f'{p}index.html', 'Bosh sahifa')
    art = kollaj(rasm, p, izoh) if rasm else ''
    return f'''<section class="wrap p-hero{' has-art' if art else ''}">
<div class="p-txt"><p class="crumbs"><a href="{o[0]}">← {E(o[1])}</a></p>
<span class="label">{E(belgi)}</span>
<h1>{E(sarlavha)}</h1>
<p class="lead">{E(matn)}</p>{qoshimcha}</div>{art}
</section>'''


def lines(t):
    """Ko'p qatorli matn: har qator <br> bilan."""
    return '<br>'.join(E(x) for x in str(t or '').split('\n'))
