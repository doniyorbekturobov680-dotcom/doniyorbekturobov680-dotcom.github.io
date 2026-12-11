#!/usr/bin/env python3
"""toollar/index.html: ochiq toollar ro'yxati (_data/toollar.json). Har bir tool toollar/<nom>/ papkasida o'z sahifasi bilan turadi."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umumiy import *

T = load('_data/toollar.json')
p = '../'
cards = ''
for t in T.get('toollar', []):
    rasm = img(t.get('rasm'), t.get('nomi', ''), p, 'tl-img') if t.get('rasm') else ''
    cards += (f'<a class="tl-card" href="{E(href(t.get("havola", ""), p))}">{rasm}<span class="tl-tur">{E(t.get("turi", ""))}</span>'
              f'<h2>{E(t.get("nomi", ""))}</h2><p>{E(t.get("tavsif", ""))}</p><i>Ochish →</i></a>')
if not cards:
    cards = '<p class="lead">Birinchi toollar tez orada shu yerda bo\'ladi.</p>'
save_text('toollar/index.html', f'''{page_head("Ochiq toollar · Doniyorbek Turobov · talaba.me", T.get("matn", ""), SITE_URL + "/toollar/", p)}
<body class="page-top">
{header(p)}
<main>
<section class="wrap p-hero">
<p class="crumbs"><a href="{p}index.html">← Bosh sahifa</a></p>
<span class="label">{E(T.get("belgi", "Ochiq toollar"))}</span>
<h1>{E(T.get("sarlavha", ""))}</h1>
<p class="lead">{E(T.get("matn", ""))}</p>
</section>
<section class="band grid-paper torn" style="--tc:var(--paper)"><div class="wrap tl-grid">{cards}</div>
<p class="wrap tl-lic">{E(T.get("litsenziya", ""))}</p></section>
</main>
{footer(p)}
<script src="{p}assets/main.js"></script>
</body>
</html>
''')
print(f"Tayyor: toollar/ ({len(T.get('toollar', []))} ta)")
