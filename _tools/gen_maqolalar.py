#!/usr/bin/env python3
"""MAQOLALAR generatori (talaba.me).

Eng oson yo'l: https://talaba.me/admin -> "Maqolalar" -> "Yangi". Saqlaganingizda GitHub Action
shu skriptni o'zi ishga tushiradi. Qo'lda: _maqolalar/<slug>.md yozib, python3 _tools/gen_maqolalar.py .

Natija (hammasi statik, GitHub Pages build'siz ko'rsatadi):
  maqolalar/<slug>/index.html   -> https://talaba.me/maqolalar/<slug>/  (OG/Twitter preview bilan)
  maqolalar/index.html          -> barcha maqolalar ro'yxati
  maqolalar/maqolalar.json      -> metama'lumot (kelajakdagi admin panel uchun)
  maqolalar/rss.xml             -> RSS
  index.html                    -> "MAQOLALAR:START/END" orasidagi teaser (oxirgi 3 ta)
  img/maqolalar/<slug>/og.jpg   -> Telegram/WhatsApp preview rasmi (1200x630, muqovadan)

Faqat Python 3 kerak. Pillow bo'lsa, og.jpg yasaladi va katta JPG/PNG'lar WebP'ga o'giriladi.
Fayl nomi "_" bilan boshlansa (masalan _shablon.md) yoki "qoralama: ha" bo'lsa, saytga chiqmaydi.
Yozish qo'llanmasi: MAQOLA-YOZISH.md
"""
import os, re, sys, json, html, datetime, urllib.parse

try:
    from PIL import Image
except ImportError:
    Image = None

SITE_URL = 'https://talaba.me'
HERE = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1:
    SITE = os.path.abspath(sys.argv[1])
elif os.path.exists(os.path.join(os.getcwd(), 'index.html')) and os.path.isdir(os.path.join(os.getcwd(), '_maqolalar')):
    SITE = os.getcwd()
else:
    SITE = os.path.join(os.path.dirname(HERE), 'talaba-site')
SRC = os.path.join(SITE, '_maqolalar')
OUT = os.path.join(SITE, 'maqolalar')
IMG = os.path.join(SITE, 'img', 'maqolalar')
E = lambda s: html.escape(str(s), quote=True).replace('&#x27;', "'")

def load_bolimlar():
    """_data/bolimlar.json: maqola bo'limlari (slug, nomi, tavsif, rang)."""
    p = os.path.join(SITE, '_data', 'bolimlar.json')
    try:
        return {b['slug']: b for b in json.load(open(p, encoding='utf-8')).get('bolimlar', [])}
    except Exception:
        return {}
BOLIM = load_bolimlar()

def bolim_badge(a, p, link=True):
    b = a.get('bolim')
    if not b:
        return ''
    if link:
        return f'<a class="a-bolim b-{E(b.get("rang","sg"))}" href="{p}maqolalar/bolim/{b["slug"]}/">{E(b["nomi"])}</a>'
    return f'<span class="a-bolim b-{E(b.get("rang","sg"))}">{E(b["nomi"])}</span>'

OYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
def sana_uz(d): return f"{d.day}-{OYLAR[d.month-1]}, {d.year}"

def slugify(s):
    s = s.lower().replace("'", '').replace('ʻ', '').replace('ʼ', '').replace('‘', '').replace('’', '')
    s = re.sub(r'[^0-9a-zЀ-ӿ가-힣]+', '-', s).strip('-')
    return s or 'bolim'

# ---------------------------------------------------------------- front matter
def parse_front(text):
    """YAML front matter. PyYAML bo'lsa (GitHub Action'da bor) to'liq YAML o'qiladi: admin panel yozadigan
    ko'p qatorli ro'yxatlar ham. Bo'lmasa oddiy 'kalit: qiymat' o'quvchi ishlaydi."""
    text = text.lstrip('\ufeff')
    if text.startswith('---'):
        end = text.find('\n---', 3)
        if end != -1:
            try:
                import yaml
                meta = yaml.safe_load(text[3:end]) or {}
                if isinstance(meta, dict):
                    meta = {str(k).strip().lower(): ('' if v is None else v) for k, v in meta.items()}
                    for k, v in list(meta.items()):
                        if isinstance(v, (datetime.date, datetime.datetime)):
                            meta[k] = v.isoformat()[:10]
                        elif isinstance(v, bool):
                            meta[k] = 'true' if v else ''
                    return meta, text[end + 4:].lstrip('\n')
            except ImportError:
                pass
            except Exception as e:  # qo'lda yozilgan, YAML'ga to'liq mos bo'lmagan tepa qism
                print(f'  · YAML o\'qilmadi, oddiy usulda o\'qiyman ({str(e).splitlines()[0]})')
    meta = {}
    if text.startswith('---'):
        end = text.find('\n---', 3)
        if end != -1:
            for line in text[3:end].strip().splitlines():
                if ':' not in line or line.lstrip().startswith('#'):
                    continue
                k, v = line.split(':', 1)
                v = v.strip()
                if v.startswith('[') and v.endswith(']'):
                    v = [x.strip().strip('"\'') for x in v[1:-1].split(',') if x.strip()]
                elif len(v) >= 2 and v[0] == v[-1] and v[0] in '"\'':
                    v = v[1:-1]
                meta[k.strip().lower()] = v
            text = text[end + 4:].lstrip('\n')
    return meta, text

# ---------------------------------------------------------------- markdown
class Ctx:
    def __init__(self, slug, prefix):
        self.slug, self.prefix = slug, prefix   # prefix: maqola sahifasidan sayt ildiziga ("../../")
        self.toc, self.ids, self.mermaid, self.words = [], set(), False, 0

def img_path(ctx, src):
    """'rasm.webp' -> img/maqolalar/<slug>/rasm.webp ; 'img/..' -> sayt ildizidan ; http -> o'zi."""
    if re.match(r'^(https?:)?//', src) or src.startswith('data:'):
        return src, None
    rel = src.lstrip('/') if ('/' in src) else f'img/maqolalar/{ctx.slug}/{src}'
    rel = optimize(rel)
    return ctx.prefix + rel, rel

def optimize(rel):
    """Katta JPG/PNG yonida WebP yasaydi (Pillow bo'lsa) va WebP yo'lini qaytaradi."""
    p = os.path.join(SITE, rel)
    if not Image or not os.path.exists(p) or not re.search(r'\.(jpe?g|png)$', rel, re.I):
        return rel
    if os.path.getsize(p) < 250_000:
        return rel
    w = re.sub(r'\.(jpe?g|png)$', '.webp', rel, flags=re.I)
    wp = os.path.join(SITE, w)
    if not os.path.exists(wp) or os.path.getmtime(wp) < os.path.getmtime(p):
        im = Image.open(p)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if im.width > 1800:
            im = im.resize((1800, round(im.height * 1800 / im.width)), Image.LANCZOS)
        im.save(wp, 'WEBP', quality=82, method=6)
    return w

def img_size(rel):
    if not rel:
        return ''
    p = os.path.join(SITE, rel)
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

INLINE_IMG = re.compile(r'!\[([^\]]*)\]\(\s*([^\s)]+)(?:\s+"([^"]*)")?\s*\)')

def inline(ctx, s):
    codes = []
    def keep_code(m):
        codes.append(f'<code>{E(m.group(1))}</code>'); return f'\x00{len(codes)-1}\x00'
    s = re.sub(r'`([^`]+)`', keep_code, s)
    imgs = []
    def keep_img(m):
        url, rel = img_path(ctx, m.group(2))
        imgs.append(f'<img src="{E(url)}" alt="{E(m.group(1))}"{img_size(rel)} loading="lazy" decoding="async">')
        return f'\x01{len(imgs)-1}\x01'
    s = INLINE_IMG.sub(keep_img, s)
    s = E(s).replace('&#x27;', "'")
    def link(m):
        t, u = m.group(1), html.unescape(m.group(2))
        ext = re.match(r'^https?://', u) and not u.startswith(SITE_URL)
        attr = ' target="_blank" rel="noopener"' if ext else ''
        return f'<a href="{E(u)}"{attr}>{t}</a>'
    s = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, s)
    s = re.sub(r'(?<![\w"=/>])(https?://[^\s<]+[^\s<.,;:!?)])', r'<a href="\1" target="_blank" rel="noopener">\1</a>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<![\w*])\*(?![\s*])(.+?)(?<![\s*])\*(?!\*)', r'<em>\1</em>', s)  # *Kitob*dan kabi qo'shimchalar ham ishlaydi
    s = re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    s = re.sub(r'~~(.+?)~~', r'<s>\1</s>', s)
    s = re.sub(r'\x01(\d+)\x01', lambda m: imgs[int(m.group(1))], s)
    s = re.sub(r'\x00(\d+)\x00', lambda m: codes[int(m.group(1))], s)
    return s

CALLOUTS = {'eslatma': ('Eslatma', 'c-tq'), 'maslahat': ('Maslahat', 'c-sg'), 'muhim': ('Muhim', 'c-ap'), 'misol': ('Misol', 'c-lz')}

def figure(ctx, line):
    items = INLINE_IMG.findall(line)
    parts, caps = [], []
    for alt, src, cap in items:
        url, rel = img_path(ctx, src)
        parts.append(f'<img src="{E(url)}" alt="{E(alt)}"{img_size(rel)} loading="lazy" decoding="async">')
        if cap:
            caps.append(inline(ctx, cap))
    cls = 'fig' + (f' g{min(len(items), 3)}' if len(items) > 1 else '')
    cap = f'<figcaption>{" · ".join(caps)}</figcaption>' if caps else ''
    return f'<figure class="{cls}">{"".join(parts)}{cap}</figure>'

def md(ctx, text):
    lines = text.replace('\r\n', '\n').split('\n')
    out, i, para = [], 0, []
    def flush():
        if para:
            t = ' '.join(x.strip() for x in para)
            ctx.words += len(t.split())
            out.append(f'<p>{inline(ctx, t)}</p>')
            para.clear()
    while i < len(lines):
        ln = lines[i]; st = ln.strip()
        if not st:
            flush(); i += 1; continue
        m = re.match(r'^(```|~~~)\s*([\w-]*)', st)
        if m:                                           # kod yoki mermaid chizma
            flush(); fence, lang = m.group(1), m.group(2).lower(); buf = []; i += 1
            while i < len(lines) and not lines[i].strip().startswith(fence):
                buf.append(lines[i]); i += 1
            i += 1; body = '\n'.join(buf)
            if lang == 'mermaid':
                ctx.mermaid = True
                out.append(f'<figure class="fig chart"><pre class="mermaid">{E(body)}</pre></figure>')
            else:
                out.append(f'<pre class="code"><code{f" data-lang={chr(34)}{E(lang)}{chr(34)}" if lang else ""}>{E(body)}</code></pre>')
            continue
        m = re.match(r'^(#{1,4})\s+(.*?)\s*#*$', st)
        if m:                                           # sarlavha (# va ## -> h2, ### -> h3)
            flush(); lvl = max(2, len(m.group(1))); lvl = min(lvl, 4)
            txt = m.group(2); hid = slugify(re.sub(r'[*`_\[\]]', '', txt)); base, n = hid, 2
            while hid in ctx.ids:
                hid = f'{base}-{n}'; n += 1
            ctx.ids.add(hid); ctx.words += len(txt.split())
            if lvl == 2:
                ctx.toc.append((hid, re.sub(r'<[^>]+>', '', inline(ctx, txt))))
            out.append(f'<h{lvl} id="{hid}">{inline(ctx, txt)}</h{lvl}>'); i += 1; continue
        if re.match(r'^(-{3,}|\*{3,}|_{3,})$', st):
            flush(); out.append('<hr>'); i += 1; continue
        m = re.match(r'^@youtube\(\s*([\w-]{6,})\s*(?:,\s*"?([^")]*)"?)?\)$', st)
        if m:                                           # YouTube dars (bosilganda yuklanadi)
            flush(); vid, cap = m.group(1), m.group(2) or 'YouTube video'
            out.append(f'<figure class="fig yt"><a class="yt-play" href="https://www.youtube.com/watch?v={vid}" data-yt="{vid}" target="_blank" rel="noopener">'
                       f'<img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="{E(cap)}" width="480" height="360" loading="lazy">'
                       f'<span class="yt-btn" aria-hidden="true"></span><span class="sr">Videoni ko\'rish: {E(cap)}</span></a>'
                       f'<figcaption>{inline(ctx, cap)}</figcaption></figure>')
            i += 1; continue
        if re.fullmatch(r'(\s*' + INLINE_IMG.pattern + r'\s*)+', st):
            flush(); out.append(figure(ctx, st)); i += 1; continue
        if st.startswith('>'):                          # iqtibos yoki callout
            flush(); buf = []
            while i < len(lines) and lines[i].strip().startswith('>'):
                buf.append(re.sub(r'^\s*>\s?', '', lines[i])); i += 1
            m = re.match(r'^\[!(\w+)\]\s*(.*)$', buf[0].strip())
            if m and m.group(1).lower() in CALLOUTS:
                title, cls = CALLOUTS[m.group(1).lower()]
                title = m.group(2).strip() or title
                inner = md(ctx, '\n'.join(buf[1:]))
                out.append(f'<aside class="callout {cls}"><span class="c-t">{inline(ctx, title)}</span>{inner}</aside>')
            else:
                out.append(f'<blockquote>{md(ctx, chr(10).join(buf))}</blockquote>')
            continue
        if st.startswith('|') and i + 1 < len(lines) and re.match(r'^\|?\s*:?-{2,}', lines[i+1].strip()):
            flush()                                     # jadval
            row = lambda r: [c.strip() for c in r.strip().strip('|').split('|')]
            head = row(st); i += 2; body = []
            while i < len(lines) and lines[i].strip().startswith('|'):
                body.append(row(lines[i])); i += 1
            th = ''.join(f'<th>{inline(ctx, c)}</th>' for c in head)
            tb = ''.join('<tr>' + ''.join(f'<td>{inline(ctx, c)}</td>' for c in r) + '</tr>' for r in body)
            out.append(f'<div class="tbl"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>')
            continue
        m = re.match(r'^([-*+]|\d+[.)])\s+', st)
        if m:                                           # ro'yxat
            flush(); ordered = m.group(1)[0].isdigit(); items = []
            while i < len(lines):
                s2 = lines[i].strip()
                mm = re.match(r'^([-*+]|\d+[.)])\s+(.*)$', s2)
                if mm and (mm.group(1)[0].isdigit()) == ordered:
                    items.append(mm.group(2)); i += 1
                elif s2 and items and lines[i].startswith(('  ', '\t')):
                    items[-1] += ' ' + s2; i += 1
                else:
                    break
            ctx.words += sum(len(x.split()) for x in items)
            tag = 'ol' if ordered else 'ul'
            out.append(f'<{tag}>' + ''.join(f'<li>{inline(ctx, x)}</li>' for x in items) + f'</{tag}>')
            continue
        if st.startswith('<'):                          # xom HTML (masalan <svg> chizma) o'zgarishsiz
            flush(); buf = []
            while i < len(lines) and lines[i].strip():
                buf.append(lines[i]); i += 1
            out.append('\n'.join(buf)); continue
        para.append(ln); i += 1
    flush()
    return '\n'.join(out)

# ---------------------------------------------------------------- og rasm
def make_og(slug, cover_rel):
    """Muqovadan 1200x630 JPG (Telegram, WhatsApp, Facebook barchasi o'qiydi)."""
    if not Image or not cover_rel:
        return None
    src = os.path.join(SITE, cover_rel)
    if not os.path.exists(src):
        print(f'  ! muqova topilmadi: {cover_rel}'); return None
    rel = f'img/maqolalar/{slug}/og.jpg'; dst = os.path.join(SITE, rel)
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
        return rel
    im = Image.open(src).convert('RGB'); W, H = 1200, 630
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    im.crop((l, t, l + W, t + H)).save(dst, 'JPEG', quality=86, optimize=True, progressive=True)
    return rel

# ---------------------------------------------------------------- shablonlar
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mulish:wght@400;600;700;800&family=Nanum+Pen+Script&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap">'
LOGO = '<svg aria-hidden="true" viewBox="-14 -12 128 128"><defs><linearGradient id="bori-oltin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6440"/><stop offset=".4" stop-color="#f1e4cf"/><stop offset=".65" stop-color="#d8bf9c"/><stop offset="1" stop-color="#6f4b2c"/></linearGradient></defs><rect x="-14" y="-12" width="128" height="128" rx="22" fill="#021a44"/><rect x="-8" y="-6" width="116" height="116" rx="17" fill="none" stroke="url(#bori-oltin)" stroke-width="2"/><path fill="url(#bori-oltin)" fill-rule="evenodd" d="M50 31 L40 26 L27 3 L19 32 L6 42 L12 49 L3 58 L15 62 L11 71 L27 74 L37 84 L42 93 L50 98 L58 93 L63 84 L73 74 L89 71 L85 62 L97 58 L88 49 L94 42 L81 32 L73 3 L60 26 Z M27.5 12 L36 26 L24 30 Z M76 30 L64 26 L72.5 12 Z M26 43 L44 51 L31 52 Z M69 52 L56 51 L74 43 Z M17 56 L27 60 L20 64 Z M80 64 L73 60 L83 56 Z M30 70 L38 76 L36 80 Z M64 80 L62 76 L70 70 Z M50 35 L53.5 43 L50 51 L46.5 43 Z M44 86 L56 86 L50 94 Z M45.5 57 L47.5 57 L48.8 81 L47 81 Z M53 81 L51.2 81 L52.5 57 L54.5 57 Z"/></svg>'

def header(p):
    return f'''<header class="top solid" id="top"><div class="wrap">
<a class="brand" href="{p}index.html">{LOGO}Doniyorbek Turobov</a>
<nav class="nav" aria-label="Menyu"><a href="{p}index.html">Bosh sahifa</a><a href="{p}maqolalar/index.html">Maqolalar</a><a href="{p}klub/">Start-up club</a><a href="{p}toollar/">Toollar</a><a href="{p}index.html#loyihalar">Loyihalar</a><a href="{p}tarix.html">Tarix</a></nav>
<a class="btn" href="https://t.me/Longterm_pr_CEO">Telegram'da yozish</a>
<button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="sheet">Menyu</button></div></header>
<nav class="sheet" id="sheet" aria-label="Mobil menyu"><a href="{p}index.html">Bosh sahifa</a><a href="{p}maqolalar/index.html">Maqolalar</a><a href="{p}klub/">Start-up club</a><a href="{p}toollar/">Toollar</a><a href="{p}index.html#loyihalar">Loyihalar</a><a href="{p}tarix.html">Tarix</a><a class="btn" href="https://t.me/Longterm_pr_CEO">Telegram'da yozish</a></nav>'''

FOOT = '''<footer class="p-foot"><div class="wrap" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px"><span>© {y} Doniyorbek Turobov · talaba.me</span><span style="display:flex;gap:18px;flex-wrap:wrap"><a class="link" href="{p}maqolalar/rss.xml">RSS</a><a class="link" href="https://t.me/koreantopik2preparition">Telegram kanal</a><a class="link" href="https://t.me/Longterm_pr_CEO">@Longterm_pr_CEO</a></span></div></footer>'''

ICON = {
 'telegram': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 4.2 2.9 11.3c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5ZM9.6 14.4l8.6-7.8c.4-.3-.1-.5-.6-.2l-10.6 6.7"/></svg>',
 'whatsapp': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
 'x': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/></svg>',
 'facebook': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.7h2.6l.4-3h-3V8.4c0-.9.3-1.5 1.5-1.5h1.6V4.2a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"/></svg>',
 'linkedin': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.9 8.9H3.6V20h3.3V8.9ZM5.2 3.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.6c0-3-.6-5-4-5a3.5 3.5 0 0 0-3.2 1.7V8.9H10V20h3.3v-5.5c0-1.5.3-2.9 2.1-2.9s1.8 1.7 1.8 3V20h3.3l-.1-6.4Z"/></svg>',
 'link': '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
 'share': '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
}

def share_bar(url, title, where):
    u = urllib.parse.quote(url, safe=''); t = urllib.parse.quote(title, safe='')
    links = [
        ('telegram', 'Telegram', f'https://t.me/share/url?url={u}&text={t}'),
        ('whatsapp', 'WhatsApp', f'https://wa.me/?text={t}%20{u}'),
        ('x', 'X', f'https://twitter.com/intent/tweet?url={u}&text={t}'),
        ('facebook', 'Facebook', f'https://www.facebook.com/sharer/sharer.php?u={u}'),
        ('linkedin', 'LinkedIn', f'https://www.linkedin.com/sharing/share-offsite/?url={u}'),
    ]
    a = ''.join(f'<a class="sh sh-{k}" href="{E(h)}" target="_blank" rel="noopener" title="{n} orqali ulashish">{ICON[k]}<span>{n}</span></a>' for k, n, h in links)
    return (f'<div class="share {where}" data-url="{E(url)}" data-title="{E(title)}">'
            f'<span class="share-l">Ulashish</span>'
            f'<button class="sh sh-native" type="button" hidden>{ICON["share"]}<span>Ulashish</span></button>{a}'
            f'<button class="sh sh-copy" type="button" title="Havolani nusxalash">{ICON["link"]}<span>Havolani nusxalash</span></button></div>')

def card(a, p, big=False):
    cover = (f'<div class="a-pic"><img src="{p}{E(a["muqova"])}" alt="{E(a["muqova_alt"])}"{img_size(a["muqova"])} loading="lazy" decoding="async"></div>'
             if a['muqova'] else f'<div class="a-pic a-none"><span class="hand">{E(a["teglar"][0] if a["teglar"] else "maqola")}</span></div>')
    tags = bolim_badge(a, p, link=False) + ''.join(f'<span>{E(t)}</span>' for t in a['teglar'][:1 if a.get('bolim') else 3])
    filt = ([a['bolim']['nomi']] if a.get('bolim') else []) + a['teglar']
    return (f'<a class="a-card{" a-big" if big else ""} rv" href="{p}maqolalar/{a["slug"]}/" data-tags="{E("|".join(filt))}">{cover}'
            f'<div class="a-txt"><div class="a-tags">{tags}</div><h3>{E(a["sarlavha"])}</h3><p>{E(a["tavsif"])}</p>'
            f'<span class="a-meta">{a["sana_uz"]} · {a["daqiqa"]} daqiqa o\'qish</span></div></a>')

def article_page(a, prev, nxt):
    p = '../../'; url = f'{SITE_URL}/maqolalar/{a["slug"]}/'
    og = f'{SITE_URL}/{a["og"]}' if a['og'] else f'{SITE_URL}/img/og.jpg'
    title_full = f'{a["sarlavha"]} · talaba.me'
    toc = ''
    if len(a['toc']) >= 3:
        toc = '<aside class="toc" aria-label="Mundarija"><span class="label">Mundarija</span><ol>' + ''.join(
            f'<li><a href="#{h}">{t}</a></li>' for h, t in a['toc']) + '</ol></aside>'
    cover = ''
    if a['muqova']:
        cover = f'<figure class="a-cover"><img src="{p}{E(a["muqova"])}" alt="{E(a["muqova_alt"])}"{img_size(a["muqova"])} fetchpriority="high"></figure>'
    tags = bolim_badge(a, p) + ''.join(f'<a href="{p}maqolalar/index.html#{E(slugify(t))}">{E(t)}</a>' for t in a['teglar'])
    pn = ''
    if prev or nxt:
        pn = '<nav class="a-pn" aria-label="Boshqa maqolalar">' + \
             (f'<a href="../{prev["slug"]}/"><span class="label">← Oldingi</span>{E(prev["sarlavha"])}</a>' if prev else '<span></span>') + \
             (f'<a class="r" href="../{nxt["slug"]}/"><span class="label">Keyingi →</span>{E(nxt["sarlavha"])}</a>' if nxt else '') + '</nav>'
    ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": a['sarlavha'], "description": a['tavsif'],
          "image": og, "datePublished": a['sana'].isoformat(), "dateModified": a['yangilangan'].isoformat(), "inLanguage": "uz",
          "mainEntityOfPage": url, "author": {"@type": "Person", "name": "Doniyorbek Turobov", "url": SITE_URL + '/'},
          "publisher": {"@type": "Person", "name": "Doniyorbek Turobov"}, "keywords": ', '.join(a['teglar'])}
    if a.get('bolim'):
        ld["articleSection"] = a['bolim']['nomi']
    mermaid = '<script type="module" src="../../assets/maqola-chizma.js"></script>' if a['mermaid'] else ''
    return f'''<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title_full)}</title>
<meta name="description" content="{E(a["tavsif"])}">
<meta name="author" content="Doniyorbek Turobov">
<link rel="canonical" href="{url}">
<link rel="icon" href="{p}img/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="talaba.me maqolalar" href="{SITE_URL}/maqolalar/rss.xml">
<meta property="og:type" content="article">
<meta property="og:site_name" content="talaba.me">
<meta property="og:locale" content="uz_UZ">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{E(a["sarlavha"])}">
<meta property="og:description" content="{E(a["tavsif"])}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{E(a["muqova_alt"] or a["sarlavha"])}">
<meta property="article:published_time" content="{a["sana"].isoformat()}">
<meta property="article:modified_time" content="{a["yangilangan"].isoformat()}">
<meta property="article:author" content="Doniyorbek Turobov">
{f'<meta property="article:section" content="{E(a["bolim"]["nomi"])}">' if a.get("bolim") else ""}{"".join(f'<meta property="article:tag" content="{E(t)}">' for t in a["teglar"])}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(a["sarlavha"])}">
<meta name="twitter:description" content="{E(a["tavsif"])}">
<meta name="twitter:image" content="{og}">
<meta name="theme-color" content="#fbfaf6">
{FONTS}
<link rel="stylesheet" href="{p}assets/style.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body class="page-top maqola">
<div class="read-bar" aria-hidden="true"><i id="readBar"></i></div>
{header(p)}
<main>
<article class="wrap a-wrap">
<header class="a-head">
<p class="crumbs"><a href="../index.html">← Barcha maqolalar</a></p>
<div class="a-tags">{tags}</div>
<h1>{E(a["sarlavha"])}</h1>
<p class="lead">{E(a["tavsif"])}</p>
<p class="a-by"><span class="av">{LOGO}</span><span><b>Doniyorbek Turobov</b><br><time datetime="{a["sana"].isoformat()}">{a["sana_uz"]}</time> · {a["daqiqa"]} daqiqa o'qish</span></p>
{share_bar(url, a["sarlavha"], "s-top")}
</header>
{cover}
<div class="a-grid{" has-toc" if toc else ""}">
{toc}
<div class="prose">
{a["html"]}
</div>
</div>
<footer class="a-end">
{share_bar(url, a["sarlavha"], "s-end")}
<div class="a-author"><span class="av">{LOGO}</span><div><b>Doniyorbek Turobov</b><p>Sejong universiteti Computer Engineering talabasi, koreys tili o'qituvchisi (TOPIK 5), OPUS Korean School muallifi. Yangi maqolalar avval Telegram kanalda chiqadi.</p>
<div class="cta-row" style="justify-content:flex-start;margin-top:14px"><a class="btn" href="https://t.me/koreantopik2preparition">Kanalga obuna bo'lish</a><a class="btn ghost" href="https://t.me/Longterm_pr_CEO">Savol yozish</a></div></div></div>
{pn}
</footer>
</article>
</main>
{FOOT.format(y=datetime.date.today().year, p=p)}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="{p}assets/main.js"></script>
<script src="{p}assets/maqola.js"></script>
{mermaid}
</body>
</html>
'''

def index_page(arts):
    p = '../'
    used = [b for b in BOLIM.values() if any(a.get('bolim') is b for a in arts)]
    names = {b['nomi'] for b in used}
    # bo'limlar bo'lsa, filtrda faqat ular turadi (teglar maqola ichida ko'rinadi)
    tags = [] if used else sorted({t for a in arts for t in a['teglar']}, key=str.lower)
    chips = '<button class="chip on" type="button" data-tag="">Hammasi</button>' + ''.join(
        f'<button class="chip chip-b b-{E(b.get("rang","sg"))}" type="button" data-tag="{E(b["nomi"])}" id="{E(b["slug"])}">{E(b["nomi"])}</button>' for b in used) + ''.join(
        f'<button class="chip" type="button" data-tag="{E(t)}" id="{E(slugify(t))}">{E(t)}</button>' for t in tags)
    shelves = ''
    if len(used) > 1:
        shelves = '<div class="a-shelves">' + ''.join(
            f'<a class="shelf b-{E(b.get("rang","sg"))} rv" href="{p}maqolalar/bolim/{b["slug"]}/"><b>{E(b["nomi"])}</b><span>{E(b.get("tavsif",""))}</span>'
            f'<i>{sum(1 for a in arts if a.get("bolim") is b)} ta maqola →</i></a>' for b in used) + '</div>'

    cards = ''.join(card(a, p, big=(i == 0)) for i, a in enumerate(arts)) or '<p class="lead">Birinchi maqola tez orada.</p>'
    return f'''<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Maqolalar · Doniyorbek Turobov · talaba.me</title>
<meta name="description" content="Koreyada o'qish, TOPIK, koreys tili, dasturlash va loyihalar haqida rasm va chizmalar bilan yozilgan maqolalar.">
<link rel="canonical" href="{SITE_URL}/maqolalar/">
<link rel="icon" href="{p}img/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="talaba.me maqolalar" href="{SITE_URL}/maqolalar/rss.xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="talaba.me">
<meta property="og:url" content="{SITE_URL}/maqolalar/">
<meta property="og:title" content="Maqolalar · talaba.me">
<meta property="og:description" content="Koreya, TOPIK, kod va loyihalar haqida daftardan sahifalar.">
<meta property="og:image" content="{SITE_URL}/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fbfaf6">
{FONTS}
<link rel="stylesheet" href="{p}assets/style.css">
</head>
<body class="page-top maqola">
{header(p)}
<main>
<section class="wrap p-hero a-index-head">
<p class="crumbs"><a href="{p}index.html">← Bosh sahifa</a></p>
<span class="label">Maqolalar</span>
<h1>Daftarimdan sahifalar.</h1>
<p class="lead">Koreyada o'qish, TOPIK, koreys tili, kod va loyihalar haqida. Har birini rasm va chizmalar bilan tushuntiraman, yoqqanini do'stingizga ulashing.</p>
<span class="hand a-note">yangilari avval Telegram kanalda ✎</span>
</section>
<section class="band grid-paper torn a-list-band" style="--tc:var(--paper)">
<div class="wrap">
<div class="chips" role="group" aria-label="Mavzu bo'yicha saralash">{chips}</div>
<div class="a-list" id="aList">{cards}</div>
</div>
</section>
{f'<section class="band"><div class="wrap"><span class="label">Bo&#39;limlar</span><h2 class="claim">Mavzu bo&#39;yicha o&#39;qing.</h2>{shelves}</div></section>' if shelves else ''}
</main>
{FOOT.format(y=datetime.date.today().year, p=p)}
<script src="{p}assets/main.js"></script>
<script src="{p}assets/maqola.js"></script>
</body>
</html>
'''

def bolim_page(b, arts):
    p = '../../../'; url = f'{SITE_URL}/maqolalar/bolim/{b["slug"]}/'
    og = next((f'{SITE_URL}/{a["og"]}' for a in arts if a['og']), f'{SITE_URL}/img/og.jpg')
    cards = ''.join(card(a, p, big=(i == 0 and len(arts) > 1)) for i, a in enumerate(arts))
    return f'''<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(b["nomi"])} · Maqolalar · talaba.me</title>
<meta name="description" content="{E(b.get("tavsif",""))}">
<link rel="canonical" href="{url}">
<link rel="icon" href="{p}img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="talaba.me">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{E(b["nomi"])} · talaba.me maqolalari">
<meta property="og:description" content="{E(b.get("tavsif",""))}">
<meta property="og:image" content="{og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fbfaf6">
{FONTS}
<link rel="stylesheet" href="{p}assets/style.css">
</head>
<body class="page-top maqola">
{header(p)}
<main>
<section class="wrap p-hero a-index-head">
<p class="crumbs"><a href="{p}maqolalar/index.html">← Barcha maqolalar</a></p>
<span class="label">Bo'lim</span>
<h1>{E(b["nomi"])}</h1>
<p class="lead">{E(b.get("tavsif",""))}</p>
</section>
<section class="band grid-paper torn a-list-band" style="--tc:var(--paper)">
<div class="wrap"><div class="a-list" id="aList">{cards}</div></div>
</section>
</main>
{FOOT.format(y=datetime.date.today().year, p=p)}
<script src="{p}assets/main.js"></script>
<script src="{p}assets/maqola.js"></script>
</body>
</html>
'''

def teaser(arts):
    if not arts:
        return '<!-- MAQOLALAR:START (gen_maqolalar.py yozadi) -->\n<!-- MAQOLALAR:END -->'
    cards = ''.join(card(a, '') for a in arts[:3])
    return f'''<!-- MAQOLALAR:START (gen_maqolalar.py yozadi) -->
<section class="band a-teaser" id="maqolalar" aria-labelledby="maqolalar-h">
  <div class="wrap">
    <div class="rv a-teaser-head"><div><span class="label">Maqolalar</span>
      <h2 class="claim" id="maqolalar-h">Daftarimdan sahifalar.</h2>
      <p class="lead">Koreya, TOPIK, kod va loyihalar haqida rasm va chizmalar bilan yozaman.</p></div>
      <a class="btn ghost" href="maqolalar/index.html">Barcha maqolalar →</a></div>
    <div class="a-list a-three">{cards}</div>
  </div>
</section>
<!-- MAQOLALAR:END -->'''

def rss(arts):
    items = ''.join(f'''<item><title>{E(a["sarlavha"])}</title><link>{SITE_URL}/maqolalar/{a["slug"]}/</link><guid>{SITE_URL}/maqolalar/{a["slug"]}/</guid><pubDate>{datetime.datetime.combine(a["sana"], datetime.time(9)).strftime("%a, %d %b %Y %H:%M:%S +0900")}</pubDate><description>{E(a["tavsif"])}</description>{"".join(f"<category>{E(t)}</category>" for t in a["teglar"])}</item>''' for a in arts[:30])
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>talaba.me · Maqolalar</title><link>{SITE_URL}/maqolalar/</link><description>Doniyorbek Turobov maqolalari</description><language>uz</language>{items}</channel></rss>\n'

# ---------------------------------------------------------------- asosiy
def parse_date(v, fallback):
    try:
        return datetime.date.fromisoformat(str(v).strip())
    except Exception:
        return fallback

def main():
    if not os.path.isdir(SRC):
        sys.exit(f'Topilmadi: {SRC}')
    os.makedirs(OUT, exist_ok=True); os.makedirs(IMG, exist_ok=True)
    arts = []
    for fn in sorted(os.listdir(SRC)):
        if not fn.endswith('.md') or fn.startswith(('_', '.')):
            continue
        path = os.path.join(SRC, fn)
        meta, body = parse_front(open(path, encoding='utf-8').read())
        if str(meta.get('qoralama', '')).lower() in ('ha', 'true', 'yes', '1'):
            print(f'  · qoralama, o\'tkazildi: {fn}'); continue
        slug = slugify(meta.get('manzil') or meta.get('slug') or fn[:-3])
        os.makedirs(os.path.join(IMG, slug), exist_ok=True)
        ctx = Ctx(slug, '../../')
        mtime = datetime.date.fromtimestamp(os.path.getmtime(path))
        a = dict(slug=slug, sarlavha=meta.get('sarlavha') or slug, tavsif=meta.get('tavsif', ''),
                 sana=parse_date(meta.get('sana'), mtime), muqova_alt=meta.get('muqova_alt', ''))
        a['yangilangan'] = parse_date(meta.get('yangilangan'), a['sana'])
        t = meta.get('teglar', [])
        a['teglar'] = t if isinstance(t, list) else [x.strip() for x in str(t).split(',') if x.strip()]
        bs = slugify(str(meta.get('bolim', '') or ''))
        a['bolim'] = BOLIM.get(bs) or next((b for b in BOLIM.values() if slugify(b['nomi']) == bs), None)
        if bs and not a['bolim']:
            print(f'  ! noma\'lum bo\'lim "{meta.get("bolim")}" ({fn}) — _data/bolimlar.json ga qo\'shing')
        cov = meta.get('muqova', '')
        if cov and '/' not in cov:
            cov = f'img/maqolalar/{slug}/{cov}'
        a['muqova'] = optimize(cov.lstrip('/')) if cov else ''
        a['html'] = md(ctx, body)
        a['toc'], a['mermaid'] = ctx.toc, ctx.mermaid
        a['daqiqa'] = max(1, round(ctx.words / 180))
        a['sana_uz'] = sana_uz(a['sana'])
        a['og'] = make_og(slug, a['muqova'])
        arts.append(a)
    arts.sort(key=lambda a: a['sana'], reverse=True)
    # eski (o'chirilgan) maqola papkalarini tozalamaymiz: havola buzilmasin. Kerak bo'lsa qo'lda o'chiring.
    for i, a in enumerate(arts):
        nxt = arts[i - 1] if i > 0 else None          # yangiroq
        prev = arts[i + 1] if i + 1 < len(arts) else None  # eskiroq
        d = os.path.join(OUT, a['slug']); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(article_page(a, prev, nxt))
        print(f'  ✓ maqolalar/{a["slug"]}/  ({a["daqiqa"]} daq, og: {a["og"] or "standart"})')
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(index_page(arts))
    for b in BOLIM.values():
        sub = [a for a in arts if a.get('bolim') is b]
        if not sub:
            continue
        d = os.path.join(OUT, 'bolim', b['slug']); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(bolim_page(b, sub))
        print(f'  ✓ maqolalar/bolim/{b["slug"]}/  ({len(sub)} ta)')
    feed = [{k: (v.isoformat() if isinstance(v, datetime.date) else v) for k, v in a.items() if k not in ('html', 'toc', 'mermaid', 'bolim')} | {'bolim': a['bolim']['slug'] if a.get('bolim') else ''}
            | {'url': f'{SITE_URL}/maqolalar/{a["slug"]}/'} for a in arts]
    json.dump(feed, open(os.path.join(OUT, 'maqolalar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(os.path.join(OUT, 'rss.xml'), 'w', encoding='utf-8').write(rss(arts))
    idx = os.path.join(SITE, 'index.html'); h = open(idx, encoding='utf-8').read()
    new = teaser(arts)
    if '<!-- MAQOLALAR:START' in h:
        h = re.sub(r'<!-- MAQOLALAR:START.*?<!-- MAQOLALAR:END -->', lambda m: new, h, flags=re.S)
    else:
        h = h.replace('<section class="band" id="savollar">', new + '\n\n<section class="band" id="savollar">', 1)
    open(idx, 'w', encoding='utf-8').write(h)
    print(f'Tayyor: {len(arts)} ta maqola. index.html teaser yangilandi.')

if __name__ == '__main__':
    main()
