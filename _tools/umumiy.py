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

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mulish:wght@400;600;700;800&family=Nanum+Pen+Script'
         '&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap">')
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


def page_head(title, desc, canonical, p, og_image=None, theme='#fbfaf6', extra=''):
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


def header(p, links=None):
    links = links or [('index.html', 'Bosh sahifa'), ('maqolalar/index.html', 'Maqolalar'), ('klub/', 'Start-up club'), ('toollar/', 'Toollar'), ('index.html#loyihalar', 'Loyihalar'), ('tarix.html', 'Tarix')]
    a = ''.join(f'<a href="{p}{u}">{t}</a>' for u, t in links)
    return f'''<header class="top solid" id="top"><div class="wrap">
<a class="brand" href="{p}index.html">{LOGO}Doniyorbek Turobov</a>
<nav class="nav" aria-label="Menyu">{a}</nav>
<a class="btn" href="{DEFAULT_TG}">Telegram'da yozish</a>
<button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="sheet">Menyu</button></div></header>
<nav class="sheet" id="sheet" aria-label="Mobil menyu">{a}<a class="btn" href="{DEFAULT_TG}">Telegram'da yozish</a></nav>'''


def footer(p, year=2026):
    return (f'<footer class="p-foot"><div class="wrap" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px">'
            f'<span>© {year} Doniyorbek Turobov · talaba.me</span><a class="link" href="{DEFAULT_TG}">{DEFAULT_TG_NAME}</a></div></footer>')


def lines(t):
    """Ko'p qatorli matn: har qator <br> bilan."""
    return '<br>'.join(E(x) for x in str(t or '').split('\n'))
