#!/usr/bin/env python3
"""Butun saytni qayta yasaydi. GitHub Action har push'da shuni ishga tushiradi, siz hech narsa qilmaysiz.

Tartib:
  1. gen_sayt.py      -> index.html, loyihalar/*.html, darslar/, _sahifalar -> /<nom>/
  2. gen_tarix.py     -> yangi Flow fayllarini siqadi, tarix.html, bosh sahifadagi MY HISTORY bloki
  3. gen_maqolalar.py -> maqolalar/, rss.xml, bosh sahifadagi MAQOLALAR bloki
  3b. gen_klub.py     -> klub/ (Start-up club: ochiq sahifa, a'zolar qismi, boshqaruv)
  3c. gen_toollar.py -> toollar/, toollar/topik-kalkulyator/ ; gen_qidiruv.py -> qidiruv.json (sayt qidiruvi)
  4. Telegram/kanal havolalarini _data/aloqa.json'dagi qiymatga almashtiradi, GoatCounter statistikasini qo'shadi
  4b. CSS/JS havolalariga ?v=<fayl izi> qo'shadi (kesh muammosi bo'lmasin)
  5. sitemap.xml
Qo'lda: python3 _tools/build.py .
"""
import os, re, sys, subprocess, json, datetime, glob

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(HERE)
sys.path.insert(0, HERE)


def _qisqa(t, n=158):
    """Meta tavsifni Google ko'rsatadigan uzunlikka (<=160) so'z chegarasida qisqartiradi."""
    if len(t) <= n:
        return t
    cut = t[:n].rsplit(' ', 1)[0].rstrip(' ,;:.-—')
    return cut + '…'


def _seo(t, rel):
    """Indekslanadigan sahifa uchun: lang, qisqa description, JSON-LD (WebPage + BreadcrumbList)."""
    t = re.sub(r'<html(?![^>]*\blang=)([^>]*)>', r'<html lang="uz"\1>', t, count=1)
    def fix(m):
        import html as H
        raw = H.unescape(m.group(2))
        if len(raw) <= 160:
            return m.group(0)
        return m.group(1) + H.escape(_qisqa(raw), quote=True) + m.group(3)
    t = re.sub(r'(<meta (?:name="description"|property="og:description") content=")([^"]*)(")', fix, t)
    if 'application/ld+json' in t or '</head>' not in t:
        return t
    import html as H
    tm = re.search(r'<title>(.*?)</title>', t, re.S)
    dm = re.search(r'<meta name="description" content="([^"]*)"', t)
    url = 'https://talaba.me/' + (rel[:-10] if rel.endswith('index.html') else rel)
    name = H.unescape(tm.group(1).strip()) if tm else 'talaba.me'
    crumbs = [{'@type': 'ListItem', 'position': 1, 'name': 'Bosh sahifa', 'item': 'https://talaba.me/'}]
    parts = [x for x in (rel[:-10] if rel.endswith('index.html') else rel).strip('/').split('/') if x]
    nomlar = {'maqolalar': 'Maqolalar', 'toollar': 'Toollar', 'klub': 'Start-up club', 'darslar': 'Darslar',
              'loyihalar': 'Loyihalar', 'bolim': 'Bo\'limlar', 'tarix.html': 'Tarix'}
    acc = 'https://talaba.me/'
    for i, x in enumerate(parts):
        acc += x + ('' if x.endswith('.html') else '/')
        last = i == len(parts) - 1
        if x == 'bolim' and not last:
            continue
        crumbs.append({'@type': 'ListItem', 'position': len(crumbs) + 1,
                       'name': name.split(' · ')[0].split(' — ')[0] if last else nomlar.get(x, x), 'item': acc})
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebPage', '@id': url + '#sahifa', 'url': url, 'name': name, 'inLanguage': 'uz',
         'description': H.unescape(dm.group(1)) if dm else '', 'isPartOf': {'@id': 'https://talaba.me/#sayt'},
         'author': {'@id': 'https://talaba.me/#men'}},
        {'@type': 'BreadcrumbList', 'itemListElement': crumbs}]}
    tag = '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace('</', '<\\/') + '</script>'
    return t.replace('</head>', tag + '\n</head>', 1)


def _versiya(t, _kesh={}):
    """assets/*.css|js havolalariga ?v=<fayl izi> qo'shadi: yangilanish telefonda ham darhol ko'rinadi (eski kesh qolmaydi)."""
    import hashlib
    def fix(m):
        rel = m.group(2)
        if rel not in _kesh:
            f = os.path.join(SITE, 'assets', rel)
            _kesh[rel] = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8] if os.path.isfile(f) else ''
        return m.group(1) + (f'?v={_kesh[rel]}' if _kesh[rel] else '') + '"'
    return re.sub(r'((?:href|src)="(?:\.\./)*/?assets/([\w./-]+\.(?:css|js)))(?:\?v=[0-9a-f]*)?"', fix, t)


def run(script):
    print(f'\n== {script}')
    subprocess.run([sys.executable, os.path.join(HERE, script), SITE], check=True, cwd=HERE)


def main():
    run('gen_sayt.py')
    run('gen_tarix.py')
    run('gen_maqolalar.py')
    run('gen_klub.py')
    run('gen_toollar.py')
    run('gen_qidiruv.py')

    from umumiy import DEFAULT_TG, DEFAULT_TG_NAME, DEFAULT_CHANNEL
    a = json.load(open(os.path.join(SITE, '_data', 'aloqa.json'), encoding='utf-8'))
    rep = [(DEFAULT_TG, a.get('telegram') or DEFAULT_TG),
           (DEFAULT_TG_NAME, a.get('telegram_nomi') or DEFAULT_TG_NAME),
           (DEFAULT_CHANNEL, a.get('telegram_kanal') or DEFAULT_CHANNEL)]
    rep = [(o, n) for o, n in rep if o != n]
    # Statistika (GoatCounter): admin -> Aloqa -> "GoatCounter kodi". Skript saytning o'zida (assets/goatcounter.js),
    # tashqariga faqat sahifa ko'rilgani haqida qisqa so'rov ketadi. Yopiq (noindex) sahifalarda statistika yo'q.
    gc_code = re.sub(r'[^a-z0-9-]', '', (a.get('goatcounter') or '').strip().lower())
    gc_tag = (f'<!--gc--><script data-goatcounter="https://{gc_code}.goatcounter.com/count" async src="/assets/goatcounter.js"></script><!--/gc-->'
              if gc_code else '')
    pages = []
    for f in glob.glob(os.path.join(SITE, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, SITE).replace(os.sep, '/')
        if rel.startswith(('_', 'admin/', '.')) or '/_' in rel or rel == '404.html':
            continue
        if re.fullmatch(r'google[0-9a-f]+\.html', rel):  # Search Console tasdiqlash fayli: o'chirmang, lekin sitemap'ga kirmaydi
            continue
        pages.append(rel)
        t = open(f, encoding='utf-8').read(); t2 = t
        for o, n in rep:
            t2 = t2.replace(o, n)
        t2 = re.sub(r'<!--gc-->.*?<!--/gc-->', '', t2, flags=re.S)
        if 'name="robots" content="noindex' not in t2[:4000]:
            t2 = _seo(t2, rel)
        if gc_tag and 'name="robots" content="noindex' not in t2[:4000] and '</head>' in t2:
            t2 = t2.replace('</head>', gc_tag + '\n</head>', 1)
        t2 = _versiya(t2)
        if t2 != t:
            open(f, 'w', encoding='utf-8').write(t2)

    # Maqolalar uchun <lastmod> = yangilangan sana (Google faqat aniq sanalarga ishonadi)
    lastmod = {}
    try:
        for a in json.load(open(os.path.join(SITE, 'maqolalar', 'maqolalar.json'), encoding='utf-8')):
            lastmod[f"maqolalar/{a['slug']}/index.html"] = a.get('yangilangan') or a.get('sana')
        if lastmod:
            lastmod['maqolalar/index.html'] = max(v for v in lastmod.values() if v)
    except (OSError, ValueError, KeyError):
        pass
    urls = []
    for rel in sorted(pages):
        if 'name="robots" content="noindex' in open(os.path.join(SITE, rel), encoding='utf-8').read(4000):
            continue
        loc = 'https://talaba.me/' + (rel[:-10] if rel.endswith('index.html') else rel)
        lm = f'<lastmod>{lastmod[rel]}</lastmod>' if lastmod.get(rel) else ''
        urls.append(f'<url><loc>{loc}</loc>{lm}</url>')
    open(os.path.join(SITE, 'sitemap.xml'), 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(urls) + '\n</urlset>\n')
    print(f'\nTayyor. sitemap.xml: {len(urls)} ta sahifa.')


if __name__ == '__main__':
    main()
