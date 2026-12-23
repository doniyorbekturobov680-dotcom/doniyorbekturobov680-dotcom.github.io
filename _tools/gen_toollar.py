#!/usr/bin/env python3
"""toollar/index.html: ochiq toollar ro'yxati (_data/toollar.json) va toollar/topik-kalkulyator/.
Boshqa har bir tool toollar/<nom>/ papkasida o'z sahifasi bilan turadi."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umumiy import *
import topik

T = load('_data/toollar.json')
p = '../'
QURILMA = {'telefon': 'Telefonda ham qulay', 'kompyuter': 'Kompyuterda qulay'}
cards = ''
for t in T.get('toollar', []):
    rasm = img(t.get('rasm'), t.get('nomi', ''), p, 'tl-img') if t.get('rasm') else ''
    q = t.get('qurilma') if t.get('qurilma') in QURILMA else ''
    belgi = f'<span class="tl-q q-{q}">{QURILMA[q]}</span>' if q else ''
    cards += (f'<a class="tl-card rv" data-q="{q}" href="{E(href(t.get("havola", ""), p))}">{rasm}<div class="tl-txt"><span class="tl-tur">{E(t.get("turi", ""))}</span>'
              f'<h2>{E(t.get("nomi", ""))}</h2><p>{E(t.get("tavsif", ""))}</p>{belgi}</div></a>')
if not cards:
    cards = '<p class="lead">Birinchi toollar tez orada shu yerda bo\'ladi.</p>'
n = len(T.get('toollar', []))
nt = sum(t.get('qurilma') == 'telefon' for t in T.get('toollar', []))
chips = (f'<div class="chips" id="tlChips" role="group" aria-label="Qurilma bo\'yicha saralash"><button class="chip on" type="button" data-q="" aria-pressed="true">Hammasi · {n}</button>'
         f'<button class="chip" type="button" data-q="telefon" aria-pressed="false">Telefonda qulay · {nt}</button><button class="chip" type="button" data-q="kompyuter" aria-pressed="false">Kompyuterda qulay · {n - nt}</button></div>') if 0 < nt < n else ''
save_text('toollar/index.html', f'''{page_head("Ochiq toollar · Doniyorbek Turobov · talaba.me", T.get("matn", ""), SITE_URL + "/toollar/", p)}
<body class="page-top">
{header(p, joriy='tool')}
<main>
{p_hero(p, T.get("belgi", "Ochiq toollar"), T.get("sarlavha", ""), T.get("matn", ""), 'toollar', "yuklab olish shart emas")}
<section class="band grid-paper torn" style="--tc:var(--paper)"><div class="wrap">{chips}<div class="tl-grid" id="tlGrid">{cards}</div>
<p class="tl-lic">{E(T.get("litsenziya", ""))}</p></div></section>
</main>
{footer(p, joriy='tool')}
<script src="{p}assets/main.js"></script>
</body>
</html>
''')
bot = (load('_data/kitoblar.json').get('tugma') or {}).get('havola') or 'https://t.me/opuskorean_bot'
save_text('toollar/topik-kalkulyator/index.html', topik.sahifa(bot, T))
print(f"Tayyor: toollar/ ({n} ta), toollar/topik-kalkulyator/")
