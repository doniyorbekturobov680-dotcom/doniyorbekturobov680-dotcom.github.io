#!/usr/bin/env python3
"""MY HISTORY generatori (tarix.html + bosh sahifadagi teaser).

Matnlar: _data/tarix.json (admin panel -> "MY HISTORY boblari").
Yangi Flow fayllari: admin panelda bobga video (mp4) va yaqin kadr (B rasm) yuklanadi,
yoki GitHub'da _yuklash/tarix/ papkasiga NN-slug.mp4 va NN-slug-b.jpg nomi bilan tashlanadi.
Skript ularni siqib img/tarix/ ga joylaydi, xom faylni o'chiradi. Videosi yo'q bob saytga chiqmaydi.
Ishga tushirish: python3 _tools/gen_tarix.py .   (ffmpeg va Pillow kerak, GitHub Action'da o'zi o'rnatiladi)
"""
import os, sys, subprocess, html, re, json, shutil
try:
    from PIL import Image
except Exception:
    Image = None
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = SITE + '/_yuklash/tarix'; OUT = SITE + '/img/tarix'; DATA = SITE + '/_data/tarix.json'
os.makedirs(OUT, exist_ok=True)
def E(s): return html.escape(str(s), quote=True).replace('&#x27;', "'")

T = json.load(open(DATA, encoding='utf-8'))
ERAS = {int(e['raqam']): (e.get('nomi', ''), e.get('davr', ''), e.get('tavsif', '')) for e in T.get('davrlar', [])}
CH = []
for b in T.get('boblar', []):
    if not b.get('korsatilsin', True):
        continue
    q = (b.get('iqtibos') or '').strip()
    CH.append(dict(n=str(b.get('raqam', '')).zfill(2), slug=b.get('slug', ''), era=int(b.get('davr') or 1), name=b.get('ism', ''),
                   years=b.get('yillar', ''), role=b.get('kasbi', ''), fact=b.get('fakt', ''), tag=b.get('ishonchlilik') or None,
                   quote='<br>'.join(E(x) for x in q.split('\n')) if q else None, qtag=b.get('iqtibos_manbasi', ''),
                   msg=b.get('murojaat', ''), src_video=b.get('video') or '', src_b=b.get('yaqin_rasm') or '',
                   face_x=b.get('yuz_markazi')))
changed_json = False

def sh(*a): subprocess.run(a, check=True)
def raw(field, default_name):
    """Admin paneldan kelgan yo'l ('/_yuklash/tarix/x.mp4') yoki standart nom bo'yicha xom faylni topadi."""
    for cand in ([SITE + '/' + field.lstrip('/')] if field else []) + [f"{RAW}/{default_name}"]:
        if cand and os.path.isfile(cand):
            return cand
    return None
def mob(b):
    """Telefon uchun kesilgan video bo'lsa, data-src-m atributi."""
    return f' data-src-m="img/tarix/{b}-m.mp4"' if os.path.exists(f"{OUT}/{b}-m.mp4") else ''
def mavjud_slug(c):
    """Adminda slug o'zgartirilsa ham bob yo'qolmasin: media fayllari raqam bo'yicha topiladi."""
    if c.get('src_video') or os.path.exists(f"{OUT}/{c['n']}-{c['slug']}.mp4") or os.path.exists(f"{RAW}/{c['n']}-{c['slug']}.mp4"):
        return c['slug']
    band = {b.get('slug') for b in T.get('boblar', [])}
    bor = [m.group(1) for f in sorted(os.listdir(OUT)) if (m := re.fullmatch(re.escape(c['n']) + r'-(.+)\.mp4', f)) and not m.group(1).endswith('-m')]
    bor = [x for x in bor if x not in band]
    return bor[0] if len(bor) == 1 else c['slug']
def prep(c):
    global changed_json
    c['slug'] = mavjud_slug(c)
    b = f"{c['n']}-{c['slug']}"; c['b'] = b
    v = raw(c.get('src_video'), f"{b}.mp4")
    if v:
        print(f'  ~ video siqilmoqda: {os.path.basename(v)}')
        sh('ffmpeg','-v','error','-y','-i',v,'-an','-vf','scale=1280:-2','-c:v','libx264','-preset','slow','-crf','26','-g','6','-keyint_min','6','-pix_fmt','yuv420p','-movflags','+faststart',f"{OUT}/{b}.mp4")
        sh('ffmpeg','-v','error','-y','-i',v,'-vf','select=eq(n\\,0),scale=1280:-2','-frames:v','1','-c:v','libwebp','-quality','78',f"{OUT}/{b}-poster.webp")
        # Telefon (tik ekran) uchun yengil nusxa: o'rtadan 540x720 kesilgan, hajmi ~2.5 baravar kichik
        sh('ffmpeg','-v','error','-y','-i',v,'-an','-vf','scale=-2:720,crop=540:720:(iw-540)*0.7:0','-c:v','libx264','-preset','slow','-crf','26','-g','6','-keyint_min','6','-pix_fmt','yuv420p','-movflags','+faststart',f"{OUT}/{b}-m.mp4")
        os.remove(v); changed_json = True
    bi = raw(c.get('src_b'), f"{b}-b.jpg") or raw('', f"{b}-b.png") or raw('', f"{b}-b.webp")
    if bi and Image:
        im = Image.open(bi).convert('RGB'); W, H = im.size
        im.resize((1600, int(1600 * H / W)), Image.LANCZOS).save(f"{OUT}/{b}-yaqin.webp", quality=78)
        fx = c.get('face_x')
        if c['slug'] == 'siz': s_ = int(H * .78); cx = int(W * (fx or .66))
        else: s_ = int(H * .62); cx = int(W * (fx or .69))
        x = max(0, min(W - s_, cx - s_ // 2)); y = int(H * .04)
        im.crop((x, y, x + s_, y + s_)).resize((360, 360), Image.LANCZOS).save(f"{OUT}/{b}-yuz.webp", quality=80)
        os.remove(bi); changed_json = True
    for f in ('-a.jpg', '-a.png', '-a.webp'):  # A kadr saytda ishlatilmaydi
        if os.path.isfile(f"{RAW}/{b}{f}"): os.remove(f"{RAW}/{b}{f}")
    c['has_video'] = os.path.exists(f"{OUT}/{b}.mp4")
    if c['has_video'] and not os.path.exists(f"{OUT}/{b}-yaqin.webp"):
        # B rasm bo'lmasa, videoning oxirgi kadri yaqin rasm bo'ladi
        try:
            sh('ffmpeg','-v','error','-y','-sseof','-0.2','-i',f"{OUT}/{b}.mp4",'-frames:v','1','-c:v','libwebp','-quality','78',f"{OUT}/{b}-yaqin.webp")
            if Image and not os.path.exists(f"{OUT}/{b}-yuz.webp"):
                im = Image.open(f"{OUT}/{b}-yaqin.webp").convert('RGB'); W, H = im.size; s_ = int(H * .62); cx = int(W * .69)
                x = max(0, min(W - s_, cx - s_ // 2)); im.crop((x, int(H*.04), x + s_, int(H*.04) + s_)).resize((360, 360)).save(f"{OUT}/{b}-yuz.webp", quality=80)
        except Exception as e:
            print('  ! yaqin kadr olinmadi:', e)
for c in CH: prep(c)
live=[c for c in CH if c['has_video']]
prep_door = dict(n='00', slug='eshik', src_video=T.get('eshik_video') or '', src_b='')
prep(prep_door)
door = prep_door['has_video']
# Xom fayllar qayta ishlangach, admin paneldagi yuklash maydonlarini tozalaymiz
if changed_json:
    T['eshik_video'] = ''
    for b in T.get('boblar', []):
        b['video'] = ''; b['yaqin_rasm'] = ''
    json.dump(T, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

def tag(t): return f' <span class="src">[{E(t)}]</span>' if t else ''
def chapter(c):
    q=''
    if c.get('quote'):
        q=f'<blockquote class="q s2"><p>{c["quote"]}</p><cite>{E(c["qtag"])}</cite></blockquote>'
    lab='' if c['slug']=='siz' else '<span class="spirit">Allomaning ruhida yozilgan murojaat</span>'
    return f'''
<section class="ch" id="{c['slug']}" aria-labelledby="h-{c['slug']}">
  <div class="ch-stage">
    <img class="ch-img" src="img/tarix/{c['b']}-poster.webp" width="1280" height="720" alt="" loading="lazy" decoding="async">
    <img class="ch-end" src="img/tarix/{c['b']}-yaqin.webp" width="1600" height="900" alt="{E(c['name'])}" loading="lazy" decoding="async">
    <video class="ch-vid" muted playsinline preload="none" aria-hidden="true" data-src="img/tarix/{c['b']}.mp4"{mob(c['b'])}></video>
    <div class="ch-shade" aria-hidden="true"></div>
    <div class="ch-text">
      <p class="ch-kicker s1"><span>{c['n']}</span> {E(c['role'])}</p>
      <h2 class="s1" id="h-{c['slug']}">{E(c['name'])}</h2>
      <p class="ch-years s1">{E(c['years'])}</p>
      <p class="ch-fact s2">{E(c['fact'])}{tag(c['tag'])}</p>
      {q}
      <p class="ch-msg s3">«{E(c['msg'])}»</p>
      {lab and f'<p class="s3">{lab}</p>'}
    </div>
  </div>
</section>'''
def era(k):
    t,y,d=ERAS.get(k,("","",""))
    return f'''
<section class="era" aria-label="{E(t)}">
  <div class="wrap rv"><span class="label">{E(y)}</span><h2>{E(t)}</h2><p class="lead">{E(d)}</p></div>
</section>'''

body=[]; cur=None
for c in live:
    if c['era']!=cur: cur=c['era']; body.append(era(cur))
    body.append(chapter(c))
faces=''.join(f'<a href="tarix.html#{c["slug"]}" title="{E(c["name"])}"><img src="img/tarix/{c["b"]}-yuz.webp" width="180" height="180" alt="{E(c["name"])}" loading="lazy"><span>{E(c["name"].split()[-1] if c["slug"]!="siz" else "Siz")}</span></a>' for c in live)

door_html = '''<video class="th-vid" muted playsinline preload="none" poster="img/tarix/00-eshik-poster.webp" aria-hidden="true" data-src="img/tarix/00-eshik.mp4"''' + mob('00-eshik') + '''></video>''' if door else ''
page=f'''<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MY HISTORY · Uch Renessans · talaba.me</title>
<meta name="description" content="Mening kumirlarim: Birinchi va Ikkinchi Renessans allomalari va Uchinchi Renessansni boshlayotgan bugungi yoshlar.">
<meta name="claude:search" content="MY HISTORY sahifasi: O'zbekistonning Birinchi va Ikkinchi Renessans allomalari (Xorazmiy, Ibn Sino, Amir Temur, Ulug'bek, Navoiy, Bobur va boshqalar) Google Flow'da chizilgan videolar bilan. Har bob scroll bilan yaqinlashadi, fakt va yoshlarga murojaat chiqadi. Oxirida Uchinchi Renessans: bugungi talabalar.">
<link rel="canonical" href="https://talaba.me/tarix.html">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="talaba.me"><meta property="og:locale" content="uz_UZ"><meta property="og:url" content="https://talaba.me/tarix.html">
<meta property="og:title" content="MY HISTORY · Uch Renessans"><meta property="og:description" content="Ular boshlagan. Biz davom ettiramiz."><meta property="og:image" content="https://talaba.me/img/og-tarix.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14110c">
<link rel="preload" href="/assets/shrift/mulish-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/shrift/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/shrift/shrift.css">
<link rel="stylesheet" href="assets/style.css">
</head>
<body class="tarix">
<header class="top solid" id="top"><div class="wrap">
<a class="brand" href="index.html"><svg aria-hidden="true" viewBox="-14 -12 128 128"><defs><linearGradient id="bori-oltin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6440"/><stop offset=".4" stop-color="#f1e4cf"/><stop offset=".65" stop-color="#d8bf9c"/><stop offset="1" stop-color="#6f4b2c"/></linearGradient></defs><rect x="-14" y="-12" width="128" height="128" rx="22" fill="#021a44"/><rect x="-8" y="-6" width="116" height="116" rx="17" fill="none" stroke="url(#bori-oltin)" stroke-width="2"/><path fill="url(#bori-oltin)" fill-rule="evenodd" d="M50 31 L40 26 L27 3 L19 32 L6 42 L12 49 L3 58 L15 62 L11 71 L27 74 L37 84 L42 93 L50 98 L58 93 L63 84 L73 74 L89 71 L85 62 L97 58 L88 49 L94 42 L81 32 L73 3 L60 26 Z M27.5 12 L36 26 L24 30 Z M76 30 L64 26 L72.5 12 Z M26 43 L44 51 L31 52 Z M69 52 L56 51 L74 43 Z M17 56 L27 60 L20 64 Z M80 64 L73 60 L83 56 Z M30 70 L38 76 L36 80 Z M64 80 L62 76 L70 70 Z M50 35 L53.5 43 L50 51 L46.5 43 Z M44 86 L56 86 L50 94 Z M45.5 57 L47.5 57 L48.8 81 L47 81 Z M53 81 L51.2 81 L52.5 57 L54.5 57 Z"/></svg>Doniyorbek Turobov</a>
<nav class="nav" aria-label="Menyu"><a href="index.html">Bosh sahifa</a><a href="index.html#loyihalar">Loyihalar</a><a href="maqolalar/index.html">Maqolalar</a><a href="klub/">Start-up club</a><a href="toollar/">Toollar</a><a href="index.html#men-haqimda">Men haqimda</a></nav>
<a class="btn" href="https://t.me/Longterm_pr_CEO">Telegram'da yozish</a>
<button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="sheet">Menyu</button></div></header>
<nav class="sheet" id="sheet" aria-label="Mobil menyu"><a href="index.html">Bosh sahifa</a><a href="index.html#loyihalar">Loyihalar</a><a href="maqolalar/index.html">Maqolalar</a><a href="klub/">Start-up club</a><a href="toollar/">Toollar</a><a href="index.html#men-haqimda">Men haqimda</a><a class="btn" href="https://t.me/Longterm_pr_CEO">Telegram'da yozish</a></nav>
<main>
<section class="th" aria-labelledby="th-h">
  {door_html}
  <div class="wrap th-in">
    <span class="label">My history</span>
    <h1 id="th-h">{'<br>'.join(E(x) for x in T.get('sarlavha','').split(chr(10)))}</h1>
    <p class="lead">{E(T.get('kirish',''))}</p>
    <div class="faces">{faces}</div>
    <span class="th-hint">PASTGA AYLANTIRING ↓</span>
  </div>
</section>
{''.join(body)}
<section class="th-end">
  <div class="wrap rv">
    <p class="motto">{E(T.get('oxirgi_shior',''))}</p>
    <p class="lead">Faktlar ochiq manbalarga tayanadi. Qavs ichida ishonchlilik darajasi yozilgan: [manba] birlamchi manbada bor, [rivoyat] an'anada yuradi, [mazmunan] asl matn emas, mazmuni. Murojaatlar allomalarning ruhida yozilgan, ularning o'z so'zlari emas.</p>
    <div class="cta-row" style="justify-content:flex-start"><a class="btn" href="index.html">Bosh sahifaga qaytish</a><a class="btn ghost" href="https://t.me/koreantopik2preparition">Telegram kanal</a></div>
  </div>
</section>
</main>
<footer class="p-foot"><div class="wrap" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px"><span>© 2026 Doniyorbek Turobov · talaba.me</span><a class="link" href="https://t.me/Longterm_pr_CEO">@Longterm_pr_CEO</a></div></footer>
<script src="assets/main.js"></script>
<script src="assets/tarix.js"></script>
</body>
</html>
'''
open(SITE+'/tarix.html','w',encoding='utf-8').write(page)

teaser=f'''<!-- MY HISTORY:START (gen_tarix.py yozadi) -->
<section class="band history" id="tarix" aria-labelledby="tarix-h">
  <div class="wrap rv">
    <span class="label">My history · mening kumirlarim</span>
    <h2 class="claim" id="tarix-h">{E(T.get('sarlavha','').replace(chr(10),' '))}</h2>
    <p class="lead">{E(T.get('bosh_sahifa_matni',''))}</p>
    <div class="faces">{faces}</div>
    <a class="btn light" href="tarix.html">Tarixga kirish →</a>
  </div>
</section>
<!-- MY HISTORY:END -->'''
ix=open(SITE+'/index.html',encoding='utf-8').read()
if '<!-- MY HISTORY:START' in ix:
    ix=re.sub(r'<!-- MY HISTORY:START.*?MY HISTORY:END -->',lambda m:teaser,ix,flags=re.S)
else:
    ix=ix.replace('<section class="proof"',teaser+'\n\n<section class="proof"',1)
open(SITE+'/index.html','w',encoding='utf-8').write(ix)
print('boblar:',[c['slug'] for c in live],'eshik:',door)
